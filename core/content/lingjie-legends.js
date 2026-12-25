// v110 原著核心人物擴充：14 位《凡人修仙傳・靈界篇》角色（青元子、銀月、紫靈、冰魄仙子、青龍上人、
// 雷羅、金悅大長老、碧影、六極聖祖真身、呼慶雷、螟蟲之母、南宮婉、車老妖、七妙真人）。
// 由 lingjie-world.js 在 v2.1 板塊擴充之後掛進既有房（不新增房，維持 168 房拓樸），
// 每位角色的專屬武學配置於 lingjie-arts.js 的 LINGJIE_NPC_ARTS。
import { LINGJIE_ARTS, LINGJIE_NPC_ARTS } from './lingjie-arts.js';

const ABILITY_SET = (name, level) => {
  const boost = level >= 1688 ? 1.18 : 1;
  return [
    { name: `${name}・本命神通`, kind: 'damage', mult: 2.5 * boost, chance: 0.2, charge: level >= 987, warn: `{HIR}${name}周身靈光大盛，正在蓄積本命神通！{NOR}`, msg: `$N催動本命靈光，一記「${name}・本命神通」直取$n的$l！` },
    { name: `${name}・靈域鎮壓`, kind: 'aoe', mult: 1.7 * boost, chance: 0.14, msg: `$N展開靈域，「${name}・靈域鎮壓」向四周橫掃，$n被靈壓逼得連退數步！` },
    { name: `${name}・回元秘術`, kind: 'heal', amount: 0.14, chance: 0.1, below: 0.55, msg: `$N掐訣運轉回元秘術，周身靈力倒卷，傷勢以肉眼可見的速度恢復。` },
  ];
};

