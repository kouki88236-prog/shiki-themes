import { blend, breathing, curve, fall, fallStyle, fleck, floret, frame, glow, H, makeRandom, palette, place, ridge, SPARK, stars, swaying, vertical, W } from './draw'
import type { Fall, Five, Level, Pair, Point, Stage } from './draw'

// 10月。棚田の稲穂、コスモス、柿。使うほど田が色づき、やがて刈られて、稲架に掛かる。使い切ると、大きな夕日と赤とんぼの豊年祭り。
const RIPE: Five = [0, 0.4, 0.8, 1, 1]
const EARS: Five = [1, 1, 1, 0.85, 0.22]
const FRUIT: Five = [1, 1, 0.85, 0.6, 0.25]
const FLIES: Five = [1, 3, 5, 9, 4]
const RACKS: Five = [0, 0, 1, 2, 3]

const COLORS: Record<string, Pair> = {
  top: ['#9fcbe8', '#080d1f'],
  mid: ['#dbeaea', '#16203c'],
  low: ['#f7f0d2', '#3c3f56'],
  far: ['#b3c8c4', '#222c48'],
  hill: ['#8fb08f', '#19233a'],
  wood: ['#6f9668', '#121a2c'],
  terrace: ['#a9c46a', '#22302f'],
  terrace2: ['#93b558', '#1b2829'],
  terrace3: ['#7da848', '#142020'],
  ridge: ['#6f8f48', '#0f1818'],
  stem: ['#7fa348', '#2a3f30'],
  stem2: ['#95b552', '#38503a'],
  grain: ['#c3cf6a', '#6f7c50'],
  grain2: ['#dbe08a', '#8f9862'],
  soil: ['#8a7a4c', '#171a1c'],
  rack: ['#8a6a48', '#2c2628'],
  sheaf: ['#d9b45c', '#7c6642'],
  sheaf2: ['#c09a48', '#5f4c34'],
  bark: ['#6a5142', '#17131a'],
  kaki: ['#f0802c', '#b85f30'],
  kaki2: ['#ffa04a', '#d97f42'],
  calyx: ['#7a8a48', '#4a4c34'],
  leaf: ['#cf6a34', '#7c4030'],
  leaf2: ['#e0a038', '#946434'],
  green: ['#6a9c58', '#20382e'],
  pink: ['#f2a0c0', '#b8708f'],
  rose: ['#dc5f98', '#94406c'],
  white: ['#fff8fa', '#d6c9d4'],
  eye: ['#ffd24a', '#d9ab4a'],
  body: ['#d63a2c', '#c9483a'],
  wing: ['#ffffff', '#aebcd6'],
  sun: ['#fffbe4', '#f5ecd0'],
  star: ['#ffffff', '#eef0ff'],
  lamp: ['#ffd98a', '#ffc46b'],
  house: ['#8f7f6c', '#161a28'],
  roof: ['#7a6648', '#0f1320'],
}

const GOLD: Record<string, Pair> = {
  top: ['#8fb8da', '#0a0c1c'],
  mid: ['#ecdcc0', '#241f38'],
  low: ['#fbe0a6', '#5c4650'],
  far: ['#c9bfae', '#2c2c44'],
  hill: ['#b89c6c', '#231f34'],
  wood: ['#9c7a48', '#191626'],
  terrace: ['#f0c95a', '#54432e'],
  terrace2: ['#e6b444', '#443626'],
  terrace3: ['#d99f34', '#35291e'],
  ridge: ['#a8843c', '#1c1718'],
  stem: ['#c99a38', '#5c4a30'],
  stem2: ['#dbb04a', '#7a6238'],
  grain: ['#eab83c', '#a3813f'],
  grain2: ['#ffd96b', '#cfa857'],
}

const HARVEST: Record<string, Pair> = {
  ...GOLD,
  top: ['#d9604a', '#0c0618'],
  mid: ['#f7a052', '#4a1634'],
  low: ['#ffe08a', '#c45a38'],
  far: ['#e09a5c', '#4c2038'],
  hill: ['#c4783c', '#38162a'],
  wood: ['#9c5a30', '#260e1e'],
  terrace: ['#ffcf4a', '#8a5230'],
  terrace2: ['#f5b636', '#703e28'],
  terrace3: ['#e69c28', '#562c20'],
  ridge: ['#a8662c', '#220c14'],
  stem: ['#b8782c', '#6f4630'],
  stem2: ['#d99a34', '#96643a'],
  grain: ['#ffc02c', '#e0a040'],
  grain2: ['#ffe27a', '#ffd06a'],
  sun: ['#fffadb', '#ffb05a'],
  rim: ['#ff9a3a', '#e0502c'],
  bark: ['#4f2c1c', '#180a10'],
  body: ['#c01f1c', '#ff5a3a'],
  wing: ['#fff6e0', '#ffd9b0'],
  house: ['#8a4a2c', '#1c0a14'],
  roof: ['#6c3420', '#14060e'],
  gold: ['#fff3b0', '#ffe08a'],
  paper: ['#fff6dc', '#ffe9b0'],
  red: ['#d92c2c', '#e0402c'],
  cord: ['#6a3a24', '#3a1a1c'],
}

