// S-05：靈寵裝備與化形素材的來源。
// 素材：固定地點 gather 必得（每處 10 分鐘一次）；裝備：主題相符的首領掉落 10–12%。
export const PET_GATHER_ROOMS = Object.freeze({
  'w-xianjie-jinyuan/xiaojinyuan-core-vein': 'pet/wannian-chiyan-guo',
  // 太陽精火核兼為化形素材，除首領掉落外也要有確定來源（百造山火脈）。
  'w-xianjie-linghuan/baizao-tiankui-cave': 'pet/taiyang-jinghuo-he',
  'w-xianjie-jilin/daxu-rift-entrance': 'pet/taiyi-jinjing',
  'w-xianjie-moyu/ten-thousand-puppet-array-terrace': 'pet/mobao-canpian',
  'w-xianjie-huijie/huijie-yinyang-rift': 'pet/gaojie-yinhun',
  'w-xianjie-huijie/xisha-source-spring': 'pet/huijie-shaqi',
  'w-xianjie-minghan/coldmarrow-corridor': 'pet/minghan-xuanbing',
  'w-xianjie-jilin/xuansha-crystal-vein': 'pet/shuangwugong-jibing-sui',
  'w-lingjie-diyuan/diyuan-lair': 'pet/ziwen-dujing',
  'w-lingjie-diyuan/diyuan-yinling-hall': 'pet/xiuluo-dusu',
  'w-xianjie-jinyuan/palace-treasure-pavilion': 'pet/baiyu-baoshi',
  'w-xianjie-taisui/taisui-puppet-hall': 'pet/tunbao-jinghe',
});

