/**
 * Verify a Google reCAPTCHA v3 token with Google's siteverify API.
 *
 * This fails closed. Both earlier escape hatches were openings:
 *
 *   - the localhost skip read Origin and Referer, which are headers the
 *     caller writes. Anyone could send `Origin: http://localhost:5173` and
 *     walk past the captcha on every function that uses this;
 *   - a missing RECAPTCHA_SECRET_KEY turned verification off silently, so
 *     one fat-fingered secret rotation would have opened the forms without
 *     anything visibly breaking.
 *
 * Local work now needs a decision on the server, not a header: set
 * RECAPTCHA_ALLOW_LOCAL_SKIP=true on the dev project. Production never sets
 * it, so no header can reach that branch.
 *
 * RECAPTCHA_DISABLED turns verification off outright. It exists because the
 * site key is tied to a domain and the move to nsventures.in needs the forms
 * working before the key is re-registered. It is a deliberate hole, not a
 * fallback: unset, verification still runs, and nothing infers it from a
 * missing secret or a header. While it is on, portfolio-callback accepts any
 * caller and portfolio-otp-send will send an SMS to any number given to it,
 * neither of which is rate limited. Turn it off again once the key is live.
 *
 * Optional env:
 *   RECAPTCHA_MIN_SCORE — default 0.5 (0.0 = bot, 1.0 = human)
 *   RECAPTCHA_ALLOW_LOCAL_SKIP — dev projects only: trust a local Origin
 *   RECAPTCHA_DISABLED — 'true' skips verification everywhere
 */
export async function verifyRecaptchaV3(
  token: string | null | undefined,
  expectedAction?: string,
  req?: Request,
): Promise<{ ok: true; score?: number } | { ok: false; error: string }> {
  // Explicit, project-wide off switch. Logged on every call so it cannot sit
  // on unnoticed in a log anyone reads.
  if (Deno.env.get('RECAPTCHA_DISABLED')?.trim() === 'true') {
    console.warn('[recaptcha] DISABLED by RECAPTCHA_DISABLED — this endpoint is unprotected')
    return { ok: true }
  }

  // Only a project that has opted in may trust the caller's own headers.
  const allowLocalSkip = Deno.env.get('RECAPTCHA_ALLOW_LOCAL_SKIP')?.trim() === 'true'
  if (allowLocalSkip && req && isLocalDevOrigin(req)) {
    console.warn('[recaptcha] skipping verification: local origin, skip enabled')
    return { ok: true }
  }

  const secret = Deno.env.get('RECAPTCHA_SECRET_KEY')?.trim() ?? ''

  if (!secret) {
    // Refuse rather than wave it through: a missing secret is a deployment
    // fault, and the quiet version of this is an open form.
    console.error('[recaptcha] RECAPTCHA_SECRET_KEY is not set — refusing')
    return { ok: false, error: 'Security check unavailable. Please try again later.' }
  }

  const trimmed = token?.trim() ?? ''
  if (!trimmed) {
    return { ok: false, error: 'Security check failed. Please try again.' }
  }

  const body = new URLSearchParams({
    secret,
    response: trimmed,
  })

  const res = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })

  if (!res.ok) {
    return { ok: false, error: 'Security check failed. Please try again.' }
  }

  const payload = (await res.json()) as {
    success?: boolean
    score?: number
    action?: string
    'error-codes'?: string[]
  }

  if (!payload.success) {
    const codes = payload['error-codes'] ?? []
    console.warn('[recaptcha] siteverify failed:', codes.join(', ') || 'unknown')
    return { ok: false, error: 'Security check expired or invalid. Please try again.' }
  }

  if (expectedAction && payload.action && payload.action !== expectedAction) {
    console.warn('[recaptcha] action mismatch:', payload.action, 'expected', expectedAction)
    return { ok: false, error: 'Security check failed. Please try again.' }
  }

  const minScore = Number(Deno.env.get('RECAPTCHA_MIN_SCORE') ?? '0.5')
  const score = typeof payload.score === 'number' ? payload.score : 0
  if (score < minScore) {
    console.warn('[recaptcha] low score:', score, 'min', minScore)
    return { ok: false, error: 'Could not verify you are human. Please try again.' }
  }

  return { ok: true, score }
}

/**
 * Both headers below are written by the caller and prove nothing. This is
 * only ever reached behind RECAPTCHA_ALLOW_LOCAL_SKIP, which production
 * does not set.
 */
function isLocalDevOrigin(req: Request): boolean {
  const origin = req.headers.get('origin') ?? ''
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) return true

  const referer = req.headers.get('referer') ?? ''
  try {
    const host = new URL(referer).hostname
    return host === 'localhost' || host === '127.0.0.1'
  } catch {
    return false
  }
}

/** @deprecated Use verifyRecaptchaV3 */
export const verifyRecaptchaV2 = verifyRecaptchaV3
