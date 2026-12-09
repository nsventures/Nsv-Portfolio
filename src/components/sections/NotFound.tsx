import { Link } from 'react-router-dom'

import { contact } from '../../data/contact'
import { Logo } from '../ui/Logo'

/**
 * Shown for any path that is not a portfolio route.
 *
 * The matching `404.html` is prerendered by scripts/seo-build.mjs and served
 * by Vercel with a real 404 status, so a mistyped URL is never a 200 that
 * quietly duplicates the homepage. This component is what a visitor who
 * followed a bad in-app link sees.
 */
export function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-navy-deep px-6 py-20 text-center text-white">
      <Logo tone="light" />

      <p className="mt-10 text-[11px] font-semibold tracking-[0.22em] text-cyan uppercase">
        Error 404
      </p>

      <h1 className="font-display mt-4 text-[2rem] font-bold leading-tight tracking-tight sm:text-[2.75rem]">
        This page doesn&apos;t exist
      </h1>

      <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/65 sm:text-base">
        The link you followed points somewhere we don&apos;t have. The portfolio is still
        here &mdash; films, drone work and 360&deg; virtual tours, filterable by state.
      </p>

      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <Link
          to="/"
          className="rounded-full bg-cyan px-7 py-3 text-sm font-semibold text-navy transition-colors duration-300 hover:bg-white"
          data-cursor="pointer"
        >
          Video portfolio
        </Link>
        <Link
          to="/vr"
          className="rounded-full border border-white/25 px-7 py-3 text-sm font-semibold text-white transition-colors duration-300 hover:border-cyan hover:text-cyan"
          data-cursor="pointer"
        >
          Virtual tours
        </Link>
      </div>

      <p className="mt-10 text-xs text-white/45">
        Or talk to us &mdash;{' '}
        <a className="text-white/70 hover:text-cyan" href={contact.phoneTel}>
          {contact.phoneDisplay}
        </a>
      </p>
    </main>
  )
}
