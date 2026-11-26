import { beam, blend, circle, fall, fallStyle, fireflies, floret, FLY, frame, glow, grass, H, makeRandom, palette, place, rays, ridge, SPARK, stars, swaying, turning, TURNING, vertical, W } from './draw'
import type { Fall, Five, Level, Pair, Point, Stage } from './draw'

// 6月。池のほとりの紫陽花と雨。夜は蛍。使うほど雨脚が強まり、花の色が青から紅へ移る。使い切ると雨があがって虹が架かり、夜は蛍が舞い上がる。
const DRIZZLE: Five = [0, 30, 60, 90, 120]
const POUR: Five = [0, 0, 14, 60, 100]
const RINGS: Five = [1, 3, 5, 7, 9]
const FLIES: Five = [26, 18, 12, 5, 0]
const DIM: Five = [0, 0.3, 0.55, 0.8, 1]
const RAIN: readonly Fall[] = [
  { name: 'rain-a', seconds: 5, vx: -90, sway: 0 },
  { name: 'rain-b', seconds: 7.5, vx: -90, sway: 0 },
]

type Head = readonly [x: number, y: number, size: number, tint: 0 | 1 | 2]

const HEADS: readonly Head[] = [
  [64, 770, 84, 1],
  [214, 838, 96, 0],
  [352, 912, 74, 2],
  [70, 946, 88, 0],
  [1352, 926, 78, 1],
  [1490, 872, 92, 0],
  [1580, 770, 70, 2],
  [1596, 966, 86, 1],
]

// 大きな葉。縁に浅いぎざぎざ
const LEAVES: readonly (readonly [number, number, number, number])[] = [
  [150, 800, 150, 62], [20, 840, 140, -40], [300, 880, 150, 70], [250, 930, 130, 130], [130, 900, 150, 20], [420, 960, 120, 80], [0, 720, 120, 30], [380, 850, 100, 40], [150, 990, 130, -80],
  [1400, 900, 140, -60], [1290, 960, 120, -78], [1540, 830, 140, -35], [1440, 960, 140, -100], [1560, 900, 130, 60], [1610, 720, 110, -50], [1300, 890, 100, -40], [1500, 990, 140, 80],
]

function leaf(x: number, y: number, size: number, degrees: number): { blade: string; veins: string } {
  const teeth = 7
  const side = (s: 1 | -1): Point[] =>
    Array.from({ length: teeth * 2 }, (_, i): Point => {
      const t = (i + 1) / (teeth * 2)

      return [s * (Math.sin(Math.PI * t ** 0.85) * 0.4 + (i % 2 === 0 ? 0.035 : 0)) * 1, -t]
    })

  return {
    blade: place([['M', [0, 0]], ['L', ...side(1), ...side(-1).reverse()], ['Z']], x, y, size, degrees),
    veins: place(
      [['M', [0, 0]], ['L', [0, -0.94]], ...[0.22, 0.42, 0.62].flatMap(t => [['M', [0, -t]], ['L', [0.27, -t - 0.2]], ['M', [0, -t]], ['L', [-0.27, -t - 0.2]]] as const)] as const,
      x, y, size, degrees,
    ),
  }
}

/** 小花を丸く盛った花。外ほど濃く、上ほど明るい。 */
function heads(seed: number): string {
  const r = makeRandom(seed)
  let out = ''

  for (const [x, y, size, tint] of HEADS) {
    let deep = ''
    let pale = ''
    let hearts = ''

    for (let i = 0; i < 34; i++) {
      const a = i * 2.39996
      const l = Math.sqrt((i + 0.5) / 34) * size * 0.9
      const px = x + Math.cos(a) * l + (r() - 0.5) * 6
      const py = y + Math.sin(a) * l * 0.82 + (r() - 0.5) * 6
      const d = floret(px, py, size * 0.2 + r() * 4, r() * 90, 4, 1.25)

      if (py - y < (r() - 0.42) * size) pale += d
      else deep += d
      hearts += circle(px, py, 1.9)
    }
    out += `<ellipse class="f-base${tint}" cx="${x}" cy="${y}" rx="${size}" ry="${Math.round(size * 0.86)}"/><path class="f-deep${tint}" d="${deep}"/><path class="f-pale${tint}" d="${pale}"/><path class="f-heart" d="${hearts}"/>`
  }

  return out
}

