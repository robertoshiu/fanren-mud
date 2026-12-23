// CHANNEL_D：閒聊、謠言（匿名）、新手、國家、巫師、系統公告；頻道表情用 chat* smile。

export const NEWS_PER_MINUTE = 3;

export const CHANNELS = {
  chat: { name: '閒聊', color: '{HIC}', aliases: ['閒聊'] },
  rumor: { name: '謠言', color: '{HIM}', anon: true, aliases: ['謠言'] },
  newbie: { name: '新手', color: '{HIG}', aliases: ['新手'] },
  nation: { name: '國家', color: '{HIY}', aliases: ['國頻'] },
  wiz: { name: '巫師', color: '{HIW}', level: 1, aliases: [] },
  // 江湖動態：系統公告玩家與模擬玩家的大事（完成任務、懸賞、以弱勝強、結盟、陣亡），只能聽不能說
  news: { name: '江湖', color: '{HIY}', system: true, aliases: ['江湖'] },
};

export default {
  init(world) {
    this.world = world;
    this.history = {};
    this.index = new Map();
    for (const [k, c] of Object.entries(CHANNELS)) {
      this.index.set(k, k);
      for (const a of c.aliases) this.index.set(a, k);
    }
  },

  handle(me, verb, arg) {
    let emote = false;
    let v = verb;
    if (v.endsWith('*')) {
      emote = true;
      v = v.slice(0, -1);
    }
    const key = this.index.get(v);
    if (!key) return false;
    const ch = CHANNELS[key];
    if ((ch.level || 0) > (me.wiz || 0)) return false;
    if (!arg) {
      const h = this.history[key] || [];
      me.tell(h.length ? `【${ch.name}】最近的訊息：\n${h.join('\n')}\n` : `【${ch.name}】頻道最近沒有人說話。\n`);
      return true;
    }
    if (ch.system) {
      me.tell(`【${ch.name}】是系統公告頻道，只能看不能說。（tune ${key} 可以關閉）\n`);
      return true;
    }
    if (me.blocked?.[key]) {
      me.tell(`你關閉了【${ch.name}】頻道，用 tune ${key} 打開。\n`);
      return true;
    }
    if (key === 'nation' && !me.nation) {
      me.tell('你沒有加入任何國家。\n');
      return true;
    }
    let text;
    const who = ch.anon ? '某人' : `${me.name}(${me.id})`;
    if (emote) {
      const e = this.world.d.emote.render(me, arg);
      if (!e) {
        me.tell('沒有這個表情動作。\n');
        return true;
      }
      text = `${ch.color}【${ch.name}】${ch.anon ? e.replace(new RegExp(me.name, 'g'), '某人') : e}{NOR}`;
    } else {
      text = `${ch.color}【${ch.name}】${who}：${arg}{NOR}`;
    }
    this.send(key, text, me);
    return true;
  },

  send(key, text, from) {
    const h = (this.history[key] ||= []);
    h.push(text);
    if (h.length > 20) h.shift();
    for (const p of this.world.players.values()) {
      if (p.blocked?.[key]) continue;
      if ((CHANNELS[key].level || 0) > (p.wiz || 0)) continue;
      if (key === 'nation' && (!from || p.nation !== from.nation)) continue;
      p.tell(text + '\n');
    }
  },

  system(text) {
    for (const p of this.world.players.values()) p.tell(text + '\n');
  },

  rumor(text) {
    this.send('rumor', `{HIM}【謠言】某人：${text}{NOR}`);
  },

  // 江湖動態公告（tune news 可以關閉）。
  // about：{ actors: [角色], room, family }，用來判斷和某位玩家有沒有關係。
  news(text, color = '{HIY}', about = {}) {
    const line = `${color}【江湖】${text}{NOR}`;
    if (!this.world.pureLingjie) return this.send('news', line);
    const h = (this.history.news ||= []);
    h.push(line);
    if (h.length > 60) h.shift();
    for (const p of this.world.players.values()) this.deliverNews(p, line, text, about);
    return undefined;
  },

  // 三界版：全部動態都進「江湖」面板；主畫面只留與玩家本人、同房、同門有關的，每分鐘最多 3 行。
  // 戰鬥中先收著，打完合併成一行。
  deliverNews(p, line, text, about) {
    p.session?.data?.('news', { text: text.replace(/\{[A-Z]{3}\}/g, ''), at: Date.now() });
    if (p.blocked?.news) return;
    const self = (about.actors || []).includes(p) || text.includes(p.name);
    if (self || p.settings?.allnews) return void p.tell(line + '\n');
    const near = !!about.room && about.room === p.room?.();
    const sect = !!about.family && (p.family === about.family || !!p.families?.[about.family]);
    if (!near && !sect) return;
    if (p.isFighting?.()) {
      p.heldNews = (p.heldNews || 0) + 1;
      return;
    }
    const minute = Math.floor(this.world.pulses / 240);
    if (p.newsMinute !== minute) { p.newsMinute = minute; p.newsCount = 0; }
    if (p.newsCount >= NEWS_PER_MINUTE) return;
    p.newsCount++;
    p.tell(line + '\n');
  },

  // 每次心跳：剛脫離戰鬥的玩家補一行摘要
  flushHeldNews() {
    for (const p of this.world.players.values()) {
      if (!p.heldNews || p.isFighting?.()) continue;
      p.tell(`{CYN}【江湖】交手期間另有 ${p.heldNews} 則附近或同門動態（news 查看）。{NOR}\n`);
      p.heldNews = 0;
    }
  },
};
