// 《凡人修仙傳・人界篇》19 個可拜師門派、19 位掌門、54 位模擬玩家（v94）。
// 本檔只放資料，不 import 其他 content，避免 realms ↔ sects 的循環 import。
// 由 realms.js 併入 FAMILIES、sects.js 併入 SECT_FAMILIES／SECT_MASTERS、sims.js 併入 SIM_SECTS。

import { FANREN_SECT_FAMILIES } from './fanren-sect-families.js';
export { FANREN_SECT_FAMILIES };

// 19 位入門師父（rank 1）：{ family, npc, room, level, cat, extraTeaches }。
// installSects 會自動把 force／cat／parry／dodge／literate 與 extraTeaches 寫入 master.teaches。
export const FANREN_SECT_MASTERS = [
  { family: 'fr-huangfeng', npc: 'w-fanren-human/li-huayuan', room: 'w-fanren-human/huangfeng-hall', level: 520, cat: 'sword', extraTeaches: { 'qingyuan-jianjue': 520, 'bixie-shenlei': 520, 'dageng-jianzhen': 520 } },
  { family: 'fr-yanyue', npc: 'w-fanren-human/nangong-wan', room: 'w-fanren-human/yanyue-gate', level: 860, cat: 'sword', extraTeaches: { 'sunv-lunhui': 860 } },
  { family: 'fr-lingshou', npc: 'w-fanren-human/zhongwu-zhanglao', room: 'w-fanren-human/tainan-market', level: 510, cat: 'unarmed', extraTeaches: { 'yuling-qushou': 510 } },
  { family: 'fr-luoyun', npc: 'w-fanren-human/lv-luo', room: 'w-fanren-human/luoyun-gate', level: 730, cat: 'sword', extraTeaches: { 'baimai-lianbao': 730 } },
  { family: 'fr-huayi', npc: 'w-fanren-human/wei-wuya', room: 'w-fanren-human/zhenmo-hall', level: 920, cat: 'unarmed', extraTeaches: { 'huayi-shengong': 920 } },
  { family: 'fr-gujian', npc: 'w-fanren-human/jianyuan-zhanglao', room: 'w-fanren-human/kunwu-forge', level: 710, cat: 'sword', extraTeaches: { 'wanjian-guiyi': 710, 'dageng-jianzhen': 710 } },
  { family: 'fr-hehuan', npc: 'w-fanren-human/hehuan-laomo', room: 'w-fanren-human/zhenmo-hall', level: 920, cat: 'unarmed', extraTeaches: { 'hongfen-kulou': 920 } },
  { family: 'fr-guiling', npc: 'w-fanren-human/wang-tiangu', room: 'w-fanren-human/yinluo-altar', level: 740, cat: 'spells', extraTeaches: { 'xueling-dafa': 740 } },
  { family: 'fr-moyan', npc: 'w-fanren-human/moyan-zhanglao', room: 'w-fanren-human/zhenmo-hall', level: 730, cat: 'spells', extraTeaches: { 'moyan-zhenhuo': 730 } },
  { family: 'fr-yuling', npc: 'w-fanren-human/dongmen-tu', room: 'w-fanren-human/blood-woods', level: 750, cat: 'unarmed', extraTeaches: { 'lingchong-peiyu': 750 } },
  { family: 'fr-taiyi', npc: 'w-fanren-human/zhiyang-shangren', room: 'w-fanren-human/zhenmo-hall', level: 920, cat: 'unarmed', extraTeaches: { 'taiyi-chunyang': 920 } },
  { family: 'fr-wanfa', npc: 'w-fanren-human/wanfa-zhanglao', room: 'w-fanren-human/zhenmo-hall', level: 720, cat: 'spells', extraTeaches: { 'wuxing-wanfa': 720 } },
  { family: 'fr-tianxing', npc: 'w-fanren-human/tianxing-shuangsheng', room: 'w-fanren-human/shengshan-foot', level: 930, cat: 'sword', extraTeaches: { 'yuanci-shenguang': 930 } },
  { family: 'fr-nixing', npc: 'w-fanren-human/liudao-jisheng', room: 'w-fanren-human/nixing-camp', level: 940, cat: 'spells', extraTeaches: { 'liuji-zhenmo': 940 } },
  { family: 'fr-miaoyin', npc: 'w-fanren-human/ziling-xianzi', room: 'w-fanren-human/miaoyin-post', level: 840, cat: 'spells', extraTeaches: { 'yinlv-shenshi': 840 } },
  { family: 'fr-yinluo', npc: 'w-fanren-human/qian-laomo', room: 'w-fanren-human/yinluo-altar', level: 925, cat: 'spells', extraTeaches: { 'yinluo-shehun': 925 } },
  { family: 'fr-xiaoji', npc: 'w-fanren-human/hanli-shangren', room: 'w-fanren-human/hanli-hall', level: 945, cat: 'sword', extraTeaches: { 'hansui-xuanbing': 945 } },
  { family: 'fr-dayan', npc: 'w-fanren-human/dayan-canhun', room: 'w-fanren-human/kunwu-forge', level: 880, cat: 'spells', extraTeaches: { 'dayan-jue': 880 } },
  { family: 'fr-tianmo', npc: 'w-fanren-human/hulaoguai', room: 'w-fanren-human/dajin-market', level: 1035, cat: 'spells', extraTeaches: { 'fansheng-zhenmo': 1035 } },
];

