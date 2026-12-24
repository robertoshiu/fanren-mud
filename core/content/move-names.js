// NPC 招式命名：把「〈名〉・本命一擊」之類的套版名換成貼近功法的招名。
// 有功法的用自己功法的招名；沒有的依兵器或妖獸種類取名。需在所有內容安裝完之後呼叫。

const TEMPLATE = /・(仙靈一擊|本命一擊|催勁一擊|本命神通|狠手|護身靈光|撲擊|撲噬|仙域橫掃|靈域橫掃|靈域鎮壓|領域鎮壓|凶煞威壓|回元|回元秘術|護體靈罩|靈光護體)$/;

// 妖獸：依名稱裡的字判斷種類，由上而下第一個符合的算數。
const BEASTS = [
  [/魂|鬼|屍|骨|陰靈|幽/, ['陰風噬魂', '鬼爪勾魂', '冥火焚身', '白骨穿心'], ['百鬼夜哭', '陰霾蔽日'], '鬼嘯懾神', '吞陰補魄'],
  [/傀|俑|偶|石|甲|礦|鐵/, ['磐石重擊', '鐵臂摧城', '玄甲衝陣', '機簧穿刺'], ['崩岩亂石', '鐵流碾陣'], '石煞鎮身', '靈核重聚'],
  [/蛇|蟒|蚺|蛟|龍/, ['盤身絞殺', '毒牙噬喉', '蛟尾橫掃', '玄水噴吐'], ['翻江倒海', '毒霧瀰天'], '寒瞳懾魂', '蛻鱗再生'],
  [/蜂|蠍|蛛|蜈蚣|蟲|蝶|蟻|蛾|蛭|蠅/, ['毒針破罡', '蝕骨毒涎', '銳螯斷脈', '磷粉迷眼'], ['蟲雲蔽日', '萬毒瀰散'], '毒瘴麻身', '吐絲結繭'],
  [/鳥|鷹|鵰|雀|鵬|鶴|鴉|鳳|鸞|蝠|梟|隼/, ['俯衝裂羽', '鐵喙啄心', '金爪裂帛', '罡翼斬風'], ['狂羽亂射', '捲地妖風'], '厲啼震神', '斂羽納靈'],
  [/魚|鯊|鯨|龜|鱉|蟹|蛙|鰭|水母|鼉/, ['破浪穿身', '巨螯鉗骨', '玄甲撞擊', '寒涎噴射'], ['怒潮拍岸', '濁浪滔天'], '漩渦困身', '潛淵養靈'],
  [/藤|木|樹|花|草|芝|蔓|蓮|菇/, ['毒藤纏殺', '枯枝穿刺', '飛葉割喉', '根鬚破土'], ['落英蝕骨', '萬藤亂舞'], '纏藤鎖足', '汲露回春'],
  [/熊|猿|猩|牛|象|犀/, ['裂地重掌', '撼山衝撞', '巨力撕扯', '崩石猛砸'], ['踏地裂石', '狂嘯震野'], '凶威懾人', '吞氣舒筋'],
  [/狼|狐|虎|豹|獅|犬|貓|鼬|鼠|兔|豬|鹿|馬|羊|獾|貂|獸|妖|怪/, ['利爪裂風', '獠牙撕喉', '疾影撲殺', '妖風捲襲'], ['群影亂撲', '妖嘯四野'], '凶瞳懾魄', '舔創調息'],
  [/魔/, ['魔爪穿胸', '煞氣蝕脈', '黑焰焚身', '血影撲殺'], ['魔焰滔天', '煞潮席捲'], '魔威鎮魄', '吞煞療傷'],
];
const PLAIN_BEAST = ['靈爪破空', '妖元衝撞', '疾影撲殺', '吐息傷敵'];

