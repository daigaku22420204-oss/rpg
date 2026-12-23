/* ===================== マチモン データ ===================== */
/* タイプ */
const TYPES={
  fire:{n:"火",c:"#e2572b"}, water:{n:"水",c:"#2f7fd1"}, grass:{n:"草",c:"#3c9a4a"},
  thunder:{n:"雷",c:"#c99a06"}, earth:{n:"土",c:"#9a6b3f"}, wind:{n:"風",c:"#2f9c96"},
  normal:{n:"無",c:"#7a8494"}
};
/* 相性: 左のタイプは右のタイプに強い（1.5倍）。逆向きは0.67倍 */
const STRONG={
  fire:["grass","wind"], water:["fire","earth"], grass:["water","thunder"],
  thunder:["water","wind"], earth:["thunder","fire"], wind:["grass","earth"]
};
function typeMult(atk,def){
  if(!atk||atk==="normal")return 1;
  if((STRONG[atk]||[]).includes(def))return 1.5;
  if((STRONG[def]||[]).includes(atk))return 0.67;
  return 1;
}

/* 技
   pow:いりょく acc:命中 pp:使える回数 prio:先制
   eff:状態異常(burn やけど/para まひ/poison どく/sleep ねむり) ch:確率
   self/foe:能力変化 heal:回復割合 drain:吸収割合 recoil:反動 crit:急所率 */