export const PET_BOSS_DROPS = Object.freeze({
  // 精炎火鳥／精炎童子（火）
  'w-lingjie-xuetian/chirong-volcano-spirit': ['pet/qiyan-huoyu-shan'],
  'w-lingjie-mojie/huangliang-shiling': ['pet/xuantian-huoyuyi'],
  'w-lingjie-fengyuan-clans/jiaochi-sea-king': ['pet/shiji-huo-jiao-neidan'],
  'w-lingjie-wilds/tianlang-ancient-wolf': ['pet/baishou-qiyue-huan'],
  'w-xianjie-heitu/chirong': ['pet/chiyang-huojian-qiang'],
  'w-xianjie-manhuang/jinyuanzi': ['pet/taiyang-zhenhuo-nishang'],
  'w-xianjie-manhuang/chilong': ['pet/taiyang-jinghuo-he'],
  'w-xianjie-moyu/ekuai': ['pet/wankui-xianhe-linghuan'],
  // 噬金蟲王／金童（金）
  'w-lingjie-mortal/medicine-valley-python': ['pet/shijin-chihuan'],
  'w-lingjie-mortal/lingkuang-shikui': ['pet/wanzhong-jinke-jia'],
  'w-lingjie-tianyuan/minghe-beast': ['pet/minghe-yinhe'],
  'w-lingjie-fengyuan-clans/mengluo-shuyao': ['pet/lingchong-wenyangnang'],
  'w-xianjie-minghan/taiyi-shijinxian': ['pet/shijin-jinya-lun'],
  'w-xianjie-taisui/qulin': ['pet/jintong-jinke-jia'],
  'w-xianjie-taisui/yingu': ['pet/taiyi-tunshi-daohe'],
  'w-xianjie-manhuang/miluo': ['pet/dahuang-zhenling-xuemaifu'],
  // 啼魂獸／刑獸啼魂（魂）
  'w-lingjie-xuetian/blood-abyss-fiend': ['pet/tihun-shihun-zhua'],
  'w-lingjie-fengyuan-clans/yecha-ghost-general': ['pet/hunyu-hugang'],
  'w-lingjie-diyuan/diyuan-yinsha-king': ['pet/tihun-yinhun-neidan'],
  'w-lingjie-guanghan/ancient-star-mirror-remnant': ['pet/xinghun-qiyue-huan'],
  'w-xianjie-huijie/youluo': ['pet/xing-shou-shihun-zhua'],
  'w-xianjie-huijie/huajing': ['pet/xingshou-zhenhun-kai'],
  'w-xianjie-huijie/xishatianzun': ['pet/jiuyou-yinsha-he'],
  'w-xianjie-lunhui/wuyang': ['pet/liudao-huhun-pei'],
  // 六翼霜蚣／冰魄六翼蚣（冰）
  'w-lingjie-tianyuan/ice-phoenix-echo': ['pet/bingpo-chiyi-ren'],
  'w-lingjie-wilds/xuanwu-ice-guardian': ['pet/xuanbing-lin-jia'],
  'w-lingjie-leiming/guanghan-canling': ['pet/hansui-binghe'],
  'w-lingjie-fengyuan-clans/muzu-ancient-ent': ['pet/lingshou-wenyang-huan'],
  'w-xianjie-beihan/xueying': ['pet/xuanbing-wuyi-ren'],
  'w-xianjie-minghan/chilian-immortal': ['pet/xuansha-bingjing-jia'],
  'w-xianjie-beihan/yunni': ['pet/xuansha-jibing-sui-he'],
  'w-xianjie-beihan/baishuyuan': ['pet/hansui-linghuan'],
  // 飛天紫紋蠍／紫紋蠍皇（毒）
  'w-lingjie-tianyuan/qingmu-yaowang': ['pet/ziwen-duwei-zhen'],
  'w-lingjie-tianyuan/liuzu-yaowang': ['pet/ziwen-linjia'],
  'w-lingjie-tianyuan/dixue-laoguai': ['pet/ziwen-dudan'],
  'w-lingjie-diyuan/yinjia-xuangui-king-guard': ['pet/ziwen-qiyue-huan'],
  'w-xianjie-beihan/huyan': ['pet/xiehuang-duwei-qiang'],
  'w-xianjie-beihan/xiongshan': ['pet/xiehuang-zijia'],
  'w-xianjie-heifeng/gongshuhong': ['pet/xiehuang-duhe'],
  'w-xianjie-heifeng/xuehan': ['pet/xiehuang-linghuan'],
  // 白玉貔貅・小白／吞寶真靈小白（吞寶）
  'w-lingjie-tianyuan/huangyuan-zi': ['pet/pixiu-jinya'],
  'w-lingjie-tianyuan/bumie-tianzun': ['pet/pixiu-yulin'],
  'w-lingjie-tianyuan/sanquan-daoren': ['pet/pixiu-jucai-he'],
  'w-lingjie-fengyuan-clans/muzu-zuzhu': ['pet/pixiu-linghuan'],
  'w-xianjie-beihan/luoqinghai': ['pet/tunbao-xianling-lun'],
  'w-xianjie-beihan/fuling-laozu': ['pet/tunbao-baiyu-kai'],
  'w-xianjie-beihan/ouyang-kuishan': ['pet/tunbao-daohe'],
  'w-xianjie-heifeng/gujie-huashen': ['pet/tunbao-qiyue-pei'],
});

export function applySanjiePetSources(w) {
  const stats = { drops: 0, gather: 0, missing: [] };
  for (const [roomId, item] of Object.entries(PET_GATHER_ROOMS)) {
    const room = w.room(roomId);
    if (!room || !w.protos.has(item)) { stats.missing.push(roomId); continue; }
    room.gatherItem = item;
    stats.gather++;
  }
  for (const [npcId, items] of Object.entries(PET_BOSS_DROPS)) {
    const proto = w.protos.get(npcId);
    if (!proto) { stats.missing.push(npcId); continue; }
    const chance = proto.level >= 3000 ? 0.12 : 0.1;
    const drops = [...(proto.drops || [])];
    for (const item of items) {
      if (!w.protos.has(item)) { stats.missing.push(item); continue; }
      if (!drops.some((d) => d.item === item)) drops.push({ item, chance });
      stats.drops++;
    }
    proto.drops = drops;
  }
  return stats;
}
