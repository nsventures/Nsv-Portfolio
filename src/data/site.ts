  /**
   * One source of truth for everything SEO needs to know about this site.
   *
   * Both the React app (runtime head sync) and `scripts/seo-build.mjs`
   * (prerendered head, sitemap, robots, llms.txt) read from here, so a value
   * can never be right in one place and stale in the other.
   *
   * `SITE_URL` has no trailing slash — every helper that builds a URL assumes
   * that, and a stray slash would produce `//videos` in the sitemap.
   */
  import { contact } from './contact'

  /**
   * Where this site is actually served, with no trailing slash.
   *
   * Hostinger serves this build from a subfolder of the existing WordPress
   * site: `https://nsventures.in/india`. WordPress keeps the domain root and
   * `/blogs`, so this app does not own the origin and cannot assume it does —
   * the path is part of every canonical, Open Graph URL and sitemap entry.
   *
   * The apex is canonical, matching the live WordPress site, which 301s
   * `www.nsventures.in` to `nsventures.in`.
   *
   * `VITE_SITE_URL` is inlined by Vite in both builds that read this module —
   * the client bundle and the SSR bundle `scripts/seo-build.mjs` compiles — so
   * the prerendered canonical and the runtime canonical can never disagree.
   */
  export const SITE_URL = (
    (import.meta.env.VITE_SITE_URL as string | undefined) || 'https://nsventures.in/india'
  ).replace(/\/+$/, '')

  /**
   * Prefixes a path in `public/` with the deploy's base path.
   *
   * Vite rewrites the asset URLs it can see — imports, and the refs in
   * `index.html`. A path written as a string literal in a component is
   * invisible to it, and under a subfolder deploy `/logo.png` resolves at the
   * domain root, where WordPress answers. These go through here instead.
   */
  export function assetPath(path: string): string {
    if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:')) return path
    // BASE_URL always ends in a slash; the literals always start with one.
    return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`
  }

  export const SITE = {
    /** Short name, used in title suffixes. */
    name: 'NS Ventures',
    legalName: 'NS Ventures',
    /** What this particular property is. */
    shortTitle: 'NS Ventures',
    tagline: "India's Largest Real Estate Content Development Company",
    locale: 'en_IN',
    lang: 'en-IN',
    /** ISO 3166-1 alpha-2, for schema areaServed. */
    country: 'IN',
    foundingDate: '2016',
    logo: `${SITE_URL}/logo.png`,
    logoWidth: 500,
    logoHeight: 123,
    ogImage: `${SITE_URL}/og-image.jpg`,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    twitterCard: 'summary_large_image',
    email: contact.email,
    phone: contact.phone,
    /** Profiles that confirm this is the same entity — feeds schema `sameAs`. */
    sameAs: [
      contact.social.instagram,
      contact.social.youtube,
      contact.social.linkedin,
      contact.social.facebook,
    ],
  } as const

  /** Absolute URL from a site-root path. Pass an absolute URL and it passes through. */
  export function absoluteUrl(path: string): string {
    if (/^https?:\/\//i.test(path)) return path
    return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
  }

  /**
   * The services the company sells, as plain nouns. Drives the `hasOfferCatalog`
   * in the organization schema and the services list in llms.txt. Kept separate
   * from `data/services.ts` (which is marketing copy for the old carousel) so the
   * schema describes what is actually offered today.
   */
  export const SITE_SERVICES = [
    {
      name: 'Real Estate Video Production',
      description:
        'Locality films, connectivity videos, project showcase films, celebrity and model shoots, investor videos and construction updates for residential and commercial developments.',
    },
    {
      name: '360° Virtual Tours',
      description:
        'Aerial, interior and 3D virtual tours, digital twins, augmented reality and experience-centre installations that let a buyer walk a project from anywhere.',
    },
    {
      name: 'Social Media Performance Marketing',
      description:
        'Social media performance marketing for Instagram, YouTube and LinkedIn.',
    },
    {
      name: 'Real Estate Technology Development',
      description:
        'Project websites, mobile applications, lead-generation funnels and AI sales and marketing workflows for developers.',
    },
  ] as const
