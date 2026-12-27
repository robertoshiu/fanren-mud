// v120《凡人修仙傳・仙界篇》三大劇情高潮內容模組：
// （1）修羅城大戰 6 房（馮清水／陰丞全雙道祖殺到 → 魔主救援傳送魔界）
// （2）金源仙宮滅門劇情線與金源仙宮廢墟場景切換（jinyuan_intact → jinyuan_ruins）
// （3）太歲仙府 6 房立體秘境（照骨真人／鬼木×陰栝×陰墟／噬金仙曲鱗／太歲寶庫）
// 本模組只提供資料與安裝函式，房間以既有仙界十界域 zone 本地 id 補充（延遲掛載）。

// ── 房間定義（zone 本地 id、名稱、座標、edges、flags、desc、details）──────────
export const STORY_ROOM_DEFS = Object.freeze({
  // Zone 7 灰界：修羅城（6 房，Zone 7 灰界與 Zone 5 魔域交界副板塊）
  'w-xianjie-huijie': [
    {
      id: 'xiuluo-outer-gate', name: '修羅城・外城門', flags: ['outdoor', 'boss-room'],
      coords: [-24, 3, 0], edges: [['xiuluo-outer-gate', 'huijie-yinyang-rift'], ['xiuluo-outer-gate', 'xuedi-market']],
      desc: '灰界陰陽裂隙以南，修羅城外城門以黑骨砌成，門楣血字「修羅」森然；往來者多是戴著無常面具的灰界修士與天庭暗探。',
      details: { 地勢: '外城門與灰界陰陽裂隙相通，沿血滴坊市一路可入修羅城深處。', 傳聞: '修羅城（v120）：Step 01 與石穿空、石競妍會合潛入，暗中查探灰界道祖骨皇與輪迴殿反天庭動向。' },
    },
    {
      id: 'xuedi-market', name: '修羅城・血滴坊市', flags: ['shop', 'city'],
      coords: [-23, 3, 0], edges: [['xuedi-market', 'huajing-illusion-tower']],
      desc: '修羅城血滴坊市兩旁攤位掛著風乾妖血與骨符，黑市掌柜悄聲兜售灰界陰煞材料、天庭通緝情報與修羅城密道圖。',
      details: { 地勢: '坊市位於外城門與花鏡幻樓之間，是修羅城消息最雜之處。', 傳聞: '血滴侯常遣手下於此收租，城內勢力傾軋一觸即發。' },
    },
    {
      id: 'huajing-illusion-tower', name: '修羅城・花鏡幻樓', flags: ['outdoor', 'boss-room'],
      coords: [-22, 3, 0], edges: [['huajing-illusion-tower', 'xiuluo-arena']],
      desc: '花鏡幻樓千面鏡壁層層相疊，踏入其中便見無數倒影同時冷笑；花鏡以幻鏡分身與反彈法術鎮守此樓，須以神識破幻或銀月光環克制。',
      details: { 地勢: '幻樓夾於血滴坊市與修羅鬥場之間，鏡門時隱時現。', 傳聞: '修羅城 Step 02：先破花鏡幻鏡迷陣，再於修羅鬥場擊潰血滴侯。' },
    },
    {
      id: 'xiuluo-arena', name: '修羅城・修羅鬥場', flags: ['outdoor', 'boss-room'],
      coords: [-21, 3, 0], edges: [['xiuluo-arena', 'shengyu-secret-courtyard']],
      desc: '修羅鬥場以萬年玄鐵圍成，地面血跡從未乾透；嗜血兇悍的灰界侯爵血滴侯高坐血玉台，一身吸血續航的邪功令挑戰者聞風喪膽。',
      details: { 地勢: '鬥場位於花鏡幻樓與聖域密院之間，四面高台環伺。', 傳聞: '擊敗血滴侯可奪【修羅空間密鑰】，開啟通往空間裂隙台的密道。' },
    },
    {
      id: 'shengyu-secret-courtyard', name: '修羅城・聖域密院', flags: ['city', 'safe'],
      coords: [-20, 3, 0], edges: [['shengyu-secret-courtyard', 'xiuluo-space-rift-altar']],
      desc: '聖域密院是魔域石家安插在修羅城的暗院，院中石燈以空間法則封住外界探查；石家公主石競妍與十三皇子石穿空曾以此為落腳點。',
      details: { 地勢: '密院位於修羅鬥場與空間裂隙台之間，有暗道直通城外。', 傳聞: '石競妍熟悉魔域格局，於修羅城並肩逃亡時會引導玩家進退。' },
    },
    {
      id: 'xiuluo-space-rift-altar', name: '修羅城・修羅空間裂隙台', flags: ['outdoor', 'boss-room'],
      coords: [-19, 3, 0], edges: [],
      desc: '修羅城最深處的空間裂隙台，台下虛空如墨翻湧；此處是全城空間最薄弱節點，也是馮清水與陰丞全兩位道祖封城追殺時，魔主跨界降臨的唯一通道。',
      details: { 地勢: '裂隙台在修羅城東端，無路可退，唯血滴侯密鑰可開。', 傳聞: 'Step 03–04：撐過雙道祖五回合絕境壓迫，魔主虛影強行撕裂空間裂隙將一行傳送至魔域聖域。' },
    },
  ],
  // Zone 6 太歲府與十八層古廟：太歲仙府（6 房垂直立體秘境，緊接太歲府外圍坊市東側）
  'w-xianjie-taisui': [
    {
      id: 'taisui-bronze-gate', name: '太歲仙府・太歲青銅巨門', flags: ['outdoor', 'boss-room'],
      coords: [46, 16, 0], edges: [['taisui-worm-nest', 'taisui-bronze-gate'], ['taisui-bronze-gate', 'wankui-corridor']],
      desc: '太歲府圍牆東側，一座佈滿青銅銹紋的巨門自山壁顯現，門上太歲星君銘文流轉黯淡仙光；入府之路唯此一門，門後便是萬傀長廊。',
      details: { 地勢: '青銅巨門緊鄰太歲坊市東端，入門即逐級深入地底。', 傳聞: '太歲仙府（v120，L2950–L3450）：群雄奪寶與核心 Boss 戰的起點。' },
    },
    {
      id: 'wankui-corridor', name: '太歲仙府・萬傀長廊', flags: ['outdoor', 'boss-room'],
      coords: [46, 16, -1], edges: [['wankui-corridor', 'baigu-xuandian']],
      desc: '萬傀長廊兩壁嵌滿半朽仙傀，傀眼中的仙光忽明忽暗；長廊深處傳來白骨摩擦之聲，似有骨道大能於前方玄殿設陣以待。',
      details: { 地勢: '位於青銅巨門正下方，往下可入白骨玄殿。', 傳聞: '萬傀長廊殘存的仙傀核心可為傀儡材料，但須先過照骨真人一關。' },
    },
    {
      id: 'baigu-xuandian', name: '太歲仙府・白骨玄殿', flags: ['outdoor', 'boss-room'],
      coords: [46, 16, -2], edges: [['baigu-xuandian', 'youmu-garden']],
      desc: '白骨玄殿以萬具仙骨疊成，殿心白骨法相高逾十丈；骨道邪修巨頭照骨真人手持白骨幡與照骨鏡，於此設下入府首關。',
      details: { 地勢: '位於萬傀長廊下方，再往下便是幽木禁園。', 傳聞: 'Event t1：破照骨真人白骨法相，奪取【照骨魔鏡碎片】。' },
    },
    {
      id: 'youmu-garden', name: '太歲仙府・幽木禁園', flags: ['outdoor', 'boss-room'],
      coords: [46, 16, -3], edges: [['youmu-garden', 'shijin-moku']],
      desc: '幽木禁園古木參天卻無半點生機，枝幹間九幽陰煞繚繞；九幽族大羅強者陰栝、得力幹將陰墟與大羅級鬼木三強聯手於此攔截來者。',
      details: { 地勢: '禁園位於白骨玄殿正下方，古木根系直通噬金魔窟。', 傳聞: 'Event t2：召喚精炎童子與噬靈天火，對鬼木觸發 1.5x 火克木特攻；雷玉策與利奇馬側翼策應破陣。' },
    },
    {
      id: 'shijin-moku', name: '太歲仙府・噬金魔窟', flags: ['outdoor', 'boss-room'],
      coords: [46, 16, -4], edges: [['shijin-moku', 'taisui-core-vault']],
      desc: '噬金魔窟四壁盡是噬金齒痕，連仙金都被啃得坑坑窪窪；同為噬金蟲進化的高階強敵噬金仙曲鱗盤踞其中，金氣與本源之力令窟中靈壓如獄。',
      details: { 地勢: '魔窟位於幽木禁園下方，最深處通向太歲核心寶庫。', 傳聞: 'Event t3：派金童（噬金蟲王）正面對決曲鱗，擊殺後吞噬其本源，一舉躍升大羅級噬金仙。' },
    },
    {
      id: 'taisui-core-vault', name: '太歲仙府・太歲核心寶庫', flags: ['outdoor', 'boss-room'],
      coords: [46, 16, -5], edges: [],
      desc: '太歲核心寶庫位於仙府最底層，核心處一團青金仙光流轉如心臟搏動；寶庫台上供奉上古防禦仙甲太歲玄冥甲與仙傀統御核心。',
      details: { 地勢: '寶庫位於噬金魔窟正下方，無路可退，唯有原路返回。', 傳聞: 'Event t4：取得【太歲玄冥甲】與【仙傀統御核心】，收穫太歲仙府最終寶藏。' },
    },
  ],
  // Zone 4 金源：金源仙宮廢墟（滅門後場景切換用）
  'w-xianjie-jinyuan': [
    {
      id: 'jinyuan-palace-ruins', name: '金源仙宮廢墟', flags: ['outdoor', 'boss-room'],
      coords: [12, 10, 0], edges: [['jinyuan-market-west', 'jinyuan-palace-ruins']],
      desc: '金源仙宮覆滅後的廢墟，斷壁間仍殘留金系仙劍之氣與未熄的餘火；昔日菩薩宴大殿只剩焦柱，廢墟中偶可拾得遺留的仙劍殘鋒。',
      details: { 地勢: '位於金源坊市西街南側，滅門後由金源仙宮南門一路延伸至此。', 傳聞: 'Event j4：滅門餘波——可拾取遺留仙劍，赤夢誓言復仇正式加入雙修。' },
    },
  ],
});

