// v160：全 45 位雙修道侶原著人物外貌形容融入雙修敘述、對白、結侶、檢視、實體描述與 UI 面板。
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, newChar } from './helpers.js';
import {
  PARTNER_WOMEN, PARTNER_APPEARANCES, partnerAppearanceOf,
} from '../core/daemons/partner.js';
import { renderDualCultNarrative } from '../core/content/partner-dualcult-scenes.js';

const strip = (t) => String(t || '').replace(/\{[A-Z]+\}/g, '');
const baseName = (n) => String(n || '').replace(/（.*?）/g, '').replace(/\(.*?\)/g, '').trim();
const pureWorld = (seed = 42) => makeWorld({ pureLingjie: true, seed });

test('v160-1 全 45 位雙修道侶皆具原著外貌形容、brief 與專屬對白（無通用回退）', () => {
  assert.equal(PARTNER_WOMEN.length, 45);
  assert.equal(Object.keys(PARTNER_APPEARANCES).length, 45);

  const newlyAddedDialogues = ['樂上師', '妍麗', '凌玉靈', '慕沛靈', '柳眉', '明馨仙子', '櫻仙子', '藍藥', '陸雨晴'];
  const seenNames = new Set();

  for (const [idx, def] of PARTNER_WOMEN.entries()) {
    const app = PARTNER_APPEARANCES[def.id];
    assert.ok(app, `缺少 ${def.id}（${def.name}）的外貌形容`);
    assert.ok(app.appearance.length >= 20, `${def.id} 外貌形容過短：${app.appearance}`);
    assert.ok(app.brief.length >= 6, `${def.id} brief 過短：${app.brief}`);
    assert.equal(partnerAppearanceOf(def).appearance, app.appearance);

    const nm = baseName(def.name);
    seenNames.add(nm);
    const nar = renderDualCultNarrative({
      venue: { venueType: 'cave', venueName: '聚靈閉關室', roomKey: 'hall' },
      partnerDef: def,
      partnerName: nm,
      index: idx,
      intimacy: 1,
    });
    assert.ok(nar.fullText.includes('【芳容映目】'), `${def.id} 敘述含【芳容映目】`);
    assert.ok(nar.fullText.includes(app.appearance), `${def.id} 敘述含完整外貌形容`);
    assert.ok(nar.scene.includes(app.brief), `${def.id} 場景含簡稱外貌 brief`);
    assert.ok(nar.partnerLine.includes(app.brief), `${def.id} 對白含簡稱外貌 brief`);
    assert.ok(nar.partnerLine.startsWith(`${nm}雙頰微暈`), `${def.id} 保留雙頰微暈前綴`);
    assert.doesNotMatch(nar.partnerLine, /與道友這番.*真元精進不少/, `${def.id} 不得落入通用對白回退`);
  }

  for (const nm of newlyAddedDialogues) {
    assert.ok(seenNames.has(nm), `應包含 ${nm}`);
  }
});

test('v160-2 寶花始祖與跨界版本外貌／對白精準對應原著', () => {
  const bh = PARTNER_WOMEN.find((w) => w.id === 'lj-baohua-shizu');
  assert.ok(bh);
  const bhApp = partnerAppearanceOf(bh).appearance;
  for (const kw of ['素雅白裙', '一頭青絲', '面容絕美', '姿容無雙', '智慧', '智魔']) {
    assert.ok(bhApp.includes(kw), `寶花始祖外貌應包含「${kw}」`);
  }
  const bhNar = renderDualCultNarrative({
    venue: { venueType: 'pocket', venueName: '暖翠花軒', roomKey: 'nuancui-pavilion' },
    partnerDef: bh,
    partnerName: '寶花始祖',
    index: 0,
    intimacy: 1,
  });
  assert.match(bhNar.partnerLine, /智魔/);
  assert.match(bhNar.partnerLine, /青絲/);

  // 跨界版本獨立外貌與對白
  const ngRj = PARTNER_WOMEN.find((w) => w.id === 'rj-nangong-wan');
  const ngXj = PARTNER_WOMEN.find((w) => w.id === 'xj-nangong-wan');
  assert.notEqual(partnerAppearanceOf(ngRj).appearance, partnerAppearanceOf(ngXj).appearance);
  const zlRj = PARTNER_WOMEN.find((w) => w.id === 'rj-ziling');
  const zlLj = PARTNER_WOMEN.find((w) => w.id === 'lj-ziling');
  assert.notEqual(partnerAppearanceOf(zlRj).appearance, partnerAppearanceOf(zlLj).appearance);
});

