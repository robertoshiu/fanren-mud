// 單機存檔保護：分頁擁有權、滾動備份、毀損與版本過新、空間不足。
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSaveGuard, OWNER_STALE_MS, BACKUP_GAP_MS, BACKUP_KEEP } from '../web/save-guard.js';
import { SAVE_SCHEMA } from '../core/save-schema.js';

const P = 'fanren-mud:';
function fakeStore(limit = Infinity) {
  const m = new Map();
  const size = () => [...m].reduce((n, [k, v]) => n + k.length + v.length, 0);
  return {
    map: m, limit,
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    removeItem: (k) => m.delete(k),
    setItem(k, v) {
      const before = m.get(k);
      m.set(k, String(v));
      if (size() > this.limit) { if (before === undefined) m.delete(k); else m.set(k, before); throw new Error('QuotaExceededError'); }
    },
  };
}
const rec = (x = {}) => ({ v: SAVE_SCHEMA, id: 'hanli', name: '韓立', ...x });
const kit = (limit) => {
  const store = fakeStore(limit);
  const clock = { t: 1_800_000_000_000 };
  const guard = (token) => createSaveGuard({ store, prefix: P, now: () => clock.t, token });
  return { store, clock, guard };
};

test('兩個分頁：後開的拿不到擁有權；接手後舊分頁不能再寫入', () => {
  const { guard } = kit();
  const a = guard('A'), b = guard('B');
  assert.equal(a.acquire(), true);
  a.save('hanli', rec({ gold: 1 }));
  assert.equal(b.acquire(), false);
  assert.throws(() => b.save('hanli', rec({ gold: 2 })), (e) => e.code === 'NOT_OWNER');
  assert.equal(b.load('hanli').gold, 1);
  assert.equal(b.acquire({ force: true }), true);
  assert.throws(() => a.save('hanli', rec({ gold: 3 })), (e) => e.code === 'NOT_OWNER');
  b.save('hanli', rec({ gold: 4 }));
  assert.equal(a.beat(), false);
  a.release();
  assert.equal(b.isOwner(), true, '舊分頁關閉不得清掉新分頁的擁有權');
  assert.equal(b.load('hanli').gold, 4);
});

test('分頁當掉：超過期限後可直接接手，期限內不行', () => {
  const { guard, clock } = kit();
  guard('A').acquire();
  const b = guard('B');
  clock.t += OWNER_STALE_MS - 1;
  assert.equal(b.acquire(), false);
  clock.t += 2;
  assert.equal(b.acquire(), true);
});

test('讀檔四種結果；毀損與版本過新都不會當成沒有存檔', () => {
  const { store, guard } = kit();
  const g = guard('A'); g.acquire();
  assert.equal(g.inspect('hanli').state, 'missing');
  assert.equal(g.load('hanli'), null);
  store.setItem(`${P}p:hanli`, '{"name":"韓');
  assert.equal(g.inspect('hanli').state, 'corrupt');
  assert.throws(() => g.load('hanli'), (e) => e.code === 'CORRUPT');
  store.setItem(`${P}p:hanli`, JSON.stringify(rec({ v: SAVE_SCHEMA + 1 })));
  assert.throws(() => g.load('hanli'), (e) => e.code === 'SAVE_NEWER');
  assert.throws(() => g.save('hanli', rec()), (e) => e.code === 'SAVE_NEWER');
});

test('滾動備份：間隔 10 分鐘、保留 3 份加每日 1 份；毀損後可還原最新備份並保留原始內容', () => {
  const { store, clock, guard } = kit();
  const g = guard('A'); g.acquire();
  for (let i = 0; i < 8; i++) { g.save('hanli', rec({ gold: i })); clock.t += BACKUP_GAP_MS; g.beat(); }
  g.save('hanli', rec({ gold: 99 })); g.save('hanli', rec({ gold: 100 }));
  assert.equal(g.backups('hanli').filter((b) => !b.daily).length, BACKUP_KEEP);
  assert.equal(g.backups('hanli').filter((b) => b.daily).length, 1);
  store.setItem(`${P}p:hanli`, '壞掉');
  assert.equal(g.restoreBackup('hanli').ok, true);
  assert.equal(g.load('hanli').gold, 7);
  assert.equal(store.getItem(`${P}broken:hanli`), '壞掉');
  assert.equal(g.restoreBackup('nobody').ok, false);
});

test('空間不足：先丟舊備份；仍不足時報錯且既有存檔不變', () => {
  const { store, clock, guard } = kit();
  const g = guard('A'); g.acquire();
  const pad = 'x'.repeat(1000);
  for (let i = 0; i < 4; i++) { g.save('hanli', rec({ gold: i, pad })); clock.t += BACKUP_GAP_MS; g.beat(); }
  store.limit = 3600;
  g.save('hanli', rec({ gold: 50, pad: pad + pad }));
  assert.equal(g.load('hanli').gold, 50);
  assert.throws(() => g.save('hanli', rec({ gold: 51, pad: 'x'.repeat(9000) })), (e) => e.code === 'QUOTA');
  assert.equal(g.load('hanli').gold, 50);
});
