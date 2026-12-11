import {
  corsHeaders,
  createServiceClient,
  errorResponse,
  generateOtp,
  hashOtp,
  isValidEmail,
  jsonResponse,
  maskEmail,
  maskPhone,
  normalizeEmail,
  normalizePhoneE164,
  sendEmailOtp,
  sendWhatsappOtpViaMeta,
} from '../_shared/portfolio-otp.ts'
import { verifyRecaptchaV3 } from '../_shared/recaptcha.ts'

const OTP_TTL_SECONDS = 300
const MAX_SENDS_PER_HOUR = 5
const RESEND_COOLDOWN_SECONDS = 60

/**
 * Per-address caps.
 *
 * The email and phone limits above are caps on values the caller chooses, so
 * rotating them costs an attacker nothing and the function will send an SMS to
 * any number it is handed. The address the request arrives from is the only
 * identifier that is not the caller's to pick.
 *
 * Sized for a shared connection — an office or a mobile carrier NAT puts many
 * genuine visitors behind one address — while still bounding the spend.
 */
const MAX_SENDS_PER_IP_PER_HOUR = 20
const MAX_SENDS_PER_IP_PER_DAY = 60

function clientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || req.headers.get('x-real-ip')?.trim() || 'unknown'
}

/** Hashed with the same secret the OTPs use, so the table holds no address. */
async function hashIp(ip: string): Promise<string> {
  const secret = Deno.env.get('OTP_HASH_SECRET') ?? ''
  const bytes = new TextEncoder().encode(`${secret}:${ip}`)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}

interface SendBody {
  name?: string
  email?: string
  phone?: string
  projectName?: string | null
  siteOrigin?: string | null
  captchaToken?: string | null
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return errorResponse('Method not allowed', 405)
  }

  try {
    const body = (await req.json()) as SendBody
    const name = body.name?.trim() ?? ''
    const email = normalizeEmail(body.email ?? '')
    const phoneE164 = normalizePhoneE164(body.phone ?? '')
    const projectName = body.projectName?.trim() || null

    if (!name) return errorResponse('Name is required')
    if (!email || !isValidEmail(email)) return errorResponse('A valid email is required')
    if (!phoneE164) return errorResponse('Enter a valid mobile number with country code')

    const captcha = await verifyRecaptchaV3(body.captchaToken, 'portfolio_otp', req)
    if (!captcha.ok) return errorResponse(captcha.error, 400)

    const supabase = createServiceClient()
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString()
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()

    // Checked before the per-email and per-phone caps: those are the ones an
    // attacker steps around, so this is the limit that has to hold.
    const ipHash = await hashIp(clientIp(req))
    const [{ count: ipHour, error: ipHourError }, { count: ipDay, error: ipDayError }] =
      await Promise.all([
        supabase
          .from('portfolio_otp_send_log')
          .select('id', { count: 'exact', head: true })
          .eq('ip_hash', ipHash)
          .gte('created_at', oneHourAgo),
        supabase
          .from('portfolio_otp_send_log')
          .select('id', { count: 'exact', head: true })
          .eq('ip_hash', ipHash)
          .gte('created_at', oneDayAgo),
      ])

    // A counting failure must not become an open endpoint.
    if (ipHourError) throw new Error(ipHourError.message)
    if (ipDayError) throw new Error(ipDayError.message)

    if ((ipHour ?? 0) >= MAX_SENDS_PER_IP_PER_HOUR || (ipDay ?? 0) >= MAX_SENDS_PER_IP_PER_DAY) {
      console.warn('[portfolio-otp-send] per-IP limit hit:', { ipHour, ipDay })
      return errorResponse('Too many OTP requests. Try again later.', 429)
    }

    const [{ count, error: countError }, { count: phoneCount, error: phoneCountError }] =
      await Promise.all([
        supabase
          .from('portfolio_otp_challenges')
          .select('id', { count: 'exact', head: true })
          .eq('email', email)
          .gte('created_at', oneHourAgo),
        supabase
          .from('portfolio_otp_challenges')
          .select('id', { count: 'exact', head: true })
          .eq('phone_e164', phoneE164)
          .gte('created_at', oneHourAgo),
      ])

    if (countError) throw new Error(countError.message)
    if (phoneCountError) throw new Error(phoneCountError.message)

    if ((count ?? 0) >= MAX_SENDS_PER_HOUR || (phoneCount ?? 0) >= MAX_SENDS_PER_HOUR) {
      return errorResponse('Too many OTP requests. Try again later.', 429)
    }

    const { data: latest } = await supabase
      .from('portfolio_otp_challenges')
      .select('created_at')
      .eq('email', email)
      .is('verified_at', null)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (latest?.created_at) {
      const elapsed = Date.now() - new Date(latest.created_at).getTime()
      if (elapsed < RESEND_COOLDOWN_SECONDS * 1000) {
        const wait = Math.ceil((RESEND_COOLDOWN_SECONDS * 1000 - elapsed) / 1000)
        return errorResponse(`Please wait ${wait}s before requesting another code.`, 429)
      }
    }

    await supabase
      .from('portfolio_otp_challenges')
      .delete()
      .eq('email', email)
      .is('verified_at', null)

    // Logged here, before anything is sent: a send that fails downstream has
    // still consumed the work, and a limiter that only counts successes can be
    // driven indefinitely by making every attempt fail.
    const { error: logError } = await supabase
      .from('portfolio_otp_send_log')
      .insert({ ip_hash: ipHash })
    if (logError) throw new Error(logError.message)

    const otp = generateOtp()
    const otpHash = await hashOtp(otp, email)
    const expiresAt = new Date(Date.now() + OTP_TTL_SECONDS * 1000).toISOString()

    const { data: challenge, error: insertError } = await supabase
      .from('portfolio_otp_challenges')
      .insert({
        phone_e164: phoneE164,
        otp_hash: otpHash,
        name,
        email,
        project_name: projectName,
        expires_at: expiresAt,
      })
      .select('id')
      .single()

    if (insertError) throw new Error(insertError.message)

    const sentAt = new Date().toISOString()

    try {
      await sendEmailOtp(email, name, otp, projectName)
    } catch (err) {
      await supabase.from('portfolio_otp_challenges').delete().eq('id', challenge.id)
      throw err
    }

    let whatsappSent = false
    let whatsappError: string | null = null
    try {
      const result = await sendWhatsappOtpViaMeta(phoneE164, otp)
      whatsappSent = result.sent
      if (!whatsappSent) {
        whatsappError = 'WhatsApp is not configured on the server'
      }
    } catch (err) {
      // Email already succeeded — don't fail the whole request over WhatsApp.
      whatsappError = err instanceof Error ? err.message : 'WhatsApp send failed'
      console.warn('[portfolio-otp-send] WhatsApp send failed:', whatsappError)
    }

    await supabase
      .from('portfolio_otp_challenges')
      .update({
        email_sent_at: sentAt,
        whatsapp_sent_at: whatsappSent ? sentAt : null,
      })
      .eq('id', challenge.id)

    return jsonResponse({
      ok: true,
      expiresIn: OTP_TTL_SECONDS,
      emailMasked: maskEmail(email),
      phoneMasked: maskPhone(phoneE164),
      emailSent: true,
      whatsappSent,
      whatsappError,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to send OTP'
    console.error('[portfolio-otp-send]', message)
    return errorResponse(message, 500)
  }
})
