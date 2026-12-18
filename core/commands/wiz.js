// 巫師指令（依 ES2 等級：1 仙人 2 見習巫師 3 巫師 4 大巫師 5 天神）。不提供執行任意程式碼的指令。

import { Living, Player } from '../entity.js';
import { findLiving, findIn } from '../parser.js';
import { WIZ_NAMES, WIZ_IDS } from '../daemons/rank.js';

export default [
  {
    name: 'goto', level: 2, usage: 'goto 〈房間id|玩家〉', help: '傳送到某個房間或玩家身邊。',
    fn(me, arg, w) {
      const t = w.findPlayer(arg);
      const room = t ? t.room() : w.room(arg);
      if (!room) return me.tell('沒有這個地方。\n');
      w.d.move.teleport(me, room, `${me.name}化作一道光消失了。\n`, `${me.name}從一道光中走了出來。\n`);
    },
  },
  {
    name: 'summon', level: 3, usage: 'summon 〈玩家〉', help: '把玩家召喚到身邊。',
    fn(me, arg, w) {
      const t = w.findPlayer(arg);
      if (!t) return me.tell('沒有這位玩家。\n');
      t.tell(`{HIY}一股無形的力量把你拉到了${me.name}的身邊。{NOR}\n`);
      w.d.move.teleport(t, me.room(), `${t.name}被一道光捲走了。\n`, `${t.name}被一道光送了過來。\n`);
    },
  },
  {
    name: 'heal', level: 2, usage: 'heal [對象]', help: '完全恢復對象的氣血、精神、內力與飲食。',
    fn(me, arg) {
      const t = arg ? findLiving(me, arg) : me;
      if (!t) return me.tell('這裡沒有這個人。\n');
      t.fullHeal();
      t.food = t.maxFood;
      t.water = t.maxWater;
      t.unconscious = 0;
      me.tell(`${t.name}完全恢復了。\n`);
    },
  },
  {
    name: 'clone', level: 3, usage: 'clone 〈原型id〉', help: '複製一個物品或 NPC 到這裡。',
    fn(me, arg, w) {
      if (!w.protos.has(arg) || w.protos.get(arg).kind === 'room') return me.tell('沒有這個原型。\n');
      const o = w.clone(arg);
      if (o instanceof Living) {
        o.home = me.room().id;
        o.moveTo(me.room());
      } else o.moveTo(me);
      me.tell(`你變出了${o.short()}。\n`);
    },
  },
  {
    name: 'dest', level: 3, usage: 'dest 〈對象〉', help: '銷毀一個物品或 NPC。',
    fn(me, arg, w) {
      const o = findIn([...me.inv, ...me.room().inv], arg);
      if (!o || o instanceof Player) return me.tell('找不到，或不能銷毀玩家。\n');
      if (o instanceof Living) w.removeLiving(o);
      else o.moveTo(null);
      me.tell(`${o.name}化為灰燼。\n`);
    },
  },
  {
    name: 'zreset', aliases: ['zone-reset', 'wizreset'], level: 3, usage: 'zreset [區域id]', help: '巫師用：立刻重置區域（玩家帳號角色重置請用 reset）。',
    fn(me, arg, w) {
      const z = w.zones.get(arg || me.room().zone);
      if (!z) return me.tell('沒有這個區域。\n');
      w.resetZone(z);
      me.tell(`區域 ${z.name} 已重置。\n`);
    },
  },
  {
    name: 'stat', level: 2, usage: 'stat 〈對象〉', help: '查看對象的內部數值。',
    fn(me, arg, w) {
      const t = arg ? findLiving(me, arg) || w.findPlayer(arg) : me;
      if (!t) return me.tell('找不到。\n');
      me.tell(`${t.short()} proto=${t.protoId || '-'} uid=${t.uid}
  hp ${t.hp}/${t.maxHp} jing ${t.jing}/${t.maxJing} neili ${t.neili}/${t.maxNeili} exp ${t.exp} pot ${t.pot}
  attrs ${JSON.stringify(t.attrs)} realm ${t.realm} family ${t.family} level ${t.level ?? '-'}
  skills ${JSON.stringify(t.skills)}
  enabled ${JSON.stringify(t.enabled)}
  targets ${t.targets.map((x) => x.name).join(',') || '-'} busy ${t.busy} uncon ${t.unconscious}\n`);
    },
  },
  {
    name: 'setstat', level: 4, usage: 'setstat 〈玩家〉 <exp|pot|gold|realm|maxneili> 〈數值〉', help: '直接設定玩家數值（測試用）。',
    fn(me, arg, w) {
      const [who, key, val] = arg.split(/\s+/);
      const t = w.findPlayer(who);
      const map = { exp: 'exp', pot: 'pot', gold: 'gold', realm: 'realm', maxneili: 'maxNeili' };
      if (!t || !map[key] || isNaN(Number(val))) return me.tell('用法：setstat 〈玩家〉 <exp|pot|gold|realm|maxneili> 〈數值〉\n');
      t[map[key]] = Number(val);
      me.tell(`${t.name} 的 ${key} 設為 ${val}。\n`);
    },
  },
  {
    name: 'promote', level: 5, usage: 'promote 〈玩家〉 〈0-5〉', help: '調整巫師等級：0 玩家 1 仙人 2 見習巫師 3 巫師 4 大巫師 5 天神。',
    async fn(me, arg, w) {
      const [who, lv] = arg.split(/\s+/);
      const t = w.findPlayer(who);
      const n = Number(lv);
      if (!t || !(n >= 0 && n <= 5)) return me.tell('用法：promote 〈線上玩家〉 〈0-5〉\n');
      t.wiz = n;
      await w.d.login.save(t);
      me.tell(`${t.name} 現在是${WIZ_NAMES[n]} ${WIZ_IDS[n]}。\n`);
      t.tell(`{HIY}你被調整為${WIZ_NAMES[n]}。{NOR}\n`);
    },
  },
  {
    name: 'comet', level: 4, usage: 'comet [分鐘]', help: '立刻開始史坦德彗星接近事件。',
    fn(me, arg, w) {
      w.d.nature.startComet(Number(arg) || w.config.cometLastMin);
    },
  },
  {
    name: 'shutdown', level: 5, usage: 'shutdown', help: '存檔並關閉伺服器。',
    async fn(me, arg, w) {
      w.d.channel.system('{HIR}【系統】伺服器即將關閉，所有人的資料都已存檔。{NOR}');
      await w.saveAll();
      if (w.onShutdown) w.onShutdown();
    },
  },
];
