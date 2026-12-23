// v126《凡人修仙傳》三界模擬玩家總表：人界 25 派 88 位、靈界 22 派 84 位、仙界 17 派 62 位，
// 合計 64 門派、234 位（v127 三界各補 6／6／4 位）；每派嚴格 2–5 人（靈界天淵外門由 6 收斂為 5）。
// 每位模擬玩家都落在所屬位面的本宗門所在板塊（zone）內：本宗門＋同板塊坊市／練功區，
// 不跨位面、不進安全房（客棧／傳送殿／新手出生房等皆為 safe，sim.region 會排除）。
// v127 新增成員另可宣告出沒板塊 zone 與建議落腳房（home／roomName）；該板塊尚未掛載時 fallback 同界主城。
// 本檔只提供資料與組裝（不掛世界）；sim.js 依世界已掛載位面（靈界／人界／仙界）過濾後安裝原型。
import { RENJIE_SECT_ARTS, RENJIE_ARTS } from './renjie-arts.js';
import { LINGJIE_SECT_ARTS, LINGJIE_ARTS, lingjieManualId } from './lingjie-arts.js';
import { XIANJIE_SECT_ART_MAP, XIANJIE_ARTS } from './xianjie-arts.js';
import { pickGearFor, gearWeaponSkill } from './sanjie-gear.js';

// 每位模擬玩家的稱號階梯（依等級由低到高；每派 5 階，成員依等級比例取階，最高者必為末階）。
export const SANJIE_RANK_LADDERS = Object.freeze({
  renjie: Object.freeze(['外門試煉弟子', '外門執事', '內門執事', '真傳弟子', '巡山長老']),
  lingjie: Object.freeze(['外門弟子', '外門執事', '內門執事', '真傳弟子', '首席長老']),
  xianjie: Object.freeze(['外門仙衛', '內門執事', '真傳仙使', '仙域長老', '仙宮首座']),
});

// 活動板塊 fallback：宣告的主城 zone 尚未建立（例如板塊拆分施工中）時，改用同一位面已存在的板塊，
// 但絕不跨位面；sect.zone 保留原宣告名稱供查詢／測試。
export const SANJIE_ZONE_FALLBACKS = Object.freeze({
  renjie: Object.freeze([
    'w-renjie-jingzhou', 'w-renjie-yueguo', 'w-renjie-tiannan', 'w-renjie-mulan', 'w-renjie-dajin',
    'w-renjie-zhuimo', 'w-renjie-beiji', 'w-renjie-kunwu', 'w-renjie-wubianhai', 'w-renjie-neixinghai', 'w-renjie-waixinghai',
  ]),
  lingjie: Object.freeze([
    'w-lingjie-mortal', 'w-lingjie-tianyuan', 'w-lingjie-feiling', 'w-lingjie-fengyuan-clans',
    'w-lingjie-diyuan', 'w-lingjie-leiming', 'w-lingjie-xuetian', 'w-lingjie-lingzu',
    'w-lingjie-wilds', 'w-lingjie-guanghan', 'w-lingjie-minghe', 'w-lingjie-mojie',
  ]),
  xianjie: Object.freeze([
    'w-xianjie-zhongtu', 'w-xianjie-beihan', 'w-xianjie-heifeng', 'w-xianjie-minghan', 'w-xianjie-heishan',
    'w-xianjie-jinyuan', 'w-xianjie-taisui', 'w-xianjie-manhuang', 'w-xianjie-heitu', 'w-xianjie-linghuan',
    'w-xianjie-moyu', 'w-xianjie-jilin', 'w-xianjie-huijie', 'w-xianjie-lunhui', 'w-xianjie-beiming', 'w-xianjie-tianting',
  ]),
});

// 靈界施工中的新板塊（fixer1 新增；本表僅作 fallback 清單，不強依賴）。
export const SANJIE_PENDING_ZONES = Object.freeze(['w-lingjie-feiling', 'w-lingjie-diyuan']);

export const SANJIE_WEAPON = Object.freeze({
  sword: 'common/steel-sword', blade: 'common/iron-blade', spells: 'common/wand',
  unarmed: 'common/knuckles', staff: 'common/steel-spear', whip: 'common/leather-whip',
});

const WORLD_NAME = { renjie: '凡人修仙傳・人界篇', lingjie: '凡人修仙傳・靈界篇', xianjie: '凡人修仙傳・仙界篇' };

