# シーンB「魔法のお茶会とドレスアップ」

[ゲームを開く](dist/index.html) ・ [全景](shots/B3/party.png) ・ [乾杯](shots/B3/tea.png) ・ [鏡の前](shots/B3/dressup.png) ・ [着替え](shots/B3/change.png)

## 遊び方

- 部屋で眠る子をタップするか、なぞる。1体でも起きると、広い画面の手前に[星が浮かぶカップ](shots/B-room/back.png)が現れる。カップをタップすると目覚めた子がそのままお茶会に参加する。途中までできたお城も背景に残る。
- お茶会でポットをタップすると、ふわりと浮き上がった茶器から光が各席へ渡る。子どもが何もしなくても、最初のB入場から11秒を過ぎた最初の描画で乾杯が始まる。耳、鼻、手、呼吸、まばたき、湯気、衣装と光の粒はその後も動き続ける。
- 着飾る子か棚の服をタップすると鏡の前へ移る。棚では直前に選んだ子の色を選べる。近景でタップするとピンク、青、紫、ミントの順に色が変わる。顔や体をなぞると毛先に光が染み込む。別の子をタップして主役を交代できる。
- 鏡か鏡台のカップでお茶会に戻る。左下の月の本か左上の月付近で部屋に戻る。自分で選んだ服の色は次の乾杯でも残り、カップに届く光の色を決める。まだ色を決めていない子の服は乾杯のたびに変わる。Aと同様、状態は開いているページ内で保持し、再読み込みで初期化する。

## 統合と立体造形

[入力と進行](src/game.js) の `window.__toybox.goScene(name)` は `room`、`close`、`party`、`dressup` に対応する。`stroke(points)` は正規化座標またはCSSピクセルを受け取る。`state()` は既存の fps、errorCount、dust、awake、castle、scene に加え、guests（Bで表示する参加者数）、guest（選択中の子の番号）、served（乾杯回数）、clothes（うさぎ・くま・ぞうの順の色番号）を返す。dust はAから引き継いだ現在描画中の粒数で、場面や演出で増減する。

[お茶会と鏡台](src/party.js) を初回のB入場時に組み立てる。部屋、月、積み木の城、3体の骨組みと起毛メッシュはAと共用し、部屋に戻ると元の縮尺と姿勢に戻す。Aで目覚め始めた子の時計も継続する。0体の状態で検証フックから直接Bに入ると空席と試着用の服が見える。

磁器の内外と金縁、取っ手、花弁、菓子、卓布、ひだのあるドレスと縫い飾り、帽子、王冠、鏡枠をメッシュで造形。湯気とダストは立体の八面体をインスタンス描画する。毛束はAと同じ四面体で、触れた部位の座標から揺れと色を伝える。鏡は厚みのある楕円体のガラス面に、視点を鏡面対称に移したカメラの反射を毎フレーム計算する。反射は304×400で主役、粒子、対面の壁に限定。情景用のスプライト、ビルボード、画像の貼り絵は使わず、原画はビルド対象外。画面全体の三角形はAと同じHDR後処理に限る。

[描画処理](src/engine.js) は室内を撮ったPMREMを目の反射に使い、半精度HDR、ブルーム、深度に応じたぼけ、ACESFilmicToneMappingを継承する。Bの露光は広角寄りの0.951から近景寄りの1.01の間で補間する。

## 実測

Chromium 160、WebGL2、SwiftShader。最初の描画を除き、アニメーション更新直前から readPixels の同期完了までを測った。PNG変換と保存は除外。A初回の中央値3885.8 msが既存の判定上限。

| 測定 | 画素数 | 同期描画3回の時間（ms） | 中央値（ms） |
|---|---|---|---:|
| [A 再撮影](shots/B-room/measurements.json) | 1000×510 | 1423.5 / 1490.0 / 1475.9 | 1475.9 |
| [B お茶会](shots/B3/measurements.json) | 1000×510 | 2608.0 / 2879.1 / 2856.5 | 2856.5 |
| [B 着替え](shots/B3/measurements.json) | 690×860 | 3037.4 / 3211.5 / 3143.3 | 3143.3 |

すべて上限内。変更前の[A再計測](shots/B-baseline/measurements.json)は1315.5 ms。Bは今回のAより重い。ソフトウェア描画で実時間の操作には大きな遅延があり、他試験と並行した入力試験では単一フレームが6秒を超える場合もあった。iPad・実GPUでの速度や実指の操作は未検証。指定時刻撮影の fps は時刻の間隔に依存する。

## 画面批評

