// 網頁客戶端：伺服器版走 WebSocket；單機版由 local.js 提供 window.FSS_LOCAL。
(() => {
  const $ = (s) => document.querySelector(s);
  const out = $('#out');
  const input = $('#cmd');
  const MAX_NODES = 3000;
  const COLORS = /\{(RED|HIR|GRN|HIG|YEL|HIY|BLU|HIB|MAG|HIM|CYN|HIC|WHT|HIW|NOR)\}/;
  const history = [];
  let hIndex = 0;
  let transport = null;
  let passwordMode = false;

  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  // {HIR}紅字{NOR} → <span class="c-HIR">紅字</span>
  function markup(text) {
    const parts = String(text).split(COLORS);
    let html = '';
    let open = false;
    for (let i = 0; i < parts.length; i++) {
      if (i % 2 === 0) html += esc(parts[i]);
      else {
        if (open) html += '</span>';
        open = parts[i] !== 'NOR';
        if (open) html += `<span class="c-${parts[i]}">`;
      }
    }
    if (open) html += '</span>';
    return html;
  }

  function print(text, cls) {
    const nearBottom = out.scrollHeight - out.scrollTop - out.clientHeight < 80;
    const span = document.createElement('span');
    if (cls) span.className = cls;
    span.innerHTML = markup(text);
    out.appendChild(span);
    while (out.childNodes.length > MAX_NODES) out.removeChild(out.firstChild);
    if (nearBottom) out.scrollTop = out.scrollHeight;
  }

  function setStat(k, cur, max) {
    const el = document.querySelector(`.stat[data-k="${k}"]`);
    if (!el) return;
    el.querySelector('.fill').style.width = `${max > 0 ? Math.max(0, Math.min(100, (cur / max) * 100)) : 0}%`;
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
    const mech = document.querySelector('.stat.mech');
    mech.hidden = !d.mech;
    if (d.mech) setStat('mech', d.mech.hp, d.mech.maxHp);
    $('#exp').textContent = Number(d.exp || 0).toLocaleString();
    $('#pot').textContent = d.pot ?? 0;
    $('#gold').textContent = d.gold ?? 0;
  }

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
  }

  function send(text) {
    if (!transport) return;
    if (passwordMode) print('\n');
    else print(`${text}\n`, 'echo');
    transport.send(text);
  }

  function connectWs() {
    const proto = location.protocol === 'https:' ? 'wss' : 'ws';
    const ws = new WebSocket(`${proto}://${location.host}/ws`);
    setConn(false, '連線中…');
    ws.onopen = () => setConn(true, '已連線');
    ws.onmessage = (e) => {
      try {
        onMessage(JSON.parse(e.data));
      } catch {
        print(String(e.data));
      }
    };
    ws.onclose = () => {
      setConn(false, '連線中斷');
      print('\n{HIR}── 與伺服器的連線中斷了。按 Enter 重新連線。──{NOR}\n');
      transport = null;
    };
    transport = { send: (t) => ws.readyState === 1 && ws.send(JSON.stringify({ t: 'cmd', text: t })) };
  }

  function connect() {
    if (window.FSS_LOCAL) {
      transport = window.FSS_LOCAL.connect(onMessage);
      setConn(true, '單機模式');
    } else connectWs();
  }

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

  document.querySelectorAll('[data-dir]').forEach((b) => b.addEventListener('click', () => {
    send(b.dataset.dir);
    input.focus();
  }));
  document.querySelectorAll('[data-cmd]').forEach((b) => b.addEventListener('click', () => {
    send(b.dataset.cmd);
    input.focus();
  }));
  out.addEventListener('click', () => {
    if (!window.getSelection().toString()) input.focus();
  });

  onRoom({ exits: [] });
  connect();
  input.focus();
})();
