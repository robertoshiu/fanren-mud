// v157：靈界・天雲十三族完整原著擴編（13 族清冊、35 位原著角色／十三族代表、
// 23 件原著物品／法寶／傀儡核心、4 條多步驟原著劇情線、原地充實柳水兒與石昆）。
// 嚴格維持 1,372 房（不增減房間），零撞名、唯一來歷，Boss 不進 safe 房。
import { swallow } from '../optional.js';

function mkItem(id, name, type, opts = {}) {
  const key = id.split('/')[1];
  return {
    id,
    key,
    zone: id.split('/')[0],
    kind: 'item',
    name,
    type,
    unit: opts.unit || '件',
    weight: opts.weight ?? 1,
    value: opts.value ?? 180000,
    ids: [...new Set([name, key, ...(opts.aliases || [])])],
    desc: opts.desc || name,
    ...(opts.req ? { req: opts.req } : {}),
    ...(opts.weapon ? { weapon: opts.weapon } : {}),
    ...(opts.armor ? { armor: opts.armor } : {}),
    ...(opts.fabao ? { fabao: opts.fabao } : {}),
    ...(opts.mods ? { mods: opts.mods } : {}),
    ...(opts.tier ? { tier: opts.tier } : {}),
    ...(opts.quality ? { quality: opts.quality } : {}),
  };
}

// 天雲十三族完整清冊：原著明載 11 族＋雷鳴附庸小族補席 2 族（心魅族、黑儒族）。
export const TIANYUN_13_TRIBES = Object.freeze([
  {
    no: 1, id: 'jingzu', name: '晶族', specialty: '煉丹、陣法、煉器與空間傳送',
    room: 'w-lingjie-xuetian/tianyun-crystal-palace',
    npcIds: ['w-lingjie-xuetian/cailiuying', 'w-lingjie-xuetian/xian-xian', 'w-lingjie-xuetian/tianyun-priest', 'w-lingjie-tianyuan/liushuier'],
    canonStatus: 'canon',
    summary: '擅長煉丹、陣法與煉器而壽元極長，雖不善單體攻伐，卻是天雲十三族傳送網與核心陣盤支柱。',
  },
  {
    no: 2, id: 'wanguzu', name: '萬古族', specialty: '機關、傀儡術與超級傳送大陣',
    room: 'w-lingjie-xuetian/tianyun-crystal-palace',
    npcIds: ['w-lingjie-xuetian/qianji-zi', 'w-lingjie-xuetian/jia-tianmu'],
    canonStatus: 'canon',
    summary: '雷鳴大陸最擅製作傀儡的三強族之一，掌控廣寒界開啟法陣與通靈白蛇傀儡煉製秘術。',
  },
  {
    no: 3, id: 'shijianzu', name: '石繭族', specialty: '煉體防禦、礦脈開採與重甲近戰',
    room: 'w-lingjie-xuetian/tianyun-trial-ground',
    npcIds: ['w-lingjie-xuetian/duan-tianren', 'w-lingjie-tianyuan/shikun'],
    canonStatus: 'canon',
    summary: '以強悍煉體術著稱，段天刃與弟子石昆皆出於此族，負責合金秘礦與前線堅壁防禦。',
  },
  {
    no: 4, id: 'yunzu', name: '雲族', specialty: '變化隱匿與本命雲獸神通',
    room: 'w-lingjie-xuetian/tianyun-crystal-throne',
    npcIds: ['w-lingjie-xuetian/yunzu-elder'],
    canonStatus: 'canon',
    summary: '族人雖少卻個個精銳，天雲十三族整體實力排名前三，以變化隱匿與本命雲獸聞名。',
  },
  {
    no: 5, id: 'qingzu', name: '青族', specialty: '同胞聯體《凝神歸一術》偵查',
    room: 'w-lingjie-fengyuan-clans/yuncheng-teleport-array',
    npcIds: ['w-lingjie-fengyuan-clans/qingzu-guards'],
    canonStatus: 'canon',
    summary: '族人多為同胞聯體，長於施展《凝神歸一術》融合神念，專司雲城城門探查潛入異族。',
  },
  {
    no: 6, id: 'moluzu', name: '墨綠族', specialty: '綠膚商貿、輿圖與前線情報',
    room: 'w-lingjie-xuetian/tianyun-sacred-market',
    npcIds: ['w-lingjie-xuetian/molu-shopkeeper', 'w-lingjie-xuetian/molu-elder'],
    canonStatus: 'canon',
    summary: '膚色墨綠，善經營商鋪與情報往來；族中長老亦列席雲城高層會議稟報角蚩軍情。',
  },
  {
    no: 7, id: 'shuimeizu', name: '水魅族', specialty: '迷魂幻水與惑心支援秘術',
    room: 'w-lingjie-xuetian/crystal-outer-hall',
    npcIds: ['w-lingjie-xuetian/shuimei-saintess'],
    canonStatus: 'canon',
    summary: '擅長迷魂之術與水系柔韌控場，常在百族戰場瓦解敵軍心神、配合晶族陣法破敵。',
  },
  {
    no: 8, id: 'duoshouzu', name: '多手族', specialty: '多臂御寶與密集連環攻伐',
    room: 'w-lingjie-xuetian/tianyun-trial-ground',
    npcIds: ['w-lingjie-xuetian/duoshou-general'],
    canonStatus: 'canon',
    summary: '天生多臂，可同時催動多件法寶與複雜印訣，近戰纏鬥與齊射火力極為兇猛。',
  },
  {
    no: 9, id: 'yinyaozu', name: '陰妖族', specialty: '隱匿暗襲與反制角蚩斥候',
    room: 'w-lingjie-xuetian/tianjing-city',
    npcIds: ['w-lingjie-xuetian/yinyao-envoy'],
    canonStatus: 'canon',
    summary: '擅長陰影遁行與反滲透暗殺，專責拔除潛伏於雲城與伏蛟城周遭的角蚩族奸細。',
  },
  {
    no: 10, id: 'shazu', name: '沙族', specialty: '大乘坐鎮、沙暴困敵與防線統籌',
    room: 'w-lingjie-xuetian/tianyun-crystal-throne',
    npcIds: ['w-lingjie-xuetian/sha-furen'],
    canonStatus: 'canon',
    summary: '沙夫人坐鎮之強族，控禦流沙風暴築成固防壁壘，是十三族對抗角蚩的主力之一。',
  },
  {
    no: 11, id: 'huoyuezu', name: '火月族', specialty: '晝炎夜月雙系法術與困敵',
    room: 'w-lingjie-xuetian/tianyun-trial-ground',
    npcIds: ['w-lingjie-xuetian/huoyue-priest'],
    canonStatus: 'canon',
    summary: '兼修陽火與太陰月華，白晝烈焰焚陣、入夜月光隱蔽護體，攻守兼備。',
  },
  {
    no: 12, id: 'xinmeizu', name: '心魅族', specialty: '絕強危機感知與預警靈覺',
    room: 'w-lingjie-xuetian/crystal-outer-hall',
    npcIds: ['w-lingjie-xuetian/xinmei-seer'],
    canonStatus: 'vassal-seat',
    canonNote: '雷鳴附庸小族補席',
    summary: '雷鳴大陸小族，對殺機與陷阱有著外族難及的天賦感知，附庸天雲聯盟司警戒之職。',
  },
  {
    no: 13, id: 'heiruzu', name: '黑儒族', specialty: '煉製機關飛車與機動戰舟',
    room: 'w-lingjie-xuetian/tianjing-city',
    npcIds: ['w-lingjie-xuetian/heiru-artisan'],
    canonStatus: 'vassal-seat',
    canonNote: '雷鳴附庸小族補席',
    summary: '身材矮小不善肉身飛行，卻精於煉製高速飛車與防禦戰舟，附庸天雲司後勤轉運。',
  },
]);

