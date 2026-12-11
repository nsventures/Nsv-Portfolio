import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { useInViewRef } from '../../hooks/useMotion'
import { MagneticButton } from '../ui/Motion'
import { ClientLogoMarquee } from '../ui/ClientLogoMarquee'
import { usePortfolioAccess } from '../../context/PortfolioAccessContext'
import {
  PORTFOLIO_FILTER_EVENT,
  readPortfolioFilters,
  scrollToPortfolioFilter,
} from '../../lib/portfolioNav'
import type { PortfolioMediaType } from '../../types/portfolio'

interface HeroStat {
  target: number
  suffix: string
  label: string
}

/**
 * Only opens on a click, and it brings framer-motion with it. Imported
 * eagerly it put 132 kB in front of the hero's own first paint.
 */
const CommercialFlipbook = lazy(() =>
  import('../ui/CommercialFlipbook').then((m) => ({ default: m.CommercialFlipbook })),
)

const HERO_STATS: HeroStat[] = [
  { target: 9, suffix: '+', label: 'Years of Experience' },
  { target: 300, suffix: '+', label: 'Cities Covered' },
  { target: 3000, suffix: '+', label: 'Projects Delivered' },
]

// Arbitrary values on purpose: `cn` is plain clsx, so the static padding
// and text classes from MagneticButton's `xl` size would otherwise win on
// stylesheet order and these would never apply.
const HERO_BUTTON_BASE =
  'hero-cta whitespace-nowrap px-[0.75rem] py-[0.625rem] text-[0.8rem] ' +
  'sm:px-[1.5rem] sm:py-[1.25rem] sm:text-[1rem] lg:px-[2.25rem] xl:px-[2.75rem] xl:text-[1.125rem]'

const HERO_BUTTON = `${HERO_BUTTON_BASE} w-full sm:w-auto`

// Third pill: centred under the pair, matching one column's width exactly.
const HERO_BUTTON_WIDE = `${HERO_BUTTON_BASE} col-span-2 mx-auto w-[calc(50%-0.4375rem)] sm:col-auto sm:mx-0 sm:w-auto`

function HeroStatValue({ stat, active }: { stat: HeroStat; active: boolean }) {
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!active) {
      setValue(0)
      return
    }
    const duration = stat.target >= 1000 ? 1700 : 1250
    let frame = 0
    let start: number | null = null

    const step = (now: number) => {
      start ??= now
      const t = Math.min((now - start) / duration, 1)
      // The same ease the motion version used, as a cubic.
      const eased = 1 - Math.pow(1 - t, 3)
      setValue(Math.round(eased * stat.target))
      if (t < 1) frame = requestAnimationFrame(step)
    }

    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [active, stat])

  return (
    <span className="hero-stats-value font-display font-bold uppercase leading-tight tracking-wide tabular-nums">
      {value.toLocaleString('en-IN')}
      {stat.suffix}
    </span>
  )
}


