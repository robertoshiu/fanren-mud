// v119：仙界篇「冥寒仙府現世」、無常盟面具系統、三界開局與仙界雙修女角內容模組。
// 房間以 zone 本地 id 定義並補充至既有仙界十界域（延遲掛載，不影響靈界／人界既有存檔）。
export const MINGHAN_ROOM_DEFS = Object.freeze({
  // v124：舊紅月島／黑風房併入黑風海域（w-xianjie-heifeng），原靈寰界 5 房舊址已補新房。
  'w-xianjie-heifeng': [
    {
      id: 'hongyue-gongshuhong-fort', name: '紅月島・公輸鴻堡', flags: ['outdoor', 'boss-room'],
      coords: [-35, 17, 0], edges: [['hongyue-ancient-cave', 'hongyue-gongshuhong-fort']],
      desc: '紅月島最深處的公輸鴻堡，堡牆以血紋異石砌成，海霧中紅月倒影如血。島主公輸鴻與伏凌宗援兵踞堡而守，無常盟紅級成員蛟三正集結人手破護島大陣。',
      details: { 地勢: '公輸鴻堡孤懸紅月島東崖，三面環海，護島大陣罩住全堡。', 傳聞: 'Event 01：與蛟三、蛟八、蛟九、蛟十六合力圍殺島主公輸鴻，可奪其遺寶與紅級功勳。' },
    },
    {
      id: 'bingji-island-dange', name: '冰極島・平遙子丹閣', flags: ['outdoor', 'boss-room'],
      coords: [-37, 17, 0], edges: [['heifeng-west-route', 'bingji-island-dange'], ['bingji-island-dange', 'shengkui-outer-isles']],
      desc: '北寒海域冰極島上，北寒仙宮秘點的丹閣終年寒霧繚繞；丹閣主人平遙子為仙宮頂尖地丹師，閣中丹爐未熄，異香與寒氣一同自窗縫滲出。',
      details: { 地勢: '丹閣立於冰極島北崖，經黑風西航道與冰極島外港相連。', 傳聞: 'Event 05：潛入冰極島滅殺平遙子奪丹爐，撤離時將遭金仙古傑化身跨空追殺。' },
    },
    {
      id: 'shengkui-outer-isles', name: '聖傀門外圍群島', flags: ['outdoor', 'boss-room'],
      coords: [-38, 17, 0], edges: [['shengkui-outer-isles', 'shengkui-forbidden-gate']],
      desc: '聖傀門外圍群島礁石錯落，傀影與仙光在各島之間此起彼落；十方樓與伏凌宗的修士正圍攻各島，聖傀門弟子死守不退。',
      details: { 地勢: '群島環抱聖傀門禁地，是外圍最後一道屏障。', 傳聞: 'Event 02／06：合力守島、斬殺方磐與重鑾，可奪金仙傀儡與第二枚無常面具。' },
    },
    {
      id: 'shengkui-forbidden-gate', name: '聖傀門禁地門口', flags: ['outdoor', 'boss-room'],
      coords: [-39, 17, 0], edges: [],
      desc: '聖傀門禁地石門上有萬傀浮雕，白奉義與數名白家舊部守於門前；方磐師兄重鑾正率伏凌宗精銳強攻，門內隱約可見金仙傀儡煉造台。',
      details: { 地勢: '禁地門口背山面海，石門內即是聖傀門千年傀庫。', 傳聞: 'Event 06：滅殺重鑾奪取【金仙傀儡】，門後可遇冷焰老祖得《大周天星元功》半部。' },
    },
  ],
  // v124：舊北寒 9 房冥寒仙府建築併入冥寒仙府板塊（w-xianjie-minghan），與新 24 房去重整合。
  'w-xianjie-minghan': [
    {
      id: 'minghan-abyss-upper', name: '冥寒深淵・上層遺骸灘', flags: ['outdoor', 'boss-room'],
      coords: [-38, 9, -1], edges: [['taiyi-seal-cave', 'minghan-abyss-upper']],
      desc: '自太乙灰仙封印窟逐級而下，冥寒深淵上層是一片骸骨灘；上古巨獸與仙修的殘骸層層堆疊，深淵寒氣如刀，隱有灰色霧氣自底層翻湧而上。',
      details: { 地勢: '上層遺骸灘位於封印窟正下方，再往下便是深淵底部。', 傳聞: 'Event 08：與魔光下潛深淵底部，發現巨鼠與太乙灰仙遺骸。' },
    },
    {
      id: 'minghan-abyss-bottom', name: '冥寒深淵底部・太乙灰仙塚', flags: ['outdoor', 'boss-room'],
      coords: [-38, 9, -2], edges: [['minghan-abyss-upper', 'minghan-abyss-bottom']],
      desc: '深淵底部寒霧凝成實質，一具巨大的巨鼠遺骸與太乙灰仙屍體並陳於寒玉之上；灰仙遺威未散，太乙噬金仙的噬金之氣自暗處襲來，更有青狐族大羅強者冷眼旁觀。',
      details: { 地勢: '深淵底部四壁無路，唯上方可回上層遺骸灘。', 傳聞: 'Event 08：金童吞噬巨鼠得【巨鼠尾骨】，魔光煉化太乙灰仙屍體，三方合力擊殺太乙噬金仙。' },
    },
  ],
  'w-xianjie-heitu': [
    {
      id: 'heitu-mask-broker-gallery', name: '黑土・面具經紀暗廊', flags: ['outdoor', 'boss-room'],
      coords: [-1, -8, 0], edges: [['heifeng-dark-alley', 'heitu-mask-broker-gallery']],
      desc: '黑土仙域暗巷盡頭的一條暗廊，無常盟各級面具經紀在此匿影交易；廊壁掛滿無臉面具，燭火映出無數代號，誰也不問誰的真名。',
      details: { 地勢: '暗廊與黑風暗巷相通，往來者皆戴面具。', 傳聞: 'Event 03：麟九（熊山）於此重金相邀刺殺冥寒大陸煉丹師，報酬為三百仙元石與琅銑雲石。' },
    },
  ],
  'w-xianjie-manhuang': [
    {
      id: 'minghan-outer-battlefield', name: '冥寒外域・天庭追兵戰場', flags: ['outdoor', 'boss-room'],
      coords: [15, 24, 0], edges: [['minghan-outer-battlefield', 'manhuang-blood-plain']],
      desc: '冥寒外域與蠻荒交界的荒原上，天庭追兵三大強者蚩融、蘇流、公輸天已布下天羅地網；狐三與碧佘仙子背靠背迎敵，等你一同出手。',
      details: { 地勢: '戰場夾於冥寒外域與蠻荒血原之間，罡風撕扯護體仙光。', 傳聞: 'Event 09：與狐三、碧佘仙子力戰天庭三強，擊退後可奪天庭空間座標情報。' },
    },
  ],
});

