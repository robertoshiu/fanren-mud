// v114《凡人修仙傳・仙界篇》17 大門派與勢力資料＋十大界域設定＋核心角色設定。
// 以 core/fanren-realms.js 的 IMMORTAL_SECTS（17 勢力）為單一真相，於此擴充入門條件、獨門絕學與角色。
import { IMMORTAL_SECTS, XIANJIE_SPECIAL_NODES, IMMORTAL_REALMS } from '../fanren-realms.js';
import { XIANJIE_SECT_ART_MAP, XIANJIE_SECT_FORCES } from './xianjie-arts.js';

export const XIANJIE_SECT_COUNT = 17;
export const XIANJIE_WORLD_NAME = '凡人修仙傳・仙界篇';

// 每個勢力的入門境界門檻（L）與加入條件文案。
export const XIANJIE_SECT_JOIN = Object.freeze({
  'xian-lengyan': { minLevel: 2027, note: '真仙初期（L2027）可入' },
  'xian-zhulong': { minLevel: 2100, note: '真仙中期（L2100）可入' },
  'xian-cangliu': { minLevel: 2200, note: '真仙後期（L2200）可入' },
  'xian-fuling': { minLevel: 2200, note: '真仙後期（L2200，與燭龍道競爭）' },
  'xian-shengkui': { minLevel: 2280, note: '真仙圓滿～金仙後期可入' },
  'xian-wuchang': { minLevel: 2027, note: '取得無常面具即可加入（可兼修）' },
  'xian-jinyuan': { minLevel: 2460, note: '金仙中期（L2460）可入' },
  'xian-xiaoyao': { minLevel: 2345, note: '金仙初期＋紫靈好感任務' },
  'xian-xuancheng': { minLevel: 2700, note: '金仙圓滿（與傀城互斥選邊）' },
  'xian-shijia': { minLevel: 2700, note: '金仙圓滿＋石穿空結拜' },
  'xian-dahuang': { minLevel: 2789, note: '太乙初期（L2789）結盟' },
  'xian-tianhu': { minLevel: 2060, note: '靈寰界助狐三後開放結盟' },
  'xian-zhenyan': { minLevel: 2920, note: '太乙中期＋《真言化輪經》大成' },
  'xian-hui': { minLevel: 3150, note: '太乙後期＋攜帶灰界信物' },
  'xian-jiuyuan': { minLevel: 3300, note: '太乙圓滿（敵對／潛入雙路線）' },
  'xian-lunhui': { minLevel: 3456, note: '大羅初期＋無常盟核心任務' },
  'xian-tianting': { minLevel: 3660, note: '大羅中期（效忠線或終局敵對線）' },
});

export const XIANJIE_SECTS = Object.freeze(IMMORTAL_SECTS.map((s) => Object.freeze({
  ...s,
  minLevel: XIANJIE_SECT_JOIN[s.id]?.minLevel ?? 2027,
  joinNote: XIANJIE_SECT_JOIN[s.id]?.note || s.join,
  join: XIANJIE_SECT_JOIN[s.id]?.note || s.join,
  arts: XIANJIE_SECT_ART_MAP[s.id] || [],
})));

export const XIANJIE_SPECIAL = XIANJIE_SPECIAL_NODES;

