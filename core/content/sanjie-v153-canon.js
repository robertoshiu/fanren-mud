// v153：全三界原著最終擴編（人界 +58 → 345／靈界 +90 → 459／仙界 +109 → 568，總計 1,372 房）。
// 涵蓋越國七派完整山門、血色禁地七派路線、虛天殿五關、鎮魔塔逐層、墨府與天星城五層、大禪寺／天瀾聖殿、
// 彩鳳／地龍／影族／夜叉／角蚩據點、地淵七層、廣寒藥園與儀星台、冥河苦靈島、天淵收徒、蠻荒天地奇寒秘境、
// 魔劫三始祖對壘、古雲百造山、黑風四島、北寒四宗內門、冥寒多殿、太歲十八層古廟、金源與小金源、真言五經、
// 魔域聖城／玄城／傀城／積鱗空境、灰界九幽／修羅城、輪迴六道盤、鎖天大陣與玄天葫蘆秘庫、天庭多層與時間本源海。
import { swallow } from '../optional.js';
import { Room } from '../entity.js';
import { realmIndexOfLevel } from '../realms.js';

const OPP_DIR = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' };
const PROTECTED_ANCHORS = new Set([
  'w-renjie-tiannan/jiu-guo-post',
  'w-renjie-zhengdao/zhengmo-border-pass',
  'w-renjie-modao/modao-dark-market',
  'w-renjie-kunwu/kunwu-entrance',
  'w-renjie-beiji/xiaoji-jade-spring',
  'w-renjie-kunwu/kunwu-silverwing-stone-forest',
  'w-lingjie-mojie/yuanyan-domain',
  'w-lingjie-mojie/majie-frontline',
]);

// ── 1) 新增原著奇物（五色冰焰法寶線核心）──
export const V153_CANON_ITEMS = Object.freeze([
  {
    id: 'w-lingjie-canon/manhuang-qihan', zone: 'w-lingjie-canon', kind: 'item',
    name: '蠻荒天地奇寒', type: 'misc', unit: '縷', weight: 1, value: 460000,
    tier: 'spirit', quality: 'legend',
    ids: ['蠻荒天地奇寒', '天地奇寒', '蠻荒玄冰奇寒', '蠻荒奇寒', 'manhuang-qihan'],
    desc: '自靈界蠻荒極寒奇淵奪得的天地奇寒本源；可用 flame absorb 蠻荒天地奇寒 融入五色寒焰，令威能暴漲並滋養寄宿其中的五子魔。',
  },
  {
    id: 'w-lingjie-canon/wuse-bingyan-fabao', zone: 'w-lingjie-canon', kind: 'item',
    name: '五色冰焰', type: 'armor', unit: '簇', weight: 1, value: 920000,
    tier: 'spirit', quality: 'legend', req: { realm: 6 },
    armor: { slot: 'accessory', ac: 145 }, mods: { dmgPct: 18, iceDmgPct: 30 },
    fabao: { key: 'wuse-bingyan', power: 2.2, cd: 4, desc: '融合蠻荒天地奇寒與五子同心魔本源煉成之極寒魔焰法寶：極寒鎮封並震懾群魔。' },
    ids: ['五色冰焰', '五色冰焰法寶', 'wuse-bingyan', 'wuse-bingyan-fabao'],
    desc: '融合靈界蠻荒天地奇寒與五子同心魔本源煉化而成的魔焰法寶，可祭入六格法寶輪盤，施展極寒五色魔焰鎮封強敵。',
  },
]);

function mkGearDrops(plane, level, extra = []) {
  const out = [...extra];
  const realmIdx = realmIndexOfLevel(level);
  if (plane === 'renjie') {
    const t = level <= 19 ? null : level < 230 ? 'rj-t1' : level < 459 ? 'rj-t2' : level < 666 ? 'rj-t3' : level < 987 ? 'rj-t4' : 'rj-t5';
    out.push(!t
      ? { item: 'w-mortal-gear/mortal-t0-sword', chance: 0.45 }
      : { item: `renjie/sj-${t}-sword`, chance: 0.55 });
  } else if (plane === 'lingjie') {
    const b = realmIdx <= 1 ? 'lianqi' : realmIdx <= 2 ? 'lianqi_zhuji' : realmIdx === 3 ? 'jiedan' : realmIdx === 4 ? 'yuanying' : realmIdx === 5 ? 'huashen' : realmIdx === 6 ? 'lianxu' : realmIdx === 7 ? 'heti' : 'daxing';
    out.push({ item: `w-lingjie-gear/lj-gear-${b}-sword`, chance: 0.6 });
  } else {
    const x = level < 2500 ? 'x1' : level < 3000 ? 'x2' : level < 3500 ? 'x3' : level < 4000 ? 'x4' : 'x5';
    out.push({ item: `xian/sj-${x}-sword`, chance: 0.65 });
  }
  return out;
}

// 簡寫 tuple：[zoneId, localId, name, anchorLocal, dir, flags, desc, npcKey, npcName, lv, gender, title, nFlags, cat, askObj, extraDrops]
const R = (z, id, name, anc, dir, flags, desc, nk, nn, lv, g, title, nf, cat, ask = {}, drops = []) =>
  [z, id, name, anc, dir, flags, desc, nk, nn, lv, g, title, nf, cat, ask, drops];

