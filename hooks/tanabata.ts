import { blend, breathing, curve, floret, frame, glow, grass, H, makeRandom, palette, place, ridge, SPARK, stars, vertical, W } from './draw'
import type { Five, Level, Pair, Point, Stage } from './draw'

// 7月。笹飾りと天の川。使うほど短冊と星が増え、川が濃くなる。使い切ると、織姫と彦星のあいだに橋が架かり、空へ灯籠が昇っていく。
const PAPERS: Five = [0.2, 0.45, 0.7, 0.9, 1]
const RIVER: Five = [0.22, 0.4, 0.6, 0.8, 1]
const DEEP: Five = [0, 0.25, 0.5, 0.75, 1]

const COLORS: Record<string, Pair> = {
  top: ['#8fb8e8', '#070b2a'],
  mid: ['#bcd6f0', '#141d52'],
  low: ['#e6eef2', '#2f4280'],
  river: ['#ffffff', '#8fb0ff'],
  river2: ['#f2e6fb', '#b88fe6'],
  dust: ['#ffffff', '#f2f5ff'],
  far: ['#a3bfd6', '#1a2560'],
  hill: ['#83a9b8', '#131c4a'],
  near: ['#6c9a92', '#0c1436'],
  blade: ['#56887a', '#0a1030'],
  culm: ['#7fae5c', '#2c5a52'],
  culm2: ['#5f9048', '#204640'],
  node: ['#c3dc9a', '#5f9a80'],
  leaf: ['#5fa04c', '#256054'],
  leaf2: ['#83bc5c', '#358068'],
  red: ['#e5586c', '#d9607e'],
  gold: ['#f5c242', '#f0c868'],
  blue: ['#4f93e0', '#6a9cf2'],
  white: ['#fffdf6', '#eef0fa'],
  purple: ['#a67bd6', '#b08ae6'],
  green: ['#62b88a', '#66c4a0'],
  ink: ['#6b6b86', '#4a4a70'],
  string: ['#8a7a6a', '#8a94c0'],
  star: ['#ffffff', '#ffffff'],
  vega: ['#ffffff', '#cfe0ff'],
  altair: ['#fff3d6', '#ffe6b8'],
}

const DUSK: Record<string, Pair> = {
  top: ['#5a6fc0', '#040620'],
  mid: ['#9a94d8', '#120f48'],
  low: ['#f2c9d6', '#3f2f86'],
  far: ['#8f90c4', '#1c1c5c'],
  hill: ['#716fa8', '#121244'],
  near: ['#54608c', '#0a0c30'],
  blade: ['#465480', '#080a28'],
}

const FEAST: Record<string, Pair> = {
  top: ['#3a3f9e', '#02031c'],
  mid: ['#8a6acb', '#170f58'],
  low: ['#ffb8c4', '#6a3a9a'],
  river: ['#ffffff', '#a8c4ff'],
  river2: ['#ffd9f2', '#d98af0'],
  far: ['#7a6ab8', '#241a6a'],
  hill: ['#5c4f98', '#160f4c'],
  near: ['#443c7c', '#0c0834'],
  blade: ['#38326c', '#0a062c'],
  lamp: ['#ffe9a8', '#ffd27a'],
  lamp2: ['#ff9a4a', '#ff8a3a'],
  bird: ['#2a2560', '#e6ecff'],
}

// 天の川の流れる向き（左下から右上へ）
const FROM: Point = [60, 860]
const TO: Point = [1330, -60]
const ANGLE = Math.round((Math.atan2(TO[1] - FROM[1], TO[0] - FROM[0]) * 1800) / Math.PI) / 10

/** 天の川の星。丸い点を流れに沿ってまく。中ほどほど濃い。 */
function dust(seed: number, count: number, wide: number): string {
  const r = makeRandom(seed)
  const [dx, dy] = [TO[0] - FROM[0], TO[1] - FROM[1]]
  const l = Math.hypot(dx, dy)
  let d = ''

  for (let i = 0; i < count; i++) {
    const t = (i + r()) / count
    const off = (r() + r() + r() - 1.5) * wide + Math.sin(t * 9) * 26

    d += `M${Math.round(FROM[0] + dx * t - (dy / l) * off)} ${Math.round(FROM[1] + dy * t + (dx / l) * off)}h0`
  }

  return d
}

