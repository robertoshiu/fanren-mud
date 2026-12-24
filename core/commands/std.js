// 標準指令：觀察、移動、物品、裝備、飲食、跟隨。

import { ITEM_CATS, catKey, isPrecious, itemCat, itemSummary, UNDO_MS } from '../content/item-cats.js';
import { Item, Living, Player } from '../entity.js';
import { findIn, findItem, findLiving } from '../parser.js';
import { DIR_ALIASES, cnum, link } from '../text.js';
import { askTopics } from '../content/npc-dialogue.js';
import { SLOT_NAMES } from '../daemons/move.js';

function takeAll(me, from, w) {
  const cur = w?.pureLingjie ? '靈石' : '星團幣';
  const list = from.inv.filter((o) => o instanceof Item && !o.has('noget') && !o.equipped);
  if (!list.length && !from.gold) return me.tell('沒有東西可以拿。\n');
  const taken = [];
  for (const it of list) {
    if (w.d.items && !w.d.items.canCarry(me, it)) {
      me.tell(`你身上太重了，拿不動${it.short()}。\n`);
      continue;
    }
    it.moveTo(me);
    taken.push(it);
    me.tell(`你撿起${w.d.items ? w.d.items.colorName(it) : it.short()}。\n`);
  }
  if (from.gold) {
    me.gold += from.gold;
    me.tell(`你拿到了 ${from.gold} 枚${cur}。\n`);
    from.gold = 0;
  }
  me.room().broadcast(`${me.name}從${from === me.room() ? '地上' : from.name + '裡'}撿起了一些東西。\n`, me);
  for (const it of taken) w.d.quest?.onGet(me, it);
}

// 全部丟棄（可限一類）。指定法寶或信物時視為明確要丟，只保留裝備中、鎖定與任務物品。
function dropAll(me, w, word) {
  const cat = word ? catKey(word) : null;
  if (word && !cat) return me.tell(`沒有「${word}」這個分類。分類有：${ITEM_CATS.map(([, label]) => label).join('、')}。\n`);
  const pool = me.inv.filter((o) => o instanceof Item && !o.equipped && (!cat || itemCat(w, o) === cat));
  const asked = cat === 'treasure' || cat === 'token';
  const go = pool.filter((o) => !o.locked && !o.has('quest') && (asked || !isPrecious(w, o)));
  const kept = pool.length - go.length;
  const note = kept ? `另有 ${kept} 件已鎖定或貴重的東西沒有丟。` : '';
  if (!go.length) return me.tell(`你身上沒有可丟下的東西。${note}\n`);
  const room = me.room();
  for (const it of go) it.moveTo(room);
  me.bagUndo = { kind: 'drop', items: go, room, until: Date.now() + UNDO_MS };
  const text = `丟下了 ${go.length} 件：${itemSummary(go)}。`;
  me.tell(`你${text}${note}（一分鐘內可用 {LINK=undo|dir}復原{/LINK} 撿回）\n`);
  room.broadcast(`${me.name}${text}\n`, me);
  w.d.ui?.push(me, 'inv');
}

