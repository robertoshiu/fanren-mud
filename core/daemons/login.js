// LOGIN_D：新角色初始化、進入遊戲、斷線、重連、離開、存檔、狀態列資料。

import { swallow } from '../optional.js';
import { REALMS, FAMILIES } from '../realms.js';
import { migrateLegacySectTitles } from '../content/sect-titles.js';
import { fanrenStageOf } from '../fanren-realms.js';
import { RENJIE_SKILL_MIGRATION } from '../content/renjie-arts.js';

export function migrateLegacySkills(p, w) {
  if (!p?.skills || typeof p.skills !== 'object') return [];
  const changes = [];
  const skills = w?.content?.skills || {};
  for (const [oldId, rule] of Object.entries(RENJIE_SKILL_MIGRATION)) {
    const lv = Number(p.skills[oldId]) || 0;
    const pts = Number(p.pts?.[oldId]) || 0;
    if (lv <= 0 && pts <= 0 && !(oldId in p.skills)) continue;
    if (rule.to && skills[rule.to]) {
      p.skills[rule.to] = Math.max(Number(p.skills[rule.to]) || 0, lv);
      if (p.pts && pts > 0) p.pts[rule.to] = Math.max(Number(p.pts[rule.to]) || 0, pts);
      if (p.enable && typeof p.enable === 'object') {
        for (const [cat, val] of Object.entries(p.enable)) {
          if (val === oldId) p.enable[cat] = rule.to;
          else if (Array.isArray(val) && val.includes(oldId)) {
            p.enable[cat] = [...new Set(val.map((x) => (x === oldId ? rule.to : x)))];
          }
        }
      }
    }
    if (rule.refund && lv > 0) {
      const potRefund = Math.max(10, lv * 2);
      p.pot = (Number(p.pot) || 0) + potRefund;
    }
    if (rule.flag) {
      p.fanren ||= {};
      p.fanren[rule.flag] = true;
    }
    delete p.skills[oldId];
    if (p.pts) delete p.pts[oldId];
    if (p.enable && typeof p.enable === 'object' && !rule.to) {
      for (const [cat, val] of Object.entries(p.enable)) {
        if (val === oldId) delete p.enable[cat];
        else if (Array.isArray(val)) p.enable[cat] = val.filter((x) => x !== oldId);
      }
    }
    changes.push({ oldId, to: rule.to || null, lv, refund: !!rule.refund, note: rule.note });
  }
  return changes;
}

// ── v124 三界登入：依角色出身／存檔位置掛載對應位面，並以位面決定 fallback 起點與文案 ──
const PLANE_LABELS = { renjie: '人界', lingjie: '靈界', xianjie: '仙界' };
const PLANE_START_ROOMS = {
  renjie: 'w-renjie-jingzhou/qixuan-outer-court',
  lingjie: 'w-lingjie-tianyuan/feisheng-platform',
  xianjie: 'w-xianjie-linghuan/luopo-valley',
};
const LOCAL_LINGJIE_START = 'w-lingjie-mortal/border-town';

function planeOfRoomId(id) {
  const s = String(id || '');
  if (s.startsWith('w-renjie-')) return 'renjie';
  if (s.startsWith('w-lingjie-')) return 'lingjie';
  if (s.startsWith('w-xianjie-')) return 'xianjie';
  return null;
}

function planeOfOrigin(origin) {
  const o = String(origin || '');
  if (o === 'fanren-renjie') return 'renjie';
  if (o === 'fanren-xianjie') return 'xianjie';
  if (['fanren-import', 'fanren-ascended', 'fanren-mortal', 'fanren-lingjie'].includes(o)) return 'lingjie';
  return null;
}

function planeOfLingjieOrigin(key) {
  if (key === 'renjie') return 'renjie';
  if (key === 'xian') return 'xianjie';
  if (key) return 'lingjie';
  return null;
}

// 由存檔位置、出身、靈界篇狀態研判角色所屬位面；判斷不到才回 null（舊星團世界）。
function planeOfPlayer(p) {
  if (!p) return null;
  const fromRoom = planeOfRoomId(p.savedLocation) || planeOfRoomId(p.recall) || planeOfRoomId(p.startRoom);
  if (fromRoom) return fromRoom;
  const originPlane = planeOfOrigin(p.origin);
  if (originPlane) return originPlane;
  const lj = p.fanren?.lingjie;
  if (lj?.active) return planeOfLingjieOrigin(lj.origin) || 'lingjie';
  const lv = Number(p.level) || 0;
  if (lv >= 2027 || p.fanren?.xianjie?.plane === 'xianjie') return 'xianjie';
  if (lv >= 987) return 'lingjie';
  return null;
}