export const V157_ITEMS = Object.freeze([
  // ── 8 件原著輪盤法寶 ──
  mkItem('w-lingjie-canon/bikong-san', '避空傘', 'armor', {
    unit: '柄', value: 520000, tier: 'spirit', quality: 'legend', req: { realm: 5 },
    armor: { slot: 'accessory', ac: 122 }, mods: { ward: 18, hp: 1600 },
    fabao: { key: 'bikong-san', power: 1.4, cd: 6, desc: '晶族柳水兒所持古傘，張開可辟空間亂流與禁制罡風，護體減傷 34%。' },
    aliases: ['避空傘', '避空伞', 'bikong-san'],
    desc: '晶族合體長老彩流罌賜予愛徒柳水兒的護身古傘，撐開時灑下碧透晶輝，在廣寒界禁空與暗獸襲擊中屢次護住眾人。',
  }),
  mkItem('w-lingjie-canon/tiangang-yin', '天罡印', 'armor', {
    unit: '枚', value: 680000, tier: 'spirit', quality: 'legend', req: { realm: 6 },
    armor: { slot: 'accessory', ac: 140 }, mods: { dmgPct: 16, ward: 14 },
    fabao: { key: 'tiangang-yin', power: 1.75, cd: 5, desc: '雲城坐鎮大乘翁前輩所贈重寶，祭出時天罡神光鎮壓封禁強敵。' },
    aliases: ['天罡印', 'tiangang-yin'],
    desc: '天雲十三族坐鎮大乘翁前輩於廣寒界開啟前所贈的防身印璽，蘊含厚重天罡鎮空之力，可令強敵動作停滯一回合。',
  }),
  mkItem('w-lingjie-canon/jinglin-dun', '晶鱗盾', 'armor', {
    unit: '面', value: 480000, tier: 'spirit', quality: 'legend', req: { realm: 5 },
    armor: { slot: 'accessory', ac: 118 }, mods: { ward: 16, hp: 1400 },
    fabao: { key: 'jinglin-dun', power: 1.35, cd: 5, desc: '火瑚群島怪異飛蛾屍骸祭煉之盾，硬抗禁制與轟擊減傷 28%。' },
    aliases: ['晶鱗盾', '晶鳞盾', 'jinglin-dun'],
    desc: '韓立滯留火瑚群島時以怪異飛蛾甲殼屍骸祭煉而成的晶瑩鱗盾，防禦極為堅韌，曾於廣寒宮登山梯力抗古禁制。',
  }),
  mkItem('w-lingjie-canon/tianwai-mojia', '天外魔甲', 'armor', {
    unit: '件', value: 860000, tier: 'spirit', quality: 'legend', req: { realm: 6 },
    armor: { slot: 'body', ac: 220 }, mods: { ward: 24, hp: 3200 },
    fabao: { key: 'tianwai-mojia', power: 1.5, cd: 6, desc: '以合體魔猿魔核修復之域外魔甲，護體減傷高達 38%。' },
    aliases: ['天外魔甲', 'tianwai-mojia'],
    desc: '晶族女修纖纖所持的破損域外魔甲，深入魔金山脈斬殺合體期魔猿取核修復後，魔紋流轉，防禦力冠絕合體同階。',
  }),
  mkItem('w-lingjie-canon/taiyi-qingshan', '太乙青山', 'armor', {
    unit: '座', value: 780000, tier: 'spirit', quality: 'legend', req: { realm: 6 },
    armor: { slot: 'accessory', ac: 148 }, mods: { dmgPct: 18, ward: 16 },
    fabao: { key: 'taiyi-qingshan', power: 1.95, cd: 5, desc: '廣寒界破禁所獲太乙青光重山，墜落鎮壓並封禁敵手。' },
    aliases: ['太乙青山', 'taiyi-qingshan'],
    desc: '韓立、柳水兒與石昆於廣寒界合力以元磁神光破除上古禁制後奪得的太乙青山，青光所至山岳沉降、萬法俱滯。',
  }),
  mkItem('w-lingjie-canon/wanjian-tu', '萬劍圖', 'weapon', {
    unit: '卷', value: 760000, tier: 'spirit', quality: 'legend', req: { realm: 6 },
    weapon: { skill: 'sword', damage: 285 }, mods: { dmgPct: 20 },
    fabao: { key: 'wanjian-tu', power: 2.05, cd: 4, desc: '廣寒界偏殿遺留之劍道畫軸，展開時萬劍齊發重擊強敵。' },
    aliases: ['萬劍圖', '万剑图', 'wanjian-tu'],
    desc: '廣寒界古殿偏殿中掃蕩所得的上古劍圖靈寶，祭出後畫軸凌空展開，萬道銳利劍影如暴雨傾瀉。',
  }),
  mkItem('w-lingjie-canon/jindu-jinling-pan', '金都禁靈陣盤', 'armor', {
    unit: '盤', value: 540000, tier: 'spirit', quality: 'legend', req: { realm: 5 },
    armor: { slot: 'accessory', ac: 112 }, mods: { dmgPct: 14, ward: 12 },
    fabao: { key: 'jindu-jinling-pan', power: 1.65, cd: 5, desc: '晶族傳承禁靈陣盤，封鎖靈氣令對手停手一回合。' },
    aliases: ['金都禁靈陣盤', '金都禁靈陣', '禁靈陣盤', 'jindu-jinling-pan'],
    desc: '天雲晶族不外傳的禁靈陣盤，激發後金光四溢形成禁靈之域，專門克制高階修士瞬發秘術。',
  }),
  mkItem('w-lingjie-canon/xuanguang-ren', '玄光刃', 'weapon', {
    unit: '柄', value: 690000, tier: 'spirit', quality: 'legend', req: { realm: 6 },
    weapon: { skill: 'blade', damage: 270 }, mods: { dmgPct: 18 },
    fabao: { key: 'xuanguang-ren', power: 1.90, cd: 4, desc: '廣寒界斬殺戎族統領所得之玄光利刃，瞬發破空重斬。' },
    aliases: ['玄光刃', 'xuanguang-ren'],
    desc: '於廣寒界斬殺追獵月仙子與曲兒的戎族強者所得之奇刃，刃身玄光如水，催動時疾如電芒直取要害。',
  }),

  // ── 3 件原著傀儡核心 ──
  mkItem('w-lingjie-canon/wawa-core', '通靈白蛇傀儡盒（娃娃）', 'misc', {
    unit: '具', value: 920000, tier: 'spirit', quality: 'legend',
    aliases: ['通靈白蛇傀儡盒', '通靈傀儡盒', '娃娃傀儡盒', 'wawa-core'],
    desc: '萬古族傀儡大師甲天木為報救命與靈侍之恩所贈之長形木盒，內臥煉虛級白蛇化女通靈傀儡「娃娃」；持有後可 deploy <1-5> 娃娃 出戰或執行 puppet recruit 娃娃 正式認主。',
  }),
  mkItem('w-lingjie-canon/wangu-puppet-core', '萬古千機傀儡核心', 'misc', {
    unit: '枚', value: 1180000, tier: 'spirit', quality: 'legend',
    aliases: ['萬古千機傀儡核心', '千機傀儡核心', 'wangu-puppet-core'],
    desc: '雷鳴大陸萬古族秘煉機關戰傀之中樞核心，千機子伏蛟城易寶所贈；持有後可 deploy <1-5> 萬古千機戰傀 出戰（增傷 6%／減傷 8%）。',
  }),
  mkItem('w-lingjie-canon/xuanjing-puppet-core', '晶族玄晶陣傀核心', 'misc', {
    unit: '枚', value: 1120000, tier: 'spirit', quality: 'legend',
    aliases: ['晶族玄晶陣傀核心', '玄晶陣傀核心', 'xuanjing-puppet-core'],
    desc: '晶族萬棱折光陣紋與石繭族重殼合煉之陣傀中樞；持有後可 deploy <1-5> 晶族玄晶陣傀 出戰（減傷 6%／反彈 12%）。',
  }),

  // ── 12 件原著奇物／靈藥／礦材 ──
  mkItem('w-lingjie-canon/shuilizhu', '水璃珠', 'misc', {
    unit: '顆', value: 620000, tier: 'spirit', quality: 'legend',
    aliases: ['水璃珠', '璃水珠', 'shuilizhu'],
    desc: '魔金山脈斬殺鐵翅魔化身所得之冰水至寶。攜於身側可令萬古族通靈傀儡「娃娃」冰水靈威大增（出戰增傷提升至 +10%）。',
  }),
  mkItem('w-lingjie-canon/kongyunjing', '空雲晶', 'misc', {
    unit: '塊', value: 360000, tier: 'spirit', quality: 'rare',
    aliases: ['空雲晶', 'kongyunjing'],
    desc: '火瑚群島鯨狀海獸腹中取得的空間靈材，為修復跨海傳送陣前往雷鳴大陸天雲十三族領地之關鍵材料。',
  }),
  mkItem('w-lingjie-canon/shijian-ore', '石繭秘礦', 'misc', {
    unit: '塊', value: 280000, tier: 'spirit', quality: 'rare',
    aliases: ['石繭秘礦', '石繭礦石', 'shijian-ore'],
    desc: '廣寒界特有之高純度煉體礦石，石繭族長老段天刃曾重託入界之人代為採集。',
  }),
  mkItem('w-lingjie-canon/jiuyan-cao', '九焰草', 'misc', {
    unit: '株', value: 340000, tier: 'spirit', quality: 'rare',
    aliases: ['九焰草', 'jiuyan-cao'],
    desc: '月仙子於廣寒界獲救後主動獻出的珍稀火屬靈草，葉脈如九道火線流轉。',
  }),
  mkItem('w-lingjie-canon/hongluo-guo', '紅羅果', 'misc', {
    unit: '枚', value: 420000, tier: 'spirit', quality: 'rare',
    aliases: ['紅羅果', 'hongluo-guo'],
    desc: '廣寒界仙界藥園所結之奇果，為日後釀造名動靈界之「紅羅仙酒」的核心主材。',
  }),
  mkItem('w-lingjie-canon/yin-lianpeng', '銀色蓮蓬', 'misc', {
    unit: '隻', value: 580000, tier: 'spirit', quality: 'legend',
    aliases: ['銀色蓮蓬', 'yin-lianpeng'],
    desc: '廣寒宮仙界藥園深池所產的療傷聖藥，對合體期以上強者亦具極佳續脈奇效。',
  }),
  mkItem('w-lingjie-canon/xuling-dan', '虛靈丹', 'misc', {
    unit: '枚', value: 640000, tier: 'spirit', quality: 'legend',
    aliases: ['虛靈丹', 'xuling-dan'],
    desc: '廣寒古殿所得之上古丹藥，專助煉虛修士突破瓶頸、凝實元嬰法力。',
  }),
  mkItem('w-lingjie-canon/huoxiao-heisha', '火陽黑紗', 'misc', {
    unit: '方', value: 300000, tier: 'spirit', quality: 'rare',
    aliases: ['火陽黑紗', '黑紗', 'huoxiao-heisha'],
    desc: '助火陽族平定烏羅族滅族危機後所獲奇紗，披之可遮蔽神念探查。',
  }),
  mkItem('w-lingjie-canon/weng-xinwu', '翁前輩密函信物', 'misc', {
    unit: '封', value: 260000, tier: 'spirit', quality: 'rare',
    aliases: ['翁前輩密函信物', '翁前輩信物', 'weng-xinwu'],
    desc: '天雲十三族坐鎮大乘翁前輩託付的私密信物，囑往後轉交風元大陸冰魄仙子與許家。',
  }),
  mkItem('w-lingjie-canon/mohe-heti', '合體魔猿魔核', 'misc', {
    unit: '枚', value: 720000, tier: 'spirit', quality: 'legend',
    aliases: ['合體魔猿魔核', '魔猿魔核', 'mohe-heti'],
    desc: '魔金山脈重傷合體期山嶽魔猿的本源魔核，正是纖纖修復破損【天外魔甲】的唯一主材。',
  }),
  mkItem('w-lingjie-canon/wangji-neidan', '王級暗獸內丹', 'misc', {
    unit: '枚', value: 760000, tier: 'spirit', quality: 'legend',
    aliases: ['王級暗獸內丹', '暗獸內丹', 'wangji-neidan'],
    desc: '廣寒界臨關閉前斬殺油盡燈枯之王級暗獸所得內丹，蘊藏極純陰寒真元，最利靈獸吞噬進階。',
  }),
  mkItem('w-lingjie-canon/ning-shen-scroll', '《凝神歸一術》玉簡', 'misc', {
    unit: '枚', value: 380000, tier: 'spirit', quality: 'rare',
    aliases: ['凝神歸一術', '凝神歸一術玉簡', 'ning-shen-scroll'],
    desc: '甲天木應諾自青族複製而來的《凝神歸一術》秘術玉簡，記載多人神念融合、窺破高階隱匿之奧秘。',
  }),
]);