export const MINGHAN_EXTRA_SPAWNS = Object.freeze([
  ['w-xianjie-beihan', 'bailiyan-peak', 'xueying'],
  ['w-xianjie-beihan', 'bailiyan-peak', 'xiaojinhan'],
  ['w-xianjie-beihan', 'zhulong-council', 'ouyang-kuishan'],
  ['w-xianjie-minghan', 'years-lamp-terrace', 'rehuo-xianzun'],
  ['w-xianjie-minghan', 'coldmarrow-corridor', 'jingyang-shangren'],
]);

const Q = (zone, key, def) => {
  const level = def.level;
  const cat = def.cat || 'spells';
  return [`${zone}/${key}`, {
    key, name: def.name, title: def.title, level, gender: def.gender || 'male',
    desc: def.desc, flags: [...new Set(['spar', ...(def.flags || [])])],
    skills: { force: level, [cat]: level, dodge: level, parry: level, literate: Math.min(level, 150) },
    weapon: def.weapon || 'common/wand', drops: def.drops || [],
    ask: { 來歷: `${def.name}：${def.title}。`, 冥寒仙府: '冥寒仙君遺府現世，北寒四宗、無常盟與天庭都在爭奪其中丹藥與秘寶。', ...(def.asks || {}) },
    _xianjie: true, _v119: true, aliases: def.aliases || [],
  }];
};

