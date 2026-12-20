// v113《凡人修仙傳・靈界篇》原著經典劇情增補：金悅／白璧／雷蘭、越隆老祖、五光族魚店主、
// 廣寒界、蟹道人覺醒、冥河之地、苦靈島大戰、單挑始祖、佛門舍利×明王訣、驚蟄十二變高階共鳴。
// 本模組只做「內容注入＋地理座標延伸」：由 lingjie-v21-world.js 在 applyLingjieV22Geography 之前呼叫，
// 房間建立後由 v2.2 地理統一寫入 x/y/z、exits、portals，維持 8 板塊內互逆連通與傳送陣跨域。
import { LINGJIE_GEOGRAPHY } from './lingjie-v22-geo.js';

const M = 'w-lingjie-mortal';
const T = 'w-lingjie-tianyuan';
const FE = 'w-lingjie-fengyuan-clans';
const L = 'w-lingjie-leiming';
const X = 'w-lingjie-xuetian';
const W = 'w-lingjie-wilds';
const MJ = 'w-lingjie-mojie';

const weapon = (name, skill, damage, desc, ids = []) => ({
  name, desc, type: 'weapon', unit: '柄', weight: 4, value: Math.round(damage * 950),
  ids: [name, ...ids], weapon: { skill, damage },
});
const misc = (name, desc, value, unit = '件', ids = []) => ({
  name, desc, type: 'misc', unit, weight: 1, value, ids: [name, ...ids],
});
const accessory = (name, desc, ac, value, ids = []) => ({
  name, desc, type: 'armor', unit: '件', weight: 2, value, ids: [name, ...ids],
  armor: { slot: 'accessory', ac },
});

// 新增鑰匙道具／武器／法寶素材（依板塊 zone.items 掛載；原型 id 自動為 `${zone}/${key}`）
export const SAGA_ITEMS = Object.freeze({
  [L]: {
    'mingwang-page': misc('《明王訣》殘頁', '雷鳴古戰場與金剛禪院遺脈流傳的佛門煉體殘頁；L459 結丹後可依此啟動佛門築體（明王初成），氣血 +12%、對魔氣煞氣傷害減免 +10%。', 60000, '頁', ['mingwang-page', '明王訣', '明王訣殘頁', '明王诀']),
    'guanghan-token': misc('廣寒令', '魚店主以五光族庫藏換出的秘境通行令，憑此可自廣寒界空間祭壇出入廣寒界。', 200000, '面', ['guanghan-token', '廣寒令']),
    'guanghan-astrolabe': misc('廣寒儀', '廣寒宮主殿遺留的仙界遺寶，可施展「重力鎮壓」使敵方閃避與行動遲滯 25%。', 900000, '座', ['guanghan-astrolabe', '廣寒儀']),
    'xiedao-dormant': misc('沉睡的黃金蟹傀儡', '廣寒古傀儡殿拾得的破損仙傀（沉睡的黃金蟹傀儡）；須歷雷鳴蓄電、金雷引脈、魔劫喚醒五階段方能成為偽仙傀儡蟹道人。', 1800000, '具', ['xiedao-dormant', '沉睡的黃金蟹傀儡', '黃金蟹傀儡']),
    'taiyi-herb': misc('太乙丹材', '廣寒仙界藥園所產的仙界靈藥，煉製合體／大乘突破丹藥之核心主藥。', 320000, '株', ['taiyi-herb', '太乙丹材']),
    'qingluo-fruit': misc('青羅果', '廣寒仙界藥園所結的靈果，可作太乙丹輔藥，亦可直接服用穩固神魂。', 260000, '枚', ['qingluo-fruit', '青羅果']),
  },
  [T]: {
    'vajra-relic': misc('佛門金剛舍利', '冥河神乳潭古僧遺骸所留的金剛舍利；L987 化神後可入駐神識海成「佛道印記」（不佔靈獸位），免疫魔念侵蝕、修習梵聖真魔功不走火入魔。', 1500000, '枚', ['vajra-relic', '金剛舍利', '佛門金剛舍利']),
    'minghe-shenru': misc('冥河神乳', '冥河神乳潭深處凝聚的頂級天材地寶；可永久強化神識與內力，亦為蟹道人金雷引脈必備材料。', 1200000, '滴', ['minghe-shenru', '冥河神乳']),
  },
  [FE]: {
    'tianpeng-feather': accessory('天鵬聖羽', '天鵬聖族真羽，可作飾品佩戴：身法與遁速 +18%；亦為驚蟄十二變「游天鯤鵬」真靈材料。', 75, 600000, ['tianpeng-feather', '天鵬聖羽']),
    'wuse-peacock-feather': misc('五色孔雀真羽', '五光族五色孔雀真羽，驚蟄十二變「五色孔雀」真靈材料；可強化五色神光刷寶機率。', 550000, '根', ['wuse-peacock-feather', '五色孔雀真羽']),
    'zixiao-sword': weapon('雷蘭紫霄劍', 'sword', 520, '天鵬聖女雷蘭所使靈寶劍，雷系劍傷 +20%，附帶麻痺效果，適合元嬰～合體劍修。', ['zixiao-sword', '紫霄劍']),
    'tianpeng-spear': weapon('白璧天鵬槍', 'staff', 540, '天鵬少主白璧的長兵靈寶，風雷突刺破甲，適合法體雙修近戰流。', ['tianpeng-spear', '天鵬槍']),
    'yuelong-seal': misc('越隆飛靈聖印', '飛靈族大乘老祖越隆所持聖印；3 回合內全抗 +25% 並強化驚蟄十二變傷害 +15%。', 1600000, '印', ['yuelong-seal', '飛靈聖印']),
  },
  [MJ]: {
    'liuji-banner': misc('六極魔幡', '六極始祖魔道靈寶，魔霧干擾敵方命中並震盪神識。', 1800000, '面', ['liuji-banner', '六極魔幡']),
    'baohua-vine': misc('寶花玄天仙藤', '寶花始祖結盟所贈玄天仙藤，群體纏繞控場並每回合回復氣血，大乘終戰續航神器。', 1700000, '株', ['baohua-vine', '玄天仙藤']),
  },
});

