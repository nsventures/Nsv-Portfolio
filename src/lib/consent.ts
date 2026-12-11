/**
 * Cookie and storage consent.
 *
 * Worth being precise about what this site actually does, because the
 * honest answer shapes the design: it sets **no cookies at all**. It keeps
 * four things in the browser's own storage, every one of them strictly
 * necessary to a feature the visitor asked for:
 *
 *   nsv-portfolio-access-v3      the verified viewing session
 *   nsv-portfolio-preview-id     which free previews have been spent
 *   nsv-portfolio-previews-left  how many are left
 *   nsv-scroll-callback-seen     so the callback offer appears once
 *
 * Vercel Analytics runs without cookies and without identifying anyone.
 *
 * Under the DPDP Act and under GDPR, strictly necessary storage does not
 * need consent. So the banner does not appear while `necessary` is all
 * there is — a site that interrupts every visitor to ask about nothing
 * trains them to dismiss the notice that will one day matter.
 *
 * Register a category here the moment something real needs it (Google
 * Analytics, the Meta pixel, an ads tag) and the banner turns itself on.
 * Nothing in that category should load until `hasConsent()` says so.
 */
export type ConsentCategory = 'necessary' | 'analytics' | 'marketing'

export interface ConsentState {
  analytics: boolean
  marketing: boolean
  /** When the choice was made, so a policy change can re-ask. */
  decidedAt: string
  /** Bumped when the categories change materially; invalidates old choices. */
  version: number
}

export const CONSENT_VERSION = 1
const STORAGE_KEY = 'nsv-consent'

/**
 * The non-essential categories currently in use.
 *
 * Empty on purpose. Add 'analytics' when a cookie-setting analytics tool
 * goes in, 'marketing' when a pixel does.
 */
export const ACTIVE_OPTIONAL_CATEGORIES: Exclude<ConsentCategory, 'necessary'>[] = []

/** True when there is anything to ask about. */
export function consentRequired(): boolean {
  return ACTIVE_OPTIONAL_CATEGORIES.length > 0
}

export function readConsent(): ConsentState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as ConsentState
    // A stale choice is no choice: if the categories have changed since,
    // the visitor agreed to something we are no longer describing.
    if (parsed.version !== CONSENT_VERSION) return null
    return parsed
  } catch {
    return null
  }
}

export function saveConsent(choice: { analytics: boolean; marketing: boolean }): void {
  const state: ConsentState = {
    ...choice,
    decidedAt: new Date().toISOString(),
    version: CONSENT_VERSION,
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Private mode: the choice does not persist, so they are asked again.
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: state }))
}

export function clearConsent(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: null }))
}

/**
 * Whether a category may run.
 *
 * `necessary` is always true. Everything else is false until the visitor
 * says otherwise — opt-in, not opt-out, which is what both the DPDP Act and
 * GDPR require. Defaulting to true and letting people switch it off is the
 * common shortcut and it is not consent.
 */
export function hasConsent(category: ConsentCategory): boolean {
  if (category === 'necessary') return true
  const state = readConsent()
  if (!state) return false
  return state[category] === true
}

/** Fired whenever the choice changes, so listeners can start or stop. */
export const CONSENT_EVENT = 'nsv:consent'

/** Open the preferences dialog from anywhere — the footer link uses this. */
export const CONSENT_OPEN_EVENT = 'nsv:consent-open'

export function openConsentPreferences(): void {
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))
}
