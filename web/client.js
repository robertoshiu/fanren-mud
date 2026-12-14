// 網頁客戶端：伺服器版走 WebSocket；單機版由 local.js 提供 window.FSS_LOCAL。支援手機與平板。
(() => {
  const $ = (s) => document.querySelector(s);
  const out = $('#out');
  const input = $('#cmd');
  const side = $('#side');
  const scrim = $('#scrim');
  const pop = $('#pop');
  const MAX_NODES = 3000;
  const TOKENS = /(\{(?:RED|HIR|GRN|HIG|YEL|HIY|BLU|HIB|MAG|HIM|CYN|HIC|WHT|HIW|NOR)\}|\{LINK=[^{}]*\}|\{\/LINK\})/;
  const history = [];
  let hIndex = 0;
  let transport = null;
  let passwordMode = false;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const store = {
    get(k) {
      try {
        return localStorage.getItem(`fss-mud:ui:${k}`);
      } catch {
        return null;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(`fss-mud:ui:${k}`, v);
      } catch {}
    },
  };

  // {HIR}紅字{NOR}、{LINK=look boar|npc}野豬{/LINK} → HTML
  function markup(text) {
    const parts = String(text).split(TOKENS);
    let html = '';
    let color = false;
    let inLink = false;
    for (const p of parts) {
      if (!p) continue;
      if (p.startsWith('{LINK=')) {
        const [cmd, kind = 'dir'] = p.slice(6, -1).split('|');
        html += `<a class="cmd" role="button" tabindex="0" data-cmd="${esc(cmd)}" data-kind="${esc(kind)}">`;
        inLink = true;
      } else if (p === '{/LINK}') {
        if (inLink) html += '</a>';
        inLink = false;
      } else if (/^\{[A-Z]{3}\}$/.test(p)) {
        if (inLink) continue;
        if (color) html += '</span>';
        color = p !== '{NOR}';
        if (color) html += `<span class="c-${p.slice(1, -1)}">`;
      } else html += esc(p);
    }
    if (inLink) html += '</a>';
    if (color) html += '</span>';
    return html;
  }

  const nearBottom = () => out.scrollHeight - out.scrollTop - out.clientHeight < 80;
  const toBottom = () => {
    out.scrollTop = out.scrollHeight;
  };

  function print(text, cls) {
    const stick = nearBottom();
    const span = document.createElement('span');
    if (cls) span.className = cls;
    span.innerHTML = markup(text);
    out.appendChild(span);
    while (out.childNodes.length > MAX_NODES) out.removeChild(out.firstChild);
    if (stick) toBottom();
  }

  function pct(cur, max) {
    return `${max > 0 ? Math.max(0, Math.min(100, (cur / max) * 100)) : 0}%`;
  }

  function setStat(k, cur, max) {
    const el = document.querySelector(`.stat[data-k="${k}"]`);
    if (!el) return;
    el.querySelector('.fill').style.width = pct(cur, max);
    el.querySelector('.num').textContent = `${cur}/${max}`;
  }

  function onVitals(d) {
    $('#who-name').textContent = d.name || '—';
    $('#who-realm').textContent = `${d.realm || ''}${d.fighting ? '・戰鬥中' : ''}`;
    setStat('hp', d.hp, d.maxHp);
    setStat('jing', d.jing, d.maxJing);
    setStat('neili', d.neili, d.maxNeili);
    setStat('food', d.food, d.maxFood);
    setStat('water', d.water, d.maxWater);
    document.querySelector('.stat.mech').hidden = !d.mech;
    if (d.mech) setStat('mech', d.mech.hp, d.mech.maxHp);
    const mini = document.querySelectorAll('.mini-bar');
    const vals = [[d.hp, d.maxHp, '氣血'], [d.jing, d.maxJing, '精神'], [d.neili, d.maxNeili, '內力']];
    vals.forEach(([c, m, n], i) => {
      mini[i].querySelector('.fill').style.width = pct(c, m);
      mini[i].querySelector('span').textContent = `${n} ${c}/${m}`;
    });
    mini[3].hidden = !d.mech;
    if (d.mech) {
      mini[3].querySelector('.fill').style.width = pct(d.mech.hp, d.mech.maxHp);
      mini[3].querySelector('span').textContent = `MH ${d.mech.hp}`;
    }
    onFoe(d);
    $('#exp').textContent = Number(d.exp || 0).toLocaleString();
    $('#pot').textContent = d.pot ?? 0;
    $('#gold').textContent = d.gold ?? 0;
  }

  // 戰鬥中：顯示敵人血條，快捷列換成戰鬥指令與可用的絕招
  let lastPerforms = '';
  function onFoe(d) {
    const t = d.target;
    $('#foe').hidden = !t;
    if (t) {
      const pctv = Math.max(0, Math.round((t.hp / Math.max(1, t.maxHp)) * 100));
      const tag = t.rank === 'boss' ? '《首領》' : t.rank === 'elite' ? '《菁英》' : '';
      $('#foe-name').innerHTML = `${esc(tag + t.name)}${t.charging ? ` <span class="warn">⚠ 蓄力：${esc(t.charging)}</span>` : ''}`;
      $('#foe-fill').style.width = `${pctv}%`;
      $('#foe-pct').textContent = `${pctv}%`;
    }
    const fighting = !!d.fighting;
    $('#combat-chips').hidden = !fighting;
    $('#chips').hidden = fighting;
    if (!fighting) return;
    const key = JSON.stringify(d.performs || []);
    if (key === lastPerforms) return;
    lastPerforms = key;
    $('#perform-chips').innerHTML = (d.performs || []).map((p) =>
      `<button type="button" data-pf="${esc(p.key)}" class="${p.wait || !p.ok ? 'cd' : ''}">${esc(p.name)}${p.wait ? ` ${p.wait}s` : ''}</button>`).join('');
  }
  $('#perform-chips').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-pf]');
    if (b) send(`perform ${b.dataset.pf}`);
  });

  function onRoom(d) {
    $('#room-name').textContent = d.name || '—';
    $('#room-zone').textContent = d.zone || '';
    const exits = new Set(d.exits || []);
    document.querySelectorAll('[data-dir]').forEach((b) => {
      b.disabled = !exits.has(b.dataset.dir);
    });
  }

  function onMessage(m) {
    if (m.t === 'out') print(m.text);
    else if (m.t === 'vitals') onVitals(m.d);
    else if (m.t === 'room') onRoom(m.d);
    else if (m.t === 'echo') {
      passwordMode = !m.on;
      input.type = passwordMode ? 'password' : 'text';
    }
  }

  function setConn(on, text) {
    $('#conn').classList.toggle('on', on);
    $('#conn-text').textContent = text;
    $('#conn').title = text;
  }

  function send(text) {
    if (!transport) return connect();
    if (passwordMode) print('\n');
    else print(`${text}\n`, 'echo');
    transport.send(text);
    toBottom();
  }

  // 依輸出區寬度估算一行能放幾個半形字，回報給伺服器（小地圖會跟著縮放）
  function reportCols() {
    const probe = document.createElement('span');
    probe.textContent = 'MMMMMMMMMM';
    probe.style.visibility = 'hidden';
    out.appendChild(probe);
    const cw = probe.getBoundingClientRect().width / 10 || 8;
    probe.remove();
    const style = getComputedStyle(out);
    const inner = out.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const cols = Math.max(20, Math.floor(inner / cw));
    transport?.resize?.(cols);
  }

  function connectWs() {
    const proto = location.protocol === 'https:' ? 'wss' : 'ws';
    const ws = new WebSocket(`${proto}://${location.host}/ws`);
    setConn(false, '連線中…');
    ws.onopen = () => {
      setConn(true, '已連線');
      reportCols();
    };
    ws.onmessage = (e) => {
      try {
        onMessage(JSON.parse(e.data));
      } catch {
        print(String(e.data));
      }
    };
    ws.onclose = () => {
      setConn(false, '連線中斷');
      print('\n{HIR}── 與伺服器的連線中斷了。按送出重新連線。──{NOR}\n');
      transport = null;
    };
    transport = {
      send: (t) => ws.readyState === 1 && ws.send(JSON.stringify({ t: 'cmd', text: t })),
      resize: (cols) => ws.readyState === 1 && ws.send(JSON.stringify({ t: 'naws', cols })),
    };
  }

  function connect() {
    if (window.FSS_LOCAL) {
      transport = window.FSS_LOCAL.connect(onMessage);
      setConn(true, '單機模式');
      reportCols();
    } else connectWs();
  }

  // ---------- 面板（手機上從下方拉起）----------
  const isPhone = () => window.matchMedia('(max-width: 639px)').matches;
  function setPanel(open) {
    side.classList.toggle('open', open);
    scrim.hidden = !open;
    document.querySelectorAll('.panel-btn').forEach((b) => b.setAttribute('aria-expanded', String(open)));
  }
  document.querySelectorAll('.panel-btn').forEach((b) => b.addEventListener('click', () => setPanel(!side.classList.contains('open'))));
  scrim.addEventListener('click', () => setPanel(false));

  // ---------- 點選人物、物品時的動作選單 ----------
  const ACTIONS = {
    npc: (k) => [['看', `look ${k}`], ['打聽…', `ask ${k} about `, true], ['估量', `consider ${k}`], ['切磋', `fight ${k}`], ['殺', `kill ${k}`], ['拜師', `bai ${k}`], ['學…', `learn ${k} `, true], ['武功', `skills ${k}`]],
    player: (k) => [['看', `look ${k}`], ['私聊…', `tell ${k} `, true], ['切磋', `fight ${k}`], ['結拜', `swear ${k}`]],
    item: (k) => [['看', `look ${k}`], ['撿起', `get ${k}`]],
    corpse: (k) => [['看', `look ${k}`], ['拿全部', `get all from ${k}`]],
  };

  function closePop() {
    pop.hidden = true;
  }

  function openPop(anchor, title, actions) {
    pop.innerHTML = `<div class="pop-title">${esc(title)}</div>` + actions.map(([label, cmd, fill], i) => `<button type="button" data-i="${i}">${esc(label)}</button>`).join('');
    pop.hidden = false;
    pop.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      const [, cmd, fill] = actions[Number(b.dataset.i)];
      closePop();
      if (fill) {
        input.value = cmd;
        input.focus();
      } else send(cmd);
    }));
    const r = anchor.getBoundingClientRect();
    const pr = pop.getBoundingClientRect();
    const x = Math.max(8, Math.min(window.innerWidth - pr.width - 8, r.left));
    let y = r.bottom + 6;
    if (y + pr.height > window.innerHeight - 8) y = Math.max(8, r.top - pr.height - 6);
    pop.style.left = `${x}px`;
    pop.style.top = `${y}px`;
    pop.querySelector('button')?.focus({ preventScroll: true });
  }

  function activateLink(a) {
    const cmd = a.dataset.cmd;
    const kind = a.dataset.kind;
    if (kind === 'dir' || !ACTIONS[kind]) return send(cmd);
    const key = cmd.replace(/^look\s+/, '');
    openPop(a, a.textContent, ACTIONS[kind](key));
  }

  out.addEventListener('click', (e) => {
    const a = e.target.closest('a.cmd');
    if (a) {
      e.preventDefault();
      return activateLink(a);
    }
    if (!window.getSelection().toString() && !isPhone()) input.focus();
  });
  out.addEventListener('keydown', (e) => {
    const a = e.target.closest?.('a.cmd');
    if (a && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      activateLink(a);
    }
  });
  document.addEventListener('pointerdown', (e) => {
    if (!pop.hidden && !pop.contains(e.target) && !e.target.closest('a.cmd')) closePop();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closePop();
      setPanel(false);
    }
  });

  // ---------- 輸入 ----------
  $('#form').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value;
    input.value = '';
    if (!transport) return connect();
    if (text && !passwordMode) {
      if (history[history.length - 1] !== text) history.push(text);
      if (history.length > 200) history.shift();
    }
    hIndex = history.length;
    send(text);
  });

  const NUMPAD = { Numpad8: 'n', Numpad2: 's', Numpad4: 'w', Numpad6: 'e', Numpad7: 'nw', Numpad9: 'ne', Numpad1: 'sw', Numpad3: 'se', NumpadAdd: 'd', NumpadSubtract: 'u', Numpad5: 'look' };
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && !passwordMode) {
      if (hIndex > 0) input.value = history[--hIndex];
      e.preventDefault();
    } else if (e.key === 'ArrowDown' && !passwordMode) {
      hIndex = Math.min(history.length, hIndex + 1);
      input.value = history[hIndex] ?? '';
      e.preventDefault();
    } else if (NUMPAD[e.code] && input.value === '') {
      e.preventDefault();
      send(NUMPAD[e.code]);
    }
  });

  // 按鈕：data-dir 走路、data-cmd 直接送出、data-fill 填進輸入框
  document.querySelectorAll('[data-dir]').forEach((b) => b.addEventListener('click', () => {
    send(b.dataset.dir);
    if (isPhone()) setPanel(false);
  }));
  document.querySelectorAll('[data-cmd]').forEach((b) => b.addEventListener('click', () => {
    send(b.dataset.cmd);
    if (isPhone()) setPanel(false);
  }));
  document.querySelectorAll('[data-fill]').forEach((b) => b.addEventListener('click', () => {
    input.value = b.dataset.fill;
    input.focus();
  }));

  // ---------- 字體大小 ----------
  let fs = Number(store.get('fs')) || 0;
  function applyFont() {
    if (fs) document.documentElement.style.setProperty('--fs', `${fs}px`);
    reportCols();
  }
  function bumpFont(d) {
    const cur = fs || parseFloat(getComputedStyle(out).fontSize) || 15;
    fs = Math.max(11, Math.min(22, cur + d));
    store.set('fs', String(fs));
    applyFont();
  }
  $('#font-up').addEventListener('click', () => bumpFont(1));
  $('#font-down').addEventListener('click', () => bumpFont(-1));

  // ---------- 視窗與虛擬鍵盤 ----------
  // iOS 的虛擬鍵盤不會縮小版面，改用 visualViewport 的高度，讓輸入框始終在鍵盤上方
  const vv = window.visualViewport;
  function fitViewport() {
    const stick = nearBottom();
    if (vv) document.body.style.setProperty('--app-h', `${Math.round(vv.height)}px`);
    if (vv && vv.offsetTop) window.scrollTo(0, 0);
    if (stick) toBottom();
  }
  if (vv) {
    vv.addEventListener('resize', fitViewport);
    vv.addEventListener('scroll', fitViewport);
  }
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      reportCols();
      if (!isPhone()) setPanel(false);
    }, 200);
  });
  input.addEventListener('focus', () => setTimeout(toBottom, 300));

  onRoom({ exits: [] });
  applyFont();
  fitViewport();
  connect();
  if (!isPhone()) input.focus();
})();
