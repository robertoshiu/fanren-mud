// 《凡人修仙傳・靈界篇》核心資料：《驚蟄十二變》十二真靈法相、《梵聖真魔功》終極魔相、
// 雷鳴大陸洗靈池與越級／大乘試煉常數。只放可序列化資料，不安裝世界。

export const LINGJIE_FORM_LEVEL_CAP = 2026;

// 十二神獸依規格書編號固定。alternates 表示同一個「羅睺」真靈位的可替換真血（不另佔第十二變）。
export const JINGZHE_FORMS = Object.freeze([
  {
    id: 'zhenlong', no: 1, name: '真龍', aliases: ['五爪金龍', '五爪金龙', '金龙', 'zhenlong', 'true dragon'],
    tier: '頂級真靈', minLevel: 1688, source: '真靈血池／龍族遺跡', sourceRoom: 'w-lingjie-wilds/zhenling-blood-pool',
    bloodItem: 'zhenlong-jingxue', bloodName: '真龍精血',
    desc: '五爪金龍盤踞血池，龍威鎮懾萬靈；全屬性與真元暴漲，吐息可破防。',
    passive: '全屬性 +20%、真元上限 ×1.5；龍威震懾妖邪',
    active: '真龍吐息：無視目標 35% 護體防禦，造成龍威真傷',
    combat: { allStats: 0.20, trueEssence: 0.50, damageMult: 1.25, armorBreak: 0.35, trueDamage: 0.15 },
  },
  {
    id: 'zhenfeng', no: 2, name: '真鳳', aliases: ['天鳳', '天凤', '冰鳳', '冰凤', '鳳凰', '真凤', 'zhenfeng', 'true phoenix'],
    tier: '頂級真靈', minLevel: 1688, source: '天鳳遺羽／冰鳳線進階', sourceRoom: 'w-lingjie-wilds/zhenling-blood-pool',
    bloodItem: 'zhenfeng-jingxue', bloodName: '真鳳精血',
    desc: '天鳳遺羽與冰鳳血脈交融，極炎神火可焚盡群邪；瀕死時鳳火浴火重生一次。',
    passive: '火系傷害 +40%、火抗 +35%；每場戰鬥一次致命傷觸發「鳳火浴火」回復 35% 氣血',
    active: '極炎神火：範圍灼燒；鳳火浴火：致命傷一次回血',
    combat: { fireDamage: 0.40, aoe: 0.35, fireResist: 0.35, lethalHealOnce: 0.35 },
  },
  {
    id: 'kumpeng', no: 3, name: '游天鯤鵬', aliases: ['鯤鵬', '鲲鹏', '岳冕', '游天鲲鹏', 'kumpeng', 'kunpeng'],
    tier: '頂級真靈', minLevel: 1111, source: '八荒山・岳冕真靈王傳承（與下界真靈古羽共鳴）', sourceRoom: 'w-lingjie-wilds/bahuang-zhenling-palace',
    bloodItem: 'kumpeng-jingxue', bloodName: '鯤鵬精血',
    desc: '鯤鵬摶扶搖而上九萬里，空間遁速舉世無雙；風雷二系神通相互增幅。',
    passive: '閃避 +25%、遁速 +30%、風雷雙系傷害 +30%；空間禁制抗性提升',
    active: '扶搖遁：一次必避並反手追擊；風雷雙系增傷',
    combat: { dodge: 0.25, speed: 0.30, windDamage: 0.30, thunderDamage: 0.30, spaceEscape: 0.30, damageMult: 1.1 },
  },
  {
    id: 'shanyue', no: 4, name: '山嶽巨猿', aliases: ['山岳巨猿', '巨猿', 'shanyue', 'mountain ape'],
    tier: '頂級真靈', minLevel: 1369, source: '蠻荒・山嶽巨猿真靈王試煉', sourceRoom: 'w-lingjie-wilds/bahuang-foothills',
    bloodItem: 'shanyue-jingxue', bloodName: '山嶽巨猿精血',
    desc: '山嶽巨猿法體雙修，肉身防禦與物理爆發皆為蠻荒翹楚。',
    passive: '物理防禦 +40%、物理傷害 +40%；法體雙修，神識與肉身互為增益',
    active: '法天象地：化巨猿真身，硬扛傷害並以崩山拳反擊',
    combat: { physDefense: 0.40, physDamage: 0.40, bodySpellDual: 0.20, damageMult: 1.15 },
  },
  {
    id: 'wuse', no: 5, name: '五色孔雀', aliases: ['五光孔雀', '孔雀', '五色神光', 'wuse', 'five-color peacock'],
    tier: '頂級真靈', minLevel: 987, source: '五光族遺跡／五行靈光進階', sourceRoom: 'w-lingjie-guanghan/guanghan-ruin',
    bloodItem: 'wuse-kongque-xue', bloodName: '五色孔雀真血殘片',
    desc: '五色神光無物不刷，五行法寶一照即落；五行靈氣圍身，萬法難侵。',
    passive: '五行法術傷害減免 35%；展開五色神光可刷落敵方五行法寶',
    active: '五色神光：刷落敵方五行法寶並封禁一回合',
    combat: { fiveElementResist: 0.35, fiveElementDamage: 0.25, treasureStrip: 1, damageMult: 1.08 },
  },
  {
    id: 'leipeng', no: 6, name: '雷鵬', aliases: ['雷鹏', '金翅雷鵬', '青背雷鵬', '金翅雷鹏', 'leipeng'],
    tier: '超十級真靈神獸', minLevel: 1550, source: '雷鵬神禽古巢遺址', sourceRoom: 'w-lingjie-wilds/leipeng-nest',
    bloodItem: 'leipeng-zhenxue', bloodName: '雷鵬真血',
    desc: '超十級神獸金翅雷鵬，振翅則九天雷動；與《辟邪神雷》共鳴，破魔雷威再增。',
    passive: '與《辟邪神雷》連動增傷 +25%；閃避 +30%、雷系速度大幅提升',
    active: '雷鵬九閃：極速雷擊連閃；辟邪神雷 +25%',
    combat: { bixieDamage: 0.25, dodge: 0.30, speed: 0.30, thunderDamage: 0.35, damageMult: 1.2 },
  },
  {
    id: 'qingluan', no: 7, name: '九天青鸞', aliases: ['青鸞', '青鸾', '九天青鸾', 'qingluan', 'azure luan'],
    tier: '高階真靈', minLevel: 1369, source: '魔界／靈界青鸞秘境', sourceRoom: 'w-lingjie-mojie/nirvana-palace',
    bloodItem: 'qingluan-jingxue', bloodName: '青鸞精血',
    desc: '九天青鸞御風而行，風刃連擊快若流光；清鳴可驅散己方全體負面狀態。',
    passive: '風刃連擊 +2 段；每回合開始淨化己方全體 1 項負面狀態',
    active: '青鸞清鳴：驅散全隊負面狀態並展開高速風刃連擊',
    combat: { windDamage: 0.35, extraHits: 2, cleanseDebuff: 1, dodge: 0.15, damageMult: 1.12 },
  },
  {
    id: 'xuanwu', no: 8, name: '玄武', aliases: ['xuanwu', 'black tortoise', '真武'],
    tier: '頂級真靈', minLevel: 1369, source: '小修羅界／極寒深淵秘境', sourceRoom: 'w-lingjie-wilds/ancient-zhenling-forbidden',
    bloodItem: 'xuanwu-jingxue', bloodName: '玄武精血',
    desc: '玄武龜蛇合體，水土防禦冠絕真靈；受擊時以玄水反震來敵。',
    passive: '水土防禦 +50%、反彈 25% 所受傷害；防禦姿態額外減傷',
    active: '玄冥真甲：展開水土法相，反彈傷害並護住全隊',
    combat: { waterEarthDefense: 0.50, damageReflect: 0.25, damageTakenMult: 0.8, taunt: 1 },
  },
  {
    id: 'tengshe', no: 9, name: '騰蛇', aliases: ['腾蛇', 'tengshe', 'fly serpent'],
    tier: '高階真靈', minLevel: 1369, source: '蠻荒毒沼／上古遺蛻', sourceRoom: 'w-lingjie-wilds/wilds-ancient-altar',
    bloodItem: 'tengshe-jingxue', bloodName: '騰蛇精血',
    desc: '騰蛇乘霧，神識震懾萬魂；蝕骨魔毒附骨而入，最克高回復強敵。',
    passive: '神識震懾 +25%；蝕骨魔毒每回合造成 12% 真傷，敵方回復效果 -40%',
    active: '蝕骨騰蛇毒：附骨持續傷害並壓制 Boss 回復',
    combat: { senseFear: 0.25, poisonDot: 0.12, antiRegen: 0.40, damageMult: 1.08 },
  },
  {
    id: 'qilin', no: 10, name: '麒麟', aliases: ['墨麒麟', '墨麒麟真靈', 'qilin', '墨焰麒麟'],
    tier: '頂級真靈', minLevel: 1369, source: '靈界古遺跡', sourceRoom: 'w-lingjie-wilds/wilds-ancient-altar',
    bloodItem: 'qilin-jingxue', bloodName: '墨麒麟精血',
    desc: '墨麒麟可於祥瑞與墨焰雙態間切換；祥瑞增法寶暴擊，墨焰焚滅五行之敵。',
    passive: '法寶暴擊率 +20%、全五行抗性 +25%；祥瑞／墨焰雙態切換',
    active: '祥瑞・墨焰：祥瑞增幅法寶暴擊，墨焰化黑炎灼燒',
    combat: { treasureCrit: 0.20, fiveElementResist: 0.25, fiveElementDamage: 0.20, modes: ['祥瑞', '墨焰'], damageMult: 1.12 },
  },
  {
    id: 'shenlong', no: 11, name: '蜃龍', aliases: ['蜃龙', 'shenlong', 'mirage dragon'],
    tier: '高階真靈', minLevel: 1369, source: '靈界幻海秘境', sourceRoom: 'w-lingjie-wilds/ancient-zhenling-forbidden',
    bloodItem: 'shenlong-jingxue', bloodName: '蜃龍精血',
    desc: '蜃龍吐氣成樓閣幻海，展開蜃氣幻境後，Boss 命中與必殺頻率大幅降低。',
    passive: 'Boss 命中 -25%、必殺觸發率 -20%；幻術與神識抗性提升',
    active: '蜃氣幻境：大幅降低 Boss 命中與必殺頻率',
    combat: { bossAccuracy: -0.25, bossCrit: -0.20, illusion: 0.25, dodge: 0.12 },
  },
  {
    id: 'luohou', no: 12, name: '羅睺', aliases: ['罗睺', 'luohou', 'rahu'], alternates: [
      { id: 'zhuya', name: '朱厭', aliases: ['朱厌', 'zhuya'], bloodItem: 'zhuya-jingxue', bloodName: '朱厭精血' },
      { id: 'baxia', name: '霸下', aliases: ['baxia'], bloodItem: 'baxia-jingxue', bloodName: '霸下精血' },
    ],
    tier: '頂級真靈', minLevel: 1688, source: '八荒山・羅睺真靈王試煉（可替換朱厭／霸下）', sourceRoom: 'w-lingjie-wilds/bahuang-zhenling-palace',
    bloodItem: 'luohou-jingxue', bloodName: '羅睺精血',
    desc: '羅睺真靈王掌吞噬魔氣之能；可吞納敵方魔氣與真元轉化護盾，專克魔劫強敵。',
    passive: '對魔道傷害 +35%；吞噬敵方魔氣與真元轉化 25% 護盾，專克魔劫',
    active: '羅睺吞魔：吞噬魔氣真元化護盾；可替換朱厭攻伐或霸下守禦血脈',
    combat: { demonDamage: 0.35, antiDemon: 0.35, devourShield: 0.25, damageMult: 1.18 },
  },
]);

