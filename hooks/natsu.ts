import { blend, circle, fall, fallStyle, frame, glow, H, makeRandom, palette, PETAL, place, stars, vertical, W } from './draw'
import type { Fall, Five, Level, Stage } from './draw'

// 夏。昼は入道雲と海と風鈴、夜は花火と蛍。使うほど雲が育ち、雷雨になる。使い切ると雨があがって大花火。
const GROWN: Five = [0.18, 0.55, 1, 1.2, 1.35]
const STORM: Five = [0, 0, 0.12, 0.62, 1]
const SWING: Five = [0.6, 0.9, 1.2, 2.2, 3.4]
const FLIES: Five = [16, 16, 12, 4, 0]
const FIREWORKS: Five = [3, 2, 1, 0, 0]
const DRIZZLE: Five = [0, 0, 0, 60, 120]
const POUR: Five = [0, 0, 0, 0, 80]
const RAIN: readonly Fall[] = [
  { name: 'rain-a', seconds: 5, vx: -150, sway: 0 },
  { name: 'rain-b', seconds: 7, vx: -150, sway: 0 },
]
function cloud(seed: number, cx: number, base: number, width: number, height: number, count: number): string {
  const r = makeRandom(seed)
  let d = ''

  // 底と芯を先に埋めて、粒のすき間から空が見えないようにする
  for (const t of [-0.72, -0.36, 0, 0.36, 0.72]) d += circle(cx + t * width, base, 50 + height * 0.2 * (1 - Math.abs(t)))
  d += circle(cx, base - height * 0.4, height * 0.36)
  for (let i = 0; i < count; i++) {
    const t = r() * 2 - 1
    const tall = (1 - t * t) * height

    d += circle(cx + t * width, base - r() * tall, 46 + r() * 58 * (1 - Math.abs(t) * 0.6))
  }

  return d
}

function waves(seed: number): string {
  const r = makeRandom(seed)
  let d = ''

  for (let i = 0; i < 46; i++) {
    const depth = r()
    const y = Math.round(742 + depth * 250)
    const w = Math.round(30 + depth * 110)

    d += `M${Math.round(r() * W)} ${y}q${Math.round(w / 4)} ${-3 - Math.round(depth * 5)} ${Math.round(w / 2)} 0t${Math.round(w / 2)} 0`
  }

  return d
}

function firework(x: number, y: number, radius: number, rays: number): string {
  let d = ''

  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2
    const at = (l: number, drop: number): string => `${Math.round(x + Math.cos(a) * l)} ${Math.round(y + Math.sin(a) * l + drop)}`

    d += `M${at(radius * 0.28, 0)}L${at(radius * 0.62, 2)}M${at(radius * 0.72, 4)}L${at(radius, 10)}`
  }

  return d
}

type Flower = readonly [number, number, number]

const FLOWERS: readonly Flower[] = [[1370, 800, 58], [1545, 830, 50], [1462, 720, 72]]

const stem = ([x, y]: Flower): string =>
  `<path class="s-stem" d="M${x} ${y}Q${x + 14} ${y + 120} ${x - 4} ${H + 20}" stroke-width="9" fill="none"/>` +
  `<path class="f-stem" d="M${x + 4} ${y + 130}q60 -50 96 -8q-50 40 -96 8zM${x + 4} ${y + 168}q-64 -44 -98 2q54 34 98 -2z"/>`

function head([x, y, size]: Flower): string {
  let petals = ''

  for (let i = 0; i < 16; i++) petals += place(PETAL, x, y, size, i * 22.5)

  return (
    `<path class="f-sunflower" d="${petals}"/><circle class="f-seed" cx="${x}" cy="${y}" r="${Math.round(size * 0.44)}"/>`
  )
}

function fireflies(seed: number, count: number): string {
  const r = makeRandom(seed)
  let out = ''

  for (let i = 0; i < count; i++) {
    const x = Math.round(1210 + r() * 380)
    const y = Math.round(640 + r() * 330)

    out += `<g class="fly-${i % 3}"><circle cx="${x}" cy="${y}" r="26" fill="url(#n-fly)"/><circle cx="${x}" cy="${y}" r="3" fill="#f2ffb0"/></g>`
  }

  return out
}

const chime = `<g class="chime"><path class="s-cord" d="M170 -60V150" stroke-width="2.5"/>
<path class="f-glass" d="M112 218a58 62 0 1 1 116 0q-10 14 -22 14h-72q-12 0 -22 -14z" opacity=".75"/>
<path class="s-rim" d="M112 218a58 62 0 1 1 116 0q-10 14 -22 14h-72q-12 0 -22 -14z" stroke-width="3" fill="none"/>
<path class="f-fish" d="M140 196q18 -18 40 -2q10 -12 20 -10q-4 10 0 22q-12 0 -20 -8q-22 14 -40 -2z"/>
<path d="M134 178q6 -20 22 -26" stroke="#ffffff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/>
<path class="s-cord" d="M170 160V300" stroke-width="2"/><circle class="f-rim" cx="170" cy="252" r="8"/>
<g class="strip"><path class="f-strip" d="M148 300h44v120h-44z"/><path class="s-fish" d="M170 322v76M160 340h20M160 372h20" stroke-width="3" stroke-linecap="round"/></g></g>`