// [id, 門派名, 主城房（zone 由房 id 前綴推得）, 出手類別, [[姓名, 性別, 等級, 新增選項?], …]]
// 成員一律按等級由低到高輸出。v127 補入的成員以第 4 欄 opts 標記 key（m<新總人數>）、rankIndex、出沒板塊 zone
// 與建議落腳房 home／roomName；原成員沿用舊 rankIndex（原 2 人派補 rankIndex 2、原 3 人派補 1 或 3、原 4 人派補 2）。
// 人界 25 派 88 位（L5–L1050）：5 人 6 派＝30、4 人 4 派＝16、3 人 12 派＝36、2 人 3 派＝6。
const RENJIE_SPECS = [
  // ── 5 人（6 派）──
  ['rj-huangfeng', '黃楓谷', 'w-renjie-yueguo/yuelu-hall', 'sword', [
    ['葉青楓', 'm', 20], ['韓松雲', 'm', 180], ['柳清漪', 'f', 420], ['秦望崖', 'm', 620], ['楚雲霄', 'm', 820],
  ]],
  ['rj-tianxing', '天星宮', 'w-renjie-neixinghai/tianxing-star-palace', 'sword', [
    ['凌星闕', 'm', 150], ['沈星瀾', 'f', 400], ['顧星河', 'm', 620], ['蘇月珩', 'f', 800], ['慕容星遙', 'm', 980],
  ]],
  ['rj-luoyun', '落雲宗', 'w-renjie-tiannan/luoyun-main-hall', 'sword', [
    ['程雲舒', 'm', 90], ['段青冥', 'm', 300], ['江晚舟', 'f', 500], ['白露寒', 'f', 700], ['宋知微', 'm', 900],
  ]],
  ['rj-dajin-tianmo', '大晉天魔宗', 'w-renjie-dajin/tianmo-main-hall', 'unarmed', [
    ['呼延夜', 'm', 300], ['厲九幽', 'm', 520], ['墨玄煞', 'm', 720], ['陰無極', 'm', 900], ['血無涯', 'm', 1050],
  ]],
  ['rj-yanyue', '掩月宗', 'w-renjie-yueguo/yanyue-main-hall', 'spells', [
    ['雲清月', 'f', 60], ['蘇挽月', 'f', 320], ['楚含煙', 'f', 600], ['溫如玉', 'f', 850],
    ['霓裳仙子', 'f', 480, { key: 'm5', rankIndex: 2, zone: 'w-renjie-yueguo', home: 'w-renjie-yueguo/yanyue-qiongguai-tower' }],
  ]],
  ['rj-xiaoji', '小極宮', 'w-renjie-beiji/xiaoji-hanli-dais', 'spells', [
    ['凌霜華', 'f', 180], ['寒江月', 'f', 450], ['白冰璃', 'f', 700], ['雪凝霜', 'f', 960],
    ['寒璃仙子', 'f', 580, { key: 'm5', rankIndex: 2, zone: 'w-renjie-beiji', home: 'w-renjie-beiji/xiaoji-hanli-spire' }],
  ]],
  // ── 4 人（4 派）──
  ['rj-nixing', '逆星盟', 'w-renjie-neixinghai/nixing-altar', 'unarmed', [
    ['厲逆天', 'm', 200], ['陰九宸', 'm', 480], ['墨天煞', 'm', 720], ['夜無歸', 'm', 950],
  ]],
  ['rj-mulan', '慕蘭法士部族', 'w-renjie-mulan/zhong-shenshi-camp', 'blade', [
    ['仲孫烈', 'm', 220], ['祝青鷹', 'm', 500], ['畢寒鴉', 'm', 720], ['樂靈溪', 'f', 990],
  ]],
  ['rj-yinluo', '陰羅宗', 'w-renjie-dajin/yinluo-main-hall', 'unarmed', [
    ['陰九冥', 'm', 160], ['鬼莫愁', 'm', 420], ['幽羅剎', 'f', 680], ['玄屍子', 'm', 920],
  ]],
  ['rj-lingshou', '靈獸山', 'w-renjie-yueguo/lingshou-main-hall', 'spells', [
    ['萬青山', 'm', 40], ['熊羆', 'm', 240], ['鹿青崖', 'm', 500],
    ['御靈子', 'm', 140, { key: 'm4', rankIndex: 1, zone: 'w-renjie-yueguo', home: 'w-renjie-yueguo/lingshou-gate' }],
  ]],
  // ── 3 人（12 派）──
  ['rj-gujian', '古劍門', 'w-renjie-tiannan/gujian-main-hall', 'sword', [
    ['劍無痕', 'm', 70], ['古松風', 'm', 350], ['秦劍霜', 'f', 680],
  ]],
  ['rj-hehuan', '合歡宗', 'w-renjie-tiannan/hehuan-secret-hall', 'unarmed', [
    ['舞雲裳', 'f', 90], ['花弄月', 'f', 400], ['紅袖', 'f', 740],
  ]],
  ['rj-guiling', '鬼靈門', 'w-renjie-tiannan/guiling-main-hall', 'spells', [
    ['陰九幽', 'm', 80], ['冥無常', 'm', 380], ['鬼七娘', 'f', 700],
  ]],
  ['rj-moyan', '魔焰門', 'w-renjie-tiannan/moyan-fire-cave', 'spells', [
    ['炎九焰', 'm', 85], ['赤焰仙', 'f', 390], ['火靈姬', 'f', 720],
  ]],
  ['rj-yuling', '御靈宗', 'w-renjie-tiannan/yuling-main-hall', 'spells', [
    ['莫問靈', 'm', 100], ['蟲娘子', 'f', 420], ['靈溪子', 'm', 740],
  ]],
  ['rj-taizhen', '太真門', 'w-renjie-zhengdao/taiyi-main-hall', 'sword', [
    ['太真童子', 'm', 150], ['純陽劍客', 'm', 520], ['赤陽散修', 'm', 860],
  ]],
  ['rj-taiyi-mortal', '太一門', 'w-renjie-dajin/dajin-sword-hall', 'sword', [
    ['玄清童子', 'm', 180], ['太清道人', 'm', 560], ['玄元劍修', 'm', 900],
  ]],
  ['rj-tiandao', '天道盟', 'w-renjie-tiannan/tiandao-main-hall', 'unarmed', [
    ['萬法生', 'm', 110], ['天道子', 'm', 460], ['玄機道人', 'm', 820],
  ]],
  ['rj-baishou', '百巧院', 'w-renjie-tiannan/liehuo-danqi-hall', 'spells', [
    ['百巧娘', 'f', 130], ['烈火童子', 'm', 480], ['匠心子', 'm', 780],
  ]],
  ['rj-dayan', '大衍宗', 'w-renjie-dajin/dayan-remnant-hall', 'spells', [
    ['大衍子', 'm', 140], ['機關客', 'm', 500], ['神識童兒', 'm', 860],
  ]],
  ['rj-qixuan', '七玄門', 'w-renjie-jingzhou/qixuan-outer-court', 'unarmed', [
    ['墨青玄', 'm', 5], ['石鐵牛', 'm', 60],
    ['張鐵柱', 'm', 32, { key: 'm3', rankIndex: 2, zone: 'w-renjie-jingzhou', home: 'w-renjie-jingzhou/qixuan-outer-court' }],
  ]],
  ['rj-miaoyin', '妙音門', 'w-renjie-neixinghai/miaoyin-main-hall', 'spells', [
    ['妙音姬', 'f', 200], ['水雲箏', 'f', 720],
    // 名冊原題「范靜梅」，與人界妙音門代理門主 NPC 撞名，依不撞名規則改「范靜蘭」。
    ['范靜蘭', 'f', 460, { key: 'm3', rankIndex: 2, zone: 'w-renjie-neixinghai', home: 'w-renjie-neixinghai/miaoyin-pavilion' }],
  ]],
  ['rj-jiyin', '極陰島', 'w-renjie-waixinghai/jiyin-island', 'spells', [
    ['陰煞童', 'm', 180], ['骨娘子', 'f', 760],
    ['烏煞子', 'm', 480, { key: 'm3', rankIndex: 2, zone: 'w-renjie-waixinghai', home: 'w-renjie-waixinghai/jiyin-island' }],
  ]],
  // ── 2 人（3 派）──
  ['rj-huayi', '化意門', 'w-renjie-tiannan/huayi-main-hall', 'unarmed', [
    ['化意子', 'm', 300], ['墨毒娘', 'f', 860],
  ]],
  ['rj-liefeng', '裂風妖島', 'w-renjie-waixinghai/liefeng-island', 'spells', [
    ['風雷客', 'm', 220], ['毒蛟娘', 'f', 840],
  ]],
  ['rj-fujia', '越國付家', 'w-renjie-yueguo/fujia-manor-gate', 'spells', [
    ['付青冥', 'm', 40], ['血祭童子', 'm', 560],
  ]],
];

