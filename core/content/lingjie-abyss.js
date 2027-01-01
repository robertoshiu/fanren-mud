import { LINGJIE_GEOGRAPHY } from './lingjie-v22-geo.js';

const T = 'w-lingjie-tianyuan';
const FE = 'w-lingjie-fengyuan-clans';
const MJ = 'w-lingjie-mojie';
const W = 'w-lingjie-wilds';

const misc = (name, desc, value, unit = '件', ids = []) => ({
  name, desc, type: 'misc', unit, weight: 1, value, ids: [name, ...ids],
});

export const ABYSS_ITEMS = Object.freeze({
  [T]: {
    'zhenmo-suo': misc('鎮魔鎖', '秘境中奪得的上古魔寶，鎖心封印魔界聖祖車騎恭一縷真靈；可抽取其中混沌二氣（lingjie abyss huntun），擲回魔界可了結因果。', 1900000, '具', ['zhenmo-suo', '镇魔锁']),
    'huntun-erqi': misc('混沌二氣', '鎮魔鎖內蘊的天地初開混沌二氣；煉化後解鎖【混沌二氣護體／破甲】。', 1600000, '縷', ['huntun-erqi', '混沌二气']),
    'ziyan-ding': misc('紫言鼎', '倚天之戰退血光聖祖分神後奪得的重寶；防禦、煉丹、收攝法寶三用靈寶。', 2100000, '座', ['ziyan-ding', '紫言鼎']),
    'musheng-zhu': misc('木生珠', '木族聖地木棉城核心的保命神珠；煉化後於致命傷害時自動觸發一次「不滅之體」滿血再生（lingjie abyss musheng）。', 2600000, '枚', ['musheng-zhu', '木生珠']),
    'yuangang-zhao': misc('元罡罩', '流傳自仙界的頂級防禦秘術；開啟後生成仙元護罡，全傷害減免 45% 並免疫多數負面控場 3 回合（lingjie abyss yuangang）。', 2400000, '道', ['yuangang-zhao', '元罡罩']),
    'jilei-shu-shang': misc('《祭雷術》上半部', '地淵三層青木妖王木青所傳雷道秘術；習得後辟邪神雷威力 +30%（lingjie abyss jilei）。', 1500000, '卷', ['jilei-shu-shang', '祭雷術', '祭雷术']),
    'mojing-zhen-tuzhi': misc('魔晶傀儡陣圖紙', '地血老怪所授符陣圖紙：以魔晶與高階妖核煉製魔晶傀儡，並可切換【魔晶重斬】／【魔晶盾牆】攻防陣型。', 980000, '卷', ['mojing-zhen-tuzhi', '魔晶傀儡圖紙']),
    'zixue-tuzhi': misc('紫血傀儡煉製圖紙', '地血老怪紫血符陣傳承：煉製內嵌血煞符陣的紫血傀儡，遭攻擊反彈 20% 煞氣傷害。', 1050000, '卷', ['zixue-tuzhi', '紫血傀儡圖紙']),
  },
});

export const ABYSS_ITEMS_FLAT = Object.freeze(
  Object.entries(ABYSS_ITEMS).flatMap(([zone, map]) => Object.keys(map).map((k) => ({ zone, key: k, id: `${zone}/${k}`, def: map[k] }))),
);

const DROP = {
  zhenmo: { item: 'w-lingjie-tianyuan/zhenmo-suo', chance: 0.5 },
  huntun: { item: 'w-lingjie-tianyuan/huntun-erqi', chance: 0.45 },
  ziyan: { item: 'w-lingjie-tianyuan/ziyan-ding', chance: 0.7 },
  musheng: { item: 'w-lingjie-tianyuan/musheng-zhu', chance: 0.5 },
  yuangang: { item: 'w-lingjie-tianyuan/yuangang-zhao', chance: 0.6 },
  jilei: { item: 'w-lingjie-tianyuan/jilei-shu-shang', chance: 0.8 },
  wuse: { item: 'w-lingjie-wilds/wuse-kongque-xue', chance: 0.8 },
  qingluan: { item: 'w-lingjie-wilds/qingluan-jingxue', chance: 0.8 },
  mojing: { item: 'w-lingjie-tianyuan/mojing-zhen-tuzhi', chance: 0.7 },
  zixue: { item: 'w-lingjie-tianyuan/zixue-tuzhi', chance: 0.7 },
  yaodan: { item: 'w-lingjie-tianyuan/diyuan-yaodan', chance: 0.5 },
  salve: { item: 'common/salve', chance: 0.4 },
};

const ABILITIES = (name, level) => {
  const boost = level >= 1688 ? 1.16 : 1;
  return [
    { name: `${name}・本命神通`, kind: 'damage', mult: 2.4 * boost, chance: 0.2, charge: level >= 987, warn: `{HIR}${name}周身靈光大盛，正在蓄積本命神通！{NOR}`, msg: `$N催動本命靈光，一記「${name}・本命神通」直取$n的$l！` },
    { name: `${name}・靈域鎮壓`, kind: 'aoe', mult: 1.55 * boost, chance: 0.12, msg: `$N展開靈域，「${name}・靈域鎮壓」向四周橫掃，$n被靈壓逼得連退數步！` },
    { name: `${name}・回元秘術`, kind: 'heal', amount: 0.14, chance: 0.1, below: 0.55, msg: `$N掐訣運轉回元秘術，周身靈力倒卷，傷勢以肉眼可見的速度恢復。` },
  ];
};

const COMMON_ASK = '地淵與魔界戰局：地淵三至六層分由木青、六足、地血老怪與藍鬼婆四妖王盤踞；魔劫將至，倚天城、木棉城與碧影擂台皆牽動靈界存亡。';

