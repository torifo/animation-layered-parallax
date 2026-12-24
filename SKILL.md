---
name: anim-layered-parallax
description: "3d / spatial scroll-linked animation (pure HTML/CSS/JS, no deps). Use when you need a scroll-linked effect with a 3D / spatial feel — e.g. プロダクト紹介ページ、ブランドのオリジンストーリー、長尺記事. 多層パララックスに**製品の 3D 微回転＋スペック注釈の指差し**を乗せた scrollytelling。実イラストではなく **UI 要素**（製品・注釈・CTA）を深度レイヤーで動かす製品紹介ページの実用形。デモは架空オーディオブランド『HARMONIC LAB / MARK I』。"
---

# anim-layered-parallax (D·Sc · パララックス層スクロール（プロダクトページ版）)

Pure HTML + CSS + vanilla JS, **zero dependencies**. 多層パララックスに**製品の 3D 微回転＋スペック注釈の指差し**を乗せた scrollytelling。実イラストではなく **UI 要素**（製品・注釈・CTA）を深度レイヤーで動かす製品紹介ページの実用形。デモは架空オーディオブランド『HARMONIC LAB / MARK I』。

## When to use / 使いどころ
- **EN:** a *scroll-linked* effect with a *3D / spatial* feel.
- **JP:** 3D・空間 × スクロール連動。推奨配置: プロダクト紹介ページ、ブランドのオリジンストーリー、長尺記事

## Bundled assets / 同梱アセット
This skill folder is the reference implementation — copy from these files:
- `index.html` — full working demo (open to preview)
- `style.css` — component styles
- `script.js` — the self-contained logic
- `README.md` — full human-facing doc (JP): mechanism, accessibility, constraints

## How to apply / 組み込み手順
Copy the block from `COMPONENT` to `END COMPONENT` in `style.css` and the whole `script.js` (no build step), then follow the markup/parameters below.

### 1. 2 ファイルをコピー

`style.css` の `COMPONENT` から `END COMPONENT` までと、`script.js` を移植先へ。外部依存ゼロ。上に固定したヘッダーがある頁では、その高さを `--pa-top` に入れる。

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

- `data-speed`：奥は負か小さく、手前ほど大きく。横になぞったときのずれも同じ値で決まる
- `data-rotate-y/x`：進捗 0→1 で動く角度の合計。製品ごと回すなら 10〜30 度、表の部品だけなら 60 度くらいまで
- `data-scale`：進捗 0→1 で足す大きさ。`.06` くらいで「少し迫ってくる」
- `data-from/to`：進捗範囲。範囲の中で `.is-on`、一度現れたら `.is-seen` が残る。0 より小さいと固定される前から、1 より大きいと固定が終わったあとまで続く
- どの層も、範囲の真ん中（`data-from/to` が無ければ全体の真ん中）で、CSS に書いた位置・向きになる

## Customize / カスタマイズ
### CSS 変数
| 変数 | 役割 | デフォルト |
|---|---|---|
| `--pa-section` | セクション全体の高さ（=スクロール量） | `420vh` |
| `--pa-range` | 層が動く幅の基準。要素ごとに上書きできる | `48vh` |
| `--pa-top` | 上に固定したヘッダーの高さ | `var(--site-header-h, 0px)` |
| `--pa-bar` | 上下の帯の高さ | `2.6rem` |
| `--pa-zone` | 製品の下に取る、注釈の高さ（横に並ぶ広い画面では 0） | `14rem` |
| `--pa-fit` | 残った高さに対する、製品の高さ | `.74`（広い画面では `.7`） |
| `--hi` | 点の色 | `#ff2d55` |

## 流用するときの決まり / Rules when reusing
- **製品を 1 つだけ見せる頁に / One hero object, once per page** — 製品や道具を 1 つ、ゆっくり見せる頁に 1 か所だけ置く。一覧・入力・急いで済ませたい頁には使わない。 / Use it once, for a single object shown slowly; not for lists, forms or quick tasks.
- **注釈は 4 個まで / Up to four callouts** — 値は 11 文字、説明は 17 文字まで。文節の切れ目に `<wbr>` を入れる。超えるときは `--pa-zone` を広げ、幅 320px で上下の帯に当たらないかを見る。 / Keep values within 11 characters and notes within 17, mark phrase breaks with `<wbr>`, and widen `--pa-zone` if you need more.
- **指では横だけを受け取る / Touch: horizontal only** — 縦のスクロールと拡大は止めない（`touch-action: pan-y pinch-zoom`）。横になぞると層がずれて製品が向きを変え、離すと戻る。なぞらないと読めない情報を作らない。 / Vertical scroll and pinch stay native; a sideways drag shifts the layers and turns the product, then springs back. Never hide information behind the drag.
- **止まった姿を先に作る / Still figure first** — CSS の初期値は、注釈と線がそろった 1 枚の図。隠す・ずらす指定は必ず `.is-live` の下に書く。動きを減らす設定・JS なし・低い画面では、その図がそのまま出る。 / The default CSS is the finished figure; put anything that hides or offsets under `.is-live`, so reduced motion, no-JS and short screens get the complete figure.
- **流したときだけ描く / Draw only on change** — 動かすのは `transform` と `opacity` だけ、層は 6 枚まで。位置を読むのは `measure()` の中だけにし、回り続ける `requestAnimationFrame` を足さない。 / Animate only `transform` and `opacity`, keep to six layers, read layout only in `measure()`, and never add a free-running loop.
- **やってはいけないこと / Don't** — 注釈を製品の絵に重ねない。層の速さをそろえない。`.pa-product` と `.prod-face` に `filter`・`opacity`・`overflow` を付けない（奥行きがつぶれる）。祖先に `overflow: hidden` を置かない（固定が効かない）。 / Don't lay text over the product, don't give layers the same speed, don't put `filter`, `opacity` or `overflow` on the 3D elements, and don't wrap it in an ancestor with `overflow: hidden`.

---
> Full mechanism, accessibility and known constraints: see **`README.md`** / 詳細・機構・アクセシビリティは README.md 参照。
