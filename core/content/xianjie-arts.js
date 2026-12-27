// v133《凡人修仙傳・仙界篇》功法總表：17 勢力獨門絕學＋真言五宮五行時間經＋仙界體修玄竅線。
// 四條鐵律：功法分類嚴格名實相符（force／sword／blade／unarmed／spells／dodge），
// 修正九元觀／逍遙宮／無常盟／玄城／灰界／天庭誤掛 force 問題，並校正《幻辰寶典》《重水真輪》《逆轉真輪》《皓月劍訣》《乾天伏凌陣》。
// [id, 名稱, 類型, 所屬勢力, 招式1, 招式2, 描述]
const FORCE_SPECS = [
  // 正統內功（force）
  ['dazhoutian-xingyuan-gong', '大周天星元功', 'xian-lengyan', '星辰之力', '星辰法身', '原出無生劍宗玄仙真極之軀無上煉體玄功，引周天星力貫通玄竅；冷焰老祖僅得殘卷並改編出《小北斗星元功》。'],
  ['xiaobeidou-xingyuan-gong', '小北斗星元功', 'xian-lengyan', '北斗星元', '北斗星罡', '冷焰宗基礎煉體玄功，引北斗星力開啟玄竅，夜間與星穹地圖修煉速度 +40%。'],
  ['zhenyan-hualun-jing', '真言化輪經', 'xian-zhulong', '真言寶輪', '光陰之絲', '燭龍道時間法則心法，以真言凝化時間法輪。'],
  ['minghan-xuanbing-jue', '蒼流玄冰訣', 'xian-cangliu', '蒼流封天', '玄冰鎖脈', '蒼流宮寒冰法則心法，引冥寒玄冰之氣凍結法則與經脈。'],
  ['fuling-xuansha-jianjue', '伏凌玄煞經', 'xian-fuling', '玄煞凝元', '冰鎖九幽', '伏凌宗寒煞道統心法《伏凌玄煞經》，以玄煞仙元奠定伏凌寒煞劍道根基。'],
  ['wankui-yushen-jue', '萬傀御神訣', 'xian-shengkui', '萬傀聽令', '御神傀陣', '聖傀門仙傀煉製與神識馭傀心法，可驅千傀合擊。'],
  ['wanqiao-kongji-shu', '萬竅空寂術', 'xian-wuchang', '萬竅斂息', '空寂無痕', '無常盟秘傳心法《萬竅空寂術》，斂閉周身仙竅氣息，隱匿暗殺根基。'],
  ['jinyuan-fenguang-jianjue', '金源仙經', 'xian-jinyuan', '金源凝氣', '金源三疊', '金源仙宮金系核心心法《金源仙經》，為分光劍與破霄印之根本。'],
  ['zidian-xinjing', '紫電心經', 'xian-xiaoyao', '紫電蓄勢', '雷電歸元', '逍遙宮正統心法《紫電心經》，以紫電仙元催動流雲劍陣。'],
  ['tiansha-zhenyugong', '天煞鎮獄功', 'xian-xuancheng', '玄煞之力', '鎮獄魔相', '玄城鎮派頂級煉體內功《天煞鎮獄功》，吞噬煞氣開啟玄竅。'],
  ['yingang-kongjian-jue', '銀罡空間訣', 'xian-shijia', '銀罡裂空', '聖魔空間斬', '石家空間法則秘傳，裂空切界、封鎖傳送。'],
  ['zhenling-wanxiang-shen', '真靈萬象身', 'xian-dahuang', '萬象真靈', '八荒靈威', '大荒族真靈血脈覺醒之法，肉身化真靈萬象。'],
  ['jiuwei-tianhu-meiyu', '九尾天狐真經', 'xian-tianhu', '天狐納魅', '幻月歸心', '天狐族根本心法《九尾天狐真經》，修煉魅惑仙元以展開天狐魅域。'],
  ['daxing-wuxing-huanshi-jue', '大五行幻世訣', 'xian-zhenyan', '五行幻世', '五色時間靈域', '真言門終極心法：合木火土金水五部時間真經，展開大羅級五行時間靈域。'],
  ['dongyi-kurong-jing', '東乙枯榮經', 'xian-zhenyan', '枯榮歲月', '木行時間靈域', '真言門大弟子木延所修木行時間真經，主生機掠奪與枯榮減益。'],
  ['duanshi-liuhuo-ji', '斷時流火集', 'xian-zhenyan', '斷時流火', '焚時流火', '二弟子奇摩子所修火行時間真經，燃燒光陰造成高爆發真傷。'],
  ['huanchen-baodian', '幻辰寶典', 'xian-zhenyan', '土金幻辰', '重山金芒', '真言門三弟子武陽所修土辰域時間真經（伏凌宗承其殘脈），可凝幻辰沙境困敵。'],
  ['shuiyan-sishi-jue', '水衍四時訣', 'xian-zhenyan', '四時真水', '時間長河', '五弟子禾澤所修水行時間真經，光陰之水延緩敵方回合。'],
  ['xuhe-huixian-shen', '虛合灰仙身', 'xian-hui', '虛合灰元', '虛合真身', '灰界鎮派心法《虛合灰仙身》，魔光奪舍虛合族大羅灰仙肉身所成戰體。'],
  ['xuansha-mingling-gong', '玄煞暝靈功', 'xian-hui', '玄煞沖竅', '暝靈灰潮', '灰界正統煞氣修煉心法《玄煞暝靈功》，以灰界煞氣衝擊仙竅、凝練灰仙法體。'],
  ['jiuyuan-guanxiang-jing', '九元觀想經', 'xian-jiuyuan', '九元觀想', '神魂凝元', '九元觀鎮宗內功《九元觀想經》，觀想九元天象凝練仙元與神識。'],
  ['liudao-lunhui-gong', '六道輪迴功', 'xian-lunhui', '六道輪迴盤', '六道神光', '輪迴殿主秘傳輪迴法則心法，死劫可重塑回生。'],
  ['suiyue-tianting-zhenjing', '歲月天庭真經', 'xian-tianting', '歲月長河', '天庭帝威', '天庭正統無上心法《歲月天庭真經》，執掌光陰法則與萬界氣運。'],
];