/** 棚田。畦で区切られた段を重ねる。 */
const terraces = `<path class="f-terrace" d="M-20 800Q300 760 620 792T1180 776T1620 800V1020H-20Z"/><path class="s-ridge" d="M-20 800Q300 760 620 792T1180 776T1620 800" stroke-width="7" fill="none"/><path class="f-terrace2" d="M-20 846Q240 812 560 846T1100 836T1620 856V1020H-20Z"/><path class="s-ridge" d="M-20 846Q240 812 560 846T1100 836T1620 856" stroke-width="8" fill="none"/><path class="f-terrace3" d="M-20 906Q340 870 700 906T1620 910V1020H-20Z"/><path class="s-ridge" d="M-20 906Q340 870 700 906T1620 910" stroke-width="9" fill="none"/>`

/** 田の面の、刈り株や苗の並び。 */
function rows(seed: number): string {
  const r = makeRandom(seed)
  let d = ''

  for (let i = 0; i < 260; i++) {
    const t = r()
    const x = Math.round(r() * W)
    const y = Math.round(800 + t * 110 + Math.sin(x / 190) * 6)

    d += `M${x} ${y}l${Math.round((r() - 0.3) * 5)} ${-5 - Math.round(t * 8)}`
  }

  return d
}

/** 手前の稲。穂は実の重みで垂れる。実は丸い点で描く。 */
function rice(seed: number, count: number, share: number, from: number, to: number, tall: number): string {
  const r = makeRandom(seed)
  const q = makeRandom(seed + 4)
  let stems = ''
  let blades = ''
  let grain = ''
  let grain2 = ''

  for (let i = 0; i < count; i++) {
    const x = Math.round(from + ((i * 0.618034) % 1) * (to - from))
    const h = tall * (0.75 + r() * 0.4)
    const lean = 26 + r() * 34
    const isIn = q() < share

    if (!isIn) {
      stems += `M${x} ${H + 10}v${-Math.round(30 + r() * 16)}`
      continue
    }
    const ty = Math.round(H + 10 - h)
    const tx = Math.round(x + lean * 0.5)

    stems += `M${x} ${H + 10}Q${x} ${Math.round(ty + h * 0.4)} ${tx} ${ty}`
    blades += `M${x} ${H + 10}q${-Math.round(lean * 0.3)} ${-Math.round(h * 0.5)} ${-Math.round(lean * 1.1)} ${-Math.round(h * 0.75)}q${Math.round(lean)} ${Math.round(h * 0.3)} ${Math.round(lean * 1.1 + 8)} ${Math.round(h * 0.75)}z`
    for (let k = 0; k < 13; k++) {
      const t = k / 12
      const a = -1 + t * 2.5
      const px = tx + Math.sin(t * 1.5) * lean * 0.95
      const py = ty - Math.sin(t * Math.PI * 0.75) * 15 + t * t * 62
      const side = (k % 2 === 0 ? 1 : -1) * 4.5 * (1 - t * 0.4)
      const d = `M${Math.round(px + Math.sin(a) * side)} ${Math.round(py - Math.cos(a) * side)}l2 4`

      if (k % 3 === 0) grain2 += d
      else grain += d
    }
  }

  return `<path class="f-stem" d="${blades}"/><g fill="none" stroke-linecap="round"><path class="s-stem2" d="${stems}" stroke-width="3"/><path class="s-grain" d="${grain}" stroke-width="7"/><path class="s-grain2" d="${grain2}" stroke-width="7"/></g>`
}

/** 稲架。刈った稲を掛けて干す。 */
function rack(x: number, y: number, w: number): string {
  const n = Math.round(w / 15)
  let a = ''
  let b = ''

  for (let i = 0; i < n; i++) {
    const px = x + Math.round((i * w) / n)
    const d = `M${px + 2} ${y - 4}h11l6 46q-11 8 -23 0z`

    if (i % 2 === 0) a += d
    else b += d
  }

  return `<path class="s-rack" d="M${x - 14} ${y + 62}L${x + 8} ${y - 14}L${x + 26} ${y + 62}M${x + w - 24} ${y + 62}L${x + w - 4} ${y - 14}L${x + w + 16} ${y + 62}M${x - 10} ${y}h${w + 20}" stroke-width="6" fill="none" stroke-linecap="round"/><path class="f-sheaf" d="${a}"/><path class="f-sheaf2" d="${b}"/>`
}

