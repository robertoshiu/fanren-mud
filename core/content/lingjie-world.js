// 《凡人修仙傳・靈界篇》世界內容：32 房（4 板塊 × 8 房）、靈界 NPC、道具與 4 大主線。
// 採延遲掛載：createWorld 預設仍保留舊版 823 房世界；installLingjie(world) 時才把這 32 房、
// 12 派、45 位靈界模擬玩家與 4 條主線加入同一個世界，因此選任何開局皆可遊玩。

import { LINGJIE_BLOCKS, LINGJIE_WORLD, LINGJIE_WORLD_NAME, LINGJIE_SECTS, LINGJIE_SECT_MASTERS } from './lingjie-sects.js';
import { JINGZHE_BLOOD_ITEMS, GENERIC_TRUE_BLOOD } from './lingjie-forms.js';
import {
  applyLingjieStories, LINGJIE_STORIES, LINGJIE_STORY_IDS, LINGJIE_STORY_META,
} from './lingjie-stories.js';
import { augmentLingjieWorldV21 } from './lingjie-v21-world.js';
import { augmentLingjieLegends } from './lingjie-legends.js';
import { applyLingjieV130Post } from './lingjie-v130-expand.js';
import { LINGJIE_NPC_ARTS, LINGJIE_ARTS } from './lingjie-arts.js';

export const LINGJIE_ZONE_IDS = Object.freeze(LINGJIE_BLOCKS.map((b) => b.zone));
export const LINGJIE_ROOM_COUNT = 315;
export const LINGJIE_ZONES = [];

const T = 'w-lingjie-tianyuan/';
const W = 'w-lingjie-wilds/';
const M = 'w-lingjie-mojie/';
const B = 'w-lingjie-mortal/';

const item = (name, desc, extra = {}) => ({
  name, ids: [name, ...(extra.aliases || [])], unit: extra.unit || '件', type: extra.type || 'misc',
  value: extra.value || 1000, weight: extra.weight ?? 1, desc: `${desc}`, ...extra,
});
const armor = (name, slot, ac, desc, extra = {}) => item(name, desc, {
  type: 'armor', armor: { slot, ac }, unit: slot === 'feet' ? '雙' : '件', value: extra.value || 8000, weight: extra.weight || 2, ...extra,
});
const weapon = (name, skill, damage, desc, extra = {}) => item(name, desc, {
  type: 'weapon', weapon: { skill, damage }, unit: '把', value: extra.value || 12000, weight: extra.weight || 4, ...extra,
});
const misc = (name, desc, extra = {}) => item(name, desc, { type: 'misc', ...extra });

const TIANYUAN_ITEMS = {
  // 預設飛昇新檔配發：標準化神過渡套裝、基礎本命飛劍、銀罡傀儡靈心。
  'huashen-robe': armor('化神過渡法袍', 'body', 28, '天淵城百造閣為初入靈界的化神修士裁剪的過渡法袍，以靈蠶銀絲織就，可擋化神雷劫餘威。', { aliases: ['化神法袍', 'huashen robe'], value: 18000, weight: 3 }),
  'huashen-crown': armor('化神過渡玉冠', 'head', 9, '溫養神識的過渡玉冠，冠心嵌著一枚聚靈玉髓。', { aliases: ['化神玉冠', 'huashen crown'], value: 9000 }),
  'huashen-boots': armor('化神過渡雲靴', 'feet', 8, '踏雲而行的過渡法靴，鞋底繡著縮地靈紋。', { aliases: ['化神雲靴', 'huashen boots'], value: 9000 }),
  'huashen-belt': armor('化神過渡靈帶', 'accessory', 7, '束住化神靈壓的過渡玉帶，貼身佩帶可穩固真元。', { aliases: ['化神靈帶', 'huashen belt'], value: 10000 }),
  'huashen-sword': weapon('基礎本命飛劍', 'sword', 140, '靈界飛昇台配發的標準本命飛劍，劍身以青靈鐵淬成，可溫養為本命法寶。', { aliases: ['基礎飛劍', 'huashen sword'], value: 16000 }),
  'yingang-lingxin': misc('銀罡傀儡靈心', '標準銀罡傀儡的操控靈心；煉化後與化身傀儡槽共鳴，一具只佔一槽。可輸入 deploy 部署傀儡協戰。', { aliases: ['銀罡傀儡', '銀罡靈心', 'yingang core'], value: 24000, unit: '枚', puppetCore: 'yinguang-kuilei' }),
  'jingang-lingxin': misc('金甲傀儡靈心', '以玄金與靈核凝成的金甲傀儡靈心，可驅動化身傀儡槽位或於百造閣換煉高階傀儡。', { aliases: ['金甲傀儡', '金甲靈心', 'jingang core'], value: 14000, unit: '枚', puppetCore: 'dayan-gukui' }),
  'fabao-temper-stone': misc('玄陽溫養石', '蘊含精純玄陽火氣的溫養靈石，可用於溫養本命法寶（fabao temper）。', { aliases: ['溫養石', '玄陽石', 'temper stone'], value: 4500, unit: '塊', fabaoTemper: true }),
  'xuantian-zhanling-jian': misc('玄天斬靈劍', '玄天靈寶級斬靈仙劍，可列入六格神識御寶輪盤；大乘期能與其餘法寶四寶齊出。', { aliases: ['玄天斬靈劍', '斬靈劍', '玄天斩灵剑'], value: 900000, weight: 8, tier: 'immortal', treasure: true, laws: [] }),

  // 12 派信物
  'qingmingwei-token': misc('青冥衛令牌', '天淵城青冥衛的巡守令牌，背面刻著地淵與雷鳴大陸的巡邏路線。', { unit: '面', value: 12000 }),
  'qingyuan-token': misc('青元宮劍符', '青元宮親傳劍符，符心封印一縷辟邪雷意。', { unit: '枚', value: 30000 }),
  'tianlei-token': misc('天雷宗雷印', '雷鳴天雷宗弟子雷印，雨天會自行吸納雷電。', { unit: '枚', value: 14000 }),
  'baizao-token': misc('千機閣機關令', '百造山與千機閣通用的機關令，可開啟三槽傀儡校準陣。', { unit: '面', value: 18000 }),
  'zhenling-token': misc('真靈王盟血玉', '八荒山真靈王盟的試煉血玉，可感應十二真靈血脈。', { unit: '枚', value: 32000 }),
  'tianpeng-token': misc('天鵬聖羽令', '天鵬聖族的金羽令牌，持之如風雷隨身。', { unit: '面', value: 26000 }),
  'juyuan-token': misc('慶猿戰紋骨', '巨猿與慶猿聖族的戰紋獸骨，入手沉如山嶽。', { unit: '塊', value: 16000 }),
  'niepan-token': misc('涅槃魔蓮', '涅槃聖祖宮的魔蓮令，花瓣漆黑如墨、隱有梵音。', { unit: '枚', value: 35000 }),
  'baohua-token': misc('寶花仙藤葉', '寶花聖域的玄天仙藤葉，生機濃郁、可解百毒。', { unit: '片', value: 28000 }),
  'yuanyan-token': misc('元魘魔瞳印', '元魘魔宮的魔瞳印，暗靈根魔器流派之信物。', { unit: '枚', value: 26000 }),
  'linghuang-token': misc('靈皇聖殿令', '靈皇聖殿的五行靈令，金木水火土五色流轉。', { unit: '面', value: 30000 }),
  'shenshi-token': misc('天外幻月牌', '天外神識秘宗的幻月牌，觸之神識如入月影幻境。', { unit: '面', value: 32000 }),

  // 拍賣會／百造閣消耗與材料
  'tianyuan-auction-invite': misc('天淵拍賣會請柬', '天淵城外城拍賣會的貴賓請柬，可競拍靈界同階靈寶與煉虛丹材。', { unit: '張', value: 5000 }),
  'lingjie-lingcao': misc('天淵靈草', '天淵城外城靈田長成的百年靈草，可作靈界丹藥主材。', { unit: '株', value: 1500 }),
  'diyuan-yaodan': misc('地淵妖丹', '地淵妖王內丹，陰冷妖氣與深淵靈氣交織。', { unit: '枚', value: 60000, dropLevel: 1180 }),
};

const WILDS_ITEMS = {};
// 十二真靈精血（含朱厭、霸下替換血脈）與通用真靈精血。
for (const [id, b] of Object.entries(JINGZHE_BLOOD_ITEMS)) {
  WILDS_ITEMS[b.item] = misc(b.name, `${b.name}：${b.source}所得，煉化後可解鎖《驚蟄十二變》「${b.form}」真靈法相；亦可作洗靈池提純／覺醒副靈根的材料。`, {
    aliases: [b.name, `${b.form}精血`, `${id} blood`], value: 180000, unit: '滴', weight: 1,
    bloodFor: id, form: b.form, dropLevel: 1369,
  });
}
WILDS_ITEMS[GENERIC_TRUE_BLOOD.item] = misc(GENERIC_TRUE_BLOOD.name, GENERIC_TRUE_BLOOD.desc, {
  aliases: ['真靈精血', '真灵精血'], value: 120000, unit: '滴', blood: true, dropLevel: 1369,
});
Object.assign(WILDS_ITEMS, {
  'leipeng-zhenyu': misc('雷道極品真羽', '雷鵬遺落的雷道極品真羽，羽緣雷光跳躍，可煉雷系本命法寶或雷丹。', { aliases: ['雷鵬真羽', '雷道真羽'], value: 240000, unit: '根', dropLevel: 1560 }),
  'zhenlong-nijin': misc('真龍逆鱗', '真龍血池中一片五爪金龍逆鱗，龍威濃烈。', { aliases: ['金龍逆鱗'], value: 320000, unit: '片', dropLevel: 1688 }),
  'zhenling-xuetu': misc('真靈血土', '真靈血池遺址浸透真血的血土，可作血祭法陣的替代陣材。', { unit: '份', value: 70000, dropLevel: 1500 }),
});

const MOJIE_ITEMS = {
  'xuanti-heibi': weapon('玄天黑匕', 'blade', 1680, '元魘始祖以玄天黑鐵煉成的魔匕，匕身吞噬光線，是三首魔蛟的獠牙所化。', { aliases: ['玄天黑匕', '黑匕'], value: 360000, weight: 3, tier: 'spirit' }),
  'maliang-xueji-dao': weapon('血祭魔刀', 'blade', 3200, '血祭魔王馬良的真仙魔刀，刀身血紋如活物般游動，吸納靈界血祭之力。', { aliases: ['血祭魔刀', '馬良魔刀'], value: 999000, weight: 6, tier: 'immortal' }),
  'maliang-zhenxue': misc('真仙魔血', '血祭魔王馬良遺落的真仙魔血；蘊含真仙級血祭法則，為仙界資料片預留的煉器材料。', { aliases: ['魔王真血'], value: 1200000, unit: '滴', tier: 'immortal', laws: [] }),
  'xuantian-canpian': misc('玄天殘片', '玄天之寶碎裂後遺留的法則殘片，可用於溫養本命法寶與煉製終局靈寶（fabao temper／fabao equip）。', { aliases: ['玄天残片', 'xuantian remnant'], value: 180000, unit: '片', tier: 'immortal', fabaoTemper: true, laws: [] }),
  'xiedaoren-core': misc('蟹道人傀儡核心', '蘊含偽仙雷道法則的蟹道人傀儡核心，大乘期（L1940+）可部署蟹道人出戰（deploy 1 蟹道人）。', { aliases: ['蟹道人核心', '偽仙核心', 'xiedaoren core'], value: 320000, unit: '枚', tier: 'immortal', puppetCore: 'xiedaoren', laws: [] }),
  'niepan-mojing': misc('涅槃魔晶', '涅槃始祖殿的魔晶，蘊含梵聖真魔功涅槃三變的玄機。', { unit: '枚', value: 260000 }),
  'baohua-xianye': misc('寶花仙液', '玄天仙藤凝聚的仙液，可抵禦血祭侵蝕。', { unit: '滴', value: 220000 }),
};

// 世界預設的公開物品都在第一板塊／蠻荒／魔劫三區；其他區以完整 id 參照。
export const LINGJIE_ITEMS = Object.freeze({
  tianyuan: TIANYUAN_ITEMS, wilds: WILDS_ITEMS, mojie: MOJIE_ITEMS,
});

