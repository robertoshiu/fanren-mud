// GUIDE_D：新手引導。重要時機第一次發生時跳出一句提示（每種只出現一次，set hints off 可關），
// 以及 next 指令的「下一步做什麼」建議。

import { swallow } from '../optional.js';
import { REALMS } from '../realms.js';
import { LINGJIE_HELP_TOPICS, LINGJIE_TOPIC_ALIASES } from '../content/lingjie-help.js';
import { RENJIE_ZONE_META, RENJIE_SECTS, RENJIE_REGION_ROOM_TOTAL } from '../content/renjie-sects.js';
import { RENJIE_MAINLINE, renjieChapterTitle } from '../content/renjie-stories.js';
import { XIANJIE_SECTS, XIANJIE_REGIONS, XIANJIE_ROOM_TOTAL, XIANJIE_SECT_COUNT } from '../content/xianjie-sects.js';
import { XIANJIE_EARLY_MAINLINE, XIANJIE_EARLY_GROUP, STORY_EVENTS, STORY_GROUPS } from '../content/xianjie-stories.js';
import { MINGHAN_EVENTS } from '../content/xianjie-minghan.js';
import {
  RENJIE_WORLD_REGION, RENJIE_SECT_SLOTS, LINGJIE_WORLD_REGION, LINGJIE_SECT_SLOTS,
  XIANJIE_WORLD_REGION, XIANJIE_SECT_SLOTS, SANJIE_TOTAL_SECT_SLOTS,
} from '../realms.js';

export const HINTS = {
  firstFight: '戰鬥開始了。打不過就 flee 逃跑，對方蓄力時用 defend 防禦；學了門派武功後可以用 perform 放絕招。網頁版下方會換成戰鬥按鈕。',
  lowHp: '你的氣血不多了！可以 flee 逃跑、exert recover 用內力療傷、或 eat salve 吃金創藥。到旅店、神殿或異界入口 rest 可以一次補滿（travel 旅店）。設定 set wimpy 30，血量低於三成時會自動逃跑。',
  firstKill: '打倒怪物了！用 loot 拿走屍體上的東西（set autoloot on 會自動拿）。名字有顏色的裝備帶有特殊屬性：綠色精良、藍色稀有、金色傳說。',
  hungry: '肚子餓或口渴時會一直掉血。用 eat 吃東西、drink 喝水；溪邊、湖邊、渡口可以 fill 把水袋裝滿。不知道去哪補給就輸入 supply，或 travel 旅店（休息一次會吃飽喝足）。',
  pot: '你累積了一些潛能，可以拿來學武功了：到星墜村的練武場 learn trainer sword 10（基本劍法學 10 次）。武功越高，打怪越輕鬆。',
  breakthrough: '你的經驗已經夠突破到「練氣」境界了！先 dazuo 打坐把內力上限練到 100，再輸入 breakthrough。境界越高，氣血越多，也能穿更好的裝備。',
  family: '拜師之後，用 skills 〈師父〉 看他能教什麼，learn 學門派武功，再用 enable 激發（例如 enable sword starlight-sword）才會生效。',
  capital: '這裡是格利斯王都。不知道路的話，輸入 travel 看地標清單，travel 〈地標〉 會自動帶你過去。',
  gear: '你拿到了一件帶特殊屬性的裝備！look 它可以看詳細數值。到兵器鋪或防具鋪可以用 enhance 強化。',
  heavy: '你的背包快裝不下了。賣掉用不到的東西（當鋪 sell），或到錢莊用 store 寄存。',
  gate: '萬界星門通往九個異界，每個都有自己的劇情線。輸入 portal 看清單（含建議等級），stories 看劇情進度。大廳的帳房艾洛是錢莊分號，也收懸賞委託。',
  features: '【系統總覽】原版復刻系統已陸續開放：押鏢、式神、六扇門緝捕、開鎖、兵器譜、MH 改裝、Fatima 共鳴、KOK 二轉／附魔／陣法、左右互搏／經脈等。輸入 features（或 功能／系統總覽）看依你實力已解鎖／未解鎖的入口與 travel 地點；help guide 看攻略總覽。',
  duel: '檢定戰／公證決鬥：對有 spar 的人物可用 duel（或 fight）切磋；劇情 duel 採壓制功力，打掉對方半數氣血即過關，不必擊殺真身；survive 則撐過指定回合。',
  sectContrib: '師門貢獻可用於兌換：本派秘笈 12、信物 8、彗星碎晶 6、專屬稱號 30；二階掌門需師門貢獻 20、經驗 5000。輸入 contribute 看用途與兌換，ask 師父 about 任務 接師門任務。不同師門可同時各接 1 件師門任務（p.quests.sects 按門派分組），quest 看共幾件，quest cancel <門派名> 只放棄指定那門；靈界同一世界開放 4 門師門名額。',
  forge: '裝備強化：到王都鐵匠鋪、防具鋪或各異界鑄兵師，輸入 enhance 〈裝備〉，最多 +10；+4 以上需彗星碎晶。',
  escort: '押鏢：到福威鏢局（travel 福威鏢局）輸入 escort 接鏢，三條路線各有劫鏢波次；完成可領賞，冷卻 1200 pulses。',
  hubo: '左右互搏：到百花谷（travel 百花谷）找周伯通 ask 周伯通 about 左右互搏，再用 hubo 學習；學會後有 18% 追擊。',
  meridian: '奇經八脈：輸入 meridian 看八脈進度，chongxue 用潛能與星團幣打通，增加五維／內力上限。',
  shikigami: '式神：到平安京（travel 平安京）用 seal／收服 收服式神（最多 3 隻），shikigami 查看與召喚；參戰式神有強攻／護盾／治療／咒縛。',
  track: '六扇門緝捕：到天朝京城六扇門衙門（travel 六扇門衙門）輸入 track 接海捕文書，依 3 條線索追查江洋大盜，回報領賞。',
  treasure: '開鎖：到遺跡、沉沒王宮、鎖妖塔等地的寶箱，用 search 搜尋、disarm 拆陷阱、picklock 開鎖；盜賊與工具可加成。',
  jobtree: 'KOK 二轉職業樹：Lv120+ 到坦格拉美亞紅石城（travel 紅石城）輸入 jobtree 選二轉職業（4 基礎→12 進階）並取得被動。',
  enchant: '武器附魔：KOK 紅石城輸入 enchant，可附火／冰／雷／聖光（1200 星團幣＋碎晶）。',
  refit: 'MH 改裝：在機庫搭乘 MH 後輸入 refit／tuneup，引擎、裝甲、光劍各 3 階，永久保留。',
  formation: '陣法合招：組隊後輸入 formation，可佈天罡伏神陣（2–3 人）或三先天合招，對 Boss 有加成。',
  resonance: 'Fatima 同步共鳴：搭 MH、法提瑪在身邊、同步率 ≥90%、能量 ≥30 時輸入 resonance（或 resonance guard 代償防禦）。',
  ranking: '百曉生兵器譜：輸入 ranking（兵器譜／實力榜）看線上玩家＋168 模擬玩家的實力排名；前十有稱號。',
  gulong: '古龍線：到風雲城（travel 風雲閣／天機閣）找天機老人、李尋歡、陸小鳳、西門吹雪、葉孤城、上官金虹、荊無命、花滿樓、阿飛、孫小紅；主線「王圖一夢」可從天機老人開始。',
  poem: '詩號：look 或 look 〈人物〉 會顯示人物的詩號（天機老人、李尋歡、陸小鳳、西門吹雪、葉孤城等）；poems 系統已實作，人物介紹與詩號一併收錄。',
  mine: '採藥 gather：在藥園、藥田、藥谷採集靈草，配合掌天瓶催熟與 alchemy 煉丹。',
  planned: '以下系統規劃中／尚未開放：科舉 exam、入魔／開光、祈禱 pray、建城 build、晉升 promote、化身 avatar、雅藝 play、正邪值等；features 會標示「規劃中」，目前請先體驗已解鎖系統。',
  exam: '科舉 exam：規劃中／尚未開放。目前可先看 features 的已解鎖系統。',
  alchemy: '煉丹：gather 採藥 → bottle drip 100 催熟 → alchemy zhuji-dan 煉築基丹；alchemy 查看丹方。',
  kaiguang: '開光 kaiguang：規劃中／尚未開放；目前可先看 features 的已解鎖系統。',
  demonize: '入魔 demonize：規劃中／尚未開放；目前可先看 features 的已解鎖系統。',
  pray: '祈禱 pray：規劃中／尚未開放；目前可先看 features 的已解鎖系統。',
  build: '建城 build：規劃中／尚未開放；目前可先看 features 的已解鎖系統。',
  promote: '晉升 promote：規劃中／尚未開放；目前可先看 features 的已解鎖系統。',
  avatar: '化身 avatar：規劃中／尚未開放；目前可先看 features 的已解鎖系統。',
  play: '雅藝 play：規劃中／尚未開放；目前可先看 features 的已解鎖系統。',
  arts: '雅藝／琴棋書畫：規劃中／尚未開放；目前可先看 features 的已解鎖系統。',
  alignment: '正邪值：規劃中／尚未開放；目前可先看 features 的已解鎖系統。',
};

// 純靈界獨立版的系統總覽與下一步：只含靈界修仙實際可用的玩法，不列任何 FSS 舊系統。
export const PURE_LINGJIE_FEATURES = Object.freeze([
  { id: 'lingjie-cultivate', name: '打坐・淬體・破境', min: 1, command: 'dazuo／temper／breakthrough／realm', where: '靈界任一靈氣充盈處', desc: '打坐累積內力與修為，淬體強化法體；修為達門檻後可破境，法體境界與等級同步成長。' },
  { id: 'lingjie-sect', name: '師門拜師與師門任務', min: 1, command: 'bai〈師尊〉／ask 師父 about 任務／contribute', where: '靈界 22 大勢力駐地', desc: '每位師尊可傳本門內功、武功與絕招；同一世界最多拜入四門。師門任務可多派並行，完成可累積貢獻與師門資源。' },
  { id: 'lingjie-story', name: '靈界六章主線', min: 1, command: 'quest／stories／travel quest', where: '風元大陸至魔界聖域', desc: '由第零章邊陲凡途開始，依序走過天淵、血天蠻荒、魔劫與風元血祭；quest 可看目前章節、進度與去處。' },
  { id: 'lingjie-body', name: '法體雙修與本命法寶', min: 1, command: 'fabao／fabao equip／fabao natal／body', where: '任何地方，戰鬥中自動生效', desc: '法修與體修相輔相成；煉製法寶可入輪盤，達結丹、元嬰、化神可同時御使更多法寶，還能溫養本命法寶。' },
  { id: 'lingjie-puppet', name: '傀儡・靈獸與靈獸海', min: 1, command: 'deploy／pet／spirit bind', where: '戰鬥與神識海', desc: '以神識操控傀儡與靈獸協戰，後期可開啟靈獸海容納更多真靈；法體共鳴越高，協戰越穩定。' },
  { id: 'lingjie-jingzhe', name: '驚蟄十二變', min: 1, command: 'jingzhe／blood list／blood absorb／transform', where: '靈界各真靈血脈試煉', desc: '收集真靈真血，解鎖十二變真身；變身可在戰鬥中提供強大加成，需注意真元消耗。' },
  { id: 'lingjie-wash', name: '雷鳴洗靈池', min: 1, command: 'wash／wash purify／wash awaken', where: '雷鳴大陸・洗靈池', desc: '以雷鳴靈泉洗鍊靈根與法體，可選擇風、雷、冰、暗等方向覺醒，強化靈根資質。' },
  { id: 'lingjie-lingchao', name: '靈潮湧動天象', min: 1, command: 'look／dazuo／temper', where: '全靈界', desc: '每 60 分鐘靈潮湧動 10 分鐘，全界靈氣暴漲，打坐與淬體效率額外提升 30%，留意天象提示。' },
  { id: 'lingjie-transport', name: '傳送陣與靈界尋路', min: 1, command: 'travel〈地標〉／path〈地標〉／sect', where: '各板塊傳送陣與師門', desc: '靈界各板塊以傳送陣互通；輸入 travel 或 sect 可查地標、師門與師父位置並自動導航。' },
]);

