// 修真境界表與門派資料（純資料，entity 與各 daemon 共用）。

export const REALMS = [
  { id: 'mortal', name: '凡人', exp: 0, neili: 0, hp: 0, jing: 0, mult: 1.0 },
  { id: 'lianqi', name: '練氣', exp: 1000, neili: 100, hp: 40, jing: 20, mult: 1.05 },
  { id: 'zhuji', name: '築基', exp: 10000, neili: 300, hp: 120, jing: 60, mult: 1.1, item: 'zhuji' },
  { id: 'jindan', name: '金丹', exp: 60000, neili: 600, hp: 300, jing: 120, mult: 1.15, item: 'jindan', trial: 'common/thunder-spirit' },
  { id: 'yuanying', name: '元嬰', exp: 250000, neili: 1200, hp: 600, jing: 250, mult: 1.2, item: 'yuanying', trial: 'common/heart-demon' },
  { id: 'huashen', name: '化神', exp: 1000000, neili: 2400, hp: 1200, jing: 500, mult: 1.25, item: 'huashen', trial: 'common/star-tribulation' },
];

export const FAMILIES = {
  knight: {
    name: '格利斯騎士團', force: 'knight-force',
    ranks: ['見習騎士', '騎士', '上級騎士', '天位騎士', '聖騎士', '劍聖候補'],
    home: 'capital/knight-hall',
  },
  mage: {
    name: '王立魔導院', force: 'mage-force',
    ranks: ['魔導學徒', '魔導士', '上級魔導士', '大魔導', '魔導賢者', '魔導聖'],
    home: 'capital/mage-tower',
  },
  taiyi: {
    name: '太一宗', force: 'taiyi-force',
    ranks: ['外門弟子', '練氣士', '築基修士', '金丹真人', '元嬰真君', '化神尊者'],
    home: 'mountains/taiyi-hall',
  },
  liuyun: {
    name: '流雲門', force: 'liuyun-force',
    ranks: ['流雲門下', '少俠', '大俠', '一派宗師', '武林名宿', '武道傳說'],
    home: 'mountains/liuyun-hall',
  },
};

export const NO_FAMILY_RANKS = ['平民', '習武之人', '江湖好手', '一方高手', '絕世高手', '傳說強者'];

// 不屬於四大門派的武功流派（秘笈武功的 school），內功加成同流派時用
export const SCHOOLS = {
  xiaoyao: '逍遙派',
  mingjiao: '明教',
  murong: '姑蘇慕容',
  shaolin: '少林派',
  quanzhen: '全真教',
  mizong: '密宗',
  huashan: '華山派',
  baituo: '白駝山',
  songshan: '嵩山派',
  xingxiu: '星宿派',
  wudang: '武當派',
  taohua: '桃花島',
  gumu: '古墓派',
  riyue: '日月神教',
  sanren: '苦境散人',
  yidu: '異度魔界',
  rumen: '儒門',
  tianmo: '魔界',
  shenzu: '天外神族',
  tianxia: '天下會',
  warrior: '戰士公會',
  arcane: '法師公會',
  temple: '光明神殿',
  thieves: '盜賊公會',
  huangji: '皇極門',
};

export const ORIGINS = {
  noble: { name: '星團貴族', desc: '出身沒落貴族，帶著一筆家產（多 500 星團幣）。' },
  commoner: { name: '王國平民', desc: '平凡人家長大，自小跟著長輩練過吐納（基本內功 +5）。' },
  drifter: { name: '星際流浪者', desc: '在各星系間漂泊，身手靈活（基本輕功 +5）。' },
};
