#!/usr/bin/env node
/**
 * Works out how much each client logo needs scaling so they read at one size,
 * and how much empty space sits either side of its mark, then writes
 * scripts/logo-scales.json.
 *
 *   node scripts/measure-logo-scales.mjs
 *
 * Re-run it whenever logos are added or replaced, then regenerate
 * src/data/clientLogos.ts with build-client-logos.mjs.
 *
 * Every logo is drawn at the same height, which stops any one of them
 * dwarfing the rest. On its own that is not enough, because two things make a
 * logo read small and they are not the same thing:
 *
 *   - its shape. A tall lockup can only be as wide as its proportions allow,
 *     so at a shared height it covers a third of the area a wide wordmark
 *     does. Prestige Avon is the clearest case.
 *   - its weight. A finely drawn wordmark can fill the same box as a heavy
 *     one and still read half the size. Homeland Regalia and Prestige Spring
 *     Heights both do this.
 *   - the width it leaves unused. Once a logo is as tall as the row allows,
 *     height tells you nothing more and only width can still grow, so the
 *     first two measures stop discriminating. Prestige Group is the case
 *     that forced this one: a solid disc behind the bird makes it score well
 *     on ink, and its full height makes it score well on area, yet the
 *     wordmark fills barely a third of the width available and reads tiny.
 *
 * So each logo is measured three ways -- the bounding box of its mark, the
 * pixels it actually inks, and how much of the row's width it takes -- and
 * takes whichever wants the most. Nothing is ever scaled down; the point is
 * to lift the quiet ones.
 *
 * The same scan also records the empty space either side of the mark. Logos
 * carry different amounts of it, so a fixed gap between images is not a
 * fixed gap between marks -- which is the only gap anyone sees. The margins
 * written here cancel that padding at render time, leaving the CSS gap as
 * the real one. Measured in units of the element's height, so they hold
 * through the responsive clamp and the scale multiplier without recomputing.
 */
import { execFileSync } from 'node:child_process'
import { readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const DIR = 'public/Client Logos'
const OUT = 'scripts/logo-scales.json'
const SW = 200, SH = 87            // scan size; a scale factor needs no more
const BOX_W = 265, BOX_H = 115     // the rendered box in the strip
const MAX_SCALE = 1.45

const run = (args, bin = 'ffmpeg') =>
  execFileSync(bin, args, { maxBuffer: 1 << 28 })

function measure(path) {
  const probe = execFileSync('ffprobe', ['-v','error','-select_streams','v:0',
    '-show_entries','stream=pix_fmt,width,height','-of','csv=p=0:s=x', path],
    { encoding:'utf8' }).trim().split('x')
  const canvasRatio = Number(probe[0]) / Number(probe[1])
  const pix = probe[2] ?? ''
  const alpha = pix.includes('a')
  const vf = (alpha ? 'alphaextract,format=gray,' : 'format=gray,') + `scale=${SW}:${SH}`
  const d = run(['-nostdin','-v','error','-i',path,'-vf',vf,'-f','rawvideo','-pix_fmt','gray','-'])
  if (d.length < SW * SH) return null

  let isInk
  if (alpha) {
    isInk = (v) => v > 64
  } else {
    const bg = Math.max(d[0], d[SW-1], d[(SH-1)*SW], d[SH*SW-1])
    if (bg < 200) return null        // art on a dark ground: leave it alone
    isInk = (v) => v < bg - 40
  }

  let x0 = SW, y0 = SH, x1 = -1, y1 = -1, ink = 0
  for (let y = 0; y < SH; y++) {
    for (let x = 0; x < SW; x++) {
      if (!isInk(d[y*SW + x])) continue
      ink++
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
    }
  }
  if (x1 < 0) return null

  const w = BOX_W * (x1 - x0 + 1) / SW
  const h = BOX_H * (y1 - y0 + 1) / SH
  // Empty space either side, as a fraction of the drawn width.
  const left = x0 / SW
  const right = (SW - 1 - x1) / SW
  return {
    w, left, right, canvasRatio,
    mass: Math.sqrt(w * h),
    ink: ink * (BOX_W*BOX_H) / (SW*SH),
  }
}

/**
 * Logos that are the same lockup with a different name on it. Measuring them
 * independently gives each a slightly different multiplier, and side by side
 * that difference is the only thing you see. Each group is pinned to one
 * value, the median of its members.
 *
 * Only for artwork that genuinely shares a design. Grouping by brand would
 * be wrong -- the Prestige logos run from a narrow vertical lockup to a wide
 * wordmark, and they need different multipliers for exactly that reason.
 */
/**
 * Hand-set multipliers, for the cases measurement reads wrong.
 *
 * The three measures all assume a logo is line work on a clear ground. A
 * solid tile breaks that: 99acres is white type reversed out of a filled
 * blue square, so it inks heavily, fills its box completely, and still gets
 * pushed up by the width term because a square is narrow. On screen it then
 * reads as a slab next to everything else. 1 leaves it at the base height,
 * which is plenty for a shape that solid.
 */
const OVERRIDES = {
  '99acres.webp': 1,
}

const SAME_LOCKUP = [
  ['Homeland Regalia.webp', 'Homeland Infinia.webp'],
]

const files = readdirSync(DIR).filter((f) => /\.(webp|png|jpe?g)$/i.test(f))
const measured = []
for (const f of files) {
  const m = measure(join(DIR, f))
  if (m) measured.push({ file: f, ...m })
}

const median = (xs) => [...xs].sort((a,b) => a-b)[Math.floor(xs.length/2)]
const tMass  = median(measured.map((m) => m.mass))
const tInk   = median(measured.map((m) => m.ink))
const tWidth = median(measured.map((m) => m.w))

const scales = {}
for (const m of measured) {
  const s = Math.max(
    Math.sqrt(tMass / m.mass),
    Math.sqrt(tInk / m.ink),
    Math.sqrt(tWidth / m.w),
  )
  const clamped = OVERRIDES[m.file] ?? Math.min(MAX_SCALE, Math.max(1, s))
  // In units of the element's own height, so one number survives every
  // breakpoint and every scale multiplier.
  const ml = Number((m.canvasRatio * m.left).toFixed(3))
  const mr = Number((m.canvasRatio * m.right).toFixed(3))
  const entry = {}
  if (clamped > 1.02) entry.s = Number(clamped.toFixed(2))
  if (ml > 0.01) entry.ml = ml
  if (mr > 0.01) entry.mr = mr
  if (Object.keys(entry).length) scales[m.file] = entry
}

// Pin each shared lockup to one value so siblings cannot drift apart.
for (const group of SAME_LOCKUP) {
  const vals = group.map((f) => scales[f]?.s ?? 1).sort((a, b) => a - b)
  if (!vals.length) continue
  const pinned = Number(vals[Math.floor(vals.length / 2)].toFixed(2))
  for (const f of group) {
    if (!scales[f]) scales[f] = {}
    if (pinned > 1.02) scales[f].s = pinned
    else delete scales[f].s
  }
  console.log(`pinned ${group.join(' + ')} to ${pinned}`)
}

writeFileSync(OUT, JSON.stringify(scales, null, 2) + '\n')
console.log(`measured ${measured.length} · target mass ${tMass.toFixed(1)}, ink ${tInk.toFixed(0)}, width ${tWidth.toFixed(0)}`)
console.log(`${Object.keys(scales).length} logos carry a scale or margin -> ${OUT}`)
