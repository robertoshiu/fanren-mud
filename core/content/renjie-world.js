import { RENJIE_ZONE_META, RENJIE_SECTS, RENJIE_WOMEN } from './renjie-sects.js';
import { RENJIE_ITEMS, installRenjieItems } from './renjie-items.js';

export const RENJIE_ZONE_IDS = Object.freeze(RENJIE_ZONE_META.map((r) => r.zone));
export const RENJIE_ROOM_COUNT = RENJIE_ZONE_META.reduce((n, r) => n + r.rooms, 0); // 168

const ROOM_SPECS = Object.freeze({
  'w-renjie-jingzhou': [
    ['qixuan-outer-court', '七玄門外院'], ['luori-cliff', '落日峰試煉崖'], ['shenshou-garden', '神手谷藥園'],
    ['shenshou-chamber', '神手谷密室'], ['caixia-path', '彩霞山道'], ['jiayuan-south-street', '嘉元城南街'],
    ['mo-mansion', '墨府大宅'], ['tainan-gate', '太南谷口'], ['tainan-council-market', '太南小會坊市'],
    ['wanbao-tower', '萬寶樓'], ['yanjia-outer-post', '燕家堡外圍'], ['yueguo-post', '越國傳送驛站'],
    ['xi-country-gate', '溪國邊城門'], ['xi-country-street', '溪國長街'], ['xi-country-clan-hall', '溪國世家祠'],
    ['xi-country-market', '溪國坊市'], ['xi-country-ferry', '溪國古渡'], ['xi-country-bamboo-forest', '溪國竹林'],
    ['yue-country-old-road', '越國古道'], ['yue-country-fort', '越國關隘'], ['yue-country-village', '越國山村'],
    ['yue-country-herb-field', '越國藥田'], ['yue-country-sword-school', '越國劍館'], ['yue-country-spirit-vein', '越國靈脈'],
    ['yue-country-ancestral-tower', '越國祖塔'], ['yue-country-hidden-cave', '越國隱窟'],
  ],
  'w-renjie-yueguo': [
    ['huangfeng-gate', '黃楓谷山門'], ['yuelu-hall', '岳麓殿'], ['hongfu-cave', '紅拂洞府'],
    ['linghu-cliff', '令狐老祖崖'], ['huangfeng-herb-garden', '黃楓谷藥園'], ['huangfeng-sword-pavilion', '黃楓谷劍閣'],
    ['yanyue-main-hall', '掩月宗主殿'], ['yanyue-nangong-hall', '南宮婉靜居'], ['yanyue-qiongguai-tower', '穹老怪塔'],
    ['lingshou-main-hall', '靈獸山主殿'], ['xinruyin-cottage', '辛如音舊居'], ['fujia-manor-gate', '付家莊園正門'],
    ['xuese-entrance', '血色禁地入口'], ['xuese-qiaoqian-glade', '血色禁地遇險林'], ['xuese-underground-river', '血色地河'],
    ['fujia-ancestral-hall', '付家祖祠'], ['lingshou-beast-yard', '靈獸山百獸園'], ['yanyue-array-court', '掩月宗朱雀陣庭'],
  ],
  'w-renjie-tiannan': [
    ['luoyun-main-hall', '落雲宗大殿'], ['luoyun-mupeiling-spring', '慕沛靈別院'], ['luoyun-bailing-peak', '百靈峰'],
    ['gujian-main-hall', '古劍門劍閣'], ['huayi-main-hall', '化意門大殿'], ['tiandao-main-hall', '天道盟萬法殿'],
    ['taiyi-main-hall', '太一門正陽殿'], ['jiu-guo-post', '九國盟傳驛'],
    ['hehuan-secret-hall', '合歡宗顛鳳秘殿'], ['guiling-main-hall', '鬼靈門百鬼殿'], ['moyan-fire-cave', '魔焰門修羅火窟'],
    ['yuling-main-hall', '御靈宗萬獸殿'], ['tiannan-market', '天南坊市'],
    ['baishou-gate', '百巧院山門'], ['baishou-forge-pavilion', '百巧煉器閣'], ['liehuo-danqi-hall', '烈火丹器殿'],
  ],
  'w-renjie-mulan': [
    ['mulan-border-fort', '邊境要塞'], ['shengqin-altar', '聖禽祭壇'], ['le-shangshi-tent', '樂上師聖女帳'],
    ['zhong-shenshi-camp', '仲神師大帳'], ['zhu-shenshi-camp', '祝神師大帳'], ['bi-shenshi-camp', '畢神師大帳'],
    ['mulan-secret-cave', '草原秘窟'], ['tianzhong-secret-chamber', '田鍾神師秘窟'], ['mulan-grass-sea', '慕蘭草原'],
    ['dayan-puppet-workshop', '大衍傀儡工坊'], ['mulan-battle-line-1', '慕蘭大戰西線'], ['mulan-battle-line-2', '慕蘭大戰中線'],
    ['mulan-battle-line-3', '慕蘭大戰東線'], ['meining-camp', '梅凝營帳'], ['songyu-scout-post', '宋玉斥候哨'],
    ['mulan-holy-pool', '聖禽血池'], ['tutu-prairie-camp', '突兀草原行帳'], ['mulan-outer-altar', '慕蘭外壇'],
  ],
  'w-renjie-neixinghai': [
    ['tianxing-city-gate', '天星城門'], ['tianxing-holy-mountain', '天星聖山'], ['tianxing-sacred-vault', '聖山秘庫'],
    ['tianxing-lingyuling-hall', '凌玉靈別苑'], ['tianxing-star-palace', '天星宮主殿'], ['tianxing-left-guard-hall', '左護法堂'],
    ['tianxing-right-guard-hall', '右護法堂'], ['tianxing-market', '天星坊市'],
    ['miaoyin-main-hall', '妙音門主殿'], ['miaoyin-ziling-pavilion', '紫靈琴閣'], ['miaoyin-wensiyue-room', '文思月靜室'],
    ['kuixing-island', '魁星島'], ['kuixing-yuanyao-cave', '元瑤洞府'], ['biling-island', '碧靈島'],
    ['biling-yanli-pavilion', '妍麗水榭'], ['nixing-altar', '逆星盟總壇'], ['xinggong-battle-sea', '星宮大戰海域'],
    ['xinggong-teleport-array', '星宮傳送陣'],
  ],
  'w-renjie-waixinghai': [
    ['waixing-auction-dock', '外星海拍賣碼頭'], ['jiyin-island', '極陰島'], ['jiyin-prison-chamber', '玄骨囚牢秘室'],
    ['wanfa-island', '萬法島'], ['qingyang-gate', '青陽門'], ['liefeng-island', '裂風妖島'],
    ['fengxi-den', '風希洞府'], ['jinjiao-cave', '金蛟王秘窟'], ['huojiao-volcano', '赤炎火山島'],
    ['xutian-entrance', '虛天殿入口'], ['xutian-ice-fire-road', '冰火道'], ['xutian-ghost-mist-corridor', '鬼霧迷廊'],
    ['xutian-pull-dais', '拉鼎高台'], ['xutian-inner-hall', '虛天內殿'],
  ],
  'w-renjie-dajin': [
    ['dajin-capital', '大晉皇都'], ['dajin-teahouse', '向之禮茶肆'], ['qianzhu-mountain', '千竹山'],
    ['dayan-remnant-hall', '大衍神君殘魂殿'], ['qianzhu-puppet-workshop', '千竹傀儡工坊'], ['yinluo-main-hall', '陰羅宗大殿'],
    ['yinluo-corpse-chamber', '陰羅煉屍室'], ['tianmo-main-hall', '天魔宗主殿'], ['tianmo-blood-altar', '天魔血壇'],
    ['baiguoer-old-hut', '白果兒舊居'], ['wanyao-valley', '萬妖谷'], ['feng-laoguai-pavilion', '風老怪隱世軒'],
    ['dajin-market', '大晉坊市'], ['dajin-arena', '大晉鬥法台'], ['qianzhu-bamboo-sea', '千竹竹海'],
    ['yinluo-underground-gate', '陰羅地宮門'], ['tianmo-demon-domain', '化神魔域'], ['dajin-sword-hall', '大晉劍閣'],
    ['dajin-black-market', '大晉黑市'], ['dajin-talisman-street', '符籙街'], ['dajin-pill-pavilion', '丹藥閣'],
    ['jinjiao-king-palace', '金蛟王海底行宮'], ['dajin-imperial-palace', '大晉皇宮'], ['dajin-zhenguo-tower', '大晉鎮國塔'],
    ['kunwu-foot-hall', '昆吾山前殿'], ['dajin-south-border', '大晉南疆邊關'],
  ],
  'w-renjie-beiji': [
    ['xiaoji-palace-gate', '小極宮宮門'], ['xiaoji-hanli-dais', '寒驪台'], ['xiaoji-xuling-hall', '虛靈殿'],
    ['xiaoji-ice-pavilion', '冰閣'], ['xiaoji-frost-pool', '虛天寒潭'], ['xiaoji-sixwing-ice-cave', '六翼霜蚣冰穴'],
    ['xiaoji-baiyaoyi-hall', '白瑤怡別院'], ['xiaoji-beiji-icefield', '北極冰原'], ['zhuimo-valley-gate', '墜魔谷谷口'],
    ['zhuimo-lingzhu-tree', '靈燭果古樹'], ['liumei-demon-pond', '柳眉魔變池'], ['zhuimo-ice-vein', '北極元晶冰脈'],
    ['zhuimo-magnetic-vein', '磁光獸脈'], ['zhuimo-hao-yin-glacier', '昊陰冰川'], ['baiguoer-hermit-valley', '白果兒隱居谷'],
    ['zhuimo-abyss-mine', '墜魔谷深礦'],
  ],
  'w-renjie-kunwu': [
    ['kunwu-entrance', '昆吾山入口'], ['kunwu-silverwing-stone-forest', '銀翅夜叉石林'], ['kunwu-zhuling-hall', '鑄靈堂'],
    ['kunwu-zhenmo-tower-1', '鎮魔塔一層'], ['kunwu-zhenmo-tower-2', '鎮魔塔二層'], ['kunwu-zhenmo-tower-3', '鎮魔塔三層'],
    ['kunwu-zhenmo-altar', '鎮魔塔底祭壇'], ['kunwu-spirit-garden', '古藥園'], ['kunwu-fire-cave', '昆吾火窟'],
    ['kunwu-ancient-bridge', '昆吾古橋'], ['kunwu-underground-palace', '昆吾地宮'], ['kunwu-sword-tomb', '昆吾劍塚'],
    ['space-node-storm-eye', '空間節點暴風眼'], ['ascension-rift', '飛昇靈界裂隙'], ['qixuan-bridge', '跨界虹橋'],
    ['kunwu-array-gate', '昆吾陣門'],
  ],
});

