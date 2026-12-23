// 瀏覽器單機版共用的啟動與存檔介面：文字版與圖形版各自傳入世界、命名空間與連線選項。
// 回傳值掛在 window.FANREN_LOCAL，由 client.js 與 fanren-login.js 使用。
import { Session } from '../core/session.js';
import { MemoryStorage } from '../core/storage-memory.js';
import { makeSaveTransfer } from './save-transfer-fanren.js';
import { createSaveGuard, SaveError } from './save-guard.js';
import { createOwnership, showSaveError } from './save-ui.js';

// createWorld／restoreState：世界入口；app、prefix：存檔名稱與命名空間；
// connOptions：額外的連線旗標（圖形版 { gfx: true }）；onWorld(world)：世界建立後；
// adaptImport(json, 目前存檔) ：把其他版本的存檔轉成本版封包，不需轉換時回傳 null。
export function createLocalApi({ createWorld, restoreState, app, prefix, connOptions = {}, onWorld = null, adaptImport = null }) {
  const PREFIX = prefix;
  const {
    buildSavePackage, serializeSavePackage, buildSaveJson, parseSavePackage, mergeSaveEntries, isManagedSaveKey, isPlayerSaveKey,
  } = makeSaveTransfer(app, prefix);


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

  const guard = hasLocalStorage() ? createSaveGuard({ store: localStorage, prefix: PREFIX }) : null;

  class BrowserStorage extends MemoryStorage {
    constructor() {
      super({ passwordless: true });
      this.persistent = !!guard;
      this.frozen = false; // 匯入或還原後等待重新載入：舊世界不得再寫回去
      this.onSave = null; // (error|null) => void
    }

    guarded(fn) {
      if (this.frozen) return;
      try {
        fn();
        this.onSave?.(null);
      } catch (e) {
        this.onSave?.(e);
        throw e;
      }
    }

    async loadPlayer(id) {
      if (!this.persistent) return super.loadPlayer(id);
      return guard.load(id);
    }

    async savePlayer(id, data) {
      if (!this.persistent) return super.savePlayer(id, data);
      this.guarded(() => {
        guard.save(id, data);
        guard.write(`${PREFIX}last`, id);
      });
    }

    async loadState() {
      if (!this.persistent) return super.loadState();
      try {
        return JSON.parse(localStorage.getItem(`${PREFIX}state`) || 'null');
      } catch {
        return null; // 世界狀態可重建；角色存檔另外處理
      }
    }

    async saveState(obj) {
      if (!this.persistent) return super.saveState(obj);
      this.guarded(() => guard.write(`${PREFIX}state`, JSON.stringify(obj)));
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
    if (!hasLocalStorage()) return {};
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
  function exportSave() {
    if (!hasLocalStorage()) throw new Error('此瀏覽器不允許 localStorage，無法匯出存檔。');
    return buildSavePackage(snapshotManagedEntries(), { now: new Date() });
  }

  function exportSaveJson() {
    return serializeSavePackage(exportSave());
  }

  // 同步匯入：驗證失敗（格式／checksum／角色 JSON）直接 throw，且不會改動既有存檔。
  // 驗證成功才覆寫角色、state、last；fanren-mud:ui:* 等偏好鍵不受影響。
  function importSave(json, { reload = true } = {}) {
    if (!hasLocalStorage()) throw new Error('此瀏覽器不允許 localStorage，無法匯入存檔。');
    guard.assertOwner();
    const pkg = parseSavePackage(adaptImport?.(json, snapshotManagedEntries()) ?? json); // ← 先完整驗證；這裡丟錯時尚未寫入任何東西
    const current = snapshotManagedEntries();
    const next = mergeSaveEntries(current, pkg);
    // 若封包沒有 last（例如手動整理過的存檔），以第一個角色作為上次登入角色。
    if (!next[`${PREFIX}last`]) {
      const first = Object.keys(next).filter(isPlayerSaveKey).sort()[0];
      if (first) next[`${PREFIX}last`] = first.slice(`${PREFIX}p:`.length);
    }
    writeManagedEntries(next);
    if (world) world.storage.frozen = true; // 目前線上的角色不得在重新載入前覆寫剛匯入的存檔
    const result = {
      ok: true,
      exportedAt: pkg.exportedAt,
      players: Object.keys(next).filter(isPlayerSaveKey).map((k) => k.slice(`${PREFIX}p:`.length)),
      last: next[`${PREFIX}last`] || null,
    };
    if (reload && typeof window !== 'undefined' && typeof window.location?.reload === 'function') window.location.reload();
    return result;
  }

  const importSaveJson = importSave;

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
  // live：儲存空間已滿時改用記憶體中的最新角色資料，不依賴寫入成功。
  async function downloadSaveFile({ live = false } = {}) {
    if (world) await world.saveAll().catch(() => {});
    let json;
    if (live && world) {
      const entries = snapshotManagedEntries();
      for (const p of world.players.values()) entries[`${PREFIX}p:${p.id}`] = JSON.stringify(p.toJSON());
      json = buildSaveJson(entries, { now: new Date() });
    } else json = exportSaveJson();
    const d = new Date();
    const p2 = (n) => String(n).padStart(2, '0');
    const stamp = `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}`;
    triggerDownload(`${app}-save-${stamp}.json`, json);
    return json;
  }

  let world = null;
  let ready = null;
  const ownership = createOwnership(guard, () => world);

  // v2.2：保留帳號的角色重置。僅在目前瀏覽器已登入角色時使用；同一個 p 物件原地還原，
  // BrowserStorage.savePlayer 會覆寫同一個 fanren-mud:p:<id>，不更動 fanren-mud:ui:* 或其他角色槽。
  function onlineResetPlayer() {
    if (!world) return null;
    for (const p of world.players.values()) if (p?.session && p.isPlayer) return p;
    return null;
  }

  function resetInfo() {
    const p = onlineResetPlayer();
    if (!p) return { ok: false, error: '請先登入要重置的角色。' };
    return { ok: true, ...world.d.lingjie.resetAccountInfo(p) };
  }

  // 登入畫面的「續行仙途」存檔橫幅：以已 boot 的世界把房間 id 換成房名；世界尚未就緒時回空字串。
  // v124：boot 後若人界／仙界房間尚未掛載，依 id 前綴即時補掛（冪等）再查，避免人界／仙界角色顯示空白房名。
  function roomName(id) {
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
    } catch {
      return '';
    }
  }

  async function resetAccount(options = {}) {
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
    try { world.d.ui?.push?.(p, null, true); } catch { /* UI 選配 */ }
    return res;
  }

  function inspectSave(id) {
    if (!guard) return { state: 'missing', backups: [] };
    return { state: guard.inspect(id).state, backups: guard.backups(id).map((b) => ({ key: b.key, at: b.at })) };
  }

  function restoreBackup(id, key = null) {
    return guard ? guard.restoreBackup(id, key) : { ok: false, error: '此瀏覽器不允許儲存。' };
  }

  function downloadRawSave(id) {
    const raw = guard?.inspect(id).raw;
    if (!raw) throw new SaveError('MISSING', '沒有可下載的原始資料。');
    triggerDownload(`${app}-raw-${id}.txt`, raw);
  }

  function boot() {
    if (ready) return ready;
    ready = ownership.claim().then(startWorld);
    return ready;
  }

  function startWorld() {
    const storage = new BrowserStorage();
    storage.onSave = (e) => showSaveError(e, () => downloadSaveFile({ live: true }));
    world = createWorld({ storage, config: { lingchaoEveryMin: 60, lingchaoLastMin: 10 }, logger: (...a) => console.warn(`[${app}]`, ...a) });
    onWorld?.(world);
    return restoreState(world).then(() => {
      if (ownership.lost) return;
      world.start();
      const save = () => { if (!ownership.lost) world.saveAll().catch(() => {}); };
      ownership.watch();
      window.addEventListener('beforeunload', save);
      document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && save());
    });
  }

  function connect(onMessage) {
    const conn = {
      cols: 80,
      panels: true,
      ...connOptions,
      send: (text) => onMessage({ t: 'out', text }),
      data: (t, d) => onMessage({ t, d }),
      echo: (on) => onMessage({ t: 'echo', on }),
      close() {},
    };
    let session = null;
    const queue = [];
    boot().then(() => {
      session = new Session(world, conn);
      session.start();
      const last = world.storage.lastId();
      if (last) conn.send(`{CYN}（單機模式：資料存在這個瀏覽器裡。上次的角色代號是 ${last}，直接登入即可繼續。若這是別台裝置的存檔，可在登入頁用「匯入存檔」還原。）{NOR}\n`);
      else if (!world.storage.persistent) conn.send('{HIR}（這個瀏覽器不允許 localStorage，關掉頁面後進度不會保留。）{NOR}\n');
      for (const t of queue.splice(0)) session.input(t);
    });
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

  return {
    prefix,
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
    resetInfo,
    resetAccount,
    inspectSave,
    restoreBackup,
    downloadRawSave,
  };
}
