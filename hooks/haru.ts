import { along, beam, blend, blossom, circle, curve, fall, fallStyle, fleck, frame, glow, H, LEAF, litter, makeRandom, palette, PETAL, place, rays, ridge, stars, swirl, vertical, W } from './draw'
import type { Fall, Five, Level, Point, Stage } from './draw'

// 春。昼は桜の朝、夜はぼんぼりの灯る夜桜。使うほど花が散り、葉桜になる。使い切ると花嵐が渦を巻く。
const KEEP: Five = [1, 0.85, 0.58, 0.26, 0.05]
const GREEN: Five = [0, 0.1, 0.32, 0.7, 1]
const NEAR: Five = [8, 18, 28, 14, 4]
const FAR: Five = [12, 22, 30, 16, 5]
const CARPET: Five = [0, 24, 70, 120, 130]
const BRANCHES: readonly (readonly [number, readonly Point[]])[] = [
  [13, [[1660, 40], [1500, 140], [1340, 165], [1190, 245]]],
  [7, [[1480, 148], [1440, 270], [1380, 360]]],
  [6, [[1340, 165], [1250, 118], [1150, 128]]],
  [9, [[1660, 250], [1560, 330], [1515, 460]]],
  [10, [[-60, 90], [90, 170], [210, 165], [310, 230]]],
  [6, [[90, 170], [135, 280], [120, 380]]],
]

function flowers(seed: number, keep: number, green: number): { clumps: string; pale: string; deep: string; hearts: string; leaves: string } {
  const r = makeRandom(seed)
  const q = makeRandom(seed + 7)
  let leaves = ''
  let clumps = ''
  let pale = ''
  let deep = ''
  let hearts = ''

  for (const [, points] of BRANCHES) {
    for (const [x, y] of along(points, 29)) {
      const clump = circle(x + (r() - 0.5) * 56, y + (r() - 0.5) * 52, 9 + r() * 11)

      if (q() < keep) clumps += clump
      for (let i = 0; i < 2; i++) {
        const bx = x + (r() - 0.5) * 62
        const by = y + (r() - 0.5) * 58
        const d = blossom(bx, by, 10 + r() * 7, r() * 72)

        const isPale = r() < 0.62
        const isKept = q() < keep
        const isGreen = q() < green
        const leaf = place(LEAF, bx + (q() - 0.5) * 26, by + (q() - 0.5) * 26, 17 + q() * 12, 110 + q() * 140)

        if (isGreen) leaves += leaf
        if (!isKept) continue
        if (isPale) pale += d
        else deep += d
        hearts += circle(bx, by, 1.8)
      }
    }
  }

  return { clumps, pale, deep, hearts, leaves }
}

const PETALS: readonly Fall[] = [
  { name: 'petal-a', seconds: 24, vx: -160, sway: 34 },
  { name: 'petal-b', seconds: 36, vx: -90, sway: -26 },
]

const lantern = (x: number, y: number): string =>
  `<ellipse class="night" cx="${x}" cy="${y}" rx="190" ry="170" fill="url(#h-lamp)"/>` +
  `<path class="s-post" d="M${x} ${y + 40}V${H + 20}" stroke-width="7"/>` +
  `<path class="f-paper" d="M${x - 30} ${y - 40}h60l-9 80h-42z"/><path class="s-post" d="M${x - 35} ${y - 41}h70M${x - 23} ${y + 41}h46M${x} ${y - 40}v80" stroke-width="3" fill="none"/>`

const COLORS = {
    top: ['#dcebf5', '#150f20'],
    mid: ['#f7e7ee', '#2a1a35'],
    low: ['#fdf2ee', '#4a2b47'],
    far: ['#cfdccf', '#2b2038'],
    near: ['#b5cca8', '#1d1628'],
    front: ['#9dbd8b', '#140f1c'],
    bark: ['#7a5a52', '#1c1118'],
    clump: ['#f8cfdc', '#a85f88'],
    pale: ['#fff0f4', '#f3c6d9'],
    deep: ['#f5b3c8', '#d98ab0'],
    heart: ['#d9738f', '#a34f78'],
    sun: ['#fff7df', '#fbf1e2'],
    paper: ['#fff6ec', '#ffd9a0'],
    post: ['#8a6a58', '#2a1a1e'],
    lamp: ['#ffd9a0', '#ffb765'],
    leaf: ['#8fbf5f', '#4f7d4a'],
} as const

// 葉桜のころの色
const FRESH = {
  top: ['#d3ecf6', '#0d1420'],
  mid: ['#eaf5e6', '#182a2e'],
  low: ['#f6faea', '#2c4538'],
  far: ['#c3dcc0', '#1c2f30'],
  near: ['#a3c98a', '#152522'],
  front: ['#86b56a', '#0e1916'],
} as const

// 使い切ったとき
const STORM = {
  top: ['#f3b6d3', '#1a0b33'],
  mid: ['#fbd3df', '#4a1758'],
  low: ['#fff0dc', '#a33d74'],
  far: ['#e5b7cd', '#4b1d55'],
  near: ['#d795b5', '#331341'],
  front: ['#c97ba2', '#200b2c'],
  clump: ['#ffc4da', '#d76aa0'],
  pale: ['#fff6fa', '#ffd9e8'],
  deep: ['#f58db5', '#ff8fbe'],
  heart: ['#d9507f', '#b83a78'],
  sun: ['#fffbe9', '#fff0e4'],
  whirl: ['#ee7fab', '#ff9cc6'],
  foam: ['#ffffff', '#ffe3ef'],
} as const

