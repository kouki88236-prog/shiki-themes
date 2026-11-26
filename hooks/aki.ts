import { along, beam, blend, curve, fall, fallStyle, fleck, frame, glow, H, litter, makeRandom, MAPLE, palette, place, rays, ridge, SPARK, stars, swirl, vertical, W } from './draw'
import type { Fall, Five, Level, Point, Stage } from './draw'

// 秋。昼は紅葉の山、夜はすすきと満月。使うほど葉が色づいて散り、月が欠ける。使い切ると、昼は燃える夕日、夜は皆既月食。
// 緑・黄・橙・赤の割合の区切り
const TINTS: readonly (readonly [number, number, number])[] = [
  [0.6, 0.9, 1],
  [0.2, 0.62, 0.88],
  [0, 0.22, 0.55],
  [0, 0.1, 0.4],
  [0, 0.05, 0.3],
]
const KEEP: Five = [1, 1, 1, 0.45, 0.06]
const NEAR: Five = [1, 4, 10, 18, 3]
const FAR: Five = [2, 6, 13, 22, 5]
const CARPET: Five = [0, 8, 34, 90, 130]
const MOON: Five = [1, 0.78, 0.5, 0.24, 0.07]

/** 左側が光る、欠けていく月。lit は光っている割合。 */
function moon(lit: number): string {
  const [x, y, r] = [390, 215, 84]
  const inner = Math.round(r * Math.abs(1 - 2 * lit))

  return `M${x} ${y - r}A${r} ${r} 0 0 0 ${x} ${y + r}A${inner} ${r} 0 0 ${lit > 0.5 ? 0 : 1} ${x} ${y - r}Z`
}
const BRANCHES: readonly (readonly [number, readonly Point[]])[] = [
  [12, [[1660, 20], [1500, 110], [1350, 130], [1200, 205]]],
  [7, [[1500, 110], [1440, 230], [1400, 330]]],
  [9, [[1660, 230], [1570, 310], [1530, 430]]],
  [8, [[-60, 60], [70, 110], [190, 100], [270, 150]]],
]

function leaves(seed: number, stage: Level): readonly [string, string, string, string] {
  const r = makeRandom(seed)
  const q = makeRandom(seed + 5)
  const out: [string, string, string, string] = ['', '', '', '']
  const [green, gold, orange] = TINTS[stage]!

  for (const [, points] of BRANCHES) {
    for (const [x, y] of along(points, 21)) {
      for (let i = 0; i < 2; i++) {
        const d = place(MAPLE, x + (r() - 0.5) * 84, y + 8 + (r() - 0.5) * 78, 17 + r() * 13, 120 + r() * 120)
        const pick = r()

        if (q() < KEEP[stage]) out[pick < green ? 3 : pick < gold ? 2 : pick < orange ? 1 : 0] += d
      }
    }
  }

  return out
}

/** すすきの株。茎と、片側に垂れる穂。 */
function pampas(seed: number, x0: number, count: number, spread: number, lean: number): { stems: string; plumes: string } {
  const r = makeRandom(seed)
  let stems = ''
  let plumes = ''

  for (let i = 0; i < count; i++) {
    const x = Math.round(x0 + (r() - 0.5) * spread)
    const height = 200 + r() * 190
    const tx = Math.round(x + lean * (50 + r() * 70))
    const ty = Math.round(H + 20 - height)

    stems += `M${x} ${H + 20}Q${x} ${Math.round(ty + height * 0.35)} ${tx} ${ty}`
    for (let k = 0; k < 20; k++) {
      const t = k / 19
      const px = tx - lean * 24 * t
      const py = ty + 74 * t
      const l = 26 + 26 * Math.sin(Math.PI * (0.15 + t * 0.7)) + r() * 12
      const open = 0.35 + r() * 0.35

      plumes += `M${Math.round(px)} ${Math.round(py)}q${Math.round(lean * l * open * 0.75)} ${Math.round(-l * 0.18)} ${Math.round(lean * l * open)} ${Math.round(l * 0.8)}`
    }
  }

  return { stems, plumes }
}

/** 手前の草むら。細い葉が風下へ少しなびく。 */
function grass(seed: number, base: number, count: number, height: number): string {
  const r = makeRandom(seed)
  let d = ''

  for (let i = 0; i < count; i++) {
    const x = Math.round(((i + r()) / count) * (W + 80) - 40)
    const h = Math.round(height * (0.35 + r() * r()))
    const lean = Math.round(h * (0.15 + r() * 0.5))

    d += `M${x - 3} ${base}q2 ${-Math.round(h * 0.7)} ${lean + 3} ${-h}q${-Math.round(lean * 0.6)} ${Math.round(h * 0.4)} ${3 - lean} ${h}z`
  }

  return d
}