// 靈界 22 派 84 位（L8–L2015）：5 人 7 派＝35、4 人 5 派＝20、3 人 9 派＝27、2 人 1 派＝2。
// 天淵外門原 6 人收斂為 5；成員名稱沿用 v2.1 靈界模擬玩家（不撞既有 NPC）。
const LINGJIE_SPECS = [
  // ── 5 人（7 派）──
  ['lj-tianyuan-outer', '天淵外門', 'w-lingjie-mortal/tianyuan-outer-yard', 'sword', [
    ['趙鐵山', 'm', 8], ['周青', 'm', 90], ['林小山', 'm', 220], ['陳阿牛', 'm', 340], ['孫翠兒', 'f', 440],
  ]],
  ['lj-qingmingwei', '天淵城・青冥衛', 'w-lingjie-tianyuan/qingming-hall', 'sword', [
    ['柳清瀾', 'f', 480], ['石明遠', 'm', 600], ['白靈萱', 'f', 720], ['雷薇', 'f', 850], ['衛青羽', 'm', 986],
  ]],
  ['lj-wanyaogu', '萬妖谷', 'w-lingjie-tianyuan/wanyao-valley', 'unarmed', [
    ['白狐兒', 'f', 15], ['狼小七', 'm', 100], ['虎妞', 'f', 220], ['熊三', 'm', 440], ['蛇姬', 'f', 480],
  ]],
  ['lj-tianpeng', '天鵬聖族', 'w-lingjie-feiling/tianpeng-hall', 'sword', [
    ['金羽鵬使', 'f', 720], ['白鳳', 'f', 986], ['魚伙計', 'm', 1320], ['青羽鵬將', 'm', 1500], ['雷羽鵬衛', 'm', 1700],
  ]],
  ['lj-niepan', '涅槃聖祖宮', 'w-lingjie-mojie/nirvana-palace', 'spells', [
    ['黑鄂', 'm', 1520], ['碧焰魔使', 'f', 1650], ['赤煞', 'm', 1800], ['玄冥子', 'm', 1970], ['涅槃魔童', 'm', 2015],
  ]],
  ['lj-baizao', '百造山／千機閣', 'w-lingjie-tianyuan/baizao-pavilion', 'spells', [
    ['千機子', 'm', 500], ['玄衡子', 'm', 640], ['公孫杏', 'f', 800], ['魯百巧', 'm', 986],
    ['墨衡匠師', 'm', 720, { key: 'm5', rankIndex: 2, zone: 'w-lingjie-tianyuan', home: 'w-lingjie-tianyuan/tianyuan-teleport-hall' }],
  ]],
  ['lj-tianyun', '天雲十三族・晶族殿', 'w-lingjie-xuetian/tianyun-crystal-palace', 'spells', [
    ['晶族祭司', 'm', 1000], ['赤炎少主', 'm', 1100], ['元磁子', 'm', 1250], ['晶瑩', 'f', 1340],
    ['晶曜祭師', 'm', 1180, { key: 'm5', rankIndex: 2, zone: 'w-lingjie-fengyuan-clans', home: 'w-lingjie-fengyuan-clans/ten-thousand-scroll-hall' }],
  ]],
  // ── 4 人（5 派）──
  ['lj-hualingge', '靈族・化靈閣', 'w-lingjie-lingzu/hualingge', 'spells', [
    ['青蘿', 'f', 460], ['木靈兒', 'f', 520], ['石敢當', 'm', 600], ['水月', 'f', 660],
  ]],
  ['lj-tianling', '天靈城・妖族聖殿', 'w-lingjie-tianyuan/tianling-palace', 'spells', [
    ['冰羽侍兒', 'f', 700], ['狼族少主', 'm', 986], ['霜月妖女', 'f', 1400], ['天狼侍', 'm', 1600],
  ]],
  ['lj-zhenling', '八荒山・真靈王盟', 'w-lingjie-wilds/bahuang-zhenling-palace', 'spells', [
    ['鐵騎馬', 'm', 1150], ['小白', 'f', 1220], ['柳自在', 'm', 1300], ['車騎恭', 'm', 1368],
  ]],
  ['lj-tianlei', '雷鳴・天雷宗', 'w-lingjie-leiming/tianlei-temple', 'spells', [
    ['林清屏', 'f', 800], ['金越禪師', 'm', 1368], ['葉青嵐', 'f', 1500],
    ['雷冥子', 'm', 1420, { key: 'm4', rankIndex: 3, zone: 'w-lingjie-leiming', home: 'w-lingjie-leiming/thousand-thunder-forge' }],
  ]],
  ['lj-linghuang', '靈皇聖殿', 'w-lingjie-lingzu/linghuang-temple', 'spells', [
    ['木青', 'm', 1020], ['彩流罌', 'f', 1300], ['金靈子', 'm', 2015],
    ['玄木大祭', 'm', 1650, { key: 'm4', rankIndex: 3, zone: 'w-lingjie-lingzu', home: 'w-lingjie-lingzu/xuantian-star-terrace' }],
  ]],
  // ── 3 人（9 派）──
  ['lj-taiyi', '靈界・太一門', 'w-lingjie-mortal/taiyi-sun-hall', 'sword', [
    ['李純陽', 'm', 20], ['火工道人', 'm', 210], ['白芷', 'f', 450],
  ]],
  ['lj-xiaoji', '靈界・小極宮', 'w-lingjie-mortal/xiaoji-ice-palace', 'spells', [
    ['寒梅', 'f', 20], ['冰靈兒', 'f', 240], ['雪師兄', 'm', 455],
  ]],
  ['lj-dayan', '靈界・大衍神宗', 'w-lingjie-mortal/dayan-puppet-hall', 'spells', [
    ['墨竹', 'm', 25], ['機關童子', 'm', 260], ['木師姐', 'f', 455],
  ]],
  ['lj-tianmo', '靈界・天魔宗', 'w-lingjie-mortal/tianmo-altar', 'unarmed', [
    ['毒龍尊者', 'm', 25], ['陰煞魔君', 'm', 270], ['黑瞳', 'm', 455],
  ]],
  ['lj-juyuan', '巨猿／慶猿聖族', 'w-lingjie-wilds/juyuan-cliff', 'unarmed', [
    ['袁罡', 'm', 520], ['蒙山', 'm', 760], ['石猛', 'm', 986],
  ]],
  ['lj-xuegumen', '血骨門', 'w-lingjie-xuetian/xuegu-main-hall', 'blade', [
    ['血光道人', 'm', 500], ['枯骨道人', 'm', 986], ['六足', 'm', 1400],
  ]],
  ['lj-wuguang', '五光聖族', 'w-lingjie-feiling/wuguang-altar', 'spells', [
    ['五光童子', 'm', 750], ['孔雀明', 'm', 1400], ['青霞', 'f', 1520],
  ]],
  ['lj-qingyuan', '青元宮', 'w-lingjie-tianyuan/qingyuan-palace', 'sword', [
    ['海長風', 'm', 1380], ['田飛兒', 'f', 2000],
    ['齊凌子', 'm', 1680, { key: 'm3', rankIndex: 2, zone: 'w-lingjie-tianyuan', home: 'w-lingjie-tianyuan/qingyuan-sword-terrace' }],
  ]],
  ['lj-shengdao', '人族聖島・長老會', 'w-lingjie-tianyuan/shengdao-hall', 'sword', [
    ['聖島執事', 'm', 1000], ['玉衡道人', 'm', 1300],
    ['天樞散人', 'm', 1150, { key: 'm3', rankIndex: 2, zone: 'w-lingjie-tianyuan', home: 'w-lingjie-tianyuan/shengdao-pier' }],
  ]],
  // ── 2 人（1 派）──
  ['lj-shenshi', '天外神識秘宗', 'w-lingjie-wilds/shenshi-sanctum', 'spells', [
    ['心魔子', 'm', 1150], ['幻月散人', 'm', 1368],
  ]],
];

