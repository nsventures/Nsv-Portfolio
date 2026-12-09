import type { BlogData, BlogPost, BlogRedirect, BlogTopicRef } from '../../types/blog'

/**
 * Blog reads.
 *
 * Deliberately plain `fetch` against PostgREST rather than the Supabase client:
 * this module is imported by `scripts/seo-build.mjs` through Vite's SSR
 * pipeline, and dragging the whole auth-aware client into a build script buys
 * nothing. RLS does the filtering either way — a draft or a future-dated post
 * is unreachable with the anon key regardless of what is asked for.
 */

const POST_SELECT = [
  'id', 'slug', 'locale', 'translation_group', 'title', 'excerpt', 'body_md',
  'hero_image_url', 'hero_image_alt', 'reading_minutes', 'key_takeaways', 'faq',
  'seo_title', 'seo_description', 'canonical_url', 'og_image_url', 'noindex',
  'published_at', 'updated_at',
  'topic:blog_topics(id,slug,name,group_name)',
  'author:blog_authors(id,slug,name,role,avatar_url,links)',
].join(',')

interface Creds {
  url: string
  key: string
}

function creds(): Creds | null {
  const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, '')
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
  return url && key ? { url, key } : null
}

async function rest<T>(path: string): Promise<T> {
  const config = creds()
  if (!config) throw new Error('Supabase is not configured')
  const response = await fetch(`${config.url}/rest/v1/${path}`, {
    headers: { apikey: config.key, Authorization: `Bearer ${config.key}` },
  })
  if (!response.ok) {
    throw new Error(`${response.status} ${await response.text().catch(() => '')}`.trim())
  }
  return response.json() as Promise<T>
}

export async function fetchPosts(): Promise<BlogPost[]> {
  return rest<BlogPost[]>(
    `blog_posts?select=${encodeURIComponent(POST_SELECT)}&order=published_at.desc`,
  )
}

export async function fetchPost(locale: string, slug: string): Promise<BlogPost | null> {
  const rows = await rest<BlogPost[]>(
    `blog_posts?select=${encodeURIComponent(POST_SELECT)}` +
      `&locale=eq.${encodeURIComponent(locale)}&slug=eq.${encodeURIComponent(slug)}&limit=1`,
  )
  return rows[0] ?? null
}

export async function fetchTopics(): Promise<BlogTopicRef[]> {
  return rest<BlogTopicRef[]>('blog_topics?select=id,slug,name,group_name&order=sort_order.asc')
}

export async function fetchRedirects(): Promise<BlogRedirect[]> {
  return rest<BlogRedirect[]>('blog_redirects?select=from_path,to_path,permanent')
}

/**
 * Everything the prerender needs, in one go.
 *
 * Never throws: a blog that cannot be reached must not take the whole site
 * build down with it. An empty result means the blog section is simply absent
 * from this deploy, which is recoverable; a failed build is not.
 */
export async function fetchBlogData(): Promise<BlogData> {
  try {
    const [posts, topics, redirects] = await Promise.all([
      fetchPosts(),
      fetchTopics(),
      fetchRedirects(),
    ])
    return { posts, topics, redirects }
  } catch (error) {
    console.warn(
      `[blog] could not load content: ${error instanceof Error ? error.message : error}`,
    )
    return { posts: [], topics: [], redirects: [] }
  }
}

/** Posts under one topic, newest first. */
export function postsByTopic(posts: BlogPost[], topicSlug: string): BlogPost[] {
  return posts.filter((post) => post.topic?.slug === topicSlug)
}

/**
 * Up to `limit` posts related to `post` — same topic first, then the newest of
 * anything else. Every post ends up with somewhere to go, which is what keeps
 * a blog from being a pile of dead ends.
 */
export function relatedPosts(posts: BlogPost[], post: BlogPost, limit = 3): BlogPost[] {
  const others = posts.filter((candidate) => candidate.id !== post.id)
  const sameTopic = others.filter((candidate) => candidate.topic?.slug === post.topic?.slug)
  const rest = others.filter((candidate) => candidate.topic?.slug !== post.topic?.slug)
  return [...sameTopic, ...rest].slice(0, limit)
}
