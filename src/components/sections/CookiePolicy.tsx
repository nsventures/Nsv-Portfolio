import { Link } from 'react-router-dom'

import { contact } from '../../data/contact'
import {
  COOKIE_POLICY_EFFECTIVE,
  COOKIE_POLICY_INTRO,
  COOKIE_POLICY_SECTIONS,
} from '../../data/cookiePolicy'
import { openConsentPreferences } from '../../lib/consent'
import { SITE_URL } from '../../data/site'
import { Logo } from '../ui/Logo'

/**
 * The cookie policy. Same shape as the other two legal documents.
 */
export function CookiePolicy() {
  return (
    <>
      <header className="bg-navy-deep px-5 py-7 sm:px-8 lg:px-12">
        <Link to="/" aria-label="NS Ventures home" data-cursor="pointer">
          <Logo tone="light" />
        </Link>
      </header>

      <main className="bg-white px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
        <article className="mx-auto max-w-3xl">
          <h1 className="font-display text-[2rem] font-bold leading-tight tracking-tight text-navy sm:text-[2.6rem]">
            Cookie Policy
          </h1>
          <p className="mt-3 text-sm text-slate-light">
            Effective Date: {COOKIE_POLICY_EFFECTIVE}
          </p>

          {COOKIE_POLICY_INTRO.map((paragraph) => (
            <p key={paragraph} className="mt-5 text-[15px] leading-relaxed text-slate">
              {paragraph}
            </p>
          ))}

          <ol className="mt-10 space-y-9">
            {COOKIE_POLICY_SECTIONS.map((section, index) => (
              <li key={section.heading}>
                <h2 className="font-display text-lg font-bold text-navy sm:text-xl">
                  {index + 1}. {section.heading}
                </h2>
                {section.body?.map((paragraph) => (
                  <p key={paragraph} className="mt-3 text-[15px] leading-relaxed text-slate">
                    {paragraph}
                  </p>
                ))}
                {section.list && (
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-slate marker:text-cyan">
                    {section.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </li>
            ))}

            <li>
              <h2 className="font-display text-lg font-bold text-navy sm:text-xl">
                {COOKIE_POLICY_SECTIONS.length + 1}. Contact Us
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate">
                For anything about this policy, or to ask what we hold about you, contact:
              </p>
              <address className="mt-3 text-[15px] leading-relaxed text-slate not-italic">
                <strong className="font-semibold text-navy">NS Ventures</strong>
                <br />
                Email:{' '}
                <a className="text-cyan hover:underline" href={contact.emailMailto}>
                  {contact.email}
                </a>
                <br />
                Phone:{' '}
                <a className="text-cyan hover:underline" href={contact.phoneTel}>
                  {contact.phoneDisplay}
                </a>
                <br />
                Website:{' '}
                <a className="text-cyan hover:underline" href={SITE_URL}>
                  {SITE_URL.replace(/^https?:\/\//, '')}
                </a>
                <br />
                {contact.address.line1}, {contact.address.line2}
              </address>
            </li>
          </ol>

          <p className="mt-10 text-[15px] leading-relaxed text-slate">
            <button
              type="button"
              onClick={openConsentPreferences}
              className="font-semibold text-cyan hover:underline"
              data-cursor="pointer"
            >
              Change your cookie preferences
            </button>
          </p>

          <p className="mt-12 border-t border-border pt-6 text-sm">
            <Link className="text-cyan hover:underline" to="/" data-cursor="pointer">
              &larr; Back to the portfolio
            </Link>
          </p>
        </article>
      </main>
    </>
  )
}
