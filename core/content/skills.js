// 武功定義。basic = 基本功；special = 特殊功（可 enable 到 cats 裡的類別）。
// actions：攻擊敘述，$N 攻擊者 $n 目標 $w 武器 $l 部位。performs：絕招。

export const BODY_PARTS = ['頭部', '頸部', '胸口', '後心', '左肩', '右肩', '左臂', '右臂', '腰間', '小腹', '左腿', '右腿'];

export const DEFAULT_DODGE = ['但是$n身子一側，閃了開去。', '可是$n往旁邊一躍，躲過了這一招。', '$n腳步輕移，讓這一招落了空。'];
export const DEFAULT_PARRY_WEAPON = ['$n舉起$w一格，架開了這一招。', '$n手中$w斜斜一撥，化解了攻勢。'];
export const DEFAULT_PARRY_HAND = ['$n雙掌一封，硬生生擋下了這一擊。', '$n側身用手臂一格，卸去了力道。'];

const skills = {
  // ---------- 基本功 ----------
  force: { name: '基本內功', type: 'basic' },
  sword: {
    name: '基本劍法', type: 'basic',
    actions: ['$N手中$w一挺，直刺$n的$l。', '$N揮動$w，斜斜劈向$n的$l。', '$N將$w一抖，劍尖點向$n的$l。'],
  },
  unarmed: {
    name: '基本拳腳', type: 'basic',
    actions: ['$N揮拳打向$n的$l。', '$N一腳踢向$n的$l。', '$N雙掌齊出，拍向$n的$l。'],
  },
  blade: {
    name: '基本刀法', type: 'basic',
    actions: ['$N掄起$w，一刀劈向$n的$l。', '$N手中$w橫掃，刀光捲向$n的$l。', '$N反手一撩，$w由下往上削向$n的$l。'],
  },
  whip: {
    name: '基本鞭法', type: 'basic',
    actions: ['$N手腕一抖，$w像毒蛇般竄向$n的$l。', '$N將$w舞成一圈，鞭梢抽向$n的$l。', '$N一甩$w，捲向$n的$l。'],
  },
  staff: {
    name: '基本杖法', type: 'basic', desc: '杖、棍、槍、戟等長兵器的根基。',
    actions: ['$N雙手握住$w，當頭砸向$n的$l。', '$N一挺$w，直戳$n的$l。', '$N將$w掄圓了，橫掃$n的$l。'],
  },
  dodge: { name: '基本輕功', type: 'basic' },
  parry: { name: '基本招架', type: 'basic' },
  spells: {
    name: '基本魔導', type: 'basic',
    actions: ['$N低聲念誦咒文，一團光彈射向$n的$l。', '$N指尖迸出一道電光，打向$n的$l。'],
  },
  pilot: { name: '機甲駕駛', type: 'basic' },
  literate: { name: '讀書識字', type: 'basic' },

  // ---------- 格利斯騎士團 ----------
  'knight-force': { name: '騎士心法', type: 'special', cats: ['force'], family: 'knight', dazuo: 1.0, desc: '騎士血統覺醒的呼吸法，讓氣血在體內奔流如潮。' },
  'starlight-sword': {
    name: '星光劍法', type: 'special', cats: ['sword', 'parry'], family: 'knight',
    desc: '格利斯騎士團的正統劍術，脫胎自古代光劍（Spad）的運用，講究一擊必殺。',
    actions: [
      '$N使出一招「{HIW}流星初現{NOR}」，手中$w化作一道銀光，直取$n的$l！',
      '$N腳下一踏，一招「{HIW}雙星交會{NOR}」，$w劃出兩道交錯的光弧斬向$n的$l。',
      '$N沉肩坐馬，一式「{HIW}恆星墜落{NOR}」，$w自上而下重重劈向$n的$l。',
      '$N身形如電，「{HIW}星河倒懸{NOR}」一劍由下往上，挑向$n的$l。',
    ],
    parryMsgs: ['$n將$w橫在身前，一招「星環」，劍光流轉，盪開了攻勢。'],
    performs: {
      duanxing: { name: '斷星斬', kind: 'damage', mult: 2.5, cost: 60, minLevel: 30, msg: '{HIW}$N雙手握劍高舉過頂，劍身迸發刺眼的白光——「斷星斬」！$w挾著破空之聲斬落！{NOR}' },
      liuguang: { name: '流光連擊', kind: 'multi', hits: 3, cost: 80, minLevel: 50, msg: '{HIC}$N的身影忽然模糊，$w化作三道流光，從三個方向同時襲向$n！{NOR}' },
    },
  },
  'knight-lance': {
    name: '騎士槍術', type: 'special', cats: ['staff', 'parry'], family: 'knight',
    desc: '騎士團的長槍技，源自 MH 長槍的運用，衝鋒時勢不可擋。',
    actions: [
      '$N挺起$w，一式「{HIW}破陣衝鋒{NOR}」，槍尖直取$n的$l！',
      '$N槍身一抖，「{HIW}星環迴旋{NOR}」掃向$n的$l。',
      '$N沉槍下壓，一招「{HIW}落星{NOR}」砸向$n的$l。',
    ],
    parryMsgs: ['$n將$w一轉，槍桿撥開了攻勢。'],
    performs: {
      tuji: { name: '騎士突擊', kind: 'damage', mult: 2.4, cost: 55, minLevel: 30, msg: '{HIW}$N後退半步再猛然前衝——「騎士突擊」！$w如流星般貫向$n！{NOR}' },
      huixuan: { name: '迴旋槍陣', kind: 'aoe', mult: 1.5, cost: 75, minLevel: 50, msg: '{HIW}$N將$w舞成一輪光盤——「迴旋槍陣」！槍影掃過四周！{NOR}' },
    },
  },
  'knight-step': {
    name: '騎士步法', type: 'special', cats: ['dodge'], family: 'knight',
    dodgeMsgs: ['$n踏出騎士步法的「迴旋步」，身形一轉，讓攻擊擦身而過。', '$n重心一沉，向後滑出半丈，恰恰避開。'],
  },

  // ---------- 王立魔導院 ----------
  'mage-force': { name: '魔導心法', type: 'special', cats: ['force'], family: 'mage', dazuo: 1.1, desc: '以冥想引導星辰之力入體，內力溫潤綿長。' },
  'star-thunder': {
    name: '星雷魔導', type: 'special', cats: ['spells', 'parry'], family: 'mage',
    desc: '王立魔導院的攻擊魔導，引動高空的星雷轟擊敵人。',
    actions: [
      '$N舉手畫出一道魔導陣，「{HIB}星雷{NOR}」轟然落下，劈向$n的$l！',
      '$N掌心凝出一顆藍白色的雷球，猛地擲向$n的$l。',
      '$N低吟咒文，數道細小的電蛇沿著地面竄向$n的$l。',
    ],
    parryMsgs: ['$n身前浮現一面半透明的魔導盾，擋下了這一擊。'],
    performs: {
      leibao: { name: '星雷爆', kind: 'aoe', mult: 1.8, cost: 80, minLevel: 30, msg: '{HIB}$N雙手合十再猛然張開，頭頂的空氣劈啪作響——「星雷爆」！雷光如雨灑向四周！{NOR}' },
      bingfu: { name: '冰縛', kind: 'busy', rounds: 3, cost: 50, minLevel: 40, msg: '{HIC}$N指尖一彈，寒氣化作冰鏈纏向$n的雙腳——「冰縛」！{NOR}' },
    },
  },
  'void-step': {
    name: '虛空步', type: 'special', cats: ['dodge'], family: 'mage',
    dodgeMsgs: ['$n的身影像水面倒影般一晃，攻擊穿過了殘像。', '$n腳下浮現一圈微光，人已經在三步之外。'],
  },

  // ---------- 太一宗（修真） ----------
  'taiyi-force': { name: '太一玄功', type: 'special', cats: ['force'], family: 'taiyi', dazuo: 1.5, breakthrough: 10, desc: '太一宗鎮派心法，相傳參悟自超帝國遺留的星盤，打坐與突破都事半功倍。' },
  'flying-sword': {
    name: '御劍術', type: 'special', cats: ['sword', 'parry'], family: 'taiyi',
    desc: '以神識御使飛劍，劍隨心走，千里之外取人首級。',
    actions: [
      '$N捏了個劍訣，$w嗡的一聲離手飛出，繞著$n的$l急轉一圈。',
      '$N袖袍一拂，$w化作一道青虹，直刺$n的$l。',
      '$N心念一動，$w在空中一分為三，三道劍影射向$n的$l。',
    ],
    parryMsgs: ['$n身前的$w自行旋轉，結成一面劍幕。'],
    performs: {
      chuanxin: { name: '飛劍穿心', kind: 'damage', mult: 2.8, cost: 70, minLevel: 30, msg: '{HIG}$N咬破指尖在劍身一抹，$w化為一道青芒——「飛劍穿心」！{NOR}' },
      wanjian: { name: '萬劍歸宗', kind: 'aoe', mult: 2.0, cost: 120, minLevel: 60, msg: '{HIG}$N雙手結印，天空中憑空浮現無數劍影——「萬劍歸宗」！劍雨傾盆而下！{NOR}' },
    },
  },
  'taiyi-blade': {
    name: '太一斬月刀', type: 'special', cats: ['blade', 'parry'], family: 'taiyi',
    desc: '太一宗的刀法，一刀一式皆合周天星辰，刀光如月。',
    actions: [
      '$N刀勢一沉，「{HIC}斬月{NOR}」一刀劈向$n的$l！',
      '$N身隨刀走，「{HIC}星移{NOR}」刀光連閃，削向$n的$l。',
      '$N橫刀一拖，「{HIC}雲斷{NOR}」掃向$n的$l。',
    ],
    parryMsgs: ['$n刀背一磕，盪開了來勢。'],
    performs: {
      zhanyue: { name: '一刀斬月', kind: 'damage', mult: 2.7, cost: 65, minLevel: 30, msg: '{HIC}$N雙手握刀高舉，刀身映出一彎冷月——「一刀斬月」！{NOR}' },
      daoqi: { name: '刀氣縱橫', kind: 'multi', hits: 3, cost: 80, minLevel: 50, msg: '{HIC}$N連劈三刀，三道月牙般的刀氣交錯飛向$n！{NOR}' },
    },
  },
  'shrink-earth': {
    name: '縮地成寸', type: 'special', cats: ['dodge'], family: 'taiyi',
    dodgeMsgs: ['$n一步跨出，地面彷彿縮短了，人已不在原處。', '$n身形一淡，下一瞬出現在數丈之外。'],
  },

  // ---------- 流雲門（武俠） ----------
  'liuyun-force': { name: '流雲心經', type: 'special', cats: ['force'], family: 'liuyun', dazuo: 1.2, desc: '流雲門內功，內息如行雲流水，生生不息。' },
  'liuyun-palm': {
    name: '流雲掌', type: 'special', cats: ['unarmed', 'parry'], family: 'liuyun',
    desc: '掌法如流雲出岫，看似輕柔，後勁卻綿延不絕。',
    actions: [
      '$N一招「{HIW}雲起{NOR}」，雙掌輕飄飄地按向$n的$l。',
      '$N左掌虛晃，右掌一式「{HIW}雲捲殘陽{NOR}」拍向$n的$l。',
      '$N掌影翻飛，「{HIW}千層雲{NOR}」層層疊疊地罩住$n的$l。',
    ],
    parryMsgs: ['$n雙掌劃圓，一招「雲手」將來勢引向一旁。'],
    performs: {
      yunshou: { name: '雲手點穴', kind: 'busy', rounds: 3, cost: 40, minLevel: 30, msg: '{HIY}$N欺身而上，雙手如雲般繞過$n的防守，指尖點向$n的穴道！{NOR}' },
      paiyun: { name: '排雲掌', kind: 'damage', mult: 3.0, cost: 90, minLevel: 50, msg: '{HIY}$N深吸一口氣，全身內力灌注右掌——「排雲掌」！掌風如排山倒海！{NOR}' },
    },
  },
  'cloud-whip': {
    name: '流雲鞭法', type: 'special', cats: ['whip', 'parry'], family: 'liuyun',
    desc: '流雲門的軟兵器功夫，鞭隨雲走，以柔克剛。',
    actions: [
      '$N手腕輕轉，「{HIW}雲捲{NOR}」$w纏向$n的$l。',
      '$N一抖$w，「{HIW}流雲飛袖{NOR}」鞭梢點向$n的$l。',
      '$N旋身甩鞭，「{HIW}雲海翻波{NOR}」抽向$n的$l。',
    ],
    parryMsgs: ['$n將$w舞成一團雲霧，擋下了攻勢。'],
    performs: {
      chansi: { name: '纏絲鎖', kind: 'busy', rounds: 3, cost: 45, minLevel: 30, msg: '{HIY}$N的$w像活物一般纏上$n的手腳——「纏絲鎖」！{NOR}' },
      bianying: { name: '鞭影千重', kind: 'multi', hits: 3, cost: 80, minLevel: 50, msg: '{HIY}$N的$w化出千重鞭影，從四面八方抽向$n！{NOR}' },
    },
  },
  'cloud-step': {
    name: '踏雲步', type: 'special', cats: ['dodge'], family: 'liuyun', dodgeBonus: 1.2,
    dodgeMsgs: ['$n足尖一點，身子如一片雲般飄起，攻擊從腳下掠過。', '$n一個「雲裡翻身」，輕輕巧巧地落在一旁。'],
  },

  // ---------- 逍遙派秘笈（琅嬛福地的帛卷，不限門派，study 學會） ----------
  'beiming-shengong': {
    name: '北冥神功', type: 'special', cats: ['force'], dazuo: 1.3, absorb: true, capBonus: 1.5,
    desc: '逍遙派的無上內功：每回合打中敵人時（發動機率 30%～50%）吸取對方內力化為己用（雙方等級相近每回合一成，你高出 5 級以上三成，最多吸到對方只剩一成），內力滿溢時拓寬丹田、提升內力上限（上限比一般內功高五成）。',
  },
  'qiankun-danuoyi': {
    name: '乾坤大挪移', type: 'special', cats: ['parry'],
    desc: '明教的鎮教神功：被打中時（發動機率 30%～50%）把七成力道卸開、蓄到自己的下一擊，自己只受三成。',
    parryMsgs: ['$n手掌輕輕一引，$w的力道竟被帶向一旁。', '$n身形微側，掌心一轉，把這一擊的勁力挪了開去。'],
  },
  'douzhuan-xingyi': {
    name: '斗轉星移', type: 'special', cats: ['dodge'],
    desc: '姑蘇慕容家的絕技：對方施展絕招時（發動機率 30%～50%）閃開這一招，並把五成力道化為絕招反擊回去。',
    dodgeMsgs: ['$n身形一轉，像是早就知道這一招會從哪裡來。', '$n腳下斜踏半步，這一招擦著衣角落了空。'],
  },
  'lingbo-weibu': {
    name: '凌波微步', type: 'special', cats: ['dodge'], dodgeBonus: 1.3,
    desc: '依卦象方位踏出的步法，進退之間全無定勢，對手往往連衣角都碰不到。',
    dodgeMsgs: ['$n腳下踏著卦象方位一斜，身形飄然避開，這一招只掃到一片殘影。', '$n凌空一轉，步子細碎輕盈，轉眼已到了三尺之外。'],
  },

  // ---------- NPC 專用 ----------
  'beast-claw': {
    name: '獸爪', type: 'special', cats: ['unarmed'],
    actions: ['$N低吼一聲，撲向$n的$l狠狠一咬！', '$N揮出利爪，抓向$n的$l。', '$N猛地一撞，衝向$n的$l。'],
  },
  'machine-strike': {
    name: '機兵打擊', type: 'special', cats: ['unarmed'],
    actions: ['$N的機械臂發出嘎吱聲，重重砸向$n的$l。', '$N的感測器紅光一閃，一道光束射向$n的$l。', '$N的鋼爪高速旋轉，削向$n的$l。'],
  },
  'wild-fist': {
    name: '野路拳', type: 'special', cats: ['unarmed'],
    actions: ['$N掄起拳頭，沒頭沒腦地砸向$n的$l。', '$N一記髒招，偷踢$n的$l。'],
  },
};

export default skills;