const MOVES={
  tackle:{n:"たいあたり",t:"normal",pow:40,acc:100,pp:35},
  scratch:{n:"ひっかく",t:"normal",pow:40,acc:100,pp:35},
  quick:{n:"はやわざ",t:"normal",pow:40,acc:100,pp:20,prio:1,d:"かならず先に攻撃できる"},
  growl:{n:"おどかす",t:"normal",pow:0,acc:100,pp:25,foe:{a:-1},d:"相手のこうげきを下げる"},
  harden:{n:"かたくなる",t:"normal",pow:0,acc:0,pp:20,self:{d:1},d:"自分のぼうぎょを上げる"},
  focus:{n:"きあいだめ",t:"normal",pow:0,acc:0,pp:10,self:{a:2},d:"自分のこうげきをぐーんと上げる"},
  dash:{n:"ダッシュ",t:"normal",pow:0,acc:0,pp:15,self:{s:2},d:"自分のすばやさをぐーんと上げる"},
  rest:{n:"ひとやすみ",t:"normal",pow:0,acc:0,pp:5,heal:.5,d:"HPを半分回復する"},
  reckless:{n:"すてみアタック",t:"normal",pow:100,acc:95,pp:5,recoil:1/3,d:"強力だが自分も反動を受ける"},
  struggle:{n:"じたばた",t:"normal",pow:35,acc:100,pp:0,recoil:1/4,d:"技が出せないときの最後の手段"},

  ember:{n:"ひのこ",t:"fire",pow:40,acc:100,pp:25,eff:"burn",ch:10},
  firefang:{n:"ほのおのキバ",t:"fire",pow:65,acc:95,pp:15,eff:"burn",ch:10},
  burnbreath:{n:"やけつくいき",t:"fire",pow:0,acc:85,pp:10,eff:"burn",ch:100,d:"相手をやけどにする"},
  blaze:{n:"ほむら",t:"fire",pow:90,acc:100,pp:10,eff:"burn",ch:10},
  inferno:{n:"ばくえん",t:"fire",pow:130,acc:85,pp:5,self:{a:-1},d:"使うと自分のこうげきが下がる"},
  letter:{n:"あつあつレター",t:"fire",pow:70,acc:100,pp:15,eff:"burn",ch:30},
  lantern:{n:"ゆらめきび",t:"fire",pow:0,acc:100,pp:10,eff:"burn",ch:100,foe:{a:-1},d:"やけど＋こうげきを下げる"},
  glow:{n:"ほたるび",t:"fire",pow:0,acc:0,pp:5,heal:.5,self:{s:1},d:"HPを半分回復し、すばやさを上げる"},

  squirt:{n:"みずでっぽう",t:"water",pow:40,acc:100,pp:25},
  bubble:{n:"あわしぶき",t:"water",pow:65,acc:100,pp:15,foe:{s:-1},ch:30},
  moisture:{n:"うるおい",t:"water",pow:0,acc:0,pp:5,heal:.5,d:"HPを半分回復する"},
  torrent:{n:"だくりゅう",t:"water",pow:90,acc:85,pp:10},
  tsunami:{n:"おおつなみ",t:"water",pow:130,acc:80,pp:5},
  mist:{n:"きりさめ",t:"water",pow:60,acc:100,pp:15,foe:{a:-1},ch:40},
  izumi:{n:"いずみのめぐみ",t:"water",pow:100,acc:100,pp:5,drain:.5,d:"与えたダメージの半分を回復"},

  leaf:{n:"はっぱカッター",t:"grass",pow:50,acc:95,pp:25,crit:.2},
  absorb:{n:"すいとる",t:"grass",pow:40,acc:100,pp:20,drain:.5,d:"与えたダメージの半分を回復"},
  pollen:{n:"ねむりのかふん",t:"grass",pow:0,acc:75,pp:10,eff:"sleep",ch:100,d:"相手をねむらせる"},
  photo:{n:"こうごうせい",t:"grass",pow:0,acc:0,pp:5,heal:.5,d:"HPを半分回復する"},
  poison:{n:"どくのみ",t:"grass",pow:0,acc:90,pp:15,eff:"poison",ch:100,d:"相手をどくにする"},
  forest:{n:"もりのいかり",t:"grass",pow:90,acc:100,pp:10},
  jukai:{n:"じゅかいほう",t:"grass",pow:130,acc:85,pp:5,self:{a:-1},d:"使うと自分のこうげきが下がる"},
  mori:{n:"もりのさばき",t:"grass",pow:110,acc:90,pp:5,eff:"sleep",ch:20},

  zap:{n:"ピリピリ",t:"thunder",pow:40,acc:100,pp:25,eff:"para",ch:10},
  thunderkick:{n:"いなずまキック",t:"thunder",pow:70,acc:95,pp:15},
  net:{n:"でんじあみ",t:"thunder",pow:0,acc:90,pp:10,eff:"para",ch:100,d:"相手をまひさせる"},
  thunder:{n:"らいめい",t:"thunder",pow:90,acc:100,pp:10,eff:"para",ch:10},
  highvolt:{n:"こうあつほう",t:"thunder",pow:130,acc:80,pp:5},
  signal:{n:"あかしんごう",t:"thunder",pow:0,acc:100,pp:10,foe:{s:-2},d:"相手のすばやさをがくっと下げる"},
  kansei:{n:"だいかんせい",t:"thunder",pow:100,acc:100,pp:8,foe:{a:-1},ch:50},

  rock:{n:"いわおとし",t:"earth",pow:50,acc:90,pp:25},
  sand:{n:"すなけむり",t:"earth",pow:0,acc:100,pp:20,foe:{s:-1},d:"相手のすばやさを下げる"},
  quake:{n:"じならし",t:"earth",pow:60,acc:100,pp:20,foe:{s:-1},ch:100},
  boulder:{n:"がんせきおとし",t:"earth",pow:90,acc:90,pp:10},
  earthrage:{n:"だいちのいかり",t:"earth",pow:130,acc:85,pp:5,self:{s:-1},d:"使うと自分のすばやさが下がる"},
  manhole:{n:"ぐるぐるフタ",t:"earth",pow:70,acc:100,pp:15,self:{d:1},ch:30},
  yama:{n:"やまおろし",t:"earth",pow:110,acc:95,pp:5,foe:{s:-1},ch:100},

  gust:{n:"かぜおこし",t:"wind",pow:40,acc:100,pp:25},
  wingbeat:{n:"つばさうち",t:"wind",pow:60,acc:100,pp:20},
  tailwind:{n:"おいかぜ",t:"wind",pow:0,acc:0,pp:15,self:{s:2},d:"自分のすばやさをぐーんと上げる"},
  kamaitachi:{n:"かまいたち",t:"wind",pow:75,acc:95,pp:15,crit:.25,d:"急所に当たりやすい"},
  tornado:{n:"たつまき",t:"wind",pow:90,acc:90,pp:10},
  storm:{n:"ぼうふう",t:"wind",pow:130,acc:75,pp:5},
  wish:{n:"たなばたのねがい",t:"wind",pow:0,acc:0,pp:5,heal:.3,self:{s:1,a:1},d:"少し回復し、こうげきとすばやさを上げる"},
  juice:{n:"ひえひえジュース",t:"normal",pow:0,acc:0,pp:10,heal:.4,d:"HPを回復する"},
  grill:{n:"あつあつグリル",t:"fire",pow:60,acc:100,pp:15,eff:"burn",ch:20},
  sasakama:{n:"ささかまタックル",t:"water",pow:65,acc:100,pp:15,self:{d:1},ch:30},
  hagi:{n:"はぎのまい",t:"grass",pow:0,acc:0,pp:10,self:{a:1,s:1},d:"こうげきとすばやさを上げる"},
  suisui:{n:"すいすいダッシュ",t:"water",pow:40,acc:100,pp:20,prio:1,d:"かならず先に攻撃できる"},
  denpa:{n:"でんぱジャマ",t:"thunder",pow:55,acc:100,pp:15,eff:"para",ch:30},
  takoage:{n:"たこあげ",t:"wind",pow:70,acc:95,pp:15,self:{s:1},ch:30},
  kokeshi:{n:"こけしのまなざし",t:"grass",pow:0,acc:100,pp:15,foe:{a:-1,s:-1},d:"相手のこうげきとすばやさを下げる"},
  mikazuki:{n:"みかづきぎり",t:"earth",pow:80,acc:95,pp:10,crit:.3,d:"急所に当たりやすい"},
  cardboard:{n:"だんボールガード",t:"normal",pow:0,acc:0,pp:15,self:{d:2},d:"ぼうぎょをぐーんと上げる"},
  yahata:{n:"やはたのかぜ",t:"wind",pow:110,acc:95,pp:5,self:{s:1},ch:50},
  shio:{n:"しおがまのしお",t:"water",pow:100,acc:100,pp:5,drain:.3,d:"与えたダメージの一部を回復"},
  gongen:{n:"ごんげんらい",t:"thunder",pow:110,acc:90,pp:5,eff:"para",ch:30},
  hibuse:{n:"ひぶせのほむら",t:"fire",pow:110,acc:95,pp:5,self:{d:1},ch:50},
  aoba:{n:"あおばじょうへき",t:"earth",pow:100,acc:100,pp:5,self:{d:1},ch:100},
  inishie:{n:"いにしえのみやこ",t:"earth",pow:100,acc:95,pp:5,foe:{a:-1},ch:50},
  namiki:{n:"けやきなみき",t:"grass",pow:110,acc:95,pp:5,eff:"sleep",ch:20},
  pageant:{n:"ひかりのページェント",t:"thunder",pow:85,acc:100,pp:10,eff:"para",ch:20},
  komainu:{n:"こまいぬとっしん",t:"earth",pow:75,acc:95,pp:15,self:{d:1},ch:30},
  kitsunebi:{n:"きつねび",t:"fire",pow:60,acc:100,pp:15,eff:"burn",ch:30},
  shimenawa:{n:"しめなわしばり",t:"grass",pow:0,acc:90,pp:10,foe:{s:-2},d:"相手のすばやさをがくっと下げる"},
  omamori:{n:"おまもりパワー",t:"normal",pow:0,acc:0,pp:10,heal:.35,self:{d:1},d:"少し回復し、ぼうぎょを上げる"},
  kagura:{n:"かぐらのまい",t:"wind",pow:75,acc:95,pp:10,self:{s:1},ch:50},
  suzunone:{n:"すずのね",t:"thunder",pow:60,acc:100,pp:15,eff:"para",ch:30},
  pokupoku:{n:"ぽくぽく",t:"earth",pow:0,acc:80,pp:10,eff:"sleep",ch:100,d:"相手をねむらせる"},
  jizo:{n:"じぞうのまもり",t:"earth",pow:0,acc:0,pp:5,heal:.5,d:"HPを半分回復する"},
  keyaki:{n:"けやきおろし",t:"grass",pow:70,acc:95,pp:15,foe:{s:-1},ch:30},
  ginnan:{n:"ぎんなんばくだん",t:"grass",pow:75,acc:90,pp:10,eff:"poison",ch:30},
  haniwa:{n:"はにわビーム",t:"earth",pow:65,acc:100,pp:15,foe:{d:-1},ch:30},
  slide:{n:"ペンギンスライド",t:"water",pow:50,acc:100,pp:15,prio:1,d:"かならず先に攻撃できる"},
  hoya:{n:"ホヤしぶき",t:"water",pow:65,acc:100,pp:15,foe:{a:-1},ch:30},
  zunda:{n:"ずんだアタック",t:"grass",pow:60,acc:100,pp:15,drain:.3,d:"与えたダメージの一部を回復"},
  yamabiko:{n:"こだまがえし",t:"wind",pow:65,acc:100,pp:15,foe:{s:-1},ch:30},
  kamoshika:{n:"カモシカずつき",t:"earth",pow:75,acc:95,pp:15},
  kaki:{n:"かきのから",t:"water",pow:0,acc:0,pp:10,self:{d:2},d:"ぼうぎょをぐーんと上げる"}
};
/* タイプごとの覚える技（レベル順） */
const POOL={
  fire:[[1,"tackle"],[1,"ember"],[5,"growl"],[9,"firefang"],[13,"burnbreath"],[18,"focus"],[23,"blaze"],[34,"inferno"]],
  water:[[1,"tackle"],[1,"squirt"],[5,"harden"],[9,"bubble"],[13,"moisture"],[18,"quick"],[23,"torrent"],[34,"tsunami"]],
  grass:[[1,"tackle"],[1,"leaf"],[5,"absorb"],[9,"pollen"],[13,"photo"],[18,"harden"],[23,"forest"],[34,"jukai"]],
  thunder:[[1,"scratch"],[1,"zap"],[5,"quick"],[9,"thunderkick"],[13,"net"],[18,"dash"],[23,"thunder"],[34,"highvolt"]],
  earth:[[1,"tackle"],[1,"rock"],[5,"harden"],[9,"sand"],[13,"quake"],[18,"focus"],[23,"boulder"],[34,"earthrage"]],
  normal:[[1,"tackle"],[1,"scratch"],[5,"growl"],[9,"quick"],[13,"harden"],[18,"focus"],[23,"rest"],[34,"reckless"]],
  wind:[[1,"scratch"],[1,"gust"],[5,"quick"],[9,"wingbeat"],[13,"tailwind"],[18,"kamaitachi"],[23,"tornado"],[34,"storm"]]
};

