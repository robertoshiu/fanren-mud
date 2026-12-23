// 網頁外殼：在瀏覽器裡直接跑遊戲核心，存檔放在 localStorage。由 tools/bundle.mjs 打包進 dist/fanren-mud.html。

import { swallow } from '../core/optional.js';
import { edition } from './edition.js';
import { createWorld as createCoreWorld, restoreState } from '../core/fanren-index.js';
import { Session } from '../core/session.js';
import { MemoryStorage } from '../core/storage-memory.js';
import { makeSaveTransfer } from './save-transfer-fanren.js';
import { createSaveStore } from './save-store-fanren.js';
import { createTabLock } from './tab-lock-fanren.js';
import { SaveError } from '../core/save-schema.js';

const PREFIX = edition.prefix;
const { buildSavePackage, serializeSavePackage, parseSavePackage, mergeSaveEntries, isManagedSaveKey, isPlayerSaveKey } = makeSaveTransfer(edition.app, PREFIX);
const createWorld = edition.createWorld || createCoreWorld;

function hasLocalStorage() {
  try {
    const k = PREFIX + 'probe';
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

// 只要讀得到就視為持久儲存：容量已滿時試寫會失敗，但仍須能讀檔、匯出並回報寫入錯誤。
function canReadStorage() {
  try {
    void localStorage.length;
    localStorage.getItem(`${PREFIX}last`);
    return true;
  } catch {
    return false;
  }
}

export class BrowserStorage extends MemoryStorage {
  constructor({ lock = null } = {}) {
    super({ passwordless: true });
    this.persistent = canReadStorage();
    this.store = this.persistent ? createSaveStore({ storage: localStorage, prefix: PREFIX }) : null;
    this.lock = lock;
  }

  assertOwner() {
    if (this.lock && !this.lock.isOwner()) throw new SaveError('readonly', '本分頁已由另一分頁接手，不再寫入存檔');
  }

  async loadPlayer(id) {
    if (!this.persistent) return super.loadPlayer(id);
    const r = this.store.inspect(id);
    if (r.status === 'missing') return null;
    if (r.status === 'corrupt') throw new SaveError('corrupt', '存檔毀損，請在登入頁還原備份或下載原始資料');
    return r.data;
  }

  async savePlayer(id, data) {
    if (!this.persistent) return super.savePlayer(id, data);
    if (this.frozen) return undefined;
    this.assertOwner();
    this.store.write(id, data);
    this.store.setWithRoom(`${PREFIX}last`, id);
  }

  async loadState() {
    if (!this.persistent) return super.loadState();
    const s = localStorage.getItem(`${PREFIX}state`);
    if (!s) return null;
    try {
      return JSON.parse(s);
    } catch {
      // 世界狀態（天象、排行）毀損不影響角色：另存原始資料後重新開始。
      try { localStorage.setItem(`${PREFIX}state-corrupt`, s); } catch {}
      return null;
    }
  }

  async saveState(obj) {
    if (!this.persistent) return super.saveState(obj);
    if (this.frozen) return undefined;
    this.assertOwner();
    this.store.setWithRoom(`${PREFIX}state`, JSON.stringify(obj));
  }

  lastId() {
    return this.persistent ? localStorage.getItem(`${PREFIX}last`) : null;
  }
}

// ---------- 單機 JSON 存檔匯出／匯入 ----------
// 純格式／校驗邏輯在 web/save-transfer-fanren.js；命名空間 fanren-mud: 與原版存檔完全分離。
// 寫入前一定先完成 parseSavePackage（格式、角色 JSON、state JSON、checksum）驗證；
// 驗證失敗時不呼叫任何 localStorage.setItem/removeItem，既有存檔完整保留。

function snapshotManagedEntries() {
  if (!canReadStorage()) return {};
  const entries = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (typeof k === 'string' && isManagedSaveKey(k)) entries[k] = localStorage.getItem(k);
    }
  } catch {
    return {};
  }
  return entries;
}

function writeManagedEntries(nextManaged) {
  const before = snapshotManagedEntries();
  try {
    for (const k of Object.keys(before)) {
      if (!Object.prototype.hasOwnProperty.call(nextManaged, k)) localStorage.removeItem(k);
    }
    for (const [k, v] of Object.entries(nextManaged)) {
      if (typeof v === 'string') localStorage.setItem(k, v);
    }
  } catch (e) {
    // localStorage 寫入中途失敗（配額／隱私模式）：盡力還原到匯入前的快照。
    try {
      for (const k of Object.keys(snapshotManagedEntries())) {
        if (!Object.prototype.hasOwnProperty.call(before, k)) localStorage.removeItem(k);
      }
      for (const [k, v] of Object.entries(before)) localStorage.setItem(k, v);
    } catch {}
    throw new Error('無法寫入 localStorage，已保留原本存檔。');
  }
}

// 同步匯出目前 localStorage 內的存檔為封包物件；沒有角色或 localStorage 不可用時丟錯（不產生空包）。
export function exportSave() {
  if (!canReadStorage()) throw new Error('此瀏覽器不允許 localStorage，無法匯出存檔。');
  const entries = snapshotManagedEntries();
  for (const p of world?.players?.values?.() || []) {
    if (p?.isPlayer && p.id) entries[`${PREFIX}p:${p.id}`] = JSON.stringify(p.toJSON());
  }
  return buildSavePackage(entries, { now: new Date() });
}

