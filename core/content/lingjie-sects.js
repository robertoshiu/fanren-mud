// 《凡人修仙傳・靈界篇》12 大拜師勢力、45 名原著小人物模擬玩家與仙界 9 大勢力預留。
// 本檔只放資料；installLingjie 時才把 12 派與 12 門靈界內功加入執行中的世界，
// 因此舊人界／萬界內容與 222 位舊模擬玩家的既有合約完全不動。

export const LINGJIE_ZONE_IDS = Object.freeze([
  'w-lingjie-mortal', 'w-lingjie-tianyuan', 'w-lingjie-wilds', 'w-lingjie-mojie',
]);

export const LINGJIE_BLOCKS = Object.freeze([
  {
    id: 'block0', index: 0, zone: 'w-lingjie-mortal', name: '靈界人族下轄外城', levels: 'L1–L986',
    aura: 'spirit_rich', desc: '人族邊陲小鎮起點；靈界本土凡人由此從零修仙，至化神初期匯流飛昇台。',
  },
  {
    id: 'block1', index: 1, zone: 'w-lingjie-tianyuan', name: '天淵城與雷鳴大陸', levels: 'L987–L1368',
    aura: 'spirit_rich', desc: '飛昇台落地、天淵城外城坊市／青冥衛／百造閣、地淵妖巢，再遠赴雷鳴大陸洗靈池與廣寒界殘門。',
  },
  {
    id: 'block2', index: 2, zone: 'w-lingjie-wilds', name: '蠻荒界域與神獸古巢', levels: 'L1369–L1820',
    aura: 'spirit_rich', desc: '蠻荒八族、八荒山真靈王殿、真靈血池、雷鵬古巢、上古真靈禁地與跨族集結營。',
  },
  {
    id: 'block3', index: 3, zone: 'w-lingjie-mojie', name: '魔劫聖域與風元大乘終局', levels: 'L1688–L2026',
    aura: 'spirit_rich', desc: '魔劫前線、魔界聖域與三大始祖、青元宮、靈皇聖殿、風元血祭祭壇、飛昇仙界接引台。',
  },
]);

export const LINGJIE_WORLD_NAME = '凡人修仙傳・靈界篇';
// 靈界篇同一世界可同時拜入的師門名額（一區多門、最多四門並修；與 realms.sectLimit 同步）。
export const LINGJIE_SECT_SLOTS = 4;
export const LINGJIE_MAX_SECTS = LINGJIE_SECT_SLOTS;
export const LINGJIE_WORLD = Object.freeze({
  key: 'lingjie', name: LINGJIE_WORLD_NAME, levels: '1–2026', homage: '凡人修仙傳・靈界篇',
  entry: 'w-lingjie-mortal/border-town', plane: 'lingjie',
});

// 每門新勢力一門靈界內功（12 門）；install 時併入 skills。
const FORCE_SPECS = [
  ['lj-qingming-force', '青冥巡天訣', 'lj-qingmingwei', 16, '青冥衛巡守天淵城、以雷風靈氣淬鍊神識的入門內功。'],
  ['lj-qingyuan-force', '大乘青元經', 'lj-qingyuan', 24, '青元宮直傳的浩然青元心法，溫養七十二口本命飛劍。'],
  ['lj-tianlei-force', '九霄天雷典', 'lj-tianlei', 23, '雷鳴天雷宗引九霄雷霆入體，雷靈根炮台的根本內功。'],
  ['lj-qianji-force', '百造千機訣', 'lj-baizao', 15, '百造山千機閣以神識御器、溫養傀儡的匠道內功。'],
  ['lj-zhenling-force', '八荒真靈契', 'lj-zhenling', 22, '八荒山真靈王盟與真靈訂契、融合真血的傳承心法。'],
  ['lj-tianpeng-force', '扶搖風雷經', 'lj-tianpeng', 20, '天鵬聖族效鯤鵬摶風、御風雷極速的內功。'],
  ['lj-juyuan-force', '慶猿山嶽戰體訣', 'lj-juyuan', 18, '巨猿慶猿聖族以肉身體魄承載天地之力的戰體功法。'],
  ['lj-niepan-force', '梵聖涅槃經', 'lj-niepan', 26, '涅槃聖祖宮根本魔典，補全梵聖真魔功三頭六臂涅槃三變。'],
  ['lj-baohua-force', '玄天寶花仙藤訣', 'lj-baohua', 21, '寶花聖域以玄天仙藤生機馭靈植、催熟毒傷的木系內功。'],
  ['lj-yuanyan-force', '元魘三首魔典', 'lj-yuanyan', 22, '元魘魔宮暗靈根魔器流心法，三首魔蛟之力與魔器共鳴。'],
  ['lj-linghuang-force', '靈皇五行元磁經', 'lj-linghuang', 23, '靈皇聖殿五行元磁正宗，靈族高真元法術炮台根基。'],
  ['lj-shenshi-force', '幻月天外神識訣', 'lj-shenshi', 25, '天外神識秘宗專修神識海、幻術破防與雙神識寄宿增幅。'],
];

