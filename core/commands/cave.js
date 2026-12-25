// 洞府指令：cave（開闢、歸洞、升階、強化禁制／大陣、調派後備道侶／傀儡護衛、倉庫、賓客、遷洞、演練、原著洞府情報與奪寶）。
import { CAVE_TIERS, CAVE_OPEN_LEVEL, CAVE_ROOM_KEYS } from '../daemons/cave-abode.js';
import { DIR_NAMES } from '../text.js';

const ROOM_KEYS = new Set(CAVE_ROOM_KEYS);

function statusText(me, w) {
  const D = w.d.cave;
  const c = D.ensureData(me);
  if (!c.established) {
    return '{HIC}◎ 野外定點大洞府（尚未開闢）◎{NOR}\n'
      + `開闢門檻：築基初期 L${CAVE_OPEN_LEVEL}+；於非安全區、非城鎮／門派／人物常駐地的野外（可有妖獸、靈脈石碑等非人物）輸入：\n`
      + '  cave open [洞府名]  — 隨機於此地「上／下」方向掛接洞府：人界一階 4 房、靈界二階 7 房、仙界三階 10 房\n'
      + `  費用：一階 ${CAVE_TIERS[1].cost}、二階 +${CAVE_TIERS[2].cost}、三階 +${CAVE_TIERS[3].cost} 靈石\n`
      + '  cave npcs           — 三界 12 座原著人物／妖獸專屬洞府情報\n';
  }
  const def = D.calcDefense(me);
  const info = CAVE_TIERS[c.tier] || CAVE_TIERS[1];
  const anchor = w.room(c.anchorRoomId);
  const guards = c.guards.map((g) => `  ・[${g.roomKey}] 【${g.title}】${g.name}（L${g.level}）`).join('\n') || '  （無）';
  return `{HIC}◎ ${c.name}（${info.name}・${info.roomCount} 房）◎{NOR}\n`
    + `選址：${anchor?.name || c.anchorRoomId}（入口：${DIR_NAMES[c.attachDir] || c.attachDir}）｜房間：${D.roomDefs(c.tier).map((d) => `${d.name}(${d.key})`).join('、')}\n`
    + `隱匿門檻 L${def.detectLevel}（低於此等之外人看不見入口）｜護洞禁制第 ${c.wardLevel} 重（${def.wardPower}）｜護府大陣第 ${c.arrayLevel} 重（${def.arrayPower}）\n`
    + `靈脈：洞內打坐 +${Math.round(info.auraBonus * 100)}%｜洞內渡劫減傷 ${Math.round(info.tribulationReduce * 100)}%、破境成功率 +${Math.round(info.tribulationReduce * 50)}%\n`
    + `洞府倉庫：${c.storehouse.items.length} 件戰利品、${c.storehouse.gold} 靈石（cave claim 領取）｜已斬侵入者 ${c.stats.intrudersSlain || 0}\n`
    + `賓客名單：${c.whitelist.length ? c.whitelist.join('、') : '無'}\n`
    + `駐守護衛：\n${guards}\n`
    + '指令：cave return｜cave upgrade｜cave fortify ward|array｜cave guard partner|puppet <名> [房]｜cave unguard <名>｜cave vault｜cave claim｜cave invite|ban <人>｜cave relocate｜cave raid｜cave npcs\n';
}

