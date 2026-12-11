/**
 * Every indexable URL on this site, and the exact head each one should have.
 *
 * This module is the single definition of that, read from two places:
 *
 *   - the browser, via hooks/useSeo, which syncs the head on client-side
 *     navigation between campaign views;
 *   - scripts/seo-build.mjs, which compiles this file through Vite's SSR
 *     pipeline and bakes the same head into a static HTML file per route,
 *     plus the sitemap, robots.txt and llms.txt.
 *
 * The second one is the point. This is a client-rendered SPA: Googlebot
 * renders JavaScript, but GPTBot, ClaudeBot, PerplexityBot and the rest
 * overwhelmingly do not. Without prerendered HTML the site is invisible to
 * every answer engine, which is the half of the brief that matters most.
 *
 * Nothing here may import React or touch `window` — it runs in Node.
 */
import { FAQS } from '../../data/faqs'
import { OFFICES, HOME_OFFICE } from '../../data/offices'
import { TESTIMONIALS } from '../../data/testimonials'
import { PRESS } from '../../data/press'
import { COOKIE_POLICY_INTRO } from '../../data/cookiePolicy'
import { TERMS_INTRO } from '../../data/termsConditions'
import { PRIVACY_POLICY_INTRO, PRIVACY_POLICY_SECTIONS } from '../../data/privacyPolicy'
import { contact } from '../../data/contact'
import { SITE, SITE_SERVICES, SITE_URL, absoluteUrl } from '../../data/site'
import type { PortfolioMediaType } from '../../types/portfolio'
import type { BlogData } from '../../types/blog'
import { INDIAN_STATES } from '../../data/indianStates'
import { matchState, stateSlug } from '../portfolioNav'

export type SeoRouteKind =
  | 'home'
  | 'media'
  | 'state'
  | 'legal'
  | 'blog-index'
  | 'blog-topic'
  | 'blog-post'
  | 'not-found'

export interface SeoRoute {
  /** Site-root path, no trailing slash except for '/'. */
  path: string
  kind: SeoRouteKind
  media: PortfolioMediaType
  /** Canonical state name, e.g. 'Tamil Nadu'. */
  state: string | null
}

/** Facts about a state's content, used to write a real description for its page. */
export interface StateFacts {
  /** How many published items the state has for this media type. */
  count: number
  /** Up to a handful of city names, most-represented first. */
  cities?: string[]
  /** Up to a handful of project names, for the prerendered list. */
  projects?: Array<{ name: string; city?: string | null }>
}

export interface SeoContext {
  /** Blog content, loaded once per build. Absent means no blog in this deploy. */
  blog?: BlogData
  /** `video`/`virtual-tour` → state name → facts. Absent values degrade gracefully. */
  stateFacts?: Partial<Record<PortfolioMediaType, Record<string, StateFacts>>>
  /** Total published items per media type, for the hub descriptions. */
  totals?: Partial<Record<PortfolioMediaType, number>>
  /** ISO date the sitemap should report. Defaults to today. */
  lastmod?: string
}

export interface PageSeo {
  path: string
  canonical: string
  title: string
  description: string
  /** Value for `<meta name="robots">`. */
  robots: string
  /**
   * The page's H1. The same on every portfolio route, because that is what
   * the live hero actually renders — a prerendered H1 the hydrated page then
   * replaces is a mismatch a crawler can see.
   */
  h1: string
  /** The portfolio section's heading, which *is* route-specific. */
  heading: string
  /** One or two sentences of real page copy for the prerendered shell. */
  intro: string
  breadcrumbs: Array<{ name: string; item: string }>
  /** The `@graph` array for the single JSON-LD block. */
  graph: Array<Record<string, unknown>>
  /** Extra crawlable sections for the prerendered shell. */
  shell: {
    /**
     * Already-sanitised HTML to drop into the shell verbatim — a blog post's
     * body. Without this a crawler that runs no JavaScript gets the headline
     * and nothing underneath it, which is the whole thing this prerender
     * exists to avoid.
     */
    html?: string
    /** Heading above `items`. */
    itemsHeading?: string
    /** Links the shell should expose so a non-JS crawler can walk the site. */
    links: Array<{ label: string; href: string }>
    /** Named items on this page, if any. */
    items: Array<{ name: string; detail?: string }>
    /** Whether the shell should print the Q&A pairs. */
    includeFaq: boolean
  }
}

