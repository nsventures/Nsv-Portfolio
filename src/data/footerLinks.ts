/**
 * Footer navigation, ported from the NS Ventures International site.
 *
 * The column shape is kept — three service columns, explore — but every
 * service item now carries the `blogSlug` its article will live at once the
 * blog repo ships (see data/blog.ts for why the slugs are fixed now and not
 * later). `href` is where the link goes until then, so no item is ever a dead
 * end and no slug has to be renamed after it has been indexed.
 *
 * `external: true` opens in a new tab. Legal pages live on the main site;
 * only Privacy Policy is published there, so Terms is deliberately absent
 * rather than shipped as a 404.
 */
import { blogHrefOr } from './blog'
import { MAIN_SITE_URL } from './site'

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

/** Resolves a link's `href`/`external` against the blog's current state. */
export function resolveFooterLink(link: FooterLink): FooterLink {
  const { href, external } = blogHrefOr(link.blogSlug, link.href)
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
    links: TECH_TOPICS.map(([label, blogSlug]) => ({
      label,
      blogSlug,
      href: MAIN_SITE_URL,
      external: true,
    })),
  },
  {
    title: 'Explore',
    links: [
      { label: 'Video Portfolio', href: '/videos' },
      { label: 'Virtual Reality Tours', href: '/vr' },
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
  { label: 'NS Ventures', href: MAIN_SITE_URL, external: true },
  { label: 'Our Work', href: '#portfolio' },
  { label: 'Testimonials', href: '#testimonials' },
  { label: 'FAQ', href: '#faq' },
]

export const FOOTER_LEGAL_LINKS: FooterLink[] = [
  { label: 'Privacy Policy', href: `${MAIN_SITE_URL}/privacy-policy`, external: true },
]
