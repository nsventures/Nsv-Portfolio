import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  ACTIVE_OPTIONAL_CATEGORIES,
  CONSENT_OPEN_EVENT,
  consentRequired,
  readConsent,
  saveConsent,
} from '../../lib/consent'

/**
 * The consent notice.
 *
 * It shows in two cases and no others: there is a non-essential category
 * registered and the visitor has not answered yet, or they asked to change
 * their answer from the footer. While the site sets nothing but strictly
 * necessary storage, it never appears — see lib/consent for why that is
 * deliberate rather than an omission.
 *
 * Reject is as prominent as Accept. A notice where refusing is a hidden
 * link is not a free choice, and both the DPDP Act and GDPR read it that
 * way.
 */
export function CookieBanner() {
  // Decided during the first render rather than in an effect: it depends
  // only on storage, so an effect would mean a second render for nothing —
  // and would flash the banner in on an already-painted page.
  const [open, setOpen] = useState(() => consentRequired() && !readConsent())
  const [forced, setForced] = useState(false)
  const [analytics, setAnalytics] = useState(false)
  const [marketing, setMarketing] = useState(false)

  useEffect(() => {
    const onOpen = () => {
      const current = readConsent()
      setAnalytics(current?.analytics ?? false)
      setMarketing(current?.marketing ?? false)
      setForced(true)
      setOpen(true)
    }
    window.addEventListener(CONSENT_OPEN_EVENT, onOpen)
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, onOpen)
  }, [])

  const decide = useCallback((choice: { analytics: boolean; marketing: boolean }) => {
    saveConsent(choice)
    setOpen(false)
    setForced(false)
  }, [])

  if (!open) return null
  // Reopened from the footer with nothing optional to decide: say so rather
  // than show an empty form.
  const nothingToDecide = !consentRequired()

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-banner-title"
      className="fixed inset-x-0 bottom-0 z-[110] p-3 sm:p-5"
    >
      <div className="mx-auto max-w-3xl rounded-2xl border border-white/10 bg-navy-deep/98 p-5 text-white shadow-[0_24px_60px_-24px_rgba(0,0,0,0.7)] backdrop-blur-md sm:p-6">
        <h2 id="cookie-banner-title" className="font-display text-base font-bold">
          Cookies and site storage
        </h2>

        {nothingToDecide ? (
          <>
            <p className="mt-2 text-sm leading-relaxed text-white/70">
              This site sets no cookies. It stores a few things in your browser so the
              portfolio remembers you have verified and does not ask twice — nothing that
              tracks you, and nothing shared with anyone. There is nothing optional to turn
              off yet.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full bg-cyan px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-cyan-bright"
              >
                Got it
              </button>
              <Link
                to="/cookie-policy"
                onClick={() => setOpen(false)}
                className="rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white/80 transition-colors hover:border-cyan hover:text-cyan"
              >
                Read the policy
              </Link>
            </div>
          </>
        ) : (
          <>
            <p className="mt-2 text-sm leading-relaxed text-white/70">
              We use strictly necessary storage to run the site. We would also like your
              consent for the items below. You can change this at any time from the footer.{' '}
              <Link to="/cookie-policy" className="text-cyan hover:underline">
                Cookie Policy
              </Link>
            </p>

            <div className="mt-4 space-y-2.5">
              {ACTIVE_OPTIONAL_CATEGORIES.includes('analytics') && (
                <label className="flex items-start gap-3 text-sm text-white/80">
                  <input
                    type="checkbox"
                    checked={analytics}
                    onChange={(e) => setAnalytics(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-cyan"
                  />
                  <span>
                    <span className="font-semibold text-white">Analytics</span> — how pages
                    are found and used, so we can improve them.
                  </span>
                </label>
              )}
              {ACTIVE_OPTIONAL_CATEGORIES.includes('marketing') && (
                <label className="flex items-start gap-3 text-sm text-white/80">
                  <input
                    type="checkbox"
                    checked={marketing}
                    onChange={(e) => setMarketing(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-cyan"
                  />
                  <span>
                    <span className="font-semibold text-white">Marketing</span> — measuring
                    our advertising and showing you relevant ads elsewhere.
                  </span>
                </label>
              )}
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => decide({ analytics: true, marketing: true })}
                className="rounded-full bg-cyan px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-cyan-bright"
              >
                Accept all
              </button>
              {/* Same weight as Accept, deliberately. */}
              <button
                type="button"
                onClick={() => decide({ analytics: false, marketing: false })}
                className="rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-cyan hover:text-cyan"
              >
                Reject optional
              </button>
              <button
                type="button"
                onClick={() => decide({ analytics, marketing })}
                className="rounded-full px-5 py-2.5 text-sm font-semibold text-white/65 transition-colors hover:text-white"
              >
                Save my choices
              </button>
            </div>
          </>
        )}

        {forced && (
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-3 text-xs text-white/40 transition-colors hover:text-white/70"
          >
            Close without changing
          </button>
        )}
      </div>
    </div>
  )
}
