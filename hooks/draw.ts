// 四季の景色で使う共通の描き方。乱数は種を固定しているので、毎回同じ絵になる。
export const W = 1600
export const H = 1000

export type Point = readonly [number, number]
export type Random = () => number
type Step = readonly [string, ...Point[]]

/** 使用量の段階。0 が余裕、4 がほぼ使い切り、5 はちょうど使い切ったときだけの絵。 */
export type Stage = 0 | 1 | 2 | 3 | 4 | 5
export type Level = Exclude<Stage, 5>
export type Five = readonly [number, number, number, number, number]
export type Pair = readonly [string, string]

function mix(a: string, b: string, t: number): string {
  const at = (hex: string, i: number): number => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16)

  return `#${[0, 1, 2].map(i => Math.round(at(a, i) + (at(b, i) - at(a, i)) * t).toString(16).padStart(2, '0')).join('')}`
}

/** 色の組を t（0〜1）だけ別の組へ寄せる。to に無い色はそのまま。 */
export function blend(from: Record<string, Pair>, to: Record<string, Pair>, t: number): Record<string, Pair> {
  return Object.fromEntries(
    Object.entries(from).map(([name, pair]) => {
      const goal = to[name]

      return [name, goal === undefined ? pair : ([mix(pair[0], goal[0], t), mix(pair[1], goal[1], t)] as const)]
    }),
  )
}

export function makeRandom(seed: number): Random {
  let s = seed

  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296

    return s / 4294967296
  }
}

const n = (value: number): string => String(Math.round(value * 10) / 10)

/** 原点で描いた形を、拡大・回転して (x, y) に置く。 */
export function place(steps: readonly Step[], x: number, y: number, scale: number, degrees: number): string {
  const a = (degrees * Math.PI) / 180
  const cos = Math.cos(a) * scale
  const sin = Math.sin(a) * scale

  return steps
    .map(([letter, ...points]) => letter + points.map(([px, py]) => `${n(x + px * cos - py * sin)} ${n(y + px * sin + py * cos)}`).join(' '))
    .join('')
}

export const PETAL: readonly Step[] = [
  ['M', [0, 0]],
  ['C', [0.62, -0.3], [0.5, -0.95], [0.14, -1.05]],
  ['L', [0, -0.9], [-0.14, -1.05]],
  ['C', [-0.5, -0.95], [-0.62, -0.3], [0, 0]],
  ['Z'],
]

export const LEAF: readonly Step[] = [['M', [0, 0]], ['Q', [0.55, -0.5], [0, -1.15]], ['Q', [-0.55, -0.5], [0, 0]], ['Z']]

/** 地面に積もったもの。段階が進んでも先に落ちたものは動かない。 */
export function litter(seed: number, count: number, top: number, shape: readonly Step[], size: number): string {
  const r = makeRandom(seed)
  let d = ''

  for (let i = 0; i < count; i++) {
    const x = r() * W
    const y = top + r() * (H - top)

    d += place(shape, x, y, size * (0.7 + r() * 0.6), r() * 360)
  }

  return d
}

export function blossom(x: number, y: number, size: number, degrees: number): string {
  let d = ''

  for (let i = 0; i < 5; i++) d += place(PETAL, x, y, size, degrees + i * 72)

  return d
}

const polar = (length: number, degrees: number): Point => [
  Math.round(length * Math.sin((degrees * Math.PI) / 180) * 100) / 100,
  Math.round(-length * Math.cos((degrees * Math.PI) / 180) * 100) / 100,
]

/** もみじの葉。七つに裂け、下に柄がつく。 */
export const MAPLE: readonly Step[] = [
  ['M', polar(0.2, 170)],
  ['L', polar(0.5, 128), polar(0.3, 106), polar(0.82, 84), polar(0.34, 63), polar(0.97, 42), polar(0.38, 21), polar(1.08, 0)],
  ['L', polar(0.38, -21), polar(0.97, -42), polar(0.34, -63), polar(0.82, -84), polar(0.3, -106), polar(0.5, -128), polar(0.2, -170)],
  ['L', [-0.05, 0.7], [0.03, 0.7]],
  ['Z'],
]

export const circle = (x: number, y: number, r: number): string =>
  `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0z`

