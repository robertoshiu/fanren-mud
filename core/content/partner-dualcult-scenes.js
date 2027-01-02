// 古典雅緻雙修互動模組：階段、養元丹白名單、十景敘述、洞府／隨身空間氛圍、全 45 位道侶原著外貌形容與專屬對白（純資料與純函式）。

export const DUAL_CULT_STAGES = Object.freeze([
  Object.freeze({ id: 'chushi', name: '初試雲雨', minPts: 0, sessionMult: 1.00, cultBonus: 0 }),
  Object.freeze({ id: 'qinse', name: '琴瑟和鳴', minPts: 30, sessionMult: 1.08, cultBonus: 0.02 }),
  Object.freeze({ id: 'yushui', name: '魚水交歡', minPts: 100, sessionMult: 1.16, cultBonus: 0.04 }),
  Object.freeze({ id: 'lingrou', name: '靈肉相契', minPts: 240, sessionMult: 1.24, cultBonus: 0.06 }),
  Object.freeze({ id: 'yinyang', name: '陰陽圓滿', minPts: 500, sessionMult: 1.32, cultBonus: 0.08 }),
  Object.freeze({ id: 'daoguo', name: '道果同參', minPts: 1000, sessionMult: 1.40, cultBonus: 0.10 }),
]);

// 安全白名單養元丹藥（絕不消耗裝備、法寶、任務物、玉簡、破境丹或傀儡／靈寵素材）。
export const DUAL_CULT_PILLS = Object.freeze({
  'neili-pill': Object.freeze({ id: 'neili-pill', names: Object.freeze(['回氣丹', '凝元丹']), bonus: 1.25 }),
  'huiling-dan': Object.freeze({ id: 'huiling-dan', names: Object.freeze(['回靈丹']), bonus: 1.25 }),
  'peiyuan-dan': Object.freeze({ id: 'peiyuan-dan', names: Object.freeze(['培元丹']), bonus: 1.35 }),
  'lingyuan-dan': Object.freeze({ id: 'lingyuan-dan', names: Object.freeze(['靈元丹']), bonus: 1.40 }),
});

