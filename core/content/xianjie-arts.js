// v114《凡人修仙傳・仙界篇》功法總表：17 勢力獨門絕學＋真言五宮五行時間經＋仙界體修玄竅線。
// 嚴格隔離：每門藝術 id 唯一、歸屬單一仙界勢力，互不共享；不覆寫靈界／人界既有技能。
// 安裝方式：lingjie.installXianjie() 於掛載仙界板塊前呼叫 installXianjieArts(world.content.skills)。

// [id, 名稱, 類型, 所屬勢力, 招式1, 招式2, 描述]
const FORCE_SPECS = [
  ['xiaobeidou-xingyuan-gong', '小北斗星元功', 'xian-lengyan', '北斗星元', '玄竅初開', '冷焰宗鎮派煉體玄功，引北斗星力開啟玄竅，夜間與星穹地圖修煉速度 +40%。'],
  ['zhenyan-hualun-jing', '真言化輪經', 'xian-zhulong', '化輪真言', '時間緩流', '燭龍道時間法則入門心法，以真言凝化時間法輪；修成可淬重水真輪、觸發光陰遲滯。'],
  ['minghan-xuanbing-jue', '冥寒玄冰訣', 'xian-cangliu', '冥寒封天', '玄冰鎖脈', '蒼流宮寒冰法則心法，引冥寒之氣凍結法則與經脈。'],
  ['fuling-xuansha-jianjue', '伏凌玄煞劍訣', 'xian-fuling', '玄煞劍氣', '冰鎖九幽', '伏凌宗寒煞劍道，劍氣中蘊玄煞與九幽寒鎖。'],
  ['wankui-yushen-jue', '萬傀御神訣', 'xian-shengkui', '萬傀聽令', '御神傀陣', '聖傀門仙傀煉製與神識馭傀心法，可驅千傀合擊。'],
  ['wuchang-niying-bu', '無常匿影步', 'xian-wuchang', '匿影無蹤', '無常索命', '無常盟暗殺身法，隱去氣息與真實姓名，天庭通緝難尋。'],
  ['jinyuan-fenguang-jianjue', '金源分光劍訣', 'xian-jinyuan', '分光劍氣', '金源三疊', '金源仙宮金系仙劍心法，一劍三分、專破傀儡甲冑。'],
  ['xiaoyao-liuyun-jianzhen', '逍遙流雲劍陣', 'xian-xiaoyao', '流雲劍陣', '紫電連環', '逍遙宮劍陣心法，劍勢如雲霞流轉，閃避 +18%。'],
  ['xuansha-potian-zhua', '玄煞破天爪', 'xian-xuancheng', '玄煞破天', '血煞護盾', '玄城體修古法，以玄煞淬爪開玄竅。'],
  ['yingang-kongjian-jue', '銀罡空間訣', 'xian-shijia', '銀罡裂空', '聖魔空間斬', '石家空間法則秘傳，裂空切界、封鎖傳送。'],
  ['zhenling-wanxiang-shen', '真靈萬象身', 'xian-dahuang', '萬象真靈', '八荒鎮世吼', '大荒族真靈血脈覺醒之法，肉身化真靈萬象。'],
  ['jiuwei-tianhu-meiyu', '九尾天狐魅域', 'xian-tianhu', '天狐魅域', '幻月迷魂', '天狐族幻魅法則，九尾展開成魅域惑敵神魂。'],
  ['daxing-wuxing-huanshi-jue', '大五行幻世訣', 'xian-zhenyan', '五行時間', '真言寶輪', '真言門終極心法：合木火土金水五部時間真經，展開大羅級五行時間靈域。'],
  ['jiuyou-yinsha-zhang', '九幽陰煞掌', 'xian-hui', '九幽陰煞', '陰煞噬魂', '灰界九幽域煞氣掌法，可傷神魂與肉身。'],
  ['jiuyuan-suotian-zhen', '九元鎖天陣', 'xian-jiuyuan', '鎖天困陣', '陣眼崩解', '九元觀鎮宗陣法，困鎖對手行動與空間傳送。'],
  ['liudao-lunhui-gong', '六道輪迴功', 'xian-lunhui', '六道輪轉', '輪迴重塑', '輪迴殿主秘傳輪迴法則心法，死劫可重塑回生。'],
  ['shijian-jingzhi-lingyu', '時間靜止領域', 'xian-tianting', '時間靜止', '靜止領域', '天庭時間至尊法則，展開靜止領域與天道裁決印。'],
  // 真言門五弟子時間真經（獨立心法，由各宮傳承）
  ['dongyi-kurong-jing', '東乙枯榮經', 'xian-zhenyan', '枯榮木陣', '東乙神木', '真言門大弟子木延所修木行時間真經，主生機掠奪與枯榮減益。'],
  ['duanshi-liuhuo-ji', '斷時流火集', 'xian-zhenyan', '斷時流火', '光陰燃爆', '二弟子奇摩子所修火行時間真經，燃燒光陰造成高爆發真傷。'],
  ['huanchen-baodian', '幻塵寶典', 'xian-zhenyan', '幻塵土金', '金行破甲', '三弟子武陽（土）／四弟子金元子（金）所修土金雙行時間真經。'],
  ['shuiyan-sishi-jue', '水衍四時訣', 'xian-zhenyan', '水衍四時', '光陰之水', '五弟子禾澤所修水行時間真經，光陰之水延緩敵方回合。'],
  ['tiansha-zhenyugong', '天煞鎮獄功', 'xian-xuancheng', '鎮獄玄煞', '玄煞晶脈', '大墟秘境碑林所藏仙界頂級煉體訣，吞噬煞氣開啟玄竅。'],
];

