import { useEffect, useRef, useState } from 'react'

import { FAQS } from '../../data/faqs'
import { GradientWave } from '../ui/GradientWave'

/** Ported from the NS Ventures International site, restyled onto this site's tokens. */
function Chevron({ open }: { open: boolean }) {
  return (
    <span
      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ease-out sm:h-8 sm:w-8 ${
        open
          ? 'rotate-180 border-cyan bg-cyan text-white'
          : 'border-border bg-navy/5 text-slate'
      }`}
      aria-hidden
    >
      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none">
        <path
          d="M5 7.5 10 12.5 15 7.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

function FaqItem({
  q,
  a,
  open,
  onToggle,
  visible,
  index,
}: {
  q: string
  a: string
  open: boolean
  onToggle: () => void
  visible: boolean
  index: number
}) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border backdrop-blur-sm transition-colors duration-300 ${
        open
          ? 'border-cyan/45 bg-white shadow-[0_6px_28px_-14px_rgba(0,45,84,0.35)]'
          : 'border-border bg-white/70 hover:border-cyan/30 hover:bg-white'
      }`}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(18px)',
        transition: `opacity 520ms ease-out ${60 + index * 60}ms, transform 520ms ease-out ${
          60 + index * 60
        }ms, border-color 300ms ease, background-color 300ms ease`,
      }}
    >
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="flex w-full cursor-pointer items-start justify-between gap-4 px-4 py-4 text-left sm:px-6 sm:py-5"
          data-cursor="pointer"
        >
          <span
            className={`text-sm font-semibold leading-snug transition-colors duration-300 sm:text-base md:text-[17px] ${
              open ? 'text-navy' : 'text-navy/85'
            }`}
          >
            {q}
          </span>
          <Chevron open={open} />
        </button>
      </h3>

      {/* 0fr → 1fr animates to the content's own height, no measuring needed. */}
      <div
        className="grid transition-[grid-template-rows] duration-[400ms] ease-out"
        style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden">
          <p
            className={`px-4 pr-12 pb-5 text-[13px] leading-relaxed text-slate transition-opacity duration-300 sm:px-6 sm:pr-16 sm:pb-6 sm:text-sm ${
              open ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {a}
          </p>
        </div>
      </div>
    </div>
  )
}

export function Faq() {
  const rootRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  // Nothing opens on arrival: the questions are the content here.
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setVisible(true)
      },
      { threshold: 0.2 },
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      id="faq"
      className="relative overflow-hidden bg-white scroll-mt-24"
      aria-label="Frequently asked questions"
    >
      <GradientWave variant="light" />

      <div
        ref={rootRef}
        className="relative flex flex-col items-center justify-center px-5 py-[clamp(48px,9vh,96px)] sm:px-8 md:px-12 lg:px-20 xl:px-28"
      >
        <div className="mb-7 max-w-3xl text-center md:mb-9">
          <h2 className="font-display text-[1.8rem] font-bold tracking-tight text-navy sm:text-4xl md:text-[42px] lg:text-[46px]">
            Frequently Asked Questions
          </h2>
          <p className="mx-auto mt-3 text-sm leading-relaxed text-balance text-slate sm:text-base">
            What developers ask us before a project begins.
          </p>
        </div>

        <div className="grid w-full max-w-5xl grid-cols-1 items-start gap-2.5 lg:grid-cols-2 lg:gap-x-5 lg:gap-y-3">
          {FAQS.map((faq, index) => (
            <FaqItem
              key={faq.q}
              {...faq}
              index={index}
              visible={visible}
              open={openIndex === index}
              onToggle={() => setOpenIndex(openIndex === index ? null : index)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