// 仙界 17 派 62 位（L2050–L4480）：5 人 5 派＝25、4 人 6 派＝24、3 人 1 派＝3、2 人 5 派＝10。
const XIANJIE_SPECS = [
  // ── 5 人（5 派）──
  ['xian-tianting', '天庭', 'w-xianjie-tianting/lingxiao-step-1', 'spells', [
    ['金闕仙官', 'm', 3660], ['凌霄神將', 'm', 3880], ['紫微仙使', 'f', 4050], ['司天元君', 'f', 4260], ['御雷仙君', 'm', 4480],
  ]],
  ['xian-lunhui', '輪迴殿', 'w-xianjie-lunhui/lunhui-passage', 'sword', [
    ['六道判官', 'm', 3456], ['彼岸花使', 'f', 3700], ['忘川渡者', 'm', 3950], ['幽冥司命', 'm', 4200], ['輪轉仙童', 'm', 4450],
  ]],
  ['xian-zhulong', '燭龍道', 'w-xianjie-beihan/zhulong-gate', 'sword', [
    ['寒水真君', 'm', 2100], ['燭影仙使', 'f', 2400], ['玄水童子', 'm', 2700], ['冰輪劍使', 'f', 3000], ['幽泉道人', 'm', 3300],
  ]],
  ['xian-jinyuan', '金源仙宮', 'w-xianjie-jinyuan/jinyuan-south-gate', 'sword', [
    ['分光劍使', 'm', 2460], ['金闕劍童', 'm', 2800], ['銳金仙官', 'm', 3200], ['鎏金道人', 'm', 3700], ['赤金劍姬', 'f', 4200],
  ]],
  ['xian-wuchang', '無常盟', 'w-xianjie-heitu/wuchang-store-front', 'blade', [
    ['面具行者', 'm', 2050], ['匿影使者', 'f', 2500], ['無常客', 'm', 3100], ['追魂仙童', 'm', 3700],
    ['玄面執事', 'm', 2800, { key: 'm5', rankIndex: 2, zone: 'w-xianjie-heifeng', roomName: '黑風海域無常分舵' }],
  ]],
  // ── 4 人（6 派）──
  ['xian-hui', '灰界三大勢力', 'w-xianjie-huijie/huijie-yinyang-rift', 'spells', [
    ['九幽使者', 'm', 3150], ['陰煞道人', 'm', 3400], ['灰界行者', 'm', 3800], ['修羅鬼姬', 'f', 4100],
  ]],
  ['xian-dahuang', '大荒族', 'w-xianjie-manhuang/dahuang-ancestral-square', 'unarmed', [
    ['蠻荒勇士', 'm', 2789], ['真靈血衛', 'm', 3100], ['大荒力士', 'm', 3500], ['荒原巫女', 'f', 4100],
  ]],
  ['xian-jiuyuan', '九元觀', 'w-xianjie-zhongtu/jiuyuan-gate', 'spells', [
    ['鎖天陣師', 'm', 3300], ['玄天寶使', 'm', 3600], ['九元道人', 'm', 4000], ['御寶仙童', 'm', 4400],
  ]],
  ['xian-cangliu', '蒼流宮', 'w-xianjie-beihan/cangliu-front-hall', 'spells', [
    ['冥寒劍使', 'm', 2200], ['玄冰道人', 'm', 2600], ['蒼流仙子', 'f', 3100],
    ['寒淵劍使', 'm', 2850, { key: 'm4', rankIndex: 3, zone: 'w-xianjie-beihan', roomName: '蒼流宮主殿' }],
  ]],
  ['xian-fuling', '伏凌宗', 'w-xianjie-beihan/fuling-gate', 'sword', [
    ['玄煞劍客', 'm', 2200], ['九幽劍使', 'm', 2700], ['伏凌道人', 'm', 3200],
    ['凌霄魔劍', 'm', 2950, { key: 'm4', rankIndex: 3, zone: 'w-xianjie-beihan', roomName: '伏凌宗劍峰' }],
  ]],
  ['xian-shengkui', '聖傀門', 'w-xianjie-beihan/shengkui-beihan-post', 'spells', [
    ['千傀使者', 'm', 2280], ['傀儡師', 'm', 2800], ['御神童子', 'm', 3300],
    ['金甲傀將', 'm', 3050, { key: 'm4', rankIndex: 3, zone: 'w-xianjie-beihan', roomName: '聖傀門傀儡殿' }],
  ]],
  // ── 3 人（1 派）──
  ['xian-shijia', '魔域石家', 'w-xianjie-moyu/shijia-ancestral-court', 'blade', [
    ['裂空刀客', 'm', 2700], ['銀罡衛士', 'm', 3200], ['聖魔石童', 'm', 4100],
  ]],
  // ── 2 人（5 派）──
  ['xian-lengyan', '冷焰宗', 'w-xianjie-linghuan/lengyan-gate', 'spells', [
    ['北斗星使', 'm', 2050], ['冷焰仙童', 'm', 2520],
  ]],
  ['xian-xiaoyao', '逍遙宮', 'w-xianjie-jinyuan/xiaoyao-gate', 'sword', [
    ['流雲劍姬', 'f', 2345], ['紫電道人', 'm', 2900],
  ]],
  ['xian-xuancheng', '積鱗空境玄城', 'w-xianjie-moyu/xuancheng-iron-gate', 'unarmed', [
    ['玄城力士', 'm', 2700], ['血煞衛', 'm', 3500],
  ]],
  ['xian-tianhu', '天狐族', 'w-xianjie-manhuang/tianhu-ancestral-forbidden-forest', 'spells', [
    ['青丘狐女', 'f', 2060], ['幻月狐童', 'f', 3050],
  ]],
  ['xian-zhenyan', '真言門遺脈', 'w-xianjie-manhuang/zhenyan-ruin-gate', 'spells', [
    ['真言遺徒', 'm', 2920], ['幻塵童子', 'm', 4400],
  ]],
];

