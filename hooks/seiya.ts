import { beam, blend, breathing, circle, fall, fallStyle, frame, glow, H, makeRandom, palette, place, rays, ridge, SPARK, stars, turning, TURNING, vertical, W } from './draw'
import type { Fall, Five, Level, Pair, Point, Stage } from './draw'

// 12月。街の灯りと、もみの木。使うほど灯りが増え、粉雪が降りだす。使い切ると、光の帯が木を巻いて昇り、街じゅうが輝く。
const LIT: Five = [0.16, 0.34, 0.55, 0.75, 0.9]
const BULBS: Five = [0, 0.4, 0.8, 1, 1]
const FLAKES: Five = [0, 0, 8, 30, 60]
const WHITE: Five = [0.1, 0.15, 0.3, 0.65, 1]
const NIGHT: Five = [0, 0.2, 0.45, 0.7, 1]

const COLORS: Record<string, Pair> = {
  top: ['#a9c0dc', '#070a1e'],
  mid: ['#d3d6e4', '#161a3c'],
  low: ['#f6ddd2', '#453a5e'],
  far: ['#b4b9d0', '#1f2448'],
  city: ['#979fbe', '#171b3a'],
  near: ['#7a84a6', '#0f122a'],
  pane: ['#ffe9b8', '#ffd27a'],
  pane2: ['#fff6e0', '#ffb765'],
  ground: ['#d9dde6', '#1b2040'],
  snow: ['#ffffff', '#c3cfea'],
  fir: ['#2f6e54', '#113a38'],
  fir2: ['#3f8562', '#1a4d46'],
  fir3: ['#245a48', '#0b2a2c'],
  trunk: ['#6a4c3c', '#2a1c1e'],
  red: ['#d63a44', '#e0525c'],
  gold: ['#f2bb3a', '#ffcf5c'],
  blue: ['#4a8fd6', '#6aacf5'],
  white: ['#ffffff', '#fff3d6'],
  pink: ['#f08ab0', '#ff9ac2'],
  wire: ['#6f7690', '#2c3358'],
  bulb: ['#ffd25c', '#ffd98a'],
  halo: ['#ffe6a8', '#ffcf7a'],
  post: ['#5a6078', '#0c1024'],
  sun: ['#fff6e2', '#eef2ff'],
  star: ['#ffffff', '#eef2ff'],
}

const DUSK: Record<string, Pair> = {
  top: ['#7f8fc0', '#050716'],
  mid: ['#c0b0cf', '#14143a'],
  low: ['#f7c4b4', '#54406c'],
  far: ['#9c98bd', '#1e2048'],
  city: ['#7a7ba6', '#15183a'],
  near: ['#5c6190', '#0c0f28'],
  ground: ['#e9edf5', '#2c3560'],
}

const SHINE: Record<string, Pair> = {
  top: ['#4a4fa8', '#03041a'],
  mid: ['#b87fc4', '#1c1250'],
  low: ['#ffc79a', '#7a3f86'],
  far: ['#8f7fb8', '#2c2060'],
  city: ['#6a5f9c', '#1c1648'],
  near: ['#4c487f', '#100c30'],
  ground: ['#f2e6f2', '#3c3476'],
  pane: ['#ffedb0', '#ffdf8a'],
  pane2: ['#ffffff', '#ffc46b'],
  fir: ['#2a7d5c', '#14554a'],
  fir2: ['#3c9a6c', '#1f6c5a'],
  fir3: ['#1c6048', '#0c3c38'],
  halo: ['#fff0b8', '#ffdc8a'],
  mint: ['#7fe0c0', '#8af0d0'],
}