// installSectItems 對每位 rank1 入門師父要求 MASTER_GEAR；由 fanren-world.js 併入 sect-items 的 MASTER_GEAR（不另改 sect-items.js）。
export const FANREN_MASTER_GEAR = Object.fromEntries(FANREN_SECT_MASTERS.map((m) => [
  m.npc, { carry: [`fr-${m.npc.split('/')[1]}-token`] },
]));

// 凡人修仙各掌門駐地與主要安全房的休息處（併入 SECT_LODGES，讓 v18／v36 的「師父房間兩步內有休息處」成立）。
export const FANREN_SECT_LODGES = {
  'w-fanren-human/qixuan-back': { kind: 'sect', place: '七玄門後山的石亭' },
  'w-fanren-human/huangfeng-hall': { kind: 'sect', place: '黃楓谷執事堂的廂房' },
  'w-fanren-human/tainan-market': { kind: 'sect', place: '太南小會坊市的客棧' },
  'w-fanren-human/yanyue-gate': { kind: 'sect', place: '掩月宗山門的靜室' },
  'w-fanren-human/luoyun-gate': { kind: 'sect', place: '落雲宗山門的客舍' },
  'w-fanren-human/zhenmo-hall': { kind: 'sect', place: '天南正魔盟議事廳的偏院' },
  'w-fanren-human/kunwu-forge': { kind: 'sect', place: '崑吾山鑄靈堂的休息石室' },
  'w-fanren-human/yinluo-altar': { kind: 'sect', place: '陰羅宗分壇的暗室' },
  'w-fanren-human/blood-woods': { kind: 'sect', place: '血色禁地外圍的獵人棚' },
  'w-fanren-human/shengshan-foot': { kind: 'sect', place: '聖山腳的迎客亭' },
  'w-fanren-human/nixing-camp': { kind: 'sect', place: '逆星盟暗樁的石室' },
  'w-fanren-human/miaoyin-post': { kind: 'sect', place: '妙音門畫舫的客艙' },
  'w-fanren-human/hanli-hall': { kind: 'sect', place: '小極宮寒驪大殿的暖閣' },
  'w-fanren-human/dajin-market': { kind: 'sect', place: '大晉皇城坊市的客棧' },
  'w-fanren-human/kuixing-isle': { kind: 'sect', place: '魁星島坊市的客棧' },
  'w-fanren-human/tianxing-city': { kind: 'sect', place: '天星城的客棧' },
  'w-fanren-human/feisheng-rift': { kind: 'sect', place: '飛昇台旁的靜室' },
};