const npc = (zone, key, def) => {
  const level = def.level;
  const cat = def.cat || 'spells';
  const skills = { force: level, [cat]: level, dodge: level, parry: level, literate: Math.min(level, 150) };
  return [`${zone}/${key}`, {
    name: def.name, title: def.title, ids: [def.name, key, ...(def.aliases || [])],
    gender: def.gender || 'male', level, desc: def.desc, kind: 'npc', zone,
    flags: [...new Set(def.flags || [])], skills, enable: {},
    weapon: def.weapon || 'common/steel-sword', wear: [],
    abilities: ABILITIES(def.name, level),
    attackMsgs: [
      '$N抬手凝出一道靈光，直取$n的$l！',
      '$N周身法力一蕩，威力駭人地轟向$n的$l！',
      '$N腳踏靈紋，身形如電，一擊拍向$n的$l！',
    ],
    drops: def.drops || [DROP.salve],
    ask: {
      '來歷|身分|身份|是誰': `${def.name}：${def.title}。`,
      '地淵|魔劫|戰局': `${def.name}說起靈界局勢：${COMMON_ASK}`,
      ...(def.asks || {}),
    },
    ...(def.shop ? { shop: { sells: [...def.shop] } } : {}),
    _lingjie: true,
    _v118Abyss: true,
  }];
};

