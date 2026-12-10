import { useEffect, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { submitPortfolioCallback } from '../../api/portfolioCallback'
import { DEFAULT_PHONE_COUNTRY, findPhoneCountry } from '../../data/phoneCountries'
import { pauseSmoothScroll, resumeSmoothScroll } from '../../lib/lenisControl'
import { executeRecaptcha, isRecaptchaConfigured, preloadRecaptcha } from '../../lib/recaptcha'
import { parseE164Phone, toE164, validateNationalNumber } from '../../lib/phone'
import { ENQUIRY_SERVICES } from '../../data/enquiryServices'
import { cn } from '../../lib/utils'
import { Logo } from './Logo'
import { PhoneInput } from './PhoneInput'

interface PortfolioCallbackModalProps {
  initialName?: string
  initialPhone?: string
  projectName?: string | null
  onClose: () => void
}

interface FormState {
  service: string
  name: string
  email: string
  countryCode: string
  phone: string
  message: string
}

export function PortfolioCallbackModal({
  initialName = '',
  initialPhone = '',
  projectName,
  onClose,
}: PortfolioCallbackModalProps) {
  const parsedInitialPhone = parseE164Phone(initialPhone)
  const [data, setData] = useState<FormState>({
    name: initialName,
    email: '',
    countryCode: initialPhone ? parsedInitialPhone.countryCode : DEFAULT_PHONE_COUNTRY.code,
    phone: parsedInitialPhone.nationalNumber,
    service: '',
    message: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [emailError, setEmailError] = useState<string | null>(null)
  const [phoneError, setPhoneError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    pauseSmoothScroll()
    void preloadRecaptcha().catch(() => {
      // First click will retry; avoid noisy UI on open
    })
    return () => resumeSmoothScroll()
  }, [])

  const inputClass = (hasError?: boolean) =>
    cn(
      'w-full rounded-xl border bg-off-white px-4 py-3 text-sm text-navy placeholder:text-slate-light',
      'focus:border-cyan focus:outline-none focus:ring-2 focus:ring-cyan/20 transition-all',
      hasError ? 'border-red-400' : 'border-border',
    )

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    const country = findPhoneCountry(data.countryCode)
    const nextPhoneError = validateNationalNumber(country, data.phone)
    const email = data.email.trim()
    let nextEmailError: string | null = null
    if (!email) nextEmailError = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextEmailError = 'Enter a valid email'

    if (!data.name.trim()) {
      setError('Please fill in name, email, and phone.')
      setEmailError(nextEmailError)
      setPhoneError(nextPhoneError)
      return
    }

    if (nextEmailError) {
      setEmailError(nextEmailError)
      setPhoneError(nextPhoneError)
      setError(null)
      return
    }

    if (nextPhoneError) {
      setPhoneError(nextPhoneError)
      setEmailError(null)
      setError(null)
      return
    }

    setSubmitting(true)
    setError(null)
    setEmailError(null)
    setPhoneError(null)

    try {
      let captchaToken: string | null = null
      if (isRecaptchaConfigured()) {
        captchaToken = await executeRecaptcha('portfolio_callback')
        if (!captchaToken) {
          setError('Security check failed. Please try again.')
          return
        }
      }

      await submitPortfolioCallback({
        name: data.name,
        email,
        phone: toE164(country, data.phone),
        message: data.message || null,
        service: data.service || null,
        projectName,
        captchaToken,
      })
      setSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send request')
    } finally {
      setSubmitting(false)
    }
  }

  return createPortal(
    <div
      className="portfolio-callback-modal fixed inset-0 z-[130] flex items-center justify-center p-4 sm:p-6"
      role="presentation"
    >
      <button
        type="button"
        className="portfolio-access-gate-backdrop absolute inset-0"
        aria-label="Close callback form"
        onClick={onClose}
      />

      <div
        className="portfolio-access-gate-panel relative z-10 w-full max-w-lg overflow-hidden sm:max-w-xl"
        data-lenis-prevent
        role="dialog"
        aria-modal="true"
        aria-labelledby={sent ? 'portfolio-callback-success-title' : 'portfolio-callback-title'}
      >
        {!sent && (
          <div className="portfolio-access-gate-header px-6 py-5 sm:px-7">
            <Logo size="sm" className="h-8 sm:h-9" />
            <h2 id="portfolio-callback-title" className="mt-3 font-display text-xl font-bold text-white">
              We&apos;ll Call You Back
            </h2>
            {/* A number, not "shortly". A concrete promise is the strongest
                thing a callback form can say — and the one most likely to be
                checked, so the team has to be able to keep it. */}
            <p className="mt-1.5 flex items-center gap-2 text-sm text-white/80">
              <span
                aria-hidden
                className="inline-flex h-1.5 w-1.5 shrink-0 rounded-full bg-cyan shadow-[0_0_0_3px_rgba(41,171,226,0.25)]"
              />
              We reply within <strong className="font-semibold text-white">30 minutes</strong>
            </p>
          </div>
        )}

        <div className={cn('px-6 py-6 sm:px-7', sent && 'sm:py-8')}>
          {sent ? (
            <div className="text-center py-4">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M5 13l4 4L19 7"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <p id="portfolio-callback-success-title" className="text-lg font-semibold text-navy">
                Request Received
              </p>
              <p className="mt-2 text-base text-slate">
                Our team will reach out to you shortly.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 w-full rounded-xl bg-navy py-3.5 text-base font-semibold text-white hover:bg-navy-light transition-colors"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate">
                  Name
                </label>
                <input
                  value={data.name}
                  onChange={(e) => setData((p) => ({ ...p, name: e.target.value }))}
                  className={inputClass()}
                  placeholder="Your name"
                  autoComplete="name"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate">
                  Email
                </label>
                <input
                  type="email"
                  value={data.email}
                  onChange={(e) => {
                    setData((p) => ({ ...p, email: e.target.value }))
                    if (emailError) setEmailError(null)
                  }}
                  className={inputClass(!!emailError)}
                  placeholder="you@email.com"
                  autoComplete="email"
                />
                {emailError && <p className="mt-1 text-xs text-red-500">{emailError}</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate">
                  Phone
                </label>
                <PhoneInput
                  countryCode={data.countryCode}
                  nationalNumber={data.phone}
                  onCountryChange={(countryCode) => {
                    setData((prev) => ({ ...prev, countryCode }))
                    if (phoneError) setPhoneError(null)
                  }}
                  onNationalNumberChange={(phone) => {
                    setData((prev) => ({ ...prev, phone }))
                    if (phoneError) setPhoneError(null)
                  }}
                  error={phoneError ?? undefined}
                  disabled={submitting}
                />
              </div>
              <div>
                <label
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate"
                  htmlFor="callback-service"
                >
                  What do you need{' '}
                  <span className="font-normal normal-case text-slate-light">(optional)</span>
                </label>
                <select
                  id="callback-service"
                  value={data.service}
                  onChange={(e) => setData((p) => ({ ...p, service: e.target.value }))}
                  className={cn(inputClass(), 'cursor-pointer appearance-none bg-no-repeat pr-9')}
                  style={{
                    // A bare <select> renders a grey native arrow that fights
                    // the field styling; this is the same chevron the rest of
                    // the site uses, inlined so it needs no extra request.
                    backgroundImage:
                      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='none' stroke='%234a6278' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M5 7.5 10 12.5 15 7.5'/%3E%3C/svg%3E\")",
                    backgroundPosition: 'right 0.65rem center',
                    backgroundSize: '1.1rem',
                  }}
                  disabled={submitting}
                >
                  <option value="">Select a service…</option>
                  {ENQUIRY_SERVICES.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs  font-semibold uppercase tracking-wide text-slate">
                  Message <span className="font-normal normal-case text-slate-light">(optional)</span>
                </label>
                <textarea
                  value={data.message}
                  onChange={(e) => setData((p) => ({ ...p, message: e.target.value }))}
                  rows={3}
                  className={cn(inputClass(), 'resize-none')}
                  placeholder="Best time to call, project details…"
                />
              </div>

              {error && <p className="text-center text-xs text-red-500">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-navy py-3 text-sm font-semibold text-white shadow-lg shadow-navy/15 hover:bg-navy-light transition-colors disabled:opacity-50"
              >
                {submitting ? 'Sending…' : 'Request Callback'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2 text-sm text-slate hover:text-navy transition-colors"
              >
                Cancel
              </button>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
