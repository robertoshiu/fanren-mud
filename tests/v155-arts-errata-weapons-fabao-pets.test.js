// v155 回歸測試：特殊功法原著勘誤、輕功與格擋零漏缺、三界刀棍鞭劍擴充、法寶輪盤補遺、人靈仙靈寵補遺。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar, goto } from './helpers.js';
import { strip } from '../core/text.js';
import { WHEEL } from '../core/daemons/fanren.js';
import { LINGJIE_EXTRA_WHEEL } from '../core/content/lingjie-forms.js';
import { FABAO_EFFECTS } from '../core/content/fabao-effects.js';
import { HUMAN_PETS } from '../core/daemons/renjie.js';
import { PET_SPECIES } from '../core/daemons/pet.js';
import { PET_ITEMS, PET_GEAR_SLOTS } from '../core/content/pet-items.js';
import { PET_GATHER_ROOMS, PET_BOSS_DROPS } from '../core/content/sanjie-pet-sources.js';
import { V155_FABAO_ITEMS, V155_BOSS_DROPS } from '../core/content/sanjie-v155-canon.js';
import { RENJIE_ARTS, RENJIE_SECT_ARTS } from '../core/content/renjie-arts.js';
import { LINGJIE_ARTS, LINGJIE_SECT_ARTS } from '../core/content/lingjie-arts.js';
import { XIANJIE_SECT_ART_MAP } from '../core/content/xianjie-arts.js';
import { V139_NEW_SECT_DEFS } from '../core/content/sanjie-v139-sects.js';

const pureWorld = () => makeWorld({ pureLingjie: true, seed: 155 });
const mkChar = async (w, id, name = '補遺測試') => {
  const c = await newChar(w, id, name, '20 20 20 20', '1');
  c.s.rateLimited = () => false;
  return c;
};

test('v155 特殊功法原著勘誤與 5 本人界玉簡／圖譜修復', () => {
  const w = pureWorld();
  const S = w.content.skills;

  // 人界功法正名與門派歸屬勘誤
  assert.equal(S['rj-tiansha-zhenmo-gong'].name, '陰羅真經');
  assert.equal(S['rj-tuotian-mogong'].owner, 'rj-dajin-tianmo');
  assert.equal(S['rj-xueying-dun'].owner, 'rj-guiling');
  assert.equal(S['rj-huayi-dujing'].name, '化意神功');
  assert.equal(S['rj-xuandu-wuyun-jue'].name, '化意靈霧訣');
  assert.equal(S['rj-wandu-huagu-zhang'].name, '化意綿骨掌');
  assert.equal(w.protos.get('renjie/rj-huayi-token')?.name, '化意門信物・化意玉牌');

  // 仙界功法正名與新增補遺
  assert.equal(S['zhongshui-zhenlun-jianzhen'].name, '真言光陰陣');
  assert.equal(S['fuling-hansha-jian'].name, '伏凌寒煞劍');
  assert.equal(S['xj-haoyue-jianjue'].name, '皓月劍訣');
  assert.equal(S['xj-haoyue-jianjue'].owner || S['xj-haoyue-jianjue'].family, 'xian-wusheng-sword');
  assert.equal(S['huijie-shihun-zhi'].name, '九幽煞瞳');
  assert.equal(S['xuansha-mingling-gong'].name, '玄煞暝靈功');
  assert.equal(S['yuhua-feisheng-gong'].name, '羽化飛升功');
  assert.equal(S['yuhua-feisheng-gong'].cats[0], 'dodge');

  // 補齊護體格擋功法名稱
  const names = new Set(Object.values(S).map((d) => d?.name));
  for (const nm of ['光陰護輪訣', '血靈護體煞', '極陰玄煞鎧', '寒髓玄冰甲']) {
    assert.ok(names.has(nm), `應含護體功法「${nm}」`);
  }

  // 5 本修復之人界玉簡／圖譜
  for (const [id, wantSkill] of [
    ['renjie/dianfeng-peiyuan-gong-yujian', 'rj-dianfeng-peiyuan-gong'],
    ['renjie/sunv-lunhui-gong-yujian', 'rj-sunv-lunhui-gong'],
    ['renjie/xuanyin-jing-yujian', 'rj-xuanyin-jing'],
    ['renjie/tuotian-mogong-yujian', 'rj-tuotian-mogong'],
  ]) {
    const item = w.protos.get(id);
    assert.ok(item, `${id} 存在`);
    assert.equal(item.book?.skill, wantSkill, `${id} book.skill 正確`);
    assert.ok(S[wantSkill], `${id} 指向有效技能 ${wantSkill}`);
  }
  const lianqi = w.protos.get('renjie/xuantian-lianqishu');
  assert.ok(lianqi, 'xuantian-lianqishu 存在');
  assert.equal(lianqi.book?.skill, undefined, 'xuantian-lianqishu 為煉器圖譜，不掛無效 book.skill');
});