const SECT_ARTS = {
  renjie: (id) => ({ arts: RENJIE_SECT_ARTS[id] || [], defs: RENJIE_ARTS }),
  lingjie: (id) => {
    const arts = LINGJIE_SECT_ARTS[id] || [];
    return { arts, defs: LINGJIE_ARTS, force: `${id}-force`, manual: lingjieManualId(arts[0]) };
  },
  xianjie: (id) => ({ arts: XIANJIE_SECT_ART_MAP[id] || [], defs: XIANJIE_ARTS }),
};

function isForceArt(def) {
  return !!def && (def.cats?.[0] === 'force' || (def.cats || []).includes('force'));
}

function buildSect(realm, [id, name, home, cat, memberRows], index) {
  const ladder = SANJIE_RANK_LADDERS[realm];
  const info = SECT_ARTS[realm](id);
  const defs = info.defs;
  const allArts = [...(info.arts || [])];
  let force = info.force || null;
  if (!force && defs) force = allArts.find((a) => isForceArt(defs[a])) || null;
  const mainArts = allArts.filter((a) => a !== force);
  // 武功啟用表：內功→force；其他類別逐類別對到本派藝術（同一門藝術可對多個類別，如劍＋招架）。
  const extra = {};
  for (const art of mainArts) {
    for (const c of defs?.[art]?.cats || []) {
      if (c !== 'force' && !extra[c]) extra[c] = art;
    }
  }
  if (!extra[cat] && mainArts[0]) extra[cat] = mainArts[0];
  const enable = { force: force || 'force', ...extra };
  const skills = {
    force: 10, dodge: 10, parry: 10, [cat]: 10,
    ...(force ? { [force]: 10 } : {}),
    ...Object.fromEntries(mainArts.map((a) => [a, 10])),
  };
  const zone = String(home).split('/')[0] || SANJIE_ZONE_FALLBACKS[realm][0];
  const baseEng = id.replace(/^[a-z]+-/, '').replace(/-/g, '');
  // v127：原成員沿用舊 n 人公式的 rankIndex；新增成員（第 4 欄 opts）用名冊指定 rankIndex 與 key。
  const origCount = memberRows.filter((r) => !r[3]).length;
  const members = memberRows.map(([mName, g, level, o = {}], i) => {
    const rankIdx = Number.isInteger(o.rankIndex)
      ? o.rankIndex
      : (origCount > 1 ? Math.round((i * (ladder.length - 1)) / (origCount - 1)) : 0);
    const key = o.key || `m${i + 1}`;
    return {
      key,
      name: mName,
      // v128：eng 需三界唯一——靈界沿用原樣，人界（rj-）／仙界（xian-）加門派前綴避免 rj-xiaoji／lj-xiaoji、rj-dayan／lj-dayan 等跨界撞名。
      eng: `${realm === 'lingjie' ? '' : id.split('-')[0]}${baseEng}${key.replace(/^m/, '')}`,
      gender: g === 'f' ? 'female' : 'male',
      level,
      rank: ladder[rankIdx],
      rankIndex: rankIdx,
      zone: o.zone || zone,
      ...(o.home ? { home: o.home } : {}),
      ...(o.roomName ? { roomName: o.roomName } : {}),
    };
  }).sort((a, b) => a.level - b.level);
  if (members.length) {
    members[0].rankIndex = 0;
    members[0].rank = ladder[0];
    members[members.length - 1].rankIndex = ladder.length - 1;
    members[members.length - 1].rank = ladder[ladder.length - 1];
    for (let i = members.length - 2; i >= 1; i--) {
      if (members[i].rankIndex > members[i + 1].rankIndex) {
        members[i].rankIndex = members[i + 1].rankIndex;
        members[i].rank = ladder[members[i].rankIndex];
      }
    }
  }
  const levels = [Math.min(...members.map((m) => m.level)), Math.max(...members.map((m) => m.level))];
  const bonusDrops = realm === 'lingjie'
    ? [{ item: `w-lingjie-tianyuan/${id.replace(/^lj-/, '')}-token`, chance: 0.15 }]
    : [];
  // v130：門派代表配裝改由裝備階梯挑選（實際每位成員由 sim.js 依自身等級／主修武功再配一次）。
  const baseGear = pickGearFor(realm, members[0]?.level || 1, gearWeaponSkill(cat));
  return Object.freeze({
    id, name, realm, plane: realm, world: WORLD_NAME[realm], sanjie: true, order: index,
    zone, zones: Object.freeze([zone]), fallbackZones: SANJIE_ZONE_FALLBACKS[realm],
    home, levels: Object.freeze(levels), force, forceArt: force, cat,
    arts: Object.freeze(allArts), mainArts: Object.freeze(mainArts),
    extra: Object.freeze(extra), enable: Object.freeze(enable), skills: Object.freeze(skills),
    weapon: baseGear?.weapon || SANJIE_WEAPON[cat] || 'common/steel-sword',
    wear: Object.freeze(baseGear?.armors ? [...baseGear.armors] : ['common/robe']),
    manual: info.manual || null, bonusDrops: Object.freeze(bonusDrops),
    ranks: ladder, members: Object.freeze(members.map((m) => Object.freeze(m))),
    memberCount: members.length,
  });
}
import { V139_NEW_SECT_DEFS, createUniqueSimNameGenerator } from './sanjie-v139-sects.js';

