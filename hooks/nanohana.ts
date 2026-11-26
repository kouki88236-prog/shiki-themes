import { blend, breathing, fall, fallStyle, fleck, floret, frame, glow, H, haze, makeRandom, palette, place, ridge, SPARK, stars, vertical, W } from './draw'
import type { Fall, Five, Level, Pair, Stage } from './draw'

// 3月。菜の花畑と春霞、つるし雛。夜はおぼろ月。使うほど畑が咲き広がり、やがて霞にとける。使い切ると、蝶が渦を巻いて舞い上がる。
const FULL: Five = [0.12, 0.4, 0.75, 1, 1]
const MIST: Five = [1, 2, 3, 5, 8]
const FLY: Five = [1, 2, 4, 6, 4]
const SPRING: Five = [0, 0.25, 0.5, 0.75, 1]

const COLORS: Record<string, Pair> = {
  top: ['#bfe0f2', '#0d1126'],
  mid: ['#e6f0ee', '#232545'],
  low: ['#fdf4dc', '#50456a'],
  far: ['#c6d8dc', '#2b2f52'],
  hill: ['#b5d0b4', '#232845'],
  near: ['#a2c48a', '#1a2138'],
  field: ['#8fb55c', '#1c2a2c'],
  stalk: ['#5f9145', '#16261f'],
  stalk2: ['#7cab52', '#223a2a'],
  yellow: ['#ffd92e', '#b99a3c'],
  lemon: ['#fff07a', '#e0c766'],
  amber: ['#f2b81c', '#8f7028'],
  mist: ['#ffffff', '#6a6390'],
  sun: ['#fffbe8', '#f6eecb'],
  cord: ['#d9536f', '#a3486a'],
  red: ['#e0475c', '#c04a68'],
  pink: ['#f7a3b8', '#d987a8'],
  green: ['#6fb07a', '#4f8a72'],
  gold: ['#f2c14a', '#d9ae5c'],
  blue: ['#6ba3d6', '#5a7fc0'],
  white: ['#fffaf2', '#eadfe6'],
  purple: ['#a987cf', '#8a70b8'],
  wing: ['#ffffff', '#e6dcf2'],
  wing2: ['#ffe27a', '#f2d48a'],
  star: ['#ffffff', '#f2ecff'],
}

const HAZY: Record<string, Pair> = {
  top: ['#c9dcec', '#171428'],
  mid: ['#f0ebe2', '#332a48'],
  low: ['#fff0dc', '#6a5270'],
  far: ['#dcd9de', '#3a3458'],
  hill: ['#d0d6cc', '#322f4e'],
  near: ['#c6d0a8', '#282a40'],
  field: ['#b3bf6f', '#2a3234'],
}

const FEAST: Record<string, Pair> = {
  top: ['#f7a8c4', '#1c0a38'],
  mid: ['#ffd0c4', '#5a2468'],
  low: ['#fff3b8', '#d07a7a'],
  far: ['#f0b8c0', '#5a3070'],
  hill: ['#d9c78a', '#44265c'],
  near: ['#b8c860', '#2c1c48'],
  field: ['#a3c048', '#24243c'],
  stalk: ['#5a9a38', '#1c3430'],
  stalk2: ['#84b848', '#2c5040'],
  yellow: ['#ffd400', '#ffc93a'],
  lemon: ['#fff37a', '#ffe98a'],
  amber: ['#ffae00', '#d99a2c'],
  mist: ['#fff8dc', '#b8668c'],
  mist2: ['#ffd98a', '#e8a860'],
  sun: ['#fffde8', '#fff0cf'],
  wing: ['#ffffff', '#fff0fa'],
  wing2: ['#ff9f1c', '#ffd15c'],
  wing3: ['#e0559a', '#ff8ac4'],
  wing4: ['#4f9fe0', '#8ac8ff'],
}

type Parts = { stalks: string; stalks2: string; yellow: string; lemon: string; amber: string; blooms: string }