// 32 房：依規則蛇行排列（block0 y0 向東、block1 y−1 向西、block2 y−2 向東、block3 y−3 向西），
// 全部出口由相鄰座標自動生成並成對互逆，無倒置、無單向。
const ROOM_SPECS = [
  // ── 板塊零：靈界人族下轄外城 L1–L986 ──
  ['w-lingjie-mortal', 'border-town', '人族邊陲小鎮', 0, 0,
    '靈界人族疆域最邊陲的一座凡人小鎮，青石街道被歲月磨得發亮，街尾老槐樹下立著一塊「靈界」界碑。此地靈氣比人界濃郁數倍，凡人也能隱約感應天地元氣；鎮外是靈氣藥田，鎮中世家測靈廳每隔三年選拔有靈根的少年入天淵外門。',
    ['safe', 'outdoor', 'city', 'spirit_rich'], ['town-elder'],
    [['界碑|靈氣', '古碑上刻著「靈界」二字，碑身涼而不冰，掌心貼上去可感到絲絲天地靈氣流入經脈。'], ['藥田|世家', '鎮東靈氣藥田靈霧繚繞，鎮西世家測靈廳朱門半掩，是本土凡人踏上仙途的第一步。']]],
  ['w-lingjie-mortal', 'spirit-herb-fields', '靈氣藥田', 1, 0,
    '小鎮東側的靈氣藥田依山勢開成數十畦，靈霧在田壟間緩緩流淌。此地靈氣充沛，種著聚靈草、凝露花與天淵外門收購的百年靈藥；田間有靈獸偷食靈草，藥農常需要修士出手驅趕。',
    ['outdoor', 'spirit_rich'], ['herb-keeper', 'lingtian-shushu'],
    [['靈田|靈草', '田壟以聚靈陣紋相連，靈草葉片上凝著細密露珠，吸一口氣便覺神清氣爽。'], ['灌溉|靈泉', '田角一眼靈泉汩汩湧出，泉水清冽甘甜，是整片靈田靈氣不散的根源。']]],
  ['w-lingjie-mortal', 'clan-root-hall', '世家測靈廳', 2, 0,
    '人族外城世家的測靈廳，廳中供著一塊一人高的五色測靈碑，碑面靈光流轉。世家長老在此為本土少年測試靈根資質、傳授入門吐納；資質出眾者可獲薦前往天淵外門演武場。',
    ['safe', 'spirit_rich', 'city'], ['clan-elder'],
    [['測靈碑|靈根', '五色測靈碑通體溫潤，手掌按上碑面，金木水火土與風雷冰暗諸般靈光會隨資質亮起。'], ['世家|族譜', '廳壁掛著世家歷代修士族譜，最早一代曾有人飛昇天淵城，成為外城世家最大的榮耀。']]],
  ['w-lingjie-mortal', 'tianyuan-outer-yard', '天淵外門演武場', 3, 0,
    '天淵城外門設在外城的演武場，青石地面刻滿防禦陣紋，數百名外門弟子在此練劍、運功。演武場邊擺著兵器架與傀儡樁，靈氣被聚靈陣收攏成淡淡白霧；外門教習常指點有潛力的苗子直入天淵城。',
    ['safe', 'outdoor', 'spirit_rich'], ['outer-instructor'],
    [['演武場|傀儡樁', '演武場東側立著十二具銅木傀儡樁，樁身滿是劍痕；弟子們輪流上前試招，擊中要害便會亮起靈光。'], ['外門|試煉', '外門教習案上放著試煉名冊，通過者可獲一枚天淵外門令牌，前往天淵城。']]],
  ['w-lingjie-mortal', 'low-spirit-mine', '低階靈礦洞', 4, 0,
    '外城山腹中的低階靈礦洞，礦道幽深，石壁上嵌著星星點點的靈石礦脈。礦洞深處靈氣與濁氣混雜，石傀與礦獸因長年吸納靈石精氣而異變，凡人礦工不敢深入；外門弟子常在此一邊採礦一邊歷練。',
    ['outdoor', 'spirit_rich'], ['mine-guard', 'lingkuang-shikui'],
    [['靈礦脈|靈石', '石壁中嵌著淡青色靈石礦脈，敲下一塊可感到精純靈氣；礦道越深，靈石成色越好，妖獸也越兇。'], ['礦車|礦道', '礦車軌道延伸到黑暗深處，車斗裡殘留著幾塊碎靈石，車轅上滿是抓痕。']]],
  ['w-lingjie-mortal', 'spirit-beast-woods', '靈獸外圍林', 5, 0,
    '外城之外的靈獸外圍林古木參天，靈氣充沛得凝成薄霧。林中棲著靈紋妖狼、靈甲野豬等低階靈獸，皮毛與妖丹都是外門弟子歷練的目標；再往深處走便是天淵外門口中的妖林禁區。',
    ['outdoor', 'spirit_rich'], ['spirit-wolf', 'spirit-boar'],
    [['古木|靈霧', '古木樹皮裂紋中流淌著淡青靈光，林間白霧並非水氣，而是濃得化不開的靈氣。'], ['獸蹤|妖丹', '泥地上留著梅花狀獸爪印，旁邊還有幾根帶靈光的妖獸毛髮，顯示此地靈獸頗為活躍。']]],
  ['w-lingjie-mortal', 'spirit-gathering-tower', '聚靈試煉塔', 6, 0,
    '聚靈試煉塔矗立在外城中央，塔身九層，每層都有聚靈陣法將周圍靈氣壓縮成濃稠靈霧。塔中設有試煉傀儡，能測試修士根基與戰力；能登頂者，可獲天淵外門推薦資格。',
    ['safe', 'spirit_rich'], ['tower-guardian'],
    [['聚靈陣|靈霧', '塔心聚靈陣日夜運轉，濃郁靈氣化作靈霧沿階梯流淌，吸納一口便覺修為精進。'], ['試煉傀儡|塔頂', '每層盡頭立著一具試煉傀儡，眼中靈光強弱代表該層難度；塔頂傳聞藏有直通天淵城的傳送符。']]],
  ['w-lingjie-mortal', 'outer-teleport-square', '外城傳送廣場', 7, 0,
    '外城傳送廣場以五色靈石鋪成，中央傳送陣直通天淵城外的飛昇台。靈陣每逢整點亮起，化神以上修士可藉此直入靈界腹地；若修為未至，陣法只會泛著微光，提示來者先在外城紮穩根基。',
    ['safe', 'outdoor', 'city', 'spirit_rich', 'teleport'], ['teleport-steward'],
    [['傳送陣|天淵', '五色傳送陣的陣紋如流水般轉動，陣眼懸著一枚天淵城令，靈力足夠時可將修士送往飛昇台。'], ['界碑|外城', '廣場邊的界碑刻著天淵城頒布的告示：凡外城修士入天淵城，須先至青冥衛報備。']]],

  // ── 板塊一：天淵城與雷鳴大陸 L987–L1368 ──
  ['w-lingjie-tianyuan', 'feisheng-platform', '靈界飛昇台', 7, -1,
    '靈界飛昇台高懸天淵城外雲海之上，九根蟠龍玉柱托起一座古老陣台，台面靈紋深奧，殘留著自人界飛昇而來的空間波動。台邊雲霧翻湧，遠處天淵城巍峨如天闕；每一位初入靈界的修士，都在此地感應到濃郁得近乎實質的天地靈氣。',
    ['safe', 'outdoor', 'spirit_rich', 'lingjie-entry', 'recall'], ['feisheng-guide'],
    [['飛昇台|空間波動', '陣台邊緣還殘留著跨界而來的細碎空間裂紋，靈氣修復之下正緩緩癒合。'], ['天淵城|雲海', '極目遠眺，天淵城坐落於雷鳴大陸中央，城牆上空有遁光往來如織。']]],
  ['w-lingjie-tianyuan', 'tianyuan-outer-market', '天淵城・外城坊市', 6, -1,
    '天淵城外城坊市沿著主街鋪開，靈寶樓、丹藥閣、傀儡鋪與拍賣會旗幡招展。街上修士往來不絕，煉虛、合體氣息偶爾從高樓間掠過；外城拍賣會每月開啟，拍賣同階靈寶、真靈材料與飛昇靈丹，也可收購功法秘笈（sell）換取靈石。',
    ['safe', 'city', 'spirit_rich', 'shop', 'pawn'], ['auction-master', 'long-jia-laozu'],
    [['拍賣會|同階靈寶', '拍賣會高台靈光罩頂，臺上陳列著同階靈寶與真靈材料；輸入 list 查看貨單、buy 購買、sell 出售（秘笈六成價）。'], ['坊市|百造閣', '主街兩側攤位林立，符籙、丹藥、傀儡零件應有盡有，街尾可望見百造閣的飛簷。']]],
  ['w-lingjie-tianyuan', 'qingming-hall', '天淵城・青冥衛任務殿', 5, -1,
    '青冥衛任務殿坐落於天淵城內城東側，殿前懸著「青冥衛」三字巨匾，兩列巡衛按劍而立。殿內任務玉壁靈光流轉，列著地淵巡查、雷鳴大陸採藥、外城護送等委託；統領金青常在此調度青冥衛，也是初入靈界者拜入青冥衛的師門所在。',
    ['safe', 'city', 'spirit_rich', 'sect-hall'], ['jin-qing', 'qingming-aide'],
    [['任務玉壁|青冥衛', '任務玉壁以玉簡拼成，每一枚玉簡代表一件委託；地淵巡查完成後可回殿向金青統領覆命。'], ['地淵入口|巡邏', '殿角沙盤標示著地淵妖巢入口，沙盤邊緣不斷有煞氣黑點閃爍，提醒巡衛不可深入。']]],
  ['w-lingjie-tianyuan', 'baizao-pavilion', '天淵城・百造閣', 4, -1,
    '百造閣坐落於天淵城西北，九層靈木樓閣中擺滿傀儡、法寶、陣盤與圖紙，機關齒輪轉動聲不絕於耳。千機老祖坐鎮閣中，為修士溫養本命法寶、校準三槽傀儡；閣內管事同時供應入門傀儡核心與溫養靈材（list／buy／sell）。',
    ['safe', 'city', 'spirit_rich', 'sect-hall', 'shop', 'pawn'], ['qianji-laozu', 'baizao-steward'],
    [['傀儡架|三槽傀儡', '靠牆一整排傀儡架，每具傀儡都有獨立靈心槽；夥計說化身傀儡依武道三槽各占實體，同一單位不可重複。'], ['法寶爐|神識御寶', '閣心法寶爐以靈火溫養法寶胚，一旁懸著標語「神識御寶，六格為輪，大乘四寶可齊出」。']]],
  ['w-lingjie-tianyuan', 'diyuan-lair', '地淵妖巢', 3, -1,
    '天淵城深入地底的地淵妖巢，入口被青冥衛以雷符鎮封，巢中甬道如蛛網般蔓延，石壁滲著漆黑妖氣。地淵妖王盤踞深處，以妖氣孕育妖兵；青冥衛初階任務便是入巢巡查、斬殺妖物，為天淵城清除地底隱患。',
    ['outdoor', 'spirit_rich'], ['diyuan-yaowang', 'diyuan-yaojiang'],
    [['妖巢|甬道', '甬道兩側掛著妖氣凝成的黑色絲繭，踩上去柔韌滑膩；遠處不時傳來低沉妖吼。'], ['青冥衛雷符|封印', '入口石門上的雷符筆走龍蛇，符中雷意尚且充沛，但已隱隱被妖氣侵蝕出裂痕。']]],
  ['w-lingjie-tianyuan', 'leiming-continent', '雷鳴大陸', 2, -1,
    '天淵城外是廣袤無垠的雷鳴大陸，天空終年積著紫黑色雷雲，每隔數息便有雷光蜿蜒劈落，將大地映得明滅不定。大陸上靈氣磅礴而暴烈，雷修與天雷宗修士借此淬鍊雷體；距此不遠的洗靈池，更傳聞能重塑修士靈根。',
    ['safe', 'outdoor', 'city', 'spirit_rich', 'teleport'], ['leigang-zunzhe'],
    [['雷雲|雷光', '天穹紫黑雷雲低垂，雷蛇在雲層間遊走，空氣裡滿是酥麻的雷靈氣。'], ['洗靈池|方向', '大陸東側靈氣忽然轉為溫潤，隱約可見洗靈池方向升起一層五色靈霧。']]],
  ['w-lingjie-tianyuan', 'wash-spirit-pool', '雷鳴大陸・洗靈池', 1, -1,
    '洗靈池藏在雷鳴大陸東側的靈谷中，一泓碧色池水如鏡，池底靈石閃著五色微光，周圍靈霧溫潤如春。池畔石碑刻著洗靈之法：以真靈精血為引，可提純主靈根、化解雜氣，或額外覺醒一種副異靈根；相傳偽靈根修士若能於大乘後期善用副靈根，亦可逆襲天驕。',
    ['safe', 'outdoor', 'spirit_rich'], ['wash-spirit-guardian'],
    [['洗靈池|靈根', '池水看似平靜，水面卻映出修士靈根深處的雜質；投入真靈精血，池中便會升起洗滌靈根的靈霧。'], ['石碑|洗靈法', '石碑古篆記載：「一血洗雜質，純度增八；再血啟副根，唯異靈根風雷冰暗，終身一次。」']]],
  ['w-lingjie-tianyuan', 'guanghan-ruin', '廣寒界殘門', 0, -1,
    '雷鳴大陸極東荒原上矗立著廣寒界殘門，石刻月宮早已崩塌大半，只餘一座白玉山門和半截寒池。傳聞上古五光族曾在此供奉五色孔雀真靈，元磁神光也在殘門石壁上留下痕跡；每逢月圓，殘門深處便會響起清越孔雀鳴聲。',
    ['outdoor', 'spirit_rich'], ['guanghan-canling'],
    [['白玉山門|廣寒', '山門上「廣寒」二字已被風沙磨去一半，殘存筆畫仍流轉著清冷月華。'], ['孔雀石刻|五光族', '殘門內壁刻著五色孔雀展屏的浮雕，五色神光流轉，與元磁神光隱隱共鳴。']]],

  // ── 板塊二：蠻荒界域與神獸古巢 L1369–L1820 ──
  ['w-lingjie-wilds', 'wilds-border', '蠻荒八族邊境', 0, -2,
    '蠻荒界域與人族疆域交界的邊境長城，黑石關牆綿延千里，牆上同時刻著人族陣紋與八族獸文。關外古木如鐵、妖氣沖天，蠻荒八族與人族在此互市，也在此對峙；穿過邊境，便是八荒山外圍。',
    ['safe', 'outdoor', 'spirit_rich'], ['manhuang-guide'],
    [['邊境長城|八族', '城牆上八面獸旗與人族令旗並立，象徵八族與人族脆弱的盟約。'], ['互市|妖材', '關牆腳下互市帳篷林立，真靈血脈材料、蠻荒毒草與妖獸骨骼堆滿攤位。']]],
  ['w-lingjie-wilds', 'bahuang-foothills', '八荒山外圍', 1, -2,
    '八荒山外圍群山如獸脊起伏，參天古木與靈藤遮天蔽日，林間瀰漫著令人心悸的真靈威壓。山道旁留有巨大獸爪印，據說是山嶽巨猿真靈王試煉時留下的拳印；只有獲八族認可的修士，才能繼續深入真靈王殿。',
    ['outdoor', 'spirit_rich'], ['bahuang-trial-guard'],
    [['獸爪印|拳印', '巨大腳印深陷青石，四周裂紋如同蛛網，可見留下此印者肉身之力何等可怕。'], ['山道|真靈威壓', '越往裡走，真靈威壓越重；尋常煉虛修士走到此處便覺呼吸困難，必須運轉真元抵擋。']]],
  ['w-lingjie-wilds', 'bahuang-zhenling-palace', '八荒山・真靈王殿', 2, -2,
    '八荒山巔的真靈王殿以萬年真靈木與妖獸白骨築成，殿中八根圖騰柱分別刻著八大真靈王的真身：白澤、鯤鵬、貔貅、巨猿、九尾仙狐、羅睺、朱厭、檮杌。殿心《蠻荒法典》玉璧流轉著十二神獸真形，是八大真靈王傳法與試煉弟子的聖地。',
    ['safe', 'spirit_rich', 'sect-hall'], ['baize', 'yuemiao', 'moyu', 'shanyue-juyuan', 'liuqi', 'luohou', 'zhuya', 'taowu'],
    [['八大圖騰柱|真靈王', '八根圖騰柱上的真靈王浮雕栩栩如生，柱身真血紋路在靈氣灌注下緩緩亮起。'], ['蠻荒法典|驚蟄十二變', '殿心玉璧記載十二真靈法相與真血收集之法；每凝聚一種真血，血脈深處便有一道真靈之門開啟。']]],
  ['w-lingjie-wilds', 'zhenling-blood-pool', '真靈血池遺址', 3, -2,
    '真靈血池遺址藏於八荒山腹，一方古老的暗金色血池咕嘟作響，池壁刻滿真龍、真鳳等真靈圖騰。傳說上古真靈大戰後，真血滲入地脈匯成此池；真龍精血與真鳳精血最為濃烈，尋常修士靠近便會被血脈威壓壓得跪伏。',
    ['outdoor', 'spirit_rich'], ['zhenling-blood-guard'],
    [['真靈血池|真血', '暗金血池翻湧著兩種截然不同的威壓：一種龍威霸道，一種鳳炎灼熱，池邊空氣都被扭曲。'], ['真龍圖騰|真鳳圖騰', '池壁左側五爪金龍昂首欲飛，右側天鳳展翼浴火；兩道圖騰之間似有缺失的第十二道刻痕。']]],
  ['w-lingjie-wilds', 'leipeng-nest', '雷鵬神禽古巢遺址', 4, -2,
    '雷鵬神禽古巢遺址懸在萬仞孤峰之巔，由無數雷擊古木與金色羽翎築成；整座山峰上空雷雲密布，每隔數息便有水桶粗的雷霆劈在巢邊。超十級真靈神獸雷鵬盤踞巢中，金翅一展可裂蒼穹，是蠻荒最危險的禁地之一。',
    ['outdoor', 'spirit_rich'], ['leipeng'],
    [['雷鵬古巢|金翅', '古巢以雷擊木交錯成穹頂，中央鋪著一層金色雷鵬真羽，羽緣雷光跳躍不休。'], ['九霄雷池|雷道真羽', '巢心小池盛著雷鵬吐納凝聚的雷液，池邊散落數根極品雷羽，是煉雷道法寶的至寶。']]],
  ['w-lingjie-wilds', 'ancient-zhenling-forbidden', '上古真靈禁地', 5, -2,
    '上古真靈禁地終年灰霧繚繞，石林間隨處可見半埋地下的巨大真靈骸骨。玄武與蜃龍的殘存威壓化為幻境與水幕，將禁地與外界隔絕；只有心境堅定、神識強大的修士才能穿過幻境，取得古真靈留下的精血。',
    ['outdoor', 'spirit_rich'], ['xuanwu-trial', 'shenlong-trial'],
    [['真靈骸骨|玄武', '一具龜蛇交纏的巨大骸骨伏在石林間，雖死猶帶玄水重壓，令人不敢直視。'], ['幻海霧門|蜃龍', '灰霧深處水光瀲灩，忽而化作樓閣仙境，忽而化為滔天怒海，顯然是蜃龍殘靈所布幻境。']]],
  ['w-lingjie-wilds', 'wilds-ancient-altar', '蠻荒古傳送壇', 6, -2,
    '蠻荒古傳送壇是上古妖族以整塊星隕石鑿成的圓形祭壇，壇面刻滿蠻荒獸文與空間陣紋。祭壇四周毒沼環繞，騰蛇古蛻與墨麒麟古靈的氣息在霧中時隱時現；催動祭壇需要真靈血脈為引，可破開通往魔劫前線的空間壁壘。',
    ['outdoor', 'spirit_rich'], ['tengshe-trial', 'qilin-trial'],
    [['古傳送壇|獸文', '祭壇陣紋以獸血描成，槽中乾涸的血跡隱隱發黑，仍殘存空間挪移的波動。'], ['毒沼|古蛻', '壇外毒沼黑綠翻湧，一截巨大的騰蛇蛻皮浮在水面；遠處石林間有墨色火焰一閃而逝。']]],
  ['w-lingjie-wilds', 'cross-clan-camp', '跨族集結營', 7, -2,
    '跨族集結營依八荒山東麓而建，人族、靈族、天鵬族、巨猿族與寶花聖域的旗幟在同一片營寨上空飄揚。魔劫將至，各族暫時放下舊怨在此集結；營中傳訊玉符滿天飛，天外神識秘宗的幻月老祖也在這裡暗中觀察戰局。',
    ['safe', 'outdoor', 'spirit_rich', 'sect-hall'], ['huanyue-laozu', 'camp-commander'],
    [['聯軍大帳|跨族', '帳中沙盤上插著各色令旗，人族青元宮、靈皇聖殿與蠻荒八族的位置一清二楚。'], ['傳訊玉符|魔劫', '半空傳訊玉符往來如織，最新一道玉符上寫著：魔劫前線吃緊，元魘始祖已現身。']]],

  // ── 板塊三：魔劫聖域與風元大乘終局 L1688–L2026 ──
  ['w-lingjie-mojie', 'majie-frontline', '魔劫前線戰場', 7, -3,
    '魔劫前線戰場是靈界聯軍擋住魔界入侵的第一道防線，焦黑大地綿延百里，天空被魔氣染成暗紅。人族、靈族與蠻荒各族修士在殘破的戰堡間輪番廝殺，火須子等大乘援軍不時以神火焚滅魔潮；戰場深處便是魔界聖域入口。',
    ['outdoor', 'spirit_rich'], ['huoxuzi', 'frontline-veteran'],
    [['焦土戰堡|魔潮', '戰堡城牆已被魔火燒得通紅，堡中修士仍死守不退，魔潮如黑水般一次次拍打城門。'], ['火道餘燼|火須子', '戰場中央殘留持久不滅的純火餘燼，是火須子煉器神火留下的痕跡。']]],
  ['w-lingjie-mojie', 'nirvana-palace', '魔界聖域入口・涅槃始祖殿', 6, -3,
    '魔界聖域入口由兩尊三首魔蛟石像守護，石門之後便是涅槃始祖殿。殿宇以黑玉與涅槃魔石砌成，空氣中梵音與魔嘯交織；涅槃始祖居於殿上黑蓮台，掌管魔界最強魔功《梵聖真魔功》，能為有緣者補全三頭六臂・涅槃三變。',
    ['safe', 'spirit_rich', 'sect-hall'], ['niepan-shizu'],
    [['黑蓮台|涅槃始祖', '九品黑蓮台懸在半空，臺上魔焰化為梵文流轉，涅槃始祖閉目端坐，威壓深不可測。'], ['三頭六臂法相|梵聖真魔功', '殿壁刻著三頭六臂法相圖，三顆頭顱各誦梵音、六臂各結魔印，圖下刻著「涅槃三變，法體歸一」。']]],
  ['w-lingjie-mojie', 'baohua-palace', '魔界聖域・寶花始祖行宮', 5, -3,
    '寶花始祖行宮藏於魔界聖域深處，宮殿由活著的玄天仙藤盤繞而成，藤蔓間盛開著一朵朵碗口大的血玉寶花。花香甘美卻暗藏劇毒，行宮深處生機盎然；寶花始祖雖屬魔界，卻與真仙馬良不睦，是靈界聯軍極力爭取的盟友。',
    ['safe', 'spirit_rich', 'sect-hall'], ['baohua-shizu'],
    [['玄天仙藤|寶花', '玄天仙藤主蔓粗如水缸，藤皮流轉碧光，枝葉間的血玉寶花正緩緩開合。'], ['百花毒陣|解毒', '行宮外圍百花按五行方位栽種，花香混合成劇毒陣法，未經主人允許者寸步難行。']]],
  ['w-lingjie-mojie', 'yuanyan-domain', '魔界聖域・元魘始祖魔域', 4, -3,
    '元魘始祖魔域是一片永夜般的漆黑深淵，天空中三輪血月倒映著三首魔蛟的瞳孔。元魘始祖執掌玄天黑匕，暗靈根魔器流在此達到巔峰；魔域中魔氣濃稠如水，尋常法寶一入其中便被染黑，是魔劫中最兇險的戰場之一。',
    ['outdoor', 'spirit_rich'], ['yuanyan-shizu', 'moyu-guard'],
    [['三輪血月|三首魔蛟', '天穹三輪血月排列如三首魔蛟的三隻豎瞳，月光所照之處魔氣暴漲。'], ['玄天黑匕|魔器', '魔域中心懸著一柄漆黑短匕虛影，匕身彷彿能吞噬光線，正是玄天黑匕的器靈投影。']]],
  ['w-lingjie-mojie', 'qingyuan-palace', '人族青元宮', 3, -3,
    '人族青元宮建於風元大陸與魔界交界的青元峰上，宮牆以青玉砌成，七十二道劍光終年在殿外流轉，結成青竹蜂雲劍陣。大乘韓立坐鎮宮中，莫簡離、蟹道人與魔光等強者齊聚商議抗擊馬良；這裡也是人族在靈界最後的堡壘。',
    ['safe', 'city', 'spirit_rich', 'sect-hall'], ['han-li-dacheng', 'mo-jianli', 'xiedaoren', 'moguang'],
    [['青竹蜂雲劍陣|七十二口', '宮外七十二道青碧劍光如游魚般穿梭，每一道劍光都是一口青竹蜂雲劍，隱隱含著辟邪神雷之意。'], ['青元殿|大乘韓立', '大殿正中懸著「青元」匾額，殿內靈壓浩瀚如海，大乘修士的氣息讓整座山峰都顯得格外安靜。']]],
  ['w-lingjie-mojie', 'linghuang-temple', '靈皇聖殿', 2, -3,
    '靈皇聖殿是靈族正統的至高聖地，五根屬性神柱環繞大殿，金木水火土與元磁神光在柱間流轉不息。靈皇端坐於五行寶座之上，真元浩瀚如淵；靈族修士以法術炮台與法寶連攜聞名靈界，在魔劫中與人族並肩作戰。',
    ['safe', 'spirit_rich', 'sect-hall'], ['linghuang', 'lingzu-guard'],
    [['五行神柱|元磁', '五根神柱分別繚繞金鋒、青木、玄水、赤火、后土靈光，柱間元磁之力牽引法寶低鳴。'], ['靈皇寶座|靈族', '五行寶座懸於半空，靈皇周身真元凝成淡淡光暈，目光所及似能看穿修士靈根深淺。']]],
  ['w-lingjie-mojie', 'fengyuan-blood-altar', '風元大陸・血祭祭壇', 1, -3,
    '風元大陸最深處的血祭祭壇由無數血晶堆砌而成，方圓百里靈氣都被抽乾，化作一道道血色陣紋匯入祭壇中央。真仙下界的血祭魔王馬良立於壇心，要以整個靈界的生靈血氣重開仙界門戶；祭壇上空血雲壓頂，魔威與真仙靈壓交織，令人窒息。',
    ['outdoor', 'spirit_rich', 'boss-room'], ['maliang'],
    [['血祭大陣|血晶', '方圓百里血晶陣紋如血管般搏動，每一道靈氣被抽入陣中，都化作刺目血光湧向壇心。'], ['血祭魔王|馬良', '壇心那道血袍身影負手而立，面容俊美卻透著真仙的漠然，周身血氣幾乎凝成實質。']]],
  ['w-lingjie-mojie', 'feisheng-immortal-dais', '飛昇仙界接引台', 0, -3,
    '血祭祭壇之後，一座古樸的白玉接引台靜靜懸在雲海之上，台面刻著仙界接引陣紋，靈光內斂而不張揚。這裡是靈界大乘修士的終點，也是仙界之路的起點；台前石碑刻著：「大乘圓滿 L2026，真仙至道祖 L2027–L4599，仙界通道待後續資料片開啟。」',
    ['safe', 'outdoor', 'spirit_rich', 'immortal-dais'], ['feisheng-jieyin'],
    [['接引台|仙界通道', '白玉接引台只有九級台階，卻沉重得如同整條大道；陣紋已隱隱與仙界共鳴，但通道尚未真正開啟。'], ['道碑|L2026', '石碑正面刻著「靈界大乘圓滿 L2026」，背面五段仙階的刻痕仍黯淡無光，留待仙界資料片。']]],
];

