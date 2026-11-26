import { beam, blend, circle, crystal, fall, fallStyle, frame, glow, H, makeRandom, palette, place, rays, ridge, SPARK, stars, vertical, W } from './draw'
import type { Fall, Five, Level, Stage } from './draw'

// 冬。昼は雪の里、夜は窓に灯りのともる雪明かり。使うほど降り積もり、吹雪く。使い切ると空が晴れて、昼は虹色の暈、夜はオーロラ。
const FINE: Five = [14, 40, 60, 80, 90]
const MIDDLE: Five = [0, 22, 46, 66, 84]
const LARGE: Five = [0, 6, 26, 42, 56]
const WIND: Five = [0.6, 0.8, 1, 1.9, 3]
const LOAD: Five = [0.3, 0.46, 0.62, 0.8, 0.95]
const GROUND: Five = [988, 970, 945, 912, 872]
const VEIL: Five = [0, 0, 0, 0.22, 0.42]
const CLEAR: Five = [1, 0.5, 0, 0, 0]
const STARS: Five = [1, 0.8, 0.55, 0.2, 0]
type Tree = { trunk: string; green: string; snow: string }

function conifer(x: number, foot: number, height: number, load: number): Tree {
  let green = ''
  let snow = ''

  for (let i = 0; i < 4; i++) {
    const top = foot - height + (height * i * 0.2)
    const bottom = top + height * 0.34
    const half = height * (0.1 + i * 0.065)
    const at = (px: number, py: number): string => `${Math.round(px)} ${Math.round(py)}`

    green += `M${at(x, top)}L${at(x + half, bottom)}Q${at(x, bottom - 12)} ${at(x - half, bottom)}Z`
    snow += `M${at(x, top)}L${at(x + half * load, top + (bottom - top) * load)}Q${at(x + half * 0.3, top + (bottom - top) * load * 0.8)} ${at(x + half * 0.1, top + (bottom - top) * load * 1.16)}Q${at(x - half * 0.2, top + (bottom - top) * load * 0.8)} ${at(x - half * load, top + (bottom - top) * load)}Z`
  }

  return { trunk: `M${x - 5} ${foot - 30}h10v40h-10z`, green, snow }
}

function wood(list: readonly (readonly [number, number, number])[], load: number): string {
  return list
    .map(([x, foot, height]) => {
      const t = conifer(x, foot, height, load)

      return `<path class="f-trunk" d="${t.trunk}"/><path class="f-green" d="${t.green}"/><path class="f-snow" d="${t.snow}"/>`
    })
    .join('')
}

/** 茅葺きの急な屋根に雪をのせた家。 */
function house(x: number, y: number, k: number): string {
  const p = (px: number, py: number): string => `${Math.round(x + px * k)} ${Math.round(y + py * k)}`

  return (
    `<ellipse class="night" cx="${x}" cy="${y - 20 * k}" rx="${Math.round(190 * k)}" ry="${Math.round(130 * k)}" fill="url(#f-lamp)"/>` +
    `<path class="f-wall" d="M${p(-74, -62)}L${p(74, -62)}L${p(74, 8)}L${p(-74, 8)}Z"/>` +
    `<path class="f-roof" d="M${p(-104, -50)}L${p(-8, -186)}L${p(8, -186)}L${p(104, -50)}Z"/>` +
    `<path class="f-snow" d="M${p(-108, -46)}Q${p(-60, -128)} ${p(-12, -194)}Q${p(0, -204)} ${p(12, -194)}Q${p(60, -128)} ${p(108, -46)}Q${p(86, -62)} ${p(66, -74)}Q${p(34, -88)} ${p(0, -78)}Q${p(-40, -90)} ${p(-66, -72)}Q${p(-88, -62)} ${p(-108, -46)}Z"/>` +
    `<path class="f-window" d="M${p(-52, -44)}L${p(-16, -44)}L${p(-16, -12)}L${p(-52, -12)}ZM${p(14, -46)}L${p(48, -46)}L${p(48, 6)}L${p(14, 6)}Z"/>` +
    `<path class="s-wall" d="M${p(-34, -44)}L${p(-34, -12)}M${p(-52, -28)}L${p(-16, -28)}M${p(31, -46)}L${p(31, 6)}" stroke-width="3" fill="none"/>`
  )
}

