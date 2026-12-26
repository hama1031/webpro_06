# 開発者向け仕様書（仮）

3つのシステムは，京葉線システム（keiyo2）と同じ形でリソース名とページ遷移をそろえる．

## 共通方針

### リソース名の対応
`○○` には各システムのリソース名（premier / spiderman / efootball）が入る．

| 機能 | メソッド | リソース名 | 処理のあとに表示する内容 |
|---|---|---|---|
| 一覧 | GET | /○○ | 一覧ページ |
| 新規登録フォーム | GET | /○○/create | 新規登録フォーム |
| 詳細表示 | GET | /○○/:number | 詳細ページ |
| 新規登録処理 | POST | /○○ | 一覧へリダイレクト |
| 編集フォーム | GET | /○○/edit/:number | 編集フォーム |
| 更新処理 | POST | /○○/update/:number | 一覧へリダイレクト |
| 削除処理 | GET | /○○/delete/:number | 一覧へリダイレクト |

- `:number` はデータを入れた配列の番号（0から始まる）
- 新規登録時の `id` は，今あるデータの最大のid + 1 とする（削除後の重複を防ぐため）

### ページ遷移（共通）
```mermaid
graph LR
  一覧 -->|項目名をクリック| 詳細
  一覧 -->|追加リンク| 新規登録フォーム
  新規登録フォーム -->|送信 POST| 新規登録処理
  新規登録処理 -->|redirect| 一覧
  詳細 -->|編集リンク| 編集フォーム
  編集フォーム -->|送信 POST| 更新処理
  更新処理 -->|redirect| 一覧
  詳細 -->|削除リンク| 削除処理
  削除処理 -->|redirect| 一覧
  詳細 -->|一覧に戻る| 一覧
```

---

## システム1：プレミアリーグ クラブ管理システム

### 概要
プレミアリーグに所属するクラブを一覧表示し，クラブ名をクリックすると詳細を表示する．

### データ構造
変数名：`club`（配列）

| 項目名 | 型 | 内容 | 表示する画面 |
|---|---|---|---|
| id | 数値 | クラブID | 一覧・詳細 |
| name | 文字列 | クラブ名 | 一覧（リンク）・詳細 |
| city | 文字列 | 本拠地 | 一覧・詳細 |
| stadium | 文字列 | ホームスタジアム | 詳細 |

### リソースごとの機能
| メソッド | リソース名 | 受け取るもの | 処理 | 使うファイル |
|---|---|---|---|---|
| GET | /premier | なし | 全クラブを表示 | views/premier.ejs |
| GET | /premier/create | なし | フォームへリダイレクト | public/premier_new.html |
| GET | /premier/:number | パス：number | number番目のクラブを表示 | views/premier_detail.ejs |
| POST | /premier | ボディ：name, city, stadium | クラブを追加 | － |
| GET | /premier/edit/:number | パス：number | 現在の値を入れたフォームを表示 | views/premier_edit.ejs |
| POST | /premier/update/:number | パス：number，ボディ：name, city, stadium | 値を書き換える | － |
| GET | /premier/delete/:number | パス：number | クラブを削除 | － |

※ 現在の `/premier_add`（クエリパラメータ版）は，上の形に作り直す．

---

## システム2：スパイダーマン映画管理システム

### 概要
スパイダーマンの映画を公開年と作品名で一覧表示し，作品名をクリックすると主演俳優や概要を表示する．

### データ構造
変数名：`movie`（配列）

| 項目名 | 型 | 内容 | 表示する画面 |
|---|---|---|---|
| id | 数値 | 映画ID | 一覧・詳細 |
| year | 数値 | 公開年 | 一覧・詳細 |
| title | 文字列 | 作品名 | 一覧（リンク）・詳細 |
| actor | 文字列 | 主演俳優 | 詳細 |
| summary | 文字列 | 映画の概要 | 詳細 |

### リソースごとの機能
| メソッド | リソース名 | 受け取るもの | 処理 | 使うファイル |
|---|---|---|---|---|
| GET | /spiderman | なし | 全作品を表示 | views/spiderman.ejs |
| GET | /spiderman/create | なし | フォームへリダイレクト | public/spiderman_new.html |
| GET | /spiderman/:number | パス：number | number番目の作品を表示 | views/spiderman_detail.ejs |
| POST | /spiderman | ボディ：year, title, actor, summary | 作品を追加 | － |
| GET | /spiderman/edit/:number | パス：number | 現在の値を入れたフォームを表示 | views/spiderman_edit.ejs |
| POST | /spiderman/update/:number | パス：number，ボディ：year, title, actor, summary | 値を書き換える | － |
| GET | /spiderman/delete/:number | パス：number | 作品を削除 | － |

---

## システム3：イーフト最強選手ランキングシステム

### 概要
eFootballの選手について，ポジションごとに自分が考える最強選手ランキングを表示する．

### データ構造
変数名：`player`（配列）

| 項目名 | 型 | 内容 | 表示する画面 |
|---|---|---|---|
| id | 数値 | 選手ID | 詳細 |
| position | 文字列 | ポジション（GK, CB, CF など） | ポジション一覧・ランキング・詳細 |
| rank | 数値 | そのポジション内の順位 | ランキング・詳細 |
| name | 文字列 | 選手名 | ランキング（リンク）・詳細 |
| rating | 数値 | 総合値 | ランキング・詳細 |
| comment | 文字列 | 選んだ理由 | 詳細 |

### 他のシステムと異なる点
一覧の前に「ポジションを選ぶ」段階が1つ多い．
理由：全選手を1つの一覧に並べるとランキングとして見づらいため，ポジションごとに分けて表示する．

### ページ遷移
```mermaid
graph LR
  ポジション一覧 -->|ポジションをクリック| ランキング
  ランキング -->|選手名をクリック| 詳細
  ランキング -->|追加リンク| 新規登録フォーム
  新規登録フォーム -->|送信 POST| 新規登録処理
  新規登録処理 -->|redirect| ランキング
  詳細 -->|編集リンク| 編集フォーム
  編集フォーム -->|送信 POST| 更新処理
  更新処理 -->|redirect| ランキング
  詳細 -->|削除リンク| 削除処理
  削除処理 -->|redirect| ランキング
  ランキング -->|戻る| ポジション一覧
```

### リソースごとの機能
| メソッド | リソース名 | 受け取るもの | 処理 | 使うファイル |
|---|---|---|---|---|
| GET | /efootball | なし | ポジションの一覧を表示 | views/efootball.ejs |
| GET | /efootball/position/:position | パス：position | そのポジションの選手を順位順に表示 | views/efootball_rank.ejs |
| GET | /efootball/create | なし | フォームへリダイレクト | public/efootball_new.html |
| GET | /efootball/:number | パス：number | number番目の選手を表示 | views/efootball_detail.ejs |
| POST | /efootball | ボディ：position, rank, name, rating, comment | 選手を追加し，そのポジションのランキングへ | － |
| GET | /efootball/edit/:number | パス：number | 現在の値を入れたフォームを表示 | views/efootball_edit.ejs |
| POST | /efootball/update/:number | パス：number，ボディ：position, rank, name, rating, comment | 値を書き換え，そのポジションのランキングへ | － |
| GET | /efootball/delete/:number | パス：number | 選手を削除し，そのポジションのランキングへ | － |