// v139：補齊既有 65 派人數並併入 46 派原著實名勢力（合計 111 派、624 人；單派嚴格 4–6 人 <= 6）。
// 配額目標：人界 34 派 168 人、靈界 38 派 222 人、仙界 39 派 234 人。
const _reservedNames = new Set([
  ...RENJIE_SPECS.flatMap((s) => s[4].map((m) => m[0])),
  ...LINGJIE_SPECS.flatMap((s) => s[4].map((m) => m[0])),
  ...XIANJIE_SPECS.flatMap((s) => s[4].map((m) => m[0])),
  ...V139_NEW_SECT_DEFS.map((d) => d[4]),
]);
const _nextSimName = createUniqueSimNameGenerator(_reservedNames);

function _topUpSpec(spec, targetCount, loLv, hiLv, capLv = hiLv) {
  const [id, name, home, cat, members] = spec;
  const copy = members.map((m) => [...m]);
  let idx = copy.length;
  while (copy.length < targetCount) {
    const g = idx % 2 === 0 ? 'm' : 'f';
    const ratio = targetCount > 1 ? idx / (targetCount - 1) : 0.5;
    const prevMax = copy.reduce((mx, m) => Math.max(mx, Number(m[2]) || 0), 0);
    const rawLv = Math.max(loLv, Math.min(hiLv, Math.round(loLv + (hiLv - loLv) * ratio)));
    let lv = rawLv;
    if (copy.length > 0 && lv <= prevMax) {
      lv = Math.min(capLv, prevMax + Math.max(1, Math.min(10, Math.floor((capLv - prevMax) / Math.max(1, targetCount - copy.length)))));
    }
    copy.push([_nextSimName(g === 'f' ? 'female' : 'male'), g, lv, { key: `m${copy.length + 1}`, rankIndex: Math.min(4, Math.floor(ratio * 4)) }]);
    idx++;
  }
  return [id, name, home, cat, copy];
}

