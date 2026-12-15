// 模擬玩家：在各世界的練功路線上自行遊走練功的「玩家」。
// - 只在自己門派所屬世界的練功路線（route 開頭的房間）裡走動，找比自己弱一點的怪物練功
// - 學的是該區域門派的功法（內功一定有，部分門派還有輕功、招架、兵器的特殊功）
// - 全世界常駐、每個門派最多 2 名（共 45 名）；不會主動攻擊玩家；區域裡有玩家時等級最高只比玩家高 3 級
// - 死了會公告，屍體留在原地，身上的東西全部掉出來；過一陣子在路線上重新出現
// 這個檔案產生一個沒有房間的區域「sim」：NPC 原型與新的內功秘笈都放在這裡。

const SIM_NOTE = '（這是一位模擬玩家：inspect 可以查看完整狀態與可掉落物品。不會主動攻擊你。）';

// cat：出手用的武功類別（決定兵器與攻擊敘述）；force：內功；extra：其他激發的特殊功（類別 → 武功）
// manual：本門內功秘笈（掉落機率 20%）；moves：沒有特殊兵器功夫的門派，用招式名稱寫攻擊敘述
export const SIM_SECTS = [
  // ---------- 星團（雷霆峰練功路線） ----------
  {
    id: 'knight', zone: 'peak', name: '格利斯騎士團', force: 'knight-force', cat: 'sword', weapon: 'common/spad', wear: ['common/knight-armor'],
    extra: { sword: 'starlight-sword', parry: 'starlight-sword', dodge: 'knight-step' },
    members: [{ key: 'arthur', name: '亞瑟', eng: 'Arthur', gender: 'male' }, { key: 'elaine', name: '伊蓮', eng: 'Elaine', gender: 'female' }],
  },
  {
    id: 'mage', zone: 'peak', name: '王立魔導院', force: 'mage-force', cat: 'spells', weapon: 'common/wand', wear: ['common/robe'],
    extra: { spells: 'star-thunder', parry: 'star-thunder', dodge: 'void-step' },
    members: [{ key: 'merlin', name: '梅林', eng: 'Merlin', gender: 'male' }, { key: 'sylvia', name: '希爾薇', eng: 'Sylvia', gender: 'female' }],
  },
  {
    id: 'taiyi', zone: 'peak', name: '太一宗', force: 'taiyi-force', cat: 'sword', weapon: 'common/steel-sword', wear: ['common/robe'],
    extra: { sword: 'flying-sword', parry: 'flying-sword', dodge: 'shrink-earth' },
    members: [{ key: 'qingxu', name: '清虛', eng: 'Qingxu', gender: 'male' }, { key: 'lingyue', name: '凌月', eng: 'Lingyue', gender: 'female' }],
  },
  {
    id: 'liuyun', zone: 'peak', name: '流雲門', force: 'liuyun-force', cat: 'unarmed', wear: ['common/cloth', 'common/boots'],
    extra: { unarmed: 'liuyun-palm', parry: 'liuyun-palm', dodge: 'cloud-step' },
    members: [{ key: 'xiaofeng', name: '曉風', eng: 'Xiaofeng', gender: 'male' }, { key: 'yunxiu', name: '雲岫', eng: 'Yunxiu', gender: 'female' }],
  },

  // ---------- 俠客古道 ----------
  {
    id: 'shaolin', zone: 'w-xiake', name: '少林派', force: 'luohan-fumo', cat: 'unarmed', wear: ['common/robe'],
    manual: 'sim/luohan-manual', bonusDrops: [{ item: 'w-xiake/yijin-page', chance: 0.05 }],
    moves: ['「羅漢拳」', '「韋陀掌」', '「大力金剛指」', '「伏虎拳」'],
    members: [{ key: 'xuanjing', name: '玄淨', eng: 'Xuanjing', gender: 'male' }, { key: 'huiming', name: '慧明', eng: 'Huiming', gender: 'male' }],
  },
  {
    id: 'gumu', zone: 'w-xiake', name: '古墓派', force: 'yunv-xinjing', cat: 'sword', weapon: 'common/steel-sword', wear: ['common/cloth'],
    manual: 'sim/yunv-manual',
    moves: ['「玉女素心劍」', '「浪跡天涯」', '「花前月下」', '「清飲小酌」'],
    members: [{ key: 'qingshuang', name: '清霜', eng: 'Qingshuang', gender: 'female' }, { key: 'muyao', name: '暮遙', eng: 'Muyao', gender: 'female' }],
  },
  {
    id: 'xiaoyao', zone: 'w-xiake', name: '逍遙派', force: 'xiaowuxiang-gong', cat: 'unarmed', wear: ['common/robe'],
    extra: { dodge: 'lingbo-weibu' }, manual: 'w-xiake/xiaowuxiang-manual',
    moves: ['「天山六陽掌」', '「天山折梅手」', '「陽歌鈞天」', '「白虹掌力」'],
    members: [{ key: 'suhe', name: '蘇鶴', eng: 'Suhe', gender: 'male' }, { key: 'liqing', name: '李青', eng: 'Liqing', gender: 'female' }],
  },
  {
    id: 'mingjiao', zone: 'w-xiake', name: '明教', force: 'jiuyang-shengong', cat: 'unarmed', wear: ['common/cloth'],
    extra: { parry: 'qiankun-danuoyi' }, manual: 'w-xiake/jiuyang-sutra',
    moves: ['「聖火令武功」', '「寒冰綿掌」', '「七傷拳」', '「鷹爪擒拿手」'],
    members: [{ key: 'yinlie', name: '殷烈', eng: 'Yinlie', gender: 'male' }, { key: 'xiaozhao', name: '曉昭', eng: 'Xiaozhao', gender: 'female' }],
  },

  // ---------- 再戰江湖 ----------
  {
    id: 'huashan', zone: 'w-jianghu', name: '華山派', force: 'zixia-shengong', cat: 'sword', weapon: 'common/steel-sword', wear: ['common/cloth'],
    manual: 'w-jianghu/zixia-manual',
    moves: ['「有鳳來儀」', '「蒼松迎客」', '「白虹貫日」', '「金雁橫空」'],
    members: [{ key: 'yuehan', name: '岳寒', eng: 'Yuehan', gender: 'male' }, { key: 'ningshan', name: '寧珊', eng: 'Ningshan', gender: 'female' }],
  },
  {
    id: 'songshan', zone: 'w-jianghu', name: '嵩山派', force: 'hanbing-zhenqi', cat: 'sword', weapon: 'common/iron-sword', wear: ['common/leather-armor'],
    manual: 'w-jianghu/hanbing-manual',
    moves: ['「天外玉龍」', '「千古人龍」', '「疊翠浮嵐」', '「萬岳朝宗」'],
    members: [{ key: 'zuojun', name: '左峻', eng: 'Zuojun', gender: 'male' }, { key: 'feibin', name: '費斌', eng: 'Feibin', gender: 'male' }],
  },
  {
    id: 'riyue', zone: 'w-jianghu', name: '日月神教', force: 'xixing-dafa', cat: 'sword', weapon: 'common/iron-sword', wear: ['common/cloth'],
    manual: 'sim/xixing-manual',
    moves: ['「吸星掌」', '「天外飛仙」', '「日月同輝」', '「千秋萬載」'],
    members: [{ key: 'renying', name: '任鷹', eng: 'Renying', gender: 'male' }, { key: 'xiangqing', name: '向晴', eng: 'Xiangqing', gender: 'female' }],
  },

  // ---------- 苦境武林 ----------
  {
    id: 'sanren', zone: 'w-pili', name: '苦境散人', force: 'nazhen-shenjue', cat: 'sword', weapon: 'common/iron-sword', wear: ['common/cloth'],
    manual: 'sim/nazhen-manual',
    moves: ['「一劍封禪」', '「氣雙流」', '「歸元式」', '「雲遊劍」'],
    members: [{ key: 'qiuyu', name: '秋雨', eng: 'Qiuyu', gender: 'male' }, { key: 'yeqing', name: '葉青', eng: 'Yeqing', gender: 'female' }],
  },
  {
    id: 'yidu', zone: 'w-pili', name: '異度魔界', force: 'zhuhuang-baodian', cat: 'blade', weapon: 'common/steel-saber', wear: ['common/leather-armor'],
    manual: 'w-pili/zhuhuang-codex',
    moves: ['「赤睛天火」', '「鬼刀斬」', '「魔焰滔天」', '「異度刀」'],
    members: [{ key: 'chiyan', name: '赤魘', eng: 'Chiyan', gender: 'male' }, { key: 'guiying', name: '鬼影', eng: 'Guiying', gender: 'female' }],
  },
  {
    id: 'rumen', zone: 'w-pili', name: '儒門', force: 'haotian-shengong', cat: 'sword', weapon: 'common/steel-sword', wear: ['common/robe'],
    manual: 'sim/haotian-manual',
    moves: ['「浩然劍」', '「儒風」', '「昊天正氣」', '「春秋筆法」'],
    members: [{ key: 'wenshu', name: '溫書', eng: 'Wenshu', gender: 'male' }, { key: 'mingru', name: '明儒', eng: 'Mingru', gender: 'male' }],
  },
  {
    id: 'tianmo', zone: 'w-pili', name: '魔界', force: 'tianmo-xinfa', cat: 'unarmed', wear: ['common/leather-armor'],
    manual: 'sim/tianmo-manual',
    moves: ['「魔源心極」', '「天魔掌」', '「萬魔朝宗」', '「血魔爪」'],
    members: [{ key: 'xuemo', name: '血魔', eng: 'Xuemo', gender: 'male' }, { key: 'yinji', name: '陰姬', eng: 'Yinji', gender: 'female' }],
  },
  {
    id: 'shenzu', zone: 'w-pili', name: '天外神族', force: 'jiuxie-yushen', cat: 'blade', weapon: 'common/iron-blade', wear: ['common/helmet'],
    manual: 'sim/jiuxie-manual',
    moves: ['「計都破日斬」', '「斬狼焚地訣」', '「神威」', '「天都刀」'],
    members: [{ key: 'tianjiang', name: '天將', eng: 'Tianjiang', gender: 'male' }, { key: 'shenwei', name: '神衛', eng: 'Shenwei', gender: 'male' }],
  },

  // ---------- 金庸修真錄 ----------
  {
    id: 'wudang', zone: 'w-xiuzhen', name: '武當派', force: 'taiji-xinfa', cat: 'sword', weapon: 'common/steel-sword', wear: ['common/robe'],
    manual: 'w-xiuzhen/taiji-scroll',
    moves: ['「太極劍」', '「三環套月」', '「大魁星」', '「燕子抄水」'],
    members: [{ key: 'songyuan', name: '宋遠', eng: 'Songyuan', gender: 'male' }, { key: 'yinxiu', name: '殷秀', eng: 'Yinxiu', gender: 'female' }],
  },
  {
    id: 'quanzhen', zone: 'w-xiuzhen', name: '全真教', force: 'xiantian-gong', cat: 'sword', weapon: 'common/iron-sword', wear: ['common/robe'],
    manual: 'w-xiuzhen/xiantian-manual',
    moves: ['「全真劍法」', '「天罡北斗陣」', '「同歸劍」', '「定陽針」'],
    members: [{ key: 'qiuzhen', name: '丘真', eng: 'Qiuzhen', gender: 'male' }, { key: 'wangling', name: '王翎', eng: 'Wangling', gender: 'female' }],
  },

  // ---------- 風雲城 ----------
  {
    id: 'tianxia', zone: 'w-fengyun', name: '天下會', force: 'sanfen-guiyuan', cat: 'unarmed', wear: ['common/leather-armor'],
    manual: 'sim/sanfen-manual',
    moves: ['「三分歸元氣」', '「排雲掌」', '「風神腿」', '「天霜拳」'],
    members: [{ key: 'xiongba', name: '雄霸天', eng: 'Xiongbatian', gender: 'male' }, { key: 'kongci', name: '孔慈', eng: 'Kongci', gender: 'female' }],
  },

  // ---------- 萬王之王（坦格拉美亞） ----------
  {
    id: 'warrior', zone: 'w-kok', name: '戰士公會', force: 'battle-aura', cat: 'staff', weapon: 'common/steel-spear', wear: ['common/leather-armor', 'common/helmet'],
    manual: 'sim/aura-manual',
    moves: ['「旋風斬」', '「重擊」', '「衝鋒」', '「破甲突刺」'],
    members: [{ key: 'garon', name: '加隆', eng: 'Garon', gender: 'male' }, { key: 'brenna', name: '布蕾娜', eng: 'Brenna', gender: 'female' }],
  },
  {
    id: 'arcane', zone: 'w-kok', name: '法師公會', force: 'arcane-meditation', cat: 'spells', weapon: 'common/wand', wear: ['common/robe'],
    manual: 'sim/arcane-manual',
    moves: ['「火球術」', '「冰錐術」', '「魔法飛彈」', '「閃電鏈」'],
    members: [{ key: 'aldric', name: '艾德里克', eng: 'Aldric', gender: 'male' }, { key: 'mirabel', name: '米拉貝', eng: 'Mirabel', gender: 'female' }],
  },

  // ---------- 失落的國度 ----------
  {
    id: 'temple', zone: 'w-lost', name: '光明神殿', force: 'holy-prayer', cat: 'staff', weapon: 'common/quarterstaff', wear: ['common/robe'],
    manual: 'sim/prayer-manual',
    moves: ['「聖光打擊」', '「審判之錘」', '「驅邪」', '「神聖震擊」'],
    members: [{ key: 'lucien', name: '路西安', eng: 'Lucien', gender: 'male' }, { key: 'seraphine', name: '瑟菲娜', eng: 'Seraphine', gender: 'female' }],
  },
  {
    id: 'thieves', zone: 'w-lost', name: '盜賊公會', force: 'shadow-breath', cat: 'blade', weapon: 'common/iron-blade', wear: ['common/cloth', 'common/boots'],
    manual: 'sim/shadow-manual',
    moves: ['「背刺」', '「影襲」', '「割喉」', '「煙霧突擊」'],
    members: [{ key: 'vex', name: '維克斯', eng: 'Vex', gender: 'male' }],
  },
];

