# Technical SEO & AEO

How search and answer engines see this site, what guarantees that, and what to
do at the WordPress cutover and when the blog lands.

This app is `www.nsventures.in` — it replaces the WordPress site that served
the domain, not a portfolio subdomain alongside it. See §6.

Everything here is generated, not hand-maintained. There is no file of titles to
keep in sync and no sitemap to remember to update — add a state's first project
in the admin and the next deploy picks it up.

---

## 1. The problem this solves

The site is a client-rendered SPA served through a catch-all rewrite. Left
alone that gives two defects that no amount of content fixes:

| | Before | Now |
|---|---|---|
| `<head>` | One static head for every URL — `/vr/telangana` and `/` shared a title, description and (absent) canonical | Each route ships its own title, description, canonical, Open Graph, Twitter card and JSON-LD |
| `<body>` | `<div id="root"></div>` — empty until JavaScript runs | A real content shell per route, replaced by React on mount |

The second one is the half that matters for AEO. Googlebot renders JavaScript.
**GPTBot, ClaudeBot, PerplexityBot, OAI-SearchBot, Applebot-Extended and
meta-externalagent largely do not.** Without prerendered HTML this site is a
blank page to every answer engine — which is the surface the brief is about.

## 2. How it works

```
npm run build
  └─ tsc -b
  └─ vite build                  → dist/ (SPA, one index.html)
  └─ node scripts/seo-build.mjs  → rewrites dist/ into per-route HTML
```

`scripts/seo-build.mjs`:

1. Compiles `src/lib/seo/entry.ts` through Vite's SSR pipeline and imports the
   result, so the script reads the **same TypeScript the app does**. Route
   definitions, page copy, schema and data have one home and cannot drift.
2. Reads real content counts from Supabase (`get_portfolio_page`) so each state
   page's description states what is actually there — "340 real estate
   marketing films … in Haryana. Shot in Gurugram and Faridabad."
3. Writes one HTML file per route, plus `404.html`, `robots.txt`,
   `sitemap.xml` (an index), `sitemap-pages.xml` and `llms.txt`.

Vercel checks the filesystem before applying rewrites, so `/vr/telangana` is
served from `dist/vr/telangana/index.html`. Nothing falls through to a generic
shell.

### Key files

| File | What it owns |
|---|---|
| `src/data/site.ts` | Canonical origin, org identity, social profiles, the service list |
| `src/data/blog.ts` | Where the blog will live and how its links resolve (see §6) |
| `src/lib/seo/pages.ts` | **The source of truth.** Every route, its head, its JSON-LD |
| `src/lib/seo/entry.ts` | What the build script is allowed to import |
| `src/hooks/useSeo.ts` | Keeps the head correct during client-side navigation |
| `scripts/seo-build.mjs` | The prerender, sitemap, robots and llms.txt pass |
| `scripts/make-og-image.mjs` | Regenerates `public/og-image.jpg` (`npm run seo:og`) |

## 3. The URL model

| URL | Status | Canonical |
|---|---|---|
| `/` | indexed | self |
| `/privacy-policy` | indexed | self |
| `/videos` | indexed | `/` — it renders what `/` renders; one of them had to yield |
| `/vr` | indexed | self |
| `/videos/<state>`, `/vr/<state>` | indexed **when the state has content** | self |
| same, state empty | `noindex, follow`, not in the sitemap | self |
| `/?state=…&media=…` | `noindex, follow` | the matching clean path |
| `/virtual-tours`, `/virtual-tour`, `/video` | 301 | `/vr`, `/vr`, `/videos` |
| 71 legacy WordPress paths | 301 | the equivalent view (see §6) |
| anything else | **real 404** via `dist/404.html` | — |

Three deliberate choices here:

- **Every state gets an HTML file, even empty ones.** A campaign link written
  for a state with nothing published yet answers 200 with the right head
  instead of 404-ing until the next deploy. Those pages carry `noindex` and
  stay out of the sitemap, so nothing thin is offered for indexing.
- **Campaign parameters are not blocked in `robots.txt`.** Blocking them would
  stop a crawler reading the canonical and the noindex they carry; the usual
  result is the URL indexed anyway with no content behind it.
- **`vercel.json` has no catch-all rewrite.** That is what lets a bad URL
  return a real 404 instead of a 200 that quietly duplicates the homepage.
  Only `/admin/*` is rewritten, because the admin app genuinely is an SPA.

## 4. Structured data

One `@graph` per page, with a shared `@id` scheme so engines merge the entities
rather than seeing a new company per URL. The organization's `@id` is on
`nsventures.in`, not this domain, so the main site and the portfolio resolve to
the same entity.

- `Organization` — identity, six office `Place`s, `hasOfferCatalog` of services,
  `review` entries from the testimonials, press coverage under `subjectOf`,
  `sameAs` to every profile
- `WebSite` — `isPartOf` the main site
- `CollectionPage` per route, with `speakable` on the homepage
- `BreadcrumbList` on every route
- `FAQPage` on `/` and `/vr` only, never on a state page
- `ItemList` of the state's projects on a state page
- `Service` with `areaServed` on a state page

Deliberately **not** emitted: `aggregateRating` (the testimonials carry no star
ratings, so there is nothing honest to aggregate) and `VideoObject` (it wants
`contentUrl`/`embedUrl`, and the media links are behind the access gate — an
incomplete one buys nothing and fills Search Console with warnings).

## 5. AEO specifics

