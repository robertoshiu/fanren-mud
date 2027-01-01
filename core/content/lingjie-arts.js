// 《凡人修仙傳・靈界篇》v2.5 原味武功表：獨立於人界 fanren-arts.js。
// 每個靈界門派、種族、分支與要角只使用本表指派給自己的絕學；嚴格禁止跨族共用。
// 只有青元宮（韓立一脈）、太一門、小極宮、大衍神宗、天魔宗可繼承同名本脈人界武學，
// 且各自由單一門派專屬持有，不再配給其他靈界門派、妖獸或 NPC。
import { WUZI_PUPPET_TOME } from './wuzi-tome.js';
// 本傳人界同名本脈武學：只允許下方 owner 使用，其他靈界勢力完全不得共享。
export const LINGJIE_INHERITED_ARTS = Object.freeze({
  'qingyuan-jianjue': { owner: 'lj-qingyuan', label: '青元宮（韓立一脈）' },
  'bixie-shenlei': { owner: 'lj-qingyuan', label: '青元宮（韓立一脈）' },
  'dageng-jianzhen': { owner: 'lj-qingyuan', label: '青元宮（韓立一脈）' },
  'taiyi-chunyang': { owner: 'lj-taiyi', label: '靈界太一門' },
  'hansui-xuanbing': { owner: 'lj-xiaoji', label: '靈界小極宮' },
  'dayan-jue': { owner: 'lj-dayan', label: '靈界大衍神宗' },
  'fansheng-zhenmo': { owner: 'lj-tianmo', label: '靈界天魔宗' },
});

// 七門本脈繼承武學的靈界專屬定義（完全自給自足，不 import 人界 fanren-arts.js）。
// 名稱與招式沿用本脈傳承，family/owner 一律改綁靈界專屬門派；青元三術只歸青元宮。
const INHERITED_SOURCE = {
  'qingyuan-jianjue': { name: '青元劍訣', cat: 'sword', moves: ['護體劍盾', '劍影分光術', '青元劍芒'], desc: '青元宮（韓立一脈）與黃楓谷同源劍訣：四層凝護體劍盾、六層施劍影分光術、高深處斬出青元劍芒。' },
  'bixie-shenlei': { name: '辟邪神雷', cat: 'spells', moves: ['辟邪雷球', '金弧電網'], desc: '青竹蜂雲劍所蘊至陽神雷，催動時化作辟邪雷球或金弧電網辟除邪魔；靈界只由青元宮一脈繼承。' },
  'dageng-jianzhen': { name: '大庚劍陣', cat: 'sword', moves: ['金色劍絲', '青蓮劍陣'], desc: '青元宮以七十二口青竹蜂雲劍布成的殺陣，庚金生金色劍絲，劍陣展開化作青蓮劍陣；不再配給他勢力。' },
  'taiyi-chunyang': { name: '太一純陽訣', cat: 'spells', moves: ['純陽貫日', '太一焚天'], desc: '靈界太一門至陽神通，純陽法光如烈日當空，邪祟辟易。' },
  'hansui-xuanbing': { name: '寒髓玄冰訣', cat: 'spells', moves: ['玄冰封天', '寒髓貫脈'], desc: '靈界小極宮極寒冰系法術，寒氣凝髓而出，未至已凍徹骨髓。' },
  'dayan-jue': { name: '大衍決', cat: 'force', moves: ['寄神術', '神念化劍'], desc: '大衍神君所創分魂神識秘法，核心戰技為分魂寄神術與神念化劍壓制敵魂，並為千竹傀儡御神之基。' },
  'fansheng-zhenmo': { name: '梵聖真魔功', cat: 'force', moves: ['梵聖法相', '梵聖魔火'], desc: '靈界天魔宗鎮派煉體核心心法，凝梵聖法相與梵聖魔火淬體生威；不外傳涅槃、血骨或元魘。' },
};