const FALLS: readonly Fall[] = [
  { name: 'leaf-a', seconds: 26, vx: -210, sway: 54 },
  { name: 'leaf-b', seconds: 40, vx: -120, sway: -40 },
]

const left = pampas(17, 110, 11, 210, 1)
const right = pampas(23, 1500, 9, 190, -1)

const COLORS = {
    top: ['#f3cf98', '#0d0a14'],
    mid: ['#f9e3bd', '#23141f'],
    low: ['#fdf2dd', '#51302c'],
    far: ['#dcb48a', '#3b242b'],
    hill: ['#cc8350', '#2d191d'],
    trees: ['#b65d35', '#1b0f13'],
    front: ['#8d5a30', '#120a0c'],
    bark: ['#5b3a2a', '#150c0d'],
    red: ['#c53a2b', '#96302b'],
    orange: ['#e0702c', '#b45a2c'],
    gold: ['#eaa93c', '#c48a3c'],
    stem: ['#9a7a45', '#6d5636'],
    plume: ['#f7e7c4', '#dcc79a'],
    moon: ['#fff3cf', '#ffedc2'],
    crater: ['#fff3cf', '#f3d9a0'],
    leaf: ['#7f9a3c', '#56692f'],
} as const

// 色づく前の山
const EARLY = {
  top: ['#bfdbe6', '#0b1018'],
  mid: ['#e3edd9', '#182028'],
  low: ['#f7f3dc', '#37403a'],
  far: ['#b9c79a', '#26332f'],
  hill: ['#94a860', '#1d2a22'],
  trees: ['#7a8a45', '#131d17'],
  front: ['#6d7338', '#0d1410'],
} as const

// 散ったあとの山
const LATE = {
  top: ['#d5d3cf', '#0a0a10'],
  mid: ['#e6dfd6', '#191720'],
  low: ['#f1ebe2', '#3a3336'],
  far: ['#c3b4a6', '#2c2629'],
  hill: ['#a68f7c', '#221c1e'],
  trees: ['#866c5a', '#161213'],
  front: ['#6f5a45', '#0f0c0c'],
  plume: ['#f3ead6', '#c4b8a0'],
} as const

const TONE: readonly (readonly [typeof EARLY | typeof LATE, number])[] = [[EARLY, 0.9], [EARLY, 0.45], [EARLY, 0], [LATE, 0.5], [LATE, 1]]

// 使い切ったとき
const BLAZE = {
  top: ['#e0603f', '#0a0208'],
  mid: ['#f7a052', '#3a0a14'],
  low: ['#ffe3a0', '#a83222'],
  far: ['#e08a52', '#4a1218'],
  hill: ['#c05a34', '#300a10'],
  trees: ['#96402a', '#1c0509'],
  front: ['#6f2f20', '#100305'],
  plume: ['#fff0c4', '#f0b27a'],
  stem: ['#8a5a2c', '#7a3a26'],
  bark: ['#4b2417', '#120407'],
  red: ['#c8201f', '#e0372c'],
  orange: ['#ef6a1c', '#f5772c'],
  gold: ['#ffc22e', '#ffb638'],
  corona: ['#fff6cf', '#ff8a4a'],
  disc: ['#fff9e2', '#8f2a1c'],
  rim: ['#ffd98a', '#d9582c'],
  crater: ['#ffe9b0', '#5f1813'],
  ember: ['#fff3b0', '#ffc46b'],
} as const