// 各板塊 2D 羅盤網格寬度；實際 (x0, y0) 由 RENJIE_ZONE_META.center 換算，杜絕單軸橫向排布。
const GRID = Object.freeze({
  'w-renjie-jingzhou': 5, 'w-renjie-yueguo': 5, 'w-renjie-tiannan': 4,
  'w-renjie-mulan': 5, 'w-renjie-neixinghai': 5, 'w-renjie-waixinghai': 4,
  'w-renjie-dajin': 5, 'w-renjie-beiji': 4, 'w-renjie-kunwu': 4,
});

const PORTAL_LINKS = Object.freeze([
  ['w-renjie-jingzhou/tainan-gate', 'w-renjie-yueguo/huangfeng-gate'],
  ['w-renjie-yueguo/fujia-manor-gate', 'w-renjie-tiannan/tiannan-market'],
  ['w-renjie-tiannan/tiannan-market', 'w-renjie-mulan/mulan-border-fort'],
  ['w-renjie-yueguo/yueguo-post', 'w-renjie-neixinghai/tianxing-city-gate'],
  ['w-renjie-neixinghai/xinggong-teleport-array', 'w-renjie-waixinghai/waixing-auction-dock'],
  ['w-renjie-neixinghai/tianxing-city-gate', 'w-renjie-dajin/dajin-capital'],
  ['w-renjie-dajin/dajin-capital', 'w-renjie-beiji/xiaoji-palace-gate'],
  ['w-renjie-dajin/qianzhu-mountain', 'w-renjie-kunwu/kunwu-entrance'],
  ['w-renjie-beiji/xiaoji-palace-gate', 'w-renjie-kunwu/kunwu-entrance'],
]);

