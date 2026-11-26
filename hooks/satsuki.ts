import { blend, breathing, bush, circle, fall, fallStyle, fleck, frame, glow, grass, H, haze, makeRandom, palette, place, ridge, SPARK, stars, turning, TURNING, vertical, W } from './draw'
import type { Fall, Five, Level, Pair, Stage } from './draw'

// 5月。新緑の山と鯉のぼり、藤棚。使うほど風が強まり、藤が散る。使い切ると、鯉が光の滝を昇っていく。
const WIND: Five = [0.2, 0.45, 0.75, 1, 1.15]
const KEEP: Five = [1, 1, 0.9, 0.65, 0.3]
const BLOWN: Five = [0, 4, 10, 20, 30]
const DEEP: Five = [0, 0.15, 0.35, 0.65, 1]

const COLORS: Record<string, Pair> = {
  top: ['#6fbdf0', '#071226'],
  mid: ['#b5e0f7', '#10284a'],
  low: ['#eaf7ec', '#2c5066'],
  cloud: ['#ffffff', '#24446a'],
  far: ['#a9d3cf', '#173a52'],
  hill: ['#86c48a', '#12303f'],
  near: ['#5fae62', '#0d2530'],
  tree: ['#4c9a50', '#0a1d27'],
  tree2: ['#74bd58', '#123036'],
  front: ['#7fc25a', '#0f2a2c'],
  blade: ['#5aa348', '#0b1f22'],
  pole: ['#b98a5c', '#5d4c46'],
  gold: ['#f2b92e', '#d9a648'],
  black: ['#34414f', '#2b3850'],
  black2: ['#5a6b7d', '#4a5c7c'],
  red: ['#e0503f', '#b84a4c'],
  red2: ['#ff8a6b', '#e07a70'],
  blue: ['#2f7fd0', '#2f64a8'],
  blue2: ['#78b8f2', '#6a9ad8'],
  green: ['#3fa870', '#2f7f68'],
  green2: ['#8ad8a0', '#6ab898'],
  belly: ['#fff7ea', '#d5dcea'],
  eye: ['#ffffff', '#e6eef8'],
  pupil: ['#222a33', '#131a26'],
  wood: ['#8a6a4c', '#33292c'],
  vine: ['#6f8f4a', '#24402f'],
  leaf: ['#83bd55', '#2b5540'],
  wis1: ['#8f73cf', '#6a58a8'],
  wis2: ['#b49be8', '#9585d0'],
  wis3: ['#ddd0fa', '#c4b8ec'],
  sun: ['#fffbe0', '#eef4ff'],
  star: ['#ffffff', '#e6f0ff'],
}

const GALE: Record<string, Pair> = {
  top: ['#4f9fd6', '#050e1e'],
  mid: ['#9ccfe6', '#0c2038'],
  low: ['#dff0d8', '#20424e'],
  far: ['#86bcae', '#123244'],
  hill: ['#5fa868', '#0d2834'],
  near: ['#3f9048', '#091d26'],
  tree: ['#2f7d3c', '#07161d'],
  tree2: ['#55a344', '#0d282b'],
  front: ['#5fa844', '#0b2224'],
  blade: ['#438a36', '#08191b'],
}

const RISE: Record<string, Pair> = {
  top: ['#2f86d8', '#03061c'],
  mid: ['#8ad8f0', '#0e2a6a'],
  low: ['#fff2b8', '#3a8aa8'],
  cloud: ['#ffffff', '#5a86c0'],
  far: ['#8ac8c8', '#164a70'],
  hill: ['#62b48a', '#103a58'],
  near: ['#42a066', '#0c2c44'],
  fall: ['#ffffff', '#bfe6ff'],
  fall2: ['#c4ecfa', '#4f9ad8'],
  fall3: ['#8fd4ee', '#2a62a8'],
  aura: ['#fff3b0', '#ffe08a'],
  gold: ['#ffb81c', '#ffc84a'],
  gold2: ['#ffe27a', '#fff0b0'],
  red: ['#f0442c', '#f05a48'],
  red2: ['#ff9a6b', '#ffa488'],
  wis1: ['#7a58d0', '#7a62c8'],
}

