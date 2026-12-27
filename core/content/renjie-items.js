import { RENJIE_ARTS, RENJIE_SECT_FORCE } from './renjie-arts.js';

const mk = (key, name, desc, extra = {}) => ({
  id: `renjie/${key}`, key, name, desc, kind: 'item', zone: 'renjie',
  type: extra.type || 'misc', unit: extra.unit || '件', weight: extra.weight ?? 1,
  value: extra.value || 800000, ids: [name, key, ...(extra.aliases || [])], ...extra,
});
const weapon = (key, name, skill, damage, desc, extra = {}) => mk(key, name, desc, {
  type: 'weapon', unit: '柄', weight: 4, value: extra.value || 1200000, weapon: { skill, damage }, ...extra,
});
const manual = (key, name, skill, desc, extra = {}) => mk(key, name, desc, {
  type: 'book', unit: '冊', value: extra.value || 400000, book: { skill, max: 1110 }, ...extra,
});
const pill = (key, name, desc, extra = {}) => mk(key, name, desc, { type: 'pill', unit: '顆', value: extra.value || 200000, ...extra });

// v130 人界 25 派師承秘笈＋信物：每派 1 秘笈（book.skill＝本派鎮派內功）＋1 信物（misc，含「信物／令／牌／印／符」）。
// 皆由 installRenjieItems() 註冊進 world.protos；sect 索引經師尊 drops 與 book.skill 家族歸戶讀得到。
const RENJIE_SECT_TOKENS = [
  ['rj-qixuan', '七玄門', '玄鐵令牌', '七玄門門主令牌，玄鐵鑄身、正面刻「七玄」二字。'],
  ['rj-huangfeng', '黃楓谷', '青楓玉牌', '黃楓谷弟子玉牌，青楓紋樣、靈氣溫潤。'],
  ['rj-yanyue', '掩月宗', '月華玉符', '掩月宗月華玉符，月光下隱現素女輪迴紋。'],
  ['rj-lingshou', '靈獸山', '御獸靈牌', '靈獸山馭獸靈牌，牌面刻百獸朝山圖。'],
  ['rj-luoyun', '落雲宗', '落雲玉印', '落雲宗掌門玉印，印鈕為層雲托劍。'],
  ['rj-huayi', '化意門', '化意玉牌', '化意門玉牌，牌面靈紋圓融，隱現化意歸元之道。'],
  ['rj-gujian', '古劍門', '古劍令', '古劍門古劍令，令牌如一柄小劍、古意盎然。'],
  ['rj-hehuan', '合歡宗', '合歡玉牌', '合歡宗玉牌，牌面紅粉流轉、暗藏銷魂紋。'],
  ['rj-guiling', '鬼靈門', '百鬼陰令', '鬼靈門百鬼陰令，陰氣森森、隱聞鬼哭。'],
  ['rj-moyan', '魔焰門', '魔焰火印', '魔焰門火印，印心一點赤魔烈焰不熄。'],
  ['rj-yuling', '御靈宗', '萬獸令', '御靈宗萬獸令，令下百蟲萬獸聽命。'],
  ['rj-taizhen', '太真門', '純陽令', '天南太真門純陽令，令牌溫熱如抱暖陽。'],
  ['rj-taiyi-mortal', '太一門', '太清令', '大晉太一門太清令，令牌清氣繚繞如太清道韻。'],
  ['rj-tiandao', '天道盟', '正道法印', '天道盟正道法印，印文「浩然正氣、正道長存」。'],
  ['rj-baishou', '百巧院', '天工巧令', '百巧院天工巧令，令身機括暗藏、可拆可合。'],
  ['rj-tianxing', '天星宮', '星紋令牌', '天星宮星紋令牌，牌上星圖隨靈氣流轉。'],
  ['rj-nixing', '逆星盟', '逆星魔印', '逆星盟逆星魔印，印面星辰倒懸、魔氣隱現。'],
  ['rj-miaoyin', '妙音門', '妙音玉符', '妙音門妙音玉符，觸之似有琴音繞耳。'],
  ['rj-yinluo', '陰羅宗', '陰羅屍印', '陰羅宗陰羅屍印，印鈕為小骷髏、陰寒刺骨。'],
  ['rj-xiaoji', '小極宮', '玄冰令', '小極宮玄冰令，通體玄冰、寒氣不散。'],
  ['rj-dayan', '大衍宗', '千機令牌', '大衍宗千機令牌，牌內藏微型傀儡機括。'],
  ['rj-dajin-tianmo', '大晉天魔宗', '天魔血印', '天魔宗天魔血印，印心一滴魔血凝而不散。'],
  ['rj-mulan', '慕蘭法士部族', '聖禽玉符', '慕蘭法士部族聖禽玉符，符面雕聖禽展翼。'],
  ['rj-jiyin', '極陰島', '玄骨陰令', '極陰島玄骨陰令，骨質令牌、陰氣繚繞。'],
  ['rj-liefeng', '裂風妖島', '裂風羽牌', '裂風妖島裂風羽牌，牌上嵌一枚妖禽翎羽。'],
  ['rj-fujia', '越國付家', '元武血牌', '越國付家元武血牌，牌面血紋如生。'],
];
const SECT_ITEMS = RENJIE_SECT_TOKENS.flatMap(([sid, sname, tokenLabel, tokenDesc]) => {
  const forceId = RENJIE_SECT_FORCE[sid];
  const forceName = RENJIE_ARTS[forceId]?.name || '鎮派內功';
  return [
    manual(`${sid}-manual`, `《${forceName}》${sname}鎮派秘笈`, forceId,
      `${sname}鎮派內功《${forceName}》全本秘笈（師門貢獻 12 點可向本派師父兌換）：記載本派內功心法與運功口訣，修習後可激發鎮派內功。`,
      { value: 8000000, sect: sid, aliases: [forceName, `${sname}秘笈`] }),
    mk(`${sid}-token`, `${sname}信物・${tokenLabel}`,
      `${sname}掌門信物「${tokenLabel}」：${tokenDesc}師門貢獻 8 點可向本派師父兌換，出示信物即為本派真傳之證。`,
      { token: sid, sect: sid, value: 3200000, aliases: [tokenLabel, `${sname}信物`, ...(sid === 'rj-huayi' ? ['毒瘴令牌'] : [])] }),
  ];
});