export const JINGZHE_FORM_BY_ID = Object.freeze(Object.fromEntries(JINGZHE_FORMS.map((f) => [f.id, f])));
export const JINGZHE_FORM_IDS = Object.freeze(JINGZHE_FORMS.map((f) => f.id));
export const JINGZHE_FORM_NAMES = Object.freeze(JINGZHE_FORMS.map((f) => f.name));

export function resolveJingzheForm(choice) {
  if (choice == null || choice === '') return null;
  if (typeof choice === 'object') {
    if (choice.id && JINGZHE_FORM_BY_ID[choice.id]) return JINGZHE_FORM_BY_ID[choice.id];
    if (choice.no) return JINGZHE_FORMS[Number(choice.no) - 1] || null;
    choice = choice.name || '';
  }
  const raw = String(choice).trim();
  const low = raw.toLowerCase();
  if (/^(?:\d{1,2})$/.test(raw)) {
    const f = JINGZHE_FORMS[Number(raw) - 1];
    if (f) return f;
  }
  if (JINGZHE_FORM_BY_ID[low]) return JINGZHE_FORM_BY_ID[low];
  for (const f of JINGZHE_FORMS) {
    if (f.name === raw || f.id === low) return f;
    if ((f.aliases || []).some((a) => a === raw || a.toLowerCase() === low)) return f;
  }
  return null;
}

