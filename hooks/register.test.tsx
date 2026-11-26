import { expect, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'
import type { On, RenderSurface } from 'claude-code'

import { LOOKS, MONTHS, parse, stageOf } from './looks'
import type { Theme } from './looks'
import { withNumber } from './number'

const NOW = Date.parse('2026-11-25T12:00:00Z')
const LATER = '2026-11-25T14:00:00Z'
const PAST = '2026-11-25T11:00:00Z'
const STAGES = [0, 1, 2, 3, 4, 5] as const

const backdrop = (scene: string, surface: 'desktop' | 'mobile') =>
  ({
    plugin: 'shiki-themes',
    component: 'Backdrop',
    requestId: 'backdrop',
    props: { scene, plugin: 'shiki-themes', glass: { blur: 16, opacity: 0.76 } },
    surface,
  }) as const

const band = <S extends RenderSurface>(surface: S, hasSurvey = false) =>
  ({
    plugin: 'shiki-themes',
    component: 'AbovePrompt',
    requestId: 'band',
    props: {
      hasSurvey,
      isCollapsed: false,
      isWorking: false,
      maxRows: 10,
      bodyColumns: 80,
      scroll: { offset: 0, bodyRows: 10 },
      view: {},
    },
    surface,
  }) as const

/** エンジンの代わり。送ったテーマと保存した選択を覚えておく。 */
function engine(on: On) {
  const world = {
    now: NOW,
    stored: undefined as unknown,
    limits: [] as { kind: string; percentUsed: number; resetsAt: string }[],
    themes: [] as string[],
    others: [] as string[],
  }

  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', () => ({ value: { command: 'shiki' } }))
  on('clock.now', () => ({ value: world.now }))
  on('store.get', () => ({ value: world.stored }))
  on('store.set', (_, e) => {
    world.stored = e.value

    return { value: undefined }
  })
  on('session.measure', () => ({ changed: [] }))
  on('session.usage', () => ({ value: { startedAt: world.now, context: { window: 200000 }, rateLimits: world.limits } }))
  on('ui.status', () => {
    world.others.push('status')

    return { value: undefined }
  })
  on('ui.toast', (_, e) => {
    world.others.push(`toast ${JSON.stringify(e)}`)

    return { value: undefined }
  })
  on('ui.log', () => ({ value: undefined }))
  on('theme.set', (_, e) => {
    const json = JSON.stringify(e)
    world.themes.push(/"scene":"(\w+)"/.exec(json)?.[1] ?? '?')

    return { value: { isDrawn: false, requestId: 'backdrop', reason: 'no attached client' } }
  })
  on('theme.clear', () => {
    world.themes.push('clear')

    return { value: { isDrawn: false, reason: 'cleared' } }
  })
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })

  return world
}

const start = ($: Engine) => $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
const run = async ($: Engine, args: string) =>
  JSON.stringify(
    await $.command.run({ command: 'shiki', args, origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } }),
  )

async function label($: Engine): Promise<string | undefined> {
  const ui = await $.ui.mount(band('desktop'))
  const found = await ui.find({ key: 'toggle' })

  await ui.unmount()

  return found?.text
}

test('使用率の段階の境目と、72枚が別の絵で大きさの上限に収まること', () => {
  expect([0, 24.9, 25, 49.9, 50, 79.9, 80, 94.9, 95, 99, 100, 120].map(stageOf).join('')).toBe('001122334455')
  const all = MONTHS.flatMap(s => STAGES.map(stage => LOOKS[s].scene(stage)))

  expect(new Set(all).size).toBe(72)
  expect(all.every(svg => svg.length < 131072)).toBe(true)
  // 数字を重ねても上限に収まる
  expect(MONTHS.every(s => STAGES.every(stage => withNumber(LOOKS[s].scene(stage), s, 100).length < 131072))).toBe(true)
})

