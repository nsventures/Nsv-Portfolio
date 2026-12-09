/**
 * Animated gradient wave backdrop, ported from the NS Ventures International
 * site. Two tiled wave bands drift in opposite directions over a soft radial
 * glow; `variant` picks the palette so sibling sections can share the motion
 * while reading as different grounds.
 *
 * The keyframes (wave-drift-front / wave-drift-back / wave-glow) live in
 * index.css. `motion-safe:` keeps all three still under reduced motion.
 */
const PALETTES = {
  /** Same motion on a white ground — tints only, so dark copy stays readable. */
  light: {
    base: '#ffffff',
    glow: 'rgba(41, 171, 226, 0.20)',
    front: ['#29abe2', '#bae6fd'],
    back: ['#38bdf8', '#e0f2fe'],
  },
  brand: {
    base: '#002d54',
    glow: 'rgba(41, 171, 226, 0.30)',
    front: ['#29abe2', '#1a8fbf'],
    back: ['#00aeef', '#001a33'],
  },
} as const

/** Seamless tile: the path starts and ends at the same y, so it loops cleanly. */
const WAVE_FRONT =
  'M0,150 C240,70 480,230 720,150 C960,70 1200,230 1440,150 L1440,420 L0,420 Z'
const WAVE_BACK =
  'M0,190 C180,260 420,90 720,170 C1020,250 1260,100 1440,190 L1440,420 L0,420 Z'

export function GradientWave({ variant = 'light' }: { variant?: keyof typeof PALETTES }) {
  const p = PALETTES[variant]
  const id = `wave-${variant}`

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ backgroundColor: p.base }}
      aria-hidden
    >
      {/* Soft centre glow, breathing slowly behind the waves. */}
      <div
        className="absolute top-[38%] left-1/2 h-[120vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl motion-safe:animate-[wave-glow_14s_ease-in-out_infinite]"
        style={{ background: `radial-gradient(circle, ${p.glow} 0%, transparent 68%)` }}
      />

      {/* Wave bands, pinned to the bottom of the section. */}
      <div className="absolute inset-x-0 bottom-0 h-[62%] min-h-[320px]">
        <svg
          className="absolute inset-x-0 bottom-0 h-full w-[200%] opacity-45 motion-safe:animate-[wave-drift-back_26s_linear_infinite]"
          viewBox="0 0 2880 420"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={`${id}-back`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={p.back[0]} stopOpacity="0.55" />
              <stop offset="100%" stopColor={p.back[1]} stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <g fill={`url(#${id}-back)`}>
            <path d={WAVE_BACK} />
            <path d={WAVE_BACK} transform="translate(1440,0)" />
          </g>
        </svg>

        <svg
          className="absolute inset-x-0 bottom-0 h-full w-[200%] opacity-30 motion-safe:animate-[wave-drift-front_18s_linear_infinite]"
          viewBox="0 0 2880 420"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={`${id}-front`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={p.front[0]} stopOpacity="0.6" />
              <stop offset="100%" stopColor={p.front[1]} stopOpacity="0" />
            </linearGradient>
          </defs>
          <g fill={`url(#${id}-front)`}>
            <path d={WAVE_FRONT} />
            <path d={WAVE_FRONT} transform="translate(1440,0)" />
          </g>
        </svg>
      </div>

      {/* Settle the content area back toward the section ground. */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(to bottom, ${p.base} 0%, transparent 32%, transparent 62%, ${p.base}cc 100%)`,
        }}
      />
    </div>
  )
}
