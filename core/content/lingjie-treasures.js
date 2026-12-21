// v110 原著通天靈寶／玄天之寶與名器（21 件可裝備）：補齊刀、鞭、棍、遁術等流派缺口與終局追求。
// 由 lingjie.install() 安裝原型，並分配給各境界帶首領／菁英掉落（每件至少一個來源）。
import { lingjieGearBand } from './lingjie-gear.js';

const TREASURE_ZONE = 'w-lingjie-treasure';

const weapon = (key, name, skill, damage, dropLevel, desc, extra = {}) => ({
  id: `${TREASURE_ZONE}/${key}`, kind: 'item', zone: TREASURE_ZONE,
  name, ids: [name, key], unit: '件', type: 'weapon', weight: 3,
  value: Math.round(damage * 900), dropLevel,
  weapon: { skill, damage },
  desc,
  ...extra,
});
const accessory = (key, name, slot, ac, dropLevel, desc, extra = {}) => ({
  id: `${TREASURE_ZONE}/${key}`, kind: 'item', zone: TREASURE_ZONE,
  name, ids: [name, key], unit: slot === 'accessory' ? '條' : '件', type: 'armor', weight: 2,
  value: Math.round(ac * 3000), dropLevel,
  armor: { slot, ac },
  desc,
  ...extra,
});

export const LINGJIE_TREASURES = Object.freeze({
  // ── 劍類 ──
  'qingzhu-fengyun-sword': weapon('qingzhu-fengyun-sword', '青竹蜂雲劍', 'sword', 420, 1500, '韓立本命飛劍：七十二口青竹蜂雲劍成套，青濛濛劍光如蜂群破空，可溫養為通天靈寶。'),
  'qingyuan-gujian': weapon('qingyuan-gujian', '青元古劍', 'sword', 480, 1700, '青元宮歷代劍修溫養的古劍，劍身映青元靈紋，與《青元劍訣》相合。'),
  // ── 刀類 ──
  'qixing-yueren': weapon('qixing-yueren', '七星月刃', 'blade', 460, 1660, '銀月（雪玲）所使月刃，刃脊嵌七星寒光，夜下斬出如月華瀉地。'),
  'qinglong-zhantao': weapon('qinglong-zhantao', '青龍戰刀', 'blade', 520, 1950, '青龍上人征伐魔劫的厚重戰刀，刀身盤龍紋隱動，刀氣如龍吟。'),
  'xueyu-xiuluo-dao': weapon('xueyu-xiuluo-dao', '血獄修羅刀', 'blade', 560, 1880, '魔界血獄深處祭煉的修羅魔刀，煞氣凝而不散，嗜血而狂。'),
  'xuantian-ruyi-ren': weapon('xuantian-ruyi-ren', '玄天如意刃', 'blade', 620, 2005, '玄天之寶，刃隨心轉、可長可短，斬山斷岳只在一念。'),
  // ── 鞭／索類 ──
  'xuantian-xianteng-bian': weapon('xuantian-xianteng-bian', '玄天仙藤鞭', 'whip', 430, 1600, '寶花聖域玄天仙藤所煉靈鞭，藤影千重，纏敵鎖脈並帶劇毒靈傷。'),
  'bingpo-hanjing-suo': weapon('bingpo-hanjing-suo', '冰魄寒晶索', 'whip', 450, 1400, '冰魄仙子以寒晶抽絲而成的靈索，揮動間冰霧封天、寒氣徹骨。'),
  'wanling-fulong-bian': weapon('wanling-fulong-bian', '萬靈縛龍鞭', 'whip', 470, 1520, '角蚩與蠻荒聖族共鑄的縛龍長鞭，靈紋如鱗，專克海族與真靈。'),
  // ── 棍／杖類 ──
  'pingtian-chi': weapon('pingtian-chi', '平天尺', 'staff', 500, 1950, '人族經典通天靈寶「平天尺」，一尺壓落，天地靈壓盡伏，兼能護身破法。'),
  'leiluo-zhentian-gun': weapon('leiluo-zhentian-gun', '雷羅鎮天棍', 'staff', 540, 1960, '雷羅老祖的沉重雷棍，法體雙修方能發揮：一棍落下雷雲鎮天、破甲暈敵。'),
  'jinlei-zhuzhang': weapon('jinlei-zhuzhang', '金雷竹杖', 'staff', 410, 1300, '金雷竹與雷擊木煉成的靈杖，引雷療傷、鎮壓邪祟。'),
  'potian-chui': weapon('potian-chui', '破天錘', 'staff', 600, 1900, '體修重器，錘頭蘊雷山精金，一擊震地、高機率破甲暈眩。'),
  'baling-chi': weapon('baling-chi', '八靈尺', 'staff', 520, 1880, '人族通天靈寶，八靈符紋流轉可壓制對手閃避與靈氣。'),
  // ── 拳套／法器類 ──
  'zhuque-huan': weapon('zhuque-huan', '朱雀環', 'unarmed', 400, 1660, '南宮婉本命靈寶，環身朱雀真火流轉，近身連擊並灼燒經脈。'),
  'jingang-quan-huan': weapon('jingang-quan-huan', '金罡拳環', 'unarmed', 580, 2005, '體修終局拳套，金罡真氣凝於雙拳，拳風所及破禁裂甲。'),
  'qiyan-shan': weapon('qiyan-shan', '七焰扇', 'spells', 430, 1880, '百造山名器法扇，一扇七焰翻湧，火系爆發驚人。'),
  'zhenlei-gu': weapon('zhenlei-gu', '震天雷鼓', 'spells', 450, 1850, '雷鳴大陸通天靈寶，擂鼓引九天神雷，震懾敵魂。'),
  'xuantian-hulu': weapon('xuantian-hulu', '玄天葫蘆', 'spells', 380, 1950, '玄天之物，能吸納天地靈氣反哺主人；御使時回補內力並增幅法傷。'),
  // ── 飾品類 ──
  'yuanhe-wuji-shan': accessory('yuanhe-wuji-shan', '元合五極山', 'accessory', 85, 2005, '車老妖畢生煉製的防禦通天重寶，五極元磁護體反震外敵。'),
  'heifeng-qi': accessory('heifeng-qi', '黑鳳旗', 'accessory', 70, 1700, '妖族通天靈寶，黑鳳魔焰護主減傷，並反擊近身之敵。'),
  'xutian-ding-qianlan': accessory('xutian-ding-qianlan', '虛天鼎（乾藍進階態）', 'accessory', 95, 2005, '韓立招牌重寶進階態，虛天鼎護身加甲並附乾藍冰焰反傷，抵禦魔氣侵蝕。'),
});