// 全 45 位雙修道侶原著外貌形容（依唯一規範 ID 索引：人界 24、靈界 13、仙界 8）。
export const PARTNER_APPEARANCES = Object.freeze({
  // ── 人界 24 位 ──
  'rj-nangong-wan': Object.freeze({
    appearance: '身著掩月宗素雅宮裝，肌膚勝雪、貌美如花，眉宇間既有大家閨秀的溫婉嫻雅，又隱透一絲結丹女修的清冷威儀，腕間朱雀環靈光微漾。',
    brief: '素雅宮裝、眉目溫婉如畫',
  }),
  'rj-ziling': Object.freeze({
    appearance: '一襲貼身紫色羅裙勾勒出曼妙身姿，一頭烏黑秀髮垂落腰際，瓜子臉上秋波流轉、唇若點朱，乃亂星海公認的第一絕色，舉手投足皆帶天生魅意。',
    brief: '紫裙曼妙、秋波流轉含魅',
  }),
  'rj-leshangshi': Object.freeze({
    appearance: '身穿慕蘭草原金紋青綠聖女法袍，容顏明豔高雅、神色清冷如霜，眉心點著草原聖禽靈紋，周身法力澎湃而自帶異域聖女之尊貴風儀。',
    brief: '青綠聖袍、眉目清冷高雅',
  }),
  'rj-meining': Object.freeze({
    appearance: '一襲素淨青衫，柳眉杏眼、瓜子臉蛋清秀可人，雖出身微寒卻眉宇間透著靈動溫柔，舉止輕盈如出谷幽蘭，自帶通玉鳳髓之清雅靈韻。',
    brief: '素淨青衫、清麗宛若幽蘭',
  }),
  'rj-chen-qiaoqian': Object.freeze({
    appearance: '身著黃楓谷淡黃法裙，五官端莊秀麗、眸光清澈如水，眉間常帶幾分大家族女子的端雅溫婉，舉止落落大方，眉眼深處藏著一抹執著柔情。',
    brief: '淡黃法裙、端莊溫婉如水',
  }),
  'rj-dong-xuaner': Object.freeze({
    appearance: '一襲嫣紅輕紗羅裙，眉眼如畫、桃花眼瀲灩含春，櫻唇微翹間眼波流轉生媚，天生媚骨令周身散發醉人幽香，笑靨明媚而嬌俏動人。',
    brief: '嫣紅輕紗、桃花眼瀲灩生媚',
  }),
  'rj-yuanyao': Object.freeze({
    appearance: '身著一襲素雅淺青長裙，容貌絕美如畫、眸若清泉，雖身處亂星海風波卻不染塵俗，眉宇間既有幾分楚楚動人的柔婉，又隱含堅毅靈氣。',
    brief: '淺青長裙、清麗楚楚動人',
  }),
  'rj-yanli': Object.freeze({
    appearance: '身著淡碧雲錦長裙，容貌秀美溫潤、眉目如畫，神色常帶幾分沉靜與關切，身姿纖巧婉約，舉止大方得體，如春風拂柳般令人心安。',
    brief: '淡碧雲裙、秀美溫潤婉約',
  }),
  'rj-ling-yuling': Object.freeze({
    appearance: '常以男裝白袍束髮示人，卸去偽裝後乃是一位英姿颯爽的絕色佳人，眉如遠山、目若星辰，既有天星宮少主的雍容貴氣，又兼具清麗脫俗之美。',
    brief: '白袍玉立、眉目如星含英氣',
  }),
  'rj-wensiyue': Object.freeze({
    appearance: '身著淡藍水袖長裙，鵝蛋臉兒清秀端麗，眉眼間如水月映波般溫柔清雅，舉止輕柔細膩，笑起來雙頰微現梨渦，自有一股江南閨秀的溫婉氣度。',
    brief: '淡藍水袖、溫柔清雅如水月',
  }),
  'rj-mupeiling': Object.freeze({
    appearance: '身穿落雲宗淺紫絲質長裙，膚白勝雪、五官精緻絕倫，柳眉微蹙間自帶三分清冷疏離與七分嬌柔脆弱，宛若一株臨風搖曳的幽谷幽蘭。',
    brief: '淺紫長裙、膚白勝雪帶疏離',
  }),
  'rj-songyu': Object.freeze({
    appearance: '身著一襲碧色宮裝長裙，身姿高挑勻稱、容顏明麗，鳳眸清亮而略帶驕矜，行事果決俐落，笑靨綻開時卻又難掩大家閨秀的靈動秀美。',
    brief: '碧色宮裝、明麗高挑帶英姿',
  }),
  'rj-liumei': Object.freeze({
    appearance: '常以素白薄紗輕遮玉容，隱約可見眉如墨畫、雙瞳幽深似水，一襲玄黑與月白交織的法裙飄逸靈動，眉宇間既有聖女的清冷高潔，又藏著驚心動魄的妖冶魅惑。',
    brief: '薄紗掩面、清冷中透妖冶',
  }),
  'rj-hanyunzhi': Object.freeze({
    appearance: '身穿靈獸山淡綠羅裙，圓潤清秀的臉龐滿是靈動朝氣，一雙大眼清澈狡黠，笑語盈盈間自帶少女般的純真柔情，舉止活潑而惹人憐愛。',
    brief: '淡綠羅裙、眸光清澈靈動',
  }),
  'rj-bingfeng': Object.freeze({
    appearance: '一襲銀白雪羽宮裝，青絲如墨垂肩，容顏冷豔絕世、肌膚宛若萬年玄冰雕琢般瑩白無瑕，眸光如寒星清冽，周身縈繞淡淡冰霧，高貴而不可方物。',
    brief: '銀白雪羽裝、冷豔絕世凝霜華',
  }),
  'rj-mingxin': Object.freeze({
    appearance: '身穿百巧院赤金繡紋宮裝，容顏端麗明媚，眉宇間透著煉器女長老的幹練與從容，指尖常縈靈火微芒，舉手投足皆顯成熟女修的雅韻風采。',
    brief: '赤金宮裝、端麗明媚透從容',
  }),
  'rj-yan-ruyan': Object.freeze({
    appearance: '身穿月白繡銀錦裙，天生冰肌玉骨、容顏秀美絕倫，眉眼清麗如畫卻帶著幾分世家少主的清傲與倔強，周身隱現冰天靈根的晶瑩清輝。',
    brief: '月白錦裙、冰肌玉骨清麗傲然',
  }),
  'rj-mo-caihuan': Object.freeze({
    appearance: '一襲素雅淡粉羅裙，雲鬢輕挽，明眸皓齒、嬌俏靈動，雙眼宛若秋水般清澈含情，笑起來溫婉可人，是凡塵中最令人魂牽夢縈的一抹溫柔倩影。',
    brief: '淡粉羅裙、明眸皓齒婉約含情',
  }),
  'rj-mo-yuzhu': Object.freeze({
    appearance: '身著素雅青碧長裙，容顏秀美端莊，眉眼間透著幾分沉穩機敏與溫柔體貼，舉止大方嫻雅，如美玉溫潤無瑕。',
    brief: '青碧長裙、秀美端莊如溫玉',
  }),
  'rj-mo-fengwu': Object.freeze({
    appearance: '一襲緋紅勁裝羅裙，柳眉斜飛入鬢、眸光璀璨，身姿曼妙卻帶著江湖俠女的颯爽英氣，笑聲清脆爽朗，明豔照人。',
    brief: '緋紅羅裙、眉目明豔透颯爽',
  }),
  'rj-xin-ruyin': Object.freeze({
    appearance: '身著一襲素白青邊儒裙，身形清瘦纖弱、面色略帶病態的蒼白，然而一雙明眸澄澈如星、閃耀著洞徹古陣的絕世聰慧，清麗溫婉令人疼惜。',
    brief: '素白儒裙、清瘦靈慧眸如星',
  }),
  'rj-lin-yinping': Object.freeze({
    appearance: '身著突兀族銀白鑲金聖女法衣，額飾靈玉抹額，五官精緻立體、氣質清雅高華，眉眼間沉靜如雪原明月，舉止從容自若，頗具聖殿威儀。',
    brief: '銀白聖衣、清雅高華如雪月',
  }),
  'rj-nie-ying': Object.freeze({
    appearance: '身著黃楓谷嫩綠宮裝，瓜子臉兒白皙清秀，眉目溫婉如春風細雨，髮間斜簪一枝青玉花釵，周身常帶淡淡靈草清香，溫柔可親。',
    brief: '嫩綠宮裝、溫婉清秀帶藥香',
  }),
  'rj-zhong-weiniang': Object.freeze({
    appearance: '身著黃楓谷赤紅修身道裝，長髮以金環高束，容貌俏麗明快，眉宇間透著劍修特有的銳利與爽朗，一顰一笑皆顯靈秀英氣。',
    brief: '赤紅道裝、俏麗明快透劍意',
  }),

  // ── 靈界 13 位 ──
  'lj-yinyue': Object.freeze({
    appearance: '身披一襲銀白狐裘錦袍，銀灰如月華般的長髮隨風輕揚，容顏妖嬈絕美、眉目如畫，一雙燦金異瞳兼具妖族靈狐的嫵媚狡黠與雪嶺聖女的清冷高貴。',
    brief: '銀白狐裘、月華長髮燦金眸',
  }),
  'lj-bingpo-xianzi': Object.freeze({
    appearance: '一襲素白廣袖羽衣飄舉，青絲如瀑間綴著晶瑩冰釵，面容絕美而冷若冰霜，眉睫彷彿凝著細碎霜華，雙眸幽深澄澈，自有一股大乘仙子睥睨寒淵的出塵氣韻。',
    brief: '素白羽衣、眉睫凝霜清冷出塵',
  }),
  'lj-ziling': Object.freeze({
    appearance: '身穿一襲繡著暗紫曼陀羅花影的魔道宮裝，玉肌微透瑩光、青絲如墨垂腰，歷經魔界淬鍊後容顏愈發傾國傾城，眉眼間妖豔絕倫卻獨對意中人藏著深沉溫柔。',
    brief: '暗紫花影魔衣、傾城絕豔含柔情',
  }),
  'lj-yuanyao': Object.freeze({
    appearance: '一襲玄青輕紗長裙隨鬼霧輕拂，面容清麗無雙、膚白如玉，轉修鬼道後眉目間平添一抹幽深神秘的冷豔韻致，眸光流轉卻依舊純澈深情。',
    brief: '玄青輕紗、膚白如玉透冷豔',
  }),
  'lj-ying-xianzi': Object.freeze({
    appearance: '身著粉紫織錦薄紗法裙，容顏嬌豔欲滴、眉眼含魅，纖腰不盈一握，舉手投足間衣袂隱隱飄散奇異櫻香，笑靨如花卻深藏修羅蛛族少主的詭譎靈動。',
    brief: '粉紫薄紗、嬌豔含魅帶幽香',
  }),
  'lj-lan-yao': Object.freeze({
    appearance: '身穿一襲碧藍水紋輕羅長裙，容貌清純秀美、眸若碧海寒星，烏髮披肩點綴珍珠髮飾，氣質如深海靈泉般澄淨靈動，盈盈一笑頗具空魚族靈女之韻。',
    brief: '碧藍水紋裙、清純靈動眸如星',
  }),
  'lj-liu-shuier': Object.freeze({
    appearance: '身著一襲淡藍玄冰羅裙，容顏清秀絕俗、眸光純澈靈動，白皙玉顏帶著冰海仙子的清冷氣質，眉宇間既聰慧堅毅，對韓立又滿懷敬慕依戀。',
    brief: '淡藍冰羅裙、清秀絕俗眸純澈',
  }),
  'lj-lei-lan': Object.freeze({
    appearance: '一襲紫金修身戰裙，青絲高束成馬尾，容顏俏麗明豔而英氣勃勃，腕間常有細碎紫雷電弧跳躍，雙眸如電光般澄亮果敢，頗具飛靈族天鵬聖地天驕之姿。',
    brief: '紫金戰裙、俏麗英氣繞紫雷',
  }),
  'lj-bingfeng-true': Object.freeze({
    appearance: '一襲晶瑩冰藍真靈羽袍，雪膚玉顏冷豔絕倫，青絲間微泛冰晶流光，回復真靈冰鳳本體後氣韻愈發尊貴孤高，冷漠眉目唯獨面對道侶時悄然融霜。',
    brief: '冰藍羽袍、雪膚玉顏孤高融霜',
  }),
  'lj-baohua-avatar': Object.freeze({
    appearance: '一襲素白長裙赤足踏花，容顏與寶花始祖一般絕美無雙、一頭青絲垂落腰間，神色平靜淡然卻透著洞悉世事的慧黠，周身隱有百花幻影流轉生香。',
    brief: '素白長裙赤足、青絲垂腰絕美無雙',
  }),
  'lj-ye-ying': Object.freeze({
    appearance: '身著一襲藕荷色世家宮裝，容貌端莊絕美、眉目如畫，玉骨冰肌間隱透天鳳血脈的溫潤暖韻，氣質嫻雅沉靜而深具大家風範。',
    brief: '藕荷宮裝、端莊絕美蘊鳳韻',
  }),
  'lj-zhu-guoer': Object.freeze({
    appearance: '身著一襲朱紅鑲金俏麗短裙，圓眸清亮、雙頰微紅，容顏甜美可人而洋溢蓬勃朝氣，笑靨明媚如初春朝陽，生性純良靈動。',
    brief: '朱紅俏裙、明眸甜美若朝陽',
  }),
  'lj-baohua-shizu': Object.freeze({
    appearance: '身穿一襲素雅白裙，一頭青絲如瀑，赤足踏花而立，面容絕美、姿容無雙，擁有極高的智慧，被稱為「智魔」。',
    brief: '素雅白裙、一頭青絲、姿容無雙',
  }),

  // ── 仙界 8 位 ──
  'xj-ganjiuzhen': Object.freeze({
    appearance: '戴著無常盟紅級鬼面時神秘莫測，摘下面具後露出一張絕美冷豔的傾城玉顏；一襲玄紅修身仙裙勾勒高挑身姿，眸光深邃銳利、氣場強大而從容。',
    brief: '玄紅仙裙、絕美冷豔眸光深邃',
  }),
  'xj-luyuqing': Object.freeze({
    appearance: '身著一襲天藍鑲銀仙裙，容貌絕美清冷、宛若冰雕玉琢，一雙異瞳偶閃幽光，氣質沉靜寡言卻自帶無生劍宗傳人的清冽鋒芒。',
    brief: '天藍仙裙、清冷絕美若冰玉',
  }),
  'xj-miaofa-xianzun': Object.freeze({
    appearance: '一襲纖塵不染的素白寬袖仙袍，雲鬢高挽玉簪，面容端莊秀美、仙氣飄渺，雙眸澄澈洞明，周身似有無形法則微光流轉，雍容高華如九天玄女。',
    brief: '素白仙袍、端莊仙氣若九天玄女',
  }),
  'xj-chimeng': Object.freeze({
    appearance: '身著一襲耀眼金紅宮裝，容顏明豔張揚、眉目如畫，青絲間金步搖輕晃，身姿修長曼妙，眸中帶著幾分倔強熾烈與仙宮聖女的嬌貴英姿。',
    brief: '金紅宮裝、明豔熾烈透英姿',
  }),
  'xj-nangong-wan': Object.freeze({
    appearance: '一襲雪白流雲仙裙，一頭烏黑青絲如瀑垂落，容顏絕美無瑕、仙韻盎然，眉宇間洗盡歲月鉛華卻更顯溫婉雍容，眸中深情歷經萬載重逢愈加醇厚。',
    brief: '雪白仙裙、溫婉雍容仙韻盎然',
  }),
  'xj-yunni': Object.freeze({
    appearance: '身穿燭龍道淡金流雲仙袍，容貌秀雅端麗、肌膚瑩潤如玉，舉手投足沉穩幹練，眉眼間透著副道主的溫厚威儀與洞明人情的溫柔氣度。',
    brief: '淡金仙袍、秀雅端麗溫厚從容',
  }),
  'xj-lanyan': Object.freeze({
    appearance: '身著一襲水藍輕紗仙裙，膚如凝脂、眉眼妖媚中帶著幾分楚楚清雅，身負天狐血脈令其舉止顧盼生輝、靈韻天成，一雙美眸彷彿能看穿時光流影。',
    brief: '水藍輕紗、眉眼生輝蘊狐韻',
  }),
  'xj-bai-suyuan': Object.freeze({
    appearance: '身著一襲素白點翠宮裙，容顏清麗脫俗、宛若寒泉映雪，氣質溫婉恬靜卻自帶北寒玄冰的清冽空靈，舉止嫻靜柔美。',
    brief: '素白宮裙、清麗空靈若寒泉映雪',
  }),
});