const SPOTS: readonly (readonly [number, number, number])[] = [[1040, 800, 130], [520, 822, 150], [820, 868, 170]]

const BRANCHES: readonly (readonly [number, readonly Point[]])[] = [
  [15, [[1660, 60], [1520, 110], [1400, 90], [1250, 150]]],
  [8, [[1520, 110], [1470, 220], [1420, 290]]],
  [7, [[1400, 90], [1340, 40], [1260, 34]]],
  [9, [[1660, 260], [1580, 300], [1540, 400]]],
]
const KAKI: readonly (readonly [number, number, number])[] = [
  [1270, 190, 30], [1330, 160, 34], [1412, 150, 32], [1480, 168, 34], [1428, 250, 32], [1400, 318, 30], [1478, 278, 32], [1556, 170, 34], [1300, 78, 28], [1372, 70, 28], [1590, 360, 34], [1534, 428, 32], [1600, 250, 30],
]

function persimmons(share: number): string {
  const r = makeRandom(7)
  const q = makeRandom(19)
  let leaves = ''
  let leaves2 = ''

  for (const [, points] of BRANCHES) {
    points.forEach(([x, y], i) => {
      if (i === 0) return
      for (let k = 0; k < 4; k++) {
        const d = place([['M', [0, 0]], ['Q', [0.6, -0.5], [0, -1.2]], ['Q', [-0.6, -0.5], [0, 0]], ['Z']], x + (r() - 0.5) * 80, y + (r() - 0.5) * 40, 32 + r() * 18, r() * 360)

        if (q() < 0.35 + share * 0.5) {
          if (k % 2 === 0) leaves += d
          else leaves2 += d
        }
      }
    })
  }
  const fruit = KAKI.filter((_, i) => ((i * 5) % 13) / 13 < share)
    .map(([x, y, s]) => `<path class="f-kaki" d="M${x} ${y - s * 0.72}C${x + s * 1.1} ${y - s * 0.95} ${x + s * 1.2} ${Math.round(y + s * 0.75)} ${x} ${Math.round(y + s * 0.85)}C${x - s * 1.2} ${Math.round(y + s * 0.75)} ${x - s * 1.1} ${y - s * 0.95} ${x} ${y - s * 0.72}Z"/><ellipse class="f-kaki2" cx="${x - Math.round(s * 0.3)}" cy="${y - Math.round(s * 0.1)}" rx="${Math.round(s * 0.28)}" ry="${Math.round(s * 0.4)}" opacity=".8"/><path class="f-calyx" d="${floret(x, y - s * 0.66, s * 0.5, 45, 4, 0.9)}"/>`)
    .join('')

  return `<g fill="none" stroke-linecap="round">${BRANCHES.map(([w, p]) => `<path class="s-bark" d="${curve(p)}" stroke-width="${w}"/>`).join('')}</g><path class="f-leaf" d="${leaves}"/><path class="f-leaf2" d="${leaves2}"/>${fruit}`
}

const COSMOS: readonly (readonly [number, number, number, 'pink' | 'rose' | 'white', number])[] = [
  [58, 690, 52, 'pink', -8], [150, 762, 58, 'rose', 6], [36, 826, 54, 'white', -4], [248, 724, 46, 'white', 8], [214, 862, 56, 'pink', 2], [318, 836, 46, 'rose', 10], [110, 910, 50, 'rose', -6], [396, 900, 42, 'pink', 12], [300, 934, 44, 'white', 4],
]

function cosmos(): string {
  let stems = ''
  let fern = ''
  const heads = COSMOS.map(([x, y, s, color, lean], i) => {
    stems += `M${x} ${y}Q${x + lean} ${Math.round((y + H) / 2)} ${x - lean} ${H + 20}`
    for (let k = 0; k < 3; k++) {
      const ly = y + 70 + k * 56
      const side = (k + i) % 2 === 0 ? 1 : -1

      fern += `M${x} ${ly}l${side * 42} -34M${x + side * 14} ${ly - 11}l${side * 6} -24M${x + side * 26} ${ly - 21}l${side * 20} 2M${x + side * 18} ${ly - 14}l${side * 22} 6`
    }

    return `<path class="f-${color}" d="${floret(x, y, s * 0.86, i * 17, 8, 0.56)}"/><circle class="f-eye" cx="${x}" cy="${y}" r="${Math.round(s * 0.17)}"/>`
  })

  return `<g class="cosmos"><g class="s-green" fill="none" stroke-linecap="round"><path d="${stems}" stroke-width="4"/><path d="${fern}" stroke-width="2.4"/></g>${heads.join('')}</g>`
}

