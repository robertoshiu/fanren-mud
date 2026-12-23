// v119 仙界「無常盟面具」系統：隨時隨地神念派發青級／紅級任務、匿名秘寶交易與多面具代號切換。
import { swallow } from '../optional.js';
import { WUCHANG_QUESTS, WUCHANG_TRADE, XIANJIE_WOMEN } from '../content/xianjie-minghan.js';

const MASK_ITEM = 'xian/wuchang-mask';
const MASK_HOU = 'xian/wuchang-mask-hou-shiyi';
const YUNSHI = 'xian/langxian-yunshi';

function hasInv(p, short) {
  return (p?.inv || []).some((it) => String(it.protoId || '').split('/').pop() === short);
}

export default {
  init(world) { this.world = world; },

  ensure(p) {
    if (!p?.isPlayer) return null;
    if (!p.wuchang || typeof p.wuchang !== 'object' || Array.isArray(p.wuchang)) {
      p.wuchang = { masks: [], active: null, points: 0, alert: 0, accepted: [], done: {} };
    }
    const s = p.wuchang;
    if (!Array.isArray(s.masks)) s.masks = [];
    if (!Array.isArray(s.accepted)) s.accepted = [];
    if (!s.done || typeof s.done !== 'object') s.done = {};
    if (!s.auction || typeof s.auction !== 'object' || Array.isArray(s.auction)) s.auction = { cycle: null, bids: {}, ambush: null, cooldowns: {} };
    if (!s.auction.bids || typeof s.auction.bids !== 'object') s.auction.bids = {};
    if (!s.auction.cooldowns || typeof s.auction.cooldowns !== 'object') s.auction.cooldowns = {};
    if (!s.barter || typeof s.barter !== 'object' || Array.isArray(s.barter)) s.barter = { orders: {}, seq: 0 };
    if (!s.barter.orders || typeof s.barter.orders !== 'object' || Array.isArray(s.barter.orders)) s.barter.orders = {};
    if (!Number.isFinite(Number(s.barter.seq))) s.barter.seq = 0;
    if (!Number.isFinite(Number(s.points))) s.points = 0;
    if (!Number.isFinite(Number(s.alert))) s.alert = 0;
    // 初始青級面具（代號貉九）於持有無常盟面具時自動配發。
    if (!s.masks.length && (hasInv(p, 'wuchang-mask') || hasInv(p, MASK_HOU))) {
      s.masks.push({ tier: '青', codename: '貉九' });
    }
    if (s.masks.length && !s.masks.some((m) => m.codename === s.active)) s.active = s.masks[0].codename;
    s.accepted = [...new Set(s.accepted)].filter((id) => WUCHANG_QUESTS.some((q) => q.id === id) && !s.done[id]);
    return s;
  },

  hasMask(p) {
    const s = this.ensure(p);
    return !!s && (s.masks.length > 0 || hasInv(p, 'wuchang-mask') || hasInv(p, MASK_HOU));
  },

  grantMask(p, codename = '貉十一', tier = '青') {
    const s = this.ensure(p);
    if (!s) return null;
    let m = s.masks.find((x) => x.codename === codename);
    if (!m) { m = { tier, codename }; s.masks.push(m); }
    if (codename === '貉十一' && !hasInv(p, 'wuchang-mask-hou-shiyi')) {
      try { this.world?.d?.fanren?.grantItem?.(p, MASK_HOU, 1); } catch (err) { swallow('wuchang.grantMask', err); /* 選配 */ }
    }
    if (!s.active) s.active = codename;
    return m;
  },

  activeMask(p) {
    const s = this.ensure(p);
    if (!s) return null;
    return s.masks.find((m) => m.codename === s.active) || s.masks[0] || null;
  },

  inXianRoom(p) {
    const zone = p?.room?.()?.zone || String(p?.room?.()?.id || '').split('/')[0];
    return String(zone).startsWith('w-xianjie');
  },

  xianState(p) {
    try { return this.world?.d?.lingjie?.xianState?.(p) || null; } catch (err) { swallow('wuchang.xianState', err); return null; }
  },

  partnerDiscount(p) {
    const roster = p?.partner?.roster || {};
    return (roster.ganjiuzhen || roster['xj-ganjiuzhen']) ? 0.4 : 1;
  },

  statusText(p) {
    const s = this.ensure(p);
    const mask = this.activeMask(p);
    const xs = this.xianState(p);
    const alert = Math.round((Number(s.alert) || 0) * this.partnerDiscount(p));
    const acc = s.accepted.map((id) => WUCHANG_QUESTS.find((q) => q.id === id)).filter(Boolean);
    return [
      '══════ 無常盟面具・神念暗網 ══════',
      `  佩戴面具：${mask ? `${mask.tier}級・代號【${mask.codename}】` : '尚未佩戴（須持有無常盟面具 xian/wuchang-mask）'}`,
      `  持有代號：${s.masks.length ? s.masks.map((m) => `${m.codename}(${m.tier}級)`).join('、') : '（無）'}｜盟內積分：${s.points}｜天庭警戒值：${alert}${this.partnerDiscount(p) < 1 ? '（甘九真庇護 -40%）' : ''}｜仙元石：${xs?.xianyuanShi || 0}`,
      `  進行中任務：${acc.length ? acc.map((q) => `[${q.tier}級]${q.name}（目標：${q.targetName}）`).join('；') : '（無）'}`,
      '  指令：mask｜mask quest｜mask accept <任務id>｜mask trade｜mask buy／sell｜mask switch <代號>｜mask auction [halls|list <hall>|search <關鍵字>|bid <lot_id> <金額>|buy <物品>|ambush]｜mask barter [preview/new <A> for <B> [+仙元石]|list|claim <orderId>|cancel <orderId>]。',
    ].join('\n') + '\n';
  },

  questText(p) {
    const s = this.ensure(p);
    const L = Number(this.world?.d?.leveling?.levelOf?.(p) || p.level || 1);
    const lines = ['══════ 無常盟任務懸賞壁（仙界任意非戰鬥房皆可派發）══════'];
    for (const q of WUCHANG_QUESTS) {
      const tag = s.done[q.id] ? '✔已完成' : s.accepted.includes(q.id) ? '★進行中' : L >= q.minLevel ? '可接取' : `需 L${q.minLevel}`;
      const rew = [q.rewardXianyuan ? `${q.rewardXianyuan} 仙元石` : '', ...(q.rewardItems || []).map((it) => it.split('/').pop()), q.points ? `${q.points} 積分` : ''].filter(Boolean).join('＋');
      lines.push(`  [${q.tier}級] ${q.id}｜${q.name}｜發佈：${q.issuer}｜L${q.minLevel}+｜${tag}`);
      lines.push(`      ${q.desc}｜目標：${q.targetName}（${q.room}）｜報酬：${rew}`);
    }
    lines.push('  輸入 mask accept <任務id> 接取。');
    return lines.join('\n') + '\n';
  },

  accept(p, id = '') {
    const s = this.ensure(p);
    if (!s) return '只有修士本人能催動無常盟面具。\n';
    if (!this.hasMask(p)) return '尚未取得【無常盟面具】：可於黑土仙域無常盟秘店或面具經紀暗廊取得（xian/wuchang-mask）。\n';
    if (p.isFighting()) return '戰鬥中神念無法連線無常暗網，請先脫離戰鬥。\n';
    const q = WUCHANG_QUESTS.find((x) => x.id === String(id || '').trim().toLowerCase() || x.name === String(id || '').trim());
    if (!q) return `沒有「${id}」這個無常盟任務；輸入 mask quest 查看任務池。\n`;
    if (s.done[q.id]) return `【${q.name}】已完成，無常盟不重複派發（可接其他懸賞）。\n`;
    if (s.accepted.includes(q.id)) return `【${q.name}】已在進行中（目標：${q.targetName}）。\n`;
    const L = Number(this.world?.d?.leveling?.levelOf?.(p) || p.level || 1);
    if (L < q.minLevel) return `【境界不足】[${q.tier}級]${q.name}須達 L${q.minLevel}（目前 L${L}）。\n`;
    s.accepted.push(q.id);
    const mask = this.activeMask(p);
    return `〔${mask ? `${mask.tier}級・${mask.codename}` : '無常盟'}〕已接取任務【${q.name}】（目標：${q.targetName}，${q.room}）；報酬 ${q.rewardXianyuan || 0} 仙元石${q.points ? `＋${q.points} 積分` : ''}。\n`;
  },

  tradeText(p) {
    const xs = this.xianState(p);
    const s = this.ensure(p);
    const yun = (p?.inv || []).filter((it) => String(it.protoId || '').split('/').pop() === 'langxian-yunshi').length;
    const lines = [
      '══════ 無常盟匿名秘寶交易 ══════',
      `  仙元石：${xs?.xianyuanShi || 0}｜琅銑雲石：${yun} 塊｜盟內積分：${s.points}`,
    ];
    for (const t of WUCHANG_TRADE) {
      const proto = this.world?.protos?.get?.(t.item);
      const price = t.price.yunshi ? `${t.price.yunshi} 塊琅銑雲石` : `${t.price.xianyuan} 仙元石`;
      lines.push(`  ・${t.item.split('/').pop()}｜${proto?.name || t.item}｜${price}｜${t.label}`);
    }
    lines.push('  指令：mask buy <物品>｜mask sell <背包物品>（多餘秘笈／奇物可高價拍賣）。');
    return lines.join('\n') + '\n';
  },

  buy(p, ref = '') {
    const s = this.ensure(p);
    if (!s) return '只有修士本人能催動無常盟面具。\n';
    if (!this.hasMask(p)) return '尚未取得【無常盟面具】。\n';
    if (!this.inXianRoom(p)) return '無常盟面具僅於仙界（w-xianjie 各域）非戰鬥房可連線暗網。\n';
    if (p.isFighting()) return '戰鬥中無法交易。\n';
    const raw = String(ref || '').trim().toLowerCase();
    const t = WUCHANG_TRADE.find((x) => x.item.toLowerCase() === raw || x.item.split('/').pop() === raw || (this.world?.protos?.get?.(x.item)?.name === String(ref || '').trim()));
    if (!t) return `無常暗網沒有「${ref}」這件商品；輸入 mask trade 查看清單。\n`;
    const xs = this.xianState(p);
    if (!xs) return '仙界狀態尚未開啟。\n';
    if (t.price.yunshi) {
      if (!hasInv(p, 'langxian-yunshi')) return `此物需 ${t.price.yunshi} 塊琅銑雲石，你身上不足。\n`;
      try { this.world.d.fanren?.consumeItem?.(p, YUNSHI, t.price.yunshi); } catch (err) { swallow('wuchang.buy', err); /* 後續檢查 */ }
    } else {
      const cost = t.price.xianyuan;
      if ((Number(xs.xianyuanShi) || 0) < cost) return `仙元石不足：需 ${cost}，目前 ${xs.xianyuanShi || 0}。\n`;
      xs.xianyuanShi = (Number(xs.xianyuanShi) || 0) - cost;
    }
    this.world.d.fanren?.grantItem?.(p, t.item, 1);
    return `無常盟匿名交易完成：以 ${t.price.yunshi ? `${t.price.yunshi} 塊琅銑雲石` : `${t.price.xianyuan} 仙元石`} 換得【${this.world.protos.get(t.item)?.name || t.item}】。\n`;
  },

  sell(p, ref = '') {
    const s = this.ensure(p);
    if (!s) return '只有修士本人能催動無常盟面具。\n';
    if (!this.hasMask(p)) return '尚未取得【無常盟面具】。\n';
    if (!this.inXianRoom(p)) return '無常盟面具僅於仙界非戰鬥房可連線暗網。\n';
    const raw = String(ref || '').trim();
    if (!raw) return '用法：mask sell <背包物品>。\n';
    const it = (p.inv || []).find((x) => x.name === raw || String(x.protoId || '') === raw || (x.ids || []).includes(raw) || String(x.protoId || '').split('/').pop() === raw.toLowerCase());
    if (!it) return `背包中沒有「${raw}」。\n`;
    if (it.protoId === MASK_ITEM || String(it.protoId || '').endsWith('/wuchang-mask')) return '無常面具不可在暗網出售。\n';
    const proto = this.world.protos.get(it.protoId);
    const base = Math.max(1, Math.floor((Number(proto?.value) || 10000) / 10000));
    const price = this.partnerDiscount(p) < 1 ? Math.round(base * 1.1) : base;
    const xs = this.xianState(p);
    if (!xs) return '仙界狀態尚未開啟。\n';
    xs.xianyuanShi = (Number(xs.xianyuanShi) || 0) + price;
    const name = it.name;
    try { it.moveTo(null); } catch (err) { swallow('wuchang.sell', err); /* 選配 */ }
    return `已於無常暗網拍賣【${name}】，得 ${price} 仙元石（目前 ${xs.xianyuanShi}）。\n`;
  },

  switchMask(p, ref = '') {
    const s = this.ensure(p);
    if (!s) return '只有修士本人能催動無常盟面具。\n';
    const raw = String(ref || '').trim();
    if (!raw) return `目前代號：${s.active || '（無）'}；持有：${s.masks.map((m) => m.codename).join('、') || '（無）'}。用法：mask switch <代號>。\n`;
    const hit = s.masks.find((m) => m.codename === raw || m.codename.includes(raw));
    if (!hit) return `尚未持有代號「${raw}」的面具；須於聖傀門防禦戰（Event 02）奪取第二枚青級面具「貉十一」。\n`;
    s.active = hit.codename;
    const own = XIANJIE_WOMEN.find((w) => w.id === 'ganjiuzhen');
    return `已切換佩戴${hit.tier}級面具【${hit.codename}】${hit.codename === '貉十一' && own ? '；可接取原本身分（貉九）衝突的秘密任務。' : '。'}\n`;
  },

  onKill(p, victim) {
    if (!p?.isPlayer || !victim) return;
    const s = this.ensure(p);
    if (!s || !s.accepted.length) return;
    const key = String(victim.protoId || victim.id || '').split('/').pop();
    for (const id of [...s.accepted]) {
      const q = WUCHANG_QUESTS.find((x) => x.id === id);
      if (!q || q.target !== key) continue;
      s.accepted = s.accepted.filter((x) => x !== id);
      s.done[id] = true;
      s.points = (Number(s.points) || 0) + (Number(q.points) || 0);
      s.alert = (Number(s.alert) || 0) + 3;
      const xs = this.xianState(p);
      if (xs && q.rewardXianyuan) xs.xianyuanShi = (Number(xs.xianyuanShi) || 0) + q.rewardXianyuan;
      for (const it of q.rewardItems || []) { try { this.world.d.fanren?.grantItem?.(p, it, 1); } catch (err) { swallow('wuchang.onKill', err); /* 選配 */ } }
      p.tell(`【無常盟任務完成】[${q.tier}級]${q.name}：目標${q.targetName}已伏誅；獲得 ${q.rewardXianyuan || 0} 仙元石${q.points ? `、${q.points} 積分` : ''}${(q.rewardItems || []).length ? `與${q.rewardItems.map((x) => this.world.protos.get(x)?.name || x).join('、')}` : ''}。\n`);
    }
  },

  command(p, arg = '') {
    const raw = String(arg || '').trim();
    const parts = raw ? raw.split(/\s+/) : [];
    const head = (parts[0] || '').toLowerCase();
    const rest = raw.slice(parts[0]?.length || 0).trim();
    if (!raw || /^(status|狀態|状态|show)$/.test(head)) return this.statusText(p);
    if (/^(quest|quests|任務|任务|懸賞|悬赏)$/.test(head)) return this.questText(p);
    if (/^(accept|接取|接)$/.test(head)) return this.accept(p, rest);
    if (/^(trade|market|交易)$/.test(head)) return this.tradeText(p);
    if (/^(buy|購買|购买)$/.test(head)) return this.buy(p, rest);
    if (/^(sell|拍賣|拍卖|出售)$/.test(head)) return this.sell(p, rest);
    if (/^(switch|切換|切换|代號|代号)$/.test(head)) return this.switchMask(p, rest);
    if (/^(auction|auctions|拍賣|拍卖|拍賣會|拍卖会|barter|換寶|换宝|以物易物|search|檢索|检索|查詢|查询)(\s|$)/i.test(head)) {
      const A = this.world?.d?.wuchangauction;
      if (!A) return '無常盟拍賣與換寶系統尚未開啟。\n';
      return A.command(p, raw);
    }
    return this.statusText(p);
  },
};
