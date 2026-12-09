import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/plus-jakarta-sans/wght.css'
import './index.css'
import Root from './Root.tsx'
import { captureRecoveryFromUrl } from './lib/authRecovery'

// Must run before the Supabase client is created — it consumes the URL tokens.
captureRecoveryFromUrl()

const container = document.getElementById('root')!

// The prerendered crawler shell (scripts/seo-build.mjs) lives inside #root.
// React would clear it on first render anyway; removing it first keeps that
// from showing up as a hydration-time flash of unstyled text.
document.getElementById('seo-shell')?.remove()

createRoot(container).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