// 十六大仙界板塊（中土為心、黑風海域獨立、六環繞仙域、五異界／秘境、天庭終局；合計 373 房）。
export const XIANJIE_REGIONS = Object.freeze([
  { zone: 'w-xianjie-zhongtu', zoneNo: 1, name: '中土仙域・核心樞紐', levels: 'L3330–L4130', rooms: 34, coords: [0, 0, 0], desc: '天庭凌霄外殿、九元城（百域天材拍賣會）、九元觀（公輸久・李元究）、無常盟天字號秘市總部。' },
  { zone: 'w-xianjie-beihan', zoneNo: 2, name: '北寒仙域內陸', levels: 'L2100–L2600', rooms: 36, coords: [0, 3, 0], desc: '荒瀾大陸、燭龍道（百里炎・呼言）、蒼流宮、伏凌宗、聖傀門、北寒仙宮與蜀天聖將交換會；四宗主殿分據北寒四角，冰原通道與四宗緩衝庭隔開。' },
  { zone: 'w-xianjie-heifeng', zoneNo: 3, name: '黑風海域・群島暗市', levels: 'L2100–L2700', rooms: 22, coords: [-1, 2, 0], desc: '烏蒙島祖神殿（初得無常盟面具）、黑風島大拍賣會（重水雷珠）、紅月島（蛟三圍殺公輸鴻）、冰極島（斬平遙子抗古傑化身）與雷暴海洋（方磐・孫克）。' },
  { zone: 'w-xianjie-minghan', zoneNo: 4, name: '冥寒仙府與深淵底層', levels: 'L2500–L3450', rooms: 24, coords: [0, 3, -2], desc: '冥寒仙君大羅洞府、歲月幻陣、熱火仙尊與景陽上人探索區、深淵底部（金童吞巨鼠尾骨、魔光煉太乙灰仙、青狐大羅）。' },
  { zone: 'w-xianjie-heishan', zoneNo: 5, name: '黑山仙域', levels: 'L2345–L3000', rooms: 24, coords: [-2, 2, 0], desc: '聚琨城（玉昆樓慶典拍賣會）、火葉宗、浮雲山脈、閒雲山（虞子期）、水衍宮遺跡（光陰之水）。' },
  { zone: 'w-xianjie-jinyuan', zoneNo: 6, name: '大金源仙域', levels: 'L2460–L2950', rooms: 26, coords: [2, 2, 0], desc: '鎏金城（萬寶節拍賣大會）、金源仙宮（東方白）、青狐城、梳流宗與逍遙宮；金源仙宮廢墟。' },
  { zone: 'w-xianjie-taisui', zoneNo: 7, name: '太歲府與十八層古廟', levels: 'L2950–L3450', rooms: 20, coords: [3, 2, -1], desc: '青絲坳不老泉、五彩火池、火歲蟲巢、十八層古廟（烏巢鬼王・奇摩子・曲鱗・雷玉策）與太歲核心寶庫。' },
  { zone: 'w-xianjie-manhuang', zoneNo: 8, name: '蠻荒界域', levels: 'L2789–L3660', rooms: 28, coords: [-2, -2, 0], desc: '八荒山、天狐族聖地（柳岐・狐三）、大荒族、真言門古遺跡與蠻荒萬靈戰場。' },
  { zone: 'w-xianjie-heitu', zoneNo: 9, name: '古雲大陸與黑土仙域', levels: 'L2280–L2680', rooms: 22, coords: [3, 0, 0], desc: '落魄驚風、古雲大城、黑土無常盟暗樁、面具經紀暗廊、跨仙域商盟傳送廣場。' },
  { zone: 'w-xianjie-linghuan', zoneNo: 10, name: '靈寰界與飛昇殘域', levels: 'L2027–L2150', rooms: 18, coords: [-3, 0, 0], desc: '仙界開局起點落魄山谷、明遠城余府、冷焰宗、境元觀聚星台、飛昇偷渡裂隙。' },
  { zone: 'w-xianjie-moyu', zoneNo: 11, name: '聖界／魔域', levels: 'L2650–L3455', rooms: 23, coords: [-4, -3, -1], desc: '黑鼬城、廣源齋、墨海域、夜陽城、魔主聖殿（石穿空家族・石空解）與聖域皇宮。' },
  { zone: 'w-xianjie-jilin', zoneNo: 12, name: '積鱗空境', levels: 'L2700–L3455', rooms: 20, coords: [-4, -4, -2], desc: '玄城（五城會武・骨千尋）、傀城、黑霧深淵（星隼飛舟）、大墟地下祭壇與玄煞晶脈。' },
  { zone: 'w-xianjie-huijie', zoneNo: 13, name: '灰界與修羅城', levels: 'L3150–L3900', rooms: 26, coords: [-4, 3, -1], desc: '灰界三大勢力、修羅城百藏區、九幽牢、洗魂區、青金雷池與馮清水＆陰丞全雙道祖阻擊線。' },
  { zone: 'w-xianjie-lunhui', zoneNo: 14, name: '輪迴殿總域', levels: 'L3660–L4320', rooms: 16, coords: [0, -3, -1], desc: '六道輪迴池、輪迴殿主（前世韓立）、甘九真／赤夢／妙法仙尊密殿、彌羅老祖時間法則傳承壇。' },
  { zone: 'w-xianjie-beiming', zoneNo: 15, name: '北冥與無盡虛空星海', levels: 'L2027–L4599', rooms: 16, coords: [4, -1, 0], desc: '跨界星辰航道、逆向回溯靈界與人界空間節點、域外天魔獵場。' },
  { zone: 'w-xianjie-tianting', zoneNo: 16, name: '天庭三十六重天', levels: 'L4130–L4599', rooms: 18, coords: [0, 0, 3], desc: '凌霄主殿、時間晶壁殿、天庭諸道祖鎮守關卡與終局戰場（時間道祖古或今・三法合一）。' },
]);