/** What the live hero renders on every portfolio route. */
export const HERO_H1 = "India's Largest Real Estate Content Development Company"

const MEDIA_PATH: Record<PortfolioMediaType, string> = { video: 'videos', 'virtual-tour': 'vr' }

const MEDIA_LABEL: Record<PortfolioMediaType, string> = {
  video: 'Real Estate Videos',
  'virtual-tour': '360° Virtual Tours',
}

const MEDIA_NOUN: Record<PortfolioMediaType, string> = {
  video: 'real estate marketing films, locality videos and drone shoots',
  'virtual-tour': '360° virtual tours, digital twins and interactive walkthroughs',
}

/* ------------------------------------------------------------------ routes */

/** The path a route lives at. */
export function routePath(media: PortfolioMediaType, state: string | null): string {
  // `/videos` with no state renders exactly what `/` renders, which is why it
  // canonicalises to `/` below rather than competing with it.
  if (media === 'video' && !state) return '/'
  const base = `/${MEDIA_PATH[media]}`
  return state ? `${base}/${stateSlug(state)}` : base
}

/**
 * Reads a pathname back into a route. Returns a `not-found` route for anything
 * that is not one of ours — the Vercel rewrite serves index.html for every
 * path, so without this `/anything/at/all` would answer 200 with the homepage
 * and Search Console would fill up with soft 404s.
 */
export function routeFromPathname(pathname: string): SeoRoute {
  const segments = pathname.split('/').filter(Boolean)

  if (segments.length === 0) return { path: '/', kind: 'home', media: 'video', state: null }
  if (segments.length === 1 && segments[0].toLowerCase() === 'privacy-policy') {
    return { path: '/privacy-policy', kind: 'legal', media: 'video', state: null }
  }
  if (segments.length === 1 && segments[0].toLowerCase() === 'terms-and-conditions') {
    return { path: '/terms-and-conditions', kind: 'legal', media: 'video', state: null }
  }
  if (segments.length === 1 && segments[0].toLowerCase() === 'cookie-policy') {
    return { path: '/cookie-policy', kind: 'legal', media: 'video', state: null }
  }
  if (segments.length > 2) return notFoundRoute(pathname)

  let decoded: string[]
  try {
    decoded = segments.map(decodeURIComponent)
  } catch {
    return notFoundRoute(pathname)
  }

  const first = decoded[0].toLowerCase()
  const media: PortfolioMediaType | null =
    first === 'videos' || first === 'video'
      ? 'video'
      : first === 'vr' || first === 'virtual-tours' || first === 'virtual-tour'
        ? 'virtual-tour'
        : null
  if (!media) return notFoundRoute(pathname)

  if (!decoded[1]) return { path: routePath(media, null), kind: 'media', media, state: null }

  const state = matchState(decoded[1])
  // An unrecognised state is a real 404: the page it would render is just the
  // unfiltered view, and indexing a typo'd slug as a duplicate of the hub is
  // worse than answering honestly.
  if (!state) return notFoundRoute(pathname)

  return { path: routePath(media, state), kind: 'state', media, state }
}

function notFoundRoute(path: string): SeoRoute {
  return { path, kind: 'not-found', media: 'video', state: null }
}

/**
 * Every route that belongs in the sitemap.
 *
 * State pages are included only where the state actually has content for that
 * media type. 31 states x 2 media types of mostly-empty, near-identical pages
 * is the fastest way to get a site classed as thin.
 */
