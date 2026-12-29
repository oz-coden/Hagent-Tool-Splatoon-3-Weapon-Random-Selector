# Hagent Tool · Splatoon 3 Weapon Random Selector

『スプラトゥーン3』のブキを1つ抽選する Node.js 用のライブラリです。Ver. 12.0.1の対戦用ブキのうち、レプリカを除く全160種を収録しています。通常モードでは全160種から、カテゴリ指定時は対象カテゴリから等確率で選びます。抽選にモデル、Discord 接続、API キーは不要です。

## セットアップ

Node.js 24.24 以降の 24 系または 26.15 以降の 26 系を使用します。リポジトリのルートで実行します。

```sh
npm ci --ignore-scripts
npm test
npm pack
```

別のプロジェクトで使用する場合は生成した tgz と互換性のある `@hagent/core` をインストールします。

## 使用例

```js
import { invokeTool } from "@hagent/core";
import {
  drawWeapon, formatWeapon, weaponModes, weaponSelector
} from "hagent-tool-splatoon-3-weapon-random-selector";

console.log(formatWeapon(drawWeapon()));
console.log(weaponModes);
const tool = weaponSelector();
const result = await invokeTool(tool, { mode: "roller_mode" });
console.log(result.weapon, result.mode, result.label);
```

Agent には `tools: [weaponSelector()]` を渡します。Tool 名は `draw_splatoon_weapon` です。結果は weapon、mode、label の3項目です。mode の省略と normal_mode は同じ扱いで、label は null です。無効なモードは入力エラーになります。抽選結果のキャッシュは無効です。同じブキが連続して選ばれることがあります。

## 収録モード

| mode | 対象 |
| --- | --- |
| normal_mode | 全種 |
| shooter_mode | シューター |
| roller_mode | ローラー |
| charger_mode | チャージャー |
| bucket_mode | バケツ |
| spiner_mode | スピナー |
| dualies_mode | マニューバー |
| shelter_mode | シェルター |
| blaster_mode | ブラスター |
| brush_mode | フデ |
| bow_mode | 弓 |
| wiper_mode | ワイパー |

## Discord への接続

[接続例](examples/discord.js) は `@hagent/interface-discord` の toolCommand を使います。ホストが definition をスラッシュコマンドとして登録し、`commands: { wrs: wrs(allow) }` を設定します。allow は Interaction を受け取り、現在の実行権限を判定する関数です。コマンドを直接実行する場合もホストが利用者とチャンネルを確認してください。ライブラリ単体ではコマンド登録やログインを行いません。

## データとライセンス

ブキ一覧とカテゴリは [oz-coden の公開データ](https://github.com/oz-coden/discord-related-tools/blob/0fe0cf03d7a417ca0c2bd5a13b24602f0f35241a/tools/splatoon-3-weapon-selector/splatoon3weapon.js) を使用しています。収録内容はこの版に基づき、ゲームの更新には自動追従しません。更新時は src/catalog.ts、モード表、テストの件数を合わせて確認してください。既存の識別子 spiner_mode は互換性のため維持しています。

[MIT License](LICENSE) · Copyright (c) 2026 oz-coden
