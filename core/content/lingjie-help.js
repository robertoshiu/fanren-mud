// 《凡人修仙傳・靈界篇》guide／help 主題全文。guide <主題> 與 help <主題> 共用。
import { leapfrogRuleText } from '../daemons/leveling.js';
import { LINGJIE_BLOCKS, LINGJIE_SECTS, LINGJIE_SIM_PLAYER_COUNT, IMMORTAL_SECT_SPECS, RESERVED_IMMORTAL_PLAYER_COUNT, TOTAL_FACTIONS } from './lingjie-sects.js';
import { JINGZHE_FORMS, WASH_SPIRIT_POOL, FANSHENG_NIRVANA, LINGJIE_ACTIVE_PETS, LINGJIE_UNITS, LINGJIE_SEA_PETS, LINGJIE_EXTRA_WHEEL } from './lingjie-forms.js';
import { LINGJIE_STORIES } from './lingjie-stories.js';
import { LINGJIE_ORIGINS } from '../daemons/lingjie.js';
import { TIANYUN_13_TRIBES, V157_STORIES } from './sanjie-v157-tianyun13.js';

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
  本傳 import 沿用 HMAC-SHA256 驗證；成功自動列點顯示繼承資產並通知「下界武道真意（初入靈界神識／體魄 +5%）」；下界舊武學、裝備、銀兩僅作 filtered 計數，不進靈界。

【境界階梯與鎖頂】
  L1–L458 凡人～築基（本土凡人開局，靈氣 3x–5x 加速）→ L459–L665 結丹 → L666–L986 元嬰 → L987–L1110 化神（三大出身匯流、飛昇台）→ L1111–L1368 煉虛 → L1369–L1687 合體 → L1688–L2026 大乘（飛昇仙界門檻）。
  大境界鎖頂依序 L1110／L1368／L1687／L2026；越級：${leapfrogRuleText(true)}。
  仙界預留：L2027–L2344 真仙／L2345–L2788 金仙／L2789–L3455 太乙／L3456–L4320 大羅／L4321–L4599 道祖（active=false，全宇宙終極上限 L4599）。

【靈界 {STAT:lj_rooms} 房・{STAT:lj_zones} 大板塊 2D／垂直地理（aura: spirit_rich）】
${LINGJIE_BLOCKS.map((b) => `  ${b.index === 0 ? '板塊零' : `板塊${['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三'][b.index - 1]}`}・${b.name}（${b.levels}，中心 (${b.center.join(',')})）：${b.desc}`).join(String.fromCharCode(10))}
  風元大陸為心：人族邊陲小鎮（-18,-18,0）與大晉四宗駐地（+18,-18,0）、天淵城聖島青元百造（-6,-18,0）、天靈城與萬妖谷（+6,-18,0）；東飛靈聖城天鵬聖山（-18,-6,0）、角蚩雲城外海（-6,-6,0）；北雷鳴洗靈池（+6,-6,0）、血天十三族與血原古道（-18,+6,0）；東南靈族木族空魚（+18,-6,0）；南蠻荒真靈八族（-6,+6,0）、地淵深層七層（+6,+6,-4）；外掛廣寒界（+6,+18,+1）、冥河苦靈島（-6,+18,0）、魔界聖域前線（+18,+6,-1）。全部 (x,y,z) 座標帶互斥 0 重疊。
  板塊內以 2D 羅盤網格（地淵深層為七層立體垂直網格）互逆相連；跨板塊只走 portal 傳送陣；小地圖可切換「靈界總覽圖」。

【{STAT:lj_sects} 派拜師勢力＋全等級模擬玩家】
${sectLines}
  上列為主要勢力；靈界共 {STAT:lj_sects} 派，全三界模擬修士 {STAT:sims} 位。
  L1 凡人可拜七大門派：天淵外門、太一門、小極宮、大衍神宗、天魔宗、萬妖谷、化靈閣；其餘 15 門依表訂境界開放，同一靈界世界最多同時保有 4 門師承。

【六大原作主線（L1–L2026，單向 requires 串聯）】
${storyLines}