/** ビルの並び。窓は四角い点で描く。 */
function skyline(seed: number, base: number, low: number, high: number, narrow: number, lit: number, size: number): { walls: string; panes: string; panes2: string } {
  const r = makeRandom(seed)
  const q = makeRandom(seed + 8)
  let walls = ''
  let panes = ''
  let panes2 = ''

  for (let x = -20; x < W + 20; ) {
    const w = Math.round(narrow * (0.8 + r() * 0.9))
    const h = Math.round(low + (high - low) * r() * (0.5 + 0.5 * r()) * 1.3)
    const top = base - h
    const kind = r()

    walls += `M${x} ${base + 60}V${top}${kind < 0.2 ? `l${Math.round(w / 2)} ${-Math.round(w * 0.45)}l${w - Math.round(w / 2)} ${Math.round(w * 0.45)}` : kind < 0.4 ? `h${Math.round(w * 0.2)}v-14h${Math.round(w * 0.6)}v14h${w - Math.round(w * 0.2) - Math.round(w * 0.6)}` : kind < 0.5 ? `h${Math.round(w / 2)}v-40v40h${w - Math.round(w / 2)}` : `h${w}`}V${base + 60}z`
    for (let wy = top + size * 3; wy < base + 20; wy += size * 3.4) {
      for (let wx = x + size * 2; wx < x + w - size; wx += size * 2.8) {
        const isLit = q() < lit
        const isPale = r() < 0.3

        if (!isLit) continue
        if (isPale) panes2 += `M${Math.round(wx)} ${Math.round(wy)}h0`
        else panes += `M${Math.round(wx)} ${Math.round(wy)}h0`
      }
    }
    x += w + (r() < 0.25 ? 10 : 2)
  }

  return { walls, panes, panes2 }
}

function city(lit: number): string {
  const far = skyline(11, 770, 60, 190, 74, lit * 0.55, 4)
  const near = skyline(29, 840, 60, 170, 108, lit, 7)

  return `<path class="f-far" d="${ridge(7, 690, 60, 300)}" opacity=".6"/><path class="f-city" d="${far.walls}"/><g fill="none" stroke-linecap="square" stroke-width="4"><path class="s-pane" d="${far.panes}" opacity=".8"/><path class="s-pane2" d="${far.panes2}" opacity=".8"/></g><path class="f-near" d="${near.walls}"/><g fill="none" stroke-linecap="square" stroke-width="7"><path class="s-pane" d="${near.panes}"/><path class="s-pane2" d="${near.panes2}"/></g>`
}

/** もみの木。段ごとに枝先をぎざぎざにする。 */
function tiers(x: number, base: number, width: number, height: number, count: number): readonly (readonly [string, number, number, number])[] {
  return Array.from({ length: count }, (_, k) => {
    const t = k / count
    const top = base - height + height * t * 0.82
    const foot = base - height + height * ((k + 1) / count) * 1 + height * 0.03
    const half = width * (0.26 + 0.74 * ((k + 1) / count))
    const teeth = 6 + k
    let d = `M${x} ${Math.round(top)}Q${Math.round(x + half * 0.28)} ${Math.round(top + (foot - top) * 0.72)} ${Math.round(x + half)} ${Math.round(foot)}`

    for (let i = 0; i < teeth; i++) {
      const step = (half * 2) / teeth

      d += `q${-Math.round(step * 0.25)} ${Math.round(step * 0.36)} ${-Math.round(step * 0.5)} ${Math.round(step * 0.12)}q${-Math.round(step * 0.25)} ${Math.round(step * 0.2)} ${-Math.round(step * 0.5)} ${-Math.round(step * 0.12)}`
    }

    return [`${d}Q${Math.round(x - half * 0.28)} ${Math.round(top + (foot - top) * 0.72)} ${x} ${Math.round(top)}Z`, foot, half, top] as const
  })
}

const TREE: Point = [236, 946]
const TIERS = tiers(TREE[0], 890, 216, 590, 5)

function fir(snow: number): string {
  const body = [...TIERS].reverse().map(([d], i) => `<path class="f-fir${i % 2 === 0 ? '' : '2'}" d="${d}"/>`).join('')
  const caps = TIERS.map(([, foot, half, top]) => `M${TREE[0]} ${Math.round(top)}Q${Math.round(TREE[0] - half * 0.28)} ${Math.round(top + (foot - top) * 0.72)} ${Math.round(TREE[0] - half)} ${Math.round(foot)}Q${Math.round(TREE[0] - half * 0.34)} ${Math.round(foot - 6)} ${Math.round(TREE[0] - half * 0.12)} ${Math.round(top + (foot - top) * 0.5)}Z`).join('')

  return `<path class="f-trunk" d="M${TREE[0] - 22} 880h44v76h-44z"/>${body}<path class="f-snow" d="${caps}" opacity="${Math.round(snow * 80) / 100}"/>`
}

