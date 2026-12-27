// v133《凡人修仙傳・人界篇》26 派獨立功法表（含拆分天南・太真門 rj-taizhen 與大晉・太一門 rj-taiyi-mortal）。
// 四條鐵律：
//   1. 功法與法寶／傀儡／異火嚴格分離（五子同心魔、天都屍歸 deploy，辟邪神雷／百鬼夜行幡／異火不作 learn 武學）。
//   2. 嚴禁張冠李戴與串棚（移除萬劍歸宗、七玄鐵拳、顛鳳培元劍、太一門大庚劍陣、至陽乾坤火等）。
//   3. 《元磁神光》回歸元磁神山機緣事件，移出天星宮常規師門。
//   4. 功法分類名實相符：force／sword／blade／staff／whip／unarmed／spells／dodge。
// [id, 名稱, 類別, 所屬門派, 招式1, 招式2, 描述]
const ART_SPECS = [
  // 1. 七玄門（rj-qixuan）：墨居仁私授《長春功》
  ['rj-zhengyang-jin', '正陽勁', 'force', 'rj-qixuan', '正陽蓄勁', '陽勁護體', '七玄門鎮派內功正陽勁，中正剛猛、固本培元，是七玄門外門與內門共通的築基武學心法。'],
  ['rj-xiangjia-gong', '象甲功', 'unarmed', 'rj-qixuan', '銅皮鐵骨', '象甲護體', '七玄門護身硬功象甲功，共分九層，修成後銅皮鐵骨、象甲護體，尋常刀劍難傷。'],
  ['rj-luoyan-bu', '羅煙步', 'dodge', 'rj-qixuan', '羅煙幻影', '化煙迷蹤', '七玄門世俗輕功羅煙步，步法輕靈如羅煙散逸，進退閃避難以捉摸。'],
  ['rj-zhayan-jianfa', '眨眼劍法', 'sword', 'rj-qixuan', '眨眼連刺', '疾影閃刺', '七玄門墨大夫一脈秘傳眨眼劍法，出劍快如眨眼，對手未及看清已連遭疾刺。'],
  ['rj-changchun-gong', '長春功', 'force', 'rj-qixuan', '火彈術', '纏繞術', '墨居仁私授修仙入門心法《長春功》，以木屬性靈氣築基並催動火彈術、纏繞術等基礎法術，人界最穩健的修仙根基功法。'],
  // 2. 黃楓谷（rj-huangfeng）——《青元劍訣》已與靈界青元宮統一為 qingyuan-jianjue
  ['rj-zhenyang-jue', '真陽訣', 'force', 'rj-huangfeng', '真陽吐納', '純陽運氣', '黃楓谷門人常修之正統內功真陽訣，靈力平和中正、易於進階。'],
  ['rj-sanzhuan-chongyuan-gong', '三轉重元功', 'force', 'rj-huangfeng', '重元一轉', '三轉歸元', '黃楓谷秘傳進階心法三轉重元功，將法力反覆壓縮提純三轉，大幅提升結丹與突破底蘊。'],
  // 3. 掩月宗（rj-yanyue）
  ['rj-sunv-lunhui-gong', '素女輪迴功', 'force', 'rj-yanyue', '素女迴元', '輪迴映月', '掩月宗素女輪迴功，以月華素氣輪轉周身經脈，攻守圓融、心境澄明。'],
  ['rj-lunhui-shenguang', '輪迴神光', 'spells', 'rj-yanyue', '輪迴照心', '素月神光', '掩月宗鎮宗神通輪迴神光，素光一照直徹神魂，令敵心境動搖。'],
  ['rj-sunv-huilan-jian', '素女迴環劍', 'sword', 'rj-yanyue', '素女迴環', '圓月照影', '掩月宗正統劍術素女迴環劍，劍光成環往復不絕，守中有攻。'],
  // 4. 靈獸山（rj-lingshou）
  ['rj-yushou-jue', '御獸訣', 'force', 'rj-lingshou', '百獸歸心', '靈脈交感', '靈獸山御獸訣，以神識與百獸靈脈交感，溫養真元、穩固心神。'],
  ['rj-fuling-shu', '附靈術', 'spells', 'rj-lingshou', '妖魂附體', '附靈借力', '靈獸山秘術附靈術，引契約靈獸之魂暫附己身，短期暴漲戰力與氣血。'],
  ['rj-kuangbao-zhi-shu', '狂暴之術', 'spells', 'rj-lingshou', '獸血沸騰', '靈獸狂化', '靈獸山鎮派法術狂暴之術，催動妖獸血性狂暴猛攻，威勢駭人。'],
  // 5. 越國付家（rj-fujia）
  ['rj-fujia-lingjue', '付家靈訣', 'force', 'rj-fujia', '血元納氣', '元武凝靈', '越國元武付家家傳靈訣，以宗族靈脈引氣入體，根基深沉。'],
  ['rj-xuemai-yinling-shu', '血脈引靈術', 'spells', 'rj-fujia', '血脈牽引', '祖血共鳴', '付家血脈引靈術，以血脈感應並催動靈陣與法器威力。'],
  ['rj-fenxue-jinshu', '焚血禁術', 'spells', 'rj-fujia', '焚血催元', '血焰破禁', '付家壓箱底禁術焚血禁術，燃燒氣血換取一時爆發法力，狠辣決絕。'],
  // 6. 落雲宗（rj-luoyun）
  ['rj-baimai-lianbao-canpian', '百脈煉寶訣・殘篇', 'force', 'rj-luoyun', '百脈溫寶', '殘卷引靈', '落雲宗鎮派《百脈煉寶訣・殘篇》，以百脈靈氣溫養法寶、穩固丹基（靈界百造山存有完整真傳）。'],
  ['rj-qianlang-jue', '乾浪訣', 'dodge', 'rj-luoyun', '乾浪御風', '疊浪身法', '落雲宗衍生御風疊浪身法《乾浪訣》，身法如層浪起伏借勢騰挪，兼有靈力避法之效。'],
  ['rj-luoyun-jianzhen', '落雲劍陣', 'sword', 'rj-luoyun', '落雲奔劍', '千雲劍幕', '落雲宗落雲劍陣，劍氣如層雲垂落，遮天蔽日壓向敵陣。'],
  // 7. 古劍門（rj-gujian）
  ['rj-gujian-xin-jue', '古劍心訣', 'force', 'rj-gujian', '劍心通明', '古劍養氣', '古劍門古劍心訣，以古劍意溫養劍心、蓄養劍氣，沉穩雄渾。'],
  ['rj-xuefeng-jianfa', '雪風劍法', 'sword', 'rj-gujian', '雪捲寒鋒', '朔風斷刃', '古劍門正統劍術雪風劍法，劍勢如朔風捲雪，寒冽迅疾。'],
  ['rj-taibai-huaqi-shou', '太白化氣手', 'unarmed', 'rj-gujian', '太白劍氣手', '化氣破鋒', '古劍門以指掌化氣為劍的太白化氣手，近身亦可截脈破兵。'],
  // 8. 百巧院（rj-baishou）
  ['rj-baishou-qianji-jue', '百巧千機訣', 'force', 'rj-baishou', '千機流轉', '巧匠鑄靈', '百巧院百巧千機訣，以靈氣驅動千機樞紐，煉器佈陣皆賴此功。'],
  ['rj-baishou-liuhuo-zhen', '百巧流火陣', 'spells', 'rj-baishou', '流火連珠', '百巧火陣', '百巧院百巧流火陣，以陣旗引動流火連珠，兼可溫養法器、破甲焚敵。'],
  ['rj-chiyan-konghuo-shu', '赤炎控火術', 'spells', 'rj-baishou', '赤炎凝焰', '御火焚空', '百巧院赤炎控火術，精細操縱煉器與鬥法地火，灼敵而不損自身法器。'],
  // 9. 化意門（rj-huayi）——正道化意，非毒功門派
  ['rj-huayi-dujing', '化意神功', 'force', 'rj-huayi', '化意凝元', '虛實綿勁', '化意門鎮派內功《化意神功》，化天地靈氣為陰柔綿勁，攻守隨心、久戰愈韌。'],
  ['rj-xuandu-wuyun-jue', '化意靈霧訣', 'spells', 'rj-huayi', '靈霧迷蹤', '化意覆空', '化意門秘術《化意靈霧訣》，化靈元為漫天迷霧擾敵靈光與神識。'],
  ['rj-wandu-huagu-zhang', '化意綿骨掌', 'unarmed', 'rj-huayi', '化意透脈', '綿掌卸勁', '化意門正統掌法《化意綿骨掌》，以柔化剛、暗勁透脈。'],
  // 10. 合歡宗（rj-hehuan）
  ['rj-dianfeng-peiyuan-gong', '顛鳳培元功', 'force', 'rj-hehuan', '顛鳳回春', '培元養鼎', '合歡宗顛鳳培元功，可將道侶功力按比例反哺己身，為人界最著名的雙修心法。'],
  ['rj-xuanyue-xiyin-gong', '玄月吸陰功', 'spells', 'rj-hehuan', '玄月引陰', '月陰攝元', '合歡宗玄月吸陰功，引玄陰月華攝取對手靈元，陰柔詭秘。'],
  ['rj-hehuan-dafa', '合歡大法', 'spells', 'rj-hehuan', '合歡魅音', '情絲惑心', '合歡宗鎮派法術合歡大法，以魅術音律亂敵心神、奪人心志。'],
  // 11. 鬼靈門（rj-guiling）
  ['rj-wanling-zhenjing', '萬靈真經', 'force', 'rj-guiling', '萬靈歸陰', '血靈淬體', '鬼靈門鎮派心法萬靈真經，融萬靈精氣入陰元，為血靈大法根基。'],
  ['rj-xueling-dafa', '血靈大法', 'spells', 'rj-guiling', '血靈鑽', '血魔劍', '鬼靈門招牌攻伐秘術血靈大法，以血靈真元凝出血靈鑽與血魔劍，穿甲蝕魂威力絕倫。'],
  ['rj-xueling-mosha', '血靈魔煞', 'spells', 'rj-guiling', '魔煞凝爪', '血煞席捲', '鬼靈門血靈魔煞，化血靈真元為漫天魔煞，壓制敵方靈光與血氣。'],
  // 12. 魔焰門（rj-moyan）——零五色寒焰重疊字眼（禁乾藍／風離／黑水／玄玉／陰煞）
  ['rj-moyan-zhenhuo-jue', '魔焰真火訣', 'force', 'rj-moyan', '魔焰真火', '烈焰焚魂', '魔焰門魔焰真火訣，以赤魔烈火淬煉真元，出手便是焚魂烈焰。'],
  ['rj-chimo-fenyuan-shu', '赤魔焚元術', 'spells', 'rj-moyan', '赤魔燃靈', '焚元爆焰', '魔焰門赤魔焚元術，以赤紅魔焰焚燒敵方真元與護罩，霸道炙烈。'],
  ['rj-moyan-shixin-zhang', '魔焰噬心掌', 'unarmed', 'rj-moyan', '焰掌焚心', '魔火透脈', '魔焰門魔焰噬心掌，雙掌裹挾滾滾魔火直拍心脈，傷勢極難撲滅。'],
  // 13. 御靈宗（rj-yuling）
  ['rj-yuling-xinjing', '御靈心經', 'force', 'rj-yuling', '靈識御蟲', '萬獸聽令', '御靈宗御靈心經，以神識分化萬千驅策靈蟲，念動之間萬蟲聽令。'],
  ['rj-chongjia-shu', '蟲甲術', 'spells', 'rj-yuling', '玄蟲凝甲', '甲盾禦敵', '御靈宗蟲甲術，借靈蟲堅甲化為護體法甲，防禦極強。'],
  ['rj-xuanguang-huawu-jue', '炫光化物訣', 'spells', 'rj-yuling', '炫光化形', '萬象靈光', '御靈宗鎮派法術炫光化物訣，以靈光催動蟲獸異化合擊，幻化無窮。'],
  // 14. 天南・太真門（rj-taizhen，拆分自天南正道盟）
  ['rj-taizhen-chunyang-jue', '太真純陽訣', 'force', 'rj-taizhen', '純陽真氣', '太真歸元', '天南正道第一門太真門鎮派內功《太真純陽訣》，純陽真氣至剛至正，專克陰寒魔功。'],
  ['rj-taie-chunyang-jian', '太阿純陽劍', 'sword', 'rj-taizhen', '太阿陽芒', '純陽一劍', '天南太真門鎮派劍訣《太阿純陽劍》，劍光熾如烈陽，浩然無匹。'],
  ['rj-chunyang-wuji-yin', '純陽無極印', 'spells', 'rj-taizhen', '無極金印', '純陽鎮魔', '天南太真門至陽印法《純陽無極印》，印落如日墜九天，邪祟盡伏。'],
  // 15. 大晉・太一門（rj-taiyi-mortal，移回大晉正道區）
  ['rj-taiyi-huaqing-jue', '太一化清訣', 'force', 'rj-taiyi-mortal', '化清納氣', '太一澄清', '大晉道門魁首太一門鎮派內功《太一化清訣》，化萬氣歸於至清，人界道門第一心法。'],
  ['rj-taiyi-xuanyuan-jian', '太一玄元劍', 'sword', 'rj-taiyi-mortal', '玄元劍氣', '太一劍光', '大晉太一門鎮派劍道《太一玄元劍》，劍意玄遠中正，堂堂正正壓倒群魔。'],
  ['rj-taiqing-zhenmo-yin', '太清鎮魔印', 'spells', 'rj-taiyi-mortal', '太清靈印', '道門伏魔', '大晉太一門鎮派法印《太清鎮魔印》，以太清清氣結成道印，鎮封妖魔神魂。'],
  // 16. 天道盟（rj-tiandao）
  ['rj-haoran-zhengqi-jue', '浩然正氣訣', 'force', 'rj-tiandao', '浩然納氣', '正氣護體', '天道盟正統心法《浩然正氣訣》，養天地浩然之氣，百邪難侵。'],
  ['rj-tianluo-zhengong', '天羅真功', 'spells', 'rj-tiandao', '天羅靈網', '正道禁法', '天道盟諸派元嬰長老合參之正道困陣秘術《天羅真功》，結天羅靈網困鎖強敵與法寶。'],
  ['rj-zhengdao-fumo-yin', '正道伏魔印', 'spells', 'rj-tiandao', '伏魔掌印', '浩然鎮邪', '天道盟正統印法《正道伏魔印》，印光剛猛如金剛伏魔，正氣所至邪祟自避。'],
  ['rj-mingwang-jue', '明王訣', 'force', 'rj-tiandao', '明王法相', '不動明王金身', '原出大晉佛門（大禪寺／金剛宗）護道煉體秘訣，經天道盟佛修長老流傳天南，觀想不動明王法相凝鍊金身，鎮壓心魔、諸邪難侵。'],
  // 17. 慕蘭法士部族（rj-mulan）
  ['rj-roufeng-jue', '柔風訣', 'force', 'rj-mulan', '柔風運元', '朔風化勁', '慕蘭法士鎮派心法《柔風訣》，運氣如草原柔風綿綿無盡，兼利閃避騰挪。'],
  ['rj-hongchen-wanzhang', '紅塵萬丈', 'spells', 'rj-mulan', '紅塵幻影', '萬丈迷心', '慕蘭神師秘傳法術《紅塵萬丈》，以七情幻陣引敵沉淪紅塵幻境。'],
  ['rj-jingbing-dun', '晶冰盾', 'spells', 'rj-mulan', '晶冰凝壁', '寒盾禦法', '慕蘭法士防禦法術《晶冰盾》，瞬間凝出厚重晶冰護盾，抵禦強猛法攻。'],
  // 18. 天星宮（rj-tianxing）——《元磁神光》已移歸元磁神山機緣事件
  ['rj-xinggong-yinling-jue', '星宮引靈訣', 'force', 'rj-tianxing', '星辰納靈', '引靈周天', '天星宮鎮派心法《星宮引靈訣》，引星辰潮汐入體，靈力醇厚綿長。'],
  ['rj-taiyang-jue', '泰陽訣', 'spells', 'rj-tianxing', '泰陽照海', '日華焚陣', '天星宮正統法術《泰陽訣》，引烈日陽華化法術轟擊，克制海淵陰邪。'],
  ['rj-jinzhen-gong', '金真功', 'spells', 'rj-tianxing', '金真凝鋒', '銳金貫空', '天星宮秘傳金系功法《金真功》，凝銳金之氣成無匹金芒，破陣斬甲。'],
  // 19. 逆星盟（rj-nixing）
  ['rj-liuji-zhenmo-gong', '六極真魔功', 'force', 'rj-nixing', '六極化身', '六極魔火', '逆星盟六道極聖所修魔界六極始祖本命神通《六極真魔功》，可顯六極化身與六極魔火，狠辣霸道。'],
  ['rj-tuotian-mogong', '托天魔功', 'unarmed', 'rj-dajin-tianmo', '托天魔相', '血焰魔掌', '上古魔界托天魔祖所傳煉體神通《托天魔功》，流傳於大晉天魔宗／魔陀山一脈，顯化托天魔相與血焰魔掌，力可托天。'],
  ['rj-jieti-huaxing-shu', '解體化形術', 'spells', 'rj-nixing', '解體秘咒', '天魔解體', '逆星盟禁忌法術《解體化形術》，以血元解體爆發十倍魔威，亦可化形逃生。'],
  // 20. 妙音門（rj-miaoyin）
  ['rj-miaoyin-qingxin-jue', '妙音清心訣', 'force', 'rj-miaoyin', '清心琴音', '音波護體', '妙音門妙音清心訣，以琴音洗滌心神、音波凝成護體靈障。'],
  ['rj-miaoyin-tianmei-jue', '妙音天魅訣', 'spells', 'rj-miaoyin', '天魅幻音', '魅音波刃', '妙音門妙音天魅訣，音波化刃、以樂入道，擾亂敵手神識於無形。'],
  ['rj-tianyin-shehun-qu', '天音攝魂曲', 'spells', 'rj-miaoyin', '天音震魂', '攝魂餘音', '妙音門鎮派音律法術《天音攝魂曲》，曲聲入耳便攝敵神魂，防不勝防。'],
  // 21. 極陰島（rj-jiyin）——天都屍實體歸入 deploy 三槽系統
  ['rj-xuanyin-jing', '玄陰經', 'force', 'rj-jiyin', '玄陰魔火', '陰魔斬', '極陰島與玄骨上人一脈至陰寶典《玄陰經》，採地底極陰之氣淬骨凝元，兼修玄陰魔火與陰魔斬。'],
  ['rj-tiandu-shihuo', '天都屍火', 'spells', 'rj-jiyin', '天都陰火', '屍火焚魂', '極陰島秘傳法術《天都屍火》，以極陰死氣催動慘綠鬼火，專灼修士神魂與護罩。'],
  ['rj-lihun-shu', '離魂術', 'spells', 'rj-jiyin', '陰風離魂', '攝魄奪神', '極陰島陰毒法術《離魂術》，強震對手魂魄使其暫時失神。'],
  // 22. 裂風妖島（rj-liefeng）
  ['rj-liefeng-yaodian', '裂風妖典', 'force', 'rj-liefeng', '裂風納元', '妖風護體', '裂風妖島鎮派內功《裂風妖典》，引暴烈海風入體淬鍊妖元，奠定疾風遁術根基。'],
  ['rj-jifeng-jiubian', '疾風九變', 'dodge', 'rj-liefeng', '疾風掠影', '九變御風', '裂風妖島鎮派身法《疾風九變》，遁速隨風勢九度變換，迅疾難測。'],
  ['rj-xueying-dun', '血影遁', 'dodge', 'rj-guiling', '血影瞬閃', '化血疾遁', '鬼靈門秘傳血道遁術《血影遁》，身化血影破空疾遁，轉瞬數百丈。'],
  ['rj-nifeng-shu', '匿風術', 'dodge', 'rj-liefeng', '匿跡乘風', '風隱潛行', '裂風妖島隱匿遁術《匿風術》，將氣息融於海風之中，偷襲脫身皆妙。'],
  // 23. 陰羅宗（rj-yinluo）——五子同心魔維持 deploy 獨立實體槽
  ['rj-tiansha-zhenmo-gong', '陰羅真經', 'force', 'rj-yinluo', '陰羅魔元', '鬼羅淬魂', '陰羅宗鎮派至陰魔典《陰羅真經》（異於天煞宗天剎魔功），聚幽冥煞氣淬魂凝元，威震大晉魔道。'],
  ['rj-xueluo-zhao', '血羅罩', 'spells', 'rj-yinluo', '血羅成罩', '血光反震', '陰羅宗護身法術《血羅罩》，展開厚重血色光罩，硬抗法寶猛擊。'],
  ['rj-huajie-dafa', '化劫大法', 'spells', 'rj-yinluo', '化劫轉傷', '劫氣消弭', '陰羅宗保命秘術《化劫大法》，將部分致命攻勢化散於陰煞之中。'],
  // 24. 大衍宗（rj-dayan）——《大衍決》已與靈界大衍神宗統一為 dayan-jue
  ['rj-jingshen-ci', '驚神刺', 'spells', 'rj-dayan', '神識化刺', '驚神穿魂', '大衍宗神識攻擊秘術《驚神刺》，將強大念力凝成無形利刺直擊敵方識海。'],
  ['rj-wugui-suoshen-dafa', '五鬼鎖神大法', 'spells', 'rj-dayan', '五鬼纏識', '鎖神困魂', '大衍宗鎮派神識陣法《五鬼鎖神大法》，驅陰念鎖住敵手神識，令其難以御寶。'],
  // 25. 大晉天魔宗（rj-dajin-tianmo）
  ['rj-datianmo-gong', '大天魔功', 'force', 'rj-dajin-tianmo', '大天魔元', '魔威浩蕩', '大晉天魔宗鎮派心法《大天魔功》，魔氣磅礴渾厚，可統御大晉魔道群雄。'],
  ['rj-tianmo-jianglin-shu', '天魔降臨術', 'unarmed', 'rj-dajin-tianmo', '天魔降臨', '魔拳碎空', '大晉天魔宗體修重擊《天魔降臨術》，凝魔氣化法相巨拳重壓敵手。'],
  ['rj-tiansha-fanshi-jue', '天煞反噬訣', 'spells', 'rj-dajin-tianmo', '煞氣反噬', '天煞逆衝', '大晉天魔宗兇險秘術《天煞反噬訣》，引動敵方體內煞氣逆衝反噬己身。'],
  // 26. 小極宮（rj-xiaoji）
  ['rj-xiaoji-bingxin-jue', '小極冰心訣', 'force', 'rj-xiaoji', '寒髓凝冰', '冰心澄澈', '小極宮鎮派心法《小極冰心訣》，以極北寒髓溫養道心與靈元，人界冰系第一內功。'],
  ['rj-wanzai-xuanbing-zhang', '萬載玄冰掌', 'unarmed', 'rj-xiaoji', '玄冰蝕骨', '寒霜裂脈', '小極宮成名掌法《萬載玄冰掌》，掌緣凝結萬載玄冰寒氣，觸物成霜。'],
  ['rj-xuanbing-ningsha-jue', '玄冰凝煞訣', 'spells', 'rj-xiaoji', '冰煞凝霜', '千里封寒', '小極宮高階法術《玄冰凝煞訣》，凝結極北冰煞冰封敵手經脈與法寶。'],
  // ── v155 兵器武學擴充：刀法 6、棍杖 5、鞭法 6、劍法 4 ──
  // 刀法（blade）
  ['rj-liudao-mozhan', '六道破魔刀', 'blade', 'rj-nixing', '六道斷星', '極聖魔斬', '逆星盟六道極聖與萬法門一脈霸道魔刀，刀罡如星河倒懸、專破正道靈罩。'],
  ['rj-liefeng-yaoren', '裂風妖刃', 'blade', 'rj-liefeng', '罡風裂空', '碧焰風斬', '裂風妖島風希一脈以碧焰罡風化刃催動之妖刀絕學，迅烈難防。'],
  ['rj-qixuan-kuangfeng-dao', '七玄狂風刀', 'blade', 'rj-qixuan', '狂風捲塵', '斷金裂石', '七玄門七絕堂世俗猛刀，刀勢如狂風掃落葉，招招沉猛俐落。'],
  ['rj-moyan-liedao', '赤魔裂焰刀', 'blade', 'rj-moyan', '赤焰橫空', '烈火斷魂', '魔焰門以赤紅魔火附刃的狂烈魔刀，刀過處烈焰焚甲。'],
  ['rj-dajin-tianmo-dao', '天魔血煞刀', 'blade', 'rj-dajin-tianmo', '血煞橫斬', '魔雲裂天', '大晉天魔宗呼老魔一脈魔道重刀，挾漫天魔雲劈裂護罩。'],
  ['rj-fujia-xuantie-dao', '元武裂血刀', 'blade', 'rj-fujia', '元武斷鋒', '血浪開山', '越國元武修仙世家付家秘傳快刀，引血元入刃、剛猛決絕。'],
  // 棍法／杖法（staff）
  ['rj-tiandao-fumo-zhang', '金剛伏魔杖法', 'staff', 'rj-tiandao', '降龍伏虎', '明王鎮棍', '源自大晉大禪寺佛門、經天道盟高僧流傳天南之伏魔重杖，棍影沉雄辟邪。'],
  ['rj-lingshou-xunshou-gun', '靈獸馴龍棍', 'staff', 'rj-lingshou', '驅獸橫掃', '百獸鎮岳', '靈獸山降服高階妖獸所用沉重靈棍，勢沉力猛、震懾獸魂。'],
  ['rj-mulan-leizhang', '慕蘭降神杖法', 'staff', 'rj-mulan', '法杖引雷', '草原鎮魂', '慕蘭法士神師執聖禽法杖近身禦敵之杖法，杖起風雷、威壓草原。'],
  ['rj-baishou-qianji-gun', '百巧連機棍', 'staff', 'rj-baishou', '機簧連擊', '千機破甲', '百巧院以精金機關長棍運使之巧勁棍法，長短伸縮變化莫測。'],
  ['rj-jiyin-xuanming-zhang', '玄陰白骨杖', 'staff', 'rj-jiyin', '白骨陰風', '玄陰壓頂', '極陰島以陰煞玄骨祭煉重杖之法，杖落鬼哭、寒煞蝕脈。'],
  // 鞭法（whip）
  ['rj-hehuan-hongling-bian', '紅粉銷魂鞭', 'whip', 'rj-hehuan', '紅綾繞心', '銷魂鎖脈', '合歡宗女修以靈絲紅綾軟鞭克敵之絕學，柔韌纏鎖、暗藏魅勁。'],
  ['rj-miaoyin-qinxian-bian', '霓裳琴弦鞭', 'whip', 'rj-miaoyin', '弦音抽魂', '霓裳飛虹', '妙音門以琴弦靈鞭夾帶音波傷敵之精妙鞭法，音鞭雙絕。'],
  ['rj-yuling-yuchong-bian', '御靈縛妖鞭', 'whip', 'rj-yuling', '靈絲纏獸', '萬蟲抽空', '御靈宗馴馭奇蟲妖獸之抽掣鞭法，鞭勢疾如毒蛇吐信。'],
  ['rj-guiling-xuelian-bian', '鬼靈噬魂鞭', 'whip', 'rj-guiling', '陰鞭勾魄', '血鏈纏骨', '鬼靈門王家修士以血煞陰鏈作鞭之狠辣鞭術，專鎖元神。'],
  ['rj-yinluo-yinsha-bian', '陰羅奪魄鞭', 'whip', 'rj-yinluo', '鬼影抽魂', '羅煞鎖骨', '陰羅宗長老所傳陰寒索命鞭法，鞭風過處陰氣森然。'],
  ['rj-xiaoji-hanshuang-bian', '小極寒霜鞭', 'whip', 'rj-xiaoji', '霜絲點脈', '雪浪連鞭', '小極宮女修以寒冰靈絲運使之冷冽鞭法，實為靈界冰魄寒絲鞭之人界淵源。'],
  // 劍法（sword）
  ['rj-huangfeng-qingshuang-jian', '黃楓清風劍', 'sword', 'rj-huangfeng', '楓葉亂舞', '清風破雲', '黃楓谷築基弟子常修之輕靈劍訣，劍影如秋楓飄落，上承《青元劍訣》。'],
  ['rj-tianxing-xinghe-jian', '天星分光劍', 'sword', 'rj-tianxing', '星芒點海', '七星連劍', '天星宮凌玉靈一脈星辰飛劍訣，劍光如星斗垂海、連綿分擊。'],
  ['rj-dayan-shennian-jian', '大衍御神劍', 'sword', 'rj-dayan', '分神御劍', '千竹劍雨', '大衍宗以強大神識分念御使多柄飛劍之劍術，虛實莫測。'],
  ['rj-huayi-lingfeng-jian', '化意靈鋒劍', 'sword', 'rj-huayi', '化氣為劍', '意隨劍轉', '化意門以氣化劍之正統劍訣，劍意圓融靈動。'],
];

