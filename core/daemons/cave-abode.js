// CAVE_D：玩家三界多洞府（每界最多 3 座、共 9 座同時管理，可改名、顯示所在區域，護衛傀儡九成／道侶八成同步）
//       ＋ 三界 49 座原著／奇人／妖獸專屬洞府（自家洞府 10%、外出闖洞 10%、常駐點 80%，嚴格互斥）
//       ＋ 三界 9 座無主古修遺跡洞府（野外隨機輪換）。
//
// 一、玩家定點野外大洞府（比隨身芥子空間更大的定點洞府；取代圖形版舊 16×16 格網）：
//   1. 選址：築基初期（L230）起，人界／靈界／仙界各可開闢最多 3 座（共 9 座）；非安全區／城鎮、非洞府或芥子空間內部；
//      禁止人物角色常駐地，但允許有常駐功能的非人物 NPC（妖獸、機關、傀儡、靈脈點／功能物件）之野外格。
//   2. 動態掛接：隨機擇一尚未被佔用的上（up）／下（down）方向掛接洞府玄關，玄關反向連回原野外格。
//      秘徑記在野外格的 room.caveExits（不進世界地圖的 exits），不影響地圖拓撲檢核與尋路。
//      洞府階級依開闢位面：人界一階 4 房／靈界二階 7 房／仙界三階 10 房（人界洞府可依修為升階）。
//   3. 等級隱匿出口：非洞主、非賓客且等級未達隱匿門檻者，look／exits／房間封包都看不到入口，也無法進入。
//   4. 禁制＋大陣雙重考驗：看得見入口的外人闖入，須依序通過「護洞禁制」與「護府大陣」，失敗被震退扣氣血。
//   5. 房間護衛主動攻擊：洞府護衛（預設靈傀九成、道侶八成、傀儡九成）見侵入者踏入即主動開戰並即時同步等級。
//   6. 洞府倉庫收繳：侵入者於洞府內伏誅，屍身物品與靈石自動收歸洞府倉庫（cave vault／cave claim）。
//   7. 補遺：多洞府切換／更名、靈脈打坐加成、洞府渡劫減傷與破境加成、玉簡歸洞、賓客名單、強化禁制大陣、遷洞、散修闖洞演練。
//
// 二、三界 49 座專屬洞府（37 座原著人物／妖獸＋12 座奇人／古修／異獸；人界 17、靈界 18、仙界 14）：
//   全世界只生成一隻的唯一角色才與常駐點互斥；會多隻生成的妖獸怪物則洞府內另有一隻常駐、常駐點照常生成。
//   掛接於原著人物常駐地的上／下方向，具等級隱匿、禁制大陣與守衛主動攻擊；
//   原著人物每 10 分鐘以 10% 機率坐鎮自家洞府、10% 出外闖洞、80% 留在常駐點（只移動唯一活體，並鎖住常駐點重生，嚴格互斥）。
//   擊敗守衛及坐鎮本尊後可 cave loot 開啟藏寶陣，取得對應位面的法寶、丹藥、秘笈與靈石。
//
// 三、三界 9 座無主古修遺跡（人界、靈界、仙界各 3）：
//   不綁定現世 NPC，開機與每 20 分鐘於對應位面的野外（非安全區、非人物常駐地、上或下方向空著）隨機掛接秘徑；
//   洞內有玩家時該座本輪不搬。清除玄關上古殘傀後於坐化藏寶室 cave loot，每輪只能領一次（輪換後重置）。
//   cave ruins [人界|靈界|仙界] 打探各遺跡的區域傳聞與遺寶狀態。

import { Room, Npc } from '../entity.js';
import { DIR_NAMES } from '../text.js';
import { makeRng } from '../rng.js';
import { swallow } from '../optional.js';
import { resolveUnitEntry } from './fanren.js';
import { HUMAN_PETS, resolveHumanPet } from './renjie.js';

export const CAVE_ZONE_ID = 'w-cave-abode';
export const CANON_CAVE_ZONE_ID = 'w-canon-caves';
export const CANON_CAVE_CHANCE = 0.1; // 坐鎮自家洞府（與常駐點嚴格互斥）
export const CANON_RAID_CHANCE = 0.1; // 唯一劇情角色出外闖別人的洞府（其餘 80% 留常駐點）
const RAIDER_LOOT_LIMIT = 30; // 專屬洞府／遺跡藏寶陣最多累積的闖洞遺寶件數
export const MAX_CAVES_PER_REALM = 3; // 人界／靈界／仙界各可開闢 3 座洞府同時管理
export const RUIN_CAVE_ZONE_ID = 'w-ruin-caves';
const RUIN_ROTATE_MIN = 20; // 無主古修遺跡每 20 分鐘於野外重新掛接

// 三界 9 座「無主古修遺跡洞府」（不綁定現世 NPC，於各對應位面野外隨機輪換現身）
export const ANCIENT_RUIN_CAVES = Object.freeze([
  // ── 人界 3 座 ──
  { id: 'ruin-renjie-cangkun', realm: '人界', zonePrefix: 'w-renjie-', name: '蒼坤上人古修遺窟', detectLevel: 260, wardPower: 300, arrayPower: 340,
    guardName: '蒼坤古陣青銅殘傀', guardLevel: 320,
    rewards: { treasure: 'renjie/hanbing-jian', pill: 'common/jindan-pill', manual: 'w-fanren-human/dayan-jue-manual', gold: 4200 } },
  { id: 'ruin-renjie-xuejin', realm: '人界', zonePrefix: 'w-renjie-', name: '太古血禁秘洞', detectLevel: 480, wardPower: 530, arrayPower: 580,
    guardName: '血禁石室機關妖傀', guardLevel: 540,
    rewards: { treasure: 'renjie/sj-rj-t3-unarmed', pill: 'common/yuanying-dan', manual: 'w-fanren-human/qingyuan-jianjue-manual', gold: 5600 } },
  { id: 'ruin-renjie-swordtomb', realm: '人界', zonePrefix: 'w-renjie-', name: '古劍修坐化石府', detectLevel: 720, wardPower: 780, arrayPower: 840,
    guardName: '劍塚殘靈護道傀', guardLevel: 780,
    rewards: { treasure: 'renjie/sj-rj-t4-whip', pill: 'common/huashen-dan', manual: 'w-fanren-human/dageng-jianzhen-manual', gold: 7800 } },
  // ── 靈界 3 座 ──
  { id: 'ruin-lingjie-zhenling', realm: '靈界', zonePrefix: 'w-lingjie-', name: '上古真靈古修殘殿', detectLevel: 1180, wardPower: 1280, arrayPower: 1360,
    guardName: '真靈石殿金甲古傀', guardLevel: 1260,
    rewards: { treasure: 'w-lingjie-gear/lj-gear-lianxu-unarmed', pill: 'w-lingjie-pill/lingyuan-dan', manual: 'w-lingjie-art/qianzhu-kuilei-shu-manual', gold: 15500 } },
  { id: 'ruin-lingjie-arraysect', realm: '靈界', zonePrefix: 'w-lingjie-', name: '太初陣宗失落洞府', detectLevel: 1450, wardPower: 1560, arrayPower: 1650,
    guardName: '太初陣宗星紋殘傀', guardLevel: 1540,
    rewards: { treasure: 'w-lingjie-treasure/potian-chui', pill: 'w-lingjie-tianyuan/diyuan-yaodan', manual: 'w-lingjie-art/qingming-zhanmo-jian-manual', gold: 19000 } },
  { id: 'ruin-lingjie-danzun', realm: '靈界', zonePrefix: 'w-lingjie-', name: '古丹尊爐火秘府', detectLevel: 1680, wardPower: 1800, arrayPower: 1890,
    guardName: '丹尊地火護鼎傀', guardLevel: 1780,
    rewards: { treasure: 'w-lingjie-treasure/xueyu-xiuluo-dao', pill: 'w-lingjie-pill/lingyuan-dan', manual: 'w-lingjie-art/baohua-xuantian-xianteng-manual', gold: 23500 } },
  // ── 仙界 3 座 ──
  { id: 'ruin-xianjie-taiyi', realm: '仙界', zonePrefix: 'w-xianjie-', name: '太乙古仙坐化殘府', detectLevel: 2400, wardPower: 2580, arrayPower: 2720,
    guardName: '太乙仙府玄金殘傀', guardLevel: 2550,
    rewards: { treasure: 'xian/sj-x1-spells', pill: 'xian/xianyuan-shi-sui', manual: 'xian/dongyi-kurong-yugjian', gold: 36000 } },
  { id: 'ruin-xianjie-suiyue', realm: '仙界', zonePrefix: 'w-xianjie-', name: '歲月古宗時光遺殿', detectLevel: 3150, wardPower: 3360, arrayPower: 3540,
    guardName: '歲月古殿守時仙傀', guardLevel: 3320,
    rewards: { treasure: 'xian/sj-x2-staff', pill: 'xian/wc-pill-jinhun-dan', manual: 'xian/duanshi-liuhuo-yugjian', gold: 49000 } },
  { id: 'ruin-xianjie-daozu', realm: '仙界', zonePrefix: 'w-xianjie-', name: '道祖試劍殘窟', detectLevel: 3750, wardPower: 3980, arrayPower: 4180,
    guardName: '太古試劍無面仙傀', guardLevel: 3920,
    rewards: { treasure: 'xian/sj-x4-sword', pill: 'xian/wc-pill-susha-dan', manual: 'xian/zhenyan-hualun-yugjian', gold: 66000 } },
]);
export const CAVE_OPEN_LEVEL = 230; // 築基初期
const CANON_ROTATE_MIN = 10; // 原著人物每 10 分鐘重新擲一次坐鎮位置
const GUARD_RESPAWN_MIN = 10; // 守衛陣亡後 10 分鐘重新凝聚
const LOOT_COOLDOWN_PULSES = 1200; // 同一玩家 5 分鐘內不能重複搜刮同一藏寶陣
const BREACH_GRACE_PULSES = 300; // 破陣後 75 秒內進出不必再破一次

export const CAVE_TIERS = Object.freeze({
  1: Object.freeze({
    tier: 1, name: '靈脈洞府', minLevel: CAVE_OPEN_LEVEL, cost: 3000, roomCount: 4,
    auraBonus: 0.08, tribulationReduce: 0.10, baseDetectDelta: 15,
    rooms: Object.freeze([
      { key: 'gate', name: '洞府玄關', desc: '石門內側靈紋流轉，左右矗立青銅陣柱，乃整座洞府迎敵阻煞之第一道門戶。', exits: { north: 'hall', east: 'vault', west: 'yard' } },
      { key: 'hall', name: '聚靈閉關室', desc: '地底靈脈匯聚於殿心玉台，清氣如霧、靈壓醇厚，在此打坐閉關事半功倍。', exits: { south: 'gate' } },
      { key: 'vault', name: '藏寶石庫', desc: '以玄鐵禁紋封存的藏寶石庫，凡闖陣伏誅者之遺物皆由大陣自動收攝於此。', exits: { west: 'gate' } },
      { key: 'yard', name: '靈獸護院', desc: '青石鋪地、古陣暗藏，乃護府靈傀、道侶與妖獸護衛巡守駐紮之所。', exits: { east: 'gate' } },
    ]),
  }),
  2: Object.freeze({
    tier: 2, name: '洞天福地', minLevel: 600, cost: 18000, roomCount: 7,
    auraBonus: 0.14, tribulationReduce: 0.18, baseDetectDelta: 25,
    extraRooms: Object.freeze([
      { key: 'alchemy', name: '天火煉丹房', desc: '地火靈眼被七星陣盤鎖於爐底，丹香與鍛靈之氣交織不絕。', exits: { south: 'vault' }, linkFrom: { key: 'vault', dir: 'north' } },
      { key: 'chamber', name: '百草靈藥圃', desc: '靈泉環繞的藥圃中百草吐納靈氣，亦是洞主與道侶靜修雙修之所。', exits: { south: 'hall' }, linkFrom: { key: 'hall', dir: 'north' } },
      { key: 'array_core', name: '護府陣樞', desc: '十二面陣旗懸空旋轉，統御整座洞府的護洞禁制與護府大陣中樞。', exits: { south: 'yard' }, linkFrom: { key: 'yard', dir: 'north' } },
    ]),
  }),
  3: Object.freeze({
    tier: 3, name: '仙脈洞天', minLevel: 2027, cost: 80000, roomCount: 10,
    auraBonus: 0.22, tribulationReduce: 0.28, baseDetectDelta: 35,
    extraRooms: Object.freeze([
      { key: 'time_tower', name: '渡劫法台', desc: '摹刻時間法則紋路的玄玉法台，台上靈氣化液，渡劫破境之威壓大減。', exits: { south: 'chamber' }, linkFrom: { key: 'chamber', dir: 'north' } },
      { key: 'puppet_hall', name: '大衍傀儡庫', desc: '玉柱林立、煞氣森嚴，專供高階化身與傀儡戰陣演練與待命出擊。', exits: { south: 'array_core' }, linkFrom: { key: 'array_core', dir: 'north' } },
      { key: 'immortal_spring', name: '太虛靈泉', desc: '一汪仙元靈泉自石髓湧出，滋養神識與肉身，靈光直透九霄。', exits: { south: 'alchemy' }, linkFrom: { key: 'alchemy', dir: 'north' } },
    ]),
  }),
});
export const CAVE_ROOM_KEYS = Object.freeze(['gate', 'hall', 'vault', 'yard', 'alchemy', 'chamber', 'array_core', 'time_tower', 'puppet_hall', 'immortal_spring']);
// 洞府平面圖（面板用）：x 往東、y 往南，與各房出口方向一致。
const ROOM_POS = Object.freeze({
  gate: [1, 3], hall: [1, 2], vault: [2, 3], yard: [0, 3], alchemy: [2, 2], chamber: [1, 1], array_core: [0, 2], time_tower: [1, 0], puppet_hall: [0, 1], immortal_spring: [2, 1],
});
const SITE_SEARCH_LIMIT = 400; // 找最近靈地時最多看幾間房
const PLANE_TIER = Object.freeze({ renjie: 1, lingjie: 2, xianjie: 3 });

