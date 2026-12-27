# webpro_06

Webプログラミングの授業で作成したプログラムのリポジトリ．

## 最終課題：一覧表示をベースとした3つのWebアプリ

3つのシステムは1つのプログラム **`app9.js`** にまとめてある．

| システム | リソース名 |
|---|---|
| プレミアリーグ クラブ管理システム | `/premier` |
| スパイダーマン映画管理システム | `/spiderman` |
| イーフト最強選手ランキングシステム | `/efootball` |

3つとも，一覧・詳細表示・追加・編集・削除ができる．

### 起動方法

```sh
npm install
node app9.js
```

ブラウザで http://localhost:8080/ を開くと，3つのシステムへのリンクが表示される．

### 仕様書

| 対象 | ファイル |
|---|---|
| 利用者向け | [docs/user_guide.md](docs/user_guide.md) |
| 管理者向け | [docs/admin_guide.md](docs/admin_guide.md) |
| 開発者向け（プレミアリーグ） | [docs/dev_premier.md](docs/dev_premier.md) |
| 開発者向け（スパイダーマン映画） | [docs/dev_spiderman.md](docs/dev_spiderman.md) |
| 開発者向け（イーフト） | [docs/dev_efootball.md](docs/dev_efootball.md) |

### 最終課題で使うファイル

| ファイル | 内容 |
|---|---|
| app9.js | 3つのシステムのサーバプログラム |
| views/ | 一覧・詳細・編集などのテンプレート（premier\*.ejs，spiderman\*.ejs，efootball\*.ejs，top.ejs，notfound.ejs） |
| public/ | 新規登録フォーム（premier_new.html など）と共通のデザイン（final.css） |
| docs/ | 仕様書 |

それ以外のファイル（app.js〜app8.js など）は，授業中の課題で作成したものである．
