// 自寫小型打包器：把純靈界單機入口 web/local-fanren.js 與它引用的 core 模組包成函式作用域，
// 連同三界星圖外殼（web/fanren.html＋client.css／client.js＋fanren-login.css／fanren-login.js）內嵌成獨立的 dist/fanren-mud.html（不輸出、不覆寫原版 fss-mud.html）。
// 只支援本專案用到的 ESM 寫法：import {a, b as c} / import X / import * as N、export default、export function|class|const|let、export { a, b }。

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');

function parseClause(clause) {
  clause = clause.trim();
  const out = { def: null, ns: null, named: [] };
  const ns = clause.match(/^\*\s+as\s+(\w+)$/);
  if (ns) {
    out.ns = ns[1];
    return out;
  }
  const brace = clause.match(/\{([\s\S]*)\}/);
  const before = clause.replace(/\{[\s\S]*\}/, '').replace(/,\s*$/, '').trim();
  if (before) out.def = before.replace(/,$/, '').trim();
  if (brace) {
    for (const part of brace[1].split(',').map((s) => s.trim()).filter(Boolean)) {
      const m = part.match(/^(\w+)(?:\s+as\s+(\w+))?$/);
      if (!m) throw new Error(`看不懂的 import：${part}`);
      out.named.push([m[1], m[2] || m[1]]);
    }
  }
  return out;
}

export function transform(src, file, resolve) {
  const deps = [];
  const exportsList = [];
  let code = src.replace(/^\uFEFF/, '').replace(/^import\s+([\s\S]*?)\s+from\s+'([^']+)';?[ \t]*$/gm, (_, clause, spec) => {
    const target = resolve(spec);
    deps.push(target);
    const c = parseClause(clause);
    const lines = [];
    const req = `__require(${JSON.stringify(target)})`;
    if (c.ns) lines.push(`const ${c.ns} = ${req};`);
    if (c.def) lines.push(`const ${c.def} = ${req}.default;`);
    if (c.named.length) lines.push(`const { ${c.named.map(([a, b]) => (a === b ? a : `${a}: ${b}`)).join(', ')} } = ${req};`);
    return lines.join(' ');
  });
  if (/^import\s/m.test(code)) throw new Error(`${file} 有打包器看不懂的 import`);
  code = code.replace(/^export\s+default\s+/gm, '__exports.default = ');
  code = code.replace(/^export\s+((?:async\s+)?function\*?|class|const|let)\s+(\w+)/gm, (_, kw, name) => {
    exportsList.push([name, name]);
    return `${kw} ${name}`;
  });
  code = code.replace(/^export\s*\{([^}]*)\};?[ \t]*$/gm, (_, list) => {
    for (const part of list.split(',').map((s) => s.trim()).filter(Boolean)) {
      const m = part.match(/^(\w+)(?:\s+as\s+(\w+))?$/);
      exportsList.push([m[1], m[2] || m[1]]);
    }
    return '';
  });
  if (/^export\s/m.test(code)) throw new Error(`${file} 有打包器看不懂的 export`);
  const getters = exportsList.map(([local, name]) => `Object.defineProperty(__exports, ${JSON.stringify(name)}, { enumerable: true, get: () => ${local} });`).join('\n');
  return { code: `${code}\n${getters}`, deps };
}

export async function bundle(entry) {
  const mods = new Map();
  async function visit(abs) {
    const key = rel(abs);
    if (mods.has(key)) return key;
    mods.set(key, null);
    const src = await fs.readFile(abs, 'utf8');
    const resolve = (spec) => {
      if (!spec.startsWith('.')) throw new Error(`${key} 引用了外部模組 ${spec}，單機版不支援`);
      return rel(path.resolve(path.dirname(abs), spec));
    };
    const { code, deps } = transform(src, key, resolve);
    mods.set(key, code);
    for (const d of deps) await visit(path.join(ROOT, d));
    return key;
  }
  const entryKey = await visit(path.join(ROOT, entry));
  let out = '(function () {\n"use strict";\nconst __defs = {}, __cache = {};\n';
  out += 'function __require(id) { if (__cache[id]) return __cache[id]; const e = (__cache[id] = {}); __defs[id](e, __require); return e; }\n';
  for (const [key, code] of mods) out += `__defs[${JSON.stringify(key)}] = function (__exports, __require) {\n${code}\n};\n`;
  out += `__require(${JSON.stringify(entryKey)});\n})();\n`;
  return entry.replaceAll('\\', '/').endsWith('web/local-fanren.js') ? sanitizePureArtifact(out) : out;
}

