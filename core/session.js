// 連線狀態機：登入 → 建角 → 遊戲中。conn 介面：send(text)、data(type,obj)、echo(on)、close()。

import { migrateSave } from './save-schema.js';
import { Player } from './entity.js';
import { execute } from './parser.js';
import { ORIGINS } from './realms.js';
import { sanitizeInput, forScreenReader } from './text.js';
import { pureLingjieText, hideCodes } from './pure-language.js';
import { fillStats } from './stats.js';

const BANNER = `
{HIY}            ★　星　團　群　俠　錄　★{NOR}
{HIC}        ──  究加太陽星團・星團曆 2988 年  ──{NOR}
{WHT}      五星物語 × 金庸武俠 × 修真 × 萬王之王{NOR}

  史坦德彗星再度劃過夜空，古代超帝國的遺跡在星光下甦醒。
  騎士與法提瑪、劍俠與修士，都在這片星團上尋找自己的道。

`;

const PURE_LINGJIE_BANNER = `
{HIY}            ★　凡　人　修　仙　傳　★{NOR}
{HIC}        ──  靈　界　篇 ・ fanren-mud  ──{NOR}
{WHT}    純血修仙・文字泥巴・單機獨立版{NOR}

  靈氣充盈，天淵城的鐘聲越過雲海；自今日起，這一方靈界只屬於你的修仙路。
`;

const GIFT_NAMES = ['膂力', '悟性', '根骨', '身法'];

export class Session {
  constructor(world, conn) {
    this.world = world;
    this.conn = conn;
    this.state = 'id';
    this.player = null;
    this.tmp = {};
    this.queue = Promise.resolve();
    this.fails = 0;
    this.closed = false;
    this.cmdTimes = [];
  }

  start() {
    this.write(this.world.pureLingjie ? PURE_LINGJIE_BANNER : BANNER);
    this.ask('請輸入你的英文代號（3–12 個小寫英文字母）：');
  }

  write(text) {
    if (this.closed) return;
    if (this.world) text = fillStats(this.world, text);
    if (this.world?.pureLingjie) text = hideCodes(this.world, pureLingjieText(text));
    this.conn.send(this.player?.settings?.screenreader ? forScreenReader(text) : text);
  }

  // 客戶端回報的螢幕寬度（字元欄數），小地圖等版面會依此縮放
  get cols() {
    return this.conn.cols || 80;
  }

  data(type, obj) {
    if (!this.closed && this.conn.data) this.conn.data(type, obj);
  }

  ask(q) {
    this.write(q);
  }

  input(line) {
    this.queue = this.queue
      .then(() => this.handle(String(line ?? '')))
      .catch((e) => {
        this.world.log('session 錯誤', e?.stack || e);
        this.write('{HIR}發生內部錯誤。{NOR}\n');
      });
    return this.queue;
  }

