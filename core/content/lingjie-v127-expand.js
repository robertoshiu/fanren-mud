// v127：靈界 12 大板塊擴容（266 → 287 房，新增 21 房）。
// 依擴容對照表每板塊補房：天淵 +2、飛靈 +4、角蚩雲城 +4、地淵七層 +4、雷鳴 +2、
// 靈族 +2、廣寒 +2、冥河 +1；其餘板塊（風元 30／血天 26／蠻荒 26／魔界 28）不變。
// 新房採固定座標（V127_PINS）：皆位於既有板塊網格外緣並與對照表指定既有房相鄰，
// 因此既有 266 房座標與 exits 完全不受影響；地淵四房按一／三／六／七層落層。
// 每房補 1–2 隻新房 NPC／妖獸（含中文名、desc、drops、abilities），皆不使用新武功。
import { LINGJIE_BLOCKS } from './lingjie-sects.js';

const BLOCK = Object.fromEntries(LINGJIE_BLOCKS.map((b) => [b.zone, b]));

// 新房固定座標 [x, y, z] 與相鄰既有房（板塊內本地 id）。
export const V127_PINS = Object.freeze({
  'w-lingjie-tianyuan': Object.freeze({
    'tianyuan-qingming-guard': Object.freeze({ coords: Object.freeze([-3, -16, 0]), link: 'tianyuan-south-gate' }),
    'qingyuan-sword-terrace': Object.freeze({ coords: Object.freeze([-6, -20, 0]), link: 'qingyuan-outer-hall' }),
  }),
  'w-lingjie-feiling': Object.freeze({
    'tianpeng-wind-cliff': Object.freeze({ coords: Object.freeze([-15, -5, 0]), link: 'tianpeng-outer-forest' }),
    'yuelong-cloud-pool': Object.freeze({ coords: Object.freeze([-15, -6, 0]), link: 'yuelong-palace' }),
    'feiling-true-spirit-altar': Object.freeze({ coords: Object.freeze([-15, -7, 0]), link: 'feiling-sacred-palace' }),
    'jinyue-star-pavilion': Object.freeze({ coords: Object.freeze([-17, -8, 0]), link: 'jinyue-garden' }),
  }),
  'w-lingjie-fengyuan-clans': Object.freeze({
    'yingzu-shadow-pavilion': Object.freeze({ coords: Object.freeze([-9, -5, 0]), link: 'yingzu-dark-market' }),
    'ten-thousand-scroll-hall': Object.freeze({ coords: Object.freeze([-3, -5, 0]), link: 'ten-thousand-council' }),
    'jiaochi-blood-altar': Object.freeze({ coords: Object.freeze([-3, -7, 0]), link: 'jiaochi-totem-hall' }),
    'biying-spirit-barracks': Object.freeze({ coords: Object.freeze([-5, -8, 0]), link: 'biying-arena-forecourt' }),
  }),
  'w-lingjie-diyuan': Object.freeze({
    'diyuan-guard-outpost': Object.freeze({ coords: Object.freeze([5, 6, -1]), link: 'diyuan-gate' }),
    'diyuan-green-vine-cave': Object.freeze({ coords: Object.freeze([5, 6, -3]), link: 'diyuan-lair' }),
    'diyuan-yinjia-altar': Object.freeze({ coords: Object.freeze([5, 6, -6]), link: 'diyuan-yinjia-pool' }),
    'diyuan-minghe-abyss': Object.freeze({ coords: Object.freeze([5, 6, -7]), link: 'diyuan-minghe-dark-mouth' }),
  }),
  'w-lingjie-leiming': Object.freeze({
    'thousand-thunder-forge': Object.freeze({ coords: Object.freeze([9, -4, 0]), link: 'thousand-thunder-core' }),
    'wash-spirit-upper-spring': Object.freeze({ coords: Object.freeze([9, -6, 0]), link: 'wash-spirit-pool' }),
  }),
  'w-lingjie-lingzu': Object.freeze({
    'spirit-vein-mine': Object.freeze({ coords: Object.freeze([21, -5, 0]), link: 'spirit-stone-mother-vein' }),
    'xuantian-star-terrace': Object.freeze({ coords: Object.freeze([21, -6, 0]), link: 'xuantian-altar' }),
  }),
  'w-lingjie-guanghan': Object.freeze({
    'guanghan-ice-corridor': Object.freeze({ coords: Object.freeze([9, 19, 1]), link: 'guanghan-palace-ruins' }),
    'guanghan-star-mirror-hall': Object.freeze({ coords: Object.freeze([9, 18, 1]), link: 'guanghan-core-palace' }),
  }),
  'w-lingjie-minghe': Object.freeze({
    'kuling-ancient-sword-pool': Object.freeze({ coords: Object.freeze([-3, 18, 0]), link: 'kuling-sword-valley' }),
  }),
});

// 新房專屬掉落道具（點名於對照表者：玄鬼陰晶／廣寒殘片／古修劍意殘魂／辟邪神雷礦）。
export const V127_ITEMS = Object.freeze({
  'w-lingjie-diyuan': Object.freeze({
    'xuangui-yinjing': Object.freeze({
      name: '玄鬼陰晶', desc: '陰甲玄鬼王護法以萬年陰煞凝成的玄黑晶核，入手冰寒刺骨，是煉製陰煞法寶與地淵丹藥的上品材料。',
      type: 'misc', unit: '枚', weight: 1, value: 180000, ids: ['玄鬼陰晶', 'xuangui yinjing'],
    }),
  }),
  'w-lingjie-leiming': Object.freeze({
    'bixie-leikuang': Object.freeze({
      name: '辟邪神雷礦', desc: '千雷煉器谷深處伴生的辟邪神雷礦脈碎塊，礦面流轉淡紫雷紋，可煉辟邪雷符與雷道法寶。',
      type: 'misc', unit: '塊', weight: 2, value: 150000, ids: ['辟邪神雷礦', '辟邪雷礦', 'bixie thunder ore'],
    }),
  }),
  'w-lingjie-guanghan': Object.freeze({
    'guanghan-canpian': Object.freeze({
      name: '廣寒殘片', desc: '上古星鏡殿崩落的一片星鏡殘片，片面映著不落冷月與廣寒陣紋，可作溫養法寶與煉製仙陣器胚的材料。',
      type: 'misc', unit: '片', weight: 1, value: 240000, ids: ['廣寒殘片', 'guanghan remnant'],
    }),
  }),
  'w-lingjie-minghe': Object.freeze({
    'guxiu-jianyi-canhun': Object.freeze({
      name: '古修劍意殘魂', desc: '苦靈古劍池底沉積的上古劍修劍意殘魂，觸之耳畔劍鳴不絕，可參悟劍意或溫養本命飛劍。',
      type: 'misc', unit: '縷', weight: 1, value: 220000, ids: ['古修劍意殘魂', '古修劍意', 'jianyi canhun'],
    }),
  }),
});

