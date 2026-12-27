# 開発者向け仕様書：スパイダーマン映画管理システム

## 概要
スパイダーマンの映画を公開年と作品名で一覧表示し，作品名をクリックすると主演俳優や概要を表示する．
作品の追加・編集・削除ができる．プログラムは `app9.js`．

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

## データ構造
変数名：`movie`（オブジェクトの配列）

| 項目名 | 型 | 内容 | 表示する画面 |
|---|---|---|---|
| id | 数値 | 映画ID（自動で付ける） | 一覧・詳細 |
| year | 数値 | 公開年 | 一覧・詳細 |
| title | 文字列 | 作品名 | 一覧（詳細へのリンク）・詳細 |
| actor | 文字列 | 主演俳優 | 詳細 |
| summary | 文字列 | 映画の概要 | 詳細 |

例：
```js
{ id:1, year:2002, title:"スパイダーマン", actor:"トビー・マグワイア", summary:"..." }
```

`year` はフォームからは文字列で届くので，`Number()` で数値に直してから保存する．

## ページ遷移

```mermaid
graph LR
  一覧["GET /spiderman<br>映画一覧"] -->|作品名をクリック| 詳細["GET /spiderman/:number<br>映画詳細"]
  一覧 -->|追加| 作成["GET /spiderman/create"]
  作成 -->|redirect| 新規["/public/spiderman_new.html<br>新規登録フォーム"]
  新規 -->|登録 POST /spiderman| 一覧
  詳細 -->|編集| 編集["GET /spiderman/edit/:number<br>編集フォーム"]
  編集 -->|登録 POST /spiderman/update/:number| 一覧
  詳細 -->|削除 GET /spiderman/delete/:number| 一覧
  詳細 -->|映画一覧に戻る| 一覧
```

| 操作 | メソッド | リソース名 | 操作後に表示されるもの |
|---|---|---|---|
| 一覧を見る | GET | /spiderman | 映画一覧 |
| 追加フォームを開く | GET | /spiderman/create | 新規登録フォーム（/public/spiderman_new.html） |
| 詳細を見る | GET | /spiderman/:number | 映画詳細 |
| 追加する | POST | /spiderman | 映画一覧（追加した作品が最後に表示される） |
| 編集フォームを開く | GET | /spiderman/edit/:number | 編集フォーム |
| 更新する | POST | /spiderman/update/:number | 映画一覧（変更が反映される） |
| 削除する | GET | /spiderman/delete/:number | 映画一覧（削除した作品が消える） |

## リソースごとの機能

| メソッド | リソース名 | 受け取るもの | 処理 | 使うファイル |
|---|---|---|---|---|
| GET | /spiderman | なし | `movie` の全作品を表示 | views/spiderman.ejs |
| GET | /spiderman/create | なし | 新規登録フォームへリダイレクト | public/spiderman_new.html |
| GET | /spiderman/:number | パス：number | number 番目の作品を表示 | views/spiderman_detail.ejs |
| POST | /spiderman | ボディ：year, title, actor, summary | id を決めて `movie` の最後に追加し，/spiderman へリダイレクト | － |
| GET | /spiderman/edit/:number | パス：number | 現在の値を入れたフォームを表示 | views/spiderman_edit.ejs |
| POST | /spiderman/update/:number | パス：number，ボディ：year, title, actor, summary | number 番目の値を書き換え，/spiderman へリダイレクト | － |
| GET | /spiderman/delete/:number | パス：number | `splice` で number 番目を削除し，/spiderman へリダイレクト | － |

## 授業で扱っていない技術

| 技術 | 概要 | 採用した理由 |
|---|---|---|
| `onclick="return confirm(...)"` | リンクを押したときにブラウザの確認ダイアログを出し，「キャンセル」なら移動しない | 削除は GET のリンクなので，押し間違いでデータが消えないようにするため |
| `res.status(404)` | HTTP のステータスコードを 404（見つからない）にして返す | 存在しない番号が指定されたときにサーバがエラーで止まらないようにし，そのことを正しく伝えるため |
| `Number.isInteger()` | 値が整数かどうかを調べる | URL の `:number` が正しい配列の番号かを確認するため |
| CSS（public/final.css）と，それを当てるための `<link rel="stylesheet">`・`class` 属性・`<div>`・`<ul>`/`<li>` | 色・余白・表の罫線などのデザインを1つのファイルにまとめ，各ページの `<link>` で読み込む．`class="links"` を付けた `<div>` の中のリンクはボタンのように表示し，トップページのメニューは `<ul>`/`<li>` の箇条書きにした | 3つのシステムの見た目と操作をそろえるため |
| `<textarea>` | 複数行の文章を入力できる入力欄 | 映画の概要は長い文章になり，1行の入力欄では入力しづらいため |
| `<input type="number">` の `min`・`max` 属性 | 数値の入力欄で，入力できる値の範囲を決める（公開年は1900〜2100） | ありえない年が登録されないようにするため．ただしブラウザ側での確認なので，サーバ側では範囲を確認していない |
