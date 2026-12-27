// v114《凡人修仙傳・仙界篇》新增仙器、玄天之寶、法寶、秘笈與奇物總表（32 項）。
// 全部使用 xian/ 命名空間原型 id，於 installXianjieItems 註冊至 world.protos；皆可於坊市典當／販賣並有取得來源。
export const XIANJIE_ITEM_COUNT = 32;

const misc = (key, name, desc, extra = {}) => ({
  id: `xian/${key}`, key, name, desc, type: extra.type || 'misc',
  unit: extra.unit || '件', value: extra.value || 120000, weight: extra.weight ?? 1,
  ids: [name, key, ...(extra.aliases || [])], ...extra,
});
const weapon = (key, name, skill, damage, desc, extra = {}) => misc(key, name, desc, {
  type: 'weapon', unit: '柄', value: extra.value || 900000, weight: 4, weightClass: 'immortal',
  weapon: { skill, damage }, ...extra,
});
const armor = (key, name, slot, ac, desc, extra = {}) => misc(key, name, desc, {
  type: 'armor', unit: '件', value: extra.value || 500000, weight: 2,
  armor: { slot, ac }, ...extra,
});
const manual = (key, name, skill, desc, extra = {}) => misc(key, name, desc, {
  type: 'book', unit: '冊', value: extra.value || 600000, weight: 1,
  book: { skill, max: 4500 }, ...extra,
});

