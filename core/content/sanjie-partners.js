// 名冊上沒有真身的道侶在其所在地補上 NPC；另放上只作師友的原作角色。
// 需在三界房間掛載後、NPC 對話正規化之前呼叫。
import { PARTNER_WOMEN } from '../daemons/partner.js';

// 師友：不在道侶名冊裡。
const FRIEND_NPCS = Object.freeze([
  Object.freeze({
    key: 'han-tian-qiner', room: 'w-renjie-tiannan/luoyun-pill-pavilion', name: '田琴兒', title: '韓立門下二弟子', gender: 'female', level: 210,
    desc: '韓立在人界收下的第二名弟子，管著落雲宗的藥園與丹閣，記起丹方一字不差。',
    ask: Object.freeze({
      '師尊|師父|韓立': '師尊傳下的丹方，弟子一日也不敢荒廢。',
      '煉丹|丹藥|藥園': '靈藥講究年份與火候，急不得。',
    }),
  }),
  Object.freeze({
    key: 'han-zhixian', room: 'w-lingjie-tianyuan/tianyuan-disciples-court', name: '芝仙', title: '木屬靈物', gender: 'none', level: 1420,
    desc: '一株萬年靈芝生出靈智後化成的靈物，性喜藥香，見生人便往藥畦的土裡鑽。',
    ask: Object.freeze({
      '藥園|靈藥|藥畦': '咿呀！（朝藥畦最潤的那一角指了指）',
      default: '咿呀？（眨了眨眼，又縮回土裡去了）',
    }),
  }),
]);

const baseName = (name) => String(name || '').replace(/（.*?）|\(.*?\)/g, '').trim();

function spawnFriendly(w, room, key, { name, title, gender, level, desc, ask = {} }) {
  const id = `${room.zone}/${key}`;
  w.protos.set(id, {
    id, zone: room.zone, kind: 'npc', name, title, ids: [name, key],
    gender, level, flags: ['friendly', 'guide'],
    ...(room.zone.startsWith('w-renjie-') ? { _renjie: true } : room.zone.startsWith('w-xianjie-') ? { _xianjie: true } : { _lingjie: true }),
    skills: { force: level, spells: level, dodge: level, parry: level },
    abilities: [{ name: `${name}・護身靈光`, kind: 'damage', mult: 1.2, chance: 0.08, msg: '$N靈光一轉，反手逼向$n！' }],
    attackMsgs: ['$N指訣一引，一道靈光直取$n的$l！', '$N身形輕轉，袖中勁風掃向$n的$l！'],
    parryMsgs: ['$n從容側身，避開了$N的攻勢。'],
    drops: [{ item: 'common/salve', chance: 0.3 }],
    desc,
    ask: { '來歷|身分|身份|是誰': `${name}：${desc}`, ...ask },
  });
  room.spawns.push({ kind: 'npc', id, npc: key, max: 1 });
  const live = w.clone(id);
  live.home = room.id;
  live.moveTo(room);
}

function roomOrThrow(w, id, who) {
  const room = w.room(id);
  if (!room) throw new Error(`${who}所在房間不存在：${id}`);
  return room;
}

export function applySanjiePartners(w) {
  if (!w?.rooms || w._partnersApplied) return { skipped: true };
  w._partnersApplied = true;

  let added = 0;
  for (const def of PARTNER_WOMEN) {
    const room = roomOrThrow(w, def.room, def.id);
    const name = baseName(def.name);
    const sameName = (r) => (r.spawns || []).some((s) => baseName(w.protos.get(s.id)?.name) === name);
    if (sameName(room)) continue;
    // 同區別的房間已有本尊：就在那裡相見，不另外生一個分身。
    const elsewhere = [...w.rooms.values()].find((r) => r.zone === room.zone && sameName(r));
    if (elsewhere) {
      (w.partnerRooms ||= new Map()).set(def.id, elsewhere.id);
      continue;
    }
    spawnFriendly(w, room, `bond-${def.id}`, { name, title: def.title, gender: def.gender, level: def.level, desc: def.desc });
    added++;
  }
  for (const npc of FRIEND_NPCS) {
    spawnFriendly(w, roomOrThrow(w, npc.room, npc.name), npc.key, npc);
    added++;
  }
  return { added };
}