【靈界完全體核心系統】
  《驚蟄十二變》十二真靈（真龍／真鳳／游天鯤鵬／山嶽巨猿／五色孔雀／雷鵬／九天青鸞／玄武／騰蛇／麒麟／蜃龍／羅睺，可替換朱厭或霸下）：blood list 看血譜、transform <真靈> 展開。完整變身需 aura: spirit_rich。
  三槽化身傀儡：天煞魔屍、五子同心魔（魔匣／魔幡操縱的單一 deploy 實體，只佔 1 槽，回合中自行施展五魔合擊，非角色技能）、銀罡傀儡、魔化修羅傀儡、蟹道人（L1940）。嚴禁同單位佔兩槽。
  出戰靈獸 1 位：噬金蟲王完全體、啼魂獸完全體、火須子（L1688+）、豹麟獸高階體，另保留舊三獸；神識海 2 位純被動：大衍神君神念碎片、銀月（靈界完全體，全法寶 +22%＋弱點破防）、魔光（L1688+，免疫幻術＋魔族／馬良血祭破防 +25%）、玄天斬靈劍靈（終局，玄天冷卻 −1 回合）。
  神識御寶：本命槽 2 格（青竹蜂雲劍 72 口＋辟邪神雷／本命玄天靈寶）＋6 格主動輪盤（虛天鼎、玄天斬靈劍、元磁神山、山河珠、平天尺、風雷翅、乾藍冰焰等）；大乘可四寶齊出連攜；fabao auto 設定順序。
  《梵聖真魔功》三頭六臂・涅槃三變：大乘期於魔界聖域涅槃始祖殿向涅槃始祖補全，法體雙修；與驚蟄十二變、六格輪盤共鳴。
  雷鳴大陸洗靈池：消耗真靈精血提純主靈根（+8%，上限 200%）或覺醒 1 種副異靈根（風／雷／冰／暗，終身一次）；偽靈根大乘後期反超。

【仙界篇 9 大勢力預留（合計 31 勢力；36 名仙界玩家未安裝）】
${immortalLines}
  仙界軟換代預留：仙靈力／仙元石、經驗吸收率 ×10、靈根 laws: []（時間／空間／輪迴法則）、法寶 tier:'immortal'（仙器）、3 槽預留仙傀與三尸化身掛點。資料驅動 REALMS／PLANES，開啟仙界只切設定不改 combat.js。

【導引】guide sects 二十二勢力｜guide map 2D 地理與傳送陣｜guide reset 保留帳號重置｜guide jingzhe 驚蟄十二變｜guide wash 洗靈池｜guide maliang 馬良戰前清單｜guide saga 原著經典劇情｜guide tianyun 天雲十三族｜blood／transform／wash／lingjie status／lingjie saga｜body／temper／stance 法體雙修。`,

  sects: `{HIY}◎ 《凡人修仙傳・靈界篇》靈界 {STAT:lj_sects} 派・全等級模擬玩家 ◎{NOR}