/* モンスター
   stage: 1=たまご/野生の基本形 2=進化 3=最終 / boss=ボス専用
   evo: {to, lv, time:"day"|"night"} または {to, item:"star"}
   sp: ドット絵の部品（body / back / front / face / pal） */
const SP={};
function S(id,name,type,stage,b,sp,desc,o){SP[id]=Object.assign({id,name,type,stage,base:{h:b[0],a:b[1],d:b[2],s:b[3]},sp,desc,evo:[],extra:[]},o||{});}
// ---- 火
S("hinoko","ヒノコ","fire",1,[40,52,40,58],{body:"round",back:["flame"],front:["belly","feet"],pal:{a:"#f28a3c",b:"#e2572b",c:"#ffd34d"}},
 "焚き火のそばで生まれる小さな火の玉。昼に育つとカエンジシ、夜に育つとヨイボタルになる。",{evo:[{to:"kaenjishi",lv:14,time:"day"},{to:"yoibotaru",lv:14,time:"night"}]});
S("kaenjishi","カエンジシ","fire",2,[62,78,58,72],{body:"round",back:["mane","ears"],front:["belly","feet"],pal:{a:"#f2a04a",b:"#e2572b",c:"#ffd34d"}},
 "たてがみの炎で夜の路地を明るく照らす。",{evo:[{to:"gouenou",lv:30}]});
S("gouenou","ゴウエンオウ","fire",3,[84,106,76,92],{body:"round",back:["mane","flame"],front:["belly","feet","crown"],face:"angry",pal:{a:"#e8873a",b:"#c0392b",c:"#ffd34d"}},
 "炎の王。ほえると商店街の看板が一斉に光る。",{extra:[[30,"inferno"]]});
S("yoibotaru","ヨイボタル","fire",2,[58,70,55,88],{body:"round",back:["wings","antenna"],front:["glowtail"],face:"sleepy",pal:{a:"#4a3f6b",b:"#8fd3ff",c:"#ffe066"}},
 "夜の川辺をふわりと飛ぶ。おしりの灯りで仲間と話す。",{extra:[[14,"glow"]]});
S("poston","ポストン","fire",1,[55,48,62,35],{body:"box",front:["slot","feet","lid"],pal:{a:"#d93a2b",b:"#9e2a1f",c:"#ffffff"}},
 "町角に立つ赤いモンスター。体はいつもほんのり温かい。",{evo:[{to:"postking",lv:20}],extra:[[7,"letter"]]});
S("postking","ポストキング","fire",2,[82,74,94,46],{body:"box",front:["slot","feet","crown"],face:"angry",pal:{a:"#c8302a",b:"#8a2219",c:"#ffffff"}},
 "町じゅうの手紙を守る王さま。",{extra:[[7,"letter"]]});
S("chouchin","チョウチン","fire",1,[48,58,45,62],{body:"lantern",front:["stripes"],face:"sleepy",pal:{a:"#f6d36b",b:"#b33a2b",c:"#e2572b"}},
 "夜の宿場町にだけ灯る。ほしのかけらで進化する。",{evo:[{to:"oochouchin",item:"star"}],extra:[[1,"lantern"]],special:true});
S("oochouchin","オオチョウチン","fire",2,[72,90,64,82],{body:"lantern",back:["flame"],front:["stripes"],face:"angry",pal:{a:"#ffd34d",b:"#9e2a1f",c:"#e2572b"}},
 "祭りの夜、町を一晩じゅう照らし続ける。",{extra:[[1,"lantern"]]});
// ---- 水
S("shizuku","シズク","water",1,[50,44,52,46],{body:"drop",front:["belly"],pal:{a:"#5aa8ea",b:"#2f7fd1",c:"#bfe4ff"}},
 "雨上がりの水たまりにいる。昼に育つとタキノオー、夜に育つとキリサメになる。",{evo:[{to:"takinoo",lv:14,time:"day"},{to:"kirisame",lv:14,time:"night"}]});
S("takinoo","タキノオー","water",2,[74,64,74,56],{body:"whale",back:["spout"],front:["belly"],pal:{a:"#2f7fd1",b:"#bfe4ff",c:"#8ec9f5"}},
 "川沿いを悠々と泳ぎ、背中から水を噴き上げる。",{evo:[{to:"nanakitaryu",lv:30}]});
S("nanakitaryu","ナナキタリュウ","water",3,[96,90,90,74],{body:"tall",back:["horns","fins"],front:["belly","crown"],face:"angry",pal:{a:"#2f7fd1",b:"#8ec9f5",c:"#bfe4ff"}},
 "七北田川の流れを守る竜。大雨の日にだけ姿を見せる。",{extra:[[30,"tsunami"]]});
S("kirisame","キリサメ","water",2,[64,66,60,76],{body:"cloud",front:["rain"],face:"sleepy",pal:{a:"#e6edf5",b:"#8aa3bf",c:"#5aa8ea"}},
 "夜明け前の霧の中に浮かぶ。",{extra:[[14,"mist"]]});
S("jaguchin","ジャグチン","water",1,[52,50,58,40],{body:"tall",back:["handle"],front:["belly"],pal:{a:"#b9c3cf",b:"#2f7fd1",c:"#e8eef4"}},
 "公園の水飲み場で生まれる。頭のハンドルをひねると水が出る。",{evo:[{to:"suidoon",lv:18}]});
S("suidoon","スイドーン","water",2,[80,70,84,50],{body:"box",back:["handle"],front:["belly","arms"],face:"angry",pal:{a:"#9aa6b4",b:"#2f7fd1",c:"#e8eef4"}},
 "給水塔のように大きな体に水をたくわえている。");
S("kawauson","カワウソン","water",1,[48,54,44,62],{body:"round",back:["ears","tail"],front:["belly","feet"],pal:{a:"#8a6a4a",b:"#5e4630",c:"#e8d6bd"}},
 "川原で石を集めて遊ぶ。",{evo:[{to:"seseragi",lv:20}]});
S("seseragi","セセラギ","water",2,[70,82,62,88],{body:"tall",back:["ears","tail","fins"],front:["belly"],pal:{a:"#7a5c3e",b:"#2f7fd1",c:"#e8d6bd"}},
 "せせらぎの音にまぎれて素早く泳ぐ。");
// ---- 草
S("mebuki","メブキ","grass",1,[46,48,50,52],{body:"round",back:["leaf"],front:["feet"],pal:{a:"#7cc35a",b:"#3c9a4a",c:"#f0e58a"}},
 "公園の植え込みでひなたぼっこ。昼に育つとコダマギ、夜に育つとハナヨイになる。",{evo:[{to:"kodamagi",lv:14,time:"day"},{to:"hanayoi",lv:14,time:"night"}]});
S("kodamagi","コダマギ","grass",2,[72,68,80,46],{body:"tree",front:["feet"],pal:{a:"#9a6b3f",b:"#7a5232",c:"#3c9a4a"}},
 "古い街路樹に宿り、通りを見守っている。",{evo:[{to:"keyakingu",lv:30}]});
S("keyakingu","ケヤキング","grass",3,[98,90,100,52],{body:"tree",front:["feet","crown"],face:"angry",pal:{a:"#8a5c33",b:"#6e4422",c:"#2e8a3e"}},
 "杜の都のケヤキ並木の主。秋には葉を金色に変える。",{extra:[[30,"jukai"]]});