function actionsFor(name, moves, cat) {
  const [m1, m2, m3] = moves;
  const tail = m3 || m2;
  if (cat === 'sword') {
    return [
      `$N手中$w一振，催動「${name}」的「${m1}」，一道劍光直取$n的$l。`,
      `$N身形一轉，$w斜掠而出，「${name}」的「${m2}」連綿罩向$n的$l。`,
      `$N低喝一聲，$w帶著「${name}」的「${tail}」之勢，寒芒削向$n的$l。`,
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
    `$N催動「${name}」，一式「${m1}」直取$n的$l。`,
    `$N身形一轉，「${name}」的「${m2}」後發先至，重重落向$n的$l。`,
    `$N低喝一聲，「${name}」的「${tail}」之勢鋪天蓋地，罩向$n的$l。`,
  ];
}

function buildArt(id, name, cat, owner, m1, m2, desc) {
  const kind = cat === 'force' ? 'force' : 'art';
  const isWeapon = ['sword', 'blade', 'whip', 'staff'].includes(cat);
  const wHint = isWeapon ? '手中$w催動' : '催動';
  const moves = id === 'qingyuan-jianjue' ? ['護體劍盾', '劍影分光術', '青元劍芒'] : [m1, m2];
  const performs = id === 'qingyuan-jianjue'
    ? {
      [`${id}-1`]: { name: moves[0], kind: 'damage', mult: 1.95, cost: 35, minLevel: 20, msg: `{HIY}$N${wHint}「${name}」，「${moves[0]}」凝盾護身並震出劍氣反擊$n的$l！{NOR}` },
      [`${id}-2`]: { name: moves[1], kind: 'multi', hits: 3, cost: 60, minLevel: 50, msg: `{HIY}$N${wHint}「${name}」，絕招「${moves[1]}」一化三、三化九，劍影連綿斬向$n的$l！{NOR}` },
      [`${id}-3`]: { name: moves[2], kind: 'damage', mult: 2.9, cost: 90, minLevel: 80, msg: `{HIY}$N周身青元靈光大盛，「${name}」的絕招「${moves[2]}」凝成丈許青芒，破空斬向$n的$l！{NOR}` },
    }
    : {
      [`${id}-1`]: { name: m1, kind: 'damage', mult: kind === 'force' ? 1.6 : 1.85, cost: 20, minLevel: 1, msg: `{HIY}$N${wHint}「${name}」，「${m1}」破空而出，直取$n的$l！{NOR}` },
      [`${id}-2`]: { name: m2, kind: 'aoe', mult: 1.5, cost: 40, minLevel: 60, msg: `{HIY}$N周身靈光大盛，「${name}」的「${m2}」如狂潮般捲向四周，$n被逼得連退數步！{NOR}` },
    };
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
    actions: actionsFor(name, moves, cat),
    parryMsgs: [`$n周身靈光一閃，以「${name}」的護體真氣化去這一擊。`],
    ...(cat === 'dodge' ? {
      dodgeMsgs: [
        `$n身形一晃，施展「${name}」的「${m1}」，輕巧避開了$N這一擊。`,
        `$n足尖輕點，化作「${name}」的「${m2}」虛影，令$N招式落空。`,
      ],
    } : {}),
    performs,
  }];
}