主要勢力分據靈界各板塊：L1 凡人可選七大門派（天淵外門／太一門／小極宮／大衍神宗／天魔宗／萬妖谷／化靈閣）；結丹起青冥衛、百造、巨猿、血骨門，元嬰起天靈、天鵬、五光、天雷，化神起聖島、靈皇、晶族，煉虛起真靈王盟、神識秘宗，合體起青元宮與涅槃聖祖宮（含寶花／元魘支線）。99 位模擬玩家覆蓋 L15–L2010，與全庫角色零重名。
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
  ② 三槽化身傀儡：deploy 蟹道人（L1940，偽仙傀儡雷道王牌）／天煞魔屍（替劫／攻伐雙態）／五子同心魔（以魔匣／魔幡操縱的單一 deploy 實體，只佔 1 槽，回合中自行五魔合擊）；嚴禁同一單位佔兩槽。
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

  map: `{HIY}◎ 靈界 v2.2 八板塊 2D／垂直地理與傳送陣 ◎{NOR}
  風元人族南疆（x −4..+4，y +2..+9）：凡人小鎮 (0,6) 十字中心，客棧 (−1,6) 在西、靈泉溪畔 (0,7) 在南、藥田 (1,6) 在東、測靈廳 (0,5) 在北；太一純陽峰在東 (3,5)、小極寒髓谷在西北 (−3,4)、大衍千竹嶺在西 (−3,6)、天魔黑煞谷在西南 (−3,8)。中軸北上散修坊市 (0,4) → 天淵外門 (0,3) → 外城傳送廣場 (0,2)。
  天淵城核心：南門 (0,1) → 中央廣場 (0,0)；北長老會 (0,−1) 再上飛昇台 (0,−2)，東青冥衛 (1,0)、西百造閣 (−1,0)。正東渡海到聖島渡口 (3,0) → 玉階 (4,0) → 三皇聖殿 (5,0)，北岔青元山門 (4,−1) → 青元宮 (4,−2)。正西天靈城：界碑 (−2,0) → 妖市 (−3,0) → 聖殿 (−4,0)，南谷萬妖谷、北山妖血潭與冰鳳峰。地淵：gate (−1,1) down → 一至三層 (z −1) → 四至五層 (z −2) → 六至七層 (z −3) → 東折冥河岸／陰島。
  異族四境（x +3..+9）：飛靈聖城中央山城，北峰天鵬、東五光、南崖巨猿；東南木族聖樹林與角蚩海濱；西北影族幽暗谷與夜叉鬼淵。雷鳴（x +14..+20）西岸渡口登陸後南北分岔，北千雷谷／天雷宗、南洗靈池，極東廣寒四房環形秘境。血天（x −16..−9）北岸赤原登陸，西道血沙→血骨→血煞深淵，東道天雲→晶族，南端赤融火山與血海三房會師。靈族（x +10..+15，y −11..−6）南門入谷，五行十字以化靈池為心：東木園、西靈礦、北玄天樹、南靈衛校場，靈皇殿在東北。蠻荒（x +6..+13，y −18..−12）南端邊境營地入山，西線毒沼天狼，中軸八荒王殿放射雷鵬北峰、血池東谷、玄武與蜃龍西谷，極北集結營與神識秘境。魔界（y −24..−17）北端壁壘→前線→魔金山脈→洗煞池→西元魘、中涅槃、東寶花三始祖鼎立→南六極魔壇、血光魔海→風元血祭壇→仙界接引台。
  小地圖：地圖面板依當前 room.zone 以顯式 (x,y,z) 繪製 2D，地淵用 up／down 換層並標示「地淵・一至三層」等；「總覽」按鈕切換靈界八板塊總覽圖。跨大陸／跨界：在傳送陣輸入 portal 看清單、portal <編號|地名> 啟動；travel 也自動經 portals 尋路。`,

  reset: `{HIY}◎ 保留帳號的初始起點重置（reset）◎{NOR}
  設計：只還原角色修為與世界進度，不刪帳號。保留：id、角色名、密碼／pwHash、性別與先天四維、建立時間、存檔槽、其他角色槽與 UI 偏好（fanren-mud:ui:*）。
  重置：faLevel／tiLevel、level／realm／exp／pot／gold／bank、skills、family 與全部師門、quests（主線／支線／師門）、inv 與 equip、fanren（靈根／掌天瓶／法寶／傀儡／靈獸／神識海）、body、飛昇印記、kills／deaths／titles 與冷卻。
  兩段式防誤觸：先輸入 reset（不落地，列保留／重置清單與備份提醒），60 秒內再輸入確認。戰鬥中與昏迷時禁止。
  reset confirm　沿用目前出身（local→L1 邊陲小鎮；ascended→L987 飛昇台；已匯入者原 import 則回待匯入流程）
  reset confirm local　重置為靈界本土凡人 L1，配發靈米餅×2、滿水靈泉葫蘆、粗布麻衣、桃木劍、辟穀丹、凡階淬體藥散×2、低階妖血；衣甲武器已裝備、食水氣血全滿。
  reset confirm ascended [zhen|wind|thunder|ice|dark|tian]　重置為預設飛昇 L987（預設真靈根 zhen），配發化神過渡套裝、基礎本命飛劍、銀罡傀儡、靈米餅與靈泉葫蘆。
  reset confirm import　清空進度並保留帳號，進入待匯入狀態；接著貼 ascend import <飛昇玉簡JSON>（或 lingjie import <…>），HMAC 驗證通過才落地。
  reset cancel 可取消（確認階段之前）。網頁單機版上方「重置角色回起點」按鈕＝同一流程，附「先下載備份 JSON」與出身選單，直接覆寫同一 fanren-mud:p:<id>；伺服器版寫回同一 data/players/<id>.json。`,

  saga: `{HIY}◎ 原著經典劇情脈絡（佛門舍利×明王訣×梵聖真魔功、驚蟄十二訣獎勵、蟹道人五階覺醒、廣寒界、冥河之地、苦靈島大戰、單挑始祖）◎{NOR}
【四階佛門舍利×明王訣】L459+ 持《明王訣》殘頁自動築體（佛門築體・明王初成：氣血 +12%、對魔煞傷害減免 10%）→ L987+ 持佛門金剛舍利入駐神識海（佛道印記、不佔靈獸位，梵聖真魔功不走火入魔，突破失敗免走火入魔）→ L1369+ 於魔界洗煞池淬體（金銀雙相・梵聖小成）→ L1688+ 向涅槃始祖補全梵聖真魔功三頭六臂・涅槃三變（涅槃三變・舍利共鳴）。
【驚蟄十二訣高階獎勵】修成 4 變解鎖雙相切換；8 變解鎖真靈威壓（全隊真靈光環增傷 +8%）；12 變解鎖十二真靈合一（法體共鳴上限 +15%）。天鵬聖羽可替代游天鯤鵬真血、五色孔雀真羽可替代五色孔雀真血。
【蟹道人五階覺醒】① 廣寒古傀儡殿擊敗仙傀得沉睡的黃金蟹傀儡 → ② L1250+ 千雷谷核心以 10 天雷晶蓄電 → ③ L1450+ 青竹蜂雲劍溫養 ≥5 且持冥河神乳引脈 → ④ L1688+ 於洗煞池或大乘天劫喚醒（可提前 deploy 出戰）→ ⑤ L1951+ 終局並肩。
【原著名場新域】越隆聖殿／天鵬試煉台／金悅閣、雷鳴坊市魚氏奇物閣／古佛金剛遺蹟／廣寒界空間祭壇／廣寒古原／古傀儡殿／廣寒宮主殿、冥河岸畔／渡口／神乳潭／古修遺塚、苦靈島礁岸／血霧魔林／斬靈劍谷／玄天劍壇／寒冰密洞、白澤天機亭／天狼古原／慶猿巨嶺／羅睺吞魔淵、六極魔天壇／血光聖海台／聖界始祖決戰台。
【指令】lingjie saga 查看經典劇情進度；lingjie saga minghe 飲用冥河神乳（神識與內力上限永久 +15%）。`,

  tianyun: `{HIY}◎ 靈界・天雲十三族完整原著總覽（11 原著明載族＋2 附庸補席）◎{NOR}
天雲十三族以聯盟共生形態雄踞雷鳴大陸，雖單族勢力不及角蚩族，然合十三族之力足與角蚩抗衡。由雲城／伏蛟城坐鎮大乘【翁前輩】與沙族大乘【沙夫人】統籌，萬古族【千機子】、晶族【彩流罌】、石繭族【段天刃】共掌傳送與廣寒令盟務。

【十三族清冊】
${TIANYUN_13_TRIBES.map((t) => `  ${String(t.no).padStart(2, ' ')}. ${t.name}${t.canonNote ? `（${t.canonNote}）` : ''}｜專長：${t.specialty}｜據點：${t.room.split('/').pop()}`).join('\n')}

【核心原著角色】
  高層：翁前輩（天雲晶王座）、沙夫人（天雲晶王座）、雲族長老雲舒（天雲晶王座）、千機子／彩流罌（晶族聖殿）、段天刃（天雲試煉場）、陸道友／大頭人（天雲邊境關）。
  同行與名宿：柳水兒（天淵弟子庭，晶族彩流罌弟子）、石昆（天淵弟子庭，石繭族段天刃弟子）、甲天木／墨綠聖族長老／陰妖族暗使玄幽／黑儒族飛車機師／許老怪（天晶城坊市）、纖纖／越宗／水魅聖女汐瀾／心魅族靈使靈犀（晶族外殿）、墨綠族掌櫃／向之禮（雲城故人）（天雲聖城坊市）、青族聯體衛（雲城傳送陣）、火陽族長老／青筱（火陽族聖壇）、月仙子／胥姓老者（廣寒外殿）。
  首領強敵：烏羅族餘孽（火陽族聖壇）、角蚩族奸細／合體魔猿（角魔族前哨）、多眼魔／鐵翅魔化身／血影・向之禮（百族大戰前線）、銀目暗獸（重力古原）、戎族追獵統領／王級暗獸（廣寒冰原）。

【四大原著劇情線（共 28 步，皆為實質 ask／kill／duel）】
${V157_STORIES.map((s) => `  • 《${s.title}》（${s.levels}）：${s.steps.length} 步｜接取：${s.giver.split('/').pop()}｜topic：${s.topic}`).join('\n')}

【八件原著法寶（可祭入六格法寶輪盤）】
  避空傘（護體 34%）、天罡印（鎮封 ×1.75）、晶鱗盾（護體 28%）、天外魔甲（護體 38%）、太乙青山（鎮封 ×1.95）、萬劍圖（重擊 ×2.05）、金都禁靈陣盤（鎮封 ×1.65）、玄光刃（重擊 ×1.90）。

【三具原著傀儡（佔 5 槽部署）】
  • 通靈傀儡・娃娃（L1111+）：向天晶城坊市甲天木完成劇情得【通靈白蛇傀儡盒（娃娃）】，或直接 puppet recruit 娃娃 認主；持【水璃珠】出戰增傷升至 +10%。
  • 萬古千機戰傀（L1369+）：伏蛟城易寶線或合體魔猿／王級暗獸掉落【萬古千機傀儡核心】；增傷 6%、減傷 8%。
  • 晶族玄晶陣傀（L1369+）：十三族合陣抗角蚩線或角蚩族奸細／鐵翅魔化身掉落【晶族玄晶陣傀核心】；減傷 6%、反彈 12% 攻勢。`,
};