/** 一匹の鯉のぼり。口を (0,0) に置き、右へなびく。 */
function streamer(size: number, dark: string, pale: string): string {
  const l = size
  const h = size * 0.17
  const p = (px: number, py: number): string => `${Math.round(px * l)} ${Math.round(py * h)}`
  let scales = ''

  for (let i = 0; i < 4; i++) {
    for (const row of [-0.5, 0, 0.5]) {
      const sx = 0.32 + i * 0.12 + (row === 0 ? 0.06 : 0)

      scales += `M${p(sx, row - 0.34)}q${p(0.085, 0.34)} ${p(0, 0.68)}`
    }
  }

  return (
    `<path class="f-${dark}" d="M${p(0, -0.9)}C${p(0.25, -1.35)} ${p(0.5, -1.1)} ${p(0.78, -0.72)}L${p(1.06, -1.25)}Q${p(0.98, -0.2)} ${p(1.1, 0.75)}L${p(0.8, 0.5)}C${p(0.5, 1.05)} ${p(0.25, 1.25)} ${p(0, 0.9)}Z"/>` +
    `<path class="f-belly" d="M${p(0, 0.35)}C${p(0.25, 0.75)} ${p(0.5, 0.6)} ${p(0.8, 0.3)}L${p(0.8, 0.5)}C${p(0.5, 1.05)} ${p(0.25, 1.25)} ${p(0, 0.9)}Z"/>` +
    `<path class="f-${pale}" d="M${p(0.2, 0.2)}q${p(0.1, 1.5)} ${p(0.22, 1.5)}q${p(-0.05, -0.8)} ${p(-0.06, -1.5)}zM${p(0.16, -1.12)}Q${p(0.24, 0)} ${p(0.16, 1.1)}L${p(0.1, 1.04)}Q${p(0.17, 0)} ${p(0.1, -1.08)}Z"/>` +
    `<path class="s-${pale}" d="${scales}" fill="none" stroke-width="${Math.round(size * 0.014 * 10) / 10}" stroke-linecap="round"/>` +
    `<circle class="f-eye" cx="${Math.round(l * 0.075)}" cy="${Math.round(-h * 0.35)}" r="${Math.round(h * 0.3)}"/><circle class="f-pupil" cx="${Math.round(l * 0.075)}" cy="${Math.round(-h * 0.35)}" r="${Math.round(h * 0.16)}"/><ellipse class="f-gold" cx="0" cy="0" rx="${Math.round(h * 0.22)}" ry="${Math.round(h * 0.92)}"/>`
  )
}

const POLE = 118
const FISH: readonly (readonly [y: number, size: number, dark: string, pale: string])[] = [
  [214, 330, 'black', 'black2'],
  [346, 280, 'red', 'red2'],
  [462, 232, 'blue', 'blue2'],
  [562, 190, 'green', 'green2'],
]

/** 吹き流し。 */
const flags = (['red', 'gold', 'belly', 'blue', 'green'] as const)
  .map((c, i) => `<path class="f-${c}" d="M0 ${-26 + i * 10.4}q70 ${-14 + i * 3} 130 ${-4 + i * 4}t118 ${-6 + i * 7}v11q-60 6 -118 ${-i * 2}t-130 ${6 - i * 3}z"/>`)
  .join('')

/** 竿と鯉。風が弱いと垂れ、強いとまっすぐ泳ぐ。 */
function poles(wind: number): string {
  const droop = Math.round((1 - Math.min(1, wind)) * 46)

  return (
    `<path class="s-pole" d="M${POLE} 92V${H + 20}" stroke-width="12"/><circle class="f-gold" cx="${POLE}" cy="84" r="17"/><g class="wheel"><path class="s-gold" d="${[0, 45, 90, 135].map(a => place([['M', [-1, 0]], ['L', [1, 0]]], POLE, 84, 44, a)).join('')}" stroke-width="6" stroke-linecap="round"/></g>` +
    `<g transform="translate(${POLE + 8} 128) rotate(${Math.round(droop * 0.8)})"><g class="swim0">${flags}</g></g>` +
    FISH.map(([y, size, dark, pale], i) => `<g transform="translate(${POLE + 10} ${y}) rotate(${droop})"><g class="swim${i % 3}">${streamer(size, dark, pale)}</g></g>`).join('')
  )
}