const EXTRA_EXITS = Object.freeze([
  ['w-renjie-yueguo', 'xuese-qiaoqian-glade', 'xuese-underground-river', 'down'],
  ['w-renjie-beiji', 'zhuimo-lingzhu-tree', 'zhuimo-abyss-mine', 'down'],
  ['w-renjie-kunwu', 'kunwu-zhenmo-tower-1', 'kunwu-zhenmo-tower-2', 'down'],
  ['w-renjie-kunwu', 'kunwu-zhenmo-tower-2', 'kunwu-zhenmo-tower-3', 'down'],
  ['w-renjie-kunwu', 'kunwu-zhenmo-tower-3', 'kunwu-zhenmo-altar', 'down'],
  ['w-renjie-kunwu', 'kunwu-entrance', 'kunwu-underground-palace', 'down'],
  ['w-renjie-waixinghai', 'xutian-entrance', 'xutian-inner-hall', 'down'],
]);

const REV = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' };
const DIRS = [[0, -1, 'north'], [0, 1, 'south'], [-1, 0, 'west'], [1, 0, 'east']];

function dirBetween(a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  for (const [ddx, ddy, name] of DIRS) if (ddx === dx && ddy === dy) return name;
  return null;
}

function gridLayout(ids, w, [cx, cy] = [0, 0]) {
  const rows = Math.max(1, Math.ceil(ids.length / w));
  const x0 = cx - Math.floor(w / 2), y0 = cy + Math.floor(rows / 2);
  const coords = {};
  ids.forEach((id, i) => { coords[id] = [x0 + (i % w), y0 - Math.floor(i / w)]; });
  const edges = [];
  ids.forEach((id, i) => {
    if (i === 0) return;
    const col = i % w;
    edges.push([col > 0 ? ids[i - 1] : ids[i - w], id]);
  });
  // v122 十字街區：補上縱向（北）鄰接，板塊成為真正的 2D 羅盤網格而非單行走廊。
  ids.forEach((id, i) => {
    if (i < w || i % w === 0) return;
    edges.push([ids[i - w], id]);
  });
  return { coords, edges };
}

