/**
 * Generates a branded hero image per blog topic.
 *
 * Deliberately generated rather than sourced: stock photography of generic
 * offices and skylines is both a licensing question and a credibility one —
 * a real estate content company illustrating its own articles with stock is
 * a bad look. These are abstract, on-brand and unmistakably ours.
 *
 * Each is produced twice: a 1600x900 hero for the article, and a 1200x630
 * share card so a post's Open Graph image is about that post rather than the
 * site default.
 *
 * Run with `npm run seo:blog-images`. Committed output — regenerate only when
 * the palette or the topic list changes.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = resolve(ROOT, 'public/blog')

const NAVY = '#002d54'
const NAVY_DEEP = '#011627'
const CYAN = '#29abe2'

/**
 * One motif per family, so the three service groups read differently at a
 * glance without needing a label.
 */
const MOTIFS = {
  // Film — a frame within a frame, plus a sweep suggesting a camera move.
  video: (w, h) => `
    <g stroke="${CYAN}" fill="none" stroke-linecap="round">
      <rect x="${w * 0.58}" y="${h * 0.22}" width="${w * 0.3}" height="${h * 0.46}" rx="14"
            stroke-opacity="0.5" stroke-width="2"/>
      <rect x="${w * 0.63}" y="${h * 0.3}" width="${w * 0.2}" height="${h * 0.3}" rx="10"
            stroke-opacity="0.28" stroke-width="2"/>
      <path d="M ${w * 0.05} ${h * 0.82} Q ${w * 0.4} ${h * 0.6} ${w * 0.95} ${h * 0.74}"
            stroke-opacity="0.35" stroke-width="2"/>
      <circle cx="${w * 0.73}" cy="${h * 0.45}" r="${h * 0.055}" stroke-opacity="0.6" stroke-width="2"/>
    </g>`,
  // Virtual reality — orbit rings around a point, i.e. a 360 sweep.
  vr: (w, h) => `
    <g stroke="${CYAN}" fill="none">
      <ellipse cx="${w * 0.74}" cy="${h * 0.46}" rx="${w * 0.16}" ry="${h * 0.26}"
               stroke-opacity="0.45" stroke-width="2"/>
      <ellipse cx="${w * 0.74}" cy="${h * 0.46}" rx="${w * 0.16}" ry="${h * 0.26}"
               stroke-opacity="0.3" stroke-width="2" transform="rotate(58 ${w * 0.74} ${h * 0.46})"/>
      <ellipse cx="${w * 0.74}" cy="${h * 0.46}" rx="${w * 0.16}" ry="${h * 0.26}"
               stroke-opacity="0.3" stroke-width="2" transform="rotate(-58 ${w * 0.74} ${h * 0.46})"/>
      <circle cx="${w * 0.74}" cy="${h * 0.46}" r="${h * 0.045}" fill="${CYAN}" fill-opacity="0.75" stroke="none"/>
    </g>`,
  // Technology — a connected graph, the shape of a workflow.
  tech: (w, h) => {
    const pts = [
      [0.6, 0.3], [0.78, 0.22], [0.9, 0.42],
      [0.66, 0.5], [0.82, 0.62], [0.6, 0.7],
    ].map(([x, y]) => [w * x, h * y])
    const edges = [[0, 1], [1, 2], [0, 3], [3, 4], [2, 4], [3, 5], [4, 5]]
    return `
    <g stroke="${CYAN}" stroke-opacity="0.4" stroke-width="2" fill="none">
      ${edges.map(([a, b]) => `<line x1="${pts[a][0]}" y1="${pts[a][1]}" x2="${pts[b][0]}" y2="${pts[b][1]}"/>`).join('')}
    </g>
    <g fill="${CYAN}" fill-opacity="0.8">
      ${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${h * 0.022}"/>`).join('')}
    </g>`
  },
}

function escapeXml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** Breaks a label onto at most two lines without cutting a word. */
function wrap(text, perLine) {
  const words = text.split(' ')
  const lines = ['']
  for (const word of words) {
    const candidate = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${word}` : word
    if (candidate.length > perLine && lines.length < 2) lines.push(word)
    else lines[lines.length - 1] = candidate
  }
  return lines
}