const swim = (wind: number): string =>
  [0, 1, 2]
    .map(i => {
      const a = (2 + 2.6 * wind) * (1 + i * 0.12)

      return `.swim${i} { animation: swim${i} ${6.5 - wind + i * 0.8}s ease-in-out infinite alternate }
@keyframes swim${i} { from { transform: rotate(${-a}deg) skewY(${a * 0.8}deg) } to { transform: rotate(${a}deg) skewY(${-a * 0.9}deg) } }
`
    })
    .join('')

/** 藤の房。上が太く、先へ行くほど細い。 */
function wisteria(seed: number, keep: number): { out: string } {
  const r = makeRandom(seed)
  const q = makeRandom(seed + 3)
  let out = ''
  const spots = Array.from({ length: 12 }, (_, i): readonly [number, number] => [1120 + i * 43 + (r() - 0.5) * 20, 130 + ((i * 7) % 5) * 45 + r() * 50 + i * 6])

  spots.forEach(([x, length], i) => {
    const petals = ['', '', '']
    const rows = Math.round(length / 13)

    for (let k = 0; k < rows; k++) {
      const t = k / rows
      const wide = 30 * (1 - t) ** 0.8 + 4

      for (let m = 0; m < 4; m++) {
        const px = x + (r() - 0.5) * 2 * wide
        const py = 66 + t * length + (r() - 0.5) * 10
        const pick = Math.min(2, Math.floor(t * 1.6 + r() * 1.3))
        const size = 9 - t * 3

        if (q() < keep || t < 0.08) petals[2 - pick] += `M${Math.round(px)} ${Math.round(py)}q${Math.round(size)} ${-Math.round(size * 0.9)} ${Math.round(size * 1.5)} ${Math.round(size * 0.2)}q${-Math.round(size * 0.7)} ${Math.round(size)} ${-Math.round(size * 1.5)} ${-Math.round(size * 0.2)}z`
      }
    }
    out += `<g class="bunch${i % 3}" style="transform-origin:${Math.round(x)}px 60px"><path class="s-vine" d="M${Math.round(x)} 56v${Math.round(length)}" stroke-width="2.5"/><path class="f-wis3" d="${petals[2]}"/><path class="f-wis2" d="${petals[1]}"/><path class="f-wis1" d="${petals[0]}"/></g>`
  })

  return { out }
}

function trellis(): string {
  const r = makeRandom(51)
  let leaves = ''

  for (let i = 0; i < 70; i++) {
    const x = 1060 + r() * 560
    const y = 20 + r() * 60

    leaves += place([['M', [0, 0]], ['Q', [0.5, -0.5], [0, -1.2]], ['Q', [-0.5, -0.5], [0, 0]], ['Z']], x, y, 24 + r() * 16, 110 + r() * 140)
  }

  return `<path class="s-wood" d="M1070 34H1640M1070 66H1640" stroke-width="13"/><path class="s-wood" d="M1110 10V84M1230 10V84M1350 10V84M1470 10V84M1590 10V84" stroke-width="9"/><path class="s-vine" d="M1640 12Q1500 70 1380 40T1180 60T1050 40" stroke-width="6" fill="none"/><path class="f-leaf" d="${leaves}"/>`
}

const bunchStyle = (wind: number): string =>
  [0, 1, 2].map(i => `.bunch${i} { animation: bunch ${8 + i * 1.5}s ease-in-out infinite alternate${i === 1 ? '-reverse' : ''} }`).join('\n') +
  `
@keyframes bunch { from { transform: rotate(${-1 - wind * 2}deg) } to { transform: rotate(${1 + wind * 3.4}deg) } }
`

