/**
 * Blog wiring, ahead of the blog itself.
 *
 * The blog is being built as a separate repository. Two things about it have
 * to be decided here and now, because they are the expensive ones to change
 * after links are indexed:
 *
 * 1. WHERE IT LIVES. `nsventures.in/blog/...` — a sub-directory of the main
 *    domain, not a sub-domain and not a path on this portfolio. A
 *    sub-directory inherits the main domain's authority; `blog.nsventures.in`
 *    would start from nothing and split it. The separate repo is deployed as
 *    its own Vercel project and mounted at `/blog` from the main site with a
 *    rewrite, so "separate repo" and "same domain" are not in conflict:
 *
 *      // vercel.json of the nsventures.in project
 *      { "rewrites": [
 *          { "source": "/blog",      "destination": "https://<blog>.vercel.app/blog" },
 *          { "source": "/blog/:path*","destination": "https://<blog>.vercel.app/blog/:path*" }
 *      ]}
 *
 * 2. WHAT THE SLUGS ARE. Every footer service link below already carries the
 *    slug its article will live at. Until the blog ships, `BLOG.enabled` is
 *    false and each link falls back to the portfolio view it points at today,
 *    so nothing is a dead end and nothing has to be renamed later. Flip
 *    `enabled` to true (or set `VITE_BLOG_ENABLED=true`) and every one of
 *    those links moves to its article, the sitemap stops being the only place
 *    that knows about them, and no other file changes.
 *
 * The blog repo keeps its own sitemap at `/blog/sitemap.xml`; this site's
 * sitemap index references it (see scripts/seo-build.mjs) so one submission in
 * Search Console covers both.
 */
import { MAIN_SITE_URL } from './site'

/** `true` once the blog is live at BLOG.base. */
const envEnabled = (import.meta.env.VITE_BLOG_ENABLED as string | undefined)?.toLowerCase()

export const BLOG = {
  enabled: envEnabled === 'true' || envEnabled === '1',
  /** No trailing slash. */
  base: `${MAIN_SITE_URL}/blog`,
  /** Where the blog repo publishes its sitemap, for this site's sitemap index. */
  sitemap: `${MAIN_SITE_URL}/blog/sitemap.xml`,
} as const

/** Absolute URL of a blog article from its slug. */
export function blogUrl(slug: string): string {
  return `${BLOG.base}/${slug.replace(/^\/+/, '')}`
}

/**
 * The href a blog-backed link should use right now: the article once the blog
 * is live, otherwise the fallback this site can already serve.
 */
export function blogHrefOr(slug: string | undefined, fallback: string): {
  href: string
  external: boolean
} {
  if (!slug || !BLOG.enabled) return { href: fallback, external: /^https?:\/\//i.test(fallback) }
  return { href: blogUrl(slug), external: true }
}
