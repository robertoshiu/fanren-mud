// 洞府指令：cave（三界每界最多 3 座多洞府管理、改名、區域顯示、歸洞、出洞、升階、強化禁制／大陣、調派後備道侶／傀儡護衛、倉庫、賓客、遷洞、演練、49 座原著洞府與 9 座古修遺跡）。
import { CAVE_TIERS, CAVE_OPEN_LEVEL, CAVE_ROOM_KEYS, MAX_CAVES_PER_REALM } from '../daemons/cave-abode.js';
import { DIR_NAMES } from '../text.js';

const ROOM_KEYS = new Set(CAVE_ROOM_KEYS);

function statusText(me, w, selector = null) {
  const D = w.d.cave;
  const data = D.ensureData(me);
  if (!data.list.length) {
    return `{HIC}◎ 三界野外定點大洞府（尚未開闢｜每界可開闢 ${MAX_CAVES_PER_REALM} 座，共 ${MAX_CAVES_PER_REALM * 3} 座）◎{NOR}\n`
      + `開闢門檻：築基初期 L${CAVE_OPEN_LEVEL}+；於非安全區、非城鎮／門派／人物常駐地的野外（可有妖獸、靈脈石碑等非人物）輸入：\n`
      + '  cave open [洞府名]  — 隨機於此地「上／下」方向掛接洞府：人界一階 4 房、靈界二階 7 房、仙界三階 10 房\n'
      + `  費用：一階 ${CAVE_TIERS[1].cost}、二階 +${CAVE_TIERS[2].cost}、三階 +${CAVE_TIERS[3].cost} 靈石\n`
      + '  cave npcs           — 三界 49 座原著人物／奇人／妖獸洞府情報（cave npcs 人界|原著…篩選）\n'
      + '  cave ruins          — 9 座野外輪換的無主古修遺跡傳聞\n';
  }
  D.syncPlayerGuards(me);
  const byRealm = { 人界: 0, 靈界: 0, 仙界: 0 };
  for (const x of data.list) byRealm[x.realm] = (byRealm[x.realm] || 0) + 1;
  const listLines = data.list.map((x, idx) => {
    const anc = w.room(x.anchorRoomId);
    const zName = x.zoneName || w.zones?.get?.(anc?.zone)?.name || '未知區域';
    const ti = CAVE_TIERS[x.tier] || CAVE_TIERS[1];
    const mark = x.id === data.activeId ? '{HIY}★{NOR}' : ' ';
    return `  ${mark}${idx + 1}. [${x.realm}・${zName}] ${x.name}（${ti.name}｜${anc?.name || x.anchorRoomId}・${DIR_NAMES[x.attachDir] || x.attachDir}｜護衛 ${x.guards.length}｜倉庫 ${(x.storehouse.items || []).length}件/${x.storehouse.gold || 0}靈石）`;
  }).join('\n');

  const c = (selector ? D.resolveCave(me, selector) : null) || D.resolveCave(me);
  const def = D.calcDefense(me, c);
  const info = CAVE_TIERS[c.tier] || CAVE_TIERS[1];
  const anchor = w.room(c.anchorRoomId);
  const zName = c.zoneName || w.zones?.get?.(anchor?.zone)?.name || '未知區域';
  const guards = c.guards.map((g) => `  ・[${g.roomKey}] 【${g.title}】${g.name}（L${g.level}${(g.kind === 'partner' || g.kind === 'pet') ? '／八成' : '／九成'}）`).join('\n') || '  （無）';
  const auraPct = Math.round((info.auraBonus + Math.min(0.06, D.petGuardCount(c) * 0.02)) * 100);
  return `{HIC}◎ 個人三界洞府總覽（人界 ${byRealm['人界']}/${MAX_CAVES_PER_REALM}｜靈界 ${byRealm['靈界']}/${MAX_CAVES_PER_REALM}｜仙界 ${byRealm['仙界']}/${MAX_CAVES_PER_REALM}）◎{NOR}\n`
    + `${listLines}\n`
    + `{HIY}── 當前選中：${c.name}（${info.name}・${info.roomCount} 房）──{NOR}\n`
    + `所在區域：${c.realm}・${zName}｜選址：${anchor?.name || c.anchorRoomId}（入口：${DIR_NAMES[c.attachDir] || c.attachDir}）｜房間：${D.roomDefs(c.tier).map((d) => `${d.name}(${d.key})`).join('、')}\n`
    + `隱匿門檻 L${def.detectLevel}（低於此等之外人看不見入口）｜護洞禁制第 ${c.wardLevel} 重（${def.wardPower}）｜護府大陣第 ${c.arrayLevel} 重（${def.arrayPower}）\n`
    + `靈脈：洞內打坐 +${auraPct}%｜洞內渡劫減傷 ${Math.round(info.tribulationReduce * 100)}%、破境成功率 +${Math.round(info.tribulationReduce * 50)}%\n`
    + `洞府倉庫：${c.storehouse.items.length} 件戰利品、${c.storehouse.gold} 靈石（cave claim 領取）｜已斬侵入者 ${c.stats.intrudersSlain || 0}\n`
    + `賓客名單：${c.whitelist.length ? c.whitelist.join('、') : '無'}\n`
    + `駐守護衛：\n${guards}\n`
    + '指令：cave open [名]｜cave select <編號|名>｜cave rename <編號|舊名> <新名>｜cave return [房|編號]｜cave leave｜cave upgrade [編號]｜cave fortify ward|array [編號]｜cave guard partner|puppet|avatar|pet <名> [房]｜cave unguard <名>｜cave vault [編號]｜cave claim [編號]｜cave invite|ban <人>｜cave relocate [編號]｜cave raid [編號]｜cave npcs｜cave ruins\n';
}

