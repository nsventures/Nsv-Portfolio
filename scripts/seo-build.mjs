/**
 * Post-build SEO pass. Runs after `vite build`, over `dist/`.
 *
 * WHY THIS EXISTS
 * This site is a client-rendered SPA served through a catch-all rewrite, which
 * means two things that are fatal for the brief:
 *
 *   1. every URL answers with the same `<head>`, so `/vr/telangana` and `/`
 *      compete for the same title, description and canonical;
 *   2. every URL answers with an empty `<div id="root">`, so any crawler that
 *      does not execute JavaScript sees a blank page. Googlebot renders JS.
 *      GPTBot, ClaudeBot, PerplexityBot, Bingbot's AI pass, Applebot-Extended
 *      and friends largely do not — which is the entire AEO surface.
 *
 * So for each route this writes a real HTML file with that route's own head and
 * a crawlable content shell inside `#root`. React replaces the shell on mount,
 * so a visitor never sees it and it can never drift from the app: the shell is
 * generated from the same data the components render.
 *
 * Vercel checks the filesystem before applying `rewrites`, so `dist/vr/telangana
 * /index.html` is served for `/vr/telangana` and the rewrite only catches what
 * is left.
 *
 * Also writes: robots.txt, a sitemap index + page sitemap, and llms.txt.
 *
 * Env:
 *   VITE_SITE_URL          canonical origin (defaults to the production domain)
 *   VITE_SUPABASE_URL/_ANON_KEY   read to count real content per state
 *   SEO_SKIP_REMOTE=1      skip the Supabase pass (hub pages only)
 */
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build as viteBuild, loadEnv } from 'vite'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(SCRIPT_DIR, '..')
const DIST = join(ROOT, 'dist')
const SSR_OUT = join(ROOT, 'node_modules/.cache/nsv-seo')

const env = { ...loadEnv('production', ROOT, ''), ...process.env }

/**
 * The deploy's base path, with a leading and a trailing slash ('/india/').
 *
 * Vite rewrites the asset URLs in its own output; anything this script writes
 * into the prerendered head has to be prefixed by hand, or it resolves at the
 * domain root where WordPress answers.
 */
const BASE = (() => {
  const raw = (env.VITE_BASE_PATH ?? '').trim()
  return !raw || raw === '/' ? '/' : `/${raw.replace(/^\/+|\/+$/g, '')}/`
})()

/**
 * An in-app route path to a URL a crawler can follow.
 *
 * The shell links are the only internal links a non-JS crawler sees, and they
 * are written as app routes ('/', '/vr'). Under a subfolder deploy those
 * resolve at the domain root, which is a different site.
 */
function basedPath(href) {
  if (/^[a-z]+:/i.test(href) || href.startsWith('//')) return href
  return `${BASE}${href.replace(/^\/+/, '')}`
}

/* ----------------------------------------------------------------- helpers */

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

/** `</script>` inside a JSON blob would close the tag it sits in. */
const escapeJsonForScript = (value) =>
  JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e')

const escapeXml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

/* ----------------------------------------------- compile the TS seo modules */

async function loadSeoModule() {
  await rm(SSR_OUT, { recursive: true, force: true })
  await viteBuild({
    configFile: false,
    root: ROOT,
    envDir: ROOT,
    logLevel: 'error',
    build: {
      ssr: 'src/lib/seo/entry.ts',
      outDir: SSR_OUT,
      emptyOutDir: true,
      minify: false,
      target: 'node20',
      rollupOptions: { output: { entryFileNames: 'seo-entry.mjs', format: 'es' } },
    },
  })
  return import(pathToFileURL(join(SSR_OUT, 'seo-entry.mjs')).href)
}

/* ------------------------------------------------- real content from the db */

const MEDIA_TYPES = ['video', 'virtual-tour']

async function rpc(supabaseUrl, key, body) {
  const response = await fetch(`${supabaseUrl.replace(/\/+$/, '')}/rest/v1/rpc/get_portfolio_page`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      p_page: 1,
      p_page_size: 1,
      p_city: null,
      p_state: null,
      p_media_type: null,
      p_category: null,
      ...body,
    }),
  })
  if (!response.ok) throw new Error(`get_portfolio_page ${response.status}`)
  return response.json()
}