function peaks(seed: number, base: number, height: number): { rock: string; cap: string } {
  const r = makeRandom(seed)
  let rock = `M-60 ${H}V${base}`
  let cap = ''
  let x = -60

  while (x < W + 60) {
    const w = Math.round(180 + r() * 160)
    const top = Math.round(base - height * (0.55 + r() * 0.45))
    const px = x + Math.round(w * (0.42 + r() * 0.16))
    const h = base - top

    rock += `L${px} ${top}L${x + w} ${Math.round(base - r() * 40)}`
    cap += `M${px} ${top}L${Math.round(px + w * 0.2)} ${Math.round(top + h * 0.42)}L${Math.round(px + w * 0.08)} ${Math.round(top + h * 0.36)}L${px} ${Math.round(top + h * 0.56)}L${Math.round(px - w * 0.07)} ${Math.round(top + h * 0.34)}L${Math.round(px - w * 0.19)} ${Math.round(top + h * 0.44)}Z`
    x += w
  }

  return { rock: `${rock}V${H}Z`, cap }
}

const falls = (wind: number): readonly Fall[] => [
  { name: 'snow-a', seconds: 22 / Math.sqrt(wind), vx: -110 * wind, sway: 26 },
  { name: 'snow-b', seconds: 34 / Math.sqrt(wind), vx: -90 * wind, sway: -20 },
  { name: 'snow-c', seconds: 52 / Math.sqrt(wind), vx: -70 * wind, sway: 14 },
]

const mountains = peaks(9, 720, 270)

const COLORS = {
    top: ['#b9cddd', '#050b16'],
    mid: ['#d9e5ee', '#0d1c33'],
    low: ['#f2f6f9', '#24405f'],
    rock: ['#a9bfd0', '#0c1828'],
    cap: ['#f7fafc', '#5c7a99'],
    far: ['#dde8f0', '#24384f'],
    near: ['#edf3f7', '#2f455f'],
    front: ['#fbfdfe', '#3c546f'],
    green: ['#4f7466', '#12262b'],
    trunk: ['#6b5648', '#0f1318'],
    snow: ['#ffffff', '#8aa3bd'],
    wall: ['#8a6f58', '#241d1c'],
    roof: ['#6f5a47', '#191616'],
    window: ['#f3dfb0', '#ffc873'],
    lamp: ['#ffd9a0', '#ffb55e'],
    moon: ['#ffffff', '#eaf2fb'],
    flake: ['#ffffff', '#e6f0fa'],
    veil: ['#f1f5f8', '#2c425c'],
} as const

// よく晴れた冬の日
const FINE_DAY = {
  top: ['#86b8dd', '#03060f'],
  mid: ['#bcdaee', '#081428'],
  low: ['#eaf3f8', '#1b3452'],
} as const

// 使い切ったとき
const POLAR = {
  top: ['#5f9fe0', '#02030d'],
  mid: ['#a8d2f3', '#07142e'],
  low: ['#fbe9f2', '#17506a'],
  rock: ['#8fb0d2', '#0a1a30'],
  cap: ['#ffffff', '#7fd0c8'],
  far: ['#d3e6f6', '#1c4258'],
  near: ['#e6eefb', '#2a5568'],
  front: ['#fdfbff', '#3f7482'],
  snow: ['#ffffff', '#a4e0da'],
  window: ['#ffdf9a', '#ffcf7a'],
  lamp: ['#ffd9a0', '#ffc06a'],
  moon: ['#fffdf2', '#f2fffb'],
  jade: ['#8ff0cf', '#3dffb0'],
  blue: ['#9fd8ff', '#42c8ff'],
  violet: ['#d3b4ff', '#b06bff'],
  rose: ['#ffb9d6', '#ff6bb8'],
  ice: ['#ffffff', '#e8fffb'],
} as const
type Light = 'jade' | 'blue' | 'violet' | 'rose'