export const XIANJIE_ITEMS = Object.freeze([
  // 至尊仙器／本命劍陣／玄天之寶
  misc('zhangtianping-unsealed', '掌天瓶（仙界解封態）', '至尊玄天之寶；仙界解封後可催熟萬年仙藥、凝聚時間晶絲、喚醒禾澤並開啟時間本源護盾。', { tier: 'immortal', treasure: true, value: 90000000, aliases: ['掌天瓶', 'zhangtianping'] }),
  misc('zhongshui-zhenlun', '重水真輪（36 柄青竹蜂雲劍）', '仙品本命劍陣：36 柄青竹蜂雲劍融合元合五極山與玄冰重水煉成，攻防一體，附帶 30% 時間遲滯與雷屬破魔。', { tier: 'immortal', treasure: true, value: 60000000, aliases: ['重水真輪', '重水真轮'], bladeArray: { skill: 'sword', extraMult: 0.3, slow: 0.3 } }),
  misc('xuantian-gourd', '玄天葫蘆', '混沌仙器：可吸收敵方單體法則攻擊並於下回合雙倍反彈。', { tier: 'immortal', treasure: true, value: 80000000, aliases: ['玄天葫芦'] }),
  // 時間／空間／輪迴仙器
  weapon('dongyi-shenmu-zhang', '東乙神木杖', 'staff', 920, '大羅仙器：時間靈域範圍 +50%，延長時間靜止 1 回合。', { tier: 'immortal', value: 40000000, aliases: ['東乙神木杖', '东乙神木杖'], immortalAffix: { lingyuRange: 0.5, timeStopPlus: 1 } }),
  misc('suiyue-shendeng', '歲月神燈', '太乙仙器：燃燒仙元石可使自身技能冷卻縮減 40%。', { tier: 'immortal', treasure: true, value: 30000000, aliases: ['岁月神灯'] }),
  weapon('yingang-liekong-ren', '銀罡裂空刃', 'blade', 760, '太乙仙器：無視防禦切開空間結界與傳送封鎖。', { tier: 'immortal', value: 28000000, aliases: ['銀罡裂空刃', '银罡裂空刃'], immortalAffix: { pierceSpace: 1 } }),
  misc('liudao-lunhui-pan', '六道輪迴盤（分盤）', '大羅仙器：抵擋一次致死傷害並觸發「輪迴重塑」回復 50% 氣血。', { tier: 'immortal', treasure: true, value: 55000000, aliases: ['六道輪迴盤', '六道轮回盘'], immortalAffix: { cheatDeath: 1, healOnDeath: 0.5 } }),
  // 金源／逍遙／魔君聖器
  weapon('jinyuan-fenguang-jian', '金源分光劍', 'sword', 820, '太乙仙器：連擊 3 次金系法則劍氣，對傀儡與甲冑額外 +25% 傷害。', { tier: 'immortal', value: 32000000, aliases: ['金源分光劍', '金源分光剑'], immortalAffix: { tripleStrike: 3, puppetBane: 0.25 } }),
  weapon('liuyun-zidian-jian', '流雲紫電劍', 'sword', 700, '金仙上品：與逍遙劍陣連動，閃避率 +18%。', { tier: 'immortal', value: 14000000, aliases: ['流雲紫電劍', '流云紫电剑'], immortalAffix: { dodge: 0.18 } }),
  weapon('shikongjie-zhanji', '石空解聖魔戰戟', 'staff', 1100, '大羅上品：魔君石空解專屬配兵，亦可供大羅體修裝備。', { tier: 'immortal', value: 45000000, aliases: ['石空解聖魔戰戟', '聖魔戰戟'], immortalAffix: { bossBane: 0.2 } }),
  // 玄煞／傀儡／天狐／陣道／仙府／時空奇物
  misc('zhenyu-xuansha-bei', '鎮獄玄煞碑（縮影）', '太乙上品：配合《天煞鎮獄功》使玄竅防禦翻倍。', { tier: 'immortal', value: 22000000, aliases: ['鎮獄玄煞碑', '镇狱玄煞碑'] }),
  misc('wankui-xianhe', '萬傀仙核', '太乙奇物：提升所有 deploy 傀儡／靈蟲／跟班全屬性 +20%。', { tier: 'immortal', value: 26000000, aliases: ['萬傀仙核', '万傀仙核'], puppetBoost: 0.2 }),
  misc('jiuwei-huanyue-jing', '九尾幻月鏡', '大羅下品：群體幻術干擾，使敵方 2 回合命中率下降 30%。', { tier: 'immortal', value: 24000000, aliases: ['九尾幻月鏡', '九尾幻月镜'] }),
  misc('jiuyuan-suotian-zhentu', '九元鎖天陣圖', '太乙上品：佈置困陣封鎖目標逃跑與空間傳送。', { tier: 'immortal', value: 23000000, aliases: ['九元鎖天陣圖', '九元锁天阵图'] }),
  misc('wusheng-minghan-ling', '無生冥寒令', '金仙信物：開啟冥寒核心秘庫與陸雨晴專屬劇情，抗極寒威壓 +40%。', { tier: 'immortal', unit: '面', value: 12000000, aliases: ['無生冥寒令', '无生冥寒令'] }),
  misc('guangyin-zhishui', '光陰之水（一瓶）', '大羅奇物：修復神魂暗傷或一次性加速法寶溫養 1,000 年。', { tier: 'immortal', unit: '瓶', value: 18000000, aliases: ['光陰之水', '光阴之水'] }),
  armor('wuchang-mask', '無常盟青銅／白玉面具', 'accessory', 40, '特殊裝備（全階）：進出無常盟秘店必備，隱藏真實姓名與天庭通緝值。', { tier: 'immortal', unit: '面', value: 8000000, aliases: ['無常面具', '無常盟面具', '無常盟青銅面具', '無常盟白玉面具'] }),
  misc('xuhe-gray-body', '虛合族大羅灰仙肉身', '劇情奇物：解鎖並強化 deploy moguang 大羅跟班的唯一核心道具。', { tier: 'immortal', value: 38000000, aliases: ['虛合族大羅灰仙肉身', '虛合肉身'], followerCore: 'moguang' }),
  misc('xuansha-jibing-sui', '玄煞極冰髓', '養成素材：餵養六翼霜蚣突破太乙／大羅門檻。', { tier: 'immortal', unit: '滴', value: 15000000, aliases: ['玄煞極冰髓'], insectFeed: 'shuangwugong' }),
  // 秘笈（可研讀、可販賣）
  manual('xiaobeidou-yugjian', '《小北斗星元功》玉簡', 'xiaobeidou-xingyuan-gong', '真仙體術玉簡：開啟仙界玄竅煉體系統；多餘副本可於坊市／當鋪販賣。', { value: 8000000, manualTier: '真仙' }),
  manual('zhenyan-hualun-yugjian', '《真言化輪經》玉簡', 'zhenyan-hualun-jing', '燭龍道所傳真言門時間法則入門與真言光陰陣前置功法。', { value: 12000000, manualTier: '真仙～金仙' }),
  manual('dongyi-kurong-yugjian', '《東乙枯榮經》玉簡', 'dongyi-kurong-jing', '《大五行幻世訣》木行核心，附帶生機掠奪與枯榮減益。', { value: 26000000, manualTier: '太乙' }),
  manual('duanshi-liuhuo-yugjian', '《斷時流火集》玉簡', 'duanshi-liuhuo-ji', '《大五行幻世訣》火行核心，燃燒光陰造成高爆發真傷。', { value: 32000000, manualTier: '大羅' }),
  manual('huanchen-baodian-yugjian', '《幻塵寶典》雙卷', 'huanchen-baodian', '《大五行幻世訣》土／金雙行核心，強化時間護盾與破甲。', { value: 28000000, manualTier: '太乙～大羅' }),
  manual('shuiyan-sishi-yugjian', '《水衍四時訣》玉簡', 'shuiyan-sishi-jue', '《大五行幻世訣》水行核心，以光陰之水延緩敵方回合。', { value: 32000000, manualTier: '大羅' }),
  manual('daxing-wuxing-yujian', '《大五行幻世訣》合卷', 'daxing-wuxing-huanshi-jue', '集齊五弟子真經後於彌羅神殿合成；時間法則主修終極心法，開啟完整「五行時間靈域」。', { value: 60000000, manualTier: '大羅圓滿' }),
  manual('tiansha-zhenyugong-taben', '《天煞鎮獄功》拓本', 'tiansha-zhenyugong', '吸收煞氣大開玄竅之仙界頂級煉體訣。', { value: 18000000, manualTier: '太乙' }),
  manual('yingang-kongjian-yugjian', '《銀罡空間訣》玉簡', 'yingang-kongjian-jue', '空間法則主修心法，三法合一必備。', { value: 22000000, manualTier: '太乙' }),
  manual('liudao-lunhui-yugjian', '《六道輪迴功》玉簡', 'liudao-lunhui-gong', '輪迴法則主修心法，三法合一必備。', { value: 36000000, manualTier: '大羅' }),
  // 突破丹藥與終局奇物
  misc('taiyi-yuxian-dan', '太乙玉仙丹', '太乙突破丹：渡三衰劫時服用可降低三衰劫傷害 40%（突破太乙必需）。', { type: 'pill', unit: '顆', value: 20000000, pill: { effect: 'realm', realm: 'taiyi', alt: ['太乙玉仙丹', 'taiyi-yuxian-dan'], reduceTrialDamage: 0.4 }, consume: true }),
  misc('xisha-qingling-ye', '洗煞清靈液', '大羅突破奇物：沖開 360 處玄竅與大羅瓶頸，提升法則親和。', { tier: 'immortal', unit: '瓶', value: 24000000, aliases: ['洗煞清靈液'] }),
  misc('zhanshanshi-xiang', '斬三屍問道香', '道祖突破奇物：於三屍問道台依序斬出善、惡、自我三屍必備引物。', { tier: 'immortal', unit: '支', value: 48000000, aliases: ['斬三屍問道香'] }),
]);

export const XIANJIE_ITEM_IDS = Object.freeze(XIANJIE_ITEMS.map((x) => x.id));
export const XIANJIE_ITEMS_BY_ID = Object.freeze(Object.fromEntries(XIANJIE_ITEMS.map((x) => [x.id, x])));

export function installXianjieItems(world) {
  if (!world?.protos) return 0;
  let n = 0;
  for (const def of XIANJIE_ITEMS) {
    if (world.protos.has(def.id)) continue;
    world.protos.set(def.id, { ...def, kind: 'item', zone: 'xian' });
    if (world.content?.items && !world.content.items[def.id]) world.content.items[def.id] = { ...def };
    n++;
  }
  return n;
}

export default XIANJIE_ITEMS;