export const MINGHAN_NPCS = Object.freeze({
  'w-xianjie-heifeng': Object.freeze([
    // v124：原 red moon island 房已併入黑風海域。
    Q('w-xianjie-heifeng', 'gongshuhong', {
      name: '公輸鴻', title: '紅月島島主・真仙圓滿', level: 2280, flags: ['boss', 'main'],
      aliases: ['公輸鴻', '公输鸿', 'hongyue-island-lord'],
      desc: '紅月島島主公輸鴻，真仙圓滿修為，府中藏盡紅月海域奇珍；他勾結伏凌宗，對無常盟的追殺早有防備。',
      drops: ['xian/gongshuhong-yibao', 'xian/langxian-yunshi'],
    }),
    Q('w-xianjie-heifeng', 'lukun', {
      name: '陸坤', title: '無常盟蛟九・蛟三舊部', level: 2140, flags: ['guide'],
      aliases: ['蛟九', '陸坤'],
      desc: '陸坤慵懶倚在堡外礁石上，自稱蛟九，是蛟三手下最老資格的幫手之一。',
    }),
    Q('w-xianjie-heifeng', 'lumo', {
      name: '陸墨', title: '無常盟蛟十六', level: 2100, flags: ['guide'],
      aliases: ['蛟十六', '陸墨'],
      desc: '陸墨沉默寡言，手中把玩著一柄無鋒短刃，江湖代號蛟十六。',
    }),
    Q('w-xianjie-heifeng', 'jiaoba', {
      name: '蛟八', title: '無常盟青級暗殺手', level: 2120, flags: ['guide'],
      desc: '蛟八身形隱在紅月影裡，是蛟三召集的刺殺好手。',
    }),
    Q('w-xianjie-heifeng', 'pingyaozi', {
      name: '平遙子', title: '冰極島・北寒仙宮頂尖地丹師', level: 2580, flags: ['boss', 'main'],
      aliases: ['平遙子', '平遥子'],
      desc: '平遙子一身丹香混著寒氣，指間丹火不熄；他為北寒仙宮煉製太乙、金仙高階丹藥，丹閣中藏盡丹方與成丹。',
      drops: ['xian/pingyaozi-danlu'],
    }),
    Q('w-xianjie-heifeng', 'gujie-huashen', {
      name: '古傑化身', title: '金仙・北寒仙宮執法化身', level: 2720, flags: ['boss', 'main'],
      aliases: ['古傑', '古杰化身'],
      desc: '金仙古傑的化身跨空而至，周身金仙壓制如實質山嶽，一掌拍落便令冰極島寒霧凝結成牆。',
      drops: ['xian/langxian-yunshi'],
    }),
    Q('w-xianjie-heifeng', 'xuehan', {
      name: '血寒', title: '金仙初期・冥寒血道奪寶者', level: 2420, flags: ['boss', 'main'],
      aliases: ['血寒'],
      desc: '血寒一身血道煞氣，北寒海域中專挑冥寒仙府現世的亂局劫殺奪寶，是追蹤島主之女必除的攔路強敵。',
      drops: ['xian/langxian-yunshi'],
    }),
    Q('w-xianjie-heifeng', 'fangpan', {
      name: '方磐', title: '真仙圓滿／金仙初・伏凌宗宿敵', level: 2380, flags: ['boss', 'main'],
      aliases: ['方磐', '方盘'],
      desc: '方磐一身伏凌宗玄煞劍意，陰險狡詐，與師兄重鑾先後與你爆發奪寶衝突。',
      drops: ['xian/wuchang-mask-hou-shiyi'],
    }),
    Q('w-xianjie-heifeng', 'sunke', {
      name: '孫克', title: '真仙後期・燭龍道探險隊', level: 2250, flags: ['guide'],
      desc: '孫克是燭龍道冥寒仙府探險隊的老練修士，對北寒勢力角力與外圍地形如數家珍。',
      asks: { 冥寒仙府: '仙府八房立體副本，外殿往東是寒髓冰廊；再深處有歲月神燈台與太乙灰仙封印窟。' },
    }),
    Q('w-xianjie-heifeng', 'chongluan', {
      name: '重鑾', title: '金仙初期・方磐師兄', level: 2620, flags: ['boss', 'main'],
      aliases: ['重鑾', '重銮'],
      desc: '重鑾踏著傀影而來，師兄弟二人皆是北寒宿敵；其腰間懸著一具流轉金光的傀儡核心。',
      drops: ['xian/jinxian-puppet-core', 'xian/dazhoutian-xingyuan-gong'],
    }),
  ]),
  'w-xianjie-beihan': Object.freeze([
    Q('w-xianjie-beihan', 'xueying', {
      name: '雪鶯', title: '北寒仙宮副宮主・太乙中期', level: 3080, gender: 'female', flags: ['boss'],
      aliases: ['雪鶯', '雪莺'],
      desc: '雪鶯一襲冰羽宮裝，輔佐宮主蕭晉寒執掌北寒仙宮；她佈局八金仙圍剿百里炎，笑意從不及眼底。',
      drops: ['xian/langxian-yunshi'],
    }),
    Q('w-xianjie-beihan', 'xiaojinhan', {
      name: '蕭晉寒', title: '北寒仙宮宮主・太乙圓滿', level: 3440, flags: ['boss', 'main'],
      aliases: ['蕭晉寒', '萧晋寒'],
      desc: '蕭晉寒端坐北寒仙宮雲座，太乙圓滿仙威壓得整座主峰靈氣凝滯；他與八名燭龍道金仙設局圍攻百里炎。',
      drops: ['xian/langxian-yunshi'],
    }),
    Q('w-xianjie-beihan', 'ouyang-kuishan', {
      name: '歐陽奎山', title: '燭龍道叛變金仙', level: 2740, flags: ['boss'],
      aliases: ['歐陽奎山', '欧阳奎山'],
      desc: '歐陽奎山本是燭龍道金仙，卻倒向蕭晉寒參與圍剿道主百里炎。',
      drops: ['xian/langxian-yunshi'],
    }),
  ]),
  'w-xianjie-minghan': Object.freeze([
    Q('w-xianjie-minghan', 'rehuo-xianzun', {
      name: '熱火仙尊', title: '冥寒仙府・隱世火道大能', level: 3420, flags: ['guide', 'main'],
      aliases: ['熱火仙尊', '热火仙尊'],
      desc: '熱火仙尊性情古怪卻極有義氣，一身火道陣道修為深不可測；他於歲月神燈台與冥寒仙府深處多次提點來者。',
      asks: { 冥寒仙府: '仙府深處玄冰重水與歲月神燈並存，太乙遺產不少，陷阱亦不少。', 歲月塔: '歲月神燈台曾鎮住時光亂流，往深處走可尋太乙灰仙遺塚。' },
      drops: ['xian/langxian-yunshi'],
    }),
    Q('w-xianjie-minghan', 'jingyang-shangren', {
      name: '景陽上人', title: '金仙後期・仙界散修大能', level: 2660, flags: ['guide'],
      aliases: ['景陽上人', '景阳上人'],
      desc: '景陽上人博識古修秘聞，於冥寒仙府與你短暫合作破禁，言談間盡是上古仙府掌故。',
      asks: { 冥寒仙府: '冥寒仙君乃上古大羅強者，府中禁制多以玄冰與時間二道相合。' },
    }),
    Q('w-xianjie-minghan', 'taiyi-shijinxian', {
      name: '太乙噬金仙', title: '太乙後期・噬金古仙', level: 3260, flags: ['boss', 'main'],
      aliases: ['噬金仙', '太乙噬金仙'],
      desc: '太乙噬金仙自深淵寒霧中撲出，吞噬金鐵與法則護盾如食五穀；牠循巨鼠遺骸的氣味而來。',
      drops: ['xian/jushu-weigu', 'xian/taiyi-gray-remains'],
    }),
    Q('w-xianjie-minghan', 'qinghu-daluo', {
      name: '青狐族大羅', title: '青狐族・大羅境強者', level: 3780, flags: ['boss'],
      aliases: ['青狐族大羅'],
      desc: '深淵之底忽有青影浮現，青狐族大羅強者一現身便震懾四方，寒霧為之退散；祂只是淡淡看了一眼，便隱入虛空。',
      asks: { 青狐族: '天狐一族分支眾多；青狐族守護著遠古血脈與蠻荒秘辛。' },
      drops: ['xian/langxian-yunshi'],
    }),
  ]),
  'w-xianjie-manhuang': Object.freeze([
    Q('w-xianjie-manhuang', 'bishe-xianzi', {
      name: '碧佘仙子', title: '金仙～太乙・天庭追兵戰場盟軍', level: 2980, gender: 'female', flags: ['guide', 'main'],
      aliases: ['碧佘仙子'],
      desc: '碧佘仙子一身碧光如蛇鱗流轉，與狐三並肩迎戰天庭追兵；她眼波流轉間已布下數層困陣。',
      asks: { 天庭三強: '蚩融、蘇流、公輸天皆是天庭精銳；三人聯手，需以陣法分而破之。' },
    }),
    Q('w-xianjie-manhuang', 'chilong', {
      name: '蚩融', title: '天庭追兵・金仙～太乙', level: 3180, flags: ['boss', 'main'],
      aliases: ['蚩融'],
      desc: '蚩融周身赤煞翻騰，是天庭追兵中最為悍勇者，一擊可裂山斷河。',
      drops: ['xian/tianting-space-coord'],
    }),
    Q('w-xianjie-manhuang', 'suliu', {
      name: '蘇流', title: '天庭追兵・金仙～太乙', level: 3080, flags: ['boss', 'main'],
      aliases: ['蘇流', '苏流'],
      desc: '蘇流神態溫文，出手卻是流轉不定的空間刃網，最擅斷人退路。',
      drops: ['xian/tianting-space-coord'],
    }),
    Q('w-xianjie-manhuang', 'gongshutian', {
      name: '公輸天', title: '天庭追兵・金仙～太乙', level: 3100, flags: ['boss', 'main'],
      aliases: ['公輸天', '公输天'],
      desc: '公輸天佈下天庭仙陣，陣旗過處天光如網籠罩荒原；他正是天庭追兵三強的主陣者。',
      drops: ['xian/tianting-space-coord'],
    }),
    Q('w-xianjie-manhuang', 'husan-ally', {
      name: '狐三（冥寒外域）', title: '天狐族・冥寒外域盟軍', level: 3050, flags: ['guide'],
      aliases: ['冥寒狐三'],
      desc: '狐三瞇眼笑道：天庭這回下了本錢，不過你我聯手，未必不能把他們留在這裡。',
      asks: { 天庭: '天庭以時間法則鎮壓萬界，追兵三強只是前鋒。' },
    }),
  ]),
});

