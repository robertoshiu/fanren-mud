// UI_D：網頁客戶端面板的結構化資料（背包、武功、任務、商店、區域地圖）。
// 每次指令後與心跳時比對內容簽章，有變動才推送；格式見 docs/client-protocol.md。

import { FABAO_EFFECTS, effectText } from '../content/fabao-effects.js';
import { swallow } from '../optional.js';
import { Item, Npc } from '../entity.js';
import { DIR_VEC } from '../text.js';
import { REALMS, SECT_TOTAL_SLOTS } from '../realms.js';
import { biomeOf } from './view.js';
import { isPrecious, itemCat } from '../content/item-cats.js';
import { isInnerStock } from '../content/sanjie-economy.js';
import { LINGJIE_FLOOR_NAMES, LINGJIE_OVERVIEW_LABELS } from '../content/lingjie-v22-geo.js';
import { LINGJIE_BLOCKS } from '../content/lingjie-sects.js';
import { RENJIE_ZONE_META } from '../content/renjie-sects.js';
import { XIANJIE_REGIONS } from '../content/xianjie-sects.js';
import { RENJIE_MAINLINE, renjieChapterTitle } from '../content/renjie-stories.js';
import { STORY_EVENTS, STORY_GROUPS, storyEventLabel } from '../content/xianjie-stories.js';
import { MINGHAN_EVENTS } from '../content/xianjie-minghan.js';
import * as XIANJIE_STORIES from '../content/xianjie-stories.js';
import { DIANFENG_TIERS, PARTNER_ACTIVE_LIMIT, PARTNER_EQUIP_SLOTS, PARTNER_WOMEN, PARTNER_WOMAN_BY_ID, ROOT_LABELS } from './partner.js';
import { partnerAppearanceOf } from '../content/partner-dualcult-scenes.js';
import { POCKET_ZONE_ID, POCKET_ROOMS } from './pocket.js';
import { SANJIE_GEAR_TIER_BY_KEY } from '../content/sanjie-gear.js';
import { LINGJIE_GEAR_BANDS } from '../content/lingjie-gear.js';

const PANELS = ['inv', 'skills', 'quest', 'sects', 'pocket', 'partner', 'fabao', 'puppet', 'cultivate', 'wuchang', 'cave', 'shop', 'map'];
// 純靈界任務面板的十一個板塊分類（依規格 v2.1 十一大板塊；與世界觀／板塊傳送一致）。
export const LINGJIE_QUEST_WORLDS = Object.freeze(LINGJIE_BLOCKS.map((b) => Object.freeze({ zone: b.zone, name: b.name })));
const LINGJIE_QUEST_WORLD_BY_ZONE = Object.fromEntries(LINGJIE_QUEST_WORLDS.map((x) => [x.zone, x.name]));
const LINGJIE_CHAPTERS = ['第零章', '第一章', '第二章', '第三章', '第四章', '第五章'];
// v124 三界板塊清單（人界 9／靈界 11／仙界 16）：任務分類頁籤依玩家位面取對應清單。
export const RENJIE_QUEST_WORLDS = Object.freeze(RENJIE_ZONE_META.map((r) => Object.freeze({ zone: r.zone, name: r.name })));
export const XIANJIE_QUEST_WORLDS = Object.freeze(XIANJIE_REGIONS.map((r) => Object.freeze({ zone: r.zone, name: r.name })));
const RENJIE_QUEST_WORLD_BY_ZONE = Object.fromEntries(RENJIE_QUEST_WORLDS.map((x) => [x.zone, x.name]));
const XIANJIE_QUEST_WORLD_BY_ZONE = Object.fromEntries(XIANJIE_QUEST_WORLDS.map((x) => [x.zone, x.name]));
const LINGJIE_MAIN_IDS = Object.freeze(['w-lingjie-mortal-path', 'w-lingjie-outer-rise', 'w-lingjie-tianyuan', 'w-lingjie-xuetian-wilds', 'w-lingjie-mojie', 'w-lingjie-fengyuan']);

export function planeOfZone(zoneId) {
  const z = String(zoneId || '');
  if (z.startsWith('w-renjie-')) return 'renjie';
  if (z.startsWith('w-lingjie-')) return 'lingjie';
  if (z.startsWith('w-xianjie-')) return 'xianjie';
  return null;
}
// v129：三界大界名（師門分頁／切界用）；板塊名仍由 worldOf() 供應給任務面板。
export const SANJIE_WORLD_REGION = Object.freeze({
  renjie: '凡人修仙傳・人界篇',
  lingjie: '凡人修仙傳・靈界篇',
  xianjie: '凡人修仙傳・仙界篇',
});
const SANJIE_OVERVIEW_TITLES = Object.freeze({ renjie: '人界總覽圖', lingjie: '靈界總覽圖', xianjie: '仙界總覽圖' });
// v141 總覽圖：板塊排成固定大小的格子，不再直接用全局房間座標（三界橫跨 1,400 格以上，縮進側欄會看不見）。
export const OVERVIEW_LAYOUT = Object.freeze({ cols: 3, boxW: 200, boxH: 132, gap: 24 });
const POCKET_NAME = '隨身空間';

// 座標壓縮：保留相對方位與先後，去掉支線之間的大段空白（回傳 值 → 0..1）。
function rankScale(values) {
  const uniq = [...new Set(values)].sort((a, b) => a - b);
  return new Map(uniq.map((v, i) => [v, uniq.length > 1 ? i / (uniq.length - 1) : 0.5]));
}

// 商品分類（商店分頁用）。
function shopKind(it) {
  if (it?.weapon) return 'weapon';
  if (it?.armor) return 'armor';
  if (it?.pill || it?.food || it?.drink || ['pill', 'food', 'drink', 'medicine'].includes(it?.type)) return 'consumable';
  return 'manual';
}

// 分階裝備的階位標示（人界 T1–T5、靈界七境界帶、仙界 X1–X5）。
function gearTierLabel(proto) {
  if (!proto?.weapon && !proto?.armor) return null;
  const t = SANJIE_GEAR_TIER_BY_KEY[proto.tierKey];
  if (t) return t.plane === 'xianjie' ? `${t.realm}階` : `${t.realm}階（L${t.min}–${t.max}）`;
  if (proto.tierKey === 't0') return '凡階';
  const band = String(proto.id || '').match(/lj-gear-([a-z_]+)-/)?.[1];
  const hit = band && LINGJIE_GEAR_BANDS.find((b) => b.key === band);
  return hit ? `${hit.name}階（L${hit.min}–${hit.cap}）` : null;
}

