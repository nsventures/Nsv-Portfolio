/** Mirrors the blog tables. Schema lives in the nsv-blog-bms repo. */

export interface BlogTopicRef {
  id: string
  slug: string
  name: string
  group_name: string
}

export interface BlogAuthorRef {
  id: string
  slug: string
  name: string
  role: string | null
  avatar_url: string | null
  links: Record<string, string> | null
}

export interface BlogFaq {
  q: string
  a: string
}

export interface BlogPost {
  id: string
  slug: string
  locale: string
  translation_group: string
  title: string
  excerpt: string | null
  body_md: string
  hero_image_url: string | null
  hero_image_alt: string | null
  reading_minutes: number
  key_takeaways: string[]
  faq: BlogFaq[]
  seo_title: string | null
  seo_description: string | null
  canonical_url: string | null
  og_image_url: string | null
  noindex: boolean
  published_at: string
  updated_at: string
  topic: BlogTopicRef | null
  author: BlogAuthorRef | null
}

export interface BlogRedirect {
  from_path: string
  to_path: string
  permanent: boolean
}

/** Everything the prerender needs, fetched once per build. */
export interface BlogData {
  posts: BlogPost[]
  topics: BlogTopicRef[]
  redirects: BlogRedirect[]
}
