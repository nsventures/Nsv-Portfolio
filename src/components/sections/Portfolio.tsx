import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

import { usePortfolioAccess } from '../../context/PortfolioAccessContext'
import { usePortfolio } from '../../hooks/usePortfolio'
import { INDIAN_STATES } from '../../data/indianStates'
import {
  PORTFOLIO_FILTER_EVENT,
  portfolioFiltersToUrl,
  readPortfolioFilters,
} from '../../lib/portfolioNav'
import type { PortfolioEntry, PortfolioMediaType } from '../../types/portfolio'
import { PortfolioCard } from '../ui/PortfolioCard'
import { SearchableFilterDropdown } from '../ui/SearchableFilterDropdown'

const CARD_GRID =
  'grid grid-cols-1 min-[560px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-3.5 lg:gap-5'

/** Rows shown before the first "Load more", and how many each press adds. */
const INITIAL_ROWS = 4
const ROWS_PER_LOAD = 2

/*
 * A row is a different number of cards at each width, so the counts have to
 * follow the grid above rather than a fixed number. Widest first — the first
 * match wins.
 */
const COLUMN_QUERIES = [
  { query: '(min-width: 1280px)', columns: 4 },
  { query: '(min-width: 1024px)', columns: 3 },
  { query: '(min-width: 560px)', columns: 2 },
] as const

function readColumns(): number {
  for (const { query, columns } of COLUMN_QUERIES) {
    if (window.matchMedia(query).matches) return columns
  }
  return 1
}

function useGridColumns(): number {
  const [columns, setColumns] = useState(readColumns)

  useEffect(() => {
    const lists = COLUMN_QUERIES.map(({ query }) => window.matchMedia(query))
    const onChange = () => setColumns(readColumns())
    lists.forEach((list) => list.addEventListener('change', onChange))
    return () => lists.forEach((list) => list.removeEventListener('change', onChange))
  }, [])

  return columns
}