S("hanayoi","ハナヨイ","grass",2,[60,66,58,82],{body:"round",back:["flower"],front:["feet"],face:"sleepy",pal:{a:"#f3b6c8",b:"#c94f7c",c:"#fff3b0"}},
 "夜にだけ花を開く。香りをかぐと眠くなる。",{extra:[[14,"pollen"]]});
S("donguri","ドングリン","grass",1,[50,52,56,38],{body:"round",front:["cap","feet"],pal:{a:"#c48a4e",b:"#6e4422",c:"#e8c07a"}},
 "雑木林でころころ転がっている。",{evo:[{to:"kunugibo",lv:16}]});
S("kunugibo","クヌギボウ","grass",2,[76,78,86,44],{body:"tall",front:["cap","arms","feet"],face:"angry",pal:{a:"#b5773a",b:"#5e3a1c",c:"#e8c07a"}},
 "どんぐりの帽子をかぶった森の番人。");
S("sayamaru","サヤマル","grass",1,[44,50,44,60],{body:"wide",front:["spots","feet"],pal:{a:"#8fd16a",b:"#4e9a3a",c:"#c8f0a0"}},
 "畑の近くに出る。おなかの中に豆が三つ入っている。",{evo:[{to:"sayaou",lv:18}],extra:[[7,"poison"]]});
S("sayaou","サヤオウ","grass",2,[68,80,62,84],{body:"wide",back:["horns"],front:["spots","feet"],face:"angry",pal:{a:"#6fbf4a",b:"#3a7f2a",c:"#c8f0a0"}},
 "さやの角で敵を弾き飛ばす。",{extra:[[7,"poison"]]});
// ---- 雷
S("piritto","ピリット","thunder",1,[38,56,34,78],{body:"round",back:["bolt"],front:["belly","feet"],pal:{a:"#ffd34d",b:"#c99a06",c:"#fff3b0"}},
 "電線の上でパチパチ遊ぶ。近づくと髪の毛がふわっと逆立つ。",{evo:[{to:"denchu",lv:16}]});
S("denchu","デンチュウ","thunder",2,[62,76,60,84],{body:"pole",front:["arms"],pal:{a:"#ffd34d",b:"#8a8f98",c:"#e2572b"}},
 "電柱にそっくり。夜中に少しずつ場所を変えている。",{evo:[{to:"kouatsuo",lv:30}]});
S("kouatsuo","コウアツオー","thunder",3,[82,106,72,106],{body:"pole",back:["bolt"],front:["arms","crown"],face:"angry",pal:{a:"#ffd34d",b:"#5e6670",c:"#e2572b"}},
 "町じゅうの電気を操る。怒ると信号がすべて黄色になる。",{extra:[[30,"highvolt"]]});
S("shingo","シンゴー","thunder",1,[52,48,58,50],{body:"signal",pal:{a:"#e8eef4",b:"#3a4352",c:"#ffffff"}},
 "交差点にいる。赤・黄・青で気分が変わる。",{evo:[{to:"shigunaruo",lv:20}],extra:[[6,"signal"]]});
S("shigunaruo","シグナルオー","thunder",2,[78,74,84,72],{body:"signal",front:["arms","crown"],face:"angry",pal:{a:"#e8eef4",b:"#2a313d",c:"#ffffff"}},
 "大通りの交通を仕切る。",{extra:[[6,"signal"]]});
S("jihankin","ジハンキン","thunder",1,[72,50,72,30],{body:"vend",pal:{a:"#2f7fd1",b:"#1c4f8a",c:"#bfe4ff"}},
 "駅前でじっと立っている。冷たいジュースで仲間を元気にする。",{extra:[[5,"juice"]],special:true});
// ---- 土
S("goroishi","ゴロイシ","earth",1,[54,58,72,24],{body:"rock",pal:{a:"#a89a88",b:"#7d7062",c:"#cfc5b6"}},
 "石垣や駐車場の隅でじっとしている。たまに転がって移動する。",{evo:[{to:"ishigakin",lv:16}]});
S("ishigakin","イシガキン","earth",2,[76,82,98,30],{body:"box",front:["bricks","feet"],face:"angry",pal:{a:"#b0a596",b:"#7d7062",c:"#d8d0c4"}},
 "古い石垣と一体になって眠っている。",{evo:[{to:"tateishio",lv:30}]});
S("tateishio","タテイシオー","earth",3,[100,106,122,34],{body:"tall",front:["bricks","arms","crown"],face:"angry",pal:{a:"#9a8e7e",b:"#5e5448",c:"#cfc5b6"}},
 "山の神さまと呼ばれる大岩のモンスター。",{extra:[[30,"earthrage"]]});
S("manho","マンホ","earth",1,[62,52,66,36],{body:"disk",front:["grid"],pal:{a:"#6f7782",b:"#4a515b",c:"#a3abb5"}},
 "道路の下から顔を出す。フタの模様は住んでいる町ごとにちがう。",{evo:[{to:"oomanho",lv:20}],extra:[[7,"manhole"]]});
S("oomanho","オオマンホ","earth",2,[88,74,96,46],{body:"disk",back:["horns"],front:["grid"],face:"angry",pal:{a:"#5f6772",b:"#3a4048",c:"#a3abb5"}},
 "地下の水路をすべて知っている。",{extra:[[7,"manhole"]]});
S("mogurin","モグリン","earth",1,[48,58,46,46],{body:"round",front:["belly","claws"],face:"sleepy",pal:{a:"#6b5b70",b:"#3e3442",c:"#f2a8a8"}},
 "夜になると土の中から出てくる。",{evo:[{to:"horizaemon",lv:18}]});
S("horizaemon","ホリザエモン","earth",2,[72,88,66,62],{body:"round",front:["belly","claws","hardhat"],pal:{a:"#6b5b70",b:"#f2c230",c:"#f2a8a8"}},
 "工事現場のヘルメットがお気に入り。");
// ---- 風
S("suzumen","スズメン","wind",1,[40,48,38,64],{body:"bird",back:["wings"],front:["belly","feet"],pal:{a:"#b5865a",b:"#6e4a2e",c:"#f3e6cf"}},
 "電線に並んでおしゃべりしている。",{evo:[{to:"kazetsubame",lv:16}]});
S("kazetsubame","カゼツバメ","wind",2,[60,72,55,96],{body:"bird",back:["wings","tail"],front:["belly","feet"],pal:{a:"#2f4a6b",b:"#1c2738",c:"#f3e6cf"}},
 "駅の軒下に巣を作る。",{evo:[{to:"hayateou",lv:30}]});
S("hayateou","ハヤテオウ","wind",3,[80,98,70,122],{body:"bird",back:["wings","tail"],front:["belly","feet","crown"],face:"angry",pal:{a:"#2f9c96",b:"#1c5f5b",c:"#f3e6cf"}},
 "はやての王。泉ヶ岳から町まで一瞬で飛んでくる。",{extra:[[30,"storm"]]});
S("binibukuro","ビニブクロ","wind",1,[44,40,40,70],{body:"bag",pal:{a:"#eef2f6",b:"#b9c3cf",c:"#ffffff"}},
 "風に乗ってふわふわ飛んでくる。",{evo:[{to:"tsumuji",lv:18}]});
S("tsumuji","ツムジ","wind",2,[64,72,58,94],{body:"drop",back:["wings"],front:["swirl"],pal:{a:"#bfeeea",b:"#2f9c96",c:"#ffffff"}},
 "つむじ風の中心にいる。");
