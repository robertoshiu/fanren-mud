// 記憶體存檔（測試用，也是單機版 localStorage 存檔的基底）。passwordless 時不驗證密碼。

export class MemoryStorage {
  constructor({ passwordless = false } = {}) {
    this.passwordless = passwordless;
    this.players = new Map();
    this.state = null;
  }

  async loadPlayer(id) {
    const s = this.players.get(id);
    return s ? JSON.parse(s) : null;
  }

  async savePlayer(id, data) {
    this.players.set(id, JSON.stringify(data));
  }

  async hash(pw) {
    return 'plain$' + pw;
  }

  async verify(pw, hash) {
    if (this.passwordless) return true;
    return hash === 'plain$' + pw;
  }

  async loadState() {
    return this.state ? JSON.parse(this.state) : null;
  }

  async saveState(obj) {
    this.state = JSON.stringify(obj);
  }
}
