import type { Stage } from './draw'
import type { Theme } from './looks'

/** 格子の大きさ。絵は横10×縦9で、上下に揺れる分の1行を足して縦10。 */
export const GRID_W = 10
export const GRID_H = 10

type Pixels = (string | null)[][]
type Sprite = {
  // 横10×縦9。'.' は透明、'o' は輪郭、'e' は目（縦2ドットの上下とも）、残りは pal の色
  rows: readonly string[]
  pal: Readonly<Record<string, string>>
  // 目を閉じたときに、目の上のドットを塗る色
  lid: string
  // 汗のしずく（縦2ドット）の左上。絵の中の、透明な2マス
  sweat: readonly [number, number]
}

const LINE = '#2b2b2b'
const SWEAT = '#7fd3f7'
const GLITTER = '#ffc928'

const SPRITES: Record<Theme, Sprite> = {
  // だるま
  m1: {
    rows: [
      '..oooooo..',
      '.orrrrrro.',
      'orrwwwwrro',
      'orwewwewro',
      'orwewwewro',
      'orwwoowwro',
      'orrwwwwrro',
      'orrryyrrro',
      '.oooooooo.',
    ],
    pal: { r: '#d93a3a', w: '#fff4e6', y: '#f2c230' },
    lid: '#fff4e6',
    sweat: [0, 0],
  },
  // うぐいす
  m2: {
    rows: [
      '...oooo...',
      '..owwggo..',
      '.ogeggggo.',
      'yogegggggo',
      '.obbbggggo',
      '.obbbbggo.',
      '..obbbbo..',
      '...oooo...',
      '...o..o...',
    ],
    pal: { g: '#8f9f45', w: '#f4f1d8', b: '#e6e1bf', y: '#c99a2e' },
    lid: '#8f9f45',
    sweat: [0, 1],
  },
  // 蝶（菜の花色）
  m3: {
    rows: [
      '..o....o..',
      'oo.o..o.oo',
      'oyyooooyyo',
      'oyyecceyyo',
      'oyyecceyyo',
      'oyoyooyoyo',
      '.oyyooyyo.',
      '..oyooyo..',
      '....oo....',
    ],
    pal: { y: '#f4d03f', c: '#fff3c4' },
    lid: '#fff3c4',
    sweat: [0, 6],
  },
  // 三色だんご
  m4: {
    rows: [
      '..oookoo..',
      '.oppppppo.',
      '..oppppo..',
      '.owwwwwwo.',
      '.owewwewo.',
      '.owewwewo.',
      '..oggggo..',
      '.oggggggo.',
      '..oookoo..',
    ],
    pal: { p: '#f5a3c0', w: '#fffaf0', g: '#9fd18b', k: '#b9854a' },
    lid: '#fffaf0',
    sweat: [9, 3],
  },
  // こいのぼり
  m5: {
    rows: [
      '..oooo..o.',
      '.orrrrroro',
      'owwwrRroro',
      'owewrrRoro',
      'mwewRrro.o',
      'owwwrrRoro',
      'orrrrRroro',
      '.orrrrroro',
      '..oooo..o.',
    ],
    pal: { r: '#e8503a', R: '#c23a28', w: '#ffffff', m: '#9a2a1e' },
    lid: '#ffffff',
    sweat: [0, 0],
  },
  // かたつむり
  m6: {
    rows: [
      '.......e.e',
      '.......e.e',
      '..oooo.k.k',
      '.ossssokkk',
      'osSSSsokkk',
      'osSsSsokkk',
      'osSSSsokkk',
      '.ossssokkk',
      '..ooooookk',
    ],
    pal: { s: '#c98b4a', S: '#8c5a2b', k: '#ebdfa6' },
    lid: '#ebdfa6',
    sweat: [0, 0],
  },
  // 星の子
  m7: {
    rows: [
      '....oo....',
      '...oyyo...',
      'ooooyyoooo',
      'oyyyyyyyyo',
      '.oyeyyeyo.',
      '.okeyyeko.',
      '..oyyyyo..',
      '.oyyooyyo.',
      '.ooo..ooo.',
    ],
    pal: { y: '#ffd23f', k: '#ff9db1' },
    lid: '#ffd23f',
    sweat: [0, 0],
  },
  // 金魚
  m8: {
    rows: [
      '..........',
      '..........',
      '..oooo.oo.',
      '.offffotto',
      'ofefffftto',
      'ofefffftto',
      'offfffftto',
      '.offffotto',
      '..oooo.oo.',
    ],
    pal: { f: '#ff7a33', t: '#ffc59a' },
    lid: '#ff7a33',
    sweat: [0, 2],
  },
  // 月見うさぎ
  m9: {
    rows: [
      '.oo....oo.',
      '.owo..owo.',
      '.opo..opo.',
      '..oooooo..',
      '.owwwwwwo.',
      'owwewwewwo',
      'owwewwewwo',
      'owwwppwwwo',
      '.oooooooo.',
    ],
    pal: { w: '#ffffff', p: '#f7a8c0' },
    lid: '#ffffff',
    sweat: [0, 3],
  },
  // 赤とんぼ
  m10: {
    rows: [
      '...oooo...',
      '..oerreo..',
      '..oerreo..',
      'oooorroooo',
      'owwwrrwwwo',
      'oooorroooo',
      'owwwrrwwwo',
      'oooorroooo',
      '....oo....',
    ],
    pal: { r: '#d93a2f', w: '#bfe6f5' },
    lid: '#d93a2f',
    sweat: [0, 0],
  },
  // どんぐり
  m11: {
    rows: [
      '....oo....',
      '..oooooo..',
      '.occcccco.',
      'occCccCcco',
      'oooooooooo',
      '.onenneno.',
      '.onenneno.',
      '..onnnno..',
      '....oo....',
    ],
    pal: { c: '#8a5a2b', C: '#5e3b1a', n: '#d9a860' },
    lid: '#d9a860',
    sweat: [0, 0],
  },
  // 雪だるま（赤い帽子）
  m12: {
    rows: [
      '...oooo...',
      '..orrrro..',
      '.orrrrrro.',
      '..oewweo..',
      '..oewweo..',
      '..owwnnnn.',
      'kowwwwwwok',
      '.owwwowwo.',
      '..oooooo..',
    ],
    pal: { r: '#d93a3a', w: '#ffffff', n: '#f28c28', k: '#8a5a2b' },
    lid: '#ffffff',
    sweat: [8, 3],
  },
}