const small = (x: number, base: number, w: number, h: number, snow: number): string => {
  const t = tiers(x, base, w, h, 3)

  return `<path class="f-trunk" d="M${x - 8} ${base - 6}h16v30h-16z"/>${[...t].reverse().map(([d], i) => `<path class="f-fir${i % 2 === 0 ? '3' : ''}" d="${d}"/>`).join('')}<path class="f-snow" d="${t.map(([, foot, half, top]) => `M${x} ${Math.round(top)}Q${Math.round(x - half * 0.28)} ${Math.round(top + (foot - top) * 0.72)} ${Math.round(x - half)} ${Math.round(foot)}L${Math.round(x - half * 0.1)} ${Math.round(top + (foot - top) * 0.6)}Z`).join('')}" opacity="${Math.round(snow * 80) / 100}"/>`
}

const COLORS5 = ['red', 'gold', 'blue', 'white', 'pink'] as const

/** 木の飾り玉と、たすきに掛けた豆電球。 */
function ornaments(bulbs: number): string {
  let lights = ''
  let balls = ''
  let wires = ''
  const x = TREE[0]

  TIERS.forEach(([, foot, half], k) => {
    const y = foot - 22
    const w = half * 0.84
    const n = 5 + k * 2

    wires += `M${Math.round(x - w)} ${Math.round(y - 26)}Q${x} ${Math.round(y + 26)} ${Math.round(x + w)} ${Math.round(y - 14)}`
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n
      const bx = x - w + w * 2 * t
      const by = y - 26 + 92 * t * (1 - t) + 10 * t

      if ((i * 7 + k * 3) % 10 < bulbs * 10) lights += `<circle class="bulb${(i + k) % 3}" cx="${Math.round(bx)}" cy="${Math.round(by)}" r="17" fill="url(#y-bulb)"/><circle class="f-bulb" cx="${Math.round(bx)}" cy="${Math.round(by)}" r="4.5"/>`
    }
    for (let i = 0; i < 2 + k; i++) {
      const t = (i + 0.7) / (2 + k + 0.4)
      const bx = Math.round(x - half * 0.7 + half * 1.4 * t)
      const by = Math.round(foot - 46 - ((i * 29 + k * 17) % 34))

      balls += `<circle class="f-${COLORS5[(i * 2 + k) % 5]}" cx="${bx}" cy="${by}" r="${11 + (k % 2) * 2}"/><circle cx="${bx - 4}" cy="${by - 4}" r="3" fill="#fff" opacity=".7"/>`
    }
  })

  return `<path class="s-wire" d="${wires}" stroke-width="2" fill="none"/>${balls}${lights}`
}

const topStar = (size: number): string => {
  const [x, y] = [TREE[0], 296]
  let d = ''

  for (let i = 0; i < 10; i++) {
    const a = (i * 36 - 90) * (Math.PI / 180)
    const l = i % 2 === 0 ? size : size * 0.42

    d += `${i === 0 ? 'M' : 'L'}${Math.round(x + Math.cos(a) * l)} ${Math.round(y + Math.sin(a) * l)}`
  }

  return `<path class="f-gold" d="${d}Z"/>`
}

/** 通りに渡した電球の列。 */
function strings(bulbs: number): string {
  const rows: readonly (readonly [number, number, number, number, number])[] = [[-20, 60, 800, 20, 90], [800, 20, 1620, 70, 100], [380, -10, 1240, -10, 130], [1120, 40, 1620, 190, 60]]
  let wires = ''
  let lights = ''

  rows.forEach(([x0, y0, x1, y1, sag], k) => {
    wires += `M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag * 2} ${x1} ${y1}`
    const n = Math.round((x1 - x0) / 52)

    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n
      const x = Math.round(x0 + (x1 - x0) * t)
      const y = Math.round(y0 + (y1 - y0) * t + sag * 4 * t * (1 - t) + 8)
      const isOn = (i * 7 + k * 3) % 10 < bulbs * 10

      lights += isOn ? `<circle class="bulb${(i + k) % 3}" cx="${x}" cy="${y}" r="22" fill="url(#y-bulb)"/><circle class="f-${k === 2 ? COLORS5[i % 5] : 'bulb'}" cx="${x}" cy="${y}" r="6.5"/>` : `<circle class="f-wire" cx="${x}" cy="${y}" r="5"/>`
    }
  })

  return `<path class="s-wire" d="${wires}" stroke-width="2.4" fill="none"/>${lights}`
}

