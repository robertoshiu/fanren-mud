// 輕功與招架的進階功夫歸納。
// 1) 本質是護體／身法、卻歸在術法或拳腳的功夫，改列招架／輕功為主類別（原類別保留為第二類別，已學會的人用法不變）。
// 2) 每個師門都要有一門進階輕功與一門進階招架；缺的在此補上，由本派師父傳授。
export const RECLASSIFY = Object.freeze({
  'hualing-tianmu': 'parry', // 化靈天幕
  'jingyuan-dun': 'parry', // 晶源盾
  'bahuang-zhenling-shou': 'parry', // 八荒真靈守印
  'rj-jingbing-dun': 'parry', // 晶冰盾
  'rj-chongjia-shu': 'parry', // 蟲甲術
  'rj-xueluo-zhao': 'parry', // 血羅罩
  'jingang-bumie-ti': 'parry', // 金剛不滅體
  'rj-xiangjia-gong': 'parry', // 象甲功
  'xuancheng-xuesha-dun': 'parry', // 玄城血煞盾
  'tianhu-huanyue-wu': 'dodge', // 天狐幻月舞
});

// 既有但沒有師父在教的功夫，交給本派傳授。
export const ADOPT = Object.freeze({ 'lj-zhenling': ['bahuang-zhenling-shou'] });