test('v155 輕功與格擋零漏缺：全 111 派皆教進階 dodge/parry、師尊 enable 有效且招式無重複套版', () => {
  const w = pureWorld();
  const S = w.content.skills;
  const families = new Set();
  for (const p of w.protos.values()) {
    if (p.kind === 'npc' && p.master?.family) families.add(p.master.family);
  }
  assert.equal(families.size, 111, `應為 111 派，實得 ${families.size}`);

  for (const fam of families) {
    const masters = [...w.protos.values()].filter((p) => p.kind === 'npc' && p.master?.family === fam);
    const teaches = new Set(masters.flatMap((m) => Object.keys(m.master.teaches || {})));
    const hasDodge = [...teaches].some((sk) => S[sk]?.type === 'special' && S[sk]?.cats?.includes('dodge'));
    const hasParry = [...teaches].some((sk) => S[sk]?.type === 'special' && S[sk]?.cats?.includes('parry'));
    assert.ok(hasDodge, `門派 ${fam} 應教授至少一門進階輕功`);
    assert.ok(hasParry, `門派 ${fam} 應教授至少一門進階格擋`);
    for (const m of masters) {
      for (const slot of ['dodge', 'parry']) {
        const sk = m.enable?.[slot];
        assert.ok(sk && S[sk]?.type === 'special' && S[sk]?.cats?.includes(slot), `${m.id} enable.${slot}=${sk} 應為有效特殊${slot}`);
      }
    }
  }

  // 主修格擋與輕功的特殊技皆應至少 2 條專屬 parryMsgs / dodgeMsgs
  const badParry = [];
  const badDodge = [];
  for (const [id, def] of Object.entries(S)) {
    if (def?.type === 'special' && def.cats?.[0] === 'parry') {
      if (!Array.isArray(def.parryMsgs) || def.parryMsgs.length < 2) badParry.push(`${id}(${def.parryMsgs?.length || 0})`);
    }
    if (def?.type === 'special' && def.cats?.[0] === 'dodge') {
      if (!Array.isArray(def.dodgeMsgs) || def.dodgeMsgs.length < 2) badDodge.push(`${id}(${def.dodgeMsgs?.length || 0})`);
    }
  }
  assert.deepEqual(badParry, [], `所有主格擋技皆應有至少 2 條 parryMsgs：${badParry.join(', ')}`);
  assert.deepEqual(badDodge, [], `所有主輕功技皆應有至少 2 條 dodgeMsgs：${badDodge.join(', ')}`);

  // 全技能表無套版絕招名
  const banned = /^(初式|絕式|仙靈一擊|本命一擊|秘傳一擊|鎮派一擊)$/;
  for (const [id, def] of Object.entries(S)) {
    for (const pf of Object.values(def?.performs || {})) {
      assert.equal(banned.test(pf?.name || ''), false, `${id} 含套版招名「${pf?.name}」`);
    }
  }
});

test('v155 三界刀棍鞭劍擴充達標且各派皆有可學兵器武學', () => {
  const w = pureWorld();
  const S = w.content.skills;
  const special = Object.values(S).filter((d) => d?.type === 'special');
  const countCat = (cat) => special.filter((d) => d.cats?.[0] === cat).length;
  const blade = countCat('blade');
  const staff = countCat('staff');
  const whip = countCat('whip');
  const sword = countCat('sword');
  assert.ok(blade >= 28, `blade 應 >= 28，實得 ${blade}`);
  assert.ok(staff >= 22, `staff 應 >= 22，實得 ${staff}`);
  assert.ok(whip >= 22, `whip 應 >= 22，實得 ${whip}`);
  assert.ok(sword >= 42, `sword 應 >= 42，實得 ${sword}`);

  // 檢查早期人界武器店有棍與鞭
  assert.ok(w.protos.has('renjie/qingzhu-staff'), '青竹靈棍存在');
  assert.ok(w.protos.has('renjie/lingsi-whip'), '靈絲軟鞭存在');

  // 三界皆有師尊教授刀、棍、鞭、劍
  for (const [label, pred] of [
    ['人界', (fam) => fam.startsWith('rj-')],
    ['靈界', (fam) => fam.startsWith('lj-')],
    ['仙界', (fam) => fam.startsWith('xian-')],
  ]) {
    const taught = new Set();
    for (const p of w.protos.values()) {
      if (p.kind === 'npc' && p.master?.family && pred(p.master.family)) {
        for (const sk of Object.keys(p.master.teaches || {})) taught.add(sk);
      }
    }
    for (const cat of ['blade', 'staff', 'whip', 'sword']) {
      assert.ok([...taught].some((sk) => S[sk]?.type === 'special' && S[sk]?.cats?.[0] === cat), `${label} 應有師尊教授 ${cat}`);
    }
  }

  // V139 新門派與三大功法表總量皆有增加
  assert.ok(Object.keys(RENJIE_SECT_ARTS).length >= 26);
  assert.ok(Object.keys(LINGJIE_ARTS).length === 114);
  assert.ok(Object.keys(XIANJIE_SECT_ART_MAP).length >= 12);
  assert.ok(V139_NEW_SECT_DEFS.length >= 40);
});

