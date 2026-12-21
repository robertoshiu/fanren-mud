export const RENJIE_ZONE_META = Object.freeze([
  { zone: 'w-renjie-jingzhou', no: 1, name: '天南・越國與溪國', levels: 'L1–L120', rooms: 26, center: [1, 0, 0], desc: '凡人開局起點：越國七玄門外院、神手谷、嘉元城墨府、太南小會坊市與溪國邊城（2D 羅盤 +X,+Y 真實地理）。' },
  { zone: 'w-renjie-yueguo', no: 2, name: '越國七派與血色禁地', levels: 'L80–L580', rooms: 18, center: [1, -1, 0], desc: '越國七派（黃楓谷、掩月宗、靈獸山）、血色禁地入口／遇險林／地河、付家莊園與元武邊境（2D 羅盤 +X,-Y）。' },
  { zone: 'w-renjie-tiannan', no: 3, name: '天南・雲夢三派與魔道六宗', levels: 'L230–L950', rooms: 20, center: [-1, 0, 0], desc: '天南雲夢三派落雲宗（含百草丹閣）、魔道六宗（合歡宗、鬼靈門、魔焰門、御靈宗）、正道盟諸派（古劍門含試劍崖、化意門、天道盟、太一門、百巧院）、九國盟天南坊市與雲夢坊市／雲夢澤（2D 羅盤 -X 西側）。' },
  { zone: 'w-renjie-zhuimo', no: 4, name: '墜魔谷禁地', levels: 'L230–L950', rooms: 14, center: [-2, -2, 0], desc: '墜魔谷外圍禁地：谷口、靈燭果古樹、柳眉魔變池、北極元晶冰脈、磁光獸脈、昊陰冰川、深礦，以及靈眼之泉、空間裂縫、古魔封印壇、古市、枯骨妖林、血煞泥沼、鎮魔石碑（2D 羅盤西南）。' },
  { zone: 'w-renjie-beiji', no: 5, name: '極北冰原・小極宮', levels: 'L750–L1110', rooms: 16, center: [0, 4, 0], desc: '小極宮寒驪台、玄冰塔、虛靈殿五焰戰場、冰閣與靈乳泉、六翼霜蚣冰穴、白瑤怡別院、白果兒隱居谷，以及極北妖獸原、極光寒冰川、冰海寒壇、虛天封禁台與虛天殿前哨（2D 羅盤最北）。' },
  { zone: 'w-renjie-kunwu', no: 6, name: '大晉・昆吾山與空間節點', levels: 'L850–L1110', rooms: 16, center: [2, -2, 0], desc: '昆吾山古藥園、鑄靈堂、地宮、鎮魔塔五層、無邊海渡口與陰冥之地入口／魂河，以及空間節點暴風眼與飛昇裂隙（2D 羅盤東南）。' },
  { zone: 'w-renjie-wubianhai', no: 7, name: '無邊海與陰冥之地', levels: 'L830–L1000', rooms: 14, center: [3, 1, 0], desc: '無邊海迷霧航道、礁石燈塔、渡船碼頭、孤島、潮穴與暴風眼古傳送陣／旋渦深淵；陰冥獸谷、鬼霧裂口、陰冥渡船與鬼渡口、陰冥祭台、聚魂塚與陰冥骨原（2D 羅盤東北跨海動線）。' },
  { zone: 'w-renjie-mulan', no: 8, name: '慕蘭＆突兀大草原', levels: 'L666–L986', rooms: 18, center: [-2, 1, 0], desc: '邊境要塞、聖禽祭壇三神師、樂上師聖女帳、突兀草原與隱藏田鍾神師秘窟（2D 羅盤西北）。' },
  { zone: 'w-renjie-dajin', no: 9, name: '大晉皇朝', levels: 'L666–L1050', rooms: 26, center: [0, 2, 0], desc: '大晉皇都、大衍神君殘魂、千竹山、陰羅宗、天魔宗與昆吾山前殿（2D 羅盤中北核心）。' },
  { zone: 'w-renjie-neixinghai', no: 10, name: '亂星海・內星海', levels: 'L400–L940', rooms: 18, center: [3, -3, 0], desc: '天星城垂直聖山諸房、魁星島、妙音門、逆星盟與星宮大戰海域（2D 羅盤極東南）。' },
  { zone: 'w-renjie-waixinghai', no: 11, name: '亂星海・外星海', levels: 'L459–L920', rooms: 14, center: [4, -4, 0], desc: '極陰島、玄骨囚牢、裂風妖島、金蛟王秘窟與虛天殿立體秘境（2D 羅盤最東南外海）。' },
]);

