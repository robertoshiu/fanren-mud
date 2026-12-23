// S-01 結侶需「同房相見」：名冊上沒有真身的道侶在其所在地補上 NPC，並上架信物同心結。
// 需在三界房間掛載後、NPC 對話正規化之前呼叫。
import { PARTNER_WOMEN } from '../daemons/partner.js';
import { BOND_TOKEN_ID } from './partner-roster.js';

const TOKEN_KEEPERS = Object.freeze([
  'w-renjie-jingzhou/wanbao-steward',
  'w-lingjie-tianyuan/auction-master',
  'w-xianjie-linghuan/linghuan-herb-steward',
]);

const baseName = (name) => String(name || '').replace(/（.*?）|\(.*?\)/g, '').trim();

export function applySanjiePartners(w, setStock) {
  if (!w?.rooms || w._partnersApplied) return { skipped: true };
  w._partnersApplied = true;

  if (!w.protos.has(BOND_TOKEN_ID)) {
    w.protos.set(BOND_TOKEN_ID, {
      id: BOND_TOKEN_ID, kind: 'item', zone: 'common', name: '同心結', ids: ['同心結', 'tongxin-jie'],
      unit: '枚', type: 'misc', value: 3000, weight: 1, desc: '紅繩與靈絲編成的同心結，結侶時贈與對方的信物。',
    });
  }
  for (const id of TOKEN_KEEPERS) {
    const proto = w.protos.get(id);
    if (!proto?.shop) throw new Error(`信物商人不存在：${id}`);
    if (!proto.shop.sells.includes(BOND_TOKEN_ID)) setStock(w, proto, [...proto.shop.sells, BOND_TOKEN_ID]);
  }

  let added = 0;
  for (const def of PARTNER_WOMEN) {
    const room = w.room(def.room);
    if (!room) throw new Error(`道侶所在房間不存在：${def.id} ${def.room}`);
    const name = baseName(def.name);
    const sameName = (r) => (r.spawns || []).some((s) => baseName(w.protos.get(s.id)?.name) === name);
    if (sameName(room)) continue;
    // 同區別的房間已有本尊：就在那裡相見，不另外生一個分身。
    const elsewhere = [...w.rooms.values()].find((r) => r.zone === room.zone && sameName(r));
    if (elsewhere) {
      (w.partnerRooms ||= new Map()).set(def.id, elsewhere.id);
      continue;
    }
    const id = `${room.zone}/bond-${def.id}`;
    w.protos.set(id, {
      id, zone: room.zone, kind: 'npc', name, title: def.title, ids: [name, `bond-${def.id}`, def.id],
      gender: def.gender, level: def.level, flags: ['friendly', 'guide'],
      ...(room.zone.startsWith('w-renjie-') ? { _renjie: true } : room.zone.startsWith('w-xianjie-') ? { _xianjie: true } : { _lingjie: true }),
      skills: { force: def.level, spells: def.level, dodge: def.level, parry: def.level },
      abilities: [{ name: `${name}・護身靈光`, kind: 'damage', mult: 1.2, chance: 0.08, msg: '$N靈光一轉，反手逼向$n！' }],
      attackMsgs: ['$N指訣一引，一道靈光直取$n的$l！', '$N身形輕轉，袖中勁風掃向$n的$l！'],
      parryMsgs: ['$n從容側身，避開了$N的攻勢。'],
      drops: [{ item: 'common/salve', chance: 0.3 }],
      desc: def.desc,
      ask: { '來歷|身分|身份|是誰': `${name}：${def.desc}` },
    });
    room.spawns.push({ kind: 'npc', id, npc: `bond-${def.id}`, max: 1 });
    const live = w.clone(id);
    live.home = room.id;
    live.moveTo(room);
    added++;
  }
  return { added };
}