export const MINGHAN_ITEMS = Object.freeze([
  {
    id: 'xian/qingzhufengyun-jian', key: 'qingzhufengyun-jian', name: '青竹蜂雲劍（基礎）',
    desc: '人界青竹蜂雲劍蛻變的仙界基礎本命飛劍；仙界開局配發，可溫養為重水真輪的三十六劍之一。',
    type: 'weapon', unit: '柄', value: 18000000, weight: 3, weightClass: 'immortal', tier: 'immortal',
    weapon: { skill: 'sword', damage: 260 }, ids: ['青竹蜂雲劍', 'qingzhufengyun-jian'],
  },
  {
    id: 'xian/dazhoutian-xingyuan-gong', key: 'dazhoutian-xingyuan-gong', name: '《大周天星元功》（半部）',
    desc: '冷焰老祖於禁地門口親授的仙界高階煉體玄功，為《小北斗星元功》進階篇；可將玄竅上限自 360 處推升至 720+ 處。',
    type: 'book', unit: '冊', value: 36000000, weight: 1, tier: 'immortal',
    book: { skill: 'dazhoutian-xingyuan-gong', max: 4500 },
    ids: ['《大周天星元功》', '大周天星元功', 'dazhoutian-xingyuan-gong'],
  },
  {
    id: 'xian/langxian-yunshi', key: 'langxian-yunshi', name: '琅銑雲石',
    desc: '仙界頂級稀有仙材，重鑄本命飛劍與煉製高階仙傀的必需之物；無常盟重金懸賞常以此物為報酬。',
    type: 'misc', unit: '塊', value: 20000000, weight: 1, tier: 'immortal',
    ids: ['琅銑雲石', '琅铣云石', 'langxian-yunshi'],
  },
  {
    id: 'xian/jushu-weigu', key: 'jushu-weigu', name: '巨鼠尾骨',
    desc: '深淵底部上古巨鼠遺骸之尾骨，金童吞噬後凝成【噬金破界刺】；可裝備於噬金蟲王（金童）pet_weapon 槽位，專克太乙級法則護盾。',
    type: 'petgear', unit: '根', value: 26000000, weight: 2, petGearFor: 'shijin', petEquipSlot: 'pet_weapon',
    petStage: 'xianjie', petStats: { atkPct: 0.22, pierce: 0.3, skillPct: 0.12 },
    ids: ['巨鼠尾骨', 'jushu-weigu', '噬金破界刺'],
  },
  {
    id: 'xian/jinxian-puppet-core', key: 'jinxian-puppet-core', name: '金仙傀儡核心',
    desc: '自方磐師兄重鑾身上奪得的金仙傀儡核心；憑此可於 deploy 槽位部署【金仙傀儡】（仙界前期最強肉盾傀儡），並可銜接聖傀門白奉義升級改造。',
    type: 'misc', unit: '枚', value: 28000000, weight: 1, tier: 'immortal', puppetCore: 'jinxian-puppet',
    ids: ['金仙傀儡核心', '金仙傀儡', 'jinxian-puppet'],
  },
  {
    id: 'xian/wuchang-mask-hou-shiyi', key: 'wuchang-mask-hou-shiyi', name: '無常盟青級面具・貉十一',
    desc: '聖傀門混戰中奪得的第二枚青級面具，代號「貉十一」；可於 mask switch 貉十一 切換代號接取原本身分衝突的秘密任務。',
    type: 'misc', unit: '面', value: 12000000, weight: 1, tier: 'immortal', maskTier: '青', maskCodename: '貉十一',
    ids: ['貉十一', '青級面具', '無常盟青級面具', 'wuchang-mask-hou-shiyi'],
  },
  {
    id: 'xian/gongshuhong-yibao', key: 'gongshuhong-yibao', name: '公輸鴻遺寶',
    desc: '紅月島島主公輸鴻的貼身遺寶，內鎖一門上古仙陣殘篇與紅月海域藏寶圖。',
    type: 'misc', unit: '件', value: 16000000, weight: 1, tier: 'immortal',
    ids: ['公輸鴻遺寶', '公输鸿遗宝'],
  },
  {
    id: 'xian/pingyaozi-danlu', key: 'pingyaozi-danlu', name: '平遙子丹爐',
    desc: '北寒仙宮頂尖地丹師平遙子的隨身丹爐，爐壁銘刻太乙、金仙丹方；煉丹成功率大增，可於無常盟高價拍賣。',
    type: 'misc', unit: '座', value: 22000000, weight: 3, tier: 'immortal',
    ids: ['平遙子丹爐', '平遥子丹炉', '平遙子丹爐'],
  },
  {
    id: 'xian/tianting-space-coord', key: 'tianting-space-coord', name: '天庭空間座標',
    desc: '自天庭追兵陣旗中截取的天庭空間座標玉簡；反天庭聯盟憑此可潛入天庭外圍節點。',
    type: 'misc', unit: '枚', value: 24000000, weight: 1, tier: 'immortal',
    ids: ['天庭空間座標', '天庭空间坐标'],
  },
  {
    id: 'xian/taiyi-gray-remains', key: 'taiyi-gray-remains', name: '太乙灰仙遺骸',
    desc: '深淵底部太乙灰仙屍體殘骸；魔光煉化此骸後實力暴漲，向虛合族大羅灰仙肉身階段更進一步。',
    type: 'misc', unit: '具', value: 30000000, weight: 4, tier: 'immortal',
    ids: ['太乙灰仙遺骸', '太乙灰仙屍體', 'taiyi-gray-remains'],
  },
]);

