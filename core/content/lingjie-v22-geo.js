// 凡人修仙傳・靈界篇 v1.27／v130：14 大板塊（315 房）的 2D／垂直地理、互逆出口與跨板塊傳送陣。
// 座標慣例：x 向東為正、向西為負；y 向南為正、向北為負；z 為垂直高度（正為上層、負為地淵），地表為 0。
// 所有 room id 均為 zone 內本地 id。板塊中心座標取自 LINGJIE_BLOCKS.center。
// 本檔不依賴世界是否已載入；applyLingjieV22Geography 在所有房間（含原著名場、地淵七層與魔界聖域）建立完成後，
// 依各板塊實際房序展開 2D 羅盤網格（地淵深層採七層垂直立體網格），再寫入 x/y/z、exits、portals。
import { LINGJIE_BLOCKS } from './lingjie-sects.js';

// 地淵深層七層：z = -1（地淵一層）… -7（地淵七層）。
export const LINGJIE_FLOOR_NAMES = Object.freeze({
  'w-lingjie-diyuan': Object.freeze({
    '-1': '地淵一層', '-2': '地淵二層', '-3': '地淵三層', '-4': '地淵四層',
    '-5': '地淵五層', '-6': '地淵六層', '-7': '地淵七層',
  }),
});

// 地淵七層每房所屬樓層（1–7）；未列者依房序補到最後一層。
export const LINGJIE_DIYUAN_LAYERS = Object.freeze({
  'diyuan-gate': 1, 'diyuan-layer-1': 1, 'diyuan-guard-outpost': 1,
  'diyuan-second-layer': 2, 'diyuan-wind-rift': 2, 'diyuan-bone-marsh': 2,
  'diyuan-qingmu-hall': 3, 'diyuan-lair': 3, 'diyuan-thunder-wood': 3, 'diyuan-green-vine-cave': 3,
  'diyuan-layer-4': 4, 'diyuan-yinling-hall': 4, 'diyuan-demon-stone-forest': 4,
  'diyuan-zixue-cavern': 5, 'diyuan-yaowang-side-hall': 5, 'diyuan-puppet-grave': 5,
  'diyuan-yinjia-pool': 6, 'diyuan-sixth-gate': 6, 'diyuan-yinjia-altar': 6,
  'diyuan-minghe-dark-mouth': 7, 'diyuan-nether-ferry': 7, 'diyuan-minghe-abyss': 7,
});

// 每個板塊的 2D 羅盤網格寬度（杜絕單軸長廊，讓板塊內每房都有水平＋垂直十字路口）。
const GRID_WIDTH = Object.freeze({
  'w-lingjie-mortal': 6,
  'w-lingjie-tianyuan': 5,
  'w-lingjie-tianling': 5,
  'w-lingjie-dajin-sects': 5,
  'w-lingjie-feiling': 5,
  'w-lingjie-fengyuan-clans': 5,
  'w-lingjie-leiming': 5,
  'w-lingjie-xuetian': 6,
  'w-lingjie-lingzu': 5,
  'w-lingjie-wilds': 6,
  'w-lingjie-guanghan': 4,
  'w-lingjie-minghe': 5,
  'w-lingjie-mojie': 6,
});

const GEOGRAPHY = {};
for (const b of LINGJIE_BLOCKS) GEOGRAPHY[b.zone] = { name: b.name, coords: {}, edges: [] };
export const LINGJIE_GEOGRAPHY = GEOGRAPHY;

// 跨板塊定點傳送陣：只有 portals 跨 zone；板塊內 exits 全在各自 zone。
export const LINGJIE_PORTAL_HUBS = Object.freeze({
  'w-lingjie-mortal': 'outer-teleport-square',
  'w-lingjie-tianyuan': 'tianyuan-teleport-hall',
  'w-lingjie-feiling': 'feiling-teleport-array',
  'w-lingjie-fengyuan-clans': 'yuncheng-teleport-array',
  'w-lingjie-diyuan': 'diyuan-gate',
  'w-lingjie-tianling': 'tianling-market',
  'w-lingjie-dajin-sects': 'tianyuan-city-gate',
  'w-lingjie-leiming': 'leiming-continent',
  'w-lingjie-xuetian': 'xuetian-ancient-teleport',
  'w-lingjie-lingzu': 'lingzu-teleport-array',
  'w-lingjie-wilds': 'wilds-ancient-altar',
  'w-lingjie-guanghan': 'guanghan-gate',
  'w-lingjie-minghe': 'minghe-bank',
  'w-lingjie-mojie': 'realm-barrier',
});