export const RENJIE_ITEMS = Object.freeze([
  manual('dianfeng-peiyuan-gong-yujian', '《顛鳳培元功》玉簡', 'rj-dianfeng-peiyuan-gong', '雙修總綱（L20+）：合歡宗秘傳陰陽互濟心法，將隨行女修功力按 6%→35%（練氣／築基／金丹／元嬰／化神五重）實時反哺主角，並解鎖顛鳳合擊技與芥子空間；嘉元城墨府、太南谷口與燕家堡外圍皆有零星流出，太南小會坊市的玉簡掮客・老七亦可事件換取。', { value: 30000000, aliases: ['顛鳳培元功', 'dianfeng-peiyuan-gong'] }),
  mk('xutian-ding', '虛天鼎', '通天靈寶（L600）：人界攻防第一至寶，可噴吐乾藍冰焰、鎮壓古魔分魂。', { tier: 'immortal', treasure: true, value: 60000000 }),
  mk('qianlan-bingyan', '乾藍冰焰火種', '至陰至寒本源火種（虛天殿）：可直接煉化元嬰神魂，凍結敵方靈力回復；五色寒焰第一焰。', { flameKey: 'qianlan', coldFlame: true, value: 18000000 }),
  mk('qingzhu-fengyun-jian', '青竹蜂雲劍（72 口）', '本命飛劍（L459+）：附帶辟邪神雷，對魔道、陰魂與元剎分魂傷害 +40%。', { tier: 'immortal', treasure: true, value: 36000000 }),
  mk('fenglei-chi', '風雷翅', '人界第一遁寶（L680）：閃避率 +25%、必定先手，可撕裂空間裂縫脫戰。', { tier: 'fantian', treasure: true, value: 30000000 }),
  mk('baling-chi', '八靈尺', '昆吾靈寶（L880）：召喚八靈幻影鎮壓目標，破除元剎分魂魔罩的關鍵。', { tier: 'fantian', treasure: true, value: 28000000 }),
  mk('zhangtian-ping', '掌天瓶', '神秘至寶：每日凝聚綠液催熟百年／千年靈藥，內蘊時間本源。', { tier: 'immortal', treasure: true, value: 90000000 }),
  mk('xuanyin-lianji-juan', '玄陰煉屍秘卷', '亂星海玄骨上人煉屍秘卷：搭配煞妖丹可將曲魂強化為玄骨煞妖曲魂。', { value: 16000000 }),
  mk('tiandushi-tupu', '《天都屍》煉製圖譜', '極陰島秘傳煉屍圖譜（自極陰祖師掉落）：不是技能書；持有後可使用 deploy <1-3> 天都屍 部署天都屍傀儡出戰。', { puppetTome: { unit: 'tiandushi', entity: true }, tome: { kind: 'deploy', unit: 'tiandushi' }, value: 38000000, aliases: ['天都屍圖譜', '天都屍煉製圖譜', '天都屍'] }),
  mk('shayao-dan', '煞妖丹', '玄骨上人以古魔煞氣煉成的妖丹，曲魂強化第三階必備。', { value: 12000000, unit: '顆' }),
  mk('wuzi-tongxin-mo', '五子同心魔', '操控類魔寶（自大晉陰羅宗乾老魔奪得）：五魔合擊、破神識；集五色寒焰可升級五色寒焰魔陣。', { value: 45000000 }),
  mk('yuanci-shenshan', '元磁神山', '星宮古寶（L850）：五行法術減傷 +30%、阻斷雷電、克制影族與五行法寶；元合五極山第一山基底。', { treasure: true, value: 40000000 }),
  mk('shengqin-yufu', '慕蘭聖禽玉符', '慕蘭聖女樂上師劇情獎勵：強化與樂上師雙修反哺，對法士／妖族法抗 +18%。', { value: 12000000, unit: '面' }),
  mk('jinfuzi-mu-ren', '金蚨子母刃', '古寶（築基～元嬰過渡）：子母雙刃環繞偷襲。', { value: 3600000 }),
  mk('zhuque-huan', '朱雀環', '古寶：離火焚魔、掩月宗法陣核心器物。', { value: 4200000 }),
  mk('xuanyin-jushou-fan', '玄陰聚獸幡', '魔道古寶：聚獸成軍，群戰增幅。', { value: 5200000 }),
  mk('liudao-moyin', '六道魔印', '逆星盟六道極聖魔寶：封印與鎮壓。', { value: 9000000 }),
  mk('xueyu-zhizhu-luan', '血玉蜘蛛卵', '靈寵契約道具（亂星海拍賣）：孵化血玉蜘蛛（雙蛛），虛天殿拉取虛天鼎必備。', { petEgg: 'xueyu-zhizhu', value: 8000000 }),
  mk('liuyi-shuangwugong-luan', '六翼霜蚣卵', '靈寵契約道具（北極冰原／小極宮）：孵化六翼霜蚣，絕世極冰靈蟲。', { petEgg: 'shuangwugong', value: 12000000 }),
  manual('qingyuan-jianjue-yujian', '《青元劍訣》玉簡', 'qingyuan-jianjue', '黃楓谷《青元劍訣》基礎三轉重元劍法。', {}),
  manual('dayan-jue-yujian', '《大衍決》玉簡', 'dayan-jue', '大衍神君神識分神與傀儡操控秘術。', {}),
  manual('sunv-lunhui-gong-yujian', '《素女輪迴功》玉簡', 'rj-sunv-lunhui-gong', '掩月宗南宮婉雙修共鳴心法（與《顛鳳》共鳴功力反哺 ×1.3）。', {}),
  manual('xuanyin-jing-yujian', '《玄陰經》玉簡', 'rj-xuanyin-jing', '玄骨上人煉屍秘典。', {}),
  manual('tuotian-mogong-yujian', '《托天魔功》玉簡', 'rj-tuotian-mogong', '上古魔界托天魔祖所傳煉體神通殘篇，流傳於大晉天魔宗／魔陀山一脈。', {}),
  pill('zhuji-dan', '築基丹', '以血色禁地靈藥煉成的築基丹（破境丹藥）。', {}),
  mk('mojiao-neidan', '墨蛟內丹', '血色禁地墨蛟內丹，築基丹主材。', { value: 5000000 }),
  mk('xuanyin-guihuo', '玄陰鬼火', '玄骨上人本命鬼火，強化曲魂第三階素材。', { value: 6000000 }),
  mk('taiyang-jinghuo-fragment', '太陽精火（一縷）', '精炎火鳥仙界化形素材之一（可與人界太陽精火本源呼應）。', { value: 20000000 }),
  mk('canjian-qingyuan', '青元劍訣殘頁', '黃楓谷舊藏劍訣殘頁。', { value: 1200000 }),
  mk('canjian-dafan', '大衍決殘頁', '大衍神君手書殘頁。', { value: 1800000 }),
  mk('xueyu-lingsi', '血玉寒絲', '血玉蜘蛛所吐寒絲，破禁定身 Boss 之用。', { value: 1600000 }),

  mk('fengli-bingyan', '風離冰焰', '青白寒焰：結合罡風與寒氣，附帶風刃裂甲穿透；得自小極宮白夢馨（L810）。', { flameKey: 'fengli', coldFlame: true, value: 18000000 }),
  mk('heishui-bingyan', '黑水冰焰', '墨黑寒焰：陰寒腐蝕、沉重黏滯，大幅降低敵方遁速；得自小極宮歐陽長老（L805）。', { flameKey: 'heishui', coldFlame: true, value: 18000000 }),
  mk('xuanyu-hanyan', '玄玉寒焰', '玉白寒焰：瞬間冰封法寶靈光並硬化目標護盾脆化破防；得自龍夫人（L795）與虛靈殿萬年玄玉。', { flameKey: 'xuanyu', coldFlame: true, value: 18000000 }),
  mk('yinsha-hanyan', '陰煞寒焰', '碧灰寒焰：專蝕神識與護體魔氣，與五子魔陰氣天然共鳴；得自散修大能摩鳩（L820）。', { flameKey: 'yinsha', coldFlame: true, value: 18000000 }),
  mk('wannian-xuanyu', '萬年玄玉', '虛靈殿萬年玄玉，吸收其寒氣可壯大太陰真火。', { value: 22000000 }),
  mk('ganlan-ding', '乾藍鼎', '小極宮仿製乾藍鼎，反殺寒驪上人所得。', { value: 22000000 }),
  mk('miejianzhu', '滅仙珠', '人界頂級威懾奇寶：反殺摩鳩所得，可震懾化神老怪。', { tier: 'fantian', treasure: true, value: 42000000 }),

  pill('jinjiaowang-dan', '金蛟王妖丹', '十級化形妖王金蛟王（L910）妖丹；consume 補金靈根，金系飛劍傷害 +10%。', { rootKey: 'jin', value: 26000000 }),
  mk('qingmu-heart', '萬年青木精魂', '血色禁地深處古樹／昆吾山古藥園木妖所得；consume 補木靈根，氣血回復與靈藥催熟 +10%。', { rootKey: 'mu', value: 12000000 }),
  pill('xuanbing-bead', '玄冰寒髓珠', '大晉北極冰原・小極宮虛天寒潭底；consume 補水靈根，極寒／水系抗性 +12%。', { rootKey: 'shui', value: 15000000 }),
  pill('huojiao-dan', '九級火蛟妖丹', '外星海赤炎火山島火蛟王妖丹／赤炎靈核；consume 補火靈根，火系法術與噬靈天火親和 +12%。', { rootKey: 'huo', value: 15000000 }),
  mk('xuanhuang-milk', '玄黃地心乳', '大晉墜魔谷深層岩脈／天南地淵古礦；consume 補土靈根，肉身防禦與重力抗性 +12%。', { rootKey: 'tu', value: 14000000 }),

  mk('yuanci-tu', '元磁土', '元磁極山煉材。', { value: 10000000 }),
  mk('yinke-wen', '銀蝌文', '元磁極山煉材（天淵城外古修遺物）。', { value: 10000000 }),
  mk('taiyi-qingguang', '太乙青光', '靈界天淵城外太乙青山秘脈天然太乙青光；太乙青光極山主材。', { value: 18000000 }),
  mk('beiji-yuanjing', '北極元晶', '墜魔谷地底暗藏、蘊含北極元光；北極元光極山主材。', { value: 18000000 }),
  mk('haoyin-zhishi', '昊陰之石', '深埋萬丈冰川之下，唯冰髓寒魄之體（白果兒）可感應尋得；昊陰寒魄極山主材。', { value: 18000000 }),
  mk('ciguang-shou-mohe', '磁光獸魔核', '頂級妖獸磁光獸魔核；陰陽大五行極山主材。', { value: 20000000 }),
  mk('yinyang-dawuxing-zhenguang', '陰陽大五行真光', '萬法之母陰陽大五行真光；陰陽大五行極山主材。', { value: 24000000 }),
  mk('xuantian-lianqishu', '《玄天煉器術》', '魔金山脈魔猿血床金闕玉書外頁：記載元合五極山五山合一煉製法之煉器圖譜。', { value: 36000000, unit: '卷' }),

  mk('taiyin-zhenhuo', '太陰真火', '三大真靈之火之一（昆吾山）：太陰凍魂降低敵方全攻 20%。', { flameKey: 'taiyin', value: 26000000 }),
  mk('taiyang-jinghuo', '太陽精火', '至陽真靈之火（大晉／靈界極陽古地）：極致爆發焚毀魔氣領域與再生護盾。', { flameKey: 'taiyang', value: 30000000 }),
  mk('lingzu-shiyan', '靈族噬炎', '靈族聖地所藏噬炎火種；噬靈天火最終吞噬素材。', { value: 32000000 }),

  // v125 人界坊市常備貨（低中階丹藥、兵器、符籙、食材與盤纏），供九大板塊商店 NPC 販售。
  pill('huiling-dan', '回靈丹', '人界坊市最常見的補氣丹藥：服後回復內力 120 點，低階修士閉關與趕路必備。', { pill: { effect: 'neili', amount: 120 }, value: 1500 }),
  pill('liaoshang-dan', '療傷丹', '越國藥鋪以金創藥煉成的療傷丹：服後回復氣血 200 點。', { pill: { effect: 'hp', amount: 200 }, value: 1400 }),
  pill('juling-san', '聚靈散', '散修常用的凝神藥散：服後回復精神 80 點，觀想參悟功法前服用最佳。', { pill: { effect: 'jing', amount: 80 }, value: 1300 }),
  pill('peiyuan-dan', '培元丹', '天南與大晉丹藥閣鎮店丹藥：服後回復內力 260 點，築基以下修士視為珍品。', { pill: { effect: 'neili', amount: 260 }, value: 5200 }),
  weapon('qingfeng-sword', '青鋒劍', 'sword', 18, '越國鐵匠以精鐵摻靈砂鍛成的長劍，劍身泛著淡青鋒芒，練氣期劍修人手一柄。', { value: 9000 }),
  weapon('xuantie-dao', '玄鐵刀', 'blade', 26, '大晉坊市兵器鋪名刀：玄鐵混銅反覆鍛打，刀背厚重，劈砍時帶沉悶金鳴。', { value: 22000 }),
  weapon('hanbing-jian', '寒冰劍', 'sword', 34, '極北冰原寒鐵所鑄，劍身常年凝著一層薄霜，出鞘便帶起森森寒氣。', { value: 60000 }),
  weapon('qingzhu-staff', '青竹靈棍', 'staff', 20, '越國匠師以百年青竹浸靈油炙成之長棍，堅韌沉手，練氣與築基棍修常用。', { value: 11000, unit: '根', tierKey: 'rj-t1', tierNo: 1, gearPlane: 'renjie' }),
  weapon('lingsi-whip', '靈絲軟鞭', 'whip', 18, '以妖蛛韌絲搓就的九節軟鞭，揮動間柔中帶剛，鞭修入門利器。', { value: 10500, unit: '條', tierKey: 'rj-t1', tierNo: 1, gearPlane: 'renjie' }),
  mk('tiehuo-yi-luan', '鐵火蟻卵', '奇蟲契約道具（越國血色禁地）：孵化人界奇蟲鐵火蟻，群蟻啃甲並附灼傷。', { petEgg: 'tiehuo-yi', value: 4500000, unit: '枚' }),
  mk('jinbei-yaotang-luan', '金背妖螳卵', '奇蟲契約道具（亂星海外星海）：孵化金背妖螳，雙鐮疾斬破空。', { petEgg: 'jinbei-yaotang', value: 7800000, unit: '枚' }),
  mk('bingpo-hanchan-luan', '冰魄寒蟬卵', '奇蟲契約道具（大晉北極冰原）：孵化冰魄寒蟬，寒音遲滯敵身。', { petEgg: 'bingpo-hanchan', value: 11500000, unit: '枚' }),
  mk('huangzhi-fulu', '黃紙符籙', '低階修士以靈砂朱筆畫就的黃紙符，內封一縷靈光：或引火彈、或護身擋災，擲出即散。', { value: 600, unit: '張' }),
  mk('lingmi-bing', '靈米餅', '以靈田靈米揉靈泉烙成的乾餅，入口生津、耐飢且微補氣血；慕蘭與天南行商必備乾糧。', { type: 'food', food: 60, value: 400, unit: '個' }),
  mk('lingshi-pouch', '靈石袋', '繡著聚靈紋的錦囊小袋，內貯下品靈石若干枚，是修士走訪坊市、拍賣碼頭的盤纏。', { value: 1200, unit: '袋' }),
  ...SECT_ITEMS,
]);

export const RENJIE_ITEM_IDS = Object.freeze(RENJIE_ITEMS.map((x) => x.id));
export const RENJIE_ITEMS_BY_ID = Object.freeze(Object.fromEntries(RENJIE_ITEMS.map((x) => [x.id, x])));

export function installRenjieItems(world) {
  if (!world?.protos) return 0;
  let n = 0;
  for (const def of RENJIE_ITEMS) {
    if (world.protos.has(def.id)) continue;
    world.protos.set(def.id, { ...def });
    if (world.content?.items && !world.content.items[def.id]) world.content.items[def.id] = { ...def };
    n++;
  }
  return n;
}

export default RENJIE_ITEMS;
