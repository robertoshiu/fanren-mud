// 《凡人修仙傳・靈界篇》guide／help 主題全文。guide <主題> 與 help <主題> 共用。
import { LINGJIE_BLOCKS, LINGJIE_SECTS, LINGJIE_SIM_PLAYER_COUNT, IMMORTAL_SECT_SPECS, RESERVED_IMMORTAL_PLAYER_COUNT, TOTAL_FACTIONS } from './lingjie-sects.js';
import { JINGZHE_FORMS, WASH_SPIRIT_POOL, FANSHENG_NIRVANA, LINGJIE_ACTIVE_PETS, LINGJIE_UNITS, LINGJIE_SEA_PETS, LINGJIE_EXTRA_WHEEL } from './lingjie-forms.js';
import { LINGJIE_STORIES } from './lingjie-stories.js';
import { LINGJIE_ORIGINS } from '../daemons/lingjie.js';

const sectLines = LINGJIE_SECTS.map((s, i) => {
  const block = LINGJIE_BLOCKS.find((b) => b.id === s.block);
  const names = s.sims.map(([n]) => n).join('、');
  return `  ${i + 1}. ${s.name}（${s.memberCount} 名模擬玩家：${names}）\n     板塊：${block?.name || s.block}（${block?.levels || ''}）｜入門：L${s.minLevel}｜推薦靈根：${s.roots.join('、')}｜流派：${s.style}\n     師尊：${s.masterName || s.master}｜駐地：${s.home.replace(/^w-lingjie-[^/]+\//, '')}｜${s.feature}`;
}).join('\n');

const immortalLines = IMMORTAL_SECT_SPECS.map((s, i) => `  ${i + 1}. ${s.name}（${s.law}，預留 ${s.players} 名模擬玩家）：${s.style}`).join('\n');

const formLines = JINGZHE_FORMS.map((f) => `  ${f.no}. ${f.name}（${f.tier}，L${f.minLevel}+）｜來源：${f.source}｜真血：${f.bloodName}\n     ${f.passive}\n     神通：${f.active}`).join('\n');

const storyLines = LINGJIE_STORIES.map((s, i) => `  主線${'一二三四五六七八'[i]}《${s.title}》（${s.levels}）：${s.steps.length} 步；接取者 ${s.giver.split('/').pop()}；topic：${s.topic}${s.requires.length ? `；前置：${s.requires.join('、')}` : ''}`).join('\n');

const ORIGIN_PLACE = { 'w-lingjie-tianyuan/feisheng-platform': '靈界飛昇台', 'w-lingjie-mortal/border-town': '人族邊陲小鎮' };
const originLines = Object.values(LINGJIE_ORIGINS).map((o) => {
  const place = ORIGIN_PLACE[o.start] || o.start.split('/').slice(1).join('/');
  return `  ${o.menuNo}) ${o.name}｜${o.level}｜${place}\n     ${o.summary}`;
}).join('\n');
const originDetailLines = Object.values(LINGJIE_ORIGINS).map((o) => `${o.menuNo}) ${o.name}｜${o.level}\n   起點：${ORIGIN_PLACE[o.start] || o.start}\n   資源與體驗：${o.assets}`).join('\n');