test('v155 法寶輪盤補遺：61 件皆有 FABAO_EFFECTS，12 件新法寶有原型與 Boss 掉落並可祭入輪盤觸發', async () => {
  const w = pureWorld();
  const c = await mkChar(w, 'vfabaotest', '法寶測試');
  const p = c.player;
  const allWheel = [...WHEEL, ...LINGJIE_EXTRA_WHEEL];
  assert.equal(WHEEL.length, 6, '固定基礎輪盤維持 6 件');
  assert.equal(allWheel.length, 61, '輪盤法寶總計 61 件');
  for (const entry of allWheel) {
    assert.ok(FABAO_EFFECTS[entry.id], `${entry.id} 應具備 FABAO_EFFECTS`);
  }

  assert.equal(V155_FABAO_ITEMS.length, 12, '新增 12 件法寶');
  for (const def of V155_FABAO_ITEMS) {
    assert.ok(w.protos.has(def.id), `法寶原型 ${def.id} 存在`);
    assert.ok(V155_BOSS_DROPS.some(([npc, item]) => item === def.id && w.protos.get(npc)?.drops?.some((d) => d.item === item)), `${def.id} 具真實 Boss 掉落`);
  }

  // 實測祭入「三焰扇」至輪盤並檢查效果
  w.d.leveling.setLevel(p, 700);
  w.d.fanren.grantItem(p, 'renjie/sanyan-shan', 1);
  const res = w.d.fanren.equipTreasure(p, 'sanyan-shan');
  assert.match(strip(res), /已將【三焰扇】祭入法寶輪盤/);
  assert.ok(p.fanren.fabao.wheel.includes('三焰扇'));
  assert.equal(FABAO_EFFECTS['sanyan-shan'].type, 'strike');
});