const _BASE_NAME_TO_ID = Object.freeze({
  南宮婉: 'rj-nangong-wan',
  紫靈: 'rj-ziling',
  樂上師: 'rj-leshangshi',
  梅凝: 'rj-meining',
  陳巧倩: 'rj-chen-qiaoqian',
  董萱兒: 'rj-dong-xuaner',
  元瑤: 'rj-yuanyao',
  妍麗: 'rj-yanli',
  凌玉靈: 'rj-ling-yuling',
  文思月: 'rj-wensiyue',
  慕沛靈: 'rj-mupeiling',
  宋玉: 'rj-songyu',
  柳眉: 'rj-liumei',
  菡雲芝: 'rj-hanyunzhi',
  冰鳳: 'rj-bingfeng',
  明馨仙子: 'rj-mingxin',
  燕如嫣: 'rj-yan-ruyan',
  墨彩環: 'rj-mo-caihuan',
  墨玉珠: 'rj-mo-yuzhu',
  墨鳳舞: 'rj-mo-fengwu',
  辛如音: 'rj-xin-ruyin',
  林銀屏: 'rj-lin-yinping',
  聶盈: 'rj-nie-ying',
  鍾衛娘: 'rj-zhong-weiniang',
  銀月: 'lj-yinyue',
  冰魄仙子: 'lj-bingpo-xianzi',
  櫻仙子: 'lj-ying-xianzi',
  藍藥: 'lj-lan-yao',
  柳水兒: 'lj-liu-shuier',
  雷蘭: 'lj-lei-lan',
  寶花分身: 'lj-baohua-avatar',
  葉穎: 'lj-ye-ying',
  朱果兒: 'lj-zhu-guoer',
  寶花始祖: 'lj-baohua-shizu',
  甘九真: 'xj-ganjiuzhen',
  陸雨晴: 'xj-luyuqing',
  妙法仙尊: 'xj-miaofa-xianzun',
  赤夢: 'xj-chimeng',
  雲霓: 'xj-yunni',
  藍顏: 'xj-lanyan',
  白素媛: 'xj-bai-suyuan',
});

