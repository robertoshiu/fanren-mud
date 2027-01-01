// WHERE_D：人物／地點／高階法寶物品三合一查詢（啟動期反向索引＋即時動態位置）。
import { PARTNER_WOMEN } from './partner.js';
import { TEMPER_SITES } from './body.js';
import { CANON_CAVES, ANCIENT_RUIN_CAVES } from './cave-abode.js';

const PLANE_LABELS = { renjie: '人界', lingjie: '靈界', xianjie: '仙界' };
const PLANE_ASCEND = {
  renjie: '可隨時 travel plane renjie 返回人界',
  lingjie: '飛昇靈界須 L987+（travel plane lingjie）',
  xianjie: '飛昇仙界須 L2027+（travel plane xianjie）',
};
const MAX_PER_CAT = 5;

const SIMP_MAP = {
  剑: '劍', 诀: '訣', 录: '錄', 灵: '靈', 界: '界', 仙: '仙', 魔: '魔', 宝: '寶',
  铁: '鐵', 银: '銀', 金: '金', 虚: '虛', 渊: '淵', 阵: '陣', 门: '門', 宫: '宮',
  宗: '宗', 阁: '閣', 殿: '殿', 阴: '陰', 阳: '陽', 尸: '屍', 鬼: '鬼', 风: '風',
  雷: '雷', 云: '雲', 雾: '霧', 炎: '炎', 蓝: '藍', 冰: '冰', 寒: '寒', 凤: '鳳',
  龙: '龍', 兽: '獸', 宠: '寵', 双: '雙', 侣: '侶', 师: '師', 尊: '尊', 经: '經',
  术: '術', 炼: '煉', 炉: '爐', 丹: '丹', 药: '藥', 卖: '賣', 拍: '拍', 市: '市',
  图: '圖', 谱: '譜', 环: '環', 鼎: '鼎', 尺: '尺', 幡: '幡', 匣: '匣', 简: '簡',
  体: '體', 淬: '淬', 圣: '聖', 地: '地', 传: '傳', 送: '送', 阶: '階', 级: '級',
};

function normText(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/（.*?）|\(.*?\)/g, '')
    .replace(/[《》「」『』【】・·\s\-_]/g, '')
    .replace(/[剑诀录灵宝铁银虚渊阵门宫宗阁殿阴阳尸鬼风雾蓝凤龙兽宠双侣师经术炼炉丹药卖图谱环简体淬圣地传送阶级]/g, (ch) => SIMP_MAP[ch] || ch);
}

function planeOfZone(zid) {
  const s = String(zid || '');
  if (s.startsWith('w-renjie-')) return 'renjie';
  if (s.startsWith('w-lingjie-')) return 'lingjie';
  if (s.startsWith('w-xianjie-')) return 'xianjie';
  return 'other';
}

function planeOfRoom(room) {
  if (!room) return 'other';
  return planeOfZone(room.zone || String(room.id || '').split('/')[0]);
}

function isSafeRoom(room) {
  if (!room) return false;
  return !!(room.flags?.has?.('safe') || (Array.isArray(room.flags) && room.flags.includes('safe')));
}

function hasFlag(room, flag) {
  return !!(room?.flags?.has?.(flag) || (Array.isArray(room?.flags) && room.flags.includes(flag)));
}

function matchScore(rawQuery, normQuery, ...candidates) {
  let best = 0;
  for (const c of candidates) {
    if (!c) continue;
    const rawC = String(c).toLowerCase();
    const normC = normText(c);
    if (!normC && !rawC) continue;
    if (rawC === rawQuery || normC === normQuery) return 3;
    if ((normC && normC.startsWith(normQuery)) || rawC.startsWith(rawQuery)) {
      if (best < 2) best = 2;
    } else if ((normC && normC.includes(normQuery)) || rawC.includes(rawQuery)) {
      if (best < 1) best = 1;
    }
  }
  return best;
}