/** Runs `worker` over `items` with a small concurrency cap. */
async function mapLimit(items, limit, worker) {
  const results = []
  let cursor = 0
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (cursor < items.length) {
        const index = cursor++
        results[index] = await worker(items[index])
      }
    }),
  )
  return results
}

/**
 * Counts, top cities and a sample of project names per state per media type.
 *
 * Only states that actually have content end up here, which is what keeps the
 * sitemap from advertising 60-odd near-empty, near-identical pages.
 */
async function fetchSeoContext() {
  const supabaseUrl = env.VITE_SUPABASE_URL
  const key = env.VITE_SUPABASE_ANON_KEY

  if (env.SEO_SKIP_REMOTE === '1' || !supabaseUrl || !key) {
    console.log('[seo] skipping the content pass — hub pages only')
    return { stateFacts: {}, totals: {} }
  }

  const stateFacts = {}
  const totals = {}

  for (const media of MEDIA_TYPES) {
    const summary = await rpc(supabaseUrl, key, { p_media_type: media })
    totals[media] = summary.total ?? 0

    const counts = summary.stateCounts ?? {}
    const states = Object.keys(counts).filter((state) => (counts[state] ?? 0) > 0)
    stateFacts[media] = {}

    const perState = await mapLimit(states, 6, async (state) => {
      try {
        const page = await rpc(supabaseUrl, key, {
          p_media_type: media,
          p_state: state,
          p_page_size: 200,
        })

        // Cities come from the items, not from `cityCounts`. With a state
        // filter applied that field comes back as the whole dropdown with
        // every count zeroed, and `cityStates` only maps a subset — between
        // them they put "Shot in Goa, Pune, Kochi and Noida" on the Telangana
        // page. The items are the one state-scoped thing in the response.
        const items = page.items ?? []
        const cityFrequency = new Map()
        for (const item of items) {
          const city = item.city?.trim()
          if (city) cityFrequency.set(city, (cityFrequency.get(city) ?? 0) + 1)
        }

        return {
          state,
          cities: [...cityFrequency.entries()]
            .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
            .map(([city]) => city),
          projects: items.slice(0, 12).map((item) => ({
            name: item.projectName || item.name,
            city: item.city ?? null,
          })),
        }
      } catch (error) {
        console.warn(`[seo] ${media}/${state}: ${error.message}`)
        return { state, cities: [], projects: [] }
      }
    })

    for (const entry of perState) {
      stateFacts[media][entry.state] = {
        count: counts[entry.state],
        cities: entry.cities,
        projects: entry.projects,
      }
    }

    console.log(
      `[seo] ${media}: ${totals[media]} items across ${Object.keys(stateFacts[media]).length} states`,
    )
  }

  return { stateFacts, totals }
}

/* -------------------------------------------------------------- head + shell */

function headFor(page, seo, fontPreload) {
  const { SITE } = seo
  const lines = [
    `<title>${escapeHtml(page.title)}</title>`,
    `<meta name="description" content="${escapeHtml(page.description)}" />`,
    `<meta name="robots" content="${escapeHtml(page.robots)}" />`,
    `<link rel="canonical" href="${escapeHtml(page.canonical)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE.name)}" />`,
    `<meta property="og:locale" content="${SITE.locale}" />`,
    `<meta property="og:title" content="${escapeHtml(page.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(page.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(page.canonical)}" />`,
    `<meta property="og:image" content="${escapeHtml(SITE.ogImage)}" />`,
    `<meta property="og:image:width" content="${SITE.ogImageWidth}" />`,
    `<meta property="og:image:height" content="${SITE.ogImageHeight}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(`${SITE.name} \u2014 ${SITE.tagline}`)}" />`,
    `<meta name="twitter:card" content="${SITE.twitterCard}" />`,
    `<meta name="twitter:title" content="${escapeHtml(page.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(page.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(SITE.ogImage)}" />`,
  ]

  // The webfont is reached through the CSS, which is reached through the JS —
  // three hops before the first glyph. Preloading the Latin subset pulls it
  // onto the critical path and takes the swap out of the LCP measurement.
  if (fontPreload) {
    lines.unshift(
      `<link rel="preload" as="font" type="font/woff2" href="${escapeHtml(fontPreload)}" crossorigin />`,
    )
  }

  if (page.graph.length) {
    lines.push(
      `<script type="application/ld+json" id="nsv-jsonld">${escapeJsonForScript({
        '@context': 'https://schema.org',
        '@graph': page.graph,
      })}</script>`,
    )
  }

  return lines.join('\n    ')
}

