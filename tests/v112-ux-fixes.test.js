// v112：師門任務分池與兩層去重、秘笈六成價典當販賣、法寶／傀儡掉落與商店及道具驅動提示、戰鬥招式列雙層排版與冷卻排序。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeWorld, newChar, goto } from './helpers.js';

const pureWorld = (seed = 42) => makeWorld({ pureLingjie: true, seed });
const strip = (t) => String(t || '').replace(/\{[A-Z]+\}/g, '');

test('v112 師門任務分池：人族、妖族、靈族不再共用同一池或全派去打靈田靈鼠', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vtsect', '分池測試', '20 20 20 20', '3');
  const p = c.player;
  const Q = w.d.quest;
  const origChance = w.rng.chance;
  w.rng.chance = () => false; // 強制抽擊殺池
  try {
    w.d.leveling.setLevel(p, 120);
    const sects = [
      ['w-lingjie-mortal/mortal-militia-yard', '天淵外門執事', 'lj-tianyuan-outer'],
      ['w-lingjie-tianling/yaoxue-pool', '萬妖谷外谷執事', 'lj-wanyaogu'],
      ['w-lingjie-lingzu/hualingge-courtyard', '化靈閣接引長老', 'lj-hualingge'],
      ['w-lingjie-dajin-sects/xiaoji-ice-palace', '寒髓宮主', 'lj-xiaoji'],
    ];
    const assigned = {};
    for (const [room, masterName, family] of sects) {
      goto(w, p, room);
      await c.cmd(`bai ${masterName}`);
      assert.ok(p.sectForFamily(family), `已拜入 ${family}`);
      const master = p.room().livings().find((l) => l.name === masterName);
      assert.ok(master, `找到 ${masterName}`);
      Q.sectQuest(p, master);
      assigned[family] = Q.sectQuestOf(p, family);
      assert.ok(assigned[family]?.target, `${family} 取得擊殺任務`);
    }
    assert.ok(String(assigned['lj-hualingge'].target).startsWith('w-lingjie-lingzu/'), `靈族派靈族目標：${assigned['lj-hualingge'].target}`);
    assert.notEqual(assigned['lj-hualingge'].target, 'w-lingjie-mortal/lingtian-shushu', '靈族不會被派去打靈田靈鼠');
    assert.notEqual(assigned['lj-wanyaogu'].target, 'w-lingjie-mortal/lingtian-shushu', '妖族不會被派去打靈田靈鼠');
    assert.equal(assigned['lj-xiaoji'].target, 'w-lingjie-mortal/frost-ice-spirit', '小極宮 L120 優先派寒髓冰靈');
    // 多師門同時進行的目標應彼此不同
    const targets = Object.values(assigned).map((s) => s.target);
    assert.equal(new Set(targets).size, targets.length, `四門任務目標皆不重複：${targets.join(', ')}`);
  } finally {
    w.rng.chance = origChance;
  }
});

test('v112 師門任務兩層去重：記錄 lastCompletedSectTask 並避開剛交完與進行中目標', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'vtdedup', '去重測試', '20 20 20 20', '3');
  const p = c.player;
  const Q = w.d.quest;
  const origChance = w.rng.chance;
  const origPick = w.rng.pick;
  w.rng.chance = () => false;
  w.rng.pick = (arr) => arr[0]; // 永遠挑候選池第一個，驗證確實會避開剛完成的目標
  try {
    w.d.leveling.setLevel(p, 35);
    goto(w, p, 'w-lingjie-mortal/mortal-militia-yard');
    await c.cmd('bai 天淵外門執事');
    const master = p.room().livings().find((l) => l.name === '天淵外門執事');

    Q.sectQuest(p, master);
    const first = Q.sectQuestOf(p, 'lj-tianyuan-outer');
    assert.ok(first?.target, '接到第一件任務');
    first.n = first.count;
    Q.finishSectQuest(p, master, first, 'lj-tianyuan-outer');
    assert.equal(p.quests.lastCompletedSectTask?.target, first.target, '完成後寫入 lastCompletedSectTask');

    Q.sectQuest(p, master);
    const second = Q.sectQuestOf(p, 'lj-tianyuan-outer');
    assert.ok(second?.target, '接到第二件任務');
    assert.notEqual(second.target, first.target, `第二輪優先避開剛交完的目標（${first.target}）`);

    // 另一門派進行中目標也被排除
    goto(w, p, 'w-lingjie-dajin-sects/taiyi-outer-gate');
    await c.cmd('bai 太一純陽接引執事');
    const taiyi = p.room().livings().find((l) => l.name === '太一純陽接引執事');
    Q.sectQuest(p, taiyi);
    const other = Q.sectQuestOf(p, 'lj-taiyi');
    assert.ok(other?.target, '太一門接到任務');
    assert.notEqual(other.target, second.target, '不會抽到其他門派進行中的同目標');
  } finally {
    w.rng.chance = origChance;
    w.rng.pick = origPick;
  }
});