// v129：純三界特有的人界 13 區／仙界 16 區系統總覽（依玩家所在位面切換；不混靈界 9 系統或舊星團文案）。
export const PURE_RENJIE_FEATURES = Object.freeze([
  { id: 'renjie-cultivate', name: '人界修仙・靈根與掌天瓶', min: 1, command: 'linggen／bottle／alchemy', where: '太南小會測靈根壇／各靈草園', desc: '測靈根、凝聚掌天瓶綠液催熟靈草煉丹；人界靈氣稀薄（mortal_thin），完整驚蟄十二變須飛昇靈界後啟用。' },
  { id: 'renjie-sect', name: '人界師門與師門任務', min: 1, command: 'bai〈師尊〉／ask 師父 about 任務／contribute', where: '人界 13 區 26 派駐地', desc: '人界同一世界最多拜入四門；不同師門可同時各接 1 件師門任務，累積貢獻兌換秘笈、信物、靈石與稱號。' },
  { id: 'renjie-story', name: '人界六章主線（L1–L1110）', min: 1, command: 'quest／stories／travel quest', where: '越國七玄門→黃楓谷→亂星海→天南魔道→慕蘭草原→大晉昆吾山', desc: '由鏡州七玄門起步，經黃楓谷血色禁地、天星城虛天殿、魔道六宗墜魔谷、慕蘭草原，至大晉昆吾山鎮魔塔與空間節點飛昇裂隙。' },
  { id: 'renjie-fabao', name: '法寶輪盤與本命法寶', min: 1, command: 'fabao／fabao equip／fabao natal', where: '任何地方，戰鬥中自動生效', desc: '法修與體修相輔相成；達結丹、元嬰、化神可同時御使更多法寶，並可溫養本命法寶。' },
  { id: 'renjie-deploy', name: '五槽化身與傀儡', min: 1, command: 'deploy／avatar／puppet recruit 圭靈', where: '戰鬥、墜魔谷與神識海', desc: '以神識操控傀儡與化身五槽協戰；擊殺掌門與十級妖獸皆可煉為化身，圭靈可直接收為重甲傀儡，芝仙化身可操縱修煉反哺修為。' },
  { id: 'renjie-pet', name: '人界靈寵與神識海', min: 1, command: 'pet／pet active <靈寵>／cave guard pet <靈寵>／guide pet／spirit bind', where: '戰鬥、洞府與神識海', desc: '8 大原著人界靈寵可收服並啟用出戰觸發主動神通與增傷；飛昇後轉為常駐被動／洞府護法（不再雙重出擊，輸入 guide pet 看詳情）；另有神識海寄宿兩位殘靈。' },
  { id: 'renjie-ascend', name: '空間節點飛昇靈界', min: 850, command: 'quest／travel 飛昇裂隙', where: '昆吾山鎮魔塔底與空間節點暴風眼', desc: '完成人界六章主線、鎮壓元剎分魂後，於飛昇裂隙取得飛昇玉簡前往靈界。' },
]);

export const PURE_XIANJIE_FEATURES = Object.freeze([
  { id: 'xianjie-realm', name: '真仙至道祖境界（L2027–L4599）', min: 2027, command: 'realm／breakthrough／realm aura', where: '仙界 16 大板塊', desc: '真仙、金仙、太乙、大羅、道祖五階；仙元石與仙器為仙界專屬資源。' },
  { id: 'xianjie-early', name: '仙界前期引導六章（L2027–L2779）', min: 2027, command: 'lingjie xianjie／quest／travel quest', where: '靈寰界→北寒仙域→黑風海域→冥寒仙府→太歲府', desc: '自靈寰界落魄山谷甦醒起步，經冷焰宗、黑風海域、燭龍道拜師、冥寒仙府初探到太歲府外圍。' },
  { id: 'xianjie-sect', name: '仙界師門與無常盟', min: 2027, command: 'bai〈師尊〉／mask／sect', where: '仙界 17 勢力與無常盟暗網', desc: '仙界同一世界最多拜入三門；無常盟面具可接暗網任務與情報。' },
  { id: 'xianjie-story', name: '仙界三大劇情高潮', min: 2780, command: 'lingjie xianjie story／quest', where: '修羅城／金源仙宮／太歲仙府', desc: '修羅城潛入與雙道祖絕境、金源仙宮滅門與赤夢、太歲仙府古廟與噬金魔窟。' },
  { id: 'xianjie-minghan', name: '冥寒仙府現世九事件', min: 2500, command: 'lingjie xianjie minghan／quest', where: '冥寒仙府與深淵底層', desc: '探索冥寒仙君洞府、歲月幻陣與深淵底部九大事件。' },
  { id: 'xianjie-fabao', name: '仙器法寶與本命法寶', min: 2027, command: 'fabao／fabao equip', where: '仙界各宗門與秘境', desc: '仙器法寶佔 6 格輪盤，達境界可同時御使多件法寶。' },
]);

// v83：原版復刻系統總覽（依玩家 power 解鎖；planned 者誠實標示未開放）
const FEATURES = [
  { id: 'poem', name: '詩號 poem', min: 1, travel: '風雲閣', where: '各地人物（look 人物）', command: 'look 〈人物〉', desc: '人物詩號收錄於 poems.js；look 或 look 人物可看到角色詩號與介紹。' },
  { id: 'duel', name: '檢定戰與公證決鬥', min: 10, travel: '探花詩台', where: '各地 spar 人物（探花詩台、萬梅山莊等）', command: 'duel 〈對手〉（或 fight）', desc: '和 spar 人物切磋檢定；劇情 duel 壓制功力後打掉半數氣血即可過關，非擊殺真身。' },
  { id: 'sect', name: '師門與師門貢獻', min: 20, travel: '王都', where: '王都練武場／各異界師門', command: 'bai 〈師父〉；contribute；ask 師父 about 任務；quest cancel 〈門派名〉', desc: '拜師學藝、多師門任務並存（各門一件）、師門貢獻兌換秘笈／信物／碎晶／稱號，二階掌門需貢獻 20＋經驗 5000；靈界同一世界可拜四門。' },
  { id: 'forge', name: '裝備強化 enhance', min: 20, travel: '王都', where: '王都鐵匠鋪／防具鋪、各異界鑄兵師', command: 'enhance 〈裝備〉', desc: '最多 +10；武器每級傷害 +6%，防具每級護甲 +1；+4 以上需彗星碎晶。' },
  { id: 'meridian', name: '奇經八脈 meridian', min: 30, travel: '王都', where: '隨處可輸入（建議先有內力基礎）', command: 'meridian；chongxue 〈脈〉', desc: '八脈逐步打通，增加五維與內力上限，永久保留。' },
  { id: 'escort', name: '押鏢 escort', min: 40, travel: '福威鏢局', where: '福威鏢局・揚州分號', command: 'escort（接鏢／查看／回報）', desc: '襄陽／蘇州／京師三路線，劫鏢波次；完成有賞，冷卻 1200 pulses。' },
  { id: 'hubo', name: '左右互搏 hubo', min: 45, travel: '百花谷', where: '俠客古道・百花谷', command: 'hubo；ask 周伯通 about 左右互搏', desc: '向周伯通學習；學成後 18% 機率追擊，每次攻擊多補一刀。' },
  { id: 'shikigami', name: '式神 shikigami', min: 60, travel: '平安京', where: '異想世界・平安京一帶', command: 'seal／收服；shikigami', desc: '收服最多 3 隻式神、召喚 1 隻參戰（強攻／護盾／治療／咒縛）。' },
  { id: 'track', name: '六扇門緝捕 track', min: 90, travel: '六扇門衙門', where: '東方故事・六扇門衙門', command: 'track；track status／track go／track report', desc: '接海捕文書→3 條線索→江洋大盜→回報領賞；完成冷卻 1200 pulses。' },
  { id: 'treasure', name: '開鎖 search／picklock', min: 100, travel: '星核之間', where: '遺跡、沉沒王宮、鎖妖塔等寶箱', command: 'search；disarm；picklock', desc: '六個一次性寶箱，普通鎖／機關鎖／陷阱箱；盜賊與工具加成，失敗會受傷。' },
  { id: 'jobtree', name: 'KOK 二轉職業樹', min: 120, travel: '紅石城', where: '坦格拉美亞・紅石城', command: 'jobtree', desc: '4 基礎→12 進階職業，選職後取得二轉被動；限 w-kok 進行。' },
  { id: 'enchant', name: '武器附魔 enchant', min: 120, travel: '紅石城', where: '坦格拉美亞・紅石城', command: 'enchant 〈屬性〉', desc: '火／冰／雷／聖光四種元素附魔，1200 星團幣＋碎晶。' },
  { id: 'refit', name: 'MH 改裝 refit', min: 150, travel: '機庫', where: '王都騎士團機庫／各機庫', command: 'refit（engine／armor／sword）', desc: '引擎／裝甲／光劍各 3 階，花費星團幣與彗星碎晶／核晶，永久保留。' },
  { id: 'formation', name: '陣法合招 formation', min: 170, travel: '王都', where: '組隊後隨處可用', command: 'formation', desc: '天罡伏神陣／三先天合招（2–3 人），減傷、定時合招、對 Boss 加成。' },
  { id: 'resonance', name: 'Fatima 同步共鳴 resonance', min: 180, travel: '機庫', where: '機庫（搭 MH、法提瑪在身邊）', command: 'resonance；resonance guard', desc: '同步率 ≥90%、能量 ≥30：攻擊共鳴必中增傷，或代償防禦擋致命傷。' },
  { id: 'gulong', name: '古龍線人物與紫禁之巔', min: 250, travel: '天機閣', where: '風雲城・天機閣／風雲閣／萬梅山莊', command: 'ask 天機老人 about 紫禁之巔；stories', desc: '天機老人、李尋歡、陸小鳳、西門吹雪、葉孤城、上官金虹、荊無命、花滿樓、阿飛、孫小紅。' },
  { id: 'ranking', name: '百曉生兵器譜 ranking', min: 250, travel: '風雲閣', where: '風雲城・風雲閣（隨處可查）', command: 'ranking（兵器譜／實力榜）', desc: '線上玩家＋168 模擬玩家實力排行；前十名取得兵器譜稱號。' },
];
const PLANNED_FEATURES = [
  { id: 'exam', name: '科舉 exam' }, { id: 'alchemy', name: '煉丹 alchemy' },
  { id: 'kaiguang', name: '開光 kaiguang' }, { id: 'demonize', name: '入魔 demonize' },
  { id: 'pray', name: '祈禱 pray' }, { id: 'build', name: '建城 build' },
  { id: 'promote', name: '晉升 promote' }, { id: 'avatar', name: '化身 avatar' },
  { id: 'play', name: '雅藝 play' }, { id: 'alignment', name: '正邪值 alignment' },
  { id: 'arts', name: '雅藝／琴棋書畫 arts' }, { id: 'mine', name: '開採／採集 mine／gather' },
];

const FEATURE_RULES = [
  ['features', () => true],
  ['duel', ({ power, hasSpar, hasDuelGoal }) => power >= 10 || hasSpar || hasDuelGoal],
  ['forge', ({ power }) => power >= 20],
  ['sectContrib', ({ power, contrib, hasSect }) => contrib >= 12 || (power >= 20 && hasSect)],
  ['meridian', ({ power }) => power >= 30],
  ['escort', ({ power }) => power >= 40],
  ['hubo', ({ power, room }) => power >= 45 || room?.id === 'w-xiake/peach-cave'],
  ['shikigami', ({ power }) => power >= 60],
  ['track', ({ power }) => power >= 90],
  ['treasure', ({ power }) => power >= 100],
  ['jobtree', ({ power }) => power >= 120],
  ['enchant', ({ power }) => power >= 120],
  ['refit', ({ power, hasMech }) => power >= 150 || hasMech],
  ['formation', ({ power }) => power >= 170],
  ['resonance', ({ power, hasFatima }) => power >= 180 || (hasFatima && power >= 60)],
  ['ranking', ({ power }) => power >= 250],
  ['gulong', ({ power }) => power >= 250],
  ['poem', ({ hasPoem }) => hasPoem],
];