const burst = (x: number, y: number, size: number, outer: string, inner: string): string =>
  `<path d="${firework(x, y, size, 26)}" stroke="${outer}" stroke-width="3"/><path d="${firework(x, y, size * 0.57, 18)}" stroke="${inner}" stroke-width="2.5"/>`

const BURSTS = [
  `<g class="burst">${burst(420, 270, 150, '#ff8fb1', '#ffd98a')}</g>`,
  `<g class="burst-late">${burst(1180, 220, 105, '#7fd8ff', '#c9a6ff')}</g>`,
  `<g class="burst">${burst(800, 400, 92, '#ffc46b', '#9ff0c0')}</g>`,
]

const COLORS = {
    top: ['#5fb4e3', '#030b18'],
    mid: ['#a9daf0', '#0a1c38'],
    low: ['#e6f5fa', '#17365a'],
    sea: ['#4aa9cc', '#0d2a48'],
    deep: ['#2383ad', '#05101f'],
    foam: ['#e8f7fc', '#4f88b4'],
    shade: ['#cfe3ef', '#102744'],
    cloud: ['#ffffff', '#1a3558'],
    cord: ['#4d6f85', '#7f9db6'],
    glass: ['#d8f0fa', '#24476b'],
    rim: ['#3c8fb8', '#79bfe6'],
    fish: ['#d8482f', '#ff7a5c'],
    strip: ['#fffdf4', '#cfdff0'],
    stem: ['#3f8a45', '#12372a'],
    sunflower: ['#f6b81f', '#8a6a20'],
    seed: ['#6b3f1c', '#2c1d12'],
    star: ['#ffffff', '#dcebff'],
    fly: ['#d9ff7a', '#c8f56a'],
    bolt: ['#fffbe0', '#e8f0ff'],
} as const

const DARK = {
  top: ['#7f95a5', '#04080f'],
  mid: ['#a3b3bd', '#0b1520'],
  low: ['#cbd5da', '#182836'],
  sea: ['#6d97a5', '#0a1c2c'],
  deep: ['#487382', '#040b14'],
  foam: ['#e8eff2', '#5a7f96'],
  shade: ['#8f9ca5', '#0b1620'],
  cloud: ['#b9c3c9', '#17262f'],
} as const

// 使い切ったとき。昼は夕映え、夜は濃い空
const FINALE = {
  top: ['#7d6fb8', '#02040f'],
  mid: ['#e99ab0', '#0a1030'],
  low: ['#ffe0b0', '#2a2358'],
  sea: ['#d79bb2', '#171d4a'],
  deep: ['#6d5fa0', '#05081c'],
  foam: ['#fff0e0', '#8f8fd0'],
  glass: ['#f3e2f2', '#2e3a78'],
  stem: ['#4f7048', '#12372a'],
  sunflower: ['#f6b81f', '#c8952a'],
} as const

type Shades = readonly [outer: string, middle: string, inner: string]

/** 芯入りの菊花火。 */
function peony(x: number, y: number, size: number, [outer, middle, inner]: Shades): string {
  let tips = ''

  for (let i = 0; i < 30; i++) {
    const a = ((i + 0.5) / 30) * Math.PI * 2

    tips += circle(x + Math.cos(a) * size * 1.07, y + Math.sin(a) * size * 1.07 + 12, 3.2)
  }

  return (
    `<circle cx="${x}" cy="${y}" r="${Math.round(size * 1.35)}" fill="${outer}" opacity=".07"/><circle cx="${x}" cy="${y}" r="${Math.round(size * 0.8)}" fill="${outer}" opacity=".1"/>` +
    `<path d="${firework(x, y, size, 34)}" stroke="${outer}" stroke-width="4"/><path d="${firework(x, y, size * 0.68, 26)}" stroke="${middle}" stroke-width="3.5"/><path d="${firework(x, y, size * 0.38, 16)}" stroke="${inner}" stroke-width="3"/>` +
    `<path d="${tips}" fill="${inner}"/>`
  )
}