export default [
  {
    name: 'look', aliases: ['l', '看'], free: true, usage: 'look [目標|方向|細節]',
    help: '觀察四周、某個人、某件物品、某個方向或房間裡的細節。',
    fn(me, arg, w) {
      if (!arg) return w.d.move.look(me);
      const room = me.room();
      const dir = DIR_ALIASES[arg];
      if (dir && room.exits[dir]) {
        const r = w.room(room.exits[dir]);
        return me.tell(r ? `往那邊看去，是${r.name}。\n` : '那邊一片模糊。\n');
      }
      const t = findIn(room.inv, arg) || findIn(me.inv, arg);
      if (t) return w.d.move.lookAt(me, t);
      const d = room.detail(arg);
      if (d) return me.tell(d + '\n');
      if (!w.pureLingjie && (arg === 'fatima' || arg === '法提瑪')) return w.d.fatima?.status(me);
      me.tell('你要看什麼？\n');
    },
  },
  {
    name: 'exits', aliases: ['出口'], free: true, help: '列出這裡的出口。',
    fn(me, arg, w) {
      w.d.move.exits(me);
    },
  },
  {
    name: 'map', aliases: ['地圖'], free: true, usage: 'map [atlas|renjie|lingjie|xianjie|zone|world|check]',
    help: '顯示附近的小地圖；map atlas 三界星圖總覽、map renjie／lingjie／xianjie 各界全圖、map zone 當前板塊座標圖、map check 座標拓撲檢核。',
    fn(me, arg, w) {
      if (arg && w.d.worldmap) return w.d.worldmap.command(me, arg);
      w.d.move.map(me);
    },
  },
  {
    name: 'atlas', aliases: ['星圖', '三界星圖'], free: true, usage: 'atlas [renjie|lingjie|xianjie|zone|check]',
    help: '《凡人修仙・三界星圖》：三界疆域總覽、各界全圖與座標拓撲檢核。',
    fn(me, arg, w) {
      if (w.d.worldmap) return w.d.worldmap.command(me, arg || 'atlas');
      me.tell('三界星圖尚未掛載。\n');
    },
  },
  {
    name: 'go', aliases: ['走'], usage: 'go 〈方向〉', help: '往某個方向走。也可以直接輸入方向，例如 n、north、北。',
    fn(me, arg, w) {
      const d = DIR_ALIASES[arg] || arg;
      if (!d) return me.tell('你要往哪裡走？\n');
      w.d.move.go(me, d);
    },
  },
  {
    name: 'get', aliases: ['take', '撿', '拿'], usage: 'get 〈物品〉|all [from 〈容器〉]',
    help: '撿起地上的東西，或從屍體裡拿東西：get all from corpse。',
    fn(me, arg, w) {
      if (me.ghost) return me.tell('你只是一縷魂魄，碰不到任何東西。\n');
      if (!arg) return me.tell('你要撿什麼？\n');
      const m = arg.match(/^(.+?)\s+from\s+(.+)$/i);
      const room = me.room();
      if (m) {
        const box = findIn([...room.inv, ...me.inv], m[2], (o) => o instanceof Item && o.isContainer);
        if (!box) return me.tell('這裡沒有那樣容器。\n');
        if (m[1] === 'all') return takeAll(me, box, w);
        if (/^(gold|money|錢|星團幣|靈石)$/.test(m[1])) {
          if (!box.gold) return me.tell('裡面沒有錢。\n');
          me.gold += box.gold;
          me.tell(`你從${box.name}裡拿到 ${box.gold} 枚${w.pureLingjie ? '靈石' : '星團幣'}。\n`);
          box.gold = 0;
          return;
        }
        const it = findIn(box.inv, m[1], (o) => o instanceof Item);
        if (!it) return me.tell(`${box.name}裡沒有這樣東西。\n`);
        if (w.d.items && !w.d.items.canCarry(me, it)) return me.tell(`你身上的東西太重了，拿不動${it.name}。\n`);
        it.moveTo(me);
        me.tell(`你從${box.name}裡拿出${it.short()}。\n`);
        w.d.fanren?.hintItemAcquired?.(me, it);
        return w.d.quest?.onGet(me, it);
      }
      if (arg === 'all') return takeAll(me, room, w);
      const it = findIn(room.inv, arg, (o) => o instanceof Item);
      if (!it) return me.tell('這裡沒有這樣東西。\n');
      if (it.has('noget')) return me.tell(`${it.name}拿不起來。\n`);
      if (w.d.items && !w.d.items.canCarry(me, it)) return me.tell(`你身上的東西太重了，拿不動${it.name}。（負重 ${w.d.items.carried(me)}/${w.d.items.maxWeight(me)}）\n`);
      it.moveTo(me);
      me.tell(`你撿起${it.short()}。\n`);
      room.broadcast(`${me.name}撿起${it.short()}。\n`, me);
      w.d.fanren?.hintItemAcquired?.(me, it);
      w.d.quest?.onGet(me, it);
    },
  },
  {
    name: 'drop', aliases: ['丟'], usage: 'drop 〈物品〉|all [分類]',
    help: '丟下身上的東西。任務物品不能丟。drop all 會保留裝備中、已鎖定的物品，以及法寶、信物與稀有以上的東西；drop all 材料 只丟那一類。一分鐘內可用 undo 復原。',
    fn(me, arg, w) {
      const m = String(arg || '').trim().match(/^(?:all|全部)(?:\s+(\S+))?$/i);
      if (m) return dropAll(me, w, m[1]);
      if (!arg) return me.tell('你要丟什麼？\n');
      const room = me.room();
      const list = [findIn(me.inv, arg, (o) => o instanceof Item)];
      if (!list[0]) return me.tell('你身上沒有這樣東西。\n');
      for (const it of list) {
        if (it.has('quest')) {
          me.tell(`${it.name}很重要，你捨不得丟。\n`);
          continue;
        }
        if (it.locked) {
          me.tell(`${it.name}已鎖定（輸入 keep ${it.name} off 解除）。\n`);
          continue;
        }
        if (it.equipped) {
          me.tell(`你得先卸下${it.name}。\n`);
          continue;
        }
        it.moveTo(room);
        me.tell(`你丟下${it.short()}。\n`);
        room.broadcast(`${me.name}丟下${it.short()}。\n`, me);
      }
    },
  },
  {
    name: 'keep', aliases: ['lock', '鎖定', '上鎖'], free: true, usage: 'keep 〈物品〉 [on|off]',
    help: '鎖定／解鎖背包物品；鎖定後免疫 temper（淬體）、sell（賣出）與 drop（丟棄）。',
    fn(me, arg, w) {
      const m = String(arg || '').trim().match(/^(.+?)(?:\s+(on|off|開|關|鎖|解))?$/i);
      if (!m) {
        const locked = me.inv.filter((o) => o instanceof Item && o.locked);
        return me.tell(locked.length
          ? `已鎖定物品（${locked.length}）：${locked.map((o) => o.name).join('、')}\n用法：keep 〈物品〉 [on|off]\n`
          : '目前沒有鎖定任何物品。用法：keep 〈物品〉 [on|off]（鎖定後不會被 temper／sell／drop 誤刪）。\n');
      }
      const it = findIn(me.inv, m[1], (o) => o instanceof Item);
      if (!it) return me.tell('你身上沒有這樣東西。\n');
      const mode = (m[2] || '').toLowerCase();
      if (mode === 'on' || mode === '開' || mode === '鎖') it.locked = true;
      else if (mode === 'off' || mode === '關' || mode === '解') delete it.locked;
      else it.locked = !it.locked;
      me.tell(it.locked
        ? `{HIY}已鎖定「${it.name}」：免疫淬體（temper）、賣出（sell）與丟棄（drop）。{NOR}\n`
        : `{CYN}已解除「${it.name}」的鎖定。{NOR}\n`);
      w.d?.ui?.push?.(me, 'inv');
    },
  },
  {
    name: 'give', aliases: ['給'], usage: 'give 〈物品〉 to 〈對象〉  或  give 〈數目〉 gold to 〈對象〉',
    help: '把東西或錢財交給別人。交任務物品給 NPC 也用這個指令；把兵器或防具給模擬玩家，他們會換上更好的裝備。',
    fn(me, arg, w) {
      const m = arg.match(/^(.+?)\s+to\s+(.+)$/i);
      if (!m) return me.tell('用法：give 〈物品〉 to 〈對象〉\n');
      const t = findLiving(me, m[2]);
      if (!t || t === me) return me.tell('這裡沒有這個人。\n');
      const gm = m[1].match(/^(\d+)\s*(gold|星團幣|靈石|錢)$/i);
      if (gm) {
        const n = Number(gm[1]);
        if (n <= 0 || n > me.gold) return me.tell('你沒有那麼多錢。\n');
        me.gold -= n;
        t.gold += n;
        const cur = w.pureLingjie ? '靈石' : '星團幣';
        me.tell(`你給了${t.name} ${n} 枚${cur}。\n`);
        t.tell(`${me.name}給了你 ${n} 枚${cur}。\n`);
        return;
      }
      const it = findIn(me.inv, m[1], (o) => o instanceof Item);
      if (!it) return me.tell('你身上沒有這樣東西。\n');
      if (it.equipped) return me.tell(`你得先卸下${it.name}。\n`);
      if (!(t instanceof Player)) {
        if (t.sim && w.d.sim.giveGear(me, t, it)) return;
        if (w.d.quest?.onGive(me, t, it)) return;
        if (t.isFatima && t.owner === me) return w.d.fatima.gift(me, it);
        return me.tell(`${t.name}對你搖了搖頭，看來不想要這個東西。\n`);
      }
      it.moveTo(t);
      me.tell(`你把${it.short()}交給${t.name}。\n`);
      t.tell(`${me.name}給了你${it.short()}。\n`);
      me.room().broadcast(`${me.name}把${it.short()}交給${t.name}。\n`, me, t);
    },
  },
  {
    name: 'inventory', aliases: ['i', 'inv', '背包'], free: true, help: '看你身上帶了什麼。',
    fn(me, arg, w) {
      const items = me.inv.filter((o) => o instanceof Item);
      const I = w.d.items;
      let out = I ? `負重 ${I.carried(me)}/${I.maxWeight(me)}。` : '';
      out += `你身上帶著 ${me.gold} 枚${w.pureLingjie ? '靈石' : '星團幣'}`;
      if (!items.length) return me.tell(out + '，除此之外什麼也沒有。\n');
      out += '，還有：\n';
      for (const line of w.d.move.groupItems(items.filter((x) => !x.equipped))) out += `  ${line}\n`;
      for (const it of items.filter((x) => x.equipped)) out += `  {HIW}□{NOR}${I ? I.colorName(it) : it.short()}（${SLOT_NAMES[it.equipped]}）\n`;
      me.tell(out);
    },
  },
  {
    name: 'wield', aliases: ['裝備', '持'], usage: 'wield 〈武器〉 [右手|左手]', help: '拿起武器。六類兵器（劍、刀、鞭、棍、法器、拳套）各有一御寶槽，可同時裝備：不指定左右手時自動放進對應類別的槽位，同類再換即替換該類舊兵器。舊式指定右手／左手仍保留 weapon／offhand 槽。已裝備的類別都解鎖對應絕招，傷害主兵器 100%＋其餘御寶折算加成（上限 2 倍）。強力兵器需要一定修真境界才駕馭得了。',
    fn(me, arg, w) {
      const HANDS = { right: 'weapon', 右手: 'weapon', main: 'weapon', left: 'offhand', 左手: 'offhand', off: 'offhand', offhand: 'offhand' };
      const SLOT_NAMES = { weapon_sword: '御劍', weapon_blade: '佩刀', weapon_whip: '靈鞭', weapon_staff: '靈棍', weapon_spells: '法器', weapon_unarmed: '拳套' };
      let word = arg;
      let hand = null;
      const m = String(arg).match(/^(.+?)\s+(right|left|main|off|offhand|右手|左手)$/i);
      if (m) {
        word = m[1];
        hand = HANDS[m[2].toLowerCase()] || HANDS[m[2]];
      }
      const it = findIn(me.inv, word, (o) => o instanceof Item && !o.equipped) || findIn(me.inv, word, (o) => o instanceof Item);
      if (!it) return me.tell('你身上沒有這樣東西。\n');
      if (!it.weapon) return me.tell(`${it.name}不是武器。\n`);
      if (it.equipped) return me.tell(`你已經裝備著${it.name}了。\n`);
      const why = w.d.items?.canEquip(me, it);
      if (why) return me.tell(why + '\n');
      // v110：不指定左右手時依兵器類別分槽（劍→weapon_sword、刀→weapon_blade…），六類可同時御使。
      const slot = hand || `weapon_${it.weapon.skill}`;
      const old = me.equip[slot];
      if (old) {
        old.equipped = null;
        me.tell(`你放下了${old.name}。\n`);
      }
      me.equip[slot] = it;
      it.equipped = slot;
      const slotName = SLOT_NAMES[slot] || (slot === 'offhand' ? '左手' : slot === 'weapon' ? '右手' : '兵器');
      me.act(`${me.name}御起了${it.short()}（${slotName}）。\n`, `你御起了${it.short()}（${slotName}）。\n`);
      const ws = me.weapons();
      if (ws.length >= 2) {
        const S = w.d.skills;
        const cats = [...new Set(ws.map((x) => x.weapon.skill))];
        me.tell(`{HIC}你同時御使 ${ws.length} 把兵器（${cats.map((c) => S.name(c)).join('、')}），絕招類別全部解鎖；傷害以主兵器 100%＋其餘御寶折算（上限 2 倍）計算。{NOR}\n`);
      }
    },
  },
  {
    name: 'wear', aliases: ['穿', '戴'], usage: 'wear 〈防具〉|all', help: '穿上防具。強力的護具需要一定的修真境界；飾品有兩格（飾品一、飾品二），可同時戴兩件。',
    fn(me, arg, w) {
      const list = arg === 'all' ? me.inv.filter((o) => o instanceof Item && o.armor && !o.equipped) : [findIn(me.inv, arg, (o) => o instanceof Item)];
      if (!list[0]) return me.tell(arg === 'all' ? '你沒有可以穿的東西。\n' : '你身上沒有這樣東西。\n');
      for (const it of list) {
        if (!it.armor) {
          me.tell(`${it.name}不能穿在身上。\n`);
          continue;
        }
        if (it.equipped) continue;
        const why = w.d.items?.canEquip(me, it);
        if (why) {
          me.tell(why + '\n');
          continue;
        }
        let slot = it.armor.slot;
        if (slot === 'accessory') {
          // 飾品有兩格：先填飾品一，再填飾品二；兩格都滿就拒絕第三件。
          slot = !me.equip.accessory ? 'accessory' : !me.equip.accessory2 ? 'accessory2' : null;
          if (!slot) {
            me.tell(`你已經戴著${me.equip.accessory.name}和${me.equip.accessory2.name}兩件飾品了；先用 remove 卸下一件。\n`);
            continue;
          }
        }
        if (me.equip[slot]) {
          me.tell(`你已經穿著${me.equip[slot].name}了。\n`);
          continue;
        }
        me.equip[slot] = it;
        it.equipped = slot;
        me.act(`${me.name}穿上了${it.short()}。\n`, `你穿上了${it.short()}。\n`);
      }
    },
  },
  {
    name: 'remove', aliases: ['unwield', '脫', '卸'], usage: 'remove 〈裝備〉|all', help: '卸下武器或防具。',
    fn(me, arg) {
      const list = arg === 'all' ? me.inv.filter((o) => o.equipped) : [findIn(me.inv, arg, (o) => o instanceof Item && o.equipped)];
      if (!list[0]) return me.tell('你沒有裝備這樣東西。\n');
      for (const it of list) {
        delete me.equip[it.equipped];
        it.equipped = null;
        me.act(`${me.name}卸下了${it.short()}。\n`, `你卸下了${it.short()}。\n`);
      }
      // 右手的卸下了、左手還有：換到右手（出招看右手）
      if (!me.equip.weapon && me.equip.offhand) {
        me.equip.weapon = me.equip.offhand;
        me.equip.weapon.equipped = 'weapon';
        delete me.equip.offhand;
        me.tell(`你把${me.equip.weapon.name}換到了右手。\n`);
      }
    },
  },
  {
    name: 'eat', aliases: ['吃'], usage: 'eat 〈食物〉', help: '吃東西。丹藥也用 eat 服下。',
    fn(me, arg, w) {
      const confirm = /\s+(?:yes|確定)$/i.test(arg);
      const it = findIn(me.inv, confirm ? arg.replace(/\s+(?:yes|確定)$/i, '') : arg, (o) => o instanceof Item);
      if (!it) return me.tell('你身上沒有這樣東西。\n');
      if (it.pill) {
        me.pillConfirmed = confirm;
        try { return w.d.cultivate.usePill(me, it); } finally { me.pillConfirmed = false; }
      }
      if (it.type !== 'food') return me.tell(`${it.name}不能吃。\n`);
      if (me.food >= me.maxFood) return me.tell('你已經吃得很飽了。\n');
      me.food = Math.min(me.maxFood, me.food + it.food);
      me.act(`${me.name}拿起${it.name}吃了起來。\n`, `你吃下了${it.name}。${me.food >= me.maxFood ? '你覺得飽了。' : ''}\n`);
      it.moveTo(null);
    },
  },
  {
    name: 'drink', aliases: ['喝'], usage: 'drink [水袋]', help: '喝水。在有水源的地方可以直接 drink。',
    fn(me, arg, w) {
      if (me.water >= me.maxWater) return me.tell('你一點也不渴。\n');
      const room = me.room();
      if (!arg && (room.detail('井') || room.detail('泉') || room.detail('水') || room.has('water'))) {
        me.water = me.maxWater;
        return me.act(`${me.name}捧起水來喝了幾口。\n`, '你捧起清水喝了個痛快。\n');
      }
      const it = arg ? findIn(me.inv, arg, (o) => o instanceof Item) : me.inv.find((o) => o.drink);
      if (!it || !it.drink) return me.tell('你沒有可以喝的東西。\n');
      if (it.uses <= 0) return me.tell(`${it.name}已經空了。\n`);
      it.uses--;
      me.water = Math.min(me.maxWater, me.water + it.drink);
      me.act(`${me.name}拿起${it.name}喝了一口。\n`, `你拿起${it.name}喝了一口。${it.uses <= 0 ? `${it.name}已經空了。` : ''}\n`);
    },
  },
  {
    name: 'fill', aliases: ['裝水'], usage: 'fill 〈水袋〉', help: '在有水源的地方把水袋裝滿。',
    fn(me, arg) {
      const room = me.room();
      if (!(room.detail('井') || room.detail('泉') || room.detail('水') || room.has('water'))) return me.tell('這裡沒有水源。\n');
      const it = arg ? findIn(me.inv, arg, (o) => o instanceof Item) : me.inv.find((o) => o.drink);
      if (!it || !it.drink) return me.tell('你沒有可以裝水的容器。\n');
      it.uses = 5;
      me.tell(`你把${it.name}裝滿了水。\n`);
    },
  },
  {
    name: 'follow', aliases: ['跟隨'], usage: 'follow 〈對象〉|none', help: '跟著某人行動；follow none 停止跟隨。',
    fn(me, arg) {
      if (!arg || arg === 'none') {
        if (me.leader) {
          me.leader.followers = me.leader.followers.filter((x) => x !== me);
          me.leader.tell(`${me.name}不再跟隨你了。\n`);
          me.leader = null;
        }
        return me.tell('你不再跟隨任何人。\n');
      }
      const t = findLiving(me, arg);
      if (!t || t === me) return me.tell('這裡沒有這個人。\n');
      if (me.leader) me.leader.followers = me.leader.followers.filter((x) => x !== me);
      me.leader = t;
      t.followers.push(me);
      me.tell(`你決定跟隨${t.name}一起行動。\n`);
      t.tell(`${me.name}決定跟隨你一起行動。\n`);
    },
  },
  {
    name: 'ask', aliases: ['問'], usage: 'ask 〈對象〉 about 〈話題〉', help: '向 NPC 打聽事情。接任務、拜師前打聽都用它。只打 ask 〈對象〉 會列出可問的話題。',
    fn(me, arg, w) {
      const topicLinks = (npc) => {
        if (npc instanceof Player) return '';
        const key = w.d.move.keyword(npc);
        const list = askTopics(npc.ask).slice(0, 8).map((k) => link(`ask ${key} about ${k}`, `［${k}］`, 'cmd'));
        return list.length ? `{CYN}可以問：{NOR}${list.join('　')}\n` : '';
      };
      const m = arg.match(/^(.+?)\s+about\s+(.+)$/i) || arg.match(/^(\S+)\s+(.+)$/);
      if (!m) {
        const who = arg.trim() && findLiving(me, arg.trim());
        const links = who && who !== me ? topicLinks(who) : '';
        return me.tell(links || '用法：ask 〈對象〉 about 〈話題〉\n');
      }
      const t = findLiving(me, m[1]);
      if (!t || t === me) return me.tell('這裡沒有這個人。\n');
      const topic = m[2].trim();
      me.tell(`你向${t.name}打聽有關「${topic}」的消息。\n`);
      me.room().broadcast(`${me.name}向${t.name}打聽有關「${topic}」的消息。\n`, me, t);
      if (t instanceof Player) return t.tell(`${me.name}向你打聽有關「${topic}」的消息。\n`);
      if (t.unconscious > 0) return me.tell(`${t.name}昏迷不醒，沒辦法回答你。\n`);
      if (w.d.quest?.onAsk(me, t, topic)) return;
      const ans = t.answer?.(topic);
      if (ans) t.say(ans);
      else me.tell(`${t.name}搖搖頭，說道：「這個我不太清楚。」\n`);
      const links = topicLinks(t);
      if (links) me.tell(links);
    },
  },
];

export { cnum, Living };