// 可替換的最終真靈位（朱厭／霸下）：只改顯示血脈與傾向，不新增第十三變。
export const JINGZHE_ALTERNATES = Object.freeze(
  JINGZHE_FORMS.flatMap((f) => (f.alternates || []).map((a) => ({
    ...a, formId: f.id, minLevel: f.minLevel, source: f.source, sourceRoom: f.sourceRoom,
    tier: f.tier, alternatesOf: f.name,
  }))),
);

export function resolveJingzheAlternate(choice) {
  const raw = String(choice ?? '').trim();
  const low = raw.toLowerCase();
  return JINGZHE_ALTERNATES.find((a) => a.id === low || a.name === raw || (a.aliases || []).some((x) => x === raw || x.toLowerCase() === low)) || null;
}

// 每種法相對應的「真靈精血」掉落物；五色孔雀沿用本傳已存在的真血殘片。
export const JINGZHE_BLOOD_ITEMS = Object.freeze({
  zhenlong: { item: 'zhenlong-jingxue', name: '真龍精血', form: '真龍', source: '真靈血池遺址' },
  zhenfeng: { item: 'zhenfeng-jingxue', name: '真鳳精血', form: '真鳳', source: '天鳳遺羽／冰鳳線' },
  kumpeng: { item: 'kumpeng-jingxue', name: '鯤鵬精血', form: '游天鯤鵬', source: '岳冕真靈王傳承' },
  shanyue: { item: 'shanyue-jingxue', name: '山嶽巨猿精血', form: '山嶽巨猿', source: '山嶽巨猿真靈王試煉' },
  wuse: { item: 'wuse-kongque-xue', name: '五色孔雀真血殘片', form: '五色孔雀', source: '五光族遺跡／五行靈光' },
  leipeng: { item: 'leipeng-zhenxue', name: '雷鵬真血', form: '雷鵬', source: '雷鵬神禽古巢' },
  qingluan: { item: 'qingluan-jingxue', name: '青鸞精血', form: '九天青鸞', source: '青鸞秘境' },
  xuanwu: { item: 'xuanwu-jingxue', name: '玄武精血', form: '玄武', source: '小修羅界／極寒深淵' },
  tengshe: { item: 'tengshe-jingxue', name: '騰蛇精血', form: '騰蛇', source: '蠻荒毒沼／上古遺蛻' },
  qilin: { item: 'qilin-jingxue', name: '墨麒麟精血', form: '麒麟', source: '靈界古遺跡' },
  shenlong: { item: 'shenlong-jingxue', name: '蜃龍精血', form: '蜃龍', source: '幻海秘境' },
  luohou: { item: 'luohou-jingxue', name: '羅睺精血', form: '羅睺', source: '羅睺真靈王試煉' },
  zhuya: { item: 'zhuya-jingxue', name: '朱厭精血', form: '朱厭', source: '羅睺真靈王試煉（替換）' },
  baxia: { item: 'baxia-jingxue', name: '霸下精血', form: '霸下', source: '羅睺真靈王試煉（替換）' },
});

// 通用真靈精血（洗靈池消耗）；所有真靈血亦可作為洗靈材料。
export const GENERIC_TRUE_BLOOD = Object.freeze({ item: 'zhenling-jingxue', name: '真靈精血', desc: '真靈妖獸精氣凝成的無主精血，可用於雷鳴大陸洗靈池提純靈根或覺醒副異靈根。' });

export const WASH_SPIRIT_POOL = Object.freeze({
  room: 'w-lingjie-leiming/wash-spirit-pool',
  name: '雷鳴大陸・洗靈池',
  purityGain: 8,
  secondaryRoots: ['wind', 'thunder', 'ice', 'dark'],
  lateBloomMinLevel: 1688,
  minCultivation: 1,
  desc: '消耗一份真靈精血，可提純主靈根（純度 +8%，上限 200%）或額外覺醒 1 種副異靈根（風／雷／冰／暗，終身僅 1 次）。偽靈根修士於大乘後期可將副靈根威能完全發揮，實現後期反超。',
});