// 人界：既有 26 派補至 24×5 + 2×4 = 128；新增 8 派 × 5 = 40 → 合計 34 派 168 人
const _rjExpandedExisting = RENJIE_SPECS.map((sp, i) => _topUpSpec(sp, i < 24 ? 5 : 4, i === 20 ? 15 : 80, i === 20 ? 120 : 950, 1050));
const _rjNewSpecs = V139_NEW_SECT_DEFS.filter((d) => d[2] === 'renjie').map((d) => {
  const [, name, , home, , mLv, cat, tuples] = d;
  const spec = _topUpSpec([d[0], name, home, cat, []], 5, Math.max(80, Math.round(mLv * 0.2)), Math.min(980, Math.round(mLv * 0.9)), 1050);
  spec._v139Tuples = tuples;
  return spec;
});

// 靈界：既有 22 派全部補至 6（22×6=132）；新增 16 派 10×6 + 6×5 = 90 → 合計 38 派 222 人
const _ljExpandedExisting = LINGJIE_SPECS.map((sp) => _topUpSpec(sp, 6, 700, 1850, 2020));
const _ljNewSpecs = V139_NEW_SECT_DEFS.filter((d) => d[2] === 'lingjie').map((d, i) => {
  const [, name, , home, , mLv, cat, tuples] = d;
  const cnt = i < 10 ? 6 : 5;
  const spec = _topUpSpec([d[0], name, home, cat, []], cnt, Math.max(987, Math.round(mLv * 0.6)), Math.min(1980, Math.round(mLv * 0.95)), 2020);
  spec._v139Tuples = tuples;
  return spec;
});

