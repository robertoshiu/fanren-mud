// v138：全三界原著最終擴編（人界 +20 → 287／靈界 +45 → 369／仙界 +78 → 459，總計 1,115 房）。
// 全數遵循「零空殼契約」：每個新角色必配 desc/asks/attackMsgs/abilities/同階 drops；
// 每件法寶必有實質 slot/數值或戰鬥特效；6 條新劇情線支援入房自動觸發、擊殺計數、實物獎勵與存檔持久化。
import { swallow } from '../optional.js';
import { Room } from '../entity.js';
import { realmIndexOfLevel } from '../realms.js';

const OPP_DIR = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' };

// ── 1) 5 位與原著核心人物撞名的模擬玩家正名（保留原 sim ID 不影響存檔）──
export const V138_SIM_RENAMES = Object.freeze({
  'sim/lj-qingmingwei-m1': '柳清瀾',
  'sim/lj-qingmingwei-m2': '石明遠',
  'sim/lj-qingmingwei-m3': '白靈萱',
  'sim/lj-tianlei-m3': '葉青嵐',
  'sim/lj-qingyuan-m1': '海長風',
});

// ── 2) 原著法寶、仙器、奇物與丹藥（皆含真實屬性、效果標籤與掉落/獎勵來源）──
function mkItem(id, name, type, opts = {}) {
  return {
    id, zone: id.split('/')[0], kind: 'item', name, type,
    unit: opts.unit || '件', weight: opts.weight ?? 2, value: opts.value ?? 20000,
    ids: [...new Set([name, id.split('/')[1], ...(opts.aliases || [])])],
    desc: opts.desc || name,
    ...(opts.req ? { req: opts.req } : {}),
    ...(opts.weapon ? { weapon: opts.weapon } : {}),
    ...(opts.armor ? { armor: opts.armor } : {}),
    ...(opts.pill ? { pill: opts.pill } : {}),
    ...(opts.fabao ? { fabao: opts.fabao } : {}),
    ...(opts.mods ? { mods: opts.mods } : {}),
    ...(opts.flags ? { flags: opts.flags } : {}),
    ...(opts.effect ? { effect: opts.effect } : {}),
    ...(opts.temperValue ? { temperValue: opts.temperValue } : {}),
    ...(opts.temperTier !== undefined ? { temperTier: opts.temperTier } : {}),
    ...(opts.tier ? { tier: opts.tier } : {}),
    ...(opts.quality ? { quality: opts.quality } : {}),
  };
}

export const V138_CANON_ITEMS = Object.freeze([
  // 靈界原著法寶與奇物（11 件）
  mkItem('w-lingjie-canon/xuantian-canren', '玄天殘刃', 'misc', {
    unit: '柄', value: 180000, tier: 'spirit', quality: 'rare', flags: ['quest'],
    aliases: ['殘刃', '玄天殘劍'],
    desc: '玄天斬靈劍的前置殘刃，於廣寒界玄天果樹林取得；至苦靈島斬靈劍崖可重鑄為完整《玄天斬靈劍》。',
  }),
  mkItem('w-lingjie-canon/xuantian-zhanling-jian', '玄天斬靈劍', 'weapon', {
    unit: '柄', value: 980000, tier: 'spirit', quality: 'legend', req: { realm: 7 },
    weapon: { skill: 'sword', damage: 290 }, mods: { dmgPct: 22, shieldBreak: 0.35 },
    fabao: { key: 'xuantian-zhanling-jian', power: 2.35, cd: 3, desc: '混沌萬靈榜第三玄天之寶：破盾高傷、無視護罩 35%。' },
    aliases: ['斬靈劍', '玄天劍'],
    desc: '混沌萬靈榜第三玄天之寶，劍鋒蘊含法則斬靈之力，實戰破盾高傷 +22% 並穿透護體靈罩。',
  }),
  mkItem('w-lingjie-canon/shanhe-zhu', '通天靈寶・山河珠', 'armor', {
    unit: '顆', value: 620000, tier: 'spirit', quality: 'legend', req: { realm: 6 },
    armor: { slot: 'accessory', ac: 130 }, mods: { ward: 18, dmgPct: 12 },
    fabao: { key: 'shanhe-zhu', power: 1.9, cd: 4, desc: '通天靈寶：展開山河虛影鎮壓群敵並提供高額護體減傷。' },
    aliases: ['山河珠', '通天山河珠'],
    desc: '蘊藏山川地脈重壓的通天靈寶，佩於飾品槽大幅增強護甲並具備群體鎮壓護主威能。',
  }),
  mkItem('w-lingjie-canon/qianlan-ding', '乾藍鼎', 'armor', {
    unit: '尊', value: 580000, tier: 'spirit', quality: 'legend', req: { realm: 6 },
    armor: { slot: 'accessory', ac: 110 }, mods: { dmgPct: 15, iceDmgPct: 25 },
    fabao: { key: 'qianlan-ding', power: 1.85, cd: 4, desc: '煉丹與寒焰增幅法寶：寒系法傷 +25%。' },
    aliases: ['乾藍古鼎'],
    desc: '曾溫養乾藍冰焰的古鼎重寶，實戰中寒冰系法術與法寶威能額外 +25%。',
  }),
  mkItem('w-lingjie-canon/guanghan-ling', '廣寒令', 'misc', {
    unit: '枚', value: 150000, tier: 'spirit', quality: 'rare',
    aliases: ['廣寒界令牌'],
    desc: '開啟廣寒界秘境與仙界靈藥園的古令牌，持有後可觸發【廣寒界奪令線】。',
  }),
  mkItem('w-lingjie-canon/minghe-shenru', '冥河神乳', 'pill', {
    unit: '瓶', value: 420000, tier: 'spirit', quality: 'legend',
    pill: { effect: 'realm', amount: 25 },
    aliases: ['神乳', '冥河乳'],
    desc: '冥河深潭凝結之天地靈乳，服用後可大幅推進破境進度並提升法力底蘊。',
  }),
  mkItem('w-lingjie-canon/tiange-fu', '天戈符', 'armor', {
    unit: '張', value: 360000, tier: 'spirit', quality: 'rare', req: { realm: 6 },
    armor: { slot: 'accessory', ac: 95 }, mods: { ward: 16, dmgPct: 10 },
    aliases: ['合體天戈符'],
    desc: '合體期保命仙符，化出巨戈金芒抵禦致命一擊並反震敵手。',
  }),
  mkItem('w-lingjie-canon/bixie-shenleizhu', '辟邪神雷竹', 'misc', {
    unit: '截', value: 260000, tier: 'spirit', quality: 'rare',
    temperValue: 26, temperTier: 4,
    aliases: ['神雷竹', '金雷竹'],
    desc: '本命青竹蜂雲劍進階至寶素材，亦具辟邪破魔靈性。',
  }),
  mkItem('w-lingjie-canon/wuse-kongque-yu', '五色孔雀羽', 'armor', {
    unit: '根', value: 310000, tier: 'spirit', quality: 'rare', req: { realm: 5 },
    armor: { slot: 'accessory', ac: 82 }, mods: { dmgPct: 10, ward: 8 },
    aliases: ['孔雀羽'],
    desc: '五光聖族真血蘊養之羽，刷落五行法術並增強護身靈光。',
  }),
  mkItem('w-lingjie-canon/jingzhe-shierbian-scroll', '驚蟄十二變秘卷', 'misc', {
    unit: '卷', value: 480000, tier: 'spirit', quality: 'legend',
    aliases: ['驚蟄秘卷', '十二變全本'],
    desc: '真靈化形全本秘卷，研讀後可增強靈界真靈血脈與體修化形底蘊。',
  }),
  mkItem('w-lingjie-canon/jiugong-tiangan-tu', '九宮天乾陣圖', 'armor', {
    unit: '卷', value: 390000, tier: 'spirit', quality: 'rare', req: { realm: 6 },
    armor: { slot: 'accessory', ac: 108 }, mods: { ward: 14, ac: 25 },
    aliases: ['天乾陣圖'],
    desc: '進階防禦陣寶，展開九宮乾天屏障吸收法寶餘波。',
  }),

  // 仙界原著法寶、仙丹與神物（18 件）
  mkItem('w-xianjie-gear/zhangtian-ping-full', '掌天瓶（仙界完整態）', 'armor', {
    unit: '只', value: 2600000, tier: 'immortal', quality: 'legend', req: { realm: 9 },
    armor: { slot: 'accessory', ac: 260 }, mods: { dmgPct: 24, ward: 25, hp: 5000 },
    fabao: { key: 'zhangtian-ping-full', power: 2.8, cd: 3, desc: '仙界至尊掌天瓶：凝時間綠液並全傷害 +24%。' },
    aliases: ['仙界掌天瓶', '完整掌天瓶'],
    desc: '吸收瓶靈記憶後覺醒的仙界完整態掌天瓶，時間法則之主器，全面強化修煉與攻防。',
  }),
  mkItem('w-xianjie-gear/zhenyan-baolun', '真言寶輪', 'weapon', {
    unit: '面', value: 1850000, tier: 'immortal', quality: 'legend', req: { realm: 10 },
    weapon: { skill: 'spells', damage: 520 }, mods: { dmgPct: 20, timeSlow: 1 },
    fabao: { key: 'zhenyan-baolun', power: 2.5, cd: 3, desc: '時間法則主寶：施放時延緩敵方出手 1 回合。' },
    aliases: ['真言輪'],
    desc: '真言門鎮門時間主寶，催動時光陰倒轉並遲滯敵手出手。',
  }),
  mkItem('w-xianjie-gear/zhongshui-zhenlun', '重水真輪', 'weapon', {
    unit: '面', value: 1380000, tier: 'immortal', quality: 'legend', req: { realm: 9 },
    weapon: { skill: 'spells', damage: 440 }, mods: { dmgPct: 16, waterDmgPct: 20 },
    aliases: ['重水輪', '黑海重水輪'],
    desc: '融合《黑海重水經》玄冰重水、元合五極山與三十六柄青竹蜂雲劍祭煉而成之仙品法寶，凝重水真輪壓塌護罩，水系法傷 +20%。',
  }),
  mkItem('w-xianjie-gear/suiyue-shendeng', '歲月神燈', 'armor', {
    unit: '盞', value: 1920000, tier: 'immortal', quality: 'legend', req: { realm: 10 },
    armor: { slot: 'accessory', ac: 220 }, mods: { timeSlow: 1, ward: 20, dmgPct: 18 },
    fabao: { key: 'suiyue-shendeng', power: 2.4, cd: 4, desc: '冥寒／太歲核心仙器：燃歲月火炎延緩敵方行動回合。' },
    aliases: ['歲月燈'],
    desc: '冥寒與太歲仙府兩次現世的核心時間仙器，實戰觸發延緩敵回合與高額護盾減傷。',
  }),
  mkItem('w-xianjie-gear/dongyi-shenmu', '東乙神木', 'misc', {
    unit: '截', value: 880000, tier: 'immortal', quality: 'legend',
    temperValue: 35, temperTier: 5,
    aliases: ['神木'],
    desc: '真言門五經至寶之一，木行時間法則聖物，可推進【靈寰青狐與藍顏真言線】。',
  }),
  mkItem('w-xianjie-gear/huanchen-sha', '幻辰沙', 'misc', {
    unit: '捧', value: 920000, tier: 'immortal', quality: 'legend',
    temperValue: 35, temperTier: 5,
    aliases: ['幻辰金沙'],
    desc: '真言門五經至寶之一，土金時間法則結晶，亦為煉製時間仙器的關鍵素材。',
  }),
  mkItem('w-xianjie-gear/xuantian-hulu', '玄天葫蘆', 'weapon', {
    unit: '枚', value: 2150000, tier: 'immortal', quality: 'legend', req: { realm: 11 },
    weapon: { skill: 'spells', damage: 560 }, mods: { dmgPct: 24, shieldBreak: 0.25 },
    fabao: { key: 'xuantian-hulu', power: 2.6, cd: 4, desc: '九元觀鎮觀仙器：吞納敵方法力並造成穿透法傷。' },
    aliases: ['九元葫蘆'],
    desc: '九元觀鎮觀玄天仙器，蘊含吞天靈罡，實戰穿透 25% 護罩。',
  }),
  mkItem('w-xianjie-gear/liudao-lunhui-pan', '六道輪迴盤', 'armor', {
    unit: '面', value: 2400000, tier: 'immortal', quality: 'legend', req: { realm: 11 },
    armor: { slot: 'accessory', ac: 250 }, mods: { ward: 26, hp: 6000, dmgPct: 18 },
    fabao: { key: 'liudao-lunhui-pan', power: 2.7, cd: 4, desc: '輪迴殿至尊法寶：六道輪轉護主並反彈 15% 傷害。' },
    aliases: ['輪迴盤'],
    desc: '輪迴殿鎮殿至尊仙器，佩於飾品位大幅提升氣血上限與防禦。',
  }),
  mkItem('w-xianjie-gear/hundun-wanling-bang', '混沌萬靈榜', 'armor', {
    unit: '卷', value: 2250000, tier: 'immortal', quality: 'legend', req: { realm: 11 },
    armor: { slot: 'accessory', ac: 230 }, mods: { dmgPct: 22, ward: 20 },
    aliases: ['萬靈榜'],
    desc: '記載諸天玄天之寶的古老榜單，持之法寶與武器傷害 +22%。',
  }),
  mkItem('w-xianjie-gear/jinque-yushu-xian', '金闕玉書（仙界篇）', 'misc', {
    unit: '頁', value: 980000, tier: 'immortal', quality: 'legend',
    aliases: ['仙界金闕玉書'],
    desc: '記載無上道祖秘傳功法之仙界金頁，蘊含大道感悟。',
  }),
  mkItem('w-xianjie-gear/shijian-jingsi', '時間晶絲', 'misc', {
    unit: '縷', value: 650000, tier: 'immortal', quality: 'rare',
    temperValue: 32, temperTier: 5,
    aliases: ['晶絲'],
    desc: '太歲仙府凝聚的時間法則晶絲，可用於高階淬體與仙器祭煉。',
  }),
  mkItem('w-xianjie-gear/pojie-zhu', '破界珠', 'armor', {
    unit: '顆', value: 780000, tier: 'immortal', quality: 'rare', req: { realm: 9 },
    armor: { slot: 'accessory', ac: 155 }, mods: { shieldBreak: 0.2, dmgPct: 12 },
    aliases: ['破空珠'],
    desc: '可強行洞穿空間禁制的奇珠，攻擊附加 20% 破盾穿透。',
  }),
  mkItem('w-xianjie-gear/miexian-zhu', '滅仙珠', 'weapon', {
    unit: '顆', value: 1150000, tier: 'immortal', quality: 'legend', req: { realm: 10 },
    weapon: { skill: 'spells', damage: 460 }, mods: { dmgPct: 20 },
    aliases: ['雷珠', '滅仙雷珠'],
    desc: '蘊含毀滅仙雷的一次性強攻法器原型，化作可重複祭煉之雷系重寶。',
  }),
  mkItem('w-xianjie-gear/shashuai-dan', '煞衰丹', 'pill', {
    unit: '粒', value: 520000, tier: 'immortal', quality: 'rare',
    pill: { effect: 'realm', amount: 22 },
    aliases: ['渡劫煞衰丹'],
    desc: '抵禦五衰天劫與煞氣侵蝕的高階仙丹，服用推進仙境修為 22%。',
  }),
  mkItem('w-xianjie-gear/taiyi-dan', '太乙丹', 'pill', {
    unit: '粒', value: 680000, tier: 'immortal', quality: 'legend',
    pill: { effect: 'realm', amount: 28 },
    aliases: ['太乙玉仙丹'],
    desc: '金仙衝擊太乙玉仙之關鍵仙丹，服用推進仙境修為 28%。',
  }),
  mkItem('w-xianjie-gear/dawuxing-huanshi-yujian', '大五行幻世訣玉簡', 'misc', {
    unit: '枚', value: 1450000, tier: 'immortal', quality: 'legend',
    aliases: ['大五行玉簡', '幻世訣玉簡'],
    desc: '集齊五部時間真經所化的終極玉簡，記載大羅時間法則《大五行幻世訣》。',
  }),
  mkItem('w-xianjie-gear/linghuang-shengjia', '靈皇聖甲', 'armor', {
    unit: '件', value: 1580000, tier: 'immortal', quality: 'legend', req: { realm: 10 },
    armor: { slot: 'body', ac: 295 }, mods: { ward: 22, hp: 4500 },
    aliases: ['聖甲'],
    desc: '靈皇遺留之護體聖甲，硬抗大羅與道祖級法寶轟擊。',
  }),
  mkItem('w-xianjie-gear/mozu-xuefan', '魔祖血幡', 'weapon', {
    unit: '面', value: 1620000, tier: 'immortal', quality: 'legend', req: { realm: 10 },
    weapon: { skill: 'blade', damage: 490 }, mods: { dmgPct: 22, lifeSteal: 0.08 },
    aliases: ['血幡'],
    desc: '魔域秘庫鎮庫魔幡，揮動間捲起漫天血煞吞噬生機（吸血 +8%）。',
  }),
]);

