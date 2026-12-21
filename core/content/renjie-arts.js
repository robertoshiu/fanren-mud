// v130《凡人修仙傳・人界篇》25 派獨立功法表（每派 1 鎮派內功＋2 武學，76 門）。
// 嚴格隔離：每門藝術 id 唯一、歸屬單一人界門派（family rj-*），不覆寫靈界／仙界既有技能。
// 安裝方式：installRenjieWorld() 掛載人界板塊前呼叫 installRenjieArts(world.content.skills)。
// [id, 名稱, 類別, 所屬門派, 招式1, 招式2, 描述]
const ART_SPECS = [
  ['rj-changchun-gong', '長春功', 'force', 'rj-qixuan', '長春回元', '枯木逢春', '七玄門鎮派長春功，吐納長春靈氣、緩慢溫養肉身與經脈，人界最穩健的長生入門心法之一。'],
  ['rj-qixuan-tiequan', '七玄鐵拳', 'unarmed', 'rj-qixuan', '鐵拳碎骨', '七玄連擊', '七玄門外門武學七玄鐵拳，拳風樸實無華卻沉猛有力，是凡人踏入修仙的第一套護身拳法。'],
  ['rj-zhayan-jianfa', '眨眼劍法', 'sword', 'rj-qixuan', '眨眼劍光', '連眨三劍', '七玄門墨大夫一脈秘傳眨眼劍法，出劍快如眨眼，對手未及看清已連中三劍。'],
  ['rj-qingyuan-xinfa', '青元心法', 'force', 'rj-huangfeng', '青元吐納', '劍心澄明', '黃楓谷青元心法，以木靈之氣溫養經脈、澄明劍心，是青元劍訣與辟邪神雷劍的根基。'],
  ['rj-qingyuan-jianjue', '青元劍訣', 'sword', 'rj-huangfeng', '青元劍芒', '青竹蜂雲', '黃楓谷青元劍訣人界傳承，以青竹蜂雲劍氣層層疊浪，劍勢如竹林無窮無盡。'],
  ['rj-bixie-shenlei-jian', '辟邪神雷劍', 'sword', 'rj-huangfeng', '辟邪雷光', '神雷誅魔', '黃楓谷鎮派絕學辟邪神雷劍，引天雷入劍、專誅妖邪魔祟，對魔道功法有天然克制。'],
  ['rj-sunv-lunhui-gong', '素女輪迴功', 'force', 'rj-yanyue', '素女迴元', '輪迴映月', '掩月宗素女輪迴功法，以月華素氣輪轉周身經脈，攻守圓融、心境澄明。'],
  ['rj-sunv-huilan-jian', '素女迴環劍', 'sword', 'rj-yanyue', '素女迴環', '圓月照影', '掩月宗入門劍術素女迴環劍，劍光成環往復不絕，守中有攻。'],
  ['rj-dianfeng-peiyuan-jian', '顛鳳培元劍', 'sword', 'rj-yanyue', '顛鳳展翼', '培元劍鳴', '掩月宗鎮派絕學顛鳳培元劍，劍勢如鳳翼倒捲，與《素女輪迴功》同源共鳴。'],
  ['rj-yushou-xinfa', '御獸心法', 'force', 'rj-lingshou', '百獸歸心', '靈獸附體', '靈獸山御獸心法，以神識與百獸交感，溫養靈脈、堅固神魂。'],
  ['rj-yushou-lingqi-jue', '御獸靈契訣', 'spells', 'rj-lingshou', '靈契馭獸', '百獸回應', '靈獸山御獸靈契訣，以神識結成靈契驅使百獸合擊，獸潮之中聲勢大盛。'],
  ['rj-baishou-heji-zhen', '百獸合擊陣', 'spells', 'rj-lingshou', '百獸奔騰', '合擊獸潮', '靈獸山鎮派絕學百獸合擊陣，聚群獸之力於一擊，獸潮過處山石俱碎。'],
  ['rj-baimai-lianbao-jue', '百脈煉寶訣', 'force', 'rj-luoyun', '百脈溫寶', '煉寶歸元', '落雲宗百脈煉寶訣，以百脈靈氣溫養法寶、穩固丹基，是落雲宗鎮派內功。'],
  ['rj-luoyun-jianzhen', '落雲劍陣', 'sword', 'rj-luoyun', '落雲奔劍', '千雲劍幕', '落雲宗落雲劍陣，劍氣如層雲垂落，遮天蔽日壓向敵陣。'],
  ['rj-bailing-dunfa', '百靈遁法', 'spells', 'rj-luoyun', '百靈遁影', '靈光化遁', '落雲宗鎮派絕學百靈遁法，借百靈之氣化光遁走，瞬息脫出重圍。'],
  ['rj-huayi-mogong', '化意魔功', 'force', 'rj-huayi', '化意歸元', '魔意綿掌', '化意門化意魔功，以魔意化勁、綿柔不絕，中掌者經脈漸被魔氣侵蝕。'],
  ['rj-huayi-tianmo-zhang', '化意天魔掌', 'unarmed', 'rj-huayi', '化意掌勁', '天魔折梅', '化意門天魔掌法，掌力陰柔詭異，拍中者只覺經脈如遭魔意侵蝕。'],
  ['rj-jiuguomeng-zhenya-yin', '九國盟鎮壓印', 'spells', 'rj-huayi', '盟印鎮壓', '九國封靈', '化意門鎮派絕學九國盟鎮壓印，結九國盟約之印鎮壓敵手靈力與神魂。'],
  ['rj-gujian-xin-jue', '古劍心訣', 'force', 'rj-gujian', '劍心通明', '古劍養氣', '古劍門古劍心訣，以古劍意溫養劍心、蓄養劍氣，沉穩雄渾。'],
  ['rj-gujian-jiuxiao-zhan', '古劍九霄斬', 'sword', 'rj-gujian', '九霄一斬', '古劍鳴空', '古劍門古劍九霄斬，一劍上引九霄劍意，古樸雄渾、斬鐵如泥。'],
  ['rj-wanjian-guizong', '萬劍歸宗', 'sword', 'rj-gujian', '萬劍朝宗', '劍海無邊', '古劍門鎮派絕學萬劍歸宗，萬劍齊鳴同歸一宗，劍海壓境無處可避。'],
  ['rj-dianfeng-peiyuan-gong', '顛鳳培元功', 'force', 'rj-hehuan', '顛鳳回春', '培元養鼎', '合歡宗顛鳳培元功，可將道侶功力按比例反哺己身，為人界最著名的雙修心法。'],
  ['rj-hehuan-xiaohun-gong', '合歡銷魂功', 'spells', 'rj-hehuan', '銷魂魔音', '合歡魅影', '合歡宗入門魔功合歡銷魂功，以靡靡魔音與幻影動搖對手心神。'],
  ['rj-hongfen-kulou-jue', '紅粉骷髏訣', 'spells', 'rj-hehuan', '紅粉迷魂', '骷髏幻影', '合歡宗鎮派絕學紅粉骷髏訣，紅粉幻相之下暗藏白骨殺機，最為陰毒。'],
  ['rj-xueling-yinli-jue', '血靈陰力訣', 'force', 'rj-guiling', '血靈淬體', '陰力歸魂', '鬼靈門血靈陰力訣，以血靈陰氣淬煉肉身與魂魄，陰寒刺骨。'],
  ['rj-xueling-dafa', '血靈大法', 'spells', 'rj-guiling', '血靈噬魂', '百鬼夜行', '鬼靈門血靈大法，以血靈之氣驅使百鬼，陰風過處神魂俱寒。'],
  ['rj-baigui-yexing-fan', '百鬼夜行幡', 'spells', 'rj-guiling', '陰幡引鬼', '陰幡招魂', '鬼靈門鎮派絕學百鬼夜行幡，幡動則百鬼夜行、陰兵聽令，圍噬來敵。'],
  ['rj-moyan-zhenhuo-jue', '魔焰真火訣', 'force', 'rj-moyan', '魔焰真火', '烈焰焚魂', '魔焰門魔焰真火訣，以魔火淬煉真元，出手便是焚魂烈焰。'],
  ['rj-qianlan-moyan-jue', '乾藍魔焰訣', 'spells', 'rj-moyan', '乾藍魔焰', '藍焰怒濤', '魔焰門乾藍魔焰訣，藍焰焚魂爍骨，火海鋪開時連法寶靈光都被燒得黯淡。'],
  ['rj-xiuluo-huohai', '修羅火海', 'spells', 'rj-moyan', '修羅火起', '火海焚天', '魔焰門鎮派絕學修羅火海，召修羅魔火鋪成火海，焚盡一切阻路之敵。'],
  ['rj-yuling-xinjing', '御靈心經', 'force', 'rj-yuling', '靈識御蟲', '萬獸聽令', '御靈宗御靈心經，以神識分化萬千驅策靈蟲，念動之間萬蟲聽令。'],
  ['rj-yuling-yinmo-gong', '御靈陰魔功', 'spells', 'rj-yuling', '陰魔驅獸', '千蟲噬靈', '御靈宗御靈陰魔功，以陰魔之氣驅策靈蟲妖獸，蟲雲遮天噬人骨髓。'],
  ['rj-qianchong-wanshou-jue', '千蟲萬獸訣', 'spells', 'rj-yuling', '千蟲蔽日', '萬獸奔襲', '御靈宗鎮派絕學千蟲萬獸訣，千蟲萬獸齊出，蟲潮獸浪吞沒敵陣。'],
  ['rj-taiyi-chunyang-jue', '太一純陽訣', 'force', 'rj-taiyi-mortal', '純陽真氣', '太一歸元', '太一門太一純陽訣，純陽真氣至剛至正，專克陰寒魔功。'],
  ['rj-zhiyang-qiankun-huo', '至陽乾坤火', 'spells', 'rj-taiyi-mortal', '至陽焚邪', '乾坤一炬', '太一門至陽乾坤火，純陽金火專克陰邪魔功，一炬之下邪祟盡銷。'],
  ['rj-dageng-jianzhen', '大庚劍陣', 'sword', 'rj-taiyi-mortal', '大庚劍氣', '劍陣圍殺', '太一門鎮派絕學大庚劍陣，以庚金劍氣布成劍陣，萬劍攢刺無堅不摧。'],
  ['rj-wanfa-guiyi-jue', '萬法歸一訣', 'force', 'rj-tiandao', '萬法歸宗', '正道破魔', '天道盟萬法歸一訣，融正道諸派法理於一爐，破魔驅邪最為中正平和。'],
  ['rj-mingwang-jue', '明王訣', 'force', 'rj-tiandao', '明王鎮魔', '不動獅吼', '明王訣為佛門護道體修法，觀想明王法相鎮壓心魔，怒吼之下邪法自潰。'],
  ['rj-zhengdao-pomo-zhang', '破魔金剛掌', 'unarmed', 'rj-tiandao', '金剛破魔', '掌鎮邪祟', '天道盟破魔金剛掌，掌力剛猛如金剛伏魔，正氣所至邪祟自避。'],
  ['rj-zhengdao-pomo-zhen', '正道破魔陣', 'spells', 'rj-tiandao', '正道金光', '破魔大陣', '天道盟鎮派絕學正道破魔陣，集正道諸法結成大陣，魔氣入陣即潰。'],
  ['rj-baishou-qianji-jue', '百巧千機訣', 'force', 'rj-baishou', '千機流轉', '巧匠鑄靈', '百巧院百巧千機訣，以靈氣驅動千機樞紐，煉器佈陣皆賴此功。'],
  ['rj-baishou-liuhuo-zhen', '百巧流火陣', 'spells', 'rj-baishou', '流火連珠', '百巧陣列', '百巧院百巧流火陣，以陣旗引動流火連珠，兼可溫養法器、破甲焚敵。'],
  ['rj-gubao-zhongzhu-shu', '古寶重鑄術', 'spells', 'rj-baishou', '古寶重光', '重鑄靈紋', '百巧院鎮派絕學古寶重鑄術，能以靈火重鑄殘損古寶、重煥靈紋。'],
  ['rj-tianxing-yuanci-gong', '元磁神光訣', 'force', 'rj-tianxing', '磁光護體', '元磁周天', '天星宮元磁神光訣，借元磁之力護體流轉、牵引萬般法寶。'],
  ['rj-tianxing-yuanci-jian', '天星元磁劍', 'sword', 'rj-tianxing', '元磁劍光', '天星引力', '天星宮天星元磁劍，劍附元磁之力牽引敵手法寶，劍光如星墜海。'],
  ['rj-xinghe-yuanci-jianzhen', '星河元磁劍陣', 'sword', 'rj-tianxing', '星河流轉', '磁陣鎮壓', '天星宮鎮派絕學星河元磁劍陣，以星河為陣、元磁為鎖，鎮壓陣中一切。'],
  ['rj-liudao-jimo-gong', '六道極魔功', 'force', 'rj-nixing', '六道魔輪', '極魔解體', '逆星盟六道極魔功，逆行六道魔氣、以魔淬體，狠辣決絕。'],
  ['rj-tuotian-mogong', '托天魔功', 'unarmed', 'rj-nixing', '托天魔勁', '魔體搬山', '逆星盟入門魔功托天魔功，以魔氣鍛體、力可托天，肉身堅逾精鋼。'],
  ['rj-tianmo-jieti-dafa', '天魔解體大法', 'spells', 'rj-nixing', '魔血燃魂', '解體爆靈', '逆星盟鎮派絕學天魔解體大法，燃血解體爆出十倍魔威，是同歸於盡的狠招。'],
  ['rj-miaoyin-qingxin-jue', '妙音清心訣', 'force', 'rj-miaoyin', '清心琴音', '音波護體', '妙音門妙音清心訣，以琴音洗滌心神、音波凝成護體靈障。'],
  ['rj-miaoyin-tianmei-jue', '妙音天魅訣', 'spells', 'rj-miaoyin', '天魅幻音', '妙音攝魂', '妙音門妙音天魅訣，音波化刃、以樂入道，攝魂亂神於無形。'],
  ['rj-zidian-ningyin-jian', '紫電凝音劍', 'sword', 'rj-miaoyin', '紫電凝音', '凝音成刃', '妙音門鎮派絕學紫電凝音劍，以音凝劍、紫電隨音而至，迅疾難防。'],
  ['rj-yinluo-shaxue-gong', '陰羅煞血功', 'force', 'rj-yinluo', '煞血煉體', '陰羅血遁', '陰羅宗陰羅煞血功，以煞血煉體、化血遁走，陰森詭譎。'],
  ['rj-yinluo-guizhua', '陰羅鬼爪', 'unarmed', 'rj-yinluo', '陰羅爪勁', '攝魂魔音', '陰羅宗陰羅鬼爪，爪帶陰魂之氣，抓中神魂動搖、血肉枯萎。'],
  ['rj-wuzi-tongxin-mo-gong', '五子同心魔功', 'spells', 'rj-yinluo', '五魔合擊', '同心破識', '陰羅宗鎮派絕學五子同心魔功，五魔一心合擊，破敵神識如摧枯拉朽。'],
  ['rj-xiaoji-hanbing-jue', '小極寒冰訣', 'force', 'rj-xiaoji', '寒髓凝冰', '極冰封脈', '小極宮小極寒冰訣，以寒髓真氣凍結經脈法寶，人界冰系第一心法。'],
  ['rj-xuanbing-zhang', '玄冰掌', 'unarmed', 'rj-xiaoji', '玄冰掌勁', '寒脈封經', '小極宮入門掌法玄冰掌，掌緣凝霜、觸物成冰。'],
  ['rj-hanli-xuanbing-jue', '寒驪玄冰訣', 'spells', 'rj-xiaoji', '寒驪冰勁', '玄冰千里', '小極宮鎮派絕學寒驪玄冰訣，寒驪真氣所過千里冰封。'],
  ['rj-dayan-jue', '大衍訣', 'force', 'rj-dayan', '大衍神識', '衍算天機', '大衍神宗大衍訣，以神識推演天機、分化千念，為傀儡與陣法之學的根本。'],
  ['rj-qianji-kuilei-shu', '千機傀儡術', 'spells', 'rj-dayan', '千機傀儡', '傀儡圍殺', '大衍宗千機傀儡術，以神識分控傀儡結陣圍殺。'],
  ['rj-dazhoutian-yansuan', '大周天衍算', 'spells', 'rj-dayan', '周天推演', '天機鎖敵', '大衍宗鎮派絕學大周天衍算，百八念頭周天推演，算盡敵手破綻。'],
  ['rj-fansheng-zhenmo-gong', '梵聖真魔功・人界殘卷', 'force', 'rj-dajin-tianmo', '梵聖魔息', '天魔煉體', '天魔宗所藏《梵聖真魔功》人界殘卷，僅存煉體與魔息入門篇，卻已足夠橫行人界魔道。'],
  ['rj-tianmo-zhenshi', '天魔真身', 'unarmed', 'rj-dajin-tianmo', '魔身顯化', '天魔戰體', '天魔宗天魔真身，凝魔氣成戰體、肉身硬撼法寶。'],
  ['rj-huashan-moyu', '化神魔域', 'spells', 'rj-dajin-tianmo', '魔域展開', '化神魔壓', '天魔宗鎮派絕學化神魔域，展開魔氣領域壓制敵手境界與法寶。'],
  ['rj-mulan-shengqin-jue', '聖禽靈元訣', 'force', 'rj-mulan', '聖禽靈息', '神師聚元', '慕蘭法士聖禽靈元訣，借聖禽靈脈溫養法力、凝聚神師真元。'],
  ['rj-shengqin-jiangshen-zhan', '聖禽降神斬', 'blade', 'rj-mulan', '聖禽降世', '神師斬靈', '慕蘭法士部族聖禽降神斬，請降聖禽神念附刀而上，一刀劈開護體靈光。'],
  ['rj-shengqin-heji-fazhen', '聖禽合擊法陣', 'spells', 'rj-mulan', '聖禽合擊', '神師聯陣', '慕蘭法士鎮派絕學聖禽合擊法陣，諸神師聯手引聖禽之威合擊破敵。'],
  ['rj-jiyin-xuangu-gong', '極陰玄骨功', 'force', 'rj-jiyin', '玄骨噬陰', '極陰鬼火', '極陰島極陰玄骨功，以陰氣淬骨煉屍，陰寒入骨、鬼火噬魂。'],
  ['rj-xuanyin-guizhua', '玄陰鬼爪', 'unarmed', 'rj-jiyin', '玄陰爪勁', '鬼爪穿心', '極陰島玄陰鬼爪，爪風挾陰火，直取修士心脈。'],
  ['rj-lianzhi-mifa', '煉屍秘法', 'spells', 'rj-jiyin', '煉屍聚煞', '陰屍聽令', '極陰島鎮派絕學煉屍秘法，以陰火煞氣煉屍成兵、驅之如臂。'],
  ['rj-liefeng-huayu-jue', '裂風化羽訣', 'force', 'rj-liefeng', '化羽乘風', '裂風護體', '裂風妖島裂風化羽訣，化妖禽之羽乘風化風，遁速人界罕見。'],
  ['rj-fenglei-dunshu', '風雷遁術', 'spells', 'rj-liefeng', '風雷遁影', '碧焰焚風', '裂風妖島風雷遁術，身化風雷瞬息遁走，遁光過處碧焰翻捲。'],
  ['rj-biyan-fenghuo-jue', '碧焰焚風訣', 'spells', 'rj-liefeng', '碧焰沖霄', '風雷裂空', '裂風妖島鎮派絕學碧焰焚風訣，引碧焰焚風、挾風雷裂空而至。'],
  ['rj-fujia-xueji-gong', '付家血祭功', 'force', 'rj-fujia', '血祭凝元', '元武拘魂', '越國付家血祭功，以血為引凝聚元力、拘魂煉屍，陰邪異常。'],
  ['rj-fujia-mifa', '付家秘法', 'spells', 'rj-fujia', '血祭秘術', '元武血咒', '越國元武付家秘法，以血祭拘魂、煉屍守祠，陰森可怖。'],
  ['rj-fujia-xueji-zhi-shu', '血祭之術', 'spells', 'rj-fujia', '血祭成陣', '血陣噬魂', '付家鎮派絕學血祭之術，以血成陣、血靈噬魂，為付家壓箱底手段。'],
];