export function partnerAppearanceOf(partnerDefOrRef) {
  if (partnerDefOrRef && typeof partnerDefOrRef === 'object') {
    const id = String(partnerDefOrRef.id || '').trim();
    if (id && PARTNER_APPEARANCES[id]) return PARTNER_APPEARANCES[id];
    const origId = String(partnerDefOrRef.origId || '').trim();
    if (origId && PARTNER_APPEARANCES[origId]) return PARTNER_APPEARANCES[origId];
    const bn = String(partnerDefOrRef.name || '').replace(/（.*?）/g, '').replace(/\(.*?\)/g, '').trim();
    const mapped = _BASE_NAME_TO_ID[bn];
    if (mapped && PARTNER_APPEARANCES[mapped]) return PARTNER_APPEARANCES[mapped];
    const body = partnerDefOrRef.body ? `身具【${partnerDefOrRef.body}】，` : '';
    return { appearance: `${body}姿容清雅、靈韻出塵。`, brief: '姿容清雅、靈韻出塵' };
  }
  const key = String(partnerDefOrRef || '').trim();
  if (key && PARTNER_APPEARANCES[key]) return PARTNER_APPEARANCES[key];
  const bn = key.replace(/（.*?）/g, '').replace(/\(.*?\)/g, '').trim();
  const mapped = _BASE_NAME_TO_ID[bn];
  if (mapped && PARTNER_APPEARANCES[mapped]) return PARTNER_APPEARANCES[mapped];
  return { appearance: '姿容清雅、靈韻出塵。', brief: '姿容清雅、靈韻出塵' };
}