// ── 3) NPC 輔助建構（零空殼：必配 desc/asks/attackMsgs/abilities/同階 drops）──
function mkGearDrops(plane, level, extra = []) {
  const out = [...extra.map((d) => ({ ...d }))];
  const realmIdx = realmIndexOfLevel(level);
  if (plane === 'renjie') {
    const t = level <= 19 ? null : level < 230 ? 'rj-t1' : level < 459 ? 'rj-t2' : level < 666 ? 'rj-t3' : level < 987 ? 'rj-t4' : 'rj-t5';
    if (!t) {
      out.push({ item: 'w-mortal-gear/mortal-t0-sword', chance: 0.55 }, { item: 'w-mortal-gear/mortal-t0-body', chance: 0.5 });
    } else {
      out.push({ item: `renjie/sj-${t}-sword`, chance: 0.65 }, { item: `renjie/sj-${t}-body`, chance: 0.55 });
    }
  } else if (plane === 'lingjie') {
    const b = realmIdx <= 1 ? 'lianqi' : realmIdx <= 2 ? 'lianqi_zhuji' : realmIdx === 3 ? 'jiedan' : realmIdx === 4 ? 'yuanying' : realmIdx === 5 ? 'huashen' : realmIdx === 6 ? 'lianxu' : realmIdx === 7 ? 'heti' : 'daxing';
    out.push({ item: `w-lingjie-gear/lj-gear-${b}-sword`, chance: 0.7 }, { item: `w-lingjie-gear/lj-gear-${b}-robe`, chance: 0.6 });
  } else {
    const x = level < 2500 ? 'x1' : level < 3000 ? 'x2' : level < 3500 ? 'x3' : level < 4000 ? 'x4' : 'x5';
    out.push({ item: `xian/sj-${x}-sword`, chance: 0.75 }, { item: `xian/sj-${x}-body`, chance: 0.65 });
  }
  return out;
}

// room tuple: [zoneId, localId, name, anchorLocal, dir, flags[], desc, npcs[]]
// npc tuple: [key, name, level, gender, title, flags[], skillHint, desc, asks{}, extraDrops[]]

export const V138_RENJIE_ROOMS = Object.freeze([
  // 鏡州 +2 (29→31)
  ['w-renjie-jingzhou', 'shenshou-herb-deep', '神手谷靈草園深處', 'shenshou-garden', 'west', ['outdoor', 'herbs'],
    '藥園最深處靈霧繚繞，荒草叢中隱約可見一隻溫潤古樸的神秘小瓶虛影，正是掌天瓶初凝綠液的機緣地。',
    [['shenshou-herb-keeper', '神手谷採藥童', 16, 'male', '七玄門藥童', ['friendly'], 'unarmed',
      '在神手谷靈草園照料奇花異草的藥童，偶爾見過夜半發光的奇異綠瓶。',
      { 綠液: '前夜月光最盛時，園裡靈草好像莫名瘋長了一截，怪哉怪哉。', 墨大夫: '墨師父常在密室閉關，閒雜人等莫要擅闖。' }, []],
    ]],
  ['w-renjie-jingzhou', 'jiayuan-mo-pavilion', '嘉元城墨府暖閣', 'jiayuan-manor', 'east', ['safe', 'indoor'],
    '嘉元城墨府深宅暖閣，窗外海棠正盛，墨彩環、墨玉珠與墨鳳舞三姐妹曾於此共度江湖舊夢。',
    [['mo-caihuan', '墨彩環', 45, 'female', '墨府三小姐', ['friendly'], 'unarmed',
      '嘉元城墨家三小姐，溫婉通透；雖無靈根卻有凡心念力，與韓立留有一段難忘舊緣。',
      { 韓立: '韓大哥……若真有仙緣，他日自會再見。', 墨府: '姐姐與妹妹就在府裡照應生意，還請多多照顧。', 雙修: '小女子雖非修士，願以凡心念力助你調和靈元（partner dualcult 墨彩環）。' }, []],
    ]],
  // 越國 +3 (32→35)
  ['w-renjie-yueguo', 'qingxu-taiji-hall', '清虛門太極大殿', 'qingxu-gate', 'north', ['indoor'],
    '越國七派之一清虛門太極大殿，太極兩儀劍意迴盪殿樑，浮雲子坐鎮於此。', []],
  ['w-renjie-yueguo', 'yanjia-treasure-hall', '燕家堡奪寶大廳', 'yanyue-creek', 'east', ['indoor'],
    '越國燕家堡舉辦奪寶大會的大廳，血跡斑駁中仍留有鬼靈門血洗燕家與燕如嫣結緣的往事。', []],
  ['w-renjie-yueguo', 'xuese-mojiao-chamber', '血色禁地墨蛟石殿', 'xuese-core', 'south', ['boss-room', 'indoor'],
    '血色禁地中心環形山古修石殿，寒氣逼人，二級頂階墨蛟盤踞於此守護暖陽寶玉。', []],
  // 天南 +2 (19→21)
  ['w-renjie-tiannan', 'xinruyin-array-room', '辛如音陣法內室', 'luoyun-gate', 'west', ['safe', 'indoor'],
    '滿室陣旗與古銅羅盤交錯，齊雲霄與辛如音於此傾心研究上古傳送陣修復之術。',
    [['qi-yunxiao', '齊雲霄', 195, 'male', '煉器陣法奇才', ['friendly'], 'spells',
      '散修煉器與陣法師，辛如音的摯愛伴侶；精研上古傳送陣與顛倒五行陣修復之法。',
      { 辛如音: '如音身患龍吟之體，我傾盡畢生所學也要為她求得續命之法。', 傳送陣: '若能找齊星辰砂與五行靈玉，我便能修復這座古傳送陣。' }, []],
    ]],
  ['w-renjie-tiannan', 'tiannan-auction-vault', '天南拍賣密閣', 'luoyun-main-hall', 'east', ['indoor', 'shop'],
    '天南九國盟暗設的拍賣密閣，偶爾流出《大庚劍陣》殘圖與金雷竹的消息。', []],
  // 內星海 +2 (20→22)
  ['w-renjie-neixinghai', 'tianxing-yuanci-altar', '天星聖山元磁秘壇', 'tianxing-hall', 'north', ['indoor'],
    '天星聖山之巔隱秘的元磁陣壇，凌嘯風與溫青雙聖曾於此參悟《元磁神光》。', []],
  ['w-renjie-neixinghai', 'xiaohuan-old-cave', '小寰島韓立舊洞府', 'tianxing-city-gate', 'east', ['safe', 'indoor'],
    '亂星海小寰島隱蔽山腹內的古洞府，石室留有煉製青竹蜂雲劍與孵育噬金蟲的靈陣痕跡。', []],
  // 外星海 +3 (19→22)
  ['w-renjie-waixinghai', 'xutian-illusion-realm', '虛天殿極妙幻境', 'xutian-entrance', 'east', ['outdoor'],
    '虛天殿必經的極妙幻境，迷霧幻象層疊，考驗修士道心與神識破妄能力。', []],
  ['w-renjie-waixinghai', 'xutian-icefire-bridge', '虛天殿冰火玄橋', 'xutian-illusion-realm', 'east', ['outdoor'],
    '連接內外殿的冰火玄橋，左側極寒冰煞、右側赤炎熔流，步步驚心。', []],
  ['w-renjie-waixinghai', 'xutian-ding-platform', '虛天內殿虛天鼎台', 'xutian-inner-hall', 'north', ['boss-room', 'indoor'],
    '虛天殿最深處祭台，鐵鏈深鎖寶光沖天；正道盟主萬天明、蠻鬍子與極陰祖師曾於此血戰奪鼎。',
    [['wan-tianming', '萬天明', 620, 'male', '亂星海正道盟主', ['boss'], 'spells',
      '亂星海逆星盟對頭、正道盟主，城府極深，為奪虛天鼎親率正道高手闖入內殿。',
      { 虛天鼎: '虛天鼎乃亂星海至寶，有能者居之！', 乾藍冰焰: '那團奇火威力駭人，非大機緣者難收。' },
      []],
    ]],
  // 墜魔谷 +2 (14→16)
  ['w-renjie-zhuimo', 'zhuimo-lingzhu-cavern', '墜魔谷靈燭果秘窟', 'zhuimo-lingzhu-tree', 'west', ['indoor'],
    '古樹地根裂隙延伸出的幽暗秘窟，空間裂縫間滲出精純古魔之氣。', []],
  ['w-renjie-zhuimo', 'zhuimo-inner-seal-altar', '墜魔谷內谷鎮魔壇', 'zhuimo-valley-gate', 'north', ['boss-room', 'outdoor'],
    '墜魔谷最危險的內谷核心，古老石壇鎮壓雙首古魔，亦是銀月覺醒前塵記憶的關鍵地。', []],
  // 大晉 +2 (28→30)
  ['w-renjie-dajin', 'tianlan-inner-court', '大晉天瀾聖殿內庭', 'dajin-capital', 'west', ['indoor'],
    '大晉與突兀草原暗通的聖殿內庭，祭壇浮現天瀾聖獸分魂虛影。',
    [['tianlan-beast-soul', '天瀾聖獸分魂', 880, 'male', '突兀鎮族聖獸分魂', ['boss'], 'spells',
      '突兀族奉祀之天瀾聖獸分魂，威壓浩蕩、通曉上古傳承秘法。',
      { 林銀屏: '聖女血脈純正，未來必扛起突兀重任。' }, []],
    ]],
  ['w-renjie-dajin', 'dachan-temple-pagoda', '大晉大禪寺佛塔', 'dajin-zhenguo-tower', 'north', ['safe', 'indoor', 'temper'],
    '大晉佛門古剎大禪寺舍利佛塔，梵唱悠揚，為《明王訣》煉體護道的絕佳聖地。',
    [['dachan-old-monk', '大禪寺枯瘦老僧', 820, 'male', '大禪寺護法高僧', ['friendly'], 'unarmed',
      '枯坐佛塔百餘載的苦行高僧，深諳佛門《明王訣》金剛煉體之道。',
      { 明王訣: '明王不動，心魔自潰。若要修煉體術，此塔最宜淬骨凝神。' }, []],
    ]],
  // 極北 +2 (17→19)
  ['w-renjie-beiji', 'xiaoji-hanli-ice-cave', '小極宮寒驪玄冰窟', 'xiaoji-ice-pavilion', 'north', ['indoor'],
    '小極宮極北地底萬年玄冰洞窟，冰魄精純，最宜以虛天鼎溫養乾藍冰焰。', []],
  ['w-renjie-beiji', 'beiji-ice-phoenix-nest', '極北冰鳳巢穴', 'xiaoji-palace-gate', 'east', ['outdoor'],
    '冰峰絕壁上的冰鳳古巢，散發純淨空間波動，隱隱連結飛昇靈界之節點。', []],
  // 昆吾山 +2 (17→19)
  ['w-renjie-kunwu', 'kunwu-forge-inner', '昆吾鑄靈堂內爐', 'kunwu-entrance', 'east', ['indoor'],
    '昆吾山古修煉製八靈尺與通天靈寶的秘爐內室，殘存地火依然熾烈。', []],
  ['w-renjie-kunwu', 'kunwu-zhenmo-floor9', '昆吾鎮魔塔九層', 'kunwu-zhenmo-altar', 'up', ['boss-room', 'indoor'],
    '鎮魔塔最頂九層封印核心，古魔氣息滔天，元剎聖祖分魂曾於此展開人界終戰。', []],
]);

