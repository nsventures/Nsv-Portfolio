import { Analytics } from '@vercel/analytics/react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'

import { CookieBanner } from './components/ui/CookieBanner'
import PublicApp from './PublicApp'

function VercelAnalytics() {
  const { pathname, search } = useLocation()
  return <Analytics route={pathname} path={pathname + search} />
}

/**
 * The public site, and only the public site.
 *
 * The admin used to live here too, behind `/admin/*`, lazily loaded and
 * wrapped in a password gate and a noindex. It has moved to the Studio
 * (`nsventures/nsv-bms`), which already signed the same people in against
 * the same Supabase project, so there is one admin rather than two.
 *
 * Gone with it: the recovery-link redirect, which existed because Supabase
 * can drop a recovery session on the homepage when the admin login URL is
 * not allow-listed. The Studio handles that itself now — its Redirect URLs
 * need to point there instead.
 */
export default function Root() {
  return (
    <BrowserRouter>
      <VercelAnalytics />
      <Routes>
        <Route path="/*" element={<PublicApp />} />
      </Routes>
      {/* One instance for the whole app, outside the routes, so changing
          page never dismisses or re-asks. */}
      <CookieBanner />
    </BrowserRouter>
  )
}
