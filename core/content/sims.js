// 模擬玩家：在各世界自行遊走練功的「玩家」。
// - 在門派所屬的世界（zone，或 zones 列出的幾個區域）裡走動，找比自己弱一點的怪物練功
// - 學的是該區域門派的功法（多數有內功，部分門派還有輕功、招架、兵器的特殊功）
// - 全世界常駐、每個門派最多 2 名（共 108 名）；不會主動攻擊玩家；區域裡有玩家時等級最高只比玩家高 3 級
// - 死了會公告，屍體留在原地，身上的東西全部掉出來；過一陣子重新出現
// 這個檔案產生一個沒有房間的區域「sim」：NPC 原型與新的內功秘笈都放在這裡。

const SIM_NOTE = '（這是一位模擬玩家：inspect 可以查看完整狀態與可掉落物品。不會主動攻擊你。）';

// 星團本土（王都與周邊）：王國的門派在這幾個區域走動
const HOME = ['village', 'capital', 'mountains', 'wilds', 'eastwood', 'ruins', 'hasuha', 'abyss', 'peak'];

// cat：出手用的武功類別（決定兵器與攻擊敘述）；force：內功（可以沒有）；extra：其他激發的特殊功（類別 → 武功）
// manual：本門內功秘笈（掉落機率 20%）；moves：沒有特殊兵器功夫的門派，用招式名稱寫攻擊敘述
// zones：活動的區域（不寫就是 zone 一個）；levels：生成等級範圍（不寫就看那個世界練功路線的怪物等級）
// members：[{ key, name, eng, gender }]；mem：簡寫 [['名字', 'm'|'f'], …]，英文代號自動用門派代號加編號
export const SIM_SECTS = [
  // ---------- 星團本土（王都與周邊） ----------
  {
    id: 'knight', zone: 'capital', zones: HOME, levels: [5, 100], name: '格利斯騎士團', force: 'knight-force', cat: 'sword', weapon: 'common/spad', wear: ['common/knight-armor'],
    extra: { sword: 'starlight-sword', parry: 'starlight-sword', dodge: 'knight-step' },
    members: [{ key: 'arthur', name: '亞瑟', eng: 'Arthur', gender: 'male' }, { key: 'elaine', name: '伊蓮', eng: 'Elaine', gender: 'female' }],
  },
  {
    id: 'mage', zone: 'capital', zones: HOME, levels: [5, 100], name: '王立魔導院', force: 'mage-force', cat: 'spells', weapon: 'common/wand', wear: ['common/robe'],
    extra: { spells: 'star-thunder', parry: 'star-thunder', dodge: 'void-step' },
    members: [{ key: 'merlin', name: '梅林', eng: 'Merlin', gender: 'male' }, { key: 'sylvia', name: '希爾薇', eng: 'Sylvia', gender: 'female' }],
  },
  {
    id: 'taiyi', zone: 'mountains', zones: HOME, levels: [5, 100], name: '太一宗', force: 'taiyi-force', cat: 'sword', weapon: 'common/steel-sword', wear: ['common/robe'],
    extra: { sword: 'flying-sword', parry: 'flying-sword', dodge: 'shrink-earth' },
    members: [{ key: 'qingxu', name: '清虛', eng: 'Qingxu', gender: 'male' }, { key: 'lingyue', name: '凌月', eng: 'Lingyue', gender: 'female' }],
  },
  {
    id: 'liuyun', zone: 'mountains', zones: HOME, levels: [5, 100], name: '流雲門', force: 'liuyun-force', cat: 'unarmed', wear: ['common/cloth', 'common/boots'],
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
    members: [{ key: 'vex', name: '維克斯', eng: 'Vex', gender: 'male' }, { key: 'nyx', name: '妮克絲', eng: 'Nyx', gender: 'female' }],
  },

  // ---------- 星團本土：王國的其他團體（只用基本功，招式寫在 moves） ----------
  { id: 'mercenary', zone: 'capital', zones: HOME, levels: [5, 90], name: '傭兵公會', cat: 'blade', weapon: 'common/iron-blade', wear: ['common/leather-armor'],
    moves: ['「破陣斬」', '「迴旋劈」', '「盾擊」', '「蠻牛衝撞」'], mem: [['巴洛克', 'm'], ['琳恩', 'f']] },
  { id: 'relic', zone: 'ruins', zones: HOME, levels: [10, 90], name: '遺跡獵人', cat: 'whip', weapon: 'common/leather-whip', wear: ['common/leather-armor', 'common/boots'],
    moves: ['「蛇行鞭」', '「纏索」', '「回身抽擊」', '「捲地鞭」'], mem: [['艾瑞絲', 'f'], ['托比', 'm']] },
  { id: 'drifter', zone: 'wilds', zones: HOME, levels: [5, 80], name: '星際流浪者', cat: 'unarmed', wear: ['common/cloth', 'common/boots'],
    moves: ['「流星踢」', '「迴旋肘」', '「無重力拳」', '「彗尾掃」'], mem: [['卡蘭', 'm'], ['諾娃', 'f']] },
  { id: 'royalguard', zone: 'capital', zones: HOME, levels: [15, 100], name: '王國近衛軍', cat: 'staff', weapon: 'common/steel-spear', wear: ['common/knight-armor', 'common/helmet'],
    moves: ['「近衛突刺」', '「槍陣橫掃」', '「守城式」', '「破鋒」'], mem: [['雷歐', 'm'], ['薇拉', 'f']] },
  { id: 'mhschool', zone: 'hasuha', zones: HOME, levels: [10, 90], name: '機甲學院', cat: 'unarmed', weapon: 'common/knuckles', wear: ['common/gloves'],
    moves: ['「推進拳」', '「裝甲肘」', '「關節技」', '「噴射踢」'], mem: [['傑特', 'm'], ['蜜拉', 'f']] },

  // ---------- 俠客古道：其他金庸門派 ----------
  { id: 'gaibang', zone: 'w-xiake', name: '丐幫', cat: 'unarmed', wear: ['common/cloth'],
    moves: ['「亢龍有悔」', '「見龍在田」', '「飛龍在天」', '「打狗棒法」'], mem: [['魯大有', 'm'], ['小青', 'f']] },
  { id: 'emei', zone: 'w-xiake', name: '峨嵋派', cat: 'sword', weapon: 'common/steel-sword', wear: ['common/robe'],
    moves: ['「金頂綿掌」', '「峨嵋劍法」', '「佛光普照」', '「截手九式」'], mem: [['靜玄', 'f'], ['丁敏', 'f']] },
  { id: 'kongtong', zone: 'w-xiake', name: '崆峒派', cat: 'unarmed', wear: ['common/cloth'],
    moves: ['「七傷拳」', '「崆峒伏虎」', '「金剛拳」', '「傷心拳」'], mem: [['唐文', 'm'], ['宗維', 'm']] },
  { id: 'taohua', zone: 'w-xiake', name: '桃花島', force: 'jiuyin-zhenjing', cat: 'sword', weapon: 'common/steel-sword', wear: ['common/robe'],
    manual: 'w-xiake/jiuyin-manual', moves: ['「落英神劍」', '「玉簫劍法」', '「彈指神通」', '「碧海潮生」'], mem: [['陸冠', 'm'], ['程瑤', 'f']] },
  { id: 'baituo', zone: 'w-xiake', name: '白駝山', force: 'nilian-jiuyin', cat: 'staff', weapon: 'common/quarterstaff', wear: ['common/cloth'],
    manual: 'w-xiake/reversed-jiuyin', moves: ['「蛤蟆功」', '「靈蛇杖法」', '「神駝雪山掌」', '「逆轉經脈」'], mem: [['歐陽克', 'm'], ['白駝女', 'f']] },
  { id: 'xingxiu', zone: 'w-xiake', name: '星宿派', force: 'huagong-dafa', cat: 'unarmed', wear: ['common/cloth'],
    manual: 'w-xiake/huagong-manual', moves: ['「抽髓掌」', '「腐屍毒」', '「三陰蜈蚣爪」', '「煉心彈」'], mem: [['摘星子', 'm'], ['阿紫', 'f']] },
  { id: 'shenlong', zone: 'w-xiake', name: '神龍教', cat: 'unarmed', wear: ['common/cloth'],
    moves: ['「英雄三招」', '「美人三招」', '「神龍擺尾」', '「化骨綿掌」'], mem: [['許雪亭', 'm'], ['方怡', 'f']] },
  { id: 'lingjiu', zone: 'w-xiake', name: '靈鷲宮', cat: 'unarmed', wear: ['common/robe'],
    moves: ['「天山折梅手」', '「天山六陽掌」', '「生死符」', '「八荒六合」'], mem: [['梅劍', 'f'], ['竹劍', 'f']] },
  { id: 'wudu', zone: 'w-xiake', name: '五毒教', cat: 'whip', weapon: 'common/leather-whip', wear: ['common/cloth'],
    moves: ['「千蛛萬毒手」', '「金蛇鞭」', '「蝕骨針」', '「五毒神掌」'], mem: [['藍鳳', 'f'], ['岑其', 'm']] },
  { id: 'dali', zone: 'w-xiake', name: '大理段氏', cat: 'unarmed', wear: ['common/robe'],
    moves: ['「一陽指」', '「六脈神劍」', '「少商劍」', '「中衝劍」'], mem: [['段延', 'm'], ['木婉', 'f']] },
  { id: 'xueshan', zone: 'w-xiake', name: '雪山派', cat: 'sword', weapon: 'common/iron-sword', wear: ['common/leather-armor'],
    moves: ['「雪山劍法」', '「老枝橫斜」', '「雪泥鴻爪」', '「梅雪爭春」'], mem: [['白萬', 'm'], ['花萬紫', 'f']] },

  // ---------- 再戰江湖：五嶽與青城 ----------
  { id: 'hengshan', zone: 'w-jianghu', name: '衡山派', cat: 'sword', weapon: 'common/steel-sword', wear: ['common/cloth'],
    moves: ['「百變千幻衡山雲霧十三式」', '「一劍落九雁」', '「泉鳴芙蓉」', '「鶴翔紫蓋」'], mem: [['向大年', 'm'], ['曲非煙', 'f']] },
  { id: 'hengshan2', zone: 'w-jianghu', name: '恆山派', cat: 'sword', weapon: 'common/iron-sword', wear: ['common/robe'],
    moves: ['「恆山劍法」', '「萬花劍」', '「金針渡劫」', '「天紳倒懸」'], mem: [['儀和', 'f'], ['儀清', 'f']] },
  { id: 'taishan', zone: 'w-jianghu', name: '泰山派', cat: 'sword', weapon: 'common/steel-sword', wear: ['common/leather-armor'],
    moves: ['「岱宗如何」', '「泰山十八盤」', '「快活三」', '「七星落長空」'], mem: [['天乙', 'm'], ['遲百城', 'm']] },
  { id: 'qingcheng', zone: 'w-jianghu', name: '青城派', cat: 'sword', weapon: 'common/iron-sword', wear: ['common/cloth'],
    moves: ['「松風劍法」', '「摧心掌」', '「青城鬼影」', '「三峽十八彎」'], mem: [['于人豪', 'm'], ['羅人英', 'm']] },

  // ---------- 苦境武林：其他流派 ----------
  { id: 'fomen', zone: 'w-pili', name: '佛門', cat: 'unarmed', wear: ['common/robe'],
    moves: ['「大慈大悲掌」', '「菩提印」', '「卍字佛印」', '「佛心禪定」'], mem: [['了悟', 'm'], ['明心', 'm']] },
  { id: 'xuanzong', zone: 'w-pili', name: '玄宗', cat: 'sword', weapon: 'common/steel-sword', wear: ['common/robe'],
    moves: ['「太極八卦陣」', '「道玄劍」', '「兩儀劍式」', '「六絃劍氣」'], mem: [['紫玄', 'm'], ['青絃', 'f']] },
  { id: 'daozong', zone: 'w-pili', name: '刀宗', cat: 'blade', weapon: 'common/steel-saber', wear: ['common/leather-armor'],
    moves: ['「千刃斬」', '「刀狂劍痴」', '「斷水流」', '「無鋒刀」'], mem: [['寒鋒', 'm'], ['刃姬', 'f']] },

  // ---------- 金庸修真錄：仙門 ----------
  { id: 'shushan', zone: 'w-xiuzhen', name: '蜀山派', cat: 'sword', weapon: 'common/steel-sword', wear: ['common/robe'],
    moves: ['「萬劍訣」', '「天劍」', '「御劍伏魔」', '「劍掃八荒」'], mem: [['逍遙生', 'm'], ['靈兒', 'f']] },
  { id: 'penglai', zone: 'w-xiuzhen', name: '蓬萊仙島', cat: 'sword', weapon: 'common/iron-sword', wear: ['common/robe'],
    moves: ['「醉仙望月步」', '「陰陽十二天」', '「醉臥沙場」', '「仙風雲體」'], mem: [['酒小仙', 'm'], ['書小仙', 'f']] },

  // ---------- 風雲城 ----------
  { id: 'wushuang', zone: 'w-fengyun', name: '無雙城', cat: 'sword', weapon: 'common/steel-sword', wear: ['common/leather-armor'],
    moves: ['「無雙劍法」', '「傾城之戀」', '「劍二十三」', '「無雙無對」'], mem: [['獨孤鳴', 'm'], ['明月', 'f']] },

  // ---------- 異想世界 ----------
  { id: 'tianjian', zone: 'w-dream', name: '天劍派', cat: 'sword', weapon: 'common/steel-sword', wear: ['common/robe'],
    moves: ['「以心御劍」', '「天劍式」', '「劍心通明」', '「流光一閃」'], mem: [['雲飛', 'm'], ['雪晴', 'f']] },
  { id: 'yufa', zone: 'w-dream', name: '御法宗', cat: 'spells', weapon: 'common/wand', wear: ['common/robe'],
    moves: ['「五雷符」', '「封魔印」', '「太乙神火」', '「天罡咒」'], mem: [['張小符', 'm'], ['晴子', 'f']] },
  { id: 'huangji', zone: 'w-dream', name: '皇極門', cat: 'unarmed', wear: ['common/leather-armor'], extra: { unarmed: 'huangji-fist', parry: 'huangji-fist' },
    manual: 'w-dream/side-jingzhe-fist-manual', mem: [['龍青川', 'm'], ['鳳鳴', 'f']] },

  // ---------- 東方故事 ----------
  { id: 'xueting', zone: 'w-eastern', name: '雪亭鏢局', cat: 'blade', weapon: 'common/iron-blade', wear: ['common/leather-armor'],
    moves: ['「八方刀」', '「鏢旗斬」', '「雪亭三疊」', '「趟子手」'], mem: [['林大鏢頭', 'm'], ['小雪', 'f']] },
  { id: 'tianchao', zone: 'w-eastern', name: '天朝禁衛', cat: 'staff', weapon: 'common/steel-spear', wear: ['common/helmet'],
    moves: ['「禁衛槍」', '「龍騰式」', '「金甲突刺」', '「護駕橫掃」'], mem: [['趙統領', 'm'], ['錢校尉', 'm']] },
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
    const special = { ...(s.force ? { [s.force]: 10 } : {}), ...Object.fromEntries(Object.values(s.extra || {}).map((sp) => [sp, 10])) };
    const enable = { ...(s.force ? { force: s.force } : {}), ...(s.extra || {}) };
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

// 簡寫的成員（mem）展開成 members：英文代號用門派代號加編號
for (const s of SIM_SECTS) {
  if (s.mem) s.members = s.mem.map(([name, g], i) => ({ key: `m${i + 1}`, name, eng: `${s.id}${i + 1}`, gender: g === 'f' ? 'female' : 'male' }));
}

export default buildZone();
