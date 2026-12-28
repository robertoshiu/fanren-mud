// 《凡人修仙傳・靈界篇》續作 daemon：三種出身、飛昇玉簡匯入、驚蟄十二變、
// 第二本命槽／四寶連攜、洗靈池、梵聖涅槃三變、靈界 12 勢力與 45 模擬玩家延遲載入。
// 設計原則：所有新功能都由 fanren.lingjie.active 或 Lingjie 專屬房間觸發，舊人界測試與存檔不受影響。

import { FIVE_ROOTS, FIVE_MOUNTAINS } from './flame.js';
import { swallow } from '../optional.js';
import {
  fanrenRealmOf, fanrenStageOf, LINGJIE_LEVEL_CAP, IMMORTAL_LEVEL_CAP, activeLevelCap,
  IMMORTAL_REALMS, LINGJIE_REALMS, LINGJIE_REALM_STAGES, PLANES,
  normalizePlane, planeSuppressionFor, planeSuppressionTag, effectiveLevelForPlane,
} from '../fanren-realms.js';
import {
  JINGZHE_FORMS, JINGZHE_FORM_BY_ID, JINGZHE_BLOOD_ITEMS, JINGZHE_ALTERNATES,
  resolveJingzheForm, resolveJingzheAlternate, GENERIC_TRUE_BLOOD,
  WASH_SPIRIT_POOL, FANSHENG_NIRVANA, LINGJIE_UNITS, LINGJIE_SEA_PETS,
  LINGJIE_ACTIVE_PETS, LINGJIE_EXTRA_WHEEL, IMMORTAL_RESERVED,
} from '../content/lingjie-forms.js';
import {
  LINGJIE_ZONE_IDS, LINGJIE_BLOCKS, LINGJIE_WORLD, LINGJIE_WORLD_NAME,
  LINGJIE_SECTS, LINGJIE_SECT_FAMILIES, LINGJIE_SECT_FORCES, LINGJIE_SECT_MASTERS,
  LINGJIE_SIM_SECTS, LINGJIE_SIM_PLAYERS_COUNT, LINGJIE_SIM_PLAYERS, LINGJIE_SIM_MEMBERS,
  IMMORTAL_SECT_SPECS, RESERVED_IMMORTAL_PLAYER_COUNT, TOTAL_FACTIONS,
} from '../content/lingjie-sects.js';
import {
  LINGJIE_ZONES, LINGJIE_ITEM_IDS, LINGJIE_NPC_PROTOS,
  LINGJIE_STORIES, LINGJIE_STORY_IDS, LINGJIE_STORY_META,
} from '../content/lingjie-world.js';
import { LINGJIE_ROOM_MOVES } from '../content/lingjie-v21-world.js';
import { FAMILIES } from '../realms.js';
import { Player } from '../entity.js';
import { LANDMARKS, AREAS } from '../content/atlas.js';
import { installLingjieArts, installLingjieArtItems } from '../content/lingjie-arts.js';
import { installLingjieLoot } from '../content/lingjie-gear.js';
import { installLingjieBreakthrough } from '../content/lingjie-breakthrough.js';
import { installLingjieTreasures } from '../content/lingjie-treasures.js';
import {
  resolveRootEntry, resolveUnitEntry, resolveWheelEntry, resolveActivePet, resolveSeaPet,
  ROOTS, NATAL, BOTTLE_CAP, LEGACY_MARKS, LEGACY_PASSIVE,
} from './fanren.js';
import { installXianjieWorld, XIANJIE_ZONE_IDS, XIANJIE_ROOM_COUNT, XIANJIE_NPC_IDS } from '../content/xianjie-world.js';
import { XIANJIE_REGIONS, XIANJIE_SECTS, XIANJIE_CHARACTERS, xianStateDefault } from '../content/xianjie-sects.js';
import { XIANJIE_ARTS, XIANJIE_ART_IDS } from '../content/xianjie-arts.js';
import { XIANJIE_ITEMS, XIANJIE_ITEM_IDS } from '../content/xianjie-items.js';
import { installRenjieWorld, RENJIE_ROOM_COUNT } from '../content/renjie-world.js';
import { RENJIE_ZONE_META } from '../content/renjie-sects.js';
import { ABYSS_FOUR_KINGS, ABYSS_STORIES } from '../content/lingjie-abyss.js';
import { MINGHAN_EVENTS } from '../content/xianjie-minghan.js';
import { XIANJIE_EARLY_BY_ID } from '../content/xianjie-stories.js';
import { RENJIE_MAINLINE } from '../content/renjie-stories.js';

// G-06：三大至尊法則、斬三屍、三法合一的條件。
const XIAN_LAWS = Object.freeze({
  shijian: { name: '時間', art: 'zhenyan-hualun-jing', slip: 'zhenyan-hualun-yugjian', book: '《真言化輪經》玉簡' },
  kongjian: { name: '空間', art: 'yingang-kongjian-jue', slip: 'yingang-kongjian-yugjian', book: '《銀罡空間訣》玉簡' },
  lunhui: { name: '輪迴', art: 'liudao-lunhui-gong', slip: 'liudao-lunhui-yugjian', book: '《六道輪迴功》玉簡' },
});
const XIAN_CORPSES = Object.freeze({
  good: { name: '善屍', level: 4100, room: 'w-xianjie-tianting/good-corpse-terrace' },
  evil: { name: '惡屍', level: 4200, room: 'w-xianjie-tianting/evil-corpse-terrace' },
  self: { name: '自我屍', level: 4300, room: 'w-xianjie-tianting/self-corpse-terrace' },
});
const SANFA_TRIAL = Object.freeze({ level: 4320, room: 'w-xianjie-tianting/transcendence-terrace' });
const lawKeyOf = (word) => ({ 時間: 'shijian', 时间: 'shijian', shijian: 'shijian', 空間: 'kongjian', 空间: 'kongjian', kongjian: 'kongjian', 輪迴: 'lunhui', 轮回: 'lunhui', lunhui: 'lunhui' })[word] || null;
const corpseKeyOf = (word) => ({ good: 'good', 善: 'good', 善屍: 'good', evil: 'evil', 惡: 'evil', 惡屍: 'evil', self: 'self', 自我: 'self', 自我屍: 'self' })[word] || null;

export const START_ASCENDED = 'w-lingjie-tianyuan/feisheng-platform';
export const START_LOCAL = 'w-lingjie-mortal/border-town';
export const START_IMMORTAL_DAIS = 'w-lingjie-mojie/feisheng-immortal-dais';
export const WASH_ROOM = WASH_SPIRIT_POOL.room;
export const NIRVANA_ROOM = FANSHENG_NIRVANA.room;
export const MALIANG_ID = 'w-lingjie-mojie/maliang';
export const LEIPENG_ID = 'w-lingjie-wilds/leipeng';

// travel 地標；只在靈界篇掛載後加入 atlas，避免改動舊世界旅遊清單。
export const LINGJIE_LANDMARK_SPECS = Object.freeze([
  ['人族邊陲小鎮', 'w-lingjie-mortal/border-town'], ['邊陲客棧', 'w-lingjie-mortal/border-inn'], ['靈界藥田', 'w-lingjie-mortal/spirit-herb-fields'],
  ['靈泉溪畔', 'w-lingjie-mortal/spirit-spring-creek'], ['青竹林', 'w-lingjie-mortal/village-bamboo-grove'],
  ['世家測靈廳', 'w-lingjie-mortal/clan-root-hall'], ['天淵外門演武場', 'w-lingjie-mortal/tianyuan-outer-yard'],
  ['散修坊市', 'w-lingjie-mortal/outer-rogue-market'], ['青溪藥谷', 'w-lingjie-mortal/qingxi-herb-valley'],
  ['太一門', 'w-lingjie-dajin-sects/taiyi-sun-hall'], ['小極宮', 'w-lingjie-dajin-sects/xiaoji-ice-palace'],
  ['大衍神宗', 'w-lingjie-dajin-sects/dayan-puppet-hall'], ['天魔宗', 'w-lingjie-dajin-sects/tianmo-altar'],
  ['鐵血藥泉', 'w-lingjie-dajin-sects/body-tempering-spring'], ['外門弟子寮', 'w-lingjie-dajin-sects/outer-dormitory'],
  ['低階靈礦洞', 'w-lingjie-mortal/low-spirit-mine'], ['靈獸外圍林', 'w-lingjie-mortal/spirit-beast-woods'],
  ['聚靈試煉塔', 'w-lingjie-mortal/spirit-gathering-tower'], ['外城傳送廣場', 'w-lingjie-mortal/outer-teleport-square'],
  ['靈界飛昇台', 'w-lingjie-tianyuan/feisheng-platform'], ['天淵城', 'w-lingjie-tianyuan/tianyuan-outer-market'],
  ['外城坊市', 'w-lingjie-tianyuan/tianyuan-outer-market'], ['天淵拍賣會', 'w-lingjie-tianyuan/tianyuan-outer-market'],
  ['醉仙茶樓', 'w-lingjie-tianyuan/tianyuan-zuixian-inn'], ['天淵南門', 'w-lingjie-tianyuan/tianyuan-south-gate'],
  ['長老會', 'w-lingjie-tianyuan/tianyuan-elder-hall'], ['天淵傳送大殿', 'w-lingjie-tianyuan/tianyuan-teleport-hall'],
  ['聖島', 'w-lingjie-tianyuan/shengdao-hall'], ['青元山門', 'w-lingjie-tianyuan/qingyuan-mountain-gate'],
  ['萬妖谷', 'w-lingjie-tianling/wanyao-valley'], ['天靈城', 'w-lingjie-tianling/tianling-market'],
  ['天靈聖殿', 'w-lingjie-tianling/tianling-palace'], ['妖血淬體潭', 'w-lingjie-tianling/yaoxue-pool'],
  ['地淵入口', 'w-lingjie-diyuan/diyuan-gate'], ['冥河陰潭', 'w-lingjie-minghe/minghe-bank'],
  ['青冥衛任務殿', 'w-lingjie-tianyuan/qingming-hall'], ['百造閣', 'w-lingjie-tianyuan/baizao-pavilion'],
  ['地淵妖巢', 'w-lingjie-diyuan/diyuan-lair'],
  ['飛靈聖城', 'w-lingjie-feiling/feiling-sacred-city'], ['天鵬聖殿', 'w-lingjie-feiling/tianpeng-hall'],
  ['五光靈台', 'w-lingjie-feiling/wuguang-altar'], ['巨猿演武崖', 'w-lingjie-wilds/juyuan-cliff'],
  ['木族聖樹林', 'w-lingjie-lingzu/muzu-sacred-grove'], ['影族暗市', 'w-lingjie-fengyuan-clans/yingzu-dark-market'],
  ['夜叉鬼淵', 'w-lingjie-fengyuan-clans/yecha-abyss'], ['海王珊瑚殿', 'w-lingjie-fengyuan-clans/jiaochi-coral-hall'],
  ['萬族拍賣會', 'w-lingjie-fengyuan-clans/ten-thousand-auction'], ['萬族議事壇', 'w-lingjie-fengyuan-clans/ten-thousand-council'],
  ['雷鳴大陸', 'w-lingjie-leiming/leiming-continent'], ['雷鳴渡口', 'w-lingjie-leiming/leiming-continent'],
  ['千雷谷', 'w-lingjie-leiming/thousand-thunder-core'], ['天雷宗', 'w-lingjie-leiming/tianlei-temple'],
  ['雷鳴洗靈池', 'w-lingjie-leiming/wash-spirit-pool'], ['洗靈池', 'w-lingjie-leiming/wash-spirit-pool'],
  ['廣寒界殘門', 'w-lingjie-guanghan/guanghan-ruin'], ['廣寒宮遺址', 'w-lingjie-guanghan/guanghan-palace-ruins'],
  ['血天赤原', 'w-lingjie-xuetian/xuetian-crimson-border'], ['血骨門', 'w-lingjie-xuetian/xuegu-main-hall'],
  ['血骨煉血堂', 'w-lingjie-xuetian/xuegu-blood-hall'], ['血煞煉體淵', 'w-lingjie-xuetian/blood-sha-temper-abyss'],
  ['天雲聖城', 'w-lingjie-xuetian/tianyun-sacred-market'], ['晶族聖殿', 'w-lingjie-xuetian/tianyun-crystal-palace'],
  ['赤融火山', 'w-lingjie-xuetian/chirong-volcano'], ['血海靈脈', 'w-lingjie-xuetian/blood-sea-spirit-vein'],
  ['靈境青門', 'w-lingjie-lingzu/lingjing-green-gate'], ['五行靈泉谷', 'w-lingjie-lingzu/five-elements-spring-south'],
  ['化靈閣', 'w-lingjie-lingzu/hualingge'], ['化靈池', 'w-lingjie-lingzu/hualing-pool'],
  ['靈木秘園', 'w-lingjie-lingzu/lingmu-garden'], ['靈石母礦脈', 'w-lingjie-lingzu/spirit-stone-mother-vein'],
  ['靈衛校場', 'w-lingjie-lingzu/lingwei-drill-ground'], ['靈皇外殿', 'w-lingjie-lingzu/linghuang-outer-hall'],
  ['玄天靈樹', 'w-lingjie-lingzu/xuantian-tree-foot'], ['玄天祭壇', 'w-lingjie-lingzu/xuantian-altar'],
  ['蠻荒界域', 'w-lingjie-wilds/wilds-border'], ['八荒山外圍', 'w-lingjie-wilds/bahuang-foothills'],
  ['蠻荒集市', 'w-lingjie-wilds/wilds-market-camp'], ['蠻荒毒沼', 'w-lingjie-wilds/miasma-swamp-deep'],
  ['天狼古原', 'w-lingjie-wilds/tianlang-plains-south'], ['八荒山腳', 'w-lingjie-wilds/bahuang-foothill-gate'],
  ['真靈王殿', 'w-lingjie-wilds/bahuang-zhenling-palace'], ['八荒山真靈王殿', 'w-lingjie-wilds/bahuang-zhenling-palace'],
  ['真靈血池', 'w-lingjie-wilds/zhenling-blood-pool'], ['雷鵬古巢', 'w-lingjie-wilds/leipeng-nest'],
  ['上古真靈禁地', 'w-lingjie-wilds/ancient-zhenling-forbidden'], ['蠻荒古傳送壇', 'w-lingjie-wilds/wilds-ancient-altar'],
  ['跨族集結營', 'w-lingjie-wilds/cross-clan-camp'], ['神識秘境', 'w-lingjie-wilds/shenshi-sanctum'],
  ['魔劫前線', 'w-lingjie-mojie/majie-frontline'], ['魔界聖域', 'w-lingjie-mojie/nirvana-palace'],
  ['聯軍補給營', 'w-lingjie-mojie/allied-supply-camp'], ['魔金山脈', 'w-lingjie-mojie/demon-gold-deep'],
  ['洗煞池', 'w-lingjie-mojie/sha-temper-pool'], ['六極魔壇', 'w-lingjie-mojie/six-extremes-altar'],
  ['血光魔海', 'w-lingjie-mojie/blood-light-sea'], ['涅槃聖祖前殿', 'w-lingjie-mojie/nirvana-front-hall'],
  ['涅槃始祖殿', 'w-lingjie-mojie/nirvana-palace'], ['寶花始祖行宮', 'w-lingjie-mojie/baohua-palace'],
  ['元魘始祖魔域', 'w-lingjie-mojie/yuanyan-domain'], ['人族青元宮', 'w-lingjie-tianyuan/qingyuan-palace'],
  ['青元宮', 'w-lingjie-tianyuan/qingyuan-palace'], ['靈皇聖殿', 'w-lingjie-lingzu/linghuang-temple'],
  ['風元血祭祭壇', 'w-lingjie-mojie/fengyuan-blood-altar'], ['血祭祭壇', 'w-lingjie-mojie/fengyuan-blood-altar'],
  ['飛昇仙界接引台', 'w-lingjie-mojie/feisheng-immortal-dais'], ['接引台', 'w-lingjie-mojie/feisheng-immortal-dais'],
]);
export const LINGJIE_AREA_SPECS = Object.freeze(LINGJIE_BLOCKS.map((b) => Object.freeze({ zone: b.zone, levels: b.levels, how: b.desc })));

export const LINGJIE_ORIGINS = Object.freeze({
  import: {
    id: 'ascend_import', playerOrigin: 'fanren-import', menuNo: 4, name: '本傳飛昇匯入檔',
    level: 'L987–L1110（原樣繼承本傳化神等級）', start: START_ASCENDED,
    assets: '驗證 HMAC 飛昇玉簡，全額繼承靈根、掌天瓶、青竹蜂雲劍、法寶、傀儡、靈獸、神識海、真靈古羽／殘片與丹武印記；下界舊武學剝離為永久被動「下界武道真意（初入靈界神識／體魄 +5%）」。',
    summary: '本傳飛昇匯入檔｜L987–L1110｜靈界飛昇台｜驗證 HMAC 後全額繼承本傳資產，下界武道真意 +5%。',
  },
  ascended: {
    id: 'ascend_new', playerOrigin: 'fanren-ascended', menuNo: 5, name: '預設飛昇新檔',
    level: 'L987（化神初期）', start: START_ASCENDED,
    assets: '免玩本傳直入靈界主線；自選五行真靈根或風／雷／冰／暗異靈根，配發標準化神過渡套裝、基礎本命飛劍與 1 具標準銀罡傀儡；本傳限定異寶可於天淵城拍賣會／地淵秘境以同階靈寶替代。',
    summary: '預設飛昇新檔｜L987 化神初期｜靈界飛昇台｜自選靈根、化神過渡套裝、基礎本命飛劍與標準銀罡傀儡。',
  },
  local: {
    id: 'ascend_local', playerOrigin: 'fanren-mortal', menuNo: 6, name: '靈界本土凡人檔',
    level: 'L1（靈界普通人）', start: START_LOCAL,
    assets: '人族邊陲小鎮出生，從零體驗純血修仙；靈界靈氣 3x–5x 加速修煉，經世家測靈廳／天淵外門養成，於 L987 化神初期與飛昇路線 100% 匯流。',
    summary: '靈界本土凡人檔｜L1 凡人｜人族邊陲小鎮｜靈界靈氣 3x–5x 加速修煉，L987 與飛昇線匯流。',
  },
  // v119 三界登入開局：人界與仙界起點（共用同一跨界存檔架構，支援向上飛昇與向下位面壓制）。
  renjie: {
    id: 'renjie_start', playerOrigin: 'fanren-renjie', menuNo: 1, name: '人界開局（經典三部曲）',
    level: 'L1（凡人／練氣初期）', start: 'w-renjie-jingzhou/qixuan-outer-court',
    assets: '越國・鏡州七玄門外院起步；初始附掌天瓶（綠液態）、入門乾糧水袋，神手谷即得首位跟班曲魂；完整歷練人界（L1–L1110）→ 空間節點飛昇靈界 → 大乘渡劫飛昇仙界。',
    summary: '人界開局｜L1 凡人｜七玄門外院｜掌天瓶（綠液態）、乾糧水袋與跟班曲魂。',
  },
  xian: {
    id: 'xian_start', playerOrigin: 'fanren-xianjie', menuNo: 7, name: '仙界開局（真仙直通）',
    level: 'L2027（真仙初期）', start: 'w-xianjie-linghuan/luopo-valley',
    assets: '靈寰界・落魄山谷起步；預設攜帶掌天瓶（仙界解封態）、基礎青竹蜂雲劍、300 仙元石與初始無常盟線索（面具）。可隨時 travel plane 降臨人／靈界補完機緣。',
    summary: '仙界開局｜L2027 真仙初期｜靈寰界落魄山谷｜掌天瓶解封態、青竹蜂雲劍、300 仙元石與無常盟面具。',
  },
});
export const ORIGINS_LINGJIE = LINGJIE_ORIGINS;
export const FANREN_MUD_ORIGINS = LINGJIE_ORIGINS;

export const LINGJIE_HINTS = Object.freeze({
  lingjie_jingzhe: '【靈界靈氣充沛】天地元氣濃郁得近乎實質！《驚蟄十二變》已解鎖：輸入 {HIY}blood list{NOR} 檢視已收集真靈精血，戰鬥中輸入 {HIY}transform <真靈名>{NOR}（例：transform 五色孔雀）展開完整神獸法相；transform off 可收法相。',
  lingjie_wash: '【雷鳴大陸・洗靈池】洗靈池可以真靈精血提純主靈根（純度 +8%），或額外覺醒 1 種副異靈根（風／雷／冰／暗，終身一次）。輸入 {HIY}wash{NOR} 查看池畔說明；wash purify 提純、wash awaken 風 覺醒副靈根。偽靈根於大乘後期（L1688+）可倚副靈根反超。',
  lingjie_maliang: '【風元血祭・戰前整備】血祭魔王馬良乃真仙下界，血祭護盾極厚！出戰前確認：① 已習並激發《辟邪神雷》破血祭護盾（青元宮本脈）；② 三槽化身部署蟹道人／天煞魔屍／五子同心魔（以魔匣／魔幡操縱的 deploy 實體，五魔合擊）；③ 出戰靈獸位換上火須子（L1688+）；④ 神識海寄宿魔光（L1688+，免疫幻術並破馬良血祭法陣 +25%）；⑤ 六格法寶輪盤四寶齊出與驚蟄十二變法相就緒。',
    lingjie_feisheng: '你已立於靈界大乘巔峰（L2026）！仙界篇已開啟（L2027–L4599）：渡飛昇雷劫入真仙，踏入仙界十六大板塊；所有真靈血脈、法寶與破境底蘊皆可帶入仙界。',
  lingjie_started: '【靈界篇 v1.30 浩瀚靈界】你已踏入獨立續作 fanren-mud：14 大板塊 315 房、22 可拜師門派、99 位模擬玩家、L1–L2026 六章主線。輸入 lingjie 看狀態、guide sects 看勢力、body 看法體雙修、temper 淬體、reset 重置回起點；map 面板可切換靈界總覽圖。',
});

export const MALIANG_CHECKLIST = Object.freeze([
  '辟邪神雷：已習並激發（破血祭護盾；雷鵬法相再 +25%）',
  '三槽化身：蟹道人／天煞魔屍／五子同心魔（三槽各自獨立、同一單位不可重複；五子以魔匣／魔幡操縱只佔 1 槽，由實體自行五魔合擊）',
  '出戰靈獸：火須子（L1688+）火道煉器神火支援',
  '神識海寄宿：魔光（L1688+；免疫幻術、對魔族與馬良血祭法陣破防 +25%）',
  '法寶輪盤：六格、四寶齊出（大乘 L1688+）；本命青竹蜂雲劍＋第二本命槽玄天靈寶',
  '驚蟄十二變與梵聖真魔功涅槃三變：至少展開一種真靈法相並補全三頭六臂',
]);

const SHORT = (id) => String(id || '').split('/').pop();
const KEY = (norm) => String(norm || '').toLowerCase();
const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
const asInt = (n, d = 0) => (Number.isFinite(Number(n)) ? Math.round(Number(n)) : d);

function normOrigin(value) {
  const raw = String(value ?? '').trim();
  const low = raw.toLowerCase();
  if (['import', 'ascend_import', 'ascend-import', 'fanren-import', '匯入', '飞升汇入', '本傳飛昇匯入檔', '本传飞升汇入档'].includes(low)) return 'import';
  if (['new', 'ascended', 'ascend_new', 'ascend-new', 'fanren-ascended', 'fanren-new', '預設飛昇', '预设飞升', '預設飛昇新檔'].includes(low)) return 'ascended';
  if (['local', 'mortal', 'local_mortal', 'ascend_local', 'ascend-local', 'fanren-mortal', '凡人', '本土', '靈界本土凡人檔'].includes(low)) return 'local';
  if (['renjie', 'renjie_start', 'renjie-start', 'fanren-renjie', 'human', '人界', '人界開局', '人界开局', '經典三部曲'].includes(low)) return 'renjie';
  if (['xian', 'xianjie', 'xian_start', 'xian-start', 'fanren-xianjie', 'immortal', '仙界', '仙界開局', '仙界开局', '真仙直通'].includes(low)) return 'xian';
  return null;
}

function topicMatches(topic, pattern) {
  const t = String(topic || '').trim();
  const tl = t.toLowerCase();
  return String(pattern || '').split('|').some((k) => {
    const kk = k.trim();
    return kk && (kk === t || kk.toLowerCase() === tl);
  });
}