// ── 2) 人界 +58 房（287 → 345）──
export const V153_RENJIE_ROOMS = Object.freeze([
  // w-renjie-yueguo +23（35 → 58）：巨劍門4・天闕堡4・清虛門4・化刀塢4・血色禁地七派7
  R('w-renjie-yueguo', 'jujian-gate', '巨劍門山門', 'huangfeng-outer-road', 'north', ['outdoor'],
    '越國七派之一巨劍門外山門，巨石牌樓銘刻千鈞劍意，門下弟子皆負寬脊重劍。',
    'jujian-gate-disciple', '巨劍門接引弟子', 82, 'male', '巨劍門外門執事', ['friendly'], 'sword',
    { 巨劍門: '我門以力御劍，一劍破萬法；往裡便是演劍坪與鑄兵殿。' }),
  R('w-renjie-yueguo', 'jujian-sword-court', '巨劍演劍坪', 'jujian-gate', 'east', ['outdoor'],
    '巨劍門寬闊石坪，數十座試劍石樁佈滿深厚劍痕，罡風獵獵。',
    'jujian-shen-elder', '重劍執事沈長老', 135, 'male', '巨劍門傳功執事', ['friendly'], 'sword',
    { 重劍: '修習巨劍術須先沉氣蓄力，切忌花哨浮躁。' }),
  R('w-renjie-yueguo', 'jujian-forge-hall', '巨劍鑄兵殿', 'jujian-sword-court', 'north', ['indoor'],
    '地火轟鳴的巨劍鍛造大殿，爐火映紅數丈精鐵劍胚。',
    'jujian-forge-elder', '巨劍鑄劍長老', 155, 'male', '巨劍門煉器長老', ['friendly'], 'blade',
    { 鑄劍: '越國精鐵配以玄鐵寒砂，方能鍛出稱手重劍。' }),
  R('w-renjie-yueguo', 'jujian-main-hall', '巨劍門主殿', 'jujian-gate', 'west', ['indoor'],
    '巨劍門掌教議事主殿，懸掛鎮門開山玄鐵巨劍，氣勢厚重森嚴。',
    'jujian-zhao-master', '巨劍門掌門趙老祖', 290, 'male', '巨劍門結丹長老', ['boss'], 'sword',
    { 血色禁地: '禁地開啟在即，切莫讓魔道與別派算計了我門弟子。' }),

  R('w-renjie-yueguo', 'tianque-gate', '天闕堡鐵門', 'fujia-outer-village', 'north', ['outdoor'],
    '越國七派天闕堡高聳玄鐵堡門，守衛森嚴，堡牆符紋隱現。',
    'tianque-gate-steward', '天闕鐵門執事', 85, 'male', '天闕堡守門執事', ['friendly'], 'blade',
    { 天闕堡: '天闕堡以鐵壁陣勢著稱，禁地之中向來行事果決。' }),
  R('w-renjie-yueguo', 'tianque-wall', '天闕堡高牆', 'tianque-gate', 'east', ['outdoor'],
    '繞堡而建的青黑城牆，弩台林立，可俯瞰越國邊境山川。',
    'tianque-bell-guard', '天闕金鐘衛', 120, 'male', '天闕堡巡牆衛', ['passive'], 'unarmed',
    { 陣勢: '堡牆連成金鐘護堡陣，等閒散修難近一步。' }),
  R('w-renjie-yueguo', 'tianque-drill-yard', '天闕演武場', 'tianque-wall', 'north', ['outdoor'],
    '天闕堡弟子操練合擊戰陣之校場，地上刀槍痕跡縱橫。',
    'tianque-drill-master', '天闕演武教頭', 160, 'male', '天闕堡戰陣教頭', ['friendly'], 'blade',
    { 伏擊: '血色禁地弱肉強食，堡中向來講求先發制人。' }),
  R('w-renjie-yueguo', 'tianque-main-hall', '天闕堡主堡大廳', 'tianque-gate', 'west', ['indoor'],
    '天闕堡議事重地，牆懸鐵血戰旗，堡主坐鎮調度七派局勢。',
    'tianque-lord', '天闕堡堡主', 305, 'male', '天闕堡結丹堡主', ['boss'], 'blade',
    { 七派: '魔道六宗蠢蠢欲動，越國七派各自暗中留了一手。' }),

  R('w-renjie-yueguo', 'qingxu-gate', '清虛門山門', 'qingxu-taiji-hall', 'south', ['outdoor'],
    '清虛門松柏蒼翠，白玉山門刻有太極陰陽圖，道韻清寧。',
    'qingxu-gate-boy', '清虛守門道童', 78, 'male', '清虛門知客道童', ['friendly'], 'spells',
    { 清虛門: '清虛門崇尚道法自然，浮雲師叔在殿內靜修太極劍訣。' }),
  R('w-renjie-yueguo', 'qingxu-bagua-court', '清虛八卦坪', 'qingxu-taiji-hall', 'east', ['outdoor'],
    '鋪設青白八卦石陣的演法廣場，道士常在此推演兩儀遁法。',
    'qingxu-taiji-steward', '清虛太極執事', 130, 'male', '清虛門執事道長', ['friendly'], 'sword',
    { 八卦: '兩儀生四象，陣法與劍意相合方能以柔克剛。' }),
  R('w-renjie-yueguo', 'qingxu-alchemy-room', '清虛煉丹房', 'qingxu-bagua-court', 'north', ['indoor'],
    '丹香飄散的清幽石室，數座青銅丹爐溫火慢煉築基輔助丹藥。',
    'qingxu-pill-daoist', '清虛丹房道長', 150, 'male', '清虛門煉丹道長', ['friendly'], 'spells',
    { 煉丹: '靈草年歲愈久藥性愈純，火候一分不可差池。' }),
  R('w-renjie-yueguo', 'qingxu-sanqing-hall', '清虛三清秘殿', 'qingxu-taiji-hall', 'west', ['indoor'],
    '清虛門供奉三清古像的清淨秘殿，太極真氣宛如流水環繞。',
    'qingxu-fuyun-elder', '浮雲真人', 310, 'male', '清虛門結丹掌教', ['friendly'], 'sword',
    { 太極: '清虛門太極兩儀劍訣講究借力打力，守中求勝。' }),

  R('w-renjie-yueguo', 'huadao-pier', '化刀塢水寨碼頭', 'yanyue-creek', 'west', ['outdoor'],
    '化刀塢依水而建的木石碼頭，停滿飛舟小筏，刀光隱隱。',
    'huadao-pier-guard', '化刀水寨哨衛', 84, 'male', '化刀塢哨衛', ['friendly'], 'blade',
    { 化刀塢: '越國七派之中唯我化刀塢專精刀法，進了水寨收斂些氣焰。' }),
  R('w-renjie-yueguo', 'huadao-blade-court', '化刀試刀台', 'huadao-pier', 'north', ['outdoor'],
    '臨水而立的試刀巨台，厚重寒鐵試刀石上切口平整如鏡。',
    'huadao-blade-steward', '化刀執事', 138, 'male', '化刀塢傳功執事', ['friendly'], 'blade',
    { 刀意: '刀走霸道，凝神於刃，一瞬之間分生死。' }),
  R('w-renjie-yueguo', 'huadao-quench-pool', '化刀淬刃潭', 'huadao-blade-court', 'east', ['outdoor'],
    '引入深山寒泉的淬刀靈潭，霧氣氤氳，刀修常在此磨礪刃罡。',
    'huadao-quench-elder', '化刀淬刃長老', 165, 'male', '化刀塢淬刃長老', ['friendly'], 'blade',
    { 淬刃: '寒泉激火方能淬出剛柔並濟的法器刀鋒。' }),
  R('w-renjie-yueguo', 'huadao-main-hall', '化刀塢主塢大殿', 'huadao-pier', 'south', ['indoor'],
    '化刀塢臨崖主殿，堂中懸掛血浪玄刀古匾，氣氛剛猛凌厲。',
    'huadao-master', '化刀塢塢主', 300, 'male', '化刀塢結丹塢主', ['boss'], 'blade',
    { 魔道: '鬼靈門與天煞宗若是犯邊，化刀塢定教他們折戟沉沙。' }),

  R('w-renjie-yueguo', 'xuese-huangfeng-trail', '血色禁地・黃楓谷入口道', 'xuese-entrance', 'east', ['outdoor'],
    '黃楓谷弟子入禁地採藥的必經小徑，兩側血色荊棘密布。',
    'xuese-song-sister', '黃楓禁地女修宋師妹', 105, 'female', '黃楓谷試煉弟子', ['friendly'], 'spells',
    { 黃楓谷: '師兄小心，此去中心環形山沿途既有妖獸，更有別派埋伏！' }),
  R('w-renjie-yueguo', 'xuese-yanyue-marsh', '血色禁地・掩月宗沼澤路', 'xuese-huangfeng-trail', 'north', ['outdoor'],
    '瘴霧瀰漫的血色泥沼，掩月宗弟子藉月輪法器疾掠其上。',
    'xuese-yanyue-disciple', '掩月禁地女修', 115, 'female', '掩月宗試煉弟子', ['passive'], 'sword',
    { 掩月宗: '掩月宗奉師命採集三味主藥，無意與他派無端糾纏。' }),
  R('w-renjie-yueguo', 'xuese-lingshou-forest', '血色禁地・靈獸山毒蟲林', 'xuese-yanyue-marsh', 'east', ['outdoor'],
    '密林深處蟲鳴不斷，靈獸山弟子驅使毒蜂妖獸開路搜藥。',
    'xuese-lingshou-disciple', '靈獸山馭蟲弟子', 122, 'male', '靈獸山試煉弟子', ['passive'], 'spells',
    { 靈獸山: '林中毒蟲畏懼辟邪火符，若無防備切莫深入。' }),
  R('w-renjie-yueguo', 'xuese-jujian-ridge', '血色禁地・巨劍門斷劍坡', 'xuese-outer-barrier', 'west', ['outdoor'],
    '血霧籠罩的亂石斜坡，殘留上屆七派試煉折斷的重劍殘片。',
    'xuese-jujian-scout', '巨劍破陣弟子', 128, 'male', '巨劍門探路弟子', ['passive'], 'sword',
    { 斷劍坡: '先前幾隊修士在此遇伏，地上血跡還沒全乾。' }),
  R('w-renjie-yueguo', 'xuese-tianque-ambush', '血色禁地・天闕堡伏擊谷', 'xuese-qiaoqian-glade', 'west', ['boss-room', 'outdoor'],
    '兩崖夾峙的幽暗山谷，陸鳴遠曾在此伏殺同門奪藥，最終反遭韓立斬於劍下。',
    'lu-mingyuan', '陸鳴遠', 145, 'male', '黃楓谷叛徒陸師兄', ['boss'], 'sword',
    { 陳巧倩: '少管閒事！今日這株靈藥與那女子，我全都要定了！' },
    [{ item: 'common/zhuji-dan', chance: 0.35 }]),
  R('w-renjie-yueguo', 'xuese-qingxu-ruin', '血色禁地・清虛門殘陣丘', 'xuese-ring-hill', 'east', ['outdoor'],
    '古修遺留的破損石陣土丘，清虛門弟子常於陣眼附近尋得天靈果線索。',
    'xuese-qingxu-daoist', '清虛探藥道士', 132, 'male', '清虛門試煉道士', ['passive'], 'spells',
    { 殘陣: '陣基早已傾塌，但中心石殿仍有二級妖獸墨蛟盤踞。' }),
  R('w-renjie-yueguo', 'xuese-huadao-stone-hall', '血色禁地・化刀塢古藥石殿', 'xuese-mojiao-chamber', 'east', ['indoor', 'herbs'],
    '古修藥殿遺跡，石台間隱現霓裳草異香，化刀塢弟子曾在此爭奪靈藥。',
    'xuese-nishang-demon', '霓裳草妖', 148, 'female', '禁地護藥妖靈', ['boss'], 'spells',
    { 霓裳草: '擅摘禁地百年靈草者，先問過吾之毒藤！' }),

  // w-renjie-waixinghai +8（22 → 30）：虛天殿五關
  R('w-renjie-waixinghai', 'xutian-first-pass-gate', '虛天殿第一關・石階殿口', 'xutian-entrance', 'north', ['indoor'],
    '通往虛天殿第一關的百丈青石長階，正魔群雄雲集於此，暗流洶湧。',
    'xutian-manhuzi-aide', '托天魔護法石統領', 605, 'male', '蠻鬍子心腹護法', ['passive'], 'unarmed',
    { 虛天殿: '蠻祖爺已先入幻境，第一關過後還有鬼霧與冰火道！' }),
  R('w-renjie-waixinghai', 'xutian-jimiao-illusion', '虛天殿・極妙幻境深處', 'xutian-illusion-realm', 'north', ['outdoor'],
    '極妙幻境核心，紅粉骷髏與心魔幻象交織，唯道心堅定者方得脫身。',
    'xutian-illusion-steward', '星宮幻境執事', 595, 'male', '星宮監察修士', ['passive'], 'spells',
    { 極妙幻境: '心中有執念者，入此幻境便如陷泥沼，極難自拔。' }),
  R('w-renjie-waixinghai', 'xutian-ghost-mist-abyss', '虛天殿・鬼霧陰風谷', 'xutian-ghost-mist-corridor', 'north', ['indoor'],
    '伸手不見五指的滾滾鬼霧深谷，陰煞鬼物撕咬神識，非雷火法寶難破。',
    'xutian-ghost-king', '鬼霧陰魂王', 608, 'male', '鬼霧凝聚陰王', ['boss'], 'spells',
    { 鬼霧: '入吾鬼霧陰風，三魂七魄皆歸虛天！' }),
  R('w-renjie-waixinghai', 'xutian-ice-path-chamber', '虛天殿・極寒冰道窟', 'xutian-ice-fire-road', 'west', ['indoor'],
    '冰道盡頭的萬載玄冰石窟，寒氣透骨可瞬間凍裂結丹法寶。',
    'xutian-ice-puppet', '冰道玄冰傀', 612, 'male', '虛天古陣冰傀', ['passive'], 'spells',
    { 冰道: '寒流逢火道陽煞便生爆裂，須以護體寶光硬闖。' }),
  R('w-renjie-waixinghai', 'xutian-fire-path-furnace', '虛天殿・熔岩火道坪', 'xutian-ice-fire-road', 'east', ['indoor'],
    '火道中央沸騰的熔岩巨坪，赤炎如龍，唯有極寒之物或肉身強橫者可渡。',
    'xutian-fire-puppet', '火道熔岩傀', 618, 'male', '虛天古陣火傀', ['passive'], 'spells',
    { 火道: '火煞與玄冰相剋，過此關便是虛天內殿。' }),
  R('w-renjie-waixinghai', 'xutian-inner-treasure-pavilion', '虛天內殿・壽元果玉閣', 'xutian-inner-hall', 'east', ['indoor'],
    '虛天內殿偏閣，白玉台陳列壽元果與補天丹遺盒，引無數元嬰修士搶奪。',
    'xutian-jade-puppet', '藏寶玉閣古傀', 625, 'male', '內殿護寶古傀', ['passive'], 'unarmed',
    { 壽元果: '玉盒禁制未破，妄動者必遭古傀圍攻。' }),
  R('w-renjie-waixinghai', 'xutian-iron-puppet-hall', '虛天內殿・煉屍傀儡廊', 'xutian-inner-hall', 'west', ['indoor'],
    '幽暗鐵門長廊，殘留極陰祖師驅使天都屍混戰奪寶的屍氣與焦痕。',
    'xutian-jiyin-guard', '極陰煉屍護法', 592, 'male', '極陰島精銳護法', ['passive'], 'spells',
    { 極陰: '祖師與玄骨老魔反目，整座內殿早已亂作一團！' }),
  R('w-renjie-waixinghai', 'xutian-altar-crack', '虛天拉鼎底・空間暗裂隙', 'xutian-pull-dais', 'down', ['boss-room', 'indoor'],
    '虛天鼎鐵鏈鎖扣深處的空間暗裂隙，古靈意志盤踞其中守護鼎座本源。',
    'xutian-ding-guardian', '虛天護鼎古靈', 640, 'male', '虛天殿護鼎尊靈', ['boss'], 'spells',
    { 虛天鼎: '想拉起虛天鼎？先過本靈這道關卡！' },
    [{ item: 'renjie/xutian-ding-shard', chance: 0.45 }]),

  // w-renjie-kunwu +8（19 → 27）：鎮魔塔 4–8 層與秘殿
  R('w-renjie-kunwu', 'kunwu-zhenmo-tower-4', '鎮魔塔四層・古魔殘陣', 'kunwu-zhenmo-tower-3', 'up', ['indoor'],
    '鎮魔塔第四層殘破石廳，封印符文忽明忽暗，古魔殘影於陣紋間游移。',
    'kunwu-t4-shadow', '四層殘陣古魔影', 955, 'male', '鎮魔塔四層魔影', ['passive'], 'spells',
    { 鎮魔塔: '每往上一層古魔封印便鬆動一分，血焰與元剎絕非善類。' }),
  R('w-renjie-kunwu', 'kunwu-tower4-seal-vault', '鎮魔四層・八靈尺密龕', 'kunwu-zhenmo-tower-4', 'east', ['indoor'],
    '鎮魔塔四層偏側密龕，昔年葉家暗圖所指的八靈尺封藏石盒隱於壁後。',
    'kunwu-vault-puppet', '昆吾護寶古傀', 965, 'male', '鎮魔塔守寶古傀', ['passive'], 'unarmed',
    { 八靈尺: '此寶為昆吾三老鎮魔所用，唯有破除密龕禁制方得一觀。' }),
  R('w-renjie-kunwu', 'kunwu-zhenmo-tower-5', '鎮魔塔五層・百鬼封魔廊', 'kunwu-zhenmo-tower-4', 'up', ['boss-room', 'indoor'],
    '鎮魔塔第五層陰寒迴廊，上古重魔血焰古魔曾在此血戰群修、奪舍復甦。',
    'xueyan-gumo', '血焰古魔', 980, 'male', '鎮魔塔五層魔頭', ['boss'], 'spells',
    { 血焰: '沉睡萬年，終於有新鮮元嬰送上門來！' }),
  R('w-renjie-kunwu', 'kunwu-zhenmo-tower-6', '鎮魔塔六層・玲瓏仙鏡廳', 'kunwu-zhenmo-tower-5', 'up', ['safe', 'indoor'],
    '鎮魔塔第六層清輝盈室，一面破碎古鏡懸浮半空，殘留銀月前身玲瓏妖妃之念。',
    'linglong-remnant', '玲瓏妖妃殘魂', 1005, 'female', '天狼聖族古魂', ['friendly'], 'spells',
    { 鎮魔: '塔頂鎮壓元剎聖祖分魂，若無辟邪神雷與五色寒焰切莫硬闖！', 銀月: '那丫頭分魂流落人間，早晚要隨你飛昇靈界歸位。' }),
  R('w-renjie-kunwu', 'kunwu-zhenmo-tower-7', '鎮魔塔七層・冰火雙魔關', 'kunwu-zhenmo-tower-6', 'up', ['boss-room', 'indoor'],
    '鎮魔塔第七層冰火交錯，奎煥魔魂驅使雙色魔焰封鎖通往八層之石梯。',
    'kuihuan-demon', '奎煥魔魂', 1020, 'male', '鎮魔塔七層魔魂', ['boss'], 'spells',
    { 封禁: '鎮魔塔七層已破，誰也擋不住聖祖降臨！' }),
  R('w-renjie-kunwu', 'kunwu-zhenmo-tower-8', '鎮魔塔八層・元剎外封壇', 'kunwu-zhenmo-tower-7', 'up', ['boss-room', 'indoor'],
    '鎮魔塔八層外封大壇，獅禽獸魔靈咆哮震天，距塔底元剎分魂僅一線之隔。',
    'shiqin-demon', '獅禽獸魔靈', 1045, 'male', '鎮魔塔八層魔靈', ['boss'], 'unarmed',
    { 元剎: '聖祖真魔氣已透塔而出，汝等螻蟻焉能阻攔！' }),
  R('w-renjie-kunwu', 'kunwu-silverwing-lair', '昆吾山・銀翅夜叉王殿', 'kunwu-silverwing-stone-forest', 'north', ['boss-room', 'indoor'],
    '昆吾石林盡頭的幽冥洞殿，銀翅夜叉王盤踞其中，欲藉昆吾混戰奪取通天靈寶。',
    'silverwing-yaksha-king', '銀翅夜叉王', 990, 'male', '昆吾銀翅夜叉尊', ['boss'], 'unarmed',
    { 通天靈寶: '昆吾山寶物無主，本王先取幾件又何妨！' }),
  R('w-renjie-kunwu', 'kunwu-beiji-yuanjing-cave', '昆吾山・北極元光秘窟', 'kunwu-zhuling-hall', 'east', ['indoor'],
    '鑄靈堂側翼秘窟，葉家老祖隱身盤算以極北元晶啟開昆吾封禁。',
    'ye-zheng', '葉家老祖葉正', 960, 'male', '大晉葉家宿老', ['friendly'], 'spells',
    { 北極元光: '若非太極元晶與葉家殘圖相合，這座秘窟豈會輕易顯世。' }),

  // w-renjie-jingzhou +3（31 → 34）：墨府三姐妹院落
  R('w-renjie-jingzhou', 'mo-mansion-caihuan-court', '嘉元城墨府・彩環聽雨軒', 'mo-mansion', 'east', ['safe', 'indoor'],
    '庭中芭蕉滴翠的雅致別軒，嚴氏夫人操持墨家門楣，為三姐妹遮風擋雨。',
    'mo-yanshi', '嚴氏夫人', 32, 'female', '嘉元城墨府主母', ['friendly'], 'unarmed',
    { 墨居仁: '那負心人拋下我們母女多年，唯有韓少俠還記得舊諾。' }),
  R('w-renjie-jingzhou', 'mo-mansion-yuzhu-garden', '嘉元城墨府・玉珠芳苑', 'mo-mansion', 'west', ['safe', 'indoor'],
    '海棠花影婆娑的內宅花園，老管家吳伯日夜守著墨府進出暗門。',
    'mo-butler-wu', '墨府管家吳伯', 28, 'male', '墨府老管家', ['friendly'], 'unarmed',
    { 墨府: '五色門雖已平息，府中仍有幾本墨老爺留下的古藥方。' }),
  R('w-renjie-jingzhou', 'mo-mansion-fengwu-study', '嘉元城墨府・鳳舞藏書閣', 'jiayuan-mo-pavilion', 'north', ['safe', 'indoor'],
    '墨府後閣藏書之所，案上擺滿江湖雜記與殘破修仙輿圖，女侍青霜悉心拂塵。',
    'mo-maid-qingshuang', '墨府女侍青霜', 25, 'female', '墨府侍書女婢', ['friendly'], 'unarmed',
    { 輿圖: '閣裡那張破羊皮圖繪著越國嵐州到黃楓谷的舊商道。' }),

  // w-renjie-tiannan +3（21 → 24）：辛如音・齊雲霄・落雲宗
  R('w-renjie-tiannan', 'qiyunxiao-forge', '齊雲霄煉器小築', 'xinruyin-array-room', 'west', ['safe', 'indoor'],
    '滿屋爐灰與陣盤殘件的小築，齊雲霄常於此為辛如音鍛造護身陣旗。',
    'xiao-qi-apprentice', '天南煉器學徒小齊', 120, 'male', '齊雲霄門下學徒', ['friendly'], 'spells',
    { 陣旗: '師父煉製的顛倒五行陣旗，能令結丹修士也困於迷霧。' }),
  R('w-renjie-tiannan', 'xinruyin-teleport-study', '辛如音古陣密室', 'xinruyin-array-room', 'north', ['safe', 'indoor'],
    '靜謐石室擺設微縮古傳送陣盤，侍女小梅珍藏辛如音親筆陣道遺書。',
    'xin-maid-xiaomei', '小梅', 110, 'female', '辛如音貼身侍女', ['friendly'], 'spells',
    { 辛如音: '小姐留了古傳送陣手札與龍吟藥方，囑咐一定要交給懂陣的有緣人。' }),
  R('w-renjie-tiannan', 'tiannan-fuxing-hall', '落雲宗・雲夢百草軒', 'luoyun-bailing-peak', 'east', ['safe', 'indoor'],
    '落雲宗百靈峰側的靈草偏軒，程師兄打理天南雲夢澤採回的稀有藥苗。',
    'luoyun-cheng-brother', '程師兄', 260, 'male', '落雲宗內門執事', ['friendly'], 'spells',
    { 落雲宗: '韓師叔已成元嬰長老，如今慕蘭草原戰雲密布，師門也在整軍備戰。' }),

  // w-renjie-neixinghai +5（22 → 27）：天星城五層
  R('w-renjie-neixinghai', 'tianxing-tier-1-street', '天星城一層・散修長街', 'tianxing-city-gate', 'north', ['safe', 'outdoor'],
    '天星聖山最底層凡修與散修雲集之長街，靈石攤與消息鋪綿延數里。',
    'tianxing-tian-keeper', '田掌櫃', 420, 'male', '天星一層雜貨掌櫃', ['friendly'], 'spells',
    { 天星城: '天星城共分五層，越往上洞府靈氣越濃，五層便是星宮禁殿。' }),
  R('w-renjie-neixinghai', 'tianxing-tier-2-caves', '天星城二層・煉氣築基洞府區', 'tianxing-tier-1-street', 'up', ['safe', 'indoor'],
    '沿山腹盤旋開鑿的二層洞府區，密密麻麻石門皆設簡易禁制。',
    'tianxing-zhou-steward', '洞府管事周修士', 460, 'male', '星宮租府管事', ['friendly'], 'spells',
    { 洞府: '憑星宮玉牌租下洞府，便無人敢在城內動手動腳。' }),
  R('w-renjie-neixinghai', 'tianxing-tier-3-market', '天星城三層・結丹奇珍閣', 'tianxing-tier-2-caves', 'up', ['boss-room', 'indoor'],
    '天星城三層結丹修士交易重寶的奇珍閣，六道傳人溫天仁曾現身於此尋覓寶物。',
    'wen-tianren', '溫天仁', 610, 'male', '亂星海六道傳人', ['boss'], 'spells',
    { 六道: '六極真魔功既出，亂星海早晚是我逆星盟的天下！' }),
  R('w-renjie-neixinghai', 'tianxing-tier-4-mansions', '天星城四層・元嬰洞府坪', 'tianxing-tier-3-market', 'up', ['indoor'],
    '天星城四層靈氣凝霧成雲，元嬰老怪洞府林立，星宮長老常年巡視。',
    'xinggong-gold-elder', '星宮金袍長老', 740, 'male', '星宮內宮長老', ['friendly'], 'spells',
    { 星宮: '逆星盟暗中結黨，城中元嬰道友近來都繃緊了神經。' }),
  R('w-renjie-neixinghai', 'tianxing-tier-5-sanctum', '天星城五層・聖山星辰禁殿', 'tianxing-tier-4-mansions', 'up', ['indoor'],
    '天星城最高五層星辰禁殿，大長老金魁坐鎮護衛雙聖閉關的聖山樞紐。',
    'jinkui-elder', '金魁', 860, 'male', '星宮元嬰後期大長老', ['boss'], 'spells',
    { 雙聖: '星宮雙聖參悟《元磁神光》緊要關頭，閒人莫要驚擾聖山！' }),

  // w-renjie-dajin +8（30 → 38）：大禪寺 4・天瀾聖殿 4
  R('w-renjie-dajin', 'dachan-mountain-gate', '大禪寺金剛山門', 'dachan-temple-pagoda', 'south', ['safe', 'outdoor'],
    '大晉佛門古剎大禪寺宏偉山門，雙尊怒目金剛石像鎮守梵音階道。',
    'dachan-huiming-monk', '慧明知客僧', 820, 'male', '大禪寺知客僧', ['friendly'], 'unarmed',
    { 大禪寺: '佛門講究明心見性，印月師叔正在大雄寶殿講述明王金身。' }),
  R('w-renjie-dajin', 'dachan-daxiong-hall', '大禪寺大雄寶殿', 'dachan-temple-pagoda', 'east', ['safe', 'indoor'],
    '金輝燦爛的大雄寶殿，印月禪師盤坐蓮台宣說佛法與鎮魔因果。',
    'yinyue-zen-master', '印月禪師', 930, 'male', '大禪寺元嬰大德', ['friendly'], 'unarmed',
    { 明王訣: '《明王訣》以佛力淬體，最克陰煞魔氣與心魔侵擾。' }),
  R('w-renjie-dajin', 'dachan-sutra-tower', '大禪寺藏經秘閣', 'dachan-daxiong-hall', 'north', ['indoor'],
    '收藏大晉佛門千載典籍的飛簷秘閣，苦行首座日夜守護金剛經卷。',
    'dachan-ascetic-head', '大禪苦行首座', 940, 'male', '大禪寺藏經首座', ['passive'], 'unarmed',
    { 經卷: '佛門神通不假外求，唯有持戒苦修方證菩提。' }),
  R('w-renjie-dajin', 'dachan-relic-crypt', '大禪寺舍利地宮', 'dachan-sutra-tower', 'down', ['indoor'],
    '佛塔地底幽深舍利地宮，鎮塔金剛法傀靜立於萬年佛燈光影之中。',
    'dachan-vajra-puppet', '鎮塔金剛法傀', 950, 'male', '大禪寺護塔金傀', ['boss'], 'unarmed',
    { 舍利: '護塔金傀只辨佛光，非有緣者不可踏入地宮一步！' }),

  R('w-renjie-dajin', 'tianlan-holy-square', '天瀾聖殿・聖獸廣場', 'tianlan-court', 'north', ['outdoor'],
    '天瀾聖殿寬闊白石廣場，巨型聖獸圖騰石柱直插雲霄。',
    'tianlan-gold-master', '天瀾金甲聖師', 880, 'male', '天瀾聖殿護法仙師', ['friendly'], 'spells',
    { 天瀾聖殿: '突兀族信仰天瀾聖獸，凡入聖殿者須敬畏聖獸法相。' }),
  R('w-renjie-dajin', 'tianlan-beast-altar', '天瀾聖殿・聖獸祭壇', 'tianlan-inner-court', 'north', ['boss-room', 'outdoor'],
    '聖殿內庭祭壇金霞湧動，天瀾聖獸分身盤踞陣心，壓制大晉邊陲氣運。',
    'tianlan-beast-avatar', '天瀾聖獸分身', 960, 'male', '突兀鎮族聖獸化身', ['boss'], 'spells',
    { 聖獸: '吾主法相降臨之日，草原與大晉皆為聖土！' }),
  R('w-renjie-dajin', 'tianlan-treasury-chamber', '天瀾聖殿・萬年靈乳秘庫', 'tianlan-inner-court', 'west', ['indoor'],
    '密封嚴謹的聖殿秘庫，玉池中盛放突兀歷代積存的萬年靈乳珍寶。',
    'tianlan-vault-master', '聖殿掌庫仙師', 900, 'male', '天瀾聖殿司庫', ['passive'], 'spells',
    { 靈乳: '萬年靈乳乃聖女大典貢物，外人休想染指！' }),
  R('w-renjie-dajin', 'tianlan-array-hall', '天瀾聖殿・玄天禁制大殿', 'tianlan-holy-square', 'east', ['indoor'],
    '佈滿突兀古篆的禁制主殿，護法神師操控聖殿大陣鎖定四方空間。',
    'tutu-array-elder', '突兀護法神師', 920, 'male', '突兀大長老座下神師', ['boss'], 'spells',
    { 禁制: '突兀上古陣法既開，飛鳥亦難越此半步！' }),
]);