S("tanabatan","タナバタン","wind",1,[56,56,56,72],{body:"round",back:["streamers","star"],front:["feet"],pal:{a:"#f3b6c8",b:"#2f9c96",c:"#f2c230"}},
 "七夕飾りから生まれた。ほしのかけらで進化する。",{evo:[{to:"fukinagashi",item:"star"}],extra:[[1,"wish"]],special:true});
S("fukinagashi","フキナガシヒメ","wind",2,[84,86,80,104],{body:"tall",back:["streamers","star"],front:["crown"],pal:{a:"#f3b6c8",b:"#e2572b",c:"#2f9c96"}},
 "七夕の夜、吹き流しをなびかせて空を舞う。",{extra:[[1,"wish"]]});
// ---- 仙台・町のなかま（追加）
S("gyutan","ギュウタン","fire",1,[50,58,44,50],{body:"wide",front:["grill","feet"],pal:{a:"#e89a9a",b:"#8a3a2a",c:"#f6c6c6"}},
 "香ばしいにおいに誘われて生まれた。体の焼き目が自慢。",{evo:[{to:"gokujotan",lv:20}],extra:[[8,"grill"]]});
S("gokujotan","ゴクジョウタン","fire",2,[76,88,64,66],{body:"wide",back:["flame"],front:["grill","feet"],face:"angry",pal:{a:"#d97f7f",b:"#6e2a1c",c:"#f6c6c6"}},
 "厚切りの体から、ジュウジュウと熱い音がする。",{extra:[[8,"grill"]]});
S("sasakaman","ササカマン","water",1,[56,48,58,44],{body:"tall",front:["sear","feet"],pal:{a:"#fbf6ea",b:"#c48a4e",c:"#e8d9b8"}},
 "港町からやってきた。笹の葉の形がチャームポイント。",{evo:[{to:"sasakaking",lv:20}],extra:[[8,"sasakama"]]});
S("sasakaking","ササカマキング","water",2,[82,72,88,58],{body:"tall",front:["sear","arms","crown"],face:"angry",pal:{a:"#fbf3e0",b:"#a8703a",c:"#e8d9b8"}},
 "焼き色の濃さが強さの証。",{extra:[[8,"sasakama"]]});
S("hagino","ハギノン","grass",1,[44,50,46,62],{body:"round",back:["flower"],front:["feet"],pal:{a:"#c9a0dc",b:"#8e4fb5",c:"#fff3f8"}},
 "秋の野原に咲く萩の花から生まれた。",{evo:[{to:"haginohime",lv:18}],extra:[[10,"hagi"]]});
S("haginohime","ハギノヒメ","grass",2,[66,74,64,92],{body:"tall",back:["flower","streamers"],front:["arms"],pal:{a:"#d8b4e8",b:"#8e4fb5",c:"#fff3f8"}},
 "花びらをまき散らしながら舞う。",{extra:[[10,"hagi"]]});
S("amenbon","アメンボン","water",1,[38,46,36,82],{body:"wide",back:["legs"],pal:{a:"#5e6a78",b:"#2a313d",c:"#bfe4ff"}},
 "池の水面をすいすい走る。",{evo:[{to:"suisuio",lv:16}],extra:[[5,"suisui"]]});
S("suisuio","スイスイオー","water",2,[58,72,52,112],{body:"wide",back:["legs","fins"],face:"angry",pal:{a:"#3a4a5c",b:"#1c2738",c:"#8ec9f5"}},
 "川の流れより速く水面を駆ける。",{extra:[[5,"suisui"]]});
S("sumahon","スマホン","thunder",1,[46,52,44,66],{body:"phone",pal:{a:"#2a313d",b:"#1c2738",c:"#8fd3ff"}},
 "落とし物のスマホに電気が宿った。画面に顔が映る。",{evo:[{to:"tabureon",lv:20}],extra:[[8,"denpa"]]});
S("tabureon","タブレオン","thunder",2,[72,86,64,88],{body:"phone",front:["arms"],face:"angry",pal:{a:"#3a4352",b:"#1c2738",c:"#c8f0ff"}},
 "大きな画面で相手の動きを読む。",{extra:[[8,"denpa"]]});
S("takoagen","タコアゲン","wind",1,[42,50,40,74],{body:"kite",back:["kitetail"],pal:{a:"#e2572b",b:"#f2c230",c:"#ffffff"}},
 "河川敷の空に揚がっている。糸が切れると自由に飛び回る。",{evo:[{to:"oodako",lv:18}],extra:[[9,"takoage"]]});
S("oodako","オオダコ","wind",2,[66,80,60,102],{body:"kite",back:["kitetail"],front:["crown"],face:"angry",pal:{a:"#2f7fd1",b:"#e2572b",c:"#ffffff"}},
 "正月の空を支配する大凧。",{extra:[[9,"takoage"]]});
S("kokeshin","コケシン","grass",1,[52,46,56,50],{body:"kokeshi",pal:{a:"#f6dcc0",b:"#c0392b",c:"#1c2738"}},
 "温泉街のお土産屋から抜け出した木のモンスター。",{evo:[{to:"narukokeshi",lv:20}],extra:[[7,"kokeshi"]]});
S("narukokeshi","ナルコケシ","grass",2,[80,72,86,70],{body:"kokeshi",front:["stripes"],face:"sleepy",pal:{a:"#f6dcc0",b:"#3c9a4a",c:"#1c2738"}},
 "首を回すとキュッと鳴る。その音で仲間を呼ぶ。",{extra:[[7,"kokeshi"]]});
S("mikazukin","ミカヅキン","earth",1,[50,62,58,44],{body:"round",back:["crescent"],front:["belly","feet"],pal:{a:"#3a3350",b:"#1c2738",c:"#8a7f9a"}},
 "三日月の飾りをつけた小さな武者。夜の城跡に出る。",{evo:[{to:"datekabuto",lv:18}],extra:[[12,"mikazuki"]]});
S("datekabuto","ダテカブト","earth",2,[72,92,84,60],{body:"box",back:["crescent"],front:["arms","feet"],face:"angry",pal:{a:"#2a2540",b:"#14101f",c:"#8a7f9a"}},
 "大きな三日月の兜がトレードマーク。",{evo:[{to:"dokuganryu",lv:32}],extra:[[12,"mikazuki"]]});
S("dokuganryu","ドクガンリュウ","earth",3,[94,118,98,86],{body:"tall",back:["crescent","horns"],front:["arms","belly"],face:"angry",pal:{a:"#2a2540",b:"#14101f",c:"#c9b98a"}},
 "片目で全てを見通すと言われる竜の武者。",{extra:[[12,"mikazuki"],[30,"earthrage"]]});
S("danbon","ダンボン","earth",1,[60,44,64,34],{body:"box",front:["tape","feet"],pal:{a:"#c8a06a",b:"#8a6a3a",c:"#e8d0a0"}},
 "引っ越しの日に生まれる。中に入るのが好き。",{evo:[{to:"danbolt",lv:20}],extra:[[6,"cardboard"]]});
S("danbolt","ダンボルト","earth",2,[86,68,98,44],{body:"box",front:["tape","arms","feet"],face:"angry",pal:{a:"#b8905a",b:"#6e5230",c:"#e8d0a0"}},
 "何枚も重ねた体はとても頑丈。",{extra:[[6,"cardboard"]]});