export const V138_LINGJIE_ROOMS = Object.freeze([
  // w-lingjie-tianyuan +6 (28→34)
  ['w-lingjie-tianyuan', 'tianyuan-disciples-court', '天淵韓氏門徒別院', 'tianyuan-outer-market', 'east', ['safe', 'indoor'],
    '天淵城內青瓦幽靜的別院，海大少、石昆、柳水兒、白果兒、朱果兒常聚於此論道煉器。',
    [
      ['haidashao', '海大少', 980, 'male', '韓立靈界大弟子', ['friendly'], 'sword',
        '韓立靈界所收大弟子，煉器天賦絕佳、豪爽重情。',
        { 韓立: '師尊神通蓋世，我輩弟子只盼早日追上他老人家萬分之一！', 煉器: '若得辟邪神雷竹與高階靈材，便能祭煉重寶。' }, []],
      ['shikun', '石昆', 1020, 'male', '天淵好友・廣寒引路', ['friendly'], 'spells',
        '韓立在天淵城的至交好友，深諳廣寒令與上古空間秘境情報。',
        { 廣寒令: '廣寒界百年一開，持廣寒令闖藥園可得仙界靈草與玄天殘刃！', 任務: '去廣寒界奪令線（lingjie story）看看，我已備好線索。' },
        [{ item: 'w-lingjie-canon/guanghan-ling', chance: 0.35 }]],
      ['liushuier', '柳水兒', 1060, 'female', '冰海仙子・韓立女弟子', ['friendly'], 'spells',
        '天賦異稟的冰系女修，曾於冰海絕境得韓立相救並收入門下，可雙修結緣。',
        { 雙修: '若道友誠心相邀，水兒願同行歷練（partner dualcult 柳水兒）。' }, []],
      ['baiguoer', '白果兒', 880, 'female', '靈界女弟子', ['friendly'], 'spells',
        '天淵城外門成長起來的靈界女弟子，心性純善、勤修不輟。', { 師尊: '師尊常叮囑根基穩固最要緊。' }, []],
      ['zhuguoer', '朱果兒', 860, 'female', '小靈天女修', ['friendly'], 'spells',
        '出身小靈天、曾受南宮婉指點《素女輪迴功》的火木靈修，獲救後隨天淵別院眾人論道，可納入靈界雙修名冊。', { 雙修: '火木相濟，願隨道友共參大道（partner dualcult 朱果兒）。' }, []],
    ]],
  ['w-lingjie-tianyuan', 'tianyuan-yeying-garden', '天淵葉家飛昇別苑', 'tianyuan-disciples-court', 'north', ['safe', 'indoor'],
    '大晉葉家飛昇後人葉穎落腳的別苑，庭中植有數株千年靈蘭。',
    [['yeying', '葉穎', 940, 'female', '大晉葉家飛昇後人', ['friendly'], 'spells',
      '自人界大晉葉家一路苦修飛昇靈界的奇女子，可納入靈界雙修名冊。', { 雙修: '大晉一別已數百年，能重逢道友實乃幸事（partner dualcult 葉穎）。' }, []]]],
  ['w-lingjie-tianyuan', 'guanghan-dark-market', '天淵廣寒令暗市', 'tianyuan-auction-branch', 'west', ['indoor', 'shop'],
    '天淵城暗中交易廣寒令、空間碎片與古修殘圖的秘密坊市。', []],
  ['w-lingjie-tianyuan', 'jinqing-law-courtyard', '金青執法別院', 'tianyuan-qingming-guard', 'east', ['indoor'],
    '青冥衛金青大長老處理外域魔修滋擾與執法審訊的別院。', []],
  ['w-lingjie-tianyuan', 'tianyuan-outer-demon-post', '天淵外域魔哨', 'tianyuan-star-terrace', 'north', ['outdoor'],
    '天淵城外百里哨所，血燃老祖常率魔修於此伺機窺伺。',
    [['xueran-laozu', '血燃老祖', 1180, 'male', '天淵外域魔敵', ['boss'], 'spells',
      '盤踞天淵外域的合體魔修，修血燃魔功，手段陰狠。', { 天淵: '待本祖踏平此哨，天淵城必將血流成河！' },
      [{ item: 'w-lingjie-canon/tiange-fu', chance: 0.35 }]]]],
  ['w-lingjie-tianyuan', 'tianyuan-disciple-forge', '天淵弟子煉器坊', 'baizao-outer-yard', 'east', ['indoor'],
    '海大少等人協助煉製靈器與研究辟邪神雷竹的工坊。', []],

  // w-lingjie-feiling +5 (24→29)
  ['w-lingjie-feiling', 'tianpeng-saintess-hall', '天鵬聖女殿', 'tianpeng-hall', 'east', ['indoor'],
    '天鵬聖族千秋聖女清修之殿，殿內雷光羽紋隱現，莊嚴清絕。',
    [['qianqiu-saintess', '千秋聖女', 1320, 'female', '天鵬聖族聖女', ['friendly'], 'spells',
      '天鵬聖族當代聖女，雷靈與風靈氣息精純，可於試煉後雙修結緣。',
      { 試煉: '千秋試煉台凶險異常，還請道友護法一程！', 雙修: '若能破角蚩陰謀，千秋願與道友結下道侶之盟（partner dualcult 雷蘭）。' },
      [{ item: 'w-lingjie-canon/wuse-kongque-yu', chance: 0.3 }]]]],
  ['w-lingjie-feiling', 'qianqiu-trial-stage', '千秋試煉台', 'tianpeng-trial-ground', 'north', ['outdoor'],
    '飛靈聖城天鵬聖女晉階必闖的試煉台，風雷交織、萬族觀戰。', []],
  ['w-lingjie-feiling', 'tianpeng-crypt-corridor', '天鵬地宮秘廊', 'tianpeng-secret-hall', 'down', ['indoor'],
    '深藏於天鵬聖山腹地的古老秘廊，壁上刻有真靈鯤鵬身法殘影。', []],
  ['w-lingjie-feiling', 'feiling-yaowang-pavilion', '飛靈妖王閣', 'feiling-sacred-palace', 'north', ['indoor'],
    '飛靈族七十二支高階妖修議事之閣。', []],
  ['w-lingjie-feiling', 'baiyaoyi-ice-pavilion', '白瑤怡冰軒', 'jinyue-garden', 'west', ['safe', 'indoor'],
    '由寒玉築成的清幽冰軒，飛昇至靈界的白瑤怡於此靜修冰系大道。',
    [['baiyaoyi-lingjie', '白瑤怡（靈界飛昇態）', 1120, 'female', '小極宮飛昇冰修', ['friendly'], 'spells',
      '自人界極北小極宮飛昇靈界的白瑤怡，玄冰修為大成。', { 小極宮: '故土寒雪雖遠，冰心卻未曾忘。' }, []]]],

  // w-lingjie-fengyuan-clans +5 (23→28)
  ['w-lingjie-fengyuan-clans', 'jiaochi-deep-palace', '角蚩深海魔宮', 'jiaochi-coral-hall', 'north', ['boss-room', 'indoor'],
    '角蚩族深海統帥行宮，壓迫感驚人，角蚩族主親自坐鎮於此。',
    [['jiaochi-lord', '角蚩族主', 1620, 'male', '角蚩大乘統帥', ['boss'], 'spells',
      '角蚩族大乘期統帥，深海魔功威震風元西境。', { 天鵬: '飛靈族區區聖女，豈敢與我角蚩爭鋒！' },
      [{ item: 'w-lingjie-canon/shanhe-zhu', chance: 0.4 }]]]],
  ['w-lingjie-fengyuan-clans', 'yingzu-lightless-valley', '影族無光幽谷', 'yingzu-dark-valley', 'west', ['outdoor'],
    '終年無光的影族禁谷，影族聖主潛修暗影法則之地。',
    [['yingzu-lord', '影族聖主', 1580, 'male', '影族大乘聖主', ['boss'], 'spells',
      '隱遁無光幽谷的影族大乘強者，身法與暗影神通冠絕諸族。', { 萬族: '暗中執棋者，方為最後贏家。' },
      [{ item: 'w-lingjie-canon/jiugong-tiangan-tu', chance: 0.35 }]]]],
  ['w-lingjie-fengyuan-clans', 'wan-zu-stele-plaza', '萬族盟約古碑', 'ten-thousand-council', 'north', ['outdoor'],
    '鐫刻風元諸族古盟約的巨碑廣場，見證無數族群興衰。', []],
  ['w-lingjie-fengyuan-clans', 'yecha-bone-inner', '夜叉骨淵內殿', 'yecha-ghost-palace', 'down', ['indoor'],
    '夜叉鬼淵最底內殿，白骨如林，怨氣衝天。', []],
  ['w-lingjie-fengyuan-clans', 'luyuan-hidden-cave', '陸原暗樁窟', 'yuncheng-market', 'east', ['safe', 'indoor'],
    '飛昇修士陸原隱藏於雲城外圍的秘密聯絡洞窟，蒐集諸族情報。',
    [['luyuan', '陸原', 1050, 'male', '飛昇暗線修士', ['friendly'], 'sword',
      '機敏沈穩的人族飛昇修士，長期潛伏雲城打探角蚩與影族動向。', { 暗線: '角蚩族主正在謀劃偷襲天鵬試煉台，切莫大意。' }, []]]],

  // w-lingjie-diyuan +5 (23→28)
  ['w-lingjie-diyuan', 'diyuan-ghost-market', '地淵陰冥鬼市', 'diyuan-gate', 'east', ['safe', 'indoor'],
    '地淵入口夾縫間由妖修與鬼修自發形成的陰冥鬼市，暗藏罕見陰煞奇物。', []],
  ['w-lingjie-diyuan', 'diyuan-canjian-mound', '玄天殘劍塚', 'diyuan-demon-stone-forest', 'west', ['outdoor'],
    '地淵深處插滿斷兵殘劍的古塚，隱隱與玄天斬靈劍氣機共鳴。', []],
  ['w-lingjie-diyuan', 'diyuan-poison-marsh', '地淵三層毒沼', 'diyuan-qingmu-hall', 'east', ['outdoor'],
    '地淵三層毒瘴翻湧的腐沼，尋常合體修士亦不敢輕涉。', []],
  ['w-lingjie-diyuan', 'diyuan-yaowang-altar', '地淵五層妖王壇', 'diyuan-zixue-cavern', 'east', ['indoor'],
    '地淵五層妖王血祭與煉傀壇台。', []],
  ['w-lingjie-diyuan', 'diyuan-yinsha-lair', '陰煞獸王窟', 'diyuan-yinjia-pool', 'west', ['boss-room', 'indoor'],
    '地淵深處陰煞凝結成海的獸王巢窟，地淵陰煞獸王盤踞其中。',
    [['diyuan-yinsha-king', '地淵陰煞獸王', 1360, 'male', '地淵妖王', ['boss'], 'unarmed',
      '吞噬地淵萬年陰煞進化的恐怖獸王，防禦極厚。', { 玄天: '想取殘刃，先問過本王的爪牙！' },
      [{ item: 'w-lingjie-canon/xuantian-canren', chance: 0.5 }]]]],

  // w-lingjie-guanghan +5 (18→23)
  ['w-lingjie-guanghan', 'guanghan-immortal-garden', '廣寒仙界藥園', 'guanghan-ruin', 'north', ['outdoor', 'herbs'],
    '廣寒界遺存的上古仙界靈藥園，仙芝遍地，唯有持廣寒令者可安然採擷。', []],
  ['w-lingjie-guanghan', 'guanghan-xuantian-grove', '玄天果樹林', 'guanghan-immortal-garden', 'east', ['outdoor'],
    '靈霧封鎖的玄天果樹林，玄天靈果與玄天殘刃氣息交織。', []],
  ['w-lingjie-guanghan', 'guanghan-star-terrace', '廣寒儀星台', 'guanghan-core-palace', 'north', ['outdoor'],
    '廣寒界觀測仙界星軌的古老石台，星光垂落如瀑。', []],
  ['w-lingjie-guanghan', 'guanghan-lingwang-hall', '靈王殘影殿', 'guanghan-xuantian-grove', 'north', ['boss-room', 'indoor'],
    '供奉上古靈王遺像之殿，廣寒靈王殘影守衛著玄天殘刃與仙界藥園秘密。',
    [['guanghan-lingwang', '廣寒靈王殘影', 1520, 'male', '仙界靈王遺念', ['boss'], 'spells',
      '上古仙界下凡靈王留存於廣寒界的殘影意志，威力駭人。', { 玄天殘刃: '通過本王考驗，玄天殘刃便歸你所有！' },
      [{ item: 'w-lingjie-canon/xuantian-canren', chance: 0.85 }, { item: 'w-lingjie-canon/bixie-shenleizhu', chance: 0.4 }]]]],
  ['w-lingjie-guanghan', 'guanghan-silver-wolf-woods', '銀月狼林', 'guanghan-ice-corridor', 'west', ['outdoor'],
    '月華如霜的古狼密林，隱隱傳來天狼清嘯與銀月前塵呼喚。', []],

  // w-lingjie-minghe +4 (19→23)
  ['w-lingjie-minghe', 'minghe-shenru-abyss', '冥河神乳深潭', 'minghe-core', 'down', ['boss-room', 'indoor'],
    '冥河之地最深處的神乳靈潭，白霧如乳、靈氣濃烈至極，冥河古屍常年鎮守。',
    [['minghe-corpse', '冥河古屍', 1480, 'male', '冥河神乳守衛', ['boss'], 'unarmed',
      '浸潤冥河陰煞萬年的上古強屍，肉身金剛不壞。', { 神乳: '驚擾長眠者，死！' },
      [{ item: 'w-lingjie-canon/minghe-shenru', chance: 0.85 }]]]],
  ['w-lingjie-minghe', 'kuling-zhanling-cliff', '苦靈島斬靈劍崖', 'kuling-ancient-sword-pool', 'north', ['outdoor'],
    '苦靈島萬丈劍崖，劍意直衝雲霄，為重鑄完整《玄天斬靈劍》的唯一聖地。', []],
  ['w-lingjie-minghe', 'kuling-ruin-inner', '古修遺塚內室', 'kuling-storm-cliff', 'down', ['indoor'],
    '苦靈島古修遺塚最深石室，遺留上古陣圖與煉寶秘簡。', []],
  ['w-lingjie-minghe', 'xuantian-spirit-altar', '玄天劍靈古壇', 'kuling-zhanling-cliff', 'up', ['indoor'],
    '玄天斬靈劍靈曾在此甦醒，劍氣貫通蒼穹。', []],

  // w-lingjie-leiming +4 (24→28)
  ['w-lingjie-leiming', 'xiling-secret-cave', '洗靈池秘洞', 'wash-spirit-pool', 'west', ['indoor'],
    '洗靈池畔隱秘靈洞，可靜觀洗靈水脈凝結五行本源。', []],
  ['w-lingjie-leiming', 'tianlei-wanlei-tower', '天雷宗萬雷塔', 'tianlei-temple', 'north', ['indoor'],
    '天雷宗歷代雷修引九天紫霄雷霆淬鍊肉身的萬雷高塔。', []],
  ['w-lingjie-leiming', 'leiming-jiaochi-post', '雷鳴角蚩前哨', 'jiaochi-thunder-camp', 'east', ['outdoor'],
    '角蚩族進窺雷鳴大陸洗靈池的前沿哨營。', []],
  ['w-lingjie-leiming', 'ancient-monk-vajra-cave', '古僧金剛窟', 'thousand-thunder-forge', 'west', ['safe', 'indoor'],
    '上古佛修留存之金剛石窟，佛光隱現可鎮雷火心魔。', []],

  // w-lingjie-xuetian +3 (29→32)
  ['w-lingjie-xuetian', 'huangquan-guimu-hall', '黃泉鬼母殿', 'huangquan-earthfire', 'north', ['boss-room', 'indoor'],
    '黃泉地火深處的陰森鬼殿，血天十三族強敵黃泉鬼母坐鎮於此。',
    [['huangquan-guimu', '黃泉鬼母', 1640, 'female', '血天十三族巨擘', ['boss'], 'spells',
      '統御黃泉鬼修的恐怖存在，擅長九幽鬼火與攝魂秘術。', { 黃泉: '踏入本宮鬼殿，便化作燈下冤魂吧！' },
      [{ item: 'w-lingjie-canon/tiange-fu', chance: 0.5 }]]]],
  ['w-lingjie-xuetian', 'tianyun-crystal-throne', '天雲晶王座', 'tianyun-crystal-palace', 'north', ['boss-room', 'indoor'],
    '由萬載靈晶雕琢的王座大殿，天雲晶王俯瞰血天戰局。',
    [['tianyun-crystal-king', '天雲晶王', 1590, 'male', '天雲晶族王者', ['boss'], 'spells',
      '天雲十三族晶族王者，掌控玄晶神光陣與晶源護盾。', { 晶源: '吾族晶壁堅不可摧！' },
      [{ item: 'w-lingjie-canon/jingzhe-shierbian-scroll', chance: 0.45 }]]]],
  ['w-lingjie-xuetian', 'xuetian-ancient-trench', '血天古戰場深溝', 'xuetian-crimson-border', 'east', ['outdoor'],
    '百族大戰遺留的巨大戰壕，殘破兵刃與血煞至今未散。', []],

  // w-lingjie-lingzu +3 (24→27)
  ['w-lingjie-lingzu', 'lingzu-wuse-altar', '靈族五色祭台', 'linghuang-temple', 'north', ['outdoor'],
    '靈族溝通五行本源的五色祭台，靈光如虹。', []],
  ['w-lingjie-lingzu', 'muzu-tree-heart', '木族聖樹樹心', 'mumian-tree-core', 'up', ['indoor'],
    '木棉聖樹核心生機如海，為木族至高聖地。', []],
  ['w-lingjie-lingzu', 'kongyu-secret-pool', '空魚秘潭', 'kongyu-abyss', 'down', ['indoor'],
    '空魚族深水秘潭，水中蘊含極精純的空間靈韻。', []],

  // w-lingjie-mojie +3 (29→32)
  ['w-lingjie-mojie', 'mojie-xisha-deep-pool', '聖界洗煞深潭', 'sha-temper-pool', 'down', ['indoor'],
    '魔界洗煞池更深處的洗煞聖潭，古魔殘念波動劇烈。',
    [['yuancha-saint-remnant', '古魔元剎殘念', 1860, 'female', '聖界本源態', ['boss'], 'spells',
      '魔界聖域殘留之元剎聖祖本源神念，威能直逼真仙門檻。', { 昆吾: '下界一戰只是開始，聖界才是真正的棋局！' },
      [{ item: 'w-lingjie-canon/shanhe-zhu', chance: 0.55 }, { item: 'w-lingjie-canon/xuantian-zhanling-jian', chance: 0.25 }]]]],
  ['w-lingjie-mojie', 'mojie-ancient-portal-hall', '魔界跨界古傳送殿', 'mojie-rift-gate', 'east', ['indoor'],
    '連通靈界與魔界聖域的上古跨界傳送大殿，空間陣紋玄奧繁複。', []],
  ['w-lingjie-mojie', 'nirvana-trial-stage', '涅槃聖祖試煉台', 'nirvana-palace', 'north', ['outdoor'],
    '涅槃聖祖檢驗門人魔體與三變神通的古試煉台。', []],

  // w-lingjie-wilds +2 (29→31)
  ['w-lingjie-wilds', 'tianlang-ancestral-altar', '天狼古族祖壇', 'wilds-border', 'north', ['outdoor'],
    '天狼古族供奉上古天狼始祖的石壇，與銀月血脈息息相關。', []],
  ['w-lingjie-wilds', 'luohou-abyss-rift', '羅睺吞魔裂淵', 'bahuang-luohou-abyss', 'down', ['indoor'],
    '羅睺真靈吞噬天魔煞氣所開出的萬丈裂淵，兇險無比。', []],
]);

