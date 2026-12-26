"use strict";
// 最終レポート用：一覧表示をベースとした3つのWebアプリ
//   1. プレミアリーグ クラブ管理システム   (/premier)
//   2. スパイダーマン映画管理システム       (/spiderman)
//   3. イーフト最強選手ランキングシステム   (/efootball)
// 3つとも，リソース名とページ遷移を京葉線システム(keiyo2)と同じ形にそろえている
const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use("/public", express.static(__dirname + "/public"));

// 本来はDBMSを使用するが，今回は変数にデータを蓄える

// プレミアリーグのクラブ
let club = [
  { id:1, name:"アーセナル", city:"ロンドン", stadium:"エミレーツ・スタジアム" },
  { id:2, name:"チェルシー", city:"ロンドン", stadium:"スタンフォード・ブリッジ" },
  { id:3, name:"リヴァプール", city:"リヴァプール", stadium:"アンフィールド" },
  { id:4, name:"マンチェスター・シティ", city:"マンチェスター", stadium:"エティハド・スタジアム" },
  { id:5, name:"マンチェスター・ユナイテッド", city:"マンチェスター", stadium:"オールド・トラッフォード" },
  { id:6, name:"トッテナム・ホットスパー", city:"ロンドン", stadium:"トッテナム・ホットスパー・スタジアム" },
  { id:7, name:"ニューカッスル・ユナイテッド", city:"ニューカッスル", stadium:"セント・ジェームズ・パーク" },
  { id:8, name:"アストン・ヴィラ", city:"バーミンガム", stadium:"ヴィラ・パーク" },
];

// スパイダーマンの映画
let movie = [
  { id:1, year:2002, title:"スパイダーマン", actor:"トビー・マグワイア", summary:"遺伝子組み換えのクモにかまれたピーター・パーカーが，スパイダーマンとしてグリーン・ゴブリンと戦う．" },
  { id:2, year:2004, title:"スパイダーマン2", actor:"トビー・マグワイア", summary:"ヒーローと学生生活の両立に悩むピーターが，ドクター・オクトパスと対決する．" },
  { id:3, year:2007, title:"スパイダーマン3", actor:"トビー・マグワイア", summary:"黒いスーツの力に飲み込まれていくピーターが，サンドマンやヴェノムと戦う．" },
  { id:4, year:2012, title:"アメイジング・スパイダーマン", actor:"アンドリュー・ガーフィールド", summary:"両親の失踪の謎を追うピーターが，リザードとなったコナーズ博士と戦う．" },
  { id:5, year:2014, title:"アメイジング・スパイダーマン2", actor:"アンドリュー・ガーフィールド", summary:"エレクトロやハリー・オズボーンとの戦いの中で，ピーターは大切な人を失う．" },
  { id:6, year:2017, title:"スパイダーマン：ホームカミング", actor:"トム・ホランド", summary:"アベンジャーズに憧れる高校生ピーターが，ヴァルチャーの武器密売を止めようとする．" },
  { id:7, year:2018, title:"スパイダーマン：スパイダーバース", actor:"シャメイク・ムーア（声）", summary:"マイルス・モラレスが，別の次元から来たスパイダーマンたちと出会うアニメ映画．" },
  { id:8, year:2019, title:"スパイダーマン：ファー・フロム・ホーム", actor:"トム・ホランド", summary:"ヨーロッパへの修学旅行中のピーターの前に，ミステリオが現れる．" },
  { id:9, year:2021, title:"スパイダーマン：ノー・ウェイ・ホーム", actor:"トム・ホランド", summary:"正体が知られたピーターがドクター・ストレンジに頼った結果，別の世界の敵が集まってしまう．" },
  { id:10, year:2023, title:"スパイダーマン：アクロス・ザ・スパイダーバース", actor:"シャメイク・ムーア（声）", summary:"マイルスがマルチバースを旅し，スパイダーマンたちの組織と対立する．" },
];

