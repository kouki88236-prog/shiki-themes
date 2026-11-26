import { along, beam, blend, breathing, circle, curve, fall, fallStyle, fleck, floret, frame, glow, grass, H, litter, makeRandom, palette, PETAL, place, rays, ridge, SPARK, stars, swirl, turning, TURNING, vertical, W } from './draw'
import type { Fall, Five, Level, Pair, Point, Stage } from './draw'

// 2月。残雪の庭に梅がほころぶ。灯籠には節分の灯り。使うほど雪が融けて花が開き、散っていく。使い切ると、福豆と花が光になって弾ける。
const OPEN: Five = [0.12, 0.35, 0.68, 1, 0.62]
const SNOW: Five = [1, 0.8, 0.55, 0.28, 0.06]
const FLAKES: Five = [26, 14, 6, 0, 0]
const PETALS: Five = [0, 0, 4, 12, 26]
const CARPET: Five = [0, 0, 10, 46, 110]
const SPRING: Five = [0, 0.2, 0.45, 0.75, 1]

// 古木らしく、折れ曲がりながら伸びる
const TRUNK: readonly (readonly [number, readonly Point[]])[] = [
  [46, [[-40, 1010], [40, 860], [24, 720], [92, 590]]],
  [26, [[92, 590], [70, 470], [150, 380], [132, 280]]],
  [17, [[92, 590], [200, 540], [250, 452], [370, 430]]],
  [13, [[132, 280], [196, 200], [180, 110], [252, 40]]],
  [11, [[132, 280], [50, 220], [30, 120], [-40, 70]]],
  [9, [[250, 452], [300, 380], [290, 300]]],
  [8, [[150, 380], [240, 330], [330, 346]]],
  [8, [[24, 720], [-40, 660]]],
]
const OVER: readonly (readonly [number, readonly Point[]])[] = [
  [15, [[1660, 150], [1540, 130], [1470, 200], [1370, 170]]],
  [8, [[1470, 200], [1420, 270], [1430, 350]]],
  [7, [[1540, 130], [1490, 70], [1420, 60]]],
  [8, [[1660, 300], [1580, 320], [1530, 400]]],
  [6, [[1370, 170], [1310, 200], [1250, 180]]],
]
// 梅の小枝はまっすぐ上へ立つ
const TWIGS: readonly (readonly [Point, Point])[] = [
  [[200, 540], [214, 430]], [[290, 446], [318, 250]], [[370, 430], [412, 330]], [[330, 346], [366, 236]], [[110, 420], [60, 350]], [[180, 120], [140, 20]], [[252, 40], [296, -30]], [[90, 600], [20, 560]],
  [[1400, 180], [1380, 70]], [[1300, 196], [1282, 96]], [[1250, 180], [1206, 108]], [[1500, 170], [1512, 60]], [[1560, 130], [1590, 30]], [[1430, 320], [1392, 262]], [[1556, 360], [1520, 296]],
]

const WOOD = [...TRUNK, ...OVER]

function flowers(seed: number, open: number): { red: string; rose: string; white: string; hearts: string; buds: string; pins: string } {
  const r = makeRandom(seed)
  const q = makeRandom(seed + 9)
  const out = { red: '', rose: '', white: '', hearts: '', buds: '', pins: '' }
  const spots = [...WOOD.filter(([w]) => w < 30).map(([, p]) => p), ...TWIGS].flatMap(p => along(p, 24))

  for (const [x, y] of spots) {
    const bx = x + (r() - 0.5) * 34
    const by = y + (r() - 0.5) * 34
    const size = 13 + r() * 8
    const a = r() * 72
    const kind = r()

    if (q() > open) {
      out.buds += circle(bx, by, 4 + r() * 3)
      continue
    }
    const d = floret(bx, by, size, a, 5, 1.5)

    if (kind < 0.45) out.red += d
    else if (kind < 0.75) out.rose += d
    else out.white += d
    out.hearts += circle(bx, by, size * 0.15)
    for (let k = 0; k < 7; k++) {
      const t = ((a + k * 51.4) * Math.PI) / 180

      out.pins += `M${Math.round(bx)} ${Math.round(by)}l${Math.round(Math.cos(t) * size * 0.5)} ${Math.round(Math.sin(t) * size * 0.5)}`
    }
  }

  return out
}

const paint = (open: number): string => {
  const f = flowers(27, open)

  return `<path class="f-bud" d="${f.buds}"/><path class="f-rose" d="${f.rose}"/><path class="f-white" d="${f.white}"/><path class="f-red" d="${f.red}"/><path class="s-pin" d="${f.pins}" stroke-width="1.2"/><path class="f-pin" d="${f.hearts}"/>`
}