// 人界與靈界同源統一的兩門核心傳承（黃楓谷青元劍訣、大衍宗大衍決）：
// 執行期以 lingjie-arts 定義為主並共用同一技能 ID，人界索引表保留歸屬映射供師門與模擬修士使用。
const UNIFIED_INHERITED_SPECS = [
  ['qingyuan-jianjue', '青元劍訣', 'sword', 'rj-huangfeng', '護體劍盾', '劍影分光術', '黃楓谷與靈界青元宮同源劍訣：四層凝護體劍盾、六層施劍影分光術、高深處斬出青元劍芒。'],
  ['dayan-jue', '大衍決', 'force', 'rj-dayan', '寄神術', '神念化劍', '大衍神君所創分魂神識秘法，核心戰技為分魂寄神術與神念化劍壓制敵魂，並為千竹傀儡御神之基。'],
];

export const RENJIE_ARTS = Object.freeze(Object.fromEntries([
  ...ART_SPECS.map(([id, name, cat, owner, m1, m2, desc]) => buildArt(id, name, cat, owner, m1, m2, desc)),
  ...UNIFIED_INHERITED_SPECS.map(([id, name, cat, owner, m1, m2, desc]) => buildArt(id, name, cat, owner, m1, m2, desc)),
]));
export const RENJIE_ART_IDS = Object.freeze(Object.keys(RENJIE_ARTS));
export const RENJIE_ART_MOVES = Object.freeze(Object.fromEntries([
  ...ART_SPECS.map(([id, , , , m1, m2]) => [id, Object.freeze([m1, m2])]),
  ['qingyuan-jianjue', Object.freeze(['護體劍盾', '劍影分光術', '青元劍芒'])],
  ['dayan-jue', Object.freeze(['寄神術', '神念化劍'])],
]));