// イーフトの選手（rankは，そのポジションの中での順位）
// 通常カードだけでなく，エピック・ビッグタイム・ショータイムなど全カードから選ぶ
// （今は仮のデータ．あとで自分のランキングに書き換える）
// rating は育成しきったときの最大総合値
let player = [
  { id:1, position:"GK", rank:1, card:"ショータイム", name:"ティボー・クルトワ", rating:107, comment:"現環境最強守備的GK．" },
  { id:2, position:"GK", rank:2, card:"エピック", name:"ペトル・チェフ", rating:108, comment:"チェルシー 04-05のカード．" },
  { id:3, position:"GK", rank:3, card:"ショータイム", name:"マヌエル・ノイアー", rating:107, comment:"パス能力が非常に高く，唯一無二．" },
  { id:4, position:"CB", rank:1, card:"ショータイム", name:"ロナルド・アラウホ", rating:106, comment:"高身長かつ，バレットヘッドを持つため，コーナーキックでも活躍が見込める．" },
  { id:5, position:"CB", rank:2, card:"エピック", name:"ソル・キャンベル", rating:108, comment:"シャドウハントとパワータックルの組み合わせが優秀．" },
  { id:6, position:"CB", rank:3, card:"エピック", name:"ラファエル・ヴァラン", rating:108, comment:"ヴァランというだけで強いので，どのバージョンでも強い．" },
  { id:7, position:"OSB", rank:1, card:"ショータイム", name:"ヌーノ・メンデス", rating:106, comment:"フィジカルに優れ，弱点がない．" },
  { id:8, position:"OSB", rank:2, card:"エピック", name:"アシュラフ・ハキミ", rating:106, comment:"好みが分かれるプレースタイルだが，RSBで現環境猛威を振るう．" },
  { id:9, position:"OSB", rank:3, card:"エピック", name:"ロベルト・カルロス", rating:107, comment:"身長は小さいが，スピードが早くキック力も高いため，エッジクロスとの相性が抜群．" },
  { id:10, position:"DSB", rank:1, card:"ショータイム", name:"ロナルド・アラウホ", rating:106, comment:"CBでも最強だが，SBで使用しても最強というぶっ壊れ．" },
  { id:11, position:"DSB", rank:2, card:"エピック", name:"パオロ・マルディーニ", rating:106, comment:"シャドウハントを持っているバージョンが最強．" },
  { id:12, position:"DSB", rank:3, card:"エピック", name:"リリアン・テュラム", rating:107, comment:"刈り取り能力が異常．" },
  { id:13, position:"DMF", rank:1, card:"エピック", name:"パトリック・ヴィエラ", rating:106, comment:"こいつがいるかいないかで，勝率が変わる．" },
  { id:14, position:"DMF", rank:2, card:"エピック", name:"クロード・マケレレ", rating:107, comment:"ハードワーカーの選手の中で最強．" },
  { id:15, position:"DMF", rank:3, card:"ビッグタイム", name:"ロドリ", rating:108, comment:"守備能力に加えて，パスまで上手い．" },
  { id:16, position:"CMF", rank:1, card:"ビッグタイム", name:"ジュード・ベリンガム", rating:108, comment:"攻守万能の言葉が一番合う選手．" },
  { id:17, position:"CMF", rank:2, card:"エピック", name:"スティーブン・ジェラード", rating:106, comment:"強力なミドルシュートが魅力な上に，守備もできる．" },
  { id:18, position:"CMF", rank:3, card:"エピック", name:"クラレンス・セードルフ", rating:108, comment:"攻守万能だが，決定力が弱点．" },
  { id:19, position:"OMF", rank:1, card:"エピック", name:"エデン・アザール", rating:109, comment:"能力値が高い上に，スキル構成が完璧．" },
  { id:20, position:"OMF", rank:2, card:"ビッグタイム", name:"リオネル・メッシ", rating:110, comment:"全てのことが高水準でできる，完璧なomf．" },
  { id:21, position:"OMF", rank:3, card:"ビッグタイム", name:"ジュード・ベリンガム", rating:108, comment:"基本的な攻撃性能に比べ，守備力も高いのが魅力．" },
  { id:22, position:"ST", rank:1, card:"エピック", name:"エデン・アザール", rating:109, comment:"omfでも強いが，stでも強い．" },
  { id:23, position:"ST", rank:2, card:"エピック", name:"ハリー・ケイン", rating:110, comment:"頂点st最強格．ロースクとスナストの相性がトップレベル．" },
  { id:24, position:"ST", rank:3, card:"エピック", name:"カカ", rating:107, comment:"使用感の塊，体も強いのでゴリゴリいける．" },
  { id:25, position:"CF", rank:1, card:"エピック", name:"ルート・フリット", rating:107, comment:"ボールキープのエッジブースターが最高．" },
  { id:26, position:"CF", rank:2, card:"エピック", name:"ハリー・ケイン", rating:110, comment:"cfになると無印になるので，誰でも使える．" },
  { id:27, position:"CF", rank:3, card:"エピック", name:"エデン・アザール", rating:109, comment:"cfでも強いが，stやomfがおすすめ．" },
  { id:28, position:"CF-LB", rank:1, card:"エピック", name:"キリアン・エムバペ", rating:107, comment:"現環境最強選手，他のcfに比べ頭ひとつ抜けている．" },
  { id:29, position:"CF-LB", rank:2, card:"エピック", name:"ルイス・スアレス", rating:107, comment:"リヴァプール 13-14のカード．決定力とドリブルがある．" },
  { id:30, position:"CF-LB", rank:3, card:"ビッグタイム", name:"アレッサンドロ・デル・ピエロ", rating:108, comment:"ブリッツカーブが弱体化したが，こいつのだけは入る．" },
];

