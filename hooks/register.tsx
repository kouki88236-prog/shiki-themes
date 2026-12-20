import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, SessionRateLimit, Timer } from 'claude-code'

import type { Shown } from '../types'
import { GRID_H, GRID_W, pixels } from './buddy'
import { LOOKS, MONTHS, isTheme, nameOf, parse, stageOf, themeOf } from './looks'
import type { Choice, Theme } from './looks'
import { withNumber } from './number'

const KEY = 'choice'
const BUDDY_KEY = 'buddy'
// 相棒のドット1つの大きさ（セル幅・行数）。見た目の調整はここで
const PX_W = 1
const PX_H = 0.5
// 作業中に絵が揺れる間隔
const SWAY_MS = 500

// 5時間枠の使用率。まだ分からないうちは null
const used = atom({ plugin: 'shiki-themes', key: 'used' } as const, null as number | null)
// /shiki 80% で試しに見ているあいだの値
const preview = atom({ plugin: 'shiki-themes', key: 'preview' } as const, null as number | null)
// このセッションで選ばれているものと、実際に出しているテーマ
const shown = atom({ plugin: 'shiki-themes', key: 'shown' } as const, null as Shown)
const isOpen = atom({ plugin: 'shiki-themes', key: 'isOpen' } as const, false)
// 季節の相棒を出すか。入力欄の右横の絵
const isBuddy = atom({ plugin: 'shiki-themes', key: 'isBuddy' } as const, true)
// 相棒の揺れ（0 は下寄り、1 は上寄り）
const frame = atom({ plugin: 'shiki-themes', key: 'frame' } as const, 0 as 0 | 1)

const MENU: readonly (readonly [Choice, string])[] = [
  ...MONTHS.map(month => [month, LOOKS[month].label] as const),
  ['auto', '自動'],
  ['off', 'なし'],
]

async function measure($: EngineInterface, limits: readonly SessionRateLimit[]): Promise<void> {
  const limit = limits.find(l => l.kind === 'five_hour')

  if (limit === undefined) return
  const isOver = limit.resetsAt !== undefined && Date.parse(limit.resetsAt) <= (await $.clock.now())
  const percent = isOver ? 0 : Math.min(100, Math.round(limit.percentUsed))

  // 数字が同じうちは書かない。絵の描き直しで動きが途切れるのを防ぐ
  if ((await read($, used)) !== percent) {
    await update($, used, () => percent)
  }
}

/** 画面に出す使用率。試し見が先。 */
async function percentNow($: EngineInterface): Promise<number | null> {
  return (await read($, preview)) ?? (await read($, used))
}

async function themeFor($: EngineInterface, choice: Choice): Promise<Theme | null> {
  if (choice === 'off') return null

  return choice === 'auto' ? themeOf(new Date(await $.clock.now()).getMonth() + 1) : choice
}

async function apply($: EngineInterface, choice: Choice): Promise<Theme | null> {
  const theme = await themeFor($, choice)

  await update($, shown, () => ({ choice, theme }))
  if (theme === null) return null

  const look = LOOKS[theme]
  const unpainted = look.problems.find(line => line.startsWith("Desktop won't paint"))

  if (unpainted !== undefined) {
    $.ui.toast(unpainted)
  }
  // 画面がつながる前は「まだ描けない」が返るが、つながれば描かれるので知らせない
  await $.theme.set(look.args)

  return theme
}

/** ボタンとコマンドの共通の入口。選択を覚えて画面に出す。 */
async function choose($: EngineInterface, choice: Choice): Promise<Theme | null> {
  await $.store.set(KEY, choice)
  const theme = await apply($, choice)

  if (theme === null) await $.theme.clear()

  return theme
}

/** 相棒のオン・オフを切り替えて覚える。切り替えたあとの状態を返す。 */
async function toggleBuddy($: EngineInterface): Promise<boolean> {
  const next = !(await read($, isBuddy))

  await $.store.set(BUDDY_KEY, next)
  await update($, isBuddy, () => next)

  return next
}