export const XIANJIE_ROOM_TOTAL = XIANJIE_REGIONS.reduce((n, r) => n + r.rooms, 0);

// 核心角色設定（名單、境界、出沒地與機制；對應 xianjie-world.js 的 NPC 生成）。
export const XIANJIE_CHARACTERS = Object.freeze([
  { id: 'bailiyan', name: '百里炎', realm: '大羅初期（真身 L3600／前期偽裝金仙大圓滿 L2788）', room: 'w-xianjie-beihan/bailiyan-peak', trueLevel: 3600, maskLevel: 2788, note: '燭龍道道主，城府極深；前期以金仙圓滿示人，宗門遭天庭清剿前顯露大羅真身。' },
  { id: 'huyan', name: '呼言道人', realm: '金仙後期 L2680', room: 'w-xianjie-beihan/huyan-cave', note: '燭龍道金仙副道主，傳《真言化輪經》並引導重水真輪大成。' },
  { id: 'yunni', name: '雲霓', realm: '金仙中期 L2560', room: 'w-xianjie-beihan/yunni-pavilion', note: '燭龍道副道主，掌內門煉丹考核。' },
  { id: 'xiongshan', name: '熊山', realm: '金仙後期 L2650', room: 'w-xianjie-beihan/xiongshan-hall', note: '燭龍道副道主，掌宗門暗線。' },
  { id: 'baishuyuan', name: '白素媛', realm: '真仙後期 L2240', room: 'w-xianjie-beihan/baishuyuan-spring', note: '白奉義之後人，串聯燭龍道與聖傀門互助支線。' },
  { id: 'baifengyi', name: '白奉義', realm: '金仙後期 L2710', room: 'w-xianjie-beihan/shengkui-beihan-post', note: '聖傀門金仙副門主，精於仙傀煉製，蟹道人傀儡身溯源線索。' },
  { id: 'luoqinghai', name: '洛青海', realm: '太乙初期 L2880', room: 'w-xianjie-beihan/cangliu-coldmarrow-hall', note: '蒼流宮核心大長老，主導北寒四宗聯合探索冥寒仙府。' },
  { id: 'wushengdaoren', name: '無生道人（陸雲）', realm: '太乙圓滿殘念 L3400', room: 'w-xianjie-minghan/wusheng-main-hall', note: '冥寒仙君本尊；通過試煉得無生冥寒令與《大五行幻世訣》殘頁。' },
  { id: 'luyuqing', name: '陸雨晴', realm: '金仙中期 L2520', room: 'w-xianjie-beihan/beihan-palace-outer', note: '無生道人後人，持有冥寒仙府開啟線索。' },
  { id: 'moyugray', name: '太乙灰仙墨雨', realm: '太乙中期 L3120', room: 'w-xianjie-minghan/taiyi-seal-cave', note: '潛伏冥寒仙府深處的灰界強者，擅陰煞與空間侵蝕。' },
  { id: 'fuling-laozu', name: '伏凌老祖', realm: '太乙初期 L2920', room: 'w-xianjie-beihan/fuling-sword-square', note: '伏凌宗太乙境太上長老，統御封天都、方磐與重鑾，冥寒仙府奪寶宿敵之幕後巨擘。' },
  { id: 'yinchengquan-daozu', name: '陰丞全', realm: '道祖初期 L4440', room: 'w-xianjie-huijie/xiuluo-space-rift-altar', note: '灰界九幽域鬼魅法則道祖，修羅城封城追殺戰雙道祖之一。' },
  { id: 'dongfangbai', name: '東方白', realm: '大羅初期 L3620', room: 'w-xianjie-jinyuan/dongfangbai-hall', note: '金源仙宮主，主持菩薩宴並開放小金源仙域資格。' },
  { id: 'ziling', name: '紫靈', realm: '太乙初期 L2860', room: 'w-xianjie-jinyuan/xiaoyao-inner-hall', note: '逍遙宮核心宮主，靈界故人重逢線。' },
  { id: 'shichuankong', name: '石穿空', realm: '大羅初期 L3580', room: 'w-xianjie-moyu/shichuankong-arena', note: '聖域十三皇子，精修空間法則，結拜共闖積鱗空境。' },
  { id: 'shikongjie', name: '魔君石空解', realm: '大羅圓滿 L4260', room: 'w-xianjie-moyu/shikongjie-altar', note: '靈界蟹道人之魔域本尊，取回聖骸與記憶後覺醒。' },
  { id: 'guqianxun', name: '骨千尋', realm: '太乙圓滿 L3410', room: 'w-xianjie-moyu/xuancheng-lord-manor', note: '玄城城主，與傀城互斥聲望。' },
  { id: 'ekuai', name: '厄膾', realm: '太乙圓滿 L3440', room: 'w-xianjie-moyu/kuicheng-lord-hall', note: '傀城城主、聖傀門巨頭，與玄城互斥。' },
  { id: 'baize', name: '白澤', realm: '道祖 L4380', room: 'w-xianjie-manhuang/baize-holy-hall', note: '蠻荒真靈王領袖，主持蠻荒大戰防線。' },
  { id: 'yuemiao', name: '岳冕', realm: '大羅圓滿 L4200', room: 'w-xianjie-manhuang/yuemiao-goldenpeng-terrace', note: '真靈王之一，大荒族聯軍核心。' },
  { id: 'liuqi', name: '柳岐老祖', realm: '大羅後期 L4080', room: 'w-xianjie-manhuang/liuqi-illusion-palace', note: '天狐族老祖，蠻荒大戰代表天狐族出戰。' },
  { id: 'husan', name: '狐三', realm: '太乙中期 L3050', room: 'w-xianjie-linghuan/qinghu-island-pier', note: '靈寰界初遇引路、天狐族聖城要角。' },
  { id: 'muyan', name: '木延', realm: '大羅殘念 L4000', room: 'w-xianjie-manhuang/dongyi-palace-ruin', note: '真言門大弟子，鎮守東乙宮，《東乙枯榮經》。' },
  { id: 'jinyuanzi', name: '金元子', realm: '大羅殘念 L4000', room: 'w-xianjie-manhuang/jinyuan-revenge-stele', note: '四弟子，《幻塵寶典》金行；孤身復仇古或今而隕落。' },
  { id: 'heze', name: '禾澤', realm: '大羅殘念 L4050', room: 'w-xianjie-heishan/shuiyan-palace-spring-pool', note: '五弟子，《水衍四時訣》；以掌天瓶時間氣息喚醒。' },
  { id: 'miluo', name: '彌羅老祖', realm: '道祖殘念 L4400', room: 'w-xianjie-manhuang/miluo-time-temple', note: '真言門祖師；驗證五經合一，授完整真言寶輪・五行時間靈域。' },
  { id: 'moguagn', name: '魔光', realm: '大羅初期 L3520（可同步淬鍊至 L4180）', room: 'w-xianjie-huijie/xuhe-gray-immortal-tomb', note: '天外魔君奪舍虛合族大羅灰仙肉身，解鎖 deploy moguang。' },
  { id: 'guohuang', name: '骨皇', realm: '道祖初期 L4420', room: 'w-xianjie-huijie/guhuang-bone-throne', note: '灰界九幽域之主、道祖骨皇，主導灰界與輪迴殿反天庭密謀，亦可於終局前切磋論道。' },
  { id: 'youluo', name: '幽絡', realm: '大羅中期 L3650', room: 'w-xianjie-huijie/youluo-secret-hall', note: '九幽域秘殿主人。' },
  { id: 'xishatianzun', name: '洗煞天尊', realm: '大羅中期 L3680', room: 'w-xianjie-huijie/xisha-source-spring', note: '守護洗煞池泉眼的灰界尊者。' },
  { id: 'gongshujiu', name: '公輸久', realm: '太乙後期 L3280', room: 'w-xianjie-zhongtu/gongshujiu-hall', note: '九元觀太乙副觀主，窺伺掌天瓶與玄天葫蘆。' },
  { id: 'liyuanjiu', name: '李元究', realm: '太乙後期 L3220', room: 'w-xianjie-zhongtu/liyuanjiu-hall', note: '九元觀高層，與公輸久共掌鎮宗大陣。' },
  { id: 'lunhui-dianzhu', name: '輪迴殿主（前世韓立）', realm: '道祖初期 L4480', room: 'w-xianjie-lunhui/past-life-hanli-room', note: '揭示掌天瓶與前世時間倒流因果，傳《六道輪迴功》。' },
  { id: 'wuyang', name: '武陽', realm: '大羅中期 L3980', room: 'w-xianjie-lunhui/wuyang-vice-hall', note: '真言門三弟子、輪迴殿副殿主，同門暗號相認。' },
  { id: 'jiaosan', name: '蛟三', realm: '大羅中期 L3920', room: 'w-xianjie-heitu/jiaosan-secret-room', note: '輪迴殿聖女、無常盟要角，貫穿全篇引路人。' },
  { id: 'chirong', name: '赤融', realm: '太乙後期 L3100', room: 'w-xianjie-heitu/chirong-intel-pavilion', note: '無常盟情報暗閣首腦。' },
  { id: 'guhuojin', name: '時間道祖古或今', realm: '道祖圓滿 L4599', room: 'w-xianjie-tianting/tianting-supreme-hall', note: '終局 Boss：三階段（時間靜止靈域→天道同化→三法對撞）。' },
  { id: 'qimozi', name: '奇摩子', realm: '大羅後期 L4150', room: 'w-xianjie-tianting/xianyu-stargod-hall', note: '真言門叛徒二弟子，天庭仙獄星官；20% 血量觸發吸乾時間法則斬殺。' },
  { id: 'lengyan-laozu', name: '冷焰老祖', realm: '金仙中期 L2520', room: 'w-xianjie-linghuan/lengyan-quiet-room', note: '冷焰宗宗主，傳《小北斗星元功》開啟玄竅。' },
]);