[調査資料](RESEARCH.md) ・ [3回の批評と修正](PDCA.md) ・ [進捗](PROGRESS.md)

批評専用サブエージェントがBの原画2枚とChromium実画面を比較。Aの基準に合わせ原画相当100点、MVP水準70点とした。第3回は光78、ダストと毛並み85、密度83、生命感84、立体造形77、AAA到達度75。残る差は布の透けと柔らかさ、裾の角、毛先のギザつき、くまの足元の影、卓や鏡台の小物の量。縦画面では奥の子が耳に隠れることがある。

## 光の焼き込み

[C++ツール](src/bake.cpp) はAの室内光と繊維ノイズに加え、Bの各配置を10 cm間隔の80×32×48地点に分け、各48方向、最大13ステップで遮蔽と一次反射を計算する。ビルド時の実測はお茶会55,389,037ステップで598.2 ms、鏡台58,268,775ステップで661.2 ms。合計983,040バイトのRGBA値を埋め込み、実行時は3Dテクスチャを補間する。

Aの室内光を固定し、B専用の焼き込みだけを切り替えた[比較撮影](shots/B-light/measurements.json)を実施。[全景の有効時](shots/B-light/party.png)と[無効時](shots/B-light/party-plain.png)で卓の領域の平均輝度は149.70と169.00。[近景の有効時](shots/B-light/dressup.png)と[無効時](shots/B-light/dressup-plain.png)で鏡台周辺は144.68と157.79。画面全体の絶対輝度差の平均は全景16.79、近景10.69（各255階調幅）。卓と鏡台周辺の陰影が深まった。端末で同じレイ計算を行った場合との時間比較は行っていない。

## ビルドと再現

Bash、g++、Python 3 で `./build.sh` を実行すると vendor の Three.js を含む単一HTMLを生成する。撮影には Node.js と Playwright Chromium、輝度比較には Pillow を使う。通常は `node scripts/shoot.mjs shots/replay` で全試験を実行できる。VMでは既存のローカルソケット用互換処理と単一プロセス起動を使い、ブラウザを試験ごとに起動し直した。複数試験を連続したシェルで実行した際に途中で終了した入力試験とB放置試験は個別に再実行した。

```sh
./build.sh
gcc -shared -fPIC scripts/localpair.c -o .cache/localpair.so -ldl
for mode in room party guests pointer light idle tea-idle
do
  node scripts/shoot.mjs "shots/replay-$mode" --vm "--$mode-only" || exit 1
done
python3 scripts/probes.py shots/replay-room
python3 scripts/probes.py shots/replay-light
```

- [Aで目覚める場面](shots/B-room/close.png) と [3体と完成した城](shots/B-room/castle.png) を撮影。Aの初期画面、接触、染色、起立、城の建設、焼き込み比較の検証を維持した。
- [人数の試験](shots/B-guests/measurements.json) は [空席](shots/B-guests/empty.png)、[ぞうだけ](shots/B-guests/one.png)、[ぞうとうさぎ](shots/B-guests/two.png)、[縦構図](shots/B-guests/party-portrait.png)、[2段の城に戻る場面](shots/B-guests/partial.png) を記録。[3体のお茶会](shots/B3/party.png) も含め、各人数で全景・近景の参加者数と目覚めた数が一致した。
- [入力試験](shots/B-pointer/measurements.json) はVMでcanvasにDOM PointerEventを送り、目覚め、招待、乾杯、棚での選択、[毛をなぞる操作](shots/B-pointer/brush.png)、鏡からの復帰、[部屋への帰還](shots/B-pointer/home.png)、[再入場](shots/B-pointer/revisit.png) を確認。帰還時の awake は3、castle は1、dust は960。再入場でも選んだ色を保持した。
- 放置試験ではブラウザの単調時計で経過時間を測り、フレームごとに描画完了を待った。[Aの60.201秒](shots/B-idle/measurements.json) は70フレームで20.784秒時点に1体の目覚めを検出。[Bの60.706秒](shots/B-tea-idle/measurements.json) は3体が起きた状態から57フレームで、入場11.511秒後に最初の乾杯を検出。[終了画面](shots/B-tea-idle/tea-idle60.png) では衣装3着の色が変わり、参加者3体、城の完成度1を保持した。
- 最終7分割のログですべて合格。JS例外、コンソールエラー、WebGLエラー、外部リクエストは0。再ビルド後の単一HTMLは7,186,977バイトで、撮影時と同じSHA-256 `a48db6ea471e6f74c78249db83e1b6c40d3a56321e9d5619f04759f7f113ea4b` を確認した。