export const V138_XIANJIE_ROOMS = Object.freeze([
  // w-xianjie-jinyuan +7 (27→34)
  ['w-xianjie-jinyuan', 'jinyuan-bodhi-side-hall', '金源仙宮菩提偏殿', 'jinyuan-south-gate', 'east', ['safe', 'indoor'],
    '菩提宴賓客歇息的華貴偏殿，仙香嫋嫋。', []],
  ['w-xianjie-jinyuan', 'xiaojinyuan-herb-valley', '小金源仙藥深谷', 'jinyuan-bodhi-side-hall', 'north', ['outdoor', 'herbs'],
    '小金源秘境深谷，遍生數十萬年仙藥，金仙亦垂涎。', []],
  ['w-xianjie-jinyuan', 'jiuyuan-raid-gate', '九元觀突襲陣口', 'jinyuan-palace-ruins', 'east', ['outdoor'],
    '九元觀偷襲金源仙宮時撕開的空間陣口。', []],
  ['w-xianjie-jinyuan', 'chimeng-escort-tunnel', '赤夢護送密道', 'nangongwan-memory-pavilion', 'west', ['indoor'],
    '赤夢與韓立護送重要線索撤離的秘密通道。', []],
  ['w-xianjie-jinyuan', 'xuanyuanjie-sword-altar', '軒轅傑劍壇', 'palace-treasure-pavilion', 'north', ['outdoor'],
    '軒轅傑大羅劍道留痕之古壇，劍光寒冽。',
    [['xuanyuanjie', '軒轅傑', 3880, 'male', '金源大羅劍修', ['friendly'], 'sword',
      '太歲／金源線威震一方的大羅金仙戰友，劍道通玄。', { 太歲: '太歲仙府將啟，務必小心各方算計！' }, []]]],
  ['w-xianjie-jinyuan', 'jintong-reunion-cave', '金童重逢秘窟', 'chimeng-escort-tunnel', 'north', ['safe', 'indoor'],
    '金源仙域深處的靈氣秘窟，噬金蟲王化形的少女金童曾於此與韓立感應重逢。',
    [['jintong', '金童', 3600, 'female', '噬金蟲王化形', ['friendly'], 'unarmed',
      '由韓立一路培養的噬金蟲王化形少女，貪吃重情，對應靈寵進化線。',
      { 重逢: '大叔！終於找到你了，我快餓扁啦！（觸發三寵重逢線）' },
      [{ item: 'w-xianjie-gear/pojie-zhu', chance: 0.4 }]]]],
  ['w-xianjie-jinyuan', 'xiedaoren-thunder-hall', '蟹道人雷傀古殿', 'xuanyuanjie-sword-altar', 'east', ['indoor'],
    '雷雲彙聚的傀儡古殿，仙界完全體蟹道人於此重啟雷傀核心。',
    [['xiedaoren-immortal', '蟹道人（仙界雷傀）', 3720, 'male', '仙界雷傀完全體', ['friendly'], 'unarmed',
      '飛昇仙界後重塑本源的蟹道人完全體，雷霆戰傀威能足以硬撼大羅。',
      { 核心: '雷傀核心已復蘇，隨時可助道友一臂之力！' }, []]]],

  // w-xianjie-linghuan +6 (18→24)
  ['w-xianjie-linghuan', 'baizao-tiankui-cave', '百造山天傀洞', 'luopo-valley', 'west', ['indoor'],
    '靈寰界百造山遺留的古老機關傀洞，殘存破損仙傀。', []],
  ['w-xianjie-linghuan', 'luopo-stele-forest', '落魄谷石碑林', 'luopo-valley', 'north', ['outdoor'],
    '記載靈寰飛昇殘域古老事蹟的石碑林。', []],
  ['w-xianjie-linghuan', 'qinghu-moon-forest', '青狐族幻月林', 'qinghu-ancestral-hall', 'north', ['outdoor'],
    '月影斑駁的青狐族秘林，柳樂兒常於林中修習幻月身法。', []],
  ['w-xianjie-linghuan', 'liuleer-courtyard', '柳樂兒別院', 'qinghu-moon-forest', 'west', ['safe', 'indoor'],
    '清雅寧靜的小院，韓立初臨靈寰時悉心照拂的青狐族晚輩柳樂兒居於此。',
    [['liuleer', '柳樂兒', 2280, 'female', '青狐族晚輩', ['friendly'], 'spells',
      '靈寰界青狐族晚輩，聰慧純真，韓立飛昇後首位牽掛的親近之人。',
      { 韓立: '韓大哥去北寒了，樂兒一定會好好修煉等他回來！' }, []]]],
  ['w-xianjie-linghuan', 'fushan-baicao-pavilion', '浮山城百草閣', 'fushan-west-street', 'south', ['safe', 'indoor', 'shop'],
    '浮山城專售仙草與低階丹方的百草藥閣。', []],
  ['w-xianjie-linghuan', 'gaosheng-deep-cellar', '高升暗窖深室', 'fushan-inn', 'down', ['indoor'],
    '高升客棧地底更深處的暗窖，高升於此打理靈寰界散修消息網。',
    [['gaosheng', '高升', 2180, 'male', '浮山城散仙', ['friendly'], 'sword',
      '久居浮山城的圓滑散仙，熟知黑風海域與無常盟入門線索。', { 黑風: '往黑風海域走，切記小心沙通天一夥！' }, []]]],

  // w-xianjie-heifeng +6 (22→28)
  ['w-xianjie-heifeng', 'wumeng-spirit-cave', '烏蒙島仙靈脈窟', 'wumeng-isle', 'down', ['indoor'],
    '烏蒙島地底仙靈脈礦窟，靈氣精純。', []],
  ['w-xianjie-heifeng', 'heifeng-cold-pool', '黑風島寒潭秘洞', 'bingji-isle', 'west', ['indoor'],
    '黑風島極寒水潭下隱藏的古修洞府。', []],
  ['w-xianjie-heifeng', 'hongyue-ancient-ruin', '紅月島古修遺跡', 'hongyue-isle', 'north', ['outdoor'],
    '紅月籠罩的荒島古蹟，留有陣法與丹道殘卷。', []],
  ['w-xianjie-heifeng', 'shatongtian-lair', '沙通天賊巢', 'hongyue-ancient-ruin', 'east', ['boss-room', 'indoor'],
    '黑風海域臭名昭著的散修賊巢，沙通天率眾截殺過往飛舟。',
    [['shatongtian', '沙通天', 2380, 'male', '黑風海域劫修首領', ['boss'], 'blade',
      '橫行黑風海域的兇悍劫修，專劫低階飛昇修士。', { 飛舟: '交出仙元石與飛舟，饒你不死！' },
      [{ item: 'w-xianjie-gear/pojie-zhu', chance: 0.25 }]]]],
  ['w-xianjie-heifeng', 'lengyan-sea-cliff', '冷焰海崖', 'bingji-isle', 'east', ['outdoor'],
    '終年海風如刀的陡峭海崖，遠眺北寒冰原。', []],
  ['w-xianjie-heifeng', 'heifeng-dark-port', '飛舟暗港', 'heifeng-sea-market', 'south', ['safe', 'indoor'],
    '黑風暗市掩護下的私人飛舟暗港，常有走私仙舟停泊。', []],

  // w-xianjie-beihan +6 (36→42)
  ['w-xianjie-beihan', 'zhulong-stele-forest', '燭龍道真言碑林', 'zhulong-council', 'south', ['outdoor'],
    '燭龍道鐫刻時間真言的碑林，孫圖等弟子常來參悟。',
    [['suntu', '孫圖', 2460, 'male', '燭龍道執事弟子', ['friendly'], 'spells',
      '燭龍道勤勉修士，熟稔宗門真言碑林與功勳兌換。', { 燭龍: '真言化輪經最重時間悟性。' }, []]]],
  ['w-xianjie-beihan', 'cangliu-ice-sword-cave', '蒼流宮玄冰劍窟', 'cangliu-ice-spring', 'north', ['indoor'],
    '蒼流宮封存寒冰古劍之洞窟，青鋒真人鎮守於此。',
    [['qingfeng-cangliu', '青鋒真人（蒼流）', 2680, 'male', '蒼流宮長老', ['friendly'], 'sword',
      '仙界北寒蒼流宮劍修長老，精研蒼流玄冰劍意。', { 蒼流: '玄冰劍氣重在綿延不絕，忌急躁。' }, []]]],
  ['w-xianjie-beihan', 'fuling-blood-chamber', '伏凌宗血祭密室', 'fuling-gate', 'down', ['indoor'],
    '伏凌宗暗中進行血祀與掠奪靈脈的秘密石室。', []],
  ['w-xianjie-beihan', 'lanyan-quiet-room', '藍顏靜室', 'zhulong-library', 'west', ['safe', 'indoor'],
    '北寒仙域清靜幽雅的靜室，真言門相關核心女修藍顏常於此參悟古籍。',
    [['lanyan', '藍顏', 2780, 'female', '北寒天狐血脈女修', ['friendly'], 'spells',
      '身負天狐血脈、捲入北寒真言門舊事的奇女子，可納入仙界雙修名冊。',
      { 真言: '東乙神木與幻辰沙是重啟大五行幻世訣的關鍵！（partner dualcult 藍顏）' }, []]]],
  ['w-xianjie-beihan', 'yanxiaoyi-outpost', '燕小乙暗哨', 'beihan-border-post', 'east', ['outdoor'],
    '北寒散修燕小乙盤踞觀察各方勢力動向的暗哨。',
    [['yanxiaoyi', '燕小乙', 2520, 'male', '北寒機警散修', ['friendly'], 'blade',
      '消息靈通的北寒散修，對伏凌宗血祀與黑刀行動頗有了解。', { 伏凌: '伏凌宗暗藏血祭密室，千萬小心！' }, []]]],

  // w-xianjie-minghan +6 (24→30)
  ['w-xianjie-minghan', 'minghan-suiyue-hall', '冥寒歲月神燈殿', 'minghan-sword-hall', 'north', ['boss-room', 'indoor'],
    '冥寒仙府深處現世歲月神燈的核心大殿，時間法則震盪不已。', []],
  ['w-xianjie-minghan', 'minghan-ice-sword-mound', '玄冰劍塚', 'minghan-sword-hall', 'east', ['outdoor'],
    '無數寒冰殘劍插立的古劍塚。', []],
  ['w-xianjie-minghan', 'minghan-heidao-trail', '黑刀伏殺道', 'minghan-ice-sword-mound', 'north', ['outdoor'],
    '陰冷險峻的伏殺峽道，冥寒殺手黑刀潛伏於此。',
    [['heidao', '黑刀', 3180, 'male', '冥寒殺手', ['boss'], 'blade',
      '刀法詭譎冷酷的冥寒仙府殺手，出刀無聲。', { 歲月神燈: '神燈有緣者得，但先接我一刀！' },
      [{ item: 'w-xianjie-gear/suiyue-shendeng', chance: 0.35 }]]]],
  ['w-xianjie-minghan', 'minghan-taiyi-alchemy', '太乙丹房', 'minghan-suiyue-hall', 'west', ['indoor'],
    '遺存上古仙丹藥香的丹房，偶有太乙丹與煞衰丹現世。', []],
  ['w-xianjie-minghan', 'minghan-chilian-altar', '赤練魔壇', 'minghan-taiyi-alchemy', 'west', ['boss-room', 'indoor'],
    '赤練女魔修以魔氣祭煉法器的幽暗魔壇。',
    [['chilian-immortal', '赤練', 3260, 'female', '冥寒魔道女修', ['boss'], 'whip',
      '手段狠辣的仙界魔道女修，與正道素來水火不容。', { 魔壇: '想破此壇，便拿命來試！' },
      [{ item: 'w-xianjie-gear/shashuai-dan', chance: 0.5 }]]]],

  // w-xianjie-manhuang +6 (28→34)
  ['w-xianjie-manhuang', 'zhenyan-five-altar', '真言門五經合道壇', 'miluo-time-temple', 'north', ['safe', 'indoor'],
    '真言門木火土金水五經歸一的古老合道壇，大五行幻世訣即於此推演。', []],
  ['w-xianjie-manhuang', 'dongyi-wood-deep', '東乙神木林深處', 'zhenyan-five-altar', 'east', ['outdoor', 'herbs'],
    '生機盎然的古老神木林深處，蘊藏東乙神木本源。', []],
  ['w-xianjie-manhuang', 'huanchen-desert-core', '幻塵沙海核心', 'nine-tail-spring-market', 'east', ['outdoor'],
    '金色幻塵翻飛的沙漠核心，深埋幻辰沙結晶。', []],
  ['w-xianjie-manhuang', 'lanyuanzi-ruin', '藍元子遺址', 'huanchen-desert-core', 'north', ['indoor'],
    '真言／藍家大羅先祖藍元子留下的殘破洞府。',
    [['lanyuanzi', '藍元子', 3920, 'male', '大羅先祖殘念', ['friendly'], 'spells',
      '藍顏先祖藍元子留下的大羅神念，傳承時間真經線索。', { 藍顏: '照顧好後輩藍顏，此處幻辰沙與東乙神木便托付於你。' },
      [{ item: 'w-xianjie-gear/dongyi-shenmu', chance: 0.7 }, { item: 'w-xianjie-gear/huanchen-sha', chance: 0.7 }]]]],
  ['w-xianjie-manhuang', 'tianhu-ancestral-inner', '天狐祖祠內殿', 'qinghu-south-gate', 'north', ['indoor'],
    '天狐族歷代先祖牌位與魅域傳承之內殿。', []],
  ['w-xianjie-manhuang', 'bahuang-true-tomb', '八荒真靈古墓', 'dahuang-ancestral-square', 'south', ['indoor'],
    '葬有上古真靈骨骸的巨型古墓。', []],

  // w-xianjie-moyu +6 (24→30)
  ['w-xianjie-moyu', 'moyu-space-crack-altar', '魔域聖城空間裂壇', 'holy-obsidian-city', 'north', ['outdoor'],
    '連通仙界與魔域聖城的龐大空間裂壇。', []],
  ['w-xianjie-moyu', 'shijia-ancestor-hall', '石家老祖祖殿', 'shijia-ancestral-court', 'north', ['boss-room', 'indoor'],
    '魔域石家祖殿，石穿空之父石家老祖坐鎮此處。',
    [['shijia-ancestor', '石家老祖', 4160, 'male', '魔域石家至尊', ['boss'], 'blade',
      '石穿空與石空解之父，執掌魔域石家空間魔道。', { 石穿空: '吾兒重情義，但魔域強者為尊！' },
      [{ item: 'w-xianjie-gear/mozu-xuefan', chance: 0.45 }]]]],
  ['w-xianjie-moyu', 'shipokong-arena', '石破空演武場', 'shichuankong-arena', 'east', ['boss-room', 'outdoor'],
    '魔域十三皇族大羅強者石破空切磋與鎮守的演武場。',
    [['shipokong', '石破空', 4220, 'male', '魔域十三皇族大羅', ['boss'], 'unarmed',
      '石家勁敵、皇族大羅金仙，戰力霸絕魔域。', { 演武: '讓我稱稱你的斤兩！' },
      [{ item: 'w-xianjie-gear/miexian-zhu', chance: 0.4 }]]]],
  ['w-xianjie-moyu', 'xuancheng-sha-tower', '玄城萬煞煉體塔', 'xuancheng-iron-gate', 'north', ['indoor', 'temper'],
    '玄城體修淬鍊玄煞肉身的萬煞高塔。', []],
  ['w-xianjie-moyu', 'mozu-secret-vault', '魔祖秘庫', 'shijia-ancestor-hall', 'east', ['indoor'],
    '塵封無數紀元的魔祖秘庫，藏有魔祖血幡與高階仙丹。', []],

  // w-xianjie-heitu +5 (22→27)
  ['w-xianjie-heitu', 'wuchang-heitu-branch', '無常盟黑土分壇', 'ancient-portal-ruins', 'east', ['indoor'],
    '無常盟設於黑土仙域的隱秘分壇。', []],
  ['w-xianjie-heitu', 'luchuan-hermit-valley', '陸川隱居谷', 'guyun-sword-school', 'north', ['safe', 'outdoor'],
    '靈寰與黑土篇故人陸川隱居靜修的山谷。',
    [['luchuan', '陸川', 2240, 'male', '黑土隱修', ['friendly'], 'sword',
      '性情澹泊的隱修前輩，熟知古雲飛舟與黑土秘聞。', { 古雲: '古雲飛舟台尚能啟用，但須備妥仙元石。' }, []]]],
  ['w-xianjie-heitu', 'duqingyang-herb-garden', '杜青陽藥園', 'luchuan-hermit-valley', 'west', ['outdoor', 'herbs'],
    '杜青陽打理的靈藥園地。',
    [['duqingyang', '杜青陽', 2320, 'male', '古雲丹藥師', ['friendly'], 'spells',
      '精通仙草培育與低階仙丹煉製的丹師。', { 仙丹: '藥材若備齊，可為你提煉純元丹藥。' }, []]]],
  ['w-xianjie-heitu', 'guyun-airship-platform', '古雲飛舟台', 'ancient-portal-ruins', 'west', ['outdoor'],
    '停泊遠航古雲仙舟的巨大浮空石台。', []],

  // w-xianjie-heishan +5 (24→29)
  ['w-xianjie-heishan', 'jukun-auction-secret', '聚琨拍賣秘室', 'heishan-sword-pavilion', 'west', ['safe', 'indoor', 'shop'],
    '黑山仙域聚琨城暗拍重寶的隱秘包廂。', []],
  ['w-xianjie-heishan', 'shuiyan-four-seasons', '水衍宮四時長廊', 'heishan-sword-pavilion', 'east', ['indoor'],
    '光陰如水衍四時流轉的瑰麗仙廊。', []],
  ['w-xianjie-heishan', 'chenyang-courtyard', '晨陽別院', 'jukun-auction-secret', 'north', ['safe', 'indoor'],
    '黑山／太歲篇大羅金仙戰友晨陽的暫居別院。',
    [['chenyang', '晨陽', 3760, 'male', '黑山大羅金仙', ['friendly'], 'spells',
      '正氣凜然的大羅金仙，與韓立並肩探尋黑山與太歲仙府。', { 太歲: '太歲不老泉與歲月神燈皆是當世奇珍，且同行！' }, []]]],
  ['w-xianjie-heishan', 'guyun-immortal-pavilion', '古韻仙亭', 'chenyang-courtyard', 'east', ['safe', 'outdoor'],
    '仙霧縹緲的幽靜涼亭，高階女仙古韻偶於此品茗論道。',
    [['guyun-immortal', '古韻', 3480, 'female', '黑山高階女仙', ['friendly'], 'spells',
      '舉止優雅、神識過人的高階女仙，洞悉黑山各方秘聞。', { 拍賣: '聚琨拍賣秘室常有歲月晶絲與古丹流出。' }, []]]],

  // w-xianjie-taisui +5 (21→26)
  ['w-xianjie-taisui', 'taisui-suiyue-altar', '太歲歲月神燈壇', 'wankui-corridor', 'east', ['indoor'],
    '太歲仙府中再度引動歲月神燈的古祭壇。', []],
  ['w-xianjie-taisui', 'bulao-spring-cave', '不老泉密窟', 'taisui-suiyue-altar', 'north', ['indoor'],
    '湧動不老泉水的隱蔽靈窟，生機醇厚至極。', []],
  ['w-xianjie-taisui', 'temple-18-top', '十八層古廟頂殿', 'wankui-corridor', 'up', ['indoor'],
    '太歲仙府十八層古廟最頂殿堂，藏有時間晶絲。', []],
  ['w-xianjie-taisui', 'taisui-puppet-core', '太歲仙傀總樞', 'temple-18-top', 'east', ['indoor'],
    '操縱整座仙府萬傀的陣法總樞。', []],
  ['w-xianjie-taisui', 'time-crystal-vault', '時間晶絲秘庫', 'bulao-spring-cave', 'east', ['indoor'],
    '儲藏無數時間晶絲與古寶的密庫。', []],

  // w-xianjie-jilin +5 (20→25)
  ['w-xianjie-jilin', 'jilin-tiansha-stele', '積鱗天煞聖碑', 'jilin-thunder-ridge', 'north', ['outdoor'],
    '積鱗空境屹立千古的天煞巨碑。', []],
  ['w-xianjie-jilin', 'kuicheng-core-furnace', '傀城核心熔爐', 'jilin-thunder-ridge', 'east', ['indoor'],
    '重啟高階仙傀核心與雷傀軀殼的熾烈熔爐。', []],
  ['w-xianjie-jilin', 'xuancheng-sha-abyss', '玄城煞氣深淵', 'jilin-tiansha-stele', 'west', ['outdoor'],
    '煞氣如雲海翻湧的無底深淵。', []],
  ['w-xianjie-jilin', 'daxu-space-gate', '大墟空間古門', 'kuicheng-core-furnace', 'east', ['outdoor'],
    '殘破宏偉的空間古門，通往灰界與更深處的秘境。', []],
  ['w-xianjie-jilin', 'tihun-awaken-altar', '蹄魂覺醒祭壇', 'xuancheng-sha-abyss', 'down', ['indoor'],
    '喚醒啼魂九幽刑獸本體神通的幽冥祭壇。',
    [['tihun-immortal', '啼魂', 3840, 'female', '九幽刑獸完全體', ['friendly'], 'unarmed',
      '相伴韓立自人界一路走來的啼魂獸，於此覺醒刑獸真身。', { 覺醒: '主人！啼魂終於找回刑獸傳承之力了！' },
      [{ item: 'w-xianjie-gear/shijian-jingsi', chance: 0.5 }]]]],

  // w-xianjie-huijie +5 (27→32)
  ['w-xianjie-huijie', 'jiuyou-marsh-deep', '九幽大澤深潭', 'xisha-source-spring', 'north', ['outdoor'],
    '灰界九幽大澤最深處的黑水潭。', []],
  ['w-xianjie-huijie', 'xiuluo-blood-vault', '修羅城血滴秘庫', 'xisha-source-spring', 'east', ['indoor'],
    '修羅城深處暗藏血滴侯重寶的密庫。', []],
  ['w-xianjie-huijie', 'xisha-saint-hall', '洗煞聖祖殿', 'youluo-secret-hall', 'north', ['indoor'],
    '灰界洗煞聖祖曾經閉關之宏偉古殿。', []],
  ['w-xianjie-huijie', 'tiangui-main-altar', '天鬼總壇', 'xisha-saint-hall', 'west', ['indoor'],
    '灰界天鬼一脈祭祀總壇。', []],

  // w-xianjie-tianting +5 (19→24)
  ['w-xianjie-tianting', 'lingxiao-36-hall', '三十六重天凌霄神殿', 'self-corpse-terrace', 'north', ['outdoor'],
    '天庭三十六重天之巔，威嚴壯闊的凌霄神殿。', []],
  ['w-xianjie-tianting', 'jiuyuan-locksky-hub', '九元觀鎖天大陣中樞', 'lingxiao-36-hall', 'east', ['indoor'],
    '與九元觀遙相呼應的鎖天大陣中樞，禁錮諸天時間法則。', []],
  ['w-xianjie-tianting', 'baiyun-daozu-palace', '白雲道祖金殿', 'jiuyuan-locksky-hub', 'north', ['boss-room', 'indoor'],
    '天庭金系道祖白雲道祖坐鎮之金輝神殿。',
    [['baiyun-daozu', '白雲道祖', 4480, 'male', '天庭金系道祖', ['boss'], 'sword',
      '天庭一方道祖巨頭，執掌金之法則，威震仙界。', { 天庭: '逆天改命者，皆為劫灰！' },
      [{ item: 'w-xianjie-gear/jinque-yushu-xian', chance: 0.65 }, { item: 'w-xianjie-gear/taiyi-dan', chance: 0.6 }]]]],
  ['w-xianjie-tianting', 'time-origin-finale', '時間本源海終局台', 'baiyun-daozu-palace', 'up', ['boss-room', 'outdoor'],
    '仙界至高時間本源海終局之台，古或今與輪迴殿主、韓立決戰之處。', []],
  ['w-xianjie-tianting', 'zhan-sancorpses-altar', '斬三屍古壇', 'self-corpse-terrace', 'west', ['indoor'],
    '衝擊道祖前斬斷善惡自我三屍的無上古壇。', []],

  // w-xianjie-zhongtu +4 (37→41)
  ['w-xianjie-zhongtu', 'jiuyuan-daozu-hall', '九元道祖主殿', 'zhongtu-immortal-stage', 'north', ['boss-room', 'indoor'],
    '中土仙域九元觀至尊主殿，九元道祖親自鎮守掌天瓶奪寶終戰。',
    [['jiuyuan-daozu', '九元道祖', 4540, 'male', '九元觀道祖', ['boss'], 'spells',
      '掌天瓶奪寶最終死敵之一，鎮壓中土無數載的無上道祖。', { 掌天瓶: '掌天瓶本就合該歸於本祖！' },
      [{ item: 'w-xianjie-gear/xuantian-hulu', chance: 0.85 }, { item: 'w-xianjie-gear/zhangtian-ping-full', chance: 0.45 }]]]],
  ['w-xianjie-zhongtu', 'xuantian-hulu-vault', '玄天葫蘆秘庫深層', 'jiuyuan-daozu-hall', 'down', ['indoor'],
    '九元觀封印玄天葫蘆與無數仙珍的秘庫底層。', []],
  ['w-xianjie-zhongtu', 'chenruyan-office', '陳如煙監察署內堂', 'zhongtu-teleport-city', 'east', ['safe', 'indoor'],
    '天庭監察署內堂，女仙官陳如煙處理中土仙域各路情報與監察事宜。',
    [['chenruyan', '陳如煙', 4040, 'female', '天庭監察女仙官', ['friendly'], 'spells',
      '天庭監察仙使，幹練冷靜，暗中察覺九元觀與輪迴殿之爭。', { 九元: '九元觀最近異動頻頻，切記防備鎖天大陣。' }, []]]],
  ['w-xianjie-zhongtu', 'zhongtu-daluo-stage', '中土大羅演法台', 'zhongtu-immortal-stage', 'east', ['outdoor'],
    '中土仙域大羅金仙切磋大道法則的恢弘演法台。', []],

  // w-xianjie-lunhui +4 (16→20)
  ['w-xianjie-lunhui', 'liudao-pan-deep', '六道輪迴盤深殿', 'cross-tianting-raid-portal', 'north', ['indoor'],
    '供奉至尊法寶六道輪迴盤的深殿，輪迴氣息充盈天地。', []],
  ['w-xianjie-lunhui', 'bottle-spirit-altar', '掌天瓶靈覺醒古壇', 'liudao-pan-deep', 'east', ['safe', 'indoor'],
    '喚醒瓶靈完整記憶與掌天瓶仙界態的古老祭壇。', []],
  ['w-xianjie-lunhui', 'past-life-mirror', '輪迴前世鏡台', 'bottle-spirit-altar', 'north', ['outdoor'],
    '照映修士前世因果與執念的輪迴鏡台。', []],
  ['w-xianjie-lunhui', 'anti-tianting-tent', '反天庭點將內帳', 'cross-tianting-raid-portal', 'west', ['safe', 'indoor'],
    '輪迴殿主統帥各路大羅會師反天庭之點將中帳。', []],

  // w-xianjie-beiming +3 (16→19)
  ['w-xianjie-beiming', 'chaos-wanling-isle', '混沌萬靈碑島', 'beiming-start', 'north', ['outdoor'],
    '漂浮於北冥虛空星海之上的古碑巨島，隱現混沌萬靈榜殘影。', []],
  ['w-xianjie-beiming', 'star-ark-bridge', '星辰古舟船長室', 'chaos-wanling-isle', 'east', ['safe', 'indoor'],
    '橫渡虛空星海的星辰古舟核心艦橋。', []],
  ['w-xianjie-beiming', 'transcend-shore', '超脫大道彼岸', 'star-ark-bridge', 'north', ['safe', 'outdoor'],
    '諸天時間盡頭的大道彼岸，超脫三界輪迴的終極境界象徵。', []],
]);

