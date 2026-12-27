// v154：墜魔谷副本完整劇情、新增原著角色（木魁、獅禽獸、圭靈、蒼坤上人／血焰分魂、
// 南隴侯／血焰主魂、魯衛英、王天勝）、九曲靈參（芝仙之軀）與人界十級妖獸化身標記。
// 不增減房間（維持 1,372 房：人界 345／靈界 459／仙界 568）。
import { swallow } from '../optional.js';

export const V154_ITEMS = Object.freeze([
  {
    id: 'renjie/jiuqu-lingshen', key: 'jiuqu-lingshen', zone: 'renjie', kind: 'item',
    name: '九曲靈參（芝仙之軀）', type: 'misc', unit: '株', weight: 1, value: 32000000,
    tier: 'spirit', quality: 'legend',
    ids: ['九曲靈參', '九曲灵参', '芝仙之軀', '芝仙之躯', '芝仙', '九曲靈參（芝仙之軀）', 'jiuqu-lingshen'],
    desc: '墜魔谷靈燭果秘窟孕育萬年的九曲靈參，已幻化成形為「芝仙之軀」。習得《大衍決》或《玄陰經》後可執行 avatar refine 芝仙，將其煉製為身外化身操縱修煉（打坐效率 +25%／部署時 +35%，並可執行 avatar cultivate 反哺修為）。',
  },
  {
    id: 'renjie/cangkun-fake-diary', key: 'cangkun-fake-diary', zone: 'renjie', kind: 'item',
    name: '蒼坤偽造日記與路線圖', type: 'misc', unit: '卷', weight: 1, value: 1800000,
    ids: ['蒼坤偽造日記與路線圖', '蒼坤日記', '蒼坤路線圖', '偽造日記', 'cangkun-fake-diary'],
    desc: '血焰分魂奪舍天南第一散修蒼坤上人後偽造的遺寶日記與路線圖，暗藏誘導後世元嬰修士開啟血咒之門、便於奪體並吞噬主魂的釣魚陷阱。',
  },
  {
    id: 'renjie/xuezhou-door-key', key: 'xuezhou-door-key', zone: 'renjie', kind: 'item',
    name: '血咒之門古魔印', type: 'misc', unit: '枚', weight: 1, value: 2600000,
    ids: ['血咒之門古魔印', '血咒古魔印', '血咒之門', 'xuezhou-door-key'],
    desc: '血焰古魔主魂誘騙南隴侯開啟血咒之門後遺落的古魔殘印，印上仍殘留著數萬年前魔界入侵墜魔谷的血煞氣息。',
  },
  {
    id: 'renjie/shiqin-leiyu', key: 'shiqin-leiyu', zone: 'renjie', kind: 'item',
    name: '獅禽雷羽', type: 'misc', unit: '根', weight: 1, value: 2200000,
    ids: ['獅禽雷羽', '獅禽獸雷羽', '四翅雷羽', 'shiqin-leiyu'],
    desc: '墜魔谷十級妖獸獅禽獸的四翅雷羽，蘊含雷遁與裂空音波餘威，為極佳煉器與雷系法寶材料。',
  },
]);

// 既有十級妖獸標記清單（擊殺後若已解鎖 avatar refine 曲魂，皆可 avatar capture 煉成化身）。
export const TIER10_BEAST_IDS = Object.freeze([
  'w-renjie-waixinghai/jinjiaowang',
  'w-renjie-waixinghai/huojiaowang',
  'w-renjie-waixinghai/rj-liefeng-master',
  'w-renjie-beiji/woman-bingfeng',
  'w-renjie-kunwu/yinchi-yecha',
  'w-renjie-kunwu/silverwing-yaksha-king',
  'w-renjie-kunwu/shiqin-demon',
  'w-renjie-zhuimo/haoyin-guard',
  'w-renjie-zhuimo/magnetic-light-beast',
]);