const ABILITIES = (name, level) => {
  const boost = level >= 1688 ? 1.16 : 1;
  return [
    { name: `${name}・本命神通`, kind: 'damage', mult: 2.4 * boost, chance: 0.2, charge: level >= 987, warn: `{HIR}${name}周身靈光大盛，正在蓄積本命神通！{NOR}`, msg: `$N催動本命靈光，一記「${name}・本命神通」直取$n的$l！` },
    { name: `${name}・靈域鎮壓`, kind: 'aoe', mult: 1.55 * boost, chance: 0.12, msg: `$N展開靈域，「${name}・靈域鎮壓」向四周橫掃，$n被靈壓逼得連退數步！` },
    { name: `${name}・回元秘術`, kind: 'heal', amount: 0.14, chance: 0.1, below: 0.55, msg: `$N掐訣運轉回元秘術，周身靈力倒卷，傷勢以肉眼可見的速度恢復。` },
  ];
};

const SALVE = { item: 'common/salve', chance: 0.4 };
const HIDE = { item: 'common/beast-hide', chance: 0.35 };

const NPC = Object.freeze({
  'w-lingjie-tianyuan': Object.freeze([
    Object.freeze({
      key: 'qingming-patrol-commander', name: '青冥衛巡防統領', title: '天淵城青冥衛・巡防統領', level: 1150, gender: 'male',
      flags: ['nokill', 'guide'], cat: 'sword',
      desc: '青冥衛巡防統領披玄青重甲、腰懸巡防玉牌，立於營門前校閱巡防名冊；地淵巡查、雷鳴採藥與外城護送的懸賞皆由他張榜派發，初入靈界的修士多來此領取防務懸賞。',
      drops: [{ item: 'w-lingjie-tianyuan/qingmingwei-token', chance: 0.5 }, SALVE],
      asks: { '懸賞|防務|任務': '防務懸賞已貼上玉壁：地淵巡查、雷鳴採藥、外城護送，按件計功；先至青冥衛任務殿領牌，再來此覆命。', '青冥衛|規矩': '青冥衛守天淵城內外，凡持牌者皆須登記去向；地淵越深，越要結伴同行。' },
    }),
    Object.freeze({
      key: 'qingyuan-sword-puppet', name: '青元劍傀', title: '青元宮劍氣台試煉傀儡', level: 1480,
      flags: ['elite', 'machine'], cat: 'sword',
      desc: '青元行宮劍氣台心插著一具青竹紋石傀，傀儡關節嵌著青元劍符；凡登台者皆須接下它的試劍三招，青元劍意流轉間，石傀出手便是一道青碧劍氣。',
      drops: [{ item: 'w-lingjie-tianyuan/fabao-temper-stone', chance: 0.4 }, { item: 'w-lingjie-tianyuan/qingyuan-token', chance: 0.25 }],
      asks: { '青元劍訣|試劍': '登台試劍者，先接我三招；劍意通達則青元符自現。', '來歷|身分': '青元宮劍氣台試煉傀儡，受青元劍訣驅動。' },
    }),
  ]),
  'w-lingjie-feiling': Object.freeze([
    Object.freeze({
      key: 'tianpeng-wind-feather-guard', name: '天鵬族風翎衛', title: '天鵬聖族・試風崖羽衛', level: 1040, gender: 'male',
      flags: ['elite', 'spar'], cat: 'sword', weapon: 'w-lingjie-treasure/potian-chui',
      desc: '天鵬族風翎衛赤足立於試風崖巔，背後一對金翎隨罡風獵獵張合；他奉族命把守試風崖，凡欲借崖風試煉御風術者，都得先接他一記鵬羽勁。',
      drops: [{ item: 'w-lingjie-tianyuan/fabao-temper-stone', chance: 0.25 }, HIDE],
      asks: { '試風崖|御風': '試風崖的罡風能掀翻煉虛修士；站穩了再談御風，否則就別怪我鵬羽無情。', '天鵬族|聖山': '天鵬聖山只認風雷真傳；翎羽台與秘殿皆在聖山之上。' },
    }),
    Object.freeze({
      key: 'gangfeng-spirit-eagle', name: '罡風靈雕', title: '天鵬聖山靈禽', level: 1010, flags: ['animal'], cat: 'unarmed',
      desc: '罡風靈雕雙翼展開近丈，翎羽如刀，常乘試風崖罡風盤旋不去；牠以崖風煉羽，俯衝時帶起一陣割面風刃。',
      drops: [HIDE, SALVE],
    }),
    Object.freeze({
      key: 'yunlong-hua-xing-yaoxiu', name: '雲龍化形妖修', title: '越龍雲池・化形妖修', level: 1420, gender: 'male',
      flags: ['boss', 'spar'], cat: 'spells',
      desc: '越龍雲池深處盤坐著一位身披雲鱗長袍的化形妖修，額角隱現龍角，周身雲霧隨呼吸聚散；他在池中吐納雲氣多年，脾氣孤傲，非同道者靠近便以雲龍爪相向。',
      drops: [{ item: 'w-lingjie-tianyuan/yingang-lingxin', chance: 0.35 }, { item: 'common/neili-pill', chance: 0.3 }],
      asks: { '越龍|雲池': '此池聚的是九天雲氣，非我越龍一脈，休想染指。', '化形|妖修': '妖修化形與人族無異，只是血脈深處仍記著真靈舊名。' },
    }),
    Object.freeze({
      key: 'yunwu-lingjiao', name: '雲霧靈蛟', title: '越龍雲池靈獸', level: 1330, flags: ['animal'], cat: 'unarmed',
      desc: '雲霧靈蛟通體半透明如凝雲，游動時池面不起波紋，只留下一道淡淡霧痕；牠受化形妖修驅使，見生人便自雲霧中探出蛟首。',
      drops: [HIDE, { item: 'common/neili-pill', chance: 0.2 }],
    }),
    Object.freeze({
      key: 'zhenling-altar-warden', name: '真靈祭壇守衛', title: '飛靈真靈祭壇・守碑衛士', level: 1210, gender: 'male',
      flags: ['elite', 'spar'], cat: 'sword',
      desc: '飛靈真靈祭壇上立著十二面真靈碑，碑面刻著鯤鵬、孔雀、真龍等神獸真形；守衛披羽甲按刀而立，凡登壇者皆須經他許可，方能上前探查十二真靈碑。',
      drops: [{ item: 'w-lingjie-tianyuan/zhenling-token', chance: 0.2 }, SALVE],
      asks: { '十二真靈碑|真靈': '十二面真靈碑各自記著一種真靈血脈；碑上真形亮起，便是與你血脈有緣。', '祭壇|飛靈': '祭壇是飛靈族祭祀真靈之所，不容喧嘩；欲近碑者先報來意。' },
    }),
    Object.freeze({
      key: 'jinyue-star-attendant', name: '金悅觀星侍從', title: '金悅觀星閣侍從', level: 860, gender: 'female',
      flags: ['nokill', 'guide'], cat: 'spells',
      desc: '金悅觀星閣的侍從身著月白靈裙，手捧星盤侍立階前；閣中供著一面照星古鏡，她替金悅大長老接待登閣觀星的修士，並指點星象陣紋。',
      drops: [SALVE],
      asks: { '觀星|星盤': '觀星閣的星盤對照周天星位，夜半靈氣最清時最易看清陣紋走向。', '金悅大長老|金悅仙子': '大長老與金悅仙子皆在飛靈聖城修行；觀星閣由大長老一手建起。' },
    }),
    Object.freeze({
      key: 'star-array-master', name: '星辰法陣師', title: '金悅觀星閣・陣法師', level: 1290, gender: 'male',
      flags: ['elite', 'spar'], cat: 'spells', weapon: 'common/wand',
      desc: '星辰法陣師立於閣心星圖之下，十指牽引星芒布成小周天陣；他借星辰靈力推演陣法，見外人闖陣便起星羅困敵。',
      drops: [{ item: 'w-lingjie-tianyuan/fabao-temper-stone', chance: 0.3 }, SALVE],
      asks: { '星辰|陣法': '星圖流轉一周天，陣紋便換一重；解陣者須先看懂星位。', '觀星閣|來歷': '觀星閣以星辰法陣聞名飛靈聖城，陣師皆承金悅一脈。' },
    }),
  ]),
  'w-lingjie-fengyuan-clans': Object.freeze([
    Object.freeze({
      key: 'yingzu-intel-broker', name: '影族情報商', title: '影族暗影樓情報商', level: 920, gender: 'male',
      flags: ['nokill', 'guide'], cat: 'spells',
      desc: '影族情報商一襲灰黑斗篷掩住半張臉，袖中玉簡疊得整整齊齊；暗影樓裡各族消息明碼標價，從海王外海戰船調度到萬族拍賣會風聲，他都能說出三分真相。',
      drops: [SALVE],
      asks: { '情報|消息': '消息有三等：街談、玉簡、親歷；價錢也分三等，你要哪一種？', '暗影樓|影族': '影族行事不落形跡，暗影樓便是影族在雲城做買賣的門面。' },
    }),
    Object.freeze({
      key: 'yingzu-silent-assassin', name: '影族無聲客', title: '影族暗影樓・刺客', level: 1180, gender: 'male',
      flags: ['elite', 'spar'], cat: 'blade', weapon: 'common/iron-blade',
      desc: '影族無聲客靠著樓柱暗影而立，呼吸細不可聞，短刃反握於袖；他是暗影樓的刺殺好手，接下任務便如影隨形，絕不留聲息。',
      drops: [{ item: 'w-lingjie-tianyuan/fabao-temper-stone', chance: 0.25 }, SALVE],
      asks: { '刺殺|任務': '在下的刃只認委託，不認恩怨；你最好別成為委託的對象。', '影族|無聲': '影族刺客若讓你聽見腳步聲，那便是故意讓你聽見的。' },
    }),
    Object.freeze({
      key: 'wanzu-scripture-elder', name: '萬族典籍長老', title: '萬族盟典籍殿・長老', level: 1520, gender: 'male',
      flags: ['nokill', 'guide'], cat: 'spells',
      desc: '萬族盟典籍殿中玉簡架高及殿頂，萬族典籍長老手持玉拂，正逐卷校對百族源流；殿中藏著《靈界百族考》，凡來查閱各族淵源與血脈傳承者，他皆耐心指點。',
      drops: [SALVE, { item: 'w-lingjie-tianyuan/qingmingwei-token', chance: 0.1 }],
      asks: { '靈界百族考|典籍': '百族考自風元人族記至蠻荒八大真靈，各族嫡脈、血祭與遷徙皆在其中。', '萬族盟|議事': '萬族盟以議事壇定盟約，以典籍殿存舊約；問事者先去議事壇。' },
    }),
    Object.freeze({
      key: 'jiaochi-blood-priest', name: '角蚩血祭法師', title: '角蚩族血祭壇・法師', level: 1340, gender: 'male',
      flags: ['elite', 'spar'], cat: 'spells', weapon: 'common/wand',
      desc: '角蚩血祭壇以黑珊瑚與獸血築成，壇心血池暗紅翻湧；血祭法師面繪血色角紋，手持骨杖誦唸古咒，將海獸精血導入壇陣，令角蚩戰士越戰越狂。',
      drops: [{ item: 'w-lingjie-xuetian/xuehai-spirit-crystal', chance: 0.2 }, { item: 'w-lingjie-tianyuan/diyuan-yaodan', chance: 0.3 }],
      asks: { '血祭|角蚩': '血祭壇借海獸精血壯我角蚩戰力；外人若亂闖，便拿你來祭壇。', '海王|外海': '海王外海是角蚩根基，戰船一出百里皆驚。' },
    }),
    Object.freeze({
      key: 'mohua-war-beast', name: '魔化戰獸', title: '角蚩血祭壇・魔化戰獸', level: 1370, flags: ['elite', 'animal'], cat: 'unarmed',
      desc: '魔化戰獸本是角蚩族馴養的海獸，受血祭壇魔血灌注後鱗甲漆黑、雙瞳泛紅，性情暴烈異常；牠被鎖在血壇石柱間，見生人便猛撞而來。',
      drops: [{ item: 'w-lingjie-tianyuan/diyuan-yaodan', chance: 0.35 }, HIDE],
    }),
    Object.freeze({
      key: 'arena-drill-instructor', name: '擂台演武教頭', title: '碧影演武營・教頭', level: 1620, gender: 'male',
      flags: ['spar', 'guide'], cat: 'unarmed',
      desc: '碧影演武營依擂台前庭而設，營中木樁金石半嵌，處處是交手痕跡；演武教頭身形魁梧，赤手拆招間靈力沉重如鼓，負責在萬族強者之戰前篩選登台人選。',
      drops: [{ item: 'w-lingjie-tianyuan/fabao-temper-stone', chance: 0.3 }, SALVE],
      asks: { '擂台|強者之戰': '欲登碧影擂台者，先過我這關；連我都接不下，就別去招惹凶司王與佛骨王。', '演武|碧影之約': '碧影之約以武會友，頭名可得仙元護罡秘術，可不是尋常彩頭。' },
    }),
  ]),
  'w-lingjie-diyuan': Object.freeze([
    Object.freeze({
      key: 'tianyuan-abyss-garrison', name: '天淵城駐淵衛士', title: '地淵一層・鎮魔哨塔衛士', level: 990, gender: 'male',
      flags: ['nokill', 'guide'], cat: 'sword',
      desc: '鎮魔哨塔矗立在地淵一層入口，塔身刻著青冥衛鎮魔雷符；駐淵衛士披青冥衛甲輪值守望，替下淵修士登記出入、補給雷符與丹藥，並指引退淵路線。',
      drops: [{ item: 'w-lingjie-tianyuan/fabao-temper-stone', chance: 0.2 }, SALVE],
      asks: { '補給|退淵': '下淵前先在哨塔登記；雷符、丹藥與回城玉符皆可在此補給，撐不住便循 up 撤回一層。', '地淵|鎮魔': '地淵有七層，越往下陰煞越重；青冥衛鎮魔鎖只在哨塔以雷符鎮封。' },
    }),
    Object.freeze({
      key: 'xue-vine-demon', name: '嗜血青藤妖', title: '地淵三層・青藤妖窟妖藤', level: 1460, flags: ['animal'], cat: 'unarmed',
      desc: '青藤妖窟中暗紅藤蔓攀滿石壁，藤節處生著細密吸盤；嗜血青藤妖以妖血澆養，聞到血氣便自壁間彈射而出，纏住來者便再不鬆開。',
      drops: [{ item: 'w-lingjie-tianyuan/diyuan-yaodan', chance: 0.15 }, HIDE],
    }),
    Object.freeze({
      key: 'diyuan-demon-soldier', name: '地淵妖兵', title: '地淵三層・妖巢巡兵', level: 1070, flags: ['elite'], cat: 'unarmed',
      desc: '地淵妖兵披著粗糙妖骨甲，手持骨矛在妖窟中巡行；牠們受妖王號令分層駐守，行動間煞氣凝成黑霧，遇上落單修士便成群圍上。',
      drops: [{ item: 'w-lingjie-tianyuan/diyuan-yaodan', chance: 0.2 }, { item: 'w-lingjie-mortal/low-demon-blood', chance: 0.3 }],
    }),
    Object.freeze({
      key: 'yinjia-xuangui-king-guard', name: '陰甲玄鬼王護法', title: '地淵六層・玄鬼祭壇護法', level: 1640, gender: 'male',
      flags: ['boss', 'spar'], cat: 'spells',
      desc: '玄鬼祭壇供著一顆漆黑玄鬼珠，壇周陰煞凝成玄甲虛影；陰甲玄鬼王護法披骨甲立於壇前，手持陰晶長戟，替沉睡的玄鬼王擋下一切來者。',
      drops: [{ item: 'w-lingjie-diyuan/xuangui-yinjing', chance: 0.6 }, { item: 'w-lingjie-tianyuan/diyuan-yaodan', chance: 0.5 }],
      asks: { '玄鬼|祭壇': '玄鬼王尚在沉睡，祭壇不容驚擾；識相的退下，否則留下性命作祭。', '玄鬼陰晶|陰煞': '玄鬼陰晶乃萬年陰煞所凝，尋常法寶沾之靈性盡失。' },
    }),
    Object.freeze({
      key: 'minghe-abyss-beast', name: '冥河深淵陰獸', title: '地淵七層・冥河深淵凶獸', level: 1720, flags: ['boss', 'animal'], cat: 'unarmed',
      desc: '地淵七層冥河深淵終年寒霧不散，暗河自裂隙湧出；冥河深淵陰獸潛伏淵底，體覆冥水鱗甲，磨牙聲低沉如遠雷，是地淵最深處的合體期凶物。',
      drops: [{ item: 'w-lingjie-tianyuan/diyuan-yaodan', chance: 0.5 }, { item: 'w-lingjie-tianyuan/yingang-lingxin', chance: 0.3 }],
    }),
  ]),
  'w-lingjie-leiming': Object.freeze([
    Object.freeze({
      key: 'thunder-rune-smith', name: '雷紋煉器師', title: '千雷煉器谷・煉器匠師', level: 1220, gender: 'male',
      flags: ['nokill', 'guide'], cat: 'spells',
      desc: '千雷煉器谷中熔爐終年不熄，爐火借千雷谷天雷引燃，谷壁礦脈泛著淡紫辟邪雷紋；雷紋煉器師赤膊揮錘，以雷火鍛打法寶胚，見來客便指點何處可採辟邪神雷礦。',
      drops: [{ item: 'w-lingjie-leiming/thunder-crystal', chance: 0.3 }, SALVE],
      asks: { '煉器|雷紋': '雷火最宜煉雷道法寶；礦脈就在谷壁，辟邪神雷礦得自礦脈深處。', '辟邪神雷|礦脈': '辟邪雷礦能引神雷淬器，只是礦衛護得緊，想採就得先過牠那一關。' },
    }),
    Object.freeze({
      key: 'bixie-thunder-vein-guard', name: '辟邪雷礦衛', title: '千雷煉器谷・礦脈守衛', level: 1260,
      flags: ['elite', 'spar'], cat: 'spells',
      desc: '辟邪神雷礦脈深嵌谷壁，紫雷在礦縫間游走成網；辟邪雷礦衛由雷礦靈氣與古陣共鳴而生，以雷弧封住礦口，不容外人妄採。',
      drops: [{ item: 'w-lingjie-leiming/bixie-leikuang', chance: 0.5 }, { item: 'w-lingjie-leiming/thunder-crystal', chance: 0.4 }],
      asks: { '礦脈|辟邪雷礦': '此脈孕育辟邪雷礦，非煉器有道者不得妄取。', '住手|來意': '欲採礦者先問過我手中雷弧。' },
    }),
    Object.freeze({
      key: 'sacred-pool-guard-puppet', name: '聖池守衛傀儡', title: '洗靈池上泉・守池傀儡', level: 1080,
      flags: ['elite', 'machine'], cat: 'spells',
      desc: '洗靈池上泉以青玉欄圍成，泉水自五色靈石間湧出，清冽見底；聖池守衛傀儡立於泉眼之側，甲面刻著洗靈古篆，凡未經洗靈儀式者靠近泉眼便會被雷光格開。',
      drops: [SALVE, { item: 'w-lingjie-leiming/thunder-crystal', chance: 0.2 }],
      asks: { '洗靈|上泉': '上泉是洗靈池源頭，雜質尚未沉澱；真正洗靈須入洗靈池，以真靈精血為引。', '守池|傀儡': '吾奉古陣之命守護上泉，不問善惡，只辨令牌。' },
    }),
    Object.freeze({
      key: 'jingling-water-element', name: '淨靈水元素', title: '洗靈池上泉・靈水之精', level: 1010, flags: ['animal'], cat: 'unarmed',
      desc: '淨靈水元素通體如澄澈泉水凝成，懸浮在上泉泉霧之間；牠吸納洗靈池溢出的淨靈之氣而生，受驚時便化作水箭四散。',
      drops: [SALVE, { item: 'common/neili-pill', chance: 0.2 }],
    }),
  ]),
  'w-lingjie-lingzu': Object.freeze([
    Object.freeze({
      key: 'spirit-ore-mine-spirit', name: '靈石礦靈', title: '靈石母脈深礦・礦靈', level: 1030, flags: ['animal'], cat: 'unarmed',
      desc: '靈石母脈深礦礦道如脈絡般分岔，石壁靈石成線延伸；靈石礦靈是礦脈靈氣孕育的靈體，形如半透晶團，遇人便噴出細碎礦砂。',
      drops: [SALVE, { item: 'w-lingjie-tianyuan/fabao-temper-stone', chance: 0.2 }],
    }),
    Object.freeze({
      key: 'crystal-shell-rock-demon', name: '晶甲石妖', title: '靈石母脈深礦・晶甲妖', level: 1210, flags: ['elite'], cat: 'unarmed',
      desc: '晶甲石妖以靈石母脈為軀，通體覆著稜角分明的靈晶甲殼，走動間晶面折射出細碎靈光；牠盤踞深礦脈心，凡動母脈靈石者皆被視為掠奪。',
      drops: [{ item: 'w-lingjie-tianyuan/fabao-temper-stone', chance: 0.35 }, SALVE],
      asks: { '母脈|靈石': '母脈孕萬石，取之過度則脈枯；汝等修士貪念不止。', '來歷|身分': '晶甲石妖，靈石母脈靈氣所化。' },
    }),
    Object.freeze({
      key: 'lingzu-star-elder', name: '靈族祭星長老', title: '玄天祭壇觀星台・長老', level: 1680, gender: 'male',
      flags: ['nokill', 'guide'], cat: 'spells',
      desc: '玄天祭壇觀星台築於玄天靈樹之側，台面星紋對照周天；靈族祭星長老鬚髮如銀，手持星杖仰望天穹，替靈族記錄星位流轉與玄天祭壇的祭儀。',
      drops: [SALVE, { item: 'w-lingjie-tianyuan/fabao-temper-stone', chance: 0.15 }],
      asks: { '觀星|星位': '星位每甲子移一宮，玄天祭壇的祭儀便隨星位改易；今夜星象正合祭時。', '玄天靈樹|靈族': '玄天靈樹是靈族本源；祭壇在樹側，非祭儀之日不得妄登。' },
    }),
  ]),
  'w-lingjie-guanghan': Object.freeze([
    Object.freeze({
      key: 'guanghan-restriction-ice-puppet', name: '廣寒禁制冰傀', title: '廣寒玉冰長廊・禁制傀儡', level: 1340,
      flags: ['elite', 'machine'], cat: 'spells',
      desc: '廣寒玉冰長廊兩壁嵌著千年寒玉，地磚冰紋連成月華陣；廣寒禁制冰傀巡行廊間，通體冰晶凝成，凡觸動禁制者便遭冰棺封身。',
      drops: [{ item: 'w-lingjie-guanghan/guanghan-canpian', chance: 0.2 }, { item: 'w-lingjie-tianyuan/fabao-temper-stone', chance: 0.3 }],
      asks: { '禁制|長廊': '長廊禁制以月華為鎖，非廣寒令者越界即冰封。', '來歷|身分': '廣寒玉冰長廊禁制冰傀。' },
    }),
    Object.freeze({
      key: 'millennium-cold-jade-spirit', name: '千年寒玉精', title: '廣寒玉冰長廊・寒玉之精', level: 1390, flags: ['animal'], cat: 'unarmed',
      desc: '千年寒玉精自長廊寒玉壁中凝形而出，形如冰雕小獸，全身透著淡青月華；牠以寒玉靈氣為食，遇敵便吐出一道千年寒氣。',
      drops: [{ item: 'w-lingjie-guanghan/guanghan-canpian', chance: 0.3 }, HIDE],
    }),
    Object.freeze({
      key: 'ancient-star-mirror-remnant', name: '上古星鏡殘靈', title: '廣寒星鏡殿・星鏡殘靈', level: 1540, gender: 'male',
      flags: ['boss', 'spar'], cat: 'spells',
      desc: '廣寒星鏡殿中懸著一面殘破星鏡，鏡面映出上古仙界的星穹；上古星鏡殘靈自鏡影中浮現，周身星紋流轉，守著鏡殿不讓廣寒殘片落於外人之手。',
      drops: [{ item: 'w-lingjie-guanghan/guanghan-canpian', chance: 0.7 }, { item: 'w-lingjie-tianyuan/fabao-temper-stone', chance: 0.4 }],
      asks: { '星鏡|廣寒殘片': '星鏡照見上古仙陣，鏡碎之後殘片散落殿中；欲取者先問過鏡中殘靈。', '廣寒界|仙界': '廣寒界原是仙界遺落的一角，月華不落，仙輝猶存。' },
    }),
  ]),
  'w-lingjie-minghe': Object.freeze([
    Object.freeze({
      key: 'kuling-remnant-sword-spirit', name: '苦靈殘劍靈', title: '苦靈古劍池・殘劍之靈', level: 1640, gender: 'male',
      flags: ['boss', 'spar'], cat: 'sword',
      desc: '苦靈古劍池底沉著數百柄歷代劍修遺劍，池水映著森森劍光；苦靈殘劍靈自萬劍執念中凝形而出，右手虛握一柄殘劍，劍意蒼古凌厲，守著池底古修劍意殘魂。',
      drops: [{ item: 'w-lingjie-minghe/guxiu-jianyi-canhun', chance: 0.7 }, { item: 'w-lingjie-xuetian/xuehai-spirit-crystal', chance: 0.25 }],
      asks: { '古劍池|劍意': '此池沉劍數百，每一柄都留著主人的劍意；想取殘魂，先接我一劍。', '古修劍意|殘魂': '古修劍意殘魂是前輩畢生劍道所凝，非劍心通明者不能承受。' },
    }),
  ]),
});