// 純靈界交付檔防護層：共用核心為 fss-mud 保留舊世界相容分支（法提瑪／MH／式神／舊主線／星團文案）。
// 純靈界入口已在執行期停用那些模組與指令；打包時再把未達到的 legacy 分支、註解中的舊世界識別一併中性化，
// 確保 dist/fanren-mud.html 本身不夾帶舊星團／FSS 字樣。只作用於純靈界單檔，不改原始碼與 fss-mud。
const PURE_ARTIFACT_REPLACEMENTS = [
  ['fss-fanren-ascend-jade', 'fanren-ascend-jade'],
  ['fss-mud', 'fanren-mud'],
  ['FSS_LOCAL', 'FANREN_LOCAL'],
  [/fatima/gi, 'legacyCompanion'],
  [/mecha(?![a-z])/gi, 'legacyArmor'],
  [/mech(?![a-z])/gi, 'legacyArmor'],
  [/shikigami/gi, 'legacySpirit'],
  [/wuxia/gi, 'legacyMartial'],
  [/weilu/gi, 'legacyResume'],
  [/comet/gi, 'legacyTide'],
  [/destination/g, 'dest'],
  [/\bnations?\b/gi, 'legacyClan'],
  [/mh/gi, '舊靈械'],
  // 純靈界 bundle 內 shared realms 仍帶有的人界他派死資料：成熟成品不應保留他派藝術 id。
  // 七門本脈繼承（青元／辟邪／大庚／太一／寒髓／大衍／梵聖）不在此列，因為它們是靈界專屬傳承。
  ['wuxing-wanfa', 'legacyFiveArt'],
  ['yuling-qushou', 'legacyBeastArt'],
  ['lingchong-peiyu', 'legacyBugArt'],
  ['xueling-dafa', 'legacyBloodArt'],
  ['yinlv-shenshi', 'legacySoundArt'],
  ['moyan-zhenhuo', 'legacyFlameArt'],
  ['huayi-shengong', 'legacyWillArt'],
  ['liuji-zhenmo', 'legacySixArt'],
  [/baimai-lianbao(?!-jue)/g, 'legacyVesselArt'],
  ['hongfen-kulou', 'legacyBoneArt'],
  ['wanjian-guiyi', 'legacySwordArt'],
  [/sunv-lunhui(?!-jue)/g, 'legacyMoonArt'],
  [/FSS/g, 'LEGACY'],
  ['究加太陽星團', '靈界'],
  ['星團幣', '靈石'],
  ['星團法', '青冥衛'],
  ['星團', '靈界'],
  ['星墜村', '靈界'],
  ['星墜', '靈界'],
  ['萬界星門', '傳送樞紐'],
  ['星門', '傳送陣'],
  ['王都', '天淵城'],
  ['法提瑪', '舊識'],
  ['式神', '靈寵'],
  ['機甲', '傀儡'],
  ['彗星碎晶', '靈汐晶'],
  ['彗星', '靈潮'],
  ['史坦德', '靈界'],
  ['伊斯塔', '靈界'],
  ['究加', '靈界'],
  ['格利斯', '天淵'],
  ['德爾塔', '天淵'],
  ['費摩爾', '魔界'],
  ['異界', '外域'],
  ['武俠', '武道'],
  ['韋小寶', '舊卷'],
  ['國戰', '會盟'],
  ['KOK', '古宗'],
];
export function sanitizePureArtifact(text) {
  let out = text;
  for (const [from, to] of PURE_ARTIFACT_REPLACEMENTS) {
    out = typeof from === 'string' ? out.replaceAll(from, to) : out.replace(from, to);
  }
  return out;
}

// 產生獨立的 fanren-mud.html 內容（Node 測試可直接呼叫，不寫檔）。
// 外殼 web/fanren.html 內嵌：純靈界單機引擎（web/local-fanren.js 打包）、client.css、client.js、
// 三界星圖登入舞台（web/fanren-login.css／web/fanren-login.js）與 icon；全部固定 LF。
export async function buildFanrenPage() {
  // 純靈界交付檔固定使用 LF，確保 Windows 工作區、Linux Actions runner 與 git blob 位元組一致。
  const js = (await bundle('web/local-fanren.js')).replace(/\r\n/g, '\n');
  const read = async (f) => (await fs.readFile(path.join(ROOT, f), 'utf8')).replace(/\r\n/g, '\n');
  const [html, css, rawClient, icon, loginCss, loginJs] = await Promise.all([
    read('web/fanren.html'), read('web/client.css'), read('web/client.js'), read('web/icon.svg'),
    read('web/fanren-login.css'), read('web/fanren-login.js'),
  ]);
  // 客戶端只做最小命名空間轉換：純靈界版使用 fanren-mud: 儲存與 window.FANREN_LOCAL，不碰 fss-mud 存檔。
  const client = rawClient.replaceAll('FSS_LOCAL', 'FANREN_LOCAL').replaceAll('fss-mud', 'fanren-mud');
  const safe = (s) => s.replace(/<\/script/gi, '<\\/script');
  const iconUri = `data:image/svg+xml,${encodeURIComponent(icon.trim())}`;
  const page = html
    .replace('<link rel="stylesheet" href="client.css">', () => `<style>\n${css}\n</style>`)
    .replace('<link rel="stylesheet" href="fanren-login.css">', () => `<style>\n${loginCss}\n</style>`)
    .replace('<link rel="icon" href="icon.svg" type="image/svg+xml">', () => `<link rel="icon" href="${iconUri}" type="image/svg+xml">`)
    .replace('<script src="client.js"></script>', () => `<script>\n${safe(js)}\n</script>\n<script>\n${safe(client)}\n</script>`)
    .replace('<script src="fanren-login.js"></script>', () => `<script>\n${safe(loginJs)}\n</script>`);
  if (page.includes('src="client.js"') || page.includes('href="client.css"')
    || page.includes('src="fanren-login.js"') || page.includes('href="fanren-login.css"')) {
    throw new Error('內嵌失敗：fanren.html 的標籤和打包器預期的不一樣');
  }
  return sanitizePureArtifact(page);
}

async function main() {
  const page = await buildFanrenPage();
  const dist = path.join(ROOT, 'dist');
  await fs.mkdir(dist, { recursive: true });
  // 只寫獨立的 fanren-mud.html；原版 fss-mud.html 是另一個交付檔，建置流程不觸碰、不混入。
  await fs.writeFile(path.join(dist, 'fanren-mud.html'), page, 'utf8');
  console.log(`已輸出獨立的 dist/fanren-mud.html（${(page.length / 1024).toFixed(0)} KB）；未改動 dist/fss-mud.html`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