// [id, 名稱, 類別, 歸屬, 招式1, 招式2, 描述, 絕招1, 絕招2]
// 每門藝術都有獨立 id 與專屬歸屬；招式欄位為 art 名稱的兩個絕招。
const ART_SPECS = [
  // 風元人族外城與四宗分脈
  ['tianyuan-yinqi-jian', '天淵引氣劍', 'sword', 'lj-tianyuan-outer', '天淵引氣斬', '引氣開脈', '天淵外門引氣入劍的入門劍法，不求奇詭，只求氣脈綿長、根基穩固。'],
  ['taiyi-chunyang-jian', '太一純陽劍', 'sword', 'lj-taiyi', '純陽劍氣', '太一貫日', '靈界太一門純陽金火劍氣，劍身如日輪初升，破邪而不失中正。'],
  ['xiaoji-bingfeng-jue', '小極冰鳳訣', 'spells', 'lj-xiaoji', '冰鳳寒息', '冰鳳封天', '小極宮以寒髓靈氣凝出冰鳳的法術，寒息所過，靈力與血氣俱凝。'],
  ['qianzhu-kuilei-shu', '千竹傀儡術', 'spells', 'lj-dayan', '千竹成陣', '萬絲操傀', '大衍神宗以神識分絲馭傀儡的秘術，竹絲如網，進退皆由心念。'],
  ['tianmo-shanti-jue', '天魔煞體訣', 'unarmed', 'lj-tianmo', '天魔煞掌', '魔煞煉體', '靈界天魔宗以煞氣煉體、以魔意催拳的體修功法，與梵聖真魔功相輔相成。'],
  ['shijia-celing-jian', '世家測靈劍', 'sword', 'w-lingjie-mortal/clan-elder', '測靈一劍', '靈碑照影', '外城世家測靈長老護持測靈碑的劍法，劍氣可映出修士靈根深淺。'],
  // 萬妖谷
  ['wanyao-shouwang-bian', '萬妖獸王變', 'unarmed', 'lj-wanyaogu', '獸王裂空爪', '百獸伏首', '萬妖谷以妖血激發獸王血脈的體修化身，爪勢如林、百獸懾服。'],
  ['wanyao-xuemai-shu', '萬妖血脈術', 'spells', 'lj-wanyaogu', '萬妖血咒', '妖血焚天', '萬妖谷以自身妖血為引的術法，血霧過處草木皆染妖煞。'],
  // 靈族化靈閣
  ['hualing-wuxing-jue', '化靈五行訣', 'spells', 'lj-hualingge', '化靈五行印', '五行化生', '化靈閣靈族以五行本源化入靈力的功法，生生不息而無滯澀。'],
  ['hualing-muling-shu', '化靈木靈術', 'spells', 'lj-hualingge', '青木回春藤', '靈木纏殺', '化靈閣催生靈木、以藤蔓治療同伴或困殺敵人的木系靈術。'],
  // 青冥衛：絕不借用青元宮、天雷宗或他人武學
  ['qingming-zhanmo-jian', '青冥斬魔劍', 'sword', 'lj-qingmingwei', '青冥斬魔', '斷邪伏魔', '青冥衛巡守天淵所修劍法，劍光清冷如青冥月色，專斬邪魔越界者。'],
  ['qingming-zhanzhen', '青冥戰陣', 'spells', 'lj-qingmingwei', '青冥鎖天陣', '萬衛合圍', '青冥衛以令旗與靈光布成的合擊戰陣，同袍愈眾，聲勢愈盛。'],
  ['xuantian-pojin-shi', '玄天破禁矢', 'spells', 'lj-qingmingwei', '破禁穿雲', '玄天一矢', '青冥衛破解禁制與封鎖結界的特製靈矢，破法而不傷無辜。'],
  // 百造山千機閣
  ['qianji-zaowu-jue', '千機造物訣', 'spells', 'lj-baizao', '千機傀儡陣', '神識馭器', '千機閣匠師以神識溫養機關、令傀儡自行變陣的造物心法。'],
  ['baizao-feiren-shu', '百造飛刃術', 'spells', 'lj-baizao', '百造飛刃', '旋刃絞殺', '百造閣以靈金薄刃組成的飛刃術，刃隨神識流轉，防不勝防。'],
  // 巨猿／慶猿聖族：收回太一純陽訣與化意神功
  ['shanyue-juyuan-quan', '山嶽巨猿拳', 'unarmed', 'lj-juyuan', '山嶽巨猿變', '極山壓頂', '驚蟄十二變山嶽巨猿真靈血脈神通，顯化巨猿戰體以山嶽之力碾壓敵手。'],
  ['bengshan-suiyue-ji', '崩山碎岳擊', 'unarmed', 'lj-juyuan', '崩山一擊', '碎岳餘波', '巨猿族近身爆發的重擊，勁力透入地脈，可崩山裂石。'],
  ['jingang-bumie-ti', '金剛不滅體', 'unarmed', 'lj-juyuan', '不滅金身', '金剛怒相', '慶猿一族以肉身成聖的護體戰法，硬抗法寶而不退。'],
  // 血天血骨門
  ['xuegu-shihun-zhua', '血骨噬魂爪', 'unarmed', 'lj-xuegumen', '噬魂血爪', '血骨裂魂', '血骨門以妖血鍛骨後所修的爪法，抓中敵人神魂與血肉同傷。'],
  ['xuesha-lianti', '血煞煉體', 'unarmed', 'lj-xuegumen', '血煞淬骨', '血海修羅體', '血骨門引血煞之氣淬骨煉臟的法門，氣息血腥而戰力癲狂。'],
  // 天靈城妖族聖殿
  ['tianling-huaxing-jue', '天靈化形訣', 'spells', 'lj-tianling', '冰鳳化形', '冰鳳真身', '天靈妖族聖殿以真靈血脈化形的根本功法，人形獸態隨心轉換。'],
  ['yaosheng-lingyu', '妖聖靈域', 'spells', 'lj-tianling', '萬妖聖域', '妖聖鎮靈', '天靈聖殿展開的妖聖靈域，域中妖族靈力大盛、外敵受制。'],
  // 天鵬聖族：收回青元劍訣、大庚劍陣、元磁神光
  ['fenglei-yuren', '風雷羽刃', 'spells', 'lj-tianpeng', '風雷羽刃斬', '羽刃風雷', '天鵬聖族以本命鵬羽化刃、挟風雷之勢催動的妖族風雷神通。'],
  ['tianpeng-liekong-zhua', '天鵬裂空爪', 'unarmed', 'lj-tianpeng', '鯤鵬裂空', '鵬爪撕天', '天鵬聖族以金翅震裂長空的近身爪法，速度奇快而力道凌厲。'],
  ['kunpeng-fenglei-dun', '鯤鵬風雷遁', 'dodge', 'lj-tianpeng', '天鵬變', '風雷瞬移', '驚蟄十二變天鵬變與風雷翅遁法合流，身化鯤鵬極速瞬移，閃轉如雷電。'],
  // 五光聖族
  ['wuse-kongque-shenguang', '五色孔雀神光', 'spells', 'lj-wuguang', '五色神光', '五行刷落', '五光聖族以五色孔雀真血催動的本命神光，五行流轉、刷落萬法。'],
  ['wuguang-pofa-yin', '五光破法印', 'spells', 'lj-wuguang', '破法鎮靈', '五光封印', '五光聖族以五色靈光結成的破法印，專破敵方法術護盾與靈光。'],
  // 雷鳴天雷宗：收回辟邪神雷、五行萬法決
  ['jiutian-zixiao-leifa', '九天紫霄雷法', 'spells', 'lj-tianlei', '紫霄神雷', '九霄雷獄', '天雷宗引九天紫霄雷霆入體化法的雷修絕學，雷光煌煌、震懾邪魔。'],
  ['tianlei-cuiti-jue', '天雷淬體訣', 'unarmed', 'lj-tianlei', '天雷淬骨', '雷劫洗髓', '天雷宗以雷霆淬鍊肉身與經脈的體修法門，雷靈根修來事半功倍。'],
  ['leiting-wanjun', '雷霆萬鈞', 'spells', 'lj-tianlei', '萬鈞落雷', '雷鳴九天', '天雷宗蓄勢而發的大範圍雷法，一擊落下如天劫臨世。'],
  // 人族聖島長老會：收回青元劍訣與辟邪神雷
  ['shengdao-zhenmo-yin', '聖島鎮魔印', 'spells', 'lj-shengdao', '鎮魔靈印', '聖島封魔', '聖島長老會護持人族道統的鎮魔印法，以浩然靈光鎮壓魔氣。'],
  ['shengdao-hudao-jian', '聖島護道劍', 'sword', 'lj-shengdao', '護道一劍', '聖島劍陣', '聖島護道修士所習劍法，劍勢堂堂正正，守多於攻而後發制人。'],
  // 靈皇聖殿：收回五行萬法決、元磁神光
  ['wuxing-benyuan-lingjue', '五行本源靈訣', 'spells', 'lj-linghuang', '本源五行印', '五行歸源', '靈皇聖殿直指五行本源的靈族正宗，非人族五行萬法決可比。'],
  ['hualing-tianmu', '化靈天幕', 'spells', 'lj-linghuang', '天幕垂靈', '萬靈化生幕', '靈皇聖殿以化靈天幕守護靈族聖域的群體防禦法術。'],
  ['xuantian-lingguang', '玄天靈光', 'spells', 'lj-linghuang', '玄天照靈', '靈光破妄', '靈皇引玄天靈光滌蕩虛妄、破除幻術與魔障的至純靈光。'],
  // 天雲十三族晶族
  ['xuanjing-shenguang-zhen', '玄晶神光陣', 'spells', 'lj-tianyun', '玄晶折射', '晶光鎖空', '天雲晶族以靈晶折射神光布成的陣法，光線流轉間困敵於晶壁。'],
  ['jingyuan-dun', '晶源盾', 'spells', 'lj-tianyun', '晶壁守護', '晶源回靈', '晶族以地脈晶源凝出的護盾，可承受重擊並回補少量靈力。'],
  // 八荒山真靈王盟
  ['zhenling-xuemai-mishu', '真靈血脈秘術', 'spells', 'lj-zhenling', '真靈血引', '血脈共鳴', '真靈王盟與真靈訂契、引動真靈血脈的秘術，只有盟中真靈後裔可修。'],
  ['baize-tianji-yin', '白澤天機印', 'spells', 'lj-zhenling', '天機照影', '白澤鎮邪印', '白澤以天機推演凝成的印法，可照破虛妄、鎮壓邪祟。'],
  ['luohou-tunmo-jue', '羅睺吞魔訣', 'spells', 'lj-zhenling', '羅睺噬天', '吞魔歸寂', '八荒羅睺本命魔功，吞噬魔氣與敵方靈光反補己身，並非人界五子同心魔之術。'],
  // 天外神識秘宗：收回音律神識、五行萬法決、元磁神光
  ['huanyue-mishen-shu', '幻月迷神術', 'spells', 'lj-shenshi', '幻月迷心', '廣寒月影', '神識秘宗以幻月之力惑亂對方神識的幻術，月影重重而真假難辨。'],
  ['taixu-shenshi-zhan', '太虛神識斬', 'spells', 'lj-shenshi', '太虛一斬', '神識裂魂', '神識秘宗將神識凝成無形利刃的斬魂之術，殺人於無形。'],
  ['miehun-shenzhen', '滅魂神針', 'spells', 'lj-shenshi', '滅魂針影', '鎖魂一刺', '神識秘宗以神識溫養的無形神針，專破神魂防禦、克制幻術與奪舍。'],
  // 魔界分支與始祖：不再施放五子同心魔、六極真魔功、血靈大法
  ['fansheng-niepan-bian', '梵聖涅槃三變', 'spells', 'lj-niepan', '梵聖涅槃', '三頭六臂', '涅槃始祖於梵聖魔功中悟出的專屬三變，三頭六臂、涅槃重生，非人界天魔宗或陰羅宗可學。'],
  ['baohua-xuantian-xianteng', '玄天仙藤', 'spells', 'w-lingjie-mojie/baohua-shizu', '仙藤縛靈', '玄天長生藤', '寶花始祖以玄天仙藤化形對敵的木系魔功，藤蔓所及生機與魔氣並存。'],
  ['baohua-baihua-mojie', '百花魔界', 'spells', 'w-lingjie-mojie/baohua-shizu', '玄天靈域', '百花幻境', '魔界聖祖寶花的本命靈域，展開玄天靈域與百花幻境，花香迷神、花瓣化刃。'],
  ['yuanyan-yongye-huanjie', '永夜幻界', 'spells', 'w-lingjie-mojie/yuanyan-shizu', '永夜降臨', '幻界囚魂', '元魘始祖以永夜幻界困敵神魂的專屬魔功，黑暗之中五感盡失。'],
  ['yuanyan-sanshou-mojiao', '三首魔蛟', 'spells', 'w-lingjie-mojie/yuanyan-shizu', '三首魔蛟噬', '蛟息滅光', '元魘始祖煉化的三首魔蛟，三口齊吐魔息，吞光噬靈。'],
  // 其餘有武學的靈界要角：各具原創專屬絕學，不借用人界或他家功夫
  ['longjia-xingchen-jue', '隴家星辰訣', 'spells', 'w-lingjie-tianyuan/long-jia-laozu', '星辰鎮壓', '星圖鎮世', '天淵城隴家老祖參研星圖所悟的家傳絕學，以星辰之力鎮壓敵手。'],
  ['bahuang-zhenling-shou', '八荒真靈守印', 'spells', 'w-lingjie-wilds/bahuang-trial-guard', '真靈守護', '八荒鎮門印', '八荒試煉守衛代真靈王盟鎮守古路的印法，只守不攻而堅不可摧。'],
  ['moyu-xuanming-jue', '墨玉玄冥訣', 'spells', 'w-lingjie-wilds/moyu', '玄冥墨焰', '墨玉鎖魂', '墨玉以玄冥黑焰與墨玉寒氣修成的詭異功法，與元磁神光截然不同。'],
  ['liuqi-wanmu-jue', '柳岐萬木訣', 'spells', 'w-lingjie-wilds/liuqi', '萬柳困仙', '柳刃千重', '柳岐以萬年柳木妖身修出的木系妖術，柳枝化刃、生機不絕。'],
  ['zhuyan-chiyan-jue', '朱厭赤炎訣', 'spells', 'w-lingjie-wilds/zhuya', '赤炎崩拳', '朱厭怒焰', '朱厭凶獸以赤炎妖氣催動的火系神通，烈焰隨拳息爆烈焚敵。'],
  ['taowu-xiongsha-zhua', '檮杌凶煞爪', 'unarmed', 'w-lingjie-wilds/taowu', '凶煞撕天', '檮杌頑凶', '上古凶獸檮杌的凶煞爪法，煞氣逼人、以傷換傷而愈戰愈凶。'],
  ['lianjun-zhenmo-jian', '聯軍鎮魔劍', 'sword', 'w-lingjie-wilds/camp-commander', '聯軍討魔', '百族鎮魔劍', '人族、妖族與靈族聯軍統帥所修的堂堂劍陣，合諸族之力共鎮魔劫。'],
  ['moyu-ansha-jue', '魔域暗殺訣', 'spells', 'w-lingjie-mojie/moyu-guard', '暗影絕殺', '魔域隱殺', '魔域暗衛潛行於陰影中的刺殺魔功，不出手則已、出手必取要害。'],
  ['xiedao-pozhen-qian', '蟹道破陣鉗', 'unarmed', 'w-lingjie-mojie/xiedaoren', '金色電弧', '金蟹法相', '蟹道人本體仙傀之術，釋放金色電弧結網破陣，顯化金蟹法相肉身無匹。'],
  ['mogu-sheling-guang', '魔光攝靈光', 'spells', 'w-lingjie-mojie/moguang', '攝靈魔光', '魔光幻滅', '魔光魔將以魔光攝取靈力與神魂的絕學，光華過處生機漸熄。'],
  ['huoxuzi-liuhuo-jue', '火須子流火訣', 'spells', 'w-lingjie-mojie/huoxuzi', '流火焚天', '火須飛焰', '火須子以赤紅鬚髮化火、操縱流火焚敵的專屬魔功。'],
  ['maliang-xueji-dao', '馬良血祭魔刀', 'blade', 'w-lingjie-mojie/maliang', '血祭秘術', '血海魔域', '真仙馬良血祭大陣與魔域仙寶之術，以生靈血氣展開血海魔域，威壓界域。'],
  // ── v110 原著擴充：刀法 4、鞭法 4、棍杖 4、遁術 5（羅煙步已併入人界 rj-luoyan-bu）、體修御寶與法術各 1 ──
  ['qixing-yueren-dao', '七星月刃刀', 'blade', 'w-lingjie-wilds/yinyue', '月華斬', '七星連珠', '銀月以七星月刃悟出的刀法，刀光如月華瀉地，七道寒芒連綿追魂、破甲凌厲。'],
  ['qinglong-liekong-dao', '青龍裂空刀', 'blade', 'w-lingjie-tianyuan/qinglong-shangren', '青龍裂空斬', '龍吟斷岳', '青龍上人征伐魔劫的成名刀法，刀勢如青龍騰空，一刀斬出便有龍吟裂空之威。'],
  ['xuesha-duanhun-dao', '血煞斷魂刀', 'blade', 'lj-xuegumen', '血刀斷魂', '血海修羅斬', '血骨門以血煞真元催動的刀法，刀鋒染煞、直斷神魂，愈戰愈狂。'],
  ['tianmo-zhanpo-dao', '天魔斬魄刀', 'blade', 'w-lingjie-mojie/huqinglei', '斬魄一刀', '天魔刀獄', '呼慶雷以魔界煞氣煉成的重刀絕學，一刀斬落如天魔開獄，專破護體靈光。'],
  ['xuantian-xianteng-bian', '玄天仙藤鞭', 'whip', 'w-lingjie-mojie/baohua-shizu', '仙藤纏靈', '藤海困仙', '寶花始祖以玄天仙藤化身為鞭的鞭法，藤影千重纏敵鎖脈，並帶劇毒靈傷。'],
  ['huanyin-tianmo-bian', '幻音天魔鞭', 'whip', 'w-lingjie-mojie/ziling', '幻音亂神', '天魔魅影鞭', '紫靈融天魔幻音於鞭法的魔功，鞭梢帶幻音擾亂神識，破防於無形。'],
  ['bingpo-hansu-bian', '冰魄寒絲鞭', 'whip', 'w-lingjie-wilds/bingpo-xianzi', '寒絲縛魂', '冰魄封天', '冰魄仙子以寒晶抽絲成鞭的鞭法，鞭影過處寒霧封天、經脈俱凝。'],
  ['jiaochi-leilong-bian', '角蚩雷龍鞭', 'whip', 'w-lingjie-fengyuan-clans/biying', '雷龍掃海', '角蚩潮湧', '角蚩族以海雷之力揮出的鞭法，鞭勢如雷龍掀海，專掃成群邪修。'],
  ['leiluo-zhenyue-gun', '雷羅鎮岳棍', 'staff', 'w-lingjie-leiming/leiluo', '雷岳壓頂', '鎮天雷掃', '雷羅老祖法體雙修的重棍絕學，一棍落下雷雲鎮岳、破甲暈敵。'],
  ['zhenhai-xuantie-gun', '鎮海玄鐵棍', 'staff', 'w-lingjie-fengyuan-clans/biying', '玄鐵鎮濤', '海立如山', '角蚩海族以玄鐵重棍鎮海的棍法，守多於攻而厚不可破，久戰反擊愈猛。'],
  ['juyuan-qingtian-gun', '巨猿擎天棍', 'staff', 'w-lingjie-wilds/shanyue-juyuan', '擎天掃擊', '巨猿崩岳', '巨猿一族以純力運使的擎天棍法，一棍橫掃如山傾嶽，不走靈巧只求碾壓。'],
  ['niepan-xiangmo-chu', '涅槃降魔杵', 'staff', 'w-lingjie-mojie/niepan-shizu', '降魔一杵', '梵音鎮魔', '涅槃始祖以梵聖魔功催動的降魔杵法，杵影帶梵音鎮壓魔念，愈傷愈強。'],
  ['leidun-fenglei-chi', '雷遁・風雷翅', 'dodge', 'w-lingjie-wilds/yuemiao', '風雷流遁', '雷翅瞬閃', '天鵬聖族借風雷翅施展的雷遁之術，身形化作電光，閃避之下仍能反手追擊。'],
  ['tianlang-yueying-dun', '天狼月影遁', 'dodge', 'w-lingjie-wilds/yinyue', '月影遁形', '天狼奔月', '銀月借月華與天狼血脈所修的遁術，月影之下身形無定，閃避後反噬敵手。'],
  ['tianmo-xueying-dun', '天魔血影遁', 'dodge', 'lj-xuegumen', '血影遁走', '天魔幻殺', '血骨門燃血所化的遁術，傷重時血影更快更詭，頃刻遁走或反手偷襲。'],
  ['wuxing-lingdun', '五行靈遁', 'dodge', 'lj-hualingge', '五行化遁', '靈源避法', '化靈閣以五行本源化入身法的遁術，遁走之際減免法術傷害。'],
  ['kongjian-shunyi-shu', '空間瞬移術', 'dodge', 'w-lingjie-mojie/qingyuanzi', '瞬移千里', '空間折轉', '青元子以大乘修為參悟的空間遁術，一步跨出已越千里，閃避與逼近皆在一念之間。'],
  ['baimai-lianbao-jue', '百脈煉寶訣', 'force', 'w-lingjie-wilds/chelaoyao', '百脈御寶', '經脈溫寶', '靈界百造山鎮宗心法《百脈煉寶訣》完整真傳，以周身百脈同時溫養多件法寶（副兵器折算由 25% 提升至 35%，總上限 2.4 倍）；人界落雲宗所修僅為其殘篇。'],
  ['sunv-lunhui-jue', '素女輪迴訣', 'spells', 'w-lingjie-mojie/nangong-wan', '輪迴一指', '素女回春', '源自人界掩月宗鎮派《素女輪迴功》，南宮婉飛昇靈界後推演至高階輪迴法訣，一指輪轉生死、滌蕩負面狀態，並以輪迴靈氣回補內力。'],
  // v133 定稿補齊（9 派正統功法與分類歸位）
  ['tianyuan-yufeng-dun', '天淵御風遁', 'dodge', 'lj-tianyuan-outer', '御風掠影', '天淵風遁', '天淵外門基礎遁術，御風而行、閃避靈活，取代跨派誤植的羅煙步。'],
  ['lj-lianshen-shu', '煉神術', 'spells', 'lj-dayan', '神念分化', '斬神刺', '原出仙界輪迴殿神識禁術《煉神術》，靈界大衍神宗秘藏其前四層殘卷，主打神念分化與斬神刺攻殺，淬鍊神識至極致。'],
  ['dayan-fenshen-zhan', '大衍分神斬', 'spells', 'lj-dayan', '分神斬魂', '千絲神刃', '大衍神宗鎮派神識攻伐《大衍分神斬》，分化神念化作無形利刃斬傷敵魂。'],
  ['gumo-zhenshen-jue', '古魔真身訣', 'unarmed', 'lj-tianmo', '古魔顯化', '煞體崩山', '靈界天魔宗體修絕學《古魔真身訣》，凝古魔真血顯化魔軀，力大無窮。'],
  ['chunyang-pomo-jian', '純陽破魔劍', 'sword', 'lj-taiyi', '純陽破邪', '太一劍輝', '靈界太一門正統劍訣《純陽破魔劍》，劍光熾正、專克陰邪邪魔。'],
  ['taiyi-jinguang-yin', '太一金光印', 'spells', 'lj-taiyi', '金光鎮魔', '太一印落', '靈界太一門法術《太一金光印》，凝純陽金光化印鎮壓群邪。'],
  ['qingming-pojin-jue', '青冥破禁訣', 'spells', 'lj-qingmingwei', '青冥破禁', '碎界靈光', '青冥衛巡天破禁秘術《青冥破禁訣》，專破封鎖禁制與潛伏隱陣。'],
  ['tianpeng-leidun-shu', '天鵬雷遁術', 'dodge', 'lj-tianpeng', '雷鵬瞬掠', '電翼橫空', '天鵬聖族本命雷遁身法《天鵬雷遁術》，化雷影閃轉，不借外物法寶。'],
  ['kunpeng-jisu-jue', '鯤鵬極速訣', 'dodge', 'lj-tianpeng', '鯤鵬破空', '極速破界', '天鵬聖族鎮族身法遁術《鯤鵬極速訣》，催動鯤鵬真血暴漲遁速與風雷威勢。'],
  ['xuegu-huaying-dun', '血骨化影遁', 'dodge', 'lj-xuegumen', '血骨化影', '血影瞬遁', '血骨門獨門遁術《血骨化影遁》，身化血影疾遁，避險反擊兩便。'],
  ['niepan-jingang-zhang', '涅槃金剛杖', 'staff', 'lj-niepan', '金剛鎮壓', '涅槃掃魔', '涅槃聖祖宮正統杖法《涅槃金剛杖》，剛猛霸道、帶梵音震懾魔念。'],
  ['huanhua-chansi-bian', '幻花纏絲鞭', 'whip', 'w-lingjie-mojie/baohua-shizu', '幻花纏絲', '花影鎖脈', '寶花始祖獨門鞭法《幻花纏絲鞭》，花影纏絲鎖敵經脈，不混法寶玄天仙藤。'],
  ['mojiao-shitian-shu', '魔蛟噬天術', 'spells', 'w-lingjie-mojie/yuanyan-shizu', '魔蛟噬天', '三首滅光', '元魘始祖秘傳《魔蛟噬天術》，驅三首魔蛟幻相吞光噬靈。'],
  ['chunli-jianzhen', '春黎劍陣', 'sword', 'lj-qingyuan', '春黎劍幕', '青鋒回春', '青元宮三大劍陣之一《春黎劍陣》，劍氣生生不息、兼備困敵與鋒銳殺伐。'],
  ['qingpan-jianzhen', '青蟠劍陣', 'sword', 'lj-qingyuan', '青蟠絞空', '盤龍劍鎖', '青元宮三大劍陣之一《青蟠劍陣》，劍光如青龍盤繞封鎖空間、絞殺強敵。'],
  // ── v155 兵器武學擴充：刀法 3、棍杖 3、鞭法 3、劍法 3 ──
  ['tianmo-shaxue-dao', '梵煞魔刀訣', 'blade', 'lj-tianmo', '煞刀裂海', '天魔斷界', '靈界天魔宗以梵聖魔氣灌注魔刀之絕學，刀鋒所向煞氣滔天。'],
  ['tianpeng-jinchi-dao', '金翅斬風刀', 'blade', 'lj-tianpeng', '金翅裂雲', '天鵬斷空', '天鵬聖族化金翅銳意入刀法之高速戰刀，刀光如鵬翼切空。'],
  ['wanyao-yaoxue-dao', '萬妖裂骨刀', 'blade', 'lj-wanyaogu', '妖刃劈嶽', '百獸血斬', '萬妖谷妖修以妖血淬刀之狂野刀法，大開大闔、剛猛無匹。'],
  ['juyuan-pojun-gun', '慶猿撼山棍', 'staff', 'lj-juyuan', '山嶽橫掃', '撼天重擊', '巨猿／慶猿聖族正統傳承重棍，與山嶽巨猿神力相合，掃蕩千軍。'],
  ['tianlei-leisuo-gun', '紫霄鎮雷棍', 'staff', 'lj-tianlei', '雷柱轟頂', '電芒橫掃', '雷鳴大陸天雷宗正統雷棍絕學，棍攜紫霄神雷轟壓強敵。'],
  ['shengdao-zhenhai-zhang', '聖島定海杖', 'staff', 'lj-shengdao', '定海神針', '聖光鎮浪', '人族聖島長老會鎮海護道杖法，杖勢厚重如定海神柱。'],
  ['wuguang-caiyu-bian', '五色神羽鞭', 'whip', 'lj-wuguang', '五色抽雲', '孔雀捲空', '五光聖族以孔雀五色神羽化鞭之法，五彩鞭影刷落五行法光。'],
  ['hualing-lingteng-bian', '青木靈藤鞭', 'whip', 'lj-hualingge', '古藤抽空', '生機絞鎖', '靈族化靈閣以萬年靈藤為鞭之秘技，兼具困鎖與生機侵蝕。'],
  ['tianling-bingfeng-bian', '冰鳳銀羽鞭', 'whip', 'lj-tianling', '鳳翎掃雪', '銀絲封靈', '天靈城妖族聖殿以寒冰銀羽運使之長鞭，寒光繞敵封鎖氣脈。'],
  ['baizao-qianji-jian', '千機飛劍術', 'sword', 'lj-baizao', '機鋒百出', '萬劍歸機', '靈界百造山結合機關陣紋御使百劍之劍法，綿密精巧。'],
  ['dayan-yushen-jian', '大衍神識劍', 'sword', 'lj-dayan', '無形念劍', '神識萬鋒', '靈界大衍神宗以浩瀚神識同時操縱飛劍與無形念劍之劍道。'],
  ['tianyun-jingguang-jian', '玄晶折射劍', 'sword', 'lj-tianyun', '晶虹貫空', '折光分劍', '天雲晶族借玄晶折光化一劍為百道晶芒之奇詭劍訣。'],
  // ── v158 寶花始祖五大原著招式 ──
  ['baohua-huanri-dafa', '幻日大法', 'spells', 'w-lingjie-mojie/baohua-shizu', '幻日天光', '九日焚空', '寶花始祖壓箱魔界神通《幻日大法》，凝化重重烈日幻象籠罩乾坤，真假難辨間焚盡敵方靈光。'],
  ['baohua-luori-zhenyan', '落日真焰', 'spells', 'w-lingjie-mojie/baohua-shizu', '落日焚天', '赤炎灼魂', '寶花始祖催動之至烈魔界真焰《落日真焰》，如殘陽墜空傾瀉赤金火海，專焚法寶護盾與元神。'],
  ['baohua-lianhua-zhi', '憐花指', 'unarmed', 'w-lingjie-mojie/baohua-shizu', '一指憐花', '花雨穿心', '寶花始祖招牌近戰指法《憐花指》，纖指輕彈間化作漫天粉色花瓣劍氣，柔中帶殺直穿護體靈罡。'],
  ['baohua-yixing-huanyue', '移星換月', 'dodge', 'w-lingjie-mojie/baohua-shizu', '星月移位', '乾坤換影', '寶花始祖借空間與卜算之道悟出的高階身法《移星換月》，一念間移形換位、乾坤倒轉，令敵招盡數落空。'],
  ['baohua-xuantian-lingyu', '玄天靈域', 'force', 'w-lingjie-mojie/baohua-shizu', '造物花界', '化靈域主', '源自上界殘本之真仙大神通《玄天靈域》，展開後隔絕外敵借用天地元氣；二層造物境、三層化靈境更可幻化域靈鎮壓萬法。'],
];

