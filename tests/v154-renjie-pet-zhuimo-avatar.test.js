// v154 綜合驗收：
// 1) 人界靈寵啟用、導引（guide pet）、實戰神通與只讀快照（A-02）
// 2) 靈界任務事件充實：6 大主線零空殼 enter 步驟、可完整走完；ABYSS_STORIES 含具體目標
// 3) 芝仙之軀（九曲靈參）煉製成身外化身、部署協戰、avatar cultivate 與打坐加成
// 4) 十級妖獸擊殺後皆可煉成化身（木魁、獅禽獸、圭靈、金蛟王、冰鳳）＋圭靈可直接收為傀儡並硬扛傷害
// 5) 墜魔谷 8 位原著角色＋完整 7 步血焰分魂／主魂奪舍副本劇情＋維持 1,372 房總數不變
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { strip } from '../core/text.js';
import { LINGJIE_STORIES } from '../core/content/lingjie-stories.js';
import { ABYSS_STORIES } from '../core/content/lingjie-abyss.js';
import { TIER10_BEAST_IDS, ZHUIMO_BLOODFLAME_STORY } from '../core/content/sanjie-v154-zhuimo.js';

const PURE = { pureLingjie: true, seed: 154 };

test('v154 人界靈寵：guide pet、pet 總覽、收服／啟用／休整、存檔保留、實戰神通與 ui.pet() 只讀純淨', async () => {
  const w = makeWorld(PURE);
  const c = await newChar(w, 'rjpettest', '靈寵修士', '20 20 20 20', '1');
  const p = c.player;

  // 1) guide pet / guide 人界靈寵 可在 pureLingjie 模式查到完整導引
  const g1 = strip(await c.cmd('guide pet'));
  const g2 = strip(await c.cmd('guide 人界靈寵'));
  assert.match(g1, /人界靈寵三步驟啟用教學/);
  assert.match(g1, /血玉蜘蛛/);
  assert.match(g1, /噬金蟲/);
  assert.match(g1, /啼魂獸/);
  assert.match(g1, /六翼霜蚣/);
  assert.match(g1, /銀月/);
  assert.equal(g1, g2);

  // 2) ui.pet() 在玩家未操作前為純只讀快照，不污染 p.renjiePets / p.renjiePetActive
  const beforeSnap = JSON.stringify({ rp: p.renjiePets ?? null, ra: p.renjiePetActive ?? null });
  const snap0 = w.d.ui.pet(p);
  assert.ok(snap0.renjie && snap0.renjie.pets.length === 5);
  assert.equal(snap0.renjie.activeKey, null);
  assert.equal(JSON.stringify({ rp: p.renjiePets ?? null, ra: p.renjiePetActive ?? null }), beforeSnap, 'ui.pet 不可寫入存檔');

  // 3) 無參數 pet 顯示人界靈寵與啟用教學
  const petAll = strip(await c.cmd('pet'));
  assert.match(petAll, /人界靈寵（5 大原著靈寵）/);
  assert.match(petAll, /pet active <靈寵>/);
  assert.match(petAll, /guide pet/);

  // 4) 收服並自動啟用出戰，可切換與休整，存讀檔保留 renjiePetActive
  const tameOut = strip(await c.cmd('pet tame 血玉蜘蛛'));
  assert.match(tameOut, /已收服人界靈寵【血玉蜘蛛】/);
  assert.match(tameOut, /自動啟用出戰/);
  assert.equal(p.renjiePetActive, 'xueyu-zhizhu');

  await c.cmd('pet tame 啼魂獸');
  const actOut = strip(await c.cmd('pet active 啼魂獸'));
  assert.match(actOut, /已啟用【啼魂獸】出戰/);
  assert.equal(p.renjiePetActive, 'tihun');

  const saved = p.toJSON();
  assert.equal(saved.renjiePetActive, 'tihun');
  const restored = p.constructor.fromJSON(w, saved);
  assert.equal(restored.renjiePetActive, 'tihun');

  // 5) 實戰神通觸發（以強制 chance=true 驗證啼魂獸對鬼物額外傷害）
  const origChance = w.rng.chance.bind(w.rng);
  w.rng.chance = () => true;
  try {
    const dummy = { name: '陰魂測試怪', title: '陰魂', protoId: 'test/ghost', hp: 5000, maxHp: 5000, dead: false, unconscious: 0 };
    const dealt = [];
    const ok = w.d.renjie.humanPetAttack(p, dummy, {
      mitigate: (d) => d,
      msg: () => {},
      receiveDamage: (t, d) => { dealt.push(d); },
    });
    assert.equal(ok, true);
    assert.ok(dealt[0] > 0);
  } finally {
    w.rng.chance = origChance;
  }

  // 6) pet rest 休整
  const restOut = strip(await c.cmd('pet rest'));
  assert.match(restOut, /暫時休整/);
  assert.equal(p.renjiePetActive, null);
});