// カードの種類（フォームの選択肢と，正しい値かの確認に使う）
const cards = [ "エピック", "ビッグタイム", "ショータイム", "POTW", "ハイライト", "トレンド", "通常" ];

// イーフトのポジション一覧（この順番で表示する）
// CFはプレースタイルが「ラインブレイカー」かどうかで2つに分ける（CF-LB がラインブレイカー）
const positions = [
  { code:"GK", name:"ゴールキーパー" },
  { code:"CB", name:"センターバック" },
  { code:"OSB", name:"オフェンシブサイドバック" },
  { code:"DSB", name:"ディフェンシブサイドバック" },
  { code:"DMF", name:"ディフェンシブハーフ" },
  { code:"CMF", name:"センターハーフ" },
  { code:"OMF", name:"トップ下" },
  { code:"ST", name:"セカンドトップ" },
  { code:"CF", name:"センターフォワード・ラインブレイカー以外" },
  { code:"CF-LB", name:"センターフォワード・ラインブレイカー" },
];

// 新しいデータのidを決める（今あるidの最大値 + 1）
// length + 1 にすると，削除したあとに追加したときidが重複するため
function nextId( list ) {
  let max = 0;
  for( let row of list ) {
    if( row.id > max ) max = row.id;
  }
  return max + 1;
}

// URLの :number が配列の範囲内の整数かどうかを調べる
function isValidNumber( list, number ) {
  const n = Number( number );
  return Number.isInteger( n ) && n >= 0 && n < list.length;
}

// 見つからなかったときのページ
function notFound( res, back ) {
  res.status( 404 ).render('notfound', { back: back });
}

// トップページ（3つのシステムへのリンク）
app.get("/", (req, res) => {
  res.render('top');
});


// ================================================================
// システム1：プレミアリーグ クラブ管理システム
// ================================================================

// ① 一覧
app.get("/premier", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('premier', { data: club });
});

// ② Create(新規登録フォームへ移動)
app.get("/premier/create", (req, res) => {
  res.redirect('/public/premier_new.html');
});

// ③ Read(詳細表示)
app.get("/premier/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidNumber( club, number ) ) return notFound( res, '/premier' );
  res.render('premier_detail', { id: number, data: club[ number ] });
});

// ④ Create(新規登録の処理)
app.post("/premier", (req, res) => {
  const id = nextId( club );
  const name = req.body.name;
  const city = req.body.city;
  const stadium = req.body.stadium;
  club.push( { id: id, name: name, city: city, stadium: stadium } );
  console.log( club );
  res.redirect('/premier');
});

// ⑤ Edit(編集フォーム)
app.get("/premier/edit/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidNumber( club, number ) ) return notFound( res, '/premier' );
  res.render('premier_edit', { id: number, data: club[ number ] });
});

// ⑥ Update(更新の処理)
app.post("/premier/update/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidNumber( club, number ) ) return notFound( res, '/premier' );
  club[ number ].name = req.body.name;
  club[ number ].city = req.body.city;
  club[ number ].stadium = req.body.stadium;
  console.log( club );
  res.redirect('/premier');
});

// ⑦ Delete
app.get("/premier/delete/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidNumber( club, number ) ) return notFound( res, '/premier' );
  club.splice( number, 1 );
  res.redirect('/premier');
});


// ================================================================
// システム2：スパイダーマン映画管理システム
// ================================================================

// ① 一覧
app.get("/spiderman", (req, res) => {
  res.render('spiderman', { data: movie });
});

// ② Create(新規登録フォームへ移動)
app.get("/spiderman/create", (req, res) => {
  res.redirect('/public/spiderman_new.html');
});

// ③ Read(詳細表示)
app.get("/spiderman/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidNumber( movie, number ) ) return notFound( res, '/spiderman' );
  res.render('spiderman_detail', { id: number, data: movie[ number ] });
});

// ④ Create(新規登録の処理)
app.post("/spiderman", (req, res) => {
  const id = nextId( movie );
  const year = Number( req.body.year );
  const title = req.body.title;
  const actor = req.body.actor;
  const summary = req.body.summary;
  movie.push( { id: id, year: year, title: title, actor: actor, summary: summary } );
  console.log( movie );
  res.redirect('/spiderman');
});