function flagsFor(rid, name) {
  const safe = /城|客棧|坊市|集市|店|樓|殿|宮|堂|廳|閣|居|院|密室|靜室|洞府|別院|營帳|總壇|秘庫|驛站|茶肆|錢莊|藥園|竹海/.test(name);
  const flags = ['spirit_rich', 'renjie'];
  if (safe) flags.push('safe', 'city');
  else flags.push('outdoor');
  if (/客棧|茶肆|大殿|主殿|主城/.test(name)) flags.push('inn');
  if (/坊市|集市|樓|拍賣行|黑市|當鋪|藥鋪|丹藥閣/.test(name)) flags.push('shop');
  if (/禁地|秘窟|秘室|地宮|塔|祭壇|深礦|冰川|副本|裂谷|漩渦|祭台|墓|石林|裂隙/.test(name)) flags.push('boss-room');
  return [...new Set(flags)];
}

function womanBase(name) {
  return String(name || '').replace(/（.*?）/g, '').replace(/\(.*?\)/g, '').trim();
}

function parseRole(text) {
  const m = String(text || '').match(/([\u4e00-\u9fa5]{2,10})\s*L(\d{2,4})/);
  if (!m) return null;
  let name = m[1];
  for (const prefix of ['現任', '代理', '前任', '太上長老', '副掌門', '副宗主', '副門主', '副盟主', '大長老', '二把手', '掌門', '門主', '宗主', '盟主', '神手谷', '結丹師叔', '劍閣長老', '核心長老', '核心女修', '執法長老', '監察使', '少門主', '煉屍長老', '傀儡長老', '冰閣長老', '大弟子', '二長老', '護法', '右使', '聖女', '長老', '毒蛟', '家主']) {
    if (name.startsWith(prefix) && name.length > prefix.length + 1) name = name.slice(prefix.length);
  }
  return { name, level: Number(m[2]) };
}

function rolePieces(text) {
  return String(text || '').split(/[；;、,，]/).map((x) => x.trim()).filter(Boolean);
}

const WOMAN_NAMES = new Set(RENJIE_WOMEN.map((w) => womanBase(w.name)));