/** 新緑の森。明るい葉と暗い葉の丸い茂み。 */
const forest = `<path class="f-tree" d="${bush(4, 190, 880, 330, 150, 20)}${bush(9, 1430, 880, 300, 130, 20)}"/><path class="f-tree2" d="${bush(14, 80, 920, 200, 110, 14)}${bush(19, 1530, 920, 190, 96, 14)}${bush(23, 420, 926, 130, 60, 10)}${bush(25, 1190, 926, 130, 56, 10)}"/>`

function clouds(): string {
  const puff = (x: number, y: number, k: number): string => circle(x, y, 46 * k) + circle(x + 62 * k, y + 10 * k, 38 * k) + circle(x - 62 * k, y + 12 * k, 34 * k) + `M${x - 96 * k} ${Math.round(y + 10 * k)}v${38 * k}h${192 * k}v${-38 * k}z` + circle(x - 96 * k, y + 29 * k, 19 * k) + circle(x + 96 * k, y + 29 * k, 19 * k)

  return `<path class="drift f-cloud" d="${puff(760, 240, 1)}${puff(980, 420, 0.7)}" opacity=".9"/><path class="drift-back f-cloud" d="${puff(560, 420, 0.6)}${puff(1180, 560, 0.55)}" opacity=".7"/>`
}

const DRIFT = `.drift { animation: drift 80s ease-in-out infinite alternate }
.drift-back { animation: drift 110s ease-in-out infinite alternate-reverse }
@keyframes drift { from { transform: translate(-50px, 0) } to { transform: translate(90px, 0) } }
`

/** 泳ぐ鯉。頭を上（0,-1）に向け、体を S 字にくねらせる。 */
function carp(x: number, y: number, s: number, a: number): { body: string; scales: string; eyes: string } {
  let scales = ''

  for (const [sx, sy] of [[-0.12, -0.35], [0.12, -0.35], [0, -0.18], [-0.13, -0.02], [0.13, -0.02], [0.03, 0.15], [-0.05, 0.32], [0.1, 0.32]] as const) {
    scales += place([['M', [sx - 0.1, sy - 0.05]], ['Q', [sx, sy + 0.12], [sx + 0.1, sy - 0.05]]], x, y, s, a)
  }

  return {
    body: place(
      [
        ['M', [0, -1]], ['C', [0.26, -0.95], [0.36, -0.5], [0.28, -0.1]], ['C', [0.22, 0.25], [0.02, 0.4], [0.06, 0.62]],
        ['C', [0.2, 0.78], [0.36, 0.86], [0.42, 1.12]], ['C', [0.2, 0.98], [0.12, 0.94], [0.02, 0.9]], ['C', [-0.06, 1.02], [-0.16, 1.12], [-0.34, 1.16]], ['C', [-0.26, 0.96], [-0.2, 0.8], [-0.1, 0.64]],
        ['C', [-0.16, 0.4], [-0.3, 0.2], [-0.3, -0.1]], ['C', [-0.36, -0.5], [-0.26, -0.95], [0, -1]], ['Z'],
        ['M', [0.28, -0.42]], ['Q', [0.62, -0.3], [0.6, 0]], ['Q', [0.4, -0.14], [0.26, -0.12]], ['Z'], ['M', [-0.28, -0.42]], ['Q', [-0.62, -0.3], [-0.6, 0]], ['Q', [-0.4, -0.14], [-0.26, -0.12]], ['Z'],
      ],
      x, y, s, a,
    ),
    scales,
    eyes: place([['M', [-0.17, -0.72]], ['L', [-0.17, -0.71]], ['M', [0.17, -0.72]], ['L', [0.17, -0.71]]], x, y, s, a),
  }
}