export function indexableRoutes(context: SeoContext = {}): SeoRoute[] {
  const routes: SeoRoute[] = [
    { path: '/', kind: 'home', media: 'video', state: null },
    { path: '/vr', kind: 'media', media: 'virtual-tour', state: null },
    { path: '/privacy-policy', kind: 'legal', media: 'video', state: null },
    { path: '/terms-and-conditions', kind: 'legal', media: 'video', state: null },
    { path: '/cookie-policy', kind: 'legal', media: 'video', state: null },
  ]

  for (const media of ['video', 'virtual-tour'] as const) {
    const facts = context.stateFacts?.[media] ?? {}
    const states = Object.keys(facts)
      .filter((state) => (facts[state]?.count ?? 0) > 0)
      .sort((a, b) => (facts[b].count ?? 0) - (facts[a].count ?? 0) || a.localeCompare(b))

    for (const state of states) {
      routes.push({ path: routePath(media, state), kind: 'state', media, state })
    }
  }

  return routes
}

/**
 * Every route that gets a prerendered HTML file.
 *
 * Wider than `indexableRoutes` on purpose: a state with no content today still
 * gets a file, so a campaign link written for it answers 200 with the right
 * head instead of 404-ing until the next deploy. Those pages carry `noindex`
 * (see buildPageSeo) and stay out of the sitemap, so nothing thin is ever
 * offered up for indexing.
 */
export function renderableRoutes(): SeoRoute[] {
  const routes: SeoRoute[] = [
    { path: '/', kind: 'home', media: 'video', state: null },
    { path: '/videos', kind: 'media', media: 'video', state: null },
    { path: '/vr', kind: 'media', media: 'virtual-tour', state: null },
    { path: '/privacy-policy', kind: 'legal', media: 'video', state: null },
    { path: '/terms-and-conditions', kind: 'legal', media: 'video', state: null },
    { path: '/cookie-policy', kind: 'legal', media: 'video', state: null },
  ]

  for (const media of ['video', 'virtual-tour'] as const) {
    for (const state of INDIAN_STATES) {
      routes.push({ path: routePath(media, state), kind: 'state', media, state })
    }
  }

  return routes
}

/* ---------------------------------------------------------------- entities */

export const ORG_ID = `${SITE_URL}/#organization`
export const WEBSITE_ID = `${SITE_URL}/#website`

function postalAddress(office: (typeof OFFICES)[number]) {
  return {
    '@type': 'PostalAddress',
    streetAddress: office.address.join(', '),
    addressLocality: office.locality,
    addressRegion: office.region,
    ...(office.postalCode ? { postalCode: office.postalCode } : {}),
    addressCountry: SITE.country,
  }
}

/**
 * The company, declared once and referenced by `@id` everywhere else.
 *
 * The `@id` is on this domain because this app *is* nsventures.in. If any
 * other property of the company emits an Organization — the blog repo, for
 * one — it must reuse this exact `@id` rather than mint its own, or search
 * engines see two companies.
 */