export const ABYSS_NPCS = Object.freeze({
  [T]: Object.freeze([
    npc(T, 'qingmu-yaowang', {
      name: '青木妖王', title: '地淵三層・青木妖王（木青）', level: 1520, aliases: ['木青', '青木妖王', '青木', 'qingmu-yaowang'],
      flags: ['boss', 'spar', 'main'],
      desc: '青木妖殿中央，一株通天靈木化形的妖王垂枝如幕，木青面容溫和卻靈壓驚人。他是最早察覺你身懷辟邪神雷者，逼你協力破除冥河禁制，考驗過後傳《祭雷術》上半部並贈五色孔雀真血。',
      asks: { '祭雷術|辟邪神雷': '辟邪神雷在你手中蒙塵了。《祭雷術》上半部可令其威力再增三成；擊敗我或完成考驗，自可取去。', '五色孔雀|驚蟄': '五色孔雀真血是《驚蟄十二變》第三變的引子；拿穩了。' },
      drops: [DROP.jilei, DROP.wuse],
    }),
    npc(T, 'liuzu-yaowang', {
      name: '陰靈石王', title: '地淵四層・陰靈石王（蜉蝣族六足）', level: 1660, aliases: ['六足', '六足妖王', '六足大王', '陰靈石王', 'liuzu-yaowang'],
      flags: ['boss', 'spar', 'main'],
      desc: '陰靈石殿深處，六足妖王盤踞於巨大的陰靈晶柱之上，六目幽光流轉。他真實身分是靈界大族蜉蝣族修士，為地淵四大妖王中最強者，掌控深層情報與冥河神乳方位。',
      asks: { '冥河神乳|神乳': '冥河神乳在冥河神乳潭最深處，古僧遺骸之下；循地淵而下，渡冥河可至。', '蜉蝣族|陰靈': '我族上古禁制散落陰靈石殿；你替我收集陰靈之力，我告訴你破除之法。' },
      drops: [DROP.yaodan],
    }),
    npc(T, 'dixue-laoguai', {
      name: '地血老怪', title: '地淵五層・紫血煉傀祖師', level: 1590, aliases: ['地血', 'dixue-laoguai'],
      flags: ['boss', 'spar', 'main'],
      desc: '紫血煉傀窟內符陣流轉、傀影林立，地血老怪的主魂融入自創的紫血傀儡之中。他是靈界頂級傀儡大師，邀你協助煉製高階傀儡戰甲，事成傳紫血傀儡秘術與符陣之道。',
      asks: { '紫血傀儡|傀儡': '紫血傀儡內嵌血煞符陣，遭擊時反彈兩成煞氣；另有【紫血符爆】可破陣。', '魔晶傀儡|陣圖': '魔晶傀儡以魔晶驅動，高魔抗高物防，可切換【魔晶重斬】與【魔晶盾牆】。' },
      drops: [DROP.mojing, DROP.zixue],
    }),
    npc(T, 'lan-guipo', {
      name: '藍鬼婆', title: '地淵六層・陰甲玄鬼潭主', level: 1610, gender: 'female', aliases: ['鬼婆', '陰玄', '蓝鬼婆', 'lan-guipo'],
      flags: ['boss', 'spar', 'main'],
      desc: '陰甲玄鬼潭黑霧翻湧，八千陰甲玄鬼潛伏潭底。藍鬼婆容顏陰慘，暗中將飛昇靈界的元瑤與妍麗收入門下意圖作為爐鼎煉化，見你入潭，陰笑聲震得潭水倒捲。',
      asks: { '元瑤|妍麗|雙嬌': '那兩個女娃兒是我看中的爐鼎；你敢多管閒事？', '陰甲玄鬼': '八千陰甲玄鬼盡聽我號令，你想走？' },
      drops: [DROP.yaodan],
    }),
    npc(T, 'yuanyao', {
      name: '元瑤', title: '地淵六層・鬼道女修', level: 1540, gender: 'female', aliases: ['yuanyao'],
      flags: ['guide', 'spar'],
      desc: '元瑤被困於陰甲玄鬼潭畔，一身鬼道陰氣卻不掩清麗。她已轉修鬼道功法，只待有人斬了藍鬼婆，便與師姐妍麗正式歸隊。',
      asks: { '鬼道|幽冥玄鬼陣': '鬼道非邪，幽冥玄鬼陣能駕馭陰靈傷敵，亦能護魂回血；斬了藍鬼婆，我便隨你出戰。', '妍麗|師姐': '師姐妍麗與我同困潭中；救出我們，她可為你聚靈護陣。' },
      drops: [DROP.salve],
    }),
    npc(T, 'yanli', {
      name: '妍麗', title: '元瑤師姐・碧靈護魂', level: 1330, gender: 'female', aliases: ['yanli'],
      flags: ['guide'],
      desc: '妍麗守在元瑤身側，眉眼間滿是疲憊卻仍強撐著護陣。她性子溫婉，對師妹元瑤極為維護。',
      asks: { '元瑤|師妹': '師妹被藍鬼婆困在潭畔許久，求你出手相救。' },
      drops: [DROP.salve],
    }),
    npc(T, 'qingyuan-zi', {
      name: '青元子（渡劫）', title: '青元劍訣祖師・大乘渡劫', level: 1880, aliases: ['青元子', '青元子（渡劫）', 'qingyuan-zi'],
      flags: ['boss', 'spar', 'main'],
      desc: '冥河青元渡劫台上，青元子白衣負劍，引動大乘天劫。黃元子、不滅天尊與三全道人趁機尋仇圍殺；你若強勢介入，他可聯手斬殺二敵。',
      asks: { '渡劫|青元劍訣': '大乘天劫引來三位仇家，你若助我斬了黃元子與不滅天尊，青元宮永記此情。', '黃元子|不滅天尊|三全道人': '三名大乘強敵皆為舊仇；三全道人膽小，見勢不妙必遁。' },
      drops: [DROP.salve],
    }),
    npc(T, 'huangyuan-zi', {
      name: '黃元子', title: '大乘散修・尋仇者', level: 1790, flags: ['boss', 'spar'],
      desc: '黃元子踏雷而至，周身黃光如鐘；他與青元子有舊怨，專挑渡劫之際出手偷襲。',
      drops: [DROP.salve],
    }),
    npc(T, 'bumie-tianzun', {
      name: '不滅天尊', title: '魔道大乘・不滅法體', level: 1800, flags: ['boss', 'spar'],
      desc: '不滅天尊周身魔焰凝成不滅法體，傷勢頃刻自癒；他與黃元子聯手而來，欲置青元子於死地。',
      drops: [DROP.salve],
    }),
    npc(T, 'sanquan-daoren', {
      name: '三全道人', title: '大乘散修・三全真解', level: 1780, flags: ['boss', 'spar'],
      desc: '三全道人道袍飄舉，三縷靈光環身。他膽小精明，見黃元子與不滅天尊伏誅便會倉皇遁走。',
      drops: [DROP.salve],
    }),
    npc(T, 'lingyuan-huashen', {
      name: '凌源聖祖化身', title: '魔界聖祖跨界化身', level: 1780, aliases: ['凌源化身', '凌源圣祖化身', 'lingyuan-huashen'],
      flags: ['boss', 'spar', 'main'],
      desc: '天淵城外域魔氣驟凝，凌源聖祖化身跨界而降，一掌截斷去路；其化身雖只承本體一成神通，仍是合體後期也不敢輕攖的魔威。',
      asks: { '凌源|魔界聖祖': '魔界聖祖化身跨界截殺，只為試探靈界底蘊；正面重創他便會知難而退。' },
      drops: [DROP.salve],
    }),
    npc(T, 'bingpo-xianzi', {
      name: '冰魄仙子（大乘）', title: '小極宮遺脈・大乘冰魄', level: 1820, gender: 'female', aliases: ['冰魄仙子', '冰魄仙子（大乘）', '冰魄', 'bingpo-xianzi'],
      flags: ['guide', 'spar'],
      desc: '冰魄仙子立在冰鳳雪峰之巔，一襲素白羽衣映著乾藍冰焰。她得奇遇進階大乘期，與虛天鼎本源共鳴，仍非小極宮掌門。',
      asks: { '乾藍冰焰|虛天鼎': '乾藍冰焰與虛天鼎本源同源；你我若能共鳴，《顛鳳培元功》反哺可再增四成。', '天鼎冰魄域|小極宮': '小極宮舊脈已散，我以大乘冰魄開創天鼎冰魄域，凍結敵方一回合。' },
      drops: [DROP.salve],
    }),
  ]),
  [FE]: Object.freeze([
    npc(FE, 'mengluo-shuyao', {
      name: '夢羅靈樹', title: '木棉城外林・夢羅禁制', level: 1700, flags: ['boss', 'spar'],
      desc: '木棉城外林古木參天，夢羅靈樹於林間垂下萬千光絲，布下夢羅禁制；欲入木棉聖樹核心，須先破此禁。',
      asks: { '木棉城|夢羅禁制': '木棉城外林由夢羅靈樹看護，破禁方能潛入聖樹核心而不驚動木族。' },
      drops: [DROP.salve],
    }),
    npc(FE, 'muzu-zuzhu', {
      name: '木族族主', title: '木棉城・木族族主', level: 1780, flags: ['boss', 'spar', 'main'],
      desc: '木棉聖樹核心下，木族族主盤坐於聖樹根脈之上，木靈之氣如潮起落。聖樹核心藏著保命神珠木生珠，為木族鎮族之寶。',
      asks: { '木生珠|木棉城': '木生珠乃我族聖物，煉化後可觸發一次不滅之體免死再生；你欲取，先過聖樹一關。', '吞天聖祖|木族': '魔族大軍與吞天聖祖虎視眈眈，木棉城恐怕在劫難逃。' },
      drops: [DROP.musheng],
    }),
    npc(FE, 'muzu-sanzu', {
      name: '木族三祖', title: '木棉聖樹・三祖守衛', level: 1750, flags: ['boss', 'spar'],
      desc: '木族三祖以古木為軀，並立於聖樹核心之前，三道木靈神通合成一氣，護衛聖樹不遺餘力。',
      drops: [DROP.yaodan],
    }),
    npc(FE, 'tuntian-shizu', {
      name: '吞天聖祖', title: '魔族大軍・吞天聖祖', level: 1920, flags: ['boss', 'spar', 'main'],
      desc: '魔族大軍壓境，吞天聖祖一掌吞去半邊天光；木族聖樹被毀、木族大長老血戰隕落，靈界魔劫由此全面升級。',
      asks: { '吞天|魔劫|木族': '木族聖樹一倒，靈界再無南疆屏障；魔劫自此地全面升級。' },
      drops: [DROP.salve],
    }),
  ]),
  [MJ]: Object.freeze([
    npc(MJ, 'yanzunzhe', {
      name: '煙尊者', title: '倚天城・魔道尊者', level: 1500, flags: ['boss', 'spar'],
      desc: '倚天城彩光塔下，煙尊者魔煙繚繞，狂言要血洗靈界修士；他尚未及逞威，已被你一擊震懾。',
      drops: [DROP.salve],
    }),
    npc(MJ, 'yinsha', {
      name: '陰剎', title: '魔界陰陽二剎・陰', level: 1620, flags: ['boss', 'spar'],
      desc: '陰剎魔光灰冷，身影似痛似幻；他與陽剎一體兩面，合圍之下令人神識錯亂。',
      drops: [DROP.salve],
    }),
    npc(MJ, 'yangsha', {
      name: '陽剎', title: '魔界陰陽二剎・陽', level: 1640, flags: ['boss', 'spar'],
      desc: '陽剎魔焰赤亮，舉手投足皆是焚天之勢；血光聖祖三縷分神便借其體降臨追殺。',
      drops: [DROP.zhenmo],
    }),
    npc(MJ, 'xueguang-fenshen', {
      name: '血光聖祖分神', title: '血光聖祖・三縷分神', level: 1700, aliases: ['血光分身', '血光分神', 'xueguang-fenshen'],
      flags: ['boss', 'spar', 'main'],
      desc: '血光聖祖三縷分神借陽剎之體降臨，血色法力漫過彩光塔。問計車騎恭佈陣智退分身，可順勢奪得重寶紫言鼎。',
      asks: { '血光|車騎恭': '車騎恭被鎮魔鎖所封，卻是你破局之計；佈陣退我分身，紫言鼎便歸你。' },
      drops: [DROP.ziyan],
    }),
    npc(MJ, 'heiyu-shangren', {
      name: '黑雨上人', title: '黃泉地火・散修', level: 1570, flags: ['boss', 'spar'],
      desc: '黃泉地火之地赤焰橫流，黑雨上人披著一襲雨霧法袍，正欲捕捉天地異靈黃粱石靈。',
      asks: { '黃粱石靈|黃泉地火': '黃粱石靈乃天地異靈，藏於黃泉地火之間；我正欲收之。', '混沌二氣|鎮魔鎖': '鎮魔鎖內蘊混沌二氣，於黃泉地火之地抽取最易。' },
      drops: [DROP.salve],
    }),
    npc(MJ, 'huangliang-shiling', {
      name: '黃粱石靈', title: '天地異靈・黃粱石靈', level: 1600, aliases: ['黃粱石靈', '黄粱石灵', 'huangliang-shiling'],
      flags: ['boss', 'spar'],
      desc: '黃粱石靈自地火中浮起，石軀流轉著土黃靈光，天生能聚斂混沌靈氣。',
      drops: [DROP.huntun],
    }),
    npc(MJ, 'yuansha-huashen', {
      name: '元剎化身', title: '魔界元剎・化身降臨', level: 1850, aliases: ['元剎', '元刹化身', 'yuansha-huashen'],
      flags: ['boss', 'spar', 'main'],
      desc: '元剎化身驟然降臨滅殺黑雨上人，並聯合血光分身雙路追殺；魔威比血光分身更甚一籌。',
      drops: [DROP.salve],
    }),
    npc(MJ, 'xiuluozhu-zuzhu', {
      name: '修羅蛛族主', title: '修羅蛛一族族主', level: 1850, aliases: ['修羅蛛族主', '修罗蛛族主', 'xiuluozhu-zuzhu'],
      flags: ['boss', 'spar', 'main'],
      desc: '修羅蛛聖巢蛛絲如城，修羅蛛族主盤踞網心，八目流轉空間寒光；少主櫻仙子可隨行歷練，族主則坐鎮巢中。',
      asks: { '修羅蛛|櫻仙子': '櫻仙子是我族少主，可隨你出外歷練；結盟之後，修羅蛛絲網為你所用。' },
      drops: [DROP.salve],
    }),
    npc(MJ, 'ying-xianzi', {
      name: '櫻仙子', title: '修羅蛛一族少主', level: 1460, gender: 'female', aliases: ['櫻仙子', '樱仙子', 'ying-xianzi'],
      flags: ['guide', 'spar'],
      desc: '櫻仙子身形剛自空間蛛絲中踏出，衣袂帶著淡淡毒香；她是修羅蛛少主，可隨行歷練，族主坐鎮巢中。',
      asks: { '修羅蛛絲網|結盟': '修羅蛛絲網可束縛降速三成並破甲，對魔獸蟲族更增一成八威力。' },
      drops: [DROP.salve],
    }),
    npc(MJ, 'lan-yao', {
      name: '藍藥', title: '空魚族族長之女', level: 1350, gender: 'female', aliases: ['藍藥', '蓝药', 'lan-yao'],
      flags: ['guide'],
      desc: '空魚靈淵水光瀲灩，藍藥自水面虛空一步跨出，正是空魚族族長之女；她可化水遁虛，亦能群療全隊。',
      asks: { '空魚族|空魚水遁癒': '空魚一族天生擅長空間水系遁法；空魚水遁癒可群療並令全隊閃避大增。' },
      drops: [DROP.salve],
    }),
    npc(MJ, 'kongyu-zuzhang', {
      name: '空魚族長', title: '空魚族・族長', level: 1520, flags: ['guide', 'leader'],
      desc: '空魚族長於空魚靈淵築起水幕結界，護住族中老幼；他感激你化解外敵之危，願讓女兒藍藥隨行。',
      asks: { '藍藥|空魚族': '小女藍藥可隨你出外歷練；空魚靈淵永遠為你敞開。' },
      drops: [DROP.salve],
    }),
    npc(MJ, 'biying', {
      name: '碧影尊者', title: '碧影之約・靈界萬族擂主', level: 1880, aliases: ['碧影', '碧影尊者', 'biying'],
      flags: ['boss', 'spar', 'main', 'leader'],
      desc: '碧影強者擂台上，碧影尊者周身清光如鏡，主持靈界萬族「強者之戰」擂台；奪得頭名者，可得流傳自仙界的元罡罩。',
      asks: { '元罡罩|擂台|強者之戰': '連克凶司王與佛骨王，擂台頭名便歸你；獎勵是仙界流傳的元罡罩。' },
      drops: [DROP.yuangang],
    }),
    npc(MJ, 'xiongsi-wang', {
      name: '凶司王', title: '碧影擂台・凶司王者', level: 1800, aliases: ['凶司王', 'xiongsi-wang'],
      flags: ['boss', 'spar'],
      desc: '凶司王身披凶煞重甲，每一擊都帶著破陣之勢，是碧影擂台最難纏的挑戰者之一。',
      drops: [DROP.salve],
    }),
    npc(MJ, 'fogu-wang', {
      name: '佛骨王', title: '碧影擂台・佛骨金身', level: 1820, aliases: ['佛骨王', 'fogu-wang'],
      flags: ['boss', 'spar'],
      desc: '佛骨王修成佛門金身，佛光之下卻藏著骨骸氣息；唯有正面破其金身，方能奪得擂台頭名。',
      drops: [DROP.yuangang],
    }),
  ]),
  [W]: Object.freeze([
    npc(W, 'yinyue', {
      name: '銀月', title: '天狼族・忘情訣傳人', level: 1640, gender: 'female', aliases: ['銀月', '银月', 'yinyue'],
      flags: ['guide', 'spar'],
      desc: '天狼古原月華如霜，銀月白衣銀髮立於草浪之上。人界器靈回歸靈界天狼族，修煉《忘情訣》後與你重逢，化解忘情心劫。',
      asks: { '忘情訣|忘情天狼斬': '《忘情訣》斬的是心劫，不是情義；忘情天狼斬無視防禦，直傷神魂。', '天狼族|重逢': '我回天狼族修成忘情訣，如今心劫已解，可正式隨你出戰。' },
      drops: [DROP.salve],
    }),
  ]),
});