export const DUAL_CULT_SCENES = Object.freeze([
  Object.freeze({
    id: 'chunfeng-yidu',
    title: '春風一度',
    text: '錦帳低垂，蘭麝微薰。你與{brief}的{name}並膝坐於{venue}玉榻之上，十指相扣間，兩股真元如暖流般徐徐交匯；一夕春風一度，衣袂輕落如花瓣紛飛，彼此氣機漸融，身心俱入忘機之境。',
  }),
  Object.freeze({
    id: 'yushui-zhihuan',
    title: '魚水之歡',
    text: '燈影搖紅，靜室清輝如水。{name}({brief})眉目含情，輕依你懷中，隨著心法周天流轉，你二人如游魚入清泉、甘霖潤禾苗，盡享魚水之歡；真元往復周流百脈，丹田溫熱如浴陽春。',
  }),
  Object.freeze({
    id: 'yunyu-jiaorong',
    title: '雲雨交融',
    text: '紗幔隨靈風輕盪，{venue}內霧氣氤氳如煙。你引動陰陽二氣，與{brief}的{name}呼吸相和、神識相牽，霎時間雲雨交融，剛柔並濟；兩道靈光在周身結成太極流轉，雜質盡數逼出體外。',
  }),
  Object.freeze({
    id: 'wushan-yunyu',
    title: '巫山雲雨',
    text: '夜色澄明，靈燈漸暗。你與{name}({brief})相視而笑，緩緩解下法衣外袍，但覺幽香襲人、玉溫香軟。一番巫山雲雨過後，靈力如江河奔海，兩人皆覺經脈寬闊清朗、神魂飽滿。',
  }),
  Object.freeze({
    id: 'luanfeng-heming',
    title: '鸞鳳和鳴',
    text: '青煙嫋嫋，禁制光幕隔絕塵囂。{brief}的{name}玉手輕抵你胸口，引出一縷本源靈氣，你隨即回渡純陽真元；頃刻間如鸞鳳和鳴、清音繞樑，陰陽兩股力量互為羽翼，節節攀升。',
  }),
  Object.freeze({
    id: 'lingrou-xiangqi',
    title: '靈肉相契',
    text: '靜室陣紋亮起柔和微光，{venue}內萬籟俱寂。你與{brief}的{name}褪去修途防備，神念毫無保留地相擁交疊，真正體悟靈肉相契之妙；彼此武學印記與道心感悟亦在溫存間悄然互補。',
  }),
  Object.freeze({
    id: 'hongxiu-tianxiang',
    title: '紅袖添香',
    text: '檀香初燃，茶煙細細。{name}({brief})先以紅袖添香，替你拭去眉間風塵，隨後輕啟朱唇、吐氣如蘭，引領你共參雙修要訣。溫香軟玉間，真氣綿延不絕，宛若春潮夜湧。',
  }),
  Object.freeze({
    id: 'huajian-gongzui',
    title: '花間共醉',
    text: '靈氣凝成點點繁花光雨，輕灑於{venue}榻畔。你攬過{brief}的{name}纖腰，於花間共醉、柔情蜜意難捨難分；每一次吐納交感，皆令周身靈脈如被甘露洗滌，澄澈異常。',
  }),
  Object.freeze({
    id: 'yinyang-heji',
    title: '陰陽合濟',
    text: '紅燭搖影，清光流溢。你盤膝擁住{name}({brief})，依心法運轉周天，但覺一剛一柔、一陰一陽水到渠成，正合陰陽合濟之大道；真元化作細密靈霧，緩緩沉入丹田深處。',
  }),
  Object.freeze({
    id: 'shuiru-jiaorong',
    title: '水乳交融',
    text: '月華透過陣法映入{venue}，灑在相依相偎的兩道身影之上。你與{brief}的{name}情意綿綿，真元與心神宛如水乳交融，難分彼此；收功之際，二人相視莞爾，修為與默契俱進一籌。',
  }),
]);