const LEGACY_IDS = new Set(Object.keys(LINGJIE_INHERITED_ARTS));
const SPEC_BY_ID = new Map(ART_SPECS.map((s) => [s[0], s]));

function actionsFor(name, moves, cat) {
  const [m1, m2, m3] = moves;
  const tail = m3 || m2;
  if (cat === 'sword') {
    return [
      `$N手中$w一振，使出「${name}」的「${m1}」，劍光斜斜掠向$n的$l。`,
      `$N步踏靈紋，$w微微一沉，「${name}」的「${m2}」綿綿不絕地罩住$n的$l。`,
      `$N低喝一聲，$w帶著「${name}」的「${tail}」之勢，自側面削向$n的$l。`,
    ];
  }
  if (cat === 'blade') {
    return [
      `$N掌中$w一橫，使出「${name}」的「${m1}」，凜冽刀罡劈向$n的$l。`,
      `$N身形急轉，$w劃出半弧，「${name}」的「${m2}」挾銳風斬向$n的$l。`,
      `$N沉喝一聲，手中$w催動「${name}」的「${tail}」，當頭落向$n的$l。`,
    ];
  }
  if (cat === 'whip') {
    return [
      `$N手腕輕抖，$w如靈蛇竄出，使出「${name}」的「${m1}」抽向$n的$l。`,
      `$N將手中$w盤轉成圈，「${name}」的「${m2}」纏繞而上，直取$n的$l。`,
      `$N叱喝一聲，$w帶著「${name}」的「${tail}」破風捲向$n的$l。`,
    ];
  }
  if (cat === 'staff') {
    return [
      `$N雙手握住$w一震，使出「${name}」的「${m1}」，重影直砸$n的$l。`,
      `$N跨步進逼，$w橫掃而出，「${name}」的「${m2}」沛然震向$n的$l。`,
      `$N長嘯一聲，$w夾帶「${name}」的「${tail}」之威壓向$n的$l。`,
    ];
  }
  return [
    `$N周身靈光一凝，使出「${name}」的「${m1}」，直取$n的$l。`,
    `$N身形一晃，「${name}」的「${m2}」後發先至，重重擊向$n的$l。`,
    `$N低喝一聲，「${name}」的「${tail}」之勢鋪天蓋地，罩向$n的$l。`,
  ];
}

