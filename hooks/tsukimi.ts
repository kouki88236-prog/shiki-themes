import { beam, blend, breathing, circle, fall, fallStyle, fireflies, fleck, FLY, frame, glow, grass, H, haze, makeRandom, palette, place, rays, ridge, SPARK, stars, swaying, turning, TURNING, vertical, W } from './draw'
import type { Fall, Five, Level, Pair, Stage } from './draw'

// 9月。湖にのぼる月と、お供えの団子と、彼岸花。使うほど叢雲が月を隠し、団子が減る。使い切ると、うさぎのいる大きな月が水に映る。
const CLOUDS: Five = [0, 2, 4, 6, 8]
const DANGO: Five = [15, 12, 9, 5, 1]
const SHADE: Five = [0, 0.25, 0.5, 0.75, 1]
const BLOOMS: Five = [1, 1, 0.8, 0.55, 0.3]
const LAKE = 720

const COLORS: Record<string, Pair> = {
  top: ['#a9b4de', '#080a20'],
  mid: ['#e2c9d8', '#1b1c44'],
  low: ['#fde6c4', '#4b4372'],
  far: ['#b9a9c4', '#2a2854'],
  hill: ['#94879f', '#1b1a3c'],
  lake: ['#d9c9d4', '#2b2d5c'],
  deep: ['#8f8fb4', '#0b0c24'],
  wave: ['#fff6e2', '#8f8fc4'],
  path: ['#fff3cf', '#ffe6a8'],
  moon: ['#fffbe9', '#fff0c4'],
  rim: ['#fbe3a8', '#f2cf82'],
  mark: ['#f3dfae', '#e3c07e'],
  halo: ['#fff4cf', '#ffe3a0'],
  cloud: ['#f7eef2', '#39386a'],
  cloud2: ['#dccbd8', '#282752'],
  bank: ['#5f6b4f', '#12142c'],
  blade: ['#6f7f55', '#1a1e38'],
  stem: ['#5f7f48', '#2f4648'],
  red: ['#d1303c', '#c8354a'],
  rose: ['#f0656a', '#ee6a78'],
  wood: ['#c99a6a', '#6d4c3c'],
  wood2: ['#a87848', '#4a3230'],
  wood3: ['#8a5f38', '#33232a'],
  dango: ['#fffdf6', '#f0e6da'],
  dango2: ['#e6dccb', '#b9a9b2'],
  star: ['#ffffff', '#fff3d6'],
  fly: ['#ffe6a0', '#ffe08a'],
}

// 雲に隠れたとき
const VEIL: Record<string, Pair> = {
  top: ['#8e95a8', '#05060f'],
  mid: ['#b4b0bb', '#0e1020'],
  low: ['#d6cfcb', '#22233a'],
  far: ['#a09cab', '#181a2c'],
  hill: ['#807d8d', '#101222'],
  lake: ['#b3b0bb', '#191b30'],
  deep: ['#767a8f', '#060714'],
  wave: ['#eeeaea', '#54587a'],
  moon: ['#e8e3d6', '#a39a86'],
  rim: ['#dcd2bb', '#847a66'],
  cloud: ['#cfcad2', '#23253c'],
  cloud2: ['#aeaab8', '#191b2e'],
  red: ['#a8464a', '#7d3440'],
  rose: ['#c47a78', '#a35460'],
}

const GRAND: Record<string, Pair> = {
  top: ['#7f6fc0', '#05041c'],
  mid: ['#e79ab0', '#2a1650'],
  low: ['#ffd98a', '#8a4a78'],
  far: ['#a5739c', '#34205e'],
  hill: ['#7d5580', '#1e1242'],
  lake: ['#f0b48a', '#4b2a6a'],
  deep: ['#8a5f98', '#0c0626'],
  wave: ['#fff0c0', '#e0b8a0'],
  path: ['#fff2b8', '#ffe08a'],
  moon: ['#fffbe0', '#fff2c0'],
  rim: ['#ffd56a', '#ffc24a'],
  mark: ['#ffe29a', '#f2c060'],
  halo: ['#fff0b0', '#ffd27a'],
  cloud: ['#ffe6c4', '#6a3a78'],
  cloud2: ['#f5c4a8', '#4a2860'],
  red: ['#d81f3a', '#e02f4c'],
  rose: ['#ff6a70', '#ff7a88'],
}