function buildV157NpcSpecs() {
  return [
    // ── 雲城／天雲高層與核心大族（w-lingjie-xuetian）──
    {
      id: 'w-lingjie-xuetian/weng-dacheng',
      room: 'w-lingjie-xuetian/tianyun-crystal-throne',
      name: '翁前輩（翁姓大乘）',
      title: '天雲十三族・雲城坐鎮大乘',
      ids: ['翁前輩', '翁姓大乘', '翁姓青年', 'weng-dacheng'],
      gender: 'male', level: 1920, flags: ['friendly', 'guide', 'spar'], cat: 'spells',
      desc: '貌如青年的灰袍大乘期巨擘，長年坐鎮天雲重城雲城與伏蛟城，統籌十三族抗衡角蚩大軍與廣寒界開啟事宜，為人重諾而深謀遠慮。',
      ask: {
        '來歷|身分|身份|是誰': '翁前輩乃坐鎮天雲十三族雲城的翁姓大乘期巨擘，統御十三族迎戰角蚩大軍並掌管廣寒令調度。',
        '廣寒界|天罡印|傳送陣|雲城': '廣寒界既已提前現世，便將這枚天罡印贈你護身；至於跨大陸傳送陣，待諸位自廣寒界歸來再行放行。',
        '雲城失守|冰魄|信物|伏蛟城': '雲城雖暫為角蚩所破，我十三族已收縮退守伏蛟城。此封密函信物請道友日後返回風元大陸時，順道送予冰魄仙子與許家。',
      },
      abilities: [
        { name: '天罡鎮空印', kind: 'damage', mult: 2.3, chance: 0.24, msg: '$N抬手祭起天罡大印，沉重罡風壓得四周虛空轟鳴震顫！' },
        { name: '雲城萬陣護元', kind: 'heal', amount: 0.12, chance: 0.12, below: 0.55, msg: '$N指訣一催，天雲護城靈紋凝出玄光護體回元。' },
      ],
      drops: [{ item: 'w-lingjie-canon/tiangang-yin', chance: 0.45 }, { item: 'w-lingjie-canon/weng-xinwu', chance: 0.6 }],
    },
    {
      id: 'w-lingjie-xuetian/sha-furen',
      room: 'w-lingjie-xuetian/tianyun-crystal-throne',
      name: '沙夫人',
      title: '天雲沙族・大乘領袖',
      ids: ['沙夫人', 'sha-furen'],
      gender: 'female', level: 1880, flags: ['friendly', 'guide', 'spar'], cat: 'spells',
      desc: '天雲十三族沙族之大乘期女修，威望素著。角蚩族屢次進犯時，沙夫人總身先士卒催動萬里流沙壁壘鎮守前線。',
      ask: {
        '來歷|身分|身份|是誰': '沙夫人乃天雲十三族中沙族之大乘期領袖，統御沙暴流沙壁壘與十三族合陣戰法。',
        '沙族|合陣|抗角蚩': '十三族單論一脈雖遜於角蚩，然合沙暴固守、萬古傀儡、晶族陣盤與水魅惑心之力，角蚩亦休想輕易吞併我天雲！',
      },
      abilities: [
        { name: '流沙萬丈壁', kind: 'aoe', mult: 1.7, chance: 0.2, msg: '$N袖捲黃沙漫天，化作重重沙暴浪潮席捲四周！' },
        { name: '金沙絞天殺', kind: 'damage', mult: 2.2, chance: 0.22, msg: '$N凝萬千金沙如刃，鋪天蓋地斬向$n！' },
      ],
      drops: [{ item: 'w-lingjie-canon/xuanjing-puppet-core', chance: 0.35 }],
    },
    {
      id: 'w-lingjie-xuetian/yunzu-elder',
      room: 'w-lingjie-xuetian/tianyun-crystal-throne',
      name: '雲族長老雲舒',
      title: '天雲雲族・合體長老',
      ids: ['雲舒', '雲族長老', '雲族長老雲舒', 'yunzu-elder'],
      gender: 'male', level: 1540, flags: ['friendly', 'spar'], cat: 'spells',
      desc: '雲族長老雲舒，族中人數雖少卻在天雲十三族內排名前三。身畔雲氣繚繞，隨時可喚出本命雲獸隱匿奇襲。',
      ask: {
        '來歷|身分|身份|是誰': '雲舒為天雲十三族排名前三的雲族合體長老，專修變化隱匿之道並馭使本命雲獸。',
        '雲族|雲獸': '我雲族雖人丁稀少，但人手一頭本命雲獸，來去無形，正是角蚩前鋒最忌憚的游擊精銳。',
      },
      abilities: [{ name: '本命雲獸突襲', kind: 'damage', mult: 1.9, chance: 0.22, msg: '$N周身白雲聚化雲獸破霧撲出，直襲$n死角！' }],
      drops: [{ item: 'w-lingjie-canon/kongyunjing', chance: 0.45 }],
    },
    {
      id: 'w-lingjie-xuetian/qianji-zi',
      room: 'w-lingjie-xuetian/tianyun-crystal-palace',
      name: '千機子',
      title: '萬古族・合體長老',
      ids: ['千機子', '萬古族長老', 'qianji-zi'],
      gender: 'male', level: 1620, flags: ['friendly', 'guide', 'spar'], cat: 'spells',
      desc: '天雲萬古族合體期長老，掌管開啟廣寒界的兩座超級法陣與跨大陸傳送陣事宜。性情謹慎幹練，最重契約與靈藥交易。',
      ask: {
        '來歷|身分|身份|是誰': '千機子乃雷鳴大陸天雲萬古族的合體期長老，精於機關大陣與傀儡統帥，總攬廣寒界法陣籌備。',
        '廣寒|盟約|三長老|傳送陣': '廣寒界開啟法陣唯我萬古族能布；道友既已激發廣寒令，與我、彩仙子及段道友立約同行，事成之後跨大陸傳送陣任你借用一次！',
        '易寶|伏蛟城|仙界靈藥|萬古戰傀': '哈哈，沒想到道友竟從廣寒仙界藥園帶回如此珍稀靈藥！這具【萬古千機傀儡核心】便與道友交換，望他日共抗強敵！',
      },
      abilities: [
        { name: '千機機關箭陣', kind: 'aoe', mult: 1.65, chance: 0.22, msg: '$N拂袖放出數具萬古機關偶，暴雨般連弩齊射$n！' },
        { name: '萬古困陣鎖', kind: 'damage', mult: 2.1, chance: 0.2, msg: '$N拋出數面萬古陣盤，凌空扣成重重鎖籠鎮向$n！' },
      ],
      drops: [{ item: 'w-lingjie-canon/wangu-puppet-core', chance: 0.4 }],
    },
    {
      id: 'w-lingjie-xuetian/cailiuying',
      room: 'w-lingjie-xuetian/tianyun-crystal-palace',
      name: '彩流罌',
      title: '晶族・合體美婦長老',
      ids: ['彩流罌', '彩仙子', '晶族長老', 'cailiuying'],
      gender: 'female', level: 1580, flags: ['friendly', 'guide', 'spar'], cat: 'spells',
      desc: '氣質高雅、身材修長的晶族合體美婦，柳水兒之師尊。善煉丹、陣法與空間禁制，極愛品評稀有靈茶，在伏蛟城中與外族交易甚為公道。',
      ask: {
        '來歷|身分|身份|是誰': '彩流罌乃天雲晶族的合體期美婦長老，柳水兒之師，精擅煉丹、陣法與萬棱晶陣。',
        '廣寒|柳水兒|靈茶|盟約': '道友這盞千年靈茶清冽非凡，令妾身甚喜。小徒柳水兒已備好避空傘與金都禁靈陣，此番廣寒界之行，就託道友多加照應了。',
        '易寶|伏蛟城': '雲城撤往伏蛟城後丹藥緊缺，道友若有廣寒界帶出的銀色蓮蓬或紅羅果，妾身願以晶族秘藏重禮交換。',
      },
      abilities: [
        { name: '萬棱晶光折', kind: 'damage', mult: 2.0, chance: 0.22, msg: '$N玉手一翻，漫天晶鏡匯聚烈光直射$n！' },
        { name: '晶霧護魂', kind: 'heal', amount: 0.12, chance: 0.12, below: 0.5, msg: '$N周身凝出晶瑩光霧，瞬息撫平創傷。' },
      ],
      drops: [{ item: 'w-lingjie-canon/bikong-san', chance: 0.3 }, { item: 'w-lingjie-canon/jindu-jinling-pan', chance: 0.35 }],
    },
    {
      id: 'w-lingjie-xuetian/duan-tianren',
      room: 'w-lingjie-xuetian/tianyun-trial-ground',
      name: '段天刃',
      title: '石繭族・合體煉體長老',
      ids: ['段天刃', '石繭族長老', 'duan-tianren'],
      gender: 'male', level: 1600, flags: ['friendly', 'guide', 'spar'], cat: 'unarmed',
      desc: '皮膚隱泛岩鐵光澤的石繭族合體長老，石昆之師。肉身強橫無比，曾於戰場以血肉之軀硬扛玄天殘寶衝擊，為人爽直講義氣。',
      ask: {
        '來歷|身分|身份|是誰': '段天刃為天雲石繭族合體期長老，石昆之師，專精剛猛煉體術，素有堅不可摧之名。',
        '石繭|礦石|石昆|廣寒': '我石繭族煉體極需廣寒界所產的【石繭秘礦】。小徒石昆已修成元磁神光並持龍首玲瓏鑰，此行你們三人聯手破禁正相得益彰！',
      },
      abilities: [
        { name: '石繭裂山拳', kind: 'damage', mult: 2.25, chance: 0.24, msg: '$N雙拳浮現重重石繭甲紋，一記崩山重拳直轟$n！' },
        { name: '玄石硬軀', kind: 'heal', amount: 0.14, chance: 0.12, below: 0.55, msg: '$N全身石紋合攏震盪，硬生生穩住氣血。' },
      ],
      drops: [{ item: 'w-lingjie-canon/shijian-ore', chance: 0.65 }],
    },
    {
      id: 'w-lingjie-xuetian/jia-tianmu',
      room: 'w-lingjie-xuetian/tianjing-city',
      name: '甲天木',
      title: '萬古族・傀儡大師',
      ids: ['甲天木', '傀儡大師甲天木', 'jia-tianmu'],
      gender: 'male', level: 1360, flags: ['friendly', 'guide', 'spar'], cat: 'spells',
      desc: '萬古族中造詣驚人的傀儡大師，遭角蚩圍攻時幸得韓立相救，感念恩情引薦入雲城，並慷慨贈予煉虛級白蛇化女通靈傀儡「娃娃」及青族《凝神歸一術》。',
      ask: {
        '來歷|身分|身份|是誰': '甲天木為萬古族聲名赫赫的煉虛傀儡大師，於雲城遭角蚩族圍殺獲救後結下深交。',
        '娃娃|通靈傀儡|跨大陸傳送陣|長老': '韓兄救命之恩沒齒難忘！這口木盒裡是煉虛級白蛇通靈傀儡「娃娃」（可直接 puppet recruit 娃娃 認主）。至於跨大陸傳送陣，須向本族千機子長老立約換取。',
        '凝神歸一術|青族': '那門《凝神歸一術》並非青族核心不傳之秘，我已替道友複製了一枚玉簡，雲城四門青族聯體衛便靠此術稽查異族。',
      },
      abilities: [{ name: '白蛇機巧偶', kind: 'damage', mult: 1.85, chance: 0.22, msg: '$N揮袖放出數道通靈白蛇機偶，寒刃直刺$n！' }],
      drops: [{ item: 'w-lingjie-canon/wawa-core', chance: 0.25 }, { item: 'w-lingjie-canon/ning-shen-scroll', chance: 0.5 }],
    },
    {
      id: 'w-lingjie-xuetian/xian-xian',
      room: 'w-lingjie-xuetian/crystal-outer-hall',
      name: '纖纖',
      title: '晶族女修・魔甲持有人',
      ids: ['纖纖', '晶族女修纖纖', 'xian-xian'],
      gender: 'female', level: 1340, flags: ['friendly', 'guide', 'spar'], cat: 'spells',
      desc: '身著淡紅戰甲、肩立紅喙金瞳怪鴉的晶族煉虛女修，聰慧果斷，手握破損的域外奇寶【天外魔甲】，為尋合體級魔核修復魔甲而邀約深入魔金山脈。',
      ask: {
        '來歷|身分|身份|是誰': '纖纖乃天雲晶族煉虛期女修，肩棲異種魔鴉，手藏破損的域外魔甲並熟悉魔金山脈秘辛。',
        '魔甲|天外魔甲|魔核|魔金山脈': '這件破損【天外魔甲】非合體期魔猿的魔核無法修復！只要道友與越宗隨我深入魔金山脈除掉多眼魔、合體魔猿與鐵翅魔化身，我定將修復後的魔甲交與道友！',
        '修復魔甲|魔核|交付': '魔猿已除、魔核已得！小妹依約將魔甲禁制補齊，這件完整【天外魔甲】便交付道友防身，日後有緣再尋真麟本源！',
      },
      abilities: [{ name: '魔鴉火羽破', kind: 'damage', mult: 1.85, chance: 0.22, msg: '$N肩頭魔鴉金瞳暴亮，雙翼振出漆黑炎羽射向$n！' }],
      drops: [{ item: 'w-lingjie-canon/tianwai-mojia', chance: 0.25 }],
    },
    {
      id: 'w-lingjie-xuetian/yue-zong',
      room: 'w-lingjie-xuetian/crystal-outer-hall',
      name: '越宗',
      title: '天雲散修・魔金同行',
      ids: ['越宗', 'yue-zong'],
      gender: 'male', level: 1350, flags: ['friendly', 'spar'], cat: 'blade',
      desc: '與纖纖相約共闖魔金山脈的天雲煉虛修士，刀法沉穩老辣，熟悉多眼魔、人面鷲與魔猿盤踞之險地路徑。',
      ask: {
        '來歷|身分|身份|是誰': '越宗乃受邀與晶族纖纖同闖魔金山脈的天雲煉虛刀修，負責開路與警戒尾隨魔族。',
        '魔金山脈|路線|魔鴉|同行': '魔金山脈兇險莫測，先除掉百族戰場一帶尾隨的多眼魔，再到角魔前哨圍殺重傷的合體魔猿，千萬留神鐵翅魔化身追擊！',
      },
      abilities: [{ name: '天雲斷巒刀', kind: 'damage', mult: 1.8, chance: 0.2, msg: '$N長刀化作一道青灰弧光，力劈$n護體靈罩！' }],
      drops: [{ item: 'w-lingjie-canon/shijian-ore', chance: 0.35 }],
    },
    {
      id: 'w-lingjie-xuetian/molu-shopkeeper',
      room: 'w-lingjie-xuetian/tianyun-sacred-market',
      name: '墨綠族掌櫃',
      title: '雲城雜貨鋪・綠膚掌櫃',
      ids: ['墨綠族掌櫃', '綠膚掌櫃', 'molu-shopkeeper'],
      gender: 'male', level: 920, flags: ['friendly', 'guide'], cat: 'spells',
      desc: '雲城兩層雜貨鋪中滿臉笑容的墨綠族掌櫃，修為雖不高卻見慣了往來聖階，對雲城輿圖、天雲十三族生態與鄰近大族瞭如指掌。',
      ask: {
        '來歷|身分|身份|是誰': '墨綠族掌櫃為天雲十三族墨綠族人，在雲城坊市經營雜貨鋪兼售輿圖與百族消息。',
        '雲城|地圖|十三族|情報': '前輩收好雲城輿圖！我天雲十三族雖由晶、萬古、石繭、雲、青、墨綠、水魅、多手、陰妖、沙、火月與心魅、黑儒附庸共組，但同進同退，連角蚩、夜族、暴鳴族都不敢小覷！',
      },
      abilities: [{ name: '碧磷防身符', kind: 'damage', mult: 1.4, chance: 0.15, msg: '$N慌忙抖出數道墨綠符光護住櫃台。' }],
      drops: [{ item: 'w-lingjie-canon/kongyunjing', chance: 0.2 }],
    },
    {
      id: 'w-lingjie-xuetian/molu-elder',
      room: 'w-lingjie-xuetian/tianjing-city',
      name: '墨綠聖族長老',
      title: '墨綠族・前線軍情長老',
      ids: ['墨綠聖族長老', '墨綠族長老', 'molu-elder'],
      gender: 'male', level: 1560, flags: ['friendly', 'spar'], cat: 'spells',
      desc: '膚色深沉墨綠的合體聖階長老，列席雲城高層會議，專責彙報陸道友等前線統帥的角蚩族增兵與失城急訊。',
      ask: {
        '來歷|身分|身份|是誰': '墨綠聖族長老乃墨綠族駐雲城／天晶城之合體長老，專司軍情匯聚與前線戰報傳遞。',
        '軍情|角蚩|墨綠族': '前方陸道友剛傳回急報，角蚩族又添了五六位聖階增兵，連破數城！翁前輩已下令調派精銳馳援。',
      },
      abilities: [{ name: '墨瘴蝕靈波', kind: 'aoe', mult: 1.6, chance: 0.2, msg: '$N袖散墨綠毒瘴，悄無聲息腐蝕四周護身靈氣！' }],
      drops: [{ item: 'w-lingjie-canon/shijian-ore', chance: 0.4 }],
    },
    {
      id: 'w-lingjie-xuetian/shuimei-saintess',
      room: 'w-lingjie-xuetian/crystal-outer-hall',
      name: '水魅聖女汐瀾',
      title: '水魅族・迷魂秘術代表',
      ids: ['汐瀾', '水魅聖女', '水魅聖女汐瀾', 'shuimei-saintess'],
      gender: 'female', level: 1500, flags: ['friendly', 'spar'], cat: 'spells',
      desc: '身形婀娜若水波凝成的水魅族聖女，長於迷魂惑心秘術，常與心魅族、晶族協同佈設戰場幻霧防線。',
      ask: {
        '來歷|身分|身份|是誰': '汐瀾為天雲十三族水魅族之聖女代表，精通迷魂幻水與擾亂敵軍神識的秘術。',
        '水魅|迷魂|水魅族': '我水魅族戰法不尚蠻力，一縷幻水迷霧即可令數名同階角蚩戰將互生幻覺、自亂陣腳。',
      },
      abilities: [{ name: '碧波迷魂曲', kind: 'aoe', mult: 1.55, chance: 0.22, msg: '$N指撫水琴蕩出迷幻音紋，動搖$n神識心防！' }],
      drops: [{ item: 'w-lingjie-canon/shuilizhu', chance: 0.25 }],
    },
    {
      id: 'w-lingjie-xuetian/duoshou-general',
      room: 'w-lingjie-xuetian/tianyun-trial-ground',
      name: '多手族戰將八臂尊',
      title: '多手族・八臂御寶戰將',
      ids: ['八臂尊', '多手族戰將', '多手族戰將八臂尊', 'duoshou-general'],
      gender: 'male', level: 1520, flags: ['friendly', 'spar'], cat: 'blade',
      desc: '生有八條虬結手臂的多手族合體戰將，雙手持盾、六手分御刀戟印環，在天雲試煉場操演齊射連環戰法。',
      ask: {
        '來歷|身分|身份|是誰': '八臂尊乃天雲十三族多手族合體戰將，天生八臂同時御使多件法寶而威震試煉場。',
        '多手|八臂|多手族': '單臂修士一次只能催動一兩件寶物，我多手族八臂齊發，同階鮮有人能硬撐三息！',
      },
      abilities: [{ name: '八臂連環寶雨', kind: 'damage', mult: 2.1, chance: 0.24, msg: '$N八臂齊揮，刀戟盾環化作暴雨狂轟向$n！' }],
      drops: [{ item: 'w-lingjie-canon/xuanguang-ren', chance: 0.25 }],
    },
    {
      id: 'w-lingjie-xuetian/yinyao-envoy',
      room: 'w-lingjie-xuetian/tianjing-city',
      name: '陰妖族暗使玄幽',
      title: '陰妖族・反諜暗使',
      ids: ['玄幽', '陰妖族暗使', '陰妖族暗使玄幽', 'yinyao-envoy'],
      gender: 'male', level: 1350, flags: ['friendly', 'spar'], cat: 'spells',
      desc: '藏身天晶城簷影之間的陰妖族暗使，氣息陰冷晦澀，專責追查潛入天雲重城的角蚩奸細與詭異血影。',
      ask: {
        '來歷|身分|身份|是誰': '玄幽為天雲十三族陰妖族暗使，擅長陰遁潛行，司反制角蚩族奸細與城防暗哨之職。',
        '陰妖|奸細|血影': '近日角魔族前哨有角蚩族奸細攜著第二枚廣寒令流竄；另外伏蛟城故人向之禮身周隱有血影氣息，道友務必提高警覺！',
      },
      abilities: [{ name: '陰幽影刃刺', kind: 'damage', mult: 1.9, chance: 0.22, msg: '$N身形融於地面暗影，陡然在$n背後刺出幽冷利刃！' }],
      drops: [{ item: 'w-lingjie-canon/ning-shen-scroll', chance: 0.35 }],
    },
    {
      id: 'w-lingjie-xuetian/huoyue-priest',
      room: 'w-lingjie-xuetian/tianyun-trial-ground',
      name: '火月族祭師明燭',
      title: '火月族・晝炎夜月祭師',
      ids: ['明燭', '火月族祭師', '火月族祭師明燭', 'huoyue-priest'],
      gender: 'female', level: 1510, flags: ['friendly', 'spar'], cat: 'spells',
      desc: '披赤銀雙色法袍的火月族合體祭師，左掌烈陽火精、右掌太陰月華，能結「日月同輝」之勢困阻強敵。',
      ask: {
        '來歷|身分|身份|是誰': '明燭為天雲十三族火月族合體祭師，兼修太陽真炎與月華玄光雙系秘術。',
        '火月|日月|火月族': '白晝借日火焚盡邪祟，入夜納月華護體破隱，日月交替之下，角蚩大軍亦不敢輕犯我族防區。',
      },
      abilities: [{ name: '日月同輝鎖', kind: 'aoe', mult: 1.65, chance: 0.22, msg: '$N雙掌赤銀交錯，日炎月刃化作雙環絞向$n！' }],
      drops: [{ item: 'w-lingjie-canon/jiuyan-cao', chance: 0.45 }],
    },
    {
      id: 'w-lingjie-xuetian/xinmei-seer',
      room: 'w-lingjie-xuetian/crystal-outer-hall',
      name: '心魅族靈使靈犀',
      title: '心魅族・危機感知靈使',
      ids: ['靈犀', '心魅族靈使', '心魅族靈使靈犀', 'xinmei-seer'],
      gender: 'female', level: 1290, flags: ['friendly', 'spar'], cat: 'spells',
      desc: '雷鳴附庸小族心魅族的靈使，雙眸微閉卻能先一步感應方圓百里內殺機與空間異動，因而受邀駐守晶族外殿。',
      ask: {
        '來歷|身分|身份|是誰': '靈犀出身雷鳴附庸小族心魅族，天生具有絕強的危險感知神通，補席天雲十三族盟警戒位。',
        '心魅|感知|危機': '我心魅族雖不擅正面強攻，但凡有奸細藏於暗處或殺局將至，靈覺必定率先響起警兆！',
      },
      abilities: [{ name: '心靈預警波', kind: 'damage', mult: 1.7, chance: 0.2, msg: '$N靈眸微睜，一道無形神念震波直刺$n眉心！' }],
      drops: [{ item: 'w-lingjie-canon/ning-shen-scroll', chance: 0.3 }],
    },
    {
      id: 'w-lingjie-xuetian/heiru-artisan',
      room: 'w-lingjie-xuetian/tianjing-city',
      name: '黑儒族飛車機師',
      title: '黑儒族・飛車戰舟匠師',
      ids: ['黑儒族飛車機師', '黑儒機師', '黑儒族', 'heiru-artisan'],
      gender: 'male', level: 1270, flags: ['friendly', 'spar'], cat: 'spells',
      desc: '身材矮小、手腳敏捷的黑儒族工匠，不擅凌空遁術卻精於煉製高速飛車與防禦戰舟，替天雲聯盟馳運軍資與靈礦。',
      ask: {
        '來歷|身分|身份|是誰': '黑儒族飛車機師出身雷鳴附庸小族黑儒族，補席天雲聯盟司飛車與戰舟後勤煉製之職。',
        '黑儒|飛車|戰舟': '別看我個子矮小不善飛遁，駕起黑儒族秘煉的玄鐵飛車，速度不輸尋常煉虛遁光，硬抗流矢更是不在話下！',
      },
      abilities: [{ name: '飛車撞陣衝', kind: 'damage', mult: 1.8, chance: 0.2, msg: '$N催動袖珍玄鐵飛車暴漲數丈，帶著電弧狠狠撞向$n！' }],
      drops: [{ item: 'w-lingjie-canon/shijian-ore', chance: 0.35 }],
    },
    {
      id: 'w-lingjie-xuetian/xu-laoguai',
      room: 'w-lingjie-xuetian/tianjing-city',
      name: '許老怪',
      title: '雲城坊市・炎金交易老修',
      ids: ['許老怪', 'xu-laoguai'],
      gender: 'male', level: 1420, flags: ['friendly', 'spar'], cat: 'spells',
      desc: '常駐雲城與天晶城高階交換會的怪僻老修，手中頗有炎金之精與天外奇礦，原著中曾與韓立交易炎金之精。',
      ask: {
        '來歷|身分|身份|是誰': '許老怪為長年盤踞雲城高階坊市的散修老怪，以手藏炎金之精與各類煉器奇材聞名。',
        '炎金之精|交換|拍賣': '想換老夫手裡的炎金之精？拿得出廣寒界出來的稀世靈藥，或者瑕疵琉璃天火液，咱們便好商量。',
      },
      abilities: [{ name: '炎金熔光', kind: 'damage', mult: 1.9, chance: 0.2, msg: '$N屈指彈出一點熾烈炎金火精，洞穿虛空直襲$n！' }],
      drops: [{ item: 'w-lingjie-canon/kongyunjing', chance: 0.4 }],
    },
    {
      id: 'w-lingjie-xuetian/xiang-zhili-fujiao',
      room: 'w-lingjie-xuetian/tianyun-sacred-market',
      name: '向之禮（雲城故人）',
      title: '人界飛昇・伏蛟城故人',
      ids: ['向之禮', '向之禮（雲城故人）', '向師兄', 'xiang-zhili-fujiao'],
      gender: 'male', level: 1320, flags: ['friendly', 'guide'], cat: 'spells',
      desc: '曾在人界遊戲風塵的化神老祖向之禮，意外飛昇至此與韓立重逢於雲城與伏蛟城。然此刻他眉宇間卻隱隱泛著一絲極難察覺的血煞異光……',
      ask: {
        '來歷|身分|身份|是誰': '向之禮原為人界大晉化仙宗老祖，經空間節點飛昇靈界後流轉至雲城與伏蛟城與故人重逢。',
        '向之禮|血影|伏蛟城|故人': '韓師弟，能在異族雲城重逢真是緣分……呃！快退開！我體內寄宿著一道逃自百族戰場的詭異【血影】，牠正要藉我軀殼偷襲你！',
      },
      abilities: [{ name: '化仙赤紅箭', kind: 'damage', mult: 1.85, chance: 0.2, msg: '$N祭出三角赤紅令箭，金色烈焰呼嘯而去！' }],
      drops: [],
    },
    {
      id: 'w-lingjie-xuetian/lu-daoyou',
      room: 'w-lingjie-xuetian/tianyun-border-gate',
      name: '陸道友',
      title: '天雲邊境・前線合體統帥',
      ids: ['陸道友', '前線統帥', 'lu-daoyou'],
      gender: 'male', level: 1550, flags: ['friendly', 'guide', 'spar'], cat: 'sword',
      desc: '死守天雲邊境關的合體期統帥，浴血抵擋角蚩族域級與城級戰舟輪番進攻，第一時間向雲城翁前輩與墨綠長老傳回前線增兵急訊。',
      ask: {
        '來歷|身分|身份|是誰': '陸道友為負責鎮守天雲邊境防線的合體統帥，長年率領十三族聯軍死抗角蚩大軍。',
        '前線|角蚩|增兵|十三族合陣': '角蚩族突增五六位聖階，戰舟陣勢兇猛！請道友速往天雲晶王座助沙夫人校驗【十三族合陣】，否則伏蛟城危在旦夕！',
      },
      abilities: [{ name: '護關裂舟劍', kind: 'damage', mult: 2.05, chance: 0.22, msg: '$N斬出百丈青色劍虹，凌厲劍氣硬撼敵鋒！' }],
      drops: [{ item: 'w-lingjie-canon/xuanjing-puppet-core', chance: 0.25 }],
    },
    {
      id: 'w-lingjie-xuetian/datou-envoy',
      room: 'w-lingjie-xuetian/tianyun-border-gate',
      name: '大頭人（綠光城遺使）',
      title: '天雲十三族・廣寒令託使',
      ids: ['大頭人', '綠光城遺使', 'datou-envoy'],
      gender: 'male', level: 1280, flags: ['friendly', 'guide'], cat: 'spells',
      desc: '綠光城遭角蚩攻破時拚死突圍的大頭異族遺使，身負重傷仍緊攥貼滿赤紅符籙的白玉匣與廣寒令信訊，苦等義士送往雲城。',
      ask: {
        '來歷|身分|身份|是誰': '大頭人為綠光城淪陷之際冒死護送廣寒令白玉匣突圍的天雲遺使。',
        '綠光城|白玉匣|廣寒令|角蚩': '角蚩族大軍攻破綠光城，一名角蚩族奸細攜著第二枚廣寒令正潛伏在【角魔族前哨】！請道友斬除奸細，保住天雲入廣寒界之機！',
      },
      abilities: [{ name: '護匣震魂音', kind: 'damage', mult: 1.6, chance: 0.18, msg: '$N拍擊白玉匣震出數道護身紅符飛向$n！' }],
      drops: [{ item: 'w-lingjie-canon/jindu-jinling-pan', chance: 0.2 }],
    },

    // ── 火瑚群島火陽族（補齊原本空房 w-lingjie-xuetian/huoyang-altar）──
    {
      id: 'w-lingjie-xuetian/huoyang-elder',
      room: 'w-lingjie-xuetian/huoyang-altar',
      name: '火陽族長老',
      title: '媧氏分支・火陽族長老',
      ids: ['火陽族長老', '火陽長老', 'huoyang-elder'],
      gender: 'male', level: 1320, flags: ['friendly', 'guide'], cat: 'spells',
      desc: '雷鳴大陸外海火瑚群島火陽族（媧氏分支）長老。昔日曾以族中【烈陽丹】救治因空間風暴重傷的韓立，並請託平定死敵烏羅族餘孽。',
      ask: {
        '來歷|身分|身份|是誰': '火陽族長老統理雷鳴外海火瑚群島的媧氏分支火陽族，素以烈陽丹與火屬秘法著稱。',
        '火瑚|火陽|天雲|綠光城|娃娃': '道友既於火瑚群島甦醒，不妨先向青筱問明吞陣海獸與【空雲晶】去向，再替我族除掉烏羅族餘孽，修復古陣直達天雲十三族！',
      },
      abilities: [{ name: '烈陽丹火', kind: 'damage', mult: 1.8, chance: 0.2, msg: '$N屈指彈出一團金紅烈陽丹火轟向$n！' }],
      drops: [{ item: 'w-lingjie-canon/huoxiao-heisha', chance: 0.45 }],
    },
    {
      id: 'w-lingjie-xuetian/qing-xiao',
      room: 'w-lingjie-xuetian/huoyang-altar',
      name: '青筱',
      title: '火陽族・傳送陣引路女修',
      ids: ['青筱', '火陽族女修青筱', 'qing-xiao'],
      gender: 'female', level: 1240, flags: ['friendly', 'guide', 'spar'], cat: 'spells',
      desc: '火陽族中精明強幹的女修，熟悉火瑚群島周遭海獸出沒之地，最先指出唯有斬殺吞陣海獸取得【空雲晶】方能修好傳送陣赴雷鳴大陸。',
      ask: {
        '來歷|身分|身份|是誰': '青筱乃火瑚群島火陽族精銳女修，專司守護海島靈脈與打探跨海傳送陣材料。',
        '火瑚|烏羅|空雲晶|傳送陣': '通往天雲十三族綠光城的古傳送陣需以【空雲晶】修復；近來烏羅族餘孽趁亂潛至聖壇作祟，請道友出手斬之，我族願贈屏蔽神念之火陽黑紗！',
      },
      abilities: [{ name: '火陽連環翎', kind: 'damage', mult: 1.75, chance: 0.2, msg: '$N祭起數枚赤羽火翎交織成網罩向$n！' }],
      drops: [{ item: 'w-lingjie-canon/kongyunjing', chance: 0.5 }],
    },
    {
      id: 'w-lingjie-xuetian/wuluo-remnant',
      room: 'w-lingjie-xuetian/huoyang-altar',
      name: '烏羅族餘孽',
      title: '烏羅皇族・靈漩邪光',
      ids: ['烏羅族餘孽', '烏羅族', 'wuluo-remnant'],
      gender: 'male', level: 1360, flags: ['boss', 'spar'], cat: 'spells',
      desc: '昔日被媧氏一族滅族的烏羅皇族殘孽，怨毒陰狠，專修歹毒無比的「靈漩邪光」，妄圖摧毀火陽族聖壇與跨海傳送陣。',
      ask: {
        '來歷|身分|身份|是誰': '烏羅族餘孽乃遭媧氏一族傾覆的烏羅皇族遺種，潛返火陽族聖壇欲報滅族血仇。',
        '靈漩邪光|烏羅': '桀桀！火陽族當年滅我皇族，今日便用靈漩邪光將這座聖壇與你們一併抹殺！',
      },
      abilities: [
        { name: '靈漩邪光', kind: 'damage', mult: 2.2, chance: 0.25, msg: '$N雙瞳旋出灰黑漩渦，一道歹毒靈漩邪光激射$n要害！' },
        { name: '烏羅毒煞霧', kind: 'aoe', mult: 1.5, chance: 0.16, msg: '$N口噴陰寒黑霧，煞氣如潮湧向四周！' },
      ],
      drops: [
        { item: 'w-lingjie-canon/jinglin-dun', chance: 0.45 },
        { item: 'w-lingjie-canon/huoxiao-heisha', chance: 0.8 },
        { item: 'w-lingjie-canon/kongyunjing', chance: 0.9 },
      ],
    },

    // ── 雲城城門青族（w-lingjie-fengyuan-clans/yuncheng-teleport-array）──
    {
      id: 'w-lingjie-fengyuan-clans/qingzu-guards',
      room: 'w-lingjie-fengyuan-clans/yuncheng-teleport-array',
      name: '青族聯體衛',
      title: '天雲青族・雲城城門聯體守衛',
      ids: ['青族聯體衛', '青族', '凝神衛', 'qingzu-guards'],
      gender: 'male', level: 1260, flags: ['friendly', 'guide', 'spar'], cat: 'spells',
      desc: '同胞一胎六七位的青族聯體兄弟，分列雲城傳送陣門兩側。齊施《凝神歸一術》後，縱然高出數層的修士亦難瞞過其神念探查。',
      ask: {
        '來歷|身分|身份|是誰': '青族聯體衛乃天雲十三族青族所派城門守衛，同胞兄弟血脈相連，專司稽查潛入異族。',
        '凝神歸一術|青族|雲城|探查': '我等兄弟同氣連枝，施展《凝神歸一術》神念融為一體，任何角蚩奸細都無所遁形！此枚複製玉簡便贈與道友參詳。',
      },
      abilities: [{ name: '凝神歸一神念擊', kind: 'damage', mult: 1.85, chance: 0.22, msg: '$N數名兄弟同時掐訣，凝作一道磅礴神念利錐直貫$n識海！' }],
      drops: [{ item: 'w-lingjie-canon/ning-shen-scroll', chance: 0.65 }],
    },

    // ── 角蚩奸細、魔金山脈與伏蛟血影 Boss（w-lingjie-xuetian 非安全房）──
    {
      id: 'w-lingjie-xuetian/jiaochi-spy',
      room: 'w-lingjie-xuetian/jiaomo-outpost',
      name: '角蚩族奸細',
      title: '角魔前哨・廣寒令盜竊者',
      ids: ['角蚩族奸細', '角蚩奸細', 'jiaochi-spy'],
      gender: 'male', level: 1380, flags: ['boss', 'spar'], cat: 'spells',
      desc: '趁綠光城失陷混入前哨的角蚩族精銳奸細，懷揣第二枚【廣寒令】與偷來的陣圖，意圖阻止天雲十三族開啟廣寒界。',
      ask: {
        '來歷|身分|身份|是誰': '角蚩族奸細乃奉角蚩聖族長老會之命潛入天雲盜取廣寒令與禁制陣圖的暗探。',
        '廣寒令|陣圖': '區區外族也想染指我角蚩族誌在必得的第二枚廣寒令？受死吧！',
      },
      abilities: [
        { name: '角蚩血角矛', kind: 'damage', mult: 2.15, chance: 0.24, msg: '$N額間獨角迸出赤芒，凝成血色骨矛洞穿$n！' },
        { name: '禁制暗雷陣', kind: 'aoe', mult: 1.5, chance: 0.16, msg: '$N擲出數枚暗雷陣珠，轟然引爆封鎖四周退路！' },
      ],
      drops: [
        { item: 'w-lingjie-canon/jindu-jinling-pan', chance: 0.45 },
        { item: 'w-lingjie-canon/xuanjing-puppet-core', chance: 0.35 },
        { item: 'w-lingjie-leiming/guanghan-token', chance: 0.7 },
      ],
    },
    {
      id: 'w-lingjie-xuetian/mojin-moyuan',
      room: 'w-lingjie-xuetian/jiaomo-outpost',
      name: '合體魔猿',
      title: '魔金山脈・重傷山嶽魔猿',
      ids: ['合體魔猿', '魔猿', '山嶽魔猿', 'mojin-moyuan'],
      gender: 'none', level: 1580, flags: ['boss', 'spar'], cat: 'unarmed',
      desc: '身形如小山的合體期魔猿，懷藏魔核與半截玄天殘刃；雖於魔金山脈內重傷遁出，然體內山嶽巨猿真血洶湧，兇威仍足以震殺尋常煉虛。',
      ask: {
        '來歷|身分|身份|是誰': '合體魔猿乃魔金山脈深處身懷山嶽巨猿真血的合體期魔獸霸主。',
        '魔核|天外魔甲': '吼！想要本王體內的合體魔核去修補那件天外魔甲？拿命來換！',
      },
      abilities: [
        { name: '山嶽撼地拳', kind: 'damage', mult: 2.4, chance: 0.26, msg: '$N雙拳狂錘胸口，攜萬鈞魔山之威轟然砸向$n！' },
        { name: '玄天殘刃斬', kind: 'aoe', mult: 1.75, chance: 0.16, msg: '$N怒吼揮出暗金殘刃，一道法則刃光橫切四周！' },
      ],
      drops: [
        { item: 'w-lingjie-canon/mohe-heti', chance: 1.0 },
        { item: 'w-lingjie-canon/tianwai-mojia', chance: 0.35 },
        { item: 'w-lingjie-canon/wangu-puppet-core', chance: 0.3 },
      ],
    },
    {
      id: 'w-lingjie-xuetian/duoyan-mo',
      room: 'w-lingjie-xuetian/hundred-clans-battlefield',
      name: '多眼魔',
      title: '魔金山脈・尾隨魔修',
      ids: ['多眼魔', 'duoyan-mo'],
      gender: 'none', level: 1390, flags: ['boss', 'spar'], cat: 'spells',
      desc: '周身生滿數十隻幽綠魔眼的高階魔族，擅長在戰場邊緣尾隨追蹤、伺機偷襲深入魔金山脈尋寶的隊伍。',
      ask: {
        '來歷|身分|身份|是誰': '多眼魔乃遊蕩於百族戰場與魔金山脈外圍、尾隨韓立與纖纖一行的詭異多眼魔族。',
        '魔眼|追蹤': '桀桀，不管你們往哪裡躲，都逃不過我這數十隻噬魂魔眼的凝視！',
      },
      abilities: [
        { name: '千瞳攝魂光', kind: 'damage', mult: 2.1, chance: 0.24, msg: '$N渾身數十魔眼齊放幽光，死死定住並灼燒$n神魂！' },
      ],
      drops: [{ item: 'w-lingjie-canon/shijian-ore', chance: 0.55 }],
    },
    {
      id: 'w-lingjie-xuetian/tiechi-mo',
      room: 'w-lingjie-xuetian/hundred-clans-battlefield',
      name: '鐵翅魔化身',
      title: '魔金山脈・追殺魔尊化身',
      ids: ['鐵翅魔化身', '鐵翅魔', 'tiechi-mo'],
      gender: 'male', level: 1560, flags: ['boss', 'spar'], cat: 'spells',
      desc: '背負一對漆黑鐵翅的強悍魔尊化身，為奪魔金山脈異寶瘋狂追殺眾人，隨身攜有冰水奇珍【水璃珠】。',
      ask: {
        '來歷|身分|身份|是誰': '鐵翅魔化身乃魔金山脈深處鐵翅魔尊所降強大化身，手持水璃珠四處獵殺外來修士。',
        '水璃珠|追殺': '想奪我這顆水璃珠給那白蛇傀儡？先擋下本座的鐵翅罡風再說！',
      },
      abilities: [
        { name: '鐵翅裂風刃', kind: 'damage', mult: 2.3, chance: 0.25, msg: '$N雙翅一扇，兩道漆黑鐵翅刃罡割裂空氣直斬$n！' },
        { name: '水璃冰潮', kind: 'aoe', mult: 1.65, chance: 0.18, msg: '$N催動水璃珠捲起徹骨寒濤席捲四周！' },
      ],
      drops: [
        { item: 'w-lingjie-canon/shuilizhu', chance: 1.0 },
        { item: 'w-lingjie-canon/xuanjing-puppet-core', chance: 0.35 },
      ],
    },
    {
      id: 'w-lingjie-xuetian/xueying-xiangzhili',
      room: 'w-lingjie-xuetian/hundred-clans-battlefield',
      name: '血影・向之禮',
      title: '伏蛟奇襲・附身邪血影',
      ids: ['血影・向之禮', '血影', '附身血影', 'xueying-xiangzhili'],
      gender: 'male', level: 1540, flags: ['boss', 'spar'], cat: 'spells',
      desc: '潛伏在雲城故人向之禮體內的詭異血影魔物！趁伏蛟城易寶重逢之際驟然暴起偷襲，企圖吞噬修士元神與仙界靈藥。',
      ask: {
        '來歷|身分|身份|是誰': '血影・向之禮乃於雲城戰亂中附身向之禮並伺機在伏蛟城暴起偷襲的詭異血影魔魂。',
        '血影|伏蛟城|偷襲': '哈哈哈！好一個重情義的故人，乖乖把廣寒界帶出來的靈藥與元神交給本血影吧！',
      },
      abilities: [
        { name: '血影噬元爪', kind: 'damage', mult: 2.3, chance: 0.25, msg: '$N化作數道猩紅血影撲散而來，噬魂魔爪直取$n天靈！' },
        { name: '血海化形', kind: 'heal', amount: 0.12, chance: 0.12, below: 0.45, msg: '$N散成一灘腥血再聚，竟憑空修補了不少創口。' },
      ],
      drops: [
        { item: 'w-lingjie-canon/xuling-dan', chance: 0.65 },
        { item: 'w-lingjie-canon/weng-xinwu', chance: 0.5 },
      ],
    },

    // ── 廣寒界原著角色與暗獸／戎族 Boss（w-lingjie-guanghan）──
    {
      id: 'w-lingjie-guanghan/yue-xianzi',
      room: 'w-lingjie-guanghan/guanghan-outer-hall',
      name: '月仙子',
      title: '天雲女修・金篆文知情者',
      ids: ['月仙子', 'yue-xianzi'],
      gender: 'female', level: 1330, flags: ['friendly', 'guide', 'spar'], cat: 'spells',
      desc: '與胥姓老者同入廣寒界的天雲女修，遭四名戎族強者追殺幸獲搭救。為謝救命之恩，主動獻出【九焰草】並口口相傳金篆文與《煉神術》秘辛。',
      ask: {
        '來歷|身分|身份|是誰': '月仙子乃天雲十三族派入廣寒界歷練的煉虛女修，熟稔上古仙文與金篆文。',
        '煉神術|金篆文|九焰草|廣寒': '多謝道友斬退戎族追兵！這株【九焰草】與仙界靈藥請收下；據我以金篆文破譯，廣寒宮深處正藏有無上神識秘法《煉神術》！',
      },
      abilities: [{ name: '月華清刃', kind: 'damage', mult: 1.8, chance: 0.2, msg: '$N輕拂銀袖，數道清冷月華飛刃斬向$n！' }],
      drops: [{ item: 'w-lingjie-canon/jiuyan-cao', chance: 0.5 }],
    },
    {
      id: 'w-lingjie-guanghan/xu-elder',
      room: 'w-lingjie-guanghan/guanghan-outer-hall',
      name: '胥姓老者',
      title: '天雲宿老・月仙子同行',
      ids: ['胥姓老者', '胥老者', 'xu-elder'],
      gender: 'male', level: 1320, flags: ['friendly', 'spar'], cat: 'spells',
      desc: '與月仙子結伴進入廣寒界的天雲老者，行事老成持重，對戎族獵手手段與廣寒界禁靈區域頗為了解。',
      ask: {
        '來歷|身分|身份|是誰': '胥姓老者為天雲十三族與月仙子結伴進入廣寒界的宿老，擅長輔陣與辨識戎族行蹤。',
        '戎族|廣寒界': '戎族實力不遜於角蚩族，其統領手中藏有凌厲至寶【玄光刃】，若遇上切記不可大意！',
      },
      abilities: [{ name: '寒玉防陣', kind: 'heal', amount: 0.1, chance: 0.15, below: 0.6, msg: '$N祭出寒玉陣牌，綻起薄藍光幕護住周身。' }],
      drops: [{ item: 'w-lingjie-canon/hongluo-guo', chance: 0.35 }],
    },
    {
      id: 'w-lingjie-guanghan/rongzu-hunter',
      room: 'w-lingjie-guanghan/guanghan-ice-plain',
      name: '戎族追獵統領',
      title: '廣寒冰原・戎族獵殺統領',
      ids: ['戎族追獵統領', '戎族統領', 'rongzu-hunter'],
      gender: 'male', level: 1440, flags: ['boss', 'spar'], cat: 'blade',
      desc: '跨入廣寒界圍殺月仙子、胥姓老者與曲兒的戎族強者統領，悍勇狡詐，身佩鋒利無雙的【玄光刃】並窺伺《煉神術》傳承。',
      ask: {
        '來歷|身分|身份|是誰': '戎族追獵統領乃廣寒界中奉命獵殺天雲修士、搶奪《煉神術》殘卷的戎族精銳統領。',
        '玄光刃|煉神術': '識相的便交出月仙子與那株藥童，否則讓你死在我這柄玄光刃之下！',
      },
      abilities: [
        { name: '玄光裂空斬', kind: 'damage', mult: 2.25, chance: 0.25, msg: '$N掌中玄光刃暴吐寒芒，瞬間劃裂冰原斬向$n！' },
        { name: '戎族血戰吼', kind: 'aoe', mult: 1.55, chance: 0.16, msg: '$N仰天發出血戰怒嘯，霸道震波轟向四周！' },
      ],
      drops: [
        { item: 'w-lingjie-canon/xuanguang-ren', chance: 1.0 },
        { item: 'w-lingjie-canon/wanjian-tu', chance: 0.35 },
      ],
    },
    {
      id: 'w-lingjie-guanghan/yinmu-anshou',
      room: 'w-lingjie-guanghan/guanghan-gravity-plain',
      name: '銀目暗獸',
      title: '暗獸森林・合體初期古獸',
      ids: ['銀目暗獸', '銀目獸', 'yinmu-anshou'],
      gender: 'none', level: 1520, flags: ['boss', 'spar'], cat: 'unarmed',
      desc: '棲息於廣寒界重力古原與暗獸森林的合體初期古獸，雙眸泛銀白死光，能潛入陰暗突襲，曾與韓立、柳水兒及石昆展開激烈惡戰。',
      ask: {
        '來歷|身分|身份|是誰': '銀目暗獸乃廣寒界暗獸森林中橫行的合體初期上古暗獸，守衛通往太乙青山與古殿之要道。',
        '暗獸|太乙青山': '低沉嘶吼自銀目暗獸喉間滾出，獸影一閃便融進禁空重壓之中！',
      },
      abilities: [
        { name: '銀目死光', kind: 'damage', mult: 2.25, chance: 0.25, msg: '$N雙瞳銀輝暴漲，兩道貫骨死光射向$n！' },
        { name: '暗影重力壓', kind: 'aoe', mult: 1.6, chance: 0.18, msg: '$N催動重力古原之威，龐大陰影轟然下沉！' },
      ],
      drops: [
        { item: 'w-lingjie-canon/taiyi-qingshan', chance: 0.45 },
        { item: 'w-lingjie-canon/bikong-san', chance: 0.35 },
        { item: 'w-lingjie-canon/shijian-ore', chance: 0.7 },
      ],
    },
    {
      id: 'w-lingjie-guanghan/wangji-anshou',
      room: 'w-lingjie-guanghan/guanghan-ice-plain',
      name: '王級暗獸',
      title: '廣寒冰原・臨終古獸王者',
      ids: ['王級暗獸', '暗獸王', 'wangji-anshou'],
      gender: 'none', level: 1620, flags: ['boss', 'spar'], cat: 'unarmed',
      desc: '盤踞廣寒冰原深處的王級暗獸，雖已壽元將盡、油盡燈枯，然一舉一動仍攜摧山倒海之勢；體內【王級暗獸內丹】乃是靈獸夢寐以求之珍寶。',
      ask: {
        '來歷|身分|身份|是誰': '王級暗獸乃稱霸廣寒界深處的上古暗獸王者，臨界關閉前仍散發令人窒息的獸王煞壓。',
        '內丹|暗獸王': '獸王仰天發出一聲震撼冰原的蒼涼低鳴，似知大限將至仍誓死捍衛內丹！',
      },
      abilities: [
        { name: '王獸蝕天爪', kind: 'damage', mult: 2.45, chance: 0.26, msg: '$N拖著殘軀怒揮漆黑巨爪，冰原應聲裂開數十丈深溝！' },
        { name: '末日獸王波', kind: 'aoe', mult: 1.75, chance: 0.18, msg: '$N拼盡餘生煞元震蕩冰原，萬里雪霧翻騰狂嘯！' },
      ],
      drops: [
        { item: 'w-lingjie-canon/wangji-neidan', chance: 1.0 },
        { item: 'w-lingjie-canon/tiangang-yin', chance: 0.35 },
        { item: 'w-lingjie-canon/wangu-puppet-core', chance: 0.3 },
      ],
    },
  ];
}