export const VENUE_ATMOSPHERE = Object.freeze({
  cave: Object.freeze({
    hall: '洞府聚靈閉關室四壁靈紋生輝，地脈靈氣源源湧聚，正是最宜閉戶雙修之所。',
    chamber: '百草靈藥圃藥香清幽，翠竹掩映石榻，靈霧繚繞如仙家洞天。',
    immortal_spring: '太虛靈泉熱氣氤氳，碧波微漾，溫潤泉霧令周身經脈舒泰無比。',
    time_tower: '洞天歲月塔內光陰緩行，一夕纏綿靜修彷彿參悟數日大道。',
    default: '自家洞府禁制嚴密，外界塵囂難入，二人得以安心放下戒備、共參陰陽。',
  }),
  pocket: Object.freeze({
    'jiezi-hall': '隨身芥子空間青玉為階、清氣縈繞，方寸之間自成靜謐天地。',
    'jiezi-garden': '芥子靈田泉聲細碎、藥草芬芳，靈霧輕裹竹榻，倍添雅趣。',
    'huazhi-hall': '花枝主殿玉梁瓊宇、仙韻初成，濃郁靈氣隨陣紋緩緩旋轉。',
    'nuancui-pavilion': '暖翠花軒珠簾碧瓦、百花長開，錦帳紅燭映得滿室生春，正是道侶幽居佳處。',
    'xuantian-herb-garden': '玄天靈藥園靈霧如紗，萬年靈草吐露清芬，為雙修平添數分生機。',
    'time-spirit-tower': '掌天洞天歲月聚靈塔內時光加速，光陰流轉間，春風一度亦抵外界十日苦修。',
    default: '隨身洞天空間與世隔絕，溫馨清雅，最宜道侶相依共修。',
  }),
});