function greens(): string {
  const all = LEAVES.map(([x, y, s, a]) => leaf(x, y, s, a))

  return `<path class="f-leaf" d="${all.filter((_, i) => i % 2 === 0).map(l => l.blade).join('')}"/><path class="f-leaf2" d="${all.filter((_, i) => i % 2 === 1).map(l => l.blade).join('')}"/><path class="s-vein" d="${all.map(l => l.veins).join('')}" stroke-width="2" fill="none" opacity=".55"/>`
}

const POND_Y = 800

/** 水面に広がる輪。 */
function rings(seed: number, count: number): string {
  const r = makeRandom(seed)
  let out = ''

  for (let i = 0; i < count; i++) {
    const x = Math.round(470 + (((i * 5) % 9) + r()) * 88)
    const y = Math.round(POND_Y + 34 + r() * 140)
    const w = Math.round(34 + (y - POND_Y) * 0.36)
    const ring = (k: number): string => `<ellipse cx="${x}" cy="${y}" rx="${Math.round(w * k)}" ry="${Math.round(w * k * 0.26)}"/>`

    out += `<g class="ring r${i % 3}" style="transform-origin:${x}px ${y}px">${ring(1)}${ring(0.55)}</g>`
  }

  return out
}

/** 軒のてるてる坊主。 */
const DOLL = `<g class="doll"><path class="s-cord" d="M1292 -40V92" stroke-width="3"/>
<path class="f-cloth2" d="M1256 250q8 -70 24 -98h24q16 28 24 98q-9 10 -18 2q-9 12 -18 2q-9 10 -18 0q-9 10 -18 -4z"/><path class="f-cloth" d="M1262 242q8 -62 22 -90h14q12 34 14 92q-8 6 -14 -1q-9 10 -17 1q-9 8 -19 -2z"/>
<circle class="f-cloth" cx="1292" cy="122" r="38"/><path class="s-ribbon" d="M1274 155q18 8 36 0" stroke-width="7" stroke-linecap="round" fill="none"/>
<path class="s-face" d="M1276 122q5 -7 10 0M1298 122q5 -7 10 0M1285 136q7 7 14 0" stroke-width="3" stroke-linecap="round" fill="none"/></g>`

/** 葉の上のかたつむり。 */
const SNAIL = `<g class="snail"><path class="f-snail" d="M286 792q4 -16 18 -16h66q14 -2 18 -24q10 2 8 20q-4 22 -24 22h-74q-10 2 -12 -2z"/><path class="s-snail" d="M388 754l-6 -20M394 754l8 -18" stroke-width="3.5" stroke-linecap="round"/><circle class="f-shell" cx="326" cy="752" r="32"/><path class="s-coil" d="M326 752q6 -10 14 -2q6 14 -10 20q-22 2 -24 -18q2 -24 26 -22q20 4 20 24" stroke-width="4" fill="none" stroke-linecap="round"/></g>`