// ── 3) 靈界 +90 房（369 → 459）──
export const V153_LINGJIE_ROOMS = Object.freeze([
  // w-lingjie-feiling +10（29 → 39）：彩鳳5・地龍5
  R('w-lingjie-feiling', 'caifeng-gate', '彩鳳嶺山門', 'feiling-sacred-city', 'west', ['outdoor'],
    '飛靈族彩鳳支脈山門，七彩靈霞縈繞石闕，羽音清脆。',
    'caifeng-sentry', '彩鳳哨衛', 1420, 'female', '彩鳳族山門哨衛', ['friendly'], 'spells',
    { 彩鳳族: '彩鳳一脈擅火系幻術與彩羽飛遁，非我族盟友慎入。' }),
  R('w-lingjie-feiling', 'caifeng-feather-woods', '彩鳳七彩林', 'caifeng-gate', 'west', ['outdoor'],
    '遍生梧桐靈木的七彩神林，枝頭隱現五光十色的鳳羽火影。',
    'caifeng-feather-spirit', '七彩羽靈', 1460, 'female', '彩鳳林間靈妖', ['passive'], 'spells',
    { 七彩林: '梧桐古樹下蘊藏彩鳳換羽留下的真火靈羽。' }),
  R('w-lingjie-feiling', 'caifeng-flame-spring', '彩鳳火靈泉', 'caifeng-feather-woods', 'north', ['outdoor'],
    '沸騰著粉紅靈火的地熱泉眼，彩鳳族長老常在此淬鍊血脈火元。',
    'caifeng-fire-elder', '彩鳳火長老', 1510, 'female', '彩鳳族火脈長老', ['friendly'], 'spells',
    { 火靈泉: '這泉火雖不如天鳳真火霸道，卻最利於滋養神禽羽翼。' }),
  R('w-lingjie-feiling', 'caifeng-nest-terrace', '彩鳳棲鳳台', 'caifeng-gate', 'north', ['outdoor'],
    '凌空石台宛如展開的鳳翼，彩鳳聖女常於台上觀雲演法。',
    'caifeng-saintess', '彩鳳聖女', 1530, 'female', '飛靈族彩鳳聖女', ['friendly'], 'spells',
    { 飛靈族: '魔劫迫近，天鵬、五光與彩鳳各支已然聯手備戰。' }),
  R('w-lingjie-feiling', 'caifeng-ancestral-hall', '彩鳳聖殿', 'caifeng-nest-terrace', 'north', ['boss-room', 'indoor'],
    '彩鳳一脈祖傳聖殿，族長鳳霓端坐涅槃火座，威儀非凡。',
    'caifeng-lord-fengni', '彩鳳族長鳳霓', 1580, 'female', '飛靈族彩鳳之主', ['boss'], 'spells',
    { 彩鳳聖殿: '欲借我彩鳳真炎對抗魔族，先接本座三式彩鳳焚天！' }),

  R('w-lingjie-feiling', 'dilong-canyon-gate', '地龍裂谷口', 'disha-clan-zone', 'south', ['outdoor'],
    '飛靈族地龍支脈盤踞的萬丈裂谷，濁黃地煞混雜厚重龍威。',
    'dilong-sentry', '地龍巡谷衛', 1430, 'male', '地龍族裂谷守衛', ['friendly'], 'unarmed',
    { 地龍族: '地龍一脈肉身如玄鐵，專克空間潛行與刺殺之術。' }),
  R('w-lingjie-feiling', 'dilong-earth-vein', '地龍地脈窟', 'dilong-canyon-gate', 'down', ['indoor'],
    '深入大地靈脈的岩洞，土黃玄晶散發沉凝重力。',
    'dilong-earth-demon', '地脈土妖', 1470, 'male', '地龍地脈精妖', ['passive'], 'unarmed',
    { 地脈: '裂谷深處的重力可壓塌煉虛修士護體靈光。' }),
  R('w-lingjie-feiling', 'dilong-scale-arena', '地龍玄甲校場', 'dilong-canyon-gate', 'east', ['outdoor'],
    '地龍武士比鬥肉身硬功的巨石校場，塵煙滾滾。',
    'dilong-armor-general', '玄甲戰將', 1520, 'male', '地龍族先鋒將領', ['passive'], 'blade',
    { 玄甲: '我族鱗甲比尋常靈寶還要堅硬三分！' }),
  R('w-lingjie-feiling', 'dilong-bone-hall', '地龍古骸殿', 'dilong-scale-arena', 'south', ['indoor'],
    '供奉上古地龍真祖巨骨的巍峨石殿，大長老駐守參悟土之法則。',
    'dilong-grand-elder', '地龍大長老', 1550, 'male', '地龍族護法長老', ['friendly'], 'unarmed',
    { 魔劫: '飛靈族絕不向魔界低頭，地龍軍團已隨時待命。' }),
  R('w-lingjie-feiling', 'dilong-king-palace', '地龍王殿', 'dilong-bone-hall', 'east', ['boss-room', 'indoor'],
    '地龍族裂谷深宮，地龍王裂嶽手持裂地巨鎚鎮守一脈氣運。',
    'dilong-king-lieyue', '地龍王裂嶽', 1600, 'male', '飛靈族地龍之王', ['boss'], 'blade',
    { 地龍王: '人族小輩膽色倒不小，接本王一記裂嶽崩山！' }),

  // w-lingjie-fengyuan-clans +15（28 → 43）：影族5・夜叉5・角蚩5
  R('w-lingjie-fengyuan-clans', 'yingzu-outer-mist', '影族無光外障', 'yingzu-lightless-valley', 'west', ['outdoor'],
    '影族領地外圍永恆黑霧，神識探入三丈即被陰影吞噬。',
    'yingzu-dark-sentry', '無光暗哨', 1410, 'male', '影族外障暗衛', ['passive'], 'blade',
    { 影族: '外族生靈踏入無光外障，便等同送入影族獵場。' }),
  R('w-lingjie-fengyuan-clans', 'yingzu-mirror-corridor', '影族暗影迴廊', 'yingzu-outer-mist', 'north', ['indoor'],
    '黑曜鏡牆交錯的陰影迴廊，身影重疊真假難辨。',
    'yingzu-mirror-killer', '影鏡刺客', 1450, 'male', '影族刺殺好手', ['passive'], 'sword',
    { 暗影: '影隨心動，你身後那道黑影未必屬於你自己。' }),
  R('w-lingjie-fengyuan-clans', 'yingzu-assassin-hall', '影族噬魂堂', 'yingzu-mirror-corridor', 'west', ['indoor'],
    '影族調遣暗殺精銳的幽暗大堂，血色密令懸滿石柱。',
    'yingzu-soul-leader', '噬魂統領', 1490, 'male', '影族噬魂堂主', ['boss'], 'blade',
    { 噬魂: '角蚩與夜叉在明處廝殺，我影族專取人妖兩族高階首級。' }),
  R('w-lingjie-fengyuan-clans', 'yingzu-elder-crypt', '影族長老暗窟', 'yingzu-shadow-pavilion', 'down', ['indoor'],
    '藏匿影族古秘術的陰森暗窟，大長老暗羅潛修無光化影訣。',
    'yingzu-elder-anluo', '影族大長老暗羅', 1540, 'male', '影族合體長老', ['boss'], 'spells',
    { 影族聖主: '聖主已在黑殿佈下絕影陣，正待天淵援軍自投羅網。' }),
  R('w-lingjie-fengyuan-clans', 'yingzu-saint-throne', '影族聖主黑殿', 'yingzu-elder-crypt', 'north', ['indoor'],
    '影族權力核心黑殿，四周影霧翻騰如潮，護法寸步不離。',
    'yingzu-throne-guard', '影族黑殿護法', 1520, 'male', '影族聖主貼身護法', ['passive'], 'blade',
    { 黑殿: '擅闖聖主黑殿者，影魂俱滅！' }),

  R('w-lingjie-fengyuan-clans', 'yecha-blood-gate', '夜叉血骨城門', 'yecha-bone-inner', 'east', ['outdoor'],
    '以百丈魔獸骸骨築成的夜叉族城門，血煞衝天令人膽寒。',
    'yecha-bone-guard', '血骨夜叉衛', 1440, 'male', '夜叉族城門守衛', ['passive'], 'blade',
    { 夜叉族: '我夜叉族素與人族勢不兩立，速速退去！' }),
  R('w-lingjie-fengyuan-clans', 'yecha-corpse-pit', '夜叉煉屍坑', 'yecha-blood-gate', 'south', ['indoor'],
    '幽火燃燒的萬丈煉屍深坑，陰匠驅動煞氣溫養夜叉屍傀。',
    'yecha-corpse-smith', '煉屍陰匠', 1475, 'male', '夜叉族煉屍工匠', ['passive'], 'spells',
    { 煉屍: '坑底那具屍傀就快大成，正好拿你試爪！' }),
  R('w-lingjie-fengyuan-clans', 'yecha-general-hall', '夜叉鬼將營', 'yecha-blood-gate', 'east', ['outdoor'],
    '夜叉鬼將駐紮演練陰煞戰陣的營地，戰鼓隱隱如雷。',
    'yecha-silver-leader', '銀翅夜叉統領', 1515, 'male', '夜叉族鬼將統領', ['passive'], 'blade',
    { 銀翅: '我族鬼將縱橫風元大陸，何懼人族青冥衛！' }),
  R('w-lingjie-fengyuan-clans', 'yecha-yinsha-altar', '夜叉陰煞祭壇', 'yecha-general-hall', 'north', ['outdoor'],
    '匯聚地淵陰煞的血色古壇，陰煞祭司獻祭妖魂強化全族肉身。',
    'yecha-yinsha-priest', '夜叉陰煞祭司', 1545, 'male', '夜叉族血脈祭司', ['passive'], 'spells',
    { 陰煞祭壇: '祭壇煞火永不熄滅，凡血肉之軀近者必遭蝕骨！' }),
  R('w-lingjie-fengyuan-clans', 'yecha-king-palace', '夜叉王宮', 'yecha-yinsha-altar', 'east', ['boss-room', 'indoor'],
    '森嚴血骨築就的夜叉王宮，夜叉王煞冥親統三軍睥睨風元。',
    'yecha-king-shaming', '夜叉王煞冥', 1620, 'male', '夜叉族合體君王', ['boss'], 'blade',
    { 夜叉王: '人族修士竟敢闖入本王行宮，留下一身精血吧！' }),

  R('w-lingjie-fengyuan-clans', 'jiaochi-sea-fort', '角蚩海疆戰堡', 'jiaochi-warship-dock', 'east', ['outdoor'],
    '矗立怒海礁盤上的角蚩巨堡，層層水幕禁制抵禦狂濤與雷擊。',
    'jiaochi-fort-guard', '海疆角蚩衛', 1435, 'male', '角蚩族戰堡守衛', ['passive'], 'spells',
    { 角蚩族: '角蚩海艦蔽日而行，人妖兩族早已難擋我族兵鋒！' }),
  R('w-lingjie-fengyuan-clans', 'jiaochi-whale-dock', '角蚩巨鯨軍港', 'jiaochi-sea-fort', 'south', ['outdoor'],
    '巨型海獸背負樓船停靠的深水軍港，戰意肅殺。',
    'jiaochi-whale-tamer', '巨鯨馭獸師', 1480, 'male', '角蚩族海獸師', ['passive'], 'spells',
    { 巨鯨: '這些巨鯨皆可橫渡雷海，載萬名戰兵直撲天淵城！' }),
  R('w-lingjie-fengyuan-clans', 'jiaochi-mage-tower', '角蚩海術高塔', 'jiaochi-sea-fort', 'north', ['indoor'],
    '角蚩族祭祀操控怒海法術的珊瑚高塔，水靈力波濤洶湧。',
    'jiaochi-water-priest', '角蚩水系大祭司', 1525, 'male', '角蚩族高階祭司', ['passive'], 'spells',
    { 海術: '水系天災禁制一旦成型，連飛舟遁光亦會被壓沉海底。' }),
  R('w-lingjie-fengyuan-clans', 'jiaochi-war-council', '角蚩征靈議事廳', 'jiaochi-deep-palace', 'west', ['indoor'],
    '角蚩海王元帥商討圍攻天淵城與雷鳴大陸之議事重廳。',
    'jiaochi-sea-marshal', '角蚩海王元帥', 1590, 'male', '角蚩族征伐元帥', ['boss'], 'blade',
    { 戰略: '兵分兩路直逼雷鳴洗靈池與天淵城，此役必勝！' }),
  R('w-lingjie-fengyuan-clans', 'jiaochi-lord-sanctum', '角蚩族主深宮', 'jiaochi-deep-palace', 'east', ['indoor'],
    '角蚩族主處理密政的珊瑚深宮，親衛長手持魚叉寒芒森然。',
    'jiaochi-royal-captain', '角蚩親衛長', 1555, 'male', '角蚩族主貼身親衛', ['passive'], 'blade',
    { 族主: '沒有族主手令，誰也不准靠近深宮重地。' }),

  // w-lingjie-diyuan +18（28 → 46）：地淵七層每層獨立展開
  R('w-lingjie-diyuan', 'diyuan-l1-mist-tunnel', '地淵一層・陰霧石道', 'diyuan-layer-1', 'east', ['indoor'],
    '地淵一層陰霧繚繞的蜿蜒石道，岩壁滲出冰冷地露。',
    'diyuan-l1-walker', '地淵一層採晶鬼修', 1120, 'male', '地淵一層散修', ['passive'], 'spells',
    { 地淵一層: '一層尚算溫和，往下層次越深妖王煞氣越重。' }),
  R('w-lingjie-diyuan', 'diyuan-l1-sentry-post', '地淵一層・青冥監哨營', 'diyuan-l1-mist-tunnel', 'north', ['safe', 'indoor'],
    '天淵城青冥衛駐紮於地淵一層的監察石營，補給齊備。',
    'diyuan-l1-officer', '青冥衛一層哨長', 1180, 'male', '天淵城駐淵哨官', ['friendly'], 'sword',
    { 巡查: '近來地淵深處異動頻頻，道友切記莫貪功冒進。' }),
  R('w-lingjie-diyuan', 'diyuan-l2-spider-nest', '地淵二層・碧眼蛛窟', 'diyuan-second-layer', 'west', ['indoor'],
    '粘稠蛛絲鋪滿石壁的地淵二層毒窟，碧眼妖蛛潛伏暗處。',
    'diyuan-l2-spider', '碧眼魔蛛妖', 1240, 'male', '地淵二層群居妖獸', ['passive'], 'unarmed',
    { 蛛窟: '絲絲嘶鳴響徹岩洞，毒霧足以麻痺化神修士。' }),
  R('w-lingjie-diyuan', 'diyuan-l2-stone-bridge', '地淵二層・斷魂石橋', 'diyuan-second-layer', 'east', ['outdoor'],
    '橫跨地下黑澗的窄小石橋，陰風呼嘯幾欲吹散護體靈光。',
    'diyuan-l2-bridge-ghost', '斷魂橋陰鬼', 1260, 'male', '地淵陰澗孤魂', ['passive'], 'spells',
    { 陰澗: '跌落橋底萬丈陰風澗，十死無生。' }),
  R('w-lingjie-diyuan', 'diyuan-l2-demon-camp', '地淵二層・地淵妖卒營', 'diyuan-l2-stone-bridge', 'south', ['indoor'],
    '地淵妖物駐紮二層的前哨營寨，骨火明滅殺機四伏。',
    'diyuan-l2-captain', '地淵妖卒隊長', 1290, 'male', '地淵二層妖卒首領', ['passive'], 'blade',
    { 妖營: '敢闖妖王領地，今日叫你有來無回！' }),
  R('w-lingjie-diyuan', 'diyuan-l3-qingmu-garden', '地淵三層・青木靈藥圃', 'diyuan-qingmu-hall', 'east', ['outdoor', 'herbs'],
    '青木妖王以通天木氣溫養的地淵靈藥園，萬年藤蘿纏繞奇花。',
    'diyuan-l3-wood-boy', '青木藥靈童', 1350, 'male', '青木妖王藥童', ['friendly'], 'spells',
    { 青木: '妖王大人最惜奇草，凡帶辟邪雷氣者或可得大人青睞。' }),
  R('w-lingjie-diyuan', 'diyuan-l3-wood-corridor', '地淵三層・古藤陰道', 'diyuan-qingmu-hall', 'west', ['indoor'],
    '數人合抱的古藤交織成拱形隧道，藤間滴落翠綠靈液。',
    'diyuan-l3-vine-beast', '陰藤木妖', 1370, 'male', '地淵三層守護木妖', ['passive'], 'unarmed',
    { 古藤: '古藤堅韌如鐵，火屬性神通最能克制。' }),
  R('w-lingjie-diyuan', 'diyuan-l3-trial-stone', '地淵三層・祭雷試煉台', 'diyuan-l3-wood-corridor', 'north', ['outdoor'],
    '青木妖王考驗辟邪神雷威力的古石高台，台面焦黑雷痕縱橫。',
    'diyuan-l3-thunder-golem', '試雷木甲傀', 1390, 'male', '青木考驗傀儡', ['passive'], 'unarmed',
    { 祭雷術: '能破此木甲傀者，方有資格參悟《祭雷術》上卷！' }),
  R('w-lingjie-diyuan', 'diyuan-l4-yinling-mine', '地淵四層・陰靈晶礦脈', 'diyuan-yinling-hall', 'east', ['indoor'],
    '泛著幽藍冷光的陰靈晶礦洞，乃煉製鬼道法寶的上佳材料。',
    'diyuan-l4-miner-spirit', '陰靈礦魅', 1430, 'male', '地淵四層礦洞陰魅', ['passive'], 'spells',
    { 陰靈晶: '礦脈深處陰煞極重，久留會侵蝕心脈。' }),
  R('w-lingjie-diyuan', 'diyuan-l4-xuanyin-hall', '地淵四層・玄陰魔殿', 'diyuan-layer-4', 'east', ['boss-room', 'indoor'],
    '四層深處黑冰築就的魔殿，玄陰地淵老魔盤踞於此吞噬陰氣修煉。',
    'xuanyin-diyuan-laomo', '玄陰地淵老魔', 1480, 'male', '地淵四層老魔', ['boss'], 'spells',
    { 玄陰: '能下到地淵四層者，恰好當本老魔進階養料！' }),
  R('w-lingjie-diyuan', 'diyuan-l4-blood-creek', '地淵四層・幽煞血溪', 'diyuan-l4-yinling-mine', 'south', ['outdoor'],
    '暗紅黏稠的地下血溪穿洞而過，腥風撲面。',
    'diyuan-l4-blood-eel', '血溪妖鰻', 1450, 'male', '地淵四層水妖', ['passive'], 'unarmed',
    { 血溪: '血溪源頭直通五層地血符陣壇。' }),
  R('w-lingjie-diyuan', 'diyuan-l5-dixue-altar', '地淵五層・地血符陣壇', 'diyuan-zixue-cavern', 'east', ['indoor'],
    '地血老怪昔年布設紫血符陣的血色祭壇，陣紋隱透妖異紫芒。',
    'diyuan-l5-dixue-phantom', '地血符陣靈影', 1510, 'male', '地血遺留陣靈', ['passive'], 'spells',
    { 紫血符: '地血老怪的紫血傀儡便是借此陣溫養大成。' }),
  R('w-lingjie-diyuan', 'diyuan-l5-puppet-vault', '地淵五層・紫血傀儡秘庫', 'diyuan-l5-dixue-altar', 'north', ['indoor'],
    '存放破損紫血戰傀與符陣玉簡的封閉石室。',
    'diyuan-l5-purple-puppet', '五層紫血戰傀', 1525, 'male', '地血遺留護庫傀儡', ['passive'], 'unarmed',
    { 傀儡秘庫: '重甲戰傀受血符驅動，擊之能反震煞氣！' }),
  R('w-lingjie-diyuan', 'diyuan-l5-lava-rift', '地淵五層・地心熔煞裂隙', 'diyuan-zixue-cavern', 'west', ['outdoor'],
    '地心熔火與地淵寒煞交鋒的深邃裂隙，空間波動劇烈。',
    'diyuan-l5-lava-spirit', '熔煞火獸', 1535, 'male', '地心裂隙妖獸', ['passive'], 'spells',
    { 熔煞: '冰火對衝之處最易誕生天地奇晶。' }),
  R('w-lingjie-diyuan', 'diyuan-l6-yaoshuai-hall', '地淵六層・妖帥血池殿', 'diyuan-sixth-gate', 'east', ['boss-room', 'indoor'],
    '地淵六層血霧翻騰的雄偉大殿，血妖帥坐鎮封鎖通往七層冥河之門。',
    'diyuan-l6-blood-yaoshuai', '地淵六層血妖帥', 1560, 'male', '地淵六層統帥', ['boss'], 'blade',
    { 六層: '跨過本帥血池，下面便是冥河妖尊的地界！' }),
  R('w-lingjie-diyuan', 'diyuan-l6-ghost-passage', '地淵六層・萬鬼陰風廊', 'diyuan-sixth-gate', 'west', ['indoor'],
    '千萬怨魂號哭的幽暗長廊，寒風刺骨難當。',
    'diyuan-l6-wraith', '陰風厲鬼王', 1545, 'male', '地淵六層陰鬼', ['passive'], 'spells',
    { 萬鬼: '沒有啼魂獸或辟邪神雷，休想平安走過此廊！' }),
  R('w-lingjie-diyuan', 'diyuan-l7-minghe-gate', '地淵七層・冥河黑水關', 'diyuan-minghe-abyss', 'east', ['indoor'],
    '地淵最底層第七層關口，黑沉冥河之水拍擊石岸，陰煞如實質。',
    'diyuan-l7-water-fiend', '黑水守關鬼將', 1610, 'male', '地淵七層守將', ['passive'], 'blade',
    { 七層: '七層之下即接冥河本源，等閒合體不敢輕涉。' }),
  R('w-lingjie-diyuan', 'diyuan-l7-deep-throne', '地淵七層・冥河妖尊深殿', 'diyuan-l7-minghe-gate', 'north', ['boss-room', 'indoor'],
    '地淵七層終點深殿，冥河妖尊凝煞成軀，統御萬丈地淵幽暗之威。',
    'diyuan-l7-minghe-zun', '地淵七層冥河妖尊', 1650, 'male', '地淵七層至尊', ['boss'], 'spells',
    { 冥河妖尊: '千百年無人敢踏足地淵最底層，你自尋死路！' }),

  // w-lingjie-guanghan +12（23 → 35）：平面 z=1，無 up/down！藥園6・儀星台6
  R('w-lingjie-guanghan', 'guanghan-herb-gate', '仙界藥園玉門', 'guanghan-immortal-herb-park', 'east', ['outdoor'],
    '上古仙界遺落藥園的羊脂玉門，門側仙篆閃爍微弱靈光。',
    'gh-herb-gate-puppet', '藥園守門銅傀', 1430, 'male', '仙界藥園迎門傀儡', ['passive'], 'unarmed',
    { 藥園: '無廣寒令牌者，踏入仙界藥園一步皆格殺勿論。' }),
  R('w-lingjie-guanghan', 'guanghan-herb-east-plot', '仙界藥園・萬年靈芝圃', 'guanghan-herb-gate', 'north', ['outdoor', 'herbs'],
    '藥園東圃靈霧蒸騰，遍生十數萬年仙芝靈草，藥香醉人。',
    'gh-lingzhi-spirit', '靈芝化形藥靈', 1450, 'female', '仙界藥圃守護精靈', ['passive'], 'spells',
    { 靈芝: '這些仙草乃古仙留存種苗，尋常修士消受不起。' }),
  R('w-lingjie-guanghan', 'guanghan-herb-west-plot', '仙界藥園・玄天靈樹林', 'guanghan-herb-gate', 'south', ['outdoor', 'herbs'],
    '高聳入雲的玄天古樹成林，偶聞枝頭殘留混沌靈寶波動。',
    'gh-tree-guard', '護林木靈古傀', 1465, 'male', '仙界藥園護林傀', ['passive'], 'unarmed',
    { 玄天果樹: '傳說這林中曾結出玄天仙果，與掌天瓶隱隱共鳴。' }),
  R('w-lingjie-guanghan', 'guanghan-herb-spring', '仙界藥園・甘露靈泉眼', 'guanghan-herb-east-plot', 'east', ['outdoor'],
    '灌溉整座仙界藥園的甘露靈泉，泉水清澈見底，生機勃勃。',
    'gh-spring-sprite', '甘露泉靈', 1445, 'female', '藥園靈泉仙靈', ['friendly'], 'spells',
    { 甘露: '此泉雖不及造化綠液，卻可令萬年靈藥百年不凋。' }),
  R('w-lingjie-guanghan', 'guanghan-herb-pavilion', '仙界藥園・守園古傀閣', 'guanghan-herb-west-plot', 'east', ['boss-room', 'indoor'],
    '鎮壓藥園中樞禁制的古傀閣樓，金甲傀儡眼中紫光閃耀。',
    'gh-park-gold-puppet', '仙界藥園護園金傀', 1470, 'male', '廣寒藥園守衛金傀', ['boss'], 'blade',
    { 護園: '擅采仙園靈藥者，死！' }),
  R('w-lingjie-guanghan', 'guanghan-herb-sealed-cellar', '仙界藥園・殘丹地窖', 'guanghan-herb-pavilion', 'east', ['indoor'],
    '藥園深側以禁制封印的藏丹地窖，架上尚存古仙乾涸丹瓶。',
    'gh-cellar-echo', '殘丹守窖傀靈', 1460, 'male', '廣寒地窖靈體', ['passive'], 'spells',
    { 殘丹: '當年廣寒仙界飛昇倉促，這些靈丹並未帶走。' }),

  R('w-lingjie-guanghan', 'guanghan-yixing-steps', '儀星台星階', 'guanghan-star-terrace', 'east', ['outdoor'],
    '以星辰石鋪築的儀星台長階，舉目可見萬點古老星芒閃耀。',
    'gh-star-guard', '儀星台巡星石衛', 1470, 'male', '儀星台石像守衛', ['passive'], 'unarmed',
    { 儀星台: '此台可窺測真仙界星軌變化與空間節點位置。' }),
  R('w-lingjie-guanghan', 'guanghan-yixing-platform', '廣寒儀星台・內臺', 'guanghan-yixing-steps', 'north', ['outdoor'],
    '氣勢恢弘的圓形祭天石台，星光垂落如銀色瀑布。',
    'gh-moon-fairy', '廣寒月華仙靈', 1490, 'female', '廣寒殘界星靈', ['friendly'], 'spells',
    { 星軌: '星盤每次轉動，都記錄著靈仙兩界之間的潮汐韻律。' }),
  R('w-lingjie-guanghan', 'guanghan-yixing-astrolabe', '儀星台渾天星盤室', 'guanghan-yixing-platform', 'east', ['boss-room', 'indoor'],
    '巨型渾天銅儀緩緩運轉，渾天傀靈守護仙界星軌核心。',
    'gh-astrolabe-puppet', '儀星台渾天傀靈', 1500, 'male', '廣寒儀星台守主', ['boss'], 'spells',
    { 渾天星盤: '未通星辰奧義者，休想觸動渾天古儀！' }),
  R('w-lingjie-guanghan', 'guanghan-yixing-observatory', '儀星台仙界投影廊', 'guanghan-yixing-platform', 'west', ['indoor'],
    '穹頂映照真仙界北寒與靈寰虛影的奇異長廊，玄妙莫測。',
    'gh-projection-spirit', '投影觀星靈', 1480, 'male', '廣寒觀星殘影', ['passive'], 'spells',
    { 投影: '靈界飛昇者若能辨明仙界落點，日後少走許多彎路。' }),
  R('w-lingjie-guanghan', 'guanghan-yixing-vault', '儀星台星圖秘藏室', 'guanghan-yixing-astrolabe', 'north', ['indoor'],
    '典藏廣寒星圖與上古空間陣譜的隱秘石室。',
    'gh-vault-keeper', '星圖守室古傀', 1485, 'male', '儀星台司庫傀儡', ['passive'], 'sword',
    { 星圖: '星圖記載著通往冥河與苦靈島的暗海舊線。' }),
  R('w-lingjie-guanghan', 'guanghan-lingwang-crypt', '廣寒古仙兵冢', 'guanghan-lingwang-hall', 'east', ['indoor'],
    '廣寒靈王遺殿側旁的古仙斷兵墓冢，斷戟殘劍散發微寒仙威。',
    'gh-blade-remnant', '廣寒古兵殘靈', 1510, 'male', '廣寒兵冢劍魂', ['passive'], 'sword',
    { 兵冢: '此處斷劍雖殘，曾隨古仙斬落真魔頭顱。' }),

  // w-lingjie-minghe +12（23 → 35）：冥河5・苦靈島7
  R('w-lingjie-minghe', 'minghe-black-mist-bay', '冥河黑霧灣', 'minghe-bank', 'west', ['outdoor'],
    '黑霧終年不散的冥河死灣，水下隱約飄過無數沉沒古屍。',
    'mh-mist-ferryman', '黑霧擺渡陰靈', 1410, 'male', '冥河外灣擺渡靈', ['friendly'], 'spells',
    { 冥河: '冥河水能蝕盡靈力，唯避煞寶舟方可安渡。' }),
  R('w-lingjie-minghe', 'minghe-yinsha-shoal', '冥河陰煞淺灘', 'minghe-black-mist-bay', 'south', ['outdoor'],
    '佈滿灰黑煞石的河灘，陰雷隱隱炸裂。',
    'mh-shoal-crab', '陰煞玄甲蟹', 1435, 'male', '冥河淺灘異獸', ['passive'], 'unarmed',
    { 陰煞: '灘頭這些冥河玄甲獸殼硬如鐵，極難破防。' }),
  R('w-lingjie-minghe', 'minghe-corpse-bridge', '冥河骨橋', 'minghe-blood-river', 'east', ['outdoor'],
    '無數上古大妖脊骨搭成的詭異長橋，橫跨血紅冥河。',
    'mh-bridge-warden', '骨橋陰骸衛', 1460, 'male', '冥河骨橋守卒', ['passive'], 'blade',
    { 骨橋: '過橋者皆須承受冥河陰煞反噬，心志弱者頓成枯骨。' }),
  R('w-lingjie-minghe', 'minghe-spirit-spring-mouth', '冥河神乳暗口', 'minghe-shenru-cave', 'east', ['indoor'],
    '通往冥河神乳深潭的暗湧泉口，淡淡乳白靈霧隨水滲出。',
    'mh-spring-beast', '暗口護乳冥獸', 1475, 'male', '冥河神乳外衛', ['passive'], 'unarmed',
    { 神乳: '深潭裡鎮守著一具萬年古屍，等閒大乘亦難輕取！' }),
  R('w-lingjie-minghe', 'minghe-ancient-stele', '冥河鎮煞碑林', 'minghe-qingyuan-dais', 'west', ['outdoor'],
    '上古大能豎立鎮壓冥河煞潮的巨型石碑群，刻滿古老佛道封印。',
    'mh-stele-guardian', '鎮煞碑靈', 1465, 'male', '冥河古碑意志', ['friendly'], 'spells',
    { 鎮煞碑: '碑下鎮壓著遠古冥河暴動時逸散的凶靈。' }),

  R('w-lingjie-minghe', 'kuling-outer-reef', '苦靈島外礁群', 'kuling-pier', 'east', ['outdoor'],
    '苦靈島四周礁石如刀，黑浪拍擊激起漫天血沫。',
    'kl-reef-demon', '外礁海煞妖', 1450, 'male', '苦靈島礁盤海妖', ['passive'], 'unarmed',
    { 苦靈島: '苦靈島乃靈界著名的絕地，曾封印上古凶魔。' }),
  R('w-lingjie-minghe', 'kuling-devil-woods', '苦靈島魔槐林', 'kuling-blood-forest', 'east', ['outdoor'],
    '枝葉如鬼爪般的萬年魔槐密林，林內魔風嗚咽。',
    'kl-tree-demon', '魔槐老妖', 1495, 'male', '苦靈島林間樹妖', ['passive'], 'spells',
    { 魔槐: '這林子裡埋著不少闖島尋寶的大能骸骨。' }),
  R('w-lingjie-minghe', 'kuling-ancient-array', '苦靈島上古劍陣坪', 'kuling-sword-valley', 'east', ['outdoor'],
    '遺留無數古劍刻痕的陣坪，劍氣縱橫切割虛空。',
    'kl-array-spirit', '古劍陣靈', 1530, 'male', '苦靈劍陣殘靈', ['passive'], 'sword',
    { 劍陣: '玄天斬靈劍的威能曾在這片陣坪震撼天地！' }),
  R('w-lingjie-minghe', 'kuling-xuantian-forge', '苦靈島斬靈重鑄台', 'kuling-zhanling-cliff', 'east', ['outdoor'],
    '凌駕劍崖之側的玄天劍重鑄古台，混沌靈光閃動。',
    'kl-forge-sword-spirit', '斬靈重鑄劍靈', 1560, 'male', '斬靈劍崖古魂', ['friendly'], 'sword',
    { 玄天斬靈劍: '集齊玄天殘刃並破除冥河古屍，方得重鑄玄天斬靈劍！' }),
  R('w-lingjie-minghe', 'kuling-demon-cave', '苦靈島古魔囚窟', 'kuling-altar', 'down', ['boss-room', 'indoor'],
    '苦靈島祭壇地底深邃囚窟，一頭上古凶魔被玄鐵鎖鏈貫穿琵琶骨。',
    'kuling-sealed-demon', '苦靈島封印古魔', 1610, 'male', '上古被囚真魔', ['boss'], 'unarmed',
    { 封印: '吾在苦靈島被鎖萬載，今日便拿你開葷破封！' }),
  R('w-lingjie-minghe', 'kuling-ruin-library', '苦靈島殘簡石室', 'kuling-ruin-inner', 'east', ['indoor'],
    '潮濕陰冷的古修殘簡室，散落混沌萬靈榜殘頁與煉器手記。',
    'kl-ruin-scholar', '遺塚護簡傀儡', 1520, 'male', '古修遺塚守靈', ['passive'], 'spells',
    { 萬靈榜: '混沌萬靈榜前三玄天之寶，每一件皆具毀天滅地之能。' }),
  R('w-lingjie-minghe', 'kuling-summit-beacon', '苦靈島望海絕壁', 'kuling-storm-cliff', 'north', ['outdoor'],
    '孤聳苦靈島之巔的萬丈絕壁，可遠眺無盡冥海與天淵方向。',
    'kl-beacon-hawk', '望海血羽鵬', 1505, 'male', '苦靈島絕壁妖禽', ['passive'], 'unarmed',
    { 冥海: '絕壁之下風浪能撕裂煉虛修士的護身法寶。' }),

  // w-lingjie-tianyuan +8（34 → 42）：天淵收徒與血燃對壘
  R('w-lingjie-tianyuan', 'tianyuan-hanli-abode', '天淵城・韓立洞府外院', 'tianyuan-disciples-court', 'north', ['safe', 'indoor'],
    '天淵城內青竹掩映的清幽洞府外院，禁制層疊、靈氣凝霜。',
    'ty-hanli-puppet', '韓立洞府守門傀', 1420, 'male', '洞府護院金傀', ['friendly'], 'sword',
    { 洞府: '韓長老閉關參悟時間與空間真意，記名弟子請往講道堂候旨。' }),
  R('w-lingjie-tianyuan', 'tianyuan-hanli-hall', '天淵城・收徒講道堂', 'tianyuan-hanli-abode', 'north', ['safe', 'indoor'],
    '韓立考校海大少、石昆、柳水兒、白果兒與朱果兒等親傳記名弟子的講道靜堂。',
    'ty-recruit-steward', '青冥收徒執事', 1360, 'male', '天淵城收徒管事', ['friendly'], 'spells',
    { 收徒: '韓長老收徒極嚴，重資質更重心性與韌勁。' }),
  R('w-lingjie-tianyuan', 'tianyuan-haidashao-study', '海大少陣道院', 'tianyuan-disciples-court', 'east', ['safe', 'indoor'],
    '擺滿陣旗羅盤與古陣玉簡的小院，海大少常於此鑽研護城奇陣。',
    'ty-hai-attendant', '海大少陣童', 1050, 'male', '陣道院侍童', ['friendly'], 'spells',
    { 海大少: '公子雖頑劣卻陣道天賦絕佳，常得韓師祖讚許。' }),
  R('w-lingjie-tianyuan', 'tianyuan-liushuier-court', '柳水兒冰靈小築', 'tianyuan-disciples-court', 'west', ['safe', 'indoor'],
    '庭中寒梅傲雪的清冷小築，柳水兒潛心修習極寒劍意。',
    'ty-liu-maid', '冰靈侍女', 1080, 'female', '柳水兒隨侍', ['friendly'], 'spells',
    { 柳水兒: '小姐天賦極寒異靈根，對冰鳳前輩所留秘術領悟極快。' }),
  R('w-lingjie-tianyuan', 'tianyuan-baiguoer-garden', '白果兒寒髓藥園', 'tianyuan-yeying-garden', 'east', ['safe', 'outdoor', 'herbs'],
    '覆滿薄霜的冰髓靈藥園，專栽適合極寒體質修煉的奇藥。',
    'ty-bai-herb-boy', '寒髓藥童', 1060, 'male', '白果兒藥園童子', ['friendly'], 'spells',
    { 白果兒: '白小姐擁有罕見冰髓寒魄體，乃天生的極寒道種。' }),
  R('w-lingjie-tianyuan', 'tianyuan-zhuguoer-pillroom', '朱果兒靈火丹室', 'tianyuan-yeying-garden', 'west', ['safe', 'indoor'],
    '地火脈牽引的溫暖丹室，朱果兒常於此專心研習靈界丹方。',
    'ty-zhu-pill-boy', '靈火丹童', 1070, 'male', '朱果兒丹室助手', ['friendly'], 'spells',
    { 朱果兒: '朱小姐精通火系控火之術，煉製元陽丹藥頗有心得。' }),
  R('w-lingjie-tianyuan', 'tianyuan-shikun-pavilion', '石昆客居石軒', 'tianyuan-hanli-abode', 'west', ['safe', 'indoor'],
    '厚重青石砌成的簡樸石軒，石昆曾在此與師兄們商議廣寒界之行。',
    'ty-shikun-retainer', '石昆隨從', 1100, 'male', '石昆家族護衛', ['friendly'], 'unarmed',
    { 石昆: '公子行事沉穩厚道，已得韓師祖信重，準備共探廣寒令秘密。' }),
  R('w-lingjie-tianyuan', 'tianyuan-xueran-front', '天淵外域・血燃老祖伏陣峽', 'tianyuan-outer-demon-post', 'north', ['boss-room', 'outdoor'],
    '天淵城外魔煞湧動之深峽，血燃老祖曾布血陣伏擊人族聯軍。',
    'xueran-captain', '血燃衛統領', 1510, 'male', '血燃老祖麾下戰將', ['boss'], 'blade',
    { 血燃老祖: '老祖血陣已成，今日定叫青冥衛全軍覆沒！' }),

  // w-lingjie-wilds +5（31 → 36）：蠻荒天地奇寒秘境（五色冰焰法寶線！）
  R('w-lingjie-wilds', 'manhuang-qihan-ridge', '蠻荒玄冰裂脊', 'xuanwu-ice-abyss', 'north', ['outdoor'],
    '蠻荒極寒域邊緣的玄冰絕脊，刺骨奇寒足以凍結元嬰法力。',
    'mh-qihan-wolf', '玄冰霜狼王', 1510, 'male', '蠻荒冰脊妖狼', ['passive'], 'unarmed',
    { 奇寒: '再往深處便是天地奇寒淵，那股玄冰之氣足以滋養世間異火！' }),
  R('w-lingjie-wilds', 'manhuang-qihan-chasm', '蠻荒天地奇寒淵', 'manhuang-qihan-ridge', 'down', ['boss-room', 'indoor'],
    '地殼裂開萬丈的極寒深淵，一縷天地奇寒之力盤旋淵心，連空間都被凍得寸寸龜裂。',
    'manhuang-qihan-spirit', '蠻荒玄冰奇靈', 1560, 'male', '天地奇寒守護尊靈', ['boss'], 'spells',
    { 蠻荒天地奇寒: '欲奪本源奇寒融入五色寒焰？先扛住吾之萬載冰封！' },
    [{ item: 'w-lingjie-canon/manhuang-qihan', chance: 1.0 }]),
  R('w-lingjie-wilds', 'manhuang-qihan-core', '蠻荒奇寒冰心窟', 'manhuang-qihan-chasm', 'north', ['safe', 'indoor'],
    '極寒奇淵最深處的晶瑩冰窟，古陣殘靈銘記著五色寒焰融奇寒、化法寶之玄秘。',
    'manhuang-ice-spirit-elder', '玄冰古陣殘靈', 1500, 'male', '極寒秘境守陣古魂', ['friendly'], 'spells',
    { 五色冰焰: '取得蠻荒天地奇寒後，輸入 flame absorb 蠻荒天地奇寒 融入五色寒焰滋養五子魔，再以 refine fabao 五色冰焰 煉化為法寶！', 天地奇寒: '蠻荒極寒本源與五色寒焰同源相吸，融合後威能暴漲。' }),
  R('w-lingjie-wilds', 'manhuang-ancient-beast-plain', '蠻荒上古真靈骨原', 'bahuang-foothills', 'west', ['outdoor'],
    '廣袤無垠的蠻荒古原，遍布太古真靈巨獸風化的森森骸骨。',
    'mh-bone-roc', '骨原荒鵬', 1460, 'male', '蠻荒骨原猛禽', ['passive'], 'unarmed',
    { 骨原: '這些巨獸生前皆堪比合體真靈，血脈餘威歷萬年不散。' }),
  R('w-lingjie-wilds', 'manhuang-silver-wolf-valley', '蠻荒天狼古谷', 'tianlang-ancestral-altar', 'west', ['outdoor'],
    '月光如銀的幽深山谷，殘留上古天狼祖神巡遊蠻荒的腳印。',
    'mh-wolf-elder', '天狼古谷祭魂', 1490, 'male', '天狼血脈守護魂', ['friendly'], 'spells',
    { 天狼: '銀月妖妃歸位之日，我天狼古脈將再顯輝煌。' }),

  // w-lingjie-mojie +10（32 → 42）：魔劫戰場與三大始祖魔域完整對壘線
  R('w-lingjie-mojie', 'majie-allied-wall', '魔劫戰場・人妖聯軍主城牆', 'majie-frontline', 'south', ['outdoor'],
    '高逾千丈的聯軍黑岩城牆，無數人族與妖族大能並肩抵禦滾滾魔潮。',
    'mj-wall-general', '聯軍鎮城副帥', 1710, 'male', '靈界聯軍城防將領', ['friendly'], 'sword',
    { 魔劫戰場: '元魘、寶花與涅槃三域並立，此戰攸關靈界存亡！' }),
  R('w-lingjie-mojie', 'majie-feiling-camp', '魔劫戰場・飛靈族援軍大營', 'majie-allied-wall', 'east', ['safe', 'outdoor'],
    '天鵬、五光、彩鳳與地龍精銳組成的飛靈族援軍大營，旗幟蔽天。',
    'mj-feiling-captain', '飛靈援軍統帥', 1690, 'male', '飛靈族聯軍統帥', ['friendly'], 'spells',
    { 飛靈族: '飛靈諸支已盡出精銳，誓與人妖聯軍死守風元大陸。' }),
  R('w-lingjie-mojie', 'majie-xueran-blood-camp', '魔劫戰場・血燃魔軍前哨', 'majie-frontline', 'north', ['boss-room', 'outdoor'],
    '魔氣滔天的血燃魔軍先鋒營帳，血幡招展怨鬼嘶號。',
    'mj-xueran-vanguard', '血燃魔軍先鋒將', 1750, 'male', '魔界攻靈先鋒', ['boss'], 'blade',
    { 血燃: '靈界螻蟻，今日必踏平天淵、血洗風元！' }),
  R('w-lingjie-mojie', 'nirvana-lotus-corridor', '涅槃魔域・黑蓮魔道', 'nirvana-palace', 'west', ['indoor'],
    '黑色魔蓮鋪成的大道，梵音與魔氣詭異交融。',
    'mj-nirvana-monk', '涅槃黑蓮魔侍', 1760, 'male', '涅槃始祖殿護衛', ['passive'], 'unarmed',
    { 涅槃: '始祖參悟梵聖極境，非大乘修為難近一步。' }),
  R('w-lingjie-mojie', 'nirvana-three-heads-hall', '涅槃魔域・三頭六臂古壇', 'nirvana-lotus-corridor', 'north', ['indoor'],
    '鐫刻梵聖真魔三頭六臂法相的巍峨古壇，魔壓浩瀚如海。',
    'mj-nirvana-guardian', '梵聖護壇魔像', 1790, 'male', '涅槃古壇守靈', ['passive'], 'unarmed',
    { 三頭六臂: '梵聖涅槃三變補全之日，可令法體雙修登峰造極！' }),
  R('w-lingjie-mojie', 'baohua-vine-labyrinth', '寶花魔域・玄天仙藤迷陣', 'baohua-palace', 'east', ['outdoor'],
    '玄天仙藤盤繞成百里迷宮，花香蘊含惑心與吞噬雙重奇效。',
    'mj-baohua-guard', '玄天仙藤花靈', 1750, 'female', '寶花聖域守護花靈', ['passive'], 'spells',
    { 寶花: '寶花始祖與馬良並非一路人，若有誠意可入內詳談結盟。' }),
  R('w-lingjie-mojie', 'baohua-blood-blossom-court', '寶花魔域・血玉花庭', 'baohua-vine-labyrinth', 'north', ['indoor'],
    '血玉寶花盛開如海的清幽魔庭，隱現對抗元魘的暗棋佈置。',
    'mj-baohua-envoy', '寶花聖域女使', 1770, 'female', '寶花始祖心腹侍女', ['friendly'], 'spells',
    { 結盟: '始祖早已看穿馬良血祭陰謀，正在靜候靈界盟友破局。' }),
  R('w-lingjie-mojie', 'yuanyan-three-headed-lair', '元魘魔域・三首魔蛟巢', 'yuanyan-domain', 'east', ['boss-room', 'indoor'],
    '永夜魔域深處腥臭沸騰的巨巢，三首魔蛟王嘶吼震裂虛空。',
    'three-headed-demon-jiao', '三首魔蛟王', 1820, 'male', '元魘始祖護法凶蛟', ['boss'], 'unarmed',
    { 元魘: '竟敢闖本蛟巢穴，今日連人帶魂盡數吞下！' }),
  R('w-lingjie-mojie', 'yuanyan-night-fortress', '元魘魔域・永夜魔堡', 'yuanyan-domain', 'west', ['outdoor'],
    '三輪血月映照下的黑鐵魔堡，元魘大軍集結於此虎視風元大陸。',
    'mj-yuanyan-general', '永夜魔堡督軍', 1800, 'male', '元魘始祖親將', ['passive'], 'blade',
    { 永夜: '玄天黑匕出鞘之日，便是靈界大乘盡數隕落之時！' }),
  R('w-lingjie-mojie', 'liuji-demon-throne', '六極魔域・六極聖祖行宮', 'six-extremes-altar', 'north', ['boss-room', 'indoor'],
    '魔氣滾滾如淵的六極行宮，六極始祖化身冷眼俯瞰三界風雲。',
    'liuji-ancestor-avatar', '六極始祖化身', 1850, 'male', '魔界三大始祖之一', ['boss'], 'spells',
    { 六極: '六極真魔功傳自本祖，下界小輩安敢在本座面前放肆！' }),
]);

