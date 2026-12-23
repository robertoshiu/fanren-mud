// NPC 對話正規化（S-03）：舊欄位 asks 併入 ask，並讓每個具名、非動物的 NPC
// 至少能回答「來歷」「此地」，另有 default 回應。需在所有內容掛載完成後呼叫。
const WHO = '來歷|身分|身份|是誰';
const HERE = '此地|這裡|這兒';

const hasTopic = (ask, words) => Object.keys(ask).some((k) => k !== 'default' && k.split('|').some((t) => words.includes(t)));

// 話題鍵第一個別名就是按鈕文字。
export const askTopics = (ask = {}) => Object.keys(ask).filter((k) => k !== 'default').map((k) => k.split('|')[0]);

function firstSentences(text, limit = 90) {
  const parts = String(text || '').split(/(?<=[。！？])/).filter((s) => s.trim());
  let out = '';
  for (const s of parts) {
    if (out && out.length + s.length > limit) break;
    out += s;
  }
  return out.trim();
}

export function normalizeNpcDialogue(world) {
  if (!world?.protos) return { merged: 0, filled: 0 };
  // 原型 id → 出沒房間（取第一處）。
  const home = new Map();
  for (const room of world.rooms.values()) {
    for (const s of room.spawns || []) if (s.id && !home.has(s.id)) home.set(s.id, room);
  }
  let merged = 0;
  let filled = 0;
  for (const proto of world.protos.values()) {
    if (proto.kind !== 'npc') continue;
    const before = proto.ask;
    let ask = { ...(proto.ask || {}) };
    if (proto.asks) {
      ask = { ...proto.asks, ...ask };
      delete proto.asks;
      merged++;
    }
    // 野獸與可重生的常規怪不掛問答（只有具名人物需要）。
    const beast = (proto.flags || []).some((f) => f === 'animal' || f === 'mob' || f === 'trial') || !!proto._v124;
    if (!beast && proto.name) {
      const room = home.get(proto.id);
      const zone = room ? world.zones.get(room.zone) : null;
      if (!hasTopic(ask, ['來歷'])) {
        // 原本就以「身分／是誰」回答的，補上「來歷」這個說法；否則用人物敘述生成。
        const old = Object.keys(ask).find((k) => k !== 'default' && k.split('|').some((t) => WHO.split('|').includes(t)));
        const about = firstSentences(proto.desc);
        ask[WHO] = old ? ask[old] : `${proto.name}${proto.title && proto.title !== proto.name ? `（${proto.title}）` : ''}：${about || '在這一帶走動的修士。'}`;
        if (old) delete ask[old];
        filled++;
      }
      if (room && !hasTopic(ask, ['此地'])) {
        ask[HERE] = `這裡是${zone?.name ? `${zone.name}的` : ''}${room.name}。${proto.name}常在此走動。`;
      }
      if (!ask.default) ask.default = `${proto.name}搖了搖頭：「這個我不太清楚。可以問問我的來歷，或是此地的事。」`;
    }
    if (!before && !Object.keys(ask).length) continue;
    proto.ask = ask;
    for (const l of world.livings) if (l.protoId === proto.id && (l.ask === before || l.proto === proto)) l.ask = ask;
  }
  if (merged) world.log(`棄用警告：${merged} 個 NPC 原型仍使用 asks 欄位，已併入 ask。`);
  return { merged, filled };
}

export default normalizeNpcDialogue;
