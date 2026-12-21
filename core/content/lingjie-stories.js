// 《凡人修仙傳・靈界篇》四大單向主線（L987–L2026）：
// 一 天淵青冥衛・地淵試煉與雷鳴洗靈（L987–L1368）
// 二 蠻荒八荒山・八大真靈王與雷鵬古巢（L1369–L1687）
// 三 魔劫降臨・魔界三大始祖與梵聖大乘（L1688–L1950）
// 四 風元血祭・攜蟹道人火須子魔光斬魔王馬良（L1951–L2026）

const T = 'w-lingjie-tianyuan/';
const W = 'w-lingjie-wilds/';
const M = 'w-lingjie-mojie/';
const B = 'w-lingjie-mortal/';
const L = 'w-lingjie-leiming/';
const FC = 'w-lingjie-fengyuan-clans/';
const GB = 'w-lingjie-guanghan/';
const DY = 'w-lingjie-diyuan/';

// 第零章：L1 凡人入道（v2.1 新增）；接取者與所有目標皆在凡人可安全抵達的區域。
const STORY_MORTAL_PATH = {
  id: 'w-lingjie-mortal-path',
  title: '邊陲凡途・四宗入道',
  giver: `${B}town-elder`,
  topic: '凡途|入道|四宗|邊陲',
  min: 1,
  levels: '1–458',
  requires: [],
  intro: '邊陲鎮老倚著靈木拐杖望向你：「靈界不是只有化神老祖的戰場。凡人也有凡人的道——先在溪畔藥田活下來，測出靈根，選一門正道、冰脈、神識、魔脈或妖族靈族的師門；法修練氣，體修煉骨，兩條腿走路才穩。」',
  steps: [
    { title: '鎮老話凡途', desc: '向邊陲鎮老打聽凡途入道（ask 邊陲鎮老 about 凡途）。',
      goal: { type: 'ask', npc: `${B}town-elder`, topic: '凡途|入道|邊陲' },
      done: '鎮老用拐杖點向鎮外：「先到靈泉溪畔活動筋骨，那裡的山雀、靈鼠與青蛇最適合練手；客棧掌櫃備有靈米餅、靈泉葫蘆與桃木劍，莫餓著渴著上路。」',
      reward: { exp: 80, pot: 30, gold: 80 } },
    { title: '靈泉溪畔試手', desc: '走出小鎮，到靈泉溪畔觀察靈獸與水源。',
      goal: { type: 'enter', room: `${B}spirit-spring-creek` },
      done: '溪水叮咚，靈氣化作薄霧貼著水面流淌。偷穀山雀與幼年靈鼠在草叢間竄動，並不主動傷人，正合初學者試招。',
      reward: { exp: 140, pot: 40, gold: 60 } },
    { title: '藥田老農指點', desc: '向靈氣藥田的藥田老農請教靈草與歷練去處（ask 藥田老農 about 靈草）。',
      goal: { type: 'ask', npc: `${B}herb-keeper`, topic: '靈草|藥田' },
      done: '藥田老農擦去手上靈泥，指給你幾株百年靈草：「藥田的靈鼠偷草成性，青溪谷內更有藥谷妖蟒；採藥前先學會自保。抬腳往西是測靈廳，輸入 linggen test 測你的靈根。」',
      reward: { exp: 160, pot: 50, gold: 80, items: [`${T}lingjie-lingcao`] } },
    { title: '世家測靈廳', desc: '踏入世家測靈廳，讓五色測靈碑照見你的靈根（linggen test zhen）。',
      goal: { type: 'enter', room: `${B}clan-root-hall` },
      done: '五色靈碑亮起與你相應的光華，世家長老撫鬚道：「靈根已明，接下來便是擇師入道。天淵外門、太一門、小極宮、大衍神宗、天魔宗、萬妖谷、化靈閣七大門派都收 L1 弟子。」',
      reward: { exp: 200, pot: 60, gold: 100 } },
    { title: '擇師入道', desc: '向天淵外門教習請教入門法體兼修（ask 天淵外門教習 about 入門），或自行拜入七大門派之一。',
      goal: { type: 'ask', npc: `${B}outer-instructor`, topic: '入門|外門|天淵城' },
      done: '外門教習負手道：「我們天淵外門由凡入修，法體兼修第一課是別把肉身當法器耗材。先輸入 body 看雙軌境界，再到鐵血藥泉以凡階淬體藥散淬體；靈石、妖血與補給可在客棧和散修坊市取得。」',
      reward: { exp: 220, pot: 80, gold: 120, items: [`${B}mortal-temper-powder`] } },
    { title: '鐵血藥泉初淬', desc: '到外城鐵血藥泉第一次淬體（temper 凡階淬體藥散）。',
      goal: { type: 'enter', room: 'w-lingjie-dajin-sects/body-tempering-spring' },
      done: '藥泉熱氣蒸騰，凡階淬體藥散化作暖流滲入筋骨。你輸入 body，看見體修由凡胎鍛骨邁向銅皮境；從此法修與體修雙軌並進，體修獨立成長，不再覆寫主等級。',
      reward: { exp: 240, pot: 90, gold: 120 } },
    { title: '青溪深峽除妖蟒', desc: '深入青溪深峽，擊敗盤踞溪谷的藥谷妖蟒（kill 藥谷妖蟒）。',
      goal: { type: 'kill', target: `${B}medicine-valley-python`, count: 1 },
      done: '藥谷妖蟒頹然倒地，峽谷中藥香重歸清寧。你帶著一身淬體後的筋骨回到鎮上，鎮老含笑點頭：「凡途已上路，往後外城坊市、礦洞與四宗分脈，都有你的去處。」',
      reward: { exp: 520, pot: 180, gold: 260, title: '凡途入道' } },
  ],
  finale: '你以凡人之身完成測靈、擇師、淬體與除妖，L1 凡途正式入道。外城坊市與四宗分脈的大門已開，接下來可往天淵城見識人妖兩族的風雲。',
  thanks: '鎮老送你到界碑前：「別忘了靈米餅與靈泉葫蘆，也別忘了辟穀丹——修到結丹便不用再為吃喝奔波。去吧，後生。」',
};