export const LINGJIE_TREASURE_DROP_CHANCE = 0.12;

// 安裝：註冊 21 件原型＋「玄天斬靈劍」升格為可裝備終局玄天之寶＋各帶首領／菁英掉落來源。
export function installLingjieTreasures(world) {
  if (!world?.protos) return { items: 0, sources: 0 };
  const w = world;
  let items = 0;
  for (const def of Object.values(LINGJIE_TREASURES)) {
    if (!w.protos.has(def.id)) {
      w.protos.set(def.id, def);
      items++;
    }
  }
  // 既有玄天斬靈劍由 misc 升格為可裝備劍類玄天之寶（原本是 misc 雜物）。
  const xuantian = w.protos.get('w-lingjie-tianyuan/xuantian-zhanling-jian');
  if (xuantian && !xuantian.weapon) {
    xuantian.type = 'weapon';
    xuantian.weapon = { skill: 'sword', damage: 700 };
    xuantian.dropLevel = 2026;
    xuantian.unit = '柄';
    xuantian.ids = [...new Set([...(xuantian.ids || []), '玄天斬靈劍', 'xuantian-zhanling-jian'])];
    xuantian.desc = `${xuantian.desc || '玄天靈寶'}（終局可裝備神兵：劍氣破防、斬斷靈體）。`;
  }

  // 掉落來源：依 dropLevel 帶分給該帶首領／菁英（每件至少一個來源）。
  // v127：v127 擴容新增的首領／菁英不列入通天靈寶分配池，維持既有首領的掉落對應不變。
  const bosses = [...w.protos.values()].filter((p) => p.kind === 'npc' && String(p.zone || '').startsWith('w-lingjie')
    && !p.master && !p._v127 && (p.flags || []).some((f) => f === 'boss' || f === 'leader' || f === 'elite'))
    .sort((a, b) => (a.level || 0) - (b.level || 0));
  let sources = 0;
  const add = (npc, id) => {
    if (!npc) return false;
    const list = Array.isArray(npc.drops) ? npc.drops : [];
    if (list.some((d) => String(d.item) === id)) return false;
    npc.drops = [...list, { item: id, chance: LINGJIE_TREASURE_DROP_CHANCE }];
    sources++;
    return true;
  };
  const all = [...Object.values(LINGJIE_TREASURES).map((d) => ({ id: d.id, dropLevel: d.dropLevel })),
    ...(xuantian ? [{ id: xuantian.id, dropLevel: 2026 }] : [])];
  all.forEach((t, idx) => {
    const band = lingjieGearBand(t.dropLevel).key;
    const inBand = bosses.filter((p) => lingjieGearBand(p.level || 1).key === band);
    const pool = inBand.length ? inBand : bosses;
    if (pool.length) add(pool[idx % pool.length], t.id);
  });
  return { items, sources };
}

export default LINGJIE_TREASURES;
