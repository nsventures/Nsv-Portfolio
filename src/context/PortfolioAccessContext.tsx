import {
  createContext,
  lazy,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { PortfolioEntry } from '../types/portfolio'
import {
  clearPortfolioAccess,
  freePreviewsLeft,
  portfolioAccessMsRemaining,
  hasPortfolioAccess,
  PORTFOLIO_ACCESS_TIMER_MS,
  PORTFOLIO_ACCESS_VALIDATION_ENABLED,
} from '../lib/portfolioAccess'

const PortfolioAccessGateModal = lazy(() =>
  import('../components/ui/PortfolioAccessGateModal').then((m) => ({
    default: m.PortfolioAccessGateModal,
  })),
)

const PortfolioVideoModal = lazy(() =>
  import('../components/ui/PortfolioVideoModal').then((m) => ({
    default: m.PortfolioVideoModal,
  })),
)

interface PortfolioAccessContextValue {
  isValidated: boolean
  openPortfolioItem: (entry: PortfolioEntry) => void
  /**
   * Gate anything that isn't a portfolio entry — the commercial deck, for
   * one. Runs `onGranted` straight away when the visitor is already verified,
   * otherwise holds it until they come back through the form.
   */
  requestAccess: (onGranted: () => void, label?: string) => void
}

const PortfolioAccessContext = createContext<PortfolioAccessContextValue | null>(null)

export function PortfolioAccessProvider({ children }: { children: ReactNode }) {
  const [isValidated, setIsValidated] = useState(() =>
    PORTFOLIO_ACCESS_VALIDATION_ENABLED ? hasPortfolioAccess() : true,
  )
  const [gateOpen, setGateOpen] = useState(false)
  const [pendingEntry, setPendingEntry] = useState<PortfolioEntry | null>(null)
  const [activeEntry, setActiveEntry] = useState<PortfolioEntry | null>(null)
  // A ref, not state: this is a callback to fire once, and re-rendering the
  // provider every time one is parked would remount the gate mid-flow.
  const pendingActionRef = useRef<(() => void) | null>(null)
  const [pendingLabel, setPendingLabel] = useState<string | null>(null)
  const timerStartedRef = useRef(false)

  useEffect(() => {
    if (!PORTFOLIO_ACCESS_VALIDATION_ENABLED) return
    if (isValidated || timerStartedRef.current) return
    timerStartedRef.current = true

    const timer = window.setTimeout(() => {
      if (hasPortfolioAccess()) {
        setIsValidated(true)
        return
      }
      // Hold off while the visitor still has free opens. Otherwise the timer
      // fires at eighteen seconds and asks for a phone number from someone
      // who was told they could look at three things first.
      if (freePreviewsLeft() > 0) return
      setGateOpen(true)
    }, PORTFOLIO_ACCESS_TIMER_MS)

    return () => window.clearTimeout(timer)
  }, [isValidated])

  // The session lapses after PORTFOLIO_ACCESS_TTL_MS, and the token carries
  // the same expiry, so the viewer function refuses a stale one regardless of
  // what this does. This is only so the moment is handled gracefully rather
  // than as a failed fetch.
  //
  // Someone mid-video is stopped and asked again, because they are using the
  // thing the session paid for. Someone just scrolling the grid is left
  // alone; the gate meets them at their next open, which is the same ask
  // without interrupting nothing.
  useEffect(() => {
    if (!PORTFOLIO_ACCESS_VALIDATION_ENABLED) return
    // Keyed on the stored session, not on isValidated: a returning visitor
    // has a live session from the first paint, but isValidated only turns
    // true eighteen seconds later. Waiting for it would leave that window
    // unarmed.
    const remaining = portfolioAccessMsRemaining()
    if (remaining === null) return

    const timer = window.setTimeout(() => {
      clearPortfolioAccess()
      setIsValidated(false)
      setActiveEntry((entry) => {
        if (entry) {
          setPendingEntry(entry)
          setGateOpen(true)
        }
        return null
      })
    }, remaining)

    return () => window.clearTimeout(timer)
  }, [isValidated])

  const openPortfolioItem = useCallback(
    (entry: PortfolioEntry) => {
      if (!PORTFOLIO_ACCESS_VALIDATION_ENABLED) {
        setActiveEntry(entry)
        return
      }

      if (isValidated || hasPortfolioAccess()) {
        setActiveEntry(entry)
        return
      }

      // The first few open without being asked for anything. Someone who has
      // seen nothing yet has no reason to hand over a phone number; after
      // three the work has made the case for itself.
      //
      // The count is the server's to keep -- it is what hands out the media
      // link. This only decides whether it is worth opening the viewer; if
      // the function disagrees it raises, and the viewer calls back to open
      // the gate.
      if (freePreviewsLeft() > 0) {
        setActiveEntry(entry)
        return
      }

      setPendingEntry(entry)
      setGateOpen(true)
    },
    [isValidated],
  )

  const requestAccess = useCallback(
    (onGranted: () => void, label?: string) => {
      if (!PORTFOLIO_ACCESS_VALIDATION_ENABLED || isValidated || hasPortfolioAccess()) {
        onGranted()
        return
      }
      pendingActionRef.current = onGranted
      setPendingLabel(label ?? null)
      setGateOpen(true)
    },
    [isValidated],
  )

  const handleValidated = useCallback(() => {
    setIsValidated(true)
    setGateOpen(false)
    if (pendingEntry) {
      setActiveEntry(pendingEntry)
      setPendingEntry(null)
    }
    const pendingAction = pendingActionRef.current
    pendingActionRef.current = null
    setPendingLabel(null)
    pendingAction?.()
  }, [pendingEntry])

  const handleSessionExpired = useCallback(() => {
    clearPortfolioAccess()
    setIsValidated(false)
    // Park whatever they were trying to watch, so verifying picks it back up
    // rather than dropping them on the grid to find it again.
    setActiveEntry((entry) => {
      if (entry) setPendingEntry(entry)
      return null
    })
    setGateOpen(true)
  }, [])

  const closePortfolio = useCallback(() => {
    setActiveEntry(null)
  }, [])

  const pendingProjectName = pendingEntry
    ? (pendingEntry.projectName ?? pendingEntry.name).trim()
    : pendingLabel

  return (
    <PortfolioAccessContext.Provider value={{ isValidated, openPortfolioItem, requestAccess }}>
      {children}

      {PORTFOLIO_ACCESS_VALIDATION_ENABLED && gateOpen && !isValidated && (
        <Suspense fallback={null}>
          <PortfolioAccessGateModal
            pendingProjectName={pendingProjectName}
            onValidated={handleValidated}
          />
        </Suspense>
      )}

      {activeEntry && (
        <Suspense fallback={null}>
          <PortfolioVideoModal
            entry={activeEntry}
            onClose={closePortfolio}
            onSessionExpired={handleSessionExpired}
          />
        </Suspense>
      )}
    </PortfolioAccessContext.Provider>
  )
}

export function usePortfolioAccess(): PortfolioAccessContextValue {
  const ctx = useContext(PortfolioAccessContext)
  if (!ctx) {
    throw new Error('usePortfolioAccess must be used within PortfolioAccessProvider')
  }
  return ctx
}