export const LINGJIE_SECT_FORCES = Object.fromEntries(FORCE_SPECS.map(([id, name, family, breakthrough, desc]) => [id, {
  name, type: 'special', cats: ['force'], family, breakthrough, dazuo: 1.35, desc,
}]));

// 12 大拜師勢力；員額：前 10 派 4 名＋靈皇聖殿 3 名＋天外神識秘宗 2 名 = 45 名。
const SECT_SPECS = [
  {
    id: 'lj-qingmingwei', name: '天淵城・青冥衛', block: 'block1', force: 'lj-qingming-force',
    home: 'w-lingjie-tianyuan/qingming-hall', cat: 'sword', master: 'jin-qing',
    roots: ['雷', '風', '不限'], style: '巡邏戰技、《驚蟄十二變》入門',
    feature: '青冥衛巡守天淵城，長於實戰歷練與真靈法相入門；完成地淵巡查可獲青冥衛資源。',
    ranks: ['青冥衛預備役', '青冥衛巡丁', '青冥衛什長', '青冥衛隊長', '青冥衛統領', '青冥衛大統領'],
    arts: ['qingyuan-jianjue', 'yuanci-shenguang', 'dageng-jianzhen'],
    sims: [['柳水兒', 'f'], ['石昆', 'm'], ['白果兒', 'f'], ['雷蘭', 'f']],
    simLevels: [1000, 1320], manual: 'w-fanren-human/qingyuan-jianjue-manual', weapon: 'common/steel-sword',
  },
  {
    id: 'lj-qingyuan', name: '青元宮', block: 'block3', force: 'lj-qingyuan-force',
    home: 'w-lingjie-mojie/qingyuan-palace', cat: 'sword', master: 'han-li-dacheng',
    roots: ['雷', '金', '不限'], style: '《辟邪神雷》＋72 口青竹蜂雲劍陣',
    feature: '大乘韓立坐鎮的人族青元宮，主修辟邪神雷與青竹蜂雲劍陣，人族靈界第一劍道正統。',
    ranks: ['青元宮記名弟子', '青元宮外門弟子', '青元宮內門弟子', '青元宮真傳弟子', '青元宮長老', '青元宮道主'],
    arts: ['qingyuan-jianjue', 'bixie-shenlei', 'dageng-jianzhen'],
    sims: [['海大少', 'm'], ['田飛兒', 'f'], ['石堅', 'm'], ['白璧', 'f']],
    simLevels: [1000, 1995], manual: 'w-fanren-human/bixie-shenlei-manual', weapon: 'common/steel-sword',
  },
  {
    id: 'lj-tianlei', name: '雷鳴・天雷宗', block: 'block1', force: 'lj-tianlei-force',
    home: 'w-lingjie-tianyuan/leiming-continent', cat: 'spells', master: 'leigang-zunzhe',
    roots: ['雷', '天'], style: '雷靈根極致炮台、洗靈池加成',
    feature: '雷鳴大陸第一雷修宗門，天雷正法炮台冠絕靈界；門人於洗靈池提純雷靈根另有加成。',
    ranks: ['天雷宗雷童', '天雷宗外門弟子', '天雷宗內門弟子', '天雷宗真傳弟子', '天雷宗雷使', '天雷宗宗主'],
    arts: ['bixie-shenlei', 'wuxing-wanfa'],
    sims: [['林銀屏', 'f'], ['金越禪師', 'm'], ['葉穎', 'f'], ['趙無歸', 'm']],
    simLevels: [987, 1500], manual: 'w-fanren-human/bixie-shenlei-manual', weapon: 'common/wand',
  },
  {
    id: 'lj-baizao', name: '百造山／千機閣', block: 'block1', force: 'lj-qianji-force',
    home: 'w-lingjie-tianyuan/baizao-pavilion', cat: 'spells', master: 'qianji-laozu',
    roots: ['金', '土', '不限'], style: '專精 3 槽傀儡與 6 格法寶溫養',
    feature: '百造山與千機閣合流，靈界傀儡、法寶、陣盤第一匠門；可溫養本命法寶與三槽化身傀儡。',
    ranks: ['百造山器童', '千機閣學徒', '百造山匠師', '千機閣大匠', '百造山長老', '千機閣閣主'],
    arts: ['dayan-jue', 'dageng-jianzhen', 'baimai-lianbao'],
    sims: [['千機子', 'm'], ['玄青子', 'm'], ['公孫杏', 'f'], ['魯百巧', 'm']],
    simLevels: [987, 1550], manual: 'w-fanren-human/dayan-jue-manual', weapon: 'common/wand',
  },
  {
    id: 'lj-zhenling', name: '八荒山・真靈王盟', block: 'block2', force: 'lj-zhenling-force',
    home: 'w-lingjie-wilds/bahuang-zhenling-palace', cat: 'spells', master: 'baize',
    roots: ['不限', '五行均衡'], style: '專精《驚蟄十二變》十二神獸切換',
    feature: '八荒山八大真靈王共盟，掌《蠻荒法典》與驚蟄十二變真血試煉；最適合鑽研真靈法相者。',
    ranks: ['真靈盟記名', '真靈盟試煉者', '真靈盟傳承者', '真靈盟護法', '真靈盟真君', '真靈盟令主'],
    arts: ['yuanci-shenguang', 'wuxing-wanfa', 'yuling-qushou'],
    sims: [['利奇馬', 'm'], ['小白', 'f'], ['柳自在', 'm'], ['車騎恭', 'm']],
    simLevels: [1369, 1920], manual: 'w-fanren-human/yuanci-shenguang-manual', weapon: 'common/wand',
  },
  {
    id: 'lj-tianpeng', name: '天鵬聖族', block: 'block2', force: 'lj-tianpeng-force',
    home: 'w-lingjie-wilds/bahuang-zhenling-palace', cat: 'sword', master: 'yuemiao',
    roots: ['風', '雷'], style: '風雷極速先手、超十級雷鵬血脈流',
    feature: '天鵬聖族承鯤鵬扶搖血脈與雷鵬風雷極速，先手、遁速與風雷爆發冠絕蠻荒。',
    ranks: ['天鵬羽民', '天鵬獵手', '天鵬風衛', '天鵬雷衛', '天鵬聖使', '天鵬聖王'],
    arts: ['qingyuan-jianjue', 'dageng-jianzhen', 'yuanci-shenguang'],
    sims: [['金悅', 'f'], ['白鳳', 'f'], ['魚店主', 'm'], ['青龍上人', 'm']],
    simLevels: [1369, 1920], manual: 'w-fanren-human/qingyuan-jianjue-manual', weapon: 'common/steel-sword',
  },
  {
    id: 'lj-juyuan', name: '巨猿／慶猿聖族', block: 'block2', force: 'lj-juyuan-force',
    home: 'w-lingjie-wilds/bahuang-foothills', cat: 'unarmed', master: 'shanyue-juyuan',
    roots: ['土', '體修', '不限'], style: '極致肉身近戰爆發、硬扛坦傷流',
    feature: '巨猿與慶猿聖族以山嶽巨猿為王，專修肉身法體，近戰爆發與坦傷能力為蠻荒之最。',
    ranks: ['慶猿戰士', '巨猿力士', '聖族勇士', '聖族戰將', '聖族大長老', '聖族戰王'],
    arts: ['taiyi-chunyang', 'huayi-shengong'],
    sims: [['袁罡', 'm'], ['蒙山', 'm'], ['石猛', 'm'], ['熊闊', 'm']],
    simLevels: [1369, 1900], manual: 'w-fanren-human/taiyi-chunyang-manual', weapon: 'common/knuckles',
  },
  {
    id: 'lj-niepan', name: '涅槃聖祖宮', block: 'block3', force: 'lj-niepan-force',
    home: 'w-lingjie-mojie/nirvana-palace', cat: 'spells', master: 'niepan-shizu',
    roots: ['暗', '火', '不限'], style: '《梵聖真魔功・涅槃三變》法體雙修',
    feature: '魔界三大始祖之首涅槃始祖的聖宮，傳《梵聖真魔功》，可補全三頭六臂・涅槃三變。',
    ranks: ['涅槃宮魔徒', '涅槃宮魔衛', '涅槃宮魔將', '涅槃宮魔君', '涅槃宮護法', '涅槃宮聖子'],
    arts: ['fansheng-zhenmo', 'liuji-zhenmo', 'wuzi-tongxinmo'],
    sims: [['黑鄂', 'm'], ['碧影', 'f'], ['赤煞', 'm'], ['玄冥子', 'm']],
    simLevels: [1688, 1970], manual: 'w-fanren-human/fansheng-zhenmo-manual', weapon: 'common/wand',
  },
  {
    id: 'lj-baohua', name: '寶花聖域', block: 'block3', force: 'lj-baohua-force',
    home: 'w-lingjie-mojie/baohua-palace', cat: 'spells', master: 'baohua-shizu',
    roots: ['木', '水'], style: '玄天仙藤木系控場、靈植催熟毒傷',
    feature: '寶花始祖以玄天仙藤開創的聖域，木系靈植控場、催熟與持續毒傷獨步魔界，抗馬良可結盟。',
    ranks: ['寶花靈植童', '寶花外域弟子', '寶花聖域弟子', '寶花護花使', '寶花聖長老', '寶花聖主'],
    arts: ['lingchong-peiyu', 'yuling-qushou'],
    sims: [['六足', 'm'], ['血光', 'm'], ['枯骨', 'm'], ['花影', 'f']],
    simLevels: [1688, 1940], manual: 'w-fanren-human/lingchong-peiyu-manual', weapon: 'common/wand',
  },
  {
    id: 'lj-yuanyan', name: '元魘魔宮', block: 'block3', force: 'lj-yuanyan-force',
    home: 'w-lingjie-mojie/yuanyan-domain', cat: 'spells', master: 'yuanyan-shizu',
    roots: ['暗', '水'], style: '暗靈根魔器流、強化出戰靈獸',
    feature: '元魘始祖以三首魔蛟與玄天黑匕鎮守魔宮，暗靈根魔器流與馭獸之術詭譎莫測。',
    ranks: ['元魘魔僕', '元魘魔兵', '元魘魔將', '元魘魔使', '元魘護法', '元魘魔君'],
    arts: ['wuzi-tongxinmo', 'liuji-zhenmo', 'xueling-dafa'],
    sims: [['毒龍尊者', 'm'], ['陰煞魔君', 'm'], ['黑瞳', 'm'], ['紫血', 'f']],
    simLevels: [1688, 1910], manual: 'w-fanren-human/wuzi-tongxinmo-manual', weapon: 'common/wand',
  },
  {
    id: 'lj-linghuang', name: '靈皇聖殿', block: 'block3', force: 'lj-linghuang-force',
    home: 'w-lingjie-mojie/linghuang-temple', cat: 'spells', master: 'linghuang',
    roots: ['五行均衡', '雷', '火'], style: '五行／元磁法術炮台、高真元連攜',
    feature: '靈界靈族正統聖殿，靈皇親授五行元磁法術，真元雄厚、法術炮台與法寶連攜威力驚人。',
    ranks: ['靈皇殿侍', '靈皇殿衛', '靈皇殿法師', '靈皇殿祭師', '靈皇殿長老', '靈皇殿大祭司'],
    arts: ['wuxing-wanfa', 'yuanci-shenguang'],
    sims: [['木青', 'm'], ['彩流罌', 'f'], ['金靈子', 'm']],
    simLevels: [1369, 2010], manual: 'w-fanren-human/wuxing-wanfa-manual', weapon: 'common/wand',
  },
  {
    id: 'lj-shenshi', name: '天外神識秘宗', block: 'block2', force: 'lj-shenshi-force',
    home: 'w-lingjie-wilds/cross-clan-camp', cat: 'spells', master: 'huanyue-laozu',
    roots: ['風', '暗', '天'], style: '幻術神識破防、雙神識海寄宿增幅',
    feature: '不顯於世的秘宗，專修神識海、幻術破防與寄宿增幅；只有兩名真傳行走靈界。',
    ranks: ['秘宗外門', '秘宗內門', '秘宗真傳', '秘宗護法', '秘宗長老', '秘宗宗主'],
    arts: ['yinlv-shenshi', 'yuanci-shenguang'],
    sims: [['心魔子', 'm'], ['幻月散人', 'm']],
    simLevels: [1688, 1960], manual: 'w-fanren-human/yinlv-shenshi-manual', weapon: 'common/wand',
  },
];

