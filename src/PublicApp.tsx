import { lazy, Suspense, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

import { PortfolioAccessProvider } from './context/PortfolioAccessContext'
import { isBlogPath } from './lib/blog/paths'
import { routeFromPathname } from './lib/seo/pages'
import { useSeo } from './hooks/useSeo'
import { Navbar } from './components/layout/Navbar'
import { Hero } from './components/sections/Hero'
import { GROUND, SectionFade } from './components/ui/SectionFade'
import { useLenis } from './hooks/useLenis'

const Portfolio = lazy(() =>
  import('./components/sections/Portfolio').then((m) => ({ default: m.Portfolio })),
)

const Testimonials = lazy(() =>
  import('./components/sections/Testimonials').then((m) => ({ default: m.Testimonials })),
)

const Faq = lazy(() =>
  import('./components/sections/Faq').then((m) => ({ default: m.Faq })),
)

const Presence = lazy(() =>
  import('./components/sections/Presence').then((m) => ({ default: m.Presence })),
)

const Footer = lazy(() =>
  import('./components/layout/Footer').then((m) => ({ default: m.Footer })),
)

const NotFound = lazy(() =>
  import('./components/sections/NotFound').then((m) => ({ default: m.NotFound })),
)

const PrivacyPolicy = lazy(() =>
  import('./components/sections/PrivacyPolicy').then((m) => ({ default: m.PrivacyPolicy })),
)
const TermsConditions = lazy(() =>
  import('./components/sections/TermsConditions').then((m) => ({ default: m.TermsConditions })),
)
const CookiePolicy = lazy(() =>
  import('./components/sections/CookiePolicy').then((m) => ({ default: m.CookiePolicy })),
)

const BlogApp = lazy(() =>
  import('./components/sections/BlogApp').then((m) => ({ default: m.BlogApp })),
)

const FloatingActions = lazy(() =>
  import('./components/layout/FloatingActions').then((m) => ({ default: m.FloatingActions })),
)

const CursorFollower = lazy(() =>
  import('./components/ui/CursorFollower').then((m) => ({ default: m.CursorFollower })),
)

const ProjectInquiryModal = lazy(() =>
  import('./components/ui/ProjectInquiryModal').then((m) => ({
    default: m.ProjectInquiryModal,
  })),
)

const ScrollCallbackModal = lazy(() =>
  import('./components/ui/ScrollCallbackModal').then((m) => ({
    default: m.ScrollCallbackModal,
  })),
)

const PortfolioCallbackModal = lazy(() =>
  import('./components/ui/PortfolioCallbackModal').then((m) => ({
    default: m.PortfolioCallbackModal,
  })),
)

function DeferredCursorFollower() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const id =
      typeof requestIdleCallback !== 'undefined'
        ? requestIdleCallback(() => setReady(true), { timeout: 3000 })
        : window.setTimeout(() => setReady(true), 1500)

    return () => {
      if (typeof cancelIdleCallback !== 'undefined' && typeof id === 'number') {
        cancelIdleCallback(id)
      } else {
        clearTimeout(id as number)
      }
    }
  }, [])

  if (!ready) return null

  return (
    <Suspense fallback={null}>
      <CursorFollower />
    </Suspense>
  )
}

export default function PublicApp() {
  useLenis()
  // Keeps title, canonical, share card and JSON-LD in step as the visitor
  // moves between campaign views without a page load.
  useSeo()

  const { pathname } = useLocation()
  const [inquiryOpen, setInquiryOpen] = useState(false)
  const [callbackOpen, setCallbackOpen] = useState(false)

  // The blog owns everything under /blogs and decides for itself whether a
  // slug exists — the route table here has no way to know.
  //
  // Wrapped in the site's own chrome rather than returned bare: a blog page
  // without the navbar and footer is a different website as far as a reader
  // is concerned, and as far as internal linking is concerned it is a dead
  // end with nothing pointing out of it.
  if (isBlogPath(pathname)) {
    return (
      <PortfolioAccessProvider>
        <Navbar darkHero onCallbackClick={() => setCallbackOpen(true)} />
        <main id="main-content">
          <Suspense fallback={<div className="min-h-svh bg-navy-deep" aria-hidden />}>
            <BlogApp />
          </Suspense>
        </main>
        <Suspense fallback={null}>
          <Footer />
          <FloatingActions />
        </Suspense>
        {callbackOpen && (
          <Suspense fallback={null}>
            <PortfolioCallbackModal onClose={() => setCallbackOpen(false)} />
          </Suspense>
        )}
      </PortfolioAccessProvider>
    )
  }

  const routeKind = routeFromPathname(pathname).kind

  // Its own document at its own URL, not a section of the one-pager — ad
  // platforms check for a policy at a real address.
  if (routeKind === 'legal') {
    const clean = pathname.replace(/\/+$/, '').toLowerCase()
    return (
      <Suspense fallback={<div className="min-h-svh bg-white" aria-hidden />}>
        {clean === '/terms-and-conditions' ? (
          <TermsConditions />
        ) : clean === '/cookie-policy' ? (
          <CookiePolicy />
        ) : (
          <PrivacyPolicy />
        )}
      </Suspense>
    )
  }

  // Anything that is not a portfolio route. The prerendered 404.html answers
  // with a real 404 status; this is the in-app equivalent.
  if (routeKind === 'not-found') {
    return (
      <Suspense fallback={<div className="min-h-svh bg-navy-deep" aria-hidden />}>
        <NotFound />
      </Suspense>
    )
  }

  return (
    <PortfolioAccessProvider>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:px-4 focus:py-2 focus:bg-cyan focus:text-navy"
      >
        Skip to main content
      </a>

      <DeferredCursorFollower />

      <Navbar onCallbackClick={() => setCallbackOpen(true)} />

      <main id="main-content">
        <Hero />

        <SectionFade from={GROUND.white} to={GROUND.offWhite} />

        <Suspense fallback={<div className="min-h-[50vh] bg-off-white" aria-hidden />}>
          <Portfolio />
        </Suspense>

        {/* Portfolio and Testimonials share a ground, so no bridge between them. */}
        <Suspense fallback={<div className="min-h-[40vh] bg-off-white" aria-hidden />}>
          <Testimonials />
        </Suspense>

        <SectionFade from={GROUND.offWhite} to={GROUND.white} />

        <Suspense fallback={<div className="min-h-[40vh] bg-white" aria-hidden />}>
          <Faq />
        </Suspense>

        <SectionFade from={GROUND.white} to={GROUND.offWhite} />

        <Suspense fallback={<div className="min-h-[30vh] bg-off-white" aria-hidden />}>
          <Presence />
        </Suspense>

        {/* No bridge into the footer: ramping off-white down to navy reads as
            a haze over the top of it rather than a transition. The footer
            keeps its own hard edge. */}
      </main>

      <Suspense fallback={null}>
        <Footer />
        <FloatingActions />
      </Suspense>

      {inquiryOpen && (
        <Suspense fallback={null}>
          <ProjectInquiryModal isOpen={inquiryOpen} onClose={() => setInquiryOpen(false)} />
        </Suspense>
      )}

      {callbackOpen && (
        <Suspense fallback={null}>
          <PortfolioCallbackModal onClose={() => setCallbackOpen(false)} />
        </Suspense>
      )}

      {/* Offers a callback once the visitor has read far enough. Suppressed
          while another dialog is up — two modals at once is not a choice
          anyone should have to make. */}
      <Suspense fallback={null}>
        <ScrollCallbackModal suppressed={callbackOpen || inquiryOpen} />
      </Suspense>
    </PortfolioAccessProvider>
  )
}
