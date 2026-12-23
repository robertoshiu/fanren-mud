// 產生 core/content/biomes.js：每間房的地貌與前景地標。先依房名與旗標粗分，再套用下方人工指定。
// 已人工確認的板塊列在 REVIEWED；其餘為初稿，校正時把正確值加進 MANUAL 後重跑：node tools/gen-biomes.mjs
import fs from 'node:fs/promises';
import { createWorld } from '../core/fanren-index.js';
import { MemoryStorage } from '../core/storage-memory.js';
import { BIOMES, FEATURES } from '../core/content/biome-types.js';

const REVIEWED = ['w-renjie-jingzhou'];
const MANUAL = {
  'w-renjie-jingzhou': {
    'qixuan-outer-court': 'sect gate', 'luori-cliff': 'mountain peak', 'shenshou-garden': 'grove tree', 'shenshou-chamber': 'cave cave',
    'caixia-path': 'mountain tree', 'jiayuan-south-street': 'town market', 'mo-mansion': 'town hall', 'tainan-gate': 'town gate',
    'tainan-market': 'town market', 'wanbao-tower': 'town tower', 'yanjia-outer-post': 'steppe gate', 'yueguo-post': 'altar altar',
    'xi-country-gate': 'town gate', 'xi-country-street': 'town market', 'xi-country-clan-hall': 'town hall', 'xi-country-market': 'town market',
    'xi-country-ferry': 'water boat', 'xi-country-bamboo-forest': 'grove tree', 'yue-country-old-road': 'steppe -', 'yue-country-fort': 'mountain gate',
    'yue-country-village': 'grove hall', 'yue-country-herb-field': 'grove -', 'yue-country-sword-school': 'town hall', 'yue-country-spirit-vein': 'mountain peak',
    'yue-country-ancestral-tower': 'sect tower', 'yue-country-hidden-cave': 'cave cave', 'shenshou-inner-sanctum': 'cave hall', 'yelang-yard': 'steppe gate',
    'qinye-temple': 'mountain hall', 'shenshou-herb-deep': 'grove tree', 'jiayuan-mo-pavilion': 'town hall',
  },
};
// 先特殊後一般
const BIOME_RULES = [
  ['volcano', /火山|熔|岩漿|火池|焚天|赤融|炎/], ['ice', /冰|雪|寒|霜|極北/], ['void', /虛空|星海|星河|裂隙|空間節點|節點|暴風眼|星辰/],
  ['demon', /魔|血|冥|鬼|陰|煞|骨|屍/], ['altar', /壇|陣|祭|傳送|接引|飛昇|法台/], ['water', /海|島|礁|灣|河|湖|潭|池|澤|渡|港|船|溪|泉|瀑|水/],
  ['cave', /洞|窟|室|礦|獄|淵|窖|地宮|密|墓|塔底|隧|迷廊/], ['town', /坊|市|城|街|鎮|客棧|樓|鋪|驛|寮|村|館|店|茶/],
  ['grove', /林|園|田|谷|樹|花|草|竹|藥|藤/], ['steppe', /漠|草原|沙|荒|原|營|戰場|哨|校場/], ['mountain', /山|崖|峰|嶺|道|徑|坡|路|關|台|坪/],
  ['sect', /殿|宮|門|宗|堂|庭|院|府|塔|觀|寺|閣|廳|廊|祠/],
];
const FEATURE_RULES = [
  ['altar', /壇|陣|祭|傳送|接引/], ['tower', /塔|樓/], ['bridge', /橋/], ['market', /坊|市|街|客棧|鋪|店|茶/], ['gate', /門|關|口|哨|驛/],
  ['hall', /殿|宮|堂|閣|府|院|廳|館|祠|觀|寺|庭/], ['boat', /渡|港|船|海|航/], ['cave', /洞|窟|室|礦|淵|獄/], ['tree', /林|園|樹|竹|藥|花|谷/], ['peak', /崖|峰|嶺|山/],
];

const w = createWorld({ storage: new MemoryStorage({ passwordless: true }), logger() {} });
// 校正用：node tools/gen-biomes.mjs --dump 〈區代號〉，列出每房的名稱、目前標註與敘述；不寫檔。
const dump = process.argv.indexOf('--dump');
if (dump > 0 && !w.zones.has(process.argv[dump + 1])) {
  const n = {};
  for (const r of w.rooms.values()) n[r.zone] = (n[r.zone] || 0) + 1;
  for (const [z, c] of Object.entries(n)) console.log(`${z}　${w.zones.get(z)?.name}　${c} 房${REVIEWED.includes(z) ? '　已確認' : ''}`);
  process.exit(0);
}
const zones = {};
const unknown = [];
for (const r of [...w.rooms.values()].sort((a, b) => (a.id < b.id ? -1 : 1))) {
  const [zone, key] = [r.zone, r.id.split('/')[1]];
  const manual = MANUAL[zone]?.[key];
  let b, f;
  if (manual) [b, f] = manual.split(' ');
  else {
    // 房名多為「門派＋地點」，以結尾的地點優先
    const tail = r.name.slice(-3);
    b = BIOME_RULES.find(([, re]) => re.test(tail))?.[0] || BIOME_RULES.find(([, re]) => re.test(r.name))?.[0];
    f = FEATURE_RULES.find(([, re]) => re.test(tail))?.[0] || '-';
    if (!b) { unknown.push(`${r.id} ${r.name}`); b = r.has('city') ? 'town' : r.has('indoor') ? 'cave' : 'mountain'; }
  }
  if (!BIOMES.includes(b) || (f !== '-' && !FEATURES.includes(f))) throw new Error(`${r.id} 地貌不合法：${b} ${f}`);
  if (dump > 0 && zone === process.argv[dump + 1]) console.log(`${key}　${r.name}　${b} ${f}${manual ? '（人工）' : ''}${r.has('indoor') ? '　室內' : ''}\n    ${String(r.long || r.desc || '').replace(/\{[^}]*\}/g, '').replace(/\s+/g, ' ').slice(0, 150)}`);
  (zones[zone] ||= {})[key] = BIOMES.indexOf(b).toString(36) + (f === '-' ? '-' : FEATURES.indexOf(f).toString(36));
}
if (dump > 0) process.exit(0);
const lines = Object.entries(zones).map(([z, rooms]) => {
  const by = {};
  for (const [k, c] of Object.entries(rooms)) (by[c] ||= []).push(k);
  return `  '${z}': '${Object.entries(by).map(([c, ks]) => `${c}:${ks.join(',')}`).join(';')}',`;
});
await fs.writeFile(new URL('../core/content/biomes.js', import.meta.url), `// 由 tools/gen-biomes.mjs 產生，請勿手改。格式：板塊 → 「地貌碼＋地標碼:房間,房間;…」，代碼見 biome-types.js。
// 已人工確認：${REVIEWED.join('、')}；其餘為依房名粗分的初稿。
export const REVIEWED_ZONES = Object.freeze(${JSON.stringify(REVIEWED)});
export const ROOM_BIOMES = Object.freeze({
${lines.join('\n')}
});
`);
console.log(`已寫入 ${w.rooms.size} 房；${unknown.length} 房名稱判不出地貌，暫用預設`);
if (process.argv.includes('--list')) console.log(unknown.join('\n'));