// 滝を昇る鯉。x, y, 大きさ, 向き, 色
const CLIMB: readonly (readonly [number, number, number, number, 'gold' | 'red' | 'blue' | 'black'])[] = [
  [800, 250, 150, 6, 'gold'], [610, 420, 96, 24, 'red'], [985, 440, 100, -22, 'blue'], [720, 560, 84, -10, 'black'], [890, 640, 88, 14, 'red'],
  [560, 690, 70, 12, 'blue'], [1060, 700, 66, -16, 'gold'], [780, 800, 72, 4, 'red'], [650, 120, 58, 30, 'red'], [960, 140, 60, -28, 'gold'], [540, 300, 54, 34, 'gold'], [1130, 300, 54, -40, 'red'],
]

function school(): string {
  const pale = { gold: 'gold2', red: 'red2', blue: 'blue2', black: 'black2' } as const

  return CLIMB.map(([x, y, s, a, color], i) => {
    const c = carp(x, y, s, a)

    return `<g class="climb${i % 3}">${color === 'gold' ? `<circle cx="${x}" cy="${y}" r="${Math.round(s * 1.5)}" fill="url(#m-aura)"/>` : ''}<path class="f-${color}" d="${c.body}"/><path class="s-${pale[color]}" d="${c.scales}" stroke-width="${Math.round(s * 0.03 * 10) / 10}" fill="none" stroke-linecap="round"/><path class="s-belly" d="${c.eyes}" stroke-width="${Math.round(s * 0.1)}" stroke-linecap="round"/></g>`
  }).join('')
}

/** 光の滝を、鯉が昇っていく。 */
function rise(): string {
  const r = makeRandom(13)
  const strand = (count: number, wide: number): string =>
    Array.from({ length: count }, () => {
      const x = Math.round(800 + (r() - 0.5) * wide * 2)

      return `M${x} ${Math.round(-40 + r() * 200)}q${Math.round((r() - 0.5) * 40)} 300 ${Math.round((x - 800) * 0.1)} ${Math.round(420 + r() * 420)}`
    }).join('')
  const spray = (seed: number, count: number): string => {
    const q = makeRandom(seed)

    return Array.from({ length: count }, () => {
      const a = q() * Math.PI
      const l = 120 + q() * 420

      return circle(800 + Math.cos(a) * l, 900 - Math.sin(a) * l * 0.5, 3 + q() * 8)
    }).join('')
  }
  const ring = (k: number): string => `<ellipse cx="800" cy="905" rx="${Math.round(330 * k)}" ry="${Math.round(54 * k)}"/>`
  let twinkles = ''

  for (let i = 0; i < 60; i++) twinkles += place(SPARK, r() * W, r() * 860, 5 + r() * 13, 0)
  const petals: Fall = { name: 'petal', seconds: 22, vx: -170, sway: 40 }

  return frame(
    palette({ ...COLORS, ...RISE }) +
      swim(1) +
      bunchStyle(0.7) +
      DRIFT +
      TURNING +
      turning('wheel', POLE, 84, 14) +
      fallStyle(petals) +
      breathing('glow', 800, 250, 11, 1.14) +
      `.climb0 { animation: climb 9s ease-in-out infinite alternate }
.climb1 { animation: climb 12s ease-in-out infinite alternate-reverse }
.climb2 { animation: climb 15s ease-in-out infinite alternate }
@keyframes climb { from { transform: translate(-10px, 30px) } 50% { transform: translate(12px, -4px) } to { transform: translate(-8px, -44px) } }
.flow { stroke-dasharray: 190 70; animation: flow 8s linear infinite }
.flow-late { stroke-dasharray: 120 90; animation: flow 12s linear infinite }
@keyframes flow { from { stroke-dashoffset: 1260 } to { stroke-dashoffset: 0 } }
.spray { animation: spray 10s ease-in-out infinite alternate }
@keyframes spray { from { opacity: .9; transform: translate(0, 8px) } to { opacity: .5; transform: translate(0, -22px) } }
.twinkle { animation: twinkle 8s ease-in-out infinite alternate }
@keyframes twinkle { from { opacity: .95 } to { opacity: .35 } }
.pool { transform-origin: 800px 905px; animation: pool 10s ease-out infinite }
.pool-late { animation-delay: -5s }
@keyframes pool { 0% { transform: scale(.6); opacity: 0 } 25% { opacity: .8 } 100% { transform: scale(1.9); opacity: 0 } }
`,
    vertical('m-sky', ['top', 'mid', 'low']) + vertical('m-fall', ['fall2', 'fall3', 'fall2', 'fall']) + glow('m-aura', 'aura', 0.95) + glow('m-sun', 'sun', 0.9),
    `<rect width="${W}" height="${H}" fill="url(#m-sky)"/>
<path class="night f-star" d="${stars(8, 170, 640)}"/>
<circle class="glow" cx="800" cy="200" r="560" fill="url(#m-sun)"/>
${clouds()}
<path class="f-far" d="${ridge(5, 660, 150, 240)}"/><path class="f-hill" d="${ridge(13, 760, 110, 200)}"/><path class="f-near" d="${ridge(27, 840, 70, 260)}"/>
<path fill="url(#m-fall)" d="M600 -20Q640 400 520 920Q800 1000 1080 920Q960 400 1000 -20Z" opacity=".82"/>
<g fill="none" stroke-linecap="round"><path class="flow s-fall" d="${strand(34, 190)}" stroke-width="5" opacity=".75"/><path class="flow-late s-fall3" d="${strand(22, 190)}" stroke-width="7" opacity=".5"/></g>
<g class="s-fall" fill="none" stroke-width="4"><g class="pool">${ring(1)}${ring(0.7)}</g><g class="pool pool-late">${ring(1)}</g></g>
${school()}
<path class="spray f-fall" d="${spray(31, 70)}" opacity=".85"/>
<path class="f-fall" d="${haze(8, 800, 884, 900, 3, 22)}" opacity=".6"/>
${forest}<path class="f-front" d="${ridge(31, 950, 20, 260)}"/><path class="f-blade" d="${grass(7, 975, 120, 60)}"/>
${poles(1)}
${trellis()}${wisteria(61, 1).out}
<path class="twinkle f-aura" d="${twinkles}"/>
<g class="f-wis2">${fall(petals, 43, 40, (px, py, q) => fleck(px, py, 10 + q() * 9, q() * 360), 'opacity=".9"')}</g>`,
  )
}

