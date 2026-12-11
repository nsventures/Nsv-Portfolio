import { corsHeaders, createServiceClient, errorResponse, jsonResponse } from '../_shared/portfolio-otp.ts'
import { readBearerToken, verifyAccessToken } from '../_shared/portfolio-session.ts'

/** How many pieces an unverified visitor may watch before the gate asks. */
const FREE_PREVIEW_LIMIT = 3

/**
 * A ceiling per address per day.
 *
 * Counted in previews actually granted, not in sessions. The first version
 * multiplied the session count by the per-browser limit, which assumed every
 * visitor spends all three — so an address was refused after ten fresh
 * browsers however little it had watched. One office behind a single NAT
 * reaches ten browsers in an afternoon, and it locked out our own testing
 * within a day.
 *
 * 150 is roughly fifty visitors from one address, while still bounding a
 * scraper: the catalogue is 1,683 items, so enumerating it would take
 * eleven days of hitting the ceiling.
 */
const PREVIEWS_PER_IP_PER_DAY = 150

interface ViewerBody {
  itemId?: string
  previewId?: string
}

function clientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || req.headers.get('x-real-ip')?.trim() || 'unknown'
}

/**
 * Addresses are hashed with the same secret the tokens use, so the table
 * holds no readable IP.
 */
async function hashIp(ip: string): Promise<string> {
  const secret =
    Deno.env.get('ACCESS_TOKEN_SECRET') ?? Deno.env.get('OTP_HASH_SECRET') ?? ''
  const bytes = new TextEncoder().encode(`${secret}:${ip}`)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

type Supabase = ReturnType<typeof createServiceClient>

interface PreviewVerdict {
  allowed: boolean
  previewId: string | null
  previewsLeft: number
  reason?: string
}

/**
 * Decides whether this request may see a link without a verified session,
 * and books the preview if so. Returns the preview id to carry forward.
 */
async function spendPreview(
  supabase: Supabase,
  itemId: string,
  rawPreviewId: string | undefined,
  ipHash: string,
): Promise<PreviewVerdict> {
  const previewId = rawPreviewId && UUID_RE.test(rawPreviewId) ? rawPreviewId : null

  if (previewId) {
    const { data, error } = await supabase
      .from('portfolio_preview_sessions')
      .select('id, item_ids')
      .eq('id', previewId)
      .maybeSingle()

    if (error) throw new Error(error.message)

    if (data) {
      const seen: string[] = data.item_ids ?? []

      // Re-opening something already watched costs nothing.
      if (seen.includes(itemId)) {
        await supabase
          .from('portfolio_preview_sessions')
          .update({ last_seen_at: new Date().toISOString() })
          .eq('id', data.id)
        return {
          allowed: true,
          previewId: data.id,
          previewsLeft: Math.max(0, FREE_PREVIEW_LIMIT - seen.length),
        }
      }

      if (seen.length >= FREE_PREVIEW_LIMIT) {
        return { allowed: false, previewId: data.id, previewsLeft: 0, reason: 'exhausted' }
      }

      const next = [...seen, itemId]
      const { error: updateError } = await supabase
        .from('portfolio_preview_sessions')
        .update({ item_ids: next, last_seen_at: new Date().toISOString() })
        .eq('id', data.id)
      if (updateError) throw new Error(updateError.message)

      return {
        allowed: true,
        previewId: data.id,
        previewsLeft: Math.max(0, FREE_PREVIEW_LIMIT - next.length),
      }
    }
    // An id we have no row for is treated as a first visit.
  }

  // First preview from this browser. Check the address is not running a loop.
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const { data: recent, error: countError } = await supabase
    .from('portfolio_preview_sessions')
    .select('item_ids')
    .eq('ip_hash', ipHash)
    .gte('created_at', since)

  if (countError) throw new Error(countError.message)

  // What this address has actually watched, not how many times it arrived.
  const granted = (recent ?? []).reduce(
    (sum, row) => sum + ((row.item_ids as string[] | null)?.length ?? 0),
    0,
  )

  if (granted >= PREVIEWS_PER_IP_PER_DAY) {
    return { allowed: false, previewId: null, previewsLeft: 0, reason: 'exhausted' }
  }

  const { data: created, error: insertError } = await supabase
    .from('portfolio_preview_sessions')
    .insert({ item_ids: [itemId], ip_hash: ipHash })
    .select('id')
    .single()

  if (insertError) throw new Error(insertError.message)

  return {
    allowed: true,
    previewId: created.id,
    previewsLeft: FREE_PREVIEW_LIMIT - 1,
  }
}


/**
 * Hosts that serve our virtual tours and run the nsv-vr-guard.php gate.
 * A link to anywhere else is handed back untouched.
 */
const TOUR_HOSTS = new Set([
  'nsventures.in',
  'www.nsventures.in',
  'nsventures.tech',
  'nsventures.online',
  'nsventures.link',
])

/** How long a tour link stays usable. Long enough to watch, not to keep. */
const TOUR_LINK_TTL_SECONDS = 60 * 60 * 2

/**
 * Sign a tour link so the host can tell ours from a forwarded one.
 *
 * The tours sit in ordinary folders on shared hosting, which is why they
 * were readable by anyone who had ever been given an address. The guard on
 * those hosts now wants an expiry and an HMAC over the folder name, so a
 * link cannot be edited into a different tour or a later date, and stops
 * working on its own.
 *
 * Signed here rather than on the client for the obvious reason: the client
 * would need the secret.
 */
async function signTourLink(link: string): Promise<string> {
  let url: URL
  try {
    url = new URL(link)
  } catch {
    return link
  }
  if (!TOUR_HOSTS.has(url.hostname)) return link

  const tour = url.pathname.split('/').filter(Boolean)[0]
  if (!tour) return link

  const secret =
    Deno.env.get('NSV_VR_SECRET') ??
    Deno.env.get('ACCESS_TOKEN_SECRET') ??
    Deno.env.get('OTP_HASH_SECRET') ??
    ''
  // No secret means the hosts cannot be running the guard either, so hand
  // the plain link back rather than a broken signed one.
  if (!secret) return link

  const exp = Math.floor(Date.now() / 1000) + TOUR_LINK_TTL_SECONDS
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const mac = await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(`${tour}|${exp}`),
  )
  const hex = Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, '0')).join('')

  url.searchParams.set('e', String(exp))
  url.searchParams.set('s', hex)
  return url.toString()
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return errorResponse('Method not allowed', 405)
  }

  try {
    const body = (await req.json()) as ViewerBody
    const itemId = body.itemId?.trim()
    if (!itemId) {
      return errorResponse('itemId is required', 400)
    }

    const supabase = createServiceClient()

    // A verified visitor is served as before, with no preview bookkeeping.
    //
    // The client marks an unverified request explicitly rather than letting
    // us read the absence of a bearer token: supabase-js always fills
    // Authorization with the anon key, so "no token" never arrives here.
    const wantsPreview = req.headers.get('x-nsv-preview') === '1'
    let session = null
    if (!wantsPreview) {
      const token = readBearerToken(req)
      if (!token) {
        return errorResponse('Access token required', 401)
      }
      session = await verifyAccessToken(token)
      if (!session) {
        return errorResponse('Invalid or expired session. Please verify again.', 401)
      }
    }

    let preview: PreviewVerdict | null = null
    if (!session) {
      preview = await spendPreview(
        supabase,
        itemId,
        body.previewId,
        await hashIp(clientIp(req)),
      )
      if (!preview.allowed) {
        return jsonResponse(
          {
            ok: false,
            error: 'Preview limit reached. Please verify to keep watching.',
            previewsLeft: 0,
          },
          401,
        )
      }
    }

    const { data, error } = await supabase
      .from('portfolio_items')
      .select('link, media_type')
      .eq('id', itemId)
      .eq('is_published', true)
      .maybeSingle()

    if (error) throw new Error(error.message)

    const link = data?.link?.trim()
    if (!link) {
      return jsonResponse({
        ok: true,
        viewer: null,
        previewId: preview?.previewId ?? null,
        previewsLeft: preview?.previewsLeft ?? null,
      })
    }

    const mediaType = data.media_type === 'video' ? 'video' : 'virtual-tour'

    return jsonResponse({
      ok: true,
      viewer: {
        // Tours get a signed, expiring link; videos are left alone, since
        // YouTube is not ours to gate.
        link: mediaType === 'virtual-tour' ? await signTourLink(link) : link,
        mediaType,
      },
      previewId: preview?.previewId ?? null,
      previewsLeft: preview?.previewsLeft ?? null,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load viewer'
    console.error('[portfolio-viewer]', message)
    return errorResponse(message, 500)
  }
})
