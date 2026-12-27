// QUEST_D：主線「星墜之子」、師門任務、懸賞榜；各種事件鉤子。

import { swallow } from '../optional.js';
import { FAMILIES } from '../realms.js';
import { RENJIE_MAINLINE, RENJIE_BOUNTIES } from '../content/renjie-stories.js';
import * as XIANJIE_STORIES from '../content/xianjie-stories.js';
import { STORY_EVENTS, STORY_GROUPS, STORY_EVENT_BY_ID, storyEventLabel } from '../content/xianjie-stories.js';

const match = (topic, keys) => keys.split('|').some((k) => k === topic || k.toLowerCase() === String(topic).toLowerCase());
const ERRAND_CHANCE = 0.3;
const CONTACT_GAP = 25;

// v124 三界分區：依玩家所在房間 zone 前綴（w-renjie-／w-lingjie-／w-xianjie-）判定位面；
// 房間尚未定位時退回 p.fanren.lingjie.origin 與 p.origin；共享舊世界（非純靈界）無法判定時回 null。
export function planeOfZone(zoneId) {
  const z = String(zoneId || '');
  if (z.startsWith('w-renjie-')) return 'renjie';
  if (z.startsWith('w-lingjie-')) return 'lingjie';
  if (z.startsWith('w-xianjie-')) return 'xianjie';
  return null;
}

function planeOfPlayerIn(p, world = null) {
  let zone = '';
  try { zone = p?.room?.()?.zone || ''; } catch (err) { swallow('quest.planeOfPlayerIn', err); zone = ''; }
  const zp = planeOfZone(zone);
  if (zp) return zp;
  const lo = p?.fanren?.lingjie?.origin;
  if (lo === 'renjie') return 'renjie';
  if (lo === 'xian') return 'xianjie';
  if (lo && ['local', 'ascended', 'import'].includes(lo)) return 'lingjie';
  const po = String(p?.origin || '');
  if (po === 'fanren-renjie') return 'renjie';
  if (po === 'fanren-xianjie') return 'xianjie';
  if (/^fanren-(?:ascended|mortal|import)$/.test(po)) return 'lingjie';
  return world?.pureLingjie ? 'lingjie' : null;
}

// 師門 family 前綴分流：rj- 人界／lj- 靈界／xian- 仙界；其他（共享舊世界門派）回 null。
export function sectFamilyPlane(family) {
  const f = String(family || '');
  if (f.startsWith('rj-')) return 'renjie';
  if (f.startsWith('lj-')) return 'lingjie';
  if (f.startsWith('xian-')) return 'xianjie';
  return null;
}

// 純靈界獨立單機版（無舊星團／人界 NPC）專用的靈界師門差事與擊殺池。
// 依門派／所屬大陸／種族拆分專屬任務池，並以兩層去重排除其他門派進行中與剛完成的目標。
const LINGJIE_SECT_GROUPS = Object.freeze({
  'lj-tianyuan-outer': 'human-outer',
  'lj-taiyi': 'human-outer',
  'lj-xiaoji': 'human-outer',
  'lj-dayan': 'human-outer',
  'lj-tianmo': 'human-outer',
  'lj-wanyaogu': 'demon',
  'lj-tianling': 'demon',
  'lj-hualingge': 'spirit',
  'lj-linghuang': 'spirit',
  'lj-qingmingwei': 'tianyuan',
  'lj-baizao': 'tianyuan',
  'lj-shengdao': 'tianyuan',
  'lj-juyuan': 'clans',
  'lj-tianpeng': 'clans',
  'lj-wuguang': 'clans',
  'lj-tianlei': 'leiming',
  'lj-xuegumen': 'xuetian',
  'lj-tianyun': 'xuetian',
  'lj-zhenling': 'wilds',
  'lj-shenshi': 'wilds',
  'lj-qingyuan': 'mojie',
  'lj-niepan': 'mojie',
});

const PURE_LINGJIE_ERRANDS = [
  // 人族外城四宗
  { id: 'lj-collect-lingcao', kind: 'collect', min: 0, max: 700,
    groups: ['human-outer', 'tianyuan'],
    item: 'w-lingjie-tianyuan/lingjie-lingcao', name: '天淵靈草', unit: '株', count: 3,
    hintRoom: 'w-lingjie-mortal/spirit-herb-fields',
    text: '近來靈田靈鼠糟蹋藥圃，你去取三株靈草回來，本門自有煉丹用途。' },
  { id: 'lj-collect-temper-powder', kind: 'collect', min: 0, max: 460,
    groups: ['human-outer'], families: ['lj-tianmo', 'lj-tianyuan-outer', 'lj-taiyi'],
    item: 'w-lingjie-mortal/mortal-temper-powder', name: '凡階淬體藥散', unit: '包', count: 2,
    hintRoom: 'w-lingjie-mortal/outer-rogue-market',
    text: '外門新進弟子正要打磨根基，你替本門帶回兩包凡階淬體藥散。' },
  { id: 'lj-collect-lingmu-jing', kind: 'collect', min: 0, max: 665,
    groups: ['human-outer', 'tianyuan', 'spirit'],
    item: 'w-lingjie-mortal/lingmu-jing', name: '靈木精', unit: '份', count: 2,
    hintRoom: 'w-lingjie-mortal/qingxi-herb-valley',
    text: '本門煉製機關木傀與溫養法器正缺靈木精，你去青溪採藥谷一帶尋兩份回來。' },
  { id: 'lj-collect-xuantie-jing', kind: 'collect', min: 100, max: 986,
    groups: ['human-outer', 'tianyuan', 'clans'],
    item: 'w-lingjie-mortal/xuantie-jing', name: '玄鐵晶', unit: '枚', count: 2,
    hintRoom: 'w-lingjie-mortal/low-spirit-mine',
    text: '千機傀儡與飛劍溫養少不了玄鐵晶，你去低階靈礦洞帶回兩枚。' },
  // 妖族
  { id: 'lj-collect-beast-hide', kind: 'collect', min: 0, max: 700,
    groups: ['demon', 'human-outer', 'clans'],
    item: 'common/beast-hide', name: '獸皮', unit: '張', count: 3,
    hintRoom: 'w-lingjie-mortal/spirit-beast-woods',
    text: '要縫製護具與戰旗，缺三張妖獸皮。你去靈獸林地獵來，算你一件功勞。' },
  { id: 'lj-collect-low-blood', kind: 'collect', min: 0, max: 460,
    groups: ['demon', 'xuetian'],
    item: 'w-lingjie-mortal/low-demon-blood', name: '低階妖血', unit: '瓶', count: 2,
  hintRoom: 'w-lingjie-mojie/wanyao-valley-outer',
    text: '妖血淬體池即將開池，本門需兩瓶低階妖血作藥引，去萬妖谷外谷取來。' },
  { id: 'lj-collect-mid-blood', kind: 'collect', min: 300, max: 1100,
    groups: ['demon', 'xuetian', 'clans'],
    item: 'w-lingjie-mortal/mid-demon-blood', name: '中階妖血', unit: '瓶', count: 2,
    hintRoom: 'w-lingjie-mortal/spirit-beast-deep',
    text: '內門弟子衝擊淬體瓶頸，你替本門帶回兩瓶中階妖血。' },
  // 靈族／天淵／百造
  { id: 'lj-collect-lingxi', kind: 'collect', min: 250, max: 2026,
    groups: ['spirit', 'tianyuan', 'leiming', 'clans', 'mojie'],
    item: 'common/lingxi-crystal', name: '靈汐晶', unit: '塊', count: 2,
    hintRoom: 'w-lingjie-mortal/low-spirit-mine-deep',
    text: '大陣運轉與法寶溫養正缺靈汐晶，你去靈礦深處或各族坊市尋兩塊回來。' },
  { id: 'lj-collect-diyuan-yaodan', kind: 'collect', min: 900, max: 1500,
    groups: ['tianyuan', 'mojie'],
    item: 'w-lingjie-tianyuan/diyuan-yaodan', name: '地淵妖丹', unit: '枚', count: 1,
  hintRoom: 'w-lingjie-leiming/diyuan-lair',
    text: '青冥衛與百造閣皆需地淵妖丹鎮壓陰煞與煉製靈心，你入地淵妖巢取一枚回來。' },
  // 雷鳴
  { id: 'lj-collect-thunder-crystal', kind: 'collect', min: 650, max: 2026,
    groups: ['leiming', 'tianyuan', 'clans'],
    item: 'w-lingjie-leiming/thunder-crystal', name: '天雷晶', unit: '枚', count: 1,
    hintRoom: 'w-lingjie-leiming/thousand-thunder-outer',
    text: '雷陣將啟，去千雷谷收集一枚天雷晶回來淬鍊法印。' },
  // 血天
  { id: 'lj-collect-xuehai-crystal', kind: 'collect', min: 900, max: 2026,
    groups: ['xuetian'],
    item: 'w-lingjie-xuetian/xuehai-spirit-crystal', name: '血海靈晶', unit: '枚', count: 1,
    hintRoom: 'w-lingjie-xuetian/blood-sea-spirit-vein',
    text: '本門布設晶陣與煉血急需血海靈晶，去血海靈脈取一枚回來。' },
  // 高階／蠻荒／魔劫
  { id: 'lj-collect-high-blood', kind: 'collect', min: 987, max: 1750,
    groups: ['wilds', 'demon', 'xuetian', 'clans'],
    item: 'w-lingjie-mortal/high-demon-blood', name: '高階妖血', unit: '瓶', count: 2,
    hintRoom: 'w-lingjie-wilds/miasma-swamp-outer',
    text: '聖軀淬煉正缺高階妖血，去蠻荒一帶取兩瓶回來。' },
  { id: 'lj-collect-supreme-blood', kind: 'collect', min: 1500, max: 2026,
    groups: ['wilds', 'mojie', 'spirit'],
    item: 'w-lingjie-mortal/supreme-demon-blood', name: '頂階妖血', unit: '瓶', count: 1,
    hintRoom: 'w-lingjie-wilds/wilds-market-camp',
    text: '大戰在即，本門需要一瓶頂階妖血穩固真靈法相與不滅法體。' },
  { id: 'lj-collect-niepan-mojing', kind: 'collect', min: 1500, max: 2026,
    groups: ['mojie'],
    item: 'w-lingjie-mojie/niepan-mojing', name: '涅槃魔晶', unit: '枚', count: 1,
    hintRoom: 'w-lingjie-mojie/nirvana-palace',
    text: '前線戰陣耗損劇烈，替本門帶回一枚涅槃魔晶。' },
];

