import type { ThemeSetArgs } from 'claude-code'

import { ajisai } from './ajisai'
import { aki } from './aki'
import type { Stage } from './draw'
import { fuyu } from './fuyu'
import { haru } from './haru'
import { inaho } from './inaho'
import { makeColors } from './make-colors.js'
import { nanohana } from './nanohana'
import { natsu } from './natsu'
import { satsuki } from './satsuki'
import { seiya } from './seiya'
import { tanabata } from './tanabata'
import { tsukimi } from './tsukimi'
import { ume } from './ume'

export type Theme = 'm1' | 'm2' | 'm3' | 'm4' | 'm5' | 'm6' | 'm7' | 'm8' | 'm9' | 'm10' | 'm11' | 'm12'
export type Choice = Theme | 'auto' | 'off'

/** 1月から12月。 */
export const MONTHS: readonly Theme[] = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9', 'm10', 'm11', 'm12']

type Hex = `#${string}`
type Six = readonly [string, string, string, string, string, string]
type Bubble = readonly [Hex, Hex]
type Source = {
  label: string
  alt: string
  draw: (stage: Stage) => string
  // 使用量の段階ごとの呼び名
  stages: readonly [string, string, string, string, string, string]
  // 使用量がまだ分からないときの段階
  base: Stage
  roles: { accent: string; danger: string; success: string; warning: string; pro: string }
  // 面を濃い順に3つ、文字を濃い順に3つ
  light: Six
  dark: Six
  lightBubble: Bubble
  darkBubble: Bubble
}

