// v121 無常盟面具「全仙域拍賣大會與全品項交換庫」資料模組。
// 收錄六大常駐／輪替拍賣大會、四大品類（法寶／丹藥／功法／靈寵奇珍）T1–T6 清冊，
// 以及各品階截胡劫修（換寶任務委託目標）之生怪設定。
export const WUCHANG_HALLS = Object.freeze([
  {
    id: 'heifeng-island', name: '黑風島大拍賣會', zone: '靈寰界・黑風海域／黑風城', minLevel: 2027, minRank: 1,
    desc: '高階雷法法寶（重水雷珠）、跨大陸傳送陣材、時間法則功法線索。',
    rivals: ['麟九（熊山）', '方磐', '孫克'],
  },
  {
    id: 'shutian-shengjiang', name: '蜀天聖將地下拍賣與交換會', zone: '北寒仙域・燭龍道暗市', minLevel: 2250, minRank: 1,
    desc: '道丹主材（萬輪果、血晶藕）、玄竅體修藥浴、仙階傀儡核。',
    rivals: ['呼言道人', '雲霓', '白素媛', '重鑾'],
  },
  {
    id: 'jukun-yukun', name: '聚琨城・玉昆樓慶典拍賣會', zone: '黑土仙域・聚琨內城', minLevel: 2345, minRank: 1,
    desc: '祛煞仙材（玄芷晶石）、洞天法寶胚（魚枝／花枝）、肅煞丹方、九幽秘術。',
    rivals: ['熱火仙尊', '景陽上人', '狐三', '石穿空'],
  },
  {
    id: 'heiyou-moyu', name: '黑鼬城・魔域秘市拍賣會', zone: '魔域・黑鼬大王領地', minLevel: 2500, minRank: 1,
    desc: '療魂聖物（紫陽暖玉）、魔道體修功法（《大力金剛訣》）、黑劫石、天麟隕晶。',
    rivals: ['黑鼬大王', '骨千尋', '照骨真人', '血滴侯'],
  },
  {
    id: 'liujin-wanbao', name: '鎏金城・萬寶節頂級拍賣大會', zone: '大金源仙域・鎏金城', minLevel: 2789, minRank: 2,
    desc: '靈寵專屬高階仙器（啼魂／金童／精炎童子）、太乙丹／天青丹、大羅級法則玉簡。',
    rivals: ['東方白', '噬金仙曲鱗', '雷玉策', '赤夢'],
  },
  {
    id: 'jiuyuan-secret', name: '九元城百域天材＆無常盟天字號秘拍', zone: '中土仙域・無常盟輪迴秘市', minLevel: 3150, minRank: 2,
    desc: '天庭查禁功法全本、《大五行幻世訣》殘卷、道祖級殘片、跨界星辰本源、極品洞天仙器。',
    rivals: ['甘九真（蛟三）', '妙法仙尊', '公輸久', '李元究', '陰栝'],
  },
]);
export const WUCHANG_HALL_BY_ID = Object.freeze(Object.fromEntries(WUCHANG_HALLS.map((h) => [h.id, h])));

export const CATEGORY_NAMES = Object.freeze({ weapon: '法寶與道具', pill: '丹藥與丹方', manual: '功法秘笈', pet: '靈寵奇珍' });
export const TIER_NAMES = Object.freeze({ 1: '真仙初品', 2: '真仙極品', 3: '金仙仙品', 4: '太乙至寶', 5: '大羅奇珍', 6: '道祖絕品' });
export const TIER_STONES = Object.freeze({ 1: [100, 450], 2: [500, 1500], 3: [1800, 6000], 4: [7000, 25000], 5: [30000, 100000], 6: [120000, 500000] });

function hallsForTier(tier) {
  return ({
    1: ['heifeng-island', 'shutian-shengjiang'],
    2: ['heifeng-island', 'jukun-yukun'],
    3: ['jukun-yukun', 'heiyou-moyu'],
    4: ['heiyou-moyu', 'liujin-wanbao'],
    5: ['liujin-wanbao', 'jiuyuan-secret'],
    6: ['jiuyuan-secret'],
  })[tier] || ['heifeng-island'];
}