// 新房 NPC 生怪表（房本地 id → NPC key）。
export const STORY_ROOM_SPAWNS = Object.freeze({
  'xiuluo-outer-gate': ['shijingyan'],
  'xuedi-market': [],
  'huajing-illusion-tower': ['huajing'],
  'xiuluo-arena': ['xuedihou'],
  'shengyu-secret-courtyard': [],
  'xiuluo-space-rift-altar': ['fengqingshui', 'yinchengquan-daozu'],
  'taisui-bronze-gate': ['leiyuce'],
  'wankui-corridor': [],
  'baigu-xuandian': ['zhaogu-zhenren'],
  'youmu-garden': ['yingu', 'guimu', 'yinxu', 'liqima'],
  'shijin-moku': ['qulin'],
  'taisui-core-vault': [],
  'jinyuan-palace-ruins': [],
});

// 既有房間的額外 NPC 生怪（妙法仙尊、赤夢、魔主）。
export const STORY_EXTRA_SPAWNS = Object.freeze([
  ['w-xianjie-zhongtu', 'miaofa-quiet-room', 'miaofa-xianzun'],
  ['w-xianjie-jinyuan', 'chimeng-secret-hall', 'chimeng'],
  ['w-xianjie-moyu', 'holy-demon-palace-corridor', 'mozhu'],
]);

