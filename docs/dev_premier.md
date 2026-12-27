# 開発者向け仕様書：プレミアリーグ クラブ管理システム

## 概要
プレミアリーグに所属するクラブを一覧表示し，クラブ名をクリックすると詳細（本拠地・ホームスタジアム）を表示する．
クラブの追加・編集・削除ができる．プログラムは `app9.js`．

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
変数名：`club`（オブジェクトの配列）

| 項目名 | 型 | 内容 | 表示する画面 |
|---|---|---|---|
| id | 数値 | クラブID（自動で付ける） | 一覧・詳細 |
| name | 文字列 | クラブ名 | 一覧（詳細へのリンク）・詳細 |
| city | 文字列 | 本拠地 | 一覧・詳細 |
| stadium | 文字列 | ホームスタジアム | 詳細 |

例：
```js
{ id:1, name:"アーセナル", city:"ロンドン", stadium:"エミレーツ・スタジアム" }
```

## ページ遷移

```mermaid
graph LR
  一覧["GET /premier<br>クラブ一覧"] -->|クラブ名をクリック| 詳細["GET /premier/:number<br>クラブ詳細"]
  一覧 -->|追加| 作成["GET /premier/create"]
  作成 -->|redirect| 新規["/public/premier_new.html<br>新規登録フォーム"]
  新規 -->|登録 POST /premier| 一覧
  詳細 -->|編集| 編集["GET /premier/edit/:number<br>編集フォーム"]
  編集 -->|登録 POST /premier/update/:number| 一覧
  詳細 -->|削除 GET /premier/delete/:number| 一覧
  詳細 -->|クラブ一覧に戻る| 一覧
```

| 操作 | メソッド | リソース名 | 操作後に表示されるもの |
|---|---|---|---|
| 一覧を見る | GET | /premier | クラブ一覧 |
| 追加フォームを開く | GET | /premier/create | 新規登録フォーム（/public/premier_new.html） |
| 詳細を見る | GET | /premier/:number | クラブ詳細 |
| 追加する | POST | /premier | クラブ一覧（追加したクラブが最後に表示される） |
| 編集フォームを開く | GET | /premier/edit/:number | 編集フォーム |
| 更新する | POST | /premier/update/:number | クラブ一覧（変更が反映される） |
| 削除する | GET | /premier/delete/:number | クラブ一覧（削除したクラブが消える） |

## リソースごとの機能

| メソッド | リソース名 | 受け取るもの | 処理 | 使うファイル |
|---|---|---|---|---|
| GET | /premier | なし | `club` の全クラブを表示 | views/premier.ejs |
| GET | /premier/create | なし | 新規登録フォームへリダイレクト | public/premier_new.html |
| GET | /premier/:number | パス：number | number 番目のクラブを表示 | views/premier_detail.ejs |
| POST | /premier | ボディ：name, city, stadium | id を決めて `club` の最後に追加し，/premier へリダイレクト | － |
| GET | /premier/edit/:number | パス：number | 現在の値を入れたフォームを表示 | views/premier_edit.ejs |
| POST | /premier/update/:number | パス：number，ボディ：name, city, stadium | number 番目の値を書き換え，/premier へリダイレクト | － |
| GET | /premier/delete/:number | パス：number | `splice` で number 番目を削除し，/premier へリダイレクト | － |

※ 授業中に作った `/premier_add`（クエリパラメータで追加する版，app5.js）は，上の REST 形式に作り直した．

## 授業で扱っていない技術

| 技術 | 概要 | 採用した理由 |
|---|---|---|
| `onclick="return confirm(...)"` | リンクを押したときにブラウザの確認ダイアログを出し，「キャンセル」なら移動しない | 削除は GET のリンクなので，押し間違いでデータが消えないようにするため |
| `res.status(404)` | HTTP のステータスコードを 404（見つからない）にして返す | 存在しない番号が指定されたときにサーバがエラーで止まらないようにし，そのことを正しく伝えるため |
| `Number.isInteger()` | 値が整数かどうかを調べる | URL の `:number` が正しい配列の番号かを確認するため |
| CSS（public/final.css）と，それを当てるための `<link rel="stylesheet">`・`class` 属性・`<div>`・`<ul>`/`<li>` | 色・余白・表の罫線などのデザインを1つのファイルにまとめ，各ページの `<link>` で読み込む．`class="links"` を付けた `<div>` の中のリンクはボタンのように表示し，トップページのメニューは `<ul>`/`<li>` の箇条書きにした | 3つのシステムの見た目と操作をそろえるため |