test('v160-3 端到端整合：結侶、inspect、實體描述、shuangxiu、UI 快照與世界不變量', async () => {
  const w = pureWorld();
  const c = await newChar(w, 'canonapp', '外貌測試', '20 20 20 20', '3');
  const p = c.player;
  const P = w.d.partner;
  const PK = w.d.pocket;

  w.d.leveling.setLevel(p, 2500);
  p.gold = 100000;
  p.skills = { force: 200, sword: 200, dodge: 200, parry: 200, 'dayan-jue': 120, 'qingyuan-jianjue': 120 };
  p.enabled = { force: 'dayan-jue', sword: 'qingyuan-jianjue' };
  const s = P.ensure(p);
  s.learned = true;
  s.yinlongLearned = true;
  s.niepanLearned = true;

  const recBh = strip(P.dualcult(p, '寶花始祖'));
  assert.match(recBh, /雙修結侶/);
  assert.match(recBh, /【芳容映目】寶花始祖.*素雅白裙.*姿容無雙.*智魔/);

  const recLy = strip(P.dualcult(p, '凌玉靈'));
  assert.match(recLy, /雙修結侶/);
  assert.match(recLy, /【芳容映目】凌玉靈.*男裝白袍/);

  const insp = strip(P.inspectText(p, 'lj-baohua-shizu'));
  assert.match(insp, /外貌風姿：.*素雅白裙.*智魔/);

  const bhNpc = (p.partnerNpcs || []).find((x) => x.partnerId === 'lj-baohua-shizu');
  assert.ok(bhNpc, '寶花始祖應實體化');
  assert.match(bhNpc.desc, /素雅白裙.*姿容無雙.*智魔/);

  // 進入隨身空間並執行 shuangxiu 寶花始祖
  PK.openCave(p);
  PK.enter(p, 'nuancui-pavilion');
  c.clear();
  await c.cmd('shuangxiu 寶花始祖');
  const sxOut = strip(c.text());
  assert.match(sxOut, /【芳容映目】寶花始祖.*素雅白裙.*一頭青絲.*智魔/);
  assert.match(sxOut, /春風一度/);
  assert.match(sxOut, /寶花始祖雙頰微暈/);

  // 再放飛一位道侶到空間，檢查 ui.partner 各集合都有 appearance
  P.dualcult(p, '墨彩環');
  P.dualcult(p, '陸雨晴');
  P.dualcult(p, '櫻仙子');
  P.dualcult(p, '藍藥');
  P.dualcult(p, '慕沛靈');
  P.releasePartner(p, '墨彩環', 'pocket');

  const uiP = w.d.ui.partner(p);
  assert.equal(uiP.pool.length, 45);
  assert.ok(uiP.pool.every((x) => typeof x.appearance === 'string' && x.appearance.length >= 20));
  assert.ok(uiP.active.length > 0 && uiP.active.every((x) => x.appearance.length >= 20));
  assert.ok(uiP.bench.length > 0 && uiP.bench.every((x) => x.appearance.length >= 20));
  assert.ok(uiP.released.length > 0 && uiP.released.every((x) => x.appearance.length >= 20));

  assert.equal(w.rooms.size, 1372);
  assert.deepEqual(w.validate(), []);
});