// [id, 名稱, 類別, 所屬勢力, 招式1, 招式2, 描述]
const ART_SPECS = [
  // 冷焰宗
  ['beidou-suixing-quan', '北斗碎星拳', 'unarmed', 'xian-lengyan', '北斗碎星', '星元爆拳', '大周天星元功配套體術，拳出如北斗墜落、碎星裂石。'],
  ['lengyan-xuanjing-zhang', '冷焰玄晶掌', 'unarmed', 'xian-lengyan', '玄晶掌勁', '冷焰封脈', '冷焰宗玄晶煉體掌法，掌力凝霜化晶。'],
  ['yuhua-feisheng-gong', '羽化飛升功', 'dodge', 'xian-lengyan', '羽化掠空', '玄竅縮地', '原著專注開闢雙腿玄竅之玄仙極速功法《羽化飛升功》，一步踏出羽化流光、遁速冠絕仙域。'],
  // 燭龍道
  ['zhongshui-zhenlun-jianzhen', '真言光陰陣', 'spells', 'xian-zhulong', '光陰寶輪', '歲月遲滯', '燭龍道以《真言化輪經》催動之時間法陣，凝光陰道紋化輪鎮壓敵手，附帶時間遲滯。'],
  ['nizhuan-zhenlun', '逆轉真輪', 'spells', 'xian-zhulong', '逆轉光陰', '真輪回溯', '燭龍道鎮派秘術《逆轉真輪》，逆轉時間真輪抵消傷勢並反震強敵。'],
  ['zhulong-zhaoye-jian', '燭龍照夜劍', 'sword', 'xian-zhulong', '照夜劍光', '龍息斷時', '燭龍道照夜劍訣，劍光如炬、斷敵光陰。'],
  // 蒼流宮
  ['cangliu-kunlong-zhen', '蒼流困龍陣', 'spells', 'xian-cangliu', '寒流困龍', '冰牢鎖脈', '蒼流宮寒冰陣法，以冰流困鎖強敵。'],
  ['minghan-xuanbing-zhang', '蒼流玄冰掌', 'unarmed', 'xian-cangliu', '玄冰掌勁', '蒼流封脈', '蒼流宮《蒼流玄冰掌》，掌勁凍結經脈。'],
  // 伏凌宗
  ['jiuyou-bingsuo-zhen', '乾天伏凌陣', 'spells', 'xian-fuling', '乾天伏凌', '玄煞封陣', '伏凌宗鎮宗大陣《乾天伏凌陣》，寒煞化陣困鎖強敵。'],
  ['fuling-hansha-jian', '伏凌寒煞劍', 'sword', 'xian-fuling', '寒煞凌空', '伏凌斷冰', '伏凌宗結合北寒玄煞與土辰道紋所修之正統劍訣，劍光森寒鎖煞。'],
  // 聖傀門（歸位傀儡系本門神通；石空解二招移回魔域石家，六翼寒煞斬歸六翼霜蚣）
  ['qiankui-heji-zhen', '千傀合擊陣', 'spells', 'xian-shengkui', '千傀齊出', '傀陣絞殺', '聖傀門群傀合擊戰陣，傀愈多勢愈盛。'],
  ['shengkui-tiandi-zhen', '萬傀鎮仙陣', 'spells', 'xian-shengkui', '萬傀封天', '仙傀聯斬', '聖傀門鎮宗高階傀儡殺陣，催動仙傀結陣絞殺強敵。'],
  ['liuyi-hansha-zhan', '六翼寒煞斬', 'spells', 'pet-liuyi', '六翼寒煞', '極冰封域', '六翼霜蚣本命神通：六翼齊振、寒煞封域。'],
  ['xuantian-jinlei-po', '玄天金雷破', 'spells', 'xian-shijia', '金雷破盾', '仙雷貫日', '魔君石空解專屬破局大招：金色仙雷破一切護罩。'],
  ['shengmo-liekong-yin', '聖魔裂空印', 'spells', 'xian-shijia', '裂空封印', '聖魔鎮空', '魔君石空解專屬封空印法。'],
  // 無常盟（wuchang-niying-bu 修正為 dodge！）
  ['wuchang-niying-bu', '無常匿影步', 'dodge', 'xian-wuchang', '匿影無蹤', '暗影瞬閃', '無常盟暗殺身法《無常匿影步》，隱去氣息與形跡，閃避遁走舉世無雙。'],
  ['jiuyou-suoming-ci', '九幽索命刺', 'sword', 'xian-wuchang', '九幽索命', '匿影追魂', '無常盟暗殺劍刺，專尋要害。'],
  ['wuchang-zhuihun-ren', '無常追魂刃', 'blade', 'xian-wuchang', '追魂一刃', '匿影斷喉', '無常盟追魂刃法，刃出無聲。'],
  // 金源仙宮
  ['jinyuan-fenguang-jian', '金源分光劍', 'sword', 'xian-jinyuan', '分光劍影', '金源三疊斬', '金源仙宮分光劍，一劍化三。'],
  ['pusa-yin', '金源破霄印', 'spells', 'xian-jinyuan', '破霄金印', '分光鎮壓', '金源仙宮金系法印《金源破霄印》，鎮壓敵方法則。'],
  // 逍遙宮（xiaoyao-liuyun-jianzhen 修正為 sword！）
  ['xiaoyao-liuyun-jian', '逍遙流雲劍', 'sword', 'xian-xiaoyao', '流雲劍氣', '紫電流光', '逍遙宮流雲劍法，劍勢如雲。'],
  ['xiaoyao-liuyun-jianzhen', '逍遙流雲劍陣', 'sword', 'xian-xiaoyao', '流雲劍陣', '紫電連環', '逍遙宮鎮派劍陣《逍遙流雲劍陣》，劍勢如雲霞流轉。'],
  // 玄城（xuansha-potian-zhua／xuancheng-xuesha-dun 皆歸體修 unarmed！）
  ['xuansha-potian-zhua', '玄煞破天爪', 'unarmed', 'xian-xuancheng', '玄煞破天', '裂空煞爪', '玄城體修古法《玄煞破天爪》，以玄煞淬爪撕裂仙甲。'],
  ['xuancheng-xuesha-dun', '玄城血煞盾', 'unarmed', 'xian-xuancheng', '血煞凝盾', '玄城鐵壁', '玄城體修血煞護盾，硬抗重擊。'],
  // 石家（維持不變，並收回魔君石空解專屬二招）
  ['shengmo-liekong-zhan', '聖魔裂空斬', 'blade', 'xian-shijia', '裂空一斬', '聖魔分界', '石家空間魔功斬擊，無視防禦切開空間結界。'],
  ['yingang-liekong-zhang', '銀罡裂空掌', 'unarmed', 'xian-shijia', '裂空掌', '銀罡碎界', '石家銀罡裂空掌，掌裂虛空。'],
  // 大荒族（維持不變）
  ['bahuang-zhenshi-hou', '八荒鎮世吼', 'spells', 'xian-dahuang', '八荒震吼', '真靈鎮世', '大荒族真靈吼聲震懾群敵。'],
  ['zhenling-zhenhuang-quan', '真靈鎮荒拳', 'unarmed', 'xian-dahuang', '真靈鎮荒', '八荒崩山', '大荒族真靈鎮荒拳，拳鎮八荒。'],
  // 天狐族
  ['jiuwei-tianhu-meiyu-shu', '九尾天狐魅域', 'spells', 'xian-tianhu', '天狐魅域', '幻月迷魂', '天狐族幻魅法則靈域《九尾天狐魅域》，九尾展開成魅域惑敵神魂。'],
  ['qinghu-huanshen-zhen', '天狐迷靈大法', 'spells', 'xian-tianhu', '迷靈幻影', '九尾迷魂', '天狐族鎮族幻術《天狐迷靈大法》，惑亂敵人神識。'],
  ['tianhu-huanyue-wu', '天狐幻月舞', 'spells', 'xian-tianhu', '幻月迷蹤', '九尾攝魂', '天狐族幻月舞，惑敵神魂。'],
  // 真言門
  ['zhenyan-baolun-wuxing-lingyu', '真言寶輪・時間靈域', 'spells', 'xian-zhenyan', '五行時間輪', '寶輪鎮域', '五經合一後展開的大羅級時間靈域，時間法則盡歸己掌。'],
  // 灰界（jiuyou-yinsha-zhang 修正為 unarmed！）
  ['jiuyou-yinsha-zhang', '九幽陰煞掌', 'unarmed', 'xian-hui', '九幽陰煞', '陰煞噬魂', '灰界九幽域煞氣掌法，可傷神魂與肉身。'],
  ['huijie-shihun-zhi', '九幽煞瞳', 'spells', 'xian-hui', '煞瞳攝魂', '九幽凝視', '灰界九幽域以煞氣淬目而成之神魂秘術（異於魔域魔族《九幽魔瞳》），直視敵魂蝕散神識。'],
  // 九元觀（jiuyuan-suotian-zhen 修正為 spells！）
  ['jiuyuan-suotian-zhen', '九元鎖天陣', 'spells', 'xian-jiuyuan', '鎖天困陣', '九元鎖空', '九元觀鎮宗陣法《九元鎖天陣》，困鎖對手行動與空間傳送。'],
  ['jiuyuan-zhentian-yin', '九元鎮天印', 'spells', 'xian-jiuyuan', '鎮天仙印', '九元鎮界', '九元觀鎮天印，封鎖天穹。'],
  ['xuantian-yubao-jue', '玄天御寶訣', 'spells', 'xian-jiuyuan', '御寶鎖天', '玄天寶輪', '九元觀玄天仙器御使之法。'],
  // 輪迴殿（維持不變）
  ['lunhui-niguang-zhan', '輪迴逆光斬', 'sword', 'xian-lunhui', '逆光一斬', '輪迴斷業', '輪迴殿逆光之劍，斬斷因果。'],
  ['liudao-lunzhuan-yin', '六道輪轉印', 'spells', 'xian-lunhui', '六道鎖魂', '輪迴業火', '輪迴殿六道輪轉印，業火焚魂。'],
  // 天庭（shijian-jingzhi-lingyu 修正為 spells！）
  ['shijian-jingzhi-lingyu', '時間靜止靈域', 'spells', 'xian-tianting', '時間靜止', '時間靈域', '天庭時間至尊法則靈域《時間靜止靈域》，凝固萬物光陰。'],
  ['tiandao-caijue-yin', '天道裁決印', 'spells', 'xian-tianting', '天道裁決', '光陰鎮壓', '天庭時間至尊裁決印法。'],
  ['tianting-zhenshi-lei', '道神印', 'spells', 'xian-tianting', '道神鎮界', '天道罰印', '天庭無上道祖印法《道神印》，代天行罰。'],
  // ── v155 兵器武學擴充：刀法 4、棍杖 4、鞭法 3、劍法 2 ──
  ['tianhu-huaxue-dao', '天狐化血刀', 'blade', 'xian-tianhu', '化血斷魂', '天狐血芒', '天狐族秘傳血道刀法，借天狐血煞化刀斷魂，威能可破禁制鎖鏈。'],
  ['xuancheng-xuesha-dao', '玄城鎮獄刀', 'blade', 'xian-xuancheng', '玄煞劈獄', '鎮天血刃', '魔域玄城配合天煞鎮獄功運使之重刀，煞氣成罡、無堅不摧。'],
  ['hui-jiuyou-shadao', '九幽煞骨刀', 'blade', 'xian-hui', '煞骨斬靈', '灰霧斷空', '灰界九幽域煞骨煉刃刀法，刀氣含九幽灰煞，專蝕仙靈力。'],
  ['lengyan-beidou-dao', '星元破空刀', 'blade', 'xian-lengyan', '北斗斬星', '星罡裂穹', '冷焰宗以星辰煞力灌注長刀之玄仙刀法，力沉勢猛。'],
  ['dahuang-bahuang-gun', '八荒真靈棍', 'staff', 'xian-dahuang', '真靈擎天', '崩荒掃宇', '大荒族以真靈巨力揮舞之八荒長棍，力破萬法。'],
  ['zhenyan-dongyi-zhang', '東乙歲月杖', 'staff', 'xian-zhenyan', '枯榮點時', '神木鎮流', '真言門大弟子木延一脈東乙神木杖法，杖點枯榮、操控光陰流轉。'],
  ['jiuyuan-xuantian-zhang', '九元鎖天杖', 'staff', 'xian-jiuyuan', '九元鎮空', '玄天垂杖', '九元觀高階仙長執仙杖鎮空壓陣之杖法，封禁與重擊兼備。'],
  ['tianting-tiandao-zhang', '天庭律令杖', 'staff', 'xian-tianting', '敕令壓頂', '歲月裁杖', '天庭仙官執天規權杖鎮壓叛逆之威嚴杖法。'],
  ['cangliu-sishi-bian', '水衍寒流鞭', 'whip', 'xian-cangliu', '四時流鞭', '寒波鎖仙', '蒼流宮以水衍寒流凝練成鞭之仙術鞭法，柔韌難測、寒鎖仙竅。'],
  ['shengkui-qiansi-bian', '聖傀金絲鞭', 'whip', 'xian-shengkui', '千絲縛傀', '仙金抽陣', '聖傀門以御傀仙金絲化鞭之絕技，千絲並發、抽裂仙甲。'],
  ['lunhui-liudao-suo', '輪迴勾魂索', 'whip', 'xian-lunhui', '六道鎖業', '彼岸抽魂', '輪迴殿以輪迴業力祭煉長索為鞭之秘技，直抽神魂本源。'],
  ['cangliu-bingxin-jian', '蒼流冰心劍', 'sword', 'xian-cangliu', '冰心凝霜', '四時劍流', '蒼流宮配合《水衍四時訣》所修寒冰劍道，劍氣清冽綿長。'],
  ['tianting-suiyue-jian', '歲月裁決劍', 'sword', 'xian-tianting', '斬斷流年', '光陰裁鋒', '天庭高階劍仙以時間法則淬劍之無上劍訣，一劍斬落百年壽元。'],
];

