/**
 * Head and structured data for the blog routes.
 *
 * Separate from pages.ts only because that file is already the portfolio's
 * own routes; the two share the organization and website entities by `@id`,
 * so a search engine sees one site rather than a site with a blog bolted on.
 */
import { SITE, SITE_URL, absoluteUrl } from '../../data/site'
import type { BlogPost, BlogTopicRef } from '../../types/blog'
import { markdownToText, renderMarkdown } from '../blog/markdown'
import { BLOG_ROOT, blogPostPath, blogTopicPath } from '../blog/paths'
import {
  ORG_ID,
  WEBSITE_ID,
  breadcrumbList,
  clamp,
  organization,
  website,
  type PageSeo,
  type SeoContext,
  type SeoRoute,
} from './pages'

const BLOG_NAME = 'Insights'
const BLOG_ID = `${SITE_URL}${BLOG_ROOT}#blog`

const crumbHome = { name: 'Home', item: `${SITE_URL}/` }
const crumbBlog = { name: BLOG_NAME, item: absoluteUrl(BLOG_ROOT) }

/** Links the prerendered shell exposes so no blog page is an orphan. */
function blogShellLinks(context: SeoContext, exclude?: string) {
  const posts = context.blog?.posts ?? []
  const topics = context.blog?.topics ?? []
  return [
    { label: 'All articles', href: BLOG_ROOT },
    ...topics.map((topic) => ({
      label: topic.name,
      href: blogTopicPath(topic.slug),
    })),
    ...posts
      .filter((post) => blogPostPath(post.locale, post.slug) !== exclude)
      .slice(0, 24)
      .map((post) => ({
        label: post.title,
        href: blogPostPath(post.locale, post.slug),
      })),
  ]
}

function postDescription(post: BlogPost): string {
  return clamp(post.seo_description || post.excerpt || markdownToText(post.body_md, 200))
}

function postImage(post: BlogPost): string {
  return post.og_image_url || post.hero_image_url || SITE.ogImage
}

/**
 * A post's author as a schema entity.
 *
 * `@id` is on the site so repeated authors resolve to one person across every
 * article, rather than a fresh anonymous Person on each.
 */
function authorEntity(post: BlogPost): Record<string, unknown> {
  if (!post.author) return { '@id': ORG_ID }
  const sameAs = Object.values(post.author.links ?? {}).filter(Boolean)
  return {
    '@type': 'Person',
    '@id': `${SITE_URL}/#author-${post.author.slug}`,
    name: post.author.name,
    ...(post.author.role ? { jobTitle: post.author.role } : {}),
    ...(post.author.avatar_url ? { image: post.author.avatar_url } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    worksFor: { '@id': ORG_ID },
  }
}

function faqEntity(url: string, post: BlogPost) {
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    mainEntity: post.faq.map((pair) => ({
      '@type': 'Question',
      name: pair.q,
      acceptedAnswer: { '@type': 'Answer', text: pair.a },
    })),
  }
}

/* ------------------------------------------------------------------ routes */

export function blogRoutes(context: SeoContext): SeoRoute[] {
  const posts = context.blog?.posts ?? []
  const topics = context.blog?.topics ?? []

  const routes: SeoRoute[] = [
    { path: BLOG_ROOT, kind: 'blog-index', media: 'video', state: null },
  ]

  // Only topics that have something to show. An empty topic archive is a
  // thin page, and the footer link for it still points at the portfolio.
  const withPosts = new Set(posts.map((post) => post.topic?.slug).filter(Boolean))
  for (const topic of topics) {
    if (!withPosts.has(topic.slug)) continue
    routes.push({
      path: blogTopicPath(topic.slug),
      kind: 'blog-topic',
      media: 'video',
      state: topic.slug,
    })
  }

  for (const post of posts) {
    routes.push({
      path: blogPostPath(post.locale, post.slug),
      kind: 'blog-post',
      media: 'video',
      state: post.slug,
    })
  }

  return routes
}

/* ------------------------------------------------------------------ builder */

export function buildBlogPageSeo(route: SeoRoute, context: SeoContext): PageSeo {
  const posts = context.blog?.posts ?? []
  const topics = context.blog?.topics ?? []

  if (route.kind === 'blog-index') return indexSeo(posts, context)
  if (route.kind === 'blog-topic') {
    const topic = topics.find((item) => item.slug === route.state)
    return topicSeo(topic, posts, context)
  }
  return postSeo(route, posts, context)
}

function indexSeo(posts: BlogPost[], context: SeoContext): PageSeo {
  const url = absoluteUrl(BLOG_ROOT)
  const title = `Real Estate Marketing Insights | ${SITE.name}`
  const description = clamp(
    'What we learn producing films, drone work and 360° virtual tours for property developers across India — written for the people selling the project.',
  )

  return {
    path: BLOG_ROOT,
    canonical: url,
    title,
    description,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1',
    h1: 'Real estate, told well',
    heading: BLOG_NAME,
    intro:
      'Field notes from producing real estate content across India — what works on a launch, what a buyer actually watches, and what the technology is genuinely good for.',
    breadcrumbs: [crumbHome, crumbBlog],
    graph: [
      organization(),
      website(),
      {
        '@type': 'Blog',
        '@id': BLOG_ID,
        url,
        name: `${SITE.name} ${BLOG_NAME}`,
        description,
        inLanguage: SITE.lang,
        publisher: { '@id': ORG_ID },
        isPartOf: { '@id': WEBSITE_ID },
        blogPost: posts.slice(0, 20).map((post) => ({
          '@type': 'BlogPosting',
          '@id': `${absoluteUrl(blogPostPath(post.locale, post.slug))}#article`,
          headline: post.title,
          url: absoluteUrl(blogPostPath(post.locale, post.slug)),
          datePublished: post.published_at,
          author: authorEntity(post),
        })),
      },
      breadcrumbList(url, [crumbHome, crumbBlog]),
    ],
    shell: {
      itemsHeading: 'Articles',
      links: blogShellLinks(context, BLOG_ROOT),
      items: posts.slice(0, 30).map((post) => ({
        name: post.title,
        detail: post.excerpt ?? markdownToText(post.body_md, 160),
      })),
      includeFaq: false,
    },
  }
}

