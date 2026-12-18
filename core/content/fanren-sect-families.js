// 人界 19 派家族基本資料（自 fanren-sects.js 拆出，供 realms.js 輕量載入；
// 避免純靈界單機入口為 FAMILIES 併入整份人界武功／模擬玩家／師父資料）。

const WORLD = '凡人修仙・人界篇';

export const FANREN_SECT_FAMILIES = {
  'fr-huangfeng': {
    name: '黃楓谷', world: WORLD, force: 'fr-huangfeng-force', home: 'w-fanren-human/huangfeng-hall',
    roots: ['不限', '偽靈根'], feature: '鎮派青元劍訣與辟邪神雷，正道劍修大宗，最重靈根與心性。',
    ranks: ['黃楓谷記名弟子', '黃楓谷外門弟子', '黃楓谷內門弟子', '黃楓谷築基修士', '黃楓谷金丹真人', '黃楓谷元嬰長老'],
  },
  'fr-yanyue': {
    name: '掩月宗', world: WORLD, force: 'fr-yanyue-force', home: 'w-fanren-human/yanyue-gate',
    roots: ['水', '木'], feature: '素女輪迴功為鎮派根本，水木雙靈根女修居多，門規清冷。',
    ranks: ['掩月宗記名弟子', '掩月宗外門弟子', '掩月宗內門弟子', '掩月宗築基修士', '掩月宗金丹真人', '掩月宗元嬰長老'],
  },
  'fr-lingshou': {
    name: '靈獸山', world: WORLD, force: 'fr-lingshou-force', home: 'w-fanren-human/tainan-market',
    roots: ['木', '土'], feature: '御靈驅獸訣御使靈獸，與太南小會坊市關係深厚。',
    ranks: ['靈獸山記名弟子', '靈獸山外門弟子', '靈獸山內門弟子', '靈獸山築基修士', '靈獸山金丹真人', '靈獸山元嬰長老'],
  },
  'fr-luoyun': {
    name: '落雲宗', world: WORLD, force: 'fr-luoyun-force', home: 'w-fanren-human/luoyun-gate',
    roots: ['不限'], feature: '百脈煉寶訣以自身經脈煉寶，落雲宗弟子多兼修器道。',
    ranks: ['落雲宗記名弟子', '落雲宗外門弟子', '落雲宗內門弟子', '落雲宗築基修士', '落雲宗金丹真人', '落雲宗元嬰長老'],
  },
  'fr-huayi': {
    name: '化意門', world: WORLD, force: 'fr-huayi-force', home: 'w-fanren-human/zhenmo-hall',
    roots: ['金', '土'], feature: '化意神功化萬法為己意，天南正魔盟的中堅門派。',
    ranks: ['化意門記名弟子', '化意門外門弟子', '化意門內門弟子', '化意門築基修士', '化意門金丹真人', '化意門元嬰長老'],
  },
  'fr-gujian': {
    name: '古劍門', world: WORLD, force: 'fr-gujian-force', home: 'w-fanren-human/kunwu-forge',
    roots: ['金', '風'], feature: '萬劍歸一與大庚劍陣，古劍門以劍意馭萬劍，亦擅鍊器。',
    ranks: ['古劍門記名弟子', '古劍門外門弟子', '古劍門內門弟子', '古劍門築基修士', '古劍門金丹真人', '古劍門元嬰長老'],
  },
  'fr-hehuan': {
    name: '合歡宗', world: WORLD, force: 'fr-hehuan-force', home: 'w-fanren-human/zhenmo-hall',
    roots: ['暗', '水'], feature: '紅粉骷髏訣陰柔詭異，合歡宗在正魔盟中亦正亦邪。',
    ranks: ['合歡宗記名弟子', '合歡宗外門弟子', '合歡宗內門弟子', '合歡宗築基修士', '合歡宗金丹真人', '合歡宗元嬰長老'],
  },
  'fr-guiling': {
    name: '鬼靈門', world: WORLD, force: 'fr-guiling-force', home: 'w-fanren-human/yinluo-altar',
    roots: ['暗', '火'], feature: '血靈大法煉血養魂，鬼靈門行事陰狠，與陰羅宗往來密切。',
    ranks: ['鬼靈門記名弟子', '鬼靈門外門弟子', '鬼靈門內門弟子', '鬼靈門築基修士', '鬼靈門金丹真人', '鬼靈門元嬰長老'],
  },
  'fr-moyan': {
    name: '魔焰門', world: WORLD, force: 'fr-moyan-force', home: 'w-fanren-human/zhenmo-hall',
    roots: ['火', '暗'], feature: '魔焰真火焚盡萬物，魔焰門修士脾氣火爆、出手狠辣。',
    ranks: ['魔焰門記名弟子', '魔焰門外門弟子', '魔焰門內門弟子', '魔焰門築基修士', '魔焰門金丹真人', '魔焰門元嬰長老'],
  },
  'fr-yuling': {
    name: '御靈宗', world: WORLD, force: 'fr-yuling-force', home: 'w-fanren-human/blood-woods',
    roots: ['木', '暗'], feature: '靈蟲培育術與御靈驅獸，御靈宗修士常以靈蟲、妖獸為戰侶。',
    ranks: ['御靈宗記名弟子', '御靈宗外門弟子', '御靈宗內門弟子', '御靈宗築基修士', '御靈宗金丹真人', '御靈宗元嬰長老'],
  },
  'fr-taiyi': {
    name: '太一門', world: WORLD, force: 'fr-taiyi-force', home: 'w-fanren-human/zhenmo-hall',
    roots: ['火', '金'], feature: '太一純陽訣至剛至陽，太一門為天南正道領袖之一。',
    ranks: ['太一門記名弟子', '太一門外門弟子', '太一門內門弟子', '太一門築基修士', '太一門金丹真人', '太一門元嬰長老'],
  },
  'fr-wanfa': {
    name: '天道盟（萬法門）', world: WORLD, force: 'fr-wanfa-force', home: 'w-fanren-human/zhenmo-hall',
    roots: ['真靈根'], feature: '五行萬法決統御五行法術，天道盟以真靈根修士為核心。',
    ranks: ['天道盟記名弟子', '天道盟外門弟子', '天道盟內門弟子', '天道盟築基修士', '天道盟金丹真人', '天道盟元嬰長老'],
  },
  'fr-tianxing': {
    name: '天星宮', world: WORLD, force: 'fr-tianxing-force', home: 'w-fanren-human/shengshan-foot',
    roots: ['五行均衡'], feature: '元磁神光借星辰元磁之力，天星宮盤踞聖山，五行均衡者最宜入門。',
    ranks: ['天星宮記名弟子', '天星宮外門弟子', '天星宮內門弟子', '天星宮築基修士', '天星宮金丹真人', '天星宮元嬰長老'],
  },
  'fr-nixing': {
    name: '逆星盟（六道魔門）', world: WORLD, force: 'fr-nixing-force', home: 'w-fanren-human/nixing-camp',
    roots: ['暗', '火'], feature: '六極真魔功逆亂星力，逆星盟暗樁遍布亂星海，行事莫測。',
    ranks: ['逆星盟記名弟子', '逆星盟外門弟子', '逆星盟內門弟子', '逆星盟築基修士', '逆星盟金丹真人', '逆星盟元嬰長老'],
  },
  'fr-miaoyin': {
    name: '妙音門', world: WORLD, force: 'fr-miaoyin-force', home: 'w-fanren-human/miaoyin-post',
    roots: ['水', '風'], feature: '音律神識以樂音迷魂懾魄，妙音門女修風姿綽約、聲名遠播。',
    ranks: ['妙音門記名弟子', '妙音門外門弟子', '妙音門內門弟子', '妙音門築基修士', '妙音門金丹真人', '妙音門元嬰長老'],
  },
  'fr-yinluo': {
    name: '陰羅宗', world: WORLD, force: 'fr-yinluo-force', home: 'w-fanren-human/yinluo-altar',
    roots: ['暗'], feature: '五子同心魔以五魔同修、同命同魂，陰羅宗是魔道中最難纏的一脈。',
    ranks: ['陰羅宗記名弟子', '陰羅宗外門弟子', '陰羅宗內門弟子', '陰羅宗築基修士', '陰羅宗金丹真人', '陰羅宗元嬰長老'],
  },
  'fr-xiaoji': {
    name: '小極宮', world: WORLD, force: 'fr-xiaoji-force', home: 'w-fanren-human/hanli-hall',
    roots: ['冰', '水'], feature: '寒髓玄冰訣凝極寒靈力，小極宮寒驪大殿終年冰雪不融。',
    ranks: ['小極宮記名弟子', '小極宮外門弟子', '小極宮內門弟子', '小極宮築基修士', '小極宮金丹真人', '小極宮元嬰長老'],
  },
  'fr-dayan': {
    name: '大衍宗（千竹教）', world: WORLD, force: 'fr-dayan-force', home: 'w-fanren-human/kunwu-forge',
    roots: ['不限'], feature: '大衍決推演天機、煉製傀儡，大衍宗與千竹教淵源極深。',
    ranks: ['大衍宗記名弟子', '大衍宗外門弟子', '大衍宗內門弟子', '大衍宗築基修士', '大衍宗金丹真人', '大衍宗元嬰長老'],
  },
  'fr-tianmo': {
    name: '大晉天魔宗', world: WORLD, force: 'fr-tianmo-force', home: 'w-fanren-human/dajin-market',
    roots: ['暗', '火'], feature: '梵聖真魔功為大晉魔道第一大法，天魔宗威壓大晉皇城。',
    ranks: ['天魔宗記名弟子', '天魔宗外門弟子', '天魔宗內門弟子', '天魔宗築基修士', '天魔宗金丹真人', '天魔宗元嬰長老'],
  },
};
