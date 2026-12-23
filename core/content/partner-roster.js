// S-01 道侶名冊設定。結侶（雙修）僅限明確成年的角色：新增可結侶角色時，必須確認其為成年人並列入
// ADULT_PARTNER_IDS，否則可達性檢查會擋下。無法明確成年者列入 RETIRED_PARTNER_IDS，只作師友。

export const ADULT_PARTNER_IDS = Object.freeze([
  'rj-nangong-wan', 'rj-ziling', 'rj-leshangshi', 'rj-meining', 'rj-chen-qiaoqian',
  'rj-dong-xuaner', 'rj-yuanyao', 'rj-yanli', 'rj-ling-yuling', 'rj-wensiyue',
  'rj-mupeiling', 'rj-songyu', 'rj-liumei', 'rj-hanyunzhi', 'rj-bingfeng',
  'rj-mingxin', 'rj-yan-ruyan', 'rj-mo-caihuan', 'rj-mo-yuzhu', 'rj-mo-fengwu',
  'rj-xin-ruyin', 'rj-lin-yinping', 'rj-nie-ying', 'rj-zhong-weiniang', 'lj-yinyue',
  'lj-bingpo-xianzi', 'lj-ziling', 'lj-yuanyao', 'lj-ying-xianzi', 'lj-lan-yao',
  'lj-liu-shuier', 'lj-lei-lan', 'lj-bingfeng-true', 'lj-baohua-avatar', 'lj-ye-ying',
  'xj-ganjiuzhen', 'xj-luyuqing', 'xj-miaofa-xianzun', 'xj-chimeng', 'xj-nangong-wan',
  'xj-yunni', 'xj-lanyan', 'xj-qulin', 'xj-bai-suyuan', 'rj-shen-mobai',
  'rj-yun-zhiqiu', 'rj-xiao-hanzhou', 'lj-lu-yunfan', 'lj-feng-zhige', 'xj-gu-changyuan',
  'xj-ye-jinghong',
]);

// 移出道侶池改為師友：原作中形象偏年幼或無法確認成年。
export const RETIRED_PARTNER_IDS = Object.freeze(['rj-baiguoer', 'rj-tian-qiner', 'lj-zhixian', 'lj-zhu-guoer', 'xj-liu-leer']);

// 同一人物的跨界版本共用 personId，只算一位、以高位面版本升級。
export const PARTNER_PERSON_IDS = Object.freeze({
  'rj-nangong-wan': 'nangong-wan', 'xj-nangong-wan': 'nangong-wan',
  'rj-ziling': 'ziling', 'lj-ziling': 'ziling',
  'rj-yuanyao': 'yuanyao', 'lj-yuanyao': 'yuanyao',
  'rj-bingfeng': 'bingfeng', 'lj-bingfeng-true': 'bingfeng',
});

// 男性道侶（原創角色，皆成年）。
export const MALE_PARTNERS = Object.freeze([
  { id: 'rj-shen-mobai', name: '沈墨白', title: '太南散修符師', level: 40, mul: 1.08, gender: 'male', body: '清竹靈體', room: 'w-renjie-jingzhou/tainan-market', roots: ['water', 'wood'], desc: '太南小會擺攤的散修符師，年二十六，沉穩寡言，於繪符一道頗有天分。' },
  { id: 'rj-yun-zhiqiu', name: '雲知秋', title: '黃楓谷靈植師兄', level: 300, mul: 1.15, gender: 'male', body: '青藤靈體', room: 'w-renjie-yueguo/huangfeng-herb-garden', roots: ['wood', 'earth'], desc: '黃楓谷照料藥園的師兄，年三十一，性情溫和而有擔當。' },
  { id: 'rj-xiao-hanzhou', name: '蕭寒舟', title: '天南游歷劍修', level: 700, mul: 1.2, gender: 'male', body: '寒鋒劍體', room: 'w-renjie-zhengdao/tiannan-market', roots: ['ice', 'metal'], desc: '獨行天南的元嬰劍修，年逾二百，話少劍快。' },
  { id: 'lj-lu-yunfan', name: '陸雲帆', title: '天淵巡衛統領', level: 1100, mul: 1.25, gender: 'male', lingjie: true, body: '風雷法體', room: 'w-lingjie-tianyuan/tianyuan-outer-market', roots: ['wind', 'thunder'], desc: '天淵城巡衛統領，修道千載，爽朗直率。' },
  { id: 'lj-feng-zhige', name: '風止戈', title: '蠻荒獵妖人', level: 1600, mul: 1.3, gender: 'male', lingjie: true, body: '赤陽戰體', room: 'w-lingjie-wilds/wilds-market-camp', roots: ['fire', 'metal'], desc: '常年行走蠻荒的獵妖修士，修道逾兩千年，重信守諾。' },
  { id: 'xj-gu-changyuan', name: '顧長淵', title: '古雲散仙', level: 2500, mul: 1.3, gender: 'male', xianjie: true, body: '玄水仙體', room: 'w-xianjie-linghuan/guyun-plain-market', roots: ['water', 'metal'], desc: '古雲平原往來的散仙，壽逾萬載，見聞廣博。' },
  { id: 'xj-ye-jinghong', name: '葉驚鴻', title: '中土丹仙', level: 3300, mul: 1.35, gender: 'male', xianjie: true, body: '純陽仙體', room: 'w-xianjie-zhongtu/zhongtu-golden-market', roots: ['fire', 'earth'], desc: '中土仙域知名丹師，壽逾三萬載，風雅而固執。' },
]);

export const BOND_TOKEN_ID = 'common/tongxin-jie';
