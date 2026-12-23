// 測試工具：建立世界、記憶體連線、快速建角。

import { setStrict } from '../core/optional.js';
import { createWorld } from '../core/index.js';
import { createWorld as createPureFanrenWorld } from '../core/fanren-index.js';
import { Session } from '../core/session.js';
import { MemoryStorage } from '../core/storage-memory.js';
import { strip } from '../core/text.js';
import { resolvePartnerWoman } from '../core/daemons/partner.js';

// A-03：測試環境裡被吞掉的錯誤直接丟出。
setStrict(true);

export function makeWorld(opts = {}) {
  const logs = [];
  const pure = opts.pureLingjie === true || opts.standalone === 'fanren-mud';
  const make = pure ? createPureFanrenWorld : createWorld;
  const w = make({
    storage: opts.storage || new MemoryStorage(),
    seed: opts.seed ?? 42,
    config: { cometEveryMin: 0, ceremonySec: 30, ...(opts.config || {}) },
    content: opts.content,
    // fanren-mud：隱藏／新驗收可用 makeWorld({ lingjie: true }) 預載靈界篇；預設仍延遲保持舊 823 房。
    ...(opts.lingjie === true ? { lingjie: true } : {}),
    ...(pure ? { pureLingjie: true, standalone: opts.standalone } : {}),
    logger: (...a) => logs.push(a.join(' ')),
  });
  w.logs = logs;
  return w;
}

export function makeClient(world) {
  const out = [];
  const data = [];
  const conn = {
    closed: false,
    send: (t) => out.push(t),
    data: (type, obj) => data.push({ type, obj }),
    echo() {},
    close() {
      this.closed = true;
    },
  };
  const s = new Session(world, conn);
  s.start();
  return {
    s,
    conn,
    out,
    data,
    get player() {
      return s.player;
    },
    async cmd(line) {
      out.length = 0;
      await s.input(line);
      return strip(out.join(''));
    },
    text() {
      return strip(out.join(''));
    },
    clear() {
      out.length = 0;
    },
  };
}

export async function newChar(world, id = 'tester', name = '測試者', gift = '20 20 20 20', origin = '2') {
  const c = makeClient(world);
  await c.cmd(id);
  await c.cmd('y');
  if (!world.storage.passwordless) {
    await c.cmd('abcde');
    await c.cmd('abcde');
  }
  await c.cmd(name);
  await c.cmd('1');
  await c.cmd(gift);
  await c.cmd('y');
  // 預設 2＝舊星團平民（既有測試不變）；靈界篇可用 '5 wind'／'6' 等直接走新創角選項。
  await c.cmd(origin);
  return c;
}

export function goto(world, p, roomId) {
  world.d.move.teleport(p, world.room(roomId));
}

// 推進世界直到條件成立（或超時）
export function until(world, cond, maxSeconds = 600) {
  for (let i = 0; i < maxSeconds * 4; i++) {
    if (cond()) return true;
    world.pulse();
  }
  return cond();
}

// S-01：走完結侶流程（親至其所在地、好感滿、備同心結）後下 dualcult，再回到原處。
export async function befriend(world, c, name) {
  const p = c.player;
  const def = resolvePartnerWoman(name, p);
  const back = p.room()?.id;
  if (def) {
    goto(world, p, world.d.partner.homeRoom(def));
    const s = world.d.partner.ensure(p);
    s.affinity ||= {};
    s.affinity[def.personId] = 100;
    if (world.protos.has('common/tongxin-jie')) world.clone('common/tongxin-jie').moveTo(p);
  }
  const out = strip(await c.cmd(`dualcult ${name}`));
  if (def && back) goto(world, p, back);
  return out;
}