// 師門 ｜ 身法名/絕招 ｜ 護體名/絕招。「-」表示該派已有，不另加。
const TABLE = `
lj-tianyuan-outer|-|外門玄甲功/玄甲凝身
lj-dayan|分神幻身步/一念分形|衍神守心訣/神念結壁
lj-tianmo|天魔影遁身/魔影分身|天魔護體煞罡/煞罡覆體
lj-taiyi|太一雲蹤步/雲蹤無定|太一混元罩/混元一氣
lj-xiaoji|踏雪無痕訣/雪落無聲|玄冰凝甲功/冰甲護身
lj-qingmingwei|青冥巡天步/巡天掠影|青冥玄甲陣/衛戍如山
lj-baizao|千機遊絲步/遊絲牽引|百造機關甲/機甲合扣
lj-shengdao|聖島凌波步/凌波渡海|長老護道罡/罡幕四合
lj-tianling|靈禽展翼步/振翅而起|妖靈化甲訣/鱗羽成甲
lj-wanyaogu|百獸奔行訣/豹躍鷹旋|萬妖鱗甲功/鱗甲倒豎
lj-wuguang|五光掠影步/五色流光|孔雀屏光訣/開屏蔽日
lj-juyuan|靈猿攀空步/猿臂掛雲|-
lj-tianpeng|-|鵬羽護身訣/翎羽合抱
lj-tianlei|雷閃遊身步/電光一閃|紫霄雷甲功/雷甲轟鳴
lj-xuegumen|-|血骨玄甲功/骨甲叢生
lj-tianyun|晶影折光步/折光換位|-
lj-linghuang|靈皇御風步/御風而行|-
lj-hualingge|-|化靈五行盾/五行輪護
lj-zhenling|真靈踏嶽步/踏嶽越谷|-
lj-shenshi|神遊物外步/心到身到|識海玄壁訣/神識成壁
lj-niepan|涅槃火羽身/浴火掠空|梵聖金身訣/金身不動
lj-qingyuan|-|青元劍盾訣/劍盾輪轉
rj-qixuan|-|-
rj-huangfeng|黃楓御風訣/御風踏葉|黃楓金光罩/厚土金光
rj-yanyue|掩月凌虛步/月影凌虛|素月清輝罩/清輝如水
rj-lingshou|靈獸逐電步/逐電追風|御獸玄甲訣/靈獸護主
rj-fujia|血影穿林步/穿林無聲|元武血盾訣/血盾翻湧
rj-luoyun|-|雲幕護身訣/層雲疊嶂
rj-gujian|一葦劍步/人隨劍走|古劍守拙式/守拙藏鋒
rj-baishou|百巧挪身訣/機變百出|百巧鎖甲術/連環鎖扣
rj-huayi|化意迷蹤步/意隨形轉|化意玄靈甲/柔意卸鋒
rj-hehuan|銷魂蓮步/步步生蓮|顛鳳柔勁訣/以柔卸剛
rj-guiling|-|血靈護體煞/血煞成障
rj-moyan|焰影遊身步/焰影重重|真火護體訣/焰牆騰起
rj-yuling|靈蟲翼步/振翅低掠|-
rj-taizhen|太真登雲步/步步登雲|純陽金光罩/金光護頂
rj-tiandao|浩然逍遙步/逍遙自在|浩然金剛障/正氣守心
rj-mulan|草原踏風步/踏草無痕|-
rj-tianxing|星移斗轉步/星移影換|周天星甲訣/星輝成甲
rj-nixing|逆星幻身步/逆行換影|六極魔煞障/六極護身
rj-miaoyin|霓裳飛天步/霓裳迴舞|音障護身曲/音波成屏
rj-jiyin|陰風飄魂步/隨風飄蕩|極陰玄煞鎧/陰煞護心
rj-liefeng|-|風刃護身訣/風牆迴旋
rj-taiyi-mortal|太一清風步/清風拂面|太清玄光盾/玄光流轉
rj-yinluo|陰羅鬼影步/一步一影|-
rj-dayan|千絲傀儡步/牽絲換身|傀甲代身術/傀儡代受
rj-dajin-tianmo|天魔解影步/化影無形|大天魔鎧/魔鎧森然
rj-xiaoji|冰蓮踏雪步/足下生蓮|寒髓玄冰甲/玄冰凝壁
xian-jiuyuan|九元縮地步/一步九元|玄天寶光罩/寶光垂落
xian-zhulong|燭龍游天步/游龍回首|光陰護輪訣/真輪卸劫
xian-shengkui|牽絲傀行步/傀隨心動|聖傀金身甲/金身硬撼
xian-cangliu|流泉無定步/隨波流轉|玄冰壁立訣/壁立千尋
xian-fuling|伏凌踏月步/踏月而行|伏凌鎮嶽甲/嶽鎮淵停
xian-jinyuan|分光化影步/分光掠影|金罡仙甲訣/金罡護體
xian-xiaoyao|逍遙御雲步/御雲乘風|紫電流幕訣/電幕垂空
xian-dahuang|萬象奔雷步/蠻象踏地|真靈皮甲功/百靈護身
xian-tianhu|-|九尾纏護訣/九尾合圍
xian-zhenyan|一彈指步/彈指千里|時間守恆印/瞬息凝停
xian-wuchang|-|無常面障訣/虛實難辨
xian-lengyan|-|冷焰玄晶鎧/玄晶覆身
xian-shijia|銀罡瞬空步/空裂身移|銀罡空盾訣/空盾折鋒
xian-xuancheng|積鱗浮空步/踏空浮游|-
xian-hui|灰影虛行步/虛影穿行|虛合灰罡甲/灰罡吞勁
xian-lunhui|六道迷蹤步/輪迴無跡|輪迴護身輪/法輪常轉
xian-tianting|天闕凌霄步/凌霄直上|天庭律令盾/律令如山
rj-qingxu|-|清虛太極圈/圓轉卸力
rj-jujian|-|重劍橫岳式/橫劍如嶽
rj-tianque|-|天闕鐵壁功/銅牆鐵壁
rj-huadao|-|化刀流水幕/流水卸刃
rj-yanjia|-|燕家玄龜甲/龜甲靈紋
rj-tiansha|-|天煞血罡罩/血罡翻騰
rj-tuwu|-|聖獸皮盾訣/聖獸庇佑
rj-yejia-mortal|-|天罡北斗障/北斗拱衛
lj-qinglong|-|青龍盤身甲/青鱗層疊
lj-longjia|-|龍鱗護體訣/真龍逆鱗
lj-yejia-lj|-|千機玄光幕/千機變化
lj-tianying|-|鷹翎鐵衣功/鐵翎如刃
lj-diyuan-demon|-|地煞岩甲功/岩甲厚重
lj-jiaochi|-|蠻紋戰甲訣/蠻紋生光
lj-haiwang|-|玄龜重水盾/重水凝盾
lj-yecha|-|夜叉骨甲功/骨刺環生
lj-muzu|-|古木蒼皮功/蒼皮皸裂
lj-yingzu|-|影幕藏身訣/影幕低垂
lj-xiuluozhu|-|天蛛絲甲術/絲甲千重
lj-jumo|-|巨魔鐵軀功/鐵軀撼地
lj-chirong|-|熔岩護身殼/熔殼迸火
lj-fuyou|-|萬蟲凝甲術/蟲雲聚散
lj-liuji-hall|-|六極魔光障/六極輪守
lj-xueguang-minggu|-|瞑骨血盾術/白骨擎盾
xian-beihan-palace|-|北寒玄冰鎧/冰鎧凝霜
xian-heishan-palace|-|黑山玄嶽甲/玄嶽加身
xian-qinghu|-|青狐幻障訣/幻障迷離
xian-baizao-xj|-|天傀玄鐵甲/玄鐵無縫
xian-taisui-palace|-|太歲時輪盾/時輪倒轉
xian-manhuang-royal|-|真靈王鎧訣/王鎧加身
xian-tiangui|-|天鬼陰盾法/陰盾吞勁
xian-linghuan-sect|-|太清靈寰罩/靈寰迴護
xian-mozhu-domain|-|魔主威嚴鎧/威壓如甲
xian-jiuyou-domain|-|九幽冥甲功/冥甲森寒
xian-xiuluo-city|-|修羅戰鎧訣/戰鎧浴血
xian-tianting-prison|-|仙獄鎖甲律/鎖甲如獄
xian-suiyue-tower|-|浮屠金身塔/塔影護身
xian-wusheng-sword|-|無生寂滅盾/寂滅一點
xian-minghan-alliance|-|冰符玄甲陣/符甲連環
xian-heiyou-market|-|黑鼬軟甲功/軟甲卸勁
xian-sanxian-league|-|混元一氣罩/一氣混元
xian-beiming-sea|-|鯤鱗海甲訣/鯤鱗翻浪
xian-guhuojin-guard|-|時光凝滯幕/光陰不前
xian-kongjian-daozu|-|界壁虛空盾/界壁橫亙
xian-lunhui-branch|-|六道轉生輪/生死輪轉
xian-manhuang-altar|-|血祀圖騰甲/圖騰顯聖
`;

