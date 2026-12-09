/**
 * The site's routes, portfolio and blog together.
 *
 * Exists so `pages.ts` and `blogPages.ts` never import each other: blogPages
 * reuses the organization and website entities from pages, and if pages also
 * reached back for the blog builders the cycle would make the module-level
 * `@id` constants order-dependent. Everything that needs *all* the routes —
 * the prerender, the runtime head sync, the 404 check — comes through here.
 */
import { blogPostPath, blogTopicPath, isBlogPath, BLOG_ROOT, DEFAULT_LOCALE } from '../blog/paths'
import { blogRoutes, buildBlogPageSeo } from './blogPages'
import {
  buildPageSeo,
  indexableRoutes,
  renderableRoutes,
  routeFromPathname,
  type PageSeo,
  type SeoContext,
  type SeoRoute,
} from './pages'

export function isBlogRoute(route: SeoRoute): boolean {
  return route.kind === 'blog-index' || route.kind === 'blog-topic' || route.kind === 'blog-post'
}

/**
 * Reads a pathname into a route, blog included.
 *
 * Needs the context because a blog path is only real if the post exists —
 * `/blogs/anything` must 404 rather than render an empty article.
 */
export function resolveRoute(pathname: string, context: SeoContext = {}): SeoRoute {
  if (!isBlogPath(pathname)) return routeFromPathname(pathname)

  const clean = pathname.replace(/\/+$/, '') || BLOG_ROOT
  if (clean === BLOG_ROOT) {
    return { path: BLOG_ROOT, kind: 'blog-index', media: 'video', state: null }
  }

  const rest = clean.slice(BLOG_ROOT.length + 1)
  const segments = rest.split('/').filter(Boolean)

  if (segments[0] === 'topic' && segments.length === 2) {
    const slug = decodeURIComponent(segments[1])
    const known = (context.blog?.topics ?? []).some((topic) => topic.slug === slug)
    return known
      ? { path: blogTopicPath(slug), kind: 'blog-topic', media: 'video', state: slug }
      : notFound(pathname)
  }

  if (segments.length === 1) {
    const slug = decodeURIComponent(segments[0])
    const known = (context.blog?.posts ?? []).some(
      (post) => post.slug === slug && post.locale === DEFAULT_LOCALE,
    )
    return known
      ? { path: blogPostPath(DEFAULT_LOCALE, slug), kind: 'blog-post', media: 'video', state: slug }
      : notFound(pathname)
  }

  return notFound(pathname)
}

function notFound(path: string): SeoRoute {
  return { path, kind: 'not-found', media: 'video', state: null }
}

/** Every route that gets a prerendered file. */
export function allRenderableRoutes(context: SeoContext = {}): SeoRoute[] {
  return [...renderableRoutes(), ...blogRoutes(context)]
}

/** Every route that belongs in the sitemap. */
export function allIndexableRoutes(context: SeoContext = {}): SeoRoute[] {
  return [
    ...indexableRoutes(context),
    // Topic archives with nothing in them are excluded by blogRoutes already;
    // a noindex post is excluded here.
    ...blogRoutes(context).filter((route) => {
      if (route.kind !== 'blog-post') return true
      const post = (context.blog?.posts ?? []).find((item) => item.slug === route.state)
      return post ? !post.noindex : false
    }),
  ]
}

export function buildSeo(route: SeoRoute, context: SeoContext = {}): PageSeo {
  return isBlogRoute(route) ? buildBlogPageSeo(route, context) : buildPageSeo(route, context)
}
