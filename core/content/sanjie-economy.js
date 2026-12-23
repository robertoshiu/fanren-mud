// E-01 定價：以「同級每小時擊殺靈石」B(L)＝2L×51 為基準，按類別定價；跨界同名商品同價。
// 分階兵甲的價格在 sanjie-gear.js／lingjie-gear.js（E-03）。

export const hourlyIncome = (level) => 2 * Math.max(1, Math.round(Number(level) || 1)) * 51;

export const PRICE_TABLE = Object.freeze({
  // 食物（0.02）
  'w-lingjie-mortal/lingmi-cake': 20,
  'renjie/lingmi-bing': 20,
  // 療傷回氣（0.05–0.1）
  'renjie/liaoshang-dan': 600,
  'renjie/huiling-dan': 600,
  'renjie/peiyuan-dan': 1500,
  'renjie/juling-san': 500,
  // 破境丹：關卡等級收入的約 5 倍
  'common/zhuji-dan': 115000,
  'renjie/zhuji-dan': 115000,
  'common/jindan-pill': 230000,
  'common/yuanying-dan': 340000,
  'common/huashen-dan': 500000,
  'common/lianxu-dan': 560000,
  'common/heti-dan': 700000,
  'common/dujie-dan': 860000,
  'xian/taiyi-yuxian-dan': 1400000,
  // 任務可換的物品不超過換取成本的 5 倍（老七以金創藥×3、回氣丹×2 交換）
  'renjie/dianfeng-peiyuan-gong-yujian': 1500,
});

// 人界稀有法寶與秘笈封頂（約化神期收入的 30 倍）。
export const RENJIE_RARE_CAP = 3000000;

export function applySanjiePrices(w) {
  if (!w?.protos || w._pricesApplied) return { skipped: true };
  w._pricesApplied = true;
  let changed = 0;
  for (const [id, value] of Object.entries(PRICE_TABLE)) {
    const proto = w.protos.get(id);
    if (proto) { proto.value = value; changed++; }
  }
  for (const proto of w.protos.values()) {
    if (proto.kind !== 'item' || !String(proto.id).startsWith('renjie/') || proto.weapon || proto.armor) continue;
    if (proto.value > RENJIE_RARE_CAP) { proto.value = RENJIE_RARE_CAP; changed++; }
  }
  return { changed };
}

// 商店「內閣」：需求等級高過你 50 級以上，或價格超過 L+50 三十小時收入的珍品。
export function isInnerStock(playerLevel, proto) {
  const L = Math.max(1, Math.round(Number(playerLevel) || 1));
  if ((Number(proto?.req?.level) || 0) > L + 50) return true;
  return (Number(proto?.value) || 0) > hourlyIncome(L + 50) * 30;
}

export default applySanjiePrices;
