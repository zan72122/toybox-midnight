# シーンC　空飛ぶ絨毯と星空ガーデン

[単一HTML](dist/index.html) ｜ [出発](shots/C3/book.png) ｜ [飛び出す瞬間](shots/C3/flight.png) ｜ [星空ガーデン全景](shots/C3/sky.png) ｜ [絨毯の近景](shots/C3-carpet/carpet.png)

## 遊び方

部屋でぬいぐるみをなぞり、手前に浮かぶカップをタップしてお茶会へ。乾杯や着替えの後、右下の小さな絨毯の星をタップすると、起きた子だけが今の衣装のまま乗り込む。衣装を選んでいない子もお茶会での服を着る。

- 見開きの絵本をタップすると、ペガサスが庭へ向かって飛び出す。そのまま見ていても4.2秒後から飛び出し、9秒以降に最初の花が咲く。
- 絨毯か乗客に触れると近景になる。乗客からドラッグすると絨毯が指に合わせて動き、指を離すとゆっくり戻る。毛に触れた位置に虹色の光が降りる。[毛先の光](shots/C3-carpet/wind.png) と [頬の色](shots/C3-carpet/carpet-wide.png) で経過を確認できる。
- 馬、庭、上空の星をタップすると、乗客の衣装の色を順番に使って花が咲く。庭の色が変わり、絨毯の縁に直近3輪を残す。3輪目からペガサスがくるりと回る。戻って着替えると次に咲く色が変わる。
- 近景では絨毯の手前の空白をタップして全景へ。ペガサスが出た後に絵本をタップするとお茶会へ戻る。左下の青い本から部屋に戻れる。

## 統合と造形

[ゲーム制御](src/game.js) の `window.__toybox.goScene` に `sky` と `carpet` を追加。既存の `state()` に乗客の個体番号と衣装番号の組 `riders`、絵本が発動済みかを表す `pegasus`、開花順の衣装番号 `flowers` を追加した。保存範囲はA・Bと同じページ内の往復。再読込すると初期状態になる。ダストは画面で描画している粒数で、各場面の演出に伴って増減する。

[飛行とペガサス](src/flight.js) はA・Bの3体、関節、衣装、リボン、四面体の毛束を共用する。乗客を別に生成せず、各自の足元の波の高さを求めて姿勢と影を合わせる。ラグは厚みを持つ分割メッシュで、丸い外形が開きながら色づく。表裏と側面、縁取り、星、両端の房を同じ変位関数で曲げる。布地の染め分けと織り目は変形前の局所座標から計算する。子馬は太さの変わる曲面で胴から首、鼻先、たてがみなどを造形し、左右の翼と四肢、頭、尾を独立に動かした。

[庭と窓](src/garden.js) は岩柱、植栽、花弁、塔、橋、流水、月、雲、窓枠、ひだ、紙束、絵本の小さな城を立体で構成。星と魔法の粒はAの八面体と星形のインスタンスを使う。参照原画や外部画像の貼り込み、スプライト、ビルボードは使わない。全面三角形は既存のHDR後処理専用。静止物はまとまりごとに結合し、遠景の島は形状を共用する。

[描画処理](src/engine.js) は半精度HDR、深度に応じたぼけ、発光のブルームとACESを継承した。露光は全景1.03、近景1.09。C初入場時にシーンをキューブカメラで撮ってPMREMを作り、乗客の目の反射に使用。退出時に室内の環境マップへ戻す。

## 描画時間

Chromium 160.0.8195.19、WebGL2、SwiftShader。最初の描画を除き、更新から readPixels による同期完了までを測定。PNG符号化、保存、ブラウザ操作の通信時間は含めない。判定は既存スクリプトの上限3885.8 msを維持した。

| 場面とログ | 画素数 | 同期描画3回（ms） | 中央値（ms） |
|---|---|---|---:|
| [A 部屋](shots/C3-room/measurements.json) | 1000×510 | 1167.5 / 1372.3 / 1313.8 | 1313.8 |
| [B お茶会](shots/C3-party/measurements.json) | 1000×510 | 2802.9 / 3254.9 / 2928.5 | 2928.5 |
| [B 着替え](shots/C3-party/measurements.json) | 690×860 | 3790.6 / 4278.0 / 3266.0 | 3790.6 |
| [C 星空](shots/C3/measurements.json) | 1000×510 | 2464.6 / 2678.9 / 2128.0 | 2464.6 |
| [C 絨毯](shots/C3-carpet/measurements.json) | 900×675 | 2559.4 / 2447.5 / 2644.6 | 2559.4 |

すべての中央値が上限内。Cで初めて絵本を描いたフレームはモデルとPMREMの生成を含め4468.3 ms。ソフトウェア描画では操作の遅れが大きい。負荷が続くと既存の自動解像度調整が作動する。指定時刻での撮影ログのfpsは時刻間隔に依存する。iPadや実GPUでの速度、実指での操作は未検証。

[変更前の部屋](shots/C-baseline/measurements.json) の中央値は1315.1 ms。変更前後の [初期画面](shots/C3-room/wide.png)、[目覚めの近景](shots/C3-room/close.png)、[全員と城](shots/C3-room/castle.png) の各PNGはそれぞれSHA-256が一致した。

## 画面批評

[制作前の調査](RESEARCH.md) と [3回のPDCA](PDCA.md) を記録。各回とも実装担当とは別の批評専用セッションが、2枚の原画と実撮影を見て評価した。最終は光78、ダストと毛並み80、密度82、生命感85、立体造形79、AAA到達度76。狙いが伝わり主要な破綻が遊びを妨げないMVPを70、原画相当を100とした。残る差はランタンの照り返し、毛の密度、羽先と房の柔らかさ、脚の付け根の段差、雲と遠景の島の反復。縦長では窓枠の端が見え、近景では翼や尾がぞうの耳に重なることがある。

