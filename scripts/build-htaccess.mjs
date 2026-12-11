/**
 * Generates `dist/.htaccess` from `vercel.json`.
 *
 * The site moves from Vercel to Hostinger, which is Apache/LiteSpeed and reads
 * `.htaccess`. Rather than keep two hand-written config files that quietly
 * drift, `vercel.json` stays the single source of truth for the headers and
 * redirects and this script translates them.
 *
 * It is written for a *subfolder* deploy: the build lands in `public_html/india`
 * and answers at `https://nsventures.in/india`, while the existing WordPress
 * site keeps the domain root, `/blogs`, and the root `.htaccess`. That shapes
 * three decisions:
 *
 *  1. Nothing here may touch a URL outside the folder. The host and scheme
 *     canonicalisation WordPress already performs at the root is left to it —
 *     duplicating it in a child directory is how redirect loops happen behind
 *     a proxy that terminates TLS upstream.
 *
 *  2. `RewriteBase` is set, and every redirect target is prefixed, because a
 *     target starting with `/` means the domain root — WordPress — not here.
 *
 *  3. The legacy WordPress redirects in `vercel.json` are deliberately NOT
 *     emitted. They map old URLs like `/real-estate-videos-delhi` onto this
 *     app's routes, and those URLs are still live WordPress pages at the root.
 *     Emitting them here would only ever match `/india/real-estate-videos-delhi`,
 *     which nothing links to. They belong in the root `.htaccess` on the day
 *     this app replaces WordPress, and `--with-legacy` writes them to a
 *     separate file for exactly that.
 *
 * Apache also differs from Vercel on two behaviours the build depends on:
 *
 *  - `trailingSlash: false`. Every canonical and sitemap entry is written
 *    without a trailing slash. mod_dir would 301 `/india/vr` to `/india/vr/`
 *    on sight, so each page would answer with a redirect to a URL that
 *    disagrees with its own canonical. DirectorySlash is off and the index
 *    file is served by an internal rewrite instead.
 *
 *  - `cleanUrls: true`. The `.html` suffix is never part of a public URL.
 *
 * Run as part of `npm run build`, after `seo-build.mjs`.
 */
import { readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadEnv } from 'vite'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const VERCEL = resolve(ROOT, 'vercel.json')
const OUT = resolve(ROOT, 'dist/.htaccess')
const LEGACY_OUT = resolve(ROOT, 'dist/legacy-redirects.htaccess')

const env = { ...loadEnv('production', ROOT, ''), ...process.env }

/** Leading and trailing slash, '/' at the domain root. Matches Vite's base. */
const BASE = (() => {
  const raw = (env.VITE_BASE_PATH ?? '').trim()
  return !raw || raw === '/' ? '/' : `/${raw.replace(/^\/+|\/+$/g, '')}/`
})()

const withLegacy = process.argv.includes('--with-legacy')

/** Apache reads bytes, not JSON. Anything a value could smuggle into a
 *  directive has to be neutralised before it is written. */
