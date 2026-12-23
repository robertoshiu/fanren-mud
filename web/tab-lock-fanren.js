// 單一分頁鎖：同一瀏覽器只允許一個分頁寫入存檔。
// 偵測用 Web Locks（分頁在背景也不會誤判）；不支援時用 BroadcastChannel 問答。
// 寫入權以 localStorage 的擁有者標記為準：被接手的分頁即使沒收到訊息，下一次寫入也會被擋下。

export const OWNER_KEY = 'fanren-mud:owner';

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export function createTabLock({
  prefix = 'fanren-mud:', storage, locks = null, channel = null, tabId = Math.random().toString(36).slice(2),
  askMs = 400, handoverMs = 1500,
} = {}) {
  const OWNER = `${prefix}owner`;
  const LOCK = `${prefix}single-tab`;
  let held = false;
  let releaseLock = null;
  let onRelinquish = null; // 別的分頁要接手：先存檔
  let onLost = null;
  const waiters = new Map();

  const owner = () => {
    try { return storage.getItem(OWNER) || null; } catch { return null; }
  };
  const isOwner = () => held && (owner() === null || owner() === tabId);

  function lose() {
    if (!held) return;
    held = false;
    releaseLock?.();
    releaseLock = null;
    onLost?.();
  }

  if (channel) {
    channel.onmessage = async (ev) => {
      const m = ev?.data || {};
      if (m.from === tabId) return;
      if (m.type === 'ping' && held) channel.postMessage({ type: 'pong', from: tabId });
      else if (m.type === 'takeover' && held) {
        try { await onRelinquish?.(); } finally {
          lose();
          channel.postMessage({ type: 'released', from: tabId });
        }
      } else waiters.get(m.type)?.();
    };
  }

  const waitFor = (type, ms) => new Promise((resolve) => {
    const t = setTimeout(() => { waiters.delete(type); resolve(false); }, ms);
    waiters.set(type, () => { clearTimeout(t); waiters.delete(type); resolve(true); });
  });

  async function requestLock(options) {
    if (!locks?.request) return true;
    return new Promise((resolve) => {
      locks.request(LOCK, options, (lock) => {
        if (!lock) { resolve(false); return undefined; }
        resolve(true);
        return new Promise((done) => { releaseLock = done; });
      }).catch(() => lose()); // 被 steal
    });
  }

  function claim() {
    held = true;
    try { storage.setItem(OWNER, tabId); } catch { /* 配額滿時仍可玩，存檔端另行回報 */ }
  }

  // 'owner'：本分頁取得寫入權；'busy'：另一分頁正在進行。
  async function acquire() {
    if (locks?.request) {
      if (!(await requestLock({ ifAvailable: true }))) return 'busy';
    } else if (channel) {
      const answer = waitFor('pong', askMs);
      channel.postMessage({ type: 'ping', from: tabId });
      if (await answer) return 'busy';
    }
    claim();
    return 'owner';
  }

  async function takeover() {
    if (channel) {
      const done = waitFor('released', handoverMs);
      channel.postMessage({ type: 'takeover', from: tabId });
      await done;
    }
    claim();
    await requestLock({ steal: true });
    await delay(0);
    claim();
    return 'owner';
  }

  return {
    tabId,
    acquire,
    takeover,
    isOwner,
    lose,
    // localStorage 的 storage 事件：擁有者換人即視為失去寫入權。
    ownerChanged: () => { if (held && owner() !== null && owner() !== tabId) lose(); },
    set onRelinquish(fn) { onRelinquish = fn; },
    set onLost(fn) { onLost = fn; },
  };
}