function buildArt(id, name, cat, owner, m1, m2, desc, extra = {}) {
  const inherited = LEGACY_IDS.has(id);
  const src = inherited ? INHERITED_SOURCE[id] : null;
  if (inherited && !src) throw new Error(`Lingjie art: 缺少本脈繼承定義 ${id}`);
  const artName = src?.name || name;
  const artCat = src?.cat || cat;
  const moves = src?.moves || [m1, m2];
  const artDesc = src?.desc || desc;
  const isWeapon = ['sword', 'blade', 'whip', 'staff'].includes(artCat);
  const wHint = isWeapon ? '手中$w催動' : '催動';
  const performs = id === 'qingyuan-jianjue'
    ? {
      [`${id}-1`]: { name: moves[0], kind: 'damage', mult: 1.95, cost: 35, minLevel: 20, msg: `{HIY}$N${wHint}「${artName}」，「${moves[0]}」凝盾護身並震出劍氣反擊$n的$l！{NOR}` },
      [`${id}-2`]: { name: moves[1], kind: 'multi', hits: 3, cost: 60, minLevel: 50, msg: `{HIY}$N${wHint}「${artName}」，絕招「${moves[1]}」一化三、三化九，劍影連綿斬向$n的$l！{NOR}` },
      [`${id}-3`]: { name: moves[2], kind: 'damage', mult: 2.9, cost: 90, minLevel: 80, msg: `{HIY}$N周身青元靈光大盛，「${artName}」的絕招「${moves[2]}」凝成丈許青芒，破空斬向$n的$l！{NOR}` },
    }
    : {
      [`${id}-1`]: { name: moves[0], kind: 'damage', mult: 2.7, cost: 65, minLevel: 60, msg: `{HIY}$N${wHint}「${artName}」，絕招「${moves[0]}」破空而出，凌厲勁力直取$n的$l！{NOR}` },
      [`${id}-2`]: { name: moves[1], kind: 'aoe', mult: 1.85, cost: 95, minLevel: 80, msg: `{HIY}$N周身靈光大盛，「${artName}」的絕招「${moves[1]}」如狂潮般捲向四周，$n被逼得連退數步！{NOR}` },
    };
  const def = {
    id,
    name: artName,
    type: 'special',
    cats: [artCat, 'parry'],
    family: ({ 'w-lingjie-mojie/baohua-shizu': 'lj-niepan', 'w-lingjie-mojie/yuanyan-shizu': 'lj-niepan' })[owner] || owner,
    owner,
    lingjieArt: true,
    lingjieInherited: inherited,
    lingjieOwner: owner,
    breakthrough: 18,
    dazuo: 1.3,
    desc: inherited ? `${artDesc}（靈界只由${LINGJIE_INHERITED_ARTS[id].label}傳承，不外傳其他門派、種族或 NPC。）` : artDesc,
    actions: actionsFor(artName, moves, artCat),
    parryMsgs: [`$n身前靈光一閃，以「${artName}」的護體真氣化去這一擊。`],
    ...(artCat === 'dodge' ? {
      dodgeMsgs: [
        `$n身形一晃，施展「${artName}」的「${moves[0]}」，輕巧避開了$N這一擊。`,
        `$n足下生風，化作「${artName}」的「${moves[1] || moves[0]}」虛影，令$N招式落空。`,
      ],
    } : {}),
    performs,
    ...extra,
  };
  return [id, def];
}

