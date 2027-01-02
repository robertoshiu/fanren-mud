// NPC 體型（圖形版剪影用）：human 人形／beast 走獸／bird 飛禽／serpent 蛇蛟／insect 蟲／golem 傀儡石像／spirit 靈體。
// 原型可用 shape 欄位指定；沒有指定時由名稱判斷，非人形判不出來一律當走獸。
export const SHAPES = Object.freeze(['human', 'beast', 'bird', 'serpent', 'insect', 'golem', 'spirit']);

const RULES = [
  ['golem', /傀|石衛|鐵衛|冰衛|火衛|風衛|守衛|碑衛|魂衛|魔衛|塔守關|禽衛|器靈|陣靈/],
  ['serpent', /蛇|蟒|蛟|龍|鰻|蜈蚣|魔蚯/],
  ['bird', /雀|鷹|鵬|鳥|雕|禽|鳳|蝠|鶴|梟/],
  ['insect', /蜂|蟲|蛛|蠍|蟻|蝶|蚣|蟹/],
  ['beast', /狼|熊|豹|虎|兔|鼬|猴|猿|獸|豬|犬|鼠|狐|蜥|鱷|龜|蟾|猊|麒麟|獅|舟|蚌|山魈/],
  ['human', /匪|修|將|卒|徒|騎|聖祖|始祖|鬼將|刺客|統領|先鋒|海尊|妖尊|羅剎|屍|護衛|使者|引魂使|魔僕|妖王|小妖|芝仙/],
  ['spirit', /靈|魂|影|煞|精|怨|魅|霧|魔|妖/],
];

export function shapeOf(npc) {
  const p = npc?.proto || npc;
  if (!p) return 'human';
  if (SHAPES.includes(p.shape)) return p.shape;
  const flags = Array.isArray(p.flags) ? p.flags : [];
  if (npc?.isPlayer || (p.gender && p.gender !== 'none' && !flags.includes('animal') && !flags.includes('machine'))) return 'human';
  const name = String(p.name || '');
  return RULES.find(([, re]) => re.test(name))?.[0] || (flags.includes('machine') ? 'golem' : 'beast');
}
