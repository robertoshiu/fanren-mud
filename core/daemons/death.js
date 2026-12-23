// 死亡（鬼門關 → 虛數迴廊）：不扣任何東西，反而給一份補償；PK 通緝、再戰限制、復活。

// ── v124 三界死亡復活：fanren 世界沒有 ghost 區，改依死亡位面送往同區／位面安全地帶 ──
const PLANE_LABELS = { renjie: '人界', lingjie: '靈界', xianjie: '仙界' };
function planeOfId(id) {
  const s = String(id || '');
  if (s.startsWith('w-renjie-')) return 'renjie';
  if (s.startsWith('w-lingjie-')) return 'lingjie';
  if (s.startsWith('w-xianjie-')) return 'xianjie';
  return null;
}
function planeOfPlayer(p) {
  const fromRoom = planeOfId(p?.lastDeathZone) || planeOfId(p?.lastDeathRoom)
    || planeOfId(p?.savedLocation) || planeOfId(p?.recall) || planeOfId(p?.startRoom);
  if (fromRoom) return fromRoom;
  const origin = String(p?.origin || '');
  if (origin === 'fanren-renjie') return 'renjie';
  if (origin === 'fanren-xianjie') return 'xianjie';
  if (['fanren-import', 'fanren-ascended', 'fanren-mortal'].includes(origin)) return 'lingjie';
  const key = p?.fanren?.lingjie?.origin;
  if (key === 'renjie') return 'renjie';
  if (key === 'xian') return 'xianjie';
  if (key) return 'lingjie';
  const lv = Number(p?.level) || 0;
  if (lv >= 2027 || p?.fanren?.xianjie?.plane === 'xianjie') return 'xianjie';
  if (lv >= 987) return 'lingjie';
  return null;
}
function fallbackRoomId(p, plane) {
  if (plane === 'renjie') return 'w-renjie-jingzhou/qixuan-outer-court';
  if (plane === 'xianjie') return 'w-xianjie-linghuan/luopo-valley';
  if (p?.fanren?.lingjie?.origin === 'local' || p?.origin === 'fanren-mortal') return 'w-lingjie-mortal/border-town';
  return 'w-lingjie-tianyuan/feisheng-platform';
}