const INHERITED_DEFS = Object.fromEntries(Object.entries(LINGJIE_INHERITED_ARTS).map(([id, meta]) => buildArt(
  id, '', '', meta.owner, '', '', '', { lingjieInheritedLabel: meta.label },
)));

// 元磁神光：不屬於任何常規門派或 NPC 的 arts。只在五行靈根、持有元磁神山／元磁神光玉簡，
// 或本傳天星宮飛昇繼承時，經由機緣由 canLearnYuanci()／study 玉簡開啟。
export const LINGJIE_OPPORTUNITY_ARTS = Object.freeze({
  'yuanci-shenguang': {
    ...buildArt('yuanci-shenguang', '元磁神光', 'spells', 'special:yuanci', '五色元磁光', '元磁神山',
      '天星宮借五行元磁之力，刷落五行法寶、施展重力壓制；靈界只以五行靈根或元磁神山機緣開啟，不屬常規門派。')[1],
    family: 'special:yuanci',
    owner: 'special:yuanci',
    lingjieArt: true,
    lingjieOpportunity: true,
    lingjieOwner: 'special:yuanci',
    desc: '靈界機緣秘術：須五行靈根（真靈根／偽靈根）或持元磁神山、元磁神光玉簡，或由本傳天星宮飛昇繼承，方能參悟；可刷落五行法寶、以重力鎮壓強敵，不屬任何靈界常規門派。',
    inheritable: false,
  },
});

