import { blossom, circle, crystal, floret, MAPLE, PETAL, place, rays, SPARK } from './draw'
import type { Pair } from './draw'
import type { Theme } from './looks'

// 一筆書きの数字（高さ46）と、その送り幅。書体に頼らず、どの画面でも同じ形になる。
const DIGITS: readonly (readonly [string, number])[] = [
  ['M15 2C5 2 2 13 2 24S5 46 15 46 28 35 28 24 25 2 15 2Z', 38],
  ['M2 11C7 9 11 6 13 2V46', 25],
  ['M3 13C4 6 9 2 15 2C22 2 27 6 27 13C27 24 12 33 2 46H28', 37],
  ['M4 9C6 5 10 2 15 2C22 2 26 6 26 12C26 19 20 22 13 22C21 22 28 26 28 34C28 42 22 46 14 46C8 46 4 43 2 39', 37],
  ['M21 46V2L2 33H29', 38],
  ['M26 2H8L5 21C8 18 12 17 15 17C23 17 28 23 28 31C28 40 22 46 14 46C9 46 5 44 2 40', 37],
  ['M23 3C12 4 2 15 2 30C2 40 7 46 15 46C23 46 28 40 28 32C28 24 23 18 15 18C8 18 3 23 2 30', 37],
  ['M2 2H28C20 15 14 29 12 46', 35],
  ['M15 2C8 2 4 6 4 12C4 18 9 21 15 22C21 23 28 27 28 34C28 42 22 46 15 46S2 42 2 34C2 27 9 23 15 22C21 21 26 18 26 12C26 6 22 2 15 2Z', 37],
  ['M7 45C18 44 28 33 28 18C28 8 23 2 15 2C7 2 2 8 2 16C2 24 7 30 15 30C22 30 27 25 28 18', 37],
]
const PERCENT = 'M10 4a8 9 0 1 0 .01 0ZM36 26a8 9 0 1 0 .01 0ZM38 4L8 46'
const PERCENT_WIDTH = 48
// 平たい筆を斜めに持ったときの、筆先の端から端まで。重ねて描くと太い所と細い所ができる
const NIB = [-1, -0.67, -0.33, 0, 0.33, 0.67, 1].map(t => `${(t * 1.9).toFixed(1)} ${(t * -1.25).toFixed(1)}`)
const SCALE = 1.5
const PERCENT_SCALE = 0.66
const RAIL = 148
const RAIL_Y = 104

// [昼, 夜] の、字の上と下の色、後ろのにじみ、しるしの花や葉とその芯
type Ink = { top: Pair; foot: Pair; mist: Pair; mark: Pair; heart: Pair }

const INKS: Record<Theme, Ink> = {
  m1: { top: ['#2f78b8', '#ffffff'], foot: ['#2a4188', '#9fd0ff'], mist: ['#ffffff', '#08121f'], mark: ['#2f78b8', '#e8f6ff'], heart: ['#2f78b8', '#e8f6ff'] },
  m2: { top: ['#b8304f', '#ffe6ee'], foot: ['#6a2f72', '#ff9ab4'], mist: ['#fffafb', '#150f22'], mark: ['#d63a5e', '#ff8aa8'], heart: ['#ffe29a', '#ffe29a'] },
  m3: { top: ['#5f8a14', '#fffbd0'], foot: ['#2f6a3f', '#ffe27a'], mist: ['#fffdf0', '#14142a'], mark: ['#f2b81c', '#ffe27a'], heart: ['#fff6c0', '#a8761c'] },
  m4: { top: ['#c2417f', '#ffe3ee'], foot: ['#7d3ba0', '#ff9cc8'], mist: ['#fff6fa', '#2a1230'], mark: ['#ee6f9f', '#ffb3d1'], heart: ['#fff0c9', '#b83a78'] },
  m5: { top: ['#1f8a4a', '#eafff0'], foot: ['#0f5a6a', '#7fe0b0'], mist: ['#f6fff8', '#061a1c'], mark: ['#e0503f', '#ff8a6b'], heart: ['#fff7ea', '#fff7ea'] },
  m6: { top: ['#4f62c8', '#eef0ff'], foot: ['#6a3a98', '#a8b8ff'], mist: ['#fafaff', '#0c1024'], mark: ['#6f8ae0', '#a8bcff'], heart: ['#fff6cf', '#5a4fa8'] },
  m7: { top: ['#2f56c0', '#f2f5ff'], foot: ['#5a3aa8', '#9ab0ff'], mist: ['#f8faff', '#05081f'], mark: ['#e0a01c', '#ffe08a'], heart: ['#e0a01c', '#ffe08a'] },
  m8: { top: ['#0a6fa8', '#eafaff'], foot: ['#0a3f86', '#6cc9ff'], mist: ['#f4fcff', '#04121f'], mark: ['#f2a800', '#ffd257'], heart: ['#6b3f1c', '#6b3f1c'] },
  m9: { top: ['#7a4a98', '#fff6d8'], foot: ['#3f3a88', '#ffcf7a'], mist: ['#fffaf4', '#0c0a20'], mark: ['#f2b83a', '#ffe08a'], heart: ['#fff3cf', '#f2c460'] },
  m10: { top: ['#a86a0c', '#fff3c4'], foot: ['#7a3a14', '#ffb84a'], mist: ['#fffaea', '#16100a'], mark: ['#f0802c', '#ff9a4a'], heart: ['#6f8a3c', '#a8b860'] },
  m11: { top: ['#b5481a', '#ffeab8'], foot: ['#7a1f1c', '#ff9a4a'], mist: ['#fff7e6', '#180a06'], mark: ['#d63a22', '#ff6a3a'], heart: ['#d63a22', '#ff6a3a'] },
  m12: { top: ['#b02c38', '#fff3dc'], foot: ['#1f5f4a', '#8fe0b4'], mist: ['#fbfffc', '#0a1220'], mark: ['#2a8060', '#6ad0a0'], heart: ['#f2bb3a', '#ffd25c'] },
}
// 使い切ったときの字は金、後ろの光も金
const RAY: Pair = ['#ffcb3d', '#ffe08a']
const GOLD: Pick<Ink, 'top' | 'foot'> = { top: ['#b86200', '#fff6c9'], foot: ['#86200f', '#ffb02e'] }