const Q = (zone, key, def) => {
  const level = def.level;
  const cat = def.cat || 'spells';
  return [`${zone}/${key}`, {
    key, name: def.name, title: def.title, level, gender: def.gender || 'male',
    desc: def.desc, flags: [...new Set(['spar', ...(def.flags || [])])],
    skills: { force: level, [cat]: level, dodge: level, parry: level, literate: Math.min(level, 150) },
    weapon: def.weapon || 'common/wand', drops: def.drops || [],
    ask: {
      來歷: `${def.name}：${def.title}。`,
      仙界劇情: '修羅城雙道祖、金源仙宮滅門與太歲仙府並列仙界篇三大高潮；lingjie xianjie story 可看進度。',
      ...(def.asks || {}),
    },
    _xianjie: true, _v120: true, aliases: def.aliases || [],
  }];
};

// ── 新增 13 位原著仙界要角＋妙法仙尊／赤夢（依 zone 分組）──────────────────
export const STORY_NPCS = Object.freeze({
  'w-xianjie-huijie': Object.freeze([
    Q('w-xianjie-huijie', 'fengqingshui', {
      name: '馮清水', title: '天庭・水之法則道祖（道祖初期）', level: 4460, flags: ['boss', 'main'],
      aliases: ['馮清水', '冯清水', '水之道祖'],
      desc: '馮清水周身水之法則如海潮倒懸，舉手投足皆引動灰界水氣共鳴；他與陰丞全聯手殺入修羅城封鎖全城空間，逼得魔主親臨救援。',
      drops: ['xian/langxian-yunshi'],
    }),
    Q('w-xianjie-huijie', 'yinchengquan-daozu', {
      name: '陰丞全', title: '天庭頂級道祖（道祖初期）', level: 4440, flags: ['boss', 'main'],
      aliases: ['陰丞全', '阴丞全', '陰丞全道祖'],
      desc: '天庭頂級道祖陰丞全陰煞纏身、法則森寒，與馮清水雙道祖聯手封城追殺玩家與石穿空一行，是修羅城絕境的最大壓迫。',
      drops: ['xian/langxian-yunshi'],
    }),
    Q('w-xianjie-huijie', 'huajing', {
      name: '花鏡', title: '修羅城・花鏡幻樓主（太乙後期）', level: 3240, gender: 'female', flags: ['boss'],
      aliases: ['花鏡', '花镜'],
      desc: '花鏡一身鏡紋羅裙，笑語盈盈間已布下千重幻鏡；她擅幻鏡分身與反彈法術，須以神識破幻或銀月光環克制。',
      drops: ['xian/xiuluo-space-key'],
    }),
    Q('w-xianjie-huijie', 'xuedihou', {
      name: '血滴侯', title: '灰界・修羅鬥場侯爵（太乙中期）', level: 3120, flags: ['boss', 'main'],
      aliases: ['血滴侯'],
      desc: '血滴侯嗜血兇悍，一身血道邪功續航驚人；盤踞修羅鬥場多年，擊敗他可奪得開啟空間裂隙台的修羅空間密鑰。',
      drops: ['xian/xiuluo-space-key'],
    }),
    Q('w-xianjie-huijie', 'shijingyan', {
      name: '石競妍', title: '魔域聖域・石家公主（大羅初期）', level: 3540, gender: 'female', flags: ['guide'],
      aliases: ['石競妍', '石竞妍'],
      desc: '石競妍眉眼英氣，空間法則在指尖流轉如絲；她是石穿空之姊，於修羅城與玩家並肩逃亡，引導玩家熟悉魔域格局。',
      asks: { 修羅城: '修羅城夾在灰界與魔域之間，血滴坊市與花鏡幻樓都是非善地；空間裂隙台是全城最薄弱處。' },
    }),
  ]),
  'w-xianjie-moyu': Object.freeze([
    Q('w-xianjie-moyu', 'mozhu', {
      name: '魔主', title: '魔界至尊・魔域聖域之主（道祖中期）', level: 4510, flags: ['boss', 'main'],
      aliases: ['魔主', '魔界至尊'],
      desc: '魔主威壓如無盡魔淵，周身魔皇虛影層疊；他是石穿空與石競妍之父，於修羅城絕境隔空降下虛影硬撼雙道祖一擊，將一行人傳送至魔域聖域。',
      drops: ['xian/langxian-yunshi'],
      asks: { 修羅城: '馮清水與陰丞全兩位道祖親至，本座虛影只能擋一擊；傳送門一開，立刻退往魔域聖域。' },
    }),
  ]),
  'w-xianjie-taisui': Object.freeze([
    Q('w-xianjie-taisui', 'zhaogu-zhenren', {
      name: '照骨真人', title: '太歲府・骨道邪修巨頭（大羅初期）', level: 3560, flags: ['boss', 'main'],
      aliases: ['照骨真人'],
      desc: '照骨真人周身白骨法相森然，手持白骨幡與照骨鏡；他是太歲府首關硬仗 Boss，骨道邪功可懾魂蝕骨。',
      drops: ['xian/zhaogu-mojing-suipian'],
    }),
    Q('w-xianjie-taisui', 'yingu', {
      name: '陰栝', title: '灰界九幽族大羅強者（大羅中期）', level: 3880, flags: ['boss', 'main'],
      aliases: ['陰栝', '阴栝'],
      desc: '陰栝周身九幽陰煞凝成黑霧，擅長九幽陰煞空間封鎖；他是太歲府與灰界核心強敵，與陰墟、鬼木三強聯手攔截來者。',
      drops: ['xian/langxian-yunshi'],
    }),
    Q('w-xianjie-taisui', 'guimu', {
      name: '鬼木', title: '太歲府・大羅級鬼木（大羅初期）', level: 3680, flags: ['boss', 'main'],
      aliases: ['鬼木'],
      desc: '鬼木為大羅級木／鬼雙系強敵，再生能力極強，尋常仙火難傷分毫；唯精炎童子與噬靈天火可令其真元灼燒難癒。',
      drops: ['xian/langxian-yunshi'],
    }),
    Q('w-xianjie-taisui', 'yinxu', {
      name: '陰墟', title: '灰界九幽族・陰栝麾下幹將（太乙圓滿）', level: 3420, flags: ['boss'],
      aliases: ['陰墟', '阴墟'],
      desc: '陰墟擅陰煞偷襲與合擊陣法，是陰栝麾下得力幹將；與鬼木、陰栝合擊時陣勢層層相扣。',
      drops: ['xian/langxian-yunshi'],
    }),
    Q('w-xianjie-taisui', 'qulin', {
      name: '曲鱗', title: '太歲府・噬金仙（太乙圓滿）', level: 3450, flags: ['boss', 'main'],
      aliases: ['曲鱗', '曲鳞', '噬金仙曲鱗'],
      desc: '曲鱗與金童同源的噬金仙，一身金氣鋒銳無匹；擊殺後由金童吞噬其本源，可令金童一舉躍升大羅級噬金仙。',
      drops: ['xian/langxian-yunshi'],
    }),
    Q('w-xianjie-taisui', 'leiyuce', {
      name: '雷玉策', title: '通天劍派・仙界天驕（大羅初期）', level: 3600, flags: ['guide'],
      aliases: ['雷玉策'],
      desc: '雷玉策身負通天劍派雷系劍意，亦敵亦友；金源滅門與太歲府劇本中可與玩家短暫聯手抗敵。',
      asks: { 太歲府: '幽木禁園裡那株鬼木最懼精炎童子與噬靈天火；我與利奇馬替你側翼策應。' },
    }),
    Q('w-xianjie-taisui', 'liqima', {
      name: '利奇馬', title: '通天劍派・仙界天驕（太乙後期）', level: 3280, flags: ['guide'],
      aliases: ['利奇馬', '利奇马', '厲奇馬'],
      desc: '利奇馬劍走輕靈，與雷玉策並稱通天劍派雙驕；金源仙宮菩薩宴上初識，太歲府中再度聯手破陣。',
    }),
  ]),
  'w-xianjie-zhongtu': Object.freeze([
    Q('w-xianjie-zhongtu', 'miaofa-xianzun', {
      name: '妙法仙尊', title: '中土九元觀女仙尊／客卿（大羅中期）', level: 3880, gender: 'female', flags: ['main'],
      aliases: ['妙法仙尊', '妙法'],
      desc: '妙法仙尊一襲素白仙袍，萬法靈域隨念展開；金源滅門時曾與玩家交鋒，後於中土九元觀化解對立、結下道侶因果。',
      asks: { 九元觀: '中土九元觀以鎖天陣鎮宗；金源仙宮之變，各為其主，未必不能化解。' },
    }),
  ]),
  'w-xianjie-jinyuan': Object.freeze([
    Q('w-xianjie-jinyuan', 'chimeng', {
      name: '赤夢', title: '金源仙宮滅門倖存聖女（太乙中期）', level: 3120, gender: 'female', flags: ['main'],
      aliases: ['赤夢', '赤梦'],
      desc: '赤夢一襲金紅宮裝，分光劍意如霞光流轉；金源仙宮滅門大戰中被玩家護送突圍，誓言追隨復仇。',
      asks: { 金源仙宮: '東方白宮主燃盡本源斷後，仙宮已覆滅；此仇不報，赤夢誓不為仙。' },
    }),
  ]),
});

