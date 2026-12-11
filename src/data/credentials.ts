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
   * Height classes for the artwork, where one badge needs to differ.
   * Left unset they all share the footer's default, so the plates sit level.
   */
  height?: string
  /**
   * Padding classes for the white plate behind the artwork.
   *
   * A square mark set to the same height as a wide wordmark reads much
   * smaller, because the eye compares area rather than height. Trading the
   * plate's padding for image height lets a square mark fill its plate while
   * the plates themselves stay the same height and sit level.
   */
  plate?: string
}

export const CREDENTIALS: Credential[] = [
  // Taken from the official portals — startupindia.gov.in and
  // udyamregistration.gov.in — not from a third-party copy. Both are shown
  // on the strength of the company's own recognition and Udyam registration.
  //
  // Both ship as dark artwork on transparent, so the footer sets them on a
  // white plate rather than recolouring them. Repainting a government
  // emblem to suit a dark background is not a change anyone gets to make.
  { label: 'Startup India Recognised', file: 'startup-india.png' },
  // The square MSME mark, not the wide ministry wordmark: at badge height
  // the wordmark's three lines of type were a smudge. Two changes to the
  // file, both for legibility at 52px and neither touching the mark itself:
  // it arrived as a JPEG on a grey ground, so the ground is lifted to white
  // to sit on the plate, and the two lines of fine print under the wordmark
  // are cropped off, since they only ever rendered as grey texture.
  {
    label: 'MSME / Udyam Registered',
    file: 'msme.png',
    height: 'h-[3.25rem] sm:h-[3.75rem]',
    plate: 'px-3 py-0.5',
  },
  // The supplied artwork was the full IP India lockup: emblem over two lines
  // of Hindi and English. At the height these badges run, that text is a
  // grey smudge, so the file here is the emblem cropped out of it. Nothing
  // is redrawn or recoloured -- it is the official mark, cropped.
  // Square, so it needs the height the wordmarks spend on side-to-side room
  // to carry the same weight. The padding gives way by exactly as much as
  // the image grows, so every plate stays the same height.
  {
    label: 'Trademark Registered',
    file: 'ip-india.png',
    height: 'h-[3.25rem] sm:h-[3.75rem]',
    plate: 'px-3 py-0.5',
  },
]