export const FANSHENG_NIRVANA = Object.freeze({
  id: 'fansheng-nirvana',
  name: '梵聖真魔功・三頭六臂・涅槃三變',
  shortName: '涅槃三變',
  stageCount: 3,
  stages: ['涅槃一變・魔軀初成', '涅槃二變・三頭六臂', '涅槃三變・梵聖真魔'],
  teacher: '涅槃始祖',
  room: 'w-lingjie-mojie/nirvana-palace',
  minLevel: 1688,
  desc: '於魔界聖域涅槃始祖殿由涅槃始祖補全《梵聖真魔功》最終魔相「三頭六臂・涅槃三變」；與神識御寶輪盤、《驚蟄十二變》並列靈界法體雙修巔峰。',
  bonuses: { physDamage: 0.15, spellDamage: 0.15, damageTakenMult: 0.9, treasureDamage: 0.1, bodySpellDual: 0.1 },
});

// 神識海新靈體（靈界篇）：舊 SEA_PETS 7 項保持不變，新增資料獨立，解析器共用。
export const LINGJIE_SEA_PETS = Object.freeze([
  {
    id: 'yinyue-full', name: '銀月（靈界完全體）', aliases: ['銀月（靈界完全體）', '銀月完全體', '玲瓏妖妃', 'yinyue-full'],
    minLevel: 987, desc: '銀月覺醒靈界完全體，寄宿神識海；全法寶威力 +22%，並看破強敵弱點。',
    bonus: { fabao: 22, weakpointHint: 1 },
  },
  {
    id: 'moguang', name: '魔光（天外魔君）', aliases: ['魔光', '天外魔君', 'moguang'],
    minLevel: 1688, desc: '天外魔君魔光；大乘期（L1688+）與馬良同期登場。寄宿神識海後免疫幻術，對魔族與馬良血祭法陣破防 +25%。',
    bonus: { illusionImmune: 1, demonBreak: 25, maliangBreak: 25, shenshi: 10 },
  },
  {
    id: 'xuantian-sword-spirit', name: '玄天斬靈劍靈', aliases: ['玄天斩灵剑灵', '玄天斬靈劍靈', '玄天劍靈', 'xuantian-sword-spirit'],
    minLevel: 1951, desc: '終局玄天斬靈劍的劍靈寄宿神識海；玄天之寶冷卻縮短 1 回合，斬靈劍威 +15%。',
    bonus: { xuantianCooldown: 1, xuantianDamage: 15 },
  },
]);

// 靈界新可部署傀儡（舊 UNITS 4 項保持不變）。
export const LINGJIE_UNITS = Object.freeze([
  { id: 'mohua-xiuluo', name: '魔化修羅傀儡', maxHp: 9800, tier: '煉虛', role: '魔化修羅傀儡', minLevel: 1111, desc: '靈界新煉魔化修羅傀儡：魔氣與修羅戰意並存，前排攻伐強悍，佔 1 槽。' },
  { id: 'xiedaoren', name: '蟹道人', maxHp: 18000, tier: '大乘', role: '偽仙傀儡', minLevel: 1940, desc: '蟹道人：偽仙級傀儡王牌，雷道半仙輸出；L1940 解鎖，佔 1 槽。' },
  // v119 仙界前期最強肉盾傀儡（Event 06 滅重鑾奪金仙傀儡核心解鎖）。
  { id: 'jinxian-puppet', name: '金仙傀儡', aliases: ['金仙傀儡', 'jinxian-puppet', '金仙傀'], maxHp: 26000, tier: '金仙', role: '仙界前期最強肉盾傀儡', minLevel: 2540, desc: '金仙傀儡：Event 06 滅殺重鑾所奪，仙界篇前期最強肉盾傀儡，可銜接聖傀門白奉義升級改造（需持金仙傀儡核心或完成 Event 06）。' },
  // v114 仙界篇延伸：大羅跟班、六翼霜蚣、魔君石空解（deploy 槽位獨立於招式欄）。
  { id: 'shuangwugong', name: '六翼霜蚣', aliases: ['六翼霜蚣', '霜蚣'], maxHp: 26000, tier: '金仙', role: '仙界靈蟲', minLevel: 2345, desc: '六翼霜蚣：吞噬極寒與玄煞極冰髓進階，主極冰控場【六翼寒煞斬】與【極冰法則封域】。' },
  { id: 'moguang', name: '魔光', aliases: ['魔光', '大羅魔光', '虛合魔光', 'moguang'], maxHp: 42000, tier: '大羅', role: '虛合族大羅灰仙跟班', minLevel: 3520, desc: '魔光：護法奪舍虛合族大羅灰仙肉身（灰界九幽域古塚），具【虛合灰仙身】【天魔攝魂音】【九幽煞雷】。' },
  { id: 'shikoingjie', name: '魔君石空解', aliases: ['魔君石空解', '石空解', '蟹道人真身', 'shikoingjie'], maxHp: 56000, tier: '大羅', role: '魔君聖骸', minLevel: 4260, desc: '魔君石空解：蟹道人魔域本尊取回聖骸與記憶後覺醒，具【玄天金雷破】與【聖魔裂空印】。' },
  // v116 人界篇開局跟班：曲魂（四階進化，實際 HP／技能由 renjie daemon 依階段覆寫）。
  { id: 'quhun', name: '曲魂', aliases: ['曲魂', '凡軀鐵屍', '血煉曲魂', '玄骨煞妖', '玄骨煞妖曲魂', '血煞魔屍', '血煞魔屍曲魂', 'quhun'], maxHp: 800, tier: '人界', role: '煉屍跟班', minLevel: 1, desc: '曲魂：人界開局煉屍跟班，隨玄骨上人劇情四階進化（凡軀鐵屍→血煉曲魂→玄骨煞妖→血煞魔屍），主動承擔 30% 近戰傷害。' },
  // v118 全階段傀儡譜系：元後傀儡→魔晶傀儡→紫血傀儡（蟹道人既有）。
  { id: 'yuanhou', name: '元後傀儡', aliases: ['元後傀儡', '元后傀儡', '大衍神君傀儡', '元後', 'yuanhou'], maxHp: 9000, tier: '元嬰', role: '大衍神君半魂傀儡', minLevel: 666, desc: '元後傀儡：大衍神君半魂入主，配備雷火弓／金雷竹箭／魔髓飛刀，戰力媲美元嬰後期。' },
  { id: 'mojing', name: '魔晶傀儡', aliases: ['魔晶傀儡', 'mojing', 'mojing-kuilei'], maxHp: 12000, tier: '化神', role: '靈界精銳傀儡', minLevel: 987, desc: '魔晶傀儡：魔晶驅動的高魔抗、高物防常駐傀儡，可切換攻防陣型【魔晶重斬】／【魔晶盾牆】（lingjie abyss formation 重斬|盾牆）。' },
  { id: 'zixue', name: '紫血傀儡', aliases: ['紫血傀儡', 'zixue-kuilei', 'zixue'], maxHp: 16000, tier: '煉虛', role: '地血符陣傀儡', minLevel: 1300, desc: '紫血傀儡：地血老怪紫血符陣傳承，內嵌血煞符陣與高階戰甲，遭攻擊反彈 20% 煞氣傷害，附【紫血符爆】破陣。' },
  // v157 天雲十三族 3 具原著傀儡（通靈白蛇傀儡娃娃、萬古千機戰傀、晶族玄晶陣傀）。
  { id: 'wawa-kuilei', name: '通靈傀儡・娃娃', aliases: ['娃娃', '通靈傀儡', '白蛇傀儡', '通靈傀儡・娃娃', 'wawa', 'wawa-kuilei'], maxHp: 14500, tier: '煉虛', role: '萬古族白蛇化女通靈傀儡', minLevel: 1111, desc: '萬古族傀儡大師甲天木所贈之煉虛級白蛇化女通靈傀儡「娃娃」，持水璃珠時冰水靈威大增；佔 1 槽（須持通靈白蛇傀儡盒或向甲天木 puppet recruit 娃娃）。' },
  { id: 'wangu-qianji', name: '萬古千機戰傀', aliases: ['萬古千機戰傀', '千機戰傀', '萬古戰傀', 'wangu-qianji'], maxHp: 17200, tier: '合體', role: '萬古族頂級機關戰傀', minLevel: 1369, desc: '雷鳴大陸傀儡三強族之一萬古族秘煉機關戰傀，千機子伏蛟城易寶所贈；出戰增傷 6% 並減傷 8%，佔 1 槽（須持萬古千機傀儡核心）。' },
  { id: 'xuanjing-zhenkui', name: '晶族玄晶陣傀', aliases: ['晶族玄晶陣傀', '玄晶陣傀', '晶族戰傀', 'xuanjing-zhenkui'], maxHp: 16500, tier: '合體', role: '晶族與石繭合煉折光陣傀', minLevel: 1369, desc: '天雲晶族與石繭族合煉之萬棱折光重殼陣傀，出戰減傷 6% 並反彈 12% 敵方攻勢，佔 1 槽（須持晶族玄晶陣傀核心）。' },
]);