// 新增房間（12 房）與 v2.2 座標／連線
const roomSpec = (id, name, flagsCsv, spawns, desc, coords, details) => ({
  id, name, flags: [...new Set(['spirit_rich', ...flagsCsv.split(',').filter(Boolean)])],
  spawns: spawns.map((k) => ({ npc: k, max: 1 })), desc, coords, details,
});

export const ABYSS_ROOMS = Object.freeze({
  [T]: Object.freeze([
    roomSpec('diyuan-qingmu-hall', '地淵三層・青木妖殿', 'outdoor,boss-room', ['qingmu-yaowang'],
      '地淵第三層青木妖殿，通天靈木枝垂如幕，木靈之氣濃得化不開；青木妖王木青盤坐殿心，靈木化形的威壓瀰漫整座妖殿。', [-1, 1, -4],
      { '地勢': '沿地淵逐層而下，青木妖殿位於地淵三層，再往下便是陰靈石殿。', '傳聞': '木青最早察覺辟邪神雷，考驗過後傳《祭雷術》上半部並贈五色孔雀真血。' }),
    roomSpec('diyuan-yinling-hall', '地淵四層・陰靈石殿', 'outdoor,boss-room', ['liuzu-yaowang'],
      '地淵第四層陰靈石殿，陰靈晶柱林立、幽光流轉；六足妖王盤踞晶柱之上，六目映出深淵底層的秘密。', [-1, 1, -5],
      { '地勢': '陰靈石殿位於地淵四層，晶柱之間藏著蜉蝣族上古禁制。', '傳聞': '六足真實身分為蜉蝣族修士，掌控冥河神乳方位。' }),
    roomSpec('diyuan-zixue-cavern', '地淵五層・紫血煉傀窟', 'outdoor,boss-room', ['dixue-laoguai'],
      '地淵第五層紫血煉傀窟，洞壁刻滿血煞符陣，傀儡殘骸與煉材堆積如山；地血老怪的主魂藏於紫血傀儡之中，邀你共煉高階傀儡戰甲。', [-1, 1, -6],
      { '地勢': '紫血煉傀窟位於地淵五層，地火自岩縫透出，最宜煉製傀儡。', '傳聞': '地血老怪傳紫血傀儡秘術與符陣之道，解鎖紫血傀儡與魔晶傀儡陣圖紙。' }),
    roomSpec('diyuan-yinjia-pool', '地淵六層・陰甲玄鬼潭', 'outdoor,water,boss-room', ['lan-guipo', 'yuanyao', 'yanli'],
      '地淵第六層陰甲玄鬼潭，黑霧鎖潭、陰氣刺骨，潭底潛伏八千陰甲玄鬼；藍鬼婆將元瑤與妍麗困於潭畔，欲煉作爐鼎。', [-1, 1, -7],
      { '地勢': '陰甲玄鬼潭是地淵最深一層，潭水冰冷如刀，陰煞之氣抽人法力。', '傳聞': '斬藍鬼婆救雙嬌，元瑤正式歸隊；此處陰煞之地對鬼道修士反成助力。' }),
    roomSpec('minghe-qingyuan-dais', '冥河青元渡劫台', 'outdoor,water,boss-room', ['qingyuan-zi', 'huangyuan-zi', 'bumie-tianzun', 'sanquan-daoren'],
      '冥河之畔的青元渡劫台，青元子白衣負劍引動大乘天劫，雷雲壓得冥河倒捲；黃元子、不滅天尊與三全道人趁劫而來。', [2, 1, -3],
      { '地勢': '渡劫台設於冥河陰島東側，雷光落下時整片河面如晝。', '傳聞': '助青元子斬黃元子與不滅天尊，三全道人必倉皇遁走。' }),
  ]),
  [FE]: Object.freeze([
    roomSpec('mumian-forest', '木棉城外林', 'outdoor', ['mengluo-shuyao'],
      '木族聖地木棉城外林，古木參天、光絲萬千，夢羅靈樹於林間垂下夢羅禁制；欲入聖樹核心，須先破此禁。', [9, -4],
      { '地勢': '外林位於木棉城西側，是潛入木族聖地的必經之路。', '傳聞': '避開夢羅靈樹禁制，方能潛入木棉聖樹核心而不驚動木族。' }),
    roomSpec('mumian-tree-core', '木棉聖樹核心', 'outdoor,boss-room', ['muzu-zuzhu', 'muzu-sanzu', 'tuntian-shizu'],
      '木棉城木棉聖樹核心，巨樹根脈盤成祭台，木靈之氣如潮；保命神珠木生珠藏於根脈深處，魔族大軍與吞天聖祖的陰影亦已逼近。', [9, -5],
      { '地勢': '聖樹核心位於木棉城外林之北，是木族最後屏障。', '傳聞': '吞天聖祖突襲、聖樹被毀、木族大長老血戰隕落，靈界魔劫由此全面升級。' }),
  ]),
  [MJ]: Object.freeze([
    roomSpec('yitian-caiguang-tower', '倚天城彩光塔', 'outdoor,boss-room', ['yanzunzhe', 'yinsha', 'yangsha', 'xueguang-fenshen'],
      '倚天城戰場的彩光塔下，魔雲蔽日、血光乍現；煙尊者耀武揚威，陰陽二剎合圍而來，血光聖祖三縷分神更借陽剎之體降臨。', [-1, -22],
      { '地勢': '彩光塔位於魔界邊境與風元接壤處，為倚天城最後據點。', '傳聞': '斬陰剎、破彩光塔突圍，再問計車騎恭佈陣智退血光分神，可奪紫言鼎。' }),
    roomSpec('huangquan-earthfire', '黃泉地火之地', 'outdoor,boss-room', ['heiyu-shangren', 'huangliang-shiling', 'yuansha-huashen'],
      '黃泉地火之地赤焰沖天、地火如河，黑雨上人正於此捕捉天地異靈黃粱石靈；鎮魔鎖內的混沌二氣在此最易抽取，元剎化身卻驟然降臨。', [-1, -21],
      { '地勢': '地火之地緊鄰彩光塔南側，火脈貫通地底。', '傳聞': '抽混沌二氣、遭元剎化身與血光分身雙路追殺，須以雙重雷陣遁走。' }),
    roomSpec('xiuluo-spider-nest', '修羅蛛聖巢', 'outdoor,boss-room', ['xiuluozhu-zuzhu', 'ying-xianzi'],
      '修羅蛛聖巢蛛絲如城、空間折疊，巢心懸著巨大的空間蛛網；修羅蛛族主盤踞網心，少主櫻仙子可隨行歷練。', [-2, -22],
      { '地勢': '聖巢藏於魔界邊境西側裂縫，蛛絲之間自成一方小空間。', '傳聞': '與修羅蛛結盟，櫻仙子以修羅蛛絲網束縛降速、持續破甲。' }),
    roomSpec('kongyu-abyss', '空魚靈淵', 'outdoor,water', ['lan-yao', 'kongyu-zuzhang'],
      '空魚靈淵水光瀲灩、虛空如鏡，空魚一族於此棲居；族長之女藍藥可化水遁虛，能群療全隊、增益閃避。', [-2, -23],
      { '地勢': '靈淵位於修羅蛛聖巢之北，水面如鏡卻深不可測。', '傳聞': '助空魚族化解外敵危機，藍藥便隨行出戰。' }),
    roomSpec('biying-arena', '碧影強者擂台', 'safe,outdoor,boss-room', ['biying', 'xiongsi-wang', 'fogu-wang'],
      '碧影強者擂台懸於虛空，清光如鏡照見萬族強者身影；碧影主持靈界萬族「強者之戰」，凶司王與佛骨王守在最末兩關。', [-3, -22],
      { '地勢': '擂台位於修羅蛛聖巢西側虛空，四周設有萬族護陣。', '傳聞': '連克凶司王與佛骨王奪得頭名，獎勵為仙界流傳的元罡罩。' }),
  ]),
});