const wood = (snow: number): string =>
  `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${WOOD.map(([w, p]) => `<path class="s-bark" d="${curve(p)}" stroke-width="${w}"/>`).join('')}<path class="s-bark" d="${TWIGS.map(t => curve(t)).join('')}" stroke-width="4"/>` +
  (snow > 0.2 ? `<g class="s-snow" opacity="${Math.min(1, snow * 1.2)}">${WOOD.filter(([w]) => w < 30).map(([w, p]) => `<path d="${curve(p.map(([x, y]): Point => [x, Math.round(y - w * 0.42)]))}" stroke-width="${Math.round(w * 0.5 * snow * 10) / 10}"/>`).join('')}</g>` : '') +
  '</g>'

/** 枝のうぐいす。 */
const BIRD = `<g class="bird"><path class="f-bird2" d="M324 398l-74 46l10 -26l42 -34z"/><path class="f-bird" d="M276 412Q288 362 342 356Q352 334 376 336Q398 340 396 362L412 368L394 374Q384 416 334 424Q296 428 276 412Z"/><path class="f-belly" d="M392 374Q382 414 334 424Q316 425 304 421Q352 412 366 372Q380 380 392 374Z"/><path class="f-bird2" d="M288 408Q310 376 350 380Q344 408 306 416Z"/><circle class="f-eye" cx="380" cy="356" r="4.5"/><path class="s-belly" d="M366 348q12 -8 24 2" stroke-width="3" fill="none"/><path class="s-eye" d="M336 424l4 14M352 420l6 14" stroke-width="3.5"/></g>`

/** 雪をかぶった石灯籠。 */
function lantern(x: number, y: number, snow: number): string {
  const s = Math.round(snow * 24)

  return (
    `<ellipse cx="${x}" cy="${y - 98}" rx="210" ry="190" fill="url(#u-lamp)"/>` +
    `<path class="f-stone2" d="M${x - 56} ${y + 60}h112l12 34h-136zM${x - 22} ${y - 34}h44l6 96h-56z"/><path class="f-stone" d="M${x - 60} ${y - 56}h120l-14 26h-92zM${x - 46} ${y - 140}h92v86h-92z"/><path class="f-lamp" d="M${x - 28} ${y - 128}h56v62h-56z"/><path class="s-stone" d="M${x} ${y - 128}v62M${x - 28} ${y - 97}h56" stroke-width="5"/>` +
    `<path class="f-stone2" d="M${x - 100} ${y - 132}Q${x - 50} ${y - 152} ${x - 34} ${y - 200}h68Q${x + 50} ${y - 152} ${x + 100} ${y - 132}l-8 14h-184z"/><path class="f-stone" d="M${x - 16} ${y - 204}q-8 -22 16 -44q24 22 16 44z"/>` +
    (s > 2 ? `<path class="f-snow" d="M${x - 102} ${y - 134}Q${x - 52} ${y - 154} ${x - 36} ${y - 202}Q${x} ${y - 206 - s} ${x + 36} ${y - 202}Q${x + 52} ${y - 154} ${x + 102} ${y - 134}q-14 ${s * 0.7} -30 2q-18 ${s} -40 0q-24 ${s} -50 0q-24 ${s * 0.8} -44 -2q-18 ${s * 0.6} -40 0z" opacity="${Math.min(1, snow * 1.6)}"/>` : '')
  )
}

/** 残雪。地面のところどころに白く残る。 */
function patches(seed: number, snow: number): string {
  const r = makeRandom(seed)
  let d = ''

  for (let i = 0; i < 26; i++) {
    const x = r() * W
    const y = 862 + r() * 130
    const w = (70 + r() * 170) * snow
    const keep = r() < snow + 0.15

    if (keep && w > 14) d += `M${Math.round(x - w)} ${Math.round(y)}q${Math.round(w * 0.4)} ${-Math.round(w * 0.2)} ${Math.round(w)} ${-Math.round(w * 0.1)}t${Math.round(w)} ${Math.round(w * 0.1)}q${-Math.round(w)} ${Math.round(w * 0.22)} ${-Math.round(w * 2)} 0z`
  }

  return d
}