export function organization(): Record<string, unknown> {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE.name,
    legalName: SITE.legalName,
    url: `${SITE_URL}/`,
    foundingDate: SITE.foundingDate,
    description:
      'NS Ventures is a real estate content development company producing marketing films, drone cinematography, 360° virtual tours and sales technology for property developers across India.',
    logo: {
      '@type': 'ImageObject',
      url: SITE.logo,
      width: SITE.logoWidth,
      height: SITE.logoHeight,
    },
    image: SITE.ogImage,
    email: SITE.email,
    telephone: SITE.phone,
    address: postalAddress(HOME_OFFICE),
    location: OFFICES.map((office) => ({
      '@type': 'Place',
      name: `NS Ventures — ${office.city}`,
      address: postalAddress(office),
    })),
    areaServed: { '@type': 'Country', name: 'India' },
    knowsAbout: [
      'Real estate video production',
      'Drone cinematography',
      '360-degree virtual tours',
      'Digital twins',
      'Real estate marketing',
      'Property sales technology',
    ],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: SITE.phone,
        email: SITE.email,
        contactType: 'sales',
        areaServed: SITE.country,
        availableLanguage: ['en', 'hi'],
      },
    ],
    sameAs: [...SITE.sameAs],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Real estate content and technology services',
      itemListElement: SITE_SERVICES.map((service) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: service.name,
          description: service.description,
          provider: { '@id': ORG_ID },
          areaServed: { '@type': 'Country', name: 'India' },
        },
      })),
    },
    // Quotes carry no star ratings, so these are reviews without a
    // reviewRating rather than an invented aggregateRating.
    review: TESTIMONIALS.map((testimonial) => ({
      '@type': 'Review',
      reviewBody: testimonial.quote,
      author: {
        '@type': 'Person',
        name: testimonial.name,
        ...(testimonial.role ? { jobTitle: testimonial.role } : {}),
        worksFor: { '@type': 'Organization', name: testimonial.company },
      },
      itemReviewed: { '@id': ORG_ID },
    })),
    // CreativeWork, not NewsArticle: NewsArticle has required fields
    // (headline, datePublished, image) that these references do not carry.
    subjectOf: PRESS.map((entry) => ({
      '@type': 'CreativeWork',
      url: entry.href,
      publisher: { '@type': 'Organization', name: entry.name },
    })),
  }
}

export function website(): Record<string, unknown> {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: SITE.name,
    description: SITE.tagline,
    inLanguage: SITE.lang,
    publisher: { '@id': ORG_ID },
  }
}

function faqPage(url: string): Record<string, unknown> {
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    mainEntity: FAQS.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.a },
    })),
  }
}

export function breadcrumbList(url: string, crumbs: Array<{ name: string; item: string }>) {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.item,
    })),
  }
}

/* -------------------------------------------------------------- page build */

function englishList(values: string[]): string {
  if (values.length <= 1) return values[0] ?? ''
  return `${values.slice(0, -1).join(', ')} and ${values[values.length - 1]}`
}