// 100% のきらきら。枠ごとに、先に空いているマスへ置く。frame で場所が入れ替わる
const GLITTERS: readonly (readonly (readonly (readonly [number, number])[])[])[] = [
  [
    [[0, 0], [1, 0], [0, 1]],
    [[9, 2], [9, 1], [8, 0]],
    [[0, 8], [0, 9], [1, 9]],
  ],
  [
    [[1, 1], [0, 1], [1, 0]],
    [[9, 0], [8, 0], [9, 1]],
    [[9, 8], [9, 9], [8, 9]],
  ],
]

/**
 * 相棒の絵。色の hex か null の、横10×縦10の格子。
 * frame 0 は絵が下に寄り、frame 1 は上に寄る。
 */
export function pixels(theme: Theme, stage: Stage, frame: 0 | 1): Pixels {
  const sprite = SPRITES[theme]
  const grid: Pixels = Array.from({ length: GRID_H }, () => Array.from({ length: GRID_W }, () => null))
  const dy = frame === 0 ? 1 : 0
  const isClosed = stage === 4

  sprite.rows.forEach((row, y) => {
    for (let x = 0; x < GRID_W; x++) {
      const ch = row[x] ?? '.'
      let color: string | null

      if (ch === '.') color = null
      else if (ch === 'o') color = LINE
      else if (ch === 'e') {
        // 目を閉じるときは、上のドットを消して1ドットを下寄せにする
        color = isClosed && sprite.rows[y - 1]?.[x] !== 'e' ? sprite.lid : LINE
      } else color = sprite.pal[ch] ?? null
      ;(grid[y + dy] as (string | null)[])[x] = color
    }
  })

  if (stage === 3 || stage === 4) {
    const [sx, sy] = sprite.sweat

    for (const y of [sy + dy, sy + dy + 1]) {
      const line = grid[y]

      if (line !== undefined && line[sx] === null) line[sx] = SWEAT
    }
  }
  if (stage === 5) {
    for (const slot of GLITTERS[frame] ?? []) {
      const spot = slot.find(([x, y]) => grid[y]?.[x] === null)

      if (spot !== undefined) (grid[spot[1]] as (string | null)[])[spot[0]] = GLITTER
    }
  }

  return grid
}