/** 彼岸花。反り返る花びらと、長く伸びるしべ。 */
function lilies(seed: number, spots: readonly (readonly [number, number, number])[], open: number): { stems: string; petals: string; threads: string; tips: string } {
  const r = makeRandom(seed)
  const q = makeRandom(seed + 3)
  let stems = ''
  let petals = ''
  let threads = ''
  let tips = ''
  const i = Math.round

  for (const [x, y, size] of spots) {
    stems += `M${x} ${y}q${i((r() - 0.5) * 30)} ${i((H - y) / 2)} ${i((r() - 0.5) * 26)} ${H + 20 - y}`
    const isOpen = q() < open

    if (!isOpen) {
      for (let k = 0; k < 5; k++) {
        const s = (k - 2) / 2

        petals += `M${x} ${y}q${i(s * size * 0.1)} ${i(-size * 0.4)} ${i(s * size * 0.3)} ${i(-size * 0.62)}`
      }
      continue
    }
    for (let k = 0; k < 11; k++) {
      const a = -Math.PI * (0.02 + (0.96 * (k + r() * 0.5)) / 11)
      const dx = Math.cos(a) * size
      const dy = Math.sin(a) * size * 0.72

      petals += `M${x} ${y}c${i(dx * 0.45)} ${i(dy * 1.1)} ${i(dx * 1.05)} ${i(dy * 1.15)} ${i(dx * 1.02)} ${i(dy * 0.35)}q${i(-dx * 0.08)} ${i(size * 0.16)} ${i(-dx * 0.24)} ${i(size * 0.06)}`
      const l = 1.35 + r() * 0.25
      const ex = dx * l
      const ey = dy * 0.5 * l - size * 0.55

      threads += `M${x} ${y}q${i(dx * 0.95)} ${i(dy * 0.3)} ${i(ex)} ${i(ey)}`
      tips += circle(x + ex, y + ey, 2.4)
    }
  }

  return { stems, petals, threads, tips }
}

const SPOTS: readonly (readonly [number, number, number])[] = [
  [52, 742, 62], [150, 806, 70], [262, 760, 58], [330, 856, 66], [96, 892, 60], [212, 914, 64], [420, 916, 52], [-6, 850, 60],
  [1306, 900, 54], [1576, 742, 56], [1600, 850, 60],
]

function flowers(open: number): string {
  const l = lilies(31, SPOTS, open)

  return `<g class="sway"><path class="s-stem" d="${l.stems}" stroke-width="5" fill="none"/><g fill="none" stroke-linecap="round"><path class="s-red" d="${l.petals}" stroke-width="6.5"/><path class="s-rose" d="${l.threads}" stroke-width="1.8"/></g><path class="f-rose" d="${l.tips}"/></g>`
}

