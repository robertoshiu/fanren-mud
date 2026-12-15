import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { resolveSpans, markMoves, span } from '../core/text.js';

const strip = (t) => t.replace(/\{[A-Z]+\}/g, '');

async function fighter(w) {
  const c = await newChar(w);
  const p = c.player;
  p.exp = 2000000;
  Object.assign(p.skills, {
    force: 100, dodge: 100, parry: 100, sword: 100,
    'knight-force': 200, 'liuyun-force': 60, 'beiming-shengong': 80,
    'knight-step': 100, 'cloud-step': 60, 'lingbo-weibu': 30,
    'starlight-sword': 100, 'liuyun-palm': 80, 'qiankun-danuoyi': 50,
  });
  goto(w, p, 'village/woods');
  for (const o of p.room().livings()) if (o !== p) w.removeLiving(o);
  const foe = w.clone('w-xiake/shenlong-follower');
  foe.moveTo(p.room());
  return { c, p, foe };
}

test('內功可以同時激發多門：打坐、上限、突破以最好的為主再乘上次高兩門的加乘，北冥神功有激發就吸內力', async () => {
  const w = makeWorld();
  const { c, p } = await fighter(w);
  const S = w.d.skills;
  await c.cmd('enable force knight-force');
  const out = strip(await c.cmd('enable force liuyun-force'));
  assert.match(out, /同時運起騎士心法、流雲心經/);
  assert.match(out, /流雲門的攻擊、招架、輕功成功率提升/);
  await c.cmd('enable force beiming-shengong');
  assert.deepEqual(S.list(p, 'force'), ['knight-force', 'liuyun-force', 'beiming-shengong']);
  assert.equal(p.enabled.force, 'knight-force');
  assert.equal(S.forceBest(p, 'dazuo'), 1.3);
  assert.equal(S.forceBest(p, 'capBonus', 1), 1.5);
  assert.equal(S.forceWith(p, 'absorb'), 'beiming-shengong');
  // 主內功騎士心法 200，次高北冥神功 80（40%）、流雲心經 60（30%）→ ×1.4×1.3
  assert.ok(Math.abs(S.forceSynergy(p) - 1.4 * 1.3) < 1e-9);
  assert.equal(w.d.cultivate.forceCap(p), Math.floor(S.eff(p, 'force') * 10 * 2 * 1.5 * S.forceSynergy(p)), '內力上限的上限：有效內功×10×2（打坐兩倍）');
  const list = strip(await c.cmd('enable'));
  assert.match(list, /騎士心法 200（加成格利斯騎士團 \+45%）/);
  assert.match(list, /北冥神功 80（加成逍遙派/);
  assert.match(list, /多門內功加乘 ×1\.82/);
});

test('多門內功加乘：B 是 A 的 80% → ×1.8；再加 C 是 A 的 30% → ×1.8×1.3；第四門以後不計', async () => {
  const w = makeWorld();
  const c = await newChar(w);
  const p = c.player;
  const S = w.d.skills;
  const C = w.d.cultivate;
  Object.assign(p.skills, { force: 200, 'knight-force': 100, 'taiyi-force': 80, 'liuyun-force': 30, 'mage-force': 20 });
  await c.cmd('enable force knight-force');
  assert.equal(S.forceSynergy(p), 1, '只有一門不加乘');
  const cap1 = C.forceCap(p);
  await c.cmd('enable force taiyi-force');
  assert.ok(Math.abs(S.forceSynergy(p) - 1.8) < 1e-9);
  assert.equal(C.forceCap(p), Math.floor(cap1 * 1.8));
  await c.cmd('enable force liuyun-force');
  assert.ok(Math.abs(S.forceSynergy(p) - 1.8 * 1.3) < 1e-9);
  await c.cmd('enable force mage-force');
  assert.ok(Math.abs(S.forceSynergy(p) - 1.8 * 1.3) < 1e-9, '第四門不計');
  // 打坐：最好的打坐倍率（太一玄功 1.5）再乘加乘
  p.hp = p.maxHp;
  p.neili = 0;
  p.maxNeili = 100000;
  const eff = S.eff(p, 'force');
  const gain = Math.round(100 * (0.5 + eff / 100) * 1.5 * 1.8 * 1.3);
  w.d.cultivate.dazuo(p, 100);
  w.advance(6);
  // 期間每次心跳也會自然回一點內力
  assert.ok(p.neili >= gain && p.neili < gain + 60, `${p.neili} vs ${gain}`);
  // 突破：取最好的（太一玄功 35%）再乘上加乘
  assert.ok(Math.abs(S.forceBest(p, 'breakthrough', 0) * S.forceSynergy(p) - 35 * 2.34) < 1e-9);
  // 各門內功的突破加成：武俠派系各有特色，騎士團、魔導院沒有
  assert.equal(S.def('taiyi-force').breakthrough, 35);
  assert.equal(S.def('beiming-shengong').breakthrough, 45);
  assert.equal(S.def('liuyun-force').breakthrough, 15);
  assert.equal(S.def('knight-force').breakthrough || 0, 0);
  assert.equal(S.def('mage-force').breakthrough || 0, 0);
});