export const ABYSS_EDGES = Object.freeze({
  [T]: [
    ['diyuan-lair', 'diyuan-qingmu-hall'],
    ['diyuan-qingmu-hall', 'diyuan-yinling-hall'],
    ['diyuan-yinling-hall', 'diyuan-zixue-cavern'],
    ['diyuan-zixue-cavern', 'diyuan-yinjia-pool'],
    ['minghe-island', 'minghe-qingyuan-dais'],
  ],
  [FE]: [
    ['muzu-tree-hall', 'mumian-forest'],
    ['mumian-forest', 'mumian-tree-core'],
  ],
  [MJ]: [
    ['allied-supply-camp', 'yitian-caiguang-tower'],
    ['yitian-caiguang-tower', 'huangquan-earthfire'],
    ['yitian-caiguang-tower', 'xiuluo-spider-nest'],
    ['xiuluo-spider-nest', 'kongyu-abyss'],
    ['xiuluo-spider-nest', 'biying-arena'],
  ],
});

const EXTRA_SPAWNS = [
  [T, 'ice-phoenix-peak', 'lingyuan-huashen'],
  [W, 'bahuang-tianlang-steppe', 'yinyue'],
];

function buildRoom(zoneId, spec) {
  const zone = spec._zone;
  return {
    id: spec.id, name: spec.name, zone: zoneId, block: zone?.block, region: zone?.name,
    desc: spec.desc, flags: [...spec.flags], aura: 'spirit_rich', exits: {}, spawns: spec.spawns,
    details: spec.details, levelBand: zone?.levels,
  };
}