// 房名／出口、細節與旗標。
const FLAGS_BY_ID = {
  'lingjie-entry': true, 'recall': true, 'portal': true,
};
const roomMeta = new Map();
for (const block of LINGJIE_BLOCKS) {
  const zoneId = block.zone;
  const base = ROOM_SPECS.filter((r) => r[0] === zoneId);
  const zone = {
    id: zoneId, name: `${LINGJIE_WORLD_NAME}・${block.name}`, reset: 1200,
    aura: 'spirit_rich', region: '靈界', block: block.id,
    ...(zoneId === 'w-lingjie-mortal' ? { world: LINGJIE_WORLD } : { parentWorld: LINGJIE_WORLD }),
    rooms: {}, npcs: {}, items: {},
  };
  for (const [z, id, name, x, y, desc, flags, spawns, details] of base) {
    const flagsOut = [...new Set(['spirit_rich', ...flags, ...(Object.keys(FLAGS_BY_ID).filter((f) => flags.includes(f)))])];
    if (flags.includes('boss-room')) flagsOut.push('danger');
    zone.rooms[id] = {
      name, x, y, desc, flags: flagsOut, aura: 'spirit_rich',
      exits: {}, spawns: spawns.map((npc) => ({ npc, max: 1 })),
      details: Object.fromEntries(details),
      block: block.id, region: block.name,
    };
    roomMeta.set(`${zoneId}/${id}`, { x, y, block: block.index });
  }
  zone.items = zoneId === 'w-lingjie-tianyuan' ? { ...TIANYUAN_ITEMS }
    : zoneId === 'w-lingjie-wilds' ? { ...WILDS_ITEMS }
      : zoneId === 'w-lingjie-mojie' ? { ...MOJIE_ITEMS } : {};
  LINGJIE_ZONES.push(zone);
}

// 依座標差自動產生出口：全 32 房是一座連續蛇行路網，每一步皆為相鄰正交且成對互逆。
const ordered = ['w-lingjie-mortal', 'w-lingjie-tianyuan', 'w-lingjie-wilds', 'w-lingjie-mojie'].flatMap((z) => {
  const [cid, id, name, x, y] = ROOM_SPECS.find((r) => r[0] === z);
  return ROOM_SPECS.filter((r) => r[0] === z).map(([zoneId, rid, rname, rx, ry]) => ({ zoneId, rid, rname, rx, ry }));
});
const DIR_VEC = { east: [1, 0], west: [-1, 0], north: [0, 1], south: [0, -1] };
const OPP = { east: 'west', west: 'east', north: 'south', south: 'north' };
function dirBetween(a, b) {
  for (const [d, [dx, dy]] of Object.entries(DIR_VEC)) if (b.rx === a.rx + dx && b.ry === a.ry + dy) return d;
  return null;
}
for (let i = 0; i < ordered.length - 1; i++) {
  const a = ordered[i], b = ordered[i + 1];
  const d = dirBetween(a, b);
  if (!d) throw new Error(`lingjie-world: ${a.rid} → ${b.rid} 非相鄰座標`);
  const za = LINGJIE_ZONES.find((z) => z.id === a.zoneId);
  const zb = LINGJIE_ZONES.find((z) => z.id === b.zoneId);
  za.rooms[a.rid].exits[d] = `${b.zoneId}/${b.rid}`;
  zb.rooms[b.rid].exits[OPP[d]] = `${a.zoneId}/${a.rid}`;
}

// ── NPC 資料 ──
const ABILITY_SET = (name, level) => {
  const boost = level >= 1688 ? 1.18 : 1;
  return [
    { name: `${name}・本命神通`, kind: 'damage', mult: 2.35 * boost, chance: 0.18, charge: level >= 987, warn: `{HIR}${name}周身靈光大盛，正在蓄積本命神通！{NOR}`, msg: `$N催動本命靈光，一記「${name}・本命神通」直取$n的$l！` },
    { name: `${name}・靈域鎮壓`, kind: 'aoe', mult: 1.55 * boost, chance: 0.12, msg: `$N展開靈域，「${name}・靈域鎮壓」向四周橫掃，$n被靈壓逼得連退數步！` },
    { name: `${name}・回元秘術`, kind: 'heal', amount: 0.14, chance: 0.10, below: 0.55, msg: `$N掐訣運轉回元秘術，周身靈力倒卷，傷勢以肉眼可見的速度恢復。` },
  ];
};
const BASE_ASKS = (name, title, extra = {}) => ({
  '來歷|身分|身份|是誰': `${name}：${title}。`,
  '靈界|局勢|局勢如何': `${name}說起靈界近況：天淵城外暗流洶湧，蠻荒八族與人族勉強結盟，魔界聖域蠢蠢欲動，真仙血祭的陰影正悄悄逼近。`,
  '修煉|指點|突破': `${name}沉吟道：「靈界修行首重根基；越級斬殺強敵可頓悟跳級，但大境界自有鎖頂，切勿貪功冒進。」`,
  ...extra,
});

const npcSpecs = {};
const npcAdd = (zone, key, def) => {
  const full = `${zone}/${key}`;
  const assignedArts = LINGJIE_NPC_ARTS[full] || def.arts || [];
  const level = def.level;
  const cat = def.cat || 'sword';
  const skills = { force: level, [cat]: level, dodge: level, parry: level, literate: Math.min(level, 150) };
  for (const art of assignedArts) skills[art] = level;
  const forceId = def.force || null;
  const enable = {};
  if (forceId) enable.force = forceId;
  if (assignedArts[0]) enable[cat] = assignedArts[0];
  const desc = def.desc;
  const asks = BASE_ASKS(def.name, def.title, def.asks || {});
  const abilities = def.abilities || ABILITY_SET(def.name, level);
  const drops = def.drops || [{ item: 'common/salve', chance: 0.4 }, { item: 'common/neili-pill', chance: 0.2 }];
  let master = null;
  if (def.masterFamily) {
    // 師尊除本派內功與特殊武學外，也傳通用基本功與每門特殊武學對應的 cats（含基本法術 spells），
    // 否則弟子學了特殊招式卻沒有對應的基本功夫可練。
    const baseCats = [...new Set([
      'force', 'dodge', 'parry', cat,
      ...assignedArts.flatMap((a) => LINGJIE_ARTS[a]?.cats || []),
    ])];
    const teaches = {
      ...Object.fromEntries(baseCats.map((c) => [c, level])),
      [def.force]: level,
      ...Object.fromEntries(assignedArts.map((a) => [a, level])),
    };
    master = { family: def.masterFamily, rank: 1, public: false, teaches };
    for (const [sid, val] of Object.entries(teaches)) skills[sid] = val;
  }
  const flags = [...new Set(def.flags || [])];
  if (def.masterFamily && !flags.includes('spar')) flags.push('spar');
  const proto = {
    name: def.name, title: def.title, ids: [def.name, key, ...(def.aliases || [])],
    gender: def.gender || 'male', level, desc, kind: 'npc',
    flags, skills, enable,
    ...(master ? { master } : {}),
    ...(def.weapon ? { weapon: def.weapon } : { weapon: 'common/steel-sword' }),
    ...(def.wear?.length ? { wear: def.wear } : {}),
    abilities,
    attackMsgs: [
      `$N抬手凝出一道靈光，直取$n的$l！`,
      `$N身上${def.title.includes('真靈') || def.flags?.includes('animal') ? '真靈妖氣' : '法力'}一蕩，威力駭人地轟向$n的$l。`,
      `$N腳踏靈紋，身形如電，一擊拍向$n的$l！`,
    ],
    drops, ask: asks,
    ...(def.extra || {}),
    _lingjie: true,
  };
  npcSpecs[full] = proto;
  return full;
};