const lingjieDaemon = {
  LINGJIE_ORIGINS,
  LINGJIE_HINTS,
  MALIANG_CHECKLIST,
  world: null,

  init(world) {
    this.world = world;
    // 1) 把靈界提示併入 guide.hints（舊提示完全保留）。
    const G = world.d.guide;
    if (G) {
      Object.assign(G.hints, LINGJIE_HINTS);
      if (!G.__lingjieHintsWrapped) {
        const origHints = G.checkHints;
        G.checkHints = function (p) {
          const a = origHints.call(this, p) || [];
          let b = [];
          try { b = world.d.lingjie?.checkHints?.(p) || []; } catch (err) { swallow('lingjie.init', err); b = []; }
          return [...new Set([...a, ...b])];
        };
        const origEnter = G.onEnterRoom;
        G.onEnterRoom = function (l, target) {
          const a = origEnter.call(this, l, target) || [];
          let b = [];
          try { b = world.d.lingjie?.onEnterRoom?.(l, target) || []; } catch (err) { swallow('lingjie.init', err); b = []; }
          return [...new Set([...a, ...b])];
        };
        G.__lingjieHintsWrapped = true;
      }
    }
    // 2) 靈界動態問答（涅槃三變）優先於一般 story；若剛好是進行中主線的 ask 步驟，
    //    學習效果照樣生效但回傳 false，讓 story 正常推進並顯示該步 done 文案。
    const story = world.d.story;
    if (story?.onAsk && !story.__lingjieAskWrapped) {
      const prev = story.onAsk;
      story.onAsk = function (p, npc, topic) {
        try { if (world.d.lingjie?.onAsk?.(p, npc, topic)) return true; } catch (err) { swallow('lingjie.init', err); /* 動態問答失敗退回 */ }
        return prev.call(this, p, npc, topic);
      };
      story.__lingjieAskWrapped = true;
    }
    // 3) 突破：v111 統一 9 階破境已併入 cultivate.breakthrough（靈界／人界共用入口，按玩家分流）；
    // 不再另套 lingjie.breakthrough 檢查，避免兩套境界系統打架。
    const cult = world.d.cultivate;
    if (cult?.breakthrough) cult.__lingjieBreakthroughWrapped = true;
    // 4) 擊殺通知：記錄終局魔王／雷鵬擊殺，供接引台與後續系統使用。
    const combat = world.d.combat;
    if (combat?.die && !combat.__lingjieDieWrapped) {
      const origDie = combat.die;
      combat.die = function (t, killer) {
        const r = origDie.call(this, t, killer);
        try { world.d.lingjie?.onKill?.(killer, t); } catch (err) { swallow('lingjie.init', err); /* 記錄失敗不影響戰鬥 */ }
        return r;
      };
      combat.__lingjieDieWrapped = true;
    }
  },

  // fanren.ensure 最後呼叫：只補新欄位，不把舊玩家變成靈界玩家。
  augment(p, f) {
    if (!f || typeof f !== 'object') return f;
    if (!f.fabao || typeof f.fabao !== 'object') return f;
    if (f.fabao.natal2 === undefined) f.fabao.natal2 = null;
    if (f.root && typeof f.root === 'object' && !Array.isArray(f.root.laws)) f.root.laws = [];
    if (!f.lingjie || typeof f.lingjie !== 'object' || Array.isArray(f.lingjie)) {
      f.lingjie = {
        active: false, installed: true, origin: null, bloods: {}, alternates: {},
        activeForm: null, activeAlternate: null, secondaryRoot: null,
        nirvana: 0, nirvanaThree: false, fanshengNirvana: null,
        legacyPassive: null, legacyMarks: [], keptTitle: null, laws: [],
        maliangSlain: false, leipengSlain: false,
      };
    }
    const s = f.lingjie;
    s.installed = true;
    if (!s.bloods || typeof s.bloods !== 'object' || Array.isArray(s.bloods)) s.bloods = {};
    if (!s.alternates || typeof s.alternates !== 'object' || Array.isArray(s.alternates)) s.alternates = {};
    if (!Array.isArray(s.legacyMarks)) s.legacyMarks = [];
    if (!Array.isArray(s.laws)) s.laws = [];
    if (!Array.isArray(s.spiritLaws)) s.spiritLaws = [];
    if (!s.saga || typeof s.saga !== 'object' || Array.isArray(s.saga)) s.saga = this.sagaDefault();
    else for (const [k, v] of Object.entries(this.sagaDefault())) if (s.saga[k] === undefined) s.saga[k] = (v && typeof v === 'object') ? {} : v;
    if (!s.abyss || typeof s.abyss !== 'object' || Array.isArray(s.abyss)) s.abyss = this.abyssDefault();
    else for (const [k, v] of Object.entries(this.abyssDefault())) if (s.abyss[k] === undefined) s.abyss[k] = (v && typeof v === 'object') ? {} : v;
    if (s.activeForm && !resolveJingzheForm(s.activeForm)) s.activeForm = null;
    if (s.activeAlternate && !resolveJingzheAlternate(s.activeAlternate)) s.activeAlternate = null;
    if (s.active) p.realmMode = 'lingjie';
    return f;
  },

  ensureState(p) {
    if (!p || typeof p !== 'object') return null;
    const F = this.world?.d?.fanren;
    if (!F) return null;
    const f = F.ensure(p);
    const s = f?.lingjie || null;
    if (s?.active) {
      try { this.syncSaga(p, s); } catch (err) { swallow('lingjie.ensureState', err); /* 劇情同步失敗不影響主流程 */ }
    }
    return s;
  },

  isSequelOrigin(origin) {
    return ['fanren-import', 'fanren-ascended', 'fanren-mortal', 'fanren-renjie', 'fanren-xianjie'].includes(String(origin || ''));
  },

  originKeyOf(p) {
    if (!p) return null;
    return this.ensureState(p)?.origin || null;
  },

  originOf(p) {
    const k = this.originKeyOf(p);
    return k ? LINGJIE_ORIGINS[k] : null;
  },

  isActive(p) {
    return !!p?.fanren?.lingjie?.active;
  },

  originTableText() {
    return [
      '╔══════════════ 《凡人修仙傳・靈界篇》三種開局出身比較 ══════════════╗',
      '  1) 本傳飛昇匯入檔｜L987–L1110（原樣繼承）｜起點：靈界飛昇台',
      '     驗證 HMAC-SHA256 飛昇玉簡，全額繼承靈根、掌天瓶、本命青竹蜂雲劍、虛天鼎／風雷翅／元磁／乾藍冰焰、天煞魔屍／五子同心魔／銀罡傀儡、噬金蟲／啼魂獸／豹麟獸／銀月／大衍神念、真靈古羽殘片與武道金丹／佛道舍利。',
      '     下界舊武學優雅剝離，轉永久被動「下界武道真意（初入靈界神識／體魄 +5%）」。',
      '  2) 預設飛昇新檔｜L987 化神初期｜起點：靈界飛昇台',
      '     免玩本傳直入靈界主線；自選五行（zhen）或風／雷／冰／暗異靈根，配發標準化神過渡套裝、基礎本命飛劍與 1 具標準銀罡傀儡；天淵城拍賣會／地淵秘境可用同階靈寶替代本傳限定異寶。',
      '  3) 靈界本土凡人檔｜L1 靈界普通人｜起點：人族邊陲小鎮',
      '     從零體驗純血修仙；享靈界靈氣 3x–5x 加速修煉與本地世家／天淵外門養成，於 L987 化神初期與飛昇路線 100% 匯流。',
      '╚═════════════════════════════════════════════════════════════════╝',
      '指令：lingjie start new [root]｜lingjie start local [root]｜ascend import <飛昇玉簡JSON>；創角時輸入 4／5／6 亦可選三種出身。',
    ].join('\n') + '\n';
  },

  // ── 延遲安裝：8 大板塊 168 房、22 派、99 位靈界模擬玩家、6 大主線 ----------
  install() {
    const w = this.world;
    if (!w || w.lingjieInstalled) return false;
    w.lingjieInstalled = true;
    // 22 派新內功／家族（另含寶花、元魘兩支內功）；只在靈界載入後才併入舊世界 FAMILIES。
    const skillsObj = w.content?.skills;
    if (skillsObj) Object.assign(skillsObj, LINGJIE_SECT_FORCES);
    if (skillsObj) installLingjieArts(skillsObj);
    installLingjieArtItems(w);
    Object.assign(FAMILIES, LINGJIE_SECT_FAMILIES);
    // v110：通天靈寶原型須先於 resetZone（NPC 出生即會裝備 weapon 原型）註冊；
    // 掛載後再呼叫一次以補上首領掉落來源。
    installLingjieTreasures(w);
    const mounted = [];
    for (const zone of LINGJIE_ZONES) {
      if (w.zones.has(zone.id)) continue;
      if (w.content?.zones && !w.content.zones.includes(zone)) w.content.zones.push(zone);
      w.mountZone(zone, { reset: false });
      mounted.push(zone);
    }
    for (const zone of mounted) w.resetZone(w.zones.get(zone.id));
    // 靈界分級裝備掉落：註冊靈界法器／防具／飾品原型，並依靈界境界帶分配給靈界可擊殺怪與首領。
    installLingjieLoot(w);
    // v109：七階突破丹原型、坊市販售與同帶首領掉落（否則純靈界突破流程缺材料卡死）。
    installLingjieBreakthrough(w);
    // v110：21 件原著通天靈寶／玄天之寶可裝備原型，並把玄天斬靈劍升格為終局神兵（含首領掉落來源）。
    installLingjieTreasures(w);
    // v1.26：12 大板塊正名與擴容；所有被搬房保留原 zone 舊 full id 作為 roomAliases（舊存檔 savedLocation／舊指令相容）。
    if (!w.roomAliases) w.roomAliases = new Map();
    for (const [full, targetZone] of Object.entries(LINGJIE_ROOM_MOVES)) {
      const [srcZone, local] = full.split('/');
      const dest = `${targetZone}/${local}`;
      if (srcZone && w.rooms.has(dest)) w.roomAliases.set(full, dest);
    }
    // 舊世界若已讀過 story.lines，快取只含舊區；掛載靈界後清快取，4 條主線才會被 story/quest/ui 看到。
    // v130：被搬房的 full id 改變，但 body.js 淬體聖地以 room.protoId 對照原 full id；保留舊 id 供聖地查表。
    for (const [oldFull, newFull] of [
      ['w-lingjie-mortal/body-tempering-spring', 'w-lingjie-dajin-sects/body-tempering-spring'],
      ['w-lingjie-mortal/tianmo-altar', 'w-lingjie-dajin-sects/tianmo-altar'],
      ['w-lingjie-tianyuan/yaoxue-pool', 'w-lingjie-tianling/yaoxue-pool'],
    ]) {
      const r = w.rooms.get(newFull);
      if (r) r.protoId = oldFull;
    }
    if (w.d.story) w.d.story.cache = null;
    // 導航地標：讓 travel 靈界地名可用（不影響舊世界既有 landmarks）。
    try {
      for (const [nm, rid] of LINGJIE_LANDMARK_SPECS) if (!LANDMARKS.some(([n]) => n === nm)) LANDMARKS.push([nm, rid]);
      for (const a of LINGJIE_AREA_SPECS) if (!AREAS.some((x) => x.zone === a.zone)) AREAS.push(a);
    } catch (err) { swallow('lingjie.install', err); /* 導航可選 */ }
    w.lingjieSimSects = LINGJIE_SIM_SECTS;
    this.installSimProtos();
    w.lingjieInstalled = true;
    w.lingjieRoomCount = LINGJIE_ZONES.reduce((n, z) => n + Object.keys(z.rooms).length, 0);
    try { w.d.sim?.spawnAll(); } catch (err) { swallow('lingjie.install', err); /* sim 缺省不影響世界掛載 */ }
    return true;
  },

  installSimProtos() {
    const w = this.world;
    if (!w?.protos) return;
    for (const s of LINGJIE_SIM_SECTS) {
      const special = {
        [s.force]: 10,
        ...Object.fromEntries([...new Set([...(s.arts || []), ...Object.values(s.extra || {})])].map((sp) => [sp, 10])),
      };
      const enable = { force: s.force, ...(s.extra || {}) };
      for (const m of s.members) {
        const id = `sim/${s.id}-${m.key}`;
        const proto = {
          name: m.name, title: `〔模擬玩家〕${s.name}弟子`,
          ids: [m.eng.toLowerCase(), m.name, `${m.eng.toLowerCase()} sim`, 'sim', '模擬玩家'],
          desc: `一位${s.name}的${m.gender === 'female' ? '女' : ''}弟子，行走靈界四方歷練；身上帶有本派信物與秘笈，說不定還有真靈精血。`,
          gender: m.gender, level: 10,
          skills: { force: 10, dodge: 10, parry: 10, [s.cat]: 10, ...special },
          enable, weapon: s.weapon, wear: s.wear || ['common/robe'],
          attackMsgs: [
            `$N使出${s.name}的鎮派招式，靈光直取$n的$l！`,
            `$N身形一晃，一招${s.name}絕學攻向$n的$l。`,
            `$N運起本門內功，掌風與靈光同時掃向$n的$l！`,
          ],
          drops: [
            ...(s.manual ? [{ item: s.manual, chance: 0.2 }] : []),
            ...(s.bonusDrops || []),
            { item: 'common/salve', chance: 0.4 },
            { item: 'common/neili-pill', chance: 0.25 },
            { item: 'common/dry-ration', chance: 0.3 },
          ],
          flags: ['sim', 'lingjie'], _lingjie: true, sim: { sect: s.id, member: m.key },
          id, kind: 'npc', zone: 'sim',
        };
        if (!w.protos.has(id)) w.protos.set(id, proto);
      }
    }
  },

  _resetSequel(p, key) {
    const F = this.world.d.fanren;
    const f = F.ensure(p);
    f.lingjie = {
      active: true, installed: true, origin: key, originId: LINGJIE_ORIGINS[key].id,
      playerOrigin: LINGJIE_ORIGINS[key].playerOrigin, startedAt: this.world.pulses || 0,
      bloods: {}, alternates: {}, activeForm: null, activeAlternate: null,
      secondaryRoot: null, nirvana: 0, nirvanaThree: false, fanshengNirvana: null,
      legacyPassive: null, legacyMarks: [], keptTitle: null, laws: [], spiritLaws: [],
      inherited: null, maliangSlain: false, leipengSlain: false,
      saga: this.sagaDefault(),
      abyss: this.abyssDefault(),
    };
    f.slots = [null, null, null];
    f.avatarMode = '攻伐';
    f.pets = { active: null, sea: [] };
    f.fabao = {
      natal: { ...NATAL }, natal2: null, wheel: [], owned: [], auto: false, autoOrder: [],
    };
    f.root = null; f.rootId = null; f.linggen = null;
    f.bottle = { liquid: 0, lastPulse: this.world.pulses || 0 };
    f.lingjie = f.lingjie;
    p.realmMode = 'lingjie';
    p.origin = LINGJIE_ORIGINS[key].playerOrigin;
    p.leapfrogClaimed = {};
    p.breakthroughBonus = 0;
    p.quests ||= { main: { step: 0, progress: {} }, sect: null, bounty: null, done: [] };
    p.quests.lines ||= {};
    p.quests.linesDone ||= [];
    // v2.1 法體雙修：新開局兩軌都由 L1 凡胎開始，法修軌隨後由 setLevel 設定。
    if (this.world.d.body) f.body = { tiLevel: 1, faLevel: 1, temperCount: 0, temperPoints: 0, temperedFabao: 0, bigu: false, stance: 'dual' };
    return { f, s: f.lingjie };
  },

  _ascendedBody(p) {
    const F = this.world.d.fanren;
    p.realm = 5;
    p.skills = { force: 240, sword: 240, dodge: 200, parry: 200, literate: 120 };
    p.maxNeiliBase = 6000;
    p.exp = Math.max(Number(p.exp) || 0, 0);
    p.pot = Math.max(Number(p.pot) || 0, 0);
    p.food = p.maxFood; p.water = p.maxWater;
    p.hp = p.maxHp; p.jing = p.maxJing; p.neili = p.maxNeili;
    return F;
  },

  _equipGear(p, items) {
    for (const it of items) {
      if (!it?.armor?.slot) continue;
      it.equipped = it.armor.slot;
      p.equip[it.armor.slot] = it;
    }
  },

  _setRoot(f, choice, purity = 100) {
    const entry = typeof choice === 'object' && choice ? choice : resolveRootEntry(choice);
    if (!entry) return null;
    f.root = { id: entry.id, name: entry.name, rate: entry.rate, type: entry.type, desc: entry.desc, purity, laws: [] };
    f.rootId = entry.id;
    f.linggen = f.root;
    return f.root;
  },

  // login.initNewPlayer 與三個 start 入口共用。
  initializePlayer(p, playerOrigin, opts = {}) {
    const key = normOrigin(playerOrigin);
    if (!key) return { ok: false, error: `未知的靈界出身：${playerOrigin}` };
    this.install();
    const { f, s } = this._resetSequel(p, key);
    const F = this.world.d.fanren;
    let msg = '';
    if (key === 'ascended') {
      this._ascendedBody(p);
      F.setLevel(p, 987);
      p.level = 987;
      const root = resolveRootEntry(opts.root) || resolveRootEntry('zhen');
      this._setRoot(f, root, 100);
      f.bottle = { liquid: 5, lastPulse: this.world.pulses || 0 };
      f.fabao.natal = { name: '基礎本命飛劍', count: 1, temper: 1, unlocked: true, dageng: false, bixie: false };
      const T = 'w-lingjie-tianyuan/';
      const items = [
        F.grantItem(p, `${T}huashen-robe`)[0],
        F.grantItem(p, `${T}huashen-crown`)[0],
        F.grantItem(p, `${T}huashen-boots`)[0],
        F.grantItem(p, `${T}huashen-belt`)[0],
        F.grantItem(p, `${T}huashen-sword`)[0],
        F.grantItem(p, `${T}yingang-lingxin`)[0],
      ].filter(Boolean);
      this._equipGear(p, items);
      const sword = items.find((it) => it.protoId?.endsWith('/huashen-sword'));
      if (sword) { sword.equipped = 'weapon'; p.equip.weapon = sword; }
      // 飛昇者亦配給靈界飲食，免剛落地就餓渴。
      F.grantItem(p, 'w-lingjie-mortal/lingmi-cake', 2);
      F.grantItem(p, 'w-lingjie-mortal/lingquan-gourd', 1);
      f.slots[0] = { unit: 'yinguang-kuilei', id: 'yinguang-kuilei', name: '銀罡傀儡', hp: 7000, maxHp: 7000 };
      p.gold = Math.max(Number(p.gold) || 0, 8000);
      p.startRoom = START_ASCENDED;
      p.recall = START_ASCENDED;
      s.startingGift = { root: root.id, set: ['化神過渡法袍', '化神過渡玉冠', '化神過渡雲靴', '化神過渡靈帶'], natal: '基礎本命飛劍', puppet: '銀罡傀儡' };
      msg = `\n{HIM}◆ 《凡人修仙傳・靈界篇》預設飛昇新檔 ◆{NOR}\n你自靈界飛昇台睜開眼，化神靈力在經脈中流轉；靈根【${root.name}】與過渡裝備、本命飛劍、銀罡傀儡已配發。\n`;
    } else if (key === 'local') {
      F.setLevel(p, 1);
      p.level = 1; p.realm = 0;
      p.skills = { force: 1, sword: 1, dodge: 1, parry: 1, literate: 1 };
      p.maxNeiliBase = 100;
      p.exp = 0; p.pot = 0; p.gold = 300;
      f.bottle = { liquid: 0, lastPulse: this.world.pulses || 0 };
      f.fabao.natal = { name: '青竹蜂雲劍', count: 1, temper: 0, unlocked: false, dageng: false, bixie: false };
      if (opts.root) this._setRoot(f, resolveRootEntry(opts.root), 100);
      // v2.1 生存閉環：凡人生來就有靈米餅、裝滿的靈泉葫蘆、粗布麻衣、桃木劍、辟穀丹、凡階淬體藥散與低階妖血。
      const starter = [
        ['w-lingjie-mortal/lingmi-cake', 2], ['w-lingjie-mortal/lingquan-gourd', 1],
        ['w-lingjie-mortal/rough-linen-robe', 1], ['w-lingjie-mortal/peach-wood-sword', 1],
        ['w-lingjie-mortal/bigu-pill', 1], ['w-lingjie-mortal/mortal-temper-powder', 2],
        ['w-lingjie-mortal/low-demon-blood', 1],
      ];
      for (const [id, n] of starter) {
        const got = F.grantItem(p, id, n);
        for (const it of got) {
          if (it.armor) { it.equipped = it.armor.slot; p.equip[it.armor.slot] = it; }
          if (it.weapon) { it.equipped = 'weapon'; p.equip.weapon = it; }
        }
      }
      p.food = p.maxFood;
      p.water = p.maxWater;
      p.startRoom = START_LOCAL;
      p.recall = START_LOCAL;
      s.cultivationBoost = { min: 3, max: 5 };
      msg = `\n{HIM}◆ 《凡人修仙傳・靈界篇》靈界本土凡人檔 ◆{NOR}\n人族邊陲小鎮晨霧未散，你推門而出，行囊裡的乾糧、水葫蘆與桃木劍已備妥。\n`;
    } else if (key === 'renjie') {
      // v119 人界開局（經典三部曲）：越國七玄門外院 L1，掌天瓶綠液態、乾糧水袋與曲魂。
      this.installRenjie();
      F.setLevel(p, 1);
      p.level = 1; p.realm = 0;
      p.skills = { force: 1, sword: 1, dodge: 1, parry: 1, literate: 1 };
      p.maxNeiliBase = 100;
      p.exp = 0; p.pot = 0; p.gold = 200;
      f.bottle = { liquid: 1, lastPulse: this.world.pulses || 0 };
      f.fabao.natal = { name: '青竹蜂雲劍', count: 1, temper: 0, unlocked: false, dageng: false, bixie: false };
      if (opts.root) this._setRoot(f, resolveRootEntry(opts.root), 100);
      for (const [id, n] of [['w-lingjie-mortal/lingmi-cake', 2], ['w-lingjie-mortal/lingquan-gourd', 1], ['w-lingjie-mortal/rough-linen-robe', 1], ['w-lingjie-mortal/peach-wood-sword', 1]]) {
        const got = F.grantItem(p, id, n);
        for (const it of got) {
          if (it.armor) { it.equipped = it.armor.slot; p.equip[it.armor.slot] = it; }
          if (it.weapon) { it.equipped = 'weapon'; p.equip.weapon = it; }
        }
      }
      p.food = p.maxFood; p.water = p.maxWater;
      try {
        this.world.d.renjie?.ensure?.(p);
        const qh = this.world.d.renjie?.quhunInfo?.(p) || { name: '曲魂', maxHp: 800 };
        f.slots[0] = { unit: 'quhun', id: 'quhun', name: qh.name, hp: qh.maxHp, maxHp: qh.maxHp };
      } catch (err) { swallow('lingjie.initializePlayer', err); /* 曲魂選配 */ }
      p.startRoom = 'w-renjie-jingzhou/qixuan-outer-court';
      p.recall = p.startRoom;
      s.startingGift = { origin: 'renjie', bottle: 'green', puppet: 'quhun' };
      msg = '\n{HIM}◆ 《凡人修仙傳》人界開局（經典三部曲）◆{NOR}\n越國・鏡州七玄門外院晨鐘初響，你身懷掌天瓶，鐵屍曲魂隨行。\n';
    } else if (key === 'xian') {
      // v119 仙界開局（真仙直通）：靈寰界落魄山谷 L2027，掌天瓶解封態、基礎青竹蜂雲劍、300 仙元石與無常盟線索。
      this.installXianjie();
      this._ascendedBody(p);
      F.setLevel(p, 2027);
      p.level = 2027;
      const xroot = resolveRootEntry(opts.root) || resolveRootEntry('zhen');
      this._setRoot(f, xroot, 100);
      f.bottle = { liquid: 5, lastPulse: this.world.pulses || 0 };
      f.fabao.natal = { name: '青竹蜂雲劍', count: 1, temper: 3, unlocked: true, dageng: false, bixie: false };
      const xs = this.xianState(p);
      xs.plane = 'xianjie'; xs.trueImmortal = true;
      xs.xianqiao = Math.max(36, Number(xs.xianqiao) || 0);
      xs.xuankong = Math.max(360, Number(xs.xuankong) || 0);
      xs.xianyuanShi = 300;
      p.gold = Math.max(Number(p.gold) || 0, 5000);
      for (const id of ['xian/zhangtianping-unsealed', 'xian/qingzhufengyun-jian', 'xian/wuchang-mask']) F.grantItem(p, id, 1);
      F.grantItem(p, 'w-lingjie-mortal/lingmi-cake', 3);
      F.grantItem(p, 'w-lingjie-mortal/lingquan-gourd', 1);
      const xsword = (p.inv || []).find((it) => String(it.protoId || '') === 'xian/qingzhufengyun-jian');
      if (xsword) { xsword.equipped = 'weapon'; p.equip.weapon = xsword; }
      p.startRoom = 'w-xianjie-linghuan/luopo-valley';
      p.recall = p.startRoom;
      s.startingGift = { origin: 'xian', realm: '真仙初期 L2027', xianyuanShi: 300, mask: true };
      msg = '\n{HIM}◆ 《凡人修仙傳・仙界篇》仙界開局（真仙直通）◆{NOR}\n靈寰界落魄山谷寒霧未散，你自失憶中甦醒，青竹蜂雲劍在握。\n';
    } else {
      // 匯入會在 Session 收到玉簡後呼叫 importJade；此處只做最小待匯入初始化。
      p.gold = Math.max(Number(p.gold) || 0, 1000);
      // 待匯入狀態的主等級基準 L1（從前由 body.syncMain 順手寫入；體修已不覆寫主等級，改在此明設）。
      p.level = 1;
      p.startRoom = START_ASCENDED;
      p.recall = START_ASCENDED;
      f.lingjie.active = false;
      p.realmMode = null;
      msg = '';
    }
    p.hp = p.maxHp; p.jing = p.maxJing; p.neili = p.maxNeili;
    p.food = p.maxFood; p.water = p.maxWater;
    if (this.world.d.body) { try { this.world.d.body.ensure(p); this.world.d.body.syncMain(p); } catch (err) { swallow('lingjie.initializePlayer', err); /* 法體選配 */ } }
    if (msg) p.pendingIntro = msg + this.startSummary(p);
    return { ok: true, key, message: msg, state: s };
  },

  startSummary(p) {
    const s = this.ensureState(p);
    if (!s?.active) return '';
    const o = LINGJIE_ORIGINS[s.origin];
    const root = this.world.d.fanren.rootOf(p);
    const L = this.world.d.fanren.levelOf(p);
    // v124：依實際出身／位面輸出開局摘要（人界／靈界／仙界），不再一律寫「靈界篇開局完成」。
    const plane = s.origin === 'renjie' ? 'renjie' : s.origin === 'xian' ? 'xianjie' : 'lingjie';
    const planeName = { renjie: '人界篇', lingjie: '靈界篇', xianjie: '仙界篇' }[plane];
    const startTxt = this.world.room(p.startRoom || o?.start)?.name || o?.start || '未知起點';
    const rootHint = plane === 'lingjie'
      ? '尚未測靈根（可於世家測靈廳或 linggen test <root>）'
      : '尚未測靈根（可於 linggen test <root>）';
    // U-13：開局只留一行身分摘要；下一件要做的事在進場後由 login 補一行「現在就做」。
    return [
      `【${planeName}開局完成】出身：${o?.name || s.origin}｜L${L}（${fanrenStageOf(L)}）｜起點：${startTxt}`,
      root ? `  靈根：${root.name}（${root.rate} 倍・純度 ${this.world.d.fanren.purityOf(p)}%）` : '',
      s.origin === 'local' ? `  靈界靈氣加速：×${this.expMultiplier(p).toFixed(2)}（本土凡人專屬）。` : '',
      s.origin === 'import' ? '  已繼承本傳靈根、法寶、傀儡、靈獸與丹武印記；下界武道真意（初入靈界神識／體魄 +5%）。' : '',
    ].filter(Boolean).join('\n') + '\n';
  },

  teleportToStart(p, roomId = null) {
    const target = this.world.room(roomId || p.startRoom || START_ASCENDED);
    if (!target || !p?.env) return false;
    this.world.d.move.teleport(p, target);
    return true;
  },

  // ── v2.2 保留帳號的初始起點重置（reset） ───────────────────────────────
  resetOriginOf(p) {
    if (p?.awaitingJadeReset) return 'import';
    const s = p?.fanren?.lingjie;
    if (!s) return null;
    if (s.active) return ['local', 'ascended', 'import', 'renjie', 'xian'].includes(s.origin) ? s.origin : null;
    if (s.origin === 'import') return 'import';
    return null;
  },

  resetBlocked(p) {
    if (p.isFighting()) return '戰鬥中無法重置角色；請先脫離戰鬥（flee／打敗對手）。';
    if (p.unconscious > 0) return '你目前昏迷不醒，無法重置角色；請先恢復意識。';
    return null;
  },

  resetAccountInfo(p) {
    const origin = this.resetOriginOf(p);
    return {
      id: p.id, name: p.name, gender: p.gender, origin,
      originLabel: LINGJIE_ORIGINS[origin]?.name || (origin === 'import' ? '本傳飛昇玉簡匯入（待匯入）' : '尚未踏入靈界'),
      level: Number.isFinite(Number(p.level)) ? p.level : (p.fanren?.lingjie?.active ? p.fanren.level : null),
      canReset: !this.resetBlocked(p),
      reason: this.resetBlocked(p) || null,
    };
  },

  resetRequirementsText() {
    return [
      '  {HIG}保留：{NOR}帳號 ID、角色名稱、登入密碼／憑證、角色性別與先天四維、建立時間、存檔槽位與 UI 偏好。',
      '  {HIY}重置：{NOR}法修／體修等級、境界、經驗、潛能、靈石、武功、門派與貢獻、主線／支線／師門任務、背包與裝備、靈根、掌天瓶、本命法寶、化身傀儡、靈獸、神識海、法體雙修、飛昇印記、擊殺／死亡統計與所有冷卻。',
      '  {HIC}重新配發：{NOR}本地凡人 L1 配發必備飲食衣甲桃木劍、辟穀丹與淬體材料；預設飛昇 L987 配發化神套裝、本命劍與銀罡傀儡。',
    ].join('\n');
  },

  async resetCommand(p, arg = '') {
    const w = this.world;
    const raw = String(arg || '').trim();
    const parts = raw ? raw.split(/\s+/) : [];
    const first = String(parts[0] || '').toLowerCase();
    const blocked = this.resetBlocked(p);
    if (blocked) { p.tell(`{YEL}${blocked}{NOR}\n`); return { ok: false, error: blocked }; }
    if (first === 'cancel' || first === '取消' || first === '放弃' || first === '放棄') {
      p.resetPending = null;
      p.tell('已取消角色重置，進度保持不變。\n');
      return { ok: false, cancelled: true };
    }
    if (!['confirm', '確認', '确认', 'yes', 'y'].includes(first)) {
      const info = this.resetAccountInfo(p);
      p.resetPending = { at: w.pulses || 0, until: (w.pulses || 0) + 240 };
      p.tell([
        '{HIY}◎ 保留帳號・角色重置回初始起點（尚未執行）◎{NOR}',
        `  保留帳號：{HIW}${info.id}{NOR}／角色：{HIW}${info.name}{NOR}（存檔槽與密碼不會刪除）`,
        `  目前出身：${info.originLabel}${info.level != null ? `・L${info.level}` : ''}`,
        this.resetRequirementsText(),
        '  {HIY}備份提醒：{NOR}請先下載備份（網頁上方「匯出存檔」或 reset 對話框的「先下載備份 JSON」）；單機重置會直接覆寫同一 fanren-mud:p:<id> 存檔槽。',
        '  {HIC}二次確認（60 秒內有效）：{NOR}',
        '    {HIG}reset confirm{NOR}　沿用原出身回復起點',
        '    {HIG}reset confirm local{NOR}　重置為靈界本土凡人 L1（邊陲小鎮）',
        '    {HIG}reset confirm renjie{NOR}　重置為人界開局 L1（越國七玄門外院・掌天瓶綠液態／曲魂）',
        '    {HIG}reset confirm xian{NOR}　重置為仙界開局 L2027（靈寰界落魄山谷・掌天瓶解封態／300 仙元石／無常盟面具）',
        '    {HIG}reset confirm ascended [zhen|wind|thunder|ice|dark|tian]{NOR}　重置為預設飛昇 L987',
        '    {HIG}reset confirm import{NOR}　清空為待匯入狀態，再貼 ascend import <玉簡JSON>',
        '  輸入 {HIG}reset cancel{NOR} 可取消；這一步尚未改動任何進度。',
      ].join('\n') + '\n');
      return { ok: true, pending: true, info };
    }
    // 確認階段：二次確認時仍必須有未過期的 reset 憑證，避免 reset confirm 直接繞過防誤觸。
    const pending = p.resetPending;
    if (!pending || (w.pulses || 0) > pending.until) {
      p.resetPending = null;
      p.tell('{YEL}請先單獨輸入 reset，查看保留／重置清單，並在 60 秒內輸入 reset confirm …。{NOR}\n');
      return { ok: false, error: 'missing pending confirmation' };
    }
    p.resetPending = null;
    let target = null, root = '';
    for (const token of parts.slice(1)) {
      const low = token.toLowerCase();
      if (['original', 'same', '沿用', '原本', '原出身'].includes(low)) { target = 'original'; continue; }
      if (['local', 'mortal', '凡人', '本土', 'local_mortal'].includes(low)) { target = 'local'; continue; }
      if (['renjie', '人界', '人界開局', 'human'].includes(low)) { target = 'renjie'; continue; }
      if (['xian', 'xianjie', '仙界', '仙界開局', 'immortal'].includes(low)) { target = 'xian'; continue; }
      if (['ascended', 'new', 'ascend_new', '飛昇', '飞升', '預設飛昇', '预设飞升'].includes(low)) { target = 'ascended'; continue; }
      if (['import', 'ascend_import', '匯入', '汇入', '玉簡', '玉简'].includes(low)) { target = 'import'; continue; }
      if (resolveRootEntry(token)) { root = token; continue; }
      p.tell(`不認識的重置選項「${token}」。用法：reset confirm [local|ascended [root]|import]。\n`);
      return { ok: false, error: 'invalid reset option' };
    }
    const res = await this.performAccountReset(p, { origin: target || 'original', root });
    return res;
  },

  async performAccountReset(p, { origin = 'original', root = '', quiet = false } = {}) {
    const w = this.world;
    const blocked = this.resetBlocked(p);
    if (blocked) { if (!quiet) p.tell(`{YEL}${blocked}{NOR}\n`); return { ok: false, error: blocked }; }
    let key = String(origin || 'original').toLowerCase();
    if (['original', 'same', '沿用', '原出身', '原本'].includes(key)) key = this.resetOriginOf(p) || 'ascended';
    if (['mortal', '凡人', '本土'].includes(key)) key = 'local';
    if (['renjie', '人界', 'human'].includes(key)) key = 'renjie';
    if (['xian', 'xianjie', '仙界', 'immortal'].includes(key)) key = 'xian';
    if (['new', '飛昇', '飞升', '預設飛昇', '预设飞升'].includes(key)) key = 'ascended';
    if (['匯入', '汇入', '玉簡', '玉简'].includes(key)) key = 'import';
    if (!['local', 'ascended', 'import', 'renjie', 'xian'].includes(key)) {
      const error = '沒有可沿用的出身；請使用 reset confirm local、reset confirm ascended [root]、reset confirm renjie、reset confirm xian 或 reset confirm import。';
      if (!quiet) p.tell(`{YEL}${error}{NOR}\n`);
      return { ok: false, error };
    }
    let rootChoice = String(root || '').trim();
    if (key === 'ascended') {
      if (rootChoice && !resolveRootEntry(rootChoice)) {
        const error = `沒有「${rootChoice}」這種靈根；可選 zhen（真靈根）、wind、thunder、ice、dark、tian。`;
        if (!quiet) p.tell(`{YEL}${error}{NOR}\n`);
        return { ok: false, error };
      }
      rootChoice = rootChoice || 'zhen';
    } else rootChoice = '';

    // 1) 先拆除外在社交／戰鬥／隊伍參照，但不更動帳號索引與登入密碼。
    p.travelling = null;
    try { w.d.team?.leave?.(p, true); } catch (err) { swallow('lingjie.performAccountReset', err); /* 選配 */ }
    try { if (p.isFighting()) w.d.combat?.stopAll?.(p); } catch (err) { swallow('lingjie.performAccountReset', err); /* 選配 */ }
    try { w.d.cave?.dismantle?.(p); } catch (err) { swallow('lingjie.performAccountReset', err); /* 選配 */ }
    for (const f of [...(p.followers || [])]) { if (f.leader === p) f.leader = null; }
    if (p.leader) p.leader.followers = (p.leader.followers || []).filter((x) => x !== p);
    const preserved = {
      id: p.id, name: p.name, gender: p.gender, pwHash: p.pwHash, attrs: { ...(p.attrs || {}) },
      created: p.created, wiz: p.wiz, settings: { ...(p.settings || {}) }, aliases: { ...(p.aliases || {}) },
    };
    const session = p.session, uid = p.uid;
    // 2) 以新的 Player 預設值完整清除所有舊進度／未知殘留欄位，再原地換回同一個 p 物件。
    //    同一個 p 讓 World.players、World.livings、Session.player 與任何 UI 連線都無須重註冊。
    const fresh = new Player(w, preserved);
    fresh.attrs = { ...preserved.attrs };
    for (const k of Object.keys(p)) delete p[k];
    Object.assign(p, fresh);
    p.uid = uid;
    p.session = session;
    p.resetPending = null;
    // 3) 呼叫既有三出身初始化：重建 fanren／body、配發開局物資、補滿氣血精神內力飽食飲水。
    const init = this.initializePlayer(p, key, { root: rootChoice || undefined });
    if (!init.ok) return { ok: false, error: init.error || '角色初始化失敗' };
    p.pendingIntro = null; // 立即由本次 reset 流程輸出，不拖到下一次登入
    p.awaitingJadeReset = key === 'import';
    const destination = key === 'local' ? START_LOCAL : key === 'renjie' ? 'w-renjie-jingzhou/qixuan-outer-court' : key === 'xian' ? 'w-xianjie-linghuan/luopo-valley' : START_ASCENDED;
    const target = w.room(destination);
    if (target) w.d.move.teleport(p, target, null, null);
    p.hp = p.maxHp; p.jing = p.maxJing; p.neili = p.maxNeili; p.food = p.maxFood; p.water = p.maxWater;
    if (session) {
      try { w.d.login.sendVitals(p); w.d.login.sendRoom(p); w.d.ui?.push?.(p, null, true); } catch (err) { swallow('lingjie.performAccountReset', err); /* UI 選配 */ }
    }
    try { await w.d.login?.save?.(p); } catch (err) { swallow('lingjie.performAccountReset', err); /* 儲存失敗不應假裝成功（下方 messaging 例外時另見 world.log） */ }
    const originName = LINGJIE_ORIGINS[key]?.name || key;
    const summary = key === 'import'
      ? '已保留帳號並清空進度，進入【待匯入本傳飛昇玉簡】狀態。請立刻貼上：ascend import <玉簡JSON>（或 lingjie import <玉簡JSON>）；HMAC 驗證通過後才會落地化神資產。'
      : `已保留帳號 ${p.id}／${p.name}，回到${originName}初始起點（L${Number.isFinite(Number(p.level)) ? p.level : 1}）。`;
    const extra = key === 'local'
      ? '背包已配齊靈米餅×2、滿水靈泉葫蘆、粗布麻衣、桃木劍、辟穀丹、凡階淬體藥散×2、低階妖血；衣甲武器已裝備，飽食飲水全滿。'
      : key === 'renjie' ? '已配發掌天瓶（綠液態）、靈米餅×2、滿水靈泉葫蘆、粗布麻衣與桃木劍，並於神手谷認主曲魂（已自動 deploy）。'
      : key === 'xian' ? '已配發掌天瓶（仙界解封態）、基礎青竹蜂雲劍（已持握）、300 仙元石、5,000 靈石、乾糧水葫蘆與無常盟面具（mask 催動）；飽食飲水全滿。'
      : key === 'ascended' ? '已配發化神過渡套裝、基礎本命飛劍、標準銀罡傀儡與靈米餅、靈泉葫蘆；飽食飲水全滿。' : '';
    const message = `{HIM}◎ 角色已重置回初始起點 ◎{NOR}\n  ${summary}\n  ${extra}\n  保留：帳號 ID／角色名／登入憑證／性別天賦／存檔槽／UI 偏好；已寫回原存檔槽。\n`;
    if (!quiet) p.tell(message);
    return { ok: true, key, origin: key, id: p.id, name: p.name, level: p.level, room: p.room()?.id || destination, awaitingJade: key === 'import', message };
  },

  // 沒有傳送陣的房間：指出本位面最近的幾座。
  noPortalText(room) {
    const w = this.world;
    const plane = String(room?.zone || '').match(/^w-(renjie|lingjie|xianjie)-/)?.[1];
    const found = [];
    const seen = new Set([room.id]);
    let frontier = [room];
    for (let step = 1; step <= 30 && found.length < 3 && frontier.length; step++) {
      const next = [];
      for (const r of frontier) {
        for (const to of Object.values(r.exits || {})) {
          if (seen.has(to)) continue;
          seen.add(to);
          const n = w.room(to);
          if (!n) continue;
          if (((n.portals || []).length || n.gates) && found.length < 3) found.push(`${n.name}（${step} 步）`);
          next.push(n);
        }
      }
      frontier = next;
    }
    if (!found.length && plane) {
      for (const r of w.rooms.values()) if (r.zone.startsWith(`w-${plane}-`) && (r.portals || []).length && found.length < 3) found.push(r.name);
    }
    return `此地沒有傳送陣。最近的傳送陣：${found.join('、') || '無'}。用 travel 〈地名〉 自動前往。\n`;
  },

  // v2.2：跨大陸／跨界傳送陣。只讀目前房間的 room.portals；各板塊內部一般移動仍走 exits。
  portalCommand(p, arg = '') {
    const w = this.world;
    const room = p?.room?.();
    if (!room) return false;
    if (p.isFighting()) { p.tell('{HIR}戰鬥中氣息翻湧，無法穩住傳送陣的空間波動。{NOR}\n'); return true; }
    if (p.unconscious > 0 || p.ghost) { p.tell('{YEL}你現在神智昏沉，無法啟用傳送陣。{NOR}\n'); return true; }
    // 同位面傳送陣在前，跨位面節點（飛昇裂隙、接引台等）在後。
    const list = [...(Array.isArray(room.portals) ? room.portals : []), ...(room.gates || [])];
    if (!list.length) {
      p.tell(this.noPortalText(room));
      return true;
    }
    const out = () => list.map((po, i) => {
      const target = po.plane ? { name: `${po.label}（跨位面）` } : w.room(po.to);
      return `  ${i + 1}. ${target?.name || po.to}（${po.label || '傳送'}）`;
    }).join('\n');
    const raw = String(arg || '').trim();
    if (!raw) {
      p.tell(`{HIC}◎ ${room.name}・傳送陣 ◎{NOR}\n${out()}\n輸入 portal 〈編號｜地名〉 啟動傳送陣。\n`);
      return true;
    }
    const key = raw.toLowerCase();
    let hit = null;
    const num = Number(raw);
    if (Number.isInteger(num) && num >= 1 && num <= list.length) hit = list[num - 1];
    if (!hit) hit = list.find((po) => po.to && (po.to.toLowerCase() === key || (po.to.split('/')[1] || '').toLowerCase() === key));
    if (!hit) hit = list.find((po) => {
      if (po.plane) return po.plane === key || po.label.includes(raw);
      const target = w.room(po.to);
      return target && (target.name.includes(raw) || raw.includes(target.name) || String(po.label || '').includes(raw));
    });
    if (!hit) { p.tell(`傳送陣沒有「${raw}」這個去處。\n${out()}\n`); return true; }
    if (hit.plane) {
      const msg = this.travelPlane(p, hit.plane);
      if (msg) p.tell(msg.endsWith('\n') ? msg : `${msg}\n`);
      return true;
    }
    const target = w.room(hit.to);
    if (!target) { p.tell('那座傳送陣的彼岸座標已經崩毀。\n'); return true; }
    p.travelling = null;
    p.tell(`{HIC}你站上${room.name}的傳送陣，靈石粉化作星屑，四周景物被空間靈光折疊——下一瞬已至${target.name}。{NOR}\n`);
    w.d.move.teleport(p, target, `${p.name}步入傳送陣，化作一道靈光消散。\n`, `傳送陣靈光流轉，${p.name}自陣中走出。\n`);
    return true;
  },

  startAscended(p, rootArg = '') {
    if (this.isActive(p)) return '你已在靈界篇續作之中；輸入 lingjie status 查看狀態。\n';
    const res = this.initializePlayer(p, 'ascended', { root: String(rootArg || '').trim() || 'zhen' });
    if (!res.ok) return `【靈界開局失敗】${res.error}\n`;
    if (p.env) this.teleportToStart(p, START_ASCENDED);
    const out = (p.env ? `${res.message}\n` : '') + this.startSummary(p);
    try { this.world.d.login?.save?.(p); } catch (err) { swallow('lingjie.startAscended', err); /* 存檔為選配 */ }
    return out;
  },

  startLocal(p, rootArg = '') {
    if (this.isActive(p)) return '你已在靈界篇續作之中；輸入 lingjie status 查看狀態。\n';
    const res = this.initializePlayer(p, 'local', { root: String(rootArg || '').trim() || null });
    if (!res.ok) return `【靈界開局失敗】${res.error}\n`;
    if (p.env) this.teleportToStart(p, START_LOCAL);
    const out = (p.env ? `${res.message}\n` : '') + this.startSummary(p);
    try { this.world.d.login?.save?.(p); } catch (err) { swallow('lingjie.startLocal', err); /* 存檔為選配 */ }
    return out;
  },

  // ── 本傳飛昇玉簡匯入 ──────────────────────────────────────────────
  importJade(p, input, opts = {}) {
    const F = this.world.d.fanren;
    let obj = input;
    if (typeof obj === 'string') {
      try { obj = JSON.parse(obj); } catch { return { ok: false, error: '不是有效的飛昇玉簡 JSON；請完整貼上 ascend export 的輸出。' }; }
    }
    const ver = F.verifyJade(obj);
    if (!ver.ok) return { ok: false, error: ver.error || '飛昇玉簡 HMAC 驗證失敗。' };
    const payload = ver.payload;
    if (!Number.isFinite(Number(payload.level)) || payload.level < 987 || payload.level > 1110) {
      return { ok: false, error: `飛昇玉簡等級 ${payload.level} 不在本傳化神範圍 L987–L1110，無法依契約匯入。` };
    }
    if (this.isActive(p)) return { ok: false, error: '此角色已踏入靈界篇，不能重複匯入。' };
    this.install();
    const { f, s } = this._resetSequel(p, 'import');
    this._ascendedBody(p);
    const level = Math.round(Number(payload.level));
    F.setLevel(p, level);
    p.level = level;
    this.world.d.leveling?.calibrateRealm?.(p);

    // 靈根（含純度；laws 欄位前向預留）。
    if (payload.linggen) {
      const r = resolveRootEntry(payload.linggen.id) || resolveRootEntry(payload.linggen.name);
      if (r) this._setRoot(f, r, Math.max(100, Math.min(200, Math.round(Number(payload.linggen.purity) || 100))));
    }

    // 掌天瓶（保留綠液，凝聚計時自靈界此刻重新起算）。
    if (payload.bottle) {
      f.bottle.liquid = Math.max(0, Math.min(BOTTLE_CAP, Math.round(Number(payload.bottle.liquid) || 0)));
      f.bottle.lastPulse = this.world.pulses || 0;
    }

    // 本命青竹蜂雲劍（口數、溫養、大庚劍陣與辟邪神雷）。
    const ns = payload.natalSword || {};
    const temper = Math.max(0, Math.min(5, Math.round(Number(ns.temper) || 0)));
    f.fabao.natal = {
      name: ns.name || '青竹蜂雲劍', count: Math.max(1, Math.round(Number(ns.count) || 72)), temper,
      unlocked: !!ns.unlocked || temper > 0, dageng: temper >= 3 || !!ns.dageng, bixie: temper >= 5 || !!ns.bixie,
    };
    f.fabao.natal2 = null;

    // 法寶輪盤與持有：舊 payload 只有 wheel 與三個旗標；新 payload 另有 owned。
    const tr = payload.treasures || {};
    const ownedIds = new Set();
    const addOwned = (entry) => { if (entry) ownedIds.add(entry.id); };
    for (const id of Array.isArray(tr.owned) ? tr.owned : []) {
      addOwned(resolveWheelEntry(id));
    }
    for (const nm of Array.isArray(tr.wheel) ? tr.wheel : []) {
      const e = resolveWheelEntry(nm);
      if (e) { addOwned(e); }
    }
    if (tr.yuanci) addOwned(resolveWheelEntry('yuanci-shenshan'));
    if (tr.ganlan) addOwned(resolveWheelEntry('ganlan-bingyan'));
    if (tr.fenglei) addOwned(resolveWheelEntry('fenglei-chi'));
    if (tr.xutian || (Array.isArray(tr.wheel) && tr.wheel.includes('虛天鼎'))) addOwned(resolveWheelEntry('xutian-ding'));
    f.fabao.owned = [...ownedIds];
    f.fabao.wheel = [...new Set((Array.isArray(tr.wheel) ? tr.wheel : []).map((nm) => resolveWheelEntry(nm)?.name).filter(Boolean))].slice(0, 6);
    // 繼承的實體法寶物品也給予，讓 wash／fabao 判定與一般持有相同。
    const tItemMap = {
      'xutian-ding': ['xu-tian-ding', 'xu-tian-ding'],
      'fenglei-chi': ['fenglei-chi', 'fenglei-chi'],
      'ganlan-bingyan': ['ganlan-bingyan', 'ganlan-bingyan'],
    };
    for (const [id, [itemId]] of Object.entries(tItemMap)) {
      if (ownedIds.has(id) && this.world.protos.has(`${SHORT(itemId) === 'fenglei-chi' ? 'w-fanren-human' : 'w-fanren-human'}/${itemId}`)) {
        if (!F.findItemInInv(p, itemId)) F.grantItem(p, itemId, 1);
      }
    }
    if (tr.yuanci) {
      s.yuanciInherited = true;
      p.skills ||= {};
      p.skills['yuanci-shenguang'] = Math.max(Number(p.skills['yuanci-shenguang']) || 0, 10);
      s.yuanciLearned = true;
      for (const k of ['yuanci-shenguang-jade', 'wuxing-zhibao']) {
        if (this.world.protos.has(`w-fanren-human/${k}`) && !F.findItemInInv(p, k)) F.grantItem(p, k, 1);
      }
    }

    // 三槽化身傀儡：全額保留（最多 3；同一單位不可重複）。
    const seenPuppet = new Set();
    f.slots = [null, null, null];
    let si = 0;
    for (const pu of Array.isArray(payload.puppets) ? payload.puppets : []) {
      if (!pu || typeof pu !== 'object' || si >= 3) continue;
      const u = resolveUnitEntry(pu.unit || pu.id || pu.name);
      if (!u || seenPuppet.has(u.id)) { si++; continue; }
      seenPuppet.add(u.id);
      const maxHp = Math.max(1, Math.round(Number(pu.maxHp) || u.maxHp));
      const hp = Math.max(0, Math.min(maxHp, Math.round(Number(pu.hp) || maxHp)));
      f.slots[si] = { unit: u.id, id: u.id, name: u.name, hp, maxHp };
      si++;
    }

    // 靈獸：出戰 1、神識海 2；銀月由分魂覺醒為靈界完全體。
    const ap = resolveActivePet(payload.pets?.active);
    f.pets.active = ap ? ap.name : null;
    const sea = [];
    for (const raw of Array.isArray(payload.pets?.sea) ? payload.pets.sea : []) {
      let x = raw;
      if (/^銀月（玲瓏妖妃分魂）$/.test(raw) || raw === '玲瓏妖妃分魂') x = '銀月（靈界完全體）';
      const sp = resolveSeaPet(x);
      if (sp && !sea.includes(sp.name)) sea.push(sp.name);
    }
    f.pets.sea = sea.slice(0, 2);
    s.yinyueAwakened = sea.some((x) => x === '銀月（靈界完全體）');

    // 真靈古羽／精血殘片／五色孔雀真血與 w-xiuzhen 丹武印記：實物全額繼承。
    const invSeen = new Set();
    const granted = [];
    for (const key of Array.isArray(payload.spiritItems) ? payload.spiritItems : []) {
      const short = SHORT(key);
      if (invSeen.has(short)) continue;
      invSeen.add(short);
      let full = String(key).includes('/') ? String(key) : `w-fanren-human/${short}`;
      if (!this.world.protos.has(full)) {
        const alt = [...this.world.protos.values()].find((x) => x.kind === 'item' && SHORT(x.id) === short);
        if (alt) full = alt.id;
      }
      if (!this.world.protos.has(full)) continue;
      F.grantItem(p, full, 1);
      granted.push(short);
    }
    s.legacyMarks = (Array.isArray(payload.legacyMarks) ? payload.legacyMarks : []).map((m) => ({ ...m }));
    // 相容只帶 legacyMarks 名稱而無實物：補對應的丹武印記實物。
    for (const m of s.legacyMarks) {
      const def = LEGACY_MARKS.find((x) => x.id === m.id || x.key === m.key || x.name === m.name);
      if (def && !F.findItemInInv(p, def.key) && !F.findItemInInv(p, def.id)) F.grantItem(p, def.id, 1);
    }
    s.legacyPassive = { ...(payload.legacyPassive || LEGACY_PASSIVE) };
    s.keptTitle = payload.keptTitle || null;
    if (s.keptTitle) {
      p.titles ||= [];
      if (!p.titles.includes(s.keptTitle)) p.titles.push(s.keptTitle);
    }
    // 靈根真血：五色孔雀真血殘片若在背包，立即計入已收集真血（仍保留實物）。
    s.kumpengResonance = !!F.findItemInInv(p, 'zhenling-gu-yu');
    this.syncBloods(p);
    p.gold = Math.max(Number(p.gold) || 0, 3000);
    p.startRoom = START_ASCENDED;
    p.recall = START_ASCENDED;
    p.hp = p.maxHp; p.jing = p.maxJing; p.neili = p.maxNeili;
    s.inherited = {
      level, root: payload.linggen?.name || null, bottle: f.bottle.liquid,
      natalSword: f.fabao.natal.name, natalTemper: temper, wheel: [...f.fabao.wheel],
      treasures: [...f.fabao.owned], puppets: f.slots.map((x) => x?.name || null),
      activePet: f.pets.active, seaPets: [...f.pets.sea],
      spiritItems: granted, legacyMarks: s.legacyMarks.map((m) => m.name),
      legacyPassive: s.legacyPassive, keptTitle: s.keptTitle,
    };
    const res = { ok: true, payload, state: s, inherited: s.inherited, message: this.importSummaryText(p) };
    p.awaitingJadeReset = false;
    if (opts.teleport && p.env) this.teleportToStart(p, START_ASCENDED);
    try { this.world.d.login?.save?.(p); } catch (err) { swallow('lingjie.importJade', err); /* 存檔為選配 */ }
    return res;
  },

  importSummaryText(p) {
    const s = this.ensureState(p);
    const f = p.fanren;
    const root = this.world.d.fanren.rootOf(p);
    const inn = s?.inherited || {};
    const wheel = f.fabao.wheel.length ? f.fabao.wheel.join('、') : '（無）';
    const puppets = f.slots.map((x, i) => `第${i + 1}槽 ${x ? `${x.name} ${x.hp}/${x.maxHp}` : '空'}`).join('｜');
    const marks = s.legacyMarks || [];
    return [
      '{HIG}【飛昇玉簡匯入成功】HMAC 簽章驗證通過，全部可攜修真資產已帶入靈界。{NOR}',
      `  等級：L${this.world.d.fanren.levelOf(p)}｜境界：${fanrenStageOf(this.world.d.fanren.levelOf(p))}｜落地：靈界飛昇台`,
      `  靈根：${root ? `${root.name}（${root.rate} 倍・純度 ${this.world.d.fanren.purityOf(p)}%）` : '未測（本傳未測靈根）'}`,
      `  掌天瓶：綠液 ${f.bottle.liquid}/${BOTTLE_CAP} 滴`,
      `  本命青竹蜂雲劍：${f.fabao.natal.count} 口｜溫養 ${f.fabao.natal.temper}/5｜大庚劍陣 ${f.fabao.natal.dageng ? '已解鎖' : '未解鎖'}｜辟邪神雷 ${f.fabao.natal.bixie ? '已解鎖' : '未解鎖'}`,
      `  法寶輪盤：${wheel}｜已繼承持有：${f.fabao.owned.length} 件（虛天鼎／風雷翅／元磁／乾藍冰焰等全額保留）`,
      `  化身傀儡：${puppets}`,
      `  靈獸：出戰 ${f.pets.active || '（無）'}｜神識海 ${f.pets.sea.join('、') || '（空）'}`,
      `  真靈古羽／精血殘片／五色真血等靈物：${(inn.spiritItems || []).join('、') || '（無）'}`,
      `  w-xiuzhen 丹武印記：${marks.length ? marks.map((m) => `${m.name}（${m.passive}）`).join('、') : '（無）'}`,
      `  保留稱號：${s.keptTitle || '（無）'}`,
      `  {HIY}下界武道真意（初入靈界神識／體魄 +5%）已轉化為永久被動；下界舊武學／裝備／銀兩已優雅剝離。{NOR}`,
      `  真靈血譜：${this.syncBloods(p).length || Object.keys(s.bloods).length}/12（繼承的五色孔雀真血已登錄）。`,
    ].join('\n') + '\n';
  },

  importJadeCommand(p, raw) {
    let input = String(raw || '').trim();
    if (!input) return '【飛昇玉簡匯入失敗】請提供 ascend export 匯出的玉簡 JSON：ascend import <玉簡JSON>（或創角選 4 後貼上）。\n';
    if (/^(last|上次|最近)$/i.test(input)) input = p.fanren?.lastJade || '';
    if (input.startsWith('{')) {
      try { JSON.parse(input); } catch {
        if (p.fanren?.lastJade && p.fanren.lastJade.startsWith(input) && input.length >= 32) input = p.fanren.lastJade;
      }
    }
    const res = this.importJade(p, input, { teleport: true });
    if (!res.ok) return `【飛昇玉簡匯入失敗】${res.error}\n`;
    return `${res.message}\n{HELP}你已立於靈界飛昇台；輸入 lingjie、guide sects、guide jingzhe 展開靈界篇。{NOR}\n`.replace('{HELP}', '{HIC}');
  },

  // ── 入場提示、靈界靈氣與局勢 ────────────────────────────────────────
  checkHints(p) {
    if (!p?.isPlayer || p.settings?.hints === false || !this.isActive(p)) return [];
    const G = this.world.d.guide;
    const fired = [];
    const fire = (key, ok) => {
      if (!ok) return;
      const before = p.hintsSeen?.length || 0;
      G?.hint?.(p, key);
      if ((p.hintsSeen?.length || 0) > before) fired.push(key);
    };
    const room = p.room?.();
    const L = this.world.d.fanren.levelOf(p);
    const aura = this.world.d.fanren.auraOf(p);
    fire('lingjie_started', !this.world.pureLingjie && this.isActive(p) && aura === 'spirit_rich');
    fire('lingjie_jingzhe', aura === 'spirit_rich' && L >= 987);
    fire('lingjie_wash', (room?.zone === 'w-lingjie-leiming' && room?.id.endsWith('/wash-spirit-pool')) || (room?.zone === 'w-lingjie-leiming' && room?.id.endsWith('/leiming-continent')) || (room?.zone === 'w-lingjie-xuetian' && room?.id.endsWith('/tianjing-city')));
    fire('lingjie_maliang', room?.id === 'w-lingjie-mojie/fengyuan-blood-altar' || room?.id === 'w-lingjie-lingzu/linghuang-temple');
    fire('lingjie_feisheng', room?.id === START_IMMORTAL_DAIS || L >= 2026);
    return fired;
  },

  onEnterRoom(l, target) {
    if (!l?.isPlayer || !target || !this.isActive(l)) return [];
    if (target.id === START_IMMORTAL_DAIS) {
      l.tell(`{HIM}${LINGJIE_HINTS.lingjie_feisheng}{NOR}\n`);
    } else if (target.id === 'w-lingjie-mojie/fengyuan-blood-altar') {
      const s = this.ensureState(l);
      l.tell(`{HIR}${MALIANG_CHECKLIST.map((x, i) => `  ${'①②③④⑤⑥'[i]} ${x}`).join('\n')}{NOR}\n`);
      l.tell('{YEL}（以上為風元血祭終局戰前整備清單；輸入 guide maliang 可隨時重看。）{NOR}\n');
    }
    return this.checkHints(l);
  },

  // 本地凡人 3x–5x 靈氣加速（L1 起 3x，隨等級升到 5x）；其他出身倍率 1。
  cultivationMultiplier(p) {
    const s = this.ensureState(p);
    if (!s?.active || s.origin !== 'local') return 1;
    const L = this.world.d.fanren.levelOf(p);
    const raw = 3 + Math.max(0, Math.min(2, (Math.max(1, L) - 1) / 150));
    return Math.round(raw * 100) / 100;
  },
  expMultiplier(p) { return this.cultivationMultiplier(p); },

  // 戰鬥外掛點：靈界本地凡人經驗倍率（1 倍對所有其他玩家／NPC 不變）。
  damageMultiplier(p, target) {
    const m = this.combatModifiers(p);
    let mul = Number(m.damageMult) || 1;
    if (m.physDamage) mul += m.physDamage * 0.5;
    if (m.fireDamage) mul += m.fireDamage * 0.4;
    if (m.windDamage) mul += m.windDamage * 0.4;
    if (m.thunderDamage) mul += m.thunderDamage * 0.4;
    if (m.demonDamage && (target?.has?.('demon') || /魔|馬良/.test(`${target?.name || ''}${target?.title || ''}`))) mul += m.demonDamage;
    if (m.bixieDamage && /辟邪/.test(`${target?.name || ''}${target?.title || ''}`)) mul += 0;
    // v118《祭雷術》上半部：辟邪神雷與雷道神通對魔物、辟邪、雷屬目標威力 +30%。
    if (p?.fanren?.lingjie?.abyss?.jilei && (target?.has?.('demon') || /魔|辟邪|雷/.test(`${target?.name || ''}${target?.title || ''}`))) mul *= 1.3;
    return Math.max(0.25, mul);
  },

  onKill(killer, victim) {
    if (!killer || !killer.isPlayer || !victim) return;
    const s = this.ensureState(killer);
    if (!s?.active) return;
    const id = victim.protoId || victim.id || '';
    if (id === MALIANG_ID) { s.maliangSlain = true; s.maliangSlainAt = this.world.pulses || 0; }
    if (id === LEIPENG_ID) { s.leipengSlain = true; }
    try { this.jingzheGuideOnKill(killer, victim); } catch (err) { swallow('lingjie.onKill', err); /* 引導鉤子失敗不影響擊殺 */ }
    try { this.abyssOnKill(killer, victim); } catch (err) { swallow('lingjie.onKill', err); /* v118 地淵擊殺紀錄失敗不影響戰鬥 */ }
    try { this.minghanOnKill(killer, victim); } catch (err) { swallow('lingjie.onKill', err); /* v119 冥寒仙府事件紀錄失敗不影響戰鬥 */ }
    try { this.silkFromBoss(killer, victim); } catch (err) { swallow('lingjie.onKill', err); /* 晶絲紀錄失敗不影響戰鬥 */ }
    try { this.world.d.wuchang?.onKill?.(killer, victim); } catch (err) { swallow('lingjie.onKill', err); /* v119 無常盟任務紀錄失敗不影響戰鬥 */ }
    try { this.world.d.wuchangauction?.onKill?.(killer, victim); } catch (err) { swallow('lingjie.onKill', err); /* v121 換寶任務擊殺進度失敗不影響戰鬥 */ }
    try { this.world.d.xianstory?.onKill?.(killer, victim); } catch (err) { swallow('lingjie.onKill', err); /* v120 仙界三大劇情擊殺紀錄失敗不影響戰鬥 */ }
    const sg = this._sagaEnsure(killer);
    if (sg) {
      const vid = String(victim.protoId || victim.id || '');
      const nm = String(victim.name || '');
      const k = sg.kills || (sg.kills = {});
      const bump = (key) => { k[key] = (Number(k[key]) || 0) + 1; };
      if (/heifeng-yaowang/.test(vid) || nm === '黑鳳妖王') bump('heifeng');
      if (/liuji-fenshen/.test(vid) || nm === '六極分身') bump('liujiFenshen');
      if (/liuji-shizu/.test(vid) || nm === '六極始祖' || nm === '六極始祖法相') bump('liujiShizu');
      if (/blood-light-sage/.test(vid) || nm === '血光聖祖') bump('xueguang');
      if (/yuanyan-shizu/.test(vid) || nm === '元魘始祖') bump('yuanyan');
      if (/niepan-shizu/.test(vid) || nm === '涅槃始祖') bump('niepan');
      if (/minghe-qinglong/.test(vid) || nm === '冥河青龍') bump('mingheQinglong');
      try { this.syncSaga(killer, s); } catch (err) { swallow('lingjie.onKill', err); /* 劇情同步失敗不影響擊殺 */ }
    }
    this.syncBloods(killer);
  },

  // ── 梵聖真魔功・涅槃三變 ──────────────────────────────────────────
  onAsk(p, npc, topic) {
    if (!p || !npc) return false;
    const id = typeof npc === 'string' ? npc : (npc.protoId || npc.id || '');
    try { this.jingzheGuideOnAsk(p, npc, topic); } catch (err) { swallow('lingjie.onAsk', err); /* 引導鉤子失敗不影響對話 */ }
    if (id !== 'w-lingjie-mojie/niepan-shizu') return false;
    if (!/梵聖真魔功|涅槃三變|三頭六臂|涅槃三变|三头六臂/.test(String(topic || ''))) return false;
    // 進行中的主線 ask 步驟也要能完成：先靜默學會，再讓 story 處理推進。
    this.learnNirvana(p, { silent: true });
    let activeMatch = false;
    try {
      for (const [line, st] of this.world.d.story?.active?.(p) || []) {
        const step = this.world.d.story.current(line, st);
        if (step?.goal?.type === 'ask' && step.goal.npc === id && topicMatches(topic, step.goal.topic)) activeMatch = true;
      }
    } catch (err) { swallow('lingjie.onAsk', err); activeMatch = false; }
    if (activeMatch) return false;
    p.tell(this.learnNirvana(p));
    return true;
  },

  learnNirvana(p, opts = {}) {
    const F = this.world.d.fanren;
    const s = this.ensureState(p);
    if (!s) return '修仙系統尚未開啟。\n';
    const L = F.levelOf(p);
    if (L < 1688) return `【境界不足】《梵聖真魔功》終極魔相「三頭六臂・涅槃三變」須大乘期（L1688+）方能承受；目前 L${L}。\n`;
    if (s.nirvanaThree && s.nirvana >= 3) {
      return s.active
        ? '你已補全《梵聖真魔功》「三頭六臂・涅槃三變」，無須重複參悟。\n'
        : '你已補全《梵聖真魔功》「三頭六臂・涅槃三變」。\n';
    }
    s.nirvana = 3;
    s.nirvanaThree = true;
    s.fanshengNirvana = { id: FANSHENG_NIRVANA.id, name: FANSHENG_NIRVANA.name, stage: 3, at: this.world.pulses || 0 };
    p.skills ||= {};
    // v2.5：涅槃始祖只傳本脈「梵聖涅槃三變」，不再把技能換成人界天魔宗的梵聖真魔功，
    // 也不再讓人界陰羅宗的五子同心魔成為可施放技能。
    p.skills['fansheng-niepan-bian'] = Math.max(Number(p.skills['fansheng-niepan-bian']) || 0, 1688);
    if (!opts.silent) {
      return [
        '【梵聖涅槃三變・三頭六臂】涅槃始祖三首同誦梵音，六臂各結魔印；',
        `  三變圓滿：${FANSHENG_NIRVANA.stages.join(' → ')}。`,
        `  永久增幅：物理傷害 +15%、法術傷害 +15%、所受傷害 -10%、法寶傷害 +10%；與驚蟄十二變、神識御寶六格輪盤共鳴，法體雙修臻至靈界巔峰。`,
      ].join('\n') + '\n';
    }
    return '';
  },
  completeFansheng(p) { return this.learnNirvana(p); },
  // ── 元磁神光・機緣秘術（不屬於任何常規門派 arts）────────────────────
  // 五行靈根（真／偽靈根）、持有元磁神山／元磁神光玉簡，或本傳天星宮飛昇繼承，
  // 三者之一方能參悟；任何靈界門派師父、模擬玩家與 NPC 都不教、不施放此術。
  canLearnYuanci(p) {
    if (!p?.isPlayer) return { ok: false, reason: '只有修士本人能參悟元磁神光。' };
    const F = this.world.d.fanren;
    const s = this.ensureState(p);
    const f = F?.ensure?.(p);
    // 原本呼叫不存在的 F.rootProfile，沒有靈根時一律靜默失敗。
    const rr = F?.rootOf?.(p) || null;
    const rootType = rr?.type || f?.root?.type || null;
    const rootId = rr?.id || f?.root?.id || f?.rootId || null;
    let invHas = false;
    try { invHas = !!(F.findItemInInv(p, 'yuanci-shenguang-jade') || F.findItemInInv(p, 'wuxing-zhibao') || F.findItemInInv(p, 'yuanci-shenshan')); } catch (err) { swallow('lingjie.canLearnYuanci', err); invHas = false; }
    const owned = !!(f?.fabao?.owned || []).includes('yuanci-shenshan') || !!(f?.fabao?.wheel || []).some((x) => /元磁神山/.test(String(x)));
    const inherited = !!s?.yuanciInherited || (s?.origin === 'import' && owned);
    const reasons = [];
    let effRoots = null;
    try { effRoots = this.world?.d?.partner?.effectiveRoots?.(p) || null; } catch (err) { swallow('lingjie.canLearnYuanci', err); effRoots = null; }
    if (rootType === '五行' || ['zhen', 'wei'].includes(rootId)) reasons.push('五行靈根（真靈根／偽靈根）');
    else if (effRoots?.hasFiveElements) reasons.push('雙修隨行道侶補齊五行靈根');
    if (invHas) reasons.push('持有元磁神光玉簡／五行至寶／元磁神山');
    if (owned) reasons.push('持有元磁神山');
    if (inherited) reasons.push('本傳天星宮飛昇繼承');
    if (p.fiveRoots && Object.values(p.fiveRoots).every(Boolean)) reasons.push('服用五行奇物補齊五行靈根');
    if (p.yuanheWujishan || p.fiveMountains?.includes('yuanci-jishan')) reasons.push('已煉成元磁極山');
    if (!reasons.length) {
      const missText = effRoots?.missingFive?.length ? `（目前尚缺五行：${effRoots.missingFive.join('、')}）` : '';
      return {
        ok: false,
        reason: `元磁神光為靈界機緣秘術，不外傳任何門派：須具五行靈根${missText}、持有元磁神山或元磁神光玉簡，或由本傳天星宮飛昇繼承，方能參悟。`,
        reasons: [],
        missingFive: effRoots?.missingFive || [],
      };
    }
    return { ok: true, reasons, rootType, invHas, owned, inherited, missingFive: effRoots?.missingFive || [] };
  },
  learnYuanci(p, opts = {}) {
    const chk = this.canLearnYuanci(p);
    if (!chk.ok) return opts.silent ? '' : `【元磁神光】${chk.reason}\n`;
    const s = this.ensureState(p);
    const cur = Number(p.skills?.['yuanci-shenguang']) || 0;
    if (cur >= 10 && s?.yuanciLearned) return opts.silent ? '' : '你已參悟元磁神光，無須重複開啟機緣。\n';
    p.skills ||= {};
    p.skills['yuanci-shenguang'] = Math.max(cur, 10);
    p.skills.spells = Math.max(Number(p.skills.spells) || 0, 10);
    if (s) s.yuanciLearned = true;
    if (opts.silent) return '';
    return [
      '【元磁神光・機緣秘術】靈光自五行靈物間流轉而生，百器失靈、五行歸衡。',
      `  開啟機緣：${chk.reasons.join('；')}。`,
      '  已習得專屬法術「元磁神光」（非任何常規門派藝術）；可用 enable spells yuanci-shenguang、perform spells.p1 施展。',
      '  注意：元磁神光只屬於你的靈根／機緣，不會被列入或傳給任何靈界門派、師尊、模擬玩家或 NPC。',
    ].join('\n') + '\n';
  },
  // 元磁神光修煉指引：依目前進度打勾並給下一步。
  yuanciText(p) {
    const w = this.world;
    const chk = this.canLearnYuanci(p);
    const skill = 'yuanci-shenguang';
    const lv = Number(p?.skills?.[skill]) || 0;
    const learned = lv > 0;
    const FL = w.d.flame;
    FL?.ensure?.(p);
    const mark = (ok) => (ok ? '{HIG}✔{NOR}' : '○');
    const lines = [
      '{HIC}══════ 元磁神光・修煉指引 ══════{NOR}',
      `${mark(learned || chk.ok)} ① 機緣（下列任一）：${chk.ok ? `已符合——${chk.reasons.join('；')}` : '尚未符合'}`,
    ];
    if (!learned && !chk.ok) {
      lines.push(
        `     甲、持有元磁神山：${FL?.sourcesOf?.('renjie/yuanci-shenshan')}`,
        '     乙、服用五行奇物補齊靈根（consume <名稱>；進度 consume check）：',
        ...FIVE_ROOTS.map((r) => `        ${mark(p.fiveRoots?.[r.key])} ${r.name}：${r.pillName}——${p.fiveRoots?.[r.key] ? '已服用' : FL?.sourcesOf?.(r.pill, 2)}`),
        `     丙、出身即五行靈根（真靈根／偽靈根），或雙修隨行道侶補齊五行${chk.missingFive?.length ? `（目前缺 ${chk.missingFive.join('、')}）` : ''}。`,
      );
    }
    const enabled = p?.enabled?.spells === skill;
    lines.push(
      `${mark(learned)} ② 參悟：lingjie yuanci learn${learned ? `（已習得，目前 ${lv} 級）` : '（不需師父）'}`,
      `${mark(enabled)} ③ 激發：enable spells ${skill}`,
      `${mark(lv >= 80)} ④ 修煉：practice spells <次數>（要在非安全區；基本法術須高於元磁神光，且受經驗上限）`,
      '⑤ 絕招（戰鬥中 perform <代號>）：',
    );
    const def = w.d.skills.defs?.[skill] || {};
    const shown = w.d.skills.performsOf(p).filter((x) => x.skill === skill);
    for (const [key, pf] of Object.entries(def.performs || {})) {
      const mine = shown.find((x) => x.key === key);
      lines.push(`     ${mark(lv >= (pf.minLevel || 0))} ${pf.name}（${pf.minLevel || 0} 級）：perform ${mine?.displayKey || `spells.${key}`}`);
    }
    lines.push('     施展元磁神光可令對手震撼失神並封禁五行 3 回合。', '⑥ 進階（選修）：');
    const jishan = FIVE_MOUNTAINS.find((m) => m.id === 'yuanci-jishan');
    lines.push(`     ${mark(p.fiveMountains?.includes('yuanci-jishan'))} 元磁極山（受法術傷害 -30%）：refine fabao 元磁極山`);
    for (const mat of jishan.materials) lines.push(`        ${FL?.itemLabel?.(mat)}——${FL?.sourcesOf?.(mat, 2)}`);
    lines.push(`     ${mark(p.yuanheWujishan)} 元合五極山（五座極山＋《玄天煉器術》＋L1550）：refine fabao 看各山材料，再 refine fabao yuanhe-wujishan`);
    const next = !learned && !chk.ok ? `取得元磁神山：${FL?.sourcesOf?.('renjie/yuanci-shenshan', 1)}`
      : !learned ? 'lingjie yuanci learn'
        : !enabled ? `enable spells ${skill}`
          : lv < 80 ? '到非安全區 practice spells 10，練到 80 級解鎖全部絕招（也可邊打邊用 perform）。'
            : p.fiveMountains?.includes('yuanci-jishan') ? '元磁一線已修成；可續煉其餘極山。' : '收集材料煉成元磁極山：refine fabao 元磁極山';
    lines.push(`{HIY}下一步：${next}{NOR}`);
    return `${lines.join('\n')}\n`;
  },
  nirvanaText(p) {
    const s = this.ensureState(p);
    const ok = !!s?.nirvanaThree;
    return [
      '【梵聖真魔功・涅槃三變】',
      `  狀態：${ok ? '已補全（三頭六臂・涅槃三變）' : '尚未補全'}｜階段：${ok ? 3 : 0}/3`,
      `  傳授：${FANSHENG_NIRVANA.teacher}（${FANSHENG_NIRVANA.room}）｜門檻：L${FANSHENG_NIRVANA.minLevel}`,
      `  ${FANSHENG_NIRVANA.desc}`,
      '  增幅：物理傷害 +15%／法術傷害 +15%／所受傷害 -10%／法寶傷害 +10%；與驚蟄十二變、六格輪盤四寶連攜共鳴。',
      ok ? '  已圓滿：三頭六臂・涅槃三變。' : '  前往魔界聖域涅槃始祖殿，ask 涅槃始祖 about 梵聖真魔功。',
    ].join('\n') + '\n';
  },

  // ── 驚蟄十二變 ────────────────────────────────────────────────────
  syncBloods(p) {
    const s = this.ensureState(p);
    if (!s) return [];
    const inv = (p.inv || []).map((it) => SHORT(it.protoId));
    const newly = [];
    for (const form of JINGZHE_FORMS) {
      if (s.bloods[form.id]) continue;
      if (inv.includes(form.bloodItem)
        || (form.id === 'kumpeng' && inv.includes('tianpeng-feather'))
        || (form.id === 'wuse' && inv.includes('wuse-peacock-feather'))) {
        s.bloods[form.id] = { at: this.world.pulses || 0, source: form.source, fromInventory: true };
        newly.push(form.id);
      }
    }
    for (const alt of JINGZHE_ALTERNATES) {
      if (s.alternates[alt.id]) continue;
      if (inv.includes(alt.bloodItem)) s.alternates[alt.id] = { at: this.world.pulses || 0, formId: alt.formId, source: alt.source };
    }
    return newly;
  },

  grantBlood(p, choice, opts = {}) {
    const s = this.ensureState(p);
    if (!s) return { ok: false, error: '修仙系統尚未開啟。' };
    const raw = String(choice ?? '').trim();
    // 先找可替換血脈（朱厭／霸下）；找不到再找十二主真靈。
    const alt = resolveJingzheAlternate(raw);
    if (alt) {
      const already = !!s.alternates[alt.id];
      s.alternates[alt.id] = s.alternates[alt.id] || { at: this.world.pulses || 0, formId: alt.formId, source: alt.source };
      if (!already && opts.giveItem !== false) {
        const F = this.world.d.fanren;
        if (!F.findItemInInv(p, alt.bloodItem)) F.grantItem(p, alt.bloodItem, 1);
      }
      return { ok: true, alternate: alt, already };
    }
    const form = resolveJingzheForm(choice);
    if (!form) return { ok: false, error: `沒有「${choice}」這種真靈精血；可選：${JINGZHE_FORMS.map((f) => f.name).join('、')}。` };
    const already = !!s.bloods[form.id];
    s.bloods[form.id] = s.bloods[form.id] || { at: this.world.pulses || 0, source: form.source };
    if (!already && opts.giveItem !== false) {
      const F = this.world.d.fanren;
      if (!F.findItemInInv(p, form.bloodItem)) F.grantItem(p, form.bloodItem, 1);
    }
    return { ok: true, form, already };
  },

  hasBlood(p, choice) {
    const s = this.ensureState(p);
    if (!s) return false;
    this.syncBloods(p);
    const alt = resolveJingzheAlternate(choice);
    if (alt) return !!s.alternates[alt.id];
    const form = resolveJingzheForm(choice);
    return !!(form && s.bloods[form.id]);
  },

  bloodCount(p) {
    const s = this.ensureState(p);
    if (!s) return 0;
    this.syncBloods(p);
    return JINGZHE_FORMS.filter((f) => s.bloods[f.id]).length;
  },

  bloodListText(p) {
    const F = this.world.d.fanren;
    const s = this.ensureState(p);
    this.syncBloods(p);
    const L = F.levelOf(p);
    const can = F.canJingzheTransform(p);
    const lines = [
      '═══ 《驚蟄十二變》真靈血譜（blood list）═══',
      `  目前靈氣界：${F.auraOf(p)}（${can ? '完整變身已解鎖' : '靈氣不足，完整變身僅 spirit_rich 靈界可用'}）｜已收集真血 ${this.bloodCount(p)}/12｜目前等級 L${L}`,
    ];
    for (const form of JINGZHE_FORMS) {
      const own = !!s.bloods[form.id];
      const altOwn = (form.alternates || []).filter((a) => s.alternates[a.id]);
      const active = s.activeForm === form.id;
      const gate = L < form.minLevel ? `需 L${form.minLevel}+` : '境界已足';
      lines.push(`  ${String(form.no).padStart(2, ' ')}. ${own || altOwn.length ? '◆已收集' : '◇未收集'} ${form.name}${form.alternates?.length ? '（可替換朱厭／霸下）' : ''}｜${form.tier}｜${gate}${active ? ` {HIG}【目前展開${s.activeAlternate ? `・${resolveJingzheAlternate(s.activeAlternate)?.name || ''}` : ''}】{NOR}` : ''}`);
      lines.push(`      來源：${form.source}｜真血：${form.bloodName}（${form.bloodItem}）${own ? '' : '｜可至來源地輸入 blood absorb '+form.name}`);
      if (altOwn.length) lines.push(`      已承替換血脈：${altOwn.map((a) => resolveJingzheAlternate(a.id)?.name || a.id).join('、')}`);
      lines.push(`      被動：${form.passive}`);
      lines.push(`      神通：${form.active}`);
    }
    lines.push('  指令：blood list 看血譜｜blood absorb <真靈名> 於來源地吸納精血｜transform <真靈名> 展開法相｜transform off 收法相｜blood inspect <真靈名> 看詳情。');
    return lines.join('\n') + '\n';
  },

  blood(p, arg) {
    if (!p) return '';
    const F = this.world.d.fanren;
    const s = this.ensureState(p);
    const raw = String(arg || '').trim();
    if (!s?.active) {
      if (F.canJingzheTransform(p)) return '你尚未踏入靈界篇；請先以 lingjie start new／local 或 ascend import 開啟續作。\n';
      return '【靈氣不足】《驚蟄十二變》完整法相需在靈界（spirit_rich）開啟；真靈古羽／真血殘片將安全保留。\n';
    }
    if (!raw || /^(list|列表|status|狀態|状态|show|血譜|血谱)$/i.test(raw)) return this.bloodListText(p);
    const m = raw.match(/^(inspect|查看|詳情|详情)\s+(.+)$/i);
    if (m) {
      const alt = resolveJingzheAlternate(m[2]);
      const form = alt ? JINGZHE_FORM_BY_ID[alt.formId] : resolveJingzheForm(m[2]);
      if (!form) return `沒有「${m[2]}」這種真靈。\n`;
      const altInfo = alt ? `\n  替換血脈：${alt.name}（${alt.bloodName}，${alt.bloodItem}）` : '';
      return [
        `【驚蟄十二變・${alt ? `${form.name}（${alt.name}替換）` : form.name}】`,
        `  編號：${form.no}/12｜層級：${form.tier}｜解鎖等級：L${form.minLevel}｜來源：${form.source}`,
        `  真血：${alt ? `${alt.bloodName}（${alt.bloodItem}）` : `${form.bloodName}（${form.bloodItem}）`}`,
        `  血脈描述：${form.desc}`,
        `  被動：${form.passive}`,
        `  實戰神通：${form.active}`,
        `  收集狀態：${alt ? (s.alternates[alt.id] ? '已取得此替換血脈' : '尚未取得') : (s.bloods[form.id] ? '已收集' : '未收集')}${altInfo}`,
        `  展開：transform ${alt ? alt.name : form.name}`,
      ].join('\n') + '\n';
    }
    const a = raw.match(/^(absorb|collect|draw|吸納|吸纳|採集|采集|取得)\s+(.+)$/i);
    if (a) {
      const choice = a[2].trim();
      const alt = resolveJingzheAlternate(choice);
      const form = alt ? JINGZHE_FORM_BY_ID[alt.formId] : resolveJingzheForm(choice);
      if (!form) return `沒有「${choice}」這種真靈精血。\n`;
      const room = p.room?.()?.id || '';
      const sourceRoom = alt?.sourceRoom || form.sourceRoom;
      if (room !== sourceRoom) {
        const rm = this.world.room(sourceRoom);
        return `【血脈未共鳴】「${alt ? alt.name : form.name}」的真血須在${rm?.name || form.source}（travel ${rm?.name || form.source}）吸納。\n`;
      }
      const L = F.levelOf(p);
      if (L < form.minLevel) return `【境界不足】吸納「${alt ? alt.name : form.name}」真血須達 L${form.minLevel}（目前 L${L}）。\n`;
      const already = alt ? !!s.alternates[alt.id] : !!s.bloods[form.id];
      if (already) return `你已收集「${alt ? alt.name : form.name}」真血，無須重複吸納。\n`;
      const res = this.grantBlood(p, choice);
      if (!res.ok) return `${res.error}\n`;
      return `{HIM}真靈血脈共鳴！{NOR}你於${this.world.room(sourceRoom)?.name || form.source}吸納一縷「${alt ? alt.name : form.name}」真血——${form.desc}\n  {HIY}已解鎖：${form.passive}{NOR}\n  輸入 transform ${alt ? alt.name : form.name} 展開法相。\n`;
    }
    return '用法：blood list（血譜）｜blood inspect <真靈名>｜blood absorb <真靈名>（於來源地吸納）。\n';
  },

  transformStatusText(p) {
    const s = this.ensureState(p);
    if (!s?.active) return '你尚未踏入靈界篇；驚蟄十二變的完整法相須在靈界開啟。\n';
    const af = s.activeForm ? resolveJingzheForm(s.activeForm) : null;
    const al = s.activeAlternate ? resolveJingzheAlternate(s.activeAlternate) : null;
    if (!af) return `【驚蟄十二變】目前未展開真靈法相；已收集真血 ${this.bloodCount(p)}/12。輸入 blood list 看血譜、transform <真靈名> 展開法相。\n`;
    return [
      `【驚蟄十二變・${al ? `${af.name}（${al.name}替換）` : af.name}】真靈法相已展開。`,
      `  ${af.tier}｜${af.passive}`,
      `  實戰神通：${af.active}`,
      '  輸入 transform off 可收法相；transform <另一真靈名> 切換。',
    ].join('\n') + '\n';
  },

  transform(p, choice) {
    const F = this.world.d.fanren;
    const s = this.ensureState(p);
    const raw = String(choice ?? '').trim();
    if (!s?.active) return '你尚未踏入靈界篇；驚蟄十二變的完整法相須在靈界開啟。\n';
    if (!raw || /^(status|狀態|状态|list|show|查看)$/i.test(raw)) return this.transformStatusText(p);
    if (/^(switch|切換|切换)/i.test(raw)) {
      if (!this.sagaState(p)?.formDualSwitch) return '【尚未解鎖】修成《驚蟄十二變》四變（4/12）後可戰中無冷卻切換法相（transform switch <真靈>）。\n';
      const target = raw.replace(/^(switch|切換|切换)\s*/i, '').trim();
      if (!target) return `用法：transform switch <真靈>（目前法相：${s.activeForm ? (resolveJingzheForm(s.activeForm)?.name || s.activeForm) : '未展開'}）。\n`;
      return this.transform(p, target);
    }
    if (/^(off|none|clear|revert|收起|解除|收法相|取消|復原|复原)$/i.test(raw)) {
      if (!s.activeForm) return '目前並未展開任何真靈法相。\n';
      const nm = resolveJingzheForm(s.activeForm)?.name || s.activeForm;
      s.activeForm = null; s.activeAlternate = null;
      return `已收起【${nm}】真靈法相，回復本來面目。\n`;
    }
    const alt = resolveJingzheAlternate(raw);
    const form = alt ? JINGZHE_FORM_BY_ID[alt.formId] : resolveJingzheForm(raw);
    if (!form) return `沒有「${raw}」這種真靈法相。可選：${JINGZHE_FORMS.map((f) => f.name).join('、')}。\n`;
    if (!F.canJingzheTransform(p)) return '【靈氣不足】此界靈氣不足以支撐完整《驚蟄十二變》真靈法相；請前往靈界（aura: spirit_rich）再試。\n';
    const L = F.levelOf(p);
    if (L < form.minLevel) return `【境界不足】展開「${alt ? alt.name : form.name}」真靈法相須達 L${form.minLevel}（目前 L${L}）。\n`;
    this.syncBloods(p);
    if (alt) {
      if (!s.alternates[alt.id]) return `尚未收集「${alt.name}」替換真血（${alt.bloodName}，來源：${alt.source}）。可於來源地輸入 blood absorb ${alt.name}，或完成蠻荒主線取得。\n`;
    } else if (!s.bloods[form.id]) {
      return `尚未收集【${form.name}】真靈精血（${form.bloodName}）。來源：${form.source}；可至${this.world.room(form.sourceRoom)?.name || form.source}輸入 blood absorb ${form.name}，或完成相關主線。\n`;
    }
    s.activeForm = form.id;
    s.activeAlternate = alt ? alt.id : null;
    s.lastTransformAt = this.world.pulses || 0;
    return [
      `{HIM}【驚蟄十二變・${alt ? `${form.name}（${alt.name}替換）` : form.name}】真靈法相，展開！{NOR}`,
      `  ${form.desc}`,
      `  被動生效：${form.passive}`,
      `  實戰神通：${form.active}`,
      '  輸入 transform off 可收法相。',
    ].join('\n') + '\n';
  },

  formsText(p = null) {
    const base = '【驚蟄十二變・十二真靈】\n' + JINGZHE_FORMS.map((f) => `  ${String(f.no).padStart(2, ' ')}. ${f.name}（${f.tier}，L${f.minLevel}+）｜${f.source}｜${f.passive}`).join('\n') + '\n';
    if (p && this.ensureState(p)?.active) return base + '\n' + this.jingzheGuideText(p);
    return base;
  },

  // ── v113 原著經典劇情：佛門舍利／明王訣、驚蟄十二訣高階獎勵、蟹道人五階覺醒 ──
  sagaState(p) { return p?.fanren?.lingjie?.saga || null; },
  sagaDefault() { return { buddha: 0, relic: false, shaTempered: false, xiedao: 0, mingheDrunk: false, formDualSwitch: false, formAura: false, formUnity: false, kills: {} }; },

  // ── v118 地淵四大妖王與四大史詩（鎮魔鎖／天淵／冥河木族／碧影之約）──────────
  abyssDefault() {
    return {
      kills: {}, zhenmo: false, cheqigong: false, yitian: false, ziyan: false, huntun: false, huangliang: false,
      baolin: false, jilei: false, liuzu: false, dixue: false, yuanyaoRescued: false, yanliRescued: false,
      lanyao: false, yingxianzi: false, bingpo: false,
      icePhoenix: false, qingluanBlood: false, lingyuan: false, yuansha: false,
      qingyuan: false, musheng: false, mushengUsed: false, mumian: false, mumianSlain: false,
      biyingMet: false, xiongsi: false, fogu: false, biying: false, yuangang: false, yuangangRounds: 0,
    };
  },
  abyssState(p) { return p?.fanren?.lingjie?.abyss || null; },
  _abyssEnsure(p) {
    const s = this.ensureState(p);
    if (!s) return null;
    if (!s.abyss || typeof s.abyss !== 'object' || Array.isArray(s.abyss)) s.abyss = this.abyssDefault();
    const a = s.abyss;
    for (const [k, v] of Object.entries(this.abyssDefault())) if (a[k] === undefined) a[k] = (v && typeof v === 'object') ? {} : v;
    if (!a.kills || typeof a.kills !== 'object' || Array.isArray(a.kills)) a.kills = {};
    return a;
  },
  _abyssInvHas(p, key) {
    return (p?.inv || []).some((it) => String(it.protoId || '').split('/').pop() === key);
  },
  _abyssGrant(p, fullId, n = 1) {
    const key = String(fullId).split('/').pop();
    if (this._abyssInvHas(p, key)) return false;
    try { return !!this.world.d.fanren?.grantItem?.(p, fullId, n); } catch (err) { swallow('lingjie._abyssGrant', err); return false; }
  },

  abyssOnKill(killer, victim) {
    if (!killer?.isPlayer || !victim) return;
    if (!this.isActive(killer)) return;
    const a = this._abyssEnsure(killer);
    if (!a) return;
    const key = String(victim.protoId || victim.id || '').split('/').pop();
    const nm = String(victim.name || '');
    const id = `${key} ${nm}`;
    const bump = (k) => { a.kills[k] = (Number(a.kills[k]) || 0) + 1; };
    const notes = [];
    if (/qingmu-yaowang|青木妖王|木青/.test(id)) {
      bump('qingmu');
      this._abyssGrant(killer, 'w-lingjie-tianyuan/jilei-shu-shang');
      this._abyssGrant(killer, 'w-lingjie-wilds/wuse-kongque-xue');
      notes.push('青木妖王木青考驗已過，傳你《祭雷術》上半部並贈五色孔雀真血（驚蟄十二變第 3 變）。');
    } else if (/liuzu-yaowang|六足妖王|六足/.test(id)) {
      bump('liuzu'); a.liuzu = true;
      notes.push('六足妖王吐露冥河神乳方位：冥河神乳潭最深處，古僧遺骸之下。');
    } else if (/dixue-laoguai|地血老怪|地血/.test(id)) {
      bump('dixue'); a.dixue = true;
      this._abyssGrant(killer, 'w-lingjie-tianyuan/mojing-zhen-tuzhi');
      this._abyssGrant(killer, 'w-lingjie-tianyuan/zixue-tuzhi');
      notes.push('地血老怪傳紫血傀儡秘術與符陣之道：解鎖【紫血傀儡】與【魔晶傀儡陣】煉製圖紙。');
    } else if (/lan-guipo|藍鬼婆|蓝鬼婆|鬼婆/.test(id)) {
      bump('languipo'); a.yuanyaoRescued = true; a.yanliRescued = true;
      notes.push('【地淵斬鬼婆・救雙嬌】藍鬼婆伏誅，元瑤（鬼道）與妍麗正式歸隊，可 dualcult 元瑤。');
    } else if (/huangyuan-zi|黃元子|黄元子/.test(id)) {
      bump('huangyuan');
      if (a.kills.bumie) { a.qingyuan = true; notes.push('黃元子與不滅天尊雙雙伏誅，青元子大乘渡劫得成，三全道人倉皇遁走！'); }
    } else if (/bumie-tianzun|不滅天尊|不灭天尊/.test(id)) {
      bump('bumie');
      if (a.kills.huangyuan) { a.qingyuan = true; notes.push('黃元子與不滅天尊雙雙伏誅，青元子大乘渡劫得成，三全道人倉皇遁走！'); }
    } else if (/sanquan-daoren|三全道人/.test(id)) {
      bump('sanquan'); notes.push('三全道人伏誅——原著中他見勢不妙便倉皇遁走。');
    } else if (/lingyuan-huashen|凌源聖祖化身|凌源化身/.test(id)) {
      bump('lingyuan'); a.lingyuan = true;
      notes.push('正面重創凌源聖祖化身，魔威潰散，你揚長而去。');
    } else if (/mengluo-shuyao|夢羅靈樹|梦罗灵树/.test(id)) {
      bump('mengluo'); notes.push('夢羅靈樹禁制已破，可潛入木棉聖樹核心。');
    } else if (/tuntian-shizu|吞天聖祖/.test(id)) {
      bump('tuntian'); a.mumian = true;
      notes.push('【木族覆滅】魔族大軍與吞天聖祖突襲木棉城，木族聖樹被毀、大長老血戰隕落，靈界魔劫全面升級！');
    } else if (/yanzunzhe|煙尊者|烟尊者/.test(id)) {
      bump('yanzunzhe'); a.yanzunzhe = true;
      notes.push('倚天城戰場一擊斬殺煙尊者，魔界陰陽二剎已現身合圍。');
    } else if (/yinsha|陰剎|阴刹/.test(id)) {
      bump('yinsha');
      notes.push('陰剎伏誅，彩光塔門戶大開；陽剎與血光聖祖分神仍在追擊。');
    } else if (/yangsha|陽剎|阳刹|xueguang-fenshen|血光聖祖分神|血光分身/.test(id)) {
      bump(/yangsha|陽剎|阳刹/.test(id) ? 'yangsha' : 'xueguangFenshen');
      if (a.kills.yinsha) {
        a.yitian = true;
        this._abyssGrant(killer, 'w-lingjie-tianyuan/ziyan-ding');
        a.ziyan = true;
        notes.push('【倚天之戰】破彩光塔突圍、智退血光分神，順勢奪得重寶【紫言鼎】！');
      }
    } else if (/huangliang-shiling|黃粱石靈|黄粱石灵/.test(id)) {
      bump('huangliang'); a.huangliang = true;
      notes.push('捕捉天地異靈黃粱石靈；若持有鎮魔鎖，可於此地輸入 lingjie abyss huntun 抽取混沌二氣。');
    } else if (/yuansha-huashen|元剎化身|元刹化身/.test(id)) {
      bump('yuansha'); a.yuansha = true;
      notes.push('元剎化身被擊退；黑雨上人已遭其滅殺，血光分身雙路追殺之局暫解。');
    } else if (/xiuluozhu-zuzhu|修羅蛛族主|修罗蛛族主/.test(id)) {
      bump('xiuluo'); notes.push('修羅蛛族主敗退，修羅蛛一族願與你結盟，少主櫻仙子可隨行歷練。');
    } else if (/biying|碧影/.test(id)) {
      bump('biying'); a.biyingMet = true;
      notes.push('碧影之約擂台主碧影親自下場印證你的實力。');
    } else if (/xiongsi-wang|凶司王/.test(id)) {
      bump('xiongsi'); a.xiongsi = true;
      if (a.fogu) {
        a.biying = true; a.yuangang = true;
        this._abyssGrant(killer, 'w-lingjie-tianyuan/yuangang-zhao');
        notes.push('【碧影之約】連克凶司王與佛骨王奪得頭名！獎勵：仙界防禦秘術【元罡罩】（lingjie abyss yuangang 開啟）。');
      }
    } else if (/fogu-wang|佛骨王/.test(id)) {
      bump('fogu'); a.fogu = true;
      if (a.xiongsi) {
        a.biying = true; a.yuangang = true;
        this._abyssGrant(killer, 'w-lingjie-tianyuan/yuangang-zhao');
        notes.push('【碧影之約】連克凶司王與佛骨王奪得頭名！獎勵：仙界防禦秘術【元罡罩】（lingjie abyss yuangang 開啟）。');
      }
    } else if (/minghe-qinglong|冥河青龍|冥河青龙/.test(id)) {
      bump('qinglong'); a.qinglongSlain = true;
      notes.push('冥河青龍伏誅，重返天淵宿敵已滅，可於冰鳳雪峰重逢冰鳳。');
    }
    if (notes.length) killer.tell(`【地淵・四大史詩】${notes.join('；')}\n`);
  },

  abyssHuntun(p) {
    const a = this._abyssEnsure(p);
    if (!a) return '修仙系統尚未開啟。\n';
    if (a.huntun && a.baolin) return '混沌二氣早已抽取煉化，豹麟獸亦已化形；可 lingjie abyss jilei 習《祭雷術》。\n';
    if (!a.huangliang) return '尚未捕捉天地異靈【黃粱石靈】：請至黃泉地火之地（w-lingjie-xuetian/huangquan-earthfire）擊敗它。\n';
    if (!(a.zhenmo || this._abyssInvHas(p, 'zhenmo-suo'))) return '你身上沒有上古魔寶【鎮魔鎖】，無法抽取混沌二氣。\n';
    const lines = [];
    if (!a.huntun) {
      a.huntun = true; a.zhenmo = true;
      this._abyssGrant(p, 'w-lingjie-tianyuan/huntun-erqi');
      lines.push('自鎮魔鎖中抽出【混沌二氣】，解鎖【混沌二氣護體／破甲】；車騎恭因果已了，鎮魔鎖可擲回魔界。');
    }
    if (!a.baolin) {
      a.baolin = true;
      try { this.world.d.pet?.grantBaolin?.(p); } catch (err) { swallow('lingjie.abyssHuntun', err); /* 靈寵選配 */ }
      lines.push('【豹麟獸化形】返程途中豹麟獸正式化形，納入 pet 系統並支援 4 格靈寵裝備（強化先手與火雷協戰）。');
    }
    return `【地淵・鎮魔鎖終章】\n  ${lines.join('\n  ')}\n`;
  },

  abyssLearnJilei(p) {
    const a = this._abyssEnsure(p);
    if (!a) return '修仙系統尚未開啟。\n';
    if (a.jilei) return '你已習得《祭雷術》上半部：辟邪神雷威力 +30%。\n';
    if (!this._abyssInvHas(p, 'jilei-shu-shang')) return '你沒有《祭雷術》上半部（地淵三層・青木妖殿擊敗青木妖王木青可得）。\n';
    try { this.world.d.fanren?.consumeItem?.(p, 'w-lingjie-tianyuan/jilei-shu-shang', 1); } catch (err) { swallow('lingjie.abyssLearnJilei', err); /* 消耗失敗仍習得 */ }
    a.jilei = true;
    return '【祭雷術・上半部】習得完成：辟邪神雷威力 +30%（對魔物、辟邪、雷屬神通傷害已套用）。\n';
  },

  abyssMusheng(p) {
    const a = this._abyssEnsure(p);
    if (!a) return '修仙系統尚未開啟。\n';
    if (a.musheng) return `你已煉化【木生珠】：${a.mushengUsed ? '不滅之體已觸發過一次（本局用盡）' : '致命傷害時將自動觸發一次「不滅之體」滿血再生'}。\n`;
    const room = p?.room?.()?.id || '';
    if (room !== 'w-lingjie-lingzu/mumian-tree-core') return '須潛入木族聖地「木棉聖樹核心」（w-lingjie-lingzu/mumian-tree-core）方能奪取保命神珠木生珠。\n';
    const L = this.world.d.fanren.levelOf(p);
    if (L < 1688) return `【境界不足】潛入木棉城奪木生珠須大乘期（L1688+），目前 L${L}。\n`;
    a.musheng = true;
    this._abyssGrant(p, 'w-lingjie-tianyuan/musheng-zhu');
    return '【木生珠・不滅之體】奪得並煉化保命神珠木生珠：致命傷害時將自動觸發一次「不滅之體」滿血再生（本局一次）。\n';
  },

  abyssYuangGang(p) {
    const a = this._abyssEnsure(p);
    if (!a) return '修仙系統尚未開啟。\n';
    if (!a.yuangang) return '尚未取得【元罡罩】：請於碧影強者擂台連克凶司王與佛骨王，奪得「碧影之約」頭名。\n';
    if (a.yuangangRounds > 0) return `【元罡罩】仙元護罡尚在（剩 ${a.yuangangRounds} 回合）：全傷害減免 45%，並免疫控場。\n`;
    a.yuangangRounds = 3;
    return '【元罡罩】仙元護罡展開：3 回合內全傷害減免 45%，並免疫多數負面控場（震撼失神／五行封禁）。\n';
  },

  abyssQingluan(p) {
    const a = this._abyssEnsure(p);
    if (!a) return '修仙系統尚未開啟。\n';
    if (a.qingluanBlood) return '你已取得青鸞真血並得冰鳳元陰之氣；驚蟄十二變第 10 變【青鸞變】機緣已開。\n';
    const room = p?.room?.()?.id || '';
    const L = this.world.d.fanren.levelOf(p);
    if (room !== 'w-lingjie-tianling/ice-phoenix-peak') return '須重返風元妖族的「冰鳳雪峰」（w-lingjie-tianling/ice-phoenix-peak）與冰鳳重逢。\n';
    if (L < 1580) return `【境界不足】重返天淵重逢冰鳳須合體期（L1580+），目前 L${L}。\n`;
    a.icePhoenix = true; a.qingluanBlood = true;
    this._abyssGrant(p, 'w-lingjie-wilds/qingluan-jingxue');
    return '【重返天淵】與冰鳳重逢，獲冰鳳元陰之氣（雙修契合度與極寒抗性大增），並取得【青鸞真血】（驚蟄十二變第 10 變・青鸞變）。\n';
  },

  abyssText(p) {
    const a = this._abyssEnsure(p);
    if (!a) return '修仙系統尚未開啟。\n';
    const k = a.kills || {};
    const mark = (b) => (b ? '✔' : '○');
    const kingDone = { 'qingmu-yaowang': k.qingmu, 'liuzu-yaowang': k.liuzu || a.liuzu, 'dixue-laoguai': k.dixue || a.dixue, 'lan-guipo': k.languipo };
    const stOf = {
      zhenmo: [!!a.zhenmo || this._abyssInvHas(p, 'zhenmo-suo'), !!a.yitian, !!a.huntun, !!a.baolin],
      tianyuan: [!!a.qinglongSlain, !!a.qingluanBlood, !!a.lingyuan],
      minghe: [!!a.qingyuan, !!a.musheng, !!a.mumian],
      biying: [!!a.xiongsi, !!a.fogu, !!a.yuangang],
    };
    const lines = [
      '╔══════ 地淵四大妖王與四大史詩（v118）══════╗',
      '  【地淵四大妖王】',
      ...ABYSS_FOUR_KINGS.map((x) => `   ${mark(kingDone[x.id])} ${x.floor}【${x.title}】${x.name}${x.alias ? `（${x.alias}）` : ''} L${x.level}｜${x.room}｜傳承：${x.legacy}`),
      '  【四大史詩主線】',
      ...ABYSS_STORIES.map((s) => {
        const st = stOf[s.id] || [];
        const done = st.filter(Boolean).length;
        const num = { zhenmo: '①', tianyuan: '②', minghe: '③', biying: '④' }[s.id];
        const nextIdx = st.findIndex((x) => !x);
        const obj = nextIdx >= 0 && Array.isArray(s.objectives) ? s.objectives[nextIdx] : null;
        const head = `   ${num} ${s.name}（${s.levels}）${done}/${s.steps.length}：${s.steps.map((t, i) => `${mark(st[i])}${t}`).join('　')}`;
        return obj ? `${head}\n      ↳ 下一步：${obj.room}｜目標：${obj.npc}｜${obj.action}` : head;
      }),
      '  【奇寶與秘術】',
      `   鎮魔鎖 ${mark(a.zhenmo || this._abyssInvHas(p, 'zhenmo-suo'))}｜混沌二氣 ${mark(a.huntun || this._abyssInvHas(p, 'huntun-erqi'))}｜紫言鼎 ${mark(a.ziyan || this._abyssInvHas(p, 'ziyan-ding'))}｜木生珠 ${mark(a.musheng)}（${a.mushengUsed ? '已觸發' : '待觸發'}）`,
      `   元罡罩 ${mark(a.yuangang)}（${a.yuangangRounds > 0 ? `護罡中 ${a.yuangangRounds} 回合` : '未開啟'}）｜《祭雷術》上半部 ${mark(a.jilei)}｜豹麟獸化形 ${mark(a.baolin)}｜青鸞真血 ${mark(a.qingluanBlood)}`,
      '  【全階段傀儡】',
      '   deploy 1–5 元後傀儡（L666+）／魔晶傀儡（L987+，切換【魔晶重斬】／【魔晶盾牆】）／紫血傀儡（L1300+，反彈 20% 煞氣）／蟹道人（L1940）。',
      '  指令：lingjie abyss｜lingjie abyss huntun｜jilei｜musheng｜yuangang｜qingluan｜formation <重斬|盾牆>。',
    ];
    return lines.join('\n') + '\n';
  },

  abyssCommand(p, raw = '') {
    const a = this._abyssEnsure(p);
    if (!a) return '修仙系統尚未開啟。\n';
    const txt = String(raw || '').trim();
    const head = (txt.split(/\s+/)[0] || '').toLowerCase();
    const arg = txt.slice((txt.split(/\s+/)[0] || '').length).trim();
    if (!txt || /^(status|狀態|状态|show|進度|进度)$/.test(head)) return this.abyssText(p);
    if (/^(huntun|混沌|混沌二氣|混沌二气)$/.test(head)) return this.abyssHuntun(p);
    if (/^(jilei|祭雷|祭雷術)$/.test(head)) return this.abyssLearnJilei(p);
    if (/^(musheng|木生珠)$/.test(head)) return this.abyssMusheng(p);
    if (/^(yuangang|元罡|元罡罩)$/.test(head)) return this.abyssYuangGang(p);
    if (/^(qingluan|青鸞|青鸾)$/.test(head)) return this.abyssQingluan(p);
    if (/^(formation|陣型|阵型|zhenxing)$/.test(head)) return this.world.d.fanren?.setPuppetFormation?.(p, arg) || '';
    return this.abyssText(p);
  },

  tryMushengRebirth(t, dmg) {
    if (!t?.isPlayer) return false;
    const a = this._abyssEnsure(t);
    if (!a?.musheng || a.mushengUsed) return false;
    if ((Number(t.hp) || 0) - (Number(dmg) || 0) > 0) return false;
    a.mushengUsed = true;
    t.hp = t.maxHp;
    try { this.world.d.login?.sendVitals?.(t); } catch (err) { swallow('lingjie.tryMushengRebirth', err); /* 選配 */ }
    if (t.room?.()) this.world.d.combat?.msg?.(t.room(), '{HIY}【木生珠・不滅之體】{NOR}$N體內生機轟然爆發，致命傷瞬息癒合，滿血再生！', t, t);
    else t.tell?.('{HIY}【木生珠・不滅之體】{NOR}致命一擊落下的瞬間，木生珠生機爆發，你滿血再生！\n');
    return true;
  },

  immuneControl(t) {
    if (!t?.isPlayer) return false;
    const a = this._abyssEnsure(t);
    if (!a || !(Number(a.yuangangRounds) > 0)) return false;
    t.tell?.('{HIC}【元罡罩】仙元護罡流轉，負面控場被盡數擋在罡氣之外！{NOR}\n');
    return true;
  },

  tickAbyssTurn(t) {
    if (!t?.isPlayer) return;
    const a = this._abyssEnsure(t);
    if (!a || !(Number(a.yuangangRounds) > 0)) return;
    a.yuangangRounds = Math.max(0, Number(a.yuangangRounds) - 1);
    if (a.yuangangRounds <= 0) {
      a.yuangangRounds = 0;
      t.tell?.('{HIC}【元罡罩】仙元護罡散去，可再次輸入 lingjie abyss yuangang 開啟（每 3 回合）。{NOR}\n');
    }
  },
  _sagaEnsure(p) {
    const s = p?.fanren?.lingjie;
    if (!s) return null;
    if (!s.saga || typeof s.saga !== 'object' || Array.isArray(s.saga)) s.saga = this.sagaDefault();
    for (const [k, v] of Object.entries(this.sagaDefault())) if (s.saga[k] === undefined) s.saga[k] = (v && typeof v === 'object') ? {} : v;
    return s.saga;
  },
  _sagaInvHas(p, key) {
    return (p?.inv || []).some((it) => String(it.protoId || '').split('/').pop() === key || (it.ids || []).includes(key));
  },
  _sagaConsume(p, key, n = 1) {
    let need = n;
    for (const it of [...(p?.inv || [])]) {
      if (need <= 0) break;
      const bare = String(it.protoId || '').split('/').pop();
      if (bare !== key && !(it.ids || []).includes(key)) continue;
      it.moveTo?.(null); need--;
    }
    return need === 0;
  },
  formCount(p) {
    const s = p?.fanren?.lingjie;
    if (!s) return 0;
    let n = 0;
    for (const f of JINGZHE_FORMS) {
      if (s.bloods?.[f.id]) { n++; continue; }
      if (this._sagaInvHas(p, f.bloodItem)
        || (f.id === 'kumpeng' && this._sagaInvHas(p, 'tianpeng-feather'))
        || (f.id === 'wuse' && this._sagaInvHas(p, 'wuse-peacock-feather'))) n++;
    }
    return n;
  },
  sagaBuddhaStage(p) { return Number(this.sagaState(p)?.buddha) || 0; },
  sagaXiedaoStage(p) { return Number(this.sagaState(p)?.xiedao) || 0; },
  sagaHpMult(p) { return this.sagaBuddhaStage(p) >= 1 ? 1.12 : 1; },
  sagaNeiliMult(p) { return this.sagaState(p)?.mingheDrunk ? 1.15 : 1; },
  sagaJingMult(p) { return this.sagaState(p)?.mingheDrunk ? 1.15 : 1; },
  sagaResonanceCapBonus(p) { return this.formCount(p) >= 12 ? 0.15 : 0; },
  sagaDeviationBlock(p) { return !!this.sagaState(p)?.relic; },
  _sagaDemon(t) {
    if (!t) return false;
    const id = String(t.protoId || t.id || '');
    const nm = String(t.name || '');
    return /w-lingjie-mojie\//.test(id) || /馬良|血光|六極|元魘|涅槃|寶花|魔|血祭|煞/.test(nm) || (t.flags || []).some((f) => f === 'demon' || f === 'mo');
  },
  _sagaFounder(t) {
    if (!t) return false;
    const id = String(t.protoId || t.id || '');
    const nm = String(t.name || '');
    return /maliang|liuji|blood-light|xueguang|yuanyan|niepan|baohua/.test(id) || /馬良|六極|血光聖祖|元魘始祖|涅槃始祖|寶花始祖/.test(nm);
  },
  sagaOutgoingMultiplier(a, t, cat = '') {
    const sg = a?.fanren?.lingjie?.saga;
    if (!sg) return 1;
    let m = 1;
    const st = Number(sg.buddha) || 0;
    if (st >= 3) m *= 1.35;
    if (st >= 4 && this._sagaFounder(t)) m *= 1.25;
    if (this.formCount(a) >= 8) m *= 1.08;
    const xd = Number(sg.xiedao) || 0;
    if (xd >= 5 && this._sagaFounder(t)) m *= 1.15;
    if (xd >= 4 && this._sagaDemon(t)) m *= 1.1;
    return m;
  },
  sagaIncomingMultiplier(t, a, opts = {}) {
    const sg = t?.fanren?.lingjie?.saga;
    if (!sg) return 1;
    let m = 1;
    const st = Number(sg.buddha) || 0;
    if (st >= 1 && this._sagaDemon(a)) m *= 0.9;
    if (st >= 2 && this._sagaDemon(a)) m *= 0.95;
    if (this.formCount(t) >= 8) m *= 0.92;
    return m;
  },
  noteSagaTemper(p, room) {
    const s = p?.fanren?.lingjie;
    if (!s?.active) return false;
    const rid = String(room?.id || '');
    if (!rid.endsWith('/sha-temper-pool')) return false;
    const sg = this._sagaEnsure(p);
    if (!sg) return false;
    sg.shaTempered = true;
    this.syncSaga(p, s);
    return (Number(sg.buddha) || 0) >= 3;
  },
  syncSaga(p, s = null) {
    if (!p?.isPlayer) return null;
    const st = s || p.fanren?.lingjie;
    if (!st?.active) return null;
    const w = this.world;
    const F = w?.d?.fanren;
    const sg = this._sagaEnsure(p);
    if (!sg) return null;
    const L = F?.levelOf?.(p) || Number(p.level) || 1;
    const roomId = String(p.room?.()?.id || '');
    const notes = [];
    const has = (k) => this._sagaInvHas(p, k);
    if ((Number(sg.buddha) || 0) < 1 && L >= 459 && has('mingwang-page')) {
      this._sagaConsume(p, 'mingwang-page', 1);
      sg.buddha = 1;
      notes.push('【佛門築體・明王初成】《明王訣》殘頁化入周身經脈：氣血上限 +12%、對魔氣煞氣傷害減免 +10%。');
    }
    if (!sg.relic && L >= 987 && has('vajra-relic')) {
      this._sagaConsume(p, 'vajra-relic', 1);
      sg.relic = true; sg.buddha = Math.max(Number(sg.buddha) || 0, 2);
      notes.push('【凝煉金剛舍利】佛門金剛舍利入駐神識海（獨立佛道印記，不佔靈獸位）：免疫魔念侵蝕，修習《梵聖真魔功》不走火入魔。');
    }
    if ((Number(sg.buddha) || 0) < 2 && sg.relic) sg.buddha = 2;
    if ((Number(sg.buddha) || 0) < 3 && L >= 1369 && sg.relic && sg.shaTempered) {
      sg.buddha = 3;
      notes.push('【金銀雙相・梵聖小成】金剛舍利與洗煞池淬體共鳴：物理與魔元雙增傷 +35%，渡劫雷擊自動抵擋一次。');
    }
    if ((Number(sg.buddha) || 0) < 4 && L >= 1688 && sg.relic && st.nirvanaThree) {
      sg.buddha = 4;
      notes.push('【涅槃三變・三頭六臂】舍利共鳴徹底補全：對魔界始祖與真仙馬良額外破魔真傷 +25%。');
    }
    let xd = Number(sg.xiedao) || 0;
    if (xd < 1 && L >= 1111 && has('xiedao-dormant')) {
      xd = 1; sg.xiedao = 1;
      notes.push('【蟹道人覺醒・一・廣寒拾骸】取得沉睡的黃金蟹傀儡（破損仙傀，尚未可出戰）。');
    }
    if (xd === 1 && L >= 1250 && roomId.endsWith('/thousand-thunder-core') && this._sagaConsume(p, 'thunder-crystal', 10)) {
      xd = 2; sg.xiedao = 2;
      notes.push('【蟹道人覺醒・二・雷鳴蓄電】十顆天雷晶引九天紫霄神雷灌注，傀儡外殼亮起金色仙紋（進度 30%）。');
    }
    if (xd === 2 && L >= 1450 && (Number(p.fanren?.fabao?.natal?.temper) || 0) >= 5 && this._sagaConsume(p, 'minghe-shenru', 1)) {
      xd = 3; sg.xiedao = 3;
      notes.push('【蟹道人覺醒・三・金雷引脈】青竹蜂雲劍引辟邪神雷＋冥河神乳溫養核心仙陣，蟹道人首次睜眼（進度 60%）。');
    }
    if (xd === 3 && L >= 1688 && (roomId.endsWith('/sha-temper-pool') || sg.shaTempered || p.trialPassed === 'daxing' || st.trialPassed === 'daxing')) {
      xd = 4; sg.xiedao = 4;
      try { if (!this._sagaInvHas(p, 'xiedaoren-core')) F?.grantItem?.(p, 'w-lingjie-mojie/xiedaoren-core', 1); } catch (err) { swallow('lingjie.syncSaga', err); /* 選配 */ }
      notes.push('【蟹道人覺醒・四・魔劫喚醒】偽仙傀儡・蟹道人正式甦醒，可於 deploy 槽部署（免疫禁法、金色仙雷破盾）。');
    }
    if (xd === 4 && L >= 1951 && (st.maliangSlain || roomId.endsWith('/fengyuan-blood-altar') || roomId.endsWith('/mojie-ancestor-summit'))) {
      xd = 5; sg.xiedao = 5;
      notes.push('【蟹道人覺醒・五・終局並肩】風元血祭終戰中，蟹道人可硬抗真仙馬良一記神通，為你開破境輸出窗口。');
    }
    let fc = 0;
    for (const f of JINGZHE_FORMS) {
      if (st.bloods?.[f.id] || this._sagaInvHas(p, f.bloodItem)) { fc++; continue; }
      if (f.id === 'kumpeng' && this._sagaInvHas(p, 'tianpeng-feather')) { fc++; continue; }
      if (f.id === 'wuse' && this._sagaInvHas(p, 'wuse-peacock-feather')) { fc++; continue; }
    }
    if (fc >= 4 && !sg.formDualSwitch) { sg.formDualSwitch = true; notes.push('《驚蟄十二訣》修成四變：解鎖「雙相切換」——戰中可無冷卻切換真靈法相。'); }
    if (fc >= 8 && !sg.formAura) { sg.formAura = true; notes.push('《驚蟄十二訣》修成八變：解鎖「真靈威壓」——全隊真靈光環，增傷 +8%、減傷 8%。'); }
    if (fc >= 12 && !sg.formUnity) { sg.formUnity = true; notes.push('《驚蟄十二訣》修成十二變：解鎖「十二真靈合一」——法體共鳴上限 +15%。'); }
    if (notes.length) {
      for (const n of notes) { try { p.tell?.('{HIY}' + n + '{NOR}\n'); } catch (err) { swallow('lingjie.syncSaga', err); /* 無訊息通道 */ } }
    }
    return sg;
  },
  drinkMinghe(p) {
    const st = this.ensureState(p);
    if (!st?.active) return '你尚未踏入靈界篇，無法飲用冥河神乳。\n';
    this.syncSaga(p, st);
    const sg = this._sagaEnsure(p);
    if (sg.mingheDrunk) return '你已飲過冥河神乳，藥力早已化入經脈。\n';
    if (!this._sagaConsume(p, 'minghe-shenru', 1)) return '你沒有冥河神乳；可至冥河神乳潭擊敗冥河青龍取得。\n';
    sg.mingheDrunk = true;
    try { this.world.d.login?.sendVitals?.(p); } catch (err) { swallow('lingjie.drinkMinghe', err); /* 選配 */ }
    return '{HIM}你飲下冥河神乳，一股清涼直沖識海與丹田：神識與內力上限永久 +15%。{NOR}\n';
  },
  sagaText(p) {
    const st = this.ensureState(p);
    if (!st?.active) return '你尚未踏入靈界篇；原著經典劇情脈絡須於靈界開啟。\n';
    this.syncSaga(p, st);
    const sg = this._sagaEnsure(p);
    const F = this.world.d.fanren;
    const L = F.levelOf(p);
    const fc = this.formCount(p);
    const buddhaDesc = [
      '尚未入門（L459+ 持《明王訣》殘頁自動築體）',
      '佛門築體・明王初成（氣血 +12%、魔煞減傷 10%）',
      '凝煉金剛舍利（神識海佛道印記、梵聖不走火入魔）',
      '金銀雙相・梵聖小成（物理與魔元雙傷 +35%、渡劫雷擊免一次）',
      '三頭六臂・涅槃三變（舍利共鳴，對始祖與馬良破魔 +25%）',
    ][Math.min(4, Number(sg.buddha) || 0)];
    const xdDesc = [
      '尚未開始（L1111+ 至廣寒古傀儡殿取得沉睡的黃金蟹傀儡）',
      '一・廣寒拾骸：已得破損仙傀（L1250+ 至千雷谷核心蓄電）',
      '二・雷鳴蓄電 30%：已灌注天雷晶（L1450+ 以青竹蜂雲劍＋冥河神乳引脈）',
      '三・金雷引脈 60%：核心仙陣已溫養（L1688+ 於洗煞池或大乘天劫喚醒）',
      '四・魔劫喚醒：蟹道人可 deploy 出戰（免疫禁法、金色仙雷破盾）',
      '五・終局並肩：可硬抗馬良一記神通，開破境輸出窗口',
    ][Math.min(5, Number(sg.xiedao) || 0)];
    const k = sg.kills || {};
    const ch1 = (Number(sg.xiedao) || 0) >= 1 ? '進行中／已踏足' : '未開始';
    const ch2 = (sg.relic || sg.mingheDrunk) ? '進行中／已取得關鍵物' : '未開始';
    const ch3 = (k.heifeng && k.liujiFenshen) ? '已破關（可登玄天劍壇）' : (k.heifeng || k.liujiFenshen ? '進行中' : '未開始');
    const ch4 = (k.liujiShizu && k.xueguang) ? '已連戰魔界二祖' : ((k.liujiShizu || k.xueguang) ? '進行中' : '未開始');
    return [
      '══════ 《凡人修仙傳・靈界篇》原著經典劇情脈絡 ══════',
      `  佛門舍利 × 明王訣 × 梵聖真魔功：第 ${Math.min(4, Number(sg.buddha) || 0)}/4 階｜${buddhaDesc}`,
      `  驚蟄十二訣：已修 ${fc}/12 變｜${sg.formDualSwitch ? '雙相切換✔' : '雙相切換（4 變）'}｜${sg.formAura ? '真靈威壓✔' : '真靈威壓（8 變）'}｜${sg.formUnity ? '十二真靈合一✔（法體共鳴上限 +15%）' : '十二真靈合一（12 變）'}`,
      `  蟹道人覺醒：第 ${Math.min(5, Number(sg.xiedao) || 0)}/5 階段｜${xdDesc}`,
      `  冥河神乳：${sg.mingheDrunk ? '已飲用（神識／內力上限 +15%）' : '未飲用（取得後輸入 lingjie saga minghe 服用）'}｜洗煞池淬體：${sg.shaTempered ? '已完成' : '未完成'}`,
      `  目前等級 L${L}｜玄天斬靈劍：${this._sagaInvHas(p, 'xuantian-zhanling-jian') ? '已持有' : '未持有（苦靈島玄天劍壇）'}`,
      '  四大原著章節：',
      `    ① 廣寒界探秘與蟹道人初獲（L1111–L1368）：${ch1}`,
      `    ② 冥河之地・神乳洗元神（L1200–L1368）：${ch2}`,
      `    ③ 苦靈島大戰・奪玄天斬靈劍（L1450–L1650）：${ch3}`,
      `    ④ 單挑始祖・魔界聖域大戰（L1750–L1965）：${ch4}`,
      '  指令：lingjie saga｜lingjie saga minghe（飲用冥河神乳）｜blood list｜transform <真靈>｜ask 古僧殘魂 about 明王訣／舍利。',
    ].join('\n') + '\n';
  },
  // ── 戰鬥與法體加成匯總（含驚蟄、梵聖涅槃三變、下界武道真意、丹武印記）────
  combatModifiers(p) {
    const s = this.ensureState(p);
    if (!s) return { damageMult: 1, damageTakenMult: 1 };
    const out = { damageMult: 1, damageTakenMult: 1 };
    const merge = (src) => {
      for (const [k, v] of Object.entries(src || {})) {
        if (typeof v === 'number') {
          if (k === 'damageMult' || k === 'damageTakenMult') out[k] = (Number(out[k]) || 1) * (k === 'damageTakenMult' && v <= 0 ? 1 : v);
          else out[k] = (Number(out[k]) || 0) + v;
        } else if (Array.isArray(v)) out[k] = [...v];
        else out[k] = v;
      }
    };
    if (s.activeForm) {
      const form = resolveJingzheForm(s.activeForm);
      if (form) {
        merge(form.combat);
        out.activeForm = form.id;
        out.activeFormName = form.name;
        out.activeAlternate = s.activeAlternate ? (resolveJingzheAlternate(s.activeAlternate)?.name || null) : null;
      }
    }
    if (s.nirvanaThree) {
      merge(FANSHENG_NIRVANA.bonuses);
      out.nirvanaThree = true;
    }
    if (s.legacyPassive) { out.shenshi = (out.shenshi || 0) + 5; out.body = (out.body || 0) + 5; out.legacyPassive = s.legacyPassive.name || LEGACY_PASSIVE.name; }
    if ((s.legacyMarks || []).length) { out.legacyMarks = s.legacyMarks.map((m) => m.name); out.magicResist = (out.magicResist || 0) + 3; out.heartDemonResist = (out.heartDemonResist || 0) + 3; }
    // v118 元罡罩：開啟後全傷害減免 45%（傷害相乘 0.55）並免疫控場 3 回合。
    const ab = s.abyss;
    if (ab && Number(ab.yuangangRounds) > 0) { out.yuangang = true; out.damageTakenMult = (Number(out.damageTakenMult) || 1) * 0.55; }
    return out;
  },
  jingzheModifiers(p) { return this.combatModifiers(p); },
  formModifiers(p) { return this.combatModifiers(p); },
  bixieFormBonus(p) {
    const m = this.combatModifiers(p);
    return Math.max(0, Number(m.bixieDamage) || 0);
  },

  // ── 雷鳴大陸洗靈池 ────────────────────────────────────────────────
  trueBloodCount(p) {
    let n = 0;
    for (const it of p?.inv || []) {
      const k = SHORT(it.protoId);
      if (k === GENERIC_TRUE_BLOOD.item || k === 'jingxue-canpian' || Object.values(JINGZHE_BLOOD_ITEMS).some((b) => b.item === k)) n++;
    }
    return n;
  },

  _consumeTrueBlood(p) {
    const list = p?.inv || [];
    let pick = list.find((it) => SHORT(it.protoId) === GENERIC_TRUE_BLOOD.item)
      || list.find((it) => SHORT(it.protoId) === 'jingxue-canpian')
      || list.find((it) => Object.values(JINGZHE_BLOOD_ITEMS).some((b) => b.item === SHORT(it.protoId)));
    if (!pick) return null;
    const name = pick.name;
    pick.moveTo(null);
    return name;
  },

  rootProfile(p) {
    const F = this.world.d.fanren;
    const s = this.ensureState(p);
    const primary = F.rootOf(p);
    if (!primary) return { primary: null, secondary: null, effectiveRate: 0, purity: 100 };
    const L = F.levelOf(p);
    let primaryRate = primary.rate * (F.purityOf(p) / 100);
    const lateBloom = primary.id === 'wei' && L >= WASH_SPIRIT_POOL.lateBloomMinLevel;
    if (lateBloom) primaryRate += 0.85; // 偽靈根大乘後期反超底蘊：0.65→1.5 等效，再與副靈根並用
    const secondary = s?.secondaryRoot ? { ...s.secondaryRoot } : null;
    const secRate = secondary ? secondary.rate * ((Number(secondary.purity) || 100) / 100) + (lateBloom ? 0.25 : 0) : 0;
    return {
      primary, secondary, purity: F.purityOf(p),
      primaryRate: Math.round(primaryRate * 100) / 100,
      secondaryRate: Math.round(secRate * 100) / 100,
      effectiveRate: Math.round(Math.max(primaryRate, secRate) * 100) / 100,
      lateBloom, lateBloomBonus: lateBloom ? 0.85 : 0,
    };
  },
  effectiveRootRate(p) { return this.rootProfile(p).effectiveRate; },

  washText(p) {
    const F = this.world.d.fanren;
    const s = this.ensureState(p);
    const rp = this.rootProfile(p);
    return [
      '═══ 雷鳴大陸・洗靈池 ═══',
      `  主靈根：${rp.primary ? `${rp.primary.name}（基礎 ${rp.primary.rate} 倍・純度 ${F.purityOf(p)}%）` : '尚未覺醒（先於世家測靈廳或 linggen test 覺醒）'}`,
      `  副異靈根：${rp.secondary ? `${rp.secondary.name}（${rp.secondary.rate} 倍）` : '尚未覺醒（終身僅可覺醒 1 種）'}`,
      `  有效吸納倍率：${rp.effectiveRate || 0}x${rp.lateBloom ? '（偽靈根大乘後期反超生效）' : ''}｜持有可洗靈真血：${this.trueBloodCount(p)} 份`,
      `  洗靈材料：每洗一次消耗 1 份真靈精血（通用真靈精血、精血殘片或任一真靈真血）。`,
      '  提純主靈根：wash purify（純度 +8%，上限 200%）。',
      '  覺醒副靈根：wash awaken <wind|thunder|ice|dark>（風／雷／冰／暗，不可與主靈根相同；終身只可覺醒一種）。',
      '  偽靈根大乘後期（L1688+）會觸發底蘊反超；副靈根同時全額發揮，實現後期逆襲。',
    ].join('\n') + '\n';
  },

  wash(p, arg) {
    const s = this.ensureState(p);
    if (!s?.active) return '你尚未踏入靈界篇；洗靈池位於雷鳴大陸，請先開啟續作。\n';
    const F = this.world.d.fanren;
    const raw = String(arg || '').trim();
    const room = p.room?.()?.id || '';
    if (room !== WASH_ROOM) return `洗靈需親至雷鳴大陸・洗靈池（travel 洗靈池）；此地感受不到池中靈氣。\n`;
    if (!raw || /^(status|狀態|状态|show|list|說明|说明)$/i.test(raw)) return this.washText(p);
    const rp = this.rootProfile(p);
    if (!rp.primary) return '你尚未覺醒主靈根，真血無從洗鍊；請先往世家測靈廳或輸入 linggen test <靈根>。\n';
    if (/^(purify|提純|提纯|洗靈|洗灵|純化|纯化)/i.test(raw)) {
      const before = F.purityOf(p);
      if (before >= 200) return `主靈根純度已達上限 200%，無須再提純。\n`;
      const used = this._consumeTrueBlood(p);
      if (!used) return '【真靈精血不足】洗靈池需要 1 份真靈精血為引；可自真靈王試煉、雷鵬古巢或拍賣會取得，或輸入 blood list 查看真血來源。\n';
      const gain = Math.min(WASH_SPIRIT_POOL.purityGain, 200 - before);
      F.ensure(p).root.purity = before + gain;
      s.washPulse = { mode: 'purify', gain, at: this.world.pulses || 0, used };
      return `你將${used}投入洗靈池，池水頓時泛起五色靈霧，順著經脈滌盪主靈根——靈根純度 +${gain}%（${before}% → ${before + gain}%）。\n`;
    }
    const aw = raw.match(/^(awaken|覺醒|觉醒|副靈根|second)\s*(.*)$/i);
    if (aw) {
      if (s.secondaryRoot) return `你已覺醒副異靈根【${s.secondaryRoot.name}】；洗靈池規定一人終身僅可覺醒 1 種副靈根，不可再增。\n`;
      const choice = aw[2].trim();
      const entry = resolveRootEntry(choice);
      if (!entry || !WASH_SPIRIT_POOL.secondaryRoots.includes(entry.id)) {
        return `請指定要覺醒的副異靈根：${WASH_SPIRIT_POOL.secondaryRoots.map((id) => `${id}（${ROOTS.find((r) => r.id === id)?.name}）`).join('、')}。用法：wash awaken wind。\n`;
      }
      if (rp.primary.id === entry.id) return `你的主靈根已是【${entry.name}】，不可再覺醒同一系作副靈根；請選風／雷／冰／暗中的另一系。\n`;
      const used = this._consumeTrueBlood(p);
      if (!used) return '【真靈精血不足】洗靈池需要 1 份真靈精血為引；可自真靈王試煉、雷鵬古巢或拍賣會取得。\n';
      s.secondaryRoot = { id: entry.id, name: entry.name, rate: entry.rate, type: entry.type, desc: entry.desc, purity: 100, laws: [] };
      p.fanren.secondaryRoot = s.secondaryRoot;
      s.washPulse = { mode: 'awaken', root: entry.id, at: this.world.pulses || 0, used };
      return `你將${used}投入洗靈池，池底五色靈石驟然亮起，一縷${entry.type}系靈光自湧泉鑽入經脈——{HIM}額外覺醒副異靈根【${entry.name}】！{NOR}\n  副靈根 ${entry.rate} 倍，終身只此一種；主靈根與副靈根將按較高有效倍率吸納靈氣。${rp.primary.id === 'wei' ? '你以偽靈根起步，待大乘後期（L1688+）底蘊反超，副靈根將成逆襲關鍵。' : ''}\n`;
    }
    const entry = resolveRootEntry(raw);
    if (entry) return this.wash(p, `awaken ${entry.id}`);
    return `不認識的洗靈指令「${raw}」。用法：wash（查看）｜wash purify（提純）｜wash awaken <wind|thunder|ice|dark>（覺醒副靈根）。\n`;
  },
  purifyRoot(p) { return this.wash(p, 'purify'); },
  awakenSecondaryRoot(p, rootId) { return this.wash(p, `awaken ${rootId}`); },

  // ── 靈界大境界突破：v111 起統一 9 階破境由 cultivate.breakthrough 執行（此為相容舊呼叫入口）──────
  breakthrough(p) {
    const cult = this.world.d.cultivate;
    if (!cult?.breakthrough) return '';
    const r = cult.breakthrough(p);
    return typeof r === 'string' ? r : '';
  },

  // ── 狀態、指令入口 ────────────────────────────────────────────────
  briefLine(p) {
    const F = this.world.d.fanren;
    const s = this.ensureState(p);
    if (!s?.active) return '';
    const o = LINGJIE_ORIGINS[s.origin];
    const form = s.activeForm ? resolveJingzheForm(s.activeForm) : null;
    const rp = this.rootProfile(p);
    return `  靈界篇：${o?.name || s.origin}｜靈根有效倍率 ${rp.effectiveRate || 0}x${rp.secondary ? `（副靈根 ${rp.secondary.name}）` : ''}｜驚蟄真血 ${this.bloodCount(p)}/12${form ? `（法相：${form.name}${s.activeAlternate ? `・${resolveJingzheAlternate(s.activeAlternate)?.name || ''}` : ''}）` : '（未展開）'}｜梵聖涅槃三變：${s.nirvanaThree ? '已補全' : '未補全'}｜本地靈氣加速 ×${this.cultivationMultiplier(p)}`;
  },

  statusText(p) {
    this.install();
    const F = this.world.d.fanren;
    if (!p?.isPlayer) return this.originTableText();
    const s = this.ensureState(p);
    if (!s?.active) {
      return this.originTableText() + '\n{LCYN}目前角色尚未踏入靈界篇；輸入 lingjie start new [root]（預設飛昇）、lingjie start local [root]（本土凡人），或 ascend import <玉簡JSON>（本傳匯入）。{NOR}\n'.replace('{LCYN}', '{CYN}');
    }
    const L = F.levelOf(p);
    const cap = this.world.d.leveling?.realmInfoFor?.(p, L)?.cap || LINGJIE_LEVEL_CAP;
    const o = LINGJIE_ORIGINS[s.origin];
    const rp = this.rootProfile(p);
    const f = p.fanren;
    const st = F.treasureStats(p);
    const form = s.activeForm ? resolveJingzheForm(s.activeForm) : null;
    const alt = s.activeAlternate ? resolveJingzheAlternate(s.activeAlternate) : null;
    const bodyMods = this.world.d.body?.modifiers?.(p);
    const bodyStage = this.world.d.body?.stage?.(p);
    const lines = [
      '╔══════════ 《凡人修仙傳・靈界篇》fanren-mud 續作狀態 ══════════╗',
      `  出身：${o?.name || s.origin}｜位面：${PLANES.lingjie.name}（${PLANES.lingjie.currency}／${PLANES.lingjie.powerUnit}）｜所在：${p.room?.()?.name || '—'}`,
      `  主等級：L${L}（法修／主戰力軌，體修不覆寫）｜體修：L${bodyMods ? (p.fanren?.body?.tiLevel || 1) : 1}（獨立鍛鍊）｜法修境界：${fanrenStageOf(L)}｜大境界鎖頂：L${cap}｜本版上限：L${IMMORTAL_LEVEL_CAP}（靈界 L2026→仙界 L4599）${planeSuppressionFor(p).tag ? `｜{HIY}${planeSuppressionFor(p).tag}{NOR}（實戰有效 L${planeSuppressionFor(p).effectiveLevel}）` : ''}`,
      `  法體雙修：${bodyStage?.label || '銅皮境'}｜${bodyMods?.school === 'pure_fa' ? '純法修' : bodyMods?.school === 'pure_ti' ? '純體修' : '法體雙修'}（比例 ${Math.round((bodyMods?.ratio || 0) * 100)}%）｜共鳴 ×${(bodyMods?.resonanceBonus || 1).toFixed(2)}｜辟穀：${bodyMods?.autoBigu ? '已辟穀' : '一般'}｜輸入 body／temper／stance`,
      `  靈根：${rp.primary ? `${rp.primary.name}（${rp.primary.rate} 倍・純度 ${rp.purity}%）` : '尚未覺醒'}｜副異靈根：${rp.secondary ? rp.secondary.name : '未覺醒'}｜有效吸納：${rp.effectiveRate}x${rp.lateBloom ? '（大乘後期反超）' : ''}`,
      `  掌天瓶：綠液 ${f.bottle.liquid}/${BOTTLE_CAP} 滴｜靈石：${p.gold}`,
      `  化身傀儡 3 槽：${f.slots.map((x, i) => `第${i + 1}槽 ${x ? `${x.name} ${x.hp}/${x.maxHp}` : '空'}`).join('｜')}`,
      `  靈獸：出戰 ${f.pets.active || '無'}｜神識海（${f.pets.sea.length}/2）${f.pets.sea.join('、') || '空'}`,
      `  法寶：本命槽 1 ${f.fabao.natal.name}（${f.fabao.natal.count} 口・溫養 ${f.fabao.natal.temper}/5）｜本命槽 2 ${f.fabao.natal2 ? f.fabao.natal2.name : '空'}｜六格輪盤 ${f.fabao.wheel.length}/6（${f.fabao.wheel.join('、') || '空'}）｜可同時御使 ${st.activeLimit} 件${st.activeLimit >= 4 ? '（四寶連攜）' : ''}`,
      `  驚蟄十二變：真血 ${this.bloodCount(p)}/12｜${form ? `目前展開【${form.name}${alt ? `・${alt.name}` : ''}】` : '尚未展開法相'}｜${F.canJingzheTransform(p) ? 'spirit_rich 完整解鎖' : '此界靈氣不足'}`,
      `  梵聖真魔功：${s.nirvanaThree ? '三頭六臂・涅槃三變已補全（3/3）' : '涅槃三變未補全（可至涅槃始祖殿 ask 涅槃始祖 about 梵聖真魔功）'}`,
      `  下界武道真意：${s.legacyPassive ? '已繼承（神識／體魄 +5%）' : '無'}｜丹武印記：${s.legacyMarks.length ? s.legacyMarks.map((m) => m.name).join('、') : '無'}`,
      `  本土凡人靈氣加速：×${this.cultivationMultiplier(p)}｜六大原作主線：${LINGJIE_STORY_IDS.map((id) => `${LINGJIE_STORY_META[id].title.slice(0, 8)}${p.quests?.linesDone?.includes(id) ? '✔' : p.quests?.lines?.[id] ? '…' : '○'}`).join('｜')}`,
      `  仙界：${IMMORTAL_REALMS.map((r) => `${r.name}L${r.min}–${r.max}`).join('、')}（已開啟，突破真仙後可掛載仙界 {STAT:xj_zones} 大板塊 {STAT:xj_rooms} 房）｜laws: ${JSON.stringify(s.laws || [])}｜tier: immortal`,
      '╚══════════════════════════════════════════════════════════════╝',
      '  指令：guide sects｜guide jingzhe｜guide wash｜guide maliang｜blood list｜transform <真靈>｜wash｜fabao natal <法寶>｜lingjie forms。',
    ];
    return lines.join('\n') + '\n';
  },

  // ── v114 仙界篇：掛載、仙竅／玄竅雙軌、三法合一與仙界狀態 ──────────────
  installXianjie() {
    const w = this.world;
    if (!w) return { rooms: 0, portals: 0, zones: 0 };
    return installXianjieWorld(w);
  },
  isXianjieInstalled() { return !!this.world?.xianjieInstalled; },
  // ── v116 人界篇（24 門派／168 房／曲魂／雙修／五色寒焰） ──────────────
  installRenjie() {
    const w = this.world;
    if (!w) return { rooms: 0, portals: 0, zones: 0 };
    return installRenjieWorld(w);
  },
  isRenjieInstalled() { return !!this.world?.renjieInstalled; },
  // v124：玩家原出身位面（renjie／lingjie／xianjie）；無靈界篇出身資料的舊世界回 null。
  homePlaneOf(p) {
    const key = p?.fanren?.lingjie?.origin;
    if (key === 'renjie') return 'renjie';
    if (key === 'xian') return 'xianjie';
    if (key === 'local' || key === 'ascended' || key === 'import') return 'lingjie';
    const origin = String(p?.origin || '');
    if (origin === 'fanren-renjie') return 'renjie';
    if (origin === 'fanren-xianjie') return 'xianjie';
    if (['fanren-mortal', 'fanren-ascended', 'fanren-import'].includes(origin)) return 'lingjie';
    return null;
  },
  // ── v117 三界逆向回溯：travel plane <renjie|lingjie|xianjie> ──────────────
  // v124：改依玩家個人條件放行（出身位面、飛昇里程碑、等級或仙界狀態），不再以全域 active／已掛載旗標放行。
  travelPlane(p, ref = '') {
    const target = normalizePlane(ref);
    if (!target) return '用法：travel plane <renjie|lingjie|xianjie>（人界／靈界／仙界）。';
    if (!p?.isPlayer) return '只有修士本人能跨界往返。';
    if (p.isFighting()) return '戰鬥中無法跨界；請先脫離戰鬥。';
    const w = this.world;
    const L = Number(w?.d?.leveling?.levelOf?.(p) || p.level || 1);
    const s = this.ensureState(p);
    const home = this.homePlaneOf(p);
    const xs = p?.fanren?.xianjie || null;
    // 已飛昇靈界：出身靈界、人界位階已達化神 L987+、或仙界返降；未飛昇的人界 L1 不可偷渡。
    const ascendedLingjie = home === 'lingjie' || home === 'xianjie' || L >= 987
      || s?.origin === 'ascended' || s?.origin === 'import'
      || (p.quests?.renjieDone?.length || 0) >= RENJIE_MAINLINE.length;
    const ascendedXian = home === 'xianjie' || L >= 2027 || xs?.plane === 'xianjie' || xs?.trueImmortal === true;
    let dest = null;
    let via = '';
    if (target === 'renjie') {
      const canRenjie = home === 'renjie' || home === 'xianjie' || L >= 987
        || s?.origin === 'ascended' || s?.origin === 'import' || (home == null && (s?.active || L > 1110));
      if (!canRenjie) return '尚未飛昇或化神，無法回溯人界（須出身人界、完成飛昇或 L987+）。';
      if (!w.renjieInstalled) this.installRenjie();
      dest = w.room('w-renjie-kunwu/space-node-storm-eye') || w.room('w-renjie-jingzhou/tainan-gate');
      via = '昆吾山空間節點';
    } else if (target === 'lingjie') {
      if (!ascendedLingjie) return '尚未飛昇靈界（須出身靈界、完成飛昇、化神 L987+ 或通關對應主線）。';
      if (!w.lingjieInstalled && typeof this.install === 'function') {
        try { this.install(); } catch (err) { swallow('lingjie.travelPlane', err); /* 非純靈界共用世界可能無需掛載 */ }
      }
      dest = w.room('w-lingjie-tianyuan/feisheng-platform') || w.room('w-lingjie-mojie/feisheng-immortal-dais');
      via = '靈界飛昇台';
    } else if (target === 'xianjie') {
      if (!ascendedXian) return '尚未飛昇仙界（須出身仙界、突破真仙 L2027+ 或完成仙界飛昇）。';
      if (!w.xianjieInstalled) this.installXianjie();
      dest = w.room('w-xianjie-linghuan/linghuan-dais') || w.room('w-xianjie-linghuan/luopo-valley');
      via = '仙界接引台';
    }
    if (!dest) return `目標位面「${target}」尚未掛載，無法前往。`;
    const rank = { renjie: 0, lingjie: 1, xianjie: 2 };
    const from = String(p.room()?.zone || '').match(/^w-(renjie|lingjie|xianjie)-/)?.[1];
    w.d.move.teleport(p, dest);
    if (from && rank[target] > rank[from]) w.d.view?.ceremony(p, { kind: 'ascend', plane: target, result: 'success', from: null, to: { lingjie: '靈界', xianjie: '仙界' }[target], level: L });
    let petNote = '';
    if ((target === 'lingjie' || target === 'xianjie') && p.renjiePetActive) {
      p.renjiePetActive = null;
      petNote = '｜人界出戰靈寵已轉為「常駐被動／洞府護法」（不再雙重出擊，可 cave guard pet <靈寵> 派駐守洞）';
      try { w.d?.ui?.push?.(p, 'puppet'); } catch {}
    }
    const ps = planeSuppressionFor(p, target);
    const sup = ps.tag
      ? `｜{HIY}${ps.tag}{NOR}真實等級 L${ps.realLevel} 暫壓為實戰有效 L${ps.effectiveLevel}`
      : `｜真實等級 L${ps.realLevel}（在此位面無額外壓制）`;
    return `已循${via}跨界抵達【${dest.name}】（${({ renjie: '人界', lingjie: '靈界', xianjie: '仙界' })[target]}）${sup}${petNote}。`;
  },
  renjieText(p) {
    const w = this.world;
    const R = w.d?.renjie;
    const PF = w.d?.partner;
    const FL = w.d?.flame;
    const q = R?.quhunInfo?.(p);
    const b = PF?.bonus?.(p);
    const pets = R?.humanPetBonus?.(p);
    const fl = FL?.stageOf?.(p) || 0;
    return [
      '══════ 人界篇（L1–L1110 化神圓滿→跨界靈界）══════',
      `  ${RENJIE_ZONE_META.length} 大板塊（${RENJIE_ROOM_COUNT} 房・26 門派・17 位雙修女角）：${w.renjieInstalled ? `已掛載（${w.renjieRoomCount || RENJIE_ROOM_COUNT} 房、${w.renjiePortalCount || 0} 座傳送陣）` : '未掛載（輸入 lingjie renjie install）'}`,
      `  曲魂（開局跟班）：第 ${q?.stage || 1}/4 階【${q?.name || '曲魂'}・${q?.form || '凡軀鐵屍'}】（quhun｜quhun upgrade｜quhun deploy）`,
      `  女修雙修《顛鳳培元功》：${b?.learned ? `第 ${b.tier} 重（反哺 +${b.totalPct}%）` : '未修成（partner learn）'}｜隨行 ${b?.active || 0}/3｜後備 ${b?.bench || 0}`,
      `  人界靈寵（5 大）：已收服 ${pets?.count || 0}/5（pet 人界靈寵｜pet tame <靈寵>）`,
      `  五色寒焰：${(p?.coldFlames || []).length}/5｜五子同心魔：${p?.wuziUpgraded ? '五色寒焰・五子同心魔' : '未升級'}｜噬靈天火：第 ${fl}/5 階`,
      `  五行靈根：${FL?.rootsText ? FL.rootsText(p).split('\n').slice(1, -2).join('；') : '（flame 檢核）'}`,
      '  指令：partner／dualcult <女角>／flame／consume <補根奇物>／refine puppet wuzi wuse-hanyan／refine fabao <極山|yuanhe-wujishan>／quhun。',
    ].join('\n') + '\n';
  },
  xianState(p) {
    if (!p) return null;
    const F = this.world?.d?.fanren;
    const f = F?.ensure?.(p);
    if (!f) return null;
    if (!f.xianjie || typeof f.xianjie !== 'object' || Array.isArray(f.xianjie)) f.xianjie = xianStateDefault();
    const base = xianStateDefault();
    for (const [k, v] of Object.entries(base)) {
      if (f.xianjie[k] === undefined) f.xianjie[k] = (v && typeof v === 'object') ? JSON.parse(JSON.stringify(v)) : v;
      else if (v && typeof v === 'object' && !Array.isArray(v)) {
        for (const kk of Object.keys(v)) if (f.xianjie[k][kk] === undefined) f.xianjie[k][kk] = v[kk];
      }
    }
    // v119 冥寒仙府現世：九大事件與擊殺追蹤。
    if (!f.xianjie.minghan || typeof f.xianjie.minghan !== 'object' || Array.isArray(f.xianjie.minghan)) {
      f.xianjie.minghan = { events: {}, kills: {}, moguangTaiyi: false, jinxianPuppet: false };
    }
    const mh = f.xianjie.minghan;
    if (!mh.events || typeof mh.events !== 'object' || Array.isArray(mh.events)) mh.events = {};
    if (!mh.kills || typeof mh.kills !== 'object' || Array.isArray(mh.kills)) mh.kills = {};
    if (!f.xianjie.story || typeof f.xianjie.story !== 'object' || Array.isArray(f.xianjie.story)) {
      f.xianjie.story = { events: {}, kills: {}, xiuluo: { rounds: 0, survived: false, teleported: false }, jinyuan: { state: 'intact', ruins: false, chimeng: false, miaofa: false }, taisui: { jintongDaluo: false, vaultOpened: false } };
    }
    const st120 = f.xianjie.story;
    if (!st120.events || typeof st120.events !== 'object' || Array.isArray(st120.events)) st120.events = {};
    if (!st120.kills || typeof st120.kills !== 'object' || Array.isArray(st120.kills)) st120.kills = {};
    if (!st120.xiuluo || typeof st120.xiuluo !== 'object') st120.xiuluo = { rounds: 0, survived: false, teleported: false };
    if (!st120.jinyuan || typeof st120.jinyuan !== 'object') st120.jinyuan = { state: 'intact', ruins: false, chimeng: false, miaofa: false };
    if (!st120.taisui || typeof st120.taisui !== 'object') st120.taisui = { jintongDaluo: false, vaultOpened: false };
    return f.xianjie;
  },
  xianStageOf(p) {
    const xs = this.xianState(p);
    return xs?.plane === 'xianjie' && Number(this.world?.d?.leveling?.levelOf?.(p) || 0) >= 2027 ? 'xianjie' : 'lingjie';
  },
  // 仙界修練同步：L2027+ 依等級自動開啟仙竅（≥36，最高 1,800）、玄竅（360→1,080→1,800）、累積法則晶絲。
  syncXianjie(p) {
    const w = this.world;
    if (!p?.isPlayer) return null;
    const L = Number(w?.d?.leveling?.levelOf?.(p) || Number(p.level) || 1);
    if (L < 2026) return null;
    const xs = this.xianState(p);
    if (!xs) return null;
    xs.plane = L >= 2027 ? 'xianjie' : 'lingjie';
    xs.xianqiao = Math.max(Number(xs.xianqiao) || 0, Math.min(1800, 36 + Math.max(0, Math.floor((L - 2027) / 16))));
    const xk = L >= 3456 ? Math.min(1800, 1080 + Math.floor((L - 3456) / 5)) : L >= 2789 ? 1080 : L >= 2345 ? 720 : 360;
    xs.xuankong = Math.max(Number(xs.xuankong) || 0, xk, xs.xingyuan ? 720 : 0);
    // 晶絲＝自動累積（每 60 級 1 根）＋章節／事件／首領／兌換所得；自動部分只補差額。
    const auto = Math.max(0, Math.floor((L - 2027) / 60));
    if (xs.silkAuto === undefined) xs.silkAuto = Math.min(Number(xs.silk) || 0, auto);
    if (auto > xs.silkAuto) {
      xs.silk = (Number(xs.silk) || 0) + (auto - xs.silkAuto);
      xs.silkAuto = auto;
    }
    this.creditSilk(p, xs);
    if (L >= 2027 && !this.world.xianjieInstalled) this.installXianjie();
    this.syncAscension(p);
    return xs;
  },
  // G-02 法則晶絲來源：前期主線第 1–4 章（1、1、1、2）、冥寒仙府事件各 1、仙界首領每日 1、仙元石 200 兌 1。
  grantSilk(p, n, why = '') {
    const xs = this.xianState(p);
    if (!xs || !(n > 0)) return 0;
    xs.silk = Math.min(999, (Number(xs.silk) || 0) + n);
    if (why) p.tell?.(`{HIC}法則晶絲 +${n}（${why}），目前 ${xs.silk} 根。{NOR}\n`);
    return xs.silk;
  },
  // 章節與事件的晶絲只發一次；舊角色已完成的也會補記。
  creditSilk(p, xs = this.xianState(p)) {
    if (!xs) return;
    xs.silkCredit ||= {};
    const early = this.world.d.xianstory?.ensure?.(p)?.early?.events || {};
    [1, 1, 1, 2].forEach((n, i) => {
      const id = `q${i + 1}`;
      if (early[id] && !xs.silkCredit[id]) {
        xs.silkCredit[id] = true;
        this.grantSilk(p, n, `仙界前期第 ${i + 1} 章`);
      }
    });
    for (const [id, done] of Object.entries(xs.minghan?.events || {})) {
      if (done && !xs.silkCredit[id]) {
        xs.silkCredit[id] = true;
        this.grantSilk(p, 1, '冥寒仙府事件');
      }
    }
  },
  silkFromBoss(p, victim) {
    const zone = String(victim?.protoId || '').split('/')[0];
    if (!zone.startsWith('w-xianjie-')) return;
    if (!(victim.rank === 'boss' || victim.flags?.has?.('boss'))) return;
    if (Number(this.world.d.leveling?.levelOf?.(p) || 0) < 2027) return;
    const xs = this.xianState(p);
    if (!xs) return;
    const today = new Date().toISOString().slice(0, 10);
    xs.silkBoss ||= {};
    if (xs.silkBoss[victim.protoId] === today) return;
    xs.silkBoss[victim.protoId] = today;
    this.grantSilk(p, 1, `斬殺${victim.name}`);
  },
  exchangeSilk(p, n = 1) {
    const xs = this.xianState(p);
    if (!xs) return '仙界狀態尚未開啟。\n';
    const count = Math.max(1, Math.min(20, Math.floor(Number(n) || 1)));
    const cost = count * 200;
    if ((Number(xs.xianyuanShi) || 0) < cost) return `兌換 ${count} 根法則晶絲需仙元石 ${cost}（目前 ${xs.xianyuanShi || 0}）。\n`;
    xs.xianyuanShi -= cost;
    this.grantSilk(p, count, '仙元石兌換');
    return `以 ${cost} 仙元石換得法則晶絲 ${count} 根（目前 ${xs.silk} 根）。\n`;
  },
  xianLawMastered(p) {
    const xs = this.xianState(p);
    return !!xs && Object.values(xs.laws || {}).some((v) => Number(v) > 0);
  },
  masterXianLaw(p, law = 'shijian', level = 1) {
    const key = ({ 時間: 'shijian', 时间: 'shijian', shijian: 'shijian', 空間: 'kongjian', 空间: 'kongjian', kongjian: 'kongjian', 輪迴: 'lunhui', 轮回: 'lunhui', lunhui: 'lunhui' })[law] || law;
    if (!['shijian', 'kongjian', 'lunhui'].includes(key)) return { ok: false, error: `沒有「${law}」法則；可選 時間／空間／輪迴。` };
    const xs = this.xianState(p);
    if (!xs) return { ok: false, error: '無法讀取仙界狀態。' };
    xs.laws[key] = Math.max(Number(xs.laws[key]) || 0, Math.max(1, Math.round(Number(level) || 1)));
    return { ok: true, law: key, level: xs.laws[key] };
  },
  refineLawSilk(p, n = 1) {
    const xs = this.xianState(p);
    if (!xs) return { ok: false, error: '無法讀取仙界狀態。' };
    xs.silk = Math.min(999, (Number(xs.silk) || 0) + Math.max(1, Math.round(Number(n) || 1)));
    return { ok: true, silk: xs.silk };
  },
  cutXianCorpse(p, which = '') {
    const key = ({ good: 'good', 善: 'good', 善屍: 'good', evil: 'evil', 惡: 'evil', 惡屍: 'evil', self: 'self', 自我: 'self', 自我屍: 'self' })[which] || which;
    if (!['good', 'evil', 'self'].includes(key)) return { ok: false, error: `三屍問道台可斬善屍／惡屍／自我屍（目前輸入「${which}」）。` };
    const xs = this.xianState(p);
    if (!xs) return { ok: false, error: '無法讀取仙界狀態。' };
    xs.shanshi[key] = true;
    return { ok: true, which: key, done: xs.shanshi.good && xs.shanshi.evil && xs.shanshi.self };
  },
  fuseThreeLaws(p) {
    const xs = this.xianState(p);
    if (!xs) return { ok: false, error: '無法讀取仙界狀態。' };
    const has = (k) => Number(xs.laws?.[k]) > 0;
    if (!(has('shijian') && has('kongjian') && has('lunhui'))) return { ok: false, error: '三法合一需先修成時間、空間、輪迴三大至尊法則（缺一不可）。' };
    xs.sanfa = true;
    return { ok: true, sanfa: true };
  },
  // ── G-06 玩家指令：需達等級、前置章節、玉簡與晶絲；斬屍與合一要打贏化身 ──
  xianEndgameText(p) {
    const xs = this.xianState(p) || xianStateDefault();
    const mark = (ok) => (ok ? '✔' : '○');
    return [
      '◎ 仙界終局修行 ◎',
      `  法則：${Object.entries(XIAN_LAWS).map(([k, v]) => `${v.name}${mark(Number(xs.laws?.[k]) > 0)}`).join('／')}（lingjie xianjie law 時間｜空間｜輪迴）`,
      '    第一道：L2300 並完成仙界前期第 4 章；第二、三道：L2789／L3456、持對應法則玉簡、晶絲 15／30 根（不消耗）。',
      `  三屍：${Object.entries(XIAN_CORPSES).map(([k, v]) => `${v.name}${mark(xs.shanshi?.[k])}`).join('／')}（lingjie xianjie corpse 善｜惡｜自我）`,
      `    L4100／4200／4300 於天庭對應的問道台擊敗化身。`,
      `  三法合一：${mark(xs.sanfa)}（lingjie xianjie merge；三法皆成、L4320 於超脫大道台通過合一試煉）`,
    ].join('\n') + '\n';
  },

  requestXianLaw(p, word) {
    const arg = String(word || '').trim();
    if (!arg) return this.xianEndgameText(p);
    const key = lawKeyOf(arg);
    if (!key) return `沒有「${arg}」法則；可選 時間／空間／輪迴。\n`;
    const xs = this.xianState(p);
    if (!xs) return '無法讀取仙界狀態。\n';
    const law = XIAN_LAWS[key];
    if (Number(xs.laws?.[key]) > 0) return `你早已修成${law.name}法則。\n`;
    const L = Number(this.world.d.leveling?.levelOf?.(p) || p.level || 1);
    const count = Object.values(xs.laws || {}).filter((v) => Number(v) > 0).length;
    const lacks = [];
    if (!count) {
      if (L < 2300) lacks.push(`等級需達 L2300（目前 L${L}）`);
      if (!this.world.d.xianstory?.earlyChapterDone?.(p, XIANJIE_EARLY_BY_ID.q4)) lacks.push('完成仙界前期第 4 章「燭龍道拜師」（lingjie xianjie story）');
    } else {
      const [needLevel, needSilk] = count === 1 ? [2789, 15] : [3456, 30];
      this.syncXianjie(p);
      if (L < needLevel) lacks.push(`等級需達 L${needLevel}（目前 L${L}）`);
      if (!this._hasXianItem(p, law.slip) && !((p.skills?.[law.art] || 0) > 0)) lacks.push(`持有${law.book}`);
      if ((Number(xs.silk) || 0) < needSilk) lacks.push(`法則晶絲 ${needSilk} 根（目前 ${xs.silk || 0}）`);
    }
    if (lacks.length) return `尚不能修成${law.name}法則，還缺：\n  ${lacks.join('\n  ')}\n`;
    this.masterXianLaw(p, key, 1);
    return `{HIY}法則本源在識海中凝成——你修成了${law.name}法則！{NOR}\n`;
  },

  requestCorpseTrial(p, word) {
    const arg = String(word || '').trim();
    if (!arg) return this.xianEndgameText(p);
    const key = corpseKeyOf(arg);
    if (!key) return `三屍問道台可斬善屍／惡屍／自我屍（目前輸入「${arg}」）。\n`;
    const xs = this.xianState(p);
    if (!xs) return '無法讀取仙界狀態。\n';
    const c = XIAN_CORPSES[key];
    if (xs.shanshi?.[key]) return `你已經斬過${c.name}了。\n`;
    const L = Number(this.world.d.leveling?.levelOf?.(p) || p.level || 1);
    if (L < c.level) return `尚不能斬${c.name}：等級需達 L${c.level}（目前 L${L}）。\n`;
    if (p.room()?.id !== c.room) return `尚不能斬${c.name}：須親臨天庭「${this.world.room(c.room)?.name || c.name}」。\n`;
    return this.startXianTrial(p, { kind: key, name: `${p.name}的${c.name}化身`, level: c.level });
  },

  requestFusion(p) {
    const xs = this.xianState(p);
    if (!xs) return '無法讀取仙界狀態。\n';
    if (xs.sanfa) return '時・空・輪三法早已合一。\n';
    const has = (k) => Number(xs.laws?.[k]) > 0;
    if (!(has('shijian') && has('kongjian') && has('lunhui'))) return '尚不能三法合一：需先修成時間、空間、輪迴三大至尊法則（缺一不可）。\n';
    const L = Number(this.world.d.leveling?.levelOf?.(p) || p.level || 1);
    if (L < SANFA_TRIAL.level) return `尚不能三法合一：等級需達 L${SANFA_TRIAL.level}（目前 L${L}）。\n`;
    if (p.room()?.id !== SANFA_TRIAL.room) return `尚不能三法合一：須親臨天庭「${this.world.room(SANFA_TRIAL.room)?.name}」接受合一試煉。\n`;
    return this.startXianTrial(p, { kind: 'sanfa', name: '三法合一心劫', level: SANFA_TRIAL.level });
  },

  startXianTrial(p, { kind, name, level }) {
    const w = this.world;
    if (p.isFighting?.()) return '戰鬥中無法開啟試煉。\n';
    for (const l of [...w.livings]) if (l.xianTrial && l.trialFor === p) w.removeLiving(l);
    const id = `xian/trial-${kind}`;
    const base = w.d.cultivate.trialProtoFor({ trial: id, name, entryLevel: level }, p);
    w.protos.set(id, { ...base, name, title: '問道化身', desc: `${name}。擊敗它才能通過這一關。`, ask: {} });
    const foe = w.clone(id);
    foe.trialFor = p;
    foe.xianTrial = kind;
    foe.moveTo(p.room());
    p.room().broadcast(`{HIM}虛空扭曲，${name}自${p.name}身上分化而出！{NOR}\n`, p);
    w.d.combat.startFight(foe, p, 'kill');
    return `{HIM}${name}降臨！擊敗它才能通過。{NOR}\n`;
  },

  onXianTrialKill(p, npc) {
    if (!npc?.xianTrial || npc.trialFor !== p) return false;
    const xs = this.xianState(p);
    if (!xs) return false;
    if (npc.xianTrial === 'sanfa') {
      xs.sanfa = true;
      p.tell('{HIY}時・空・輪三法合一已成：道祖終戰免除天道侵蝕。{NOR}\n');
    } else if (XIAN_CORPSES[npc.xianTrial]) {
      xs.shanshi[npc.xianTrial] = true;
      const all = xs.shanshi.good && xs.shanshi.evil && xs.shanshi.self;
      p.tell(`{HIY}你斬去了${XIAN_CORPSES[npc.xianTrial].name}！${all ? '三屍盡斬，可衝擊道祖。' : ''}{NOR}\n`);
    }
    return true;
  },

  // ── v119 冥寒仙府現世（九大事件）、大周天星元功與金仙傀儡 ────────────────
  minghanState(p) {
    const xs = this.xianState(p);
    return xs?.minghan || null;
  },
  _hasXianItem(p, short) {
    return (p?.inv || []).some((it) => String(it.protoId || '').split('/').pop() === short);
  },
  hasJinxianPuppet(p) {
    if (!p?.isPlayer) return false;
    if (this._hasXianItem(p, 'jinxian-puppet-core')) return true;
    const mh = this.minghanState(p);
    return !!mh?.jinxianPuppet || !!mh?.events?.e6;
  },
  learnXingyuan(p) {
    const xs = this.xianState(p);
    if (!xs) return '仙界狀態尚未開啟。\n';
    if (xs.xingyuan) return '你已修成《大周天星元功》（半部）：玄竅上限推升至 720+ 處。\n';
    if (!this._hasXianItem(p, 'dazhoutian-xingyuan-gong')) {
      return '你沒有《大周天星元功》（半部）：可於冥寒仙府 Event 06 禁地門口由冷焰老祖親授，或於無常盟 mask trade 以 3000 仙元石換取。\n';
    }
    try { this.world.d.fanren?.consumeItem?.(p, 'xian/dazhoutian-xingyuan-gong', 1); } catch (err) { swallow('lingjie.learnXingyuan', err); /* 消耗失敗仍修成 */ }
    xs.xingyuan = true;
    xs.xuankong = Math.max(Number(xs.xuankong) || 0, 720);
    p.skills ||= {};
    p.skills['dazhoutian-xingyuan-gong'] = Math.max(Number(p.skills['dazhoutian-xingyuan-gong']) || 0, 1);
    return '【大周天星元功・半部】修成：引周天星力開玄竅，玄竅上限自 360 處推升至 720+ 處，肉身抗金仙／太乙威壓大幅提升。\n';
  },
  _minghanReady(p, ev) {
    const L = Number(this.world.d.leveling.levelOf(p) || 1);
    if (L < ev.minLevel) return { ok: false, why: `等級需達 L${ev.minLevel}（目前 L${L}）` };
    const room = p.room?.()?.id || '';
    if (room !== ev.room) return { ok: false, why: `須至「${this.world.room(ev.room)?.name || ev.room}」（${ev.room}）` };
    const mh = this.minghanState(p);
    for (const k of ev.kills || []) if (!(Number(mh?.kills?.[k]) > 0)) return { ok: false, why: `尚未擊殺目標 ${k}` };
    return { ok: true };
  },
  _minghanKillName(key) {
    for (const zone of ['w-xianjie-beihan', 'w-xianjie-linghuan', 'w-xianjie-manhuang']) {
      const pr = this.world.protos.get(`${zone}/${key}`);
      if (pr) return pr.name;
    }
    return key;
  },
  tryCompleteMinghan(p) {
    const mh = this.minghanState(p);
    if (!mh) return [];
    const done = [];
    for (const ev of MINGHAN_EVENTS) {
      if (mh.events[ev.id]) continue;
      const r = this._minghanReady(p, ev);
      if (!r.ok) continue;
      mh.events[ev.id] = true;
      this.creditSilk(p);
      const xs = this.xianState(p);
      if (ev.rewardXianyuan) xs.xianyuanShi = (Number(xs.xianyuanShi) || 0) + ev.rewardXianyuan;
      const got = [];
      for (const it of ev.rewardItems || []) {
        try { this.world.d.fanren?.grantItem?.(p, it, 1); got.push(this.world.protos.get(it)?.name || it); } catch (err) { swallow('lingjie.tryCompleteMinghan', err); /* 選配 */ }
      }
      if (ev.mask) { try { this.world.d.wuchang?.grantMask?.(p, ev.mask, '青'); } catch (err) { swallow('lingjie.tryCompleteMinghan', err); /* 選配 */ } }
      if (ev.id === 'e6') mh.jinxianPuppet = true;
      if (ev.id === 'e8') mh.moguangTaiyi = true;
      done.push(ev);
      p.tell(`{HIY}【冥寒仙府現世・Event 0${ev.no} 完成】${ev.name}{NOR}：${got.length ? `獲得${got.join('、')}；` : ''}${ev.rewardXianyuan ? `仙元石 +${ev.rewardXianyuan}；` : ''}${ev.mask ? `第二枚青級面具「${ev.mask}」已解鎖（mask switch ${ev.mask}）；` : ''}${ev.partner ? '解鎖仙界雙修女角（dualcult）；' : ''}${ev.id === 'e8' ? '魔光完成太乙灰仙階段進化；' : ''}${ev.id === 'e6' ? '金仙傀儡已可 deploy；' : ''}\n`);
    }
    return done;
  },
  minghanOnKill(p, victim) {
    if (!p?.isPlayer || !victim) return;
    if (!p.fanren?.xianjie) return;
    const mh = this.minghanState(p);
    if (!mh) return;
    const key = String(victim.protoId || victim.id || '').split('/').pop();
    if (!key) return;
    mh.kills[key] = (Number(mh.kills[key]) || 0) + 1;
    this.tryCompleteMinghan(p);
  },
  minghanCommand(p, raw = '') {
    const xs = this.xianState(p);
    if (!xs) return '仙界狀態尚未開啟。\n';
    const txt = String(raw || '').trim();
    const head = (txt.split(/\s+/)[0] || '').toLowerCase();
    const arg = txt.slice((txt.split(/\s+/)[0] || '').length).trim();
    if (!txt || /^(status|狀態|状态|show|進度|进度)$/.test(head)) return this.minghanText(p);
    if (/^(event|events|事件|任務|任务|complete)$/.test(head)) {
      if (!arg) return this.minghanText(p);
      const no = Number(String(arg).replace(/[^0-9]/g, ''));
      const ev = MINGHAN_EVENTS.find((e) => e.no === no);
      if (!ev) return `沒有 Event ${arg}；輸入 lingjie xianjie minghan 可看 9 大事件清單。\n`;
      const mh = this.minghanState(p);
      if (mh.events[ev.id]) return `Event 0${ev.no}【${ev.name}】已完成。\n`;
      const r = this._minghanReady(p, ev);
      if (!r.ok) return `【Event 0${ev.no} 未達成】${r.why}。\n`;
      const done = this.tryCompleteMinghan(p);
      if (done.some((x) => x.no === ev.no)) return `Event 0${ev.no}【${ev.name}】已完成，獎勵已發放。\n`;
      return `Event 0${ev.no} 條件未齊。\n`;
    }
    if (/^(all|全部)$/.test(head)) return this.minghanText(p);
    return this.minghanText(p);
  },
  minghanText(p) {
    const mh = this.minghanState(p);
    const xs = this.xianState(p);
    const lines = [
      '══════ 冥寒仙府現世・九大任務事件（v119）══════',
      `  仙元石：${xs?.xianyuanShi || 0}｜玄竅：${xs?.xuankong || 0}${xs?.xingyuan ? '（大周天星元功・上限 720+）' : ''}｜金仙傀儡：${this.hasJinxianPuppet(p) ? '可 deploy 金仙傀儡' : '未取得（Event 06）'}`,
      `  魔光太乙灰仙階段：${mh?.moguangTaiyi ? '已煉化太乙灰仙遺骸（Event 08）' : '未達成'}｜Event ${Object.keys(mh?.events || {}).length}/9 完成`,
    ];
    for (const ev of MINGHAN_EVENTS) {
      const done = !!mh?.events?.[ev.id];
      lines.push(`  ${done ? '✔' : '○'} Event 0${ev.no}【${ev.name}】${ev.levels}｜${this.world.room(ev.room)?.name || ev.room}（${ev.room}）`);
      lines.push(`      ${ev.desc}`);
      lines.push(`      條件：${(ev.kills || []).map((k) => `${this._minghanKillName(k)}已擊殺`).join('、') || '無擊殺要求'}${ev.pet ? '、需金童（噬金蟲王）' : ''}`);
    }
    lines.push('  指令：lingjie xianjie minghan｜lingjie xianjie minghan event <1-9>（條件達成後結算）｜lingjie xianjie xingyuan（修習大周天星元功）。');
    return lines.join('\n') + '\n';
  },
  xianjieProgressText(p) {
    const L = Number(this.world?.d?.leveling?.levelOf?.(p) || 1);
    const xs = this.xianState(p) || xianStateDefault();
    const lawTxt = [['shijian', '時間'], ['kongjian', '空間'], ['lunhui', '輪迴']].map(([k, n]) => `${n}${Number(xs.laws[k]) > 0 ? '✔' : '○'}`).join('／');
    const sts = xs.story || {};
    const sc = (pre) => Object.keys(sts.events || {}).filter((k) => k.startsWith(pre)).length;
    return [
      `  當前位面：${L >= 2027 ? '仙界（xianjie）' : '靈界（lingjie）'}｜仙界 {STAT:xj_zones} 大板塊 {STAT:xj_rooms} 房（含黑風海域、冥寒仙府、修羅城、太歲仙府、金源仙宮廢墟、積鱗空境、北冥虛空星海）${this.world?.xianjieInstalled ? '已掛載' : '尚未掛載'}`,
      `  仙竅 ${xs.xianqiao}/1800｜玄竅 ${xs.xuankong}/1800（大周天星元功：${xs.xingyuan ? '已修成・上限 720+' : '未修成'}）｜法則晶絲 ${xs.silk}/10＋`,
      `  冥寒仙府九大事件：${Object.keys(xs.minghan?.events || {}).length}/9 完成｜仙界三大劇情：修羅城 ${sc('x')}/4｜金源仙宮 ${sc('j')}/5（${sts.jinyuan?.state === 'ruins' ? 'jinyuan_ruins' : 'jinyuan_intact'}）｜太歲仙府 ${sc('t')}/4（lingjie xianjie story）｜仙元石 ${xs.xianyuanShi || 0}`,
      `  三法合一：${xs.sanfa ? '已達成✔' : '未達成'}`,
      '  晶絲來源：真仙每 60 級自動凝 1 根｜前期第 1–4 章（1、1、1、2）｜冥寒仙府事件各 1｜仙界首領每日 1｜仙元石 200 兌 1（lingjie xianjie silk）',
    ].join('\n');
  },
  xianjieText(p) {
    const L = Number(this.world?.d?.leveling?.levelOf?.(p) || 1);
    const installed = !!this.world?.xianjieInstalled;
    return [
      '══════ 《凡人修仙傳・仙界篇》v114（L2027–L4599）══════',
      `  境界：真仙 L2027–2344｜金仙 L2345–2788｜太乙 L2789–3455｜大羅 L3456–4320｜道祖 L4321–4599`,
      `  位面：仙界 active=${this.world?.d?.lingjie ? 'true' : 'true'}｜仙元石（1＝10,000 靈石）｜經驗吸收率 ×10｜仙竅／玄竅上限各 1,800`,
      ...this.xianjieProgressText(p).split('\n'),
      `  突破：L2026 大乘圓滿 → 真仙（渡飛昇雷劫＋仙竅≥36）→ 金仙（法則晶絲≥10＋法則入門）→ 太乙（太乙玉仙丹＋三衰劫）→ 大羅（玄竅≥360）→ 道祖（斬盡三屍＋三法合一）`,
      `  仙界 {STAT:xj_zones} 大板塊（{STAT:xj_rooms} 房，含 v119 冥寒仙府＋v120 修羅城／太歲仙府／金源廢墟＋v122 黑山・積鱗・北冥＋v123 黑風海域＋v130 北寒冰原通道與四宗緩衝）：${installed ? '已掛載' : '未掛載（突破真仙或輸入 lingjie xianjie install 掛載）'}`,
      ...XIANJIE_REGIONS.map((r) => `    Zone ${r.zoneNo}・${r.name}（${r.levels}，${r.rooms} 房）`),
      `  17 勢力：${XIANJIE_SECTS.map((s) => s.name).join('、')}`,
      `  仙界藝術 ${XIANJIE_ART_IDS.length + 1} 門（含《大周天星元功》）、仙界奇物 ${XIANJIE_ITEM_IDS.length + 49} 件（含 v130 十七派秘笈信物）、核心角色 ${XIANJIE_CHARACTERS.length} 位、NPC ${XIANJIE_NPC_IDS.length} 位。`,
      '  指令：lingjie xianjie｜lingjie xianjie install｜lingjie xianjie law <時間|空間|輪迴>｜lingjie xianjie corpse <善|惡|自我>｜lingjie xianjie merge｜lingjie xianjie minghan｜lingjie xianjie xingyuan｜lingjie xianjie story（修羅城／金源仙宮／太歲仙府）｜mask（無常盟面具）｜lingjie xianjie status。',
    ].join('\n') + '\n';
  },
  // ── v115 驚蟄十二變完整引導任務鏈（金悅→天鵬試煉→越隆總綱→四階段→仙界真靈萬象昇華）──
  jingzheGuide(p) {
    const s = this.ensureState(p);
    if (!s) return null;
    if (!s.jingzheGuide || typeof s.jingzheGuide !== 'object' || Array.isArray(s.jingzheGuide)) s.jingzheGuide = {};
    const g = s.jingzheGuide;
    if (!Number.isFinite(Number(g.step))) g.step = 0;
    if (typeof g.charter !== 'boolean') g.charter = false;
    if (!Number.isFinite(Number(g.stage))) g.stage = 0;
    if (!Array.isArray(g.refined)) g.refined = [];
    const fc = this.formCount(p);
    const stage = fc >= 12 ? 4 : fc >= 9 ? 3 : fc >= 6 ? 2 : fc >= 3 ? 1 : 0;
    if (stage > Number(g.stage)) g.stage = stage;
    return g;
  },
  jingzheGuideOnAsk(p, npc, topic) {
    if (!p?.isPlayer) return;
    const id = typeof npc === 'string' ? npc : (npc?.protoId || npc?.id || '');
    const tp = String(topic || '');
    if (!/驚蟄|惊蛰|十二變|十二变|真靈|真灵|總綱|总纲|天鵬試煉|天鹏试炼/.test(tp)) return;
    const g = this.jingzheGuide(p);
    if (!g) return;
    let note = '';
    if (/jinyue(?:-xianzi)?/.test(id)) {
      if (g.step < 1) { g.step = 1; note = '【驚蟄引導 Step 01】初聞真靈變：人族亦可藉真靈精血修習飛靈秘術。下一步：前往天鵬試煉台，向白璧討教（或完成試煉）並向雷蘭請益。'; }
    } else if (/leilan/.test(id)) {
      if (g.step < 2) { g.step = 2; note = '【驚蟄引導 Step 02】天鵬試煉考驗：天鵬雙聖已認可你的肉身承受力。下一步：持天鵬試煉憑證至飛靈聖城越隆大殿，ask 越隆老祖 about 驚蟄十二變總綱。'; }
    } else if (/yuelong-laozu/.test(id)) {
      if (g.step < 2) g.step = 2;
      if (!g.charter) { g.charter = true; note = '【驚蟄引導 Step 03】越隆授總綱：獲傳《驚蟄十二訣》總綱！解鎖 refine blood <真血>（靈脈密室煉化）與 transform <法相>；可開始四階段十二真靈血脈試煉。'; }
    } else if (/baize/.test(id)) {
      if (g.charter && g.stage < 2) note = '【驚蟄引導・第二階】蠻荒三尊試煉：雷鵬古巢／苦靈島冰鳳／蠻荒真靈血池，修成六變或以上可續行。';
    } else if (/yuelong-laozu|baize/.test(id) && g.charter && g.stage >= 4) {
      note = '【驚蟄引導・仙界延續】真靈仙血重鑄：已修成十二變，可於蠻荒大荒族祖庭以萬靈血池洗鍊為仙界《真靈萬象身》。';
    }
    if (note) { try { p.tell?.(`{HIY}${note}{NOR}\n`); } catch (err) { swallow('lingjie.jingzheGuideOnAsk', err); /* 無訊息通道 */ } }
  },
  jingzheGuideOnKill(p, victim) {
    const id = String(victim?.protoId || victim?.id || '');
    const nm = String(victim?.name || '');
    if (!/baibi/.test(id) && nm !== '白璧') return;
    const g = this.jingzheGuide(p);
    if (!g) return;
    if (g.step < 2) {
      g.step = 2;
      try { p.tell?.('{HIY}【驚蟄引導 Step 02】天鵬試煉過關：白璧敗退，肉身承受力已證；下一步前往越隆大殿 ask 越隆老祖 about 驚蟄十二變總綱。{NOR}\n'); } catch (err) { swallow('lingjie.jingzheGuideOnKill', err); /* 無訊息通道 */ }
    }
  },
  jingzheGuideText(p) {
    const g = this.jingzheGuide(p);
    if (!g) return '你尚未踏入靈界篇。\n';
    const s = this.pets;
    const fc = this.formCount(p);
    const steps = [
      `Step 01 初聞真靈變（金悅仙子・金悅閣）：${g.step >= 1 ? '✔' : '○'}`,
      `Step 02 天鵬試煉考驗（白璧／雷蘭・天鵬試煉台）：${g.step >= 2 ? '✔' : '○'}`,
      `Step 03 越隆授總綱（越隆老祖・越隆聖殿）：${g.charter ? '✔ 已得《驚蟄十二訣》總綱' : '○'}`,
    ];
    const stageNames = ['第一階・飛靈啟變（山嶽巨猿／游天鯤鵬／五色孔雀，3 變）', '第二階・神禽雷鳳（金翅雷鵬／真鳳／真龍，6 變）', '第三階・古獸鎮域（墨麒麟／上古玄武／蜃龍，9 變）', '第四階・八荒圓滿（青鸞／上古騰蛇／羅睺，12 變）'];
    const stageLines = stageNames.map((n, i) => `  ${n}：${g.stage >= i + 1 ? '✔' : '○'}`);
    const ascended = p.fanren?.xianjie && Number(this.world?.d?.leveling?.levelOf?.(p) || 1) >= 2789;
    return [
      '══════ 《驚蟄十二變》完整引導任務鏈 ══════',
      ...steps.map((x) => `  ${x}`),
      '  四階段・十二真靈血脈（於 aura: spirit_rich 靈脈密室 refine blood <真血>）：',
      ...stageLines,
      `  目前進度：已修 ${fc}/12 變｜${g.charter ? 'refine blood 已解鎖' : '尚未取得總綱（refine blood 未解鎖）'}｜4 變：${fc >= 4 ? '✔' : '○'} 雙相切換｜8 變：${fc >= 8 ? '✔' : '○'} 真靈威壓｜12 變：${fc >= 12 ? '✔' : '○'} 十二真靈合一`,
      `  仙界延續（L2789+ 大荒族祖庭）：${ascended ? '可觸發【真靈仙血重鑄】→ 仙界《真靈萬象身》' : '尚未抵達仙界（目前未達 L2789）'}`,
      '  指令：blood list｜refine blood <真血>｜transform <真靈>｜transform switch <真靈>｜lingjie jingzhe。',
    ].join('\n') + '\n';
  },
  refineBlood(p, itemRef = '') {
    const F = this.world?.d?.fanren;
    const s = this.ensureState(p);
    if (!s?.active) return '你尚未踏入靈界篇；驚蟄十二變的完整法相須在靈界開啟。\n';
    const raw = String(itemRef || '').trim();
    const g = this.jingzheGuide(p);
    if (!raw || /^(status|狀態|状态|list|查看)$/i.test(raw)) return this.jingzheGuideText(p);
    if (!g.charter) return '【未得總綱】《驚蟄十二訣》總綱須先完成引導：金悅仙子 ask 驚蟄十二變 → 天鵬試煉台勝白璧／問雷蘭 → 越隆大殿 ask 越隆老祖 about 驚蟄十二變，方可 refine blood <真血>。\n';
    if (!F.canJingzheTransform(p)) return '【靈氣不足】煉化真靈精血須於 aura: spirit_rich 靈脈密室（耗時 1 回合淬體）。\n';
    const alt = resolveJingzheAlternate(raw);
    const form = alt ? JINGZHE_FORM_BY_ID[alt.formId] : resolveJingzheForm(raw);
    if (!form) return `沒有「${raw}」這種真靈精血；可選：${JINGZHE_FORMS.map((f) => f.name).join('、')}。\n`;
    const bloodKey = alt ? alt.bloodItem : form.bloodItem;
    const already = alt ? !!s.alternates[alt.id] : !!s.bloods[form.id];
    if (already) {
      return `【${alt ? alt.name : form.name}】真血早已煉化（${this.bloodCount(p)}/12），無須重複淬鍊。\n${this.jingzheGuideText(p)}`;
    }
    if (Number(F.levelOf(p)) < form.minLevel) return `【境界不足】煉化「${alt ? alt.name : form.name}」真血須達 L${form.minLevel}（目前 L${F.levelOf(p)}）。\n`;
    const inv = p.inv || [];
    const match = inv.find((it) => SHORT(it.protoId) === bloodKey
      || (form.id === 'kumpeng' && SHORT(it.protoId) === 'tianpeng-feather')
      || (form.id === 'wuse' && SHORT(it.protoId) === 'wuse-peacock-feather'));
    if (!match) return `你身上沒有「${alt ? alt.bloodName : form.bloodName}」；來源：${form.source}（${this.world.room(form.sourceRoom)?.name || form.sourceRoom}）。\n`;
    match.moveTo?.(null);
    if (alt) s.alternates[alt.id] = { at: this.world.pulses || 0, formId: alt.formId, source: 'refine' };
    else s.bloods[form.id] = { at: this.world.pulses || 0, source: form.source, fromRefine: true };
    if (!g.refined.includes(bloodKey)) g.refined.push(bloodKey);
    this.syncSaga(p, s);
    const g2 = this.jingzheGuide(p);
    const fc = this.formCount(p);
    return [
      `{HIY}【驚蟄十二變・煉化${alt ? alt.name : form.name}】你於靈脈密室以靈氣淬鍊精血一回合，真靈法相共鳴成形（${fc}/12）。{NOR}`,
      `  已解鎖：${form.passive}`,
      `  引導進度：第 ${g2.stage}/4 階${g2.stage >= 2 ? '（4 變・雙相切換已解鎖）' : ''}${g2.stage >= 3 ? '（8 變・真靈威壓已解鎖）' : ''}${g2.stage >= 4 ? '（12 變・十二真靈合一已解鎖）' : ''}`,
    ].join('\n') + '\n';
  },
  // ── v115 靈界飛昇仙界完整導引（check／start／exchange＋五階段狀態機）──
  ascensionState(p) {
    const g = this.jingzheGuide(p);
    if (!g) return null;
    if (!g.ascension || typeof g.ascension !== 'object' || Array.isArray(g.ascension)) g.ascension = null;
    return g.ascension;
  },
  ascendCheckText(p) {
    const F = this.world.d.fanren;
    const L = F.levelOf(p);
    const s = this.ensureState(p);
    const fc = this.formCount(p);
    const doneMain = !!(p.quests?.linesDone?.includes('w-lingjie-fengyuan') || s?.maliangSlain || s?.saga?.kills?.liujiShizu);
    const ad = this.ascensionState(p);
    const lines = [
      '══════ 靈界飛昇仙界・前置檢核（L2026 → L2027）══════',
      `  ① 修為境界：${L >= 2026 ? '✔' : '○'} 達靈界大乘圓滿 L2026（目前 L${L}）${L < 2026 ? '——前往魔界單挑始祖或風元血祭終戰累積大乘修為' : ''}`,
      `  ② 主線進度：${doneMain ? '✔' : '○'} 完成靈界終章「風元血祭・斬真仙馬良」${doneMain ? '' : '——請回防風元大陸血祭祭壇'}`,
      `  ③ 防劫籌備（選配）：${s?.saga?.relic || fc >= 8 ? '✔' : '○'} 佛門金剛舍利或驚蟄十二變 ≥8 變可降雷劫傷害（驚蟄 ${fc}/12；舍利 ${s?.saga?.relic ? '有' : '無'}）`,
      `  ④ 靈寵與傀儡收納：✔ 所有出戰靈寵（${this.world.d.pet ? Object.keys(p.pets || {}).length : 0} 位靈寵名冊）與蟹道人自動收入靈獸環／儲物戒同行，將隨同飛昇並開啟仙界化形進階線`,
      '  ⑤ 仙界篇開局：渡飛昇雷劫入真仙（L2027）→ 高升截殺・空間風暴 → 靈寰界落魄山谷甦醒（記憶封塵／仙竅受損）→ 冷焰宗玄竅重塑 → 靈寰跨界飛昇台入北寒仙域。',
      ad ? `  目前飛昇進度：第 ${ad.stage}/5 階段｜記憶封塵：${ad.memorySealed ? '是' : '已解'}｜仙竅受損：${ad.meridianDamaged ? '是' : '已癒'}` : '  目前飛昇進度：尚未開始（輸入 ascend start 於飛昇接引台啟動飛昇雷劫）',
      '  指令：ascend start（於仙界接引台啟動飛昇雷劫）｜ascend exchange <n>（10,000 靈石 → n 仙元石）｜ascend check。',
    ];
    return lines.join('\n') + '\n';
  },
  startAscension(p) {
    const F = this.world.d.fanren;
    const L = F.levelOf(p);
    const s = this.ensureState(p);
    if (!s?.active) return '你尚未踏入靈界篇。\n';
    const doneMain = !!(p.quests?.linesDone?.includes('w-lingjie-fengyuan') || s?.maliangSlain || s?.saga?.kills?.liujiShizu);
    const missing = [];
    if (L < 2026) missing.push(`修為未達大乘圓滿 L2026（目前 L${L}）`);
    if (!doneMain) missing.push('尚未完成「風元血祭・斬真仙馬良」');
    if (missing.length) return `【飛昇未備】${missing.join('；')}。輸入 ascend check 查看完整檢核。\n`;
    const roomId = String(p.room?.()?.id || '');
    if (!roomId.endsWith('/feisheng-immortal-dais')) return `【地點不符】飛昇雷劫須於靈界「飛昇仙界接引台」（${START_IMMORTAL_DAIS}）啟動；請先前往接引台。\n`;
    return this.world.d.cultivate.breakthrough(p);
  },
  beginAscensionStage3(p) {
    const g = this.jingzheGuide(p);
    if (!g) return null;
    g.ascension = { stage: 3, wave: 3, memorySealed: true, meridianDamaged: true, startedAt: this.world.pulses || 0 };
    const dest = this.world.room('w-xianjie-linghuan/luopo-valley');
    if (dest && p?.moveTo) {
      try {
        p.moveTo(dest);
        this.world.d.login?.sendRoom?.(p); // 位面已換：面板、地圖與場景要跟著更新
      } catch (err) { swallow('lingjie.beginAscensionStage3', err); /* 傳送失敗保留原地 */ }
    }
    try {
      p?.tell?.('{HIM}【飛昇通道・高升截殺與空間風暴】飛昇雷劫剛散，仙使「高升」自通道現身阻截；掌天瓶護主爆開空間裂縫，你被捲入下界靈寰界——記憶封塵、仙竅受損……{NOR}\n');
      p?.tell?.('{HIY}【靈寰界・落魄山谷甦醒】你在落魄山谷醒來（L2027 真仙初期，仙界位面）。往東出海經青狐島（狐三初遇）→ 紅月島 → 古雲大陸浮山城；至冷焰宗修習《小北斗星元功》重塑玄竅，再赴高升客棧解開記憶封塵。{NOR}\n');
    } catch (err) { swallow('lingjie.beginAscensionStage3', err); /* 無訊息通道 */ }
    return g.ascension;
  },
  syncAscension(p) {
    const ad = this.ascensionState(p);
    if (!ad || !p?.isPlayer) return ad;
    const L = Number(this.world?.d?.leveling?.levelOf?.(p) || 0);
    const rid = String(p.room?.()?.id || '');
    if (ad.stage === 3) {
      const hasSkill = Number(p.skills?.['xiaobeidou-xingyuan-gong']) > 0;
      if (L >= 2050 || hasSkill) {
        ad.stage = 4; ad.meridianDamaged = false;
        try { p.tell?.('{HIY}【玄竅重塑】修習《小北斗星元功》引北斗星力入體，受損仙竅徹底修復並開啟仙界玄竅！{NOR}\n'); } catch (err) { swallow('lingjie.syncAscension', err); /* 選配 */ }
      }
    }
    if (ad.stage === 4 && (rid.endsWith('/fushan-inn') || rid.endsWith('/inn-cellar'))) {
      ad.memorySealed = false;
      try { p.tell?.('{HIY}【記憶封塵解除】高升客棧陰謀被破，於地下暗窖接觸無常盟，封塵記憶盡復！往靈寰跨界飛昇台可正式踏入北寒仙域。{NOR}\n'); } catch (err) { swallow('lingjie.syncAscension', err); /* 選配 */ }
    }
    if (ad.stage >= 4 && rid.endsWith('/linghuan-dais') && L >= 2150) {
      ad.stage = 5;
      try { p.tell?.('{HIY}【正式踏入北寒仙域】靈寰跨界飛昇台啟動，傳送至北寒傳送坪；北寒四大宗門（燭龍道、蒼流宮、伏凌宗、聖傀門）與冥寒仙府主線開啟。{NOR}\n'); } catch (err) { swallow('lingjie.syncAscension', err); /* 選配 */ }
    }
    return ad;
  },
  exchangeXianyuan(p, arg = '') {
    const raw = String(arg || '').trim();
    const n = Math.max(1, Math.floor(Number(raw) || 1));
    const cost = n * 10000;
    const gold = Number(p?.gold) || 0;
    if (gold < cost) return `【仙元石兌換】10,000 靈石 = 1 仙元石；兌換 ${n} 枚需 ${cost} 靈石（目前 ${gold}）。\n`;
    p.gold = gold - cost;
    const xs = this.xianState(p);
    if (xs) xs.xianyuanShi = (Number(xs.xianyuanShi) || 0) + n;
    return `已以 ${cost} 靈石兌換 ${n} 仙元石（目前仙元石：${xs?.xianyuanShi ?? n}；1 仙元石 = 10,000 靈石）。\n`;
  },
  command(p, arg) {
    const raw = String(arg || '').trim();
    const parts = raw ? raw.split(/\s+/) : [];
    const sub = (parts[0] || '').toLowerCase();
    const rest = raw.slice(parts[0]?.length || 0).trim();
    if (!raw || /^(status|狀態|状态|show|查看|資料|资料)$/.test(sub)) return this.statusText(p);
    if (/^(start|new|newgame|begin|開啟|开始|開局|开局)$/.test(sub)) {
      const m = rest.match(/^(local|mortal|凡人|本土|ascended|new|飛昇|飞升)?\s*(.*)$/i);
      const kind = (m?.[1] || '').toLowerCase();
      const root = (m?.[2] || '').trim();
      return /^(local|mortal|凡人|本土)$/.test(kind) ? this.startLocal(p, root) : this.startAscended(p, root);
    }
    if (/^(ascended|new|預設飛昇|预设飞升)$/.test(sub)) return this.startAscended(p, rest);
    if (/^(local|mortal|凡人|本土)$/.test(sub)) return this.startLocal(p, rest);
    if (/^(import|匯入|导入)$/.test(sub)) return this.importJadeCommand(p, rest);
    if (/^(blood|真血|血譜|血谱)$/.test(sub)) return this.blood(p, rest);
    if (/^(transform|變身|变身|真靈法相|真灵法相)$/.test(sub)) return this.transform(p, rest);
    if (/^(wash|洗靈|洗灵|洗靈池|洗灵池)$/.test(sub)) return this.wash(p, rest);
    if (/^(nirvana|fansheng|涅槃|梵聖|梵圣)$/.test(sub)) return this.nirvanaText(p);
    if (/^(yuanci|元磁|元磁神光)$/.test(sub)) return (rest ? this.learnYuanci(p) : this.yuanciText(p));
    if (/^(forms|十二變|十二变|jingzhe|驚蟄|惊蛰)$/.test(sub)) return p.tell(this.formsText(p));
    if (/^(saga|原著|剧情|劇情)$/.test(sub)) {
      if (/^(minghe|神乳|冥河神乳|飲用|饮用)/i.test(rest)) return p.tell(this.drinkMinghe(p));
      return p.tell(this.sagaText(p));
    }
    if (/^(abyss|地淵|地渊|妖王|四大妖王)$/.test(sub)) return p.tell(this.abyssCommand(p, rest));
    if (/^(xianjie|仙界|仙界篇|xian)$/.test(sub)) {
      const r = rest.trim();
      if (/^(install|掛載|挂载|enter|進入|进入)$/i.test(r)) {
        const res = this.installXianjie();
        return p.tell(`仙界十六大板塊已掛載：${res.rooms || 0} 房、${res.portals || 0} 座傳送陣${res.error ? `（錯誤：${res.error}）` : ''}。\n`);
      }
      if (/^(law|法則|法则)(\s|$)/i.test(r)) return p.tell(this.requestXianLaw(p, r.replace(/^(law|法則|法则)\s*/i, '')));
      if (/^(corpse|三屍|三尸|斬三屍|斩三尸)(\s|$)/i.test(r)) return p.tell(this.requestCorpseTrial(p, r.replace(/^(corpse|三屍|三尸|斬三屍|斩三尸)\s*/i, '')));
      if (/^(merge|合一|三法合一)$/i.test(r)) return p.tell(this.requestFusion(p));
      if (/^(silk|晶絲|晶丝|兌換晶絲)(\s|$)/i.test(r)) return p.tell(this.exchangeSilk(p, r.replace(/^(silk|晶絲|晶丝|兌換晶絲)\s*/i, '')));
      if (/^(minghan|冥寒|冥寒仙府)(\s|$)/i.test(r)) {
        return p.tell(this.minghanCommand(p, r.replace(/^(minghan|冥寒|冥寒仙府)\s*/i, '').trim()));
      }
      if (/^(story|劇情|剧情)(\s|$)/i.test(r)) {
        return p.tell(this.world.d.xianstory?.command?.(p, r.replace(/^(story|劇情|剧情)\s*/i, '').trim()) ?? '仙界劇情系統尚未開啟。\n');
      }
      if (/^(xingyuan|大周天|大周天星元功)$/i.test(r)) return p.tell(this.learnXingyuan(p));
      if (/^(status|狀態|状态|進度|进度)$/i.test(r)) return p.tell(`${this.xianjieProgressText(p)}\n`);
      return p.tell(this.xianjieText(p));
    }
    if (/^(renjie|人界|人界篇)$/.test(sub)) {
      const r = rest.trim();
      if (/^(install|掛載|挂载|enter|進入|进入)$/i.test(r)) {
        const res = this.installRenjie();
        return p.tell(`人界篇 ${RENJIE_ZONE_META.length} 大板塊已掛載：${res.rooms || 0} 房、${res.portals || 0} 座傳送陣${res.error ? `（錯誤：${res.error}）` : ''}。\n`);
      }
      return p.tell(this.renjieText(p));
    }
    if (/^(sects|勢力|势力|門派|门派)$/.test(sub)) return this.world.d.guide.topic(p, 'sects');
    if (/^(help|guide|說明|说明)$/.test(sub)) return '用法：lingjie（狀態）｜lingjie start new [root]｜lingjie start local [root]｜lingjie import <玉簡JSON>｜lingjie blood｜lingjie transform <真靈>｜lingjie wash｜lingjie saga [minghe]｜lingjie xianjie [install|law|corpse|merge|status]。完整引導：guide sects／guide jingzhe／guide wash／guide maliang。\n';
    return `不認識的靈界指令「${parts[0]}」。用法：lingjie（狀態）｜lingjie start new [root]｜lingjie start local [root]｜lingjie import <玉簡JSON>｜blood list｜transform <真靈>｜wash｜lingjie saga｜lingjie xianjie。\n`;
  },
};

export default lingjieDaemon;