function card({ width, height, label, kicker, motif }) {
  const titleSize = Math.round(height * (width > 1300 ? 0.082 : 0.095))
  const lines = wrap(label, width > 1300 ? 22 : 20)
  const startY = height * (lines.length > 1 ? 0.46 : 0.54)

  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${NAVY}"/>
      <stop offset="62%" stop-color="${NAVY}"/>
      <stop offset="100%" stop-color="${NAVY_DEEP}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.12" cy="0.08" r="0.9">
      <stop offset="0%" stop-color="${CYAN}" stop-opacity="0.42"/>
      <stop offset="55%" stop-color="${CYAN}" stop-opacity="0.1"/>
      <stop offset="100%" stop-color="${CYAN}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="rule" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${CYAN}"/>
      <stop offset="100%" stop-color="${CYAN}" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  <rect width="${width}" height="${height}" fill="url(#glow)"/>
  ${motif(width, height)}

  <style>
    .kick { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; font-weight: 700;
            fill: ${CYAN}; letter-spacing: ${Math.round(width * 0.0028)}px; }
    .t    { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; font-weight: 700;
            fill: #ffffff; }
  </style>

  <text class="kick" x="${width * 0.07}" y="${height * 0.3}" font-size="${Math.round(height * 0.032)}">
    ${escapeXml(kicker.toUpperCase())}
  </text>
  <rect x="${width * 0.07}" y="${height * 0.345}" width="${width * 0.1}" height="3" fill="url(#rule)"/>
  ${lines
    .map(
      (line, index) =>
        `<text class="t" x="${width * 0.07}" y="${startY + index * titleSize * 1.16}" font-size="${titleSize}">${escapeXml(line)}</text>`,
    )
    .join('\n  ')}
  <rect x="0" y="${height - 8}" width="${width}" height="8" fill="${CYAN}"/>
</svg>`)
}

const TOPICS = [
  ['real-estate-locality-films', 'Locality Films', 'Video Production', 'video'],
  ['real-estate-connectivity-videos', 'Connectivity Videos', 'Video Production', 'video'],
  ['real-estate-project-showcase-video', 'Project Showcase', 'Video Production', 'video'],
  ['celebrity-model-videos-real-estate', 'Celebrity & Model Films', 'Video Production', 'video'],
  ['real-estate-investor-videos', 'Investor Videos', 'Video Production', 'video'],
  ['construction-update-videos', 'Construction Updates', 'Video Production', 'video'],
  ['aerial-virtual-tour', 'Aerial Virtual Tour', 'Virtual Reality', 'vr'],
  ['interior-virtual-tour', 'Interior Virtual Tour', 'Virtual Reality', 'vr'],
  ['3d-virtual-tour-real-estate', '3D Virtual Tour', 'Virtual Reality', 'vr'],
  ['digital-twins-real-estate', 'Digital Twins', 'Virtual Reality', 'vr'],
  ['augmented-reality-real-estate', 'Augmented Reality', 'Virtual Reality', 'vr'],
  ['real-estate-experience-center', 'Experience Centre', 'Virtual Reality', 'vr'],
  ['real-estate-website-development', 'Website Development', 'Technology', 'tech'],
  ['real-estate-mobile-applications', 'Mobile Applications', 'Technology', 'tech'],
  ['real-estate-marketing-ai-workflow', 'Marketing AI Workflow', 'Technology', 'tech'],
  ['real-estate-sales-ai-workflow', 'Sales AI Workflow', 'Technology', 'tech'],
  ['real-estate-lead-generation', 'Lead Generation', 'Technology', 'tech'],
  ['ai-sales-crm-agents-real-estate', 'AI Sales & CRM Agents', 'Technology', 'tech'],
]

await mkdir(OUT, { recursive: true })

let bytes = 0
for (const [slug, label, kicker, motifKey] of TOPICS) {
  const motif = MOTIFS[motifKey]
  for (const [suffix, width, height] of [
    ['', 1600, 900],
    ['-og', 1200, 630],
  ]) {
    const svg = card({ width, height, label, kicker, motif })
    const buffer = await sharp(svg).jpeg({ quality: 86, mozjpeg: true }).toBuffer()
    await writeFile(resolve(OUT, `${slug}${suffix}.jpg`), buffer)
    bytes += buffer.length
  }
}

console.log(`[blog-images] ${TOPICS.length * 2} images, ${(bytes / 1024).toFixed(0)} KB total`)
