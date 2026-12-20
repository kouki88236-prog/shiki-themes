# shiki-themes（四季の背景）

Claude アプリの背景を、1月から12月までの景色に切り替える mod です。今の月の景色が自動で選ばれ、5時間枠の使用率に合わせて景色が6段階に変わります。使い切ったとき（100%）だけの派手な景色もあります。

A Claude app mod that paints a seasonal backdrop for each month of the year. The scene follows the current month, changes in six steps as your five-hour usage grows, and shows a special finale at 100%. The usage percentage is drawn on the right side of the backdrop. A small pixel-art buddy for the month also sits beside the prompt box (desktop Code tab).

## できること

- **12か月の景色**：1月 雪景色、2月 梅と節分、3月 菜の花、4月 桜、5月 新緑と鯉のぼり、6月 紫陽花と雨、7月 七夕、8月 花火と海、9月 お月見、10月 稲穂、11月 紅葉、12月 街の灯り。
- **昼と夜**：ライト表示では昼、ダーク表示では夜の景色と配色になります。
- **使用量で変わる**：5時間枠の使用率が 25・50・80・95・100% を越えるたびに景色が進みます。使用率は背景の右側に数字で描かれます（スマホでは入力欄の上のボタンに添えます）。
- **選べるボタン**：入力欄の上のボタンから、1月〜12月・自動・なしを選べます。選んだものは覚えておきます。
- **季節の相棒**：入力欄の右横の空きに、月ごとのドット絵のキャラ（1月 だるま、2月 うぐいす、3月 蝶、4月 だんご、5月 こいのぼり、6月 かたつむり、7月 星の子、8月 金魚、9月 月見うさぎ、10月 赤とんぼ、11月 どんぐり、12月 雪だるま）がいます。使用率が 80% を越えると汗をかき、95% で目を閉じ、100% できらきらします。作業中だけ上下に揺れます。デスクトップの Code タブだけで、入力欄の上のボタンの「相棒」か `/shiki 相棒` で出し入れできます。

## コマンド

| 入力 | はたらき |
| --- | --- |
| `/shiki 5月`（`m5`、`春` なども可） | その月の景色に固定する |
| `/shiki auto` | 今の月に合わせる（既定） |
| `/shiki off` | 背景を外す |
| `/shiki 80%` | その使用率の景色を試しに見る |
| `/shiki 使用量` | 試し見をやめて、実際の使用率に戻す |
| `/shiki 相棒` | 入力欄の右横の相棒を出す・隠す（切り替え） |

## 入れ方

ターミナルの Claude Code で：

```
/plugin install shiki-themes --marketplace kouki88236-prog/shiki-themes
```

`Add marketplace?` には `y`、入れる範囲は user を選びます。シェルからなら：

```
claude plugin install shiki-themes --marketplace kouki88236-prog/shiki-themes
```

デスクトップアプリでは、入力欄の横の + → Plugins → Add marketplace に `kouki88236-prog/shiki-themes` を入れ、Add plugin から入れます。

## 注意

- 設定は要りません。入れると次に開いたセッションから背景が出ます。
- 背景テーマを出す mod はひとつしか効きません。ほかの背景 mod と一緒に入れると、あとから読み込まれたほうが勝ちます。
- 景色の明滅は5秒以上かけてゆっくり変わり、点滅はしません。

## ライセンス

MIT