/**
 * The crawlable body. React unmounts it the moment it hydrates, so this is
 * read only by clients that do not run JavaScript.
 *
 * It is a plain-language rendering of what the live page shows — the same H1,
 * the same questions and answers, the same offices, the same project names —
 * not a keyword block. Anything else would be cloaking, and would be read as
 * such.
 */
function shellFor(page, seo) {
  const { SITE, SEO_FAQS, SEO_OFFICES, SEO_CONTACT } = seo
  const parts = []

  parts.push(`<h1>${escapeHtml(page.h1)}</h1>`)
  parts.push(`<p id="seo-intro">${escapeHtml(page.intro)}</p>`)
  if (page.heading !== page.h1) parts.push(`<h2>${escapeHtml(page.heading)}</h2>`)

  if (page.breadcrumbs.length > 1) {
    parts.push(
      `<nav aria-label="Breadcrumb"><ol>${page.breadcrumbs
        .map((crumb) => `<li><a href="${escapeHtml(crumb.item)}">${escapeHtml(crumb.name)}</a></li>`)
        .join('')}</ol></nav>`,
    )
  }

  // Sanitised upstream by renderMarkdown — never pass unsanitised HTML here.
  if (page.shell.html) parts.push(page.shell.html)

  if (page.shell.items.length) {
    const heading =
      page.shell.itemsHeading ?? (page.kind === 'state' ? 'Work in this state' : 'What we produce')
    parts.push(`<h2>${escapeHtml(heading)}</h2><ul>${page.shell.items
      .map((item) =>
        item.detail
          ? `<li><strong>${escapeHtml(item.name)}</strong> \u2014 ${escapeHtml(item.detail)}</li>`
          : `<li>${escapeHtml(item.name)}</li>`,
      )
      .join('')}</ul>`)
  }

  if (page.shell.includeFaq) {
    parts.push(
      `<h2>Frequently asked questions</h2><dl>${SEO_FAQS.map(
        (faq) => `<dt>${escapeHtml(faq.q)}</dt><dd>${escapeHtml(faq.a)}</dd>`,
      ).join('')}</dl>`,
    )
  }

  parts.push(`<h2>Offices</h2><ul>${SEO_OFFICES.map(
    (office) =>
      `<li><strong>${escapeHtml(office.city)}</strong> \u2014 ${escapeHtml(
        `${office.address.join(', ')}, ${office.region}, India`,
      )}</li>`,
  ).join('')}</ul>`)

  parts.push(
    `<h2>Contact</h2><p><a href="${escapeHtml(SEO_CONTACT.phoneTel)}">${escapeHtml(
      SEO_CONTACT.phoneDisplay,
    )}</a> \u00b7 <a href="${escapeHtml(SEO_CONTACT.emailMailto)}">${escapeHtml(
      SEO_CONTACT.email,
    )}</a></p>`,
  )

  if (page.shell.links.length) {
    parts.push(
      `<h2>Browse the portfolio</h2><ul>${page.shell.links
        .map(
          (link) =>
            `<li><a href="${escapeHtml(basedPath(link.href))}">${escapeHtml(link.label)}</a></li>`,
        )
        .join('')}</ul>`,
    )
  }

  // The shell is what paints before React arrives, so it is styled to put
  // the real headline on screen at roughly its final size and position.
  //
  // Unstyled, it painted a small default-serif h1 and the browser went on
  // waiting for React to render the actual hero — which made the hero
  // headline the Largest Contentful Paint and pinned LCP to however long the
  // bundle took. On throttled mobile that was 5.2s, 91% of it render delay
  // with the network already idle. Styling the shell moves that paint to
  // first paint instead.
  //
  // Everything is inline and scoped to #seo-shell: it must not depend on the
  // stylesheet (which is render-blocking) and it is removed at hydration, so
  // it can leak nothing into the app's own styles. The sizes track the hero's
  // clamp() so the swap does not shift layout.
  const shellCss = [
    // Matched to the hero's own type and spacing, deliberately and exactly.
    // If the shell paints a smaller headline than React later renders, the
    // browser treats React's as a new, larger paint and LCP jumps to it; the
    // point is for the first paint to already be the largest one.
    '#seo-shell{max-width:1700px;margin:0 auto;padding:15rem 1.25rem 1.5rem;text-align:center;',
    'font-family:"Plus Jakarta Sans Variable","Plus Jakarta Sans",system-ui,sans-serif}',
    '#seo-shell h1{margin:0;font-weight:700;line-height:1.1;text-wrap:balance;color:#002d54;',
    'font-size:clamp(2.5rem,10vw,4.75rem)}',
    '@media(min-width:640px){#seo-shell{padding:clamp(6.25rem,14.5vh,11.5rem) 1.5rem 0}',
    '#seo-shell h1{font-size:clamp(2rem,6.3vw,4.75rem)}}',
    '@media(min-width:1024px){#seo-shell{padding-left:2.5rem;padding-right:2.5rem}',
    '#seo-shell h1{font-size:clamp(2.25rem,5.8vw,4.5rem)}}',
    // Everything else the shell carries is for crawlers, not for this one
    // paint. Visible, it would be a wall of text that shifts when React
    // replaces it.
    '#seo-shell>:not(h1):not(style){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}',
  ].join('')

  // The markers let a re-run recognise and strip its own previous output —
  // `#root` has nested divs, so nothing short of a delimiter is reliable.
  return `<!--seo-shell--><div id="seo-shell"><style>${shellCss}</style>\n      ${parts.join(
    '\n      ',
  )}\n    </div><!--/seo-shell-->`
}

