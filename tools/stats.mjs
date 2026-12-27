// D-01：README、package.json、登入頁的數字由世界內容算出。
//   node tools/stats.mjs          重寫各檔的數字
//   node tools/stats.mjs --check  有過期數字就以非零碼結束（測試用）
import fs from 'node:fs';
import { createWorld } from '../core/fanren-index.js';
import { MemoryStorage } from '../core/storage-memory.js';
import { worldStats } from '../core/stats.js';

const root = new URL('../', import.meta.url);
const read = (p) => fs.readFileSync(new URL(p, root), 'utf8');

export function statTargets(s) {
  const summary = `三界 ${s.zones} 區 ${s.rooms} 房（人界 ${s.rj_zones} 區 ${s.rj_rooms} 房／靈界 ${s.lj_zones} 區 ${s.lj_rooms} 房／仙界 ${s.xj_zones} 區 ${s.xj_rooms} 房）、${s.sects} 個師門（人 ${s.rj_sects}／靈 ${s.lj_sects}／仙 ${s.xj_sects}）、${s.sims} 位模擬修士`;
  return {
    'README.md': (text) => text.replace(/(<!-- stats:start -->\n)[\s\S]*?(\n<!-- stats:end -->)/, `$1現況：${summary}。$2`),
    'package.json': (text) => text.replace(/"description": "[^"]*"/, `"description": "凡人修仙傳 fanren-mud：零第三方相依的修仙文字 MUD，${summary}"`),
    'web/fanren.html': (text) => text
      .replace(/<b data-stat="([a-z_]+)">\d[\d,]*<\/b>/g, (m, k) => (k in s ? `<b data-stat="${k}">${s[k].toLocaleString('en-US')}</b>` : m))
      .replace(/三界 \d+ 區・[\d,]+ 房/g, `三界 ${s.zones} 區・${s.rooms.toLocaleString('en-US')} 房`)
      .replace(/(人界〉? ?)\d+ (區|板塊) \d+ 房/g, `$1${s.rj_zones} $2 ${s.rj_rooms} 房`)
      .replace(/(靈界〉? ?)\d+ (區|板塊) \d+ 房/g, `$1${s.lj_zones} $2 ${s.lj_rooms} 房`)
      .replace(/(仙界〉? ?)\d+ (區|板塊) \d+ 房/g, `$1${s.xj_zones} $2 ${s.xj_rooms} 房`)
      .replace(new RegExp(`<strong>${s.rj_zones} 區 \\d+ 房</strong>`), `<strong>${s.rj_zones} 區 ${s.rj_rooms} 房</strong>`)
      .replace(new RegExp(`<strong>${s.lj_zones} 區 \\d+ 房</strong>`), `<strong>${s.lj_zones} 區 ${s.lj_rooms} 房</strong>`)
      .replace(new RegExp(`<strong>${s.xj_zones} 區 \\d+ 房</strong>`), `<strong>${s.xj_zones} 區 ${s.xj_rooms} 房</strong>`)
      .replace(/人界 \d+ 房／靈界 \d+ 房／仙界 \d+ 房/g, `人界 ${s.rj_rooms} 房／靈界 ${s.lj_rooms} 房／仙界 ${s.xj_rooms} 房`),
  };
}

export async function computeStats() {
  const w = createWorld({ storage: new MemoryStorage(), seed: 1 });
  return worldStats(w);
}

export async function staleFiles({ write = false } = {}) {
  const stats = await computeStats();
  const stale = [];
  for (const [file, apply] of Object.entries(statTargets(stats))) {
    const before = read(file);
    const after = apply(before);
    if (after === before) continue;
    stale.push(file);
    if (write) fs.writeFileSync(new URL(file, root), after);
  }
  return stale;
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const check = process.argv.includes('--check');
  const stale = await staleFiles({ write: !check });
  console.log(stale.length ? `${check ? '過期' : '已更新'}：${stale.join('、')}` : '數字皆為最新。');
  process.exit(check && stale.length ? 1 : 0);
}