/** 街灯。 */
const lamp = (x: number, y: number): string =>
  `<circle cx="${x}" cy="${y}" r="130" fill="url(#y-bulb)"/><path class="s-post" d="M${x} ${y + 24}V${H + 20}" stroke-width="9"/><path class="f-post" d="M${x - 26} ${y - 26}L${x} ${y - 48}L${x + 26} ${y - 26}ZM${x - 16} ${y + 22}h32v8h-32z"/><path class="f-bulb" d="M${x - 20} ${y - 24}h40l-6 46h-28z"/><path class="s-post" d="M${x - 20} ${y - 24}l6 46M${x + 20} ${y - 24}l-6 46" stroke-width="3"/>`

/** 贈り物の箱。 */
const gift = (x: number, y: number, w: number, h: number, box: string, ribbon: string): string =>
  `<path class="f-${box}" d="M${x} ${y - h}h${w}v${h}h${-w}z"/><path class="s-${ribbon}" d="M${x + w / 2} ${y - h}v${h}M${x} ${y - Math.round(h * 0.55)}h${w}" stroke-width="7"/><path class="s-${ribbon}" d="M${x + w / 2} ${y - h}q-26 -26 -24 -2q8 8 24 2q26 -26 24 -2q-8 8 -24 2" stroke-width="5" fill="none"/>`

const GIFTS = gift(96, 966, 66, 54, 'red', 'gold') + gift(316, 962, 78, 44, 'blue', 'white') + gift(176, 984, 84, 50, 'gold', 'red') + gift(280, 990, 58, 46, 'pink', 'white')

const BLINK = `.bulb0 { animation: bulb 7s ease-in-out infinite alternate }
.bulb1 { animation: bulb 9s ease-in-out infinite alternate-reverse }
.bulb2 { animation: bulb 8s ease-in-out -3s infinite alternate }
@keyframes bulb { from { opacity: 1 } to { opacity: .45 } }
`

const FALLS: readonly Fall[] = [
  { name: 'snow-a', seconds: 26, vx: -80, sway: 34 },
  { name: 'snow-b', seconds: 38, vx: -50, sway: -24 },
]

const ground = `<path class="f-ground" d="${ridge(41, 912, 24, 380)}"/><path class="f-snow" d="M-20 960Q300 926 640 958T1260 950T1620 968V1020H-20Z" opacity=".55"/>`
const defs = vertical('y-sky', ['top', 'mid', 'low']) + glow('y-bulb', 'halo', 0.75) + glow('y-sun', 'sun', 0.7)

/** 木に巻きつく光の帯の半分。isFront は手前側。 */
function ribbon(isFront: boolean, seed: number): { band: string; dots: string } {
  const r = makeRandom(seed)
  let band = ''
  let dots = ''
  let isBroken = true
  const turns = 5
  const n = turns * 24

  for (let i = 0; i <= n; i++) {
    const t = i / n
    const a = t * turns * Math.PI * 2
    const l = 330 * (1 - t) + 40
    const x = TREE[0] + Math.cos(a) * l
    const y = 930 - t * 620 + Math.sin(a) * l * 0.16
    const isNow = Math.sin(a) >= 0

    if (isNow !== isFront) {
      isBroken = true
      continue
    }
    band += `${isBroken ? 'M' : 'L'}${Math.round(x)} ${Math.round(y)}`
    isBroken = false
    if (r() < 0.8) dots += `M${Math.round(x + (r() - 0.5) * 44)} ${Math.round(y + (r() - 0.5) * 40)}h0`
  }

  return { band, dots }
}