const COLORS: Record<string, Pair> = {
  top: ['#9cc3dc', '#070f1c'],
  mid: ['#cfe0e8', '#12233a'],
  low: ['#eaf0ea', '#26445a'],
  far: ['#b4cccf', '#182f42'],
  hill: ['#92b5ab', '#12273a'],
  wood: ['#6f9c8c', '#0d1d2c'],
  pond: ['#a9cbd2', '#173247'],
  deep: ['#6ea3b0', '#081521'],
  wave: ['#f4fbfb', '#5d8ba6'],
  bank: ['#5f8f5c', '#0d1d20'],
  leaf: ['#4d8f58', '#163a34'],
  leaf2: ['#3c7c50', '#10302d'],
  vein: ['#a9d39a', '#3f6f60'],
  base0: ['#5f83c9', '#2c3f80'],
  deep0: ['#7fa4e2', '#4460ab'],
  pale0: ['#b9d4f7', '#7f9de0'],
  base1: ['#6b9bc4', '#27517c'],
  deep1: ['#93c3de', '#3f749f'],
  pale1: ['#d3ecf5', '#86b7d6'],
  base2: ['#7a7cc8', '#3a3780'],
  deep2: ['#9fa0e4', '#5a58ac'],
  pale2: ['#d4d3f8', '#9896dc'],
  heart: ['#fbf6d9', '#c9d8f0'],
  cord: ['#7c6a5c', '#5d6a78'],
  cloth: ['#ffffff', '#d5e0ee'],
  cloth2: ['#e3e9ec', '#9fb0c6'],
  ribbon: ['#d9536f', '#c96a86'],
  face: ['#5b4a48', '#2c3a4e'],
  snail: ['#d9bd94', '#8f8268'],
  shell: ['#b98a5c', '#6b5844'],
  coil: ['#8a5f3a', '#423628'],
  sun: ['#fffbe6', '#e8f1ff'],
  star: ['#ffffff', '#dcebff'],
  fly: ['#d9ff7a', '#c8f56a'],
  drop: ['#ffffff', '#bcd6ea'],
}

// 雨脚の強いころ
const WET: Record<string, Pair> = {
  top: ['#76899a', '#05080f'],
  mid: ['#9fafb8', '#0c1520'],
  low: ['#c5ced0', '#182836'],
  far: ['#93a7ab', '#101f2b'],
  hill: ['#769089', '#0c1a25'],
  wood: ['#577a70', '#08131c'],
  pond: ['#8fa8b0', '#0f2230'],
  deep: ['#5b7c88', '#050d15'],
  base0: ['#a4578f', '#5e2a62'],
  deep0: ['#c87fb4', '#8a4a8c'],
  pale0: ['#f0bcdc', '#cf8ac6'],
  base1: ['#8468b8', '#43357c'],
  deep1: ['#ab90d8', '#6a59a8'],
  pale1: ['#dccbf4', '#ac99dc'],
  base2: ['#bd5f83', '#6c2c4f'],
  deep2: ['#dd8aa8', '#9c4f74'],
  pale2: ['#f9cbd9', '#dc93b2'],
}

// 使い切ったとき
const CLEAR: Record<string, Pair> = {
  top: ['#6db8ea', '#050b22'],
  mid: ['#bfe4f4', '#12305a'],
  low: ['#fff3d0', '#2c6a78'],
  far: ['#b3d8cf', '#17405a'],
  hill: ['#85bf9d', '#113148'],
  wood: ['#5fa57c', '#0c2435'],
  pond: ['#a8dcec', '#1b5068'],
  deep: ['#62aecb', '#07182a'],
  leaf: ['#43a35a', '#1c5244'],
  leaf2: ['#2f8d4e', '#154338'],
  base0: ['#4a78d8', '#3550a8'],
  deep0: ['#6f9ef0', '#5676d4'],
  pale0: ['#b8d8ff', '#9ab8ff'],
  base1: ['#9b62c8', '#5c3a94'],
  deep1: ['#c08fe6', '#8a60c8'],
  pale1: ['#ecd2fb', '#cba6f2'],
  base2: ['#d65a92', '#8e3468'],
  deep2: ['#f08ab4', '#c25c94'],
  pale2: ['#ffd2e2', '#f4a6cc'],
  wave: ['#ffffff', '#8fd0d8'],
}