const COLORS: Record<string, Pair> = {
  top: ['#b9cfe2', '#0a0f22'],
  mid: ['#dfe6ec', '#1b2140'],
  low: ['#f6ece6', '#453a5c'],
  far: ['#c3cfd8', '#283052'],
  hill: ['#d9e1e5', '#2f3658'],
  ground: ['#c6cbb9', '#1d2136'],
  snow: ['#ffffff', '#aebbdc'],
  blade: ['#a3ab86', '#151a2c'],
  bark: ['#5d4a44', '#161019'],
  red: ['#d63a5e', '#b8395e'],
  rose: ['#f08aa4', '#d9709a'],
  white: ['#fffafa', '#ecd9e6'],
  bud: ['#b8304f', '#8a2f4f'],
  pin: ['#ffe29a', '#ffd98a'],
  stone: ['#9ba3a6', '#2c3148'],
  stone2: ['#808a8e', '#1f2438'],
  lamp: ['#ffe6b0', '#ffc46b'],
  sun: ['#fffaf0', '#f3eefc'],
  bird: ['#8fa35a', '#5c6b45'],
  bird2: ['#70853f', '#465438'],
  belly: ['#e9ecd2', '#a3a892'],
  eye: ['#33301f', '#14120f'],
  star: ['#ffffff', '#e6ebff'],
}

// 雪が融けたころ
const THAW: Record<string, Pair> = {
  top: ['#aed3ea', '#0c0f22'],
  mid: ['#e6ecea', '#25203e'],
  low: ['#fdeee0', '#563a56'],
  far: ['#bccfc6', '#2b2c48'],
  hill: ['#c3d3ac', '#25293e'],
  ground: ['#a8be83', '#171d2a'],
  blade: ['#86a35f', '#101720'],
}

const LUCK: Record<string, Pair> = {
  top: ['#ef8f8a', '#170818'],
  mid: ['#ffc38f', '#5a1838'],
  low: ['#fff0bd', '#c05a3c'],
  far: ['#e8ab8f', '#5c2138'],
  hill: ['#d99a80', '#42162c'],
  ground: ['#b97f5f', '#250c1c'],
  blade: ['#a06a4a', '#1c0814'],
  bark: ['#54342c', '#16080e'],
  red: ['#d41f4c', '#e0325c'],
  rose: ['#ff7f9f', '#ff8aae'],
  white: ['#fffafa', '#ffe9f0'],
  sun: ['#fffce6', '#fff0c0'],
  stone: ['#a8938c', '#3a2436'],
  stone2: ['#8a7470', '#2a1828'],
  bean: ['#f0b640', '#ffd166'],
  bean2: ['#c98a24', '#d99a34'],
  gold: ['#fff6c4', '#fff0a8'],
}

const ground = (snow: number): string => `<path class="f-far" d="${ridge(8, 720, 120, 220)}"/>
<path class="f-hill" d="${ridge(14, 810, 80, 260)}"/>
<path class="f-ground" d="${ridge(37, 866, 30, 320)}"/><path class="f-blade" d="${grass(33, 900, 110, 40)}"/>
<path class="f-snow" d="${patches(61, snow)}" opacity=".92"/>`

// 丸みのある豆。中心をまたぐ閉じた曲線ひとつで描く
function bean(x: number, y: number, s: number, a: number): string {
  const t = (a * Math.PI) / 180
  const at = (px: number, py: number): string => `${Math.round((px * Math.cos(t) - py * Math.sin(t)) * s)} ${Math.round((px * Math.sin(t) + py * Math.cos(t)) * s)}`

  return `M${Math.round(x)} ${Math.round(y)}c${at(0.1, -1.1)} ${at(1.9, -1.1)} ${at(2, 0)}s${at(-1.9, 1.1)} ${at(-2, 0)}z`
}

