// 日本語 : 既存の文言。LANG に ja を追加し、各配列の 5 番目に入れる。
LANG.ja = '日本語';
const JA = {
  search: '検索', map: 'マップ', mine: 'マイスポット', profile: 'プロフィール',
  resto: 'レストラン', cafe: 'カフェ', shop: 'ショップ', market: '食料品', activity: 'アクティビティ', nature: '自然', other: 'その他',
  nearby: '近く', manual: '自分で追加', none: '結果なし', loading: '読み込み中…', name: '名前', address: '住所', category: 'カテゴリ', rating: '評価', note: 'コメント',
  media: '写真または動画', pick: 'ファイルを選択', public: '公開（全員に表示）', save: '保存', edit: '編集', remove: '削除', add: 'マイスポットに追加', route: '経路',
  report: '報告', reported: '報告しました', settings: '設定', theme: '外観', auto: '自動', light: 'ライト', dark: 'ダーク', language: '言語',
  welcome: 'お気に入りの場所を残そう', with: 'で続ける', email: 'メール', password: 'パスワード（8文字以上）', login: 'ログイン', signup: '新規登録', guest: 'アカウントなしで続ける',
  forgot: 'パスワードを忘れた？', checkMail: 'メールを確認して続けてください。', newPassword: '新しいパスワード', notReady: 'このビルドではアカウントはまだ有効ではありません。',
  invalid: '入力内容を確認してください', failed: '失敗', gate: 'ログインするとプロフィールとスポットが使えます。', empty: 'まだスポットがありません。',
  profiles: 'プロフィール', placesTab: 'スポット', history: '履歴', clear: '消去', suggest: '新しいメンバー', findProfile: '名前またはユーザー名', editProfile: 'プロフィールを編集',
  username: 'ユーザー名', bio: '自己紹介', photo: '写真を変更', taken: 'このユーザー名は使えません（3〜20文字：小文字・数字・_）', logout: 'ログアウト', deleteAccount: 'アカウントを削除',
  confirm: '本当に削除しますか？', tooBig: 'ファイルが大きすぎます（最大50MB）。', offline: 'マップを表示できません。接続を確認してください。', nogps: '位置情報を取得できません',
  hello: 'ようこそ', next: '次へ', saving: '保存中…', saved: 'スポットを保存しました', newPlace: '新しいスポット', stepWhere: 'どんな場所？', stepWhereHint: '名前と住所を入力。',
  stepType: 'どんな種類？', stepTypeHint: 'カテゴリを選んでください。', stepRate: 'あなたの感想', stepRateHint: '評価と一言があれば。', stepMedia: '思い出は？', stepMediaHint: '写真か動画を追加（任意）。',
  publicHint: '他のメンバーに表示されます。', r1: 'いまいち', r2: 'まあまあ', r3: '良い', r4: 'とても良い', r5: '最高', top: 'お気に入り', cats: 'カテゴリ', emptyHint: 'マップをタップして最初のスポットを追加しましょう。',
  mediaPick: '写真または動画を選択', change: '変更', private: '非公開', finder: '国・都市・住所', privAcc: 'このプロフィールは非公開です', privHint: '本人だけがスポットを見られます。',
  privSwitch: '非公開プロフィール', privSwitchHint: '公開スポットも含め、他の人には見えません。', seeMap: 'マップを見る', mapOf: 'マップ：', noPublic: '公開スポットはまだありません。',
  done: '保存しました', offlineBar: 'オフラインです', needOnline: 'オフラインでは利用できません', wishTab: '行きたい', wishAdd: '行きたい', wishOn: '行きたいリストに追加済み', wasThere: '行った',
  noWishes: 'スポットの「行きたい」をタップするとここに保存されます。', stepTags: 'タグは？', stepTagsHint: '選ぶか、自分で作成。', tagAdd: '新しいタグ',
  tagList: 'ロマンチック|安い|静か|家族向け|友達と|景色|テラス|ベジタリアン|ブランチ|必見', allTags: 'すべて',
};
Object.assign(JA, {
  accent: 'アクセントカラー', mapStyle: 'マップスタイル', stClassic: '標準', stRelief: '地形', stDark: 'ダーク', stSat: '衛星',
  access: 'アクセシビリティ', textSize: '文字サイズ', sizeS: '小', sizeM: '標準', sizeL: '大', sizeXL: '特大', calm: 'アニメーションを減らす', calmHint: '動きを少なくします。',
  features: '機能', recapOn: '年間まとめ', recapHint: 'シェアできるカードをプロフィールに表示します。', remindOn: '近くのお知らせ', remindHint: '行きたい場所の近くを通ると通知します。',
  trash: 'ゴミ箱', trashHint: '30日以内に削除したものは復元できます。', trashEmpty: 'ゴミ箱は空です。', restore: '復元', purge: '完全に削除', trashed: 'ゴミ箱に移動しました',
  draft: '下書き', saveDraft: '下書きとして保存', draftSaved: '下書きを保存しました', around: '現在地の周辺', aroundHint: 'スポットと行きたい場所を近い順に表示。', aroundNone: 'まだ何も保存されていません。',
  trip: '旅', tripPlay: '旅を再生', tripEdit: '順番と日付', tripHint: 'このリストの順にスポットがつながります。', tripNeed: '2か所以上必要です。', tripDate: '訪問日', stopTrip: '停止', tripArea: '旅のエリア',
  dupTitle: 'この場所は既にあります', dupText: '「{0}」と統合しますか？', merge: '統合', anyway: 'それでも作成',
  filters: 'フィルター', minRating: '最低評価', distance: '距離', reset: 'リセット', badges: 'バッジ',
  bFirst: '最初の一歩', bTen: '10スポット', bCafe: 'カフェ10軒', bResto: 'レストラン10軒', bTop: 'お気に入り5つ', bPhoto: 'フォトグラファー', bTags: 'タグ職人', bWish: 'ドリーマー', bFive: '5つの目的地', bGlobe: '世界旅行者',
  recap: 'まとめ', recapPlaces: '追加したスポット', recapCountries: '目的地', recapCities: '都市', recapFav: 'お気に入りカテゴリ', recapBest: '最高評価', share: 'シェア', recapEmpty: '今年スポットを追加するとまとめが見られます。',
  translate: '翻訳', original: '原文を見る', transFail: '翻訳できませんでした', searchFail: '検索できません。もう一度お試しください。', back: '戻る', build3d: '3D', notifOn: '通知をオンにしました', notifDenied: '端末が通知を拒否しました', remindBody: 'すぐ近くです：', ago: '前', daysLeft: '日残り',
});
for (const k of Object.keys(T)) T[k][4] = JA[k] ?? null;
