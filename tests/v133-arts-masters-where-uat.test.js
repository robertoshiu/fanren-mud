import test from 'node:test';
import assert from 'node:assert/strict';
import { RENJIE_SECTS } from '../core/content/renjie-sects.js';
import { LINGJIE_SECT_ARTS } from '../core/content/lingjie-arts.js';
import { XIANJIE_SECTS } from '../core/content/xianjie-sects.js';
import { migrateLegacySkills } from '../core/daemons/login.js';
import { makeWorld, newChar, goto } from './helpers.js';

const strip = (s) => String(s || '').replace(/\x1b\[[0-9;]*m/g, '').replace(/\{[A-Z]+\}/g, '');

function pureWorld() {
  return makeWorld({ pureLingjie: true, seed: 20261222 });
}

async function mkChar(w, id, name) {
  const c = await newChar(w, id, name, '20 20 20 20', '3');
  c.s.rateLimited = () => false;
  return c;
}

// ── Part A：原著功法忠實度、零混名與門派拆分 UAT ──

test('UAT-C01 法寶／傀儡／異火零混名掃描（65 派門禁）', () => {
  const w = pureWorld();
  const skills = w.content.skills || {};
  const masters = [...w.protos.values()].filter((p) => p.kind === 'npc' && p.master?.family);
  const BANNED = ['五子同心魔功', '百鬼夜行幡', '風雷翅', '玄天仙藤', '涅槃降魔杵', '辟邪神雷', '乾藍魔焰', '黑煞魔焰', '修羅火海', '七玄鐵拳', '至陽乾坤火', '萬劍歸宗', '顛鳳培元劍', '煉屍秘法'];
  const COLD_FLAME_WORDS = ['乾藍', '風離', '黑水', '玄玉', '陰煞'];

  for (const m of masters) {
    for (const sk of Object.keys(m.master.teaches || {})) {
      const def = skills[sk];
      assert.ok(def, `${m.id} teaches missing skill ${sk}`);
      for (const b of BANNED) {
        assert.ok(!String(def.name || '').includes(b), `${m.id} (${m.master.family}) teaches banned name ${b} via ${sk}`);
      }
      if (m.master.family === 'rj-moyan') {
        for (const cw of COLD_FLAME_WORDS) {
          assert.ok(!String(def.name || '').includes(cw), `魔焰門 ${m.id} 功法 ${def.name} 不得含五色寒焰字眼 ${cw}`);
        }
      }
    }
  }
});

test('UAT-C02 天南「太真門」與大晉「太一門」拆分驗證（人界 26 派／三界 65 派）', async () => {
  const w = pureWorld();
  const masters = [...w.protos.values()].filter((p) => p.kind === 'npc' && p.master?.family);
  const fams = new Set(masters.map((m) => m.master.family));
  assert.equal(RENJIE_SECTS.length, 26, '人界應為 26 派');
  assert.equal(XIANJIE_SECTS.length, 17, '仙界應為 17 派');
  assert.equal(fams.size, 111, '三界合計應為 111 派（原 65＋v139 46）');

  const c = await mkChar(w, 'uatctwo', '雙門查驗');
  const p = c.player;
  // 天南・太真門（至陽上人）
  goto(w, p, 'w-renjie-zhengdao/taiyi-zhiyang-chamber');
  const tzOut = strip(await c.cmd('skills 至陽上人'));
  assert.match(tzOut, /太真門/);
  assert.match(tzOut, /太真純陽訣/);
  assert.match(tzOut, /純陽無極印/);
  assert.doesNotMatch(tzOut, /大庚劍陣|至陽乾坤火/);
  // 天南・太真門山門（赤陽上人）
  goto(w, p, 'w-renjie-zhengdao/taiyi-gate');
  const tzGate = strip(await c.cmd('skills 赤陽上人'));
  assert.match(tzGate, /太阿純陽劍/);

  // 大晉・太一門（玄青子／白老怪）
  goto(w, p, 'w-renjie-dajin/dajin-sword-hall');
  const ty1 = strip(await c.cmd('skills 玄青子'));
  assert.match(ty1, /太一門/);
  assert.match(ty1, /太一化清訣/);
  assert.match(ty1, /太一玄元劍/);
  goto(w, p, 'w-renjie-dajin/dajin-zhenguo-tower');
  const ty2 = strip(await c.cmd('skills 白老怪'));
  assert.match(ty2, /太一門/);
  assert.match(ty2, /太清鎮魔印/);
  assert.doesNotMatch(ty2, /大庚劍陣|至陽乾坤火/);
});

test('UAT-C03 《元磁神光》機緣化與天星宮驗證', async () => {
  const w = pureWorld();
  const c = await mkChar(w, 'uatcthr', '星宮測試');
  const p = c.player;
  goto(w, p, 'w-renjie-neixinghai/tianxing-star-palace');
  const skOut = strip(await c.cmd('skills 天星雙聖'));
  assert.match(skOut, /星宮引靈訣/);
  assert.match(skOut, /金真功/);
  assert.doesNotMatch(skOut, /元磁神光|元磁劍陣/);

  goto(w, p, 'w-renjie-neixinghai/tianxing-left-guard-hall');
  const guardOut = strip(await c.cmd('skills 星宮左右護法'));
  assert.match(guardOut, /泰陽訣/);
  assert.doesNotMatch(guardOut, /元磁神光/);

  // 無五行靈根時無法研習元磁神光
  w.d.fanren.testRoot(p, 'wind');
  w.d.fanren.grantItem(p, 'w-fanren-human/yuanci-shenguang-manual', 1);
  const yc = w.d.lingjie.canLearnYuanci(p);
  assert.equal(yc.ok, false);
});

test('UAT-C04 極陰島《玄陰經》《天都屍火》《離魂術》與天都屍 deploy 分流', async () => {
  const w = pureWorld();
  const c = await mkChar(w, 'uatcfou', '極陰測試');
  const p = c.player;
  w.d.leveling.setLevel(p, 800);
  p.pot = 50000;
  p.jing = p.maxJing;

  goto(w, p, 'w-renjie-waixinghai/jiyin-island');
  strip(await c.cmd('bai 烏醜'));
  const sk1 = strip(await c.cmd('skills 烏醜'));
  assert.match(sk1, /玄陰經/);
  assert.match(sk1, /離魂術/);
  assert.doesNotMatch(sk1, /煉屍秘法/);

  // 學基本功再學玄陰經（仍在烏醜房間）
  strip(await c.cmd('learn 烏醜 force 5'));
  strip(await c.cmd('learn 烏醜 rj-xuanyin-jing 3'));
  assert.ok((p.skills['rj-xuanyin-jing'] || 0) >= 1, '成功學會玄陰經');

  goto(w, p, 'w-renjie-waixinghai/jiyin-prison-chamber');
  const sk2 = strip(await c.cmd('skills 極陰祖師'));
  assert.match(sk2, /天都屍火/);
  assert.doesNotMatch(sk2, /煉屍秘法/);

  // 天都屍走 deploy 三槽系統
  w.d.fanren.grantItem(p, 'renjie/tiandushi-tupu', 1);
  const dep = strip(await c.cmd('deploy 1 天都屍'));
  assert.match(dep, /第 1 槽部署【天都屍】/);
  assert.equal(p.fanren.slots[0]?.unit, 'tiandushi');
  assert.ok(p.fanren.slots[0]?.maxHp >= 5800);
});

test('UAT-C05 靈界青元宮正統三劍陣與百造山完整百脈煉寶訣', () => {
  const w = pureWorld();
  const qy = LINGJIE_SECT_ARTS['lj-qingyuan'];
  const qyNames = qy.map((id) => w.content.skills[id]?.name);
  for (const want of ['青元劍訣', '大庚劍陣', '春黎劍陣', '青蟠劍陣', '空間瞬移術']) {
    assert.ok(qyNames.includes(want), `lj-qingyuan 應含 ${want}，實際：${qyNames.join('、')}`);
  }
  assert.ok(!qyNames.includes('辟邪神雷'));
  assert.ok(!qyNames.includes('素女輪迴訣'));

  // 落雲宗為殘篇，百造山為完整真傳
  assert.equal(w.content.skills['rj-baimai-lianbao-canpian']?.name, '百脈煉寶訣・殘篇');
  assert.ok(LINGJIE_SECT_ARTS['lj-baizao'].includes('baimai-lianbao-jue'));
  assert.equal(w.content.skills['baimai-lianbao-jue']?.name, '百脈煉寶訣');
});

test('UAT-C06 仙界功法分類歸位與錯字校正', () => {
  const w = pureWorld();
  const S = w.content.skills;
  assert.equal(S['wuchang-niying-bu'].cats[0], 'dodge');
  assert.equal(S['xiaoyao-liuyun-jianzhen'].cats[0], 'sword');
  assert.equal(S['xuansha-potian-zhua'].cats[0], 'unarmed');
  assert.equal(S['jiuyou-yinsha-zhang'].cats[0], 'unarmed');
  assert.equal(S['jiuyuan-suotian-zhen'].cats[0], 'spells');
  assert.equal(S['shijian-jingzhi-lingyu'].cats[0], 'spells');
  assert.equal(S['huanchen-baodian'].name, '幻辰寶典');
  assert.equal(S['zhongshui-zhenlun-jianzhen'].name, '真言光陰陣');
  assert.equal(S['nizhuan-zhenlun'].name, '逆轉真輪');
  assert.equal(S['fuling-hansha-jian'].name, '伏凌寒煞劍');
  assert.equal(S['xj-haoyue-jianjue'].name, '皓月劍訣');
  assert.equal(S['jiuyou-bingsuo-zhen'].name, '乾天伏凌陣');
});

test('UAT-C07 舊存檔技能 ID 無損遷移驗證', async () => {
  const w = pureWorld();
  const c = await mkChar(w, 'uatcsev', '遷移測試');
  const p = c.player;
  p.skills['rj-qixuan-tiequan'] = 80;
  p.skills['rj-wuzi-tongxin-mo-gong'] = 120;
  p.skills['rj-tianxing-yuanci-gong'] = 90;
  p.enable ||= {};
  p.enable.unarmed = 'rj-qixuan-tiequan';
  p.pot = 0;

  const changes = migrateLegacySkills(p, w);
  assert.ok(changes.length >= 3);
  assert.equal(p.skills['rj-qixuan-tiequan'], undefined);
  assert.equal(p.skills['rj-wuzi-tongxin-mo-gong'], undefined);
  assert.equal(p.skills['rj-tianxing-yuanci-gong'], undefined);
  assert.equal(p.skills['rj-xiangjia-gong'], 80);
  assert.equal(p.enable.unarmed, 'rj-xiangjia-gong');
  assert.ok(p.pot > 0, '移除技能應退還潛能');
  assert.equal(p.fanren.yuanciOpportunity, true, '元磁神光應保留機緣旗標');
});

// ── Part B：全師門基本功零斷檔 UAT ──

test('UAT-S01 全三界 65 派師尊基本功不變量全檢（CI 門禁）', () => {
  const w = pureWorld();
  const skills = w.content.skills || {};
  const masters = [...w.protos.values()].filter((p) => p.kind === 'npc' && p.master?.family);
  assert.ok(masters.length >= 150);
  for (const m of masters) {
    for (const [sk, cap] of Object.entries(m.master.teaches || {})) {
      const def = skills[sk];
      assert.ok(def, `${m.id} 教授未知技能 ${sk}`);
      if (def.type !== 'special') continue;
      const pc = def.cats?.[0];
      assert.ok(pc && skills[pc], `${m.id} 特殊功 ${sk} 缺少合法 primaryCat`);
      assert.ok((m.master.teaches[pc] || 0) >= cap, `${m.id} master.teaches[${pc}] (${m.master.teaches[pc] || 0}) < ${sk} (${cap})`);
      assert.ok((m.skills?.[pc] || 0) >= cap, `${m.id} proto.skills[${pc}] (${m.skills?.[pc] || 0}) < ${sk} (${cap})`);
    }
  }
});

test('UAT-S02 重災區師門實學端對端驗證（靈獸山／陰羅宗／極陰島／七玄門／慕蘭／太真／太一）', async () => {
  const w = pureWorld();
  const cases = [
    ['w-renjie-yueguo/lingshou-ancient-forest', '靈獸大長老', 'rj-fuling-shu'],
    ['w-renjie-yueguo/huangfeng-gate', '鍾靈道', 'rj-zhenyang-jue'],
    ['w-renjie-dajin/yinluo-main-hall', '鬼面老者', 'rj-xueluo-zhao'],
    ['w-renjie-waixinghai/jiyin-island', '烏醜', 'rj-lihun-shu'],
    ['w-renjie-jingzhou/qixuan-outer-court', '馬榮', 'rj-xiangjia-gong'],
    ['w-renjie-mulan/zhu-shenshi-camp', '祝神師', 'rj-jingbing-dun'],
    ['w-renjie-zhengdao/taiyi-gate', '赤陽上人', 'rj-taie-chunyang-jian'],
    ['w-renjie-dajin/dajin-sword-hall', '玄青子', 'rj-taiyi-xuanyuan-jian'],
  ];
  const ids = ['uatsaa', 'uatshh', 'uatsbb', 'uatscc', 'uatsdd', 'uatsee', 'uatsff', 'uatsgg'];
  for (let i = 0; i < cases.length; i++) {
    const [roomId, masterName, artId] = cases[i];
    const c = await mkChar(w, ids[i], `實學${['甲','乙','丙','丁','戊','己','庚','辛'][i]}`);
    const p = c.player;
    assert.ok(p, `角色 ${ids[i]} 建立失敗`);
    w.d.leveling.setLevel(p, 950);
    p.pot = 50000;
    p.jing = p.maxJing;
    p.exp = Math.max(p.exp || 0, 1000000);
    goto(w, p, roomId);
    strip(await c.cmd(`bai ${masterName}`));
    const pc = w.content.skills[artId].cats[0];
    strip(await c.cmd(`learn ${masterName} ${pc} 5`));
    strip(await c.cmd(`learn ${masterName} ${artId} 3`));
    assert.ok((p.skills[artId] || 0) >= 1, `${masterName} 門下無法學 ${artId}（缺 ${pc}）`);
  }
});

// ── Part C：where 指令 UAT ──

test('UAT-W01～W06 where 空參數／人物／地點／法寶反向索引／跨界／截斷防呆／travel 聯動', async () => {
  const w = pureWorld();
  const c = await mkChar(w, 'uatwher', '尋人測試');
  const p = c.player;
  goto(w, p, 'w-renjie-jingzhou/qixuan-outer-court');

  // W01: 空參數
  const empty = strip(await c.cmd('where'));
  assert.match(empty, /七玄門外院/);
  assert.match(empty, /安全區|危險區/);
  assert.match(empty, /where <關鍵字>/);

  // W02: 人物查詢（師尊、雙修、重生中 Boss）
  assert.match(strip(await c.cmd('where 至陽上人')), /至陽靜室/);
  assert.match(strip(await c.cmd('where 白老怪')), /大晉鎮國塔/);
  assert.match(strip(await c.cmd('where 南宮婉')), /南宮婉靜居/);
  // 模擬擊殺金蛟王 → 重生中
  const jinjiao = [...w.livings].find((l) => l.name === '金蛟王');
  if (jinjiao) w.livings.delete(jinjiao);
  const deadBoss = strip(await c.cmd('where 金蛟王'));
  assert.match(deadBoss, /金蛟王秘窟/);
  assert.match(deadBoss, /重生中/);

  // W03: 地點與地標
  assert.match(strip(await c.cmd('where 淬體')), /淬體/);
  assert.match(strip(await c.cmd('where 虛天殿')), /虛天殿入口/);
  assert.match(strip(await c.cmd('where 拍賣')), /拍賣/);

  // W04: 高階法寶／實體反向來源
  const xtd = strip(await c.cmd('where 虛天鼎'));
  assert.match(xtd, /虛天殿古魔殘魂/);
  assert.match(xtd, /travel 拉鼎高台/); // U-13：玩家看到房名而非房號（travel 認得房名）
  assert.equal(w.d.nav.resolve(c.player, '拉鼎高台'), 'w-renjie-waixinghai/xutian-pull-dais');
  assert.match(strip(await c.cmd('where 乾藍冰焰')), /虛天殿/);
  assert.match(strip(await c.cmd('where 五子同心魔')), /deploy/);
  assert.match(strip(await c.cmd('where 天都屍')), /極陰祖師/);

  // W05: 跨界標註、分類過濾、截斷與特殊字元防呆
  const cross = strip(await c.cmd('where 真言門'));
  assert.match(cross, /\[仙界\]/);
  assert.match(cross, /travel plane xianjie/);
  assert.doesNotMatch(cross, /travel w-xianjie-/);

  const itemOnly = strip(await c.cmd('where item 劍'));
  assert.match(itemOnly, /〔法寶／物品／圖譜〕/);
  assert.doesNotMatch(itemOnly, /〔人物／NPC〕/);
  assert.match(strip(await c.cmd('where 劍')), /尚有 \d+ 筆/);

  // 特殊正則字元與無結果不拋錯
  assert.match(strip(await c.cmd('where .*+?[]')), /找不到符合/);
  assert.match(strip(await c.cmd('where 不存在999')), /找不到符合/);

  // W06: where 與 path 聯動
  const m = xtd.match(/travel\s+(拉鼎高台)/);
  assert.ok(m, 'where 虛天鼎 應提供可執行的 travel 目的地');
  const pathOut = strip(await c.cmd(`path ${m[1]}`));
  assert.doesNotMatch(pathOut, /找不到|沒有這個地方/);
});