const flower = (d: string, x: number, y: number, heart: number): string => `<path class="n-mark" d="${d}"/><path class="n-heart" d="${circle(x, y, heart)}"/>`

/** 目盛りの上を進むしるし。 */
const MARKS: Record<Theme, (x: number, y: number, size: number) => string> = {
  m1: (x, y, size) => `<path class="n-line" d="${crystal(x, y, size * 1.1, 0)}" stroke-width="2.2"/>`,
  m2: (x, y, size) => flower(floret(x, y, size * 1.1, 0, 5, 1.5), x, y, size * 0.24),
  m3: (x, y, size) => flower(floret(x, y, size * 1.15, 45, 4, 1.3), x, y, size * 0.24),
  m4: (x, y, size) => flower(blossom(x, y, size, 0), x, y, size * 0.22),
  m5: (x, y, size) =>
    flower(place([['M', [1.2, 0]], ['C', [0.9, -0.8], [-0.1, -0.8], [-0.6, -0.1]], ['L', [-1.3, -0.65], [-1.1, 0], [-1.3, 0.65], [-0.6, 0.1]], ['C', [-0.1, 0.8], [0.9, 0.8], [1.2, 0]], ['Z']], x, y, size, 0), x + size * 0.62, y - size * 0.14, size * 0.18),
  m6: (x, y, size) => flower(floret(x, y, size * 1.15, 0, 4, 1.35), x, y, size * 0.2),
  m7: (x, y, size) => `<path class="n-mark" d="${place(SPARK, x, y, size * 1.35, 0)}"/>`,
  m8: (x, y, size) => flower(Array.from({ length: 12 }, (_, i) => place(PETAL, x, y, size, i * 30)).join(''), x, y, size * 0.42),
  m9: (x, y, size) => flower(circle(x, y, size * 0.86), x - size * 0.12, y - size * 0.12, size * 0.56),
  m10: (x, y, size) => `<path class="n-mark" d="${circle(x, y + size * 0.1, size * 0.84)}"/><path class="n-heart" d="${floret(x, y - size * 0.6, size * 0.6, 45, 4, 0.9)}"/>`,
  m11: (x, y, size) => `<path class="n-mark" d="${place(MAPLE, x, y, size * 1.1, 0)}"/>`,
  m12: (x, y, size) =>
    flower(place([['M', [0, -1.1]], ['L', [0.55, -0.3], [0.28, -0.3], [0.8, 0.35], [0.42, 0.35], [1, 1], [-1, 1], [-0.42, 0.35], [-0.8, 0.35], [-0.28, -0.3], [-0.55, -0.3]], ['Z']], x, y, size, 0), x, y - size * 1.1, size * 0.26),
}

