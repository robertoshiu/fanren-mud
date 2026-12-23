// G-09／S-07：三界打工處（掛在房間上）、出身點水源與食物。每個出身點 3 步內有休息、食物、水、打工。

// [房間, 工作名, 精神消耗, [最低, 最高] 基本工錢, 你做的事, 旁人看到的事]
export const SANJIE_JOBS = Object.freeze([
  // 人界
  ['w-renjie-jingzhou/qixuan-outer-court', '七玄門雜役', 8, [10, 20], '你替七玄門挑水劈柴、擦拭兵器架', '在外院忙著雜役。'],
  ['w-renjie-jingzhou/jiayuan-south-street', '鐵匠鋪幫工', 8, [12, 24], '你在鐵匠鋪拉風箱、遞鐵胚', '在鐵匠鋪裡揮汗幫工。'],
  ['w-renjie-jingzhou/tainan-market', '坊市跑腿', 8, [14, 26], '你替太南小會的攤主送貨傳話', '在攤位間跑腿送貨。'],
  ['w-renjie-jingzhou/yueguo-post', '驛站腳伕', 10, [16, 30], '你在越國驛站搬運文書貨箱', '扛著貨箱進出驛站。'],
  ['w-renjie-yueguo/huangfeng-herb-garden', '藥園澆灌', 10, [20, 36], '你替黃楓谷藥園引靈泉、除靈蟲', '在藥畦間澆灌。'],
  ['w-renjie-neixinghai/tianxing-city-gate', '城門盤查', 10, [30, 55], '你協助天星城守衛查驗往來修士的令牌', '在城門口幫忙盤查。'],
  ['w-renjie-dajin/dajin-market', '商會清點', 12, [40, 70], '你替大晉商會清點靈材入庫', '抱著帳冊清點貨物。'],
  // 靈界
  ['w-lingjie-mortal/border-inn', '客棧跑堂', 8, [10, 22], '你在邊陲客棧幫掌櫃招呼爐邊散修，添茶溫酒', '在客棧裡忙著添茶溫酒。'],
  ['w-lingjie-mortal/rogue-teahouse', '茶寮雜役', 8, [12, 24], '你在散修茶寮劈柴煮水，替往來修士沏了一壺壺靈茶', '在茶寮裡忙著煮水沏茶。'],
  ['w-lingjie-dajin-sects/outer-dormitory', '外門雜役', 8, [10, 20], '你替外門弟子打掃練功場、整理蒲團與藥圃', '在外門忙著打掃整理。'],
  ['w-lingjie-tianyuan/tianyuan-zuixian-inn', '醉仙茶樓跑堂', 10, [24, 48], '你在天淵城醉仙茶樓跑了一輪堂，靈茶與靈果端得腳不沾地', '端著茶盤在醉仙茶樓穿梭。'],
  ['w-lingjie-tianling/tianling-market', '妖市搬貨', 10, [24, 50], '你在天靈妖市幫攤主搬運靈材與妖丹，一一點清上架', '扛著靈材箱在妖市來回。'],
  ['w-lingjie-wilds/wilds-market-camp', '營地雜工', 12, [40, 80], '你在蠻荒集市營地幫忙整備補給車、修補帳篷', '在營地裡修補帳篷搬運補給。'],
  // 仙界
  ['w-xianjie-linghuan/luopo-valley', '碑林拓碑', 10, [60, 110], '你在落魄山谷替往來修士拓印殘碑', '蹲在石碑前拓印。'],
  ['w-xianjie-linghuan/fushan-inn', '客棧跑堂', 10, [60, 120], '你在浮山城高升客棧端茶送酒', '在客棧裡穿梭招呼。'],
  ['w-xianjie-linghuan/guyun-plain-market', '坊市看攤', 10, [70, 130], '你替古雲坊市的攤主看守仙材', '守著攤位招呼客人。'],
  ['w-xianjie-linghuan/qinghu-herb-shop', '丹鋪研藥', 12, [70, 130], '你在青狐丹草鋪研磨藥材', '握著藥杵研藥。'],
  ['w-xianjie-heishan/jukun-city', '礦隊點貨', 12, [90, 160], '你替聚琨城礦隊清點仙礦', '在礦車旁點貨。'],
  ['w-xianjie-zhongtu/zhongtu-golden-market', '拍賣行唱價', 14, [120, 220], '你在中土金仙坊市替拍賣行唱價記帳', '在拍賣台旁高聲唱價。'],
]);

const WATER_ROOMS = Object.freeze([
  'w-renjie-jingzhou/qixuan-outer-court', 'w-lingjie-mortal/border-town',
  'w-lingjie-tianyuan/feisheng-platform', 'w-xianjie-linghuan/luopo-valley',
]);
// 出身點附近缺食物的商人，補上乾糧與水葫蘆。
const FOOD_KEEPERS = Object.freeze({
  'w-renjie-jingzhou/jiayuan-smith': ['renjie/lingmi-bing', 'w-lingjie-mortal/lingquan-gourd'],
  'w-xianjie-linghuan/v126-fushan-west-street': ['w-lingjie-mortal/lingmi-cake', 'w-lingjie-mortal/lingquan-gourd'],
});

export function applySanjieSupplies(w, setStock) {
  if (!w?.rooms || w._suppliesApplied) return { skipped: true };
  w._suppliesApplied = true;
  for (const [id, name, jing, pay, verb, other] of SANJIE_JOBS) {
    const room = w.room(id);
    if (!room) throw new Error(`打工處房間不存在：${id}`);
    room.job = { name, jing, pay, verb, other };
  }
  for (const id of WATER_ROOMS) {
    const room = w.room(id);
    if (!room) throw new Error(`水源房間不存在：${id}`);
    room.flags.add('water');
  }
  for (const [keeper, food] of Object.entries(FOOD_KEEPERS)) {
    const proto = w.protos.get(keeper);
    if (!proto?.shop) throw new Error(`補給商人不存在：${keeper}`);
    const have = new Set(proto.shop.sells.map((ref) => w.resolveId(proto.zone, ref)));
    const add = food.filter((id) => w.protos.has(id) && !have.has(id));
    if (add.length) setStock(w, proto, [...proto.shop.sells, ...add]);
  }
  return { jobs: SANJIE_JOBS.length };
}