// 沒有功法的修士：依所學兵器取名。
const HUMAN = {
  sword: [['青鋒穿雲', '劍光分化', '御劍飛虹', '寒芒貫日'], ['劍氣漫天', '萬刃迴旋']],
  blade: [['刀罡裂地', '血刃橫空', '烈風斬岳', '破軍開山'], ['刀浪排空', '旋刃掃陣']],
  whip: [['靈蛇吐信', '長虹鎖脈', '驚雷抽影', '柔絲纏腕'], ['鞭影重重', '亂雲捲地']],
  staff: [['蛟龍出洞', '撼岳一杵', '橫掃千軍', '定海鎮波'], ['杵影如林', '迴風舞岳']],
  spells: [['靈光化刃', '掌心雷印', '寒焰纏身', '五行亂靈'], ['法雨傾天', '靈潮席捲']],
  unarmed: [['裂石靈拳', '崩山掌勁', '罡氣透脈', '指碎金石'], ['拳風蕩野', '掌影漫天']],
};
const PRESS = ['靈壓鎮魄', '威壓懾神', '氣機鎖身'];
const HEAL = {
  renjie: ['龜息養元', '吐納回春', '運功調脈'],
  lingjie: ['周天養脈', '靈樞歸元', '抱元守一'],
  xianjie: ['仙元復命', '太清歸息', '玄元回天'],
};
const GUARD = ['玄光護元', '金罡罩體', '靈盾凝神'];

const hash = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7);
const pick = (list, seed) => list[seed % list.length];
const planeOf = (zone) => String(zone || '').split('-')[1] || 'lingjie';

// 自己學過、有招式的非內功功法。
function ownMoves(w, proto) {
  const defs = w.content.skills || {};
  const ids = [...new Set([...Object.keys(proto.master?.teaches || {}), ...Object.values(proto.enable || {}), ...Object.keys(proto.skills || {})])];
  return ids.map((id) => defs[id])
    .filter((d) => d?.type === 'special' && !(d.cats || []).includes('force'))
    .flatMap((d) => Object.values(d.performs || {}).map((p) => ({ name: p.name, aoe: p.kind === 'aoe' })));
}

function beastOf(proto) {
  const flags = proto.flags || [];
  const text = `${proto.name} ${proto.title || ''}`;
  const beast = flags.includes('animal') || flags.includes('machine') || proto.gender === 'none' || /妖|獸|蟲|傀|靈物/.test(proto.title || '');
  if (!beast) return null;
  return BEASTS.find(([re]) => re.test(proto.name)) || BEASTS.find(([re]) => re.test(text)) || [null, PLAIN_BEAST, ['妖氣橫掃', '亂影翻飛'], '凶瞳懾魄', '舔創調息'];
}

function nameFor(w, proto, ab, seed) {
  const beast = beastOf(proto);
  const own = beast ? [] : ownMoves(w, proto);
  const cat = Object.keys(HUMAN).find((k) => proto.skills?.[k]) || 'spells';
  if (ab.kind === 'heal') {
    if (/護體靈罩|靈光護體/.test(ab.name)) return pick(GUARD, seed);
    return beast ? beast[4] : pick(HEAL[planeOf(proto.zone)] || HEAL.lingjie, seed);
  }
  if (ab.kind === 'busy') return beast ? beast[3] : pick(PRESS, seed);
  if (ab.kind === 'aoe') {
    if (beast) return pick(beast[2], seed);
    const pool = own.filter((m) => m.aoe);
    return pool.length ? pick(pool, seed).name : pick(HUMAN[cat][1], seed);
  }
  if (beast) return pick(beast[1], seed);
  const pool = own.filter((m) => !m.aoe);
  return pool.length ? pick(pool, seed).name : pick(HUMAN[cat][0], seed);
}

function lines(ab, move, beast) {
  const msg = ab.kind === 'heal' ? (beast ? `$N伏低身形「${move}」，傷口漸漸收攏。` : `$N運轉「${move}」，傷勢緩緩平復。`)
    : ab.kind === 'aoe' ? `$N施展「${move}」，四下席捲而去！`
      : ab.kind === 'busy' ? `$N放出「${move}」，$n心神一震！`
        : beast ? `$N一聲低嘯，「${move}」直撲$n！` : `$N使出「${move}」，直取$n的$l！`;
  return { msg, ...(ab.charge || ab.warn ? { warn: `{HIR}$N氣息暴漲，正在蓄積「${move}」！{NOR}` } : {}) };
}

export function applyMoveNames(w) {
  let renamed = 0;
  for (const proto of w.protos.values()) {
    if (proto.kind !== 'npc' || !Array.isArray(proto.abilities)) continue;
    const beast = beastOf(proto);
    // 原地改寫陣列，已經生成的分身共用同一份。
    proto.abilities.forEach((ab, i) => {
      if (typeof ab !== 'object' || !TEMPLATE.test(ab.name || '')) return;
      const move = nameFor(w, proto, ab, hash(`${proto.id}:${i}`));
      proto.abilities[i] = { ...ab, name: move, ...lines(ab, move, beast) };
      renamed++;
    });
  }
  return { renamed };
}