export const MINGHAN_ITEM_IDS = Object.freeze(MINGHAN_ITEMS.map((x) => x.id));

export function installMinghanItems(world) {
  if (!world?.protos) return 0;
  let n = 0;
  for (const def of MINGHAN_ITEMS) {
    if (world.protos.has(def.id)) continue;
    world.protos.set(def.id, { ...def, kind: 'item', zone: 'xian' });
    if (world.content?.items && !world.content.items[def.id]) world.content.items[def.id] = { ...def };
    n++;
  }
  return n;
}

// 大周天星元功（仙界高階煉體玄功，獨立安裝，不動既有仙藝術表）。
export const MINGHAN_ART_ID = 'dazhoutian-xingyuan-gong';
export function installMinghanArts(skillsObj) {
  if (!skillsObj || typeof skillsObj !== 'object') return 0;
  if (skillsObj[MINGHAN_ART_ID]) return 0;
  skillsObj[MINGHAN_ART_ID] = {
    id: MINGHAN_ART_ID, name: '大周天星元功', type: 'force', xianjieArt: true, v119: true,
    desc: '冷焰老祖親授的仙界高階煉體玄功：《小北斗星元功》進階篇，引周天星力開玄竅，玄竅上限自 360 推升至 720+ 處。',
    performs: {
      'zhoutian-xingxuan': { name: '周天星旋', cat: 'force', damage: 0, desc: '周天星力旋開玄竅，肉身抗金仙威壓。' },
      'xingyuan-duanjin': { name: '星元鍛筋', cat: 'force', damage: 0, desc: '以星元淬筋鍛骨，玄竅穩固。' },
    },
  };
  return 1;
}

