import { getSupabase } from '../lib/supabase'
import {
  clearPortfolioAccess,
  getPortfolioAccessToken,
  getPreviewId,
  markPreviewsExhausted,
  PortfolioPreviewExhaustedError,
  PortfolioSessionExpiredError,
  rememberPreviewState,
} from '../lib/portfolioAccess'
import type { PortfolioPage, PortfolioQuery, PortfolioViewerPayload } from '../types/portfolio'

export async function fetchPortfolioPageFromSupabase(
  query: PortfolioQuery,
): Promise<PortfolioPage> {
  const supabase = getSupabase()

  const { data, error } = await supabase.rpc('get_portfolio_page', {
    p_page: query.page,
    p_page_size: query.pageSize,
    p_city: query.city || null,
    p_state: query.state || null,
    p_media_type: query.mediaType && query.mediaType !== 'all' ? query.mediaType : null,
    p_category: query.category || null,
  })

  if (error) {
    throw new Error(error.message)
  }

  return data as PortfolioPage
}

type ViewerEdgeOk = {
  ok: true
  viewer: PortfolioViewerPayload | null
  previewId?: string | null
  previewsLeft?: number | null
}

type ViewerEdgeErr = {
  ok: false
  error: string
  previewsLeft?: number | null
}

export async function fetchPortfolioViewerFromSupabase(
  itemId: string,
): Promise<PortfolioViewerPayload | null> {
  const accessToken = getPortfolioAccessToken()
  const supabase = getSupabase()

  // With no verified session the request still goes out: the function hands
  // out a small number of previews against the id below before it refuses.
  const { data, error } = await supabase.functions.invoke('portfolio-viewer', {
    body: accessToken ? { itemId } : { itemId, previewId: getPreviewId() },
    headers: accessToken
      ? { Authorization: `Bearer ${accessToken}` }
      : // supabase-js fills Authorization with the anon key regardless, so
        // say outright that this one is unverified and wants a preview.
        { 'x-nsv-preview': '1' },
  })

  const payload = (data ?? null) as ViewerEdgeOk | ViewerEdgeErr | null

  if (payload && 'ok' in payload && !payload.ok) {
    const errMsg = payload.error?.toLowerCase() ?? ''
    if (errMsg.includes('preview limit')) {
      markPreviewsExhausted()
      throw new PortfolioPreviewExhaustedError(payload.error)
    }
    if (
      errMsg.includes('expired') ||
      errMsg.includes('token') ||
      errMsg.includes('session') ||
      errMsg.includes('access token')
    ) {
      clearPortfolioAccess()
      throw new PortfolioSessionExpiredError(payload.error)
    }
    throw new Error(payload.error || 'Failed to load viewer')
  }

  if (error) {
    const message = error.message?.toLowerCase() ?? ''
    if (message.includes('401') || message.includes('non-2xx')) {
      // Supabase swallows the body on a non-2xx, so an unverified visitor
      // reaching here has run out: the gate is the right answer either way.
      if (!accessToken) {
        markPreviewsExhausted()
        throw new PortfolioPreviewExhaustedError()
      }
      clearPortfolioAccess()
      throw new PortfolioSessionExpiredError()
    }
    throw new Error(error.message)
  }

  if (!payload || !payload.ok) {
    throw new Error('Invalid viewer response')
  }

  if (!accessToken) {
    rememberPreviewState(payload.previewId ?? null, payload.previewsLeft ?? null)
  }

  return payload.viewer
}