// [id, 名稱, tier, baseValue, tags, 既有 protoId（可省略）, aliases(可省略)]
const RAW = {
  weapon: [
    ['mat-xuantie-xiankui-he', '玄鐵仙傀核', 1, 320, ['傀儡', '煉器'], '', ['玄鐵仙傀核', '玄铁仙傀核']],
    ['mat-sanpin-xianzhen-pan', '三品仙陣盤', 1, 260, ['陣法', '仙陣'], '', ['三品仙陣盤']],
    ['mat-bisha-yupei', '避煞玉佩', 1, 180, ['避煞', '飾品'], '', ['避煞玉佩']],
    ['mat-zhongshui-leizhu', '重水雷珠', 2, 1100, ['雷', '法寶', '雷系法寶'], '', ['重水雷珠']],
    ['mat-langxian-yunshi', '琅銑雲石', 2, 900, ['仙材', '煉器'], 'xian/langxian-yunshi', ['琅銑雲石', '琅铣云石']],
    ['mat-xuanzhi-jingshi', '玄芷晶石', 3, 3200, ['祛煞', '仙材'], '', ['玄芷晶石']],
    ['mat-ziyang-nuanyu', '紫陽暖玉', 3, 3000, ['療魂', '聖物'], '', ['紫陽暖玉', '紫阳暖玉']],
    ['mat-heijie-shi', '黑劫石', 3, 3600, ['魔道', '劫煞'], '', ['黑劫石']],
    ['mat-jinxian-puppet', '金仙傀儡', 3, 5200, ['傀儡', '金仙傀儡'], 'xian/jinxian-puppet-core', ['金仙傀儡', '金仙傀儡核心']],
    ['mat-jiuyan-liuyanzhu', '九湮流焱珠', 3, 4200, ['火', '法寶'], '', ['九湮流焱珠', '九湮流焱珠']],
    ['mat-xingyue-xue', '星月靴', 3, 3000, ['身法', '仙靴'], '', ['星月靴']],
    ['mat-huazhi-dongtian', '花枝洞天法寶胚', 4, 12000, ['洞天', '法寶胚'], '', ['花枝洞天法寶胚', '花枝']],
    ['mat-yuzhi-dongtian', '魚枝洞天法寶胚', 4, 12000, ['洞天', '法寶胚'], '', ['魚枝洞天法寶胚', '魚枝']],
    ['mat-jushu-weigu', '巨鼠尾骨', 4, 9800, ['靈寵', '噬金', '破盾'], 'xian/jushu-weigu', ['巨鼠尾骨']],
    ['mat-baoyang-shenmu', '寶陽神木', 4, 15000, ['神木', '洞天'], '', ['寶陽神木', '宝阳神木']],
    ['mat-taiyi-xianjian', '太乙仙器飛劍', 4, 18000, ['仙劍', '法寶'], '', ['太乙仙器飛劍']],
    ['mat-xingsha-sheng', '元合五極山仙階升煉星砂', 4, 20000, ['升煉', '星砂'], '', ['元合五極山仙階升煉星砂']],
    ['mat-tianhu-xiuedao', '天狐化血刀（仿製仙器）', 5, 52000, ['天狐', '仙器'], '', ['天狐化血刀']],
    ['mat-baigu-jingguan', '白骨京觀', 5, 68000, ['骨道', '法寶'], '', ['白骨京觀', '白骨京观']],
    ['mat-xuantian-hulu-pi', '玄天葫蘆仙階胚', 5, 80000, ['葫蘆', '法寶胚'], '', ['玄天葫蘆仙階胚']],
    ['mat-tihun-shuangren', '仙器級啼魂雙刃', 5, 72000, ['啼魂', '仙器'], '', ['仙器級啼魂雙刃']],
    ['mat-hundun-faze-jinghe', '混沌法則晶核', 6, 150000, ['混沌', '法則晶核'], '', ['混沌法則晶核']],
    ['mat-yaosheng-daogu', '妖聖遺骨道器', 6, 220000, ['道器', '妖聖'], '', ['妖聖遺骨道器']],
    ['mat-hundun-benyuan-qi', '混沌本源仙器', 6, 360000, ['混沌', '仙器'], '', ['混沌本源仙器']],
    ['mat-wuxiang-daoyin', '無相道祖法印', 6, 480000, ['道祖', '法印'], '', ['無相道祖法印']],
  ],
  pill: [
    ['pill-wanlun-dan', '萬輪丹', 1, 420, ['道丹', '主材'], '', ['萬輪丹']],
    ['pill-wanlun-guo', '萬輪果', 1, 300, ['靈草', '丹道', '主材'], '', ['萬輪果']],
    ['pill-xuejing-ou', '血晶藕', 1, 260, ['靈草', '丹道', '主材'], '', ['血晶藕']],
    ['pill-peiyuan-dan', '培元仙丹', 1, 380, ['丹藥', '培元'], '', ['培元仙丹']],
    ['pill-juxing-yaoyu', '聚星藥浴粉', 1, 240, ['藥浴', '體修'], '', ['聚星藥浴粉']],
    ['pill-xuyuan-dan', '道丹・虛元丹', 3, 2600, ['道丹', '丹藥'], '', ['虛元丹', '道丹・虛元丹']],
    ['pill-jinhun-dan', '金魂丹', 3, 3200, ['丹藥', '神魂'], '', ['金魂丹']],
    ['pill-jinhun-danfang', '金魂丹方', 3, 2800, ['丹方', '丹道'], '', ['金魂丹方']],
    ['pill-susha-dan', '肅煞丹', 3, 3600, ['祛煞', '丹藥'], '', ['肅煞丹', '肃煞丹']],
    ['pill-shoutai-xuanyuan-dan', '獸胎玄元丹', 3, 4800, ['丹藥', '靈獸'], '', ['獸胎玄元丹']],
    ['pill-taiyi-dan', '太乙丹', 4, 9500, ['突破', '太乙', '丹藥', '祛煞'], 'xian/taiyi-yuxian-dan', ['太乙丹', '太乙玉仙丹']],
    ['pill-tianqing-dan', '天青丹', 4, 12000, ['丹藥', '仙品'], '', ['天青丹']],
    ['pill-linghai-dan', '靈海丹', 4, 8800, ['丹藥', '神識'], '', ['靈海丹']],
    ['pill-ban-recipe-daodan', '半成品道丹', 4, 15000, ['道丹', '半成品'], '', ['半成品道丹']],
    ['pill-xihun-lingye', '洗魂靈液', 4, 18000, ['神魂', '靈液'], '', ['洗魂靈液']],
    ['pill-daluo-daodan', '大羅道丹', 5, 55000, ['大羅', '道丹'], '', ['大羅道丹']],
    ['pill-jiuzhuan-huanhun', '九轉還魂仙丹', 5, 72000, ['還魂', '仙丹'], '', ['九轉還魂仙丹']],
    ['pill-taiyi-wudao-dan', '太乙悟道丹', 5, 48000, ['悟道', '丹藥'], '', ['太乙悟道丹']],
    ['pill-daluo-wudao-dan', '大羅法則悟道丹', 5, 90000, ['悟道', '法則'], '', ['大羅法則悟道丹']],
    ['pill-benyuan-chongsuniang', '本源重塑仙釀', 6, 180000, ['本源', '仙釀'], '', ['本源重塑仙釀']],
    ['pill-daozu-dao-dan', '道祖本源道丹', 6, 320000, ['道祖', '道丹'], '', ['道祖本源道丹']],
  ],
  manual: [
    ['manual-xiaobeidou', '《小北斗星元功》', 1, 400, ['體修', '玄竅', '功法'], 'xian/xiaobeidou-yugjian', ['小北斗星元功']],
    ['manual-yuanying-jingu', '元嬰禁錮術解禁篇', 1, 360, ['禁術', '功法'], '', ['元嬰禁錮術解禁篇']],
    ['manual-jichu-xianzhen', '基礎仙陣玉簡', 1, 150, ['陣法', '功法'], '', ['基礎仙陣玉簡']],
    ['manual-wuxinglu', '《無形錄》', 1, 300, ['神識', '功法'], '', ['無形錄']],
    ['manual-dazhoutian-upper', '《大周天星元功》上半部', 3, 1800, ['玄竅', '體修', '功法'], 'xian/dazhoutian-xingyuan-gong', ['大周天星元功上半']],
    ['manual-dazhoutian-lower', '《大周天星元功》下半部', 3, 2200, ['玄竅', '體修', '功法'], '', ['大周天星元功下半']],
    ['manual-shuiyan-sishi', '《水衍四時訣》', 3, 3600, ['時間', '法則', '功法'], 'xian/shuiyan-sishi-yugjian', ['水衍四時訣']],
    ['manual-xuansha-mingling', '《玄煞暝靈功》', 3, 3000, ['玄煞', '體修', '功法'], '', ['玄煞暝靈功']],
    ['manual-dali-jingang', '《大力金剛訣》', 3, 2800, ['體修', '魔道', '功法'], '', ['大力金剛訣']],
    ['manual-yuhua-feisheng', '《羽化飛升功》', 3, 2400, ['體修', '功法'], '', ['羽化飛升功']],
    ['manual-lianshen-4', '《煉神術》第四～五層', 4, 18000, ['神識', '煉神術', '功法'], '', ['煉神術第五層']],
    ['manual-jiuyou-motong', '《九幽魔瞳》', 4, 14000, ['魔道', '鬼道', '神識'], '', ['九幽魔瞳']],
    ['manual-tiansha-1', '《天煞鎮獄功》前二層', 4, 12000, ['玄竅', '體修', '功法'], 'xian/tiansha-zhenyugong-taben', ['天煞鎮獄功前二層']],
    ['manual-kugu-zhenjing', '《枯骨真經》', 4, 16000, ['骨道', '魔道', '功法'], '', ['枯骨真經']],
    ['manual-shijian-faze', '時間法則玉簡', 4, 22000, ['時間', '法則'], '', ['時間法則玉簡']],
    ['manual-kongjian-faze', '空間法則玉簡', 4, 22000, ['空間', '法則'], '', ['空間法則玉簡']],
    ['manual-lianshen-6', '《煉神術》第六～七層全本', 5, 58000, ['神識', '煉神術', '功法'], '', ['煉神術全本']],
    ['manual-daxing-wuxing-can', '《大五行幻世訣》殘卷', 5, 70000, ['時間', '法則', '功法'], '', ['大五行幻世訣殘卷']],
    ['manual-tiansha-full', '《天煞鎮獄功》全本', 5, 65000, ['體修', '玄竅', '功法'], '', ['天煞鎮獄功全本']],
    ['manual-lunhui-zonggang', '輪迴大羅法則總綱', 5, 85000, ['輪迴', '法則'], '', ['輪迴大羅法則總綱']],
    ['manual-leidian-zonggang', '雷電大羅法則總綱', 6, 160000, ['雷', '法則'], '', ['雷電大羅法則總綱']],
    ['manual-daozu-shijian', '道祖時間真解', 6, 300000, ['時間', '道祖'], '', ['道祖時間真解']],
  ],
  pet: [
    ['pet-shijin-xianjin', '噬金蟲進階仙金', 1, 280, ['噬金', '靈寵', '精炎火鳥'], '', ['噬金蟲進階仙金']],
    ['pet-dijie-huosui', '低階火髓晶', 1, 150, ['火', '靈寵', '精炎火鳥'], '', ['低階火髓晶']],
    ['pet-yaoshou-jingxue', '妖獸精血玉瓶', 1, 200, ['靈寵', '精血'], '', ['妖獸精血玉瓶']],
    ['pet-huodansha', '火丹砂', 3, 2600, ['火', '丹道', '精炎火鳥'], '', ['火丹砂']],
    ['pet-jihan-bingsui', '極寒冰髓', 3, 2400, ['冰', '靈寵', '六翼霜蚣'], '', ['極寒冰髓']],
    ['pet-tianlin-yunjing', '天麟隕晶', 3, 4200, ['靈寵', '天麟'], '', ['天麟隕晶']],
    ['pet-wucai-benyuan', '五彩火池本源精火', 4, 16000, ['火', '精炎童子', '升階'], '', ['五彩火池本源精火']],
    ['pet-taiyi-huixian', '太乙灰仙殘魂粹', 4, 15000, ['魔光', '灰仙', '靈寵'], '', ['太乙灰仙殘魂粹']],
    ['pet-youhun-lingjing', '幽魂靈精', 4, 14000, ['幽魂', '啼魂', '靈寵'], '', ['幽魂靈精']],
    ['pet-daluo-zhenling-xuezhu', '大羅真靈本源血珠', 5, 62000, ['真靈', '靈寵', '本源'], '', ['大羅真靈本源血珠']],
    ['pet-shijin-benyuan-tuijia', '噬金仙本源蛻甲', 5, 58000, ['噬金', '金童', '本源'], '', ['噬金仙本源蛻甲']],
    ['pet-kuajie-xingchen', '跨界星辰石', 6, 240000, ['跨界', '星辰', '靈寵'], '', ['跨界星辰石']],
    ['pet-hundun-zhenling', '混沌真靈精血', 6, 380000, ['混沌', '真靈', '本源'], '', ['混沌真靈精血']],
  ],
};