/* ------------------------------------------------------------------- writer */

/**
 * Undoes a previous run.
 *
 * `npm run seo:build` on its own reads `dist/index.html`, which an earlier run
 * has already rewritten. Without this the template would arrive carrying the
 * homepage's shell and context, `<div id="root">` would no longer be empty, and
 * every route would be written with the homepage's body under its own head.
 */
function normalizeTemplate(html) {
  return html
    .replace(/<!--seo-shell-->[\s\S]*?<!--\/seo-shell-->/gi, '')
    .replace(/\n?\s*<script\s+id="nsv-seo-context"[\s\S]*?<\/script>/gi, '')
    .replace(/\n?\s*<script>window\.__NSV_SEO__[\s\S]*?<\/script>/gi, '')
    .replace(/\n?\s*<script\s+id="nsv-blog-data"[\s\S]*?<\/script>/gi, '')
    .replace(/\n?\s*<script>window\.__NSV_BLOG__[\s\S]*?<\/script>/gi, '')
    .replace(/\n?\s*<script>window\.__NSV_BLOG_SLUGS__[\s\S]*?<\/script>/gi, '')
}

/** Rewrites the template's head for one route and writes its HTML file. */
function renderHtml(template, page, seo, context, fontPreload, bootstrap = null, blogSlugs = []) {
  let html = template

  // Strip the template's own generic head tags so nothing is declared twice.
  html = html
    .replace(/\n?\s*<title>[\s\S]*?<\/title>/i, '')
    .replace(/\n?\s*<meta\s+name="description"[^>]*>/gi, '')
    .replace(/\n?\s*<meta\s+name="robots"[^>]*>/gi, '')
    .replace(/\n?\s*<meta\s+property="og:[^"]*"[^>]*>/gi, '')
    .replace(/\n?\s*<meta\s+name="twitter:[^"]*"[^>]*>/gi, '')
    .replace(/\n?\s*<link\s+rel="canonical"[^>]*>/gi, '')
    .replace(/\n?\s*<script\s+type="application\/ld\+json"[\s\S]*?<\/script>/gi, '')

  // The SEO context carries the blog only as route data; the posts
  // themselves are injected separately and only on blog pages, so the
  // portfolio's 67 pages do not each ship the whole blog.
  const { blog: _blog, ...seoContext } = context

  const injected = [
    headFor(page, seo, fontPreload),
    `<script id="nsv-seo-context" type="application/json">${escapeJsonForScript(seoContext)}</script>`,
    `<script>window.__NSV_SEO__=JSON.parse(document.getElementById('nsv-seo-context').textContent)</script>`,
    // Every page, not just blog pages: the footer is everywhere and resolves
    // each service link against this. A list of 18 short strings.
    `<script>window.__NSV_BLOG_SLUGS__=${escapeJsonForScript(blogSlugs)}</script>`,
    ...(bootstrap
      ? [
          `<script id="nsv-blog-data" type="application/json">${escapeJsonForScript(bootstrap)}</script>`,
          `<script>window.__NSV_BLOG__=JSON.parse(document.getElementById('nsv-blog-data').textContent)</script>`,
        ]
      : []),
  ].join('\n    ')

  html = html.replace(/<\/head>/i, `  ${injected}\n  </head>`)

  html = html.replace(
    /<div id="root">\s*<\/div>/i,
    `<div id="root">\n    ${shellFor(page, seo)}\n    </div>`,
  )

  return html
}