test('內功加成同門派的攻擊、招架、輕功成功率（別派與沒激發內功的不加）', async () => {
  const w = makeWorld();
  const { c, p, foe } = await fighter(w);
  const S = w.d.skills;
  const C = w.d.combat;
  assert.equal(S.forceBoost(p, 'knight-step'), 1);
  await c.cmd('enable force knight-force');
  assert.equal(S.forceBoost(p, 'knight-step'), 1.45, '內功 200 級：+45%');
  assert.equal(S.forceBoost(p, 'starlight-sword'), 1.45);
  assert.equal(S.forceBoost(p, 'cloud-step'), 1, '別派的不加');
  await c.cmd('enable force liuyun-force');
  assert.ok(Math.abs(S.forceBoost(p, 'cloud-step') - (1 + 0.3 + 0.15 * 0.3)) < 1e-9, '內功 60 級：+34.5%');
  assert.equal(S.forceBoost(p, 'lingbo-weibu'), 1);
  await c.cmd('enable force beiming-shengong');
  assert.ok(S.forceBoost(p, 'lingbo-weibu') > 1, '逍遙派秘笈之間也算同門');
  assert.equal(S.forceBoost(p, 'qiankun-danuoyi'), 1, '明教的乾坤大挪移不受逍遙派內功加成');
  assert.equal(S.forceBoost(foe, 'starlight-sword'), 1, 'NPC 不吃內功加成');
  // 閃避成功率跟著提升
  await c.cmd('enable force none');
  await c.cmd('enable dodge knight-step');
  const ap = C.attackPower(foe, 'unarmed');
  const before = C.defenseChance(foe, p, 'dodge', ap).parts[0].chance;
  await c.cmd('enable force knight-force');
  const after = C.defenseChance(foe, p, 'dodge', ap).parts[0].chance;
  assert.ok(Math.abs(after - before * 1.45) < 1e-9, `${before} → ${after}`);
  // 攻擊：同門派招式讓對方的防守成功率除以加成
  const plain = C.defenseChance(p, foe, 'dodge', 100, 1).parts[0].chance;
  const boosted = C.defenseChance(p, foe, 'dodge', 100, S.forceBoost(p, 'starlight-sword')).parts[0].chance;
  assert.ok(Math.abs(boosted - plain / 1.45) < 1e-9);
});