/** 星から光が広がり、帯が木を巻いて昇る。空には色とりどりの玉ぼけ。 */
function shine(): string {
  const [x, y] = [TREE[0], 296]
  const r = makeRandom(61)
  const colors = ['gold', 'pink', 'blue', 'mint', 'white'] as const
  let bokeh = ''

  for (let i = 0; i < 64; i++) {
    const px = Math.round(((i * 0.7549) % 1) * W)
    const py = Math.round(40 + ((i * 0.5698 + r() * 0.04) % 1) * 800)
    const s = Math.round(16 + r() * 46)
    const c = colors[i % 5]!

    bokeh += `<g class="bokeh${i % 4}"><circle class="f-${c}" cx="${px}" cy="${py}" r="${s}" opacity=".2"/><circle class="s-${c}" cx="${px}" cy="${py}" r="${s}" fill="none" stroke-width="2" opacity=".5"/></g>`
  }
  let twinkles = ''

  for (let i = 0; i < 70; i++) twinkles += place(SPARK, r() * W, r() * 900, 5 + r() * 14, 0)
  const back = ribbon(false, 3)
  const front = ribbon(true, 5)
  const draw = (b: { band: string; dots: string }): string =>
    `<path class="s-gold" d="${b.band}" stroke-width="20" opacity=".28"/><path class="s-halo" d="${b.band}" stroke-width="8" opacity=".75"/><path class="s-white" d="${b.band}" stroke-width="3"/><path class="sparks s-white" d="${b.dots}" stroke-width="6"/>`
  const dust: Fall = { name: 'dust', seconds: 26, vx: 60, sway: 40 }

  return frame(
    palette({ ...COLORS, ...SHINE }) +
      BLINK +
      TURNING +
      turning('rays', x, y, 160) +
      turning('rays-back', x, y, -220) +
      breathing('glow', x, y, 9, 1.22) +
      fallStyle(dust) +
      FALLS.map(fallStyle).join('') +
      `.dust { animation-direction: reverse }
.bokeh0 { animation: bokeh 13s ease-in-out infinite alternate }
.bokeh1 { animation: bokeh 17s ease-in-out infinite alternate-reverse }
.bokeh2 { animation: bokeh 21s ease-in-out infinite alternate }
.bokeh3 { animation: bokeh 15s ease-in-out infinite alternate-reverse }
@keyframes bokeh { from { transform: translate(-20px, 24px); opacity: .9 } to { transform: translate(26px, -34px); opacity: .45 } }
.twinkle { animation: twinkle 7s ease-in-out infinite alternate }
@keyframes twinkle { from { opacity: 1 } to { opacity: .35 } }
.sparks { animation: twinkle 6s ease-in-out infinite alternate-reverse }
`,
    defs + glow('y-star', 'halo', 1) + beam('y-beam', 'halo', x, y, 1500, 0.4),
    `<rect width="${W}" height="${H}" fill="url(#y-sky)"/>
<path class="night f-star" d="${stars(8, 160, 620)}"/>
<path class="rays" d="${rays(6, x, y, 30, 2000, 24)}" fill="url(#y-beam)"/><path class="rays-back" d="${rays(15, x, y, 30, 1500, 16)}" fill="url(#y-beam)"/>
${bokeh}
${city(0.95)}
${ground}
${small(1250, 930, 70, 190, 0.6)}${small(1330, 950, 84, 230, 0.6)}${lamp(1560, 720)}
<circle class="glow" cx="${x}" cy="${y}" r="330" fill="url(#y-star)"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">${draw(back)}</g>
${fir(0.5)}${ornaments(1)}
<g fill="none" stroke-linecap="round" stroke-linejoin="round">${draw(front)}</g>
${topStar(62)}<path class="twinkle f-white" d="${place(SPARK, x, y, 104, 0)}" opacity=".85"/>
${GIFTS}${strings(1)}
<path class="twinkle f-white" d="${twinkles}"/>
<g class="f-gold">${fall(dust, 47, 60, (px, py, q) => circle(px, py, 2 + q() * 4), 'opacity=".9"')}</g>
<g class="f-snow">${fall(FALLS[0]!, 31, 30, (px, py, q) => circle(px, py, 3 + q() * 4), 'opacity=".9"')}</g>`,
  )
}

export function seiya(stage: Stage): string {
  return stage === 5 ? shine() : season(stage)
}

function season(stage: Level): string {
  const snow = WHITE[stage]

  return frame(
    palette(blend(COLORS, DUSK, NIGHT[stage])) + BLINK + FALLS.map(fallStyle).join(''),
    defs,
    `<rect width="${W}" height="${H}" fill="url(#y-sky)"/>
<path class="night f-star" d="${stars(8, 120, 600)}"/>
<circle cx="880" cy="330" r="260" fill="url(#y-sun)"/><circle class="f-sun" cx="880" cy="330" r="46" opacity=".85"/>
${city(LIT[stage])}
${ground}
${small(1250, 930, 70, 190, snow)}${small(1330, 950, 84, 230, snow)}${lamp(1560, 720)}
${fir(snow)}${ornaments(BULBS[stage])}${topStar(40)}
${GIFTS}${strings(BULBS[stage])}
<g class="f-snow">${fall(FALLS[1]!, 61, FLAKES[stage], (x, y, r) => circle(x, y, 2 + r() * 3), 'opacity=".75"')}${fall(FALLS[0]!, 31, Math.round(FLAKES[stage] * 0.6), (x, y, r) => circle(x, y, 3 + r() * 4), 'opacity=".9"')}</g>`,
  )
}