/** 菜の花を一本ずつ植える。奥ほど小さい。花は丸い点で描いて字数を抑える。 */
function rape(seed: number, count: number, top: number, bottom: number, low: number, high: number, full: number, isNear: boolean): Parts {
  const r = makeRandom(seed)
  const q = makeRandom(seed + 5)
  const out: Parts = { stalks: '', stalks2: '', yellow: '', lemon: '', amber: '', blooms: '' }

  for (let i = 0; i < count; i++) {
    const x = Math.round(((i * 0.618034) % 1) * (W + 40) - 20 + (r() - 0.5) * 30)
    const t = i / count
    const y = Math.round(top + (bottom - top) * t + r() * 14)
    const s = low + (high - low) * t
    const lean = Math.round((r() - 0.5) * s * 0.5)
    const isOpen = q() < full
    const dots = isNear ? 11 : 6

    out[i % 2 === 0 ? 'stalks' : 'stalks2'] += `M${x} ${y + Math.round(s * 3)}q${lean} ${-Math.round(s * 1.6)} ${lean} ${-Math.round(s * 3)}`
    if (!isOpen) continue
    for (let k = 0; k < dots; k++) {
      const a = k * 2.4 + i
      const l = Math.sqrt(k / dots) * s * 0.95
      const px = Math.round(x + lean + Math.cos(a) * l)
      const py = Math.round(y - s * 0.3 + Math.sin(a) * l * 0.75)
      const pick = py > y ? 'amber' : k % 3 === 0 ? 'lemon' : 'yellow'

      out[pick] += `M${px} ${py}h0`
      if (isNear && k % 4 === 1) out.blooms += floret(px, py, s * 0.5, k * 31, 4, 1.4)
    }
  }

  return out
}

function field(full: number): string {
  const back = rape(11, 230, 836, 884, 7, 11, full, false)
  const middle = rape(23, 90, 880, 930, 13, 17, full, false)
  const front = rape(47, 52, 926, 984, 20, 26, full, true)
  const draw = (p: Parts, stalk: number, dot: number): string =>
    `<g fill="none" stroke-linecap="round"><g stroke-width="${stalk}"><path class="s-stalk" d="${p.stalks}"/><path class="s-stalk2" d="${p.stalks2}"/></g><g stroke-width="${dot}"><path class="s-amber" d="${p.amber}"/><path class="s-yellow" d="${p.yellow}"/><path class="s-lemon" d="${p.lemon}"/></g></g><path class="f-lemon" d="${p.blooms}"/>`

  return `<path class="f-field" d="${ridge(31, 848, 26, 300)}"/>${draw(back, 2.5, 7)}${draw(middle, 4, 11)}${draw(front, 6, 15)}`
}

/** 蝶。前の羽は大きく、後ろの羽は小さい。 */
function butterfly(x: number, y: number, s: number, a: number): string {
  let d = `M${Math.round(x)} ${Math.round(y)}`

  for (const [turn, l, w] of [[48, 1.5, 1], [-40, 1.35, 0.8], [128, 1, 0.8], [-122, 0.95, 0.7]] as const) {
    const at = (px: number, py: number): string => {
      const t = ((a + turn) * Math.PI) / 180

      return `${Math.round((px * Math.cos(t) - py * Math.sin(t)) * s)} ${Math.round((px * Math.sin(t) + py * Math.cos(t)) * s)}`
    }

    d += `c${at(-w, -l)} ${at(w, -l)} 0 0`
  }

  return d
}

const temari = (x: number, y: number, r: number, base: string, band: string): string =>
  `<circle class="f-${base}" cx="${x}" cy="${y}" r="${r}"/><g class="s-${band}" fill="none" stroke-width="3.4"><ellipse cx="${x}" cy="${y}" rx="${Math.round(r * 0.45)}" ry="${r - 1}"/><ellipse cx="${x}" cy="${y}" rx="${r - 1}" ry="${Math.round(r * 0.45)}"/><path d="M${x} ${y - r}v${r * 2}M${x - r} ${y}h${r * 2}"/></g>`
const peach = (x: number, y: number, s: number, color: string): string => `<path class="f-${color}" d="${floret(x, y, s, 0, 5, 1.5)}"/><circle class="f-gold" cx="${x}" cy="${y}" r="${Math.round(s * 0.2)}"/>`
const pouch = (x: number, y: number, color: string): string => `<path class="f-${color}" d="M${x - 8} ${y - 20}h16q22 14 18 34q-26 18 -52 0q-4 -20 18 -34z"/><path class="s-white" d="M${x - 12} ${y - 14}h24" stroke-width="4"/>`
const crane = (x: number, y: number, color: string): string => `<path class="f-${color}" d="M${x} ${y + 12}l-34 -10l16 -2l-8 -26l26 18l26 -24l-6 28l18 6z"/>`
/** 小さな着物の雛。 */
const doll = (x: number, y: number, robe: string, collar: string): string =>
  `<path class="f-${robe}" d="M${x} ${y - 6}l32 44h-64z"/><path class="f-${collar}" d="M${x} ${y - 4}l13 18l-13 24l-13 -24z"/><circle class="f-white" cx="${x}" cy="${y - 16}" r="14"/><path class="f-hair" d="M${x - 15} ${y - 15}a15 15 0 0 1 30 0q-15 -9 -30 0z"/>`