const SOURCES: Record<Theme, Source> = {
  m1: {
    label: '1月',
    alt: '雪の里に雪が降っている。夜は家の窓に灯りがともる',
    draw: fuyu,
    stages: ['冬晴れ', '小雪', '雪', '本降り', '吹雪', '極光'],
    base: 2,
    roles: { accent: '#2f74a8', danger: '#b83f4a', success: '#3a8a74', warning: '#b08028', pro: '#6b68b5' },
    light: ['#e2e9f0', '#eef3f7', '#f8fbfd', '#1b2733', '#3e4e5b', '#4e5e6d'],
    dark: ['#0e1622', '#131c2a', '#182331', '#eaf1f8', '#c0cfdd', '#9dafc1'],
    lightBubble: ['#d3e0ec', '#182635'],
    darkBubble: ['#26394f', '#eef5fc'],
  },
  m2: {
    label: '2月',
    alt: '残雪の庭に梅が咲き、枝にうぐいすがいる。夜は石灯籠に節分の灯り',
    draw: ume,
    stages: ['残雪', '一輪', '三分咲き', '見頃', '散り梅', '福は内'],
    base: 2,
    roles: { accent: '#b83a5e', danger: '#c0302f', success: '#5a8a4a', warning: '#b07a1e', pro: '#8060a8' },
    light: ['#ebe6ec', '#f4f0f4', '#fbf9fb', '#2c2330', '#514655', '#615465'],
    dark: ['#161422', '#1c1a2a', '#222033', '#f3eaf2', '#cfc2d2', '#ae9fb4'],
    lightBubble: ['#f3cfd8', '#3a1822'],
    darkBubble: ['#4d2438', '#fdebf1'],
  },
  m3: {
    label: '3月',
    alt: '菜の花畑に霞がかかり、つるし雛が揺れている。夜はおぼろ月',
    draw: nanohana,
    stages: ['芽吹き', '咲きはじめ', '菜の花', '花盛り', '春霞', '胡蝶'],
    base: 2,
    roles: { accent: '#5f8f2f', danger: '#c53a36', success: '#4a8f4f', warning: '#b5821a', pro: '#b0609a' },
    light: ['#f1ecd0', '#f7f4e1', '#fdfbf0', '#2b2a14', '#4f4c2c', '#5f5b38'],
    dark: ['#15172a', '#1b1d32', '#21243a', '#f2efe0', '#cfcabb', '#aea998'],
    lightBubble: ['#f5e089', '#33290a'],
    darkBubble: ['#4b4420', '#fdf6dc'],
  },
  m4: {
    label: '4月',
    alt: '桜の枝から花びらが散っている。夜はぼんぼりが灯る',
    draw: haru,
    stages: ['満開', '散りはじめ', '花吹雪', '葉桜まじり', '葉桜', '花嵐'],
    base: 0,
    roles: { accent: '#c2527f', danger: '#c0362f', success: '#4f8a3f', warning: '#b5761a', pro: '#8a5fb0' },
    light: ['#f6e6ea', '#fbf0f2', '#fff8f9', '#34222b', '#5a424c', '#6c525d'],
    dark: ['#1d1420', '#241928', '#2a1f30', '#f7e8ef', '#d8c2ce', '#b8a2b2'],
    lightBubble: ['#f9d3df', '#3a1c29'],
    darkBubble: ['#4a2a3d', '#fdeef4'],
  },
  m5: {
    label: '5月',
    alt: '新緑の山に鯉のぼりが泳ぎ、藤の房が垂れている',
    draw: satsuki,
    stages: ['凪', 'そよ風', '薫風', '青嵐', '散り藤', '鯉の滝登り'],
    base: 2,
    roles: { accent: '#2f8f4f', danger: '#cf4238', success: '#2f8f6b', warning: '#b58a1a', pro: '#7a62c4' },
    light: ['#dceee0', '#eaf5ec', '#f7fcf8', '#10291c', '#2f4f3c', '#3e5f4a'],
    dark: ['#0a1c1c', '#0f2424', '#142b2b', '#e6f5ee', '#bcd6c9', '#98b5a6'],
    lightBubble: ['#c2e6c4', '#0f2c18'],
    darkBubble: ['#17463a', '#eafbf2'],
  },
  m6: {
    label: '6月',
    alt: '池のほとりに紫陽花が咲き、軒にてるてる坊主が揺れている。夜は蛍',
    draw: ajisai,
    stages: ['梅雨晴れ', '小糠雨', '紫陽花', '本降り', '大雨', '虹と蛍'],
    base: 2,
    roles: { accent: '#5f6fc4', danger: '#c43f58', success: '#3f8f6a', warning: '#b0802a', pro: '#8a5fc0' },
    light: ['#e4e4f2', '#f0f0f8', '#faf9fd', '#232240', '#47466a', '#555478'],
    dark: ['#10132a', '#161a34', '#1c203d', '#ebebfa', '#c4c5e2', '#a2a4c6'],
    lightBubble: ['#d6d4f4', '#221f48'],
    darkBubble: ['#323066', '#f1f0ff'],
  },
  m7: {
    label: '7月',
    alt: '笹に短冊が揺れ、空に天の川が流れている',
    draw: tanabata,
    stages: ['笹の葉', '短冊', '宵の星', '星合い', '天の川', '星祭り'],
    base: 2,
    roles: { accent: '#3a5fc8', danger: '#cc4058', success: '#3a9070', warning: '#b88a22', pro: '#8560cc' },
    light: ['#dde6f5', '#ebf1fa', '#f7fafe', '#141f3f', '#354268', '#455276'],
    dark: ['#070a24', '#0c112f', '#121738', '#e8ecff', '#bfc7e8', '#9aa4cc'],
    lightBubble: ['#cbdaf8', '#101f48'],
    darkBubble: ['#1f2f74', '#edf1ff'],
  },
  m8: {
    label: '8月',
    alt: '入道雲と海と風鈴。夜は花火と蛍',
    draw: natsu,
    stages: ['快晴', '雲がわく', '入道雲', '夕立', '雷雨', '大花火'],
    base: 2,
    roles: { accent: '#0b84b5', danger: '#d0433a', success: '#2f8f5b', warning: '#c98a12', pro: '#5a6fc4' },
    light: ['#dcecf5', '#eaf5fa', '#f6fbfd', '#10293a', '#304e63', '#40606f'],
    dark: ['#07182a', '#0b1e33', '#0f253c', '#e6f2fb', '#bcd2e4', '#98b2c8'],
    lightBubble: ['#c3e3f2', '#0d2a3c'],
    darkBubble: ['#123a58', '#eaf6ff'],
  },
  m9: {
    label: '9月',
    alt: '湖に月がのぼり、団子が供えられ、彼岸花が咲いている',
    draw: tsukimi,
    stages: ['名月', '薄月', '叢雲', '雲隠れ', '無月', '大名月'],
    base: 0,
    roles: { accent: '#8a5a9c', danger: '#c4303c', success: '#5f8448', warning: '#b5821e', pro: '#6a62b8' },
    light: ['#ebe2ea', '#f4eef3', '#fcf9fb', '#2c2036', '#51435c', '#61526c'],
    dark: ['#100e22', '#16142c', '#1c1a36', '#f3ecdf', '#d0c6c0', '#ada39f'],
    lightBubble: ['#f3dfae', '#33260a'],
    darkBubble: ['#40346a', '#fdf3dc'],
  },
  m10: {
    label: '10月',
    alt: '棚田に稲穂が垂れ、コスモスと柿が色づき、赤とんぼが飛んでいる',
    draw: inaho,
    stages: ['青田', '色づき', '黄金', '赤とんぼ', '稲刈り', '豊年'],
    base: 2,
    roles: { accent: '#a8700f', danger: '#c63a2a', success: '#5f8a38', warning: '#c0861a', pro: '#a0568a' },
    light: ['#f3e8c8', '#f8f1dc', '#fdfaee', '#30250c', '#55462a', '#655536'],
    dark: ['#1a1510', '#211b14', '#282118', '#f7eedb', '#d8cab0', '#b6a88e'],
    lightBubble: ['#f3d78a', '#352608'],
    darkBubble: ['#54421c', '#fdf4dc'],
  },
  m11: {
    label: '11月',
    alt: '紅葉の山にもみじが舞う。夜はすすきと満月',
    draw: aki,
    stages: ['青葉まじり', '色づき', '紅葉', '散り紅葉', '枯れ枝', '燃える空'],
    base: 2,
    roles: { accent: '#a8571f', danger: '#c02a3a', success: '#6b8032', warning: '#c08a12', pro: '#7a4f8f' },
    light: ['#f3e3cd', '#f8edde', '#fdf6eb', '#33200f', '#573c25', '#684b31'],
    dark: ['#1e120c', '#251710', '#2c1c14', '#f8e9d8', '#d9c2aa', '#b9a18a'],
    lightBubble: ['#f0cf9f', '#3a210c'],
    darkBubble: ['#54301a', '#fdeedd'],
  },
  m12: {
    label: '12月',
    alt: '街に灯りがともり、飾りをつけたもみの木が立っている',
    draw: seiya,
    stages: ['冬木立', '点灯', '電飾', '聖夜', '粉雪', '光の夜'],
    base: 2,
    roles: { accent: '#b8323c', danger: '#c42f38', success: '#2f8060', warning: '#b5842a', pro: '#7a62b0' },
    light: ['#e6e9ea', '#f1f3f3', '#fafbfa', '#1c2a28', '#40504c', '#4f605b'],
    dark: ['#0c1420', '#121b29', '#182231', '#f0eee6', '#cbc8be', '#a8a69c'],
    lightBubble: ['#cfe3d6', '#143024'],
    darkBubble: ['#1d4a3c', '#f3fbf4'],
  },
}