const PURE_LINGJIE_SECT_TARGETS = [
  // ── 人族外城四宗分脈（依宗門特色區分） ──
  { target: 'w-lingjie-mortal/grain-sparrow', name: '偷穀山雀', min: 0, max: 40, unit: '隻', verb: '驅逐', groups: ['human-outer'], families: ['lj-tianyuan-outer'] },
  { target: 'w-lingjie-mortal/young-spirit-rat', name: '幼年靈鼠', min: 0, max: 55, unit: '隻', verb: '驅趕', groups: ['human-outer'], families: ['lj-tianyuan-outer', 'lj-taiyi'] },
  { target: 'w-lingjie-mortal/bamboo-green-snake', name: '竹林青蛇', min: 8, max: 80, unit: '條', verb: '清剿', groups: ['human-outer'], families: ['lj-taiyi', 'lj-xiaoji'] },
  { target: 'w-lingjie-mortal/grass-thief-dog', name: '偷草野犬', min: 10, max: 90, unit: '隻', verb: '驅趕', groups: ['human-outer'], families: ['lj-tianyuan-outer', 'lj-dayan'] },
  { target: 'w-lingjie-mortal/wild-boar', name: '野山豬', min: 18, max: 120, unit: '頭', verb: '獵殺', groups: ['human-outer'], families: ['lj-tianmo', 'lj-tianyuan-outer'] },
  { target: 'w-lingjie-mortal/lingtian-shushu', name: '靈田靈鼠', min: 20, max: 160, unit: '隻', verb: '驅除', groups: ['human-outer'], families: ['lj-tianyuan-outer'] },
  { target: 'w-lingjie-mortal/bandit-chief', name: '流竄山匪頭目', min: 35, max: 180, unit: '名', verb: '緝殺', groups: ['human-outer'], families: ['lj-tianyuan-outer', 'lj-taiyi'] },
  { target: 'w-lingjie-mortal/qing-pattern-viper', name: '青紋毒蛇', min: 50, max: 220, unit: '條', verb: '清剿', groups: ['human-outer'], families: ['lj-taiyi', 'lj-xiaoji'] },
  { target: 'w-lingjie-mortal/spring-water-sprite', name: '靈泉水精', min: 65, max: 250, unit: '隻', verb: '鎮伏', groups: ['human-outer'], families: ['lj-xiaoji', 'lj-taiyi'] },
  { target: 'w-lingjie-mortal/redtail-fox', name: '赤尾妖狐', min: 80, max: 280, unit: '隻', verb: '獵殺', groups: ['human-outer'], families: ['lj-taiyi', 'lj-tianmo'] },
  { target: 'w-lingjie-mortal/frost-ice-spirit', name: '寒髓冰靈', min: 90, max: 320, unit: '道', verb: '鎮壓', groups: ['human-outer'], families: ['lj-xiaoji'] },
  { target: 'w-lingjie-mortal/bamboo-construct-puppet', name: '千竹機關傀', min: 95, max: 340, unit: '具', verb: '拆解', groups: ['human-outer'], families: ['lj-dayan'] },
  { target: 'w-lingjie-mortal/runaway-puppet', name: '失控藥傀', min: 110, max: 360, unit: '具', verb: '鎮伏', groups: ['human-outer'], families: ['lj-dayan', 'lj-tianyuan-outer'] },
  { target: 'w-lingjie-mortal/black-ash-demon', name: '黑煞魔卒', min: 120, max: 380, unit: '名', verb: '肅清', groups: ['human-outer'], families: ['lj-tianmo'] },
  { target: 'w-lingjie-mortal/road-bandit-cultivator', name: '劫道散修', min: 140, max: 420, unit: '名', verb: '擒殺', groups: ['human-outer'], families: ['lj-taiyi', 'lj-tianyuan-outer'] },
  { target: 'w-lingjie-mortal/medicine-valley-python', name: '藥谷妖蟒', min: 170, max: 460, count: 1, unit: '條', verb: '討伐', groups: ['human-outer'], families: ['lj-taiyi', 'lj-xiaoji', 'lj-tianmo', 'lj-tianyuan-outer'] },
  { target: 'w-lingjie-mortal/bronze-wood-trial-puppet', name: '銅木試煉傀', min: 200, max: 520, unit: '具', verb: '拆解', groups: ['human-outer', 'tianyuan'], families: ['lj-dayan', 'lj-baizao', 'lj-tianyuan-outer'] },
  { target: 'w-lingjie-mortal/stone-borer', name: '噬石蟲', min: 220, max: 520, unit: '隻', verb: '清剿', groups: ['human-outer'] },
  { target: 'w-lingjie-mortal/mine-stone-lizard', name: '礦道石蜥', min: 260, max: 560, unit: '隻', verb: '清剿', groups: ['human-outer'] },
  { target: 'w-lingjie-mortal/mine-rat-king', name: '靈礦鼠王', min: 290, max: 600, unit: '隻', verb: '擒殺', groups: ['human-outer'] },
  { target: 'w-lingjie-mortal/corrupted-mine-golem', name: '腐化礦傀', min: 340, max: 660, unit: '具', verb: '摧毀', groups: ['human-outer', 'tianyuan'] },
  { target: 'w-lingjie-mortal/qing-fur-wolf', name: '青毛靈狼', min: 400, max: 700, unit: '頭', verb: '獵殺', groups: ['human-outer', 'demon'] },
  { target: 'w-lingjie-mortal/striped-spirit-leopard', name: '斑紋靈豹', min: 440, max: 760, unit: '頭', verb: '獵殺', groups: ['human-outer', 'demon'] },
  { target: 'w-lingjie-mortal/lingkuang-shikui', name: '靈礦石傀', min: 450, max: 780, unit: '具', verb: '清剿', groups: ['human-outer', 'tianyuan'] },
  { target: 'w-lingjie-mortal/iron-back-bear', name: '鐵背妖熊', min: 520, max: 860, unit: '頭', verb: '獵殺', groups: ['human-outer', 'demon'] },
  { target: 'w-lingjie-mortal/spirit-wolf', name: '靈紋妖狼', min: 500, max: 860, unit: '頭', verb: '獵殺', groups: ['human-outer', 'demon'] },
  { target: 'w-lingjie-mortal/spirit-boar', name: '靈甲野豬', min: 540, max: 920, unit: '頭', verb: '獵殺', groups: ['human-outer', 'demon'] },
  { target: 'w-lingjie-mortal/tower-guardian', name: '聚靈塔守關者', min: 800, max: 1120, count: 1, unit: '尊', verb: '挑戰', groups: ['human-outer', 'tianyuan'] },

  // ── 妖族（萬妖谷／天靈城・妖族聖殿） ──
  { target: 'w-lingjie-tianyuan/wanyao-outer-imp', name: '外谷小妖', min: 0, max: 200, unit: '隻', verb: '管教', groups: ['demon'] },
  { target: 'w-lingjie-mortal/redtail-fox', name: '赤尾妖狐', min: 70, max: 260, unit: '隻', verb: '試煉', groups: ['demon'] },
  { target: 'w-lingjie-mortal/qing-pattern-viper', name: '青紋毒蛇', min: 45, max: 200, unit: '條', verb: '獵取', groups: ['demon'] },
  { target: 'w-lingjie-mortal/medicine-valley-python', name: '藥谷妖蟒', min: 160, max: 460, count: 1, unit: '條', verb: '降服', groups: ['demon'] },
  { target: 'w-lingjie-tianyuan/diyuan-bat', name: '地淵陰蝠', min: 650, max: 1050, unit: '隻', verb: '驅散', groups: ['demon', 'tianyuan'] },
  { target: 'w-lingjie-tianyuan/diyuan-bone-demon', name: '地淵骨魔', min: 880, max: 1320, unit: '具', verb: '碾碎', groups: ['demon', 'tianyuan'] },
  { target: 'w-lingjie-tianyuan/minghe-beast', name: '冥河陰獸', min: 1150, max: 1600, count: 1, unit: '頭', verb: '討伐', groups: ['demon', 'tianyuan'] },
  { target: 'w-lingjie-tianyuan/ice-phoenix-echo', name: '冰鳳靈影', min: 1300, max: 1900, count: 1, unit: '道', verb: '參悟', groups: ['demon'] },

  // ── 靈族（化靈閣／靈皇聖殿） ──
  { target: 'w-lingjie-lingzu/wood-spirit-butterfly', name: '青木靈蝶', min: 0, max: 180, unit: '隻', verb: '採靈', groups: ['spirit'] },
  { target: 'w-lingjie-lingzu/fire-spirit-sparrow', name: '赤炎靈雀', min: 90, max: 320, unit: '隻', verb: '鎮伏', groups: ['spirit'] },
  { target: 'w-lingjie-lingzu/earth-spirit-turtle', name: '厚土靈龜', min: 180, max: 480, unit: '頭', verb: '試煉', groups: ['spirit'] },
  { target: 'w-lingjie-lingzu/metal-spirit-tiger', name: '庚金靈虎', min: 300, max: 660, unit: '頭', verb: '制伏', groups: ['spirit'] },
  { target: 'w-lingjie-lingzu/five-element-wood-spirit', name: '五行木靈', min: 450, max: 900, unit: '具', verb: '平定', groups: ['spirit'] },
  { target: 'w-lingjie-lingzu/spirit-stone-guardian', name: '靈石母礦守衛', min: 760, max: 1200, unit: '具', verb: '校驗', groups: ['spirit'] },
  { target: 'w-lingjie-lingzu/lingwei-warrior', name: '靈衛校場精銳', min: 980, max: 1450, unit: '名', verb: '切磋', groups: ['spirit'] },
  { target: 'w-lingjie-lingzu/five-elements-trial-spirit', name: '五行試煉靈', min: 1150, max: 1700, unit: '尊', verb: '平定', groups: ['spirit'] },
  { target: 'w-lingjie-lingzu/xuantian-altar-keeper', name: '玄天祭壇守衛', min: 1550, max: 2026, count: 1, unit: '尊', verb: '討伐', groups: ['spirit'] },

  // ── 天淵城（青冥衛／百造山／人族聖島） ──
  { target: 'w-lingjie-tianyuan/trial-copper-puppet', name: '試煉銅傀', min: 450, max: 920, unit: '具', verb: '拆解', groups: ['tianyuan'], families: ['lj-baizao', 'lj-qingmingwei'] },
  { target: 'w-lingjie-tianyuan/trial-silver-puppet', name: '試煉銀傀', min: 650, max: 1050, unit: '具', verb: '拆解', groups: ['tianyuan'], families: ['lj-baizao', 'lj-qingmingwei'] },
  { target: 'w-lingjie-tianyuan/trial-gold-puppet', name: '試煉金傀', min: 760, max: 1150, unit: '具', verb: '試招', groups: ['tianyuan'], families: ['lj-baizao', 'lj-qingmingwei'] },
  { target: 'w-lingjie-tianyuan/diyuan-yaojiang', name: '地淵妖將', min: 900, max: 1368, unit: '名', verb: '清剿', groups: ['tianyuan'] },
  { target: 'w-lingjie-tianyuan/diyuan-deep-fiend', name: '地淵魔將', min: 980, max: 1450, unit: '名', verb: '肅清', groups: ['tianyuan'] },
  { target: 'w-lingjie-tianyuan/diyuan-yaowang', name: '地淵妖王', min: 1050, max: 1560, count: 1, unit: '頭', verb: '討伐', groups: ['tianyuan'] },

  // ── 風元異族（巨猿／天鵬／五光） ──
  { target: 'w-lingjie-fengyuan-clans/tianpeng-forest-hawk', name: '天鵬林羽妖', min: 450, max: 980, unit: '隻', verb: '驅逐', groups: ['clans'] },
  { target: 'w-lingjie-fengyuan-clans/muzu-wood-spirit', name: '青瀑木靈', min: 650, max: 1120, unit: '隻', verb: '制伏', groups: ['clans'] },
  { target: 'w-lingjie-fengyuan-clans/juyuan-stone-guard', name: '巨猿石衛', min: 800, max: 1280, unit: '尊', verb: '切磋', groups: ['clans'] },
  { target: 'w-lingjie-fengyuan-clans/feiling-array-keeper', name: '飛靈傳送陣守衛', min: 880, max: 1360, unit: '名', verb: '切磋', groups: ['clans'] },
  { target: 'w-lingjie-fengyuan-clans/yingzu-shadow-assassin', name: '影族暗影刺客', min: 960, max: 1450, unit: '名', verb: '清剿', groups: ['clans'] },
  { target: 'w-lingjie-fengyuan-clans/jiaochi-sea-guard', name: '角蚩海衛', min: 1080, max: 1580, unit: '名', verb: '驅逐', groups: ['clans'] },
  { target: 'w-lingjie-fengyuan-clans/yecha-ghost-general', name: '夜叉鬼將', min: 1200, max: 1700, count: 1, unit: '名', verb: '討伐', groups: ['clans'] },
  { target: 'w-lingjie-fengyuan-clans/muzu-ancient-ent', name: '聖樹古木妖', min: 1300, max: 1850, count: 1, unit: '尊', verb: '討伐', groups: ['clans'] },
  { target: 'w-lingjie-fengyuan-clans/jiaochi-sea-king', name: '海王蛟將', min: 1350, max: 2026, count: 1, unit: '名', verb: '討伐', groups: ['clans'] },

  // ── 雷鳴大陸（天雷宗） ──
  { target: 'w-lingjie-leiming/thunderstorm-wraith', name: '雷暴遊魂', min: 600, max: 1050, unit: '道', verb: '驅散', groups: ['leiming'] },
  { target: 'w-lingjie-leiming/thunder-lion-cub', name: '雷暴幼獅', min: 700, max: 1120, unit: '頭', verb: '制伏', groups: ['leiming'] },
  { target: 'w-lingjie-leiming/thunder-plains-eagle', name: '雷原雷鷹', min: 780, max: 1200, unit: '隻', verb: '獵殺', groups: ['leiming'] },
  { target: 'w-lingjie-leiming/guanghan-herb-spirit', name: '月華藥靈', min: 800, max: 1240, unit: '株', verb: '採伏', groups: ['leiming'] },
  { target: 'w-lingjie-leiming/thunder-python', name: '千雷蟒', min: 850, max: 1300, unit: '條', verb: '討伐', groups: ['leiming'] },
  { target: 'w-lingjie-leiming/jiaochi-Outpost-warrior', name: '角蚩雷衛', min: 920, max: 1400, unit: '名', verb: '清剿', groups: ['leiming'] },
  { target: 'w-lingjie-leiming/ancient-battlefield-remnant', name: '古戰場殘魂', min: 1050, max: 1550, unit: '道', verb: '超渡', groups: ['leiming'] },
  { target: 'w-lingjie-leiming/thousand-thunder-spirit', name: '千雷谷雷靈', min: 1080, max: 1620, count: 1, unit: '尊', verb: '鎮伏', groups: ['leiming'] },
  { target: 'w-lingjie-leiming/guanghan-gold-puppet', name: '廣寒金傀', min: 1150, max: 1700, count: 1, unit: '具', verb: '破除', groups: ['leiming'] },
  { target: 'w-lingjie-leiming/guanghan-canling', name: '廣寒殘靈', min: 1200, max: 1850, count: 1, unit: '道', verb: '驅除', groups: ['leiming', 'tianyuan'] },

  // ── 血天大陸（血骨門／天雲晶族） ──
  { target: 'w-lingjie-xuetian/xuegu-outer-disciple', name: '血骨外門徒', min: 450, max: 900, unit: '名', verb: '切磋', groups: ['xuetian'] },
  { target: 'w-lingjie-xuetian/blood-bat', name: '血翼蝠', min: 680, max: 1120, unit: '隻', verb: '獵殺', groups: ['xuetian'] },
  { target: 'w-lingjie-xuetian/blood-sand-scorpion', name: '血沙魔蠍', min: 950, max: 1400, unit: '隻', verb: '清剿', groups: ['xuetian'] },
  { target: 'w-lingjie-xuetian/blood-sand-ghoul', name: '血沙屍傀', min: 1020, max: 1480, unit: '具', verb: '毀滅', groups: ['xuetian'] },
  { target: 'w-lingjie-xuetian/xuetian-ancient-soul', name: '血天古魂', min: 1150, max: 1620, unit: '道', verb: '鎮壓', groups: ['xuetian'] },
  { target: 'w-lingjie-xuetian/chirong-fire-guard', name: '赤融火衛', min: 1260, max: 1720, unit: '名', verb: '清剿', groups: ['xuetian'] },
  { target: 'w-lingjie-xuetian/chirong-volcano-spirit', name: '赤融火靈', min: 1340, max: 1800, count: 1, unit: '尊', verb: '鎮伏', groups: ['xuetian'] },
  { target: 'w-lingjie-xuetian/blood-abyss-fiend', name: '血煞魔影', min: 1360, max: 1850, count: 1, unit: '道', verb: '斬滅', groups: ['xuetian'] },
  { target: 'w-lingjie-xuetian/blood-sea-rakshasa', name: '血海羅剎', min: 1380, max: 1900, unit: '名', verb: '清剿', groups: ['xuetian'] },
  { target: 'w-lingjie-xuetian/blood-sea-demon-lord', name: '血海妖尊', min: 1520, max: 2026, count: 1, unit: '尊', verb: '討伐', groups: ['xuetian'] },
  { target: 'w-lingjie-xuetian/blood-altar-vanguard', name: '血祭先鋒', min: 1600, max: 2026, count: 1, unit: '名', verb: '斬殺', groups: ['xuetian', 'mojie'] },

  // ── 蠻荒界域（真靈王盟／天外神識秘宗） ──
  { target: 'w-lingjie-wilds/bahuang-stone-golem', name: '八荒山道石衛', min: 1100, max: 1650, unit: '具', verb: '摧毀', groups: ['wilds'] },
  { target: 'w-lingjie-wilds/miasma-swamp-toad', name: '蠻荒毒蟾', min: 1200, max: 1720, unit: '隻', verb: '清剿', groups: ['wilds'] },
  { target: 'w-lingjie-wilds/miasma-crocodile', name: '蠻荒毒鱷', min: 1250, max: 1750, unit: '頭', verb: '獵殺', groups: ['wilds'] },
  { target: 'w-lingjie-wilds/shenshi-illusion', name: '神識幻影', min: 1350, max: 1850, unit: '道', verb: '識破', groups: ['wilds'], families: ['lj-shenshi', 'lj-zhenling'] },
  { target: 'w-lingjie-wilds/tianlang-wolf-rider', name: '天狼古原狼騎', min: 1380, max: 1880, unit: '名', verb: '擊退', groups: ['wilds'] },
  { target: 'w-lingjie-wilds/leipeng-golden-wing-guard', name: '金翅風衛', min: 1400, max: 1900, unit: '名', verb: '挑戰', groups: ['wilds'] },
  { target: 'w-lingjie-wilds/leipeng', name: '雷鵬', min: 1450, max: 2026, count: 1, unit: '隻', verb: '討伐', groups: ['wilds'] },
  { target: 'w-lingjie-wilds/shenlong-illusion', name: '蜃龍幻影', min: 1500, max: 2026, count: 1, unit: '道', verb: '破除', groups: ['wilds'] },
  { target: 'w-lingjie-wilds/tianlang-ancient-wolf', name: '天狼古原狼王', min: 1520, max: 2026, count: 1, unit: '頭', verb: '討伐', groups: ['wilds'] },
  { target: 'w-lingjie-wilds/xuanwu-ice-guardian', name: '玄武冰淵守衛', min: 1560, max: 2026, count: 1, unit: '尊', verb: '制伏', groups: ['wilds'] },
  { target: 'w-lingjie-wilds/shenshi-guard', name: '神識秘境守衛', min: 1650, max: 2026, count: 1, unit: '尊', verb: '挑戰', groups: ['wilds'], families: ['lj-shenshi'] },

  // ── 魔界聖域與青元宮 ──
  { target: 'w-lingjie-mojie/sha-qi-wraith', name: '洗煞池煞魂', min: 1369, max: 1950, unit: '道', verb: '肅清', groups: ['mojie'] },
  { target: 'w-lingjie-mojie/demon-gold-vanguard', name: '魔金山脈先鋒', min: 1369, max: 1980, unit: '名', verb: '清剿', groups: ['mojie'] },
  { target: 'w-lingjie-mojie/demon-gold-general', name: '魔金戰將', min: 1550, max: 2026, unit: '名', verb: '斬殺', groups: ['mojie'] },
  { target: 'w-lingjie-mojie/baohua-flower-spirit', name: '寶花花靈', min: 1600, max: 2026, unit: '隻', verb: '鎮伏', groups: ['mojie'] },
  { target: 'w-lingjie-mojie/ancient-demon-commander', name: '古魔統領', min: 1650, max: 2026, count: 1, unit: '名', verb: '討伐', groups: ['mojie'] },
  { target: 'w-lingjie-mojie/yuanyan-night-guard', name: '永夜魔衛', min: 1700, max: 2026, unit: '名', verb: '清剿', groups: ['mojie'] },
  { target: 'w-lingjie-mojie/sha-pool-guardian', name: '洗煞池魔衛', min: 1750, max: 2026, count: 1, unit: '尊', verb: '討伐', groups: ['mojie'] },
  { target: 'w-lingjie-mojie/six-extremes-shadow', name: '六極魔影', min: 1800, max: 2026, count: 1, unit: '道', verb: '斬滅', groups: ['mojie'] },
  { target: 'w-lingjie-mojie/blood-light-sage', name: '血光聖祖', min: 1850, max: 2026, count: 1, unit: '尊', verb: '討伐', groups: ['mojie'] },
];
// 純靈界專屬懸賞：全部目標皆為靈界八板塊真實妖獸／邪修，依等級分段；無 MH、無舊 FSS 星門／彗星／王都。
const PURE_LINGJIE_BOUNTIES = [
  { id: 'lj-bounty-sparrow', target: 'w-lingjie-mortal/grain-sparrow', name: '偷穀山雀', count: 3, gold: 40, exp: 120, min: 0, max: 45,
    text: '凡人邊陲靈田近來遭偷穀山雀成群啄食，農戶湊了靈石請青冥衛代為驅逐；請清除三隻偷穀山雀。' },
  { id: 'lj-bounty-bandit', target: 'w-lingjie-mortal/bandit-chief', name: '流竄山匪頭目', count: 2, gold: 160, exp: 650, min: 25, max: 180,
    text: '一夥流竄山匪在風元大陸外城劫掠行商，匪首盤踞山道；青冥衛懸賞緝殺流竄山匪頭目。' },
  { id: 'lj-bounty-mine-puppet', target: 'w-lingjie-mortal/lingkuang-shikui', name: '靈礦石傀', count: 2, gold: 1400, exp: 9500, min: 300, max: 700,
    text: '廢棄靈礦深處的靈礦石傀失控暴走，礦工不敢入內；請清除兩具靈礦石傀，讓礦道重開。' },
  { id: 'lj-bounty-bone-demon', target: 'w-lingjie-tianyuan/diyuan-bone-demon', name: '地淵骨魔', count: 2, gold: 5200, exp: 68000, min: 650, max: 1080,
    text: '地淵中層骨魔聚集，陰氣外洩擾亂天淵城靈脈；天淵城青冥衛出資懸賞地淵骨魔。' },
  { id: 'lj-bounty-trial-spirit', target: 'w-lingjie-lingzu/five-elements-trial-spirit', name: '五行試煉靈', count: 2, gold: 16000, exp: 280000, min: 1050, max: 1450,
    text: '靈族聖域五行試煉陣的五行試煉靈近來躁動傷人，靈皇殿請道友出手平定。' },
  { id: 'lj-bounty-miasma-croc', target: 'w-lingjie-wilds/miasma-crocodile', name: '蠻荒毒鱷', count: 2, gold: 30000, exp: 520000, min: 1380, max: 1700,
    text: '蠻荒毒沼的蠻荒毒鱷越界獵食靈獸，八荒山部落請求清除兩頭蠻荒毒鱷。' },
  { id: 'lj-bounty-ice-guard', target: 'w-lingjie-wilds/xuanwu-ice-guardian', name: '玄武冰淵守衛', count: 1, gold: 62000, exp: 960000, min: 1600, max: 2026,
    text: '有人擅闖玄武冰淵驚醒守衛，冰淵寒氣倒灌蠻荒；請制伏玄武冰淵守衛並封回淵口。' },
  { id: 'lj-bounty-demon-general', target: 'w-lingjie-mojie/demon-gold-general', name: '魔金戰將', count: 2, gold: 90000, exp: 1400000, min: 1700, max: 2026,
    text: '魔金山脈先鋒戰將不斷襲擾魔劫前線聯軍補給，聯軍以高額靈石懸賞魔金戰將。' },
];

