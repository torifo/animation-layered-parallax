# D·Sc · パララックス層スクロール（プロダクトページ版）

> 多層パララックスに**製品の 3D 微回転＋スペック注釈の指差し**を乗せた scrollytelling。実イラストではなく **UI 要素**（製品・注釈・CTA）を深度レイヤーで動かす製品紹介ページの実用形。デモは架空オーディオブランド『HARMONIC LAB / MARK I』。

**Live demo**: https://torifo.github.io/animation-layered-parallax/

![動きの見本](./preview.gif)

## 概要

| 項目 | 内容 |
|---|---|
| ジャンル | D · 3D・空間 |
| 用途 | Sc · スクロール連動 |
| 主な参考 | Apple AirPods Max, Bang & Olufsen, Three.js Journey |
| 依存 | なし（Pure HTML + CSS + Vanilla JS） |
| 推奨配置 | プロダクト紹介ページ、ブランドのオリジンストーリー、長尺記事 |


## スキルとして導入 / Install as a skill

このリポジトリは Claude Code / Codex CLI 共通の **`SKILL.md`**（オープン標準）を同梱しており、AI エージェントのスキルとして使えます。リポジトリ自体をスキルディレクトリへリンクするだけです。

This repo ships a cross-agent **`SKILL.md`** (open standard) usable by both Claude Code and Codex CLI. Just link the repo into the agent's skills directory.

```bash
# Claude Code
ln -s "$(pwd)" ~/.claude/skills/anim-layered-parallax
# Codex CLI
ln -s "$(pwd)" ~/.codex/skills/anim-layered-parallax
```

エージェントを再起動すると `description` に基づき自動でマッチします（スキル名: `anim-layered-parallax`）。
Restart the agent; it is matched automatically by the skill's `description` (skill name: `anim-layered-parallax`).

## 仕組み（位置ベース・汎用 transform）

1. 背の高い `.parallax[data-parallax]`（既定 `--pa-section: 420vh`）の中で `.pa-stage` が `position:sticky`。固定するのは JS が `.is-live` を付けている間だけで、付かないときは注釈がそろった 1 画面の図になる
2. JS が進捗 `p = (scrollY − 固定が始まる位置) / (節の高さ − ステージの高さ)` を 0..1 で算出する。位置を読むのは、大きさが変わったときだけ（`ResizeObserver`）
3. カーソルか指で横になぞった量 `d`（−1..1）を、Pointer Events で受け取る。離すと、ばねで 0 に戻る
4. **任意要素**に `data-speed` / `data-rotate-y` / `data-rotate-x` / `data-scale` を付けると、JS が 1 本の `transform` にまとめる。`c` は `p − 範囲の真ん中`（`data-from/to` が無ければ `p − 0.5`）で、どの層も範囲の真ん中で CSS に書いた位置・向きになる：
   - `translate3d(d × speed × --pa-range × 0.3, −c × speed × --pa-range, 0)`
   - `rotateY((c + d × 0.8) × value deg)`
   - `rotateX(c × value deg)`
   - `scale(1 + c × value)`
5. `[data-from][data-to]` の注釈は、範囲の中で `.is-on`（明るくなり、線と点が製品を指す）。一度現れたら `.is-seen` が付き、過ぎても薄く残る
6. `[data-pct]` が進捗テキスト、`[data-progress]` が進捗バー（`--p` 0..1）を更新

描くのは、スクロールしたとき・なぞっているとき・戻りきるまでだけ。画面の外では止まる（`IntersectionObserver`）。

> 同 B 流体の B·Sc（ウェーブパララックス）は**速度ベース**、こちらは**位置ベース**。止めれば動きも止まり、巻き戻せば逆再生する（一度現れた注釈の値だけは残る）。

## デモ構成

| レイヤー | 役割 |
|---|---|
| `.pa-bg` | 静的グラデ |
| `.pa-spot` | 奥：スポットライト（speed −.2。製品と逆へ動き、裏を通り抜ける） |
| `.pa-product-wrap` | 中：製品のラッパー（speed .12、緩やかに上昇） |
| `.pa-product` | 製品本体（rotateX −6 / scale .06） |
| `.prod-face` | 製品の表に付いた網と灯り（rotateY 56）。円筒は回しても輪郭が変わらないので、ここだけを回す |
| `.pa-annot × 4` | 手前：スペック注釈（speed .26）。線と点が製品の右端の `--at` の高さを指す |
| `.pa-progress` / `[data-pct]` | 進捗バー / テキスト |

幅 1080px 以上かつ高さ 640px 以上では注釈を製品の右に並べ、それ以外では製品の下に 2 列で並べる。製品の大きさは空いた高さから決まるので、注釈や上下の帯に重ならない。

## 組み込み手順

### 1. 2 ファイルをコピー