// 26 派人界師承功法配表：每派 1 鎮派內功（force）＋1 入門武學＋1 鎮派絕學。
export const RENJIE_SECT_FORCE = Object.freeze({
  'rj-qixuan': 'rj-zhengyang-jin',
  'rj-huangfeng': 'rj-zhenyang-jue',
  'rj-yanyue': 'rj-sunv-lunhui-gong',
  'rj-lingshou': 'rj-yushou-jue',
  'rj-fujia': 'rj-fujia-lingjue',
  'rj-luoyun': 'rj-baimai-lianbao-canpian',
  'rj-gujian': 'rj-gujian-xin-jue',
  'rj-baishou': 'rj-baishou-qianji-jue',
  'rj-huayi': 'rj-huayi-dujing',
  'rj-hehuan': 'rj-dianfeng-peiyuan-gong',
  'rj-guiling': 'rj-wanling-zhenjing',
  'rj-moyan': 'rj-moyan-zhenhuo-jue',
  'rj-yuling': 'rj-yuling-xinjing',
  'rj-taizhen': 'rj-taizhen-chunyang-jue',
  'rj-taiyi-mortal': 'rj-taiyi-huaqing-jue',
  'rj-tiandao': 'rj-haoran-zhengqi-jue',
  'rj-mulan': 'rj-roufeng-jue',
  'rj-tianxing': 'rj-xinggong-yinling-jue',
  'rj-nixing': 'rj-liuji-zhenmo-gong',
  'rj-miaoyin': 'rj-miaoyin-qingxin-jue',
  'rj-jiyin': 'rj-xuanyin-jing',
  'rj-liefeng': 'rj-liefeng-yaodian',
  'rj-yinluo': 'rj-tiansha-zhenmo-gong',
  'rj-dayan': 'dayan-jue',
  'rj-dajin-tianmo': 'rj-datianmo-gong',
  'rj-xiaoji': 'rj-xiaoji-bingxin-jue',
});

