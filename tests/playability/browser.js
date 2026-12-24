// 可達性檢查 9.4：瀏覽器情境（雙分頁、毀損存檔、容量不足）。沒裝 Playwright 的環境（例如 CI）自動略過。
// 由 tests/playability.test.js 載入；讀 dist/fanren-mud.html，改過網頁後要先 npm run build。
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

let chromium = null;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { chromium = null; }
const PAGE = new URL('../../dist/fanren-mud.html', import.meta.url).href;
const skip = chromium ? false : '未安裝 Playwright';

async function session(fn) {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 860 } });
    const errors = [];
    context.on('page', (p) => p.on('pageerror', (e) => errors.push(e.message)));
    await fn(context);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}

async function open(context) {
  const page = await context.newPage();
  await page.goto(PAGE);
  await page.waitForSelector('#login-form');
  return page;
}

const stored = (page, key) => page.evaluate((k) => localStorage.getItem(k), key);
const playerKeys = (page) => page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('fanren-mud:p:')));

async function guest(page) {
  await page.click('#btn-guest');
  await page.waitForFunction(() => Object.keys(localStorage).some((k) => k.startsWith('fanren-mud:p:')), null, { timeout: 15000 });
  return (await playerKeys(page))[0];
}

test('9.4 雙分頁：第二分頁須接手，接手後舊分頁停止寫入', { skip }, () => session(async (context) => {
  const a = await open(context);
  const key = await guest(a);
  const b = await open(context);
  await b.waitForSelector('#tablock', { timeout: 10000 });
  assert.match(await b.textContent('#tablock'), /已在另一分頁進行/);
  await b.click('#tablock button');
  await a.waitForSelector('#tablock', { timeout: 10000 });
  assert.match(await a.textContent('#tablock'), /已由另一分頁接手/);
  await b.waitForSelector('#tablock', { state: 'detached', timeout: 10000 });
  const before = await stored(b, key);
  await a.evaluate(() => window.dispatchEvent(new Event('beforeunload')));
  await a.waitForTimeout(300);
  assert.equal(await stored(b, key), before, '舊分頁不得再覆寫存檔');
}));

test('9.4 毀損存檔：不當成查無存檔、不能同名註冊、原始資料不動', { skip }, () => session(async (context) => {
  const page = await open(context);
  await page.evaluate(() => localStorage.setItem('fanren-mud:p:broken', '{"id":"broken",'));
  await page.reload();
  await page.waitForSelector('#login-form');
  await page.fill('#login-id', 'broken');
  await page.click('#btn-login');
  assert.match(await page.textContent('#login-status'), /毀損/);
  assert.equal(await page.isVisible('#save-recovery'), true);
  await page.click('#btn-register');
  assert.match(await page.textContent('#login-status'), /毀損的存檔|不能用同名註冊|已有存檔/);
  assert.equal(await stored(page, 'fanren-mud:p:broken'), '{"id":"broken",');
}));

test('9.4 容量不足：只報失敗、常駐警示並可匯出', { skip }, () => session(async (context) => {
  const page = await open(context);
  const key = await guest(page);
  await page.evaluate(() => {
    const real = Storage.prototype.setItem;
    Storage.prototype.setItem = function setItem(k, v) {
      if (String(k).startsWith('fanren-mud:')) throw new DOMException('full', 'QuotaExceededError');
      return real.call(this, k, v);
    };
  });
  const before = await stored(page, key);
  await page.fill('#form input', 'save');
  await page.press('#form input', 'Enter');
  await page.waitForSelector('#save-alert', { timeout: 10000 });
  assert.match(await page.textContent('#save-alert'), /存檔失敗/);
  assert.doesNotMatch(await page.textContent('#out'), /存檔完畢/);
  assert.equal(await stored(page, key), before);
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#save-alert button')]);
  assert.match(download.suggestedFilename(), /fanren-mud-save-.*\.json/);
}));

test('9.4 登入中匯入存檔：重新載入前線上角色不得蓋掉匯入內容', { skip }, () => session(async (context) => {
  const page = await open(context);
  const key = await guest(page);
  await page.evaluate(() => { const d = window.FANREN_LOCAL; window.pkg = d.exportSaveJson(); });
  const before = await page.evaluate((k) => {
    window.FANREN_LOCAL.importSave(window.pkg, { reload: false });
    return localStorage.getItem(k);
  }, key);
  // 匯入後角色仍在活動，隨後離開頁面
  await page.fill('#form input', 'save');
  await page.press('#form input', 'Enter');
  await page.evaluate(() => { window.dispatchEvent(new Event('beforeunload')); });
  await page.waitForTimeout(400);
  assert.equal(await stored(page, key), before);
}));