function HeroStats({ className = '' }: { className?: string }) {
  const { ref, inView } = useInViewRef<HTMLDivElement>(0.35)

  return (
    <div
      ref={ref}
      className={`hero-stats z-20 w-full ${className}`}
      aria-label="Company highlights"
    >
      <div className="hero-stats-inner mx-auto grid w-full max-w-[26rem] grid-cols-3 gap-x-4 sm:max-w-xl sm:gap-x-8 md:flex md:max-w-none md:flex-wrap md:items-start md:justify-center md:gap-x-20 lg:gap-x-28">
        {HERO_STATS.map((stat) => (
          <div
            key={stat.label}
            className="hero-stats-item flex flex-col items-center justify-center text-center"
          >
            <div className="hero-stats-value-row justify-center">
              <HeroStatValue stat={stat} active={inView} />
            </div>
            <span
              className="hero-stats-label mt-2 block max-w-[7rem] text-[0.62rem] font-extrabold uppercase leading-[1.3] tracking-[0.1em] text-slate sm:max-w-[13rem] sm:text-[0.8rem] sm:tracking-[0.14em] md:max-w-none md:whitespace-nowrap md:text-sm"
            >
              {stat.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  // Highlights whichever CTA matches the filter a campaign link landed on.
  const [activeTab, setActiveTab] = useState<PortfolioMediaType>(
    () => readPortfolioFilters().media,
  )

  useEffect(() => {
    const sync = () => setActiveTab(readPortfolioFilters().media)
    const onFilter = (e: Event) => {
      setActiveTab((e as CustomEvent<PortfolioMediaType>).detail)
    }
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    window.addEventListener(PORTFOLIO_FILTER_EVENT, onFilter)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
      window.removeEventListener(PORTFOLIO_FILTER_EVENT, onFilter)
    }
  }, [])

  const goToVideos = () => {
    setActiveTab('video')
    scrollToPortfolioFilter('video')
  }
  const goToVirtualReality = () => {
    setActiveTab('virtual-tour')
    scrollToPortfolioFilter('virtual-tour')
  }
  const [commercialOpen, setCommercialOpen] = useState(false)
  const { requestAccess } = usePortfolioAccess()
  // Same gate as a portfolio item: the deck is only shown once the visitor
  // has verified. Already-verified visitors go straight in.
  const openCommercial = () =>
    requestAccess(() => setCommercialOpen(true), 'Commercial')

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative flex min-h-0 overflow-hidden bg-white sm:min-h-[min(100svh,58rem)]"
      aria-label="Hero"
    >
      {/* Brand wash: blue from the left edge, carrying past the centre
          before it clears.

          Desktop only. The gradient is sized for a wide frame; on a phone
          the same stops compress into a screen-filling blue field behind
          the headline, which is not what it was drawn for. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-cyan/35 from-0% via-cyan/16 via-35% to-transparent to-70% sm:block"
      />
      {/* Washes back out to white before the logo strip, whose tiles are
          opaque white. Paired with the wash above, so it goes with it. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden bg-gradient-to-b from-transparent from-40% via-white/80 via-58% to-white to-68% sm:block"
      />

      <div className="relative z-10 flex w-full min-w-0 flex-col justify-center max-w-[1700px] mx-auto px-5 sm:px-6 lg:px-10 pt-24 pb-6 sm:pt-[clamp(6.25rem,14.5vh,11.5rem)] sm:pb-[clamp(1.25rem,3vh,2.75rem)]">
        {/* Not animated in. This is the Largest Contentful Paint element, and
            an entrance animation meant it did not paint until React had
            mounted and the tween had run — 5.3s to 3.8s on throttled mobile
            just from dropping it. */}
        <h1
          className="font-display w-full min-w-0 text-balance text-center text-[clamp(2.1rem,9.2vw,4.75rem)] font-bold text-navy leading-[1.1] sm:text-[clamp(2rem,6.3vw,4.75rem)] lg:text-[clamp(2.25rem,5.8vw,4.5rem)]"
        >
          <span className="block sm:whitespace-nowrap">India&apos;s Largest Real Estate</span>
          <span className="block text-cyan">Content Development Company</span>
        </h1>

        <HeroStats className="mt-5 sm:mt-[clamp(1.5rem,4vh,2.5rem)]" />

        <div
          className="mx-auto mt-6 grid w-full min-w-0 max-w-[22rem] grid-cols-2 gap-3.5 sm:mt-[clamp(1.25rem,3.4vh,2.75rem)] sm:flex sm:max-w-none sm:flex-row sm:flex-wrap sm:justify-center sm:gap-4 lg:gap-6 xl:gap-8"
        >
          <MagneticButton
            size="xl"
            wave
            className={`${HERO_BUTTON} ${activeTab === 'video' ? 'border-cyan' : ''}`}
            variant="outline"
            onClick={goToVideos}
            data-cursor="pointer"
          >
            Video Portfolio
          </MagneticButton>
          <MagneticButton
            size="xl"
            wave
            className={`${HERO_BUTTON} ${activeTab === 'virtual-tour' ? 'border-cyan' : ''}`}
            variant="outline"
            onClick={goToVirtualReality}
            data-cursor="pointer"
          >
            Virtual Reality Tour
          </MagneticButton>
          <MagneticButton
            size="xl"
            wave
            className={HERO_BUTTON_WIDE}
            variant="outline"
            onClick={openCommercial}
            data-cursor="pointer"
          >
            Commercials
          </MagneticButton>
        </div>
        
        <div className="mt-4 sm:mt-[clamp(1.75rem,4vh,5rem)]">
          <ClientLogoMarquee className="logo-marquee--bleed" />
        </div>
      </div>
      {commercialOpen && (
        <Suspense fallback={null}>
          <CommercialFlipbook onClose={() => setCommercialOpen(false)} />
        </Suspense>
      )}
    </section>
  )
}