  async handle(line) {
    if (this.closed) return;
    line = sanitizeInput(line.replace(/[\r\n]/g, '')).trim();
    const w = this.world;
    switch (this.state) {
      case 'id': {
        const id = line.toLowerCase();
        if (!id) return this.ask('請輸入你的英文代號：');
        if (!/^[a-z]{3,12}$/.test(id)) return this.ask('代號只能是 3–12 個小寫英文字母，請重新輸入：');
        this.tmp.id = id;
        const online = w.players.get(id);
        let data = null;
        if (!online) {
          try {
            data = await w.storage.loadPlayer(id);
          } catch (e) {
            w.log('讀檔失敗', id, e?.message || e);
            this.write('{HIR}這個角色的存檔讀取失敗，為了保護資料暫時無法登入，請聯絡巫師。{NOR}\n');
            return this.close();
          }
        }
        if (online || data) {
          this.tmp.data = data;
          if (w.storage.passwordless) return this.login();
          this.state = 'password';
          this.conn.echo?.(false);
          return this.ask('請輸入密碼：');
        }
        this.state = 'confirm-new';
        return this.ask(`找不到「${id}」這個角色。要建立新角色嗎？(y/n) `);
      }
      case 'password': {
        this.conn.echo?.(true);
        this.write('\n');
        const online = w.players.get(this.tmp.id);
        const hash = online ? online.pwHash : this.tmp.data?.pwHash;
        if (await w.storage.verify(line, hash)) return this.login();
        this.fails++;
        if (this.fails >= 3) {
          this.write('密碼錯誤太多次，再見。\n');
          return this.close();
        }
        this.conn.echo?.(false);
        return this.ask('密碼錯誤，請重新輸入：');
      }
      case 'confirm-new': {
        if (!/^y/i.test(line)) {
          this.state = 'id';
          return this.ask('請輸入你的英文代號：');
        }
        if (w.storage.passwordless) {
          this.state = 'cname';
          return this.ask('請為你的角色取一個中文名字（2–6 個漢字）：');
        }
        this.state = 'new-password';
        this.conn.echo?.(false);
        return this.ask('請設定密碼（至少 5 個字元）：');
      }
      case 'new-password': {
        if (line.length < 5) return this.ask('\n密碼太短，請重新設定（至少 5 個字元）：');
        this.tmp.pw = line;
        this.state = 'confirm-password';
        return this.ask('\n請再輸入一次密碼：');
      }
      case 'confirm-password': {
        this.conn.echo?.(true);
        if (line !== this.tmp.pw) {
          this.state = 'new-password';
          this.conn.echo?.(false);
          return this.ask('\n兩次輸入不同，請重新設定密碼：');
        }
        this.tmp.pwHash = await w.storage.hash(line);
        this.tmp.pw = null;
        this.state = 'cname';
        return this.ask('\n請為你的角色取一個中文名字（2–6 個漢字）：');
      }
      case 'cname': {
        if (!/^[一-鿿]{2,6}$/.test(line)) return this.ask('名字必須是 2–6 個漢字，請重新輸入：');
        this.tmp.name = line;
        this.state = 'gender';
        return this.ask('你的性別？ 1) 男　2) 女：');
      }
      case 'gender': {
        if (line !== '1' && line !== '2' && line !== '男' && line !== '女') return this.ask('請輸入 1 或 2：');
        this.tmp.gender = line === '1' || line === '男' ? 'male' : 'female';
        this.state = 'gift';
        return this.askGift();
      }
      case 'gift': {
        let vals;
        if (/^r$/i.test(line) || line === '') vals = this.randomGift();
        else vals = line.split(/[\s,，]+/).map(Number);
        if (vals.length !== 4 || vals.some((v) => !Number.isInteger(v) || v < 10 || v > 30) || vals.reduce((a, b) => a + b, 0) !== 80) {
          return this.ask('格式不對：要四個 10–30 的整數，總和 80（例如 20 25 15 20），或輸入 r 隨機：');
        }
        this.tmp.gift = vals;
        this.state = 'gift-confirm';
        this.write('\n你的先天天賦：\n' + GIFT_NAMES.map((n, i) => `  ${n}：{HIW}${vals[i]}{NOR}`).join('\n') + '\n');
        return this.ask('滿意嗎？ y) 確定　r) 重骰　其他) 重新分配：');
      }
      case 'gift-confirm': {
        if (/^y/i.test(line)) {
          this.state = 'origin';
          if (w.pureLingjie) {
            const pure = w.d.lingjie?.LINGJIE_ORIGINS || {};
            // v119 三界開局：人界（L1）／靈界（L987 化神飛昇・L1 本土）／仙界（L2027 真仙直通）。
            const order = ['renjie', 'ascended', 'local', 'xian'];
            const list = order.map((k, i) => {
              const o = pure[k];
              if (!o) return '';
              const tier = k === 'renjie' ? '【人界】' : k === 'xian' ? '【仙界】' : '【靈界】';
              return `  ${i + 1}) {HIY}${tier}${o.name}{NOR}｜${o.level}｜起點：${w.room(o.start)?.name || o.start}\n     ${o.assets}`;
            }).filter(Boolean).join('\n');
            return this.ask('{HIC}凡人修仙・三界星圖{NOR}（上：仙界 16 板塊 459 房／中：靈界 14 板塊 369 房／下：人界 13 板塊 287 房 2D 羅盤；map atlas 看三界疆域）\n' + `\n{HIY}── 《凡人修仙傳・靈界篇》fanren-mud 三界開局（人界／靈界／仙界）──{NOR}\n${list}\n  {CYN}（1 人界開局 L1；2 靈界化神飛昇 L987（可加靈根：2 wind、2 thunder、2 ice、2 dark、2 tian、2 zhen）；3 靈界本土凡人 L1；4 仙界開局 L2027 真仙直通。本傳飛昇玉簡匯入請輸入 import <玉簡JSON>。）{NOR}\n\n請輸入 1–4：`);
          }
          const list = Object.entries(ORIGINS).map(([, o], i) => `  ${i + 1}) {HIY}${o.name}{NOR}：${o.desc}`).join('\n');
          const lingjie = w.d.lingjie?.LINGJIE_ORIGINS;
          const sequel = lingjie ? '\n\n{HIY}── 《凡人修仙傳》續作三界開局（輸入 4–8）──{NOR}\n' + ['import', 'ascended', 'local', 'xian', 'renjie'].map((k, i) => {
            const o = lingjie[k];
            if (!o) return '';
            const tier = k === 'renjie' ? '【人界】' : k === 'xian' ? '【仙界】' : '【靈界】';
            return `  ${i + 4}) {HIY}${tier}${o.name}{NOR}｜${o.level}｜起點：${w.room(o.start)?.name || o.start}\n     ${o.assets}`;
          }).filter(Boolean).join('\n') + '\n  {CYN}（5／6 可在數字後加靈根：5 wind、6 thunder、5 ice、5 dark、5 tian、5 zhen；省略時 5 預設五行真靈根、6 於世家測靈廳再覺醒。4 會要求貼上本傳 HMAC 飛昇玉簡 JSON；7 仙界開局 L2027；8 人界開局 L1。）{NOR}' : '';
          return this.ask(`\n選擇你的出身：\n${list}${sequel}\n請輸入 1–8：`);
        }
        if (/^r/i.test(line)) {
          this.state = 'gift';
          return this.handle('r');
        }
        this.state = 'gift';
        return this.askGift();
      }
      case 'origin': {
        const raw = String(line || '').trim();
        if (w.pureLingjie) {
          if (/^(import|匯入|汇入)(\s|$)/i.test(raw)) return this.createPendingImport();
          const pick = raw.match(/^([1-4])(?:\s+(.+))?$/);
          if (!pick) return this.ask('請輸入 1–4（1 人界開局 L1、2 靈界化神飛昇 L987、3 靈界本土凡人 L1、4 仙界開局 L2027；2／3／4 可加靈根名，匯入玉簡請輸入 import）。');
          const n = Number(pick[1]);
          const root = (pick[2] || '').trim();
          if (n === 1) return this.create('fanren-renjie', { root: root || null });
          if (n === 2) return this.create('fanren-ascended', { root: root || 'zhen' });
          if (n === 3) return this.create('fanren-mortal', { root: root || null });
          return this.create('fanren-xianjie', { root: root || 'zhen' });
        }
        const sequel = raw.match(/^([45678])(?:\s+(.+))?$/);
        if (sequel) {
          const n = Number(sequel[1]);
          const root = (sequel[2] || '').trim();
          if (n === 4) return this.createPendingImport();
          if (n === 5) return this.create('fanren-ascended', { root: root || 'zhen' });
          if (n === 6) return this.create('fanren-mortal', { root: root || null });
          if (n === 7) return this.create('fanren-xianjie', { root: root || 'zhen' });
          return this.create('fanren-renjie', { root: root || null });
        }
        const keys = Object.keys(ORIGINS);
        const k = keys[Number(raw) - 1];
        if (!k) return this.ask('請輸入 1–8：');
        return this.create(k);
      }
      case 'ascend-import': {
        const raw = String(line || '').trim();
        if (/^(cancel|取消|quit|放棄)$/i.test(raw)) {
          this.pendingPlayer = null;
          this.state = 'id';
          return this.ask('已取消本傳飛昇匯入。請重新輸入你的英文代號：');
        }
        let input = raw.replace(/^ascend\s+import\s+/i, '').trim();
        if (input.length >= 2 && ((input.startsWith('"') && input.endsWith('"')) || (input.startsWith("'") && input.endsWith("'")))) input = input.slice(1, -1);
        const p = this.pendingPlayer;
        const w = this.world;
        const res = w.d.lingjie.importJade(p, input, { teleport: false });
        if (!res.ok) {
          return this.ask(`\n{HIR}【飛昇玉簡匯入失敗】${res.error}{NOR}\n請重新貼上完整玉簡 JSON（或輸入 cancel 取消／改選其他出身）：`);
        }
        this.pendingPlayer = null;
        await w.d.login.enter(p, this, true);
        p.tell(res.message);
        p.tell('{HIC}你已立於靈界飛昇台；輸入 lingjie、guide sects、guide jingzhe 展開靈界篇。{NOR}\n');
        return;
      }
      case 'playing': {
        if (!this.player) return;
        if (this.rateLimited()) return this.write('{HIR}你的指令太快了，請稍候。{NOR}\n');
        await execute(w, this.player, line);
        this.afterCommand();
        return;
      }
      default:
        return;
    }
  }