export const XIUXIAN_TOPICS = {
  xiuxian: "【凡人修仙・人界篇 新功能總覽】\n本總覽：guide xiuxian（help xiuxian 同文）｜各主題：guide linggen、guide bottle、guide fabao、guide deploy、guide pet／spirit、guide aura、guide realm、guide ascend。\n本傳修仙分三級靈氣：純武俠（mortal_wuxia）、丹武中轉／高武先天（xiuzhen_hybrid／pili_high_martial）、凡人人界（mortal_thin）。純武俠諸界關閉修仙系統；想修仙請往 w-xiuzhen（金庸修真錄）、w-pili（苦境武林）或 portal fanren 的凡人人界。\n入門六步：1) 測靈根：linggen（凡人人界太南小會測靈根壇）或 ask 書中仙 about 靈根（w-xiuzhen 蓬萊醉仙亭，詩詞全對 +10% 純度）／ask 書中仙 about 洗脈（+5%～8%）。2) 掌天瓶：bottle、bottle drip <靈草>、alchemy、alchemy use <丹>。3) 法寶：fabao、fabao temper、fabao equip [1-6] <法寶>、fabao auto <on|off|順序>。4) 化身：deploy、deploy <1-3> <單位>、deploy recall、avatar mode <攻伐|替劫>。5) 靈獸：pet summon <靈獸>、spirit bind <1|2> <殘靈>、spirit unbind <1|2|all>。6) 境界與飛昇：realm、realm aura、breakthrough、ascend check／export／verify。\n首次提示：踏入凡人人界或醉仙亭會提示測靈根與掌天瓶；成功 deploy／fabao equip／spirit bind 會有一次提示；輸入 guide <主題> 或 help <主題> 可隨時重看（xiuxian、linggen、bottle、fabao、deploy、pet、aura、realm、ascend）。\n數值核心：L459 結丹、L666 元嬰、L987 化神；越級單挑高出 10 級以上可跳級（傷害占比須 ≥30%，單次最多 60 級；同具名每境界只 1 次）；大境界瓶頸鎖頂（458／665／986／1110），溢出轉破境底蘊。",
  linggen: "【靈根玩法】\n取得：凡人太南小會坊市（tainan-market）輸入 linggen test [root]；或至 w-xiuzhen/penglai 醉仙亭 ask 書中仙 about 靈根（詩詞全對，免跑太南小會，純度 110%、附 1 次免費重選）；已有靈根者可 ask 書中仙 about 洗脈（純度 +5%～8%，得雷鳴大陸・洗靈池線索）。\n查詢：linggen／linggen list；重選：再向書中仙 ask 靈根（免費 reroll）。\n靈根：偽靈根 0.65x（五行零排斥）、真靈根 1.1x、天靈根 2.0x、風靈根 1.6x、雷靈根 1.7x、冰靈根 1.6x、暗靈根 1.6x。純度影響成長；純武俠諸界不可測靈根（請往 w-xiuzhen、w-pili、w-fanren-human）。",
  bottle: "【掌天瓶與煉丹】\nbottle 看綠液（每 240 pulses 約 1 分鐘凝聚 1 滴，上限 120）；bottle collect 立即結算。\nbottle drip 100／bottle drip 1000：消耗 1 滴綠液＋1 株未催熟靈草，催熟為百年／千年靈草；bottle drip 靈草（或 bottle drip 千年）會自動選背包未催熟靈草，默認百年。\nalchemy 列丹方與材料；alchemy <丹名> 煉製：zhuji-dan 築基丹（百年靈草1＋綠液1）、jiangchen-dan 降塵丹（千年靈草1＋綠液1）、butian-dan 補天丹（千年靈草2＋綠液2）。alchemy use <丹名> 或 eat <丹名> 服用；結金丹／降塵丹／化神丹另推進當前境界 15%–25%（受瓶頸鎖頂）。\n材料：tainan-market／baicao-garden／w-xiuzhen 百藥園；靈草可於凡人人界與金庸修真錄採集或商店購買；掌天瓶在凡人人界與 w-xiuzhen／w-pili 可用。",
  fabao: "【法寶輪盤與本命青竹蜂雲劍】\nfabao 看本命、溫養、6 格輪盤與出手清單；本命青竹蜂雲劍 72 口（溫養 0–5；3 解鎖大庚劍陣、5 解鎖辟邪神雷；對魔修與五子同心魔 +40%）。\nfabao temper 溫養一級。fabao equip [1-6] <法寶> 放入／替換；fabao unequip <法寶> 卸下；fabao list 看全部法寶與出手效果（★＝持有）。\n【實戰・神識御寶】戰鬥中每回合免費出手一件：依境界在輪盤前 N 件裡輪流（結丹 1／元嬰 2／化神 3／大乘 4），溫養 3 層後大庚劍陣一併加入。自動御使預設開啟；fabao auto off 後改用 fabao use <法寶> 手動；fabao auto 虛天鼎,風雷翅 設定順序。\n法寶種類：重擊、鎮封（讓對手停手一回合）、護體（減傷）、回復、縮短絕招冷卻。神識海銀月、梵聖涅槃三變、第二本命與大乘四寶齊出可加法寶傷害。\n取得地點：虛天殿寶光閣（虛天鼎）、外星海風希洞府（風雷翅）、元磁山秘殿（元磁神山）、小極宮寒驪大殿／虛天殿（乾藍冰焰）、大晉／墜魔谷（山河珠、平天尺）；其他法寶用 where <名稱> 查。\n法寶不佔手腳兵器槽；輪盤空著或未持有時，fabao equip 會提示取得地點與 guide fabao。辟邪神雷對苦境棄天帝本體（L900）與異度魔界 +40% 破魔。純武俠諸界（w-xiake 等）輪盤封印；請往 w-xiuzhen、w-pili 或凡人人界。\n進階指引：guide wuzi（五子同心魔・五色寒焰）、guide yuanci（元磁神光）。",
  deploy: "【化身與傀儡 5 槽（每回合隨機 3 槽出擊）】\ndeploy 看可部署清單；deploy <1|2|3|4|5> <單位>（或 deploy <單位> <槽位>）部署；deploy recall <1|2|3|4|5|all>（或 slots recall）收回；slots 看五槽獨立 HP。\n可部署：天煞魔屍（HP 6000）、五子同心魔（HP 5200，單一操縱類實體：以五子魔匣／魔幡或《五子同心魔》煉魔圖譜祭煉解鎖，只佔 1 槽，於回合中由實體自行施展「五魔合擊」，不是角色法術技能）、大衍古傀（HP 4200）、銀罡傀儡（HP 7000）。\n嚴格唯一槽位：同一單位不可佔兩槽；重複時回【槽位衝突】。avatar mode <攻伐|替劫>（或 deploy mode <攻伐|替劫>）切換模式，預設攻伐；五子同心魔攻伐時全力五魔合擊，替劫時護主代承部分傷害；avatar 無參顯示 5 槽與模式。純武俠界不可部署；請往 w-xiuzhen、w-pili、w-fanren-human。神識海寄宿「大衍神君神念碎片」可使五槽傀儡攻防 +15%。",
  pet: "【靈獸與神識海】\n出戰（限 1）：pet summon <靈獸> 或 pet <靈獸>／pet active <靈獸>；可選 噬金蟲群、啼魂獸、豹麟獸；pet none 卸下。\n神識海（最多 2，純被動、不受傷害，不佔場上實體）：spirit bind <1|2> <殘靈> 設定第 1／2 位；spirit unbind <1|2|all>；spirit 查看。可選 養魂木殘靈、青竹劍靈雛形、辛如音陣道靈印、曲魂神識印記、大衍神君神念碎片、玄骨殘魂、銀月（玲瓏妖妃分魂）；各有被動加成。pet sea <名> 與 spirit bind 共用同一份神識海；出戰寵不可放入神識海，第 3 位會被拒。純武俠諸界封印。",
  aura: "【三級靈氣與跨界權限】\nmortal_wuxia 純武俠（w-xiake、w-jianghu、w-fengyun、w-eastern、w-dream、w-kok、w-lost）：關閉修仙系統，只留武學招式／內功／兵器；法寶輪盤、3 槽化身、靈根、掌天瓶暫封印。\nxiuzhen_hybrid 丹武中轉（w-xiuzhen 金庸修真錄；星團等）：武學與修仙全面互通；w-xiuzhen 內既有內功總修為 ×15% 折算「武道真元抗性」，受擊減傷最多 35%；可 ask 書中仙 about 靈根／洗脈（醉仙亭）。\npili_high_martial 苦境高武先天（w-pili）：武學、三教先天神通與修仙法寶、3 槽化身全面互通；不強塞凡人 19 派；辟邪神雷對棄天帝本體（L900）／異度魔界 +40%。\nmortal_thin 凡人人界（w-fanren-human）：完整修仙（19 派、掌天瓶、三大主線、化神飛昇）；完整《驚蟄十二變》須飛昇靈界（spirit_rich）方能啟用；真靈古羽／精血殘片留背包。\nspirit_rich 靈界淨土（獨立續作）：全開，含完整驚蟄十二變。\n指令：realm aura 顯示目前 aura 與權限；跨界時會出現【靈氣界】橫幅；純武俠被阻時會提示前往「金庸修真錄」「苦境武林」或「凡人人界」。w-xiuzhen=xiuzhen_hybrid、w-pili=pili_high_martial、w-fanren-human=mortal_thin。",
  realm: "【境界、越級跳級與瓶頸鎖頂】\nrealm（或 境界）顯示目前等級、境界（結丹 L459／元嬰 L666／化神 L987）、當前 cap、next、breakthroughBonus、leapfrogClaimed 摘要與破境提示；realm aura 顯示目前靈氣界與權限。\n單一等級口徑：等級＝max(p.level、實戰武功 skills.power、法修軌 fanren.level)；score／hp／realm／HUD 與越級判定全部共用，不再被技能上限或高額經驗誤導。跳級、破境與丹藥推進後同步補足 p.exp 至該級技能上限經驗下限；其中越級跳級同步拉升基本功與特殊功之經驗點數增幅減半（×0.5，餘數折算進熟練度）。\n大境界 cap：練氣～築基 458→459；結丹 665→666；元嬰 986→987；化神 1110→1111（靈界煉虛）；煉虛 1368→1369；合體 1687→1688；大乘 4599→4600（靈界篇現行只到 2026→2027，仙界 2027–4599 資料預留）。\n越級跳級：戰鬥結算前先快照戰前等級；擊殺高出自身 ≥10 級之敵人，傷害占比 k≥30%，跳級幅度為等級差距 3 成（無條件捨去）；單挑 k=1；組隊／NPC 助戰 k=自身傷害占比（法提瑪／式神／靈寵／傀儡的傷害計入其玩家主人，不歸 other）；<30% 不跳。同一具名對手在每個大境界只觸發 1 次（leapfrogClaimed[境界]），重複時提示【已領取越級頓悟】，不再靜默。\n瓶頸鎖頂：目標等級不得跨大境界；觸及 cap 強制鎖在該境界大圓滿，overflow 轉 breakthroughBonus=min(35, +overflow×2)；達 cap 後請輸入 breakthrough，備齊丹藥／結金丹／降塵丹／化神丹或完成試煉；突破須達該階等級門檻（例如築基 L229、結丹 L458）。\n破境：breakthrough 成功率受根骨、福緣、breakthroughBonus（≤+35%）影響；成功破入新大境界贈 +5 級靈氣灌體緩衝（例 666→671，受 cap 保護）；舊存檔若未落地等級不憑空跳級，登入會自動補齊落後武功。\n百分比推進：主線 w-fanren-xutian +20%、w-fanren-yuanci +25%、w-fanren-hulaoguai +30%；丹藥 結金丹 15%／降塵丹 20%／化神丹、補天丹 25%（受 cap 鎖頂）；p.level=null 預設玩家亦同。\n小幅越級：擊殺高 1–9 級敵人顯示【越級成功】，3–9 級經驗 ×1.5～×2.5；高出 10 級以上改觸發跳級（經驗倍率回 1，由頓悟跳級取代）。首次達 L450 或首次跳級會提示 realm；輸入 guide realm 可重看。",
  ascend: "【飛昇玉簡】\n資格：等級 ≥ L987（化神初期）且完成《小極宮空間裂隙》（w-fanren-jixiao）；ascend check（或 ascend status）列出等級、主線、靈根、資格與缺項；未達時 ascend export 會顯示【飛昇資格未滿】。\nascend export：成功只輸出純 JSON 玉簡（format fanren-ascend-jade）；payload 白名單：level、realm、linggen、bottle、natalSword、treasures、puppets、pets、spiritItems、keptTitle（一等鹿鼎公／星宮客卿優先）、legacyPassive 下界武道真意、legacyMarks（武道金丹→抗魔 +3%、佛道舍利→抗心魔 +3%）；武俠招式／裝備／銀兩僅以 filtered 計數、不進 payload。\nascend verify <json>（或 ascend verify last）驗 HMAC-SHA256，回 OK／FAIL；ascend inspect <json> 查看內容；竄改即 FAIL。\n取得條件：完成 w-fanren-hulaoguai→w-fanren-jixiao，於小極宮空間裂隙（feisheng-rift）取得飛昇玉簡；飛昇後獨立靈界保留化神等級 L987–L1110，武俠資產轉永久被動「下界武道真意（初入靈界神識／體魄 +5%）」並保留 1 個代表稱號。\n驚蟄十二變：人界無法啟動完整變身；輸入 jingzhe（或 驚蟄十二變）會提示【靈氣不足】，真靈古羽／精血殘片安全保存，飛昇靈界（spirit_rich）後解鎖。",
};