export const RENJIE_SECTS = Object.freeze([
  ['rj-huangfeng', '黃楓谷', '李化元 L520', '太上長老 令狐老祖 L860；結丹師叔 紅拂 L540、雷萬鶴 L530', '越國・天南七派', ['青元劍訣', '鐵精飛劍']],
  ['rj-yanyue', '掩月宗', '掩月大長老 L890', '二把手 穹老怪 L870；核心長老 南宮婉 L860（可雙修）', '越國・天南七派', ['素女輪迴功', '朱雀環法陣']],
  ['rj-lingshou', '靈獸山', '鍾吾長老 L510', '副掌門 鍾靈道 L540；核心女修 菡雲芝 L420（可雙修）', '越國・天南七派', ['御獸靈契訣', '百獸合擊陣']],
  ['rj-luoyun', '落雲宗', '呂洛 L730', '大長老 程天坤 L750；結丹長老 銀光老道 L610', '天南・正道', ['落雲劍陣', '百靈遁法']],
  ['rj-huayi', '化意門', '魏無涯 L920', '副門主 毒聖長老 L790；護法 化意二長老 L740', '天南・九國盟', ['化意天魔掌', '九國盟鎮壓印']],
  ['rj-gujian', '古劍門', '劍元長老 L710', '副掌門 無劍子 L680；劍閣長老 青鋒真人 L620', '天南・正道', ['古劍九霄斬', '萬劍歸宗']],
  ['rj-hehuan', '合歡宗', '合歡老魔 L920', '副宗主 雲露老魔 L860；長老 紅粉老婦 L720', '天南・魔道六宗', ['顛鳳培元功', '合歡銷魂功']],
  ['rj-guiling', '鬼靈門', '王天古 L740', '少門主 王蟬 L620；大長老 鍾衛娘 L580', '天南・魔道六宗', ['血靈大法', '百鬼夜行幡']],
  ['rj-moyan', '魔焰門', '魔焰長老 L730', '副門主 六陰祖師 L690；護法 赤煞長老 L630', '天南・魔道六宗', ['乾藍魔焰訣', '修羅火海']],
  ['rj-yuling', '御靈宗', '東門圖 L750', '大長老 至木長老 L720；聖女 柳眉 L690（可雙修）', '天南・魔道六宗', ['御靈陰魔功', '千蟲萬獸訣']],
  ['rj-taiyi-mortal', '太一門', '至陽上人 L920', '副門主 天陽子 L820；執法長老 赤陽上人 L760', '天南・正道盟', ['大庚劍陣', '至陽乾坤火']],
  ['rj-tiandao', '天道盟（萬法門）', '萬法長老 L720', '副盟主 天晶真人 L700；監察使 玄法長老 L650', '天南・正道盟', ['萬法歸一訣', '正道破魔陣']],
  ['rj-baishou', '百巧院', '烈火老怪 L780', '副門主 明馨仙子 L620（可雙修）；煉器長老 百巧匠師 L560', '天南・正道盟', ['百巧流火陣', '古寶重鑄術']],
  ['rj-tianxing', '天星宮', '天星雙聖 L930', '大長老 金魁／星宮左右護法 L790；少主 凌玉靈 L760（可雙修）', '亂星海・天星城', ['元磁神光', '天星元磁劍']],
  ['rj-nixing', '逆星盟（六道魔門）', '六道極聖 L940', '副盟主 萬三姑 L880、蠻鬍子 L850', '亂星海・逆星總壇', ['六道極魔功', '天魔解體大法']],
  ['rj-miaoyin', '妙音門', '范靜梅 L580（代理門主）', '右使 卓如婷 L560；前任少主／客卿 紫靈 L840（可雙修，非門主）', '亂星海・魁星／天星', ['妙音天魅訣', '紫電凝音劍']],
  ['rj-yinluo', '陰羅宗', '乾老魔 L925', '副宗主 陰羅四長老 L780；煉屍長老 鬼面老者 L710', '大晉・魔道', ['五子同心魔', '陰羅鬼爪']],
  ['rj-xiaoji', '小極宮', '寒驪上人 L945', '大長老 白瑤怡 L850；冰閣長老 玄冰仙子 L760', '大晉・北極冰原', ['玄冰寒髓訣', '乾藍冰焰共鳴陣']],
  ['rj-dayan', '大衍宗（千竹教）', '大衍神君殘魂 L880', '代理教主 千竹大長老 L710；傀儡長老 木傀真人 L640', '大晉・千竹山', ['大衍決', '元嬰級傀儡煉製術']],
  ['rj-dajin-tianmo', '大晉天魔宗', '呼老怪 L1035', '副宗主 呼延老魔 L890；長老 血影魔尊 L820', '大晉・魔道', ['天魔真身', '化神魔域']],
  ['rj-qixuan', '七玄門', '門主 王絕楚 L60', '神手谷 墨居仁 L40；副門主 馬榮 L45', '越國・鏡州', ['長春功', '七玄鐵拳']],
  ['rj-mulan', '慕蘭法士部族', '仲神師 L910', '祝神師 L900、畢神師 L895；隱藏第四神師 田鍾神師 L965；聖女 樂上師 L720（可雙修）', '慕蘭草原', ['聖禽降神斬', '聖禽合擊法陣']],
  ['rj-jiyin', '極陰島', '極陰祖師 L780', '大弟子 烏醜 L520', '亂星海・外星海', ['玄陰鬼爪', '煉屍秘法']],
  ['rj-liefeng', '裂風妖島', '風希 L890', '毒蛟／龜妖 L760', '亂星海・外星海', ['風雷遁術', '碧焰酒']],
  ['rj-fujia', '越國付家', '付家老祖 L580', '家主 付宏 L420', '越國・元武邊境', ['付家秘法', '血祭之術']],
].map(([id, name, leader, deputy, region, arts]) => Object.freeze({ id, name, leader, deputy, region, arts })));