function actionsFor(name, m1, m2) {
  return [
    `$N催動「${name}」，一式「${m1}」直取$n的$l。`,
    `$N身形一轉，「${name}」的「${m2}」後發先至，重重落向$n的$l。`,
    `$N低喝一聲，「${name}」的「${m2}」之勢鋪天蓋地，罩向$n的$l。`,
  ];
}

function buildArt(id, name, cat, owner, m1, m2, desc) {
  const kind = cat === 'force' ? 'force' : 'art';
  return [id, {
    id, name,
    type: 'special',
    cats: kind === 'force' ? ['force'] : [cat, 'parry'],
    family: owner,
    owner,
    renjieArt: true,
    renjieOwner: owner,
    breakthrough: 8,
    dazuo: kind === 'force' ? 1.25 : 1.15,
    desc,
    actions: actionsFor(name, m1, m2),
    parryMsgs: [`$n周身靈光一閃，以「${name}」的護體真氣化去這一擊。`],
    performs: {
      [`${id}-1`]: { name: `${name}・初式`, kind: 'damage', mult: kind === 'force' ? 1.6 : 1.85, cost: 20, minLevel: 1, msg: `{HIY}$N催動「${name}」，「${m1}」破空而出，直取$n的$l！{NOR}` },
      [`${id}-2`]: { name: `${name}・絕式`, kind: 'aoe', mult: 1.5, cost: 40, minLevel: 60, msg: `{HIY}$N周身靈光大盛，「${name}」的「${m2}」如狂潮般捲向四周，$n被逼得連退數步！{NOR}` },
    },
  }];
}