export const RENJIE_SECT_ENTRY = Object.freeze({
  'rj-qixuan': 'rj-xiangjia-gong',
  'rj-huangfeng': 'rj-sanzhuan-chongyuan-gong',
  'rj-yanyue': 'rj-sunv-huilan-jian',
  'rj-lingshou': 'rj-fuling-shu',
  'rj-fujia': 'rj-xuemai-yinling-shu',
  'rj-luoyun': 'rj-qianlang-jue',
  'rj-gujian': 'rj-xuefeng-jianfa',
  'rj-baishou': 'rj-baishou-liuhuo-zhen',
  'rj-huayi': 'rj-wandu-huagu-zhang',
  'rj-hehuan': 'rj-xuanyue-xiyin-gong',
  'rj-guiling': 'rj-xueling-dafa',
  'rj-moyan': 'rj-chimo-fenyuan-shu',
  'rj-yuling': 'rj-chongjia-shu',
  'rj-taizhen': 'rj-taie-chunyang-jian',
  'rj-taiyi-mortal': 'rj-taiyi-xuanyuan-jian',
  'rj-tiandao': 'rj-zhengdao-fumo-yin',
  'rj-mulan': 'rj-jingbing-dun',
  'rj-tianxing': 'rj-taiyang-jue',
  'rj-nixing': 'rj-liudao-mozhan',
  'rj-miaoyin': 'rj-miaoyin-tianmei-jue',
  'rj-jiyin': 'rj-lihun-shu',
  'rj-liefeng': 'rj-liefeng-yaoren',
  'rj-yinluo': 'rj-xueluo-zhao',
  'rj-dayan': 'rj-jingshen-ci',
  'rj-dajin-tianmo': 'rj-tianmo-jianglin-shu',
  'rj-xiaoji': 'rj-wanzai-xuanbing-zhang',
});

