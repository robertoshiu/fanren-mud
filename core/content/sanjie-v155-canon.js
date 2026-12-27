// v155：補遺三界 12 件原著缺失經典法寶（人 6／靈 3／仙 3）與人界 3 枚奇蟲卵的真實 Boss 掉落來源。
// 所有物品僅使用既有合法 schema 欄位（同 sanjie-v138-canon.js），並由 applySanjieV155(w) 在 syncLiveDrops(w) 之前掛載。

function mkItem(id, name, type, opts = {}) {
  return {
    id, zone: id.split('/')[0], kind: 'item', name, type,
    unit: opts.unit || '件', weight: opts.weight ?? 2, value: opts.value ?? 20000,
    ids: [...new Set([name, id.split('/')[1], ...(opts.aliases || [])])],
    desc: opts.desc || name,
    ...(opts.req ? { req: opts.req } : {}),
    ...(opts.weapon ? { weapon: opts.weapon } : {}),
    ...(opts.armor ? { armor: opts.armor } : {}),
    ...(opts.fabao ? { fabao: opts.fabao } : {}),
    ...(opts.mods ? { mods: opts.mods } : {}),
    ...(opts.tier ? { tier: opts.tier } : {}),
    ...(opts.quality ? { quality: opts.quality } : {}),
  };
}

