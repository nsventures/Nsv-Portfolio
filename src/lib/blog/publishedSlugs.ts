import type { BlogPost } from '../../types/blog'

/**
 * Which blog articles actually exist.
 *
 * The footer links eighteen services to eighteen article slugs. Switching
 * those over with a single flag means that on the day it is flipped, every
 * service without an article yet becomes a 404 — eighteen of them at first,
 * and a shrinking number for months after.
 *
 * So each link resolves against this instead: the article when it exists, the
 * portfolio view when it does not. Links light up on their own as articles get
 * written, and there is no flag anyone has to remember.
 *
 * Three sources, cheapest first:
 *   1. `window.__NSV_BLOG_SLUGS__`, injected into every prerendered page.
 *   2. `window.__NSV_BLOG__`, present on blog pages, which already has them.
 *   3. A one-off fetch, for the dev server where neither is injected.
 */
declare global {
  interface Window {
    __NSV_BLOG_SLUGS__?: string[]
  }
}

let cache: Set<string> | null = null
let inFlight: Promise<Set<string>> | null = null

function fromWindow(): Set<string> | null {
  if (typeof window === 'undefined') return null
  if (Array.isArray(window.__NSV_BLOG_SLUGS__)) return new Set(window.__NSV_BLOG_SLUGS__)
  const bootstrap = window.__NSV_BLOG__
  if (bootstrap?.index?.posts) {
    return new Set(bootstrap.index.posts.map((post: BlogPost) => post.slug))
  }
  return null
}

/** Resolved synchronously where the page carries the data, which is every
 *  built page. Returns null only on the dev server before the fetch lands. */
export function publishedSlugsSync(): Set<string> | null {
  if (cache) return cache
  const injected = fromWindow()
  if (injected) {
    cache = injected
    return cache
  }
  return null
}

export async function loadPublishedSlugs(): Promise<Set<string>> {
  const sync = publishedSlugsSync()
  if (sync) return sync
  if (inFlight) return inFlight

  const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, '')
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
  if (!url || !key) return new Set()

  inFlight = fetch(`${url}/rest/v1/blog_posts?select=slug`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  })
    .then((response) => (response.ok ? response.json() : []))
    .then((rows: Array<{ slug: string }>) => {
      cache = new Set(rows.map((row) => row.slug))
      return cache
    })
    .catch(() => new Set<string>())

  return inFlight
}
