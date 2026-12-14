// 單機外殼：在瀏覽器裡直接跑遊戲核心，存檔放在 localStorage。由 tools/bundle.mjs 打包進 dist/fss-mud.html。

import { createWorld, restoreState } from '../core/index.js';
import { Session } from '../core/session.js';
import { MemoryStorage } from '../core/storage-memory.js';

const PREFIX = 'fss-mud:';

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

export class BrowserStorage extends MemoryStorage {
  constructor() {
    super({ passwordless: true });
    this.persistent = hasLocalStorage();
  }

  async loadPlayer(id) {
    if (!this.persistent) return super.loadPlayer(id);
    const s = localStorage.getItem(`${PREFIX}p:${id}`);
    return s ? JSON.parse(s) : null;
  }

  async savePlayer(id, data) {
    if (!this.persistent) return super.savePlayer(id, data);
    localStorage.setItem(`${PREFIX}p:${id}`, JSON.stringify(data));
    localStorage.setItem(`${PREFIX}last`, id);
  }

  async loadState() {
    if (!this.persistent) return super.loadState();
    const s = localStorage.getItem(`${PREFIX}state`);
    return s ? JSON.parse(s) : null;
  }

  async saveState(obj) {
    if (!this.persistent) return super.saveState(obj);
    localStorage.setItem(`${PREFIX}state`, JSON.stringify(obj));
  }

  lastId() {
    return this.persistent ? localStorage.getItem(`${PREFIX}last`) : null;
  }
}

let world = null;
let ready = null;

function boot() {
  if (world) return ready;
  const storage = new BrowserStorage();
  world = createWorld({ storage, config: { cometEveryMin: 60, cometLastMin: 10 }, logger: (...a) => console.warn('[world]', ...a) });
  ready = restoreState(world).then(() => {
    world.start();
    const save = () => world.saveAll().catch(() => {});
    window.addEventListener('beforeunload', save);
    document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && save());
  });
  return ready;
}

export function connect(onMessage) {
  const conn = {
    cols: 80,
    panels: true,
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
    if (last) conn.send(`{CYN}（單機模式：資料存在這個瀏覽器裡。上次的角色代號是 ${last}，直接輸入即可繼續。）{NOR}\n`);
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

if (typeof window !== 'undefined') window.FSS_LOCAL = { connect };
