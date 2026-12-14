// 格利斯王都星港：從懸浮大道往上。航線見 content/atlas.js 的 ROUTES，指令 fly。

export default {
  id: 'starport',
  name: '格利斯星港',
  reset: 600,
  rooms: {
    lobby: {
      name: '星港大廳',
      desc: '懸浮在王都上空的星港大廳，穹頂是一整片透明的力場，抬頭就能看見停泊在雲層上的星際航船。旅客拖著行李穿梭，廣播用三種星團語言輪流報出航班。大廳東側通往登艦甲板，往下則回到懸浮大道。',
      exits: { down: 'capital/north-avenue', east: 'dock' },
      flags: ['city', 'safe'],
      spawns: [{ npc: 'clerk', max: 1 }],
      details: { '航班|看板|廣播': '看板上寫著：「格利斯 ⇄ 哈斯哈・拉特蘭港　每日數班　單程 200 星團幣」。' },
    },
    dock: {
      name: '登艦甲板',
      desc: '寬闊的金屬甲板延伸到雲海邊緣，一艘流線型的客運航船正靜靜懸停，舷梯垂到腳邊。強風吹得旗幟獵獵作響，遠處的伊斯塔恆星把雲層染成金色。（輸入 fly 查看航線）',
      exits: { west: 'lobby' },
      flags: ['city', 'outdoor', 'nomh', 'spaceport'],
    },
    cabin: {
      name: '航船客艙',
      desc: '柔軟的座椅排成兩列，舷窗外是被拉成銀線的星光。服務生推著小車走過，輕聲問要不要來杯熱茶。航程很短，安心坐著就好。',
      exits: {},
      flags: ['safe'],
    },
  },
  npcs: {
    clerk: {
      name: '莉雅', ids: ['clerk', '售票員', '莉雅'], title: '星港售票員', gender: 'female', level: 5,
      desc: '穿著深藍色制服的年輕女孩，胸前別著星港的徽章，笑容訓練有素。',
      flags: ['nokill'],
      ask: {
        '航線|航班|船票': '目前有往哈斯哈聯合共和國・拉特蘭港的航線，單程 200 星團幣。到東邊的登艦甲板輸入 fly 就能登艦。',
        '哈斯哈|拉特蘭港': '拉特蘭港是哈斯哈的邊境港，傭兵和走私客很多，外頭還常有 MH 交火。沒有一定的本事，最好別去。',
        'mh|機甲': 'MH 不能隨身帶上客運航船喔，要先下機。',
      },
    },
  },
  items: {},
};
