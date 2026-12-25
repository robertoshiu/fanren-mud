// 三界 111 門派（含 19 個人界舊鍵 fr-* 別名）獨一無二的師門專屬稱號。
// 以師門貢獻（contribute exchange 稱號）兌換；持有本門稱號且仍是本門弟子時享有「師門稱號特權」：
//   ・同門模擬玩家自動結盟助陣（你交手時，同房的同門模擬修士自動結盟出手）
//   ・不必回師父面前，隨地 contribute exchange 兌換本門丹藥／秘笈，且八折
//   ・可兌換本門全部秘笈（不只鎮派內功）
// 非三界舊門派沿用 `${famName}薪火傳人` 以維持相容。

export const SECT_CONTRIB_TITLES = Object.freeze({
  // ── 人界 34 派（含 fr-* 舊鍵別名）──
  'rj-huangfeng': '黃楓青元劍子', 'fr-huangfeng': '黃楓青元劍子',
  'rj-yanyue': '素女掩月仙尊', 'fr-yanyue': '素女掩月仙尊',
  'rj-lingshou': '萬獸靈脈真傳', 'fr-lingshou': '萬獸靈脈真傳',
  'rj-luoyun': '落雲青冥劍主', 'fr-luoyun': '落雲青冥劍主',
  'rj-huayi': '化意神念真傳', 'fr-huayi': '化意神念真傳',
  'rj-gujian': '古劍通玄劍尊', 'fr-gujian': '古劍通玄劍尊',
  'rj-hehuan': '紅塵合歡魔主', 'fr-hehuan': '紅塵合歡魔主',
  'rj-guiling': '幽冥鬼靈少主', 'fr-guiling': '幽冥鬼靈少主',
  'rj-moyan': '焚天魔焰煞尊', 'fr-moyan': '焚天魔焰煞尊',
  'rj-yuling': '御靈驅妖使者', 'fr-yuling': '御靈驅妖使者',
  'rj-taizhen': '太真玉清道子',
  'rj-taiyi-mortal': '太一純陽真傳', 'fr-taiyi': '太一純陽真傳',
  'rj-tiandao': '天道萬法盟使', 'fr-wanfa': '天道萬法盟使',
  'rj-baishou': '百巧天工奇師',
  'rj-tianxing': '亂星天星聖使', 'fr-tianxing': '亂星天星聖使',
  'rj-nixing': '六道逆星魔君', 'fr-nixing': '六道逆星魔君',
  'rj-miaoyin': '天籟妙音仙使', 'fr-miaoyin': '天籟妙音仙使',
  'rj-yinluo': '陰羅攝魂魔尊', 'fr-yinluo': '陰羅攝魂魔尊',
  'rj-xiaoji': '北極寒驪冰尊', 'fr-xiaoji': '北極寒驪冰尊',
  'rj-dayan': '大衍千竹傀師', 'fr-dayan': '大衍千竹傀師',
  'rj-dajin-tianmo': '大晉天魔聖子', 'fr-tianmo': '大晉天魔聖子',
  'rj-qixuan': '七玄墨脈劍客',
  'rj-mulan': '慕蘭草原聖法士',
  'rj-jiyin': '極陰玄骨魔尊',
  'rj-liefeng': '裂風碧焰妖尊',
  'rj-fujia': '越國付氏靈脈主',
  'rj-qingxu': '清虛太極道尊',
  'rj-jujian': '巨劍破嶽劍聖',
  'rj-tianque': '天闕鎮岳堡主',
  'rj-huadao': '化刀斷水刀尊',
  'rj-yanjia': '燕堡鬼道真傳',
  'rj-tiansha': '天煞鎮魔狂尊',
  'rj-tuwu': '突兀聖禽大法師',
  'rj-yejia-mortal': '大晉天瀾葉氏尊',

  // ── 靈界 38 派 ──
  'lj-tianyuan-outer': '天淵鎮界靈使',
  'lj-taiyi': '靈界太一純陽尊',
  'lj-xiaoji': '靈界玄冰聖宮使',
  'lj-dayan': '大衍神念天師',
  'lj-tianmo': '靈界天魔噬魂尊',
  'lj-wanyaogu': '萬妖谷真靈妖尊',
  'lj-hualingge': '化靈天幕聖使',
  'lj-qingmingwei': '青冥衛鎮天統領',
  'lj-baizao': '百造千機神匠',
  'lj-juyuan': '山嶽巨猿聖皇',
  'lj-xuegumen': '血骨噬魂魔君',
  'lj-tianling': '天靈妖殿聖主',
  'lj-tianpeng': '金翅天鵬聖子',
  'lj-wuguang': '五色孔雀神使',
  'lj-tianlei': '九天紫霄雷尊',
  'lj-shengdao': '人族聖島大長老',
  'lj-linghuang': '靈皇玉座巡天使',
  'lj-tianyun': '天雲玄晶聖使',
  'lj-zhenling': '八荒真靈盟主',
  'lj-shenshi': '太虛神識天尊',
  'lj-qingyuan': '青元辟邪劍尊',
  'lj-niepan': '梵聖涅槃魔祖',
  'lj-qinglong': '七靈青龍海尊',
  'lj-longjia': '隴氏真龍世子',
  'lj-yejia-lj': '靈界葉氏天機主',
  'lj-tianying': '天鷹破空統領',
  'lj-diyuan-demon': '地淵萬妖鬼王',
  'lj-jiaochi': '角蚩血海戰皇',
  'lj-haiwang': '滄瀾海王聖使',
  'lj-yecha': '幽冥夜叉鬼皇',
  'lj-muzu': '青木玄藤聖使',
  'lj-yingzu': '永夜無影暗尊',
  'lj-xiuluozhu': '修羅織網魔皇',
  'lj-jumo': '崩天巨魔戰尊',
  'lj-chirong': '赤融焚焰炎皇',
  'lj-fuyou': '蜉蝣御風聖師',
  'lj-liuji-hall': '六極真魔聖使',
  'lj-xueguang-minggu': '血光瞑骨魔主',

  // ── 仙界 39 派 ──
  'xian-lengyan': '冷焰焚仙真君',
  'xian-zhulong': '燭龍金仙真傳',
  'xian-cangliu': '蒼流寒髓仙尊',
  'xian-fuling': '伏凌劍海仙君',
  'xian-shengkui': '聖傀天工仙師',
  'xian-wuchang': '無常隱面仙使',
  'xian-jinyuan': '金源分光劍尊',
  'xian-xiaoyao': '逍遙御風仙君',
  'xian-xuancheng': '玄城鎮獄仙主',
  'xian-shijia': '聖域石氏魔尊',
  'xian-dahuang': '大荒血脈真王',
  'xian-tianhu': '九尾天狐聖主',
  'xian-zhenyan': '真言時光傳承者',
  'xian-hui': '灰界九幽冥尊',
  'xian-jiuyuan': '九元掌天仙尊',
  'xian-lunhui': '六道輪迴渡厄使',
  'xian-tianting': '九天巡察仙君',
  'xian-beihan-palace': '北寒冰淵仙君',
  'xian-heishan-palace': '黑山玄嶽仙尊',
  'xian-qinghu': '青狐幻月仙使',
  'xian-baizao-xj': '仙界百造神匠',
  'xian-taisui-palace': '太歲青銅古尊',
  'xian-manhuang-royal': '蠻荒萬靈聖皇',
  'xian-tiangui': '天鬼噬仙魔尊',
  'xian-linghuan-sect': '靈寰玉宇仙君',
  'xian-mozhu-domain': '聖域魔主親衛',
  'xian-jiuyou-domain': '九幽寒淵冥君',
  'xian-xiuluo-city': '修羅血獄城主',
  'xian-tianting-prison': '天庭仙獄執法使',
  'xian-suiyue-tower': '歲月長河守塔人',
  'xian-wusheng-sword': '無生斬道劍仙',
  'xian-minghan-alliance': '冥寒破禁仙客',
  'xian-heiyou-market': '黑鼬暗市金主',
  'xian-sanxian-league': '逍遙散仙盟主',
  'xian-beiming-sea': '北冥歸墟海皇',
  'xian-guhuojin-guard': '太初時間仙衛',
  'xian-kongjian-daozu': '虛空道祖真傳',
  'xian-lunhui-branch': '輪迴暗夜引渡使',
  'xian-manhuang-altar': '蠻荒血祀大祭司',
});