export const RENJIE_SECT_ULTIMATE = Object.freeze({
  'rj-qixuan': 'rj-zhayan-jianfa',
  'rj-huangfeng': 'qingyuan-jianjue',
  'rj-yanyue': 'rj-lunhui-shenguang',
  'rj-lingshou': 'rj-kuangbao-zhi-shu',
  'rj-fujia': 'rj-fenxue-jinshu',
  'rj-luoyun': 'rj-luoyun-jianzhen',
  'rj-gujian': 'rj-taibai-huaqi-shou',
  'rj-baishou': 'rj-chiyan-konghuo-shu',
  'rj-huayi': 'rj-xuandu-wuyun-jue',
  'rj-hehuan': 'rj-hehuan-dafa',
  'rj-guiling': 'rj-xueling-mosha',
  'rj-moyan': 'rj-moyan-shixin-zhang',
  'rj-yuling': 'rj-xuanguang-huawu-jue',
  'rj-taizhen': 'rj-chunyang-wuji-yin',
  'rj-taiyi-mortal': 'rj-taiqing-zhenmo-yin',
  'rj-tiandao': 'rj-tianluo-zhengong',
  'rj-mulan': 'rj-hongchen-wanzhang',
  'rj-tianxing': 'rj-jinzhen-gong',
  'rj-nixing': 'rj-jieti-huaxing-shu',
  'rj-miaoyin': 'rj-tianyin-shehun-qu',
  'rj-jiyin': 'rj-tiandu-shihuo',
  'rj-liefeng': 'rj-nifeng-shu',
  'rj-yinluo': 'rj-huajie-dafa',
  'rj-dayan': 'rj-wugui-suoshen-dafa',
  'rj-dajin-tianmo': 'rj-tiansha-fanshi-jue',
  'rj-xiaoji': 'rj-xuanbing-ningsha-jue',
});

