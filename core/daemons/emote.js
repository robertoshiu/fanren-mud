// EMOTE_D：預設表情動作。可對房間內的人，或在頻道上對線上任何人。

import { fill, pronoun } from '../text.js';
import { findIn } from '../parser.js';
import { Living } from '../entity.js';

export default {
  init(world) {
    this.world = world;
  },

  get list() {
    return this.world.content.emotes || {};
  },

  find(verb) {
    if (this.list[verb]) return this.list[verb];
    for (const e of Object.values(this.list)) if (e.cn === verb) return e;
    return null;
  },

  // 房間內執行表情
  perform(me, verb, arg) {
    const e = this.find(verb);
    if (!e) return false;
    const room = me.room();
    let t = null;
    if (arg) {
      t = findIn(room.inv, arg, (o) => o instanceof Living);
      if (!t) {
        me.tell('這裡沒有這個人。\n');
        return true;
      }
    }
    if (t && t !== me && e.othersT) {
      me.tell(fill(e.selfT, { n: t.name, p: pronoun(t) }) + '\n');
      t.tell(fill(e.target, { N: me.name, P: pronoun(me) }) + '\n');
      room.broadcast(fill(e.othersT, { N: me.name, n: t.name, P: pronoun(me), p: pronoun(t) }) + '\n', me, t);
    } else {
      me.tell(fill(e.self, {}) + '\n');
      room.broadcast(fill(e.others, { N: me.name, P: pronoun(me) }) + '\n', me);
    }
    return true;
  },

  // 頻道用：回傳第三人稱句子
  render(me, arg) {
    const [verb, ...rest] = arg.split(/\s+/);
    const e = this.find(verb);
    if (!e) return null;
    const tname = rest.join(' ');
    if (tname && e.othersT) {
      const t = this.world.findPlayer(tname);
      if (t) return fill(e.othersT, { N: me.name, n: t.name, P: pronoun(me), p: pronoun(t) });
    }
    return fill(e.others, { N: me.name, P: pronoun(me) });
  },
};