const colors = (ink: Ink, i: 0 | 1): string =>
  `.n-ray { stop-color: ${RAY[i]} }
.n-top { stop-color: ${ink.top[i]} }
.n-foot { stop-color: ${ink.foot[i]} }
.n-fog { stop-color: ${ink.mist[i]} }
.n-halo { stroke: ${ink.mist[i]} }
.n-mark { fill: ${ink.mark[i]} }
.n-line { stroke: ${ink.mark[i]} }
.n-heart { fill: ${ink.heart[i]} }
.n-dots { fill: ${ink.foot[i]} }`

/** 背景の右側に、筆で書いたような使用率と、その下に進み具合を重ねる。 */
export function withNumber(scene: string, theme: Theme, percent: number): string {
  const isFull = percent >= 100
  const ink = isFull ? { ...INKS[theme], ...GOLD } : INKS[theme]
  let width = 0
  let word = ''

  for (const digit of String(percent)) {
    const [d, step] = DIGITS[Number(digit)]!

    word += `<path d="${d}" transform="translate(${width} 0)"/>`
    width += step
  }
  const full = Math.round(width * SCALE + PERCENT_WIDTH * PERCENT_SCALE)
  // 右端を 0 として左へ描く
  const sign = `translate(${Math.round(width * SCALE - full)} ${Math.round(46 * (SCALE - PERCENT_SCALE))}) scale(${PERCENT_SCALE})`
  const digits = (stroke: number): string => `<g transform="translate(${-full} 0) scale(${SCALE})" stroke-width="${stroke}">${word}</g>`
  const unit = (stroke: number): string => `<path d="${PERCENT}" transform="${sign}" stroke-width="${stroke}"/>`
  const brush = NIB.map(at => `<g transform="translate(${at})">${digits(1.5)}</g>`).join('') + NIB.slice(2, 5).map(at => `<g transform="translate(${at})">${unit(2)}</g>`).join('')
  const at = Math.round(RAIL * (Math.min(percent, 100) / 100 - 1))
  // 絵が変わる境目
  const ticks = [25, 50, 80, 95].map(p => circle(RAIL * (p / 100 - 1), RAIL_Y, 2.1)).join('')
  const middle = Math.round(-full / 2)
  const burst = isFull
    ? `<g class="n-turn"><path d="${rays(5, middle, 36, 20, 230, 30)}" fill="url(#n-beam)"/></g>`
    : ''

  // 外側に viewBox を持たせず、絵は枠いっぱいに、数字は窓の大きさによらず右側の枝より下に置く
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
<style>
${colors(ink, 0)}
@media (prefers-color-scheme: dark) {
${colors(ink, 1)}
}
.n-turn { transform-origin: ${middle}px 36px; animation: n-turn 120s linear infinite }
@keyframes n-turn { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
</style>
<defs><linearGradient id="n-ink" gradientUnits="userSpaceOnUse" x1="0" y1="2" x2="0" y2="46"><stop offset="0" class="n-top"/><stop offset="1" class="n-foot"/></linearGradient><linearGradient id="n-rail" gradientUnits="userSpaceOnUse" x1="${-RAIL}" y1="0" x2="0" y2="0"><stop offset="0" class="n-top"/><stop offset="1" class="n-foot"/></linearGradient><radialGradient id="n-mist"><stop offset="0" class="n-fog" stop-opacity=".62"/><stop offset=".55" class="n-fog" stop-opacity=".34"/><stop offset="1" class="n-fog" stop-opacity="0"/></radialGradient><radialGradient id="n-beam" gradientUnits="userSpaceOnUse" cx="${middle}" cy="36" r="148"><stop offset=".3" class="n-ray" stop-opacity=".6"/><stop offset="1" class="n-ray" stop-opacity="0"/></radialGradient></defs>
${scene}
<svg x="100%" y="50%" width="1" height="1" overflow="visible"><g transform="translate(-38 4)"><ellipse cx="${middle}" cy="52" rx="${Math.round(Math.max(full, RAIL) * 0.9)}" ry="112" fill="url(#n-mist)"/>${burst}<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g class="n-halo" opacity=".5">${digits(9)}${unit(12)}</g><g stroke="url(#n-ink)">${brush}</g>
<path class="n-halo" d="M${-RAIL} ${RAIL_Y}H0" stroke-width="9" opacity=".5"/><path d="M${-RAIL} ${RAIL_Y}H0" stroke="url(#n-rail)" stroke-width="2" opacity=".45"/>${percent > 0 ? `<path d="M${-RAIL} ${RAIL_Y}H${at}" stroke="url(#n-rail)" stroke-width="4"/>` : ''}</g>
<path class="n-dots" d="${ticks}"/><g fill="none" stroke-linecap="round">${MARKS[theme](at, RAIL_Y, isFull ? 17 : 12)}</g></g></svg>
</svg>`
}