// 新房：[id, 房名, 旗標, 生怪(本地 key 逗號分隔), 描述, { 細節 }]
const ROOMS = Object.freeze({
  'w-lingjie-tianyuan': Object.freeze([
    Object.freeze(['tianyuan-qingming-guard', '天淵城青冥衛營', 'safe,city', 'qingming-patrol-commander',
      '天淵城青冥衛營紮於南門大道東側，轅門前排著玄青甲巡衛與雷符拒馬；營中防務玉壁列著地淵巡查、雷鳴採藥與外城護送等懸賞，青冥衛巡防統領坐鎮點將台，凡入靈界的修士多先至此領取防務懸賞。',
      { '地勢': '青冥衛營緊鄰天淵南門大道，南來北往的遁光皆需由此登記；營後甬道直通青冥巡衛營。', '傳聞': '營中防務玉壁的懸賞按件計功，覆命時須回青冥衛任務殿交差。' }]),
    Object.freeze(['qingyuan-sword-terrace', '青元宮劍氣台', 'safe,outdoor,sect-hall', 'qingyuan-sword-puppet',
      '青元行宮東側的劍氣台，三十六道青竹劍痕深嵌石台，台心插著一具青元試劍石傀；青元宮弟子常在此試演大庚劍意，青元劍傀受劍訣驅動迎戰來者，接下三招者方可領悟青元劍符。',
      { '地勢': '劍氣台位於青元行宮之東，台面劍痕由青元宮歷代劍修留下，隱含大庚劍陣之意。', '傳聞': '青元宮劍符封印一縷辟邪雷意，登台試劍過關者可得。' }]),
  ]),
  'w-lingjie-feiling': Object.freeze([
    Object.freeze(['tianpeng-wind-cliff', '天鵬試風崖', 'outdoor', 'tianpeng-wind-feather-guard,gangfeng-spirit-eagle',
      '天鵬聖山東麓的試風崖，罡風自崖底倒捲而上，崖壁滿是鵬爪抓出的風痕；天鵬族風翎衛立於崖巔試煉御風術，罡風靈雕乘風盤旋，尋常修士未穩住身形便被罡風吹落崖下。',
      { '地勢': '試風崖緊鄰天鵬外林，風勢自外林一路盤旋至崖頂，是試煉御風術的險地。', '傳聞': '崖頂金翎隨風嗡鳴如雷，天鵬族青年常來此比試御風之術。' }]),
    Object.freeze(['yuelong-cloud-pool', '越龍雲池', 'safe,outdoor,water', 'yunlong-hua-xing-yaoxiu,yunwu-lingjiao',
      '越龍雲池藏於越隆大殿東側山谷，池水如鏡終年浮著一層雲氣；雲龍化形妖修盤坐池心吐納雲霧，雲霧靈蛟在池底游弋，池畔石碑刻著越龍一脈化形參悟之法。',
      { '地勢': '雲池位於越隆大殿以東，山谷靈氣聚而不散，最宜雲系妖修吐納。', '傳聞': '池底通往一處雲脈靈眼，越龍一脈的化形之秘便在此參悟。' }]),
    Object.freeze(['feiling-true-spirit-altar', '飛靈真靈祭壇', 'safe,outdoor,sect-hall', 'zhenling-altar-warden',
      '飛靈真靈祭壇上立著十二面真靈碑，碑面刻著鯤鵬、孔雀、真龍等神獸真形；真靈祭壇守衛披羽甲按刀而立，凡登壇者皆須經他許可，方能上前探查十二真靈碑的碑文與血脈共鳴。',
      { '地勢': '祭壇位於飛靈聖城主殿之東，壇面十二碑按十二地支排列，壇心靈霧繚繞。', '傳聞': '十二真靈碑與驚蟄十二變真靈血譜遙相呼應，碑上真形亮起便知血脈有緣。' }]),
    Object.freeze(['jinyue-star-pavilion', '金悅觀星閣', 'safe,outdoor', 'jinyue-star-attendant,star-array-master',
      '金悅觀星閣高懸於金悅靈園以東的星崖上，閣頂開著圓形星窗，閣心一面照星古鏡映著周天星位；金悅觀星侍從與星辰法陣師於閣中記錄星象推演陣法，登閣者多來此請教星陣疑難。',
      { '地勢': '觀星閣位於金悅靈園之東，星崖地勢高曠，夜間星輝與靈氣交映。', '傳聞': '照星古鏡能映出陣紋流轉之跡，星辰法陣師借此推演小周天陣。' }]),
  ]),
  'w-lingjie-fengyuan-clans': Object.freeze([
    Object.freeze(['yingzu-shadow-pavilion', '影族暗影樓', 'safe,city', 'yingzu-intel-broker,yingzu-silent-assassin',
      '影族暗影樓矗立於影族暗市西側，樓身以黑木與暗影玉砌成，檐角懸著吸光暗鈴，日光下仍覺樓中幽影重重；影族情報商在樓中出售各族消息，影族無聲客則隱於暗處接下刺殺委託。',
      { '地勢': '暗影樓位於影族暗市之西，樓下暗渠四通八達，可直通雲城地下密道。', '傳聞': '入暗影樓只問價錢不問來歷；買消息者多，買命者更多。' }]),
    Object.freeze(['ten-thousand-scroll-hall', '萬族盟典籍殿', 'safe,sect-hall', 'wanzu-scripture-elder',
      '萬族盟典籍殿坐落於萬族議事壇東側，殿中玉簡架高及殿頂，分門別類記著靈界百族源流、血脈與盟約；萬族典籍長老手持玉拂逐卷校對，凡來查考《靈界百族考》者皆由他指點翻閱。',
      { '地勢': '典籍殿與萬族議事壇相鄰，議定之盟約皆抄錄一份藏入殿中玉簡架。', '傳聞': '《靈界百族考》記至蠻荒八大真靈，亦載人族、靈族與妖族遷徙舊事。' }]),
    Object.freeze(['jiaochi-blood-altar', '角蚩族血祭壇', 'outdoor,boss-room', 'jiaochi-blood-priest,mohua-war-beast',
      '角蚩族血祭壇以黑珊瑚與獸血築成，壇心血池暗紅翻湧，壇柱刻著猙獰角紋；角蚩血祭法師面繪血紋持骨杖誦咒，將海獸精血導入壇陣，魔化戰獸則被鎖在石柱間看守祭壇。',
      { '地勢': '血祭壇建於角蚩圖騰殿以東的海蝕洞窟，壇心血池與外海潮脈相通。', '傳聞': '血祭壇灌頂的角蚩戰士越戰越狂，但血氣反噬亦重。' }]),
    Object.freeze(['biying-spirit-barracks', '碧影演武營', 'safe,outdoor', 'arena-drill-instructor',
      '碧影演武營依碧影擂台前庭西側而設，營中木樁金石半嵌，處處留著交手痕跡；擂台演武教頭赤手拆招間靈力沉重如鼓，負責在萬族強者之戰前考較登台者的身手與膽識。',
      { '地勢': '演武營與碧影擂台前庭相接，登台者須先入營登記、考較身手。', '傳聞': '萬族強者之戰以碧影之約為名，連克凶司王與佛骨王者可奪仙元護罡秘術。' }]),
  ]),
  'w-lingjie-diyuan': Object.freeze([
    Object.freeze(['diyuan-guard-outpost', '地淵一層・鎮魔哨塔', 'safe,outdoor', 'tianyuan-abyss-garrison',
      '鎮魔哨塔矗立在地淵一層入口，塔身刻著青冥衛鎮魔雷符，塔頂懸著引路靈燈；天淵城駐淵衛士披甲輪值守望，替下淵修士登記出入、補給雷符與丹藥，並指引退淵路線。',
      { '地勢': '哨塔位於地淵入口營地之南，是下淵第一道關卡，亦是最後的退路補給點。', '傳聞': '哨塔鎮魔雷符由青冥衛親自更換，雷符一破便意味地淵有變。' }]),
    Object.freeze(['diyuan-green-vine-cave', '地淵三層・青藤妖窟', 'outdoor', 'xue-vine-demon,diyuan-demon-soldier',
      '地淵三層的青藤妖窟中暗紅藤蔓攀滿石壁，藤節處生著細密吸盤，妖血沿藤脈滲入石縫；嗜血青藤妖藏於壁間伺機纏人，地淵妖兵手持骨矛在窟中巡行。',
      { '地勢': '妖窟位於地淵妖巢以西，藤蔓自三層頂壁垂落，遮住了通往深層的岔道。', '傳聞': '妖窟青藤以妖血澆養，越近窟心如血脈搏動，令人心悸。' }]),
    Object.freeze(['diyuan-yinjia-altar', '地淵六層・玄鬼祭壇', 'outdoor,boss-room', 'yinjia-xuangui-king-guard',
      '地淵六層的玄鬼祭壇供著一顆漆黑玄鬼珠，壇周陰煞凝成玄甲虛影，壇面刻滿鎮魂鬼紋；陰甲玄鬼王護法披骨甲立於壇前，手持陰晶長戟，替沉睡的玄鬼王擋下一切來者，壇龕中散落著玄鬼陰晶。',
      { '地勢': '玄鬼祭壇位於陰甲玄鬼潭之北，壇後甬道直通七層冥河深淵，陰氣較六層他處更重。', '傳聞': '玄鬼陰晶乃萬年陰煞凝成，是煉陰煞法寶的上品材料，護法死守不讓外人取走。' }]),
    Object.freeze(['diyuan-minghe-abyss', '地淵七層・冥河深淵', 'outdoor,boss-room', 'minghe-abyss-beast',
      '地淵七層的冥河深淵終年寒霧不散，暗河自石壁裂隙湧出，水聲在淵底迴盪如雷；冥河深淵陰獸潛伏淵底，體覆冥水鱗甲，是地淵最深處的高階合體期妖物。',
      { '地勢': '冥河深淵位於冥河暗口之北，是地淵七層最深的裂隙，暗河由此流向冥河之地。', '傳聞': '七層陰獸吸納冥河煞氣而生，尋常合體修士孤身難敵，須結伴而下。' }]),
  ]),
  'w-lingjie-leiming': Object.freeze([
    Object.freeze(['thousand-thunder-forge', '千雷煉器谷', 'safe,outdoor', 'thunder-rune-smith,bixie-thunder-vein-guard',
      '千雷煉器谷位於千雷谷核心以東，谷中熔爐終年不熄，爐火借天雷引燃，谷壁礦脈泛著淡紫辟邪雷紋；雷紋煉器師揮錘鍛打法寶胚，辟邪雷礦衛則以雷弧封住礦口，不許外人妄採辟邪神雷礦。',
      { '地勢': '煉器谷與千雷谷核心雷脈相連，谷壁辟邪神雷礦脈在雷雨中尤為明亮。', '傳聞': '以辟邪神雷礦鍛造的法寶最易承載雷道神通，是雷修必爭之物。' }]),
    Object.freeze(['wash-spirit-upper-spring', '洗靈池上泉', 'safe,outdoor,water', 'sacred-pool-guard-puppet,jingling-water-element',
      '洗靈池上泉位於洗靈池源頭，以青玉欄圍成，泉水自五色靈石間湧出，清冽見底、靈霧氤氳；聖池守衛傀儡立於泉眼之側，淨靈水元素懸浮於泉霧間，吸納洗靈池溢出的淨靈之氣。',
      { '地勢': '上泉是洗靈池源頭，泉脈自雷鳴大陸地底湧出，先經上泉再注入洗靈池。', '傳聞': '上泉之水最宜淨手滌慮，但真正洗靈須入洗靈池，以真靈精血為引。' }]),
  ]),
  'w-lingjie-lingzu': Object.freeze([
    Object.freeze(['spirit-vein-mine', '靈石母脈深礦', 'outdoor', 'spirit-ore-mine-spirit,crystal-shell-rock-demon',
      '靈石母脈深礦是靈石母礦脈向地底延伸的深層礦道，礦道如脈絡般分岔，石壁靈石成線延伸、越深越純；靈石礦靈在礦道間浮游，晶甲石妖以靈晶甲殼盤踞脈心，不許外人妄取母脈靈石。',
      { '地勢': '深礦位於靈石母礦脈深處，礦道盤旋向下，越往脈心靈氣越濃、靈壓越重。', '傳聞': '母脈靈石是靈族煉器與布陣的根基，靈族對妄採者從不寬貸。' }]),
    Object.freeze(['xuantian-star-terrace', '玄天祭壇觀星台', 'safe,outdoor', 'lingzu-star-elder',
      '玄天祭壇觀星台築於玄天靈樹之側，台面星紋對照周天星斗，台角立著一座刻滿星位的玄天石圭；靈族祭星長老手持星杖仰望天穹，替靈族記錄星位流轉與玄天祭壇的祭儀。',
      { '地勢': '觀星台位於玄天祭壇以東，地勢高曠，夜間可俯瞰靈族聖境滿天星輝。', '傳聞': '星位每甲子移一宮，玄天祭壇的祭儀便隨星位改易。' }]),
  ]),
  'w-lingjie-guanghan': Object.freeze([
    Object.freeze(['guanghan-ice-corridor', '廣寒玉冰長廊', 'outdoor', 'guanghan-restriction-ice-puppet,millennium-cold-jade-spirit',
      '廣寒玉冰長廊自廣寒宮遺址向東延伸，兩壁嵌著千年寒玉，地磚冰紋連成月華陣；廣寒禁制冰傀巡行廊間，千年寒玉精自玉壁中凝形而出，凡觸動禁制者便遭冰棺封身。',
      { '地勢': '長廊位於廣寒宮遺址以東，是通往星鏡殿的必經之道，廊內月華靈氣凝成薄霜。', '傳聞': '長廊禁制以月華為鎖，非廣寒令者越界即冰封，千年來鮮有人能走到廊尾。' }]),
    Object.freeze(['guanghan-star-mirror-hall', '廣寒星鏡殿', 'outdoor,boss-room', 'ancient-star-mirror-remnant',
      '廣寒星鏡殿立於廣寒界核心古殿以東，殿中懸著一面殘破星鏡，鏡面映出上古仙界的星穹；上古星鏡殘靈自鏡影中浮現，周身星紋流轉，殿角散落著崩落的廣寒殘片。',
      { '地勢': '星鏡殿與廣寒核心古殿相鄰，殿心星鏡碎片自成小陣，殿內寒光流轉。', '傳聞': '星鏡原是仙界古陣的樞紐，鏡碎之後殘片散落殿中，殘靈守之不去。' }]),
  ]),
  'w-lingjie-minghe': Object.freeze([
    Object.freeze(['kuling-ancient-sword-pool', '苦靈古劍池', 'outdoor,boss-room', 'kuling-remnant-sword-spirit',
      '苦靈古劍池位於苦靈島斬靈劍谷以東，池底沉著數百柄歷代劍修遺劍，池水映著森森劍光，劍意自池底滲出如寒霧；苦靈殘劍靈自萬劍執念中凝形而出，守著池底的古修劍意殘魂。',
      { '地勢': '古劍池位於斬靈劍谷以東的凹谷，池水引自苦靈島海霧，終年不涸。', '傳聞': '池底古修劍意殘魂是前輩畢生劍道所凝，非劍心通明者不能承受。' }]),
  ]),
});