export const LINGJIE_SECTS = Object.freeze(SECT_SPECS.map((s) => Object.freeze({
  ...s, world: LINGJIE_WORLD_NAME, plane: 'lingjie', memberCount: s.sims.length,
})));

// FAMILIES 相容格式（installLingjie 才併入核心 realms.js 的 FAMILIES）。
export const LINGJIE_SECT_FAMILIES = Object.fromEntries(SECT_SPECS.map((s) => [s.id, {
  name: s.name, world: LINGJIE_WORLD_NAME, force: s.force, home: s.home,
  ranks: s.ranks, roots: s.roots, feature: s.feature, desc: `${s.name}：${s.feature}`,
  block: s.block, style: s.style, plane: 'lingjie', sect: true,
}]));

// 入門師父規格；world builder 會據此產生 NPC 原型。既有核心角色沿用同一位 NPC，不重名。
export const LINGJIE_SECT_MASTERS = Object.freeze(SECT_SPECS.map((s) => Object.freeze({
  family: s.id, sectName: s.name, npcName: ({
    'jin-qing': '金青', 'han-li-dacheng': '韓立', 'leigang-zunzhe': '雷罡尊者',
    'qianji-laozu': '千機老祖', baize: '白澤', yuemiao: '岳冕',
    'shanyue-juyuan': '山嶽巨猿', 'niepan-shizu': '涅槃始祖', 'baohua-shizu': '寶花始祖',
    'yuanyan-shizu': '元魘始祖', linghuang: '靈皇', 'huanyue-laozu': '幻月老祖',
  })[s.master],
  masterId: s.master, room: s.home, cat: s.cat, force: s.force, arts: [...s.arts],
  weapon: s.weapon, minLevel: 1,
})));

