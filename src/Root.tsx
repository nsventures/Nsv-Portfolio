import { lazy, Suspense, useEffect } from 'react'
import { Analytics } from '@vercel/analytics/react'
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom'

import { AdminProductionGate } from './admin/components/AdminProductionGate'
import { beginPasswordRecovery, isPasswordRecovery } from './lib/authRecovery'
import { getSupabase, isSupabaseConfigured } from './lib/supabase'
import PublicApp from './PublicApp'

const AdminApp = lazy(() => import('./admin/AdminApp'))

function VercelAnalytics() {
  const { pathname, search } = useLocation()
  return <Analytics route={pathname} path={pathname + search} />
}

// Supabase's recovery-link redirect only lands on /admin/login when that
// exact URL is allow-listed in the dashboard's Redirect URLs. If it isn't,
// Supabase falls back to the Site URL (the public homepage) and the recovery
// session is established there with no UI to act on it. This catches that
// case anywhere in the app and forwards to the admin password form.
function AuthRecoveryRedirect() {
  const navigate = useNavigate()

  useEffect(() => {
    // The link may have been read at startup, before any listener existed.
    if (isPasswordRecovery() && !window.location.pathname.startsWith('/admin/login')) {
      navigate('/admin/login', { replace: true })
    }

    if (!isSupabaseConfigured()) return
    const supabase = getSupabase()
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        beginPasswordRecovery()
        navigate('/admin/login', { replace: true })
      }
    })
    return () => subscription.unsubscribe()
  }, [navigate])

  return null
}

/**
 * Keeps the admin app out of the index.
 *
 * `/admin/*` is rewritten to index.html, so without this it would answer with
 * the public site's `index, follow`. vercel.json also sends an `X-Robots-Tag`
 * for these paths; this is the belt to that braces, and it covers the case
 * where the app is served from somewhere without those headers.
 */
function NoIndex() {
  useEffect(() => {
    const previous = document.querySelector<HTMLMetaElement>('meta[name="robots"]')?.content
    let tag = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]')
    if (!tag) {
      tag = document.createElement('meta')
      tag.setAttribute('name', 'robots')
      document.head.appendChild(tag)
    }
    tag.setAttribute('content', 'noindex, nofollow')
    return () => {
      if (previous) tag.setAttribute('content', previous)
    }
  }, [])

  return null
}

export default function Root() {
  return (
    <BrowserRouter>
      <VercelAnalytics />
      <AuthRecoveryRedirect />
      <Routes>
        <Route
          path="/admin/*"
          element={
            <Suspense
              fallback={
                <div className="min-h-screen bg-navy-deep flex items-center justify-center text-cyan text-sm">
                  Loading admin…
                </div>
              }
            >
              <AdminProductionGate>
                <NoIndex />
                <AdminApp />
              </AdminProductionGate>
            </Suspense>
          }
        />
        <Route path="/*" element={<PublicApp />} />
      </Routes>
    </BrowserRouter>
  )
}