// 三界 49 座專屬洞府：37 座原著人物／妖獸洞府（category: 'canon'）＋ 12 座奇人／古修／異獸洞府（category: 'original'）。
// 全數綁定真實 protoId、常駐房（anchorRoom，本尊的家）與真實法寶／丹藥／秘笈；10% 機率坐鎮洞府、與常駐點嚴格互斥。
// 常駐房上下都被佔用時，以 entranceRoom 指定秘徑掛接的相鄰野外格（本尊的家不變）。
export const CANON_CAVES = Object.freeze([
  // ══════════ 人界 17 座（原著 13＋奇人異獸 4）══════════
  { id: 'renjie-yuancha', realm: '人界', category: 'canon', kind: 'human', ownerProto: 'w-renjie-kunwu/yuancha-fenhun', ownerName: '元剎聖祖分魂',
    anchorRoom: 'w-renjie-kunwu/kunwu-zhenmo-altar', entranceRoom: 'w-renjie-kunwu/kunwu-zhenmo-floor9', caveName: '昆吾鎮魔聖祖密窟', detectLevel: 900, wardPower: 980, arrayPower: 1040,
    guardName: '鎮魔塔古魔禁衛', guardLevel: 950,
    rewards: { treasure: 'renjie/sj-rj-t4-whip', pill: 'common/huashen-dan', manual: 'w-fanren-human/fansheng-zhenmo-manual', gold: 9500 } },
  { id: 'renjie-hulaoguai', realm: '人界', category: 'canon', kind: 'human', ownerProto: 'w-renjie-dajin/rj-dajin-tianmo-master', ownerName: '呼老怪',
    anchorRoom: 'w-renjie-dajin/tianmo-demon-domain', caveName: '天魔化神密窟', detectLevel: 850, wardPower: 920, arrayPower: 980,
    guardName: '天魔宗護窟魔傀', guardLevel: 900,
    rewards: { treasure: 'renjie/sj-rj-t4-whip', pill: 'common/huashen-dan', manual: 'w-fanren-human/fansheng-zhenmo-manual', gold: 8000 } },
  { id: 'renjie-fenglaoguai', realm: '人界', category: 'canon', kind: 'human', ownerProto: 'w-renjie-dajin/feng-laoguai', ownerName: '風老怪',
    anchorRoom: 'w-renjie-dajin/feng-laoguai-pavilion', caveName: '風老怪隱世秘洞', detectLevel: 840, wardPower: 910, arrayPower: 960,
    guardName: '大晉正道護洞劍傀', guardLevel: 890,
    rewards: { treasure: 'renjie/hanbing-jian', pill: 'common/huashen-dan', manual: 'w-fanren-human/qingyuan-jianjue-manual', gold: 7800 } },
  { id: 'renjie-bailaoguai', realm: '人界', category: 'canon', kind: 'human', ownerProto: 'w-renjie-dajin/rj-taiyi-mortal-master', ownerName: '白老怪',
    anchorRoom: 'w-renjie-dajin/dajin-zhenguo-tower', caveName: '太一鎮國地宮秘府', detectLevel: 830, wardPower: 900, arrayPower: 950,
    guardName: '太一門鎮塔金傀', guardLevel: 880,
    rewards: { treasure: 'renjie/sj-rj-t3-unarmed', pill: 'common/huashen-dan', manual: 'w-fanren-human/taiyi-chunyang-manual', gold: 7600 } },
  { id: 'renjie-hanli-sr', realm: '人界', category: 'canon', kind: 'human', ownerProto: 'w-renjie-beiji/rj-xiaoji-master', ownerName: '寒驪上人',
    anchorRoom: 'w-renjie-beiji/xiaoji-hanli-dais', caveName: '小極宮玄冰秘窟', detectLevel: 780, wardPower: 850, arrayPower: 900,
    guardName: '小極宮寒髓冰傀', guardLevel: 840,
    rewards: { treasure: 'renjie/hanbing-jian', pill: 'common/yuanying-dan', manual: 'w-fanren-human/hansui-xuanbing-manual', gold: 7000 } },
  { id: 'renjie-weiwuya', realm: '人界', category: 'canon', kind: 'human', ownerProto: 'w-renjie-modao/rj-huayi-master', ownerName: '魏無涯',
    anchorRoom: 'w-renjie-modao/huayi-weiwuya-cliff', caveName: '化意魔尊洞府', detectLevel: 760, wardPower: 830, arrayPower: 880,
    guardName: '化意門毒瘴傀儡', guardLevel: 820,
    rewards: { treasure: 'renjie/hanbing-jian', pill: 'common/yuanying-dan', manual: 'w-fanren-human/dayan-jue-manual', gold: 6500 } },
  { id: 'renjie-xuangu', realm: '人界', category: 'canon', kind: 'human', ownerProto: 'w-renjie-waixinghai/xuan-gu', ownerName: '玄骨上人',
    anchorRoom: 'w-renjie-waixinghai/jiyin-island', caveName: '玄骨古修陰火秘窟', detectLevel: 650, wardPower: 710, arrayPower: 760,
    guardName: '玄魂煉屍護衛', guardLevel: 700,
    rewards: { treasure: 'renjie/sj-rj-t2-blade', pill: 'common/yuanying-dan', manual: 'w-fanren-human/dayan-jue-manual', gold: 5600 } },
  { id: 'renjie-jiyin', realm: '人界', category: 'canon', kind: 'human', ownerProto: 'w-renjie-waixinghai/rj-jiyin-master', ownerName: '極陰祖師',
    anchorRoom: 'w-renjie-waixinghai/jiyin-prison-chamber', caveName: '極陰天都屍洞府', detectLevel: 640, wardPower: 700, arrayPower: 750,
    guardName: '極陰玄陰天都屍', guardLevel: 690,
    rewards: { treasure: 'renjie/sj-rj-t4-whip', pill: 'common/yuanying-dan', manual: 'w-fanren-human/fansheng-zhenmo-manual', gold: 5500 } },
  { id: 'renjie-wangtiangu', realm: '人界', category: 'canon', kind: 'human', ownerProto: 'w-renjie-modao/rj-guiling-master', ownerName: '王天古',
    anchorRoom: 'w-renjie-modao/guiling-abyss', caveName: '鬼靈門血煞洞府', detectLevel: 600, wardPower: 660, arrayPower: 710,
    guardName: '鬼靈門煉屍金衛', guardLevel: 650,
    rewards: { treasure: 'renjie/sj-rj-t2-blade', pill: 'common/jindan-pill', manual: 'w-fanren-human/bixie-shenlei-manual', gold: 5200 } },
  { id: 'renjie-chelaoyao', realm: '人界', category: 'canon', kind: 'beast', ownerProto: 'w-renjie-dajin/che-laoyao', ownerName: '車老妖',
    anchorRoom: 'w-renjie-dajin/wanyao-valley', caveName: '萬妖老祖秘窟', detectLevel: 840, wardPower: 900, arrayPower: 950,
    guardName: '萬妖谷護窟化形妖將', guardLevel: 880,
    rewards: { treasure: 'renjie/sj-rj-t3-unarmed', pill: 'common/huashen-dan', manual: 'w-fanren-human/bixie-shenlei-manual', gold: 7500 } },
  { id: 'renjie-bingfeng', realm: '人界', category: 'canon', kind: 'beast', ownerProto: 'w-renjie-beiji/woman-bingfeng', ownerName: '冰鳳',
    anchorRoom: 'w-renjie-beiji/xiaoji-frost-pool', caveName: '北極寒潭冰鳳仙窟', detectLevel: 790, wardPower: 860, arrayPower: 910,
    guardName: '寒潭玄冰妖衛', guardLevel: 850,
    rewards: { treasure: 'renjie/hanbing-jian', pill: 'common/huashen-dan', manual: 'w-fanren-human/hansui-xuanbing-manual', gold: 7200 } },
  { id: 'renjie-jinjiaowang', realm: '人界', category: 'canon', kind: 'beast', ownerProto: 'w-renjie-waixinghai/jinjiaowang', ownerName: '金蛟王',
    anchorRoom: 'w-renjie-waixinghai/jinjiao-cave', caveName: '金蛟海淵妖府', detectLevel: 750, wardPower: 820, arrayPower: 870,
    guardName: '外星海蛟鱗妖衛', guardLevel: 810,
    rewards: { treasure: 'renjie/sj-rj-t2-blade', pill: 'common/yuanying-dan', manual: 'w-fanren-human/qingyuan-jianjue-manual', gold: 6200 } },
  { id: 'renjie-huojiaowang', realm: '人界', category: 'canon', kind: 'beast', ownerProto: 'w-renjie-waixinghai/huojiaowang', ownerName: '火蛟王',
    anchorRoom: 'w-renjie-waixinghai/huojiao-volcano', caveName: '赤炎火山火蛟妖洞', detectLevel: 740, wardPower: 810, arrayPower: 860,
    guardName: '赤炎熔岩蛟衛', guardLevel: 800,
    rewards: { treasure: 'renjie/sj-rj-t3-unarmed', pill: 'common/yuanying-dan', manual: 'w-fanren-human/taiyi-chunyang-manual', gold: 6000 } },
  { id: 'renjie-orig-stormeye', realm: '人界', category: 'original', kind: 'beast', ownerProto: 'w-renjie-kunwu/stormeye-space-beast', ownerName: '暴風眼空間獸',
    anchorRoom: 'w-renjie-kunwu/space-node-storm-eye', caveName: '昆吾空間裂縫秘窟', detectLevel: 800, wardPower: 870, arrayPower: 920,
    guardName: '虛空風刃異獸', guardLevel: 850,
    rewards: { treasure: 'renjie/sj-rj-t4-whip', pill: 'common/huashen-dan', manual: 'w-fanren-human/dageng-jianzhen-manual', gold: 7400 } },
  { id: 'renjie-orig-yecha', realm: '人界', category: 'original', kind: 'human', ownerProto: 'w-renjie-kunwu/yinchi-yecha', ownerName: '銀翅夜叉',
    anchorRoom: 'w-renjie-kunwu/kunwu-silverwing-stone-forest', caveName: '昆吾煞骨夜叉石府', detectLevel: 760, wardPower: 825, arrayPower: 875,
    guardName: '銀煞煉屍衛', guardLevel: 815,
    rewards: { treasure: 'renjie/sj-rj-t2-blade', pill: 'common/yuanying-dan', manual: 'w-fanren-human/fansheng-zhenmo-manual', gold: 6600 } },
  { id: 'renjie-orig-crab', realm: '人界', category: 'original', kind: 'beast', ownerProto: 'w-renjie-wubianhai/tide-cave-crab-demon', ownerName: '潮穴巨蟹妖',
    anchorRoom: 'w-renjie-wubianhai/wubian-tide-cave', caveName: '無邊海潮淵妖窟', detectLevel: 690, wardPower: 750, arrayPower: 800,
    guardName: '深海玄甲蟹衛', guardLevel: 740,
    rewards: { treasure: 'renjie/sj-rj-t3-unarmed', pill: 'common/yuanying-dan', manual: 'w-fanren-human/hansui-xuanbing-manual', gold: 5800 } },
  { id: 'renjie-orig-bone', realm: '人界', category: 'original', kind: 'beast', ownerProto: 'w-renjie-wubianhai/yinming-bone-ossuary', ownerName: '陰冥骨原骨妖',
    anchorRoom: 'w-renjie-wubianhai/yinming-bone-waste', caveName: '陰冥白骨古修洞府', detectLevel: 750, wardPower: 815, arrayPower: 865,
    guardName: '陰冥白骨煞傀', guardLevel: 805,
    rewards: { treasure: 'renjie/sj-rj-t4-whip', pill: 'common/huashen-dan', manual: 'w-fanren-human/dayan-jue-manual', gold: 6400 } },
  // ══════════ 靈界 18 座（原著 14＋奇人異獸 4）══════════
  { id: 'lingjie-maliang', realm: '靈界', category: 'canon', kind: 'human', ownerProto: 'w-lingjie-mojie/maliang', ownerName: '馬良',
    anchorRoom: 'w-lingjie-mojie/fengyuan-blood-altar', caveName: '血祭魔王秘殿', detectLevel: 1750, wardPower: 1880, arrayPower: 1960,
    guardName: '真仙血傀衛', guardLevel: 1850,
    rewards: { treasure: 'w-lingjie-treasure/xueyu-xiuluo-dao', pill: 'w-lingjie-pill/lingyuan-dan', manual: 'w-lingjie-art/tianmo-shanti-jue-manual', gold: 25000 } },
  { id: 'lingjie-huqinglei', realm: '靈界', category: 'canon', kind: 'human', ownerProto: 'w-lingjie-mojie/huqinglei', ownerName: '呼慶雷',
    anchorRoom: 'w-lingjie-mojie/blood-light-sea', caveName: '血光魔海秘窟', detectLevel: 1730, wardPower: 1860, arrayPower: 1940,
    guardName: '血海魔煞禁衛', guardLevel: 1830,
    rewards: { treasure: 'w-lingjie-treasure/xueyu-xiuluo-dao', pill: 'w-lingjie-pill/lingyuan-dan', manual: 'w-lingjie-art/tianmo-shanti-jue-manual', gold: 24000 } },
  { id: 'lingjie-liuji', realm: '靈界', category: 'canon', kind: 'human', ownerProto: 'w-lingjie-mojie/liuji-shengzu', ownerName: '六極聖祖',
    anchorRoom: 'w-lingjie-mojie/six-extremes-altar', caveName: '六極聖魔洞府', detectLevel: 1720, wardPower: 1840, arrayPower: 1920,
    guardName: '六極魔焰守衛', guardLevel: 1820,
    rewards: { treasure: 'w-lingjie-treasure/potian-chui', pill: 'w-lingjie-pill/lingyuan-dan', manual: 'w-lingjie-art/qingming-zhanmo-jian-manual', gold: 23000 } },
  { id: 'lingjie-yuanyan', realm: '靈界', category: 'canon', kind: 'human', ownerProto: 'w-lingjie-mojie/yuanyan-shizu', ownerName: '元魘始祖',
    anchorRoom: 'w-lingjie-mojie/yuanyan-domain', caveName: '元魘魔域黑煞秘府', detectLevel: 1640, wardPower: 1760, arrayPower: 1840,
    guardName: '元魘魔靈衛', guardLevel: 1740,
    rewards: { treasure: 'w-lingjie-treasure/potian-chui', pill: 'w-lingjie-pill/lingyuan-dan', manual: 'w-lingjie-art/niepan-xiangmo-chu-manual', gold: 21500 } },
  { id: 'lingjie-tuntian', realm: '靈界', category: 'canon', kind: 'human', ownerProto: 'w-lingjie-fengyuan-clans/tuntian-shizu', ownerName: '吞天聖祖',
    anchorRoom: 'w-lingjie-lingzu/mumian-tree-core', caveName: '木棉樹心吞天古窟', detectLevel: 1660, wardPower: 1780, arrayPower: 1860,
    guardName: '木族靈藤古衛', guardLevel: 1760,
    rewards: { treasure: 'w-lingjie-gear/lj-gear-heti-whip', pill: 'w-lingjie-pill/lingyuan-dan', manual: 'w-lingjie-art/baohua-xuantian-xianteng-manual', gold: 22000 } },
  { id: 'lingjie-xueguang', realm: '靈界', category: 'canon', kind: 'human', ownerProto: 'w-lingjie-mojie/xueguang-fenshen', ownerName: '血光聖祖分神',
    anchorRoom: 'w-lingjie-mojie/yitian-caiguang-tower', caveName: '倚天彩光塔秘室', detectLevel: 1460, wardPower: 1580, arrayPower: 1650,
    guardName: '彩光魔影守衛', guardLevel: 1560,
    rewards: { treasure: 'w-lingjie-treasure/xueyu-xiuluo-dao', pill: 'w-lingjie-pill/lingyuan-dan', manual: 'w-lingjie-art/qingming-zhanmo-jian-manual', gold: 18500 } },
  { id: 'lingjie-huoxuzi', realm: '靈界', category: 'canon', kind: 'human', ownerProto: 'w-lingjie-mojie/huoxuzi', ownerName: '火須子',
    anchorRoom: 'w-lingjie-mojie/majie-frontline', caveName: '赤焰大乘戰地洞府', detectLevel: 1600, wardPower: 1710, arrayPower: 1790,
    guardName: '火須赤炎靈傀', guardLevel: 1700,
    rewards: { treasure: 'w-lingjie-treasure/potian-chui', pill: 'w-lingjie-pill/lingyuan-dan', manual: 'w-lingjie-art/qianzhu-kuilei-shu-manual', gold: 20500 } },
  { id: 'lingjie-mingchong', realm: '靈界', category: 'canon', kind: 'beast', ownerProto: 'w-lingjie-wilds/mingchong-zhimu', ownerName: '螟蟲之母',
    anchorRoom: 'w-lingjie-wilds/miasma-swamp-deep', caveName: '螟蟲萬毒母巢', detectLevel: 1740, wardPower: 1860, arrayPower: 1940,
    guardName: '噬靈毒螟蟲衛', guardLevel: 1840,
    rewards: { treasure: 'w-lingjie-gear/lj-gear-heti-whip', pill: 'w-lingjie-tianyuan/diyuan-yaodan', manual: 'w-lingjie-art/wanyao-shouwang-bian-manual', gold: 24000 } },
  { id: 'lingjie-shanyue', realm: '靈界', category: 'canon', kind: 'beast', ownerProto: 'w-lingjie-wilds/shanyue-juyuan', ownerName: '山嶽巨猿',
    anchorRoom: 'w-lingjie-wilds/bahuang-ape-ridge', caveName: '巨猿真靈石府', detectLevel: 1620, wardPower: 1740, arrayPower: 1810,
    guardName: '慶猿金剛石衛', guardLevel: 1720,
    rewards: { treasure: 'w-lingjie-gear/lj-gear-lianxu-unarmed', pill: 'w-lingjie-tianyuan/diyuan-yaodan', manual: 'w-lingjie-art/qianzhu-kuilei-shu-manual', gold: 20000 } },
  { id: 'lingjie-xiuluozhu', realm: '靈界', category: 'canon', kind: 'beast', ownerProto: 'w-lingjie-mojie/xiuluozhu-zuzhu', ownerName: '修羅蛛族主',
    anchorRoom: 'w-lingjie-xuetian/xiuluo-spider-nest', caveName: '修羅蛛聖絲妖府', detectLevel: 1580, wardPower: 1700, arrayPower: 1780,
    guardName: '修羅血蛛衛', guardLevel: 1680,
    rewards: { treasure: 'w-lingjie-gear/lj-gear-heti-whip', pill: 'w-lingjie-tianyuan/diyuan-yaodan', manual: 'w-lingjie-art/xuantian-xianteng-bian-manual', gold: 19500 } },
  { id: 'lingjie-leipeng', realm: '靈界', category: 'canon', kind: 'beast', ownerProto: 'w-lingjie-wilds/leipeng', ownerName: '雷鵬',
    anchorRoom: 'w-lingjie-wilds/leipeng-nest', caveName: '雷鵬神禽絕壁古巢', detectLevel: 1340, wardPower: 1450, arrayPower: 1520,
    guardName: '天鵬風雷羽衛', guardLevel: 1420,
    rewards: { treasure: 'w-lingjie-gear/lj-gear-lianxu-unarmed', pill: 'w-lingjie-tianyuan/diyuan-yaodan', manual: 'w-lingjie-art/wanyao-shouwang-bian-manual', gold: 16500 } },
  { id: 'lingjie-qinglong', realm: '靈界', category: 'canon', kind: 'beast', ownerProto: 'w-lingjie-tianyuan/minghe-qinglong', ownerName: '冥河青龍',
    anchorRoom: 'w-lingjie-minghe/minghe-shenru-cave', caveName: '冥河神乳青龍秘窟', detectLevel: 1120, wardPower: 1220, arrayPower: 1290,
    guardName: '冥河鱗甲龍衛', guardLevel: 1200,
    rewards: { treasure: 'w-lingjie-treasure/potian-chui', pill: 'w-lingjie-tianyuan/diyuan-yaodan', manual: 'w-lingjie-art/qingming-zhanmo-jian-manual', gold: 14000 } },
  { id: 'lingjie-heifeng', realm: '靈界', category: 'canon', kind: 'beast', ownerProto: 'w-lingjie-xuetian/heifeng-yaowang', ownerName: '黑鳳妖王',
    anchorRoom: 'w-lingjie-minghe/kuling-sword-valley', caveName: '苦靈斬靈黑鳳妖府', detectLevel: 1470, wardPower: 1580, arrayPower: 1660,
    guardName: '黑鳳玄羽妖衛', guardLevel: 1550,
    rewards: { treasure: 'w-lingjie-treasure/potian-chui', pill: 'w-lingjie-tianyuan/diyuan-yaodan', manual: 'w-lingjie-art/qingming-zhanmo-jian-manual', gold: 18500 } },
  { id: 'lingjie-heiyu', realm: '靈界', category: 'canon', kind: 'human', ownerProto: 'w-lingjie-mojie/heiyu-shangren', ownerName: '黑雨上人',
    anchorRoom: 'w-lingjie-xuetian/huangquan-earthfire', caveName: '黃泉地火黑雨魔府', detectLevel: 1520, wardPower: 1630, arrayPower: 1710,
    guardName: '黃泉魔雨禁衛', guardLevel: 1600,
    rewards: { treasure: 'w-lingjie-treasure/xueyu-xiuluo-dao', pill: 'w-lingjie-pill/lingyuan-dan', manual: 'w-lingjie-art/tianmo-shanti-jue-manual', gold: 19500 } },
  { id: 'lingjie-orig-demongold', realm: '靈界', category: 'original', kind: 'beast', ownerProto: 'w-lingjie-mojie/ancient-demon-commander', ownerName: '古魔統領',
    anchorRoom: 'w-lingjie-mojie/demon-gold-deep', caveName: '魔金山脈古魔軍械窟', detectLevel: 1600, wardPower: 1720, arrayPower: 1800,
    guardName: '魔金重甲傀衛', guardLevel: 1700,
    rewards: { treasure: 'w-lingjie-treasure/xueyu-xiuluo-dao', pill: 'w-lingjie-pill/lingyuan-dan', manual: 'w-lingjie-art/tianmo-shanti-jue-manual', gold: 20500 } },
  { id: 'lingjie-orig-shaqi', realm: '靈界', category: 'original', kind: 'beast', ownerProto: 'w-lingjie-mojie/sha-qi-wraith', ownerName: '洗煞池煞魂',
    anchorRoom: 'w-lingjie-mojie/sha-temper-outer', caveName: '洗煞古修淬煞陰窟', detectLevel: 1500, wardPower: 1610, arrayPower: 1690,
    guardName: '玄煞靈屍守衛', guardLevel: 1590,
    rewards: { treasure: 'w-lingjie-gear/lj-gear-heti-whip', pill: 'w-lingjie-pill/lingyuan-dan', manual: 'w-lingjie-art/niepan-xiangmo-chu-manual', gold: 18800 } },
  { id: 'lingjie-orig-abyss', realm: '靈界', category: 'original', kind: 'beast', ownerProto: 'w-lingjie-diyuan/minghe-abyss-beast', ownerName: '冥河深淵陰獸',
    anchorRoom: 'w-lingjie-diyuan/diyuan-minghe-abyss', caveName: '地淵七層冥獸古穴', detectLevel: 1480, wardPower: 1590, arrayPower: 1660,
    guardName: '地淵冥煞異獸', guardLevel: 1560,
    rewards: { treasure: 'w-lingjie-gear/lj-gear-lianxu-unarmed', pill: 'w-lingjie-tianyuan/diyuan-yaodan', manual: 'w-lingjie-art/wanyao-shouwang-bian-manual', gold: 18200 } },
  { id: 'lingjie-orig-stoneking', realm: '靈界', category: 'original', kind: 'human', ownerProto: 'w-lingjie-tianyuan/liuzu-yaowang', ownerName: '陰靈石王',
    anchorRoom: 'w-lingjie-diyuan/diyuan-yinling-hall', caveName: '地淵四層陰靈石府', detectLevel: 1420, wardPower: 1530, arrayPower: 1600,
    guardName: '陰靈石傀戰將', guardLevel: 1500,
    rewards: { treasure: 'w-lingjie-treasure/potian-chui', pill: 'w-lingjie-tianyuan/diyuan-yaodan', manual: 'w-lingjie-art/qianzhu-kuilei-shu-manual', gold: 17500 } },
  // ══════════ 仙界 14 座（原著 10＋奇人異獸 4）══════════
  { id: 'xianjie-fengqingshui', realm: '仙界', category: 'canon', kind: 'human', ownerProto: 'w-xianjie-huijie/fengqingshui', ownerName: '馮清水',
    anchorRoom: 'w-xianjie-huijie/xiuluo-space-rift-altar', caveName: '修羅裂隙仙府', detectLevel: 3850, wardPower: 4100, arrayPower: 4300,
    guardName: '修羅血域仙傀', guardLevel: 4050,
    rewards: { treasure: 'xian/yingang-liekong-ren', pill: 'xian/wc-pill-susha-dan', manual: 'xian/huanchen-baodian-yugjian', gold: 68000 } },
  { id: 'xianjie-guohuang', realm: '仙界', category: 'canon', kind: 'human', ownerProto: 'w-xianjie-huijie/guohuang', ownerName: '骨皇',
    anchorRoom: 'w-xianjie-huijie/guhuang-bone-throne', caveName: '灰界白骨仙窟', detectLevel: 3800, wardPower: 4050, arrayPower: 4250,
    guardName: '白骨仙傀禁衛', guardLevel: 4000,
    rewards: { treasure: 'xian/sj-x4-sword', pill: 'xian/wc-pill-jinhun-dan', manual: 'xian/zhenyan-hualun-yugjian', gold: 65000 } },
  { id: 'xianjie-shikongjie', realm: '仙界', category: 'canon', kind: 'human', ownerProto: 'w-xianjie-moyu/shikongjie', ownerName: '魔君石空解',
    anchorRoom: 'w-xianjie-moyu/shikongjie-altar', caveName: '魔域三皇子秘殿', detectLevel: 3680, wardPower: 3920, arrayPower: 4120,
    guardName: '聖魔皇族禁衛', guardLevel: 3860,
    rewards: { treasure: 'xian/yingang-liekong-ren', pill: 'xian/wc-pill-susha-dan', manual: 'xian/duanshi-liuhuo-yugjian', gold: 60000 } },
  { id: 'xianjie-jinyuanzi', realm: '仙界', category: 'canon', kind: 'human', ownerProto: 'w-xianjie-manhuang/jinyuanzi', ownerName: '金元子',
    anchorRoom: 'w-xianjie-manhuang/jinyuan-revenge-stele', caveName: '蠻荒金元古仙洞府', detectLevel: 3450, wardPower: 3680, arrayPower: 3860,
    guardName: '金元仙陣石傀', guardLevel: 3620,
    rewards: { treasure: 'xian/sj-x4-sword', pill: 'xian/wc-pill-jinhun-dan', manual: 'xian/xiaobeidou-yugjian', gold: 54000 } },
  { id: 'xianjie-fuling', realm: '仙界', category: 'canon', kind: 'human', ownerProto: 'w-xianjie-beihan/fuling-laozu', ownerName: '伏凌老祖',
    anchorRoom: 'w-xianjie-beihan/fuling-sword-square', caveName: '伏凌宗玄煞劍窟', detectLevel: 2520, wardPower: 2700, arrayPower: 2850,
    guardName: '伏凌玄煞劍傀', guardLevel: 2660,
    rewards: { treasure: 'xian/sj-x2-staff', pill: 'xian/xianyuan-shi-sui', manual: 'xian/dongyi-kurong-yugjian', gold: 38000 } },
  { id: 'xianjie-huyan', realm: '仙界', category: 'canon', kind: 'human', ownerProto: 'w-xianjie-beihan/huyan', ownerName: '呼言道人',
    anchorRoom: 'w-xianjie-beihan/huyan-cave', caveName: '燭龍道呼言仙洞', detectLevel: 2320, wardPower: 2480, arrayPower: 2620,
    guardName: '燭龍道丹房仙傀', guardLevel: 2450,
    rewards: { treasure: 'xian/sj-x1-spells', pill: 'xian/wc-pill-jinhun-dan', manual: 'xian/xiaobeidou-yugjian', gold: 34000 } },
  { id: 'xianjie-gangfeng', realm: '仙界', category: 'canon', kind: 'beast', ownerProto: 'w-xianjie-tianting/gangfeng-beast', ownerName: '九天罡風獸',
    anchorRoom: 'w-xianjie-tianting/nine-heaven-gangfeng-gate', caveName: '罡風太古獸窟', detectLevel: 3650, wardPower: 3880, arrayPower: 4080,
    guardName: '太古罡風獸衛', guardLevel: 3820,
    rewards: { treasure: 'xian/sj-x2-staff', pill: 'xian/xianyuan-shi-sui', manual: 'xian/xiaobeidou-yugjian', gold: 58000 } },
  { id: 'xianjie-qinghudaluo', realm: '仙界', category: 'canon', kind: 'beast', ownerProto: 'w-xianjie-minghan/qinghu-daluo', ownerName: '青狐族大羅',
    anchorRoom: 'w-xianjie-minghan/minghan-abyss-bottom', caveName: '冥寒深淵青狐仙窟', detectLevel: 3280, wardPower: 3500, arrayPower: 3680,
    guardName: '青狐幻月仙衛', guardLevel: 3440,
    rewards: { treasure: 'xian/yingang-liekong-ren', pill: 'xian/wc-pill-susha-dan', manual: 'xian/huanchen-baodian-yugjian', gold: 50000 } },
  { id: 'xianjie-xuansha', realm: '仙界', category: 'canon', kind: 'beast', ownerProto: 'w-xianjie-jilin/v126-xuansha-crystal-vein', ownerName: '晶煞巨獸',
    anchorRoom: 'w-xianjie-jilin/xuansha-crystal-vein', caveName: '玄煞晶窟獸殿', detectLevel: 2800, wardPower: 2980, arrayPower: 3120,
    guardName: '玄煞晶脈煞衛', guardLevel: 2950,
    rewards: { treasure: 'xian/sj-x1-spells', pill: 'xian/xianyuan-shi-sui', manual: 'xian/dongyi-kurong-yugjian', gold: 42000 } },
  { id: 'xianjie-tortoise', realm: '仙界', category: 'canon', kind: 'beast', ownerProto: 'w-xianjie-linghuan/qinghu-spring-tortoise', ownerName: '青狐靈泉龜',
    anchorRoom: 'w-xianjie-linghuan/qinghu-spring-cave', caveName: '靈寰青狐泉底玄洞', detectLevel: 1900, wardPower: 2040, arrayPower: 2150,
    guardName: '靈泉玄甲龜衛', guardLevel: 2000,
    rewards: { treasure: 'xian/sj-x1-spells', pill: 'xian/xianyuan-shi-sui', manual: 'xian/dongyi-kurong-yugjian', gold: 28000 } },
  { id: 'xianjie-orig-jiexiu', realm: '仙界', category: 'original', kind: 'human', ownerProto: 'w-xianjie-tianting/wc-jiexiu-t6', ownerName: '道祖截胡劫修',
    anchorRoom: 'w-xianjie-tianting/xianyu-no-law-corridor', caveName: '仙獄亡命劫修秘穴', detectLevel: 3980, wardPower: 4220, arrayPower: 4450,
    guardName: '仙獄禁法血衛', guardLevel: 4180,
    rewards: { treasure: 'xian/sj-x4-sword', pill: 'xian/wc-pill-jinhun-dan', manual: 'xian/zhenyan-hualun-yugjian', gold: 72000 } },
  { id: 'xianjie-orig-timesource', realm: '仙界', category: 'original', kind: 'human', ownerProto: 'w-xianjie-tianting/time-source-spirit', ownerName: '時間本源海時靈',
    anchorRoom: 'w-xianjie-tianting/time-source-sea', caveName: '歲月殘修時光秘府', detectLevel: 3700, wardPower: 3940, arrayPower: 4140,
    guardName: '歲月流沙古傀', guardLevel: 3880,
    rewards: { treasure: 'xian/yingang-liekong-ren', pill: 'xian/wc-pill-susha-dan', manual: 'xian/duanshi-liuhuo-yugjian', gold: 62000 } },
  { id: 'xianjie-orig-gourd', realm: '仙界', category: 'original', kind: 'human', ownerProto: 'w-xianjie-zhongtu/v126-xuantian-gourd-vault', ownerName: '玄天葫蘆秘庫古傀',
    anchorRoom: 'w-xianjie-zhongtu/xuantian-gourd-vault', caveName: '中土玄天古修藏寶窟', detectLevel: 3020, wardPower: 3220, arrayPower: 3380,
    guardName: '玄天器靈禁衛', guardLevel: 3180,
    rewards: { treasure: 'xian/sj-x2-staff', pill: 'xian/xianyuan-shi-sui', manual: 'xian/huanchen-baodian-yugjian', gold: 46000 } },
  { id: 'xianjie-orig-lunhui', realm: '仙界', category: 'original', kind: 'human', ownerProto: 'w-xianjie-lunhui/lunhui-law-elder', ownerName: '輪迴法則碑林老者',
    anchorRoom: 'w-xianjie-lunhui/lunhui-law-steles', caveName: '輪迴散仙法則隱窟', detectLevel: 3260, wardPower: 3480, arrayPower: 3650,
    guardName: '輪迴石碑守靈', guardLevel: 3420,
    rewards: { treasure: 'xian/sj-x4-sword', pill: 'xian/wc-pill-jinhun-dan', manual: 'xian/zhenyan-hualun-yugjian', gold: 52000 } },
]);

