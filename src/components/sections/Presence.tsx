import { useEffect, useRef, useState } from 'react'

import { OFFICES, type Office } from '../../data/offices'
import { useMediaQuery } from '../../hooks/useMotion'

/**
 * Our Presence — the six offices, each card the city's name over its own
 * skyline drawing, as nsventures.in draws them.
 *
 * The address is on the back of the card rather than under the artwork. The
 * drawings are white line-art on navy, so an address set over one lands in the
 * same tonal range as the strokes and stops being readable; flipping keeps the
 * front clean and still puts the address one gesture away.
 *
 * Hover flips on pointer devices. Without hover the first tap flips, which is
 * the same contract the portfolio cards use.
 */
/** Card ground, front and back. Close to the navy the artwork is drawn on. */
const CARD_BG = '#05335C'

function PresenceCard({ office, index, visible }: { office: Office; index: number; visible: boolean }) {
  const [flipped, setFlipped] = useState(false)
  const canHover = useMediaQuery('(hover: hover)')
  const { city, address, photo } = office

  return (
    <li
      className="presence-card group"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(18px)',
        transition: `opacity 560ms ease-out ${60 + index * 70}ms, transform 560ms ease-out ${
          60 + index * 70
        }ms`,
      }}
    >
      <div className="presence-card-perspective h-full">
        <button
          type="button"
          onClick={() => !canHover && setFlipped((f) => !f)}
          aria-label={`${city} — ${address.join(', ')}`}
          className={`presence-card-flipper relative block h-full w-full min-h-[16.5rem] cursor-pointer text-left sm:min-h-[18rem] lg:min-h-[19rem]${
            !canHover && flipped ? ' presence-card-flipped' : ''
          }`}
          data-cursor="pointer"
        >
          {/* Front: the city, over its skyline. */}
          <span className="presence-card-face absolute inset-0 overflow-hidden rounded-2xl"
            style={{ backgroundColor: CARD_BG }}>
            <img
              src={`${import.meta.env.BASE_URL}presence/${photo}`}
              alt=""
              width={1080}
              height={840}
              loading="lazy"
              decoding="async"
              className="absolute inset-x-0 bottom-0 h-[72%] w-full object-cover object-bottom"
            />
            <span className="absolute inset-x-0 top-0 block px-4 pt-5 text-center sm:pt-6">
              <span className="font-display block text-[1.75rem] font-bold tracking-[0.01em] text-white uppercase sm:text-[2.05rem] lg:text-[1.95rem] xl:text-[2.2rem]">
                {city}
              </span>
            </span>
          </span>

          {/* Back: the address, on a plain ground. */}
          <span
            className="presence-card-face absolute inset-0 flex flex-col justify-center gap-2 overflow-hidden rounded-2xl px-5 text-center sm:px-6"
            style={{ transform: 'rotateY(180deg)', backgroundColor: CARD_BG }}
          >
            <span
              aria-hidden
              className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-cyan/20 text-cyan-bright"
            >
              <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none">
                <path
                  d="M12 21s7-5.33 7-11a7 7 0 10-14 0c0 5.67 7 11 7 11z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
                <circle cx="12" cy="10" r="2.6" stroke="currentColor" strokeWidth="1.7" />
              </svg>
            </span>
            <span className="font-display block text-[1.3rem] font-bold tracking-[-0.01em] text-white sm:text-[1.45rem]">
              {city}
            </span>
            <span className="block text-[15px] leading-relaxed text-white/80 sm:text-base">
              {address.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </span>
          </span>
        </button>
      </div>
    </li>
  )
}

export function Presence() {
  const rootRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setVisible(true)
      },
      { threshold: 0.15 },
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      id="presence"
      className="relative overflow-hidden bg-off-white py-[clamp(48px,9vh,96px)] scroll-mt-24"
      aria-label="Our presence"
    >
      <div ref={rootRef} className="relative mx-auto max-w-[1340px] px-5 sm:px-8 lg:px-12">
        <div className="mb-[clamp(24px,4vh,48px)] text-center">
          <h2 className="font-display text-[1.8rem] font-bold tracking-tight text-navy sm:text-4xl md:text-[42px] lg:text-[46px]">
            Our Presence
          </h2>
          <p className="mx-auto mt-3 text-sm leading-relaxed text-balance text-slate sm:text-base">
            Six offices, shooting right across India.
          </p>
        </div>

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {OFFICES.map((office, index) => (
            <PresenceCard key={office.city} office={office} index={index} visible={visible} />
          ))}
        </ul>
      </div>
    </section>
  )
}
