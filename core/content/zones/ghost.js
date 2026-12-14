// 虛數迴廊：死後的魂魄空間。走出「復生之門」就會在最後拜訪的神殿復活（由 move 與 death daemon 處理）。

export default {
  id: 'ghost',
  name: '虛數迴廊',
  reset: 3600,
  rooms: {
    entry: {
      name: '虛數迴廊・入口',
      desc: '四周是一片灰藍色的虛空，無數細小的數字與符號像雪花一樣緩緩飄落，落在身上卻沒有任何觸感。腳下是一條半透明的光之道路，筆直地延伸向遠方。你低頭看自己的手——它是透明的。',
      exits: { north: 'corridor' },
      flags: ['safe'],
    },
    corridor: {
      name: '虛數迴廊・資料長廊',
      desc: '長廊兩側浮現出一幅幅模糊的影像：一座陌生的城市、一場遙遠的戰爭、一個對你微笑的人。這些都是曾經走過這條迴廊的人留下的記憶殘片。古代超帝國的人，似乎把整個星團的記憶都存放在這裡。',
      exits: { south: 'entry', north: 'mirror' },
      flags: ['safe'],
    },
    mirror: {
      name: '虛數迴廊・鏡之間',
      desc: '一面巨大的鏡子懸在半空中，鏡子裡的你看起來比現在更堅強，也更疲憊。鏡框上刻著一行字：「回頭看看你走過的路，然後繼續往前走。」北方傳來溫暖的光。',
      exits: { south: 'corridor', north: 'gate' },
      flags: ['safe'],
      details: { '鏡子|鏡': '鏡子裡的你對你點了點頭。' },
    },
    gate: {
      name: '復生之門',
      desc: '一座由光構成的拱門靜靜矗立，門後是一片刺眼的白。你聽見了心跳聲——那是你自己的。往外走（out），就能回到人間。',
      exits: { south: 'mirror', out: 'village/temple' },
      flags: ['safe'],
    },
  },
  npcs: {},
  items: {},
};