export const LINGJIE_NEW_ARTS = Object.freeze(Object.fromEntries(ART_SPECS.map((s) => buildArt(...s))));
export const LINGJIE_ARTS = Object.freeze({ ...INHERITED_DEFS, ...LINGJIE_OPPORTUNITY_ARTS, ...LINGJIE_NEW_ARTS });

// 22 個可拜師門派的武功表：只放本派正統藝術，嚴禁法寶／異火／跨派混名。
export const LINGJIE_SECT_ARTS = Object.freeze({
  'lj-tianyuan-outer': Object.freeze(['tianyuan-yinqi-jian', 'tianyuan-yufeng-dun']),
  'lj-taiyi': Object.freeze(['chunyang-pomo-jian', 'taiyi-jinguang-yin']),
  'lj-xiaoji': Object.freeze(['xiaoji-bingfeng-jue', 'hansui-xuanbing']),
  'lj-dayan': Object.freeze(['lj-lianshen-shu', 'dayan-fenshen-zhan', 'dayan-yushen-jian']),
  'lj-tianmo': Object.freeze(['tianmo-shanti-jue', 'gumo-zhenshen-jue', 'tianmo-shaxue-dao']),
  'lj-wanyaogu': Object.freeze(['wanyao-shouwang-bian', 'wanyao-xuemai-shu', 'wanyao-yaoxue-dao']),
  'lj-hualingge': Object.freeze(['hualing-wuxing-jue', 'hualing-muling-shu', 'wuxing-lingdun', 'hualing-lingteng-bian']),
  'lj-qingmingwei': Object.freeze(['qingming-zhanmo-jian', 'qingming-zhanzhen', 'qingming-pojin-jue']),
  'lj-baizao': Object.freeze(['qianji-zaowu-jue', 'baizao-feiren-shu', 'baimai-lianbao-jue', 'baizao-qianji-jian']),
  'lj-juyuan': Object.freeze(['shanyue-juyuan-quan', 'bengshan-suiyue-ji', 'jingang-bumie-ti', 'juyuan-pojun-gun']),
  'lj-xuegumen': Object.freeze(['xuegu-shihun-zhua', 'xuesha-lianti', 'xuesha-duanhun-dao', 'xuegu-huaying-dun']),
  'lj-tianling': Object.freeze(['tianling-huaxing-jue', 'yaosheng-lingyu', 'tianling-bingfeng-bian']),
  'lj-tianpeng': Object.freeze(['fenglei-yuren', 'tianpeng-leidun-shu', 'tianpeng-liekong-zhua', 'kunpeng-jisu-jue', 'tianpeng-jinchi-dao']),
  'lj-wuguang': Object.freeze(['wuse-kongque-shenguang', 'wuguang-pofa-yin', 'wuguang-caiyu-bian']),
  'lj-tianlei': Object.freeze(['jiutian-zixiao-leifa', 'tianlei-cuiti-jue', 'leiting-wanjun', 'tianlei-leisuo-gun']),
  'lj-shengdao': Object.freeze(['shengdao-zhenmo-yin', 'shengdao-hudao-jian', 'shengdao-zhenhai-zhang']),
  'lj-linghuang': Object.freeze(['wuxing-benyuan-lingjue', 'hualing-tianmu', 'xuantian-lingguang']),
  'lj-tianyun': Object.freeze(['xuanjing-shenguang-zhen', 'jingyuan-dun', 'tianyun-jingguang-jian']),
  'lj-zhenling': Object.freeze(['zhenling-xuemai-mishu', 'baize-tianji-yin', 'luohou-tunmo-jue']),
  'lj-shenshi': Object.freeze(['huanyue-mishen-shu', 'taixu-shenshi-zhan', 'miehun-shenzhen']),
  'lj-qingyuan': Object.freeze(['qingyuan-jianjue', 'dageng-jianzhen', 'chunli-jianzhen', 'qingpan-jianzhen', 'kongjian-shunyi-shu']),
  'lj-niepan': Object.freeze(['fansheng-niepan-bian', 'niepan-jingang-zhang']),
});

const sect = (id) => [...LINGJIE_SECT_ARTS[id]];