// ── v120 新仙界奇物（5 件；不計入既有 32 件奇物與 v119 冥寒 10 件）─────────
export const STORY_ITEMS = Object.freeze([
  {
    id: 'xian/xiuluo-space-key', key: 'xiuluo-space-key', name: '修羅空間密鑰',
    desc: '自血滴侯身上奪得的修羅城空間密鑰；可開啟修羅鬥場通往空間裂隙台的密道，亦是魔主跨界傳送定位之物。',
    type: 'misc', unit: '枚', value: 24000000, weight: 1, tier: 'immortal',
    ids: ['修羅空間密鑰', '修罗空间密钥', 'xiuluo-space-key'],
  },
  {
    id: 'xian/zhaogu-mojing-suipian', key: 'zhaogu-mojing-suipian', name: '照骨魔鏡碎片',
    desc: '破照骨真人白骨法相所奪的照骨魔鏡碎片；可震懾陰煞神魂，亦是開啟太歲核心寶庫的三關信物之一。',
    type: 'misc', unit: '片', value: 26000000, weight: 1, tier: 'immortal',
    ids: ['照骨魔鏡碎片', '照骨魔镜碎片', '照骨魔鏡', 'zhaogu-mojing-suipian'],
  },
  {
    id: 'xian/taisui-xuanming-jia', key: 'taisui-xuanming-jia', name: '太歲玄冥甲',
    desc: '太歲仙府寶庫所藏上古防禦仙甲，玄冥之氣流轉護體；穿上可大幅減免陰煞與法則傷害（armor 體甲槽）。',
    type: 'armor', unit: '件', value: 48000000, weight: 3, tier: 'immortal',
    armor: { slot: 'body', ac: 52 },
    ids: ['太歲玄冥甲', '太岁玄冥甲', 'taisui-xuanming-jia'],
  },
  {
    id: 'xian/xiankui-tongyu-hexin', key: 'xiankui-tongyu-hexin', name: '仙傀統御核心',
    desc: '太歲核心寶庫中的仙傀統御核心；可統御仙傀群戰，大幅增強 deploy 傀儡與仙傀的協同戰力。',
    type: 'misc', unit: '枚', value: 42000000, weight: 1, tier: 'immortal', puppetCore: 'xiankui-tongyu',
    ids: ['仙傀統御核心', '仙傀统御核心', 'xiankui-tongyu-hexin'],
  },
  {
    id: 'xian/jinyuan-can-jian', key: 'jinyuan-can-jian', name: '金源仙宮遺劍',
    desc: '金源仙宮廢墟中拾得的遺留仙劍，劍身雖殘卻仍蘊金系分光劍意（可作仙界劍修兵器）。',
    type: 'weapon', unit: '柄', value: 18000000, weight: 3, weightClass: 'immortal', tier: 'immortal',
    weapon: { skill: 'sword', damage: 780 },
    ids: ['金源仙宮遺劍', '金源仙宫遗剑', '金源仙宮遺留仙劍', 'jinyuan-can-jian'],
  },
]);