const ABILITIES = (name, level) => {
  const boost = level >= 1688 ? 1.18 : 1;
  return [
    { name: `${name}・本命神通`, kind: 'damage', mult: 2.4 * boost, chance: 0.2, charge: level >= 987, warn: `{HIR}${name}周身靈光大盛，正在蓄積本命神通！{NOR}`, msg: `$N催動本命靈光，一記「${name}・本命神通」直取$n的$l！` },
    { name: `${name}・靈域鎮壓`, kind: 'aoe', mult: 1.6 * boost, chance: 0.13, msg: `$N展開靈域，「${name}・靈域鎮壓」向四周橫掃，$n被靈壓逼得連退數步！` },
    { name: `${name}・回元秘術`, kind: 'heal', amount: 0.14, chance: 0.1, below: 0.55, msg: `$N掐訣運轉回元秘術，周身靈力倒卷，傷勢以肉眼可見的速度恢復。` },
  ];
};

// 新增原著角色（不設師門 master，避免動到 22 派藝術歸屬表；互動以 ask／切磋／掉落為主）
const npc = (zone, key, def) => {
  const level = def.level;
  const cat = def.cat || 'spells';
  const skills = { force: level, [cat]: level, dodge: level, parry: level, literate: Math.min(level, 150) };
  return [`${zone}/${key}`, {
    name: def.name, title: def.title, ids: [def.name, key, ...(def.aliases || [])],
    gender: def.gender || 'male', level, desc: def.desc, kind: 'npc', zone,
    flags: [...new Set(def.flags || [])], skills, enable: {},
    weapon: def.weapon || 'common/steel-sword', wear: [],
    abilities: def.abilities || ABILITIES(def.name, level),
    attackMsgs: [
      `$N抬手凝出一道靈光，直取$n的$l！`,
      `$N周身法力一蕩，威力駭人地轟向$n的$l！`,
      `$N腳踏靈紋，身形如電，一擊拍向$n的$l！`,
    ],
    drops: def.drops || [{ item: 'common/salve', chance: 0.4 }],
    ask: {
      '來歷|身分|身份|是誰': `${def.name}：${def.title}。`,
      '靈界|局勢|魔劫': `${def.name}說起靈界局勢：魔劫將至，飛靈、人族、妖族與靈族正籌組聯軍；廣寒界與冥河之地也藏有抗魔關鍵。`,
      ...(def.asks || {}),
    },
    ...(def.shop ? { shop: { sells: [...def.shop] } } : {}),
    _lingjie: true,
    _v113Saga: true,
  }];
};

