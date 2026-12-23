// 單機存檔保護（瀏覽器版共用，不碰 DOM，Node 可測）：
//  1) 單一分頁擁有權：同一瀏覽器同時只有一個分頁可以寫入；每次寫入前都確認擁有權。
//  2) 滾動備份：最近 3 份（間隔至少 10 分鐘）＋每日 1 份；空間不足時先丟最舊的備份。
//  3) 讀檔分四種結果：missing／ok／corrupt／newer，毀損時絕不當成「沒有存檔」。
import { migrateSave } from '../core/save-schema.js';

export const OWNER_STALE_MS = 90_000; // 背景分頁的計時器最慢約每分鐘一次，留足餘裕
export const OWNER_BEAT_MS = 15_000;
export const BACKUP_KEEP = 3;
export const BACKUP_GAP_MS = 10 * 60_000;

export class SaveError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code; // NOT_OWNER | CORRUPT | SAVE_NEWER | QUOTA
  }
}

const parse = (raw) => {
  try { return JSON.parse(raw); } catch { return undefined; }
};
const isRecord = (d) => !!d && typeof d === 'object' && !Array.isArray(d) && typeof d.name === 'string' && !!d.name.trim();

// store：localStorage 介面；prefix：存檔命名空間（例 'fanren-mud:'）
export function createSaveGuard({ store, prefix, now = () => Date.now(), token = null }) {
  const me = token || `${now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  const K = {
    owner: `${prefix}owner`,
    ask: `${prefix}owner-ask`,
    player: (id) => `${prefix}p:${id}`,
    bak: (id) => `${prefix}bak:${id}:`,
  };
  const readOwner = () => parse(store.getItem(K.owner) || 'null') || null;
  const keys = () => {
    const out = [];
    for (let i = 0; i < store.length; i++) out.push(store.key(i));
    return out.filter((k) => typeof k === 'string');
  };

  const guard = {
    token: me,
    // ---------- 擁有權 ----------
    ownedByOther() {
      const o = readOwner();
      return !!o && o.id !== me && now() - (Number(o.at) || 0) < OWNER_STALE_MS;
    },
    isOwner: () => readOwner()?.id === me,
    // 沒有其他活著的分頁才取得；force 用於玩家按下「在這裡繼續」
    acquire({ force = false } = {}) {
      if (!force && guard.ownedByOther()) return false;
      store.setItem(K.owner, JSON.stringify({ id: me, at: now() }));
      store.removeItem(K.ask);
      return guard.isOwner();
    },
    beat() {
      if (!guard.isOwner()) return false;
      try { store.setItem(K.owner, JSON.stringify({ id: me, at: now() })); } catch { /* 容量滿時沿用舊時間戳 */ }
      return true;
    },
    release() { if (guard.isOwner()) store.removeItem(K.owner); },
    // 請目前的分頁先存檔再交出；對方以 storage 事件收到
    requestHandover() { store.setItem(K.ask, JSON.stringify({ from: me, at: now() })); },
    ownerKey: K.owner,
    askKey: K.ask,

    // ---------- 讀取 ----------
    inspect(id) {
      const raw = store.getItem(K.player(id));
      if (raw == null || raw === '') return { state: 'missing' };
      const data = parse(raw);
      if (!isRecord(data)) return { state: 'corrupt', raw };
      try {
        return { state: 'ok', data: migrateSave(data) };
      } catch (e) {
        if (e.code === 'SAVE_NEWER') return { state: 'newer', raw };
        return { state: 'corrupt', raw };
      }
    },
    load(id) {
      const r = guard.inspect(id);
      if (r.state === 'missing') return null;
      if (r.state === 'corrupt') throw new SaveError('CORRUPT', `「${id}」的存檔已毀損。`);
      if (r.state === 'newer') throw new SaveError('SAVE_NEWER', `「${id}」的存檔由較新版本建立。`);
      return r.data;
    },

    // ---------- 備份 ----------
    // 由新到舊；daily 為每日備份
    backups(id) {
      const head = K.bak(id);
      return keys().filter((k) => k.startsWith(head)).map((k) => {
        const rest = k.slice(head.length);
        const daily = rest.startsWith('d');
        return { key: k, at: Number(daily ? rest.slice(1) : rest) || 0, daily };
      }).filter((b) => b.at > 0).sort((a, b) => b.at - a.at);
    },
    backup(id) {
      const raw = store.getItem(K.player(id));
      if (raw == null || !isRecord(parse(raw))) return false; // 毀損內容不進備份
      const t = now();
      const list = guard.backups(id);
      const roll = list.filter((b) => !b.daily);
      const day = list.filter((b) => b.daily);
      const write = (key) => { try { store.setItem(key, raw); return true; } catch { return false; } };
      let made = false;
      if (!roll.length || t - roll[0].at >= BACKUP_GAP_MS) {
        made = write(`${K.bak(id)}${t}`);
        if (made) for (const b of roll.slice(BACKUP_KEEP - 1)) store.removeItem(b.key);
      }
      if (!day.length || new Date(day[0].at).toDateString() !== new Date(t).toDateString()) {
        if (write(`${K.bak(id)}d${t}`)) for (const b of day) store.removeItem(b.key);
      }
      return made;
    },
    // 還原最新一份（或指定 key）；原本的內容另存，不直接丟棄
    restoreBackup(id, key = null) {
      const pick = key ? guard.backups(id).find((b) => b.key === key) : guard.backups(id)[0];
      const raw = pick && store.getItem(pick.key);
      if (!raw || !isRecord(parse(raw))) return { ok: false, error: '沒有可用的備份。' };
      guard.assertOwner();
      const old = store.getItem(K.player(id));
      if (old != null) { try { store.setItem(`${prefix}broken:${id}`, old); } catch { /* 空間不足時以還原為先 */ } }
      store.setItem(K.player(id), raw);
      return { ok: true, at: pick.at };
    },

    // ---------- 寫入 ----------
    assertOwner() {
      if (!guard.isOwner()) throw new SaveError('NOT_OWNER', '遊戲已在另一個分頁進行，本分頁不再寫入存檔。');
    },
    // 空間不足時由舊到新丟備份再試；仍失敗才回報，既有存檔保持不變
    write(key, value) {
      guard.assertOwner();
      const tryWrite = () => { try { store.setItem(key, value); return true; } catch { return false; } };
      if (tryWrite()) return;
      const old = keys().filter((k) => k.startsWith(`${prefix}bak:`))
        .sort((a, b) => Number(a.split(':').pop().replace('d', '')) - Number(b.split(':').pop().replace('d', '')));
      for (const k of old) {
        store.removeItem(k);
        if (tryWrite()) return;
      }
      throw new SaveError('QUOTA', '瀏覽器儲存空間已滿，存檔沒有寫入。');
    },
    save(id, data) {
      guard.assertOwner();
      const r = guard.inspect(id);
      if (r.state === 'newer') throw new SaveError('SAVE_NEWER', '既有存檔由較新版本建立，不覆寫。');
      if (r.state === 'corrupt') { try { store.setItem(`${prefix}broken:${id}`, r.raw); } catch { /* 盡力保留 */ } }
      guard.backup(id);
      guard.write(K.player(id), JSON.stringify(data));
    },
  };
  return guard;
}