export const STORY_ITEM_IDS = Object.freeze(STORY_ITEMS.map((x) => x.id));

export function installStoryItems(world) {
  if (!world?.protos) return 0;
  let n = 0;
  for (const def of STORY_ITEMS) {
    if (world.protos.has(def.id)) continue;
    world.protos.set(def.id, { ...def, kind: 'item', zone: 'xian' });
    if (world.content?.items && !world.content.items[def.id]) world.content.items[def.id] = { ...def };
    n++;
  }
  return n;
}

// ── 三大劇情線事件（依序結算；每事件條件：房間＋等級＋前置事件＋擊殺／生存／靈寵）──
export const STORY_GROUPS = Object.freeze({
  xiuluo: { key: 'xiuluo', name: '修羅城', levels: 'L3150–L3550', desc: '馮清水・陰丞全雙道祖殺到與魔主救援傳送魔界' },
  jinyuan: { key: 'jinyuan', name: '金源仙宮滅門', levels: 'L2780–L3300', desc: '金源山血戰與赤夢／妙法仙尊因果' },
  taisui: { key: 'taisui', name: '太歲仙府', levels: 'L2950–L3450', desc: '曲鱗・雷玉策・陰栝・鬼木・照骨真人' },
});

export const STORY_EVENTS = Object.freeze([
  // 修羅城
  { id: 'x1', group: 'xiuluo', no: 1, name: '潛入修羅城', levels: 'L3150+', room: 'w-xianjie-huijie/xiuluo-outer-gate', minLevel: 3150, kills: [],
    asks: Object.freeze([{ key: 'x1-shijingyan', npc: 'shijingyan', topic: '修羅城|潛入|骨皇', label: '向石競妍打聽修羅城與骨皇動向', reply: '石競妍壓低聲音：「馮清水與陰丞全已暗逼修羅城，先破花鏡與血滴侯奪密鑰，再退往空間裂隙台！」' }]),
    rewardXianyuan: 150, desc: '與石穿空、石競妍會合潛入修羅城，向石競妍查探灰界道祖骨皇與輪迴殿反天庭動向。' },
  { id: 'x2', group: 'xiuluo', no: 2, name: '智破花鏡與血滴侯', levels: 'L3240+', room: 'w-xianjie-huijie/xiuluo-arena', minLevel: 3240, kills: ['huajing', 'xuedihou'], requires: ['x1'], rewardItems: ['xian/xiuluo-space-key'], rewardXianyuan: 260, desc: '先於花鏡幻樓（w-xianjie-huijie/huajing-illusion-tower）破除花鏡佈下的幻鏡迷陣，再至修羅鬥場（w-xianjie-huijie/xiuluo-arena）正面擊潰血滴侯，奪取修羅空間密鑰。' },
  { id: 'x3', group: 'xiuluo', no: 3, name: '雙道祖殺到・五回合絕境生存', levels: 'L3550+', room: 'w-xianjie-huijie/xiuluo-space-rift-altar', minLevel: 3550, kills: [], requires: ['x2'], survival: 'xiuluo5', rewardXianyuan: 400, desc: '馮清水與陰丞全兩位道祖親臨修羅城封鎖全城空間；撐過 5 回合絕境壓迫（元罡罩／時間靈域／魔光／精炎童子協防），待魔主跨界救援。' },
  { id: 'x4', group: 'xiuluo', no: 4, name: '魔主出手・跨界傳送魔界', levels: 'L3550+', room: 'w-xianjie-huijie/xiuluo-space-rift-altar', minLevel: 3550, kills: [], requires: ['x3'], rewardXianyuan: 300, teleport: 'w-xianjie-moyu/holy-obsidian-city', desc: '第 5 回合生死一線之際，魔主跨越虛空降下魔皇虛影硬撼雙道祖一擊，撕裂空間裂隙將玩家與石穿空、石競妍傳送至魔域聖域。' },
  // 金源仙宮滅門
  { id: 'j1', group: 'jinyuan', no: 1, name: '菩薩宴暗湧', levels: 'L2780+', room: 'w-xianjie-jinyuan/pusayan-banquet-hall', minLevel: 2780, kills: [],
    asks: Object.freeze([{ key: 'j1-pusayan', npc: 'v126-pusayan-banquet-hall', topic: '菩薩宴|金源|東方白', label: '向菩薩宴大殿執事詢問宴會與小金源動向', reply: '執事低聲稟報：「宮主東方白已備好席面，雷玉策與利奇馬將至，只是近來九元觀探子頻繁現身山外。」' }]),
    rewardXianyuan: 180, desc: '於金源山菩薩宴向執事問明賓客與暗湧，結識雷玉策、利奇馬與赤夢，獲宮主東方白賞識。' },
  { id: 'j2', group: 'jinyuan', no: 2, name: '九元觀與天庭突襲', levels: 'L2780+', room: 'w-xianjie-jinyuan/jinyuan-south-gate', minLevel: 2780, kills: ['jiuyuan-raid-vanguard'], requires: ['j1'], rewardXianyuan: 220, desc: '九元觀大軍突襲金源山南門，迎戰並擊潰九元觀突襲先鋒，力守護山金劍大陣。' },
  { id: 'j3', group: 'jinyuan', no: 3, name: '東方白斷後・護送赤夢突圍', levels: 'L2780+', room: 'w-xianjie-jinyuan/jinyuan-mountain-road', minLevel: 2780, kills: ['jiuyuan-intercept-elder'],
    asks: Object.freeze([{ key: 'j3-chimeng', npc: 'chimeng', topic: '突圍|斷後|金源仙宮', label: '向赤夢詢問突圍路線並承諾護送', reply: '赤夢雙目含淚：「東方宮主以性命斷後，請隨我沿金源山道衝出九元截殺長老的包圍！」' }]),
    requires: ['j2'], rewardXianyuan: 280, partner: 'chimeng', desc: '向赤夢確認突圍誓言，並於金源山道擊敗九元截殺長老殺出重圍。' },
  { id: 'j4', group: 'jinyuan', no: 4, name: '滅門餘波與雙修開啟（金源仙宮廢墟）', levels: 'L2780+', room: 'w-xianjie-jinyuan/jinyuan-palace-ruins', minLevel: 2780, kills: [],
    asks: Object.freeze([{ key: 'j4-chimeng', npc: 'chimeng', topic: '復仇|廢墟|金源仙宮', label: '向赤夢詢問金源滅門餘波與復仇之誓', reply: '赤夢緊握殘劍：「金源仙宮已化廢墟，遺劍尚在殘樑之下；此仇不報，赤夢誓不為仙！」' }]),
    requires: ['j3'], rewardItems: ['xian/jinyuan-can-jian'], rewardXianyuan: 200, jinyuanState: 'ruins', desc: '金源仙宮覆滅後，向赤夢確認復仇之誓並赴廢墟拾取遺留仙劍（requireFlag j3 已解鎖）。' },
  { id: 'j5', group: 'jinyuan', no: 5, name: '中土九元觀化解對立・妙法仙尊', levels: 'L3300+', room: 'w-xianjie-zhongtu/miaofa-quiet-room', minLevel: 3300, kills: [],
    asks: Object.freeze([{ key: 'j5-miaofa', npc: 'miaofa-xianzun', topic: '化解|九元觀|金源', label: '向妙法仙尊請教並化解金源與九元舊怨', reply: '妙法仙尊輕嘆一聲：「昔日各為其主，如今大劫當前，吾願與道友放下成見，共參萬象大道。」' }]),
    requires: ['j4'], rewardXianyuan: 320, partner: 'miaofa-xianzun', desc: '於中土九元觀妙法靜室與妙法仙尊對話化解對立，結下道侶因果。' },
  // 太歲仙府
  { id: 't1', group: 'taisui', no: 1, name: '白骨玄殿・照骨真人', levels: 'L2950+', room: 'w-xianjie-taisui/baigu-xuandian', minLevel: 2950, kills: ['zhaogu-zhenren'], rewardItems: ['xian/zhaogu-mojing-suipian'], rewardXianyuan: 260, desc: '入太歲府首戰骨道大能照骨真人，破其白骨法相並奪取照骨魔鏡碎片。' },
  { id: 't2', group: 'taisui', no: 2, name: '幽木禁園・鬼木×陰栝×陰墟', levels: 'L3420+', room: 'w-xianjie-taisui/youmu-garden', minLevel: 3420, kills: ['guimu', 'yingu', 'yinxu'], requires: ['t1'], rewardXianyuan: 400, desc: '遭遇九幽族大羅陰栝、陰墟與大羅級鬼木三強聯手；召喚精炎童子與噬靈天火對鬼木觸發 1.5x 火克木特攻，雷玉策與利奇馬側翼策應破陣。' },
  { id: 't3', group: 'taisui', no: 3, name: '噬金魔窟・金童吞噬曲鱗本源', levels: 'L3450+', room: 'w-xianjie-taisui/shijin-moku', minLevel: 3450, kills: ['qulin'], requires: ['t2'], pet: 'shijin', rewardXianyuan: 500, desc: '派金童（噬金蟲王）正面對決噬金仙曲鱗，以時間靈域與元磁神光牽制；擊殺後吞噬曲鱗本源，金童突破瓶頸晉階大羅級噬金仙。' },
  { id: 't4', group: 'taisui', no: 4, name: '太歲核心寶庫', levels: 'L3450+', room: 'w-xianjie-taisui/taisui-core-vault', minLevel: 3450, kills: ['taisui-vault-golem'], requires: ['t3'], rewardItems: ['xian/taisui-xuanming-jia', 'xian/xiankui-tongyu-hexin'], rewardXianyuan: 450, desc: '擊敗守庫的太歲鎮庫古傀，開啟太歲核心寶庫取得【太歲玄冥甲】與【仙傀統御核心】。' },
]);