Object.assign(HINTS, {
  xiuxian_linggen: "你感應到天地靈氣！可於太南小會測靈壇，或赴東海蓬萊仙島向書中仙應詩啟靈，覺醒五行或異靈根。",
  xiuxian_bottle: "掌天瓶每逢子時凝聚綠液，輸入 bottle drip <靈草> 可將靈草催熟至百年／千年，再輸入 alchemy 開爐煉丹。",
  xiuxian_fabao: "修仙法寶不佔手腳兵器槽！請輸入 fabao equip 放入 6 格輪盤，戰鬥中每回合自動出手一件（fabao use 可手動）；達結丹／元嬰／化神可同時御使 1／2／3 件法寶。",
  xiuxian_deploy: "身外化身與傀儡共用 3 個獨立實體槽（嚴禁重複部署相同單位；五子同心魔以魔匣／魔幡操縱，佔 1 槽，於回合中自行施展五魔合擊）；輸入 deploy 1 天煞魔屍 即可於戰鬥中自動協戰。",
  xiuxian_pet: "神識海可常駐寄宿 2 位輔助殘靈／器靈（純被動、不受傷害），輸入 spirit bind 1 養魂木殘靈 立即生效。",
  xiuxian_realm: "越級單挑擊殺高出 10 級以上強敵可直接跳級（規則見 realm）！觸及境界鎖頂（458／665／986）時，輸入 realm 查看破境任務與丹藥需求。",
  xiuxian_ascend: "你已具備偷渡靈界資格！輸入 ascend check 確認所有可攜帶的修真資產，並輸入 ascend export 產出飛昇玉簡供獨立靈界續作匯入。",
});

