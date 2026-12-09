import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { blogPostPath, blogTopicPath } from '../../lib/blog/paths'
import type { BlogPost, BlogTopicRef } from '../../types/blog'

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function PostCard({ post }: { post: BlogPost }) {
  return (
    <li>
      <Link
        to={blogPostPath(post.locale, post.slug)}
        className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-white transition-colors hover:border-cyan"
        data-cursor="pointer"
      >
        {post.hero_image_url && (
          <img
            src={post.hero_image_url}
            alt={post.hero_image_alt ?? ''}
            className="aspect-[16/9] w-full object-cover"
            loading="lazy"
            decoding="async"
          />
        )}
        <div className="flex flex-1 flex-col p-5">
          {post.topic && (
            <span className="text-[11px] font-semibold tracking-[0.12em] text-cyan uppercase">
              {post.topic.name}
            </span>
          )}
          <h3 className="font-display mt-2 text-lg leading-snug font-bold text-navy group-hover:text-cyan">
            {post.title}
          </h3>
          {post.excerpt && (
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate">{post.excerpt}</p>
          )}
          <p className="mt-4 flex items-center gap-2 text-[12px] text-slate-light">
            <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
            <span aria-hidden>·</span>
            <span>{post.reading_minutes} min</span>
          </p>
        </div>
      </Link>
    </li>
  )
}

/**
 * The blog index, and the topic archives — the same grid with a different
 * heading, because they are the same page with a filter applied.
 */
export function BlogIndexView({
  posts,
  topics,
  activeTopic,
}: {
  posts: BlogPost[]
  topics: BlogTopicRef[]
  activeTopic?: BlogTopicRef | null
}) {
  const [query, setQuery] = useState('')

  const visible = useMemo(() => {
    const scoped = activeTopic
      ? posts.filter((post) => post.topic?.slug === activeTopic.slug)
      : posts
    const term = query.trim().toLowerCase()
    if (!term) return scoped
    return scoped.filter((post) =>
      `${post.title} ${post.excerpt ?? ''} ${post.topic?.name ?? ''}`.toLowerCase().includes(term),
    )
  }, [posts, activeTopic, query])

  // Only topics that have something behind them: a filter that leads to an
  // empty grid is worse than no filter.
  const withPosts = useMemo(() => {
    const live = new Set(posts.map((post) => post.topic?.slug).filter(Boolean))
    return topics.filter((topic) => live.has(topic.slug))
  }, [posts, topics])

  return (
    <>
      <header className="bg-navy-deep px-5 pt-32 pb-20 text-center sm:px-8 sm:pt-36 lg:px-12">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[26rem] bg-[radial-gradient(75%_60%_at_50%_0%,rgba(41,171,226,0.2),transparent_70%)]"
        />
        <div className="relative mx-auto max-w-[52rem]">
          <h1 className="font-display text-[2rem] leading-[1.08] font-bold tracking-tight text-balance text-white sm:text-5xl">
            {activeTopic ? activeTopic.name : 'Real estate, told well'}
          </h1>
          <p className="mx-auto mt-5 max-w-[58ch] text-[15px] leading-relaxed text-[#a8c6de] sm:text-base">
            {activeTopic
              ? `Everything we have written about ${activeTopic.name.toLowerCase()}.`
              : 'What we learn shooting projects across India — on film, virtual reality, and the technology that carries them.'}
          </p>
        </div>
      </header>

      <div className="bg-off-white px-5 py-12 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1180px]">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/blogs"
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                activeTopic
                  ? 'border-border bg-white text-slate hover:border-cyan hover:text-cyan'
                  : 'border-cyan bg-cyan text-white'
              }`}
              data-cursor="pointer"
            >
              All
            </Link>
            {withPosts.map((topic) => (
              <Link
                key={topic.id}
                to={blogTopicPath(topic.slug)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                  activeTopic?.slug === topic.slug
                    ? 'border-cyan bg-cyan text-white'
                    : 'border-border bg-white text-slate hover:border-cyan hover:text-cyan'
                }`}
                data-cursor="pointer"
              >
                {topic.name}
              </Link>
            ))}

            <input
              className="ml-auto w-full max-w-xs rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none transition-colors placeholder:text-slate-light focus:border-cyan"
              placeholder="Search articles…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search articles"
            />
          </div>

          {visible.length === 0 ? (
            <p className="py-20 text-center text-sm text-slate">
              {posts.length === 0
                ? 'The first articles are on their way.'
                : 'Nothing matches that search.'}
            </p>
          ) : (
            <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  )
}