// 師門稱號特權的數值。
export const SECT_TITLE_PERKS = Object.freeze({
  discount: 0.8, // 稱號持有者兌換本門物品八折（無條件進位，至少 1 點）
  maxSectAllies: 2, // 同門模擬玩家自動結盟助陣的人數上限（另計入結盟總上限 4 名）
});

export function sectContribTitle(family, fallbackName = null) {
  if (family && SECT_CONTRIB_TITLES[family]) return SECT_CONTRIB_TITLES[family];
  return `${fallbackName || family || '無門'}薪火傳人`;
}

// 舊版統一稱號「某某薪火傳人」→ 新版專屬稱號（舊存檔已兌換過的稱號自動換新；佩戴中的一併換掉）。
// nameOf(familyId) 回傳門派顯示名。回傳換掉的數量。
export function migrateLegacySectTitles(p, nameOf = () => null) {
  if (!p || !Array.isArray(p.titles) || !p.titles.length) return 0;
  const legacy = new Map();
  for (const [family, title] of Object.entries(SECT_CONTRIB_TITLES)) {
    const name = nameOf(family);
    if (!name) continue;
    legacy.set(`${name}薪火傳人`, title);
    const bare = name.replace(/（[^）]*）/g, '');
    if (bare !== name) legacy.set(`${bare}薪火傳人`, title);
  }
  let n = 0;
  const out = [];
  for (const t of p.titles) {
    const next = legacy.get(t) || t;
    if (next !== t) n++;
    if (!out.includes(next)) out.push(next);
  }
  if (!n) return 0;
  p.titles = out;
  if (legacy.has(p.title)) p.title = legacy.get(p.title);
  return n;
}

// 玩家是否持有某門派的師門稱號且仍是該派弟子（叛出師門即失去特權，稱號本身保留）。
export function holdsSectTitle(p, family, fallbackName = null) {
  if (!p || !family) return false;
  const member = typeof p.sectForFamily === 'function' ? p.sectForFamily(family) : (p.family === family ? p : null);
  if (!member) return false;
  const titles = Array.isArray(p.titles) ? p.titles : [];
  return titles.includes(sectContribTitle(family, fallbackName));
}

// 玩家目前享有特權的師門（[{ family, title }]，依拜師順序）。
export function sectTitleHoldings(p, nameOf = () => null) {
  const sects = typeof p?.sectList === 'function' ? p.sectList() : (p?.family ? [{ family: p.family }] : []);
  return sects
    .filter((s) => holdsSectTitle(p, s.family, nameOf(s.family)))
    .map((s) => ({ family: s.family, title: sectContribTitle(s.family, nameOf(s.family)) }));
}