export function augmentLingjieAbyss(byId) {
  const counts = { rooms: 0, npcs: 0, items: 0 };
  const zones = new Set([...Object.keys(ABYSS_ITEMS), ...Object.keys(ABYSS_NPCS), ...Object.keys(ABYSS_ROOMS)]);
  for (const zoneId of zones) {
    const zone = byId.get(zoneId);
    if (!zone) continue;
    for (const [key, def] of Object.entries(ABYSS_ITEMS[zoneId] || {})) {
      if (!zone.items[key]) { zone.items[key] = { ...def, kind: 'item', zone: zoneId }; counts.items++; }
    }
    for (const [fullId, def] of ABYSS_NPCS[zoneId] || []) {
      const key = fullId.split('/')[1];
      if (!zone.npcs[key]) { zone.npcs[key] = def; counts.npcs++; }
    }
  }
  for (const [zoneId, specs] of Object.entries(ABYSS_ROOMS)) {
    const zone = byId.get(zoneId);
    if (!zone) continue;
    const layout = LINGJIE_GEOGRAPHY[zoneId];
    if (!layout) throw new Error(`lingjie-abyss: missing geography ${zoneId}`);
    for (const spec of specs) {
      if (!zone.rooms[spec.id]) {
        spec._zone = zone;
        zone.rooms[spec.id] = buildRoom(zoneId, spec);
        delete spec._zone;
        counts.rooms++;
      }
      layout.coords[spec.id] = spec.coords;
    }
    for (const edge of ABYSS_EDGES[zoneId] || []) layout.edges.push(edge);
  }
  for (const [zoneId, roomId, key] of EXTRA_SPAWNS) {
    const zone = byId.get(zoneId);
    const room = zone?.rooms?.[roomId];
    if (!room || !zone.npcs[key]) continue;
    const full = `${zoneId}/${key}`;
    if (!room.spawns.some((s) => s.npc === key || s.npc === full)) room.spawns.push({ npc: key, max: 1 });
  }
  return counts;
}