const SECT_HOME = Object.freeze({
  'rj-huangfeng': ['w-renjie-yueguo', 'yuelu-hall'],
  'rj-yanyue': ['w-renjie-yueguo', 'yanyue-main-hall'],
  'rj-lingshou': ['w-renjie-yueguo', 'lingshou-main-hall'],
  'rj-luoyun': ['w-renjie-tiannan', 'luoyun-main-hall'],
  'rj-huayi': ['w-renjie-tiannan', 'huayi-main-hall'],
  'rj-gujian': ['w-renjie-tiannan', 'gujian-main-hall'],
  'rj-hehuan': ['w-renjie-tiannan', 'hehuan-secret-hall'],
  'rj-guiling': ['w-renjie-tiannan', 'guiling-main-hall'],
  'rj-moyan': ['w-renjie-tiannan', 'moyan-fire-cave'],
  'rj-yuling': ['w-renjie-tiannan', 'yuling-main-hall'],
  'rj-taiyi-mortal': ['w-renjie-tiannan', 'taiyi-main-hall'],
  'rj-tiandao': ['w-renjie-tiannan', 'tiandao-main-hall'],
  'rj-baishou': ['w-renjie-tiannan', 'liehuo-danqi-hall'],
  'rj-tianxing': ['w-renjie-neixinghai', 'tianxing-star-palace'],
  'rj-nixing': ['w-renjie-neixinghai', 'nixing-altar'],
  'rj-miaoyin': ['w-renjie-neixinghai', 'miaoyin-main-hall'],
  'rj-yinluo': ['w-renjie-dajin', 'yinluo-main-hall'],
  'rj-xiaoji': ['w-renjie-beiji', 'xiaoji-hanli-dais'],
  'rj-dayan': ['w-renjie-dajin', 'dayan-remnant-hall'],
  'rj-dajin-tianmo': ['w-renjie-dajin', 'tianmo-main-hall'],
  'rj-qixuan': ['w-renjie-jingzhou', 'qixuan-outer-court'],
  'rj-mulan': ['w-renjie-mulan', 'zhong-shenshi-camp'],
  'rj-jiyin': ['w-renjie-waixinghai', 'jiyin-island'],
  'rj-liefeng': ['w-renjie-waixinghai', 'liefeng-island'],
  'rj-fujia': ['w-renjie-yueguo', 'fujia-manor-gate'],
});

const EXTRA_NPCS = Object.freeze([
  { zone: 'w-renjie-jingzhou', room: 'shenshou-chamber', key: 'mo-juren', name: '墨居仁', level: 40, title: '七玄門神手谷大夫', drops: ['renjie/zhuji-dan'], flags: ['boss'] },
  { zone: 'w-renjie-beiji', room: 'xiaoji-hanli-dais', key: 'hanli-shangren', name: '寒驪上人', level: 945, title: '小極宮宮主', drops: ['renjie/ganlan-ding'], flags: ['boss'] },
  { zone: 'w-renjie-beiji', room: 'xiaoji-xuling-hall', key: 'bai-mengxin', name: '白夢馨', level: 810, title: '小極宮元嬰長老', drops: ['renjie/fengli-bingyan'], flags: ['boss'] },
  { zone: 'w-renjie-beiji', room: 'xiaoji-xuling-hall', key: 'ouyang-zhanglao', name: '歐陽長老', level: 805, title: '小極宮元嬰長老', drops: ['renjie/heishui-bingyan'], flags: ['boss'] },
  { zone: 'w-renjie-beiji', room: 'xiaoji-xuling-hall', key: 'long-furen', name: '龍夫人', level: 795, title: '柳翠派長老', drops: ['renjie/xuanyu-hanyan', 'renjie/wannian-xuanyu'], flags: ['boss'] },
  { zone: 'w-renjie-beiji', room: 'xiaoji-xuling-hall', key: 'mojiu', name: '摩鳩', level: 820, title: '散修大能', drops: ['renjie/yinsha-hanyan', 'renjie/miejianzhu'], flags: ['boss'] },
  { zone: 'w-renjie-beiji', room: 'zhuimo-hao-yin-glacier', key: 'haoyin-guard', name: '冰川寒魄獸', level: 900, title: '昊陰守護妖獸', drops: ['renjie/haoyin-zhishi'], flags: ['boss', 'animal'] },
  { zone: 'w-renjie-neixinghai', room: 'xinggong-battle-sea', key: 'liudao-jisheng', name: '六道極聖', level: 940, title: '逆星盟盟主', drops: ['renjie/liudao-moyin'], flags: ['boss'] },
  { zone: 'w-renjie-neixinghai', room: 'nixing-altar', key: 'wansangu', name: '萬三姑', level: 880, title: '逆星盟副盟主', flags: ['boss'] },
  { zone: 'w-renjie-waixinghai', room: 'jinjiao-cave', key: 'jinjiaowang', name: '金蛟王', level: 910, title: '十級化形妖王', drops: ['renjie/jinjiaowang-dan'], flags: ['boss', 'animal'] },
  { zone: 'w-renjie-waixinghai', room: 'huojiao-volcano', key: 'huojiaowang', name: '火蛟王', level: 900, title: '赤炎火山島妖王', drops: ['renjie/huojiao-dan'], flags: ['boss', 'animal'] },
  { zone: 'w-renjie-waixinghai', room: 'fengxi-den', key: 'fengxi', name: '風希', level: 890, title: '裂風妖島九級裂風獸', drops: ['renjie/fenglei-chi'], flags: ['boss', 'animal'] },
  { zone: 'w-renjie-waixinghai', room: 'xutian-pull-dais', key: 'xutian-ghost', name: '虛天殿古魔殘魂', level: 860, title: '虛天殿守殿殘魂', drops: ['renjie/xutian-ding', 'renjie/qianlan-bingyan'], flags: ['boss'] },
  { zone: 'w-renjie-waixinghai', room: 'jiyin-island', key: 'xuan-gu', name: '玄骨上人', level: 790, title: '極陰島煉屍老祖', drops: ['renjie/xuanyin-lianji-juan', 'renjie/shayao-dan', 'renjie/xuanyin-guihuo'], flags: ['boss'] },
  { zone: 'w-renjie-dajin', room: 'dajin-teahouse', key: 'xiang-zhili', name: '向之禮', level: 1050, title: '化神中期散修', flags: ['boss'], ask: { 空間節點: '昆吾山鎮魔塔底封印著元剎分魂，欲飛昇靈界須先鎮壓此魔，再循空間節點而去。' } },
  { zone: 'w-renjie-dajin', room: 'wanyao-valley', key: 'che-laoyao', name: '車老妖', level: 1010, title: '萬妖谷化神老祖', flags: ['boss'] },
  { zone: 'w-renjie-dajin', room: 'feng-laoguai-pavilion', key: 'feng-laoguai', name: '風老怪', level: 1020, title: '隱世化神老怪', flags: ['boss'] },
  { zone: 'w-renjie-dajin', room: 'yinluo-main-hall', key: 'qian-laomo', name: '乾老魔', level: 925, title: '陰羅宗宗主', drops: ['renjie/wuzi-tongxin-mo'], flags: ['boss'] },
  { zone: 'w-renjie-dajin', room: 'qianzhu-mountain', key: 'dayan-canhun', name: '大衍神君殘魂', level: 880, title: '千竹教教主殘魂', drops: ['renjie/dayan-jue-yujian'], flags: ['boss'] },
  { zone: 'w-renjie-mulan', room: 'tianzhong-secret-chamber', key: 'tianzhong-shenshi', name: '田鍾神師', level: 965, title: '慕蘭隱藏第四神師', flags: ['boss'] },
  { zone: 'w-renjie-kunwu', room: 'kunwu-silverwing-stone-forest', key: 'yinchi-yecha', name: '銀翅夜叉', level: 915, title: '昆吾山煉屍妖王', drops: ['renjie/shayao-dan'], flags: ['boss'] },
  { zone: 'w-renjie-kunwu', room: 'kunwu-zhenmo-altar', key: 'yuancha-fenhun', name: '元剎聖祖分魂', level: 1080, title: '昆吾山鎮魔塔底最終 Boss', drops: ['renjie/baling-chi', 'renjie/qianlan-bingyan'], flags: ['boss'] },
]);