// 舊圖形版 16×16 格網洞府的設施造價：舊存檔遷移時退回一半與儲備靈石。
const LEGACY_FACILITY_COST = Object.freeze({ path: 80, array: 500, garden: 300, alchemy: 800, puppet: 900, ward: 600 });

const OPPOSITE_VERT = Object.freeze({ up: 'down', down: 'up' });
const RAIDER_NAMES = Object.freeze(['貪財散修・黑風子', '魔道劫修・血手老道', '流竄奪寶修・陰煞散人']);

const PLANE_NAME = Object.freeze({ renjie: '人界', lingjie: '靈界', xianjie: '仙界' });

function levelOf(world, p) {
  const raw = world?.d?.leveling?.levelOf?.(p) ?? p?.level;
  const n = Number(raw);
  return Number.isFinite(n) ? Math.max(1, Math.round(n)) : 1;
}

function planeOfZone(zone) {
  const z = String(zone || '');
  if (z.startsWith('w-xianjie')) return 'xianjie';
  if (z.startsWith('w-lingjie')) return 'lingjie';
  if (z.startsWith('w-renjie') || z.startsWith('w-fanren')) return 'renjie';
  return null;
}

export function realmOfRoom(room) {
  const id = String(room?.anchorZone || room?.zone || room?.id || '');
  if (id.startsWith('w-xianjie')) return '仙界';
  if (id.startsWith('w-lingjie')) return '靈界';
  return '人界';
}

// 判斷 NPC 原型或活體是否屬於「非人物 NPC」（妖獸、機關、傀儡、靈脈點／功能物件）
export function isNonCharacterNpc(npcOrProto) {
  if (!npcOrProto) return true;
  const p = npcOrProto.proto || npcOrProto;
  const flags = p.flags instanceof Set ? [...p.flags] : (p.flags || []);
  if (['animal', 'machine', 'beast', 'non_human', 'functional_object'].some((f) => flags.includes(f))) return true;
  if (p.gender === 'none') return true;
  if (p.beast || p.isBeast || p.nonHuman || p.functionalObject || p.monster) return true;
  if (p.master || p.shop || p.isPartner || p.sim) return false;
  return /妖獸|靈獸|石碑|靈脈|陣盤|機關|傀儡|祭壇|古樹|石像|巨猿|毒蟲|妖蟒|火蛟|金蛟|罡風獸|煞獸|野狼|山虎|青狐|妖禽|骨妖/.test(String(p.name || ''));
}