/** 折れ線に沿って等間隔の点を返す。 */
export function along(points: readonly Point[], gap: number): Point[] {
  const out: Point[] = []

  points.forEach((to, i) => {
    const from = points[i - 1]

    if (from === undefined) return
    const length = Math.hypot(to[0] - from[0], to[1] - from[1])

    for (let at = 0; at < length; at += gap) {
      out.push([from[0] + ((to[0] - from[0]) * at) / length, from[1] + ((to[1] - from[1]) * at) / length])
    }
  })

  return out
}

/** 折れ線を、角の丸い曲線にする。 */
export function curve(points: readonly Point[]): string {
  return points
    .map((p, i) => {
      if (i === 0) return `M${p[0]} ${p[1]}`
      const next = points[i + 1]

      if (i === 1 && next === undefined) return `L${p[0]} ${p[1]}`
      if (i === points.length - 1) return `T${p[0]} ${p[1]}`
      if (next === undefined) return ''

      return `Q${p[0]} ${p[1]} ${n((p[0] + next[0]) / 2)} ${n((p[1] + next[1]) / 2)}`
    })
    .join('')
}

/** なだらかな稜線。下まで塗りつぶせる形で返す。 */
export function ridge(seed: number, base: number, height: number, step: number): string {
  const r = makeRandom(seed)
  const points: Point[] = []

  for (let x = -step; x <= W + step * 2; x += step) points.push([x, Math.round(base - r() * height)])

  return `${curve(points)}V${H + 20}H${-step}Z`
}

export type Fall = { name: string; seconds: number; vx: number; sway: number }

/** 継ぎ目なく降り続ける層。同じものを一周ぶん上にも置く。 */
export function fall(f: Fall, seed: number, count: number, draw: (x: number, y: number, r: Random) => string, attributes: string): string {
  const r = makeRandom(seed)
  let d = ''

  for (let i = 0; i < count; i++) {
    const x = Math.round(r() * (W + 400) - 200)
    const y = Math.round(r() * H)
    const s = Math.floor(r() * 4294967296)

    d += draw(x, y, makeRandom(s)) + draw(x - f.vx, y - H, makeRandom(s))
  }

  return `<path class="${f.name}" d="${d}" ${attributes}/>`
}

export function fallStyle(f: Fall): string {
  const at = (t: number, sway: number): string => `transform: translate(${n(f.vx * t + sway)}px, ${n(H * t)}px)`

  return `.${f.name} { animation: ${f.name} ${f.seconds}s linear infinite }
@keyframes ${f.name} { 0% { ${at(0, 0)} } 25% { ${at(0.25, f.sway)} } 50% { ${at(0.5, 0)} } 75% { ${at(0.75, -f.sway)} } 100% { ${at(1, 0)} } }
`
}

/** 色の名前ごとに [昼, 夜]。f- は塗り、s- は線、g- はグラデーションの色。 */
export function palette(colors: Record<string, readonly [string, string]>): string {
  const rules = (i: 0 | 1): string =>
    Object.entries(colors)
      .map(([name, pair]) => `.f-${name} { fill: ${pair[i]} } .s-${name} { stroke: ${pair[i]} } .g-${name} { stop-color: ${pair[i]} }`)
      .join('\n')

  return `${rules(0)}
.night { opacity: 0 }
@media (prefers-color-scheme: dark) {
${rules(1)}
.night { opacity: 1 }
.day { opacity: 0 }
}
`
}

export const vertical = (id: string, names: readonly string[]): string =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${names.map((name, i) => `<stop offset="${n(i / (names.length - 1))}" class="g-${name}"/>`).join('')}</linearGradient>`

export const glow = (id: string, name: string, alpha: number): string =>
  `<radialGradient id="${id}"><stop offset="0" class="g-${name}" stop-opacity="${alpha}"/><stop offset=".45" class="g-${name}" stop-opacity="${Math.round(alpha * 35) / 100}"/><stop offset="1" class="g-${name}" stop-opacity="0"/></radialGradient>`

/** 中心から離れるほど薄れる光。rays の塗りに使う。 */
export const beam = (id: string, name: string, x: number, y: number, r: number, alpha: number): string =>
  `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}"><stop offset="0" class="g-${name}" stop-opacity="${alpha}"/><stop offset="1" class="g-${name}" stop-opacity="0"/></radialGradient>`

