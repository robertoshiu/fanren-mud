// v115 靈寵專屬 4 格裝備系統內容：靈界與仙界化形裝備、餵養素材與進化素材。
// 每個靈寵 4 格槽：pet_weapon（靈寶／爪刃）、pet_armor（護體靈甲／羽衣）、pet_core（內丹／法則妖核）、pet_charm（契約靈環／血脈玉符）。
// 裝備僅供對應靈寵穿戴；仙界化形後解鎖仙界裝備。
export const PET_GEAR_SLOTS = Object.freeze(['pet_weapon', 'pet_armor', 'pet_core', 'pet_charm']);
export const PET_SLOT_NAMES = Object.freeze({
  pet_weapon: '靈寶／爪刃槽', pet_armor: '護體靈甲／羽衣槽', pet_core: '內丹／法則妖核槽', pet_charm: '契約靈環／血脈玉符槽',
  weapon: 'pet_weapon', armor: 'pet_armor', core: 'pet_core', charm: 'pet_charm',
  武器: 'pet_weapon', 護甲: 'pet_armor', 內丹: 'pet_core', 靈環: 'pet_charm',
});

const gear = (key, name, pet, stage, slot, desc, stats, extra = {}) => ({
  id: `pet/${key}`, key, name, kind: 'item', zone: 'pet', type: 'petgear',
  petGearFor: pet, petStage: stage, petEquipSlot: slot, petStats: stats,
  unit: '件', weight: 1, value: stage === 'xianjie' ? 18000000 : 600000,
  ids: [name, key, `pet_${key}`, ...(extra.aliases || [])], desc, ...extra,
});

const material = (key, name, desc, extra = {}) => ({
  id: `pet/${key}`, key, name, kind: 'item', zone: 'pet', type: 'petsupply',
  unit: extra.unit || '枚', weight: 1, value: extra.value || 1200000,
  ids: [name, key, ...(extra.aliases || [])], desc, ...extra,
});