test('招架、輕功激發多門：成功率加總，成功後依成功率高低抽卡', async () => {
  const w = makeWorld();
  const { c, p, foe } = await fighter(w);
  const C = w.d.combat;
  const S = w.d.skills;
  // 雙方同等級（上限 85%），只看加總與抽卡
  S.power = () => 50;
  await c.cmd('enable dodge knight-step');
  const ap = C.attackPower(foe, 'unarmed');
  const one = C.defenseChance(foe, p, 'dodge', ap);
  assert.equal(one.parts.length, 1);
  await c.cmd('enable dodge cloud-step');
  await c.cmd('enable dodge lingbo-weibu');
  const many = C.defenseChance(foe, p, 'dodge', ap);
  assert.equal(many.parts.length, 3);
  const sum = many.parts.reduce((s, x) => s + x.chance, 0);
  assert.equal(many.total, Math.min(C.defenseCap(foe, p), sum), '總成功率＝各門加總（有上限）');
  assert.ok(many.total > one.total);
  assert.ok(Math.abs(many.parts[0].chance - one.parts[0].chance) < 1e-9, '最高那門的成功率和單獨激發時一樣');
  const [ks, cs, lb] = many.parts;
  assert.ok(ks.chance > cs.chance && cs.chance > lb.chance, '等級低的副功夫打折');
  // 抽卡：次數比例接近各門成功率的比例
  const count = { 'knight-step': 0, 'cloud-step': 0, 'lingbo-weibu': 0 };
  const N = 20000;
  for (let i = 0; i < N; i++) count[S.weightedPick(many.parts)]++;
  for (const x of many.parts) assert.ok(Math.abs(count[x.sp] / N - x.chance / sum) < 0.02, `${x.sp} ${count[x.sp] / N} vs ${x.chance / sum}`);
  // 加總有上限
  assert.equal(C.defenseChance(foe, p, 'dodge', 1).total, C.defenseCap(foe, p));
  // 實戰：閃避的次數符合總成功率
  let dodged = 0;
  const M = 3000;
  for (let i = 0; i < M; i++) {
    p.hp = p.maxHp;
    p.unconscious = 0;
    if (C.attack(foe, p).result === 'dodge') dodged++;
  }
  const exp = C.defenseChance(foe, p, 'dodge', C.attackPower(foe, 'unarmed')).total;
  assert.ok(Math.abs(dodged / M - exp) < 0.04, `${dodged / M} vs ${exp}`);
});

test('每層成功率上限：同等級 85%，對手每高 1 級 −3%、每低 1 級 +3%（5%～95%）', async () => {
  const w = makeWorld();
  const { c, p, foe } = await fighter(w);
  const C = w.d.combat;
  const S = w.d.skills;
  const lv = new Map([[p, 50], [foe, 50]]);
  S.power = (l) => lv.get(l);
  assert.equal(C.defenseCap(foe, p), 0.85, '同等級');
  lv.set(foe, 51);
  assert.equal(C.defenseCap(foe, p), 0.82, '對手高 1 級');
  lv.set(foe, 55);
  assert.equal(C.defenseCap(foe, p), 0.7, '對手高 5 級');
  lv.set(foe, 49);
  assert.equal(C.defenseCap(foe, p), 0.88, '對手低 1 級');
  lv.set(foe, 47);
  assert.equal(C.defenseCap(foe, p), 0.94, '對手低 3 級');
  lv.set(foe, 10);
  assert.equal(C.defenseCap(foe, p), 0.95, '最高 95%');
  lv.set(foe, 90);
  assert.equal(C.defenseCap(foe, p), 0.05, '最低 5%');
  // 上限真的套在加總上
  for (const sp of ['knight-step', 'cloud-step', 'lingbo-weibu']) await c.cmd(`enable dodge ${sp}`);
  lv.set(foe, 55);
  assert.equal(C.defenseChance(foe, p, 'dodge', 1).total, 0.7);
});

test('A 30%＋B 20%＋C 15%＝65%，成功後依成功率高低抽卡', () => {
  const w = makeWorld();
  const S = w.d.skills;
  const parts = [{ sp: 'A', chance: 0.3 }, { sp: 'B', chance: 0.2 }, { sp: 'C', chance: 0.15 }];
  assert.ok(Math.abs(parts.reduce((s, x) => s + x.chance, 0) - 0.65) < 1e-9);
  const n = { A: 0, B: 0, C: 0 };
  const N = 13000;
  for (let i = 0; i < N; i++) n[S.weightedPick(parts)]++;
  assert.ok(Math.abs(n.A / N - 0.3 / 0.65) < 0.02);
  assert.ok(Math.abs(n.B / N - 0.2 / 0.65) < 0.02);
  assert.ok(Math.abs(n.C / N - 0.15 / 0.65) < 0.02);
});