## 操作と状態の検証

- [人数別の撮影](shots/C3-riders/measurements.json) では [0体](shots/C3-riders/empty-sky.png)、着替えた [ぞうだけ](shots/C3-riders/solo-near.png)、[うさぎとぞう](shots/C3-riders/pair.png) を確認。3体は全景と近景の計測で検証した。各乗客の個体番号と実際に着せた衣装番号を照合した。[縦の全景](shots/C3-riders/sky-portrait.png) と [縦の近景](shots/C3-riders/carpet-portrait.png) で、空の欠けとピントの修正も確認した。
- [ポインター試験](shots/C3-pointer/measurements.json) はcanvasへDOM PointerEventを送り、室内の目覚めから、[乾杯](shots/C3-pointer/pour.png)、[着替え](shots/C3-pointer/brush.png)、室内往復、[右下の星で出発](shots/C3-pointer/launch.png)、[絵本から登場](shots/C3-pointer/escape.png)、[ドラッグ](shots/C3-pointer/steer.png)、[3輪と旋回](shots/C3-pointer/turn.png)、[お茶会に着地](shots/C3-pointer/land.png)、[再出発](shots/C3-pointer/fly-again.png) まで通した。搭乗時と再訪時に3体、城の完成度1、乾杯1回、衣装番号1・2・3が一致し、開花順も1・2・3のまま残った。
- [部屋に戻った画面](shots/C3-carpet/after-sky.png) で毛に触れてから7.15秒後のダストが通常の960粒に戻った。[再び着席した3体](shots/C3-carpet/reunion.png) に色が残り、[庭への再訪](shots/C3-carpet/garden.png) では開花履歴2件も残った。

## C++ の焼き込みと比較

[ビルド用C++](src/bake.cpp) に島の芝地、建物、塔と植栽を近似する専用の格子を追加。10 cm間隔、80×32×48地点から48方向、最大13ステップの探索で遮蔽と一次反射を求めた。最終撮影用ビルドの島は55,933,339ステップ、707.5 ms。追加のRGBAデータ491,520バイトを埋め込み、実行時は島の局所座標と法線で3Dテクスチャを補間する。異なる形の島にも同じ格子を共用しており、個々の花や動く翼の遮蔽までは焼いていない。

[同じ時刻・視点でCの格子だけを切り替えた試験](shots/C3-garden-light/measurements.json) を行った。数値は255階調の輝度。[全景の有効時](shots/C3-garden-light/sky.png) と [無効時](shots/C3-garden-light/sky-plain.png) の城周辺で平均102.11と107.05、平均絶対差5.10。[近景の有効時](shots/C3-garden-light/carpet.png) と [無効時](shots/C3-garden-light/carpet-plain.png) の城周辺で平均116.75と121.17、平均絶対差4.47。島の陰影が深まり、画面全体の平均絶対差は順に1.24と1.05に収まった。ブラウザで同じ光線探索を実行する場合の速度差は未測定。

Aの焼き込み比較、[Bの焼き込み比較](shots/C3-light/measurements.json) と [人数別の往復](shots/C3-guests/measurements.json) も再実行した。焼き込み有無の画面全体の平均絶対差は部屋7.62、お茶会15.70、鏡台10.69。

## 再現手順

ビルドにはBash、g++、Python 3と同梱のThree.jsを使う。生成後のゲームは単一ファイルで動く。撮影はNode.js、Playwright Chromium、輝度比較はPillowを使用。通常環境では `node scripts/shoot.mjs shots/replay` で全試験を実行できる。今回のVMでは既存のローカルソケット互換処理を使った。連続撮影が途中で終了したため、最終検証では全景と近景を含む各区分ごとにブラウザを起動し直した。

```sh
./build.sh
gcc -shared -fPIC scripts/localpair.c -o .cache/localpair.so -ldl
for mode in room party guests pointer light flight carpet riders garden-light idle tea-idle sky-idle
do
  node scripts/shoot.mjs "shots/replay-$mode" --vm "--$mode-only" || exit 1
done
for mode in room light garden-light
do
  python3 scripts/probes.py "shots/replay-$mode" || exit 1
done
```

再ビルド後も7,872,758バイト、SHA-256は撮影時と同じ `2446b8e994c1a91d8443d246844c331fabca969a800b28e769a4b629d6c28790`。

## 実時計での無操作試験

ブラウザの単調時計で各回60秒以上を測り、毎フレーム描画の終了を待った。初期ビューポートは680×347。B・Cは事前に3体を目覚めさせ、各場面に入ってからは触れずに計測した。

| 場面 | 経過秒 | 描画回数 | 初めて変化を確認した時刻 | 終了画面 |
|---|---:|---:|---|---|
| [A](shots/C3-idle/measurements.json) | 60.135 | 126 | 17.215秒で1体が目覚める | [部屋](shots/C3-idle/idle60.png) |
| [B](shots/C3-tea-idle/measurements.json) | 60.473 | 65 | 11.677秒で乾杯、3着の色が変わる | [お茶会](shots/C3-tea-idle/tea-idle60.png) |
| [C](shots/C3-sky-idle/measurements.json) | 60.377 | 53 | 10.184秒までに馬が飛び出し最初の花が咲く | [星空](shots/C3-sky-idle/sky-idle60.png) |

最終撮影は全12区分で合格。122件の記録と82枚の実画面を確認し、JavaScript例外、コンソールエラー、WebGLエラー、外部リクエストはいずれも0。Aの変更前と再撮影の9枚はすべてバイト単位で一致した。