export default {
  init(world) {
    this.world = world;
  },
  hints: HINTS,
  HINTS,
  featureData: FEATURES,
  plannedFeatures: PLANNED_FEATURES,

  hint(p, key) {
    if (!p?.isPlayer || p.settings?.hints === false) return;
    if (this.world?.pureLingjie && !String(key).startsWith('lingjie_')) return;
    p.hintsSeen ||= [];
    if (p.hintsSeen.includes(key) || !HINTS[key]) return;
    p.hintsSeen.push(key);
    p.tell(`{HIG}【提示】${HINTS[key]}{NOR}\n`);
  },


  // v129：玩家所在位面（人界／靈界／仙界）；純三界以外回 null。
  planeOf(p) {
    const w = this.world;
    const zone = String(p?.room?.()?.zone || p?.room?.()?.id || '');
    if (zone.startsWith('w-renjie-')) return 'renjie';
    if (zone.startsWith('w-lingjie-')) return 'lingjie';
    if (zone.startsWith('w-xianjie-')) return 'xianjie';
    try {
      const pl = w?.d?.ui?.planeOfPlayer?.(p);
      if (pl) return pl;
    } catch (err) { swallow('guide.planeOf', err); /* 選配 */ }
    const lo = p?.fanren?.lingjie?.origin;
    if (lo === 'renjie') return 'renjie';
    if (lo === 'xian') return 'xianjie';
    if (lo && ['local', 'ascended', 'import'].includes(lo)) return 'lingjie';
    const po = String(p?.origin || '');
    if (po === 'fanren-renjie') return 'renjie';
    if (po === 'fanren-xianjie') return 'xianjie';
    return w?.pureLingjie ? 'lingjie' : null;
  },
  // next 指令（v83）：固定三項——① 主線下一步 ② 最適合等級的未解支線 ③ 下一個可解鎖／未體驗的原版復刻系統
  next(p) {
    if (this.world?.pureLingjie) return this.pureNext(p);
    const w = this.world;
    const power = w.d.skills.power(p);
    if (p.ghost) return ['沿著虛數迴廊往北走，到「復生之門」輸入 out 就能復活。'];
    const tips = [];
    const q = (w.legacyQuestData?.MAIN || [])[p.quests.main.step];
    if (q) tips.push(`① 主線下一步「${q.title}」：${q.desc}（travel quest 自動前往）`);
    else {
      const story = w.d.story?.active(p)[0];
      if (story) {
        const [line, st] = story;
        tips.push(`① 主線／劇情下一步「${line.title}」：${line.steps[st.step]?.desc || ''}`);
      } else tips.push('① 主線下一步：主線已走完，可挑戰星辰試煉塔或完成各地劇情（stories）。');
    }
    const line = this.bestSideStory(p, power);
    if (line) {
      const key = w.d.nav?.worlds?.().find((x) => x.zone === line.zone)?.key;
      const here = p.room()?.zone;
      const roomId = line.giver ? w.d.nav?.spawnRoomOf?.(line.giver) : null;
      const room = roomId ? w.room(roomId) : null;
      const portal = key && here !== line.zone ? `先 portal ${key}，再` : '';
      tips.push(`② 推薦支線《${line.title}》（${w.d.story?.levelsOf?.(line) || line.levels || '?'}）：${w.d.story?.startHint?.(line) || ''}${portal ? `；${portal}` : ''}${room ? ` travel ${room.name}` : ''}`);
    } else {
      const spot = this.trainingSpot(p, power);
      tips.push(`② ${spot || '目前沒有符合等級的未接支線，先練功或輸入 stories 查看劇情。'}`);
    }
    const feat = this.nextFeature(p, power);
    if (feat) tips.push(`③ 原版復刻系統：${feat.name}（${feat.unlocked ? '已解鎖' : `Lv${feat.min}+ 解鎖`}）— ${feat.command}${feat.travel ? `；travel ${feat.travel}` : ''}。輸入 features 看全部。`);
    else tips.push('③ 原版復刻系統：全部已看過，輸入 features 複習。');
    return tips.slice(0, 3);
  },

  // 純三界 next：依玩家所在位面分流（人界六章／靈界六章／仙界前期六章→三大劇情→冥寒事件）。
  pureNext(p) {
    const plane = this.planeOf(p);
    if (plane === 'renjie') return this.renjieNext(p);
    if (plane === 'xianjie') return this.xianjieNext(p);
    const w = this.world;
    const power = w.d.leveling?.levelOf?.(p) ?? w.d.skills.power(p);
    const tips = [];
    const active = w.d.story?.active?.(p) || [];
    if (active.length) {
      const [line, st] = active[0];
      const step = w.d.story.current(line, st);
      const chap = ['第零章', '第一章', '第二章', '第三章', '第四章', '第五章'][['w-lingjie-mortal-path', 'w-lingjie-outer-rise', 'w-lingjie-tianyuan', 'w-lingjie-xuetian-wilds', 'w-lingjie-mojie', 'w-lingjie-fengyuan'].indexOf(line.id)] || '';
      tips.push(`① 主線下一步${chap ? `（${chap}）` : ''}《${line.title}》${step ? `第 ${st.step + 1}/${line.steps.length} 步：${step.desc}` : ''}（quest 看完整進度；travel quest 可自動帶路）`);
    } else {
      const avail = (w.d.story?.available?.(p, true) || []).find(({ line, locked }) => !locked && !(p.quests.linesDone || []).includes(line.id) && !p.quests.lines?.[line.id]);
      if (avail) tips.push(`① 靈界主線下一章《${avail.line.title}》：${w.d.story.startHint(avail.line)}（quest 看六章總覽）`);
      else tips.push('① 靈界六章主線已走完：可探索靈界各大板塊、挑戰真靈與魔界終局（stories 可重看各大主線）。');
    }
    const spots = w.d.service?.huntSpots?.(p, 1) || [];
    const spot = spots[0];
    if (spot) tips.push(`② 練功：Lv${spot.proto.level} ${spot.proto.name}（${spot.room.name}，${spot.dist} 步）；hunt 看更多附近對手，或 dazuo／temper 修練。`);
    else tips.push('② 練功：在所在板塊打坐（dazuo）、淬體（temper）或找妖獸歷練；hunt 看附近對手。');
    const fs = this.pureFeatureList(p);
    const feat = fs.find((f) => f.unlocked && !f.seen) || fs.find((f) => f.unlocked) || fs.find((f) => !f.unlocked);
    if (feat) tips.push(`③ 靈界修練系統：${feat.name}（${feat.unlocked ? '已解鎖' : `Lv${feat.min}+ 解鎖`}）— ${feat.command}。輸入 features 看全部。`);
    return tips.slice(0, 3);
  },

  // 人界 next：只推人界六章主線（RENJIE_MAINLINE）、人界練功與人界系統。
  renjieNext(p) {
    const w = this.world;
    const done = Array.isArray(p?.quests?.renjieDone) ? p.quests.renjieDone : [];
    const lines = p?.quests?.renjieLines && typeof p.quests.renjieLines === 'object' ? p.quests.renjieLines : {};
    const tips = [];
    let chapter = null;
    let activeLine = false;
    for (const ch of RENJIE_MAINLINE) {
      if (done.includes(ch.id)) continue;
      chapter = ch;
      activeLine = !!lines[ch.id];
      break;
    }
    if (chapter) {
      const title = renjieChapterTitle(chapter);
      const hint = chapter.hint || chapter.desc || '';
      tips.push(activeLine
        ? `① 人界主線下一步（${title}）：${hint}（quest 看進度；travel quest 自動帶路）`
        : `① 人界主線下一章（${title}，${chapter.levels}）：${hint}（quest 看六章總覽；travel quest 自動帶路）`);
    } else {
      tips.push('① 人界六章主線已走完：可續探人界 13 區 26 派，或於昆吾山空間節點飛昇裂隙前往靈界。');
    }
    const spots = w.d.service?.huntSpots?.(p, 1) || [];
    const spot = spots[0];
    if (spot) tips.push(`② 練功：Lv${spot.proto.level} ${spot.proto.name}（${spot.room.name}，${spot.dist} 步）；hunt 看更多附近對手，或 dazuo／temper 修練。`);
    else tips.push('② 練功：在所在板塊打坐（dazuo）、淬體（temper）或找妖獸歷練；hunt 看附近對手。');
    const fs = this.planeFeatureList(p, 'renjie');
    const feat = fs.find((f) => f.unlocked && !f.seen) || fs.find((f) => f.unlocked) || fs.find((f) => !f.unlocked);
    if (feat) tips.push(`③ 人界修練系統：${feat.name}（${feat.unlocked ? '已解鎖' : `Lv${feat.min}+ 解鎖`}）— ${feat.command}。輸入 features 看全部。`);
    return tips.slice(0, 3);
  },

  // 仙界 next：前期六章（L2027–L2779）→三大劇情高潮（修羅城／金源仙宮／太歲仙府）→冥寒仙府現世事件。
  xianjieNext(p) {
    const w = this.world;
    const tips = [];
    let early = null;
    try { early = w.d.quest?.xianjieEarlyEnsure?.(p) || w.d.xianstory?.earlyMainlineProgress?.(p) || null; } catch (err) { swallow('guide.xianjieNext', err); early = null; }
    const earlyDone = Array.isArray(p?.quests?.xianEarlyDone) ? p.quests.xianEarlyDone : [];
    const snapshotDone = new Set((early?.chapters || []).filter((c) => c.done).map((c) => c.id));
    const pendingEarly = XIANJIE_EARLY_MAINLINE.find((c) => !earlyDone.includes(c.id) && !snapshotDone.has(c.id)) || null;
    const ch = early?.current || pendingEarly;
    if (ch && !(early?.complete === true && !ch)) {
      const hint = early?.nextStep?.hint || early?.nextHint || ch.hint || '';
      tips.push(`① 仙界前期引導主線 第${ch.chapter}章《${ch.label || ch.name}》（${ch.levels || XIANJIE_EARLY_GROUP.levels}）：${hint}（story 看進度）`);
    } else {
      let groups = null;
      try { groups = w.d.xianstory?.groupProgress?.(p) || null; } catch (err) { swallow('guide.xianjieNext', err); groups = null; }
      let ev = null;
      for (const key of Object.keys(STORY_GROUPS)) {
        const list = groups?.[key]?.events || STORY_EVENTS.filter((e) => e.group === key);
        const next = list.find((e) => !e.done);
        if (next) { ev = next; break; }
      }
      if (ev) {
        const grp = STORY_GROUPS[ev.group] || { name: ev.group };
        tips.push(`① 仙界三大劇情・${grp.name} ${ev.no}《${ev.name}》（${ev.levels}）：${ev.desc || ''}（${w.room(ev.room)?.name || ev.room}；quest 看進度）`);
      } else {
        const mhDone = p?.fanren?.xianjie?.minghan?.events
          || (() => { try { return w.d.lingjie?.minghanState?.(p)?.events || {}; } catch (err) { swallow('guide.xianjieNext', err); return {}; } })();
        const nextMh = MINGHAN_EVENTS.find((e) => !mhDone?.[e.id]);
        if (nextMh) tips.push(`① 仙界冥寒仙府現世 Event 0${nextMh.no}《${nextMh.name}》（${nextMh.levels}）：${nextMh.desc || ''}（${w.room(nextMh.room)?.name || nextMh.room}；quest 看進度）`);
        else tips.push('① 仙界主線已全數走完：三大劇情與冥寒仙府現世皆已完成，可探索仙界 16 區 17 勢力或挑戰天庭終局。');
      }
    }
    const spots = w.d.service?.huntSpots?.(p, 1) || [];
    const spot = spots[0];
    if (spot) tips.push(`② 練功：Lv${spot.proto.level} ${spot.proto.name}（${spot.room.name}，${spot.dist} 步）；hunt 看更多附近對手，或 dazuo／realm 修練。`);
    else tips.push('② 練功：在所在仙域打坐（dazuo）或挑戰附近仙域對手；hunt 看附近對手。');
    const fs = this.planeFeatureList(p, 'xianjie');
    const feat = fs.find((f) => f.unlocked && !f.seen) || fs.find((f) => f.unlocked) || fs.find((f) => !f.unlocked);
    if (feat) tips.push(`③ 仙界修練系統：${feat.name}（${feat.unlocked ? '已解鎖' : `Lv${feat.min}+ 解鎖`}）— ${feat.command}。輸入 features 看全部。`);
    return tips.slice(0, 3);
  },

  planeFeatureList(p, plane = this.planeOf(p)) {
    const power = this.world.d.leveling?.levelOf?.(p) ?? this.world.d.skills.power(p);
    const seen = p.featuresSeen || [];
    const base = plane === 'renjie' ? PURE_RENJIE_FEATURES
      : plane === 'xianjie' ? PURE_XIANJIE_FEATURES : PURE_LINGJIE_FEATURES;
    return base.map((f) => ({
      ...f, implemented: true, unlocked: power >= f.min,
      seen: seen.includes(f.id),
      status: power >= f.min ? '已解鎖' : '未解鎖',
    }));
  },

  pureFeatureList(p) {
    return this.planeFeatureList(p, this.planeOf(p));
  },

  pureFeaturesText(p, arg = '') {
    const plane = this.planeOf(p);
    const label = plane === 'renjie' ? '人界' : plane === 'xianjie' ? '仙界' : '靈界';
    const guideTopic = plane === 'renjie' ? 'guide renjie' : plane === 'xianjie' ? 'guide xianjie' : 'guide lingjie';
    const power = this.world.d.leveling?.levelOf?.(p) ?? this.world.d.skills.power(p);
    const list = this.planeFeatureList(p, plane);
    const q = String(arg || '').trim();
    if (q) {
      const low = q.toLowerCase();
      const f = list.find((x) => x.id === low || x.name.toLowerCase().includes(low) || x.name.includes(q));
      if (!f) return `沒有這個${label}系統代號「${q}」。輸入 features 看${label}修練系統總覽。\n`;
      p.featuresSeen ||= [];
      if (!p.featuresSeen.includes(f.id)) p.featuresSeen.push(f.id);
      return `{HIC}◆ ${f.name} ◆{NOR}\n狀態：${f.unlocked ? '已解鎖' : `未解鎖（需要 Lv${f.min}，目前 Lv${power}）`}\n入口：${f.command}\n地點：${f.where}\n說明：${f.desc}\n`;
    }
    let o = `{HIC}◎ ${label}修練系統總覽（目前 Lv${power}）◎{NOR}\n`;
    for (const f of list) {
      o += `  ${f.seen ? '✔' : '○'} {HIY}${f.name}{NOR}（${f.unlocked ? '已解鎖' : `需 Lv${f.min}`}）\n`;
      o += `      入口：${f.command}｜地點：${f.where}\n      ${f.desc}\n`;
    }
    o += `輸入 features 〈代號〉 看詳情；next 給三個下一步；${guideTopic} 看${label}總覽。\n`;
    return o;
  },

  // 依等級／進度挑最適合的未解支線：min 門檻先過濾，再取等級區間最接近者。
  bestSideStory(p, power) {
    const w = this.world;
    const list = w.d.story?.available?.(p, true) || [];
    const done = new Set(p.quests.linesDone || []);
    const active = new Set(Object.keys(p.quests.lines || {}));
    const cand = list.filter(({ line, locked }) => !locked && line && !done.has(line.id) && !active.has(line.id)
      && power >= (Number(line.min) || 0) - 5);
    if (!cand.length) return null;
    const score = ({ line }) => {
      const nums = (String(line.levels || '').match(/\d+/g) || []).map(Number);
      const lo = Number(line.min) || nums[0] || 0;
      const hi = nums.length ? nums[nums.length - 1] : lo + 20;
      const target = power < lo ? lo : power > hi ? hi : power;
      return Math.abs(target - power) + (power < lo ? 30 : 0) + Math.abs(lo - power) * 0.15;
    };
    return cand.sort((a, b) => score(a) - score(b) || (Number(a.line.min) || 0) - (Number(b.line.min) || 0))[0].line;
  },

  // 下一個可解鎖／尚未體驗的原版復刻系統
  nextFeature(p, power = null) {
    if (this.world?.pureLingjie) {
      const list = this.pureFeatureList(p);
      const unlocked = list.filter((f) => f.unlocked).sort((a, b) => b.min - a.min);
      return unlocked.find((f) => !f.seen) || unlocked[0] || list.find((f) => !f.unlocked) || null;
    }
    const pw = power == null ? this.world.d.skills.power(p) : power;
    const list = this.featureList(p).filter((f) => f.implemented);
    // 優先推薦「剛解鎖、最接近目前實力」的系統（Lv60→式神、Lv100→開鎖、Lv150→改裝、Lv250→古龍）
    const unlocked = list.filter((f) => f.unlocked).sort((a, b) => b.min - a.min);
    if (unlocked.length) return unlocked.find((f) => !f.seen) || unlocked[0];
    const locked = list.filter((f) => !f.unlocked).sort((a, b) => a.min - b.min);
    if (locked.length) return locked[0];
    return list.sort((a, b) => a.min - b.min)[0] || null;
  },

  featureEvidence(p, id) {
    switch (id) {
      case 'sect': return !!(p.sectList?.().length || p.family);
      case 'meridian': return !!(p.meridians && Object.keys(p.meridians).length);
      case 'escort': return !!(p.escortDone || p.escort?.done);
      case 'hubo': return !!(p.huboLearned || p.hubo?.learned);
      case 'shikigami': return !!(p.shikigami?.length || p.shikigamiOwned?.length);
      case 'track': return !!(p.trackDone || p.track?.done);
      case 'jobtree': return !!p.advClass;
      case 'refit': return !!(p.mhTune && Object.keys(p.mhTune).length);
      case 'resonance': return !!p.fatima;
      case 'ranking': return !!p.rankingTitle;
      default: return false;
    }
  },

  featureList(p) {
    if (this.world?.pureLingjie) return this.pureFeatureList(p);
    const power = this.world.d.skills.power(p);
    const seen = p.featuresSeen || [];
    const out = FEATURES.map((f) => ({
      ...f, implemented: true, unlocked: power >= f.min,
      seen: seen.includes(f.id) || this.featureEvidence(p, f.id),
      status: power >= f.min ? '已解鎖' : '未解鎖',
    }));
    for (const f of PLANNED_FEATURES) {
      out.push({ ...f, min: null, travel: null, where: null, command: '（尚未開放）', desc: '規劃中／尚未開放', implemented: false, unlocked: false, seen: false, status: '規劃中／尚未開放' });
    }
    return out;
  },

  // features 指令（v83）：回傳文字；features 〈代號〉 看詳情。
  features(p, arg = '') {
    if (this.world?.pureLingjie) return this.pureFeaturesText(p, arg);
    const w = this.world;
    const power = w.d.skills.power(p);
    const list = this.featureList(p);
    const q = String(arg || '').trim();
    if (q) {
      const low = q.toLowerCase();
      const f = list.find((x) => x.id === low || x.name.toLowerCase().includes(low) || x.name.includes(q));
      if (!f) return `沒有這個系統代號「${q}」。輸入 features 看系統總覽。\n`;
      if (f.implemented) {
        p.featuresSeen ||= [];
        if (!p.featuresSeen.includes(f.id)) p.featuresSeen.push(f.id);
      }
      let o = `{HIC}◆ ${f.name} ◆{NOR}\n狀態：${f.implemented ? (f.unlocked ? '已解鎖' : `未解鎖（需要 Lv${f.min}，目前 Lv${power}，還差 ${Math.max(0, f.min - power)} 級）`) : '規劃中／尚未開放'}\n`;
      if (f.implemented) {
        o += `入口：${f.command}\n地點：${f.where}\n前往：travel ${f.travel}\n說明：${f.desc}\n`;
        if (f.seen) o += '（已看過此系統）\n';
      } else o += '此系統尚未實作，features 不會假裝已開放；目前請先體驗已解鎖系統。\n';
      return o;
    }
    const un = list.filter((f) => f.implemented && f.unlocked);
    const locked = list.filter((f) => f.implemented && !f.unlocked);
    const planned = list.filter((f) => !f.implemented);
    let o = `{HIC}◎ 原版復刻系統總覽（目前 Lv${power}）◎{NOR}\n`;
    o += `{HIG}已解鎖（${un.length}）{NOR}\n`;
    for (const f of un) {
      o += `  ${f.seen ? '✔' : '○'} {HIY}${f.name}{NOR}（Lv${f.min}+）${f.seen ? ' 已看過' : ''}\n`;
      o += `      入口：${f.command}｜travel ${f.travel}（${f.where}）\n      ${f.desc}\n`;
    }
    o += `{YEL}未解鎖（${locked.length}）{NOR}\n`;
    for (const f of locked) {
      o += `  ○ ${f.name}（需 Lv${f.min}，目前 Lv${power}，還差 ${Math.max(0, f.min - power)} 級）｜入口：${f.command}｜travel ${f.travel}\n`;
    }
    o += `{CYN}規劃中／尚未開放（${planned.length}）：${planned.map((f) => f.name).join('、')}{NOR}\n`;
    o += `輸入 features 〈代號〉 看詳情；help guide 看攻略總覽；next 給三個下一步。\n`;
    return o;
  },

  hasDuelGoal(p) {
    const w = this.world;
    const main = (this.world.legacyQuestData?.MAIN || [])[p.quests.main.step];
    if (main?.goal?.type === 'duel' || main?.goal?.type === 'survive') return true;
    for (const [line, st] of w.d.story?.active?.(p) || []) {
      const step = w.d.story.current(line, st);
      if (step?.goal?.type === 'duel' || step?.goal?.type === 'survive') return true;
    }
    return false;
  },

  // v83：依等級／地點／狀態觸發第一次提示（每種一次；set hints off 可關）。
  tick(p) {
    if (!p?.isPlayer || p.settings?.hints === false) return [];
    const w = this.world;
    const room = p.room?.();
    const power = w.d.skills.power(p);
    const sects = p.sectList?.() || [];
    const contrib = Math.max(Number(p.contrib) || 0, ...sects.map((s) => Number(s.contrib) || 0));
    const ctx = {
      power, room, contrib,
      hasSect: !!(sects.length || p.family),
      hasMech: !!p.mech,
      hasFatima: !!p.fatima,
      hasSpar: !!(room?.livings?.().some((l) => l !== p && l.has?.('spar') && !l.isFatima)),
      hasDuelGoal: this.hasDuelGoal(p),
      hasPoem: !!(room?.livings?.().some((l) => l !== p && (l.proto?.poem?.length || l.poem?.length))),
    };
    const fired = [];
    for (const [key, when] of FEATURE_RULES) {
      if (p.hintsSeen?.includes(key)) continue;
      if (!when(ctx)) continue;
      const before = p.hintsSeen?.length || 0;
      this.hint(p, key);
      if ((p.hintsSeen?.length || 0) > before) {
        fired.push(key);
        const fid = key === 'sectContrib' ? 'sect' : key;
        if (FEATURES.some((f) => f.id === fid)) {
          p.featuresSeen ||= [];
          if (!p.featuresSeen.includes(fid)) p.featuresSeen.push(fid);
        }
      }
    }
    return fired;
  },

  enter(p, room) {
    return this.tick(p);
  },

  onCommand(p, cmd) {
    return this.tick(p);
  },

  // 依實力推薦練功地點：主線走到異界篇之後（或實力 25 以上），優先推薦劇情還沒完成的異界
  trainingSpot(p, power) {
    if (this.world?.pureLingjie) {
      const spot = this.world.d.service?.huntSpots?.(p, 1)?.[0];
      return spot ? `以你目前的實力（約 ${power}），適合在「${spot.room.name}」附近的練功點歷練（Lv${spot.proto.level} ${spot.proto.name}）；也可 hunt 查更多對手。` : null;
    }
    const w = this.world;
    const range = (txt) => (String(txt).match(/\d+/g) || []).map(Number);
    const fits = (txt, slack = 0) => {
      const [lo, hi] = range(txt);
      return lo !== undefined && power >= lo - slack && power <= (hi ?? lo) + slack;
    };
    const gap = (t) => {
      const [lo, hi] = range(t);
      return Math.abs((lo + (hi ?? lo)) / 2 - power);
    };
    const done = new Set(p.quests.linesDone || []);
    const active = new Set(Object.keys(p.quests.lines || {}));
    const worlds = w.d.nav?.worlds() || [];
    const allLines = [...(w.d.story?.lines.values() || [])];
    const wantWorld = power >= 25 || p.quests.main.step >= (w.legacyQuestData?.MAIN || []).findIndex((q) => q.id === 'portal');
    if (wantWorld) {
      const pickWorld = worlds
        .filter((x) => fits(x.levels))
        .map((x) => ({
          x,
          // 同一個異界可能有好幾條劇情：挑第一條還沒走過、實力也夠的
          line: allLines.find((l) => l.zone === x.zone && !done.has(l.id) && !active.has(l.id) && power >= (l.min ?? 0) && (!l.levels || fits(l.levels, 10))),
        }))
        .filter(({ line }) => line)
        // 等級區間的中點最接近目前實力的優先
        .sort((a, b) => gap(a.x.levels) - gap(b.x.levels))[0];
      if (pickWorld) {
        const { x, line } = pickWorld;
        return `以你目前的實力（約 ${power}），可以去異界「${x.name.replace(/^異界・/, '')}」：到萬界星門輸入 portal ${x.key}，那裡的劇情線「${line.title}」你還沒走過。`;
      }
    }
    const home = (w.legacyAtlasAreas || []).filter((a) => (a.zone !== 'village' || power < 10) && fits(a.levels)).sort((a, b) => gap(a.levels) - gap(b.levels))[0];
    const z = home && w.zones.get(home.zone);
    if (z) return z.id === 'village' ? `以你目前的實力（約 ${power}），先在星墜村附近練練：村東的野豬、墜落地點的晶化野獸，再到練武場 learn trainer 學基本功。` : `以你目前的實力（約 ${power}），適合去「${z.name}」練功：${home.how}。`;
    const any = wantWorld && worlds.find((x) => fits(x.levels, 10));
    if (any) return `以你目前的實力（約 ${power}），可以去異界「${any.name.replace(/^異界・/, '')}」練功（萬界星門 portal ${any.key}）。`;
    return null;
  },
  // v133：純三界 guide sects（依所在位面顯示該界師門；all／三界 看 65 派總覽；靈界沿用 22 勢力全文）。
  pureSectsText(p, arg = '') {
    const w = this.world;
    const S = w.d.sect;
    const plane = this.planeOf(p);
    const q = String(arg || '').trim();
    if (/^(all|全部|三界|三界64|64|三界65|65|總覽|三界總覽)$/i.test(q)) {
      const worlds = S?.worlds?.() || [];
      const lines = ['{HIY}◎ 三界 65 派師門總覽（人界 26／靈界 22／仙界 17，合計 65 派）◎{NOR}'];
      for (const wg of worlds) {
        lines.push(`{HIY}▸ ${wg.world}（${wg.sects.length} 派｜同一世界可拜 ${wg.limit} 門）{NOR}`);
        for (const s of wg.sects) {
          const r1 = (s.rank1 || []).map((m) => m.name).join('、') || '（無）';
          lines.push(`  ・${s.name}（${s.id}）入門：${r1}｜${s.primaryRoomName || '—'}`);
        }
      }
      lines.push('guide sects〈人界／靈界／仙界〉看單界師門；sect〈世界／門派／師父名〉看詳情。');
      return lines.join('\n') + '\n';
    }
    if (plane === 'lingjie') return `${LINGJIE_HELP_TOPICS.sects}\n`;
    const region = plane === 'renjie' ? RENJIE_WORLD_REGION : XIANJIE_WORLD_REGION;
    const wg = (S?.worlds?.() || []).find((x) => x.world === region);
    if (!wg) return `目前沒有可列出的${plane === 'renjie' ? '人界' : '仙界'}師門。\n`;
    const header = plane === 'renjie'
      ? `{HIY}◎ 凡人修仙傳・人界篇 13 區 ${wg.sects.length} 派師門一覽（同一世界最多拜 ${wg.limit} 門）◎{NOR}`
      : `{HIY}◎ 凡人修仙傳・仙界篇 16 區 ${wg.sects.length} 勢力師門一覽（同一世界最多拜 ${wg.limit} 門）◎{NOR}`;
    const lines = [header];
    for (const s of wg.sects) {
      const r1 = (s.rank1 || []).map((m) => m.name).join('、') || '（無）';
      const r2 = (s.rank2 || []).map((m) => m.name).join('、') || '（無）';
      lines.push(`  ・${s.name}（${s.id}）入門：${r1} → 掌門：${r2}｜${s.primaryRoomName || '—'}`);
    }
    lines.push(`guide sects all 看三界 65 派總覽；sect〈門派或師父名〉看詳情；guide ${plane === 'renjie' ? 'renjie' : 'xianjie'} 看本界總覽。`);
    return lines.join('\n') + '\n';
  },

  // v133：guide renjie（人界 13 區／26 派／六章主線）。
  renjieTopic() {
    const zoneLines = RENJIE_ZONE_META.map((z) => `  ${z.no}. ${z.name}（${z.levels}，${z.rooms} 房）`).join('\n');
    const sectLines = RENJIE_SECTS.map((s) => `  ・${s.name}（${s.id}）掌門 ${s.leader}｜${s.region}`).join('\n');
    const mainLines = RENJIE_MAINLINE.map((c) => `  ${renjieChapterTitle(c)}（${c.levels}）：${c.hint || c.desc}`).join('\n');
    return `{HIY}◎ 《凡人修仙傳・人界篇》人界 13 區 26 派・六章主線 ◎{NOR}
【疆域】13 大板塊 {STAT:rj_rooms} 房（2D 羅盤）：
${zoneLines}
【師門】人界 26 派（同一世界最多可拜入 ${RENJIE_SECT_SLOTS} 門；靈界 ${LINGJIE_SECT_SLOTS} 門、仙界 ${XIANJIE_SECT_SLOTS} 門，三界合計最多 ${SANJIE_TOTAL_SECT_SLOTS} 門）：
${sectLines}
【六章主線（L1–L1110）】
${mainLines}
【人界特色系統與副本】
  ・人界靈寵：8 大原著靈寵可啟用出戰觸發主動神通，飛昇後轉為常駐被動／洞府護法（pet｜pet active <靈寵>｜cave guard pet <靈寵>｜guide pet）。
  ・墜魔谷副本劇情：於墜魔谷古市向「南隴侯」打聽「墜魔谷／血焰」，歷經血焰被囚、分魂奪舍蒼坤、釣魚布局、兩隊入谷與主魂奪舍南隴侯終戰，得【九曲靈參（芝仙之軀）】。
  ・十級妖獸化身＆圭靈傀儡：完成 avatar refine 曲魂 後，擊殺掌門或十級妖獸（木魁、獅禽獸、圭靈等）皆可 avatar capture 煉成化身；墜魔谷深礦之圭靈可 puppet recruit 圭靈 直接收為重甲傀儡；九曲靈參可 avatar refine 芝仙 操縱修煉反哺修為（avatar cultivate）。
【指令】guide sects 看人界 26 派師門｜guide pet 看人界靈寵｜guide puppet 看化身與傀儡｜guide xianjie 看仙界｜guide lingjie 看靈界｜quest 看進度｜travel quest 自動帶路｜bai〈師尊〉拜師。
`;
  },

  // v129：guide xianjie（仙界 16 區／17 派／無常盟／前期六章與三大劇情）。
  xianjieTopic() {
    const regionLines = XIANJIE_REGIONS.map((r) => `  ${r.zoneNo}. ${r.name}（${r.levels}，${r.rooms} 房）`).join('\n');
    const sectLines = XIANJIE_SECTS.map((s) => `  ・${s.name}（${s.id}）${s.joinNote || `L${s.minLevel} 入門`}`).join('\n');
    const earlyLines = XIANJIE_EARLY_MAINLINE.map((c) => `  第${c.chapter}章《${c.label || c.name}》（${c.levels}）：${c.hint || c.desc || ''}`).join('\n');
    const storyLines = Object.values(STORY_GROUPS).map((g) => {
      const evs = STORY_EVENTS.filter((e) => e.group === g.key);
      return `  ・${g.name}（${g.levels}，${evs.length} 事件）：${g.desc}｜${evs.map((e) => e.name).join('、')}`;
    }).join('\n');
    const mhLines = MINGHAN_EVENTS.map((e) => `  Event 0${e.no}《${e.name}》（${e.levels}）`).join('\n');
    return `{HIY}◎ 《凡人修仙傳・仙界篇》仙界 16 區 17 勢力・無常盟・前期六章與三大劇情 ◎{NOR}
【疆域】16 大仙界板塊 {STAT:xj_rooms} 房（中土為心、六環繞仙域、五異界秘境、天庭終局）：
${regionLines}
【師門】仙界 ${XIANJIE_SECT_COUNT} 勢力（同一世界最多可拜 ${XIANJIE_SECT_SLOTS} 門；無常盟 xian-wuchang 可持面具兼修）：
${sectLines}
【前期六章（${XIANJIE_EARLY_GROUP.levels}）】
${earlyLines}
【三大劇情高潮】
${storyLines}
【冥寒仙府現世九事件】
${mhLines}
【指令】guide sects 看仙界 17 勢力師門｜guide renjie 看人界｜guide lingjie 看靈界｜lingjie xianjie 看仙界狀態｜quest 看主線進度。
`;
  },

  sanjieTopicText(key) {
    if (key === 'fabao') {
      return `{HIY}◎ 三界法寶導引（本命飛劍・六格輪盤・自動御使） ◎{NOR}
【本命法寶・青竹蜂雲劍（72 口）】
  ・溫養：輸入 fabao temper（或於法寶面板點擊「溫養」），亦與體修《百脈煉寶訣》（L459+ 淬體）連動同步溫養（百脈煉寶上限 9 層）。
  ・解鎖：劍陣溫養達 3 層解鎖【大庚劍陣】；達 5 層解鎖【辟邪神雷】（對魔修與五子同心魔傷害 +40%）。
  ・第二本命槽：大乘期（L1688+）可於第二本命槽溫養玄天靈寶（fabao natal <法寶>）。
【六格法寶輪盤與同時御使上限】
  ・結丹期（L459+）：同時御使 1 件｜元嬰期（L666+）：2 件｜化神～合體（L987+）：3 件｜大乘（L1688+）：4 寶連攜。
  ・裝卸指令：fabao equip [1-6] <法寶>｜fabao unequip <法寶>｜fabao list。
【自動御使順序】
  ・輸入 fabao auto on|off 開關自動輪轉；fabao auto 虛天鼎,風雷翅（或 1,2,3）指定出招順序。
【三界核心古寶／靈寶／仙器取得地點】
  ・人界：虛天鼎（亂星海・虛天殿）、風雷翅（大晉・萬妖谷／慕蘭戰場）、元磁神山（內星海・天星聖山）、乾藍冰焰（虛天殿・冰火道）。
  ・靈界：玄天斬靈劍（混沌萬靈榜／地淵與魔劫主線）、山河珠（天淵城／雷鳴大陸）、平天尺（風元／血天大陸）、元合五極山（五山合一 refine fabao）。
  ・仙界：時間法則仙器（中土／北寒／冥寒仙府／九元觀／天庭終局線）與無常盟拍賣會壓軸競拍（mask auction）。
【常用指令】fabao｜fabao temper｜fabao equip｜fabao unequip｜fabao auto on|off｜body（百脈煉寶）。
`;
    }
    if (key === 'partner') {
      return `{HIY}◎ 三界雙修導引（《顛鳳培元功》＆《引龍訣》＆《涅磐聖靈大法》・道侶同步成長・穿戴裝備） ◎{NOR}
【三門雙修心法與玉簡取得】
  ・《顛鳳培元功》（練氣初期 L20+，partner learn）：嘉元城墨府、太南谷口、太南小會坊市（ask 玉簡掮客・老七 about 玉簡）、燕家堡外圍、合歡宗顛鳳秘殿或萬寶樓取得。
  ・《引龍訣》（築基初期 L230+，partner learn yinlong）：雲露老魔／合歡老魔掉落，或黑煞暗市掌櫃／大晉坊市掌櫃購買；打坐與雙修轉化 +20%～+35%，與顛鳳協同觸發【龍鳳和鳴】。
  ・《涅磐聖靈大法》（化神初期 L987+，partner learn niepan）：葉家天鳳真血秘術，可改易體質、激發潛能並獲【不死火鳳・涅槃重生】（冷卻 180 秒）；至天淵葉家飛昇別苑 ask 葉穎 about 涅磐聖靈大法（L987+ 或已結侶），或擊敗涅槃始祖／葉家大長老掉落、天淵拍賣會主事／百造兵甲閣掌櫃購買。三法齊修觸發【三法涅槃・鳳鳴九天】。
  ・修成《顛鳳培元功》後即可開啟一階・芥子空間（L20+），收錄墨彩環、墨玉珠、墨鳳舞或燕如嫣後立即體驗雙修與空間安置。
【五重功力反哺表】
  ・第 1 重・培元固本・練氣（L20+）：反哺 6%
  ・第 2 重・陰陽合鳴・築基（L230+）：反哺 12%（特殊體質 ×1.25–1.45 倍率開始生效）
  ・第 3 重・金丹共鳴・金丹（L459+）：反哺 18%
  ・第 4 重・顛鳳涅槃・元嬰（L666+）：反哺 25%
  ・第 5 重・道侶圓滿・化神（L987+）：反哺 35%（後備欄光環額外 ×1.30）
【三界可收錄女修池】
  ・人界：涵蓋慕沛靈、南宮婉、紫靈、梅凝、銀月、元瑤、墨府三嬌等；已收錄道侶隨主人飛昇靈／仙界後可一路同步突破至 L4599。
  ・靈界：涵蓋忘情訣、大乘冰魄、魔道、鬼道、修羅蛛、空魚族，並新增魔界三大始祖之一【寶花始祖】（玄天靈域・幻日大法／落日真焰／憐花指／移星換月／玄天靈域；先收分身可原地升級），詳見 partner styles。
  ・仙界（冥寒仙府與仙界劇情線解鎖）：依對應劇情事件旗標開放收錄。
【隨行位 vs 後備欄差異】
  ・隨行出戰位（上限 5 人，partner active <女角>）：100% 反哺加成、於房間內實體化跟隨與點擊檢視、不會被 kill 誤傷、穿戴裝備直接提供協戰攻防加成。
  ・後備欄（partner bench <女角>）：不佔出戰位，提供 30% 背景被動加成；切換後已穿裝備保留在該道侶身上不遺失。
【洞府／芥子空間雙修修煉（類淬體 temper）】
  ・場地：須進入自家洞府（cave return；三階 ×1.10/×1.25/×1.40，閉關室／靈藥圃／靈泉／歲月塔額外 +0.15）或隨身空間（pocket enter；芥子/花枝/掌天 ×1.10/×1.25/×1.45，暖翠花軒／歲月聚靈塔額外 +0.15）。
  ・消耗：默認耗少量靈石，或指定養元丹藥（回氣丹／凝元丹／回靈丹／培元丹／靈元丹，絕不誤吃裝備與任務物）。
  ・收益：修為精進、基本與特殊功夫經驗點數、丹田內力溫養、道侶共修次數與雙修契合境界（初試雲雨→道果同參，打坐轉化最高 +10%），並呈現古典雙修互動敘述與道侶專屬對白。
【道侶裝備規則】
  ・支援武器／身甲／頭冠／靴履／護手／飾品 6 槽，穿戴門檻依道侶當前同步等級對應境界判定。
  ・指令：partner equip <道侶> <裝備>｜partner unequip <道侶> <部位|all>｜partner inspect <道侶>。
【常用指令】partner｜partner learn [yinlong|niepan]｜shuangxiu [道侶] [丹藥]｜partner practice [道侶]｜dualcult <女角>｜partner active/bench <女角>｜partner styles｜partner equip/unequip。
`;
    }
    if (key === 'pet' || key === 'renjie-pet') {
      return `{HIY}◎ 人界靈寵與跨界靈獸完整導引（啟用教學・主動神通・神識海分工） ◎{NOR}
【人界靈寵三步驟啟用教學】
  1. 收服解鎖：達境界門檻或持有對應靈寵卵時自動收錄，亦可輸入 pet tame <靈寵名> 主動收服。
  2. 啟用出戰：輸入 pet active <靈寵名>（如 pet active 血玉蜘蛛），將該靈寵設為當前出戰靈寵；未啟用前不會觸發主動神通與 1.08× 出戰協同！
  3. 實戰與休整：出戰靈寵每回合攻擊有機率觸發專屬主動神通；輸入 pet rest（或 pet renjie rest）可暫時休整，pet 查看全部靈寵與狀態。
【人界 8 大原著靈寵詳表】
  ・血玉蜘蛛（L400+ 或 血玉蜘蛛卵｜亂星海拍賣會／虛天殿前置）
    被動：吐出「血玉寒絲」破禁定身（對鬼物減傷 8%）｜神通【血玉寒絲】：額外傷害並有機率定身破禁 1 回合。
  ・噬金蟲（L450+｜亂星海魁星島古修遺物孵育）
    被動：吞噬敵方法寶靈光與護盾｜神通【萬蟲噬盾】：無視防禦的穿透真傷。
  ・啼魂獸（L550+｜亂星海秘市／鬼霧事件覺醒）
    被動：對玄骨、王蟬、元剎分魂、血焰等鬼道陰魂享 1.5× 神魂克制｜神通【啼魂攝魄】：對鬼道陰魂額外暴漲。
  ・六翼霜蚣（L750+ 或 六翼霜蚣卵｜大晉北極冰原／小極宮秘境）
    被動：對鬼物減傷 8%，並強化五色寒焰共鳴｜神通【六翼寒煞】：寒傷並遲滯敵方行動 1 回合。
  ・銀月（L860+｜黃楓谷古寶／慕蘭大戰覺醒）
    被動：附身主角法寶提升全技能威力 +15%，墜魔谷／昆吾山隱藏引路｜神通【銀月狼影】：額外傷害並反哺內力。
  ・鐵火蟻（L260+ 或 鐵火蟻卵｜越國血色禁地墨蛟掉落）
    被動：群蟻啃蝕法甲並附穿透灼傷｜神通【蟻群焚甲】：群蟻撲咬造成穿透灼傷。
  ・金背妖螳（L500+ 或 金背妖螳卵｜亂星海外星海火蛟王掉落）
    被動：高速雙鐮連斬破敵護體靈光｜神通【金鐮連斬】：雙鐮兩段疾斬。
  ・冰魄寒蟬（L780+ 或 冰魄寒蟬卵｜大晉北極冰原狼王掉落）
    被動：寒音震鳴遲滯敵身 1 回合｜神通【寒蟬鳴霜】：寒音覆霜並遲滯敵方 1 回合。
  ※ 每收錄 1 隻人界靈寵額外 +3% 攻擊加成，人界未飛昇前啟用出戰再享 ×1.08 協同增傷！
【飛昇後轉型：常駐被動／洞府護法】
  ・飛昇至靈界／仙界，或啟用靈／仙界主戰靈寵期間，人界靈寵不再與靈仙靈寵雙重出擊，也不再疊加 ×1.08 出戰協同與同名啼魂獸雙重克制；
  ・圖鑑收集被動（每隻 +3%、銀月 +15% 等）永久保留為常駐被動；
  ・可輸入 cave guard pet <人界靈寵名> [房間代號] 派駐為洞府護法（洞主八成等級、每隻護法另增靈脈打坐 +2%（上限 +6%）、禁制 +20、大陣 +25），cave unguard <名> 撤回。
【三套靈寵系統分工】
  ・人界靈寵（本頁）：pet｜pet active <名>｜pet tame <名>｜pet status <名>｜pet rest｜cave guard pet <名> [房]（圖形面板「傀儡／化身」與「洞府」頁皆有快捷按鈕）。
  ・靈／仙界跨界化形靈寵（精炎火鳥／噬金蟲王／啼魂獸／六翼霜蚣／豹麟獸／六極化身）：pet equip／feed／evolve。
  ・神識海寄宿殘靈（養魂木／大衍神君神念／銀月分魂等）：spirit bind <1|2> <殘靈>。
`;
    }
    if (key === 'puppet' || key === 'quhun') {
      return `{HIY}◎ 三界傀儡與身外化身導引（五槽同步・十級妖獸煉化・芝仙操縱修煉） ◎{NOR}
【五槽部署與唯一性規則】
  ・共 5 個獨立槽位，同一型號傀儡不可重複佔兩槽；所有已部署傀儡／化身隨主人同步成長（effectiveLevel），HP 與攻防等比縮放，絕不因飛昇過氣。
  ・房間實體化：出場傀儡／化身跟隨移動，於 look 與房間人物區顯示名稱，點擊可查看屬性，kill 自動略過己方單位。
【攻伐／替劫模式與陣型】
  ・攻伐（預設）：全力出擊（五子同心魔於回合中自行施展五魔合擊）。
  ・替劫：降為七成輸出並以傀儡／化身獨立 HP 代主人承受傷害。
  ・魔晶傀儡陣型：lingjie abyss formation <重斬|盾牆>（重斬 +10% 傷／盾牆 -12% 承傷）。
【十級妖獸化身、圭靈直收傀儡與芝仙化身】
  ・十級妖獸皆可煉化身：完成 avatar refine 曲魂 後，擊殺掌門或任何十級妖獸（木魁、獅禽獸、圭靈、金蛟王、冰鳳等），即可 avatar capture <名> 煉成身外化身！
  ・圭靈（直接收為傀儡）：墜魔谷深礦的土屬性十級玄岩龜妖獸，L666+ 前往輸入 puppet recruit 圭靈 可直接收為重甲傀儡（deploy <1-5> 圭靈，常駐減傷 18%＋硬扛 30%–40% 傷害）。
  ・芝仙化身（操縱修煉）：擊敗墜魔谷木魁或完成墜魔谷副本劇情獲得【九曲靈參（芝仙之軀）】，執行 avatar refine 芝仙 煉成身外化身；擁有時打坐修為 +25%（部署時 +35%），並可用 avatar cultivate 操縱修煉反哺內力／潛能／經驗！
【傀儡裝備穿脫與 HP 恢復三途徑】
  ・給裝備：puppet equip <槽|名> <裝備>｜卸裝備：puppet unequip <槽|名> <部位|all>（支援武器＋身甲＋頭冠＋靴履＋護手＋飾品 6 槽；收回 recall 時裝備自動退回背包，0 吞裝）。
  ・恢復 HP：① 脫戰自然緩回（每心跳 8%）；② 安全區／打坐快速修復（20%）；③ 主動修復 puppet repair <槽|名|all>（或 avatar heal）。
【曲魂 4 階進化表（輸入 quhun／quhun upgrade）】
  ・第 1 階【曲魂・凡軀鐵屍】（L1+，1.0×）：技能【七玄鐵拳】，主動承傷 30%。
  ・第 2 階【血煉曲魂・血煉築基】（L250+，1.25×）：解鎖【血煞重擊】。
  ・第 3 階【玄骨煞妖曲魂・玄骨煞妖】（L500+，1.55×）：需《玄陰煉屍秘卷》＋煞妖丹＋玄陰鬼火；解鎖【玄陰鬼爪／修羅鬼火盾／玄魂替死】。
  ・第 4 階【血煞魔屍曲魂・血煞元嬰】（L750+，1.90×）：解鎖【大衍傀儡陣紋／血煞魔威】。
【全三界傀儡進階路線圖】
  ・人界：曲魂（4 階進化）→ 大衍古傀 → 銀罡傀儡／天煞魔屍／五子同心魔（操縱類實體，以魔匣／魔幡／煉魔圖譜祭煉，不是技能書）／圭靈（玄岩龜重甲傀儡）。
  ・靈界：魔晶傀儡（重斬／盾牆陣型）→ 蟹道人（偽仙傀儡）。
  ・仙界：金仙傀儡／聖傀門高階仙傀（北寒・聖傀門／冥寒仙府 Event 06）。
【神識海被動】寄宿「大衍神君神念碎片」（spirit bind）可令五槽傀儡攻防額外 +15%。
`;
    }
    return '';
  },

  // ---------- v100：修仙主題導引、首次情境提示、aura 橫幅 ----------
  topic(p, arg) {
    const raw = String(arg || '').trim();
    if (!raw) return null;
    const low = raw.toLowerCase();
    const w = this.world;
    const alias = { spirit: 'pet', '靈獸': 'pet', '神識海': 'spirit', '修仙': 'xiuxian', '靈根': 'linggen', '掌天瓶': 'bottle', '法寶': 'fabao', '法宝': 'fabao', '化身': 'deploy', '傀儡': 'puppet', '曲魂': 'quhun', '雙修': 'partner', '双修': 'partner', '道侶': 'partner', '道侣': 'partner', '境界': 'realm', '飛昇': 'ascend' };
    // 依角色進度顯示的修煉指引（三界通用）。
    if (/^(wuzi|五子|五子同心魔|五色寒焰|五色冰焰|寒焰|寒焰魔陣)$/i.test(low)) return w.d.flame?.wuziGuide?.(p) || null;
    if (/^(yuanci|元磁|元磁神光)$/i.test(low)) return w.d.lingjie?.yuanciText?.(p) || null;
    if (w?.pureLingjie) {
      // v129：純三界先處理位面專屬主題（guide renjie／xianjie 與依位面切換的 guide sects）。
      if (/^(sects|sect|師門|師門一覽|勢力|势力)$/i.test(low) || /^(sects|師門|勢力)\s+/i.test(raw)) {
        this.checkHints?.(p);
        return this.pureSectsText(p, raw.replace(/^\S+\s*/, ''));
      }
      if (/^(renjie|人界|人界篇)$/i.test(low)) { this.checkHints?.(p); return this.renjieTopic(p); }
      if (/^(xianjie|仙界|仙界篇)$/i.test(low)) { this.checkHints?.(p); return this.xianjieTopic(p); }
      if (/^(fabao|法寶|法宝|本命法寶|本命法宝|輪盤|轮盘)$/i.test(low)) { this.checkHints?.(p); return this.sanjieTopicText('fabao'); }
      if (/^(partner|雙修|双修|道侶|道侣|女修|顛鳳|颠凤)$/i.test(low)) { this.checkHints?.(p); return this.sanjieTopicText('partner'); }
      if (/^(pet|pets|靈寵|灵宠|人界靈寵|人界灵宠|靈獸|灵兽)$/i.test(low)) { this.checkHints?.(p); return this.sanjieTopicText('pet'); }
      if (/^(puppet|傀儡|操縱實體|人偶)$/i.test(low)) { this.checkHints?.(p); return this.sanjieTopicText('puppet'); }
      if (/^(quhun|曲魂)$/i.test(low)) { this.checkHints?.(p); return this.sanjieTopicText('quhun'); }
    }
    const lkey = LINGJIE_TOPIC_ALIASES[raw] || LINGJIE_TOPIC_ALIASES[low] || (LINGJIE_HELP_TOPICS[low] ? low : null);
    if (lkey && LINGJIE_HELP_TOPICS[lkey]) {
      this.checkHints(p);
      return LINGJIE_HELP_TOPICS[lkey] + '\n';
    }
    if (w?.pureLingjie) {
      const plane = this.planeOf(p);
      const planeLabel = plane === 'renjie' ? '人界' : plane === 'xianjie' ? '仙界' : '靈界';
      if (/^(features|功能|系統總覽|feature)$/i.test(low)) return this.pureFeaturesText(p);
      if (/^(next|下一步)$/i.test(low)) return this.pureNext(p).join('\n');
      if (/^(realm|境界)$/i.test(low)) return `【${planeLabel}境界】\n${w.d.leveling?.statusText?.(p) || ''}\n（完整數值：realm；法體雙修：body；破境：breakthrough）\n`;
      if (/^(aura|靈氣|灵气|權限|权限)$/i.test(low)) {
        if (plane === 'renjie') return '【人界靈氣】\n凡人界 aura＝mortal_thin（靈氣稀薄但完整修仙）：靈根、掌天瓶、法寶輪盤與五槽化身可用；完整《驚蟄十二變》須飛昇靈界後啟用。\n（即時狀態：realm aura；查看境界：realm；法體雙修：body）\n';
        if (plane === 'xianjie') return '【仙界靈氣】\n仙界 aura＝xian_qi（仙靈之氣）：真仙至道祖五階、仙元石、仙器與無常盟暗網全面開啟。\n（即時狀態：realm aura；查看境界：realm；主線：quest）\n';
        return '【靈界靈氣】\n靈界八板塊靈氣充盈，aura＝spirit_rich（靈界淨土）：靈根吸納、掌天瓶、法寶輪盤、傀儡、靈獸神識海與完整《驚蟄十二變》全面開啟。\n（即時狀態：realm aura；查看境界：realm；法體雙修：body）\n';
      }
      if (/^(deploy|化身)$/i.test(low)) return this.sanjieTopicText('puppet');
      p?.tell?.('{CYN}（未知主題；三界版可用：guide renjie／xianjie／lingjie／sects／pet／fabao／wuzi／yuanci／partner／puppet／quhun／features／next／realm／aura／deploy；靈界續作另見 jingzhe／wash／maliang）{NOR}\n');
      return null;
    }
    const key = XIUXIAN_TOPICS[low] ? low : (alias[raw] || alias[low] || low);
    if (XIUXIAN_TOPICS[key]) {
      this.checkHints(p);
      return XIUXIAN_TOPICS[key] + '\n';
    }
    this.world?.d?.service?.guide?.(p);
    p.tell?.('{CYN}（未知主題；修仙新功能可輸入 guide xiuxian，或 guide linggen／bottle／fabao／deploy／pet／aura／realm／ascend。靈界續作可輸入 guide lingjie／sects／jingzhe／wash／maliang。）{NOR}\n');
    return null;
  },

  auraBanner(aura) {
    switch (aura) {
      case 'mortal_wuxia': return '【此界靈氣微弱】修仙法寶輪盤與化身傀儡暫時封印，回歸純武俠招式對決。';
      case 'xiuzhen_hybrid': return '【丹武／高武靈氣界】武學、先天神通與修仙法寶、3 槽化身傀儡全面互通！';
      case 'pili_high_martial': return '【丹武／高武靈氣界】苦境高武先天：武學、先天神通與修仙法寶、3 槽化身傀儡全面互通！';
      case 'mortal_thin': return '【凡人修仙人界】開放靈根、掌天瓶、法寶輪盤與化神飛昇；完整《驚蟄十二變》須飛昇靈界方能啟用。';
      case 'spirit_rich': return '【靈界淨土】靈氣充盈，修仙法寶、化身傀儡與完整《驚蟄十二變》全面解鎖！';
      default: return '【靈氣界】' + (aura || '未知') + '：請輸入 realm aura 查看權限。';
    }
  },

  // 進入房間：跨 aura 顯示非一次性橫幅；並檢查首次情境提示。
  // （單機版開局第一間房不播橫幅，避免蓋掉唯一的「現在就做」。）
  onEnterRoom(l, target) {
    if (!l?.isPlayer || !target) return [];
    const w = this.world;
    const aura = w.zones.get(target.anchorZone || target.zone)?.aura || 'mortal_wuxia';
    if (l.lastAura === undefined && w.pureLingjie) l.lastAura = aura;
    if (l.lastAura !== aura) {
      l.lastAura = aura;
      l.tell?.('{HIC}' + this.auraBanner(aura) + '{NOR}\n');
    }
    return this.checkHints(l);
  },

  // 依目前等級／房間／背包／狀態補發一次性新功能提示；guide/help 可重看。
  checkHints(p) {
    if (!p?.isPlayer || p.settings?.hints === false) return [];
    if (this.world?.pureLingjie) return [];
    const w = this.world;
    const fired = [];
    const fire = (key, ok) => {
      if (!ok) return;
      const before = p.hintsSeen?.length || 0;
      this.hint(p, key);
      if ((p.hintsSeen?.length || 0) > before) fired.push(key);
    };
    const room = p.room?.();
    const f = p.fanren || {};
    let level = Number.isFinite(Number(p.level)) ? Number(p.level) : null;
    if (level == null) {
      try { level = w.d.leveling?.levelOf?.(p) ?? w.d.fanren?.levelOf?.(p) ?? w.d.skills.power(p); } catch (err) { swallow('guide.checkHints', err); level = w.d.skills.power(p); }
    }
    const done = new Set(p.quests?.linesDone || p.quests?.done || []);
    fire('xiuxian_linggen', ['w-fanren-human/tainan-market', 'w-xiuzhen/penglai'].includes(room?.id));
    fire('xiuxian_bottle', room?.zone === 'w-fanren-human');
    fire('xiuxian_fabao', !!(f.fabao && ((f.fabao.wheel?.length || 0) > 0 || (f.fabao.owned?.length || 0) > 0 || (f.fabao.natal?.temper || 0) > 0)));
    fire('xiuxian_deploy', !!(Array.isArray(f.slots) && f.slots.some(Boolean)));
    fire('xiuxian_pet', !!(f.pets && (f.pets.active || (f.pets.sea?.length || 0) > 0)));
    const claimed = Object.values(p.leapfrogClaimed || {}).some((a) => Array.isArray(a) && a.length > 0);
    fire('xiuxian_realm', (Number.isFinite(level) && level >= 450) || claimed);
    fire('xiuxian_ascend', (Number.isFinite(level) && level >= 987) || done.has('w-fanren-jixiao'));
    return fired;
  },
};
