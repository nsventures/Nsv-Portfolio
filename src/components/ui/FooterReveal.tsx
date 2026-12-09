import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Scroll reveal for the footer, ported from the NS Ventures International
 * site. GSAP is already a dependency here, so it is imported lazily for the
 * same reason it is there: the footer is below the fold on every screen.
 *
 * Children marked `data-reveal` rise in sequence as the footer enters view.
 * They are visible by default in the markup, so the footer still reads if the
 * animation never runs and nothing is left stranded at zero opacity.
 */
export function FooterReveal({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let ctx: { revert: () => void } | undefined
    let cancelled = false

    void (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ])
      if (cancelled) return

      gsap.registerPlugin(ScrollTrigger)

      ctx = gsap.context(() => {
        const targets = gsap.utils.toArray<HTMLElement>('[data-reveal]')
        if (!targets.length) return

        gsap.from(targets, {
          y: 26,
          opacity: 0,
          duration: 0.7,
          ease: 'power2.out',
          stagger: 0.07,
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        })
      }, el)
    })()

    return () => {
      cancelled = true
      ctx?.revert()
    }
  }, [])

  return <div ref={root}>{children}</div>
}