async function writeRoute(outPath, html) {
  await mkdir(dirname(outPath), { recursive: true })
  await writeFile(outPath, html, 'utf8')
}

function outPathFor(routePath) {
  if (routePath === '/') return join(DIST, 'index.html')
  return join(DIST, routePath.replace(/^\/+/, ''), 'index.html')
}

/* ------------------------------------------------------- sitemap + robots */

function urlEntry({ loc, lastmod, changefreq, priority }) {
  return [
    '  <url>',
    `    <loc>${escapeXml(loc)}</loc>`,
    lastmod ? `    <lastmod>${lastmod}</lastmod>` : null,
    changefreq ? `    <changefreq>${changefreq}</changefreq>` : null,
    priority ? `    <priority>${priority}</priority>` : null,
    '  </url>',
  ]
    .filter(Boolean)
    .join('\n')
}

function pageSitemap(entries) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map(urlEntry).join('\n')}
</urlset>
`
}

/**
 * A sitemap index, not a flat sitemap, so the blog repo can publish its own
 * sitemap on the main domain and one Search Console submission still covers
 * everything (see data/blog.ts).
 */
function sitemapIndex(children) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${children
  .map(
    ({ loc, lastmod }) =>
      `  <sitemap>\n    <loc>${escapeXml(loc)}</loc>${
        lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''
      }\n  </sitemap>`,
  )
  .join('\n')}
</sitemapindex>
`
}

function robotsTxt(siteUrl) {
  return `# ${siteUrl}
# Search crawlers: everything public is open; the admin app is not.
User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin/
Disallow: /api/

# Campaign links (?state=, ?media=, utm_*, gclid, fbclid) are deliberately NOT
# disallowed. They are duplicates of their clean path, and they say so: each
# carries a canonical pointing at the path form plus a noindex. Blocking them
# here would stop a crawler reading either, and the usual result is the URL
# indexed anyway with no content behind it.

# Answer engines and AI crawlers are welcome: being cited in an answer is the
# point. Listed explicitly so a future blanket disallow cannot catch them.
User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: Claude-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Perplexity-User
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: Bingbot
Allow: /

User-agent: Amazonbot
Allow: /

User-agent: meta-externalagent
Allow: /

User-agent: cohere-ai
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`
}