export function satsuki(stage: Stage): string {
  return stage === 5 ? rise() : season(stage)
}

function season(stage: Level): string {
  const wind = WIND[stage]
  const petals: Fall = { name: 'petal', seconds: 26 - stage * 2, vx: -200 - stage * 60, sway: 36 }

  return frame(
    palette(blend(COLORS, GALE, DEEP[stage])) + swim(wind) + bunchStyle(wind) + DRIFT + TURNING + turning('wheel', POLE, 84, 40 - stage * 6) + fallStyle(petals),
    vertical('m-sky', ['top', 'mid', 'low']) + glow('m-sun', 'sun', 0.8),
    `<rect width="${W}" height="${H}" fill="url(#m-sky)"/>
<path class="night f-star" d="${stars(8, 120, 600)}"/>
<circle cx="760" cy="150" r="240" fill="url(#m-sun)"/><circle class="f-sun" cx="760" cy="150" r="48"/>
${clouds()}
<path class="f-far" d="${ridge(5, 660, 150, 240)}"/><path class="f-hill" d="${ridge(13, 760, 110, 200)}"/><path class="f-near" d="${ridge(27, 840, 70, 260)}"/>
${forest}<path class="f-front" d="${ridge(31, 930, 24, 260)}"/><path class="f-blade" d="${grass(7, 966, 130, 60)}"/>
${poles(wind)}
${trellis()}${wisteria(61, KEEP[stage]).out}
<g class="f-wis2">${fall(petals, 43, BLOWN[stage], (px, py, q) => fleck(px, py, 10 + q() * 8, q() * 360), 'opacity=".85"')}</g>`,
  )
}