type Item = (x: number, y: number) => string

const ITEMS: readonly Item[] = [
  (x, y) => temari(x, y, 24, 'red', 'gold'),
  (x, y) => peach(x, y, 30, 'pink'),
  (x, y) => doll(x, y, 'purple', 'white'),
  (x, y) => pouch(x, y, 'green'),
  (x, y) => crane(x, y, 'white'),
  (x, y) => temari(x, y, 22, 'blue', 'white'),
  (x, y) => doll(x, y, 'red', 'gold'),
  (x, y) => peach(x, y, 26, 'white'),
  (x, y) => pouch(x, y, 'gold'),
]

/** つるし雛の一本。 */
function string(x: number, length: number, first: number, i: number): string {
  let out = ''
  let k = first

  for (let y = 70; y < length; y += 84) out += ITEMS[k++ % ITEMS.length]!(x, y)

  return `<g class="hang${i % 3}" style="transform-origin:${x}px -40px"><path class="s-cord" d="M${x} -40V${length - 10}" stroke-width="3"/>${out}<path class="s-cord" d="M${x} ${length - 10}v26M${x - 7} ${length + 2}v20M${x + 7} ${length + 2}v20" stroke-width="3" stroke-linecap="round"/></g>`
}

const HANGING = [[66, 400, 0], [164, 290, 4], [258, 200, 7], [1296, 190, 2], [1390, 290, 6], [1480, 400, 1], [1566, 320, 5]].map(([x, l, f], i) => string(x!, l!, f!, i)).join('')

const SWING =
  [0, 1, 2].map(i => `.hang${i} { animation: hang ${9 + i * 2}s ease-in-out infinite alternate${i === 1 ? '-reverse' : ''} }`).join('\n') +
  `
@keyframes hang { from { transform: rotate(-1.6deg) } to { transform: rotate(2deg) } }
.f-hair { fill: #2f2430 }
.drift { animation: drift 70s ease-in-out infinite alternate }
.drift-back { animation: drift 95s ease-in-out infinite alternate-reverse }
@keyframes drift { from { transform: translate(-60px, 0) } to { transform: translate(70px, 0) } }
`

const mists: readonly (readonly [number, number, number, number])[] = [
  [900, 640, 620, 2], [420, 700, 560, 2], [1250, 730, 480, 2], [700, 560, 560, 2], [300, 600, 520, 3], [1080, 800, 700, 2], [560, 780, 720, 2], [960, 470, 520, 2],
]

function hazes(count: number): string {
  const part = (p: 0 | 1): string => mists.slice(0, count).filter((_, i) => i % 2 === p).map(([x, y, w, rows], i) => haze(i * 5 + p + 3, x, y, w, rows, 14)).join('')

  return `<path class="drift f-mist" d="${part(0)}" opacity=".5"/><path class="drift-back f-mist" d="${part(1)}" opacity=".42"/>`
}

function flock(seed: number, count: number): string {
  const r = makeRandom(seed)
  let out = ''

  for (let i = 0; i < count; i++) {
    const x = Math.round(380 + r() * 840)
    const y = Math.round(640 + r() * 250)

    out += `<path class="b${i % 2} f-wing${i % 3 === 0 ? '2' : ''}" d="${butterfly(x, y, 17 + r() * 10, (r() - 0.5) * 70)}"/>`
  }

  return out
}

const BUTTERFLY = `.b0 { animation: flit 13s ease-in-out infinite alternate }
.b1 { animation: flit 17s ease-in-out infinite alternate-reverse }
@keyframes flit { 0% { transform: translate(-30px, 12px) } 35% { transform: translate(10px, -34px) } 65% { transform: translate(44px, -8px) } 100% { transform: translate(76px, -50px) } }
`

