// 古典雅緻雙修互動模組：階段、養元丹白名單、十景敘述、洞府／隨身空間氛圍與道侶專屬對白（純資料與純函式）。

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

export const DUAL_CULT_SCENES = Object.freeze([
  Object.freeze({
    id: 'chunfeng-yidu',
    title: '春風一度',
    text: '錦帳低垂，蘭麝微薰。你與{name}並膝坐於{venue}玉榻之上，十指相扣間，兩股真元如暖流般徐徐交匯；一夕春風一度，衣袂輕落如花瓣紛飛，彼此氣機漸融，身心俱入忘機之境。',
  }),
  Object.freeze({
    id: 'yushui-zhihuan',
    title: '魚水之歡',
    text: '燈影搖紅，靜室清輝如水。{name}眉目含情，輕依你懷中，隨著心法周天流轉，你二人如游魚入清泉、甘霖潤禾苗，盡享魚水之歡；真元往復周流百脈，丹田溫熱如浴陽春。',
  }),
  Object.freeze({
    id: 'yunyu-jiaorong',
    title: '雲雨交融',
    text: '紗幔隨靈風輕盪，{venue}內霧氣氤氳如煙。你引動陰陽二氣，與{name}呼吸相和、神識相牽，霎時間雲雨交融，剛柔並濟；兩道靈光在周身結成太極流轉，雜質盡數逼出體外。',
  }),
  Object.freeze({
    id: 'wushan-yunyu',
    title: '巫山雲雨',
    text: '夜色澄明，靈燈漸暗。你與{name}相視而笑，緩緩解下法衣外袍，但覺幽香襲人、玉溫香軟。一番巫山雲雨過後，靈力如江河奔海，兩人皆覺經脈寬闊清朗、神魂飽滿。',
  }),
  Object.freeze({
    id: 'luanfeng-heming',
    title: '鸞鳳和鳴',
    text: '青煙嫋嫋，禁制光幕隔絕塵囂。{name}玉手輕抵你胸口，引出一縷本源靈氣，你隨即回渡純陽真元；頃刻間如鸞鳳和鳴、清音繞樑，陰陽兩股力量互為羽翼，節節攀升。',
  }),
  Object.freeze({
    id: 'lingrou-xiangqi',
    title: '靈肉相契',
    text: '靜室陣紋亮起柔和微光，{venue}內萬籟俱寂。你與{name}褪去修途防備，神念毫無保留地相擁交疊，真正體悟靈肉相契之妙；彼此武學印記與道心感悟亦在溫存間悄然互補。',
  }),
  Object.freeze({
    id: 'hongxiu-tianxiang',
    title: '紅袖添香',
    text: '檀香初燃，茶煙細細。{name}先以紅袖添香，替你拭去眉間風塵，隨後輕啟朱唇、吐氣如蘭，引領你共參雙修要訣。溫香軟玉間，真氣綿延不絕，宛若春潮夜湧。',
  }),
  Object.freeze({
    id: 'huajian-gongzui',
    title: '花間共醉',
    text: '靈氣凝成點點繁花光雨，輕灑於{venue}榻畔。你攬過{name}纖腰，於花間共醉、柔情蜜意難捨難分；每一次吐納交感，皆令周身靈脈如被甘露洗滌，澄澈異常。',
  }),
  Object.freeze({
    id: 'yinyang-heji',
    title: '陰陽合濟',
    text: '紅燭搖影，清光流溢。你盤膝擁住{name}，依心法運轉周天，但覺一剛一柔、一陰一陽水到渠成，正合陰陽合濟之大道；真元化作細密靈霧，緩緩沉入丹田深處。',
  }),
  Object.freeze({
    id: 'shuiru-jiaorong',
    title: '水乳交融',
    text: '月華透過陣法映入{venue}，灑在相依相偎的兩道身影之上。你與{name}情意綿綿，真元與心神宛如水乳交融，難分彼此；收功之際，二人相視莞爾，修為與默契俱進一籌。',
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
  // 人界篇
  南宮婉: Object.freeze([
    '「夫君，方才陰陽相融，我感覺《素女輪迴功》的瓶頸竟鬆動了幾分……」',
    '「既已為道侶，不必再拘禮了；今宵清月正好，且再陪我多坐一會兒。」',
  ]),
  紫靈: Object.freeze([
    '「能與道友於此靜謐處忘卻恩怨、共參長生，紫靈此生足矣。」',
    '「方才你真元剛猛中帶著溫存，倒教我有些……移不開眼了。」',
  ]),
  銀月: Object.freeze([
    '「主人～銀月這身元陰靈氣溫養許久，正好與你水乳交融、同進大道。」',
    '「有這處安穩洞天，總算不必整日擔驚受怕，能安心依在你身畔。」',
  ]),
  元瑤: Object.freeze([
    '「多虧你一路照拂，這番雙修後，元瑤體內陰寒之氣也溫潤了許多。」',
    '「紅燭微明，能與你相偎相依，便是修途最難得的暖意。」',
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
  陳巧倩: Object.freeze([
    '「師兄……自當年一別，總算能這樣靜靜地靠在你肩頭。」',
    '「木靈氣息溫潤平和，願能助師兄撫平連日奔波的疲憊。」',
  ]),
  菡雲芝: Object.freeze([
    '「韓兄，雲芝採來的靈花正好添香，這一回雙修感覺舒服極了。」',
    '「下次出門歷練，可別再忘了帶我一起呀。」',
  ]),
  董萱兒: Object.freeze([
    '「哎呀，明明修的都是正經雙修心法，怎麼反倒教人家臉紅成這樣……」',
    '「算你有點良心，知道回洞府陪我，這縷真元便宜你啦。」',
  ]),
  燕如嫣: Object.freeze([
    '「冰心玉體向來畏寒又高傲，偏偏遇上你便化作了繞指柔水。」',
    '「天靈根與你陰陽相合，這番進益確實非同小可。」',
  ]),
  林銀屏: Object.freeze([
    '「堂堂突兀聖女與你並肩共修，這份情義，你可得牢牢記在心底。」',
    '「聖殿清規再嚴，也束不住今宵一室春意。」',
  ]),
  文思月: Object.freeze([
    '「亂星海波濤洶湧，唯有在你的洞府中，思月方能安心歇息。」',
    '「你我真元互渡，倒像潮汐相生般契合呢。」',
  ]),
  梅凝: Object.freeze([
    '「通靈之體易聚陰氣，幸得道友純陽真元溫養，如今身心皆覺輕盈。」',
    '「梅凝不求名分赫赫，只願常伴君側，共參大道。」',
  ]),
  宋玉: Object.freeze([
    '「哼，既答應與你結侶，我宋玉自不會敷衍——今夜便助你穩固丹田。」',
    '「真元收放頗有章法，倒沒枉費我一番心血。」',
  ]),
  聶盈: Object.freeze([
    '「師弟，藥園裡的靈草都照料妥了，今夜便安心歇息共修吧。」',
    '「黃楓故人難得聚首，這般清靜相守真是難得。」',
  ]),
  鍾衛娘: Object.freeze([
    '「劍修講究一往無前，想不到這雙修調息，竟也能讓劍意更添幾分圓融。」',
    '「師弟好生修煉，明日咱們再試試劍招配合！」',
  ]),
  田琴兒: Object.freeze([
    '「我備了溫潤安神的靈茶，雙修後飲一盞最能穩固氣海。」',
    '「能替你分擔幾分辛勞，琴兒心裡高興。」',
  ]),
  // 靈界篇
  寶花始祖: Object.freeze([
    '「世人皆畏我魔界始祖之名，殊不知於此花海靜室，本座亦不過想與你共度片刻春風。」',
    '「百花玄體與你陰陽相融，倒是許久未曾體會這般心神交泰之感了。」',
  ]),
  寶花分身: Object.freeze([
    '「分身雖只承本尊幾分氣機，這番雲雨交融卻也教花意綻放、受益匪淺。」',
    '「待你修為再進，或許本尊也會樂於與你再續今宵之緣。」',
  ]),
  葉穎: Object.freeze([
    '「葉家《涅磐聖靈大法》最講究水乳交融、血脈互振，道友可還覺得受用？」',
    '「天淵外風雲詭譎，能於別苑靜室與你雙修片刻，實乃難得清福。」',
  ]),
  柳水兒: Object.freeze([
    '「師尊……不，夫君，玄冰寒氣已悉數化作清涼靈露，助你滌蕩心神。」',
    '「能一直陪在你身邊參悟冰海大道，水兒什麼也不怕。」',
  ]),
  雷蘭: Object.freeze([
    '「風雷雙翼收起來時，其實我也很喜歡這樣安安靜靜地靠著你。」',
    '「痛快！真元激盪如雷動春宵，下次可不許輸我半籌！」',
  ]),
  芝仙: Object.freeze([
    '「萬年草木化形，最懂生機滋長；與你共修，周身都像沐浴在春雨之中呢。」',
    '「這份溫存的氣息，比仙泉甘露還要滋養本源。」',
  ]),
  冰鳳: Object.freeze([
    '「真靈鳳體從不輕易與人親近，也就只有你……能教我卸下這身寒霜。」',
    '「冰與火相濟、陰與陽相合，方是大道至理。」',
  ]),
  朱果兒: Object.freeze([
    '「多謝你救我出離萬奴塔，朱果兒願以赤誠靈心，長久相伴共修。」',
    '「《素女輪迴功》運轉得這般順暢，全靠你的真元引導呀。」',
  ]),
  冰魄仙子: Object.freeze([
    '「玄霜萬載，唯獨在你身畔，這顆久凍的道心竟也泛起幾分漣漪。」',
    '「今宵月色清絕，且再與本仙子合修一周天。」',
  ]),
  // 仙界篇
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
  柳樂兒: Object.freeze([
    '「大哥哥，樂兒如今也能在修途上助你一臂之力，是不是長大很多啦？」',
    '「青狐一族重情最深，這輩子樂兒都不會離開你身畔。」',
  ]),
  赤夢: Object.freeze([
    '「金火交輝，剛烈之中自有纏綿；這一場雙修可不輸一場暢快大戰。」',
    '「仙路漫漫，能有個旗鼓相當的道侶相依，倒是痛快。」',
  ]),
  妙法仙尊: Object.freeze([
    '「五行輪轉，生生不息。能與道友靈肉相契、共證真仙妙理，實乃大道之幸。」',
    '「塵緣亦是道緣，今宵便不談宗門世事，只享片刻清歡。」',
  ]),
  甘九真: Object.freeze([
    '「九幽暗影亦畏孤寒，有你這般溫熱氣息相擁，倒不覺歲月漫長了。」',
    '「記住今日共修的心印，往後無論身在何界，我都能感應到你。」',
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

  const sceneObj = DUAL_CULT_SCENES[Math.abs(Math.floor(Number(index) || 0)) % DUAL_CULT_SCENES.length];
  const scene = sceneObj.text.replaceAll('{name}', safeName).replaceAll('{venue}', venueLabel);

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

  const lines = PARTNER_DUAL_DIALOGUES[safeName];
  let partnerLine;
  if (lines?.length) {
    const pick = lines[(Math.max(1, Number(intimacy) || 1) - 1) % lines.length];
    partnerLine = `${safeName}雙頰微暈、美目含波，輕聲道：${pick}`;
  } else {
    const bodyDesc = partnerDef?.body ? `身上【${partnerDef.body}】靈韻微漾` : '周身靈韻柔和流轉';
    partnerLine = `${safeName}雙頰微暈、${bodyDesc}，柔聲道：「與道友這番${sceneObj.title}，真元精進不少；往後願常伴君側，同證大道。」`;
  }

  const fullText = [
    `{CYN}${atmosphere}{NOR}`,
    `{HIM}【雙修・${sceneObj.title}｜${stage?.name || '初試雲雨'}】{NOR}${scene}`,
    `{HIY}${artNote}{NOR}`,
    `{HIW}${partnerLine}{NOR}`,
  ].join('\n');

  return {
    title: sceneObj.title,
    atmosphere,
    scene,
    artNote,
    partnerLine,
    fullText,
  };
}