export const LINGJIE_ACTIVE_PETS = Object.freeze([
  { id: 'shijin-chongwang', name: '噬金蟲王完全體', aliases: ['噬金蟲王', '噬金虫王', '噬金蟲王完全體', '噬金虫王完全体', 'shijin-chongwang'], minLevel: 1369, desc: '噬金蟲王完全體：吞噬法器護罡，出戰時每次攻擊附帶噬金真傷。', bonus: { armorShred: 0.25, damageMult: 1.2 } },
  { id: 'tihun-full', name: '啼魂獸完全體', aliases: ['啼魂獸完全體', '啼魂兽完全体', '啼魂獸王', '啼魂兽王', 'tihun-full'], minLevel: 1369, desc: '啼魂獸完全體：一啼震懾妖魂，降低敵人命中並破除幻術。', bonus: { fear: 0.2, illusionBreak: 1, damageMult: 1.12 } },
  { id: 'huoxuzi', name: '火須子', aliases: ['火须子', '火鬚子', 'huoxuzi'], minLevel: 1688, desc: '火須子：大乘期（L1688+）與馬良同期出場的火道煉器大師，出戰時以純火支援並強化法寶火力。', bonus: { fireSupport: 0.25, treasureDamage: 0.15, damageMult: 1.15 } },
  { id: 'baolin-high', name: '豹麟獸高階體', aliases: ['豹麟獸高階體', '豹麟兽高阶体', '豹麟獸', '豹麟兽', 'baolin-high'], minLevel: 1369, desc: '豹麟獸高階體：速度奇快，出戰時多一次追擊。', bonus: { extraHit: 0.25, speed: 0.2, damageMult: 1.12 } },
  { id: 'feitian-ziwenxie', name: '飛天紫紋蠍群', aliases: ['飛天紫紋蠍', '飞天紫纹蝎', '紫紋蠍', 'feitian-ziwenxie'], minLevel: 1111, desc: '飛天紫紋蠍群：奇蟲榜第十二靈蟲，出戰時以紫毒破甲侵蝕強敵。', bonus: { armorShred: 0.2, damageMult: 1.14 } },
  { id: 'baiyu-pixiu', name: '白玉貔貅・小白', aliases: ['白玉貔貅', '小白', '吞寶真靈', 'baiyu-pixiu'], minLevel: 2100, desc: '白玉貔貅・小白：仙界吞寶真靈，擅識天地靈寶與吞噬仙法攻擊。', bonus: { treasureDamage: 0.18, damageMult: 1.16 } },
]);

