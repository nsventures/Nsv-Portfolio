/**
 * Snapshots every URL the WordPress site at nsventures.in has indexed, before
 * it is replaced.
 *
 * This is the raw material for the redirect map. Once the old site is taken
 * down the list is unrecoverable except from Search Console exports, so it is
 * committed to the repo rather than regenerated on demand.
 *
 * Writes data/legacy-urls.json. Run with `npm run seo:harvest`.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ORIGIN = process.env.LEGACY_ORIGIN ?? 'https://nsventures.in'
const OUT = resolve(ROOT, 'data/legacy-urls.json')

const text = async (url) => {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'nsv-site-migration/1.0' },
    redirect: 'follow',
  })
  if (!response.ok) throw new Error(`${response.status} ${url}`)
  return response.text()
}

const tags = (xml, tag) =>
  [...xml.matchAll(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, 'g'))].map((m) => m[1].trim())

async function mapLimit(items, limit, worker) {
  const out = []
  let cursor = 0
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (cursor < items.length) {
        const index = cursor++
        out[index] = await worker(items[index], index)
      }
    }),
  )
  return out
}

/** Title and meta description, so a human can judge each redirect target. */
async function describe(url) {
  try {
    const html = await text(url)
    const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? ''
    const description =
      html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i)?.[1] ?? ''
    const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? ''
    const clean = (value) =>
      value
        .replace(/<[^>]+>/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&#8217;|&rsquo;/g, '’')
        .replace(/&nbsp;/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
    return { ok: true, title: clean(title), description: clean(description), h1: clean(h1) }
  } catch (error) {
    return { ok: false, error: String(error.message ?? error) }
  }
}

async function main() {
  const index = await text(`${ORIGIN}/sitemap_index.xml`)
  const children = tags(index, 'loc')
  console.log(`[harvest] ${children.length} sitemaps`)

  const sections = []
  for (const child of children) {
    const xml = await text(child)
    const urls = tags(xml, 'url').map((block) => ({
      loc: tags(block, 'loc')[0],
      lastmod: tags(block, 'lastmod')[0] ?? null,
    }))
    const name = child.split('/').pop().replace('.xml', '')
    sections.push({ sitemap: child, name, urls })
    console.log(`[harvest] ${name}: ${urls.length}`)
  }

  // Titles only for pages. Blog posts keep their `/blogs/<slug>/` address in
  // the new build, so they need no redirect and no judgement call — fetching
  // 862 of them would be a lot of requests for nothing.
  const pages = sections.find((section) => section.name === 'page-sitemap')
  if (pages) {
    console.log(`[harvest] fetching titles for ${pages.urls.length} pages…`)
    const described = await mapLimit(pages.urls, 5, async (entry, i) => {
      if (i % 50 === 0 && i) console.log(`[harvest]   ${i}/${pages.urls.length}`)
      return { ...entry, ...(await describe(entry.loc)) }
    })
    pages.urls = described
    const failed = described.filter((entry) => !entry.ok).length
    if (failed) console.warn(`[harvest] ${failed} pages failed to fetch`)
  }

  const payload = {
    origin: ORIGIN,
    capturedAt: new Date().toISOString(),
    total: sections.reduce((sum, section) => sum + section.urls.length, 0),
    sections,
  }

  await mkdir(dirname(OUT), { recursive: true })
  await writeFile(OUT, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
  console.log(`[harvest] wrote ${OUT} — ${payload.total} urls`)
}

main().catch((error) => {
  console.error('[harvest] failed:', error)
  process.exitCode = 1
})
