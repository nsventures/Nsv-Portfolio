import type { ReactNode } from 'react'

import {
  FOOTER_COLUMNS,
  FOOTER_LEGAL_LINKS,
  resolveFooterLink,
  type FooterLink as FooterLinkData,
} from '../../data/footerLinks'
import { cn } from '../../lib/utils'
import { CREDENTIALS } from '../../data/credentials'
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
    size === 'md' ? 'text-[16px]' : 'text-[15.5px]'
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
            {/* The three columns are one group, so they sit together rather than
                stretched across the full width with the last one marooned by
                itself at the right edge. */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-[repeat(3,minmax(0,max-content))] sm:justify-start sm:gap-x-8 md:gap-x-14 lg:gap-x-24">
              {FOOTER_COLUMNS.map(({ title, links }) => (
                <div data-reveal key={title} className="flex min-w-0 flex-col">
                  <p className="text-[12.5px] font-semibold tracking-[0.16em] text-cyan uppercase">
                    {title}
                  </p>
                  <ul className="mt-4 flex flex-col gap-1 sm:mt-5 sm:gap-2.5">
                    {links.map((link) => renderLink(link))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Registrations and compliance, rule beneath. Each is a claim
                about the company, so a badge only shows artwork once the real
                mark is supplied — until then it is a plain pill, which reads
                as deliberate rather than broken. */}
            <div data-reveal className="mt-12 border-b border-white/10 pb-7">
              <ul className="flex flex-wrap items-center gap-x-4 gap-y-3">
                {CREDENTIALS.map(({ label, file, detail, height, plate }) => (
                  <li key={label}>
                    {file ? (
                      <span className={cn('inline-flex items-center rounded-lg bg-white', plate ?? 'px-3.5 py-2')}>
                        <img
                          src={`${import.meta.env.BASE_URL}credentials/${file}`}
                          alt={label}
                          title={label}
                          loading="lazy"
                          decoding="async"
                          className={cn('w-auto object-contain', height ?? 'h-10 sm:h-12')}
                        />
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-[13px] font-medium text-white/70">
                        <span
                          aria-hidden
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-cyan"
                        />
                        {label}
                        {detail && (
                          <span className="text-white/40">{detail}</span>
                        )}
                      </span>
                    )}
                  </li>
                ))}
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
                <p className="text-[14px] text-white/55">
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