export const STORY_EVENT_BY_ID = Object.freeze(Object.fromEntries(STORY_EVENTS.map((e) => [e.id, e])));

// 事件名前綴（給訊息／測試用）。
export function storyEventLabel(ev) {
  return `${STORY_GROUPS[ev.group]?.name || ev.group} ${ev.no}`;
}

// ── v125：仙界前期引導主線（真仙初期 L2027–L2779，六章）──────────────────
export const XIANJIE_EARLY_GROUP = Object.freeze({
  key: 'early', name: '仙界前期引導', levels: 'L2027–L2779',
  desc: '真仙初期引導主線：靈寰界復甦→冷焰宗→黑風海域→燭龍道→冥寒仙府初探→太歲府外圍',
});

const EARLY_STEP = (id, room, minLevel, kills, desc, hint, asks = []) => Object.freeze({
  id, room, minLevel, kills: Object.freeze([...kills]), asks: Object.freeze(asks.map((a) => Object.freeze(a))), desc, hint,
});

export const XIANJIE_EARLY_MAINLINE = Object.freeze([
  Object.freeze({
    id: 'q1', chapter: 1, label: '靈寰界復甦・落魄山谷', name: '落魄山谷甦醒',
    levels: 'L2027–L2060', minLevel: 2027,
    room: 'w-xianjie-linghuan/luopo-valley',
    npcs: Object.freeze(['w-xianjie-linghuan/linghuan-road-bandit', 'w-xianjie-linghuan/qinghu-pier-guide']),
    desc: '真仙初期於靈寰界落魄山谷甦醒（仙界開局）；向百造天傀師打聽靈寰局勢，再往落魄古道擊退散修劫匪。',
    hint: '落魄山谷 ask 百造天傀師 about 靈寰，接著往落魄古道擊殺落魄古道散修（L2060）。',
    steps: Object.freeze([
      EARLY_STEP('q1-1', 'w-xianjie-linghuan/luopo-valley', 2027, [], '於落魄山谷向百造天傀師打聽靈寰界與飛昇現況。',
        '於落魄山谷 ask 百造天傀師 about 靈寰。',
        [{ key: 'q1-1-baizao', npc: 'xian-baizao-xj-master', topic: '靈寰|甦醒|來歷|仙界', label: '向百造天傀師打聽靈寰局勢' }]),
      EARLY_STEP('q1-2', 'w-xianjie-linghuan/luopo-old-road', 2027, ['linghuan-road-bandit'], '沿落魄古道擊退專挑新飛昇真仙的散修劫匪。',
        '往落魄古道，擊殺「落魄古道散修」即自動結算第一章。'),
    ]),
    rewardXianyuan: 100,
  }),
  Object.freeze({
    id: 'q2', chapter: 2, label: '明遠城余府・冷焰宗大周天星元功', name: '冷焰宗大周天星元功',
    levels: 'L2030–L2100', minLevel: 2030,
    room: 'w-xianjie-linghuan/lengyan-quiet-room',
    npcs: Object.freeze(['w-xianjie-linghuan/lengyan-laozu', 'w-xianjie-linghuan/lengyan-yard-disciple', 'w-xianjie-linghuan/lengyan-arena-disciple']),
    desc: '前往冷焰宗山門向接引執事打聽門規，再入靜室拜見冷焰老祖請教《大周天星元功》開啟玄竅。',
    hint: '冷焰宗山門 ask 冷焰宗接引執事 about 冷焰宗 → 靜室 ask 冷焰老祖 about 大周天星元功。',
    steps: Object.freeze([
      EARLY_STEP('q2-1', 'w-xianjie-linghuan/lengyan-gate', 2030, [], '於冷焰宗山門向接引執事詢問冷焰宗入門規矩。',
        '冷焰宗山門 ask 冷焰宗接引執事 about 冷焰宗。',
        [{ key: 'q2-1-gate', npc: 'lengyan-jieyin-zhishi', topic: '冷焰宗|入門|拜師', label: '向冷焰宗接引執事詢問入門規矩' }]),
      EARLY_STEP('q2-2', 'w-xianjie-linghuan/lengyan-quiet-room', 2030, [], '至冷焰老祖靜室請教《大周天星元功》引北斗星力開啟玄竅。',
        '冷焰老祖靜室 ask 冷焰老祖 about 大周天星元功。',
        [{ key: 'q2-2-laozu', npc: 'lengyan-laozu', topic: '大周天星元功|星元功|玄竅|小北斗', label: '向冷焰老祖請教大周天星元功' }]),
    ]),
    rewardXianyuan: 150, rewardItems: Object.freeze(['xian/xiaobeidou-yugjian']),
  }),
  Object.freeze({
    id: 'q3', chapter: 3, label: '黑風海域・烏蒙島祖神殿與黑風島大拍賣會', name: '無常盟面具與黑風群島暗市',
    levels: 'L2100–L2340', minLevel: 2100,
    room: 'w-xianjie-heifeng/wumeng-temple',
    npcs: Object.freeze(['w-xianjie-heifeng/wumeng-temple-priest', 'w-xianjie-heifeng/heifengdao-auction-crier', 'w-xianjie-heifeng/gongshuhong']),
    desc: '出海至黑風海域：烏蒙島問祭司無常盟面具；黑風島問拍賣師重水雷珠；紅月島集市問丹符小販打探公輸鴻線索。',
    hint: '烏蒙祖神殿 ask 烏蒙祖神殿祭司 about 無常盟 → 黑風島 ask 黑風島拍賣師 about 拍賣 → 紅月島集市 ask 小販 about 公輸鴻。',
    steps: Object.freeze([
      EARLY_STEP('q3-1', 'w-xianjie-heifeng/wumeng-temple', 2100, [], '向烏蒙祖神殿祭司打聽無常盟面具由來。',
        '至烏蒙島祖神殿，ask 烏蒙祖神殿祭司 about 無常盟。',
        [{ key: 'q3-1-priest', npc: 'wumeng-temple-priest', topic: '無常盟|面具|來歷', label: '向烏蒙祖神殿祭司詢問無常盟' }]),
      EARLY_STEP('q3-2', 'w-xianjie-heifeng/heifengdao-auction-isle', 2100, [], '赴黑風島大拍賣會詢問拍賣師重水雷珠消息。',
        '至黑風島大拍賣會，ask 黑風島拍賣師 about 拍賣。',
        [{ key: 'q3-2-crier', npc: 'heifengdao-auction-crier', topic: '拍賣|重水雷珠|黑風|來歷', label: '向黑風島拍賣師詢問拍賣壓軸' }]),
      EARLY_STEP('q3-3', 'w-xianjie-heifeng/hongyue-market', 2100, [], '轉往紅月島集市向丹符小販打探公輸鴻與古修遺洞消息。',
        '至紅月島集市，ask 紅月島集市丹符小販 about 公輸鴻。',
        [{ key: 'q3-3-hongyue', npc: 'v126-hongyue-market', topic: '公輸鴻|紅月島|傳聞', label: '向紅月島集市丹符小販打探公輸鴻' }]),
    ]),
    rewardXianyuan: 200,
  }),
  Object.freeze({
    id: 'q4', chapter: 4, label: '北寒仙域・燭龍道拜師', name: '燭龍道拜師',
    levels: 'L2100–L2500', minLevel: 2100,
    room: 'w-xianjie-beihan/zhulong-gate',
    npcs: Object.freeze(['w-xianjie-beihan/bailiyan', 'w-xianjie-beihan/huyan', 'w-xianjie-beihan/zhulong-yard-disciple']),
    desc: '抵北寒仙域：燭龍道山門問接引執事入門；外院問外門弟子見習規矩；百里炎道主峰問百里炎拜師。',
    hint: '燭龍道山門問接引執事 → 外院問外門弟子 → 百里炎道主峰 ask 百里炎 about 拜師。',
    steps: Object.freeze([
      EARLY_STEP('q4-1', 'w-xianjie-beihan/zhulong-gate', 2100, [], '於燭龍道外山門向接引執事詢問入門規矩。',
        '燭龍道外山門 ask 燭龍道接引執事 about 入門。',
        [{ key: 'q4-1-gate', npc: 'zhulong-jieyin-zhishi', topic: '入門|拜師|燭龍道', label: '向燭龍道接引執事詢問入門' }]),
      EARLY_STEP('q4-2', 'w-xianjie-beihan/zhulong-outer-yard', 2100, [], '於燭龍道外院向外門弟子請教《真言化輪經》入門。',
        '燭龍道外院 ask 燭龍道外門弟子 about 真言化輪經。',
        [{ key: 'q4-2-yard', npc: 'zhulong-yard-disciple', topic: '真言化輪經|外院|燭龍|來歷', label: '向燭龍道外門弟子請教見習規矩' }]),
      EARLY_STEP('q4-3', 'w-xianjie-beihan/bailiyan-peak', 2100, [], '登百里炎道主峰拜見道主，請教拜師與北寒局勢。',
        '百里炎道主峰 ask 百里炎 about 拜師。',
        [{ key: 'q4-3-bailiyan', npc: 'bailiyan', topic: '拜師|燭龍道|北寒|來歷', label: '向百里炎請教拜師燭龍道' }]),
    ]),
    rewardXianyuan: 220, rewardItems: Object.freeze(['xian/zhenyan-hualun-yugjian']),
  }),
  Object.freeze({
    id: 'q5', chapter: 5, label: '冥寒仙府初探', name: '冥寒仙府初探',
    levels: 'L2500–L2770', minLevel: 2500,
    room: 'w-xianjie-minghan/minghan-xianfu-gate',
    npcs: Object.freeze(['w-xianjie-minghan/minghan-gate-guard', 'w-xianjie-minghan/minghan-sword-puppet', 'w-xianjie-minghan/minghan-pill-steward']),
    desc: '北寒四宗聯探冥寒仙府：破除冥寒仙府正門守門傀，再闖冥寒劍閣擊破守劍傀（銜接 v119 九大事件）。',
    hint: '冥寒仙府正門擊殺守門傀 → 冥寒劍閣擊殺守劍傀。',
    steps: Object.freeze([
      EARLY_STEP('q5-1', 'w-xianjie-minghan/minghan-xianfu-gate', 2500, ['minghan-gate-guard'], '破除冥寒仙府正門覆滿玄冰的守門傀儡。',
        '至冥寒仙府正門，擊殺「冥寒仙府守門傀」。'),
      EARLY_STEP('q5-2', 'w-xianjie-minghan/minghan-sword-hall', 2500, ['minghan-sword-puppet'], '闖冥寒劍閣，擊破守劍傀奪取劍閣遺劍線索。',
        '往冥寒劍閣擊殺「冥寒劍閣守劍傀」即自動結算第五章。'),
    ]),
    rewardXianyuan: 260,
  }),
  Object.freeze({
    id: 'q6', chapter: 6, label: '太歲府前置・外圍', name: '太歲府外圍前置',
    levels: 'L2770–L2779', minLevel: 2770,
    room: 'w-xianjie-taisui/taisui-outer-square',
    npcs: Object.freeze(['w-xianjie-taisui/taisui-market-steward', 'w-xianjie-taisui/taisui-bronze-beast']),
    desc: '赴太歲府外廣場向說書人打聽十八層古廟，再赴太歲坊市向掌櫃打探不老泉與太歲仙府開啟傳聞。',
    hint: '太歲府外廣場 ask 說書人 about 太歲府 → 太歲坊市 ask 太歲坊市掌櫃 about 太歲府。',
    steps: Object.freeze([
      EARLY_STEP('q6-1', 'w-xianjie-taisui/taisui-outer-square', 2770, [], '於太歲府外廣場向說書人打聽十八層古廟傳聞。',
        '至太歲府外廣場，ask 太歲府外廣場說書人 about 太歲府。',
        [{ key: 'q6-1-square', npc: 'v126-taisui-outer-square', topic: '太歲府|不老泉|古廟|區域傳聞', label: '向太歲府外廣場說書人打聽傳聞' }]),
      EARLY_STEP('q6-2', 'w-xianjie-taisui/taisui-outer-market', 2770, [], '至太歲坊市向掌櫃打聽太歲仙府外圍與不老泉舊事。',
        '至太歲坊市，ask 太歲坊市掌櫃 about 太歲府。',
        [{ key: 'q6-2-steward', npc: 'taisui-market-steward', topic: '太歲府|不老泉|太歲|來歷', label: '向太歲坊市掌櫃詢問太歲府' }]),
    ]),
    rewardXianyuan: 300,
  }),
]);