// ⑤ Edit(編集フォーム)
app.get("/spiderman/edit/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidNumber( movie, number ) ) return notFound( res, '/spiderman' );
  res.render('spiderman_edit', { id: number, data: movie[ number ] });
});

// ⑥ Update(更新の処理)
app.post("/spiderman/update/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidNumber( movie, number ) ) return notFound( res, '/spiderman' );
  movie[ number ].year = Number( req.body.year );
  movie[ number ].title = req.body.title;
  movie[ number ].actor = req.body.actor;
  movie[ number ].summary = req.body.summary;
  console.log( movie );
  res.redirect('/spiderman');
});

// ⑦ Delete
app.get("/spiderman/delete/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidNumber( movie, number ) ) return notFound( res, '/spiderman' );
  movie.splice( number, 1 );
  res.redirect('/spiderman');
});


// ================================================================
// システム3：イーフト最強選手ランキングシステム
// 他の2つと違い，一覧の前に「ポジション一覧」がある
// ================================================================

// ポジションのコード(GKなど)から名前を探す
function positionName( code ) {
  for( let p of positions ) {
    if( p.code == code ) return p.name;
  }
  return null;
}

// ① 一覧（ポジションの一覧）
app.get("/efootball", (req, res) => {
  // ポジションごとの登録人数を数える
  let list = [];
  for( let p of positions ) {
    let count = 0;
    for( let row of player ) {
      if( row.position == p.code ) count += 1;
    }
    list.push( { code: p.code, name: p.name, count: count } );
  }
  res.render('efootball', { data: list });
});

// ①' ポジションごとのランキング
app.get("/efootball/position/:position", (req, res) => {
  const code = req.params.position;
  const name = positionName( code );
  if( name == null ) return notFound( res, '/efootball' );
  // 詳細ページへのリンクには配列の番号が必要なので，番号もいっしょに入れる
  let list = [];
  for( let i = 0; i < player.length; i++ ) {
    if( player[i].position == code ) {
      list.push( { number: i, data: player[i] } );
    }
  }
  // 順位の小さい順に並べる
  list.sort( (a, b) => a.data.rank - b.data.rank );
  res.render('efootball_rank', { code: code, name: name, data: list });
});

// ② Create(新規登録フォームへ移動)
app.get("/efootball/create", (req, res) => {
  res.redirect('/public/efootball_new.html');
});

// ③ Read(詳細表示)
app.get("/efootball/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidNumber( player, number ) ) return notFound( res, '/efootball' );
  const detail = player[ number ];
  res.render('efootball_detail', { id: number, data: detail, positionName: positionName( detail.position ) });
});

// ④ Create(新規登録の処理)
app.post("/efootball", (req, res) => {
  const id = nextId( player );
  const position = req.body.position;
  if( positionName( position ) == null ) return notFound( res, '/efootball' );
  const card = req.body.card;
  if( !cards.includes( card ) ) return notFound( res, '/efootball' );
  const rank = Number( req.body.rank );
  const name = req.body.name;
  const rating = Number( req.body.rating );
  const comment = req.body.comment;
  player.push( { id: id, position: position, rank: rank, card: card, name: name, rating: rating, comment: comment } );
  console.log( player );
  res.redirect('/efootball/position/' + position);
});

// ⑤ Edit(編集フォーム)
app.get("/efootball/edit/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidNumber( player, number ) ) return notFound( res, '/efootball' );
  res.render('efootball_edit', { id: number, data: player[ number ], positions: positions, cards: cards });
});

// ⑥ Update(更新の処理)
app.post("/efootball/update/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidNumber( player, number ) ) return notFound( res, '/efootball' );
  if( positionName( req.body.position ) == null ) return notFound( res, '/efootball' );
  if( !cards.includes( req.body.card ) ) return notFound( res, '/efootball' );
  player[ number ].position = req.body.position;
  player[ number ].rank = Number( req.body.rank );
  player[ number ].card = req.body.card;
  player[ number ].name = req.body.name;
  player[ number ].rating = Number( req.body.rating );
  player[ number ].comment = req.body.comment;
  console.log( player );
  res.redirect('/efootball/position/' + player[ number ].position);
});

// ⑦ Delete
app.get("/efootball/delete/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidNumber( player, number ) ) return notFound( res, '/efootball' );
  const position = player[ number ].position;  // 削除する前にポジションを覚えておく
  player.splice( number, 1 );
  res.redirect('/efootball/position/' + position);
});

app.listen(8080, () => console.log("Example app listening on port 8080!"));