test('使用率で絵が変わり、試し見と枠のリセットにも応じる', async ($, on) => {
  const world = engine(on)
  const stageShown = async (month: Theme, surface: 'desktop' | 'mobile') => {
    const ui = await $.ui.mount(backdrop(month, surface))
    const alt = JSON.stringify(await ui.find({ type: 'Svg' }))

    await ui.unmount()

    return LOOKS[month].stages.findIndex(name => alt.includes(`（${name}）`))
  }

  expect(await stageShown('m11', 'desktop')).toBe(2)

  for (const [percent, stage] of [[10, 0], [30, 1], [60, 2], [85, 3], [99, 4], [99.6, 5], [100, 5], [97, 4]] as const) {
    world.limits = [{ kind: 'five_hour', percentUsed: percent, resetsAt: LATER }]
    await start($)
    for (const month of MONTHS) {
      expect(await stageShown(month, 'desktop')).toBe(stage)
      expect(await stageShown(month, 'mobile')).toBe(stage)
    }
  }

  expect(await label($)).toBe('11月・枯れ枝 ▾')
  await run($, '３０％')
  expect(await label($)).toBe('11月・色づき（試し見） ▾')
  expect(await stageShown('m1', 'desktop')).toBe(1)
  await run($, '100%')
  expect(await label($)).toBe('11月・燃える空（試し見） ▾')
  expect(await stageShown('m8', 'desktop')).toBe(5)
  await run($, '使用量')
  expect(await label($)).toBe('11月・枯れ枝 ▾')
  expect(await stageShown('m1', 'desktop')).toBe(4)

  world.limits = [{ kind: 'five_hour', percentUsed: 97, resetsAt: PAST }]
  await start($)
  expect(await stageShown('m1', 'desktop')).toBe(0)
  expect(await label($)).toBe('11月・青葉まじり ▾')
  await run($, 'off')
  expect(await label($)).toBe('テーマなし ▾')
  expect(world.others.join()).toBe('')
})

test('月で景色が決まり、コマンドで選んだ月は覚えている', async ($, on) => {
  const world = engine(on)

  for (const month of [0, 3, 6, 9]) {
    world.now = Date.UTC(2026, month, 15)
    await start($)
  }
  expect(world.themes.join(' ')).toBe('m1 m4 m7 m10')

  expect((await run($, '5月')).includes('「5月」')).toBe(true)
  await start($)
  expect(world.stored).toBe('m5')
  expect(world.themes.slice(4).join(' ')).toBe('m5 m5')
  world.themes = []
  await run($, '冬')
  await start($)
  expect(world.themes.join(' ')).toBe('m1 m1')

  await run($, 'off')
  await start($)
  expect(world.themes.slice(2).join(' ')).toBe('clear')
  expect(world.others.join()).toBe('')
})

test('ボタンを押すと開き、もう一度押すと閉じる', async ($, on) => {
  engine(on)
  await start($)

  for (const surface of ['desktop', 'mobile'] as const) {
    const ui = await $.ui.mount(band(surface))

    expect((await ui.find({ key: 'toggle' }))?.text).toBe('11月・紅葉 ▾')
    expect(await ui.find({ key: 'pick-m4' })).toBe(undefined)

    await ui.press({ key: 'toggle' })
    const words: (string | undefined)[] = []

    for (const key of [...MONTHS, 'auto', 'off']) {
      words.push((await ui.find({ key: `pick-${key}` }))?.text)
    }
    expect(words.join(' ')).toBe('1月 2月 3月 4月 5月 6月 7月 8月 9月 10月 11月 12月 自動 なし')
    expect((await ui.find({ key: 'toggle' }))?.text).toBe('11月・紅葉 ▴')
    expect(JSON.stringify(await ui.drawn()).includes('%')).toBe(false)

    await ui.press({ key: 'toggle' })
    expect(await ui.find({ key: 'pick-m4' })).toBe(undefined)
    await ui.unmount()
  }
})

test('選ぶと閉じて切り替わり、保存されて次のセッションでも続く', async ($, on) => {
  const world = engine(on)

  await start($)
  const ui = await $.ui.mount(band('desktop'))

  for (const [key, name] of [
    ['m4', '4月・満開'],
    ['m8', '8月・入道雲'],
    ['m11', '11月・紅葉'],
    ['m1', '1月・雪'],
    ['auto', '11月・紅葉'],
    ['off', 'テーマなし'],
  ] as const) {
    world.themes = []
    await ui.press({ key: 'toggle' })
    await ui.press({ key: `pick-${key}` })

    expect(world.stored).toBe(key)
    expect((await ui.find({ key: 'toggle' }))?.text).toBe(`${name} ▾`)
    expect(await ui.find({ key: 'pick-m4' })).toBe(undefined)
    expect(world.themes.join(' ')).toBe(key === 'auto' ? 'm11' : key === 'off' ? 'clear' : key)

    // 次のセッション
    world.themes = []
    await start($)
    expect(world.themes.join(' ')).toBe(key === 'auto' ? 'm11' : key === 'off' ? '' : key)
    expect((await ui.find({ key: 'toggle' }))?.text).toBe(`${name} ▾`)
  }

  // 「なし」からも戻せる
  await ui.press({ key: 'toggle' })
  await ui.press({ key: 'pick-m4' })
  expect(world.themes.join(' ')).toBe('m4')
  await ui.unmount()
})

test('外したテーマ（ネオン・紙）を前に選んでいた人は、今の月の景色になる', async ($, on) => {
  const world = engine(on)

  for (const old of ['neon', 'paper']) {
    world.stored = old
    await start($)
    expect(await label($)).toBe('11月・紅葉 ▾')
  }
  expect(world.themes.join(' ')).toBe('m11 m11')
  expect((await run($, 'ネオン')).includes('使い方')).toBe(true)
})

