// v120 仙界篇三大劇情高潮 daemon：修羅城大戰、金源仙宮滅門、太歲仙府。
// 狀態存於 p.fanren.xianjie.story（xianState 惰性補齊），與 v119 冥寒仙府 event 分開。
// 指令入口：lingjie xianjie story [event <id>|survive <回合>|jinyuan|status]。
import { STORY_EVENTS, STORY_EVENT_BY_ID, STORY_GROUPS, storyEventLabel } from '../content/xianjie-stories.js';

function defaultStory() {
  return {
    events: {}, kills: {},
    xiuluo: { rounds: 0, survived: false, teleported: false },
    jinyuan: { state: 'intact', ruins: false, chimeng: false, miaofa: false },
    taisui: { jintongDaluo: false, vaultOpened: false },
  };
}

const RUINS_ROOMS = Object.freeze([
  ['w-xianjie-jinyuan/pusayan-banquet-hall', '菩薩宴大殿（廢墟）', '金源仙宮滅門後，菩薩宴大殿只剩焦柱殘樑，火海餘燼間仍流轉金系仙劍之氣；廢墟深處偶有遺劍錚鳴。'],
  ['w-xianjie-jinyuan/dongfangbai-hall', '東方白仙尊殿（廢墟）', '東方白燃燒大羅本源斷後，仙尊殿已塌去半邊；殿前金劍碎片散落一地，見證金源仙宮覆滅。'],
  ['w-xianjie-jinyuan/jinyuan-south-gate', '金源仙宮南門（廢墟）', '金源仙宮南門被九元觀大軍攻破，護山金劍大陣早已崩解；門柱焦黑，風中盡是金煞餘燼。'],
  ['w-xianjie-jinyuan/chimeng-secret-hall', '赤夢秘殿（廢墟）', '赤夢曾棲身的秘殿已半毀，殿中仍留分光劍意；她於此誓言復仇，追隨玩家重鑄劍心。'],
]);