export function Portfolio() {
  const navigate = useNavigate()
  const { pathname, search, hash } = useLocation()
  // One object, because the URL is the source of truth for both and they have
  // to move together — a campaign link sets media *and* state in one go.
  const [filters, setFilters] = useState(() => readPortfolioFilters())
  const { media: mediaFilter, state: activeState } = filters
  const { openPortfolioItem } = usePortfolioAccess()

  const sectionHeading = activeState
    ? `${mediaFilter === 'video' ? 'Real Estate Videos' : '360\u00b0 Virtual Tours'} in ${activeState}`
    : mediaFilter === 'video'
      ? 'View Our Portfolio'
      : '360\u00b0 Virtual Tours Portfolio'

  const columns = useGridColumns()
  const [visibleRows, setVisibleRows] = useState(INITIAL_ROWS)
  const visibleCount = visibleRows * columns
  // Where the last batch began, so only the cards that just arrived carry a
  // stagger. Read during render, updated after it.
  const revealedFromRef = useRef(0)

  const {
    items,
    stateCounts,
    noStateCount,
    total,
    hasMore,
    loading,
    loadingMore,
    error,
    loadMore,
    retry,
  } = usePortfolio({
    state: activeState,
    city: null,
    mediaType: mediaFilter,
    category: null,
  })

  // URL -> filters. Covers the first paint, Back/Forward, and anything else
  // that moves the router.
  useEffect(() => {
    setFilters(readPortfolioFilters(pathname, search, hash))
  }, [pathname, search, hash])

  useEffect(() => {
    // Switching tab keeps the state you're looking at — someone browsing
    // Bihar videos who taps Virtual Reality Tour wants Bihar tours, not the
    // whole country. Only the filter box clears it.
    const onFilter = (e: Event) =>
      setFilters((prev) => ({ ...prev, media: (e as CustomEvent<PortfolioMediaType>).detail }))
    window.addEventListener(PORTFOLIO_FILTER_EVENT, onFilter)
    return () => window.removeEventListener(PORTFOLIO_FILTER_EVENT, onFilter)
  }, [])

  // filters -> URL, so any view can be copied and handed out as a campaign
  // link. `replace`, not push: people flick through states while browsing, and
  // every flick becoming a history entry would turn Back into a filter undo
  // instead of what it should be — leaving the site.
  useEffect(() => {
    const next = portfolioFiltersToUrl(filters, pathname, search, hash)
    if (next !== `${pathname}${search}${hash}`) navigate(next, { replace: true })
  }, [filters, pathname, search, hash, navigate])

  const stateAssignedCount = useMemo(
    () => Object.values(stateCounts).reduce((sum, count) => sum + count, 0),
    [stateCounts],
  )

  // All states = assigned states + videos with no state
  const allStatesCount =
    activeState === null ? total || stateAssignedCount + noStateCount : stateAssignedCount + noStateCount

  // Busiest state first. `stateCounts` is already scoped to the active media
  // type, so the order follows whichever of videos / VR tours is showing.
  // Alphabetical on a tie keeps it predictable.
  const statesWithContent = useMemo(
    () =>
      INDIAN_STATES.filter((state) => (stateCounts[state] ?? 0) > 0).sort(
        (a, b) => (stateCounts[b] ?? 0) - (stateCounts[a] ?? 0) || a.localeCompare(b),
      ),
    [stateCounts],
  )

  const stateOptions = useMemo(() => {
    const options = [
      { value: '', label: 'All states', count: allStatesCount },
      ...statesWithContent.map((state) => ({
        value: state,
        label: state,
        count: stateCounts[state] ?? 0,
      })),
    ]
    // A campaign link can point at a state that has nothing yet. Without an
    // option to match, the dropdown would read "Select state" while the grid
    // said the state was empty.
    if (activeState && !statesWithContent.some((state) => state === activeState)) {
      options.push({ value: activeState, label: activeState, count: 0 })
    }
    return options
  }, [activeState, allStatesCount, stateCounts, statesWithContent])

  const stateSearchEmptyMessage = useCallback(
    (query: string) => {
      const normalized = query.trim().toLowerCase()
      if (!normalized) {
        return mediaFilter === 'video'
          ? 'No states with videos yet.'
          : 'No states with virtual tours yet.'
      }

      const matchingStates = INDIAN_STATES.filter((state) =>
        state.toLowerCase().includes(normalized),
      )

      if (matchingStates.length === 0) {
        return 'No state found with that name.'
      }

      const withContent = matchingStates.filter((state) => (stateCounts[state] ?? 0) > 0)
      if (withContent.length > 0) {
        return 'No states found.'
      }

      if (matchingStates.length === 1) {
        const state = matchingStates[0]
        return mediaFilter === 'video'
          ? `No videos in ${state} yet.`
          : `No virtual tours in ${state} yet.`
      }

      return mediaFilter === 'video'
        ? 'No videos in the matching states yet.'
        : 'No virtual tours in the matching states yet.'
    },
    [mediaFilter, stateCounts],
  )

  // A new filter starts the count again.
  useEffect(() => {
    setVisibleRows(INITIAL_ROWS)
    revealedFromRef.current = 0
  }, [mediaFilter, activeState])

  // The server pages in 24s, which need not line up with a row count, so pull
  // the next page whenever the rows on show outrun what has been fetched.
  useEffect(() => {
    if (visibleCount > items.length && hasMore && !loading && !loadingMore) loadMore()
  }, [visibleCount, items.length, hasMore, loading, loadingMore, loadMore])

  const handleOpen = useCallback(
    (entry: PortfolioEntry) => {
      openPortfolioItem(entry)
    },
    [openPortfolioItem],
  )

  const shown = items.slice(0, visibleCount)
  const revealedFrom = revealedFromRef.current
  const knownTotal = total || items.length
  const remaining = Math.max(knownTotal - shown.length, 0)
  const canLoadMore = shown.length < items.length || hasMore

  const showMoreRows = useCallback(() => {
    setVisibleRows((rows) => rows + ROWS_PER_LOAD)
  }, [])

  // Runs after paint, so the render above still sees where this batch began.
  useEffect(() => {
    revealedFromRef.current = shown.length
  }, [shown.length])

  const emptyMessage = activeState
    ? mediaFilter === 'video'
      ? 'No videos in this state yet.'
      : 'No virtual tours in this state yet.'
    : mediaFilter === 'video'
      ? 'No videos yet.'
      : 'No virtual tours yet.'

  return (
    <>
      <section
        id="portfolio"
        className="relative z-0 pt-10 pb-12 lg:pt-12 lg:pb-16 bg-off-white overflow-x-clip scroll-mt-24"
        aria-label="Portfolio"
      >
        <div className="w-full px-5 sm:px-8 lg:px-10 xl:px-14">
          <div className="mx-auto mb-6 max-w-3xl text-center sm:mb-7">
            {/* Names the view the visitor is actually looking at. A campaign
                link lands on `/vr/telangana` with the filters already applied,
                and a heading that still read "View Our Portfolio" would leave
                both the visitor and the crawler to work that out from the
                dropdown. It is also the heading the prerendered HTML carries
                (see lib/seo/pages), so served and rendered markup agree. */}
            <h2 className="font-display text-[1.8rem] font-bold tracking-tight text-navy sm:text-4xl md:text-[42px] lg:text-[46px]">
              {sectionHeading}
            </h2>
            {/* Kept short enough to hold one line on a desktop width; it
                still wraps on a phone, where one line is not possible. */}
            <p className="mx-auto mt-3 text-sm leading-relaxed text-balance text-slate sm:text-base">
              {mediaFilter === 'video'
                ? `Films we have shot for developers ${activeState ? `in ${activeState}` : 'across India'}.`
                : `Virtual tours of projects ${activeState ? `in ${activeState}` : 'across India'}.`}
            </p>
          </div>

          <div className="relative z-20 mb-6 flex justify-center overflow-visible">
            <SearchableFilterDropdown
                id="portfolio-state-filter"
                value={activeState ?? ''}
                options={stateOptions}
                disabled={loading}
                placeholder="Select state"
                searchPlaceholder="Search states…"
                emptySearchMessage={stateSearchEmptyMessage}
                onChange={(value) => setFilters((prev) => ({ ...prev, state: value || null }))}
                className="w-full max-w-xs"
            />
          </div>

          {error && (
            <div className="mb-6 flex flex-wrap items-center gap-3 text-sm text-slate">
              <span>{error}</span>
              <button
                type="button"
                onClick={retry}
                className="text-cyan font-semibold hover:underline"
                data-cursor="pointer"
              >
                Retry
              </button>
            </div>
          )}

          {loading && items.length === 0 ? (
            <div className={CARD_GRID}>
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[4/3] rounded-xl bg-navy/5 animate-pulse lg:aspect-video"
                  aria-hidden
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <p className="text-center text-slate py-12 text-sm">{emptyMessage}</p>
          ) : (
            <div className={CARD_GRID}>
              {shown.map((entry, index) => (
                <div
                  key={entry.id}
                  className="portfolio-card-reveal"
                  // Only the batch that just arrived staggers; everything
                  // above it is already mounted and never re-animates.
                  style={{ animationDelay: `${Math.min(Math.max(index - revealedFrom, 0), 11) * 45}ms` }}
                >
                  <PortfolioCard entry={entry} onOpen={handleOpen} />
                </div>
              ))}
            </div>
          )}

          {canLoadMore && (
            <div className="mt-9 flex flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={showMoreRows}
                disabled={loadingMore}
                className="hero-cta btn-wave btn-3d inline-flex items-center gap-2 rounded-full border border-navy/15 bg-white px-8 py-3.5 text-sm font-semibold text-navy shadow-sm shadow-navy/5 transition-colors disabled:opacity-60 sm:text-base"
                data-cursor="pointer"
              >
                <span className="btn-wave-fill" aria-hidden />
                <span className="relative z-10">
                  {loadingMore ? 'Loading…' : 'Load more'}
                </span>
                {!loadingMore && (
                  <svg viewBox="0 0 24 24" className="relative z-10 h-4 w-4" fill="none" aria-hidden>
                    <path
                      d="M12 5v14M5 12l7 7 7-7"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>
              {remaining > 0 && (
                <p className="text-xs text-slate-light tabular-nums">
                  Showing {shown.length} of {total || items.length}
                </p>
              )}
            </div>
          )}
        </div>
      </section>

    </>
  )
}
