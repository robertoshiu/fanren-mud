// 單機版角色存檔的讀寫：讀取分「不存在／毀損／版本過新」，每次覆寫前保留滾動備份與每日備份，
// 容量不足時先刪最舊的備份。純邏輯，傳入 Storage-like（getItem／setItem／removeItem／key／length）即可在 Node 測試。
import { SaveError, SAVE_SCHEMA, saveVersionOf } from '../core/save-schema.js';

export const ROLLING_BACKUPS = 3;

export function createSaveStore({ storage, prefix = 'fanren-mud:', now = () => Date.now() } = {}) {
  const playerKey = (id) => `${prefix}p:${id}`;
  const rollKey = (id, n) => `${prefix}bak:${id}:${n}`;
  const dayKey = (id) => `${prefix}day:${id}`;

  const allKeys = () => {
    const out = [];
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i);
      if (typeof k === 'string') out.push(k);
    }
    return out;
  };
  const readJson = (key) => {
    const s = storage.getItem(key);
    if (s === null || s === undefined) return null;
    try { return JSON.parse(s); } catch { return undefined; }
  };
  const isPlayerData = (d) => !!d && typeof d === 'object' && !Array.isArray(d) && typeof d.id === 'string' && typeof d.name === 'string';

  function inspectRaw(raw) {
    if (raw === null || raw === undefined) return { status: 'missing' };
    let data;
    try { data = JSON.parse(raw); } catch { return { status: 'corrupt', raw }; }
    if (!isPlayerData(data)) return { status: 'corrupt', raw };
    if (saveVersionOf(data) > SAVE_SCHEMA) return { status: 'future', raw, data };
    return { status: 'ok', raw, data };
  }
  const inspect = (id) => inspectRaw(storage.getItem(playerKey(id)));

  // 所有備份由舊到新，供容量不足時依序刪除。
  function backupKeysOldestFirst() {
    return allKeys()
      .filter((k) => k.startsWith(`${prefix}bak:`) || k.startsWith(`${prefix}day:`))
      .map((k) => ({ key: k, at: Number(readJson(k)?.at) || 0 }))
      .sort((a, b) => a.at - b.at)
      .map((x) => x.key);
  }

  // 寫入；配額不足時逐一刪掉最舊的備份再試，備份刪光仍失敗才丟錯。keep＝這次不能刪的鍵。
  function setWithRoom(key, value) {
    for (;;) {
      try {
        storage.setItem(key, value);
        return;
      } catch (e) {
        const victim = backupKeysOldestFirst().find((k) => k !== key);
        if (!victim) throw new SaveError('quota', `瀏覽器儲存空間不足或不允許寫入（${e?.message || e}）`);
        storage.removeItem(victim);
      }
    }
  }

  // 把目前的存檔收進備份（毀損的原始資料也保留，之後可下載搶救）。內容沒變就不輪替。
  function backup(id, nextRaw = null) {
    const current = storage.getItem(playerKey(id));
    if (current === null || current === undefined || current === nextRaw) return false;
    const at = now();
    const today = new Date(at).toISOString().slice(0, 10);
    try {
      if (readJson(dayKey(id))?.day !== today) storage.setItem(dayKey(id), JSON.stringify({ at, day: today, raw: current }));
      if (readJson(rollKey(id, 0))?.raw !== current) {
        for (let n = ROLLING_BACKUPS - 1; n > 0; n--) {
          const prev = storage.getItem(rollKey(id, n - 1));
          if (prev !== null && prev !== undefined) storage.setItem(rollKey(id, n), prev);
        }
        storage.setItem(rollKey(id, 0), JSON.stringify({ at, raw: current }));
      }
    } catch {
      return false; // 備份寫不下不阻擋本次存檔
    }
    return true;
  }

  function write(id, data) {
    const next = JSON.stringify(data);
    backup(id, next);
    setWithRoom(playerKey(id), next);
  }

  function backups(id) {
    const keys = [...Array.from({ length: ROLLING_BACKUPS }, (_, n) => rollKey(id, n)), dayKey(id)];
    return keys.map((key) => {
      const b = readJson(key);
      if (!b?.raw) return null;
      const info = inspectRaw(b.raw);
      return {
        key, at: Number(b.at) || 0, kind: key === dayKey(id) ? 'daily' : 'rolling',
        status: info.status, name: info.data?.name || null, level: info.data?.level ?? null,
      };
    }).filter(Boolean);
  }

  function restore(id, key) {
    if (!backups(id).some((b) => b.key === key)) throw new SaveError('corrupt', '找不到這份備份');
    const raw = readJson(key).raw;
    if (inspectRaw(raw).status !== 'ok') throw new SaveError('corrupt', '這份備份本身也無法讀取');
    backup(id, raw);
    setWithRoom(playerKey(id), raw);
  }

  return {
    inspect,
    write,
    backup,
    backups,
    restore,
    setWithRoom,
    raw: (id) => storage.getItem(playerKey(id)),
    ids: () => allKeys().filter((k) => k.startsWith(`${prefix}p:`)).map((k) => k.slice(prefix.length + 2)),
  };
}
