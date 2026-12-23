// 存檔保護的瀏覽器介面：分頁接手提示、存檔失敗警示、擁有權監看。邏輯在 save-guard.js。
import { OWNER_BEAT_MS } from './save-guard.js';

const el = (tag, props, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};

// 全畫面提示；回傳關閉函式。所有按鈕都用文字節點，不插入 HTML。
export function showBlocker(title, text, buttons) {
  document.getElementById('save-blocker')?.remove();
  const box = el('div', { className: 'save-blocker-box' }, el('h2', { id: 'save-blocker-title', textContent: title }), el('p', { textContent: text }));
  const row = el('div', { className: 'save-blocker-actions' });
  for (const [label, fn] of buttons) row.append(el('button', { type: 'button', textContent: label, onclick: fn }));
  box.append(row);
  const root = el('div', { id: 'save-blocker', className: 'save-blocker' }, box);
  root.setAttribute('role', 'alertdialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-labelledby', 'save-blocker-title');
  document.body.append(root);
  row.querySelector('button')?.focus();
  return () => root.remove();
}

// exportLive：以記憶體中的最新角色匯出（儲存空間已滿時仍可用）
export function showSaveError(e, exportLive) {
  const bar = document.getElementById('save-error');
  if (!e) return bar?.remove();
  if (e.code === 'NOT_OWNER' || bar) return undefined; // 換分頁有自己的提示
  const node = el('div', { id: 'save-error', className: 'save-error' },
    el('span', { textContent: `存檔失敗：${e.message || e} 請先匯出存檔，再清出瀏覽器空間。` }),
    el('button', { type: 'button', textContent: '匯出存檔', onclick: () => Promise.resolve(exportLive()).catch((err) => alert(`匯出失敗：${err?.message || err}`)) }));
  node.setAttribute('role', 'alert');
  document.body.append(node);
  return undefined;
}

// 單一分頁擁有權。getWorld：取得目前世界（尚未建立時回傳 null）
export function createOwnership(guard, getWorld) {
  const own = {
    lost: false,
    save: () => { const w = getWorld(); return w ? w.saveAll().catch(() => {}) : Promise.resolve(); },
    onLost() {
      if (own.lost) return;
      own.lost = true;
      getWorld()?.stop();
      showBlocker('遊戲已在另一個分頁繼續', '這個分頁已停止，不會再寫入存檔。', [['改在這裡繼續', () => window.location.reload()]]);
    },
    // 取得本瀏覽器的唯一寫入權；已有其他分頁時等玩家決定
    claim() {
      if (!guard || guard.acquire()) return Promise.resolve();
      return new Promise((resolve) => {
        const close = showBlocker('遊戲正在另一個分頁進行', '同時開兩個分頁會互相覆寫進度。在這裡繼續時，另一個分頁會先存檔再停止。', [['在這裡繼續', async () => {
          guard.requestHandover();
          for (let i = 0; i < 15 && guard.ownedByOther(); i++) await new Promise((r) => setTimeout(r, 100));
          guard.acquire({ force: true });
          close();
          resolve();
        }]]);
      });
    },
    watch() {
      if (!guard) return;
      window.addEventListener('storage', (e) => {
        if (e.key === guard.askKey && e.newValue && guard.isOwner() && !own.lost) {
          // 另一個分頁要接手：先存最後進度再交出
          own.save().then(() => { guard.release(); own.onLost(); });
        } else if (e.key === guard.ownerKey && e.newValue && !guard.isOwner()) own.onLost();
      });
      const beat = setInterval(() => { if (own.lost) clearInterval(beat); else if (!guard.beat()) own.onLost(); }, OWNER_BEAT_MS);
      window.addEventListener('pagehide', () => { if (!own.lost) own.save().finally(() => guard.release()); });
      window.addEventListener('pageshow', (e) => { if (e.persisted && !own.lost && !guard.acquire()) own.onLost(); });
    },
  };
  return own;
}
