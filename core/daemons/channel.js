// CHANNEL_D：閒聊、謠言（匿名）、新手、國家、巫師、系統公告；頻道表情用 chat* smile。
// 單機版（U-02）：所有廣播進頻道面板；主畫面只留與自己、同房、同門、道侶有關的訊息，
// 每分鐘最多 3 行，戰鬥中暫停並於戰後合併；tune all 可改為全部顯示。
import { FAMILIES } from '../realms.js';
import { strip } from '../text.js';

const MAIN_LINES_PER_MINUTE = 3;
const PULSES_PER_MINUTE = 240;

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
      // 玩家親自發言（閒聊等）照常顯示；系統與謠言類走過濾。
      if (from) p.tell(text + '\n');
      else this.deliver(p, text);
    }
  },

  // important：直接影響玩家的天象（靈潮加成）不受過濾。
  system(text, { important = false } = {}) {
    for (const p of this.world.players.values()) {
      if (important) p.tell(text + '\n');
      else this.deliver(p, text);
    }
  },

  // 這則消息和玩家有沒有關係：提到自己、同房的人、自己的門派或道侶。
  related(p, plain) {
    if (plain.includes(p.name)) return true;
    const here = p.room?.()?.livings?.() || [];
    if (here.some((l) => l !== p && l.name && plain.includes(l.name))) return true;
    if ((p.sectList?.() || []).some((s) => FAMILIES[s.family]?.name && plain.includes(FAMILIES[s.family].name))) return true;
    return Object.values(p.partner?.roster || {}).some((r) => r.name && plain.includes(r.name));
  },

  deliver(p, text) {
    if (!this.world.pureLingjie) return p.tell(text + '\n');
    const plain = strip(text);
    p.session?.data?.('feed', { text: plain, at: Date.now() });
    if (p.settings?.feedAll) return p.tell(text + '\n');
    if (!this.related(p, plain)) return undefined;
    if (p.isFighting?.()) {
      p.feedHeld = (p.feedHeld || 0) + 1;
      return undefined;
    }
    const now = this.world.pulses;
    p.feedTimes = (p.feedTimes || []).filter((t) => now - t < PULSES_PER_MINUTE);
    if (p.feedTimes.length >= MAIN_LINES_PER_MINUTE) return undefined;
    p.feedTimes.push(now);
    this.flushHeld(p);
    return p.tell(text + '\n');
  },

  // 戰鬥中累積的相關消息，戰後合併成一行。
  flushHeld(p) {
    if (!p.feedHeld || p.isFighting?.()) return;
    const n = p.feedHeld;
    p.feedHeld = 0;
    p.tell(`{CYN}（戰鬥中另有 ${n} 則與你有關的江湖消息，見頻道面板）{NOR}\n`);
  },

  rumor(text) {
    this.send('rumor', `{HIM}【謠言】某人：${text}{NOR}`);
  },

  // 江湖動態公告（tune news 可以關閉）
  news(text, color = '{HIY}') {
    this.send('news', `${color}【江湖】${text}{NOR}`);
  },
};