// 第一章：L459–986 天淵初立（v2.1 新增；接續凡途，L987 與天淵主線匯流）。
const STORY_OUTER_RISE = {
  id: 'w-lingjie-outer-rise',
  title: '天淵初立・人妖風雲',
  giver: `${T}qingming-aide`,
  topic: '外城|人妖風雲|天淵初立|青冥預備',
  min: 459,
  levels: '459–986',
  requires: ['w-lingjie-mortal-path'],
  intro: '天淵城青冥衛任務殿中，執事白果兒將一封薦信交給你：「結丹之後，外城已留不住你。持此信入天淵外城坊市，先去靈獸深林斬野豬歷練，再看人妖兩族如何在界碑前結盟；若你能登聚靈試煉塔，化神之門便為你開。」',
  steps: [
    { title: '青冥預備營報到', desc: '向青冥衛執事打聽外城推薦與人妖近況（ask 青冥衛執事 about 外城）。',
      goal: { type: 'ask', npc: `${T}qingming-aide`, topic: '外城|人妖風雲|天淵初立' },
      done: '執事展開天淵外城圖：「青冥預備役先在坊市置辦中階妖血與丹藥，再往靈獸深林。近來人妖界碑震動，天靈城與萬妖谷的使者往來頻繁，你可去見銀狼妖帥。」',
      reward: { exp: 5200, pot: 1800, gold: 1800 } },
    { title: '持薦信入天淵坊市', desc: '進入天淵城・外城坊市，見識靈界腹地的繁華。',
      goal: { type: 'enter', room: `${T}tianyuan-outer-market` },
      done: '坊市靈光如晝，法寶鋪、丹藥閣與傀儡攤琳瑯滿目。你在拍賣會外望見煉虛、合體遁光掠過，心裡第一次真切感到天淵城的龐大。',
      reward: { exp: 3800, pot: 1200, gold: 1600 } },
    { title: '靈獸深林斬野豬', desc: '到靈獸外圍林（或深林）斬殺靈甲野豬，磨練結丹至元嬰根基（kill 靈甲野豬）。',
      goal: { type: 'kill', target: `${B}spirit-boar`, count: 1 },
      done: '靈甲野豬轟然倒地，厚重甲皮上只留下一道破甲劍痕。你運轉法力與肉身餘力，感覺結丹後的法體根基又穩了一分。',
      reward: { exp: 8800, pot: 2600, gold: 2100 } },
    { title: '赴天靈城見銀狼妖帥', desc: '前往天靈城外圍，向萬妖谷銀狼妖帥探問人妖盟約。',
      goal: { type: 'ask', npc: `${T}yinlang-yaoshuai`, topic: '人妖盟約|萬妖谷|天靈城' },
      done: '銀狼妖帥負手立於萬妖谷總壇：「人妖兩族舊怨未消，魔劫卻已壓境。你若真想見證盟約，就親自走過人妖界碑，到天靈城與萬妖外谷看看我妖族如何修行。」',
      reward: { exp: 9200, pot: 3000, gold: 2400 } },
    { title: '人妖界碑與萬妖外谷', desc: '走到人妖界碑，親眼見證兩族共守的疆界。',
      goal: { type: 'enter', room: 'w-lingjie-tianling/tianling-border' },
      done: '界碑一面刻人族道紋、一面刻妖族獸文，兩族旗幟在碑頂並立。外谷小妖見你佩戴青冥衛佩劍，竟也收起了敵意。',
      reward: { exp: 9800, pot: 3000, gold: 2600 } },
    { title: '聚靈試煉塔登頂', desc: '挑戰外城聚靈試煉塔的守關者，證明根基已足以問造化神（duel 聚靈塔守關者）。',
      goal: { type: 'duel', target: `${B}tower-guardian`, count: 1 },
      done: '聚靈塔頂靈霧翻湧，守關者轟然單膝跪地，收拳讓開通往塔頂的靈階。塔心玉璧亮起「L987 化神初期」，天淵青冥衛的飛昇試煉已在眼前。',
      reward: { exp: 36000, pot: 12000, gold: 8800, items: [`${T}lingjie-lingcao`], title: '天淵初立' } },
  ],
  finale: '你在結丹、元嬰的歲月裡走遍天淵坊市、靈獸妖林、萬妖谷與天靈城，親歷人妖兩族由疑轉盟。聚靈塔頂的化神心魔已被你斬於無形，L987 天淵青冥衛主線正式開啟。',
  thanks: '白果兒收下你歸還的試煉玉符：「外城到塔頂這一路，你走得踏實。金青統領在青冥衛任務殿等你——去問他『地淵巡查』吧。」',
};