// 仙竅／玄竅／三法合一狀態初始化。
export function xianStateDefault() {
  return {
    plane: 'xianjie', xianqiao: 0, xuankong: 0, silk: 0, laws: { shijian: 0, kongjian: 0, lunhui: 0 },
    fiveJing: { mu: false, huo: false, tu: false, jin: false, shui: false },
    shanshi: { good: false, evil: false, self: false }, sanfa: false, daxingWuxing: false,
    xianyuanShi: 0, trueImmortal: false,
  };
}

export const XIANJIE_REALM_NAMES = Object.freeze(IMMORTAL_REALMS.map((r) => r.name));
// v124 仙界 17 勢力家族的門派註冊資料（於 installXianjieWorld 併入 FAMILIES；家門所在地皆為仙界實際房間）。
export const XIANJIE_SECT_HOMES = Object.freeze({
  'xian-lengyan': 'w-xianjie-linghuan/lengyan-gate',
  'xian-zhulong': 'w-xianjie-beihan/zhulong-gate',
  'xian-cangliu': 'w-xianjie-beihan/cangliu-front-hall',
  'xian-fuling': 'w-xianjie-beihan/fuling-gate',
  'xian-shengkui': 'w-xianjie-beihan/shengkui-beihan-post',
  'xian-wuchang': 'w-xianjie-heitu/wuchang-store-front',
  'xian-jinyuan': 'w-xianjie-jinyuan/jinyuan-south-gate',
  'xian-xiaoyao': 'w-xianjie-jinyuan/xiaoyao-gate',
  'xian-xuancheng': 'w-xianjie-moyu/xuancheng-iron-gate',
  'xian-shijia': 'w-xianjie-moyu/shijia-ancestral-court',
  'xian-dahuang': 'w-xianjie-manhuang/dahuang-ancestral-square',
  'xian-tianhu': 'w-xianjie-manhuang/tianhu-ancestral-forbidden-forest',
  'xian-zhenyan': 'w-xianjie-manhuang/zhenyan-ruin-gate',
  'xian-hui': 'w-xianjie-huijie/huijie-yinyang-rift',
  'xian-jiuyuan': 'w-xianjie-zhongtu/jiuyuan-gate',
  'xian-lunhui': 'w-xianjie-lunhui/lunhui-passage',
  'xian-tianting': 'w-xianjie-tianting/lingxiao-step-1',
});
// v125/v130：17 勢力代表師尊（rank1 接引執事／內門長老；原正主升 rank2 見 XIANJIE_SECT_FOUNDERS）。
// 與 xianjie-world.js CHAR_MASTER 對應；w.d.sect 以師尊 NPC 的 master.family 反向掛入 rank1，
// 此表供 FAMILIES.master／masterName／masterRoom 慣例查詢。
export const XIANJIE_SECT_MASTERS = Object.freeze({
  'xian-lengyan': Object.freeze({ id: 'w-xianjie-linghuan/lengyan-jieyin-zhishi', name: '冷焰宗接引執事', room: 'w-xianjie-linghuan/lengyan-gate' }),
  'xian-zhulong': Object.freeze({ id: 'w-xianjie-beihan/zhulong-jieyin-zhishi', name: '燭龍道接引執事', room: 'w-xianjie-beihan/zhulong-gate' }),
  'xian-cangliu': Object.freeze({ id: 'w-xianjie-beihan/cangliu-jieyin-zhanglao', name: '蒼流宮接引長老', room: 'w-xianjie-beihan/cangliu-front-hall' }),
  'xian-fuling': Object.freeze({ id: 'w-xianjie-beihan/fuling-jieyin-zhishi', name: '伏凌宗接引執事', room: 'w-xianjie-beihan/fuling-gate' }),
  'xian-shengkui': Object.freeze({ id: 'w-xianjie-beihan/shengkui-neimen-zhishi', name: '聖傀門內門執事', room: 'w-xianjie-beihan/shengkui-beihan-post' }),
  'xian-wuchang': Object.freeze({ id: 'w-xianjie-heitu/wuchang-jieyin-zhishi', name: '無常盟接引執事', room: 'w-xianjie-heitu/wuchang-bounty-wall' }),
  'xian-jinyuan': Object.freeze({ id: 'w-xianjie-jinyuan/jinyuan-jieyin-zhanglao', name: '金源仙宮接引長老', room: 'w-xianjie-jinyuan/jinyuan-south-gate' }),
  'xian-xiaoyao': Object.freeze({ id: 'w-xianjie-jinyuan/xiaoyao-jieyin-zhishi', name: '逍遙宮接引執事', room: 'w-xianjie-jinyuan/xiaoyao-gate' }),
  'xian-xuancheng': Object.freeze({ id: 'w-xianjie-moyu/xuancheng-jieyin-zhishi', name: '玄城接引執事', room: 'w-xianjie-moyu/xuancheng-iron-gate' }),
  'xian-shijia': Object.freeze({ id: 'w-xianjie-moyu/shijia-jieyin-zhishi', name: '石家接引執事', room: 'w-xianjie-moyu/shijia-ancestral-court' }),
  'xian-dahuang': Object.freeze({ id: 'w-xianjie-manhuang/dahuang-jieyin-zhishi', name: '大荒族接引執事', room: 'w-xianjie-manhuang/dahuang-ancestral-square' }),
  'xian-tianhu': Object.freeze({ id: 'w-xianjie-manhuang/tianhu-jieyin-zhishi', name: '天狐族接引執事', room: 'w-xianjie-manhuang/tianhu-ancestral-forbidden-forest' }),
  'xian-zhenyan': Object.freeze({ id: 'w-xianjie-manhuang/zhenyan-jieyin-zhanglao', name: '真言門接引長老', room: 'w-xianjie-manhuang/zhenyan-ruin-gate' }),
  'xian-hui': Object.freeze({ id: 'w-xianjie-huijie/huijie-jieyin-zhishi', name: '灰界接引執事', room: 'w-xianjie-huijie/huijie-yinyang-rift' }),
  'xian-jiuyuan': Object.freeze({ id: 'w-xianjie-zhongtu/jiuyuan-jieyin-zhishi', name: '九元觀接引執事', room: 'w-xianjie-zhongtu/jiuyuan-gate' }),
  'xian-lunhui': Object.freeze({ id: 'w-xianjie-lunhui/lunhui-jieyin-zhishi', name: '輪迴殿接引執事', room: 'w-xianjie-lunhui/lunhui-passage' }),
  'xian-tianting': Object.freeze({ id: 'w-xianjie-tianting/tianting-jieyin-xianguan', name: '天庭接引仙官', room: 'w-xianjie-tianting/lingxiao-step-1' }),
});

