import { useState, type ReactNode } from 'react'

import {
  FOOTER_ABOUT_LINKS,
  FOOTER_COLUMNS,
  FOOTER_LEGAL_LINKS,
  type FooterLink as FooterLinkData,
} from '../../data/footerLinks'
import { contact } from '../../data/contact'
import { Logo } from '../ui/Logo'
import { FooterReveal } from '../ui/FooterReveal'
import { RegionsPanel } from '../ui/RegionsPanel'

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
  const [regionsOpen, setRegionsOpen] = useState(false)

  const renderLink = ({ label, href, external }: FooterLinkData, size?: 'sm' | 'md') => (
    <li key={`${label}-${href}`}>
      <FooterLink href={href} external={external} size={size}>
        {label}
      </FooterLink>
    </li>
  )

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
            <div className="grid grid-cols-2 gap-x-8 gap-y-9 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-8">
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
              className="mt-5 flex flex-col items-start gap-4 lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="flex items-center gap-4">
                <Logo size="sm" tone="light" className="h-11 w-auto object-contain sm:h-14" />
                <p className="text-[12.5px] text-white/50">
                  &copy; {new Date().getFullYear()} NS Ventures. All rights reserved.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
                  {FOOTER_LEGAL_LINKS.map((link) => renderLink(link))}
                </ul>
                <button
                  type="button"
                  onClick={() => setRegionsOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-[12.5px] font-medium text-white/65 transition-colors duration-300 ease-out hover:border-cyan hover:text-white"
                  data-cursor="pointer"
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" aria-hidden>
                    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
                    <path
                      d="M3 12h18M12 3c2.5 2.7 2.5 15.3 0 18M12 3c-2.5 2.7-2.5 15.3 0 18"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    />
                  </svg>
                  Other Regions
                </button>
              </div>
            </div>
          </div>
        </div>
      </FooterReveal>

      <RegionsPanel
        open={regionsOpen}
        onClose={() => setRegionsOpen(false)}
        onPickMarket={() => onContactClick?.()}
      />
    </footer>
  )
}