function actionsFor(name, m1, m2, cat) {
  if (cat === 'sword' || cat === 'blade' || cat === 'whip' || cat === 'staff') {
    return [
      `$N手執$w靈光一凝，使出「${name}」的「${m1}」，直取$n的$l。`,
      `$N手中$w一振，「${name}」的「${m2}」後發先至，重重落向$n的$l。`,
      `$N低喝一聲，催動$w施展「${name}」，「${m2}」之勢鋪天蓋地罩向$n的$l。`,
    ];
  }
  return [
    `$N靈光一凝，使出「${name}」的「${m1}」，直取$n的$l。`,
    `$N身形一動，「${name}」的「${m2}」後發先至，重重落向$n的$l。`,
    `$N低喝一聲，「${name}」的「${m2}」之勢鋪天蓋地，罩向$n的$l。`,
  ];
}

function buildArt(id, name, cat, owner, m1, m2, desc, kind = 'art') {
  const def = {
    id, name,
    type: 'special',
    cats: kind === 'force' ? ['force'] : [cat, 'parry'],
    family: owner,
    owner,
    xianjieArt: true,
    lingjieArt: true,
    xianjieOwner: owner,
    breakthrough: 18,
    dazuo: kind === 'force' ? 1.4 : 1.3,
    desc,
    actions: actionsFor(name, m1, m2, cat),
    ...(cat === 'dodge' ? {
      dodgeMsgs: [
        `$n足踏「${name}」，身形如幻影般一晃，輕易避開這一擊。`,
        `$n施展「${name}」的「${m1}」，原地只留下一道殘影。`,
        `$n身法倏忽微動，「${name}」令這一擊頓時落空。`,
      ],
    } : {}),
    parryMsgs: [`$n周身仙靈光一閃，以「${name}」的護體真氣化去這一擊。`],
    performs: {
      [`${id}-1`]: { name: m1, kind: 'damage', mult: kind === 'force' ? 2.2 : 3.0, cost: 80, minLevel: 2100, msg: `{HIY}$N催動「${name}」，絕招「${m1}」破空而出，仙靈之力直取$n的$l！{NOR}` },
      [`${id}-2`]: { name: m2, kind: 'aoe', mult: 2.1, cost: 120, minLevel: 2300, msg: `{HIY}$N周身仙光大盛，「${name}」的絕招「${m2}」如狂潮般捲向四周，$n被逼得連退數步！{NOR}` },
    },
  };
  return [id, def];
}