const river = (opacity: number, wide: number): string =>
  `<g opacity="${opacity}"><g transform="translate(700 400) rotate(${ANGLE})"><g class="river"><ellipse rx="980" ry="${Math.round(wide * 1.5)}" fill="url(#w-river2)"/><ellipse cx="120" rx="820" ry="${wide}" fill="url(#w-river)"/><ellipse cx="-260" cy="20" rx="420" ry="${Math.round(wide * 0.7)}" fill="url(#w-river2)"/></g></g>` +
  `<g fill="none" stroke-linecap="round" class="s-dust"><path d="${dust(5, 520, wide * 0.95)}" stroke-width="2" opacity=".75"/><path d="${dust(17, 190, wide * 0.7)}" stroke-width="3.2" opacity=".85"/><path class="twinkle" d="${dust(29, 60, wide * 1.1)}" stroke-width="5"/></g></g>`

// 竹。太さと通り道
const CULMS: readonly (readonly [number, readonly Point[]])[] = [
  [24, [[40, 1020], [56, 640], [96, 300], [240, 70], [400, 30]]],
  [17, [[150, 1020], [150, 720], [190, 440], [300, 250], [440, 220]]],
  [22, [[1600, 1020], [1596, 640], [1570, 320], [1430, 90], [1260, 40]]],
]
const SPRAYS: readonly (readonly [number, number, number])[] = [
  [84, 380, -30], [120, 260, 150], [180, 140, 130], [250, 72, 170], [320, 40, 140], [400, 30, 120], [196, 430, 150], [250, 320, 160], [310, 246, 140], [380, 226, 150], [440, 220, 110], [60, 560, 160],
  [1566, 330, -150], [1520, 220, 200], [1470, 140, 220], [1410, 84, 200], [1340, 56, 220], [1262, 42, 240], [1580, 420, 210],
]

function leaves(seed: number): readonly [string, string] {
  const r = makeRandom(seed)
  const out: [string, string] = ['', '']

  for (const [x, y, a] of SPRAYS) {
    for (let i = 0; i < 9; i++) {
      const l = 64 + r() * 46
      const turn = a + (i - 4) * 17 + (r() - 0.5) * 16

      out[i % 2] += place([['M', [0, 0]], ['Q', [0.13, -0.4], [0, -1]], ['Q', [-0.13, -0.4], [0, 0]], ['Z']], x + (r() - 0.5) * 44, y + (r() - 0.5) * 26, l, turn)
    }
  }

  return out
}

const HANG: readonly (readonly [number, number])[] = [
  [110, 400], [150, 270], [210, 180], [275, 110], [340, 84], [404, 92], [205, 470], [262, 372], [325, 300], [388, 290], [446, 280], [72, 590], [30, 450], [160, 560],
  [1536, 270], [1484, 190], [1424, 130], [1356, 96], [1290, 96], [1236, 108], [1580, 380],
]
const TINTS = ['red', 'gold', 'blue', 'white', 'purple', 'green'] as const

/** 短冊と紙飾り。揃って風に揺れる。 */
function papers(seed: number, share: number): string {
  const r = makeRandom(seed)
  const groups = ['', '', '']
  const q = makeRandom(seed + 1)

  HANG.forEach(([x, y], i) => {
    const color = TINTS[(i * 5 + 1) % TINTS.length]!
    const l = 30 + Math.round(r() * 30)
    const top = y + l
    const isShown = q() < share
    let d = `<path class="s-string" d="M${x} ${y}V${top}" stroke-width="1.8"/>`

    if (i % 5 === 3) d += `<path class="f-${color}" d="${[0, 1, 2, 3].map(k => `M${x} ${top + k * 24}l15 14l-15 14l-15 -14z`).join('')}"/>`
    else if (i % 5 === 4) d += `<path class="f-${color}" d="${floret(x, top + 18, 20, 0, 5, 0.9)}"/><path class="s-${color}" d="M${x} ${top + 30}v46M${x - 7} ${top + 30}v36M${x + 7} ${top + 30}v36" stroke-width="3"/>`
    else d += `<path class="f-${color}" d="M${x - 14} ${top}h28v92h-28z"/><path class="s-${color === 'white' || color === 'gold' ? 'ink' : 'white'}" d="M${x} ${top + 16}v10M${x - 4} ${top + 32}h8M${x} ${top + 32}v14M${x - 4} ${top + 54}l8 8M${x} ${top + 70}v10" stroke-width="2.6" stroke-linecap="round" opacity=".75"/>`
    if (isShown) groups[i % 3] += `<g class="paper${i % 3}" style="transform-origin:${x}px ${y}px">${d}</g>`
  })

  return groups.join('')
}