export function stars(seed: number, count: number, bottom: number): string {
  const r = makeRandom(seed)
  let d = ''

  for (let i = 0; i < count; i++) d += circle(r() * W, r() * bottom, 0.6 + r() * 1.2)

  return d
}

/** 中心から広がる光の筋。 */
export function rays(seed: number, x: number, y: number, inner: number, outer: number, count: number): string {
  const r = makeRandom(seed)
  let d = ''

  for (let i = 0; i < count; i++) {
    const a = ((i + r() * 0.5) / count) * Math.PI * 2
    const half = (Math.PI / count) * (0.25 + r() * 0.4)
    const far = outer * (0.65 + r() * 0.35)
    const at = (l: number, angle: number): string => `${Math.round(x + Math.cos(angle) * l)} ${Math.round(y + Math.sin(angle) * l)}`

    d += `M${at(inner, a)}L${at(far, a - half)}L${at(far, a + half)}Z`
  }

  return d
}

type Whirl = { x: number; y: number; count: number; near: number; far: number; arms: number; turns: number }

/** 渦の腕に沿って並べる。t は中心 0、外 1。 */
export function swirl(seed: number, w: Whirl, draw: (x: number, y: number, degrees: number, t: number, r: Random) => string): string {
  const r = makeRandom(seed)
  let d = ''

  for (let i = 0; i < w.count; i++) {
    const t = (i + r()) / w.count
    const a = ((i % w.arms) / w.arms + w.turns * t) * Math.PI * 2 + (r() - 0.5) * 0.5
    const l = w.near + (w.far - w.near) * t ** 0.85 + (r() - 0.5) * 60

    d += draw(w.x + Math.cos(a) * l, w.y + Math.sin(a) * l, (a * 180) / Math.PI + 180, t, r)
  }

  return d
}

/** 少ない字数で描ける、小さな花びらや葉。 */
export function fleck(x: number, y: number, size: number, degrees: number): string {
  const a = (degrees * Math.PI) / 180
  const at = (px: number, py: number): string => `${Math.round((px * Math.cos(a) - py * Math.sin(a)) * size)} ${Math.round((px * Math.sin(a) + py * Math.cos(a)) * size)}`

  return `M${Math.round(x)} ${Math.round(y)}q${at(0.75, -0.5)} ${at(0, -1.1)}q${at(-0.75, 0.5)} ${at(0, 1.1)}z`
}

const ARM: readonly Step[] = [['M', [0, 0]], ['L', [0, -1]], ['M', [-0.26, -0.84]], ['L', [0, -0.6], [0.26, -0.84]], ['M', [-0.18, -0.52]], ['L', [0, -0.34], [0.18, -0.52]]]

/** 六方に枝を出した雪の結晶。 */
export const crystal = (x: number, y: number, size: number, degrees: number): string =>
  [0, 60, 120, 180, 240, 300].map(a => place(ARM, x, y, size, degrees + a)).join('')

/** 花びらを1枚1本の曲線で描く、字数の少ない花。wide は花びらの太さ。 */
export function floret(x: number, y: number, size: number, degrees: number, count: number, wide: number): string {
  let d = `M${n(x)} ${n(y)}`

  for (let i = 0; i < count; i++) {
    const a = ((degrees + (i * 360) / count) * Math.PI) / 180
    const at = (px: number, py: number): string => `${n((px * Math.cos(a) - py * Math.sin(a)) * size)} ${n((px * Math.sin(a) + py * Math.cos(a)) * size)}`

    d += `c${at(-wide, -1.3)} ${at(wide, -1.3)} 0 0`
  }

  return d
}

/** 風下へ少しなびく草むら。from から to までに生える。 */
export function grass(seed: number, base: number, count: number, height: number, from = -40, to = W + 40): string {
  const r = makeRandom(seed)
  let d = ''

  for (let i = 0; i < count; i++) {
    const x = Math.round(from + ((i + r()) / count) * (to - from))
    const h = Math.round(height * (0.35 + r() * r()))
    const lean = Math.round(h * (0.1 + r() * 0.45))

    d += `M${x - 3} ${base}q2 ${-Math.round(h * 0.7)} ${lean + 3} ${-h}q${-Math.round(lean * 0.6)} ${Math.round(h * 0.4)} ${3 - lean} ${h}z`
  }

  return d
}