test('v154 靈界任務事件充實：6 大主線零空殼 enter 步驟且可完整走完；ABYSS_STORIES 含 room/npc/action 目標', async () => {
  const w = makeWorld(PURE);
  for (const line of LINGJIE_STORIES) {
    const enters = line.steps.filter((s) => s.goal?.type === 'enter');
    assert.equal(enters.length, 0, `${line.id} 不應再有空殼 enter 步驟`);
    for (const st of line.steps) {
      if (st.goal.type === 'ask') assert.ok(w.d.nav.spawnRoomOf(st.goal.npc), `${line.id} ask NPC ${st.goal.npc} 應存在`);
      if (['kill', 'duel'].includes(st.goal.type)) assert.ok(w.protos.has(st.goal.target), `${line.id} target ${st.goal.target} 應存在`);
    }
  }
  const c = await newChar(w, 'ljrichtest', '靈界試煉者', '20 20 20 20', '3');
  const p = c.player;
  w.d.lingjie.startAscended(p, 'zhen');
  p.quests.linesDone = [];
  for (const line of LINGJIE_STORIES.map((l) => w.d.story.lines.get(l.id))) {
    if (line.id === 'w-lingjie-mojie') w.d.fanren.setLevel(p, 1688);
    if (line.id === 'w-lingjie-fengyuan') w.d.fanren.setLevel(p, 1951);
    w.d.story.onAsk(p, { protoId: line.giver, id: line.giver }, line.topic.split('|')[0]);
    assert.ok(p.quests.lines[line.id], `${line.id} 可接取`);
    let guard = 0;
    while (p.quests.lines[line.id] && guard++ < 50) {
      const st = p.quests.lines[line.id];
      const step = w.d.story.current(line, st);
      if (!step) break;
      const g = step.goal;
      if (g.type === 'ask') w.d.story.onAsk(p, { protoId: g.npc, id: g.npc }, g.topic.split('|')[0]);
      else if (g.type === 'kill') w.d.story.onKill(p, { protoId: g.target });
      else if (g.type === 'duel') w.d.story.onSparWin(p, { protoId: g.target });
      else assert.fail(`未知或空殼 goal: ${g.type}`);
    }
    assert.ok(p.quests.linesDone.includes(line.id), `${line.id} 應完整走完`);
  }

  for (const ab of ABYSS_STORIES) {
    assert.equal(ab.objectives?.length, ab.steps.length, `${ab.id} objectives 數應對應 steps`);
    for (const obj of ab.objectives) assert.ok(obj.room && obj.npc && obj.action);
  }
  const abyssOut = strip(w.d.lingjie.abyssText(p));
  assert.match(abyssOut, /↳ 下一步：/);
});