const HUB_LINKS = [];
const T_HALL = 'w-lingjie-tianyuan/tianyuan-teleport-hall';
for (const [zone, rid] of Object.entries(LINGJIE_PORTAL_HUBS)) {
  if (zone === 'w-lingjie-tianyuan') continue;
  const full = `${zone}/${rid}`;
  HUB_LINKS.push([T_HALL, full], [full, T_HALL]);
}
HUB_LINKS.push(
  ['w-lingjie-mortal/outer-teleport-square', 'w-lingjie-tianyuan/tianyuan-south-gate'],
  ['w-lingjie-tianyuan/tianyuan-south-gate', 'w-lingjie-mortal/outer-teleport-square'],
  ['w-lingjie-leiming/wilderness-road-gate', 'w-lingjie-wilds/wilds-border'],
  ['w-lingjie-wilds/wilds-border', 'w-lingjie-leiming/wilderness-road-gate'],
);
export const LINGJIE_PORTAL_LINKS = Object.freeze(HUB_LINKS.map((x) => Object.freeze(x)));

export const LINGJIE_OVERVIEW_LABELS = Object.freeze({
  'w-lingjie-mortal': '風元・人族邊陲', 'w-lingjie-tianyuan': '天淵・聖島青元百造', 'w-lingjie-feiling': '飛靈・天鵬聖山',
  'w-lingjie-fengyuan-clans': '角蚩・雲城外海', 'w-lingjie-diyuan': '地淵深層七層', 'w-lingjie-leiming': '雷鳴・洗靈池',
  'w-lingjie-xuetian': '血天・天雲十三', 'w-lingjie-lingzu': '靈族・木族空魚', 'w-lingjie-wilds': '蠻荒真靈',
  'w-lingjie-guanghan': '廣寒界', 'w-lingjie-minghe': '冥河・苦靈島', 'w-lingjie-mojie': '魔界聖域前線',
  'w-lingjie-tianling': '風元・天靈妖谷', 'w-lingjie-dajin-sects': '大晉四宗駐地',
});

const REVERSE_DIR = {
  north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up',
  northeast: 'southwest', southwest: 'northeast', northwest: 'southeast', southeast: 'northwest',
  enter: 'out', out: 'enter',
};
export { REVERSE_DIR as LINGJIE_REVERSE_DIR };

export function directionBetween(a, b) {
  const dx = (b[0] ?? 0) - (a[0] ?? 0), dy = (b[1] ?? 0) - (a[1] ?? 0), dz = (b[2] ?? 0) - (a[2] ?? 0);
  if (dz) return dz > 0 ? 'up' : 'down';
  if (!dx && !dy) return null;
  const ns = dy < 0 ? 'north' : dy > 0 ? 'south' : '';
  const ew = dx < 0 ? 'west' : dx > 0 ? 'east' : '';
  return `${ns}${ew}` || null;
}

function gridLayout(ids, width, [cx, cy, cz = 0]) {
  const w = Math.max(2, width || 4);
  const rows = Math.max(1, Math.ceil(ids.length / w));
  const x0 = cx - Math.floor((w - 1) / 2);
  const y0 = cy + Math.floor((rows - 1) / 2);
  const coords = {};
  ids.forEach((id, i) => {
    coords[id] = [x0 + (i % w), y0 - Math.floor(i / w), cz];
  });
  const edges = [];
  ids.forEach((id, i) => {
    if (i === 0) return;
    const col = i % w;
    edges.push([col > 0 ? ids[i - 1] : ids[i - w], id]);
  });
  // 補上縱向鄰接：板塊成為 2D 羅盤網格，任何房皆同時有水平與垂直出口。
  ids.forEach((id, i) => {
    if (i < w || i % w === 0) return;
    if (i - w >= 0) edges.push([ids[i - w], id]);
  });
  return { coords, edges };
}

// 地淵深層：七層垂直立體迷宮（每層 2–3 房小街區，層間以 up/down 相連）。
function layeredLayout(ids, [cx, cy]) {
  const coords = {};
  const edges = [];
  const byLayer = new Map();
  let lastLayer = 1;
  for (const id of ids) {
    const layer = LINGJIE_DIYUAN_LAYERS[id] || Math.min(7, Math.max(lastLayer, 1));
    lastLayer = layer;
    if (!byLayer.has(layer)) byLayer.set(layer, []);
    byLayer.get(layer).push(id);
  }
  const layers = [...byLayer.keys()].sort((a, b) => a - b);
  for (const layer of layers) {
    const chunk = byLayer.get(layer);
    for (let j = 0; j < chunk.length; j++) {
      const col = j % 2, row = Math.floor(j / 2);
      coords[chunk[j]] = [cx + col, cy + row, -layer];
    }
    for (let j = 0; j < chunk.length; j++) {
      if (j % 2 === 1) edges.push([chunk[j - 1], chunk[j]]);
      if (j >= 2) edges.push([chunk[j - 2], chunk[j]]);
    }
  }
  for (let i = 0; i + 1 < layers.length; i++) {
    const here = byLayer.get(layers[i])[0], below = byLayer.get(layers[i + 1])[0];
    if (here && below) edges.push([here, below]);
  }
  return { coords, edges };
}