const ENTITY_HINTS = [
  {
    key: 'wuzi-tongxinmo',
    name: '五子同心魔',
    aliases: ['五子同心魔', '五子', 'wuzi-tongxinmo', '五子魔匣', '五子魔幡', '五子煉魔圖譜'],
    plane: 'renjie',
    roomId: 'w-renjie-dajin/yinluo-underground-gate',
    source: '傀儡實體（deploy 1-3 五子同心魔）：大晉陰羅宗乾老魔掉落《五子同心魔》；靈界魔界可得五子魔匣／魔幡祭煉。',
  },
  {
    key: 'yinlong-jue-yujian',
    name: '《引龍訣》玉簡',
    aliases: ['引龍訣', '引龙诀', '引龍訣玉簡', 'yinlong', 'yinlong-jue-yujian'],
    plane: 'renjie',
    roomId: 'w-renjie-modao/hehuan-secret-hall',
    source: '① 擊殺合歡宗顛鳳秘殿「雲露老魔」(L860)或合歡老魔密室「合歡老魔」掉落（45%）；② 於魔道六宗「黑煞暗市掌櫃」或「大晉坊市掌櫃」以 18,000 靈石購買；達 L230+ 後輸入 partner learn yinlong 修習。',
  },
  {
    key: 'niepan-shengling-dafa-yujian',
    name: '《涅磐聖靈大法》玉簡',
    aliases: ['涅磐聖靈大法', '涅槃聖靈大法', '涅磐聖靈大法玉簡', '涅槃聖靈大法玉簡', 'niepan', 'niepan-shengling', 'niepan-shengling-dafa-yujian'],
    plane: 'lingjie',
    roomId: 'w-lingjie-tianyuan/tianyuan-yeying-garden',
    source: '① 至靈界天淵葉家飛昇別苑向葉穎詢問 ask 葉穎 about 涅磐聖靈大法（達 L987+ 或已與葉穎結侶即贈）；② 擊敗魔界涅槃始祖或靈界葉家大長老掉落（45%）；③ 於天淵拍賣會主事或百造兵甲閣掌櫃購得；須已修成《顛鳳培元功》並達 L987+ 後輸入 partner learn niepan 修習。',
  },
  {
    key: 'tiandushi',
    name: '天都屍',
    aliases: ['天都屍', '天都尸', 'tiandushi', '天都屍圖譜', '天都屍煉製圖譜'],
    plane: 'renjie',
    roomId: 'w-renjie-waixinghai/jiyin-prison-chamber',
    source: '傀儡實體（deploy 1-3 天都屍）：外星海極陰島極陰祖師掉落《天都屍》煉製圖譜（非師門學習技能）。',
  },
];

