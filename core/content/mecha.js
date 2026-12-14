// MH（Mortar Headd）機型。buster：破壞發射器（Buster Launcher）彈數。

export default {
  trainer: { name: 'A・托爾（練習型）', power: 40, armor: 8, hp: 800, price: 0, buster: 0, desc: '哈斯哈 AP 騎士團量產主力機改裝的見習用 MH，裝甲斑駁但神經回饋溫順，最適合初學者熟習駕馭。' },
  lancer: { name: '賽連（Siren）', power: 55, armor: 12, hp: 1100, price: 20000, buster: 1, desc: '費摩爾帝國諾耶・希爾提斯騎士團制式主力 MH，攻守平衡，配備重甲護盾與實劍光槍。' },
  swallow: { name: '破烈人偶（The Bang）', power: 68, armor: 10, hp: 1000, price: 45000, buster: 1, desc: '庫巴魯坎法國旗騎、星團三大 MH 之一，以神速劍戟、高機動推進翼與能破敵陣的凌厲機動力聞名。' },
  meteor: { name: '雷德幻象（L.E.D. Mirage）', power: 85, armor: 16, hp: 1500, price: 90000, buster: 2, desc: 'A.K.D. 天照家幻象騎士團不敗主力 MH，半透明純白裝甲下藏著壓倒性的雙發光引擎與破壞發射器。' },
};

export const MH_ATTACKS = [
  '$N駕駛的機體揮動光劍，一道光弧斬向$n！',
  '$N的機體腳下推進器噴出火焰，機身一撞，猛地衝向$n！',
  '$N的機體舉起臂炮，數道光束射向$n！',
  '$N的機體以長槍一刺，槍尖帶著尖嘯直取$n！',
];