const STORY_TIANYUAN = {
  id: 'w-lingjie-tianyuan',
  title: '天淵青冥衛・地淵試煉與雷鳴洗靈',
  giver: `${T}jin-qing`,
  topic: '青冥衛|地淵|靈界主線|天淵',
  min: 987,
  levels: '987–1368',
  requires: ['w-lingjie-outer-rise'],
  intro: '天淵城青冥衛任務殿內，金青統領將一枚刻著青冥衛徽記的玉牌推到你面前：「閣下初入靈界，氣息尚不穩，卻已足夠入我青冥衛。地淵妖巢近日妖氣暴漲，地淵妖王蠢蠢欲動；你持我令牌入巢巡查，斬了妖王再回來覆命。雷鳴大陸的洗靈池能重塑靈根，廣寒界殘門更有五光族遺寶，都是你煉虛之路的機緣。」',
  steps: [
    {
      title: '青冥衛報到', desc: '向青冥衛統領金青詢問地淵巡查的任務（ask 金青 about 地淵巡查）。',
      goal: { type: 'ask', npc: `${T}jin-qing`, topic: '地淵巡查|地淵|巡查' },
      done: '金青將一枚青冥衛巡邏令牌按在你掌心：「地淵入口在天淵城下，妖巢甬道錯綜，你須步步為營。記住，斬妖王是試煉，不是送死；撐不住就退。」',
      reward: { exp: 220000, pot: 50000, gold: 80000 },
    },
    {
      title: '深入地淵妖巢', desc: '自天淵城往地淵妖巢入口，踏入妖氣翻湧的甬道。',
      goal: { type: 'enter', room: `${DY}diyuan-lair` },
      done: '甬道中妖氣如墨，耳畔盡是低沉妖吼；你握緊青冥衛令牌，循著金青標出的巡邏路線一路向巢穴深處行去。',
      reward: { exp: 180000, pot: 45000, gold: 60000 },
    },
    {
      title: '斬地淵妖王', desc: '在地淵妖巢與地淵妖王交鋒（duel 地淵妖王或 fight 地淵妖王）。',
      goal: { type: 'duel', target: `${T}diyuan-yaowang`, count: 1 },
      done: '地淵妖王龐大的身軀轟然倒下，漆黑妖血浸入石縫；甬道中殘存的妖群失去統領，頓時四散奔逃。青冥衛初階試煉，你成了。',
      reward: { exp: 520000, pot: 120000, gold: 150000, items: [`${T}diyuan-yaodan`] },
    },
    {
      title: '回青冥衛覆命', desc: '回天淵城青冥衛任務殿向金青覆命（ask 金青 about 覆命）。',
      goal: { type: 'ask', npc: `${T}jin-qing`, topic: '覆命|妖王已除|地淵已清' },
      done: '金青接過沾著妖血的令牌，難得露出一絲笑意：「做得乾淨。地淵暫安，你已是我青冥衛正式巡衛。往南去雷鳴大陸歷練吧——洗靈池可重塑你的靈根，那裡的機緣對你往後的煉虛之路大有好處。」',
      reward: { exp: 240000, pot: 60000, gold: 90000 },
    },
    {
      title: '遠赴雷鳴大陸', desc: '離開天淵城，前往雷暴終年不息的雷鳴大陸。',
      goal: { type: 'enter', room: `${L}leiming-continent` },
      done: '你踏上天雷宗山門外的雷鳴大陸，紫黑雷雲壓得極低，數道雷光劈在遠處山巔；空氣裡滿是酥麻雷意，天地靈氣竟比天淵城還要濃烈。',
      reward: { exp: 200000, pot: 50000, gold: 70000 },
    },
    {
      title: '抵達洗靈池', desc: '尋到雷鳴大陸東側靈谷中的洗靈池。',
      goal: { type: 'enter', room: `${L}wash-spirit-pool` },
      done: '碧色池水如鏡，池底靈石五色流轉；池畔石碑上的古篆讓你明白：以真靈精血為引，可提純主靈根或覺醒一種副異靈根。洗靈池靈侍微笑著朝你點了點頭。',
      reward: { exp: 200000, pot: 55000, gold: 70000 },
    },
    {
      title: '請教洗靈之法', desc: '向雷罡尊者請教洗靈池與靈根修煉（ask 雷罡尊者 about 洗靈池）。',
      goal: { type: 'ask', npc: `${L}leigang-zunzhe`, topic: '洗靈池|洗靈|靈根' },
      done: '雷罡尊者聲如悶雷：「洗靈池以真血洗去雜質，一次提純主根，終身只可覺醒一種副異靈根。偽靈根也別喪氣，大乘後期副根威能盡顯，未必不能反超天驕。」他彈了一滴真靈精血到你掌心。',
      reward: { exp: 260000, pot: 60000, gold: 90000, items: [`${W}zhenling-jingxue`] },
    },
    {
      title: '探訪廣寒界殘門', desc: '前往雷鳴大陸極東的廣寒界殘門。',
      goal: { type: 'enter', room: `${GB}guanghan-ruin` },
      done: '月白殘門孤立荒原，石壁上的五光族孔雀浮雕在月光下彷彿活了過來；殘門深處猛地傳來一聲清越雀鳴，五色靈光沖天而起。',
      reward: { exp: 220000, pot: 50000, gold: 80000 },
    },
    {
      title: '廣寒殘靈試煉', desc: '與廣寒界殘門的守護殘靈交手，取得五光族傳承（duel 廣寒殘靈）。',
      goal: { type: 'duel', target: `${L}guanghan-canling`, count: 1 },
      done: '廣寒殘靈化作漫天月華散去，一縷五色真血與一段五行歸元吐納口訣落在你手中。清冷雀鳴漸遠，殘門石碑上浮現一行小字：「五色神光，刷落萬法。」',
      reward: { exp: 560000, pot: 130000, gold: 160000, title: '天淵青冥衛', items: [`${W}wuse-kongque-xue`] },
    },
  ],
  finale: '地淵妖王伏誅、廣寒殘門傳承入手，你由初入靈界的化神修士成長為能獨當一面的煉虛強者。雷鳴大陸的雷雲依然翻湧，而更北方，蠻荒界域的八荒山已隱隱傳來真靈王的呼喚。',
  thanks: '金青立於青冥衛殿前，抱拳道：「地淵已清，廣寒傳承也已歸你。往後若要去蠻荒歷練，記得青冥衛的令牌能為你換來一份人情。活著回來。」',
};

