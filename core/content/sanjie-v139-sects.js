// v139：三界門派擴編 65 → 111 派（人 +8＝34／靈 +16＝38／仙 +22＝39）、
// 模擬玩家 237 → 624 人（人 168／靈 222／仙 234，單派嚴格 4–6 人 <= 6）。
// 嚴格遵守原著功法分類鐵律與 UAT-S01（每派掌門傳授之特殊功法主分類 cats[0] 必對應基本功，且零空殼、零死招）。
import { FAMILIES } from '../realms.js';

function mkPerform(name, mult = 1.85, cost = 45, cd = 3, msg = '$N催動「{name}」，靈光貫日直襲$n！') {
  return {
    name, minLevel: 20, mult, cost, cd,
    msg: msg.replace('{name}', name),
    kind: 'damage',
  };
}

function mkSkill(id, name, cat, owner, desc, pfName, pfMult = 1.85, pfCost = 45, pfCd = 3) {
  let actions;
  if (cat === 'sword') {
    actions = [
      `$N手執$w運轉「${name}」，劍光如虹直取$n的$l！`,
      `$N催動手中$w施展「${name}」心訣，寒芒凝練掃向$n的$l！`,
      `$N身形一晃，$w化作「${name}」的「${pfName}」之勢刺向$n的$l！`,
    ];
  } else if (cat === 'blade') {
    actions = [
      `$N掌中$w一橫運轉「${name}」，凜冽刀罡劈向$n的$l！`,
      `$N身形急轉，$w劃出半弧施展「${name}」，銳利刀鋒斬向$n的$l！`,
      `$N沉喝一聲，$w挾「${name}」的「${pfName}」之勢當頭落向$n的$l！`,
    ];
  } else if (cat === 'whip') {
    actions = [
      `$N手腕輕抖，$w如靈蛇竄出，運轉「${name}」抽向$n的$l！`,
      `$N將手中$w盤轉成圈，施展「${name}」纏繞而上直取$n的$l！`,
      `$N叱喝一聲，$w帶著「${name}」的「${pfName}」破風捲向$n的$l！`,
    ];
  } else if (cat === 'staff') {
    actions = [
      `$N雙手握住$w一震，運轉「${name}」重影直砸$n的$l！`,
      `$N跨步進逼，$w橫掃而出，施展「${name}」沛然震向$n的$l！`,
      `$N長嘯一聲，$w夾帶「${name}」的「${pfName}」之威壓向$n的$l！`,
    ];
  } else if (cat === 'dodge') {
    actions = [
      `$N足踏「${name}」身形如電，倏忽逼近$n的$l！`,
      `$N施展「${name}」的「${pfName}」繞至側翼，順勢襲向$n的$l！`,
      `$N身法虛實難辨，「${name}」一晃切入反擊$n的$l！`,
    ];
  } else {
    actions = [
      `$N運轉「${name}」，周身靈光激盪化作「${pfName}」直取$n的$l！`,
      `$N催動「${name}」心訣，勁道凝練掃向$n的$l！`,
      `$N氣息一振，以「${name}」催發渾厚靈威壓向$n的$l！`,
    ];
  }
  return {
    id,
    def: {
      name,
      type: 'special',
      cats: cat === 'force' ? ['force'] : [cat, 'parry'],
      family: owner,
      owner,
      desc,
      ...(cat === 'force' ? { neiliMult: 1.25, regenMult: 1.2 } : {}),
      ...(cat === 'dodge' ? {
        dodgeMult: 1.2,
        dodgeMsgs: [
          `$n身形一晃，施展「${name}」的「${pfName}」化影閃避，避開了這一擊。`,
          `$n足尖點地，「${name}」令身姿如流風折影般掠出數丈。`,
          `$n氣息倏收，以「${name}」避實擊虛，令$N的招式盡數落空。`,
        ],
      } : {}),
      parryMsgs: [
        `$n運起「${name}」的護體餘勁，穩穩架開了$N這一擊。`,
        `$n靈光微閃，藉「${name}」將$N的來勢卸向一旁。`,
      ],
      performs: {
        [`${id}-pf`]: mkPerform(pfName, pfMult, pfCost, pfCd, `$N催動「${name}」，施展絕招「${pfName}」，威勢凌厲逼向$n的$l！`),
      },
      actions,
    },
  };
}