export const SAGA_NPCS = Object.freeze({
  [FE]: Object.freeze([
    npc(FE, 'yuelong-laozu', {
      name: '越隆老祖', title: '飛靈總盟・大乘老祖', level: 1915, gender: 'male',
      flags: ['spar', 'main', 'leader'], cat: 'spells', weapon: 'common/wand',
      desc: '越隆老祖端坐飛靈聖城最高峰的越隆大殿，一身羽紋金袍垂落如雲海，眉目間盡是萬年歲月的沉靜。他是飛靈族第一人，天鵬、五光與巨猿三族議事皆以其為尊。',
      ask: {},
      asks: {
        '驚蟄|十二訣|十二變': '《驚蟄十二訣》貴在十二真靈精血與法體共鳴；集滿 4 變可戰中無冷卻切換法相（雙相切換）、8 變得真靈威壓、12 變則十二真靈合一，法體共鳴上限再抬 15%。',
        '聯軍|魔劫|越隆聖殿': '魔劫將臨，飛靈三族與人族、妖族、靈族已約共組聯軍。你欲並肩，先於天鵬試煉台勝過白璧。',
        '飛靈|三族': '飛靈族以天鵬、五光、巨猿三支為柱；各支聖殿與我越隆聖殿共守飛靈聖城。',
      },
      drops: [{ item: 'w-lingjie-fengyuan-clans/yuelong-seal', chance: 0.6 }],
    }),
    npc(FE, 'jinyue-xianzi', {
      name: '金悅仙子', title: '天鵬聖族・金悅閣主', level: 1180, gender: 'female',
      flags: ['spar', 'guide'], cat: 'sword', weapon: 'common/steel-sword',
      desc: '金悅仙子立在飛靈聖城西廂的金悅閣前，一襲赤金羽衣隨風輕振，眉眼明麗而英氣逼人，背後天鵬雙翼雖收斂卻仍隱隱透出風雷之聲。',
      asks: {
        '天鵬|天鵬聖羽|試煉': '天鵬試煉台由少主白璧與聖女雷蘭駐守；勝過白璧便得天鵬認可，可兌換天鵬聖羽。那根聖羽既是飾品，也是《驚蟄十二訣》游天鯤鵬變的真靈材料。',
        '廣寒界|廣寒令|魚店主': '欲入廣寒界，先到雷鳴坊市找五光族魚店主換一枚廣寒令；廣寒古傀儡殿裡沉睡的黃金蟹傀儡，可是上古仙界偽仙殘骸。',
        '聯軍|魔劫|聯軍路線': '越隆老祖已分派各支備戰；你若有志，先於天鵬試煉台一戰，再隨我等共赴魔劫。',
      },
      drops: [{ item: 'w-lingjie-fengyuan-clans/tianpeng-feather', chance: 0.6 }],
    }),
    npc(FE, 'baibi', {
      name: '白璧', title: '天鵬聖族少主', level: 1050, gender: 'male',
      flags: ['spar', 'main'], cat: 'staff', weapon: 'w-lingjie-fengyuan-clans/tianpeng-spear',
      desc: '白璧一身銀白羽甲，手持天鵬槍負手立於試煉台東側，神情孤傲，目光掃過台下修士時帶著天鵬少主特有的矜貴與挑剔。',
      asks: {
        '白璧|試煉|切磋': '天鵬族的認可從不靠嘴；你若有膽，就在這試煉台勝我一槍。',
        '天鵬槍|風雷': '槍走直線，如風雷貫日；天鵬槍更是風雷雙屬性合流，破甲第一。',
      },
      drops: [{ item: 'w-lingjie-fengyuan-clans/tianpeng-spear', chance: 0.5 }],
    }),
    npc(FE, 'leilan', {
      name: '雷蘭', title: '天鵬聖族聖女', level: 1060, gender: 'female',
      flags: ['spar', 'guide'], cat: 'sword', weapon: 'w-lingjie-fengyuan-clans/zixiao-sword',
      desc: '雷蘭紫衣束髮，手腕纏著細細紫雷，手中紫霄劍嗡鳴如雷。她立於試煉台西側，神色溫和而堅定，見白璧孤傲便微微搖頭。',
      asks: {
        '雷蘭|紫霄劍|雷': '紫霄劍引九霄紫雷，劍傷附麻痺；你若先勝白璧，我便與你過招一場。',
        '地淵|廣寒|結伴': '地淵深處冥河難渡，請先備妥抗陰霧之法；若有人完成地淵試煉，我願與白璧同往廣寒界外圍。',
        '白璧|天鵬雙聖斬': '白璧的槍與我的紫霄劍合流，就是「天鵬雙聖斬」；你既來了，不妨一試。',
      },
      drops: [{ item: 'w-lingjie-fengyuan-clans/zixiao-sword', chance: 0.5 }],
    }),
  ]),
  [L]: Object.freeze([
    npc(L, 'yu-dianzhu', {
      name: '魚店主', title: '五光族長老・魚氏奇物閣主', level: 1260, gender: 'male',
      flags: ['shopkeeper', 'guide'], cat: 'spells', weapon: 'common/wand',
      desc: '魚店主圓臉笑瞇瞇，袖口卻繡著五光族暗紋；雷鳴坊市的魚氏奇物閣裡陳列著各類秘笈與仙界殘材，似俗商，實為五光族潛伏靈界的高階長老。',
      shop: ['w-lingjie-leiming/guanghan-token', 'w-lingjie-leiming/taiyi-herb', 'w-lingjie-leiming/qingluo-fruit', 'w-lingjie-leiming/mingwang-page'],
      asks: {
        '廣寒令|魚氏奇物閣|交易': '廣寒令一枚可換你三次廣寒界進出機會；櫃上符號為證，售出不退。',
        '廣寒界|廣寒宮|五光': '雷鳴大陸東北有廣寒界空間祭壇，持廣寒令可入；古傀儡殿的黃金蟹傀儡與主殿的廣寒儀，都是好東西。',
        '秘笈|收購|典當': '本店收購各類武功秘笈、仙界殘材與靈寶，六成價典當，童叟無欺。',
      },
      drops: [{ item: 'common/lingxi-crystal', chance: 0.4 }],
    }),
    npc(L, 'gujia-canhun', {
      name: '古僧殘魂', title: '金剛禪院遺脈・明王尊者殘魂', level: 1050, gender: 'male',
      flags: ['guide', 'spar'], cat: 'spells', weapon: 'common/wand',
      desc: '古僧殘魂盤坐於金剛禪院殘垣之間，身形半透明，周身金色梵光微弱卻不滅；千年前佛門與魔功同歸於盡，只餘他守著《明王訣》與舍利的秘密。',
      asks: {
        '明王訣|金剛|築體': '《明王訣》殘頁散落於雷鳴古戰場，得之且結丹（L459+），佛門築體自成：氣血 +12%、魔氣煞氣傷害減免 +10%。',
        '舍利|金剛舍利|神識海': '佛門金剛舍利藏於冥河神乳潭古僧遺骸；化神（L987+）後可入駐神識海為佛道印記，免疫魔念侵蝕，習梵聖真魔功亦不走火入魔。',
        '梵聖|真魔功|魔氣': '梵聖真魔功霸道，卻非不能修；舍利鎮心，洗煞池淬體，合體之期便得金銀雙相。',
      },
      drops: [{ item: 'w-lingjie-leiming/mingwang-page', chance: 0.6 }],
    }),
  ]),
  [T]: Object.freeze([
    npc(T, 'minghe-qinglong', {
      name: '冥河青龍', title: '冥河神乳守護・上古異修', level: 1320, gender: 'male',
      flags: ['boss', 'spar', 'main', 'leader'], cat: 'spells', weapon: 'common/wand',
      desc: '冥河青龍真身纏繞神乳潭上方岩柱，龍須如墨、鱗片泛著陰冷青芒，吐息間帶起大片陰霧，將潭底古僧遺骸護得嚴嚴實實。',
      asks: {
        '冥河|神乳|青龍': '冥河之下只認實力；欲取神乳與舍利，先問過我的龍爪。',
        '陰霧|抽藍|上古異修': '冥河陰霧擅抽人法力；法體雙修或佛門舍利護心者，方能久戰。',
      },
      drops: [
        { item: 'w-lingjie-tianyuan/minghe-shenru', chance: 0.9 },
        { item: 'w-lingjie-tianyuan/vajra-relic', chance: 0.6 },
      ],
    }),
  ]),
  [X]: Object.freeze([
    npc(X, 'heifeng-yaowang', {
      name: '黑鳳妖王', title: '苦靈島妖王・黑炎鳳裔', level: 1520, gender: 'male',
      flags: ['boss', 'spar', 'main', 'leader'], cat: 'spells', weapon: 'common/wand',
      desc: '黑鳳妖王一身墨羽妖袍獵獵作響，周身黑炎翻騰如鳳羽舒張，雙瞳漆黑如墨卻帶鳳族金芒。他是苦靈島大戰最凶悍的守關者之一。',
      asks: {
        '黑鳳|黑炎|苦靈島': '苦靈島的玄天劍氣，本王垂涎已久；你若要奪，便先擋我的黑炎。',
        '玄天斬靈劍|斬靈劍谷': '斬靈劍谷之後便是玄天劍壇；可那劍有靈，不是誰都握得住。',
      },
      drops: [{ item: 'w-lingjie-fengyuan-clans/wuse-peacock-feather', chance: 0.5 }],
    }),
    npc(X, 'liuji-fenshen', {
      name: '六極分身', title: '六極始祖魔念分身', level: 1550, gender: 'male',
      flags: ['boss', 'spar', 'main'], cat: 'spells', weapon: 'common/wand',
      desc: '六極分身周身裹著深紫魔霧，六道魔光自其肩後一一亮起，面容與六極始祖本尊如出一轍，只是雙眸少了幾分真身的沉靜、多了貪婪與殺意。',
      asks: {
        '六極|分身|魔念': '本座不過本尊散出的一縷魔念；但奪劍這種事，魔念也夠了。',
        '玄天斬靈劍|苦靈島': '此劍當歸魔界；你若執意爭奪，本座不介意先斬了你。',
      },
      drops: [{ item: 'w-lingjie-fengyuan-clans/wuse-peacock-feather', chance: 0.35 }],
    }),
  ]),
  [MJ]: Object.freeze([
    npc(MJ, 'liuji-shizu', {
      name: '六極始祖', title: '魔界六極魔天壇主・始祖魔尊', level: 1890, gender: 'male',
      flags: ['boss', 'spar', 'main', 'leader'], cat: 'spells', weapon: 'common/wand',
      desc: '六極始祖坐落六極魔天壇的中央魔座，六臂各結魔印，周身六色魔光循環相生。他比壇上魔影凝實百倍，一呼一吸都令整座魔壇靈氣倒流。',
      asks: {
        '六極|始祖|決戰': '單挑吾？膽量可嘉。只是六極真魔幻界一開，你連自己是誰都記不清。',
        '魔幡|六極魔幡|魔界': '六極魔幡乃本座法器，以六極魔霧干擾敵手命中，並震盪神識；想要，就從本座掌中奪。',
        '馬良|血祭|魔劫': '馬良血祭欲開仙門，魔界亦被其視作血食；本座自有謀算，輪不到你來操心。',
      },
      drops: [
        { item: 'w-lingjie-mojie/liuji-banner', chance: 0.7 },
        { item: 'w-lingjie-mojie/xiedaoren-core', chance: 0.2 },
      ],
    }),
  ]),
});