export default {
  init(world) {
    this.world = world;
    this._sig = '';
    this.dropIndex = new Map();
    this.shopIndex = new Map();
    this.spawnRoomsByProto = new Map();
  },

  ensureIndex() {
    const w = this.world;
    if (!w) return;
    const sig = `${w.rooms?.size || 0}:${w.protos?.size || 0}`;
    if (this._sig === sig) return;
    this._sig = sig;
    this.dropIndex = new Map();
    this.shopIndex = new Map();
    this.spawnRoomsByProto = new Map();

    for (const room of w.rooms?.values?.() || []) {
      for (const sp of room.spawns || []) {
        if (sp.kind !== 'npc') continue;
        if (!this.spawnRoomsByProto.has(sp.id)) this.spawnRoomsByProto.set(sp.id, []);
        this.spawnRoomsByProto.get(sp.id).push(room.id);
      }
    }

    for (const proto of w.protos?.values?.() || []) {
      if (proto?.kind !== 'npc') continue;
      const rooms = this.spawnRoomsByProto.get(proto.id) || [];
      const primaryRoom = rooms[0] || proto._v130_room || null;
      const rObj = primaryRoom ? w.room(primaryRoom) : null;
      const plane = rObj ? planeOfRoom(rObj) : planeOfZone(proto.zone);

      for (const d of proto.drops || []) {
        const ref = typeof d === 'string' ? d : d?.item;
        if (!ref) continue;
        const itemId = w.resolveId ? w.resolveId(proto.zone, ref) : ref;
        if (!this.dropIndex.has(itemId)) this.dropIndex.set(itemId, []);
        this.dropIndex.get(itemId).push({
          npcId: proto.id,
          npcName: proto.name,
          level: proto.level || 0,
          roomId: primaryRoom,
          roomName: rObj?.name || primaryRoom || '未知地點',
          plane,
          chance: typeof d === 'object' && d?.chance != null ? d.chance : null,
        });
      }

      for (const ref of proto.shop?.sells || []) {
        if (!ref) continue;
        const itemId = w.resolveId ? w.resolveId(proto.zone, ref) : ref;
        if (!this.shopIndex.has(itemId)) this.shopIndex.set(itemId, []);
        this.shopIndex.get(itemId).push({
          npcId: proto.id,
          npcName: proto.name,
          roomId: primaryRoom,
          roomName: rObj?.name || primaryRoom || '未知地點',
          plane,
        });
      }
    }
  },

  navHint(playerPlane, targetPlane, targetRoomId) {
    if (!targetRoomId) return '';
    if (playerPlane === targetPlane || targetPlane === 'other') return `travel ${targetRoomId}`;
    const label = PLANE_LABELS[targetPlane] || targetPlane;
    return `[${label}] ${PLANE_ASCEND[targetPlane] || `travel plane ${targetPlane}`}`;
  },

  searchNpcs(p, rawQ, normQ, playerPlane) {
    const w = this.world;
    const results = [];
    const liveByProto = new Map();
    for (const l of w.livings || []) {
      if (l?.protoId && l.room?.()) {
        if (!liveByProto.has(l.protoId)) liveByProto.set(l.protoId, []);
        liveByProto.get(l.protoId).push(l);
      }
    }

    const seen = new Set();
    // 1) 動態存活角色（含模擬玩家與一般 NPC／Boss）
    for (const l of w.livings || []) {
      if (l === p || l.isPuppet || l.isPartner) continue;
      const room = typeof l.room === 'function' ? l.room() : null;
      if (!room) continue;
      const sc = matchScore(rawQ, normQ, l.name, l.title, l.protoId, ...(l.ids || []));
      if (!sc) continue;
      const plane = planeOfRoom(room);
      const key = `${l.protoId || l.id}:${room.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      results.push({
        score: sc,
        samePlane: plane === playerPlane ? 1 : 0,
        plane,
        name: l.name,
        level: l.level || 0,
        tag: l.sim ? '模擬修士' : (l.master ? '師尊' : (l.flags?.has?.('boss') ? 'Boss' : 'NPC')),
        roomId: room.id,
        roomName: room.name,
        status: '',
      });
    }

    // 2) 原型補回：已擊殺 Boss 顯示「重生中」
    for (const proto of w.protos?.values?.() || []) {
      if (proto?.kind !== 'npc') continue;
      if (liveByProto.has(proto.id)) continue;
      const sc = matchScore(rawQ, normQ, proto.name, proto.title, proto.id, ...(proto.ids || []));
      if (!sc) continue;
      const roomId = (this.spawnRoomsByProto.get(proto.id) || [])[0] || proto._v130_room || null;
      if (!roomId) continue;
      const rObj = w.room(roomId);
      const plane = rObj ? planeOfRoom(rObj) : planeOfZone(proto.zone);
      const key = `${proto.id}:${roomId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      results.push({
        score: sc,
        samePlane: plane === playerPlane ? 1 : 0,
        plane,
        name: proto.name,
        level: proto.level || 0,
        tag: proto.master ? '師尊' : ((proto.flags || []).includes('boss') ? 'Boss' : 'NPC'),
        roomId,
        roomName: rObj?.name || roomId,
        status: (() => {
          const avOwner = w.findAvatarOwner?.(proto.id);
          if (!avOwner) return '重生中';
          const avLoc = avOwner.room?.()?.name || '';
          return `身外化身部署中（隨行於 ${avOwner.name}${avLoc ? `・${avLoc}` : ''}；原駐地暫空）`;
        })(),
      });
    }

    // 3) 雙修女修結緣點
    for (const wRec of PARTNER_WOMEN || []) {
      const sc = matchScore(rawQ, normQ, wRec.name, wRec.id, wRec.title);
      if (!sc) continue;
      const rObj = wRec.room ? w.room(wRec.room) : null;
      const plane = rObj ? planeOfRoom(rObj) : (wRec.plane || 'renjie');
      const active = (p?.partner?.active || []).includes(wRec.id);
      const recruited = !!p?.partner?.roster?.[wRec.id];
      const key = `woman:${wRec.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      results.push({
        score: sc,
        samePlane: plane === playerPlane ? 1 : 0,
        plane,
        name: wRec.name,
        level: wRec.level || 0,
        tag: '雙修道侶',
        roomId: wRec.room,
        roomName: rObj?.name || wRec.room,
        status: active ? '隨行中' : (recruited ? '後備／已結緣' : '結緣點'),
      });
    }

    results.sort((a, b) => b.score - a.score || b.samePlane - a.samePlane || a.name.length - b.name.length);
    return results;
  },

  searchRooms(p, rawQ, normQ, playerPlane) {
    const w = this.world;
    const results = [];
    const seen = new Set();

    // 淬體聖地加強關鍵字匹配
    const temperSet = new Set();
    for (const site of TEMPER_SITES || []) temperSet.add(site.room);

    for (const room of w.rooms?.values?.() || []) {
      const zName = w.zones?.get?.(room.zone)?.name || '';
      const isTemper = hasFlag(room, 'temper') || temperSet.has(room.id);
      const isAuction = hasFlag(room, 'auction') || /拍賣/.test(room.name || '');
      const isShop = hasFlag(room, 'shop') || /坊市|商店|萬寶樓/.test(room.name || '');
      const isPortal = (room.portals || []).length > 0 || hasFlag(room, 'teleport');
      const tags = [
        isTemper ? '淬體聖地 淬體 煉體' : '',
        isAuction ? '拍賣 拍賣場 拍賣會' : '',
        isShop ? '商店 坊市' : '',
        isPortal ? '傳送 傳送陣' : '',
      ].filter(Boolean).join(' ');
      const sc = matchScore(rawQ, normQ, room.name, room.id, zName, tags);
      if (!sc) continue;
      if (seen.has(room.id)) continue;
      seen.add(room.id);
      const plane = planeOfRoom(room);
      const badges = [];
      if (isTemper) badges.push('淬體');
      if (isAuction) badges.push('拍賣');
      if (isPortal) badges.push('傳送');
      if (isSafeRoom(room)) badges.push('安全');
      else badges.push('危險');
      results.push({
        score: sc,
        samePlane: plane === playerPlane ? 1 : 0,
        plane,
        roomId: room.id,
        roomName: room.name,
        zoneName: zName,
        levelBand: room.levelBand || '',
        badges,
      });
    }

    results.sort((a, b) => b.score - a.score || b.samePlane - a.samePlane || a.roomName.length - b.roomName.length);
    return results;
  },

  searchItems(p, rawQ, normQ, playerPlane) {
    const w = this.world;
    const results = [];
    const seen = new Set();

    // 1) 傀儡／實體特殊提示（五子同心魔、天都屍）
    for (const h of ENTITY_HINTS) {
      const sc = matchScore(rawQ, normQ, h.name, h.key, ...(h.aliases || []));
      if (!sc) continue;
      const rObj = h.roomId ? w.room(h.roomId) : null;
      seen.add(`entity:${h.key}`);
      results.push({
        score: sc + 0.5,
        samePlane: h.plane === playerPlane ? 1 : 0,
        plane: h.plane,
        name: h.name,
        itemId: h.key,
        roomId: h.roomId,
        roomName: rObj?.name || h.roomId,
        sources: [h.source],
      });
    }

    // 2) 物品原型與反向掉落／商店來源
    for (const proto of w.protos?.values?.() || []) {
      if (proto?.kind !== 'item') continue;
      const sc = matchScore(rawQ, normQ, proto.name, proto.id, proto.key, ...(proto.ids || []));
      if (!sc) continue;
      if (seen.has(proto.id)) continue;
      const drops = this.dropIndex.get(proto.id) || [];
      const shops = this.shopIndex.get(proto.id) || [];
      const sources = [];
      let bestRoomId = null;
      let bestPlane = 'other';
      let samePlane = 0;

      const zoneOfRoom = (rid) => {
        const rm = rid ? w.room(rid) : null;
        return rm ? (w.zones?.get?.(rm.zone)?.name || rm.zone || '') : '';
      };
      if (drops.length) {
        const sortedDrops = [...drops].sort((a, b) => (b.plane === playerPlane ? 1 : 0) - (a.plane === playerPlane ? 1 : 0));
        const d0 = sortedDrops[0];
        bestRoomId = d0.roomId;
        bestPlane = d0.plane;
        samePlane = d0.plane === playerPlane ? 1 : 0;
        for (const d of sortedDrops.slice(0, 3)) {
          const zn = zoneOfRoom(d.roomId);
          sources.push(`擊殺掉落：${d.npcName}(L${d.level})＠${d.roomName}${zn ? `【${zn}】` : ''}`);
        }
      }
      if (shops.length) {
        const sortedShops = [...shops].sort((a, b) => (b.plane === playerPlane ? 1 : 0) - (a.plane === playerPlane ? 1 : 0));
        const s0 = sortedShops[0];
        if (!bestRoomId) {
          bestRoomId = s0.roomId;
          bestPlane = s0.plane;
          samePlane = s0.plane === playerPlane ? 1 : 0;
        }
        const zn = zoneOfRoom(s0.roomId);
        const priceStr = proto.value ? `・${proto.value}靈石` : '';
        sources.push(`坊市購得：${s0.npcName}＠${s0.roomName}${zn ? `【${zn}】` : ''}${priceStr}`);
      }
      // 三界專屬洞府獎勵來源（49 座原著／奇人洞府）
      for (const cc of CANON_CAVES) {
        if ([cc.rewards?.treasure, cc.rewards?.pill, cc.rewards?.manual].includes(proto.id)) {
          const rm = w.room(cc.anchorRoom);
          const zn = rm ? (w.zones?.get?.(rm.zone)?.name || '') : '';
          if (!bestRoomId && rm) {
            bestRoomId = rm.id;
            bestPlane = planeOfRoom(rm);
            samePlane = bestPlane === playerPlane ? 1 : 0;
          }
          sources.push(`洞府奪寶：${cc.ownerName}「${cc.caveName}」(需L${cc.detectLevel})＠${rm?.name || cc.anchorRoom}${zn ? `【${zn}】` : ''}`);
        }
      }
      // 三界無主古修遺跡獎勵來源（9 座輪換遺跡）
      for (const rc of ANCIENT_RUIN_CAVES) {
        if ([rc.rewards?.treasure, rc.rewards?.pill, rc.rewards?.manual].includes(proto.id)) {
          const st = w.d.cave?.ruinStates?.get?.(rc.id);
          const rm = st ? w.room(st.anchorRoomId) : null;
          const zn = rm ? (w.zones?.get?.(rm.zone)?.name || '') : rc.realm;
          sources.push(`古修遺跡：${rc.name}(需L${rc.detectLevel})＠${zn}野外隨機輪換`);
        }
      }
      if (!sources.length) {
        sources.push('圖鑑原型（活動／任務／拍賣場或特殊機緣取得）');
        bestPlane = planeOfZone(proto.zone);
        samePlane = bestPlane === playerPlane ? 1 : 0;
      }
      seen.add(proto.id);
      results.push({
        score: sc + (drops.length || shops.length ? 0.25 : 0),
        samePlane,
        plane: bestPlane,
        name: proto.name,
        itemId: proto.id,
        roomId: bestRoomId,
        roomName: bestRoomId ? (w.room(bestRoomId)?.name || bestRoomId) : '',
        sources,
      });
    }

    results.sort((a, b) => b.score - a.score || b.samePlane - a.samePlane || a.name.length - b.name.length);
    return results;
  },

  query(p, rawArg = '') {
    this.ensureIndex();
    const w = this.world;
    const room = p?.room?.();
    const playerPlane = room ? planeOfRoom(room) : 'renjie';
    const raw = String(rawArg || '').trim();
    if (!raw) {
      const zName = room ? (w.zones?.get?.(room.zone)?.name || room.zone) : '未知';
      const safeStr = isSafeRoom(room) ? '{HIG}安全區{NOR}' : '{HIR}危險區{NOR}';
      return `◎ 所在位置與 where 查詢導引 ◎\n`
        + `  當前位面：${PLANE_LABELS[playerPlane] || '未知'}｜區域：${zName}\n`
        + `  目前房間：${room?.name || '未知'}（${room?.id || '—'}）｜${safeStr}\n`
        + `  用法：where <關鍵字>｜where <npc|room|item|人|地|寶> <關鍵字>\n`
        + `  範例：where 至陽上人｜where 淬體｜where 虛天鼎｜where item 劍\n`;
    }

    let filter = 'all';
    let kw = raw;
    const m = raw.match(/^(npc|room|item|人|地|寶|宝|物)\s+(.+)$/i);
    if (m) {
      const tag = m[1].toLowerCase();
      if (tag === 'npc' || tag === '人') filter = 'npc';
      else if (tag === 'room' || tag === '地') filter = 'room';
      else filter = 'item';
      kw = m[2].trim();
    }
    const rawQ = kw.toLowerCase();
    const normQ = normText(kw);
    if (!rawQ) return '請輸入要查詢的關鍵字（例如：where 虛天鼎）。\n';

    const sections = [];
    if (filter === 'all' || filter === 'npc') {
      const npcs = this.searchNpcs(p, rawQ, normQ, playerPlane);
      if (npcs.length) {
        const lines = npcs.slice(0, MAX_PER_CAT).map((x) => {
          const pTag = x.samePlane ? '' : `[${PLANE_LABELS[x.plane] || x.plane}] `;
          const st = x.status ? `［${x.status}］` : '';
          const nav = this.navHint(playerPlane, x.plane, x.roomId);
          return `  ・${pTag}${x.name}（L${x.level}・${x.tag}）${st} → ${x.roomName}（${x.roomId}）｜${nav}`;
        });
        if (npcs.length > MAX_PER_CAT) lines.push(`  …尚有 ${npcs.length - MAX_PER_CAT} 筆，請縮小關鍵字範圍或加 where npc <關鍵字>。`);
        sections.push(`{HIY}〔人物／NPC〕{NOR}\n${lines.join('\n')}`);
      }
    }
    if (filter === 'all' || filter === 'room') {
      const rooms = this.searchRooms(p, rawQ, normQ, playerPlane);
      if (rooms.length) {
        const lines = rooms.slice(0, MAX_PER_CAT).map((x) => {
          const pTag = x.samePlane ? '' : `[${PLANE_LABELS[x.plane] || x.plane}] `;
          const lv = x.levelBand ? `（${x.levelBand}）` : '';
          const nav = this.navHint(playerPlane, x.plane, x.roomId);
          return `  ・${pTag}${x.roomName}${lv}［${x.badges.join('/')}］｜${x.zoneName}（${x.roomId}）｜${nav}`;
        });
        if (rooms.length > MAX_PER_CAT) lines.push(`  …尚有 ${rooms.length - MAX_PER_CAT} 筆，請縮小關鍵字範圍或加 where room <關鍵字>。`);
        sections.push(`{HIY}〔地點／地標〕{NOR}\n${lines.join('\n')}`);
      }
    }
    if (filter === 'all' || filter === 'item') {
      const items = this.searchItems(p, rawQ, normQ, playerPlane);
      if (items.length) {
        const lines = items.slice(0, MAX_PER_CAT).map((x) => {
          const pTag = x.samePlane ? '' : `[${PLANE_LABELS[x.plane] || x.plane}] `;
          const nav = x.roomId ? `｜${this.navHint(playerPlane, x.plane, x.roomId)}` : '';
          return `  ・${pTag}${x.name}（${x.itemId}）— ${x.sources.join('；')}${nav}`;
        });
        if (items.length > MAX_PER_CAT) lines.push(`  …尚有 ${items.length - MAX_PER_CAT} 筆，請縮小關鍵字範圍或加 where item <關鍵字>。`);
        sections.push(`{HIY}〔法寶／物品／圖譜〕{NOR}\n${lines.join('\n')}`);
      }
    }

    if (!sections.length) {
      return `找不到符合「${kw}」的人物、地點或物品；試試更短的關鍵字，或用 where 查看用法。\n`;
    }
    return `◎ where 查詢「${kw}」結果 ◎\n${sections.join('\n')}\n`;
  },
};