// 新的內功秘笈（沒有固定出處，由模擬玩家掉落）
const MANUALS = {
  'luohan-manual': ['《羅漢伏魔神功》秘本', ['luohan manual', 'book', '羅漢伏魔神功'], 'luohan-fumo', '少林寺羅漢堂代代相傳的行氣經脈圖，與俠客島十八泥人身上的圖形如出一轍。'],
  'yunv-manual': ['《玉女心經》抄本', ['yunv manual', 'book', '玉女心經'], 'yunv-xinjing', '古墓派的內功心經，開篇便是「十二少、十二多」的養生正訣，字跡清麗。'],
  'xixing-manual': ['《吸星大法》殘譜', ['xixing manual', 'book', '吸星大法'], 'xixing-dafa', '刻在鐵板上的吸星大法拓本，首句寫著「當今之世，吸星大法……」，後頭幾行卻被人刮掉了。'],
  'nazhen-manual': ['《納真神訣》', ['nazhen manual', 'book', '納真神訣'], 'nazhen-shenjue', '苦境江湖流傳最廣的回內心法，紙張早被前人翻得起毛，邊上寫滿各家的心得。'],
  'haotian-manual': ['《昊天神功》', ['haotian manual', 'book', '昊天神功'], 'haotian-shengong', '儒門的內功典籍，每一頁都端端正正，像是一筆一劃抄寫給後輩的課本。'],
  'tianmo-manual': ['《天魔心法》', ['tianmo manual', 'book', '天魔心法'], 'tianmo-xinfa', '以魔血書寫的心法，翻開時一股陰冷的魔氣撲面而來。'],
  'jiuxie-manual': ['《九邪御神訣》', ['jiuxie manual', 'book', '九邪御神訣'], 'jiuxie-yushen', '天外神族的禁術心訣，金箔上的字句會隨著讀者的呼吸忽明忽暗。'],
  'sanfen-manual': ['《三分歸元氣》', ['sanfen manual', 'book', '三分歸元氣'], 'sanfen-guiyuan', '天下會內堂流出的心法抄本，扉頁蓋著一枚「天下」朱印。'],
  'aura-manual': ['《戰士鬥氣》手冊', ['aura manual', 'book', '戰士鬥氣'], 'battle-aura', '戰士公會發給新進成員的訓練手冊，頁角沾著汗漬與血跡。'],
  'arcane-manual': ['《奧術冥想》筆記', ['arcane manual', 'book', '奧術冥想'], 'arcane-meditation', '法師學徒的冥想筆記，空白處畫滿了練習用的魔法陣。'],
  'prayer-manual': ['《聖光禱言》', ['prayer manual', 'book', '聖光禱言'], 'holy-prayer', '光明神殿的小本禱文，燙金的封面已經被手指磨得發亮。'],
  'shadow-manual': ['《暗影吐納》', ['shadow manual', 'book', '暗影吐納'], 'shadow-breath', '一張摺得很小的羊皮紙，字寫得極細，要湊到燭火邊才看得清楚。'],
};