// 仙界：既有 17 派全部補至 6（17×6=102）；新增 22 派全部 6（22×6=132） → 合計 39 派 234 人
const _xjExpandedExisting = XIANJIE_SPECS.map((sp) => _topUpSpec(sp, 6, 2100, 4450, 4550));
const _xjNewSpecs = V139_NEW_SECT_DEFS.filter((d) => d[2] === 'xianjie').map((d) => {
  const [, name, , home, , mLv, cat, tuples] = d;
  const spec = _topUpSpec([d[0], name, home, cat, []], 6, Math.max(2050, Math.round(mLv * 0.7)), Math.min(4500, Math.round(mLv * 0.96)), 4550);
  spec._v139Tuples = tuples;
  return spec;
});

function buildV139Sect(realm, spec, index) {
  const s = buildSect(realm, spec, index);
  const tuples = spec._v139Tuples || [];
  if (!tuples.length) return s;
  const skills = { ...s.skills };
  const enable = { ...s.enable };
  for (const [skId, , skCat] of tuples) {
    skills[skId] = 10;
    if (!skills[skCat]) skills[skCat] = 10;
    if (skCat === 'force') enable.force = skId;
    else if (skCat === 'dodge') enable.dodge = skId;
    else if (skCat === s.cat) enable[s.cat] = skId;
  }
  const fTuple = tuples.find((t) => t[2] === 'force');
  return Object.freeze({
    ...s,
    force: fTuple ? fTuple[0] : s.force,
    forceArt: fTuple ? fTuple[0] : s.forceArt,
    arts: Object.freeze(tuples.map((t) => t[0])),
    mainArts: Object.freeze(tuples.filter((t) => t[2] !== 'force').map((t) => t[0])),
    skills: Object.freeze(skills),
    enable: Object.freeze(enable),
    v139: true,
  });
}

const renjieSects = [
  ..._rjExpandedExisting.map((s, i) => buildSect('renjie', s, i)),
  ..._rjNewSpecs.map((s, i) => buildV139Sect('renjie', s, _rjExpandedExisting.length + i)),
];
const lingjieSects = [
  ..._ljExpandedExisting.map((s, i) => buildSect('lingjie', s, i)),
  ..._ljNewSpecs.map((s, i) => buildV139Sect('lingjie', s, _ljExpandedExisting.length + i)),
];
const xianjieSects = [
  ..._xjExpandedExisting.map((s, i) => buildSect('xianjie', s, i)),
  ..._xjNewSpecs.map((s, i) => buildV139Sect('xianjie', s, _xjExpandedExisting.length + i)),
];

export const SANJIE_RENJIE_SIM_SECTS = Object.freeze(renjieSects);
export const SANJIE_LINGJIE_SIM_SECTS = Object.freeze(lingjieSects);
export const SANJIE_XIANJIE_SIM_SECTS = Object.freeze(xianjieSects);
export const SANJIE_SIM_SECTS = Object.freeze([...renjieSects, ...lingjieSects, ...xianjieSects]);
export const SANJIE_SIM_BY_ID = Object.freeze(Object.fromEntries(SANJIE_SIM_SECTS.map((s) => [s.id, s])));
export const SANJIE_SIM_MEMBERS = Object.freeze(SANJIE_SIM_SECTS.flatMap((s) => s.members.map((m) => Object.freeze({
  ...m, sect: s.id, sectName: s.name, realm: s.realm, zone: m.zone || s.zone, home: m.home || s.home,
}))));

export const SANJIE_SIM_COUNTS = Object.freeze({
  renjie: Object.freeze({ sects: renjieSects.length, members: renjieSects.reduce((n, s) => n + s.memberCount, 0) }),
  lingjie: Object.freeze({ sects: lingjieSects.length, members: lingjieSects.reduce((n, s) => n + s.memberCount, 0) }),
  xianjie: Object.freeze({ sects: xianjieSects.length, members: xianjieSects.reduce((n, s) => n + s.memberCount, 0) }),
});
export const SANJIE_SIM_SECT_COUNT = SANJIE_SIM_SECTS.length; // 111
export const SANJIE_SIM_PLAYER_COUNT = SANJIE_SIM_MEMBERS.length; // 624
export const SANJIE_SIM_MAX_PER_SECT = Math.max(...SANJIE_SIM_SECTS.map((s) => s.memberCount)); // <= 6
export const SANJIE_SIM_MIN_PER_SECT = Math.min(...SANJIE_SIM_SECTS.map((s) => s.memberCount)); // >= 4

export default {
  SANJIE_RANK_LADDERS, SANJIE_ZONE_FALLBACKS, SANJIE_PENDING_ZONES,
  SANJIE_SIM_SECTS, SANJIE_SIM_BY_ID, SANJIE_SIM_MEMBERS,
  SANJIE_RENJIE_SIM_SECTS, SANJIE_LINGJIE_SIM_SECTS, SANJIE_XIANJIE_SIM_SECTS,
  SANJIE_SIM_COUNTS, SANJIE_SIM_SECT_COUNT, SANJIE_SIM_PLAYER_COUNT,
};
