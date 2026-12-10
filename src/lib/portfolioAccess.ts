const STORAGE_KEY = 'nsv-portfolio-access-v3'

/** 24 hours — must match server ACCESS_TTL_SECONDS. */
export const PORTFOLIO_ACCESS_TTL_MS = 24 * 60 * 60 * 1000

export interface PortfolioAccessInfo {
  name: string
  phone: string
  validatedAt: string
  expiresAt: string
  accessToken: string
}

export function clearPortfolioAccess(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem('nsv-portfolio-access-v2')
  } catch {
    // ignore
  }
}

function isAccessRecordValid(parsed: PortfolioAccessInfo): boolean {
  if (!parsed.name?.trim() || !parsed.phone?.trim()) {
    return false
  }
  if (!parsed.accessToken?.trim() || !parsed.expiresAt) {
    return false
  }
  return Date.parse(parsed.expiresAt) > Date.now()
}

export function readPortfolioAccess(): PortfolioAccessInfo | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as PortfolioAccessInfo
    if (!isAccessRecordValid(parsed)) {
      clearPortfolioAccess()
      return null
    }
    return parsed
  } catch {
    clearPortfolioAccess()
    return null
  }
}

export function hasPortfolioAccess(): boolean {
  return readPortfolioAccess() !== null
}

export function getPortfolioAccessToken(): string | null {
  return readPortfolioAccess()?.accessToken ?? null
}

export function savePortfolioAccess(
  info: Pick<PortfolioAccessInfo, 'name' | 'phone' | 'accessToken' | 'expiresAt'> & {
    verifiedAt?: string
  },
): PortfolioAccessInfo {
  const saved: PortfolioAccessInfo = {
    name: info.name.trim(),
    phone: info.phone.trim(),
    validatedAt: info.verifiedAt ?? new Date().toISOString(),
    expiresAt: info.expiresAt,
    accessToken: info.accessToken.trim(),
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
  return saved
}

/** Delay before auto-showing the access gate (ms). */
export const PORTFOLIO_ACCESS_TIMER_MS = 18_000

/**
 * Whether a visitor must verify by OTP before opening a portfolio item.
 *
 * On by default — turning the gate off is the unusual choice, so it has to be
 * asked for rather than happen because a variable went missing. Set
 * `VITE_PORTFOLIO_ACCESS_GATE=false` to disable it, which is worth doing on a
 * preview deploy or while working on anything the gate sits in front of.
 *
 * Note this is only the front door. The media links themselves are still
 * handed out by the `portfolio-viewer` edge function, which checks a real
 * access token server-side — turning this off stops the site asking, it does
 * not make anything unprotected that was not already reachable.
 */
const gateFlag = (import.meta.env.VITE_PORTFOLIO_ACCESS_GATE as string | undefined)
  ?.trim()
  .toLowerCase()

export const PORTFOLIO_ACCESS_VALIDATION_ENABLED = !(
  gateFlag === 'false' ||
  gateFlag === '0' ||
  gateFlag === 'no' ||
  gateFlag === 'off'
)

export class PortfolioSessionExpiredError extends Error {
  constructor(message = 'Your session expired. Please verify again.') {
    super(message)
    this.name = 'PortfolioSessionExpiredError'
  }
}

/* ---------------------------------------------------------------- previews */

const PREVIEW_KEY = 'nsv-portfolio-free-previews'

/**
 * How many items a visitor may open before the gate appears.
 *
 * The gate asks for a phone number, which is a lot to ask of someone who has
 * not yet seen anything. Letting the first few through means the ask lands
 * after the work has done its job, and the numbers that do come through are
 * from people who looked.
 *
 * Counted per browser, not per session: reloading the page should not hand
 * out three more.
 */
export const FREE_PREVIEW_LIMIT = 3

export function freePreviewsUsed(): number {
  try {
    const raw = localStorage.getItem(PREVIEW_KEY)
    const parsed = raw ? Number.parseInt(raw, 10) : 0
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
  } catch {
    return 0
  }
}

export function freePreviewsLeft(): number {
  return Math.max(FREE_PREVIEW_LIMIT - freePreviewsUsed(), 0)
}

export function consumeFreePreview(): void {
  try {
    localStorage.setItem(PREVIEW_KEY, String(freePreviewsUsed() + 1))
  } catch {
    // Private mode: the visitor simply gets the allowance again next time.
  }
}