// 每個有 arts 的靈界 NPC 明確配置；師尊與模擬玩家不可跨派取用。
export const LINGJIE_NPC_ARTS = Object.freeze({
  'w-lingjie-mortal/clan-elder': Object.freeze(['shijia-celing-jian']),
  'w-lingjie-mortal/outer-instructor': Object.freeze(sect('lj-tianyuan-outer')),
  'w-lingjie-mortal/taiyi-elder': Object.freeze(sect('lj-taiyi')),
  'w-lingjie-mortal/xiaoji-master': Object.freeze(sect('lj-xiaoji')),
  'w-lingjie-mortal/dayan-master': Object.freeze(sect('lj-dayan')),
  'w-lingjie-mortal/tianmo-master': Object.freeze(sect('lj-tianmo')),
  'w-lingjie-tianyuan/qingming-aide': Object.freeze(sect('lj-qingmingwei')),
  'w-lingjie-tianyuan/long-jia-laozu': Object.freeze(['longjia-xingchen-jue']),
  'w-lingjie-tianyuan/jin-qing': Object.freeze(sect('lj-qingmingwei')),
  'w-lingjie-tianyuan/qianji-laozu': Object.freeze(sect('lj-baizao')),
  'w-lingjie-tianyuan/shengdao-elder': Object.freeze(sect('lj-shengdao')),
  'w-lingjie-tianyuan/yinlang-yaoshuai': Object.freeze(sect('lj-wanyaogu')),
  'w-lingjie-tianyuan/tianling-master': Object.freeze(sect('lj-tianling')),
  'w-lingjie-fengyuan-clans/wuguang-master': Object.freeze(sect('lj-wuguang')),
  'w-lingjie-leiming/leigang-zunzhe': Object.freeze(sect('lj-tianlei')),
  // 建構期舊 zone 鍵：v2.1 會把以下三位遷入雷鳴／靈族聖域；藝術歸屬不變。
  'w-lingjie-tianyuan/leigang-zunzhe': Object.freeze(sect('lj-tianlei')),
  'w-lingjie-xuetian/xuegu-master': Object.freeze(sect('lj-xuegumen')),
  'w-lingjie-xuetian/tianyun-priest': Object.freeze(sect('lj-tianyun')),
  'w-lingjie-lingzu/linghuang': Object.freeze(sect('lj-linghuang')),
  'w-lingjie-lingzu/lingzu-guard': Object.freeze(sect('lj-linghuang')),
  'w-lingjie-mojie/linghuang': Object.freeze(sect('lj-linghuang')),
  'w-lingjie-mojie/lingzu-guard': Object.freeze(sect('lj-linghuang')),
  'w-lingjie-lingzu/lingmu-elder': Object.freeze(sect('lj-hualingge')),
  'w-lingjie-wilds/bahuang-trial-guard': Object.freeze(['bahuang-zhenling-shou']),
  'w-lingjie-wilds/baize': Object.freeze(sect('lj-zhenling')),
  'w-lingjie-wilds/yuemiao': Object.freeze(sect('lj-tianpeng')),
  'w-lingjie-wilds/moyu': Object.freeze(['moyu-xuanming-jue']),
  'w-lingjie-wilds/shanyue-juyuan': Object.freeze([...sect('lj-juyuan'), 'juyuan-qingtian-gun']),
  'w-lingjie-wilds/liuqi': Object.freeze(['liuqi-wanmu-jue']),
  'w-lingjie-wilds/luohou': Object.freeze(['luohou-tunmo-jue']),
  'w-lingjie-wilds/zhuya': Object.freeze(['zhuyan-chiyan-jue']),
  'w-lingjie-wilds/taowu': Object.freeze(['taowu-xiongsha-zhua']),
  'w-lingjie-wilds/camp-commander': Object.freeze(['lianjun-zhenmo-jian']),
  'w-lingjie-wilds/huanyue-laozu': Object.freeze(sect('lj-shenshi')),
  'w-lingjie-mojie/niepan-shizu': Object.freeze(['fansheng-niepan-bian', 'niepan-jingang-zhang']),
  'w-lingjie-mojie/baohua-shizu': Object.freeze([
    'baohua-baihua-mojie', 'huanhua-chansi-bian',
    'baohua-huanri-dafa', 'baohua-luori-zhenyan', 'baohua-lianhua-zhi',
    'baohua-yixing-huanyue', 'baohua-xuantian-lingyu',
  ]),
  'w-lingjie-mojie/yuanyan-shizu': Object.freeze(['yuanyan-yongye-huanjie', 'mojiao-shitian-shu']),
  'w-lingjie-mojie/moyu-guard': Object.freeze(['moyu-ansha-jue']),
  'w-lingjie-mojie/mo-jianli': Object.freeze(sect('lj-qingyuan')),
  'w-lingjie-mojie/han-li-dacheng': Object.freeze(sect('lj-qingyuan')),
  'w-lingjie-mojie/xiedaoren': Object.freeze(['xiedao-pozhen-qian']),
  'w-lingjie-mojie/moguang': Object.freeze(['mogu-sheling-guang']),
  'w-lingjie-mojie/huoxuzi': Object.freeze(['huoxuzi-liuhuo-jue']),
  'w-lingjie-mojie/maliang': Object.freeze(['maliang-xueji-dao']),
  // v110 原著核心十四人：專屬藝術歸屬（青元子兼青元宮三大劍陣與空間瞬移術）。
  'w-lingjie-mojie/qingyuanzi': Object.freeze(sect('lj-qingyuan')),
  'w-lingjie-wilds/yinyue': Object.freeze(['qixing-yueren-dao', 'tianlang-yueying-dun']),
  'w-lingjie-mojie/ziling': Object.freeze(['huanyin-tianmo-bian']),
  'w-lingjie-wilds/bingpo-xianzi': Object.freeze([...sect('lj-xiaoji'), 'bingpo-hansu-bian']),
  'w-lingjie-tianyuan/qinglong-shangren': Object.freeze(['qinglong-liekong-dao']),
  'w-lingjie-leiming/leiluo': Object.freeze([...sect('lj-tianlei'), 'leiluo-zhenyue-gun']),
  'w-lingjie-fengyuan-clans/jinyue': Object.freeze(['tianpeng-leidun-shu']),
  'w-lingjie-fengyuan-clans/biying': Object.freeze(['jiaochi-leilong-bian', 'zhenhai-xuantie-gun']),
  'w-lingjie-mojie/huqinglei': Object.freeze(['tianmo-zhanpo-dao']),
  'w-lingjie-mojie/nangong-wan': Object.freeze(['sunv-lunhui-jue', 'kongjian-shunyi-shu']),
  'w-lingjie-wilds/chelaoyao': Object.freeze(sect('lj-baizao')),
  // v130：17 派 rank1 入門執事／長老沿用既有 NPC full id，只傳基本功＋內功＋入門武學（一門藝術）。
  'w-lingjie-mortal/militia-instructor': Object.freeze(['tianyuan-yinqi-jian', 'tianyuan-yufeng-dun']),
  'w-lingjie-mortal/taiyi-gate-disciple': Object.freeze(['chunyang-pomo-jian']),
  'w-lingjie-mortal/mine-guard': Object.freeze(['lj-lianshen-shu']),
  'w-lingjie-mortal/blood-spring-guardian': Object.freeze(['tianmo-shanti-jue']),
  'w-lingjie-tianyuan/yaoxue-pool-guardian': Object.freeze(['wanyao-shouwang-bian']),
  'w-lingjie-lingzu/hualing-page': Object.freeze(['hualing-wuxing-jue', 'wuxing-lingdun']),
  'w-lingjie-tianyuan/qingming-drill-captain': Object.freeze(['qingming-zhanmo-jian']),
  'w-lingjie-fengyuan-clans/juyuan-trial-elder': Object.freeze(['shanyue-juyuan-quan', 'jingang-bumie-ti']),
  'w-lingjie-xuetian/xuegu-blood-elder': Object.freeze(['xuegu-shihun-zhua', 'xuegu-huaying-dun']),
  'w-lingjie-tianyuan/tianling-border-guard': Object.freeze(['tianling-huaxing-jue']),
  'w-lingjie-fengyuan-clans/wuguang-page': Object.freeze(['wuse-kongque-shenguang']),
  'w-lingjie-tianyuan/shengdao-disciple': Object.freeze(['shengdao-hudao-jian']),
  'w-lingjie-lingzu/linghuang-outer-guard': Object.freeze(['wuxing-benyuan-lingjue', 'hualing-tianmu']),
  'w-lingjie-xuetian/crystal-guard': Object.freeze(['xuanjing-shenguang-zhen', 'jingyuan-dun']),
  'w-lingjie-wilds/bahuang-pilgrim-guide': Object.freeze(['zhenling-xuemai-mishu']),
  'w-lingjie-wilds/manhuang-guide': Object.freeze(['huanyue-mishen-shu']),
  'w-lingjie-mojie/nirvana-front-attendant': Object.freeze(['fansheng-niepan-bian']),
});