test('v112 各大陸坊市皆可當鋪收購，非任務秘笈可 sell / sell all 以六成價換靈石', async () => {
  const w = pureWorld();
  const marketRooms = [
    'w-lingjie-mortal/outer-rogue-market',
    'w-lingjie-tianyuan/tianyuan-outer-market',
    'w-lingjie-tianyuan/tianling-market',
    'w-lingjie-tianyuan/baizao-pavilion',
    'w-lingjie-tianyuan/baizao-forge',
    'w-lingjie-fengyuan-clans/feiling-sacred-city',
    'w-lingjie-fengyuan-clans/yingzu-dark-market',
    'w-lingjie-fengyuan-clans/ten-thousand-auction',
    'w-lingjie-xuetian/tianyun-sacred-market',
    'w-lingjie-lingzu/lingzu-outer-market',
    'w-lingjie-wilds/wilds-market-camp',
    'w-lingjie-mojie/allied-supply-camp',
  ];
  for (const rid of marketRooms) {
    const r = w.room(rid);
    assert.ok(r, `${rid} 存在`);
    assert.ok(r.livings().some((l) => l.has?.('pawn')), `${rid} 有帶 pawn 標籤的收購掌櫃`);
  }

  const c = await newChar(w, 'vtsell', '賣書測試', '20 20 20 20', '3');
  const p = c.player;
  goto(w, p, 'w-lingjie-mortal/outer-rogue-market');
  const bookProtoId = 'w-fanren-human/qingyuan-jianjue-manual';
  const bProto = w.protos.get(bookProtoId);
  assert.ok(bProto && bProto.type === 'book', '測試秘笈原型存在');
  const expectOne = Math.floor(bProto.value * 0.6);

  w.clone(bookProtoId).moveTo(p);
  const g0 = p.gold;
  const valOut = strip(await c.cmd(`value ${bProto.name}`));
  assert.ok(valOut.includes(String(expectOne)), `估價為六成價 ${expectOne}：${valOut}`);
  const sellOut = strip(await c.cmd(`sell ${bProto.name}`));
  assert.match(sellOut, /賣給/);
  assert.equal(p.gold, g0 + expectOne, '單本秘笈以六成價賣出');

  // sell all 一次賣出多本
  w.clone(bookProtoId).moveTo(p);
  w.clone(bookProtoId).moveTo(p);
  const g1 = p.gold;
  await c.cmd(`sell all ${bProto.name}`);
  assert.equal(p.gold, g1 + expectOne * 2, 'sell all 兩本秘笈得兩份六成價');
  assert.equal(p.inv.filter((o) => o.protoId === bookProtoId).length, 0);

  // 帶 quest 標籤的秘笈不可賣
  const qb = w.clone(bookProtoId);
  qb.flags.add('quest');
  qb.moveTo(p);
  const g2 = p.gold;
  const deny = strip(await c.cmd(`sell ${bProto.name}`));
  assert.match(deny, /不敢收|不收/);
  assert.equal(p.gold, g2);
});