test('v154 墜魔谷 8 新角、十級妖獸煉化身、圭靈直收傀儡與芝仙化身操縱修煉', async () => {
  const w = makeWorld(PURE);
  assert.equal(w.rooms.size, 1372, '維持 1,372 房（零膨脹）');
  assert.deepEqual(w.validate(), []);

  // 8 位新 NPC 全數存在於墜魔谷
  const expectedNpcs = [
    ['w-renjie-zhuimo/mu-kui', '木魁', 'w-renjie-zhuimo/zhuimo-lingzhu-cavern'],
    ['w-renjie-zhuimo/shiqin-shou', '獅禽獸', 'w-renjie-zhuimo/zhuimo-space-rift'],
    ['w-renjie-zhuimo/gui-ling', '圭靈', 'w-renjie-zhuimo/zhuimo-abyss-mine'],
    ['w-renjie-zhuimo/nanlong-hou', '南隴侯', 'w-renjie-zhuimo/zhuimo-ancient-market'],
    ['w-renjie-zhuimo/lu-weiying', '魯衛英', 'w-renjie-zhuimo/zhuimo-ancient-market'],
    ['w-renjie-zhuimo/wang-tiansheng', '王天勝', 'w-renjie-zhuimo/zhuimo-bone-forest'],
    ['w-renjie-zhuimo/cangkun-fenhun', '蒼坤上人（血焰分魂）', 'w-renjie-zhuimo/zhuimo-seal-stele'],
    ['w-renjie-zhuimo/xueyan-nanlong', '血焰主魂・南隴侯', 'w-renjie-zhuimo/zhuimo-inner-seal-altar'],
  ];
  for (const [id, nm, roomId] of expectedNpcs) {
    const pr = w.protos.get(id);
    assert.ok(pr && pr.name === nm, `NPC ${id} (${nm}) 應存在`);
    assert.ok(w.room(roomId).livings().some((l) => l.protoId === id), `${nm} 應重生於 ${roomId}`);
  }
  for (const bid of TIER10_BEAST_IDS) {
    const pr = w.protos.get(bid);
    assert.ok(pr && pr.flags.includes('tier10_beast'), `${bid} 應具 tier10_beast flag`);
  }

  const c = await newChar(w, 'zmtest', '墜魔修士', '20 20 20 20', '1');
  const p = c.player;
  w.d.fanren.setLevel(p, 900);
  p.skills['rj-dayan-jue'] = 300;
  p.skills.force = 400;
  p.maxNeiliBase = 10000;
  p.neili = 2000;
  p.hp = Math.floor(p.maxHp * 0.5);
  await c.cmd('avatar refine 曲魂');

  // 1) 十級妖獸（木魁／獅禽獸／圭靈／金蛟王／冰鳳）皆被判定為 isTier10DemonBeast，擊殺可 avatar capture
  for (const [bid, nm, roomId] of [
    ['w-renjie-zhuimo/mu-kui', '木魁', 'w-renjie-zhuimo/zhuimo-lingzhu-cavern'],
    ['w-renjie-zhuimo/shiqin-shou', '獅禽獸', 'w-renjie-zhuimo/zhuimo-space-rift'],
    ['w-renjie-zhuimo/gui-ling', '圭靈', 'w-renjie-zhuimo/zhuimo-abyss-mine'],
    ['w-renjie-waixinghai/jinjiaowang', '金蛟王', 'w-renjie-waixinghai/jinjiaowang-palace'],
    ['w-renjie-beiji/woman-bingfeng', '冰鳳', 'w-renjie-beiji/ice-phoenix-nest'],
  ]) {
    const pr = w.protos.get(bid);
    assert.equal(w.d.combat.isTier10DemonBeast(pr), true, `${nm} 應被判定為十級妖獸`);
    if (bid === 'w-renjie-zhuimo/mu-kui') {
      goto(w, p, roomId);
      const mob = w.room(roomId).livings().find((l) => l.protoId === bid);
      assert.ok(mob, '應有活體木魁');
      w.d.combat._dieOutcome(mob, p, w.room(roomId));
      const capMsg = strip(await c.cmd(`avatar capture ${nm}`));
      assert.match(capMsg, /身外化身煉化成功.*十級妖獸【木魁】/);
      assert.ok(p.fanren.avatars[bid]?.isBeast);
    }
  }

  // 2) 圭靈可直接收為傀儡並提供 -18% 減傷與 30%/40% 硬扛
  goto(w, p, 'w-renjie-zhuimo/zhuimo-abyss-mine');
  const recOut = strip(await c.cmd('puppet recruit 圭靈'));
  assert.match(recOut, /【收為傀儡・圭靈】/);
  const depGl = strip(await c.cmd('deploy 1 圭靈'));
  assert.match(depGl, /第 1 槽部署【圭靈】/);
  assert.ok(Math.abs(w.d.fanren.puppetIncomingMultiplier(p) - 0.82) < 0.01, '圭靈常駐減傷 18%');
  p.fanren.avatarMode = '攻伐';
  assert.equal(w.d.fanren.guilingAbsorb(p, 1000), 300, '攻伐模式圭靈硬扛 30%');
  p.fanren.avatarMode = '替劫';
  assert.equal(w.d.fanren.guilingAbsorb(p, 1000), 400, '替劫模式圭靈硬扛 40%');

  // 3) 墜魔谷 7 步血焰副本劇情完整通關，獲得九曲靈參（芝仙之軀）
  const zmLine = w.d.story.lines.get(ZHUIMO_BLOODFLAME_STORY.id);
  assert.ok(zmLine, '墜魔谷副本劇情應註冊於 story.lines');
  assert.equal(zmLine.steps.filter((s) => s.goal?.type === 'enter').length, 0);
  const qText = strip(await c.cmd('quest'));
  assert.match(qText, /墜魔谷・血焰分魂奪舍與血咒之門/);
  w.d.story.onAsk(p, { protoId: zmLine.giver, id: zmLine.giver }, '墜魔谷');
  assert.ok(p.quests.lines[zmLine.id]);
  for (const step of zmLine.steps) {
    const g = step.goal;
    if (g.type === 'ask') w.d.story.onAsk(p, { protoId: g.npc, id: g.npc }, g.topic.split('|')[0]);
    else if (g.type === 'kill') w.d.story.onKill(p, { protoId: g.target });
  }
  assert.ok(p.quests.linesDone.includes(zmLine.id));
  assert.ok(p.inv.some((it) => it.protoId === 'renjie/jiuqu-lingshen'), '通關應獲九曲靈參（芝仙之軀）');

  // 4) 芝仙之軀煉製成身外化身，並測試操縱修煉與打坐加成
  const refZhixian = strip(await c.cmd('avatar refine 芝仙'));
  assert.match(refZhixian, /【芝仙化身煉製成功】/);
  assert.ok(p.fanren.avatars.zhixian);
  assert.equal(w.d.fanren.zhixianCultivateBonus(p), 0.25);

  const cultOut = strip(await c.cmd('avatar cultivate'));
  assert.match(cultOut, /【芝仙操縱修煉】/);
  assert.equal(p.fanren.avatars.zhixian.cultivateCycles, 1);

  const depZx = strip(await c.cmd('avatar deploy 2 芝仙'));
  assert.match(depZx, /芝仙（九曲靈參化身）/);
  assert.equal(w.d.fanren.zhixianCultivateBonus(p), 0.35);

  // avatarAuto 觸發芝仙生機回血
  p.hp = Math.floor(p.maxHp * 0.5);
  const hpBeforeZx = p.hp;
  const dummyZx = { name: '木樁妖', dead: false, unconscious: 0, room: () => p.room() };
  const zxActs = w.d.fanren.avatarAuto(p, dummyZx, { mitigate: (d) => d });
  const zxHit = zxActs.find((x) => x.protoId === 'zhixian');
  assert.ok(zxHit && /生機反哺主人氣血/.test(zxHit.msg));
  assert.ok(p.hp > hpBeforeZx, '芝仙協戰應反哺主人氣血');

  // dazuo 應顯示芝仙化身反哺
  p.busy = 0;
  const origCallOut = w.callOut.bind(w);
  w.callOut = (fn) => fn();
  try {
    const outDz = [];
    const origTell = p.tell.bind(p);
    p.tell = (m) => { outDz.push(m); origTell(m); };
    try {
      w.d.cultivate.dazuo(p, 50);
    } finally {
      p.tell = origTell;
    }
    assert.match(strip(outDz.join('')), /芝仙化身（九曲靈參）操縱修煉反哺 \+35%/);
  } finally {
    w.callOut = origCallOut;
    p.busy = 0;
  }

  await c.cmd('avatar cultivate off');
  assert.equal(w.d.fanren.zhixianCultivateBonus(p), 0);
  await c.cmd('avatar cultivate on');
  assert.equal(w.d.fanren.zhixianCultivateBonus(p), 0.35);

  // ui.puppet 純淨只讀檢查
  const pupSnap = w.d.ui.puppet(p);
  assert.equal(pupSnap.hasZhixian, true);
  assert.equal(pupSnap.zhixianCultivating, true);

  // avatarRecall / release 芝仙不觸發異常
  const recZx = strip(await c.cmd('avatar recall 2'));
  assert.match(recZx, /已收回第 2 槽/);
});