export const PET_ITEMS = Object.freeze([
  // ── 精炎火鳥（靈界）／精炎童子（仙界化形）──
  gear('qiyan-huoyu-shan', '七焰火羽扇', 'jingyan', 'lingjie', 'pet_weapon', '精炎火鳥本命靈寶：火羽化扇，提升靈寵攻擊 +25% 並附火系法則穿透。', { atkPct: 0.25, pierce: 0.1 }),
  gear('xuantian-huoyuyi', '玄天火羽衣', 'jingyan', 'lingjie', 'pet_armor', '玄天火羽織成的靈甲羽衣，靈寵氣血與防禦 +30%。', { hpPct: 0.30 }),
  gear('shiji-huo-jiao-neidan', '十級火蛟內丹', 'jingyan', 'lingjie', 'pet_core', '十級火蛟內丹入竅，主動大招倍率 +20%，火系技能冷卻縮短 1 回合。', { skillPct: 0.20, cooldownMinus: 1 }),
  gear('baishou-qiyue-huan', '百獸契約環', 'jingyan', 'lingjie', 'pet_charm', '百獸契約靈環，提升主僕共鳴：主角獲靈寵 10% 火屬性抗性。', { resistPct: 0.10, sync: 0.10 }),
  gear('chiyang-huojian-qiang', '赤陽火尖槍', 'jingyan', 'xianjie', 'pet_weapon', '精炎童子專屬仙界火系法寶：赤陽火尖槍，攻擊 +45% 並破冰解控。', { atkPct: 0.45, pierce: 0.2 }),
  gear('taiyang-zhenhuo-nishang', '太陽真火霓裳', 'jingyan', 'xianjie', 'pet_armor', '太陽真火霓裳：仙品護體羽衣，氣血 +55% 並免疫極寒減速。', { hpPct: 0.55, freezeImmune: 1 }),
  gear('taiyang-jinghuo-he', '太陽精火核', 'jingyan', 'xianjie', 'pet_core', '太陽精火核：主動大招倍率 +35%，技能冷卻縮短 1 回合；亦為精炎童子化形與餵養素材。', { skillPct: 0.35, cooldownMinus: 1 }, { petFeedValue: 50 }),
  gear('wankui-xianhe-linghuan', '萬傀仙核靈環', 'jingyan', 'xianjie', 'pet_charm', '萬傀仙核靈環：主僕共鳴 +15% 火屬性抗性與經驗同步。', { resistPct: 0.15, sync: 0.15 }),
  material('wannian-chiyan-guo', '萬年赤焰果', '萬年赤焰果：金源仙域・小金源靈脈所結，精炎火鳥化形必備素材（亦可餵食）。', { petFeedValue: 50, unit: '枚', value: 2600000 }),
  // ── 噬金蟲王（靈界）／金童（仙界化形）──
  gear('shijin-chihuan', '噬金齒環', 'shijin', 'lingjie', 'pet_weapon', '噬金蟲王靈寶：噬金齒環，攻擊 +30% 並可啃蝕護盾。', { atkPct: 0.30, pierce: 0.1 }),
  gear('wanzhong-jinke-jia', '萬蟲金殼甲', 'shijin', 'lingjie', 'pet_armor', '萬蟲金殼凝甲，氣血與防禦 +35%。', { hpPct: 0.35 }),
  gear('minghe-yinhe', '冥河陰核', 'shijin', 'lingjie', 'pet_core', '冥河陰獸內核，主動大招倍率 +25%。', { skillPct: 0.25 }),
  gear('lingchong-wenyangnang', '靈蟲溫養囊', 'shijin', 'lingjie', 'pet_charm', '靈蟲溫養囊：主僕共鳴 +10% 金系抗性。', { resistPct: 0.10, sync: 0.10 }),
  gear('shijin-jinya-lun', '噬天金牙輪', 'shijin', 'xianjie', 'pet_weapon', '金童專屬仙界靈寶：噬天金牙輪，攻擊 +55% 並吞噬敵方護盾。', { atkPct: 0.55, pierce: 0.25 }),
  gear('jintong-jinke-jia', '金童金殼甲', 'shijin', 'xianjie', 'pet_armor', '金童金殼仙甲：氣血 +65%。', { hpPct: 0.65 }),
  gear('taiyi-tunshi-daohe', '太乙吞噬道核', 'shijin', 'xianjie', 'pet_core', '太乙吞噬道核：主動大招倍率 +40%，吞噬回血。', { skillPct: 0.40, cooldownMinus: 1 }),
  gear('dahuang-zhenling-xuemaifu', '大荒真靈血脈符', 'shijin', 'xianjie', 'pet_charm', '大荒真靈血脈符：主僕共鳴 +15% 全屬性抗性。', { resistPct: 0.15, sync: 0.15 }),
  material('taiyi-jinjing', '太乙金精', '太乙級金精：位於魔域／積鱗空境，金童化形必備。', { petFeedValue: 50, unit: '塊', value: 2800000 }),
  material('mobao-canpian', '魔寶殘片', '魔域祕寶殘片：金童尋回劇情所需。', { petFeedValue: 30, unit: '片', value: 1600000 }),
  // ── 啼魂獸（靈界）／刑獸啼魂（仙界化形）──
  gear('tihun-shihun-zhua', '啼魂噬魂爪', 'tihun', 'lingjie', 'pet_weapon', '啼魂獸利爪：攻擊 +25%，對神魂額外傷害。', { atkPct: 0.25, pierce: 0.15 }),
  gear('hunyu-hugang', '魂羽護罡', 'tihun', 'lingjie', 'pet_armor', '魂羽凝成護罡，氣血 +30%。', { hpPct: 0.30 }),
  gear('tihun-yinhun-neidan', '啼魂陰魂內丹', 'tihun', 'lingjie', 'pet_core', '陰魂內丹：主動大招倍率 +20%。', { skillPct: 0.20 }),
  gear('xinghun-qiyue-huan', '星魂契約環', 'tihun', 'lingjie', 'pet_charm', '星魂契約環：主僕共鳴 +10% 神魂抗性。', { resistPct: 0.10, sync: 0.10 }),
  gear('xing-shou-shihun-zhua', '刑獸噬魂爪', 'tihun', 'xianjie', 'pet_weapon', '刑獸啼魂仙界利爪：攻擊 +50%，神魂真傷。', { atkPct: 0.50, pierce: 0.25 }),
  gear('xingshou-zhenhun-kai', '刑獸鎮魂鎧', 'tihun', 'xianjie', 'pet_armor', '刑獸鎮魂鎧：氣血 +60%，降低遭大羅／道祖 AOE 秒殺風險。', { hpPct: 0.60 }),
  gear('jiuyou-yinsha-he', '九幽陰煞核', 'tihun', 'xianjie', 'pet_core', '九幽陰煞核：主動大招倍率 +35%，刑獸噬魂吼冷卻縮短 1 回合。', { skillPct: 0.35, cooldownMinus: 1 }),
  gear('liudao-huhun-pei', '六道護魂佩', 'tihun', 'xianjie', 'pet_charm', '六道護魂佩：主僕共鳴 +15% 神魂抗性。', { resistPct: 0.15, sync: 0.15 }),
  material('gaojie-yinhun', '高階陰魂', '冥寒仙府或灰界所聚高階陰魂，刑獸化形素材。', { petFeedValue: 50, unit: '縷', value: 2600000 }),
  material('huijie-shaqi', '灰界煞氣', '灰界・洗煞池凝煉的煞氣，刑獸化形素材。', { petFeedValue: 50, unit: '團', value: 2600000 }),
  // ── 六翼霜蚣（靈界）／冰魄六翼蚣（仙界化形）──
  gear('bingpo-chiyi-ren', '冰魄翅刃', 'shuangwugong', 'lingjie', 'pet_weapon', '六翼霜蚣冰魄翅刃：攻擊 +25% 並附極寒減速。', { atkPct: 0.25, pierce: 0.1 }),
  gear('xuanbing-lin-jia', '玄冰鱗甲', 'shuangwugong', 'lingjie', 'pet_armor', '玄冰鱗甲：氣血 +30%。', { hpPct: 0.30 }),
  gear('hansui-binghe', '寒髓冰核', 'shuangwugong', 'lingjie', 'pet_core', '寒髓冰核：主動大招倍率 +20%，冰系技能冷卻縮短 1 回合。', { skillPct: 0.20, cooldownMinus: 1 }),
  gear('lingshou-wenyang-huan', '靈蟲溫養環', 'shuangwugong', 'lingjie', 'pet_charm', '靈蟲溫養環：主僕共鳴 +10% 冰系抗性。', { resistPct: 0.10, sync: 0.10 }),
  gear('xuanbing-wuyi-ren', '玄冰蚣翼刃', 'shuangwugong', 'xianjie', 'pet_weapon', '冰魄六翼蚣專屬仙器：玄冰蚣翼刃，攻擊 +50%，極冰法則穿透。', { atkPct: 0.50, pierce: 0.25 }),
  gear('xuansha-bingjing-jia', '玄煞冰晶甲', 'shuangwugong', 'xianjie', 'pet_armor', '玄煞冰晶甲：氣血 +60%，凍結免疫。', { hpPct: 0.60, freezeImmune: 1 }),
  gear('xuansha-jibing-sui-he', '玄煞極冰髓核', 'shuangwugong', 'xianjie', 'pet_core', '玄煞極冰髓核：主動大招倍率 +35%，極冰法則封域冷卻縮短 1 回合。', { skillPct: 0.35, cooldownMinus: 1 }),
  gear('hansui-linghuan', '寒髓靈環', 'shuangwugong', 'xianjie', 'pet_charm', '寒髓靈環：主僕共鳴 +15% 冰系抗性。', { resistPct: 0.15, sync: 0.15 }),
  material('minghan-xuanbing', '冥寒玄冰', '冥寒仙府・寒髓冰廊所結玄冰，六翼霜蚣化形素材。', { petFeedValue: 50, unit: '塊', value: 2600000 }),
  material('shuangwugong-jibing-sui', '玄煞極冰髓', '大墟秘境 L2 玄煞晶脈所產，六翼霜蚣化形素材（靈寵專用）。', { petFeedValue: 50, unit: '滴', value: 2800000, aliases: ['玄煞極冰髓', '玄煞极冰髓'] }),
  // ── 飛天紫紋蠍（靈界）／紫紋蠍皇（仙界化形）──
  gear('ziwen-duwei-zhen', '紫紋毒尾針', 'ziwenxie', 'lingjie', 'pet_weapon', '飛天紫紋蠍靈寶：毒尾化針，攻擊 +28% 並附破甲毒傷。', { atkPct: 0.28, pierce: 0.14 }),
  gear('ziwen-linjia', '紫晶蠍甲', 'ziwenxie', 'lingjie', 'pet_armor', '紫晶凝成護體蠍甲，氣血與防禦 +32%。', { hpPct: 0.32 }),
  gear('ziwen-dudan', '飛天毒蠍內丹', 'ziwenxie', 'lingjie', 'pet_core', '劇毒內丹：主動大招倍率 +22%，毒霧冷卻縮短 1 回合。', { skillPct: 0.22, cooldownMinus: 1 }),
  gear('ziwen-qiyue-huan', '萬毒契約環', 'ziwenxie', 'lingjie', 'pet_charm', '萬毒契約靈環：主僕共鳴 +10% 毒抗。', { resistPct: 0.10, sync: 0.10 }),
  gear('xiehuang-duwei-qiang', '蠍皇裂罡尾槍', 'ziwenxie', 'xianjie', 'pet_weapon', '紫紋蠍皇仙器：攻擊 +52%，無視護甲毒傷穿透。', { atkPct: 0.52, pierce: 0.26 }),
  gear('xiehuang-zijia', '紫紋玄晶仙甲', 'ziwenxie', 'xianjie', 'pet_armor', '紫紋玄晶仙甲：氣血 +62%。', { hpPct: 0.62 }),
  gear('xiehuang-duhe', '蠍皇萬毒道核', 'ziwenxie', 'xianjie', 'pet_core', '萬毒道核：主動大招倍率 +38%，毒域冷卻縮短 1 回合。', { skillPct: 0.38, cooldownMinus: 1 }),
  gear('xiehuang-linghuan', '毒皇血脈環', 'ziwenxie', 'xianjie', 'pet_charm', '毒皇血脈環：主僕共鳴 +15% 全抗。', { resistPct: 0.15, sync: 0.15 }),
  material('ziwen-dujing', '紫紋毒晶', '地淵妖巢凝結之奇毒晶石，飛天紫紋蠍化形必備素材。', { petFeedValue: 50, unit: '塊', value: 2600000 }),
  material('xiuluo-dusu', '修羅毒髓', '地淵陰靈石殿深層所聚毒髓，飛天紫紋蠍化形素材。', { petFeedValue: 50, unit: '滴', value: 2700000 }),
  // ── 白玉貔貅・小白（靈界）／吞寶真靈小白（仙界化形）──
  gear('pixiu-jinya', '白玉吞寶牙', 'xiaobai', 'lingjie', 'pet_weapon', '小白靈寶：白玉齒牙化兵，攻擊 +30% 並破護寶靈光。', { atkPct: 0.30, pierce: 0.15 }),
  gear('pixiu-yulin', '白玉祥雲甲', 'xiaobai', 'lingjie', 'pet_armor', '白玉祥雲凝甲，氣血 +34%。', { hpPct: 0.34 }),
  gear('pixiu-jucai-he', '聚財識寶核', 'xiaobai', 'lingjie', 'pet_core', '識寶內核：主動大招倍率 +24%。', { skillPct: 0.24 }),
  gear('pixiu-linghuan', '吞寶靈環', 'xiaobai', 'lingjie', 'pet_charm', '吞寶靈環：主僕共鳴 +12% 抗性。', { resistPct: 0.12, sync: 0.12 }),
  gear('tunbao-xianling-lun', '吞寶金光輪', 'xiaobai', 'xianjie', 'pet_weapon', '吞寶真靈小白專屬仙器：攻擊 +54%，專克仙傀與法寶護罩。', { atkPct: 0.54, pierce: 0.28 }),
  gear('tunbao-baiyu-kai', '白玉真靈仙鎧', 'xiaobai', 'xianjie', 'pet_armor', '白玉真靈仙鎧：氣血 +64%。', { hpPct: 0.64 }),
  gear('tunbao-daohe', '吞噬法則道核', 'xiaobai', 'xianjie', 'pet_core', '吞噬道核：主動大招倍率 +40%，冷卻縮短 1 回合。', { skillPct: 0.40, cooldownMinus: 1 }),
  gear('tunbao-qiyue-pei', '真靈聚財玉佩', 'xiaobai', 'xianjie', 'pet_charm', '真靈聚財玉佩：主僕共鳴 +16% 抗性。', { resistPct: 0.16, sync: 0.16 }),
  material('baiyu-baoshi', '白玉寶髓', '金源仙宮藏寶閣凝蘊之白玉寶髓，小白化形必備素材。', { petFeedValue: 50, unit: '塊', value: 2900000 }),
  material('tunbao-jinghe', '吞寶精核', '太歲仙傀殿聚積之古寶精核，小白化形素材。', { petFeedValue: 50, unit: '枚', value: 2900000 }),
]);

