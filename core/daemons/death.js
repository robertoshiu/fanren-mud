// 死亡（鬼門關 → 虛數迴廊）：懲罰、新手保護、PK 通緝、復活。

export default {
  init(world) {
    this.world = world;
  },

  playerDie(p, killer) {
    const w = this.world;
    const room = p.room();
    p.deaths++;
    p.unconscious = 0;
    p.busy = 0;
    if (p.mech) w.d.mecha.destroyMech(p, true);
    let lost = '';
    if (p.exp > 1000) {
      const e = Math.floor(p.exp * 0.02);
      p.exp -= e;
      p.pot = Math.floor(p.pot / 2);
      const dropped = [];
      for (const s of Object.keys(p.skills)) {
        if (p.skills[s] > 0 && w.rng.chance(0.3)) {
          p.skills[s]--;
          p.pts[s] = 0;
          dropped.push(w.d.skills.name(s));
        }
      }
      lost = `你損失了 ${e} 點經驗、一半的潛能${dropped.length ? `，${dropped.join('、')}各退步了一級` : ''}。`;
    } else {
      lost = '你還是新手，星團的守護讓你沒有任何損失。';
    }
    const kname = killer ? (killer.isFatima ? killer.owner?.name : killer.name) : '不知名的力量';
    w.d.channel?.rumor(`聽說${p.name}被${kname}殺死了。`);
    if (killer?.isPlayer && room && !room.has('war')) {
      killer.wanted += 1000 + Math.floor(p.exp / 100);
      killer.tell('{HIR}你在非戰區殺害了他人，違反星團法！你已被通緝，各地衛兵見到你就會出手。{NOR}\n');
      w.d.channel?.system(`{HIR}【星團法】${killer.name}殺害${p.name}，懸賞 ${killer.wanted} 星團幣通緝中！{NOR}`);
    }
    if (killer?.isPlayer && p.wanted > 0) {
      killer.gold += p.wanted;
      killer.tell(`{HIY}你取得了${p.name}的通緝賞金 ${p.wanted} 星團幣。{NOR}\n`);
      p.wanted = 0;
    }
    w.d.combat.stopAll(p);
    w.d.fatima?.onOwnerDeath(p);
    p.ghost = true;
    p.hp = 1;
    p.tell(`
{HIB}你的意識被抽離身體，墜入一片由流動數字構成的灰藍色空間。{NOR}
這裡是「虛數迴廊」——古代超帝國留在星團底層的資料之海，亡者的意識會在此短暫停留。
${lost}
{HIY}沿著迴廊走到「復生之門」，就能回到人間。{NOR}
`);
    const ghostRoom = w.room('ghost/entry');
    if (ghostRoom) w.d.move.teleport(p, ghostRoom, null, `一道模糊的身影從虛空中浮現，那是${p.name}的魂魄。\n`);
    w.d.login.save(p);
  },

  revive(p) {
    const w = this.world;
    const room = w.room(p.recall) || w.room('village/temple');
    p.ghost = false;
    p.hp = Math.ceil(p.maxHp * 0.3);
    p.jing = Math.ceil(p.maxJing * 0.3);
    p.food = Math.max(p.food, Math.floor(p.maxFood / 2));
    p.water = Math.max(p.water, Math.floor(p.maxWater / 2));
    p.tell('{HIW}你穿過復生之門，刺眼的光芒過後，你重新感受到了心跳與呼吸。{NOR}\n\n');
    w.d.move.teleport(p, room, `${p.name}的魂魄化作點點星光消失了。\n`, `一陣柔和的光芒中，${p.name}的身影慢慢凝聚成形。\n`);
    w.d.login.sendVitals(p);
  },
};
