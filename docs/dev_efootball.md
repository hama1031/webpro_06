# 開発者向け仕様書：イーフト最強選手ランキングシステム

## 概要
eFootball の選手について，ポジションごとに自分が考える最強選手ランキングを表示する．
選手名をクリックすると総合値や選んだ理由を表示する．選手の追加・編集・削除ができる．プログラムは `app9.js`．

## 3つのシステムで共通の方針（統一した操作）

3つのシステムは，京葉線システム（keiyo2）と同じ形でリソース名とページ遷移をそろえている．
`○○` には各システムのリソース名（`premier` / `spiderman` / `efootball`）が入る．

| 機能 | メソッド | リソース名 | 処理のあとに表示する内容 |
|---|---|---|---|
| 一覧 | GET | /○○ | 一覧ページ |
| 新規登録フォーム | GET | /○○/create | 新規登録フォームへリダイレクト |
| 詳細表示 | GET | /○○/:number | 詳細ページ |
| 新規登録処理 | POST | /○○ | 一覧へリダイレクト |
| 編集フォーム | GET | /○○/edit/:number | 編集フォーム |
| 更新処理 | POST | /○○/update/:number | 一覧へリダイレクト |
| 削除処理 | GET | /○○/delete/:number | 一覧へリダイレクト |

- `:number` はデータを入れた配列の番号（0から始まる）．
- 新規登録時の `id` は「今あるデータの最大の id + 1」とする．授業の keiyo2 では `length + 1` だったが，それだと削除したあとに追加すると id が重複するため変えた．
- `:number` が配列の範囲外や数字でないときは，404 と「データが見つかりません」ページ（views/notfound.ejs）を表示する．
- 追加・更新・削除のあとは `res.redirect` で一覧に移る．これにより，ブラウザの再読み込みで同じデータが二重に登録されるのを防ぐ．

## 他の2つのシステムと異なる点（統一できなかった部分とその理由）

| 違い | 内容 | 理由 |
|---|---|---|
| 一覧が2段階 | `/efootball` はポジションの一覧で，ポジションを選ぶと `/efootball/position/:position` でそのポジションのランキングを表示する | 全選手を1つの表に並べると，GK と CF の順位が混ざってランキングとして読めないため |
| 操作後の表示先 | 追加・更新・削除のあとは `/efootball` ではなく，その選手のポジションのランキングへリダイレクトする | 操作した結果（順位の並び）をすぐ確認できるようにするため |
| 詳細から戻る先 | 詳細ページの「戻る」は，その選手のポジションのランキングに戻る | 同じ理由 |

追加の段階が1つあるだけで，「一覧 → 詳細 → 編集・削除」という流れと，7つのリソース（GET `/efootball`，GET `/efootball/create`，GET `/efootball/:number`，POST `/efootball`，GET `/efootball/edit/:number`，POST `/efootball/update/:number`，GET `/efootball/delete/:number`）は他の2つと同じ形にしてある．

## データ構造

### 変数 `player`（オブジェクトの配列）

| 項目名 | 型 | 内容 | 表示する画面 |
|---|---|---|---|
| id | 数値 | 選手ID（自動で付ける） | 詳細 |
| position | 文字列 | ポジションのコード（GK, CB, OSB, DSB, DMF, CMF, OMF, ST, CF, CF-LB の10種類） | ポジション一覧（人数）・詳細 |
| rank | 数値 | そのポジション内の順位 | ランキング・詳細 |
| card | 文字列 | カードの種類（エピック，ビッグタイム，ショータイム，POTW，ハイライト，トレンド，通常） | ランキング・詳細 |
| name | 文字列 | 選手名 | ランキング（詳細へのリンク）・詳細 |
| rating | 数値 | 最大総合値（育成しきったときの総合値） | ランキング・詳細 |
| comment | 文字列 | 選んだ理由 | 詳細 |

例：
```js
{ id:25, position:"CF", rank:1, card:"エピック", name:"ルート・フリット", rating:107, comment:"ボールキープのエッジブースターが最高．" }
```

通常カードだけでなく，全種類のカードから最強の選手を選んでいる．同じ選手（同じカード）を複数のポジションのランキングに入れる場合は，ポジションごとに別のデータとして登録する（例：ロナルド・アラウホのショータイムはCBとDSBの両方に，エデン・アザールのエピックはOMF・ST・CFの3つに入っている）．

### 定数 `cards`（文字列の配列）

カードの種類の一覧．編集フォーム（views/efootball_edit.ejs）の選択肢に使い，追加・更新のときに `card` がこの中のどれかかを `includes()` で確認する．
新規登録フォーム（public/efootball_new.html）は静的なHTMLなので，同じ選択肢を直接書いている．

### 定数 `positions`（オブジェクトの配列）

ポジションは次の10区分にしている．イーフトのゲーム内のポジションをそのまま使わず，サイドバックは役割（攻撃的か守備的か），CFはプレースタイル（ラインブレイカーかどうか）で分けた．同じポジションでも役割によって強い選手が違うため．

| code | name |
|---|---|
| GK | ゴールキーパー |
| CB | センターバック |
| OSB | オフェンシブサイドバック |
| DSB | ディフェンシブサイドバック |
| DMF | ディフェンシブハーフ |
| CMF | センターハーフ |
| OMF | トップ下 |
| ST | セカンドトップ |
| CF | センターフォワード・ラインブレイカー以外 |
| CF-LB | センターフォワード・ラインブレイカー |

ポジション一覧に表示する順番と名前．変更しないので `const` にした．

| 項目名 | 型 | 内容 |
|---|---|---|
| code | 文字列 | ポジションのコード（例：GK） |
| name | 文字列 | ポジションの名前（例：ゴールキーパー） |