// ── 4) 6 條新原著劇情線（3 靈界 + 3 仙界，支援入房自動推進、擊殺計數、獎勵與存檔持久化）──
export const V138_CANON_QUESTS = Object.freeze([
  {
    id: 'lj-guanghan-ling', plane: 'lingjie', title: '廣寒界奪令線',
    rooms: ['w-lingjie-tianyuan/tianyuan-disciples-court', 'w-lingjie-guanghan/guanghan-immortal-garden', 'w-lingjie-guanghan/guanghan-xuantian-grove'],
    asks: [{ key: 'ask-shikun', npc: 'w-lingjie-tianyuan/shikun', topic: '廣寒令|廣寒|來歷', label: '向石昆打聽廣寒令與廣寒界之秘' }],
    kills: ['w-lingjie-guanghan/guanghan-lingwang'],
    reward: { exp: 260000, gold: 120000, items: ['w-lingjie-canon/guanghan-ling', 'w-lingjie-canon/xuantian-canren'] },
    desc: '向石昆打聽廣寒令 → 闖廣寒仙界藥園與玄天果樹林 → 擊敗廣寒靈王殘影奪取玄天殘刃。',
  },
  {
    id: 'lj-tianyuan-disciples', plane: 'lingjie', title: '天淵收徒與天鵬聖女線',
    rooms: ['w-lingjie-tianyuan/tianyuan-disciples-court', 'w-lingjie-feiling/tianpeng-saintess-hall', 'w-lingjie-feiling/qianqiu-trial-stage'],
    asks: [{ key: 'ask-haidashao', npc: 'w-lingjie-tianyuan/haidashao', topic: '拜師|天淵|來歷', label: '向海大少確認天淵收徒事宜' }, { key: 'ask-qianqiu', npc: 'w-lingjie-feiling/qianqiu-saintess', topic: '角蚩|試煉|千秋|來歷', label: '向千秋聖女詢問飛靈族試煉與角蚩動向' }],
    kills: ['w-lingjie-fengyuan-clans/jiaochi-lord'],
    reward: { exp: 320000, gold: 180000, items: ['w-lingjie-canon/wuse-kongque-yu', 'w-lingjie-canon/shanhe-zhu'] },
    desc: '結識海大少與千秋聖女 → 護送千秋試煉台 → 擊破角蚩族主陰謀。',
  },
  {
    id: 'lj-minghe-zhanling', plane: 'lingjie', title: '冥河神乳與斬靈歸位',
    rooms: ['w-lingjie-minghe/minghe-shenru-abyss', 'w-lingjie-minghe/kuling-zhanling-cliff'],
    asks: [{ key: 'ask-forge-sword', npc: 'w-lingjie-minghe/kl-forge-sword-spirit', topic: '玄天斬靈劍|斬靈|重鑄|來歷', label: '向斬靈重鑄劍靈請教重鑄玄天斬靈劍之法' }],
    kills: ['w-lingjie-minghe/minghe-corpse'],
    reward: { exp: 380000, gold: 220000, items: ['w-lingjie-canon/minghe-shenru', 'w-lingjie-canon/xuantian-zhanling-jian'] },
    desc: '潛入冥河神乳深潭破冥河古屍 → 赴苦靈島問劍靈重鑄《玄天斬靈劍》。',
  },
  {
    id: 'xj-linghuan-lanyan', plane: 'xianjie', title: '靈寰青狐與藍顏真言線',
    rooms: ['w-xianjie-linghuan/liuleer-courtyard', 'w-xianjie-beihan/lanyan-quiet-room', 'w-xianjie-manhuang/zhenyan-five-altar'],
    asks: [{ key: 'ask-liuleer', npc: 'w-xianjie-linghuan/liuleer', topic: '韓立|青狐|來歷', label: '向柳樂兒確認靈寰界舊誼' }, { key: 'ask-lanyan', npc: 'w-xianjie-beihan/lanyan', topic: '真言|東乙|幻辰|來歷', label: '向藍顏請教大五行幻世訣關鍵' }],
    kills: ['w-xianjie-heifeng/shatongtian'],
    reward: { exp: 650000, gold: 320000, items: ['w-xianjie-gear/dongyi-shenmu', 'w-xianjie-gear/huanchen-sha', 'w-xianjie-gear/dawuxing-huanshi-yujian'] },
    desc: '問詢柳樂兒與藍顏 → 斬劫修沙通天 → 赴五經合道壇開啟大五行幻世訣。',
  },
  {
    id: 'xj-three-pets-reunion', plane: 'xianjie', title: '金童・啼魂・蟹道人三寵重逢線',
    rooms: ['w-xianjie-jinyuan/jintong-reunion-cave', 'w-xianjie-jilin/tihun-awaken-altar', 'w-xianjie-jinyuan/xiedaoren-thunder-hall'],
    asks: [{ key: 'ask-jintong', npc: 'w-xianjie-jinyuan/jintong', topic: '重逢|大叔|來歷', label: '與重逢的金童相認' }, { key: 'ask-xiedaoren', npc: 'w-xianjie-jinyuan/xiedaoren-immortal', topic: '核心|雷傀|來歷', label: '向蟹道人確認雷傀核心復甦' }],
    kills: ['w-xianjie-jilin/jilin-tiansha-general'],
    reward: { exp: 820000, gold: 400000, items: ['w-xianjie-gear/suiyue-shendeng', 'w-xianjie-gear/shijian-jingsi'] },
    desc: '尋回金童與蟹道人 → 於積鱗空境斬天煞魔將並喚醒啼魂。',
  },
  {
    id: 'xj-jiuyuan-tianting', plane: 'xianjie', title: '九元觀奪瓶與天庭終戰',
    rooms: ['w-xianjie-zhongtu/jiuyuan-daozu-hall', 'w-xianjie-tianting/jiuyuan-locksky-hub', 'w-xianjie-tianting/time-origin-finale'],
    asks: [{ key: 'ask-chenruyan', npc: 'w-xianjie-zhongtu/chenruyan', topic: '九元|鎖天|來歷', label: '向陳如煙打探九元觀鎖天大陣虛實' }],
    kills: ['w-xianjie-zhongtu/jiuyuan-daozu', 'w-xianjie-tianting/baiyun-daozu'],
    reward: { exp: 1500000, gold: 900000, items: ['w-xianjie-gear/zhangtian-ping-full', 'w-xianjie-gear/liudao-lunhui-pan'] },
    desc: '問陳如煙九元觀鎖天陣 → 破九元道祖與白雲道祖 → 會師時間本源海終局台。',
  },
]);