// 每位角色：zone／room／key（本地 key）＋NPC 資料。room 皆為既有 168 房之一。
export const LINGJIE_LEGENDS = Object.freeze([
  {
    zone: 'w-lingjie-mojie', room: 'qingyuan-palace', spawnZone: 'w-lingjie-tianyuan', key: 'qingyuanzi',
    name: '青元子', title: '青元宮開派祖師・大乘劍修', level: 1970, gender: 'male',
    flags: ['spar', 'main', 'leader', 'sect-master'], masterFamily: 'lj-qingyuan', force: 'lj-qingyuan-force', cat: 'sword',
    weapon: 'w-lingjie-treasure/qingyuan-gujian',
    desc: '青元子一身青袍立於青元殿階前，面容清癯如古松，眼神卻清亮得能照見劍心。他親手開創青元劍訣、大庚劍陣與辟邪神雷三術，歷劫數萬年終入大乘；一身劍意收於袖中，更是深不可測。',
    asks: {
      '青元劍訣|傳授|指點': '青元劍訣重在劍心不亂；大庚劍陣以庚金劍氣成網，辟邪神雷則專破邪魔。三者相濟，方為青元宮一脈正宗。',
      '空間|瞬移': '遁術一途，到了大乘便不再是躲避，而是掌握虛空間隙；我的空間瞬移術，可傳給入我青元宮的後輩。',
      '韓立|青元宮': '韓立那小子已於青元宮成道，你若肯下苦功，青元宮亦不缺你一份傳承。',
    },
    drops: [
      { item: 'w-lingjie-tianyuan/xuantian-zhanling-jian', chance: 0.5 },
      { item: 'w-lingjie-gear/lj-gear-daxing-spells', chance: 0.9 },
      { item: 'w-lingjie-mojie/niepan-mojing', chance: 0.4 },
    ],
  },
  {
    zone: 'w-lingjie-wilds', room: 'tianlang-plains-north', key: 'yinyue',
    name: '銀月', title: '天狼古原妖族盟主・雪玲', level: 1680, gender: 'female',
    aliases: ['雪玲', '銀月雪玲'],
    flags: ['spar', 'main'], cat: 'blade', weapon: 'w-lingjie-treasure/qixing-yueren',
    desc: '銀月一襲銀白裘袍佇立天狼古原北端，月光般的長髮隨風輕揚，金瞳中含著妖族的野性與修行者的沉靜。她曾是韓立身側的妖界故人，如今鎮守古原，月刃一晃便是一道銀虹。',
    asks: {
      '銀月|雪玲|天狼': '天狼古原的妖狼只認強者；月影之下，我的刀不會留情。想與我切磋，儘管出手。',
      '七星月刃|天狼月影遁': '七星月刃與天狼月影遁，前者主攻、後者主遁，乃銀月一脈的不傳之學；欲學者可尋《七星月刃刀》與《天狼月影遁》秘笈。',
      '韓立|故人': '故人已成青元宮道主，我也不能落後；修行一途，慢一步便要落後十年。',
    },
    abilities: [
      { name: '七星月刃・月華斬', kind: 'damage', mult: 2.9, chance: 0.2, charge: true, warn: '{HIW}月華凝於刃脊，銀月正在催動「七星月刃・月華斬」！{NOR}', msg: '$N手中七星月刃一轉，七道寒芒如月華瀉地，直取$n的$l！' },
      { name: '天狼月影遁・反噬', kind: 'aoe', mult: 1.8, chance: 0.14, msg: '$N身影一晃化成月影，「天狼月影遁・反噬」自月光中反手掠向四周！' },
      { name: '天狼血息', kind: 'heal', amount: 0.14, chance: 0.1, below: 0.55, msg: '$N運起天狼血息，傷口以肉眼可見的速度癒合。' },
    ],
    drops: [
      { item: 'w-lingjie-gear/lj-gear-heti-blade', chance: 0.9 },
      { item: 'w-lingjie-art/qixing-yueren-dao-manual', chance: 0.2 },
      { item: 'w-lingjie-art/tianlang-yueying-dun-manual', chance: 0.2 },
      { item: 'w-lingjie-wilds/zhenling-xuetu', chance: 0.3 },
    ],
  },
  {
    zone: 'w-lingjie-mojie', room: 'baohua-flower-sea', key: 'ziling',
    name: '紫靈', title: '魔劫前線天魔聖女・汪凝', level: 1620, gender: 'female',
    aliases: ['汪凝'],
    flags: ['spar', 'main'], cat: 'whip', weapon: 'w-lingjie-treasure/xuantian-xianteng-bian',
    desc: '紫靈立在寶花花海邊緣，紫色魔衣繡著花影，眉目妖豔之間藏著一抹說不清的溫柔與殺意。她出身魔界旁支，卻與人族修士有舊情，手中長鞭一抖，花雨與魔音齊落。',
    asks: {
      '紫靈|汪凝|天魔': '天魔並非只有殺戮；幻音入耳，心志不固者便已落敗。',
      '幻音天魔鞭': '鞭法重在幻與速；《幻音天魔鞭》的幻音天魔，是從魔界音律中悟出來的。',
      '寶花|魔界|前線': '寶花始祖與元魘始祖之下，魔界各支並不相同；我這一支，只認自己的道。',
    },
    abilities: [
      { name: '幻音天魔鞭・亂神', kind: 'damage', mult: 2.7, chance: 0.2, charge: true, warn: '{HIM}紫靈手中長鞭嗡鳴，幻音正自四面八方湧來！{NOR}', msg: '$N長鞭一抖，一道「幻音天魔鞭・亂神」帶著勾魂魔音抽向$n的$l！' },
      { name: '天魔魅影', kind: 'busy', rounds: 1, chance: 0.12, msg: '$N身形化作魅影，「天魔魅影」在$n識海中一震，令其愣立當場！' },
      { name: '天魔回氣', kind: 'heal', amount: 0.12, chance: 0.1, below: 0.5, msg: '$N深吸一口魔氣，傷勢在魔光中緩緩平復。' },
    ],
    drops: [
      { item: 'w-lingjie-gear/lj-gear-heti-whip', chance: 0.9 },
      { item: 'w-lingjie-art/huanyin-tianmo-bian-manual', chance: 0.2 },
      { item: 'w-lingjie-mojie/niepan-mojing', chance: 0.3 },
    ],
  },
  {
    zone: 'w-lingjie-wilds', room: 'xuanwu-ice-abyss', key: 'bingpo-xianzi',
    name: '冰魄仙子', title: '小極宮冰魄一脈師尊・合體修士', level: 1380, gender: 'female',
    flags: ['spar', 'main', 'sect-master'], masterFamily: 'lj-xiaoji', force: 'lj-xiaoji-force', cat: 'whip',
    weapon: 'w-lingjie-treasure/bingpo-hanjing-suo',
    desc: '冰魄仙子素白衣袂立於玄武冰淵之上，眉睫似凝了一層薄霜，聲音清冷如碎瓊。她以寒晶抽絲成鞭，鞭影過處冰霧瀰漫，連靈力都結成霜華。',
    asks: {
      '冰魄|小極宮|寒冰': '小極宮的寒髓玄冰訣劍走極寒；我自冰魄一脈另悟鞭法，寒絲所至，經脈俱凝。',
      '冰魄寒絲鞭': '若欲修我冰魄寒絲鞭，先習冰魄仙子親注的《冰魄寒絲鞭》秘笈，再以寒髓靈氣溫養即可。',
      '冰原|雪峰': '冰原上的冰魂雪魄最懂飢餓；前來求教者，先在寒風中站穩再說。',
    },
    drops: [
      { item: 'w-lingjie-gear/lj-gear-heti-whip', chance: 0.85 },
      { item: 'common/lingxi-crystal', chance: 0.5 },
    ],
  },
  {
    zone: 'w-lingjie-tianyuan', room: 'shengdao-hall', key: 'qinglong-shangren',
    name: '青龍上人', title: '人族大乘老祖・青龍戰刀之主', level: 1950, gender: 'male',
    flags: ['spar', 'main', 'leader'], cat: 'blade', weapon: 'w-lingjie-treasure/qinglong-zhantao',
    desc: '青龍上人魁偉如山，一身青鱗戰甲上的龍紋隨呼吸微微游動。他的青龍戰刀寬厚如門板，刀鋒斜指地面，殿中靈氣都被那股刀意逼得四散。',
    asks: {
      '青龍|戰刀|刀法': '刀為百兵之膽，我這柄青龍戰刀跟了我三千年；一記青龍裂空斬，斬過的魔將不計其數。',
      '人族|聖島|大乘': '人族在靈界站穩腳跟，靠的從不是仁善，而是刀口上爭來的十萬年。',
      '魔劫|決戰': '魔劫當前，百族同舟；你要敢與我並肩，便去前線走一遭。',
    },
    abilities: [
      { name: '青龍斬岳・裂空', kind: 'damage', mult: 3.1, chance: 0.2, charge: true, warn: '{HIR}青龍戰刀龍吟大作，青龍上人正在蓄積「青龍斬岳・裂空」！{NOR}', msg: '$N雙手握刀，「青龍斬岳・裂空」自下而上劈出，一道青色刀罡直裂長空，斬向$n的$l！' },
      { name: '龍吟鎮魔', kind: 'aoe', mult: 1.9, chance: 0.14, msg: '$N橫刀一掃，「龍吟鎮魔」下龍影盤旋，將四周$n全數掃退！' },
      { name: '戰體回元', kind: 'heal', amount: 0.14, chance: 0.1, below: 0.55, msg: '$N周身龍鱗靈光流轉，傷勢在龍息中迅速癒合。' },
    ],
    drops: [
      { item: 'w-lingjie-gear/lj-gear-daxing-blade', chance: 0.9 },
      { item: 'w-lingjie-art/qinglong-liekong-dao-manual', chance: 0.25 },
      { item: 'w-lingjie-tianyuan/zhenling-token', chance: 0.3 },
    ],
  },
  {
    zone: 'w-lingjie-leiming', room: 'tianlei-temple', key: 'leiluo',
    name: '雷羅', title: '雷鳴大陸人族體修老祖・法體雙修', level: 1960, gender: 'male',
    flags: ['spar', 'main', 'leader', 'sect-master'], masterFamily: 'lj-tianlei', force: 'lj-tianlei-force', cat: 'staff',
    weapon: 'w-lingjie-treasure/leiluo-zhentian-gun',
    desc: '雷羅身形如鐵塔，裸露的肩背遍布雷擊般的銀藍紋路，手中雷羅鎮天棍一頓地面，整座天雷正殿都嗡嗡作響。他以體修入道，兼修雷法，一棍落下雷霆與氣力同至。',
    asks: {
      '雷羅|體修|法體': '體修不是蠻力，法體雙修方能將經脈練成雷道；棍為體修重器，尋常法器可沒這等份量。',
      '雷羅鎮岳棍': '我的雷羅鎮岳棍，一棍落岳、二棍鎮天；有緣者持《雷羅鎮岳棍》秘笈修習即可入門。',
      '雷鳴|天雷宗': '天雷宗鎮守雷鳴大陸萬年，雷修與體修的根基要從淬體開始；你有膽量，我便收了。',
    },
    abilities: [
      { name: '雷羅鎮岳・壓頂', kind: 'damage', mult: 3.2, chance: 0.2, charge: true, warn: '{HIR}雷羅鎮天棍雷光暴閃，雷羅正在蓄積「雷羅鎮岳・壓頂」！{NOR}', msg: '$N雙手將鎮天棍高高掄起，「雷羅鎮岳・壓頂」帶著萬鈞雷威當頭砸向$n的$l！' },
      { name: '鎮天雷掃', kind: 'aoe', mult: 2.0, chance: 0.14, msg: '$N橫棍一掃，「鎮天雷掃」掀起一圈雷暴，將四周$n盡數震退！' },
      { name: '雷體再生', kind: 'heal', amount: 0.15, chance: 0.1, below: 0.6, msg: '$N周身雷紋一亮，破損的血肉在雷光中迅速重生。' },
    ],
    drops: [
      { item: 'w-lingjie-gear/lj-gear-daxing-staff', chance: 0.9 },
      { item: 'w-lingjie-leiming/thunder-crystal', chance: 0.6 },
    ],
  },
  {
    zone: 'w-lingjie-fengyuan-clans', room: 'tianpeng-hall', spawnZone: 'w-lingjie-feiling', key: 'jinyue',
    name: '金悅仙子', title: '天鵬聖族大長老・風雷遁術宗師', level: 1650, gender: 'female',
    aliases: ['金悅', '金悅大長老', '金悅仙子'],
    flags: ['spar', 'main', 'guide', 'sect-master'], masterFamily: 'lj-tianpeng', force: 'lj-tianpeng-force', cat: 'unarmed',
    weapon: 'w-lingjie-treasure/zhenlei-gu',
    desc: '金悅仙子一襲赤金羽衣、神態沉靜，乃飛靈天鵬一族大長老，背後天鵬雙翼雖收斂卻仍隱隱透出風雷之聲；她既掌天鵬聖殿風雷遁術傳承，亦於金悅閣指點後輩天鵬試煉與廣寒界情報。',
    asks: {
      '金悅|天鵬|風雷遁': '天鵬一族以速度立族；雷遁・風雷翅便是把速度練成殺法的法門。',
      '天鵬|天鵬聖羽|試煉|驚蟄|十二變': '天鵬試煉台由少主白璧與聖女雷蘭駐守；勝過白璧便得天鵬認可，可兌換天鵬聖羽，亦是《驚蟄十二訣》游天鯤鵬變的真靈引子。',
      '廣寒界|廣寒令|魚店主': '欲入廣寒界，先到雷鳴坊市找五光族魚店主換一枚廣寒令；廣寒古傀儡殿裡沉睡的黃金蟹傀儡，可是上古仙界偽仙殘骸。',
      '聯軍|魔劫|聯軍路線': '越隆老祖已分派各支備戰；你若有志，先於天鵬試煉台一戰，再隨我等共赴魔劫。',
      '拜師|天鵬聖殿': '入我天鵬聖殿，風雷羽刃、天鵬裂空爪與雷遁・風雷翅，都可逐一傳你。',
      '角蚩|海域': '角蚩一族與我天鵬向來互有摩擦，但面對魔劫，誰也顧不上舊怨了。',
    },
    drops: [
      { item: 'w-lingjie-gear/lj-gear-heti-unarmed', chance: 0.9 },
      { item: 'w-lingjie-wilds/leipeng-zhenyu', chance: 0.4 },
      { item: 'w-lingjie-fengyuan-clans/tianpeng-feather', chance: 0.6 },
    ],
  },
  {
    zone: 'w-lingjie-fengyuan-clans', room: 'jiaochi-coral-hall', key: 'biying',
    name: '碧影', title: '角蚩海尊・合體後期頭目', level: 1520, gender: 'male',
    flags: ['spar', 'main', 'leader'], cat: 'whip', weapon: 'w-lingjie-treasure/wanling-fulong-bian',
    desc: '碧影一身墨綠鱗甲如深海礁石，周身纏著鹹腥的水霧，眉骨高聳、瞳孔細長。他原是角蚩海族旁支修士，靠一卷雷修功法起家，如今一手雷龍鞭、一手玄鐵棍，海尊之名不虛。',
    asks: {
      '碧影|角蚩|海尊': '角蚩海族以水雷二法見長；我這條雷龍鞭，抽過的妖獸不比你吃過的飯少。',
      '鎮海玄鐵棍|雷龍鞭': '鞭可攻可纏，棍可守可鎮；一攻一守，這才是海尊的成名路數。',
      '海王|珊瑚殿': '海王殿下自有規矩；你能入殿，說明海族願與人族共抗魔劫。',
    },
    abilities: [
      { name: '雷龍掃海・角蚩潮湧', kind: 'aoe', mult: 1.9, chance: 0.18, msg: '$N手中長鞭雷光一閃，「雷龍掃海・角蚩潮湧」捲起一道海雷，$n被逼得連退數步！' },
      { name: '玄鐵鎮濤', kind: 'damage', mult: 2.6, chance: 0.18, msg: '$N橫過玄鐵重棍，「玄鐵鎮濤」當頭砸向$n的$l！' },
      { name: '海息回元', kind: 'heal', amount: 0.13, chance: 0.1, below: 0.5, msg: '$N周身水霧倒捲，傷勢隨海息漸漸平復。' },
    ],
    drops: [
      { item: 'w-lingjie-gear/lj-gear-heti-whip', chance: 0.85 },
      { item: 'w-lingjie-art/jiaochi-leilong-bian-manual', chance: 0.2 },
      { item: 'w-lingjie-art/zhenhai-xuantie-gun-manual', chance: 0.2 },
      { item: 'w-lingjie-gear/lj-gear-heti-boots', chance: 0.85 },
    ],
  },
  {
    zone: 'w-lingjie-mojie', room: 'six-extremes-altar', key: 'liuji-shengzu',
    name: '六極聖祖', title: '六極聖祖真身・魔界大乘', level: 2005, gender: 'female',
    aliases: ['六極始祖', '六極聖祖真身'],
    flags: ['boss', 'spar', 'main'], cat: 'unarmed', weapon: 'w-lingjie-treasure/wanling-fulong-bian',
    desc: '六極聖祖真身自六極魔壇的魔光中走出，六臂各結魔印，每一隻手掌上都浮著一團深紫近黑的魔焰。魔界六極之力的本尊，連呼吸都帶著崩壞的味道。',
    asks: {
      '六極|聖祖|魔界': '六極者，六合之極也；魔界六脈魔祖皆我分身，如今真身既出，你該明白自己站在何處。',
      '魔劫|血祭|馬良': '馬良那廝借血祭重開仙門，魔界亦不過是他血海裡的一汪；螳螂捕蟬，黃雀在後。',
      '真身|分身': '壇上魔影只是我散出的一縷魔念；真身現世，靈界眾生便該知道何謂六極。',
    },
    abilities: [
      { name: '六極魔域・萬魔朝宗', kind: 'aoe', mult: 2.5, chance: 0.22, charge: true, warn: '{HIR}六極魔壇魔氣倒灌，六極聖祖真身正在張開「六極魔域・萬魔朝宗」！{NOR}', msg: '$N六臂同結魔印，「六極魔域・萬魔朝宗」將漫天魔焰壓向四周$n！' },
      { name: '聖祖真身・魔祖降世', kind: 'damage', mult: 3.4, chance: 0.2, msg: '$N一聲低吟，「聖祖真身・魔祖降世」凝成一道漆黑魔掌直拍$n的$l！' },
      { name: '六極魔息', kind: 'heal', amount: 0.16, chance: 0.14, below: 0.5, msg: '$N周身魔光一轉，「六極魔息」自壇中魔脈倒灌其體，傷勢迅速癒合！' },
    ],
    drops: [
      { item: 'w-lingjie-mojie/niepan-mojing', chance: 0.8 },
      { item: 'w-lingjie-gear/lj-gear-daxing-unarmed', chance: 0.95 },
      { item: 'w-lingjie-treasure/xuantian-ruyi-ren', chance: 0.2 },
    ],
  },
  {
    zone: 'w-lingjie-mojie', room: 'blood-light-sea', key: 'huqinglei',
    name: '呼慶雷', title: '魔尊・魔界煉體大乘', level: 2012, gender: 'male',
    flags: ['boss', 'spar', 'main'], cat: 'blade', weapon: 'w-lingjie-treasure/xueyu-xiuluo-dao',
    desc: '呼慶雷一身暗紅魔甲早已被血海浸透，肌骨如鐵、筋絡似蟒，手掌一握便有空氣被捏爆的聲響。他以肉身橫行魔界，一柄修羅魔刀更是從血海之中生生殺出來的。',
    asks: {
      '呼慶雷|魔尊|煉體': '煉體到了大乘，肉身便是法寶；刀不過是手腳的延伸，你敢走近一丈，就是我出刀的時候。',
      '天魔斬魄刀': '斬魄一刀，不在刀鋒而在刀意；魔獄一開，你護體靈光便是紙糊的。',
      '魔界|終局': '血海盡頭便是我的地界；能一路殺到這裡，你有資格死在我的刀下。',
    },
    abilities: [
      { name: '天魔斬魄刀・刀獄', kind: 'damage', mult: 3.3, chance: 0.2, charge: true, warn: '{HIR}血海翻湧，呼慶雷手中修羅魔刀刀身血紋暴亮！{NOR}', msg: '$N修羅魔刀斜劈而下，「天魔斬魄刀・刀獄」凝出血色刀獄，直取$n的$l！' },
      { name: '魔尊霸體・震岳', kind: 'busy', rounds: 1, chance: 0.14, msg: '$N一步踏落，「魔尊霸體・震岳」震得$n氣血翻亂，一時動彈不得！' },
      { name: '魔血續體', kind: 'heal', amount: 0.16, chance: 0.12, below: 0.55, msg: '$N張口一吸，血海魔氣倒灌入體，「魔血續體」令傷勢瞬間大片癒合！' },
    ],
    drops: [
      { item: 'w-lingjie-mojie/maliang-zhenxue', chance: 0.4 },
      { item: 'w-lingjie-art/tianmo-zhanpo-dao-manual', chance: 0.25 },
      { item: 'w-lingjie-gear/lj-gear-daxing-blade', chance: 0.95 },
      { item: 'w-lingjie-treasure/potian-chui', chance: 0.2 },
    ],
  },
  {
    zone: 'w-lingjie-wilds', room: 'miasma-swamp-deep', key: 'mingchong-zhimu',
    name: '螟蟲之母', title: '蠻荒終極天劫・蟲潮之源', level: 2022, gender: 'female',
    aliases: ['螟母'],
    flags: ['boss', 'main'], cat: 'spells',
    desc: '螟蟲之母盤踞在毒沼最深處，龐大的蟲軀如一座蠕動的黑山，成千上萬的螟蟲自其體表湧出又鑽回，空氣裡盡是振翅的嗡鳴。牠是靈界最大的浩劫之一，也是靈界頂級玄天靈寶的孕育之地。',
    asks: {
      '螟蟲|蟲潮|天劫': '……（無盡的嗡鳴聲中，蟲母似在回應你的注視，毒霧翻湧。）',
      '玄天|靈寶|終局': '蟲母體內孕著靈界最珍貴的玄天靈寶素材；古往今來，能從牠身上取走寶物的人並不多。',
      '蠻荒|毒沼|終局': '蠻荒毒沼深處便是其巢穴；大乘修士也不願輕易招惹這片蟲海。',
    },
    abilities: [
      { name: '螟蟲之母・蟲海噬靈', kind: 'aoe', mult: 2.6, chance: 0.24, charge: true, warn: '{HIR}毒沼嗡鳴大作，螟蟲之母周圍湧起無邊蟲海！{NOR}', msg: '$N蟲軀一顫，「螟蟲之母・蟲海噬靈」驅動蟲潮鋪天蓋地湧向四周$n！' },
      { name: '母巢毒刺・噬魂', kind: 'damage', mult: 3.3, chance: 0.2, msg: '$N蟲軀前端一節毒刺暴射而出，「母巢毒刺・噬魂」直取$n的$l！' },
      { name: '母巢再生', kind: 'heal', amount: 0.18, chance: 0.16, below: 0.6, msg: '$N體表蟲群蜂擁，破損的血肉「母巢再生」瞬間補齊！' },
    ],
    drops: [
      { item: 'w-lingjie-treasure/xuantian-hulu', chance: 0.35 },
      { item: 'w-lingjie-treasure/baling-chi', chance: 0.3 },
      { item: 'w-lingjie-treasure/yuanhe-wuji-shan', chance: 0.2 },
      { item: 'w-lingjie-wilds/zhenling-jingxue', chance: 0.8 },
      { item: 'w-lingjie-gear/lj-gear-daxing-spells', chance: 0.95 },
    ],
  },
  {
    zone: 'w-lingjie-mojie', room: 'qingyuan-palace', spawnZone: 'w-lingjie-tianyuan', key: 'nangong-wan',
    name: '南宮婉', title: '青元宮道侶・素女輪迴訣傳人', level: 1660, gender: 'female',
    flags: ['spar', 'main', 'sect-master'], masterFamily: 'lj-qingyuan', force: 'lj-qingyuan-force', cat: 'spells',
    weapon: 'w-lingjie-treasure/zhuque-huan',
    desc: '南宮婉素裙如雪，眉眼溫婉卻自有一股威儀，腕上朱雀環火光流轉，映得她面容明滅不定。她隨韓立一路自人界走到靈界，修為已至合體後期。',
    asks: {
      '南宮婉|道侶|素女': '《素女輪迴訣》是我在靈界所悟；輪迴靈氣既可傷敵，也能滌蕩負面狀態、回補己身靈力。',
      '朱雀環|本命靈寶': '朱雀環是我本命溫養的法寶；控火連擊之際，也要記得自身經脈承受得住。',
      '韓立|青元宮': '他忙著理青元宮的事，倒把拜師教導的活交給我了；你要入門，我亦收得。',
    },
    drops: [
      { item: 'w-lingjie-gear/lj-gear-heti-spells', chance: 0.9 },
      { item: 'w-lingjie-gear/lj-gear-heti-robe', chance: 0.85 },
    ],
  },
  {
    zone: 'w-lingjie-wilds', room: 'wilds-market-camp', key: 'chelaoyao',
    name: '車老妖', title: '煉器大能・百脈煉寶訣創法者', level: 1880, gender: 'male',
    flags: ['spar', 'main', 'sect-master'], masterFamily: 'lj-baizao', force: 'lj-qianji-force', cat: 'unarmed',
    weapon: 'w-lingjie-treasure/yuanhe-wuji-shan',
    desc: '車老妖一身油膩工匠袍，腰間掛滿大小不一的煉器匣子，手指粗短卻佈滿精細傷痕。他一輩子煉出的寶物不計其數，其中元合五極山與百脈煉寶訣最為人稱道。',
    asks: {
      '車老妖|煉器|百脈': '煉器之人，最懂寶物也有脾氣；《百脈煉寶訣》便是我以周身經脈同時溫養多件法寶的法門。',
      '元合五極山|通天靈寶': '元合五極山是我畢生心血；五極元磁護體反震，戴上它便知道何謂防禦通天重寶。',
      '百造山|千機閣': '百造山裡頭的機關傀儡，十件有九件經我手；想學煉器，先學會耐得住性子。',
    },
    drops: [
      { item: 'w-lingjie-gear/lj-gear-daxing-robe', chance: 0.9 },
      { item: 'w-lingjie-treasure/jingang-quan-huan', chance: 0.2 },
    ],
  },
  {
    zone: 'w-lingjie-tianyuan', room: 'tianyuan-elder-hall', key: 'qimiao-zhenren',
    name: '七妙真人', title: '人族大乘高人・通天靈寶守護者', level: 1985, gender: 'male',
    flags: ['spar', 'main', 'leader'], cat: 'spells',
    weapon: 'w-lingjie-treasure/jinlei-zhuzhang',
    desc: '七妙真人面容尋常，一身灰舊道袍洗得泛白，唯有一雙眼睛通透得不像凡人。他守護靈界通天靈寶的傳承多年，據說當年曾以一人之力擋住魔界一支大軍。',
    asks: {
      '七妙|通天靈寶|玄天': '靈界的通天靈寶各有緣法，強求不得；能得其一，已是天大機緣。',
      '大乘|終局|魔劫': '大乘不是終點，只是又能多看這方天地幾眼；魔劫當頭，多看幾眼之前先殺幾個魔頭。',
      '廣寒|真靈|魔界': '廣寒界與靈界的通道早已殘破，真靈血脈、通天靈寶與魔劫，是這一代修士各自要面對的關。',
    },
    drops: [
      { item: 'w-lingjie-gear/lj-gear-daxing-spells', chance: 0.9 },
      { item: 'w-lingjie-treasure/zhenlei-gu', chance: 0.15 },
    ],
  },
]);