/** 光の輪を背に、もみじが渦を巻いて舞い上がる。 */
function blaze(): string {
  const [red, orange, gold] = leaves(33, 2)
  const [x, y, size] = [390, 250, 118]
  const arms = { x, y, near: 200, far: 1250, arms: 4, turns: -0.8 }
  const whirl = (seed: number, count: number): string =>
    swirl(seed, { ...arms, count }, (px, py, a, t, r) => place(MAPLE, px, py, 9 + t * 15 + r() * 5, a + r() * 120))
  const ember: Fall = { name: 'ember', seconds: 30, vx: 120, sway: 40 }

  return frame(
    palette({ ...COLORS, ...BLAZE }) +
      fallStyle({ ...FALLS[0]!, seconds: 16 }) +
      fallStyle(ember) +
      `.ember { animation-direction: reverse }
.sway { transform-origin: 110px 1020px; animation: sway 6s ease-in-out infinite alternate }
.sway-right { transform-origin: 1500px 1020px; animation: sway 7s ease-in-out infinite alternate-reverse }
.spin, .spin-slow, .rays, .ring, .glow { transform-origin: ${x}px ${y}px }
.spin { animation: spin 85s linear infinite reverse }
.spin-slow { animation: spin 140s linear infinite reverse }
.rays { animation: spin 180s linear infinite }
.ring { animation: ring 18s ease-out infinite }
.ring-late { animation-delay: -9s }
.glow { animation: glow 12s ease-in-out infinite alternate }
@keyframes sway { from { transform: rotate(-2.4deg) } to { transform: rotate(3.4deg) } }
@keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
@keyframes ring { 0% { transform: scale(.9); opacity: 0 } 25% { opacity: .5 } 100% { transform: scale(4.2); opacity: 0 } }
@keyframes glow { from { transform: scale(1) } to { transform: scale(1.16) } }
`,
    vertical('a-sky', ['top', 'mid', 'low']) + vertical('a-far', ['far', 'low']) + vertical('a-hill', ['hill', 'far', 'low']) + vertical('a-trees', ['trees', 'hill']) + glow('a-corona', 'corona', 0.95) + beam('a-beam', 'corona', x, y, 1150, 0.3) + beam('a-flare', 'corona', x, y, 250, 0.9) +
      '<radialGradient id="a-disc" cx=".4" cy=".36" r=".72"><stop offset="0" class="g-disc"/><stop offset=".6" class="g-disc"/><stop offset="1" class="g-rim"/></radialGradient>',
    `<rect width="${W}" height="${H}" fill="url(#a-sky)"/>
<path class="night f-plume" d="${stars(13, 110, 560)}"/>
<path class="rays" d="${rays(8, x, y, 40, 1800, 26)}" fill="url(#a-beam)"/>
<circle class="glow" cx="${x}" cy="${y}" r="430" fill="url(#a-corona)"/>
<g fill="none"><circle class="ring s-corona" cx="${x}" cy="${y}" r="150" stroke-width="5" opacity=".4"/><circle class="ring ring-late s-corona" cx="${x}" cy="${y}" r="150" stroke-width="5" opacity=".2"/></g>
<path fill="url(#a-flare)" d="${rays(21, x, y, 40, 400, 40)}"/>
<circle cx="${x}" cy="${y}" r="${size}" fill="url(#a-disc)"/>
<g class="night"><path class="f-crater" d="M338 212a34 28 0 1 0 68 6a34 28 0 1 0 -68 -6zM416 282a24 20 0 1 0 48 3a24 20 0 1 0 -48 -3zM354 304a15 13 0 1 0 30 0a15 13 0 1 0 -30 0z" opacity=".35"/></g>
<circle class="s-corona" cx="${x}" cy="${y}" r="${size + 1}" fill="none" stroke-width="4" opacity=".9"/>
<path fill="url(#a-far)" d="${ridge(6, 700, 130, 230)}" opacity=".6"/>
<path fill="url(#a-far)" d="${ridge(19, 790, 130, 190)}"/>
<path fill="url(#a-hill)" d="${ridge(44, 868, 110, 260)}"/>
<path fill="url(#a-trees)" d="${ridge(58, 925, 80, 320)}"/>
<path class="f-front" d="${grass(72, 962, 220, 58)}"/>
<path class="f-front" d="${ridge(31, 962, 18, 260)}"/>
<path class="f-orange" d="${litter(91, 56, 918, MAPLE, 15)}" opacity=".9"/>
<g class="spin-slow"><path class="f-gold" d="${swirl(12, { ...arms, count: 170 }, (px, py, a, t, r) => fleck(px, py, 8 + t * 10 + r() * 4, a + (r() - 0.5) * 90))}" opacity=".85"/></g>
<g class="spin"><path class="f-orange" d="${whirl(47, 42)}" opacity=".92"/><path class="f-red" d="${whirl(83, 42)}" opacity=".92"/></g>
<g class="sway" fill="none" stroke-linecap="round"><path class="s-stem" d="${left.stems}" stroke-width="3"/><path class="s-plume" d="${left.plumes}" stroke-width="2.2"/></g>
<g class="sway-right" fill="none" stroke-linecap="round"><path class="s-stem" d="${right.stems}" stroke-width="3"/><path class="s-plume" d="${right.plumes}" stroke-width="2.2"/></g>
<g fill="none" stroke-linecap="round">${BRANCHES.map(([w, p]) => `<path class="s-bark" d="${curve(p)}" stroke-width="${w}"/>`).join('')}</g>
<path class="f-gold" d="${gold}"/><path class="f-orange" d="${orange}"/><path class="f-red" d="${red}"/>
<g class="f-ember">${fall(ember, 29, 36, (px, py, r) => place(SPARK, px, py, 5 + r() * 8, 0), 'opacity=".9"')}</g>
${fall(FALLS[0]!, 63, 14, (px, py, r) => place(MAPLE, px, py, 26 + r() * 16, r() * 360), 'fill="#e2471f" opacity=".95"')}`,
  )
}