export const XIANJIE_EARLY_TOTAL = XIANJIE_EARLY_MAINLINE.length; // 6
export const XIANJIE_EARLY_BY_ID = Object.freeze(Object.fromEntries(XIANJIE_EARLY_MAINLINE.map((ch) => [ch.id, ch])));
export const XIANJIE_EARLY_BY_CHAPTER = Object.freeze(Object.fromEntries(XIANJIE_EARLY_MAINLINE.map((ch) => [ch.chapter, ch])));
export const XIANJIE_EARLY_ROOMS = Object.freeze([...new Set(XIANJIE_EARLY_MAINLINE.flatMap((ch) => ch.steps.map((s) => s.room)))]);
export const XIANJIE_EARLY_NPCS = Object.freeze([...new Set(XIANJIE_EARLY_MAINLINE.flatMap((ch) => ch.npcs || []))]);
export const XIANJIE_EARLY_KILL_KEYS = Object.freeze([...new Set(XIANJIE_EARLY_MAINLINE.flatMap((ch) => ch.steps.flatMap((s) => s.kills)))]);

export function earlyChapterLabel(ch) {
  return ch ? `前期 ${ch.chapter}・${ch.label}` : '';
}

export function earlyStepConditionText(step, ch = null) {
  if (!step) return '';
  const parts = [];
  const lv = step.minLevel || ch?.minLevel;
  if (lv) parts.push(`等級 L${lv}+`);
  for (const a of step.asks || []) parts.push(`詢問 ${a.label || a.npc}`);
  for (const k of step.kills || []) parts.push(`擊殺 ${k}`);
  parts.push(`抵達 ${step.room}`);
  return parts.join('、');
}

export default STORY_EVENTS;