  rateLimited() {
    const now = Date.now();
    this.cmdTimes = this.cmdTimes.filter((t) => now - t < 1000);
    this.cmdTimes.push(now);
    return this.cmdTimes.length > 20;
  }

  askGift() {
    this.write(`
先天天賦決定你一生的資質，建角後很難再改變：
  {HIW}膂力{NOR}：攻擊力、傷害、能吃多少東西
  {HIW}悟性{NOR}：學習速度、技能上限
  {HIW}根骨{NOR}：氣血上限、突破成功率
  {HIW}身法{NOR}：閃避、命中、逃跑
每項 10–30，四項總和必須是 80。
`);
    return this.ask('請輸入四個數字（膂力 悟性 根骨 身法），或輸入 r 隨機分配：');
  }

  randomGift() {
    const r = this.world.rng;
    for (;;) {
      const v = [0, 0, 0].map(() => r.range(10, 30));
      const last = 80 - v[0] - v[1] - v[2];
      if (last >= 10 && last <= 30) return [...v, last];
    }
  }

  async createPendingImport() {
    const w = this.world;
    const [str, int, con, dex] = this.tmp.gift;
    const p = new Player(w, {
      id: this.tmp.id, name: this.tmp.name, gender: this.tmp.gender, pwHash: this.tmp.pwHash || '', origin: 'fanren-import',
    });
    p.attrs = { str, int, con, dex, luck: w.rng.range(10, 30) };
    w.d.login.initNewPlayer(p, 'fanren-import');
    this.tmp = {};
    this.pendingPlayer = p;
    this.state = 'ascend-import';
    return this.ask('\n{HIY}【本傳飛昇匯入檔】{NOR}請貼上本傳 ascend export 匯出的完整飛昇玉簡 JSON（可含 ascend import 前綴；HMAC 驗證通過才會落地）：\n');
  }