export const RENJIE_ARTS = Object.freeze(Object.fromEntries(
  ART_SPECS.map(([id, name, cat, owner, m1, m2, desc]) => buildArt(id, name, cat, owner, m1, m2, desc)),
));
export const RENJIE_ART_IDS = Object.freeze(Object.keys(RENJIE_ARTS));
export const RENJIE_ART_MOVES = Object.freeze(Object.fromEntries(
  ART_SPECS.map(([id, , , , m1, m2]) => [id, Object.freeze([m1, m2])]),
));

// 25 派人界師承功法配表：每派 1 鎮派內功（force）＋2 門武學（入門／鎮派絕學）。
export const RENJIE_SECT_FORCE = Object.freeze({
  'rj-qixuan': 'rj-changchun-gong',
  'rj-huangfeng': 'rj-qingyuan-xinfa',
  'rj-yanyue': 'rj-sunv-lunhui-gong',
  'rj-lingshou': 'rj-yushou-xinfa',
  'rj-luoyun': 'rj-baimai-lianbao-jue',
  'rj-huayi': 'rj-huayi-mogong',
  'rj-gujian': 'rj-gujian-xin-jue',
  'rj-hehuan': 'rj-dianfeng-peiyuan-gong',
  'rj-guiling': 'rj-xueling-yinli-jue',
  'rj-moyan': 'rj-moyan-zhenhuo-jue',
  'rj-yuling': 'rj-yuling-xinjing',
  'rj-taiyi-mortal': 'rj-taiyi-chunyang-jue',
  'rj-tiandao': 'rj-wanfa-guiyi-jue',
  'rj-baishou': 'rj-baishou-qianji-jue',
  'rj-tianxing': 'rj-tianxing-yuanci-gong',
  'rj-nixing': 'rj-liudao-jimo-gong',
  'rj-miaoyin': 'rj-miaoyin-qingxin-jue',
  'rj-yinluo': 'rj-yinluo-shaxue-gong',
  'rj-xiaoji': 'rj-xiaoji-hanbing-jue',
  'rj-dayan': 'rj-dayan-jue',
  'rj-dajin-tianmo': 'rj-fansheng-zhenmo-gong',
  'rj-mulan': 'rj-mulan-shengqin-jue',
  'rj-jiyin': 'rj-jiyin-xuangu-gong',
  'rj-liefeng': 'rj-liefeng-huayu-jue',
  'rj-fujia': 'rj-fujia-xueji-gong',
});
export const RENJIE_SECT_ENTRY = Object.freeze({
  'rj-qixuan': 'rj-qixuan-tiequan',
  'rj-huangfeng': 'rj-qingyuan-jianjue',
  'rj-yanyue': 'rj-sunv-huilan-jian',
  'rj-lingshou': 'rj-yushou-lingqi-jue',
  'rj-luoyun': 'rj-luoyun-jianzhen',
  'rj-huayi': 'rj-huayi-tianmo-zhang',
  'rj-gujian': 'rj-gujian-jiuxiao-zhan',
  'rj-hehuan': 'rj-hehuan-xiaohun-gong',
  'rj-guiling': 'rj-xueling-dafa',
  'rj-moyan': 'rj-qianlan-moyan-jue',
  'rj-yuling': 'rj-yuling-yinmo-gong',
  'rj-taiyi-mortal': 'rj-zhiyang-qiankun-huo',
  'rj-tiandao': 'rj-zhengdao-pomo-zhang',
  'rj-baishou': 'rj-baishou-liuhuo-zhen',
  'rj-tianxing': 'rj-tianxing-yuanci-jian',
  'rj-nixing': 'rj-tuotian-mogong',
  'rj-miaoyin': 'rj-miaoyin-tianmei-jue',
  'rj-yinluo': 'rj-yinluo-guizhua',
  'rj-xiaoji': 'rj-xuanbing-zhang',
  'rj-dayan': 'rj-qianji-kuilei-shu',
  'rj-dajin-tianmo': 'rj-tianmo-zhenshi',
  'rj-mulan': 'rj-shengqin-jiangshen-zhan',
  'rj-jiyin': 'rj-xuanyin-guizhua',
  'rj-liefeng': 'rj-fenglei-dunshu',
  'rj-fujia': 'rj-fujia-mifa',
});
export const RENJIE_SECT_ULTIMATE = Object.freeze({
  'rj-qixuan': 'rj-zhayan-jianfa',
  'rj-huangfeng': 'rj-bixie-shenlei-jian',
  'rj-yanyue': 'rj-dianfeng-peiyuan-jian',
  'rj-lingshou': 'rj-baishou-heji-zhen',
  'rj-luoyun': 'rj-bailing-dunfa',
  'rj-huayi': 'rj-jiuguomeng-zhenya-yin',
  'rj-gujian': 'rj-wanjian-guizong',
  'rj-hehuan': 'rj-hongfen-kulou-jue',
  'rj-guiling': 'rj-baigui-yexing-fan',
  'rj-moyan': 'rj-xiuluo-huohai',
  'rj-yuling': 'rj-qianchong-wanshou-jue',
  'rj-taiyi-mortal': 'rj-dageng-jianzhen',
  'rj-tiandao': 'rj-zhengdao-pomo-zhen',
  'rj-baishou': 'rj-gubao-zhongzhu-shu',
  'rj-tianxing': 'rj-xinghe-yuanci-jianzhen',
  'rj-nixing': 'rj-tianmo-jieti-dafa',
  'rj-miaoyin': 'rj-zidian-ningyin-jian',
  'rj-yinluo': 'rj-wuzi-tongxin-mo-gong',
  'rj-xiaoji': 'rj-hanli-xuanbing-jue',
  'rj-dayan': 'rj-dazhoutian-yansuan',
  'rj-dajin-tianmo': 'rj-huashan-moyu',
  'rj-mulan': 'rj-shengqin-heji-fazhen',
  'rj-jiyin': 'rj-lianzhi-mifa',
  'rj-liefeng': 'rj-biyan-fenghuo-jue',
  'rj-fujia': 'rj-fujia-xueji-zhi-shu',
});

