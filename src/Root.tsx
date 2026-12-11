import { BrowserRouter, Route, Routes } from 'react-router-dom'

import { CookieBanner } from './components/ui/CookieBanner'
import PublicApp from './PublicApp'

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
  // Vite's BASE_URL ends in a slash ('/india/'); React Router wants it
  // without one, and wants '' rather than '/' at the domain root. Without
  // this every in-app link would point above the deploy folder, where
  // WordPress answers.
  const basename = import.meta.env.BASE_URL.replace(/\/+$/, '')

  return (
    <BrowserRouter basename={basename}>
      <Routes>
        <Route path="/*" element={<PublicApp />} />
      </Routes>
      {/* One instance for the whole app, outside the routes, so changing
          page never dismisses or re-asks. */}
      <CookieBanner />
    </BrowserRouter>
  )
}