function buildLegend(zone, def) {
  const fullId = `${zone.id}/${def.key}`;
  const arts = LINGJIE_NPC_ARTS[fullId] || [];
  const level = def.level;
  const cat = def.cat || 'spells';
  const skills = { force: level, [cat]: level, dodge: level, parry: level, literate: Math.min(level, 150) };
  for (const art of arts) skills[art] = level;
  const enable = {};
  if (def.force) enable.force = def.force;
  if (arts[0]) enable[cat] = arts[0];
  let master = null;
  if (def.masterFamily) {
    const baseCats = [...new Set([
      'force', 'dodge', 'parry', cat,
      ...arts.flatMap((a) => LINGJIE_ARTS[a]?.cats || []),
    ])];
    const teaches = {
      ...Object.fromEntries(baseCats.map((c) => [c, level])),
      ...(def.force ? { [def.force]: level } : {}),
      ...Object.fromEntries(arts.map((a) => [a, level])),
    };
    master = { family: def.masterFamily, rank: 1, public: false, teaches };
    for (const [k, v] of Object.entries(teaches)) skills[k] = v;
  }
  const flags = [...new Set(def.flags || [])];
  if (def.masterFamily && !flags.includes('spar')) flags.push('spar');
  return {
    name: def.name, title: def.title, ids: [def.name, def.key, ...(def.aliases || [])],
    gender: def.gender || 'male', level, desc: def.desc, kind: 'npc', zone: zone.id,
    flags, skills, enable,
    ...(master ? { master } : {}),
    weapon: def.weapon || 'common/steel-sword',
    wear: [],
    abilities: def.abilities || ABILITY_SET(def.name, level),
    attackMsgs: [
      `$N抬手凝出一道靈光，直取$n的$l！`,
      `$N周身法力一蕩，威力駭人地轟向$n的$l！`,
      `$N腳踏靈紋，身形如電，一擊拍向$n的$l！`,
    ],
    drops: def.drops || [{ item: 'common/salve', chance: 0.4 }],
    ask: {
      '來歷|身分|身份|是誰': `${def.name}：${def.title}。`,
      '靈界|局勢|局勢如何': `${def.name}說起靈界近況：魔界聖域蠢蠢欲動，人族、妖族與靈族勉強結盟，真仙血祭的陰影正悄悄逼近。`,
      '修煉|指點|突破': `${def.name}沉吟道：「靈界修行首重根基；越級斬殺強敵可頓悟跳級，但大境界自有鎖頂，切勿貪功冒進。」`,
      ...(def.asks || {}),
    },
    _lingjie: true,
    _v110Legend: true,
  };
}