/** 「80」「80%」「８０％」を数にする。 */
function percentOf(word: string): number | undefined {
  const found = /^(\d{1,3})%?$/.exec(word.normalize('NFKC').trim())

  return found === null ? undefined : Math.min(100, Number(found[1]))
}

export const register: Register = on => {
  // 作業中だけ動く、相棒の揺れのタイマー
  let sway: Timer | null = null
  let isSwaying = false

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'shiki',
      description: '背景テーマを選ぶ（1月〜12月・auto・off、80% で試し見、使用量 で試し見をやめる、相棒 で入力欄横の相棒を出し入れ）',
    })
    await update($, isOpen, () => false)
    const savedBuddy = await $.store.get(BUDDY_KEY)

    await update($, isBuddy, () => savedBuddy !== false)
    await measure($, (await $.session.usage()).rateLimits)
    await apply($, parse(await $.store.get(KEY)) ?? 'auto')

    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('rateLimits')) await measure($, e.rateLimits)
    // 開いたまま月をまたいだら、自動のときだけ景色を替える
    const now = await read($, shown)

    if (now?.choice === 'auto' && (await themeFor($, 'auto')) !== now.theme) await apply($, 'auto')

    return next(e)
  })

  on('command.run', { command: 'shiki' }, async ($, e) => {
    const word = e.args.trim()
    const percent = percentOf(word)

    if (percent !== undefined) {
      const theme = (await read($, shown))?.theme ?? null

      if (theme === null) return { text: 'テーマを外しているので試し見できません。先に /shiki auto で出してください。' }
      await update($, preview, () => percent)

      return { text: `使用率 ${percent}% の「${nameOf(theme, percent)}」を試しに出しています。戻すには /shiki 使用量` }
    }
    if (word === '使用量' || word.toLowerCase() === 'usage') {
      await update($, preview, () => null)

      return { text: (await read($, used)) === null ? '試し見をやめました。使用率はまだ届いていません。' : '試し見をやめ、実際の使用率に合わせました。' }
    }

    if (word === '相棒' || word.toLowerCase() === 'buddy') {
      return { text: (await toggleBuddy($)) ? '相棒を出します。入力欄の右横にいます。' : '相棒を隠しました。もう一度 /shiki 相棒 で戻ります。' }
    }

    const choice = word === '' ? 'auto' : parse(word)

    if (choice === undefined) {
      return { text: '使い方: /shiki 5月（1月〜12月・auto・off・80%・使用量・相棒）' }
    }
    await update($, isOpen, () => false)
    const theme = await choose($, choice)

    if (theme === null) return { text: 'テーマを外しました。次に開くセッションでもテーマは出ません。' }
    const { label } = LOOKS[theme]

    return { text: choice === 'auto' ? `今の月に合わせて「${label}」にしました。` : `「${label}」にしました。次のセッションでもこの月です。` }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const now = await read($, shown)

    // 端末とエディターはテーマを描かないので、ボタンも出さない
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.hasSurvey || now === null) {
      return next(e)
    }

    const isMenu = await read($, isOpen)
    const isBuddyOn = await read($, isBuddy)
    const trial = await read($, preview)
    const percent = now.theme === null ? null : await percentNow($)
    const name = now.theme === null ? 'テーマなし' : nameOf(now.theme, percent)
    // スマホは背景の全面に膜がかかって絵の数字が読めないので、ここに添える
    const figure = e.surface === 'mobile' && percent !== null ? ` ${percent}%` : ''
    const isTrial = trial !== null && now.theme !== null
    const { Box, Button } = $.ui.resolve(e)
    const handle = (
      <Button
        key="toggle"
        label={`${name}${figure}${isTrial ? '（試し見）' : ''} ${isMenu ? '▴' : '▾'}`}
        plain
        dimColor
        onPress={() => update($, isOpen, open => !open)}
      />
    )

    if (!isMenu) return <Box>{handle}</Box>

    const pick = ([choice, label]: (typeof MENU)[number]) => (
      <Button
        key={`pick-${choice}`}
        label={label}
        variant={choice === now.choice ? 'primary' : 'secondary'}
        onPress={async () => {
          await update($, isOpen, () => false)
          await choose($, choice)
        }}
      />
    )

    // 1段目に今の景色と自動・なし、2段目に月を並べる
    return (
      <Box flexDirection="column" rowGap={1}>
        <Box key="top" flexDirection="row" columnGap={1}>
          {handle}
          {MENU.filter(([choice]) => !isTheme(choice)).map(pick)}
          <Button
            key="buddy"
            label="相棒"
            variant={isBuddyOn ? 'primary' : 'secondary'}
            onPress={() => toggleBuddy($)}
          />
        </Box>
        <Box key="months" flexDirection="row" flexWrap="wrap" columnGap={1}>
          {MENU.filter(([choice]) => isTheme(choice)).map(pick)}
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    const now = await read($, shown)
    const theme = now?.theme ?? null
    const isOn = await read($, isBuddy)
    // 右横の空きに入らないときは、入力欄の上（右端）に浮かせる
    const isBeside = e.props.maxColumns >= GRID_W * PX_W
    const isAbove = !isBeside && e.props.floatColumns >= GRID_W * PX_W
    const isDrawn = e.surface === 'desktop' && theme !== null && isOn && (isBeside || isAbove)

    // 揺れるのは作業中だけ。描画の中では状態を書けないので、止めるのは次の拍に任せ、それまでは下寄りで描く
    isSwaying = isDrawn && e.props.isWorking
    if (isSwaying) {
      sway ??= $.clock.every(SWAY_MS, async () => {
        if (isSwaying) return update($, frame, f => (f === 0 ? 1 : 0))
        sway?.cancel()
        sway = null
        if ((await read($, frame)) !== 0) await update($, frame, () => 0)
      })
    }
    if (!isDrawn) return next(e)

    const percent = await percentNow($)
    const stage = percent === null ? LOOKS[theme].base : stageOf(percent)
    const grid = pixels(theme, stage, isSwaying ? await read($, frame) : 0)
    const { Box } = $.ui.resolve(e)

    // 同じ色が横に続くところは1つの Box にまとめる
    const rows = grid.map((row, y) => {
      const runs: { color: string | null; width: number }[] = []

      for (const color of row) {
        const last = runs[runs.length - 1]

        if (last !== undefined && last.color === color) last.width += 1
        else runs.push({ color, width: 1 })
      }

      return (
        <Box key={`row-${y}`} flexDirection="row" height={PX_H} flexShrink={0}>
          {runs.map((run, i) => (
            <Box key={`run-${i}`} width={run.width * PX_W} height={PX_H} flexShrink={0} backgroundColor={run.color ?? undefined} />
          ))}
        </Box>
      )
    })

    if (isBeside) {
      return (
        <Box key="buddy" flexDirection="column" width={GRID_W * PX_W} height={GRID_H * PX_H} flexShrink={0}>
          {rows}
        </Box>
      )
    }

    // 幅0のセルは場所を取らず、そこから入力欄の上へ浮かせる。右端を入力欄の右端にそろえる
    return (
      <Box key="buddy" width={0} height={0}>
        <Box position="absolute" anchor="above" right={1} flexDirection="column" width={GRID_W * PX_W} height={GRID_H * PX_H}>
          {rows}
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    const theme = parse(e.props.scene)

    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || !isTheme(theme)) {
      return next(e)
    }

    const look = LOOKS[theme]
    const percent = await percentNow($)
    const stage = percent === null ? look.base : stageOf(percent)
    const scene = look.scene(stage)
    const isNumbered = e.surface === 'desktop' && percent !== null
    const alt = `${look.alt}（${look.stages[stage]}）${isNumbered ? `。5時間枠の使用率 ${percent}%` : ''}`
    const { Svg } = $.ui.resolve(e)

    return <Svg source={isNumbered ? withNumber(scene, theme, percent) : scene} alt={alt} isInteractive />
  })
}