/** 満開の枝の下で、光の輪のまわりを花びらが渦になって回る。 */
function storm(): string {
  const bloom = flowers(21, 0.74, 0)
  const [x, y] = [430, 250]
  const petals = (seed: number, count: number, size: number): string =>
    swirl(seed, { x, y, count, near: 165, far: 1180, arms: 4, turns: 0.85 }, (px, py, a, t, r) =>
      fleck(px, py, size * (0.6 + t * 0.9) + r() * 4, a + (r() - 0.5) * 70))

  return frame(
    palette({ ...COLORS, ...STORM }) +
      PETALS.map(p => fallStyle({ ...p, seconds: p.seconds * 0.6 })).join('') +
      `.spin, .spin-slow, .spin-back, .bloom { transform-origin: ${x}px ${y}px }
.spin { animation: spin 80s linear infinite }
.spin-slow { animation: spin 130s linear infinite }
.spin-back { animation: spin 170s linear infinite reverse }
.bloom { animation: bloom 14s ease-in-out infinite alternate }
@keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
@keyframes bloom { from { transform: scale(1) } to { transform: scale(1.14) } }
`,
    vertical('h-sky', ['top', 'mid', 'low']) + glow('h-sun', 'sun', 0.95) + glow('h-lamp', 'lamp', 0.6) + beam('h-beam', 'sun', x, y, 1100, 0.34),
    `<rect width="${W}" height="${H}" fill="url(#h-sky)"/>
<path class="night f-pale" d="${stars(3, 90, 620)}"/>
<path class="spin-back" d="${rays(6, x, y, 40, 1800, 22)}" fill="url(#h-beam)"/>
<circle class="bloom" cx="${x}" cy="${y}" r="470" fill="url(#h-sun)"/><circle class="f-sun" cx="${x}" cy="${y}" r="104"/>
<path class="f-far" d="${ridge(4, 800, 90, 210)}"/>
<path class="f-near" d="${ridge(9, 890, 70, 170)}"/>
<path class="f-front" d="${ridge(15, 936, 30, 140)}"/>
<path class="f-pale" d="${litter(88, 110, 900, PETAL, 10)}" opacity=".9"/>
${lantern(112, 800)}${lantern(1496, 790)}
<g class="spin-slow"><path class="f-foam" d="${petals(12, 190, 11)}" opacity=".8"/></g>
<g class="spin"><path class="f-whirl" d="${petals(45, 170, 16)}" opacity=".92"/></g>
<g fill="none" stroke-linecap="round">${BRANCHES.map(([w, p]) => `<path class="s-bark" d="${curve(p)}" stroke-width="${w}"/>`).join('')}</g>
<path class="f-clump" d="${bloom.clumps}" opacity=".55"/>
<path class="f-deep" d="${bloom.deep}"/>
<path class="f-pale" d="${bloom.pale}"/>
<path class="f-heart" d="${bloom.hearts}"/>
${fall(PETALS[1]!, 31, 22, (px, py, r) => place(PETAL, px, py, 10 + r() * 5, r() * 360), 'fill="#ffc4da" opacity=".8"')}
${fall(PETALS[0]!, 57, 16, (px, py, r) => place(PETAL, px, py, 20 + r() * 14, r() * 360), 'fill="#ffd3e2" opacity=".92"')}`,
  )
}

export function haru(stage: Stage): string {
  return stage === 5 ? storm() : season(stage)
}

function season(stage: Level): string {
  const bloom = flowers(21, KEEP[stage], GREEN[stage])

  return frame(
  palette(blend(COLORS, FRESH, stage / 4)) +
    PETALS.map(fallStyle).join(''),
  vertical('h-sky', ['top', 'mid', 'low']) + glow('h-sun', 'sun', 0.8) + glow('h-lamp', 'lamp', 0.5),
  `<rect width="${W}" height="${H}" fill="url(#h-sky)"/>
<path class="night f-pale" d="${stars(3, 60, 480)}"/>
<circle cx="430" cy="170" r="200" fill="url(#h-sun)"/><circle class="f-sun" cx="430" cy="170" r="46"/>
<path class="f-far" d="${ridge(4, 800, 90, 210)}"/>
<path class="f-near" d="${ridge(9, 890, 70, 170)}"/>
<path class="f-front" d="${ridge(15, 936, 30, 140)}"/>
<path class="f-pale" d="${litter(88, CARPET[stage], 916, PETAL, 8)}" opacity=".8"/>
${lantern(112, 800)}${lantern(1496, 790)}
<g fill="none" stroke-linecap="round">${BRANCHES.map(([w, p]) => `<path class="s-bark" d="${curve(p)}" stroke-width="${w}"/>`).join('')}</g>
<path class="f-leaf" d="${bloom.leaves}"/>
<path class="f-clump" d="${bloom.clumps}" opacity=".5"/>
<path class="f-deep" d="${bloom.deep}"/>
<path class="f-pale" d="${bloom.pale}"/>
<path class="f-heart" d="${bloom.hearts}"/>
${fall(PETALS[1]!, 31, FAR[stage], (x, y, r) => place(PETAL, x, y, 8 + r() * 4, r() * 360), 'fill="#f3b4c9" opacity=".6"')}
${fall(PETALS[0]!, 57, NEAR[stage], (x, y, r) => place(PETAL, x, y, 12 + r() * 6, r() * 360), 'fill="#f7c3d4" opacity=".85"')}`,
  )
}
