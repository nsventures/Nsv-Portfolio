import { useEffect } from 'react'
import { createPortal } from 'react-dom'

import { REGIONS } from '../../data/regions'

/**
 * Markets panel, ported from the NS Ventures International site.
 *
 * The site serves one set of pages, so picking a market does not switch
 * locale: it opens the callback form. Nothing here claims a localised site
 * that does not exist.
 */
export function RegionsPanel({
  open,
  onClose,
  onPickMarket,
}: {
  open: boolean
  onClose: () => void
  onPickMarket: () => void
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    // The portfolio modals set this class to hold the page still; reuse it so
    // the marquee behind also pauses.
    document.body.classList.add('portfolio-modal-open')
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.classList.remove('portfolio-modal-open')
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[150] flex justify-center p-3 sm:p-6">
      <button
        type="button"
        aria-label="Close markets"
        className="absolute inset-0 bg-navy-deep/70 backdrop-blur-sm"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="regions-title"
        className="relative z-10 flex max-h-full w-full max-w-[1100px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-5 sm:px-8">
          <h2
            id="regions-title"
            className="font-display text-lg font-semibold tracking-[-0.02em] text-navy sm:text-xl"
          >
            Select Your Market
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-slate transition-colors duration-300 ease-out hover:text-navy"
            data-cursor="pointer"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden>
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-8 sm:py-8">
          <p className="mb-7 max-w-[70ch] text-[13.5px] leading-relaxed text-slate">
            We produce for developers across these markets from our bases in India. Pick
            one and tell us about the project.
          </p>

          {REGIONS.map(({ region, markets }) => (
            <section key={region} className="mb-8 last:mb-0">
              <h3 className="font-display mb-3 text-[15px] font-semibold tracking-[-0.01em] text-navy">
                {region}
              </h3>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {markets.map(({ name, note, home }) => (
                  <li key={name}>
                    <button
                      type="button"
                      onClick={() => {
                        onClose()
                        onPickMarket()
                      }}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg px-4 py-3 text-left transition-colors duration-300 ease-out ${
                        home
                          ? 'bg-cyan/10 ring-1 ring-cyan/35 hover:bg-cyan/15'
                          : 'bg-off-white hover:bg-cyan/10'
                      }`}
                      data-cursor="pointer"
                    >
                      <span className="min-w-0 text-[14px] font-medium text-navy">
                        {name}
                        {home ? (
                          <span className="ml-2 text-[11px] font-semibold tracking-[0.06em] text-cyan-dim uppercase">
                            Base
                          </span>
                        ) : null}
                      </span>
                      <span className="shrink-0 text-[12.5px] text-slate-light">{note}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  )
}