function makeRoom(zoneId, [id, name, flagsCsv, spawnCsv, desc, details]) {
  const block = BLOCK[zoneId];
  const flags = ['spirit_rich', ...String(flagsCsv || '').split(',').filter(Boolean)];
  if (flags.includes('boss-room') && !flags.includes('danger')) flags.push('danger');
  if (flags.includes('temper')) flags.push('tempering-site');
  return {
    id, name, zone: zoneId, block: block?.id, region: block?.name, levelBand: block?.levels,
    desc: desc || `${name}位於${block?.name || ''}（${block?.levels || ''}）。`,
    flags: [...new Set(flags)], aura: 'spirit_rich', exits: {}, portals: [],
    spawns: String(spawnCsv || '').split(',').map((s) => s.trim()).filter(Boolean).map((npc) => ({ npc, max: 1 })),
    details: details || {
      '地勢': `${name}靈氣與${block?.name || '靈界'}地脈相連，四周靈壓隨深淺而異。`,
      '傳聞': `${name}是靈界${block?.levels || ''}修士歷練、交易或拜師的重要去處。`,
    },
  };
}

function makeNpc(zoneId, def) {
  const level = def.level;
  const isAnimal = (def.flags || []).includes('animal');
  const cat = def.cat || (isAnimal ? 'unarmed' : 'spells');
  const skills = { force: level, [cat]: level, dodge: level, parry: level, literate: Math.min(level, 150) };
  const flags = [...new Set(def.flags || [])];
  if (!flags.includes('nokill') && !flags.includes('shopkeeper')) flags.push('spar');
  return {
    name: def.name, title: def.title || `靈界${isAnimal ? '妖獸' : '修士'}`,
    ids: [def.name, def.key], gender: def.gender || (isAnimal ? 'none' : 'male'),
    level, desc: def.desc, kind: 'npc', zone: zoneId,
    flags: [...new Set(flags)], skills, enable: {},
    weapon: isAnimal ? undefined : (def.weapon || 'common/steel-sword'),
    wear: [],
    abilities: ABILITIES(def.name, level),
    attackMsgs: isAnimal
      ? [`$N張口撲向$n的$l！`, `$N化作一道殘影，利爪直取$n的$l！`]
      : [`$N抬手凝出一道靈光，直取$n的$l！`, `$N周身法力一蕩，威力駭人地轟向$n的$l！`],
    drops: def.drops || [SALVE],
    ask: {
      '來歷|身分|身份': `${def.name}：${def.title || ''}。`,
      '靈界|局勢': `${def.name}說起靈界局勢：風元人族、飛靈天鵬、角蚩雲城、雷鳴洗靈、血天十三族、靈族木族、蠻荒八族與廣寒冥河各據一方。`,
      ...(def.asks || {}),
    },
    _lingjie: true,
    _v127: true,
  };
}

