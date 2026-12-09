import { useState } from 'react'
import {
  GENERIC_PORTFOLIO_THUMBNAIL,
  getPortfolioThumbnail,
  PORTFOLIO_THUMB_HEIGHT,
  PORTFOLIO_THUMB_WIDTH,
} from '../../lib/portfolioMedia'
import { useMediaQuery } from '../../hooks/useMotion'
import type { PortfolioEntry } from '../../types/portfolio'

export function PortfolioCard({
  entry,
  onOpen,
}: {
  entry: PortfolioEntry
  onOpen: (entry: PortfolioEntry) => void
}) {
  const [flipped, setFlipped] = useState(false)
  const [thumbnailSrc, setThumbnailSrc] = useState(() =>
    getPortfolioThumbnail(entry.thumbnail),
  )
  const canHover = useMediaQuery('(hover: hover)')

  const builder = entry.builderName?.trim()
  const project = (entry.projectName ?? entry.name).trim()
  const city = entry.city?.trim()

  // The thumbnail sits on the card's back face, so the front's text is not
  // adjacent to it in any meaningful sense — an empty alt would drop the only
  // description Google Images ever gets for these.
  const thumbnailAlt = [
    project,
    builder ? `by ${builder}` : null,
    city,
    entry.mediaType === 'virtual-tour' ? '360\u00b0 virtual tour' : 'real estate video',
  ]
    .filter(Boolean)
    .join(', ')

  const handleClick = () => {
    if (!canHover) {
      if (!flipped) {
        setFlipped(true)
        return
      }
    }
    onOpen(entry)
  }

  return (
    <div
      className="portfolio-card group w-full [content-visibility:auto]"
      onClick={handleClick}
      data-cursor="pointer"
    >
      <div className="portfolio-card-perspective w-full">
        <div
          className={`portfolio-card-flipper portfolio-card-shell relative w-full aspect-[4/3] cursor-pointer lg:aspect-video${
            !canHover && flipped ? ' portfolio-card-flipped' : ''
          }`}
        >
          {/* Front */}
          <div
            className="portfolio-card-face portfolio-card-front absolute inset-0 overflow-hidden"
            style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
          >
            <div className="relative z-10 flex h-full min-h-0 flex-col items-center justify-center gap-4 px-4 py-5 text-center sm:gap-5 sm:px-5 lg:gap-1.5 lg:px-4 lg:py-3 max-lg:gap-2.5 max-lg:px-6 max-lg:py-7 min-[560px]:max-lg:gap-2 min-[560px]:max-lg:px-4 min-[560px]:max-lg:py-4">
              {builder && (
                <p className="portfolio-card-line-clamp line-clamp-2 w-full text-[1.15rem] font-semibold uppercase leading-snug tracking-[0.14em] text-white/75 sm:text-[1.22rem] lg:line-clamp-1 lg:text-[0.92rem] lg:tracking-[0.1em] xl:text-[1rem] max-lg:text-[0.98rem] max-lg:leading-snug max-lg:tracking-[0.12em] min-[560px]:max-lg:line-clamp-1 min-[560px]:max-lg:text-[clamp(0.85rem,1.6vw,1.05rem)]">
                  {builder}
                </p>
              )}

              <h3 className="portfolio-card-line-clamp font-display line-clamp-2 w-full break-words text-[1.48rem] font-extrabold leading-snug tracking-[-0.02em] text-white sm:text-[1.62rem] lg:text-[1.3rem] xl:text-[1.4rem] max-lg:text-[1.6rem] max-lg:leading-tight max-lg:tracking-tight min-[560px]:max-lg:text-[clamp(1.2rem,2.6vw,1.75rem)]">
                {project}
              </h3>

              {city && (
                <p className="portfolio-card-line-clamp line-clamp-1 w-full text-[1.18rem] font-normal leading-snug tracking-wide text-white/70 sm:text-[1.26rem] lg:text-[0.92rem] xl:text-[1rem] max-lg:text-[1rem] min-[560px]:max-lg:text-[clamp(0.88rem,1.6vw,1.05rem)]">
                  {city}
                </p>
              )}
            </div>
          </div>

          {/* Back — thumbnail only */}
          <div
            className="portfolio-card-face absolute inset-0 overflow-hidden bg-navy"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            <img
              src={thumbnailSrc}
              alt={thumbnailAlt}
              width={PORTFOLIO_THUMB_WIDTH}
              height={PORTFOLIO_THUMB_HEIGHT}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-contain object-center"
              onError={() => setThumbnailSrc(GENERIC_PORTFOLIO_THUMBNAIL)}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