export function aki(stage: Stage): string {
  return stage === 5 ? blaze() : season(stage)
}

function season(stage: Level): string {
  const [red, orange, gold, green] = leaves(33, stage)
  const [tone, t] = TONE[stage]!
  const lit = MOON[stage]

  return frame(
  palette(blend(COLORS, tone, t)) +
    FALLS.map(fallStyle).join('') +
    `.sway { transform-origin: 110px 1020px; animation: sway 8s ease-in-out infinite alternate }
.sway-right { transform-origin: 1500px 1020px; animation: sway 10s ease-in-out infinite alternate-reverse }
@keyframes sway { from { transform: rotate(-1.6deg) } to { transform: rotate(2.2deg) } }
`,
  vertical('a-sky', ['top', 'mid', 'low']) + vertical('a-far', ['far', 'low']) + vertical('a-hill', ['hill', 'far', 'low']) + vertical('a-trees', ['trees', 'hill']) + glow('a-moon', 'moon', 0.15 + 0.4 * lit) + `<clipPath id="a-lit"><path d="${moon(lit)}"/></clipPath>`,
  `<rect width="${W}" height="${H}" fill="url(#a-sky)"/>
<path class="night f-plume" d="${stars(13, 80, 520)}" opacity=".8"/>
<circle cx="390" cy="215" r="270" fill="url(#a-moon)"/>
<g class="night"><circle class="f-mid" cx="390" cy="215" r="84"/><circle class="f-moon" cx="390" cy="215" r="84" opacity=".07"/><g clip-path="url(#a-lit)"><circle class="f-moon" cx="390" cy="215" r="84"/><path class="f-crater" d="M352 188a24 20 0 1 0 48 4a24 20 0 1 0 -48 -4zM408 236a17 14 0 1 0 34 2a17 14 0 1 0 -34 -2zM364 250a11 9 0 1 0 22 0a11 9 0 1 0 -22 0z" opacity=".7"/></g></g>
<path fill="url(#a-far)" d="${ridge(6, 700, 130, 230)}" opacity=".6"/>
<path fill="url(#a-far)" d="${ridge(19, 790, 130, 190)}"/>
<path fill="url(#a-hill)" d="${ridge(44, 868, 110, 260)}"/>
<path fill="url(#a-trees)" d="${ridge(58, 925, 80, 320)}"/>
<path class="f-front" d="${grass(72, 962, 300, 58)}"/>
<path class="f-front" d="${ridge(31, 962, 18, 260)}"/>
<path class="f-orange" d="${litter(91, CARPET[stage], 918, MAPLE, 13)}" opacity=".85"/>
<g class="sway" fill="none" stroke-linecap="round"><path class="s-stem" d="${left.stems}" stroke-width="3"/><path class="s-plume" d="${left.plumes}" stroke-width="2.2"/></g>
<g class="sway-right" fill="none" stroke-linecap="round"><path class="s-stem" d="${right.stems}" stroke-width="3"/><path class="s-plume" d="${right.plumes}" stroke-width="2.2"/></g>
<g fill="none" stroke-linecap="round">${BRANCHES.map(([w, p]) => `<path class="s-bark" d="${curve(p)}" stroke-width="${w}"/>`).join('')}</g>
<path class="f-leaf" d="${green}"/><path class="f-gold" d="${gold}"/><path class="f-orange" d="${orange}"/><path class="f-red" d="${red}"/>
${fall(FALLS[1]!, 41, FAR[stage], (x, y, r) => place(MAPLE, x, y, 11 + r() * 6, r() * 360), 'fill="#d98a3a" opacity=".6"')}
${fall(FALLS[0]!, 63, NEAR[stage], (x, y, r) => place(MAPLE, x, y, 18 + r() * 8, r() * 360), 'fill="#cf4f2c" opacity=".88"')}`,
  )
}