function clearLayout(layout) {
  for (const k of Object.keys(layout.coords)) delete layout.coords[k];
  layout.edges.length = 0;
}

/**
 * 套用 v1.27／v130 的 14 板塊 2D／垂直地理。回傳 roomCount（14 板塊合計 315）與 portalCount。
 * pins：v127 擴容新房的固定座標與相鄰既有房；customLayouts：v130 自訂棋盤（大晉四宗駐地）。
 */
export function applyLingjieV22Geography(byId, pins = {}, customLayouts = {}) {
  let roomCount = 0, portalCount = 0;
  for (const block of LINGJIE_BLOCKS) {
    const zone = byId.get(block.zone);
    if (!zone) throw new Error(`v2.2 geography: missing zone ${block.zone}`);
    const layout = LINGJIE_GEOGRAPHY[block.zone] || (LINGJIE_GEOGRAPHY[block.zone] = { name: block.name, coords: {}, edges: [] });
    layout.name = block.name;
    clearLayout(layout);
    const ids = Object.keys(zone.rooms || {});
    const custom = customLayouts?.[block.zone];
    if (custom) {
      for (const [rid, c] of Object.entries(custom.coords)) if (zone.rooms[rid]) layout.coords[rid] = [...c];
      for (const rid of ids) if (!layout.coords[rid]) throw new Error(`v2.2 geography: custom ${block.zone}/${rid} 未宣告座標`);
      for (const [a, b] of custom.edges || []) layout.edges.push([a, b]);
    } else {
      const pinMap = pins?.[block.zone] || {};
      const gridIds = ids.filter((rid) => !pinMap[rid]);
      const center = block.center || [0, 0, 0];
      const built = block.zone === 'w-lingjie-diyuan'
        ? layeredLayout(gridIds, center)
        : gridLayout(gridIds, GRID_WIDTH[block.zone], center);
      Object.assign(layout.coords, built.coords);
      layout.edges.push(...built.edges);
      // v127 擴容新房：寫入固定座標並接上對照表指定的既有房。
      for (const [rid, pin] of Object.entries(pinMap)) {
        if (!zone.rooms[rid]) continue;
        layout.coords[rid] = [...pin.coords];
        if (pin.link) layout.edges.push([pin.link, rid]);
      }
    }
    // 初始化每房座標與空出口／傳送陣。
    for (const rid of ids) {
      const room = zone.rooms[rid];
      const c = layout.coords[rid];
      if (!c) throw new Error(`v2.2 geography: ${block.zone}/${rid} 未宣告座標`);
      const [x, y, z = 0] = c;
      room.x = x; room.y = y; room.z = z; room.floor = z;
      room.exits = {};
      room.portals = [];
      room.block = block.zone;
      if (rid === 'spirit-gathering-tower') { room.towerFloors = 9; room.levels = 9; }
    }
    for (const rid of Object.keys(layout.coords)) if (!ids.includes(rid)) throw new Error(`v2.2 geography: ${block.zone}/${rid} 無此房`);
    for (const edge of layout.edges) {
      const [a, b] = edge;
      if (a === b) continue;
      const ra = zone.rooms[a], rb = zone.rooms[b];
      if (!ra || !rb) throw new Error(`v2.2 geography: ${block.zone} edge ${a} → ${b} 缺房`);
      const ca = layout.coords[a], cb = layout.coords[b];
      const d = directionBetween(ca, cb);
      const dr = REVERSE_DIR[d];
      if (!d || !dr) throw new Error(`v2.2 geography: ${block.zone}/${a} ↔ ${b} 無方向`);
      if (ra.exits[d] && ra.exits[d] !== `${block.zone}/${b}`) throw new Error(`v2.2 geography: ${block.zone}/${a} 出口方向重複 ${d}`);
      if (rb.exits[dr] && rb.exits[dr] !== `${block.zone}/${a}`) throw new Error(`v2.2 geography: ${block.zone}/${b} 出口方向重複 ${dr}`);
      ra.exits[d] = `${block.zone}/${b}`;
      rb.exits[dr] = `${block.zone}/${a}`;
    }
    roomCount += ids.length;
  }
  const findRaw = (full) => {
    const [zoneId, rid] = String(full).split('/');
    return { zone: byId.get(zoneId), room: byId.get(zoneId)?.rooms[rid], full };
  };
  for (const [from, to] of LINGJIE_PORTAL_LINKS) {
    const a = findRaw(from), b = findRaw(to);
    if (!a.room || !b.room) throw new Error(`v2.2 portal 缺房：${from} → ${to}`);
    if (!a.room.portals.some((p) => p.to === to)) {
      a.room.portals.push({ to, label: `傳送至${b.room.name}`, kind: 'teleport' });
      portalCount++;
    }
  }
  return { roomCount, portalCount };
}

export default LINGJIE_GEOGRAPHY;