// MH（Mortar Headd）機型。名稱為原創。buster：破壞發射器彈數。

export default {
  trainer: { name: '練習機「白鷺」', power: 40, armor: 8, hp: 800, price: 0, buster: 0, desc: '騎士團用來訓練新人的老舊機體，裝甲斑駁，但操控很溫順。' },
  lancer: { name: '長槍騎兵 L-07', power: 55, armor: 12, hp: 1100, price: 20000, buster: 1, desc: '格利斯王國制式量產機，攻守平衡，手持長柄光槍。' },
  swallow: { name: '高機動機「黑燕」', power: 68, armor: 10, hp: 1000, price: 45000, buster: 1, desc: '輕量化的高機動機，背後的推進翼讓它像燕子一樣迅捷。' },
  meteor: { name: '重裝機「流星」', power: 85, armor: 16, hp: 1500, price: 90000, buster: 2, desc: '仿古代超帝國設計的重裝機，肩上掛載兩門破壞發射器。' },
};

export const MH_ATTACKS = [
  '$N駕駛的機體揮動光劍，一道光弧斬向$n！',
  '$N的機體腳下推進器噴出火焰，機身一撞，猛地衝向$n！',
  '$N的機體舉起臂炮，數道光束射向$n！',
  '$N的機體以長槍一刺，槍尖帶著尖嘯直取$n！',
];