export const XIANJIE_WOMEN = Object.freeze([
  {
    id: 'ganjiuzhen', name: '甘九真（蛟三）', title: '無常盟紅級首領／輪迴殿聖女', level: 3920, mul: 1.40,
    room: 'w-xianjie-heitu/jiaosan-secret-room', style: '輪迴殿聖女', styleKey: 'lunhui-sheng',
    special: true, body: '輪迴血月體', skill: '輪迴血月斬', skillTree: ['輪迴血月斬', '六道輪迴印'],
    passive: 'mask trade 無常盟交易免手續費、天庭通緝警戒值累積速度 -40%',
    dualBonus: '無視 30% 防禦的輪迴法則爆發；與《顛鳳培元功》及輪迴法則共鳴反哺 ×1.40',
    requireFlag: 'e1', xianjie: true,
  },
  {
    id: 'luyuqing', name: '陸雨晴', title: '島主之女／北寒仙宮核心人物', level: 2520, mul: 1.30,
    room: 'w-xianjie-beihan/beihan-palace-outer', style: '北寒仙宮', styleKey: 'beihan-xian',
    special: true, body: '冥寒冰蓮體', skill: '冥寒冰蓮陣', skillTree: ['冥寒冰蓮陣', '冰蓮護盾'],
    passive: '探索冥寒仙府與仙界古遺跡時，太乙丹藥與秘寶掉落率 +20%',
    dualBonus: '群體冰系控制＋護盾回復；與寒冰／時間法則共鳴反哺 ×1.30',
    requireFlag: 'e4', xianjie: true,
  },
  {
    id: 'miaofa-xianzun', name: '妙法仙尊', title: '中土九元觀女仙尊／客卿', level: 3880, mul: 1.40,
    room: 'w-xianjie-zhongtu/miaofa-quiet-room', style: '九元觀客卿', styleKey: 'jiuyuan-keqing',
    special: true, body: '萬法靈域體', skill: '妙法萬象陣', skillTree: ['妙法萬象陣', '顛鳳培元共鳴'],
    passive: '主角所有主動法術與神通技能冷卻縮減 -15%，法則領悟速度 +20%',
    dualBonus: '展開萬法靈域使全隊法傷 +25% 並驅散負面狀態；與《顛鳳培元功》共鳴反哺 ×1.40',
    requireFlag: 'j5', xianjie: true,
  },
  {
    id: 'chimeng', name: '赤夢', title: '金源仙宮滅門倖存聖女', level: 3120, mul: 1.30,
    room: 'w-xianjie-jinyuan/chimeng-secret-hall', style: '金源仙宮聖女', styleKey: 'jinyuan-shengnyu',
    special: true, body: '金源分光劍體', skill: '赤夢分光劍', skillTree: ['赤夢分光劍', '分光三疊斬'],
    passive: '全體劍系本命法寶（青竹蜂雲劍／重水真輪）傷害 +20%',
    dualBonus: '【赤夢分光劍】三段金系法則連斬＋破盾 25%；與《顛鳳培元功》共鳴反哺 ×1.30',
    requireFlag: 'j3', xianjie: true,
  },
]);
export const XIANJIE_WOMAN_BY_ID = Object.freeze(Object.fromEntries(XIANJIE_WOMEN.map((w) => [w.id, w])));
export const XIANJIE_STYLE_LABELS = Object.freeze({ 'lunhui-sheng': '輪迴殿聖女', 'beihan-xian': '北寒仙宮', 'jiuyuan-keqing': '九元觀客卿', 'jinyuan-shengnyu': '金源仙宮聖女' });