function buildCatalog() {
  const out = [];
  for (const category of ['weapon', 'pill', 'manual', 'pet']) {
    for (const [id, name, tier, baseValue, tags, protoId, aliases] of RAW[category]) {
      out.push({
        id, name, category, tier, baseValue, tags, protoId: protoId || null,
        halls: hallsForTier(tier), barterAllowed: true,
        affinityTags: category === 'pill' ? ['pill', 'herb', 'alchemy'] : category === 'manual' ? ['manual', 'force', 'soul'] : category === 'pet' ? ['pet', 'beast'] : ['weapon', 'treasure'],
        aliases: aliases || [],
      });
    }
  }
  return Object.freeze(out.map((x) => Object.freeze({ ...x })));
}

export const WUCHANG_CATALOG = buildCatalog();
export const WUCHANG_CATALOG_BY_ID = Object.freeze(Object.fromEntries(WUCHANG_CATALOG.map((x) => [x.id, x])));

export function catalogProtoId(item) {
  if (!item) return null;
  return item.protoId || `xian/wc-${item.id}`;
}

export function findCatalogItem(ref) {
  const raw = String(ref || '').trim();
  if (!raw) return null;
  const low = raw.toLowerCase();
  const bare = low.replace(/^xian\//, '').replace(/^wc-/, '');
  for (const it of WUCHANG_CATALOG) {
    if (it.id.toLowerCase() === low || it.id.toLowerCase() === bare) return it;
    if (it.name === raw || it.name.toLowerCase() === low) return it;
    if (it.protoId && (it.protoId.toLowerCase() === low || it.protoId.split('/').pop() === bare)) return it;
    if ((it.aliases || []).some((a) => String(a).toLowerCase() === low)) return it;
  }
  return WUCHANG_CATALOG.find((it) => it.name.includes(raw) || (it.aliases || []).some((a) => String(a).includes(raw))) || null;
}

export function catalogForHall(hallId) {
  return WUCHANG_CATALOG.filter((x) => x.halls.includes(hallId));
}

// 將未被既有仙界奇物覆蓋的清冊品項註冊為可實際獲得、持有、交割的道具原型。
export function installWuchangCatalogItems(world) {
  if (!world?.protos) return 0;
  let n = 0;
  for (const item of WUCHANG_CATALOG) {
    if (item.protoId) continue;
    const id = catalogProtoId(item);
    if (world.protos.has(id)) continue;
    const def = {
      id, key: `wc-${item.id}`, name: item.name,
      desc: `無常盟拍賣與全品項交換庫目錄品項：${CATEGORY_NAMES[item.category] || item.category}・T${item.tier}（${TIER_NAMES[item.tier] || '仙品'}）。以物易物或拍賣得標後可直接持有、典當或再行交換。`,
      type: 'misc', unit: '件', value: item.baseValue * 10000, weight: 1, tier: 'immortal',
      ids: [...new Set([item.name, item.id, ...(item.aliases || [])])],
      kind: 'item', zone: 'xian', _wcCatalog: item.id, category: item.category, catalogTier: item.tier, baseValue: item.baseValue,
    };
    world.protos.set(id, def);
    if (world.content?.items && !world.content.items[id]) world.content.items[id] = { ...def };
    n++;
  }
  return n;
}

// ── v121 換寶任務目標：各品階截胡劫修（T1–T6，分佈於對應仙域，onKill 可推進換寶任務）──
const FOE_SPECS = [
  ['w-xianjie-linghuan', 'heifeng-cliff', 'wc-jiexiu-t1', 'T1 真仙截胡劫修', '黑風海域・真仙級截胡散修', 2200],
  ['w-xianjie-beihan', 'beihan-snowfield', 'wc-jiexiu-t2', 'T2 真仙圓滿截胡劫修', '北寒雪原・真仙圓滿劫修', 2340],
  ['w-xianjie-jinyuan', 'jinyuan-market-west', 'wc-jiexiu-t3', 'T3 金仙截胡劫修', '金源坊市・金仙級劫修', 2780],
  ['w-xianjie-zhongtu', 'nantianmen-outer-steps', 'wc-jiexiu-t4', 'T4 太乙截胡劫修', '南天門外階・太乙級劫修', 3450],
  ['w-xianjie-huijie', 'anti-tianting-conspiracy-hall', 'wc-jiexiu-t5', 'T5 大羅截胡劫修', '灰界密謀暗廳・大羅級劫修', 4300],
  ['w-xianjie-tianting', 'xianyu-no-law-corridor', 'wc-jiexiu-t6', 'T6 道祖截胡劫修', '天庭仙獄禁法長廊・道祖級劫修', 4590],
];

function foeDef(zone, def) {
  const [zid, , key, name, title, level] = def;
  return [`${zid}/${key}`, {
    key, name, title, level, gender: 'male',
    desc: `${name}：${title}，受無常盟暗網中匿名藏家委託，專於換寶交割途中截胡奪寶；身上帶著委託人所需的中繼籌碼。`,
    flags: ['spar', 'elite'], skills: { force: level, spells: level, dodge: level, parry: level, literate: 150 },
    weapon: 'common/wand', drops: [], ask: { 來歷: `${name}：${title}。` }, _xianjie: true, _v121: true, aliases: [name, key],
  }];
}

const npcs = {};
const spawns = [];
for (const spec of FOE_SPECS) {
  const [zone, room] = spec;
  const [fullId, def] = foeDef(zone, spec);
  (npcs[zone] ||= []).push([fullId, def]);
  spawns.push([zone, room, spec[2]]);
}
export const WUCHANG_NPCS = Object.freeze(Object.fromEntries(Object.entries(npcs).map(([z, list]) => [z, Object.freeze(list)])));
export const WUCHANG_EXTRA_SPAWNS = Object.freeze(spawns);
export const WUCHANG_FOE_KEYS = Object.freeze(FOE_SPECS.map((x) => x[2]));

export default WUCHANG_CATALOG;
