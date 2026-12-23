// 可達性檢查 9.1：內容完整性（規格書 S-02、S-03、U-01）。由 tests/playability.test.js 載入。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { makeWorld, newChar, goto } from '../helpers.js';
import { strip } from '../../core/text.js';

export const PURE = { pureLingjie: true, seed: 909 };
let shared = null;
export const world = () => (shared ||= makeWorld(PURE));

const read = (f) => fs.readFile(new URL(`../../${f}`, import.meta.url), 'utf8');
const npcs = (w) => [...w.protos.values()].filter((p) => p.kind === 'npc');

test('9.1 內容掛載沒有任何失敗紀錄', () => {
  const w = world();
  assert.deepEqual(w.logs.filter((l) => /失敗|錯誤/.test(l)), []);
  assert.deepEqual(w.validate(), []);
});

test('9.1 房間生成、出口、掉落、配裝、貨架引用的物品與 NPC 全部存在', () => {
  const w = world();
  const missing = [];
  const need = (zone, ref, where) => {
    if (ref && !w.protos.has(w.resolveId(zone, ref))) missing.push(`${where} → ${ref}`);
  };
  for (const room of w.rooms.values()) {
    for (const to of Object.values(room.exits || {})) if (!w.room(to)) missing.push(`${room.id} 出口 → ${to}`);
    for (const s of room.spawns || []) need(room.zone, s.id, `${room.id} 生成`);
  }
  for (const p of npcs(w)) {
    for (const d of p.drops || []) need(p.zone, d?.item || d, `${p.id} 掉落`);
    for (const ref of [p.weapon, ...(p.wear || []), ...(p.shop?.sells || [])]) need(p.zone, ref, `${p.id}`);
  }
  assert.deepEqual(missing.slice(0, 20), []);
});

test('9.1 NPC protoId 一律是 <區域>/<名稱>，畫面不會出現 look undefined', () => {
  const w = world();
  assert.deepEqual(npcs(w).filter((p) => !/^[^/]+\/[^/]+$/.test(p.id)).map((p) => p.id), []);
});

test('9.1 原型只含已知欄位（asks 等讀不到的欄位會擋下）', () => {
  const known = new Set(['id', 'zone', 'kind', 'name', 'title', 'ids', 'gender', 'level', 'flags', 'rank', 'skills', 'enable', 'wear', 'weapon',
    'abilities', 'attackMsgs', 'parryMsgs', 'drops', 'carry', 'desc', 'ask', 'master', 'shop', 'chat', 'gold', 'poem', 'mh', 'rankTitle',
    'sim', 'poisonOnHit', 'maxHp', 'hp', 'neili', 'sect', 'sectRole', 'family', 'force', 'key', 'aliases']);
  const unknown = new Map();
  // 底線開頭的是內容版本標記；其餘欄位要列在清單裡。
  for (const p of npcs(world())) for (const k of Object.keys(p)) if (!k.startsWith('_') && !known.has(k)) unknown.set(k, p.id);
  assert.deepEqual([...unknown], []);
});

test('9.1 具名 NPC 詢問來歷都有專屬內容', () => {
  const w = world();
  const bad = [];
  const seen = new Map();
  for (const p of npcs(w)) {
    if ((p.flags || []).some((f) => ['animal', 'mob', 'trial'].includes(f)) || p._v124) continue;
    const key = Object.keys(p.ask || {}).find((k) => k.split('|').includes('來歷'));
    if (!key) { bad.push(p.id); continue; }
    seen.set(p.ask[key], [...(seen.get(p.ask[key]) || []), p.name]);
  }
  assert.deepEqual(bad.slice(0, 10), []);
  const dup = [...seen.values()].filter((names) => new Set(names).size > 1);
  assert.deepEqual(dup.slice(0, 5), [], '不同人物不應回答同一段來歷');
});