const bamboo = (): string => {
  const [a, b] = leaves(37)
  const nodes = CULMS.map(([w, p]) => {
    const [first, , third] = p
    let d = ''

    for (let i = 1; i < 6; i++) {
      const t = i / 6
      const x = Math.round(first![0] + (third![0] - first![0]) * t * t)
      const y = Math.round(first![1] + (third![1] - first![1]) * t)

      d += `M${x - Math.round(w / 2)} ${y}h${w}`
    }

    return `<path class="s-node" d="${d}" stroke-width="4"/>`
  }).join('')

  return `<g fill="none" stroke-linecap="round">${CULMS.map(([w, p], i) => `<path class="s-culm${i === 1 ? '2' : ''}" d="${curve(p)}" stroke-width="${w}"/>`).join('')}${nodes}</g><path class="f-leaf" d="${a}"/><path class="f-leaf2" d="${b}"/>`
}

const STYLE =
  [0, 1, 2].map(i => `.paper${i} { animation: paper ${6 + i * 1.4}s ease-in-out infinite alternate${i === 1 ? '-reverse' : ''} }`).join('\n') +
  `
@keyframes paper { from { transform: rotate(-6deg) } to { transform: rotate(7deg) } }
.twinkle { animation: twinkle 7s ease-in-out infinite alternate }
.twinkle-late { animation: twinkle 10s ease-in-out infinite alternate-reverse }
@keyframes twinkle { from { opacity: 1 } to { opacity: .4 } }
.river { animation: river 24s ease-in-out infinite alternate }
@keyframes river { from { transform: translate(-40px, 0) } to { transform: translate(50px, 0) } }
`

const ground = `<path class="f-far" d="${ridge(5, 800, 100, 230)}"/><path class="f-hill" d="${ridge(13, 862, 70, 200)}"/><path class="f-near" d="${ridge(27, 930, 40, 260)}"/><path class="f-blade" d="${grass(9, 975, 150, 70)}"/>`

const defs = vertical('w-sky', ['top', 'mid', 'low']) + glow('w-river', 'river', 0.6) + glow('w-river2', 'river2', 0.55) + glow('w-vega', 'vega', 0.95) + glow('w-altair', 'altair', 0.95)

const VEGA: Point = [620, 190]
const ALTAIR: Point = [1060, 470]

const couple = (size: number): string =>
  `<circle cx="${VEGA[0]}" cy="${VEGA[1]}" r="${size * 3}" fill="url(#w-vega)"/><path class="f-star twinkle" d="${place(SPARK, VEGA[0], VEGA[1], size, 0)}"/><circle cx="${ALTAIR[0]}" cy="${ALTAIR[1]}" r="${size * 3}" fill="url(#w-altair)"/><path class="f-altair twinkle-late" d="${place(SPARK, ALTAIR[0], ALTAIR[1], size, 0)}"/>`

/** 空へ昇る紙の灯籠。 */
function lanterns(seed: number, count: number): string {
  const r = makeRandom(seed)
  let out = ''

  for (let i = 0; i < count; i++) {
    const x = Math.round(130 + ((i * 0.7549) % 1) * 1240)
    const y = Math.round(930 - ((i * 0.5698 + r() * 0.05) % 1) * 800)
    const s = Math.round(13 + r() * 10 + (y / H) * 20)

    out += `<g class="rise${i % 4}"><circle cx="${x}" cy="${y}" r="${Math.round(s * 2.6)}" fill="url(#w-lamp)"/><path fill="url(#w-paper)" d="M${x - s} ${y - s}q${s} ${-Math.round(s * 0.7)} ${s * 2} 0l${-Math.round(s * 0.25)} ${Math.round(s * 1.9)}h${-Math.round(s * 1.5)}z"/><ellipse class="f-lamp2" cx="${x}" cy="${y + Math.round(s * 0.9)}" rx="${Math.round(s * 0.72)}" ry="${Math.round(s * 0.2)}"/></g>`
  }

  return out
}

/** 流れ星。長い尾を引いてゆっくり横切る。 */
const meteors = ([[1180, 120, 10, 0], [760, 60, 13, 5], [1400, 300, 15, 9], [960, 220, 17, 2]] as const)
  .map(([x, y, seconds, delay], i) => ({
    style: `.meteor${i} { animation: meteor ${seconds}s ease-in-out -${delay}s infinite }\n`,
    shape: `<g class="meteor${i}"><path fill="url(#w-tail)" d="M${x} ${y}L${x + 300} ${y - 128}L${x + 4} ${y + 7}Z"/><circle class="f-star" cx="${x + 2}" cy="${y + 3}" r="5"/></g>`,
  }))