const STORY_BAHUANG = {
  id: 'w-lingjie-xuetian-wilds',
  title: '血天靈境・蠻荒八大真靈',
  giver: `${W}baize`,
  topic: '八荒山|蠻荒主線|真靈王|驚蟄',
  min: 1369,
  levels: '1369–1687',
  requires: ['w-lingjie-tianyuan'],
  intro: '八荒山真靈王殿中，白衣白澤負手立於《蠻荒法典》玉璧前，額間通靈玉紋微微一亮：「人族道友，你已入合體，足以承受真靈血脈。驚蟄十二變共十二神獸法相，真血散於血池、古巢、禁地、古壇與諸王之手。你既來此，便受我蠻荒試煉；集齊真血、斬雷鵬、鑄法相，護靈界一線生機。」',
  steps: [
    {
      title: '白澤問心', desc: '向八大真靈王之首白澤詢問蠻荒試煉（ask 白澤 about 蠻荒試煉）。',
      goal: { type: 'ask', npc: `${W}baize`, topic: '蠻荒試煉|蠻荒|真靈試煉' },
      done: '白澤拂袖，玉璧上十二神獸真形同時亮起：「先見過諸王，各有試煉；心性、速度、肉身、攻伐、守禦，缺一不可。去吧，他們都在殿中等你。」',
      reward: { exp: 260000, pot: 70000, gold: 90000, items: [`${W}zhenling-jingxue`] },
    },
    {
      title: '鯤鵬真靈王岳冕', desc: '向天鵬聖族之祖、游天鯤鵬真靈王岳冕請教鯤鵬傳承（ask 岳冕 about 鯤鵬傳承）。',
      goal: { type: 'ask', npc: `${W}yuemiao`, topic: '鯤鵬傳承|鯤鵬|扶搖' },
      done: '岳冕背後鯤鵬虛影展翼，一縷青金真血自虛影中凝出：「下界真靈古羽與我血脈共鳴，這滴鯤鵬精血，是你的了。記住，風雷之速，貴在先手。」',
      reward: { exp: 320000, pot: 85000, gold: 110000, items: [`${W}kumpeng-jingxue`] },
    },
    {
      title: '墨眼貔貅墨玉', desc: '向墨眼貔貅真靈王墨玉請教麒麟精血所在（ask 墨玉 about 麒麟精血）。',
      goal: { type: 'ask', npc: `${W}moyu`, topic: '麒麟精血|麒麟|墨麒麟' },
      done: '墨玉眉心墨瞳一轉：「古傳送壇附近有墨焰痕跡，那是墨麒麟留下的精血；我已替你鎖定，取來便是。」一團墨色血珠落進你掌心。',
      reward: { exp: 320000, pot: 85000, gold: 110000, items: [`${W}qilin-jingxue`] },
    },
    {
      title: '山嶽巨猿試煉', desc: '向山嶽巨猿真靈王請教山嶽法相（ask 山嶽巨猿 about 山嶽試煉）。',
      goal: { type: 'ask', npc: `${W}shanyue-juyuan`, topic: '山嶽試煉|山嶽法相|肉身' },
      done: '山嶽巨猿仰天大笑，一掌拍在自己胸膛，震得整座大殿嗡鳴：「好膽色！法體雙修，肉身便是一切法寶的根。這滴山嶽精血，只有扛得住的人配拿。」',
      reward: { exp: 320000, pot: 85000, gold: 110000, items: [`${W}shanyue-jingxue`] },
    },
    {
      title: '九尾仙狐柳岐', desc: '向九尾仙狐真靈王柳岐請教青鸞精血（ask 柳岐 about 青鸞精血）。',
      goal: { type: 'ask', npc: `${W}liuqi`, topic: '青鸞精血|青鸞|九天青鸞' },
      done: '柳岐九尾輕擺，一縷清越鸞鳴自她指尖盪開：「九天青鸞司風刃、清鳴滌厄，其精血在魔界聖域涅槃殿附近。我替你向舊識討了一滴，你且收好。」',
      reward: { exp: 320000, pot: 85000, gold: 110000, items: [`${W}qingluan-jingxue`] },
    },
    {
      title: '羅睺吞魔試煉', desc: '向羅睺真靈王請教吞魔血脈（ask 羅睺 about 羅睺試煉）。',
      goal: { type: 'ask', npc: `${W}luohou`, topic: '羅睺試煉|羅睺|吞魔' },
      done: '羅睺赤瞳微瞇，三道暗金真血自其掌心浮現：「羅睺主吞魔，亦可化朱厭攻伐、霸下守禦。血脈予你，他日魔劫，務必替我吞盡那真仙的狂氣。」',
      reward: { exp: 360000, pot: 100000, gold: 130000, items: [`${W}luohou-jingxue`, `${W}zhuya-jingxue`, `${W}baxia-jingxue`] },
    },
    {
      title: '真靈血池遺址', desc: '深入八荒山腹的真靈血池遺址。',
      goal: { type: 'enter', room: `${W}zhenling-blood-pool` },
      done: '暗金血池翻湧，龍威與鳳炎在池面上交織成兩道龐大虛影；池壁真龍、真鳳圖騰同時亮起，各凝出一滴璀璨精血，懸浮在你面前。',
      reward: { exp: 300000, pot: 80000, gold: 100000, items: [`${W}zhenlong-jingxue`, `${W}zhenfeng-jingxue`] },
    },
    {
      title: '雷鵬神禽古巢', desc: '登上萬仞孤峰巔，尋到雷鵬神禽古巢遺址。',
      goal: { type: 'enter', room: `${W}leipeng-nest` },
      done: '古巢之巔雷雲壓頂，一道金翅遮天蔽日地展開，雷鵬雙瞳如兩輪金日盯住了你；超十級真靈神獸的威壓，讓整座山峰都在顫抖。',
      reward: { exp: 320000, pot: 80000, gold: 110000 },
    },
    {
      title: '斬超十級神獸雷鵬', desc: '在雷鵬神禽古巢與雷鵬決一死戰（kill 雷鵬）。',
      goal: { type: 'kill', target: `${W}leipeng`, count: 1 },
      done: '雷鵬金翅折落，龐大身軀墜入雷池，激起的雷漿衝天而起；一團雷鵬真血與數根雷道極品真羽靜靜懸在雷池上空。超十級真靈神獸，死在了你的手中。',
      reward: { exp: 900000, pot: 220000, gold: 280000, items: [`${W}leipeng-zhenxue`, `${W}leipeng-zhenyu`] },
    },
    {
      title: '上古真靈禁地', desc: '穿過幻海霧門，踏入上古真靈禁地。',
      goal: { type: 'enter', room: `${W}ancient-zhenling-forbidden` },
      done: '禁地灰霧在玄武與蜃龍的殘存威壓下翻滾不息；兩具真靈骸骨之間，玄武精血厚重如山，蜃龍精血卻變幻如夢，各自向你飄來。',
      reward: { exp: 320000, pot: 85000, gold: 110000, items: [`${W}xuanwu-jingxue`, `${W}shenlong-jingxue`] },
    },
    {
      title: '蠻荒古傳送壇', desc: '尋到毒沼環繞的蠻荒古傳送壇。',
      goal: { type: 'enter', room: `${W}wilds-ancient-altar` },
      done: '黑綠毒沼中，一截騰蛇古蛻忽然亮起幽光，一縷蝕骨毒血自行凝出；祭壇陣紋與真靈血脈呼應，通往魔劫前線的空間壁壘微微震動。',
      reward: { exp: 340000, pot: 90000, gold: 120000, items: [`${W}tengshe-jingxue`] },
    },
    {
      title: '向白澤覆命', desc: '集齊真血後回八荒山真靈王殿向白澤覆命（ask 白澤 about 覆命）。',
      goal: { type: 'ask', npc: `${W}baize`, topic: '覆命|真血已集|蠻荒試煉已成' },
      done: '白澤望你周身隱隱浮現的十二道真靈虛影，欣慰頷首：「十二真血已聚，驚蟄十二變可期。你已是蠻荒認可的盟友；魔劫將至，八荒山不會缺席。去吧，合體圓滿之後，往魔界聖域一探。」',
      reward: { exp: 500000, pot: 150000, gold: 180000, title: '蠻荒真靈盟主' },
    },
  ],
  finale: '十二真血在你體內共鳴，真龍、真鳳、鯤鵬、巨猿、孔雀、雷鵬、青鸞、玄武、騰蛇、麒麟、蜃龍、羅睺十二道法相虛影一閃而逝。八荒山的試煉結束了，然而北方魔界聖域中，三道始祖氣息正越發凌厲。',
  thanks: '白澤將一枚真靈王盟血玉放入你手中：「蠻荒八族與人族，自今日起同進同退。魔劫若至，持此玉來八荒山，八王必至。」',
};