// 46 派完整定義：[id, name, realm, homeRoom, masterName, masterLv, cat, [forceTuple, mainTuple, dodgeTuple]]
// tuple: [skillKey, skillName, cat, performName]
export const V139_NEW_SECT_DEFS = Object.freeze([
  // ── 人界 +8 (26 → 34) ──
  ['rj-qingxu', '清虛門', 'renjie', 'w-renjie-yueguo/qingxu-taiji-hall', '浮雲道尊', 880, 'sword', [
    ['rj-qingxu-daojing', '清虛道經', 'force', '清虛守元'],
    ['rj-taiji-liangyi-jian', '太極兩儀劍法', 'sword', '兩儀歸元斬'],
    ['rj-qingxu-yunbu', '清虛步雲訣', 'dodge', '踏雲分影'],
  ]],
  ['rj-jujian', '巨劍門', 'renjie', 'w-renjie-yueguo/xuese-ring-hill', '巨劍狂尊', 680, 'sword', [
    ['rj-jujian-xinjing', '重鋒霸體經', 'force', '霸鋒凝元'],
    ['rj-jujian-zhongzhan', '玄鐵巨劍訣', 'sword', '崩嶽重劍斬'],
    ['rj-jujian-tafeng', '踏嶽沉身步', 'dodge', '震嶽回鋒'],
  ]],
  ['rj-tianque', '天闕堡', 'renjie', 'w-renjie-yueguo/xuese-outer-barrier', '天闕老堡主', 710, 'blade', [
    ['rj-tianque-kuangjing', '天闕狂罡經', 'force', '狂罡護體'],
    ['rj-tianque-kuangsha', '狂沙裂穹刀', 'blade', '黃沙斷闕'],
    ['rj-tianque-jiedun', '闕堡疾風遁', 'dodge', '飛沙掠影'],
  ]],
  ['rj-huadao', '化刀塢', 'renjie', 'w-renjie-yueguo/xuese-qiaoqian-glade', '化刀塢主', 650, 'blade', [
    ['rj-huadao-xinjue', '斷水化刀經', 'force', '化水歸刃'],
    ['rj-huadao-duanshui', '斷水血刃刀', 'blade', '裂浪追魂刃'],
    ['rj-huadao-shuidun', '波影疾行步', 'dodge', '涉波遁形'],
  ]],
  ['rj-yanjia', '燕家堡', 'renjie', 'w-renjie-yueguo/yanjia-treasure-hall', '燕如天', 560, 'spells', [
    ['rj-yanjia-lingjing', '燕氏培靈經', 'force', '燕氏聚靈'],
    ['rj-yanjia-leishu', '燕家玄火陣', 'spells', '玄火困龍'],
    ['rj-yanjia-yingbu', '靈溪掠影步', 'dodge', '溪煙輕遁'],
  ]],
  ['rj-tiansha', '天煞宗', 'renjie', 'w-renjie-modao/guiling-main-hall', '天煞老祖', 790, 'spells', [
    ['rj-tiansha-mojing', '天煞血元經', 'force', '煞氣沸騰'],
    ['rj-tiansha-moshu', '天煞噬魂術', 'spells', '血煞鎖魂'],
    ['rj-tiansha-xuedun', '血霧裂空遁', 'dodge', '化煞無痕'],
    ['rj-tiansha-xuedao', '天煞斷脈刀', 'blade', '煞刃穿胸'],
  ]],
  ['rj-tuwu', '突兀人聖殿', 'renjie', 'w-renjie-dajin/tianlan-inner-court', '突兀大長老', 920, 'spells', [
    ['rj-tuwu-shengjing', '天瀾聖元經', 'force', '聖獸賜力'],
    ['rj-tuwu-shengshu', '天瀾鎮魂印', 'spells', '聖光降魔印'],
    ['rj-tuwu-fengdun', '草原逐風遁', 'dodge', '御嵐奔襲'],
    ['rj-tuwu-shengzhang', '天瀾聖火杖', 'staff', '聖火點空'],
  ]],
  ['rj-yejia-mortal', '大晉葉家', 'renjie', 'w-renjie-dajin/dajin-capital', '葉天穹', 960, 'spells', [
    ['rj-yejia-xinjing', '葉家天罡經', 'force', '天罡護脈'],
    ['rj-yejia-zhenfa', '葉氏八門陣', 'spells', '八門鎖靈'],
    ['rj-yejia-xingbu', '星斗乾坤步', 'dodge', '移星換步'],
    ['rj-yejia-tiangang-jian', '天罡七星劍', 'sword', '天罡貫斗'],
  ]],

  // ── 靈界 +16 (22 → 38) ──
  ['lj-qinglong', '七靈島・青龍宮', 'lingjie', 'w-lingjie-tianyuan/shengdao-pier', '青龍宮主', 1620, 'spells', [
    ['lj-qinglong-jing', '青龍禦海經', 'force', '滄瀾龍元'],
    ['lj-qinglong-shu', '青龍驚雷術', 'spells', '碧海青龍雷'],
    ['lj-qinglong-dun', '潛龍踏波遁', 'dodge', '乘濤隱龍'],
  ]],
  ['lj-longjia', '隴家（真靈世家）', 'lingjie', 'w-lingjie-tianyuan/tianyuan-elder-hall', '隴東老祖', 1720, 'spells', [
    ['lj-longjia-jing', '真龍血脈經', 'force', '龍魂覺醒'],
    ['lj-longjia-yin', '天龍真元印', 'spells', '五爪覆天印'],
    ['lj-longjia-dun', '翔龍破虛遁', 'dodge', '化龍瞬閃'],
    ['lj-longjia-zhenlong-jian', '真龍玄金劍', 'sword', '龍嘯劍虹'],
  ]],
  ['lj-yejia-lj', '靈界葉家', 'lingjie', 'w-lingjie-tianyuan/tianyuan-yeying-garden', '葉家大長老', 1480, 'spells', [
    ['lj-yejia-jing', '靈界葉氏經', 'force', '靈脈通玄'],
    ['lj-yejia-zhen', '葉家千機陣', 'spells', '千機封靈陣'],
    ['lj-yejia-dun', '雲鶴流風遁', 'dodge', '流風化羽'],
  ]],
  ['lj-tianying', '天鷹城・天鷹衛', 'lingjie', 'w-lingjie-feiling/feiling-sacred-city', '天鷹統領', 1420, 'sword', [
    ['lj-tianying-jing', '天鷹破霄經', 'force', '鷹揚聚氣'],
    ['lj-tianying-jian', '銳金鷹翼劍', 'sword', '穿雲鷹擊'],
    ['lj-tianying-dun', '裂空鷹翼遁', 'dodge', '扶風鷹影'],
  ]],
  ['lj-diyuan-demon', '地淵妖王殿', 'lingjie', 'w-lingjie-diyuan/diyuan-yaowang-side-hall', '地淵玄妖尊', 1650, 'unarmed', [
    ['lj-diyuan-yaojing', '地淵玄陰經', 'force', '地煞凝元'],
    ['lj-diyuan-zhua', '九幽裂淵爪', 'unarmed', '碎淵魔爪'],
    ['lj-diyuan-dun', '地行冥影遁', 'dodge', '沉淵匿息'],
    ['lj-diyuan-xuanzhang', '地淵玄魔杖', 'staff', '玄煞點地'],
  ]],
  ['lj-jiaochi', '角蚩族', 'lingjie', 'w-lingjie-fengyuan-clans/jiaochi-totem-hall', '角蚩大祭司', 1680, 'spells', [
    ['lj-jiaochi-jing', '角蚩戰圖經', 'force', '蠻紋沸血'],
    ['lj-jiaochi-shu', '萬蚩蝕魂陣', 'spells', '蝕天骨雨'],
    ['lj-jiaochi-dun', '海蚩踏浪遁', 'dodge', '暗湧潛行'],
    ['lj-jiaochi-haisuo-bian', '角蚩瀚海鞭', 'whip', '潮汐裂鞭'],
  ]],
  ['lj-haiwang', '海王族', 'lingjie', 'w-lingjie-fengyuan-clans/jiaochi-coral-hall', '海王星主', 1580, 'spells', [
    ['lj-haiwang-jing', '重海淵靈經', 'force', '重水護身'],
    ['lj-haiwang-shu', '狂濤壓天術', 'spells', '淵海覆浪'],
    ['lj-haiwang-dun', '碧瀾瞬波遁', 'dodge', '化浪避鋒'],
    ['lj-haiwang-dinghai-gun', '海王覆海棍', 'staff', '重水壓浪'],
  ]],
  ['lj-yecha', '夜叉族', 'lingjie', 'w-lingjie-fengyuan-clans/yecha-ghost-palace', '夜叉鬼帥', 1640, 'unarmed', [
    ['lj-yecha-jing', '夜叉玄煞經', 'force', '修羅骨甲'],
    ['lj-yecha-quan', '夜叉撼地拳', 'unarmed', '鎮鬼崩天'],
    ['lj-yecha-dun', '鬼風瞬翼遁', 'dodge', '冥翼折影'],
    ['lj-yecha-guizhang', '夜叉攝冥杖', 'staff', '鬼杖敲魂'],
  ]],
  ['lj-muzu', '木族', 'lingjie', 'w-lingjie-lingzu/muzu-tree-heart', '木族長老王', 1600, 'spells', [
    ['lj-muzu-jing', '乙木長生經', 'force', '萬木生息'],
    ['lj-muzu-shu', '靈藤絞殺陣', 'spells', '青木纏穹'],
    ['lj-muzu-dun', '木影寄形遁', 'dodge', '化木藏身'],
    ['lj-muzu-shenmu-bian', '乙木纏星鞭', 'whip', '長生藤網'],
  ]],
  ['lj-yingzu', '影族', 'lingjie', 'w-lingjie-fengyuan-clans/yingzu-shadow-pavilion', '影族玄君', 1660, 'dodge', [
    ['lj-yingzu-jing', '幽影凝虛經', 'force', '無影心源'],
    ['lj-yingzu-shu', '萬影鎖魂術', 'spells', '闇幕噬心'],
    ['lj-yingzu-dun', '虛影無相遁', 'dodge', '疊影瞬殺'],
    ['lj-yingzu-anying-jian', '幽影無痕劍', 'sword', '暗影穿心'],
  ]],
  ['lj-xiuluozhu', '修羅蛛族', 'lingjie', 'w-lingjie-xuetian/xiuluo-spider-nest', '修羅蛛母皇', 1590, 'spells', [
    ['lj-xiuluozhu-jing', '修羅織天經', 'force', '空間絲脈'],
    ['lj-xiuluozhu-shu', '空間毒網術', 'spells', '天羅蛛網'],
    ['lj-xiuluozhu-dun', '裂絲空間遁', 'dodge', '裂絲瞬影'],
    ['lj-xiuluozhu-dusibian', '修羅毒絲鞭', 'whip', '空間絲抽'],
  ]],
  ['lj-jumo', '巨魔族', 'lingjie', 'w-lingjie-xuetian/blood-sea-coast', '巨魔尊主', 1630, 'unarmed', [
    ['lj-jumo-jing', '巨魔搬山經', 'force', '泰山魔軀'],
    ['lj-jumo-quan', '裂嶽魔拳', 'unarmed', '崩星巨魔擊'],
    ['lj-jumo-dun', '震地狂衝步', 'dodge', '巨步踏雷'],
    ['lj-jumo-kaitian-dao', '巨魔開天刀', 'blade', '巨力開山'],
  ]],
  ['lj-chirong', '赤融族', 'lingjie', 'w-lingjie-xuetian/chirong-volcano', '赤融炎尊', 1540, 'spells', [
    ['lj-chirong-jing', '赤融熔心經', 'force', '地火金身'],
    ['lj-chirong-shu', '赤融爆炎術', 'spells', '焚天熔柱'],
    ['lj-chirong-dun', '流火赤光遁', 'dodge', '火流星痕'],
    ['lj-chirong-yandao', '赤融焚天刀', 'blade', '熔刃焚城'],
  ]],
  ['lj-fuyou', '蜉蝣族', 'lingjie', 'w-lingjie-wilds/bahuang-foothills', '蜉蝣蟲母', 1610, 'spells', [
    ['lj-fuyou-jing', '蜉蝣千化經', 'force', '群蟲合氣'],
    ['lj-fuyou-shu', '噬靈蟲潮術', 'spells', '飛蝗遮天'],
    ['lj-fuyou-dun', '幻翼輕煙遁', 'dodge', '散羽化虛'],
  ]],
  ['lj-liuji-hall', '六極聖祖殿', 'lingjie', 'w-lingjie-mojie/yuanyan-domain', '六極大護法', 1860, 'spells', [
    ['lj-liuji-jing', '六極真聖經', 'force', '六慾歸魔'],
    ['lj-liuji-shu', '六極封天陣', 'spells', '聖魔鎖域'],
    ['lj-liuji-dun', '魔極瞬影遁', 'dodge', '破界魔影'],
  ]],
  ['lj-xueguang-minggu', '血光瞑骨聖殿', 'lingjie', 'w-lingjie-mojie/nirvana-palace', '瞑骨聖衛', 1840, 'spells', [
    ['lj-xueguang-jing', '瞑骨血光經', 'force', '骸骨重鑄'],
    ['lj-xueguang-shu', '血光煉獄陣', 'spells', '冥骨血雨'],
    ['lj-xueguang-dun', '血影折骨遁', 'dodge', '骸影歸虛'],
    ['lj-xueguang-modao', '血光斷骨刀', 'blade', '血芒削骨'],
  ]],

  // ── 仙界 +22 (17 → 39) ──
  ['xian-beihan-palace', '北寒仙宮', 'xianjie', 'w-xianjie-beihan/beihan-palace-outer', '北寒仙宮大長老', 3250, 'spells', [
    ['xj-beihan-jing', '北寒玄天經', 'force', '太陰仙元'],
    ['xj-beihan-shu', '北寒冰晶陣', 'spells', '永凍仙域'],
    ['xj-beihan-dun', '霜風御雪遁', 'dodge', '折冰幻影'],
    ['xj-beihan-xuanbing-jian', '北寒太陰劍', 'sword', '太陰霜鋒'],
  ]],
  ['xian-heishan-palace', '黑山仙宮', 'xianjie', 'w-xianjie-heishan/heishan-city', '黑山老仙尊', 3320, 'spells', [
    ['xj-heishan-jing', '黑山重嶽經', 'force', '重巒鎮元'],
    ['xj-heishan-shu', '玄嶽鎮仙印', 'spells', '萬仞壓空'],
    ['xj-heishan-dun', '山嵐無相步', 'dodge', '穿嵐折影'],
    ['xj-heishan-yuegun', '黑山重嶽棍', 'staff', '重嶽壓城'],
  ]],
  ['xian-qinghu', '青狐族', 'xianjie', 'w-xianjie-linghuan/qinghu-moon-forest', '青狐大祭司', 2680, 'spells', [
    ['xj-qinghu-jing', '青狐幻月經', 'force', '狐尾聚元'],
    ['xj-qinghu-shu', '青丘迷魂曲', 'spells', '千幻月華'],
    ['xj-qinghu-dun', '靈狐踏月遁', 'dodge', '九折狐影'],
    ['xj-qinghu-lingwei-bian', '青丘九尾鞭', 'whip', '狐影飛練'],
  ]],
  ['xian-baizao-xj', '仙界百造山', 'xianjie', 'w-xianjie-linghuan/luopo-valley', '百造天傀師', 2560, 'spells', [
    ['xj-baizao-jing', '天傀御神經', 'force', '神識驅傀'],
    ['xj-baizao-shu', '萬傀雷火陣', 'spells', '天傀轟天陣'],
    ['xj-baizao-dun', '飛傀機巧遁', 'dodge', '機關折步'],
  ]],
  ['xian-taisui-palace', '太歲仙府', 'xianjie', 'w-xianjie-taisui/wankui-corridor', '太歲守府道尊', 3480, 'spells', [
    ['xj-taisui-jing', '太歲時光經', 'force', '歲月凝晶'],
    ['xj-taisui-shu', '太歲輪轉陣', 'spells', '歲月逆轉輪'],
    ['xj-taisui-dun', '一瞬千年遁', 'dodge', '一念千年'],
  ]],
  ['xian-manhuang-royal', '蠻荒真靈王族', 'xianjie', 'w-xianjie-manhuang/dahuang-ancestral-square', '蠻荒靈王尊', 3560, 'unarmed', [
    ['xj-mhroyal-jing', '八荒真靈經', 'force', '萬獸王血'],
    ['xj-mhroyal-quan', '真靈碎星拳', 'unarmed', '崩荒王拳'],
    ['xj-mhroyal-dun', '逐日踏荒步', 'dodge', '瞬越八荒'],
    ['xj-manhuang-wanggun', '真靈破天棍', 'staff', '王血震嶽'],
  ]],
  ['xian-tiangui', '天鬼宗', 'xianjie', 'w-xianjie-huijie/youluo-secret-hall', '天鬼玄祖', 3640, 'spells', [
    ['xj-tiangui-jing', '九幽天鬼經', 'force', '鬼元淬魂'],
    ['xj-tiangui-shu', '百鬼噬天術', 'spells', '天鬼哀嚎陣'],
    ['xj-tiangui-dun', '幽冥鬼霧遁', 'dodge', '散魂穿影'],
    ['xj-tiangui-yinhun-bian', '天鬼攝魄鞭', 'whip', '百鬼抽魂'],
  ]],
  ['xian-linghuan-sect', '靈寰仙宗', 'xianjie', 'w-xianjie-linghuan/luopo-old-road', '靈寰掌院', 2380, 'sword', [
    ['xj-linghuan-jing', '靈寰太清經', 'force', '太清匯元'],
    ['xj-linghuan-jian', '靈寰破雲劍', 'sword', '流虹貫寰'],
    ['xj-linghuan-dun', '乘風御鶴遁', 'dodge', '雲梯飛渡'],
  ]],
  ['xian-mozhu-domain', '魔主聖域', 'xianjie', 'w-xianjie-moyu/shijia-ancestor-hall', '魔主護聖尊', 4180, 'spells', [
    ['xj-mozhu-jing', '無上魔主經', 'force', '聖魔歸一'],
    ['xj-mozhu-shu', '萬魔朝宗陣', 'spells', '覆世魔印'],
    ['xj-mozhu-dun', '虛空魔域遁', 'dodge', '魔念瞬跨'],
    ['xj-mozhu-shengdao', '聖魔斷界刀', 'blade', '魔域裂刃'],
  ]],
  ['xian-jiuyou-domain', '九幽域', 'xianjie', 'w-xianjie-huijie/jiuyou-marsh-deep', '九幽冥尊', 3820, 'spells', [
    ['xj-jiuyou-jing', '九幽冥澤經', 'force', '冥水凝體'],
    ['xj-jiuyou-shu', '九幽蝕骨霧', 'spells', '澤國吞星'],
    ['xj-jiuyou-dun', '沉澤化淵遁', 'dodge', '潛幽無跡'],
    ['xj-jiuyou-shagu-bian', '九幽冥骨鞭', 'whip', '冥骨抽空'],
  ]],
  ['xian-xiuluo-city', '修羅城', 'xianjie', 'w-xianjie-huijie/youluo-secret-hall', '修羅城副主', 3580, 'blade', [
    ['xj-xiuluo-jing', '修羅戰血經', 'force', '修羅血湧'],
    ['xj-xiuluo-dao', '修羅血獄刀', 'blade', '血海斬天刃'],
    ['xj-xiuluo-dun', '血閃殺戮步', 'dodge', '血光折斬'],
  ]],
  ['xian-tianting-prison', '天庭仙獄監察使', 'xianjie', 'w-xianjie-zhongtu/jiancha-envoy-office', '仙獄首席使', 4020, 'spells', [
    ['xj-prison-jing', '監察律令經', 'force', '天庭敕令'],
    ['xj-prison-shu', '仙獄鎮魂鏈', 'spells', '天規封仙鏈'],
    ['xj-prison-dun', '巡天金光遁', 'dodge', '御律巡空'],
    ['xj-prison-suoxian-bian', '仙獄縛仙鞭', 'whip', '天條抽魂'],
  ]],
  ['xian-suiyue-tower', '歲月塔遺脈', 'xianjie', 'w-xianjie-taisui/wankui-corridor', '歲月塔主', 3520, 'spells', [
    ['xj-suiyue-jing', '歲月浮屠經', 'force', '光陰護塔'],
    ['xj-suiyue-shu', '浮屠時流陣', 'spells', '塔影鎖時'],
    ['xj-suiyue-dun', '時塵掠影遁', 'dodge', '踏隙行時'],
    ['xj-suiyue-futu-zhang', '浮屠鎮時杖', 'staff', '塔影壓時'],
  ]],
  ['xian-wusheng-sword', '無生劍宗', 'xianjie', 'w-xianjie-zhongtu/xianyu-avenue', '無生劍尊', 3760, 'sword', [
    ['xj-wusheng-jing', '無生寂滅經', 'force', '寂滅養劍'],
    ['xj-wusheng-jian', '無生斷道劍', 'sword', '一劍無生'],
    ['xj-wusheng-dun', '劍影歸寂遁', 'dodge', '御劍化虛'],
    ['xj-haoyue-jianjue', '皓月劍訣', 'sword', '大星河劍陣'],
  ]],
  ['xian-minghan-alliance', '冥寒探寶盟', 'xianjie', 'w-xianjie-minghan/minghan-sword-hall', '冥寒盟主', 3180, 'spells', [
    ['xj-minghan-jing', '冥寒尋寶經', 'force', '探秘凝識'],
    ['xj-minghan-shu', '破禁玄冰符', 'spells', '萬符破陣'],
    ['xj-minghan-dun', '穿禁流冰遁', 'dodge', '冰隙閃渡'],
  ]],
  ['xian-heiyou-market', '黑鼬暗市會', 'xianjie', 'w-xianjie-heifeng/heifengdao-smuggler-alley', '黑鼬總管', 2620, 'dodge', [
    ['xj-heiyou-jing', '暗市斂息經', 'force', '藏鋒隱脈'],
    ['xj-heiyou-shu', '暗市迷蹤符', 'spells', '迷蹤絕息'],
    ['xj-heiyou-dun', '黑鼬匿影步', 'dodge', '夜行遁跡'],
  ]],
  ['xian-sanxian-league', '散仙聯盟', 'xianjie', 'w-xianjie-heitu/heifeng-square', '散仙總盟老', 2840, 'spells', [
    ['xj-sanxian-jing', '混元散仙經', 'force', '百家匯元'],
    ['xj-sanxian-shu', '諸天萬法陣', 'spells', '萬法歸流'],
    ['xj-sanxian-dun', '逍遙遊天步', 'dodge', '散雲無定'],
  ]],
  ['xian-beiming-sea', '北冥歸墟海族', 'xianjie', 'w-xianjie-beiming/beiming-void-sea', '歸墟鯤王', 3940, 'spells', [
    ['xj-beiming-jing', '北冥歸墟經', 'force', '歸墟吞靈'],
    ['xj-beiming-shu', '星海歸墟漩', 'spells', '歸墟漩渦'],
    ['xj-beiming-dun', '鯤躍星海遁', 'dodge', '跨星破浪'],
    ['xj-beiming-kundao', '歸墟斬浪刀', 'blade', '鯤尾劈海'],
  ]],
  ['xian-guhuojin-guard', '古或今時間仙衛', 'xianjie', 'w-xianjie-tianting/time-origin-finale', '時間仙衛統帥', 4420, 'spells', [
    ['xj-guhuojin-jing', '大時光道經', 'force', '萬古歸真'],
    ['xj-guhuojin-shu', '歲月裁天術', 'spells', '時光剝離'],
    ['xj-guhuojin-dun', '光陰縮地遁', 'dodge', '光陰瞬移'],
  ]],
  ['xian-kongjian-daozu', '空間道祖一脈', 'xianjie', 'w-xianjie-zhongtu/zhongtu-teleport-city', '空間法尊', 4320, 'dodge', [
    ['xj-kongjian-jing', '太虛空間經', 'force', '界壁凝神'],
    ['xj-kongjian-shu', '虛空摺疊陣', 'spells', '虛空裂縫'],
    ['xj-kongjian-dun', '大挪移空間遁', 'dodge', '無距瞬折'],
    ['xj-kongjian-xukong-jian', '太虛裂界劍', 'sword', '虛空斬縫'],
  ]],
  ['xian-lunhui-branch', '輪迴六道分舵', 'xianjie', 'w-xianjie-lunhui/anti-tianting-tent', '六道分舵主', 4120, 'spells', [
    ['xj-lunhui-jing', '六道轉生經', 'force', '因果循環'],
    ['xj-lunhui-shu', '六道審判印', 'spells', '往生輪印'],
    ['xj-lunhui-dun', '輪迴折返步', 'dodge', '彼岸瞬至'],
  ]],
  ['xian-manhuang-altar', '蠻荒血祀大殿', 'xianjie', 'w-xianjie-manhuang/tianting-blood-sacrifice-node', '血祀大尊', 3680, 'spells', [
    ['xj-xuesi-jing', '蠻荒血祀經', 'force', '血圖祭元'],
    ['xj-xuesi-shu', '血祀焚天陣', 'spells', '血祭雷劫'],
    ['xj-xuesi-dun', '血霧踏空遁', 'dodge', '血虹掠天'],
    ['xj-manhuang-xuedao', '血祀屠靈刀', 'blade', '血祭開鋒'],
  ]],
]);