export const XIANJIE_SECT_FORCES = Object.freeze(Object.fromEntries(
  FORCE_SPECS.map(([id, name, owner, m1, m2, desc]) => buildArt(id, name, 'force', owner, m1, m2, desc, 'force')),
));

export const XIANJIE_ARTS = Object.freeze({
  ...XIANJIE_SECT_FORCES,
  ...Object.fromEntries(ART_SPECS.map(([id, name, cat, owner, m1, m2, desc]) => buildArt(id, name, cat, owner, m1, m2, desc))),
});

export const XIANJIE_ART_IDS = Object.freeze(Object.keys(XIANJIE_ARTS));
export const XIANJIE_SECT_ART_MAP = Object.freeze(XIANJIE_ART_IDS.reduce((m, id) => {
  const owner = XIANJIE_ARTS[id].owner;
  (m[owner] ||= []).push(id);
  return m;
}, {}));

export function installXianjieArts(skillsObj) {
  if (!skillsObj || typeof skillsObj !== 'object') return;
  for (const [id, def] of Object.entries(XIANJIE_ARTS)) if (!skillsObj[id]) skillsObj[id] = def;
}

export function xianjieFamilyForArt(artId) {
  return XIANJIE_ARTS[artId]?.owner || null;
}

export default XIANJIE_ARTS;