// 板塊零引路人與歷練怪
npcAdd('w-lingjie-mortal', 'town-elder', {
  name: '邊陲鎮老', title: '人族邊陲小鎮鎮老', level: 12, gender: 'male', flags: ['nokill', 'guide'],
  desc: '鬚髮花白的鎮老拄著靈木拐杖，年輕時曾在外門學過幾年吐納；他熟知小鎮規矩，也樂意為初入靈界的後生指路。',
  abilities: [
    { name: '鎮老告誡', kind: 'busy', rounds: 1, chance: 0.02, msg: '$N用拐杖敲了敲地面，$n一時愣住。' },
    { name: '靈木杖點', kind: 'damage', mult: 1.5, chance: 0.05, msg: '$N舉起靈木拐杖輕輕一點。' },
  ],
  asks: { '測靈根|靈根': '往東走過靈氣藥田就是世家測靈廳，測靈碑會告訴你靈根資質。', '修煉|靈界': '此地靈氣比人界濃郁三到五倍，從零開始也不怕；先熟悉藥田與妖林，攢夠修為再進天淵外門。', '天淵城|外城傳送陣': '小鎮一路往東，到外城傳送廣場可直達天淵城；靈氣充沛，切記腳踏實地。' },
  drops: [{ item: 'w-lingjie-tianyuan/lingjie-lingcao', chance: 0.3 }],
});
npcAdd('w-lingjie-mortal', 'herb-keeper', {
  name: '藥田老農', title: '靈氣藥田看護', level: 35, gender: 'male', flags: ['nokill'],
  desc: '藥田老農皮膚黝黑，雙手沾滿靈土，腰間掛著一只裝靈露的葫蘆。他在藥田勞作幾十年，認得每一株靈草的習性。',
  abilities: ABILITY_SET('藥田老農', 35).slice(0, 2),
  asks: { '靈草|藥田': '藥田的靈草吸足靈氣便會成熟，不過靈鼠與妖獸常來偷啃，小兄弟若肯幫忙驅趕，老農感激不盡。', '修煉|指點': '凡人先練吐納，有一點根基再測靈根；測出偽靈根也別氣餒，洗靈池能改命。', '靈獸|妖林': '往南是靈獸外圍林；靈紋妖狼成群，別走太深。' },
  drops: [{ item: 'common/salve', chance: 0.4 }, { item: 'w-lingjie-tianyuan/lingjie-lingcao', chance: 0.5 }],
});
npcAdd('w-lingjie-mortal', 'lingtian-shushu', {
  name: '靈田靈鼠', title: '偷食靈草的靈氣田鼠', level: 46, gender: 'none', flags: ['animal', 'spar'],
  desc: '一隻肥嘟嘟的靈氣田鼠，毛皮泛著淡淡土黃靈光，前爪抱著一株靈草啃得正歡，見人便吱吱亂叫。',
  cat: 'unarmed', weapon: 'common/knuckles', abilities: ABILITY_SET('靈田靈鼠', 46),
  drops: [{ item: 'common/beast-hide', chance: 0.3 }, { item: 'w-lingjie-tianyuan/lingjie-lingcao', chance: 0.45 }],
  asks: { '靈鼠|靈草': '這肥鼠偷吃靈草多年，體內也積了一點靈氣；趕跑牠，老農的靈田才能安生。' },
});
npcAdd('w-lingjie-mortal', 'clan-elder', {
  name: '世家測靈長老', title: '外城世家測靈長老', level: 160, gender: 'male', flags: ['spar', 'guide'],
  desc: '世家測靈廳的長老鬚眉皆白，身穿繡著五色靈紋的深青長袍，目光銳利如電。他主持測靈大典數十年，見過無數靈根資質。',
  cat: 'spells', arts: [...LINGJIE_NPC_ARTS['w-lingjie-mortal/clan-elder']], force: 'lj-tianyuan-outer-force',
  abilities: ABILITY_SET('世家測靈長老', 160),
  asks: { '測靈|靈根': '把手按在五色測靈碑上即可覺醒靈根；靈界土著可由凡入修，五行或風雷冰暗皆能成道。', '天淵外門|試煉': '測完靈根可去東邊外門演武場，教習會指點你；修為夠了便去聚靈試煉塔。' },
  drops: [{ item: 'w-lingjie-tianyuan/lingjie-lingcao', chance: 0.5 }, { item: 'common/neili-pill', chance: 0.3 }],
});
npcAdd('w-lingjie-mortal', 'outer-instructor', {
  name: '天淵外門教習', title: '天淵外門演武教習', level: 480, gender: 'male', flags: ['spar', 'guide'],
  desc: '外門教習身披青灰武袍，腰懸外門令劍，雙掌佈滿練功老繭。他負責指點外門弟子根基，言語嚴厲卻不藏私。',
  cat: 'sword', arts: [...LINGJIE_NPC_ARTS['w-lingjie-mortal/outer-instructor']], force: 'lj-tianyuan-outer-force',
  abilities: ABILITY_SET('天淵外門教習', 480),
  asks: { '入門|外門|天淵城': '在外門演武場練到根基穩固，再到聚靈試煉塔登頂；通過試煉可獲天淵外門推薦，直往天淵城青冥衛。', '修煉|越級': '越級挑戰比你高十級以上的強敵，傷害占比夠三成，可頓悟跳級；但大境界鎖頂，圓滿便要破境。' },
});
npcAdd('w-lingjie-mortal', 'mine-guard', {
  name: '靈礦管事', title: '低階靈礦洞管事', level: 470, gender: 'male', flags: ['spar'],
  desc: '靈礦管事身材壯碩，手持靈鐵鎬，腰間別著一袋靈石。他脾氣火爆，常親自下礦驅趕石傀。',
  cat: 'unarmed', abilities: ABILITY_SET('靈礦管事', 470),
  asks: { '靈礦|靈石': '礦洞深處靈氣越濃，石傀也越硬；想挖好礦得先打得過它們。', '石傀|礦獸': '那石傀吸了百年靈礦精華，一拳下來能砸斷精鋼劍。' },
  drops: [{ item: 'common/lingxi-crystal', chance: 0.15 }, { item: 'common/neili-pill', chance: 0.3 }],
});
npcAdd('w-lingjie-mortal', 'lingkuang-shikui', {
  name: '靈礦石傀', title: '低階靈礦異變石傀', level: 560, gender: 'none', flags: ['animal', 'spar', 'passive'],
  desc: '一具由靈礦石與廢棄陣盤拼成的石傀，胸腔中靈石核脈一明一暗，粗壯石臂上佈滿靈晶尖刺。',
  cat: 'unarmed', weapon: 'common/knuckles',
  abilities: ABILITY_SET('靈礦石傀', 560), drops: [
    { item: 'common/lingxi-crystal', chance: 0.25 },
    { item: 'w-lingjie-tianyuan/lingjie-lingcao', chance: 0.4 },
    { item: 'w-lingjie-mortal/xuantie-jing', chance: 0.55 },
    { item: 'w-lingjie-mortal/iron-puppet-core', chance: 0.45 },
    { item: 'w-lingjie-mortal/wood-puppet-core', chance: 0.35 },
    { item: 'w-lingjie-tianyuan/fabao-temper-stone', chance: 0.3 },
  ],
  asks: { '石傀|來歷': '石傀本是礦洞廢棄的採礦傀儡，吸納靈礦脈精氣後生出靈智，如今見人便砸。' },
});
npcAdd('w-lingjie-mortal', 'spirit-wolf', {
  name: '靈紋妖狼', title: '靈獸外圍林妖狼', level: 620, gender: 'none', flags: ['animal', 'spar'],
  desc: '一頭毛色青灰的巨狼，額頭生著天然靈紋，幽綠狼目在霧中亮得駭人，利爪落地無聲。',
  cat: 'unarmed', weapon: 'common/knuckles', abilities: ABILITY_SET('靈紋妖狼', 620),
  drops: [{ item: 'common/beast-hide', chance: 0.4 }, { item: 'w-lingjie-tianyuan/lingjie-lingcao', chance: 0.3 }],
  asks: { '靈獸|妖狼': '靈紋妖狼以靈氣為食，額頭靈紋越清晰，血脈越純。' },
});
npcAdd('w-lingjie-mortal', 'spirit-boar', {
  name: '靈甲野豬', title: '靈獸外圍林妖獸', level: 660, gender: 'none', flags: ['animal', 'spar'],
  desc: '一頭小牛犢般大的黑色野豬，背部鬃毛硬如靈鐵甲片，兩根獠牙泛著寒光，喘氣噴出淡淡靈霧。',
  cat: 'unarmed', weapon: 'common/knuckles', abilities: ABILITY_SET('靈甲野豬', 660),
  drops: [
    { item: 'common/beast-hide', chance: 0.4 },
    { item: 'w-lingjie-tianyuan/lingjie-lingcao', chance: 0.3 },
    { item: 'w-lingjie-mortal/xuantie-jing', chance: 0.35 },
    { item: 'w-lingjie-tianyuan/jingang-lingxin', chance: 0.2 },
    { item: 'w-lingjie-tianyuan/fabao-temper-stone', chance: 0.25 },
  ],
  asks: { '靈獸|野豬': '靈甲野豬皮糙肉厚，普通刀劍難傷，須尋其頸下軟處下手。' },
});
npcAdd('w-lingjie-mortal', 'tower-guardian', {
  name: '聚靈塔守關者', title: '聚靈試煉塔九層守關傀儡', level: 920, gender: 'none', flags: ['boss', 'spar', 'elite'],
  desc: '聚靈試煉塔頂的銀甲傀儡，九層聚靈陣將靈氣灌入其體，眼中靈光如實質般流轉，每一擊都帶著濃縮靈壓。',
  cat: 'spells', weapon: 'common/wand', abilities: ABILITY_SET('聚靈塔守關者', 920),
  drops: [
    { item: 'common/lingxi-crystal', chance: 0.4 },
    { item: 'w-lingjie-tianyuan/huashen-crown', chance: 0.3 },
    { item: 'w-lingjie-tianyuan/yingang-lingxin', chance: 0.55 },
    { item: 'w-lingjie-tianyuan/jingang-lingxin', chance: 0.4 },
    { item: 'w-lingjie-tianyuan/fabao-temper-stone', chance: 0.45 },
  ],
  asks: { '試煉|聚靈塔': '登頂者需擊敗守關傀儡，證明根基足以承受天淵城化神雷劫。' },
});
npcAdd('w-lingjie-mortal', 'teleport-steward', {
  name: '外城傳送執事', title: '外城傳送廣場執事', level: 960, gender: 'male', flags: ['nokill', 'guide'],
  desc: '傳送執事手持玉牌立於陣眼旁，青袍上繡著天淵城徽記，負責核對前往飛昇台的修士資格。',
  cat: 'spells', abilities: ABILITY_SET('外城傳送執事', 960),
  asks: { '傳送|天淵城': '傳送陣直達靈界飛昇台；若你已達化神初期 L987，可往天淵城青冥衛。', '飛昇台|靈界': '飛昇台懸在天淵城外雲海，初入靈界者都由那裡落地。' },
});