// 無常盟面具任務池（青級／紅級；均可於仙界任意非戰鬥房隨時派發）。
export const WUCHANG_QUESTS = Object.freeze([
  { id: 'q-hongyue-island', tier: '紅', name: '紅月島圍殺公輸鴻', issuer: '蛟三（甘九真）', minLevel: 2180, target: 'gongshuhong', targetName: '公輸鴻', room: 'w-xianjie-heifeng/hongyue-gongshuhong-fort', rewardXianyuan: 420, rewardItems: ['xian/langxian-yunshi', 'xian/gongshuhong-yibao'], points: 50, desc: '集結蛟八、蛟九、蛟十六共赴紅月島，合力破除護島大陣圍殺島主公輸鴻。' },
  { id: 'q-shengkui-defense', tier: '紅', name: '聖傀門防禦戰・奪取面具', issuer: '麟三（雲霓）', minLevel: 2260, target: 'fangpan', targetName: '方磐', room: 'w-xianjie-heifeng/shengkui-outer-isles', rewardXianyuan: 360, rewardItems: ['xian/wuchang-mask-hou-shiyi'], points: 40, desc: '應麟三招募馳援聖傀門防禦大戰；於混戰中斬殺敵對無常盟修士，奪取第二枚青級面具「貉十一」。' },
  { id: 'q-minghan-assassinate', tier: '青', name: '冥寒大陸刺殺煉丹師', issuer: '麟九（熊山）', minLevel: 2320, target: 'pingyaozi', targetName: '平遙子', room: 'w-xianjie-heifeng/bingji-island-dange', rewardXianyuan: 300, rewardItems: ['xian/langxian-yunshi'], points: 30, desc: '麟九以三百仙元石＋琅銑雲石重金相邀，與麟十七共赴冥寒大陸刺殺神秘煉丹師；事後驚覺目標竟是天庭仙宮人員。' },
  { id: 'q-island-search', tier: '青', name: '尋找島主之女陸雨晴', issuer: '北寒仙宮線索', minLevel: 2380, target: 'xuehan', targetName: '血寒', room: 'w-xianjie-beihan/beihan-palace-outer', rewardXianyuan: 240, rewardItems: [], points: 25, desc: '追蹤失蹤的島主之女陸雨晴，擊退沿途截殺的血寒等敵修並護送其脫險。' },
  { id: 'q-shifang-defense', tier: '青', name: '十方樓防禦戰', issuer: '麟九（熊山）', minLevel: 2540, target: 'chongluan', targetName: '重鑾', room: 'w-xianjie-heifeng/shengkui-forbidden-gate', rewardXianyuan: 280, rewardItems: ['xian/langxian-yunshi'], points: 30, desc: '合力守島滅殺十方樓與伏凌宗來敵，掩護白素媛與白家舊部。' },
  { id: 'q-tianting-hunt', tier: '紅', name: '反獵天庭追兵', issuer: '蛟三（甘九真）／狐三', minLevel: 3050, target: 'suliu', targetName: '蘇流', room: 'w-xianjie-manhuang/minghan-outer-battlefield', rewardXianyuan: 600, rewardItems: ['xian/tianting-space-coord'], points: 80, desc: '與狐三、碧佘仙子並肩迎戰天庭追兵三強，擊退後奪取天庭空間座標情報。' },
]);
export const WUCHANG_TRADE = Object.freeze([
  { item: 'xian/langxian-yunshi', price: { xianyuan: 800 }, label: '仙界頂級仙材（重鑄本命飛劍／煉製仙傀）' },
  { item: 'xian/dazhoutian-xingyuan-gong', price: { xianyuan: 3000 }, label: '《大周天星元功》（半部）玄功玉簡' },
  { item: 'xian/pingyaozi-danlu', price: { xianyuan: 1800 }, label: '平遙子丹爐' },
  { item: 'xian/jushu-weigu', price: { yunshi: 1 }, label: '巨鼠尾骨（金童 pet_weapon）' },
  { item: 'xian/jinxian-puppet-core', price: { xianyuan: 5000 }, label: '金仙傀儡核心（deploy jinxian-puppet）' },
  { item: 'xian/wuchang-mask-hou-shiyi', price: { xianyuan: 1200 }, label: '無常盟青級面具・貉十一' },
]);

