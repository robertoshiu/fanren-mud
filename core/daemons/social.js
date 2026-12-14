// SOCIAL_D：結拜（最多 5 人）、求婚／結婚（須在神殿、雙方在場）、離婚。

const MAX_SWORN = 5;

export default {
  init(world) {
    this.world = world;
  },

  swear(p, t) {
    const w = this.world;
    if (!t || t === p || !t.isPlayer) return p.tell('你要和誰結拜？對方必須在你身邊。\n');
    if (p.sworn.some((s) => s.id === t.id)) return p.tell(`你和${t.name}早已是結拜兄弟姊妹了。\n`);
    if (p.sworn.length >= MAX_SWORN || t.sworn.length >= MAX_SWORN) return p.tell(`結拜最多 ${MAX_SWORN} 人。\n`);
    if (t.swearReq === p && w.pulses - (t.swearAt || 0) < 240) {
      p.sworn.push({ id: t.id, name: t.name });
      t.sworn.push({ id: p.id, name: p.name });
      t.swearReq = null;
      p.room().broadcast(`{HIY}${p.name}與${t.name}撮土為香，對天立誓：「不求同年同月同日生，但求同年同月同日死！」{NOR}\n`);
      w.d.channel.system(`{HIY}【江湖】${p.name}與${t.name}義結金蘭！{NOR}`);
      return;
    }
    p.swearReq = t;
    p.swearAt = w.pulses;
    p.tell(`你提議和${t.name}結拜。\n`);
    t.tell(`{HIY}${p.name}想和你結拜，同意的話請在一分鐘內輸入 swear ${p.id}。{NOR}\n`);
  },

  propose(p, t) {
    const w = this.world;
    const room = p.room();
    if (!room.inv.some((o) => o.has?.('priest'))) return p.tell('求婚要在星辰神殿，由神官見證。\n');
    if (!t || t === p || !t.isPlayer) return p.tell('你要向誰求婚？對方必須在你身邊。\n');
    if (p.spouse) return p.tell('你已經成親了。\n');
    if (t.spouse) return p.tell(`${t.name}已經成親了。\n`);
    p.proposal = t;
    p.proposalAt = w.pulses;
    p.act(`${p.name}單膝跪在${t.name}面前，捧出一枚星光閃爍的戒指。\n`, `你單膝跪在${t.name}面前，向${t.pro}求婚。\n`);
    t.tell(`{HIM}${p.name}向你求婚了！願意的話請輸入 accept ${p.id}。{NOR}\n`);
  },

  accept(p, from) {
    const w = this.world;
    if (!from || from.proposal !== p || w.pulses - (from.proposalAt || 0) > 1200) return p.tell('沒有人向你求婚，或者求婚已經過期了。\n');
    if (from.room() !== p.room()) return p.tell('對方必須在你身邊。\n');
    from.proposal = null;
    p.spouse = { id: from.id, name: from.name };
    from.spouse = { id: p.id, name: p.name };
    p.room().broadcast(`{HIM}神官高聲宣布：「在究加星團群星的見證下，${from.name}與${p.name}結為夫妻！」{NOR}\n`);
    w.d.channel.system(`{HIM}【喜訊】${from.name}與${p.name}在星辰神殿結為連理，恭喜恭喜！{NOR}`);
  },

  divorce(p, arg) {
    const w = this.world;
    if (!p.spouse) return p.tell('你還沒有成親。\n');
    if (!p.room().inv.some((o) => o.has?.('priest'))) return p.tell('離婚要到星辰神殿辦理。\n');
    if (arg !== 'yes') return p.tell('確定要離婚嗎？請輸入 divorce yes。\n');
    const sp = w.findPlayer(p.spouse.id);
    if (sp && sp.spouse?.id === p.id) {
      sp.spouse = null;
      sp.tell(`{HIR}${p.name}和你離婚了。{NOR}\n`);
    } else {
      (w.state.divorces ||= {})[p.spouse.id] = p.id;
    }
    w.d.channel.rumor(`聽說${p.name}和${p.spouse.name}離婚了。`);
    p.spouse = null;
    p.tell('你們從此各奔東西。\n');
  },

  // 登入時檢查離線期間被離婚
  onLogin(p) {
    const d = this.world.state.divorces;
    if (d && p.spouse && d[p.id] === p.spouse.id) {
      p.tell(`{HIR}你不在的時候，${p.spouse.name}和你離婚了。{NOR}\n`);
      p.spouse = null;
      delete d[p.id];
    }
  },
};