// 板塊一
npcAdd('w-lingjie-tianyuan', 'feisheng-guide', {
  name: '飛昇台接引道人', title: '靈界飛昇台接引道人', level: 1020, gender: 'male', flags: ['nokill', 'guide'],
  desc: '接引道人鶴髮童顏，手持拂塵立於飛昇台邊，專為自人界偷渡而來或選擇飛昇開局的修士講解靈界常識。',
  cat: 'spells', abilities: ABILITY_SET('飛昇台接引道人', 1020),
  asks: {
    '天淵城|青冥衛': '沿著雲梯入天淵城，外城坊市可置辦法寶，青冥衛任務殿可拜師金青統領並接初階巡邏。',
    '驚蟄十二變|真靈': '靈界靈氣充沛，可修完整驚蟄十二變；先輸入 blood list 看已收集真靈精血，再以 transform <真靈名> 展開法相。',
    '飛昇|本傳匯入': '本傳飛昇可持 HMAC 飛昇玉簡，於創角選「本傳飛昇匯入」或輸入 ascend import <玉簡>；否則可選預設飛昇新檔。',
    '雷鳴大陸|洗靈池': '天淵城往南可至地淵妖巢與雷鳴大陸；洗靈池能提純靈根或覺醒副異靈根。',
  },
  drops: [{ item: 'w-lingjie-tianyuan/tianyuan-auction-invite', chance: 0.4 }],
});
npcAdd('w-lingjie-tianyuan', 'auction-master', {
  name: '天淵拍賣會主事', title: '天淵城外城拍賣會主事', level: 1240, gender: 'male', flags: ['nokill', 'guide', 'shopkeeper', 'pawn', 'bookshop'],
  desc: '拍賣會主事面帶和氣生財的笑容，手持一柄紫金拍賣槌，對靈界各類靈寶行情如數家珍。此處可 list／buy 購得同階靈寶與銀罡傀儡靈心，亦可 sell 典當雜物與功法秘笈（秘笈六成價）。',
  cat: 'spells', abilities: ABILITY_SET('天淵拍賣會主事', 1240),
  extra: {
    shop: {
      sells: [
        'w-lingjie-tianyuan/huashen-robe',
        'w-lingjie-tianyuan/huashen-crown',
        'w-lingjie-tianyuan/huashen-boots',
        'w-lingjie-tianyuan/huashen-belt',
        'w-lingjie-tianyuan/huashen-sword',
        'w-lingjie-tianyuan/yingang-lingxin',
        'w-lingjie-tianyuan/jingang-lingxin',
        'w-lingjie-tianyuan/fabao-temper-stone',
        'common/lingxi-crystal',
        'common/neili-pill',
      ],
    },
  },
  asks: {
    '拍賣|同階靈寶': '本傳限定異寶在靈界也可用同階靈寶替代：化神過渡套裝、基礎本命飛劍、金甲／銀罡傀儡靈心與玄陽溫養石皆可在此 list／buy 購得。',
    '賣|收購|秘笈|典當': '非任務綁定的物品都能在這裡 sell 換靈石；多餘的功法秘笈一律六成價收購！',
    '虛天鼎|風雷翅|元磁|乾藍': '虛天鼎、風雷翅、元磁神山、乾藍冰焰等奇寶在拍賣會皆有同階靈寶可替代，不必執著舊物。',
    '真靈精血|血池': '蠻荒真靈血池出真龍、真鳳精血；雷鵬古巢有雷鵬真血。價格不菲，但值得。',
  },
  drops: [{ item: 'w-lingjie-tianyuan/tianyuan-auction-invite', chance: 0.5 }, { item: 'w-lingjie-tianyuan/lingjie-lingcao', chance: 0.4 }],
});
npcAdd('w-lingjie-tianyuan', 'baizao-steward', {
  name: '千機閣管事', title: '百造山千機閣兌換管事', level: 1080, gender: 'male', flags: ['nokill', 'guide', 'shopkeeper', 'pawn'],
  desc: '千機閣管事精明幹練，案頭擺滿各階傀儡核心、溫養靈材與煉器圖紙。輸入 list／buy 可購置入門傀儡核心與玄陽溫養石，亦可 sell 變賣多餘戰利品。',
  cat: 'spells', abilities: ABILITY_SET('千機閣管事', 1080),
  extra: {
    shop: {
      sells: [
        'w-lingjie-mortal/lingmu-jing',
        'w-lingjie-mortal/xuantie-jing',
        'w-lingjie-mortal/wood-puppet-core',
        'w-lingjie-mortal/iron-puppet-core',
        'w-lingjie-tianyuan/fabao-temper-stone',
        'w-lingjie-tianyuan/jingang-lingxin',
        'w-lingjie-tianyuan/yingang-lingxin',
        'common/lingxi-crystal',
      ],
    },
  },
  asks: {
    '傀儡|核心|部署': '購得機關木傀、鐵甲、金甲或銀罡靈心後，輸入 deploy 1 <傀儡名>（或 deploy list）即可部署協戰。',
    '溫養|法寶': '取得玄陽溫養石或玄天殘片後，可輸入 fabao temper 溫養本命法寶；貢獻充足也能在千機老祖處 contribute exchange 兌換。',
  },
});
npcAdd('w-lingjie-tianyuan', 'qingming-aide', {
  name: '青冥衛執事', title: '青冥衛任務殿執事', level: 1120, gender: 'female', flags: ['spar', 'guide'],
  desc: '青冥衛執事一身輕甲，腰佩巡衛長劍，案上堆著巡邏玉簡。她辦事俐落，對新入青冥衛的修士頗為照應。',
  cat: 'sword', arts: [...LINGJIE_NPC_ARTS['w-lingjie-tianyuan/qingming-aide']], force: 'lj-qingming-force',
  abilities: ABILITY_SET('青冥衛執事', 1120),
  asks: { '任務|地淵|巡邏': '金青統領在殿中坐鎮，可向他打聽地淵巡查；完成歸來再向統領覆命。', '青冥衛|入門': '想入青冥衛就向金青統領拜師，他會傳青冥巡天訣與巡邏戰技。' },
});
npcAdd('w-lingjie-tianyuan', 'diyuan-yaojiang', {
  name: '地淵妖將', title: '地淵妖巢妖將', level: 1040, gender: 'none', flags: ['elite', 'spar'],
  desc: '身披骨甲的地淵妖將，頭生雙角、口吐黑霧，手中骨叉凝著深淵妖氣，率妖兵巡守妖巢中層。',
  cat: 'blade', weapon: 'common/steel-sword', abilities: ABILITY_SET('地淵妖將', 1040),
  drops: [
    { item: 'w-lingjie-tianyuan/diyuan-yaodan', chance: 0.3 },
    { item: 'common/lingxi-crystal', chance: 0.2 },
    { item: 'w-lingjie-tianyuan/fabao-temper-stone', chance: 0.3 },
  ],
  asks: { '妖族|地淵': '地淵妖將只是妖王座前小將，真正可怕的是深處的地淵妖王。' },
});
npcAdd('w-lingjie-tianyuan', 'diyuan-yaowang', {
  name: '地淵妖王', title: '地淵妖巢之主', level: 1180, gender: 'none', flags: ['boss', 'spar', 'main'],
  desc: '地淵妖王高逾三丈，通體覆著漆黑妖鱗，背生骨翼，雙目如兩輪血月。牠盤踞地淵最深處，以妖氣煉化修士精血，是青冥衛初階試煉的最大障礙。',
  cat: 'unarmed', weapon: 'common/knuckles', abilities: ABILITY_SET('地淵妖王', 1180),
  drops: [
    { item: 'w-lingjie-wilds/zhenling-jingxue', chance: 0.5 },
    { item: 'w-lingjie-tianyuan/diyuan-yaodan', chance: 1 },
    { item: 'w-lingjie-tianyuan/yingang-lingxin', chance: 0.6 },
    { item: 'w-lingjie-tianyuan/jingang-lingxin', chance: 0.45 },
    { item: 'w-lingjie-tianyuan/fabao-temper-stone', chance: 0.5 },
  ],
  asks: { '地淵|妖王': '地淵妖王盤踞妖巢深處，青冥衛試煉便以斬殺牠為合格。', '妖丹|材料': '牠的妖丹蘊含深淵靈氣，可煉丹亦可作傀儡靈心輔材。' },
});
npcAdd('w-lingjie-tianyuan', 'long-jia-laozu', {
  name: '隴家老祖', title: '合體世家隴家老祖', level: 1480, gender: 'male', flags: ['spar', 'main'],
  desc: '隴家老祖看上去不過中年，實則已活了數千載，一襲紫金長袍華貴內斂，舉手投足自有合體大修的從容氣度。',
  cat: 'spells', force: 'lj-shengdao-force', arts: [...LINGJIE_NPC_ARTS['w-lingjie-tianyuan/long-jia-laozu']],
  abilities: ABILITY_SET('隴家老祖', 1480),
  asks: { '隴家|天淵城': '天淵城外城世家以隴家為首，老祖坐鎮拍賣會，既是威懾也是招牌。', '合體|煉虛': '煉虛之後便是合體，合體大修可調動天地元氣；你若有真靈法相，戰力更上一層。', '拍賣|靈寶': '拍賣會上的同階靈寶，足以替代人界那些不適合靈界的舊物。' },
  drops: [{ item: 'w-lingjie-tianyuan/tianyuan-auction-invite', chance: 0.6 }, { item: 'w-lingjie-wilds/zhenling-jingxue', chance: 0.2 }],
});
npcAdd('w-lingjie-tianyuan', 'guanghan-canling', {
  name: '廣寒殘靈', title: '廣寒界殘門守護殘靈', level: 1340, gender: 'none', flags: ['boss', 'spar', 'main'],
  desc: '一縷由廣寒界殘陣凝聚的月白殘靈，形貌似人似孔雀，周身五色月華流轉，守著殘門最深處的五光族傳承。',
  cat: 'spells', weapon: 'common/wand', abilities: ABILITY_SET('廣寒殘靈', 1340),
  drops: [
    { item: 'w-lingjie-wilds/wuse-kongque-xue', chance: 1 },
    { item: 'w-lingjie-wilds/zhenling-jingxue', chance: 0.4 },
    { item: 'w-lingjie-mojie/xuantian-canpian', chance: 0.45 },
    { item: 'w-lingjie-tianyuan/fabao-temper-stone', chance: 0.5 },
  ],
  asks: { '五光族|孔雀': '五光族曾在此供奉五色孔雀真靈；殘靈守護的正是孔雀真血與元磁神光的源頭。', '廣寒界|殘門': '廣寒界早已崩滅，只餘這道月華殘門；能過殘靈一關，便算得五光族半個傳人。' },
});

// 板塊一：青冥衛統領、拍賣／百造名宿、雷鳴天雷宗與洗靈池
npcAdd('w-lingjie-tianyuan', 'jin-qing', {
  name: '金青', title: '天淵城青冥衛統領・煉虛長老', level: 1320, gender: 'male',
  flags: ['spar', 'main', 'sect-master'], masterFamily: 'lj-qingmingwei',
  force: 'lj-qingming-force', cat: 'sword', arts: [...LINGJIE_NPC_ARTS['w-lingjie-tianyuan/jin-qing']],
  desc: '青冥衛統領金青面容冷峻，一襲青色軟甲外罩巡天披風，腰間佩著一柄天淵城令劍。他從外門巡丁一步步殺到統領之位，最重實戰與擔當。',
  abilities: ABILITY_SET('金青', 1320),
  asks: { '青冥衛|拜師|入門': '我青冥衛收人只看兩樣：膽魄與擔當。你既有意，我便收你入門，傳你青冥巡天訣與巡邏戰技。', '地淵|試煉|任務': '地淵妖巢近日妖氣暴漲，你持我青冥衛令牌入巢，斬了地淵妖王再回來覆命。', '雷鳴|洗靈池': '雷鳴大陸深處的洗靈池可重塑靈根；真靈精血為引，或提純主根，或覺醒副異靈根。', '驚蟄|真靈': '青冥衛入門亦修驚蟄十二變；但要先集真血，且修為到煉虛以上方能承載。' },
  drops: [{ item: 'w-lingjie-tianyuan/qingmingwei-token', chance: 0.8 }, { item: 'common/lingxi-crystal', chance: 0.4 }],
});
npcAdd('w-lingjie-tianyuan', 'qianji-laozu', {
  name: '千機老祖', title: '百造山・千機閣閣主', level: 1460, gender: 'male',
  flags: ['spar', 'main', 'sect-master'], masterFamily: 'lj-baizao',
  force: 'lj-qianji-force', cat: 'spells', arts: [...LINGJIE_NPC_ARTS['w-lingjie-tianyuan/qianji-laozu']],
  desc: '千機老祖身材矮小，十指卻靈活得像上了機括，袖中不時露出傀儡零件與精金齒輪。他一生癡迷機關傀儡之術，百造山與千機閣在他手中合而為一。',
  abilities: ABILITY_SET('千機老祖', 1460),
  asks: { '拜師|入門|百造|千機': '想學傀儡法寶？先拜入我百造山千機閣，三槽化身、六格神識御寶輪盤，老夫都可指點。', '傀儡|三槽': '化身傀儡只有三槽，同一單位不可重複，五子同心魔也只算一個獨立實體；切記貪多嚼不爛。', '法寶|六格|溫養': '法寶輪盤六格，大乘可四寶齊出；本命槽二格，青竹蜂雲劍與玄天斬靈劍各有所長。', '玄天斬靈劍|玄天': '玄天斬靈劍是終局靈寶，可入六格輪盤；若有劍靈寄宿神識海，玄天冷卻更短。' },
  drops: [{ item: 'w-lingjie-tianyuan/baizao-token', chance: 0.8 }, { item: 'common/lingxi-crystal', chance: 0.4 }],
});
npcAdd('w-lingjie-tianyuan', 'leigang-zunzhe', {
  name: '雷罡尊者', title: '雷鳴・天雷宗宗主', level: 1345, gender: 'male',
  flags: ['spar', 'main', 'sect-master'], masterFamily: 'lj-tianlei',
  force: 'lj-tianlei-force', cat: 'spells', arts: [...LINGJIE_NPC_ARTS['w-lingjie-tianyuan/leigang-zunzhe']],
  desc: '雷罡尊者鬚髮如鋼針根根倒豎，眼神開闔間隱有雷光迸射，皮膚下似有紫色雷紋游走。他站在雷鳴大陸上，便似與滿天雷雲連成一體。',
  abilities: ABILITY_SET('雷罡尊者', 1345),
  asks: { '拜師|入門|天雷宗': '雷靈根最合我天雷宗；沒有雷靈根也能修，只是進境慢些。入我門下，先學九霄天雷典。', '雷鵬|雷鵬真血': '雷鵬古巢在蠻荒，超十級神獸雷鵬盤踞；要取雷鵬真血，先有合體以上的本事。', '洗靈池|雷靈根': '洗靈池可提純靈根、覺醒副異靈根；雷修若覺醒風雷副根，炮台威力更上一層。', '辟邪神雷': '青元宮的辟邪神雷克制魔物；雷鵬法相與它共鳴，增傷二成五。我天雷宗則以九天紫霄雷法與雷霆萬鈞為本。' },
  drops: [{ item: 'w-lingjie-tianyuan/tianlei-token', chance: 0.8 }, { item: 'common/lingxi-crystal', chance: 0.4 }],
});
npcAdd('w-lingjie-tianyuan', 'wash-spirit-guardian', {
  name: '洗靈池靈侍', title: '雷鳴大陸・洗靈池守池靈侍', level: 1300, gender: 'female', flags: ['nokill', 'guide'],
  desc: '靈侍一襲碧水長裙，赤足立於池畔，周身水靈氣溫潤如玉。她看守洗靈池多年，熟知各種靈根洗鍊之法。',
  cat: 'spells', abilities: ABILITY_SET('洗靈池靈侍', 1300),
  asks: { '洗靈|靈根|副靈根': '以真靈精血為引，可提純主靈根（純度 +8%，上限 200%）或覺醒一種副異靈根（風、雷、冰、暗，終身一次）；輸入 wash 提純、wash awaken <靈根> 覺醒副根。', '偽靈根|大後期': '偽靈根並非絕路；若於大乘後期（L1688+）善用副異靈根，雜靈根亦可反超天驕。', '真靈精血|材料': '地淵妖王、蠻荒真靈與古巢神獸皆有真靈精血；一份真血便是一次洗靈機會。' },
  drops: [{ item: 'w-lingjie-wilds/zhenling-jingxue', chance: 0.35 }],
});

