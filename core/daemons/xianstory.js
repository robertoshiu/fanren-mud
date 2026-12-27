// v120 仙界篇三大劇情高潮 daemon：修羅城大戰、金源仙宮滅門、太歲仙府。
// 狀態存於 p.fanren.xianjie.story（xianState 惰性補齊），與 v119 冥寒仙府 event 分開。
// 指令入口：lingjie xianjie story [event <id>|survive <回合>|jinyuan|status]。
import { swallow } from '../optional.js';
import {
  STORY_EVENTS, STORY_EVENT_BY_ID, STORY_GROUPS, storyEventLabel,
  XIANJIE_EARLY_MAINLINE, XIANJIE_EARLY_BY_ID, XIANJIE_EARLY_BY_CHAPTER, XIANJIE_EARLY_GROUP,
  XIANJIE_EARLY_TOTAL, earlyChapterLabel, earlyStepConditionText,
} from '../content/xianjie-stories.js';

function defaultStory() {
  return {
    events: {}, kills: {}, asks: {},
    xiuluo: { rounds: 0, survived: false, teleported: false },
    jinyuan: { state: 'intact', ruins: false, chimeng: false, miaofa: false },
    taisui: { jintongDaluo: false, vaultOpened: false },
    early: { events: {}, steps: {}, kills: {}, asks: {} },
  };
}

function defaultEarly() {
  return { events: {}, steps: {}, kills: {}, asks: {} };
}

const RUINS_ROOMS = Object.freeze([
  ['w-xianjie-jinyuan/pusayan-banquet-hall', '菩薩宴大殿（廢墟）', '金源仙宮滅門後，菩薩宴大殿只剩焦柱殘樑，火海餘燼間仍流轉金系仙劍之氣；廢墟深處偶有遺劍錚鳴。'],
  ['w-xianjie-jinyuan/dongfangbai-hall', '東方白仙尊殿（廢墟）', '東方白燃燒大羅本源斷後，仙尊殿已塌去半邊；殿前金劍碎片散落一地，見證金源仙宮覆滅。'],
  ['w-xianjie-jinyuan/jinyuan-south-gate', '金源仙宮南門（廢墟）', '金源仙宮南門被九元觀大軍攻破，護山金劍大陣早已崩解；門柱焦黑，風中盡是金煞餘燼。'],
  ['w-xianjie-jinyuan/chimeng-secret-hall', '赤夢秘殿（廢墟）', '赤夢曾棲身的秘殿已半毀，殿中仍留分光劍意；她於此誓言復仇，追隨玩家重鑄劍心。'],
]);

function matchAskTopic(topic, spec) {
  const tl = String(topic || '').trim().toLowerCase();
  if (!tl) return false;
  return String(spec || '').split('|').some((k) => {
    const kl = k.trim().toLowerCase();
    return kl && (kl === tl || tl.includes(kl) || kl.includes(tl));
  });
}