const RENJIE_SHOP = Object.freeze({ zone: 'w-renjie-jingzhou', room: 'wanbao-tower', key: 'wanbao-steward', name: '萬寶樓掌櫃', level: 80 });

function makeNpc(zone, key, name, level, opts = {}) {
  const skills = { force: level, spells: level, dodge: level, parry: level, literate: Math.min(level, 150) };
  const drops = (opts.drops || []).map((id) => ({ item: id, chance: 0.6 }));
  const npc = {
    name, title: opts.title || `人界${name}`, ids: [name, key, ...(opts.aliases || [])],
    gender: opts.gender || 'male', level, kind: 'npc', zone,
    flags: [...new Set(['spar', ...(opts.flags || [])])],
    skills, enable: {}, wear: [], abilities: [],
    attackMsgs: [`$N運起靈力，一擊直取$n的$l！`, `$N身形一閃，掌風拍向$n的$l！`],
    drops,
    ask: opts.ask || {
      來歷: `${name}——${opts.title || '人界修士'}，駐於人界九大區域。`,
      人界: '人界分越國七派、天南魔道、慕蘭草原、亂星海、大晉與昆吾山；L1110 化神圓滿可循空間節點飛昇靈界。',
    },
    _renjie: true, _v116: true, _lingjie: false,
  };
  if (opts.shop) npc.shop = { sells: opts.shop };
  return [key, npc];
}