const CAT_NOUN = { sword: '$w', blade: '$w', spells: '$w', unarmed: '雙掌' };

function attackMsgs(sect) {
  if (!sect.moves) return null;
  const w = CAT_NOUN[sect.cat] || '$w';
  const [a, b, c, d] = sect.moves;
  return [
    `$N使出${sect.name}的${a}，${w}直取$n的$l！`,
    `$N身形一晃，一招${b}，攻向$n的$l。`,
    `$N運起${sect.name}內功，${c}${w === '雙掌' ? '掌風' : '$w'}掃向$n的$l！`,
    `$N腳下一錯，${d}打向$n的$l。`,
  ];
}

function buildZone() {
  const npcs = {};
  const items = {};
  for (const [key, [name, ids, skill, desc]] of Object.entries(MANUALS)) {
    items[key] = { name, ids, unit: '冊', type: 'book', book: { skill, max: 140 }, value: 9000, weight: 1, desc };
  }
  for (const s of SIM_SECTS) {
    const special = { [s.force]: 10, ...Object.fromEntries(Object.values(s.extra || {}).map((sp) => [sp, 10])) };
    const enable = { force: s.force, ...(s.extra || {}) };
    for (const m of s.members) {
      npcs[`${s.id}-${m.key}`] = {
        name: m.name,
        title: `〔模擬玩家〕${s.name}弟子`,
        ids: [m.eng.toLowerCase(), m.name, `${m.eng.toLowerCase()} sim`, 'sim', '模擬玩家'],
        desc: `一位${s.name}的${m.gender === 'female' ? '女' : ''}弟子，正在這一帶四處找對手練功，身上的兵器與行囊看得出走過不少路。${SIM_NOTE}`,
        gender: m.gender,
        level: 10,
        skills: { force: 10, dodge: 10, parry: 10, [s.cat]: 10, ...special },
        enable,
        weapon: s.weapon,
        wear: s.wear || [],
        attackMsgs: attackMsgs(s),
        drops: [
          ...(s.manual ? [{ item: s.manual, chance: 0.2 }] : []),
          ...(s.bonusDrops || []),
          { item: 'common/salve', chance: 0.4 },
          { item: 'common/neili-pill', chance: 0.25 },
          { item: 'common/dry-ration', chance: 0.3 },
        ],
        flags: ['sim'],
        sim: { sect: s.id, member: m.key },
      };
    }
  }
  return { id: 'sim', name: '模擬玩家', npcs, items, rooms: {} };
}

export default buildZone();