// 45 名模擬玩家（原著靈界／魔界／蠻荒支線小人物）與 12 個模擬玩家團體。
export const LINGJIE_SIM_SECTS = Object.freeze(SECT_SPECS.map((s) => Object.freeze({
  id: s.id, zone: 'w-lingjie-tianyuan', zones: [...LINGJIE_ZONE_IDS],
  levels: [...s.simLevels], name: s.name, force: s.force, cat: s.cat,
  weapon: s.weapon, wear: ['common/robe'],
  manual: s.manual,
  bonusDrops: [{ item: `w-lingjie-tianyuan/${s.id.replace(/^lj-/, '')}-token`, chance: 0.15 }],
  extra: { [s.cat]: s.arts[0], parry: s.arts[0], ...(s.arts[1] ? { spells: s.arts[1] } : {}) },
  members: s.sims.map(([name, g], i) => ({
    key: `m${i + 1}`, name, eng: `${s.id.replace(/^lj-/, '')}${i + 1}`,
    gender: g === 'f' ? 'female' : 'male',
  })),
})));

export const LINGJIE_SIM_MEMBERS = Object.freeze(LINGJIE_SIM_SECTS.flatMap((s) => s.members.map((m) => ({
  ...m, sect: s.id, sectName: s.name,
}))));
export const LINGJIE_SIM_PLAYER_COUNT = LINGJIE_SIM_MEMBERS.length;
export const LINGJIE_SIM_PLAYERS_COUNT = LINGJIE_SIM_PLAYER_COUNT;
export const LINGJIE_SIM_PLAYERS = LINGJIE_SIM_MEMBERS;