// [id, 名稱, 類別, 所屬勢力, 招式1, 招式2, 描述]
const ART_SPECS = [
  ['beidou-suixing-quan', '北斗碎星拳', 'unarmed', 'xian-lengyan', '北斗碎星', '星元爆拳', '小北斗星元功配套體術，拳出如北斗墜落、碎星裂石。'],
  ['zhongshui-zhenlun-jianzhen', '重水真輪劍陣', 'sword', 'xian-zhulong', '重水劍輪', '三十六劍絞殺', '以 36 柄青竹蜂雲劍融合元合五極山與玄冰重水煉成的真輪劍陣，攻防一體、附帶 30% 時間遲滯。'],
  ['cangliu-kunlong-zhen', '蒼流困龍陣', 'spells', 'xian-cangliu', '寒流困龍', '冰牢鎖脈', '蒼流宮寒冰陣法，以冰流困鎖強敵。'],
  ['jiuyou-bingsuo-zhen', '九幽冰鎖陣', 'spells', 'xian-fuling', '九幽寒鎖', '冰劍穿心', '伏凌宗九幽冰鎖陣，寒煞入骨。'],
  ['qiankui-heji-zhen', '千傀合擊陣', 'spells', 'xian-shengkui', '千傀齊出', '傀陣絞殺', '聖傀門群傀合擊戰陣，傀愈多勢愈盛。'],
  ['jiuyou-suoming-ci', '九幽索命刺', 'sword', 'xian-wuchang', '九幽索命', '匿影追魂', '無常盟暗殺劍刺，專尋要害。'],
  ['pusa-yin', '菩薩印', 'spells', 'xian-jinyuan', '菩薩鎮壓', '分光劍印', '金源仙宮金系法印，鎮壓敵方法則。'],
  ['zidian-xinjing', '紫電心經', 'spells', 'xian-xiaoyao', '紫電橫空', '流雲電網', '逍遙宮紫電心經，雷電與劍陣相生。'],
  ['xuancheng-xuesha-dun', '玄城血煞盾', 'spells', 'xian-xuancheng', '血煞凝盾', '玄城鐵壁', '玄城體修血煞護盾，硬抗重擊。'],
  ['shengmo-liekong-zhan', '聖魔裂空斬', 'blade', 'xian-shijia', '裂空一斬', '聖魔分界', '石家空間魔功斬擊，無視防禦切開空間結界。'],
  ['bahuang-zhenshi-hou', '八荒鎮世吼', 'spells', 'xian-dahuang', '八荒震吼', '真靈鎮世', '大荒族真靈吼聲震懾群敵。'],
  ['qinghu-huanshen-zhen', '青狐幻神針', 'spells', 'xian-tianhu', '幻神針影', '九尾迷魂', '天狐族幻術神針，亂敵神識。'],
  ['zhenyan-baolun-wuxing-lingyu', '真言寶輪・五行時間靈域', 'spells', 'xian-zhenyan', '五行時間輪', '寶輪鎮域', '五經合一後展開的大羅級時間靈域，五行時間盡歸己掌。'],
  ['xuhe-huixian-shen', '虛合灰仙身', 'unarmed', 'xian-hui', '虛合真仙', '虛合真身', '魔光奪舍虛合族大羅灰仙肉身所成戰體，免疫部分神魂侵蝕。'],
  ['xuantian-yubao-jue', '玄天御寶訣', 'spells', 'xian-jiuyuan', '御寶鎖天', '玄天寶輪', '九元觀玄天仙器御使之法。'],
  ['lunhui-niguang-zhan', '輪迴逆光斬', 'sword', 'xian-lunhui', '逆光一斬', '輪迴斷業', '輪迴殿逆光之劍，斬斷因果。'],
  ['tiandao-caijue-yin', '天道裁決印', 'spells', 'xian-tianting', '天道裁決', '時間鎮壓', '天庭時間至尊裁決印法。'],
  ['liuyi-hansha-zhan', '六翼寒煞斬', 'spells', 'xian-shengkui', '六翼寒煞', '極冰封域', '六翼霜蚣進階神通：六翼齊振、寒煞封域。'],
  ['xuantian-jinlei-po', '玄天金雷破', 'spells', 'xian-shengkui', '金雷破盾', '仙雷貫日', '魔君石空解專屬破局大招：金色仙雷破一切護罩。'],
  ['shengmo-liekong-yin', '聖魔裂空印', 'spells', 'xian-shengkui', '裂空封印', '聖魔鎮空', '魔君石空解專屬封空印法。'],
  // v130：14 派第二門非基本功武學（每派掌門／接引執事皆傳 force＋至少 2 門藝術，附絕招）
  ['lengyan-xuanjing-zhang', '冷焰玄晶掌', 'unarmed', 'xian-lengyan', '玄晶掌勁', '冷焰封脈', '冷焰宗玄晶煉體掌法，掌力凝霜化晶。'],
  ['zhulong-zhaoye-jian', '燭龍照夜劍', 'sword', 'xian-zhulong', '照夜劍光', '龍息斷時', '燭龍道照夜劍訣，劍光如炬、斷敵光陰。'],
  ['minghan-xuanbing-zhang', '冥寒玄冰掌', 'unarmed', 'xian-cangliu', '玄冰掌勁', '冥寒封脈', '蒼流宮冥寒玄冰掌，掌勁凍結經脈。'],
  ['fuling-hansha-jian', '伏凌寒煞劍', 'sword', 'xian-fuling', '寒煞劍氣', '九幽斷魂', '伏凌宗寒煞劍法，劍氣直透九幽。'],
  ['wuchang-zhuihun-ren', '無常追魂刃', 'blade', 'xian-wuchang', '追魂一刃', '匿影斷喉', '無常盟追魂刃法，刃出無聲。'],
  ['jinyuan-fenguang-jian', '金源分光劍', 'sword', 'xian-jinyuan', '分光劍影', '金源三疊斬', '金源仙宮分光劍，一劍化三。'],
  ['xiaoyao-liuyun-jian', '逍遙流雲劍', 'sword', 'xian-xiaoyao', '流雲劍氣', '紫電流光', '逍遙宮流雲劍法，劍勢如雲。'],
  ['yingang-liekong-zhang', '銀罡裂空掌', 'unarmed', 'xian-shijia', '裂空掌', '銀罡碎界', '石家銀罡裂空掌，掌裂虛空。'],
  ['zhenling-zhenhuang-quan', '真靈鎮荒拳', 'unarmed', 'xian-dahuang', '真靈鎮荒', '八荒崩山', '大荒族真靈鎮荒拳，拳鎮八荒。'],
  ['tianhu-huanyue-wu', '天狐幻月舞', 'spells', 'xian-tianhu', '幻月迷蹤', '九尾攝魂', '天狐族幻月舞，惑敵神魂。'],
  ['huijie-shihun-zhi', '灰界噬魂指', 'unarmed', 'xian-hui', '噬魂指', '灰界沉淪', '灰界噬魂指，一指蝕魂。'],
  ['jiuyuan-zhentian-yin', '九元鎮天印', 'spells', 'xian-jiuyuan', '鎖天印', '九元鎮界', '九元觀鎮天印，封鎖天穹。'],
  ['liudao-lunzhuan-yin', '六道輪轉印', 'spells', 'xian-lunhui', '六道鎖魂', '輪迴業火', '輪迴殿六道輪轉印，業火焚魂。'],
  ['tianting-zhenshi-lei', '天庭鎮世雷', 'spells', 'xian-tianting', '鎮世雷罰', '天道雷刑', '天庭鎮世雷法，代天行罰。'],
];

function actionsFor(name, m1, m2, cat) {
  const weapon = ['sword', 'blade'].includes(cat);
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