test('戰鬥中兵器與招式用不同顏色標示，結束後回到外層顏色', async () => {
  assert.equal(resolveSpans(`{HIW}揮動${span('長劍', 'YEL')}斬下{NOR}`), '{HIW}揮動{YEL}長劍{HIW}斬下{NOR}');
  assert.equal(resolveSpans(`揮動${span('長劍', 'YEL')}斬下`), '揮動{YEL}長劍{NOR}斬下');
  assert.equal(markMoves('$N使出一招「{HIW}流星初現{NOR}」'), '$N使出一招「{C=HIM}流星初現{/C}」');
  assert.equal(markMoves('$n拱手說道：「承讓了！」'), '$n拱手說道：「承讓了！」', '對白不上色');
  assert.equal(markMoves('結果「轟」的一聲正中要害'), '結果「轟」的一聲正中要害', '狀聲詞不上色');
  assert.equal(markMoves('$N口中高呼「洪教主神通廣大」，一拳搗向$n'), '$N口中高呼「洪教主神通廣大」，一拳搗向$n', '口號不上色');

  const w = makeWorld();
  const { c, p, foe } = await fighter(w);
  const sword = w.clone('common/iron-sword');
  sword.moveTo(p);
  await c.cmd('wield sword');
  assert.equal(p.weapon(), sword);
  await c.cmd('enable sword starlight-sword');
  const raw = [];
  const tell = p.tell.bind(p);
  p.tell = (s) => { raw.push(s); return tell(s); };
  for (let i = 0; i < 40; i++) {
    foe.hp = foe.maxHp;
    w.d.combat.attack(p, foe);
  }
  assert.ok(raw.some((s) => s.includes('「{HIM}')), '招式名稱是亮紫色');
  assert.ok(raw.some((s) => s.includes(`{YEL}${sword.name}{NOR}`)), '兵器是暗黃色');
  assert.ok(!raw.some((s) => s.includes('{C=') || s.includes('{/C}')), '內部標記都轉成一般色碼');
  // 招架敘述保留防守方的名字（$n 不會被吃掉）
  await c.cmd('enable parry starlight-sword');
  raw.length = 0;
  for (let i = 0; i < 200 && !raw.some((s) => s.includes('劍光流轉')); i++) {
    p.hp = p.maxHp;
    p.unconscious = 0;
    w.d.combat.attack(foe, p);
  }
  const parryLine = raw.find((s) => s.includes('劍光流轉'));
  assert.ok(parryLine, '有招架成功');
  assert.match(strip(parryLine), /你將鐵劍橫在身前/);
});

test('內功的突破加成：武俠內功 3%～27% 各不相同，太一 35%、北冥 45%、易筋／洗髓 37%，非武俠為 0', () => {
  const w = makeWorld();
  const S = w.d.skills;
  const bt = (id) => S.def(id).breakthrough || 0;
  assert.equal(bt('taiyi-force'), 35);
  assert.equal(bt('beiming-shengong'), 45);
  assert.equal(bt('yijin-jing'), 37);
  assert.equal(bt('xisui-jing'), 37);
  assert.equal(bt('knight-force'), 0);
  assert.equal(bt('mage-force'), 0);
  const wuxia = ['liuyun-force', 'xiantian-gong', 'jiuyang-shengong', 'jiuyin-zhenjing', 'xiaowuxiang-gong', 'taiji-xinfa', 'nilian-jiuyin', 'longxiang-gong', 'zixia-shengong', 'hanbing-zhenqi', 'huagong-dafa', 'yunv-xinjing', 'luohan-fumo', 'xixing-dafa', 'nazhen-shenjue', 'zhuhuang-baodian', 'haotian-shengong', 'tianmo-xinfa', 'jiuxie-yushen', 'sanfen-guiyuan'];
  for (const id of ['jiuyin-zhenjing', 'nilian-jiuyin', 'jiuyang-shengong', 'taiji-xinfa']) assert.ok(bt(id) > 20, `${id} 要高過 20%`);
  const vals = wuxia.map(bt);
  for (const v of vals) assert.ok(v >= 3 && v <= 27, `${v}`);
  assert.equal(new Set(vals).size, wuxia.length, '每門數值不同');
  for (const id of [...wuxia, 'yijin-jing', 'xisui-jing']) {
    assert.ok(S.def(id).cats.includes('force'));
    assert.ok(S.forceSchoolName(id), `${id} 有流派名稱`);
  }
});

