/**
 * Blog wiring, ahead of the blog itself.
 *
 * The blog is a separate repository that replaces the WordPress blog this
 * domain used to serve. Two things about it are settled here, because they are
 * the expensive ones to change once links are indexed:
 *
 * 1. IT KEEPS THE `/blogs/` PATH. Not `/blog/` — the WordPress site published
 *    862 posts under `https://nsventures.in/blogs/<slug>/`, and they are
 *    captured in data/legacy-urls.json. Keeping the path means the new blog
 *    can reuse the existing slugs, and every post that does so needs **no
 *    redirect at all**. That is the cheapest possible migration of the one
 *    part of the old site with real depth. Posts that are not carried over
 *    should 301 to the closest new article, or to `/blogs/`.
 *
 *    Deployment: the blog repo is its own Vercel project, mounted here with a
 *    rewrite, so "separate repo" and "same domain" are not in conflict —
 *
 *      // vercel.json of THIS project
 *      { "rewrites": [
 *          { "source": "/blogs",       "destination": "https://<blog>.vercel.app/blogs" },
 *          { "source": "/blogs/:path*","destination": "https://<blog>.vercel.app/blogs/:path*" }
 *      ]}
 *
 * 2. WHAT THE SLUGS ARE. Every footer service link carries the slug its
 *    article will live at. Until the blog ships, `BLOG.enabled` is false and
 *    each link falls back to something this site can already serve, so
 *    nothing is a dead end and nothing has to be renamed later. Set
 *    `VITE_BLOG_ENABLED=true` and every one of those links moves to its
 *    article, with no other file changed.
 *
 * The blog repo keeps its own sitemap at `/blogs/sitemap.xml`; this site's
 * sitemap index references it (see scripts/seo-build.mjs) so one submission in
 * Search Console covers both.
 */
import { SITE_URL } from './site'

/** `true` once the blog is live at BLOG.base. */
const envEnabled = (import.meta.env.VITE_BLOG_ENABLED as string | undefined)?.toLowerCase()

export const BLOG = {
  enabled: envEnabled === 'true' || envEnabled === '1',
  /** No trailing slash. */
  base: `${SITE_URL}/blogs`,
  /** Where the blog repo publishes its sitemap, for this site's sitemap index. */
  sitemap: `${SITE_URL}/blogs/sitemap.xml`,
} as const

/** Absolute URL of a blog article — for sitemaps, schema and share links. */
export function blogUrl(slug: string): string {
  return `${BLOG.base}/${slug.replace(/^\/+/, '')}`
}

/**
 * Root-relative path of a blog article — for links inside the site.
 *
 * Absolute URLs in an href send a visitor to the production domain even when
 * they are on localhost or a preview deploy, which is how a local click ends
 * up on a site that has not shipped yet.
 */
export function blogPath(slug: string): string {
  return `/blogs/${slug.replace(/^\/+/, '')}`
}

/**
 * The href a blog-backed link should use right now.
 *
 * `published` is the set of article slugs that actually exist. A link points
 * at its article only when there is one — otherwise it keeps the fallback
 * this site can already serve. That is deliberately per-link rather than one
 * global switch: flipping a switch on day one would turn every service
 * without an article yet into a 404.
 *
 * `BLOG.enabled` remains as an override for working on the blog locally,
 * where nothing has been injected or fetched yet.
 */
export function blogHrefOr(
  slug: string | undefined,
  fallback: string,
  published?: Set<string>,
): { href: string; external: boolean } {
  const exists = slug ? (published?.has(slug) ?? false) || BLOG.enabled : false
  if (!slug || !exists) return { href: fallback, external: /^https?:\/\//i.test(fallback) }
  // Same origin now that this app is nsventures.in: a path, not an absolute
  // URL, and no new tab.
  return { href: blogPath(slug), external: false }
}