function realmLabelOfRoom(room) {
  return PLANE_LABELS[planeOfRoomId(room?.zone) || planeOfRoomId(room?.id)] || null;
}

function fallbackStartRoom(p, plane) {
  if (!plane) return null;
  if (plane === 'renjie' || plane === 'xianjie') return PLANE_START_ROOMS[plane];
  const ljOrigin = p?.fanren?.lingjie?.origin;
  if (ljOrigin === 'local' || p?.origin === 'fanren-mortal') return LOCAL_LINGJIE_START;
  return PLANE_START_ROOMS.lingjie;
}

export default {
  init(world) {
    this.world = world;
  },

  initNewPlayer(p, origin, opts = {}) {
    const w = this.world;
    // 《凡人修仙傳・靈界篇》續作三種出身：不發放星團舊新手包，由 lingjie daemon 配發靈界資產。
    if (w.d.lingjie?.isSequelOrigin?.(origin)) {
      if (origin === 'fanren-import') {
        p.gold = 1000;
        p.food = p.maxFood;
        p.water = p.maxWater;
        p.hp = p.maxHp;
        p.jing = p.maxJing;
        p.isNew = true;
        p.recall = 'w-lingjie-tianyuan/feisheng-platform';
        return;
      }
      w.d.lingjie.initializePlayer(p, origin, opts);
      p.isNew = true;
      return;
    }
    p.gold = origin === 'noble' ? 600 : 100;
    if (origin === 'commoner') p.skills.force = 5;
    if (origin === 'drifter') p.skills.dodge = 5;
    if ((w.config.admins || []).includes(p.id)) p.wiz = 5;
    for (const id of ['common/cloth', 'common/bread', 'common/bread', 'common/waterskin', 'village/crystal-shard']) {
      if (!w.protos.has(id)) continue;
      const it = w.clone(id);
      it.moveTo(p);
      if (it.armor) {
        it.equipped = it.armor.slot;
        p.equip[it.armor.slot] = it;
      }
    }
    p.food = p.maxFood;
    p.water = p.maxWater;
    p.hp = p.maxHp;
    p.jing = p.maxJing;
    p.isNew = true;
  },

  async enter(p, session, isNew) {
    const w = this.world;
    // v124：依角色出身／存檔位置補掛對應位面（掛載冪等），再解析登入房間；
    // 找不到房間時依角色位面 fallback，不再一律掉回靈界飛昇台。
    const LJ = w.d.lingjie;
    const originPlane = planeOfOrigin(p?.origin);
    const hintPlanes = new Set([p?.savedLocation, p?.recall, p?.startRoom].map(planeOfRoomId).filter(Boolean));
    const lv = Number(p?.level) || 0;
    const xianState = p?.fanren?.xianjie?.plane === 'xianjie';
    const needLingjie = !!p?.fanren?.lingjie?.active || originPlane === 'lingjie' || hintPlanes.has('lingjie')
      || (!originPlane && lv >= 987) || lv >= 2027 || xianState;
    if (needLingjie && !w.lingjieInstalled) {
      LJ?.install?.();
    }
    if ((originPlane === 'renjie' || hintPlanes.has('renjie')) && !w.renjieInstalled) {
      LJ?.installRenjie?.();
    }
    if ((originPlane === 'xianjie' || hintPlanes.has('xianjie') || lv >= 2027 || xianState) && !w.xianjieInstalled) {
      LJ?.installXianjie?.();
    }
    session.attach(p);
    w.addPlayer(p);
    // 定點洞府是動態掛接的房間：先重建，存檔位置在洞府內時才找得到房間。
    w.d.cave?.onLogin?.(p);
    // 舊版「某某薪火傳人」稱號換成新版專屬師門稱號。
    if (migrateLegacySectTitles(p, (f) => FAMILIES[f]?.name)) {
      p.tell?.(`{HIY}【稱號更新】你的舊版師門稱號已換成本門專屬稱號（${p.titles.join('、')}）；輸入 title 可切換佩戴。{NOR}\n`);
    }
    let room = null;
    if (p.ghost) {
      const ghostRoom = w.room('ghost/entry');
      if (ghostRoom) room = ghostRoom;
      else {
        // v124 fanren 世界沒有 ghost 區：登入即依死亡位面安全復活，不再卡在魂魄狀態或掉回靈界飛昇台。
        p.ghost = false;
        p.knockedOut = false;
        room = w.d.death?.reviveRoom?.(p) || null;
      }
    }
    const candidates = isNew
      ? [p.startRoom, w.pureLingjie ? null : w.config.startRoom, p.recall]
      : [p.savedLocation, p.recall, p.startRoom];
    for (const id of candidates) { if (!room && id) room = w.room(id); }
    const plane = planeOfPlayer(p) || planeOfRoomId(room?.zone) || planeOfRoomId(room?.id);
    if (!room && isNew) room = w.room(w.config.startRoom);
    if (!room) room = w.room(fallbackStartRoom(p, plane) || '') || null;
    if (!room) room = w.room(w.config.startRoom);
    p.moveTo(room);
    const hereLabel = realmLabelOfRoom(p.room());
    // 直接在異界裡上線：立刻生成那個區域的模擬玩家
    w.d.sim?.onEnter(p, room);
    p.hp = Math.min(Math.max(1, p.hp), p.maxHp);
    p.jing = Math.min(p.jing, p.maxJing);
    p.neili = Math.min(p.neili, p.maxNeili);
    p.lastLogin = Date.now();
    // v106：敗戰鎖定（lostTo／rematch）不跨登入，舊存檔重登即刻解鎖。
    p.lostTo = {};
    p.rematch = {};
    const mig = migrateLegacySkills(p, w);
    if (mig.length) {
      p.tell(`{HIY}〔功法遷移〕已自動轉換 ${mig.length} 門舊版功法：${mig.map((m) => m.note).join('；')}。{NOR}\n`);
    }
    if (isNew) {
      if (p.origin === 'fanren-import') {
        p.tell('\n{HIC}靈界飛昇台雲海翻湧，空間波動漸息——你自人界飛昇而來。{NOR}\n');
      } else if (String(p.origin).startsWith('fanren-')) {
        if (p.pendingIntro) { p.tell(String(p.pendingIntro)); p.pendingIntro = null; }
        else if (hereLabel) p.tell(`\n{HIG}你踏上${hereLabel}修仙路，${p.name}。{NOR}\n\n`);
      } else {
        p.tell(`
{HIW}……{NOR}
你在一陣刺鼻的焦味中醒來。記憶的最後一幕，是運輸船的警報聲，以及舷窗外那道越來越亮的彗星尾光。
史坦德彗星的碎片擊中了船身，你搭乘的救生艙一路燃燒著墜向德爾塔・貝倫的大地。
你的手心緊緊握著一枚發著微光的晶片碎片——你不記得它是從哪裡來的。

{HIY}（輸入 help newbie 看新手導覽；輸入 quest 看目前的任務。）{NOR}

`);
      }
    } else {
      p.tell(hereLabel
        ? `\n{HIG}歡迎回到${hereLabel}，${p.name}。{NOR}\n\n`
        : (w.pureLingjie ? `\n{HIG}歡迎回到靈界，${p.name}。{NOR}\n\n` : `\n{HIG}歡迎回到究加太陽星團，${p.name}。{NOR}\n\n`));
    }
    room.broadcast(`${p.name}連線進入這個世界。\n`, p);
    w.d.move.look(p);
    w.d.fatima?.onLogin(p);
    w.d.fanren?.syncPuppetEntities?.(p);
    w.d.partner?.syncEntities?.(p);
    w.d.social?.onLogin(p);
    w.d.social?.notifyFriends(p, true);
    const overTier = w.d.items?.returnOverTierGear?.(p) || [];
    if (overTier.length) p.tell(`{YEL}境界不足以駕馭，已收回背包：${overTier.join('、')}。{NOR}\n`);
    if (p.unequipped?.length) {
      p.tell(`{YEL}裝備有了境界需求，你的修為還駕馭不了${p.unequipped.join('、')}，先收進背包了。（help items）{NOR}\n`);
      p.unequipped = null;
    }
    if (p.settings?.screenreader) session.data('mode', { screenreader: true });
    w.d.quest?.onLogin(p, isNew);
    // S-09：登入時就在章節指定房間（含開局落腳處）要直接結算，不必走出去再走回來。
    try { if (w.pureLingjie && p.room?.()) w.d.xianstory?.onEnter?.(p, p.room()); } catch (e) { swallow('login.enter', e); w.log?.(`xianstory onLogin: ${e.message}`); }
    // U-13：開局訊息收尾只給一件要做的事。
    if (isNew && w.pureLingjie && w.d.service?.nextAction) p.tell(`{HIG}▶ 現在就做：{NOR}${w.d.service.nextAction(p)}\n`);
    if (isNew) {
      // 單機版只有自己，不必向自己廣播「新人」。
      if (!w.pureLingjie) {
        w.d.channel?.system(hereLabel
          ? `{HIG}【${hereLabel}】新人 ${p.name}(${p.id}) 踏上${hereLabel}修仙路。{NOR}`
          : `{HIG}【新手】新人 ${p.name}(${p.id}) 墜落在德爾塔・貝倫，大家多多照顧！{NOR}`);
      }
      await this.save(p);
    }
    // v101：舊存檔武功落後於已落地等級時，登入自動補齊基本功／已激發特殊功，不必重載（跳級已減半同步至 leapfrogSyncedLevel 者不重複補滿）。
    if (w.d.leveling?.syncSkillsToPower && p.level != null && Number.isFinite(Number(p.level))) {
      const power = Number(w.d.skills?.power?.(p));
      const syncedTo = Number(p.leapfrogSyncedLevel) || 0;
      if (Number.isFinite(power) && Number(p.level) > power && Number(p.level) > syncedTo) {
        w.d.leveling.syncSkillsToPower(p, p.level);
      }
    }
    // v106：既有存檔登入即套用主等級的氣血／精神成長與丹田基礎上限。
    if (p.level != null && Number.isFinite(Number(p.level))) w.d.leveling?.syncVitalsToLevel?.(p, p.level);
    // v111：舊存檔 p.level 與 p.realm 脫鉤（如 L216 卻是凡人 0 階）登入自動校準，裝備門檻與顯示一致。
    try { if (p.level != null && Number.isFinite(Number(p.level))) w.d.leveling?.calibrateRealm?.(p); } catch (err) { swallow('login.enter', err); /* 選配 */ }
    try { if (p.fanren?.lingjie?.active) w.d.lingjie?.syncSaga?.(p); } catch (err) { swallow('login.enter', err); /* 原著劇情同步為選配 */ }
    this.sendVitals(p);
    this.sendRoom(p);
    this.world.d.ui?.push(p, null, true);
    if (isNew && String(p.origin).startsWith('fanren-') && w.d.guide?.onEnterRoom) {
      try { w.d.guide.onEnterRoom(p, room); } catch (err) { swallow('login.enter', err); /* 提示失敗不影響登入 */ }
    }
  },

  reconnect(p, session) {
    const w = this.world;
    session.attach(p);
    p.tell('\n{HIG}你重新連線，回到了自己的身體裡。{NOR}\n');
    // v106：重連同樣清空敗戰鎖定，不讓「不可挑戰」跨連線殘留。
    p.lostTo = {};
    p.rematch = {};
    const mig = migrateLegacySkills(p, w);
    if (mig.length) {
      p.tell(`{HIY}〔功法遷移〕已自動轉換 ${mig.length} 門舊版功法：${mig.map((m) => m.note).join('；')}。{NOR}\n`);
    }
    p.room()?.broadcast(`${p.name}重新連線回來了。\n`, p);
    if (p.level != null && Number.isFinite(Number(p.level))) {
      try { w.d.leveling?.calibrateRealm?.(p); } catch (err) { swallow('login.reconnect', err); /* 選配 */ }
      try { if (p.fanren?.lingjie?.active) w.d.lingjie?.syncSaga?.(p); } catch (err) { swallow('login.reconnect', err); /* 原著劇情同步為選配 */ }
    }
    w.d.fanren?.syncPuppetEntities?.(p);
    w.d.partner?.syncEntities?.(p);
    w.d.move.look(p);
    this.sendVitals(p);
    this.sendRoom(p);
    this.world.d.ui?.push(p, null, true);
  },

  linkdead(p) {
    const w = this.world;
    p.session = null;
    p.linkdead = true;
    p.room()?.broadcast(`${p.name}斷線了。\n`, p);
    this.save(p);
    w.callOut(() => {
      if (p.linkdead && !p.session && w.players.get(p.id) === p) this.quit(p, true);
    }, 180);
  },

  async quit(p, silent = false) {
    const w = this.world;
    if (p.mech) w.d.mecha?.disembark?.(p, true);
    w.d.combat.stopAll(p);
    await this.save(p);
    w.d.fatima?.onLogout(p);
    w.d.fanren?.despawnPuppetEntities?.(p);
    w.d.partner?.despawnEntities?.(p);
    w.d.team?.leave(p, true);
    w.d.social?.notifyFriends(p, false);
    p.travelling = null;
    for (const f of [...p.followers]) f.leader = null;
    p.followers = [];
    if (p.leader) {
      p.leader.followers = p.leader.followers.filter((x) => x !== p);
      p.leader = null;
    }
    const quitLabel = realmLabelOfRoom(p.room());
    if (!silent) p.tell(quitLabel
      ? `\n歡迎下次再來${quitLabel}。\n`
      : (w.pureLingjie ? '\n歡迎下次再來靈界。\n' : '\n歡迎下次再來究加太陽星團。\n'));
    p.room()?.broadcast(`${p.name}離開了這個世界。\n`, p);
    w.removeLiving(p);
    const s = p.session;
    p.session = null;
    if (s) {
      s.player = null;
      s.close();
    }
  },

  // 回傳是否寫入成功；失敗時畫面常駐警示，恢復寫入後解除。
  async save(p) {
    const w = this.world;
    try {
      await w.storage.savePlayer(p.id, p.toJSON());
      w.state.top[p.id] = {
        name: p.name, exp: p.exp, realm: p.realm, wealth: p.gold + p.bank, fame: p.fame,
        family: p.family, kills: p.kills, tower: p.tower || 0,
      };
      if (p.saveFailed) {
        p.saveFailed = false;
        p.session?.conn?.data?.('save', { ok: true });
      }
      return true;
    } catch (e) {
      w.log('存檔失敗', p.id, e?.stack || e);
      const why = e?.status === 'readonly' ? `存檔失敗：${e.message}。` : `存檔失敗：${e?.message || e}。請立刻匯出存檔保住進度。`;
      p.saveFailed = true;
      p.tell(`{HIR}${why}{NOR}\n`);
      p.session?.conn?.data?.('save', { ok: false, error: why });
      return false;
    }
  },

  sendVitals(p) {
    if (!p.session) return;
    const w = this.world;
    const level = w.d.leveling?.levelOf?.(p) ?? w.d.skills.power(p);
    // 純靈界 HUD：體修境界／法體共鳴％（共享舊世界 p.fanren.body 不存在時為 null，仍保留 legacy vitals）。
    let body = null;
    const fb = p.fanren?.body;
    if (fb && w.d.body?.modifiers) {
      const mod = w.d.body.modifiers(p) || {};
      const sch = w.d.body.school?.(p) || {};
      body = {
        tiLevel: Number(fb.tiLevel) || 1, faLevel: Number(fb.faLevel) || 1,
        stage: mod.stage || w.d.body.stage?.(p)?.name || '',
        school: mod.school || sch.id || 'dual', schoolName: sch.name || '',
        ratio: Number.isFinite(Number(mod.ratio)) ? Number(mod.ratio) : 1,
        resonance: !!mod.resonance, resonanceBonus: Number(mod.resonanceBonus) || 1,
      };
    }
    const activeTitle = p.title || '';
    p.session.data('vitals', {
      name: p.name, title: activeTitle, titles: Array.isArray(p.titles) ? p.titles.slice() : [], hp: p.hp, maxHp: p.maxHp, jing: p.jing, maxJing: p.maxJing,
      neili: p.neili, maxNeili: p.maxNeili, food: p.food, maxFood: p.maxFood, water: p.water, maxWater: p.maxWater,
      exp: p.exp, pot: p.pot, gold: p.gold, realm: fanrenStageOf(level), power: level,
      cultivation: w.pureLingjie ? Math.floor(p.cultivation || 0) : null,
      atCap: w.pureLingjie ? level >= (w.d.leveling?.currentCapFor?.(p, level) || Infinity) : false,
      body,
      feedAll: !!p.settings?.feedAll,
      lingchao: w.pureLingjie ? { active: !!w.d.nature?.lingchaoActive?.(), left: w.state.lingchao?.left || 0, bonus: w.d.nature?.lingchaoBonus?.() || 1 } : null,
      mech: p.mech ? { name: p.mech.name, hp: p.mech.hp, maxHp: p.mech.maxHp } : null,
      fighting: p.isFighting(),
      target: this.targetInfo(p),
      performs: p.isFighting() ? this.world.d.skills.performStatus(p) : [],
    });
  },

  // 目前的戰鬥對象（網頁客戶端畫敵人血條用）
  targetInfo(p) {
    const t = p.targets.find((x) => x.env && x.room() === p.room());
    if (!t) return null;
    const m = t.mech;
    return {
      name: t.name, rank: t.rank || null,
      hp: Math.max(0, m ? m.hp : t.hp), maxHp: m ? m.maxHp : t.maxHp,
      charging: t.charging ? t.charging.name : null,
    };
  },

  sendRoom(p) {
    const room = p.room();
    if (!room || !p.session) return;
    const w = this.world;
    const S = w.d.service;
    const portals = (room.portals || []).map((po) => {
      const to = w.room(po.to);
      const zoneName = w.d.ui?.worldOf?.(to?.zone) || w.zones.get(to?.zone)?.name || '';
      return {
        to: po.to, name: to?.name || po.to, zoneName, label: po.label || '傳送',
        cmd: `portal ${po.to}`, danger: S?.dangerFor?.(p, po.to) || null,
      };
    });
    const companions = [];
    for (const s of (p.fanren?.slots || [])) {
      if (!s) continue;
      const pct = Math.max(0, Math.min(100, Math.round((s.hp / Math.max(1, s.maxHp)) * 100)));
      const isAv = s.kind === 'avatar';
      const dispName = isAv && !String(s.name || '').startsWith('【化身】') ? `【化身】${s.name}` : s.name;
      const ref = isAv ? (s.protoId || s.unit) : s.unit;
      const slotIdx = (p.fanren.slots || []).indexOf(s);
      const npcObj = (p.puppetNpcs || []).find((x) => x.puppetSlot === slotIdx);
      const title = npcObj?.title || (isAv ? (w.protos?.get?.(s.protoId)?.title || '身外化身') : '護道傀儡');
      companions.push({ kind: isAv ? 'avatar' : 'puppet', id: ref, name: dispName, title, label: `〈${p.name}〉的${dispName}`, hp: s.hp, maxHp: s.maxHp, pct, level: s.level || 1, cmd: `look ${ref}` });
    }
    for (const id of (p.partner?.active || [])) {
      const rec = p.partner?.roster?.[id];
      if (!rec) continue;
      const npcObj = (p.partnerNpcs || []).find((x) => x.partnerId === id);
      const title = npcObj?.title || '雙修道侶';
      companions.push({ kind: 'partner', id, name: rec.name, title, label: `〈${p.name}〉的道侶・${rec.name}`, level: rec.level || 1, cmd: `look ${id}` });
    }
    p.session.data('room', {
      id: room.id, num: this.roomNum(room.id), name: room.name, zone: w.zones.get(room.zone)?.name, area: room.zone,
      quick: w.pureLingjie ? S?.quickContext?.(p, room) || null : null,
      block: w.d.ui?.worldOf?.(room.zone) || null,
      safe: !!room.has?.('safe'),
      exits: w.d.cave ? w.d.cave.visibleExits(p, room) : Object.keys(room.exits),
      exitMap: Object.fromEntries((w.d.cave ? w.d.cave.visibleExits(p, room) : Object.keys(room.exits)).map((d) => [d, this.roomNum(room.exits[d] || room.caveExits?.[d])])),
      danger: S?.exitDangers(p, room) || {},
      portals,
      // S-06：飛昇裂隙、接引台、區域古陣等出口（跨位面者 to 為 null）。
      gates: (room.gates || []).map((g) => ({
        to: g.to || null, plane: g.plane || null, label: g.label,
        name: g.plane ? g.label : w.room(g.to)?.name || g.to, cmd: `portal ${g.plane || g.to}`,
      })),
      companions,
      ...(p.session.conn.gfx && w.d.view ? { scene: w.d.view.scene(p) } : {}),
    });
    w.d.view?.pushSky(p);
    this.world.d.ui?.push(p, 'map');
    this.world.d.ui?.push(p, 'shop');
  },

  // GMCP 地圖客戶端（Mudlet 等）需要數字房號：依房間 id 排序給號，重開也不變
  roomNum(id) {
    if (!this._nums) {
      this._nums = new Map([...this.world.rooms.keys()].sort().map((k, i) => [k, i + 1]));
    }
    return this._nums.get(id) || 0;
  },
};