// ---- 神社・お寺のなかま
S("komainu","コマイヌ","earth",1,[56,60,62,48],{body:"round",back:["mane"],front:["feet"],pal:{a:"#d9cdb0",b:"#8a7a5a",c:"#f3ead6"}},
 "神社の入り口を守る石の獣が動き出した。",{evo:[{to:"shishiou",lv:22}],extra:[[9,"komainu"]]});
S("shishiou","シシオウ","earth",2,[86,92,94,62],{body:"round",back:["mane","horns"],front:["feet","claws"],face:"angry",pal:{a:"#c9b98a",b:"#6e5a30",c:"#f3ead6"}},
 "阿吽の息で神域を守る獅子の王。",{extra:[[9,"komainu"]]});
S("oinari","オイナリ","fire",1,[44,56,42,70],{body:"round",back:["ears","foxtail"],front:["feet"],pal:{a:"#f3e6cf",b:"#e2572b",c:"#ffffff"}},
 "お稲荷さんの赤い鳥居の陰にいる子ギツネ。夜にだけ進化する。",{evo:[{to:"tenko",lv:22,time:"night"}],extra:[[7,"kitsunebi"]]});
S("tenko","テンコ","fire",2,[70,90,64,104],{body:"tall",back:["ears","foxtail","halo"],front:["arms"],pal:{a:"#fff6e0",b:"#e2572b",c:"#f2c230"}},
 "夜空を駆ける天の狐。尾の先に狐火をともす。",{extra:[[7,"kitsunebi"]]});
S("shimenawa","シメナワン","grass",1,[58,48,60,40],{body:"wide",front:["rope","shide"],pal:{a:"#e8d9a8",b:"#a8874a",c:"#d9c07a"}},
 "ご神木に巻かれたしめ縄が、長い年月で命を得た。",{evo:[{to:"oshimenawa",lv:24}],extra:[[8,"shimenawa"]]});
S("oshimenawa","オオシメナワ","grass",2,[96,70,96,46],{body:"wide",back:["horns"],front:["rope","shide","feet"],face:"angry",pal:{a:"#e0cc8a",b:"#7a5f2a",c:"#d9c07a"}},
 "大社の拝殿にかかる大しめ縄。どっしり動かない。",{extra:[[8,"shimenawa"]]});
S("omamorin","オマモリン","normal",1,[60,44,58,50],{body:"bag",front:["slot"],pal:{a:"#c0392b",b:"#f2c230",c:"#ffffff"}},
 "神社のお守りから生まれた。そばにいると不思議と運がいい。",{extra:[[6,"omamori"]]});
S("mikomiko","ミコミコ","wind",1,[50,50,50,72],{body:"tall",back:["streamers"],front:["bib"],pal:{a:"#ffffff",b:"#c0392b",c:"#f3b6c8"}},
 "神楽の鈴の音に合わせて舞う。",{evo:[{to:"kaguramai",lv:25}],extra:[[10,"kagura"]]});
S("kaguramai","カグラマイ","wind",2,[74,80,70,104],{body:"tall",back:["streamers","halo"],front:["bib","crown"],pal:{a:"#ffffff",b:"#c0392b",c:"#f2c230"}},
 "祭りの夜、神楽殿で舞い続ける。",{extra:[[10,"kagura"]]});
S("suzurin","スズリン","thunder",1,[48,54,48,66],{body:"bell",pal:{a:"#f2c230",b:"#a8741a",c:"#fff3b0"}},
 "拝殿の大きな鈴。鳴らすとピリッと電気が走る。",{extra:[[7,"suzunone"]]});
S("mokugyon","モクギョン","earth",1,[62,46,66,36],{body:"round",front:["stripes"],face:"sleepy",pal:{a:"#a8642a",b:"#6e3a14",c:"#d9a066"}},
 "お寺の木魚。ぽくぽくと叩かれるうちに眠くなる。",{extra:[[8,"pokupoku"]]});
S("jizon","ジゾン","earth",1,[64,44,64,34],{body:"tall",front:["bib"],face:"sleepy",pal:{a:"#a8aeb5",b:"#6f7c8c",c:"#d5dae0"}},
 "道ばたで町を見守るお地蔵さま。旅人をそっと癒す。",{extra:[[6,"jizo"]]});
// ---- 並木道・史跡・山・海のなかま
S("keyakids","ケヤキッズ","grass",1,[50,52,50,58],{body:"tree",front:["feet"],pal:{a:"#6e4422",b:"#4e3018",c:"#5aa84a"}},
 "杜の都の並木道で育ったケヤキの子。昼と夜で進化先が変わる。",{evo:[{to:"keyaking",lv:22,time:"day"},{to:"hikarinoki",lv:22,time:"night"}],extra:[[9,"keyaki"]]});
S("keyaking","ケヤキング","grass",2,[90,84,84,56],{body:"tree",back:["horns"],front:["feet","crown"],face:"angry",pal:{a:"#6e4422",b:"#4e3018",c:"#3c8a3a"}},
 "定禅寺通の木陰を守る大ケヤキ。",{extra:[[9,"keyaki"]]});
S("hikarinoki","ヒカリノキ","thunder",2,[74,90,70,80],{body:"tree",front:["lights","feet"],pal:{a:"#5a3a1a",b:"#3a2410",c:"#2a3a5a"}},
 "冬の夜、無数の光をまとって通りを照らす。",{extra:[[9,"keyaki"],[20,"pageant"]]});
S("ichoun","イチョウン","grass",1,[60,66,56,50],{body:"fan",pal:{a:"#f2c230",b:"#8a6a1a",c:"#fff3b0"}},
 "広瀬通のイチョウ並木にいる。秋になると黄金に光る。",{extra:[[10,"ginnan"]]});
S("haniwan","ハニワン","earth",1,[52,56,58,46],{body:"haniwa",pal:{a:"#d9895a",b:"#9a5530",c:"#f0b48a"}},
 "古墳や城跡の土の中から出てきた。",{evo:[{to:"haniwasho",lv:26}],extra:[[9,"haniwa"]]});
S("haniwasho","ハニワショウグン","earth",2,[82,92,90,58],{body:"haniwa",back:["horns"],front:["crown"],face:"angry",pal:{a:"#c9794a",b:"#7a4020",c:"#f0b48a"}},
 "いにしえの都を守っていた兵の姿と言われる。",{extra:[[9,"haniwa"]]});
S("penpen","ペンペン","water",1,[48,50,48,64],{body:"bird",front:["belly","feet"],pal:{a:"#2a313d",b:"#1c2738",c:"#ffffff"}},
 "水族館から散歩に出てきたペンギンの子。",{evo:[{to:"kouteipen",lv:26}],extra:[[7,"slide"]]});
S("kouteipen","コウテイペン","water",2,[86,80,76,82],{body:"bird",front:["belly","feet","crown"],face:"angry",pal:{a:"#2a313d",b:"#1c2738",c:"#fff3b0"}},
 "港の氷の上に君臨するペンギンの皇帝。",{extra:[[7,"slide"]]});
S("hoyaboya","ホヤボーヤ","water",1,[56,48,54,44],{body:"round",back:["nubs"],front:["spots"],pal:{a:"#e2572b",b:"#b5401c",c:"#f2a07a"}},
 "三陸の海からやってきた「海のパイナップル」。",{evo:[{to:"hoyaking",lv:24}],extra:[[8,"hoya"]]});
S("hoyaking","ホヤキング","water",2,[90,80,80,54],{body:"round",back:["nubs"],front:["spots","crown"],face:"angry",pal:{a:"#d9481c",b:"#8a2a10",c:"#f2a07a"}},
 "独特の味わいで、一度覚えたら忘れられない。",{extra:[[8,"hoya"]]});