// 產生不與既有 NPC／模擬玩家撞名的唯一道號
const SURNAMES = ['秦', '沈', '陸', '顧', '謝', '裴', '晏', '賀', '宋', '蔣', '韓', '孟', '喬', '梁', '紀', '譚', '程', '傅', '邵', '黎', '尤', '葛', '鄒', '柏', '韋', '岑', '龐', '段', '嚴', '馮', '衛', '許', '樊', '屈', '祁', '簡', '陶', '薛', '盧', '夏'];
const GIVEN_M = ['衡', '遠', '澈', '修', '璟', '川', '嶽', '旻', '景', '昭', '霖', '墨', '嵐', '霄', '淵', '靖', '毅', '策', '朗', '寧', '昀', '謙', '珩', '澄', '曜', '翰', '廷', '羽', '銘', '旭'];
const GIVEN_F = ['清', '漪', '珩', '舒', '婉', '瑤', '汐', '寧', '薇', '嵐', '凝', '曦', '素', '羽', '霜', '瑾', '瑟', '菡', '菱', '霏', '玥', '璇', '音', '芷', '初', '靜', '影', '茗', '苓', '盈'];
const GIVEN_MID = ['雲', '玄', '青', '紫', '白', '星', '月', '風', '霜', '寒', '靈', '明', '景', '蒼', '幽', '逸', '清', '華', '昭', '辰'];