const back = (moonlit: boolean): string => `<path class="f-far" d="${ridge(5, 660, 110, 240)}"/>
<path class="f-hill" d="${ridge(17, 730, 80, 180)}"/>
<path class="f-wood" d="${ridge(29, 792, 46, 90)}"/>
<rect y="${POND_Y}" width="${W}" height="${H - POND_Y}" fill="url(#j-pond)"/>
<g class="swell s-wave" fill="none" stroke-linecap="round" stroke-width="2.5" opacity="${moonlit ? 0.8 : 0.45}"><path d="${waves(7, 34)}"/></g>`

function waves(seed: number, count: number): string {
  const r = makeRandom(seed)
  let d = ''

  for (let i = 0; i < count; i++) {
    const depth = r()
    const w = Math.round(30 + depth * 90)

    d += `M${Math.round(r() * W)} ${Math.round(POND_Y + 12 + depth * 180)}h${w}`
  }

  return d
}

const bank = `<path class="f-bank" d="M-20 830Q160 820 300 880T560 1020H-20ZM1620 840Q1480 830 1370 890T1120 1020H1620Z"/><path class="f-bank" d="${grass(12, 900, 60, 90, -20, 330)}${grass(15, 910, 50, 90, 1330, 1620)}"/>`

const STYLE =
  FLY +
  swaying('doll', 1292, -40, 8, -4, 4) +
  `.swell { animation: swell 16s ease-in-out infinite alternate }
@keyframes swell { from { transform: translate(0, 0) } to { transform: translate(-30px, 0) } }
.ring { animation: ring 9s ease-out infinite }
.r1 { animation-delay: -3s }
.r2 { animation-delay: -6s }
@keyframes ring { 0% { transform: scale(.2); opacity: 0 } 20% { opacity: .75 } 100% { transform: scale(1.7); opacity: 0 } }
.snail { animation: snail 40s ease-in-out infinite alternate }
@keyframes snail { from { transform: translate(0, 0) } to { transform: translate(22px, 2px) } }
`

const HUES = ['#ff6b6b', '#ff9f45', '#ffd84d', '#7fdc7a', '#4fc3f0', '#5f84ee', '#a678e8']

/** 虹。副虹は色の順が逆になる。 */
const rainbow = (x: number, y: number, r: number, width: number, order: readonly string[]): string =>
  order.map((c, i) => `<circle cx="${x}" cy="${y}" r="${r - i * width}" stroke="${c}" stroke-width="${width + 0.6}"/>`).join('')

