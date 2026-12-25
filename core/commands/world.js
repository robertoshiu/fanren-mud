// 世界系統指令：任務、商店錢莊當鋪、法提瑪、MH、國家、社交。

import { itemSummary, UNDO_MS } from '../content/item-cats.js';
import { isInnerStock } from '../content/sanjie-economy.js';
import { Item, Npc } from '../entity.js';
import { findIn, findLiving } from '../parser.js';
import { pad } from '../text.js';

function npcWith(me, flag) {
  return me.room().livings().find((l) => l instanceof Npc && l.has(flag) && l.unconscious <= 0) || null;
}

function shopkeeper(me) {
  return me.room().livings().find((l) => l instanceof Npc && l.shop && l.unconscious <= 0) || null;
}

const sellRatio = (w, it) => w.d.service.sellRatio(it);

export default [
  {
    name: 'quest', aliases: ['任務'], free: true, usage: 'quest [cancel <門派名>]', help: '查看任務日誌；quest cancel 放棄師門任務（同時身負多門時用 quest cancel <門派名> 指定）。',
    fn(me, arg, w) {
      const m = String(arg || '').trim().match(/^(?:cancel|放棄|取消)(?:\s+(.+))?$/i);
      if (m) return w.d.quest.cancelSect(me, m[1] || '');
      w.d.quest.log(me);
    },
  },
  // ---------- 經濟 ----------
  {
    name: 'list', aliases: ['商品'], free: true, help: '查看商人賣些什麼。',
    fn(me, arg, w) {
      const s = shopkeeper(me);
      if (!s) return me.tell('這裡沒有在做生意的人。\n');
      let o = `${s.name}販售的商品：\n`;
      let inner = '';
      const level = w.d.leveling?.levelOf?.(me) || 1;
      for (const ref of s.shop.sells) {
        const p = w.protos.get(w.resolveId(s.proto.zone, ref));
        if (!p) continue;
        const row = `  ${pad(`${p.name}(${p.ids?.[0] || ''})`, 30)}${p.value} ${w.pureLingjie ? '靈石' : '星團幣'}\n`;
        if (w.pureLingjie && isInnerStock(level, p)) inner += row;
        else o += row;
      }
      if (inner) o += `{CYN}【內閣】以下遠超你目前的修為或身家：{NOR}\n${inner}`;
      me.tell(o + '用 buy 〈物品〉 購買。\n');
    },
  },
  {
    name: 'buy', aliases: ['買'], usage: 'buy 〈物品〉 [數量]', help: '向商人買東西。',
    fn(me, arg, w) {
      const s = shopkeeper(me);
      if (!s) return me.tell('這裡沒有在做生意的人。\n');
      const m = arg.match(/^(.+?)(?:\s+(\d+))?$/);
      const word = m?.[1];
      const n = Math.min(20, Math.max(1, Number(m?.[2]) || 1));
      const id = s.shop.sells.map((r) => w.resolveId(s.proto.zone, r)).find((id) => {
        const p = w.protos.get(id);
        return p && (p.name === word || (p.ids || []).map((x) => x.toLowerCase()).includes(String(word).toLowerCase()));
      });
      if (!id) return s.say('我這裡沒有賣這個。');
      const p = w.protos.get(id);
      const price = p.value * n;
      const cur = w.pureLingjie ? '靈石' : '星團幣';
      if (me.gold < price) return s.say(`${n > 1 ? `${n} 份` : ''}${p.name}要 ${price} ${cur}，你的錢不夠喔。`);
      const I = w.d.items;
      if (I && I.carried(me) + (p.weight ?? 1) * n > I.maxWeight(me)) return s.say(`你身上已經太重了，帶不走${n > 1 ? `${n} 份` : ''}${p.name}。`);
      me.gold -= price;
      let bought = null;
      for (let i = 0; i < n; i++) {
        bought = w.clone(id);
        bought.moveTo(me);
      }
      me.tell(`你花了 ${price} ${cur}，向${s.name}買下${n > 1 ? `${n}${p.unit || '個'}` : ''}${p.name}。\n`);
      me.room().broadcast(`${me.name}向${s.name}買了些東西。\n`, me);
      if (bought) w.d.fanren?.hintItemAcquired?.(me, bought);
    },
  },
  {
    name: 'sell', aliases: ['賣', 'pawn'], usage: 'sell 〈物品〉 [數量|all]', help: '把東西賣掉（一般四成價，靈界功法／秘笈六成價）：當鋪／坊市收購掌櫃什麼都收，藏經書商專收秘笈，其他商店收自己有在賣的同類東西。一次賣多個：sell 獸皮 5、sell 獸皮 all（或 sell all 獸皮）。穿戴中的、劇情物品不會被賣掉。',
    fn(me, arg, w) {
      const S = w.d.service;
      let word = arg.trim();
      let want = 1;
      let m = word.match(/^(?:all|全部)\s+(.+)$/i);
      if (m) [word, want] = [m[1], Infinity];
      else if ((m = word.match(/^(.+?)\s+(all|全部|\d+)$/i))) [word, want] = [m[1], /^\d+$/.test(m[2]) ? Math.max(1, Number(m[2])) : Infinity];
      // 同名的東西優先賣沒穿戴的那一件
      const it = findIn(me.inv, word, (o) => o instanceof Item && !o.equipped) || findIn(me.inv, word, (o) => o instanceof Item);
      const anyShop = npcWith(me, 'pawn') || npcWith(me, 'bookshop') || shopkeeper(me);
      if (!anyShop) return me.tell('這裡沒有收東西的地方，得去當鋪、坊市收購掌櫃或商店。\n');
      if (!it) return me.tell('你身上沒有這樣東西。\n');
      const s = S.buyerFor(me, it);
      if (!s) return anyShop.say(`${it.name}我這裡不收，拿去當鋪、坊市或專門的店問問吧。`);
      if (it.has('quest')) return s.say('這東西看起來很重要，我可不敢收。');
      if (it.locked) return me.tell(`${it.name}已鎖定，不能賣出（輸入 keep ${it.name} off 解除）。\n`);
      if (it.equipped) return me.tell(`你得先卸下${it.name}。\n`);
      const ratio = sellRatio(w, it);
      const unit = Math.floor(it.value * ratio);
      if (unit <= 0) return s.say('這東西不值錢，我不收。');
      // 一般品質、沒強化的同一種東西才算「相同物品」；精良以上或強化過的一次只賣一件
      const plain = (o) => !(o.quality && o.quality !== 'common') && !o.plus;
      const batch = plain(it) && want > 1
        ? me.inv.filter((o) => o instanceof Item && o.protoId === it.protoId && !o.equipped && !o.locked && !o.has('quest') && plain(o)).slice(0, want)
        : [it];
      const total = batch.reduce((a, o) => a + Math.floor(o.value * sellRatio(w, o)), 0);
      for (const o of batch) o.moveTo(null);
      me.gold += total;
      const n = batch.length;
      me.tell(`你把${n > 1 ? `${n}${it.unit || '個'}` : ''}${it.name}賣給${s.name}，得到 ${total} ${w.pureLingjie ? '靈石' : '星團幣'}。\n`);
      w.d.ui?.push(me, 'inv');
    },
  },
  {
    name: 'sellmany', aliases: ['批量賣出'], usage: 'sellmany 〈物品〉 〈數量〉, …', help: '一次賣出多種東西，用逗號分隔，例如 sellmany 獸皮 5, 鐵刀 2。一分鐘內在原地可用 undo 買回。',
    fn(me, arg, w) {
      const S = w.d.service;
      const taken = new Set();
      const sold = [];
      let total = 0;
      let buyer = null;
      for (const part of String(arg || '').split(/[,，]/).slice(0, 300)) {
        const m = part.trim().match(/^(.+?)(?:\s+(\d+))?$/);
        if (!m) continue;
        const first = findIn(me.inv, m[1], (o) => o instanceof Item && !o.equipped && !o.locked && !taken.has(o));
        if (!first) continue;
        const plain = (o) => !(o.quality && o.quality !== 'common') && !o.plus;
        const same = plain(first) ? me.inv.filter((o) => o !== first && o instanceof Item && o.protoId === first.protoId && !o.equipped && !o.locked && !taken.has(o) && plain(o)) : [];
        for (const o of [first, ...same].slice(0, Math.max(1, Number(m[2]) || 1))) {
          const s = o.has('quest') ? null : S.buyerFor(me, o);
          const price = s ? Math.floor(o.value * sellRatio(w, o)) : 0;
          if (price <= 0) continue;
          buyer ||= s;
          taken.add(o);
          sold.push(o);
          total += price;
        }
      }
      if (!sold.length) return me.tell('沒有賣出任何東西：可能不在身上、已鎖定，或這裡不收。\n');
      for (const o of sold) o.moveTo(null);
      me.gold += total;
      me.bagUndo = { kind: 'sell', items: sold, gold: total, room: me.room(), until: Date.now() + UNDO_MS };
      me.tell(`你把${itemSummary(sold)}賣給${buyer.name}，共 ${sold.length} 件，得到 ${total} ${w.pureLingjie ? '靈石' : '星團幣'}。（一分鐘內可用 {LINK=undo|dir}復原{/LINK} 買回）\n`);
      w.d.ui?.push(me, 'inv');
    },
  },
  {
    name: 'undo', aliases: ['復原'], free: true, usage: 'undo', help: '復原上一次的全部丟棄或批量賣出（一分鐘內、還在原地）。',
    fn(me, arg, w) {
      const u = me.bagUndo;
      if (!u || Date.now() > u.until) return me.tell('沒有可以復原的動作（全部丟棄或批量賣出後一分鐘內有效）。\n');
      if (me.room() !== u.room) return me.tell('你得回到原本的地方才能復原。\n');
      const cur = w.pureLingjie ? '靈石' : '星團幣';
      if (u.kind === 'sell' && me.gold < u.gold) return me.tell(`買回需要 ${u.gold} ${cur}，你身上不夠。\n`);
      me.bagUndo = null;
      // 丟在地上的可能已被撿走，只收回還在的
      const back = u.kind === 'sell' ? u.items : u.items.filter((o) => u.room.inv.includes(o));
      for (const o of back) o.moveTo(me);
      if (u.kind === 'sell') me.gold -= u.gold;
      me.tell(u.kind === 'sell' ? `你付了 ${u.gold} ${cur}，買回 ${back.length} 件東西。\n` : `你撿回了 ${back.length} 件東西${back.length < u.items.length ? '，其餘已經不在了' : ''}。\n`);
      w.d.ui?.push(me, 'inv');
    },
  },
  {
    name: 'value', aliases: ['估價'], free: true, usage: 'value 〈物品〉', help: '請當鋪、坊市收購掌櫃或商店估價。',
    fn(me, arg, w) {
      const it = findIn(me.inv, arg, (o) => o instanceof Item);
      const anyShop = npcWith(me, 'pawn') || npcWith(me, 'bookshop') || shopkeeper(me);
      if (!anyShop) return me.tell('這裡沒有人幫你估價。\n');
      if (!it) return me.tell('你身上沒有這樣東西。\n');
      const s = w.d.service.buyerFor(me, it);
      if (!s) return anyShop.say(`${it.name}我這裡不收。`);
      s.say(it.has('quest') ? '這東西我不收。' : `${it.name}嘛……我出 ${Math.floor(it.value * sellRatio(w, it))} ${w.pureLingjie ? '靈石' : '星團幣'}。`);
    },
  },
  {
    name: 'deposit', aliases: ['存錢'], usage: 'deposit 〈數目〉|all', help: '在錢莊存錢，死了也不會少。',
    fn(me, arg, w) {
      if (!npcWith(me, 'banker') && !me.room().has('bank')) return me.tell('這裡不是錢莊。\n');
      const n = arg === 'all' ? me.gold : Number(arg);
      if (!n || n <= 0 || n > me.gold) return me.tell('你沒有那麼多錢。\n');
      me.gold -= n;
      me.bank += n;
      me.tell(`你存了 ${n} ${w.pureLingjie ? '靈石' : '星團幣'}，存款共 ${me.bank}。\n`);
    },
  },
  {
    name: 'withdraw', aliases: ['提款'], usage: 'withdraw 〈數目〉|all', help: '從錢莊領錢。',
    fn(me, arg, w) {
      if (!npcWith(me, 'banker') && !me.room().has('bank')) return me.tell('這裡不是錢莊。\n');
      const n = arg === 'all' ? me.bank : Number(arg);
      if (!n || n <= 0 || n > me.bank) return me.tell('你的存款沒有那麼多。\n');
      me.bank -= n;
      me.gold += n;
      me.tell(`你領了 ${n} ${w.pureLingjie ? '靈石' : '星團幣'}，存款剩 ${me.bank}。\n`);
    },
  },
  {
    name: 'balance', aliases: ['存款'], free: true, help: '查詢存款。',
    fn(me, arg, w) {
      const cur = w.pureLingjie ? '靈石' : '星團幣';
      me.tell(`你身上有 ${me.gold} ${cur}，錢莊存款 ${me.bank} ${cur}。\n`);
    },
  },
  {
    name: 'store', aliases: ['寄存'], usage: 'store 〈物品〉', help: '在錢莊把物品存進倉庫（最多 40 格），死了也不會掉。',
    fn(me, arg, w) {
      const it = findIn(me.inv, arg, (o) => o instanceof Item);
      if (!it) return me.tell('你身上沒有這樣東西。\n');
      w.d.items.store(me, it);
    },
  },
  {
    name: 'retrieve', aliases: ['取出'], usage: 'retrieve 〈#編號|物品〉', help: '在錢莊從倉庫取出物品。',
    fn(me, arg, w) {
      w.d.items.retrieve(me, arg);
    },
  },
  {
    name: 'storage', aliases: ['倉庫'], free: true, help: '查看你在錢莊倉庫裡存放的物品（在哪裡都能看）。',
    fn(me, arg, w) {
      w.d.items.list(me);
    },
  },
  {
    name: 'enhance', aliases: ['強化'], usage: 'enhance 〈裝備〉', help: '請鐵匠強化裝備（王都鐵匠鋪、防具鋪，或各異界的鑄兵師），最多 +10。每級武器傷害 +6%、防具護甲 +1；+4 以上要用彗星碎晶，失敗不會損壞裝備。look 裝備可以看到強化前後的數值、費用與成功率（help enhance）。',
    fn(me, arg, w) {
      const it = findIn(me.inv, arg, (o) => o instanceof Item);
      if (!it) return me.tell('你身上沒有這樣東西。\n');
      w.d.items.enhance(me, it);
    },
  },
  // ---------- 法提瑪 ----------
  {
    name: 'fatima', aliases: ['法提瑪'], free: true, usage: 'fatima [talk|stay|follow]', help: '查看你的法提瑪，或和她互動。',
    fn(me, arg, w) {
      if (!arg) return w.d.fatima.status(me);
      w.d.fatima.command(me, arg);
    },
  },
  {
    name: 'attend', aliases: ['報名'], help: '在法提瑪工房報名參加披露會，讓法提瑪選擇主人。',
    fn(me, arg, w) {
      w.d.fatima.attend(me);
    },
  },
  // ---------- MH ----------
  {
    name: 'board', aliases: ['搭乘'], usage: 'board [機型代號]', help: '在機庫搭乘你的 MH。',
    fn(me, arg, w) {
      w.d.mecha.board(me, arg);
    },
  },
  {
    name: 'disembark', aliases: ['下機'], help: '離開 MH，機體會自動回到機庫。',
    fn(me, arg, w) {
      if (me.isFighting()) return me.tell('戰鬥中打開駕駛艙等於找死！\n');
      w.d.mecha.disembark(me);
    },
  },
  {
    name: 'fire', aliases: ['發射'], usage: 'fire buster', help: '發射 MH 的破壞發射器，範圍重創。非戰區使用違反星團法，會被通緝。',
    fn(me, arg, w) {
      if (arg !== 'buster') return me.tell('用法：fire buster\n');
      w.d.mecha.fireBuster(me);
    },
  },
  {
    name: 'mhbuy', aliases: ['買機'], usage: 'mhbuy [機型代號]', help: '向機庫長購買 MH；不加代號會列出機型。',
    fn(me, arg, w) {
      const s = npcWith(me, 'mhdealer');
      if (!s) return me.tell('這裡沒有賣 MH 的人。\n');
      w.d.mecha.buy(me, s, arg);
    },
  },
  {
    name: 'refit', aliases: ['改裝', 'tuneup', 'tune-up', 'MH改裝'], free: true, usage: 'refit [engine|armor|sword|引擎|裝甲|光劍]', help: '在機庫改裝已搭乘的 MH：引擎（火力 +8%／階）、裝甲（裝甲 +12%／耐久 +10%／階）、光劍（雷射劍等，傷害 +10%／階），各 3 階，消耗星團幣與彗星碎晶／核晶；永久保留、不可重置。不加部位看現況與費用。',
    fn(me, arg, w) {
      return w.d.mecha.refit(me, arg);
    },
  },
  {
    name: 'resonance', aliases: ['共鳴', 'syncburst', 'sync-burst', '同步共鳴', 'sync'], free: true, usage: 'resonance [guard|status]（共鳴／sync burst）', help: '法提瑪同步共鳴：在 MH 上、法提瑪在身邊、同步率≥90%、能量≥30 且冷卻完成時，消耗 30 能量蓄勢。預設下一次 MH 攻擊必中並依性格倍率增傷（1.9–2.3 倍）；resonance guard 改為代償防禦，抵銷下一次擊毀座機的致命傷並回復部分氣血。每場戰鬥一次，冷卻 600 pulses。',
    fn(me, arg, w) {
      return w.d.mecha.resonance(me, arg);
    },
  },
  // ---------- 國家與社交 ----------
  {
    name: 'nation', aliases: ['國家'], usage: 'nation [found|invite|join|leave|kick|appoint|donate|disband|list]', help: '萬王之王的國家系統。',
    fn(me, arg, w) {
      if (arg && !/^(found|invite|join|leave|kick|appoint|donate|disband|list)\b/.test(arg)) {
        return w.d.channel.handle(me, 'nation', arg) || null;
      }
      w.d.nation.command(me, arg);
    },
  },
  {
    name: 'claim', aliases: ['占領'], help: '替你的國家占領這處無主據點（或擊敗守衛後奪取別國據點）。',
    fn(me, arg, w) {
      w.d.nation.claim(me);
    },
  },
  {
    // 網頁客戶端要求重送面板資料；不產生文字輸出
    name: 'ui', free: true, hidden: true, help: '（網頁客戶端內部使用）',
    fn(me, arg, w) {
      // M-06：ui map 〈區〉＝在地圖分頁預覽別的區域。
      const preview = /^map\s+(\S+)$/.exec(arg)?.[1];
      if (preview && w.zones.has(preview)) {
        const data = w.d.ui.zoneMap(preview, me);
        if (data) me.session?.data?.('map', { ...data, preview: true });
        return;
      }
      const panel = ['inv', 'skills', 'quest', 'sects', 'fabao', 'partner', 'puppet', 'pocket', 'cultivate', 'wuchang', 'cave', 'caveintel', 'titles', 'shop', 'map', ...Object.keys(w.extraPanels || {})].includes(arg) ? arg : null;
      w.d.ui.push(me, panel, true);
    },
  },
  {
    name: 'guide', aliases: ['攻略', 'walkthrough'], free: true, usage: 'guide [xiuxian|linggen|bottle|fabao|deploy|pet|aura|realm|ascend]',
    help: '攻略：依你目前的實力說明現在這個階段該做什麼、去哪裡練功、哪裡補給，以及下一個階段。guide <主題> 可看修仙新功能完整玩法（guide xiuxian 看總覽；guide aura 看各界權限）。',
    fn(me, arg, w) {
      w.d.guide?.tick(me);
      w.d.guide?.checkHints?.(me);
      const raw = String(arg || '').trim();
      if (raw) {
        const out = w.d.guide?.topic?.(me, raw);
        if (out) return me.tell(String(out).endsWith('\n') ? out : `${out}\n`);
        return;
      }
      w.d.service.guide(me);
    },
  },
  {
    name: 'features', aliases: ['功能', '系統總覽', 'feature'], free: true, usage: 'features [系統代號]',
    help: '原版復刻系統總覽：依你的實力列出已解鎖／未解鎖系統、入口指令與 travel 地點；features 〈代號〉 看詳情。',
    fn(me, arg, w) {
      me.tell(w.d.guide.features(me, arg || ''));
    },
  },
  {
    name: 'rest', aliases: ['sleep', '休息', '住店', '睡覺'], usage: 'rest', help: '在旅店、客棧、神殿或異界入口休息：氣血、精神、內力全滿，順便吃飽喝足。實力 20 以下免費，之後收一點錢。找最近的休息處：travel 旅店。',
    fn(me, arg, w) {
      w.d.service.rest(me);
    },
  },
  {
    name: 'work', aliases: ['打工', '幹活'], usage: 'work', help: '在麥田、農舍、雜貨鋪、市集、酒館、機庫、碼頭、鏢局等地方打工賺錢，每次耗一點精神。找最近可以打工的地方：travel 打工。',
    fn(me, arg, w) {
      w.d.service.work(me);
    },
  },
  {
    name: 'intel', aliases: ['情報', '打聽'], free: true, usage: 'intel [武器|防具|秘笈|名字]', help: '打聽這個世界哪裡拿得到武器、防具與武功秘笈：哪個首領或菁英會掉、誰身上帶著、哪裡地上撿得到、哪家店有賣、完成哪條劇情能拿到。',
    fn(me, arg, w) {
      w.d.service.intel(me, arg || '');
    },
  },
  {
    name: 'hunt', aliases: ['練功', '打怪', '練級'], free: true, help: '列出附近適合你等級練功的怪物：等級、會不會主動攻擊、一次幾隻、估計勝算與怎麼走過去。travel 練功 直接走到最適合的地方。',
    fn(me, arg, w) {
      w.d.service.hunt(me);
    },
  },
  {
    name: 'supply', aliases: ['補給'], free: true, help: '列出附近最近的休息處、食物商店、水源與打工處，以及怎麼走過去。',
    fn(me, arg, w) {
      w.d.service.supply(me);
    },
  },
  {
    name: 'friend', aliases: ['好友'], free: true, usage: 'friend [add|remove] [玩家代號]', help: '好友名單：friend 看名單與上線狀態，friend add 〈代號〉 加好友，friend remove 〈代號〉 移除。好友上線、下線時會通知你。',
    fn(me, arg, w) {
      const [sub, who] = arg.split(/\s+/);
      w.d.social.friend(me, sub, who);
    },
  },
  {
    name: 'next', aliases: ['下一步'], free: true, help: '不知道該做什麼時，給你兩三個建議。完整的流程看 guide（攻略）。',
    fn(me, arg, w) {
      w.d.guide?.tick(me);
      const tips = w.d.guide.next(me);
      me.tell(`{HIG}◎ 下一步建議 ◎{NOR}\n${tips.map((t, i) => `  ${i + 1}. ${t}`).join('\n')}\n`);
    },
  },
  {
    name: 'swear', aliases: ['結拜'], usage: 'swear 〈玩家〉', help: '和身邊的玩家結拜，雙方都要輸入。',
    fn(me, arg, w) {
      w.d.social.swear(me, findLiving(me, arg));
    },
  },
  {
    name: 'propose', aliases: ['求婚'], usage: 'propose 〈玩家〉', help: '在星辰神殿向身邊的玩家求婚。',
    fn(me, arg, w) {
      w.d.social.propose(me, findLiving(me, arg));
    },
  },
  {
    name: 'accept', aliases: ['答應'], usage: 'accept 〈玩家〉', help: '答應對方的求婚。',
    fn(me, arg, w) {
      w.d.social.accept(me, findLiving(me, arg));
    },
  },
  {
    name: 'divorce', aliases: ['離婚'], usage: 'divorce yes', help: '在星辰神殿辦理離婚。',
    fn(me, arg, w) {
      w.d.social.divorce(me, arg);
    },
  },
];
