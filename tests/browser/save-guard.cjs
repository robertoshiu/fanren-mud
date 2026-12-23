// 瀏覽器實測：雙分頁、空間不足、毀損還原、匯入。需要 playwright：node tests/browser/save-guard.cjs
const {chromium}=require('playwright');const U=new URL('../../dist/fanren-mud.html',`file://${__filename}`).href;
const ok=(n,v,x='')=>{ console.log(v ? 'PASS' : 'FAIL', n, x); if (!v) process.exitCode = 1; };
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:800}});const mk=async()=>{const p=await c.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>console.log('ERR',e.message));p.on('dialog',d=>d.accept());await p.goto(U);await p.waitForTimeout(900);return p};
const run=async(p,t)=>{await p.fill('#cmd',t);await p.press('#cmd','Enter');await p.waitForTimeout(350)};const out=p=>p.evaluate(()=>document.querySelector('#out').innerText.slice(-400));const loc=p=>p.evaluate(()=>JSON.parse(localStorage['fanren-mud:p:hanli']||'{}').location);
const a=await mk();await a.fill('#login-id','hanli');await a.fill('#create-name','韓立測試');await a.click('#btn-ascend');await a.waitForTimeout(1200);await run(a,'save');ok('存檔成功訊息',/存檔完畢/.test(await out(a)));
await run(a,'east');const b2=await mk();ok('第二分頁被擋',await b2.isVisible('#save-blocker'));ok('A 仍可玩',!(await a.isVisible('#save-blocker')));
await b2.click('#save-blocker button');await b2.waitForTimeout(1800);ok('B 接手',!(await b2.isVisible('#save-blocker')));ok('A 停止',await a.isVisible('#save-blocker'));const l=await loc(b2);ok('A 最後位置已存',!/qixuan-outer-court$/.test(l),l);
await b2.fill('#login-id','hanli');await b2.click('#btn-login');await b2.waitForTimeout(1200);await run(b2,'west');await run(b2,'save');const l2=await loc(b2);await a.evaluate(()=>window.dispatchEvent(new Event('beforeunload')));await a.close();await b2.waitForTimeout(300);ok('A 關閉不覆寫',await loc(b2)===l2,l2);
// quota
await b2.evaluate(()=>{const o=Storage.prototype.setItem;window.__o=o;Storage.prototype.setItem=function(k,v){if(k.includes(':p:'))throw new Error('QuotaExceededError');return o.call(this,k,v)}});await run(b2,'save');const t=await out(b2);ok('失敗只印一種結果',/存檔失敗/.test(t.split('save').pop())&&!/存檔完畢/.test(t.split('save').pop()));ok('失敗警示列',await b2.isVisible('#save-error'));await b2.evaluate(()=>{Storage.prototype.setItem=window.__o});await run(b2,'save');ok('恢復後警示消失',!(await b2.isVisible('#save-error')));
// 匯入時線上角色不得覆寫
const json=await b2.evaluate(()=>FANREN_LOCAL.exportSaveJson());await run(b2,'east');await b2.evaluate(j=>FANREN_LOCAL.importSave(j,{reload:true}),json);await b2.waitForTimeout(1200);ok('匯入後未被線上角色覆寫',await loc(b2)===l2,await loc(b2));
// corrupt
ok('有備份',await b2.evaluate(()=>FANREN_LOCAL.inspectSave('hanli').backups.length)>0);await b2.evaluate(()=>{localStorage['fanren-mud:p:hanli']='{"name":"韓'});await b2.fill('#login-id','hanli');await b2.click('#btn-login');await b2.waitForTimeout(300);const st=await b2.textContent('#login-status');ok('毀損提示',/毀損/.test(st)&&!/註冊/.test(st),st.slice(0,60));
await b2.fill('#create-name','韓立測試');await b2.click('#btn-ascend');await b2.waitForTimeout(300);ok('不能重新註冊覆蓋',await b2.evaluate(()=>localStorage['fanren-mud:p:hanli'].startsWith('{"name":"韓'))&&await b2.isVisible('#login-stage'));
await b2.click('.rescue-actions button');await b2.waitForTimeout(1300);ok('還原後登入',/韓立測試/.test(await b2.textContent('#who-name')));
// 新裝置匯入
const c2=await b.newContext();const n=await c2.newPage();n.on('dialog',d=>d.accept());await n.goto(U);await n.waitForTimeout(800);ok('登入頁可匯入',await n.isVisible('#btn-import'));await n.setInputFiles('#save-file',{name:'s.json',mimeType:'application/json',buffer:Buffer.from(json)});await n.waitForTimeout(1500);ok('匯入後可續行',await n.isVisible('#save-continue-banner'));
await b.close()})().catch(e=>{console.log('CRASH',e.message.slice(0,400));process.exit(1)});
