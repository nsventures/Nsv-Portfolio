import { useEffect, useState, type FormEvent } from 'react'

import { submitPortfolioCallback } from '../../api/portfolioCallback'
import { ENQUIRY_SERVICES } from '../../data/enquiryServices'
import { DEFAULT_PHONE_COUNTRY, findPhoneCountry } from '../../data/phoneCountries'
import { parseE164Phone, toE164, validateNationalNumber } from '../../lib/phone'
import { executeRecaptcha, isRecaptchaConfigured, preloadRecaptcha } from '../../lib/recaptcha'
import { cn } from '../../lib/utils'
import { PhoneInput } from './PhoneInput'

/**
 * The callback fields and their submit, on their own.
 *
 * Two places ask for a callback — the navbar button and the modal that opens
 * once a visitor has read far enough — and they must collect exactly the same
 * thing. Keeping one copy means a field added here reaches both, and the CRM
 * never has to reconcile two shapes of the same enquiry.
 *
 * The surrounding chrome (dialog, heading, video pane) belongs to the caller.
 */
interface CallbackFormProps {
  initialName?: string
  initialPhone?: string
  projectName?: string | null
  /** Where the enquiry came from, for the form's own analytics later. */
  onSent?: () => void
  submitLabel?: string
}

interface FormState {
  service: string
  name: string
  email: string
  countryCode: string
  phone: string
  message: string
}

export function CallbackForm({
  initialName = '',
  initialPhone = '',
  projectName,
  onSent,
  submitLabel = 'Request Callback',
}: CallbackFormProps) {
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

  useEffect(() => {
    void preloadRecaptcha().catch(() => {
      // The first submit retries; no need to say anything on mount.
    })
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
      onSent?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send request')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      <div>
        <label className="mb-1.5 block text-xs font-semibold tracking-wide text-slate uppercase">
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
        <label className="mb-1.5 block text-xs font-semibold tracking-wide text-slate uppercase">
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
        <label className="mb-1.5 block text-xs font-semibold tracking-wide text-slate uppercase">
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
          className="mb-1.5 block text-xs font-semibold tracking-wide text-slate uppercase"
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
            // A bare <select> renders a grey native arrow that fights the
            // field styling; this is the site's own chevron, inlined so it
            // needs no extra request.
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
        <label className="mb-1.5 block text-xs font-semibold tracking-wide text-slate uppercase">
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
        className="w-full rounded-xl bg-navy py-3 text-sm font-semibold text-white shadow-lg shadow-navy/15 transition-colors hover:bg-navy-light disabled:opacity-50"
        data-cursor="pointer"
      >
        {submitting ? 'Sending…' : submitLabel}
      </button>
    </form>
  )
}
