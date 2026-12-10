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
  /**
   * Height classes for the artwork.
   *
   * One height for every badge does not work here: the Startup India mark is
   * a single word and reads fine small, while the MSME mark stacks three
   * lines of text and turns to mush at the same size. Sized per logo so the
   * *text inside them* ends up comparable, which is what the eye judges.
   */
  height?: string
}

export const CREDENTIALS: Credential[] = [
  // Taken from the official portals — startupindia.gov.in and
  // udyamregistration.gov.in — not from a third-party copy. Both are shown
  // on the strength of the company's own recognition and Udyam registration.
  //
  // Both ship as dark artwork on transparent, so the footer sets them on a
  // white plate rather than recolouring them. Repainting a government
  // emblem to suit a dark background is not a change anyone gets to make.
  { label: 'Startup India Recognised', file: 'startup-india.png', height: 'h-7 sm:h-8' },
  { label: 'MSME / Udyam Registered', file: 'msme-udyam.png', height: 'h-11 sm:h-[3.25rem]' },
]
