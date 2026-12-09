import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

import { BlogIndexView } from './BlogIndexView'
import { BlogPostView } from './BlogPostView'
import { NotFound } from './NotFound'
import { fetchBlogData, fetchPost } from '../../lib/blog/api'
import { applyPageSeo } from '../../hooks/useSeo'
import { buildBlogPageSeo } from '../../lib/seo/blogPages'
import { blogPostPath, blogTopicPath } from '../../lib/blog/paths'
import { BLOG_ROOT, DEFAULT_LOCALE } from '../../lib/blog/paths'
import { findTopic, readBootstrap } from '../../lib/blog/runtime'
import type { BlogData, BlogPost } from '../../types/blog'

type View =
  | { kind: 'index' }
  | { kind: 'topic'; slug: string }
  | { kind: 'post'; slug: string }
  | { kind: 'missing' }

function parse(pathname: string): View {
  const clean = pathname.replace(/\/+$/, '') || BLOG_ROOT
  if (clean === BLOG_ROOT) return { kind: 'index' }
  const segments = clean.slice(BLOG_ROOT.length + 1).split('/').filter(Boolean)
  if (segments[0] === 'topic' && segments.length === 2) {
    return { kind: 'topic', slug: decodeURIComponent(segments[1]) }
  }
  if (segments.length === 1) return { kind: 'post', slug: decodeURIComponent(segments[0]) }
  return { kind: 'missing' }
}

/**
 * The blog, client side.
 *
 * What a crawler reads is the prerendered HTML, not this — these components
 * exist so a visitor moving between articles does not reload the page. First
 * paint comes from the bootstrap the build injected, so there is no spinner
 * on arrival; only a client-side move to an article the bootstrap does not
 * carry needs a fetch.
 */
export function BlogApp() {
  const { pathname } = useLocation()
  const view = parse(pathname)

  const bootstrap = readBootstrap()
  const [data, setData] = useState<BlogData | null>(bootstrap?.index ?? null)
  const [post, setPost] = useState<BlogPost | null>(bootstrap?.post ?? null)
  // Whether the fetch for the current post has settled, successfully or not.
  // Without it a missing article would render the 404 while still loading.
  const [resolved, setResolved] = useState<string | null>(bootstrap?.post?.slug ?? null)

  useEffect(() => {
    if (data) return
    let live = true
    fetchBlogData().then((result) => {
      if (live) setData(result)
    })
    return () => {
      live = false
    }
  }, [data])

  // A post reached by client-side navigation is not in the bootstrap, and the
  // index deliberately carries no bodies — so fetch just that one.
  useEffect(() => {
    if (view.kind !== 'post') return
    if (post?.slug === view.slug && post.body_md) return
    const slug = view.slug
    let live = true
    fetchPost(DEFAULT_LOCALE, slug)
      .then((result) => live && setPost(result))
      .catch(() => live && setPost(null))
      .finally(() => live && setResolved(slug))
    return () => {
      live = false
    }
    // `post` is what this effect sets; depending on it would re-run forever.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view.kind, 'slug' in view ? view.slug : null])

  // Derived rather than stored, so nothing has to call setState inside an
  // effect just to say "still working".
  const loadingIndex = !data
  const loadingPost =
    view.kind === 'post' && resolved !== view.slug && !(post?.slug === view.slug && post.body_md)

  // Keeps title, canonical and schema right as a visitor moves between
  // articles. On first paint the prerendered head is already correct, so this
  // only ever has work to do after a client-side navigation.
  useEffect(() => {
    if (!data) return
    const posts = post?.body_md
      ? [post, ...data.posts.filter((item) => item.id !== post.id)]
      : data.posts
    const context = { blog: { ...data, posts } }

    if (view.kind === 'post' && post) {
      applyPageSeo(
        buildBlogPageSeo(
          { path: blogPostPath(post.locale, post.slug), kind: 'blog-post', media: 'video', state: post.slug },
          context,
        ),
      )
    } else if (view.kind === 'topic') {
      applyPageSeo(
        buildBlogPageSeo(
          { path: blogTopicPath(view.slug), kind: 'blog-topic', media: 'video', state: view.slug },
          context,
        ),
      )
    } else if (view.kind === 'index') {
      applyPageSeo(
        buildBlogPageSeo({ path: BLOG_ROOT, kind: 'blog-index', media: 'video', state: null }, context),
      )
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, post, view.kind, 'slug' in view ? view.slug : null])

  if (view.kind === 'missing') return <NotFound />

  if (loadingIndex) return <div className="min-h-svh bg-navy-deep" aria-hidden />

  const posts = data?.posts ?? []
  const topics = data?.topics ?? []

  if (view.kind === 'post') {
    if (loadingPost) return <div className="min-h-svh bg-navy-deep" aria-hidden />
    if (!post || post.slug !== view.slug) return <NotFound />
    return <BlogPostView post={post} all={posts} />
  }

  const activeTopic = view.kind === 'topic' ? findTopic(topics, view.slug) : null
  if (view.kind === 'topic' && !activeTopic) return <NotFound />

  return <BlogIndexView posts={posts} topics={topics} activeTopic={activeTopic} />
}