/** 赤とんぼ。 */
function dragonfly(x: number, y: number, s: number, a: number): string {
  const t = `translate(${Math.round(x)} ${Math.round(y)}) rotate(${Math.round(a)}) scale(${Math.round(s * 10) / 1000})`

  return `<g transform="${t}"><path class="f-wing" d="M4 -14C40 -44 96 -48 108 -34C104 -20 44 -10 4 -8ZM-4 -14C-40 -44 -96 -48 -108 -34C-104 -20 -44 -10 -4 -8ZM4 -4C40 -8 86 6 92 20C80 28 34 12 4 4ZM-4 -4C-40 -8 -86 6 -92 20C-80 28 -34 12 -4 4Z" opacity=".7"/><path class="s-body" d="M0 -14V92" stroke-width="10" stroke-linecap="round"/><path class="f-body" d="M-11 -16h22v28h-22zM-14 -26a14 12 0 1 0 28 0a14 12 0 1 0 -28 0z"/></g>`
}

function swarm(seed: number, count: number, big: number, draw: (i: number) => Point): string {
  const r = makeRandom(seed)
  let out = ''

  for (let i = 0; i < count; i++) {
    const [x, y] = draw(i)

    out += `<g class="fly-${i % 3}">${dragonfly(x, y, big * (0.6 + r() * 0.8), -60 + r() * 60)}</g>`
  }

  return out
}

const FLIGHT = `.fly-0 { animation: flight 12s ease-in-out infinite alternate }
.fly-1 { animation: flight 15s ease-in-out infinite alternate-reverse }
.fly-2 { animation: flight 19s ease-in-out infinite alternate }
@keyframes flight { 0% { transform: translate(-20px, 10px) } 45% { transform: translate(26px, -14px) } 55% { transform: translate(28px, -13px) } 100% { transform: translate(86px, -34px) } }
`

const SPOT = (i: number): Point => [360 + ((i * 0.7549 + 0.3) % 1) * 840, 470 + ((i * 0.5698 + 0.2) % 1) * 290]

const house = `<path class="f-house" d="M640 742h108v46h-108z"/><path class="f-roof" d="M622 746L662 700H726L766 746Z"/><path class="f-lamp" d="M660 756h20v22h-20zM700 756h20v22h-20z"/>`

const back = `<path class="f-far" d="${ridge(5, 680, 150, 230)}"/><path class="f-hill" d="${ridge(13, 740, 90, 190)}"/><path class="f-wood" d="${ridge(27, 788, 40, 110)}"/>${house}${terraces}`

const defs = vertical('i-sky', ['top', 'mid', 'low']) + glow('i-sun', 'sun', 0.85)
const SWAY = swaying('cosmos', 180, 1040, 8, -1.6, 2) + swaying('ears', 800, 1500, 7, -0.7, 0.9) + FLIGHT

/** 提灯を吊るした綱。 */
function garland(y: number, sag: number, count: number, size: number): string {
  let out = `<path class="s-cord" d="M-20 ${y}Q800 ${y + sag * 2} 1620 ${y}" stroke-width="3.5" fill="none"/>`

  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count
    const x = Math.round(-20 + 1640 * t)
    const ly = Math.round(y + sag * 4 * t * (1 - t) + size * 1.2)
    const color = i % 2 === 0 ? 'red' : 'paper'
    const band = i % 2 === 0 ? 'paper' : 'red'

    out += `<g class="lan${i % 3}" style="transform-origin:${x}px ${Math.round(ly - size * 1.2)}px"><circle cx="${x}" cy="${ly}" r="${size * 2}" fill="url(#i-lamp)"/><ellipse class="f-${color}" cx="${x}" cy="${ly}" rx="${Math.round(size * 0.78)}" ry="${size}"/><path class="s-${band}" d="M${x - Math.round(size * 0.68)} ${ly - Math.round(size * 0.36)}h${Math.round(size * 1.36)}M${x - Math.round(size * 0.68)} ${ly + Math.round(size * 0.36)}h${Math.round(size * 1.36)}" stroke-width="3"/><path class="f-cord" d="M${x - Math.round(size * 0.36)} ${ly - size - 4}h${Math.round(size * 0.72)}v7h${-Math.round(size * 0.72)}zM${x - Math.round(size * 0.36)} ${ly + size - 3}h${Math.round(size * 0.72)}v7h${-Math.round(size * 0.72)}z"/></g>`
  }

  return out
}