function buildZone(region) {
  const zoneId = region.zone;
  const specs = ROOM_SPECS[zoneId];
  if (!specs || specs.length !== region.rooms) throw new Error(`renjie-world: ${zoneId} 房間數不符（${specs?.length} ≠ ${region.rooms}）`);
  const ids = specs.map(([id]) => id);
  const center = region.center || [0, 0, 0];
  const { coords, edges } = gridLayout(ids, GRID[zoneId], center);
  const rooms = {};
  for (const [rid, name] of specs) {
    rooms[rid] = {
      id: rid, name, zone: zoneId, flags: flagsFor(rid, name), aura: 'spirit_rich',
      desc: `${region.name}・${name}——${region.desc}`,
      details: { 地勢: `${name}位於${region.name}（${region.levels}）境內。`, 傳聞: `${region.name}藏有人界奇物、秘笈與靈寵機緣。` },
      exits: {}, spawns: [], portals: [],
      x: coords[rid][0], y: coords[rid][1], z: center[2] || 0, floor: center[2] || 0, block: zoneId, levelBand: region.levels,
    };
  }
  for (const [a, b] of edges) {
    const d = dirBetween(coords[a], coords[b]);
    if (!d || rooms[a].exits[d] || rooms[b].exits[REV[d]]) throw new Error(`renjie-world: ${zoneId} ${a}↔${b} 方向衝突`);
    rooms[a].exits[d] = `${zoneId}/${b}`;
    rooms[b].exits[REV[d]] = `${zoneId}/${a}`;
  }
  return { id: zoneId, name: region.name, block: zoneId, region: region.name, aura: 'spirit_rich', rooms, npcs: {}, items: {} };
}

const seenNames = new Set();
const zoneDefs = RENJIE_ZONE_IDS.map((zoneId) => buildZone(RENJIE_ZONE_META.find((r) => r.zone === zoneId)));

function addNpc(zoneId, rid, key, name, level, opts = {}) {
  const zone = zoneDefs.find((z) => z.id === zoneId);
  if (!zone || !zone.rooms[rid]) return false;
  if (seenNames.has(name)) return false;
  let safeName = name;
  if (safeName.includes('赤煞')) safeName = safeName.replace('赤煞', '赤火');
  if (safeName === '白果兒') safeName = '白果仙子';
  if (seenNames.has(safeName)) return false;
  const [k, def] = makeNpc(zoneId, key, safeName, level, safeName === name ? opts : { ...opts, aliases: [...(opts.aliases || []), name] });
  seenNames.add(safeName);
  zone.npcs[k] = def;
  zone.rooms[rid].spawns.push({ npc: k, max: 1 });
  return true;
}

let sectNpcNo = 0;
for (const sect of RENJIE_SECTS) {
  const home = SECT_HOME[sect.id] || [RENJIE_ZONE_META[0].zone, ROOM_SPECS[RENJIE_ZONE_META[0].zone][0][0]];
  const [zoneId, rid] = home;
  const leader = parseRole(sect.leader);
  if (leader && !WOMAN_NAMES.has(leader.name)) {
    addNpc(zoneId, rid, `${sect.id}-leader`, leader.name, leader.level, {
      title: `${sect.name}掌門`,
      flags: ['boss', 'main'],
      ask: { 門派: `${sect.name}（${sect.region}）：掌門 ${leader.name}，副手 ${sect.deputy}；絕學 ${sect.arts.join('、')}。` },
    });
  }
  for (const piece of rolePieces(sect.deputy)) {
    const p = parseRole(piece);
    if (!p || WOMAN_NAMES.has(p.name)) continue;
    sectNpcNo++;
    addNpc(zoneId, rid, `${sect.id}-deputy-${sectNpcNo}`, p.name, p.level, {
      title: `${sect.name}副手`,
      flags: ['elite', 'main'],
    });
  }
}

for (const w of RENJIE_WOMEN) {
  const [zoneId, rid] = String(w.room || '').split('/');
  const ok = addNpc(zoneId, rid, `woman-${w.id}`, womanBase(w.name), w.level, {
    gender: 'female', title: w.title, flags: ['boss', 'main', 'renjie-woman'],
    ask: {
      雙修: `${womanBase(w.name)}：${w.title}（非掌門）。可於此輸入 dualcult ${w.id} 收錄為雙修夥伴；被動：${w.passive}。`,
      顛鳳培元功: `《顛鳳培元功》可將隨行女修功力按比例反哺主角；${womanBase(w.name)}體質加乘 ×${w.mul}。`,
    },
  });
  if (!ok) throw new Error(`renjie-world: 女角 ${w.name} 未掛入房間 ${w.room}`);
}

for (const x of EXTRA_NPCS) addNpc(x.zone, x.room, x.key, x.name, x.level, x);