/** A plain-text brief for answer engines. */
function llmsTxt(seo, pages) {
  const { SITE, SITE_SERVICES, SEO_FAQS, SEO_OFFICES, SEO_CONTACT, SITE_URL } = seo

  const statePages = pages.filter((page) => page.kind === 'state')

  return `# ${SITE.name}

> ${SITE.tagline}. NS Ventures is a real estate content development company: we produce the marketing films, drone cinematography, 360-degree virtual tours and sales technology that property developers across India use to sell projects.

This site, ${SITE_URL}, is the company's website and portfolio.

## Facts

- Founded: ${SITE.foundingDate}
- Head office: ${SEO_OFFICES.find((office) => office.home)?.address.join(', ')}, ${
    SEO_OFFICES.find((office) => office.home)?.region
  }, India
- Offices: ${SEO_OFFICES.map((office) => office.city).join(', ')}
- Coverage: 300+ cities across India
- Contact: ${SEO_CONTACT.phoneDisplay} / ${SEO_CONTACT.email}

## Services

${SITE_SERVICES.map((service) => `- **${service.name}** — ${service.description}`).join('\n')}

## Portfolio

- [Real estate video portfolio](${SITE_URL}/): films, locality and connectivity videos, project showcases, drone aerials, construction updates.
- [360-degree virtual tour portfolio](${SITE_URL}/vr): aerial and interior virtual tours, 3D walkthroughs, digital twins, augmented reality.

### By state

${statePages.map((page) => `- [${page.heading}](${page.canonical})`).join('\n')}

## Frequently asked questions

${SEO_FAQS.map((faq) => `### ${faq.q}\n\n${faq.a}`).join('\n\n')}
`
}

/**
 * Merges the blog's redirects into vercel.json, in place.
 *
 * Two safeguards, because this edits a file that controls production routing:
 * a redirect whose source is a path this build actually renders is dropped
 * (it would shadow a real page), and so is any self-redirect. Both are
 * possible if a slug is renamed and then renamed back.
 */
async function syncBlogRedirects(redirects, renderedPages) {
  const vercelPath = join(ROOT, 'vercel.json')
  const config = JSON.parse(await readFile(vercelPath, 'utf8'))
  const renderedPaths = new Set(renderedPages.map((page) => page.path))

  const blogRules = []
  for (const row of redirects) {
    const source = row.from_path.replace(/\/+$/, '')
    const destination = row.to_path.replace(/\/+$/, '')
    if (!source.startsWith('/blogs/')) continue
    if (source === destination) continue
    if (renderedPaths.has(source)) {
      console.warn(`[seo] skipping redirect ${source} — a live page sits there`)
      continue
    }
    blogRules.push({ source, destination, permanent: row.permanent !== false })
  }

  // Replace only the blog rules; the hand-written and legacy-WordPress ones
  // are matched by source and left alone.
  const blogSources = new Set(blogRules.map((rule) => rule.source))
  const kept = (config.redirects ?? []).filter(
    (rule) => !rule.source.startsWith('/blogs/') || !blogSources.has(rule.source),
  )
  const withoutStaleBlog = kept.filter((rule) => !rule.source.startsWith('/blogs/'))

  const next = [...withoutStaleBlog, ...blogRules]
  const changed = JSON.stringify(next) !== JSON.stringify(config.redirects ?? [])

  if (changed) {
    config.redirects = next
    await writeFile(vercelPath, `${JSON.stringify(config, null, 2)}\n`, 'utf8')
    console.log(`[seo] vercel.json: ${blogRules.length} blog redirect(s) synced`)
  }
}

/* --------------------------------------------------------------------- main */

async function main() {
  const seo = await loadSeoModule()
  const { SITE_URL, BLOG, absoluteUrl } = seo

  const template = normalizeTemplate(await readFile(join(DIST, 'index.html'), 'utf8'))

  // Hashed, so it has to be found rather than hard-coded.
  const assets = await readdir(join(DIST, 'assets')).catch(() => [])
  const fontFile = assets.find(
    (name) => name.startsWith('plus-jakarta-sans-latin-wght') && name.endsWith('.woff2'),
  )
  const fontPreload = fontFile ? `${BASE}assets/${fontFile}` : null
  if (!fontPreload) console.warn('[seo] latin webfont not found in dist/assets — no preload emitted')
  const context = await fetchSeoContext()

  // Blog content, read once. fetchBlogData never throws — an unreachable blog
  // leaves the section out of this deploy rather than failing the whole build.
  //
  // SEO_BLOG_FIXTURE points at a JSON file with the same shape, so the blog
  // rendering can be exercised end to end without writing posts into the live
  // database. Never set in a real build.
  const blog = env.SEO_BLOG_FIXTURE
    ? JSON.parse(await readFile(resolve(ROOT, env.SEO_BLOG_FIXTURE), 'utf8'))
    : await seo.fetchBlogData()
  if (env.SEO_BLOG_FIXTURE) console.log(`[seo] blog fixture: ${env.SEO_BLOG_FIXTURE}`)
  context.blog = blog
  console.log(
    `[seo] blog: ${blog.posts.length} posts, ${blog.topics.length} topics, ${blog.redirects.length} redirects`,
  )

  const lastmod = new Date().toISOString().slice(0, 10)

  // Every route gets a file, including states with nothing published yet, so
  // no campaign link can 404 (see renderableRoutes). Only the ones with
  // content go into the sitemap.
  const rendered = seo.allRenderableRoutes(context).map((route) => ({
    ...seo.buildSeo(route, context),
    kind: route.kind,
  }))

  // The light index every blog page carries, plus that page's own post in
  // full — see lib/blog/runtime for why bodies are stripped from the index.
  const blogIndex = seo.stripBodies(blog)
  const blogSlugs = blog.posts.map((post) => post.slug)
  const postByPath = new Map(
    blog.posts.map((post) => [seo.blogPostPath(post.locale, post.slug), post]),
  )

  for (const page of rendered) {
    const bootstrap = page.kind.startsWith('blog')
      ? { index: blogIndex, ...(postByPath.has(page.path) ? { post: postByPath.get(page.path) } : {}) }
      : null
    await writeRoute(
      outPathFor(page.path),
      renderHtml(template, page, seo, context, fontPreload, bootstrap, blogSlugs),
    )
  }

  // Vercel serves this with a real 404 status for any path that is not one of
  // the files above — which is why vercel.json has no catch-all rewrite.
  const notFoundPage = {
    ...seo.buildPageSeo({ path: '/404', kind: 'not-found', media: 'video', state: null }, context),
    kind: 'not-found',
  }
  await writeRoute(join(DIST, '404.html'), renderHtml(template, notFoundPage, seo, context, fontPreload, null, blogSlugs))

  const pages = seo.allIndexableRoutes(context).map((route) => ({
    ...seo.buildSeo(route, context),
    kind: route.kind,
  }))

  const sitemapEntries = pages.map((page) => ({
    loc: page.canonical,
    lastmod,
    changefreq: page.kind === 'state' || page.kind === 'blog-post' ? 'weekly' : 'daily',
    priority:
      page.kind === 'home'
        ? '1.0'
        : page.kind === 'media' || page.kind === 'blog-index'
          ? '0.9'
          : page.kind === 'blog-post'
            ? '0.8'
            : '0.7',
  }))

  await writeFile(join(DIST, 'sitemap-pages.xml'), pageSitemap(sitemapEntries), 'utf8')
  await writeFile(
    join(DIST, 'sitemap.xml'),
    sitemapIndex([
      { loc: `${SITE_URL}/sitemap-pages.xml`, lastmod },
      ...(BLOG.enabled ? [{ loc: BLOG.sitemap }] : []),
    ]),
    'utf8',
  )
  await writeFile(join(DIST, 'robots.txt'), robotsTxt(SITE_URL), 'utf8')

  // Blog redirects are written by the database when a published post is
  // renamed. Without this step that trigger does nothing: the row exists and
  // the old URL still 404s.
  await syncBlogRedirects(blog.redirects, rendered)
  await writeFile(join(DIST, 'llms.txt'), llmsTxt(seo, pages), 'utf8')

  void absoluteUrl

  console.log(
    `[seo] wrote ${rendered.length + 1} HTML files, sitemap (${sitemapEntries.length} urls), robots.txt, llms.txt`,
  )
}

main().catch((error) => {
  console.error('[seo] failed:', error)
  process.exitCode = 1
})
