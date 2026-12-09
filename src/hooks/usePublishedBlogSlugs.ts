import { useEffect, useState } from 'react'

import { loadPublishedSlugs, publishedSlugsSync } from '../lib/blog/publishedSlugs'

/**
 * The set of published article slugs, for resolving footer links.
 *
 * Starts from whatever the page already carries, so a built page never shows
 * a link in the wrong state even for a frame. Only the dev server, where
 * nothing is injected, briefly returns an empty set and then fills in.
 */
export function usePublishedBlogSlugs(): Set<string> {
  const [slugs, setSlugs] = useState<Set<string>>(() => publishedSlugsSync() ?? new Set())

  useEffect(() => {
    if (slugs.size > 0 || publishedSlugsSync()) return
    let live = true
    void loadPublishedSlugs().then((result) => {
      if (live && result.size > 0) setSlugs(result)
    })
    return () => {
      live = false
    }
    // Runs once; `slugs` is what it sets.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return slugs
}
