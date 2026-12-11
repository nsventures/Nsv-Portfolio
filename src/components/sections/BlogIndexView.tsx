import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { BlogHeroMedia } from '../ui/BlogHeroMedia'
import { blogPostPath, blogTopicPath } from '../../lib/blog/paths'
import type { BlogPost, BlogTopicRef } from '../../types/blog'

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function Meta({ post, className = '' }: { post: BlogPost; className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] ${className}`}>
      {post.published_at && (
        <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
      )}
      <span aria-hidden>·</span>
      <span>{post.reading_minutes} min read</span>
    </p>
  )
}

/**
 * The newest piece, given the room to act like a cover story.
 *
 * An index where every card is the same size tells a reader nothing about
 * where to start. This one does, and it gives the most recent writing the
 * best chance of being the thing that gets read.
 */
function FeaturedPost({ post }: { post: BlogPost }) {
  return (
    <article>
      <Link
        to={blogPostPath(post.locale, post.slug)}
        className="group grid overflow-hidden rounded-2xl border border-border bg-white transition-colors hover:border-cyan lg:grid-cols-2"
        data-cursor="pointer"
      >
        {post.hero_image_url ? (
          <img
            src={post.hero_image_url}
            alt={post.hero_image_alt ?? ''}
            className="aspect-[16/10] w-full object-cover lg:aspect-auto lg:h-full"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        ) : (
          <div
            aria-hidden
            className="aspect-[16/10] w-full bg-navy-deep bg-[radial-gradient(70%_80%_at_30%_10%,rgba(41,171,226,0.35),transparent_70%)] lg:aspect-auto lg:h-full"
          />
        )}

        <div className="flex flex-col justify-center p-6 sm:p-9">
          <p className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.14em] uppercase">
            <span className="text-cyan">Latest</span>
            {post.topic && (
              <>
                <span aria-hidden className="h-3 w-px bg-border" />
                <span className="text-slate-light">{post.topic.name}</span>
              </>
            )}
          </p>

          <h2 className="font-display mt-3 text-[1.6rem] leading-[1.15] font-bold tracking-tight text-balance text-navy group-hover:text-cyan sm:text-[2.1rem]">
            {post.title}
          </h2>

          {post.excerpt && (
            <p className="mt-3.5 line-clamp-4 text-[15.5px] leading-relaxed text-slate">
              {post.excerpt}
            </p>
          )}

          <Meta post={post} className="mt-5 text-slate-light" />
        </div>
      </Link>
    </article>
  )
}

function PostCard({ post }: { post: BlogPost }) {
  return (
    <li>
      <article className="h-full">
        <Link
          to={blogPostPath(post.locale, post.slug)}
          className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white transition-colors hover:border-cyan"
          data-cursor="pointer"
        >
          {post.hero_image_url ? (
            <img
              src={post.hero_image_url}
              alt={post.hero_image_alt ?? ''}
              className="aspect-[16/9] w-full object-cover"
              loading="lazy"
              decoding="async"
            />
          ) : (
            // Every card keeps the same shape whether or not a post has an
            // image. A grid where some cards have a picture and others start
            // with text reads as broken rather than varied.
            <div
              aria-hidden
              className="aspect-[16/9] w-full bg-navy-deep bg-[radial-gradient(70%_80%_at_30%_10%,rgba(41,171,226,0.3),transparent_70%)]"
            />
          )}

          <div className="flex flex-1 flex-col p-5 sm:p-6">
            {post.topic && (
              <span className="text-[11px] font-semibold tracking-[0.12em] text-cyan uppercase">
                {post.topic.name}
              </span>
            )}
            <h3 className="font-display mt-2 text-[1.15rem] leading-snug font-bold text-navy group-hover:text-cyan">
              {post.title}
            </h3>
            {post.excerpt && (
              <p className="mt-2.5 line-clamp-3 text-[14.5px] leading-relaxed text-slate">
                {post.excerpt}
              </p>
            )}
            <Meta post={post} className="mt-auto pt-5 text-slate-light" />
          </div>
        </Link>
      </article>
    </li>
  )
}

/**
 * The blog index, and the topic archives — the same page with a filter
 * applied.
 *
 * Laid out the way the article page is, and for the same two audiences. A
 * reader gets a cover story and a grid under it. A crawler gets the `Blog`
 * and `BlogPosting` graph the prerender emits, one `<article>` per post, and
 * real `<time>` elements.
 *
 * The featured slot is dropped on a filtered or searched view: "Latest" is
 * only meaningful across everything, and promoting one result of a search
 * implies a ranking that is not there.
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

  const scoped = useMemo(
    () => (activeTopic ? posts.filter((p) => p.topic?.slug === activeTopic.slug) : posts),
    [posts, activeTopic],
  )

  const term = query.trim().toLowerCase()
  const visible = useMemo(() => {
    if (!term) return scoped
    return scoped.filter((post) =>
      `${post.title} ${post.excerpt ?? ''} ${post.topic?.name ?? ''}`.toLowerCase().includes(term),
    )
  }, [scoped, term])

  const featured = !activeTopic && !term && visible.length > 2 ? visible[0] : null
  const rest = featured ? visible.slice(1) : visible

  // Only topics that have something behind them: a filter that leads to an
  // empty grid is worse than no filter.
  const withPosts = useMemo(() => {
    const live = new Set(posts.map((post) => post.topic?.slug).filter(Boolean))
    return topics.filter((topic) => live.has(topic.slug))
  }, [posts, topics])

  return (
    <>
      <header className="relative isolate flex min-h-[26rem] items-center overflow-hidden bg-navy-deep px-5 pt-36 pb-20 text-center sm:min-h-[32rem] sm:px-8 sm:pt-40 sm:pb-24 lg:px-12">
        {/* Our own aerial footage rather than a post's artwork: the index
            is about the writing as a whole, and the newest post's image
            said more about that post than about the section. */}
        <BlogHeroMedia
          poster={`${import.meta.env.BASE_URL}blog-hero-poster.webp`}
          src={`${import.meta.env.BASE_URL}blog-hero.mp4`}
        />
        {/* Dark enough to hold white type, graded rather than a flat navy
            wash — the wash tinted the whole frame blue and buried the
            footage it was supposed to be sitting on. */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-deep/80 via-navy-deep/45 to-navy-deep/85"
        />


        <div className="relative mx-auto max-w-[60rem]">
          <h1 className="font-display text-[2.6rem] leading-[1.05] font-bold tracking-tight text-balance text-white drop-shadow-[0_2px_18px_rgba(1,22,39,0.5)] sm:text-[4rem] lg:text-[4.75rem]">
            {activeTopic ? activeTopic.name : 'Real estate, told well'}
          </h1>
          <p className="mx-auto mt-6 max-w-[54ch] text-base leading-relaxed text-[#cfe3f2] drop-shadow-[0_1px_10px_rgba(1,22,39,0.45)] sm:text-lg">
            {activeTopic
              ? `Everything we have written about ${activeTopic.name.toLowerCase()}.`
              : 'What we learn shooting projects across India on film, virtual reality, and the technology that carries them.'}
          </p>
        </div>
      </header>

      <div className="bg-off-white px-5 py-12 sm:px-8 sm:py-14 lg:px-12">
        <div className="mx-auto max-w-[72rem]">
          {/* Two groups, not one wrapping row. With the search inside the
              row and pushed over by ml-auto, adding a topic eventually
              wrapped it onto a line of its own where it sat right-aligned
              against nothing. */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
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

            </div>

            <input
              type="search"
              className="w-full shrink-0 rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none transition-colors placeholder:text-slate-light focus:border-cyan sm:w-60"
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
            <>
              {featured && (
                <div className="mt-8">
                  <FeaturedPost post={featured} />
                </div>
              )}

              {rest.length > 0 && (
                <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </>
  )
}