export const V157_STORIES = Object.freeze([
  {
    id: 'w-lingjie-tianyun-huoyang',
    title: '火瑚歸途・綠光城與通靈傀儡娃娃',
    giver: 'w-lingjie-xuetian/huoyang-elder',
    topic: '火瑚|火陽|天雲|綠光城|娃娃',
    min: 1111,
    levels: '1111–1368',
    requires: [],
    intro: '火陽族長老遞過一瓶溫熱烈陽丹嘆道：「空間風暴將道友捲至雷鳴外海火瑚群島。欲修好通往天雲十三族綠光城的古傳送陣，須先向青筱問明空雲晶與烏羅族餘孽蹤跡；入雲城後更可得見青族、墨綠族與萬古族甲天木大師！」',
    steps: [
      {
        title: '問詢青筱探空雲晶',
        desc: '在火陽族聖壇向青筱詢問修復傳送陣所需之空雲晶與烏羅族動向（ask 青筱 about 空雲晶）。',
        goal: { type: 'ask', npc: 'w-lingjie-xuetian/qing-xiao', topic: '火瑚|烏羅|空雲晶|傳送陣' },
        done: '青筱低聲道：「通往天雲綠光城的古陣必用空雲晶修補；偏巧烏羅族餘孽正潛來聖壇搗亂，除掉他便能得回空雲晶與防禦奇寶。」',
        reward: { exp: 180000, pot: 42000, gold: 50000 },
      },
      {
        title: '斬除烏羅族餘孽',
        desc: '在火陽族聖壇擊殺施展靈漩邪光的烏羅族餘孽（kill 烏羅族餘孽）。',
        goal: { type: 'kill', target: 'w-lingjie-xuetian/wuluo-remnant', count: 1 },
        done: '烏羅族餘孽化作黑灰消散！你順利取得空雲晶、屏蔽神念的【火陽黑紗】，更以異蛾甲殼煉成護盾靈寶【晶鱗盾】。',
        reward: { exp: 260000, pot: 60000, gold: 80000, items: ['w-lingjie-canon/jinglin-dun', 'w-lingjie-canon/kongyunjing', 'w-lingjie-canon/huoxiao-heisha'] },
      },
      {
        title: '接應綠光城大頭人遺使',
        desc: '傳送至天雲邊境關，向大頭人詢問綠光城破與角蚩奸細線索（ask 大頭人 about 廣寒令）。',
        goal: { type: 'ask', npc: 'w-lingjie-xuetian/datou-envoy', topic: '綠光城|白玉匣|廣寒令|角蚩' },
        done: '大頭人咬牙遞上線索：「綠光城既陷，一名角蚩族奸細攜第二枚廣寒令逃往【角魔族前哨】，切莫讓牠毀我天雲生機！」',
        reward: { exp: 190000, pot: 45000, gold: 55000 },
      },
      {
        title: '截殺角蚩族奸細',
        desc: '趕赴角魔族前哨斬殺攜帶第二枚廣寒令的角蚩族奸細（kill 角蚩族奸細）。',
        goal: { type: 'kill', target: 'w-lingjie-xuetian/jiaochi-spy', count: 1 },
        done: '角蚩族奸細伏誅，你保住天雲廣寒令機緣並奪獲晶族禁靈秘寶【金都禁靈陣盤】！',
        reward: { exp: 290000, pot: 68000, gold: 90000, items: ['w-lingjie-canon/jindu-jinling-pan'] },
      },
      {
        title: '見識青族《凝神歸一術》',
        desc: '前往雲城傳送陣向青族聯體衛詢問同胞聯體探查秘術（ask 青族聯體衛 about 凝神歸一術）。',
        goal: { type: 'ask', npc: 'w-lingjie-fengyuan-clans/qingzu-guards', topic: '凝神歸一術|青族|雲城|探查' },
        done: '數名青族聯體兄弟齊施神念確認你非角蚩暗探，讚嘆之餘贈出《凝神歸一術》複製玉簡。',
        reward: { exp: 200000, pot: 48000, gold: 60000, items: ['w-lingjie-canon/ning-shen-scroll'] },
      },
      {
        title: '墨綠族店鋪探天雲百族',
        desc: '在天雲聖城坊市向墨綠族掌櫃購買雲城地圖並打聽十三族格局（ask 墨綠族掌櫃 about 十三族）。',
        goal: { type: 'ask', npc: 'w-lingjie-xuetian/molu-shopkeeper', topic: '雲城|地圖|十三族|情報' },
        done: '綠膚掌櫃笑瞇瞇道出天雲十三族共生架構與鄰近角蚩、夜族、暴鳴族局勢。',
        reward: { exp: 180000, pot: 42000, gold: 52000 },
      },
      {
        title: '訪甲天木獲贈娃娃',
        desc: '前往天晶城坊市拜訪萬古族傀儡大師甲天木，談妥通靈傀儡娃娃與跨大陸傳送陣（ask 甲天木 about 娃娃）。',
        goal: { type: 'ask', npc: 'w-lingjie-xuetian/jia-tianmu', topic: '娃娃|通靈傀儡|跨大陸傳送陣|長老' },
        done: '甲天木感激救命之恩，贈予煉虛級白蛇化女【通靈白蛇傀儡盒（娃娃）】，並指點前往晶族聖殿面見千機子等三位長老！',
        reward: { exp: 320000, pot: 75000, gold: 120000, items: ['w-lingjie-canon/wawa-core'], title: '天雲客卿' },
      },
    ],
    finale: '自火瑚群島跨海入天雲十三族，截奸細、探雲城、結交青族與墨綠族，更獲甲天木贈予通靈白蛇傀儡【娃娃】！',
    thanks: '火陽族長老遙遙抱拳：「道友恩義火陽永記，願天雲客卿一路順遂！」',
  },
  {
    id: 'w-lingjie-tianyun-mojin',
    title: '魔金山脈・天外魔甲與合體魔猿',
    giver: 'w-lingjie-xuetian/xian-xian',
    topic: '魔金|魔甲|天外魔甲|魔猿',
    min: 1250,
    levels: '1250–1580',
    requires: [],
    intro: '晶族女修纖纖輕撫肩頭魔鴉，低聲道：「我手中藏有一件破損的域外奇寶【天外魔甲】，唯需魔金山脈合體魔猿之魔核方能修復。若道友願與越宗同行獵殺魔猿，修復後我願將魔甲相贈！」',
    steps: [
      {
        title: '與纖纖定魔甲約',
        desc: '在晶族外殿向纖纖詢問破損天外魔甲與魔猿魔核之約（ask 纖纖 about 天外魔甲）。',
        goal: { type: 'ask', npc: 'w-lingjie-xuetian/xian-xian', topic: '魔甲|天外魔甲|魔核|魔金山脈' },
        done: '纖纖頷首展露淡紅戰甲：「魔核不可錯過，請先與身側越宗確認此行路線。」',
        reward: { exp: 200000, pot: 48000, gold: 60000 },
      },
      {
        title: '與越宗議定路線',
        desc: '向晶族外殿的越宗詢問深入魔金山脈的險地路線（ask 越宗 about 魔金山脈）。',
        goal: { type: 'ask', npc: 'w-lingjie-xuetian/yue-zong', topic: '魔金山脈|路線|魔鴉|同行' },
        done: '越宗正色道：「先肅清尾隨的多眼魔，再往角魔族前哨圍剿重傷合體魔猿，小心鐵翅魔化身截殺！」',
        reward: { exp: 210000, pot: 50000, gold: 65000 },
      },
      {
        title: '除掉尾隨的多眼魔',
        desc: '前往百族大戰前線斬殺尾隨窺探的多眼魔（kill 多眼魔）。',
        goal: { type: 'kill', target: 'w-lingjie-xuetian/duoyan-mo', count: 1 },
        done: '數十隻魔眼齊爆，多眼魔轟然潰散，身後再無眼線尾隨！',
        reward: { exp: 260000, pot: 62000, gold: 78000 },
      },
      {
        title: '斬合體魔猿奪魔核',
        desc: '深入角魔族前哨斬殺重傷的合體魔猿，奪取合體魔猿魔核（kill 合體魔猿）。',
        goal: { type: 'kill', target: 'w-lingjie-xuetian/mojin-moyuan', count: 1 },
        done: '合體魔猿不甘嘶吼倒下，你順利挖出滾燙的【合體魔猿魔核】，隱約察覺到山嶽巨猿真血震盪！',
        reward: { exp: 420000, pot: 98000, gold: 135000, items: ['w-lingjie-canon/mohe-heti'] },
      },
      {
        title: '破殺鐵翅魔化身得水璃珠',
        desc: '回百族大戰前線反殺追兵鐵翅魔化身，奪取水璃珠（kill 鐵翅魔化身）。',
        goal: { type: 'kill', target: 'w-lingjie-xuetian/tiechi-mo', count: 1 },
        done: '鐵翅魔化身崩解，一顆寒氣盈盈的【水璃珠】落入掌心——正適合配給萬古族通靈傀儡「娃娃」！',
        reward: { exp: 390000, pot: 90000, gold: 125000, items: ['w-lingjie-canon/shuilizhu'] },
      },
      {
        title: '返纖纖處修復天外魔甲',
        desc: '攜魔核返回晶族外殿向纖纖覆命，領取修復完畢的天外魔甲（ask 纖纖 about 修復魔甲）。',
        goal: { type: 'ask', npc: 'w-lingjie-xuetian/xian-xian', topic: '修復魔甲|魔核|交付|天外魔甲' },
        done: '纖纖將合體魔核嵌入甲心，魔紋瞬息重生！她微笑將完整【天外魔甲】交付於你，自此魔甲護體、萬法難傷。',
        reward: { exp: 450000, pot: 110000, gold: 160000, items: ['w-lingjie-canon/tianwai-mojia'], title: '魔金屠猿' },
      },
    ],
    finale: '魔金山脈血戰告捷！你奪得合體魔核修復【天外魔甲】，更從鐵翅魔化身手中收獲【水璃珠】強化通靈傀儡娃娃！',
    thanks: '纖纖抱拳微笑：「道友神通非凡，日後若尋得真麟本源，小妹定當相邀！」',
  },
  {
    id: 'w-lingjie-tianyun-guanghan',
    title: '天雲三長老盟約・廣寒界尋寶與煉神術',
    giver: 'w-lingjie-xuetian/qianji-zi',
    topic: '廣寒|盟約|三長老|傳送陣|煉神術',
    min: 1300,
    levels: '1300–1600',
    requires: [],
    intro: '萬古族長老千機子展開廣寒令星圖沉聲道：「道友既已激發廣寒令，便與翁前輩及我三人定下盟約！護我晶族柳水兒、石繭族石昆同入廣寒界尋寶破禁，歸來之後跨大陸傳送陣必為道友開啟！」',
    steps: [
      {
        title: '拜見翁前輩獲天罡印',
        desc: '前往天雲晶王座拜見雲城坐鎮大乘翁前輩，請領入界護身寶物（ask 翁前輩 about 廣寒界）。',
        goal: { type: 'ask', npc: 'w-lingjie-xuetian/weng-dacheng', topic: '廣寒界|天罡印|傳送陣|雲城' },
        done: '翁前輩審視你片刻頷首，揮袖贈予防身重寶【天罡印】：「既為我天雲出力，入界後切莫墜了威名。」',
        reward: { exp: 260000, pot: 62000, gold: 80000, items: ['w-lingjie-canon/tiangang-yin'] },
      },
      {
        title: '會見晶族彩流罌',
        desc: '在晶族聖殿與彩流罌品靈茶締約（ask 彩流罌 about 廣寒）。',
        goal: { type: 'ask', npc: 'w-lingjie-xuetian/cailiuying', topic: '廣寒|柳水兒|靈茶|盟約' },
        done: '彩流罌讚嘆靈茶清雅，欣然應允盟約並囑託多加照拂愛徒柳水兒。',
        reward: { exp: 240000, pot: 58000, gold: 75000 },
      },
      {
        title: '會見石繭族段天刃',
        desc: '赴天雲試煉場向石繭族長老段天刃承諾代採石繭秘礦（ask 段天刃 about 石繭）。',
        goal: { type: 'ask', npc: 'w-lingjie-xuetian/duan-tianren', topic: '石繭|礦石|石昆|廣寒' },
        done: '段天刃大笑拍肩：「好！小徒石昆同修元磁神光，正等你攜手同破廣寒禁制！」',
        reward: { exp: 240000, pot: 58000, gold: 75000 },
      },
      {
        title: '邀約柳水兒得避空傘',
        desc: '至天淵弟子庭向柳水兒商定入界與禁靈陣事宜（ask 柳水兒 about 避空傘）。',
        goal: { type: 'ask', npc: 'w-lingjie-tianyuan/liushuier', topic: '廣寒界|避空傘|金都禁靈陣|彩流罌' },
        done: '柳水兒頷首遞來【避空傘】備用：「此傘可辟廣寒界禁空罡風，屆時與師兄石昆以元磁神光聯手破禁！」',
        reward: { exp: 250000, pot: 60000, gold: 78000, items: ['w-lingjie-canon/bikong-san'] },
      },
      {
        title: '約會石昆齊備龍首鑰',
        desc: '向石昆確認元磁神光與龍首玲瓏鑰之合作（ask 石昆 about 龍首玲瓏鑰）。',
        goal: { type: 'ask', npc: 'w-lingjie-tianyuan/shikun', topic: '廣寒界|段天刃|石繭|元磁神光|龍首玲瓏鑰' },
        done: '石昆豪爽抱拳：「師父已交代妥當，龍首玲瓏鑰由我保管，暗獸森林破禁取山全憑你我三人合力！」',
        reward: { exp: 250000, pot: 60000, gold: 78000 },
      },
      {
        title: '激戰廣寒銀目暗獸',
        desc: '步入廣寒界重力古原斬殺銀目暗獸，破禁奪取太乙青山、萬劍圖與石繭秘礦（kill 銀目暗獸）。',
        goal: { type: 'kill', target: 'w-lingjie-guanghan/yinmu-anshou', count: 1 },
        done: '銀目暗獸轟然倒地！三人合力破除古禁，收獲【太乙青山】、【萬劍圖】與足量【石繭秘礦】！',
        reward: { exp: 480000, pot: 115000, gold: 150000, items: ['w-lingjie-canon/taiyi-qingshan', 'w-lingjie-canon/shijian-ore', 'w-lingjie-canon/wanjian-tu'] },
      },
      {
        title: '斬滅戎族追獵統領',
        desc: '前往廣寒冰原擊殺追獵月仙子與曲兒的戎族追獵統領（kill 戎族追獵統領）。',
        goal: { type: 'kill', target: 'w-lingjie-guanghan/rongzu-hunter', count: 1 },
        done: '玄光閃逝，戎族統領伏誅，鋒銳無匹的【玄光刃】落入你囊中！',
        reward: { exp: 440000, pot: 105000, gold: 140000, items: ['w-lingjie-canon/xuanguang-ren'] },
      },
      {
        title: '救月仙子得靈藥與煉神術秘聞',
        desc: '在廣寒外殿向月仙子詢問金篆文與《煉神術》秘聞（ask 月仙子 about 煉神術）。',
        goal: { type: 'ask', npc: 'w-lingjie-guanghan/yue-xianzi', topic: '煉神術|金篆文|九焰草|廣寒' },
        done: '月仙子感激交出【九焰草】、【紅羅果】、【銀色蓮蓬】與【虛靈丹】，並口口相傳金篆文與《煉神術》玄機！',
        reward: { exp: 520000, pot: 125000, gold: 180000, items: ['w-lingjie-canon/jiuyan-cao', 'w-lingjie-canon/hongluo-guo', 'w-lingjie-canon/yin-lianpeng', 'w-lingjie-canon/xuling-dan'], title: '廣寒探秘' },
      },
    ],
    finale: '你與柳水兒、石昆闖破廣寒界暗獸森林，奪太乙青山、萬劍圖、玄光刃與滿園仙界靈藥，更窺見《煉神術》金篆文奧秘！',
    thanks: '千機子遙望星門嘆道：「此行遠超預期，待歸返伏蛟城，我十三族必有厚報！」',
  },
  {
    id: 'w-lingjie-tianyun-fujiao',
    title: '伏蛟城易寶・血影向之禮與十三族合陣抗角蚩',
    giver: 'w-lingjie-xuetian/weng-dacheng',
    topic: '伏蛟城|易寶|血影|合陣|抗角蚩',
    min: 1369,
    levels: '1369–1920',
    requires: [],
    intro: '雲城既破，天雲十三族主力退守伏蛟城。翁前輩面色凝重道：「角蚩族增兵壓境，我十三族正籌合陣死戰。臨出廣寒前之王級暗獸、伏蛟城故人異樣與前線軍情，皆仰仗道友查明！」',
    steps: [
      {
        title: '臨出廣寒斬王級暗獸',
        desc: '在廣寒冰原了結油盡燈枯的王級暗獸，取得王級暗獸內丹（kill 王級暗獸）。',
        goal: { type: 'kill', target: 'w-lingjie-guanghan/wangji-anshou', count: 1 },
        done: '冰原轟鳴止息，王級暗獸終告隕落，你收獲蘊含精純寒元的【王級暗獸內丹】！',
        reward: { exp: 520000, pot: 125000, gold: 165000, items: ['w-lingjie-canon/wangji-neidan'] },
      },
      {
        title: '領受翁前輩風元密函',
        desc: '返天雲晶王座向翁前輩回報並領受轉交冰魄仙子的信物（ask 翁前輩 about 冰魄）。',
        goal: { type: 'ask', npc: 'w-lingjie-xuetian/weng-dacheng', topic: '雲城失守|冰魄|信物|伏蛟城' },
        done: '翁前輩欣慰將【翁前輩密函信物】託付與你：「他日返風元大陸，務必親手交予冰魄仙子與許家！」',
        reward: { exp: 320000, pot: 76000, gold: 98000, items: ['w-lingjie-canon/weng-xinwu'] },
      },
      {
        title: '伏蛟城向千機子易寶',
        desc: '到晶族聖殿與千機子以仙界靈藥易換萬古千機傀儡核心（ask 千機子 about 易寶）。',
        goal: { type: 'ask', npc: 'w-lingjie-xuetian/qianji-zi', topic: '易寶|伏蛟城|仙界靈藥|萬古戰傀' },
        done: '千機子歡喜收下靈藥，反手奉上頂級機關中樞【萬古千機傀儡核心】！',
        reward: { exp: 360000, pot: 88000, gold: 120000, items: ['w-lingjie-canon/wangu-puppet-core'] },
      },
      {
        title: '察覺向之禮體內血影',
        desc: '於天雲聖城坊市向故人向之禮問安，察覺其體內血影異變（ask 向之禮 about 血影）。',
        goal: { type: 'ask', npc: 'w-lingjie-xuetian/xiang-zhili-fujiao', topic: '向之禮|血影|伏蛟城|故人' },
        done: '向之禮驟然痛呼示警，一道猩紅血影破體逃向【百族大戰前線】伺機偷襲！',
        reward: { exp: 300000, pot: 72000, gold: 95000 },
      },
      {
        title: '斬滅附身血影・向之禮',
        desc: '疾赴百族大戰前線徹底斬滅血影・向之禮（kill 血影・向之禮）。',
        goal: { type: 'kill', target: 'w-lingjie-xuetian/xueying-xiangzhili', count: 1 },
        done: '金雷劍光盪盡腥紅，偷襲的血影魔魂就此灰飛煙滅，向師兄元神終得安寧！',
        reward: { exp: 540000, pot: 130000, gold: 175000 },
      },
      {
        title: '赴邊境關核驗陸道友軍情',
        desc: '到天雲邊境關向統帥陸道友確認角蚩增兵軍情（ask 陸道友 about 前線）。',
        goal: { type: 'ask', npc: 'w-lingjie-xuetian/lu-daoyou', topic: '前線|角蚩|增兵|十三族合陣' },
        done: '陸道友振奮抱拳：「角蚩大軍已在陣前集結，請速赴晶王座與沙夫人試演十三族合陣！」',
        reward: { exp: 320000, pot: 78000, gold: 100000 },
      },
      {
        title: '十三族合陣校驗・對陣沙夫人',
        desc: '於天雲晶王座與沙夫人切磋校驗十三族合陣戰力（duel 沙夫人）。',
        goal: { type: 'duel', target: 'w-lingjie-xuetian/sha-furen', count: 1 },
        done: '沙暴與你的法寶神通震盪大殿！沙夫人收手微笑：「有道友這等戰力坐鎮，角蚩縱擁真靈亦休想踏平我天雲十三族！」她親授【晶族玄晶陣傀核心】！',
        reward: { exp: 760000, pot: 185000, gold: 260000, items: ['w-lingjie-canon/xuanjing-puppet-core'], title: '天雲十三族尊盟' },
      },
    ],
    finale: '伏蛟城易寶畢、血影已除，你通過沙夫人與十三族合陣檢定，榮膺【天雲十三族尊盟】並掌握萬古千機與玄晶陣傀雙王牌！',
    thanks: '翁前輩、千機子、彩流罌、段天刃與沙夫人齊齊抱拳：「跨大陸傳送陣隨時為尊盟開啟，天雲十三族永為後盾！」',
  },
]);