`style.css` の `COMPONENT` から `END COMPONENT` までと、`script.js` を移植先へ。外部依存ゼロ。

### 2. マークアップ

```html
<section class="parallax" data-parallax aria-label="製品の仕様">
  <div class="pa-stage">
    <!-- 奥：任意の深度レイヤー（負の値で逆向き） -->
    <div class="pa-spot" data-speed="-.2"></div>

    <div class="pa-topbar"><span class="pa-brand">BRAND</span><span>MODEL</span></div>

    <!-- 中：主役。表の部品だけを回すときは .prod-face に、箱形なら .pa-product に data-rotate-y -->
    <div class="pa-product-wrap" data-speed=".12">
      <div class="pa-product" data-rotate-x="-6" data-scale=".06" role="img" aria-label="製品の姿">
        …
        <div class="prod-face" data-rotate-y="56">…</div>
      </div>
    </div>

    <!-- 手前：章ごとの注釈。--at は指す高さ（製品の上端が 0、下端が 1） -->
    <ul class="pa-annots" role="list">
      <li class="pa-annot" data-speed=".26" data-from="-.04" data-to=".25" style="--at:.18">
        <span class="ann-tag">01 — DRIVER</span>
        <strong class="ann-val">50<small>mm</small></strong>
        <p class="ann-note">説明の 1 文。</p>
      </li>
      <li class="pa-annot" data-speed=".26" data-from=".25" data-to=".5" style="--at:.41">…</li>
    </ul>

    <!-- 任意：進捗 UI -->
    <div class="pa-bottombar"><span>TAGLINE</span><span class="pa-counter" data-pct aria-hidden="true">0%</span></div>
    <div class="pa-progress" data-progress aria-hidden="true"><span></span></div>
  </div>
</section>
<script src="./script.js"></script>
```

- `data-speed`：奥は負か小さく、手前ほど大きく。層どうしの差が奥行きになる
- `data-rotate-y/x`：進捗 0→1 で動く角度の合計。製品ごと回すなら 10〜30 度、表の部品だけなら 60 度くらいまで
- `data-scale`：進捗 0→1 で足す大きさ。`.06` くらいで「少し迫ってくる」
- `data-from/to`：進捗範囲。0 より小さいと固定される前から、1 より大きいと固定が終わったあとまで続く

## CSS 変数

| 変数 | 役割 | デフォルト |
|---|---|---|
| `--pa-section` | セクション全体の高さ（=スクロール量） | `420vh` |
| `--pa-range` | 層が動く幅の基準。要素ごとに上書きできる | `48vh` |
| `--pa-top` | 上に固定したヘッダーの高さ | `var(--site-header-h, 0px)` |
| `--pa-bar` | 上下の帯の高さ | `2.6rem` |
| `--pa-zone` | 製品の下に取る、注釈の高さ（横に並ぶ広い画面では 0） | `14rem` |
| `--pa-fit` | 残った高さに対する、製品の高さ | `.74`（広い画面では `.7`） |
| `--hi` | 点の色 | `#ff2d55` |

## アクセシビリティ

- `prefers-reduced-motion: reduce` のとき、JS が動かないとき、高さ 496px（31em）未満の画面（横向きのスマホなど）では固定せず、注釈と線がすべてそろった 1 枚の図を出す
- 指での縦のスクロールと拡大はそのまま使える（`touch-action: pan-y pinch-zoom`）。横になぞる動きは飾りで、なぞらなくても情報は欠けない
- 注釈は一覧（`ul`）、製品は `role="img"` と `aria-label` で読み上げる

## 制約 / 既知の挙動

- スクロール位置に張り付くため逆再生する（仕様）
- 祖先に `overflow: hidden` があると `position: sticky` が効かず、固定されない
- `.pa-product`・`.prod-face` に `filter`・`opacity`・`overflow` を付けると、`preserve-3d` がつぶれて奥行きが消える。影は別の要素で描く
- レイヤー数が増えると DOM コスト増。6 層程度を目安
- 注釈は 4 個（2 列 2 段）、値は 11 文字、説明は 17 文字までを想定。増やすときは `--pa-zone` を広げる

## ライセンス

[MIT](LICENSE) © 2026 torifo

ANIMATION DESIGN STUDY の一部として公開（コピペ自由）。

---

## 変更履歴

### v0.5 — 2026-12-24 · 指でも触れるようにし、注釈を製品に重ねない