function quote(value) {
  return `"${String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
}

/**
 * A Vercel path pattern to an Apache rewrite pattern. RewriteRule in an
 * .htaccess sees the path relative to the directory, so there is no leading
 * slash. `:name` captures one segment, `:name*` the rest; a source that
 * already spells out a regex passes through.
 *
 * Returns the capture names too, so the destination's placeholders can be
 * renumbered to `$1`, `$2`, …
 */
function toApachePattern(source) {
  const names = []
  let pattern = source.replace(/^\//, '')

  const hasOwnRegex = /[()[\]|]/.test(pattern)
  if (!hasOwnRegex) pattern = pattern.replace(/[.+?^${}]/g, (c) => `\\${c}`)

  pattern = pattern.replace(/:([A-Za-z0-9_]+)(\*)?/g, (_, name, star) => {
    names.push(name)
    return star ? '(.*)' : '([^/]+)'
  })

  return { pattern: `^${pattern}/?$`, names }
}

function toApacheTarget(destination, names, base) {
  let target = destination
  names.forEach((name, i) => {
    target = target.split(`:${name}*`).join(`$${i + 1}`)
    target = target.split(`:${name}`).join(`$${i + 1}`)
  })
  if (/^https?:\/\//i.test(target)) return target
  // A leading slash means the domain root. Re-root it inside the deploy.
  return `${base}${target.replace(/^\/+/, '')}`
}

/**
 * Header blocks. Vercel matches a path pattern; Apache wants either a
 * FilesMatch (extension-shaped) or an environment variable set by a rewrite
 * (path-shaped). Extensions cover every block but `/assets/:path*`.
 */
function headerBlock(source, headers) {
  const lines = headers.map((h) => `    Header always set ${h.key} ${quote(h.value)}`)

  const extensions = source.match(/\(([a-z0-9|]+)\)$/i)
  if (extensions) {
    return [`  <FilesMatch "\\.(${extensions[1]})$">`, ...lines, '  </FilesMatch>'].join('\n')
  }

  // `/(sitemap.xml|robots.txt|…)` — a list of exact filenames.
  const names = source.match(/^\/\(([^)]+)\)$/)
  if (names) {
    const escaped = names[1]
      .split('|')
      .map((n) => n.replace(/\./g, '\\.'))
      .join('|')
    return [`  <FilesMatch "^(${escaped})$">`, ...lines, '  </FilesMatch>'].join('\n')
  }

  return null
}

const config = JSON.parse(await readFile(VERCEL, 'utf8'))

const out = []
out.push('# GENERATED by scripts/build-htaccess.mjs from vercel.json.')
out.push('# Edit vercel.json and rebuild; changes made here are overwritten.')
out.push(`# Deploy base: ${BASE}`)
out.push('')

// MultiViews would answer /vr by content-negotiating vr.html and make the
// explicit rewrites below unreachable. Indexes would list dist/assets.
out.push('Options -MultiViews -Indexes')
out.push('DirectorySlash Off')
out.push('DirectoryIndex index.html')
out.push(`ErrorDocument 404 ${BASE}404.html`)
out.push('')

// ---------------------------------------------------------------- headers
const global = config.headers.find((h) => h.source === '/(.*)')
out.push('<IfModule mod_headers.c>')
for (const h of global.headers) {
  // Vercel Analytics is not deployed here; its origin goes with the script.
  const value = String(h.value).replace(/ https:\/\/va\.vercel-scripts\.com/g, '')
  out.push(`  Header always set ${h.key} ${quote(value)}`)
}
out.push('')
for (const block of config.headers) {
  if (block.source === '/(.*)') continue
  if (block.source.startsWith('/api')) continue // no /api on a static host
  if (block.source.startsWith('/assets')) continue // handled below
  const rendered = headerBlock(block.source, block.headers)
  if (rendered) out.push(rendered, '')
}
// `/assets/:path*` is a directory, not an extension, so it needs its own form.
const assets = config.headers.find((h) => h.source.startsWith('/assets'))
if (assets) {
  out.push('  # assets/* — content-hashed filenames, safe to pin forever.')
  out.push('  <IfModule mod_rewrite.c>')
  out.push('    RewriteEngine On')
  out.push(`    RewriteBase ${BASE}`)
  out.push('    RewriteRule ^assets/ - [E=LONG_CACHE:1]')
  out.push('  </IfModule>')
  for (const h of assets.headers) {
    out.push(`  Header always set ${h.key} ${quote(h.value)} env=LONG_CACHE`)
  }
  out.push('')
}
out.push('</IfModule>')
out.push('')

// --------------------------------------------------------------- rewrites
out.push('<IfModule mod_rewrite.c>')
out.push('RewriteEngine On')
out.push(`RewriteBase ${BASE}`)
out.push('')
out.push('# Scheme and host canonicalisation belong to the root .htaccess, which')
out.push('# WordPress owns. Repeating them in a child directory risks a loop when')
out.push('# TLS is terminated upstream and %{HTTPS} is never "on".')
out.push('')

// trailingSlash: false. mod_dir is off, so this is the only thing that
// normalises the shape, and it has to run before the internal rewrites below.
out.push('# trailingSlash: false — /vr/ answers at /vr, where the canonical points.')
out.push('RewriteCond %{REQUEST_FILENAME} !-f')
out.push(`RewriteRule ^(.+)/$ ${BASE}$1 [R=301,L,QSA]`)
out.push('')

// cleanUrls: true. Matched against THE_REQUEST so an internal rewrite to
// `foo/index.html` further down does not bounce straight back out.
out.push('# An index file is the directory it sits in, not a page of its own.')
out.push('# Without these, /vr, /vr/index and /vr/index.html are three URLs for')
out.push('# one page and only the first matches the canonical.')
out.push(`RewriteCond %{THE_REQUEST} \\s${BASE.replace(/\//g, '\\/')}index(\\.html)?[\\s?] [NC]`)
out.push(`RewriteRule ^ ${BASE} [R=301,L,QSA]`)
out.push(`RewriteCond %{THE_REQUEST} \\s${BASE.replace(/\//g, '\\/')}(.+?)\\/index(\\.html)?[\\s?] [NC]`)
out.push(`RewriteRule ^ ${BASE}%1 [R=301,L,QSA]`)
out.push('')

out.push('# cleanUrls: true — the .html suffix is never part of a public URL.')
out.push(`RewriteCond %{THE_REQUEST} \\s${BASE.replace(/\//g, '\\/')}(.+?)\\.html[\\s?] [NC]`)
out.push(`RewriteRule ^ ${BASE}%1 [R=301,L,QSA]`)
out.push('')

out.push('# The deploy root itself. Must come first and must be matched by its own')
out.push('# rule: for this request the per-directory path is empty, so the general')
out.push('# rule below would expand $1 to nothing and send /index.html — the')
out.push('# DOMAIN root, which is WordPress, not this app.')
out.push('RewriteRule ^$ index.html [L]')
out.push('')
out.push('# Serve the prerendered page for the extensionless URL.')
out.push('RewriteCond %{REQUEST_FILENAME} !-f')
out.push('RewriteCond %{REQUEST_FILENAME}/index.html -f')
out.push('RewriteRule ^(.+)$ $1/index.html [L]')
out.push('')
out.push('RewriteCond %{REQUEST_FILENAME} !-f')
out.push('RewriteCond %{REQUEST_FILENAME} !-d')
out.push('RewriteCond %{REQUEST_FILENAME}.html -f')
out.push('RewriteRule ^(.+)$ $1.html [L]')
out.push('</IfModule>')
out.push('')

// ------------------------------------------------------------ compression
// Vercel compressed everything on the way out. Apache only compresses the
// types it is told about, and this build ships .webmanifest and .json.
out.push('<IfModule mod_deflate.c>')
out.push(
  '  AddOutputFilterByType DEFLATE text/html text/plain text/css text/xml ' +
    'text/javascript application/javascript application/json application/xml ' +
    'application/manifest+json image/svg+xml',
)
out.push('</IfModule>')
out.push('')

await writeFile(OUT, `${out.join('\n')}\n`, 'utf8')
console.log(
  `[htaccess] wrote dist/.htaccess (base ${BASE}, ` +
    `${config.headers.length} header blocks, legacy redirects excluded)`,
)

// ------------------------------------------------- root .htaccess snippet
// `DirectorySlash Off` is mandatory here: with it On, mod_dir 301s /india/vr
// to /india/vr/ and the trailing-slash rule 301s it straight back — a loop,
// confirmed against Apache 2.4.
//
// The cost is that a bare `/india` 404s. Apache resolves it against the
// PARENT directory, and a child .htaccess REPLACES the parent's mod_rewrite
// rules rather than inheriting them, so neither this file nor a RewriteRule
// in the root can catch it. mod_alias can: RedirectMatch runs in the
// translate-name phase, before the directory walk, so it is never overridden.
//
// WordPress owns the root file, so the rule it needs is written out for a
// human to paste rather than assumed to be there.
if (BASE !== '/') {
  const folder = BASE.replace(/^\/|\/$/g, '')
  const snippet = [
    `# Add to the ROOT .htaccess of nsventures.in, ABOVE the WordPress block.`,
    `#`,
    `# Without it, https://nsventures.in/${folder} (no trailing slash) returns 404.`,
    `# It must be RedirectMatch, not RewriteRule: /${folder}/.htaccess replaces the`,
    `# root's rewrite rules, so a RewriteRule here never runs for that path.`,
    `#`,
    `# WordPress is otherwise untouched — /${folder}/* is served entirely by`,
    `# /${folder}/.htaccess and never reaches the WordPress front controller.`,
    ``,
    `RedirectMatch 301 ^/${folder}$ /${folder}/`,
  ].join('\n')
  await writeFile(resolve(ROOT, 'dist/ROOT-htaccess-snippet.txt'), `${snippet}\n`, 'utf8')
  console.log('[htaccess] wrote dist/ROOT-htaccess-snippet.txt (one rule for the WordPress root)')
}

// --------------------------------------------------- legacy redirects file
if (withLegacy) {
  const legacy = ['# For the ROOT .htaccess, on the day this app replaces WordPress.']
  legacy.push('# Not part of the subfolder deploy — these URLs are still WordPress pages.')
  legacy.push('<IfModule mod_rewrite.c>')
  legacy.push('RewriteEngine On')
  legacy.push('RewriteBase /')
  for (const r of config.redirects) {
    const { pattern, names } = toApachePattern(r.source)
    const target = toApacheTarget(r.destination, names, BASE)
    legacy.push(`RewriteRule ${pattern} ${target} [R=${r.permanent === false ? 302 : 301},L,QSA]`)
  }
  legacy.push('</IfModule>')
  await writeFile(LEGACY_OUT, `${legacy.join('\n')}\n`, 'utf8')
  console.log(`[htaccess] wrote dist/legacy-redirects.htaccess (${config.redirects.length} rules)`)
}