export default {
  init(world) {
    this.world = world;
    this._ruinsApplied = false;
  },

  xianState(p) {
    try { return this.world?.d?.lingjie?.xianState?.(p) || null; } catch { return null; }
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
    if (!st.xiuluo || typeof st.xiuluo !== 'object') st.xiuluo = { rounds: 0, survived: false, teleported: false };
    if (!Number.isFinite(Number(st.xiuluo.rounds))) st.xiuluo.rounds = 0;
    if (!st.jinyuan || typeof st.jinyuan !== 'object') st.jinyuan = { state: 'intact', ruins: false, chimeng: false, miaofa: false };
    if (!st.jinyuan.state) st.jinyuan.state = 'intact';
    if (!st.taisui || typeof st.taisui !== 'object') st.taisui = { jintongDaluo: false, vaultOpened: false };
    return st;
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
    for (const k of ev.kills || []) parts.push(`擊殺 ${this._killName(k)}`);
    if (ev.survival) parts.push('撐過 5 回合絕境生存（lingjie xianjie story survive）');
    if (ev.pet) parts.push('需金童（噬金蟲王化形：pet evolve shijin）');
    return parts.length ? parts.join('、') : '抵達指定房間即可';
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
        } catch { /* 選配 */ }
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
          } catch { /* 選配 */ }
        }
      }
      if (ev.id === 't3') {
        st.taisui.jintongDaluo = true;
        try { this.world.d.pet?.grantDaluoShijin?.(p); } catch { /* 選配 */ }
      }
      if (ev.id === 't4') st.taisui.vaultOpened = true;
      done.push(ev);
      if (!opts.silent) {
        try {
          p.tell(`{HIY}【仙界劇情・${storyEventLabel(ev)} 完成】${ev.name}{NOR}：${got.length ? `獲得${got.join('、')}；` : ''}${ev.rewardXianyuan ? `仙元石 +${ev.rewardXianyuan}；` : ''}${ev.partner ? `解鎖雙修女角 ${ev.partner}；` : ''}${ev.jinyuanState === 'ruins' ? '金源仙宮場景切換為廢墟（jinyuan_ruins）；' : ''}${ev.id === 'x4' ? '魔主撕裂空間裂隙，傳送至魔域聖域；' : ''}${ev.id === 't3' ? '金童吞噬曲鱗本源，晉階大羅級噬金仙！' : ''}\n`);
        } catch { /* 選配 */ }
      }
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
    if (key === 'qulin') {
      try { this.world.d.pet?.grantDaluoShijin?.(p); } catch { /* 選配 */ }
    }
    this.tryComplete(p);
  },

  _defenseText(p) {
    const xs = this.xianState(p);
    const list = [];
    try { if (p.fanren?.lingjie?.abyss?.yuangang) list.push('元罡罩'); } catch { /* 選配 */ }
    try {
      const lj = this.world.d.lingjie;
      if (Number(p.skills?.['shijian-jingzhi-lingyu']) > 0 || Number(xs?.laws?.shijian) > 0) list.push('時間靈域');
    } catch { /* 選配 */ }
    try { if (p.pets?.pet_jingyan?.stage === 'xianjie') list.push('精炎童子'); } catch { /* 選配 */ }
    try { if (Number(p.skills?.['yuanci-shenguang']) > 0 || p.fanren?.lingjie?.yuanci) list.push('元磁神光'); } catch { /* 選配 */ }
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
    try { return this.world.d.pet?.counterMultiplier?.(a, t, cat) || 1; } catch { return 1; }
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
    for (const ev of STORY_EVENTS) {
      const done = !!st.events[ev.id];
      lines.push(`  ${done ? '✔' : '○'} ${storyEventLabel(ev)}【${ev.name}】${ev.levels}｜${this.world.room(ev.room)?.name || ev.room}（${ev.room}）`);
      lines.push(`      ${ev.desc}`);
      lines.push(`      條件：${(ev.kills || []).map((k) => `${this._killName(k)}已擊殺`).join('、') || '無擊殺要求'}${ev.requires?.length ? `、前置 ${ev.requires.join('／')}` : ''}${ev.survival ? '、撐過 5 回合絕境生存' : ''}${ev.pet ? '、需金童（已化形噬金蟲王）' : ''}`);
    }
    lines.push('  指令：lingjie xianjie story｜story event <x1-x4|j1-j5|t1-t4>（條件達成後結算）｜story survive [回合數]（修羅城絕境生存戰）｜story jinyuan。');
    return lines.join('\n') + '\n';
  },

  eventCommand(p, raw) {
    const st = this.ensure(p);
    if (!st) return '仙界狀態尚未開啟。\n';
    let tok = String(raw || '').trim().toLowerCase();
    if (!tok) return this.text(p);
    const parts = tok.split(/\s+/);
    if (parts.length >= 2 && /^[0-9]+$/.test(parts[1])) {
      const g = ({ xiuluo: 'x', 修羅城: 'x', xiuoluo: 'x', jinyuan: 'j', 金源: 'j', 金源仙宮: 'j', taisui: 't', 太歲府: 't', 太歲仙府: 't' })[parts[0]] || parts[0][0];
      tok = `${g}${parts[1]}`;
    }
    const ev = STORY_EVENT_BY_ID[tok] || STORY_EVENTS.find((e) => e.name === raw);
    if (!ev) return `沒有仙界劇情事件「${raw}」；可用 x1–x4（修羅城）、j1–j5（金源仙宮）、t1–t4（太歲仙府）。\n`;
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
    if (/^(jinyuan|金源|金源仙宮|金源仙宫)$/.test(head)) {
      const st = this.ensure(p);
      if (!st) return '仙界狀態尚未開啟。\n';
      return `金源仙宮場景狀態：${st.jinyuan.state === 'ruins' ? '金源仙宮廢墟（jinyuan_ruins）' : '金源仙宮完好（jinyuan_intact）'}｜赤夢 ${st.jinyuan.chimeng ? '已解鎖雙修' : '未解鎖'}｜妙法仙尊 ${st.jinyuan.miaofa ? '已解鎖雙修' : '未解鎖'}\n`;
    }
    if (/^(all|全部)$/.test(head)) return this.text(p);
    return this.text(p);
  },
};
