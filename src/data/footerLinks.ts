/**
 * Footer navigation, ported from the NS Ventures International site.
 *
 * The column shape is kept — three service columns, explore — but every
 * service item now carries the `blogSlug` its article will live at once the
 * blog repo ships (see data/blog.ts for why the slugs are fixed now and not
 * later). `href` is where the link goes until then, so no item is ever a dead
 * end and no slug has to be renamed after it has been indexed.
 *
 * `external: true` opens in a new tab. Nothing in here is external any more:
 * this app replaces the WordPress site that served nsventures.in, so the links
 * that used to leave for it are now internal. Terms is deliberately absent
 * rather than shipped as a 404 — the old site never published one.
 */
import { blogHrefOr } from './blog'

export interface FooterLink {
  label: string
  href: string
  external?: boolean
  /** Article slug under BLOG.base. Used once the blog is live. */
  blogSlug?: string
}

export interface FooterColumn {
  title: string
  links: FooterLink[]
}

/** Resolves a link's `href`/`external` against the articles that exist. */
export function resolveFooterLink(link: FooterLink, published?: Set<string>): FooterLink {
  const { href, external } = blogHrefOr(link.blogSlug, link.href, published)
  return { ...link, href, external: external || undefined }
}

const VIDEO_TOPICS: Array<[label: string, slug: string]> = [
  ['Locality Films', 'real-estate-locality-films'],
  ['Connectivity Videos', 'real-estate-connectivity-videos'],
  ['Project Showcase Video', 'real-estate-project-showcase-video'],
  ['Celebrity Model Videos', 'celebrity-model-videos-real-estate'],
  ['Project Investors Video', 'real-estate-investor-videos'],
  ['Construction Update', 'construction-update-videos'],
]

const VR_TOPICS: Array<[label: string, slug: string]> = [
  ['Aerial Virtual Tour', 'aerial-virtual-tour'],
  ['Interior Virtual Tour', 'interior-virtual-tour'],
  ['3D Virtual Tour', '3d-virtual-tour-real-estate'],
  ['Digital Twins', 'digital-twins-real-estate'],
  ['Augmented Reality', 'augmented-reality-real-estate'],
  ['Experience Center', 'real-estate-experience-center'],
]

const TECH_TOPICS: Array<[label: string, slug: string]> = [
  ['Real Estate Website Development', 'real-estate-website-development'],
  ['Real Estate Mobile Applications', 'real-estate-mobile-applications'],
  ['Marketing AI Workflow', 'real-estate-marketing-ai-workflow'],
  ['Sales AI Workflow', 'real-estate-sales-ai-workflow'],
  ['Real Estate Lead Generation', 'real-estate-lead-generation'],
  ['AI Sales & CRM Agents', 'ai-sales-crm-agents-real-estate'],
]

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Video Production',
    links: VIDEO_TOPICS.map(([label, blogSlug]) => ({ label, blogSlug, href: '/videos' })),
  },
  {
    title: 'Virtual Reality',
    links: VR_TOPICS.map(([label, blogSlug]) => ({ label, blogSlug, href: '/vr' })),
  },
  {
    title: 'Technology Development',
    // No portfolio view covers these, and the WordPress pages that used to
    // is going away with the rest of that site. Until the articles exist they
    // lead to the contact form, which is where someone clicking "Marketing AI
    // Workflow" wants to end up anyway.
    links: TECH_TOPICS.map(([label, blogSlug]) => ({ label, blogSlug, href: '#contact' })),
  },
  {
    title: 'Explore',
    links: [
      { label: 'Video Portfolio', href: '/videos' },
      { label: 'Virtual Reality Tours', href: '/vr' },
      // The blog needs a link from the site itself, not just the sitemap.
      // Internal links are how authority reaches a page; a section reachable
      // only by typing the URL earns nothing.
      { label: 'Insights', href: '/blogs' },
      { label: 'Client Testimonials', href: '#testimonials' },
      { label: 'Frequently Asked Questions', href: '#faq' },
    ],
  },
]

/** Every blog slug the footer references, for the sitemap and llms.txt. */
export const FOOTER_BLOG_SLUGS: string[] = FOOTER_COLUMNS.flatMap((column) =>
  column.links.map((link) => link.blogSlug).filter((slug): slug is string => Boolean(slug)),
)

/** The row the international footer calls `footer-about`. */
export const FOOTER_ABOUT_LINKS: FooterLink[] = [
  { label: 'NS Ventures', href: '/' },
  { label: 'Our Work', href: '#portfolio' },
  { label: 'Insights', href: '/blogs' },
  { label: 'Testimonials', href: '#testimonials' },
  { label: 'FAQ', href: '#faq' },
]

export const FOOTER_LEGAL_LINKS: FooterLink[] = [
  { label: 'Privacy Policy', href: '/privacy-policy' },
]
