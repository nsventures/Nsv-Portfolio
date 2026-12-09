import { marked } from 'marked'
import DOMPurify from 'isomorphic-dompurify'

/**
 * Markdown → HTML, sanitised.
 *
 * Sanitising is not optional even though posts are written by admins. The
 * Studio's preview skips it because it only ever shows what the signed-in
 * author just typed; this runs over whatever is in the database by the time
 * the site builds, which is a different trust question — and the output is
 * injected with dangerouslySetInnerHTML.
 *
 * `isomorphic-dompurify` is used rather than a Node-only sanitiser because
 * this runs in both places: the prerender (Node) and client-side navigation
 * to a post (browser).
 */
const ALLOWED_TAGS = [
  'h2', 'h3', 'h4', 'p', 'a', 'ul', 'ol', 'li', 'strong', 'em', 'code', 'pre',
  'blockquote', 'img', 'figure', 'figcaption', 'hr', 'br',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
]

marked.setOptions({ gfm: true, breaks: false })

export function renderMarkdown(markdown: string): string {
  const raw = marked.parse(markdown ?? '', { async: false }) as string
  const clean = DOMPurify.sanitize(raw, {
    ALLOWED_TAGS,
    // `id` is allowed so section anchors survive sanitising — the table of
    // contents links to them.
    ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'width', 'height', 'loading', 'decoding', 'id'],
    // `javascript:` and friends never reach the page.
    ALLOWED_URI_REGEXP: /^(?:https?:|mailto:|tel:|\/|#)/i,
  })
  return addHeadingIds(clean)
}

/** Anchors on every section, matching what extractHeadings() produces. */
function addHeadingIds(html: string): string {
  return html.replace(
    /<h([23])>([\s\S]*?)<\/h\1>/g,
    (_match, level: string, inner: string) =>
      `<h${level} id="${slugifyHeading(inner.replace(/<[^>]+>/g, ''))}">${inner}</h${level}>`,
  )
}

/** Plain text, for excerpts and for the text an answer engine reads. */
export function markdownToText(markdown: string, limit = 0): string {
  const text = (markdown ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_`>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!limit || text.length <= limit) return text
  const cut = text.slice(0, limit - 1)
  const space = cut.lastIndexOf(' ')
  return `${(space > limit * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,.;:—-]+$/, '')}…`
}

/** `## ` headings, for a post's table of contents. */
export function extractHeadings(markdown: string): Array<{ id: string; text: string }> {
  return [...(markdown ?? '').matchAll(/^##\s+(.+)$/gm)].map((match) => {
    const text = match[1].trim()
    return { id: slugifyHeading(text), text }
  })
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