export const ZHUIMO_BLOODFLAME_STORY = Object.freeze({
  id: 'w-renjie-zhuimo-bloodflame',
  title: '墜魔谷・血焰分魂奪舍與血咒之門',
  giver: 'w-renjie-zhuimo/nanlong-hou',
  topic: '墜魔谷|血焰|蒼坤|副本|入谷',
  min: 666,
  levels: '666–950',
  requires: [],
  intro: '墜魔谷古市中，南隴侯手捧殘破地圖嘆道：「數萬年前魔界入侵，古魔血焰被囚於墜魔谷鎮魔壇。數千年前天南第一散修蒼坤上人入谷後便再無音訊，唯留日記與路線圖傳世。五千年後，我與鬼靈門兩隊人馬同時入谷尋寶，卻覺處處透著詭異……道友不妨與我們一同查清蒼坤與血焰之謎。」',
  steps: [
    {
      title: '探查上古魔劫與血焰被囚',
      desc: '前往鎮魔石碑向鎮魔石碑衛打聽數萬年前魔界入侵與血焰被囚的由來（ask 鎮魔石碑衛 about 血焰）。',
      goal: { type: 'ask', npc: 'w-renjie-zhuimo/seal-stele-stone-guard', topic: '血焰|魔界入侵|鎮魔|封印' },
      done: '石碑衛嗡鳴道：「數萬年前魔界入侵，古魔血焰被上古修士聯手鎮壓於內谷鎮魔壇之下；然數千年後封印隙裂，血焰竟悄然分裂出分魂潛入人間。」',
      reward: { exp: 12000, pot: 1200, gold: 25000 },
    },
    {
      title: '核查蒼坤日記與釣魚疑雲',
      desc: '返回墜魔谷古市，向魯衛英詢問天南第一散修蒼坤上人隕落與偽造日記的線索（ask 魯衛英 about 蒼坤）。',
      goal: { type: 'ask', npc: 'w-renjie-zhuimo/lu-weiying', topic: '蒼坤|日記|路線圖|天南第一散修' },
      done: '魯衛英面色發白：「這份所謂蒼坤遺留的寶物目錄、日記與路線圖筆跡太過刻意——數千年前血焰分裂分魂，早就奪舍了天南第一散修蒼坤上人，刻意偽造寶物與路線圖釣魚誘敵！」',
      reward: { exp: 14000, pot: 1400, gold: 28000 },
    },
    {
      title: '阻擊入谷鬼靈門隊伍',
      desc: '五千年後鬼靈門與南隴侯兩隊人馬同時入谷；赴枯骨妖林擊潰鬼靈門帶隊長老王天勝（kill 王天勝）。',
      goal: { type: 'kill', target: 'w-renjie-zhuimo/wang-tiansheng', count: 1 },
      done: '王天勝慘敗吐血退走前怒吼：「鬼靈門與南隴侯都中計了！鎮魔石碑那邊有人一直在等著兩隊人馬自投羅網！」',
      reward: { exp: 20000, pot: 2000, gold: 40000 },
    },
    {
      title: '對質血焰分魂・蒼坤上人',
      desc: '前往鎮魔石碑直面蒼坤上人（血焰分魂），揭破其偽造釣魚與吞噬主魂的真正陰謀（ask 蒼坤上人 about 釣魚）。',
      goal: { type: 'ask', npc: 'w-renjie-zhuimo/cangkun-fenhun', topic: '釣魚|偽造|分魂|吞噬主魂' },
      done: '蒼坤上人森然冷笑：「不愧是能活到這裡的小輩！不錯，本尊數千年前便已奪舍這天南第一散修。偽造日記、寶物與路線圖釣魚五千年，只為等後來者破封——奪取新鮮肉身，再一口吞噬主魂取而代之！」',
      reward: { exp: 18000, pot: 1800, gold: 36000 },
    },
    {
      title: '斬滅血焰分魂・蒼坤上人',
      desc: '在鎮魔石碑徹底斬滅蒼坤上人（血焰分魂），奪回偽造日記（kill 蒼坤上人）。',
      goal: { type: 'kill', target: 'w-renjie-zhuimo/cangkun-fenhun', count: 1 },
      done: '蒼坤殘軀化作飛灰，血焰分魂發出不甘嘶吼：「主魂……已經誘騙南隴侯打開內谷的血咒之門了……」',
      reward: { exp: 32000, pot: 3200, gold: 65000, items: ['renjie/cangkun-fake-diary'] },
    },
    {
      title: '直面血焰主魂奪舍南隴侯',
      desc: '火速趕往墜魔谷內谷鎮魔壇，對質已被血焰主魂誘騙開門奪舍的南隴侯（ask 血焰主魂 about 血咒之門）。',
      goal: { type: 'ask', npc: 'w-renjie-zhuimo/xueyan-nanlong', topic: '血咒之門|南隴侯|奪舍|主魂' },
      done: '被奪舍的南隴侯雙眸赤紅，魔威滔天：「愚蠢的南隴侯還真以為門後藏著上古重寶，親手打開血咒之門成了本座的現成肉身！既然分魂已死，今日便由本座親自收割這份大禮！」',
      reward: { exp: 26000, pot: 2600, gold: 52000 },
    },
    {
      title: '斬滅血焰主魂平定魔劫',
      desc: '在內谷鎮魔壇斬滅血焰主魂・南隴侯，徹底了結墜魔谷古魔劫並取得九曲靈參（kill 血焰主魂）。',
      goal: { type: 'kill', target: 'w-renjie-zhuimo/xueyan-nanlong', count: 1 },
      done: '辟邪雷光與劍氣貫穿血咒之門，血焰主魂發出最後一聲咆哮徹底崩散。秘壇深處一株九曲靈參緩緩浮現——正是可煉製身外化身操縱修煉的【九曲靈參（芝仙之軀）】！',
      reward: { exp: 60000, pot: 6000, gold: 180000, title: '墜魔破焰', items: ['renjie/jiuqu-lingshen'] },
    },
  ],
  finale: '數萬年前被囚的血焰古魔主魂與潛伏數千年奪舍蒼坤的分魂雙雙湮滅，墜魔谷五千年釣魚布局就此終結！獲得【九曲靈參（芝仙之軀）】，可執行 avatar refine 芝仙 煉成身外化身操縱修煉。',
  thanks: '魯衛英長嘆一聲收起南隴侯遺物：「天南第一散修蒼坤與南隴侯先後遭血焰算計……幸虧道友出手，否則後患無窮。」',
});