- カーソルか指で横になぞると、層が `data-speed` に合わせてずれ、製品が向きを変える。初めて画面に入ったときに 1 回だけ揺れて見せる
- スマホで製品に重なっていた注釈を、製品の下の 2 列へ。製品の右端の点と番号が、いま説明している高さを指す
- 注釈は過ぎても薄く残り、最後に 4 つそろう。札は最初から見えている
- 線と点が製品の右端から離れる／中へ入り込むのを直した（製品と同じ値から位置を計算）
- 製品に `filter` が付いていて `preserve-3d` が効いていなかったのを直し、円筒の輪郭は固定して表の網と灯りだけを回す
- 光・製品・注釈の速さを −.2 / .12 / .26 に分け、奥行きが見えるようにした
- 高さの低い窓で製品が上下の帯に重なるのを直した。`100vh` を `100svh` に
- 動きを減らす設定と JS なしでは、固定せずに完成した図を出す
- `--pa-section` などを COMPONENT の中へ移し、部品だけをコピーしても動くようにした

### v0.4 — 2026-05-29 · 立体感補強と見切れ修正

**製品の円柱表現**
- 本体グラデを縦のみ → **横方向の円柱シェード**（端 `#050507` → 中央 `#3c3c44` → 端）に置き換え。「中央が明るく端が暗い」円柱の核心を実装
- 上に天光（明）・下に地暗（暗）を重ね、二方向のライティングで曲面を強調
- 縫い目（接合線）を上下 2 本（白の薄い水平グラデ）

**キャップのお椀化を解除**
- キャップ内側下端の暗いグラデを削除（凹んだ皿に見えていた原因）
- 上のスペキュラ + 緩い球面シェードに作り直し、上端にメタリックなふち（`inset 0 2px 0 rgba(255,255,255,.55)`）

**メッシュを「筒に巻く」**
- 上下フェードのみ → **楕円 radial マスク**で左右端もフェード。ドット模様が円柱に巻きついて見える

**ライティング**
- specular shine をワイドな左サイドハイライト → 中央やや左の縦長ソフト specular（blur 7px）
- rim を青みがかった控えめなトーンに調整、位置と幅を微調整

**3D 構造**
- `.pa-product` に `transform-style: preserve-3d` を付与
- cap +8px / shine +5px / led +7px / rim +2px の `translateZ` で本物の前後関係を作り、回転時に視差で動く
- 製品全体に `drop-shadow(0 60px 50px …)` の深い落ち影

**見切れ修正**
- サイトヘッダー（`LAYERED PARALLAX` 行、`position:sticky`）がステージ天板に被っていた問題：
  - ステージの `top` を `0` → `var(--site-header-h, 56px)` に
  - ステージ `height` を `100vh` → `calc(100vh - var(--site-header-h))` に
- `.pa-product-wrap` に `padding:64px clamp(1rem,4vw,3rem)` を入れて topbar/bottombar 領域を常時確保
- 製品サイズ `clamp(200px,28vw,320px)` → `clamp(180px,24vw,270px)`、`aspect-ratio .56` → `.58`
- 製品ラッパーの `data-speed` を `0.34` → `0.12`（スクロールでの上方移動を抑え、進行中盤でキャップが topbar に隠れない）

### v0.3 — 2026-05-29 · Apple/B&O 系プロダクトページにリファイン

- マゼンタ/青のブロブ系カラフル背景を排除し、ほぼ真っ黒のステージ（`#0c0c0e → #060608`）に
- ステージ上下にヘアライン区切り＋小モノ文字（`HARMONIC LAB · MARK I` / `Designed in Tokyo. Acoustic at home.`）
- 注釈：背景パネル廃止 → 完全透明＋ヘアラインで製品を指す UI に。出現時に `scaleX` で線が右→左に伸び、最後にマゼンタの 7px ドットが灯る
- intro/after のタイポを Apple 級に大型化（H1 `clamp(4rem, 16vw, 10.5rem)`、`letter-spacing -.04em`）
- CTA は色反転ホバーのみの抑制設計
- 進捗バーを 3px → 1px のヘアラインに

### v0.2 — 2026-05-29 · 実用文脈の差し替え（mountains → product page）

- 山のイラスト（mountains scrollytelling）を廃し、架空オーディオブランド **HARMONIC LAB / MARK I** の product page に転換
- 中央に CSS で組んだ円柱スピーカー、スクロールで 3D 微回転＋わずかなスケール
- スペック注釈 × 4（DRIVER 50mm / WEIGHT 320g / BATTERY 18h / MATERIAL Recycled Al）が章ごとに出現し、製品を線で指す
- JS を `data-speed` 専用 → `data-speed` / `data-rotate-y` / `data-rotate-x` / `data-scale` を読み 1 本の transform に集約する汎用版へ拡張
- 一段下に `Pre-order · Spec Sheet` の CTA を配置

### v0.1 — 2026-05-29 · 初版（layered mountain parallax）

- 空 / 遠山 / 中景 / 霧 / 近景 / 草の 6 層を異速度で動かす scrollytelling
- 3 章のキャプション（`data-from / data-to`）と進捗バー
- 架空フィールドノート『北アルプス、霧の朝』として実装（後に v0.2 で製品ページに差し替え）
