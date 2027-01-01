// S-01 道侶名冊設定。結侶（雙修）僅限明確成年的角色：新增可結侶角色時，必須確認其為成年人並列入
// ADULT_PARTNER_IDS，否則可達性檢查會擋下。以孩童或少年樣貌出場者列入 RETIRED_PARTNER_IDS，只作師友。
// 不自行新增原創道侶；名冊只收作品原有角色。

export const ADULT_PARTNER_IDS = Object.freeze([
  'rj-nangong-wan', 'rj-ziling', 'rj-leshangshi', 'rj-meining', 'rj-chen-qiaoqian',
  'rj-dong-xuaner', 'rj-yuanyao', 'rj-yanli', 'rj-ling-yuling', 'rj-wensiyue',
  'rj-mupeiling', 'rj-songyu', 'rj-liumei', 'rj-hanyunzhi', 'rj-bingfeng',
  'rj-mingxin', 'rj-yan-ruyan', 'rj-mo-caihuan', 'rj-mo-yuzhu', 'rj-mo-fengwu',
  'rj-xin-ruyin', 'rj-lin-yinping', 'rj-nie-ying', 'rj-zhong-weiniang', 'lj-yinyue',
  'lj-bingpo-xianzi', 'lj-ziling', 'lj-yuanyao', 'lj-ying-xianzi', 'lj-lan-yao',
  'lj-liu-shuier', 'lj-lei-lan', 'lj-bingfeng-true', 'lj-baohua-avatar', 'lj-ye-ying',
  'xj-ganjiuzhen', 'xj-luyuqing', 'xj-miaofa-xianzun', 'xj-chimeng', 'xj-nangong-wan',
  'xj-yunni', 'xj-lanyan', 'xj-bai-suyuan', 'lj-zhu-guoer', 'lj-baohua-shizu',
]);

// 移出道侶池改為師友：原作中以孩童或少年樣貌出場（柳樂兒、白果兒、田琴兒），或查無成年形象（芝仙）。
export const RETIRED_PARTNER_IDS = Object.freeze(['rj-baiguoer', 'rj-tian-qiner', 'lj-zhixian', 'xj-liu-leer']);

// 完全移出名冊、也不作師友：曲鱗是太歲府的男性噬金仙首領，先前誤列為蠻荒女修。既有存檔載入時移除並退回裝備。
export const REMOVED_PARTNER_IDS = Object.freeze(['xj-qulin']);

// 同一人物的跨界版本共用 personId，只算一位、以高位面版本升級。
export const PARTNER_PERSON_IDS = Object.freeze({
  'rj-nangong-wan': 'nangong-wan', 'xj-nangong-wan': 'nangong-wan',
  'rj-ziling': 'ziling', 'lj-ziling': 'ziling',
  'rj-yuanyao': 'yuanyao', 'lj-yuanyao': 'yuanyao',
  'rj-bingfeng': 'bingfeng', 'lj-bingfeng-true': 'bingfeng',
  'lj-baohua-avatar': 'baohua', 'lj-baohua-shizu': 'baohua',
});