export function ensureV138QuestState(p) {
  if (!p) return null;
  p.quests ||= { active: null, done: [], lines: {}, linesDone: [], sects: {} };
  p.quests.v138 ||= {};
  return p.quests.v138;
}

function matchV138Topic(topic, spec) {
  const tl = String(topic || '').trim().toLowerCase();
  if (!tl) return false;
  return String(spec || '').split('|').some((k) => {
    const kl = k.trim().toLowerCase();
    return kl && (kl === tl || tl.includes(kl) || kl.includes(tl));
  });
}

export function checkV138QuestProgress(w, p, kind, refId, topic = '') {
  if (!p?.isPlayer || !w) return [];
  const state = ensureV138QuestState(p);
  const doneNotes = [];
  for (const q of V138_CANON_QUESTS) {
    const rec = (state[q.id] ||= { rooms: [], asks: [], kills: [], done: false });
    rec.asks ||= [];
    if (rec.done) continue;
    let changed = false;
    if (kind === 'enter' && q.rooms.includes(refId) && !rec.rooms.includes(refId)) {
      rec.rooms.push(refId);
      changed = true;
    }
    if (kind === 'ask') {
      for (const a of q.asks || []) {
        if (a.npc === refId && matchV138Topic(topic, a.topic) && !rec.asks.includes(a.key)) {
          rec.asks.push(a.key);
          p.tell?.(`{HIC}【原著劇情・${q.title}】已詢問「${a.label}」。{NOR}\n`);
          changed = true;
          doneNotes.push(a.key);
        }
      }
    }
    if (kind === 'kill' && q.kills.includes(refId) && !rec.kills.includes(refId)) {
      rec.kills.push(refId);
      changed = true;
    }
    if (!changed) continue;
    const roomsOk = q.rooms.every((r) => rec.rooms.includes(r));
    const asksOk = (q.asks || []).every((a) => rec.asks.includes(a.key));
    const killsOk = q.kills.every((k) => rec.kills.includes(k));
    if (roomsOk && asksOk && killsOk) {
      rec.done = true;
      if (!p.quests.linesDone.includes(q.id)) p.quests.linesDone.push(q.id);
      p.exp = (p.exp || 0) + (q.reward.exp || 0);
      p.gold = (p.gold || 0) + (q.reward.gold || 0);
      const got = [];
      for (const itemId of q.reward.items || []) {
        if (w.protos.has(itemId)) {
          const it = w.clone(itemId);
          it.moveTo?.(p);
          got.push(it.name);
        }
      }
      const msg = `【原著劇情達成】${q.title}！獲修為 ${q.reward.exp}、靈石 ${q.reward.gold}${got.length ? `、獎勵：${got.join('、')}` : ''}。`;
      p.tell?.(`{HIY}${msg}{NOR}\n`);
      doneNotes.push(msg);
      w.d?.ui?.push?.(p, 'quest');
      w.d?.ui?.push?.(p, 'inv');
    }
  }
  return doneNotes;
}

