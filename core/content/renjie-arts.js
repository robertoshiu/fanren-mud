// v125《凡人修仙傳・人界篇》25 派獨立功法表（27 門，含《長春功》《青元劍訣》《大衍訣》
// 《梵聖真魔功・人界殘卷》《極陰玄骨功》《明王訣》《小極寒冰訣》等）。
// 嚴格隔離：每門藝術 id 唯一、歸屬單一人界門派（family rj-*），不覆寫靈界／仙界既有技能。
// 安裝方式：installRenjieWorld() 掛載人界板塊前呼叫 installRenjieArts(world.content.skills)。
// [id, 名稱, 類別, 所屬門派, 招式1, 招式2, 描述]
const ART_SPECS = [
  ['rj-changchun-gong', '長春功', 'force', 'rj-qixuan', '長春回元', '枯木逢春', '七玄門鎮派長春功，吐納長春靈氣、緩慢溫養肉身與經脈，人界最穩健的長生入門心法之一。'],
  ['rj-qixuan-tiequan', '七玄鐵拳', 'unarmed', 'rj-qixuan', '鐵拳碎骨', '七玄連擊', '七玄門外門武學七玄鐵拳，拳風樸實無華卻沉猛有力，是凡人踏入修仙的第一套護身拳法。'],
  ['rj-qingyuan-jianjue', '青元劍訣', 'sword', 'rj-huangfeng', '青元劍芒', '青竹蜂雲', '黃楓谷青元劍訣人界傳承，以青竹蜂雲劍氣層層疊浪，劍勢如竹林無窮無盡。'],
  ['rj-sunv-lunhui-gong', '素女輪迴功', 'force', 'rj-yanyue', '素女迴元', '輪迴映月', '掩月宗素女輪迴功法，以月華素氣輪轉周身經脈，攻守圓融、心境澄明。'],
  ['rj-yushou-lingqi-jue', '御獸靈契訣', 'spells', 'rj-lingshou', '靈契馭獸', '百獸回應', '靈獸山御獸靈契訣，以神識結成靈契驅使百獸合擊，獸潮之中聲勢大盛。'],
  ['rj-luoyun-jianzhen', '落雲劍陣', 'sword', 'rj-luoyun', '落雲奔劍', '千雲劍幕', '落雲宗落雲劍陣，劍氣如層雲垂落，遮天蔽日壓向敵陣。'],
  ['rj-huayi-tianmo-zhang', '化意天魔掌', 'unarmed', 'rj-huayi', '化意掌勁', '天魔折梅', '化意門天魔掌法，掌力陰柔詭異，拍中者只覺經脈如遭魔意侵蝕。'],
  ['rj-gujian-jiuxiao-zhan', '古劍九霄斬', 'sword', 'rj-gujian', '九霄一斬', '古劍鳴空', '古劍門古劍九霄斬，一劍上引九霄劍意，古樸雄渾、斬鐵如泥。'],
  ['rj-dianfeng-peiyuan-gong', '顛鳳培元功', 'force', 'rj-hehuan', '顛鳳回春', '培元養鼎', '合歡宗顛鳳培元功，可將道侶功力按比例反哺己身，為人界最著名的雙修心法。'],
  ['rj-xueling-dafa', '血靈大法', 'spells', 'rj-guiling', '血靈噬魂', '百鬼夜行', '鬼靈門血靈大法，以血靈之氣驅使百鬼，陰風過處神魂俱寒。'],
  ['rj-qianlan-moyan-jue', '乾藍魔焰訣', 'spells', 'rj-moyan', '乾藍魔焰', '修羅火海', '魔焰門乾藍魔焰訣，藍焰焚魂爍骨，火海鋪開時連法寶靈光都被燒得黯淡。'],
  ['rj-yuling-yinmo-gong', '御靈陰魔功', 'spells', 'rj-yuling', '陰魔驅獸', '千蟲噬靈', '御靈宗御靈陰魔功，以陰魔之氣驅策靈蟲妖獸，蟲雲遮天噬人骨髓。'],
  ['rj-zhiyang-qiankun-huo', '至陽乾坤火', 'spells', 'rj-taiyi-mortal', '至陽焚邪', '乾坤一炬', '太一門至陽乾坤火，純陽金火專克陰邪魔功，一炬之下邪祟盡銷。'],
  ['rj-wanfa-guiyi-jue', '萬法歸一訣', 'force', 'rj-tiandao', '萬法歸宗', '正道破魔', '天道盟萬法歸一訣，融正道諸派法理於一爐，破魔驅邪最為中正平和。'],
  ['rj-mingwang-jue', '明王訣', 'force', 'rj-tiandao', '明王鎮魔', '不動獅吼', '明王訣為佛門護道體修法，觀想明王法相鎮壓心魔，怒吼之下邪法自潰。'],
  ['rj-baishou-liuhuo-zhen', '百巧流火陣', 'spells', 'rj-baishou', '流火連珠', '百巧陣列', '百巧院百巧流火陣，以陣旗引動流火連珠，兼可溫養法器、破甲焚敵。'],
  ['rj-tianxing-yuanci-jian', '天星元磁劍', 'sword', 'rj-tianxing', '元磁劍光', '天星引力', '天星宮天星元磁劍，劍附元磁之力牽引敵手法寶，劍光如星墜海。'],
  ['rj-liudao-jimo-gong', '六道極魔功', 'force', 'rj-nixing', '六道魔輪', '極魔解體', '逆星盟六道極魔功，逆行六道魔氣、以魔淬體，狠辣決絕。'],
  ['rj-miaoyin-tianmei-jue', '妙音天魅訣', 'spells', 'rj-miaoyin', '天魅幻音', '妙音攝魂', '妙音門妙音天魅訣，音波化刃、以樂入道，攝魂亂神於無形。'],
  ['rj-yinluo-guizhua', '陰羅鬼爪', 'unarmed', 'rj-yinluo', '陰羅鬼爪', '攝魂魔音', '陰羅宗陰羅鬼爪，爪帶陰魂之氣，抓中神魂動搖、血肉枯萎。'],
  ['rj-xiaoji-hanbing-jue', '小極寒冰訣', 'force', 'rj-xiaoji', '寒髓凝冰', '極冰封脈', '小極宮小極寒冰訣，以寒髓真氣凍結經脈法寶，人界冰系第一心法。'],
  ['rj-dayan-jue', '大衍訣', 'force', 'rj-dayan', '大衍神識', '衍算天機', '大衍神宗大衍訣，以神識推演天機、分化千念，為傀儡與陣法之學的根本。'],
  ['rj-fansheng-zhenmo-gong', '梵聖真魔功・人界殘卷', 'force', 'rj-dajin-tianmo', '梵聖魔息', '天魔煉體', '天魔宗所藏《梵聖真魔功》人界殘卷，僅存煉體與魔息入門篇，卻已足夠橫行人界魔道。'],
  ['rj-shengqin-jiangshen-zhan', '聖禽降神斬', 'blade', 'rj-mulan', '聖禽降世', '神師斬靈', '慕蘭法士部族聖禽降神斬，請降聖禽神念附刀而上，一刀劈開護體靈光。'],
  ['rj-jiyin-xuangu-gong', '極陰玄骨功', 'force', 'rj-jiyin', '玄骨噬陰', '極陰鬼火', '極陰島極陰玄骨功，以陰氣淬骨煉屍，陰寒入骨、鬼火噬魂。'],
  ['rj-fenglei-dunshu', '風雷遁術', 'spells', 'rj-liefeng', '風雷遁影', '碧焰焚風', '裂風妖島風雷遁術，身化風雷瞬息遁走，遁光過處碧焰翻捲。'],
  ['rj-fujia-mifa', '付家秘法', 'spells', 'rj-fujia', '血祭秘術', '元武拘魂', '越國元武付家秘法，以血祭拘魂、煉屍守祠，陰森可怖。'],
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

// 25 派人界獨立功法配表（掌門／副手師尊 teachings 與 NPC skills／enable 的唯一來源）。
export const RENJIE_SECT_ARTS = Object.freeze({
  'rj-qixuan': Object.freeze(['rj-changchun-gong', 'rj-qixuan-tiequan']),
  'rj-huangfeng': Object.freeze(['rj-qingyuan-jianjue']),
  'rj-yanyue': Object.freeze(['rj-sunv-lunhui-gong']),
  'rj-lingshou': Object.freeze(['rj-yushou-lingqi-jue']),
  'rj-luoyun': Object.freeze(['rj-luoyun-jianzhen']),
  'rj-huayi': Object.freeze(['rj-huayi-tianmo-zhang']),
  'rj-gujian': Object.freeze(['rj-gujian-jiuxiao-zhan']),
  'rj-hehuan': Object.freeze(['rj-dianfeng-peiyuan-gong']),
  'rj-guiling': Object.freeze(['rj-xueling-dafa']),
  'rj-moyan': Object.freeze(['rj-qianlan-moyan-jue']),
  'rj-yuling': Object.freeze(['rj-yuling-yinmo-gong']),
  'rj-taiyi-mortal': Object.freeze(['rj-zhiyang-qiankun-huo']),
  'rj-tiandao': Object.freeze(['rj-wanfa-guiyi-jue', 'rj-mingwang-jue']),
  'rj-baishou': Object.freeze(['rj-baishou-liuhuo-zhen']),
  'rj-tianxing': Object.freeze(['rj-tianxing-yuanci-jian']),
  'rj-nixing': Object.freeze(['rj-liudao-jimo-gong']),
  'rj-miaoyin': Object.freeze(['rj-miaoyin-tianmei-jue']),
  'rj-yinluo': Object.freeze(['rj-yinluo-guizhua']),
  'rj-xiaoji': Object.freeze(['rj-xiaoji-hanbing-jue']),
  'rj-dayan': Object.freeze(['rj-dayan-jue']),
  'rj-dajin-tianmo': Object.freeze(['rj-fansheng-zhenmo-gong']),
  'rj-mulan': Object.freeze(['rj-shengqin-jiangshen-zhan']),
  'rj-jiyin': Object.freeze(['rj-jiyin-xuangu-gong']),
  'rj-liefeng': Object.freeze(['rj-fenglei-dunshu']),
  'rj-fujia': Object.freeze(['rj-fujia-mifa']),
});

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