// 板塊二：真靈王殿八王（其中白澤、岳冕、山嶽巨猿兼任師尊）
npcAdd('w-lingjie-wilds', 'bahuang-trial-guard', {
  name: '八荒試煉守衛', title: '八荒山外圍試煉守衛', level: 1400, gender: 'male', flags: ['spar', 'guide'],
  desc: '蠻荒八族輪流派駐的試煉守衛，身披獸骨重甲，手持圖騰戰矛，肌肉墳起如鐵。他守在山道入口，試探每一位前來真靈王殿的修士。',
  cat: 'unarmed', arts: [...LINGJIE_NPC_ARTS['w-lingjie-wilds/bahuang-trial-guard']], abilities: ABILITY_SET('八荒試煉守衛', 1400),
  asks: { '真靈王殿|八荒山': '沿山道往裡便是真靈王殿，八大真靈王皆在殿中；想修驚蟄十二變，先過他們這一關。', '雷鵬|古巢': '雷鵬古巢在真靈血池更北，山巔雷雲終年不散；那隻雷鵬已超過十級神獸。' },
});
npcAdd('w-lingjie-wilds', 'baize', {
  name: '白澤', title: '八大真靈王之首・通曉萬靈', level: 1920, gender: 'male',
  flags: ['spar', 'main', 'sect-master'], masterFamily: 'lj-zhenling',
  force: 'lj-zhenling-force', cat: 'spells', arts: [...LINGJIE_NPC_ARTS['w-lingjie-wilds/baize']],
  desc: '白澤真靈王化作白衣文士，面容溫和，額間一枚通靈玉紋流轉。他通曉天地間一萬一千五百二十種真靈，掌《蠻荒法典》，是八荒山當之無愧的盟主。',
  abilities: ABILITY_SET('白澤', 1920),
  asks: { '蠻荒|真靈王|驚蟄': '蠻荒八族與人族結盟不易；你若有心，便隨我修《驚蟄十二變》，集真血、鑄真靈法相。', '驚蟄十二變|真血|血池': '真靈血池有真龍、真鳳精血；雷鵬古巢、上古禁地、古傳送壇各有真血傳承。先收齊，再談變身。', '拜師|入門|真靈王盟': '我八荒山真靈王盟收徒不問出身，只看是否敬畏真靈、肯擔當。你既來了，便入我門下。', '馬良|魔劫|血祭': '真仙血祭是靈界大劫，我等真靈王與人族、靈族同氣連枝；他日決戰，八荒必至。' },
  drops: [{ item: 'w-lingjie-tianyuan/zhenling-token', chance: 0.8 }, { item: 'w-lingjie-wilds/zhenling-xuetu', chance: 0.5 }],
});
npcAdd('w-lingjie-wilds', 'yuemiao', {
  name: '岳冕', title: '游天鯤鵬真靈王', level: 1910, gender: 'male',
  flags: ['spar', 'main', 'sect-master'], masterFamily: 'lj-tianpeng',
  force: 'lj-tianpeng-force', cat: 'sword', arts: [...LINGJIE_NPC_ARTS['w-lingjie-wilds/yuemiao']],
  desc: '岳冕一襲青金長袍，背後似有鯤鵬展翼虛影，目光開闔如風雷掠過。他承游天鯤鵬真靈王位，掌扶搖風雷經，最重速度與先手。',
  abilities: ABILITY_SET('岳冕', 1910),
  asks: { '鯤鵬|游天鯤鵬|傳承': '游天鯤鵬真靈位在此；你若曾得下界真靈古羽，與我血脈共鳴，更易承接鯤鵬真血。', '天鵬|拜師|入門': '天鵬聖族以風雷極速為傲；拜我門下，可得扶搖風雷經與風雷先手。', '雷鵬|古巢': '雷鵬乃超十級神獸，性烈難馴；其古巢在真靈血池以北，山巔雷雲不散。', '風雷|極速': '風雷雙系相輔相成，鯤鵬真身能遁入虛空；若再兼雷鵬法相，先手無人能及。' },
  drops: [{ item: 'w-lingjie-tianyuan/tianpeng-token', chance: 0.8 }, { item: 'w-lingjie-wilds/kumpeng-jingxue', chance: 0.5 }],
});
npcAdd('w-lingjie-wilds', 'moyu', {
  name: '墨玉', title: '墨眼貔貅真靈王', level: 1900, gender: 'male', flags: ['spar', 'main'],
  desc: '墨玉身著玄黑長衫，眉心一點墨色靈瞳幽光流轉，號稱能看穿世間一切寶物與禁制。他是墨眼貔貅真靈王，性情孤傲，卻極重承諾。',
  cat: 'spells', arts: [...LINGJIE_NPC_ARTS['w-lingjie-wilds/moyu']], abilities: ABILITY_SET('墨玉', 1900),
  asks: { '貔貅|寶物|墨玉': '墨眼貔貅能識天下靈寶；真靈血池中的真龍真鳳血，我一眼便知真假。', '麒麟|墨麒麟': '墨麒麟與我墨眼不同脈，卻同列真靈；古傳送壇附近有墨焰痕跡，或可尋其精血。', '馬良|血祭': '真仙下界必有圖謀；血祭祭壇是關鍵，破陣須辟邪神雷與魔光相助。' },
  drops: [{ item: 'w-lingjie-wilds/qilin-jingxue', chance: 0.5 }, { item: 'w-lingjie-wilds/zhenling-jingxue', chance: 0.3 }],
});
npcAdd('w-lingjie-wilds', 'shanyue-juyuan', {
  name: '山嶽巨猿', title: '山嶽巨猿真靈王・慶猿聖祖', level: 1890, gender: 'male',
  flags: ['spar', 'main', 'sect-master'], masterFamily: 'lj-juyuan',
  force: 'lj-juyuan-force', cat: 'unarmed', arts: [...LINGJIE_NPC_ARTS['w-lingjie-wilds/shanyue-juyuan']],
  desc: '山嶽巨猿化形為鐵塔般的赤膊大漢，肌膚泛著山巖般的光澤，雙拳大如缽盂，每一步落下地面都微微震顫。他性情豪邁，最重肉身與意志。',
  abilities: ABILITY_SET('山嶽巨猿', 1890),
  asks: { '巨猿|試煉|肉身': '巨猿一脈只信拳頭與脊樑；想承山嶽法相，先受我一拳再說。', '拜師|入門|慶猿': '入我慶猿聖族，便傳你慶猿山嶽戰體訣；法體雙修，肉身可扛法寶。', '山嶽法相|驚蟄': '山嶽巨猿法相防高血厚，物理爆發強；近戰可硬扛真仙一擊。', '雷鵬|古巢': '雷鵬那扁毛畜生速度快，肉身也不弱；但若硬踫硬，俺倒想試試。' },
  drops: [{ item: 'w-lingjie-tianyuan/juyuan-token', chance: 0.8 }, { item: 'w-lingjie-wilds/shanyue-jingxue', chance: 0.5 }],
});
npcAdd('w-lingjie-wilds', 'liuqi', {
  name: '柳岐', title: '九尾仙狐真靈王', level: 1875, gender: 'female', flags: ['spar', 'main'],
  desc: '柳岐姿容絕世，身後九條雪白狐尾虛影時隱時現，眸光流轉間自有攝魂魅意。她是九尾仙狐真靈王，心思玲瓏，法術變幻莫測。',
  cat: 'spells', arts: [...LINGJIE_NPC_ARTS['w-lingjie-wilds/liuqi']], abilities: ABILITY_SET('柳岐', 1875),
  asks: { '九尾|仙狐|柳岐': '九尾仙狐最擅幻術與神識；你的神識海若夠強，我的幻術便傷不了你。', '青鸞|九天青鸞': '九天青鸞與我仙狐一脈同屬靈禽，其精血在魔界聖域涅槃殿附近可尋；清鳴能驅散負面狀態。', '真靈血池|真血': '真靈血池深處有真龍、真鳳精血；但那裡威壓極重，尋常合體修士也難靠近。' },
  drops: [{ item: 'w-lingjie-wilds/qingluan-jingxue', chance: 0.45 }, { item: 'w-lingjie-wilds/zhenling-jingxue', chance: 0.3 }],
});
npcAdd('w-lingjie-wilds', 'luohou', {
  name: '羅睺', title: '羅睺真靈王・吞魔之主', level: 1865, gender: 'male', flags: ['spar', 'main'],
  desc: '羅睺真靈王黑髮赤瞳，周身環繞著吞噬光線的暗色魔氣，雙手修長如鉤。他掌吞噬魔氣之能，性情喜怒無常，卻是對抗魔劫的絕佳戰力。',
  cat: 'spells', arts: [...LINGJIE_NPC_ARTS['w-lingjie-wilds/luohou']], abilities: ABILITY_SET('羅睺', 1865),
  asks: { '羅睺|吞噬|試煉': '羅睺真靈位可吞魔氣化護盾；你若承我血脈，便以魔劫強敵為食。', '朱厭|霸下|替換': '我這真靈位亦可替換朱厭或霸下血脈：朱厭主攻伐，霸下主守禦，各有所長。', '元魘|魔界': '元魘那三首魔蛟不過如此；待你修為足夠，可試吞其魔氣。', '魔王馬良': '馬良血祭護盾極厚，羅睺法相能吞其魔氣；再配合辟邪神雷與魔光，破陣不難。' },
  drops: [{ item: 'w-lingjie-wilds/luohou-jingxue', chance: 0.5 }, { item: 'w-lingjie-wilds/zhuya-jingxue', chance: 0.25 }, { item: 'w-lingjie-wilds/baxia-jingxue', chance: 0.25 }],
});
npcAdd('w-lingjie-wilds', 'zhuya', {
  name: '朱厭', title: '朱厭真靈王・攻伐凶獸', level: 1845, gender: 'male', flags: ['spar', 'main'],
  desc: '朱厭真靈王白首赤足，背生血色妖紋，雙眸燃著好戰凶光；所過之處山石盡裂，是八荒最暴烈的攻伐真靈。',
  cat: 'unarmed', arts: [...LINGJIE_NPC_ARTS['w-lingjie-wilds/zhuya']], abilities: ABILITY_SET('朱厭', 1845),
  asks: { '朱厭|攻伐|替換': '老子不愛廢話；要承朱厭血脈，先在拳頭上贏過我。', '羅睺|霸下': '羅睺要吞魔，霸下要守山，老子只管把敵人砸成肉泥。', '馬良|魔劫': '馬良那血烏龜殼硬得很；等老子破了他的陣，非把他砸成肉餅不可。' },
  drops: [{ item: 'w-lingjie-wilds/zhuya-jingxue', chance: 0.55 }, { item: 'w-lingjie-wilds/zhenling-jingxue', chance: 0.25 }],
});
npcAdd('w-lingjie-wilds', 'taowu', {
  name: '檮杌', title: '檮杌真靈王・蠻荒凶獸', level: 1830, gender: 'male', flags: ['spar', 'main'],
  desc: '檮杌真靈王人面虎身，獠牙外露，背後一條丈長骨尾如鋼鞭般掃動。他性情頑戾，最厭煩繁文縟節，但一身戰力在八王中名列前茅。',
  cat: 'unarmed', arts: [...LINGJIE_NPC_ARTS['w-lingjie-wilds/taowu']], abilities: ABILITY_SET('檮杌', 1830),
  asks: { '檮杌|蠻荒|凶獸': '少跟老子講道理；蠻荒的規矩就是誰拳頭硬誰說話。', '真靈試煉|八荒山': '想從老子這裡過關，就拿真本事來；偷奸耍滑的都被扔出山門了。', '馬良|血祭': '血祭祭壇在魔界最深處；那真仙的氣味，老子隔著十萬里都聞得到。' },
  drops: [{ item: 'w-lingjie-wilds/tengshe-jingxue', chance: 0.3 }, { item: 'w-lingjie-wilds/zhenling-jingxue', chance: 0.3 }],
});

// 試煉真靈與古巢神獸
npcAdd('w-lingjie-wilds', 'zhenling-blood-guard', {
  name: '真龍血池守靈', title: '真靈血池真龍殘魂', level: 1600, gender: 'male', flags: ['boss', 'spar', 'main'],
  desc: '真龍殘魂自暗金血池中升起，五爪虛影盤旋，龍首高昂，金鱗雖半透明卻仍散發著令人窒息的龍威。',
  cat: 'spells', weapon: 'common/wand', abilities: ABILITY_SET('真龍血池守靈', 1600),
  drops: [{ item: 'w-lingjie-wilds/zhenlong-jingxue', chance: 0.7 }, { item: 'w-lingjie-wilds/zhenfeng-jingxue', chance: 0.55 }],
  asks: { '真龍|真鳳|血池': '真龍真鳳真血皆在池中；欲承龍鳳法相，須先受我真龍吐息一試。' },
});
npcAdd('w-lingjie-wilds', 'leipeng', {
  name: '雷鵬', title: '超十級真靈神獸・金翅雷鵬', level: 1560, gender: 'none', flags: ['animal', 'boss', 'spar', 'main'],
  desc: '一頭翼展數十丈的金翅雷鵬盤踞古巢之巔，背羽青金交錯，雙翼一振便引動九霄雷霆。牠是超越十級妖獸範疇的真靈神獸，合體後期巔峰以下修士連直視其雙瞳都難。',
  cat: 'unarmed', weapon: 'common/knuckles', abilities: ABILITY_SET('雷鵬', 1560),
  aliases: ['金翅雷鵬', '青背雷鵬', '雷鹏', '金翅雷鹏', '金翅雷鹏', 'leipeng'],
  drops: [
    { item: 'w-lingjie-wilds/leipeng-zhenxue', chance: 1 },
    { item: 'w-lingjie-wilds/leipeng-zhenyu', chance: 0.8 },
    { item: 'w-lingjie-wilds/zhenling-jingxue', chance: 0.4 },
    { item: 'w-lingjie-mojie/xuantian-canpian', chance: 0.6 },
    { item: 'w-lingjie-mojie/xiedaoren-core', chance: 0.35 },
  ],
  asks: { '雷鵬|古巢': '雷鵬振翅則九霄雷動；擊敗牠可獲雷鵬真血與雷道極品真羽。', '辟邪神雷|雷鵬法相': '雷鵬法相與辟邪神雷共鳴，雷法威力再增二成五；金翅一展，閃避與先手傲視靈界。' },
});
npcAdd('w-lingjie-wilds', 'xuanwu-trial', {
  name: '玄武試煉靈影', title: '上古真靈禁地・玄武靈影', level: 1640, gender: 'male', flags: ['boss', 'spar', 'main'],
  desc: '龜蛇合體的玄武靈影自禁地石林間浮現，龜甲如玄鐵山嶽，蛇首噴吐玄水寒霧；牠不主攻，卻以最強水土防禦與反震之力考驗來者。',
  cat: 'spells', abilities: ABILITY_SET('玄武試煉靈影', 1640),
  drops: [{ item: 'w-lingjie-wilds/xuanwu-jingxue', chance: 0.7 }],
  asks: { '玄武|防禦|反彈': '玄武法相水土防禦冠絕真靈，能反彈所受傷害；但進攻不足，宜配攻擊型法寶。' },
});
npcAdd('w-lingjie-wilds', 'shenlong-trial', {
  name: '蜃龍試煉靈影', title: '上古真靈禁地・蜃龍靈影', level: 1610, gender: 'none', flags: ['boss', 'spar', 'main'],
  desc: '灰霧中一座巍峨樓閣忽然化為蜃龍巨口，龍身似有似無、如夢似幻；牠吐出的蜃氣幻境能令強敵命中大降。',
  cat: 'spells', abilities: ABILITY_SET('蜃龍試煉靈影', 1610),
  drops: [{ item: 'w-lingjie-wilds/shenlong-jingxue', chance: 0.7 }],
  asks: { '蜃龍|幻境|幻術': '蜃龍法相展開蜃氣幻境，能大幅降低 Boss 命中與必殺頻率；神識愈強，幻境愈真。' },
});
npcAdd('w-lingjie-wilds', 'tengshe-trial', {
  name: '騰蛇古蛻', title: '蠻荒毒沼・上古騰蛇遺蛻', level: 1580, gender: 'none', flags: ['boss', 'spar', 'main'],
  desc: '一截巨大的騰蛇古蛻懸在毒沼上空，蛻皮中殘存的真靈意志化為劇毒長蛇，所過之處草木盡枯。',
  cat: 'spells', abilities: ABILITY_SET('騰蛇古蛻', 1580),
  drops: [{ item: 'w-lingjie-wilds/tengshe-jingxue', chance: 0.7 }],
  asks: { '騰蛇|毒|震懾': '騰蛇法相神識震懾、蝕骨魔毒專克高回復強敵；但遇上雷法會稍顯被動。' },
});
npcAdd('w-lingjie-wilds', 'qilin-trial', {
  name: '墨麒麟古靈', title: '蠻荒古傳送壇・墨麒麟古靈', level: 1650, gender: 'none', flags: ['boss', 'spar', 'main'],
  desc: '一頭通體漆黑的麒麟踏著墨色火焰自祭壇深處走出，祥瑞與凶煞兩種氣息在牠身上奇異共存；牠所過之處，五行靈氣盡皆俯首。',
  cat: 'spells', abilities: ABILITY_SET('墨麒麟古靈', 1650),
  drops: [{ item: 'w-lingjie-wilds/qilin-jingxue', chance: 0.7 }],
  asks: { '麒麟|墨焰|祥瑞': '麒麟法相可切換祥瑞與墨焰：祥瑞增幅法寶暴擊，墨焰焚盡五行；全五行抗性亦大幅提升。' },
});
npcAdd('w-lingjie-wilds', 'manhuang-guide', {
  name: '蠻荒引路人', title: '蠻荒八族邊境引路人', level: 1380, gender: 'male', flags: ['nokill', 'guide'],
  desc: '引路人穿著八族混織的獸皮披風，腰間掛著各族互市信物。他熟悉蠻荒地形，也熟知何處藏著真靈血脈。',
  cat: 'unarmed', abilities: ABILITY_SET('蠻荒引路人', 1380),
  asks: { '蠻荒|八荒山': '進關沿山路走，八荒山外圍有試煉守衛；往裡便是真靈王殿，八大真靈王皆在。', '雷鵬|古巢': '雷鵬古巢在真靈血池之後，山頂雷雲密布；合體後期再考慮去招惹牠。', '真靈精血|驚蟄': '血池得龍鳳，古巢得雷鵬，禁地有玄武蜃龍，古壇有毒蛇麒麟；羅睺血在真靈王殿。', '馬良|魔劫': '魔劫前線在蠻荒古傳送壇之北；集結營有各族聯軍，大乘後再去。' },
  drops: [{ item: 'w-lingjie-wilds/zhenling-jingxue', chance: 0.25 }],
});
npcAdd('w-lingjie-wilds', 'camp-commander', {
  name: '聯軍統帥', title: '跨族集結營聯軍統帥', level: 1925, gender: 'male', flags: ['spar', 'guide'],
  desc: '聯軍統帥身披百族戰甲，腰懸人族與八族令旗，面容剛毅、目光沉穩，正在沙盤前調度各族兵馬。',
  cat: 'sword', arts: [...LINGJIE_NPC_ARTS['w-lingjie-wilds/camp-commander']], abilities: ABILITY_SET('聯軍統帥', 1925),
  asks: { '集結|聯軍|魔劫': '各族聯軍已集結；但真正能與真仙馬良正面抗衡的，只有大乘修士與真靈王。', '馬良|血祭|風元': '馬良在風元大陸血祭祭壇；破他護盾須辟邪神雷、魔光與法體雙修聯手。', '四大主線|主線': '靈界四大主線依序是天淵青冥衛、蠻荒八荒山、魔劫降臨、風元血祭；輸入 quest 可看目前進度。' },
  drops: [{ item: 'w-lingjie-tianyuan/linghuang-token', chance: 0.3 }],
});
npcAdd('w-lingjie-wilds', 'huanyue-laozu', {
  name: '幻月老祖', title: '天外神識秘宗宗主', level: 1935, gender: 'male',
  flags: ['spar', 'main', 'sect-master'], masterFamily: 'lj-shenshi',
  force: 'lj-shenshi-force', cat: 'spells', arts: [...LINGJIE_NPC_ARTS['w-lingjie-wilds/huanyue-laozu']],
  desc: '幻月老祖身披月白星紋長袍，面上似覆著一層薄霧，讓人看不清真容；他說話聲音忽遠忽近，彷彿從神識海深處傳來。',
  abilities: ABILITY_SET('幻月老祖', 1935),
  asks: { '天外神識|拜師|入門': '天外神識秘宗只收神識有天賦者；入我門下，可修幻月天外神識訣與雙神識海寄宿增幅。', '魔光|神識海|寄宿': '魔光乃天外魔君，大乘期可寄宿神識海；免疫幻術，破馬良血祭法陣有奇效。', '玄天劍靈|玄天斬靈劍靈': '玄天斬靈劍靈寄宿神識海，可令玄天法寶冷卻縮短一回合；終局決戰必不可少。', '馬良|幻術|血祭': '馬良真仙血祭大陣以血氣惑心，魔光可免疫幻術；再以辟邪神雷破其護盾。' },
  drops: [{ item: 'w-lingjie-tianyuan/shenshi-token', chance: 0.8 }],
});

