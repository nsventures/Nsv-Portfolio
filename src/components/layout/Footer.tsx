import type { ReactNode } from 'react'

import {
  FOOTER_ABOUT_LINKS,
  FOOTER_COLUMNS,
  FOOTER_LEGAL_LINKS,
  resolveFooterLink,
  type FooterLink as FooterLinkData,
} from '../../data/footerLinks'
import { contact } from '../../data/contact'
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

export function Footer({ onContactClick }: { onContactClick?: () => void }) {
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
        {/* Plain horizontal band: copy one side, actions the other. */}
        <div className="border-b border-white/10">
          <div className="px-5 py-9 sm:px-8 md:px-12 lg:px-16 lg:py-10 xl:px-20">
            <div
              data-reveal
              className="mx-auto flex max-w-[1340px] flex-col items-start justify-between gap-6 md:flex-row md:items-center md:gap-12"
            >
              <div className="min-w-0">
                <h2 className="font-display text-[1.45rem] leading-[1.15] font-bold tracking-[-0.02em] text-white sm:text-[30px]">
                  Tell us what you&rsquo;re building
                </h2>
                <p className="mt-2 max-w-[56ch] text-[13.5px] leading-relaxed text-white/65">
                  Send the project and the markets it sells into. We come back with what we
                  would shoot and build.
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onContactClick}
                  className="group inline-flex items-center gap-2 rounded-full bg-cyan px-6 py-3 text-[14px] font-semibold text-white transition-colors duration-300 ease-out hover:bg-cyan-dim"
                  data-cursor="pointer"
                >
                  Talk to our team
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
                    <path
                      d="M9 5l7 7-7 7"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="transition-transform duration-300 ease-out group-hover:translate-x-0.5"
                    />
                  </svg>
                </button>
                <a
                  href={contact.emailMailto}
                  className="inline-flex items-center rounded-full border border-white/30 px-6 py-3 text-[14px] font-medium text-white no-underline transition-colors duration-300 ease-out hover:border-white hover:bg-white hover:text-navy-deep"
                  data-cursor="pointer"
                >
                  {contact.email}
                </a>
              </div>
            </div>
          </div>
        </div>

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