export default {
  init(world) {
    this.world = world;
    world.caveRooms ||= new Map();
    this.playerCaves = new Map();
    this.canonStates = new Map();
    this.ruinStates = new Map();
    this._canonInstalled = false;
    this._ruinsInstalled = false;
    // 遺跡選址用獨立亂數：開機時不消耗世界亂數，結果可重現。
    this.ruinRng = makeRng(20261225);
    this._minTicks = 0;
  },

  // ---------- 資料 ----------
  freshData() {
    return { list: [], activeId: null, seq: 0 };
  },

  // 洞府護衛等級：傀儡／預設靈傀九成、道侶與人界靈寵護法八成
  guardLevelFor(p, kind) {
    const lv = levelOf(this.world, p);
    return (kind === 'partner' || kind === 'pet')
      ? Math.max(1, Math.floor(lv * 0.8))
      : Math.max(1, Math.floor(lv * 0.9));
  },

  petGuardCount(c) {
    return (c?.guards || []).filter((g) => g.kind === 'pet').length;
  },

  ensureData(p) {
    if (!p) return null;
    let c = p.cave;
    // 舊圖形版 16×16 格網洞府（有 grid 沒有 established）：設施退回一半造價並併入儲備，改為尚未開闢的新式洞府。
    if (c && typeof c === 'object' && !('established' in c) && !Array.isArray(c.list) && Array.isArray(c.grid)) {
      let refund = Math.max(0, Math.round(Number(c.reserve) || 0));
      for (const row of c.grid) for (const cell of row || []) if (LEGACY_FACILITY_COST[cell]) refund += Math.round(LEGACY_FACILITY_COST[cell] * 0.5);
      p.gold = (Number(p.gold) || 0) + refund;
      p.cave = c = { ...this.freshData(), legacyRefund: refund };
      p.tell?.(`{HIY}【洞府改制】舊版格網洞府已改為「定點野外大洞府」：原有設施折價與洞府儲備共 ${refund} 靈石已退回你身上。於野外輸入 cave open 即可重新開闢。{NOR}\n`);
    }
    if (!c || typeof c !== 'object' || Array.isArray(c)) {
      p.cave = c = this.freshData();
    } else if (!Array.isArray(c.list)) {
      const legacy = c;
      const list = [];
      if (legacy.established && legacy.anchorRoomId) {
        const anchor = this.world?.room?.(legacy.anchorRoomId);
        const zoneName = this.world?.zones?.get?.(anchor?.zone)?.name || '未知區域';
        list.push({
          id: 'c1',
          realm: realmOfRoom(anchor || { id: legacy.anchorRoomId }),
          name: legacy.name || `${p.name}靈脈洞府`,
          zoneName,
          anchorRoomId: legacy.anchorRoomId,
          attachDir: legacy.attachDir || null,
          tier: legacy.tier || 1,
          wardLevel: legacy.wardLevel || 1,
          arrayLevel: legacy.arrayLevel || 1,
          detectLevel: legacy.detectLevel || CAVE_OPEN_LEVEL,
          whitelist: Array.isArray(legacy.whitelist) ? legacy.whitelist : [],
          guards: Array.isArray(legacy.guards) ? legacy.guards : [],
          storehouse: legacy.storehouse && typeof legacy.storehouse === 'object'
            ? { items: Array.isArray(legacy.storehouse.items) ? legacy.storehouse.items : [], gold: Math.max(0, Number(legacy.storehouse.gold) || 0) }
            : { items: [], gold: 0 },
          stats: legacy.stats && typeof legacy.stats === 'object'
            ? { raidsRepelled: Number(legacy.stats.raidsRepelled) || 0, intrudersSlain: Number(legacy.stats.intrudersSlain) || 0 }
            : { raidsRepelled: 0, intrudersSlain: 0 },
        });
      }
      p.cave = c = {
        list,
        activeId: list[0]?.id || null,
        seq: list.length,
        ...(legacy.legacyRefund ? { legacyRefund: legacy.legacyRefund } : {}),
      };
    }
    if (!Array.isArray(c.list)) c.list = [];
    if (!Number.isInteger(c.seq) || c.seq < c.list.length) c.seq = c.list.length;
    for (let i = 0; i < c.list.length; i++) {
      const rec = c.list[i];
      if (!rec.id) rec.id = `c${i + 1}`;
      if (!rec.realm) rec.realm = realmOfRoom(this.world?.room?.(rec.anchorRoomId) || { id: rec.anchorRoomId });
      if (!rec.zoneName) {
        const anchor = rec.anchorRoomId ? this.world?.room?.(rec.anchorRoomId) : null;
        rec.zoneName = this.world?.zones?.get?.(anchor?.zone)?.name || '未知區域';
      }
      rec.tier = Number(rec.tier) || 1;
      rec.wardLevel = Number(rec.wardLevel) || 1;
      rec.arrayLevel = Number(rec.arrayLevel) || 1;
      rec.detectLevel = Number(rec.detectLevel) || CAVE_OPEN_LEVEL;
      if (!Array.isArray(rec.whitelist)) rec.whitelist = [];
      if (!Array.isArray(rec.guards)) rec.guards = [];
      if (!rec.storehouse || typeof rec.storehouse !== 'object') rec.storehouse = { items: [], gold: 0 };
      if (!Array.isArray(rec.storehouse.items)) rec.storehouse.items = [];
      rec.storehouse.gold = Math.max(0, Number(rec.storehouse.gold) || 0);
      if (!rec.stats || typeof rec.stats !== 'object') rec.stats = { raidsRepelled: 0, intrudersSlain: 0 };
    }
    if (!c.activeId || !c.list.some((x) => x.id === c.activeId)) c.activeId = c.list[0]?.id || null;
    return c;
  },

  findCaveMatch(p, selector) {
    const data = this.ensureData(p);
    if (!data?.list?.length) return null;
    const s = String(selector ?? '').trim();
    if (!s) return null;
    const idx = Number(s);
    if (Number.isInteger(idx) && idx >= 1 && idx <= data.list.length) return data.list[idx - 1];
    // 完全相符優先：否則「青洞」會被排在前面的「青洞二號」攔走。
    return data.list.find((c) => c.id === s) || data.list.find((c) => c.name === s) || data.list.find((c) => c.name.includes(s)) || null;
  },

  // 未指定時一律回傳「目前選中」的洞府：走進自家洞府會自動選中那一座，之後仍可用 cave select 切到別座管理。
  resolveCave(p, selector = null) {
    const data = this.ensureData(p);
    if (!data?.list?.length) return null;
    if (selector !== null && selector !== undefined && String(selector).trim() !== '') {
      return this.findCaveMatch(p, selector);
    }
    return data.list.find((c) => c.id === data.activeId) || data.list[0] || null;
  },

  renameCave(p, selector, newName) {
    const c = this.resolveCave(p, selector);
    if (!c) return { ok: false, msg: '找不到指定的洞府。' };
    const clean = String(newName || '').trim().slice(0, 18);
    if (!clean) return { ok: false, msg: '用法：cave rename <洞府編號|舊名> <新名稱>' };
    const oldName = c.name;
    c.name = clean;
    this.buildPlayerCaveRooms(p, c);
    this.world.d.ui?.push?.(p, 'cave');
    return { ok: true, msg: `{HIC}已將洞府「${oldName}」更名為「${clean}」（所在：${c.realm}・${c.zoneName}）。{NOR}` };
  },

  selectCave(p, selector) {
    const data = this.ensureData(p);
    const c = this.resolveCave(p, selector);
    if (!c) return { ok: false, msg: '找不到指定的洞府。' };
    data.activeId = c.id;
    this.world.d.ui?.push?.(p, 'cave');
    return { ok: true, msg: `已切換目前管理的洞府為：【${c.name}】（${c.realm}・${c.zoneName}）。` };
  },

  tierInfo(c) {
    return CAVE_TIERS[c?.tier] || CAVE_TIERS[1];
  },

  // ---------- 選址 ----------
  canEstablishHere(p, room, excludeCaveId = null) {
    const w = this.world;
    if (!room) return { ok: false, reason: '目前位置無效，無法開闢洞府。' };
    if (room.has?.('safe') || room.has?.('city')) return { ok: false, reason: '安全區與城鎮重地靈脈已定，只能在野外開闢洞府。' };
    if (room.has?.('shop') || room.has?.('sect')) return { ok: false, reason: '門派駐地與商家之地不宜開闢洞府，請另尋野外靈地。' };
    if ([CAVE_ZONE_ID, CANON_CAVE_ZONE_ID, RUIN_CAVE_ZONE_ID, 'w-pocket-space'].includes(room.zone) || room.caveOwner || room.canonCaveId || room.ruinCaveId || w.pocketRooms?.has?.(room.id)) {
      return { ok: false, reason: '不能在洞府或芥子空間內部重複開闢洞府。' };
    }
    if (!w.rooms.has(room.id)) return { ok: false, reason: '此地不是世界地圖上的定點野外，無法開闢洞府。' };
    if ([...this.playerCaves.values()].some((pc) => pc.anchorRoomId === room.id && !(pc.ownerId === p.id && pc.caveId === excludeCaveId))) {
      return { ok: false, reason: '此地靈脈已被開闢為洞府。' };
    }
    const checkList = [];
    for (const l of room.livings()) {
      if (l === p || l.isPlayer || l.sim || l.owner || l.isCompanion || l.caveGuardOwner) continue; // 路過的散修不算常駐
      checkList.push(l);
    }
    for (const s of room.spawns || []) {
      if (s.kind && s.kind !== 'npc') continue;
      const pr = w.protos.get(s.id);
      if (pr && pr.kind === 'npc') checkList.push(pr);
    }
    for (const npc of checkList) {
      if (!isNonCharacterNpc(npc)) return { ok: false, reason: `此地為人物角色「${npc.name}」的常駐之地，只能在非人物駐地的野外開設洞府。` };
    }
    const freeDirs = ['up', 'down'].filter((d) => !room.exits?.[d] && !room.caveExits?.[d]);
    if (!freeDirs.length) return { ok: false, reason: '此地「上」「下」兩向皆已被其他通道佔用，請另尋野外靈地。' };
    return { ok: true, freeDirs };
  },

  calcDefense(p, cave = null) {
    const c = cave || this.resolveCave(p);
    if (!c) return { detectLevel: CAVE_OPEN_LEVEL, wardPower: 0, arrayPower: 0 };
    const info = this.tierInfo(c);
    const ownerLv = levelOf(this.world, p);
    const petCnt = this.petGuardCount(c);
    // 每多一重禁制，隱匿門檻固定再提高 15 級（不會被階級下限吃掉）；每駐守 1 隻人界靈寵護法另增禁制 +20／大陣 +25。
    const detectLevel = Math.max(info.minLevel, Math.round(ownerLv * 0.75 + info.baseDetectDelta)) + (c.wardLevel - 1) * 15;
    const wardPower = Math.round(ownerLv * 0.85 + c.wardLevel * 35 + c.tier * 40) + petCnt * 20;
    const arrayPower = Math.round(ownerLv * 0.95 + c.arrayLevel * 45 + c.tier * 60) + petCnt * 25;
    c.detectLevel = detectLevel;
    return { detectLevel, wardPower, arrayPower };
  },

  roomDefs(tier) {
    const defs = CAVE_TIERS[1].rooms.map((r) => ({ ...r, exits: { ...r.exits } }));
    for (const t of [2, 3]) {
      if (tier < t) break;
      for (const er of CAVE_TIERS[t].extraRooms) {
        defs.push({ ...er, exits: { ...er.exits } });
        const parent = defs.find((x) => x.key === er.linkFrom.key);
        if (parent) parent.exits[er.linkFrom.dir] = er.key;
      }
    }
    return defs;
  },

  roomId(ownerId, key, caveId = 'c1') {
    const cid = caveId || 'c1';
    return cid === 'c1' ? `${CAVE_ZONE_ID}/p-${ownerId}-${key}` : `${CAVE_ZONE_ID}/p-${ownerId}-${cid}-${key}`;
  },

  // 依洞府資料（重新）建立房間並掛接到野外格；冪等，可在登入、升階、遷洞、改名時反覆呼叫。
  buildPlayerCaveRooms(p, targetCave = null) {
    const w = this.world;
    const data = this.ensureData(p);
    const caves = targetCave ? [targetCave] : data.list;
    let firstGateId = null;
    for (const c of caves) {
      if (!c?.anchorRoomId || !c?.attachDir) continue;
      const anchor = w.room(c.anchorRoomId);
      if (!anchor) continue;
      if (!c.realm) c.realm = realmOfRoom(anchor);
      if (!c.zoneName || c.zoneName === '未知區域') c.zoneName = w.zones?.get?.(anchor.zone)?.name || '未知區域';
      const defStats = this.calcDefense(p, c);
      const backDir = OPPOSITE_VERT[c.attachDir];
      const caveName = c.name || `${p.name}之洞府`;
      const roomIds = [];
      for (const d of this.roomDefs(c.tier)) {
        const rid = this.roomId(p.id, d.key, c.id);
        roomIds.push(rid);
        const exits = Object.fromEntries(Object.entries(d.exits).map(([dir, key]) => [dir, this.roomId(p.id, key, c.id)]));
        if (d.key === 'gate') exits[backDir] = anchor.id;
        let room = w.caveRooms.get(rid);
        if (!room) {
          room = new Room(w, { id: rid, zone: CAVE_ZONE_ID, name: `${caveName}・${d.name}`, flags: ['indoor', 'spirit_rich', 'cave_abode'], exits, spawns: [], desc: d.desc });
          w.caveRooms.set(rid, room);
        } else {
          room.name = `${caveName}・${d.name}`;
          room.exits = exits;
        }
        room.aura = 'spirit_rich';
        room.anchorZone = anchor.zone;
        room.caveOwner = p.id;
        room.caveId = c.id;
        room.caveKey = d.key;
        room.caveTier = c.tier;
        room.caveEntrance = d.key === 'gate';
        room.detectLevel = defStats.detectLevel;
        room.wardPower = defStats.wardPower;
        room.arrayPower = defStats.arrayPower;
      }
      const gateId = this.roomId(p.id, 'gate', c.id);
      anchor.caveExits = { ...(anchor.caveExits || {}), [c.attachDir]: gateId };
      this.playerCaves.set(`${p.id}:${c.id}`, {
        ownerId: p.id, caveId: c.id, realm: c.realm, zoneName: c.zoneName,
        anchorRoomId: anchor.id, attachDir: c.attachDir, roomIds, gateId,
      });
      this.syncPlayerGuards(p, c);
      if (!firstGateId || c.id === data.activeId) firstGateId = gateId;
    }
    return firstGateId;
  },

  detachPlayerCave(p, targetCave = null) {
    const w = this.world;
    const data = this.ensureData(p);
    const caves = targetCave ? [targetCave] : data.list;
    for (const c of caves) {
      if (c?.anchorRoomId && c?.attachDir) {
        const oldAnchor = w.room(c.anchorRoomId);
        const gateId = this.roomId(p.id, 'gate', c.id);
        if (oldAnchor?.caveExits?.[c.attachDir] === gateId) delete oldAnchor.caveExits[c.attachDir];
      }
      if (c?.id) this.playerCaves.delete(`${p.id}:${c.id}`);
    }
  },

  // 角色重置：拆除洞府（秘徑、房間、護衛），洞內的人送回原野外格。
  dismantle(p) {
    const w = this.world;
    const data = this.ensureData(p);
    if (!data?.list?.length) return false;
    for (const c of data.list) {
      const anchor = c.anchorRoomId ? w.room(c.anchorRoomId) : null;
      this.detachPlayerCave(p, c);
      for (const key of CAVE_ROOM_KEYS) {
        const rid = this.roomId(p.id, key, c.id);
        const room = w.caveRooms.get(rid);
        if (!room) continue;
        for (const l of [...room.livings()]) if (!l.caveGuardOwner && anchor) l.moveTo(anchor);
        w.caveRooms.delete(rid);
      }
    }
    for (const l of [...w.livings]) if (l.caveGuardOwner === p.id) w.removeLiving(l);
    p.cave = this.freshData();
    return true;
  },

  // 登入時重建洞府（存檔只記資料，房間是動態掛接的）。
  onLogin(p) {
    const data = this.ensureData(p);
    // respawnAt 以本次開機的脈動計；重開遊戲後脈動歸零，超出一輪的舊值要收回，護衛才不會久久不歸。
    const latest = this.world.pulses + GUARD_RESPAWN_MIN * 240;
    for (const c of data.list) {
      for (const g of c.guards) if (g.respawnAt > latest) g.respawnAt = latest;
    }
    this.dropDoubledGuards(p);
    if (data.list.length) this.buildPlayerCaveRooms(p);
  },

  // ---------- 開闢／升階／遷洞 ----------
  establish(p, customName = '') {
    const w = this.world;
    const data = this.ensureData(p);
    const lv = levelOf(w, p);
    if (lv < CAVE_OPEN_LEVEL) return { ok: false, msg: `開闢野外定點洞府需達築基初期（L${CAVE_OPEN_LEVEL}）；你目前 L${lv}。` };
    const room = p.room();
    const realm = realmOfRoom(room);
    const realmCount = data.list.filter((x) => x.realm === realm).length;
    if (realmCount >= MAX_CAVES_PER_REALM) {
      return { ok: false, msg: `你在【${realm}】已開闢 ${MAX_CAVES_PER_REALM} 座洞府（上限已滿）；請改往其他界域開闢，或先用 cave relocate 遷洞。` };
    }
    const site = this.canEstablishHere(p, room);
    if (!site.ok) return { ok: false, msg: site.reason };
    const { tier, cost } = this.openPlan(p, room);
    if ((p.gold || 0) < cost) return { ok: false, msg: `於此開闢${CAVE_TIERS[tier].name}需消耗 ${cost} 靈石（目前持有 ${p.gold || 0}）。` };
    p.gold -= cost;
    const dir = w.rng.pick(site.freeDirs);
    const cid = `c${++data.seq}`;
    const zoneName = w.zones?.get?.(room.zone)?.name || '未知區域';
    const defaultName = `${p.name}${realm}${CAVE_TIERS[tier].name}${realmCount ? `#${realmCount + 1}` : ''}`;
    const rec = {
      id: cid,
      realm,
      name: (String(customName || '').trim() || defaultName).slice(0, 18),
      zoneName,
      anchorRoomId: room.id,
      attachDir: dir,
      tier,
      wardLevel: 1,
      arrayLevel: 1,
      detectLevel: CAVE_OPEN_LEVEL,
      whitelist: [],
      guards: [{
        kind: 'default', id: `default-guard-${p.id}-${cid}`, name: '護府青銅靈傀',
        title: '洞府守衛', roomKey: 'gate', level: this.guardLevelFor(p, 'default'),
      }],
      storehouse: { items: [], gold: 0 },
      stats: { raidsRepelled: 0, intrudersSlain: 0 },
    };
    data.list.push(rec);
    data.activeId = cid;
    const gateId = this.buildPlayerCaveRooms(p, rec);
    w.d.login?.sendRoom?.(p);
    w.d.ui?.push?.(p, 'cave');
    const info = CAVE_TIERS[tier];
    return {
      ok: true, dir, gateId, caveId: cid,
      msg: `{HIG}靈光破石！你在【${realm}・${zoneName}・${room.name}】開闢了第 ${realmCount + 1}/${MAX_CAVES_PER_REALM} 座洞府「${rec.name}」（${info.name}・${info.roomCount} 房，花費 ${cost} 靈石）！{NOR}\n`
        + `洞府入口隱匿於此地【${DIR_NAMES[dir] || dir}（${dir}）】方向（修為低於 L${rec.detectLevel} 的外人完全看不見此出口）。\n`
        + `已佈下護洞禁制、護府大陣與 1 尊護府青銅靈傀（L${rec.guards[0].level}）；輸入 ${dir} 進入洞府，cave rename 可更名，cave 查看全貌。`,
    };
  },

  relocate(p, selector = null) {
    const w = this.world;
    const c = this.resolveCave(p, selector);
    if (!c) return { ok: false, msg: '你尚未開闢洞府，請先用 cave open 開闢。' };
    if (p.room()?.caveOwner === p.id) return { ok: false, msg: '請先走到要遷往的野外格，再輸入 cave relocate。' };
    const room = p.room();
    if (room.id === c.anchorRoomId) return { ok: false, msg: '洞府本就開在此地。' };
    const targetRealm = realmOfRoom(room);
    if (targetRealm !== c.realm) {
      const data = this.ensureData(p);
      if (data.list.filter((x) => x.realm === targetRealm && x.id !== c.id).length >= MAX_CAVES_PER_REALM) {
        return { ok: false, msg: `你在【${targetRealm}】已有 ${MAX_CAVES_PER_REALM} 座洞府，無法再遷入該界。` };
      }
    }
    const site = this.canEstablishHere(p, room, c.id);
    if (!site.ok) return { ok: false, msg: site.reason };
    // 飛昇新位面後遷洞可順勢升至該位面的階級（補足升階費用）。
    const { tier, cost } = this.relocatePlan(p, room, c);
    if ((p.gold || 0) < cost) return { ok: false, msg: `遷徙洞府靈脈需消耗 ${cost} 靈石（目前持有 ${p.gold || 0}）。` };
    // 洞內的人先送回原野外格，避免被困在拆除的房間裡。
    const oldAnchor = w.room(c.anchorRoomId);
    p.gold -= cost;
    this.detachPlayerCave(p, c);
    for (const rid of this.roomDefs(c.tier).map((d) => this.roomId(p.id, d.key, c.id))) {
      const r = w.caveRooms.get(rid);
      for (const l of [...(r?.livings() || [])]) if (!l.caveGuardOwner && oldAnchor) l.moveTo(oldAnchor);
    }
    const dir = w.rng.pick(site.freeDirs);
    const upgraded = tier > c.tier;
    const zoneName = w.zones?.get?.(room.zone)?.name || '未知區域';
    Object.assign(c, { anchorRoomId: room.id, attachDir: dir, tier, realm: targetRealm, zoneName });
    this.buildPlayerCaveRooms(p, c);
    w.d.login?.sendRoom?.(p);
    w.d.ui?.push?.(p, 'cave');
    return {
      ok: true, dir,
      msg: `{HIC}地脈移轉！你將「${c.name}」連同倉庫與護衛遷至【${targetRealm}・${zoneName}・${room.name}】的【${DIR_NAMES[dir] || dir}（${dir}）】方向，原處隱匿通道已徹底抹除（花費 ${cost} 靈石）。${upgraded ? `新靈脈品級更高，洞府晉升為【${CAVE_TIERS[tier].name}】！` : ''}{NOR}`,
    };
  },

  upgrade(p, selector = null) {
    const c = this.resolveCave(p, selector);
    if (!c) return { ok: false, msg: '你尚未開闢洞府。' };
    if (c.tier >= 3) return { ok: false, msg: `「${c.name}」已臻至三階【仙脈洞天】（10 房），無須再升。` };
    const next = CAVE_TIERS[c.tier + 1];
    const lv = levelOf(this.world, p);
    if (lv < next.minLevel) return { ok: false, msg: `擴建至【${next.name}】需修為達 L${next.minLevel} 以上（目前 L${lv}）。` };
    if ((p.gold || 0) < next.cost) return { ok: false, msg: `擴建至【${next.name}】需消耗 ${next.cost} 靈石（目前持有 ${p.gold || 0}）。` };
    p.gold -= next.cost;
    c.tier = next.tier;
    this.buildPlayerCaveRooms(p, c);
    this.world.d.ui?.push?.(p, 'cave');
    return { ok: true, msg: `{HIY}洞天拓界！「${c.name}」晉升為【${next.name}】（共 ${next.roomCount} 房，靈脈打坐 +${Math.round(next.auraBonus * 100)}%、洞府渡劫減傷 ${Math.round(next.tribulationReduce * 100)}%）。{NOR}` };
  },

  fortify(p, target, selector = null) {
    const c = this.resolveCave(p, selector);
    if (!c) return { ok: false, msg: '你尚未開闢洞府。' };
    const kind = ['array', '大陣'].includes(target) ? 'array' : ['ward', '禁制'].includes(target) ? 'ward' : null;
    if (!kind) return { ok: false, msg: '用法：cave fortify ward [洞府編號]（強化護洞禁制）或 cave fortify array [洞府編號]（強化護府大陣）。' };
    const cur = kind === 'ward' ? c.wardLevel : c.arrayLevel;
    if (cur >= 10) return { ok: false, msg: `${kind === 'ward' ? '護洞禁制' : '護府大陣'}已達最高 10 重。` };
    const cost = 1500 * cur;
    if ((p.gold || 0) < cost) return { ok: false, msg: `強化至第 ${cur + 1} 重需消耗 ${cost} 靈石（目前持有 ${p.gold || 0}）。` };
    p.gold -= cost;
    if (kind === 'ward') c.wardLevel++;
    else c.arrayLevel++;
    this.buildPlayerCaveRooms(p, c);
    this.world.d.ui?.push?.(p, 'cave');
    const def = this.calcDefense(p, c);
    return { ok: true, msg: `{HIC}【${c.name}】${kind === 'ward' ? '護洞禁制' : '護府大陣'}已強化至第 ${cur + 1} 重！（隱匿門檻 L${def.detectLevel}｜禁制 ${def.wardPower}｜大陣 ${def.arrayPower}）{NOR}` };
  },

  // arg1 可為房間代號（如 chamber）或洞府選擇器（如 2 / 名稱）；若 arg1 為洞府則 arg2 為房間代號。
  returnToCave(p, arg1 = 'gate', arg2 = null) {
    const w = this.world;
    const data = this.ensureData(p);
    if (!data.list.length) return { ok: false, msg: '你尚未開闢洞府。' };
    let c = this.resolveCave(p);
    let roomKey = arg1 || 'gate';
    const matchedCave = arg1 && arg1 !== 'gate' ? this.findCaveMatch(p, arg1) : null;
    if (matchedCave && (!this.findRoomDef(c, arg1) || arg2)) {
      c = matchedCave;
      roomKey = arg2 || 'gate';
    }
    const def = this.findRoomDef(c, roomKey);
    if (!def) return { ok: false, msg: `洞府內沒有「${roomKey}」這間房（【${c.name}】可用：${this.roomDefs(c.tier).map((d) => `${d.name}(${d.key})`).join('、')}）。` };
    if (p.isFighting?.()) return { ok: false, msg: '戰鬥中無法催動洞府玉簡歸洞。' };
    if (p.ghost) return { ok: false, msg: '魂魄之身無法催動洞府玉簡。' };
    const inside = this.currentCave(p)?.id === c.id; // 換到另一座洞府算玉簡遁行，不是在洞內走路
    if (!this.buildPlayerCaveRooms(p, c)) return { ok: false, msg: '洞府靈脈連線異常（原野外格已不存在），請到新的野外格 cave relocate。' };
    data.activeId = c.id;
    const room = w.room(this.roomId(p.id, def.key, c.id));
    if (p.room() === room) return { ok: false, msg: `你已經在${c.name}・${def.name}了。` };
    // teleport 會自行帶上隨行者、顯示房間並更新面板。
    if (inside) w.d.move.teleport(p, room, `${p.name}沿著靈紋小徑往${def.name}去了。\n`, `${p.name}走了過來。\n`);
    else w.d.move.teleport(p, room, `${p.name}捏碎洞府玉簡，化作一道遁光憑空消逝。\n`, `一道靈光落於${def.name}，${p.name}憑洞府玉簡歸返【${c.name}】。\n`);
    w.d.ui?.push?.(p, 'cave');
    w.d.ui?.push?.(p, 'partner');
    return { ok: true, msg: '' };
  },

  // 出洞：從洞內任何一間直接回到入口所在的野外格。
  leaveCave(p) {
    const w = this.world;
    if (!this.inOwnCave(p)) return { ok: false, msg: '你不在自己的洞府裡。' };
    if (p.isFighting?.()) return { ok: false, msg: '戰鬥中無法出洞。' };
    if (p.ghost) return { ok: false, msg: '魂魄之身無法催動陣門。' };
    const cur = p.room();
    const c = this.resolveCave(p, cur?.caveId);
    const anchor = w.room(c?.anchorRoomId);
    if (!anchor) return { ok: false, msg: '入口所在的野外格已不存在，請以 travel 前往他處。' };
    w.d.move.teleport(p, anchor, `${p.name}推開陣門，出洞去了。\n`, `石壁靈光一閃，${p.name}從隱匿洞口走了出來。\n`);
    w.d.ui?.push?.(p, 'cave');
    w.d.ui?.push?.(p, 'partner');
    return { ok: true, msg: '' };
  },

  // 房間代號或房名（可只打一部分）。
  findRoomDef(c, word) {
    const q = String(word || 'gate').trim();
    const defs = this.roomDefs(c.tier);
    return defs.find((d) => d.key === q || d.name === q) || (q.length >= 2 ? defs.find((d) => d.name.includes(q)) : null) || null;
  },

  // 開闢費用與階級：依所在位面，且不超過修為允許的階級。
  openPlan(p, room) {
    const lv = levelOf(this.world, p);
    const planeTier = PLANE_TIER[planeOfZone(room?.zone)] || 1;
    let tier = 1;
    while (tier < planeTier && lv >= CAVE_TIERS[tier + 1].minLevel) tier++;
    let cost = 0;
    for (let t = 1; t <= tier; t++) cost += CAVE_TIERS[t].cost;
    return { tier, cost };
  },

  // 遷洞費用與新階級。
  relocatePlan(p, room, cave = null) {
    const c = cave || this.resolveCave(p);
    const baseTier = c?.tier || 1;
    const lv = levelOf(this.world, p);
    const planeTier = PLANE_TIER[planeOfZone(room?.zone)] || 1;
    let tier = baseTier;
    while (tier < planeTier && lv >= CAVE_TIERS[tier + 1].minLevel) tier++;
    let cost = 2000 * baseTier;
    for (let t = baseTier + 1; t <= tier; t++) cost += CAVE_TIERS[t].cost;
    return { tier, cost };
  },

  // 走路可達、離目前最近的可開闢野外格（避開致命危險區）。結果依所在房間與等級快取，面板每次更新不必重找。
  nearestSite(p) {
    const w = this.world;
    const from = p.room?.();
    if (!from || !w.rooms.has(from.id)) return null;
    const key = `${from.id}|${levelOf(w, p)}|${this.playerCaves.size}`;
    if (p._caveSite?.key === key) return p._caveSite.site;
    let site = null;
    const seen = new Map([[from.id, 0]]);
    const queue = [from.id];
    for (let i = 0; i < queue.length && i < SITE_SEARCH_LIMIT; i++) {
      const room = w.room(queue[i]);
      if (i && this.canEstablishHere(p, room).ok) { site = { id: room.id, name: room.name, steps: seen.get(room.id) }; break; }
      for (const to of Object.values(room.exits || {})) {
        if (seen.has(to) || !w.rooms.has(to) || w.d.service?.dangerFor?.(p, to) === 'deadly') continue;
        seen.set(to, seen.get(room.id) + 1);
        queue.push(to);
      }
    }
    p._caveSite = { key, site };
    return site;
  },

  invite(p, nameOrId, selector = null) {
    const c = this.resolveCave(p, selector);
    if (!c) return { ok: false, msg: '你尚未開闢洞府。' };
    const key = String(nameOrId || '').trim();
    if (!key) return { ok: false, msg: '用法：cave invite <玩家名或 ID>' };
    if (!c.whitelist.includes(key)) c.whitelist.push(key);
    this.world.d.ui?.push?.(p, 'cave');
    return { ok: true, msg: `已將「${key}」列入【${c.name}】賓客名單：對方持玉牌可直接看見入口、直入洞府，不受禁制大陣與護衛攻擊。` };
  },

  ban(p, nameOrId, selector = null) {
    const c = this.resolveCave(p, selector);
    if (!c) return { ok: false, msg: '你尚未開闢洞府。' };
    const key = String(nameOrId || '').trim();
    const before = c.whitelist.length;
    c.whitelist = c.whitelist.filter((x) => x !== key);
    this.world.d.ui?.push?.(p, 'cave');
    return { ok: true, msg: c.whitelist.length < before ? `已將「${key}」移出【${c.name}】賓客名單。` : `賓客名單中未見「${key}」。` };
  },

  isWelcome(viewer, ownerId, caveId = null) {
    if (!viewer || !ownerId) return false;
    if (viewer.id === ownerId) return true;
    const owner = this.world.players.get(ownerId);
    if (owner) {
      const data = this.ensureData(owner);
      const c = caveId ? data.list.find((x) => x.id === caveId) : this.resolveCave(owner);
      const wl = c?.whitelist || [];
      if (wl.includes(viewer.id) || wl.includes(viewer.name)) return true;
    }
    const wl = this._offlineWhitelist?.get?.(ownerId) || [];
    return wl.includes(viewer.id) || wl.includes(viewer.name);
  },

  // ---------- 護衛 ----------
  // 跨所有洞府查派駐紀錄：護衛與隨行互斥，同一單位也只能守一座洞府。kind：partner｜puppet｜avatar｜pet。
  findGuardAssignment(p, kind, idOrName) {
    const key = String(idOrName || '').trim();
    if (!key) return null;
    for (const c of this.ensureData(p)?.list || []) {
      for (const g of c.guards) {
        if (g.kind !== kind) continue;
        if ((g.unit || g.id) === key || g.name === key) return { cave: c, guard: g };
      }
    }
    return null;
  },

  // 目前可調派去守洞的傀儡、化身與人界靈寵（已解鎖、未派駐）。隨行中的也列出並帶槽號：派駐時自動收回。
  guardChoices(p) {
    const F = this.world.d.fanren;
    const f = F?.ensure?.(p) || p.fanren || {};
    const slots = (f.slots || []).filter(Boolean);
    const slotOf = (match) => { const i = (f.slots || []).findIndex((x) => x && match(x)); return i < 0 ? {} : { slot: i + 1 }; };
    const units = (F?.unitChoices?.(p) || []).filter((u) => u.id !== 'quhun' && !F.unitLockReason(p, u) && !this.findGuardAssignment(p, 'puppet', u.id));
    const avatars = Object.values(f.avatars || {}).filter((av) => av && av.protoId !== 'quhun' && !this.findGuardAssignment(p, 'avatar', av.protoId));
    // 只讀讀取 p.renjiePets，避免快照副作用（A-02）。
    const ownedHuman = p?.renjiePets && typeof p.renjiePets === 'object' && !Array.isArray(p.renjiePets) ? p.renjiePets : {};
    const pets = HUMAN_PETS
      .filter((s) => ownedHuman[s.key] && !this.findGuardAssignment(p, 'pet', s.key))
      .map((s) => ({ id: s.key, name: s.name, skillName: s.skillName, active: p.renjiePetActive === s.key }));
    return {
      units: units.map((u) => ({ id: u.id, name: u.name, ...slotOf((s) => s.kind !== 'avatar' && (s.unit || s.id) === u.id) })),
      avatars: avatars.map((av) => ({ id: av.protoId, name: av.name, ...slotOf((s) => s.kind === 'avatar' && s.protoId === av.protoId) })),
      pets,
    };
  },

  assignGuard(p, kind, query, roomKey = 'gate', selector = null) {
    const w = this.world;
    const c = this.resolveCave(p, selector);
    if (!c) return { ok: false, msg: '你尚未開闢洞府。' };
    const room = w.caveRooms.get(this.roomId(p.id, roomKey, c.id));
    if (!room) return { ok: false, msg: `洞府內沒有代號「${roomKey}」的房間（可用：${this.roomDefs(c.tier).map((d) => d.key).join('、')}）。` };
    const q = String(query || '').trim();
    if (!q) return { ok: false, msg: '請指定要派駐的後備道侶、傀儡、化身或人界靈寵。' };
    const taken = (name, post) => ({ ok: false, msg: `【${name}】已在洞府「${post.cave.name}」擔任護衛，不可重複派駐。` });

    if (kind === 'partner' || kind === '道侶') {
      const ps = w.d.partner?.ensure?.(p) || p.partner;
      const bench = ps?.bench || [];
      const roster = ps?.roster || {};
      const hit = (id) => id === q || roster[id]?.name === q || String(roster[id]?.name || '').includes(q);
      const matchId = bench.find(hit);
      if (!matchId) {
        const postedId = Object.keys(roster).find(hit);
        const post = postedId && this.findGuardAssignment(p, 'partner', postedId);
        if (post) return taken(post.guard.name, post);
        return { ok: false, msg: `後備道侶名單中找不到「${q}」（只有後備欄的道侶可派駐守洞；隨行出戰者請先 partner bench 轉入後備）。` };
      }
      const rec = roster[matchId];
      ps.bench = bench.filter((id) => id !== matchId);
      const guardLv = this.guardLevelFor(p, 'partner');
      c.guards.push({ kind: 'partner', id: matchId, name: rec.name, title: rec.title || w.d.partner?.styleOf?.(matchId)?.title || '護府道侶', roomKey, level: guardLv });
      this.syncPlayerGuards(p, c);
      w.d.ui?.push?.(p, 'partner');
      w.d.ui?.push?.(p, 'cave');
      return { ok: true, msg: `{HIM}已將後備道侶【${rec.name}】（L${guardLv}／八成）派駐至「${room.name}」擔任護衛，外敵踏入即主動迎戰。（cave unguard ${rec.name} 可撤回後備欄）{NOR}` };
    }

    if (['pet', '靈寵', '灵宠', 'renjie_pet'].includes(kind)) {
      w.d.renjie?.ensurePets?.(p, { silent: true });
      const owned = p.renjiePets || {};
      const s = resolveHumanPet(q) || HUMAN_PETS.find((x) => owned[x.key] && q.length >= 2 && x.name.includes(q)) || null;
      if (!s) return { ok: false, msg: `找不到人界靈寵「${q}」；可選：${HUMAN_PETS.map((x) => x.name).join('、')}。` };
      if (!owned[s.key]) return { ok: false, msg: `尚未收服人界靈寵【${s.name}】（${s.where}，可先 pet tame ${s.name} 收服）。` };
      const post = this.findGuardAssignment(p, 'pet', s.key);
      if (post) return taken(s.name, post);
      let recalled = '';
      if (p.renjiePetActive === s.key) {
        p.renjiePetActive = null;
        recalled = '已自出戰位轉為洞府護法。';
      }
      const guardLv = this.guardLevelFor(p, 'pet');
      c.guards.push({ kind: 'pet', id: s.key, unit: s.key, name: s.name, title: '護府靈寵', roomKey, level: guardLv });
      this.buildPlayerCaveRooms(p, c);
      w.d.ui?.push?.(p, 'puppet');
      w.d.ui?.push?.(p, 'cave');
      w.d.login?.sendRoom?.(p);
      return { ok: true, msg: `{HIC}${recalled}已將人界靈寵【${s.name}】（L${guardLv}／八成）派駐至「${room.name}」擔任洞府護法（靈脈打坐 +2%、禁制 +20、大陣 +25，圖鑑被動仍常駐生效）。（cave unguard ${s.name} 可撤回）{NOR}` };
    }

    if (!['puppet', '傀儡', 'avatar', '化身'].includes(kind)) {
      return { ok: false, msg: '用法：cave guard partner <後備道侶> [房間代號]｜cave guard puppet <傀儡名> [房間代號]｜cave guard avatar <化身名> [房間代號]｜cave guard pet <人界靈寵> [房間代號]' };
    }
    const F = w.d.fanren;
    const blocked = F?.systemGuard?.(p);
    if (blocked) return { ok: false, msg: String(blocked).trim() };
    let f = F?.ensure?.(p) || p.fanren || {};
    // 指定槽號＝把那一槽調去守洞。
    const numbered = /^[1-5]$/.test(q) ? (f.slots || [])[Number(q) - 1] : null;
    if (/^[1-5]$/.test(q) && !numbered) return { ok: false, msg: `第 ${q} 槽是空的；請以名稱指定要派駐的傀儡或化身。` };
    const word = numbered ? String(numbered.kind === 'avatar' ? numbered.protoId : numbered.unit || numbered.id) : q;
    if (/曲魂|quhun/i.test(word)) return { ok: false, msg: '曲魂與你神魂相連，不能離身守洞。' };

    const wantAvatar = kind === 'avatar' || kind === '化身' || numbered?.kind === 'avatar';
    const unit = wantAvatar ? null : (resolveUnitEntry(word) || (F?.unitChoices?.(p) || []).find((u) => word.length >= 2 && u.name.includes(word)) || null);
    const avatar = unit ? null : Object.values(f.avatars || {}).find((av) => av && av.protoId !== 'quhun' && (av.protoId === word || av.name === word || (word.length >= 2 && String(av.name || '').includes(word))));
    if (!unit && !avatar) return { ok: false, msg: `找不到可調派的傀儡或化身「${q}」。` };
    const guardKind = avatar ? 'avatar' : 'puppet';
    const id = avatar ? avatar.protoId : unit.id;
    const name = avatar ? avatar.name : (unit.id === 'wuzi-tongxinmo' ? (F?.wuziName?.(p) || unit.name) : unit.name);
    const post = this.findGuardAssignment(p, guardKind, id);
    if (post) return taken(name, post);
    const locked = unit ? F?.unitLockReason?.(p, unit) : null;
    if (locked) return { ok: false, msg: locked };
    // 隨行中的先收回再派駐（傀儡裝備退回背包、化身裝備留在名冊），同一單位不會兩邊都在。
    const active = (f.slots || []).findIndex((s) => s && (avatar ? s.kind === 'avatar' && s.protoId === id : s.kind !== 'avatar' && (s.unit || s.id) === id));
    let recalled = '';
    if (active >= 0) {
      F.recall(p, String(active + 1));
      recalled = `已自隨行第 ${active + 1} 槽收回。`;
    }

    const guardLv = this.guardLevelFor(p, guardKind);
    c.guards.push({ kind: guardKind, id, ...(unit ? { unit: id } : {}), name, title: avatar ? '護府化身' : (unit.tier ? `${unit.tier}護府傀儡` : '護府傀儡'), roomKey, level: guardLv });
    // 化身離開原駐地：撤下仍在場上的本尊，解除派駐前不重生。
    if (avatar) for (const l of [...w.livings]) if (l.protoId === id && !l.isCompanion && !l.isFighting?.()) w.removeLiving(l);
    this.syncPlayerGuards(p, c);
    w.d.ui?.push?.(p, 'puppet');
    w.d.ui?.push?.(p, 'cave');
    w.d.login?.sendRoom?.(p);
    return { ok: true, msg: `{HIC}${recalled}已將${avatar ? '化身' : '傀儡'}【${name}】（L${guardLv}／九成）派駐至「${room.name}」擔任護衛，外敵踏入即主動攻擊。（cave unguard ${name} 可撤回）{NOR}` };
  },

  // 撤下一名護衛的善後：舊存檔傀儡身上的裝備退回背包、道侶回後備欄、化身本尊歸位。
  releaseGuard(p, g) {
    const w = this.world;
    if (g.kind === 'puppet' && g.slot) {
      w.d.fanren?._returnSlotEquip?.(p, g.slot);
      w.d.ui?.push?.(p, 'inv');
    } else if (g.kind === 'partner') {
      const ps = w.d.partner?.ensure?.(p) || p.partner;
      if (ps && !ps.active?.includes(g.id)) {
        ps.bench ||= [];
        if (!ps.bench.includes(g.id)) ps.bench.push(g.id);
      }
    } else if (g.kind === 'avatar') {
      try { w.respawnProtoAtHome?.(g.id); } catch (err) { swallow('cave.releaseGuard', err); /* 選配 */ }
    }
  },

  removeGuard(p, query, selector = null) {
    const w = this.world;
    const data = this.ensureData(p);
    if (!data.list.length) return { ok: false, msg: '你尚未開闢洞府。' };
    const q = String(query || '').trim();
    const first = this.resolveCave(p, selector);
    const searchOrder = first ? [first, ...data.list.filter((x) => x.id !== first.id)] : data.list;
    let c = null;
    let idx = -1;
    for (const cand of searchOrder) {
      const i = cand.guards.findIndex((g) => g.kind !== 'default' && (g.id === q || g.unit === q || g.name === q || (q.length >= 2 && String(g.name).includes(q))));
      if (i >= 0) { c = cand; idx = i; break; }
    }
    if (!c) return { ok: false, msg: `洞府護衛中找不到可撤回的「${q}」。` };
    const [g] = c.guards.splice(idx, 1);
    this.releaseGuard(p, g);
    if (g.kind === 'pet') this.buildPlayerCaveRooms(p, c);
    else this.syncPlayerGuards(p, c);
    w.d.ui?.push?.(p, 'puppet');
    w.d.ui?.push?.(p, 'cave');
    const dest = g.kind === 'partner' ? '後備道侶欄' : g.kind === 'avatar' ? '化身名冊' : g.kind === 'pet' ? '人界靈寵名冊' : '傀儡庫';
    return { ok: true, msg: `已將【${g.name}】自「${c.name}」撤回${dest}。` };
  },

  // 舊存檔可能同一單位既隨行又守洞、或重複守多座：登入時只留一份。
  dropDoubledGuards(p) {
    const slots = (p.fanren?.slots || []).filter(Boolean);
    const seen = new Set();
    for (const c of this.ensureData(p).list) {
      c.guards = c.guards.filter((g) => {
        if (g.kind === 'default') return true;
        const id = g.unit || g.id;
        const key = `${g.kind}:${id}`;
        const active = g.kind === 'puppet' ? slots.some((s) => s.kind !== 'avatar' && (s.unit || s.id) === id)
          : g.kind === 'avatar' && slots.some((s) => s.kind === 'avatar' && s.protoId === id);
        if (!seen.has(key) && !active) {
          seen.add(key);
          if (g.kind === 'partner' && p.partner?.released) delete p.partner.released[g.id];
          if (g.kind === 'pet' && p.renjiePetActive === id) p.renjiePetActive = null;
          return true;
        }
        if (g.kind === 'puppet' && g.slot) this.world.d.fanren?._returnSlotEquip?.(p, g.slot);
        p.tell?.(`{YEL}【洞府護衛整理】「${g.name}」同時掛在隨行或多座洞府，已自「${c.name}」撤下。{NOR}\n`);
        return false;
      });
    }
  },

  guardIds(p) {
    const data = this.ensureData(p);
    const ids = new Set();
    for (const c of data?.list || []) {
      for (const g of c.guards || []) if (g.kind === 'partner') ids.add(g.id);
    }
    return ids;
  },

  // 洞主升級（或降級）後，護衛與洞口禁制立刻跟上；每次心跳由 world 呼叫。
  followOwnerLevel(p) {
    const lv = levelOf(this.world, p);
    const changed = p._caveLevel !== lv;
    if (!changed && !p._guardsPending) return;
    if (!this.ensureData(p).list.length) return;
    if (changed) this.buildPlayerCaveRooms(p); // 隱匿門檻、禁制、大陣同樣依洞主等級
    p._caveLevel = lv;
    p._guardsPending = !this.syncPlayerGuards(p); // 交戰中的護衛打完再換
    this.world.d.ui?.push?.(p, 'cave');
  },

  // 回傳 false 代表有護衛正在交戰、尚未換成新等級。
  syncPlayerGuards(p, targetCave = null) {
    let current = true;
    const w = this.world;
    const data = this.ensureData(p);
    const caves = targetCave ? [targetCave] : data.list;
    const now = w.pulses;
    for (const c of caves) {
      if (!c) continue;
      for (const g of c.guards) {
        g.level = this.guardLevelFor(p, g.kind);
        if (g.kind === 'puppet' && (g.unit === 'wuzi-tongxinmo' || g.id === 'wuzi-tongxinmo')) {
          const nextName = w.d.fanren?.wuziName?.(p);
          if (nextName) g.name = nextName;
        }
      }
      const want = new Set(c.guards.map((g) => g.id));
      for (const l of [...w.livings]) {
        if (l.caveGuardOwner !== p.id || (l.caveId && l.caveId !== c.id)) continue;
        const g = c.guards.find((x) => x.id === l.caveGuardId);
        const home = g ? w.caveRooms.get(this.roomId(p.id, g.roomKey || 'gate', c.id)) : null;
        if (!want.has(l.caveGuardId) || !home) { if (!l.isFighting?.()) w.removeLiving(l); continue; }
        // 武功、傷害、內力、境界都在生成時依等級算好：等級變了就重新凝聚一尊（下面補生），只改等級數字不會變強。
        if (l.level !== g.level) {
          if (l.isFighting?.()) current = false;
          else w.removeLiving(l);
          continue;
        }
        if (l.name !== g.name) {
          l.name = g.name;
          l.ids = [g.name, 'guard', '護衛', `cave-guard-${g.id}`];
        }
        const scaledHp = Math.max(2000, g.level * 45);
        l.fixedHp = scaledHp;
        if (!l.isFighting?.()) l.hp = scaledHp;
        else if (l.hp > scaledHp) l.hp = scaledHp;
        if (l.room() !== home && !l.isFighting?.()) l.moveTo(home);
      }
      for (const g of c.guards) {
        const room = w.caveRooms.get(this.roomId(p.id, g.roomKey || 'gate', c.id));
        if (!room) continue;
        if ([...w.livings].some((l) => l.caveGuardOwner === p.id && (!l.caveId || l.caveId === c.id) && l.caveGuardId === g.id && l.env)) continue;
        if ((Number(g.respawnAt) || 0) > now) continue;
        const lv = g.level;
        const petDef = g.kind === 'pet' ? HUMAN_PETS.find((x) => x.key === (g.unit || g.id)) : null;
        const npc = new Npc(w, {
          id: null, name: g.name, ids: [g.name, 'guard', '護衛', `cave-guard-${g.id}`],
          title: g.title || (g.kind === 'partner' ? '護府道侶' : g.kind === 'puppet' ? '護府傀儡' : g.kind === 'avatar' ? '護府化身' : g.kind === 'pet' ? '護府靈寵' : '洞府守衛'),
          level: lv, hp: Math.max(2000, lv * 45), gender: g.kind === 'partner' ? 'female' : 'none',
          flags: g.kind === 'pet' ? ['nosave', 'cave_guard', 'animal'] : ['nosave', 'cave_guard'],
          desc: g.kind === 'pet'
            ? `駐守於${p.name}洞府「${room.name}」的護府靈寵${petDef?.skillName ? `（擅長【${petDef.skillName}】）` : ''}，見侵入者即毫不留情地主動攻殺。`
            : `駐守於${p.name}洞府「${room.name}」的${g.kind === 'partner' ? '道侶護衛' : g.kind === 'avatar' ? '身外化身' : '護府傀儡'}，見侵入者即毫不留情地主動攻殺。`,
        });
        npc.caveGuardOwner = p.id;
        npc.caveId = c.id;
        npc.caveGuardId = g.id;
        npc.caveGuardKind = g.kind;
        npc.ownerPlayer = w.players.get(p.id) || null; // 擊殺記在洞主頭上
        npc.home = room.id;
        w.livings.add(npc);
        npc.moveTo(room);
      }
    }
    return current;
  },

  // ---------- 隱匿出口與闖洞 ----------
  canSeeExit(viewer, fromRoom, dir) {
    const w = this.world;
    if (fromRoom?.exits?.[dir]) return true; // 一般出口
    const toId = fromRoom?.caveExits?.[dir];
    if (!toId) return false;
    const target = w.room(toId);
    if (!target || !target.caveEntrance) return true;
    if (!viewer || !viewer.isPlayer) return true;
    if ((viewer.wiz || 0) >= 2) return true;
    if (target.caveOwner && this.isWelcome(viewer, target.caveOwner, target.caveId)) return true;
    return levelOf(w, viewer) >= (target.detectLevel || CAVE_OPEN_LEVEL);
  },

  // 一般出口＋看得見的洞府秘徑。
  visibleExits(viewer, room) {
    const out = Object.keys(room?.exits || {});
    for (const d of Object.keys(room?.caveExits || {})) if (!out.includes(d) && this.canSeeExit(viewer, room, d)) out.push(d);
    return out;
  },

  tryEnterCave(me, fromRoom, target) {
    const w = this.world;
    // 真人玩家、遊走模擬玩家與出外闖洞的劇情角色都要過禁制與大陣。
    if (!target || !target.caveEntrance || !(me?.isPlayer || me?.sim || me?.canonRaiding)) return true;
    // 從外面走進自家洞府：選中這一座（在洞內走動不覆蓋玩家手動切換的選擇）。
    if (target.caveOwner === me.id && fromRoom?.caveId !== target.caveId) this.ensureData(me).activeId = target.caveId;
    if ((me.wiz || 0) >= 2) return true;
    if (target.caveOwner && this.isWelcome(me, target.caveOwner, target.caveId)) {
      if (me.id !== target.caveOwner) me.tell('{HIC}洞府玉牌微亮，護洞禁制與大陣為你分開一條通道。{NOR}\n');
      return true;
    }
    if (target.caveOwner && me.ally?.leader?.id === target.caveOwner) return true;
    const lv = levelOf(w, me);
    if (lv < (target.detectLevel || CAVE_OPEN_LEVEL)) {
      me.tell('這個方向沒有出路。\n');
      return false;
    }
    me._caveBreached ||= {};
    if ((me._caveBreached[target.id] || 0) > w.pulses) return true;
    const alarm = (text) => {
      const owner = target.caveOwner ? w.players.get(target.caveOwner) : null;
      if (owner && owner !== me) owner.tell(`{HIR}【神識警報】${text}{NOR}\n`);
    };
    const wardPower = target.wardPower || 150;
    const spiritScore = Math.round(lv + (Number(me.maxNeili) || 0) / 80 + w.rng.range(-15, 25));
    if (spiritScore < wardPower) {
      const dmg = Math.max(15, Math.round((me.maxHp || 200) * 0.15));
      me.hp = Math.max(1, (me.hp || 100) - dmg);
      me.tell(`{HIR}【護洞禁制反噬】你剛觸及洞口禁紋，一道禁光轟然炸開（神識破禁 ${spiritScore} < 禁制 ${wardPower}），將你震退並震傷 ${dmg} 點氣血！{NOR}\n`);
      fromRoom.broadcast(`${me.name}試圖硬闖隱匿洞口，卻遭護洞禁制震退！\n`, me);
      alarm(`${me.name}（L${lv}）觸動了你洞府的護洞禁制，已被禁光震退。`);
      if (me.isPlayer) w.d.login?.sendVitals?.(me);
      else this.forfeitRaider(me, target, '護洞禁制震退');
      return false;
    }
    me.tell(`{HIY}【破除禁制】你催動神識撕開洞口第一道護洞禁制（${spiritScore} ≥ ${wardPower}）！{NOR}\n`);
    const arrayPower = target.arrayPower || 200;
    const breakScore = Math.round(lv * 1.15 + (Number(me.maxHp) || 0) / 150 + w.rng.range(-15, 30));
    if (breakScore < arrayPower) {
      const dmg = Math.max(25, Math.round((me.maxHp || 200) * 0.20));
      me.hp = Math.max(1, (me.hp || 100) - dmg);
      me.busy = Math.max(Number(me.busy) || 0, 2); // 短暫僵直
      me.tell(`{HIR}【護府大陣反擊】禁制後雷火劍陣驟起（破陣戰力 ${breakScore} < 大陣 ${arrayPower}），萬道靈光將你逼退，造成 ${dmg} 點傷害並封靈僵直片刻！{NOR}\n`);
      fromRoom.broadcast(`${me.name}雖破開禁制，卻被洞內護府大陣的劍雷逼退回原處！\n`, me);
      alarm(`${me.name}（L${lv}）破開了禁制，但被護府大陣逼退。`);
      if (me.isPlayer) w.d.login?.sendVitals?.(me);
      else this.forfeitRaider(me, target, '護府大陣逼退');
      return false;
    }
    me._caveBreached[target.id] = w.pulses + BREACH_GRACE_PULSES;
    me.tell(`{HIG}【強破大陣】你硬撼雷火劍陣，破開護府大陣（${breakScore} ≥ ${arrayPower}），踏入洞府！{NOR}\n`);
    alarm(`${me.name}（L${lv}）已破開禁制與大陣，闖入你的洞府！`);
    return true;
  },

  // 侵入者踏入洞府房間：即時同步護衛等級並主動開戰。
  onEnterRoom(mover, room) {
    const w = this.world;
    if (!room || !mover || mover.caveGuardOwner || mover.canonGuard || mover.ruinGuard || mover.isCompanion || mover.dead) return;
    const isPlayerCave = !!room.caveOwner;
    const isCanonCave = !!room.canonCaveId;
    const isRuinCave = !!room.ruinCaveId;
    if (!isPlayerCave && !isCanonCave && !isRuinCave) return;
    if (isPlayerCave) {
      const owner = w.players.get(room.caveOwner);
      if (owner) {
        const c = this.resolveCave(owner, room.caveId);
        if (c) this.syncPlayerGuards(owner, c);
      }
    }
    if ((mover.wiz || 0) >= 2) return;
    if (isPlayerCave) {
      if (mover.owner?.id === room.caveOwner || mover.ownerPlayer?.id === room.caveOwner || mover.ally?.leader?.id === room.caveOwner) return;
      if (this.isWelcome(mover, room.caveOwner, room.caveId)) return;
      // 只對闖入者（玩家、劫修、模擬玩家、闖洞劇情角色）出手，不打路過的一般 NPC
      if (!mover.isPlayer && !mover.caveRaider && !mover.sim && !mover.canonRaiding) return;
    } else if (!mover.isPlayer && !mover.canonRaiding) return;
    for (const l of room.livings()) {
      if (l === mover || l.isFighting?.() || l.unconscious > 0) continue;
      const isGuard = (isPlayerCave && l.caveGuardOwner === room.caveOwner && (!l.caveId || !room.caveId || l.caveId === room.caveId))
        || (isCanonCave && (l.canonGuard === room.canonCaveId || l.canonCaveHost === room.canonCaveId))
        || (isRuinCave && l.ruinGuard === room.ruinCaveId);
      if (!isGuard) continue;
      room.broadcast(isRuinCave
        ? `{HIR}${l.name}眼中靈火驟燃，無聲啟動上古殺陣，主動撲殺向${mover.name}！{NOR}\n`
        : `{HIR}${l.name}冷喝一聲：「何方宵小竟敢擅闖洞府！」隨即主動撲殺向${mover.name}！{NOR}\n`);
      w.d.combat?.startFight?.(l, mover, 'kill');
    }
  },

  // 闖關者「所有會掉落的東西」：身上（或屍身）可掉落物品，加上原型掉落表全數。同一個體只交一次。
  collectForfeit(raider, items) {
    const w = this.world;
    const seized = [];
    const seen = new Set();
    for (const it of [...items]) {
      if (!it.protoId || it.has?.('nodrop') || it.has?.('quest')) continue;
      seized.push({ id: it.protoId, name: it.name });
      seen.add(it.protoId);
      if (it.equipped && raider.equip) delete raider.equip[it.equipped]; // 穿戴中的也交出，不能留在手上
      it.equipped = null;
      it.moveTo(null);
    }
    if (raider.forfeited) return seized;
    raider.forfeited = true;
    const proto = w.protos.get(raider.protoId) || raider.proto;
    for (const d of [...(proto?.drops || []), ...(raider.drops || [])]) {
      const ref = typeof d === 'string' ? d : d?.item;
      if (!ref) continue;
      const id = w.resolveId(proto?.zone || 'common', ref);
      const item = w.protos.get(id);
      const flags = item?.flags || [];
      if (!item || seen.has(id) || flags.includes('nodrop') || flags.includes('quest')) continue;
      seen.add(id);
      seized.push({ id, name: item.name });
    }
    return seized;
  },

  // 戰利品入庫：玩家洞府進倉庫；專屬洞府與遺跡併入藏寶陣，開寶時一起拿走。回傳洞府名稱。
  storeForfeit(room, items, gold) {
    if (room.caveOwner) {
      const owner = this.world.players.get(room.caveOwner);
      const c = owner ? this.ensureData(owner).list.find((x) => x.id === room.caveId) : null;
      if (!c) return null;
      c.storehouse.items.push(...items);
      c.storehouse.gold += gold;
      this.world.d.ui?.push?.(owner, 'cave');
      return { owner, cave: c, name: c.name };
    }
    const st = room.canonCaveId ? this.canonStates.get(room.canonCaveId) : this.ruinStates.get(room.ruinCaveId);
    if (!st) return null;
    st.raiderLoot ||= { items: [], gold: 0 };
    st.raiderLoot.items = [...st.raiderLoot.items, ...items].slice(-RAIDER_LOOT_LIMIT);
    st.raiderLoot.gold += gold;
    return { name: st.def.caveName || st.def.name };
  },

  // 模擬玩家或劇情角色被禁制／大陣擋下：留下所有會掉落的東西。
  forfeitRaider(raider, room, reason) {
    if (!raider.sim && !raider.canonRaiding) return;
    if (raider.forfeited) return;
    const items = this.collectForfeit(raider, raider.inv || []);
    const gold = Math.max(50, Math.round((raider.level || 50) * 12));
    const stored = this.storeForfeit(room, items, gold);
    if (!stored?.cave) return;
    stored.cave.stats.raidsRepelled = (stored.cave.stats.raidsRepelled || 0) + 1;
    stored.owner.tell(`{HIY}【洞府禁陣收繳】闖洞者「${raider.name}」（L${raider.level || 1}）遭【${stored.name}】${reason}，留下 ${items.length} 件物品與 ${gold} 靈石（cave claim 領取）。{NOR}\n`);
  },

  takeRaiderLoot(st, p, got) {
    const loot = st.raiderLoot;
    if (!loot) return 0;
    for (const rec of loot.items) {
      if (!this.world.protos.has(rec.id)) continue;
      const it = this.world.clone(rec.id);
      it.moveTo(p);
      got.push(`${it.name}（闖洞遺寶）`);
    }
    st.raiderLoot = null;
    return loot.gold;
  },

  // 侵入者於洞府內伏誅：屍身物品與靈石收歸洞府倉庫（combat.makeCorpse 結尾呼叫）。
  onCorpseCreated(victim, corpse, room) {
    const w = this.world;
    if (victim?.caveGuardOwner) {
      // 護衛陣亡：GUARD_RESPAWN_MIN 分鐘後才重新凝聚。
      const owner = w.players.get(victim.caveGuardOwner);
      const data = owner ? this.ensureData(owner) : null;
      const c = data?.list?.find((x) => x.id === victim.caveId) || data?.list?.[0];
      const g = c?.guards?.find?.((x) => x.id === victim.caveGuardId);
      if (g) g.respawnAt = w.pulses + GUARD_RESPAWN_MIN * 240;
      return;
    }
    if (!room || !victim || !corpse || victim.isPlayer) return;
    if (victim.isCompanion) return;
    if (!room.caveOwner) {
      // 劇情角色死在別人的專屬洞府或遺跡：遺物併入該洞藏寶陣。
      if (!victim.canonRaiding || !(room.canonCaveId || room.ruinCaveId)) return;
      const items = this.collectForfeit(victim, corpse.inv || []);
      const gold = Math.max(50, Math.round((victim.level || 50) * 12));
      const stored = this.storeForfeit(room, items, gold);
      if (stored) room.broadcast(`{HIY}【洞府遺寶】闖洞伏誅的${victim.name}留下 ${items.length} 件物品與 ${gold} 靈石，盡沒入「${stored.name}」藏寶陣。{NOR}\n`);
      return;
    }
    const owner = w.players.get(room.caveOwner);
    const c = owner ? this.resolveCave(owner, room.caveId) : null;
    const store = c?.storehouse || null;
    if (!store) return;
    let seized = [];
    if (victim.sim || victim.canonRaiding) seized = this.collectForfeit(victim, corpse.inv || []);
    else {
      for (const it of [...(corpse.inv || [])]) {
        if (!it.protoId) continue;
        seized.push({ id: it.protoId, name: it.name });
        it.moveTo(null);
      }
    }
    const goldDrop = Math.max(50, Math.round((victim.level || 50) * 12)) + Math.max(0, Number(victim.gold) || 0);
    victim.gold = 0;
    store.items.push(...seized);
    store.gold += goldDrop;
    c.stats.intrudersSlain = (c.stats.intrudersSlain || 0) + 1;
    if (victim.caveRaider) c.stats.raidsRepelled = (c.stats.raidsRepelled || 0) + 1;
    room.broadcast(`{HIY}【洞府倉庫收繳】護府禁制捲起一道靈光，將${victim.name}遺落的 ${seized.length} 件物品與 ${goldDrop} 靈石盡數收入【${c.name}】倉庫！{NOR}\n`);
    owner.tell(`{HIY}【洞府傳訊】侵入者「${victim.name}」已伏誅於你的洞府【${c.name}】，戰利品（${seized.length} 件、${goldDrop} 靈石）已存入洞府倉庫（cave claim 領取）。{NOR}\n`);
    w.d.ui?.push?.(owner, 'cave');
  },

  claimVault(p, selector = null) {
    const w = this.world;
    const c = this.resolveCave(p, selector);
    if (!c) return { ok: false, msg: '你尚未開闢洞府。' };
    const items = c.storehouse.items || [];
    const gold = c.storehouse.gold || 0;
    if (!items.length && gold <= 0) return { ok: false, msg: `「${c.name}」洞府倉庫空空如也，尚未收繳任何侵入者戰利品。` };
    const names = [];
    for (const rec of items) {
      if (!w.protos.has(rec.id)) continue;
      const it = w.clone(rec.id);
      it.moveTo(p);
      names.push(it.name);
    }
    if (gold > 0) p.gold = (p.gold || 0) + gold;
    c.storehouse.items = [];
    c.storehouse.gold = 0;
    w.d.ui?.push?.(p, 'cave');
    w.d.ui?.push?.(p, 'inv');
    return {
      ok: true, count: names.length, gold,
      msg: `{HIG}你開啟【${c.name}】洞府倉庫禁制，取出 ${names.length} 件戰利品${names.length ? `（${names.slice(0, 8).join('、')}${names.length > 8 ? '…' : ''}）` : ''}與 ${gold} 靈石！{NOR}`,
    };
  },

  // 單機探府事件：散修劫修闖入玄關，與護衛實戰；伏誅後戰利品自動入庫。
  simulateRaid(p, optsOrSelector = {}) {
    const w = this.world;
    const opts = typeof optsOrSelector === 'string' ? { selector: optsOrSelector } : (optsOrSelector || {});
    const c = this.resolveCave(p, opts.selector || null);
    if (!c) return { ok: false, msg: '請先用 cave open 開闢洞府，再演練散修來襲。' };
    const gate = w.room(this.buildPlayerCaveRooms(p, c) || '');
    if (!gate) return { ok: false, msg: '洞府房間未就緒。' };
    const lv = Math.max(80, Math.round(levelOf(w, p) * (opts.ratio || 0.85)));
    const raider = new Npc(w, {
      id: null, name: w.rng.pick(RAIDER_NAMES), ids: ['raider', '劫修', '散修'], title: '闖洞劫修',
      level: lv, hp: Math.max(1200, lv * 22),
      drops: [{ item: 'common/neili-pill', chance: 1 }, { item: 'common/lingxi-crystal', chance: 1 }].filter((d) => w.protos.has(d.item)),
      flags: ['nosave'],
      desc: '窺伺洞府靈脈與藏寶的散修侵入者。',
    });
    raider.caveRaider = true;
    w.livings.add(raider);
    raider.moveTo(gate);
    gate.broadcast(`{HIR}【外敵來襲】${raider.name}（L${lv}）強行突破外圍陣紋，闖入了洞府玄關！{NOR}\n`);
    this.onEnterRoom(raider, gate);
    return { ok: true, raider, msg: `{HIY}警報！${raider.name}（L${lv}）已闖入「${gate.name}」，洞府護衛已自動迎敵！可用 cave return 回洞助戰，擊殺後戰利品自動入庫。{NOR}` };
  },

  // ---------- 修煉與渡劫紅利 ----------
  currentCave(p) {
    const room = p?.room?.();
    if (!room || !room.caveOwner || room.caveOwner !== p.id) return null;
    const data = this.ensureData(p);
    return data?.list?.find((c) => c.id === room.caveId) || data?.list?.[0] || null;
  },

  inOwnCave(p) {
    return !!this.currentCave(p);
  },

  auraBonus(p) {
    const c = this.currentCave(p);
    return c ? this.tierInfo(c).auraBonus + Math.min(0.06, this.petGuardCount(c) * 0.02) : 0;
  },

  tribulationReduction(p) {
    const c = this.currentCave(p);
    return c ? this.tierInfo(c).tribulationReduce : 0;
  },

  breakthroughBonus(p) {
    const c = this.currentCave(p);
    return c ? this.tierInfo(c).tribulationReduce / 2 : 0;
  },

  // 在自家洞府渡劫：護府大陣分攤雷劫，天劫化身氣血與威力依階級削減。
  weakenTribulation(p, trial) {
    const red = this.tribulationReduction(p);
    if (!red || !trial) return 0;
    trial.fixedHp = Math.max(1, Math.round(trial.maxHp * (1 - red)));
    trial.hp = trial.maxHp;
    trial.dmgBonus = Math.round((Number(trial.dmgBonus) || 0) * (1 - red));
    p.tell?.(`{HIC}【護府渡劫】洞府護府大陣升起，替你分攤 ${Math.round(red * 100)}% 雷劫之威！{NOR}\n`);
    return red;
  },

  // ---------- 三界原著人物／妖獸專屬洞府 ----------
  installCanonCaves() {
    const w = this.world;
    if (this._canonInstalled) return this.canonStates.size;
    for (const def of CANON_CAVES) {
      const home = w.room(def.anchorRoom); // 本尊的家（常駐點）
      const anchor = w.room(def.entranceRoom || def.anchorRoom); // 秘徑掛接的野外格
      if (!home || !anchor || !w.protos.has(def.ownerProto)) continue;
      const freeDirs = ['up', 'down'].filter((d) => !anchor.exits?.[d] && !anchor.caveExits?.[d]);
      if (!freeDirs.length) continue;
      // 方位依洞府 id 固定（不消耗世界亂數，開機結果可重現）。
      const dir = freeDirs[[...def.id].reduce((h, ch) => h + ch.codePointAt(0), 0) % freeDirs.length];
      const entranceId = `${CANON_CAVE_ZONE_ID}/${def.id}-gate`;
      const innerId = `${CANON_CAVE_ZONE_ID}/${def.id}-inner`;
      const gate = new Room(w, {
        id: entranceId, zone: CANON_CAVE_ZONE_ID, name: `${def.caveName}・外殿`, flags: ['indoor', 'canon_cave'],
        exits: { [OPPOSITE_VERT[dir]]: anchor.id, north: innerId }, spawns: [],
        desc: `此處乃${def.realm}${def.ownerName}於野外隱匿開闢之【${def.caveName}】外殿，四周禁紋密布、煞氣凜然。`,
      });
      Object.assign(gate, { canonCaveId: def.id, caveEntrance: true, detectLevel: def.detectLevel, wardPower: def.wardPower, arrayPower: def.arrayPower });
      const inner = new Room(w, {
        id: innerId, zone: CANON_CAVE_ZONE_ID, name: `${def.caveName}・藏寶密室`, flags: ['indoor', 'canon_cave'],
        exits: { south: entranceId }, spawns: [],
        desc: `${def.ownerName}閉關與藏寶之核心密室，中央玉台封存著法寶、靈丹與上古秘笈（擊敗守衛與坐鎮本尊後可輸入 cave loot 開啟）。`,
      });
      Object.assign(inner, { canonCaveId: def.id, canonInner: true, anchorZone: anchor.zone });
      gate.anchorZone = anchor.zone;
      w.caveRooms.set(entranceId, gate);
      w.caveRooms.set(innerId, inner);
      anchor.caveExits = { ...(anchor.caveExits || {}), [dir]: entranceId };
      const unique = this.isUniqueOwner(def.ownerProto) || !this.isMonsterOwner(def);
      const st = { def, dir, anchorRoomId: home.id, entranceAnchorId: anchor.id, entranceId, innerId, unique, inCave: !unique, guardNpc: null, guardRespawnAt: 0, lastLootByPlayer: new Map() };
      this.canonStates.set(def.id, st);
      this.spawnCanonGuard(st);
    }
    // 開機時唯一本尊一律在常駐點，之後每 CANON_ROTATE_MIN 分鐘才擲 10% 坐鎮洞府；
    // 非唯一的妖獸怪物則洞府內另有一隻常駐坐鎮，不影響常駐點的生成。
    this._canonInstalled = true;
    for (const st of this.canonStates.values()) if (!st.unique) this.ensureResidentHost(st);
    this.installRuinCaves();
    return this.canonStates.size;
  },

  // ---------- 三界無主古修遺跡（野外隨機輪換） ----------
  // 候選野外格：對應位面、在世界地圖上、非安全／城鎮、上或下方向空著（含其他洞府秘徑）、沒有人物常駐。
  ruinCandidates(zonePrefix, exclude = new Set()) {
    const w = this.world;
    const out = [];
    for (const r of w.rooms.values()) {
      if (!r.zone?.startsWith(zonePrefix) || exclude.has(r.id)) continue;
      if (r.has?.('safe') || r.has?.('city') || w.noviceRooms?.has?.(r.id)) continue;
      if (Object.keys(r.caveExits || {}).length) continue; // 已有其他洞府秘徑的野外格不再疊遺跡
      const freeDirs = ['up', 'down'].filter((d) => !r.exits?.[d] && !r.caveExits?.[d]);
      if (!freeDirs.length) continue;
      const charNpc = (r.spawns || []).some((sp) => {
        if (sp.kind && sp.kind !== 'npc') return false;
        const pr = w.protos.get(sp.id);
        return pr && pr.kind === 'npc' && !isNonCharacterNpc(pr);
      });
      if (charNpc) continue;
      out.push({ room: r, freeDirs });
    }
    return out;
  },

  pickRuinSite(zonePrefix, exclude) {
    const pool = this.ruinCandidates(zonePrefix, exclude);
    if (!pool.length) return null;
    const pick = this.ruinRng.pick(pool);
    return { room: pick.room, dir: this.ruinRng.pick(pick.freeDirs) };
  },

  attachRuin(st, anchor, dir) {
    const w = this.world;
    const gate = w.caveRooms.get(st.entranceId);
    for (const d of ['up', 'down']) if (gate.exits[d]) delete gate.exits[d];
    gate.exits[OPPOSITE_VERT[dir]] = anchor.id;
    gate.anchorZone = anchor.zone;
    const inner = w.caveRooms.get(st.innerId);
    if (inner) inner.anchorZone = anchor.zone;
    anchor.caveExits = { ...(anchor.caveExits || {}), [dir]: st.entranceId };
    Object.assign(st, { anchorRoomId: anchor.id, dir, looted: false });
    this.spawnRuinGuard(st);
  },

  detachRuin(st) {
    const old = this.world.room(st.anchorRoomId);
    if (old?.caveExits?.[st.dir] === st.entranceId) delete old.caveExits[st.dir];
  },

  installRuinCaves() {
    const w = this.world;
    if (this._ruinsInstalled) return this.ruinStates.size;
    const used = new Set();
    for (const def of ANCIENT_RUIN_CAVES) {
      const site = this.pickRuinSite(def.zonePrefix, used);
      if (!site) continue;
      used.add(site.room.id);
      const entranceId = `${RUIN_CAVE_ZONE_ID}/${def.id}-gate`;
      const innerId = `${RUIN_CAVE_ZONE_ID}/${def.id}-inner`;
      const gate = new Room(w, {
        id: entranceId, zone: RUIN_CAVE_ZONE_ID, name: `${def.name}・殘破玄關`, flags: ['indoor', 'ruin_cave'],
        exits: { north: innerId }, spawns: [],
        desc: `塵封萬載的無主古修遺跡【${def.name}】玄關，石壁刻滿斑駁禁紋，上古殘傀正於暗影中靜立守候。`,
      });
      Object.assign(gate, { ruinCaveId: def.id, caveEntrance: true, detectLevel: def.detectLevel, wardPower: def.wardPower, arrayPower: def.arrayPower });
      const inner = new Room(w, {
        id: innerId, zone: RUIN_CAVE_ZONE_ID, name: `${def.name}・坐化藏寶室`, flags: ['indoor', 'ruin_cave'],
        exits: { south: entranceId }, spawns: [],
        desc: '古修坐化遺蛻與藏寶玉案所在之密室，殘留的古陣靈光護持著法寶、丹藥與失傳玉簡（清除玄關殘傀後可輸入 cave loot 開啟）。',
      });
      Object.assign(inner, { ruinCaveId: def.id, ruinInner: true });
      w.caveRooms.set(entranceId, gate);
      w.caveRooms.set(innerId, inner);
      const st = { def, entranceId, innerId, anchorRoomId: null, dir: null, looted: false, guardNpc: null };
      this.ruinStates.set(def.id, st);
      this.attachRuin(st, site.room, site.dir);
    }
    this._ruinsInstalled = true;
    return this.ruinStates.size;
  },

  spawnRuinGuard(st) {
    const w = this.world;
    const gate = w.caveRooms.get(st.entranceId);
    if (!gate) return null;
    if (st.guardNpc?.env && !st.guardNpc.dead) {
      if (st.guardNpc.isFighting?.()) return st.guardNpc;
      w.removeLiving(st.guardNpc);
    }
    const def = st.def;
    const guard = new Npc(w, {
      id: null, name: def.guardName, ids: [def.guardName, 'guard', '殘傀', '守衛'], title: '古修遺陣殘傀',
      level: def.guardLevel, hp: Math.max(3500, def.guardLevel * 38), gender: 'none', flags: ['nosave', 'ruin_guard', 'machine'],
      desc: `鎮守無主古修遺跡【${def.name}】的上古機關殘傀，見生人闖入即刻啟動殺伐程序。`,
    });
    guard.ruinGuard = def.id;
    guard.home = st.entranceId;
    w.livings.add(guard);
    guard.moveTo(gate);
    st.guardNpc = guard;
    return guard;
  },

  // 野外隨機輪換：洞內有玩家的那一座本輪不搬；搬遷後遺寶與殘傀重置。
  rotateRuinCaves() {
    const w = this.world;
    const used = new Set([...this.ruinStates.values()].map((st) => st.anchorRoomId));
    let moved = 0;
    for (const st of this.ruinStates.values()) {
      const rooms = [w.caveRooms.get(st.entranceId), w.caveRooms.get(st.innerId)];
      if (rooms.some((r) => r?.livings().some((l) => l.isPlayer))) continue;
      const site = this.pickRuinSite(st.def.zonePrefix, used);
      if (!site) continue;
      this.detachRuin(st);
      used.delete(st.anchorRoomId);
      used.add(site.room.id);
      this.attachRuin(st, site.room, site.dir);
      moved++;
    }
    return moved;
  },

  lootRuin(p, room) {
    const w = this.world;
    const st = this.ruinStates.get(room.ruinCaveId);
    if (!st) return { ok: false, msg: '此古修遺跡寶陣已失效。' };
    if (st.guardNpc?.env && !st.guardNpc.dead && st.guardNpc.hp > 0) return { ok: false, msg: `玄關的【${st.def.guardName}】尚未清除，殘陣靈光仍緊鎖藏寶玉案！` };
    if (st.looted) return { ok: false, msg: '這座古修遺跡的遺寶已被搜刮一空，須待靈脈移轉後到野外另尋新遺跡。' };
    st.looted = true;
    const got = [];
    for (const pid of [st.def.rewards.treasure, st.def.rewards.pill, st.def.rewards.manual]) {
      if (!pid || !w.protos.has(pid)) continue;
      const it = w.clone(pid);
      it.moveTo(p);
      got.push(it.name);
    }
    const gold = (st.def.rewards.gold || 4000) + this.takeRaiderLoot(st, p, got);
    p.gold = (p.gold || 0) + gold;
    w.d.ui?.push?.(p, 'inv');
    return { ok: true, items: got, gold, msg: `{HIY}【開啟古修遺跡・${st.def.name}】石匣應聲而開！你獲得古修遺寶：${got.join('、')}，以及 ${gold} 靈石！{NOR}` };
  },

  spawnCanonGuard(st) {
    const w = this.world;
    const gate = w.room(st.entranceId);
    if (!gate) return null;
    if (st.guardNpc && st.guardNpc.env && !st.guardNpc.dead) return st.guardNpc;
    const def = st.def;
    const guard = new Npc(w, {
      id: null, name: def.guardName, ids: [def.guardName, 'guard', '護衛', '守衛'], title: `${def.caveName}護衛`,
      level: def.guardLevel, hp: Math.max(4000, def.guardLevel * 40), gender: 'none', flags: ['nosave', 'canon_guard'],
      desc: `鎮守${def.ownerName}洞府外殿的強力守衛。`,
    });
    guard.canonGuard = def.id;
    guard.home = st.entranceId;
    w.livings.add(guard);
    guard.moveTo(gate);
    st.guardNpc = guard;
    return guard;
  },

  canonGuardAlive(st) {
    const g = st?.guardNpc;
    return !!(g && g.env && !g.dead && g.hp > 0);
  },

  // 唯一角色：全世界只生成一隻（各房 spawn 數合計為 1，且不會因低階區多生一隻）。
  // 非唯一的妖獸怪物不與常駐點互斥：洞府內另有一隻常駐坐鎮。
  isUniqueOwner(protoId) {
    const w = this.world;
    let total = 0;
    for (const z of w.zones.values()) {
      for (const r of z.rooms || []) {
        for (const sp of r.spawns || []) {
          if (sp.id !== protoId) continue;
          total += w.spawnMax(sp, z);
        }
      }
    }
    return total <= 1;
  },

  // 妖獸怪物類型：非師父、非門派掌門、非主線人物，且為妖獸／機關／無性別之物。
  // 有名有姓的人物即使資料上出現在多處，也照唯一角色處理（與常駐點互斥）。
  isMonsterOwner(def) {
    const p = this.world.protos.get(def.ownerProto);
    if (!p) return false;
    const flags = p.flags || [];
    if (p.master || flags.includes('sect-master') || flags.includes('main') || p.shop) return false;
    return def.kind === 'beast' || isNonCharacterNpc(p);
  },

  // 非唯一妖獸：洞府密室常駐一隻（home 記在密室，不佔常駐點的生成名額）；被擊殺後於下次輪換重新凝聚。
  ensureResidentHost(st) {
    const w = this.world;
    const inner = w.room(st.innerId);
    if (!inner || !w.protos.has(st.def.ownerProto)) return null;
    let host = inner.livings().find((l) => l.protoId === st.def.ownerProto && !l.dead && l.canonCaveHost === st.def.id);
    if (host) return host;
    host = w.clone(st.def.ownerProto);
    host.home = inner.id;
    host.canonCaveHost = st.def.id;
    host.moveTo(inner);
    return host;
  },

  isCanonOwner(protoId) {
    return CANON_CAVES.some((c) => c.ownerProto === protoId);
  },

  isCanonInCave(protoId) {
    for (const st of this.canonStates.values()) if (st.unique && st.def.ownerProto === protoId && (st.inCave || st.raiding)) return true;
    return false;
  },

  // 同位面、修為看得見入口的其他洞府：玩家洞府（洞主在線）、其他專屬洞府、古修遺跡。有玩家洞府時一半機率去踢館。
  pickRaidTarget(st, level) {
    const w = this.world;
    const realm = st.def.realm;
    const seen = (gate) => gate && level >= (gate.detectLevel || CAVE_OPEN_LEVEL);
    const players = [];
    for (const rec of this.playerCaves.values()) {
      const owner = w.players.get(rec.ownerId);
      const c = owner ? this.ensureData(owner).list.find((x) => x.id === rec.caveId) : null;
      const gate = w.caveRooms.get(rec.gateId);
      const anchor = w.room(rec.anchorRoomId);
      if (c?.realm === realm && anchor && seen(gate)) players.push({ anchor, gate, dir: rec.attachDir });
    }
    const others = [];
    for (const o of this.canonStates.values()) {
      const gate = w.caveRooms.get(o.entranceId);
      const anchor = w.room(o.entranceAnchorId);
      if (o !== st && o.def.realm === realm && anchor && seen(gate)) others.push({ anchor, gate, dir: o.dir });
    }
    for (const o of this.ruinStates.values()) {
      const gate = w.caveRooms.get(o.entranceId);
      const anchor = w.room(o.anchorRoomId);
      if (o.def.realm === realm && anchor && seen(gate)) others.push({ anchor, gate, dir: o.dir });
    }
    if (players.length && (!others.length || w.rng.chance(0.5))) return w.rng.pick(players);
    return others.length ? w.rng.pick(others) : null;
  },

  // 劇情角色闖洞：過禁制與大陣，闖得進去就遭護衛圍攻；擋下則留下身上所有會掉落的東西、回常駐點。
  attemptCanonRaid(st, live, target = null) {
    const w = this.world;
    const goal = target || this.pickRaidTarget(st, live.level || st.def.guardLevel);
    if (!goal) return { attempted: false, breached: false };
    live.canonRaiding = st.def.id;
    live.canonCaveHost = null;
    if (!this.tryEnterCave(live, goal.anchor, goal.gate, goal.dir)) return { attempted: true, breached: false };
    st.raiding = true;
    w.d.move.moveLiving(live, goal.gate, goal.dir, { silent: true });
    return { attempted: true, breached: true, target: goal };
  },

  // 唯一本尊三種去處（嚴格互斥，只移動唯一活體，戰鬥中不搬移）：80% 常駐點、10% 坐鎮自家洞府、10% 出外闖洞。
  // 後兩者期間常駐點不重生（world.resetZone 檢查 isCanonInCave）。
  rotateCanonPresence(opts = {}) {
    const w = this.world;
    const chance = opts.chance ?? CANON_CAVE_CHANCE;
    const raidChance = opts.raidChance ?? CANON_RAID_CHANCE;
    for (const st of this.canonStates.values()) {
      if (!st.unique) { this.ensureResidentHost(st); continue; } // 非唯一妖獸：洞府與常駐點並存
      const homeRoom = w.room(st.anchorRoomId);
      const innerRoom = w.room(st.innerId);
      if (!homeRoom || !innerRoom) continue;
      const instances = [...w.livings].filter((l) => l.protoId === st.def.ownerProto && !l.isCompanion && !l.dead && l.env);
      // 和玩家（或其隨行）交手中不搬移；只和洞府護衛纏鬥則照常抽身返回。
      if (instances.some((l) => l.targets?.some((t) => t.isPlayer || t.owner || t.isCompanion))) continue;
      for (const l of instances) if (l.isFighting?.()) w.d.combat?.stopAll?.(l);
      if (w.isAvatarDeployed?.(st.def.ownerProto)) { st.inCave = false; st.raiding = false; continue; }
      const forced = typeof opts.forceInCave === 'boolean';
      const toCave = forced ? opts.forceInCave : !opts.forceRaid && w.rng.chance(chance);
      const toRaid = !forced && !toCave && (opts.forceRaid || (chance < 1 && w.rng.chance(raidChance / (1 - chance))));
      st.inCave = toCave;
      st.raiding = false;
      for (let i = 1; i < instances.length; i++) w.removeLiving(instances[i]);
      let live = instances[0] || null;
      // 原本就被擊殺、尚未重生的：留在常駐點時交給 resetZone 正常重生；坐鎮洞府時才在密室凝聚。
      if (!live && toCave && w.protos.has(st.def.ownerProto)) live = w.clone(st.def.ownerProto);
      if (!live) continue;
      live.home = homeRoom.id; // home 永遠記常駐點，resetZone 才不會在本尊離開時多生一隻
      if (toRaid) {
        const res = this.attemptCanonRaid(st, live);
        if (res.breached) continue;
        if (res.attempted) {
          // 被擋下、留光東西後回常駐點整備：換回裝備齊全的本尊，下次闖洞才又有東西可掉。
          w.removeLiving(live);
          live = w.clone(st.def.ownerProto);
          live.home = homeRoom.id;
        }
      }
      live.canonRaiding = null;
      live.canonCaveHost = toCave ? st.def.id : null;
      const dest = toCave ? innerRoom : homeRoom;
      if (live.env !== dest) live.moveTo(dest);
    }
  },

  lootCanonCave(p) {
    const w = this.world;
    const room = p.room();
    if (room?.ruinInner && room.ruinCaveId) return this.lootRuin(p, room);
    if (!room?.canonInner || !room.canonCaveId) return { ok: false, msg: '你必須身處原著／奇人洞府的【藏寶密室】或古修遺跡的【坐化藏寶室】才能開啟寶陣。' };
    const st = this.canonStates.get(room.canonCaveId);
    if (!st) return { ok: false, msg: '此洞府寶陣已失效。' };
    if (room.livings().some((l) => l.protoId === st.def.ownerProto && !l.dead && l.hp > 0)) {
      return { ok: false, msg: `【${st.def.ownerName}】正坐鎮密室之中！必須先將其擊敗才能開啟洞府藏寶陣！` };
    }
    if (this.canonGuardAlive(st)) return { ok: false, msg: `外殿的【${st.def.guardName}】仍以神識牽動寶陣，先擊敗守衛才能開啟藏寶陣。` };
    const last = st.lastLootByPlayer.get(p.id) ?? -Infinity;
    if (w.pulses - last < LOOT_COOLDOWN_PULSES) return { ok: false, msg: '藏寶玉台已被你搜刮一空，需待靈陣重新聚寶後方可再取。' };
    st.lastLootByPlayer.set(p.id, w.pulses);
    const got = [];
    for (const pid of [st.def.rewards.treasure, st.def.rewards.pill, st.def.rewards.manual]) {
      if (!pid || !w.protos.has(pid)) continue;
      const it = w.clone(pid);
      it.moveTo(p);
      got.push(it.name);
    }
    const gold = (st.def.rewards.gold || 5000) + this.takeRaiderLoot(st, p, got);
    p.gold = (p.gold || 0) + gold;
    w.d.ui?.push?.(p, 'inv');
    return { ok: true, items: got, gold, msg: `{HIY}【開啟${st.def.caveName}藏寶陣】靈光大盛！你從密室玉台奪得：${got.join('、')}，以及 ${gold} 靈石！{NOR}` };
  },

  // ---------- 面板快照 ----------
  snapshot(p) {
    const w = this.world;
    const data = this.ensureData(p);
    const c = this.resolveCave(p);
    const established = data.list.length > 0;
    const byRealm = { 人界: 0, 靈界: 0, 仙界: 0 };
    for (const x of data.list) byRealm[x.realm] = (byRealm[x.realm] || 0) + 1;
    const info = c ? this.tierInfo(c) : CAVE_TIERS[1];
    const anchor = c?.anchorRoomId ? w.room(c.anchorRoomId) : null;
    const def = c ? this.calcDefense(p, c) : null;
    const here = p.room?.();
    const lv = levelOf(w, p);
    const standing = this.currentCave(p);
    const inCave = !!standing && standing.id === c?.id; // 身在「面板正在看的這一座」
    const hereRealm = realmOfRoom(here);
    const hereZoneName = w.zones?.get?.(here?.zone)?.name || '';
    const realmCanOpen = (byRealm[hereRealm] || 0) < MAX_CAVES_PER_REALM;
    const site = !standing && here ? this.canEstablishHere(p, here) : null;
    const ps = p.partner || {};
    const plan = here ? this.openPlan(p, here) : null;
    const next = c && c.tier < 3 ? CAVE_TIERS[c.tier + 1] : null;
    const moved = !!(c && site?.ok && here?.id !== c.anchorRoomId && (realmOfRoom(here) === c.realm || (byRealm[hereRealm] || 0) < MAX_CAVES_PER_REALM));
    const living = new Map();
    if (c) for (const l of w.livings) if (l.caveGuardOwner === p.id && (!l.caveId || l.caveId === c.id) && l.env) living.set(l.caveGuardId, l);
    const roomView = (d) => ({ key: d.key, name: d.name, desc: d.desc, x: ROOM_POS[d.key][0], y: ROOM_POS[d.key][1] });
    const canOpenHere = !standing && !!site?.ok && realmCanOpen;
    const siteReason = !realmCanOpen ? `你在【${hereRealm}】已達 ${MAX_CAVES_PER_REALM} 座洞府上限` : (site && !site.ok ? site.reason : '');
    const anchorZoneName = c?.zoneName || w.zones?.get?.(anchor?.zone)?.name || '';
    return {
      established, unlocked: established, openLevel: CAVE_OPEN_LEVEL, level: lv, gold: Math.max(0, Number(p.gold) || 0),
      maxPerRealm: MAX_CAVES_PER_REALM, byRealm, hereRealm, hereZoneName,
      canOpenHere, siteReason,
      hereName: here?.name || '', fighting: !!p.isFighting?.(),
      openPlan: plan ? { ...plan, name: CAVE_TIERS[plan.tier].name, roomCount: CAVE_TIERS[plan.tier].roomCount } : null,
      nearSite: !established && !site?.ok && lv >= CAVE_OPEN_LEVEL ? this.nearestSite(p) : null,
      relocate: c ? {
        ok: moved, cost: this.relocatePlan(p, here, c).cost,
        reason: moved ? '' : standing ? '先出洞，走到新的野外格再遷洞' : here?.id === c.anchorRoomId ? '洞府就開在此地' : (!realmCanOpen && hereRealm !== c.realm ? `目標界域【${hereRealm}】已滿 ${MAX_CAVES_PER_REALM} 座洞府` : site?.reason || ''),
      } : null,
      activeId: c?.id || null,
      caves: data.list.map((x, idx) => {
        const anc = x.anchorRoomId ? w.room(x.anchorRoomId) : null;
        const ti = this.tierInfo(x);
        return {
          id: x.id, index: idx + 1, name: x.name, realm: x.realm,
          zoneName: x.zoneName || w.zones?.get?.(anc?.zone)?.name || '未知區域',
          tier: x.tier, tierName: ti.name, roomCount: ti.roomCount,
          anchorId: x.anchorRoomId, anchorName: anc?.name || x.anchorRoomId || '',
          attachDir: x.attachDir, attachDirName: DIR_NAMES[x.attachDir] || x.attachDir || '',
          active: x.id === c?.id, here: x.id === standing?.id, guardCount: (x.guards || []).length,
          vaultItems: (x.storehouse?.items || []).length, vaultGold: x.storehouse?.gold || 0,
        };
      }),
      name: c?.name || '', realm: c?.realm || '', zoneName: anchorZoneName,
      tier: c?.tier || 0, tierName: c ? info.name : '', roomCount: c ? info.roomCount : 0,
      nextTier: next ? { name: next.name, minLevel: next.minLevel, cost: next.cost, roomCount: next.roomCount, auraBonus: next.auraBonus, tribulationReduce: next.tribulationReduce, rooms: next.extraRooms.map(roomView) } : null,
      anchorId: c?.anchorRoomId || null, anchorName: anchor?.name || '', attachDir: c?.attachDir || null, attachDirName: DIR_NAMES[c?.attachDir] || c?.attachDir || '',
      inCave, inAnyCave: !!standing, standingName: standing?.name || '', hereKey: inCave ? here.caveKey : null,
      detectLevel: def?.detectLevel || 0, wardLevel: c?.wardLevel || 1, arrayLevel: c?.arrayLevel || 1, wardPower: def?.wardPower || 0, arrayPower: def?.arrayPower || 0,
      fortifyCost: { ward: 1500 * (c?.wardLevel || 1), array: 1500 * (c?.arrayLevel || 1) },
      auraBonus: c ? info.auraBonus + Math.min(0.06, this.petGuardCount(c) * 0.02) : 0,
      petGuardCount: c ? this.petGuardCount(c) : 0,
      tribulationReduce: c ? info.tribulationReduce : 0,
      rooms: c ? this.roomDefs(c.tier).map(roomView) : [],
      guards: (c?.guards || []).map((g) => ({
        id: g.id, kind: g.kind, name: g.name, title: g.title, roomKey: g.roomKey, level: g.level,
        alive: living.has(g.id), fighting: !!living.get(g.id)?.isFighting?.(),
        backMin: living.has(g.id) ? 0 : Math.max(1, Math.ceil(((Number(g.respawnAt) || 0) - w.pulses) / 240)),
      })),
      benchPartners: (ps.bench || []).map((id) => ({ id, name: ps.roster?.[id]?.name || id })),
      guardChoices: this.guardChoices(p),
      vault: { items: (c?.storehouse?.items || []).map((x) => x.name), gold: c?.storehouse?.gold || 0 },
      whitelist: [...(c?.whitelist || [])], stats: { ...(c?.stats || { raidsRepelled: 0, intrudersSlain: 0 }) },
      dualCult: w.d.partner?.dualVenueInfo?.(p) || null,
    };
  },

  // 三界洞府情報（面板 ui caveintel；只在玩家打開時才送）。內容與 cave npcs／cave ruins 相同。
  intel(p) {
    const w = this.world;
    const lv = levelOf(w, p);
    const plane = PLANE_NAME[planeOfZone(p.room?.()?.anchorZone || p.room?.()?.zone)] || '';
    return {
      level: lv, plane,
      caves: [...this.canonStates.values()].map((st) => {
        const id = st.entranceAnchorId || st.anchorRoomId;
        return {
          id: st.def.id, realm: st.def.realm, canon: st.def.category === 'canon', beast: st.def.kind === 'beast', owner: st.def.ownerName, name: st.def.caveName,
          entrance: w.room(id)?.name || id, entranceId: id, dir: DIR_NAMES[st.dir] || st.dir, need: st.def.detectLevel, guardLevel: st.def.guardLevel,
          home: !st.unique || !!st.inCave, guard: this.canonGuardAlive(st),
          waitMin: Math.max(0, Math.ceil(((st.lastLootByPlayer.get(p.id) ?? -Infinity) + LOOT_COOLDOWN_PULSES - w.pulses) / 240)),
        };
      }),
      ruins: [...this.ruinStates.values()].map((st) => {
        const zone = w.room(st.anchorRoomId)?.zone;
        return { id: st.def.id, realm: st.def.realm, name: st.def.name, region: w.d.ui?.worldOf?.(zone) || w.zones.get(zone)?.name || '未知野外', need: st.def.detectLevel, guardLevel: st.def.guardLevel, looted: !!st.looted };
      }),
    };
  },

  minute() {
    const w = this.world;
    this._minTicks = (this._minTicks || 0) + 1;
    if (this._canonInstalled && this._minTicks % CANON_ROTATE_MIN === 0) this.rotateCanonPresence();
    if (this._ruinsInstalled && this._minTicks % RUIN_ROTATE_MIN === 0) this.rotateRuinCaves();
    if (this._minTicks % GUARD_RESPAWN_MIN === 0) {
      for (const st of this.canonStates.values()) if (!this.canonGuardAlive(st)) this.spawnCanonGuard(st);
      for (const p of w.players.values()) if (this.ensureData(p).list.length) this.syncPlayerGuards(p);
    }
  },
};