const STORY_MOJIE = {
  id: 'w-lingjie-mojie',
  title: '魔劫降臨・魔界三大始祖與梵聖大乘',
  giver: `${M}mo-jianli`,
  topic: '魔劫主線|魔劫降臨|三大始祖|梵聖大乘',
  min: 1688,
  levels: '1688–1950',
  requires: ['w-lingjie-xuetian-wilds'],
  intro: '人族青元宮偏殿中，莫簡離負手立於星圖前，指尖點在魔界聖域的方向：「魔劫已至。元魘始祖的三首魔蛟與玄天黑匕已現身魔域，寶花始祖態度未明，涅槃始祖更非尋常修士能近。你已入大乘，當往魔劫前線走一遭，探明三始祖虛實；若能補全《梵聖真魔功》涅槃三變、渡過大乘天劫，人族便又多一位扛鼎之人。」',
  steps: [
    {
      title: '莫簡離問計', desc: '向莫簡離詢問魔劫前線的戰況（ask 莫簡離 about 魔劫前線）。',
      goal: { type: 'ask', npc: `${M}mo-jianli`, topic: '魔劫前線|前線戰況|魔劫軍情' },
      done: '莫簡離展開一卷聯軍戰圖：「魔劫前線在蠻荒古傳送壇之北，聯軍與魔潮已相持數月。你往那裡去，先見火須子；再入魔界聖域，尋涅槃、寶花二祖。」',
      reward: { exp: 320000, pot: 90000, gold: 120000, items: [`${W}zhenling-jingxue`] },
    },
    {
      title: '赴魔劫前線', desc: '前往魔劫前線戰場，親眼見識靈界聯軍與魔潮的廝殺。',
      goal: { type: 'enter', room: `${M}majie-frontline` },
      done: '魔火燒紅了半邊天，焦黑大地上聯軍戰堡如礁石般立在黑色魔潮中；一名火袍老者立於城頭，隨手一揮便是漫天純白神火，將數里魔潮燒成灰燼——正是火須子。',
      reward: { exp: 280000, pot: 80000, gold: 100000 },
    },
    {
      title: '踏入魔界聖域', desc: '穿過前線深處的魔界聖域入口，來到涅槃始祖殿。',
      goal: { type: 'enter', room: `${M}nirvana-palace` },
      done: '兩尊三首魔蛟石像分立殿門，涅槃始祖殿內梵音與魔嘯交織；黑蓮台上，涅槃始祖三頭六臂的法相虛影靜靜注視著你，彷彿早已料到你的到來。',
      reward: { exp: 300000, pot: 85000, gold: 110000 },
    },
    {
      title: '補全梵聖涅槃三變', desc: '向涅槃始祖請教《梵聖真魔功》終極魔相「三頭六臂・涅槃三變」。',
      goal: { type: 'ask', npc: `${M}niepan-shizu`, topic: '梵聖真魔功|涅槃三變|三頭六臂' },
      done: '涅槃始祖三首同誦梵音，六臂各結一印，一縷漆黑魔光點在你眉心：「梵聖真魔功，法體同修；涅槃三變，三頭六臂。今日補全，往後你便是此功大成者之一。」',
      reward: { exp: 460000, pot: 110000, gold: 150000, items: [`${M}niepan-mojing`] },
    },
    {
      title: '拜訪寶花始祖行宮', desc: '前往魔界聖域深處的寶花始祖行宮。',
      goal: { type: 'enter', room: `${M}baohua-palace` },
      done: '玄天仙藤盤成的行宮中花香馥郁，血玉寶花在藤蔓間開合流轉。寶花始祖赤足立於花蕊之上，明艷面容帶著一絲審視：「人族大乘，來我寶花聖域何事？」',
      reward: { exp: 300000, pot: 85000, gold: 110000 },
    },
    {
      title: '與寶花始祖結盟', desc: '說服寶花始祖共抗血祭魔王馬良（ask 寶花始祖 about 結盟）。',
      goal: { type: 'ask', npc: `${M}baohua-shizu`, topic: '結盟|共抗馬良|血祭' },
      done: '寶花始祖蓧然一笑：「馬良那血祭大陣要吞靈界，我寶花聖域豈能置身事外？結盟之事，我應下了。你若能勝元魘，我便將玄天仙藤的弱點告知於你。」',
      reward: { exp: 360000, pot: 95000, gold: 130000, items: [`${M}baohua-xianye`] },
    },
    {
      title: '深入元魘始祖魔域', desc: '踏入永夜般的元魘始祖魔域。',
      goal: { type: 'enter', room: `${M}yuanyan-domain` },
      done: '三輪血月高懸，三首魔蛟的咆哮震得大地開裂；元魘始祖倒提玄天黑匕，立於魔域中央：「大乘修士？來得正好，本祖的玄天黑匕還缺一縷大乘精血開鋒。」',
      reward: { exp: 320000, pot: 85000, gold: 120000 },
    },
    {
      title: '迎戰元魘始祖', desc: '與元魘始祖一戰，證明你有資格參與終局（duel 元魘始祖）。',
      goal: { type: 'duel', target: `${M}yuanyan-shizu`, count: 1 },
      done: '元魘始祖踉蹌後退，玄天黑匕拄地，三首魔蛟虛影黯淡下來。他抹去嘴角魔血，神色複雜：「有幾分本事……馬良那血祭大陣裡，我會看著你怎麼死。」',
      reward: { exp: 720000, pot: 180000, gold: 240000, items: [`${M}xuanti-heibi`] },
    },
    {
      title: '請教大乘天劫', desc: '回人族青元宮向大乘韓立請教大乘天劫（ask 韓立 about 大乘天劫）。',
      goal: { type: 'ask', npc: `${M}han-li-dacheng`, topic: '大乘天劫|大乘' },
      done: '韓立頷首：「大乘天劫非同小可，你能補全涅槃三變，底蘊已足夠。待你合體圓滿，便於青元宮靜室衝擊大乘；越級斬強雖能頓悟，但大境界鎖頂前不可貪進。此後魔劫只會更烈，且去見莫道友吧。」',
      reward: { exp: 500000, pot: 130000, gold: 160000 },
    },
    {
      title: '向莫簡離覆命', desc: '回青元宮向莫簡離覆命（ask 莫簡離 about 覆命）。',
      goal: { type: 'ask', npc: `${M}mo-jianli`, topic: '覆命|魔劫消息|三始祖' },
      done: '莫簡離聽罷，神色鄭重：「元魘已敗、寶花願盟、梵聖已全，大乘天劫亦已請教——你做到了。只是真仙馬良的血祭祭壇即將開啟，留給靈界的時間不多了。去尋韓立道友與火須子，準備終局一戰。」',
      reward: { exp: 520000, pot: 150000, gold: 190000, title: '梵聖大乘' },
    },
  ],
  finale: '魔界三始祖的試煉與盟約已定，三頭六臂的涅槃魔相在你識海深處一閃而過。梵聖真魔功與驚蟄十二變同修，你已隱隱觸到靈界人族修士的巔峰；但風元大陸上空，血雲正迅速凝聚。',
  thanks: '莫簡離將一枚青元宮密令交給你的手微微用力：「靈界興亡，在此一戰。無論結局如何，人族都會記得你今日所做的一切。」',
};

