// Shared catalog entries for the Shibuya area in Tokyo and Kanto.
const shibuyaUpdates = [
  [185,"bills 東急プラザ表参道","表参道の並木を眺めながら、リコッタパンケーキをふたりで一皿。","https://tblg.k-img.com/resize/660x370c/restaurant/images/Rvw/137560/137560174.jpg?token=3a4dbd5&api=v2","https://tabelog.com/tokyo/A1306/A130601/13139698/"],
  [186,"原宿餃子樓","パリッと焼いた餃子と、もっちりした水餃子を一皿ずつ頼んで食べ比べ。","https://tblg.k-img.com/restaurant/images/Rvw/156002/640x640_rect_156002688.jpg","https://tabelog.com/tokyo/A1306/A130601/13001284/"],
  [189,"ヒグマドーナッツ 表参道","揚げたてのドーナツに、隣のコーヒーカウンターで選んだ一杯を合わせて。","https://tblg.k-img.com/restaurant/images/Rvw/396377/640x640_rect_03981cb831d065800eba450a24d90d48.jpg","https://tabelog.com/tokyo/A1306/A130602/13226926/"],
  [195,"渋谷 松濤 we are the farm","松濤で野菜が主役の夕食。彩り豊かな野菜の盛り合わせを取り分けよう。","https://tblg.k-img.com/resize/660x370c/restaurant/images/Rvw/155345/155345709.jpg?token=2c87681&api=v2","https://tabelog.com/tokyo/A1303/A130301/13202879/"],
  [196,"渋谷 権八","円山町で炭火焼きの串とおそばを。カウンターからは焼き場の様子も。","https://tblg.k-img.com/resize/660x370c/restaurant/images/Rvw/68219/68219118.jpg?token=868cfc9&api=v2","https://tabelog.com/tokyo/A1303/A130301/13005404/"],
  [197,"THE THEATRE TABLE 渋谷","渋谷ヒカリエで観劇の前後に。天井の高いダイニングでパスタを楽しめる。","https://tblg.k-img.com/resize/660x370c/restaurant/images/Rvw/387449/2362fd9f41d92f8aeffc1337de5e46a7.jpg?token=c41ae33&api=v2","https://tabelog.com/tokyo/A1303/A130301/13137242/"],
  [198,"渋谷 カフェレガート","道玄坂の上にある高層階のダイニング。夜景と一緒にデザートまでゆっくり。","https://tblg.k-img.com/resize/660x370c/restaurant/images/Rvw/167201/5fe0f38f0847efc46402003588979c91.jpg?token=d32a354&api=v2","https://tabelog.com/tokyo/A1303/A130301/13005405/"],
  [199,"渋谷 牛かつもと村","衣の薄い牛かつを石盤で好みの焼き加減に。わさびを添えてご飯と一緒に。","https://tblg.k-img.com/restaurant/images/Rvw/20065/640x640_rect_20065366.jpg","https://tabelog.com/tokyo/A1303/A130301/13153853/"],
  [200,"and people jinnan","灯りがきらめく神南のカフェ。買い物帰りにピザやパスタを分け合って。","https://tblg.k-img.com/restaurant/images/Rvw/174678/640x640_rect_6f26921cd1304ad35475b9b4b27a23cd.jpg","https://tabelog.com/tokyo/A1303/A130301/13177650/"],
  [201,"宇田川カフェ","宇田川町の青い照明が目印。食事の後、もう少し話したいときの夜カフェに。","https://tblg.k-img.com/resize/660x370c/restaurant/images/Rvw/222209/1626c9c7af9202e8386fd803c9201715.jpg?token=c8dd341&api=v2","https://tabelog.com/tokyo/A1303/A130301/13020211/"],
  [202,"茶亭 羽當","棚いっぱいのカップが並ぶ喫茶店。深煎りのコーヒーにシフォンケーキを添えて。","https://tblg.k-img.com/restaurant/images/Rvw/271891/640x640_rect_44791d6876d3f14f85adc1da22b8099d.jpg","https://tabelog.com/tokyo/A1303/A130301/13001169/"],
  [203,"パンとエスプレッソとまちあわせ","宮下公園の散歩前に、パンとコーヒーでひと休み。甘いパンをひとつずつ選ぼう。","https://tblg.k-img.com/restaurant/images/Rvw/201785/dcb2801b8eb6b5a8af40a86db4393ae9.jpg","https://tabelog.com/tokyo/A1303/A130301/13247950/"],
  [204,"渋谷 西村フルーツパーラー","スクランブル交差点のそばで、旬の果物を使ったパフェを。季節ごとの違いも楽しみ。","https://tblg.k-img.com/restaurant/images/Rvw/93652/640x640_rect_93652516.jpg","https://tabelog.com/tokyo/A1303/A130301/13001901/"],
  [205,"SHIBUYA SKY","日没前に入って、街の明かりがともるまで空を眺めよう。屋上の開放状況は天候次第。","https://www.shibuya-scramble-square.com/sky/images/share_image.png","https://www.shibuya-scramble-square.com/sky/"],
  [206,"渋谷区立宮下公園","屋上の芝生ひろばでひと休み。緑のアーチの下を原宿方面へ歩くのもおすすめ。","https://www.seibu-la.co.jp/park/miyashita-park/wp-content/uploads/2020/07/img_facility_shiba.jpg","https://www.seibu-la.co.jp/park/miyashita-park/facility/"],
  [207,"渋谷PARCO","買い物の合間に、4階のPARCO",null,"https://shibuya.parco.jp/"],
  [208,"渋谷ヒカリエ","渋谷駅から直結。8階のギャラリーで展示を見て、気に入った作品の話をしよう。",null,"https://www.hikarie.jp/"],
  [211,"恵比寿焼肉 kintan","恵比寿で焼肉を囲む夜。タンや赤身を少しずつ焼きながら食べ比べよう。","https://tblg.k-img.com/resize/660x370c/restaurant/images/Rvw/377437/ab37835e690d17d34c5393c26ce46c21.jpg?token=55bdd03&api=v2","https://tabelog.com/tokyo/A1303/A130302/13157343/"],
  [212,"恵比寿 炭焼き かどた","お昼は炭火で香ばしく焼いた魚が主役。ご飯とお味噌汁の和定食を恵比寿で。","https://tblg.k-img.com/resize/660x370c/restaurant/images/Rvw/339887/5c8be0c350734be771f3f389b4e922d2.jpg?token=12ec70b&api=v2","https://tabelog.com/tokyo/A1303/A130302/13016622/"],
  [308,"CICADA","南青山の水辺のテラスが印象的。地中海料理の小皿を何品か選んでシェア。","https://tblg.k-img.com/resize/660x370c/restaurant/images/Rvw/301022/e08ce8ce5f0420e3819fbf8a571cbdde.jpg?token=9dbfcb9&api=v2","https://tabelog.com/tokyo/A1306/A130602/13004580/"],
  [309,"crisscross","木々に囲まれた中庭のカフェ。朝の散歩に合わせてバターミルクパンケーキを。","https://tblg.k-img.com/resize/660x370c/restaurant/images/Rvw/128578/128578246.jpg?token=025641e&api=v2","https://tabelog.com/tokyo/A1306/A130602/13148003/"],
  [460,"原宿餃子樓","パリッと焼いた餃子と、もっちりした水餃子を一皿ずつ頼んで食べ比べ。","https://tblg.k-img.com/restaurant/images/Rvw/56542/640x640_rect_56542781.jpg","https://tabelog.com/tokyo/A1306/A130601/13001284/"],
  [461,"THE ROASTERY BY NOZY COFFEE","キャットストリート沿いの焙煎所。豆を選んで、ふたりのコーヒーを飲み比べよう。","https://tblg.k-img.com/resize/660x370c/restaurant/images/Rvw/126885/126885544.jpg?token=8bebbb5&api=v2","https://tabelog.com/tokyo/A1303/A130301/13161140/"],
  [676,"麺散","神宮前で打ちたてのうどんを。卵を絡める釜玉と、さっぱりした冷たいうどんで迷いそう。","https://tblg.k-img.com/restaurant/images/Rvw/183742/640x640_rect_1fe92ad13d3119c2ec4b3fbfae79c149.jpg","https://tabelog.com/tokyo/A1306/A130601/13225567/"],
  [677,"JB’s TOKYO ミヤシタパーク店","丸いバンズの代わりに食パンでパティを挟む四角いバーガー。宮下公園でのランチに。","https://tblg.k-img.com/restaurant/images/Rvw/325430/640x640_rect_f0be864b18cc34c4140d6a7bf27df4eb.jpg","https://tabelog.com/tokyo/A1303/A130301/13288447/"],
  [678,"ピッツェリア カンテラ 原宿","原宿の街を見渡すテラスのあるピッツェリア。窯焼きのピザを熱いうちに分け合って。","https://tblg.k-img.com/resize/660x370c/restaurant/images/Rvw/160491/160491933.jpg?token=1fda251&api=v2","https://tabelog.com/tokyo/A1301/A130101/13180224/"],
  [680,"山下本気うどん 渋谷並木橋","並木橋で明太うどんを。白いクリームを少しずつ混ぜると、味わいがまろやかに。","https://tblg.k-img.com/resize/660x370c/restaurant/images/Rvw/245998/4ddb0ff80912ad829c4f083e158632fe.jpg?token=6a20f82&api=v2","https://tabelog.com/tokyo/A1303/A130301/13213686/"],
  [681,"センタービーフ 渋谷宮益坂店","宮益坂でがっつりランチ。ステーキをのせたご飯にバターを溶かして、ひと口目を。","https://tblg.k-img.com/restaurant/images/Rvw/312271/640x640_rect_1c4df9dee705f132b8166ebd21376515.jpg","https://tabelog.com/tokyo/A1303/A130301/13270005/"],
  [687,"I'm donut？グルテンフリー 渋谷青山通り","青山通り沿いのグルテンフリー専門店。生地の食感を楽しみながら、好きな味をひとつずつ。","https://tblg.k-img.com/restaurant/images/Rvw/244900/640x640_rect_a34b9bed661397b9112e62a41675fadf.jpg","https://tabelog.com/tokyo/A1303/A130301/13272709/"],
  [688,"GARIGUETTE 東京","焼きたてのパイでクリームを挟む大きなミルフィーユ。片手で持って頬張れる形も楽しい。","https://tblg.k-img.com/resize/660x370c/restaurant/images/Rvw/162987/7926c5a62344adc1daef541df5a3acae.jpg?token=8455f64&api=v2","https://tabelog.com/tokyo/A1306/A130602/13265019/"],
  [693,"ラルフズ コーヒー 表参道","表参道でひと休み。緑と白を基調にしたカフェで、ラテと甘い焼き菓子を。","https://tblg.k-img.com/resize/660x370c/restaurant/images/Rvw/310470/06998d226665962fc35703fed98a0d90.jpg?token=8fda6dd&api=v2","https://tabelog.com/tokyo/A1306/A130601/13227420/"],
  [694,"大王チーズ10円パン 渋谷店","大きな硬貨の形をした焼きたてのパン。半分に割って、中のチーズが伸びるところを写真に。","https://tblg.k-img.com/restaurant/images/Rvw/234400/640x640_rect_f64a3a19086a3960bc2b91967dd24a81.jpg","https://tabelog.com/tokyo/A1303/A130301/13276272/"],
  [698,"アンジェパティオ","南平台の一軒家でイタリアン。記念日には、落ち着いたダイニングでコースをゆっくり。","https://tblg.k-img.com/resize/660x370c/restaurant/images/Rvw/190720/e7edd5eab157c07dcf07d7e8c9a80ae9.jpg?token=c3cfd3e&api=v2","https://tabelog.com/tokyo/A1303/A130301/13007391/"],
  [699,"CÉ LA VI RESTAURANT & SKY BAR","渋谷駅前の高層階でモダンアジアン。窓の外の街を眺めながら、夕暮れからの食事に。","https://tblg.k-img.com/resize/660x370c/restaurant/images/Rvw/194170/c9b6182ecc72b190423cfe4e43b45720.jpg?token=af5fae4&api=v2","https://tabelog.com/tokyo/A1303/A130301/13241779/"],
  [707,"とうふ空野 渋谷","桜丘町で豆腐料理を囲む夜。木のぬくもりを感じる店内で、揚げ出し豆腐や小皿を。","https://tblg.k-img.com/restaurant/images/Rvw/3635/3635847.jpg","https://tabelog.com/tokyo/A1303/A130301/13005182/"],
  [714,"MERCER bis 渋谷","渋谷で手土産を選ぶなら、生クリームをまとったシフォンケーキを。家でふたりのおやつに。","https://tblg.k-img.com/restaurant/images/Rvw/380614/640x640_rect_e6d64a1692eed6565a380d5568a8d7ae.jpg","https://tabelog.com/tokyo/A1303/A130301/13259543/"],
  [727,"PARIYA 青山店","青山のデリで主菜と副菜を組み合わせてランチ。食後はショートケーキもチェック。","https://tblg.k-img.com/restaurant/images/Rvw/146542/640x640_rect_146542283.jpg","https://tabelog.com/tokyo/A1306/A130602/13007440/"],
  [732,"とんかつ まい泉 青山本店","表参道の裏通りでヒレかつを。散策のお供には、手軽につまめるヒレかつサンドも。","https://tblg.k-img.com/resize/660x370c/restaurant/images/Rvw/44380/44380938.jpg?token=f1d0b7c&api=v2","https://tabelog.com/tokyo/A1303/A130302/13001850/"],
  [733,"PIZZERIA SPONTINI カスケード原宿店","原宿駅近くでミラノ流の厚切りピザ。ふかふかの生地とカリッとした底の食感を楽しもう。","https://tblg.k-img.com/restaurant/images/Rvw/232659/640x640_rect_91ca267f0d56fc6e56be8445b39c6c7a.jpg","https://tabelog.com/tokyo/A1306/A130601/13188197/"],
  [734,"THE GREAT BURGER","神宮前のアメリカンダイナーで、香ばしく焼いたパティを挟んだバーガーとポテトを。","https://tblg.k-img.com/resize/660x370c/restaurant/images/Rvw/277031/27696e3de57cc7dbedbc58573fc5e275.jpg?token=e6b175e&api=v2","https://tabelog.com/tokyo/A1301/A130101/13042654/"],
  [740,"GOKU BURGER","表参道の路地で肉厚のハンバーガーを。野菜とパティを一緒に頬張ったら、ふたりで街歩きへ。","https://tblg.k-img.com/restaurant/images/Rvw/155108/155108039.jpg","https://tabelog.com/tokyo/A1306/A130602/13236739/"],
  [742,"熊だ","原宿のサーモン丼専門店。炙りはレモンと黒こしょうでも楽しめる。締めはお茶漬けに。","https://tblg.k-img.com/resize/660x370c/restaurant/images/Rvw/330769/107a1b4accd2ccc99c18d27f4a619058.jpg?token=a05cbb1&api=v2","https://tabelog.com/tokyo/A1306/A130601/13217565/"],
  [745,"lohasbeans coffee","骨董通りに入ってすぐのカフェ。朝はトーストとコーヒー、甘いものならクロワッサンのフレンチトーストを。","https://tblg.k-img.com/restaurant/images/Rvw/251765/640x640_rect_9edaf500a9f66fd3945adc7f02c5de7d.jpg","https://tabelog.com/tokyo/A1306/A130602/13210419/"],
  [746,"SOUND BAR HOWL","道玄坂の音楽バー。グラスを傾けながら、ふたりの好きな曲の話をしよう。","https://tblg.k-img.com/resize/660x370c/restaurant/images/Rvw/361187/41d77f5757c18bb6763b3b2e81af078c.jpg?token=ddcd2b3&api=v2","https://tabelog.com/tokyo/A1303/A130301/13267895/"],
  [747,"ANDs.","神泉駅近くでイタリアン。ワインに合う前菜を選んで、ふたりでゆっくり夕食を。","https://tblg.k-img.com/resize/660x370c/restaurant/images/Rvw/259481/f26ca57c5cf03e4aa54f4909f3925cbc.jpg?token=943204d&api=v2","https://tabelog.com/tokyo/A1303/A130301/13299567/"],
  [1039,"ME ME COFFEE","メッセージをドリンク名にして相手に贈れるカフェ。来店前にふたりのメニューを作って予約しよう。","https://tblg.k-img.com/restaurant/images/Rvw/345527/640x640_rect_6143cc0f62fd2c0e21c24470bc3b7d99.jpg","https://tabelog.com/tokyo/A1306/A130601/13319369/"]
];

// Check names so a changed import order cannot attach a photo to another spot.
for (const [i, name, description, photo, source] of shibuyaUpdates) {
  const row = data[i];
  if (row?.[2] !== name) continue;
  row[3] = description;
  if (photo) photos[i] = [photo, source];
  if (!row[4]) {
    row[4] = source;
    row[5] = "公式サイト";
  }
  if (name === "熊だ") {
    row[4] = "https://salmondon-kumada.foodre.jp/";
    row[5] = "公式サイト";
    meta[i][1] = "昼 1,000〜1,999円／夜 2,000〜2,999円";
  }
  if (name === "SHIBUYA SKY") {
    row[4] = "https://www.shibuya-scramble-square.com/sky/ticket/";
    const price = "大人窓口 3,000〜3,700円";
    meta[i] = [meta[i][0], price, 3];
    updates[i] = [3, price, false];
  }
}