export const ABYSS_ROOM_IDS = Object.freeze(
  Object.entries(ABYSS_ROOMS).flatMap(([zone, specs]) => specs.map((s) => `${zone}/${s.id}`)),
);
export const ABYSS_NPC_IDS = Object.freeze(
  Object.entries(ABYSS_NPCS).flatMap(([, list]) => list.map(([id]) => id)),
);
export const ABYSS_ITEM_IDS = Object.freeze(
  Object.entries(ABYSS_ITEMS).flatMap(([zone, map]) => Object.keys(map).map((k) => `${zone}/${k}`)),
);

// 地淵四大妖王（規格：層數／駐地／等級）
export const ABYSS_FOUR_KINGS = Object.freeze([
  { id: 'qingmu-yaowang', name: '青木妖王', alias: '木青', title: '青木妖王', room: 'w-lingjie-diyuan/diyuan-qingmu-hall', floor: '地淵三層', level: 1520, legacy: '《祭雷術》上半部＋五色孔雀真血' },
  { id: 'liuzu-yaowang', name: '陰靈石王', alias: '六足', title: '陰靈石王（蜉蝣族）', room: 'w-lingjie-diyuan/diyuan-yinling-hall', floor: '地淵四層', level: 1660, legacy: '冥河神乳方位＋破蜉蝣族上古禁制' },
  { id: 'dixue-laoguai', name: '地血老怪', title: '紫血煉傀祖師', room: 'w-lingjie-diyuan/diyuan-zixue-cavern', floor: '地淵五層', level: 1590, legacy: '紫血傀儡秘術＋魔晶傀儡陣圖紙' },
  { id: 'lan-guipo', name: '藍鬼婆', title: '陰甲玄鬼潭主', room: 'w-lingjie-diyuan/diyuan-yinjia-pool', floor: '地淵六層', level: 1610, legacy: '斬鬼婆救元瑤與妍麗' },
]);

// 四大史詩主線
export const ABYSS_STORIES = Object.freeze([
  {
    id: 'zhenmo', name: '鎮魔鎖・車騎恭・倚天之戰', levels: 'L1380–L1650',
    steps: ['得鎮魔鎖・識車騎恭', '倚天之戰・破彩光塔', '黃泉地火・混沌二氣', '雙重雷陣遁逃・豹麟獸化形'],
    objectives: [
      { room: '倚天城彩光塔（w-lingjie-mojie/yitian-caiguang-tower）', npc: '陽剎', action: '擊殺陽剎奪取鎮魔鎖並問計車騎恭' },
      { room: '倚天城彩光塔（w-lingjie-mojie/yitian-caiguang-tower）', npc: '血光聖祖分神', action: '斬陰剎、擊退血光聖祖分神奪紫言鼎' },
      { room: '黃泉地火之地（w-lingjie-mojie/huangquan-earthfire）', npc: '黃粱石靈', action: '擊敗黃粱石靈抽取混沌二氣（lingjie abyss huntun）' },
      { room: '黃泉地火之地（w-lingjie-mojie/huangquan-earthfire）', npc: '元剎化身', action: '突圍雙路追殺並喚醒豹麟獸化形' },
    ],
  },
  {
    id: 'tianyuan', name: '重返天淵・冰鳳元陰與青鸞真血', levels: 'L1580–L1740',
    steps: ['滅青龍上人', '冰鳳元陰・青鸞真血', '正面重創凌源聖祖化身'],
    objectives: [
      { room: '冥河神乳潭（w-lingjie-tianyuan/minghe-qingyuan-dais）', npc: '冥河青龍', action: '擊敗青龍上人／冥河青龍取得冥河神乳' },
      { room: '冰鳳雪峰（w-lingjie-tianling/ice-phoenix-peak）', npc: '冰魄仙子（大乘）', action: 'L1580+ 執行 lingjie abyss qingluan 得冰鳳元陰與青鸞真血' },
      { room: '冰鳳雪峰（w-lingjie-tianling/ice-phoenix-peak）', npc: '凌源聖祖化身', action: '正面重創凌源聖祖化身' },
    ],
  },
  {
    id: 'minghe', name: '冥河青元子渡劫・木族木棉城', levels: 'L1688–L1860',
    steps: ['助青元子斬黃元子與不滅天尊', '奪保命神珠木生珠', '木族覆滅・吞天聖祖突襲'],
    objectives: [
      { room: '冥河青元渡劫台（w-lingjie-tianyuan/minghe-qingyuan-dais）', npc: '黃元子／不滅天尊', action: '助青元子斬殺黃元子與不滅天尊' },
      { room: '木棉聖樹核心（w-lingjie-fengyuan-clans/mumian-tree-core）', npc: '木族族主', action: '擊敗木族族主奪取木生珠並執行 lingjie abyss musheng' },
      { room: '木棉聖樹核心（w-lingjie-fengyuan-clans/mumian-tree-core）', npc: '吞天聖祖', action: '迎戰突襲的吞天聖祖' },
    ],
  },
  {
    id: 'biying', name: '碧影之約・強者之戰與元罡罩', levels: 'L1760–L1920',
    steps: ['斬凶司王', '敗佛骨王破其金身', '奪仙界防禦秘術元罡罩'],
    objectives: [
      { room: '碧影強者擂台（w-lingjie-mojie/biying-arena）', npc: '凶司王', action: '於強者擂台擊敗凶司王' },
      { room: '碧影強者擂台（w-lingjie-mojie/biying-arena）', npc: '佛骨王', action: '於強者擂台擊破佛骨王金身' },
      { room: '碧影強者擂台（w-lingjie-mojie/biying-arena）', npc: '碧影尊者', action: '奪取元罡罩並執行 lingjie abyss yuangang 開啟護罡' },
    ],
  },
]);