// 玄天斬靈劍加入第六格之外的候選輪盤清單，但輪盤仍嚴格六格。
export const LINGJIE_EXTRA_WHEEL = Object.freeze([
  {
    id: 'xuantian-zhanling', name: '玄天斬靈劍', aliases: ['玄天斩灵剑', '玄天斬靈劍', '斬靈劍', '斩灵剑', 'xuantian-zhanling', 'xuantian-zhanling-jian'],
    item: 'xuantian-zhanling-jian', minLevel: 1688, tier: 'immortal',
    desc: '玄天斬靈劍：終局玄天靈寶，可列入六格法寶輪盤；大乘期可同時懸浮御使四件法寶連攜。',
  },
  // 其餘拿得到的法寶：持有物品即可祭入輪盤。新增法寶物品時要在此登記。
  { id: 'baling-chi', name: '八靈尺', aliases: ['baling-chi'], item: 'baling-chi', desc: '八靈尺：人族通天靈寶，八靈符紋鎮壓目標閃避與靈氣。' },
  { id: 'qingyuan-gujian', name: '青元古劍', aliases: ['qingyuan-gujian'], item: 'qingyuan-gujian', desc: '青元古劍：青元宮歷代劍修溫養的古劍。' },
  { id: 'qixing-yueren', name: '七星月刃', aliases: ['qixing-yueren'], item: 'qixing-yueren', desc: '七星月刃：銀月所使月刃，刃脊嵌七星寒光。' },
  { id: 'qinglong-zhantao', name: '青龍戰刀', aliases: ['qinglong-zhantao'], item: 'qinglong-zhantao', desc: '青龍戰刀：青龍上人征伐魔劫的厚重戰刀。' },
  { id: 'xueyu-xiuluo-dao', name: '血獄修羅刀', aliases: ['xueyu-xiuluo-dao'], item: 'xueyu-xiuluo-dao', desc: '血獄修羅刀：魔界血獄祭煉的修羅魔刀。' },
  { id: 'xuantian-ruyi-ren', name: '玄天如意刃', aliases: ['xuantian-ruyi-ren'], item: 'xuantian-ruyi-ren', desc: '玄天如意刃：玄天之寶，刃隨心轉。' },
  { id: 'xuantian-xianteng-bian', name: '玄天仙藤鞭', aliases: ['xuantian-xianteng-bian'], item: 'xuantian-xianteng-bian', desc: '玄天仙藤鞭：玄天仙藤所煉靈鞭。' },
  { id: 'bingpo-hanjing-suo', name: '冰魄寒晶索', aliases: ['bingpo-hanjing-suo'], item: 'bingpo-hanjing-suo', desc: '冰魄寒晶索：冰魄仙子以寒晶抽絲而成的靈索。' },
  { id: 'wanling-fulong-bian', name: '萬靈縛龍鞭', aliases: ['wanling-fulong-bian'], item: 'wanling-fulong-bian', desc: '萬靈縛龍鞭：專克海族與真靈的縛龍長鞭。' },
  { id: 'leiluo-zhentian-gun', name: '雷羅鎮天棍', aliases: ['leiluo-zhentian-gun'], item: 'leiluo-zhentian-gun', desc: '雷羅鎮天棍：雷羅老祖的沉重雷棍。' },
  { id: 'jinlei-zhuzhang', name: '金雷竹杖', aliases: ['jinlei-zhuzhang'], item: 'jinlei-zhuzhang', desc: '金雷竹杖：引雷療傷、鎮壓邪祟的靈杖。' },
  { id: 'potian-chui', name: '破天錘', aliases: ['potian-chui'], item: 'potian-chui', desc: '破天錘：蘊雷山精金的體修重器。' },
  { id: 'zhuque-huan', name: '朱雀環', aliases: ['zhuque-huan'], item: 'zhuque-huan', desc: '朱雀環：朱雀真火流轉的靈寶。' },
  { id: 'jingang-quan-huan', name: '金罡拳環', aliases: ['jingang-quan-huan'], item: 'jingang-quan-huan', desc: '金罡拳環：體修終局拳套。' },
  { id: 'qiyan-shan', name: '七焰扇', aliases: ['qiyan-shan'], item: 'qiyan-shan', desc: '七焰扇：百造山名器法扇。' },
  { id: 'zhenlei-gu', name: '震天雷鼓', aliases: ['zhenlei-gu'], item: 'zhenlei-gu', desc: '震天雷鼓：擂鼓引九天神雷的通天靈寶。' },
  { id: 'xuantian-hulu', name: '玄天葫蘆', aliases: ['xuantian-hulu'], item: 'xuantian-hulu', extraItems: ['xuantian-gourd'], desc: '玄天葫蘆：吸納天地靈氣、收攝法則攻擊的玄天之物。' },
  { id: 'yuanhe-wuji-shan', name: '元合五極山', aliases: ['yuanhe-wuji-shan'], item: 'yuanhe-wuji-shan', desc: '元合五極山：五極元磁護體的防禦重寶。' },
  { id: 'heifeng-qi', name: '黑鳳旗', aliases: ['heifeng-qi'], item: 'heifeng-qi', desc: '黑鳳旗：黑鳳魔焰護主的妖族靈寶。' },
  { id: 'zixiao-sword', name: '雷蘭紫霄劍', aliases: ['zixiao-sword'], item: 'zixiao-sword', desc: '雷蘭紫霄劍：天鵬聖女所使雷系靈寶劍。' },
  { id: 'tianpeng-spear', name: '白璧天鵬槍', aliases: ['tianpeng-spear'], item: 'tianpeng-spear', desc: '白璧天鵬槍：天鵬少主的長兵靈寶。' },
  { id: 'ziyan-ding', name: '紫言鼎', aliases: ['ziyan-ding'], item: 'ziyan-ding', desc: '紫言鼎：防禦、煉丹、收攝三用靈寶。' },
  { id: 'zhenmo-suo', name: '鎮魔鎖', aliases: ['zhenmo-suo'], item: 'zhenmo-suo', desc: '鎮魔鎖：封印魔界聖祖真靈的上古魔寶。' },
  { id: 'liuji-banner', name: '六極魔幡', aliases: ['liuji-banner'], item: 'liuji-banner', desc: '六極魔幡：六極始祖的魔道靈寶。' },
  { id: 'qianlan-ding', name: '乾藍鼎', aliases: ['qianlan-ding'], item: 'qianlan-ding', desc: '乾藍鼎：曾溫養乾藍冰焰的古鼎重寶。' },
  { id: 'jiugong-tiangan-tu', name: '九宮天乾陣圖', aliases: ['jiugong-tiangan-tu'], item: 'jiugong-tiangan-tu', desc: '九宮天乾陣圖：展開乾天屏障的防禦陣寶。' },
  { id: 'jinfuzi-mu-ren', name: '金蚨子母刃', aliases: ['jinfuzi-mu-ren'], item: 'jinfuzi-mu-ren', desc: '金蚨子母刃：子母雙刃環繞偷襲的古寶。' },
  { id: 'xuanyin-jushou-fan', name: '玄陰聚獸幡', aliases: ['xuanyin-jushou-fan'], item: 'xuanyin-jushou-fan', desc: '玄陰聚獸幡：聚獸成軍的魔道古寶。' },
  { id: 'liudao-moyin', name: '六道魔印', aliases: ['liudao-moyin'], item: 'liudao-moyin', desc: '六道魔印：逆星盟的封印魔寶。' },
  { id: 'miejianzhu', name: '滅仙珠', aliases: ['miejianzhu'], item: 'miejianzhu', desc: '滅仙珠：人界頂級威懾奇寶。' },
  { id: 'suiyue-shendeng', name: '歲月神燈', aliases: ['suiyue-shendeng'], item: 'suiyue-shendeng', desc: '歲月神燈：燃燒仙元石的太乙仙器。' },
  { id: 'liudao-lunhui-pan', name: '六道輪迴盤', aliases: ['liudao-lunhui-pan', '六道輪迴盤（分盤）'], item: 'liudao-lunhui-pan', desc: '六道輪迴盤：抵擋致死傷害的大羅仙器分盤。' },
  { id: 'dongyi-shenmu-zhang', name: '東乙神木杖', aliases: ['dongyi-shenmu-zhang'], item: 'dongyi-shenmu-zhang', desc: '東乙神木杖：擴展時間靈域的大羅仙器。' },
  { id: 'yingang-liekong-ren', name: '銀罡裂空刃', aliases: ['yingang-liekong-ren'], item: 'yingang-liekong-ren', desc: '銀罡裂空刃：切開空間結界的太乙仙器。' },
  { id: 'jinyuan-fenguang-jian', name: '金源分光劍', aliases: ['jinyuan-fenguang-jian'], item: 'jinyuan-fenguang-jian', desc: '金源分光劍：金系法則連擊的太乙仙器。' },
  { id: 'wuse-bingyan', name: '五色冰焰', aliases: ['五色冰焰', '五色冰焰法寶', '五色寒焰法寶', 'wuse-bingyan', 'wuse-bingyan-fabao'], item: 'wuse-bingyan-fabao', minLevel: 1369, desc: '五色冰焰：融合靈界蠻荒天地奇寒滋養五子同心魔後煉成之魔焰法寶，極寒鎮封並震懾群魔。' },
  // v155 補登 6 件既有重寶＋新增 12 件經典法寶
  { id: 'zhongshui-zhenlun', name: '重水真輪', aliases: ['zhongshui-zhenlun', '重水輪', '黑海重水輪'], item: 'zhongshui-zhenlun', minLevel: 2100, tier: 'immortal', desc: '重水真輪：融合《黑海重水經》玄冰重水、元合五極山與三十六柄青竹蜂雲劍煉成之仙品重寶。' },
  { id: 'zhenyan-baolun', name: '真言寶輪', aliases: ['zhenyan-baolun', '真言輪'], item: 'zhenyan-baolun', minLevel: 2500, tier: 'immortal', desc: '真言寶輪：真言門鎮門時間主寶，催動時光陰倒轉並縮短絕招冷卻。' },
  { id: 'pojie-zhu', name: '破界珠', aliases: ['pojie-zhu'], item: 'pojie-zhu', minLevel: 2600, tier: 'immortal', desc: '破界珠：強行洞穿空間禁制並重擊敵手護盾的奇寶。' },
  { id: 'mozu-xuefan', name: '魔祖血幡', aliases: ['mozu-xuefan'], item: 'mozu-xuefan', minLevel: 3000, tier: 'immortal', desc: '魔祖血幡：魔域秘庫鎮庫魔幡，揮動間血煞橫掃強敵。' },
  { id: 'tiange-fu', name: '天戈符', aliases: ['tiange-fu', '合體天戈符'], item: 'tiange-fu', minLevel: 1369, desc: '天戈符：合體期保命仙符，化出巨戈金芒護體減傷。' },
  { id: 'wuse-kongque-yu', name: '五色孔雀羽', aliases: ['wuse-kongque-yu', '孔雀羽'], item: 'wuse-kongque-yu', minLevel: 1111, desc: '五色孔雀羽：五光聖族真血蘊養之羽，刷落五行法術並增強護體。' },
  { id: 'sanyan-shan', name: '三焰扇', aliases: ['sanyan-shan', '三焰羽扇'], item: 'sanyan-shan', minLevel: 666, desc: '三焰扇：仿製通天靈寶七焰扇之三焰母扇，扇出三色烈焰重擊強敵。' },
  { id: 'qingning-jing', name: '青凝鏡', aliases: ['qingning-jing', '青凝古鏡'], item: 'qingning-jing', minLevel: 450, desc: '青凝鏡：亂星海防禦古寶，綻放青光護幕減傷。' },
  { id: 'huanglin-jia', name: '皇鱗甲', aliases: ['huanglin-jia', '皇鱗戰甲'], item: 'huanglin-jia', minLevel: 666, desc: '皇鱗甲：高階蛟龍金鱗祭煉之重寶護甲，硬抗強敵轟擊。' },
  { id: 'hunyuan-bo', name: '混元缽', aliases: ['hunyuan-bo', '混元金缽'], item: 'hunyuan-bo', minLevel: 450, desc: '混元缽：金色光罩護體之防禦古寶。' },
  { id: 'guiluo-fan', name: '鬼羅幡', aliases: ['guiluo-fan', '陰羅鬼羅幡'], item: 'guiluo-fan', minLevel: 700, desc: '鬼羅幡：陰羅宗鎮宗魔寶，鬼霧遮天鎮封敵魂。' },
  { id: 'wulong-duo', name: '烏龍奪', aliases: ['wulong-duo', '烏龍雙奪'], item: 'wulong-duo', minLevel: 100, desc: '烏龍奪：人界奇門頂階法器，烏龍破空直取破綻。' },
  { id: 'guanghan-yi', name: '廣寒儀', aliases: ['guanghan-yi', '廣寒星儀'], item: 'guanghan-yi', minLevel: 1369, desc: '廣寒儀：廣寒界上古星象重寶，定空鎮封強敵。' },
  { id: 'wanyao-fan', name: '萬妖幡', aliases: ['wanyao-fan', '天妖仿幡'], item: 'wanyao-fan', minLevel: 1369, desc: '萬妖幡：仿製天妖幡之通天靈寶，群妖虛影橫掃敵陣。' },
  { id: 'musheng-zhu', name: '木生珠', aliases: ['musheng-zhu', '青木生珠'], item: 'musheng-zhu', minLevel: 1111, desc: '木生珠：萬年乙木精華凝成靈珠，回補氣血與法力。' },
  { id: 'xingyue-baojing', name: '星月寶鏡', aliases: ['xingyue-baojing', '星月仙鏡'], item: 'xingyue-baojing', minLevel: 2500, tier: 'immortal', desc: '星月寶鏡：星月屏障護體之仙品寶鏡。' },
  { id: 'tianhu-huaxuedao', name: '天狐化血刀', aliases: ['tianhu-huaxuedao', '化血仙刀'], item: 'tianhu-huaxuedao', minLevel: 3000, tier: 'immortal', desc: '天狐化血刀：天狐族流落灰界之絕世血道仙刀，破盾斬鏈威力絕倫。' },
  { id: 'taiyi-danlu', name: '太乙丹爐', aliases: ['taiyi-danlu', '太乙仙爐'], item: 'taiyi-danlu', minLevel: 2800, tier: 'immortal', desc: '太乙丹爐：太乙級仙家丹爐，爐火長燃回補氣血與仙靈力。' },
  // v157 天雲十三族／廣寒界 8 件原著法寶
  { id: 'bikong-san', name: '避空傘', aliases: ['避空傘', '避空伞', 'bikong-san'], item: 'bikong-san', minLevel: 1111, desc: '避空傘：晶族彩流罌弟子柳水兒所持護體古傘，張開可辟空間亂流與禁制罡風。' },
  { id: 'tiangang-yin', name: '天罡印', aliases: ['天罡印', 'tiangang-yin'], item: 'tiangang-yin', minLevel: 1369, desc: '天罡印：天雲十三族坐鎮大乘翁前輩所贈重寶，催動間天罡鎮空封印強敵。' },
  { id: 'jinglin-dun', name: '晶鱗盾', aliases: ['晶鱗盾', '晶鳞盾', 'jinglin-dun'], item: 'jinglin-dun', minLevel: 1111, desc: '晶鱗盾：以火瑚群島怪異飛蛾屍骸祭煉之護盾靈寶，防禦極為堅韌。' },
  { id: 'tianwai-mojia', name: '天外魔甲', aliases: ['天外魔甲', 'tianwai-mojia'], item: 'tianwai-mojia', minLevel: 1369, desc: '天外魔甲：晶族女修纖纖以合體魔猿魔核修復之域外魔甲，護體減傷冠絕同階。' },
  { id: 'taiyi-qingshan', name: '太乙青山', aliases: ['太乙青山', 'taiyi-qingshan'], item: 'taiyi-qingshan', minLevel: 1369, desc: '太乙青山：廣寒界宮殿外破禁所獲之太乙青光重山，墜落鎮封強敵。' },
  { id: 'wanjian-tu', name: '萬劍圖', aliases: ['萬劍圖', '万剑图', 'wanjian-tu'], item: 'wanjian-tu', minLevel: 1369, desc: '萬劍圖：廣寒界偏殿遺留之劍道畫軸靈寶，展圖萬劍齊發橫掃強敵。' },
  { id: 'jindu-jinling-pan', name: '金都禁靈陣盤', aliases: ['金都禁靈陣盤', '金都禁靈陣', '禁靈陣盤', 'jindu-jinling-pan'], item: 'jindu-jinling-pan', minLevel: 1111, desc: '金都禁靈陣盤：晶族傳承禁靈陣盤，展開時封鎖靈氣令對手窒礙停手。' },
  { id: 'xuanguang-ren', name: '玄光刃', aliases: ['玄光刃', 'xuanguang-ren'], item: 'xuanguang-ren', minLevel: 1369, desc: '玄光刃：廣寒界斬殺戎族追獵統領所得之鋒銳利刃靈寶，破空直斬要害。' },
]);

// 仙界前向預留欄位（不參與現行計算）。
export const IMMORTAL_RESERVED = Object.freeze({
  laws: [],
  tier: 'immortal',
  currencies: ['仙元石'],
  powerUnits: ['仙靈力'],
  puppetSlotsExtra: ['仙傀', '三尸化身'],
  expRate: 10,
});

export default {
  JINGZHE_FORMS,
  JINGZHE_FORM_BY_ID,
  JINGZHE_FORM_IDS,
  JINGZHE_FORM_NAMES,
  JINGZHE_ALTERNATES,
  JINGZHE_BLOOD_ITEMS,
  resolveJingzheForm,
  resolveJingzheAlternate,
  GENERIC_TRUE_BLOOD,
  WASH_SPIRIT_POOL,
  FANSHENG_NIRVANA,
  LINGJIE_SEA_PETS,
  LINGJIE_UNITS,
  LINGJIE_ACTIVE_PETS,
  LINGJIE_EXTRA_WHEEL,
  IMMORTAL_RESERVED,
};