function planeOfPlayerIn(p, world = null) {
  let zone = '';
  try { zone = p?.room?.()?.zone || ''; } catch (err) { swallow('ui.planeOfPlayerIn', err); zone = ''; }
  // v141 身處隨身空間時，以進入前的外部房間判定位面。
  if (zone === POCKET_ZONE_ID) zone = String(p?.pocket?.returnRoom || '').split('/')[0];
  // 定點洞府／原著洞府：以掛接的野外格判定位面。
  if (zone === 'w-cave-abode' || zone === 'w-canon-caves' || zone === 'w-ruin-caves') zone = p?.room?.()?.anchorZone || zone;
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

function canLearnFrom(me, npc) {
  const m = npc.master;
  if (!m) return false;
  if (m.public) return true;
  const sect = me.sectForFamily?.(m.family);
  if (!sect) return false;
  return m.rank === 1 || sect.master === npc.protoId || me.master === npc.protoId;
}

export default {
  init(world) {
    this.world = world;
    this.mapCache = new Map();
  },

  // ---------- 背包 ----------
  inv(p) {
    const w = this.world;
    const I = w.d.items;
    const room = p.room();
    const npcFlag = (f) => room.livings().some((l) => l instanceof Npc && l.has(f) && l.unconscious <= 0);
    const canSell = room.livings().some((l) => l instanceof Npc && (l.has('pawn') || l.has('bookshop') || l.shop) && l.unconscious <= 0);
    const canStore = !!I?.atBank(p);
    const smith = !!I?.smithIn(room);
    const groups = new Map();
    for (const it of p.inv) {
      if (!(it instanceof Item)) continue;
      const special = it.equipped || it.locked || (it.quality && it.quality !== 'common') || it.plus;
      const k = special ? `u${it.uid}` : it.protoId || `u${it.uid}`;
      const g = groups.get(k);
      if (g) g.count++;
      else groups.set(k, { it, count: 1 });
    }
    const items = [...groups.values()].map(({ it, count }) => {
      const quest = it.has('quest');
      const actions = [];
      if (it.weapon) actions.push(it.equipped ? 'remove' : 'wield');
      else if (it.armor) actions.push(it.equipped ? 'remove' : 'wear');
      if (it.food || it.pill) actions.push('eat');
      if (it.drink) actions.push('drink');
      if (it.book) actions.push('study');
      actions.push('look');
      if (!it.equipped && !quest) actions.push('drop');
      if (!it.equipped && !quest && it.value > 0 && w.d.service?.buyerFor(p, it)) {
        actions.push('sell');
        if (count > 1) actions.push('sellall');
      }
      if (canStore && !it.equipped) actions.push('store');
      if (!it.equipped) actions.push('give');
      if (smith && I.isGear(it) && (it.plus || 0) < 10) actions.push('enhance');
      const isTemperMat = !it.equipped && !it.weapon && !it.armor && !it.fabao && !!(it.temperValue || /藥散|妖血|天雷晶|淬體|仙元石碎塊/.test(it.name || ''));
      actions.push('keep');
      return {
        key: `@${it.uid}`,
        name: it.name,
        quality: it.quality || 'common',
        type: it.type || 'misc',
        cat: itemCat(w, it),
        precious: isPrecious(w, it),
        price: actions.includes('sell') || (it.locked && !it.equipped && !quest && w.d.service?.buyerFor(p, it)) ? Math.floor((it.value || 0) * w.d.service.sellRatio(it)) : null, // 這裡的收購單價；null 表示不收
        slot: it.equipped || (it.weapon ? 'weapon' : it.armor?.slot || null),
        equipped: !!it.equipped,
        locked: !!it.locked,
        isTemperMat,
        count,
        value: it.value || 0,
        weight: it.weight || 0,
        quest,
        req: I?.reqLabel(it)?.replace(/^需/, '') || null,
        reqOk: !I || (!it.weapon && !it.armor) || !I.canEquip(p, it),
        stats: I ? I.stats(it) : '',
        actions,
      };
    });
    items.sort((a, b) => Number(b.equipped) - Number(a.equipped));
    let storage = null;
    if (canStore) {
      storage = (p.storage || []).map((d, i) => {
        const it = I.fromJSON(d);
        return it ? { key: `#${i + 1}`, name: it.name, quality: it.quality || 'common', stats: I.stats(it) } : { key: `#${i + 1}`, name: '（已失效）', quality: 'common', stats: '' };
      });
    }
    return {
      gold: p.gold, bank: p.bank || 0,
      weight: I ? I.carried(p) : 0, maxWeight: I ? I.maxWeight(p) : 0,
      canSell, canStore, items, storage,
    };
  },

  // ---------- 武功 ----------
  skills(p) {
    const w = this.world;
    const S = w.d.skills;
    const cap = S.cap(p);
    const skills = Object.keys(p.skills)
      .filter((k) => S.def(k) && (p.skills[k] > 0 || p.pts?.[k] > 0))
      .map((k) => {
        const d = S.def(k);
        const lv = p.skills[k] || 0;
        const enabledAs = S.enabledAs(p, k);
        const pc = d.cats?.[0];
        return {
          id: k, name: d.name, type: d.type === 'basic' ? 'basic' : 'special',
          level: lv,
          pct: Math.floor(((p.pts?.[k] || 0) / this.world.d.skills.need(lv)) * 100),
          cats: d.cats || [],
          enabledAs,
          canPractice: d.type !== 'basic' && !!pc && enabledAs.length > 0 && (p.skills[pc] || 0) > lv && lv < cap,
        };
      })
      .sort((a, b) => (a.type === b.type ? b.level - a.level : a.type === 'basic' ? -1 : 1));
    const masters = p.room().livings()
      .filter((l) => l instanceof Npc && l.master && canLearnFrom(p, l))
      .map((npc) => ({
        key: `@${npc.uid}`, name: npc.name,
        teaches: Object.entries(npc.master.teaches)
          .filter(([id]) => {
            const d = S.def(id);
            return d && (!d.family || p.hasFamily(d.family));
          })
          .map(([id, max]) => {
            const lv = p.skills[id] || 0;
            const d = S.def(id);
            const pc = d.cats?.[0];
            const baseOk = d.type === 'basic' || (p.skills[pc] || 0) > lv;
            return { id, name: d.name, max, level: lv, canLearn: lv < Math.min(max, cap) && p.pot > 0 && baseOk };
          }),
      }));
    return {
      cap, pot: p.pot, jing: p.jing, maxJing: p.maxJing,
      skills, masters,
      performs: S.performsOf(p)
        .filter((pf) => (p.skills[pf.skill] || 0) >= pf.minLevel)
        .map((pf) => ({
          key: pf.displayKey, legacyKey: pf.legacyKey, id: pf.id, skill: pf.skill, cat: pf.cat,
          name: pf.name, cost: pf.cost, wait: S.cooldownLeft(p, pf), ok: p.neili >= pf.cost,
        })),
      lockedPerforms: S.performGuide(p).filter((g) => g.state !== 'ok').map((g) => ({ name: g.name, skill: g.skillName, need: g.need })),
    };
  },

  // ---------- 任務 ----------
  // 任務屬於哪個世界：純靈界用八板塊分類（無「星團」）；共享舊世界保留原世界名／「星團」。
  // 任務屬於哪個世界：依 zone 前綴分三界板塊（人界 9／靈界 11／仙界 16），其餘沿用 zone.world 或舊世界名。
  worldOf(zoneId) {
    const zid = String(zoneId || '');
    if (zid.startsWith('w-renjie-')) return RENJIE_QUEST_WORLD_BY_ZONE[zid] || '人界';
    if (zid.startsWith('w-xianjie-')) return XIANJIE_QUEST_WORLD_BY_ZONE[zid] || '仙界';
    if (zid.startsWith('w-lingjie-')) return LINGJIE_QUEST_WORLD_BY_ZONE[zid] || '靈界';
    const z = this.world?.zones?.get?.(zid);
    if (z?.world?.name) return z.world.name;
    return this.world?.pureLingjie ? '靈界' : '星團';
  },

  // v124：玩家所在位面（zone 前綴優先，其次出身；純靈界世界預設靈界，共享舊世界預設 null）。
  planeOfPlayer(p) {
    return planeOfPlayerIn(p, this.world);
  },

  // 有劇情的世界一覽（任務分類頁籤用）：依玩家位面回 9／11／16 板塊清單；
  // 共享舊世界（非三界）維持原「星團＋各 zone.world」行為。
  questWorlds(p) {
    const w = this.world;
    const plane = this.planeOfPlayer(p);
    if (plane === 'renjie') return RENJIE_QUEST_WORLDS.map((x) => x.name);
    if (plane === 'xianjie') return XIANJIE_QUEST_WORLDS.map((x) => x.name);
    if (plane === 'lingjie') return LINGJIE_QUEST_WORLDS.map((x) => x.name);
    const out = [];
    const add = (x) => { if (x && !out.includes(x)) out.push(x); };
    add('星團');
    add(this.worldOf(p?.room?.()?.zone));
    for (const x of w.d.nav?.worlds?.() || []) add(x.name);
    for (const z of w.zones.values()) add(z.world?.name);
    return out;
  },

  // 靈界六章主線（第零章～第五章）：綁定 LINGJIE 六條原作主線，完全不碰舊 FSS MAIN。
  lingjieMainEntries(p) {
    const w = this.world;
    const R = w.d.require;
    const story = w.d.story;
    const out = [];
    for (let i = 0; i < LINGJIE_MAIN_IDS.length; i++) {
      const id = LINGJIE_MAIN_IDS[i];
      const line = story?.lines?.get(id);
      if (!line) continue;
      const world = this.worldOf(line.zone);
      const chapter = LINGJIE_CHAPTERS[i] || `第${i}章`;
      const title = `${chapter}：${line.title}`;
      if ((p.quests.linesDone || []).includes(id)) {
        out.push({ done: true, kind: 'main', world, title, desc: line.finale || line.thanks || `已完成「${line.title}」。` });
        continue;
      }
      const st = p.quests.lines?.[id];
      const step = st ? story.current(line, st) : null;
      if (st && step) {
        const need = step.goal.type === 'survive' ? Math.max(1, Math.round(Number(step.goal.rounds) || 3)) : (step.goal.count || 1);
        const hint = story.stepHint(step);
        out.push({
          kind: 'main', world, chapter, title, step: st.step + 1, total: line.steps.length,
          desc: [`${step.title}：${step.desc}`, hint ? `去哪裡：${hint}` : '', ...(story.extraHints(p, step) || [])].filter(Boolean).join('　▸ '),
          progress: need > 1 ? `${st.n || 0}/${need}` : null,
          guide: R?.questGuide?.(p, step.goal, { kind: 'story', line, step, st, levels: line.levels }),
        });
        continue;
      }
      const missing = (line.requires || []).filter((rid) => !(p.quests.linesDone || []).includes(rid));
      const locked = missing.length > 0;
      const lockText = locked ? `需先完成：${missing.map((rid) => story.lines.get(rid)?.title || rid).join('、')}` : '';
      out.push({
        kind: 'main', world, chapter, title: locked ? `${title}（未解鎖）` : title, step: null, total: line.steps.length,
        desc: [lockText, story.startHint(line), `建議等級：${story.levelsOf(line)}`].filter(Boolean).join('　▸ '),
        progress: null,
      });
    }
    return out;
  },

  // v124 人界六章主線：進度存 p.quests.renjieLines／renjieDone（由 quest daemon 的 onEnter／onKill 推進）。
  renjieGoals(p, chapter) {
    const w = this.world;
    const st = p.quests?.renjieLines?.[chapter.id] || {};
    return [
      ...(chapter.rooms || []).map((rid) => ({
        type: 'room', id: rid, done: !!st.rooms?.[rid],
        name: `${w.room(rid)?.name || rid}${chapter.midGift?.room === rid ? `（中途獎勵：${w.protos.get(chapter.midGift.item)?.name || '丹藥'}）` : ''}`,
      })),
      ...(chapter.asks || []).map((a) => ({
        type: 'ask', id: a.id, name: a.label || `詢問 ${a.npcName}`, done: !!st.asks?.[a.id],
      })),
      ...(chapter.kills || []).map((kid) => ({ type: 'kill', id: kid, name: w.protos.get(kid)?.name || kid, done: Number(st.kills?.[kid]) >= 1 })),
    ];
  },

  renjieMainEntries(p) {
    const w = this.world;
    w.d.quest?.renjieEnsure?.(p);
    const doneIds = Array.isArray(p.quests?.renjieDone) ? p.quests.renjieDone : [];
    const lines = p.quests?.renjieLines && typeof p.quests.renjieLines === 'object' ? p.quests.renjieLines : {};
    const out = [];
    for (let i = 0; i < RENJIE_MAINLINE.length; i++) {
      const chapter = RENJIE_MAINLINE[i];
      const title = renjieChapterTitle(chapter);
      const world = this.worldOf(String(chapter.rooms?.[0] || chapter.giver || '').split('/')[0]);
      const goals = this.renjieGoals(p, chapter);
      if (doneIds.includes(chapter.id)) {
        out.push({ done: true, kind: 'main', world, chapter: chapter.chapter, title, desc: chapter.desc, levels: chapter.levels });
        continue;
      }
      const st = lines[chapter.id];
      if (!st) {
        const prev = RENJIE_MAINLINE[i - 1];
        out.push({
          kind: 'main', world, chapter: chapter.chapter, title: `${title}（未解鎖）`, step: null, total: goals.length,
          desc: [`需先完成${prev ? prev.chapter : '前一章'}`, chapter.levels ? `建議等級：${chapter.levels}` : ''].filter(Boolean).join('　▸ '),
          progress: null, goals,
        });
        continue;
      }
      const doneCount = goals.filter((g) => g.done).length;
      const roomTotal = (chapter.rooms || []).length;
      const killTotal = (chapter.kills || []).length;
      const roomsDone = goals.filter((g) => g.type === 'room' && g.done).length;
      const killsDone = goals.filter((g) => g.type === 'kill' && g.done).length;
      out.push({
        kind: 'main', world, chapter: chapter.chapter, title, step: doneCount, total: goals.length,
        desc: [chapter.desc, `進度：房間 ${roomsDone}/${roomTotal}、擊殺 ${killsDone}/${killTotal}`, `指引：${chapter.hint}`].join('　▸ '),
        progress: `${doneCount}/${goals.length}`,
        goals, levels: chapter.levels,
      });
    }
    return out;
  },

  // v124 仙界主線：整合 xianstory 的 STORY_EVENTS 進度（修羅城 4／金源仙宮 5／太歲仙府 4）。
  xianjieMainEntries(p) {
    const w = this.world;
    const xs = w.d.xianstory;
    const groups = xs?.groupProgress?.(p) || null;
    const st = xs?.progress?.(p) || null;
    const earlySnap = (() => { try { return w.d.quest?.xianjieEarlyEnsure?.(p) || null; } catch (err) { swallow('ui.xianjieMainEntries', err); return null; } })();
    const defaultZones = { xiuluo: 'w-xianjie-huijie', jinyuan: 'w-xianjie-jinyuan', taisui: 'w-xianjie-taisui' };
    const out = [];
    // v125/v126 仙界前期主線（L2027–L2779 真仙初期）：XIANJIE_EARLY_MAINLINE 六章，
    // 進度由 quest.xianjieEarlyEnsure（相容 xianstory.earlyChapterDone／earlyStepDone 與 quests.xianEarlyDone）讀取。
    const earlyList = Array.isArray(XIANJIE_STORIES.XIANJIE_EARLY_MAINLINE) ? XIANJIE_STORIES.XIANJIE_EARLY_MAINLINE : [];
    const earlyDoneIds = Array.isArray(p.quests?.xianEarlyDone) ? p.quests.xianEarlyDone : [];
    for (const ch of earlyList) {
      if (!ch || !ch.id) continue;
      const fromSnap = earlySnap?.chapters?.find((c) => c.id === ch.id) || null;
      const doneCh = earlyDoneIds.includes(ch.id) || !!fromSnap?.done || (xs?.earlyChapterDone ? xs.earlyChapterDone(p, ch) : false);
      const chZone = String(ch.room || '').split('/')[0] || 'w-xianjie-linghuan';
      const steps = Array.isArray(ch.steps) ? ch.steps : [];
      const stepDone = steps.filter((_, i) => !!fromSnap?.steps?.[i]?.done || xs?.earlyStepDone?.(p, ch, i)).length;
      const stepTotal = steps.length;
      const nextStep = !doneCh ? (fromSnap?.steps || []).find((s) => !s.done) || null : null;
      const nextText = nextStep ? `下一步：${nextStep.desc || nextStep.hint || `步驟${nextStep.index || 1}`}` : '';
      const travel = !doneCh && out.every((e) => e.done) ? (nextStep?.room || ch.room) : null;
      out.push({
        ...(travel && w.room(travel) ? { travel, travelName: w.room(travel).name } : {}),
        done: doneCh, kind: 'main', world: this.worldOf(chZone), chapter: `第${ch.chapter || '?'}章`,
        title: `仙界前期主線・第${ch.chapter || '?'}章：${ch.label || ch.name || ch.id}（${ch.levels || 'L2027+'}）`,
        step: stepTotal ? (doneCh ? stepTotal : stepDone) : null, total: stepTotal || null,
        desc: [ch.desc || '', nextText ? `下一步：${nextText.replace(/^下一步：/, '')}` : '', ch.hint ? `指引：${ch.hint}` : '', stepTotal ? `進度：${doneCh ? stepTotal : stepDone}/${stepTotal} 步` : ''].filter(Boolean).join('　▸ '),
        progress: stepTotal ? `${doneCh ? stepTotal : stepDone}/${stepTotal}` : (doneCh ? '1/1' : '0/1'),
      });
    }
    for (const key of Object.keys(STORY_GROUPS)) {
      const g = STORY_GROUPS[key];
      const grp = groups?.[key];
      const list = grp?.events || STORY_EVENTS.filter((e) => e.group === key).map((e) => ({ ...e, done: false }));
      const total = list.length;
      const doneN = list.filter((e) => e.done).length;
      const world = this.worldOf(defaultZones[key] || '');
      const title = `仙界主線・${g.name}（${doneN}/${total}）`;
      const eventText = list.map((e) => `${e.done ? '✔' : '○'} ${storyEventLabel(e)} ${e.name}（${e.levels}）`).join('　▸ ');
      const extra = key === 'xiuluo'
        ? `絕境生存 ${Number(st?.xiuluo?.rounds) || 0}/5 回合｜魔主跨界傳送 ${st?.xiuluo?.teleported ? '✔' : '○'}`
        : key === 'jinyuan'
          ? `場景：${st?.jinyuan?.state === 'ruins' ? '金源仙宮廢墟' : '金源仙宮完好'}｜赤夢 ${st?.jinyuan?.chimeng ? '✔' : '○'}｜妙法仙尊 ${st?.jinyuan?.miaofa ? '✔' : '○'}`
          : `金童大羅級噬金仙 ${st?.taisui?.jintongDaluo ? '✔' : '○'}｜太歲寶庫 ${st?.taisui?.vaultOpened ? '✔' : '○'}`;
      const next = list.find((e) => !e.done);
      const nextDesc = next
        ? `下一步：${storyEventLabel(next)}・${next.name}（${next.levels}）｜${w.room(next.room)?.name || next.room}｜條件：${w.d.quest?.xianEventConditionText?.(next) || ''}`
        : '';
      const events = list.map((e) => ({ id: e.id, name: e.name, levels: e.levels, room: e.room, done: !!e.done }));
      if (doneN >= total) {
        out.push({ done: true, kind: 'main', world, chapter: g.name, title, desc: [g.desc, extra, eventText].join('　▸ '), events });
      } else {
        out.push({
          kind: 'main', world, chapter: g.name, title, step: doneN, total,
          desc: [g.desc, extra, nextDesc, eventText].filter(Boolean).join('　▸ '),
          progress: `${doneN}/${total}`, events,
        });
      }
    }
    // v126：冥寒仙府現世九大事件（v119）排在三大劇情高潮之後，與 travel quest 第二階段順序一致。
    const mhEventsDone = (() => {
      if (p.fanren?.xianjie?.minghan?.events) return p.fanren.xianjie.minghan.events;
      try { return w.d.lingjie?.minghanState?.(p)?.events || {}; } catch (err) { swallow('ui.xianjieMainEntries', err); return {}; }
    })();
    if (MINGHAN_EVENTS.length) {
      const mhTotal = MINGHAN_EVENTS.length;
      const mhDoneN = MINGHAN_EVENTS.filter((e) => !!mhEventsDone[e.id]).length;
      const mhNext = MINGHAN_EVENTS.find((e) => !mhEventsDone[e.id]) || null;
      const mhWorld = this.worldOf(String(mhNext?.room || MINGHAN_EVENTS[0]?.room || '').split('/')[0]);
      const mhTitle = `仙界主線・冥寒仙府現世（${mhDoneN}/${mhTotal}）`;
      const mhText = MINGHAN_EVENTS.map((e) => `${mhEventsDone[e.id] ? '✔' : '○'} Event 0${e.no} ${e.name}（${e.levels}）`).join('　▸ ');
      const mhEvents = MINGHAN_EVENTS.map((e) => ({ id: e.id, no: e.no, name: e.name, levels: e.levels, room: e.room, done: !!mhEventsDone[e.id] }));
      if (mhDoneN >= mhTotal) {
        out.push({ done: true, kind: 'main', world: mhWorld, chapter: '冥寒仙府現世', title: mhTitle, desc: mhText, events: mhEvents });
      } else {
        const mhNextDesc = mhNext ? `下一步：Event 0${mhNext.no}・${mhNext.name}（${mhNext.levels}）｜${w.room(mhNext.room)?.name || mhNext.room}` : '';
        out.push({ kind: 'main', world: mhWorld, chapter: '冥寒仙府現世', title: mhTitle, step: mhDoneN, total: mhTotal, desc: [mhNextDesc, mhText].filter(Boolean).join('　▸ '), progress: `${mhDoneN}/${mhTotal}`, events: mhEvents });
      }
    }
    return out;
  },

  pureMainEntries(p) {
    const plane = this.planeOfPlayer(p);
    if (plane === 'renjie') return this.renjieMainEntries(p);
    if (plane === 'xianjie') return this.xianjieMainEntries(p);
    return this.lingjieMainEntries(p);
  },

  quest(p) {
    const w = this.world;
    const MAIN = w.legacyQuestData?.MAIN || [];
    const R = w.d.require;
    const entries = [];
    const done = [];
    const plane = this.planeOfPlayer(p);
    const pureEntries = w.pureLingjie || plane === 'renjie' || plane === 'xianjie';
    if (pureEntries) {
      for (const item of this.pureMainEntries(p)) {
        if (item.done) done.push(item);
        else entries.push(item);
      }
    } else {
      const main = MAIN[p.quests.main.step];
      if (main) {
        entries.push({
          kind: 'main', world: '星團', title: main.title, step: p.quests.main.step + 1, total: MAIN.length, desc: [main.desc, ...w.d.require.goalHints(p, main.goal)].join('　▸ '),
          progress: main.goal.count > 1 ? `${w.d.quest.progress(p, main)}/${main.goal.count}` : null,
          guide: R?.questGuide?.(p, main.goal, { kind: 'main', step: main, title: main.title }),
        });
      }
    }
    const sectQuests = w.d.quest?.sectQuestList?.(p) || [];
    for (const s of sectQuests) {
      const kind = s.kind || 'kill';
      const famName = w.d.rank.familyName(s.family);
      const done = s.n >= s.count;
      const zoneId = kind === 'collect'
        ? (w.room(s.hintRoom)?.zone || w.protos.get(s.item)?.zone)
        : w.protos.get(s.target)?.zone;
      const label = kind === 'collect' ? `收集${s.name} ×${s.count}`
        : kind === 'deliver' ? `把${s.name}交給${s.toName || '同門'}`
        : `${s.verb || '擊殺'}${s.name}`;
      const giverName = w.d.quest?.sectGiver?.(p, s)?.name || '本門師父';
      entries.push({
        kind: 'sect', world: this.worldOf(zoneId), title: `師門任務・${famName}`, step: null, total: null,
        desc: done ? `已完成，回去向${giverName}覆命（ask ${giverName} about 任務）。` : [label, ...w.d.require.sectHints(p, s)].join('　▸ '),
        progress: `${s.n}/${s.count}`,
        guide: R?.questGuide?.(p, null, { kind: 'sect', sect: s }),
      });
    }
    if ((plane === 'renjie' || plane === 'xianjie') && !sectQuests.length) {
      const planeLabel = plane === 'renjie' ? '人界' : '仙界';
      const joined = (p.sectList?.() || []).map((s) => w.d.rank?.familyName?.(s.family) || s.family).filter(Boolean);
      entries.push({
        kind: 'sect', world: this.worldOf(p.room()?.zone), title: `師門任務・${planeLabel}師門`, step: null, total: null,
        desc: `所屬勢力：${joined.length ? joined.join('、') : `尚未拜入${planeLabel}門派`}｜${joined.length ? `向${planeLabel}師門師父 ask 任務 可接取師門差事（收集／送信／討伐），完成後回去覆命。` : `尚未拜入${planeLabel}門派，尚無師門差事。`}`,
        progress: null,
      });
    }
    const b = p.quests.bounty;
    if (b) entries.push({ kind: 'bounty', world: this.worldOf(w.protos.get(b.target)?.zone), title: '懸賞', step: null, total: null, desc: [b.text, ...(b.n < b.count ? w.d.require.bountyHints(p, b) : [])].join('　▸ '), progress: `${b.n}/${b.count}`, guide: R?.questGuide?.(p, { type: 'kill', target: b.target, count: b.count }, { kind: 'bounty', bounty: b }) });
    for (const [line, st] of w.d.story?.active(p) || []) {
      if (pureEntries && (LINGJIE_MAIN_IDS.includes(line.id) || !String(line.zone || '').startsWith(`w-${plane}-`))) continue;
      const world = this.worldOf(line.zone);
      const step = w.d.story.current(line, st);
      if (!step) {
        // 不無聲消失：存檔步數超出劇情長度時仍列出來，並說明怎麼處理
        entries.push({
          kind: 'story', world, title: line.title, step: null, total: line.steps.length,
          desc: `存檔中的進度（第 ${(Number(st?.step) || 0) + 1} 步）超出這條劇情的 ${line.steps.length} 步；請向開始這條劇情的 NPC 重新打聽，或回報巫師處理。`,
          progress: null,
        });
        continue;
      }
      const need = step.goal.count || 1;
      const hint = w.d.story.stepHint(step);
      entries.push({ kind: 'story', world, title: `${line.title}：${step.title}`, step: st.step + 1, total: line.steps.length, desc: [hint ? `${step.desc}（去哪裡：${hint}）` : step.desc, ...w.d.story.extraHints(p, step)].join('　▸ '), progress: need > 1 ? `${st.n || 0}/${need}` : null, guide: R?.questGuide?.(p, step.goal, { kind: 'story', line, step, st, behindCombat: !!(line.behindCombat || step.behindCombat), levels: line.levels || w.zones.get(line.zone)?.world?.levels }) });
    }
    // 存檔裡有、但目前內容找不到的劇情代號也不無聲丟掉：盡量依代號前綴歸到對應世界並顯示異常
    const activeIds = new Set((w.d.story?.active(p) || []).map(([line]) => line.id));
    for (const [id, st] of Object.entries(p.quests.lines || {})) {
      if (activeIds.has(id)) continue;
      const zone = [...w.zones.keys()].sort((a, b) => b.length - a.length).find((z) => id === z || id.startsWith(`${z}-`));
      entries.push({
        kind: 'story', world: this.worldOf(zone), title: `未知劇情（${id}）`, step: null, total: null,
        desc: `存檔中的劇情代號「${id}」（第 ${(Number(st?.step) || 0) + 1} 步）目前找不到對應內容；請回報巫師處理。`,
        progress: null,
      });
    }
    let canTravel = false;
    try {
      canTravel = !!w.d.nav?.questRoom(p);
    } catch (err) { swallow('ui.quest', err);
      canTravel = false;
    }
    // 任務本身已經列在上面，「下一步」挑別的建議（學武功、突破、去哪裡練功……）
    const tips = w.d.guide ? w.d.guide.next(p) : [];
    // 還沒接的劇情與支線（所有世界）：從誰開始、在哪裡、可得什麼裝備；網頁版依世界分頁
    // 純靈界：六章主線已在 pureMainEntries 統一呈現（未開始／進行中在 entries，完成在 done），
    // 不再把六條主線當成一般「可接支線」重複塞入；但本界獨立副本劇情（如墜魔谷）須顯示。
    for (const { line, locked, gear } of w.d.story?.available(p, true) || []) {
      if (pureEntries && (LINGJIE_MAIN_IDS.includes(line.id) || !String(line.zone || '').startsWith(`w-${plane}-`))) continue;
      entries.push({ kind: 'side', world: this.worldOf(line.zone), title: `${line.title}（${w.d.story.levelsOf(line)}）`, step: null, total: null, desc: [`${w.d.story.startHint(line)}${gear.length ? `；可得 ${gear.map((g) => g.name).join('、')}` : ''}`, ...(locked ? w.d.require.storyLock(p, line) : [])].join('　▸ '), progress: null });
    }
    // 已完成：共享舊世界列 FSS 主線各步；純靈界列六章主線已章與其他完成的劇情線。
    if (!pureEntries) done.push(...MAIN.slice(0, p.quests.main.step).map((q) => ({ kind: 'done', world: '星團', title: `主線：${q.title}`, desc: q.desc })));
    for (const id of p.quests.linesDone || []) {
      if (pureEntries && LINGJIE_MAIN_IDS.includes(id)) continue;
      const line = w.d.story?.lines.get(id);
      if (line) done.push({ kind: 'done', world: this.worldOf(line.zone), title: line.title, desc: line.finale || line.thanks || '' });
    }
    // v83：escort／track 等外掛任務在 origQuest 回傳後才 push；用 push hook 也替它們補四欄導引。
    if (R?.entryGuide) {
      const basePush = entries.push.bind(entries);
      entries.push = (...items) => basePush(...items.map((it) => {
        try { return R.entryGuide(p, it); } catch (err) { swallow('ui.quest', err); return it; }
      }));
    }
    return { entries, done, worlds: this.questWorlds(p), here: this.worldOf(p.room()?.zone), canTravel, next: tips.find((t) => !/^①/.test(t)) || null };
  },

  // v83：房間 NPC 即時標記（! 可接新劇情／? 可覆命或下一步 ask）。回傳 { protoId: {accept, ask, mark} }。
  npcMarks(p, room = null) {
    const w = this.world;
    const MAIN = w.legacyQuestData?.MAIN || [];
    const r = room || p?.room?.();
    const out = {};
    if (!p || !r) return out;
    const add = (protoId, kind) => {
      if (!protoId || !w.protos.has(protoId)) return;
      const e = (out[protoId] ||= { accept: false, ask: false, mark: '' });
      e[kind] = true;
    };
    const here = r.id;
    for (const { line, locked } of w.d.story?.available?.(p, true) || []) {
      if (locked) continue;
      if (line.giver && w.d.nav.spawnRoomOf(line.giver) === here) add(line.giver, 'accept');
    }
    for (const [line, st] of w.d.story?.active?.(p) || []) {
      const step = w.d.story.current(line, st);
      if (step?.goal && ['ask', 'give'].includes(step.goal.type) && step.goal.npc && w.d.nav.spawnRoomOf(step.goal.npc) === here) add(step.goal.npc, 'ask');
    }
    if (!w.pureLingjie) {
      const main = MAIN[p.quests.main.step];
      if (main?.goal && ['ask', 'give'].includes(main.goal.type) && main.goal.npc && w.d.nav.spawnRoomOf(main.goal.npc) === here) add(main.goal.npc, 'ask');
    }
    for (const s of w.d.quest?.sectQuestList?.(p) || []) {
      if (s.n < s.count) continue;
      const giver = s.giver || p.masterForFamily?.(s.family) || p.master;
      if (giver && w.d.nav.spawnRoomOf(giver) === here) add(giver, 'ask');
    }
    for (const e of Object.values(out)) e.mark = `${e.accept ? '!' : ''}${e.ask ? '?' : ''}`;
    return out;
  },

  // ---------- 師門 ----------
  sects(p) {
    const w = this.world;
    const S = w.d.sect;
    const plane = this.planeOfPlayer(p);
    const zone = String(p.room()?.zone || '');
    // v129：here 精準對應大界名（不再拿板塊名），讓 client.js 師門分頁 tabs 能比對到當前世界；
    // 舊共享世界（非純三界）維持世界名，避免把星團玩家誤導到靈界分頁。
    const here = plane === 'renjie' ? SANJIE_WORLD_REGION.renjie
      : plane === 'xianjie' ? SANJIE_WORLD_REGION.xianjie
      : (w.pureLingjie || (plane === 'lingjie' && zone.startsWith('w-lingjie-'))) ? SANJIE_WORLD_REGION.lingjie
      : this.worldOf(zone);
    if (!S) return { worlds: [], here, joinedCount: 0, totalSlots: SECT_TOTAL_SLOTS, sects: [] };
    const totalSlots = S.totalSlots?.() ?? SECT_TOTAL_SLOTS;
    const joinedMap = new Map((p.sectList?.() || []).map((x) => [x.family, x]));
    const worlds = S.worlds().map((wg) => ({
      name: wg.world, limit: wg.limit,
      used: (p.sectsInRegion?.(wg.world) || []).length,
      count: wg.sects.length,
    }));
    const sects = S.all().map((s) => {
      const mem = joinedMap.get(s.id);
      return {
        id: s.id, name: s.name, world: s.world, alignment: s.alignment, desc: s.desc, roots: s.roots, limit: s.limit,
        joined: !!mem, contrib: mem?.contrib || 0, masterId: mem?.master || null,
        primaryRoomId: s.primaryRoomId, primaryRoomName: s.primaryRoomName, transport: s.transport?.label || '',
        lodge: s.lodge ? `${s.lodge.place}（${s.lodge.roomName}）` : null,
        rank1: s.rank1.map((m) => ({ id: m.id, name: m.name, level: m.level, roomId: m.roomId, roomName: m.roomName, transport: m.transport?.label || '' })),
        rank2: s.rank2.map((m) => ({ id: m.id, name: m.name, level: m.level, minExp: m.minExp, minContrib: m.minContrib, roomId: m.roomId, roomName: m.roomName, transport: m.transport?.label || '' })),
        force: s.force?.name || null,
        skills: s.skills.filter((sk) => !sk.isFamilyForce).map((sk) => ({
          id: sk.id, name: sk.name, catText: sk.catText, max: sk.max, rankRequired: sk.rankRequired, performs: sk.performs.map((pf) => pf.name),
        })),
        manual: s.items.manual?.name || null, token: s.items.token?.name || null, title: s.title,
      };
    });
    return { worlds, here, joinedCount: joinedMap.size, totalSlots, sects };
  },

  // ---------- 商店 ----------
  shop(p) {
    const w = this.world;
    const s = p.room().livings().find((l) => l instanceof Npc && l.shop && l.unconscious <= 0);
    if (!s) {
      // 只收東西、沒有貨架的掌櫃
      const buyer = p.room().livings().find((l) => l instanceof Npc && (l.has('pawn') || l.has('bookshop')) && l.unconscious <= 0);
      return buyer ? { keeper: buyer.name, items: [] } : null;
    }
    const I = w.d.items;
    const items = s.shop.sells
      .map((ref) => {
        const id = w.resolveId(s.proto.zone, ref);
        const proto = w.protos.get(id);
        if (!proto) return null;
        const it = I ? w.clone(id) : null;
        const need = it && I ? I.reqRealm(it) : 0;
        const gear = !!(proto.weapon || proto.armor);
        return {
          ref: proto.ids?.[0] || proto.name, name: proto.name, price: proto.value,
          stats: it && I ? I.stats(it) : '', req: need ? REALMS[need].name : null,
          kind: shopKind(proto),
          tier: gearTierLabel(proto),
          reqText: (it && I ? I.reqLabel(it) : null) || (gear ? '凡人可用' : null),
          reqOk: !it || !I.canEquip(p, it),
          inner: this.world.pureLingjie ? isInnerStock(this.world.d.leveling?.levelOf?.(p) || 1, proto) : false,
        };
      })
      .filter(Boolean);
    return { keeper: s.name, items };
  },

  // ---------- 區域地圖 ----------
  // 以 BFS 從區域裡第一個房間攤開格子座標：x 往東、y 往南、z 往上
  // v2.2：靈界板塊改用房間上顯式 (x,y,z) 與板塊局部比例，不再 BFS 自動拉成一條線。
  // v129：人界／靈界／仙界三界（w-renjie-／w-lingjie-／w-xianjie-）一律 explicit-2d，並各自帶所屬總覽圖。
  overviewBlocks(kind, player = null) {
    const w = this.world;
    const specs = kind === 'renjie' ? RENJIE_ZONE_META : kind === 'xianjie' ? XIANJIE_REGIONS : LINGJIE_BLOCKS;
    const { cols, boxW, boxH, gap } = OVERVIEW_LAYOUT;
    const blocks = [];
    const rooms = [];
    let index = 0;
    for (const b of specs) {
      const z = w.zones.get(b.zone);
      if (!z) continue;
      const list = z.rooms.filter((r) => Number.isFinite(Number(r.x)) && Number.isFinite(Number(r.y)));
      if (!list.length) continue;
      const bounds = {
        x0: Math.min(...list.map((r) => r.x)), x1: Math.max(...list.map((r) => r.x)),
        y0: Math.min(...list.map((r) => r.y)), y1: Math.max(...list.map((r) => r.y)),
      };
      const short = kind === 'lingjie' ? (LINGJIE_OVERVIEW_LABELS[z.id] || b.name) : b.name;
      const box = { x: (index % cols) * (boxW + gap), y: Math.floor(index / cols) * (boxH + gap), w: boxW, h: boxH };
      // M-06：依原作方位排格，並給「前往」用的入口房（優先安全房或傳送房）。
      const c = b.center || b.coords || [0, 0];
      const gate = list.find((r) => r.has?.('safe') && (r.portals || []).length) || list.find((r) => r.has?.('safe')) || list[0];
      // 板塊主要地貌：房數最多的一種
      const tally = {};
      for (const r of list) { const k = biomeOf(r.id)?.[0]; if (k) tally[k] = (tally[k] || 0) + 1; }
      const biome = Object.keys(tally).sort((m, n) => tally[n] - tally[m] || (m < n ? -1 : 1))[0] || null;
      blocks.push({ id: z.id, index: index++, name: b.name, short, biome, levels: b.levels, roomCount: list.length, bounds, box, center: [Number(c[0]) || 0, Number(c[1]) || 0], entry: gate.name });
      const us = rankScale(list.map((r) => Number(r.x)));
      const vs = rankScale(list.map((r) => Number(r.y)));
      for (const r of list) rooms.push({ id: r.id, zone: r.id.split('/')[0], name: r.name, x: r.x, y: r.y, z: r.z || 0, u: us.get(Number(r.x)), v: vs.get(Number(r.y)) });
    }
    if (!blocks.length) return null;
    const title = SANJIE_OVERVIEW_TITLES[kind] || '板塊總覽圖';
    // 板塊之間的步行邊界與傳送連線。
    const ids = new Set(blocks.map((b) => b.id));
    const links = new Map();
    const link = (a, b, key) => {
      if (a === b || !ids.has(a) || !ids.has(b)) return;
      const id = [a, b].sort().join('|');
      if (!links.has(id)) links.set(id, { a: id.split('|')[0], b: id.split('|')[1], walk: false, portal: false });
      links.get(id)[key] = true;
    };
    for (const b of blocks) {
      for (const r of w.zones.get(b.id).rooms) {
        for (const to of Object.values(r.exits || {})) link(b.id, w.room(to)?.zone, 'walk');
        for (const po of r.portals || []) link(b.id, w.room(po.to)?.zone, 'portal');
      }
    }
    const data = { title, kind, blocks, rooms, links: [...links.values()], layout: { ...OVERVIEW_LAYOUT } };
    return this.withPocket(data, player);
  },
  lingjieOverview(player = null) { return this.overviewBlocks('lingjie', player); },
  renjieOverview(player = null) { return this.overviewBlocks('renjie', player); },
  xianjieOverview(player = null) { return this.overviewBlocks('xianjie', player); },

  // v141 總覽圖末端的「隨身空間」獨立區塊（不計入大板塊數），並補上整張圖的緊湊尺寸。
  withPocket(overview, player = null) {
    if (!overview) return overview;
    const { cols, boxW, boxH, gap } = OVERVIEW_LAYOUT;
    const width = cols * boxW + (cols - 1) * gap;
    const rows = Math.ceil(overview.blocks.length / cols);
    const pocket = this.pocketOverview(player);
    if (!pocket) return { ...overview, pocket: null, size: { w: width, h: rows * (boxH + gap) - gap } };
    const box = { x: 0, y: rows * (boxH + gap), w: width, h: Math.round(boxH * 1.6) };
    return { ...overview, pocket: { ...pocket, box }, size: { w: width, h: box.y + box.h } };
  },

  // 隨身空間目前可見的房間：依解鎖階級；未開闢時給一階平面圖作預覽；人在其中時一定包含所在房。
  pocketRoomDefs(player = null) {
    const PK = this.world.d.pocket;
    const unlocked = player && PK ? PK.unlockedRooms(player) : [];
    const defs = unlocked.length ? [...unlocked] : POCKET_ROOMS.filter((r) => r.stage === 1);
    const here = player?.room?.()?.id;
    if (here && !defs.some((r) => r.id === here)) {
      const cur = POCKET_ROOMS.find((r) => r.id === here);
      if (cur) defs.push(...POCKET_ROOMS.filter((r) => r.z === cur.z && r.stage <= cur.stage && !defs.includes(r)));
    }
    return defs;
  },

  pocketOverview(player = null) {
    const PK = this.world.d.pocket;
    if (!PK) return null;
    const stage = player ? PK.stageOf(player) : 0;
    const info = player ? PK.stageInfo(player) : null;
    const defs = this.pocketRoomDefs(player);
    const ids = new Set(defs.map((r) => r.id));
    const us = rankScale(defs.map((r) => r.x));
    const vs = rankScale(defs.map((r) => r.y));
    const here = player?.room?.()?.id;
    return {
      id: POCKET_ZONE_ID,
      name: POCKET_NAME,
      stage,
      stageName: stage > 0 ? info.name : '尚未開闢',
      inPocket: !!(player && PK.inPocket(player)),
      canOpen: !!(player && stage === 0 && (Number(this.world.d.leveling?.levelOf?.(player) ?? player.level) || 1) >= 20),
      rooms: defs.map((r) => ({
        id: r.id, localId: r.localId, name: r.name, u: us.get(r.x), v: vs.get(r.y), current: r.id === here,
        exits: Object.fromEntries(Object.entries(r.exits).filter(([, to]) => ids.has(to))),
      })),
    };
  },

  // v141 隨身空間內部地圖：房間由 pocket daemon 動態建立、不在 w.zones，須另行組裝。
  pocketMap(player) {
    const w = this.world;
    const PK = w.d.pocket;
    if (!PK) return null;
    const defs = this.pocketRoomDefs(player);
    const ids = new Set(defs.map((r) => r.id));
    const stage = PK.stageOf(player);
    const info = PK.stageInfo(player);
    const released = Object.entries(player?.partner?.released || {}).filter(([, rel]) => rel?.mode === 'pocket');
    const partnersIn = (roomId) => released.filter(([, rel]) => rel.roomId === roomId)
      .map(([id]) => String(PARTNER_WOMAN_BY_ID[id]?.name || id).replace(/（.*?）/g, '').trim());
    const returnRoom = player?.pocket?.returnRoom ? w.room(player.pocket.returnRoom) : null;
    const plane = planeOfZone(returnRoom?.zone) || this.planeOfPlayer(player);
    const overview = plane ? this.overviewBlocks(plane, player) : null;
    const name = stage > 0 ? info.name : POCKET_NAME;
    const data = {
      zone: POCKET_ZONE_ID, name, block: POCKET_NAME, levels: null, layout: 'explicit-2d',
      floorNames: { 0: '芥子空間', 1: stage >= 3 ? '掌天洞天' : '花枝空間' },
      pocket: { stage, stageName: name, returnRoomName: returnRoom?.name || null },
      overview,
      // 座標放大為 2 格一步，與外部板塊地圖的間距一致。
      rooms: defs.map((r) => ({
        id: r.id, name: r.name, x: r.x * 2, y: r.y * 2, z: r.z,
        exits: Object.fromEntries(Object.entries(r.exits).filter(([, to]) => ids.has(to))),
        portals: [], teleport: false, danger: 0, inn: false, safe: true,
        hasMaster: false, masterNames: [], hasShop: false, hasQuest: false, quest: false, questTarget: false,
        travelCmd: `pocket tp ${r.localId}`,
        partners: partnersIn(r.id), temper: r.flags.includes('temper'), herbs: r.flags.includes('herbs'),
      })),
    };
    data.sig = `${POCKET_ZONE_ID}|${stage}|${plane}|${data.rooms.map((r) => `${r.id}:${r.partners.join(',')}`).join(';')}`;
    return data;
  },

  zoneMap(zoneId, player = null) {
    if (zoneId === POCKET_ZONE_ID && player) return this.pocketMap(player);
    const cached = this.mapCache.get(zoneId);
    if (cached) return player ? this.zoneMapDynamic(cached, player) : cached;
    const w = this.world;
    const z = w.zones.get(zoneId);
    const questGivers = new Set();
    for (const line of w.d.story?.lines?.values() || []) {
      if (line.giver) questGivers.add(line.giver);
      for (const st of line.steps || []) if (st.goal?.npc) questGivers.add(st.goal.npc);
    }
    const ids = [...w.rooms.values()].filter((r) => r.zone === zoneId).map((r) => r.id);
    const pos = new Map();
    const mapPlane = planeOfZone(zoneId);
    const explicitMap = !!mapPlane;
    if (explicitMap) {
      for (const id of ids) {
        const r = w.room(id);
        if (Number.isFinite(Number(r.x)) && Number.isFinite(Number(r.y))) pos.set(id, { x: r.x, y: r.y, z: r.z || 0 });
      }
    }
    const used = new Set();
    const cell = (x, y, z) => `${x},${y},${z}`;
    const place = (id, x, y, zz) => {
      let k = cell(x, y, zz);
      let dx = 0;
      while (used.has(k) && dx < 3) {
        dx += 1;
        k = cell(x + dx * 0.34, y, zz);
      }
      used.add(k);
      pos.set(id, { x: x + dx * 0.34, y, z: zz });
    };
    // 沿著方向找空格：目標格被占了就再往前延伸（最多 4 格），連線變長但房間不會疊在一起
    const placeAlong = (id, c, vx, vy) => {
      for (let k = 1; k <= 4; k++) {
        const x = c.x + vx * k;
        const y = c.y + vy * k;
        if (!used.has(cell(x, y, c.z))) return place(id, x, y, c.z);
      }
      return place(id, c.x + vx, c.y + vy, c.z);
    };
    for (const startId of explicitMap ? [] : ids) {
      if (pos.has(startId)) continue;
      // 不相連的區塊往右擺
      const maxX = pos.size ? Math.max(...[...pos.values()].map((v) => v.x)) + 3 : 0;
      place(startId, Math.round(maxX), 0, 0);
      const queue = [startId];
      while (queue.length) {
        const cur = queue.shift();
        const c = pos.get(cur);
        for (const [dir, to] of Object.entries(w.room(cur)?.exits || {})) {
          const r = w.room(to);
          if (!r || r.zone !== zoneId || pos.has(to)) continue;
          const v = DIR_VEC[dir];
          if (v) placeAlong(to, c, v[0], v[1]);
          else if (dir === 'up') place(to, c.x, c.y, c.z + 1);
          else if (dir === 'down') place(to, c.x, c.y, c.z - 1);
          else placeAlong(to, c, 1, 1);
          queue.push(to);
        }
      }
    }
    const blockMeta = mapPlane === 'lingjie' ? LINGJIE_BLOCKS.find((b) => b.zone === zoneId) || null
      : mapPlane === 'renjie' ? RENJIE_ZONE_META.find((b) => b.zone === zoneId) || null
      : mapPlane === 'xianjie' ? XIANJIE_REGIONS.find((b) => b.zone === zoneId) || null
      : null;
    const data = {
      zone: zoneId, name: z?.name || zoneId,
      ...(explicitMap ? {
        block: blockMeta?.name || null, levels: blockMeta?.levels || null, layout: 'explicit-2d',
        floorNames: mapPlane === 'lingjie' ? (LINGJIE_FLOOR_NAMES[zoneId] || {}) : {},
        overview: mapPlane === 'renjie' ? this.renjieOverview() : mapPlane === 'xianjie' ? this.xianjieOverview() : this.lingjieOverview(),
      } : {}),
      rooms: ids.map((id) => {
        const r = w.room(id);
        const q = pos.get(id);
        const npcs = [];
        for (const sp of r.spawns || []) {
          const p = w.protos.get(sp.id);
          if (p) npcs.push(p);
        }
        for (const l of r.livings?.() || []) if (l instanceof Npc) npcs.push(l.proto || l);
        const masterNpcs = npcs.filter((n) => n.master && !n.master.public);
        const hasMaster = masterNpcs.length > 0;
        const masterNames = [...new Set(masterNpcs.map((n) => `${w.d.rank?.familyName?.(n.master.family) || ''}・${n.name}`))];
        const hasShop = npcs.some((n) => n.shop);
        const hasQuest = npcs.some((n) => n.master || n.bounty || questGivers.has(n.id)
          || Object.keys(n.ask || {}).some((k) => /任務|劇情|懸賞|委託|quest|打聽/i.test(k)));
        // danger：會主動攻擊的敵人最高等級（客戶端拿去和玩家實力比，畫紅框或橘框）
        return {
          id, name: r.name, x: q.x, y: q.y, z: q.z, exits: { ...r.exits },
          ...(explicitMap ? { biome: biomeOf(id)?.[0] || null } : {}),
          ...(explicitMap ? {
            portals: (r.portals || []).map((po) => {
              const to = w.room(po.to);
              const zoneName = this.worldOf(to?.zone) || w.zones.get(to?.zone)?.name || '';
              return { to: po.to, name: to?.name || po.to, zoneName, label: po.label || '傳送', cmd: `portal ${po.to}`, danger: null };
            }),
          } : {}),
          teleport: !!(r.has?.('teleport') || r.flags?.has?.('teleport')),
          danger: w.d.service?.dangerOf(id) || 0, inn: !!w.d.service?.canRestHere(r),
          safe: r.has?.('safe') ?? r.flags?.has?.('safe') ?? false, hasMaster, masterNames, hasShop, hasQuest, quest: hasQuest, questTarget: false,
        };
      }),
    };
    this.mapCache.set(zoneId, data);
    return player ? this.zoneMapDynamic(data, player) : data;
  },

  // v83：依玩家目前主線／劇情／師門／懸賞／押鏢／緝捕目標動態標記「任」。
  // v131：danger 逐玩家個人化（高階玩家／同區稱號威懾後不再亮紅橘框）；portals 同步帶目標危險度與傳送指令。
  zoneMapDynamic(data, player) {
    const w = this.world;
    let targets = new Set();
    try {
      targets = w.d.require?.questTargetRooms?.(player) || new Set();
    } catch (err) { swallow('ui.zoneMapDynamic', err);
      targets = new Set();
    }
    const S = w.d.service;
    const rooms = data.rooms.map((r) => {
      const danger = S?.threatOf ? S.threatOf(player, r.id) : r.danger;
      const portals = Array.isArray(r.portals)
        ? r.portals.map((po) => ({ ...po, danger: S?.dangerFor?.(player, po.to) || null }))
        : r.portals;
      return {
        ...r,
        danger,
        ...(portals ? { portals } : {}),
        ...(targets.has(r.id) ? { questTarget: true, hasQuest: true, quest: true } : {}),
      };
    });
    // v141 總覽圖的隨身空間區塊因人而異，不能隨板塊快取。
    if (!data.overview) return { ...data, rooms };
    const overview = this.withPocket(data.overview, player);
    const pk = overview.pocket;
    return { ...data, rooms, overview, sig: pk ? `${data.zone}|${pk.stage}|${pk.canOpen}` : data.zone };
  },

  map(p) {
    const room = p.room();
    return room ? this.zoneMap(room.zone, p) : null;
  },

  // ---------- 法寶 ----------
  fabao(p) {
    const w = this.world;
    const F = w.d.fanren;
    if (!F) return null;
    const f = F.ensure(p);
    const st = F.treasureStats(p);
    const body = w.d.body?.ensure?.(p);
    const wheelSlots = Array.from({ length: 6 }, (_, i) => {
      const nm = f.fabao.wheel[i] || null;
      return { slot: i + 1, name: nm };
    });
    const choices = (F.wheelChoices?.(p) || []).map((c) => {
      const owned = f.fabao.owned.includes(c.id) || !!F.hasTreasureItem?.(p, c);
      const equipped = f.fabao.wheel.includes(c.name);
      return { id: c.id, name: c.name, desc: `${c.desc || ''}｜出手：${effectText(FABAO_EFFECTS[c.id])}`, owned, equipped };
    }).sort((a, b) => (b.equipped - a.equipped) || (b.owned - a.owned)); // 身上有的排最前面
    const temperMats = (p.inv || [])
      .filter((it) => it && !it.equipped && !it.locked && !it.weapon && !it.armor && !it.fabao && (it.temperValue || /藥散|妖血|天雷晶|淬體|仙元石碎塊/.test(it.name || '')))
      .map((it) => ({
        key: `@${it.uid}`,
        name: it.name,
        rare: /天雷晶|仙元石碎塊|頂階妖血/.test(it.name || ''),
      }));
    const fl = w.d.flame;
    const flHas = p?.flames?.has || {};
    const flStage = flHas.shiling ? 5 : flHas.taiyang ? 4 : flHas.taiyin ? 3 : flHas.puluo ? 2 : (flHas.qianlan || (Array.isArray(p?.coldFlames) && p.coldFlames.includes('qianlan'))) ? 1 : 0;
    const flameInfo = fl ? {
      active: fl.wuziDisplayName?.(p) || null,
      owned: Array.isArray(p?.coldFlames) ? [...p.coldFlames] : [],
      stage: flStage,
      wuziName: fl.wuziDisplayName?.(p) || '五子同心魔',
      wuziUpgraded: !!p?.wuziUpgraded,
      wuziColdNourished: !!p?.wuziColdNourished,
      wuziFabaoRefined: !!p?.wuziFabaoRefined,
      available: !!(fl.command),
    } : null;
    return {
      natal: {
        name: f.fabao.natal.name,
        count: f.fabao.natal.count,
        temper: f.fabao.natal.temper,
        temperMax: 5,
        bodyTemper: Number(body?.temperedFabao) || 0,
        bodyTemperMax: 9,
        dageng: !!f.fabao.natal.dageng,
        bixie: !!f.fabao.natal.bixie,
        unlocked: !!f.fabao.natal.unlocked,
      },
      natal2: f.fabao.natal2 ? { id: f.fabao.natal2.id, name: f.fabao.natal2.name, tier: f.fabao.natal2.tier } : null,
      wheel: wheelSlots,
      used: f.fabao.wheel.length,
      wheelLimit: 6,
      activeLimit: st.activeLimit,
      auto: F.fabaoAuto?.(p) ?? !!f.fabao.auto,
      autoOrder: [...(f.fabao.autoOrder || [])],
      choices,
      temperMats,
      flame: flameInfo,
      guide: w.d.guide?.sanjieTopicText?.('fabao') || '',
    };
  },

  // ---------- 雙修 ----------
  partner(p) {
    const w = this.world;
    const P = w.d.partner;
    if (!P) return null;
    const s = P.ensure(p);
    const b = P.bonus(p);
    const tierInfo = P.tierInfo(p);
    const I = w.d.items;
    const baseName = (n) => String(n || '').replace(/（.*?）/g, '').replace(/\(.*?\)/g, '').trim();
    const mapEntry = (id, isActive) => {
      const def = PARTNER_WOMAN_BY_ID[id];
      const rec = s.roster[id];
      if (!def || !rec) return null;
      const style = P.styleOf(id);
      const equip = {};
      for (const sl of PARTNER_EQUIP_SLOTS) {
        const d = rec.equip?.[sl];
        equip[sl] = d ? { name: d.name, slot: sl } : null;
      }
      const mul = b.tier >= 2 ? (Number(rec.mul) || Number(def.mul) || 1) : 1;
      const pct = tierInfo ? Math.round(tierInfo.pct * 100 * mul * (isActive ? 1 : 0.30) * 10) / 10 : 0;
      const g = P.gearBonusOf?.(rec) || { dmg: 0, ac: 0, count: 0 };
      const effLv = Math.max(1, Math.floor((w.d.leveling?.levelOf?.(p) || p.level || 1) * 0.8));
      const maxHp = Math.max(300, Math.round(effLv * 24 + (g.ac || 0) * 8));
      const atk = Math.max(30, Math.round(effLv * 2.1 + (g.dmg || 0) * 1.5));
      const defStat = Math.max(15, Math.round(effLv * 1.1 + (g.ac || 0) * 1.4));
      const roots = (def.roots || []).map((k) => ({ key: k, label: ROOT_LABELS[k] || k }));
      return {
        id, name: baseName(def.name), title: def.title || '道侶',
        pool: def.xianjie ? 'xianjie' : def.lingjie ? 'lingjie' : 'renjie',
        level: effLv, hp: maxHp, maxHp, atk, def: defStat, mul: def.mul, body: def.body || '',
        roots,
        style: style?.style || null, skill: style?.skill || null, skillTree: style?.skillTree || [],
        passive: style?.passive || null, pct, equip, gear: g, active: isActive, intimacy: Number(rec.intimacy) || 0,
        appearance: partnerAppearanceOf(def).appearance,
      };
    };
    const active = s.active.map((id) => mapEntry(id, true)).filter(Boolean);
    const bench = s.bench.map((id) => mapEntry(id, false)).filter(Boolean);
    const rosterPool = PARTNER_WOMEN.map((def) => ({
      id: def.id, name: baseName(def.name), title: def.title || '',
      pool: def.xianjie ? 'xianjie' : def.lingjie ? 'lingjie' : 'renjie',
      level: def.level, mul: def.mul, body: def.body || '', room: def.room || '',
      appearance: partnerAppearanceOf(def).appearance,
      roots: (def.roots || []).map((k) => ({ key: k, label: ROOT_LABELS[k] || k })),
      style: def.style || null, skill: def.skill || null, requireFlag: def.requireFlag || null,
      recruited: !!s.roster[def.id], active: s.active.includes(def.id),
    }));
    const invGear = (p.inv || []).filter((it) => it && (it.weapon || it.armor) && !it.equipped).map((it) => {
      const need = I ? I.reqRealm(it) : 0;
      return {
        key: `@${it.uid}`, name: it.name,
        slot: it.weapon ? 'weapon' : (it.armor?.slot || 'body'),
        reqRealm: need, reqName: I?.reqLabel(it)?.replace(/^需/, '') || '',
        stats: I ? I.stats(it) : '',
      };
    });
    const rawEff = P.effectiveRoots ? P.effectiveRoots(p) : null;
    const effectiveRoots = rawEff ? {
      elements: [...(rawEff.elements || [])],
      counts: Object.fromEntries(rawEff.counts || []),
      hasFiveElements: !!rawEff.hasFiveElements,
      missingFive: rawEff.missingFive || [],
      missingFiveKeys: rawEff.missingFiveKeys || [],
      resonances: rawEff.resonances || [],
      bothArts: !!rawEff.bothArts,
    } : null;
    const released = Object.entries(s.released || {}).map(([id, rel]) => {
      const def = PARTNER_WOMAN_BY_ID[id];
      const rec = s.roster[id];
      if (!def || !rec) return null;
      return {
        id, name: baseName(def.name), title: def.title || '道侶',
        appearance: partnerAppearanceOf(def).appearance,
        mode: rel.mode, roomId: rel.roomId, roomName: w.room?.(rel.roomId)?.name || w.rooms.get(rel.roomId)?.name || rel.roomId,
        stepCount: Number(rel.stepCount) || 0,
        pendingLootCount: (rel.pendingLoot || []).reduce((acc, x) => acc + (Number(x.qty) || 1), 0),
      };
    }).filter(Boolean);
    return {
      learned: !!s.learned,
      yinlongLearned: !!s.yinlongLearned,
      niepanLearned: !!s.niepanLearned,
      bothArts: !!(s.learned && s.yinlongLearned),
      triArts: !!(s.learned && s.yinlongLearned && s.niepanLearned),
      niepanRebirthReady: !!s.niepanLearned && (Date.now() - (Number(s.niepanRebirthAt) || 0) >= 180000),
      moSistersBonus: Number(b.moSistersBonus) || 0,
      cultivateRateBonus: P.cultivateRateBonus ? P.cultivateRateBonus(p) : 0,
      dualCult: P.dualVenueInfo ? P.dualVenueInfo(p) : null,
      effectiveRoots,
      tier: b.tier,
      tierName: b.tierName || '未入門',
      tiers: DIANFENG_TIERS.map((t) => ({ ...t })),
      activePct: b.activePct,
      benchPct: b.benchPct,
      releasedPct: Number(b.releasedPct) || 0,
      totalPct: b.totalPct,
      activeLimit: PARTNER_ACTIVE_LIMIT,
      active,
      bench,
      released,
      pool: rosterPool,
      invGear,
      guide: w.d.guide?.sanjieTopicText?.('partner') || '',
    };
  },

  // ---------- 靈寵／六極化身 ----------
  pet(p) {
    const P = this.world.d.pet;
    const activeId = p?.petActive || null;
    const pets = p?.pets && typeof p.pets === 'object' ? p.pets : {};
    const active = activeId ? pets[activeId] || null : null;
    const liuji = pets.pet_liuji || null;
    const renjie = this.world.d.renjie?.humanPetsSnapshot?.(p) || null;
    return {
      activeId,
      active: active ? {
        id: activeId,
        name: active.name || activeId,
        stage: active.stage || 'renjie',
        level: active.level || 1,
        isLiuji: activeId === 'pet_liuji',
      } : null,
      liuji: liuji ? {
        id: 'pet_liuji',
        name: liuji.stage === 'xianjie' ? '六極真魔相' : (liuji.name || '六極化身'),
        stage: liuji.stage || 'renjie',
        active: activeId === 'pet_liuji',
      } : null,
      count: Object.keys(pets).length,
      canCondenseLiuji: !!P?.condenseLiuji,
      renjie,
      guide: this.world.d.guide?.sanjieTopicText?.('pet') || '',
    };
  },

  // ---------- 傀儡／身外化身 ----------
  puppet(p) {
    const w = this.world;
    const F = w.d.fanren;
    if (!F) return null;
    const f = F.ensure(p);
    const R = w.d.renjie;
    const I = w.d.items;
    const eqLabels = ['weapon', 'body', 'head', 'feet', 'hands', 'accessory'];
    const slots = f.slots.map((s, i) => {
      if (!s) return { slot: i + 1, empty: true };
      const isAv = s.kind === 'avatar';
      const pct = Math.max(0, Math.min(100, Math.round((s.hp / Math.max(1, s.maxHp)) * 100)));
      const equip = {};
      for (const sl of eqLabels) equip[sl] = s.equip?.[sl] ? { name: s.equip[sl].name, slot: sl } : null;
      const g = F.puppetGearBonus?.(s) || { dmg: 0, ac: 0, count: 0 };
      const isQuhun = s.unit === 'quhun' && !isAv;
      const effLv = F.puppetLevelFor ? F.puppetLevelFor(p) : Math.max(1, Math.floor((F.levelOf(p) || 1) * 0.9));
      const BASIC_SK = new Set(['force', 'dodge', 'parry', 'unarmed', 'sword', 'blade', 'staff', 'whip', 'spells', 'literate']);
      const protoSk = isAv ? (w.protos?.get?.(s.protoId)?.skills || {}) : {};
      const mergedSk = isAv ? { ...protoSk, ...(s.skills || {}) } : {};
      const sigSkills = isAv
        ? Object.entries(mergedSk).filter(([k, v]) => !BASIC_SK.has(k) && Number(v) > 0)
            .sort((a, b) => Number(b[1]) - Number(a[1])).slice(0, 3)
            .map(([k]) => w.d.skills?.name?.(k) || k)
        : [];
      const atk = Math.max(50, Math.round(effLv * 2.6 + (g.dmg || 0) * 1.6));
      const defStat = Math.max(20, Math.round(effLv * 1.4 + (g.ac || 0) * 1.5));
      return {
        slot: i + 1, empty: false, unit: s.unit, protoId: s.protoId || null,
        kind: isAv ? 'avatar' : (s.kind || 'puppet'), isAvatar: isAv,
        name: isAv && !String(s.name || '').startsWith('【化身】') ? `【化身】${s.name}` : s.name,
        rawName: s.name,
        level: effLv, hp: s.hp, maxHp: s.maxHp, pct, atk, def: defStat, skills: sigSkills,
        repairCost: F.repairCostOf?.(p, s) || 0,
        equip, gear: g, isQuhun,
        quhun: isQuhun && R ? { info: R.quhunInfo(p), next: R.quhunNextInfo(p) } : null,
      };
    });
    const avatars = Object.values(f.avatars || {}).filter(Boolean).map((av) => {
      const isQuhunAv = av.protoId === 'quhun';
      const deployedIdx = isQuhunAv
        ? f.slots.findIndex((s) => s && (s.unit === 'quhun' || s.protoId === 'quhun'))
        : f.slots.findIndex((s) => s && s.kind === 'avatar' && s.protoId === av.protoId);
      const depSlot = deployedIdx >= 0 ? f.slots[deployedIdx] : null;
      const qhInfo = isQuhunAv && R ? R.quhunInfo(p) : null;
      const effLv = F.puppetLevelFor ? F.puppetLevelFor(p) : Math.max(1, Math.floor((F.levelOf(p) || 1) * 0.9));
      const srcEquip = (isQuhunAv && depSlot?.equip) ? depSlot.equip : (av.equip || {});
      const equip = {};
      for (const sl of eqLabels) equip[sl] = srcEquip[sl] ? { name: srcEquip[sl].name, slot: sl } : null;
      const g = F.puppetGearBonus?.({ equip: srcEquip }) || { dmg: 0, ac: 0, count: 0 };
      const maxHp = isQuhunAv
        ? Math.max(1, Number(depSlot?.maxHp || qhInfo?.maxHp || av.maxHp || effLv * 20))
        : Math.max(1, Number(av.maxHp) || effLv * 20);
      const hp = isQuhunAv
        ? (depSlot ? Number(depSlot.hp) : maxHp)
        : (Number.isFinite(Number(av.hp)) ? Number(av.hp) : maxHp);
      return {
        protoId: av.protoId,
        name: (isQuhunAv && qhInfo?.name) ? qhInfo.name : av.name,
        baseLevel: Number(av.baseLevel) || 1,
        level: effLv,
        hp, maxHp,
        pct: Math.max(0, Math.min(100, Math.round((hp / maxHp) * 100))),
        homeRoom: av.homeRoom || null,
        family: av.family || null,
        deployed: deployedIdx >= 0,
        deployedSlot: deployedIdx >= 0 ? deployedIdx + 1 : null,
        equip, gear: g,
        skills: { ...(av.skills || {}) },
        isBeast: !!av.isBeast,
        ...(av.protoId === 'zhixian' ? { cultivating: av.cultivating !== false, cultivateCycles: Number(av.cultivateCycles) || 0 } : {}),
      };
    });
    const hasJiuquLingshen = (p.inv || []).some((it) => it && (
      it.protoId === 'renjie/jiuqu-lingshen'
      || /九曲靈參|九曲灵参|芝仙之軀|芝仙之躯|jiuqu-lingshen/.test(`${it.name || ''} ${(it.ids || []).join(' ')}`)
    ));
    const hasZhixian = !!f.avatars?.zhixian;
    const zhixianCultivating = hasZhixian && f.avatars.zhixian.cultivating !== false;
    const choices = (F.unitChoices?.(p) || []).map((u) => {
      const deployed = f.slots.some((s) => s?.unit === u.id && s?.kind !== 'avatar');
      return {
        id: u.id, name: u.name, minLevel: u.minLevel || 1,
        tier: u.tier || '', deployed,
        canDeploy: !u.minLevel || F.levelOf(p) >= u.minLevel,
      };
    });
    const invGear = (p.inv || []).filter((it) => it && (it.weapon || it.armor) && !it.equipped).map((it) => {
      const need = I ? I.reqRealm(it) : 0;
      return {
        key: `@${it.uid}`, name: it.name,
        slot: it.weapon ? 'weapon' : (it.armor?.slot || 'body'),
        reqRealm: need, reqName: I?.reqLabel(it)?.replace(/^需/, '') || '',
        stats: I ? I.stats(it) : '',
      };
    });
    return {
      avatarMode: f.avatarMode || '攻伐',
      avatarUnlocked: !!f.avatarUnlocked,
      hasJiuquLingshen,
      hasZhixian,
      zhixianCultivating,
      avatars,
      pet: this.pet(p),
      formation: F.puppetFormation?.(p) || '重斬',
      passiveHint: F.puppetPassiveHint?.(p) || '',
      slots,
      choices,
      invGear,
      quhun: R ? { info: R.quhunInfo(p), next: R.quhunNextInfo(p) } : null,
      healPaths: ['脫戰自然緩回（每心跳 8%）', '安全區／打坐快速修復（20%）', '主動修復 puppet repair／avatar heal（靈石／丹藥補滿）'],
      guide: w.d.guide?.sanjieTopicText?.('puppet') || '',
    };
  },

  // ---------- 隨身專屬空間（w-pocket-space） ----------
  pocket(p) {
    const w = this.world;
    const PK = w.d.pocket;
    if (!PK) return null;
    const s = PK.ensure(p);
    const stage = PK.stageOf(p);
    const info = PK.stageInfo(p);
    const unlockedRooms = PK.unlockedRooms(p).map((r) => ({
      id: r.id, localId: r.localId, name: r.name, stage: r.stage,
      hasTemper: r.flags.includes('temper'),
      hasHerbs: r.flags.includes('herbs'),
      current: p?.room?.()?.id === r.id,
    }));
    const relPartners = Object.entries(p?.partner?.released || {})
      .filter(([, rel]) => rel?.mode === 'pocket')
      .map(([id, rel]) => ({
        id,
        name: String(PARTNER_WOMAN_BY_ID[id]?.name || id).replace(/（.*?）/g, '').trim(),
        roomId: rel.roomId,
        roomName: w.room?.(rel.roomId)?.name || rel.roomId,
        pendingLootCount: (rel.pendingLoot || []).reduce((acc, x) => acc + (Number(x.qty) || 1), 0),
      }));
    const hasHuazhiMat = (p.inv || []).some((it) => it && (it.protoId === 'xian/wc-mat-huazhi-dongtian' || String(it.name || '').includes('花枝洞天')));
    return {
      stage,
      stageName: info.name,
      roomCount: info.roomCount,
      auraBonus: info.auraBonus,
      inPocket: PK.inPocket(p),
      returnRoom: s?.returnRoom || null,
      returnRoomName: s?.returnRoom ? (w.rooms.get(s.returnRoom)?.name || s.returnRoom) : null,
      canOpen: stage === 0 && (Number(w.d.leveling?.levelOf?.(p) ?? p.level) || 1) >= 20,
      canRefineHuazhi: !s?.huazhiRefined && hasHuazhiMat,
      unlockedRooms,
      partners: relPartners,
      pendingLootTotal: relPartners.reduce((acc, x) => acc + x.pendingLootCount, 0),
      dualCult: w.d.partner?.dualVenueInfo?.(p) || null,
    };
  },

  // ---------- 修煉（突破／打坐／吐納／元磁神光／陣法） ----------
  cultivate(p) {
    const w = this.world;
    const L = Number(w.d.leveling?.levelOf?.(p) ?? p.level) || 1;
    const realmIdx = Number(p.realm) || 0;
    const effRoots = w.d.partner?.effectiveRoots?.(p);
    const hasYuanci = !!(p.skills?.['yuanci-shenguang'] || p.skills?.['lj-yuanci-shenguang']);
    const pocketBonus = Number(w.d.pocket?.auraBonus?.(p)) || 0;
    const partnerBonus = Number(w.d.partner?.cultivateRateBonus?.(p)) || 0;
    return {
      level: L,
      realm: realmIdx,
      realmName: REALMS[realmIdx]?.name || '凡人',
      hp: p.hp, maxHp: p.maxHp,
      jing: p.jing, maxJing: p.maxJing,
      neili: p.neili, maxNeili: p.maxNeili,
      pocketBonusPct: Math.round(pocketBonus * 100),
      partnerBonusPct: Math.round(partnerBonus * 100),
      yuanci: {
        learned: hasYuanci,
        hasFiveElements: !!effRoots?.hasFiveElements,
        missingFive: effRoots?.missingFive || [],
      },
      formation: this.world.d.fanren?.deployedUnitIds?.(p)?.includes('mojing') ? this.world.d.fanren.puppetFormation(p) : null,
      inCombat: !!p.isFighting?.(),
    };
  },

  // ---------- 仙緣（無常盟／拍賣／三界主線／飛昇節點） ----------
  wuchang(p) {
    const w = this.world;
    const W = w.d.wuchang;
    const A = w.d.wuchangauction;
    const wc = W?.ensure?.(p) || p?.wuchang || {};
    const L = Number(w.d.leveling?.levelOf?.(p) ?? p.level) || 1;
    const v138 = p?.quests?.v138 || {};
    const v153 = p?.quests?.v153 || {};
    const lines = [
      { id: 'lj-guanghan-ling', name: '廣寒界奪令線', plane: 'lingjie', done: !!v138['lj-guanghan-ling']?.done },
      { id: 'lj-tianyuan-disciples', name: '天淵收徒與天鵬聖女線', plane: 'lingjie', done: !!v138['lj-tianyuan-disciples']?.done },
      { id: 'lj-minghe-zhanling', name: '冥河神乳與斬靈歸位', plane: 'lingjie', done: !!v138['lj-minghe-zhanling']?.done },
      { id: 'xj-linghuan-lanyan', name: '靈寰青狐與藍顏真言線', plane: 'xianjie', done: !!v138['xj-linghuan-lanyan']?.done },
      { id: 'xj-three-pets-reunion', name: '金童・啼魂・蟹道人重逢線', plane: 'xianjie', done: !!v138['xj-three-pets-reunion']?.done },
      { id: 'xj-jiuyuan-tianting', name: '九元觀奪瓶與天庭終戰', plane: 'xianjie', done: !!v138['xj-jiuyuan-tianting']?.done },
      ...(w.d.v153Quests?.list || []).map((q) => ({ id: q.id, name: q.title, plane: q.plane, done: !!v153[q.id]?.done })),
    ];
    return {
      joined: !!(wc.joined || wc.mask),
      mask: wc.mask || null,
      points: Number(wc.points) || 0,
      redAccess: !!A?.hasRedAccess?.(p),
      xianyuanShi: Number(p?.fanren?.xianjie?.xianyuanShi) || 0,
      level: L,
      ascension: {
        toLingjie: L >= 987,
        toXianjie: L >= 2027,
      },
      questLines: lines,
    };
  },

  // ---------- 推送 ----------
  build(p, panel) {
    if (panel === 'inv') return this.inv(p);
    if (panel === 'skills') return this.skills(p);
    if (panel === 'quest') return this.quest(p);
    if (panel === 'sects') return this.sects(p);
    if (panel === 'pocket') return this.pocket(p);
    if (panel === 'fabao') return this.fabao(p);
    if (panel === 'partner') return this.partner(p);
    if (panel === 'puppet') return this.puppet(p);
    if (panel === 'pet') return this.pet(p);
    if (panel === 'cultivate') return this.cultivate(p);
    if (panel === 'wuchang') return this.wuchang(p);
    if (panel === 'shop') return this.shop(p);
    if (panel === 'map') return this.map(p);
    if (panel === 'cave' && this.world.d.cave) return this.world.d.cave.snapshot(p);
    // 只在客戶端要求時才送（ui caveintel／ui titles），不列入 PANELS 的例行推送。
    if (panel === 'caveintel') return this.world.d.cave?.intel(p) ?? null;
    if (panel === 'titles') return this.world.d.title?.list(p) ?? null;
    return this.world.extraPanels?.[panel]?.(p) ?? null; // 擴充模組的面板
  },

  buildState(p) {
    return {
      inv: this.inv(p),
      skills: this.skills(p),
      quest: this.quest(p),
      sects: this.sects(p),
      pocket: this.pocket(p),
      fabao: this.fabao(p),
      partner: this.partner(p),
      puppet: this.puppet(p),
      pet: this.pet(p),
      cultivate: this.cultivate(p),
      wuchang: this.wuchang(p),
      shop: this.shop(p),
      map: this.map(p),
    };
  },

  // 只送網頁客戶端（conn.panels 為真）；force 時不管有沒有變都送
  push(p, only = null, force = false) {
    const s = p?.session;
    if (!s || !s.conn.panels || !p.room()) return;
    s.panelSig ||= {};
    for (const panel of only ? [only] : [...PANELS, ...Object.keys(this.world.extraPanels || {})]) {
      let data;
      try {
        data = this.build(p, panel);
      } catch (e) { swallow('ui.push', e);
        this.world.log('ui 面板錯誤', panel, e?.stack || e);
        continue;
      }
      // 地圖只看區域（與隨身空間狀態），不必每次比對整份
      const sig = panel === 'map' ? data?.sig || data?.zone || '' : JSON.stringify(data);
      if (!force && s.panelSig[panel] === sig) continue;
      s.panelSig[panel] = sig;
      s.data(panel, data);
    }
  },
};