export default [
  {
    name: 'cave', aliases: ['dongfu', '洞府'], free: true,
    usage: 'cave [open [名]|list|select <編號|名>|rename [編號|舊名] <新名>|return [房|編號]|leave|upgrade [編號]|fortify ward|array [編號]|guard partner|puppet|avatar|pet <名> [房]|unguard <名>|vault [編號]|claim [編號]|invite <人>|ban <人>|relocate [編號]|raid [編號]|npcs [人界|靈界|仙界|原著|非原著]|ruins [人界|靈界|仙界]|loot]',
    help: '三界多洞府：築基 L230 起於野外 cave open 開闢（人界／靈界／仙界各可開闢 3 座，共 9 座；隨機掛接上／下方向；人界 4 房、靈界 7 房、仙界 10 房）。支援 cave list 查看列表與所在區域、cave select 切換、cave rename 改名；護衛依玩家等級動態同步（傀儡九成／道侶與人界靈寵八成；人界靈寵護法另增靈脈與禁陣防務）。入口對等級不足的外人隱匿，闖入須破護洞禁制與護府大陣，伏誅者戰利品自動入洞府倉庫（cave claim）。cave npcs 查看三界 49 座原著人物、奇人與妖獸洞府（可依位面／原著篩選），cave ruins 打探 9 座野外輪換無主古修遺跡。',
    fn(me, arg, w) {
      const D = w.d.cave;
      if (!D) return me.tell('洞府系統尚未啟用。\n');
      const parts = String(arg || '').trim().split(/\s+/).filter(Boolean);
      const sub = (parts[0] || '').toLowerCase();
      const say = (res) => { if (res?.msg) me.tell(`${res.msg}\n`); };
      if (!sub || ['status', 'info', 'list', '狀態', '列表'].includes(sub)) {
        const sel = sub === 'list' ? null : (parts[1] || null);
        return me.tell(statusText(me, w, sel));
      }
      if (['open', 'create', '開闢'].includes(sub)) return say(D.establish(me, parts.slice(1).join(' ')));
      if (['select', 'use', 'switch', '切換'].includes(sub)) return say(D.selectCave(me, parts.slice(1).join(' ')));
      if (['rename', 'name', '更名', '改名'].includes(sub)) {
        if (parts.length < 2) return me.tell('用法：cave rename <洞府編號|舊名> <新名稱>（或 cave rename <新名稱> 更名目前選中洞府）\n');
        const selector = parts.length >= 3 ? parts[1] : null;
        const newName = parts.length >= 3 ? parts.slice(2).join(' ') : parts[1];
        return say(D.renameCave(me, selector, newName));
      }
      if (['return', 'home', 'go', '歸洞', '回府', '前往'].includes(sub)) return say(D.returnToCave(me, parts[1] || 'gate', parts[2] || null));
      if (['leave', 'out', '出洞'].includes(sub)) return say(D.leaveCave(me));
      if (['upgrade', '升階', '擴建'].includes(sub)) return say(D.upgrade(me, parts.slice(1).join(' ') || null));
      if (['fortify', '強化'].includes(sub)) return say(D.fortify(me, parts[1], parts.slice(2).join(' ') || null));
      if (['relocate', 'move', '遷洞'].includes(sub)) return say(D.relocate(me, parts.slice(1).join(' ') || null));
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
        const c = D.resolveCave(me, parts.slice(1).join(' ') || null);
        if (!c) return me.tell('你尚未開闢洞府。\n');
        const list = c.storehouse.items.map((it, i) => `  ${i + 1}. ${it.name}`).join('\n') || '  （暫無物品）';
        return me.tell(`{HIY}◎ 【${c.name}】洞府倉庫（${c.realm}・${c.zoneName}｜收繳侵入者戰利品）◎{NOR}\n靈石：${c.storehouse.gold}\n${list}\n輸入 cave claim 一鍵領取。\n`);
      }
      if (['claim', '領取'].includes(sub)) return say(D.claimVault(me, parts.slice(1).join(' ') || null));
      if (['raid', 'drill', '演練'].includes(sub)) return say(D.simulateRaid(me, parts.slice(1).join(' ') || null));
      if (['loot', '奪寶'].includes(sub)) return say(D.lootCanonCave(me));
      if (['npcs', 'canon', '原著洞府'].includes(sub)) {
        const f = parts[1] || '';
        const realm = { 人界: '人界', 靈界: '靈界', 仙界: '仙界', renjie: '人界', lingjie: '靈界', xianjie: '仙界' }[f] || null;
        const cat = { 原著: 'canon', canon: 'canon', 非原著: 'original', 奇人: 'original', original: 'original' }[f] || null;
        const lines = [...D.canonStates.values()]
          .filter((st) => (!realm || st.def.realm === realm) && (!cat || st.def.category === cat))
          .map((st) => {
            const entrance = w.room(st.entranceAnchorId || st.anchorRoomId);
            const zName = w.zones.get(entrance?.zone)?.name || '未知區域';
            const where = !st.unique ? '{HIY}【洞府常駐・常駐點亦有】{NOR}' : st.inCave ? '{HIR}【坐鎮洞府】{NOR}' : '{HIG}【駐守常駐點】{NOR}';
            const tag = st.def.category === 'original' ? '奇人異獸' : '原著';
            return `  [${st.def.realm}・${zName}・${tag}・${st.def.kind === 'beast' ? '妖獸' : '修士'}] ${st.def.ownerName}——${st.def.caveName}（入口：${entrance?.name || st.entranceAnchorId}・${DIR_NAMES[st.dir] || st.dir}｜需 L${st.def.detectLevel}）${where}`;
          });
        return me.tell(`{HIC}◎ 三界專屬洞府總覽（${lines.length} 座｜唯一角色每 10 分鐘 80% 在常駐點、10% 坐鎮洞府、10% 出外闖洞，非唯一妖獸洞府常駐；cave npcs 人界|靈界|仙界|原著|非原著 篩選）◎{NOR}\n${lines.join('\n') || '  （無符合條件的洞府）'}\n`);
      }
      if (['ruins', 'ruin', '遺跡'].includes(sub)) {
        const f = parts[1] || '';
        const realm = { 人界: '人界', 靈界: '靈界', 仙界: '仙界', renjie: '人界', lingjie: '靈界', xianjie: '仙界' }[f] || null;
        const lines = [...D.ruinStates.values()].filter((st) => !realm || st.def.realm === realm).map((st) => {
          const anchor = w.room(st.anchorRoomId);
          const region = w.d.ui?.worldOf?.(anchor?.zone) || w.zones.get(anchor?.zone)?.name || '未知野外';
          const status = st.looted ? '{WHT}【已搜刮・待輪換】{NOR}' : '{HIY}【遺寶尚存】{NOR}';
          const where = (me.wiz || 0) >= 2
            ? `（${anchor?.name}・${DIR_NAMES[st.dir] || st.dir}）`
            : `（傳聞現身於【${region}】一帶野外，需 L${st.def.detectLevel} 方可察覺上下隱匿洞口）`;
          return `  [${st.def.realm}] ${st.def.name} ${where} ${status}`;
        });
        return me.tell(`{HIC}◎ 三界無主古修遺跡傳聞（${lines.length} 座｜每 20 分鐘於野外移轉，不綁定現世 NPC）◎{NOR}\n${lines.join('\n') || '  （暫無遺跡傳聞）'}\n`);
      }
      return me.tell(`未知的 cave 子指令。\n${statusText(me, w)}`);
    },
  },
];
