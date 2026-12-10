/**
 * Registrations and compliance shown in the footer.
 *
 * Each of these is a factual claim about the company, not decoration — so
 * `file` stays empty until the real artwork is supplied rather than being
 * approximated. Startup India, Udyam/MSME and a trademark certificate are
 * official marks with their own usage rules; a lookalike drawn here would be
 * both inaccurate and a problem in itself.
 *
 * Until a file lands, the badge renders as a typographic pill. That reads as
 * deliberate rather than broken, and says the same thing honestly.
 *
 * Drop artwork into `public/credentials/` and fill in `file` — ideally SVG,
 * or PNG on transparent, since the strip sits on navy.
 */
export interface Credential {
  /** The claim, as it should read. */
  label: string
  /** Filename under public/credentials/. Empty renders the text pill. */
  file?: string
  /** Registration or certificate number, where there is one worth showing. */
  detail?: string
}

export const CREDENTIALS: Credential[] = [
  // Both of these have official artwork, and neither is free to take. The
  // DPIIT circular treats the Startup India logo as protected proprietary
  // material and gates website use behind written permission; the Ministry
  // of MSME's logo policy needs Joint Secretary (SME) approval for anything
  // outside its exempt categories. The files to use are the ones issued with
  // your own recognition and Udyam certificates — not copies off the web.
  { label: 'Startup India Recognised' },
  { label: 'MSME / Udyam Registered' },
  // No logo exists for this one. A registered trademark is denoted by ®,
  // which the NS Ventures wordmark already carries.
  { label: 'Registered Trademark', detail: '®' },
]