/**
 * 把 14 位 v110 原著角色掛進 v2.1 既有 168 房的既有房間（不新增房）。
 * @param {Map<string, object>} byId zone.id → zone
 * @returns {{ npcs: Record<string, object>, ids: string[] }}
 */
export function augmentLingjieLegends(byId) {
  const npcs = {};
  const ids = [];
  for (const def of LINGJIE_LEGENDS) {
    const zone = byId.get(def.zone);
    if (!zone) continue;
    // v126：原著名場房間可能已遷往新板塊（如青元行宮／天鵬聖殿）；以 spawnZone 指出最終駐地房間，NPC 原型 full id 不變。
    const spawnZone = byId.get(def.spawnZone || def.zone) || zone;
    const room = spawnZone.rooms[def.room] || zone.rooms[def.room];
    if (!room) throw new Error(`lingjie-legends: 找不到房間 ${def.zone}/${def.room}`);
    const proto = buildLegend(zone, def);
    zone.npcs[def.key] = proto;
    const spawnNpc = spawnZone.id === zone.id ? def.key : `${zone.id}/${def.key}`;
    if (!room.spawns.some((s) => s.npc === def.key || s.npc === spawnNpc)) room.spawns.push({ npc: spawnNpc, max: 1 });
    npcs[`${zone.id}/${def.key}`] = proto;
    ids.push(`${zone.id}/${def.key}`);
  }
  return { npcs, ids };
}

export const LINGJIE_LEGEND_NPC_IDS = Object.freeze(LINGJIE_LEGENDS.map((d) => `${d.zone}/${d.key}`));

export default LINGJIE_LEGENDS;