export const PARTNER_DUAL_DIALOGUES = Object.freeze({
  // ── 人界篇（含全部 24 位道侶）──
  南宮婉: Object.freeze([
    '「夫君，方才陰陽相融，我感覺《素女輪迴功》的瓶頸竟鬆動了幾分……」',
    '「既已為道侶，不必再拘禮了；今宵清月正好，且再陪我多坐一會兒。」',
  ]),
  紫靈: Object.freeze([
    '「能與道友於此靜謐處忘卻恩怨、共參長生，紫靈此生足矣。」',
    '「方才你真元剛猛中帶著溫存，倒教我有些……移不開眼了。」',
  ]),
  樂上師: Object.freeze([
    '「慕蘭草原風雪凜冽，唯有在此處卸下聖袍法器，方覺片刻清寧。」',
    '「本聖女向來矜持清冷，唯獨在你懷中……竟也願卸去幾分防備。」',
  ]),
  梅凝: Object.freeze([
    '「通玉鳳髓之體易聚陰氣，幸得道友純陽真元溫養，如今身心皆覺輕盈。」',
    '「梅凝不求名分赫赫，只願常伴君側，共參大道。」',
  ]),
  陳巧倩: Object.freeze([
    '「師兄……自當年一別，總算能這樣靜靜地靠在你肩頭。」',
    '「木靈氣息溫潤平和，願能助師兄撫平連日奔波的疲憊。」',
  ]),
  董萱兒: Object.freeze([
    '「哎呀，明明修的都是正經雙修心法，怎麼反倒教人家臉紅成這樣……」',
    '「算你有點良心，知道回洞府陪我，這縷真元便宜你啦。」',
  ]),
  元瑤: Object.freeze([
    '「多虧你一路照拂，這番雙修後，元瑤體內陰寒之氣也溫潤了許多。」',
    '「紅燭微明，能與你相偎相依，便是修途最難得的暖意。」',
  ]),
  妍麗: Object.freeze([
    '「多謝道友一路護持我們師姐妹；方才這番雙修，連神魂裡的疲憊都散去了。」',
    '「元瑤性子柔弱，有你這般溫潤照拂，師姐也就放心多了。」',
  ]),
  凌玉靈: Object.freeze([
    '「平日總要束髮男裝、裝作沉穩少主，也就只有對著你，才能安心做回女兒身。」',
    '「星宮風雨再大，能與你並肩共修一夕，倒教我覺得一切擔子都輕了。」',
  ]),
  文思月: Object.freeze([
    '「亂星海波濤洶湧，唯有在你的洞府中，思月方能安心歇息。」',
    '「你我真元互渡，倒像潮汐相生般契合呢。」',
  ]),
  慕沛靈: Object.freeze([
    '「起初不過名義侍妾，誰料朝夕相伴間，竟真的動了凡心……」',
    '「你這般溫柔相待，教沛靈又如何還繃得住那點疏離之色。」',
  ]),
  宋玉: Object.freeze([
    '「哼，既答應與你結侶，我宋玉自不會敷衍——今夜便助你穩固丹田。」',
    '「真元收放頗有章法，倒沒枉費我一番心血。」',
  ]),
  柳眉: Object.freeze([
    '「素白面紗摘與不摘，如今在你面前早已無甚差別……」',
    '「陰魔體本最擅媚惑人心，可方才這番雲雨交融，倒像是你把本聖女也俘虜了。」',
  ]),
  菡雲芝: Object.freeze([
    '「韓兄，雲芝採來的靈花正好添香，這一回雙修感覺舒服極了。」',
    '「下次出門歷練，可別再忘了帶我一起呀。」',
  ]),
  冰鳳: Object.freeze([
    '「真靈鳳體從不輕易與人親近，也就只有你……能教我卸下這身寒霜。」',
    '「冰與火相濟、陰與陽相合，方是大道至理。」',
  ]),
  明馨仙子: Object.freeze([
    '「平日只顧著控火煉器，想不到這雙修心法竟比溫養法寶還講究火候呢。」',
    '「你這真元沉穩如精金，往後煉器淬寶倒多了位絕佳幫手。」',
  ]),
  燕如嫣: Object.freeze([
    '「冰心玉體向來畏寒又高傲，偏偏遇上你便化作了繞指柔水。」',
    '「天靈根與你陰陽相合，這番進益確實非同小可。」',
  ]),
  墨彩環: Object.freeze([
    '「雖無靈根難隨你御劍九天，但能在此春風一度、伴你左右，彩環便心滿意足。」',
    '「韓大哥，你的手好暖……若能一直停在這一刻該有多好。」',
  ]),
  墨玉珠: Object.freeze([
    '「姐妹三人裡數我心思細些，方才感應到你真元微滯，已替你順了一遍。」',
    '「這洞府布置得倒也雅緻，往後可得常回來陪我們姐妹說說話。」',
  ]),
  墨鳳舞: Object.freeze([
    '「哼，平時總見你冷著臉籌謀，原來溫柔起來也教人招架不住。」',
    '「痛快！這番陰陽合濟後，連我那兩口雙刀的心法都更順手了。」',
  ]),
  辛如音: Object.freeze([
    '「這靜室陣紋我已悄悄調過，靈氣流轉正好配合雙修，不會外洩一絲。」',
    '「龍吟之體本易反噬，多虧與你靈肉相契，竟比單修順暢十倍。」',
  ]),
  林銀屏: Object.freeze([
    '「堂堂突兀聖女與你並肩共修，這份情義，你可得牢牢記在心底。」',
    '「聖殿清規再嚴，也束不住今宵一室春意。」',
  ]),
  聶盈: Object.freeze([
    '「師弟，藥園裡的靈草都照料妥了，今夜便安心歇息共修吧。」',
    '「黃楓故人難得聚首，這般清靜相守真是難得。」',
  ]),
  鍾衛娘: Object.freeze([
    '「劍修講究一往無前，想不到這雙修調息，竟也能讓劍意更添幾分圓融。」',
    '「師弟好生修煉，明日咱們再試試劍招配合！」',
  ]),

  // ── 靈界篇（含全部 13 位道侶與跨界版本）──
  銀月: Object.freeze([
    '「主人～銀月這身元陰靈氣溫養許久，正好與你水乳交融、同進大道。」',
    '「有這處安穩洞天，總算不必整日擔驚受怕，能安心依在你身畔。」',
  ]),
  冰魄仙子: Object.freeze([
    '「玄霜萬載，唯獨在你身畔，這顆久凍的道心竟也泛起幾分漣漪。」',
    '「今宵月色清絕，且再與本仙子合修一周天。」',
  ]),
  'lj-ziling': Object.freeze([
    '「身處魔界波詭雲譎之中，唯獨你這處靜室令紫靈安心卸下所有心防。」',
    '「歷經滄桑容顏愈盛，可這顆心，始終只繫在你一人身上。」',
  ]),
  'lj-yuanyao': Object.freeze([
    '「轉修鬼道後終日與陰霧為伴，唯有在你懷裡，元瑤才覺自己仍是鮮活溫熱的。」',
    '「自地淵脫困至今，幸得你不離不棄，方有今宵這般安穩春風。」',
  ]),
  櫻仙子: Object.freeze([
    '「咯咯，旁人聞著我這身櫻香只怕魂飛魄散，偏偏道友敢將我攬入懷中呢。」',
    '「修羅蛛一族從不輕信外人，但與你這番魚水之歡，倒教本少主頗為捨不得。」',
  ]),
  藍藥: Object.freeze([
    '「深海寂寥萬里，多虧你一路照拂藍藥，讓我看見這般廣闊溫暖的天地。」',
    '「空魚水靈最喜清澈純陽之氣，與你共修時舒服得連髮簪珍珠都要泛光啦。」',
  ]),
  柳水兒: Object.freeze([
    '「師尊……不，夫君，玄冰寒氣已悉數化作清涼靈露，助你滌蕩心神。」',
    '「能一直陪在你身邊參悟冰海大道，水兒什麼也不怕。」',
  ]),
  雷蘭: Object.freeze([
    '「風雷雙翼收起來時，其實我也很喜歡這樣安安靜靜地靠著你。」',
    '「痛快！真元激盪如雷動春宵，下次可不許輸我半籌！」',
  ]),
  'lj-bingfeng-true': Object.freeze([
    '「回復真靈冰鳳本體後，萬載孤高竟獨獨折於你手——真是宿命難違。」',
    '「收起這身寒羽吧，今宵本仙子便陪你靜享片刻溫存。」',
  ]),
  寶花分身: Object.freeze([
    '「分身雖只承本尊幾分氣機，這番雲雨交融卻也教花意綻放、受益匪淺。」',
    '「待你修為再進，或許本尊也會樂於與你再續今宵之緣。」',
  ]),
  葉穎: Object.freeze([
    '「葉家《涅磐聖靈大法》最講究水乳交融、血脈互振，道友可還覺得受用？」',
    '「天淵外風雲詭譎，能於別苑靜室與你雙修片刻，實乃難得清福。」',
  ]),
  朱果兒: Object.freeze([
    '「多謝你救我出離萬奴塔，朱果兒願以赤誠靈心，長久相伴共修。」',
    '「《素女輪迴功》運轉得這般順暢，全靠你的真元引導呀。」',
  ]),
  寶花始祖: Object.freeze([
    '「世人皆稱本座『智魔』、算盡魔界乾坤，殊不知於此素白花帳之間，亦願為你垂下一頭青絲、共度春風。」',
    '「這一襲素雅白裙只為懂我之人而解；方才陰陽相融，倒比卜算千載玄機更教人心折。」',
  ]),

  // ── 仙界篇（含全部 8 位道侶與重逢版本）──
  甘九真: Object.freeze([
    '「摘下這枚紅級鬼面，在靜室裡便沒有什麼輪迴殿聖女，只有依偎著你的甘九真。」',
    '「記住今日共修的心印，往後無論身在何界，我都能感應到你。」',
  ]),
  陸雨晴: Object.freeze([
    '「平日總教人覺著我冷若冰霜，也就只有你……能融化我眸底那抹幽寒。」',
    '「前世今生的因果糾纏難解，幸好此刻留在身邊的是你。」',
  ]),
  妙法仙尊: Object.freeze([
    '「五行輪轉，生生不息。能與道友靈肉相契、共證真仙妙理，實乃大道之幸。」',
    '「塵緣亦是道緣，今宵便不談宗門世事，只享片刻清歡。」',
  ]),
  赤夢: Object.freeze([
    '「金火交輝，剛烈之中自有纏綿；這一場雙修可不輸一場暢快大戰。」',
    '「仙路漫漫，能有個旗鼓相當的道侶相依，倒是痛快。」',
  ]),
  'xj-nangong-wan': Object.freeze([
    '「歷經萬載分離、記憶重甦，終得與夫君再著素白仙裙相依，婉兒此生再無遺憾。」',
    '「無論人界、靈界抑或仙界，只要有你在側，便處處都是歸宿。」',
  ]),
  雲霓: Object.freeze([
    '「燭龍道庶務繁冗，難得偷得浮生半日閒，與道友於此靜修一番。」',
    '「流雲無形、真情有跡，方才那一刻，雲霓記下了。」',
  ]),
  藍顏: Object.freeze([
    '「時光匆匆，唯望與你共參的這一瞬春風，能長留真言記憶之中。」',
    '「五行與時間法則皆在方才交感時有所進益，真是意外之喜。」',
  ]),
  白素媛: Object.freeze([
    '「寒泉清冷，幸有你真元相暖；這般魚水之歡，倒教素媛戀上了塵寰溫度。」',
    '「靜室無人打擾，再陪我溫習一遍心法吧。」',
  ]),
});

