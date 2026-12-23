// 瀏覽器實測：頂欄、主畫面高度、側欄固定。需要 playwright：node tests/browser/layout.cjs
const { chromium, devices } = require('playwright');
const U = new URL('../../dist/fanren-mud.html', `file://${__filename}`).href;
const ok = (n, v, x = '') => { console.log(v ? 'PASS' : 'FAIL', n, x); if (!v) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const run = async (tag, ctx) => {
    const p = await (await b.newContext(ctx)).newPage();
    await p.goto(U); await p.waitForTimeout(800);
    await p.fill('#login-id', 'hanli'); await p.fill('#create-name', '韓立測試'); await p.click('#btn-ascend');
    await p.waitForFunction(() => document.querySelector('#who-name').textContent.includes('韓立'));
    await p.waitForTimeout(900);
    const m = () => p.evaluate(() => {
      const tp = [...document.querySelectorAll('.side>.tp')].find((x) => !x.hidden);
      return {
        bar: document.querySelector('.bar').offsetHeight, out: document.querySelector('#out').clientHeight / innerHeight,
        tp: tp ? tp.clientHeight : 0, status: document.querySelector('.side-status').getBoundingClientRect().top,
        overflow: document.documentElement.scrollWidth > innerWidth,
        plane: [...document.querySelectorAll('#chips [data-plane]')].filter((x) => !x.hidden).every((x) => x.dataset.plane === 'renjie'),
      };
    });
    const a = await m();
    ok(`${tag} 無水平溢出`, !a.overflow);
    ok(`${tag} 快捷列符合所在位面`, a.plane);
    if (ctx.isMobile) {
      ok(`${tag} 頂欄 48px`, a.bar <= 48, a.bar);
      ok(`${tag} 主畫面 ≥55%`, a.out >= 0.55, Math.round(a.out * 100));
      await p.click('#more-btn'); ok(`${tag} 選單可用`, await p.isVisible('#save-export') && await p.isVisible('#reset-account'));
    } else {
      ok(`${tag} 分頁內容 ≥480px`, a.tp >= 480, a.tp);
      await p.click('#tab-quest'); await p.waitForTimeout(300);
      ok(`${tag} 切分頁狀態卡不動`, (await m()).status === a.status);
    }
  };
  const phone = (d) => { const { deviceScaleFactor, ...x } = devices[d]; return x; };
  await Promise.all([run('桌機', { viewport: { width: 1440, height: 900 } }), run('iPhone 13', phone('iPhone 13')), run('iPhone SE', phone('iPhone SE'))]);
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
