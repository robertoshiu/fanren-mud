// 可設種子的亂數（mulberry32），測試時固定種子讓戰鬥可重現。

export function makeRng(seed) {
  let a = (seed ?? (Date.now() ^ Math.floor(Math.random() * 0x7fffffff))) >>> 0;
  const random = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    random,
    int: (n) => (n <= 0 ? 0 : Math.floor(random() * n)),
    range: (lo, hi) => lo + Math.floor(random() * (hi - lo + 1)),
    chance: (p) => random() < p,
    pick: (arr) => arr[Math.floor(random() * arr.length)],
  };
}