S("zundamaru","ズンダマル","grass",1,[56,50,54,52],{body:"round",front:["spots","feet"],pal:{a:"#8ccf6a",b:"#3c8a3a",c:"#c8f0a8"}},
 "枝豆をすりつぶした甘い香りのモンスター。お団子が好き。",{extra:[[6,"zunda"]]});
S("yamabiko","ヤマビコ","wind",1,[48,54,46,76],{body:"cloud",back:["ears"],pal:{a:"#e8eef2",b:"#7a8a9a",c:"#ffffff"}},
 "山で叫ぶと同じ声で返してくる。",{extra:[[9,"yamabiko"]]});
S("kamoshikan","カモシカン","earth",1,[60,64,58,62],{body:"wide",back:["horns"],front:["feet"],pal:{a:"#7a6a5a",b:"#4a3a2a",c:"#e8e0d0"}},
 "泉ヶ岳のふもとの森で見かける。崖も平気で登る。",{extra:[[9,"kamoshika"]]});
S("kakikko","カキッコ","water",1,[56,40,76,36],{body:"disk",front:["stripes"],face:"sleepy",pal:{a:"#a8aeb5",b:"#5e6a78",c:"#f3ead6"}},
 "塩竈や松島の海で育つ牡蠣。殻がとても固い。",{extra:[[7,"kaki"]]});
// ---- ボス
S("izumi","イズミノヌシ","water","boss",[130,96,100,70],{body:"whale",back:["horns","spout"],front:["belly","crown"],face:"angry",pal:{a:"#2468b8",b:"#8ec9f5",c:"#bfe4ff"}},
 "泉の名の由来になった湧き水の主。七北田公園の池の底で眠る。",{extra:[[1,"izumi"]],boss:true});
S("moriono","モリノオオヌシ","grass","boss",[140,100,112,50],{body:"tree",back:["horns"],front:["feet","crown"],face:"angry",pal:{a:"#6e4422",b:"#4e3018",c:"#2e7a3a"}},
 "水の森の奥にいる大樹のヌシ。",{extra:[[1,"mori"]],boss:true});
S("kanseio","カンセイオー","thunder","boss",[120,110,90,100],{body:"round",back:["bolt","mane"],front:["belly","arms","crown"],face:"angry",pal:{a:"#ffd34d",b:"#e2572b",c:"#fff3b0"}},
 "スタジアムの歓声から生まれた雷のボス。",{extra:[[1,"kansei"]],boss:true});
S("izumigatake","イズミガタケ","earth","boss",[150,110,132,40],{body:"rock",back:["peak"],front:["crown"],face:"angry",pal:{a:"#7d8c6a",b:"#5e6a50",c:"#ffffff"}},
 "泉ヶ岳そのものが目を覚ました姿と言われる。",{extra:[[1,"yama"]],boss:true});

S("hachimanoh","ハチマンオー","wind","boss",[130,110,96,104],{body:"bird",back:["wings","halo"],front:["belly","crown"],face:"angry",pal:{a:"#1c2738",b:"#c9a227",c:"#f3ead6"}},
 "大崎八幡宮の森に宿る、黒と金の守り神。",{extra:[[1,"yahata"]],boss:true});
S("shiogami","シオガミ","water","boss",[150,100,110,64],{body:"whale",back:["halo","spout"],front:["rope","shide"],face:"angry",pal:{a:"#1e5a8a",b:"#e8d9a8",c:"#bfe4ff"}},
 "塩竈の海と港を守る神。人々に塩づくりを教えたと言われる。",{extra:[[1,"shio"]],boss:true});
S("gongenryu","ゴンゲンリュウ","thunder","boss",[126,116,92,100],{body:"tall",back:["horns","bolt","halo"],front:["arms","claws"],face:"angry",pal:{a:"#c9a227",b:"#7a1f1f",c:"#fff3b0"}},
 "東照宮の唐門に彫られた竜が、雷とともに目を覚ました。",{extra:[[1,"gongen"]],boss:true});
S("hibuse","ヒブセノカミ","fire","boss",[132,108,104,90],{body:"round",back:["mane","flame","halo"],front:["belly","crown"],face:"angry",pal:{a:"#e2572b",b:"#7a1f1f",c:"#ffd34d"}},
 "愛宕山から町を見下ろし、火事から町を守る神。",{extra:[[1,"hibuse"]],boss:true});
S("aobajo","アオバジョウ","earth","boss",[146,104,130,44],{body:"castle",back:["crescent"],front:["crown"],face:"angry",pal:{a:"#e8e6e0",b:"#2a313d",c:"#c9a227"}},
 "青葉山の城跡に眠っていた城そのもの。石垣のように堅い。",{extra:[[1,"aoba"]],boss:true});
S("kokufujin","コクフジン","earth","boss",[136,112,112,70],{body:"haniwa",back:["halo"],front:["crown","bib"],face:"angry",pal:{a:"#c9794a",b:"#4a2a6a",c:"#f0b48a"}},
 "多賀城の都があったころから、この地を見守ってきた。",{extra:[[1,"inishie"]],boss:true});
S("keyakinonushi","ケヤキノヌシ","grass","boss",[144,106,110,66],{body:"tree",back:["horns"],front:["lights","crown"],face:"angry",pal:{a:"#5a3a1a",b:"#3a2410",c:"#2e7a3a"}},
 "定禅寺通のケヤキ並木すべての主。冬は光をまとう。",{extra:[[1,"namiki"]],boss:true});

const SP_IDS=Object.keys(SP);
const PREV={}; SP_IDS.forEach(k=>SP[k].evo.forEach(e=>{PREV[e.to]=k;}));
const BOSSES=["izumi","moriono","kanseio","izumigatake","hachimanoh","shiogami","gongenryu","hibuse","aobajo","kokufujin","keyakinonushi"];
const PARK_BOSSES=["izumi","moriono","kanseio","izumigatake"];

/* 出現テーブル（場所の種類ごと） */
const HABITAT={
  road:{n:"住宅街の道",w:[["danbon",5],["mikazukin",1],["goroishi",8],["manho",8],["suzumen",8],["binibukuro",6],["mogurin",3],["piritto",5],["shingo",4],["hinoko",2],["ishigakin",1],["zundamaru",2],["jizon",1]]},
  town:{n:"駅前・商業地",w:[["sumahon",6],["gyutan",5],["danbon",3],["poston",8],["shingo",8],["piritto",8],["binibukuro",6],["jihankin",3],["suzumen",4],["manho",4],["denchu",1],["zundamaru",3]]},
  park:{n:"公園",w:[["hagino",5],["kokeshin",3],["takoagen",3],["mebuki",6],["donguri",8],["sayamaru",6],["suzumen",7],["mogurin",3],["hinoko",3],["jaguchin",3],["kodamagi",1],["keyakids",2],["zundamaru",2]]},
  water:{n:"川沿い",w:[["amenbon",6],["sasakaman",4],["takoagen",3],["shizuku",6],["kawauson",8],["jaguchin",3],["mebuki",3],["suzumen",3],["takinoo",1]]},
  shrine:{n:"神社の境内",w:[["komainu",6],["oinari",5],["shimenawa",4],["omamorin",4],["mikomiko",3],["suzurin",3],["suzumen",2],["donguri",2]]},
  temple:{n:"お寺の境内",w:[["mokugyon",5],["jizon",5],["chouchin",1],["omamorin",2],["suzumen",3],["kokeshin",2]]},
  avenue:{n:"並木道",w:[["keyakids",8],["ichoun",5],["kodamagi",1],["suzumen",4],["hagino",2],["sumahon",2]]},
  historic:{n:"史跡",w:[["haniwan",6],["mikazukin",4],["ishigakin",3],["jizon",2],["goroishi",3]]},
  mountain:{n:"山あい",w:[["yamabiko",5],["kamoshikan",5],["goroishi",4],["donguri",4],["kodamagi",1],["mebuki",3],["takinoo",1]]},
  sea:{n:"海辺",w:[["kakikko",5],["hoyaboya",5],["sasakaman",4],["penpen",1],["kawauson",2],["shizuku",3]]},
  field:{n:"エリアの外",w:[["takoagen",3],["kokeshin",3],["danbon",3],["goroishi",5],["suzumen",5],["donguri",4],["mogurin",4],["binibukuro",4],["manho",4],["hinoko",2],["shizuku",2],["mebuki",2]]}
};
const NIGHT_BOOST={mogurin:3,piritto:2,kawauson:1.5,mikazukin:4,sumahon:1.5,oinari:2,haniwan:1.5};