export const V127_NEW_ROOM_IDS = Object.freeze(
  Object.entries(ROOMS).flatMap(([zone, specs]) => specs.map((s) => `${zone}/${s[0]}`)),
);
export const V127_NEW_NPC_IDS = Object.freeze(
  Object.entries(NPC).flatMap(([zone, list]) => list.map((d) => `${zone}/${d.key}`)),
);
export const V127_NEW_ITEM_IDS = Object.freeze(
  Object.entries(V127_ITEMS).flatMap(([zone, map]) => Object.keys(map).map((k) => `${zone}/${k}`)),
);

/**
 * v127 擴容：在 v126 reblock 之後、v2.2 地理套用之前補 21 房與對應 NPC／掉落道具。
 * 新房座標與連結由 V127_PINS 交給 applyLingjieV22Geography 顯式寫入，既有 266 房不受影響。
 */
export function applyLingjieV127Expand(byId) {
  const counts = { rooms: 0, npcs: 0, items: 0 };
  for (const [zoneId, map] of Object.entries(V127_ITEMS)) {
    const zone = byId.get(zoneId);
    if (!zone) throw new Error(`v127 expand: missing zone ${zoneId}`);
    for (const [key, def] of Object.entries(map)) {
      if (!zone.items[key]) { zone.items[key] = { ...def, kind: 'item', zone: zoneId }; counts.items++; }
    }
  }
  for (const [zoneId, list] of Object.entries(NPC)) {
    const zone = byId.get(zoneId);
    if (!zone) throw new Error(`v127 expand: missing zone ${zoneId}`);
    for (const def of list) {
      if (!zone.npcs[def.key]) { zone.npcs[def.key] = makeNpc(zoneId, def); counts.npcs++; }
    }
  }
  for (const [zoneId, specs] of Object.entries(ROOMS)) {
    const zone = byId.get(zoneId);
    if (!zone) throw new Error(`v127 expand: missing zone ${zoneId}`);
    for (const spec of specs) {
      if (zone.rooms[spec[0]]) continue;
      zone.rooms[spec[0]] = makeRoom(zoneId, spec);
      counts.rooms++;
    }
  }
  return counts;
}

export default V127_PINS;