test('9.1 ask 回答後列出可點的話題；只打 ask 〈對象〉 也列得出來', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'vasktopic', '問話客', '20 20 20 20', '1');
  const p = c.player;
  const room = w.room('w-renjie-jingzhou/shenshou-herb-keeper') || [...w.rooms.values()].find((r) => r.livings().some((l) => l.protoId === 'w-renjie-jingzhou/shenshou-herb-keeper'));
  goto(w, p, room.id);
  c.out.length = 0;
  await c.s.input('ask 神手谷採藥童');
  assert.match(c.out.join(''), /\{LINK=ask [^|]+ about 來歷\|cmd\}/);
  assert.match(strip(await c.cmd('ask 神手谷採藥童 about 來歷')), /神手谷採藥童/);
});

test('9.1 前端與畫面連結用到的指令都存在且未被封鎖', async () => {
  const w = world();
  const sources = [await read('web/client.js'), await read('web/fanren.html')];
  const words = new Set();
  for (const src of sources) {
    for (const m of src.matchAll(/(?:send|act)\(\s*[`'"]([a-z]+)\b/g)) words.add(m[1]);
    for (const m of src.matchAll(/\[\s*'[^'\n]*',\s*[`']([a-z]+)[ `'$]/g)) words.add(m[1]);
    for (const m of src.matchAll(/data-cmd="([a-z]+)\b/g)) words.add(m[1]);
  }
  // 不是指令的字串：分頁代號、按鈕模式、面板名稱。
  const notCommands = new Set(['all', 'weapon', 'armor', 'consumable', 'manual', 'walk', 'confirm', 'cancel', 'renjie', 'lingjie', 'xianjie', 'joined', 'main', 'sect', 'bounty', 'story',
    // 清單字串：兵器類別、裝備部位、手勢事件、出身代號。
    'blade', 'offhand', 'gesturechange', 'xian',
    // 多人版專用按鈕（client.js 以 window.FSS_LOCAL 判斷，單機版不顯示）。
    'tell', 'swear']);
  assert.match(sources[0], /window\.FSS_LOCAL \? \[\] : \[\['私聊/, '單機版不顯示私聊／結拜按鈕');
  const missing = [...words].filter((x) => !w.cmds.has(x) && !notCommands.has(x) && !['n', 's', 'e', 'w', 'u', 'd', 'ne', 'nw', 'se', 'sw', 'north', 'south', 'east', 'west', 'up', 'down'].includes(x));
  assert.deepEqual(missing, []);
  assert.ok(words.size > 30, `掃到 ${words.size} 個指令`);
});

test('S-02 掌門在正確房間；L1 出身房三步內沒有高等掌門；拜師要達門檻', async () => {
  const w = makeWorld(PURE);
  for (const start of ['w-renjie-jingzhou/qixuan-outer-court', 'w-lingjie-mortal/border-town']) {
    let frontier = [start];
    const seen = new Set(frontier);
    for (let i = 0; i < 3; i++) {
      frontier = frontier.flatMap((id) => Object.values(w.room(id).exits)).filter((id) => w.room(id) && !seen.has(id));
      frontier.forEach((id) => seen.add(id));
    }
    for (const id of seen) for (const l of w.room(id).livings()) {
      const min = w.protos.get(l.protoId)?.master?.minLevel || 0;
      assert.ok(!(l.master && min > 60 && (l.level || 0) > 60), `${id} 有高等掌門 ${l.name}`);
    }
  }
  const c = await newChar(w, 'vbailow', '低階弟子', '20 20 20 20', '3');
  const p = c.player;
  const master = [...w.protos.values()].find((x) => x.kind === 'npc' && x.id.endsWith('/lj-jumo-master'));
  const room = [...w.rooms.values()].find((r) => (r.spawns || []).some((s) => s.id === master.id));
  goto(w, p, room.id);
  const out = strip(await c.cmd(`bai ${master.name}`));
  assert.match(out, /需 L\d+/);
  assert.equal(p.families?.['凡人修仙傳・靈界篇'], undefined);
});