test('v155 靈寵補遺：人界 8 隻實戰、靈仙 8 種與 59 件裝備全有來源，紫紋蠍與小白完整化形閉環', async () => {
  const w = pureWorld();
  const c = await mkChar(w, 'vpettest', '靈寵測試');
  const p = c.player;
  const Lw = w.d.leveling;
  const F = w.d.fanren;
  const RJ = w.d.renjie;
  const PD = w.d.pet;

  // 人界 8 隻靈寵與 3 隻新增實戰觸發
  assert.equal(HUMAN_PETS.length, 8);
  Lw.setLevel(p, 860);
  const hp = RJ.ensurePets(p);
  assert.equal(Object.keys(hp).length, 8);
  const origChance = w.rng.chance;
  const origTell = p.tell;
  w.rng.chance = () => true;
  try {
    for (const [key, wantNote] of [
      ['tiehuo-yi', '穿透灼傷'],
      ['jinbei-yaotang', '雙鐮疾斬'],
      ['bingpo-hanchan', '寒音覆霜'],
    ]) {
      p.renjiePetActive = key;
      const target = { name: '木傀', hp: 50000, maxHp: 50000, dead: false, unconscious: 0, busy: 0 };
      const logs = [];
      p.tell = (m) => logs.push(strip(m));
      const hit = RJ.humanPetAttack(p, target, { mitigate: (d) => d });
      assert.equal(hit, true, `${key} 應觸發 humanPetAttack`);
      assert.ok(logs.some((l) => l.includes(wantNote)), `${key} 戰鬥訊息應含「${wantNote}」`);
      if (key === 'bingpo-hanchan') assert.ok(target.busy >= 1, '冰魄寒蟬應遲滯敵方');
    }
  } finally {
    w.rng.chance = origChance;
    p.tell = origTell;
  }

  // 靈仙 8 種靈寵與 59 件裝備全有採集或掉落來源
  assert.equal(Object.keys(PET_SPECIES).length, 8);
  assert.equal(PET_ITEMS.length, 59);
  const gatherSet = new Set(Object.values(PET_GATHER_ROOMS));
  const dropSet = new Set(Object.values(PET_BOSS_DROPS).flat());
  for (const it of PET_ITEMS) {
    assert.ok(gatherSet.has(it.id) || dropSet.has(it.id), `${it.id} 應有採集或 Boss 掉落來源`);
  }
  for (const [roomId, itemId] of Object.entries(PET_GATHER_ROOMS)) {
    assert.equal(w.room(roomId)?.gatherItem, itemId, `${roomId} gatherItem 正確`);
  }

  // 飛天紫紋蠍／白玉貔貅端對端：收服 → 靈界四格 → 採集素材 → 餵養 → 化形 → 仙界四格 → 克制倍率
  for (const cfg of [
    {
      species: PET_SPECIES.ziwenxie,
      lingGear: ['ziwen-duwei-zhen', 'ziwen-linjia', 'ziwen-dudan', 'ziwen-qiyue-huan'],
      xianGear: ['xiehuang-duwei-qiang', 'xiehuang-zijia', 'xiehuang-duhe', 'xiehuang-linghuan'],
      gatherRooms: ['w-lingjie-diyuan/diyuan-lair', 'w-lingjie-diyuan/diyuan-yinling-hall'],
      counterTarget: { name: '妖蛛統領' },
    },
    {
      species: PET_SPECIES.xiaobai,
      lingGear: ['pixiu-jinya', 'pixiu-yulin', 'pixiu-jucai-he', 'pixiu-linghuan'],
      xianGear: ['tunbao-xianling-lun', 'tunbao-baiyu-kai', 'tunbao-daohe', 'tunbao-qiyue-pei'],
      gatherRooms: ['w-xianjie-jinyuan/palace-treasure-pavilion', 'w-xianjie-taisui/taisui-puppet-hall'],
      counterTarget: { name: '仙傀守衛' },
    },
  ]) {
    const s = cfg.species;
    Lw.setLevel(p, Math.max(s.tameLevel, s.evolveLevel));
    PD.ensure(p);
    const pet = p.pets[s.id];
    assert.ok(pet, `${s.name} 應自動收服`);
    assert.equal(pet.stage, 'lingjie');
    assert.deepEqual(Object.keys(pet.slots).sort(), [...PET_GEAR_SLOTS].sort());

    // 靈界四格裝備
    for (const k of cfg.lingGear) {
      F.grantItem(p, `pet/${k}`, 1);
      const out = strip(await c.cmd(`pet equip ${s.key} ${k}`));
      assert.match(out, /已為/, `${s.key} 穿戴靈界裝 ${k}：${out}`);
    }

    // 實際前往兩處採集點取得化形素材並餵養
    for (const rId of cfg.gatherRooms) {
      goto(w, p, rId);
      const out = strip(await c.cmd('gather'));
      assert.ok(out.includes('獲得') || out.includes('採集') || out.includes('取得'), `${rId} 應可採集素材：${out}`);
      const matId = PET_GATHER_ROOMS[rId];
      const matKey = matId.split('/').pop();
      const feedOut = strip(await c.cmd(`pet feed ${s.key} ${matKey}`));
      assert.match(feedOut, /進度|餵養/, `${s.key} 餵養 ${matKey}：${feedOut}`);
    }

    // 化形
    const evOut = strip(await c.cmd(`pet evolve ${s.key}`));
    assert.match(evOut, new RegExp(s.evolvedName), `${s.key} 化形成功：${evOut}`);
    assert.equal(pet.stage, 'xianjie');

    // 仙界四格裝備
    for (const k of cfg.xianGear) {
      F.grantItem(p, `pet/${k}`, 1);
      const out = strip(await c.cmd(`pet equip ${s.key} ${k}`));
      assert.match(out, /已為/, `${s.key} 穿戴仙界裝 ${k}：${out}`);
    }

    // 出戰克制倍率
    p.petActive = s.id;
    assert.equal(PD.counterMultiplier(p, cfg.counterTarget), 1.35, `${s.key} 克制倍率應為 1.35`);
  }
});
