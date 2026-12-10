import type { ReactNode } from 'react'

import {
  FOOTER_ABOUT_LINKS,
  FOOTER_COLUMNS,
  FOOTER_LEGAL_LINKS,
  resolveFooterLink,
  type FooterLink as FooterLinkData,
} from '../../data/footerLinks'
import { Logo } from '../ui/Logo'
import { usePublishedBlogSlugs } from '../../hooks/usePublishedBlogSlugs'
import { FooterReveal } from '../ui/FooterReveal'

/**
 * Ported from the NS Ventures International site, restyled onto this site's
 * navy/cyan tokens rather than carrying its palette and Poppins across.
 *
 * `#contact` is kept as the id so the footer remains the page's contact
 * anchor, the way it is on the international site.
 */

/**
 * A footer link.
 *
 * The rule underneath grows from the left on hover rather than appearing all
 * at once, which is the difference between a link that acknowledges you and
 * one that just changes colour. It is a sibling rather than a
 * text-decoration, so it can be animated and sits clear of the descenders.
 */
function FooterLink({
  href,
  external,
  children,
  size = 'sm',
}: {
  href: string
  external?: boolean
  children: ReactNode
  size?: 'sm' | 'md'
}) {
  const className = `group relative inline-block w-fit max-w-full py-2 leading-[1.45] text-white/65 no-underline transition-colors duration-300 ease-out hover:text-white ${
    size === 'md' ? 'text-[13px]' : 'text-[12.5px]'
  }`

  const rule = (
    <span
      aria-hidden
      className="absolute -bottom-px left-0 h-px w-0 bg-cyan transition-[width] duration-300 ease-out group-hover:w-full"
    />
  )

  return (
    <a
      href={href}
      className={className}
      data-cursor="pointer"
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
      {rule}
    </a>
  )
}

export function Footer() {
  // Which articles exist, so a service link points at its own article when
  // there is one and at the portfolio view when there is not. Never a 404.
  const published = usePublishedBlogSlugs()

  const renderLink = (link: FooterLinkData, size?: 'sm' | 'md') => {
    const { label, href, external } = resolveFooterLink(link, published)
    return (
      <li key={`${label}-${href}`}>
        <FooterLink href={href} external={external} size={size}>
          {label}
        </FooterLink>
      </li>
    )
  }

  return (
    <footer
      id="contact"
      className="relative w-full max-w-full bg-navy-deep text-white"
      aria-label="Site footer"
    >
      <FooterReveal>
        <div className="px-5 pt-14 pb-10 sm:px-8 md:px-12 lg:px-16 xl:px-20">
          <div className="mx-auto max-w-[1340px]">
            {/* Three columns since Explore was dropped — a four-column grid would
                leave a dead quarter on the right. */}
            <div className="grid grid-cols-2 gap-x-8 gap-y-9 sm:grid-cols-3 lg:gap-x-14">
              {FOOTER_COLUMNS.map(({ title, links }) => (
                <div data-reveal key={title} className="flex min-w-0 flex-col">
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-cyan uppercase">
                    {title}
                  </p>
                  <span aria-hidden className="mt-3 h-px w-7 bg-white/20" />
                  <ul className="mt-3 flex flex-col gap-1 sm:mt-4 sm:gap-2.5">
                    {links.map((link) => renderLink(link))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Company links, rule beneath. */}
            <div
              data-reveal
              className="mt-12 border-b border-white/10 pb-4"
            >
              <ul className="flex flex-wrap items-center gap-x-6 gap-y-1">
                {FOOTER_ABOUT_LINKS.map((link) => renderLink(link, 'md'))}
              </ul>
            </div>

            {/* Legal bar: logo, copyright, policies, market selector. */}
            <div
              data-reveal
              /* pr on wide screens: the floating WhatsApp / back-to-top column
                 is fixed to the bottom-right and sat over the Privacy Policy
                 link from 1024px up. Reserve its width rather than let the two
                 overlap. */
              className="mt-5 flex flex-col items-start gap-4 lg:flex-row lg:items-center lg:justify-between lg:pr-24"
            >
              <div className="flex items-center gap-4">
                <Logo size="sm" tone="light" className="h-11 w-auto object-contain sm:h-14" />
                <p className="text-[12.5px] text-white/50">
                  &copy; {new Date().getFullYear()} NS Ventures. All rights reserved.
                </p>
              </div>

              <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
                {FOOTER_LEGAL_LINKS.map((link) => renderLink(link))}
              </ul>
            </div>
          </div>
        </div>
      </FooterReveal>
    </footer>
  )
}