// 強化既有原型：指定掉落物（內容建立時一次性注入）
const EXISTING_DROPS = [
  [L, 'ancient-battlefield-remnant', [{ item: 'w-lingjie-leiming/mingwang-page', chance: 0.25 }]],
  [L, 'guanghan-gold-puppet', [{ item: 'w-lingjie-leiming/xiedao-dormant', chance: 0.85 }]],
  [L, 'guanghan-canling', [
    { item: 'w-lingjie-leiming/guanghan-astrolabe', chance: 0.5 },
    { item: 'w-lingjie-fengyuan-clans/wuse-peacock-feather', chance: 0.4 },
    { item: 'w-lingjie-tianyuan/vajra-relic', chance: 0.25 },
  ]],
  [L, 'guanghan-herb-spirit', [
    { item: 'w-lingjie-leiming/taiyi-herb', chance: 0.6 },
    { item: 'w-lingjie-leiming/qingluo-fruit', chance: 0.6 },
  ]],
  [MJ, 'baohua-shizu', [{ item: 'w-lingjie-mojie/baohua-vine', chance: 0.45 }]],
  [MJ, 'six-extremes-shadow', [{ item: 'w-lingjie-mojie/liuji-banner', chance: 0.3 }]],
];

// 新房（26 個原著名場；廣寒藥園沿用既有 guanghan-herb-garden，故實增 25 房）＋ v2.2 座標與連線。
const roomSpec = (id, name, flagsCsv, spawns, desc, coords, details, extraFlags = []) => ({
  id, name, flags: [...new Set(['spirit_rich', ...flagsCsv.split(',').filter(Boolean), ...extraFlags])],
  spawns: spawns.map((npcKey) => ({ npc: npcKey, max: 1 })), desc, coords, details,
});