// 每個藝術的合法擁有者：常規藝術恰好一位；真靈王盟的羅睺吞魔訣明文同屬王盟與羅睺。
export const LINGJIE_ART_OWNERS = (() => {
  const owners = {};
  for (const [id, def] of Object.entries(LINGJIE_ARTS)) owners[id] = new Set([def.owner]);
  for (const [sectId, ids] of Object.entries(LINGJIE_SECT_ARTS)) {
    for (const id of ids) {
      if (!owners[id]) owners[id] = new Set();
      owners[id].add(sectId);
    }
  }
  for (const [npcId, ids] of Object.entries(LINGJIE_NPC_ARTS)) {
    for (const id of ids) {
      if (!owners[id]) owners[id] = new Set();
      owners[id].add(npcId);
    }
  }
  return Object.freeze(Object.fromEntries(Object.entries(owners).map(([k, v]) => [k, Object.freeze([...v])])));
})();

// 藝術的漢字正名對照，供師門／測試／介面核對。
export const LINGJIE_ART_NAMES = Object.freeze(Object.fromEntries(Object.values(LINGJIE_ARTS).map((d) => [d.id, d.name])));

export function lingjieArtOwnerViolation(artId, owner) {
  return !LINGJIE_ART_OWNERS[artId]?.includes(owner);
}

// 新靈界藝術秘籍（非人界本脈秘籍）；持有可 study 學藝，師尊亦直接傳授。
export const LINGJIE_ART_MANUALS = Object.freeze(Object.fromEntries(
  Object.entries(LINGJIE_NEW_ARTS).map(([id, def]) => {
    const itemId = `w-lingjie-art/${id}-manual`;
    return [itemId, {
      id: itemId, name: `《${def.name}》秘笈`, ids: [`${id} manual`, `${id}-manual`, `${def.name}秘笈`, `《${def.name}》秘笈`],
      unit: '冊', type: 'book', book: { skill: id, max: 150 }, value: 26000, weight: 1,
      desc: `記載靈界專屬武學「${def.name}」的秘笈，只對應${def.owner}一脈；study 可修習${def.name}。`,
      kind: 'item', zone: 'w-lingjie-art',
    }];
  }),
));

// 五子同心魔操縱道具：魔匣／魔幡是實體媒介，不是法術或技能書。
export const LINGJIE_PUPPET_CONTROL_ITEMS = Object.freeze({
  'w-lingjie-mojie/wuzi-mohe': {
    id: 'w-lingjie-mojie/wuzi-mohe', name: '五子魔匣', ids: ['wuzi-mohe', '五子魔匣', '魔匣', '五子同心魔匣'], unit: '只', type: 'misc', value: 150000, weight: 3,
    puppetControl: { unit: 'wuzi-tongxinmo', slot: '匣', mode: '攻伐', entity: true },
    desc: '祭煉五子同心魔的魔匣，匣中封著五魔本命精血；持有後以 deploy 2 五子同心魔即可操縱實體出戰（佔 1 槽，可切換攻伐／替劫）。',
    kind: 'item', zone: 'w-lingjie-mojie',
  },
  'w-lingjie-mojie/wuzi-mofan': {
    id: 'w-lingjie-mojie/wuzi-mofan', name: '五子魔幡', ids: ['wuzi-mofan', '五子魔幡', '魔幡', '五魔幡'], unit: '面', type: 'misc', value: 120000, weight: 2,
    puppetControl: { unit: 'wuzi-tongxinmo', slot: '幡', mode: '替劫', entity: true },
    desc: '號令五子同心魔的魔幡，幡面以五魔精血繪成；持有後以 deploy 2 五子同心魔操縱實體，替劫模式可代主人承受傷害。',
    kind: 'item', zone: 'w-lingjie-mojie',
  },
});

export function lingjieManualId(artId) {
  if (LEGACY_IDS.has(artId)) {
    const human = { 'qingyuan-jianjue': 'qingyuan-jianjue', 'bixie-shenlei': 'bixie-shenlei', 'dageng-jianzhen': 'dageng-jianzhen', 'taiyi-chunyang': 'taiyi-chunyang', 'hansui-xuanbing': 'hansui-xuanbing', 'dayan-jue': 'dayan-jue', 'fansheng-zhenmo': 'fansheng-zhenmo' }[artId];
    return `w-fanren-human/${human}-manual`;
  }
  return LINGJIE_ART_MANUALS[`w-lingjie-art/${artId}-manual`] ? `w-lingjie-art/${artId}-manual` : null;
}

export function lingjieManualItems() {
  const inherited = Object.fromEntries(Object.entries(INHERITED_SOURCE).map(([id, src]) => {
    const key = `w-fanren-human/${id}-manual`;
    const name = `《${src.name}》秘笈`;
    return [key, {
      id: key, name, ids: [`${id} manual`, `${id}-manual`, `${src.name}秘笈`, name],
      unit: '冊', type: 'book', book: { skill: id, max: 150 }, value: 22000, weight: 1,
      desc: `記載「${src.name}」修練法門的本脈秘笈；靈界只由${LINGJIE_INHERITED_ARTS[id].label}傳承，不外傳其他門派。`,
      kind: 'item', zone: 'w-fanren-human',
    }];
  }).filter(([, v]) => v));
  const puppet = {
    'w-fanren-human/wuzi-tongxinmo-manual': {
      ...WUZI_PUPPET_TOME,
      id: 'w-fanren-human/wuzi-tongxinmo-manual', kind: 'item', zone: 'w-fanren-human',
    },
    ...LINGJIE_PUPPET_CONTROL_ITEMS,
  };
  return {
    ...inherited,
    ...LINGJIE_ART_MANUALS,
    ...puppet,
  };
}

function defineSkills(target, defs) {
  for (const [id, def] of Object.entries(defs)) if (!target[id]) target[id] = def;
  return target;
}

// 注入到 world.content.skills：新藝術全部安裝；本脈繼承藝術若技能表已有同名（共享人界版），
// 追加 lingjieFamily 供 learn 判斷同派，不覆寫人界 skill.family，確保兩界共存。
export function installLingjieArts(target) {
  const skills = target && target.skills && !Array.isArray(target.skills) && !target.type ? target.skills : target;
  if (!skills || typeof skills !== 'object') return skills;
  for (const [id, def] of Object.entries(LINGJIE_ARTS)) {
    // 元磁神光：即使共享世界先載入人界技能表，也要標記為靈界機會藝術並由機緣入口管理，
    // 不能成為任何 Lingjie 常規師父／NPC 的技能（其動作定義仍與人界同源）。
    if (def.lingjieOpportunity) {
      // 共享世界已有同名的人界元磁神光定義時不覆寫其物件（保留 SECT_ARTS 同一性與人界師父），
      // 只標記為靈界機緣藝術；純靈界（尚無定義）則安裝靈界專屬副本。
      if (!skills[id]) skills[id] = def;
      else {
        skills[id].lingjieArt = true;
        skills[id].lingjieOpportunity = true;
        skills[id].lingjieOwner = 'special:yuanci';
      }
      continue;
    }
    if (!skills[id]) {
      skills[id] = def;
      continue;
    }
    if (def.lingjieInherited) {
      skills[id].lingjieFamily = def.family;
      skills[id].lingjieOwner = def.owner;
      skills[id].lingjieInherited = true;
    }
  }
  return skills;
}

// 取得某藝術的傳授歸屬 family（learn 的同派判定用）。
export function lingjieFamilyForArt(artId) {
  return LINGJIE_ARTS[artId]?.family || null;
}

// 給純靈界／共用世界：把新藝術秘籍與 Wuzi 魔匣魔幡放進世界原型（若尚無）。
export function installLingjieArtItems(world) {
  const items = lingjieManualItems();
  for (const [id, def] of Object.entries(items)) {
    if (world?.protos && !world.protos.has(id)) world.protos.set(id, { ...def });
    if (world?.content?.items && !world.content.items[id]) world.content.items[id] = { ...def };
  }
  return items;
}

export default LINGJIE_ARTS;