export const V155_FABAO_ITEMS = Object.freeze([
  // ── 人界 6 件 ──
  mkItem('renjie/sanyan-shan', '三焰扇', 'weapon', {
    unit: '柄', value: 680000, tier: 'mortal', quality: 'legend', req: { realm: 4 },
    weapon: { skill: 'spells', damage: 240 }, mods: { dmgPct: 18 },
    fabao: { key: 'sanyan-shan', power: 1.85, cd: 5, desc: '仿製通天靈寶七焰扇之三焰母扇，扇動間三色真焰席捲群敵。' },
    aliases: ['sanyan-shan', '三焰羽扇'],
    desc: '仿製通天靈寶《七焰扇》之威的頂級古寶，扇骨刻有火鳥靈紋，揮動間可放出三色烈焰橫掃強敵。',
  }),
  mkItem('renjie/qingning-jing', '青凝鏡', 'armor', {
    unit: '面', value: 260000, tier: 'mortal', quality: 'rare', req: { realm: 3 },
    armor: { slot: 'accessory', ac: 68 }, mods: { ward: 12 },
    fabao: { key: 'qingning-jing', power: 1.2, cd: 6, desc: '古修士防禦古寶：青光成幕抵禦法寶重擊。' },
    aliases: ['qingning-jing', '青凝古鏡'],
    desc: '亂星海古修遺留之防禦古寶，催動時鏡面綻出青色光幕，可有效折射並削弱敵方法寶轟擊。',
  }),
  mkItem('renjie/huanglin-jia', '皇鱗甲', 'armor', {
    unit: '件', value: 520000, tier: 'mortal', quality: 'legend', req: { realm: 4 },
    armor: { slot: 'body', ac: 140 }, mods: { ward: 16, hp: 1200 },
    fabao: { key: 'huanglin-jia', power: 1.3, cd: 7, desc: '高階妖獸金鱗祭煉之重寶護甲，防禦極強。' },
    aliases: ['huanglin-jia', '皇鱗戰甲'],
    desc: '採外星海高階蛟龍金鱗反覆祭煉而成之護體重寶，甲身金芒內斂，可硬抗元嬰強者一擊。',
  }),
  mkItem('renjie/hunyuan-bo', '混元缽', 'armor', {
    unit: '只', value: 320000, tier: 'mortal', quality: 'rare', req: { realm: 3 },
    armor: { slot: 'accessory', ac: 72 }, mods: { ward: 10 },
    fabao: { key: 'hunyuan-bo', power: 1.15, cd: 5, desc: '亂星海結丹／元嬰防禦與收攝古寶，金色光罩護體。' },
    aliases: ['hunyuan-bo', '混元金缽'],
    desc: '外星海散修所遺混元金缽，倒扣時化出渾圓金光護體，亦可鎮收低階法器飛刃。',
  }),
  mkItem('renjie/guiluo-fan', '鬼羅幡', 'weapon', {
    unit: '桿', value: 560000, tier: 'mortal', quality: 'legend', req: { realm: 4 },
    weapon: { skill: 'spells', damage: 215 }, mods: { dmgPct: 14 },
    fabao: { key: 'guiluo-fan', power: 1.35, cd: 5, desc: '陰羅宗鎮宗魔幡，揮動間陰煞遮天鎮封敵魂。' },
    aliases: ['guiluo-fan', '陰羅鬼羅幡'],
    desc: '大晉陰羅宗長老秘傳之鎮宗魔寶，幡面以百鬼精魄織就，展開時鬼霧瀰漫可短暫鎮封敵人神識。',
  }),
  mkItem('renjie/wulong-duo', '烏龍奪', 'weapon', {
    unit: '對', value: 120000, tier: 'mortal', quality: 'rare', req: { realm: 1 },
    weapon: { skill: 'blade', damage: 85 }, mods: { dmgPct: 8 },
    fabao: { key: 'wulong-duo', power: 1.35, cd: 3, desc: '奇門頂階法器，烏龍化形突襲敵手要害。' },
    aliases: ['wulong-duo', '烏龍雙奪'],
    desc: '越國與亂星海頗負盛名之奇門利器，烏黑鐵身暗藏靈紋，祭出時快如烏龍破空專攻破綻。',
  }),

  // ── 靈界 3 件 ──
  mkItem('w-lingjie-canon/guanghan-yi', '廣寒儀', 'armor', {
    unit: '座', value: 640000, tier: 'spirit', quality: 'legend', req: { realm: 6 },
    armor: { slot: 'accessory', ac: 135 }, mods: { ward: 16, dmgPct: 12 },
    fabao: { key: 'guanghan-yi', power: 1.75, cd: 5, desc: '廣寒界古修星象秘寶，星光垂落鎮封強敵。' },
    aliases: ['guanghan-yi', '廣寒星儀'],
    desc: '廣寒界上古遺蹟所藏星象重寶，催動時星環旋轉，能定住空間並鎮封敵方行動。',
  }),
  mkItem('w-lingjie-canon/wanyao-fan', '萬妖幡', 'weapon', {
    unit: '面', value: 720000, tier: 'spirit', quality: 'legend', req: { realm: 6 },
    weapon: { skill: 'spells', damage: 270 }, mods: { dmgPct: 19 },
    fabao: { key: 'wanyao-fan', power: 1.9, cd: 5, desc: '仿製天妖幡之通天靈寶，捲動萬妖虛影橫掃敵陣。' },
    aliases: ['wanyao-fan', '天妖仿幡'],
    desc: '仿製天妖幡而成的通天靈寶，幡體展開高達數百丈，可召出群妖虛影合力撲殺強敵。',
  }),
  mkItem('w-lingjie-canon/musheng-zhu', '木生珠', 'armor', {
    unit: '顆', value: 540000, tier: 'spirit', quality: 'legend', req: { realm: 5 },
    armor: { slot: 'accessory', ac: 105 }, mods: { hp: 2800, ward: 10 },
    fabao: { key: 'musheng-zhu', power: 1.1, cd: 6, desc: '萬年乙木精華所凝奇寶，戰鬥中回復氣血與內力。' },
    aliases: ['musheng-zhu', '青木生珠'],
    desc: '融萬年靈木生機精華祭煉而成之木屬靈珠，隨身溫養可源源不絕回復氣血與法力。',
  }),

  // ── 仙界 3 件 ──
  mkItem('w-xianjie-gear/xingyue-baojing', '星月寶鏡', 'armor', {
    unit: '面', value: 1860000, tier: 'immortal', quality: 'legend', req: { realm: 10 },
    armor: { slot: 'accessory', ac: 235 }, mods: { ward: 22, dmgPct: 14 },
    fabao: { key: 'xingyue-baojing', power: 1.5, cd: 6, desc: '星月輝映化作仙級鏡盾，大幅減免仙法傷害。' },
    aliases: ['xingyue-baojing', '星月仙鏡'],
    desc: '凝聚星辰與太陰月華之仙品寶鏡，鏡光垂下時如星月屏障，硬抗太乙與大羅級轟擊。',
  }),
  mkItem('w-xianjie-gear/tianhu-huaxuedao', '天狐化血刀', 'weapon', {
    unit: '柄', value: 2180000, tier: 'immortal', quality: 'legend', req: { realm: 11 },
    weapon: { skill: 'blade', damage: 580 }, mods: { dmgPct: 24, shieldBreak: 0.3 },
    fabao: { key: 'tianhu-huaxuedao', power: 2.45, cd: 5, desc: '灰界／天狐至寶血刀，破盾斬鏈威能絕倫。' },
    aliases: ['tianhu-huaxuedao', '化血仙刀'],
    desc: '天狐族流落灰界之絕世血道仙刀，曾助韓立與同伴斬斷洗煞池禁鏈，刀鋒凌厲嗜血無匹。',
  }),
  mkItem('w-xianjie-gear/taiyi-danlu', '太乙丹爐', 'armor', {
    unit: '尊', value: 1750000, tier: 'immortal', quality: 'legend', req: { realm: 10 },
    armor: { slot: 'accessory', ac: 210 }, mods: { hp: 4200, ward: 18 },
    fabao: { key: 'taiyi-danlu', power: 1.2, cd: 7, desc: '太乙級仙家丹爐，爐火長燃回補氣血與仙靈力。' },
    aliases: ['taiyi-danlu', '太乙仙爐'],
    desc: '太乙玉仙溫養丹火之重寶丹爐，內藏紫青丹氣，戰鬥中可散出藥香回補大量氣血與仙靈力。',
  }),
]);