/** 雨あがり。池の上に虹が二重に架かり、夜は蛍が渦を巻いて昇る。 */
function bow(): string {
  const [x, y] = [800, 830]
  const r = makeRandom(91)
  let swarm = ''

  for (let i = 0; i < 74; i++) {
    const t = r()
    const a = t * 9 + r() * 0.7
    const l = 90 + t * 620
    const px = Math.round(800 + Math.cos(a) * l)
    const py = Math.round(800 - t * 760 + Math.sin(a) * l * 0.16)
    const s = Math.round(16 + r() * 22)

    swarm += `<g class="fly-${i % 3}"><circle cx="${px}" cy="${py}" r="${s}" fill="url(#j-fly)"/><circle cx="${px}" cy="${py}" r="${Math.max(2, Math.round(s * 0.13))}" fill="#f6ffc4"/></g>`
  }
  const sparkle = (seed: number, count: number): string => {
    const q = makeRandom(seed)

    return Array.from({ length: count }, () => place(SPARK, q() * W, 40 + q() * 720, 5 + q() * 12, 0)).join('')
  }
  const drip: Fall = { name: 'drip', seconds: 26, vx: -60, sway: 10 }

  return frame(
    palette({ ...COLORS, ...CLEAR }) +
      STYLE +
      TURNING +
      turning('beams', 800, 120, 200) +
      fallStyle(drip) +
      `.bow { animation: bow 14s ease-in-out infinite alternate }
@media (prefers-color-scheme: dark) { .arcs { opacity: .5 } .beams { opacity: .55 } }
@keyframes bow { from { opacity: .95 } to { opacity: .6 } }
.twinkle { animation: twinkle 7s ease-in-out infinite alternate }
.twinkle-late { animation: twinkle 9s ease-in-out infinite alternate-reverse }
@keyframes twinkle { from { opacity: .95 } to { opacity: .25 } }
`,
    vertical('j-sky', ['top', 'mid', 'low']) + vertical('j-pond', ['pond', 'deep']) + glow('j-fly', 'fly', 0.7) + glow('j-sun', 'sun', 0.8) + beam('j-beam', 'sun', 800, 120, 1100, 0.35) + `<clipPath id="j-water"><path d="M0 ${POND_Y}h${W}v300h${-W}z"/></clipPath>`,
    `<rect width="${W}" height="${H}" fill="url(#j-sky)"/>
<path class="night f-star" d="${stars(8, 170, 640)}"/>
<path class="beams" d="${rays(6, 800, 120, 30, 1700, 24)}" fill="url(#j-beam)"/>
<circle cx="800" cy="120" r="330" fill="url(#j-sun)"/>
<g class="arcs"><g class="bow" fill="none"><g opacity=".85">${rainbow(x, y, 640, 13, HUES)}</g><g opacity=".4">${rainbow(x, y, 790, 11, [...HUES].reverse())}</g></g></g>
${back(true)}
<g class="day"><g clip-path="url(#j-water)" fill="none" opacity=".34"><ellipse cx="800" cy="805" rx="610" ry="170" stroke="#ffb26b" stroke-width="16"/><ellipse cx="800" cy="805" rx="588" ry="158" stroke="#8fe0a0" stroke-width="14"/><ellipse cx="800" cy="805" rx="568" ry="148" stroke="#8fb4ff" stroke-width="14"/></g></g>
<g class="s-wave" fill="none" stroke-width="2.5">${rings(23, 6)}</g>
<g class="night">${swarm}</g>
${bank}${greens()}${heads(41)}${SNAIL}${DOLL}
<g class="f-star"><path class="twinkle" d="${sparkle(3, 34)}"/><path class="twinkle-late" d="${sparkle(14, 34)}"/></g>
<g class="f-drop">${fall(drip, 53, 44, (px, py, q) => circle(px, py, 2 + q() * 4), 'opacity=".7"')}</g>`,
  )
}

export function ajisai(stage: Stage): string {
  return stage === 5 ? bow() : season(stage)
}

function season(stage: Level): string {
  const wet = DIM[stage]

  return frame(
    palette(blend(COLORS, WET, wet)) + STYLE + RAIN.map(fallStyle).join(''),
    vertical('j-sky', ['top', 'mid', 'low']) + vertical('j-pond', ['pond', 'deep']) + glow('j-fly', 'fly', 0.6) + glow('j-sun', 'sun', 0.75),
    `<rect width="${W}" height="${H}" fill="url(#j-sky)"/>
<g opacity="${Math.round((1 - wet) * 100) / 100}"><path class="night f-star" d="${stars(8, 120, 600)}"/><circle cx="360" cy="190" r="240" fill="url(#j-sun)"/><circle class="f-sun" cx="360" cy="190" r="50"/></g>
${back(false)}
<g class="s-wave" fill="none" stroke-width="2.5">${rings(23, RINGS[stage])}</g>
${bank}
<g class="night">${fireflies(44, FLIES[stage], [420, 560, 1180, 960], 'j-fly', '#f2ffb0')}</g>
${greens()}${heads(41)}${SNAIL}${DOLL}
${fall(RAIN[1]!, 61, DRIZZLE[stage], (x, y) => `M${x} ${y}l-3 32`, 'stroke="#e8f1f5" stroke-width="2" stroke-linecap="round" opacity=".5"')}
${fall(RAIN[0]!, 73, POUR[stage], (x, y) => `M${x} ${y}l-5 56`, 'stroke="#f2f8fa" stroke-width="2.8" stroke-linecap="round" opacity=".55"')}`,
  )
}