/** ひだのあるオーロラの幕。下の縁が明るく、上へ向かって消える。 */
function curtain(seed: number, base: number, height: number, wave: number, name: Light): string {
  const r = makeRandom(seed)
  const p = r() * 6
  const edge = (x: number): number => Math.round(base + Math.sin(x / 210 + p) * wave + Math.sin(x / 93 + p * 2) * wave * 0.4)
  let down = ''
  let up = ''
  let folds = ''

  for (let x = -160; x <= W + 160; x += 40) {
    down += `${down === '' ? 'M' : 'L'}${x} ${edge(x)}`
    up = `L${x + 26} ${Math.round(edge(x) - height * (0.62 + 0.38 * Math.sin(x / 130 + p * 3)))}${up}`
  }
  for (let i = 0; i < 70; i++) {
    const x = Math.round(r() * (W + 200) - 100)
    const w = 4 + Math.round(r() * 12)
    const h = Math.round(height * (0.35 + r() * 0.7))

    folds += `M${x} ${edge(x)}h${w}l${Math.round(h * 0.05)} ${-h}h${-Math.round(w * 0.6)}z`
  }

  return `<g opacity=".66"><path d="${down}${up}Z" fill="url(#f-${name})"/><path d="${folds}" fill="url(#f-${name})"/><path class="s-${name}" d="${down}" fill="none" stroke-width="3" stroke-linejoin="round"/></g>`
}

const veil = (low: Light, high: Light): string =>
  `<linearGradient id="f-${low}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" class="g-${low}" stop-opacity=".85"/><stop offset=".35" class="g-${low}" stop-opacity=".5"/><stop offset=".7" class="g-${high}" stop-opacity=".28"/><stop offset="1" class="g-${high}" stop-opacity="0"/></linearGradient>`

function sparks(seed: number, count: number): string {
  const r = makeRandom(seed)
  let d = ''

  for (let i = 0; i < count; i++) d += place(SPARK, r() * W, r() * 940, 7 + r() * 15, 0)

  return d
}

/** 吹雪がやみ、空いっぱいの光と、氷の粒のきらめき。 */
function polar(): string {
  const [x, y] = [1210, 200]
  const layers = falls(0.5)
  const halo = ([['rose', 236], ['lamp', 229], ['jade', 222], ['blue', 215], ['violet', 208]] as const)
    .map(([name, radius]) => `<circle class="s-${name}" cx="${x}" cy="${y}" r="${radius}"/>`)
    .join('')

  return frame(
    palette({ ...COLORS, ...POLAR }) +
      layers.map(fallStyle).join('') +
      `.hearth { animation: hearth 10s ease-in-out infinite alternate }
.veil-a { animation: wave 17s ease-in-out infinite alternate }
.veil-b { animation: wave 23s ease-in-out infinite alternate-reverse }
.veil-c { animation: wave 29s ease-in-out infinite alternate }
.twinkle-0 { animation: twinkle 8s ease-in-out infinite alternate }
.twinkle-1 { animation: twinkle 11s ease-in-out infinite alternate-reverse }
.twinkle-2 { animation: twinkle 14s ease-in-out infinite alternate }
.rays, .halo { transform-origin: ${x}px ${y}px }
.rays { animation: spin 200s linear infinite }
.halo { animation: halo 13s ease-in-out infinite alternate }
@keyframes hearth { from { opacity: 1 } to { opacity: .86 } }
@keyframes wave { from { transform: translate(-70px, 0) scale(1, 1); opacity: 1 } to { transform: translate(70px, -14px) scale(1, 1.06); opacity: .72 } }
@keyframes twinkle { from { opacity: 1 } to { opacity: .2 } }
@keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
@keyframes halo { from { transform: scale(1); opacity: .95 } to { transform: scale(1.05); opacity: .6 } }
`,
    vertical('f-sky', ['top', 'mid', 'low']) + glow('f-lamp', 'lamp', 0.75) + glow('f-moon', 'moon', 0.8) + beam('f-beam', 'moon', x, y, 850, 0.26) + veil('jade', 'blue') + veil('blue', 'violet') + veil('violet', 'rose'),
    `<rect width="${W}" height="${H}" fill="url(#f-sky)"/>
<path class="night f-moon" d="${stars(29, 190, 640)}"/>
<path class="rays" d="${rays(15, x, y, 30, 1400, 20)}" fill="url(#f-beam)"/>
<g class="veil-c">${curtain(5, 300, 330, 46, 'violet')}</g>
<g class="veil-b">${curtain(11, 430, 360, 56, 'blue')}</g>
<g class="veil-a">${curtain(19, 560, 400, 50, 'jade')}</g>
<circle cx="${x}" cy="${y}" r="330" fill="url(#f-moon)"/>
<g class="halo" fill="none" stroke-width="8">${halo}</g>
<circle class="f-moon" cx="${x}" cy="${y}" r="56"/>
<path class="f-moon" d="${place(SPARK, x - 222, y, 64, 0)}${place(SPARK, x + 222, y, 64, 0)}${place(SPARK, x, y - 222, 40, 0)}" opacity=".95"/>
<path class="f-rock" d="${mountains.rock}"/><path class="f-cap" d="${mountains.cap}"/>
<path class="f-far" d="${ridge(3, 780, 60, 220)}"/>
${wood([[330, 800, 120], [392, 806, 92], [1180, 800, 104], [1246, 806, 138], [1308, 800, 96]], 0.9)}
<path class="f-near" d="${ridge(12, 860, 46, 190)}"/>
${wood([[30, 890, 300], [1440, 880, 250], [1570, 900, 340]], 0.9)}
<g class="hearth">${house(188, 884, 0.95)}${house(1352, 872, 0.62)}</g>
<path class="f-front" d="${ridge(25, 925, 40, 200)}"/>
<g class="f-ice">${fall(layers[2]!, 71, 60, (px, py, r) => circle(px, py, 1.4 + r() * 1.6), 'opacity=".9"')}</g>
<path class="twinkle-0 f-ice" d="${sparks(3, 34)}"/><path class="twinkle-1 f-ice" d="${sparks(14, 34)}"/><path class="twinkle-2 f-ice" d="${sparks(26, 34)}"/>
${fall(layers[1]!, 83, 12, (px, py, r) => crystal(px, py, 16 + r() * 10, r() * 60), 'fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity=".8"')}
${fall(layers[0]!, 97, 7, (px, py, r) => crystal(px, py, 34 + r() * 22, r() * 60), 'fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity=".9"')}`,
  )
}

