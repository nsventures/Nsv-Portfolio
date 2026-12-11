#!/usr/bin/env node
/**
 * Works out how much each client logo needs scaling so they read at one size,
 * and writes scripts/logo-scales.json.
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
 *
 * So each logo is measured twice -- the bounding box of its mark, and the
 * number of pixels it actually inks -- and takes whichever scale is larger.
 * Nothing is ever scaled down; the point is to lift the quiet ones.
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
  const pix = execFileSync('ffprobe', ['-v','error','-select_streams','v:0',
    '-show_entries','stream=pix_fmt','-of','csv=p=0', path], { encoding:'utf8' }).trim()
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
  return { mass: Math.sqrt(w * h), ink: ink * (BOX_W*BOX_H) / (SW*SH) }
}

const files = readdirSync(DIR).filter((f) => /\.(webp|png|jpe?g)$/i.test(f))
const measured = []
for (const f of files) {
  const m = measure(join(DIR, f))
  if (m) measured.push({ file: f, ...m })
}

const median = (xs) => [...xs].sort((a,b) => a-b)[Math.floor(xs.length/2)]
const tMass = median(measured.map((m) => m.mass))
const tInk  = median(measured.map((m) => m.ink))

const scales = {}
for (const m of measured) {
  const s = Math.max(Math.sqrt(tMass / m.mass), Math.sqrt(tInk / m.ink))
  const clamped = Math.min(MAX_SCALE, Math.max(1, s))
  if (clamped > 1.02) scales[m.file] = Number(clamped.toFixed(2))
}

writeFileSync(OUT, JSON.stringify(scales, null, 2) + '\n')
console.log(`measured ${measured.length} · target mass ${tMass.toFixed(1)}, ink ${tInk.toFixed(0)}`)
console.log(`scaled ${Object.keys(scales).length} logos -> ${OUT}`)
