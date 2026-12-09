/**
 * Build-time entry point for the SEO modules.
 *
 * scripts/seo-build.mjs compiles this one file through Vite's SSR pipeline and
 * imports the result, which is how a plain Node script gets to read the same
 * TypeScript the app does — route definitions, copy, schema and data all come
 * from one place rather than being restated in the script and left to drift.
 */
export {
  buildPageSeo,
  indexableRoutes,
  renderableRoutes,
  routeFromPathname,
  routePath,
  SEO_CONTACT,
  SEO_FAQS,
  SEO_OFFICES,
} from './pages'
export { allIndexableRoutes, allRenderableRoutes, buildSeo, isBlogRoute } from './router'
export { fetchBlogData } from '../blog/api'
export { blogPostPath, blogTopicPath, BLOG_ROOT } from '../blog/paths'
export { stripBodies } from '../blog/runtime'
export { renderMarkdown } from '../blog/markdown'
export type { PageSeo, SeoContext, SeoRoute, StateFacts } from './pages'
export { SITE, SITE_SERVICES, SITE_URL, absoluteUrl } from '../../data/site'
export { BLOG } from '../../data/blog'
export { FOOTER_BLOG_SLUGS, FOOTER_COLUMNS } from '../../data/footerLinks'
export { INDIAN_STATES } from '../../data/indianStates'
