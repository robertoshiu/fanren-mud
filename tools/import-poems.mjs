// 詩號匯入：把純文字的 poems.txt 轉成 core/content/poems.js。
// 用法：node tools/import-poems.mjs [poems.txt]
//
// poems.txt 格式：每個人物一段，段與段之間空一行。第一行是人物名字（遊戲裡顯示的名字），
// 之後每行一句詩。名字找不到或對到多個 NPC 時，可以改寫成完整 id（例如 w-pili/su-huanzhen）。
//
//   素還真
//   第一句
//   第二句
//
//   一頁書
//   第一句
//   ...
//
// 不帶參數執行時，若 poems.txt 不存在，會產生一份範本，列出所有異界裡還沒有詩號的人物。

import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const txtPath = path.resolve(process.argv[2] || path.join(ROOT, 'poems.txt'));
const outPath = path.join(ROOT, 'core/content/poems.js');

const { default: content } = await import(pathToFileURL(path.join(ROOT, 'core/content/index.js')).href);
const npcs = [];
for (const z of content.zones) for (const [lid, n] of Object.entries(z.npcs || {})) npcs.push({ id: `${z.id}/${lid}`, name: n.name, zone: z, poem: n.poem });

let text;
try {
  text = await fs.readFile(txtPath, 'utf8');
} catch {
  const blank = npcs.filter((n) => n.zone.world && !n.poem && !(n.zone.npcs[n.id.split('/')[1]].flags || []).includes('animal'));
  const tpl = blank.map((n) => `${n.name}\n`).join('\n');
  await fs.writeFile(txtPath, tpl, 'utf8');
  console.log(`已產生範本 ${path.relative(ROOT, txtPath)}，列出 ${blank.length} 個還沒有詩號的異界人物。在名字下面一行一句填入詩句，再執行一次這個指令。`);
  process.exit(0);
}

const poems = {};
const problems = [];
for (const block of text.replace(/\r/g, '').split(/\n\s*\n/)) {
  const lines = block.split('\n').map((s) => s.trim()).filter(Boolean);
  if (lines.length < 2) continue;
  const [who, ...verse] = lines;
  const hits = who.includes('/') ? npcs.filter((n) => n.id === who) : npcs.filter((n) => n.name === who);
  if (hits.length !== 1) {
    problems.push(hits.length ? `「${who}」對到多個 NPC：${hits.map((h) => h.id).join('、')}，請改寫成完整 id` : `找不到「${who}」`);
    continue;
  }
  poems[hits[0].id] = verse;
}

const body = Object.entries(poems).map(([id, v]) => `  ${JSON.stringify(id)}: [${v.map((s) => JSON.stringify(s)).join(', ')}],`).join('\n');
await fs.writeFile(outPath, `// 詩號補充檔：由 tools/import-poems.mjs 從 ${path.basename(txtPath)} 產生，也可以直接手改。
// 鍵是 NPC 的完整 id（區域id/本地id），值是詩句陣列；空陣列代表不顯示。

export default {
${body}
};
`, 'utf8');
console.log(`已寫入 ${Object.keys(poems).length} 位人物的詩號到 core/content/poems.js。`);
for (const p of problems) console.log('  略過：' + p);
