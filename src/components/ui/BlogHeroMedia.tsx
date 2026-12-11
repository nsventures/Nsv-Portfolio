import { useEffect, useState } from 'react'

/**
 * The blog header's backdrop.
 *
 * A still carries the first paint and the video arrives after it. That
 * ordering is the point: this sits above the fold, and a clip competing for
 * bandwidth before the headline has rendered is how a page loses its
 * Largest Contentful Paint. The poster is a 61 kB webp.
 *
 * Our own drone footage, cropped to miss a neighbouring building's signage,
 * muted and looping. Reduced motion gets the still and nothing else — not a
 * paused video, which would still have been downloaded.
 */
export function BlogHeroMedia({ poster, src }: { poster: string; src: string }) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Narrow screens are likely metered, and the clip is decoration.
    if (!window.matchMedia('(min-width: 768px)').matches) return

    // A plain timer, not requestIdleCallback: rIC never fired on a page that
    // stays busy, so the clip simply never arrived. A scheduler that can
    // silently do nothing is the wrong one for something you want to happen.
    const timer = window.setTimeout(() => setShow(true), 900)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <>
      <img
        src={poster}
        alt=""
        aria-hidden
        className="absolute inset-0 -z-10 h-full w-full object-cover"
        fetchPriority="high"
        decoding="async"
      />
      {show && (
        <video
          aria-hidden
          src={src}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onCanPlay={(e) => e.currentTarget.classList.remove('opacity-0')}
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-0 transition-opacity duration-700"
        />
      )}
    </>
  )
}
