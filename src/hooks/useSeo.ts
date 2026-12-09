import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

import { SITE, absoluteUrl } from '../data/site'
import { MEDIA_PARAM, STATE_PARAM, readPortfolioFiltersFromSearch } from '../lib/portfolioNav'
import { isBlogPath } from '../lib/blog/paths'
import { routePath, type PageSeo, type SeoContext } from '../lib/seo/pages'
import { buildSeo, resolveRoute } from '../lib/seo/router'

/**
 * Keeps the document head correct as the visitor moves between campaign views.
 *
 * The head that matters for crawling is the prerendered one baked into each
 * route's HTML by scripts/seo-build.mjs — a crawler never gets this far. This
 * exists so that a client-side move from `/videos/telangana` to `/vr` does not
 * leave the previous page's title, canonical and share card behind, which is
 * what a visitor sees in their tab, their history and their bookmarks.
 *
 * Tags are addressed by `data-seo` and rewritten in place, never appended, so
 * no amount of navigation can leave two canonicals or two titles behind. The
 * tags that index.html ships statically are reused rather than duplicated.
 */

/** Injected by the prerender so runtime copy matches the baked-in copy exactly. */
declare global {
  interface Window {
    __NSV_SEO__?: SeoContext
  }
}

function seoContext(): SeoContext {
  return (typeof window !== 'undefined' && window.__NSV_SEO__) || {}
}

/**
 * The page for a location, including the `?state=`/`?media=` form.
 *
 * Those links are still honoured and still land on real content, but they are
 * the same page as the path form — so they carry the path form's canonical.
 * That is the whole duplicate-content problem on this site, solved in one line.
 */
export function seoForLocation(pathname: string, search: string): PageSeo {
  const params = new URLSearchParams(search)
  const isQueryForm = params.has(MEDIA_PARAM) || params.has(STATE_PARAM)

  if (isQueryForm) {
    const filters = readPortfolioFiltersFromSearch(search, '')
    const context = seoContext()
    const page = buildSeo(resolveRoute(routePath(filters.media, filters.state), context), context)
    return { ...page, robots: 'noindex, follow' }
  }

  const context = seoContext()
  return buildSeo(resolveRoute(pathname, context), context)
}

type MetaSpec = { name?: string; property?: string; content: string }

function setMeta({ name, property, content }: MetaSpec) {
  const selector = name ? `meta[name="${name}"]` : `meta[property="${property}"]`
  let tag = document.head.querySelector<HTMLMetaElement>(selector)
  if (!tag) {
    tag = document.createElement('meta')
    if (name) tag.setAttribute('name', name)
    else tag.setAttribute('property', property as string)
    tag.setAttribute('data-seo', '')
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

function setLink(rel: string, href: string) {
  let tag = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`)
  if (!tag) {
    tag = document.createElement('link')
    tag.setAttribute('rel', rel)
    tag.setAttribute('data-seo', '')
    document.head.appendChild(tag)
  }
  tag.setAttribute('href', href)
}

function setJsonLd(graph: Array<Record<string, unknown>>) {
  const id = 'nsv-jsonld'
  const existing = document.getElementById(id)
  if (!graph.length) {
    existing?.remove()
    return
  }
  const payload = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
  if (existing) {
    if (existing.textContent !== payload) existing.textContent = payload
    return
  }
  const script = document.createElement('script')
  script.id = id
  script.type = 'application/ld+json'
  script.textContent = payload
  document.head.appendChild(script)
}

export function applyPageSeo(page: PageSeo) {
  document.title = page.title
  document.documentElement.lang = SITE.lang

  setMeta({ name: 'description', content: page.description })
  setMeta({ name: 'robots', content: page.robots })

  setMeta({ property: 'og:title', content: page.title })
  setMeta({ property: 'og:description', content: page.description })
  setMeta({ property: 'og:url', content: page.canonical })
  setMeta({ property: 'og:type', content: 'website' })
  setMeta({ property: 'og:site_name', content: SITE.name })
  setMeta({ property: 'og:locale', content: SITE.locale })
  setMeta({ property: 'og:image', content: SITE.ogImage })

  setMeta({ name: 'twitter:card', content: SITE.twitterCard })
  setMeta({ name: 'twitter:title', content: page.title })
  setMeta({ name: 'twitter:description', content: page.description })
  setMeta({ name: 'twitter:image', content: SITE.ogImage })

  setLink('canonical', page.canonical)

  setJsonLd(page.graph)
}

export function useSeo(): PageSeo {
  const { pathname, search } = useLocation()
  const page = seoForLocation(pathname, search)

  useEffect(() => {
    // The blog sets its own head, from its own data (components/sections/
    // BlogApp). The context injected here deliberately carries no posts —
    // shipping the whole blog to all 68 portfolio pages to satisfy a route
    // lookup would be absurd — so resolveRoute cannot tell a real article
    // from a typo and would rewrite a perfectly good page to `noindex`.
    if (isBlogPath(pathname)) return

    applyPageSeo(page)
    // `page` is derived from the two values below; depending on the object
    // itself would re-run on every render, since it is rebuilt each time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, search])

  return page
}

/** Absolute URL of the current view, for share buttons and copy-link actions. */
export function currentCanonical(pathname: string, search: string): string {
  return absoluteUrl(seoForLocation(pathname, search).canonical)
}
