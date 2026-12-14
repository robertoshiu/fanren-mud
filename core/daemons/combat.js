// COMBAT_D：先閃避、後招架、皆失敗才命中（判定順序依北大俠客行），昏迷、死亡、屍體、獎勵。

import { Npc, Player, Item } from '../entity.js';
import { fill, pronoun } from '../text.js';

// 閃避與招架判定的權重（0.5 讓命中率約五到六成，戰鬥節奏較快）
const DEFENSE = 0.5;

export default {
  init(world) {
    this.world = world;
  },

  // 是否可以出手；回傳錯誤訊息或 null
  canAttack(a, t, mode) {
    const room = a.room();
    if (!t || t === a) return '你不能攻擊自己。';
    if (a.ghost) return '你現在只是一縷魂魄，碰不到任何東西。';
    if (t.ghost) return '對方只是一縷魂魄。';
    if (t.room() !== room) return '對方不在這裡。';
    if (room.has('safe')) return '這裡是清靜之地，禁止打鬥。';
    if (t.has('nokill')) return `${t.name}不是你能動手的對象。`;
    if (t.isFatima) {
      if (a.isPlayer) {
        a.wanted += 2000;
        this.world.d.channel?.system(`{HIR}【星團法】${a.name}企圖傷害法提瑪，已遭全星團通緝！{NOR}`);
      }
      return '{HIR}星團法嚴禁傷害法提瑪！你的舉動已被記錄，你被通緝了。{NOR}';
    }
    if (a.isPlayer && t.isPlayer && mode !== 'fight') {
      const war = room.has('war');
      if (!war && room.has('city')) return '城裡禁止私鬥，衛兵會找上門的。想切磋請用 fight。';
      if (!war && (a.exp < 1000 || t.exp < 1000)) return '新手受到星團法保護，不能殺害或被殺害（經驗 1000 以下）。';
    }
    return null;
  },

  startFight(a, t, mode = 'fight') {
    if (!a.targets.includes(t)) a.targets.push(t);
    if (!t.targets.includes(a)) t.targets.push(a);
    if (mode === 'kill') {
      a.killers.add(t);
      if (t instanceof Npc) t.killers.add(a);
    }
    if (t instanceof Npc && mode === 'kill') t.killers.add(a);
    this.world.d.login.sendVitals(a);
  },

  stopFight(a, t) {
    a.targets = a.targets.filter((x) => x !== t);
    t.targets = t.targets.filter((x) => x !== a);
    a.killers.delete(t);
    t.killers.delete(a);
  },

  stopAll(a) {
    for (const t of [...a.targets]) this.stopFight(a, t);
    for (const l of this.world.livings) {
      if (l.targets.includes(a)) this.stopFight(l, a);
    }
    a.targets = [];
    a.killers.clear();
  },

  // 每 2 秒一回合
  round(a) {
    const room = a.room();
    a.targets = a.targets.filter((t) => t.env && t.room() === room && !t.dead);
    if (!a.targets.length) {
      a.killers.clear();
      return;
    }
    if (a.busy > 0 || a.unconscious > 0) return;
    let t = a.targets.find((x) => x.unconscious <= 0) || a.targets[0];
    if (t.unconscious > 0) {
      if (a.killers.has(t)) {
        this.msg(room, '{HIR}$N趁$n昏迷不醒，下了殺手！{NOR}', a, t);
        return this.die(t, a);
      }
      this.stopFight(a, t);
      return;
    }
    this.attack(a, t);
    if (t.dead || !a.env) return;
    const extra = ((a.attrs.dex || 20) - (t.attrs.dex || 20)) / 100;
    if (extra > 0 && this.world.rng.chance(extra) && t.unconscious <= 0 && a.targets.includes(t)) this.attack(a, t);
  },

  // 個人化訊息：攻擊者看到「你」，目標也看到「你」
  msg(room, tpl, a, t, v = {}) {
    if (!room) return;
    for (const viewer of room.livings()) {
      const text = fill(tpl, {
        ...v,
        N: viewer === a ? '你' : a.name,
        n: t ? (viewer === t ? '你' : t.name) : '',
        P: viewer === a ? '你' : pronoun(a),
        p: t ? (viewer === t ? '你' : pronoun(t)) : '',
      });
      viewer.tell(text + '\n');
    }
  },

  attackPower(a, cat) {
    let ap = this.world.d.skills.eff(a, cat) * 2 + (cat === 'spells' ? a.attrs.int : a.attrs.str) + Math.cbrt(Math.max(0, a.exp));
    if (a.isPlayer && this.world.d.fatima?.present(a)) ap *= 1.1;
    return ap;
  },

  // 單次攻擊；opts.mult 傷害倍率、opts.tpl 自訂敘述、opts.noDefense 不能閃避招架
  attack(a, t, opts = {}) {
    const w = this.world;
    if (w.d.mecha && (a.mech || t.mech)) return w.d.mecha.attack(a, t, opts);
    const S = w.d.skills;
    const rng = w.rng;
    const room = a.room();
    const cat = S.attackCat(a);
    const wp = a.weapon();
    const vars = { w: wp ? wp.name : '雙手', l: S.bodyPart() };
    const ap = this.attackPower(a, cat);
    const dp = S.eff(t, 'dodge') * 2 * (w.content.skills[t.enabled.dodge]?.dodgeBonus || 1) + t.attrs.dex;
    const pp = S.eff(t, 'parry') * 2 + t.attrs.str / 2;
    const tpl = opts.tpl || S.attackAction(a, cat);
    let result;
    if (!opts.noDefense && rng.random() * (ap + dp) < dp * DEFENSE) result = 'dodge';
    else if (!opts.noDefense && rng.random() * (ap + pp) < pp * DEFENSE) result = 'parry';
    else result = 'hit';

    if (result === 'dodge') {
      this.msg(room, `${tpl}${S.dodgeMsg(t)}`, a, t, vars);
      if (t.isPlayer && rng.chance(0.3)) S.improve(t, 'dodge', 1 + rng.int(3));
      return { result };
    }
    if (result === 'parry') {
      const tw = t.weapon();
      this.msg(room, `${tpl}${fill(S.parryMsg(t), { w: tw ? tw.name : '雙手' })}`, a, t, vars);
      if (t.isPlayer && rng.chance(0.3)) S.improve(t, 'parry', 1 + rng.int(3));
      return { result };
    }
    let base = this.baseDamage(a, cat);
    if (a.enforce > 0 && a.neili >= a.enforce) {
      a.neili -= a.enforce;
      base += a.enforce;
    }
    const dmg = this.mitigate(base * (opts.mult || 1) * (0.7 + rng.random() * 0.6), t);
    this.msg(room, `${tpl}${this.hitText(dmg, t)}`, a, t, vars);
    if (a.isPlayer && rng.chance(0.25)) S.improve(a, cat, 1 + rng.int(3));
    this.receiveDamage(t, dmg, a);
    return { result, dmg };
  },

  // 傷害 = 武器 + 膂力÷2（魔導用悟性）+ 攻擊技能有效等級÷3 + NPC 等級加成
  baseDamage(a, cat) {
    const wp = a.weapon();
    return (wp?.weapon?.damage || 0) + (cat === 'spells' ? a.attrs.int : a.attrs.str) / 2 + this.world.d.skills.eff(a, cat) / 3 + (a.dmgBonus || 0);
  },

  // 護甲按比例減傷：ac / (ac + 50)
  mitigate(raw, t) {
    const ac = t.ac || 0;
    return Math.max(1, Math.round(raw * (1 - ac / (ac + 50))));
  },

  hitText(dmg, t) {
    const r = dmg / Math.max(1, t.maxHp);
    if (r < 0.03) return '結果只是輕輕地碰到$n，比拍蒼蠅稍微重了點。';
    if (r < 0.07) return '結果「噗」地一聲擊中，$n痛得皺起了眉頭。';
    if (r < 0.12) return '結果一擊命中，$n悶哼一聲，退了兩步。';
    if (r < 0.2) return '{RED}結果重重地擊中，$n「哇」地一聲吐出一口鮮血！{NOR}';
    return '{HIR}結果「轟」的一聲正中要害，$n被打得倒飛出去！{NOR}';
  },

  receiveDamage(t, dmg, a) {
    t.hp -= dmg;
    if (t.isPlayer) this.world.d.login.sendVitals(t);
    if (t.hp > 0) {
      if (a && !a.killers.has(t) && !t.killers.has(a) && t.hp < t.maxHp * 0.5 && t.targets.includes(a)) {
        const room = t.room();
        this.msg(room, '$n向後一躍，拱手說道：「承讓了！」', a, t);
        this.stopFight(a, t);
        if (a.isPlayer && t instanceof Npc) a.tell('你在切磋中佔了上風。\n');
      }
      return;
    }
    t.hp = 0;
    if (a && a.killers.has(t) && !t.isPlayer) return this.die(t, a);
    this.knockOut(t, a);
  },

  knockOut(t, a) {
    const room = t.room();
    t.unconscious = 4;
    t.busy = 0;
    if (room) this.msg(room, '{HIR}$n眼前一黑，腳下一個踉蹌，昏倒在地。{NOR}', a || t, t);
    for (const x of [...t.targets]) if (!x.killers.has(t)) this.stopFight(x, t);
    if (t.isPlayer) t.tell('{HIR}你眼前一黑，什麼都不知道了……{NOR}\n');
  },

  wake(t) {
    t.unconscious = 0;
    t.hp = Math.max(t.hp, Math.ceil(t.maxHp * 0.1));
    t.room()?.broadcast(`${t.name}慢慢睜開眼睛，清醒了過來。\n`, t);
    t.tell('你慢慢恢復了知覺，渾身疼痛。\n');
  },

  die(t, killer) {
    const w = this.world;
    const room = t.room();
    if (t.dead) return;
    if (room) this.msg(room, '{HIR}$n慘叫一聲，倒在地上，死了。{NOR}', killer || t, t);
    this.stopAll(t);
    if (t instanceof Player) return w.d.death.playerDie(t, killer);
    t.dead = true;
    const corpse = this.makeCorpse(t);
    if (room) corpse.moveTo(room);
    let player = killer;
    if (player?.isFatima) player = player.owner;
    if (player instanceof Player) {
      this.reward(player, t, corpse);
      w.d.quest?.onKill(player, t);
    }
    w.removeLiving(t);
  },

  makeCorpse(t) {
    const w = this.world;
    const c = new Item(w, { name: `${t.name}的屍體`, ids: ['corpse', '屍體'], desc: `${t.name}的屍體，看起來死了沒多久。`, flags: ['nosave'] });
    c.type = 'corpse';
    c.unit = '具';
    c.weight = 50;
    c.flags.add('noget');
    for (const it of [...t.inv]) {
      it.equipped = null;
      it.moveTo(c);
    }
    c.gold = t.gold || 0;
    for (const d of t.drops || []) {
      const id = w.resolveId(t.proto?.zone || 'common', d.item);
      if (w.protos.has(id) && w.rng.chance(d.chance ?? 1)) w.clone(id).moveTo(c);
    }
    if (w.state.comet?.active && w.protos.has('common/comet-crystal') && w.rng.chance(0.15)) w.clone('common/comet-crystal').moveTo(c);
    w.callOut(() => {
      if (!c.env) return;
      c.env.broadcast?.(`${c.name}化成了一堆塵土，隨風散去。\n`);
      c.moveTo(null);
    }, 300);
    return c;
  },

  reward(p, npc) {
    const w = this.world;
    const S = w.d.skills;
    const L = npc.level || 1;
    const factor = Math.max(0.1, Math.min(1.5, L / Math.max(1, S.cap(p))));
    let exp = Math.round((10 + L * L * 1.5) * factor);
    if (w.state.comet?.active) exp = Math.round(exp * 1.5);
    exp = Math.round(exp * (w.d.nation?.expBonus(p) || 1));
    const pot = Math.round(exp / 2) + 1;
    p.exp += exp;
    p.pot = Math.min(this.potCap(p), p.pot + pot);
    p.kills++;
    p.fame += Math.max(0, Math.floor(L / 10));
    p.tell(`{HIG}你獲得了 ${exp} 點經驗、${pot} 點潛能。{NOR}\n`);
    w.d.fatima?.onKill(p, npc);
  },

  potCap(p) {
    return 200 + Math.floor(p.exp / 5);
  },

  consider(me, t) {
    const S = this.world.d.skills;
    const mine = S.power(me);
    const theirs = S.power(t);
    const r = theirs / Math.max(1, mine);
    let s;
    if (r < 0.3) s = '不堪一擊，簡直是送上門的經驗';
    else if (r < 0.6) s = '武功遠不如你，你可以輕鬆取勝';
    else if (r < 0.9) s = '稍遜於你，應該不難應付';
    else if (r < 1.15) s = '和你在伯仲之間，勝負難料';
    else if (r < 1.6) s = '比你強上一些，要小心應付';
    else if (r < 2.5) s = '武功遠在你之上，硬拚只怕凶多吉少';
    else s = '深不可測，你根本看不出對方的深淺';
    let extra = '';
    if (t.mech && !me.mech) extra = '\n對方駕駛著 MH，生身與機甲對抗只能造成一成傷害（金丹以上的高手例外）。';
    me.tell(`你仔細打量${t.name}，覺得${t.pro}${s}。${extra}\n`);
  },
};