export default {
  init(world) {
    this.world = world;
    this._ruinsApplied = false;
  },

  xianState(p) {
    try { return this.world?.d?.lingjie?.xianState?.(p) || null; } catch (err) { swallow('xianstory.xianState', err); return null; }
  },

  levelOf(p) {
    return Number(this.world?.d?.leveling?.levelOf?.(p) || p?.level || 1);
  },

  ensure(p) {
    if (!p?.isPlayer) return null;
    const xs = this.xianState(p);
    if (!xs) return null;
    if (!xs.story || typeof xs.story !== 'object' || Array.isArray(xs.story)) xs.story = defaultStory();
    const st = xs.story;
    if (!st.events || typeof st.events !== 'object' || Array.isArray(st.events)) st.events = {};
    if (!st.kills || typeof st.kills !== 'object' || Array.isArray(st.kills)) st.kills = {};
    if (!st.asks || typeof st.asks !== 'object' || Array.isArray(st.asks)) st.asks = {};
    if (!st.xiuluo || typeof st.xiuluo !== 'object') st.xiuluo = { rounds: 0, survived: false, teleported: false };
    if (!Number.isFinite(Number(st.xiuluo.rounds))) st.xiuluo.rounds = 0;
    if (!st.jinyuan || typeof st.jinyuan !== 'object') st.jinyuan = { state: 'intact', ruins: false, chimeng: false, miaofa: false };
    if (!st.jinyuan.state) st.jinyuan.state = 'intact';
    if (!st.taisui || typeof st.taisui !== 'object') st.taisui = { jintongDaluo: false, vaultOpened: false };
    // v125：真仙初期（L2027–L2779）六章引導主線狀態（附加於 story 之下，不影響 v120 三大高潮事件）。
    if (!st.early || typeof st.early !== 'object' || Array.isArray(st.early)) st.early = defaultEarly();
    if (!st.early.events || typeof st.early.events !== 'object' || Array.isArray(st.early.events)) st.early.events = {};
    if (!st.early.steps || typeof st.early.steps !== 'object' || Array.isArray(st.early.steps)) st.early.steps = {};
    if (!st.early.kills || typeof st.early.kills !== 'object' || Array.isArray(st.early.kills)) st.early.kills = {};
    if (!st.early.asks || typeof st.early.asks !== 'object' || Array.isArray(st.early.asks)) st.early.asks = {};
    return st;
  },

  // ── v125：仙界前期引導主線（L2027–L2779）─────────────────────────────
  earlyState(p) {
    const st = this.ensure(p);
    return st?.early || defaultEarly();
  },

  _earlyStepKey(ch, index) {
    return `${ch.id}:${index + 1}`;
  },

  earlyStepDone(p, ch, index) {
    const st = this.ensure(p);
    return !!st?.early?.steps?.[this._earlyStepKey(ch, index)];
  },

  earlyChapterDone(p, ch) {
    const st = this.ensure(p);
    return !!(st?.early?.events?.[ch.id]);
  },

  earlyStepReady(p, ch, step) {
    const st = this.ensure(p);
    if (!st) return { ok: false, why: '仙界狀態尚未開啟' };
    const L = this.levelOf(p);
    const lv = Number(step.minLevel || ch.minLevel) || 0;
    if (L < lv) return { ok: false, why: `等級需達 L${lv}（目前 L${L}）` };
    const room = p.room?.()?.id || '';
    if (room !== step.room) return { ok: false, why: `須至「${this.world.room(step.room)?.name || step.room}」（${step.room}）` };
    for (const a of step.asks || []) {
      if (!st.early.asks[a.key]) return { ok: false, why: `尚未完成詢問：${a.label || a.npc}` };
    }
    for (const k of step.kills || []) {
      if (!(Number(st.early.kills[k]) > 0)) return { ok: false, why: `尚未擊殺 ${this._killName(k)}` };
    }
    return { ok: true };
  },

  // 唯讀進度快照（供 quest／ui／nav／story 指令共用）：
  // { key, name, levels, total, done, chapters:[{...ch, done, steps:[{...step, index, done}], currentStepIndex}], current, nextStep, nextHint }
  earlyMainlineProgress(p) {
    const st = this.ensure(p);
    const early = st?.early || defaultEarly();
    const chapters = XIANJIE_EARLY_MAINLINE.map((ch) => {
      const done = !!early.events?.[ch.id];
      const steps = ch.steps.map((s, i) => ({ ...s, index: i + 1, done: !!early.steps?.[this._earlyStepKey(ch, i)] }));
      const currentStepIndex = done ? steps.length : steps.findIndex((s) => !s.done);
      return { ...ch, done, steps, currentStepIndex };
    });
    const doneCount = chapters.filter((c) => c.done).length;
    const current = chapters.find((c) => !c.done) || null;
    const nextStep = current ? (current.steps[current.currentStepIndex] || null) : null;
    return {
      key: XIANJIE_EARLY_GROUP.key, name: XIANJIE_EARLY_GROUP.name, levels: XIANJIE_EARLY_GROUP.levels,
      total: XIANJIE_EARLY_TOTAL, done: doneCount, complete: doneCount >= XIANJIE_EARLY_TOTAL,
      chapters, current, nextStep,
      nextHint: nextStep ? nextStep.hint : (current ? current.hint : '前期六章已全部完成，可續行 L2780+ 三大劇情高潮。'),
    };
  },

  // 給 quest／ui 的旗標式清單（含 done 與各步 done），等同 earlyMainlineProgress(p).chapters。
  earlyEvents(p) {
    return this.earlyMainlineProgress(p).chapters;
  },

  earlyDoneText(doneList) {
    if (!doneList?.length) return '';
    return doneList.map((x) => `{HIY}【仙界前期引導・前期 ${x.chapter} 完成】${x.name}{NOR}：${x.rewardXianyuan ? `仙元石 +${x.rewardXianyuan}；` : ''}${(x.rewardItems || []).length ? `獲得${x.rewardItems.map((it) => this.world.protos.get(it)?.name || it).join('、')}；` : ''}${x.doneStepCount ? `（本章 ${x.doneStepCount} 步條件達成）` : ''}\n`).join('');
  },

  // 依序結算：每章需逐「步」達成（到房＋等級＋必要擊殺）；擊殺由 onKill 觸發，到達類步驟由 story early check／story event qN 觸發。
  tryEarlyComplete(p, opts = {}) {
    const st = this.ensure(p);
    if (!st) return [];
    const xs = this.xianState(p);
    const done = [];
    for (const ch of XIANJIE_EARLY_MAINLINE) {
      if (st.early.events[ch.id]) continue;
      let completed = true;
      for (let i = 0; i < ch.steps.length; i++) {
        const step = ch.steps[i];
        if (st.early.steps[this._earlyStepKey(ch, i)]) continue;
        const r = this.earlyStepReady(p, ch, step);
        if (!r.ok) { completed = false; break; }
        st.early.steps[this._earlyStepKey(ch, i)] = true;
      }
      if (!completed) break; // 依序推進：前一章未完成不結算後章
      st.early.events[ch.id] = true;
      if (ch.rewardXianyuan && xs) xs.xianyuanShi = (Number(xs.xianyuanShi) || 0) + ch.rewardXianyuan;
      this.world.d.lingjie?.creditSilk?.(p);
      const got = [];
      for (const it of ch.rewardItems || []) {
        try {
          this.world.d.fanren?.grantItem?.(p, it, 1);
          got.push(this.world.protos.get(it)?.name || it);
        } catch (err) { swallow('xianstory.tryEarlyComplete', err); /* 選配 */ }
      }
      const rec = { ...ch, doneStepCount: ch.steps.length, got };
      done.push(rec);
      if (!opts.silent) {
        try { p.tell(this.earlyDoneText([rec])); } catch (err) { swallow('xianstory.tryEarlyComplete', err); /* 選配 */ }
      }
    }
    return done;
  },

  earlyText(p) {
    const pr = this.earlyMainlineProgress(p);
    const mark = (b) => (b ? '✔' : '○');
    const lines = [
      `══════ 仙界前期引導主線（${XIANJIE_EARLY_GROUP.levels}，${pr.done}/${pr.total} 章）══════`,
      `  ${XIANJIE_EARLY_GROUP.desc}`,
      `  當前：${pr.current ? `前期 ${pr.current.chapter}・${pr.current.label}（${pr.current.levels}）` : '六章全部完成'}${pr.nextStep ? `｜下一步：${pr.nextStep.desc}` : ''}`,
      `  指引：${pr.nextHint}`,
    ];
    for (const ch of pr.chapters) {
      lines.push(`  ${mark(ch.done)} 前期 ${ch.chapter}・${ch.label}【${ch.levels}】｜${this.world.room(ch.room)?.name || ch.room}（${ch.room}）`);
      for (const s of ch.steps) {
        lines.push(`      ${mark(s.done)} 步驟 ${s.index}：${s.desc}（${earlyStepConditionText(s, ch)}）`);
      }
    }
    lines.push('  指令：lingjie xianjie story early｜story early check（於所在房結算到達／擊殺步驟）｜story event q1–q6。');
    return lines.join('\n') + '\n';
  },

  flag(p, id) {
    return !!this.ensure(p)?.events?.[id];
  },

  jinyuanState(p) {
    return this.ensure(p)?.jinyuan?.state || 'intact';
  },

  groupCount(p, group) {
    const st = this.ensure(p);
    if (!st) return 0;
    return STORY_EVENTS.filter((e) => e.group === group && st.events[e.id]).length;
  },

  _petReady(p, key) {
    const pet = p?.pets?.[`pet_${key}`];
    if (!pet) return { ok: false, why: `尚未收服${key === 'shijin' ? '噬金蟲王（金童）' : key}` };
    if (pet.stage !== 'xianjie') return { ok: false, why: `須先將噬金蟲王化形為金童（pet evolve shijin）` };
    return { ok: true };
  },

  _survivalOk(p) {
    const st = this.ensure(p);
    return !!st?.xiuluo?.survived || Number(st?.xiuluo?.rounds) >= 5;
  },

  eventReady(p, ev) {
    const st = this.ensure(p);
    if (!st) return { ok: false, why: '仙界狀態尚未開啟' };
    const L = this.levelOf(p);
    if (L < ev.minLevel) return { ok: false, why: `等級需達 L${ev.minLevel}（目前 L${L}）` };
    for (const req of ev.requires || []) if (!st.events[req]) return { ok: false, why: `須先完成前置事件 ${STORY_EVENT_BY_ID[req]?.name || req}` };
    const room = p.room?.()?.id || '';
    if (room !== ev.room) return { ok: false, why: `須至「${this.world.room(ev.room)?.name || ev.room}」（${ev.room}）` };
    for (const a of ev.asks || []) if (!st.asks[a.key]) return { ok: false, why: `尚未完成詢問：${a.label || a.npc}` };
    for (const k of ev.kills || []) if (!(Number(st.kills[k]) > 0)) return { ok: false, why: `尚未擊殺目標 ${this._killName(k)}` };
    if (ev.survival && !this._survivalOk(p)) return { ok: false, why: `須先撐過 5 回合絕境壓迫（lingjie xianjie story survive；目前 ${Number(st.xiuluo.rounds) || 0}/5）` };
    if (ev.pet) {
      const pr = this._petReady(p, ev.pet);
      if (!pr.ok) return pr;
    }
    return { ok: true };
  },

  // v124：條件文字（任務日誌／網頁任務面板共用），與 eventReady 的判定條件一致。
  eventConditionText(ev) {
    if (!ev) return '';
    const parts = [];
    if (ev.minLevel) parts.push(`等級 L${ev.minLevel}+`);
    for (const rid of ev.requires || []) {
      const req = STORY_EVENT_BY_ID[rid];
      parts.push(`先完成 ${rid}${req?.name ? `（${req.name}）` : ''}`);
    }
    for (const a of ev.asks || []) parts.push(`詢問 ${a.label || a.npc}`);
    for (const k of ev.kills || []) parts.push(`擊殺 ${this._killName(k)}`);
    if (ev.survival) parts.push('撐過 5 回合絕境生存（lingjie xianjie story survive）');
    if (ev.pet) parts.push('需金童（噬金蟲王化形：pet evolve shijin）');
    return parts.join('、') || '完成指定劇情條件';
  },

  // v124：回傳 f.xianjie.story 的原始狀態（沒有則回預設空狀態，方便任務面板顯示 0 進度）。
  progress(p) {
    const st = this.ensure(p);
    if (st) return st;
    return defaultStory();
  },

  // v124：三大劇情群組進度 { xiuluo: { done, total, events:[{id,done,...}] }, ... }。
  groupProgress(p) {
    const st = this.progress(p);
    const out = {};
    for (const key of Object.keys(STORY_GROUPS)) {
      const events = STORY_EVENTS.filter((e) => e.group === key);
      const done = events.filter((e) => !!st?.events?.[e.id]).length;
      out[key] = {
        key, group: STORY_GROUPS[key], total: events.length, done,
        events: events.map((e) => ({ ...e, done: !!st?.events?.[e.id] })),
      };
    }
    return out;
  },

  _killName(key) {
    // v124：NPC 可能已併入新板塊（黑風海域／冥寒仙府），以全仙界 proto 後綴查找而非固定 zone 清單。
    for (const [id, pr] of this.world.protos || []) {
      if (id.endsWith(`/${key}`) && pr?.name) return pr.name;
    }
    return key;
  },

  setJinyuanState(p, state = 'ruins') {
    const st = this.ensure(p);
    if (!st) return null;
    st.jinyuan.state = state === 'intact' ? 'intact' : 'ruins';
    if (st.jinyuan.state === 'ruins') {
      st.jinyuan.ruins = true;
      this.applyRuins();
    }
    return st.jinyuan.state;
  },

  applyRuins() {
    if (this._ruinsApplied) return 0;
    let n = 0;
    for (const [id, name, desc] of RUINS_ROOMS) {
      const room = this.world?.room?.(id);
      if (!room) continue;
      room.name = name;
      room.desc = desc;
      n++;
    }
    if (n) this._ruinsApplied = true;
    return n;
  },

  tryComplete(p, opts = {}) {
    const st = this.ensure(p);
    if (!st) return [];
    const xs = this.xianState(p);
    const done = [];
    // v125：擊殺／到達同時嘗試推進前期六章（與三大高潮事件互不干擾）。
    this.tryEarlyComplete(p, opts);
    for (const ev of STORY_EVENTS) {
      if (st.events[ev.id]) continue;
      const r = this.eventReady(p, ev);
      if (!r.ok) continue;
      st.events[ev.id] = true;
      if (ev.rewardXianyuan) xs.xianyuanShi = (Number(xs.xianyuanShi) || 0) + ev.rewardXianyuan;
      const got = [];
      for (const it of ev.rewardItems || []) {
        try {
          this.world.d.fanren?.grantItem?.(p, it, 1);
          got.push(this.world.protos.get(it)?.name || it);
        } catch (err) { swallow('xianstory.tryComplete', err); /* 選配 */ }
      }
      if (ev.group === 'jinyuan') {
        if (ev.partner === 'chimeng' || ev.id === 'j3' || ev.id === 'j4') st.jinyuan.chimeng = true;
        if (ev.partner === 'miaofa-xianzun' || ev.id === 'j5') st.jinyuan.miaofa = true;
      }
      if (ev.jinyuanState === 'ruins') this.setJinyuanState(p, 'ruins');
      if (ev.id === 'x3') st.xiuluo.survived = true;
      if (ev.id === 'x4') {
        st.xiuluo.teleported = true;
        if (ev.teleport) {
          try {
            const dest = this.world.room(ev.teleport);
            if (dest) this.world.d.move?.teleport?.(p, dest);
          } catch (err) { swallow('xianstory.tryComplete', err); /* 選配 */ }
        }
      }
      if (ev.id === 't3') {
        st.taisui.jintongDaluo = true;
        try { this.world.d.pet?.grantDaluoShijin?.(p); } catch (err) { swallow('xianstory.tryComplete', err); /* 選配 */ }
      }
      if (ev.id === 't4') st.taisui.vaultOpened = true;
      done.push(ev);
      if (!opts.silent) {
        try {
          p.tell(`{HIY}【仙界劇情・${storyEventLabel(ev)} 完成】${ev.name}{NOR}：${got.length ? `獲得${got.join('、')}；` : ''}${ev.rewardXianyuan ? `仙元石 +${ev.rewardXianyuan}；` : ''}${ev.partner ? `解鎖雙修女角 ${ev.partner}；` : ''}${ev.jinyuanState === 'ruins' ? '金源仙宮場景切換為廢墟（jinyuan_ruins）；' : ''}${ev.id === 'x4' ? '魔主撕裂空間裂隙，傳送至魔域聖域；' : ''}${ev.id === 't3' ? '金童吞噬曲鱗本源，晉階大羅級噬金仙！' : ''}\n`);
        } catch (err) { swallow('xianstory.tryComplete', err); /* 選配 */ }
      }
    }
    return done;
  },

  onEnter(p, room) {
    if (!p?.isPlayer || !room?.id?.startsWith?.('w-xianjie-')) return [];
    const st = this.ensure(p);
    if (!st) return [];
    const done = this.tryEarlyComplete(p);
    if (done.length) {
      try { this.world.d.quest?.xianjieEarlyEnsure?.(p); } catch (err) { swallow('xianstory.onEnter', err); /* 選配 */ }
    }
    return done;
  },

  onKill(p, victim) {
    if (!p?.isPlayer || !victim) return;
    if (!p.fanren?.xianjie) return;
    const st = this.ensure(p);
    if (!st) return;
    const key = String(victim.protoId || victim.id || '').split('/').pop();
    if (!key) return;
    st.kills[key] = (Number(st.kills[key]) || 0) + 1;
    // v125：前期引導主線擊殺追蹤（與 v120 三大高潮 kills 分開）。
    if (st.early?.kills) st.early.kills[key] = (Number(st.early.kills[key]) || 0) + 1;
    if (key === 'qulin') {
      try { this.world.d.pet?.grantDaluoShijin?.(p); } catch (err) { swallow('xianstory.onKill', err); /* 選配 */ }
    }
    this.tryComplete(p);
  },

  onAsk(p, npc, topic) {
    if (!p?.isPlayer || !npc || !topic) return false;
    if (!p.fanren?.xianjie) return false;
    const st = this.ensure(p);
    if (!st) return false;
    const key = String(npc.protoId || npc.id || '').split('/').pop();
    if (!key) return false;
    let matched = false;
    for (const ch of XIANJIE_EARLY_MAINLINE) {
      for (const step of ch.steps || []) {
        for (const a of step.asks || []) {
          if (a.npc !== key || !matchAskTopic(topic, a.topic)) continue;
          if (!st.early.asks[a.key]) {
            st.early.asks[a.key] = true;
            p.tell?.(`{HIC}【仙界前期引導・前期 ${ch.chapter}】已詢問：${a.label}{NOR}\n`);
          }
          if (a.reply) p.tell?.(`${a.reply}\n`);
          matched = true;
        }
      }
    }
    for (const ev of STORY_EVENTS) {
      for (const a of ev.asks || []) {
        if (a.npc !== key || !matchAskTopic(topic, a.topic)) continue;
        if (!st.asks[a.key]) {
          st.asks[a.key] = true;
          p.tell?.(`{HIC}【仙界劇情・${storyEventLabel(ev)}】已詢問：${a.label}{NOR}\n`);
        }
        if (a.reply) p.tell?.(`${a.reply}\n`);
        matched = true;
      }
    }
    if (matched) {
      this.tryComplete(p);
      try { this.world.d.quest?.xianjieEarlyEnsure?.(p); } catch (err) { swallow('xianstory.onAsk', err); }
    }
    return matched;
  },

  _defenseText(p) {
    const xs = this.xianState(p);
    const list = [];
    try { if (p.fanren?.lingjie?.abyss?.yuangang) list.push('元罡罩'); } catch (err) { swallow('xianstory._defenseText', err); /* 選配 */ }
    try {
      const lj = this.world.d.lingjie;
      if (Number(p.skills?.['shijian-jingzhi-lingyu']) > 0 || Number(xs?.laws?.shijian) > 0) list.push('時間靈域');
    } catch (err) { swallow('xianstory._defenseText', err); /* 選配 */ }
    try { if (p.pets?.pet_jingyan?.stage === 'xianjie') list.push('精炎童子'); } catch (err) { swallow('xianstory._defenseText', err); /* 選配 */ }
    try { if (Number(p.skills?.['yuanci-shenguang']) > 0 || p.fanren?.lingjie?.yuanci) list.push('元磁神光'); } catch (err) { swallow('xianstory._defenseText', err); /* 選配 */ }
    return list;
  },

  survive(p, count = 1) {
    const st = this.ensure(p);
    if (!st) return '仙界狀態尚未開啟。\n';
    const room = p.room?.()?.id || '';
    const altar = 'w-xianjie-huijie/xiuluo-space-rift-altar';
    if (room !== altar) return `須於「${this.world.room(altar)?.name || altar}」面對雙道祖絕境追殺（目前不在裂隙台）。\n`;
    if (this.levelOf(p) < 3550) return `【境界不足】修羅城雙道祖（馮清水・陰丞全）追殺需 L3550+（目前 L${this.levelOf(p)}）。\n`;
    if (!st.events.x2) return '尚未破除花鏡幻樓與血滴侯（Event x2）；須先奪得修羅空間密鑰方可登上空間裂隙台。\n';
    if (st.xiuluo.survived || st.events.x3) return '你已撐過雙道祖五回合絕境壓迫；魔主已撕裂虛空，傳送魔域聖域。\n';
    const steps = Math.max(1, Math.min(5 - (Number(st.xiuluo.rounds) || 0), Math.round(Number(count) || 1)));
    const lines = [];
    const fmt = this._defenseText(p);
    for (let i = 0; i < steps; i++) {
      st.xiuluo.rounds = Math.min(5, (Number(st.xiuluo.rounds) || 0) + 1);
      const r = st.xiuluo.rounds;
      lines.push(`{HIM}【修羅城・絕境生存】第 ${r}/5 回合：{NOR}馮清水水之法則如潮壓落、陰丞全陰煞封空！${fmt.length ? `你催動${fmt.join('、')}協防，` : '你咬牙硬撐，'}氣血翻湧卻未倒下。`);
    }
    if ((Number(st.xiuluo.rounds) || 0) >= 5 && !st.xiuluo.survived) {
      st.xiuluo.survived = true;
      lines.push('{HIY}第 5 回合生死一線——魔主魔皇虛影跨界降臨，硬撼雙道祖一擊，強行撕裂空間裂隙！{NOR}');
      this.tryComplete(p);
    }
    return lines.join('\n') + '\n';
  },

  petCounterMultiplier(a, t, cat) {
    try { return this.world.d.pet?.counterMultiplier?.(a, t, cat) || 1; } catch (err) { swallow('xianstory.petCounterMultiplier', err); return 1; }
  },

  text(p) {
    const st = this.ensure(p);
    const xs = this.xianState(p);
    if (!st) return '仙界狀態尚未開啟。\n';
    const mark = (b) => (b ? '✔' : '○');
    const lines = [
      '══════ 仙界篇三大劇情高潮（v120：修羅城／金源仙宮滅門／太歲仙府）══════',
      `  修羅城（${STORY_GROUPS.xiuluo.levels}）：事件 ${this.groupCount(p, 'xiuluo')}/4｜絕境生存 ${Number(st.xiuluo.rounds) || 0}/5 回合｜魔主傳送魔域 ${mark(st.xiuluo.teleported)}｜仙元石 ${xs?.xianyuanShi || 0}`,
      `  金源仙宮（${STORY_GROUPS.jinyuan.levels}）：事件 ${this.groupCount(p, 'jinyuan')}/5｜場景狀態 ${st.jinyuan.state === 'ruins' ? '金源仙宮廢墟（jinyuan_ruins）' : '金源仙宮完好（jinyuan_intact）'}｜赤夢雙修 ${mark(st.jinyuan.chimeng)}｜妙法仙尊雙修 ${mark(st.jinyuan.miaofa)}`,
      `  太歲仙府（${STORY_GROUPS.taisui.levels}）：事件 ${this.groupCount(p, 'taisui')}/4｜金童大羅級噬金仙 ${mark(st.taisui.jintongDaluo)}｜太歲寶庫 ${mark(st.taisui.vaultOpened)}｜鬼木火克 1.5x（精炎童子／噬靈天火）`,
    ];
    const ep = this.earlyMainlineProgress(p);
    lines.push(`  仙界前期引導（${XIANJIE_EARLY_GROUP.levels}）：${ep.done}/${ep.total} 章｜${ep.current ? `當前 前期 ${ep.current.chapter}・${ep.current.label}｜下一步 ${ep.nextHint}` : '六章全部完成，可續行 L2780+ 三大劇情高潮'}`);
    for (const ch of ep.chapters) {
      lines.push(`  ${ch.done ? '✔' : '○'} ${earlyChapterLabel(ch)}【${ch.name}】${ch.levels}｜${this.world.room(ch.room)?.name || ch.room}（${ch.room}）`);
    }
    for (const ev of STORY_EVENTS) {
      const done = !!st.events[ev.id];
      lines.push(`  ${done ? '✔' : '○'} ${storyEventLabel(ev)}【${ev.name}】${ev.levels}｜${this.world.room(ev.room)?.name || ev.room}（${ev.room}）`);
      lines.push(`      ${ev.desc}`);
      lines.push(`      條件：${this.eventConditionText(ev)}`);
    }
    lines.push('  指令：lingjie xianjie story｜story early（前期六章進度）｜story early check（於所在房結算到達／擊殺步驟）｜story event <q1-q6|x1-x4|j1-j5|t1-t4>（條件達成後結算）｜story survive [回合數]（修羅城絕境生存戰）｜story jinyuan。');
    return lines.join('\n') + '\n';
  },

  eventCommand(p, raw) {
    const st = this.ensure(p);
    if (!st) return '仙界狀態尚未開啟。\n';
    let tok = String(raw || '').trim().toLowerCase();
    if (!tok) return this.text(p);
    const parts = tok.split(/\s+/);
    // v125：前期引導主線 q1–q6（支援 story event q1／story event 前期 1）
    let earlyCh = XIANJIE_EARLY_BY_ID[parts[0]] || null;
    if (!earlyCh && /^(early|前期|引導|引导|q)$/.test(parts[0]) && /^[0-9]+$/.test(parts[1] || '')) earlyCh = XIANJIE_EARLY_BY_CHAPTER[Number(parts[1])] || null;
    if (!earlyCh && /^q[1-6]$/.test(tok)) earlyCh = XIANJIE_EARLY_BY_CHAPTER[Number(tok[1])] || null;
    if (earlyCh) {
      if (st.early.events[earlyCh.id]) return `${earlyChapterLabel(earlyCh)}【${earlyCh.name}】已完成。\n`;
      const done = this.tryEarlyComplete(p, { silent: true });
      const rec = done.find((x) => x.id === earlyCh.id);
      if (rec) return this.earlyDoneText([rec]);
      const pr = this.earlyMainlineProgress(p);
      if (pr.current && pr.current.id === earlyCh.id) {
        const step = pr.current.steps[pr.current.currentStepIndex];
        const r = step ? this.earlyStepReady(p, earlyCh, step) : { ok: false, why: '章節步驟未完整' };
        if (!r.ok) return `【${earlyChapterLabel(earlyCh)} 未達成】${r.why}。\n`;
        return `【${earlyChapterLabel(earlyCh)} 條件未齊】請完成步驟 ${step.index}：${step.hint}\n`;
      }
      return `【${earlyChapterLabel(earlyCh)} 未達成】須先依序完成前面的前期章節（目前 ${pr.done}/${pr.total} 章）。\n`;
    }
    if (parts.length >= 2 && /^[0-9]+$/.test(parts[1])) {
      const g = ({ xiuluo: 'x', 修羅城: 'x', xiuoluo: 'x', jinyuan: 'j', 金源: 'j', 金源仙宮: 'j', taisui: 't', 太歲府: 't', 太歲仙府: 't' })[parts[0]] || parts[0][0];
      tok = `${g}${parts[1]}`;
    }
    const ev = STORY_EVENT_BY_ID[tok] || STORY_EVENTS.find((e) => e.name === raw);
    if (!ev) return `沒有仙界劇情事件「${raw}」；可用 q1–q6（前期引導）、x1–x4（修羅城）、j1–j5（金源仙宮）、t1–t4（太歲仙府）。\n`;
    if (st.events[ev.id]) return `${storyEventLabel(ev)}【${ev.name}】已完成。\n`;
    const r = this.eventReady(p, ev);
    if (!r.ok) return `【${storyEventLabel(ev)} 未達成】${r.why}。\n`;
    const done = this.tryComplete(p, { silent: true });
    if (!done.some((x) => x.id === ev.id)) return `${storyEventLabel(ev)} 條件未齊。\n`;
    return `{HIY}【仙界劇情・${storyEventLabel(ev)} 完成】${ev.name}{NOR}：${ev.rewardXianyuan ? `仙元石 +${ev.rewardXianyuan}；` : ''}${(ev.rewardItems || []).map((it) => this.world.protos.get(it)?.name || it).join('、') || ''}\n`;
  },

  command(p, arg = '') {
    const raw = String(arg || '').trim();
    const parts = raw ? raw.split(/\s+/) : [];
    const head = (parts[0] || '').toLowerCase();
    const rest = raw.slice(parts[0]?.length || 0).trim();
    if (!raw || /^(status|狀態|状态|show|進度|进度)$/.test(head)) return this.text(p);
    if (/^(event|事件|劇情|剧情|complete)$/.test(head)) return this.eventCommand(p, rest);
    if (/^(survive|生存|絕境|绝境)$/.test(head)) return this.survive(p, Number(rest) || 1);
    if (/^(early|前期|引導|引导|mainline|開局引導|开局引导)$/.test(head)) {
      const st = this.ensure(p);
      if (!st) return '仙界狀態尚未開啟。\n';
      const done = this.tryEarlyComplete(p, { silent: true });
      return `${this.earlyDoneText(done)}${this.earlyText(p)}`;
    }
    if (/^(jinyuan|金源|金源仙宮|金源仙宫)$/.test(head)) {
      const st = this.ensure(p);
      if (!st) return '仙界狀態尚未開啟。\n';
      return `金源仙宮場景狀態：${st.jinyuan.state === 'ruins' ? '金源仙宮廢墟（jinyuan_ruins）' : '金源仙宮完好（jinyuan_intact）'}｜赤夢 ${st.jinyuan.chimeng ? '已解鎖雙修' : '未解鎖'}｜妙法仙尊 ${st.jinyuan.miaofa ? '已解鎖雙修' : '未解鎖'}\n`;
    }
    if (/^(all|全部)$/.test(head)) return this.text(p);
    return this.text(p);
  },
};