export const LINGJIE_HELP_TOPICS = {
  lingjie: `{HIY}◎ 《凡人修仙傳・靈界篇》fanren-mud 續作總覽 ◎{NOR}
本作以零第三方相依引擎（Web 終端、Telnet、地圖、指令解析、存檔框架）專注純血修仙；靈界 L987–L2026 現行、仙界 L2027–L4599 前向預留。

【三種開局出身】
${originLines}
  入口：純靈界獨立單機版創角選單輸入 1／2／3（1 匯入、2 預設飛昇、3 本土凡人）；共用伺服器版輸入 4／5／6。或隨時用 lingjie start new [root]（預設飛昇）、lingjie start local [root]（本土凡人）、ascend import <本傳玉簡JSON>（本傳匯入）。
  本傳 import 沿用 HMAC-SHA256 驗證；成功自動列點顯示繼承資產並通知「下界武道真意（初入靈界神識／體魄 +5%）」；武俠招式、裝備、銀兩僅作 filtered 計數，不進靈界。

【境界階梯與鎖頂】
  L1–L458 凡人～築基（本土凡人開局，靈氣 3x–5x 加速）→ L459–L665 結丹 → L666–L986 元嬰 → L987–L1110 化神（三大出身匯流、飛昇台）→ L1111–L1368 煉虛 → L1369–L1687 合體 → L1688–L2026 大乘（飛昇仙界門檻）。
  大境界鎖頂依序 L1110／L1368／L1687／L2026；越級公式 ΔL = min(floor((Lm−Lp)/2×k),60)，傷害佔比 k≥30%。
  仙界預留：L2027–L2344 真仙／L2345–L2788 金仙／L2789–L3455 太乙／L3456–L4320 大羅／L4321–L4599 道祖（active=false，全宇宙終極上限 L4599）。

【靈界 168 房・八大板塊（aura: spirit_rich）】
${LINGJIE_BLOCKS.map((b) => `  ${b.index === 0 ? '板塊零' : `板塊${'一二三四五六七八'[b.index - 1]}`}・${b.name}（${b.levels}）：${b.desc}`).join('\n')}

【22 大拜師勢力＋99 位全等級模擬玩家】
${sectLines}
  合計：22 派、${LINGJIE_SIM_PLAYER_COUNT} 位靈界模擬玩家（L15–L2010）；與舊世界 222 位合計 321 位（載入後 sim.all() 驗證）；全庫重名為 0。
  L1 凡人可拜七大門派：天淵外門、太一門、小極宮、大衍神宗、天魔宗、萬妖谷、化靈閣；其餘 15 門依表訂境界開放，同一靈界世界最多同時保有 4 門師承。

【六大原作主線（L1–L2026，單向 requires 串聯）】
${storyLines}

【靈界完全體核心系統】
  《驚蟄十二變》十二真靈（真龍／真鳳／游天鯤鵬／山嶽巨猿／五色孔雀／雷鵬／九天青鸞／玄武／騰蛇／麒麟／蜃龍／羅睺，可替換朱厭或霸下）：blood list 看血譜、transform <真靈> 展開。完整變身需 aura: spirit_rich。
  三槽化身傀儡：天煞魔屍、五子同心魔（單一實體只佔 1 槽）、銀罡傀儡、魔化修羅傀儡、蟹道人（L1940）。嚴禁同單位佔兩槽。
  出戰靈獸 1 位：噬金蟲王完全體、啼魂獸完全體、火須子（L1688+）、豹麟獸高階體，另保留舊三獸；神識海 2 位純被動：大衍神君神念碎片、銀月（靈界完全體，全法寶 +22%＋弱點破防）、魔光（L1688+，免疫幻術＋魔族／馬良血祭破防 +25%）、玄天斬靈劍靈（終局，玄天冷卻 −1 回合）。
  神識御寶：本命槽 2 格（青竹蜂雲劍 72 口＋辟邪神雷／本命玄天靈寶）＋6 格主動輪盤（虛天鼎、玄天斬靈劍、元磁神山、山河珠、平天尺、風雷翅、乾藍冰焰等）；大乘可四寶齊出連攜；fabao auto 設定順序。
  《梵聖真魔功》三頭六臂・涅槃三變：大乘期於魔界聖域涅槃始祖殿向涅槃始祖補全，法體雙修；與驚蟄十二變、六格輪盤共鳴。
  雷鳴大陸洗靈池：消耗真靈精血提純主靈根（+8%，上限 200%）或覺醒 1 種副異靈根（風／雷／冰／暗，終身一次）；偽靈根大乘後期反超。

【仙界篇 9 大勢力預留（合計 31 勢力；36 名仙界玩家未安裝）】
${immortalLines}
  仙界軟換代預留：仙靈力／仙元石、經驗吸收率 ×10、靈根 laws: []（時間／空間／輪迴法則）、法寶 tier:'immortal'（仙器）、3 槽預留仙傀與三尸化身掛點。資料驅動 REALMS／PLANES，開啟仙界只切設定不改 combat.js。

【導引】guide sects 二十二勢力｜guide jingzhe 驚蟄十二變｜guide wash 洗靈池｜guide maliang 馬良戰前清單｜blood／transform／wash／lingjie status｜body／temper／stance 法體雙修。`,

  sects: `{HIY}◎ 《凡人修仙傳・靈界篇》v2.1 22 大拜師勢力・99 位全等級模擬玩家 ◎{NOR}
22 門分據八大板塊：L1 凡人可選七大門派（天淵外門／太一門／小極宮／大衍神宗／天魔宗／萬妖谷／化靈閣）；結丹起青冥衛、百造、巨猿、血骨門，元嬰起天靈、天鵬、五光、天雷，化神起聖島、靈皇、晶族，煉虛起真靈王盟、神識秘宗，合體起青元宮與涅槃聖祖宮（含寶花／元魘支線）。99 位模擬玩家覆蓋 L15–L2010，與全庫角色零重名。
${sectLines}

【如何拜師】
  前往各派 home 房間（guide sects 有師尊與駐地），尋師尊 bai 〈師尊名〉；純靈界版依師門入門門檻（L1 七門、L459 四門、L666 四門、L987 三門、L1111 一門、L1369 一門、L1500 一門）收徒。各派鎮派內功（force）與推薦特殊功夫可 learn，師門貢獻可 contribute。靈界房間為新區域（w-lingjie-*），共享伺服器版仍保留舊人界 19 派／萬界 78 派。
  靈界拜師名額：同一靈界篇世界最多可同時拜入 4 門不同師門（一門限一位師父、最多四門並修）；已滿 4 門再拜第 5 門會被拒絕（betray 門派名 yes 可只退一門）。不同師門可同時各接 1 件師門任務，quest cancel 〈門派名〉 可只放棄指定一門。
  靈界境界定位：青冥衛入門化神即可；青元宮、天雷宗、百造閣、靈皇殿可進階至大乘；八荒王盟與天鵬、巨猿聖族重真靈血脈；魔界三宮與天外神識秘宗則於大乘魔劫篇章大放異彩。

【仙界預留 9 勢力（合計 12＋9＝${TOTAL_FACTIONS} 勢力，每位未來 ${RESERVED_IMMORTAL_PLAYER_COUNT} 名模擬玩家）】
${immortalLines}
  現行版本仙界資料片未開啟，這 9 派只作資料預留，不可拜師、不生成仙界模擬玩家。`,

  jingzhe: `{HIY}◎ 《驚蟄十二變》完整十二真靈法相（靈界 spirit_rich 專屬）◎{NOR}
首次進入 aura: 'spirit_rich' 並達化神／煉虛（L987+）會自動提示：「靈界元氣充沛！」輸入 {HIY}blood list{NOR} 檢視已收集真靈精血，戰鬥中輸入 {HIY}transform <真靈名>{NOR} 展開完整神獸法相。
完整變身僅 aura: 'spirit_rich' 可用；人界凡人（mortal_thin）靈氣不足，真靈古羽／精血殘片安全保留至飛昇。十二變隨境界與真血收集逐步開啟：
${formLines}
  （第 12 變羅睺可替換朱厭／霸下：transform 朱厭、transform 霸下 使用替換真血；不新增第十三變。）

【收集與指令】
  blood list 看血譜與收集狀態；blood inspect <真靈> 看被動／神通；blood absorb <真靈> 於各來源房間吸納未收集真血（需達 L 門檻）；transform <真靈名／編號> 展開；transform off 收法相；transform 查目前法相。
  主線二會逐步贈予全部十二真血；也可在來源地或首領掉落收集。真血品項：zhenlong-jingxue 真龍、zhenfeng-jingxue 真鳳、kumpeng-jingxue 鯤鵬、shanyue-jingxue 山嶽巨猿、wuse-kongque-xue 五色孔雀、leipeng-zhenxue 雷鵬、qingluan-jingxue 青鸞、xuanwu-jingxue 玄武、tengshe-jingxue 騰蛇、qilin-jingxue 麒麟、shenlong-jingxue 蜃龍、luohou-jingxue 羅睺。
  實戰效果包括：真龍吐息破防、真鳳致命傷一次鳳火浴火回血、鯤鵬空間遁速與風雷增傷、巨猿法體雙修高防高爆發、五色神光刷落五行法寶、雷鵬與辟邪神雷連動 +25%、青鸞驅散全體負面、玄武反彈、騰蛇蝕骨魔毒克回復、麒麟祥瑞／墨焰雙態、蜃氣幻境降 Boss 命中必殺、羅睺吞噬魔氣化盾專克馬良。`,

  wash: `{HIY}◎ 雷鳴大陸・洗靈池 ◎{NOR}
首次抵達雷鳴大陸（leiming-continent）會自動提示洗靈池。位置：天淵城板塊・雷鳴大陸・洗靈池（${WASH_SPIRIT_POOL.room}）；先 travel 洗靈池，再輸入 wash。
  ${WASH_SPIRIT_POOL.desc}
【指令】
  wash：查看主靈根、副異靈根、有效吸納倍率、真血存量。
  wash purify（或 wash 提純）：消耗 1 份真靈精血，主靈根純度 +${WASH_SPIRIT_POOL.purityGain}%，上限 200%。
  wash awaken wind｜thunder｜ice｜dark（或 wash 覺醒 風）：消耗 1 份真靈精血，額外覺醒 1 種副異靈根（風／雷／冰／暗）；終身一次，不可與主靈根同系。
  每洗一次消耗 1 份真靈精血：通用真靈精血（zhenling-jingxue）、精血殘片或任一真靈真血；已收集的法相血譜不會因消耗實物而遺失。
【偽靈根大後期反超】
  偽靈根基礎 0.65x 但與五行靈物零排斥；於大乘後期（L${WASH_SPIRIT_POOL.lateBloomMinLevel}+）觸發底蘊反超（等效 +0.85x），副異靈根同時全額發揮，有效倍率取主副較高者並享後期加成——偽靈根修士可憑洗靈池逆襲天驕。
【前向預留】主靈根與副靈根皆預留 laws: []（時間／空間／輪迴法則），待仙界資料片開啟。`,

  maliang: `{HIY}◎ 風元血祭・終局戰前整備清單（血祭魔王馬良 L2026）◎{NOR}
真仙下界血祭魔王馬良（L2026）在風元大陸血祭祭壇啟動吞噬靈界的血祭大陣。抵達血祭祭壇前系統會自動顯示下列整備清單，guide maliang 可隨時重看：
  ① 辟邪神雷：學成並激發《辟邪神雷》（perform／enable），破血祭護盾；雷鵬法相再增傷 25%，雷靈根／雷道真羽更佳。
  ② 三槽化身傀儡：deploy 蟹道人（L1940，偽仙傀儡雷道王牌）／天煞魔屍（替劫／攻伐雙態）／五子同心魔（單一實體只佔 1 槽）；嚴禁同一單位佔兩槽。
  ③ 出戰靈獸：pet active 火須子（L1688+，大乘火道煉器大師，火道支援）；噬金蟲王完全體、啼魂獸完全體、豹麟獸高階體亦可輪替。
  ④ 神識海寄宿：spirit bind 1 魔光（L1688+，天外魔君；免疫幻術，對魔族與馬良血祭法陣破防 +25%）；第二位可寄宿銀月（靈界完全體，全法寶 +22%＋弱點破防）或大衍神君神念碎片。
  ⑤ 神識御寶：六格法寶輪盤就緒、auto 開啟；大乘可同時懸浮御使 4 件法寶連攜（四寶齊出）；本命槽二格（72 口青竹蜂雲劍＋辟邪神雷／本命玄天斬靈劍）；終局玄天斬靈劍靈可縮短玄天冷卻 1 回合。
  ⑥ 法體雙修：《驚蟄十二變》至少展開一種完整真靈法相（推薦羅睺吞魔、雷鵬破邪、真龍破防、玄武減傷）；向涅槃始祖補全《梵聖真魔功》「三頭六臂・涅槃三變」。
  ⑦ 聯軍：與大乘韓立、莫簡離、蟹道人、火須子、魔光、寶花始祖及八大真靈王並肩，於風元血祭祭壇決戰馬良。
戰後：擊敗馬良後走到飛昇仙界接引台，會顯示：「你已立於靈界大乘巔峰（L2026）！真仙至道祖仙界通道（L2027–L4599）將於後續資料片開啟，目前所有真靈血脈、法寶與破境底蘊均已完整封存備用。」`,

  lingjie_origins: `{HIY}◎ fanren-mud 三種開局出身比較表 ◎{NOR}
${originDetailLines}
操作：純靈界獨立單機版創角選單輸入 1／2／3（共用伺服器版 4／5／6）；遊戲中 lingjie start new [zhen|wind|thunder|ice|dark|tian]、lingjie start local [root]、ascend import <HMAC玉簡JSON>。
  本傳 export：完成小極宮主線後 ascend export 產生純 JSON；匯入時 HMAC 驗證失敗、格式錯誤或等級不在 L987–L1110 一律拒絕且不落地。`,

  lingjie_factions: `{HIY}◎ 靈界 22 派＋仙界 9 派＝${TOTAL_FACTIONS} 勢力 ◎{NOR}
靈界 22 大拜師勢力與 ${LINGJIE_SIM_PLAYER_COUNT} 位全等級模擬玩家（現行可拜師）：
${sectLines}
仙界 9 大勢力（${RESERVED_IMMORTAL_PLAYER_COUNT} 名仙界模擬玩家，後續資料片預留）：
${immortalLines}
詳細玩法：guide sects／guide lingjie。`,
};

// 兼容 help／guide 的主題別名（不影響舊人界 xiuxian 主題）。
export const LINGJIE_TOPIC_ALIASES = {
  '靈界': 'lingjie', '灵界': 'lingjie', '續作': 'lingjie', '续作': 'lingjie', 'fanren-mud': 'lingjie', 'fanrenmud': 'lingjie',
  '勢力': 'sects', '势力': 'sects', '12勢力': 'sects', '拜師勢力': 'sects', 'sects': 'sects',
  '驚蟄': 'jingzhe', '惊蛰': 'jingzhe', '驚蟄十二變': 'jingzhe', '惊蛰十二变': 'jingzhe', '十二變': 'jingzhe', '十二变': 'jingzhe',
  '洗靈': 'wash', '洗灵': 'wash', '洗靈池': 'wash', '洗灵池': 'wash', '雷鳴洗靈池': 'wash',
  '馬良': 'maliang', '马良': 'maliang', '血祭': 'maliang', '風元血祭': 'maliang', '战前整备': 'maliang',
  '出身': 'lingjie_origins', '開局': 'lingjie_origins', '开局': 'lingjie_origins', '三種出身': 'lingjie_origins',
};

export default LINGJIE_HELP_TOPICS;