test('v112 法寶與傀儡分階掉落、拍賣會／百造閣商店、貢獻兌換與道具驅動提示', async () => {
  const w = pureWorld();
  const hasDrop = (npcId, itemId) => (w.protos.get(npcId)?.drops || []).some((d) => String(d.item) === itemId);

  // 練氣～築基
  assert.ok(hasDrop('w-lingjie-mortal/medicine-valley-python', 'w-lingjie-mortal/lingmu-jing'));
  assert.ok(hasDrop('w-lingjie-mortal/medicine-valley-python', 'w-lingjie-mortal/wood-puppet-core'));
  assert.ok(hasDrop('w-lingjie-mortal/lingkuang-shikui', 'w-lingjie-mortal/xuantie-jing'));
  assert.ok(hasDrop('w-lingjie-mortal/lingkuang-shikui', 'w-lingjie-mortal/iron-puppet-core'));
  // 結丹～元嬰
  assert.ok(hasDrop('w-lingjie-mortal/spirit-boar', 'w-lingjie-tianyuan/jingang-lingxin'));
  assert.ok(hasDrop('w-lingjie-mortal/tower-guardian', 'w-lingjie-tianyuan/yingang-lingxin'));
  assert.ok(hasDrop('w-lingjie-tianyuan/diyuan-yaowang', 'w-lingjie-tianyuan/yingang-lingxin'));
  assert.ok(hasDrop('w-lingjie-tianyuan/diyuan-yaowang', 'w-lingjie-tianyuan/fabao-temper-stone'));
  // 合體～大乘
  assert.ok(hasDrop('w-lingjie-leiming/guanghan-canling', 'w-lingjie-mojie/xuantian-canpian'));
  assert.ok(hasDrop('w-lingjie-wilds/leipeng', 'w-lingjie-mojie/xuantian-canpian'));
  assert.ok(hasDrop('w-lingjie-wilds/leipeng', 'w-lingjie-mojie/xiedaoren-core'));
  assert.ok(hasDrop('w-lingjie-mojie/maliang', 'w-lingjie-mojie/xuantian-canpian'));
  assert.ok(hasDrop('w-lingjie-mojie/maliang', 'w-lingjie-mojie/xiedaoren-core'));
  assert.ok(hasDrop('w-lingjie-mojie/maliang', 'w-lingjie-tianyuan/xuantian-zhanling-jian'));

  // 拍賣會與百造閣有真實商店
  const c = await newChar(w, 'vtshop', '購寶測試', '20 20 20 20', '3');
  const p = c.player;
  p.gold = 200000;
  goto(w, p, 'w-lingjie-tianyuan/tianyuan-outer-market');
  const listAuction = strip(await c.cmd('list'));
  assert.match(listAuction, /銀罡傀儡靈心/);
  assert.match(listAuction, /玄陽溫養石/);
  const buyCore = strip(await c.cmd('buy 銀罡傀儡靈心'));
  assert.match(buyCore, /買下銀罡傀儡靈心/);
  assert.match(buyCore, /deploy/, '買到傀儡靈心主動提示 deploy');

  goto(w, p, 'w-lingjie-tianyuan/baizao-pavilion');
  const listBaizao = strip(await c.cmd('list'));
  assert.match(listBaizao, /機關木傀核心/);
  assert.match(listBaizao, /玄陽溫養石/);
  const buyStone = strip(await c.cmd('buy 玄陽溫養石'));
  assert.match(buyStone, /fabao temper/, '買到溫養石主動提示 fabao temper');

  // 撿到法寶主動提示 fabao equip
  const treasure = w.clone('w-lingjie-treasure/pingtian-chi');
  treasure.moveTo(p.room());
  const pickOut = strip(await c.cmd('get 平天尺'));
  assert.match(pickOut, /fabao equip/, '撿到靈寶主動提示 fabao equip');

  // 門派貢獻可兌換溫養靈材與傀儡核心
  w.d.leveling.setLevel(p, 600);
  await c.cmd('bai 千機老祖');
  p.addSectContrib('lj-baizao', 40);
  const exList = strip(await c.cmd('contribute exchange'));
  assert.match(exList, /玄陽溫養石/);
  assert.match(exList, /銀罡傀儡靈心/);
  const exRes = strip(await c.cmd('contribute exchange 溫養石'));
  assert.match(exRes, /兌換了玄陽溫養石/);
  assert.match(exRes, /fabao temper/);
});

test('v112 戰鬥招式列：雙層分區、多行捲軸、收合鍵與冷卻後排排序', () => {
  const html = fs.readFileSync('web/fanren.html', 'utf8');
  const css = fs.readFileSync('web/client.css', 'utf8');
  const js = fs.readFileSync('web/client.js', 'utf8');
  assert.match(html, /class="combat-top"/);
  assert.match(html, /id="perform-tabs"/);
  assert.match(html, /id="perform-toggle"/);
  assert.match(html, /id="perform-chips"/);
  assert.match(html, /data-cmd="stance"/);
  assert.ok(!/\.perform-chips\s*\{\s*display:\s*contents;/.test(css), '移除 display: contents');
  assert.match(css, /flex-wrap:\s*wrap/);
  assert.match(css, /max-height:\s*140px/);
  assert.match(css, /overflow-y:\s*auto/);
  assert.match(css, /scrollbar-width:\s*thin/);
  assert.doesNotMatch(css, /minmax\(92px,\s*1fr\)/);
  assert.match(css, /min-width:\s*fit-content/);
  assert.match(css, /\.chips\.combat\.collapsed\s+\.perform-chips/);
  assert.match(js, /sortPerformsReadyFirst/);
  assert.match(js, /perform-toggle/);
  assert.match(js, /回\)/);
  assert.match(js, /fabao:\s*'法寶'/);
  assert.match(js, /puppet:\s*'傀儡'/);
});