const KIND = {
  dodge: {
    suffix: 'shenfa',
    label: '身法',
    msgs: (n, m) => [
      `$n身形一晃，以「${n}」的「${m}」避開了這一擊。`,
      `$n足尖一點，「${n}」帶著身子掠出丈許，令$N招式落空。`,
      `$n氣息一斂，藉著「${n}」折轉騰挪，原地僅留下一道殘影。`,
    ],
    actions: (n, m) => [
      `$N以「${n}」的「${m}」之勢欺近，一招掃向$n的$l！`,
      `$N身法倏轉，「${n}」掠至$n側翼，順勢襲向$n的$l！`,
      `$N腳踏「${n}」虛實難辨，化影切入逼近$n的$l！`,
    ],
  },
  parry: {
    suffix: 'huti',
    label: '護體功夫',
    msgs: (n, m) => [
      `$n運起「${n}」的「${m}」，硬生生擋下了這一擊。`,
      `$n身前勁氣一凝，「${n}」把$N的攻勢卸到一旁。`,
      `$n護體靈光微震，藉「${n}」的「${m}」穩穩化去來勢餘勁。`,
    ],
    actions: (n, m) => [
      `$N運起「${n}」的「${m}」借力反震，勁氣直衝$n的$l！`,
      `$N護體靈罡一鼓，「${n}」沉重威壓迎面壓向$n的$l！`,
      `$N以守為攻，催動「${n}」反手一震，震向$n的$l！`,
    ],
  },
};

function makeArt(family, familyName, cat, spec) {
  const [name, move] = spec.split('/');
  const kind = KIND[cat];
  const id = `${family}-${kind.suffix}`;
  return [id, {
    id, name, type: 'special', cats: [cat], family, owner: family, breakthrough: 18, dazuo: 1.3,
    desc: `${familyName}的${kind.label}《${name}》。施展絕招「${move}」可在數回合內大幅提升${cat === 'dodge' ? '輕功' : '招架'}。`,
    actions: kind.actions(name, move),
    ...(cat === 'dodge' ? { dodgeMsgs: kind.msgs(name, move) } : { parryMsgs: kind.msgs(name, move) }),
    performs: {
      [`${id}-pf`]: {
        name: move, kind: 'buff', minLevel: 20, cost: 45, cd: 10, rounds: 8, ratio: 0.2,
        msg: `{HIC}$N催動「${name}」，施展「${move}」！{NOR}`,
      },
    },
  }];
}