// 54 位新模擬玩家：16 派 ×3 人＋小極宮／大衍宗／大晉天魔宗 ×2 人 = 54。
const SIM_MEMBERS = {
  'fr-huangfeng': ['宋青崖', '顧長風', '葉知秋'],
  'fr-yanyue': ['蘇淺雪', '白露霜', '柳含煙'],
  'fr-lingshou': ['熊百川', '花翎兒', '石破山'],
  'fr-luoyun': ['程望舒', '段雲飛', '江晚照'],
  'fr-huayi': ['厲無咎', '墨千機', '唐九淵'],
  'fr-gujian': ['劍無塵', '葉孤鳴', '秦照雪'],
  'fr-hehuan': ['舞傾城', '花弄影', '柳如眉'],
  'fr-guiling': ['陰九幽', '鬼七煞', '冥無常'],
  'fr-moyan': ['炎赤霄', '火修羅', '赤練兒'],
  'fr-yuling': ['靈狐兒', '萬獸生', '莫敢當'],
  'fr-taiyi': ['陽無極', '玄真子', '火玲瓏'],
  'fr-wanfa': ['法無邊', '司空玄', '公孫明'],
  'fr-tianxing': ['星垂野', '月流霜', '南宮星'],
  'fr-nixing': ['逆天行', '六道子', '暗夜行者'],
  'fr-miaoyin': ['水清音', '琴無弦', '笛生煙'],
  'fr-yinluo': ['夜羅剎', '血無痕', '陰無常'],
  'fr-xiaoji': ['寒江雪', '冰琉璃'],
  'fr-dayan': ['衍天道', '千竹生'],
  'fr-tianmo': ['玄魔子', '厲血衣'],
};

// family → 主修攻擊類別、對應鎮派武學（sim.extra 與 manual 用）。
const SIM_ART = {
  'fr-huangfeng': ['sword', 'qingyuan-jianjue', 'common/steel-sword'],
  'fr-yanyue': ['sword', 'sunv-lunhui', 'common/steel-sword'],
  'fr-lingshou': ['unarmed', 'yuling-qushou', 'common/knuckles'],
  'fr-luoyun': ['sword', 'baimai-lianbao', 'common/steel-sword'],
  'fr-huayi': ['unarmed', 'huayi-shengong', 'common/knuckles'],
  'fr-gujian': ['sword', 'wanjian-guiyi', 'common/steel-sword'],
  'fr-hehuan': ['unarmed', 'hongfen-kulou', 'common/knuckles'],
  'fr-guiling': ['spells', 'xueling-dafa', 'common/wand'],
  'fr-moyan': ['spells', 'moyan-zhenhuo', 'common/wand'],
  'fr-yuling': ['unarmed', 'lingchong-peiyu', 'common/knuckles'],
  'fr-taiyi': ['unarmed', 'taiyi-chunyang', 'common/knuckles'],
  'fr-wanfa': ['spells', 'wuxing-wanfa', 'common/wand'],
  'fr-tianxing': ['sword', 'yuanci-shenguang', 'common/steel-sword'],
  'fr-nixing': ['spells', 'liuji-zhenmo', 'common/wand'],
  'fr-miaoyin': ['spells', 'yinlv-shenshi', 'common/wand'],
  'fr-yinluo': ['spells', 'yinluo-shehun', 'common/wand'],
  'fr-xiaoji': ['sword', 'hansui-xuanbing', 'common/steel-sword'],
  'fr-dayan': ['spells', 'dayan-jue', 'common/wand'],
  'fr-tianmo': ['spells', 'fansheng-zhenmo', 'common/wand'],
};

const GENDERS = {};

export const FANREN_SIM_SECTS = Object.entries(SIM_MEMBERS).map(([family, names]) => {
  const f = FANREN_SECT_FAMILIES[family];
  const [cat, art, weapon] = SIM_ART[family];
  const [bookSkill, bookId] = family === 'fr-huangfeng'
    ? [art, `${art}-manual`]
    : [art, `${art}-manual`];
  return {
    id: family,
    zone: 'w-fanren-human',
    zones: ['w-fanren-human'],
    levels: [180, 1080],
    name: f.name,
    force: f.force,
    cat,
    weapon,
    wear: ['common/robe'],
    manual: `w-fanren-human/${bookId}`,
    bonusDrops: [{ item: `w-fanren-human/${family}-token`, chance: 0.15 }],
    extra: { [cat]: art, parry: art },
    members: names.map((name, i) => ({
      key: `m${i + 1}`, name, eng: `${family.replace(/^fr-/, '')}${i + 1}`.replace(/-/g, ''),
      gender: (/\u5973|兒|娘|雪|霜|煙|影|眉|城|雨|星|花|月|音|弦|璃|雪|衣|羅|剎|狐|玲瓏|淺|含|晚|照|清|無塵|孤鳴|照雪|青崖|長風|知秋|百川|破山|望舒|雲飛|九淵|無咎|千機|七煞|無常|赤霄|修羅|練兒|獸生|敢當|無極|真子|無邊|司空|公孫|垂野|流霜|天行|道子|夜梟|無痕|江雪|天道|竹生|魔子|血衣/.test(name)) ? 'female' : 'male',
    })),
  };
});