// 靈界雙修池（6 位，全非掌門）；紫靈／元瑤沿用 RENJIE_WOMEN 同名 id，partner daemon 依等級與所在地選用。
export const LINGJIE_WOMEN = Object.freeze([
  { id: 'yinyue', name: '銀月', title: '天狼族・忘情訣傳人', level: 1640, mul: 1.35, room: 'w-lingjie-wilds/bahuang-tianlang-steppe', style: '忘情訣', styleKey: 'wangqing', special: true, body: '天狼血脈', skill: '忘情天狼斬', skillTree: ['忘情天狼斬', '忘情心劫解'], passive: '破幻與抗魅惑 +35%，秘境探索觸發隱藏提示', dualBonus: '無視防禦神魂劍氣；與《顛鳳》共鳴反哺 ×1.35', lingjie: true },
  { id: 'bingpo-xianzi', name: '冰魄仙子', title: '小極宮遺脈・大乘冰魄', level: 1820, mul: 1.40, room: 'w-lingjie-tianyuan/ice-phoenix-peak', style: '大乘冰魄', styleKey: 'dacheng', special: true, body: '乾藍冰魄', skill: '天鼎冰魄域', skillTree: ['天鼎冰魄域', '乾藍冰焰'], passive: '寒焰類招式（五色寒焰／太陰真火）威力 +25%', dualBonus: '大乘級極寒領域凍結敵方 1 回合；與顛鳳及乾藍／五色寒焰共鳴 ×1.40', lingjie: true },
  { id: 'ziling', name: '紫靈（汪凝）', title: '魔道・天魔功法傳人', level: 1670, mul: 1.30, room: 'w-lingjie-mojie/baohua-palace', style: '魔道', styleKey: 'modao', special: true, body: '天魔魅體', skill: '天魔極魅印', skillTree: ['天魔極魅印', '魔元共鳴'], passive: '魔界／坊市交易折扣 -20%，戰利品掉落 +18%', dualBonus: '魔道爆發＋群體降防 25%；魔元與《顛鳳》共鳴反哺 ×1.30', lingjie: true },
  { id: 'yuanyao', name: '元瑤', title: '地淵脫困・鬼道女修', level: 1540, mul: 1.25, room: 'w-lingjie-diyuan/diyuan-yinjia-pool', style: '鬼道', styleKey: 'guidao', special: true, body: '鬼道靈體', skill: '幽冥玄鬼陣', skillTree: ['幽冥玄鬼陣', '幽冥還魂術'], passive: '冥河／地淵等陰煞地圖免疫抽藍並額外回藍 +15%', dualBonus: '駕馭鬼道陰靈高傷＋復活／大額回血；鬼道抗性 +30%', lingjie: true },
  { id: 'ying-xianzi', name: '櫻仙子', title: '修羅蛛一族少主', level: 1460, mul: 1.20, room: 'w-lingjie-xuetian/xiuluo-spider-nest', style: '修羅蛛', styleKey: 'xiuluo', special: true, body: '修羅蛛血脈', skill: '修羅蛛絲網', skillTree: ['修羅蛛絲網', '空間毒網'], passive: '對魔獸／蟲族傷害 +18%，採集毒系與空間奇材 +20%', dualBonus: '空間毒網束縛降速 30%＋持續破甲', lingjie: true },
  { id: 'lan-yao', name: '藍藥', title: '空魚族族長之女', level: 1350, mul: 1.15, room: 'w-lingjie-lingzu/kongyu-abyss', style: '空魚族', styleKey: 'kongyu', special: false, body: '空魚水靈', skill: '空魚水遁癒', skillTree: ['空魚水遁癒', '虛空水遁'], passive: '跨海域／空間傳送消耗減半，水系抗性 +25%', dualBonus: '空間水系群療＋全隊閃避 +15%', lingjie: true },
]);
export const LINGJIE_WOMAN_BY_ID = Object.freeze(Object.fromEntries(LINGJIE_WOMEN.map((w) => [w.id, w])));
export const LINGJIE_STYLE_LABELS = Object.freeze({ wangqing: '忘情劍道', dacheng: '大乘冰魄', modao: '魔道', guidao: '鬼道', xiuluo: '修羅蛛', kongyu: '空魚族', baohua: '玄天靈域' });

export default ABYSS_ROOMS;