export function fuyu(stage: Stage): string {
  return stage === 5 ? polar() : season(stage)
}

function season(stage: Level): string {
  const layers = falls(WIND[stage])
  const load = LOAD[stage]

  return frame(
  palette(blend(COLORS, FINE_DAY, CLEAR[stage])) +
    layers.map(fallStyle).join('') +
    `.hearth { animation: hearth 10s ease-in-out infinite alternate }
@keyframes hearth { from { opacity: 1 } to { opacity: .86 } }
`,
  vertical('f-sky', ['top', 'mid', 'low']) + glow('f-lamp', 'lamp', 0.6) + glow('f-moon', 'moon', 0.45),
  `<rect width="${W}" height="${H}" fill="url(#f-sky)"/>
<g opacity="${STARS[stage]}"><path class="night f-moon" d="${stars(29, 130, 560)}"/></g>
<circle cx="1210" cy="190" r="210" fill="url(#f-moon)"/><circle class="f-moon" cx="1210" cy="190" r="42"/>
<path class="f-rock" d="${mountains.rock}"/><path class="f-cap" d="${mountains.cap}"/>
<path class="f-far" d="${ridge(3, 780, 60, 220)}"/>
${wood([[330, 800, 120], [392, 806, 92], [1180, 800, 104], [1246, 806, 138], [1308, 800, 96]], load)}
<path class="f-near" d="${ridge(12, 860, 46, 190)}"/>
${wood([[30, 890, 300], [1440, 880, 250], [1570, 900, 340]], load)}
<g class="hearth">${house(188, 884, 0.95)}${house(1352, 872, 0.62)}</g>
<path class="f-front" d="${ridge(25, GROUND[stage], 40, 200)}"/>
<rect class="f-veil" width="${W}" height="${H}" opacity="${VEIL[stage]}"/>
${fall(layers[2]!, 71, FINE[stage], (x, y, r) => circle(x, y, 1.2 + r() * 1.2), 'opacity=".7" fill="#ffffff"')}
${fall(layers[1]!, 83, MIDDLE[stage], (x, y, r) => circle(x, y, 2.2 + r() * 1.6), 'opacity=".8" fill="#ffffff"')}
${fall(layers[0]!, 97, LARGE[stage], (x, y, r) => circle(x, y, 3.6 + r() * 2.4), 'opacity=".9" fill="#ffffff"')}`,
  )
}