/** Trims to a whole word at or under `max` so a description never ends mid-word. */
export function clamp(text: string, max = 158): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:—-]+$/, '')}…`
}

export function buildPageSeo(route: SeoRoute, context: SeoContext = {}): PageSeo {
  const canonicalPath =
    // `/videos` and `/` are the same rendered page; one of them has to yield.
    route.kind === 'media' && route.media === 'video' ? '/' : route.path
  const canonical = absoluteUrl(canonicalPath === '/' ? '/' : canonicalPath)
  const url = canonical

  const crumbHome = { name: 'Portfolio', item: `${SITE_URL}/` }

  if (route.kind === 'not-found') {
    return {
      path: route.path,
      canonical: absoluteUrl(route.path),
      title: `Page not found | ${SITE.shortTitle}`,
      // noindex AND follow: the links on it are still worth crawling.
      robots: 'noindex, follow',
      description:
        'This page does not exist. Browse the NS Ventures real estate video and virtual tour portfolio instead.',
      h1: "This page doesn't exist",
      heading: 'Page not found',
      intro:
        'The page you asked for is not here. The links below lead to the video and virtual tour portfolio.',
      breadcrumbs: [crumbHome],
      graph: [],
      shell: { links: hubLinks(), items: [], includeFaq: false },
    }
  }

  if (route.kind === 'legal') {
    const isTerms = route.path === '/terms-and-conditions'
    const isCookies = route.path === '/cookie-policy'
    const name = isTerms ? 'Terms & Conditions' : isCookies ? 'Cookie Policy' : 'Privacy Policy'
    const title = `${name} | ${SITE.name}`
    const description = isTerms
      ? 'The terms you agree to when you use the NS Ventures website and services, including intellectual property, liability and governing law.'
      : isCookies
        ? 'What NS Ventures stores in your browser and why. We set no cookies; a handful of local-storage items keep the site working.'
        : 'How NS Ventures collects, uses, stores and protects your personal data, and the rights you have over it.'
    const crumbs = [crumbHome, { name, item: url }]
    return {
      path: route.path,
      canonical,
      title,
      description,
      robots: 'index, follow',
      h1: name,
      heading: name,
      intro: isTerms ? TERMS_INTRO[0] : isCookies ? COOKIE_POLICY_INTRO[0] : PRIVACY_POLICY_INTRO[0],
      breadcrumbs: crumbs,
      graph: [
        organization(),
        website(),
        {
          '@type': 'WebPage',
          '@id': `${url}#webpage`,
          url,
          name: title,
          description,
          isPartOf: { '@id': WEBSITE_ID },
          about: { '@id': ORG_ID },
          inLanguage: SITE.lang,
          breadcrumb: { '@id': `${url}#breadcrumb` },
        },
        breadcrumbList(url, crumbs),
      ],
      shell: {
        links: hubLinks(context),
        items: PRIVACY_POLICY_SECTIONS.map((section) => ({
          name: section.heading,
          detail: [...(section.body ?? []), ...(section.list ?? [])].join(' '),
        })),
        includeFaq: false,
      },
    }
  }

  const totals = context.totals ?? {}

  if (route.kind === 'home') {
    const videoCount = totals.video
    const tourCount = totals['virtual-tour']
    const scale =
      videoCount && tourCount
        ? `${videoCount.toLocaleString('en-IN')} films and ${tourCount.toLocaleString('en-IN')} virtual tours`
        : '3,000+ films and virtual tours'

    const description = clamp(
      `Browse ${scale} produced by NS Ventures for property developers across 300+ Indian cities — locality films, drone shoots, project showcases and 360° tours.`,
    )

    return {
      path: '/',
      canonical,
      title: `Real Estate Video & Virtual Tour Portfolio | ${SITE.name}`,
      description,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      h1: HERO_H1,
      heading: 'Our Portfolio',
      intro:
        'NS Ventures is a real estate content development company. We produce the marketing films, drone cinematography, 360° virtual tours and sales technology that property developers across India use to sell projects — work delivered from offices in Chandigarh, Delhi, Mumbai, Bengaluru, Hyderabad and Ahmedabad.',
      breadcrumbs: [crumbHome],
      graph: [
        organization(),
        website(),
        {
          '@type': 'CollectionPage',
          '@id': `${url}#webpage`,
          url,
          name: `Real Estate Video & Virtual Tour Portfolio | ${SITE.name}`,
          description,
          isPartOf: { '@id': WEBSITE_ID },
          about: { '@id': ORG_ID },
          inLanguage: SITE.lang,
          primaryImageOfPage: { '@type': 'ImageObject', url: SITE.ogImage },
          breadcrumb: { '@id': `${url}#breadcrumb` },
          // Points answer engines at the copy worth quoting.
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['#seo-intro', '#faq'],
          },
        },
        breadcrumbList(url, [crumbHome]),
        faqPage(url),
      ],
      shell: { links: hubLinks(context), items: serviceItems(), includeFaq: true },
    }
  }

  if (route.kind === 'media') {
    const label = MEDIA_LABEL[route.media]
    const count = totals[route.media]
    const title =
      route.media === 'virtual-tour'
        ? `360° Real Estate Virtual Tours Portfolio | ${SITE.name}`
        : `Real Estate Video Portfolio | ${SITE.name}`
    const description = clamp(
      route.media === 'virtual-tour'
        ? `Walk through ${count ? `${count.toLocaleString('en-IN')} ` : ''}360° virtual tours, digital twins and AR experiences NS Ventures has built for residential and commercial projects across India.`
        : `${count ? `${count.toLocaleString('en-IN')} real estate films` : 'Real estate films'} by NS Ventures — locality and connectivity videos, project showcases, drone aerials and construction updates for developers across India.`,
    )

    return {
      path: route.path,
      canonical,
      title,
      description,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      h1: HERO_H1,
      // Mirrors `sectionHeading` in components/sections/Portfolio.
      heading: route.media === 'video' ? 'Our Portfolio' : `${label} Portfolio`,
      intro:
        route.media === 'virtual-tour'
          ? 'Every virtual tour here was produced by NS Ventures for a live project: aerial and interior 360° tours, 3D walkthroughs, digital twins and augmented reality experiences, filterable by state and city.'
          : 'Every film here was produced by NS Ventures for a live project: locality and connectivity films, project showcase videos, celebrity shoots, investor films and construction updates, filterable by state and city.',
      breadcrumbs: [crumbHome, { name: label, item: url }],
      graph: [
        organization(),
        website(),
        {
          '@type': 'CollectionPage',
          '@id': `${url}#webpage`,
          url,
          name: title,
          description,
          isPartOf: { '@id': WEBSITE_ID },
          about: { '@id': ORG_ID },
          inLanguage: SITE.lang,
          breadcrumb: { '@id': `${url}#breadcrumb` },
        },
        breadcrumbList(url, [crumbHome, { name: label, item: url }]),
        ...(route.media === 'virtual-tour' ? [faqPage(url)] : []),
      ],
      shell: {
        links: hubLinks(context, route.media),
        items: serviceItems(),
        includeFaq: route.media === 'virtual-tour',
      },
    }
  }

  /* state page */
  const state = route.state as string
  const label = MEDIA_LABEL[route.media]
  const facts = context.stateFacts?.[route.media]?.[state]
  const count = facts?.count ?? 0
  const cities = facts?.cities?.slice(0, 4) ?? []
  const hubPath = routePath(route.media, null)
  const hubUrl = absoluteUrl(hubPath)

  const title =
    route.media === 'virtual-tour'
      ? `360° Virtual Tours in ${state} | ${SITE.name}`
      : `Real Estate Videos in ${state} | ${SITE.name}`

  const countPhrase = count > 0 ? `${count.toLocaleString('en-IN')} ` : ''
  const cityPhrase = cities.length ? ` Shot in ${englishList(cities)}.` : ''

  // Drop cities until the whole thing fits rather than letting clamp cut the
  // list mid-name — "Shot in Gurugram, Faridabad, Panchkula…" reads as
  // truncation, which is exactly what a search result should not look like.
  const stateDescription = (() => {
    if (count === 0) {
      return `NS Ventures produces ${MEDIA_NOUN[route.media]} for property developers in ${state} and across India. Browse the full portfolio.`
    }
    const lead = `${countPhrase}${MEDIA_NOUN[route.media]} produced by NS Ventures for developers in ${state}.`
    for (let take = Math.min(cities.length, 4); take > 0; take -= 1) {
      const candidate = `${lead} Shot in ${englishList(cities.slice(0, take))}.`
      if (candidate.length <= 158) return candidate
    }
    return lead
  })()

  const description = clamp(stateDescription)

  const crumbs = [
    crumbHome,
    { name: label, item: hubUrl },
    { name: state, item: url },
  ]

  return {
    path: route.path,
    canonical,
    title,
    description,
    // A state with nothing published yet is a real page with a real URL — a
    // live ad may point at it — but it has no content to rank, so it is kept
    // out of the index rather than offered up as a near-duplicate of the hub.
    robots:
      count > 0
        ? 'index, follow, max-image-preview:large, max-snippet:-1'
        : 'noindex, follow',
    h1: HERO_H1,
    heading: `${label} in ${state}`,
    intro:
      count > 0
        ? `NS Ventures has produced ${countPhrase}${MEDIA_NOUN[route.media]} for property developers in ${state}.${cityPhrase} Every item below is work delivered for a live project.`
        : `NS Ventures produces ${MEDIA_NOUN[route.media]} for property developers in ${state} and in every other state in India. Nothing from ${state} is published here yet \u2014 the full portfolio is below.`,
    breadcrumbs: crumbs,
    graph: [
      organization(),
      website(),
      {
        '@type': 'CollectionPage',
        '@id': `${url}#webpage`,
        url,
        name: title,
        description,
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': ORG_ID },
        inLanguage: SITE.lang,
        breadcrumb: { '@id': `${url}#breadcrumb` },
        ...(count > 0
          ? {
              mainEntity: {
                '@type': 'ItemList',
                name: `${label} in ${state}`,
                numberOfItems: count,
                itemListOrder: 'https://schema.org/ItemListOrderDescending',
                itemListElement: (facts?.projects ?? []).map((project, index) => ({
                  '@type': 'ListItem',
                  position: index + 1,
                  item: {
                    // CreativeWork rather than VideoObject even for films:
                    // VideoObject wants contentUrl/embedUrl, and the media
                    // links are behind the access gate. An incomplete
                    // VideoObject buys nothing and fills Search Console with
                    // missing-field warnings.
                    '@type': 'CreativeWork',
                    name: project.name,
                    ...(project.city
                      ? {
                          contentLocation: {
                            '@type': 'Place',
                            name: project.city,
                            address: {
                              '@type': 'PostalAddress',
                              addressLocality: project.city,
                              addressRegion: state,
                              addressCountry: SITE.country,
                            },
                          },
                        }
                      : {}),
                    creator: { '@id': ORG_ID },
                  },
                })),
              },
            }
          : {}),
      },
      breadcrumbList(url, crumbs),
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        name: `${label} in ${state}`,
        serviceType: label,
        provider: { '@id': ORG_ID },
        areaServed: {
          '@type': 'State',
          name: state,
          containedInPlace: { '@type': 'Country', name: 'India' },
        },
      },
    ],
    shell: {
      links: [
        { label: `All ${label.toLowerCase()}`, href: hubPath },
        ...hubLinks(context, route.media).filter((link) => link.href !== route.path),
      ].slice(0, 40),
      items: (facts?.projects ?? []).map((project) => ({
        name: project.name,
        detail: project.city ?? undefined,
      })),
      includeFaq: false,
    },
  }
}