/** 日輪から福豆がはじけ、梅の花が舞う。 */
function luck(): string {
  const [x, y] = [760, 300]
  const burst = (seed: number, count: number): string =>
    swirl(seed, { x, y, count, near: 190, far: 1100, arms: 9, turns: 0.32 }, (px, py, a, t, r) => bean(px, py, 8 + t * 13 + r() * 3, a + r() * 90))
  const bloom = (seed: number, count: number): string =>
    swirl(seed, { x, y, count, near: 230, far: 1150, arms: 5, turns: -0.5 }, (px, py, a, t, r) => floret(px, py, 12 + t * 18, a + r() * 72, 5, 1.5))
  const r = makeRandom(19)
  const petals: Fall = { name: 'petal', seconds: 20, vx: -130, sway: 36 }
  let twinkles = ''

  for (let i = 0; i < 54; i++) twinkles += place(SPARK, r() * W, r() * 820, 6 + r() * 14, 0)

  return frame(
    palette({ ...COLORS, ...LUCK }) +
      TURNING +
      turning('rays', x, y, 170) +
      turning('spin', x, y, 110) +
      turning('spin-back', x, y, -150) +
      breathing('glow', x, y, 10, 1.14) +
      breathing('throb', x, y, 24, 1.08) +
      fallStyle(petals) +
      `.twinkle { animation: twinkle 7s ease-in-out infinite alternate }
@keyframes twinkle { from { opacity: .95 } to { opacity: .4 } }
.ring { animation: ring 16s ease-out infinite; transform-origin: ${x}px ${y}px }
.ring-late { animation-delay: -8s }
@keyframes ring { 0% { transform: scale(.8); opacity: 0 } 25% { opacity: .6 } 100% { transform: scale(4.4); opacity: 0 } }
`,
    vertical('u-sky', ['top', 'mid', 'low']) + glow('u-sun', 'sun', 1) + glow('u-lamp', 'lamp', 0.8) + beam('u-beam', 'sun', x, y, 1250, 0.5),
    `<rect width="${W}" height="${H}" fill="url(#u-sky)"/>
<path class="night f-star" d="${stars(8, 130, 640)}"/>
<path class="rays" d="${rays(6, x, y, 40, 1800, 32)}" fill="url(#u-beam)"/>
<circle class="glow" cx="${x}" cy="${y}" r="480" fill="url(#u-sun)"/>
<g fill="none"><circle class="ring s-gold" cx="${x}" cy="${y}" r="150" stroke-width="6" opacity=".45"/><circle class="ring ring-late s-gold" cx="${x}" cy="${y}" r="150" stroke-width="6" opacity=".25"/></g>
<circle class="f-sun" cx="${x}" cy="${y}" r="120"/>
${ground(0)}
<path class="f-rose" d="${litter(88, 44, 880, PETAL, 11)}" opacity=".9"/>
<g class="spin-back"><path class="f-rose" d="${bloom(12, 30)}" opacity=".9"/><path class="f-white" d="${bloom(71, 26)}" opacity=".95"/></g>
<g class="throb"><g class="spin"><path class="f-bean2" d="${burst(45, 90)}"/><path class="f-bean" d="${burst(91, 100)}"/></g></g>
<path class="twinkle f-gold" d="${twinkles}"/>
${lantern(1490, 880, 0)}
${wood(0)}${paint(1)}${BIRD}
<g class="f-red">${fall(petals, 31, 34, (px, py, q) => fleck(px, py, 13 + q() * 9, q() * 360), 'opacity=".85"')}</g>`,
  )
}

export function ume(stage: Stage): string {
  return stage === 5 ? luck() : season(stage)
}

function season(stage: Level): string {
  const snow = SNOW[stage]
  const flake: Fall = { name: 'flake', seconds: 30, vx: -60, sway: 26 }
  const petal: Fall = { name: 'petal', seconds: 28, vx: -140, sway: 34 }

  return frame(
    palette(blend(COLORS, THAW, SPRING[stage])) +
      fallStyle(flake) +
      fallStyle(petal) +
      `.bird { transform-origin: 336px 430px; animation: bird 9s ease-in-out infinite alternate }
@keyframes bird { from { transform: rotate(-2deg) } to { transform: rotate(4deg) } }
.lamp { animation: lamp 9s ease-in-out infinite alternate }
@keyframes lamp { from { opacity: 1 } to { opacity: .8 } }
`,
    vertical('u-sky', ['top', 'mid', 'low']) + glow('u-sun', 'sun', 0.8) + glow('u-lamp', 'lamp', 0.6),
    `<rect width="${W}" height="${H}" fill="url(#u-sky)"/>
<path class="night f-star" d="${stars(8, 100, 560)}"/>
<circle cx="800" cy="190" r="230" fill="url(#u-sun)"/><circle class="f-sun" cx="800" cy="190" r="50"/>
${ground(snow)}
<path class="f-rose" d="${litter(88, CARPET[stage], 880, PETAL, 9)}" opacity=".85"/>
<g class="lamp">${lantern(1490, 880, snow)}</g>
${wood(snow)}${paint(OPEN[stage])}${BIRD}
<g class="f-snow">${fall(flake, 31, FLAKES[stage], (x, y, r) => circle(x, y, 3 + r() * 4), 'opacity=".85"')}</g>
<g class="f-rose">${fall(petal, 57, PETALS[stage], (x, y, r) => place(PETAL, x, y, 10 + r() * 6, r() * 360), 'opacity=".9"')}</g>`,
  )
}