// v130：17 派原正主（在 v130 升 rank2，傳本派內功滿階與門派絕學）。
export const XIANJIE_SECT_FOUNDERS = Object.freeze({
  'xian-lengyan': Object.freeze({ id: 'w-xianjie-linghuan/lengyan-laozu', name: '冷焰老祖', room: 'w-xianjie-linghuan/lengyan-quiet-room' }),
  'xian-zhulong': Object.freeze({ id: 'w-xianjie-beihan/bailiyan', name: '百里炎', room: 'w-xianjie-beihan/bailiyan-peak' }),
  'xian-cangliu': Object.freeze({ id: 'w-xianjie-beihan/luoqinghai', name: '洛青海', room: 'w-xianjie-beihan/cangliu-coldmarrow-hall' }),
  'xian-fuling': Object.freeze({ id: 'w-xianjie-beihan/fuling-laozu', name: '伏凌老祖', room: 'w-xianjie-beihan/fuling-sword-square' }),
  'xian-shengkui': Object.freeze({ id: 'w-xianjie-beihan/baifengyi', name: '白奉義', room: 'w-xianjie-beihan/shengkui-beihan-post' }),
  'xian-wuchang': Object.freeze({ id: 'w-xianjie-heitu/jiaosan', name: '蛟三', room: 'w-xianjie-heitu/jiaosan-secret-room' }),
  'xian-jinyuan': Object.freeze({ id: 'w-xianjie-jinyuan/dongfangbai', name: '東方白', room: 'w-xianjie-jinyuan/dongfangbai-hall' }),
  'xian-xiaoyao': Object.freeze({ id: 'w-xianjie-jinyuan/ziling', name: '紫靈', room: 'w-xianjie-jinyuan/xiaoyao-inner-hall' }),
  'xian-xuancheng': Object.freeze({ id: 'w-xianjie-moyu/guqianxun', name: '骨千尋', room: 'w-xianjie-moyu/xuancheng-lord-manor' }),
  'xian-shijia': Object.freeze({ id: 'w-xianjie-moyu/shichuankong', name: '石穿空', room: 'w-xianjie-moyu/shichuankong-arena' }),
  'xian-dahuang': Object.freeze({ id: 'w-xianjie-manhuang/baize', name: '白澤', room: 'w-xianjie-manhuang/baize-holy-hall' }),
  'xian-tianhu': Object.freeze({ id: 'w-xianjie-manhuang/liuqi', name: '柳岐老祖', room: 'w-xianjie-manhuang/liuqi-illusion-palace' }),
  'xian-zhenyan': Object.freeze({ id: 'w-xianjie-manhuang/muyan', name: '木延', room: 'w-xianjie-manhuang/dongyi-palace-ruin' }),
  'xian-hui': Object.freeze({ id: 'w-xianjie-huijie/moguagn', name: '魔光', room: 'w-xianjie-huijie/xuhe-gray-immortal-tomb' }),
  'xian-jiuyuan': Object.freeze({ id: 'w-xianjie-zhongtu/gongshujiu', name: '公輸久', room: 'w-xianjie-zhongtu/gongshujiu-hall' }),
  'xian-lunhui': Object.freeze({ id: 'w-xianjie-lunhui/lunhui-dianzhu', name: '輪迴殿主（前世韓立）', room: 'w-xianjie-lunhui/past-life-hanli-room' }),
  'xian-tianting': Object.freeze({ id: 'w-xianjie-tianting/guhuojin', name: '時間道祖古或今', room: 'w-xianjie-tianting/tianting-supreme-hall' }),
});