/** 三方に積んだ団子。n 個だけ残っている。 */
function offering(n: number): string {
  const [cx, floor] = [1456, 846]
  const r = 25
  const rows = [9, 4, 2] as const
  const spots: [number, number][] = []

  // 下の段は手前に4つ、奥に5つ
  for (let i = 0; i < 5; i++) spots.push([cx + (i - 2) * 44, floor - 32])
  for (let i = 0; i < 4; i++) spots.push([cx + (i - 1.5) * 46, floor - 18])
  for (let i = 0; i < rows[1]; i++) spots.push([cx + (i - 1.5) * 43, floor - 62])
  for (let i = 0; i < rows[2]; i++) spots.push([cx + (i - 0.5) * 42, floor - 102])
  const dots = spots.slice(0, n)
  const balls = dots.map(([x, y]) => `<circle class="f-dango2" cx="${x}" cy="${y}" r="${r}"/><circle class="f-dango" cx="${x - 2}" cy="${y - 4}" r="${r - 5}"/>`).join('')

  return `<path class="f-wood3" d="M${cx - 88} ${floor + 26}h176l14 130h-204z"/><path class="f-wood2" d="M${cx - 88} ${floor + 26}h176l4 36h-184z"/><circle class="f-wood3" cx="${cx}" cy="${floor + 100}" r="0"/><path class="f-deep" d="M${cx - 26} ${floor + 102}a26 26 0 0 1 52 0v14h-52z" opacity=".6"/>${balls}<path class="f-wood" d="M${cx - 132} ${floor - 2}h264l-16 34h-232z"/><path class="s-wood2" d="M${cx - 128} ${floor + 6}h256" stroke-width="4"/>`
}

/** 湖に落ちる月の光。手前ほど広い。 */
function path(seed: number, x: number, count: number, spread: number): string {
  const r = makeRandom(seed)
  let d = ''

  for (let i = 0; i < count; i++) {
    const t = i / (count - 1)
    const w = Math.round(spread * (0.3 + t * 0.9) * (0.4 + r() * 0.6))

    d += `M${Math.round(x + (r() - 0.5) * spread * (0.3 + t * 0.6) - w / 2)} ${Math.round(LAKE + 10 + t ** 1.5 * 250)}h${w}`
  }

  return d
}

function waves(seed: number): string {
  const r = makeRandom(seed)
  let d = ''

  for (let i = 0; i < 40; i++) {
    const depth = r()

    d += `M${Math.round(r() * W)} ${Math.round(LAKE + 10 + depth * 260)}h${Math.round(24 + depth * 90)}`
  }

  return d
}

const cloudRows: readonly (readonly [number, number, number, number])[] = [
  [250, 330, 380, 3], [520, 210, 420, 2], [1120, 150, 520, 3], [330, 250, 460, 2], [420, 300, 520, 3], [800, 360, 560, 2], [340, 200, 520, 2], [390, 350, 620, 3],
]

function clouds(count: number): string {
  const part = (p: 0 | 1): string =>
    cloudRows.slice(0, count).filter((_, i) => i % 2 === p).map(([x, y, w, rows], i) => haze(i * 3 + p + 11, x, y, w, rows, 15)).join('')

  return `<g class="drift"><path class="f-cloud2" d="${part(1)}" opacity=".88"/></g><g class="drift-back"><path class="f-cloud" d="${part(0)}" opacity=".88"/></g>`
}

// 月のうさぎ。体・頭・耳二つと、臼と杵
const rabbit = (x: number, y: number, s: number, flip: 1 | -1): string => {
  const at = (px: number, py: number): string => `${Math.round(x + px * s * flip)} ${Math.round(y + py * s)}`

  return `M${at(-46, 60)}C${at(-74, 20)} ${at(-50, -26)} ${at(-8, -30)}C${at(-12, -52)} ${at(2, -70)} ${at(20, -72)}C${at(0, -110)} ${at(2, -150)} ${at(12, -160)}C${at(30, -140)} ${at(34, -104)} ${at(32, -76)}C${at(34, -110)} ${at(50, -140)} ${at(64, -144)}C${at(68, -116)} ${at(58, -84)} ${at(46, -66)}C${at(66, -54)} ${at(70, -34)} ${at(54, -24)}C${at(46, -18)} ${at(36, -18)} ${at(30, -18)}L${at(66, -4)}L${at(62, 10)}L${at(24, 4)}C${at(34, 24)} ${at(36, 44)} ${at(46, 60)}Z`
}