const STORY_FENGYUAN = {
  id: 'w-lingjie-fengyuan',
  title: '風元血祭・攜蟹道人火須子魔光斬魔王馬良',
  giver: `${M}han-li-dacheng`,
  topic: '風元血祭|血祭魔王|決戰馬良|終局',
  min: 1951,
  levels: '1951–2026',
  requires: ['w-lingjie-mojie'],
  intro: '青元宮大殿中，大乘韓立負手而立，神色少見地凝重：「真仙馬良已在風元大陸布下血祭祭壇，欲以整個靈界生靈血氣重開仙門。他真仙下界，血祭大陣非一人可破；蟹道人、火須子與魔光都已歸隊。你須以辟邪神雷破其血祭護盾，三槽化身傀儡與火須子火力支援，再寄宿魔光於神識海，護住心神不被血祭幻術所侵。此戰，關乎靈界存亡。」',
  steps: [
    {
      title: '青元宮戰前整備', desc: '向大乘韓立請教風元大陸血祭祭壇的戰前整備（ask 韓立 about 戰前整備）。',
      goal: { type: 'ask', npc: `${M}han-li-dacheng`, topic: '戰前整備|血祭祭壇|風元血祭' },
      done: '韓立逐一指點：「辟邪神雷專破魔道血祭護盾；三槽化身傀儡可部署蟹道人、天煞魔屍與五子同心魔；出戰靈獸位換上火須子，神識海寄宿魔光。六格法寶輪盤大乘可四寶齊出，驚蟄十二變與梵聖涅槃三變萬勿保留。」你將這些話牢牢記在心裡。',
      reward: { exp: 400000, pot: 120000, gold: 170000 },
    },
    {
      title: '蟹道人破陣之策', desc: '向蟹道人請教破血祭大陣之法（ask 蟹道人 about 破陣）。',
      goal: { type: 'ask', npc: `${M}xiedaoren`, topic: '破陣|血祭大陣|馬良' },
      done: '蟹道人眼中雷紋一閃：「馬良血祭大陣以血氣為盾、以幻術鎮心、以真仙靈壓奴役陣中靈氣。我攻正面破陣眼，你以辟邪神雷斬其護盾；幻術交給魔光，莫被血海迷了神識。」',
      reward: { exp: 420000, pot: 120000, gold: 170000 },
    },
    {
      title: '火須子歸隊同行', desc: '前往魔劫前線尋火須子，請他於出戰靈獸位同行（ask 火須子 about 同行）。',
      goal: { type: 'ask', npc: `${M}huoxuzi`, topic: '同行|出戰|火須子' },
      done: '火須子拍了拍沾著神火餘燼的袖袍，爽朗笑道：「大乘火道火須子，前來報到！出戰靈獸位交給我；一把神火燒穿血霧，讓馬良知曉靈界不是他真仙的後花園。」',
      reward: { exp: 420000, pot: 120000, gold: 170000, items: [`${W}leipeng-zhenyu`] },
    },
    {
      title: '魔光寄宿神識海', desc: '請魔光寄宿神識海，免疫血祭幻術（ask 魔光 about 寄宿）。',
      goal: { type: 'ask', npc: `${M}moguang`, topic: '寄宿|神識海|魔光' },
      done: '魔光化作一縷暗金流光沒入你眉心，神識海中彷彿多了一尊遠古魔君鎮守：「有我在，血祭幻術傷不了你分毫；馬良的陣眼，我也替你看著。」',
      reward: { exp: 420000, pot: 120000, gold: 170000 },
    },
    {
      title: '踏入風元血祭祭壇', desc: '進入風元大陸最深處的血祭祭壇，直面真仙馬良。',
      goal: { type: 'enter', room: `${M}fengyuan-blood-altar` },
      done: '血晶祭壇上空血雲壓頂，方圓百里靈氣盡被抽入陣中；血袍真仙負手立於壇心，回過頭來，俊美面容上露出一絲俯瞰螻蟻的漠然：「靈界的螻蟻，竟真敢走到本座面前。」',
      reward: { exp: 500000, pot: 150000, gold: 200000 },
    },
    {
      title: '斬血祭魔王馬良', desc: '以辟邪神雷、四寶連攜、驚蟄十二變與梵聖涅槃三變，聯手斬殺魔王馬良（kill 馬良）。',
      goal: { type: 'kill', target: `${M}maliang`, count: 1 },
      done: '辟邪神雷撕裂血祭護盾，蟹道人雷光貫穿陣眼，火須子神火焚盡血霧，四件法寶齊出轟在馬良胸口；真仙血袍寸寸碎裂，馬良眼中的漠然終於化成錯愕與不甘。血祭大陣轟然崩解，風元大陸重見天光。',
      reward: { exp: 2026000, pot: 520000, gold: 800000, items: [`${M}maliang-zhenxue`, `${M}maliang-xueji-dao`] },
    },
    {
      title: '抵達飛昇仙界接引台', desc: '穿過崩解的血祭祭壇，走到靈界盡頭的飛昇仙界接引台。',
      goal: { type: 'enter', room: `${M}feisheng-immortal-dais` },
      done: '血祭血雲散盡，雲海之上露出一座白玉接引台。你一步步走上台階，靈界大乘圓滿的修為在體內流轉；台前石碑刻著「L2026」，仙界之門仍閉，但門後的道路已悄然為你預留。',
      reward: { exp: 2026000, pot: 520000, gold: 1200000, title: '靈界大乘圓滿' },
    },
  ],
  finale: '魔王馬良伏誅，血祭大陣消融，風元大陸與整個靈界重歸清明。你立於飛昇仙界接引台前，周身真靈血脈、六格法寶、三槽傀儡與梵聖涅槃三變盡數圓滿；靈界篇的終點，正是仙界篇的起點。',
  thanks: '大乘韓立望著雲海中的接引台，微微笑道：「靈界這一路，你走得比誰都穩。仙界之路尚未開啟，不妨先享受這片刻清風；來日仙門大開，我們再並肩一戰。」',
};

export const LINGJIE_STORIES = Object.freeze([STORY_MORTAL_PATH, STORY_OUTER_RISE, STORY_TIANYUAN, STORY_BAHUANG, STORY_MOJIE, STORY_FENGYUAN]);
export const LINGJIE_STORY_IDS = Object.freeze(LINGJIE_STORIES.map((s) => s.id));
export const LINGJIE_STORY_META = Object.freeze(Object.fromEntries(LINGJIE_STORIES.map((s) => [s.id, {
  title: s.title, giver: s.giver, min: s.min, levels: s.levels, requires: [...s.requires],
  topic: s.topic, steps: s.steps.length,
}])));

export function applyLingjieStories(zone) {
  if (!zone || typeof zone !== 'object') return zone;
  zone.stories ||= [];
  for (const line of LINGJIE_STORIES) {
    const prefix = String(line.giver).split('/')[0];
    if (zone.id !== prefix) continue;
    if (!zone.stories.some((s) => s.id === line.id)) zone.stories.push(line);
  }
  return zone;
}

export default LINGJIE_STORIES;