export function createUniqueSimNameGenerator(reserved = new Set()) {
  const used = new Set(reserved);
  let cursor = 0;
  return function nextName(gender = 'male') {
    const pool = gender === 'female' ? GIVEN_F : GIVEN_M;
    while (cursor < 100000) {
      const idx = cursor++;
      const s = SURNAMES[idx % SURNAMES.length];
      const m = GIVEN_MID[Math.floor(idx / SURNAMES.length) % GIVEN_MID.length];
      const g = pool[Math.floor(idx / (SURNAMES.length * 3)) % pool.length];
      const cand = `${s}${m}${g}`;
      if (used.has(cand)) continue;
      let hit = false;
      for (const r of used) {
        if (r.length >= 2 && (cand.includes(r) || r.includes(cand))) { hit = true; break; }
      }
      if (!hit) { used.add(cand); return cand; }
    }
    return `散修甲${cursor++}`;
  };
}

// 掌門 protoId：<zone>/<sect>-master（畫面連結用斜線後的本地名）。
export const v139MasterId = (sectId, homeRoom) => `${String(homeRoom).split('/')[0]}/${sectId}-master`;

// 舊存檔裡沒有區域前綴的掌門 id → 新 id。
export const V139_MASTER_ID_MIGRATION = Object.freeze(Object.fromEntries(
  V139_NEW_SECT_DEFS.map((d) => [`${d[0]}-master`, v139MasterId(d[0], d[3])]),
));