export const SAGA_ROOMS = Object.freeze({
  [FE]: Object.freeze([
    roomSpec('yuelong-palace', '飛靈聖城・越隆大殿', 'safe,city,sect-hall', ['yuelong-laozu'],
      '飛靈聖城正北最高峰，越隆大殿玉階千級、雲海環繞；飛靈族大乘老祖越隆坐鎮殿中，天鵬、五光與巨猿三族皆在此議事。', [6, -7],
      { '地勢': '越隆大殿立於飛靈聖城之北，殿後絕壁直插雲海，風雷靈氣終年不散。', '傳聞': '越隆老祖於此整合飛靈各支貢獻，傳《驚蟄十二訣》高階融合法門。' }),
    roomSpec('tianpeng-trial-ground', '天鵬試煉台', 'safe,outdoor', ['baibi', 'leilan'],
      '天鵬聖殿東側的試煉台，白玉台面刻滿風雷羽紋；天鵬少主白璧與聖女雷蘭駐守於此，考驗前來求取天鵬族認可的修士。', [7, -6],
      { '地勢': '試煉台嵌於天鵬聖殿東崖，台下罡風呼嘯，正是練風雷身法之處。', '傳聞': '勝過白璧可贏得天鵬族認可，換取天鵬聖羽與天鵬槍、紫霄劍。' }),
    roomSpec('jinyue-pavilion', '金悅閣', 'safe,city,inn', ['jinyue-xianzi'],
      '飛靈聖城西廂的金悅閣，赤金羽飾映著日光；天鵬族金悅仙子居於此處，常為來客指點飛靈結盟、天鵬聖羽與廣寒界情報。', [5, -6],
      { '地勢': '金悅閣坐落飛靈聖城西廂，與天鵬聖殿隔庭相望，閣前風鈴常有雷音。', '傳聞': '金悅仙子發布地淵結盟與蠻荒引薦線，亦打聽廣寒界動向。' }),
  ]),
  [L]: Object.freeze([
    roomSpec('yu-shop', '雷鳴坊市・魚氏奇物閣', 'safe,city,shop,pawn', ['yu-dianzhu'],
      '雷鳴渡口坊市深處的魚氏奇物閣，櫃中擺滿秘笈、仙界殘材與奇物；店主魚店主笑臉迎客，實為五光族高階長老，可交易廣寒令。', [14, 1],
      { '地勢': '奇物閣臨雷鳴渡口商道，往來天淵、雷鳴與廣寒界的修士絡繹不絕。', '傳聞': '魚店主以六成價典當秘笈，亦收購仙界殘材與靈寶。' }),
    roomSpec('vajra-ruin', '古佛金剛遺蹟', 'outdoor,sect-hall', ['gujia-canhun'],
      '雷鳴古戰場深處的金剛禪院殘垣，斷碑上梵文隱現、金色梵光微弱不滅；古僧殘魂守著《明王訣》與金剛舍利的秘密。', [18, -3],
      { '地勢': '遺蹟藏於千雷谷東側雷擊岩下，雷鳴古戰場昔日佛門與魔修同歸於盡之處。', '傳聞': '殘魂傳《明王訣》，並指引取得佛門金剛舍利以鎮梵聖真魔功魔氣。' }),
    roomSpec('guanghan-gate', '廣寒界空間祭壇', 'safe,outdoor,teleport', ['guanghan-priest'],
      '廣寒界空間祭壇，星紋石柱環成六芒，祭壇中央懸著一輪冷月虛影；持廣寒令者可由此步入廣寒界秘境。', [18, 2],
      { '地勢': '祭壇立於廣寒界殘門以南，空間波動如水紋蕩漾，夜間月華最盛。', '傳聞': '廣寒令為唯一憑證，魚店主與拍賣會間或有之。' }),
    roomSpec('guanghan-gravity-plain', '廣寒・重力古原', 'outdoor', ['guanghan-gold-puppet'],
      '廣寒界重力古原上，碎石違反常理地浮在空中；此處禁空且閃避大減，體修硬骨反成優勢，仙界巡邏傀儡成隊巡弋。', [19, 2],
      { '地勢': '古原重力異常，修士身法被壓制，唯體修肉身不懼。', '傳聞': '古原深處通往廣寒古傀儡殿，仙界巡邏傀儡仍在執行萬年前的命令。' }),
    roomSpec('guanghan-puppet-hall', '廣寒・古傀儡殿', 'outdoor,boss-room', ['guanghan-gold-puppet'],
      '廣寒古傀儡殿內，殘缺仙傀按古老軍陣排列；殿中以黃金蟹傀最為沉重驚人，縱是沉睡破損，仍隱隱透出偽仙雷道威嚴。', [20, 2],
      { '地勢': '古傀儡殿在重力古原最東，殿門以整塊仙界寒玉封半。', '傳聞': '擊敗守殿仙傀可拾得沉睡的黃金蟹傀儡，此為蟹道人覺醒第一步。' }),
    roomSpec('guanghan-core-palace', '廣寒宮主殿', 'outdoor,boss-room', ['guanghan-canling'],
      '廣寒宮主殿殿頂已塌，清冷月華自破口傾落，殿中央月輪陣台仍流轉著五光族與廣寒界殘靈的餘韻，主殿深處藏著廣寒儀。', [20, 3],
      { '地勢': '主殿位於古傀儡殿之南，月華終年不散，寒氣徹骨。', '傳聞': '擊敗廣寒殘靈可奪廣寒儀與五光族秘寶。' }),
  ]),
  [T]: Object.freeze([
    roomSpec('minghe-shore', '冥河岸畔', 'outdoor,water', ['diyuan-bone-demon'],
      '地淵七層再往下的冥河岸畔，陰霧繚繞水面，河水漆黑如墨，偶有枯骨浮沉；體修與佛門舍利在此抗陰霧最有優勢。', [0, 0, -3],
      { '地勢': '冥河岸畔位於地淵冥河之側，陰氣常年抽人法力。', '傳聞': '循河而上可至冥河渡口，再入神乳潭古僧遺骸所在。' }),
    roomSpec('minghe-ferry', '冥河渡口・陰獸水域', 'outdoor,water,boss-room', ['minghe-beast', 'minghe-ferryman'],
      '冥河渡口霧鎖江面，擺渡老者將小舟泊在岸石旁；水下陰獸暗伏，腥風陣陣，尋常修士不敢擅渡。', [1, 0, -3],
      { '地勢': '渡口卡在冥河岸畔與冥河陰島之間，水流湍急、陰霧最濃。', '傳聞': '水中冥河陰獸盤踞多年，渡者只收冥河兩岸的買路靈石。' }),
    roomSpec('minghe-shenru-cave', '冥河神乳潭', 'outdoor,boss-room,water', ['minghe-qinglong'],
      '冥河神乳潭深處，乳白靈液自岩縫滲出凝成細細一線；潭底臥著古僧遺骸，金剛舍利微光隱隱，冥河青龍盤踞其上。', [0, -1, -3],
      { '地勢': '神乳潭藏在冥河岸畔之北的岩腹中，潭水乳白、寒氣逼人。', '傳聞': '上古異修青龍守在潭中，擊敗後可得冥河神乳與古僧金剛舍利。' }),
    roomSpec('minghe-ancient-tomb', '冥河古修遺塚', 'outdoor', ['diyuan-deep-fiend'],
      '冥河古修遺塚中石棺錯落，壁上刻著上古煉體與神識秘術的殘卷；陰氣逼仄，常有古修殘念徘徊於塚間。', [1, -1, -3],
      { '地勢': '古塚在神乳潭東側岩壁之後，石門半毀，內裡甬道幽深。', '傳聞': '古修遺塚曾藏上古煉體與神識秘術，亦常生陰魂守塚。' }),
  ]),
  [X]: Object.freeze([
    roomSpec('kuling-pier', '苦靈島礁岸', 'outdoor,water', ['blood-sea-rakshasa'],
      '血天大陸南海苦靈島礁岸，黑礁參差、浪花如雪；玄天靈氣沖天而起，血骨門與天雲晶族前鋒已在岸邊對峙。', [-11, 13],
      { '地勢': '礁岸是登苦靈島唯一淺灘，北望可見島上劍光沖霄。', '傳聞': '多方勢力在此匯聚，只為島上玄天斬靈劍。' }),
    roomSpec('kuling-blood-forest', '苦靈・血霧魔林', 'outdoor', ['xuegu-blood-elder'],
      '苦靈島中段血霧魔林，赤黑樹幹間血霧翻湧，林間時有喊殺與法寶轟鳴；血骨長老、晶族戰傀與黑鳳衛隊混戰不休。', [-12, 13],
      { '地勢': '魔林夾於礁岸與斬靈劍谷之間，血霧遮目，神識不易展開。', '傳聞': '血骨門與天雲晶族曾在此為奪路大打出手。' }),
    roomSpec('kuling-sword-valley', '苦靈・斬靈劍谷', 'outdoor,boss-room', ['heifeng-yaowang', 'liuji-fenshen'],
      '斬靈劍谷兩壁如劍劈開，玄天靈氣自谷底沖霄，劍意割面生疼；谷中黑炎與魔霧交織，黑鳳妖王與六極分身正為劍意歸屬各不退讓。', [-13, 13],
      { '地勢': '斬靈劍谷是玄天劍壇前最後險關，峽谷狹窄易守難攻。', '傳聞': '黑鳳妖王與六極分身皆窺玄天斬靈劍，擊退二者方可登壇。' }),
    roomSpec('kuling-altar', '苦靈島・玄天劍壇', 'safe,outdoor,sect-hall', ['xuegu-master'],
      '苦靈島最高處的玄天劍壇，古劍銘文環繞石台，玄天劍氣凝成實質光幕；硬扛劍意反噬者，方能收服玄天斬靈劍。', [-14, 13],
      { '地勢': '劍壇孤懸苦靈島頂，四下無遮，玄天靈氣如瀑垂落。', '傳聞': '登上劍壇煉化劍意，即可奪得玄天斬靈劍，奠定跨入大乘之資。' }),
    roomSpec('kuling-ice-cave', '苦靈・寒冰密洞', 'safe,outdoor,water', ['blood-sea-cultivator'],
      '苦靈島背陰處的寒冰密洞，洞口垂滿冰稜、寒霧成絲；傳說冰鳳曾在此療傷，洞壁冰紋間似乎仍留著故人重逢的話語。', [-15, 13],
      { '地勢': '密洞藏於劍壇西側冰崖，寒氣千年不化。', '傳聞': '冰鳳療傷與故人重逢的隱藏劇情點，洞中寒泉可寧神。' }),
  ]),
  [W]: Object.freeze([
    roomSpec('bahuang-baize-court', '白澤天機亭', 'safe,outdoor,sect-hall', ['baize'],
      '八荒山道旁的白澤天機亭，亭中星圖流轉、爻象明滅；白澤真靈王於此統整八族情報，亦為來客追蹤十二真靈精血收集進度。', [10, -15],
      { '地勢': '天機亭設於蠻荒八荒山神識幻林北側，地勢高曠，可觀星象。', '傳聞': '白澤推算天機，知十二真靈精血散落何方。' }),
    roomSpec('bahuang-tianlang-steppe', '天狼古原・天狼族地', 'outdoor', ['tianlang-ancient-wolf'],
      '天狼族古原深處，荒草沒膝、月影如霜；古狼嚎聲此起彼伏，天狼血脈與敖嘯血脈的傳說仍在這片古原上流轉。', [6, -14],
      { '地勢': '天狼古原偏於蠻荒西南，草浪起伏，夜間月華尤盛。', '傳聞': '銀月與敖嘯老祖的血脈線源於此，天狼試煉便在此舉行。' }),
    roomSpec('bahuang-ape-ridge', '慶猿族巨嶺', 'outdoor,temper,tempering-site', ['shanyue-juyuan'],
      '慶猿族聚居的巨嶺層層疊疊，山石如鐵、古木如柱；山嶽巨猿一族在此煉體試煉，拳風過處碎石橫飛。', [9, -14],
      { '地勢': '巨嶺位於八荒山東側，岩層厚重，最宜體修淬鍊肉身。', '傳聞': '山嶽巨猿真血須經巨嶺試煉方能取得。' }),
    roomSpec('bahuang-luohou-abyss', '羅睺吞魔淵', 'outdoor,boss-room', ['luohou'],
      '八荒山最北端的羅睺吞魔淵，深淵張口如巨獸吞噬天地魔氣；羅睺真靈王鎮守淵畔，第十二變「羅睺吞魔」真血便藏於此淵。', [10, -18],
      { '地勢': '吞魔淵位於八荒山道最北，深不見底，魔氣盡歸其中。', '傳聞': '羅睺以吞魔為道，終局單挑始祖時最為關鍵。' }),
  ]),
  [MJ]: Object.freeze([
    roomSpec('mojie-liuji-arena', '六極魔天壇', 'outdoor,boss-room', ['liuji-shizu'],
      '六極魔天壇以六色魔晶砌成，六道魔光循環相生；壇主六極始祖坐鎮其上，專候敢來單挑魔道真意的狂徒。', [-2, -18],
      { '地勢': '魔天壇位於六極魔壇西南，六色魔光成陣，幻象與魅惑層出不窮。', '傳聞': '擊敗六極始祖可奪六極魔幡。' }),
    roomSpec('mojie-xueguang-sea', '血光聖海台', 'outdoor,water,boss-room', ['blood-light-sage'],
      '血光聖海台四面血海滔天，血浪拍石如雷；血光聖祖踞於台上，每回合吸血續航驚人，需以佛門舍利與辟邪神雷壓制。', [2, -19],
      { '地勢': '聖海台懸於血光魔海東側，血霧終年不散，血浪腐蝕護體靈光。', '傳聞': '血光聖祖造血海為體，百年來未嘗一敗。' }),
    roomSpec('mojie-ancestor-summit', '聖界始祖決戰台', 'safe,outdoor,boss-room', ['yuanyan-shizu', 'niepan-shizu'],
      '魔界聖域最深處的始祖決戰台，石台懸於虛空裂縫之上，元魘與涅槃二始祖的威壓在此交織；連戰二祖，方能徹底補全涅槃三變並贏得寶花全力支援。', [-2, -21],
      { '地勢': '決戰台位於元魘魔域北面虛空之中，靈氣紊亂如潮。', '傳聞': '依序單挑元魘始祖與涅槃始祖，是大乘終局前的試煉。' }),
  ]),
});