// ---------- v125 人界／仙界師門差事、擊殺池與仙界懸賞池 ----------
// 三界分流：rj-* 人界、lj-* 靈界、xian-* 仙界；以下兩組池只於對應前綴生效。
// v130：人界收集差事的 hintRoom 不寫死；接取時依玩家所在板塊動態指向同區商店掌櫃（見 renjieShopRoomNear）。
const RENJIE_ERRANDS = Object.freeze([
  { id: 'rj-collect-salve', kind: 'collect', item: 'common/salve', name: '金創藥', count: 3, unit: '份', min: 0, max: 900,
    text: '門中弟子外出歷練常缺療傷丹藥，去備三份金創藥回來。' },
  { id: 'rj-collect-neili', kind: 'collect', item: 'common/neili-pill', name: '回氣丹', count: 2, unit: '枚', min: 30, max: 1100,
    text: '坊市丹房急需回氣丹周轉，收購兩枚回氣丹。' },
  { id: 'rj-collect-zhuji', kind: 'collect', item: 'renjie/zhuji-dan', name: '築基丹', count: 1, unit: '枚', min: 180, max: 1200,
    text: '門中晚輩將要築基，代為尋一枚築基丹回來。' },
  { id: 'rj-collect-beast-hide', kind: 'collect', item: 'common/beast-hide', name: '妖獸皮', count: 3, unit: '張', min: 0, max: 1200,
    text: '煉器房缺三張妖獸皮煉製護具，獵幾頭妖獸取皮回來。' },
]);

// 仙界收集差事（物品全用仙界既有 proto，無新增物品）。
const XIANJIE_ERRANDS = Object.freeze([
  { id: 'xian-collect-peiyuan', kind: 'collect', item: 'xian/wc-pill-peiyuan-dan', name: '培元丹', count: 2, unit: '枚', min: 2027, max: 3000,
    text: '宗門丹房缺兩枚培元丹，去坊市或藥園備齊回來。' },
  { id: 'xian-collect-huosui', kind: 'collect', item: 'xian/wc-pet-dijie-huosui', name: '諦劫火髓', count: 2, unit: '份', min: 2050, max: 3200,
    text: '仙傀與靈寵淬體需用諦劫火髓，代為收購兩份。' },
  { id: 'xian-collect-leizhu', kind: 'collect', item: 'xian/wc-mat-zhongshui-leizhu', name: '重水雷珠', count: 1, unit: '枚', min: 2200, max: 3600,
    text: '黑風海域大拍賣會流出的重水雷珠正是本門所需，取一枚回來。' },
  { id: 'xian-collect-jinhun', kind: 'collect', item: 'xian/wc-pill-jinhun-dan', name: '金魂丹', count: 1, unit: '枚', min: 2300, max: 3800,
    text: '金源仙域丹會上的金魂丹可固神魂，代宗門尋一枚。' },
]);

// 仙界懸賞池（目標全為仙界板塊真實妖獸／敵對修士，id 皆存在於仙界掛載後世界）。
export const XIANJIE_BOUNTIES = Object.freeze([
  { id: 'xian-bounty-linghuan-wolf', target: 'w-xianjie-linghuan/linghuan-beast-wolf', name: '靈寰霜狼', count: 2, gold: 2600, exp: 42000, min: 2027, max: 2600,
    text: '靈寰界落魄山谷一帶霜狼成患，跨界修士屢遭偷襲；仙界天庭懸賞驅逐靈寰霜狼。' },
  { id: 'xian-bounty-heifeng-fangpan', target: 'w-xianjie-heifeng/fangpan', name: '方磐', count: 1, gold: 6800, exp: 120000, min: 2300, max: 2800,
    text: '方磐勾結雷暴海盜追殺過路修士，黑風海域各島聯名懸賞其首級。' },
  { id: 'xian-bounty-beihan-xueying', target: 'w-xianjie-beihan/xueying', name: '雪鶯', count: 1, gold: 7600, exp: 140000, min: 2450, max: 2900,
    text: '北寒仙域雪鶯屢次劫掠宗門靈藥商隊，天庭懸賞緝殺。' },
  { id: 'xian-bounty-minghan-beast', target: 'w-xianjie-minghan/minghan-crystal-beast', name: '冰晶林晶獸', count: 2, gold: 9000, exp: 180000, min: 2500, max: 3100,
    text: '冥寒仙府外圍冰晶林晶獸成群傷人，仙府探索隊重金懸賞清除。' },
  { id: 'xian-bounty-heishan-vein', target: 'w-xianjie-heishan/heishan-vein-beast', name: '黑山靈脈礦獸', count: 2, gold: 11000, exp: 220000, min: 2600, max: 3200,
    text: '黑山仙域靈脈礦獸毀壞礦道，聚琨城懸賞清剿兩頭。' },
  { id: 'xian-bounty-manhuang-blood', target: 'w-xianjie-manhuang/manhuang-blood-beast', name: '蠻荒血原荒獸', count: 2, gold: 15000, exp: 300000, min: 2850, max: 3500,
    text: '蠻荒血原荒獸越界襲擾真靈部落，蠻荒仙庭懸賞討伐。' },
  { id: 'xian-bounty-jilin-cave-boss', target: 'w-xianjie-jilin/jilin-ancient-cave-boss', name: '古洞玄煞傀王', count: 1, gold: 22000, exp: 460000, min: 3000, max: 3800,
    text: '積鱗空境古洞玄煞傀王蘇醒，玄城請太乙以上修士出手鎮伏。' },
  { id: 'xian-bounty-huijie-youluo', target: 'w-xianjie-huijie/youluo', name: '幽絡', count: 1, gold: 36000, exp: 760000, min: 3500, max: 4400,
    text: '九幽域幽絡圖謀傾覆修羅城，天庭與輪迴殿合發高階懸賞。' },
  { id: 'xian-bounty-moyu-heitian', target: 'w-xianjie-moyu/heitian-mozu', name: '黑天魔祖', count: 1, gold: 48000, exp: 980000, min: 3850, max: 4350,
    text: '黑山與魔域交界血原盤踞大羅魔祖黑天，中土與魔域聯名懸賞鎮壓。' },
  { id: 'xian-bounty-tianting-fengtiandu', target: 'w-xianjie-tianting/feng-tiandu', name: '封天都', count: 1, gold: 64000, exp: 1350000, min: 4150, max: 4600,
    text: '南天門外封天都封鎖仙域空間法則，輪迴殿與叛天修士重金懸賞擊敗之。' },
]);

// v125 仙界前期主線掛勾：core/content/xianjie-stories.js 日後若 export XIANJIE_EARLY_MAINLINE
// （L2027–L2779 真仙初期章節），quest／ui 會自動列出；目前尚未 export 時安全回空陣列。
export function xianjieEarlyMainline() {
  const list = XIANJIE_STORIES.XIANJIE_EARLY_MAINLINE;
  return Array.isArray(list) ? list : [];
}