// ── 4) 仙界 +109 房（459 → 568）──
export const V153_XIANJIE_ROOMS = Object.freeze([
  // w-xianjie-linghuan +5（24 → 29）：古雲／百造山
  R('w-xianjie-linghuan', 'guyun-yufu-ruin', '古雲明遠城余府舊址', 'guyun-plain-market', 'east', ['safe', 'outdoor'],
    '古雲大陸明遠城余家宅院舊址，殘垣間尚留余夢寒與韓立初入仙界之往事。',
    'yu-menghan', '余夢寒', 2060, 'female', '明遠城余家遺孤', ['friendly'], 'spells',
    { 余府: '多謝韓前輩照拂，冷焰宗與百造山的消息就在明遠長街打聽。' }),
  R('w-xianjie-linghuan', 'guyun-ancient-post', '古雲大陸仙驛', 'guyun-mountain-road', 'east', ['safe', 'indoor'],
    '古雲大陸通往黑風海港與各宗派的仙驛驛站，仙舟來往絡繹不絕。',
    'guyun-post-keeper', '古雲仙驛驛丞', 2090, 'male', '古雲大陸驛站管事', ['friendly'], 'spells',
    { 古雲大陸: '靈寰界廣袤無邊，從海港揚帆便直達黑風海域四島。' }),
  R('w-xianjie-linghuan', 'guyun-spirit-valley', '古雲寒潭靈谷', 'linghuan-beast-ridge', 'west', ['outdoor'],
    '靈氣清冽的古雲幽谷，低階飛昇仙修常於此獵獸積攢仙元石。',
    'guyun-valley-beast', '寒潭玄鱗鱷', 2110, 'male', '靈寰界靈谷仙獸', ['passive'], 'unarmed',
    { 仙獸: '這谷底玄鱗鱷皮甲堅硬，足以煉製真仙初階護甲。' }),
  R('w-xianjie-linghuan', 'baizao-puppet-hall', '百造山機關主殿', 'baizao-tiankui-cave', 'west', ['indoor'],
    '靈寰界百造山機關傳承主殿，數十尊仙傀分列兩旁散發靈光。',
    'baizao-puppet-elder', '百造傀儡長老', 2280, 'male', '百造山機關長老', ['friendly'], 'spells',
    { 百造山: '我宗以煉傀聞名靈寰，千傀鑄爐正缺高階仙材。' }),
  R('w-xianjie-linghuan', 'baizao-forge-kiln', '百造山千傀鑄爐', 'baizao-puppet-hall', 'down', ['indoor'],
    '地肺仙火日夜咆哮的巨大鑄爐，專鑄靈寰仙傀軀殼。',
    'baizao-kiln-spirit', '千傀鑄爐炎靈', 2310, 'male', '百造山地火爐靈', ['passive'], 'spells',
    { 鑄爐: '沒有玄鐵晶髓與仙元石，休想驅動此座鑄爐！' }),

  // w-xianjie-heitu +3（26 → 29）：古雲／百造山
  R('w-xianjie-heitu', 'guyun-baizao-gate', '百造山外山門', 'baizao-foothill', 'north', ['outdoor'],
    '坐落黑土與古雲交界的百造山外山門，青銅巨像靜默迎客。',
    'ht-baizao-guard', '百造外門執事', 2210, 'male', '百造山外門守衛', ['friendly'], 'spells',
    { 百造山: '入山求傀者請先登記仙籍，莫擾後山靈材秘庫。' }),
  R('w-xianjie-heitu', 'guyun-baizao-warehouse', '百造山靈材秘庫', 'baizao-forge-valley', 'east', ['indoor'],
    '層層陣法鎖閉的百造山庫房，貯存各類煉傀仙木與星鐵。',
    'ht-baizao-keeper', '百造司庫弟子', 2260, 'male', '百造山庫房執事', ['passive'], 'spells',
    { 靈材: '這批仙鐵乃自黑風暗市高價購得，須嚴加看管。' }),
  R('w-xianjie-heitu', 'guyun-mingyuan-street', '古雲明遠長街', 'guyun-cross-market', 'north', ['safe', 'outdoor'],
    '繁華喧囂的明遠長街，散仙茶樓與無常盟暗線混雜其中。',
    'ht-mingyuan-broker', '明遠長街牙人', 2160, 'male', '古雲大陸訊息商', ['friendly'], 'spells',
    { 明遠城: '想進黑風海域淘寶？記得先在烏蒙島打探無常盟規矩。' }),

  // w-xianjie-heifeng +8（28 → 36）：黑風四島（烏蒙・黑風・紅月・冰極）
  R('w-xianjie-heifeng', 'wumeng-inner-shrine', '烏蒙島・祖神內殿', 'wumeng-temple', 'north', ['safe', 'indoor'],
    '烏蒙島祖神殿幽深內殿，香火青煙繚繞，島主深居於此與無常盟暗通。',
    'wumeng-island-lord', '烏蒙島主', 2320, 'male', '烏蒙島鎮島真仙', ['friendly'], 'spells',
    { 烏蒙島: '我島地處偏遠，卻是無常盟接引新面具的秘密窗口。' }),
  R('w-xianjie-heifeng', 'wumeng-sea-cliff', '烏蒙島・靈泉海崖', 'wumeng-spirit-cave', 'east', ['outdoor'],
    '懸臨怒海的烏蒙靈崖，海風鹹烈夾雜微弱仙脈氣息。',
    'wumeng-cliff-patrol', '烏蒙巡崖修士', 2180, 'male', '烏蒙島護衛', ['passive'], 'sword',
    { 海崖: '遠處霧氣後方便是黑風島大拍賣會航道。' }),
  R('w-xianjie-heifeng', 'heifeng-island-peak', '黑風島・黑風絕巔', 'heifengdao-treasure-house', 'up', ['boss-room', 'outdoor'],
    '黑風島最高黑風絕巔，黑風島主負手傲視四方群島暗市。',
    'heifeng-island-lord', '黑風島主', 2520, 'male', '黑風島主金仙強者', ['boss'], 'blade',
    { 黑風島: '大拍賣會規矩不可破，誰敢場內動手便由本島主親斬！' }),
  R('w-xianjie-heifeng', 'heifeng-secret-vault', '黑風島・拍賣壓軸密庫', 'heifengdao-treasure-house', 'down', ['indoor'],
    '大拍賣會壓軸寶物貯藏暗室，重水雷珠等奇寶曾於此密封護衛。',
    'heifeng-vault-guard', '黑風密庫金傀', 2460, 'male', '拍賣會守護仙傀', ['passive'], 'unarmed',
    { 重水雷珠: '壓軸奇物已設三重仙禁，非競拍得主不得靠近。' }),
  R('w-xianjie-heifeng', 'hongyue-blood-cliff', '紅月島・血月斷崖', 'hongyue-ancient-ruin', 'north', ['outdoor'],
    '紅月高懸映照如血的險峻斷崖，公輸鴻餘黨常在此伏殺競拍客。',
    'hongyue-cliff-stalker', '紅月斷崖伏殺客', 2340, 'male', '紅月島散修劫客', ['passive'], 'blade',
    { 紅月島: '這座荒島夜半血月最盛，出門最好戴緊無常盟面具。' }),
  R('w-xianjie-heifeng', 'hongyue-array-cave', '紅月島・古修陣洞', 'hongyue-ancient-cave', 'west', ['indoor'],
    '古修遺洞深處刻滿殘缺陣紋的隱秘石洞，隱通黑風外海。',
    'hongyue-array-keeper', '古洞護陣散仙', 2360, 'male', '紅月古洞留守仙', ['passive'], 'spells',
    { 古洞: '此陣年久失修，強行催動恐被捲入空間亂流。' }),
  R('w-xianjie-heifeng', 'bingji-frost-peak', '冰極島・萬年玄冰峰', 'bingji-isle', 'north', ['outdoor'],
    '通體晶瑩的萬年玄冰巨峰，直插黑風海雲霄，寒氣逼退尋常飛舟。',
    'bingji-frost-warden', '冰極峰寒冰衛', 2480, 'male', '冰極島守護真仙', ['passive'], 'sword',
    { 冰極島: '冰極島寒髓最合煉製極冰法寶，但平遙子的地火丹窖極為危險。' }),
  R('w-xianjie-heifeng', 'bingji-alchemy-cellar', '冰極島・平遙子地火丹窖', 'bingji-island-dange', 'down', ['indoor'],
    '藏於萬年玄冰峰下的熾熱丹窖，冰火相激，散發陣陣仙丹異香。',
    'bingji-pill-servant', '丹窖控火仙童', 2420, 'male', '平遙子丹閣侍童', ['passive'], 'spells',
    { 平遙子: '師尊正在上層閉關煉丹，不喜外人擅入地火窖！' }),

  // w-xianjie-beihan +10（41 → 51）：北寒四宗完整內門（燭龍・蒼流・伏凌・聖傀）
  R('w-xianjie-beihan', 'zhulong-inner-gate', '燭龍道內門天階', 'zhulong-outer-yard', 'north', ['outdoor'],
    '蜿蜒直通燭龍道內門的萬級白玉天階，仙雲繚繞莊嚴恢弘。',
    'zhulong-inner-guard', '燭龍內門執法衛', 2440, 'male', '燭龍道內門執法', ['friendly'], 'sword',
    { 內門: '突破真仙中期後方可登此天階，拜謁百里炎道主與呼言長老。' }),
  R('w-xianjie-beihan', 'zhulong-fire-vein-cave', '燭龍道真火靈脈洞', 'zhulong-pill-pavilion', 'east', ['indoor'],
    '燭龍道核心真火靈脈洞窟，赤紅真火如潮奔湧。',
    'zhulong-elder-feng', '馮長老', 2620, 'male', '燭龍道丹脈長老', ['friendly'], 'spells',
    { 真火: '道主參悟真言光陰陣時，便曾借這條真火脈淬鍊時間陣盤七七四十九日。' }),
  R('w-xianjie-beihan', 'zhulong-ancestor-hall', '燭龍道真仙祖師殿', 'zhulong-inner-gate', 'east', ['indoor'],
    '供奉燭龍道開派祖師靈位之肅穆大殿，時間真言壁畫流光溢彩。',
    'zhulong-hall-keeper', '祖師殿守殿長老', 2680, 'male', '燭龍道宿老', ['friendly'], 'spells',
    { 真言化輪經: '燭龍道當年所得僅是殘篇，完整經義散落真言門五大殘殿。' }),
  R('w-xianjie-beihan', 'cangliu-inner-palace', '蒼流宮內門冰心殿', 'cangliu-coldmarrow-hall', 'north', ['indoor'],
    '蒼流宮核心冰晶大殿，寒髓凝聚玉座，清冷威嚴。',
    'cangliu-inner-elder', '蒼流內門冰長老', 2690, 'female', '蒼流宮內門執事', ['friendly'], 'sword',
    { 蒼流宮: '蒼流玄冰劍陣冠絕北寒，非心如止水者難成大器。' }),
  R('w-xianjie-beihan', 'cangliu-luoqinghai-hall', '蒼流宮洛青海仙府', 'cangliu-inner-palace', 'east', ['boss-room', 'indoor'],
    '蒼流宮大羅宮主昔日閉關之仙府，寒氣凌冽蘊含無上冰系法則。',
    'cangliu-qu-elder', '蒼流宮副宮主曲長老', 2760, 'male', '蒼流宮金仙副主', ['boss'], 'sword',
    { 洛青海: '洛宮主行蹤莫測，爾等休得擅闖蒼流仙府！' }),
  R('w-xianjie-beihan', 'cangliu-sword-pool', '蒼流宮玄冰淬劍池', 'cangliu-ice-sword-cave', 'east', ['outdoor'],
    '池中寒水深不見底，歷代蒼流弟子在此淬鍊玄冰仙劍。',
    'cangliu-pool-keeper', '淬劍池守池仙子', 2640, 'female', '蒼流宮劍池護法', ['friendly'], 'sword',
    { 淬劍: '玄冰池水能洗去劍胚雜質，令飛劍更添寒煞劍氣。' }),
  R('w-xianjie-beihan', 'fuling-inner-hall', '伏凌宗內門凌雲殿', 'fuling-outer-court', 'north', ['indoor'],
    '伏凌宗氣派森然的內門大殿，北寒霸道野心盡顯於雕樑之間。',
    'fuling-inner-elder', '伏凌內門執事長老', 2700, 'male', '伏凌宗內門長老', ['passive'], 'blade',
    { 伏凌宗: '北寒四宗遲早由我伏凌宗一統，冥寒仙府機緣絕不容他人分一杯羹！' }),
  R('w-xianjie-beihan', 'fuling-yunlong-peak', '伏凌宗雲龍峰', 'fuling-inner-hall', 'east', ['boss-room', 'outdoor'],
    '終年陰雲密布的伏凌宗主峰，雲龍道人於此修習霸道血祀劍術。',
    'fuling-yunlong-daoist', '雲龍道人', 2780, 'male', '伏凌宗金仙巨頭', ['boss'], 'blade',
    { 冥寒仙府: '本座早已暗布殺局，入冥寒者皆須聽我伏凌號令！' }),
  R('w-xianjie-beihan', 'fuling-secret-prison', '伏凌宗幽寒地牢', 'fuling-blood-chamber', 'west', ['indoor'],
    '囚禁北寒敵對修士與暗探的玄冰死牢，怨氣森森。',
    'fuling-jailer', '幽寒牢頭', 2650, 'male', '伏凌宗酷吏', ['passive'], 'blade',
    { 地牢: '落在伏凌宗手裡，別想活著走出這座冰牢！' }),
  R('w-xianjie-beihan', 'shengkui-inner-workshop', '聖傀門北寒玄傀密坊', 'shengkui-beihan-post', 'north', ['indoor'],
    '聖傀門駐北寒的核心密坊，秘製金仙傀儡與破陣戰傀。',
    'shengkui-artisan', '聖傀門機關匠師', 2660, 'male', '聖傀門駐北寒煉傀師', ['friendly'], 'spells',
    { 金仙傀儡: '改造金仙傀儡須備齊金仙核心與琅銑雲石等至寶。' }),

  // w-xianjie-minghan +10（29 → 39）：冥寒仙府多殿（歲月神燈／玄冰劍塚／太乙丹房）
  R('w-xianjie-minghan', 'minghan-suiyue-corridor', '冥寒仙府・歲月長廊', 'minghan-suiyue-hall', 'west', ['indoor'],
    '時光流轉扭曲的冰晶長廊，步履稍慢便如歷百年枯榮。',
    'mh-suiyue-wraith', '歲月長廊影傀', 2860, 'male', '時間殘留傀靈', ['passive'], 'spells',
    { 歲月神燈: '燈芯燃燒仙元石方能啟發光陰倒流之能。' }),
  R('w-xianjie-minghan', 'minghan-suiyue-lamp-core', '歲月神燈核心壇', 'minghan-suiyue-corridor', 'north', ['boss-room', 'indoor'],
    '冥寒歲月神燈真正現世之核心祭壇，燈焰跳動凝滯四方空間。',
    'minghan-lamp-spirit', '歲月燈靈', 2950, 'male', '歲月神燈護寶器靈', ['boss'], 'spells',
    { 歲月: '凡欲強奪歲月神燈者，先接本靈光陰焚盡一擊！' }),
  R('w-xianjie-minghan', 'minghan-suiyue-clock-hall', '冥寒・光陰漏刻殿', 'minghan-suiyue-hall', 'east', ['indoor'],
    '巨大的玄冰時間漏刻矗立殿心，水滴落下竟引動法則漣漪。',
    'mh-clock-guardian', '漏刻護殿金傀', 2880, 'male', '冥寒時間殿傀儡', ['passive'], 'unarmed',
    { 漏刻: '當年冥寒仙君以此漏刻觀測自身壽元與天劫週期。' }),
  R('w-xianjie-minghan', 'minghan-ice-sword-gate', '玄冰劍塚古碑門', 'minghan-ice-sword-mound', 'east', ['outdoor'],
    '無數斷劍拱衛的劍塚石門，劍嘯刺耳寒意透骨。',
    'mh-sword-stele-spirit', '劍塚碑魂', 2840, 'male', '玄冰劍塚守門魂', ['passive'], 'sword',
    { 玄冰劍塚: '此間埋葬著千柄上古玄冰仙劍，煞氣極重。' }),
  R('w-xianjie-minghan', 'minghan-ice-sword-abyss', '玄冰劍塚深淵劍池', 'minghan-ice-sword-gate', 'down', ['outdoor'],
    '萬劍倒懸的玄冰劍池，池面浮動凌厲寒霜劍氣。',
    'mh-sword-pool-fiend', '劍池寒劍靈', 2890, 'male', '玄冰劍池煞靈', ['passive'], 'sword',
    { 劍池: '池底封印著玄冰劍主生前的本命古劍！' }),
  R('w-xianjie-minghan', 'minghan-ice-sword-altar', '玄冰劍主遺劍台', 'minghan-ice-sword-abyss', 'east', ['boss-room', 'indoor'],
    '劍塚深處凌空孤台，玄冰劍主殘魂握劍靜候有緣對手。',
    'minghan-sword-lord-soul', '玄冰劍主殘魂', 2920, 'male', '冥寒古修劍尊遺魂', ['boss'], 'sword',
    { 劍道: '接吾一記玄冰絕域劍，若能不退便贈你遺劍印記！' }),
  R('w-xianjie-minghan', 'minghan-ice-sword-crypt', '玄冰古劍秘藏室', 'minghan-ice-sword-altar', 'north', ['indoor'],
    '劍台後側藏劍冰室，陳列殘破仙劍與劍道玉簡。',
    'mh-sword-crypt-puppet', '藏劍室冰甲傀', 2870, 'male', '玄冰秘藏守傀', ['passive'], 'sword',
    { 秘藏: '此室劍器多半靈性已損，唯有殘留法則仍可參悟。' }),
  R('w-xianjie-minghan', 'minghan-taiyi-herb-room', '太乙丹房・仙藥冰庫', 'minghan-taiyi-alchemy', 'west', ['indoor', 'herbs'],
    '封印於萬載玄冰之內的太乙仙藥庫房，藥性歷十萬年不散。',
    'mh-taiyi-herb-keeper', '仙藥冰庫木傀', 2850, 'male', '太乙丹房守藥傀', ['passive'], 'spells',
    { 仙藥: '此間藥材乃煉製太乙丹的稀世靈株，不得輕損。' }),
  R('w-xianjie-minghan', 'minghan-taiyi-furnace-hall', '太乙丹房・九轉金爐殿', 'minghan-taiyi-alchemy', 'east', ['boss-room', 'indoor'],
    '九轉太乙金爐懸浮殿心，丹火化靈咆哮翻湧。',
    'minghan-furnace-spirit', '太乙丹爐靈', 2900, 'male', '九轉金爐器靈', ['boss'], 'spells',
    { 太乙丹: '金爐丹靈豈容凡仙褻瀆，化作藥灰吧！' }),
  R('w-xianjie-minghan', 'minghan-taiyi-pill-vault', '太乙丹房・太乙丹玉室', 'minghan-taiyi-furnace-hall', 'north', ['indoor'],
    '太乙丹房核心玉室，玉案之上隱留丹丸餘輝與太乙丹方殘印。',
    'mh-pill-vault-puppet', '玉室鎮寶仙傀', 2890, 'male', '太乙丹房護室傀', ['passive'], 'unarmed',
    { 玉室: '赤煉仙子早已盯上此室，務必小心暗算！' }),

  // w-xianjie-taisui +12（26 → 38）：太歲十八層古廟實質分層 + 不老泉密殿
  R('w-xianjie-taisui', 'taisui-temple-2', '十八層古廟・二層銅煞殿', 'taisui-ancient-temple-1', 'up', ['indoor'],
    '十八層古廟第二層，青銅像陣散發沉悶陰煞。',
    'ts-t2-bronze', '銅煞古廟傀', 3020, 'male', '古廟二層護殿傀', ['passive'], 'unarmed',
    { 古廟: '太歲古廟十八層層層有考，切記小心陰火暗襲。' }),
  R('w-xianjie-taisui', 'taisui-temple-3', '十八層古廟・三層血符廊', 'taisui-temple-2', 'up', ['indoor'],
    '石壁繪滿太歲血符的第三層長廊，怨魂低語不止。',
    'ts-t3-wraith', '血符廊煞鬼', 3060, 'male', '古廟三層厲鬼', ['passive'], 'spells',
    { 血符: '符文隨氣血而亮，莫要輕易洩露生機！' }),
  R('w-xianjie-taisui', 'taisui-temple-4', '十八層古廟・四層鬼木林室', 'taisui-temple-3', 'up', ['indoor'],
    '四層石室內怪木叢生，根鬚如骨蟒盤繞穹頂。',
    'ts-t4-wood', '四層枯木精妖', 3100, 'male', '古廟四層木妖', ['passive'], 'spells',
    { 鬼木: '此間木妖乃幽木禁園大羅鬼木的眷族分株。' }),
  R('w-xianjie-taisui', 'taisui-temple-5', '十八層古廟・五層玄骨壇', 'taisui-temple-4', 'east', ['indoor'],
    '側出五層石壇，滿地慘白骨晶透出陰森寒意。',
    'ts-t5-bone', '玄骨壇骨修傀', 3140, 'male', '古廟五層骨傀', ['passive'], 'blade',
    { 玄骨: '再往上便是第六層禁制重門！' }),
  R('w-xianjie-taisui', 'taisui-temple-8', '十八層古廟・八層雷傀廳', 'taisui-ancient-temple-6', 'up', ['indoor'],
    '古廟第八層雷弧跳動，銀甲雷傀盤坐石陣靜待闖關者。',
    'ts-t8-thunder', '八層銀甲雷傀', 3220, 'male', '古廟八層守廳傀', ['passive'], 'unarmed',
    { 雷傀: '雷火交擊之下，尋常仙體難撐三息！' }),
  R('w-xianjie-taisui', 'taisui-temple-9', '十八層古廟・九層幽泉中殿', 'taisui-temple-8', 'up', ['indoor'],
    '古廟正中第九層幽泉湧動，霧氣映出修士心底執念。',
    'ts-t9-spring', '幽泉守殿魂', 3260, 'male', '古廟九層陰靈', ['passive'], 'spells',
    { 幽泉: '過了第九層中殿，古廟下半段的煞氣遠超先前。' }),
  R('w-xianjie-taisui', 'taisui-temple-10', '十八層古廟・十層煞霧回廊', 'taisui-temple-9', 'west', ['indoor'],
    '第十層迴廊煞霧如墨，利奇馬與雷玉策曾在此短暫聯手探路。',
    'ts-t10-fog', '煞霧暗影魔', 3300, 'male', '古廟十層潛魔', ['passive'], 'blade',
    { 煞霧: '霧中暗藏九幽族眼線，須時時戒備背後偷襲。' }),
  R('w-xianjie-taisui', 'taisui-temple-14', '十八層古廟・十四層噬金蟲窟', 'taisui-ancient-temple-12', 'up', ['indoor'],
    '十四層蟲鳴震耳，牆壁佈滿啃噬仙鐵留下的無數細孔。',
    'ts-t14-beetle', '噬金殘蟲王', 3380, 'male', '古廟十四層蟲獸', ['passive'], 'unarmed',
    { 噬金蟲: '噬金仙曲鱗正於魔窟之中，與金童一戰勢所難免！' }),
  R('w-xianjie-taisui', 'taisui-temple-15', '十八層古廟・十五層照骨玄壇', 'taisui-temple-14', 'up', ['indoor'],
    '古廟十五層白骨祭壇森然，照骨魔氣與白骨玄殿遙相呼應。',
    'ts-t15-bone', '照骨護壇鬼尊', 3410, 'male', '古廟十五層鬼尊', ['passive'], 'spells',
    { 照骨: '照骨真人的魔鏡威能堪比大羅，務必先行破鏡！' }),
  R('w-xianjie-taisui', 'taisui-temple-16', '十八層古廟・十六層歲月殘壁', 'taisui-temple-15', 'east', ['indoor'],
    '殘缺古壁刻錄太歲府歲月法則碑文，微光閃爍如星。',
    'ts-t16-time', '歲月碑影靈', 3440, 'male', '古廟十六層殘魂', ['friendly'], 'spells',
    { 歲月殘壁: '此處時間流速與外界迥異，最利於感悟時間法則。' }),
  R('w-xianjie-taisui', 'taisui-temple-17', '十八層古廟・十七層太歲守殿', 'taisui-temple-16', 'up', ['boss-room', 'indoor'],
    '緊鄰十八層絕頂的太歲守殿，古老巨傀持戈阻攔來者。',
    'ts-t17-warden', '太歲十七層巨傀', 3480, 'male', '古廟頂階護殿巨傀', ['boss'], 'blade',
    { 太歲: '過了十七層，便是太歲十八層絕頂與核心秘寶！' }),
  R('w-xianjie-taisui', 'taisui-bulao-inner-pool', '不老泉內潭秘殿', 'bulao-spring-cave', 'down', ['indoor'],
    '太歲府不老泉最深處的隱秘靈潭，泉水散發延壽駐顏之仙輝。',
    'ts-bulao-sprite', '不老泉潭靈', 3320, 'female', '不老泉守護仙靈', ['friendly'], 'spells',
    { 不老泉: '此泉能補元氣、固道基，亦引得各方大羅爭相搶奪。' }),

  // w-xianjie-jinyuan +9（34 → 43）：金源仙宮與小金源秘境
  R('w-xianjie-jinyuan', 'jinyuan-golden-array-hall', '金源仙宮・護山金劍陣樞', 'golden-sword-square', 'west', ['indoor'],
    '控制金源仙宮護山大陣的金色陣樞大殿，億萬劍紋閃耀奪目。',
    'jy-array-steward', '金劍陣樞長老', 2810, 'male', '金源仙宮陣法長老', ['friendly'], 'sword',
    { 金劍陣: '一旦九元觀強敵來犯，此陣便是我仙宮最後屏障。' }),
  R('w-xianjie-jinyuan', 'jinyuan-guest-pavilion', '金源仙宮・群仙迎賓閣', 'pusayan-banquet-hall', 'east', ['safe', 'indoor'],
    '菩薩宴期間迎候各方仙域天驕的華貴閣樓，仙樂悠揚。',
    'jy-guest-steward', '迎賓閣主事', 2790, 'male', '金源仙宮接待執事', ['friendly'], 'spells',
    { 菩薩宴: '通天劍派的雷玉策與利奇馬皆已入席，宮主正待嘉賓齊聚。' }),
  R('w-xianjie-jinyuan', 'jinyuan-ancestral-sword-hall', '金源仙宮・歷代劍碑殿', 'dongfangbai-hall', 'north', ['indoor'],
    '矗立金源仙宮歷代先賢佩劍碑刻的莊嚴大殿，劍意沖天。',
    'jy-sword-keeper', '劍碑守殿長老', 2860, 'male', '金源仙宮宿老', ['friendly'], 'sword',
    { 東方白: '宮主一生忠厚重義，必不負金源萬千門人。' }),
  R('w-xianjie-jinyuan', 'jinyuan-escape-cliff', '金源山・斷後血戰崖', 'jinyuan-mountain-road', 'west', ['outdoor'],
    '金源山突圍必經的險峻斷崖，昔日東方白燃燒大羅本源孤身攔敵於此。',
    'jy-escape-guard', '金源護法殘將', 2830, 'male', '金源仙宮護法', ['friendly'], 'sword',
    { 突圍: '東方宮主命我等死守崖口，務必護送赤夢聖女殺出重圍！' }),
  R('w-xianjie-jinyuan', 'xiaojinyuan-entrance-bridge', '小金源秘境・金光虹橋', 'xiaojinyuan-light-gate', 'east', ['outdoor'],
    '橫跨金色雲海的小金源秘境虹橋，仙靈之氣撲面而來。',
    'xjy-bridge-spirit', '虹橋守境仙靈', 2880, 'female', '小金源秘境引路靈', ['friendly'], 'spells',
    { 小金源: '秘境之內藏有無數上古金源傳承與歲月禁窟。' }),
  R('w-xianjie-jinyuan', 'xiaojinyuan-spirit-lake', '小金源秘境・金液靈湖', 'xiaojinyuan-entrance-bridge', 'north', ['outdoor'],
    '湖水宛如流淌的液態仙金，波光映照奇異道紋。',
    'xjy-lake-beast', '金液湖靈蛟', 2920, 'male', '小金源靈湖仙蛟', ['passive'], 'unarmed',
    { 金液: '湖底金液靈氣磅礴，但護湖仙蛟凶悍異常。' }),
  R('w-xianjie-jinyuan', 'xiaojinyuan-ancient-pavilion', '小金源秘境・上古傳承閣', 'xiaojinyuan-spirit-lake', 'east', ['indoor'],
    '保存上古金源仙宗心法石刻的飛簷古閣，金光熠熠。',
    'xjy-pavilion-keeper', '傳承閣金袍傀', 2960, 'male', '小金源守閣傀儡', ['passive'], 'sword',
    { 傳承: '非金源一脈血緣或持仙宮令牌者，休想踏足閣內！' }),
  R('w-xianjie-jinyuan', 'xiaojinyuan-time-cave', '小金源秘境・歲月禁窟', 'xiaojinyuan-herb-valley', 'east', ['indoor'],
    '隱於仙藥深谷東側的時間禁窟，石壁浮動微弱光陰漣漪。',
    'xjy-time-shadow', '歲月禁窟殘靈', 2990, 'male', '秘境時間殘影', ['passive'], 'spells',
    { 歲月禁窟: '窟內一日抵得上外界數月，卻極易耗損心神。' }),
  R('w-xianjie-jinyuan', 'xiaojinyuan-core-altar', '小金源秘境・金源核心道台', 'xiaojinyuan-core-vein', 'north', ['boss-room', 'outdoor'],
    '小金源秘境最深核心道台，金源法則凝聚化形鎮守秘境氣運。',
    'xjy-core-guardian', '金源核心道靈', 3060, 'male', '小金源鎮境尊靈', ['boss'], 'sword',
    { 金源道台: '欲參金源無上劍道，先過本靈金光萬刃！' }),

  // w-xianjie-manhuang +10（34 → 44）：真言門五經獨立殘殿
  R('w-xianjie-manhuang', 'zhenyan-dongyi-inner', '真言門・東乙神木經殘殿', 'dongyi-palace-ruin', 'north', ['indoor'],
    '真言門五大主經之一《東乙神木經》的殘破主殿，青藤纏繞時間碑柱。',
    'zy-dongyi-spirit', '東乙護經木靈', 3160, 'male', '東乙殘殿守靈', ['passive'], 'spells',
    { 東乙神木經: '大五行幻世訣以五經相合而成，缺一不可！' }),
  R('w-xianjie-manhuang', 'zhenyan-dongyi-stele', '東乙青木真言碑室', 'zhenyan-dongyi-inner', 'east', ['indoor'],
    '石室中央巍立東乙青木真言碑，篆文浮現枯榮交替的奇象。',
    'zy-dongyi-stele-elder', '東乙殘碑守念', 3190, 'male', '真言門青木遺魂', ['friendly'], 'spells',
    { 真言碑: '參透枯榮流轉，便悟得木行時間法則的入門關鍵。' }),
  R('w-xianjie-manhuang', 'zhenyan-liuhuo-inner', '真言門・流火真經殘殿', 'liuhuo-ruin-hall', 'north', ['indoor'],
    '赤焰殘餘不滅的《流火真經》殘殿，空氣因高溫與時間法則劇烈扭曲。',
    'zy-liuhuo-spirit', '流火護經炎靈', 3200, 'male', '流火殘殿守靈', ['passive'], 'spells',
    { 流火真經: '流火一瞬燃盡千年，唯心定者可御其炎。' }),
  R('w-xianjie-manhuang', 'zhenyan-liuhuo-furnace', '流火赤陽真言壇', 'zhenyan-liuhuo-inner', 'east', ['indoor'],
    '赤銅古壇燃燒真言神火，殘留上古真言門煉器痕跡。',
    'zy-liuhuo-keeper', '赤陽爐火傀儡', 3230, 'male', '流火古壇守傀', ['passive'], 'unarmed',
    { 赤陽: '火行與時間共振，威力勝過尋常天火十倍！' }),
  R('w-xianjie-manhuang', 'zhenyan-huanchen-inner', '真言門・幻辰沙經殘殿', 'huanchen-earth-hall', 'north', ['indoor'],
    '黃沙飛舞的《幻辰沙經》殘殿，每一粒幻辰沙皆蘊含微弱時空之力。',
    'zy-huanchen-spirit', '幻辰護經沙靈', 3220, 'male', '幻辰殘殿守靈', ['passive'], 'spells',
    { 幻辰沙: '當年天庭圍剿真言門，幻辰沙殿被強行震碎半壁。' }),
  R('w-xianjie-manhuang', 'zhenyan-huanchen-dune', '幻辰沙海真言窟', 'zhenyan-huanchen-inner', 'west', ['indoor'],
    '幻辰金沙覆蓋的隱秘石窟，沙粒懸浮空中緩緩倒流。',
    'zy-huanchen-worm', '幻辰沙甲蟲王', 3250, 'male', '沙海真言異獸', ['passive'], 'unarmed',
    { 幻辰沙海: '土行時間之力重如萬嶽，最能束縛敵手遁速。' }),
  R('w-xianjie-manhuang', 'zhenyan-jinyuan-inner', '真言門・金源真經殘殿', 'zhenyan-ruin-gate', 'east', ['indoor'],
    '斷裂金柱林立的《金源真經》殘殿，劍氣與時間波紋交錯閃現。',
    'zy-jinyuan-spirit', '金源護經劍傀', 3210, 'male', '金源殘殿守傀', ['passive'], 'sword',
    { 金源真經: '金之鋒銳疊加光陰流速，足以撕裂大羅護體寶光。' }),
  R('w-xianjie-manhuang', 'zhenyan-shuize-inner', '真言門・水澤重水經殘殿', 'zhenyan-ruin-gate', 'west', ['indoor'],
    '幽暗潮濕的《水澤重水經》殘殿，玄波蕩漾令人神思滯緩。',
    'zy-shuize-spirit', '水澤護經波靈', 3215, 'male', '水澤殘殿守靈', ['passive'], 'spells',
    { 水澤重水: '重水凝時，一滴重如千山，能令空間靜止。' }),
  R('w-xianjie-manhuang', 'zhenyan-shuize-pool', '水澤玄波真言潭', 'zhenyan-shuize-inner', 'south', ['indoor'],
    '沉重玄黑靈水匯聚的古潭，水面如鏡倒映真言興衰。',
    'zy-shuize-guardian', '玄波潭底古龜', 3245, 'male', '真言古潭護靈', ['passive'], 'unarmed',
    { 玄波: '水行真經遺意藏於潭心碑影之中。' }),
  R('w-xianjie-manhuang', 'zhenyan-wuxing-core', '真言門・大五行幻世秘壇', 'zhenyan-five-altar', 'north', ['boss-room', 'outdoor'],
    '五經殘殿靈脈匯聚之終極秘壇，五行時間光輪旋轉如日月。',
    'zhenyan-wuxing-warden', '五經幻世陣靈', 3320, 'male', '真言門護壇總靈', ['boss'], 'spells',
    { 大五行幻世訣: '五經齊備者方可執掌真言秘壇，你夠格接吾一輪麼！' }),

  // w-xianjie-moyu +7（29 → 36）：魔域聖城／玄城／傀城
  R('w-xianjie-moyu', 'moyu-holy-citadel-wall', '魔域聖城・黑曜內城牆', 'holy-obsidian-city', 'west', ['outdoor'],
    '魔主聖域黑曜石築就的宏偉內城牆，魔紋閃爍巍峨森嚴。',
    'my-citadel-captain', '黑曜內城統領', 3580, 'male', '魔域聖城衛隊長', ['passive'], 'blade',
    { 魔域聖城: '石家乃魔域正統皇族，未得傳召不得驚擾魔皇前殿。' }),
  R('w-xianjie-moyu', 'moyu-holy-throne-ante', '魔域聖城・魔皇前殿', 'holy-demon-palace-corridor', 'north', ['indoor'],
    '魔主接見魔域十三族族長的恢弘前殿，黒龍石柱直衝穹頂。',
    'my-throne-usher', '魔皇前殿侍御', 3620, 'male', '魔主座前侍官', ['friendly'], 'spells',
    { 魔主: '魔主正籌備應對天庭壓境與輪迴殿合作大計。' }),
  R('w-xianjie-moyu', 'xuancheng-inner-crypt', '玄城・玄煞魔井', 'xuancheng-lord-manor', 'down', ['indoor'],
    '玄城城主府地底奔湧著漆黑玄煞的魔井，乃玄城修煉重地。',
    'xc-well-fiend', '玄煞井底魔煞', 3480, 'male', '玄城魔井守護獸', ['passive'], 'unarmed',
    { 玄煞: '此井魔氣極純，非玄城親衛不得入內淬體。' }),
  R('w-xianjie-moyu', 'xuancheng-black-forge', '玄城・魔兵鑄場', 'xuansha-square', 'west', ['indoor'],
    '黑火燃燒的巨型魔兵鑄場，日夜鍛造玄城大軍魔鎧重刃。',
    'xc-forge-master', '玄城鑄魔巨匠', 3440, 'male', '玄城煉器大師', ['friendly'], 'blade',
    { 魔兵: '玄城與傀城素有摩擦，鑄場之兵時刻預備開戰。' }),
  R('w-xianjie-moyu', 'kuicheng-grand-factory', '傀城・萬傀總坊', 'thousand-puppet-workshop-street', 'north', ['indoor'],
    '傀城最龐大的仙傀總裝大坊，巨型機關吊臂懸掛數尊大羅級戰傀。',
    'kc-factory-head', '萬傀總坊坊主', 3510, 'male', '傀城首席煉傀師', ['friendly'], 'spells',
    { 傀城: '魔域之內論機關傀儡之道，唯我傀城獨步天下！' }),
  R('w-xianjie-moyu', 'kuicheng-xiedao-altar', '傀城・雷傀聖壇', 'shengkui-kuicheng-altar', 'north', ['indoor'],
    '供奉上古雷傀殘紋的神秘聖壇，隱與魔君石空解本源共鳴。',
    'kc-thunder-guardian', '雷傀聖壇守衛', 3560, 'male', '傀城聖壇守護傀', ['passive'], 'unarmed',
    { 石空解: '聖壇中殘留的雷霆道紋，連城主都未曾完全參透。' }),
  R('w-xianjie-moyu', 'moyu-thirteen-gate', '魔域十三族會盟門', 'thirteen-clans-avenue', 'north', ['outdoor'],
    '象徵魔域十三皇族威嚴的巨型會盟石門，雕刻十三族古圖騰。',
    'my-thirteen-herald', '十三族會盟司儀', 3540, 'male', '魔域十三族執事', ['friendly'], 'spells',
    { 十三族: '天庭大軍壓境之時，十三族各懷鬼胎，唯魔主一言九鼎。' }),

  // w-xianjie-jilin +5（25 → 30）：積鱗空境
  R('w-xianjie-jilin', 'jilin-tiansha-abyss', '積鱗空境・天煞深淵', 'jilin-tiansha-stele', 'down', ['boss-room', 'indoor'],
    '積鱗空境最陰暗的天煞深淵，天煞魔將率眾盤踞吞噬殘魂。',
    'jilin-tiansha-general', '天煞魔將', 3350, 'male', '積鱗空境魔軍將領', ['boss'], 'blade',
    { 天煞: '啼魂獸與外來仙修皆逃不過本將的天煞鎖魂網！' }),
  R('w-xianjie-jilin', 'jilin-ancient-city-ruin', '積鱗空境・上古魔城廢墟', 'jilin-ancient-battlefield', 'east', ['outdoor'],
    '傾塌千丈的古代巨城遺址，石柱上留存駭人法則撕裂痕跡。',
    'jilin-ruin-sentinel', '古魔城殘魂兵', 3240, 'male', '積鱗廢墟陰兵', ['passive'], 'blade',
    { 古城: '上古大戰波及積鱗空境，這座魔城一夜化作廢墟。' }),
  R('w-xianjie-jilin', 'jilin-blood-storm-plain', '積鱗空境・血煞風暴原', 'jilin-gate', 'west', ['outdoor'],
    '漫天血煞狂風肆虐的荒原，神識稍有鬆懈即遭煞風割傷。',
    'jilin-storm-fiend', '血煞風暴獸', 3260, 'male', '空境風暴異獸', ['passive'], 'unarmed',
    { 風暴: '血煞風暴之中偶爾吹落大羅級空間碎片。' }),
  R('w-xianjie-jilin', 'jilin-space-bridge', '積鱗空境・空境斷橋', 'daxu-space-gate', 'east', ['outdoor'],
    '懸浮虛空之上的殘破玉橋，直指大墟空間裂隙方向。',
    'jilin-bridge-keeper', '空境斷橋守靈', 3290, 'male', '空境空間守護魂', ['friendly'], 'spells',
    { 空境斷橋: '穿過大墟裂口便離啼魂覺醒秘殿不遠了。' }),
  R('w-xianjie-jilin', 'jilin-tihun-sanctuary', '積鱗空境・啼魂覺醒秘殿', 'tihun-awaken-altar', 'south', ['safe', 'indoor'],
    '啼魂獸徹底覺醒刑獸真身的神異秘殿，幽光凝成古獸圖騰。',
    'jilin-tihun-spirit', '刑獸血脈護靈', 3300, 'male', '啼魂古脈守護靈', ['friendly'], 'spells',
    { 啼魂: '啼魂覺醒刑獸之力後，天下鬼道怨魂皆俯首聽命！' }),

  // w-xianjie-huijie +8（31 → 39）：灰界九幽與修羅城
  R('w-xianjie-huijie', 'jiuyou-ghost-gate', '九幽域・幽冥鬼關', 'jiuyou-demon-city', 'west', ['outdoor'],
    '灰界九幽族森嚴鬼關，灰霧湧動間隱現萬千鬼兵輪值。',
    'jy-ghost-gate-warden', '幽冥鬼關守將', 3680, 'male', '九幽族關城統領', ['passive'], 'blade',
    { 九幽域: '九幽域受陰栝與大羅鬼皇掣肘，外來魔修休得放肆。' }),
  R('w-xianjie-huijie', 'jiuyou-bone-river', '九幽域・白骨陰河', 'jiuyou-marsh-deep', 'east', ['outdoor'],
    '無數白骨隨陰河翻滾沉浮，幽冥陰煞凝而不散。',
    'jy-river-boatman', '陰河枯骨船夫', 3710, 'male', '九幽陰河擺渡鬼', ['passive'], 'spells',
    { 白骨陰河: '陰河直通九幽鬼王塚與洗煞池深處。' }),
  R('w-xianjie-huijie', 'jiuyou-king-crypt', '九幽域・九幽鬼王塚', 'jiuyou-bone-river', 'south', ['boss-room', 'indoor'],
    '灰界九幽域最凶險的鬼王古塚，九幽鬼王威鎮灰霧數十萬載。',
    'jiuyou-ghost-king', '九幽鬼王', 3780, 'male', '九幽域大羅鬼尊', ['boss'], 'blade',
    { 鬼王: '擅掘九幽帝塚者，必化作本王座下白骨！' }),
  R('w-xianjie-huijie', 'jiuyou-xisha-core', '九幽域・洗煞池核心秘窟', 'xisha-saint-hall', 'down', ['indoor'],
    '灰界洗煞本源湧出的核心暗窟，洗滌灰仙煞體威能駭人。',
    'jy-xisha-keeper', '洗煞核心守靈', 3740, 'male', '洗煞池本源守護魂', ['passive'], 'spells',
    { 洗煞池: '得洗煞本源滋養者，肉身堪比大羅金仙！' }),
  R('w-xianjie-huijie', 'xiuluo-inner-street', '修羅城・血霧內城街', 'xuedi-market', 'south', ['outdoor'],
    '血霧濃厚的修羅內城街道，三方勢力眼線潛伏暗處虎視眈眈。',
    'xl-street-broker', '修羅內城密探', 3450, 'male', '灰界情報販子', ['friendly'], 'spells',
    { 修羅城: '雙道祖封鎖全城風聲已洩，再不退往裂隙台便來不及了！' }),
  R('w-xianjie-huijie', 'xiuluo-guhuang-branch', '修羅城・骨皇分殿', 'xiuluo-outer-gate', 'west', ['indoor'],
    '灰界道祖骨皇設於修羅城內的暗黑分殿，白骨王座寒氣森然。',
    'xl-guhuang-envoy', '骨皇分殿監使', 3620, 'male', '骨皇座下大羅使', ['friendly'], 'spells',
    { 骨皇: '骨皇大人暗聯輪迴殿抗衡天庭，你等若同道便速往裂隙暗道。' }),
  R('w-xianjie-huijie', 'xiuluo-escape-tunnel', '修羅城・空間暗道', 'shengyu-secret-courtyard', 'south', ['indoor'],
    '石競妍秘密啟開的空間逃生暗道，盡頭隱通空間裂隙台。',
    'xl-tunnel-guard', '石家暗道護衛', 3490, 'male', '魔域石家精衛', ['friendly'], 'sword',
    { 暗道: '馮清水與陰丞全已殺至外城，快隨公主殿下前往裂隙台！' }),
  R('w-xianjie-huijie', 'xiuluo-dual-daozu-rift', '修羅城・雙道祖封天壁', 'xiuluo-space-rift-altar', 'south', ['outdoor'],
    '兩大天庭道祖法則交織而成的封天光壁，空間寸寸凍結碎裂。',
    'xl-daozu-echo', '封天道祖法則影', 3850, 'male', '水陰法則凝聚殘影', ['boss'], 'spells',
    { 封天: '雙道祖鎖城在此，唯待魔主虛影跨界撕裂虛空！' }),

  // w-xianjie-lunhui +7（20 → 27）：輪迴殿六道盤
  R('w-xianjie-lunhui', 'liudao-heaven-path', '六道盤・天道輪轉廊', 'liudao-pan-deep', 'west', ['indoor'],
    '金霞流轉的天道輪迴長廊，記錄無數大羅仙人轉世因果。',
    'lh-heaven-envoy', '天道引輪使者', 3960, 'male', '輪迴殿天道司使', ['friendly'], 'spells',
    { 天道: '六道輪迴盤分統六路因果，天道一脈最重劫運氣數。' }),
  R('w-xianjie-lunhui', 'liudao-asura-path', '六道盤・修羅戰道廳', 'liudao-heaven-path', 'north', ['indoor'],
    '血焰燃燒的修羅戰道大廳，戰意澎湃磨礪神魂殺伐。',
    'lh-asura-warden', '修羅道護法戰將', 3980, 'male', '輪迴殿修羅司將', ['passive'], 'blade',
    { 修羅道: '唯有在血火中淬鍊道心者，方可掌修羅戰威。' }),
  R('w-xianjie-lunhui', 'liudao-human-path', '六道盤・人道紅塵閣', 'liudao-pan-deep', 'east', ['safe', 'indoor'],
    '凡塵煙火投影浮現的人道靜閣，一念百世盡看紅塵滄桑。',
    'lh-human-keeper', '紅塵閣司緣使', 3920, 'female', '輪迴殿人道仙使', ['friendly'], 'spells',
    { 人道: '韓立道友昔年凡塵舊緣，皆在此閣鏡中隱現微光。' }),
  R('w-xianjie-lunhui', 'liudao-beast-path', '六道盤・畜生萬靈窟', 'liudao-human-path', 'south', ['indoor'],
    '萬獸虛影奔騰不息的幽深石窟，真靈輪迴之氣充盈。',
    'lh-beast-spirit', '萬靈輪迴護魂', 3940, 'male', '輪迴殿獸道守靈', ['passive'], 'unarmed',
    { 萬靈: '真靈血脈輪迴不滅，驚蟄法相正合此道真意。' }),
  R('w-xianjie-lunhui', 'liudao-hungry-path', '六道盤・餓鬼幽冥道', 'six-path-wheel-hall', 'west', ['indoor'],
    '灰暗枯寂的餓鬼輪迴幽道，吞噬萬般妄念與雜質。',
    'lh-hungry-warden', '幽冥渡鬼執事', 3950, 'male', '輪迴殿餓鬼司使', ['passive'], 'spells',
    { 幽冥道: '貪執不捨者，入此道永受飢渴之苦。' }),
  R('w-xianjie-lunhui', 'liudao-hell-path', '六道盤・地獄業火殿', 'liudao-hungry-path', 'south', ['indoor'],
    '暗紅業火翻騰的地獄輪迴殿，焚盡惡業因果不留半點餘燼。',
    'lh-hell-judge', '業火判官傀靈', 4010, 'male', '輪迴殿地獄判官', ['passive'], 'spells',
    { 業火: '縱是道祖之身，沾染無量業火亦須付出代價！' }),
  R('w-xianjie-lunhui', 'lunhui-lord-sanctum', '輪迴殿主秘殿', 'anti-tianting-tent', 'north', ['safe', 'indoor'],
    '反天庭最高首腦輪迴殿主之秘密大殿，戴著半邊面具氣息深不可測。',
    'lunhui-lord', '輪迴殿主', 4580, 'male', '輪迴殿無上道祖', ['friendly'], 'spells',
    { 天庭: '你與我本出同源，古或今霸佔時間本源海太久了，這一戰必須了結！', 輪迴: '六道輪迴盤已啟動，反天庭大軍隨時隨你直攻三十六重天。' }),

  // w-xianjie-zhongtu +7（41 → 48）：九元觀鎖天大陣與玄天葫蘆秘庫
  R('w-xianjie-zhongtu', 'suotian-east-eye', '鎖天大陣・青龍東陣眼', 'suotian-terrace', 'east', ['indoor'],
    '九元觀護宗絕陣鎖天大陣東方陣眼，青龍木靈陣光如柱衝天。',
    'zt-east-keeper', '青龍陣眼守將', 4020, 'male', '九元觀鎖天護法', ['passive'], 'sword',
    { 鎖天大陣: '四象陣眼互為犄角，不破陣眼難近九元道祖本尊！' }),
  R('w-xianjie-zhongtu', 'suotian-west-eye', '鎖天大陣・白虎西陣眼', 'suotian-terrace', 'west', ['indoor'],
    '西方白虎陣眼殺機如霜，庚金劍氣撕裂虛空。',
    'zt-west-keeper', '白虎陣眼守將', 4030, 'male', '九元觀庚金護法', ['passive'], 'blade',
    { 白虎陣眼: '敢犯九元觀鎖天陣者，先嚐吾白虎絕殺！' }),
  R('w-xianjie-zhongtu', 'suotian-south-eye', '鎖天大陣・朱雀南陣眼', 'suotian-terrace', 'south', ['indoor'],
    '南方朱雀陣眼火海翻湧，赤炎燒穿空間障壁。',
    'zt-south-keeper', '朱雀陣眼守將', 4040, 'male', '九元觀朱雀護法', ['passive'], 'spells',
    { 朱雀陣眼: '南離烈焰一旦引爆，半座中土仙城都將化為焦土！' }),
  R('w-xianjie-zhongtu', 'suotian-north-eye', '鎖天大陣・玄武北陣眼', 'suotian-terrace', 'north', ['indoor'],
    '北方玄武陣眼冰水凝壁，防護厚重如萬丈玄山。',
    'zt-north-keeper', '玄武陣眼守將', 4050, 'male', '九元觀玄武護法', ['passive'], 'unarmed',
    { 玄武陣眼: '水土合壁，任憑何等神通皆難動分毫！' }),
  R('w-xianjie-zhongtu', 'suotian-core-nexus', '鎖天大陣・中樞鎮天台', 'suotian-north-eye', 'up', ['boss-room', 'outdoor'],
    '鎖天大陣真正中樞高台，陣靈化身遮天蔽日鎮壓掌天瓶波動。',
    'suotian-array-spirit', '鎖天陣靈', 4150, 'male', '鎖天大陣本源陣靈', ['boss'], 'spells',
    { 陣靈: '鎖天陣不滅，掌天瓶休想離我九元觀半步！' }),
  R('w-xianjie-zhongtu', 'xuantian-hulu-ante', '玄天葫蘆秘庫前室', 'xuantian-hulu-vault', 'east', ['indoor'],
    '通往玄天葫蘆真正核心的密封前室，禁制符紋重重疊疊。',
    'zt-hulu-ante-guard', '秘庫前室仙衛', 4120, 'male', '九元觀核心守衛', ['passive'], 'sword',
    { 玄天葫蘆: '葫蘆之中自成天地，乃道祖費盡心血煉製的鎮觀至寶！' }),
  R('w-xianjie-zhongtu', 'xuantian-hulu-inner', '玄天葫蘆秘庫核心', 'xuantian-hulu-ante', 'east', ['boss-room', 'indoor'],
    '玄天葫蘆秘庫最深核心，守護仙傀目光如炬守衛絕世仙珍。',
    'xuantian-hulu-guardian', '玄天葫蘆守庫仙傀', 4220, 'male', '九元觀秘庫至強傀儡', ['boss'], 'unarmed',
    { 秘庫: '道祖禁令在此，擅入者神形俱滅！' }),

  // w-xianjie-tianting +8（24 → 32）：天庭多層神殿與時間本源海
  R('w-xianjie-tianting', 'tianting-layer-9', '天庭九重天・鎮仙金殿', 'lingxiao-step-2', 'up', ['indoor'],
    '天庭九重天巍峨金殿，仙兵森列俯瞰萬界飛昇通道。',
    'tt-l9-general', '九重天鎮殿仙將', 4160, 'male', '天庭九重天統帥', ['passive'], 'blade',
    { 天庭: '反天庭逆賊休想突破九重天關隘！' }),
  R('w-xianjie-tianting', 'tianting-layer-18', '天庭十八重天・法則碑林殿', 'tianting-layer-9', 'up', ['indoor'],
    '天庭十八重天矗立千座法則仙碑，天道威壓磅礴浩瀚。',
    'tt-l18-stele-keeper', '法則碑林護法仙官', 4240, 'male', '天庭十八重天執掌官', ['passive'], 'spells',
    { 法則: '三千大道唯時間、空間、輪迴三者執天庭牛耳！' }),
  R('w-xianjie-tianting', 'tianting-layer-27', '天庭二十七重天・道祖議政宮', 'tianting-layer-18', 'east', ['indoor'],
    '天庭眾道祖商討諸天劫數與鎮壓反叛的至高宮殿。',
    'tt-l27-minister', '天庭議政仙丞', 4320, 'male', '天庭重臣大羅金仙', ['passive'], 'spells',
    { 古或今: '天尊大人早已親往時間本源海，靜候最後一場清算。' }),
  R('w-xianjie-tianting', 'tianting-layer-34', '天庭三十四重天・混沌星河殿', 'tianting-thirtythird-heaven', 'up', ['outdoor'],
    '三十四重天星河倒流，混沌氣息瀰漫整個殿宇。',
    'tt-l34-star-warden', '星河殿道祖親衛', 4420, 'male', '天庭頂階護殿強者', ['passive'], 'sword',
    { 星河: '前方便是時間本源海，非斬三屍道祖難撐一時三刻！' }),
  R('w-xianjie-tianting', 'tianting-layer-35', '天庭三十五重天・光陰倒流廊', 'tianting-layer-34', 'up', ['outdoor'],
    '長廊之中時光倒流如水，每一步都伴隨萬年歲月震盪。',
    'tt-l35-time-guard', '光陰長廊護法影', 4500, 'male', '時間法則守廊尊影', ['passive'], 'spells',
    { 光陰: '踏過此廊便直達時間本源海，古或今與你只剩最後一戰！' }),
  R('w-xianjie-tianting', 'time-sea-shore', '時間本源海・歲月之岸', 'time-source-sea', 'east', ['outdoor'],
    '金輝滔天的時間本源海岸，浪濤每一次拍打皆是一段紀元興衰。',
    'tt-sea-envoy', '歲月之岸時間衛', 4520, 'male', '本源海道兵統領', ['passive'], 'spells',
    { 本源海: '掌天瓶本源與此海共生，勝負將定三界億萬載秩序！' }),
  R('w-xianjie-tianting', 'time-sea-vortex', '時間本源海・光陰漩渦眼', 'time-sea-shore', 'north', ['outdoor'],
    '時間法則匯聚成驚天漩渦，無數未來與過去的殘影於漩渦中閃滅。',
    'tt-vortex-echo', '光陰漩渦古念', 4560, 'male', '紀元輪迴殘影', ['boss'], 'spells',
    { 漩渦: '誰敢窺探時間終極，便永墜光陰漩渦之中！' }),
  R('w-xianjie-tianting', 'time-sea-guhuojin-throne', '時間本源海・古或今道祖王座', 'time-origin-finale', 'north', ['boss-room', 'outdoor'],
    '時間本源海至高王座，天庭之主古或今坐鎮於此，執掌三界最終命數。',
    'gu-huojin', '古或今', 4590, 'male', '天庭至尊・時間道祖', ['boss'], 'spells',
    { 掌天瓶: '輪迴與韓立皆是本座棋子，今天便在此海做個徹底了斷！', 時間: '時間本源只容一位主人，逆天者死！' },
    [{ item: 'w-xianjie-gear/zhangtian-ping-full', chance: 0.7 }, { item: 'w-xianjie-gear/liudao-lunhui-pan', chance: 0.5 }]),
]);

