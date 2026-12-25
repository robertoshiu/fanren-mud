// 凡人修仙・三界星圖：登入舞台（Canvas 2D 水墨星穹＋三界卡片＋續行仙途＋真實文字 MUD 建角流程）
// 本檔不依賴打包器：由 tools/bundle.mjs 直接內嵌進 dist/fanren-mud.html，執行順序在 client.js 之後。
// 入界方式：把每一行指令送進既有 #cmd／#form（client.js 的送出管線），不另造假後端、不繞過 Session。
(function () {
  'use strict';

  const stage = document.getElementById('login-stage');
  if (!stage) return;

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const api = window.FANREN_LOCAL || null;
  const reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  const NS = api?.prefix || 'fanren-mud:';
  const SAVE_PREFIX = `${NS}p:`;
  const LAST_KEY = `${NS}last`;
  const ID_RE = /^[a-z]{3,12}$/;
  const NAME_RE = /^[\u4e00-\u9fff]{2,6}$/;
  const REALMS = [
    { key: 'renjie', label: '人界' },
    { key: 'lingjie', label: '靈界' },
    { key: 'xianjie', label: '仙界' },
  ];
  const REALM_NAMES = ['凡人', '練氣', '築基', '結丹', '元嬰', '化神', '煉虛', '合體', '大乘', '真仙', '金仙', '太乙', '大羅', '道祖'];
  const ROOT_LABELS = { zhen: '五行真靈根', wind: '風靈根', thunder: '雷靈根', ice: '冰靈根', dark: '暗靈根', tian: '天靈根' };
  const ROOM_FALLBACK = {
    'w-renjie-jingzhou/qixuan-outer-court': '天南越國・七玄門外院',
    'w-lingjie-tianyuan/feisheng-platform': '靈界・天淵城飛昇台',
    'w-lingjie-mortal/border-town': '靈界・人族邊陲小鎮',
    'w-xianjie-linghuan/luopo-valley': '仙界・靈寰界落魄山谷',
  };
  const ZONE_FALLBACK = {
    'w-renjie-jingzhou': '人界・天南越國',
    'w-lingjie-tianyuan': '靈界・天淵城',
    'w-lingjie-mortal': '靈界・人族邊陲',
    'w-xianjie-linghuan': '仙界・靈寰界',
  };
  const GIFT_NAMES = ['膂力', '悟性', '根骨', '身法'];

  const els = {};
  let sky = null;
  let activeRealm = 'renjie';
  let currentGift = [20, 20, 20, 20];
  let pending = false;
  let pendingTimer = 0;
  let whoObserver = null;

  // ---------- 小工具 ----------
  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = String(text);
    return node;
  }
  function randInt(lo, hi) {
    return lo + Math.floor(Math.random() * (hi - lo + 1));
  }
  function randomLetters(n) {
    const pool = 'abcdefghijkmnpqrstuvwxyz';
    let out = '';
    for (let i = 0; i < n; i++) out += pool.charAt(Math.floor(Math.random() * pool.length));
    return out;
  }
  function randomGuestName() {
    const family = '林蘇陳白顧沈葉秦方柳雲石韓墨江';
    const given = '清遠舟霜嵐寧川羽晨微語硯瑤棲行';
    const a = family.charAt(Math.floor(Math.random() * family.length));
    const b = given.charAt(Math.floor(Math.random() * given.length));
    const c = given.charAt(Math.floor(Math.random() * given.length));
    return a + b + c;
  }

  // ---------- 存檔讀取（fanren-mud:p:<id>） ----------
  // 'missing'｜'ok'｜'corrupt'｜'future'
  function saveStatus(id) {
    try { return api && typeof api.inspectSave === 'function' ? api.inspectSave(id).status : (loadSave(id) ? 'ok' : 'missing'); } catch { return 'missing'; }
  }

  function hideRecovery() {
    if (els.recovery) els.recovery.hidden = true;
  }

  // 毀損或版本過新：列出備份與下載原始資料，任何覆寫都要玩家按下確認。
  function showRecovery(id, note) {
    const box = els.recovery;
    if (!box || !api) return;
    box.textContent = '';
    box.append(el('p', '', note));
    let backups = [];
    try { backups = api.listBackups ? api.listBackups(id) : []; } catch { backups = []; }
    for (const b of backups) {
      if (b.status !== 'ok') continue;
      const when = new Date(b.at).toLocaleString('zh-TW', { hour12: false });
      const btn = el('button', 'btn btn-jade btn-sm', `還原 ${b.kind === 'daily' ? '每日' : ''}備份 ${when}${b.level ? `（L${b.level}）` : ''}`);
      btn.type = 'button';
      btn.addEventListener('click', () => {
        if (!window.confirm(`用 ${when} 的備份覆蓋「${id}」目前的存檔？目前的資料會先另存為備份。`)) return;
        try {
          api.restoreBackup(id, b.key);
          hideRecovery();
          setStatus(`「${id}」已還原到 ${when}，請按「登入」。`, 'gold');
          renderContinue();
        } catch (e) { setStatus(`還原失敗：${e?.message || e}`, 'error'); }
      });
      box.append(btn);
    }
    if (saveStatus(id) !== 'missing' && api.downloadRaw) {
      const raw = el('button', 'btn btn-ghost btn-sm', '下載原始資料');
      raw.type = 'button';
      raw.addEventListener('click', () => {
        try { api.downloadRaw(id); } catch (e) { setStatus(`下載失敗：${e?.message || e}`, 'error'); }
      });
      box.append(raw);
    }
    if (box.children.length === 1) box.append(el('p', '', '找不到可用的備份；可下載原始資料，或從先前匯出的檔案「匯入存檔」。'));
    box.hidden = false;
    box.scrollIntoView({ block: 'nearest' });
  }

  function loadSave(id) {
    try {
      const text = localStorage.getItem(SAVE_PREFIX + id);
      if (!text) return null;
      const data = JSON.parse(text);
      return data && typeof data === 'object' && !Array.isArray(data) ? data : null;
    } catch {
      return null;
    }
  }

  function readSaves() {
    const list = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || !key.startsWith(SAVE_PREFIX)) continue;
        const id = key.slice(SAVE_PREFIX.length);
        if (!ID_RE.test(id)) continue;
        const data = loadSave(id);
        if (!data) { list.push({ id, data: {}, broken: true }); continue; }
        if (data.ghost) continue;
        list.push({ id, data });
      }
    } catch {
      return [];
    }
    let last = null;
    try { last = localStorage.getItem(LAST_KEY); } catch { last = null; }
    list.sort((a, b) => {
      if (a.id === last) return -1;
      if (b.id === last) return 1;
      return (Number(b.data.created) || 0) - (Number(a.data.created) || 0) || a.id.localeCompare(b.id);
    });
    return list;
  }

  function realmOfLevel(level) {
    const L = Number(level) || 1;
    if (L < 20) return 0;
    if (L < 230) return 1;
    if (L < 459) return 2;
    if (L < 666) return 3;
    if (L < 987) return 4;
    if (L < 1111) return 5;
    if (L < 1369) return 6;
    if (L < 1688) return 7;
    if (L < 2027) return 8;
    if (L < 2345) return 9;
    if (L < 2789) return 10;
    if (L < 3456) return 11;
    if (L < 4321) return 12;
    return 13;
  }

  function planeOf(origin) {
    const key = String(origin || '');
    if (key === 'fanren-renjie') return { label: '人界', tone: 'ren' };
    if (key === 'fanren-mortal') return { label: '靈界・本土', tone: 'ling' };
    if (key === 'fanren-ascended' || key === 'fanren-import') return { label: '靈界・飛昇', tone: 'ling' };
    if (key === 'fanren-xianjie') return { label: '仙界', tone: 'xian' };
    return { label: '三界', tone: 'ren' };
  }

  function partnerSummary(data) {
    const p = data && data.partner && typeof data.partner === 'object' ? data.partner : null;
    if (!p) return '';
    const roster = p.roster && typeof p.roster === 'object' ? p.roster : {};
    const active = Array.isArray(p.active) ? p.active : [];
    const names = [];
    for (const key of active) {
      if (typeof key === 'string' && roster[key] && roster[key].name) names.push(String(roster[key].name));
      else if (typeof key === 'string' && key && !/^[a-z0-9-]+$/.test(key)) names.push(key);
    }
    if (names.length) return names.join('、');
    const all = Object.keys(roster).map((k) => roster[k] && roster[k].name).filter(Boolean);
    if (all.length) return all.slice(0, 2).join('、') + (all.length > 2 ? ` 等 ${all.length} 位` : '');
    return '';
  }

  function petSummary(fanren) {
    const pets = fanren && fanren.pets && typeof fanren.pets === 'object' ? fanren.pets : null;
    if (!pets) return '';
    const activeRaw = pets.active;
    const active = typeof activeRaw === 'string' ? activeRaw : (activeRaw && activeRaw.name) || '';
    const sea = Array.isArray(pets.sea) ? pets.sea.filter(Boolean).map(String) : [];
    if (active && sea.length) return `${active}（神識海：${sea.join('、')}）`;
    if (active) return active;
    if (sea.length) return `神識海：${sea.join('、')}`;
    return '';
  }

  function roomLabel(id) {
    if (String(id).startsWith('w-cave-abode/')) return '自己的洞府';
    if (!id) return '未知之地';
    try {
      if (api && typeof api.roomName === 'function') {
        const live = api.roomName(id);
        if (live) return live;
      }
    } catch { /* 世界尚未就緒時退回靜態表 */ }
    if (ROOM_FALLBACK[id]) return ROOM_FALLBACK[id];
    const zone = String(id).split('/')[0];
    return ZONE_FALLBACK[zone] || String(id);
  }

  function describeSave(id, data) {
    const fanren = data.fanren && typeof data.fanren === 'object' ? data.fanren : {};
    const level = Number(data.level != null ? data.level : fanren.level) || 1;
    let idx = Number.isInteger(data.realm) ? Number(data.realm) : -1;
    if (idx < 0 || idx >= REALM_NAMES.length) idx = realmOfLevel(level);
    const realmName = REALM_NAMES[idx] || '凡人';
    const roomId = String(data.location || data.recall || '');
    return {
      id,
      name: String(data.name || id || '無名修士'),
      plane: planeOf(data.origin),
      realmText: `${realmName}・L${level}`,
      partnerText: partnerSummary(data) || '尚無道侶',
      petText: petSummary(fanren) || '尚無靈寵',
      roomId,
      roomText: roomLabel(roomId),
    };
  }

  // ---------- 續行仙途橫幅 ----------
  function renderContinue() {
    if (!els.banner || !els.continueList) return;
    const saves = readSaves();
    els.continueList.textContent = '';
    els.banner.hidden = saves.length === 0;
    if (!saves.length) return;
    for (const s of saves) {
      if (s.broken) {
        const bad = el('article', 'continue-card');
        const head = el('div', 'continue-id');
        head.append(el('strong', '', `道號 ${s.id}`), el('span', 'code', '存檔毀損'));
        const fix = el('button', 'btn btn-ghost btn-sm continue-go', '搶救存檔');
        fix.type = 'button';
        fix.addEventListener('click', () => showRecovery(s.id, `「${s.id}」的存檔無法讀取，原始資料原封不動。`));
        bad.append(head, fix);
        els.continueList.append(bad);
        continue;
      }
      const info = describeSave(s.id, s.data);
      const card = el('article', 'continue-card');
      const head = el('div', 'continue-id');
      head.append(
        el('strong', '', info.name),
        el('span', 'code', `道號 ${s.id}`),
        el('span', `plane plane-${info.plane.tone}`, info.plane.label),
      );
      const facts = el('dl', 'continue-facts');
      const rows = [
        ['境界', info.realmText, null],
        ['雙修道侶', info.partnerText, null],
        ['靈寵', info.petText, null],
        ['所在房間', info.roomText, { 'data-room-id': info.roomId }],
      ];
      for (const [label, value, attrs] of rows) {
        const wrap = el('div');
        wrap.append(el('dt', '', label));
        const dd = el('dd', '', value);
        if (attrs) for (const [k, v] of Object.entries(attrs)) dd.setAttribute(k, v);
        wrap.append(dd);
        facts.append(wrap);
      }
      const go = el('button', 'btn btn-jade btn-sm continue-go', '續行仙途 →');
      go.type = 'button';
      go.dataset.continue = s.id;
      go.setAttribute('aria-label', `續行仙途：${info.name}（道號 ${s.id}，${info.plane.label}，${info.realmText}）`);
      go.addEventListener('click', () => loginExisting(s.id));
      card.append(head, facts, go);
      els.continueList.append(card);
    }
    // 世界 boot 完成後可把房間 id 換成房名
    setTimeout(refreshRooms, 80);
    setTimeout(refreshRooms, 600);
  }

  function refreshRooms() {
    if (!els.continueList) return;
    $$('[data-room-id]', els.continueList).forEach((dd) => {
      const id = dd.getAttribute('data-room-id');
      if (!id) return;
      try {
        const live = api && typeof api.roomName === 'function' ? api.roomName(id) : '';
        if (live && dd.textContent !== live) dd.textContent = live;
      } catch { /* 忽略 */ }
    });
  }

  // ---------- 狀態列 ----------
  function setStatus(text, tone) {
    const node = els.status;
    if (!node) return;
    node.textContent = text ? String(text) : '';
    node.dataset.tone = tone || 'info';
    node.classList.toggle('is-on', !!text);
    if (text) {
      node.classList.remove('is-on');
      void node.offsetWidth; // 讓狀態文字重新播放進場
      node.classList.add('is-on');
    }
  }

  function markInvalid(input, on) {
    if (!input) return;
    if (on) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  // ---------- 送出到既有文字 MUD（client.js 的 #form 管線） ----------
  function sendLine(text) {
    const cmd = document.getElementById('cmd');
    const form = document.getElementById('form');
    if (!cmd || !form) return false;
    cmd.value = String(text);
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    return true;
  }

  function setPending(on) {
    pending = !!on;
    for (const b of [els.loginBtn, els.registerBtn, els.guestBtn, els.ascendBtn]) {
      if (b) b.disabled = pending;
    }
    stage.classList.toggle('is-pending', pending);
    stage.setAttribute('aria-busy', pending ? 'true' : 'false');
  }

  function watchEnter() {
    const who = document.getElementById('who-name');
    if (!who) return;
    if (!whoObserver) whoObserver = new MutationObserver(checkEntered);
    whoObserver.disconnect();
    whoObserver.observe(who, { childList: true, characterData: true, subtree: true });
    checkEntered();
  }

  function checkEntered() {
    if (!pending || stage.classList.contains('is-entered')) return;
    const who = document.getElementById('who-name');
    const name = who ? String(who.textContent || '').trim() : '';
    if (name && name !== '—') enterGame();
  }

  function beginSend(lines, statusText) {
    setPending(true);
    setStatus(statusText, 'gold');
    watchEnter();
    let ok = true;
    for (const line of lines) ok = sendLine(line) && ok;
    if (!ok) {
      setPending(false);
      setStatus('找不到文字指令輸入框（#cmd），無法開啟仙途；請重新整理頁面。', 'error');
      return false;
    }
    clearTimeout(pendingTimer);
    pendingTimer = setTimeout(() => {
      if (!pending) return;
      setPending(false);
      setStatus('仙途尚未開啟：請稍候或查看文字終端訊息後，再按一次。', 'error');
    }, 9000);
    return true;
  }

  // ---------- 三種入口 ----------
  function loginExisting(rawId) {
    if (pending) return;
    const id = String(rawId || '').trim().toLowerCase();
    if (els.idInput) els.idInput.value = id;
    if (!ID_RE.test(id)) {
      markInvalid(els.idInput, true);
      setStatus('道號需為 3–12 位小寫英文字母（例：hanli）。', 'error');
      if (els.idInput) els.idInput.focus();
      return;
    }
    markInvalid(els.idInput, false);
    hideRecovery();
    const status = saveStatus(id);
    if (status === 'corrupt') {
      setStatus(`「${id}」的存檔毀損，已停用同名註冊，原始資料原封不動。`, 'error');
      showRecovery(id, '可以還原備份，或先下載原始資料留底。');
      return;
    }
    if (status === 'future') {
      setStatus(`「${id}」的存檔由較新版本建立，請重新整理頁面更新遊戲後再登入。`, 'error');
      return;
    }
    if (status === 'missing') {
      setStatus(`查無「${id}」的存檔；請按「註冊新角色」建立新檔，或按「一鍵遊客試玩」。`, 'error');
      if (els.idInput) els.idInput.focus();
      return;
    }
    beginSend([id], `正在接續「${id}」的仙途…`);
  }

  function lingjieSub() {
    const picked = $$('input[name="lingjie-start"]').find((r) => r.checked);
    return picked ? picked.value : 'ascended';
  }

  function startCreate() {
    if (pending) return;
    const id = String((els.idInput && els.idInput.value) || '').trim().toLowerCase();
    if (els.idInput) els.idInput.value = id;
    if (!ID_RE.test(id)) {
      markInvalid(els.idInput, true);
      setStatus('請先填入英文道號：3–12 位小寫英文字母（例：hanli）。', 'error');
      if (els.idInput) els.idInput.focus();
      return;
    }
    markInvalid(els.idInput, false);
    hideRecovery();
    const status = saveStatus(id);
    if (status === 'corrupt') {
      setStatus(`道號「${id}」有一份毀損的存檔，不能用同名註冊；請先搶救或換一個道號。`, 'error');
      showRecovery(id, '可以還原備份，或先下載原始資料留底。');
      return;
    }
    if (status !== 'missing') {
      setStatus(`道號「${id}」已有存檔，既有角色不會被覆蓋；請直接「登入」，或換一個新道號。`, 'error');
      if (els.idInput) els.idInput.focus();
      return;
    }
    const name = String((els.nameInput && els.nameInput.value) || '').trim();
    if (els.nameInput) els.nameInput.value = name;
    if (!NAME_RE.test(name)) {
      markInvalid(els.nameInput, true);
      setStatus('請在身分玉牌填入中文道號：2–6 個漢字。', 'error');
      if (els.nameInput) els.nameInput.focus();
      return;
    }
    markInvalid(els.nameInput, false);
    const genderPick = $$('input[name="create-gender"]').find((r) => r.checked);
    const gender = genderPick ? genderPick.value : '1';
    const giftLine = currentGift.join(' ');
    let originLine = '1';
    let route = '人界・凡人初途（L1）';
    if (activeRealm === 'lingjie') {
      if (lingjieSub() === 'local') {
        originLine = '3';
        route = '靈界・本土凡人（L1）';
      } else {
        const root = (els.rootSel && els.rootSel.value) || 'zhen';
        originLine = `2 ${root}`;
        route = `靈界・化神飛昇（L987・${ROOT_LABELS[root] || root}）`;
      }
    } else if (activeRealm === 'xianjie') {
      originLine = '4';
      route = '仙界・真仙直通（L2027）';
    }
    const lines = [id, 'y', name, gender, giftLine, 'y', originLine];
    beginSend(lines, `星圖定位中：為「${name}」推開${route}之門…`);
  }

  function playAsGuest() {
    if (pending) return;
    let id = '';
    let guard = 0;
    do {
      id = 'youke' + randomLetters(3);
      guard++;
    } while (saveStatus(id) !== 'missing' && guard < 50);
    const name = randomGuestName();
    if (els.idInput) els.idInput.value = id;
    if (els.nameInput) els.nameInput.value = name;
    markInvalid(els.idInput, false);
    markInvalid(els.nameInput, false);
    const picks = $$('input[name="create-gender"]');
    if (picks.length) picks[Math.random() < 0.5 ? 0 : picks.length - 1].checked = true;
    currentGift = rollGift();
    paintGift(true);
    startCreate();
  }

  // ---------- 三界卡片 ----------
  function selectRealm(realm) {
    if (!REALMS.some((r) => r.key === realm)) return;
    activeRealm = realm;
    stage.dataset.realm = realm;
    if (els.cardsWrap) els.cardsWrap.dataset.active = realm;
    for (const card of els.cards || []) {
      const on = card.dataset.realm === realm;
      card.classList.toggle('is-active', on);
      const pick = $('.realm-pick', card);
      if (pick) {
        pick.setAttribute('aria-pressed', on ? 'true' : 'false');
        pick.tabIndex = on ? 0 : -1;
      }
    }
    if (sky) sky.setActive(realm);
    updateAscendLabel();
  }

  function updateAscendLabel() {
    if (!els.ascendBtn) return;
    let text = '踏入仙途・人界（L1）';
    if (activeRealm === 'lingjie') {
      text = lingjieSub() === 'local' ? '踏入仙途・靈界（本土 L1）' : '踏入仙途・靈界（飛昇 L987）';
    } else if (activeRealm === 'xianjie') {
      text = '踏入仙途・仙界（L2027）';
    }
    els.ascendBtn.textContent = text;
  }

  function syncRootRow() {
    if (!els.rootRow) return;
    els.rootRow.hidden = lingjieSub() !== 'ascended';
  }

  // ---------- 天賦 ----------
  function rollGift() {
    for (let guard = 0; guard < 200; guard++) {
      const a = randInt(10, 30);
      const b = randInt(10, 30);
      const c = randInt(10, 30);
      const d = 80 - a - b - c;
      if (d >= 10 && d <= 30) return [a, b, c, d];
    }
    return [20, 20, 20, 20];
  }

  function paintGift(rolled) {
    for (let i = 0; i < els.giftSpans.length; i++) {
      els.giftSpans[i].textContent = String(currentGift[i]);
    }
    if (els.giftWrap) els.giftWrap.classList.toggle('is-roll', !!rolled);
  }

  // ---------- 入界：收起 Canvas 圖層、釋放文字 MUD ----------
  const GAME_LOCK = ['header.bar', 'main.layout', '#pop'];
  function lockGame() {
    for (const sel of GAME_LOCK) {
      const node = $(sel);
      if (!node) continue;
      node.setAttribute('inert', '');
      node.setAttribute('aria-hidden', 'true');
    }
  }
  function releaseGame() {
    for (const sel of GAME_LOCK) {
      const node = $(sel);
      if (!node) continue;
      node.removeAttribute('inert');
      node.removeAttribute('aria-hidden');
    }
  }

  function enterGame() {
    if (stage.classList.contains('is-entered')) return;
    clearTimeout(pendingTimer);
    if (whoObserver) whoObserver.disconnect();
    setPending(false);
    if (sky) sky.stop();
    stage.classList.add('is-entered');
    document.body.classList.add('in-game');
    releaseGame();
    const finish = () => {
      stage.hidden = true;
      const cmd = document.getElementById('cmd');
      if (cmd) {
        try { cmd.focus({ preventScroll: true }); } catch { cmd.focus(); }
      }
      if (els.status) setStatus('', 'info');
    };
    if (reduceMQ && reduceMQ.matches) finish();
    else setTimeout(finish, 440);
  }

  // ---------- 事件綁定 ----------
  function bindAccount() {
    if (els.form) {
      els.form.addEventListener('submit', (e) => {
        e.preventDefault();
        loginExisting(els.idInput ? els.idInput.value : '');
      });
    }
    if (els.idInput) {
      els.idInput.addEventListener('input', () => {
        // U-11：不偷偷刪字，改成當場說明。
        const value = els.idInput.value;
        const bad = /[^a-zA-Z]/.test(value);
        markInvalid(els.idInput, bad);
        const hint = document.getElementById('acct-hint');
        if (hint) {
          hint.dataset.base ||= hint.textContent;
          hint.textContent = bad ? '只能使用英文字母（a–z），請移除其他字元。' : hint.dataset.base;
          hint.classList.toggle('bad', bad);
        }
      });
    }
    if (els.registerBtn) els.registerBtn.addEventListener('click', startCreate);
    if (els.guestBtn) els.guestBtn.addEventListener('click', playAsGuest);
    document.getElementById('hero-start')?.addEventListener('click', () => {
      reveal(els.cardsWrap);
      els.cards.find((c) => c.dataset.realm === activeRealm)?.querySelector('.realm-pick')?.focus({ preventScroll: true });
    });
    document.getElementById('hero-account')?.addEventListener('click', () => { reveal(els.form); els.idInput?.focus({ preventScroll: true }); });
    // 往下捲時把開場畫壓暗，表單才好讀
    const scroller = document.getElementById('stage-scroll');
    const dim = () => stage.style.setProperty('--sunk', Math.min(1, scroller.scrollTop / Math.max(1, scroller.clientHeight * 0.6)).toFixed(3));
    scroller?.addEventListener('scroll', dim, { passive: true });
  }

  // 平順捲到指定區塊（系統要求減少動態時直接跳到）
  function reveal(node) {
    const box = document.getElementById('stage-scroll');
    if (!node || !box) return;
    const top = node.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - (node === els.cardsWrap ? 64 : 24);
    box.scrollTo({ top, behavior: reduceMQ?.matches ? 'auto' : 'smooth' });
  }

  function bindCards() {
    if (!els.cardsWrap) return;
    els.cardsWrap.addEventListener('click', (e) => {
      const card = e.target.closest ? e.target.closest('.realm-card') : null;
      if (!card) return;
      if (e.target.closest('.opt, .realm-root')) return;
      selectRealm(card.dataset.realm);
      if (e.target.closest('.realm-more')) return; // 展開細節時焦點留在原處
      const pick = $('.realm-pick', card);
      if (pick && document.activeElement !== pick) pick.focus({ preventScroll: true });
    });
    els.cardsWrap.addEventListener('keydown', (e) => {
      if (!e.target.closest || !e.target.closest('.realm-pick')) return;
      const order = REALMS.map((r) => r.key);
      const idx = order.indexOf(activeRealm);
      let next = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % order.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + order.length) % order.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = order.length - 1;
      if (next < 0) return;
      e.preventDefault();
      selectRealm(order[next]);
      const target = (els.cards || []).find((c) => c.dataset.realm === order[next]);
      const pick = target ? $('.realm-pick', target) : null;
      if (pick) pick.focus();
    });
    $$('input[name="lingjie-start"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        selectRealm('lingjie');
        syncRootRow();
      });
    });
    if (els.rootSel) els.rootSel.addEventListener('change', () => { updateAscendLabel(); });
  }

  function bindSaveTools() {
    // 匯入沿用遊戲內同一個檔案選取流程（#save-file 由 client.js 處理驗證與覆蓋確認）。
    els.importBtn?.addEventListener('click', () => document.getElementById('save-file')?.click());
    els.restoreBtn?.addEventListener('click', () => {
      const id = String(els.idInput?.value || '').trim().toLowerCase();
      if (!ID_RE.test(id)) {
        setStatus('請先在帳號列填入要還原的道號。', 'error');
        els.idInput?.focus();
        return;
      }
      showRecovery(id, `「${id}」的備份（還原前會先詢問）：`);
    });
  }

  function bindIdentity() {
    if (els.ascendBtn) els.ascendBtn.addEventListener('click', startCreate);
    if (els.form) {
      // 身分玉牌欄位按 Enter 也直接建立新角色（玉牌不在 form 內，改以 keydown 處理）
      for (const input of [els.nameInput]) {
        if (!input) continue;
        input.addEventListener('input', () => markInvalid(input, false));
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); startCreate(); }
        });
      }
    }
    if (els.reroll) {
      els.reroll.addEventListener('click', () => {
        currentGift = rollGift();
        paintGift(true);
        setStatus(`天賦重骰：${GIFT_NAMES.map((n, i) => `${n} ${currentGift[i]}`).join('、')}（總和 80）`, 'gold');
      });
    }
  }

  function cacheEls() {
    els.form = document.getElementById('login-form');
    els.idInput = document.getElementById('login-id');
    els.loginBtn = document.getElementById('btn-login');
    els.registerBtn = document.getElementById('btn-register');
    els.guestBtn = document.getElementById('btn-guest');
    els.importBtn = document.getElementById('btn-import-save');
    els.restoreBtn = document.getElementById('btn-restore-backup');
    els.recovery = document.getElementById('save-recovery');
    els.status = document.getElementById('login-status');
    els.banner = document.getElementById('save-continue-banner');
    els.continueList = document.getElementById('continue-list');
    els.cardsWrap = document.getElementById('realm-cards');
    els.cards = els.cardsWrap ? $$('.realm-card', els.cardsWrap) : [];
    els.ascendBtn = document.getElementById('btn-ascend');
    els.nameInput = document.getElementById('create-name');
    els.giftWrap = document.getElementById('gift-values');
    els.giftSpans = $$('#gift-values [data-gift]');
    els.reroll = document.getElementById('gift-reroll');
    els.rootRow = document.getElementById('create-root-row');
    els.rootSel = document.getElementById('create-root');
  }

  // ============================================================
  // Canvas 2D 星穹：玄黑墨金夜空、掌天瓶翠綠飛昇軸、三界水墨剪影
  // ============================================================
  function createSky(canvas, host) {
    const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
    if (!ctx) return { setActive() {}, start() {}, stop() {}, resize() {} };

    let reduced = !!(reduceMQ && reduceMQ.matches);
    let W = 0;
    let H = 0;
    let dpr = 1;
    let raf = 0;
    let running = false;
    let last = 0;
    let clock = 0;
    let ready = false;
    let active = 'renjie';
    let skyLayer = null;
    let vignetteLayer = null;
    let mistSprite = null;
    let stars = [];
    let twinkles = [];
    let motes = [];
    let ridgeFar = [];
    let ridgeNear = [];
    let islandA = [];
    let islandB = [];

    const TONE = {
      renjie: { rgb: [226, 176, 114], y: 0.785 },
      lingjie: { rgb: [99, 215, 196], y: 0.505 },
      xianjie: { rgb: [231, 209, 143], y: 0.25 },
    };

    function seeded(seed) {
      let a = seed >>> 0;
      return function () {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function toneRgba(key, alpha) {
      const rgb = (TONE[key] || TONE.renjie).rgb;
      return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
    }
    function tierBoost(key) {
      return active === key ? 1 : 0.55;
    }

    function ridgeShape(n, amp, seed) {
      const rnd = seeded(seed);
      const pts = [];
      for (let i = 0; i <= n; i++) pts.push({ t: i / n, h: (0.25 + rnd() * 0.75) * amp });
      return pts;
    }

    function buildGeometry() {
      const rnd = seeded(20261219);
      stars = [];
      const count = Math.round((W * H) / 9000);
      const total = Math.min(320, Math.max(80, count));
      for (let i = 0; i < total; i++) {
        stars.push({
          x: rnd() * W,
          y: rnd() * H * 0.82,
          r: 0.4 + rnd() * 1.1,
          a: 0.18 + rnd() * 0.58,
          gold: rnd() < 0.24,
        });
      }
      twinkles = [];
      for (let i = 0; i < 16; i++) {
        twinkles.push({ x: rnd() * W, y: rnd() * H * 0.68, r: 1.1 + rnd() * 1.2, phase: rnd() * 6.3, speed: 0.6 + rnd() * 0.9 });
      }
      motes = [];
      for (let i = 0; i < 72; i++) {
        motes.push({
          off: (rnd() + rnd() + rnd() - 1.5) / 1.5,
          phase: rnd(),
          speed: 0.035 + rnd() * 0.085,
          size: 0.8 + rnd() * 2.1,
          sway: rnd() * 6.3,
          gold: rnd() < 0.3,
        });
      }
      ridgeFar = ridgeShape(13, 0.55, 17);
      ridgeNear = ridgeShape(11, 1, 29);
      islandA = ridgeShape(6, 0.55, 41);
      islandB = ridgeShape(5, 0.45, 53);
    }

    function buildStatic() {
      skyLayer = document.createElement('canvas');
      skyLayer.width = Math.max(1, Math.round(W * dpr));
      skyLayer.height = Math.max(1, Math.round(H * dpr));
      const s = skyLayer.getContext('2d');
      s.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = s.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#04070c');
      g.addColorStop(0.42, '#071019');
      g.addColorStop(0.74, '#0a141d');
      g.addColorStop(1, '#04080c');
      s.fillStyle = g;
      s.fillRect(0, 0, W, H);
      // 中央靈氣底光
      const halo = s.createRadialGradient(W * 0.5, H * 0.52, 10, W * 0.5, H * 0.52, Math.max(W, H) * 0.55);
      halo.addColorStop(0, 'rgba(88, 227, 168, 0.10)');
      halo.addColorStop(0.45, 'rgba(88, 227, 168, 0.035)');
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      s.fillStyle = halo;
      s.fillRect(0, 0, W, H);
      // 水墨雲氣
      const rnd = seeded(77);
      for (let i = 0; i < 5; i++) {
        const cx = W * (0.1 + rnd() * 0.8);
        const cy = H * (0.16 + rnd() * 0.66);
        const rx = W * (0.2 + rnd() * 0.24);
        const ry = H * (0.05 + rnd() * 0.06);
        const cg = s.createRadialGradient(cx, cy, 0, cx, cy, rx);
        cg.addColorStop(0, 'rgba(20, 32, 46, 0.42)');
        cg.addColorStop(0.6, 'rgba(12, 20, 30, 0.22)');
        cg.addColorStop(1, 'rgba(6, 10, 16, 0)');
        s.save();
        s.translate(cx, cy);
        s.scale(1, ry / rx);
        s.translate(-cx, -cy);
        s.fillStyle = cg;
        s.beginPath();
        s.arc(cx, cy, rx, 0, Math.PI * 2);
        s.fill();
        s.restore();
      }
      // 金粉星點
      for (const st of stars) {
        s.beginPath();
        s.fillStyle = st.gold ? `rgba(236, 208, 144, ${st.a})` : `rgba(226, 234, 240, ${st.a})`;
        s.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        s.fill();
      }
      // 宣紙微粒
      const grain = seeded(101);
      for (let i = 0; i < 900; i++) {
        s.fillStyle = `rgba(255, 255, 255, ${0.012 + grain() * 0.03})`;
        s.fillRect(grain() * W, grain() * H, 1, 1);
      }
    }

    function buildVignette() {
      vignetteLayer = document.createElement('canvas');
      vignetteLayer.width = Math.max(1, Math.round(W * dpr));
      vignetteLayer.height = Math.max(1, Math.round(H * dpr));
      const v = vignetteLayer.getContext('2d');
      v.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = v.createRadialGradient(W * 0.5, H * 0.48, Math.min(W, H) * 0.32, W * 0.5, H * 0.48, Math.max(W, H) * 0.78);
      g.addColorStop(0, 'rgba(2, 4, 7, 0)');
      g.addColorStop(0.7, 'rgba(2, 4, 7, 0.34)');
      g.addColorStop(1, 'rgba(2, 4, 7, 0.78)');
      v.fillStyle = g;
      v.fillRect(0, 0, W, H);
    }

    function buildSprites() {
      mistSprite = document.createElement('canvas');
      mistSprite.width = 320;
      mistSprite.height = 160;
      const m = mistSprite.getContext('2d');
      const g = m.createRadialGradient(160, 80, 4, 160, 80, 150);
      g.addColorStop(0, 'rgba(120, 150, 168, 0.5)');
      g.addColorStop(0.5, 'rgba(80, 108, 126, 0.24)');
      g.addColorStop(1, 'rgba(40, 60, 76, 0)');
      m.save();
      m.translate(160, 80);
      m.scale(1, 0.44);
      m.translate(-160, -80);
      m.fillStyle = g;
      m.beginPath();
      m.arc(160, 80, 150, 0, Math.PI * 2);
      m.fill();
      m.restore();
    }

    function drawMist(t) {
      if (!mistSprite) return;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 4; i++) {
        const speed = 0.012 + i * 0.004;
        const u = ((t * speed + i * 0.27) % 1.3) - 0.15;
        const x = u * W;
        const y = H * (0.3 + i * 0.16) + Math.sin(t * 0.12 + i * 1.7) * H * 0.012;
        const w = W * (0.55 + i * 0.07);
        const h = w * 0.32;
        ctx.globalAlpha = 0.16 + (i % 2) * 0.06;
        ctx.drawImage(mistSprite, x - w / 2, y - h / 2, w, h);
      }
      ctx.restore();
    }

    function drawStarsTwinkle(t) {
      for (const s of twinkles) {
        const k = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
        const a = 0.12 + k * 0.5;
        const r = s.r * (1 + k);
        ctx.strokeStyle = `rgba(244, 224, 176, ${a})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(s.x - r, s.y);
        ctx.lineTo(s.x + r, s.y);
        ctx.moveTo(s.x, s.y - r);
        ctx.lineTo(s.x, s.y + r);
        ctx.stroke();
        ctx.fillStyle = `rgba(255, 250, 235, ${a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function beamStrip(cx, top, bottom, halfW, alphaTop, alphaMid, alphaBot, rgb) {
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const x0 = cx - halfW + (halfW * 2 * i) / steps;
        const x1 = cx - halfW + (halfW * 2 * (i + 1)) / steps;
        const u = (i + 0.5) / steps;
        const falloff = Math.pow(Math.sin(Math.PI * u), 1.6);
        const g = ctx.createLinearGradient(0, top, 0, bottom);
        g.addColorStop(0, `rgba(${rgb}, ${alphaTop * falloff})`);
        g.addColorStop(0.55, `rgba(${rgb}, ${alphaMid * falloff})`);
        g.addColorStop(1, `rgba(${rgb}, ${alphaBot * falloff})`);
        ctx.fillStyle = g;
        ctx.fillRect(x0, top, x1 - x0 + 0.6, bottom - top);
      }
    }

    function axisTop() { return H * 0.055; }
    function axisMouth() { return H * 0.918; }

    function drawAxisBack(t) {
      const top = axisTop();
      const mouthY = axisMouth();
      const cx = W * 0.5;
      const pulse = reduced ? 1 : 0.86 + Math.sin(t * 1.35) * 0.1;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      beamStrip(cx, top, mouthY, Math.max(70, W * 0.085), 0.08 * pulse, 0.13 * pulse, 0.24 * pulse, '88, 227, 168');
      beamStrip(cx, top, mouthY, Math.max(26, W * 0.03), 0.1 * pulse, 0.16 * pulse, 0.3 * pulse, '168, 255, 216');
      const core = ctx.createLinearGradient(0, top, 0, mouthY);
      core.addColorStop(0, 'rgba(244, 224, 176, 0)');
      core.addColorStop(0.25, 'rgba(244, 224, 176, 0.22)');
      core.addColorStop(0.7, 'rgba(168, 255, 216, 0.38)');
      core.addColorStop(1, `rgba(168, 255, 216, ${0.62 * pulse})`);
      ctx.fillStyle = core;
      ctx.fillRect(cx - 1.2, top, 2.4, mouthY - top);
      // 當前所擇之界的軸心光暈
      const ty = H * TONE[active].y;
      const radius = Math.max(120, W * 0.22);
      const gr = ctx.createRadialGradient(cx, ty, 0, cx, ty, radius);
      gr.addColorStop(0, toneRgba(active, 0.2 * pulse));
      gr.addColorStop(0.5, toneRgba(active, 0.06 * pulse));
      gr.addColorStop(1, toneRgba(active, 0));
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(cx, ty, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawCloudBand(y, t, alpha, scale) {
      if (!mistSprite) return;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 5; i++) {
        const w = W * (0.36 + i * 0.06) * scale;
        const h = w * 0.22;
        const drift = t * 0.008 * (i % 2 ? -1 : 1);
        const u = ((i * 0.23 + drift + 0.5) % 1.15) - 0.075;
        const x = u * W;
        ctx.globalAlpha = alpha * (0.5 + (i % 3) * 0.18);
        ctx.drawImage(mistSprite, x - w / 2, y - h / 2 + Math.sin(t * 0.4 + i) * 3, w, h);
      }
      ctx.restore();
    }

    function drawBolt(x, y, len, color, seed) {
      const rnd = seeded(seed);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.4;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      let px = x;
      let py = y;
      const seg = 5;
      for (let i = 0; i < seg; i++) {
        px += (rnd() - 0.5) * 22;
        py += len / seg;
        ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }

    function drawAstrolabe(x, y, r, t, k) {
      if (r <= 0) return;
      ctx.save();
      ctx.translate(x, y);
      // 外環（順時針）
      ctx.save();
      ctx.rotate(t * 0.2);
      ctx.strokeStyle = toneRgba('xianjie', 0.5 * k);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const len = i % 6 === 0 ? r * 0.16 : r * 0.07;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (r - len), Math.sin(a) * (r - len));
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.stroke();
      }
      ctx.restore();
      // 內環＋八輻（逆時針）
      ctx.save();
      ctx.rotate(-t * 0.32);
      ctx.strokeStyle = 'rgba(88, 227, 168, 0.42)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.28, Math.sin(a) * r * 0.28);
        ctx.lineTo(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68);
        ctx.stroke();
      }
      // 遊走星珠
      const oa = -t * 0.5;
      ctx.fillStyle = `rgba(244, 224, 176, ${0.85 * k})`;
      ctx.beginPath();
      ctx.arc(Math.cos(oa) * r * 0.86, Math.sin(oa) * r * 0.86, Math.max(1.6, r * 0.06), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // 中心星核
      const pg = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.3);
      pg.addColorStop(0, `rgba(244, 224, 176, ${0.9 * k})`);
      pg.addColorStop(0.45, `rgba(231, 209, 143, ${0.4 * k})`);
      pg.addColorStop(1, 'rgba(231, 209, 143, 0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 上：中土凌霄天庭
    function drawTierXian(t, cx) {
      const k = tierBoost('xianjie');
      const baseY = H * 0.292;
      const platformW = Math.min(W * 0.46, 520);
      const stepH = Math.max(4, H * 0.008);
      ctx.save();
      // 天穹澄光
      const haloR = Math.max(140, platformW * 0.6);
      const hg = ctx.createRadialGradient(cx, baseY - H * 0.035, 0, cx, baseY - H * 0.035, haloR);
      hg.addColorStop(0, `rgba(231, 209, 143, ${0.12 * k})`);
      hg.addColorStop(1, 'rgba(231, 209, 143, 0)');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(cx, baseY - H * 0.035, haloR, 0, Math.PI * 2);
      ctx.fill();
      // 背光天環
      ctx.strokeStyle = `rgba(231, 209, 143, ${0.26 * k})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, baseY - H * 0.055, platformW * 0.2, Math.PI * 1.06, Math.PI * 1.94);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, baseY - H * 0.055, platformW * 0.13, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      // 三層玉階
      for (let i = 0; i < 3; i++) {
        const w = platformW * (1 - i * 0.18);
        const y = baseY - i * stepH * 2.2;
        const fg = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
        fg.addColorStop(0, 'rgba(13, 18, 26, 0)');
        fg.addColorStop(0.2, 'rgba(16, 22, 30, 0.86)');
        fg.addColorStop(0.5, 'rgba(24, 30, 38, 0.92)');
        fg.addColorStop(0.8, 'rgba(16, 22, 30, 0.86)');
        fg.addColorStop(1, 'rgba(13, 18, 26, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.moveTo(cx - w / 2, y);
        ctx.lineTo(cx + w / 2, y);
        ctx.lineTo(cx + w / 2 - 10, y + stepH);
        ctx.lineTo(cx - w / 2 + 10, y + stepH);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = `rgba(231, 209, 143, ${0.42 * k})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx - w / 2 + 6, y);
        ctx.lineTo(cx + w / 2 - 6, y);
        ctx.stroke();
      }
      // 主殿
      const topY = baseY - stepH * 4.6;
      const hallW = platformW * 0.26;
      const hallH = Math.max(26, H * 0.045);
      ctx.fillStyle = 'rgba(11, 16, 23, 0.95)';
      ctx.fillRect(cx - hallW / 2, topY - hallH, hallW, hallH);
      const roof = (y, w, h) => {
        ctx.beginPath();
        ctx.moveTo(cx - w / 2 - 12, y);
        ctx.quadraticCurveTo(cx - w / 4, y - h * 0.25, cx - w * 0.16, y - h);
        ctx.lineTo(cx + w * 0.16, y - h);
        ctx.quadraticCurveTo(cx + w / 4, y - h * 0.25, cx + w / 2 + 12, y);
        ctx.closePath();
        ctx.fillStyle = 'rgba(10, 14, 20, 0.96)';
        ctx.fill();
        ctx.strokeStyle = `rgba(231, 209, 143, ${0.5 * k})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx - w / 2 - 12, y);
        ctx.quadraticCurveTo(cx - w / 4, y - h * 0.25, cx - w * 0.16, y - h);
        ctx.lineTo(cx + w * 0.16, y - h);
        ctx.quadraticCurveTo(cx + w / 4, y - h * 0.25, cx + w / 2 + 12, y);
        ctx.stroke();
      };
      roof(topY - hallH, hallW * 1.24, hallH * 0.62);
      roof(topY - hallH * 1.62, hallW * 0.86, hallH * 0.58);
      // 殿窗燈火
      for (let i = 0; i < 7; i++) {
        const wx = cx - hallW / 2 + hallW * (0.1 + i * 0.13);
        const flick = reduced ? 0.7 : 0.6 + 0.4 * Math.sin(t * 1.7 + i * 1.3);
        ctx.fillStyle = `rgba(244, 224, 176, ${0.55 * k * flick})`;
        ctx.fillRect(wx, topY - hallH * 0.62, Math.max(3, hallW * 0.045), Math.max(6, hallH * 0.26));
      }
      // 雙闕
      for (const dir of [-1, 1]) {
        const px = cx + dir * hallW * 0.94;
        ctx.fillStyle = 'rgba(12, 17, 24, 0.94)';
        ctx.fillRect(px - 7, topY - hallH * 0.86, 14, hallH * 0.86);
        ctx.beginPath();
        ctx.moveTo(px - 18, topY - hallH * 0.86);
        ctx.lineTo(px - 5, topY - hallH * 1.28);
        ctx.lineTo(px + 5, topY - hallH * 1.28);
        ctx.lineTo(px + 18, topY - hallH * 0.86);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = `rgba(231, 209, 143, ${0.4 * k})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px - 18, topY - hallH * 0.86);
        ctx.lineTo(px - 5, topY - hallH * 1.28);
        ctx.lineTo(px + 5, topY - hallH * 1.28);
        ctx.lineTo(px + 18, topY - hallH * 0.86);
        ctx.stroke();
      }
      ctx.restore();
      // 凌霄雲腰
      drawCloudBand(baseY + stepH * 2.2, t, 0.52 * (0.7 + 0.3 * k), 0.8);
      // 無常盟星盤（右）＋虛空小星盤（左）
      drawAstrolabe(W * 0.845, H * 0.17, Math.max(30, Math.min(84, W * 0.055)), t, k);
      drawAstrolabe(W * 0.15, H * 0.295, Math.max(18, Math.min(42, W * 0.028)), -t * 0.7, k * 0.7);
    }

    // 中：天淵城浮空巨城與雷雲
    function drawTierLing(t, cx) {
      const k = tierBoost('lingjie');
      const cloudY = H * 0.47;
      drawCloudBand(cloudY, t, 0.62 * (0.7 + 0.3 * k), 0.9);
      drawCloudBand(cloudY + H * 0.022, t + 4, 0.5 * (0.7 + 0.3 * k), 1.1);
      if (!reduced) {
        const cycA = t % 7.3;
        if (cycA < 0.36) {
          const fade = 1 - cycA / 0.36;
          drawBolt(cx + W * 0.29, cloudY + H * 0.02, H * 0.075, `rgba(220, 244, 255, ${fade * 0.75 * k})`, Math.floor(t / 7.3) * 31 + 7);
        }
        const cycB = (t + 3.6) % 9.1;
        if (cycB < 0.3) {
          const fade = 1 - cycB / 0.3;
          drawBolt(cx - W * 0.33, cloudY + H * 0.012, H * 0.06, `rgba(231, 209, 143, ${fade * 0.55 * k})`, Math.floor((t + 3.6) / 9.1) * 53 + 11);
        }
      }
      const cityY = H * 0.545;
      const cw = Math.min(W * 0.52, 600);
      const drop = Math.max(40, H * 0.085);
      ctx.save();
      // 浮空岩底
      const rockG = ctx.createLinearGradient(0, cityY, 0, cityY + drop);
      rockG.addColorStop(0, 'rgba(13, 19, 26, 0.96)');
      rockG.addColorStop(1, 'rgba(6, 10, 14, 0)');
      ctx.fillStyle = rockG;
      ctx.beginPath();
      ctx.moveTo(cx - cw * 0.46, cityY);
      ctx.lineTo(cx + cw * 0.46, cityY);
      const jag = [[0.36, 0.34], [0.28, 0.72], [0.2, 0.5], [0.12, 0.92], [0.02, 0.56], [-0.08, 1], [-0.17, 0.58], [-0.27, 0.78], [-0.36, 0.32], [-0.46, 0]];
      for (const [dx, dy] of jag) ctx.lineTo(cx + cw * dx, cityY + drop * dy);
      ctx.closePath();
      ctx.fill();
      // 垂落靈根
      ctx.strokeStyle = `rgba(99, 215, 196, ${0.26 * k})`;
      ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        const rx = cx - cw * 0.3 + cw * 0.12 * i;
        ctx.beginPath();
        ctx.moveTo(rx, cityY + drop * 0.3);
        ctx.quadraticCurveTo(rx + 6, cityY + drop * 0.62, rx - 3, cityY + drop * (0.78 + (i % 3) * 0.1));
        ctx.stroke();
      }
      // 城牆
      const wallH = Math.max(16, H * 0.024);
      ctx.fillStyle = 'rgba(10, 15, 22, 0.96)';
      ctx.fillRect(cx - cw * 0.42, cityY - wallH, cw * 0.84, wallH);
      ctx.strokeStyle = `rgba(99, 215, 196, ${0.55 * k})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - cw * 0.42, cityY - wallH);
      ctx.lineTo(cx + cw * 0.42, cityY - wallH);
      ctx.stroke();
      // 垛口
      for (let i = 0; i < 14; i++) {
        const bx = cx - cw * 0.4 + (cw * 0.8 * i) / 14;
        ctx.fillStyle = 'rgba(12, 18, 25, 0.96)';
        ctx.fillRect(bx, cityY - wallH - 4, cw * 0.026, 4);
      }
      // 三座城樓
      const tower = (tx, th, tw) => {
        ctx.fillStyle = 'rgba(9, 14, 20, 0.97)';
        ctx.fillRect(tx - tw / 2, cityY - wallH - th, tw, th);
        for (let i = 0; i < 4; i++) {
          const ty = cityY - wallH - th * (0.3 + i * 0.18);
          const ew = tw * (1.62 - i * 0.22);
          ctx.beginPath();
          ctx.moveTo(tx - ew / 2, ty);
          ctx.quadraticCurveTo(tx - ew * 0.24, ty - th * 0.04, tx - ew * 0.14, ty - th * 0.055);
          ctx.lineTo(tx + ew * 0.14, ty - th * 0.055);
          ctx.quadraticCurveTo(tx + ew * 0.24, ty - th * 0.04, tx + ew / 2, ty);
          ctx.closePath();
          ctx.fillStyle = 'rgba(11, 16, 23, 0.98)';
          ctx.fill();
          ctx.strokeStyle = `rgba(99, 215, 196, ${0.5 * k})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(tx - ew / 2, ty);
          ctx.quadraticCurveTo(tx - ew * 0.24, ty - th * 0.04, tx - ew * 0.14, ty - th * 0.055);
          ctx.lineTo(tx + ew * 0.14, ty - th * 0.055);
          ctx.quadraticCurveTo(tx + ew * 0.24, ty - th * 0.04, tx + ew / 2, ty);
          ctx.stroke();
        }
        ctx.strokeStyle = `rgba(244, 224, 176, ${0.6 * k})`;
        ctx.beginPath();
        ctx.moveTo(tx, cityY - wallH - th);
        ctx.lineTo(tx, cityY - wallH - th * 1.14);
        ctx.stroke();
      };
      tower(cx - cw * 0.27, Math.max(34, H * 0.052), cw * 0.075);
      tower(cx, Math.max(48, H * 0.074), cw * 0.095);
      tower(cx + cw * 0.27, Math.max(34, H * 0.052), cw * 0.075);
      // 城門與燈火
      ctx.fillStyle = 'rgba(4, 8, 12, 0.96)';
      ctx.beginPath();
      ctx.moveTo(cx - cw * 0.035, cityY);
      ctx.lineTo(cx - cw * 0.035, cityY - wallH * 0.58);
      ctx.quadraticCurveTo(cx, cityY - wallH * 0.98, cx + cw * 0.035, cityY - wallH * 0.58);
      ctx.lineTo(cx + cw * 0.035, cityY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = `rgba(244, 224, 176, ${0.5 * k})`;
      ctx.lineWidth = 1;
      ctx.stroke();
      const rnd = seeded(404);
      for (let i = 0; i < 16; i++) {
        const wx = cx - cw * 0.38 + rnd() * cw * 0.76;
        const wy = cityY - wallH * (0.35 + rnd() * 0.45);
        const flick = reduced ? 0.75 : 0.55 + 0.45 * Math.sin(t * 1.9 + i * 1.7);
        ctx.fillStyle = `rgba(244, 224, 176, ${0.6 * k * flick})`;
        ctx.fillRect(wx, wy, 2.2, 2.2);
      }
      // 伴生浮島
      for (const [sx, sy, sr] of [[-0.56, 0.035, 0.05], [0.58, 0.06, 0.036], [0.65, -0.015, 0.024]]) {
        const ix = cx + cw * sx;
        const iy = cityY + H * sy;
        const ir = cw * sr;
        ctx.fillStyle = 'rgba(11, 17, 23, 0.94)';
        ctx.beginPath();
        ctx.ellipse(ix, iy, ir, ir * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(99, 215, 196, ${0.4 * k})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(ix, iy, ir, ir * 0.34, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
      // 雲海腰帶
      drawCloudBand(cityY + drop * 0.52, t + 2, 0.42 * (0.6 + 0.4 * k), 1.15);
      ctx.restore();
    }

    function drawRidge(pts, y, amp, fillStyle, strokeStyle, lineWidth) {
      if (!pts || !pts.length) return;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let i = 0; i < pts.length; i++) {
        const x = pts[i].t * W;
        const py = y - pts[i].h * amp;
        if (i === 0) {
          ctx.lineTo(x, py);
        } else {
          const prev = pts[i - 1];
          const px = prev.t * W;
          const ppy = y - prev.h * amp;
          ctx.quadraticCurveTo((px + x) / 2, Math.min(ppy, py) - amp * 0.08, x, py);
        }
      }
      ctx.lineTo(W, y + amp * 2.4);
      ctx.lineTo(0, y + amp * 2.4);
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();
      if (strokeStyle) {
        ctx.beginPath();
        for (let i = 0; i < pts.length; i++) {
          const x = pts[i].t * W;
          const py = y - pts[i].h * amp;
          if (i === 0) {
            ctx.moveTo(x, py);
          } else {
            const prev = pts[i - 1];
            ctx.quadraticCurveTo((prev.t * W + x) / 2, Math.min(y - prev.h * amp, py) - amp * 0.08, x, py);
          }
        }
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth || 1;
        ctx.stroke();
      }
    }

    function drawIslet(x, baseY, w, pts, t, k, dir) {
      const h = w * 0.46;
      ctx.save();
      // 島身
      ctx.beginPath();
      ctx.moveTo(x - w / 2, baseY);
      for (let i = 0; i < pts.length; i++) {
        const px = x - w / 2 + pts[i].t * w;
        const py = baseY - pts[i].h * h;
        if (i === 0) {
          ctx.lineTo(px, py);
        } else {
          const prev = pts[i - 1];
          ctx.quadraticCurveTo((x - w / 2 + prev.t * w + px) / 2, Math.min(baseY - prev.h * h, py) - h * 0.08, px, py);
        }
      }
      ctx.lineTo(x + w / 2, baseY);
      ctx.closePath();
      ctx.fillStyle = 'rgba(5, 9, 13, 0.96)';
      ctx.fill();
      ctx.strokeStyle = toneRgba('renjie', 0.5 * k);
      ctx.lineWidth = 1;
      ctx.stroke();
      // 島上小亭
      const hallX = x + dir * w * 0.1;
      const hallH = Math.max(8, h * 0.42);
      const roofBase = baseY - h * 0.72;
      ctx.fillStyle = 'rgba(8, 12, 17, 0.98)';
      ctx.fillRect(hallX - hallH * 0.3, roofBase - hallH, hallH * 0.6, hallH);
      ctx.beginPath();
      ctx.moveTo(hallX - hallH * 0.72, roofBase - hallH);
      ctx.lineTo(hallX, roofBase - hallH * 1.6);
      ctx.lineTo(hallX + hallH * 0.72, roofBase - hallH);
      ctx.closePath();
      ctx.fill();
      const glow = reduced ? 0.75 : 0.6 + 0.4 * Math.sin(t * 1.8 + x);
      ctx.fillStyle = `rgba(244, 224, 176, ${0.75 * k * glow})`;
      ctx.fillRect(hallX - hallH * 0.12, roofBase - hallH * 0.68, hallH * 0.24, hallH * 0.3);
      // 海面倒影
      for (let i = 0; i < 3; i++) {
        const ry = baseY + 6 + i * 6;
        const wob = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(t * 1.3 + i * 1.9 + x);
        ctx.strokeStyle = `rgba(226, 176, 114, ${(0.14 + wob * 0.16) * k})`;
        ctx.beginPath();
        ctx.moveTo(x - w * 0.24 + i * 6, ry);
        ctx.lineTo(x + w * 0.24 - i * 6, ry);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 下：天南群峰與亂星海孤島
    function drawTierRen(t, cx) {
      const k = tierBoost('renjie');
      const ridgeY = H * 0.8;
      drawRidge(ridgeFar, ridgeY - H * 0.012, H * 0.07, 'rgba(8, 13, 19, 0.86)', toneRgba('renjie', 0.22 * k), 1);
      drawRidge(ridgeNear, ridgeY + H * 0.012, H * 0.09, 'rgba(4, 8, 12, 0.95)', toneRgba('renjie', 0.5 * k), 1.2);
      // 亂星海
      const seaY = H * 0.862;
      const sg = ctx.createLinearGradient(0, seaY, 0, H);
      sg.addColorStop(0, 'rgba(10, 24, 28, 0.86)');
      sg.addColorStop(0.4, 'rgba(5, 14, 17, 0.94)');
      sg.addColorStop(1, 'rgba(2, 6, 8, 0.98)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, seaY, W, H - seaY);
      ctx.strokeStyle = toneRgba('renjie', 0.35 * k);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, seaY + 0.5);
      ctx.lineTo(W, seaY + 0.5);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const yy = seaY + ((i + 1) / 13) * (H - seaY);
        const wob = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(t * 0.9 + i * 1.4);
        const x0 = W * (0.06 + ((i * 0.37) % 0.8));
        const len = W * (0.05 + ((i * 0.13) % 0.1));
        ctx.strokeStyle = `rgba(168, 255, 216, ${(0.06 + wob * 0.12) * k})`;
        ctx.beginPath();
        ctx.moveTo(x0, yy);
        ctx.lineTo(x0 + len, yy);
        ctx.stroke();
      }
      drawIslet(W * 0.14, seaY, Math.min(90, W * 0.085), islandA, t, k, 1);
      drawIslet(W * 0.87, seaY + H * 0.006, Math.min(64, W * 0.06), islandB, t, k, -1);
    }

    function drawAxisFront(t, cx) {
      const top = axisTop();
      const mouthY = axisMouth();
      // 三界靈環
      for (const r of REALMS) {
        const key = r.key;
        const y = H * TONE[key].y + (key === 'renjie' ? -H * 0.036 : H * 0.012);
        const on = active === key;
        const rx = Math.max(46, Math.min(W * 0.105, 150));
        const pulse = reduced ? 1 : 1 + Math.sin(t * 1.5 + rx) * 0.03;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = toneRgba(key, on ? 0.72 : 0.22);
        ctx.lineWidth = on ? 1.8 : 1;
        ctx.beginPath();
        ctx.ellipse(cx, y, rx * pulse, Math.max(7, rx * 0.16), 0, 0, Math.PI * 2);
        ctx.stroke();
        if (on) {
          ctx.strokeStyle = toneRgba(key, 0.26);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(cx, y, rx * 1.24, Math.max(10, rx * 0.2), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
      // 飛昇光粒
      if (!reduced) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const span = mouthY - top;
        const tierY = H * TONE[active].y;
        for (const p of motes) {
          const prog = (p.phase + t * p.speed) % 1;
          const py = mouthY - prog * span;
          const px = cx + p.off * W * 0.028 * (1 - prog * 0.45) + Math.sin(t * 1.8 + p.sway) * 5;
          const nearActive = Math.abs(py - tierY) < H * 0.1;
          const alpha = Math.sin(Math.PI * prog) * (p.gold ? 0.8 : 0.65) * (nearActive ? 1 : 0.62);
          const col = p.gold ? '244, 224, 176' : '168, 255, 216';
          ctx.fillStyle = `rgba(${col}, ${alpha})`;
          ctx.beginPath();
          ctx.arc(px, py, p.size * (nearActive ? 1.25 : 1), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      // 沿軸向上的引導箭紋
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(168, 255, 216, 0.4)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 3; i++) {
        const ph = reduced ? 0.5 : (t * 0.16 + i / 3) % 1;
        const ay = mouthY - H * 0.06 - ph * (mouthY - top) * 0.84;
        ctx.globalAlpha = Math.sin(Math.PI * ph) * 0.55;
        ctx.beginPath();
        ctx.moveTo(cx - 6, ay + 6);
        ctx.lineTo(cx, ay);
        ctx.lineTo(cx + 6, ay + 6);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawBottle(t, cx) {
      const baseY = H * 0.962;
      const s = Math.max(0.82, Math.min(1.25, W / 1100));
      const bw = 30 * s;
      const bh = 54 * s;
      const mouthY = baseY - bh;
      ctx.save();
      // 瓶口翠光
      const glow = ctx.createRadialGradient(cx, mouthY, 0, cx, mouthY, 110 * s);
      glow.addColorStop(0, 'rgba(88, 227, 168, 0.42)');
      glow.addColorStop(0.4, 'rgba(88, 227, 168, 0.14)');
      glow.addColorStop(1, 'rgba(88, 227, 168, 0)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, mouthY, 110 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      // 瓶身（掌天瓶）
      ctx.beginPath();
      ctx.moveTo(cx - bw * 0.16, mouthY);
      ctx.lineTo(cx - bw * 0.13, mouthY + bh * 0.2);
      ctx.bezierCurveTo(cx - bw * 0.56, mouthY + bh * 0.34, cx - bw * 0.5, baseY - bh * 0.04, cx, baseY);
      ctx.bezierCurveTo(cx + bw * 0.5, baseY - bh * 0.04, cx + bw * 0.56, mouthY + bh * 0.34, cx + bw * 0.13, mouthY + bh * 0.2);
      ctx.lineTo(cx + bw * 0.16, mouthY);
      ctx.closePath();
      const bodyG = ctx.createLinearGradient(cx - bw * 0.5, 0, cx + bw * 0.5, 0);
      bodyG.addColorStop(0, 'rgba(6, 20, 17, 0.94)');
      bodyG.addColorStop(0.45, 'rgba(18, 52, 42, 0.96)');
      bodyG.addColorStop(0.62, 'rgba(88, 227, 168, 0.42)');
      bodyG.addColorStop(1, 'rgba(6, 16, 14, 0.94)');
      ctx.fillStyle = bodyG;
      ctx.fill();
      ctx.strokeStyle = 'rgba(168, 255, 216, 0.78)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      // 瓶口
      ctx.fillStyle = 'rgba(8, 26, 22, 0.96)';
      ctx.fillRect(cx - bw * 0.22, mouthY - bh * 0.06, bw * 0.44, bh * 0.075);
      ctx.strokeStyle = 'rgba(244, 224, 176, 0.75)';
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - bw * 0.22, mouthY - bh * 0.06, bw * 0.44, bh * 0.075);
      // 瓶內靈液
      const shimmer = reduced ? 0.55 : 0.5 + Math.sin(t * 0.9) * 0.08;
      ctx.beginPath();
      ctx.ellipse(cx, baseY - bh * 0.16, bw * 0.28, bh * 0.075, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(168, 255, 216, ${shimmer})`;
      ctx.fill();
      // 瓶身銘紋
      ctx.strokeStyle = 'rgba(244, 224, 176, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, baseY - bh * 0.38, bw * 0.16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    function draw(time) {
      if (!ready) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      if (skyLayer) ctx.drawImage(skyLayer, 0, 0, W, H);
      const cx = W * 0.5;
      const t = reduced ? 0 : time;
      drawMist(t);
      drawAxisBack(t);
      drawStarsTwinkle(t);
      drawTierXian(t, cx);
      drawTierLing(t, cx);
      drawTierRen(t, cx);
      drawAxisFront(t, cx);
      drawBottle(t, cx);
      if (vignetteLayer) {
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.drawImage(vignetteLayer, 0, 0, W, H);
      }
    }

    function resize() {
      const rect = host.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width || window.innerWidth || 1024));
      const h = Math.max(420, Math.round(rect.height || window.innerHeight || 768));
      const nextDpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
      if (ready && w === W && h === H && nextDpr === dpr) return;
      W = w;
      H = h;
      dpr = nextDpr;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      buildGeometry();
      buildStatic();
      buildVignette();
      buildSprites();
      ready = true;
      draw(reduced ? 0 : clock);
    }

    function tick(now) {
      if (!running) return;
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      clock += dt;
      if (!reduced) draw(clock);
    }

    function start() {
      if (running) return;
      running = true;
      if (reduced) {
        draw(0);
        return;
      }
      last = 0;
      raf = requestAnimationFrame(tick);
    }

    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }

    let resizeRaf = 0;
    function queueResize() {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        resize();
      });
    }
    window.addEventListener('resize', queueResize);
    if (window.ResizeObserver) {
      try { new ResizeObserver(queueResize).observe(host); } catch { /* 忽略 */ }
    }
    if (reduceMQ) {
      const onMotion = () => {
        reduced = !!reduceMQ.matches;
        stop();
        start();
        if (reduced) draw(0);
      };
      if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', onMotion);
      else if (reduceMQ.addListener) reduceMQ.addListener(onMotion);
    }

    return {
      resize,
      start,
      stop,
      setActive(key) {
        if (!TONE[key]) return;
        active = key;
        if (reduced && ready) draw(0);
      },
    };
  }

  // ============================================================
  // 啟動
  // ============================================================
  function init() {
    cacheEls();
    lockGame();
    renderContinue();
    bindAccount();
    bindCards();
    bindIdentity();
    bindSaveTools();
    syncRootRow();
    sky = createSky(document.getElementById('sky-canvas'), stage);
    selectRealm('renjie');
    paintGift(false);
    sky.resize();
    sky.start();
    window.FANREN_LOGIN = { sky, stage }; // 圖形版用自己的開場畫取代這塊畫布
    requestAnimationFrame(() => {
      try {
        const first = els.banner && !els.banner.hidden && els.continueList
          ? els.continueList.querySelector('.continue-go')
          : null;
        const target = first || document.getElementById('hero-start');
        if (target) target.focus({ preventScroll: true });
      } catch { /* 舊瀏覽器不支援 preventScroll */ }
    });
  }

  init();
})();
