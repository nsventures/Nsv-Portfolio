import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

import { pauseSmoothScroll, resumeSmoothScroll } from '../../lib/lenisControl'
import { CallbackForm } from './CallbackForm'
import { Logo } from './Logo'

/**
 * The callback dialog that opens once a visitor has read far enough.
 *
 * Ported from the NS Ventures International site: a two-pane dialog with the
 * company's own footage on the left and the form on the right, so it reads as
 * an invitation rather than a bare form popped in someone's face.
 *
 * Three rules it has to obey, because an uninvited dialog is otherwise just
 * an interstitial:
 *
 *   - it fires once per browser session, never again after being dismissed;
 *   - it never opens while another dialog is already up;
 *   - it opens on reading depth, not on a timer, so it only interrupts
 *     someone who has actually got that far.
 */
const SEEN_KEY = 'nsv-scroll-callback-seen'

/**
 * The clip for the left pane: our own drone work, cropped to portrait so the
 * whole frame is used rather than object-cover throwing most of it away.
 * The pane is desktop-only, so phones never pay for the download.
 */
const VIDEO_SRC = `${import.meta.env.BASE_URL}callback-aerial.mp4`
const VIDEO_POSTER = `${import.meta.env.BASE_URL}callback-aerial-poster.jpg`

function hasBeenSeen(): boolean {
  try {
    return sessionStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return false
  }
}

function markSeen(): void {
  try {
    sessionStorage.setItem(SEEN_KEY, '1')
  } catch {
    // Private mode. Worst case it offers once more next navigation.
  }
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden>
      <path
        d="M6 6l12 12M18 6L6 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function ScrollCallbackModal({
  /** How far down the page before it offers. 0.55 is past the portfolio. */
  depth = 0.55,
  /** Another dialog is open; hold off. */
  suppressed = false,
}: {
  depth?: number
  suppressed?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    if (hasBeenSeen()) return

    const onScroll = () => {
      const scrolled = window.scrollY + window.innerHeight
      const reached = scrolled / document.documentElement.scrollHeight >= depth
      if (!reached) return
      window.removeEventListener('scroll', onScroll)
      // Checked here rather than in the condition above so a visitor who
      // scrolls past while the access gate is up still gets offered later.
      if (hasBeenSeen()) return
      setOpen(true)
      markSeen()
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [depth])

  useEffect(() => {
    if (!open) return
    pauseSmoothScroll()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      resumeSmoothScroll()
    }
  }, [open])

  if (!open || suppressed) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6"
      role="presentation"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={() => setOpen(false)}
        className="absolute inset-0 cursor-default bg-navy-deep/60 backdrop-blur-md"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="scroll-callback-title"
        className="relative z-10 grid max-h-[92dvh] w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl md:grid-cols-[1.05fr_1fr]"
      >
        {/* Left pane: our own footage, which is the argument for the form
            next to it. */}
        <div className="relative hidden min-h-[420px] overflow-hidden bg-navy-deep md:block">
          {VIDEO_SRC ? (
            <video
              className="absolute inset-0 h-full w-full object-cover"
              src={VIDEO_SRC}
              poster={VIDEO_POSTER || undefined}
              autoPlay
              muted
              loop
              playsInline
              preload="none"
              aria-hidden
            />
          ) : (
            <div
              aria-hidden
              className="absolute inset-0 bg-[radial-gradient(90%_70%_at_20%_0%,rgba(41,171,226,0.35),transparent_70%)]"
            />
          )}

          {/* Neutral shade rather than brand navy: a blue wash over footage
              makes it look colour-cast. Reaches far enough up the pane to
              hold the wordmark and the heading, which sit over lit balconies
              in part of the clip. */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 via-45% to-transparent" />

          <div className="absolute inset-x-0 bottom-0 p-7">
            <Logo tone="light" />
            <p className="mt-5 max-w-[16ch] text-[34px] leading-[1.06] font-bold tracking-[-0.025em] text-white lg:text-[40px]">
              Tell us what you&rsquo;re building
            </p>
            <p className="mt-4 max-w-[34ch] text-[15px] leading-relaxed text-white/75">
              Films, virtual tours and the technology that carries them, for
              developers across India.
            </p>
          </div>
        </div>

        {/* Right pane: the form, on white. */}
        <div className="relative max-h-[92dvh] overflow-y-auto overscroll-contain bg-white px-5 py-8 sm:px-8">
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close"
            className="absolute top-4 right-4 text-slate/50 transition-colors hover:text-navy"
            data-cursor="pointer"
          >
            <CloseIcon className="h-5 w-5" />
          </button>

          {sent ? (
            <div className="flex min-h-[18rem] flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cyan/15">
                <svg viewBox="0 0 24 24" className="h-6 w-6 text-cyan" fill="none" aria-hidden>
                  <path
                    d="M5 13l4 4L19 7"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h2 className="font-display mt-4 text-xl font-bold text-navy">
                Thanks — that&rsquo;s with us
              </h2>
              <p className="mt-2 text-sm text-slate">
                Our team will connect with you in 30 minutes.
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="btn mt-6 rounded-xl bg-navy px-6 py-2.5 text-sm font-semibold text-white"
                data-cursor="pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <>
              <h2
                id="scroll-callback-title"
                className="font-display pr-8 text-[26px] leading-[1.2] font-bold tracking-[-0.02em] text-navy"
              >
                Let&rsquo;s discuss your project
              </h2>
              <p className="mt-2 mb-7 text-[14.5px] leading-relaxed text-slate">
                Our team will connect with you in{' '}
                <strong className="font-semibold text-navy">30 minutes</strong>.
              </p>
              <CallbackForm onSent={() => setSent(true)} submitLabel="Request Callback" />
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