function enrichExistingCharacters(w) {
  const applyAsk = (protoId, extraAsk, extraDesc) => {
    const pr = w.protos.get(protoId);
    if (!pr) return;
    pr.ask = { ...(pr.ask || {}), ...extraAsk };
    if (extraDesc && !String(pr.desc || '').includes(extraDesc.slice(0, 8))) {
      pr.desc = `${pr.desc || ''}${extraDesc}`;
    }
    for (const l of w.livings.values()) {
      if (l.protoId === protoId) {
        l.ask = { ...(l.ask || {}), ...extraAsk };
        if (extraDesc && !String(l.desc || '').includes(extraDesc.slice(0, 8))) {
          l.desc = `${l.desc || ''}${extraDesc}`;
        }
      }
    }
  };

  applyAsk(
    'w-lingjie-tianyuan/liushuier',
    {
      '廣寒界|避空傘|金都禁靈陣|彩流罌|天雲': '妾身乃天雲晶族彩流罌師尊門下弟子柳水兒，擅長《金都禁靈陣》並持有師尊所賜【避空傘】。廣寒界開啟之際，願與石昆師兄及道友同修元磁神光、破禁尋寶！',
    },
    '（天雲晶族彩流罌愛徒，善《金都禁靈陣》與【避空傘】。）',
  );

  applyAsk(
    'w-lingjie-tianyuan/shikun',
    {
      '廣寒界|段天刃|石繭|元磁神光|龍首玲瓏鑰': '在下乃石繭族段天刃長老座下石昆，手中存有【龍首玲瓏鑰】，擅長近戰防禦與土遁追獵。與柳水兒師妹、道友三人齊運元磁神光，廣寒禁制何足掛齒！',
    },
    '（石繭族段天刃弟子，持龍首玲瓏鑰，與柳水兒共探廣寒界。）',
  );

  const allianceLine = '我天雲十三族乃由晶族、萬古族、石繭族、雲族、青族、墨綠族、水魅族、多手族、陰妖族、沙族、火月族等主族與心魅、黑儒附庸二席共組之頂級聯盟，由翁前輩、沙夫人坐鎮，彩流罌、千機子與段天刃三位長老共理盟務。';
  applyAsk('w-lingjie-xuetian/tianyun-priest', { '十三族|天雲十三族|聯盟': allianceLine });
  applyAsk('w-lingjie-xuetian/tianyun-crystal-king', { '十三族|天雲十三族|聯盟': allianceLine });
}

