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
 * The key takeaways block is not decoration: it carries `id="key-takeaways"`,
 * which the post's `speakable` schema points at, and it is the part an answer
 * engine lifts when it quotes the piece.
 */
export function BlogPostView({ post, all }: { post: BlogPost; all: BlogPost[] }) {
  const html = useMemo(() => renderMarkdown(post.body_md), [post.body_md])
  const headings = useMemo(() => extractHeadings(post.body_md), [post.body_md])
  const related = useMemo(() => relatedPosts(all, post), [all, post])

  return (
    <article className="bg-white">
      <header className="bg-navy-deep px-5 pt-32 pb-16 sm:px-8 sm:pt-36 lg:px-12">
        <div className="mx-auto max-w-3xl">
          <nav aria-label="Breadcrumb" className="text-[12px] text-white/50">
            <Link to={BLOG_ROOT} className="hover:text-cyan">Insights</Link>
            {post.topic && (
              <>
                <span className="px-1.5">/</span>
                <Link to={blogTopicPath(post.topic.slug)} className="hover:text-cyan">
                  {post.topic.name}
                </Link>
              </>
            )}
          </nav>

          <h1 className="font-display mt-4 text-[2rem] leading-[1.1] font-bold tracking-tight text-balance text-white sm:text-[2.75rem]">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-[#a8c6de]">
              {post.excerpt}
            </p>
          )}

          <p className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-white/45">
            {post.author && <span className="text-white/70">{post.author.name}</span>}
            {post.author && <span aria-hidden>·</span>}
            <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
            <span aria-hidden>·</span>
            <span>{post.reading_minutes} min read</span>
          </p>
        </div>
      </header>

      {post.hero_image_url && (
        <div className="mx-auto -mt-10 max-w-4xl px-5 sm:px-8">
          <img
            src={post.hero_image_url}
            alt={post.hero_image_alt ?? ''}
            className="w-full rounded-xl shadow-[0_18px_50px_-24px_rgba(0,45,84,0.5)]"
            loading="eager"
            decoding="async"
          />
        </div>
      )}

      <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
        {post.key_takeaways.length > 0 && (
          <aside
            id="key-takeaways"
            className="mb-10 rounded-xl border border-cyan/25 bg-cyan/5 p-5"
          >
            <h2 className="text-[11px] font-semibold tracking-[0.14em] text-cyan uppercase">
              Key takeaways
            </h2>
            <ul className="mt-3 space-y-2">
              {post.key_takeaways.map((line) => (
                <li key={line} className="flex gap-2.5 text-[15px] leading-relaxed text-navy">
                  <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan" />
                  {line}
                </li>
              ))}
            </ul>
          </aside>
        )}

        {headings.length > 2 && (
          <nav aria-label="On this page" className="mb-10 border-l-2 border-border pl-4">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-slate uppercase">
              On this page
            </p>
            <ul className="mt-2 space-y-1">
              {headings.map((heading) => (
                <li key={heading.id}>
                  <a href={`#${heading.id}`} className="text-sm text-slate hover:text-cyan">
                    {heading.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {/* Sanitised in renderMarkdown — see the note there on why that is not
            optional even though posts are written by admins. */}
        <div className="blog-body" dangerouslySetInnerHTML={{ __html: html }} />

        {post.faq.length > 0 && (
          <section className="mt-14">
            <h2 className="font-display text-xl font-bold text-navy">
              Frequently asked questions
            </h2>
            <dl className="mt-5 space-y-5">
              {post.faq.map((pair) => (
                <div key={pair.q} className="rounded-xl border border-border p-5">
                  <dt className="font-semibold text-navy">{pair.q}</dt>
                  <dd className="mt-2 text-[15px] leading-relaxed text-slate">{pair.a}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {related.length > 0 && (
          <section className="mt-14 border-t border-border pt-10">
            <h2 className="text-[11px] font-semibold tracking-[0.14em] text-cyan uppercase">
              Keep reading
            </h2>
            <ul className="mt-4 space-y-3">
              {related.map((item) => (
                <li key={item.id}>
                  <Link
                    to={blogPostPath(item.locale, item.slug)}
                    className="group block rounded-xl border border-border p-4 transition-colors hover:border-cyan"
                    data-cursor="pointer"
                  >
                    <p className="font-semibold text-navy group-hover:text-cyan">{item.title}</p>
                    {item.excerpt && (
                      <p className="mt-1 line-clamp-2 text-sm text-slate">{item.excerpt}</p>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  )
}