test('武俠內功秘笈教對應的特殊內功；洗髓經擺在少林藏經閣，讀了能激發', async () => {
  const w = makeWorld();
  const book = (id) => w.protos.get(id).book.skill;
  assert.equal(book('w-xiake/yijin-page'), 'yijin-jing');
  assert.equal(book('w-xiuzhen/xisui-sutra'), 'xisui-jing');
  assert.equal(book('w-xiuzhen/xiantian-manual'), 'xiantian-gong');
  assert.equal(book('w-xiake/xiaowuxiang-manual'), 'xiaowuxiang-gong');
  assert.equal(book('w-xiake/longxiang-manual'), 'longxiang-gong');
  assert.equal(book('w-jianghu/zixia-manual'), 'zixia-shengong');
  assert.equal(book('w-xiake/reversed-jiuyin'), 'nilian-jiuyin');
  assert.equal(book('w-jianghu/hanbing-manual'), 'hanbing-zhenqi');
  assert.equal(book('w-xiake/huagong-manual'), 'huagong-dafa');
  assert.equal(book('w-xiake/jiuyin-manual'), 'jiuyin-zhenjing');
  assert.equal(book('w-xiake/jiuyang-sutra'), 'jiuyang-shengong');
  assert.equal(book('w-xiuzhen/taiji-scroll'), 'taiji-xinfa');
  assert.ok(w.protos.get('w-xiake/mei-chaofeng').drops.some((d) => d.item === 'jiuyin-manual'), '梅超風身上有九陰真經抄本');
  assert.ok(w.room('w-xiake/kunlun-pass').inv.some((o) => o.protoId === 'w-xiake/jiuyang-sutra'), '崑崙山道岩縫有九陽真經');
  assert.ok(w.room('w-xiuzhen/wudang').inv.some((o) => o.protoId === 'w-xiuzhen/taiji-scroll'), '凌霄宮石台上有太極心法');
  const c = await newChar(w);
  const p = c.player;
  p.exp = 2000000;
  Object.assign(p.skills, { literate: 50, force: 100 });
  goto(w, p, 'w-xiuzhen/shaolin');
  const sutra = p.room().inv.find((o) => o.protoId === 'w-xiuzhen/xisui-sutra');
  assert.ok(sutra, '藏經閣書架上有洗髓經');
  await c.cmd('get xisui');
  assert.ok(p.inv.includes(sutra));
  p.jing = p.maxJing;
  await c.cmd('study xisui 3');
  assert.ok((p.skills['xisui-jing'] || 0) > 0 || (p.pts['xisui-jing'] || 0) > 0, '讀了有進展');
  p.skills['xisui-jing'] = 60;
  p.skills['taiyi-force'] = 100;
  await c.cmd('enable force taiyi-force');
  await c.cmd('enable force xisui-jing');
  const S = w.d.skills;
  assert.equal(S.forceBest(p, 'breakthrough', 0), 37, '取最好的那門');
  assert.ok(Math.abs(S.forceSynergy(p) - 1.6) < 1e-9);
});