function buildNpcSpecs() {
  return [
    {
      id: 'w-renjie-zhuimo/mu-kui',
      room: 'w-renjie-zhuimo/zhuimo-lingzhu-cavern',
      name: '木魁',
      title: '墜魔谷內谷・十級怪樹大妖',
      ids: ['木魁', '怪樹大妖', 'mu-kui', 'mukui'],
      gender: 'none',
      level: 880,
      flags: ['boss', 'spar', 'tier10_beast'],
      tier: '十級妖獸',
      cat: 'spells',
      desc: '盤踞於墜魔谷靈燭果秘窟深處的怪樹型態十級大妖，樹幹佈滿鬼面紋路，根鬚如鐵蟒纏繞石窟。牠守護著萬年九曲靈參（芝仙之軀），擊殺後除了必掉九曲靈參外，亦可將其十級妖魂煉製為身外化身。',
      ask: {
        '來歷|身分|身份|是誰': '木魁乃墜魔谷靈燭果秘窟歷萬年煞氣成精的怪樹型態十級大妖，守著九曲靈參。',
        '九曲靈參|芝仙': '樹心根脈所孕九曲靈參已近幻化芝仙之軀，豈容人族輕易奪走？',
      },
      abilities: [
        { name: '萬藤絞殺', kind: 'damage', mult: 2.2, chance: 0.25, msg: '$N催動萬千鐵藤破土絞殺，直取$n要害！' },
        { name: '枯木吸元煞', kind: 'aoe', mult: 1.5, chance: 0.16, msg: '$N枯木鬼面齊嘯，陰寒木煞橫掃四周！' },
        { name: '妖樹再生術', kind: 'heal', amount: 0.12, chance: 0.12, below: 0.5, msg: '$N根鬚深深紮入地脈，樹皮裂口瞬息癒合。' },
      ],
      drops: [
        { item: 'renjie/jiuqu-lingshen', chance: 1.0 },
        { item: 'renjie/qingmu-heart', chance: 0.45 },
        { item: 'renjie/sj-rj-t4-sword', chance: 0.55 },
      ],
    },
    {
      id: 'w-renjie-zhuimo/shiqin-shou',
      room: 'w-renjie-zhuimo/zhuimo-space-rift',
      name: '獅禽獸',
      title: '墜魔谷裂縫・十級雷遁妖禽',
      ids: ['獅禽獸', '獅禽', '四翅妖禽', 'shiqin-shou'],
      gender: 'none',
      level: 890,
      flags: ['boss', 'spar', 'tier10_beast'],
      tier: '十級妖獸',
      cat: 'unarmed',
      desc: '獅首鷹身、背生四翅的十級妖禽，棲息於墜魔谷空間裂縫之側。雙翅一振便能施展極速雷遁，張口發出裂空獅吼音波震懾元嬰神識，擊殺後可煉製為身外化身。',
      ask: {
        '來歷|身分|身份|是誰': '獅禽獸乃墜魔谷空間裂縫附近的獅首鷹身四翅十級妖禽，擅長雷遁與裂空音波。',
        '雷遁|音波': '本尊四翅一震可遁行數里，一聲獅吼足以震碎尋常修士護罡。',
      },
      abilities: [
        { name: '四翅雷遁斬', kind: 'damage', mult: 2.3, chance: 0.24, msg: '$N四翅雷光暴閃，瞬息化作電弧斬向$n！' },
        { name: '獅吼裂空音波', kind: 'aoe', mult: 1.6, chance: 0.18, msg: '$N獅首仰天長嘯，裂空音波震得四周空間漣漪四起！' },
        { name: '雷羽護體', kind: 'heal', amount: 0.1, chance: 0.1, below: 0.45, msg: '$N抖落四翅電羽，凝成雷紋光罩護住妖軀。' },
      ],
      drops: [
        { item: 'renjie/shiqin-leiyu', chance: 1.0 },
        { item: 'renjie/sj-rj-t4-sword', chance: 0.55 },
      ],
    },
    {
      id: 'w-renjie-zhuimo/gui-ling',
      room: 'w-renjie-zhuimo/zhuimo-abyss-mine',
      name: '圭靈',
      title: '墜魔谷深礦・十級玄岩龜',
      ids: ['圭靈', '玄岩龜', 'gui-ling', 'guiling'],
      gender: 'female',
      level: 870,
      flags: ['boss', 'spar', 'tier10_beast'],
      tier: '十級妖獸',
      cat: 'unarmed',
      desc: '本體為玄岩龜的土屬性十級妖獸，潛伏在墜魔谷深礦岩脈深處。背甲厚重如山岳，防禦力極高，能硬扛高強度攻勢；既可在元嬰期直接輸入 puppet recruit 圭靈 收為護體重甲傀儡，擊殺後亦可煉為身外化身。',
      ask: {
        '來歷|身分|身份|是誰': '圭靈本體為墜魔谷深礦潛修的土屬性十級妖獸玄岩龜，防禦堪稱人界妖獸之最。',
        '傀儡|收服|玄岩龜': '你若已達元嬰期（L666+），大可輸入 puppet recruit 圭靈 將我收為護體重甲傀儡；我能替主人常駐減傷 18% 並硬扛三至四成攻勢。',
      },
      abilities: [
        { name: '玄岩金甲盾', kind: 'heal', amount: 0.15, chance: 0.22, below: 0.7, msg: '$N龜甲玄黃光華大盛，厚土護盾硬生生抵住攻勢並修復甲裂！' },
        { name: '裂地玄岩壓', kind: 'damage', mult: 1.9, chance: 0.2, msg: '$N催動深礦玄黃重力，轟然鎮壓向$n！' },
        { name: '龜甲反震', kind: 'aoe', mult: 1.35, chance: 0.15, msg: '$N縮首震甲，萬鈞土系反震波向周遭擴散！' },
      ],
      drops: [
        { item: 'renjie/xuanhuang-milk', chance: 0.6 },
        { item: 'renjie/sj-rj-t4-sword', chance: 0.55 },
      ],
    },
    {
      id: 'w-renjie-zhuimo/nanlong-hou',
      room: 'w-renjie-zhuimo/zhuimo-ancient-market',
      name: '南隴侯',
      title: '天南世家・入谷尋寶元嬰',
      ids: ['南隴侯', 'nanlong-hou'],
      gender: 'male',
      level: 780,
      flags: ['friendly', 'guide', 'spar'],
      cat: 'spells',
      desc: '天南老牌世家家主南隴侯，手握號稱天南第一散修蒼坤上人遺留的路線圖與日記，邀集魯衛英等人入谷尋寶，卻殊不知早已落入血焰分魂布局與主魂奪舍的雙重殺局。',
      ask: {
        '來歷|身分|身份|是誰': '南隴侯乃天南世家元嬰後期修士，為尋蒼坤上人遺寶而組隊深入墜魔谷。',
        '鬼靈門|兩隊': '五千年後墜魔谷封印鬆動，沒想到鬼靈門的王天勝也帶隊趕來，兩隊人馬勢必有一場爭奪。',
      },
      abilities: [
        { name: '金雲符陣', kind: 'damage', mult: 1.8, chance: 0.2, msg: '$N祭起金雲古寶符陣，層層金光轟向$n！' },
      ],
      drops: [{ item: 'renjie/sj-rj-t4-sword', chance: 0.55 }],
    },
    {
      id: 'w-renjie-zhuimo/lu-weiying',
      room: 'w-renjie-zhuimo/zhuimo-ancient-market',
      name: '魯衛英',
      title: '南隴侯同行・古修考據',
      ids: ['魯衛英', 'lu-weiying'],
      gender: 'male',
      level: 750,
      flags: ['friendly', 'guide', 'spar'],
      cat: 'spells',
      desc: '受南隴侯之邀一同入谷的元嬰修士魯衛英，素來精於辨識古修手札與禁制真偽，最先察覺蒼坤上人日記與路線圖中的偽造破綻。',
      ask: {
        '來歷|身分|身份|是誰': '魯衛英為天南散修名宿，受南隴侯相邀一同進入墜魔谷核查蒼坤遺留禁制。',
        '蒼坤|日記|路線圖|天南第一散修': '天南第一散修蒼坤上人早在數千年前便已隕落！我反覆核對路線圖筆跡與寶物清單，全是血焰分魂奪舍蒼坤後刻意偽造、用來釣魚的誘餌！',
      },
      abilities: [
        { name: '破禁青符', kind: 'damage', mult: 1.7, chance: 0.18, msg: '$N連彈數道青色破禁符籙，直擊$n護身法力！' },
      ],
      drops: [{ item: 'renjie/sj-rj-t4-sword', chance: 0.55 }],
    },
    {
      id: 'w-renjie-zhuimo/wang-tiansheng',
      room: 'w-renjie-zhuimo/zhuimo-bone-forest',
      name: '王天勝',
      title: '鬼靈門・入谷帶隊長老',
      ids: ['王天勝', '鬼靈門帶隊長老', 'wang-tiansheng'],
      gender: 'male',
      level: 765,
      flags: ['boss', 'spar'],
      cat: 'spells',
      desc: '五千年後率鬼靈門人馬入谷爭奪古魔寶藏的帶隊長老王天勝，陰冷精明，與南隴侯隊伍在墜魔谷內明爭暗鬥，卻同樣成了血焰分魂的釣魚目標。',
      ask: {
        '來歷|身分|身份|是誰': '王天勝乃鬼靈門奉命率隊進入墜魔谷搶奪古寶與上古魔道的長老。',
        '南隴侯|兩隊|鬼靈門': '南隴侯仗著蒼坤路線圖搶先一步，我鬼靈門豈會白來一趟？枯骨妖林便是兩隊爭鋒之地！',
      },
      abilities: [
        { name: '鬼靈陰煞爪', kind: 'damage', mult: 2.0, chance: 0.22, msg: '$N催動血靈陰氣凝成鬼爪，陰狠抓向$n！' },
        { name: '百鬼迷魂霧', kind: 'aoe', mult: 1.3, chance: 0.15, msg: '$N揮幡放出滾滾百鬼黑霧，擾亂$n視聽！' },
      ],
      drops: [{ item: 'renjie/sj-rj-t4-sword', chance: 0.55 }],
    },
    {
      id: 'w-renjie-zhuimo/cangkun-fenhun',
      room: 'w-renjie-zhuimo/zhuimo-seal-stele',
      name: '蒼坤上人（血焰分魂）',
      title: '天南第一散修・分魂奪舍',
      ids: ['蒼坤上人', '蒼坤', '血焰分魂', 'cangkun-fenhun'],
      gender: 'male',
      level: 860,
      flags: ['boss', 'spar'],
      cat: 'spells',
      desc: '數千年前血焰分裂分魂後奪舍天南第一散修蒼坤上人所留的隱匿之體。數千年來他在谷內偽造寶物、日記與路線圖四處釣魚，真正目的是等待後世強者入谷好奪取新鮮肉身，並反噬吞併被囚的血焰主魂。',
      ask: {
        '來歷|身分|身份|是誰': '本尊表面上是天南第一散修蒼坤上人，實則早已在數千年前被血焰古魔分裂出的分魂奪舍！',
        '釣魚|偽造|分魂|吞噬主魂': '偽造蒼坤寶物、日記與路線圖釣魚五千年，只為引來鬼靈門與南隴侯兩隊人馬——奪取新鮮肉身，再徹底吞噬被囚的主魂！',
      },
      abilities: [
        { name: '蒼坤偽寶煞火', kind: 'damage', mult: 2.3, chance: 0.24, msg: '$N抖手放出偽造靈寶化作血焰煞火，直轟$n！' },
        { name: '血焰分魂噬識', kind: 'aoe', mult: 1.6, chance: 0.18, msg: '$N分魂魔音轟鳴，化作千絲血焰侵蝕$n神識！' },
      ],
      drops: [
        { item: 'renjie/cangkun-fake-diary', chance: 1.0 },
        { item: 'renjie/sj-rj-t4-sword', chance: 0.55 },
      ],
    },
    {
      id: 'w-renjie-zhuimo/xueyan-nanlong',
      room: 'w-renjie-zhuimo/zhuimo-inner-seal-altar',
      name: '血焰主魂・南隴侯',
      title: '墜魔內谷・血咒之門主魂',
      ids: ['血焰主魂', '血焰主魂・南隴侯', 'xueyan-nanlong'],
      gender: 'male',
      level: 920,
      flags: ['boss', 'spar'],
      cat: 'spells',
      desc: '數萬年前魔界入侵時被囚禁的血焰古魔主魂！他趁五千年後兩隊人馬入谷之機，誘騙南隴侯親手打開血咒之門，隨即直接奪舍南隴侯肉身重臨世間，魔威震懾整個墜魔谷。',
      ask: {
        '來歷|身分|身份|是誰': '此軀原是南隴侯，如今已被數萬年前魔界入侵時遭囚禁的血焰古魔主魂直接奪舍！',
        '血咒之門|南隴侯|奪舍|主魂': '哈哈！南隴侯貪心不足親手打開血咒之門，正好把肉身奉送本座！待我抹平分魂與此地礙事小輩，便要重返天南！',
      },
      abilities: [
        { name: '血咒古魔焰', kind: 'damage', mult: 2.5, chance: 0.26, msg: '$N雙瞳赤血燃燒，滔天血咒魔焰如怒海撲向$n！' },
        { name: '奪舍魔域鎮壓', kind: 'aoe', mult: 1.75, chance: 0.18, msg: '$N施展古魔主魂威壓，整座鎮魔壇血光劇震！' },
        { name: '血焰噬靈回元', kind: 'heal', amount: 0.12, chance: 0.12, below: 0.45, msg: '$N汲取血咒之門殘餘魔氣，傷勢迅速恢復。' },
      ],
      drops: [
        { item: 'renjie/xuezhou-door-key', chance: 1.0 },
        { item: 'renjie/sj-rj-t4-sword', chance: 0.55 },
      ],
    },
  ];
}