export function installDodgeParryArts(w, familyName) {
  const skills = w.d.skills.defs;
  for (const [id, cat] of Object.entries(RECLASSIFY)) {
    const def = skills[id];
    if (!def) continue;
    const moveName = Object.values(def.performs || {})[0]?.name || def.name;
    const nextCats = def.cats[0] === cat ? def.cats : [cat, ...def.cats.filter((c) => c !== cat && c !== 'parry')];
    const extraDodge = cat === 'dodge' && (!def.dodgeMsgs || def.dodgeMsgs.length < 2) ? { dodgeMsgs: KIND.dodge.msgs(def.name, moveName) } : {};
    const extraParry = cat === 'parry' && (!def.parryMsgs || def.parryMsgs.length < 2) ? { parryMsgs: KIND.parry.msgs(def.name, moveName) } : {};
    if (def.cats[0] !== cat || Object.keys(extraDodge).length || Object.keys(extraParry).length) {
      skills[id] = {
        ...def,
        cats: nextCats,
        performCat: def.cats[0] === cat ? (def.performCat || def.cats[0]) : def.cats[0], // 攻擊型絕招仍按原本的類別出招
        ...extraDodge,
        ...extraParry,
      };
    }
  }

  const masters = new Map();
  for (const n of w.protos.values()) {
    if (n.kind !== 'npc' || !n.master?.teaches || !n.master.family) continue;
    (masters.get(n.master.family) || masters.set(n.master.family, []).get(n.master.family)).push(n);
  }
  const added = new Map();
  for (const line of TABLE.trim().split('\n')) {
    const [family, dodge, parry] = line.split('|');
    if (!masters.has(family)) continue;
    const arts = [];
    if (dodge !== '-') arts.push(['dodge', ...makeArt(family, familyName(family), 'dodge', dodge)]);
    if (parry !== '-') arts.push(['parry', ...makeArt(family, familyName(family), 'parry', parry)]);
    for (const [, id, def] of arts) skills[id] ||= def;
    added.set(family, arts.map(([cat, id]) => [cat, id]));
  }
  for (const [family, ids] of Object.entries(ADOPT)) {
    if (!masters.has(family)) continue;
    const adopted = ids.filter((id) => skills[id]);
    for (const id of adopted) skills[id] = { ...skills[id], family }; // 歸本派，才吃得到本派內功加成
    added.set(family, [...(added.get(family) || []), ...adopted.map((id) => [skills[id].cats[0], id])]);
  }

  for (const [family, arts] of added) {
    for (const npc of masters.get(family)) {
      const teaches = { ...npc.master.teaches };
      const top = Math.max(1, ...Object.values(teaches).map(Number).filter(Number.isFinite));
      npc.skills = { ...(npc.skills || {}) };
      for (const [cat, id] of arts) {
        const level = Number(teaches[cat]) || top;
        teaches[id] = level;
        teaches[cat] = Math.max(Number(teaches[cat]) || 0, level);
        npc.skills[id] = level;
        npc.skills[cat] = Math.max(Number(npc.skills[cat]) || 0, level);
      }
      npc.master = { ...npc.master, teaches };
      const names = arts.map(([, id]) => `《${skills[id].name}》`).join('、');
      if (names) npc.ask = { ...(npc.ask || {}), '輕功|招架|身法|護體': `本派另有${names}，根基夠了便可向我 learn。` };
      // 已在場上的師父同步教得到
      for (const l of w.livings) if (l.protoId === npc.id) { l.master = npc.master; l.ask = npc.ask; for (const [, id] of arts) l.skills[id] = npc.skills[id]; }
    }
  }

  // 確保全三界所有師尊的 enable.dodge 與 enable.parry 指向有效的特殊輕功／格擋
  for (const mlist of masters.values()) {
    for (const npc of mlist) {
      const teaches = npc.master?.teaches || {};
      let bestDodge = null;
      let bestDodgeLv = -1;
      let bestParry = null;
      let bestParryLv = -1;
      for (const [sid, rawLv] of Object.entries(teaches)) {
        const d = skills[sid];
        if (!d || d.type !== 'special') continue;
        const lv = Number(rawLv) || 0;
        if (d.cats?.[0] === 'dodge' && lv > bestDodgeLv) { bestDodge = sid; bestDodgeLv = lv; }
        if (d.cats?.[0] === 'parry' && lv > bestParryLv) { bestParry = sid; bestParryLv = lv; }
      }
      const nextEnable = { ...(npc.enable || {}) };
      let changed = false;
      if (bestDodge && (!nextEnable.dodge || skills[nextEnable.dodge]?.type !== 'special' || !skills[nextEnable.dodge]?.cats?.includes('dodge'))) {
        nextEnable.dodge = bestDodge;
        changed = true;
      }
      if (bestParry && (!nextEnable.parry || skills[nextEnable.parry]?.type !== 'special' || !skills[nextEnable.parry]?.cats?.includes('parry'))) {
        nextEnable.parry = bestParry;
        changed = true;
      }
      if (changed) {
        npc.enable = nextEnable;
        for (const l of w.livings) {
          if (l.protoId === npc.id) {
            l.enable = { ...(l.enable || {}), dodge: nextEnable.dodge, parry: nextEnable.parry };
            if (l.enabled && typeof l.enabled === 'object') {
              if (nextEnable.dodge) l.enabled.dodge = nextEnable.dodge;
              if (nextEnable.parry) l.enabled.parry = nextEnable.parry;
            }
          }
        }
      }
    }
  }
}