// 邊界（方向由 v2.2 依座標差自動換算；新房間各自只會佔用一個方向，不與既有出口衝突）
export const SAGA_EDGES = Object.freeze({
  [FE]: [
    ['tianpeng-hall', 'yuelong-palace'],
    ['tianpeng-hall', 'tianpeng-trial-ground'],
    ['tianpeng-hall', 'jinyue-pavilion'],
  ],
  [L]: [
    ['leiming-continent', 'yu-shop'],
    ['thousand-thunder-core', 'vajra-ruin'],
    ['guanghan-ruin', 'guanghan-gate'],
    ['guanghan-gate', 'guanghan-gravity-plain'],
    ['guanghan-gravity-plain', 'guanghan-puppet-hall'],
    ['guanghan-puppet-hall', 'guanghan-core-palace'],
  ],
  [T]: [
    ['minghe-bank', 'minghe-shore'],
    ['minghe-shore', 'minghe-ferry'],
    ['minghe-ferry', 'minghe-island'],
    ['minghe-shore', 'minghe-shenru-cave'],
    ['minghe-shenru-cave', 'minghe-ancient-tomb'],
  ],
  [X]: [
    ['blood-sea-altar', 'kuling-pier'],
    ['kuling-pier', 'kuling-blood-forest'],
    ['kuling-blood-forest', 'kuling-sword-valley'],
    ['kuling-sword-valley', 'kuling-altar'],
    ['kuling-altar', 'kuling-ice-cave'],
  ],
  [W]: [
    ['shenshi-illusion-forest', 'bahuang-baize-court'],
    ['tianlang-plains-north', 'bahuang-tianlang-steppe'],
    ['bahuang-foothills', 'bahuang-ape-ridge'],
    ['cross-clan-camp', 'bahuang-luohou-abyss'],
  ],
  [MJ]: [
    ['six-extremes-altar', 'mojie-liuji-arena'],
    ['blood-light-sea', 'mojie-xueguang-sea'],
    ['yuanyan-domain', 'mojie-ancestor-summit'],
  ],
});

