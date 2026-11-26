import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, SessionRateLimit } from 'claude-code'

import type { Shown } from '../types'
import { LOOKS, MONTHS, isTheme, nameOf, parse, stageOf, themeOf } from './looks'
import type { Choice, Theme } from './looks'
import { withNumber } from './number'

const KEY = 'choice'

// 5時間枠の使用率。まだ分からないうちは null
const used = atom({ plugin: 'shiki-themes', key: 'used' } as const, null as number | null)
// /shiki 80% で試しに見ているあいだの値
const preview = atom({ plugin: 'shiki-themes', key: 'preview' } as const, null as number | null)
// このセッションで選ばれているものと、実際に出しているテーマ
const shown = atom({ plugin: 'shiki-themes', key: 'shown' } as const, null as Shown)
const isOpen = atom({ plugin: 'shiki-themes', key: 'isOpen' } as const, false)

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

/** 「80」「80%」「８０％」を数にする。 */
function percentOf(word: string): number | undefined {
  const found = /^(\d{1,3})%?$/.exec(word.normalize('NFKC').trim())

  return found === null ? undefined : Math.min(100, Number(found[1]))
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'shiki',
      description: '背景テーマを選ぶ（1月〜12月・auto・off、80% で試し見、使用量 で試し見をやめる）',
    })
    await update($, isOpen, () => false)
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

    const choice = word === '' ? 'auto' : parse(word)

    if (choice === undefined) {
      return { text: '使い方: /shiki 5月（1月〜12月・auto・off・80%・使用量）' }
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
        </Box>
        <Box key="months" flexDirection="row" flexWrap="wrap" columnGap={1}>
          {MENU.filter(([choice]) => isTheme(choice)).map(pick)}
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