/** しだれ柳。開いてから金の筋が長く垂れる。 */
function willow(seed: number, x: number, y: number, size: number): string {
  const r = makeRandom(seed)
  let d = ''
  let tips = ''

  for (let i = 0; i < 40; i++) {
    const a = -Math.PI * (0.02 + (0.96 * i) / 39)
    const l = size * (0.5 + r() * 0.5)
    const dx = Math.cos(a) * l
    const dy = Math.sin(a) * l
    const drop = size * (0.75 + r() * 0.6)

    d += `M${x} ${y}C${Math.round(x + dx * 0.7)} ${Math.round(y + dy * 1.2)} ${Math.round(x + dx * 1.2)} ${Math.round(y + dy * 0.9)} ${Math.round(x + dx * 1.24)} ${Math.round(y + dy * 0.2 + drop)}`
    tips += circle(x + dx * 1.24, y + dy * 0.2 + drop, 2.6)
  }

  return `<path d="${d}" stroke="#ffcf6b" stroke-width="2.6" opacity=".85"/><path d="${tips}" fill="#fff3c4"/>`
}

/** 海に映る光。手前ほど幅が広く、まばらになる。 */
function ripples(seed: number, x: number, size: number): string {
  const r = makeRandom(seed)
  let d = ''

  for (let i = 0; i < 13; i++) {
    const t = i / 12
    const w = Math.round(size * (0.3 + t * 0.55) * (0.5 + r() * 0.5))

    d += `M${Math.round(x + (r() - 0.5) * size * 0.4 - w / 2)} ${Math.round(738 + t * t * 190 + t * 40)}h${w}`
  }

  return d
}

type Bloom = readonly [x: number, y: number, size: number, seconds: number, delay: number, colors: Shades]

const BLOOMS: readonly Bloom[] = [
  [300, 300, 190, 12, 0, ['#ff5f9a', '#ffd36b', '#fff6d8']],
  [1290, 250, 230, 14, 5, ['#4fc3ff', '#b48cff', '#f2f7ff']],
  [760, 190, 165, 13, 9, ['#ffb13d', '#ff6b5c', '#fff0c9']],
  [1040, 480, 130, 11, 3, ['#5fe3a1', '#fff08a', '#f4fff2']],
  [520, 500, 120, 12, 7, ['#b98aff', '#ff8fd0', '#fdf0ff']],
  [1210, 600, 105, 13, 10, ['#ff7a5c', '#ffd36b', '#fff4dd']],
  [90, 520, 130, 11, 4, ['#5fd9e8', '#9ff0c0', '#f0ffff']],
  [960, 90, 100, 12, 1, ['#ff9ac2', '#c9a6ff', '#fff2f8']],
]

/** 雨があがり、海の上に花火が次々と開く。 */
function finale(): string {
  const rules = BLOOMS.map(([x, y, , seconds, delay], i) => `.b${i} { transform-origin: ${x}px ${y}px; animation: open ${seconds}s ease-out -${delay}s infinite }
.m${i} { animation: shine ${seconds}s ease-out -${delay}s infinite }`).join('\n')
  const mirror = BLOOMS.map(([x, , size, , , [color]], i) => `<path class="m${i}" d="${ripples(i + 1, x, size)}" stroke="${color}" opacity=".5"/>`).join('')

  return frame(
    palette({ ...COLORS, ...FINALE }) +
      `${rules}
.willow { animation: hang 18s ease-in-out infinite alternate }
.willow-late { animation: hang 22s ease-in-out infinite alternate-reverse }
.swell { animation: drift 18s ease-in-out infinite alternate }
.chime { transform-origin: 170px -60px; animation: ring 7s ease-in-out infinite alternate }
.strip { transform-origin: 170px 300px; animation: ring 5s ease-in-out infinite alternate-reverse }
.fly-0 { animation: fly 11s ease-in-out infinite alternate }
.fly-1 { animation: fly 14s ease-in-out infinite alternate-reverse }
.fly-2 { animation: fly 18s ease-in-out infinite alternate }
@keyframes open { 0% { transform: scale(.12); opacity: 0 } 14% { opacity: 1 } 45% { transform: scale(1); opacity: 1 } 70% { opacity: .75 } 100% { transform: scale(1.12) translate(0, 16px); opacity: 0 } }
@keyframes shine { 0% { opacity: 0 } 30% { opacity: .6 } 60% { opacity: .45 } 100% { opacity: 0 } }
@keyframes hang { from { opacity: .95; transform: translate(0, 0) } to { opacity: .5; transform: translate(0, 18px) } }
@keyframes drift { from { transform: translate(0, 0) } to { transform: translate(-34px, 0) } }
@keyframes ring { from { transform: rotate(-3deg) } to { transform: rotate(3.4deg) } }
@keyframes fly { from { transform: translate(0, 0); opacity: .95 } 50% { opacity: .35 } to { transform: translate(46px, -38px); opacity: .85 } }
`,
    vertical('n-sky', ['top', 'mid', 'low']) + vertical('n-sea', ['sea', 'deep']) + glow('n-fly', 'fly', 0.55),
    `<rect width="${W}" height="${H}" fill="url(#n-sky)"/>
<path class="night f-star" d="${stars(8, 150, 660)}"/>
<g fill="none" stroke-linecap="round">
<g class="willow">${willow(4, 1180, 330, 230)}</g><g class="willow-late">${willow(9, 410, 360, 190)}</g>
${BLOOMS.map(([x, y, size, , , colors], i) => `<g class="b${i}">${peony(x, y, size, colors)}</g>`).join('')}
</g>
<rect y="724" width="${W}" height="${H - 704}" fill="url(#n-sea)"/>
<g fill="none" stroke-width="7" stroke-linecap="round">${mirror}</g>
<g class="swell" fill="none" stroke-linecap="round"><path class="s-foam" d="${waves(7)}" stroke-width="2.5" opacity=".7"/></g>
${FLOWERS.map(stem).join('')}${FLOWERS.map(head).join('')}
${chime}
<g class="night">${fireflies(44, 16)}</g>`,
  )
}