function topicSeo(
  topic: BlogTopicRef | undefined,
  allPosts: BlogPost[],
  context: SeoContext,
): PageSeo {
  const slug = topic?.slug ?? ''
  const path = blogTopicPath(slug)
  const url = absoluteUrl(path)
  const posts = allPosts.filter((post) => post.topic?.slug === slug)
  const name = topic?.name ?? slug

  const title = `${name} | ${SITE.name}`
  const description = clamp(
    `${posts.length} article${posts.length === 1 ? '' : 's'} on ${name.toLowerCase()} from the team producing it for developers across India.`,
  )
  const crumbs = [crumbHome, crumbBlog, { name, item: url }]

  return {
    path,
    canonical: url,
    title,
    description,
    robots: posts.length
      ? 'index, follow, max-image-preview:large, max-snippet:-1'
      : 'noindex, follow',
    h1: name,
    heading: name,
    intro: `Everything we have written about ${name.toLowerCase()}.`,
    breadcrumbs: crumbs,
    graph: [
      organization(),
      website(),
      {
        '@type': 'CollectionPage',
        '@id': `${url}#webpage`,
        url,
        name: title,
        description,
        isPartOf: { '@id': BLOG_ID },
        inLanguage: SITE.lang,
        breadcrumb: { '@id': `${url}#breadcrumb` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: posts.length,
          itemListElement: posts.map((post, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            url: absoluteUrl(blogPostPath(post.locale, post.slug)),
            name: post.title,
          })),
        },
      },
      breadcrumbList(url, crumbs),
    ],
    shell: {
      itemsHeading: 'Articles',
      links: blogShellLinks(context, path),
      items: posts.map((post) => ({
        name: post.title,
        detail: post.excerpt ?? markdownToText(post.body_md, 160),
      })),
      includeFaq: false,
    },
  }
}

function postSeo(route: SeoRoute, posts: BlogPost[], context: SeoContext): PageSeo {
  const post = posts.find((item) => blogPostPath(item.locale, item.slug) === route.path)

  if (!post) {
    return {
      path: route.path,
      canonical: absoluteUrl(route.path),
      title: `Article not found | ${SITE.name}`,
      description: 'This article does not exist.',
      robots: 'noindex, follow',
      h1: 'Article not found',
      heading: 'Article not found',
      intro: 'The article you asked for is not here.',
      breadcrumbs: [crumbHome, crumbBlog],
      graph: [],
      shell: { links: blogShellLinks(context), items: [], includeFaq: false },
    }
  }

  const path = blogPostPath(post.locale, post.slug)
  const url = absoluteUrl(path)
  const title = clamp(post.seo_title || `${post.title} | ${SITE.name}`, 70)
  const description = postDescription(post)
  const topicName = post.topic?.name
  const crumbs = [
    crumbHome,
    crumbBlog,
    ...(post.topic ? [{ name: post.topic.name, item: absoluteUrl(blogTopicPath(post.topic.slug)) }] : []),
    { name: post.title, item: url },
  ]

  const bodyText = markdownToText(post.body_md)

  return {
    path,
    // A post may legitimately point at an earlier canonical when it is a
    // republication — otherwise it is its own.
    canonical: post.canonical_url || url,
    title,
    description,
    robots: post.noindex
      ? 'noindex, follow'
      : 'index, follow, max-image-preview:large, max-snippet:-1',
    h1: post.title,
    heading: post.title,
    intro: post.excerpt || markdownToText(post.body_md, 240),
    breadcrumbs: crumbs,
    graph: [
      organization(),
      website(),
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        isPartOf: { '@id': BLOG_ID },
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        url,
        headline: clamp(post.title, 110),
        description,
        image: postImage(post),
        datePublished: post.published_at,
        dateModified: post.updated_at || post.published_at,
        author: authorEntity(post),
        publisher: { '@id': ORG_ID },
        inLanguage: SITE.lang,
        wordCount: bodyText.split(/\s+/).filter(Boolean).length,
        timeRequired: `PT${post.reading_minutes}M`,
        ...(topicName ? { articleSection: topicName } : {}),
        ...(post.key_takeaways.length
          ? {
              abstract: post.key_takeaways.join(' '),
              // Points an answer engine at the lines meant to be quoted.
              speakable: {
                '@type': 'SpeakableSpecification',
                cssSelector: ['#key-takeaways'],
              },
            }
          : {}),
      },
      breadcrumbList(url, crumbs),
      ...(post.faq.length ? [faqEntity(url, post)] : []),
    ],
    shell: {
      // The article itself, sanitised. This is what a non-JS crawler reads.
      html: renderMarkdown(post.body_md),
      itemsHeading: post.key_takeaways.length ? 'Key takeaways' : 'Questions answered',
      links: blogShellLinks(context, path),
      items: [
        ...post.key_takeaways.map((line) => ({ name: line })),
        ...post.faq.map((pair) => ({ name: pair.q, detail: pair.a })),
      ],
      includeFaq: false,
    },
  }
}