/** 大きな夕日を背に、赤とんぼの群れと祭り提灯。 */
function harvest(): string {
  const [x, y, size] = [620, 620, 300]
  const chaff: Fall = { name: 'chaff', seconds: 24, vx: 170, sway: 50 }
  const r = makeRandom(6)
  let twinkles = ''

  for (let i = 0; i < 46; i++) twinkles += place(SPARK, r() * W, 180 + r() * 660, 5 + r() * 11, 0)

  return frame(
    palette({ ...COLORS, ...HARVEST }) +
      SWAY +
      fallStyle(chaff) +
      breathing('glow', x, y, 11, 1.12) +
      `.chaff { animation-direction: reverse }
.ring { animation: ring 18s ease-out infinite; transform-origin: ${x}px ${y}px }
.ring-late { animation-delay: -6s }
.ring-last { animation-delay: -12s }
@keyframes ring { 0% { transform: scale(1); opacity: 0 } 20% { opacity: .5 } 100% { transform: scale(2.7); opacity: 0 } }
.twinkle { animation: twinkle 8s ease-in-out infinite alternate }
@keyframes twinkle { from { opacity: .95 } to { opacity: .35 } }
.lan0 { animation: lan 7s ease-in-out infinite alternate }
.lan1 { animation: lan 9s ease-in-out infinite alternate-reverse }
.lan2 { animation: lan 8s ease-in-out infinite alternate }
@keyframes lan { from { transform: rotate(-5deg) } to { transform: rotate(6deg) } }
`,
    defs + glow('i-lamp', 'lamp', 0.75) + glow('i-big', 'sun', 1) + '<linearGradient id="i-disc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="g-sun"/><stop offset="1" class="g-rim"/></linearGradient>',
    `<rect width="${W}" height="${H}" fill="url(#i-sky)"/>
<path class="night f-star" d="${stars(8, 150, 600)}"/>
<circle class="glow" cx="${x}" cy="${y}" r="640" fill="url(#i-big)"/>
<g fill="none" class="s-sun"><circle class="ring" cx="${x}" cy="${y}" r="${size}" stroke-width="5" opacity=".4"/><circle class="ring ring-late" cx="${x}" cy="${y}" r="${size}" stroke-width="5" opacity=".25"/><circle class="ring ring-last" cx="${x}" cy="${y}" r="${size}" stroke-width="5" opacity=".1"/></g>
<circle cx="${x}" cy="${y}" r="${size}" fill="url(#i-disc)"/>
${back}${rack(1040, 800, 130)}${rack(470, 822, 150)}
${garland(26, 50, 17, 27)}${garland(116, 90, 13, 31)}
${swarm(23, 38, 46, i => {
    const t = i / 38
    const a = t * 11
    const l = 210 + t * 620

    return [x + Math.cos(a) * l, 520 + Math.sin(a) * l * 0.5]
  })}
<g class="ears">${rice(31, 120, 1, -20, 1620, 150)}</g>
${persimmons(1)}${cosmos()}
<path class="twinkle f-gold" d="${twinkles}"/>
<g class="f-gold">${fall(chaff, 43, 60, (px, py, q) => fleck(px, py, 7 + q() * 8, q() * 360), 'opacity=".9"')}</g>`,
  )
}

export function inaho(stage: Stage): string {
  return stage === 5 ? harvest() : season(stage)
}

function season(stage: Level): string {
  // 夜は細い月
  const moon = '<path class="night f-sun" d="M760 130a64 64 0 1 0 74 88a54 54 0 1 1 -74 -88z"/>'

  return frame(
    palette(blend(COLORS, GOLD, RIPE[stage])) + SWAY,
    defs,
    `<rect width="${W}" height="${H}" fill="url(#i-sky)"/>
<path class="night f-star" d="${stars(8, 130, 620)}"/>
<circle cx="790" cy="190" r="250" fill="url(#i-sun)"/><circle class="day f-sun" cx="790" cy="190" r="54"/>${moon}
${back}${stage === 4 ? `<path class="s-soil" d="${rows(9)}" stroke-width="3" opacity=".7"/>` : ''}
${SPOTS.slice(0, RACKS[stage]).map(([x, y, w]) => rack(x, y, w)).join('')}
${swarm(23, FLIES[stage], 44, SPOT)}
<g class="ears">${rice(31, 130, EARS[stage], -20, 1620, 140)}</g>
${persimmons(FRUIT[stage])}${cosmos()}`,
  )
}
