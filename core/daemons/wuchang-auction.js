// v121 無常盟面具「全仙域拍賣大會與主動以物易物自動配對」daemon。
// 六大拍賣會、T1–T6 全品項檢索、壓軸競拍／直購、黑吃黑伏擊，
// 以及以 A 換 B（含多件 A 與仙元石補貼）四模式自動配對與神念託管換寶訂單。
import { swallow } from '../optional.js';
import {
  WUCHANG_HALLS, WUCHANG_HALL_BY_ID, WUCHANG_CATALOG, CATEGORY_NAMES, TIER_NAMES,
  findCatalogItem, catalogForHall, catalogProtoId,
} from '../content/wuchang-catalog.js';

const MODE_LABELS = Object.freeze({
  escrow_delivery: '模式一：同階平換／高換低（神念託管交割）',
  standard_barter_quest: '模式二：跨一階以物易物（單階段懸賞）',
  high_risk_contract: '模式三：跨二階越級換寶（雙階段高危懸賞）',
  barter_chain: '模式四：大跨度階梯換寶鍊（自動拆解中繼路線）',
});

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < String(s).length; i++) h = (h * 31 + String(s).charCodeAt(i)) >>> 0;
  return h;
}

export default {
  init(world) {
    this.world = world;
  },

  W() { return this.world?.d?.wuchang; },

  ensure(p) {
    const W = this.W();
    if (!W) return null;
    return W.ensure(p);
  },

  xs(p) {
    try { return this.world?.d?.lingjie?.xianState?.(p) || null; } catch (err) { swallow('wuchang-auction.xs', err); return null; }
  },

  levelOf(p) {
    return Number(this.world?.d?.leveling?.levelOf?.(p) || p?.level || 1);
  },

  cycle() {
    return Math.floor(Number(this.world?.pulses || 0) / 900);
  },

  rank(p) {
    const s = this.ensure(p);
    if (!s) return 0;
    if ((s.masks || []).some((m) => m.codename === '貉十一' || m.tier === '紅')) return 2;
    return (s.masks || []).length ? 1 : 0;
  },

  hasExtraMask(p) {
    const s = this.ensure(p);
    return !!s?.masks?.some((m) => m.codename === '貉十一');
  },

  hasRedAccess(p) {
    const s = this.ensure(p);
    return this.rank(p) >= 2 || (Number(s?.points) || 0) >= 200;
  },

  hallAccess(p, hall) {
    if (!hall) return { ok: false, why: '沒有這場拍賣會。' };
    if (!this.W()?.hasMask(p)) return { ok: false, why: '尚未取得【無常盟面具】，無法以神念投影入場。' };
    const L = this.levelOf(p);
    if (L < hall.minLevel) return { ok: false, why: `需 L${hall.minLevel}+ 方可入場（目前 L${L}）` };
    if (hall.minRank > 1 && !this.hasRedAccess(p)) {
      return { ok: false, why: `此場次需紅級面具權限（或「貉十一」雙面具／盟內積分 200+；目前 ${this.rank(p) >= 2 ? '紅級' : '青級'}）` };
    }
    return { ok: true };
  },

  feeWaived(p) {
    try { return this.W()?.partnerDiscount?.(p) < 1; } catch (err) { swallow('wuchang-auction.feeWaived', err); return false; }
  },

  // ── 拍賣大廳與壓軸競拍 ───────────────────────────────────────────────
  featuredLots(hallId) {
    const hall = WUCHANG_HALL_BY_ID[hallId];
    if (!hall) return [];
    const cyc = this.cycle();
    const items = catalogForHall(hallId)
      .slice()
      .sort((a, b) => (b.tier - a.tier) || (b.baseValue - a.baseValue) || a.id.localeCompare(b.id))
      .slice(0, 3);
    return items.map((item) => {
      const h = hashStr(`${hallId}:${item.id}`);
      return {
        lotId: `${hallId}:${cyc}:${item.id}`,
        hallId, cycle: cyc, item,
        startBid: Math.max(1, Math.round(item.baseValue * 0.8)),
        npcCeiling: Math.round(item.baseValue * (1.15 + (h % 21) / 100)),
        rival: hall.rivals[h % hall.rivals.length],
      };
    });
  },

  auctionText(p) {
    const cyc = this.cycle();
    const lines = [
      '══════ 無常盟神念拍賣大會・全仙域六會場 ══════',
      `  神念週期：第 ${cyc} 期（每 15 分鐘輪替壓軸珍寶；佩戴青級／紅級或「貉十一」面具皆可匿名入場）`,
    ];
    for (const h of WUCHANG_HALLS) {
      const acc = this.hallAccess(p, h);
      lines.push(`  ${acc.ok ? '★' : '・'}【${h.name}】${acc.ok ? '可入場' : `未解鎖（${acc.why}）`}｜${h.zone}｜${h.minLevel}+`);
      lines.push(`      ${h.desc}｜在場匿名大能：${h.rivals.join('、')}`);
      const lots = this.featuredLots(h.id);
      lines.push(`      壓軸競拍（3 件）：${lots.map((l) => `${l.item.name}[T${l.item.tier}・起拍 ${l.startBid}]`).join('、')}`);
    }
    lines.push('  指令：mask auction list <hall> [品類] [T1-T6]｜mask auction search <關鍵字>｜mask auction bid <lot_id> <金額>｜mask auction buy <item>｜mask auction ambush。');
    return lines.join('\n') + '\n';
  },

  _resolveHall(token) {
    const raw = String(token || '').trim();
    if (!raw) return null;
    if (WUCHANG_HALL_BY_ID[raw]) return WUCHANG_HALL_BY_ID[raw];
    const low = raw.toLowerCase();
    return WUCHANG_HALLS.find((h) => h.id === low || h.name === raw || h.name.includes(raw)) || null;
  },

  _filterItems(items, tokens) {
    let out = items;
    for (const rawTok of tokens) {
      const tok = String(rawTok || '').trim().toLowerCase();
      if (!tok) continue;
      const tm = tok.match(/^(?:tier-?|t)([1-6])$/);
      if (tm) { out = out.filter((x) => x.tier === Number(tm[1])); continue; }
      const catMap = { weapon: 'weapon', 法寶: 'weapon', 法宝: 'weapon', pill: 'pill', 丹藥: 'pill', 丹药: 'pill', manual: 'manual', 功法: 'manual', 秘笈: 'manual', pet: 'pet', 靈寵: 'pet', 灵宠: 'pet' };
      if (catMap[tok] || catMap[rawTok]) {
        const cat = catMap[tok] || catMap[rawTok];
        out = out.filter((x) => x.category === cat);
        continue;
      }
      out = out.filter((x) => {
        const hay = `${x.id} ${x.name} ${(x.tags || []).join(' ')} ${(x.aliases || []).join(' ')} ${CATEGORY_NAMES[x.category] || ''}`.toLowerCase();
        return hay.includes(tok);
      });
    }
    return out;
  },

  hallListText(p, raw) {
    const parts = String(raw || '').trim().split(/\s+/).filter(Boolean);
    const hall = this._resolveHall(parts[0]);
    if (!hall) return `用法：mask auction list <hall_id> [品類] [T1-T6]；可選會場：${WUCHANG_HALLS.map((h) => h.id).join('、')}。\n`;
    const acc = this.hallAccess(p, hall);
    if (!acc.ok) return `【拍賣會未解鎖】${hall.name}：${acc.why}。\n`;
    const items = this._filterItems(catalogForHall(hall.id), parts.slice(1));
    const lines = [
      `══════ ${hall.name}（${hall.zone}）現貨暗架 ══════`,
      `  在場匿名大能：${hall.rivals.join('、')}｜${hall.desc}`,
    ];
    if (!items.length) lines.push('  （此條件下目前無上架品項；試試 mask auction search <關鍵字>。）');
    for (const item of items.slice(0, 20)) {
      lines.push(`  ・${item.id}｜${item.name}｜${CATEGORY_NAMES[item.category] || item.category}・T${item.tier}（${TIER_NAMES[item.tier]}）｜估值 ${item.baseValue} 仙元石｜標籤：${(item.tags || []).join('／')}`);
    }
    if (items.length > 20) lines.push(`  ……共 ${items.length} 件，僅列前 20 件；可用 mask auction search <關鍵字> 精確檢索。`);
    lines.push('  直購：mask auction buy <item id 或名稱>｜壓軸競拍：mask auction bid <lot_id> <金額>｜以物易物：mask barter preview <A> for <B> [+仙元石]。');
    return lines.join('\n') + '\n';
  },

  searchText(p, keyword) {
    const raw = String(keyword || '').trim();
    const tokens = raw ? raw.split(/\s+/).filter(Boolean) : [];
    let items = tokens.length ? this._filterItems(WUCHANG_CATALOG, tokens) : WUCHANG_CATALOG.slice();
    if (!tokens.length) items = items.slice(0, 24);
    const lines = ['══════ 全仙域拍賣與交換總庫檢索（T1–T6・四大品類）══════'];
    if (tokens.length) lines.push(`  關鍵字：「${raw}」｜命中 ${items.length} 件`);
    else lines.push(`  共 ${WUCHANG_CATALOG.length} 件；四大品類：法寶與道具(weapon)／丹藥與丹方(pill)／功法秘笈(manual)／靈寵奇珍(pet)；未輸入關鍵字僅列前 24 件。`);
    for (const item of items.slice(0, 40)) {
      lines.push(`  ・${item.id}｜${item.name}｜${CATEGORY_NAMES[item.category]}・T${item.tier}（${TIER_NAMES[item.tier]}）｜估值 ${item.baseValue} 仙元石｜會場：${item.halls.join('／')}｜以物易物：${item.barterAllowed ? '可' : '否'}`);
      lines.push(`      標籤：${(item.tags || []).join('／')}｜目錄原型：${catalogProtoId(item)}`);
    }
    if (items.length > 40) lines.push(`  ……共 ${items.length} 件，僅顯示前 40 件，請加關鍵字縮小範圍。`);
    lines.push('  一鍵發起以物易物：mask barter preview <持有物A> for <此處 item id> [+仙元石]｜直購：mask auction buy <item id>。');
    return lines.join('\n') + '\n';
  },

  findLot(lotId) {
    const raw = String(lotId || '').trim();
    const parts = raw.split(':');
    if (parts.length !== 3) return null;
    const [hallId, cycRaw, itemId] = parts;
    const cyc = Number(cycRaw);
    if (cyc !== this.cycle()) return null;
    const hall = WUCHANG_HALL_BY_ID[hallId];
    if (!hall || !catalogForHall(hallId).some((x) => x.id === itemId)) return null;
    return this.featuredLots(hallId).find((l) => l.lotId === raw) || null;
  },

  _maybeAmbush(p, item, hallId) {
    if (!item || item.tier < 4) return false;
    if (this.hasExtraMask(p)) return false;
    let hit = false;
    try { hit = !!this.world.rng?.chance?.(0.2); } catch (err) { swallow('wuchang-auction._maybeAmbush', err); hit = false; }
    if (!hit) return false;
    const s = this.ensure(p);
    if (s) s.auction.ambush = { hallId, itemId: item.id, name: item.name, tier: item.tier, at: Number(this.world.pulses) || 0 };
    return true;
  },

  resolveAmbush(p) {
    const s = this.ensure(p);
    if (!s) return '仙界狀態尚未開啟。\n';
    const amb = s.auction.ambush;
    if (!amb) return '目前沒有黑吃黑截殺埋伏；面具匿影一切如常。\n';
    s.auction.ambush = null;
    const xs = this.xs(p);
    const rewardStones = 120 + Number(amb.tier) * 60;
    if (xs) xs.xianyuanShi = (Number(xs.xianyuanShi) || 0) + rewardStones;
    s.points = (Number(s.points) || 0) + 5;
    let lootName = '';
    try {
      const pool = catalogForHall(amb.hallId).filter((x) => x.id !== amb.itemId && x.tier <= amb.tier).sort((a, b) => b.baseValue - a.baseValue);
      const loot = pool[0] || null;
      if (loot) { this.world.d.fanren?.grantItem?.(p, catalogProtoId(loot), 1); lootName = loot.name; }
    } catch (err) { swallow('wuchang-auction.resolveAmbush', err); /* 選配 */ }
    return `【反殺黑吃黑截殺者】你早有防備，反手將埋伏的同階劫修一舉擊殺！繳獲儲物戒戰利品：仙元石 +${rewardStones}、盟內積分 +5${lootName ? `、${lootName}` : ''}。\n`;
  },

  bid(p, raw) {
    const W = this.W();
    if (!W) return '無常盟拍賣尚未開啟。\n';
    const s = this.ensure(p);
    if (!s) return '仙界狀態尚未開啟。\n';
    if (!W.hasMask(p)) return '尚未取得【無常盟面具】。\n';
    if (!W.inXianRoom(p)) return '無常盟神念拍賣僅於仙界（w-xianjie 各域）安全房可連線。\n';
    if (p.isFighting()) return '戰鬥中無法參與競拍。\n';
    const m = String(raw || '').trim().match(/^(\S+)\s+(\d+)$/);
    if (!m) return '用法：mask auction bid <lot_id> <仙元石金額>。\n';
    const lot = this.findLot(m[1]);
    if (!lot) return `找不到壓軸拍品「${m[1]}」（可能已輪替）；輸入 mask auction 查看當前壓軸。\n`;
    const hall = WUCHANG_HALL_BY_ID[lot.hallId];
    const acc = this.hallAccess(p, hall);
    if (!acc.ok) return `【拍賣會未解鎖】${hall.name}：${acc.why}。\n`;
    const st = s.auction.bids[lot.lotId] || null;
    if (st?.won) return `【已得標】${lot.item.name}（${lot.lotId}）已由你得標。\n`;
    const amount = Number(m[2]);
    const current = Math.max(lot.startBid, Number(st?.currentBid) || 0);
    if (!Number.isFinite(amount) || amount <= current) return `出價須高於目前最高價 ${current} 仙元石（起拍 ${lot.startBid}）。\n`;
    const xs = this.xs(p);
    if (!xs) return '仙界狀態尚未開啟。\n';
    if (amount >= lot.npcCeiling) {
      if ((Number(xs.xianyuanShi) || 0) < amount) return `仙元石不足：出價 ${amount}，目前 ${xs.xianyuanShi || 0}。\n`;
      xs.xianyuanShi = Number(xs.xianyuanShi) - amount;
      s.auction.bids[lot.lotId] = { won: true, amount, itemId: lot.item.id, at: Number(this.world.pulses) || 0 };
      try { this.world.d.fanren?.grantItem?.(p, catalogProtoId(lot.item), 1); } catch (err) { swallow('wuchang-auction.bid', err); /* 選配 */ }
      const fee = this.feeWaived(p) ? '（甘九真庇護・免手續費）' : '';
      let out = `【壓軸競拍得標】${lot.item.name}（T${lot.item.tier}・${CATEGORY_NAMES[lot.item.category]}）以 ${amount} 仙元石得標${fee}；匿名大能 ${lot.rival} 止步於 ${Math.min(amount - 1, lot.npcCeiling - 1)}。\n`;
      try { s.alert = (Number(s.alert) || 0) + Math.max(0, Math.round((1 + lot.item.tier) * (this.feeWaived(p) ? 0.6 : 1))); } catch (err) { swallow('wuchang-auction.bid', err); /* 選配 */ }
      if (this._maybeAmbush(p, lot.item, lot.hallId)) {
        out += '{HIR}【暗網異動】高價拍下太乙以上至寶且未佩戴備用面具（貉十一）／掩息陣法，離開秘市時有黑吃黑截殺者盯上你！輸入 mask auction ambush 迎戰反殺。{NOR}\n';
      }
      return out;
    }
    const rival = hall.rivals[hashStr(lot.lotId + amount) % hall.rivals.length];
    let npcBid = Math.min(lot.npcCeiling, amount + Math.max(50, Math.round(lot.item.baseValue * 0.05)));
    if (npcBid <= amount) npcBid = amount + Math.max(1, Math.round(lot.item.baseValue * 0.02));
    s.auction.bids[lot.lotId] = { won: false, currentBid: npcBid, leader: rival, playerBid: amount, at: Number(this.world.pulses) || 0 };
    return `【競拍】${rival} 出價 ${npcBid} 仙元石，壓過你的 ${amount}；拍品 ${lot.item.name} 仍由對方領先，請再加價（mask auction bid ${lot.lotId} <金額>）。\n`;
  },

  buy(p, raw) {
    const W = this.W();
    if (!W) return '無常盟拍賣尚未開啟。\n';
    const s = this.ensure(p);
    if (!s) return '仙界狀態尚未開啟。\n';
    if (!W.hasMask(p)) return '尚未取得【無常盟面具】。\n';
    if (!W.inXianRoom(p)) return '無常盟拍賣僅於仙界（w-xianjie 各域）安全房可操作。\n';
    if (p.isFighting()) return '戰鬥中無法交易。\n';
    const rawParts = String(raw || '').trim().split(/\s+/).filter(Boolean);
    let hallId = null;
    let refParts = rawParts;
    if (rawParts.length >= 2 && WUCHANG_HALL_BY_ID[rawParts[0]]) { hallId = rawParts[0]; refParts = rawParts.slice(1); }
    const item = findCatalogItem(refParts.join(' '));
    if (!item) return `全品項交易庫沒有「${refParts.join(' ')}」；輸入 mask auction search <關鍵字> 查詢。\n`;
    if (hallId) {
      const hall = WUCHANG_HALL_BY_ID[hallId];
      const acc = this.hallAccess(p, hall);
      if (!acc.ok) return `【拍賣會未解鎖】${hall.name}：${acc.why}。\n`;
      if (!item.halls.includes(hallId)) return `【未上架】${hall.name} 目前沒有【${item.name}】。\n`;
    }
    const waived = this.feeWaived(p);
    const cost = Math.round(item.baseValue * (waived ? 1 : 1.1));
    const xs = this.xs(p);
    if ((Number(xs.xianyuanShi) || 0) < cost) return `仙元石不足：需 ${cost}${waived ? '（甘九真免手續費）' : '（含 10% 手續費）'}，目前 ${xs.xianyuanShi || 0}。\n`;
    xs.xianyuanShi = Number(xs.xianyuanShi) - cost;
    try { this.world.d.fanren?.grantItem?.(p, catalogProtoId(item), 1); } catch (err) { swallow('wuchang-auction.buy', err); /* 選配 */ }
    if (item.tier >= 4) {
      try { s.alert = (Number(s.alert) || 0) + Math.max(0, Math.round((1 + item.tier) * (waived ? 0.6 : 1))); } catch (err) { swallow('wuchang-auction.buy', err); /* 選配 */ }
    }
    let out = `【拍賣直購成交】以 ${cost} 仙元石購得【${item.name}】（T${item.tier}・${CATEGORY_NAMES[item.category]}）${waived ? '；甘九真庇護免手續費' : '；含 10% 匿名手續費為甘九真後備被動可免'}。\n`;
    if (this._maybeAmbush(p, item, item.halls[0])) {
      out += '{HIR}【暗網異動】你高價購入 Tier 4 以上至寶卻未佩戴備用面具（貉十一）／掩息陣法，暗處有同階劫修盯上你，將引發黑吃黑截殺事件！輸入 mask auction ambush 迎戰反殺。{NOR}\n';
    }
    return out;
  },

  // ── 主動以物易物引擎（以 A 換 B 自動配對）────────────────────────────
  _parseBarter(raw) {
    let s = String(raw || '').trim();
    if (!s) return null;
    let extraStones = 0;
    const sm = s.match(/\s*[+＋]\s*(\d+)\s*(?:stone|仙元石|灵石|靈石)?\s*$/i);
    if (sm) { extraStones = Number(sm[1]) || 0; s = s.slice(0, sm.index).trim(); }
    const fm = s.match(/^(.+?)\s+for\s+(.+)$/i);
    if (!fm) return null;
    const offerRefs = fm[1].split(/[,，]/).map((x) => x.trim()).filter(Boolean);
    const targetRef = fm[2].trim();
    if (!offerRefs.length || !targetRef) return null;
    return { offerRefs, targetRef, extraStones };
  },

  _findInv(p, ref) {
    const raw = String(ref || '').trim();
    if (!raw) return null;
    const low = raw.toLowerCase();
    const cat = findCatalogItem(raw);
    const targets = new Set([low]);
    if (cat) {
      targets.add(cat.id.toLowerCase());
      targets.add(catalogProtoId(cat).toLowerCase());
      targets.add(catalogProtoId(cat).split('/').pop().toLowerCase());
      if (cat.protoId) targets.add(cat.protoId.toLowerCase());
      for (const a of cat.aliases || []) targets.add(String(a).toLowerCase());
    }
    return (p.inv || []).find((it) => {
      const pid = String(it.protoId || '').toLowerCase();
      const bare = pid.split('/').pop();
      if (targets.has(pid) || targets.has(bare)) return true;
      if (it.name === raw || String(it.name || '').toLowerCase() === low) return true;
      if ((it.ids || []).some((x) => String(x).toLowerCase() === low)) return true;
      return false;
    }) || null;
  },

  _offerEntry(p, ref) {
    const cat = findCatalogItem(ref);
    if (cat) return { item: cat, owned: !!this._findInv(p, ref) };
    const it = this._findInv(p, ref);
    if (!it) return null;
    const proto = this.world.protos.get(it.protoId) || null;
    const catItem = WUCHANG_CATALOG.find((x) => catalogProtoId(x) === it.protoId) || null;
    if (catItem) return { item: catItem, owned: true };
    const syn = {
      id: String(it.protoId || it.name || ref).replace(/^xian\//, ''),
      name: it.name || proto?.name || ref,
      category: proto?.category || 'weapon',
      tier: Number(proto?.catalogTier) || 1,
      baseValue: Math.max(10, Math.floor((Number(proto?.value) || 100000) / 10000)),
      tags: [], affinityTags: [], aliases: [], protoId: it.protoId || null,
    };
    return { item: syn, owned: true };
  },

  _detectAffinity(offers, B) {
    const allText = offers.map((o) => `${o.name} ${(o.tags || []).join(' ')} ${(o.affinityTags || []).join(' ')}`).join(' ');
    if (B.category === 'pill' && offers.some((o) => o.category === 'pill' || /草|果|藕|丹|爐|藥|药|alchemy|herb/.test(`${o.name} ${(o.tags || []).join(' ')} ${(o.affinityTags || []).join(' ')}`))) {
      return {
        key: 'alchemy', name: '丹道對口', broker: '丹道前輩（熱火仙尊一脈）', countScale: 0.7,
        note: '任務目標數量 -30%（最少 1），可配對純煉丹／採藥非戰鬥委託。',
      };
    }
    if (B.category === 'manual' && /雷|體|体|神識|神识|玄竅|炼体|煉體/.test(`${allText} ${(B.tags || []).join(' ')}`)) {
      return {
        key: 'thunder-body-soul', name: '雷／體／神識對口', broker: '輪迴殿暗網功法藏家', valueBoost: 1.2,
        note: '免除 20% 估值折損（配對估值 ×1.20），並有 25% 機率獲賣家附贈功法修煉心得。',
      };
    }
    if (['pet', 'manual', 'pill'].includes(B.category) && /魔|鬼|幽|陰|阴|魂|傀|灰仙/.test(allText)) {
      return { key: 'demon-ghost', name: '魔道／鬼道對口', broker: '魔域黑鼬城／九幽暗市買家', note: '自動配對魔道／鬼道買家，不增加天庭警戒值。' };
    }
    return null;
  },

  _pickIntermediate(tier, likeItem) {
    const pool = WUCHANG_CATALOG.filter((x) => x.tier === tier && x.id !== likeItem.id);
    if (!pool.length) return WUCHANG_CATALOG.find((x) => x.tier === tier) || likeItem;
    const same = pool.filter((x) => x.category === likeItem.category);
    const use = same.length ? same : pool;
    return use[hashStr(`${likeItem.id}:${tier}`) % use.length];
  },

  _questForMode(mode, item, affinity) {
    const tier = item.tier;
    const target = `wc-jiexiu-t${tier}`;
    const countScale = affinity?.countScale || 1;
    const baseCount = mode === 'high_risk_contract' ? 2 : 1;
    const count = Math.max(1, Math.round(baseCount * countScale));
    let title, broker, stages, objectives;
    if (mode === 'escrow_delivery') {
      title = `暗網密會交割・T${tier} ${item.name}`;
      broker = '玉昆樓匿名管事';
      stages = ['辨識偽品並擊退同階截胡劫修'];
      objectives = [{ type: 'kill', target, name: `T${tier} 截胡劫修`, count, progress: 0 }];
    } else if (mode === 'standard_barter_quest') {
      title = `T${tier} 標準交換懸賞・${item.name}`;
      broker = affinity?.broker || '匿名高階修士藏家';
      stages = [`完成 T${tier} 品階委託並交割`];
      objectives = [{ type: 'kill', target, name: `T${tier} 截胡劫修`, count, progress: 0 }];
    } else if (mode === 'high_risk_contract') {
      title = `T${tier} 高危連環交換任務・${item.name}`;
      broker = affinity?.broker || '紅級暗網頂級藏家';
      stages = ['情報潛入／破陣取物', `擊殺 T${tier} 級截胡強敵`];
      objectives = [{ type: 'kill', target, name: `T${tier} 截胡劫修`, count, progress: 0 }];
    } else {
      title = `階梯換寶鍊・T${tier} ${item.name}`;
      broker = affinity?.broker || '無常盟天字號秘拍掌櫃';
      stages = [`完成 T${tier} 中繼交換委託`];
      objectives = [{ type: 'kill', target, name: `T${tier} 截胡劫修`, count, progress: 0 }];
    }
    return {
      questId: `wc-q-${mode}-t${tier}`, requiredTier: tier, title, brokerNpc: broker,
      objectives, stages, status: 'in_progress', modeLabel: MODE_LABELS[mode] || mode,
    };
  },

  preview(p, raw) {
    const parsed = this._parseBarter(raw);
    if (!parsed) return { ok: false, error: '用法：mask barter preview <物品A[,物品A2]> for <物品B> [+仙元石]' };
    const offers = [];
    for (const ref of parsed.offerRefs) {
      const ent = this._offerEntry(p, ref);
      if (!ent) return { ok: false, error: `查無交換品 A「${ref}」；可先用 mask auction search <關鍵字> 查詢目錄。` };
      offers.push({ ref, item: ent.item, owned: ent.owned, qty: 1, tier: ent.item.tier, value: ent.item.baseValue });
    }
    const target = findCatalogItem(parsed.targetRef);
    if (!target) return { ok: false, error: `全品項交易庫查無目標品 B「${parsed.targetRef}」；可先用 mask auction search <關鍵字> 查詢。` };
    if (target.barterAllowed === false) return { ok: false, error: `【${target.name}】不可作為以物易物目標。` };
    const extraStones = parsed.extraStones;
    const offerValue = offers.reduce((n, o) => n + o.value * o.qty, 0);
    const effectiveValue = offerValue + extraStones;
    const TA = Math.max(...offers.map((o) => o.tier));
    const TB = target.tier;
    const tierDelta = TB - TA;
    let mode;
    if (tierDelta <= 0 && effectiveValue >= 0.85 * target.baseValue) mode = 'escrow_delivery';
    else if (tierDelta <= 1) mode = 'standard_barter_quest';
    else if (tierDelta === 2) mode = 'high_risk_contract';
    else mode = 'barter_chain';
    const affinity = this._detectAffinity(offers.map((o) => o.item), target);
    const effectiveMatchValue = Math.round(effectiveValue * (affinity?.valueBoost || 1));
    let chain = [];
    if (mode === 'barter_chain') {
      const steps = 3;
      const usedIds = new Set([...offers.map((o) => o.item.id), target.id]);
      for (let i = 1; i < steps; i++) {
        let tier = Math.round(TA + (tierDelta * i) / steps);
        tier = Math.min(TB - 1, Math.max(TA + 1, tier));
        let mid = this._pickIntermediate(tier, target);
        if (usedIds.has(mid.id)) mid = WUCHANG_CATALOG.find((x) => x.tier === tier && !usedIds.has(x.id)) || mid;
        usedIds.add(mid.id);
        chain.push({ item: mid, mode: 'barter_chain' });
      }
      chain.push({ item: target, mode: 'barter_chain' });
    } else {
      chain = [{ item: target, mode }];
    }
    const firstItem = chain[0].item;
    const quest = this._questForMode(mode, firstItem, affinity);
    const draft = {
      offerItems: offers.map((o) => ({ catalogId: o.item.id, name: o.item.name, protoId: catalogProtoId(o.item), tier: o.tier, value: o.value, qty: 1 })),
      extraStones, target: { catalogId: target.id, name: target.name, protoId: catalogProtoId(target), tier: target.tier, baseValue: target.baseValue, qty: 1 },
      tierDelta, mode, modeLabel: MODE_LABELS[mode], affinity, effectiveValue, effectiveMatchValue,
      chain, stageIndex: 0, quest, matchedQuest: quest, feeWaived: this.feeWaived(p),
    };
    return {
      ok: true, ...draft,
      refund: mode === 'escrow_delivery' && effectiveValue > target.baseValue ? Math.floor((effectiveValue - target.baseValue) * 0.85) : 0,
    };
  },

  previewText(p, raw) {
    const pv = this.preview(p, raw);
    if (!pv.ok) return pv.error + '\n';
    const lines = [
      '══════ 以物易物・自動配對預覽 ══════',
      `  提供 A：${pv.offerItems.map((o) => `【${o.name}】T${o.tier}（估值 ${o.value} 仙元石）`).join('＋')}${pv.extraStones ? `＋補貼 ${pv.extraStones} 仙元石` : ''}`,
      `  目標 B：【${pv.target.name}】T${pv.target.tier}（${CATEGORY_NAMES[findCatalogItem(pv.target.catalogId)?.category] || ''}・估值 ${pv.target.baseValue} 仙元石）`,
      `  品階差 ΔT＝${pv.tierDelta >= 0 ? '+' : ''}${pv.tierDelta}｜合計有效估值 ${pv.effectiveValue} 仙元石｜配對估值 ${pv.effectiveMatchValue} 仙元石`,
      `  配對模式：${pv.modeLabel}`,
      `  配對任務：《${pv.quest.title}》｜難度錨定 T${pv.quest.requiredTier}｜受託方：${pv.quest.brokerNpc}｜階段：${(pv.quest.stages || []).join(' → ')}`,
      `  任務目標：${pv.quest.objectives.map((o) => `${o.name}×${o.count}`).join('、')}`,
      `  對口加成：${pv.affinity ? `【${pv.affinity.name}】${pv.affinity.note}` : '無（一般匿名撮合）'}`,
      `  手續費：${pv.feeWaived ? '免手續費（甘九真後備被動）；天庭警戒值累積 -40%' : '匿名交易含 10% 拍賣手續費（甘九真納入雙修後備可免）'}`,
    ];
    if (pv.mode === 'barter_chain') {
      lines.push(`  階梯換寶鍊（${pv.chain.length} 階）：${pv.offerItems.map((o) => o.name).join('＋')}${pv.extraStones ? `＋${pv.extraStones} 仙元石` : ''} → ${pv.chain.map((c) => `${c.item.name}[T${c.item.tier}]`).join(' → ')}`);
    }
    if (pv.refund) lines.push(`  溢價退還：交割後退還 ${pv.refund} 仙元石（價差 85%）。`);
    lines.push('  正式發起：mask barter new <同上語法>（將把 A 鎖入無常盟神念託管）。');
    return lines.join('\n') + '\n';
  },

  newOrder(p, raw) {
    const W = this.W();
    if (!W) return '無常盟拍賣尚未開啟。\n';
    const s = this.ensure(p);
    if (!s) return '仙界狀態尚未開啟。\n';
    if (!W.hasMask(p)) return '尚未取得【無常盟面具】，無法發起以物易物。\n';
    if (!W.inXianRoom(p)) return '無常盟神念託管僅於仙界（w-xianjie 各域）安全房可發起。\n';
    if (p.isFighting()) return '戰鬥中無法發起換寶委託。\n';
    const pv = this.preview(p, raw);
    if (!pv.ok) return pv.error + '\n';
    const parsed = this._parseBarter(raw);
    const target = findCatalogItem(parsed.targetRef);
    const cooldownUntil = Number(s.auction.cooldowns?.[target.id]) || 0;
    if (cooldownUntil > (Number(this.world.pulses) || 0)) return `【撮合冷卻中】目標【${target.name}】於取消委託後 10 分鐘內不再撮合（冷卻剩餘 ${Math.ceil((cooldownUntil - (Number(this.world.pulses) || 0)) / 6)} 分鐘）。\n`;
    const active = Object.values(s.barter.orders).filter((o) => o.status === 'in_progress');
    const limit = this.hasExtraMask(p) ? 5 : 3;
    if (active.length >= limit) return `【換寶委託已滿】同時最多掛起 ${limit} 筆（持雙面具「貉十一」上限 5 筆）；請先 claim 或 cancel 既有委託。\n`;
    // 實際背包驗證＋挑出要鎖入託管的物品
    const used = new Set();
    const grabbed = [];
    for (const ref of parsed.offerRefs) {
      const it = (p.inv || []).find((x) => {
        if (used.has(x)) return false;
        const hit = this._findInv({ inv: [x] }, ref);
        return !!hit;
      });
      if (!it) return `背包中沒有足夠的「${ref}」可作為交換籌碼 A。\n`;
      used.add(it);
      grabbed.push(it);
    }
    const xs = this.xs(p);
    if (pv.extraStones > 0) {
      if ((Number(xs.xianyuanShi) || 0) < pv.extraStones) return `仙元石不足：補貼需 ${pv.extraStones}，目前 ${xs.xianyuanShi || 0}。\n`;
    }
    // 扣補貼仙元石＋將 A 鎖入神念託管（移出背包，妥善記錄，取消 100% 退還）
    if (pv.extraStones > 0) xs.xianyuanShi = Number(xs.xianyuanShi) - pv.extraStones;
    const offerItems = [];
    for (let i = 0; i < grabbed.length; i++) {
      const it = grabbed[i];
      const item = pv.offerItems[i];
      const protoId = it.protoId || item.protoId;
      try { it.moveTo?.(null); } catch (err) { swallow('wuchang-auction.newOrder', err); /* 選配 */ }
      offerItems.push({ catalogId: item.catalogId, name: it.name || item.name, protoId, tier: item.tier, value: item.value, qty: 1 });
    }
    const seq = (Number(s.barter.seq) || 0) + 1;
    s.barter.seq = seq;
    const orderId = `wc-barter-${String(seq).padStart(4, '0')}`;
    const order = {
      orderId, codename: W.activeMask(p)?.codename || null,
      offerItems, extraStones: pv.extraStones,
      target: { id: target.id, catalogId: target.id, name: target.name, protoId: catalogProtoId(target), tier: target.tier, value: target.baseValue, qty: 1 },
      tierDelta: pv.tierDelta, mode: pv.mode, affinity: pv.affinity,
      effectiveValue: pv.effectiveValue, effectiveMatchValue: pv.effectiveMatchValue,
      chain: pv.chain, stageIndex: 0, matchedQuest: pv.quest, status: 'in_progress',
      escrowLocked: true, feeWaived: pv.feeWaived, createdAt: Number(this.world.pulses) || 0,
    };
    s.barter.orders[orderId] = order;
    return [
      `【無常盟換寶委託成立】${orderId}｜佩戴代號：${order.codename || '（無）'}｜模式：${pv.modeLabel}`,
      `  已將 ${offerItems.map((o) => `【${o.name}】`).join('＋')}${pv.extraStones ? `＋${pv.extraStones} 仙元石` : ''} 鎖入神念託管；任務失敗可整頓後重試或 mask barter cancel ${orderId} 100% 取回。`,
      `  自動配對任務：《${pv.quest.title}》T${pv.quest.requiredTier}｜階段：${(pv.quest.stages || []).join(' → ')}｜目標：${pv.quest.objectives.map((o) => `${o.name}×${o.count}`).join('、')}`,
      `  對口加成：${pv.affinity ? pv.affinity.name + '（' + pv.affinity.note + '）' : '無'}`,
      `  完成任務後輸入 mask barter claim ${orderId} 交割並領取【${target.name}】。`,
    ].join('\n') + '\n';
  },

  barterList(p) {
    const s = this.ensure(p);
    if (!s) return '仙界狀態尚未開啟。\n';
    const orders = Object.values(s.barter.orders || {});
    const active = orders.filter((o) => o.status === 'in_progress');
    const done = orders.filter((o) => o.status !== 'in_progress').slice(-5);
    const lines = [
      '══════ 無常盟以物易物・神念託管名冊 ══════',
      `  進行中 ${active.length}/${this.hasExtraMask(p) ? 5 : 3} 筆（持雙面具「貉十一」上限 5 筆）｜甘九真後備被動：${this.feeWaived(p) ? '免手續費・天庭警戒 -40%' : '未啟用'}`,
    ];
    const fmt = (o) => {
      const q = o.matchedQuest;
      const obj = q ? q.objectives.map((x) => `${x.name} ${Math.min(x.count, Number(x.progress) || 0)}/${x.count}`).join('、') : '';
      const stage = o.chain && o.chain.length > 1 ? `｜階梯 ${o.stageIndex + 1}/${o.chain.length}` : '';
      return `  ・${o.orderId}【${o.status === 'in_progress' ? '進行中' : o.status === 'completed' ? '已完成' : '已取消'}】${MODE_LABELS[o.mode] || o.mode}${stage}｜託管：${(o.offerItems || []).map((x) => x.name).join('＋')}${o.extraStones ? `＋${o.extraStones} 仙元石` : ''} → 目標：【${o.target.name}】T${o.target.tier}｜任務：《${q?.title || ''}》${obj ? `｜進度：${obj}` : ''}`;
    };
    for (const o of active) lines.push(fmt(o));
    if (!active.length) lines.push('  （目前沒有進行中的換寶委託；可用 mask barter preview/new <A> for <B> [+仙元石] 發起。）');
    for (const o of done) lines.push(fmt(o));
    lines.push('  指令：mask barter preview <A> for <B> [+stone]｜mask barter new <A> for <B> [+stone]｜mask barter claim <orderId>｜mask barter cancel <orderId>。');
    return lines.join('\n') + '\n';
  },

  _findOrder(p, orderId) {
    const s = this.ensure(p);
    if (!s) return null;
    const id = String(orderId || '').trim();
    if (!id) return null;
    return s.barter.orders[id] || Object.values(s.barter.orders).find((o) => o.orderId === id) || null;
  },

  claim(p, orderId) {
    const W = this.W();
    if (!W) return '無常盟拍賣尚未開啟。\n';
    const s = this.ensure(p);
    if (!s) return '仙界狀態尚未開啟。\n';
    if (!W.hasMask(p)) return '尚未取得【無常盟面具】。\n';
    if (!W.inXianRoom(p)) return '無常盟換寶交割僅於仙界安全房可連線託管。\n';
    if (p.isFighting()) return '戰鬥中無法交割。\n';
    const order = this._findOrder(p, orderId);
    if (!order) return `找不到換寶委託「${orderId}」；輸入 mask barter list 查看名冊。\n`;
    if (order.status === 'completed') return `【${order.orderId}】已完成交割，目標【${order.target.name}】已領取。\n`;
    if (order.status === 'cancelled') return `【${order.orderId}】已取消，無法再領取。\n`;
    const q = order.matchedQuest;
    const unfinished = (q?.objectives || []).filter((o) => (Number(o.progress) || 0) < o.count);
    if (unfinished.length) {
      return `【換寶未完成】${order.orderId} 仍缺：${unfinished.map((o) => `${o.name} ${Number(o.progress) || 0}/${o.count}`).join('、')}；完成後再 mask barter claim ${order.orderId}。\n`;
    }
    const step = order.chain[order.stageIndex];
    const item = step.item;
    const protoId = catalogProtoId(item);
    try { this.world.d.fanren?.grantItem?.(p, protoId, 1); } catch (err) { swallow('wuchang-auction.claim', err); /* 選配 */ }
    const gotName = this.world.protos.get(protoId)?.name || item.name;
    if (order.stageIndex < order.chain.length - 1) {
      order.stageIndex += 1;
      order.matchedQuest = this._questForMode(order.mode, order.chain[order.stageIndex].item, order.affinity);
      return `【階梯換寶鍊・第 ${order.stageIndex}/${order.chain.length} 階交割】取得中繼寶物【${gotName}】；系統自動銜接下一階任務《${order.matchedQuest.title}》（${order.matchedQuest.objectives.map((o) => `${o.name}×${o.count}`).join('、')}），完成後再次 mask barter claim ${order.orderId}。\n`;
    }
    order.status = 'completed';
    order.completedAt = Number(this.world.pulses) || 0;
    order.escrowLocked = false;
    const xs = this.xs(p);
    const notes = [];
    if (order.mode === 'escrow_delivery' && order.effectiveValue > order.target.value) {
      const refund = Math.floor((order.effectiveValue - order.target.value) * 0.85);
      if (refund > 0 && xs) { xs.xianyuanShi = (Number(xs.xianyuanShi) || 0) + refund; notes.push(`溢價差額 85% 退還 ${refund} 仙元石`); }
    }
    if (order.affinity?.key === 'thunder-body-soul') {
      let lucky = false;
      try { lucky = !!this.world.rng?.chance?.(0.25); } catch (err) { swallow('wuchang-auction.claim', err); lucky = false; }
      if (lucky) notes.push('賣家附贈功法修煉心得（突破體悟加速）');
    }
    if (order.feeWaived) notes.push('甘九真庇護免手續費');
    return `【換寶交割完成】${order.orderId}：正式交割託管籌碼，取得【${gotName}】${notes.length ? `；${notes.join('；')}` : ''}。\n`;
  },

  cancel(p, orderId) {
    const W = this.W();
    if (!W) return '無常盟拍賣尚未開啟。\n';
    const s = this.ensure(p);
    if (!s) return '仙界狀態尚未開啟。\n';
    const order = this._findOrder(p, orderId);
    if (!order) return `找不到換寶委託「${orderId}」；輸入 mask barter list 查看名冊。\n`;
    if (order.status === 'cancelled') return `【${order.orderId}】已取消，託管物已退還。\n`;
    if (order.status !== 'in_progress') return `【${order.orderId}】已完成交割，無法取消。\n`;
    for (const off of order.offerItems || []) {
      try { this.world.d.fanren?.grantItem?.(p, off.protoId, off.qty || 1); } catch (err) { swallow('wuchang-auction.cancel', err); /* 選配 */ }
    }
    if (order.extraStones > 0) {
      const xs = this.xs(p);
      if (xs) xs.xianyuanShi = (Number(xs.xianyuanShi) || 0) + order.extraStones;
    }
    order.status = 'cancelled';
    order.cancelledAt = Number(this.world.pulses) || 0;
    order.escrowLocked = false;
    if (order.target?.id) s.auction.cooldowns[order.target.id] = (Number(this.world.pulses) || 0) + 600;
    return `【已取消換寶委託】${order.orderId}：100% 退還託管物 ${(order.offerItems || []).map((x) => `【${x.name}】`).join('＋')}${order.extraStones ? `與 ${order.extraStones} 仙元石` : ''}；目標【${order.target.name}】進入 10 分鐘撮合冷卻。\n`;
  },

  onKill(p, victim) {
    if (!p?.isPlayer || !victim) return;
    if (!p.fanren?.xianjie) return;
    const s = this.ensure(p);
    if (!s) return;
    const key = String(victim.protoId || victim.id || '').split('/').pop();
    if (!key) return;
    for (const order of Object.values(s.barter.orders || {})) {
      if (order.status !== 'in_progress') continue;
      const q = order.matchedQuest;
      if (!q?.objectives) continue;
      let advanced = false;
      for (const o of q.objectives) {
        if (o.type !== 'kill' || (Number(o.progress) || 0) >= o.count) continue;
        if (o.target === key || key.endsWith(o.target)) { o.progress = (Number(o.progress) || 0) + 1; advanced = true; }
      }
      if (advanced && q.objectives.every((o) => (Number(o.progress) || 0) >= o.count)) {
        try {
          p.tell(`{HIY}【無常盟換寶任務完成】${q.title}（${order.orderId}）：可輸入 mask barter claim ${order.orderId} 領取${order.mode === 'barter_chain' && order.chain.length > 1 ? '中繼寶物' : '目標物品'}【${order.target.name}】。{NOR}\n`);
        } catch (err) { swallow('wuchang-auction.onKill', err); /* 選配 */ }
      }
    }
  },

  command(p, rawArg = '') {
    const raw = String(rawArg || '').trim();
    const parts = raw ? raw.split(/\s+/) : [];
    const head = (parts[0] || '').toLowerCase();
    const rest = raw.slice(parts[0]?.length || 0).trim();
    if (/^(auction|auctions|拍賣|拍卖|拍賣會|拍卖会)$/.test(head)) {
      const sub = (parts[1] || '').toLowerCase();
      const arg = rest.slice((parts[1] || '').length).trim();
      if (!sub || /^(halls|hall|list-halls|狀態|状态)$/.test(sub)) return this.auctionText(p);
      if (/^(list|items|shelf|現貨|现货)$/.test(sub)) return this.hallListText(p, arg);
      if (/^(search|find|查詢|查询|檢索|检索)$/.test(sub)) return this.searchText(p, arg);
      if (/^(bid|出價|出价|競拍|竞拍)$/.test(sub)) return this.bid(p, arg);
      if (/^(buy|直購|直购|購買|购买)$/.test(sub)) return this.buy(p, arg);
      if (/^(ambush|截殺|截杀|反殺|反杀)$/.test(sub)) return this.resolveAmbush(p);
      if (/^(barter|換寶|换宝|以物易物)$/.test(sub)) return this.command(p, `barter ${arg}`);
      return this.auctionText(p);
    }
    if (/^(barter|換寶|换宝|以物易物)$/.test(head)) {
      const sub = (parts[1] || '').toLowerCase();
      const arg = rest.slice((parts[1] || '').length).trim();
      if (/^(preview|預覽|预览|試算|试算)$/.test(sub)) return this.previewText(p, arg);
      if (/^(new|create|發起|发起|下單|下单)$/.test(sub)) return this.newOrder(p, arg);
      if (/^(list|status|狀態|状态|名冊|名册)$/.test(sub)) return this.barterList(p);
      if (/^(claim|交割|領取|领取)$/.test(sub)) return this.claim(p, arg);
      if (/^(cancel|取消|撤銷|撤销)$/.test(sub)) return this.cancel(p, arg);
      return this.barterList(p);
    }
    if (/^(search|檢索|检索|查詢|查询)$/.test(head)) return this.searchText(p, rest);
    return this.auctionText(p);
  },
};