export const V155_BOSS_DROPS = Object.freeze([
  // 12 件新法寶掉落
  ['w-renjie-kunwu/yuancha-fenhun', 'renjie/sanyan-shan', 0.35],
  ['w-renjie-kunwu/yinchi-yecha', 'renjie/sanyan-shan', 0.2],
  ['w-renjie-waixinghai/wan-tianming', 'renjie/qingning-jing', 0.35],
  ['w-renjie-waixinghai/jinjiaowang', 'renjie/huanglin-jia', 0.35],
  ['w-renjie-neixinghai/wen-tianren', 'renjie/hunyuan-bo', 0.35],
  ['w-renjie-dajin/rj-yinluo-master', 'renjie/guiluo-fan', 0.35],
  ['w-renjie-dajin/rj-yinluo-leader', 'renjie/guiluo-fan', 0.25],
  ['w-renjie-yueguo/feng-yue', 'renjie/wulong-duo', 0.4],
  ['w-lingjie-guanghan/ancient-star-mirror-remnant', 'w-lingjie-canon/guanghan-yi', 0.35],
  ['w-lingjie-fengyuan-clans/jiaochi-sea-king', 'w-lingjie-canon/wanyao-fan', 0.35],
  ['w-lingjie-fengyuan-clans/mengluo-shuyao', 'w-lingjie-canon/musheng-zhu', 0.35],
  ['w-xianjie-minghan/chilian-immortal', 'w-xianjie-gear/xingyue-baojing', 0.35],
  ['w-xianjie-beihan/yunni', 'w-xianjie-gear/xingyue-baojing', 0.25],
  ['w-xianjie-huijie/xishatianzun', 'w-xianjie-gear/tianhu-huaxuedao', 0.35],
  ['w-xianjie-huijie/guohuang', 'w-xianjie-gear/tianhu-huaxuedao', 0.3],
  ['w-xianjie-taisui/qulin', 'w-xianjie-gear/taiyi-danlu', 0.35],
  // 人界 3 枚新靈蟲卵掉落
  ['w-renjie-yueguo/xuese-mojiao', 'renjie/tiehuo-yi-luan', 0.45],
  ['w-renjie-waixinghai/huojiaowang', 'renjie/jinbei-yaotang-luan', 0.4],
  ['w-renjie-beiji/beiji-plain-ice-wolf', 'renjie/bingpo-hanchan-luan', 0.4],
]);

export function applySanjieV155(w) {
  if (!w?.protos) return { items: 0, drops: 0, missing: [] };
  let items = 0;
  for (const def of V155_FABAO_ITEMS) {
    if (!w.protos.has(def.id)) {
      w.protos.set(def.id, { ...def });
      items++;
    }
    if (w.content?.items && !w.content.items[def.id]) w.content.items[def.id] = { ...def };
  }
  let drops = 0;
  const missing = [];
  for (const [npcId, itemId, chance] of V155_BOSS_DROPS) {
    const npc = w.protos.get(npcId);
    if (!npc || !w.protos.has(itemId)) {
      missing.push(`${npcId}->${itemId}`);
      continue;
    }
    const list = [...(npc.drops || [])];
    if (!list.some((d) => d.item === itemId)) {
      list.push({ item: itemId, chance });
      npc.drops = list;
      drops++;
    }
  }
  return { items, drops, missing };
}

export default V155_FABAO_ITEMS;