`player` の `position` は，必ず `positions` の `code` のどれかになる（追加・更新のときに確認している）．

## ページ遷移

```mermaid
graph LR
  ポジ["GET /efootball<br>ポジション一覧"] -->|ポジションをクリック| ランク["GET /efootball/position/:position<br>ランキング"]
  ランク -->|選手名をクリック| 詳細["GET /efootball/:number<br>選手詳細"]
  ポジ -->|追加| 作成["GET /efootball/create"]
  ランク -->|追加| 作成
  作成 -->|redirect| 新規["/public/efootball_new.html<br>新規登録フォーム"]
  新規 -->|登録 POST /efootball| ランク
  詳細 -->|編集| 編集["GET /efootball/edit/:number<br>編集フォーム"]
  編集 -->|登録 POST /efootball/update/:number| ランク
  詳細 -->|削除 GET /efootball/delete/:number| ランク
  詳細 -->|ランキングに戻る| ランク
  ランク -->|ポジション一覧に戻る| ポジ
```

| 操作 | メソッド | リソース名 | 操作後に表示されるもの |
|---|---|---|---|
| ポジション一覧を見る | GET | /efootball | ポジション一覧（各ポジションの登録人数つき） |
| ランキングを見る | GET | /efootball/position/:position | そのポジションの選手を順位順に並べた表 |
| 追加フォームを開く | GET | /efootball/create | 新規登録フォーム（/public/efootball_new.html） |
| 詳細を見る | GET | /efootball/:number | 選手詳細 |
| 追加する | POST | /efootball | 追加した選手のポジションのランキング |
| 編集フォームを開く | GET | /efootball/edit/:number | 編集フォーム |
| 更新する | POST | /efootball/update/:number | 更新後のポジションのランキング |
| 削除する | GET | /efootball/delete/:number | 削除した選手がいたポジションのランキング |

## リソースごとの機能

| メソッド | リソース名 | 受け取るもの | 処理 | 使うファイル |
|---|---|---|---|---|
| GET | /efootball | なし | `positions` の順にポジションを並べ，`player` を数えて人数を表示 | views/efootball.ejs |
| GET | /efootball/position/:position | パス：position | `player` から該当ポジションの選手を配列の番号といっしょに取り出し，`rank` の小さい順に並べて表示．存在しないポジションなら 404 | views/efootball_rank.ejs |
| GET | /efootball/create | なし | 新規登録フォームへリダイレクト | public/efootball_new.html |
| GET | /efootball/:number | パス：number | number 番目の選手を表示 | views/efootball_detail.ejs |
| POST | /efootball | ボディ：position, rank, card, name, rating, comment | id を決めて `player` に追加し，そのポジションのランキングへリダイレクト | － |
| GET | /efootball/edit/:number | パス：number | 現在の値を入れたフォームを表示（ポジションとカードの種類は選択式） | views/efootball_edit.ejs |
| POST | /efootball/update/:number | パス：number，ボディ：position, rank, card, name, rating, comment | number 番目の値を書き換え，更新後のポジションのランキングへリダイレクト | － |
| GET | /efootball/delete/:number | パス：number | 削除前にポジションを覚えておき，`splice` で削除してからそのポジションのランキングへリダイレクト | － |

### ランキングページで配列の番号を渡す理由
ランキングは `rank` の順に並べ替えて表示するので，表の何行目かと `player` 配列の番号が一致しない．
そこで `{ number: 配列の番号, data: 選手のデータ }` という形にしてから並べ替え，詳細ページへのリンクには `number` を使っている．

## 授業で扱っていない技術

| 技術 | 概要 | 採用した理由 |
|---|---|---|
| `onclick="return confirm(...)"` | リンクを押したときにブラウザの確認ダイアログを出し，「キャンセル」なら移動しない | 削除は GET のリンクなので，押し間違いでデータが消えないようにするため |
| `res.status(404)` | HTTP のステータスコードを 404（見つからない）にして返す | 存在しない番号が指定されたときにサーバがエラーで止まらないようにし，そのことを正しく伝えるため |
| `Number.isInteger()` | 値が整数かどうかを調べる | URL の `:number` が正しい配列の番号かを確認するため |
| CSS（public/final.css）と，それを当てるための `<link rel="stylesheet">`・`class` 属性・`<div>`・`<ul>`/`<li>` | 色・余白・表の罫線などのデザインを1つのファイルにまとめ，各ページの `<link>` で読み込む．`class="links"` を付けた `<div>` の中のリンクはボタンのように表示し，トップページのメニューは `<ul>`/`<li>` の箇条書きにした | 3つのシステムの見た目と操作をそろえるため |
| `Array.prototype.sort()` と比較関数 `(a, b) => a.data.rank - b.data.rank` | 配列を指定した順に並べ替える | ランキングを順位の小さい順に表示するため |
| `<select>` と `<option selected>` | 決まった選択肢から1つ選ぶ入力欄 | ポジションやカードの種類を，決まった値以外で登録できないようにするため |
| 三項演算子 `条件 ? A : B` | 条件が正しければA，正しくなければBになる式 | 編集フォーム（views/efootball_edit.ejs）で，今の値と同じ選択肢にだけ `selected` を付けるため |
| `Array.prototype.includes()` | 配列にその値が入っているかを調べる | 送られてきたカードの種類が正しいかを確認するため |
| `<textarea>` | 複数行の文章を入力できる入力欄 | 選んだ理由は長い文章になることがあり，1行の入力欄では入力しづらいため |
| `<input type="number">` の `min`・`max` 属性 | 数値の入力欄で，入力できる値の範囲を決める（順位は1以上，最大総合値は1〜120） | ありえない順位や総合値が登録されないようにするため．ただしブラウザ側での確認なので，サーバ側では範囲を確認していない |
