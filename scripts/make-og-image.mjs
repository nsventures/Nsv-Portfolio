/**
 * Generates public/og-image.jpg, the 1200x630 share card.
 *
 * Run with `npm run seo:og`. Committed output, not a build step: it changes
 * only when the wording or the logo does, and baking a sharp+librsvg text
 * render into every deploy would make the build depend on which fonts the
 * build machine happens to have.
 */
import { readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const WIDTH = 1200
const HEIGHT = 630

const NAVY = '#002d54'
const NAVY_DEEP = '#011627'
const CYAN = '#29abe2'

const background = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${NAVY}"/>
      <stop offset="60%" stop-color="${NAVY}"/>
      <stop offset="100%" stop-color="${NAVY_DEEP}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.08" cy="0.1" r="0.85">
      <stop offset="0%" stop-color="${CYAN}" stop-opacity="0.5"/>
      <stop offset="55%" stop-color="${CYAN}" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="${CYAN}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bg)"/>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#glow)"/>
  <rect x="0" y="${HEIGHT - 10}" width="${WIDTH}" height="10" fill="${CYAN}"/>
</svg>`)

const text = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
  <style>
    .h   { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; font-weight: 700; fill: #ffffff; }
    .acc { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; font-weight: 700; fill: ${CYAN}; }
    .sub { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; font-weight: 500; fill: #ffffff; fill-opacity: 0.72; }
    .kick{ font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; font-weight: 700; fill: ${CYAN}; letter-spacing: 4px; }
  </style>
  <text class="kick" x="84" y="232" font-size="20">REAL ESTATE CONTENT DEVELOPMENT</text>
  <text class="h"   x="84" y="312" font-size="68">India&#8217;s Largest Real Estate</text>
  <text class="acc" x="84" y="392" font-size="58">Content Development Company</text>
  <text class="sub" x="84" y="462" font-size="26">Films &#183; Drone &#183; 360&#176; Virtual Tours &#183; 3,000+ projects &#183; 300+ cities</text>
  <text class="sub" x="84" y="508" font-size="22">www.nsventures.in</text>
</svg>`)

const logo = await sharp(await readFile(resolve(ROOT, 'public/logo.png')))
  .resize({ width: 300 })
  .toBuffer()

const out = await sharp(background)
  .composite([
    { input: logo, top: 84, left: 84 },
    { input: text, top: 0, left: 0 },
  ])
  .jpeg({ quality: 88, mozjpeg: true })
  .toBuffer()

await writeFile(resolve(ROOT, 'public/og-image.jpg'), out)
console.log(`[og] public/og-image.jpg  ${WIDTH}x${HEIGHT}  ${(out.length / 1024).toFixed(0)} KB`)