function buildRoom(zoneId, spec) {
  const zone = spec._zone;
  return {
    id: spec.id, name: spec.name, zone: zoneId, block: zone?.block, region: zone?.name,
    desc: spec.desc, flags: [...spec.flags], aura: 'spirit_rich', exits: {}, spawns: spec.spawns,
    details: spec.details, levelBand: zone?.levels,
  };
}

// 給既有 NPC 追加掉落（idempotent）
function addDrops(zone, key, items) {
  const p = zone?.npcs?.[key];
  if (!p) return false;
  if (!Array.isArray(p.drops)) p.drops = [];
  for (const d of items) if (!p.drops.some((x) => String(x.item) === d.item)) p.drops.push({ ...d });
  return true;
}

/**
 * 在原版 v2.1 房間建立後、v2.2 地理套用前，掛入原著名場 25 房＋角色＋道具，並延伸 GEOGRAPHY 座標與邊界。
 * @param {Map<string, object>} byId zone.id → zone
 */
export function augmentLingjieOriginalSaga(byId) {
  const counts = { rooms: 0, npcs: 0, items: 0 };
  for (const [zoneId, roomSpecs] of Object.entries(SAGA_ROOMS)) {
    const zone = byId.get(zoneId);
    if (!zone) continue;
    const layout = LINGJIE_GEOGRAPHY[zoneId];
    if (!layout) throw new Error(`lingjie-original-saga: missing geography ${zoneId}`);
    // 1) 道具（先在 zone.items 註冊，NPC 掉落與商店 ref 才驗證得到）
    for (const [key, def] of Object.entries(SAGA_ITEMS[zoneId] || {})) {
      if (!zone.items[key]) { zone.items[key] = { ...def, kind: 'item', zone: zoneId }; counts.items++; }
    }
    // 2) 角色
    for (const [fullId, def] of SAGA_NPCS[zoneId] || []) {
      const key = fullId.split('/')[1];
      if (!zone.npcs[key]) { zone.npcs[key] = def; counts.npcs++; }
    }
    // 3) 房間
    for (const spec of roomSpecs) {
      if (zone.rooms[spec.id]) continue;
      spec._zone = zone;
      zone.rooms[spec.id] = buildRoom(zoneId, spec);
      delete spec._zone;
      counts.rooms++;
    }
    // 4) 延伸 v2.2 地理座標／邊界（room id 皆為板塊本地 id）
    for (const spec of roomSpecs) layout.coords[spec.id] = spec.coords;
    for (const edge of SAGA_EDGES[zoneId] || []) layout.edges.push(edge);
    // 5) 既有 NPC 追加掉落
    for (const [z, key, items] of EXISTING_DROPS) if (z === zoneId) addDrops(zone, key, items);
  }
  return counts;
}

export const SAGA_ROOM_IDS = Object.freeze(
  Object.entries(SAGA_ROOMS).flatMap(([zone, specs]) => specs.map((s) => `${zone}/${s.id}`)),
);
export const SAGA_NPC_IDS = Object.freeze(
  Object.entries(SAGA_NPCS).flatMap(([, list]) => list.map(([id]) => id)),
);
export const SAGA_ITEM_IDS = Object.freeze(
  Object.entries(SAGA_ITEMS).flatMap(([zone, map]) => Object.keys(map).map((k) => `${zone}/${k}`)),
);

export default SAGA_ROOMS;