// 板塊三：三大始祖、青元宮、靈皇與接引
npcAdd('w-lingjie-mojie', 'niepan-shizu', {
  name: '涅槃始祖', title: '魔界三大始祖之首・涅槃聖祖宮之主', level: 1965, gender: 'male',
  flags: ['spar', 'main', 'sect-master'], masterFamily: 'lj-niepan',
  force: 'lj-niepan-force', cat: 'spells', arts: [...LINGJIE_NPC_ARTS['w-lingjie-mojie/niepan-shizu']],
  desc: '涅槃始祖盤坐九品黑蓮，三頭六臂的法相虛影在背後明滅不定。他周身魔氣濃烈如墨，卻又透著梵門清淨之意，是魔界最強始祖，也是梵聖真魔功的源頭。',
  abilities: ABILITY_SET('涅槃始祖', 1965),
  asks: {
    '梵聖真魔功|涅槃三變|三頭六臂': '你既修我梵聖真魔功，今日便為你補全三頭六臂・涅槃三變；法體雙修，方為靈界巔峰。',
    '拜師|入門|涅槃聖祖宮': '入我涅槃聖祖宮，先修梵聖涅槃經；大乘之後，我再傳你涅槃三變。',
    '元魘|寶花|魔界三始祖': '元魘掌玄天黑匕，寶花育玄天仙藤；我三人雖同列始祖，立場卻不盡相同。寶花可盟，元魘須防。',
    '馬良|血祭': '真仙馬良視我魔界為血食，本座梵聖涅槃三變與青元宮辟邪神雷正是其剋星；決戰時我會出手。',
  },
  drops: [{ item: 'w-lingjie-tianyuan/niepan-token', chance: 0.8 }, { item: 'w-lingjie-mojie/niepan-mojing', chance: 0.6 }],
});
npcAdd('w-lingjie-mojie', 'baohua-shizu', {
  name: '寶花始祖', title: '魔界三大始祖之一・玄天仙藤之主', level: 1930, gender: 'female',
  flags: ['spar', 'main', 'sect-master'], masterFamily: 'lj-baohua',
  force: 'lj-baohua-force', cat: 'spells', arts: [...LINGJIE_NPC_ARTS['w-lingjie-mojie/baohua-shizu']],
  desc: '寶花始祖赤足立於玄天仙藤花蕊之上，容顏明艷不可方物，周身花香時而清甜、時而劇毒。她執掌玄天仙藤，木系控場與靈植催熟之術獨步靈界，雖列魔界始祖，卻對馬良血祭深惡痛絕。',
  abilities: [
    { name: '玄天靈域・造物花界', kind: 'aoe', mult: 2.0, chance: 0.2, charge: true, warn: '{HIM}寶花始祖周身百花齊放，玄天靈域正在展開！{NOR}', msg: '$N輕袖一拂，「玄天靈域・造物花界」隔絕乾坤元氣，域靈化刃席捲四周！' },
    { name: '幻日大法・九日焚空', kind: 'damage', mult: 2.85, chance: 0.18, msg: '$N催動「幻日大法・九日焚空」，九輪烈日幻象壓落，焚盡$n護體靈光！' },
    { name: '落日真焰・赤炎灼魂', kind: 'damage', mult: 2.65, chance: 0.16, msg: '$N掌吐「落日真焰・赤炎灼魂」，赤金火海如殘陽墜空直焚$n的$l！' },
    { name: '憐花指・花雨穿心', kind: 'damage', mult: 2.45, chance: 0.18, msg: '$N纖指輕彈，一式「憐花指・花雨穿心」化作漫天花瓣劍氣直透$n的$l！' },
    { name: '移星換月・乾坤換影', kind: 'heal', amount: 0.14, chance: 0.14, below: 0.6, msg: '$N施展「移星換月・乾坤換影」，星月倒轉間氣機盡復，身形飄渺難測！' },
  ],
  asks: {
    '結盟|寶花|馬良': '馬良血祭欲吞靈界眾生，我寶花聖域豈能坐視？結盟之事，我應下了。',
    '拜師|入門|寶花聖域': '我寶花聖域只收親近草木靈植者；你若有心，我便傳玄天寶花仙藤訣。',
    '涅槃|梵聖|魔界三始祖': '涅槃那老魔的梵聖真魔功確有獨到之處；他若肯傳你涅槃三變，你便多一分保命本錢。',
    '元魘|玄天黑匕': '元魘的三首魔蛟與玄天黑匕雖猛，卻遜真仙馬良一籌；你若能勝他，便有資格參與終局。',
    '幻日大法|落日真焰|憐花指|移星換月|玄天靈域|絕學|神通': '幻日大法、落日真焰、憐花指、移星換月與玄天靈域，皆乃本座壓箱絕學；入寶花支線或與本座切磋奪秘笈皆可參悟。',
    '雙修|道侶|結侶|前緣': '你我共抗螟蟲之母、破局魔劫，早已生死相託；既已修成《顛鳳培元功》，便與本座結為道侶吧（dualcult 寶花始祖）。',
  },
  drops: [{ item: 'w-lingjie-tianyuan/baohua-token', chance: 0.8 }, { item: 'w-lingjie-mojie/baohua-xianye', chance: 0.7 }],
});
npcAdd('w-lingjie-mojie', 'yuanyan-shizu', {
  name: '元魘始祖', title: '魔界三大始祖之一・三首魔蛟之主', level: 1900, gender: 'male',
  flags: ['spar', 'boss', 'main', 'sect-master'], masterFamily: 'lj-yuanyan',
  force: 'lj-yuanyan-force', cat: 'spells', arts: [...LINGJIE_NPC_ARTS['w-lingjie-mojie/yuanyan-shizu']],
  desc: '元魘始祖一襲玄黑魔袍，身後盤踞三首魔蛟虛影，三顆蛟首各吐黑水、魔火與毒霧；他右手倒提玄天黑匕，匕尖垂著一縷吞噬光線的魔氣。',
  abilities: (() => {
    const base = ABILITY_SET('元魘始祖', 1900);
    return [
      { name: '三首魔蛟・玄水魔火', kind: 'aoe', mult: 1.95, chance: 0.18, charge: true, warn: '{HIR}三首魔蛟同時張口，玄水、魔火與毒霧正在凝聚！{NOR}', msg: '$N身後三首魔蛟齊嘯，「三首魔蛟・玄水魔火」鋪天蓋地捲向四周！' },
      { name: '玄天黑匕・噬光', kind: 'damage', mult: 2.9, chance: 0.16, msg: '$N玄天黑匕一閃，光線盡被吞噬，「玄天黑匕・噬光」直刺$n的$l！' },
      ...base.slice(2),
    ];
  })(),
  asks: { '拜師|入門|元魘魔宮': '入我元魘魔宮，修的是暗靈根魔器流與三首魔蛟戰法；怕死就不要進來。', '玄天黑匕|三首魔蛟': '玄天黑匕以三首魔蛟獠牙所煉，吞光噬靈；能逼我拔匕者，靈界不過寥寥數人。', '馬良|血祭': '馬良要吸乾靈界，我元魘豈能任他魚肉？不過想讓我出手，得先看你夠不夠資格。', '元磁神光|魔器': '元磁神光專克魔器；你若擅馭法寶，或許能接我幾匕。' },
  drops: [{ item: 'w-lingjie-tianyuan/yuanyan-token', chance: 0.8 }, { item: 'w-lingjie-mojie/xuanti-heibi', chance: 1 }],
});
npcAdd('w-lingjie-mojie', 'moyu-guard', {
  name: '魔域暗衛', title: '元魘始祖魔域暗衛', level: 1750, gender: 'male', flags: ['elite', 'spar'],
  desc: '身披暗影魔甲的魔域暗衛，面目隱在兜帽陰影中，手中魔刃無聲無息，是元魘魔宮最忠誠的守衛。',
  cat: 'blade', arts: [...LINGJIE_NPC_ARTS['w-lingjie-mojie/moyu-guard']], abilities: ABILITY_SET('魔域暗衛', 1750),
  drops: [{ item: 'w-lingjie-wilds/zhenling-jingxue', chance: 0.2 }],
  asks: { '魔域|暗衛': '元魘始祖在魔域深處閉關；若無要事，別驚動始祖。' },
});
npcAdd('w-lingjie-mojie', 'mo-jianli', {
  name: '莫簡離', title: '人族第一大乘領袖', level: 1820, gender: 'male',
  flags: ['spar', 'main', 'leader'],
  desc: '莫簡離一身素白儒衫，腰間不佩刀劍，只懸一枚青玉道印；他面容清瘦，目光卻深邃如星海，周身靈壓與天地渾然一體，正是人族靈界第一大乘領袖。',
  cat: 'spells', force: 'lj-qingyuan-force', arts: [...LINGJIE_NPC_ARTS['w-lingjie-mojie/mo-jianli']],
  abilities: ABILITY_SET('莫簡離', 1820),
  asks: {
    '魔劫|前線|魔界聖域': '魔劫已至，元魘始祖現身魔界聖域。你既為人族修士，當往魔劫前線歷練，再入聖域探三始祖虛實。',
    '覆命|大乘|人族': '你於魔劫中力戰元魘、補全梵聖、渡大乘劫，做得很好；人族靈界又多一位擎天之柱。',
    '拜師|青元宮': '我非開宗收徒之人；青元宮道統由韓立道友主持，你若想修青元一脈，可往宮中拜見。',
    '馬良|血祭': '真仙馬良的血祭大陣已啟動，靈界眾生危在旦夕；決戰前須集齊辟邪神雷、魔光、火須子、蟹道人與真靈法相。',
  },
  drops: [{ item: 'w-lingjie-wilds/zhenling-jingxue', chance: 0.5 }, { item: 'common/lingxi-crystal', chance: 0.4 }],
});
npcAdd('w-lingjie-mojie', 'han-li-dacheng', {
  name: '韓立', title: '青元宮大乘道主', level: 1995, gender: 'male',
  flags: ['spar', 'main', 'leader', 'sect-master'], masterFamily: 'lj-qingyuan',
  force: 'lj-qingyuan-force', cat: 'sword', arts: [...LINGJIE_NPC_ARTS['w-lingjie-mojie/han-li-dacheng']],
  desc: '大乘韓立青衫磊落，容貌與昔年人界並無太大改變，只是眉眼間多了歲月沉澱的從容。他負手立於青元殿前，周身七十二道青碧劍光隱隱流轉，一身大乘修為深不可測。',
  abilities: (() => {
    const base = ABILITY_SET('韓立', 1995);
    return [
      { name: '青竹蜂雲劍・七十二口', kind: 'aoe', mult: 2.3, chance: 0.18, charge: true, warn: '{HIR}七十二道青碧劍光沖天而起，韓立正在催動青竹蜂雲劍陣！{NOR}', msg: '$N袖袍一揮，七十二口青竹蜂雲劍化作漫天劍雨，「青竹蜂雲劍・七十二口」罩向四周！' },
      { name: '辟邪神雷・誅魔', kind: 'damage', mult: 3.0, chance: 0.16, msg: '$N並指一點，一道金銀辟邪神雷破空而出，直取$n的$l！' },
      ...base.slice(2),
    ];
  })(),
  asks: {
    '拜師|入門|青元宮': '你既有心入我青元宮，我便收你為記名弟子；青元劍訣、辟邪神雷與大庚劍陣，你可逐一修習。',
    '血祭|馬良|決戰': '真仙馬良已在風元大陸布下血祭祭壇，欲吞盡靈界生靈。你隨我與莫簡離道友同行，集齊蟹道人、火須子、魔光與諸真靈王，共討此魔。',
    '大乘天劫|大乘': '渡過大乘天劫，方可名入大乘；到那時，本命二格、四寶齊出、梵聖涅槃三變，缺一不可。',
    '辟邪神雷|馬良': '辟邪神雷是破血祭護盾的關鍵；若有雷鵬法相與雷靈根，威力更上一層。',
  },
  drops: [{ item: 'w-lingjie-tianyuan/qingyuan-token', chance: 0.8 }, { item: 'common/lingxi-crystal', chance: 0.5 }],
});
npcAdd('w-lingjie-mojie', 'xiedaoren', {
  name: '蟹道人', title: '偽仙傀儡・雷道王牌', level: 1940, gender: 'male',
  flags: ['spar', 'main', 'ally'],
  desc: '蟹道人外表像一位背著玄殼的乾瘦老者，肌膚卻泛著傀儡特有的暗金冷光，雙瞳深處雷紋明滅。他是橫跨人界與靈界的偽仙傀儡王牌，一身雷道輸出足以正面硬撼大乘。',
  cat: 'spells', arts: [...LINGJIE_NPC_ARTS['w-lingjie-mojie/xiedaoren']], abilities: ABILITY_SET('蟹道人', 1940),
  asks: {
    '破陣|馬良|血祭': '馬良血祭大陣以血氣為盾、以真仙靈壓鎮陣眼；我負責正面破陣，你以辟邪神雷與四寶連攜攻其陣眼。',
    '同行|決戰|蟹道人': '決戰之時，你可於三槽化身傀儡中召我出戰；偽仙傀儡雷道輸出，足以分擔馬良大半壓力。',
    '傀儡|三槽|銀罡': '傀儡之道貴精不貴多；三槽各自獨立，不可重複同一單位，五子同心魔亦只佔一槽。',
    '雷|辟邪神雷': '雷道至剛，辟邪神雷更是魔道與血祭之物的天然剋星。',
  },
  drops: [{ item: 'common/lingxi-crystal', chance: 0.5 }, { item: 'w-lingjie-mojie/xiedaoren-core', chance: 0.8 }],
});
npcAdd('w-lingjie-mojie', 'moguang', {
  name: '魔光', title: '天外魔君・神識海終極寄宿', level: 1850, gender: 'male',
  flags: ['main', 'ally', 'spirit-ally'],
  desc: '魔光是一團介於虛實之間的暗金魔影，面容古老而威嚴，周身流轉著天外魔氣。他本為天外魔君，大乘期（L1688+）與馬良同期現身歸隊，願寄宿神識海助你對抗血祭。',
  cat: 'spells', arts: [...LINGJIE_NPC_ARTS['w-lingjie-mojie/moguang']], abilities: ABILITY_SET('魔光', 1850),
  asks: {
    '神識海|寄宿|魔光': '我魔光可寄宿你神識海，免疫幻術，並對魔族與馬良血祭法陣破防二成五。輸入 spirit bind <1|2> 魔光，或 pet sea 魔光。',
    '馬良|血祭|幻術': '馬良以真仙血氣布幻術惑心，又以血祭法陣藏陣眼；我既能護你神識，也能替你找出法陣破綻。',
    '歸隊|同行|天外魔君': '我與火須子同期歸隊；大乘之戰，火須子以神火支援，我寄宿神識海，各司其職。',
    '幻術|免疫': '天外魔君歷經萬幻，小小血祭幻術豈能動我分毫？',
  },
  drops: [{ item: 'w-lingjie-wilds/zhenling-jingxue', chance: 0.3 }],
});
npcAdd('w-lingjie-mojie', 'huoxuzi', {
  name: '火須子', title: '大乘火道大師・火須子', level: 1860, gender: 'male',
  flags: ['spar', 'main', 'ally'],
  desc: '火須子身材高瘦，鬍鬚赤紅如火苗，雙掌常年纏著一層純白神火，連衣角都未曾燒焦半分。他是大乘期火道與煉器大師，與馬良同期歸隊，以神火為法寶與聯軍提供強大火力支援。',
  cat: 'spells', arts: [...LINGJIE_NPC_ARTS['w-lingjie-mojie/huoxuzi']], abilities: ABILITY_SET('火須子', 1860),
  asks: {
    '同行|歸隊|火道': '大乘期我與魔光同期歸隊；你可於出戰靈獸位召我火須子，以火道煉器神火支援決戰。',
    '馬良|血祭|破陣': '我的神火能燒穿血祭法陣外層血霧；破陣時以辟邪神雷斬陣眼，我與蟹道人為你開路。',
    '火須子|靈獸|出戰': '要我出戰，輸入 pet active 火須子；我一把神火，燒得血祭魔潮近不了身。',
    '煉器|法寶': '你那七十二口青竹蜂雲劍若能再溫養，配合六格法寶輪盤，威力絕不遜真仙靈寶。',
  },
  drops: [{ item: 'w-lingjie-wilds/leipeng-zhenyu', chance: 0.3 }],
});
npcAdd('w-lingjie-mojie', 'linghuang', {
  name: '靈皇', title: '靈族正統之皇・靈皇聖殿之主', level: 2010, gender: 'male',
  flags: ['spar', 'main', 'leader', 'sect-master'], masterFamily: 'lj-linghuang',
  force: 'lj-linghuang-force', cat: 'spells', arts: [...LINGJIE_NPC_ARTS['w-lingjie-mojie/linghuang']],
  desc: '靈皇端坐五行寶座，頭戴五色靈冠，面容看不出歲月痕跡，一雙金瞳卻似蘊著星辰生滅。他周身真元浩瀚得近乎實質，五行元磁法力流轉不息，舉手投足皆是靈族至尊氣度。',
  abilities: ABILITY_SET('靈皇', 2010),
  asks: { '拜師|入門|靈皇聖殿': '靈族、人族本無高低，唯道心可貴；入我靈皇聖殿，我傳你五行元磁正宗，法術連攜自成一軍。', '馬良|血祭|決戰': '馬良血祭若成，靈界再無淨土；靈族願與人族、蠻荒並肩，血戰到底。', '靈族|五行|元磁': '五行相生相剋，元磁克盡萬寶；若你能掌五色神光，便知靈族法術之妙。', '靈界|盟約': '昔日靈族與人族有隙，如今大敵當前，舊怨且放一旁；唯有團結，方能渡過魔劫。' },
  drops: [{ item: 'w-lingjie-tianyuan/linghuang-token', chance: 0.8 }],
});
npcAdd('w-lingjie-mojie', 'lingzu-guard', {
  name: '靈族聖衛', title: '靈皇聖殿五行聖衛', level: 1980, gender: 'female', flags: ['elite', 'spar'],
  desc: '靈族聖衛身披五色靈甲，手持元磁長槍，面容冷肅，周身五行靈光結成一面流轉盾陣，守衛靈皇聖殿。',
  cat: 'staff', arts: [...LINGJIE_NPC_ARTS['w-lingjie-mojie/lingzu-guard']], abilities: ABILITY_SET('靈族聖衛', 1980),
  asks: { '聖殿|守衛': '靈皇在殿中議事；沒有重大軍情，任何人不得打擾。' },
  drops: [{ item: 'common/lingxi-crystal', chance: 0.35 }],
});
npcAdd('w-lingjie-mojie', 'maliang', {
  name: '馬良', title: '血祭魔王・真仙下界', level: 2026, gender: 'male',
  flags: ['boss', 'spar', 'main', 'final-boss'], aliases: ['血祭魔王', '血祭魔王・馬良', '血祭魔王馬良', '马良'],
  cat: 'spells', force: 'lj-niepan-force', arts: [...LINGJIE_NPC_ARTS['w-lingjie-mojie/maliang']],
  weapon: 'w-lingjie-mojie/maliang-xueji-dao',
  desc: '血祭魔王馬良負手立於血祭祭壇中央，一襲血袍無風自動，面容俊美卻帶著真仙俯瞰螻蟻的漠然。他周身血氣與仙界靈壓交織，整座風元大陸的靈氣都被血祭大陣抽入其體；這是最終的敵人，也是靈界存亡的關卡。',
  abilities: [
    { name: '血祭大陣・吞靈', kind: 'aoe', mult: 2.35, chance: 0.22, charge: true, warn: '{HIR}血祭大陣血紋暴亮，馬良正在張開大陣吞噬四周靈氣！{NOR}', msg: '$N腳下血祭大陣轟然運轉，「血祭大陣・吞靈」將四周靈氣連同$n的血氣一併扯向壇心！' },
    { name: '真仙血刃・斬靈', kind: 'damage', mult: 3.2, chance: 0.2, msg: '$N手中血祭魔刀一揮，一道百丈血刃破空劈向$n的$l！' },
    { name: '血海重生', kind: 'heal', amount: 0.18, chance: 0.16, below: 0.6, msg: '$N張口一吸，血祭大陣中無盡血氣匯入其體，傷勢迅速癒合！' },
    { name: '血遁幻殺', kind: 'busy', rounds: 2, chance: 0.12, msg: '$N身形化作一篷血霧，$n被血祭幻術困在原地動彈不得！' },
  ],
  drops: [
    { item: 'w-lingjie-mojie/maliang-zhenxue', chance: 1 },
    { item: 'w-lingjie-mojie/maliang-xueji-dao', chance: 0.8 },
    { item: 'w-lingjie-wilds/zhenling-jingxue', chance: 0.6 },
    { item: 'w-lingjie-mojie/xuantian-canpian', chance: 1 },
    { item: 'w-lingjie-mojie/xiedaoren-core', chance: 0.6 },
    { item: 'w-lingjie-tianyuan/xuantian-zhanling-jian', chance: 0.5 },
  ],
  asks: {
    '血祭|馬良|由來': '本座自仙界而下，借血祭重開仙門；靈界眾生能成為本座登仙基石，是他們的榮幸。',
    '破陣|弱點|辟邪神雷': '辟邪神雷確能破我血祭護盾，魔光能護住你等神識；但那又如何？真仙與螻蟻之別，豈是區區幾件靈寶能補？',
    '決戰|風元大陸': '既然來了，就與本座這血祭大陣融為一體吧；能死在本座刀下，也算不枉此生了。',
  },
});
npcAdd('w-lingjie-mojie', 'frontline-veteran', {
  name: '前線老兵', title: '魔劫前線百戰老兵', level: 1720, gender: 'male', flags: ['spar', 'guide'],
  desc: '老兵身穿滿是缺口的聯軍戰甲，臉上橫著一道魔氣侵蝕的舊疤，手中長刀刀刃卷了又磨、磨了又卷，目光卻依然狠厲。',
  cat: 'blade', abilities: ABILITY_SET('前線老兵', 1720),
  asks: { '魔劫|前線|戰況': '魔潮一日三波，火須子大人一來便燒退十里；再往裡便是魔界聖域，涅槃、寶花、元魘三始祖都住裡面。', '火須子|援軍': '火須子大人是大乘火道，一把神火燒得魔兵哭爹喊娘；聽說他還能出戰靈獸位支援。', '馬良|血祭': '那血祭魔王就在最深處的祭壇，聽說連大乘修士都忌憚三分；要打他，得多找幫手。' },
  drops: [{ item: 'common/salve', chance: 0.5 }],
});
npcAdd('w-lingjie-mojie', 'feisheng-jieyin', {
  name: '仙界接引使者', title: '仙界接引台使者（資料片預留）', level: 2026, gender: 'male', flags: ['nokill', 'guide', 'immortal-guide'],
  desc: '接引使者身影介於虛實之間，周身仙光內斂；他立於白玉台階盡頭，微笑看著每一位抵達靈界巔峰的大乘修士，卻暫不開啟身後的仙界之門。',
  cat: 'spells', abilities: ABILITY_SET('仙界接引使者', 2026),
  asks: {
    '仙界|飛昇|道祖': '你已立於靈界大乘巔峰（L2026）！真仙至道祖仙界通道（L2027–L4599）將於後續資料片開啟，目前所有真靈血脈、法寶與破境底蘊均已完整封存備用。',
    '接引|通道|資料片': '仙界五階真仙、金仙、太乙、大羅、道祖，連同天庭、輪迴殿等九大勢力，皆已在資料庫預留；待仙界資料片開啟，仙門自會為你而開。',
    '封存|底蘊': '你的驚蟄十二變、六格法寶輪盤、三槽傀儡與梵聖涅槃三變都不會消失；待仙界資料片開啟，仙靈力與仙元石將無縫接續。',
  },
  drops: [{ item: 'w-lingjie-mojie/maliang-zhenxue', chance: 0.05 }],
});