/** 織姫と彦星を結ぶ、鵲の橋。 */
function bridge(): string {
  const r = makeRandom(67)
  let d = ''
  let arc = ''

  for (let i = 0; i <= 40; i++) {
    const t = i / 40
    const x = VEGA[0] + (ALTAIR[0] - VEGA[0]) * t
    const y = VEGA[1] + (ALTAIR[1] - VEGA[1]) * t - Math.sin(t * Math.PI) * 130

    arc += `M${Math.round(x)} ${Math.round(y)}h0`
    if (i % 2 !== 0 || i < 3 || i > 37) continue
    const s = 15 + r() * 9

    d += place(
      [['M', [0, 0.16]], ['Q', [0.5, -0.75], [1.5, -0.5]], ['Q', [0.8, -0.2], [0.35, 0.2]], ['L', [0, 0.9]], ['L', [-0.35, 0.2]], ['Q', [-0.8, -0.2], [-1.5, -0.5]], ['Q', [-0.5, -0.75], [0, 0.16]], ['Z']],
      x + (r() - 0.5) * 20, y + (r() - 0.5) * 30, s, 20 + (r() - 0.5) * 34,
    )
  }

  return `<path class="s-altair" d="${arc}" stroke-width="6" stroke-linecap="round" opacity=".9"/><path class="flock f-bird" d="${d}"/>`
}

function feast(): string {
  const r = makeRandom(6)
  let twinkles = ''

  for (let i = 0; i < 56; i++) twinkles += place(SPARK, r() * W, r() * 780, 5 + r() * 13, 0)

  return frame(
    palette({ ...COLORS, ...FEAST }) +
      STYLE +
      meteors.map(m => m.style).join('') +
      `@keyframes meteor { 0% { transform: translate(150px, -64px); opacity: 0 } 18% { opacity: .95 } 50% { transform: translate(-180px, 77px); opacity: .8 } 80% { transform: translate(-420px, 180px); opacity: 0 } 100% { transform: translate(-420px, 180px); opacity: 0 } }
.rise0 { animation: rise 16s ease-in-out infinite alternate }
.rise1 { animation: rise 21s ease-in-out infinite alternate-reverse }
.rise2 { animation: rise 26s ease-in-out infinite alternate }
.rise3 { animation: rise 19s ease-in-out infinite alternate-reverse }
@keyframes rise { from { transform: translate(-16px, 60px) } 50% { transform: translate(14px, 0) } to { transform: translate(-6px, -80px) } }
.flock { animation: flock 8s ease-in-out infinite alternate }
@keyframes flock { from { transform: translate(0, 5px) } to { transform: translate(6px, -9px) } }
` +
      breathing('halo', VEGA[0], VEGA[1], 9, 1.3) +
      breathing('halo-late', ALTAIR[0], ALTAIR[1], 11, 1.3),
    defs + glow('w-lamp', 'lamp', 0.75) + vertical('w-paper', ['lamp', 'lamp2']) + '<linearGradient id="w-tail" x1="0" y1=".6" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>',
    `<rect width="${W}" height="${H}" fill="url(#w-sky)"/>
<path class="f-star" d="${stars(8, 150, 760)}"/>
${river(1, 170)}
<path class="f-star twinkle-late" d="${twinkles}"/>
${meteors.map(m => m.shape).join('')}
<circle class="halo" cx="${VEGA[0]}" cy="${VEGA[1]}" r="190" fill="url(#w-vega)"/><circle class="halo-late" cx="${ALTAIR[0]}" cy="${ALTAIR[1]}" r="190" fill="url(#w-altair)"/>
${bridge()}${couple(58)}
${ground}
${lanterns(43, 38)}
${bamboo()}${papers(71, 1)}`,
  )
}

export function tanabata(stage: Stage): string {
  return stage === 5 ? feast() : season(stage)
}

function season(stage: Level): string {
  return frame(
    palette(blend(COLORS, DUSK, DEEP[stage])) + STYLE,
    defs,
    `<rect width="${W}" height="${H}" fill="url(#w-sky)"/>
<path class="night f-star" d="${stars(8, 60 + stage * 30, 720)}"/>
${river(RIVER[stage], 110 + stage * 10)}
${couple(22 + stage * 4)}
${ground}
${bamboo()}${papers(71, PAPERS[stage])}`,
  )
}