export function attachV138QuestHooks(w) {
  if (!w || w._v138QuestHooked) return;
  w._v138QuestHooked = true;
  if (w.d?.combat && !w.d.combat._v138KillWrapped) {
    const origReward = w.d.combat.reward;
    if (typeof origReward === 'function') {
      w.d.combat.reward = function v138KillWrap(victim, ...args) {
        const res = origReward.call(this, victim, ...args);
        try {
          const pid = victim?.protoId || victim?.proto?.id;
          if (pid) {
            for (const p of w.players.values()) {
              if (p.room?.() === victim?.room?.() || victim?.killers?.has?.(p) || victim?.dmgBy?.has?.(p.id)) {
                checkV138QuestProgress(w, p, 'kill', pid);
              }
            }
          }
        } catch (err) { swallow('sanjie-v138-canon.killHook', err); }
        return res;
      };
      w.d.combat._v138KillWrapped = true;
    }
  }
}

export function applyV138Canon(w, existingNpcNames = new Set()) {
  const stats = { roomsAdded: 0, npcsAdded: 0, itemsAdded: 0, questsRegistered: V138_CANON_QUESTS.length };
  // 1) 正名撞名的 5 位模擬玩家
  for (const [simId, newName] of Object.entries(V138_SIM_RENAMES)) {
    const pr = w.protos.get(simId);
    if (pr) { pr.name = newName; pr.ids = [...new Set([newName, ...(pr.ids || []).filter((x) => x !== '柳水兒' && x !== '石昆' && x !== '白果兒' && x !== '葉穎' && x !== '海大少')])]; }
    for (const l of w.livings.values()) {
      if (l.protoId === simId) { l.name = newName; existingNpcNames.add(newName); }
    }
  }
  // 2) 註冊所有原著法寶／奇物／丹藥
  for (const item of V138_CANON_ITEMS) {
    if (!w.protos.has(item.id)) {
      w.protos.set(item.id, { ...item });
      stats.itemsAdded++;
    }
  }
  // 3) 擴編全三界 143 房（人 +20、靈 +45、仙 +78）與全部零空殼原著角色
  const allRooms = [...V138_RENJIE_ROOMS, ...V138_LINGJIE_ROOMS, ...V138_XIANJIE_ROOMS];
  for (const [zoneId, localId, name, anchorLocal, dir, flags, desc, npcs] of allRooms) {
    const zone = w.zones.get(zoneId);
    if (!zone) continue;
    const fullId = `${zoneId}/${localId}`;
    if (w.rooms.has(fullId)) continue;
    // 先找指定 anchor；若該 anchor 已滿或不存在，自動挑同板塊有空出口的房間掛接（確保精準達 1,115 房）。
    const PROTECTED_ANCHORS = new Set([
      'w-renjie-tiannan/jiu-guo-post',
      'w-renjie-zhengdao/zhengmo-border-pass',
      'w-renjie-modao/modao-dark-market',
      'w-renjie-kunwu/kunwu-entrance',
      'w-renjie-beiji/xiaoji-jade-spring',
    ]);
    const preferredDirs = zoneId === 'w-lingjie-guanghan'
      ? [dir, 'east', 'west', 'north', 'south'].filter((d) => d !== 'up' && d !== 'down')
      : [dir, 'east', 'west', 'north', 'south', 'up', 'down'];
    const hasFreeDir = (rm) => rm && !PROTECTED_ANCHORS.has(rm.id) && preferredDirs.some((d) => !rm.exits?.[d]);
    const preferred = w.room(`${zoneId}/${anchorLocal}`);
    let anchor = hasFreeDir(preferred) ? preferred : zone.rooms.find(hasFreeDir) || preferred || zone.rooms[0];
    if (!anchor) continue;
    const freeDir = preferredDirs.find((d) => !anchor.exits?.[d]);
    if (!freeDir) continue;
    const opp = OPP_DIR[freeDir] || 'west';
    const plane = zoneId.startsWith('w-xianjie-') ? 'xianjie' : zoneId.startsWith('w-lingjie-') ? 'lingjie' : 'renjie';
    const auraFlag = plane === 'xianjie' ? 'xian_qi' : plane === 'lingjie' ? 'spirit_rich' : 'mortal_thin';
    const roomFlags = [...new Set([...flags, auraFlag, ...(plane === 'xianjie' ? ['spirit_rich'] : [])])];
    const richDesc = (desc && desc.length >= 24)
      ? desc
      : `${desc || `${name}。`}此地靈氣流轉不息，四方通路清晰，常有${plane === 'xianjie' ? '仙界' : plane === 'lingjie' ? '靈界' : '人界'}修士駐足探訪。`;
    const room = new Room(w, {
      id: fullId, zone: zoneId, name, flags: roomFlags, exits: {}, spawns: [], desc: richDesc,
    });
    room.aura = zone.aura || auraFlag;
    room.exits[opp] = anchor.id;
    anchor.exits[freeDir] = room.id;
    const baseZ = Number.isFinite(anchor.z) ? anchor.z : 0;
    room.z = zoneId === 'w-lingjie-guanghan' ? 1 : (freeDir === 'up' ? baseZ + 1 : freeDir === 'down' ? baseZ - 1 : baseZ);
    w.rooms.set(fullId, room);
    zone.rooms.push(room);
    stats.roomsAdded++;

    const avgZoneLv = (() => {
      const lvs = [...w.rooms.values()]
        .filter((r) => r.zone === zoneId && r.id !== fullId)
        .flatMap((r) => r.spawns || [])
        .map((sp) => w.protos.get(sp.id)?.level)
        .filter((lv) => Number.isFinite(lv) && lv > 0);
      return lvs.length ? Math.round(lvs.reduce((a, b) => a + b, 0) / lvs.length) : (plane === 'xianjie' ? 2400 : plane === 'lingjie' ? 1200 : 120);
    })();
    const roomNpcs = (npcs && npcs.length) ? npcs : [[
      `${localId}-warden`,
      plane === 'xianjie' ? `${name.slice(0, 2)}巡界仙衛` : plane === 'lingjie' ? `${name.slice(0, 2)}靈境守衛` : `${name.slice(0, 2)}護衛修士`,
      Math.max(10, avgZoneLv),
      'male',
      `${zone.name || zoneId}駐守者`,
      [flags.includes('safe') ? 'friendly' : 'passive'],
      'spells',
      `長駐於${name}的${plane === 'xianjie' ? '仙界巡衛' : plane === 'lingjie' ? '靈界守衛' : '護衛修士'}，熟悉當地地形與往來秘聞。`,
      { 此地: richDesc, 機緣: `若欲尋訪${name}周邊機緣，不妨多加留意往來強者與秘寶傳聞。` },
      [],
    ]];

    for (const [key, npcName, level, gender, title, nFlags, skillHint, nDesc, asks, extraDrops] of roomNpcs) {
      const npcId = `${zoneId}/${key}`;
      if (w.protos.has(npcId)) continue;
      const skillLv = Math.max(10, Math.round(level));
      const cat = skillHint || 'spells';
      const drops = mkGearDrops(plane, skillLv, extraDrops || []);
      const proto = {
        id: npcId, zone: zoneId, kind: 'npc', name: npcName, title,
        ids: [npcName, key, title],
        gender, level: skillLv, flags: [...nFlags],
        ...(nFlags.includes('boss') ? { rank: 'boss' } : {}),
        ...(plane === 'renjie' ? { _renjie: true } : plane === 'xianjie' ? { _xianjie: true } : { _lingjie: true }),
        skills: { [cat]: skillLv, force: skillLv, dodge: Math.max(10, Math.round(skillLv * 0.9)), parry: Math.max(10, Math.round(skillLv * 0.9)) },
        enable: { [cat]: cat, force: 'force', parry: cat },
        ask: asks && Object.keys(asks).length ? { ...asks } : { 來歷: nDesc },
        attackMsgs: [
          `$N目光一凜，催動拿手絕學破空攻向$n的$l！`,
          `$N身形急閃，法寶光華暴湧，直取$n周身要害！`,
        ],
        parryMsgs: [`$n袖袍一揮，靈光流轉卸開了$N的攻勢。`],
        abilities: [`${cat}_strike`],
        desc: nDesc,
        drops,
      };
      w.protos.set(npcId, proto);
      room.spawns.push({ id: npcId, npc: key, max: 1, kind: 'npc' });
      const live = w.clone(npcId);
      live.home = room.id;
      live.drops = drops.map((d) => ({ ...d }));
      live.moveTo(room);
      existingNpcNames.add(npcName);
      stats.npcsAdded++;
    }
  }
  // 4) 將關鍵奇物也掛入既有對應房間的 Boss／核心掉落或商店，確保 where 全數可檢索到真實來源
  const extraBossDrops = [
    ['w-lingjie-mojie/yuancha-saint-remnant', { item: 'w-lingjie-canon/xuantian-zhanling-jian', chance: 0.35 }],
    ['w-lingjie-guanghan/guanghan-lingwang', { item: 'w-lingjie-canon/qianlan-ding', chance: 0.35 }],
    ['w-xianjie-zhongtu/jiuyuan-daozu', { item: 'w-xianjie-gear/zhongshui-zhenlun', chance: 0.45 }],
    ['w-xianjie-zhongtu/jiuyuan-daozu', { item: 'w-xianjie-gear/zhenyan-baolun', chance: 0.45 }],
    ['w-xianjie-tianting/baiyun-daozu', { item: 'w-xianjie-gear/hundun-wanling-bang', chance: 0.5 }],
    ['w-xianjie-tianting/baiyun-daozu', { item: 'w-xianjie-gear/linghuang-shengjia', chance: 0.5 }],
    ['w-xianjie-tianting/baiyun-daozu', { item: 'w-xianjie-gear/dawuxing-huanshi-yujian', chance: 0.4 }],
    ['w-xianjie-moyu/shijia-ancestor', { item: 'w-xianjie-gear/liudao-lunhui-pan', chance: 0.4 }],
    ['w-xianjie-minghan/heidao', { item: 'w-xianjie-gear/shijian-jingsi', chance: 0.45 }],
    ['w-xianjie-minghan/chilian-immortal', { item: 'w-xianjie-gear/taiyi-dan', chance: 0.5 }],
    ['w-xianjie-jinyuan/jintong', { item: 'w-xianjie-gear/dongyi-shenmu', chance: 0.3 }],
    ['w-xianjie-jinyuan/xiedaoren-immortal', { item: 'w-xianjie-gear/huanchen-sha', chance: 0.3 }],
    ['w-lingjie-tianyuan/xueran-laozu', { item: 'w-lingjie-canon/bixie-shenleizhu', chance: 0.45 }],
  ];
  for (const [npcId, drop] of extraBossDrops) {
    const p = w.protos.get(npcId);
    if (!p) continue;
    p.drops ||= [];
    if (!p.drops.some((d) => d.item === drop.item)) p.drops.push({ ...drop });
    for (const l of w.livings.values()) {
      if (l.protoId === npcId) l.drops = p.drops.map((d) => ({ ...d }));
    }
  }
  w.d.v138Quests = {
    list: V138_CANON_QUESTS,
    check: (p, kind, ref, topic) => checkV138QuestProgress(w, p, kind, ref, topic),
    onAsk: (p, npc, topic) => checkV138QuestProgress(w, p, 'ask', npc?.protoId || npc?.id, topic).length > 0,
    ensure: ensureV138QuestState,
  };
  attachV138QuestHooks(w);
  return stats;
}