// ── 5) 補置在既有劇情房的關鍵 Boss（j2 / j3 / t4 戰鬥目標）──
export const V153_EXTRA_SPAWNS = Object.freeze([
  ['w-xianjie-jinyuan', 'jinyuan-south-gate', ['jiuyuan-raid-vanguard', '九元觀突襲先鋒', 2780, 'male', '九元觀突襲統領', ['boss'], 'sword',
    '奉九元觀密令突襲金源仙宮南門的精銳先鋒統領。', { 金源: '今日便破你金源護山大陣！' }, []]],
  ['w-xianjie-jinyuan', 'jinyuan-mountain-road', ['jiuyuan-intercept-elder', '九元截殺長老', 2820, 'male', '九元觀攔截長老', ['boss'], 'spells',
    '於金源山道設伏攔截赤夢與護送一行人的九元觀長老。', { 赤夢: '金源餘孽，一個也別想逃走！' }, []]],
  ['w-xianjie-taisui', 'taisui-core-vault', ['taisui-vault-golem', '太歲鎮庫古傀', 3460, 'male', '太歲核心寶庫守主', ['boss'], 'unarmed',
    '太歲仙府最後一層核心寶庫的上古鎮庫巨傀，銅軀堅不可摧。', { 寶庫: '未過本傀鐵拳，休想取走玄冥甲與仙傀核心！' }, []]],
]);

