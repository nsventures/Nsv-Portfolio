/**
 * A gradient bridge between two sections whose grounds differ.
 *
 * The page stacks white, off-white and navy sections, and each change of
 * ground drew a hard horizontal line across the viewport. Rather than give
 * every section a gradient background — which fights the washes and the wave
 * backdrop some of them already paint — the blend lives in its own strip
 * between them.
 *
 * Colours are theme tokens, so the bridge follows any palette change.
 */
export function SectionFade({
  from,
  to,
  className = '',
}: {
  /** CSS colour the strip starts at — match the section above. */
  from: string
  /** CSS colour it ends at — match the section below. */
  to: string
  className?: string
}) {
  return (
    <div
      aria-hidden
      className={`h-[clamp(44px,6vh,96px)] w-full ${className}`}
      style={{ background: `linear-gradient(to bottom, ${from}, ${to})` }}
    />
  )
}

/** The grounds in play, so callers name a section rather than a hex value. */
export const GROUND = {
  white: 'var(--color-white)',
  offWhite: 'var(--color-off-white)',
  navyDeep: 'var(--color-navy-deep)',
} as const