// 兼容 help／guide 的主題別名（不影響舊人界 xiuxian 主題）。
export const LINGJIE_TOPIC_ALIASES = {
  '靈界': 'lingjie', '灵界': 'lingjie', '續作': 'lingjie', '续作': 'lingjie', 'fanren-mud': 'lingjie', 'fanrenmud': 'lingjie',
  '勢力': 'sects', '势力': 'sects', '12勢力': 'sects', '拜師勢力': 'sects', 'sects': 'sects',
  '驚蟄': 'jingzhe', '惊蛰': 'jingzhe', '驚蟄十二變': 'jingzhe', '惊蛰十二变': 'jingzhe', '十二變': 'jingzhe', '十二变': 'jingzhe',
  '洗靈': 'wash', '洗灵': 'wash', '洗靈池': 'wash', '洗灵池': 'wash', '雷鳴洗靈池': 'wash',
  '馬良': 'maliang', '马良': 'maliang', '血祭': 'maliang', '風元血祭': 'maliang', '战前整备': 'maliang',
  '出身': 'lingjie_origins', '開局': 'lingjie_origins', '开局': 'lingjie_origins', '三種出身': 'lingjie_origins',
  '地圖': 'map', '地图': 'map', '地理': 'map', '板塊': 'map', '板块': 'map', '傳送陣': 'map', '传送阵': 'map', 'map': 'map',
  '原著': 'saga', '原著劇情': 'saga', '原著剧情': 'saga', 'saga': 'saga', '劇情': 'saga', '剧情': 'saga', '佛門': 'saga', '佛门': 'saga', '蟹道人': 'saga', '廣寒界': 'saga', '冥河': 'saga', '苦靈島': 'saga',
  '天雲': 'tianyun', '天云': 'tianyun', '天雲十三族': 'tianyun', '天云十三族': 'tianyun', '十三族': 'tianyun', '伏蛟城': 'tianyun', '魔金山脈': 'tianyun', 'tianyun': 'tianyun',
  '重置': 'reset', '重來': 'reset', '重修': 'reset', '角色重置': 'reset', '重置帳號': 'reset', 'reset': 'reset',
};

export default LINGJIE_HELP_TOPICS;