export const PET_ITEM_IDS = Object.freeze(PET_ITEMS.map((x) => x.id));
export const PET_ITEMS_BY_ID = Object.freeze(Object.fromEntries(PET_ITEMS.map((x) => [x.id, x])));

export function installPetItems(world) {
  if (!world?.protos) return 0;
  let n = 0;
  for (const def of PET_ITEMS) {
    if (world.protos.has(def.id)) continue;
    world.protos.set(def.id, { ...def });
    if (world.content?.items && !world.content.items[def.id]) world.content.items[def.id] = { ...def };
    n++;
  }
  return n;
}

export const PET_EVOLVE_KEYS = Object.freeze({
  jingyan: ['pet/taiyang-jinghuo-he', 'pet/wannian-chiyan-guo'],
  shijin: ['pet/taiyi-jinjing', 'pet/mobao-canpian'],
  tihun: ['pet/gaojie-yinhun', 'pet/huijie-shaqi'],
  shuangwugong: ['pet/minghan-xuanbing', 'pet/shuangwugong-jibing-sui'],
  ziwenxie: ['pet/ziwen-dujing', 'pet/xiuluo-dusu'],
  xiaobai: ['pet/baiyu-baoshi', 'pet/tunbao-jinghe'],
});

export default PET_ITEMS;