export function buildV139Skills() {
  const skills = {};
  for (const [sectId, , realm, , , , , tuples] of V139_NEW_SECT_DEFS) {
    const mult = realm === 'xianjie' ? 2.4 : realm === 'lingjie' ? 2.1 : 1.85;
    for (const [skId, skName, cat, pfName] of tuples) {
      if (skills[skId]) continue;
      skills[skId] = mkSkill(
        skId, skName, cat, sectId,
        `${skName}，為本宗正統${cat === 'force' ? '心法' : cat === 'dodge' ? '遁術' : cat === 'spells' ? '法術陣道' : '兵器絕學'}。`,
        pfName,
        mult,
      ).def;
    }
  }
  return skills;
}

export function installV139Sects(w) {
  if (!w) return { sects: 0, skills: 0, masters: 0 };
  const skills = w.content?.skills || (w.content.skills = {});
  const addedSkills = buildV139Skills();
  let skCount = 0;
  for (const [id, def] of Object.entries(addedSkills)) {
    if (!skills[id]) { skills[id] = def; skCount++; }
  }
  let mCount = 0;
  for (const [sectId, sectName, realm, homeRoom, masterName, masterLv, cat, tuples] of V139_NEW_SECT_DEFS) {
    const room = w.room(homeRoom);
    if (!room) throw new Error(`v139：${sectName}掌門的房間不存在：${homeRoom}`);
    const fTuple = tuples.find((t) => t[2] === 'force');
    const worldLabel = realm === 'xianjie' ? '凡人修仙傳・仙界篇' : realm === 'renjie' ? '凡人修仙傳・人界篇' : '凡人修仙傳・靈界篇';
    const masterId = v139MasterId(sectId, homeRoom);
    if (!FAMILIES[sectId]) {
      FAMILIES[sectId] = {
        name: sectName,
        world: worldLabel,
        home: room.id,
        master: masterId,
        force: fTuple ? fTuple[0] : 'force',
        ranks: realm === 'xianjie'
          ? ['記名仙童', '外門仙衛', '內門執事', '真傳仙使', '仙域長老', '仙宮首座']
          : realm === 'lingjie'
            ? ['記名弟子', '外門弟子', '內門執事', '真傳弟子', '巡山長老', '首席長老']
            : ['記名弟子', '外門弟子', '外門執事', '內門弟子', '真傳弟子', '護法長老'],
        v139: true,
        ...(realm === 'renjie' ? { renjie: true } : realm === 'xianjie' ? { xianjie: true } : { lingjie: true }),
      };
    } else if (FAMILIES[sectId].v139) {
      FAMILIES[sectId].world = worldLabel;
      FAMILIES[sectId].home = room.id;
      FAMILIES[sectId].master = masterId;
    }
    if (w.protos.has(masterId)) continue;
    const teaches = { force: masterLv, dodge: masterLv, parry: masterLv, [cat]: masterLv };
    const pSkills = { force: masterLv, dodge: masterLv, parry: masterLv, [cat]: masterLv };
    const enable = { force: 'force', dodge: 'dodge', parry: cat, [cat]: cat };
    for (const [skId, , skCat] of tuples) {
      teaches[skId] = masterLv;
      pSkills[skId] = masterLv;
      if (!teaches[skCat]) teaches[skCat] = masterLv;
      if (!pSkills[skCat]) pSkills[skCat] = masterLv;
      if (skCat === 'force') enable.force = skId;
      else if (skCat === 'dodge') enable.dodge = skId;
      else if (skCat === cat) enable[cat] = skId;
    }
    const proto = {
      id: masterId, zone: room.zone, kind: 'npc',
      name: masterName, title: `${sectName}掌門`,
      ids: [masterName, `${sectId}-master`, sectName],
      gender: 'male', level: masterLv,
      flags: ['nosave', 'friendly'],
      ...(realm === 'renjie' ? { _renjie: true } : realm === 'xianjie' ? { _xianjie: true } : { _lingjie: true }),
      skills: pSkills, enable,
      master: { family: sectId, rank: 1, teaches, minLevel: realm === 'xianjie' ? 2027 : realm === 'lingjie' ? 666 : 1 },
      abilities: tuples.map((t) => ({ name: t[3], desc: `${sectName}《${t[1]}》絕技` })),
      attackMsgs: [
        `$N運轉${sectName}《${tuples[0]?.[1] || '心法'}》，磅礴靈壓直逼$n！`,
        `$N袖袍一拂，${sectName}秘術化作寒芒斬向$n的$l！`,
      ],
      drops: [],
      ask: {
        門派: `${sectName}乃${realm === 'xianjie' ? '仙界' : realm === 'lingjie' ? '靈界' : '人界'}正統傳承。`,
        功法: `本派傳授${tuples.map((t) => `《${t[1]}》`).join('、')}。`,
      },
      desc: `${sectName}之掌門【${masterName}】，坐鎮於${room.name}，傳授本宗正統道法。`,
    };
    w.protos.set(masterId, proto);
    room.spawns ||= [];
    if (!room.spawns.some((sp) => sp.id === masterId)) {
      room.spawns.push({ kind: 'npc', id: masterId, max: 1 });
      const live = w.clone(masterId);
      live.moveTo(room);
    }
    mCount++;
  }
  return { sects: V139_NEW_SECT_DEFS.length, skills: skCount, masters: mCount };
}