export function applyV157Tianyun13(w) {
  if (!w) return { items: 0, npcs: 0, stories: 0, simsRenamed: 0 };
  const stats = { items: 0, npcs: 0, stories: 0, simsRenamed: 0 };

  // 0) 防禦性正名既有撞名模擬玩家（千機子→百機子、彩流罌→彩靈罌）
  const simRenames = {
    'sim/lj-baizao-m1': ['千機子', '百機子'],
    'sim/lj-linghuang-m2': ['彩流罌', '彩靈罌'],
  };
  for (const [simId, [oldName, newName]] of Object.entries(simRenames)) {
    const pr = w.protos.get(simId);
    if (pr && pr.name === oldName) {
      pr.name = newName;
      pr.ids = [...new Set([newName, ...(pr.ids || []).filter((x) => x !== oldName)])];
      stats.simsRenamed++;
    }
    for (const l of w.livings.values()) {
      if (l.protoId === simId && l.name === oldName) {
        l.name = newName;
        l.ids = [...new Set([newName, ...(l.ids || []).filter((x) => x !== oldName)])];
      }
    }
  }

  // 1) 註冊 23 件原著法寶、傀儡核心與奇物原型
  const xtZone = w.zones.get('w-lingjie-xuetian');
  for (const it of V157_ITEMS) {
    if (!w.protos.has(it.id)) {
      w.protos.set(it.id, { ...it, flags: [...(it.flags || [])] });
      stats.items++;
    }
    if (xtZone) {
      xtZone.items ||= {};
      if (!xtZone.items[it.key]) xtZone.items[it.key] = { ...it, zone: 'w-lingjie-xuetian' };
    }
  }

  // 2) 原地充實柳水兒、石昆、晶族大祭司與天雲晶王對話（絕不重複建角）
  enrichExistingCharacters(w);

  // 3) 注入 35 位天雲十三族原著角色與附庸代表（全落點既有房間、零 Boss 入 safe 房）
  for (const spec of buildV157NpcSpecs()) {
    const room = w.room(spec.room);
    if (!room) continue;
    const validDrops = (spec.drops || []).filter((d) => w.protos.has(d.item));
    if (!w.protos.has(spec.id)) {
      const lv = spec.level;
      const zoneId = spec.id.split('/')[0];
      const localKey = spec.id.split('/')[1];
      const proto = {
        id: spec.id,
        zone: zoneId,
        kind: 'npc',
        name: spec.name,
        title: spec.title,
        ids: [...new Set([spec.name, localKey, ...(spec.ids || [])])],
        gender: spec.gender || 'male',
        level: lv,
        flags: [...new Set(spec.flags || [])],
        _lingjie: true,
        _v157Tianyun: true,
        skills: { force: lv, [spec.cat || 'spells']: lv, dodge: Math.round(lv * 0.9), parry: Math.round(lv * 0.9), literate: Math.min(lv, 180) },
        enable: {},
        weapon: spec.cat === 'blade' ? 'common/iron-blade' : spec.cat === 'sword' ? 'common/steel-sword' : 'common/wand',
        wear: [],
        abilities: spec.abilities || [],
        attackMsgs: [
          '$N周身天雲靈壓劇震，悍然攻向$n的$l！',
          '$N化出一道凜冽靈光，直取$n要害！',
          '$N身法微轉，攜磅礴氣勁壓向$n！',
        ],
        parryMsgs: ['$n冷哼一聲，催動護體靈光硬架了$N的攻勢。'],
        drops: validDrops,
        ask: { ...(spec.ask || {}) },
        desc: spec.desc,
      };
      w.protos.set(spec.id, proto);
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

  // 4) 掛載 4 條多步驟天雲十三族原著劇情線並刷新快取
  if (xtZone) {
    xtZone.stories ||= [];
    for (const story of V157_STORIES) {
      if (!xtZone.stories.some((s) => s && s.id === story.id)) {
        xtZone.stories.push(story);
        stats.stories++;
      }
    }
    try {
      if (w.d?.story) {
        w.d.story.cache = null;
        void w.d.story.lines;
      }
    } catch (err) {
      swallow('sanjie-v157-tianyun13.storyCache', err);
    }
  }

  return stats;
}

export default applyV157Tianyun13;