const XIANJIE_RANK_SUFFIX = ['記名弟子', '外門弟子', '內門弟子', '真傳弟子', '長老', '宗主'];
export const XIANJIE_SECT_FAMILIES = Object.freeze(Object.fromEntries(XIANJIE_SECTS.map((s) => {
  const force = (s.arts || []).find((id) => XIANJIE_SECT_FORCES[id]) || (s.arts || [])[0] || null;
  const ms = XIANJIE_SECT_MASTERS[s.id] || null;
  return [s.id, Object.freeze({
    name: s.name, world: XIANJIE_WORLD_NAME, force,
    home: XIANJIE_SECT_HOMES[s.id] || 'w-xianjie-zhongtu/zhongtu-teleport-city',
    // v125：補上師尊慣例欄位（師尊 proto id／名／所在房），與師尊 NPC 的 master.family 反向索引一致。
    master: ms?.id || null,
    masterName: ms?.name || null,
    masterRoom: ms?.room || null,
    minLevel: s.minLevel ?? 2027,
    plane: 'xianjie', sect: true,
    roots: ['不限'], alignment: '仙界勢力',
    feature: `${s.region || '仙界'}・${s.law || s.style || '仙道'}傳承；${s.joinNote || s.join || ''}`,
    desc: `${s.name}為《凡人修仙傳・仙界篇》十七勢力之一，宗門位於${s.region || '仙界'}；可於宗門所在板塊拜師習法。`,
    ranks: XIANJIE_RANK_SUFFIX.map((x) => `${s.name}${x}`),
    _xianjie: true, _v124: true,
  })];
})));

export default XIANJIE_SECTS;
