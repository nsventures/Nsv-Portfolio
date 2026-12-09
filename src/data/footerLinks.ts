/**
 * Footer navigation, ported from the NS Ventures International site.
 *
 * The column shape is kept — three service columns, partners, explore — but
 * the hrefs point at things this site actually has. The international site
 * links its services to `/#video-production` anchors that do not exist here,
 * so those items lead to the portfolio's own filtered views instead
 * (see lib/portfolioNav for the URL shape).
 *
 * `external: true` opens in a new tab. Legal pages live on the main site;
 * only Privacy Policy is published there, so Terms is deliberately absent
 * rather than shipped as a 404.
 */
export interface FooterLink {
  label: string
  href: string
  external?: boolean
}

export interface FooterColumn {
  title: string
  links: FooterLink[]
}

const MAIN_SITE = 'https://nsventures.in'

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Video Production',
    links: [
      'Locality Films',
      'Connectivity Videos',
      'Project Showcase Video',
      'Celebrity Model Videos',
      'Project Investors Video',
      'Construction Update',
    ].map((label) => ({ label, href: '/videos' })),
  },
  {
    title: 'Virtual Reality',
    links: [
      'Aerial Virtual Tour',
      'Interior Virtual Tour',
      '3D Virtual Tour',
      'Digital Twins',
      'Augmented Reality',
      'Experience Center',
    ].map((label) => ({ label, href: '/vr' })),
  },
  {
    title: 'Technology Development',
    links: [
      'Real Estate Website Development',
      'Real Estate Mobile Applications',
      'Marketing AI Workflow',
      'Sales AI Workflow',
      'Real Estate Lead Generation',
      'AI Sales & CRM Agents',
    ].map((label) => ({ label, href: MAIN_SITE, external: true })),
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

/** The row the international footer calls `footer-about`. */
export const FOOTER_ABOUT_LINKS: FooterLink[] = [
  { label: 'NS Ventures', href: MAIN_SITE, external: true },
  { label: 'Our Work', href: '#portfolio' },
  { label: 'Testimonials', href: '#testimonials' },
  { label: 'FAQ', href: '#faq' },
]

export const FOOTER_LEGAL_LINKS: FooterLink[] = [
  { label: 'Privacy Policy', href: `${MAIN_SITE}/privacy-policy`, external: true },
]
