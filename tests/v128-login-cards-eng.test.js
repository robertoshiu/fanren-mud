import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { makeWorld } from './helpers.js';
import { SANJIE_SIM_SECTS, SANJIE_SIM_MEMBERS } from '../core/content/sanjie-sim.js';

const HTML = new URL('../web/fanren.html', import.meta.url);

test('v128 登入頁三界卡片與文案對齊現行疆域（13 區 246 房／14 區 315 房／16 區 373 房，三界 43 區 934 房）', async () => {
  const html = await fs.readFile(HTML, 'utf8');
  assert.match(html, /下〈人界〉13 區 246 房/);
  assert.match(html, /中〈靈界〉14 區 315 房/);
  assert.match(html, /上〈仙界〉16 區 373 房/);
  assert.match(html, /三界 43 區・934 房：人界 13 區 246 房／靈界 14 區 315 房／仙界 16 區 373 房/);
  assert.match(html, /<strong>13 區 246 房<\/strong>/);
  assert.match(html, /<strong>14 區 315 房<\/strong>/);
  assert.match(html, /<strong>16 區 373 房<\/strong>/);
  assert.match(html, /三界 43 區・934 房（人界 13 區 246 房／靈界 14 區 315 房／仙界 16 區 373 房）/);
  assert.match(html, /fanren-mud・人界 246 房／靈界 315 房／仙界 373 房/);
  // reset 對話框三界說明
  assert.match(html, /上〈仙界〉16 板塊 373 房（L2027 真仙直通）／中〈靈界〉14 板塊 315 房（L1–L2026）／下〈人界〉13 板塊 246 房 2D 羅盤/);
  // v129：總覽按鈕 title 改通用文案（client.js 依當前位面總覽圖動態切換「切換人界／靈界／仙界總覽圖（N 大板塊）」）。
  assert.match(html, /title="切換板塊總覽圖"/);
  // 不得殘留舊數字
  for (const stale of ['9 區 168 房', '11 區 234 房', '11 區 200 房', '12 區 287 房', '16 區 369 房', '39 區', '856 房', '369 房', '287 房', '36 區', '771 房', '8 板塊 205 房', '9 板塊 168 房', '八板塊', '12 板塊 287', '11 板塊 200']) {
    assert.equal(html.includes(stale), false, `登入頁不得再出現舊文案「${stale}」`);
  }
});

test('v128 session 三界星圖提示對齊現行疆域', async () => {
  const src = await fs.readFile(new URL('../core/session.js', import.meta.url), 'utf8');
  assert.match(src, /上：仙界 16 板塊 373 房／中：靈界 14 板塊 315 房／下：人界 13 板塊 246 房 2D 羅盤/);
  assert.equal(src.includes('靈界 8 板塊 205 房'), false);
  assert.equal(src.includes('靈界 12 板塊 287 房'), false);
  assert.equal(src.includes('人界 9 板塊 168 房'), false);
  assert.equal(src.includes('人界 11 板塊 200 房'), false);
});

test('v128 三界 64 門派 234 位模擬玩家 eng 全三界唯一（跨界不再重名）', () => {
  assert.equal(SANJIE_SIM_SECTS.length, 65);
  assert.equal(SANJIE_SIM_MEMBERS.length, 237);
  const all = SANJIE_SIM_SECTS.flatMap((s) => s.members.map((m) => ({ sect: s.id, realm: s.realm, key: m.key, eng: m.eng, name: m.name })));
  const engCount = new Map();
  for (const m of all) engCount.set(m.eng, (engCount.get(m.eng) || 0) + 1);
  const dups = [...engCount.entries()].filter(([, n]) => n > 1);
  assert.deepEqual(dups, [], `eng 不得重名：${JSON.stringify(dups)}`);
  assert.equal(engCount.size, 237, '234 位 eng 全唯一');
  // 曾撞名的兩組：rj-xiaoji／lj-xiaoji、rj-dayan／lj-dayan 現分屬不同前綴
  for (const [rj, lj] of [['rj-xiaoji', 'lj-xiaoji'], ['rj-dayan', 'lj-dayan']]) {
    const a = SANJIE_SIM_SECTS.find((s) => s.id === rj); const b = SANJIE_SIM_SECTS.find((s) => s.id === lj);
    assert.ok(a && b, `${rj}／${lj} 存在`);
    const ea = new Set(a.members.map((m) => m.eng)); const eb = new Set(b.members.map((m) => m.eng));
    for (const e of ea) assert.equal(eb.has(e), false, `${rj}／${lj} eng 不重疊：${e}`);
  }
  // 靈界舊 eng 維持原樣（相容），非靈界加門派前綴
  const lj = SANJIE_SIM_SECTS.find((s) => s.id === 'lj-tianyuan-outer');
  assert.ok(lj.members.every((m) => /^tianyuanouter\d$/.test(m.eng)), `靈界 eng 格式維持：${lj.members.map((m) => m.eng).join(',')}`);
  const rj = SANJIE_SIM_SECTS.find((s) => s.id === 'rj-xiaoji');
  assert.ok(rj.members.every((m) => /^rjxiaoji\d$/.test(m.eng)), `人界 eng 加 rj 前綴：${rj.members.map((m) => m.eng).join(',')}`);
  const xj = SANJIE_SIM_SECTS.find((s) => s.id === 'xian-zhulong');
  assert.ok(xj.members.every((m) => /^xianzhulong\d$/.test(m.eng)), `仙界 eng 加 xian 前綴：${xj.members.map((m) => m.eng).join(',')}`);
});

test('v128 三界世界模擬玩家原型 alias（eng／eng sim）無重複、validate 乾淨', () => {
  const w = makeWorld({ pureLingjie: true });
  assert.equal(w.d.sim.all().length, 237);
  const protos = [...w.protos.values()].filter((p) => p.sim && String(p.id).startsWith('sim/'));
  assert.equal(protos.length >= 237, true, `sim 原型數 ${protos.length}`);
  const aliasSeen = new Map();
  for (const p of protos) {
    for (const id of p.ids || []) {
      if (!id || id === p.name || id === 'sim' || id === '模擬玩家') continue;
      const prev = aliasSeen.get(id);
      assert.equal(prev, undefined, `sim alias 重名「${id}」：${prev} 與 ${p.id}`);
      aliasSeen.set(id, p.id);
    }
  }
  assert.deepEqual(w.validate(), []);
});
