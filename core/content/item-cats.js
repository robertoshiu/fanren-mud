// 背包分類：供背包、販賣與「全部丟棄」使用。type 只有兵器、防具、丹藥、書籍等大類，
// 法寶、信物、材料都歸在 misc，所以再依欄位與名稱細分；都不符合的算材料。
export const ITEM_CATS = [['weapon', '兵器'], ['armor', '防具'], ['treasure', '法寶'], ['pill', '丹藥飲食'], ['mat', '材料'], ['book', '功法圖譜'], ['token', '信物令牌'], ['pet', '靈寵傀儡']];
export const UNDO_MS = 60000; // 批量丟棄、賣出後可復原的時間
const LABEL = Object.fromEntries(ITEM_CATS);

function classify(p) {
  const n = p.name || '', t = p.type;
  if (t === 'weapon') return 'weapon';
  if (t === 'armor') return 'armor';
  if (t === 'pill' || t === 'food' || t === 'drink') return 'pill';
  if (t === 'petgear' || t === 'petsupply' || p.petEgg || p.puppetCore || /傀儡|傀核|傀心|卵$|煉屍胚|仙傀|蟲進階/.test(n)) return 'pet';
  if (t === 'book' || p.puppetTome || p.tome || /秘笈|殘頁|圖譜|圖紙|玉簡|秘卷|^《|》|銀蝌文|總綱|真解|解禁篇|金闕玉書|丹方|陣圖/.test(n)) return 'book';
  if (p.token || p.sect || /信物|令牌|令$|請柬|玉符$|聖印$|密函|劍符$|雷印$|血玉$|坐標|座標|密鑰|兵符/.test(n)) return 'token';
  if (/丹$|仙釀|靈液|仙液|藥散|浴粉|問道香|仙元石/.test(n)) return 'pill';
  if (p.treasure || p.mask || p.maskTier || /鼎|幡|尺$|瓶|葫蘆|神燈|真輪|魔印|環$|刃$|鏡|魔匣|神山|翅$|飛劍|仙器|道器|靴$|胚|碑|面具|法印|雷珠|炎?珠$|罩$|寰|劍（|仙陣盤|元合五極|血刀|丹爐|遺寶|幻月牌|儀$|玉佩|劍胚|輪迴盤|鎮魔鎖|劍陣/.test(n)) return 'treasure';
  return 'mat';
}

const cache = new Map();
export function itemCat(w, it) {
  const id = it.protoId;
  if (!id) return classify(it);
  if (!cache.has(id)) cache.set(id, classify(w.protos.get(id) || it));
  return cache.get(id);
}

// 「材料」或 mat → mat；不認得回傳 null
export const catKey = (word) => (LABEL[word] ? word : ITEM_CATS.find(([, label]) => label === word)?.[0] || null);
export const catLabel = (key) => LABEL[key] || key;

// 貴重物品：批量賣出與全部丟棄時略過，要一件一件處理
export const isPrecious = (w, it) => ['treasure', 'token'].includes(itemCat(w, it)) || it.quality === 'rare' || it.quality === 'legend';

// 「鐵刀×3、獸皮×14」
export function itemSummary(list, max = 8) {
  const n = new Map();
  for (const it of list) n.set(it.name, (n.get(it.name) || 0) + 1);
  const all = [...n].map(([name, c]) => (c > 1 ? `${name}×${c}` : name));
  return all.length > max ? `${all.slice(0, max).join('、')}等 ${all.length} 種` : all.join('、');
}