// ── 6) 新增 6 條深層原著劇情線（要求真實 ask + kill）──
export const V153_CANON_QUESTS = Object.freeze([
  {
    id: 'rj-xuese-seven-sects', plane: 'renjie', title: '血色禁地七派試煉線',
    rooms: ['w-renjie-yueguo/xuese-huangfeng-trail', 'w-renjie-yueguo/xuese-tianque-ambush'],
    asks: [{ key: 'ask-song', npc: 'w-renjie-yueguo/xuese-song-sister', topic: '黃楓谷|禁地|路線', label: '向黃楓禁地女修宋師妹打聽七派路線' }],
    kills: ['w-renjie-yueguo/lu-mingyuan', 'w-renjie-yueguo/feng-yue'],
    reward: { exp: 12000, gold: 8000, items: ['common/zhuji-dan'] },
    desc: '於血色禁地問明七派路線 → 反殺陸鳴遠與封岳奪得築基靈藥。',
  },
  {
    id: 'rj-xutian-five-passes', plane: 'renjie', title: '虛天殿五關奪鼎線',
    rooms: ['w-renjie-waixinghai/xutian-first-pass-gate', 'w-renjie-waixinghai/xutian-ghost-mist-abyss', 'w-renjie-waixinghai/xutian-altar-crack'],
    asks: [{ key: 'ask-manhuzi-aide', npc: 'w-renjie-waixinghai/xutian-manhuzi-aide', topic: '虛天殿|第一關|蠻鬍子', label: '向托天魔護法石統領打聽虛天殿五關' }],
    kills: ['w-renjie-waixinghai/xutian-ghost-king', 'w-renjie-waixinghai/xutian-ding-guardian'],
    reward: { exp: 48000, gold: 32000, items: ['renjie/xutian-ding-shard'] },
    desc: '詢問虛天殿五關情報 → 斬鬼霧陰魂王與虛天護鼎古靈。',
  },
  {
    id: 'lj-diyuan-seven-layers', plane: 'lingjie', title: '地淵七層逐層清剿線',
    rooms: ['w-lingjie-diyuan/diyuan-l1-sentry-post', 'w-lingjie-diyuan/diyuan-l4-xuanyin-hall', 'w-lingjie-diyuan/diyuan-l7-deep-throne'],
    asks: [{ key: 'ask-l1-officer', npc: 'w-lingjie-diyuan/diyuan-l1-officer', topic: '巡查|地淵|七層', label: '向青冥衛一層哨長確認地淵七層軍情' }],
    kills: ['w-lingjie-diyuan/xuanyin-diyuan-laomo', 'w-lingjie-diyuan/diyuan-l6-blood-yaoshuai', 'w-lingjie-diyuan/diyuan-l7-minghe-zun'],
    reward: { exp: 320000, gold: 180000, items: [] },
    desc: '問詢地淵一層哨長 → 逐層擊敗玄陰老魔、血妖帥與冥河妖尊。',
  },
  {
    id: 'lj-manhuang-qihan-wuzi', plane: 'lingjie', title: '蠻荒極寒滋養五子魔線',
    rooms: ['w-lingjie-wilds/manhuang-qihan-chasm', 'w-lingjie-wilds/manhuang-qihan-core'],
    asks: [{ key: 'ask-ice-elder', npc: 'w-lingjie-wilds/manhuang-ice-spirit-elder', topic: '五色冰焰|天地奇寒|滋養', label: '向玄冰古陣殘靈請教天地奇寒融入五色寒焰之法' }],
    kills: ['w-lingjie-wilds/manhuang-qihan-spirit'],
    reward: { exp: 350000, gold: 200000, items: ['w-lingjie-canon/manhuang-qihan'] },
    desc: '深入蠻荒天地奇寒淵斬蠻荒玄冰奇靈 → 向古陣殘靈請教滋養五子魔與煉化五色冰焰法寶之法。',
  },
  {
    id: 'lj-majie-three-ancestors', plane: 'lingjie', title: '魔劫戰場三大始祖對壘線',
    rooms: ['w-lingjie-mojie/majie-allied-wall', 'w-lingjie-mojie/yuanyan-three-headed-lair', 'w-lingjie-mojie/liuji-demon-throne'],
    asks: [{ key: 'ask-wall-general', npc: 'w-lingjie-mojie/mj-wall-general', topic: '魔劫戰場|三大始祖|聯軍', label: '向聯軍鎮城副帥打聽魔劫戰況' }],
    kills: ['w-lingjie-mojie/mj-xueran-vanguard', 'w-lingjie-mojie/three-headed-demon-jiao', 'w-lingjie-mojie/liuji-ancestor-avatar'],
    reward: { exp: 520000, gold: 320000, items: [] },
    desc: '於聯軍城牆確認軍情 → 破血燃先鋒、三首魔蛟王與六極始祖化身。',
  },
  {
    id: 'xj-zhenyan-tianting-finale', plane: 'xianjie', title: '真言五經・鎖天陣・時間本源海終局線',
    rooms: ['w-xianjie-manhuang/zhenyan-wuxing-core', 'w-xianjie-lunhui/lunhui-lord-sanctum', 'w-xianjie-zhongtu/suotian-core-nexus', 'w-xianjie-tianting/time-sea-guhuojin-throne'],
    asks: [{ key: 'ask-lunhui-lord', npc: 'w-xianjie-lunhui/lunhui-lord', topic: '天庭|輪迴|古或今', label: '向輪迴殿主請教反天庭終局之策' }],
    kills: ['w-xianjie-manhuang/zhenyan-wuxing-warden', 'w-xianjie-zhongtu/suotian-array-spirit', 'w-xianjie-tianting/gu-huojin'],
    reward: { exp: 2000000, gold: 1200000, items: ['w-xianjie-gear/zhangtian-ping-full'] },
    desc: '破真言門五經陣靈 → 會見輪迴殿主定策 → 毀鎖天陣靈 → 於時間本源海決戰古或今。',
  },
]);