/** 大きな月に、餅をつくうさぎ。光の道が湖を渡ってくる。 */
function grand(): string {
  const [x, y, size] = [500, 360, 290]
  const r = makeRandom(77)
  let twinkles = ''

  for (let i = 0; i < 60; i++) twinkles += place(SPARK, r() * W, r() * 690, 4 + r() * 11, 0)
  const petals: Fall = { name: 'petal', seconds: 24, vx: 130, sway: 40 }

  return frame(
    palette({ ...COLORS, ...GRAND }) +
      FLY +
      TURNING +
      turning('beams', x, y, 190) +
      breathing('glow', x, y, 12, 1.1) +
      fallStyle(petals) +
      swaying('sway', 200, 1020, 7, -1.4, 1.8) +
      swaying('mallet', 598, 440, 6, -4, 16) +
      `.drift { animation: drift 60s ease-in-out infinite alternate }
.drift-back { animation: drift 80s ease-in-out infinite alternate-reverse }
@keyframes drift { from { transform: translate(-50px, 0) } to { transform: translate(70px, 0) } }
.path { animation: path 10s ease-in-out infinite alternate }
@keyframes path { from { transform: translate(-8px, 0); opacity: .95 } to { transform: translate(8px, 0); opacity: .7 } }
.twinkle { animation: twinkle 8s ease-in-out infinite alternate }
@keyframes twinkle { from { opacity: .95 } to { opacity: .35 } }
.ring { animation: ring 18s ease-out infinite; transform-origin: ${x}px ${y}px }
.ring-late { animation-delay: -9s }
@keyframes ring { 0% { transform: scale(1); opacity: 0 } 20% { opacity: .55 } 100% { transform: scale(2.6); opacity: 0 } }
`,
    vertical('t-sky', ['top', 'mid', 'low']) + vertical('t-lake', ['lake', 'deep']) + glow('t-halo', 'halo', 0.95) + glow('t-fly', 'fly', 0.8) + beam('t-beam', 'halo', x, y, 1250, 0.42) +
      '<radialGradient id="t-disc" cx=".45" cy=".4" r=".62"><stop offset="0" class="g-moon"/><stop offset=".72" class="g-moon"/><stop offset="1" class="g-rim"/></radialGradient>',
    `<rect width="${W}" height="${H}" fill="url(#t-sky)"/>
<path class="night f-star" d="${stars(8, 170, 640)}"/>
<path class="beams" d="${rays(6, x, y, 40, 1800, 28)}" fill="url(#t-beam)"/>
<circle class="glow" cx="${x}" cy="${y}" r="560" fill="url(#t-halo)"/>
<g fill="none"><circle class="ring s-halo" cx="${x}" cy="${y}" r="${size}" stroke-width="4" opacity=".35"/><circle class="ring ring-late s-halo" cx="${x}" cy="${y}" r="${size}" stroke-width="4" opacity=".18"/></g>
<circle cx="${x}" cy="${y}" r="${size}" fill="url(#t-disc)"/>
<g class="f-mark"><path d="${rabbit(400, 420, 1.15, 1)}${rabbit(664, 438, 0.95, -1)}"/><path d="M500 436h84l-12 54l12 32h-84l12 -32z"/><path d="M510 440a32 14 0 0 1 64 0z" class="f-moon"/></g>
<g class="mallet s-mark" fill="none" stroke-linecap="round"><path d="M598 440L506 358" stroke-width="10"/><path d="M522 336L478 386" stroke-width="30"/></g>
<g class="drift"><path class="f-cloud2" d="${haze(4, 170, 560, 420, 3, 15)}${haze(9, 1180, 200, 420, 2, 15)}" opacity=".9"/></g><g class="drift-back"><path class="f-cloud" d="${haze(2, 820, 590, 420, 2, 15)}${haze(5, 1120, 320, 460, 2, 15)}" opacity=".9"/></g>
<path class="f-far" d="${ridge(6, 690, 90, 250)}"/>
<path class="f-hill" d="${ridge(21, 720, 50, 160)}"/>
<rect y="${LAKE}" width="${W}" height="${H - LAKE}" fill="url(#t-lake)"/>
<path class="s-wave" d="${waves(7)}" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>
<g class="path" stroke-linecap="round"><path class="s-path" d="${path(5, x, 24, 420)}" stroke-width="8" opacity=".9"/><path class="s-moon" d="${path(9, x, 14, 200)}" stroke-width="6" opacity=".8"/></g>
<path class="twinkle f-star" d="${twinkles}"/>
${fireflies(51, 40, [60, 480, 1380, 960], 't-fly', '#fffbe0', 24)}
<path class="f-bank" d="M-20 880Q200 840 420 930T720 1020H-20ZM1620 880Q1440 880 1300 950T1080 1020H1620Z"/><path class="f-blade" d="${grass(13, 960, 60, 110, -30, 520)}${grass(17, 965, 40, 90, 1230, 1640)}"/>
${flowers(1)}${offering(15)}
<g class="f-rose">${fall(petals, 43, 46, (px, py, q) => fleck(px, py, 9 + q() * 9, q() * 360), 'opacity=".9"')}</g>`,
  )
}

