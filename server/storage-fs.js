// 檔案存檔：data/players/<id>.json、data/world.json。先寫暫存檔再改名（原子寫入）；密碼用 scrypt。

import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const scrypt = (pw, salt) =>
  new Promise((resolve, reject) => crypto.scrypt(pw, salt, 32, { N: 16384, r: 8, p: 1 }, (e, k) => (e ? reject(e) : resolve(k))));

export class FsStorage {
  constructor(dir) {
    this.dir = dir;
    this.passwordless = false;
  }

  async init() {
    await fs.mkdir(path.join(this.dir, 'players'), { recursive: true });
  }

  file(id) {
    if (!/^[a-z]{3,12}$/.test(id)) throw new Error('不合法的角色代號');
    return path.join(this.dir, 'players', `${id}.json`);
  }

  async readJson(file) {
    let text;
    try {
      text = await fs.readFile(file, 'utf8');
    } catch (e) {
      if (e.code === 'ENOENT') return null;
      throw e;
    }
    try {
      return JSON.parse(text);
    } catch {
      const bad = `${file}.bad-${Date.now()}`;
      await fs.copyFile(file, bad).catch(() => {});
      throw new Error(`存檔損壞，已備份到 ${bad}`);
    }
  }

  async writeJson(file, obj) {
    const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(obj, null, 1), 'utf8');
    await fs.rename(tmp, file);
  }

  async loadPlayer(id) {
    return this.readJson(this.file(id));
  }

  async savePlayer(id, data) {
    await this.writeJson(this.file(id), data);
  }

  async hash(pw) {
    const salt = crypto.randomBytes(16);
    const key = await scrypt(pw, salt);
    return `scrypt$${salt.toString('hex')}$${key.toString('hex')}`;
  }

  async verify(pw, stored) {
    const [kind, saltHex, keyHex] = String(stored || '').split('$');
    if (kind !== 'scrypt' || !saltHex || !keyHex) return false;
    const key = await scrypt(String(pw), Buffer.from(saltHex, 'hex'));
    const want = Buffer.from(keyHex, 'hex');
    return want.length === key.length && crypto.timingSafeEqual(want, key);
  }

  async loadState() {
    return this.readJson(path.join(this.dir, 'world.json'));
  }

  async saveState(obj) {
    await this.writeJson(path.join(this.dir, 'world.json'), obj);
  }
}
