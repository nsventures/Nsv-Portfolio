import type { BlogData, BlogPost, BlogTopicRef } from '../../types/blog'

/**
 * Blog content handed to the browser by the prerender.
 *
 * The build injects two things into each blog page: a light index (every
 * post's title, excerpt and topic — no bodies) so the listing and the related
 * links render instantly, and the *full* post for that particular route so an
 * article needs no fetch at all on first paint.
 *
 * Bodies are deliberately left out of the index. With a few dozen posts that
 * would be hundreds of kilobytes of Markdown on every page of the site, to
 * render three-line cards.
 */
export interface BlogBootstrap {
  /** Bodies stripped. */
  index: BlogData
  /** The post this page is about, complete. */
  post?: BlogPost
}

declare global {
  interface Window {
    __NSV_BLOG__?: BlogBootstrap
  }
}

export function readBootstrap(): BlogBootstrap | null {
  if (typeof window === 'undefined') return null
  return window.__NSV_BLOG__ ?? null
}

/** The index shape the build injects — same posts, no `body_md`. */
export function stripBodies(data: BlogData): BlogData {
  return {
    ...data,
    posts: data.posts.map((post) => ({ ...post, body_md: '' })),
  }
}

export function findTopic(topics: BlogTopicRef[], slug: string): BlogTopicRef | null {
  return topics.find((topic) => topic.slug === slug) ?? null
}