- `llms.txt` at the root: company facts, services, the full state index and every
  Q&A, in plain Markdown.
- `robots.txt` names the AI crawlers and allows them explicitly, so a future
  blanket `Disallow` cannot catch them by accident.
- The prerendered shell carries the FAQ as a real `<dl>`, the offices as
  addresses and the project names as text — the things an answer engine quotes.
- `speakable` on the homepage points at the intro and the FAQ.

The shell is a plain-language rendering of what the live page shows: the same
H1, the same questions and answers, the same offices, the same project names.
It is not a keyword block, and must not become one — that is cloaking, and it
is read as such.

## 6. This app replaces the WordPress site

`nsventures.in` ran on WordPress with **1,312 indexed URLs** — 862 blog posts
under `/blogs/` and 450 pages. This app replaces it. The full inventory was
captured before cutover and is committed at `data/legacy-urls.json`
(`npm run seo:harvest` to refresh while the old site is still up).

**Canonical host is `www.nsventures.in`.** Note that WordPress was canonical on
the apex, with www 301-ing to it, so this flips which host is the real one.
It is one constant — `SITE_URL` in `src/data/site.ts` — plus the matching
Vercel domain setting. Apex must 301 to www after cutover, and the old www→apex
redirect has to come off first or they will loop.

### What redirects, and what doesn't

`npm run seo:redirects -- --write` regenerates the legacy 301s in
`vercel.json` from the captured inventory. It maps **71 URLs** — the per-city
landing pages (`/real-estate-virtual-tour-chennai/` → `/vr/tamil-nadu`) and the
topic hubs, which are the same intent at a new address.

The other **378 pages deliberately 404**. Bulk-redirecting pages with no
successor to the homepage is read as a soft 404: it buys nothing and muddies
the index. A 404 is the honest answer.

### The blog keeps `/blogs/`

The new blog is a separate repository that takes over from the WordPress blog.
It keeps the **`/blogs/` path and should reuse the existing slugs**: every post
that does needs *no redirect at all*, which is the cheapest possible migration
of the one part of the old site with real depth. Posts not carried over should
301 to the closest new article, or to `/blogs/`.

Deploy it as its own Vercel project and mount it here:

```jsonc
// vercel.json of THIS project
{ "rewrites": [
    { "source": "/blogs",        "destination": "https://<blog-project>.vercel.app/blogs" },
    { "source": "/blogs/:path*", "destination": "https://<blog-project>.vercel.app/blogs/:path*" }
]}
```

Two things for whoever builds it:

- **Reuse the organization `@id`**, `https://www.nsventures.in/#organization`.
  Minting a new one makes search engines see two companies.
- **Trailing slashes.** The old posts are `/blogs/<slug>/`; this project sets
  `trailingSlash: false`, so those take one 301 hop. Acceptable, but if the
  blog build can serve the slashed form natively it is one fewer hop on 862
  URLs.

Every footer service link already carries the slug its article will live at
(`src/data/footerLinks.ts`). Until the blog is live they fall back to something
this site can serve, so nothing is a dead end and **no slug has to be renamed
after it has been indexed**. Set `VITE_BLOG_ENABLED=true` to switch them over —
that is the whole change.

**Before writing those articles, check `data/legacy-urls.json` for an existing
post on the same topic.** Reusing its slug inherits whatever it had rather than
competing with it.

## 7. After deploying

1. **Search Console** — this is a site move, so do it properly: keep the old
   property, add `www.nsventures.in`, and submit
   `https://www.nsventures.in/sitemap.xml`. There is no "Change of Address"
   tool for a same-domain host change, so the apex→www 301 is what carries it.
2. **Bing Webmaster Tools** — same sitemap. This is also what feeds ChatGPT
   search; it is not optional for AEO.
3. **Rich Results Test** — run `/`, `/vr` and one state page.
4. Check **Coverage → Excluded** after a fortnight. Empty-state pages showing
   as "Excluded by noindex tag" is correct and expected. A spike in 404s is
   also expected — those are the 378 WordPress pages with no successor.
5. Spot-check a few legacy redirects actually fire, e.g.
   `curl -I https://www.nsventures.in/real-estate-virtual-tour-chennai`.

## 8. Known gaps, not fixed here

- **The privacy policy's contact email.** `/privacy-policy` was carried over
  from WordPress verbatim, but the original obfuscated its email address
  against scrapers so it could not be read. The page uses `contact.email`
  (`nsv@nsventures.in`) instead; the obfuscated original looked like
  `info@nsventures.in`. Worth confirming which belongs in a legal document.
- **`src/lib/siteProtection.ts` runs a `debugger` statement and `console.clear()`
  on a 600 ms interval** when `VITE_IS_PRODUCTION` is set. That is continuous
  main-thread work on every page, and it will show up in INP and in field Core
  Web Vitals. It is a deliberate anti-copy measure, so it has been left alone —
  but it is the single largest performance item on the site.
- **The access gate opens over the content on a timer.** Google treats an
  interstitial over the main content on mobile as a ranking negative. Also a
  deliberate business choice, flagged rather than changed.
- **`public/hero.mp4`, `public/mobilehero.mp4` and `public/test.jpeg`** (5.7 MB)
  are referenced only by `src/constants/hero.ts`, which nothing imports. Dead
  weight in every deploy; no SEO impact, so left in place.
- **"Bengaluru" and "Bangalore" are separate cities in the database.** They
  appear as two entries in filters and in generated copy.
