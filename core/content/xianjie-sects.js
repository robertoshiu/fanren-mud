// v114《凡人修仙傳・仙界篇》17 大門派與勢力資料＋十大界域設定＋核心角色設定。
// 以 core/fanren-realms.js 的 IMMORTAL_SECTS（17 勢力）為單一真相，於此擴充入門條件、獨門絕學與角色。
import { IMMORTAL_SECTS, XIANJIE_SPECIAL_NODES, IMMORTAL_REALMS } from '../fanren-realms.js';
import { XIANJIE_SECT_ART_MAP } from './xianjie-arts.js';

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

// 十大界域（Zone 1–10）設定與房間配額（合計 214 房＝v114 193＋v119 冥寒 8＋v120 修羅城 6／太歲仙府 6／金源廢墟 1）。
export const XIANJIE_REGIONS = Object.freeze([
  { zone: 'w-xianjie-linghuan', zoneNo: 1, name: '靈寰界', levels: 'L2027–L2150', rooms: 17, desc: '真仙飛昇失憶起點：落魄山谷西起，東行出海經青狐島、紅月島（公輸鴻堡）抵古雲大陸冷焰宗。' },
  { zone: 'w-xianjie-beihan', zoneNo: 2, name: '北寒仙域・四大宗門與冥寒仙府', levels: 'L2100–L2600', rooms: 41, desc: '燭龍道、蒼流宮、伏凌宗、聖傀門北寒四宗鼎立；東支冥寒仙府八房立體副本，並含冰極島丹閣、聖傀門外圍群島與冥寒深淵上／底層（v119），以及太歲仙府六房立體秘境（v120）。' },
  { zone: 'w-xianjie-heitu', zoneNo: 3, name: '黑土仙域・無常盟暗網', levels: 'L2280–L2680', rooms: 15, desc: '黑風城、百造山與無常盟秘店暗網，蛟三線與面具情報系統；面具經紀暗廊供各級代號匿影交易。' },
  { zone: 'w-xianjie-jinyuan', zoneNo: 4, name: '金源仙域・金源仙宮與逍遙宮', levels: 'L2460–L2950', rooms: 23, desc: '金源仙宮金系仙劍、小金源仙域秘境與逍遙宮紫靈重逢線；v120 新增金源仙宮廢墟（滅門後場景切換）。' },
  { zone: 'w-xianjie-moyu', zoneNo: 5, name: '魔域與積鱗空境', levels: 'L2650–L3455', rooms: 26, desc: '石家空間法則、玄城／傀城雙城互斥與大墟秘境四層地底副本。' },
  { zone: 'w-xianjie-manhuang', zoneNo: 6, name: '蠻荒界域・大荒族與真言門五宮', levels: 'L2789–L3660', rooms: 27, desc: '八荒山大荒族、天狐族青狐聖城、真言門五宮遺址十房與蠻荒大戰古戰場；v119 新增冥寒外域天庭追兵戰場。' },
  { zone: 'w-xianjie-huijie', zoneNo: 7, name: '灰界・三大勢力與洗煞池', levels: 'L3150–L3900', rooms: 24, desc: '九幽域、黑河域、廣源齋與洗煞池；魔光奪舍虛合族大羅灰仙肉身；v120 新增修羅城六房（灰界與魔域交界副板塊）。' },
  { zone: 'w-xianjie-zhongtu', zoneNo: 8, name: '中土仙域・九元觀與天庭外圍', levels: 'L3330–L4130', rooms: 16, desc: '中土仙城、南天門外階與九元觀十房，公輸久與掌天瓶爭奪。' },
  { zone: 'w-xianjie-lunhui', zoneNo: 9, name: '輪迴殿', levels: 'L3660–L4320', rooms: 13, desc: '前世韓立與輪迴殿主因果、武陽副殿主同門暗號與反天庭聯盟。' },
  { zone: 'w-xianjie-tianting', zoneNo: 10, name: '天庭至尊殿與仙獄', levels: 'L4130–L4599', rooms: 12, desc: '凌霄天階、天庭仙獄星官殿（奇摩子）與三屍問道台、天庭至尊大殿。' },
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
  { id: 'wushengdaoren', name: '無生道人（陸雲）', realm: '太乙圓滿殘念 L3400', room: 'w-xianjie-beihan/wusheng-main-hall', note: '冥寒仙君本尊；通過試煉得無生冥寒令與《大五行幻世訣》殘頁。' },
  { id: 'luyuqing', name: '陸雨晴', realm: '金仙中期 L2520', room: 'w-xianjie-beihan/beihan-palace-outer', note: '無生道人後人，持有冥寒仙府開啟線索。' },
  { id: 'moyugray', name: '太乙灰仙墨雨', realm: '太乙中期 L3120', room: 'w-xianjie-beihan/taiyi-seal-cave', note: '潛伏冥寒仙府深處的灰界強者，擅陰煞與空間侵蝕。' },
  { id: 'yinchengquan', name: '陰丞全', realm: '太乙初期 L2920', room: 'w-xianjie-beihan/fuling-sword-square', note: '伏凌宗太乙境強者，冥寒仙府內外截殺奪寶宿敵。' },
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
  { id: 'heze', name: '禾澤', realm: '大羅殘念 L4050', room: 'w-xianjie-manhuang/shuiyan-palace-spring-pool', note: '五弟子，《水衍四時訣》；以掌天瓶時間氣息喚醒。' },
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
  { id: 'guhuojin', name: '時間道祖古或今', realm: '道祖圓滿 L4599', room: 'w-xianjie-tianting/tianting-supreme-hall', note: '終局 Boss：三階段（時間靜止領域→天道同化→三法對撞）。' },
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

export default XIANJIE_SECTS;
