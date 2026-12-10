import {
  corsHeaders,
  createServiceClient,
  errorResponse,
  isValidEmail,
  jsonResponse,
  normalizeEmail,
  normalizePhoneE164,
  sendCallbackRequestEmail,
} from '../_shared/portfolio-otp.ts'
import { verifyRecaptchaV3 } from '../_shared/recaptcha.ts'

interface CallbackBody {
  name?: string
  email?: string
  phone?: string
  message?: string | null
  service?: string | null
  projectName?: string | null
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
    const body = (await req.json()) as CallbackBody
    const name = body.name?.trim() ?? ''
    const email = normalizeEmail(body.email ?? '')
    const phoneE164 = normalizePhoneE164(body.phone ?? '')
    const message = body.message?.trim() || null
    const projectName = body.projectName?.trim() || null
    // Free text from a client is never trusted into a CRM column; cap it and
    // let the column keep its old default when nothing was chosen.
    const service = body.service?.trim().slice(0, 120) || null

    if (!name) return errorResponse('Name is required')
    if (!email || !isValidEmail(email)) return errorResponse('A valid email is required')
    if (!phoneE164) return errorResponse('Enter a valid mobile number with country code')

    const captcha = await verifyRecaptchaV3(body.captchaToken, 'portfolio_callback', req)
    if (!captcha.ok) return errorResponse(captcha.error, 400)

    const supabase = createServiceClient()
    const { error: inquiryError } = await supabase.from('inquiries').insert({
      name,
      email,
      phone: phoneE164,
      message: [
        service ? `Service: ${service}` : null,
        message,
        projectName ? `Interested in: ${projectName}` : null,
      ]
        .filter(Boolean)
        .join(' · ') || 'Callback request from portfolio access gate',
      project_type: service ?? 'Callback request',
    })

    if (inquiryError) {
      console.error('[portfolio-callback] inquiry insert failed:', inquiryError.message)
    }

    try {
      await sendCallbackRequestEmail({
        name,
        email,
        phone: phoneE164,
        // The chosen service belongs in the notification too — it is the
        // first thing whoever picks up the phone wants to know.
        message: service ? [`Service: ${service}`, message].filter(Boolean).join(' · ') : message,
        projectName,
      })
    } catch (emailErr) {
      const emailMessage =
        emailErr instanceof Error ? emailErr.message : 'Failed to send notification email'
      console.error('[portfolio-callback] notification email failed:', emailMessage)
    }

    return jsonResponse({ ok: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to send callback request'
    console.error('[portfolio-callback]', message)
    return errorResponse(message, 500)
  }
})