export function natsu(stage: Stage): string {
  return stage === 5 ? finale() : season(stage)
}

function season(stage: Level): string {
  const k = GROWN[stage]
  const swing = SWING[stage]

  return frame(
  palette(blend(COLORS, DARK, STORM[stage])) +
    RAIN.map(fallStyle).join('') +
    `.bolt { opacity: .5; animation: bolt 16s ease-in-out infinite alternate }
@keyframes bolt { from { opacity: .7 } to { opacity: .12 } }
.drift { animation: drift 70s ease-in-out infinite alternate }
.swell { animation: drift 18s ease-in-out infinite alternate }
.chime { transform-origin: 170px -60px; animation: ring 9s ease-in-out infinite alternate }
.strip { transform-origin: 170px 300px; animation: ring 5s ease-in-out infinite alternate-reverse }
.burst { animation: breathe 12s ease-in-out infinite alternate }
.burst-late { animation: breathe 15s ease-in-out infinite alternate-reverse }
.fly-0 { animation: fly 11s ease-in-out infinite alternate }
.fly-1 { animation: fly 14s ease-in-out infinite alternate-reverse }
.fly-2 { animation: fly 18s ease-in-out infinite alternate }
@keyframes drift { from { transform: translate(0, 0) } to { transform: translate(-34px, 0) } }
@keyframes ring { from { transform: rotate(${-2.2 * swing}deg) } to { transform: rotate(${2.6 * swing}deg) } }
@keyframes breathe { from { opacity: .95 } to { opacity: .35 } }
@keyframes fly { from { transform: translate(0, 0); opacity: .95 } 50% { opacity: .35 } to { transform: translate(46px, -38px); opacity: .85 } }
`,
  vertical('n-sky', ['top', 'mid', 'low']) + vertical('n-sea', ['sea', 'deep']) + glow('n-fly', 'fly', 0.55),
  `<rect width="${W}" height="${H}" fill="url(#n-sky)"/>
<g opacity="${1 - STORM[stage]}"><path class="night f-star" d="${stars(8, 150, 660)}"/></g>
<g class="drift"><path class="f-shade" d="${cloud(5, 1400, 720, 400, 420 * k, 38)}"/><path class="f-cloud" d="${cloud(12, 1430, 690, 320, 380 * k, 34)}"/>
<path class="f-cloud" d="${cloud(19, 220, 725, 280, 90 + 130 * (k - 0.18), 14)}"/></g>
${stage === 4 ? '<path class="bolt s-bolt" d="M1190 330L1105 470L1150 478L1040 610L1086 616L1010 724M1105 470L1040 520M1086 616L1130 668" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" fill="none"/>' : ''}
<g class="night" fill="none" stroke-linecap="round">${BURSTS.slice(0, FIREWORKS[stage]).join('')}</g>
<rect y="724" width="${W}" height="${H - 704}" fill="url(#n-sea)"/>
<g class="swell" fill="none" stroke-linecap="round"><path class="s-foam" d="${waves(7)}" stroke-width="2.5" opacity=".6"/></g>
${FLOWERS.map(stem).join('')}${FLOWERS.map(head).join('')}
${chime}
<g class="night">${fireflies(44, FLIES[stage])}</g>
${fall(RAIN[1]!, 61, DRIZZLE[stage], (x, y) => `M${x} ${y}l-5 34`, 'stroke="#dfeaf2" stroke-width="2" stroke-linecap="round" opacity=".5"')}
${fall(RAIN[0]!, 73, POUR[stage], (x, y) => `M${x} ${y}l-9 60`, 'stroke="#eef5fa" stroke-width="3" stroke-linecap="round" opacity=".6"')}`,
  )
}