export default {
  init(world) {
    this.world = world;
    this._checkingMain = false;
    this.legacyData = world?.legacyQuestData || { MAIN: [], SECT_TARGETS: [], BOUNTIES: [], SECT_ERRANDS: [], SECT_CONTACTS: {} };
    // MAIN 第三章的終盤 Boss／物品需在 zone 載入後注入（不修改任何 zone 原檔）。
    // quest.init 發生在 world.load 之前，因此包一層 load，載入完成後才安裝並生成實體。
    if (world && world.pureLingjie !== true && typeof world.installLegacyMainExpansion === 'function' && typeof world.load === 'function' && !world._mainExpansionLoadWrapped) {
      world._mainExpansionLoadWrapped = true;
      const origLoad = world.load.bind(world);
      world.load = (content) => {
        const out = origLoad(content);
        world.installLegacyMainExpansion();
        return out;
      };
    }
  },

  // v126：仙界前期六章（L2027–L2779）統一確保與進度快照（travel quest／UI／story 共用）：
  // 相容 xianstory.earlyMainlineProgress／quests.xianEarlyDone／quests.xianjieDone／
  // fanren.xianjie.story.early（events/steps），並把已完成章節同步回 quests.xianEarlyDone。
  xianjieEarlyEnsure(p) {
    if (!p?.isPlayer) return null;
    const w = this.world;
    const defs = xianjieEarlyMainline();
    if (!defs.length) return null;
    const xs = w?.d?.xianstory;
    try { xs?.ensure?.(p); } catch (err) { swallow('quest.xianjieEarlyEnsure', err); /* 選配 */ }
    const q = p.quests || (p.quests = {});
    if (!Array.isArray(q.xianEarlyDone)) q.xianEarlyDone = [];
    if (q.xianjieDone && typeof q.xianjieDone === 'object' && !Array.isArray(q.xianjieDone)) {
      for (const [k, v] of Object.entries(q.xianjieDone)) {
        if (v && !q.xianEarlyDone.includes(k)) q.xianEarlyDone.push(k);
      }
    }
    const legacy = (id) => q.xianEarlyDone.includes(id)
      || (Array.isArray(q.xianjieDone) ? q.xianjieDone.includes(id) : !!(q.xianjieDone && q.xianjieDone[id]));
    const raw = p.fanren?.xianjie?.story?.early || null;
    let pr = null;
    try { pr = xs?.earlyMainlineProgress?.(p) || null; } catch (err) { swallow('quest.xianjieEarlyEnsure', err); pr = null; }
    const chapters = defs.map((ch) => {
      const fromPr = pr?.chapters?.find((c) => c.id === ch.id) || null;
      const steps = (ch.steps || []).map((step, i) => {
        const key = `${ch.id}:${i + 1}`;
        const done = !!(fromPr?.steps?.[i]?.done || raw?.steps?.[key]);
        return { ...step, index: i + 1, key, done };
      });
      const done = !!(fromPr?.done || legacy(ch.id) || raw?.events?.[ch.id]
        || (steps.length > 0 && steps.every((s) => s.done)));
      return {
        ...ch, done, steps,
        currentStepIndex: done ? steps.length : Math.max(0, steps.findIndex((s) => !s.done)),
      };
    });
    for (const ch of chapters) if (ch.done && !q.xianEarlyDone.includes(ch.id)) q.xianEarlyDone.push(ch.id);
    const doneCount = chapters.filter((c) => c.done).length;
    const total = chapters.length;
    const current = chapters.find((c) => !c.done) || null;
    const nextStep = current ? (current.steps.find((s) => !s.done) || null) : null;
    const group = XIANJIE_STORIES.XIANJIE_EARLY_GROUP || { key: 'early', name: '仙界前期引導', levels: 'L2027–L2779' };
    const nextHint = nextStep?.hint || current?.hint || '前期六章已全部完成，可續行 L2780+ 三大劇情高潮。';
    return {
      key: group.key, name: group.name, levels: group.levels,
      total, done: doneCount, complete: doneCount >= total,
      chapters, current, nextStep, nextHint,
    };
  },

  current(p) {
    // 第三章的自訂條件（章節／境界／宗師）與即時完成：任何讀取當前主線的地方都會先檢查一次。
    // _checkingMain 防止 complete() 內再次呼叫 current() 造成遞迴。
    if (this.world?.pureLingjie) return null;
    if (p?.quests?.main && !this._checkingMain) this.checkMain(p);
    return (this.world?.legacyQuestData?.MAIN || this.legacyData?.MAIN || [])[p.quests.main.step] || null;
  },

  onLogin(p, isNew) {
    if (!this.world?.pureLingjie) this.checkMain(p);
    if (!isNew) this.grantMissedGateGifts(p);
    const plane = this.planeOf(p);
    const roomId = p.room?.()?.id || '';
    if (plane === 'renjie' || roomId.startsWith('w-renjie-')) {
      this.renjieEnsure(p);
      if (roomId) this.renjieRecordRoom(p, roomId);
    }
    const q = this.world?.pureLingjie ? null : this.current(p);
    if (isNew && q) p.tell(`{HIY}【主線】${q.title}{NOR}：${q.desc}\n`);
    // 歡迎訊息順帶精簡師門摘要，每次登入都知道身負哪幾門差事與進度。
    const summary = this.sectSummary(p);
    if (summary) p.tell(`{HIY}【師門任務】身負師門：${summary}（輸入 quest 查看詳情）{NOR}\n`);
  },

  // ---------- v124 三界分區：玩家位面 ----------
  planeOf(p) {
    return planeOfPlayerIn(p, this.world);
  },

  // ---------- v124 人界主線（六章）進度 ----------
  renjieState(p) {
    const q = p?.quests;
    if (!q || typeof q !== 'object') return null;
    if (!q.renjieLines || typeof q.renjieLines !== 'object' || Array.isArray(q.renjieLines)) q.renjieLines = {};
    if (!Array.isArray(q.renjieDone)) q.renjieDone = [];
    return q;
  },

  // 保證人界玩家目前進行中的章節已建立（第一章開始自動啟動，完成後自動接下一章）。
  renjieEnsure(p) {
    if (this.planeOf(p) !== 'renjie') return null;
    const q = this.renjieState(p);
    if (!q) return null;
    for (const chapter of RENJIE_MAINLINE) {
      if (q.renjieDone.includes(chapter.id)) continue;
      if (!q.renjieLines[chapter.id] || typeof q.renjieLines[chapter.id] !== 'object') {
        // 開章前就擊殺過或問詢過的目標一併追認。
        const slain = Object.fromEntries((chapter.kills || []).filter((kid) => q.renjieSlain?.[kid]).map((kid) => [kid, 1]));
        const asked = Object.fromEntries((chapter.asks || []).filter((a) => q.renjieAsked?.[a.id]).map((a) => [a.id, true]));
        q.renjieLines[chapter.id] = { rooms: {}, kills: slain, asks: asked };
      }
      const st = q.renjieLines[chapter.id];
      if (!st.rooms || typeof st.rooms !== 'object') st.rooms = {};
      if (!st.kills || typeof st.kills !== 'object') st.kills = {};
      if (!st.asks || typeof st.asks !== 'object') st.asks = {};
      return chapter;
    }
    return null;
  },

  renjieChapterProgress(p, chapter) {
    const q = this.renjieState(p);
    const st = q?.renjieLines?.[chapter.id] || { rooms: {}, kills: {}, asks: {} };
    const rooms = chapter.rooms || [];
    const asks = chapter.asks || [];
    const kills = chapter.kills || [];
    const roomsDone = rooms.filter((rid) => !!st.rooms?.[rid]).length;
    const asksDone = asks.filter((a) => !!st.asks?.[a.id]).length;
    const killsDone = kills.filter((kid) => Number(st.kills?.[kid]) >= 1).length;
    const total = rooms.length + asks.length + kills.length;
    const doneCount = roomsDone + asksDone + killsDone;
    return { st, rooms, asks, kills, roomsDone, asksDone, killsDone, total, doneCount, complete: doneCount >= total };
  },

  renjieCheckComplete(p, chapter) {
    const q = this.renjieState(p);
    if (!q || !chapter || q.renjieDone.includes(chapter.id)) return false;
    const pr = this.renjieChapterProgress(p, chapter);
    if (!pr.complete) return false;
    delete q.renjieLines[chapter.id];
    q.renjieDone.push(chapter.id);
    p.tell(`{HIG}【人界主線・${chapter.chapter}】${chapter.label} 完成！{NOR}${chapter.desc}\n`);
    this.renjieReward(p, chapter);
    const next = this.renjieEnsure(p);
    if (next) p.tell(`{HIY}【人界主線】${next.chapter}開啟：${next.label}（${next.levels}）｜${next.hint}{NOR}\n`);
    try { this.world.d.channel?.news?.(`${p.name}完成了人界主線「${chapter.label}」。`); } catch (err) { swallow('quest.renjieCheckComplete', err); /* 選配 */ }
    return true;
  },

  renjieGiveItem(p, ref, count = 1) {
    const w = this.world;
    if (ref.startsWith('w-fanren-human/')) return w.d.fanren?.grantItem?.(p, ref.split('/')[1], count) || [];
    const out = [];
    for (let i = 0; i < count && w.protos.has(ref); i++) {
      const it = w.clone(ref);
      it.moveTo(p);
      out.push(it);
    }
    return out;
  },

  // 章節獎勵：修為、潛能、靈石、關鍵物品（破境丹保底與稱號）。
  renjieReward(p, chapter) {
    const r = chapter.reward;
    if (!r) return;
    const lv = this.world.d.leveling?.advanceLevels?.(p, r.levels) || { from: 0, to: 0, overflow: 0 };
    p.pot = (Number(p.pot) || 0) + r.pot;
    p.gold = (Number(p.gold) || 0) + r.gold;
    const got = [];
    for (const [ref, count] of r.items || []) {
      const items = this.renjieGiveItem(p, ref, count);
      if (items.length) got.push(`${items[0].name}×${items.length}`);
    }
    if (r.title) {
      got.push(`稱號「${r.title}」`);
    }
    const q = this.renjieState(p);
    q.gateGifts ||= {};
    q.gateGifts[`${chapter.id}:reward`] = true;
    const levelText = lv.to > lv.from ? `修為 L${lv.from} → L${lv.to}` : '修為已達鎖頂';
    p.tell(`{HIY}【章節獎勵】${levelText}${lv.overflow ? `（溢出 ${lv.overflow} 轉為破境底蘊）` : ''}、潛能 ${r.pot}、靈石 ${r.gold}${got.length ? `、${got.join('、')}` : ''}。{NOR}\n`);
    if (r.title) this.world.d.title.grant(p, r.title, { source: `人界主線・${chapter.chapter || '圓滿'}`, wear: !p.title });
    if (chapter.id === 'rj-dajin-kunwu-ascend') p.tell('{HIC}人界六章圓滿：可於昆吾山「飛昇靈界裂隙」輸入 portal 飛昇靈界。{NOR}\n');
  },

  renjieMidGift(p, chapter) {
    const gift = chapter.midGift;
    if (!gift) return false;
    const q = this.renjieState(p);
    q.gateGifts ||= {};
    if (q.gateGifts[chapter.id]) return false;
    q.gateGifts[chapter.id] = true;
    this.renjieGiveItem(p, gift.item);
    p.tell(`{HIM}${gift.note}（獲得${this.world.protos.get(gift.item)?.name || '丹藥'}）{NOR}\n`);
    return true;
  },

  // 舊角色補發：早已走過中途贈丹房或完成贈丹章節、卻停在該關卡前的，登入時補一顆（只發一次）。
  grantMissedGateGifts(p) {
    const q = p?.quests;
    if (!q || !this.world?.pureLingjie) return [];
    const L = Number(this.world.d.leveling?.levelOf?.(p) || p.level || 1);
    const done = Array.isArray(q.renjieDone) ? q.renjieDone : [];
    const granted = [];
    const owns = (ref) => (p.inv || []).some((it) => it.protoId === ref);
    for (const chapter of RENJIE_MAINLINE) {
      const reached = done.includes(chapter.id);
      const gifts = [];
      if (chapter.midGift && (reached || q.renjieLines?.[chapter.id]?.rooms?.[chapter.midGift.room])) {
        gifts.push([chapter.id, chapter.midGift.item, chapter.midGift.level]);
      }
      const pill = reached && (chapter.reward?.items || []).find(([ref]) => ref === 'common/zhuji-dan' || ref === 'common/huashen-dan');
      if (pill) gifts.push([`${chapter.id}:reward`, pill[0], pill[0] === 'common/zhuji-dan' ? 229 : 986]);
      for (const [key, ref, gate] of gifts) {
        q.gateGifts ||= {};
        if (q.gateGifts[key]) continue;
        q.gateGifts[key] = true;
        if (L > gate || owns(ref)) continue;
        if (this.renjieGiveItem(p, ref).length) granted.push(this.world.protos.get(ref)?.name || ref);
      }
    }
    if (granted.length) p.tell(`{HIM}【補發】你走過的主線本該得到破境丹藥，現補上：${granted.join('、')}。{NOR}\n`);
    return granted;
  },

  renjieRecordRoom(p, roomId) {
    if (!roomId || this.planeOf(p) !== 'renjie') return false;
    const chapter = this.renjieEnsure(p);
    if (!chapter) return false;
    if (!(chapter.rooms || []).includes(roomId)) return false;
    const q = this.renjieState(p);
    const st = q?.renjieLines?.[chapter.id];
    if (!st) return false;
    if (st.rooms?.[roomId]) return false;
    const first = !Object.keys(st.rooms).length;
    st.rooms[roomId] = true;
    const pr = this.renjieChapterProgress(p, chapter);
    p.tell(`{HIC}【人界主線・${chapter.chapter}】抵達「${this.world.room(roomId)?.name || roomId}」（${pr.doneCount}/${pr.total}）{NOR}\n`);
    if (first && chapter.arrive) p.tell(`${chapter.arrive}\n`);
    if (chapter.midGift?.room === roomId) this.renjieMidGift(p, chapter);
    return this.renjieCheckComplete(p, chapter);
  },

  renjieRecordKill(p, npc) {
    if (!npc || this.planeOf(p) !== 'renjie') return false;
    const protoId = String(npc.protoId || npc.id || '');
    if (!protoId) return false;
    const chapter = this.renjieEnsure(p);
    const q0 = this.renjieState(p);
    if (q0 && RENJIE_MAINLINE.some((c) => (c.kills || []).includes(protoId))) (q0.renjieSlain ||= {})[protoId] = true;
    if (!chapter || !(chapter.kills || []).includes(protoId)) return false;
    const q = this.renjieState(p);
    const st = q?.renjieLines?.[chapter.id];
    if (!st) return false;
    if (Number(st.kills?.[protoId]) >= 1) return false;
    st.kills[protoId] = 1;
    const pr = this.renjieChapterProgress(p, chapter);
    p.tell(`{HIC}【人界主線・${chapter.chapter}】已擊殺 ${this.world.protos.get(protoId)?.name || protoId}（${pr.doneCount}/${pr.total}）{NOR}\n`);
    if (chapter.slay && pr.killsDone === pr.kills.length) p.tell(`${chapter.slay}\n`);
    return this.renjieCheckComplete(p, chapter);
  },

  renjieRecordAsk(p, npc, topic) {
    if (!npc || !topic || this.planeOf(p) !== 'renjie') return false;
    const protoId = String(npc.protoId || npc.id || '');
    if (!protoId) return false;
    const q0 = this.renjieState(p);
    if (!q0) return false;
    q0.renjieAsked ||= {};
    const topicMatch = (t, spec) => {
      const tl = String(t || '').trim().toLowerCase();
      if (!tl) return false;
      return String(spec || '').split('|').some((k) => {
        const kl = k.trim().toLowerCase();
        return kl && (kl === tl || tl.includes(kl) || kl.includes(tl));
      });
    };
    const chapter = this.renjieEnsure(p);
    let matched = false;
    for (const ch of RENJIE_MAINLINE) {
      for (const a of ch.asks || []) {
        if (a.npc !== protoId || !topicMatch(topic, a.topic)) continue;
        q0.renjieAsked[a.id] = true;
        const st = q0.renjieLines?.[ch.id];
        const firstHere = st && !st.asks?.[a.id];
        if (st) (st.asks ||= {})[a.id] = true;
        if (a.reply) p.tell(`${a.reply}\n`);
        if (firstHere) {
          const pr = this.renjieChapterProgress(p, ch);
          p.tell(`{HIC}【人界主線・${ch.chapter}】已詢問 ${a.npcName || npc.name}（${pr.doneCount}/${pr.total}）{NOR}\n`);
          this.renjieCheckComplete(p, ch);
        }
        matched = true;
      }
    }
    if (!matched && chapter) return false;
    return matched;
  },

  renjieLog(p) {
    const w = this.world;
    let o = '{HIY}【人界主線・六章】{NOR}\n';
    this.renjieEnsure(p);
    const q = this.renjieState(p);
    if (!q) return o;
    for (let i = 0; i < RENJIE_MAINLINE.length; i++) {
      const chapter = RENJIE_MAINLINE[i];
      const title = `${chapter.chapter}：${chapter.label}`;
      if (q.renjieDone.includes(chapter.id)) {
        o += `  {HIG}✔ ${title}（已完成）{NOR}\n`;
        continue;
      }
      const st = q.renjieLines[chapter.id];
      if (!st) {
        const prev = RENJIE_MAINLINE[i - 1];
        o += `  ○ ${title}（未解鎖：先完成${prev ? prev.chapter : '前一章'}）${chapter.levels ? `｜建議 ${chapter.levels}` : ''}\n`;
        continue;
      }
      const pr = this.renjieChapterProgress(p, chapter);
      o += `  {HIY}▶ ${title}（進行中 ${pr.doneCount}/${pr.total}）{NOR}\n`;
      o += `      ${chapter.desc}\n`;
      for (const rid of pr.rooms) {
        const hit = !!st.rooms?.[rid];
        const bonus = chapter.midGift?.room === rid ? `｜中途獎勵：${w.protos.get(chapter.midGift.item)?.name || '丹藥'}` : '';
        o += `      ${hit ? '{HIG}✔' : '○'} 前往「${w.room(rid)?.name || rid}」（${rid}）${bonus}{NOR}\n`;
      }
      for (const a of pr.asks) {
        const hit = !!st.asks?.[a.id];
        o += `      ${hit ? '{HIG}✔' : '○'} ${a.label || `詢問 ${a.npcName}`}（ask ${a.npcName || a.npc} about ${a.topic.split('|')[0]}）{NOR}\n`;
      }
      for (const kid of pr.kills) {
        const hit = Number(st.kills?.[kid]) >= 1;
        o += `      ${hit ? '{HIG}✔' : '○'} 擊殺 ${w.protos.get(kid)?.name || kid}（${kid}）${Number(st.kills?.[kid]) || 0}/1{NOR}\n`;
      }
      if (chapter.hint) o += `      {CYN}指引：${chapter.hint}{NOR}\n`;
    }
    return o;
  },

  // ---------- v124 仙界主線（STORY_EVENTS／xianstory） ----------
  xianStoryState(p) {
    const xs = this.world.d.xianstory;
    try { return xs?.progress?.(p) || { events: {}, xiuluo: {}, jinyuan: {}, taisui: {} }; } catch (err) { swallow('quest.xianStoryState', err); return { events: {}, xiuluo: {}, jinyuan: {}, taisui: {} }; }
  },

  xianKillName(key) {
    try {
      const n = this.world.d.xianstory?._killName?.(key);
      if (n) return n;
    } catch (err) { swallow('quest.xianKillName', err); /* 選配 */ }
    return this.world.protos.get(key)?.name || key;
  },

  xianEventConditionText(ev) {
    const xs = this.world.d.xianstory;
    if (xs?.eventConditionText) return xs.eventConditionText(ev);
    const parts = [];
    if (ev?.minLevel) parts.push(`等級 L${ev.minLevel}+`);
    for (const rid of ev?.requires || []) parts.push(`先完成 ${rid}`);
    for (const k of ev?.kills || []) parts.push(`擊殺 ${this.xianKillName(k)}`);
    if (ev?.survival) parts.push('撐過 5 回合絕境生存');
    if (ev?.pet) parts.push('需金童（噬金蟲王化形）');
    return parts.length ? parts.join('、') : '抵達指定房間即可';
  },

  xianLog(p) {
    const w = this.world;
    const st = this.xianStoryState(p);
    let o = '{HIM}【仙界主線・三大劇情高潮（修羅城／金源仙宮／太歲仙府）】{NOR}\n';
    // v125 仙界前期主線（L2027–L2779 真仙初期）：xianjie-stories XIANJIE_EARLY_MAINLINE 六章，進度由 xianstory.earlyChapterDone 讀取。
    const early = xianjieEarlyMainline();
    if (early.length) {
      const xs = w.d.xianstory;
      const doneEarly = Array.isArray(p.quests?.xianEarlyDone) ? p.quests.xianEarlyDone : [];
      const earlyDone = (ch) => doneEarly.includes(ch.id) || (xs?.earlyChapterDone ? xs.earlyChapterDone(p, ch) : false);
      o += `{HIY}【仙界前期主線・真仙初期（L2027–L2779）】{NOR}${early.filter((ch) => ch && ch.id && earlyDone(ch)).length}/${early.length}\n`;
      for (const ch of early) {
        if (!ch || !ch.id) continue;
        const done = earlyDone(ch);
        o += `  ${done ? '{HIG}✔' : '○'} 第${ch.chapter || '?'}章：${ch.label || ch.name || ch.id}（${ch.levels || '?'}）${done ? '（已完成）' : `｜${ch.desc || ''}｜指引：${ch.hint || ''}`}{NOR}\n`;
      }
    }
    for (const gkey of Object.keys(STORY_GROUPS)) {
      const g = STORY_GROUPS[gkey];
      const list = STORY_EVENTS.filter((e) => e.group === gkey);
      const doneN = list.filter((e) => !!st.events?.[e.id]).length;
      o += `  {HIY}${g.name}（${g.levels}）：事件 ${doneN}/${list.length}{NOR}｜${g.desc}\n`;
      if (gkey === 'xiuluo') {
        o += `    絕境生存 ${Number(st.xiuluo?.rounds) || 0}/5 回合｜魔主跨界傳送 ${st.xiuluo?.teleported ? '✔' : '○'}\n`;
      } else if (gkey === 'jinyuan') {
        o += `    場景狀態：${st.jinyuan?.state === 'ruins' ? '金源仙宮廢墟（jinyuan_ruins）' : '金源仙宮完好（jinyuan_intact）'}｜赤夢 ${st.jinyuan?.chimeng ? '✔' : '○'}｜妙法仙尊 ${st.jinyuan?.miaofa ? '✔' : '○'}\n`;
      } else if (gkey === 'taisui') {
        o += `    金童大羅級噬金仙 ${st.taisui?.jintongDaluo ? '✔' : '○'}｜太歲寶庫 ${st.taisui?.vaultOpened ? '✔' : '○'}\n`;
      }
      for (const ev of list) {
        const done = !!st.events?.[ev.id];
        o += `    ${done ? '{HIG}✔' : '○'} ${storyEventLabel(ev)}・${ev.name}【${ev.levels}】｜${w.room(ev.room)?.name || ev.room}（${ev.room}）{NOR}\n`;
        o += `        {CYN}條件：${this.xianEventConditionText(ev)}{NOR}\n`;
      }
    }
    return o;
  },

  // v124：可接／可進行內容（依玩家位面分區）。舊共享世界的 story.availableText 沿用原路徑。
  availableText(p) {
    const w = this.world;
    const plane = this.planeOf(p);
    if (plane === null) return w.d.story?.availableText?.(p) || '';
    if (plane === 'lingjie') return ''; // 靈界六章已於主線區塊完整呈現（與 v104 行為一致）
    if (plane === 'renjie') {
      const lines = (w.d.story?.available?.(p, true) || []).filter(({ line }) => String(line?.zone || '').startsWith('w-renjie-'));
      if (!lines.length) return '';
      let o = '{HIC}【可接的劇情・支線（人界）】{NOR}\n';
      for (const { line, locked, gear } of lines.slice(0, 8)) {
        o += `  ${line.title}（${w.d.story?.levelsOf?.(line) || line.levels || '?'}）：${w.d.story?.startHint?.(line) || ''}${gear?.length ? `，可得 ${gear.map((g) => g.name).join('、')}` : ''}${locked ? '（未解鎖）' : ''}\n`;
      }
      return o;
    }
    if (plane === 'xianjie') {
      const st = this.xianStoryState(p);
      const xs = w.d.xianstory;
      const lines = [];
      // v125 仙界前期主線（L2027–L2779 真仙初期）：XIANJIE_EARLY_MAINLINE 六章，進度由 xianstory.earlyChapterDone 讀取。
      const early = xianjieEarlyMainline();
      if (early.length) {
        const doneEarly = Array.isArray(p.quests?.xianEarlyDone) ? p.quests.xianEarlyDone : [];
        for (const ch of early) {
          if (!ch || !ch.id) continue;
          const done = doneEarly.includes(ch.id) || (xs?.earlyChapterDone ? xs.earlyChapterDone(p, ch) : false);
          lines.push(`  第${ch.chapter || '?'}章：${ch.label || ch.name || ch.id}（${ch.levels || '?'}）${done ? '（已完成）' : `（${ch.name || ''}，當前可推進）`}`);
        }
      }
      for (const gkey of Object.keys(STORY_GROUPS)) {
        const g = STORY_GROUPS[gkey];
        const list = STORY_EVENTS.filter((e) => e.group === gkey);
        const next = list.find((e) => !st.events?.[e.id]);
        if (!next) continue;
        let why = '';
        try {
          const r = xs?.eventReady?.(p, next);
          if (r && !r.ok) why = r.why;
        } catch (err) { swallow('quest.availableText', err); /* 選配 */ }
        lines.push(`  ${g.name}｜下一步 ${storyEventLabel(next)}・${next.name}（${next.levels}）｜${w.room(next.room)?.name || next.room}（${next.room}）\n      條件：${this.xianEventConditionText(next)}${why ? `\n      目前未達成：${why}` : '\n      目前條件已達成，可前往結算（lingjie xianjie story event ' + next.id + '）。'}`);
      }
      if (!lines.length) return '{HIG}仙界三大劇情高潮已全部完成。{NOR}\n';
      return '{HIC}【仙界劇情・當前可推進】{NOR}\n' + lines.join('\n') + '\n';
    }
    return '';
  },

  // 取得（必要時遷移）按師門分組的任務表。
  sectMap(p) {
    if (!p.quests) p.quests = { main: { step: 0, progress: {} }, sect: null, bounty: null, done: [] };
    let sects;
    if (typeof p.ensureQuestSects === 'function') sects = p.ensureQuestSects();
    else {
      const q = p.quests;
      if (!q.sects || typeof q.sects !== 'object' || Array.isArray(q.sects)) q.sects = {};
      if (q.sect && typeof q.sect === 'object' && q.sect.family && !q.sects[q.sect.family]) q.sects[q.sect.family] = q.sect;
      sects = q.sects;
    }
    // 舊存檔裡「討伐 3 名某首領」的任務收成 1 名。
    for (const s of Object.values(sects)) {
      if (s && (!s.kind || s.kind === 'kill') && s.count > 1 && this.world.isSingular(s.target)) {
        s.count = 1;
        s.n = Math.min(s.n || 0, 1);
      }
    }
    return sects;
  },

  sectQuestList(p) {
    return Object.values(this.sectMap(p)).filter((s) => s && s.family);
  },

  sectQuestOf(p, family) {
    return this.sectMap(p)[family] || null;
  },

  // 師門任務的指定覆命人：新任務由接任師父寫入 giver；舊存檔缺 s.giver 時以本門派實際師父補回，
  // 不用 p.master（多師門時 p.master 是最後拜入者，可能是別派）。
  sectGiverId(p, s) {
    return s?.giver || p?.masterForFamily?.(s?.family) || p?.master || null;
  },

  sectGiver(p, s) {
    const id = this.sectGiverId(p, s);
    return id ? this.world.protos.get(id) : null;
  },

  setSectQuest(p, s) {
    if (!s?.family) return null;
    this.sectMap(p)[s.family] = s;
    if (p.quests) p.quests._sectCurrent = s.family;
    return s;
  },

  removeSectQuest(p, family) {
    const map = this.sectMap(p);
    const old = map[family] || null;
    if (old) delete map[family];
    if (p.quests && p.quests._sectCurrent === family) p.quests._sectCurrent = Object.keys(map).at(-1) || null;
    return old;
  },

  // 精簡摘要：黃楓谷（2/3）、少林寺（可覆命）；無任務時回空字串。
  sectSummary(p) {
    const list = this.sectQuestList(p);
    if (!list.length) return '';
    return list.map((s) => {
      const famName = FAMILIES[s.family]?.name || s.family || '本門';
      const done = Number(s.n) >= Number(s.count);
      return `${famName}（${done ? '可覆命' : `${s.n}/${s.count}`}）`;
    }).join('、');
  },

  log(p) {
    const w = this.world;
    let o = '{HIC}◎ 任務日誌 ◎{NOR}\n';
    const plane = this.planeOf(p);
    const legacy = plane === null;
    const q = legacy ? this.current(p) : null;
    if (plane === 'renjie') {
      o += this.renjieLog(p);
      const zmLine = w.d.story?.lines?.get('w-renjie-zhuimo-bloodflame');
      if (zmLine) {
        const zmDone = (p.quests.linesDone || []).includes(zmLine.id);
        const zmSt = p.quests.lines?.[zmLine.id];
        o += '{HIY}【人界副本劇情】{NOR}\n';
        if (zmDone) o += `  {HIG}✔ ${zmLine.title}（已完成）{NOR}\n`;
        else if (zmSt) {
          const step = w.d.story.current(zmLine, zmSt);
          o += `  {HIY}▶ ${zmLine.title}（進行中 ${zmSt.step + 1}/${zmLine.steps.length}）{NOR}\n`;
          if (step) o += `      ${step.title}：${step.desc}\n`;
        } else {
          o += `  ○ ${zmLine.title}（${zmLine.levels}｜可接取：${w.d.story.startHint(zmLine)}）\n`;
        }
      }
    } else if (plane === 'xianjie') {
      o += this.xianLog(p);
    } else if (w.pureLingjie || plane === 'lingjie') {
      const ids = ['w-lingjie-mortal-path', 'w-lingjie-outer-rise', 'w-lingjie-tianyuan', 'w-lingjie-xuetian-wilds', 'w-lingjie-mojie', 'w-lingjie-fengyuan'];
      const chapters = ['第零章', '第一章', '第二章', '第三章', '第四章', '第五章'];
      o += '{HIY}【靈界主線・六章】{NOR}\n';
      for (let i = 0; i < ids.length; i++) {
        const id = ids[i];
        const line = w.d.story?.lines?.get(id);
        if (!line) continue;
        const done = (p.quests.linesDone || []).includes(id);
        const st = p.quests.lines?.[id];
        if (done) o += `  {HIG}✔ ${chapters[i]}：${line.title}（已完成）{NOR}\n`;
        else if (st) {
          const step = w.d.story.current(line, st);
          const hint = step ? w.d.story.stepHint(step) : '';
          o += `  {HIY}▶ ${chapters[i]}：${line.title}（進行中 ${st.step + 1}/${line.steps.length}）{NOR}\n`;
          if (step) o += `      ${step.title}：${step.desc}${hint ? `\n      {CYN}去哪裡：${hint}（travel quest 自動帶路）{NOR}` : ''}\n`;
        } else {
          const reqs = (line.requires || []).filter((rid) => !(p.quests.linesDone || []).includes(rid));
          o += `  ○ ${chapters[i]}：${line.title}${reqs.length ? `（未解鎖：先完成${reqs.map((rid) => w.d.story.lines.get(rid)?.title || rid).join('、')}）` : `（可開始：${w.d.story.startHint(line)}）`}\n`;
        }
      }
    } else if (q) {
      o += `{HIY}【主線・星墜之子 ${p.quests.main.step + 1}/${(w.legacyQuestData?.MAIN || []).length}】${q.title}{NOR}\n  ${q.desc}\n`;
      if (q.goal.type === 'lines' && q.goal.onlyWorlds) {
        const sp = this.storyProgress(p, q.goal);
        o += `  進度：${sp.lines}/${q.goal.count} 條異界劇情、${sp.worlds}/${q.goal.worlds || 1} 個世界\n`;
      } else if (q.goal.count > 1) o += `  進度：${this.progress(p, q)}/${q.goal.count}\n`;
      o += w.d.require.text(w.d.require.goalHints(p, q.goal));
    } else if (legacy && !this.world?.pureLingjie) o += '{HIG}【主線】星墜之子 已完成。{NOR}\n';
    const sectQuests = this.sectQuestList(p);
    if (sectQuests.length) {
      o += `{HIY}【師門任務（共 ${sectQuests.length} 件）】{NOR}\n`;
      for (const s of sectQuests) {
        const famName = FAMILIES[s.family]?.name || s.family || '本門';
        const giverProto = this.sectGiver(p, s);
        const giverName = giverProto?.name || '本門師父';
        const kind = s.kind || 'kill';
        const label = kind === 'collect' ? `收集${s.name}`
          : kind === 'deliver' ? `送密函給${s.toName || '同門'}`
          : `${s.verb || '擊殺'}${s.name}`;
        const done = Number(s.n) >= Number(s.count);
        o += `  {HIY}【師門・${famName}】{NOR}${label} ${s.n}/${s.count}`
          + (done ? `　{HIG}[已完成・向 ${giverName} 覆命]{NOR}\n` : `　指定覆命：${giverName}\n`)
          + w.d.require.text(w.d.require.sectHints(p, s));
      }
    } else if (plane === 'renjie' || plane === 'xianjie') {
      const planeLabel = plane === 'renjie' ? '人界' : '仙界';
      const joined = (p.sectList?.() || []).map((s) => FAMILIES[s.family]?.name || s.family).filter(Boolean);
      o += `{HIY}【師門任務】{NOR}所屬勢力：${joined.length ? joined.join('、') : `尚未拜入${planeLabel}門派`}｜${joined.length ? `可向${planeLabel}師門師父 ask 任務 接取師門差事（收集／送信／討伐）` : `尚未拜入${planeLabel}門派，無法接取師門差事`}。\n`;
    }
    const b = p.quests.bounty;
    if (b) o += `{HIY}【懸賞】{NOR}${b.text}（${b.n}/${b.count}）\n${b.n < b.count ? w.d.require.text(w.d.require.bountyHints(p, b)) : ''}`;
    if (legacy) {
      o += w.d.story?.logText(p) || '';
      o += this.availableText(p);
    } else if (plane === 'renjie' || plane === 'xianjie') {
      o += this.availableText(p);
    }
    if (p.wanted > 0) {
      const cur = w.pureLingjie ? '靈石' : '星團幣';
      if (plane === 'renjie') {
        o += `{HIR}【通緝】你被人界七派盟約通緝中，懸賞 ${p.wanted} ${cur}。可至天南坊市或大晉坊市向掌櫃繳交罰金（ask 掌櫃 about 罰金）。{NOR}\n`;
      } else if (plane === 'xianjie') {
        o += `{HIR}【通緝】你被仙界天庭通緝中，懸賞 ${p.wanted} ${cur}。可至各仙域坊市向掌櫃繳交罰金（ask 掌櫃 about 罰金）。{NOR}\n`;
      } else if (w.pureLingjie || plane === 'lingjie') {
        o += `{HIR}【通緝】你被青冥衛通緝中，懸賞 ${p.wanted} 靈石。可到天淵城醉仙茶樓向掌櫃繳交罰金（ask 掌櫃 about 罰金）。{NOR}\n`;
      } else {
        o += `{HIR}【通緝】你被星團法通緝中，懸賞 ${p.wanted} 星團幣。可以到王都酒館繳交罰金（ask 酒館老闆 about 罰金）。{NOR}\n`;
      }
    }
    if (legacy && !this.world?.pureLingjie) o += `已完成的主線：${(w.legacyQuestData?.MAIN || []).slice(0, p.quests.main.step).map((x) => x.title).join('、') || '無'}\n`;
    w && p.tell(o);
  },

  complete(p) {
    const w = this.world;
    if (w.pureLingjie) return; // 靈界六章主線由 story 推進與發獎，不呼叫舊 FSS MAIN。
    // 直接取目前步驟，不經過 current() 的自動檢查：避免在「已完成條件」的章節上手動呼叫
    // complete() 時先被 current() 自動完成一次、又重複完成下一步。
    const q = (w.legacyQuestData?.MAIN || [])[p.quests.main.step] || null;
    if (!q) return;
    p.tell(`\n{HIY}◆ 主線任務「${q.title}」完成！{NOR}\n${q.done}\n`);
    const r = q.reward || {};
    if (r.exp) {
      p.exp += r.exp;
      this.world.d.leveling?.gainCultivation?.(p, 50);
    }
    if (r.pot) p.pot = Math.min(w.d.combat.potCap(p), p.pot + r.pot);
    if (r.gold) p.gold += r.gold;
    for (const id of r.items || []) if (w.protos.has(id)) w.clone(id).moveTo(p);
    if (r.title && w.d.title.grant(p, r.title, { source: `主線・${q.title}` })) {
      w.d.channel.system(`{HIY}【星團】${p.name}完成了主線「${q.title}」，獲得稱號「${r.title}」！{NOR}`);
    } else w.d.channel.news?.(`${p.name}完成了主線任務「${q.title}」。`);
    p.tell(`{HIG}獎勵：${[r.exp && `${r.exp} 點經驗`, r.pot && `${r.pot} 點潛能`, r.gold && `${r.gold} 星團幣`, ...(r.items || []).map((i) => w.protos.get(i)?.name), r.title && `稱號「${r.title}」`].filter(Boolean).join('、')}{NOR}\n`);
    p.quests.main.step++;
    p.quests.main.progress = {};
    const next = this.current(p);
    if (next) p.tell(`\n{HIY}【主線】${next.title}{NOR}：${next.desc}\n`);
    else p.tell('\n{HIW}史坦德彗星漸漸遠去，萬界星門的九重光環卻依然亮著。主線「星墜之子」全部完成——往後的路，由你自己決定。{NOR}\n');
    // 完成後立即檢查下一步是否已滿足（join／fatima／lines／world，以及第三章的章節／境界／宗師條件）。
    this.checkMain(p);
    w.d.login.save(p);
  },

  // ---------- 第三章「萬界歸一」：自訂條件與即時推進 ----------
  // 會由 current／各 hook 自動檢查的 goal 型別；ask／kill／give／mhkill 只能由對應事件推進。
  isCheckGoal(goal) {
    return !!goal && ['chapter', 'realm', 'trial', 'join', 'fatima', 'lines', 'world', 'enter'].includes(goal.type);
  },

  // 一個已完成的異界故事線所屬世界（用 story line 的 zone 對應 zone.world；
  // 找不到 line 時容許以 w-xxx 前綴辨識，方便直接設定 linesDone 的存檔／測試）。
  storyWorldOf(id) {
    const line = this.world.d.story?.lines?.get?.(id);
    if (line?.zone) {
      const z = this.world.zones.get(line.zone);
      if (z?.world) return z.world.key || z.id;
    }
    const m = /^(w-(?:eastern|dream|jianghu|xiake|fengyun|kok|lost|xiuzhen|pili))(?:-|$)/.exec(String(id));
    return m ? m[1].slice(2) : null;
  },

  // 異界劇情進度：只計有 world 的 line（可要求 worlds 個不同世界）。
  storyProgress(p, goal = {}) {
    const ids = [...new Set(p.quests.linesDone || [])];
    const worlds = new Set();
    let lines = 0;
    for (const id of ids) {
      const world = this.storyWorldOf(id);
      if (!world) continue;
      lines++;
      worlds.add(world);
    }
    if (goal.onlyWorlds) return { lines, worlds: worlds.size };
    return { lines: ids.length, worlds: worlds.size };
  },

  // 章節條件是否達成（#13–#17 的自訂條件）。
  chapterReady(p, goal) {
    const id = goal.chapter || goal.id;
    const pr = p.quests.main.progress || {};
    if (id === 'fillmore-restart') {
      const tuned = Object.values(p.mhTune || {}).some((t) => t && ((Number(t.engine) || 0) + (Number(t.armor) || 0) + (Number(t.sword) || 0) > 0));
      const refit = !!pr.refit || tuned;
      const fillmoreDuel = Object.keys(p.sparCd || {}).some((k) => String(k).startsWith('fillmore/')) && Object.values(p.sparCd || {}).some((v) => Number(v) > (this.world.pulses || 0));
      const duel = (Number(pr.duel) || 0) > 0 || !!pr.fillmoreDuel || fillmoreDuel;
      return refit && duel;
    }
    if (id === 'sect-legacy') {
      const sects = p.sectList?.() || [];
      const legacyContrib = Number(p.contrib) || 0;
      const has50 = sects.some((s) => (Number(s.contrib) || 0) >= 50) || legacyContrib >= 50;
      const masterIsRank2 = (mid) => {
        const m = mid && this.world.protos.get(mid);
        return m?.master?.rank === 2;
      };
      let rank2 = !!pr.rank2 || masterIsRank2(p.master);
      for (const s of sects) if (masterIsRank2(s.master)) { rank2 = true; break; }
      for (const s of Object.values(p.families || {})) if (s && masterIsRank2(s.master)) { rank2 = true; break; }
      // 兌換鎮派信物：師門 token 物品（*-token）或 hook 標記。
      const token = !!pr.exchange || (p.inv || []).some((o) => /-token$/.test(o?.protoId || ''));
      return has50 && (rank2 || token);
    }
    return false;
  },

  goalMet(p, goal) {
    if (!goal) return false;
    const w = this.world;
    switch (goal.type) {
      case 'chapter': return this.chapterReady(p, goal);
      case 'realm': return (Number(p.realm) || 0) >= (goal.minRealm ?? 7) || (!!goal.story && (p.quests.linesDone || []).includes(goal.story));
      case 'trial': {
        if ((Number(p.tower) || 0) >= (goal.tower ?? 30)) return true;
        if ((goal.stories || []).some((id) => (p.quests.linesDone || []).includes(id))) return true;
        // 只認試煉塔／宗師檢定對應的稱號；第二章的「萬界行者」不算宗師之證。
        return (p.titles || []).some((t) => ['凌霄問道者', '六天終焉', '登塔者'].includes(t));
      }
      case 'lines': {
        if (goal.onlyWorlds) {
          const sp = this.storyProgress(p, goal);
          return sp.lines >= goal.count && sp.worlds >= (goal.worlds || 1);
        }
        return (p.quests.linesDone?.length || 0) >= goal.count;
      }
      case 'join': return !!(p.sectList?.().length || p.family);
      case 'fatima': return !!p.fatima;
      case 'world': return !!w.zones.get(p.room()?.zone)?.world;
      case 'enter': return p.room()?.id === goal.room;
      default: return false;
    }
  },

  // 檢查目前主線：對可即時判定的 goal，若已達成則自動完成並繼續看下一步。
  checkMain(p) {
    if (this.world?.pureLingjie) return false;
    if (!p?.quests?.main || this._checkingMain) return false;
    this._checkingMain = true;
    let changed = false;
    try {
      const MAIN = this.world?.legacyQuestData?.MAIN || [];
      for (let guard = 0; guard < MAIN.length + 2; guard++) {
        const q = MAIN[p.quests.main.step];
        if (!q || !this.isCheckGoal(q.goal) || !this.goalMet(p, q.goal)) break;
        this.complete(p);
        changed = true;
      }
    } finally {
      this._checkingMain = false;
    }
    return changed;
  },

  // ---------- 第三章 hooks（由各系統／測試呼叫；有的僅作即時檢查入口） ----------
  onRefit(p) { return this.checkMain(p); },
  onRealm(p) { return this.checkMain(p); },
  onTower(p) { return this.checkMain(p); },
  onSectExchange(p) {
    if (p?.quests?.main) p.quests.main.progress.exchange = true;
    return this.checkMain(p);
  },
  onSectRank2(p) {
    if (p?.quests?.main) p.quests.main.progress.rank2 = true;
    return this.checkMain(p);
  },
  onSparWin(p, npc) {
    if (!p?.quests?.main) return false;
    const protoId = String(npc?.protoId || npc?.id || '');
    const fillmore = protoId.startsWith('fillmore/') || p.room()?.zone === 'fillmore';
    const q = (this.world.legacyQuestData?.MAIN || [])[p.quests.main.step];
    if (fillmore || q?.id === 'fillmore-restart') {
      const pr = p.quests.main.progress;
      pr.duel = (Number(pr.duel) || 0) + 1;
      if (fillmore) pr.fillmoreDuel = true;
    }
    return this.checkMain(p);
  },

  onAsk(p, npc, topic) {
    const w = this.world;
    const q = this.current(p);
    if (q && q.goal.type === 'ask' && npc.protoId === q.goal.npc && match(topic, q.goal.topic)) {
      this.complete(p);
      return true;
    }
    // 已入門的弟子向本門師父打聽「任務」時，優先接師門任務；即使這位師父同時是劇情線的開始者，
    // 也不會被劇情的「任務」關鍵字吃掉。非本門弟子或一般玩家問劇情時，仍走原本的劇情流程。
    const sectTopic = npc.master && !npc.master.public && match(topic, '任務|quest|job|工作|覆命|完成');
    if (sectTopic && p.sectForFamily(npc.master.family)) return this.sectQuest(p, npc), true;
    const rjHit = !!this.renjieRecordAsk(p, npc, topic);
    const xsHit = !!w.d.xianstory?.onAsk?.(p, npc, topic);
    const v138Hit = !!w.d.v138Quests?.onAsk?.(p, npc, topic);
    const v153Hit = !!w.d.v153Quests?.onAsk?.(p, npc, topic);
    if (w.d.partner?.onAsk?.(p, npc, topic)) return true;
    if (w.d.story?.onAsk(p, npc, topic)) return true;
    if (rjHit || xsHit || v138Hit || v153Hit) {
      // v138/v153 只輸出進度提示；若 NPC 自身有對應對話且未由 rj/xs 印出專屬台詞，讓 NPC 說出答覆後回 true（避免 std.js 再印「這個我不太清楚」）。
      if (!rjHit && !xsHit) {
        const ans = npc.answer?.(topic);
        if (ans) npc.say(ans);
      }
      return true;
    }
    if (sectTopic) return this.sectQuest(p, npc), true;
    if (npc.has('bounty') && match(topic, '懸賞|bounty|賞金')) return this.bounty(p, npc), true;
    if (npc.has('bounty') && match(topic, '罰金|fine|自首')) return this.payFine(p, npc), true;
    if (!w.pureLingjie && npc.has('mhdealer') && match(topic, '借機|練習機|loan|借')) return w.d.mecha.loan(p, npc), true;
    if (npc.has?.('spar') && match(topic, '切磋|練功|過招|指點|請教|spar')) {
      npc.say(`想過幾招？隨時可以。輸入 fight ${npc.ids?.[0] || npc.name}，我會配合你的功力出手，打完再跟你說說心得。`);
      return true;
    }
    if (!w.pureLingjie && npc.has('meister') && match(topic, '披露會|ceremony|法提瑪|fatima') && q?.id === 'ceremony') {
      npc.say('披露會隨時可以開始，你只要在這裡輸入 attend 就行了。');
      return true;
    }
    return false;
  },

  onGive(p, npc, item) {
    const q = this.current(p);
    if (q && q.goal.type === 'give' && npc.protoId === q.goal.npc && item.protoId === q.goal.item) {
      p.tell(`你把${item.name}交給了${npc.name}。\n`);
      item.moveTo(null);
      this.complete(p);
      return true;
    }
    const s = this.sectQuestList(p).find((x) => x.kind === 'deliver' && x.n < x.count && npc.protoId === x.target && item.protoId === x.item && (!item.questFamily || item.questFamily === x.family));
    if (s) {
      item.moveTo(null);
      s.n = s.count;
      const giver = this.sectGiver(p, s);
      const famName = FAMILIES[s.family]?.name || s.family || '本門';
      npc.say('密函我收下了，替我向尊師問好。');
      p.tell(`{HIC}【師門任務・${famName}】密函已交給${npc.name}。回去向${giver?.name || '師父'}覆命：ask ${giver?.name || '師父'} about 任務。{NOR}\n`);
      return true;
    }
    return !!this.world.d.story?.onGive(p, npc, item);
  },

  onKill(p, npc) {
    const w = this.world;
    w.d.cultivate.onTrialKilled(p, npc);
    w.d.lingjie?.onXianTrialKill?.(p, npc);
    w.d.tower?.onKill(p, npc);
    w.d.story?.onKill(p, npc);
    this.renjieRecordKill(p, npc);
    const q = this.current(p);
    if (q && (q.goal.type === 'kill' || (q.goal.type === 'mhkill' && p.mech)) && npc.protoId === q.goal.target) {
      const pr = p.quests.main.progress;
      pr.n = (pr.n || 0) + 1;
      if (pr.n >= (q.goal.count || 1)) this.complete(p);
    }
    for (const s of this.sectQuestList(p)) {
      if ((!s.kind || s.kind === 'kill') && npc.protoId === s.target && s.n < s.count) {
        s.n++;
        const famName = FAMILIES[s.family]?.name || s.family || '本門';
        const giver = this.sectGiver(p, s);
        p.tell(`{HIC}【師門任務・${famName}】${s.name} ${s.n}/${s.count}${s.n >= s.count ? `，任務完成！回去向${giver?.name || '師父'}覆命吧。` : ''}{NOR}\n`);
      }
    }
    const b = p.quests.bounty;
    if (b && npc.protoId === b.target && (!b.mh || p.mech)) {
      b.n++;
      if (b.n >= b.count) {
        p.gold += b.gold;
        p.exp += b.exp;
        this.world.d.leveling?.gainCultivation?.(p, 30);
        p.fame += 5;
        const plane = this.planeOf(p);
        if (w.pureLingjie || plane === 'renjie' || plane === 'xianjie') {
          const label = plane === 'renjie' ? '人界' : plane === 'xianjie' ? '仙界' : '靈界';
          const board = plane === 'renjie' ? '人界盟約' : plane === 'xianjie' ? '仙界天庭' : '青冥衛';
          p.tell(`{HIY}【${label}懸賞】委託完成！賞金 ${b.gold} 靈石與 ${b.exp} 點${this.world.pureLingjie ? '閱歷' : '經驗'}已經入帳。{NOR}\n`);
          w.d.channel.system(`{HIM}【${label}】${p.name}完成了${board}懸賞：${b.name || npc.name}${b.count > 1 ? ` ×${b.count}` : ''}，領走 ${b.gold} 靈石。{NOR}`);
        } else {
          p.tell(`{HIY}【懸賞】委託完成！賞金 ${b.gold} 星團幣與 ${b.exp} 點經驗已經入帳。{NOR}\n`);
          w.d.channel.news?.(`${p.name}完成了懸賞令：${b.name || npc.name}${b.count > 1 ? ` ×${b.count}` : ''}，領走 ${b.gold} 星團幣的賞金！`);
        }
        p.quests.bounty = null;
      } else p.tell(`{HIC}【懸賞】${b.n}/${b.count}{NOR}\n`);
    }
    this.checkMain(p);
  },

  onEnter(p, room) {
    this.world.d.story?.onEnter(p, room);
    if (room?.id) this.renjieRecordRoom(p, room.id);
    if (room?.id?.startsWith('w-xianjie-')) {
      try { this.world.d.xianstory?.onEnter?.(p, room); } catch (err) { swallow('quest.onEnter', err); /* 選配 */ }
    }
    this.checkMain(p);
    const q = this.current(p);
    if (q && q.goal.type === 'enter' && room.id === q.goal.room) this.complete(p);
    if (q && q.goal.type === 'world' && this.world.zones.get(room.zone)?.world) this.complete(p);
  },

  // 完成一條異界劇情線之後
  onLineDone(p) {
    this.checkMain(p);
    const q = this.current(p);
    if (!q || q.goal.type !== 'lines') return;
    if (this.goalMet(p, q.goal)) { this.complete(p); return; }
    const n = this.progress(p, q);
    if (q.goal.onlyWorlds) {
      const sp = this.storyProgress(p, q.goal);
      p.tell(`{HIY}【主線】${q.title}：${sp.lines}/${q.goal.count} 條異界劇情、${sp.worlds}/${q.goal.worlds || 1} 個世界{NOR}\n`);
    } else p.tell(`{HIY}【主線】${q.title}：${n}/${q.goal.count}{NOR}\n`);
  },

  // 目前主線步驟的進度數字
  progress(p, q = this.current(p)) {
    if (!q) return 0;
    if (q.goal.type === 'lines') {
      if (q.goal.onlyWorlds) return this.storyProgress(p, q.goal).lines;
      return p.quests.linesDone?.length || 0;
    }
    if (q.goal.type === 'realm' || q.goal.type === 'trial') return this.goalMet(p, q.goal) ? 1 : 0;
    if (q.goal.type === 'chapter') return this.goalMet(p, q.goal) ? 1 : 0;
    return p.quests.main.progress.n || 0;
  },

  onJoin(p) {
    this.checkMain(p);
    const q = this.current(p);
    if (q && q.goal.type === 'join') this.complete(p);
  },

  onFatima(p) {
    this.checkMain(p);
    const q = this.current(p);
    if (q && q.goal.type === 'fatima') this.complete(p);
  },

  onGet(p, it) {
    const w = this.world;
    w.d.story?.onGet(p);
    for (const s of this.sectQuestList(p)) {
      if (s.kind === 'collect' && it?.protoId === s.item && s.n < s.count) {
        s.n = Math.min(s.count, this.countItem(p, s.item));
        if (s.n >= s.count) {
          const famName = FAMILIES[s.family]?.name || s.family || '本門';
          const giver = this.sectGiver(p, s);
          p.tell(`{HIC}【師門任務・${famName}】${s.name}已集齊，回去向${giver?.name || '師父'}覆命吧。{NOR}\n`);
        }
      }
    }
    if (it?.quality && it.quality !== 'common') w.d.guide?.hint(p, 'gear');
    w.d.fanren?.hintItemAcquired?.(p, it);
    if (w.d.items && w.d.items.carried(p) > w.d.items.maxWeight(p) * 0.85) w.d.guide?.hint(p, 'heavy');
    this.checkMain(p);
  },
  onSay() {},

  // ---------- 師門任務：擊殺／收集／送信 ----------
  ownSectFamilies(p) {
    return new Set((p.sectList?.() || []).map((x) => x.family));
  },

  countItem(p, itemId) {
    return (p.inv || []).filter((o) => o.protoId === itemId).length;
  },

  takeItems(p, itemId, n) {
    let left = Math.max(0, Number(n) || 0);
    for (const it of [...(p.inv || [])]) {
      if (left <= 0) break;
      if (it.protoId === itemId) { it.moveTo(null); left--; }
    }
  },

  // 密函是 flags:['quest']，不能賣也不能丟；取消、叛師、完成時都要從背包／倉庫收回，
  // 否則會有一件永遠清不掉的任務物品卡在玩家身上。
  dropSectErrandItems(p, target = null) {
    const list = target ? [target] : this.sectQuestList(p);
    // 每件送信差事恰好對應一封密函；多師門同時送信時只收回被取消／完成那一門的「一封」，
    // 不可用 protoId 一次清空同名密函，否則會誤刪其他師門仍在進行的信件。
    for (const s of list) {
      if (!s || s.kind !== 'deliver' || !s.item) continue;
      const it = (p.inv || []).find((o) => o.protoId === s.item);
      if (it) it.moveTo(null);
      else if (Array.isArray(p.storage)) {
        const i = p.storage.findIndex((d) => d?.p === s.item);
        if (i >= 0) p.storage.splice(i, 1);
      }
    }
  },

  // deliver 收件人：SECT_CONTACTS 列出的同門，或同 family 的另一位師父（含 rank 1／rank 2）；
  // 排除發任務的師父本人，且收件人等級不可高出玩家 25 級以上（低階不被派去找高階人物）。
  deliverContact(p, family, power, giverId) {
    const w = this.world;
    const ids = [];
    if ((this.world.legacyQuestData?.SECT_CONTACTS || {})[family]) ids.push(this.world.legacyQuestData.SECT_CONTACTS[family]);
    for (const proto of w.protos.values()) {
      if (proto.kind === 'npc' && proto.master && proto.master.family === family) ids.push(proto.id);
    }
    const seen = new Set();
    const pool = [];
    for (const id of ids) {
      if (!id || id === giverId || seen.has(id)) continue;
      seen.add(id);
      const proto = w.protos.get(id);
      if (!proto || proto.kind !== 'npc') continue;
      if (proto.master && proto.master.family !== family) continue;
      // 主動怪（例如岳不群）不能當收件人：低階玩家一進房就會被打，還沒機會給信。
      if ((proto.flags || []).includes('aggressive')) continue;
      if (!w.d.nav.spawnRoomOf(id)) continue;
      if ((proto.level || 1) > power + CONTACT_GAP) continue;
      pool.push(proto);
    }
    return pool.length ? w.rng.pick(pool) : null;
  },

  sectGroupOf(family) {
    const f = String(family || '');
    if (f.startsWith('rj-')) return String(FAMILIES[f]?.home || '').split('/')[0] || null;
    if (f.startsWith('xian-')) return 'xianjie';
    return LINGJIE_SECT_GROUPS[f] || null;
  },

  // v125/v134 人界擊殺池：人界可獵殺妖獸／首領（師尊、女角與安全區除外），依所在板塊分組。
  renjieTargets(w) {
    const out = [];
    for (const p of w.protos.values()) {
      if (p.kind !== 'npc' || !p._renjie) continue;
      const zone = String(p.zone || '');
      if (!zone.startsWith('w-renjie-')) continue;
      if (p.shop || p.master) continue;
      const flags = p.flags || [];
      if (flags.includes('renjie-woman') || flags.includes('shopkeeper') || flags.includes('nokill')) continue;
      if (!Number.isFinite(p.level) || p.level <= 0) continue;
      if (!(flags.includes('animal') || flags.includes('boss'))) continue;
      const sr = w.d.nav?.spawnRoomOf?.(p.id);
      if (!sr || w.room(sr)?.has('safe')) continue;
      out.push({
        target: p.id, name: p.name, min: Math.max(0, p.level - 450), max: p.level + 450,
        unit: p.gender === 'none' ? '隻' : '名', verb: '討伐', groups: [zone],
      });
    }
    return out;
  },

  // v125/v134 仙界擊殺池：仙界板塊內妖獸／首領原型（排除安全區與師尊），以仙界整體為分組。
  xianjieTargets(w) {
    const out = [];
    for (const p of w.protos.values()) {
      if (p.kind !== 'npc') continue;
      const zone = String(p.zone || '');
      if (!zone.startsWith('w-xianjie-')) continue;
      if (p.shop || p.master) continue;
      const flags = p.flags || [];
      if (flags.includes('shopkeeper') || flags.includes('innkeeper') || flags.includes('nokill')) continue;
      if (!Number.isFinite(p.level) || p.level < 2027) continue;
      if (!(flags.includes('animal') || flags.includes('boss'))) continue;
      const sr = w.d.nav?.spawnRoomOf?.(p.id);
      if (!sr || w.room(sr)?.has('safe')) continue;
      out.push({
        target: p.id, name: p.name, min: Math.max(2027, p.level - 600), max: p.level + 900,
        unit: '名', verb: '討伐', groups: ['xianjie'],
      });
    }
    return out;
  },
  matchesSectPool(entry, family) {
    if (!entry) return false;
    const hasFam = Array.isArray(entry.families) && entry.families.length > 0;
    const hasGrp = Array.isArray(entry.groups) && entry.groups.length > 0;
    if (!hasFam && !hasGrp) return true;
    if (hasFam && entry.families.includes(family)) return true;
    const group = this.sectGroupOf(family);
    if (hasGrp && group && entry.groups.includes(group)) return true;
    return false;
  },

  // 兩層去重：先排除「其他門派進行中」的同目標，再避開剛完成的 lastCompletedSectTask（與該門上一輪）。
  activeOtherSectKeys(p, family) {
    const keys = new Set();
    for (const s of this.sectQuestList(p)) {
      if (!s || s.family === family) continue;
      if (s.target) keys.add(s.target);
      if (s.item) keys.add(s.item);
      if (s.id) keys.add(s.id);
    }
    return keys;
  },

  recentSectKeys(p, family) {
    const keys = new Set();
    const push = (rec) => {
      if (!rec) return;
      if (typeof rec === 'string') { keys.add(rec); return; }
      if (rec.key) keys.add(rec.key);
      if (rec.target) keys.add(rec.target);
      if (rec.item) keys.add(rec.item);
      if (rec.id) keys.add(rec.id);
    };
    push(p?.quests?.lastCompletedSectTask);
    push(p?.quests?.lastCompletedBySect?.[family]);
    return keys;
  },

  filterDedup(list, p, family, keyFn, allowFallback = true) {
    if (!list.length) return [];
    const active = this.activeOtherSectKeys(p, family);
    const recent = this.recentSectKeys(p, family);
    const isHit = (item, set) => {
      const k = keyFn(item);
      if (Array.isArray(k)) return k.some((x) => x && set.has(x));
      return !!(k && set.has(k));
    };
    const best = list.filter((x) => !isHit(x, active) && !isHit(x, recent));
    if (best.length) return best;
    const noActive = list.filter((x) => !isHit(x, active));
    if (noActive.length) return noActive;
    return allowFallback ? list : [];
  },

  // v130：人界收集差事動態提示房——玩家所在板塊（w-renjie-*）的商店掌櫃房；在商店房即取該房，
  // 否則於同板塊 exits 內 BFS 取最近商店房；不在人界板塊時退回荊州萬寶樓。靈界／仙界仍用各自靜態 hintRoom。
  renjieShopRoomNear(p) {
    const w = this.world;
    const fallback = 'w-renjie-jingzhou/wanbao-tower';
    const room = p?.room?.();
    const zoneId = room && String(room.zone || '').startsWith('w-renjie-') ? room.zone : null;
    const fallbackOk = !!w.room(fallback);
    if (!zoneId) return fallbackOk ? fallback : null;
    const z = w.zones?.get(zoneId);
    if (!z) return fallbackOk ? fallback : null;
    // v141：只賣兵甲的鋪子辦不了收集差事，提示房要指向有雜貨丹藥的商店。
    const isShop = (r) => (r?.spawns || []).some((s) => {
      const pr = w.protos.get(s.id);
      return pr?.kind === 'npc' && (pr.shop?.sells || []).some((ref) => {
        const it = w.protos.get(w.resolveId(pr.zone, ref));
        return it && !it.weapon && !it.armor && !it.food && !it.drink && it.type !== 'book';
      });
    });
    if (room && isShop(room)) return room.id;
    const startId = room?.id || null;
    if (startId) {
      const seen = new Set([startId]);
      const queue = [[startId, 0]];
      while (queue.length) {
        const [rid, d] = queue.shift();
        const r = w.room(rid);
        if (!r || r.zone !== zoneId) continue;
        if (d > 0 && isShop(r)) return r.id;
        for (const to of Object.values(r.exits || {})) {
          if (!to || seen.has(to)) continue;
          const nr = w.room(to);
          if (!nr || nr.zone !== zoneId) continue;
          seen.add(to);
          queue.push([to, d + 1]);
        }
      }
    }
    const any = z.rooms.find((r) => isShop(r));
    return any?.id || (fallbackOk ? fallback : null);
  },

  errandPool(p, family, power, giverId) {
    const w = this.world;
    const poolPlane = sectFamilyPlane(family) || (w.pureLingjie ? this.planeOf(p) : null);
    if (poolPlane === 'renjie') {
      const hintRoom = this.renjieShopRoomNear(p);
      return RENJIE_ERRANDS.filter((e) => power >= e.min && power <= e.max
        && w.protos.has(e.item) && (!e.hintRoom || w.room(e.hintRoom)))
        .map((e) => ({ ...e, ...(e.kind === 'collect' && hintRoom ? { hintRoom } : {}) }));
    }
    if (poolPlane === 'xianjie') {
      return XIANJIE_ERRANDS.filter((e) => power >= e.min && power <= e.max && w.protos.has(e.item)).map((e) => ({ ...e }));
    }
    if (poolPlane === 'lingjie') {
      const valid = PURE_LINGJIE_ERRANDS.filter((e) => power >= e.min && power <= e.max
        && w.protos.has(e.item) && (!e.hintRoom || w.room(e.hintRoom)));
      const scoped = valid.filter((e) => {
        if (Array.isArray(e.families) && e.families.includes(family)) return true;
        const g = this.sectGroupOf(family);
        if (Array.isArray(e.groups) && g && e.groups.includes(g)) return true;
        return !e.families && !e.groups;
      });
      return scoped.length ? scoped : valid;
    }
    const out = [];
    for (const e of this.world.legacyQuestData?.SECT_ERRANDS || []) {
      if (power < e.min || power > e.max) continue;
      if (!w.protos.has(e.item)) continue;
      if (e.kind === 'deliver') {
        const c = this.deliverContact(p, family, power, giverId);
        if (!c) continue;
        out.push({ ...e, contact: c.id, toName: c.name });
      } else if (e.kind === 'collect') {
        if (e.hintRoom && !w.room(e.hintRoom)) continue;
        out.push({ ...e });
      }
    }
    return out;
  },

  startSectErrand(p, npc, family, e) {
    const w = this.world;
    const famName = FAMILIES[family]?.name || '本門';
    if (e.kind === 'deliver') {
      this.setSectQuest(p, {
        kind: 'deliver', id: e.id, family, giver: npc.protoId,
        target: e.contact, toName: e.toName,
        item: e.item, name: e.name, unit: e.unit || '封', count: e.count || 1, n: 0,
      });
      const letter = w.clone(e.item);
      // 實體密函標記所屬師門，兩個師門同時送同一款密函給同一收件人時也不會誤判。
      letter.questFamily = family;
      letter.moveTo(p);
      npc.say(`${famName}有一件師門任務委託：${e.text}收件人是${e.toName}（${w.room(w.d.nav.spawnRoomOf(e.contact))?.name || '同門'}）。`);
      p.tell(w.d.require.text(w.d.require.sectHints(p, this.sectQuestOf(p, family))));
      return;
    }
    const n = Math.min(e.count, this.countItem(p, e.item));
    const dynHint = e.kind === 'collect' && sectFamilyPlane(family) === 'renjie' ? this.renjieShopRoomNear(p) : null;
    const hintRoom = dynHint || e.hintRoom;
    this.setSectQuest(p, {
      kind: 'collect', id: e.id, family, giver: npc.protoId,
      item: e.item, name: e.name, unit: e.unit || '份', count: e.count, n,
      ...(hintRoom ? { hintRoom } : {}),
      ...(e.hintNpc ? { hintNpc: e.hintNpc } : {}),
    });
    npc.say(`${famName}有一件師門任務委託：${e.text}${n >= e.count ? '（你身上已經備齊了，拿來給我吧。）' : ''}`);
    p.tell(w.d.require.text(w.d.require.sectHints(p, this.sectQuestOf(p, family))));
  },

  finishSectQuest(p, npc, s, family) {
    const w = this.world;
    const kind = s.kind || 'kill';
    if (kind === 'collect') this.takeItems(p, s.item, s.count);
    if (kind === 'deliver') this.dropSectErrandItems(p, s);
    const isKill = kind === 'kill';
    const lvl = isKill ? (w.protos.get(s.target)?.level || 10) : Math.max(1, w.d.skills.power(p));
    const mult = isKill ? s.count : (kind === 'collect' ? s.count : 1);
    const exp = Math.round(mult * (40 + lvl * lvl * 0.6));
    const pot = Math.round(exp / 2);
    const contrib = (kind === 'deliver' ? 1 : s.count) * 3;
    p.exp += exp;
    w.d.leveling?.gainCultivation?.(p, 20);
    p.pot = Math.min(w.d.combat.potCap(p), p.pot + pot);
    const now = p.sectForFamily(family);
    if (!now || !p.addSectContrib(family, contrib)) p.contrib += contrib;
    p.fame += 2;
    if (p.quests) {
      const doneRec = { family, kind, key: s.id || s.target || s.item, target: s.target || null, item: s.item || null, id: s.id || null };
      p.quests.lastCompletedSectTask = doneRec;
      if (!p.quests.lastCompletedBySect || typeof p.quests.lastCompletedBySect !== 'object') p.quests.lastCompletedBySect = {};
      p.quests.lastCompletedBySect[family] = { ...doneRec };
    }
    this.removeSectQuest(p, family);
    npc.say('做得好！這是你應得的。');
    const what = kind === 'collect' ? `繳交 ${s.count} ${s.unit || '份'}${s.name}`
      : kind === 'deliver' ? `送密函給${s.toName || '同門'}`
      : `${s.verb || '除掉'} ${s.count} ${s.unit || '隻'}${s.name}`;
    w.d.channel.news?.(`${p.name}完成了${FAMILIES[family]?.name || ''}的師門任務：${what}。`);
    const remain = this.sectQuestList(p);
    return p.tell(`{HIG}你完成了${FAMILIES[family]?.name || family}的師門任務，獲得 ${exp} 點經驗、${pot} 點潛能、${contrib} 點師門貢獻。${remain.length ? `仍身負 ${remain.length} 件師門任務（輸入 quest 查看）。` : ''}{NOR}\n`);
  },

  sectQuest(p, npc) {
    const w = this.world;
    const family = npc.master.family;
    const mem = p.sectForFamily(family);
    if (!mem) return npc.say('你不是本門弟子，本門的事不勞你費心。');
    // 同一師門限一件；其他師門的任務各自留在 p.quests.sects，互不阻擋。
    const s = this.sectQuestOf(p, family);
    if (s) {
      const kind = s.kind || 'kill';
      // collect：回報時先看背包；但「n 已達 count」時不重算，讓手動設定 n=count 的存檔／測試可完成。
      if (kind === 'collect' && s.n < s.count) s.n = Math.min(s.count, this.countItem(p, s.item));
      if (s.n >= s.count) {
        // 送信／收集要回原師父覆命；不要把收件人或其他同門師父當成回報對象。
        const giverId = this.sectGiverId(p, s);
        if (giverId && giverId !== npc.protoId) {
          const giver = this.sectGiver(p, s);
          return npc.say(`這件師門任務是${giver?.name || '本門師父'}交辦的，回去向他覆命吧。`);
        }
        return this.finishSectQuest(p, npc, s, family);
      }
      if (kind === 'collect') npc.say(`你的任務是收集 ${s.count} ${s.unit || '份'}${s.name}，現在才 ${s.n} ${s.unit || '份'}，還不快去！（放棄本門任務：quest cancel ${FAMILIES[family]?.name || family}）`);
      else if (kind === 'deliver') npc.say(`密函還沒送到${s.toName || '同門'}手上嗎？快去，別耽誤了！（放棄本門任務：quest cancel ${FAMILIES[family]?.name || family}）`);
      else npc.say(`你的任務是${s.verb || '除掉'} ${s.count} ${s.unit || '隻'}${s.name}，現在才 ${s.n} ${s.unit || '隻'}，還不快去！（放棄本門任務：quest cancel ${FAMILIES[family]?.name || family}）`);
      p.tell(w.d.require.text(w.d.require.sectHints(p, s)));
      return;
    }
    const power = w.d.skills.power(p);
    const poolPlane = sectFamilyPlane(family) || (w.pureLingjie ? this.planeOf(p) : null);
    const lingjiePool = poolPlane === 'lingjie';
    const renjiePool = poolPlane === 'renjie';
    const xianPool = poolPlane === 'xianjie';
    const levelPower = Number.isFinite(Number(p.level)) ? Number(p.level) : 0;
    const rank = lingjiePool
      ? (levelPower || w.d.leveling?.levelOf?.(p) || power)
      : (renjiePool || xianPool ? (levelPower || power) : power);
    const rawErrands = this.errandPool(p, family, rank, npc.protoId);
    const errands = this.filterDedup(rawErrands, p, family, (e) => [e.id, e.item, e.contact], false);
    if (errands.length && w.rng.chance(ERRAND_CHANCE)) return this.startSectErrand(p, npc, family, w.rng.pick(errands));
    // 擊殺型：排除玩家自己門派的師父（含 rank 2），免得被派去殺自己師父／同門長輩。
    const ownFamilies = this.ownSectFamilies(p);
    const sourceTargets = lingjiePool
      ? PURE_LINGJIE_SECT_TARGETS
      : renjiePool ? this.renjieTargets(w)
        : xianPool ? this.xianjieTargets(w)
          : (w.legacyQuestData?.SECT_TARGETS || []);
    const all = sourceTargets.filter((t) => {
      const proto = w.protos.get(t.target);
      if (!proto) return false;
      if (proto.master && ownFamilies.has(proto.master.family)) return false;
      if (w.pureLingjie) {
        if (proto.master) return false;
        const sr = w.d.nav?.spawnRoomOf?.(t.target);
        if (!sr || w.room(sr)?.has('safe')) return false;
      }
      return true;
    });
    let pool = [];
    if (lingjiePool || renjiePool || xianPool) {
      const exactFamily = all.filter((t) => Array.isArray(t.families) && t.families.includes(family) && rank >= t.min && rank <= t.max);
      const groupMatch = all.filter((t) => this.matchesSectPool(t, family) && rank >= t.min && rank <= t.max);
      if (exactFamily.length) {
        const freshExact = this.filterDedup(exactFamily, p, family, (t) => t.target, false);
        pool = freshExact.length ? freshExact : (this.filterDedup(groupMatch, p, family, (t) => t.target, false));
      }
      if (!pool.length && groupMatch.length) {
        pool = this.filterDedup(groupMatch, p, family, (t) => t.target, false);
      }
      if (!pool.length) {
        const groupAll = all.filter((t) => this.matchesSectPool(t, family));
        const belowGroup = groupAll.filter((t) => t.min <= rank).sort((a, b) => b.min - a.min).slice(0, 4);
        if (belowGroup.length) pool = this.filterDedup(belowGroup, p, family, (t) => t.target, false);
      }
      if (!pool.length) {
        const band = all.filter((t) => rank >= t.min && rank <= t.max);
        pool = this.filterDedup(band, p, family, (t) => t.target, true);
      }
      if (!pool.length) {
        const fallback = all.filter((t) => t.min <= rank).sort((a, b) => b.min - a.min).slice(0, 4);
        pool = this.filterDedup(fallback.length ? fallback : all, p, family, (t) => t.target, true);
      }
    } else {
      const band = all.filter((t) => rank >= t.min && rank <= t.max);
      pool = this.filterDedup(band, p, family, (t) => t.target, true);
    }
    // pool 空時取 min<=power 中 min 最大者（不再固定退回 village/wild-boar）。
    const pick = pool.length ? w.rng.pick(pool) : (all.filter((t) => t.min <= rank).sort((a, b) => b.min - a.min)[0] || all[0]);
    if (!pick) return npc.say('最近天下太平，沒什麼事要你辦。');
    const count = w.isSingular(pick.target) ? 1 : (pick.count ?? 2 + w.rng.int(3)); // 首領只有一位
    const created = this.setSectQuest(p, { target: pick.target, name: pick.name, count, n: 0, family, giver: npc.protoId, ...(pick.unit ? { unit: pick.unit } : {}), ...(pick.verb ? { verb: pick.verb } : {}) });
    npc.say(`${FAMILIES[family].name}有一件師門任務委託：${pick.name}${pick.verb ? '近來在江湖上橫行' : '為害鄉里'}。你去${pick.verb || '除掉'} ${count} ${pick.unit || '隻'}${pick.name}，回來向我覆命。`);
    p.tell(w.d.require.text(w.d.require.sectHints(p, created)));
  },

  cancelSect(p, arg = '') {
    const list = this.sectQuestList(p);
    if (!list.length) return p.tell('你目前沒有師門任務。\n');
    const raw = String(arg || '').trim();
    let target = null;
    if (!raw) {
      if (list.length === 1) target = list[0];
      else {
        const lines = list.map((s) => `・${FAMILIES[s.family]?.name || s.family}（${s.n}/${s.count}${s.n >= s.count ? '・可覆命' : ''}）`).join('\n');
        return p.tell(`你目前身負 ${list.length} 件師門任務：\n${lines}\n請輸入 quest cancel <門派名> 指定要放棄哪一門。\n`);
      }
    } else {
      const exact = list.filter((s) => s.family === raw || FAMILIES[s.family]?.name === raw);
      const fuzzy = exact.length ? exact : list.filter((s) => (FAMILIES[s.family]?.name || s.family).includes(raw) || s.family.includes(raw));
      if (!fuzzy.length) {
        const names = list.map((s) => FAMILIES[s.family]?.name || s.family).join('、');
        return p.tell(`你沒有名為「${raw}」的進行中師門任務；目前身負：${names}。\n`);
      }
      if (fuzzy.length > 1) {
        const names = fuzzy.map((s) => FAMILIES[s.family]?.name || s.family).join('、');
        return p.tell(`「${raw}」對應多個師門任務：${names}；請輸入完整門派名，例如 quest cancel ${FAMILIES[fuzzy[0].family]?.name || fuzzy[0].family}。\n`);
      }
      target = fuzzy[0];
    }
    const family = target.family;
    const famName = FAMILIES[family]?.name || family;
    this.dropSectErrandItems(p, target);
    this.removeSectQuest(p, family);
    const mem = family ? p.sectForFamily(family) : null;
    if (!mem || !p.addSectContrib(family, -1)) p.contrib = Math.max(0, p.contrib - 1);
    const remain = this.sectQuestList(p);
    p.tell(`你放棄了${famName}的師門任務，${famName}師門貢獻減少 1 點。${remain.length ? `仍身負 ${remain.length} 件師門任務：${this.sectSummary(p)}。` : ''}\n`);
  },

  // 玩家目前進行中劇情線（p.quests.lines）的下一個 kill／duel／survive 目標。
  // 懸賞抽籤時排除，避免同一隻人物同時被主線與懸賞要求擊殺（或已擊殺後懸賞卡住）。
  activeStoryTargets(p) {
    const out = new Set();
    const story = this.world?.d?.story;
    const active = p?.quests?.lines;
    if (!active || !story?.lines) return out;
    for (const [lineId, st] of Object.entries(active)) {
      const line = story.lines.get(lineId)
        || (st && typeof st === 'object' && (story.lines.get(st.id) || story.lines.get(st.lineId)));
      if (!line || !Array.isArray(line.steps)) continue;
      const rawStep = st && typeof st === 'object' ? (st.step ?? st.i ?? 0) : (typeof st === 'number' ? st : 0);
      const step = line.steps[Number(rawStep) || 0];
      const g = step?.goal;
      if (g && ['kill', 'duel', 'survive'].includes(g.type) && g.target) out.add(g.target);
    }
    return out;
  },

  bounty(p, npc) {
    const w = this.world;
    if (p.quests.bounty) return npc.say(`你手上還有一張懸賞單沒完成呢：${p.quests.bounty.text}`);
    const plane = this.planeOf(p);
    const purePool = plane === 'lingjie' || (!plane && w.pureLingjie);
    const poolSet = plane === 'renjie'
      ? RENJIE_BOUNTIES
      : plane === 'xianjie'
        ? XIANJIE_BOUNTIES
        : (purePool ? PURE_LINGJIE_BOUNTIES : (w.legacyQuestData?.BOUNTIES || []));
    const cur = (w.pureLingjie || plane === 'renjie' || plane === 'xianjie') ? '靈石' : '星團幣';
    const levelPower = Number.isFinite(Number(p.level)) ? Number(p.level) : 0;
    const power = (plane === 'renjie' || plane === 'xianjie')
      ? (levelPower || w.d.skills.power(p))
      : (w.pureLingjie ? (w.d.leveling?.levelOf?.(p) ?? w.d.skills.power(p)) : w.d.skills.power(p));
    // 懸賞目標若是玩家自己門派的師父（含 rank 2），不派他去殺自己師父／同門長輩。
    const ownFamilies = this.ownSectFamilies(p);
    // 目前進行中劇情線的目標（kill／duel／survive）一律不抽，避免懸賞與劇情互相卡住。
    const activeTargets = this.activeStoryTargets(p);
    const all = poolSet.filter((b) => {
      const proto = w.protos.get(b.target);
      return proto && !activeTargets.has(b.target) && !(proto.master && ownFamilies.has(proto.master.family));
    });
    if (!all.length) return npc.say('懸賞榜上的委託目前都已撤下或無從追查，過些時日再來看看吧。');
    const fit = all.filter((b) => power >= (b.min ?? 0) && power <= (b.max ?? Infinity));
    // 超過所有 max 時，優先挑 min 最高的幾張，不要回頭抽低階懸賞。
    const pool = fit.length ? fit : (all.length && power > Math.max(...all.map((b) => b.max ?? 0)) ? all.filter((b) => (b.min ?? 0) <= power).sort((a, b) => (b.min ?? 0) - (a.min ?? 0)).slice(0, 6) : all.filter((b) => (b.min ?? 0) <= power));
    if (!pool.length) return npc.say('以你現在的本事，懸賞榜上的委託都太危險了。先去練練吧。');
    const b = w.rng.pick(pool);
    const curPlane = plane === 'renjie' || plane === 'xianjie';
    p.quests.bounty = { ...b, n: 0, ...((w.pureLingjie || curPlane) ? {} : { mh: !!w.protos.get(b.target)?.mh }) };
    npc.say(`懸賞榜上這一張你看如何？${b.text}賞金 ${b.gold} ${cur}。`);
    p.tell(w.d.require.text(w.d.require.bountyHints(p, p.quests.bounty)));
  },

  payFine(p, npc) {
    if (p.wanted <= 0) return npc.say('你又沒犯法，繳什麼罰金？');
    const fine = p.wanted * 2;
    const pure = this.world?.pureLingjie;
    const cur = pure ? '靈石' : '星團幣';
    if (p.gold < fine) return npc.say(`你的罰金是 ${fine} ${cur}，身上的錢不夠。`);
    p.gold -= fine;
    p.wanted = 0;
    npc.say('罰金收下了，通緝令我會幫你撤銷。以後安分點。');
    const plane = this.planeOf(p);
    const org = plane === 'renjie' ? '人界盟約' : plane === 'xianjie' ? '仙界天庭' : (pure ? '青冥衛' : '星團法');
    this.world.d.channel.system(`{HIG}【${org}】${p.name}繳清罰金，通緝已撤銷。{NOR}`);
  },
};