test('全テーマがデスクトップで描かれる配色で、画面のない所とアンケート中はボタンを出さない', async ($, on) => {
  for (const look of Object.values(LOOKS)) {
    expect(look.problems.filter(line => line.startsWith("Desktop won't paint")).length).toBe(0)
  }
  expect(['春', 'ネオン', 'paper', 'なし', 'おいも', '5月', '１２月', 'm3', '13月', '0月'].map(word => parse(word) ?? '-').join(' ')).toBe('m4 - - off - m5 m12 m3 - -')

  engine(on)
  await start($)
  for (const at of [band('terminal'), band('vscode'), band('desktop', true)]) {
    const ui = await $.ui.mount(at)

    expect(await ui.find({ key: 'toggle' })).toBe(undefined)
    await ui.unmount()
  }
})

test('PCは背景の絵に、スマホはボタンに使用率の数字が出て、1%ごとに変わる', async ($, on) => {
  const world = engine(on)
  const alt = async (theme: Theme) => {
    const ui = await $.ui.mount(backdrop(theme, 'desktop'))
    const json = JSON.stringify(await ui.find({ type: 'Svg' }))

    await ui.unmount()

    return /使用率 (\d+)%/.exec(json)?.[1]
  }
  const phone = async () => {
    const ui = await $.ui.mount(band('mobile'))
    const text = (await ui.find({ key: 'toggle' }))?.text

    await ui.unmount()

    return text
  }

  await start($)
  // 使用率が届くまでは数字を出さない
  expect(await alt('m11')).toBe(undefined)
  expect(await phone()).toBe('11月・紅葉 ▾')

  for (const [percent, text] of [[54.6, '55'], [56, '56'], [120, '100'], [0, '0']] as const) {
    world.limits = [{ kind: 'five_hour', percentUsed: percent, resetsAt: LATER }]
    await start($)
    for (const theme of MONTHS) expect(await alt(theme)).toBe(text)
    expect((await phone())?.includes(` ${text}% ▾`)).toBe(true)
    expect((await label($))?.includes('%')).toBe(false)
  }

  await run($, '80%')
  expect(await alt('m11')).toBe('80')
})

test('0.5.0 までに選んだ季節は、対応する月の景色で出る', async ($, on) => {
  const world = engine(on)

  for (const [old, month, name] of [['haru', 'm4', '4月・満開'], ['natsu', 'm8', '8月・入道雲'], ['aki', 'm11', '11月・紅葉'], ['fuyu', 'm1', '1月・雪']] as const) {
    world.stored = old
    world.themes = []
    await start($)
    expect(world.themes.join(' ')).toBe(month)
    expect(await label($)).toBe(`${name} ▾`)
  }
})

test('自動のときだけ、開いたまま月をまたぐと景色が替わる', async ($, on) => {
  const world = engine(on)
  const tick = () =>
    $.session.measure({
      context: { window: 200000 },
      rateLimits: [{ kind: 'five_hour', percentUsed: 30, resetsAt: new Date(world.now + 3600000).toISOString() }],
      changed: ['rateLimits'],
    })

  await start($)
  await tick()
  expect(world.themes.join(' ')).toBe('m11')
  world.now = Date.UTC(2026, 11, 15)
  await tick()
  await tick()
  expect(world.themes.join(' ')).toBe('m11 m12')
  expect(await label($)).toBe('12月・点灯 ▾')

  await run($, '6月')
  world.now = Date.UTC(2027, 0, 15)
  await tick()
  expect(world.themes.join(' ')).toBe('m11 m12 m6')
})

test('どの月も呼び名が6つあり、12か月の呼び名と説明が重ならない', () => {
  expect(MONTHS.every(month => new Set(LOOKS[month].stages).size === 6)).toBe(true)
  expect(new Set(MONTHS.map(month => LOOKS[month].alt)).size).toBe(12)
  expect(MONTHS.map(month => LOOKS[month].label).join(' ')).toBe('1月 2月 3月 4月 5月 6月 7月 8月 9月 10月 11月 12月')
  // 100% の呼び名は、その月だけのもの
  expect(new Set(MONTHS.map(month => LOOKS[month].stages[5])).size).toBe(12)
})

test('絵に、使えない物が入っていない', () => {
  for (const month of MONTHS) {
    for (const stage of STAGES) {
      const svg = withNumber(LOOKS[month].scene(stage), month, 88)

      expect(/<(text|image|filter|use|foreignObject|script)\b|href|NaN|undefined|Infinity/.test(svg)).toBe(false)
      // 点滅させない
      const seconds = [...svg.matchAll(/animation: [\w-]+ ([\d.]+)s/g)].map(m => Number(m[1]))

      expect(Math.min(...seconds) >= 5).toBe(true)
    }
  }
})
