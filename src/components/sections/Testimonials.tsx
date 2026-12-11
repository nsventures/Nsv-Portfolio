import { useEffect, useRef, useState } from 'react'

import type { CSSProperties } from 'react'
import { cn } from '../../lib/utils'
import { clientLogoMetrics, clientLogoSrc } from '../../data/clientLogos'
import { PRESS } from '../../data/press'
import { TESTIMONIALS, type Testimonial } from '../../data/testimonials'

/**
 * What clients say, ported from the NS Ventures International site.
 *
 * The quotes run as a marquee rather than a timed carousel — there are
 * fourteen of them and nobody waits through one at a time. Each card carries
 * the developer's own mark so the name means something.
 *
 * Hovering stops the row, which is the only way to finish reading one. Under
 * reduced motion the row sits still.
 */
function QuoteCard({ quote, name, role, company, logo, clientLogo }: Testimonial) {
  // Prefer the client-strip artwork so one brand looks the same everywhere on
  // the page. mix-blend-multiply because those files are on white, the way
  // the marquee needs them — without it they sit in a visible white box.
  const src = clientLogo
    ? clientLogoSrc(clientLogo)
    : `${import.meta.env.BASE_URL}testimonials/${logo}`
  // The same measurements the marquee uses, so a brand is the same size here
  // as it is down there, and sits flush left against its mark rather than
  // against the empty space its file happens to carry.
  const metrics = clientLogo ? clientLogoMetrics(clientLogo) : null

  return (
    <figure className="relative flex w-[clamp(264px,78vw,320px)] shrink-0 flex-col rounded-2xl border border-border bg-white p-4 shadow-[0_1px_2px_rgba(0,45,84,0.04),0_12px_32px_-20px_rgba(0,45,84,0.3)] transition-shadow duration-300 ease-out hover:shadow-[0_1px_2px_rgba(0,45,84,0.05),0_18px_44px_-20px_rgba(0,45,84,0.38)] sm:w-[400px] sm:p-6">
      <img
        src={src}
        alt={company}
        loading="lazy"
        decoding="async"
        style={
          metrics
            ? ({
                ...(metrics.scale !== 1 ? { '--logo-scale': metrics.scale } : null),
                ...(metrics.padLeft ? { '--logo-pad-l': metrics.padLeft } : null),
                ...(metrics.padRight ? { '--logo-pad-r': metrics.padRight } : null),
              } as CSSProperties)
            : undefined
        }
        // Measured, not a fixed box. A fixed box kept every logo inside the
        // same rectangle but did nothing about how much of it each one
        // filled, so M3M covered it and L&T Realty floated small in the
        // middle. client-logo scales each by what it actually reads as.
        className={cn(
          metrics ? 'client-logo' : 'h-12 w-32 object-contain object-left sm:h-14 sm:w-44',
          clientLogo && 'mix-blend-multiply',
        )}
      />
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        className="absolute top-5 right-5 h-9 w-9 fill-cyan/30 sm:top-6 sm:right-6 sm:h-10 sm:w-10"
      >
        <path d="M9.6 6.2c-3.1 1.5-5 4.2-5 7.6 0 2.5 1.5 4 3.6 4 1.9 0 3.3-1.4 3.3-3.2 0-1.8-1.2-3.1-3-3.1-.3 0-.6 0-.8.1.4-1.6 1.7-3 3.4-3.9l-1.5-1.5Zm8.4 0c-3.1 1.5-5 4.2-5 7.6 0 2.5 1.5 4 3.6 4 1.9 0 3.3-1.4 3.3-3.2 0-1.8-1.2-3.1-3-3.1-.3 0-.6 0-.8.1.4-1.6 1.7-3 3.4-3.9L18 6.2Z" />
      </svg>

      <blockquote className="mt-4 grow text-[13px] leading-relaxed text-slate sm:text-[14px]">
        &ldquo;{quote}&rdquo;
      </blockquote>

      <figcaption className="mt-4 flex items-baseline gap-2 border-t border-border pt-3.5">
        <span className="text-[14px] font-semibold tracking-[-0.01em] text-navy">{name}</span>
        {role ? <span className="truncate text-[12.5px] text-slate-light">{role}</span> : null}
      </figcaption>
    </figure>
  )
}

export function Testimonials() {
  const rootRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setVisible(true)
      },
      { threshold: 0.12 },
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  const rise = (delay: number) => ({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translateY(0)' : 'translateY(20px)',
    transition: `opacity 620ms ease-out ${delay}ms, transform 620ms ease-out ${delay}ms`,
  })

  return (
    <section
      id="testimonials"
      className="relative overflow-hidden bg-off-white pt-[clamp(72px,13vh,140px)] pb-[clamp(36px,6vh,64px)] scroll-mt-24"
      aria-label="Client testimonials"
    >
      {/* A soft wash so the band is not a flat slab of grey. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_55%_at_50%_0%,rgba(41,171,226,0.14),transparent_70%)]"
      />

      <div ref={rootRef} className="relative">
        <div
          className="mx-auto mb-[clamp(48px,8vh,96px)] max-w-[1440px] px-5 text-center sm:px-10"
          style={rise(0)}
        >
          <h2 className="font-display text-[1.9rem] leading-[1.1] font-bold tracking-[-0.02em] text-balance text-navy sm:text-4xl lg:text-[44px]">
            In their words, and in the news
          </h2>
        </div>

        <div style={rise(120)} className="testimonial-marquee" data-no-drone-cursor>
          <div className="testimonial-marquee-track">
            {[0, 1].map((pass) => (
              <div key={pass} aria-hidden={pass === 1} className="testimonial-marquee-list">
                {TESTIMONIALS.map((item, i) => (
                  <QuoteCard key={`${pass}-${item.name}-${i}`} {...item} />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Where the work has been written about. Same section as the quotes
            because both answer the same question — can this company be
            trusted with the project. */}
        <div
          className="mx-auto mt-[clamp(56px,10vh,120px)] w-full max-w-[1440px] px-5 sm:px-10"
          style={rise(240)}
        >
          <ul className="grid grid-cols-3 items-center gap-x-5 gap-y-4 sm:gap-x-12 sm:gap-y-8 lg:grid-cols-6 lg:gap-x-10">
            {PRESS.map(({ name, file, href }) => (
              <li key={name} className="flex justify-center">
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`${name} — read the coverage`}
                  className="flex h-[clamp(52px,8vh,76px)] w-full items-center justify-center opacity-65 transition-opacity duration-300 ease-out hover:opacity-100 sm:h-[clamp(72px,12vh,110px)]"
                  data-cursor="pointer"
                >
                  <img
                    src={`${import.meta.env.BASE_URL}press/${file}`}
                    alt={`${name} — read the coverage`}
                    loading="lazy"
                    decoding="async"
                    className="max-h-[clamp(44px,7vh,68px)] w-auto max-w-full object-contain sm:max-h-[clamp(64px,10vh,96px)]"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