// 仙界篇 9 大勢力（每位預留 4 名 = 36 名模擬玩家；本版不安裝）。
export const IMMORTAL_SECT_SPECS = Object.freeze([
  { id: 'xian-tianting', name: '天庭', law: '時間法則', style: '時間法則・仙庭秩序', root: '時間', players: 4, reserved: true },
  { id: 'xian-lunhui', name: '輪迴殿', law: '輪迴法則', style: '輪迴法則・生死簿', root: '輪迴', players: 4, reserved: true },
  { id: 'xian-zhenyan', name: '真言門', law: '時間古宗・彌羅老祖', style: '時間真言・古宗傳承', root: '時間', players: 4, reserved: true },
  { id: 'xian-zhulong', name: '燭龍道', law: '北寒仙域真仙入門', style: '北寒仙域・真仙道統', root: '冰', players: 4, reserved: true },
  { id: 'xian-jiuyuan', name: '九元觀', law: '掌天瓶與玄天仙器', style: '掌天瓶・玄天仙器', root: '不限', players: 4, reserved: true },
  { id: 'xian-jinyuan', name: '金源仙宮', law: '金系仙劍', style: '金系仙劍・銳金破法', root: '金', players: 4, reserved: true },
  { id: 'xian-taisui', name: '太歲仙府', law: '防禦與仙傀', style: '仙府防禦・仙傀大軍', root: '土', players: 4, reserved: true },
  { id: 'xian-manhuang', name: '蠻荒仙庭', law: '法則真靈', style: '法則真靈・仙庭蠻荒', root: '不限', players: 4, reserved: true },
  { id: 'xian-hui', name: '灰界／九幽魔宗', law: '空間與煞氣法則', style: '空間法則・九幽煞氣', root: '暗', players: 4, reserved: true },
]);

export const RESERVED_IMMORTAL_PLAYER_COUNT = IMMORTAL_SECT_SPECS.reduce((n, s) => n + s.players, 0); // 36
export const TOTAL_FACTIONS = LINGJIE_SECTS.length + IMMORTAL_SECT_SPECS.length; // 21

// 舊 FANREN_SIM_SECTS 54 人名單已占用的英文代號與 id 均不同；此處 ids 全以 lj- 開頭。
export default {
  LINGJIE_BLOCKS,
  LINGJIE_SECT_SLOTS,
  LINGJIE_MAX_SECTS,
  LINGJIE_SECTS,
  LINGJIE_SECT_FAMILIES,
  LINGJIE_SECT_FORCES,
  LINGJIE_SECT_MASTERS,
  LINGJIE_SIM_SECTS,
  LINGJIE_SIM_MEMBERS,
  LINGJIE_SIM_PLAYER_COUNT,
  LINGJIE_SIM_PLAYERS_COUNT,
  LINGJIE_SIM_PLAYERS,
  IMMORTAL_SECT_SPECS,
  RESERVED_IMMORTAL_PLAYER_COUNT,
  TOTAL_FACTIONS,
};