function matchTopic(topic, spec) {
  const t = String(topic || '').trim().toLowerCase();
  if (!t) return false;
  return String(spec || '').split('|').some((k) => {
    const kl = k.trim().toLowerCase();
    return kl && (kl === t || t.includes(kl) || kl.includes(t));
  });
}

function makeNpcProto(plane, zoneId, roomName, tuple, usedLaiLi) {
  const [key, npcName, level, gender, title, nFlags, skillHint] = tuple;
  const hasDesc = tuple.length >= 10 && typeof tuple[7] === 'string';
  const descText = hasDesc ? tuple[7] : `${npcName}，${title}，坐鎮${roomName}。`;
  const asks = hasDesc ? tuple[8] : tuple[7];
  const extraDrops = hasDesc ? tuple[9] : tuple[8];
  const npcId = `${zoneId}/${key}`;
  const skillLv = Math.max(10, Math.round(level));
  const cat = skillHint || 'spells';
  const drops = mkGearDrops(plane, skillLv, Array.isArray(extraDrops) ? extraDrops : []);
  let laiLi = `${npcName}，${title}，長駐於${roomName}。`;
  if (usedLaiLi.has(laiLi)) laiLi = `${npcName}（${key}），${title}，坐鎮${roomName}。`;
  usedLaiLi.add(laiLi);
  const askMap = { 來歷: laiLi };
  for (const [k, v] of Object.entries(asks || {})) askMap[k] = v;
  const movePool = cat === 'sword'
    ? ['$N長劍微鳴，一道凜冽劍芒破空直刺$n的$l！', '$N劍勢如虹，千道劍影封鎖$n退路！']
    : cat === 'blade'
      ? ['$N重刃橫掃，狂暴鋒芒直斬$n的$l！', '$N刀光如電，森寒刃氣席捲周身逼向$n！']
      : cat === 'unarmed'
        ? ['$N氣血轟鳴，剛猛拳罡直搗$n的$l！', '$N身形驟近，渾厚掌力震盪虛空壓向$n！']
        : ['$N法訣急變，耀眼秘術化作流光擊向$n的$l！', '$N催動本源法力，煌煌寶光籠罩四方鎮向$n！'];
  return {
    id: npcId, zone: zoneId, kind: 'npc', name: npcName, title,
    ids: [npcName, key, title],
    gender, level: skillLv, flags: [...nFlags],
    ...(nFlags.includes('boss') ? { rank: 'boss' } : {}),
    ...(plane === 'renjie' ? { _renjie: true } : plane === 'xianjie' ? { _xianjie: true } : { _lingjie: true }),
    skills: { [cat]: skillLv, force: skillLv, dodge: Math.max(10, Math.round(skillLv * 0.9)), parry: Math.max(10, Math.round(skillLv * 0.9)) },
    enable: { [cat]: cat, force: 'force', parry: cat },
    ask: askMap,
    attackMsgs: movePool,
    parryMsgs: [`$n袖袍一振，清光流轉卸開了$N的來勢。`],
    abilities: [`${cat}_strike`],
    desc: descText,
    drops,
  };
}