/** 丸い葉の茂み。底は平ら。 */
export function bush(seed: number, x: number, base: number, width: number, height: number, count: number): string {
  const r = makeRandom(seed)
  let d = ''

  for (let i = 0; i < count; i++) {
    const t = r() * 2 - 1

    d += circle(x + t * width, base - r() * (1 - t * t) * height, height * (0.2 + r() * 0.22))
  }

  return d + `M${x - width} ${base}v${H}h${width * 2}v${-H}z`
}

/** 両端の丸い横棒。すやり霞に使う。 */
export const bar = (x: number, y: number, width: number, r: number): string =>
  `M${n(x)} ${n(y)}h${n(width)}a${n(r)} ${n(r)} 0 0 1 0 ${n(r * 2)}h${n(-width)}a${n(r)} ${n(r)} 0 0 1 0 ${n(-r * 2)}z`

/** 絵巻のような霞。横棒を少しずつずらして重ねる。 */
export function haze(seed: number, x: number, y: number, width: number, rows: number, r: number): string {
  const random = makeRandom(seed)
  let d = ''

  for (let i = 0; i < rows; i++) {
    const w = width * (0.45 + random() * 0.55)

    d += bar(x + (random() - 0.5) * width * 0.7 - w / 2, y + i * r * 1.9, w, r)
  }

  return d
}

type Box = readonly [left: number, top: number, right: number, bottom: number]

/** 光る粒。ゆっくり漂う。塗りの id と、芯の色を受け取る。 */
export function fireflies(seed: number, count: number, [left, top, right, bottom]: Box, id: string, core: string, size = 26): string {
  const r = makeRandom(seed)
  let out = ''

  for (let i = 0; i < count; i++) {
    const x = Math.round(left + r() * (right - left))
    const y = Math.round(top + r() * (bottom - top))
    const s = size * (0.7 + r() * 0.6)

    out += `<g class="fly-${i % 3}"><circle cx="${x}" cy="${y}" r="${n(s)}" fill="url(#${id})"/><circle cx="${x}" cy="${y}" r="${n(s * 0.12)}" fill="${core}"/></g>`
  }

  return out
}

export const FLY = `.fly-0 { animation: fly 11s ease-in-out infinite alternate }
.fly-1 { animation: fly 14s ease-in-out infinite alternate-reverse }
.fly-2 { animation: fly 18s ease-in-out infinite alternate }
@keyframes fly { from { transform: translate(0, 0); opacity: .95 } 50% { opacity: .4 } to { transform: translate(46px, -38px); opacity: .85 } }
`

/** (x, y) を中心に回る class。負の秒数は逆回り。 */
export const turning = (name: string, x: number, y: number, seconds: number): string =>
  `.${name} { transform-origin: ${x}px ${y}px; animation: turning ${Math.abs(seconds)}s linear infinite${seconds < 0 ? ' reverse' : ''} }
`
export const TURNING = '@keyframes turning { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }'

/** (x, y) を支点に、a 度から b 度まで揺れる class。 */
export const swaying = (name: string, x: number, y: number, seconds: number, a: number, b: number): string =>
  `.${name} { transform-origin: ${x}px ${y}px; animation: ${name} ${seconds}s ease-in-out infinite alternate }
@keyframes ${name} { from { transform: rotate(${n(a)}deg) } to { transform: rotate(${n(b)}deg) } }
`

/** (x, y) を中心に、ゆっくり大きくなる class。 */
export const breathing = (name: string, x: number, y: number, seconds: number, big: number): string =>
  `.${name} { transform-origin: ${x}px ${y}px; animation: ${name} ${seconds}s ease-in-out infinite alternate }
@keyframes ${name} { from { transform: scale(1) } to { transform: scale(${big}) } }
`

/** 四方に尖った光の粒。 */
export const SPARK: readonly Step[] = [['M', [0, -1]], ['Q', [0.08, -0.08], [1, 0]], ['Q', [0.08, 0.08], [0, 1]], ['Q', [-0.08, 0.08], [-1, 0]], ['Q', [-0.08, -0.08], [0, -1]], ['Z']]

export const frame = (style: string, defs: string, body: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<style>
${style}</style>
<defs>${defs}</defs>
${body}
</svg>`