export function exportSaveJson() {
  return serializeSavePackage(exportSave());
}

// 同步匯入：驗證失敗（格式／checksum／角色 JSON）直接 throw，且不會改動既有存檔。
// 驗證成功才覆寫角色、state、last；fanren-mud:ui:* 等偏好鍵不受影響。
export function importSave(json, { reload = true } = {}) {
  if (!hasLocalStorage()) throw new Error('此瀏覽器不允許 localStorage，無法匯入存檔。');
  assertWritable();
  const current = snapshotManagedEntries();
  const pkg = parseSavePackage(edition.adaptImport?.(json, current) || json); // ← 先完整驗證；這裡丟錯時尚未寫入任何東西
  const next = mergeSaveEntries(current, pkg);
  const store = createSaveStore({ storage: localStorage, prefix: PREFIX });
  for (const k of Object.keys(current).filter(isPlayerSaveKey)) store.backup(k.slice(`${PREFIX}p:`.length), next[k]);
  // 若封包沒有 last（例如手動整理過的存檔），以第一個角色作為上次登入角色。
  if (!next[`${PREFIX}last`]) {
    const first = Object.keys(next).filter(isPlayerSaveKey).sort()[0];
    if (first) next[`${PREFIX}last`] = first.slice(`${PREFIX}p:`.length);
  }
  writeManagedEntries(next);
  // 匯入後到重新載入之前，線上角色不得再存檔，否則會蓋掉剛匯入的內容。
  if (world) world.storage.frozen = true;
  const result = {
    ok: true,
    exportedAt: pkg.exportedAt,
    players: Object.keys(next).filter(isPlayerSaveKey).map((k) => k.slice(`${PREFIX}p:`.length)),
    last: next[`${PREFIX}last`] || null,
  };
  if (reload && typeof window !== 'undefined' && typeof window.location?.reload === 'function') window.location.reload();
  return result;
}

export const importSaveJson = importSave;

