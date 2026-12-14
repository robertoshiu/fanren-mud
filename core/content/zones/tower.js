// 星辰試煉塔：三十層，由程式產生。每層一位守關者，擊敗後才能上樓（move 與 tower daemon 處理）。
// 入口在王都西市集往北。守關者等級 = 10 + 層數 × 6（第一層 16，第三十層 190）。

import { cnum } from '../../text.js';

const TIERS = [
  {
    theme: '機關', desc: '石壁上嵌著齒輪與銅管，蒸汽從縫隙裡嘶嘶噴出，地面刻著古老的機關陣紋。',
    foes: [
      ['試煉木人', 'wooden dummy', '一具由硬木與銅榫拼成的人偶，關節處發出喀喀聲。'],
      ['銅甲機關人', 'bronze automaton', '渾身包著銅甲的機關人，胸口的齒輪轉得飛快。'],
      ['鐵臂機關人', 'iron automaton', '雙臂換成鐵錘的機關人，每一步都震得地板發顫。'],
      ['連弩機關人', 'crossbow automaton', '背上架著連弩的機關人，弩匣裡的鐵箭閃著寒光。'],
      ['鎮塔銅獅', 'bronze lion', '一頭比人還高的銅鑄巨獅，眼中燃著幽藍的火焰，是這一段試煉的統領。'],
    ],
    msgs: ['$N的機關臂發出喀喀聲，猛地砸向$n的$l！', '$N身上的齒輪急轉，一記重拳打向$n的$l。'],
  },
  {
    theme: '百獸', desc: '這一層長滿了不屬於室內的古木與藤蔓，空氣裡瀰漫著野獸的腥味，暗處閃著一雙雙眼睛。',
    foes: [
      ['星紋狼', 'star wolf', '毛皮上浮著星點紋路的灰狼，咆哮聲在塔裡迴盪。'],
      ['鐵角犀', 'iron rhino', '頭上長著鐵灰色巨角的犀牛，衝起來勢不可擋。'],
      ['雷翼鷹', 'thunder hawk', '翅膀邊緣跳動著電光的巨鷹，在梁柱間盤旋。'],
      ['晶鱗蟒', 'crystal python', '鱗片像水晶一樣透亮的巨蟒，盤在柱子上吐著信。'],
      ['蒼星虎', 'azure tiger', '通體蒼藍、額上有一顆星形斑紋的巨虎，百獸之王。'],
    ],
    msgs: ['$N低吼一聲，撲向$n的$l狠狠撕咬！', '$N揮出利爪，抓向$n的$l。'],
  },
  {
    theme: '騎士', desc: '空曠的大廳鋪著紅毯，兩側立著歷代騎士的盔甲。盔甲忽然一具具轉過頭來，看向闖入者。',
    foes: [
      ['見習騎士幻影', 'squire phantom', '一個半透明的少年騎士，握劍的手還有些發抖，眼神卻很堅定。'],
      ['劍盾騎士幻影', 'shield phantom', '手持大盾與長劍的騎士幻影，守勢滴水不漏。'],
      ['槍騎兵幻影', 'lancer phantom', '騎著幽光戰馬的槍騎兵，長槍直指來人。'],
      ['天位騎士幻影', 'heavenly knight phantom', '周身環繞著金色氣流的騎士，每一步都讓空氣震動。'],
      ['劍聖幻影', 'sword saint phantom', '一個看不清面容的劍客幻影，只是站著，就讓人喘不過氣。據說是歷代劍聖的劍意所化。'],
    ],
    msgs: ['$N手中幻影長劍一挺，直刺$n的$l！', '$N踏前一步，斜斜一劍劈向$n的$l。'],
  },
  {
    theme: '魔導', desc: '書架從地面一路延伸到看不見的高處，書頁自己翻動，空中漂浮著一個個發光的魔導陣。',
    foes: [
      ['火元素', 'fire elemental', '一團人形的烈焰，所到之處書頁捲曲焦黑。'],
      ['冰魔像', 'ice golem', '寒冰凝成的巨像，呼出的氣息讓地面結霜。'],
      ['雷之精', 'thunder sprite', '一顆跳動的雷球，劈啪作響地在空中亂竄。'],
      ['虛空魔導師幻影', 'void mage phantom', '披著星辰長袍的魔導師幻影，面孔藏在兜帽的陰影裡。'],
      ['星詠者', 'star chanter', '傳說中第一位以星光詠唱魔導的大魔導，如今只剩一道仍在詠唱的幻影。'],
    ],
    msgs: ['$N指尖迸出一道光芒，射向$n的$l！', '$N低聲詠唱，一團魔導光球砸向$n的$l。'],
  },
  {
    theme: '心魔', desc: '這一層四面都是鏡子，鏡中映出的不是你，而是你最不願面對的自己。耳邊有人在低語。',
    foes: [
      ['貪念', 'greed', '一個不斷伸手抓取的影子，貪婪地盯著你身上的一切。'],
      ['嗔怒', 'wrath', '渾身燃燒著紅色怒火的影子，每一聲咆哮都震得鏡子嗡嗡作響。'],
      ['癡妄', 'delusion', '一個不停微笑的影子，說著你最想聽的話。'],
      ['傲慢', 'pride', '高高在上俯視著你的影子，眼神裡滿是輕蔑。'],
      ['心魔本相', 'inner demon', '所有影子融合而成的存在，有著和你一模一樣的臉。'],
    ],
    msgs: ['$N用你最熟悉的招式攻向$n的$l！', '$N的低語化作利刃，刺向$n的$l。'],
  },
  {
    theme: '星劫', desc: '塔頂已經沒有牆壁，四周是無邊無際的星空。腳下的平台漂浮在虛空中，遠方有彗星劃過。',
    foes: [
      ['流星碎影', 'meteor shade', '一塊燃燒的流星碎片，化成了模糊的人形。'],
      ['彗光獸', 'comet beast', '拖著長長光尾的巨獸，奔跑時在空中留下燦爛的軌跡。'],
      ['星塵巨人', 'stardust giant', '由億萬星塵聚成的巨人，每一拳都像一顆小行星。'],
      ['黑洞之眼', 'void eye', '一隻懸浮在空中的巨眼，瞳孔是一個吞噬光線的漩渦。'],
      ['星團意志', 'will of the cluster', '究加太陽星團本身的意志投影。它沒有形體，只有無數重疊的星光。'],
    ],
    msgs: ['$N墜下一道星光，砸向$n的$l！', '$N身周的引力扭曲，撕扯著$n的$l。'],
  },
];