// 冥寒仙府現世：九大指定任務事件。
export const MINGHAN_EVENTS = Object.freeze([
  { no: 1, id: 'e1', name: '紅月島圍殺公輸鴻', levels: 'L2180+', room: 'w-xianjie-heifeng/hongyue-gongshuhong-fort', minLevel: 2180, kills: ['gongshuhong'], rewardItems: ['xian/gongshuhong-yibao', 'xian/langxian-yunshi'], rewardXianyuan: 200, partner: 'ganjiuzhen', desc: '蛟三集結蛟八、蛟九、蛟十六與玩家共赴紅月島，合力破除護島大陣圍殺島主公輸鴻。' },
  { no: 2, id: 'e2', name: '聖傀門防禦戰・奪取「貉十一」面具', levels: 'L2260+', room: 'w-xianjie-heifeng/shengkui-outer-isles', minLevel: 2260, kills: ['fangpan'], rewardItems: ['xian/wuchang-mask-hou-shiyi'], rewardXianyuan: 120, mask: '貉十一', desc: '應麟三（雲霓）招募馳援聖傀門防禦大戰；於多方混戰中斬殺敵對修士，奪取青級面具「貉十一」。' },
  { no: 3, id: 'e3', name: '冥寒大陸刺殺煉丹師（天庭暗線）', levels: 'L2320+', room: 'w-xianjie-heifeng/bingji-island-dange', minLevel: 2320, kills: ['pingyaozi'], rewardItems: ['xian/langxian-yunshi'], rewardXianyuan: 300, desc: '麟九（熊山）以三百仙元石＋琅銑雲石重金相邀刺殺神秘煉丹師；事後驚覺目標竟是天庭仙宮人員。' },
  { no: 4, id: 'e4', name: '尋找島主之女陸雨晴', levels: 'L2380+', room: 'w-xianjie-beihan/beihan-palace-outer', minLevel: 2380, kills: ['xuehan'], rewardItems: ['xian/pingyaozi-danlu'], rewardXianyuan: 150, partner: 'luyuqing', desc: '追蹤並解救失蹤的島主之女陸雨晴，擊退沿途截殺的血寒等敵修並護送其脫險。' },
  { no: 5, id: 'e5', name: '冰極島斬平遙子・抗金仙古傑化身', levels: 'L2460+', room: 'w-xianjie-heifeng/bingji-island-dange', minLevel: 2460, kills: ['pingyaozi', 'gujie-huashen'], rewardItems: ['xian/langxian-yunshi'], rewardXianyuan: 260, desc: '潛入冰極島滅殺北寒仙宮頂尖地丹師平遙子，撤離時遭金仙古傑化身跨空追殺，苦戰取勝。' },
  { no: 6, id: 'e6', name: '合守靈島・救白素媛・得《大周天星元功》與金仙傀儡', levels: 'L2540+', room: 'w-xianjie-heifeng/shengkui-forbidden-gate', minLevel: 2540, kills: ['chongluan'], rewardItems: ['xian/dazhoutian-xingyuan-gong', 'xian/jinxian-puppet-core'], rewardXianyuan: 240, desc: '與麟九合力守島滅殺十方樓三名真仙；救下白素媛、重逢白奉義，於禁地門口遇冷焰老祖獲授《大周天星元功》半部，再滅重鑾奪金仙傀儡。' },
  { no: 7, id: 'e7', name: '蕭晉寒聯八大金仙圍剿百里炎', levels: 'L2680+', room: 'w-xianjie-beihan/bailiyan-peak', minLevel: 2680, kills: ['ouyang-kuishan'], rewardItems: ['xian/langxian-yunshi'], rewardXianyuan: 320, desc: '北寒仙宮宮主蕭晉寒聯合副宮主雪鶯與八名燭龍道金仙設局圍攻道主百里炎；百里炎爆發大羅真身反撲，玩家護送呼言道人脫身並奪宗門秘藏。' },
  { no: 8, id: 'e8', name: '深淵底部・金童吞巨鼠・魔光煉太乙灰仙', levels: 'L2850+', room: 'w-xianjie-minghan/minghan-abyss-bottom', minLevel: 2850, kills: ['taiyi-shijinxian'], rewardItems: ['xian/jushu-weigu', 'xian/taiyi-gray-remains'], rewardXianyuan: 380, pet: 'shijin', desc: '與魔光下潛深淵底部，發現太乙灰仙屍體與上古巨鼠遺骸；金童吞噬巨鼠遺骸得巨鼠尾骨，魔光趁勢煉化太乙灰仙屍體，三方合力擊殺太乙噬金仙。' },
  { no: 9, id: 'e9', name: '助狐三與碧佘仙子力戰天庭三強', levels: 'L3050+', room: 'w-xianjie-manhuang/minghan-outer-battlefield', minLevel: 3050, kills: ['chilong', 'suliu', 'gongshutian'], rewardItems: ['xian/tianting-space-coord'], rewardXianyuan: 500, desc: '與狐三、碧佘仙子並肩作戰，正面迎戰天庭追兵三大強者蚩融、蘇流、公輸天，擊退天庭精銳並奪得天庭空間座標情報。' },
]);