export function ensureV153QuestState(p) {
  if (!p) return null;
  p.quests ||= { active: null, done: [], lines: {}, linesDone: [], sects: {} };
  p.quests.v153 ||= {};
  return p.quests.v153;
}

export function checkV153QuestProgress(w, p, kind, refId, topic = '') {
  if (!p?.isPlayer || !w) return false;
  const state = ensureV153QuestState(p);
  let matchedAsk = false;
  for (const q of V153_CANON_QUESTS) {
    const rec = (state[q.id] ||= { rooms: [], asks: [], kills: [], done: false });
    if (rec.done) continue;
    let changed = false;
    if (kind === 'enter' && q.rooms.includes(refId) && !rec.rooms.includes(refId)) {
      rec.rooms.push(refId);
      changed = true;
    }
    if (kind === 'ask') {
      for (const a of q.asks || []) {
        if (rec.asks.includes(a.key)) continue;
        if (a.npc === refId && matchTopic(topic, a.topic)) {
          rec.asks.push(a.key);
          p.tell?.(`{HIC}【原著劇情・${q.title}】已詢問「${a.label}」。{NOR}\n`);
          changed = true;
          matchedAsk = true;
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
      p.quests.linesDone ||= [];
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
      p.tell?.(`{HIY}【原著劇情達成】${q.title}！獲修為 ${q.reward.exp}、靈石 ${q.reward.gold}${got.length ? `、獎勵：${got.join('、')}` : ''}。{NOR}\n`);
      w.d?.ui?.push?.(p, 'quest');
      w.d?.ui?.push?.(p, 'inv');
    }
  }
  return matchedAsk;
}

export function applyV153Canon(w, existingNpcNames = new Set()) {
  const stats = { roomsAdded: 0, npcsAdded: 0, itemsAdded: 0, questsRegistered: V153_CANON_QUESTS.length };
  const usedLaiLi = new Set();
  for (const pr of w.protos.values()) {
    if (pr.kind === 'npc' && pr.ask?.來歷) usedLaiLi.add(pr.ask.來歷);
  }
  // 1) 註冊奇物
  for (const item of V153_CANON_ITEMS) {
    if (!w.protos.has(item.id)) {
      w.protos.set(item.id, { ...item });
      if (w.content?.items && !w.content.items[item.id]) w.content.items[item.id] = { ...item };
      stats.itemsAdded++;
    }
  }
  // 2) 建立 257 間新房與 NPC（人 +58、靈 +90、仙 +109）
  const allRooms = [...V153_RENJIE_ROOMS, ...V153_LINGJIE_ROOMS, ...V153_XIANJIE_ROOMS];
  const topo = { total: 0, exitLinked: 0, portalLinked: 0, anchorFallbacks: 0, verticalDrifts: 0, portalPairs: [] };
  w._v153Topology = topo;
  stats.topology = topo;
  for (const [zoneId, localId, name, anchorLocal, dir, flags, desc, nk, nn, lv, g, title, nf, cat, askObj, extraDrops] of allRooms) {
    const zone = w.zones.get(zoneId);
    if (!zone) continue;
    const fullId = `${zoneId}/${localId}`;
    if (w.rooms.has(fullId)) continue;
    // 嚴格鎖定原定錨點：絕不跳掛他房或降級成 up/down 垂直出口，不足時改以雙向區內 portals（秘徑／陣台）連接。
    const anchor = w.room(`${zoneId}/${anchorLocal}`);
    if (!anchor) continue;
    const isVerticalWant = dir === 'up' || dir === 'down';
    let freeDir = null;
    if (!PROTECTED_ANCHORS.has(anchor.id)) {
      if (isVerticalWant) {
        freeDir = !anchor.exits?.[dir] ? dir : null;
      } else {
        const flatDirs = [...new Set([dir, 'east', 'west', 'north', 'south'])];
        freeDir = flatDirs.find((d) => !anchor.exits?.[d]) || null;
      }
    }
    const plane = zoneId.startsWith('w-xianjie-') ? 'xianjie' : zoneId.startsWith('w-lingjie-') ? 'lingjie' : 'renjie';
    const auraFlag = plane === 'xianjie' ? 'xian_qi' : plane === 'lingjie' ? 'spirit_rich' : 'mortal_thin';
    const roomFlags = [...new Set([...flags, auraFlag, ...(plane === 'xianjie' ? ['spirit_rich'] : [])])];
    const room = new Room(w, { id: fullId, zone: zoneId, name, flags: roomFlags, exits: {}, spawns: [], desc });
    room.aura = zone.aura || auraFlag;
    const baseZ = Number.isFinite(anchor.z) ? anchor.z : 0;
    if (freeDir) {
      const opp = OPP_DIR[freeDir] || 'west';
      room.exits[opp] = anchor.id;
      anchor.exits[freeDir] = room.id;
      room.z = zoneId === 'w-lingjie-guanghan' ? 1 : (freeDir === 'up' ? baseZ + 1 : freeDir === 'down' ? baseZ - 1 : baseZ);
      topo.exitLinked++;
    } else {
      anchor.portals ||= [];
      room.portals ||= [];
      const kindLabel = isVerticalWant ? '陣台' : '秘徑';
      if (!anchor.portals.some((po) => po.to === room.id)) {
        anchor.portals.push({
          to: room.id,
          label: `${kindLabel}：前往【${room.name}】`,
          intraZone: true,
          aliases: [room.name, localId],
        });
      }
      if (!room.portals.some((po) => po.to === anchor.id)) {
        room.portals.push({
          to: anchor.id,
          label: `${kindLabel}：返回【${anchor.name}】`,
          intraZone: true,
          aliases: [anchor.name, anchorLocal],
        });
      }
      anchor.flags.add('teleport');
      room.flags.add('teleport');
      room.z = zoneId === 'w-lingjie-guanghan' ? 1 : (isVerticalWant ? (dir === 'up' ? baseZ + 1 : baseZ - 1) : baseZ);
      topo.portalLinked++;
      topo.portalPairs.push([anchor.id, room.id, dir]);
    }
    w.rooms.set(fullId, room);
    zone.rooms.push(room);
    stats.roomsAdded++;
    topo.total++;

    // 確保 NPC 名稱零撞名
    let npcName = nn;
    if (existingNpcNames.has(npcName)) npcName = `${nn}・${name.slice(0, 2)}`;
    const npcId = `${zoneId}/${nk}`;
    if (!w.protos.has(npcId)) {
      const proto = makeNpcProto(plane, zoneId, name, [nk, npcName, lv, g, title, nf, cat, askObj, extraDrops], usedLaiLi);
      w.protos.set(npcId, proto);
      room.spawns.push({ id: npcId, npc: nk, max: 1, kind: 'npc' });
      const live = w.clone(npcId);
      live.home = room.id;
      live.drops = proto.drops.map((d) => ({ ...d }));
      live.moveTo(room);
      existingNpcNames.add(npcName);
      stats.npcsAdded++;
    }
  }
  // 3) 補置劇情戰鬥 Boss 到既有房間（j2, j3, t4）
  for (const [zoneId, roomLocal, tuple] of V153_EXTRA_SPAWNS) {
    const room = w.room(`${zoneId}/${roomLocal}`);
    if (!room) continue;
    const [nk, nn] = tuple;
    const npcId = `${zoneId}/${nk}`;
    if (w.protos.has(npcId)) continue;
    const proto = makeNpcProto('xianjie', zoneId, room.name, tuple, usedLaiLi);
    w.protos.set(npcId, proto);
    room.spawns.push({ id: npcId, npc: nk, max: 1, kind: 'npc' });
    const live = w.clone(npcId);
    live.home = room.id;
    live.drops = proto.drops.map((d) => ({ ...d }));
    live.moveTo(room);
    existingNpcNames.add(nn);
    stats.npcsAdded++;
  }
  // 4) 補掛蠻荒天地奇寒備援掉落於玄武冰淵守衛
  const xw = w.protos.get('w-lingjie-wilds/xuanwu-ice-guardian');
  if (xw) {
    xw.drops ||= [];
    if (!xw.drops.some((d) => d.item === 'w-lingjie-canon/manhuang-qihan')) {
      xw.drops.push({ item: 'w-lingjie-canon/manhuang-qihan', chance: 0.35 });
    }
    for (const l of w.livings.values()) {
      if (l.protoId === xw.id) l.drops = xw.drops.map((d) => ({ ...d }));
    }
  }
  // 5) 豐富既有劇情關鍵 NPC 對話（供任務 ask 觸發）
  const extraAsks = [
    ['w-xianjie-linghuan/xian-baizao-xj-master', { 靈寰: '這裡是靈寰界落魄山谷，往東落魄古道多劫修，須小心應對。', 甦醒: '飛昇後仙體初凝，先熟習青竹蜂雲劍與掌天瓶，再去冷焰宗尋《小北斗星元功》。' }],
    ['w-xianjie-linghuan/lengyan-jieyin-zhishi', { 冷焰宗: '冷焰宗傳承自靈寰古老星元道脈，老祖正於靜室參悟星力。' }],
    ['w-xianjie-heifeng/v126-hongyue-market', { 公輸鴻: '公輸鴻盤踞紅月島古堡，與無常盟及北寒各方都有牽扯，切莫輕敵！', 紅月島: '紅月島暗市後方就是古修遺洞與公輸鴻堡，無常盟高人正籌劃圍剿。' }],
    ['w-xianjie-taisui/v126-taisui-outer-square', { 太歲府: '太歲仙府現世在即，十八層古廟與不老泉秘殿暗藏殺機，先去坊市找掌櫃問詳細！', 不老泉: '不老泉據說能延壽駐顏，引得無數金仙大羅齊聚太歲府外。' }],
    ['w-xianjie-jinyuan/v126-pusayan-banquet-hall', { 菩薩宴: '宮主東方白設宴迎候四方道友，通天劍派與赤夢聖女皆在席中；但暗地裡九元觀恐有異動。', 金源: '金源仙宮以金系劍陣立宗，小金源秘境乃本宮根基。' }],
    ['w-xianjie-jinyuan/v126-jinyuan-palace-ruins', { 廢墟: '昔日輝煌的金源仙宮已成焦土，唯有殘樑間仍留一柄遺留仙劍靜待傳人。', 復仇: '赤夢聖女誓報滅門血仇，此刻正在秘殿廢墟中重鑄劍心。' }],
    ['w-xianjie-jinyuan/chimeng', { 突圍: '東方宮主燃盡本源斷後，快護送我沿金源山道殺出重圍！', 復仇: '此仇不共戴天，待我重鑄劍心定與九元觀清算到底！' }],
    ['w-xianjie-zhongtu/miaofa-xianzun', { 化解: '金源之變各為其主，如今大劫當前，吾願與道友放下舊怨、同守大道。' }],
    ['w-renjie-jingzhou/mo-caihuan', { 墨居仁: '父親近年性情大變，神手谷密室裡藏著見不得光的勾當……韓大哥千萬小心！' }],
    ['w-renjie-yueguo/duobao-nv', { 禁地: '血色禁地中心環形山靈藥最多，只是有二級墨蛟守護，還有陸鳴遠等心懷不軌之人。' }],
    ['w-renjie-waixinghai/qingyi-jushi', { 冰火道: '虛天殿過鬼霧之後便是冰火兩重天，務必備齊護體寶物再強闖內殿拉鼎！' }],
    ['w-renjie-waixinghai/wen-furen', { 魔道: '天南魔道六宗蠢蠢欲動，鬼靈門更是暗中派遣死士潛入前哨血陣坪。' }],
    ['w-renjie-dajin/xiang-zhili', { 昆吾山: '鎮魔塔九層封印將破，元剎聖祖分魂蠢蠢欲動，飛昇靈界的裂隙便在昆吾深處！' }],
  ];
  for (const [id, map] of extraAsks) {
    const pr = w.protos.get(id);
    if (!pr) continue;
    pr.ask = { ...(pr.ask || {}), ...map };
    for (const l of w.livings.values()) {
      if (l.protoId === id) l.ask = { ...(l.ask || {}), ...map };
    }
  }
  // 6) 註冊 v153 劇情追蹤器與戰鬥擊殺鉤子
  w.d.v153Quests = {
    list: V153_CANON_QUESTS,
    ensure: ensureV153QuestState,
    check: (p, kind, ref, topic) => checkV153QuestProgress(w, p, kind, ref, topic),
    onAsk: (p, npc, topic) => checkV153QuestProgress(w, p, 'ask', npc?.protoId || npc?.id, topic),
  };
  if (w.d?.combat && !w.d.combat._v153KillWrapped) {
    const origReward = w.d.combat.reward;
    if (typeof origReward === 'function') {
      w.d.combat.reward = function v153KillWrap(victim, ...args) {
        const res = origReward.call(this, victim, ...args);
        try {
          const pid = victim?.protoId || victim?.proto?.id;
          if (pid) {
            for (const p of w.players.values()) {
              if (p.room?.() === victim?.room?.() || victim?.killers?.has?.(p) || victim?.dmgBy?.has?.(p.id)) {
                checkV153QuestProgress(w, p, 'kill', pid);
              }
            }
          }
        } catch (err) { swallow('sanjie-v153-canon.killHook', err); }
        return res;
      };
      w.d.combat._v153KillWrapped = true;
    }
  }
  return stats;
}