export default {
  init(world) {
    this.world = world;
  },

  playerDie(p, killer) {
    const w = this.world;
    const room = p.room();
    // 記下死亡房與區域：復生時優先在「同區安全地帶」重生，不再一律送回飛昇台。
    p.lastDeathRoom = room?.id || null;
    p.lastDeathZone = room?.zone || null;
    p.deaths++;
    p.unconscious = 0;
    p.busy = 0;
    if (p.mech) w.d.mecha.destroyMech(p, true);
    let lost = w.pureLingjie ? this.woundSoul(p) : this.compensate(p);
    // 再戰限制：敗給哪個對手，一段時間內不能再挑戰他，他也不會主動找你
    const C = w.d.combat;
    // 任務／事件對手（劇情、師門、懸賞、試煉、押鏢等）不吃再戰鎖定與「不可挑戰」，打輸不必等冷卻才能重來。
    const foe = killer && !killer.isPlayer && !killer.isFatima && killer.protoId && !C.isQuestOrEventTarget?.(p, killer) ? killer : null;
    if (foe) {
      p.rematch ||= {};
      p.rematch[foe.protoId] = w.pulses + C.REMATCH_ROUNDS * 8;
      p.lostTo ||= {};
      p.lostTo[foe.protoId] = 1;
      lost += `\n{HIY}${C.REMATCH_ROUNDS} 回合內你不能再挑戰${foe.name}，${foe.pro}也不會主動找你。{NOR}`;
      if (C.tooStrong(p, foe)) lost += `\n{HIR}${foe.name}的等級 ${w.d.leveling?.shownLevel(foe) ?? w.d.skills.power(foe)} 遠高於你的 ${w.d.leveling?.shownLevel(p) ?? w.d.skills.power(p)}，在你變強之前會標示為「不可挑戰」。{NOR}`;
    }
    const kname = killer ? (killer.isFatima ? killer.owner?.name : killer.name) : '不知名的力量';
    w.d.channel?.rumor(`聽說${p.name}被${kname}殺死了。`);
    if (killer?.isPlayer && room && !room.has('war')) {
      killer.wanted += 1000 + Math.floor(p.exp / 100);
      killer.tell('{HIR}你在非戰區殺害了他人，觸犯修行界鐵律！你已被通緝，各地衛兵見到你就會出手。{NOR}\n');
      w.d.channel?.system(`{HIR}【修行界通緝】${killer.name}殺害${p.name}，懸賞 ${killer.wanted} 靈石通緝中！{NOR}`);
    }
    if (killer?.isPlayer && p.wanted > 0) {
      killer.gold += p.wanted;
      killer.tell(`{HIY}你取得了${p.name}的通緝賞金 ${p.wanted} 靈石。{NOR}\n`);
      p.wanted = 0;
    }
    w.d.combat.stopAll(p);
    w.d.fatima?.onOwnerDeath(p);
    p.ghost = true;
    p.hp = 1;
    const ghostRoom = w.room('ghost/entry');
    if (ghostRoom) {
      p.tell(`
{HIB}你的意識被抽離身體，墜入一片由流動數字構成的灰藍色空間。{NOR}
這裡是「虛數迴廊」——上古留在天地底層的資料之海，亡者的意識會在此短暫停留。
${lost}
{HIY}沿著迴廊走到「復生之門」，就能回到人間。{NOR}
`);
      w.d.move.teleport(p, ghostRoom, null, `一道模糊的身影從虛空中浮現，那是${p.name}的魂魄。\n`);
    } else {
      // v124 fanren 世界沒有 ghost 區：神魂由天地靈氣牽引到死亡同區／位面的安全地帶，不再送進不存在的 ghost/entry。
      const safe = this.reviveRoom(p);
      const planeLabel = PLANE_LABELS[planeOfId(safe?.zone) || planeOfPlayer(p)] || null;
      const placeTxt = safe?.name || '安全之地';
      p.tell(`
{HIB}你的意識被抽離身體，${planeLabel ? `${planeLabel}的` : ''}天地靈氣牽引著你的神魂，飄向【${placeTxt}】。{NOR}
${lost}
{HIY}在【${placeTxt}】往任一方向走動（或重新登入）即可還陽。{NOR}
`);
      if (safe && safe !== room) w.d.move.teleport(p, safe, null, `一道微光閃過，${p.name}的魂魄在【${placeTxt}】凝聚成形。\n`);
    }
    w.d.login.save(p);
  },

  // G-10（純靈界）：死亡不給任何好處、也不扣永久成長；神魂受創 3 分鐘，屬性每層 −10%、最多 3 層。L20 以下免除。
  woundSoul(p) {
    const L = Number(this.world.d.leveling?.levelOf?.(p) || p.level || 1);
    if (L < 20) return '{HIG}天地靈氣護住了你的神魂，修為毫髮無傷（L20 以下不受創）。{NOR}';
    const stacks = Math.min(3, (p.soulWoundStacks?.() || 0) + 1);
    p.soulWound = { stacks, until: Date.now() + 3 * 60 * 1000 };
    return `{MAG}神魂受創（${stacks} 層）：屬性 −${stacks * 10}%，持續 3 分鐘。修為與物品沒有任何損失；rest 休息或服安魂丹可解除。{NOR}`;
  },

  // 舊世界沿用的補償：原本要扣的經驗、潛能、技能改成加上去。
  compensate(p) {
    const w = this.world;
    const e = Math.max(1, Math.floor(p.exp * 0.02));
    p.exp += e;
    const potGain = Math.max(0, Math.min(Math.floor(p.pot / 2), w.d.combat.potCap(p) - p.pot));
    p.pot += potGain;
    const cap = w.d.skills.cap(p);
    const raised = [];
    for (const s of Object.keys(p.skills)) {
      if (p.skills[s] > 0 && p.skills[s] < cap && w.rng.chance(0.3)) {
        p.skills[s]++;
        raised.push(w.d.skills.name(s));
      }
    }
    return `{HIG}天地靈氣護住了你的神魂，你從敗戰中有所領悟：得到 ${e} 點經驗${potGain ? `、${potGain} 點潛能` : ''}${raised.length ? `，${raised.join('、')}各進步了一級` : ''}。{NOR}`;
  },

  // 復生點：死亡同區的安全地帶（優先 city／teleport，其次離死亡房最近者）；同區沒有安全點才退回 p.recall。
  reviveRoom(p) {
    const w = this.world;
    const zone = p.lastDeathZone;
    if (zone) {
      const safe = [...w.rooms.values()].filter((r) => r.zone === zone && r.has?.('safe'));
      if (safe.length) {
        const hub = safe.filter((r) => r.has?.('city') || r.has?.('teleport'));
        const pool = hub.length ? hub : safe;
        const from = p.lastDeathRoom ? w.room(p.lastDeathRoom) : null;
        if (from && Number.isFinite(from.x) && Number.isFinite(from.y)) {
          let best = pool[0];
          let bestDist = Infinity;
          for (const r of pool) {
            if (!Number.isFinite(r.x) || !Number.isFinite(r.y)) continue;
            const dist = Math.abs(r.x - from.x) + Math.abs(r.y - from.y);
            if (dist < bestDist) { bestDist = dist; best = r; }
          }
          return best;
        }
        return pool[0];
      }
    }
    // v124：同區沒有安全點時依死亡／角色位面退回對應起點（人界／靈界／仙界），不再一律退回靈界飛昇台。
    const plane = planeOfPlayer(p) || 'lingjie';
    return w.room(p.recall) || w.room(fallbackRoomId(p, plane)) || w.room('village/temple');
  },

  revive(p) {
    const w = this.world;
    const room = this.reviveRoom(p);
    p.ghost = false;
    p.knockedOut = false;
    // 復活時氣血、精神、內力全滿
    p.hp = p.maxHp;
    p.jing = p.maxJing;
    p.neili = Math.max(p.neili, p.maxNeili);
    p.food = Math.max(p.food, Math.floor(p.maxFood / 2));
    p.water = Math.max(p.water, Math.floor(p.maxWater / 2));
    p.tell('{HIW}你穿過復生之門，刺眼的光芒過後，你重新感受到了心跳與呼吸。{NOR}\n\n');
    w.d.move.teleport(p, room, `${p.name}的魂魄化作點點星光消失了。\n`, `一陣柔和的光芒中，${p.name}的身影慢慢凝聚成形。\n`);
    w.d.login.sendVitals(p);
  },
};