export const RENJIE_WOMEN = Object.freeze([
  { id: 'nangong-wan', name: '南宮婉', title: '掩月宗核心長老', level: 860, room: 'w-renjie-yueguo/yanyue-nangong-hall', skill: '素女輪迴劍', passive: '境界突破抗心魔 +20%，每日自動回復靈力 15%', mul: 1.3, special: true, body: '輪迴素女體', dualBonus: '高階法攻＋破魔；與《素女輪迴功》共鳴反哺 ×1.3' },
  { id: 'ziling', name: '紫靈（汪凝）', title: '妙音門前任少主／客卿', level: 840, room: 'w-renjie-neixinghai/miaoyin-ziling-pavilion', skill: '天魅幻音殺', passive: '坊市／拍賣行購物折扣 -15%，戰利品靈石 +15%', mul: 1.25, special: true, body: '天魅體質', dualBonus: '群體魅惑減防；《顛鳳》暴傷與反哺 ×1.25' },
  { id: 'leshangshi', name: '樂上師', title: '慕蘭草原聖女', level: 720, room: 'w-renjie-mulan/le-shangshi-tent', skill: '聖禽降神斬', passive: '草原／秘境探寶稀有度 +15%，雙修回藍 +20%', mul: 1.25, special: true, body: '聖禽靈脈', dualBonus: '法士高爆法傷＋全隊法抗 +20%；主角法力上限額外 +18%' },
  { id: 'meining', name: '梅凝', title: '落雲宗外門機緣', level: 380, room: 'w-renjie-mulan/meining-camp', skill: '鳳髓回元光', passive: '閉關打坐（meditate）修為轉化率常駐 +22%', mul: 1.4, special: true, body: '通玉鳳髓體', dualBonus: '每回合大額回藍；《顛鳳》最高雙修加乘（反哺 ×1.4）' },
  { id: 'chen-qiaoqian', name: '陳巧倩', title: '黃楓谷女修', level: 240, room: 'w-renjie-yueguo/xuese-qiaoqian-glade', skill: '青雲連環劍', passive: '初期資源採集與門派任務貢獻 +15%', mul: 1.0, body: '黃楓劍體', dualBonus: '雙連劍擊；練氣～結丹修煉 +18%' },
  { id: 'dong-xuaner', name: '董萱兒', title: '紅拂弟子／合歡宗女修', level: 480, room: 'w-renjie-jingzhou/yanjia-outer-post', skill: '合歡紅粉陣', passive: '任務好感度獲取 +20%，降低魔道勢力敵意', mul: 1.1, body: '紅粉合歡體', dualBonus: '魅惑降敵命中；與《顛鳳》同源，合擊冷卻 -1 回合' },
  { id: 'yuanyao', name: '元瑤', title: '魁星島／碧靈島散修', level: 580, room: 'w-renjie-neixinghai/kuixing-yuanyao-cave', skill: '幽冥還魂術', passive: '探索陰暗／魔窟地圖免受陰煞抽藍 debuff', mul: 1.1, body: '鬼道靈體', dualBonus: '單體復活／大額回血；鬼道抗性 +20%' },
  { id: 'yanli', name: '妍麗', title: '元瑤師姐', level: 540, room: 'w-renjie-neixinghai/biling-yanli-pavilion', skill: '碧靈護魂陣', passive: '洞府聚靈陣效果 +15%，靈寵回復加速 +20%', mul: 1.1, body: '碧靈魂體', dualBonus: '全隊護盾＋驅散負面；同隊元瑤觸發【雙嬌還魂陣】' },
  { id: 'ling-yuling', name: '凌玉靈', title: '天星宮少主', level: 760, room: 'w-renjie-neixinghai/tianxing-lingyuling-hall', skill: '天星元磁劍', passive: '亂星海傳送陣免費，天星城坊市開放隱藏秘寶', mul: 1.15, body: '天星元磁體', dualBonus: '破甲雷劍；全隊法寶傷害 +15%' },
  { id: 'wensiyue', name: '文思月', title: '妙音門女修／散修', level: 460, room: 'w-renjie-neixinghai/miaoyin-wensiyue-room', skill: '水月清心訣', passive: '靈藥採集成功率 +20%，服用丹藥藥效 +15%', mul: 1.05, body: '水月清心體', dualBonus: '持續群療；法力消耗 -12%' },
  { id: 'mupeiling', name: '慕沛靈', title: '落雲宗名義侍妾', level: 520, room: 'w-renjie-tiannan/luoyun-mupeiling-spring', skill: '落雲金光盾', passive: '煉丹與煉器成功率 +20%，節省 10% 丹材', mul: 1.1, body: '落雲金靈體', dualBonus: '分擔法術傷害＋陣法增幅' },
  { id: 'songyu', name: '宋玉', title: '落雲宗女修', level: 490, room: 'w-renjie-mulan/songyu-scout-post', skill: '碧波靈針', passive: '降低隨機遇敵與野外偷襲機率 -25%', mul: 1.05, body: '碧波靈體', dualBonus: '單體點控減速；閃避率 +10%' },
  { id: 'baiguoer', name: '白果兒', title: '大晉散修', level: 560, room: 'w-renjie-beiji/baiguoer-hermit-valley', skill: '靈果生機術', passive: '秘境寶箱／掉落稀有度提升 +12%', mul: 1.15, body: '冰髓寒魄體', dualBonus: '清除劇毒＋持續回血；可感應昊陰之石' },
  { id: 'liumei', name: '柳眉', title: '御靈宗聖女', level: 690, room: 'w-renjie-zhuimo/liumei-demon-pond', skill: '陰魔無相斬', passive: '魔功／煉體功法修煉速度 +18%', mul: 1.2, body: '陰魔體', dualBonus: '無視護盾暗系高傷；陰魔體使魔功反哺 +20%' },
  { id: 'hanyunzhi', name: '菡雲芝', title: '靈獸山／御靈宗女修', level: 420, room: 'w-renjie-jingzhou/tainan-market', skill: '靈獸協擊笛', passive: '靈寵餵養經驗與忠誠度獲取 +25%', mul: 1.1, body: '靈獸契體', dualBonus: '強化場上曲魂與靈寵攻防 +18%' },
  { id: 'bingfeng', name: '冰鳳', title: '極北冰海十級化形真靈', level: 960, room: 'w-renjie-beiji/xiaoji-frost-pool', skill: '萬載玄冰鳳域', passive: '全隊冰系抗性 +30%；探索極寒、空間節點與苦靈島地圖免受寒毒與空間亂流持續掉血', mul: 1.35, special: true, body: '寒冰真靈體', dualBonus: '大範圍極冰法傷＋降敵攻速 25%；與乾藍冰焰／太陰真火共鳴，《驚蟄十二變》天鳳變傷害 +25%' },
  { id: 'mingxin', name: '明馨仙子', title: '百巧院女修長老', level: 620, room: 'w-renjie-tiannan/baishou-forge-pavilion', skill: '百巧流火陣', passive: '後備欄：法寶與靈寵裝備鍛造／重鑄成功率 +25%，材料消耗 -15%', mul: 1.2, special: true, body: '百巧火靈體', dualBonus: '火系法器陣列連射並附加破甲 15%；雙修時提升主角法寶溫養速度 +20%' },
]);

export const RENJIE_WOMAN_BY_ID = Object.freeze(Object.fromEntries(RENJIE_WOMEN.map((w) => [w.id, w])));
export const RENJIE_SECT_BY_ID = Object.freeze(Object.fromEntries(RENJIE_SECTS.map((s) => [s.id, s])));
export const RENJIE_REGION_ROOM_TOTAL = RENJIE_ZONE_META.reduce((n, r) => n + r.rooms, 0); // 200（v127：190＋天南 2／極北 4／無邊海 4）
export default RENJIE_SECTS;