/** 金の霞のあいだを、蝶の群れが川のようにうねって昇る。 */
function feast(): string {
  const [x, y] = [760, 250]
  const r = makeRandom(35)
  const wings = ['', '', '', '']
  const late = ['', '', '', '']

  for (let i = 0; i < 190; i++) {
    const t = i / 189
    const wide = 40 + 130 * Math.sin(Math.PI * Math.min(1, t * 1.15))
    const px = 800 + Math.sin(t * 6.4 + 0.5) * (500 - 90 * t) + (r() - 0.5) * wide * 2
    const py = 930 - t * 960 + (r() - 0.5) * wide * 1.3
    const s = 12 + 22 * (1 - Math.abs(t - 0.35)) * (0.5 + r() * 0.6)
    const k = Math.floor(r() * 4)

    ;(i % 2 === 0 ? wings : late)[k] += butterfly(px, py, s, (r() - 0.5) * 100 + Math.cos(t * 6.4) * 40)
  }
  const draw = (parts: readonly string[]): string => parts.map((d, i) => `<path class="f-wing${i === 0 ? '' : i + 1}" d="${d}"/>`).join('')
  const petals: Fall = { name: 'petal', seconds: 22, vx: -150, sway: 40 }
  let twinkles = ''

  for (let i = 0; i < 60; i++) twinkles += place(SPARK, r() * W, r() * 820, 5 + r() * 12, 0)

  return frame(
    palette({ ...COLORS, ...FEAST }) +
      SWING +
      breathing('glow', x, y, 11, 1.14) +
      fallStyle(petals) +
      `.stream { animation: stream 12s ease-in-out infinite alternate }
.stream-late { animation: stream 15s ease-in-out infinite alternate-reverse }
@keyframes stream { 0% { transform: translate(-34px, 26px) } 40% { transform: translate(14px, -14px) } 100% { transform: translate(44px, -40px) } }
.twinkle { animation: twinkle 8s ease-in-out infinite alternate }
@keyframes twinkle { from { opacity: .95 } to { opacity: .35 } }
`,
    vertical('s-sky', ['top', 'mid', 'low']) + glow('s-sun', 'sun', 1) + vertical('s-gold', ['mist2', 'mist']),
    `<rect width="${W}" height="${H}" fill="url(#s-sky)"/>
<path class="night f-star" d="${stars(8, 120, 620)}"/>
<circle class="glow" cx="${x}" cy="${y}" r="520" fill="url(#s-sun)"/><circle class="f-sun" cx="${x}" cy="${y}" r="150"/>
<path class="drift-back" fill="url(#s-gold)" d="${haze(4, 420, 130, 640, 3, 19)}${haze(9, 1180, 250, 640, 4, 19)}${haze(17, 300, 420, 560, 3, 19)}" opacity=".85"/>
<path class="f-far" d="${ridge(5, 740, 120, 230)}"/><path class="f-hill" d="${ridge(13, 790, 80, 200)}"/>
<path class="drift" fill="url(#s-gold)" d="${haze(21, 980, 640, 760, 3, 19)}${haze(26, 360, 740, 640, 2, 19)}" opacity=".8"/>
<path class="f-near" d="${ridge(27, 830, 50, 260)}"/>
${field(1)}
<g class="stream-late">${draw(late)}</g><g class="stream">${draw(wings)}</g>
<path class="twinkle f-star" d="${twinkles}"/>
${HANGING}
<g class="f-pink">${fall(petals, 43, 46, (px, py, q) => fleck(px, py, 11 + q() * 10, q() * 360), 'opacity=".9"')}</g>`,
  )
}

export function nanohana(stage: Stage): string {
  return stage === 5 ? feast() : season(stage)
}

function season(stage: Level): string {
  return frame(
    palette(blend(COLORS, HAZY, SPRING[stage])) + SWING + BUTTERFLY,
    vertical('s-sky', ['top', 'mid', 'low']) + glow('s-sun', 'sun', 0.85),
    `<rect width="${W}" height="${H}" fill="url(#s-sky)"/>
<path class="night f-star" d="${stars(8, 70, 520)}" opacity="${1 - stage * 0.22}"/>
<circle cx="760" cy="200" r="280" fill="url(#s-sun)"/><circle class="f-sun" cx="760" cy="200" r="58" opacity=".9"/>
<path class="f-far" d="${ridge(5, 740, 120, 230)}"/><path class="f-hill" d="${ridge(13, 790, 80, 200)}"/><path class="f-near" d="${ridge(27, 830, 50, 260)}"/>
${hazes(MIST[stage])}
${field(FULL[stage])}
${flock(39, FLY[stage])}
${HANGING}`,
  )
}