export function applyV154ZhuimoCanon(w) {
  if (!w) return { items: 0, npcs: 0, beastsTagged: 0, storyAdded: false };
  const stats = { items: 0, npcs: 0, beastsTagged: 0, storyAdded: false };

  // 1) 註冊 4 件原著奇物（含九曲靈參／芝仙之軀）
  for (const it of V154_ITEMS) {
    if (!w.protos.has(it.id)) {
      w.protos.set(it.id, { ...it, flags: [...(it.flags || [])] });
      stats.items++;
    }
    const rZone = w.zones.get('w-renjie-zhuimo');
    if (rZone) {
      rZone.items ||= {};
      if (!rZone.items[it.key]) rZone.items[it.key] = { ...it, zone: 'w-renjie-zhuimo' };
    }
  }

  // 2) 為既有十級妖獸補標 tier10_beast flag（擊殺後皆可 avatar capture 煉為化身）
  for (const bid of TIER10_BEAST_IDS) {
    const pr = w.protos.get(bid);
    if (!pr) continue;
    pr.flags = Array.isArray(pr.flags) ? [...pr.flags] : [];
    if (!pr.flags.includes('tier10_beast')) {
      pr.flags.push('tier10_beast');
      stats.beastsTagged++;
    }
    for (const l of w.livings.values()) {
      if (l.protoId === bid && l.flags instanceof Set) l.flags.add('tier10_beast');
    }
  }

  // 3) 補齊鎮魔石碑衛關於數萬年前魔界入侵、血焰被囚的對話
  const guardProto = w.protos.get('w-renjie-zhuimo/seal-stele-stone-guard');
  if (guardProto) {
    guardProto.ask = {
      ...(guardProto.ask || {}),
      '血焰|魔界入侵|鎮魔|封印': '數萬年前魔界入侵，古魔血焰肆虐天南，終被上古大能聯手囚於內谷鎮魔壇。誰料數千年前封印裂開一隙，血焰分裂出分魂潛逃而出……',
    };
    for (const l of w.livings.values()) {
      if (l.protoId === guardProto.id) l.ask = { ...(l.ask || {}), ...guardProto.ask };
    }
  }

  // 4) 注入 8 位墜魔谷原著新角色（放置於既有 w-renjie-zhuimo 房間，維持總房數 1,372 不變）
  for (const spec of buildNpcSpecs()) {
    const room = w.room(spec.room);
    if (!room) continue;
    const validDrops = (spec.drops || []).filter((d) => w.protos.has(d.item));
    if (!w.protos.has(spec.id)) {
      const lv = spec.level;
      const proto = {
        id: spec.id,
        zone: 'w-renjie-zhuimo',
        kind: 'npc',
        name: spec.name,
        title: spec.title,
        ids: [...new Set([spec.name, spec.id.split('/')[1], ...(spec.ids || [])])],
        gender: spec.gender || 'male',
        level: lv,
        flags: [...new Set(spec.flags || [])],
        _renjie: true,
        _v154Zhuimo: true,
        skills: { force: lv, [spec.cat || 'spells']: lv, dodge: Math.round(lv * 0.9), parry: Math.round(lv * 0.9), literate: Math.min(lv, 150) },
        enable: {},
        weapon: 'common/steel-sword',
        wear: [],
        abilities: spec.abilities || [],
        attackMsgs: [
          '$N周身靈壓劇震，悍然攻向$n的$l！',
          '$N化出一道凜冽靈光，直取$n要害！',
          '$N腳步一踏，威勢驚人地壓向$n！',
        ],
        parryMsgs: ['$n冷哼一聲，硬生生架開了$N的攻勢。'],
        drops: validDrops,
        ask: { ...(spec.ask || {}) },
        desc: spec.desc,
      };
      w.protos.set(spec.id, proto);
      const localKey = spec.id.split('/')[1];
      room.spawns ||= [];
      if (!room.spawns.some((s) => s.id === spec.id || s.npc === localKey)) {
        room.spawns.push({ id: spec.id, npc: localKey, max: 1, kind: 'npc' });
      }
      const live = w.clone(spec.id);
      live.home = room.id;
      live.drops = validDrops.map((d) => ({ ...d }));
      live.moveTo(room);
      stats.npcs++;
    }
  }

  // 5) 掛載墜魔谷完整 7 步副本劇情線，並刷新 story.lines 快取
  const zZone = w.zones.get('w-renjie-zhuimo');
  if (zZone) {
    zZone.stories ||= [];
    if (!zZone.stories.some((s) => s && s.id === ZHUIMO_BLOODFLAME_STORY.id)) {
      zZone.stories.push(ZHUIMO_BLOODFLAME_STORY);
      stats.storyAdded = true;
    }
    try {
      if (w.d?.story) {
        w.d.story.cache = null;
        void w.d.story.lines;
      }
    } catch (err) {
      swallow('sanjie-v154-zhuimo.storyCache', err);
    }
  }

  return stats;
}

export default applyV154ZhuimoCanon;