export function tsukimi(stage: Stage): string {
  return stage === 5 ? grand() : season(stage)
}

function season(stage: Level): string {
  const t = SHADE[stage]
  const [x, y, size] = [390, 270, 118]
  const lit = Math.round((1 - t * 0.8) * 100) / 100

  return frame(
    palette(blend(COLORS, VEIL, t)) +
      swaying('sway', 200, 1020, 9, -1, 1.4) +
      `.drift { animation: drift 90s ease-in-out infinite alternate }
.drift-back { animation: drift 120s ease-in-out infinite alternate-reverse }
@keyframes drift { from { transform: translate(-40px, 0) } to { transform: translate(60px, 0) } }
.path { animation: path 12s ease-in-out infinite alternate }
@keyframes path { from { transform: translate(-6px, 0) } to { transform: translate(6px, 0) } }
`,
    vertical('t-sky', ['top', 'mid', 'low']) + vertical('t-lake', ['lake', 'deep']) + glow('t-halo', 'halo', 0.2 + 0.6 * lit) +
      '<radialGradient id="t-disc" cx=".45" cy=".4" r=".62"><stop offset="0" class="g-moon"/><stop offset=".72" class="g-moon"/><stop offset="1" class="g-rim"/></radialGradient>',
    `<rect width="${W}" height="${H}" fill="url(#t-sky)"/>
<g opacity="${lit}"><path class="night f-star" d="${stars(8, 110, 600)}"/></g>
<circle cx="${x}" cy="${y}" r="360" fill="url(#t-halo)"/>
<circle cx="${x}" cy="${y}" r="${size}" fill="url(#t-disc)"/>
<path class="f-mark" d="${rabbit(370, 292, 0.5, 1)}M410 306h34l-5 20l5 14h-34l5 -14z" opacity=".75"/>
${clouds(CLOUDS[stage])}
<path class="f-far" d="${ridge(6, 690, 90, 250)}"/>
<path class="f-hill" d="${ridge(21, 720, 50, 160)}"/>
<rect y="${LAKE}" width="${W}" height="${H - LAKE}" fill="url(#t-lake)"/>
<path class="s-wave" d="${waves(7)}" stroke-width="2.5" stroke-linecap="round" opacity=".4"/>
<g class="path" opacity="${lit}"><path class="s-path" d="${path(5, x, 20, 170)}" stroke-width="6" stroke-linecap="round" opacity=".75"/></g>
<path class="f-bank" d="M-20 880Q200 840 420 930T720 1020H-20ZM1620 880Q1440 880 1300 950T1080 1020H1620Z"/><path class="f-blade" d="${grass(13, 960, 60, 110, -30, 520)}${grass(17, 965, 40, 90, 1230, 1640)}"/>
${flowers(BLOOMS[stage])}${offering(DANGO[stage])}`,
  )
}