// 25 派全功法配表（force、entry、ultimate，再補任何歸屬本派的額外藝術如明王訣）。
export const RENJIE_SECT_ARTS = Object.freeze(Object.fromEntries(
  Object.keys(RENJIE_SECT_FORCE).map((sid) => {
    const list = [RENJIE_SECT_FORCE[sid], RENJIE_SECT_ENTRY[sid], RENJIE_SECT_ULTIMATE[sid]];
    for (const [aid, def] of Object.entries(RENJIE_ARTS)) {
      if (def.owner === sid && !list.includes(aid)) list.push(aid);
    }
    return [sid, Object.freeze(list)];
  }),
));

export const RENJIE_ART_OWNERS = Object.freeze(RENJIE_ART_IDS.reduce((m, id) => {
  const owner = RENJIE_ARTS[id]?.owner;
  if (owner) (m[id] ||= []).push(owner);
  return m;
}, {}));

export function renjieArtsForSect(sectId) {
  return RENJIE_SECT_ARTS[sectId] || [];
}

export function renjieEnableForArts(artIds = []) {
  const enable = {};
  for (const a of artIds) {
    const def = RENJIE_ARTS[a];
    if (!def) continue;
    for (const c of def.cats || []) {
      if (c === 'parry' && def.type === 'special' && def.cats[0] !== 'parry') continue;
      if (!enable[c]) enable[c] = a;
    }
  }
  return enable;
}

export function installRenjieArts(skillsObj) {
  if (!skillsObj || typeof skillsObj !== 'object') return;
  for (const [id, def] of Object.entries(RENJIE_ARTS)) if (!skillsObj[id]) skillsObj[id] = def;
}

export default RENJIE_ARTS;