export default [
  {
    name: 'cave', aliases: ['dongfu', '洞府'], free: true,
    usage: 'cave [open [名]|return|upgrade|fortify ward|array|guard partner|puppet <名> [房]|unguard <名>|vault|claim|invite <人>|ban <人>|relocate|raid|npcs|loot]',
    help: '野外定點大洞府：築基 L230 起於野外 cave open 開闢（隨機掛接上／下方向；人界 4 房、靈界 7 房、仙界 10 房）。入口對等級不足的外人隱匿，闖入須破護洞禁制與護府大陣，護衛見侵入者主動開戰，伏誅者戰利品自動入洞府倉庫（cave claim）。cave return 玉簡歸洞、cave guard 調派後備道侶或已部署傀儡守洞、cave fortify 強化禁制大陣、cave relocate 遷洞、cave raid 演練散修闖洞；洞內打坐、渡劫有加成。cave npcs 查看三界 12 座原著人物／妖獸洞府，擊敗守衛與坐鎮本尊後於藏寶密室 cave loot。',
    fn(me, arg, w) {
      const D = w.d.cave;
      if (!D) return me.tell('洞府系統尚未啟用。\n');
      const parts = String(arg || '').trim().split(/\s+/).filter(Boolean);
      const sub = (parts[0] || '').toLowerCase();
      const say = (res) => { if (res?.msg) me.tell(`${res.msg}\n`); };
      if (!sub || ['status', 'info', '狀態'].includes(sub)) return me.tell(statusText(me, w));
      if (['open', 'create', '開闢'].includes(sub)) return say(D.establish(me, parts.slice(1).join(' ')));
      if (['return', 'home', '歸洞', '回府'].includes(sub)) return say(D.returnToCave(me));
      if (['upgrade', '升階', '擴建'].includes(sub)) return say(D.upgrade(me));
      if (['fortify', '強化'].includes(sub)) return say(D.fortify(me, parts[1]));
      if (['relocate', 'move', '遷洞'].includes(sub)) return say(D.relocate(me));
      if (['invite', '邀請'].includes(sub)) return say(D.invite(me, parts.slice(1).join(' ')));
      if (['ban', '逐客'].includes(sub)) return say(D.ban(me, parts.slice(1).join(' ')));
      if (['guard', '護衛', '駐守'].includes(sub)) {
        const last = parts[parts.length - 1];
        const hasRoom = parts.length >= 4 && ROOM_KEYS.has(last);
        const roomKey = hasRoom ? last : 'gate';
        const name = (hasRoom ? parts.slice(2, -1) : parts.slice(2)).join(' ');
        return say(D.assignGuard(me, parts[1], name, roomKey));
      }
      if (['unguard', '撤回'].includes(sub)) return say(D.removeGuard(me, parts.slice(1).join(' ')));
      if (['vault', 'storehouse', '倉庫'].includes(sub)) {
        const c = D.ensureData(me);
        if (!c.established) return me.tell('你尚未開闢洞府。\n');
        const list = c.storehouse.items.map((it, i) => `  ${i + 1}. ${it.name}`).join('\n') || '  （暫無物品）';
        return me.tell(`{HIY}◎ 洞府倉庫（收繳侵入者戰利品）◎{NOR}\n靈石：${c.storehouse.gold}\n${list}\n輸入 cave claim 一鍵領取。\n`);
      }
      if (['claim', '領取'].includes(sub)) return say(D.claimVault(me));
      if (['raid', 'drill', '演練'].includes(sub)) return say(D.simulateRaid(me));
      if (['loot', '奪寶'].includes(sub)) return say(D.lootCanonCave(me));
      if (['npcs', 'canon', '原著'].includes(sub)) {
        const lines = [...D.canonStates.values()].map((st) => {
          const anchor = w.room(st.anchorRoomId);
          const where = st.inCave ? '{HIR}【坐鎮洞府】{NOR}' : '{HIG}【駐守常駐點】{NOR}';
          return `  [${st.def.realm}・${st.def.kind === 'beast' ? '妖獸' : '修士'}] ${st.def.ownerName}——${st.def.caveName}（入口：${anchor?.name || st.anchorRoomId}・${DIR_NAMES[st.dir] || st.dir}｜需 L${st.def.detectLevel}）${where}`;
        });
        return me.tell(`{HIC}◎ 三界原著人物／妖獸專屬洞府（每 10 分鐘 1/5 機率坐鎮洞府，與常駐點嚴格互斥）◎{NOR}\n${lines.join('\n') || '  （尚未載入）'}\n`);
      }
      return me.tell(`未知的 cave 子指令。\n${statusText(me, w)}`);
    },
  },
];