export function renderDualCultNarrative({
  venue = {},
  partnerDef = null,
  partnerName = '道侶',
  stage = DUAL_CULT_STAGES[0],
  arts = {},
  intimacy = 1,
  isMoSisters = false,
  index = 0,
} = {}) {
  const safeName = String(partnerName || '道侶').trim();
  const vType = venue.venueType === 'pocket' ? 'pocket' : 'cave';
  const vMap = VENUE_ATMOSPHERE[vType] || VENUE_ATMOSPHERE.cave;
  const atmosphere = vMap[venue.roomKey] || vMap.default;
  const venueLabel = venue.venueName || (vType === 'pocket' ? '隨身空間' : '洞府靜室');

  const app = partnerAppearanceOf(partnerDef || safeName);
  const portrait = `${safeName}${app.appearance}`;

  const sceneObj = DUAL_CULT_SCENES[Math.abs(Math.floor(Number(index) || 0)) % DUAL_CULT_SCENES.length];
  const scene = sceneObj.text
    .replaceAll('{name}', safeName)
    .replaceAll('{venue}', venueLabel)
    .replaceAll('{brief}', app.brief);

  const artParts = ['《顛鳳培元功》陰陽周天圓融流轉'];
  if (arts.learned && arts.yinlong && arts.niepan) {
    artParts.push('【三法涅槃・鳳鳴九天】三心法同頻激盪，隱有赤鳳虛影盤旋帳頂');
  } else if (arts.learned && arts.niepan) {
    artParts.push('《涅磐聖靈大法》天鳳真血溫熱如焰，洗髓易骨');
  } else if (arts.learned && arts.yinlong) {
    artParts.push('【龍鳳和鳴】雙心法相生相濟，真元轉化愈發精純');
  }
  if (isMoSisters) {
    artParts.push('【墨府三嬌】靈犀相通，幽香間更添一份眷戀與默契');
  }
  const artNote = artParts.join('；') + '。';

  const idKey = partnerDef?.id ? String(partnerDef.id).trim() : '';
  const lines = (idKey && PARTNER_DUAL_DIALOGUES[idKey]) || PARTNER_DUAL_DIALOGUES[safeName];
  let partnerLine;
  if (lines?.length) {
    const pick = lines[(Math.max(1, Number(intimacy) || 1) - 1) % lines.length];
    partnerLine = `${safeName}雙頰微暈，${app.brief}，美目含波地輕聲道：${pick}`;
  } else {
    partnerLine = `${safeName}雙頰微暈，${app.brief}，柔聲道：「與道友這番${sceneObj.title}，真元精進不少；往後願常伴君側，同證大道。」`;
  }

  const fullText = [
    `{CYN}${atmosphere}{NOR}`,
    `{HIC}【芳容映目】${portrait}{NOR}`,
    `{HIM}【雙修・${sceneObj.title}｜${stage?.name || '初試雲雨'}】{NOR}${scene}`,
    `{HIY}${artNote}{NOR}`,
    `{HIW}${partnerLine}{NOR}`,
  ].join('\n');

  return {
    title: sceneObj.title,
    atmosphere,
    appearance: app.appearance,
    brief: app.brief,
    portrait,
    scene,
    artNote,
    partnerLine,
    fullText,
  };
}