// 26 派全功法配表（force、entry、ultimate，再補歸屬本派的額外藝術如長春功／羅煙步／明王訣）。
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

// 舊存檔無損遷移映射：
//   - to: 新技能 ID（無損保留等級）
//   - refund: 移除並退還對應潛能（移入 deploy 實體／法寶／異火／機緣事件系統）
export const RENJIE_SKILL_MIGRATION = Object.freeze({
  'rj-qingyuan-jianjue': { to: 'qingyuan-jianjue', note: '人界與靈界《青元劍訣》已合併統一' },
  'rj-dayan-jue': { to: 'dayan-jue', note: '人界與靈界《大衍決》已合併統一' },
  'luoyan-bu': { to: 'rj-luoyan-bu', note: '《羅煙步》已統一歸回七玄門傳承' },
  'rj-qixuan-tiequan': { to: 'rj-xiangjia-gong', note: '七玄鐵拳已正名為《象甲功》' },
  'rj-qingyuan-xinfa': { to: 'rj-zhenyang-jue', note: '黃楓谷內功已正名為《真陽訣》' },
  'rj-bixie-shenlei-jian': { refund: true, note: '辟邪神雷歸屬本命法寶系統，已退還潛能' },
  'rj-dianfeng-peiyuan-jian': { to: 'rj-lunhui-shenguang', note: '掩月宗絕學已正名為《輪迴神光》' },
  'rj-yushou-xinfa': { to: 'rj-yushou-jue', note: '靈獸山內功已正名為《御獸訣》' },
  'rj-yushou-lingqi-jue': { to: 'rj-fuling-shu', note: '靈獸山術法已正名為《附靈術》' },
  'rj-baishou-heji-zhen': { to: 'rj-kuangbao-zhi-shu', note: '靈獸山絕學已正名為《狂暴之術》' },
  'rj-baimai-lianbao-jue': { to: 'rj-baimai-lianbao-canpian', note: '落雲宗版本已正名為《百脈煉寶訣・殘篇》' },
  'rj-bailing-dunfa': { to: 'rj-qianlang-jue', note: '落雲宗遁術已正名為《乾浪訣》' },
  'rj-huayi-mogong': { to: 'rj-huayi-dujing', note: '化意門內功已正名為《化意神功》' },
  'rj-huayi-tianmo-zhang': { to: 'rj-wandu-huagu-zhang', note: '化意門掌法已正名為《化意綿骨掌》' },
  'rj-jiuguomeng-zhenya-yin': { to: 'rj-xuandu-wuyun-jue', note: '化意門術法已正名為《化意靈霧訣》' },
  'rj-gujian-jiuxiao-zhan': { to: 'rj-xuefeng-jianfa', note: '古劍門劍法已正名為《雪風劍法》' },
  'rj-wanjian-guizong': { to: 'rj-taibai-huaqi-shou', note: '移除串棚「萬劍歸宗」，轉為《太白化氣手》' },
  'rj-hehuan-xiaohun-gong': { to: 'rj-xuanyue-xiyin-gong', note: '合歡宗術法已正名為《玄月吸陰功》' },
  'rj-hongfen-kulou-jue': { to: 'rj-hehuan-dafa', note: '合歡宗絕學已正名為《合歡大法》' },
  'rj-xueling-yinli-jue': { to: 'rj-wanling-zhenjing', note: '鬼靈門內功已正名為《萬靈真經》' },
  'rj-baigui-yexing-fan': { refund: true, note: '百鬼夜行幡歸屬法寶系統，已退還潛能' },
  'rj-qianlan-moyan-jue': { to: 'rj-chimo-fenyuan-shu', note: '乾藍冰焰歸屬異火系統，原招轉為《赤魔焚元術》' },
  'rj-xiuluo-huohai': { to: 'rj-moyan-shixin-zhang', note: '魔焰門絕學已正名為《魔焰噬心掌》' },
  'rj-yuling-yinmo-gong': { to: 'rj-chongjia-shu', note: '御靈宗術法已正名為《蟲甲術》' },
  'rj-qianchong-wanshou-jue': { to: 'rj-xuanguang-huawu-jue', note: '御靈宗絕學已正名為《炫光化物訣》' },
  'rj-taiyi-chunyang-jue': { to: 'rj-taizhen-chunyang-jue', note: '天南太真門內功已正名為《太真純陽訣》' },
  'rj-zhiyang-qiankun-huo': { refund: true, note: '至陽乾坤火已移除，已退還潛能' },
  'rj-dageng-jianzhen': { refund: true, note: '大庚劍陣歸屬青元宮一脈，已退還潛能' },
  'rj-wanfa-guiyi-jue': { to: 'rj-haoran-zhengqi-jue', note: '天道盟內功已正名為《浩然正氣訣》' },
  'rj-zhengdao-pomo-zhang': { to: 'rj-zhengdao-fumo-yin', note: '天道盟掌法已正名為《正道伏魔印》' },
  'rj-zhengdao-pomo-zhen': { to: 'rj-tianluo-zhengong', note: '天道盟陣法已正名為《天羅真功》' },
  'rj-gubao-zhongzhu-shu': { to: 'rj-chiyan-konghuo-shu', note: '百巧院術法已正名為《赤炎控火術》' },
  'rj-tianxing-yuanci-gong': { refund: true, flag: 'yuanciOpportunity', note: '《元磁神光》已回歸元磁神山機緣事件，已退還潛能' },
  'rj-tianxing-yuanci-jian': { to: 'rj-jinzhen-gong', note: '天星宮劍法已正名為《金真功》' },
  'rj-xinghe-yuanci-jianzhen': { to: 'rj-taiyang-jue', note: '天星宮法術已正名為《泰陽訣》' },
  'rj-liudao-jimo-gong': { to: 'rj-liuji-zhenmo-gong', note: '逆星盟內功已正名為《六極真魔功》' },
  'rj-tianmo-jieti-dafa': { to: 'rj-jieti-huaxing-shu', note: '逆星盟絕學已正名為《解體化形術》' },
  'rj-zidian-ningyin-jian': { to: 'rj-tianyin-shehun-qu', note: '妙音門絕學已正名為《天音攝魂曲》' },
  'rj-yinluo-shaxue-gong': { to: 'rj-tiansha-zhenmo-gong', note: '陰羅宗內功已正名為《陰羅真經》' },
  'rj-yinluo-guizhua': { to: 'rj-xueluo-zhao', note: '陰羅宗法術已正名為《血羅罩》' },
  'rj-wuzi-tongxin-mo-gong': { refund: true, note: '五子同心魔已歸入 deploy 三槽實體系統，已退還潛能' },
  'rj-xiaoji-hanbing-jue': { to: 'rj-xiaoji-bingxin-jue', note: '小極宮內功已正名為《小極冰心訣》' },
  'rj-xuanbing-zhang': { to: 'rj-wanzai-xuanbing-zhang', note: '小極宮掌法已正名為《萬載玄冰掌》' },
  'rj-hanli-xuanbing-jue': { to: 'rj-xuanbing-ningsha-jue', note: '小極宮法術已正名為《玄冰凝煞訣》' },
  'rj-qianji-kuilei-shu': { to: 'rj-jingshen-ci', note: '大衍宗術法已正名為《驚神刺》' },
  'rj-dazhoutian-yansuan': { to: 'rj-wugui-suoshen-dafa', note: '大衍宗絕學已正名為《五鬼鎖神大法》' },
  'rj-fansheng-zhenmo-gong': { to: 'rj-datianmo-gong', note: '大晉天魔宗內功已正名為《大天魔功》' },
  'rj-tianmo-zhenshi': { to: 'rj-tianmo-jianglin-shu', note: '大晉天魔宗體修已正名為《天魔降臨術》' },
  'rj-huashan-moyu': { to: 'rj-tiansha-fanshi-jue', note: '大晉天魔宗絕學已正名為《天煞反噬訣》' },
  'rj-mulan-shengqin-jue': { to: 'rj-roufeng-jue', note: '慕蘭法士內功已正名為《柔風訣》' },
  'rj-shengqin-jiangshen-zhan': { to: 'rj-jingbing-dun', note: '慕蘭法士術法已正名為《晶冰盾》' },
  'rj-shengqin-heji-fazhen': { to: 'rj-hongchen-wanzhang', note: '慕蘭法士絕學已正名為《紅塵萬丈》' },
  'rj-jiyin-xuangu-gong': { to: 'rj-xuanyin-jing', note: '極陰島內功已正名為《玄陰經》' },
  'rj-xuanyin-guizhua': { to: 'rj-lihun-shu', note: '極陰島術法已正名為《離魂術》' },
  'rj-lianzhi-mifa': { refund: true, to: 'rj-tiandu-shihuo', note: '天都屍實體已歸入 deploy 三槽系統，煉屍秘法轉為《天都屍火》' },
  'rj-liefeng-huayu-jue': { to: 'rj-jifeng-jiubian', note: '裂風妖島內功已正名為《疾風九變》' },
  'rj-fenglei-dunshu': { to: 'rj-xueying-dun', note: '裂風妖島遁術已正名為《血影遁》' },
  'rj-biyan-fenghuo-jue': { to: 'rj-nifeng-shu', note: '裂風妖島術法已正名為《匿風術》' },
  'rj-fujia-xueji-gong': { to: 'rj-fujia-lingjue', note: '越國付家內功已正名為《付家靈訣》' },
  'rj-fujia-mifa': { to: 'rj-xuemai-yinling-shu', note: '越國付家術法已正名為《血脈引靈術》' },
  'rj-fujia-xueji-zhi-shu': { to: 'rj-fenxue-jinshu', note: '越國付家絕學已正名為《焚血禁術》' },
});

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
  for (const [id, def] of Object.entries(RENJIE_ARTS)) {
    if (!skillsObj[id]) skillsObj[id] = def;
    else if (def.renjieOwner && !skillsObj[id].renjieOwner) skillsObj[id].renjieOwner = def.renjieOwner;
  }
}

export default RENJIE_ARTS;