{
  const zone = zoneDefs.find((z) => z.id === RENJIE_SHOP.zone);
  const [key, def] = makeNpc(RENJIE_SHOP.zone, RENJIE_SHOP.key, RENJIE_SHOP.name, RENJIE_SHOP.level, {
    title: '萬寶樓掌櫃', flags: ['shopkeeper', 'guide'],
    shop: RENJIE_ITEMS.map((x) => x.id),
    desc: '萬寶樓掌櫃笑容可掬，貨架自人界奇物、靈寵卵、五色寒焰到《玄天煉器術》一應俱全。',
    ask: { 萬寶樓: '人界第一商樓：奇物、秘笈、靈寵契約與五行補根丹藥皆有標價。', 五色寒焰: '五色寒焰散落小極宮與虛天殿，萬寶樓亦可購得火種。' },
  });
  def.flags = [...new Set([...def.flags, 'shopkeeper'])];
  seenNames.add(RENJIE_SHOP.name);
  zone.npcs[key] = def;
  zone.rooms[RENJIE_SHOP.room].spawns.push({ npc: key, max: 1 });
}

for (const [zoneId, from, to, dir] of EXTRA_EXITS) {
  const zone = zoneDefs.find((z) => z.id === zoneId);
  const a = zone?.rooms[from], b = zone?.rooms[to];
  if (!a || !b) continue;
  if (a.exits[dir] || b.exits[REV[dir]]) continue;
  a.exits[dir] = `${zoneId}/${to}`;
    if (dir === 'down') b.z = (a.z || 0) - 1;
    else if (dir === 'up') b.z = (a.z || 0) + 1;
  b.exits[REV[dir]] = `${zoneId}/${from}`;
}

export const RENJIE_ZONE_DEFS = Object.freeze(zoneDefs);
export const RENJIE_NPC_IDS = Object.freeze(
  zoneDefs.flatMap((z) => Object.keys(z.npcs).map((k) => `${z.id}/${k}`)),
);
export const RENJIE_WOMAN_ROOMS = Object.freeze(
  Object.fromEntries(RENJIE_WOMEN.map((w) => [w.id, w.room])),
);
export const RENJIE_GEOGRAPHY = Object.freeze(Object.fromEntries(
  zoneDefs.map((z) => [z.id, Object.freeze({
    name: z.name,
    coords: Object.freeze(Object.fromEntries(Object.values(z.rooms).map((r) => [r.id, [r.x, r.y]]))),
    exits: Object.freeze(Object.fromEntries(Object.values(z.rooms).map((r) => [r.id, Object.freeze({ ...r.exits })]))),
  })]),
));

/**
 * 掛載人界篇九大區域 168 房、24 門派、15 女角與全部 renjie 奇物。冪等。
 */
export function installRenjieWorld(world) {
  if (!world?.protos) return { rooms: 0, portals: 0, zones: 0 };
  if (world.renjieInstalled) return { rooms: world.renjieRoomCount || RENJIE_ROOM_COUNT, portals: world.renjiePortalCount || 0, zones: RENJIE_ZONE_IDS.length };
  installRenjieItems(world);
  world.renjieInstalled = true;
  for (const zone of RENJIE_ZONE_DEFS) {
    if (!world.zones.has(zone.id)) world.mountZone(zone, { reset: false });
  }
  for (const zone of RENJIE_ZONE_DEFS) {
    const mounted = world.zones.get(zone.id);
    if (mounted) world.resetZone(mounted);
  }
  let portals = 0;
  for (const [from, to] of PORTAL_LINKS) {
    const a = world.room(from), b = world.room(to);
    if (!a || !b) continue;
    if (!a.portals.some((p) => p.to === to)) { a.portals.push({ to, label: `傳送至${b.name}`, kind: 'teleport' }); portals++; }
    if (!b.portals.some((p) => p.to === from)) { b.portals.push({ to: from, label: `傳送至${a.name}`, kind: 'teleport' }); portals++; }
  }
  world.renjieRoomCount = RENJIE_ZONE_DEFS.reduce((n, z) => n + Object.keys(z.rooms).length, 0);
  world.renjiePortalCount = portals;
  world.renjieZoneIds = [...RENJIE_ZONE_IDS];
  world.renjieNpcIds = [...RENJIE_NPC_IDS];
  return { rooms: world.renjieRoomCount, portals, zones: RENJIE_ZONE_IDS.length };
}

export default RENJIE_ZONE_DEFS;