// 從 LINGJIE_SECT_MASTERS 取得每派 masterFamily 對應到已在 npcSpecs 的 NPC：
// 上面的核心師父已手動設 masterFamily；若日後改資料，仍可交叉核對。

// 主線套用（4 大單向主線，requires 串聯）。
const zones = LINGJIE_ZONES;
for (const zone of zones) {
  for (const [fullId, proto] of Object.entries(npcSpecs)) {
    if (fullId.startsWith(`${zone.id}/`)) zone.npcs[fullId.slice(zone.id.length + 1)] = proto;
  }
}
// v2.1：補上 136 房到 168 房、22 派師尊、全年齡怪物與 99 位模擬玩家必要物品；重建全區路網。
const v21 = augmentLingjieWorldV21(zones);
// v110：14 位原著核心人物（青元子、銀月、紫靈、冰魄仙子等）掛進既有 168 房的既有房間。
const legends = augmentLingjieLegends(new Map(zones.map((z) => [z.id, z])));
// v130 後置：v110 原著師尊（冰魄仙子／車老妖／雷羅等）掛入後，重算多師尊派最高階升 rank2。
applyLingjieV130Post(new Map(zones.map((z) => [z.id, z])));
const V125_EXTRA_SPAWNS = Object.freeze({
  'w-lingjie-tianyuan/baizao-forge': ['w-lingjie-tianyuan/trial-copper-puppet', 'w-lingjie-tianyuan/trial-silver-puppet', 'w-lingjie-tianyuan/trial-gold-puppet'],
  'w-lingjie-tianling/ice-phoenix-peak': ['w-lingjie-tianyuan/bingpo-xianzi'],
});
// v125：10 位靈界大能／守衛改持對應靈界靈寶兵器（原皆持凡間 common/wand）。
const V125_WEAPON_FIX = Object.freeze({
  'w-lingjie-fengyuan-clans/yuelong-laozu': 'w-lingjie-treasure/wanling-fulong-bian',
  'w-lingjie-mojie/liuji-shizu': 'w-lingjie-treasure/xuantian-ruyi-ren',
  'w-lingjie-xuetian/liuji-fenshen': 'w-lingjie-treasure/xueyu-xiuluo-dao',
  'w-lingjie-xuetian/heifeng-yaowang': 'w-lingjie-treasure/zhuque-huan',
  'w-lingjie-wilds/zhenling-blood-guard': 'w-lingjie-treasure/qinglong-zhantao',
  'w-lingjie-leiming/guanghan-canling': 'w-lingjie-treasure/bingpo-hanjing-suo',
  'w-lingjie-tianyuan/minghe-qinglong': 'w-lingjie-treasure/potian-chui',
  'w-lingjie-leiming/yu-dianzhu': 'w-lingjie-treasure/jinlei-zhuzhang',
  'w-lingjie-leiming/gujia-canhun': 'w-lingjie-treasure/jingang-quan-huan',
  'w-lingjie-mortal/tower-guardian': 'w-lingjie-treasure/zhenlei-gu',
});
for (const zone of zones) {
  for (const [roomFull, npcs] of Object.entries(V125_EXTRA_SPAWNS)) {
    const [zid, rid] = roomFull.split('/');
    if (zid !== zone.id) continue;
    const room = zone.rooms?.[rid];
    if (!room) continue;
    for (const npcId of npcs) {
      const has = (room.spawns || []).some((s) => String(s.npc || s.id) === npcId);
      if (!has) room.spawns.push({ npc: npcId, max: 1 });
    }
  }
  for (const [fullId, weaponId] of Object.entries(V125_WEAPON_FIX)) {
    if (!fullId.startsWith(`${zone.id}/`)) continue;
    const npc = zone.npcs?.[fullId.slice(zone.id.length + 1)];
    if (npc) npc.weapon = weaponId;
  }
}
for (const zone of zones) applyLingjieStories(zone);

export const LINGJIE_NPC_PROTOS = Object.freeze({ ...npcSpecs, ...v21.npcs, ...legends.npcs });
export const LINGJIE_ITEM_IDS = Object.freeze({
  tianyuan: Object.keys(TIANYUAN_ITEMS).map((k) => `${T}${k}`),
  wilds: Object.keys(WILDS_ITEMS).map((k) => `${W}${k}`),
  mojie: Object.keys(MOJIE_ITEMS).map((k) => `${M}${k}`),
  ...Object.fromEntries(zones.map((z) => [z.id, Object.keys(z.items).map((k) => `${z.id}/${k}`)])),
});
export { LINGJIE_STORIES, LINGJIE_STORY_IDS, LINGJIE_STORY_META };

export default LINGJIE_ZONES;
