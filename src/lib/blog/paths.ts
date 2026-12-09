/**
 * Blog URL shapes. Must match `public.blog_post_path()` in the blog schema
 * exactly — the database writes redirect rows using that function, and a
 * mismatch would point them at URLs this site does not serve.
 */
export const BLOG_ROOT = '/blogs'
export const DEFAULT_LOCALE = 'en'

export function blogPostPath(locale: string, slug: string): string {
  return locale === DEFAULT_LOCALE ? `${BLOG_ROOT}/${slug}` : `/${locale}${BLOG_ROOT}/${slug}`
}

export function blogTopicPath(topicSlug: string): string {
  return `${BLOG_ROOT}/topic/${topicSlug}`
}

/** True for any path the blog owns, so routing can tell it apart. */
export function isBlogPath(pathname: string): boolean {
  return pathname === BLOG_ROOT || pathname.startsWith(`${BLOG_ROOT}/`)
}