  async create(originKey, extra = {}) {
    const w = this.world;
    const [str, int, con, dex] = this.tmp.gift;
    // 靈界三種出身用 canonical player origin；舊星團三出身完全照舊。
    const data = {
      id: this.tmp.id, name: this.tmp.name, gender: this.tmp.gender, pwHash: this.tmp.pwHash || '', origin: originKey,
    };
    const p = new Player(w, data);
    p.attrs = { str, int, con, dex, luck: w.rng.range(10, 30) };
    w.d.login.initNewPlayer(p, originKey, extra);
    this.tmp = {};
    await w.d.login.enter(p, this, true);
  }

  async login() {
    const w = this.world;
    const id = this.tmp.id;
    const online = w.players.get(id);
    if (online) {
      if (online.session && online.session !== this) {
        online.session.write('\n{HIR}有人從別的地方連線進入了你的角色。{NOR}\n');
        online.session.detach();
      }
      this.tmp = {};
      return w.d.login.reconnect(online, this);
    }
    let p;
    try {
      p = Player.fromJSON(w, migrateSave(this.tmp.data));
    } catch (e) {
      w.log('讀檔失敗', id, e?.stack || e);
      this.write(e?.status === 'future'
        ? '{HIR}這個角色的存檔由較新版本建立，為了保護資料不載入。請更新遊戲（重新整理頁面）後再登入。{NOR}\n'
        : '{HIR}你的存檔讀取失敗，原始資料原封不動。請在登入頁還原備份或下載原始資料。{NOR}\n');
      return this.close();
    }
    this.tmp = {};
    await w.d.login.enter(p, this, false);
  }

  attach(player) {
    this.player = player;
    player.session = this;
    player.linkdead = false;
    this.state = 'playing';
  }

  afterCommand() {
    if (this.player) {
      this.world.d.login.sendVitals(this.player);
      this.world.d.ui?.push(this.player);
    }
    if (this.conn.prompt) this.conn.prompt();
  }

  // 連線中斷（不是 quit）
  disconnected() {
    if (this.closed) return;
    this.closed = true;
    const p = this.player;
    if (p && p.session === this) this.world.d.login.linkdead(p);
  }

  // 被別的連線取代
  detach() {
    const p = this.player;
    this.player = null;
    if (p && p.session === this) p.session = null;
    this.close();
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    this.conn.close?.();
  }
}