/* ===================== 地図 =====================
   道路・川・鉄道・地名・神社などは 地理院ベクトルタイル（gsimap.js）から。
   ここには地理院地図に載っていない商業施設などを手で置く（位置はおおよそ）。 */
const AREA={center:[38.32295,140.88076],radiusKm:15};
const HAND_SPOTS=[
  {id:"h-selva",n:"セルバ",k:"challenge",ll:[38.3245,140.8820]},
  {id:"h-stadium",n:"ユアテックスタジアム仙台",k:"boss",boss:"kanseio",ll:[38.3193,140.8833]},
  {id:"h-osawa",n:"イオンタウン泉大沢",k:"challenge",ll:[38.3490,140.8830]},
  {id:"h-outlet",n:"泉パークタウン（アウトレット）",k:"challenge",ll:[38.3395,140.8370]},
  {id:"h-shukuba",n:"七北田の宿場町",k:"night",ll:[38.3262,140.8925]},
  {id:"h-kokubuncho",n:"国分町",k:"night",ll:[38.2650,140.8693]},
  {id:"h-ichibancho",n:"一番町アーケード",k:"festival",ll:[38.2600,140.8728]},
  {id:"h-tomiya",n:"イオンモール富谷",k:"challenge",ll:[38.3680,140.8790]},
  {id:"h-rifu",n:"イオンモール新利府",k:"challenge",ll:[38.3250,140.9760]},
  {id:"h-benny",n:"八木山ベニーランド",k:"challenge",ll:[38.2470,140.8460]},
  {id:"h-mediatheque",n:"せんだいメディアテーク",k:"rest",ll:[38.2652,140.8656]}
];
/* 名前で探して特別な場所にするもの（地理院の注記から一番近いものを使う） */
const NAMED_SPOTS=[
  {m:/^大崎八幡宮$/,k:"boss",boss:"hachimanoh"},
  {m:/^鹽竈神社$/,k:"boss",boss:"shiogami"},
  {m:/^東照宮$/,cat:"shrine",k:"boss",boss:"gongenryu"},
  {m:/^愛宕神社$/,k:"boss",boss:"hibuse"},
  {m:/^仙台城跡$/,k:"boss",boss:"aobajo"},
  {m:/^多賀城跡（特）$/,n:"多賀城跡",k:"boss",boss:"kokufujin"},
  {m:/^定禅寺通$/,n:"定禅寺通のケヤキ並木",k:"boss",boss:"keyakinonushi"},
  {m:/^七北田公園$/,k:"boss",boss:"izumi"},
  {m:/^水の森公園$/,k:"boss",boss:"moriono"},
  {m:/^宮城野原公園$/,n:"宮城野原公園（球場）",k:"boss",boss:"kanseio"},
  {m:/^泉ヶ岳$/,k:"boss",boss:"izumigatake"},
  {m:/^泉中央駅$/,k:"festival"},
  {m:/^仙台駅$/,k:"challenge"},
  {m:/^長町駅$/,n:"長町駅前",k:"challenge"},
  {m:/^仙台港駅$/,n:"仙台港（アウトレット）",k:"challenge"},
  {m:/^本塩釜駅$/,n:"本塩釜駅前",k:"challenge"},
  {m:/^仙台市八木山動物公園$/,skip:true},
  {m:/^八木山動物公園$/,cat:"zoo",k:"stage",st:"zoo"},
  {m:/^仙台うみの杜水族館$/,k:"stage",st:"aquarium"},
  {m:/^青葉通$/,n:"青葉通のケヤキ並木",k:"stage",st:"avenue"},
  {m:/^広瀬通$/,n:"広瀬通のイチョウ並木",k:"stage",st:"ginkgo"},
  {m:/^苦竹のイチョウ$/,k:"stage",st:"ginkgo"}
];
const BIG_PARK=/森林公園|総合運動公園|榴岡公園|西公園|青葉山公園|海岸公園|加瀬沼公園|与兵衛沼公園|中央公園|野草園|伊保石公園/;
/* 特別ステージの種類 */
const STAGES={
  zoo:{n:"動物園ステージ",pool:[["kamoshikan",4],["penpen",3],["kawauson",3],["suzumen",2],["yamabiko",1]]},
  aquarium:{n:"水族館ステージ",pool:[["penpen",5],["hoyaboya",4],["kakikko",4],["sasakaman",2],["takinoo",1]]},
  avenue:{n:"並木道ステージ",pool:[["keyakids",6],["ichoun",3],["kodamagi",1]]},
  ginkgo:{n:"イチョウ並木ステージ",pool:[["ichoun",6],["keyakids",2],["kodamagi",1]]},
  history:{n:"史跡ステージ",pool:[["haniwan",5],["mikazukin",4],["ishigakin",2],["jizon",1]]},
  mountain:{n:"山のステージ",pool:[["yamabiko",4],["kamoshikan",5],["kodamagi",1],["goroishi",2]]},
  pond:{n:"水辺のステージ",pool:[["amenbon",5],["kawauson",4],["shizuku",3],["takinoo",1],["kakikko",1]]},
  big:{n:"大きな公園",pool:[["keyakids",3],["hagino",3],["takoagen",3],["kodamagi",1],["donguri",3]]}
};
const SPOT_KIND={
  boss:{n:"ボス",d:"強力なボスが待ちかまえている。倒すとボスのたまごとほしのかけらが手に入る。",cd:6*3600e3},
  challenge:{n:"連戦チャレンジ",d:"3連戦に挑む特殊ステージ。途中で回復できるのは道具だけ。",cd:3*3600e3},
  rest:{n:"休憩所",d:"ひと休みして、パーティ全員のHPを全回復できる。",cd:10*60e3},
  festival:{n:"七夕ステージ",d:"七夕飾りの下で、めずらしいタナバタンに出会える（1日1回）。",cd:0},
  shrine:{n:"神社",d:"お参りすると、神社にすむモンスターに出会える（1日1回）。少しHPも回復する。",cd:0},
  stage:{n:"特別ステージ",d:"この場所だけのモンスターが集まるステージ（3時間に1回）。",cd:3*3600e3},
  night:{n:"夜の町",d:"夜（18時〜5時）だけ、提灯の灯りの先にチョウチンが現れる。昼は休憩所として使える。",cd:0}
};
