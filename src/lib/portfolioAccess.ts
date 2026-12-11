const STORAGE_KEY = 'nsv-portfolio-access-v3'

/** 30 minutes — must match server ACCESS_TTL_SECONDS. */
export const PORTFOLIO_ACCESS_TTL_MS = 30 * 60 * 1000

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

/** Milliseconds until the current session lapses, or null if there is none. */
export function portfolioAccessMsRemaining(): number | null {
  const info = readPortfolioAccess()
  if (!info) return null
  return Math.max(0, Date.parse(info.expiresAt) - Date.now())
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

const PREVIEW_ID_KEY = 'nsv-portfolio-preview-id'
const PREVIEW_LEFT_KEY = 'nsv-portfolio-previews-left'

/**
 * How many items a visitor may open before the gate appears.
 *
 * The gate asks for a phone number, which is a lot to ask of someone who has
 * not yet seen anything. Letting the first few through means the ask lands
 * after the work has done its job, and the numbers that do come through are
 * from people who looked.
 *
 * The real count is kept by the portfolio-viewer function, which is what
 * hands out the media link. What is stored here is only a mirror of the
 * server's last answer, so the page knows whether to open the viewer or go
 * straight to the gate. Clearing it buys nothing: the server still refuses.
 */
export const FREE_PREVIEW_LIMIT = 3

/** Identifies this browser to the preview ledger. Minted by the server. */
export function getPreviewId(): string | null {
  try {
    return localStorage.getItem(PREVIEW_ID_KEY)
  } catch {
    return null
  }
}

export function freePreviewsLeft(): number {
  try {
    const raw = localStorage.getItem(PREVIEW_LEFT_KEY)
    if (raw === null) return FREE_PREVIEW_LIMIT
    const parsed = Number.parseInt(raw, 10)
    if (!Number.isFinite(parsed)) return FREE_PREVIEW_LIMIT
    return Math.min(Math.max(parsed, 0), FREE_PREVIEW_LIMIT)
  } catch {
    return FREE_PREVIEW_LIMIT
  }
}

/** Records what the server said after it served (or refused) a preview. */
export function rememberPreviewState(previewId: string | null, previewsLeft: number | null): void {
  try {
    if (previewId) localStorage.setItem(PREVIEW_ID_KEY, previewId)
    if (previewsLeft !== null) localStorage.setItem(PREVIEW_LEFT_KEY, String(previewsLeft))
  } catch {
    // Private mode: every open is a first open, and the server still decides.
  }
}

export function markPreviewsExhausted(): void {
  rememberPreviewState(null, 0)
}

/**
 * Thrown when the free previews are spent. Extends the expiry error so the
 * one handler that already opens the gate covers both.
 */
export class PortfolioPreviewExhaustedError extends PortfolioSessionExpiredError {
  constructor(message = 'Preview limit reached. Please verify to keep watching.') {
    super(message)
    this.name = 'PortfolioPreviewExhaustedError'
  }
}