function triggerDownload(filename, text) {
  const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// UI 按鈕入口：先 flush 目前世界，再下載 .json。
export async function downloadSaveFile() {
  if (world) await world.saveAll().catch(() => {});
  const json = exportSaveJson();
  const d = new Date();
  const p2 = (n) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}`;
  triggerDownload(`${edition.app}-save-${stamp}.json`, json);
  return json;
}

let world = null;
let ready = null;
let tabLock = null;

// 同一瀏覽器只讓一個分頁寫入存檔。
function ensureTabLock() {
  if (tabLock || !canReadStorage()) return tabLock;
  let channel = null;
  try { channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(edition.app) : null; } catch { channel = null; }
  const locks = typeof navigator !== 'undefined' ? navigator.locks || null : null;
  tabLock = createTabLock({ storage: localStorage, locks, channel, prefix: PREFIX });
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('storage', (e) => { if (e.key === `${PREFIX}owner`) tabLock.ownerChanged(); });
  }
  return tabLock;
}

function assertWritable() {
  if (tabLock && !tabLock.isOwner()) throw new Error('本分頁已由另一分頁接手，請在那個分頁操作，或重新整理本頁接手。');
}

// ---------- 存檔檢查與備份（登入頁使用） ----------
const saveStore = () => {
  if (!canReadStorage()) throw new Error('此瀏覽器不允許 localStorage。');
  return createSaveStore({ storage: localStorage, prefix: PREFIX });
};
export function inspectSave(id) {
  if (!canReadStorage()) return { status: 'missing' };
  const r = saveStore().inspect(id);
  return { status: r.status };
}
export const listBackups = (id) => saveStore().backups(id);
export function restoreBackup(id, key) {
  assertWritable();
  saveStore().restore(id, key);
  return { ok: true };
}
export function downloadRaw(id) {
  const raw = saveStore().raw(id);
  if (raw === null) throw new Error('找不到這個角色的存檔。');
  triggerDownload(`${edition.app}-raw-${id}.txt`, raw);
  return raw;
}

// v2.2：保留帳號的角色重置。僅在目前瀏覽器已登入角色時使用；同一個 p 物件原地還原，
// BrowserStorage.savePlayer 會覆寫同一個 fanren-mud:p:<id>，不更動 fanren-mud:ui:* 或其他角色槽。
function onlineResetPlayer() {
  if (!world) return null;
  for (const p of world.players.values()) if (p?.session && p.isPlayer) return p;
  return null;
}

export function resetInfo() {
  const p = onlineResetPlayer();
  if (!p) return { ok: false, error: '請先登入要重置的角色。' };
  return { ok: true, ...world.d.lingjie.resetAccountInfo(p) };
}

// 登入畫面的「續行仙途」存檔橫幅：以已 boot 的世界把房間 id 換成房名；世界尚未就緒時回空字串。
// v124：boot 後若人界／仙界房間尚未掛載，依 id 前綴即時補掛（冪等）再查，避免人界／仙界角色顯示空白房名。
export function roomName(id) {
  try {
    if (!world || !id) return '';
    let room = world.room?.(id);
    if (!room) {
      const s = String(id);
      if (s.startsWith('w-renjie-')) world.d.lingjie?.installRenjie?.();
      else if (s.startsWith('w-xianjie-')) world.d.lingjie?.installXianjie?.();
      else if (s.startsWith('w-lingjie-')) world.d.lingjie?.install?.();
      room = world.room?.(id);
    }
    return room?.name || '';
  } catch (err) { swallow('local-fanren.roomName', err);
    return '';
  }
}

export async function resetAccount(options = {}) {
  await boot();
  const p = onlineResetPlayer();
  if (!p) throw new Error('請先登入要重置的角色；重置只會覆寫這個帳號的存檔槽。');
  let origin = 'original', root = '';
  if (typeof options === 'string') {
    const parts = options.trim().split(/\s+/).filter(Boolean);
    origin = parts[0] || 'original'; root = parts[1] || '';
  } else if (options && typeof options === 'object') {
    origin = options.origin || 'original'; root = options.root || '';
  }
  const res = await world.d.lingjie.performAccountReset(p, { origin, root, quiet: true });
  if (!res.ok) throw new Error(res.error || '角色重置失敗');
  p.tell(res.message);
  // performAccountReset 已寫回同槽；再寫一次確保 UI 推送後的最終氣血、座標與背包一致。
  await world.d.login.save(p);
  try { world.d.ui?.push?.(p, null, true); } catch (err) { swallow('local-fanren.resetAccount', err); /* UI 選配 */ }
  return res;
}

function boot() {
  if (world) return ready;
  const storage = new BrowserStorage({ lock: ensureTabLock() });
  // 真正獨立的《凡人修仙傳・靈界篇》單機版：載入三界房間、各派勢力、模擬修士與主線。
  // 不載任何舊世界 zone，也不共用原版單機版的 localStorage 命名空間；純靈界天象只有靈潮湧動。
  world = createWorld({ storage, pureLingjie: true, lingjie: true, config: { lingchaoEveryMin: 60, lingchaoLastMin: 10 }, logger: (...a) => console.warn(`[${edition.app}]`, ...a) });
  ready = restoreState(world).then(() => {
    world.start();
    const save = () => { if (!tabLock || tabLock.isOwner()) world.saveAll().catch(() => {}); };
    window.addEventListener('beforeunload', save);
    document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && save());
  });
  return ready;
}

let activeConn = null;

export function connect(onMessage) {
  const conn = {
    cols: 80,
    panels: true,
    ...edition.connOptions,
    send: (text) => onMessage({ t: 'out', text }),
    data: (t, d) => onMessage({ t, d }),
    echo: (on) => onMessage({ t: 'echo', on }),
    close() {},
  };
  let session = null;
  let stopped = false;
  const queue = [];
  const startSession = () => {
    if (session || stopped) return;
    session = new Session(world, conn);
    session.start();
    const last = world.storage.lastId();
    if (last) conn.send(`{CYN}（單機模式：資料存在這個瀏覽器裡。上次的角色代號是 ${last}，直接登入即可繼續。若這是別台裝置的存檔，可用「匯入存檔」還原。）{NOR}\n`);
    else if (!world.storage.persistent) conn.send('{HIR}（這個瀏覽器不允許 localStorage，關掉頁面後進度不會保留。）{NOR}\n');
    for (const t of queue.splice(0)) session.input(t);
  };
  const lock = ensureTabLock();
  if (lock) {
    lock.onRelinquish = async () => { await world?.saveAll().catch(() => {}); };
    lock.onLost = () => {
      stopped = true;
      world?.stop();
      if (session) session.closed = true;
      conn.data('tablock', { state: 'lost' });
    };
  }
  boot().then(async () => {
    if (lock && (await lock.acquire()) === 'busy') {
      conn.data('tablock', { state: 'busy' });
      return;
    }
    startSession();
  });
  activeConn = {
    takeover: async () => {
      await lock?.takeover();
      await restoreState(world);
      conn.data('tablock', { state: 'owner' });
      startSession();
    },
  };
  return {
    send(text) {
      if (session) session.input(text);
      else queue.push(text);
    },
    resize(cols) {
      if (cols >= 20 && cols <= 400) conn.cols = Math.floor(cols);
    },
  };
}

export const takeover = () => activeConn?.takeover();

if (typeof window !== 'undefined') {
  window.FANREN_LOCAL = {
    prefix: PREFIX,
    connect,
    // 登入舞台的「續行仙途」存檔橫幅：世界已 boot 時把房間 id 換成房名。
    roomName,
    // 存檔匯出／匯入：按鈕、 console 或自動化測試都可直接呼叫。
    exportSave,
    exportSaveJson,
    importSave,
    importSaveJson,
    downloadSaveFile,
    exportSaveFile: downloadSaveFile,
    inspectSave,
    listBackups,
    restoreBackup,
    downloadRaw,
    takeover,
    resetInfo,
    resetAccount,
  };
}