/**
 * Internal links the prerendered shell exposes. A crawler that runs no
 * JavaScript sees only the shell, so without these every campaign page would
 * be an orphan with nothing linking out of it.
 */
function hubLinks(context: SeoContext = {}, emphasis?: PortfolioMediaType) {
  const links: Array<{ label: string; href: string }> = [
    { label: 'Real estate video portfolio', href: '/' },
    { label: '360° virtual tour portfolio', href: '/vr' },
  ]

  const order: PortfolioMediaType[] = emphasis
    ? [emphasis, emphasis === 'video' ? 'virtual-tour' : 'video']
    : ['video', 'virtual-tour']

  for (const media of order) {
    const facts = context.stateFacts?.[media] ?? {}
    const states = Object.keys(facts)
      .filter((state) => (facts[state]?.count ?? 0) > 0)
      .sort((a, b) => (facts[b].count ?? 0) - (facts[a].count ?? 0) || a.localeCompare(b))
    for (const state of states) {
      links.push({
        label: `${MEDIA_LABEL[media]} in ${state}`,
        href: routePath(media, state),
      })
    }
  }

  return links
}

function serviceItems() {
  return SITE_SERVICES.map((service) => ({ name: service.name, detail: service.description }))
}

/** The Q&A pairs, for the prerendered shell and llms.txt. */
export const SEO_FAQS = FAQS

export const SEO_OFFICES = OFFICES

export const SEO_CONTACT = contact