const rooms = {
  hall: {
    name: '星辰試煉塔・大廳',
    desc: '一座通天的黑石高塔，塔身刻滿了星辰軌跡。大廳中央有一道螺旋石階通往上方，石階旁的石碑上記錄著登塔者的名字。（輸入 top tower 看登塔排行）',
    exits: { south: 'capital/market', up: 'f1' },
    flags: ['city', 'safe', 'nomh'],
    spawns: [{ npc: 'keeper', max: 1 }],
    details: { '石碑|名字': '石碑上寫著：「三十層之上，可見星團。」底下密密麻麻刻滿了登塔者的名字。' },
  },
};

const npcs = {
  keeper: {
    name: '塔守', ids: ['keeper', '塔守', '老人'], title: '星辰試煉塔', gender: 'male', level: 200,
    desc: '一位眉毛全白的老人，坐在石階旁打盹，身上卻散發著讓人不敢靠近的氣息。',
    flags: ['nokill'],
    ask: {
      '試煉|規則|塔': '這座塔有三十層，每層有一位守關者。打倒它，才能往上走。守關者倒下後過一陣子會再出現，讓下一個人挑戰。',
      '獎勵': '第一次打倒某一層的守關者，塔會給你獎勵；每五層還有額外的寶物。登頂的人可以得到「登塔者」的稱號。',
      '危險|死亡': '在塔裡死了跟在外面一樣，魂魄會進虛數迴廊。量力而為。',
    },
  },
};

for (let n = 1; n <= 30; n++) {
  const tier = TIERS[Math.floor((n - 1) / 5)];
  const idx = (n - 1) % 5;
  const [fname, fid, fdesc] = tier.foes[idx];
  const level = 10 + n * 6;
  const isBoss = idx === 4;
  const isElite = idx === 3;
  const exits = { down: n === 1 ? 'hall' : `f${n - 1}` };
  if (n < 30) exits.up = `f${n + 1}`;
  rooms[`f${n}`] = {
    name: `試煉塔・第${cnum(n)}層（${tier.theme}）`,
    desc: tier.desc + (isBoss ? '這一層的氣息格外沉重。' : ''),
    exits,
    flags: ['city', 'nomh'],
    floor: n,
    spawns: [{ npc: `g${n}`, max: 1 }],
  };
  const abilities = [];
  if (isBoss) {
    abilities.push(
      { name: `${tier.theme}・破`, kind: 'damage', mult: 2.6, chance: 0.18, charge: true, warn: '$N周身氣勢暴漲，正在積蓄力量……', msg: '$N將積蓄的力量一口氣爆發，轟向$n！' },
      { name: `${tier.theme}・域`, kind: 'aoe', mult: 1.5, chance: 0.12, msg: '$N的力量化作狂潮，席捲四周！' },
      { name: '不滅', kind: 'heal', amount: 0.12, below: 0.5, chance: 0.15, msg: '$N深吸一口氣，傷勢竟然在癒合。' },
      { name: '覺醒', kind: 'enrage', mult: 1.4, below: 0.3, once: true, chance: 1, msg: '$N發出震天的長嘯，攻勢變得更加猛烈！' },
    );
  } else if (isElite) {
    abilities.push({ name: '重擊', kind: 'damage', mult: 2, chance: 0.15, msg: '$N抓住破綻，一記重擊打向$n！' });
  }
  npcs[`g${n}`] = {
    name: fname, ids: [fid, fname, '守關者', 'guardian'], gender: 'none', level,
    title: `第${cnum(n)}層守關者`,
    desc: fdesc,
    flags: [isBoss ? 'boss' : isElite ? 'elite' : 'tower', 'tower'],
    attackMsgs: tier.msgs,
    abilities,
    gold: [level, level * 3],
  };
}

export default { id: 'tower', name: '星辰試煉塔', reset: 120, rooms, npcs, items: {} };
