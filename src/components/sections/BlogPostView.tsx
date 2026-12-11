import { useMemo } from 'react'
import { Link } from 'react-router-dom'

import { relatedPosts } from '../../lib/blog/api'
import { extractHeadings, renderMarkdown } from '../../lib/blog/markdown'
import { BLOG_ROOT, blogPostPath, blogTopicPath } from '../../lib/blog/paths'
import type { BlogPost } from '../../types/blog'

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/**
 * A single article.
 *
 * Two audiences, one layout. A reader gets a wide measure, a contents rail
 * that tracks the piece, and a header that leads with the article's own
 * image. An answer engine gets the same thing as structure: `<article>` with
 * a real `<header>`, headings that carry stable ids, a takeaways block at
 * `#key-takeaways` that the post's `speakable` schema points at, and the FAQ
 * as a `<dl>` behind FAQPage markup. Those are the parts that get lifted and
 * quoted, so they are marked up rather than merely styled.
 *
 * Posts here are written by an AI and the SEO is tuned by one. That argues
 * for the page being predictable rather than clever: every piece of
 * furniture appears in the same place whether or not the post supplies it,
 * and anything missing degrades to a sensible default instead of a gap.
 */
export function BlogPostView({ post, all }: { post: BlogPost; all: BlogPost[] }) {
  const html = useMemo(() => renderMarkdown(post.body_md), [post.body_md])
  const headings = useMemo(() => extractHeadings(post.body_md), [post.body_md])
  const related = useMemo(() => relatedPosts(all, post), [all, post])

  const hasHero = Boolean(post.hero_image_url)
  const updated =
    post.updated_at && post.updated_at.slice(0, 10) !== post.published_at?.slice(0, 10)
      ? post.updated_at
      : null

  return (
    <article className="bg-white">
      {/*
        The header carries the article's own image behind the title rather
        than a flat navy panel with the image dropped underneath it. Where a
        post has no image the brand skyline stands in, so the page never
        opens on an empty colour field.
      */}
      <header className="relative isolate overflow-hidden bg-navy-deep px-5 pt-32 pb-14 sm:px-8 sm:pt-36 sm:pb-20 lg:px-12">
        {hasHero ? (
          <>
            <img
              src={post.hero_image_url ?? ''}
              alt=""
              aria-hidden
              className="absolute inset-0 -z-10 h-full w-full object-cover"
              fetchPriority="high"
              decoding="async"
            />
            {/* Weighted to the left, where the type sits, so the image is
                still legible on the right instead of being flattened under
                an even wash. The second layer only guards the very bottom
                edge, where the body section meets it. */}
            <div
              aria-hidden
              className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-deep/95 via-navy-deep/80 to-navy-deep/45"
            />
            <div
              aria-hidden
              className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-deep/70 via-transparent to-navy-deep/80"
            />
          </>
        ) : (
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-[radial-gradient(60rem_22rem_at_18%_-10%,rgba(41,171,226,0.28),transparent_70%)]"
          />
        )}

        <div className="mx-auto max-w-[72rem]">
          <nav aria-label="Breadcrumb" className="text-[12px] text-white/55">
            <Link to={BLOG_ROOT} className="hover:text-cyan">
              Blogs
            </Link>
            {post.topic && (
              <>
                <span className="px-1.5">/</span>
                <Link to={blogTopicPath(post.topic.slug)} className="hover:text-cyan">
                  {post.topic.name}
                </Link>
              </>
            )}
          </nav>

          <h1 className="font-display mt-5 max-w-[20ch] text-[2.1rem] leading-[1.08] font-bold tracking-tight text-balance text-white sm:text-[3rem] lg:text-[3.4rem]">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="mt-5 max-w-[62ch] text-base leading-relaxed text-[#c3dcee] sm:text-lg">
              {post.excerpt}
            </p>
          )}

          <p className="mt-7 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-white/50">
            {post.author && <span className="font-medium text-white/80">{post.author.name}</span>}
            {post.author && <span aria-hidden>·</span>}
            <time dateTime={post.published_at ?? undefined}>
              {post.published_at ? formatDate(post.published_at) : null}
            </time>
            {updated && (
              <>
                <span aria-hidden>·</span>
                {/* Freshness is a ranking and a trust signal, so it is stated
                    rather than left in the markup for crawlers only. */}
                <span>
                  Updated <time dateTime={updated}>{formatDate(updated)}</time>
                </span>
              </>
            )}
            <span aria-hidden>·</span>
            <span>{post.reading_minutes} min read</span>
          </p>
        </div>
      </header>

      {/*
        Two columns from lg: the contents rail sticks beside the piece instead
        of sitting above it, which is what lets the body run wider without the
        reader losing their place.
      */}
      <div className="mx-auto grid max-w-[72rem] gap-x-14 px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,1fr)_16rem] lg:px-12">
        <div className="min-w-0">
          {post.key_takeaways.length > 0 && (
            <aside
              id="key-takeaways"
              className="mb-12 rounded-2xl border border-cyan/25 bg-cyan/[0.06] p-6 sm:p-7"
            >
              <h2 className="text-[11px] font-semibold tracking-[0.14em] text-cyan uppercase">
                Key takeaways
              </h2>
              <ul className="mt-4 space-y-2.5">
                {post.key_takeaways.map((line) => (
                  <li key={line} className="flex gap-3 text-[15.5px] leading-relaxed text-navy">
                    <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan" />
                    {line}
                  </li>
                ))}
              </ul>
            </aside>
          )}

          {/* Sanitised in renderMarkdown — see the note there on why that is
              not optional even though posts are written by admins. */}
          <div className="blog-body blog-body--wide" dangerouslySetInnerHTML={{ __html: html }} />

          {post.faq.length > 0 && (
            <section className="mt-16 border-t border-border pt-10">
              <h2 className="font-display text-2xl font-bold text-navy">
                Frequently asked questions
              </h2>
              <dl className="mt-6 space-y-4">
                {post.faq.map((pair) => (
                  <div key={pair.q} className="rounded-2xl border border-border bg-off-white/60 p-5 sm:p-6">
                    <dt className="font-display font-bold text-navy">{pair.q}</dt>
                    <dd className="mt-2.5 text-[15.5px] leading-relaxed text-slate">{pair.a}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {related.length > 0 && (
            <section className="mt-16 border-t border-border pt-10">
              <h2 className="font-display text-2xl font-bold text-navy">Keep reading</h2>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {related.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={blogPostPath(item.locale, item.slug)}
                      className="group flex h-full flex-col rounded-2xl border border-border p-5 transition-colors hover:border-cyan"
                      data-cursor="pointer"
                    >
                      {item.topic && (
                        <span className="text-[11px] font-semibold tracking-[0.12em] text-cyan uppercase">
                          {item.topic.name}
                        </span>
                      )}
                      <p className="font-display mt-1.5 font-bold text-navy group-hover:text-cyan">
                        {item.title}
                      </p>
                      {item.excerpt && (
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate">
                          {item.excerpt}
                        </p>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {headings.length > 1 && (
          <aside className="order-first mb-10 lg:order-none lg:mb-0">
            <nav
              aria-label="On this page"
              className="lg:sticky lg:top-28 lg:max-h-[calc(100svh-9rem)] lg:overflow-y-auto"
            >
              <p className="text-[11px] font-semibold tracking-[0.14em] text-slate uppercase">
                On this page
              </p>
              <ul className="mt-3 space-y-2 border-l border-border pl-4">
                {headings.map((heading) => (
                  <li key={heading.id}>
                    <a
                      href={`#${heading.id}`}
                      className="block text-[13.5px] leading-snug text-slate transition-colors hover:text-cyan"
                    >
                      {heading.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        )}
      </div>
    </article>
  )
}