const anchors = ([s0, s1, s2, primary, secondary, muted]: Six) => ({
  'surface-0': s0,
  'surface-1': s1,
  'surface-2': s2,
  'text-primary': primary,
  'text-secondary': secondary,
  'text-muted': muted,
})

export type Look = {
  label: string
  alt: string
  stages: Source['stages']
  base: Stage
  scene: (stage: Stage) => string
  args: ThemeSetArgs
  problems: string[]
}

function look(month: Theme, source: Source): Look {
  const { theme, problems } = makeColors({
    label: source.label,
    roles: source.roles,
    light: { gray: { anchors: anchors(source.light) } },
    dark: { gray: { anchors: anchors(source.dark) } },
  })
  const drawn = new Map<Stage, string>()
  const bubble = ([background, text]: Bubble) => ({ 'bg-user-message': background, 'text-user-message': text })
  const args: ThemeSetArgs = {
    colors: {
      ...theme,
      inputs: {
        light: { ...theme.inputs.light, ...bubble(source.lightBubble) },
        dark: { ...theme.inputs.dark, ...bubble(source.darkBubble) },
      },
    },
    backdrop: { scene: month, glass: { blur: 16, opacity: 0.76 } },
  }

  return {
    label: source.label,
    alt: source.alt,
    stages: source.stages,
    base: source.base,
    scene: stage => {
      const scene = drawn.get(stage) ?? source.draw(stage)

      drawn.set(stage, scene)

      return scene
    },
    args,
    problems,
  }
}

export const LOOKS: Record<Theme, Look> = {
  m1: look('m1', SOURCES.m1),
  m2: look('m2', SOURCES.m2),
  m3: look('m3', SOURCES.m3),
  m4: look('m4', SOURCES.m4),
  m5: look('m5', SOURCES.m5),
  m6: look('m6', SOURCES.m6),
  m7: look('m7', SOURCES.m7),
  m8: look('m8', SOURCES.m8),
  m9: look('m9', SOURCES.m9),
  m10: look('m10', SOURCES.m10),
  m11: look('m11', SOURCES.m11),
  m12: look('m12', SOURCES.m12),
}

/** 「11月・紅葉」のような呼び名。 */
export function nameOf(theme: Theme, percent: number | null): string {
  const { label, stages, base } = LOOKS[theme]

  return `${label}・${stages[percent === null ? base : stageOf(percent)]}`
}

/** 月（1〜12）の景色。 */
export function themeOf(month: number): Theme {
  return MONTHS[month - 1] ?? 'm1'
}

/** 使用率（%）から段階を決める。5 は使い切ったときだけ。 */
export function stageOf(percent: number): Stage {
  return percent >= 100 ? 5 : percent >= 95 ? 4 : percent >= 80 ? 3 : percent >= 50 ? 2 : percent >= 25 ? 1 : 0
}

// 季節の名前は 0.5.0 までの呼び方。保存済みの選択も、対応する月として通す
const NAMES: Record<string, Choice> = {
  haru: 'm4', 春: 'm4', spring: 'm4',
  natsu: 'm8', 夏: 'm8', summer: 'm8',
  aki: 'm11', 秋: 'm11', autumn: 'm11', fall: 'm11',
  fuyu: 'm1', 冬: 'm1', winter: 'm1',
  auto: 'auto', 自動: 'auto',
  off: 'off', なし: 'off',
}

/** 「5月」「５月」「m5」「春」などを選択に直す。 */
export function parse(word: unknown): Choice | undefined {
  if (typeof word !== 'string') return undefined
  const name = word.normalize('NFKC').trim().toLowerCase()
  const month = /^(?:m(\d{1,2})|(\d{1,2})月)$/.exec(name)

  if (month !== null) return MONTHS[Number(month[1] ?? month[2]) - 1]

  return Object.hasOwn(NAMES, name) ? NAMES[name] : undefined
}

export function isTheme(choice: Choice | undefined): choice is Theme {
  return choice !== undefined && choice !== 'auto' && choice !== 'off'
}
