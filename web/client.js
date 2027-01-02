// 網頁客戶端：伺服器版走 WebSocket；單機版由 local.js 提供 window.FSS_LOCAL。支援手機與平板。
// 側欄（手機上是從下方拉起的面板）有背包、武功、任務、商店、地圖分頁；資料格式見 docs/client-protocol.md。
(() => {
  const $ = (s) => document.querySelector(s);
  const out = $('#out');
  const input = $('#cmd');
  const side = $('#side');
  const scrim = $('#scrim');
  const pop = $('#pop');
  const feed = $('#side-feed');
  const svg = $('#map-svg');
  // 輸出區分頁：每頁約 80 行，最多保留 30 頁（約 2400 行）；畫面外的頁面用 content-visibility 跳過排版
  const PAGE_LINES = 80;
  const MAX_PAGES = 30;
  const TOKENS = /(\{(?:RED|HIR|GRN|HIG|YEL|HIY|BLU|HIB|MAG|HIM|CYN|HIC|WHT|HIW|NOR)\}|\{LINK=[^{}]*\}|\{\/LINK\})/;
  const STRIP = /\{(?:[A-Z]{3}|LINK=[^{}]*|\/LINK)\}/g;
  // 手機或很矮的螢幕：狀態變成一個分頁（與 client.css 的同名媒體查詢一致）
  const STATUS_TAB_QUERY = '(max-width: 639px), (max-height: 560px)';
  const history = [];
  let hIndex = 0;
  let transport = null;
  let passwordMode = false;

  // 伺服器推來的面板資料；ready 表示已經登入（收到 vitals／room 之後才送隱藏請求）
  const S = { ready: false, vitals: null, roomId: null, inv: null, skills: null, quest: null, sects: null, pocket: null, fabao: null, partner: null, puppet: null, cultivate: null, wuchang: null, shop: null, feed: [], sr: false };
  // 收到資料但分頁沒在畫面上：先記著，切過去時再畫（戰鬥中每回合都有新資料，平板上重建隱藏分頁很浪費）
  const dirty = new Set();

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const arr = (v) => (Array.isArray(v) ? v : []);
  const fmt = (n) => (Number(n) || 0).toLocaleString();
  // 共享後端 legacy 貨幣由後端決定；純靈界單機版（FANREN_LOCAL）全部顯示靈石。
  const LEGACY_CURRENCY = ['星', '團', '幣'].join('');
  const CURRENCY = (typeof window !== 'undefined' && window.FANREN_LOCAL) ? '靈石' : LEGACY_CURRENCY;
  const num = (n) => Math.round((Number(n) || 0) * 10) / 10;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const isPhone = () => window.matchMedia('(max-width: 639px)').matches;
  const statusIsTab = () => window.matchMedia(STATUS_TAB_QUERY).matches;
  const UI_NS = window.FSS_LOCAL?.prefix || 'fss-mud:';
  const store = {
    get(k) {
      try {
        return localStorage.getItem(`${UI_NS}ui:${k}`);
      } catch {
        return null;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(`${UI_NS}ui:${k}`, v);
      } catch {}
    },
  };

  // 建 DOM 的小工具。子節點的字串一律變成文字節點、屬性一律用 setAttribute，伺服器來的文字不會被當成 HTML。
  function setProps(el, props) {
    if (!props) return;
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (typeof v === 'function') el.addEventListener(k.replace(/^on/, ''), v);
      else el.setAttribute(k, v === true ? '' : String(v));
    }
  }
  function addKids(el, kids) {
    for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c instanceof Node ? c : String(c));
    return el;
  }
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    setProps(el, props);
    return addKids(el, kids);
  }
  function sv(tag, props, ...kids) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    setProps(el, props);
    return addKids(el, kids);
  }
  const empty = (text) => h('p', { class: 'empty' }, text);

  // 靠空白或框線對齊的行（表格、小地圖）用等寬字；其餘敘事用書卷體
  const TABULAR = /[^\s　] {2,}[^\s]|[\u2500-\u259F]|^[\s\-=+|*_.#]+$|^\s*\[[^\]]*\]\s*$|^ {6,}\S/;
  const ROOM_TITLE = /^\{HIC\}([^{}]+)\{NOR\}(.*?) - $/;

  // {HIR}紅字{NOR}、{LINK=look boar|npc}野豬{/LINK} → HTML
  function markup(text) {
    let html = '';
    let color = ''; // 顏色可以跨行
    // 一則訊息裡有好幾行表格時整則用等寬字，免得一行一種字體
    const tabular = (l) => TABULAR.test(l.replace(STRIP, '').trimEnd());
    const table = String(text).split('\n').filter(tabular).length >= 3;
    String(text).split('\n').forEach((raw, i) => {
      if (i) html += '\n';
      if (!raw) return;
      const title = raw.match(ROOM_TITLE);
      const line = title ? `${title[1]}{NOR}${title[2]}` : raw;
      const cls = title ? 'rt' : table || tabular(line) ? 'mono' : '';
      if (cls) html += `<span class="${cls}">`;
      if (color) html += `<span class="c-${color}">`;
      let inLink = false;
      for (const p of line.split(TOKENS)) {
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
          color = p === '{NOR}' ? '' : p.slice(1, -1);
          if (color) html += `<span class="c-${color}">`;
        } else html += esc(p);
      }
      if (inLink) html += '</a>';
      if (color) html += '</span>';
      if (cls) html += '</span>';
    });
    return html;
  }

  const nearBottom = () => out.scrollHeight - out.scrollTop - out.clientHeight < 80;
  const toBottom = () => {
    out.scrollTop = out.scrollHeight;
  };

  // 同一個畫格裡收到的訊息合併成一次 DOM 寫入與一次捲動。
  // Safari 每次讀 scrollHeight 都會強制重新排版，逐則寫入在戰鬥洗版時會卡頓。
  let page = null;
  let pageLines = 0;
  let endedNewline = true;
  let pending = [];
  let flushQueued = false;
  let wantBottom = false;

  function print(text, cls) {
    pending.push([String(text), cls || '']);
    // 分頁在背景很久（rAF 暫停）時，只留最後一段，反正舊的也會被分頁上限丟掉
    if (pending.length > 4000) pending.splice(0, pending.length - 3000);
    if (!flushQueued) {
      flushQueued = true;
      requestAnimationFrame(flush);
      // 背景分頁暫停 rAF 時也要寫出去（例如切到別的 App 再回來）
      setTimeout(flush, 150);
    }
    if (cls !== 'echo') {
      feedPush(text);
      announce(text);
    }
  }

  // U-13：朗讀只限重要訊息（螢幕閱讀器模式下整個輸出區改為逐段朗讀）。
  const IMPORTANT = /⚠|▶|突破|完成】|敕　封|你倒下|還陽|神魂|快見底|不足以|失敗/;
  function announce(text) {
    const live = document.getElementById('sr-live');
    if (!live || S.sr) return;
    const lines = String(text).replace(STRIP, '').split('\n').filter((l) => IMPORTANT.test(l));
    if (lines.length) live.textContent = lines.join('　');
  }

  function newPage() {
    // 最新的兩頁一直完整排版；更舊的才交給 content-visibility 跳過（它們已經排過一次，高度會被記住）
    const older = out.children[out.children.length - 2];
    if (older) older.classList.add('old');
    page = document.createElement('div');
    page.className = 'page';
    out.appendChild(page);
    pageLines = 0;
    while (out.children.length > MAX_PAGES) out.removeChild(out.firstElementChild);
  }

  function flush() {
    if (!flushQueued) return;
    flushQueued = false;
    if (!pending.length) return;
    const stick = wantBottom || nearBottom();
    wantBottom = false;
    const batch = pending;
    pending = [];
    let span = null;
    let spanCls = null;
    for (const [text, cls] of batch) {
      // 只在上一則以換行結束時換頁，版面才會和連續輸出一模一樣
      if (!page || (pageLines >= PAGE_LINES && endedNewline)) {
        newPage();
        span = null;
      }
      if (!span || spanCls !== cls) {
        span = document.createElement('span');
        if (cls) span.className = cls;
        spanCls = cls;
        page.appendChild(span);
      }
      span.insertAdjacentHTML('beforeend', markup(text));
      for (let i = text.indexOf('\n'); i >= 0; i = text.indexOf('\n', i + 1)) pageLines++;
      if (text) endedNewline = text.endsWith('\n');
    }
    if (stick) {
      toBottom();
      // 下一個畫格再貼底一次：頁面高度在那時才會定案
      requestAnimationFrame(() => {
        if (out.scrollHeight - out.scrollTop - out.clientHeight < 600) toBottom();
      });
    }
  }

  // 手機面板蓋住輸出區時，把最新的幾行回應顯示在分頁列下方，連續操作也看得到結果
  // 桌機：在右側面板按了按鈕後的一秒內，把結果的頭幾行浮在面板底部，眼睛不必來回找。
  let feedLines = [];
  let feedTimer = 0;
  let panelActAt = -Infinity;
  function feedPush(text) {
    const phone = isPhone();
    if (phone ? !side.classList.contains('open') : performance.now() - panelActAt > 1000) return;
    const lines = String(text).replace(STRIP, '').split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return;
    feedLines = phone ? feedLines.concat(lines).slice(-3) : feedLines.concat(lines).slice(0, 3);
    feed.textContent = feedLines.join('\n');
    feed.hidden = false;
    clearTimeout(feedTimer);
    feedTimer = setTimeout(() => {
      feed.hidden = true;
      feedLines = [];
    }, phone ? 8000 : 5000);
  }
  side.addEventListener('click', (e) => {
    if (isPhone() || !e.target.closest('.tp:not(.tp-map) button')) return;
    panelActAt = performance.now();
    feedLines = [];
    feed.hidden = true;
  }, true);

  const ratio = (cur, max) => (max > 0 ? Math.max(0, Math.min(1, cur / max)) : 0);
  // 血條用 transform 縮放（只需要合成，不必重新排版）；數值沒變就不寫，免得 Safari 重算版面
  function setFill(el, cur, max) {
    if (!el) return;
    const v = `scaleX(${ratio(Number(cur) || 0, Number(max) || 0).toFixed(3)})`;
    if (el.style.transform !== v) el.style.transform = v;
  }
  function setText(el, text) {
    if (el && el.textContent !== text) el.textContent = text;
  }

  const statEls = new Map();
  function setStat(k, cur, max) {
    if (!statEls.has(k)) {
      const el = document.querySelector(`.stat[data-k="${k}"]`);
      statEls.set(k, el && { box: el, fill: el.querySelector('.fill'), num: el.querySelector('.num') });
    }
    const e = statEls.get(k);
    if (!e) return;
    setFill(e.fill, cur, max);
    setText(e.num, `${cur}/${max}`);
    e.box.classList.toggle('low', max > 0 && cur < max * 0.25);
  }

  // 面板裡的進度條；有 label 時是給螢幕閱讀器的 progressbar，沒有時純裝飾
  function bar(cur, max, cls, label) {
    const c = Number(cur) || 0;
    const m = Number(max) || 0;
    const fill = h('i', { class: `fill ${cls}` });
    setFill(fill, c, m);
    const attrs = label
      ? { class: 'track', role: 'progressbar', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': m, 'aria-valuenow': Math.min(c, m) }
      : { class: 'track', 'aria-hidden': 'true' };
    return h('div', attrs, fill);
  }

  // 狀態區名字下方列出全部稱號：佩戴中的排最前並高亮，點選即佩戴；再點一次佩戴中的則卸下。
  let titleSig = '';
  function renderTitleChips(d) {
    const box = $('#who-titles');
    if (!box) return;
    const list = arr(d.titles);
    const sig = `${d.title || ''}|${list.join('|')}`;
    if (sig === titleSig) return;
    titleSig = sig;
    box.hidden = list.length === 0;
    const ordered = d.title && list.includes(d.title) ? [d.title, ...list.filter((t) => t !== d.title)] : list;
    box.replaceChildren(...ordered.map((t) => {
      const worn = t === d.title;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `title-chip${worn ? ' worn' : ''}`;
      b.textContent = t;
      b.setAttribute('aria-pressed', String(worn));
      b.title = worn ? `佩戴中：${t}（點一下卸下）` : `點一下佩戴「${t}」`;
      b.addEventListener('click', () => send(worn ? 'title none' : `title ${t}`));
      return b;
    }));
  }

  function onVitals(d) {
    const wasFighting = !!S.vitals?.fighting;
    const oldGold = S.vitals?.gold;
    const oldPower = S.vitals?.power;
    S.vitals = d;
    // 實力變了，地圖上的危險框也要重畫
    if (oldPower !== undefined && d.power !== oldPower && M.data) paint('map');
    const whoNameEl = $('#who-name');
    setText(whoNameEl, d.title ? `【${d.title}】${d.name || '—'}` : (d.name || '—'));
    if (whoNameEl) whoNameEl.title = arr(d.titles).length ? `已獲稱號：${arr(d.titles).join('、')}（點此開啟稱號匣）` : (d.title || '');
    renderTitleChips(d);
    setText($('#lv'), String(d.power ?? '—'));
    setText($('#who-realm'), `${d.realm || ''}${d.fighting ? '・戰鬥中' : ''}`);
    setStat('hp', d.hp, d.maxHp);
    setStat('jing', d.jing, d.maxJing);
    setStat('neili', d.neili, d.maxNeili);
    setStat('food', d.food, d.maxFood);
    setStat('water', d.water, d.maxWater);
    // G-03 修為進度（單機版）：鎖頂時提示需破境
    const cult = document.querySelector('.stat.cult');
    if (cult) {
      cult.hidden = d.cultivation == null;
      if (d.cultivation != null) {
        setStat('cult', d.cultivation, 100);
        setText(cult.querySelector('.num'), d.atCap ? '需破境' : `${d.cultivation}%`);
      }
    }
    const armorStat = document.querySelector('.stat.mech');
    if (armorStat) {
      armorStat.hidden = !d.mech;
      if (d.mech) setStat('mech', d.mech.hp, d.mech.maxHp);
    }
    const mini = document.querySelectorAll('.mini-bar');
    const vals = [[d.hp, d.maxHp, '氣血'], [d.jing, d.maxJing, '精神'], [d.neili, d.maxNeili, '內力']];
    vals.forEach(([c, m, n], i) => {
      setFill(mini[i].querySelector('.fill'), c, m);
      setText(mini[i].querySelector('span'), `${n} ${c}/${m}`);
    });
    const mhMini = mini[3] && mini[3].classList.contains('mh') ? mini[3] : null;
    if (mhMini) {
      if (mhMini.hidden !== !d.mech) mhMini.hidden = !d.mech;
      if (d.mech) {
        setFill(mhMini.querySelector('.fill'), d.mech.hp, d.mech.maxHp);
        setText(mhMini.querySelector('span'), `${'M' + 'H'} ${d.mech.hp}`);
      }
    }
    // 純靈界 HUD：體修境界＋法體共鳴％（progressbar 寬度＝共鳴比例，75% 以上雙修共鳴啟動）
    if ($('#body-tier') || $('#mini-body')) {
      const b = d.body;
      if (b) {
        const pct = Math.max(0, Math.min(100, Math.round((Number(b.ratio) || 0) * 100)));
        const tier = `L${b.tiLevel ?? 1}${b.stage ? `・${b.stage}` : ''}`;
        setText($('#body-tier'), tier);
        setText($('#body-resonance'), `法體共鳴 ${pct}%${b.resonance ? '・共鳴中' : ''}`);
        setFill($('#body-fill'), pct, 100);
        setFill($('#mini-body-fill'), pct, 100);
        const res = $('#body-resonance');
        if (res) res.setAttribute('aria-label', `法體共鳴 ${pct}%${b.resonance ? '，已啟動' : ''}`);
        setText($('#mini-body'), `體修 ${tier}・法體共鳴 ${pct}%${b.schoolName ? `・${b.schoolName}` : ''}`);
      } else {
        setText($('#body-tier'), '—');
        setText($('#body-resonance'), '法體共鳴 0%');
        setText($('#mini-body'), '體修 —・法體共鳴 0%');
      }
    }
    onFoe(d);
    setText($('#exp'), Number(d.exp || 0).toLocaleString());
    setText($('#pot'), String(d.pot ?? 0));
    setText($('#gold'), String(d.gold ?? 0));
    // 進出戰鬥會改變絕招能不能按；錢變了要重算商店買不買得起
    if (!!d.fighting !== wasFighting && S.skills) paint('skills');
    if (d.gold !== oldGold && S.shop) paint('shop');
  }

  // 戰鬥中：顯示敵人血條，快捷列換成戰鬥指令與可用的絕招。
  // 門派絕招太多時，依「招式類別」分頁：戰鬥快捷列與武功面板都用同一組類別頁籤。
  const PERF_CAT_ORDER = ['sword', 'blade', 'whip', 'staff', 'spells', 'unarmed', 'body', 'fabao', 'puppet', 'force', 'dodge', 'parry'];
  const PERF_CAT_NAMES = { sword: '劍法', blade: '刀法', whip: '鞭法', staff: '杖法', spells: '術法', unarmed: '拳腳', body: '體修', fabao: '法寶', puppet: '傀儡', force: '內功', dodge: '輕功', parry: '招架', pilot: '駕駛', literate: '讀書' };
  const perfCatLabel = (c) => PERF_CAT_NAMES[c] || String(c);
  const perfCatOf = (p) => p?.cat || String(p?.key || '').split('.')[0] || 'other';
  const perfCategories = (performs) => {
    const cats = [];
    for (const p of arr(performs)) {
      const c = perfCatOf(p);
      if (!cats.includes(c)) cats.push(c);
    }
    return cats.sort((a, b) => {
      const ia = PERF_CAT_ORDER.indexOf(a);
      const ib = PERF_CAT_ORDER.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
  };
  const sortPerformsReadyFirst = (list) => [...list].sort((a, b) => {
    const wa = Number(a.wait) || 0;
    const wb = Number(b.wait) || 0;
    const ra = wa > 0 ? 2 : a.ok === false ? 1 : 0;
    const rb = wb > 0 ? 2 : b.ok === false ? 1 : 0;
    if (ra !== rb) return ra - rb;
    if (wa !== wb) return wa - wb;
    return String(a.name || '').localeCompare(String(b.name || ''));
  });
  let lastPerforms = '';
  let lastPerformData = [];
  let performCat = '';
  let skillPerfCat = '';
  let performCollapsed = false;

  function syncPerformToggle() {
    const box = $('#combat-chips');
    const btn = $('#perform-toggle');
    if (box) box.classList.toggle('collapsed', performCollapsed);
    if (btn) {
      btn.setAttribute('aria-expanded', String(!performCollapsed));
      btn.textContent = performCollapsed ? '展開' : '收合';
    }
  }

  function renderCombatPerforms() {
    const performs = lastPerformData;
    const cats = perfCategories(performs);
    if (!cats.includes(performCat)) performCat = cats[0] || '';
    const key = `${performCat}|${performCollapsed}|${JSON.stringify(performs)}`;
    if (key === lastPerforms) return;
    lastPerforms = key;
    $('#perform-tabs').innerHTML = cats.map((c) => {
      const n = performs.filter((p) => perfCatOf(p) === c).length;
      return `<button type="button" role="tab" aria-selected="${c === performCat}" data-pcat="${esc(c)}" class="${c === performCat ? 'on' : ''}">${esc(perfCatLabel(c))} <span class="cnt">${n}</span></button>`;
    }).join('');
    const shown = sortPerformsReadyFirst(performs.filter((p) => perfCatOf(p) === performCat));
    $('#perform-chips').innerHTML = shown.map((p) => {
      const wait = Number(p.wait) || 0;
      const rounds = wait > 0 ? Math.max(1, Math.ceil(wait / 2)) : 0;
      const cd = wait > 0 || p.ok === false;
      const tip = wait > 0 ? `冷卻中：約 ${rounds} 回合（${wait} 秒）` : p.ok === false ? '條件不足（內力不足）' : `耗內力 ${p.cost ?? 0}`;
      return `<button type="button" data-pf="${esc(p.key)}" title="${esc(tip)}" class="${cd ? 'cd' : 'ready'}">${esc(p.name)}${wait > 0 ? ` (${rounds}回)` : ''}</button>`;
    }).join('');
    const toggle = $('#perform-toggle');
    if (toggle) toggle.hidden = !shown.length;
    syncPerformToggle();
  }

  function onFoe(d) {
    const t = d.target;
    $('#foe').hidden = !t;
    if (t) {
      const pctv = Math.max(0, Math.round((t.hp / Math.max(1, t.maxHp)) * 100));
      const tag = t.rank === 'boss' ? '《首領》' : t.rank === 'elite' ? '《菁英》' : '';
      const html = `${esc(tag + t.name)}${t.charging ? ` <span class="warn"><span aria-hidden="true">⚠</span> 蓄力：${esc(t.charging)}</span>` : ''}`;
      const fn = $('#foe-name');
      if (fn.dataset.h !== html) {
        fn.innerHTML = html;
        fn.dataset.h = html;
      }
      setFill($('#foe-fill'), pctv, 100);
      setText($('#foe-pct'), `${pctv}%`);
    }
    const fighting = !!d.fighting;
    $('#combat-chips').hidden = !fighting;
    $('#chips').hidden = fighting;
    if (!fighting) {
      lastPerforms = '';
      lastPerformData = [];
      return;
    }
    lastPerformData = arr(d.performs);
    renderCombatPerforms();
  }
  $('#perform-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-pcat]');
    if (!b) return;
    performCat = b.dataset.pcat;
    performCollapsed = false;
    lastPerforms = '';
    renderCombatPerforms();
  });
  $('#perform-toggle')?.addEventListener('click', () => {
    performCollapsed = !performCollapsed;
    syncPerformToggle();
  });
  $('#perform-chips').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-pf]');
    if (b) send(`perform ${b.dataset.pf}`);
  });

  // v129：底部快捷指令列依當前位面（room.zone 前綴）切換人界／靈界／仙界按鈕組；未入界維持預設（靈界組）。
  function setQuickPlane(zone) {
    const chips = document.querySelector('#chips');
    if (!chips) return;
    const z = String(zone || '');
    const plane = z.startsWith('w-renjie-') ? 'renjie' : z.startsWith('w-xianjie-') ? 'xianjie' : z.startsWith('w-lingjie-') ? 'lingjie' : '';
    if (plane) chips.dataset.plane = plane;
    const want = plane || 'lingjie';
    chips.querySelectorAll('[data-plane]').forEach((b) => { b.hidden = b.dataset.plane !== want; });
  }

  // U-09：伺服器告訴我們本房能做什麼、哪些固定按鈕現在用不到。
  function setQuickContext(quick) {
    const chips = document.querySelector('#chips');
    const box = document.getElementById('ctx-chips');
    if (!chips) return;
    const hide = new Set(quick?.hide || []);
    const plane = chips.dataset.plane || 'lingjie';
    chips.querySelectorAll('[data-plane][data-cmd]').forEach((b) => { b.hidden = b.dataset.plane !== plane || hide.has(b.dataset.cmd); });
    if (!box) return;
    box.replaceChildren(...arr(quick?.add).map((a) => h('button', {
      type: 'button', class: 'ctx', onclick: () => { if (a.tab) return openTab(a.tab); send(a.cmd); if (isPhone()) setPanel(false); },
    }, a.label)));
  }

  function onRoom(d) {
    $('#room-name').textContent = d.name || '—';
    $('#room-zone').textContent = d.zone || '';
    const rnEl = $('#room-name');
    if (rnEl) { if (d.safe) rnEl.dataset.safe = '1'; else delete rnEl.dataset.safe; }
    setQuickPlane(d.area || d.zone);
    setQuickContext(d.quick);
    const exits = new Set(d.exits || []);
    const danger = d.danger || {};
    document.querySelectorAll('[data-dir]').forEach((b) => {
      b.disabled = !exits.has(b.dataset.dir);
      // 出口通往危險區域：紅＝遠比你強、會主動追殺；橘＝比你強一些
      const lv = exits.has(b.dataset.dir) ? danger[b.dataset.dir] : null;
      b.classList.toggle('deadly', lv === 'deadly');
      b.classList.toggle('risky', lv === 'risky');
      b.title = lv === 'deadly' ? '危險：那裡的敵人遠比你強，會主動追殺' : lv === 'risky' ? '小心：那裡的敵人比你強一些' : '';
    });
    // v131 UAT-06：方向鍵下方跨區傳送／渡口按鈕；顯示目的地名稱＋危險紅橘框，離開傳送房自動清空並隱藏。
    const pbox = $('#portal-btns');
    if (pbox) {
      const plist = [...(Array.isArray(d.portals) ? d.portals : []), ...(Array.isArray(d.gates) ? d.gates : [])];
      pbox.hidden = plist.length === 0;
      pbox.replaceChildren(...plist.map((po) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `portal-btn${po.danger === 'deadly' ? ' deadly' : po.danger === 'risky' ? ' risky' : ''}`;
        btn.dataset.cmd = po.cmd || `portal ${po.to}`;
        btn.dataset.to = po.to;
        btn.textContent = `傳送：${po.name || po.to}${po.zoneName ? `（${po.zoneName}）` : ''}`;
        btn.title = po.danger === 'deadly' ? '危險：那裡的敵人遠比你強，會主動追殺' : po.danger === 'risky' ? '小心：那裡的敵人比你強一些' : `前往${po.name || po.to}`;
        btn.addEventListener('click', () => { send(btn.dataset.cmd); if (isPhone()) setPanel(false); });
        return btn;
      }));
    }
    const cbox = $('#companion-btns');
    if (cbox) {
      const clist = Array.isArray(d.companions) ? d.companions : [];
      cbox.hidden = clist.length === 0;
      cbox.replaceChildren(...clist.map((cp) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `companion-btn ${cp.kind === 'partner' ? 'is-partner' : 'is-puppet'}`;
        btn.dataset.cmd = cp.cmd || `look ${cp.id}`;
        btn.textContent = cp.title ? `【${cp.title}】${cp.label}` : cp.label;
        btn.title = `點擊查看${cp.name}詳情與裝備`;
        btn.addEventListener('click', () => {
          send(btn.dataset.cmd);
          const tab = cp.kind === 'partner' ? 'partner' : 'puppet';
          if (tabBtn(tab)) openTab(tab);
        });
        return btn;
      }));
    }
    const id = d.id != null ? String(d.id) : null;
    if (id !== S.roomId) {
      S.roomId = id;
      mapOnMove();
    }
  }

  // 剛登入：補要一次目前分頁的資料
  function markReady() {
    if (S.ready) return;
    S.ready = true;
    if (DATA_TABS.has(curTab) && panelVisible()) requestData(curTab);
  }

  function onData(t, d) {
    if (t === 'vitals') {
      markReady();
      onVitals(d);
    } else if (t === 'room') {
      markReady();
      onRoom(d);
    } else if (t === 'feed') {
      if (d?.text) {
        S.feed.push({ text: String(d.text), at: Number(d.at) || Date.now() });
        if (S.feed.length > FEED_MAX) S.feed.splice(0, S.feed.length - FEED_MAX);
        paint('feed');
      }
    } else if (t === 'inv') {
      markReady();
      S.inv = d || null;
      bulkDone();
      paint('inv');
      if (S.shop) paint('shop');
    } else if (t === 'skills') {
      markReady();
      S.skills = d || null;
      paint('skills');
    } else if (t === 'quest') {
      markReady();
      S.quest = d || null;
      paint('quest');
    } else if (t === 'sects') {
      markReady();
      S.sects = d || null;
      paint('sects');
    } else if (t === 'pocket') {
      markReady();
      S.pocket = d || null;
      paint('pocket');
    } else if (t === 'fabao') {
      markReady();
      S.fabao = d || null;
      paint('fabao');
    } else if (t === 'partner') {
      markReady();
      S.partner = d || null;
      paint('partner');
    } else if (t === 'puppet') {
      markReady();
      S.puppet = d || null;
      paint('puppet');
    } else if (t === 'cultivate') {
      markReady();
      S.cultivate = d || null;
      paint('cultivate');
    } else if (t === 'wuchang') {
      markReady();
      S.wuchang = d || null;
      paint('wuchang');
    } else if (t === 'shop') onShop(d || null);
    else if (t === 'map') {
      markReady();
      setMap(d || null);
    } else if (t === 'mode') onMode(d || {});
    else if (t === 'tablock') onTabLock(d || {});
    else if (t === 'save') onSaveState(d || {});
    else if (extraTabs[t]) {
      S[`x-${t}`] = d;
      paint(t);
    }
  }

  // ---------- 單一分頁鎖 ----------
  function onTabLock(d) {
    let box = $('#tablock');
    if (d.state === 'owner') return box?.remove();
    if (!box) {
      box = h('div', { id: 'tablock', class: 'tablock', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'tablock-title' });
      document.body.append(box);
    }
    const busy = d.state === 'busy';
    const btn = h('button', { type: 'button', class: 'tablock-btn' }, busy ? '在這個分頁接手' : '重新整理本頁接手');
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      if (busy) await window.FSS_LOCAL?.takeover?.();
      else window.location.reload();
    });
    box.replaceChildren(h('div', { class: 'tablock-card' },
      h('h2', { id: 'tablock-title' }, busy ? '已在另一分頁進行' : '已由另一分頁接手'),
      h('p', null, busy
        ? '同一瀏覽器只能有一個分頁寫入存檔。接手後，原本的分頁會先存檔再轉為唯讀。'
        : '本分頁已停止，不會再寫入存檔。'),
      btn));
    btn.focus();
  }

  // ---------- 存檔失敗常駐警示 ----------
  function onSaveState(d) {
    let box = $('#save-alert');
    if (d.ok) return box?.remove();
    if (!box) {
      box = h('div', { id: 'save-alert', class: 'save-alert', role: 'alert' });
      document.body.append(box);
    }
    const btn = h('button', { type: 'button' }, '匯出存檔');
    btn.addEventListener('click', () => window.FSS_LOCAL?.downloadSaveFile?.().catch((e) => alert(`匯出存檔失敗：${e?.message || e}`)));
    box.replaceChildren(h('span', null, d.error || '存檔失敗'), btn);
  }

  function onMessage(m) {
    if (!m) return;
    if (m.t === 'out') return print(m.text);
    if (m.t === 'echo') {
      passwordMode = !m.on;
      input.type = passwordMode ? 'password' : 'text';
      return;
    }
    // 面板畫壞了也不要影響文字輸出
    try {
      onData(m.t, m.d);
      for (const fn of listeners) fn(m.t, m.d);
    } catch (err) {
      console.error('[fss-mud] 處理資料失敗', m.t, err);
    }
  }

  // ---------- 擴充介面（圖形版用）：收資料、加分頁、送指令 ----------
  const listeners = [];
  const extraTabs = {};
  window.FANREN_CLIENT = {
    h, send, act, activate: (el) => activateLink(el), openTab: (t) => openTab(t), requestData: (t) => requestData(t),
    onData: (fn) => listeners.push(fn),
    // render(資料) 回傳節點陣列；資料由世界的 extraPanels 提供。
    // after：排在哪個常用分頁之後（省略則收在「更多」）；常用分頁在 gate(id, true) 之前仍收在「更多」。
    addTab({ id, label, render, after }) {
      const main = after && tabBtn(after);
      const b = h('button', { type: 'button', role: 'tab', class: `tab ${main ? 'tab-late' : 'tab-extra'}`, id: `tab-${id}`, 'data-tab': id, 'aria-controls': `tp-${id}`, 'aria-selected': 'false' }, label);
      if (main) main.after(b); else $('#tab-feed').before(b);
      $('#tp-feed').before(h('section', { class: 'tp', id: `tp-${id}`, role: 'tabpanel', 'aria-labelledby': `tab-${id}`, hidden: true }));
      if (main) TABS.splice(TABS.indexOf(after) + 1, 0, id); else TABS.push(id);
      DATA_TABS.add(id);
      extraTabs[id] = render;
      if (savedTab === id) { curTab = id; lastDataTab = id; dirty.add(id); }
      applyTabs();
      if (S.ready) paintDirty();
    },
    gate(id, open) {
      const b = tabBtn(id);
      if (!b || b.classList.contains('unlocked') === !!open) return;
      b.classList.toggle('unlocked', !!open);
      syncMore();
    },
    // 分頁上的小紅點；text 說明原因（空字串＝取消）
    badge(id, text) {
      const b = tabBtn(id);
      if (!b || (b.dataset.note || '') === text) return;
      b.dataset.note = text;
      b.classList.toggle('has-note', !!text);
      b.title = text;
      if (text) b.setAttribute('aria-label', `${b.textContent.trim()}（${text}）`); else b.removeAttribute('aria-label');
      syncMore();
    },
    repaint: (t) => paint(t),
    quiet: (cmd) => sendQuiet(cmd),
    get vitals() { return S.vitals; },
    ui: { bar, empty, fmt, store, fold: (...a) => fold(...a), confirmBtn: (...a) => confirmBtn(...a), toast: (...a) => toast(...a) },
    // 在輸出區上方放一塊畫面
    mount: (el) => out.before(el),
    // 在輸出區最後接一個節點（排在目前所有文字之後）
    append(node) {
      flush();
      if (!page) newPage();
      page.appendChild(node);
    },
    fill(text) {
      input.value = text;
      if (isPhone()) setPanel(false);
      input.focus();
    },
    print, toBottom, nearBottom,
    // 地圖外觀：null 為原本的平面圖；介面見下方「圖形地圖」的 skin
    mapSkin(s) {
      skin = s;
      M.fitPending = true;
      if (!M.data) return;
      mapRender();
      mapFit();
    },
  };

  function setConn(on, text) {
    $('#conn').classList.toggle('on', on);
    $('#conn-text').textContent = text;
    $('#conn').title = text;
  }

  // 一般送出：指令會印在輸出區，讓玩家知道發生了什麼
  function send(text) {
    if (!transport) return connect();
    if (passwordMode) print('\n');
    else print(`${text}\n`, 'echo');
    transport.send(text);
    wantBottom = true;
  }

  // 隱藏請求（例如 ui inv）：不印出來；還沒登入或正在輸入密碼時不送，免得被當成名字或密碼
  function sendQuiet(text) {
    if (!transport || !S.ready || passwordMode) return false;
    transport.send(text);
    return true;
  }
  // 同一個分頁短時間內只要一次（例如拉起面板後又點了同一個分頁）
  let lastReq = '';
  let lastReqAt = 0;
  function requestData(t) {
    const now = Date.now();
    if (t === lastReq && now - lastReqAt < 800) return false;
    if (!sendQuiet(`ui ${t}`)) return false;
    lastReq = t;
    lastReqAt = now;
    return true;
  }

  // 面板按鈕送出的動作：照常印出；走路類（travel）在手機上順便收起面板
  function act(cmd, walk) {
    send(cmd);
    if (walk && isPhone()) setPanel(false);
  }

  // 依輸出區寬度估算一行能放幾個半形字，回報給伺服器（小地圖會跟著縮放）
  function reportCols() {
    const probe = document.createElement('span');
    probe.textContent = 'MMMMMMMMMM';
    probe.className = 'mono';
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
      let m;
      try {
        m = JSON.parse(e.data);
      } catch {
        return print(String(e.data));
      }
      onMessage(m);
    };
    ws.onclose = () => {
      setConn(false, '連線中斷');
      print('\n{HIR}── 與伺服器的連線中斷了。按送出重新連線。──{NOR}\n');
      transport = null;
      S.ready = false;
    };
    transport = {
      send: (t) => ws.readyState === 1 && ws.send(JSON.stringify({ t: 'cmd', text: t })),
      resize: (cols) => ws.readyState === 1 && ws.send(JSON.stringify({ t: 'naws', cols })),
    };
  }

  function connect() {
    S.ready = false;
    if (window.FSS_LOCAL) {
      transport = window.FSS_LOCAL.connect(onMessage);
      setConn(true, '單機模式');
      reportCols();
    } else connectWs();
  }

  // ---------- 面板（手機上從下方拉起）----------
  const panelVisible = () => !isPhone() || side.classList.contains('open');
  function setPanel(open) {
    const was = side.classList.contains('open');
    side.classList.toggle('open', open);
    scrim.hidden = !open;
    document.querySelectorAll('.panel-btn').forEach((b) => b.setAttribute('aria-expanded', String(open)));
    if (!open) {
      feed.hidden = true;
      feedLines = [];
    }
    if (open && !was) paintDirty();
    if (open && !was && curTab === 'map') requestAnimationFrame(mapFit);
  }
  document.querySelectorAll('.panel-btn').forEach((b) => b.addEventListener('click', () => {
    const open = !side.classList.contains('open');
    setPanel(open);
    if (open && DATA_TABS.has(curTab)) requestData(curTab);
  }));
  scrim.addEventListener('click', () => setPanel(false));
  $('#side-close').addEventListener('click', () => setPanel(false));
  const layoutEl = document.querySelector('.layout');
  const sideWidthBtn = document.getElementById('side-width-toggle');
  if (layoutEl && sideWidthBtn) {
    const applySideWidth = (wide) => {
      layoutEl.classList.toggle('side-wide', !!wide);
      sideWidthBtn.textContent = wide ? '縮窄' : '加寬';
      sideWidthBtn.setAttribute('aria-pressed', String(!!wide));
    };
    let isWide = store.get('sidewide') === '1';
    applySideWidth(isWide);
    sideWidthBtn.addEventListener('click', () => {
      isWide = !isWide;
      store.set('sidewide', isWide ? '1' : '0');
      applySideWidth(isWide);
      reportCols();
      if (curTab === 'map') requestAnimationFrame(mapFit);
    });
  }
  // 狀態區可精簡成兩列，把高度讓給下面的分頁（桌機與平板）。
  const statusBtn = document.getElementById('status-fold');
  if (statusBtn) {
    const apply = (slim) => {
      $('#tp-status').classList.toggle('slim', slim);
      statusBtn.textContent = slim ? '展開 ▾' : '精簡 ▴';
      statusBtn.setAttribute('aria-expanded', String(!slim));
    };
    apply(store.get('statusslim') === '1');
    statusBtn.addEventListener('click', () => {
      const slim = !$('#tp-status').classList.contains('slim');
      store.set('statusslim', slim ? '1' : '0');
      apply(slim);
      if (curTab === 'map') requestAnimationFrame(mapFit);
    });
  }
  // 內容區各自捲動，捲動事件要用擷取階段接。
  side.addEventListener('scroll', () => {
    if (!pop.hidden) closePop();
  }, { passive: true, capture: true });

  // U-04：手機頂欄的「⋯」選單。
  const menuBtn = document.getElementById('menu-btn');
  const menu = document.getElementById('tools-menu');
  if (menuBtn && menu) {
    const setMenu = (open) => {
      menu.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    };
    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setMenu(!menu.classList.contains('open'));
    });
    document.addEventListener('click', (e) => { if (menu.classList.contains('open') && !menu.contains(e.target)) setMenu(false); });
    menu.addEventListener('click', (e) => { if (e.target.closest('button')) setMenu(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  }

  // ---------- 分頁 ----------
  const ALL_TABS = ['status', 'inv', 'skills', 'quest', 'sects', 'map', 'cultivate', 'shop', 'pocket', 'partner', 'fabao', 'puppet', 'wuchang', 'feed'];
  const tabBtn = (t) => document.getElementById(`tab-${t}`);
  const tabPanel = (t) => document.getElementById(`tp-${t}`);
  const TABS = ALL_TABS.filter((t) => tabBtn(t) && tabPanel(t));
  const DATA_TABS = new Set(['inv', 'skills', 'quest', 'sects', 'pocket', 'partner', 'fabao', 'puppet', 'cultivate', 'wuchang', 'shop', 'map'].filter((t) => tabBtn(t)));
  const tabShown = (t) => curTab === t && panelVisible();
  // 伺服器每回合都會推新資料。手指還按著、或下拉選單開著時先不重畫，否則按鈕在放開前就被換掉，點了沒反應。
  let pressing = false;
  let composing = false; // 注音、拼音選字中
  side.addEventListener('compositionstart', () => { composing = true; });
  side.addEventListener('compositionend', () => { composing = false; });
  const choosing = () => composing || (document.activeElement?.tagName === 'SELECT' && side.contains(document.activeElement));
  side.addEventListener('pointerdown', () => { pressing = true; }, true);
  const released = () => {
    if (pressing) setTimeout(() => { pressing = false; paintDirty(); }, 80);
  };
  window.addEventListener('pointerup', released, true);
  window.addEventListener('pointercancel', released, true);
  window.addEventListener('blur', released);
  side.addEventListener('focusout', (e) => { if (e.target.tagName === 'SELECT') setTimeout(() => { if (!pressing) paintDirty(); }, 80); });
  function paint(t) {
    if (!tabPanel(t)) return;
    if (!tabShown(t) || (t !== 'map' && (pressing || choosing()))) {
      dirty.add(t);
      return;
    }
    dirty.delete(t);
    if (t === 'inv') renderInv();
    else if (t === 'skills') renderSkills();
    else if (t === 'quest') renderQuest();
    else if (t === 'sects') renderSects();
    else if (t === 'pocket') renderPocket();
    else if (t === 'fabao') renderFabao();
    else if (t === 'partner') renderPartner();
    else if (t === 'puppet') renderPuppet();
    else if (t === 'cultivate') renderCultivate();
    else if (t === 'wuchang') renderWuchang();
    else if (t === 'shop') renderShop();
    else if (t === 'feed') renderFeed();
    else if (extraTabs[t]) rerender(tabPanel(t), [extraTabs[t](S[`x-${t}`])].flat());
    else if (t === 'map') {
      mapRender();
      mapFit();
    }
  }
  function paintDirty() {
    if (dirty.has(curTab)) paint(curTab);
  }
  let curTab = store.get('tab');
  const savedTab = curTab; // 擴充分頁稍後才加進來，記住上次停在哪一頁
  if (!TABS.includes(curTab) || curTab === 'shop') curTab = statusIsTab() ? 'status' : 'inv';
  let lastDataTab = DATA_TABS.has(curTab) ? curTab : 'inv';

  function applyTabs() {
    const st = statusIsTab();
    if (curTab === 'status' && !st) curTab = lastDataTab === 'shop' && !S.shop ? 'inv' : lastDataTab;
    for (const t of TABS) {
      const sel = t === curTab;
      const b = tabBtn(t);
      if (!b) continue;
      b.setAttribute('aria-selected', String(sel));
      b.tabIndex = sel ? 0 : -1;
      // 寬螢幕的狀態區一直顯示，不算分頁
      const tp = tabPanel(t);
      if (tp) tp.hidden = t === 'status' ? st && !sel : !sel;
    }
    // 寬螢幕的狀態區不是分頁，對螢幕閱讀器報成一般區塊
    const sp = tabPanel('status');
    sp.setAttribute('role', st ? 'tabpanel' : 'region');
    if (st) {
      sp.setAttribute('aria-labelledby', 'tab-status');
      sp.removeAttribute('aria-label');
    } else {
      sp.removeAttribute('aria-labelledby');
      sp.setAttribute('aria-label', '角色狀態');
    }
    // 商店分頁只在有商人時出現；正在看的時候商人不見了，保留到切走為止（顯示「這裡沒有商人」）
    tabBtn('shop').hidden = !S.shop && curTab !== 'shop';
    if (curTab !== 'map' && document.body.classList.contains('map-big')) setMapBig(false);
    syncMore();
  }

  const inMore = (t) => { const c = tabBtn(t)?.classList; return !!c && (c.contains('tab-extra') || (c.contains('tab-late') && !c.contains('unlocked'))); };
  // U-05：少用的分頁收在「更多」裡；目前分頁在其中時保持展開。
  let moreOpen = store.get('tabsmore') === '1';
  function syncMore() {
    const more = document.getElementById('tab-more');
    if (!more) return;
    const open = moreOpen || inMore(curTab);
    $('#tabs').classList.toggle('more-open', open);
    more.setAttribute('aria-expanded', String(open));
    for (const b of document.querySelectorAll('#tabs .tab-late')) b.hidden = !open && !b.classList.contains('unlocked');
    more.classList.toggle('has-note', !open && TABS.some((t) => inMore(t) && tabBtn(t).classList.contains('has-note')));
    more.textContent = open ? '收合 ▴' : '更多 ▾';
  }
  document.getElementById('tab-more')?.addEventListener('click', () => {
    const open = $('#tabs').classList.contains('more-open');
    moreOpen = !open;
    store.set('tabsmore', moreOpen ? '1' : '0');
    // 收合時若正在看「更多」裡的分頁，退回背包。
    if (open && inMore(curTab)) selectTab('inv');
    else syncMore();
  });

  // U-02：廣播頻道面板（主畫面預設只留與自己有關的）。
  const FEED_MAX = 200;
  function renderFeed() {
    const box = tabPanel('feed');
    if (!box) return;
    const all = !!S.vitals?.feedAll;
    const clock = (at) => new Date(at).toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false });
    rerender(box, [
      window.FSS_LOCAL ? h('button', { type: 'button', class: 'wide', 'data-fk': 'feed:all', 'aria-pressed': String(all), onclick: () => send('tune all') }, `主畫面顯示全部廣播：${all ? '開' : '關'}`) : null,
      h('p', { class: 'note' }, '主畫面預設只顯示與你、同房、同門或道侶有關的消息；全部廣播都記在這裡。'),
      S.feed.length
        ? h('ul', { class: 'list feed-list' }, S.feed.map((f) => h('li', null, h('span', { class: 'feed-time' }, clock(f.at)), f.text)))
        : empty('還沒有廣播。'),
    ]);
  }

  function selectTab(t, focus) {
    if (!TABS.includes(t) || (t === 'status' && !statusIsTab())) return;
    closePop();
    curTab = t;
    if (DATA_TABS.has(t)) lastDataTab = t;
    store.set('tab', t);
    tabBtn(t).classList.remove('ping');
    applyTabs();
    paintDirty();
    if (isPhone()) tabBtn(t).scrollIntoView({ inline: 'center', block: 'nearest' });
    if (focus) tabBtn(t).focus();
    if (t === 'map') requestAnimationFrame(mapFit);
    // 切到某分頁時請伺服器重送一次（隱藏指令，不印出）
    if (DATA_TABS.has(t) && panelVisible()) requestData(t);
  }

  // 快捷列的「背包」「地圖」等：手機上拉起面板並切到那個分頁
  function openTab(t) {
    if (isPhone() && !side.classList.contains('open')) setPanel(true);
    selectTab(t);
  }

  $('#tabs').addEventListener('click', (e) => {
    const b = e.target.closest('[role="tab"]');
    if (b) selectTab(b.dataset.tab);
  });
  $('#tabs').addEventListener('keydown', (e) => {
    const vis = TABS.filter((t) => !tabBtn(t).hidden && tabBtn(t).getClientRects().length > 0);
    let i = vis.indexOf(curTab);
    if (e.key === 'ArrowRight') i = (i + 1) % vis.length;
    else if (e.key === 'ArrowLeft') i = (i - 1 + vis.length) % vis.length;
    else if (e.key === 'Home') i = 0;
    else if (e.key === 'End') i = vis.length - 1;
    else return;
    e.preventDefault();
    selectTab(vis[i], true);
  });
  document.querySelectorAll('.chips [data-tab]').forEach((b) => b.addEventListener('click', () => openTab(b.dataset.tab)));

  // 重畫分頁內容；焦點原本在裡面的話，畫完放回同一個按鈕（伺服器在每個動作後都會推新資料）
  function rerender(box, nodes) {
    const a = document.activeElement;
    const had = a && a !== document.body && box.contains(a);
    const fk = had ? a.getAttribute('data-fk') : null;
    // 沒有 data-fk 的按鈕以「同樣文字的第幾個」認回來
    const twins = (text) => [...box.querySelectorAll('button')].filter((x) => x.textContent === text);
    const text = had && !fk && a.tagName === 'BUTTON' ? a.textContent : null;
    const nth = text == null ? -1 : twins(text).indexOf(a);
    const caret = had && a.tagName === 'INPUT' && /^(text|search)$/.test(a.type) ? [a.selectionStart, a.selectionEnd] : null;
    // 下拉選單選到一半的值也要留著
    const sels = (k) => box.querySelectorAll(k);
    const kept = new Map([...sels('select[aria-label]')].map((x) => [x.getAttribute('aria-label'), x.value]));
    box.replaceChildren(...nodes.flat(Infinity).filter((n) => n != null && n !== false));
    for (const x of sels('select[aria-label]')) {
      const v = kept.get(x.getAttribute('aria-label'));
      if (v != null && [...x.options].some((o) => o.value === v)) x.value = v;
    }
    if (!had) return;
    const el = fk ? [...box.querySelectorAll('[data-fk]')].find((x) => x.getAttribute('data-fk') === fk) : text != null ? twins(text)[nth] : null;
    if (el && !el.disabled) {
      el.focus({ preventScroll: true });
      if (caret && el.tagName === 'INPUT') el.setSelectionRange(...caret);
    }
    else if (box.id && box.id.startsWith('tp-')) tabBtn(box.id.slice(3))?.focus({ preventScroll: true });
  }

  // 可摺疊的區塊；開合狀態記在瀏覽器（只記與預設不同的）
  const flipped = new Set(String(store.get('folds') || '').split(',').filter(Boolean));
  function fold(key, title, kids, { open = true, note = '' } = {}) {
    const body = h('div', { class: 'fold-body' }, kids);
    const head = h('button', { type: 'button', class: 'fold-head', 'data-fk': `fold:${key}` }, h('span', { class: 'fold-title' }, title), note ? h('span', { class: 'fold-note' }, note) : null);
    const apply = () => {
      const on = flipped.has(key) ? !open : open;
      body.hidden = !on;
      head.setAttribute('aria-expanded', String(on));
    };
    head.addEventListener('click', () => {
      if (!flipped.delete(key)) flipped.add(key);
      store.set('folds', [...flipped].join(','));
      apply();
    });
    apply();
    return h('section', { class: 'fold' }, head, body);
  }

  // 花大錢或無法復原的動作：第一下改成確認字樣，四秒內再按一次才送出
  let armed = null;
  let armTimer = 0;
  function disarm() {
    armed = null;
    for (const x of side.querySelectorAll('.armed')) x.relabel();
  }
  function confirmBtn(label, sure, cmd, { walk, ...props } = {}) {
    const b = h('button', { type: 'button', class: 'mini-btn', 'data-fk': `c:${cmd}`, ...props });
    b.relabel = () => {
      b.textContent = armed === cmd ? sure : label;
      b.classList.toggle('armed', armed === cmd);
    };
    b.addEventListener('click', () => {
      clearTimeout(armTimer);
      const go = armed === cmd;
      disarm();
      if (go) return act(cmd, walk);
      armed = cmd;
      b.relabel();
      armTimer = setTimeout(disarm, 4000);
    });
    b.relabel();
    return b;
  }

  // 停用的按鈕旁邊加一行說明
  let noteSeq = 0;
  function noted(btn, text) {
    if (!text) return [btn];
    const id = `note-${++noteSeq}`;
    btn.setAttribute('aria-describedby', id);
    return [btn, h('p', { class: 'note', id }, text)];
  }

  // ---------- 點選人物、物品時的動作選單 ----------
  const ACTIONS = {
    npc: (k) => [['看', `look ${k}`], ['問話', `ask ${k}`], ['打聽…', `ask ${k} about `, true], ['估量', `consider ${k}`], ['切磋', `fight ${k}`], ['殺', `kill ${k}`], ['拜師', `bai ${k}`], ['學…', `learn ${k} `, true], ['武功', `skills ${k}`]],
    sim: (k) => [['看', `look ${k}`], ['完整狀態', `inspect ${k}`], ['結盟討伐…', `ally ${k} `, true], ['估量', `consider ${k}`], ['切磋', `fight ${k}`], ['殺', `kill ${k}`]],
    // 私聊、結拜是多人版功能；單機版（window.FSS_LOCAL）沒有其他真人，不顯示。
    player: (k) => [['看', `look ${k}`], ['切磋', `fight ${k}`], ...(window.FSS_LOCAL ? [] : [['私聊…', `tell ${k} `, true], ['結拜', `swear ${k}`]])],
    item: (k) => [['看', `look ${k}`], ['撿起', `get ${k}`]],
    corpse: (k) => [['看', `look ${k}`], ['拿全部', `get all from ${k}`]],
  };

  function closePop() {
    pop.hidden = true;
  }

  // actions：[文字, 指令, 模式]。模式 true＝填進輸入框；'walk'＝送出後收起手機面板；'confirm'＝先問一次；'cancel'＝只關選單
  function openPop(anchor, title, actions, sub) {
    const kids = [h('div', { class: 'pop-title' }, title)];
    if (sub) kids.push(h('div', { class: 'pop-sub' }, sub));
    if (!actions.length) kids.push(h('div', { class: 'pop-sub' }, '現在沒有可以做的事。'));
    for (const a of actions) kids.push(h('button', { type: 'button', role: 'menuitem', onclick: () => runAction(anchor, title, a) }, a[0]));
    pop.replaceChildren(...kids);
    pop.hidden = false;
    const r = anchor.getBoundingClientRect();
    const pr = pop.getBoundingClientRect();
    const x = Math.max(8, Math.min(window.innerWidth - pr.width - 8, r.left));
    let y = r.bottom + 6;
    if (y + pr.height > window.innerHeight - 8) y = Math.max(8, r.top - pr.height - 6);
    pop.style.left = `${x}px`;
    pop.style.top = `${y}px`;
    pop.querySelector('button')?.focus({ preventScroll: true });
  }

  function runAction(anchor, title, [label, cmd, mode]) {
    closePop();
    if (mode === 'confirm') return openPop(anchor, `確定要${label}「${title}」嗎？`, [[label, cmd], ['取消', null, 'cancel']]);
    if (mode !== true && anchor?.isConnected) anchor.focus?.({ preventScroll: true });
    if (mode === 'cancel' || cmd == null) return;
    // 只向伺服器要面板資料，不顯示在文字區。
    if (mode === 'quiet') return sendQuiet(cmd);
    if (mode === true) {
      input.value = cmd;
      if (isPhone()) setPanel(false);
      input.focus();
      return;
    }
    act(cmd, mode === 'walk');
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

  // ---------- 背包 ----------
  const QUALITY = { common: '普通', fine: '精良', rare: '稀有', legend: '傳說' };
  const qual = (q) => (QUALITY[q] ? q : 'common');
  const qualSr = (q) => (qual(q) !== 'common' ? h('span', { class: 'sr-only' }, `（${QUALITY[q]}）`) : null);
  const SLOT_ORDER = ['weapon', 'offhand', 'weapon_sword', 'weapon_blade', 'weapon_whip', 'weapon_staff', 'weapon_spells', 'weapon_unarmed', 'head', 'body', 'hands', 'feet', 'accessory', 'accessory2'];
  const SLOT_NAMES = { weapon: '右手', offhand: '左手', weapon_sword: '御劍', weapon_blade: '佩刀', weapon_whip: '靈鞭', weapon_staff: '靈棍', weapon_spells: '法器', weapon_unarmed: '拳套', head: '頭部', body: '身體', hands: '手部', feet: '腳部', accessory: '飾品一', accessory2: '飾品二' };
  const TYPE_NAMES = { weapon: '兵器', armor: '防具', food: '食物', drink: '飲品', book: '書籍', pill: '丹藥', misc: '雜物', corpse: '屍體' };

  // 背包分類（伺服器以 cat 標好；見 core/content/item-cats.js）
  const CATS = [['weapon', '兵器'], ['armor', '防具'], ['treasure', '法寶'], ['pill', '丹藥飲食'], ['mat', '材料'], ['book', '功法圖譜'], ['token', '信物令牌'], ['pet', '靈寵傀儡']];
  const catOf = (it) => (CATS.some(([k]) => k === it.cat) ? it.cat : 'mat');
  const pieces = (list) => list.reduce((n, it) => n + (Number(it.count) || 1), 0);
  const byCat = (list) => CATS.map(([k, label]) => [k, label, list.filter((it) => catOf(it) === k)]).filter((g) => g[2].length);
  let invTab = 'all';
  // action → [按鈕文字, 指令, 填進輸入框]
  const ITEM_ACTIONS = {
    wield: ['持握', (k) => `wield ${k}`],
    wear: ['穿上', (k) => `wear ${k}`],
    remove: ['卸下', (k) => `remove ${k}`],
    eat: ['吃', (k) => `eat ${k}`],
    drink: ['喝', (k) => `drink ${k}`],
    study: ['研讀', (k) => `study ${k} 10`],
    look: ['細看', (k) => `look ${k}`],
    drop: ['丟掉', (k) => `drop ${k}`],
    sell: ['賣掉', (k) => `sell ${k}`],
    sellall: ['全部賣掉', (k) => `sell ${k} all`],
    store: ['存入倉庫', (k) => `store ${k}`],
    give: ['交給…', (k) => `give ${k} to `, true],
    enhance: ['強化', (k) => `enhance ${k}`],
    keep: ['鎖定／解鎖', (k) => `keep ${k}`],
  };

  function itemMenu(anchor, it) {
    const precious = it.quality === 'rare' || it.quality === 'legend';
    const acts = arr(it.actions).map((a) => {
      const def = ITEM_ACTIONS[a];
      if (!def) return [String(a), `${a} ${it.key}`];
      // 稀有以上的東西丟掉或賣掉前先確認
      const mode = def[2] || (precious && (a === 'drop' || a === 'sell' || a === 'sellall') ? 'confirm' : undefined);
      return [def[0], def[1](it.key), mode];
    });
    const sub = [
      it.stats,
      it.req ? `需求：${it.req}${it.reqOk === false ? '（不符）' : ''}` : '',
      it.weight != null ? `重 ${num(it.weight)}` : '',
      it.value != null ? `值 ${fmt(it.value)}` : '',
    ].filter(Boolean).join('・');
    openPop(anchor, it.count > 1 ? `${it.name} ×${it.count}` : String(it.name ?? ''), acts, sub);
  }

  function itemRow(it) {
    const bad = !!it.req && it.reqOk === false;
    const typeTag = it.equipped
      ? h('span', { class: 'tag slot' }, SLOT_NAMES[it.slot] || '裝備')
      : TYPE_NAMES[it.type] ? h('span', { class: 'tag' }, TYPE_NAMES[it.type]) : null;
    return h('li', null, h('button', {
      type: 'button', class: `row q-${qual(it.quality)}${bad ? ' bad' : ''}`, 'aria-haspopup': 'menu', 'data-fk': `it:${it.key}`,
      onclick: (e) => itemMenu(e.currentTarget, it),
    },
    h('span', { class: 'row-main' },
      typeTag,
      h('span', { class: 'name' }, it.name),
      qualSr(it.quality),
      it.count > 1 ? h('span', { class: 'count' }, `×${it.count}`) : null,
      it.locked ? h('span', { class: 'badge-lock' }, '已鎖') : null,
      it.isTemperMat ? h('span', { class: 'badge-temper' }, '淬體材') : null,
      it.quest ? h('span', { class: 'tag quest' }, '劇情') : null),
    it.stats ? h('span', { class: 'row-sub' }, it.stats) : null,
    it.req ? h('span', { class: `row-req${bad ? ' bad' : ''}` }, `需求：${it.req}${bad ? '（不符）' : ''}`) : null));
  }

  const groupHead = (label, list, ...btns) => h('div', { class: 'grp' }, h('h2', { class: 'sec-title' }, label), h('span', { class: 'grp-n' }, `${pieces(list)} 件`), btns);

  function renderInv() {
    const box = tabPanel('inv');
    const d = S.inv;
    if (!d) return rerender(box, [empty('尚未取得背包資料。')]);
    const all = arr(d.items);
    if (invTab !== 'all' && !all.some((it) => catOf(it) === invTab)) invTab = 'all';
    const items = invTab === 'all' ? all : all.filter((it) => catOf(it) === invTab);
    const label = CATS.find(([k]) => k === invTab)?.[1];
    const catBtn = (k, text, list) => h('button', {
      type: 'button', class: k === invTab ? 'on' : '', 'aria-pressed': String(k === invTab), 'data-fk': `invtab:${k}`, 'data-cat': k,
      onclick: () => { invTab = k; renderInv(); },
    }, h('span', null, text), h('small', null, pieces(list)));
    const slotIdx = (x) => (SLOT_ORDER.includes(x) ? SLOT_ORDER.indexOf(x) : 99);
    const worn = items.filter((it) => it.equipped).sort((x, y) => slotIdx(x.slot) - slotIdx(y.slot));
    const rest = items.filter((it) => !it.equipped);
    const w = Number(d.weight) || 0;
    const mw = Number(d.maxWeight) || 0;
    const heavy = mw > 0 && w / mw >= 0.9;
    const nodes = [
      h('div', { class: 'card inv-head' },
        h('div', { class: 'money' }, h('span', null, `${CURRENCY} `, h('b', null, fmt(d.gold))), h('span', null, '存款 ', h('b', null, fmt(d.bank)))),
        h('div', { class: 'stat' },
          h('label', null, '負重'),
          bar(w, mw, `wt${heavy ? ' heavy' : ''}`, '負重'),
          h('span', { class: `num${heavy ? ' bad' : ''}` }, `${num(w)}/${num(mw)}`)),
        h('div', { class: 'btns' },
          d.canSell ? h('button', { type: 'button', class: 'primary', 'data-fk': 'inv:sell', onclick: () => { shopMode = 'sell'; selectTab('shop', true); } }, '賣東西') : null,
          h('button', { type: 'button', class: 'danger', 'data-fk': 'inv:dropall', disabled: rest.length ? null : '', onclick: () => confirmDropAll(rest) }, label ? `丟棄全部${label}` : '全部丟棄')),
        d.canStore ? h('p', { class: 'hint' }, '這裡是錢莊，可以把東西存進倉庫。') : null),
      h('div', { class: 'inv-cats', role: 'group', 'aria-label': '背包分類' }, catBtn('all', '全部', all), byCat(all).map(([k, text, list]) => catBtn(k, text, list))),
      worn.length ? [groupHead('裝備中', worn), h('ul', { class: 'list' }, worn.map(itemRow))] : null,
      byCat(rest).map(([, text, list]) => [groupHead(text, list), h('ul', { class: 'list' }, list.map(itemRow))]),
      rest.length ? null : empty(label ? `身上沒有其他${label}。` : '背包是空的。'),
    ];
    if (Array.isArray(d.storage)) {
      nodes.push(
        h('h2', { class: 'sec-title' }, `錢莊倉庫（${d.storage.length}）`),
        d.storage.length
          ? h('ul', { class: 'list' }, d.storage.map((it) => h('li', { class: `card srow q-${qual(it.quality)}` },
            h('div', { class: 'srow-text' },
              h('span', { class: 'name' }, it.name),
              qualSr(it.quality),
              it.stats ? h('span', { class: 'row-sub' }, it.stats) : null),
            h('button', { type: 'button', 'data-fk': `st:${it.key}`, 'aria-label': `取出${it.name}`, onclick: () => send(`retrieve ${it.key}`) }, '取出'))))
          : empty('倉庫是空的。'),
      );
    }
    rerender(box, nodes);
  }

  // 全部丟棄：先列出會丟什麼、保留什麼。規則與 core/commands/std.js 的 dropAll 相同
  function confirmDropAll(rest) {
    const asked = invTab === 'treasure' || invTab === 'token';
    const go = rest.filter((it) => !it.locked && !it.quest && (asked || !it.precious));
    const kept = rest.filter((it) => !go.includes(it));
    const name = (it) => (it.count > 1 ? `${it.name} ×${it.count}` : String(it.name));
    const dlg = h('dialog', { class: 'reset-dialog bag-dialog', 'aria-labelledby': 'bag-dlg-title' },
      h('form', { method: 'dialog' },
        h('h2', { id: 'bag-dlg-title' }, go.length ? `丟棄 ${pieces(go)} 件物品？` : '沒有可以丟棄的物品'),
        go.length ? h('ul', { class: 'bag-dlg-list' }, go.map((it) => h('li', null, name(it)))) : null,
        kept.length ? h('p', null, `會保留 ${pieces(kept)} 件已鎖定或貴重的東西：${kept.map(name).join('、')}`) : null,
        go.length ? h('p', null, '東西會留在地上，一分鐘內可以復原。') : null,
        h('div', { class: 'btns' },
          h('button', { value: 'cancel' }, go.length ? '取消' : '知道了'),
          go.length ? h('button', { type: 'button', class: 'danger', onclick: () => {
            dlg.close();
            bulk(`drop all${invTab === 'all' ? '' : ` ${invTab}`}`, `丟棄了 ${pieces(go)} 件物品`);
          } }, `丟棄 ${pieces(go)} 件`) : null)));
    dlg.addEventListener('close', () => dlg.remove());
    document.body.append(dlg);
    dlg.showModal();
  }

  // 批量動作：等背包真的變少了才顯示「復原」提示，指令被擋下時不會誤報
  let bulkWait = null;
  function bulk(cmd, text) {
    bulkWait = { n: pieces(arr(S.inv?.items)), text, until: Date.now() + 4000 };
    sendQuiet(cmd);
  }
  function bulkDone() {
    if (!bulkWait) return;
    const { n, text, until } = bulkWait;
    if (pieces(arr(S.inv?.items)) < n) toast(text, '復原', () => sendQuiet('undo'));
    else if (Date.now() < until) return;
    bulkWait = null;
  }
  let toastEl = null;
  let toastTimer = 0;
  function toast(text, label, onclick) {
    toastEl?.remove();
    toastEl = h('div', { class: 'toast', role: 'status' }, h('span', null, text),
      label ? h('button', { type: 'button', onclick: () => { toastEl.remove(); onclick(); } }, label) : null);
    document.body.append(toastEl);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.remove(), 9000);
  }

  // 販賣：勾選、調數量、一次賣出。單價 price 由伺服器依目前的買家算好，null 表示這裡不收
  const sellSel = new Map();
  function sellNodes() {
    const list = arr(S.inv?.items).filter((it) => !it.equipped && it.price > 0);
    for (const k of [...sellSel.keys()]) {
      const it = list.find((x) => x.key === k && !x.locked);
      if (!it) sellSel.delete(k);
      else sellSel.set(k, Math.min(sellSel.get(k), it.count));
    }
    const easy = (it) => !it.locked && !it.precious; // 可以整批選的
    const pick = (items) => { for (const it of items) if (easy(it)) sellSel.set(it.key, it.count); renderShop(); };
    const set = (it, n) => {
      if (n > 0) sellSel.set(it.key, Math.min(n, it.count));
      else sellSel.delete(it.key);
      renderShop();
    };
    const row = (it) => {
      const n = sellSel.get(it.key) || 0;
      return h('li', { class: `card sell-row q-${qual(it.quality)}${it.locked ? ' off' : ''}` },
        h('label', null,
          h('input', { type: 'checkbox', checked: n > 0 ? '' : null, disabled: it.locked ? '' : null, 'data-fk': `sel:${it.key}`, onchange: (e) => set(it, e.target.checked ? it.count : 0) }),
          h('span', { class: 'sell-name' }, h('span', { class: 'name' }, it.name),
            it.locked ? h('span', { class: 'tag' }, '已鎖定') : it.precious ? h('span', { class: 'tag slot' }, '貴重') : null,
            h('span', { class: 'row-sub' }, `每件 ${fmt(it.price)}`))),
        it.count > 1 ? h('span', { class: 'step' },
          h('button', { type: 'button', 'data-fk': `dec:${it.key}`, 'aria-label': `少賣一個${it.name}`, disabled: n ? null : '', onclick: () => set(it, n - 1) }, '−'),
          h('span', null, `${n}/${it.count}`),
          h('button', { type: 'button', 'data-fk': `inc:${it.key}`, 'aria-label': `多賣一個${it.name}`, disabled: it.locked || n >= it.count ? '' : null, onclick: () => set(it, n + 1) }, '＋')) : null,
        h('span', { class: 'sell-sum' }, n ? fmt(n * it.price) : '—'));
    };
    if (!list.length) return [empty('身上沒有這裡願意收的東西。')];
    const chosen = list.filter((it) => sellSel.has(it.key));
    const n = chosen.reduce((t, it) => t + sellSel.get(it.key), 0);
    const total = chosen.reduce((t, it) => t + sellSel.get(it.key) * it.price, 0);
    const quick = (text, fk, items) => (items.some(easy) ? h('button', { type: 'button', 'data-fk': `q:${fk}`, onclick: () => pick(items) }, text) : null);
    return [
      h('div', { class: 'btns sell-quick' },
        quick('選全部材料', 'mat', list.filter((it) => catOf(it) === 'mat')),
        quick('選沒穿的裝備', 'gear', list.filter((it) => ['weapon', 'armor'].includes(catOf(it)))),
        quick('全選', 'all', list),
        h('button', { type: 'button', 'data-fk': 'q:none', disabled: n ? null : '', onclick: () => { sellSel.clear(); renderShop(); } }, '清除')),
      byCat(list).map(([k, label, items]) => {
        const can = items.filter(easy);
        const full = can.length > 0 && can.every((it) => sellSel.get(it.key) === it.count);
        return [
          groupHead(label, items, can.length ? h('button', { type: 'button', 'data-fk': `g:${k}`, onclick: () => { if (full) { for (const it of can) sellSel.delete(it.key); renderShop(); } else pick(can); } }, full ? '取消這類' : '選這類') : null),
          h('ul', { class: 'list' }, items.map(row)),
        ];
      }),
      h('div', { class: 'sell-bar' },
        h('div', null, h('span', { class: 'row-sub' }, n ? `已選 ${n} 件` : '勾選要賣的東西'), h('b', null, `${fmt(total)} ${CURRENCY}`)),
        h('button', { type: 'button', class: 'primary', 'data-fk': 'sell:go', disabled: n ? null : '', onclick: () => {
          const cmd = `sellmany ${chosen.map((it) => `${it.key} ${sellSel.get(it.key)}`).join(', ')}`;
          sellSel.clear();
          bulk(cmd, `賣出 ${n} 件，得到 ${fmt(total)} ${CURRENCY}`);
        } }, '賣出')),
    ];
  }

  // ---------- 武功 ----------
  // 激發類別的短名；不在表裡的就用同 id 基本功的名字
  const CAT_NAMES = { force: '內功', sword: '劍法', blade: '刀法', whip: '鞭法', staff: '杖法', unarmed: '拳腳', dodge: '輕功', parry: '招架', spells: '術法', literate: '讀書' };

  function learnWhy(t, d) {
    if (t.why || t.reason) return String(t.why || t.reason);
    if (t.max != null && t.level >= t.max) return '已經學到師父能教的程度了。';
    if (d.cap != null && t.level >= d.cap) return `已達目前的技能上限 ${d.cap}，先提升境界或經驗。`;
    if (d.pot != null && d.pot <= 0) return '潛能不足，先去歷練累積潛能。';
    if (d.jing != null && d.maxJing && d.jing < d.maxJing * 0.1) return '精神不足，先休息一下。';
    return '目前不能向這位師父學這門功夫。';
  }

  function enableBtn(s, catName) {
    const on = arr(s.enabledAs);
    const acts = arr(s.cats).map((c) => (on.includes(c)
      ? [`取消激發（${catName(c)}）`, `enable ${c} ${s.id} off`]
      : [`激發為${catName(c)}`, `enable ${c} ${s.id}`]));
    // 只有一種類別就直接一鍵完成，多種才跳選單
    if (acts.length === 1) return h('button', { type: 'button', 'data-fk': `en:${s.id}`, onclick: () => send(acts[0][1]) }, acts[0][0]);
    return h('button', { type: 'button', 'data-fk': `en:${s.id}`, 'aria-haspopup': 'menu', onclick: (e) => openPop(e.currentTarget, String(s.name ?? ''), acts) }, '激發為…');
  }

  function renderSkills() {
    const box = tabPanel('skills');
    const d = S.skills;
    if (!d) return rerender(box, [empty('尚未取得武功資料。')]);
    const skills = arr(d.skills);
    const basics = skills.filter((s) => s.type !== 'special');
    const specials = skills.filter((s) => s.type === 'special');
    const catName = (c) => CAT_NAMES[c] || basics.find((s) => s.id === c)?.name || String(c);
    const cap = d.cap;
    const fighting = !!S.vitals?.fighting;

    const skillRow = (s) => {
      const lv = Number(s.level) || 0;
      const on = arr(s.enabledAs);
      const kids = [
        h('div', { class: 'row-main' },
          h('span', { class: 'name' }, s.name),
          on.length ? h('span', { class: 'tag on' }, `已激發：${on.map(catName).join('、')}`) : null,
          cap != null && lv >= cap ? h('span', { class: 'tag warn' }, '已達上限') : null,
          h('span', { class: 'lv' }, `${lv} 級`)),
        bar(clamp(Number(s.pct) || 0, 0, 100), 100, 'xp', `${s.name}升級進度`),
      ];
      if (s.type === 'special') {
        const practice = h('button', { type: 'button', 'data-fk': `pr:${s.id}`, disabled: !s.canPractice, onclick: () => send(`practice ${s.id} 10`) }, '練 10 次');
        const btns = [practice];
        if (arr(s.cats).length) btns.push(enableBtn(s, catName));
        const why = s.canPractice ? '' : on.length ? '基本功不夠高或已達上限，暫時不能練。' : '要先激發成某一類武功才能練。';
        const [, note] = noted(practice, why);
        kids.push(h('div', { class: 'btns' }, btns), note);
      }
      return h('li', { class: 'card' }, kids);
    };

    const nodes = [
      h('div', { class: 'card' },
        h('div', { class: 'money' },
          h('span', null, '技能上限 ', h('b', null, cap ?? '—')),
          h('span', null, '潛能 ', h('b', null, fmt(d.pot)))),
        h('div', { class: 'stat' },
          h('label', null, '精神'),
          bar(d.jing, d.maxJing, 'jing', '精神'),
          h('span', { class: 'num' }, `${d.jing ?? 0}/${d.maxJing ?? 0}`))),
    ];

    // 這個房間的師父（玩家來這裡多半就是要學，所以放前面）
    const masters = arr(d.masters);
    for (const m of masters) {
      const teaches = arr(m.teaches);
      nodes.push(h('h2', { class: 'sec-title' }, '向 ', h('b', null, m.name), ' 學藝'));
      nodes.push(teaches.length
        ? h('ul', { class: 'list' }, teaches.map((t) => {
          const no = t.canLearn === false;
          const btn = h('button', { type: 'button', 'data-fk': `le:${m.key}:${t.id}`, disabled: no, onclick: () => send(`learn ${m.key} ${t.id} 10`) }, '學 10 次');
          const [, note] = noted(btn, no ? learnWhy(t, d) : '');
          return h('li', { class: 'card srow' },
            h('div', { class: 'srow-text' },
              h('span', { class: 'row-main' }, h('span', { class: 'name' }, t.name), h('span', { class: 'lv' }, `${t.level ?? 0}／${t.max ?? '?'} 級`)),
              note),
            btn);
        }))
        : empty(`${m.name}沒有可以教你的功夫。`));
    }

    nodes.push(h('h2', { class: 'sec-title' }, `基本功夫（${basics.length}）`));
    nodes.push(basics.length ? h('ul', { class: 'list' }, basics.map(skillRow)) : empty('還沒學會任何基本功夫。'));
    nodes.push(h('h2', { class: 'sec-title' }, `特殊功夫（${specials.length}）`));
    nodes.push(specials.length ? h('ul', { class: 'list' }, specials.map(skillRow)) : empty('還沒學會任何特殊功夫。'));
    if (!masters.length) nodes.push(h('p', { class: 'note' }, '這裡沒有可以教你武功的師父。'));

    const performs = arr(d.performs);
    if (performs.length) {
      nodes.push(h('h2', { class: 'sec-title' }, `絕招（${performs.length}）`));
      const pCats = perfCategories(performs);
      if (!pCats.includes(skillPerfCat)) skillPerfCat = pCats[0] || '';
      nodes.push(h('div', { class: 'inv-tabs', role: 'tablist', 'aria-label': '絕招類別' }, pCats.map((cat) => {
        const n = performs.filter((p) => perfCatOf(p) === cat).length;
        return h('button', {
          type: 'button', role: 'tab', 'aria-selected': String(cat === skillPerfCat), class: cat === skillPerfCat ? 'on' : '', 'data-fk': `spcat:${cat}`,
          onclick: () => { skillPerfCat = cat; paint('skills'); },
        }, `${perfCatLabel(cat)} ${n}`);
      })));
      nodes.push(h('ul', { class: 'list' }, performs.filter((p) => perfCatOf(p) === skillPerfCat).map((p) => {
        const wait = Number(p.wait) || 0;
        const blocked = wait > 0 || p.ok === false;
        const state = wait > 0 ? `冷卻 ${wait} 秒` : p.ok === false ? '條件不符' : '可以施展';
        return h('li', { class: 'card srow' },
          h('div', { class: 'srow-text' },
            h('span', { class: 'row-main' }, h('span', { class: 'name' }, p.name), h('span', { class: `tag ${blocked ? 'warn' : 'on'}` }, state)),
            h('span', { class: 'row-sub' }, `耗內力 ${p.cost ?? 0}${fighting ? '' : '・戰鬥中才能施展'}`)),
          h('button', { type: 'button', 'data-fk': `pf:${p.key}`, disabled: !fighting || blocked, onclick: () => send(`perform ${p.key}`) }, '施展'));
      })));
    }
    const locked = arr(d.lockedPerforms);
    if (locked.length) {
      nodes.push(h('h2', { class: 'sec-title' }, `還沒練成的絕招（${locked.length}）`));
      nodes.push(h('ul', { class: 'list' }, locked.map((p) => h('li', { class: 'card srow' },
        h('div', { class: 'srow-text' },
          h('span', { class: 'row-main' }, h('span', { class: 'name' }, p.name), h('span', { class: 'tag' }, p.skill)),
          h('span', { class: 'row-sub' }, p.need))))));
    } else if (!performs.length) {
      nodes.push(h('p', { class: 'note' }, '絕招來自門派的特殊功夫：拜師、learn 學會，練到指定等級就能施展（help perform）。'));
    }
    rerender(box, nodes);
  }

  // ---------- 任務 ----------
  const KIND = { main: '主線', sect: '門派', bounty: '懸賞', story: '劇情', side: '可接' };
  // 任務分頁：進行中（各世界接了的任務＋所在世界可接的）、每個世界、已完成
  // 記住上次畫任務分頁時玩家在哪個世界：換世界時要回到「進行中」，
  // 不然之前點過的世界頁籤會留著，把別的世界接了的任務（例如東方故事那兩件）藏起來。
  let questTab = 'active';
  let questHere = null;

  function questCard(e) {
    const g = e.guide && typeof e.guide === 'object' ? e.guide : null;
    const gRow = (label, key, text) => (text ? h('div', { class: `qguide-row qguide-${key}` },
      h('span', { class: 'qguide-k' }, label), h('span', { class: 'qguide-v' }, text)) : null);
    return h('li', { class: 'card' },
      h('div', { class: 'row-main' },
        h('span', { class: `tag k-${KIND[e.kind] ? e.kind : 'other'}` }, KIND[e.kind] || (e.kind === 'done' ? '完成' : '任務')),
        h('span', { class: 'name' }, e.title),
        e.world ? h('span', { class: 'lv' }, e.world) : null,
        e.step != null && e.total != null ? h('span', { class: 'lv' }, `第 ${e.step}／${e.total} 步`) : null),
      e.desc ? h('p', { class: 'qdesc' }, e.desc) : null,
      g ? h('div', { class: 'qguide' },
        gRow('位置與導航', 'location', g.location),
        gRow('建議實力與隊伍', 'level', g.level),
        gRow('執行指令', 'command', g.command),
        gRow('前置與替代解', 'prerequisite', g.prerequisite)) : null,
      e.progress ? h('div', null, h('span', { class: 'tag on' }, `進度 ${e.progress}`)) : null,
      // S-09：目前這一步可直接走過去，抵達／擊殺／對話會自動結算。
      e.travel ? h('button', { type: 'button', class: 'primary wide', 'data-fk': `qgo:${e.travel}`, onclick: () => act(`travel ${e.travel}`, true) }, `前往「${e.travelName || e.travel}」`) : null);
  }

  function renderQuest() {
    const box = tabPanel('quest');
    const d = S.quest;
    if (!d) return rerender(box, [empty('尚未取得任務資料。')]);
    if (d.here !== questHere) {
      questHere = d.here;
      questTab = 'active';
    }
    const entries = arr(d.entries);
    const done = arr(d.done);
    const active = entries.filter((e) => e.kind !== 'side' || e.world === d.here);
    // 世界分類用伺服器給的完整清單（含目前所在世界與所有有劇情的世界），
    // 不從 entries 反推：某個世界（例如東方故事）目前沒有進行中／可接任務時，頁籤才不會整格消失。
    const worlds = [...new Set([...arr(d.worlds), d.here, ...entries.map((e) => e.world), ...done.map((e) => e.world)].filter(Boolean))];
    // 世界頁籤除了進行中／可接，也列出該世界已完成的劇情；主線各步仍只收在「已完成」
    const doneStories = done.filter((e) => !/^主線：/.test(e.title || ''));
    const forWorld = (x) => [...entries.filter((e) => e.world === x), ...doneStories.filter((e) => e.world === x)];
    const doneHere = doneStories.filter((e) => e.world === d.here);
    const tabs = [['active', '進行中', active.length], ...worlds.map((x) => [`w:${x}`, x, forWorld(x).length]), ['done', '已完成', done.length]];
    if (!tabs.some(([k]) => k === questTab)) questTab = 'active';
    const shown = questTab === 'active' ? active : questTab === 'done' ? done : forWorld(questTab.slice(2));
    const tabBar = h('div', { class: 'inv-tabs', role: 'tablist', 'aria-label': '任務分類' },
      tabs.map(([k, label, n]) => h('button', {
        type: 'button', role: 'tab', class: k === questTab ? 'on' : '', 'aria-selected': String(k === questTab), 'data-fk': `qtab:${k}`,
        onclick: () => { questTab = k; renderQuest(); },
      }, `${label} ${n}`)));
    const travel = h('button', { type: 'button', class: 'primary wide', 'data-fk': 'q:travel', disabled: !d.canTravel, onclick: () => act('travel quest', true) }, '導航到目標');
    const none = questTab === 'done' ? '還沒有完成的任務。' : questTab === 'active' ? '目前沒有進行中的任務。' : '這個世界目前沒有任務。';
    rerender(box, [
      tabBar,
      shown.length ? h('ul', { class: 'list' }, shown.map(questCard)) : empty(none),
      questTab === 'done' ? null : noted(travel, d.canTravel ? '' : '目前沒有可以自動導航的目標。'),
      questTab === 'active' && d.next ? h('div', { class: 'card next' }, h('div', { class: 'row-main' }, h('span', { class: 'tag on' }, '下一步')), h('p', null, d.next)) : null,
      questTab === 'active' && doneHere.length ? h('p', { class: 'note' }, `「${d.here}」另有 ${doneHere.length} 件已完成的劇情，可切到「${d.here}」或「已完成」頁籤查看。`) : null,
    ]);
  }

  // ---------- 師門 ----------
  let sectTab = null;
  let sectHere = null;
  let sectFilter = '';

  function sectCard(s) {
    const masterRow = (tier, m) => h('div', { class: 'sect-master' },
      h('span', { class: 'sect-m-info' },
        h('span', { class: 'tag' }, tier),
        h('b', null, m.name),
        ` Lv${m.level}・${m.roomName || '未知'}`),
      m.roomId ? h('span', { class: 'sect-m-btns' },
        h('button', { type: 'button', 'data-fk': `st:${s.id}:${m.id}`, onclick: () => act(`travel ${m.roomId}`, true) }, '前往'),
        h('button', { type: 'button', 'data-fk': `sp:${s.id}:${m.id}`, onclick: () => send(`path ${m.roomId}`) }, '路線')) : null);

    const skillLines = arr(s.skills).slice(0, 4).map((sk) => {
      const pfs = arr(sk.performs);
      return `${sk.name}${pfs.length ? `（${pfs.join('、')}）` : ''}`;
    });
    const moreSkills = arr(s.skills).length > 4 ? ` 等 ${arr(s.skills).length} 門` : '';

    return h('li', { class: 'card' },
      h('div', { class: 'row-main' },
        s.joined ? h('span', { class: 'tag on' }, `已拜・貢獻 ${s.contrib}`) : null,
        s.alignment ? h('span', { class: `tag ${s.alignment === '反派' ? 'warn' : 'slot'}` }, s.alignment) : null,
        h('span', { class: 'name' }, s.name),
        h('span', { class: 'lv' }, s.world)),
      s.desc ? h('p', { class: 'qdesc' }, s.desc) : null,
      s.roots ? h('div', { class: 'row-sub' }, `靈根要求：${arr(s.roots).join('、')}`) : null,
      s.transport ? h('div', { class: 'row-sub' }, `交通：${s.transport}`) : null,
      h('div', { class: 'sect-masters' },
        arr(s.rank1).map((m) => masterRow('入門', m)),
        arr(s.rank2).map((m) => masterRow('掌門', m))),
      (s.force || skillLines.length) ? h('div', { class: 'qguide' },
        s.force ? h('div', { class: 'qguide-row' }, h('span', { class: 'qguide-k' }, '內功'), h('span', { class: 'qguide-v' }, s.force)) : null,
        skillLines.length ? h('div', { class: 'qguide-row' }, h('span', { class: 'qguide-k' }, '傳授武學'), h('span', { class: 'qguide-v' }, `${skillLines.join('；')}${moreSkills}`)) : null,
        (s.manual || s.token) ? h('div', { class: 'qguide-row' }, h('span', { class: 'qguide-k' }, '貢獻兌換'), h('span', { class: 'qguide-v' }, [s.manual && `秘笈 ${s.manual}(12)`, s.token && `信物 ${s.token}(8)`, `稱號「${s.title}」(30)`].filter(Boolean).join('｜'))) : null) : null,
      h('div', { class: 'btns' },
        h('button', { type: 'button', 'data-fk': `sd:${s.id}`, onclick: () => send(`sect ${s.id}`) }, '查看文字詳情')));
  }

  function renderSects() {
    const box = tabPanel('sects');
    const d = S.sects;
    if (!d) return rerender(box, [empty('尚未取得師門資料。')]);
    const sects = arr(d.sects);
    const worlds = arr(d.worlds);
    const joined = sects.filter((s) => s.joined);
    // v129：ui.sects().here 為大界名（凡人修仙傳・人界篇／靈界篇／仙界篇）；比對世界分頁時兼容舊字串缺「傳」字（凡人修仙・人界篇）。
    const normWorld = (s) => String(s || '').replace(/^凡人修仙(?:傳)?・/, '凡人修仙傳・');
    const worldTab = (name) => {
      const hit = worlds.find((w) => w.name === name || normWorld(w.name) === normWorld(name));
      return hit ? `w:${hit.name}` : (name ? `w:${name}` : null);
    };
    const tabs = [
      ['joined', '已拜入', joined.length],
      ['all', '全部', sects.length],
      ...worlds.map((w) => [`w:${w.name}`, w.name, w.count]),
    ];
    if (d.here !== sectHere) {
      sectHere = d.here;
      sectTab = d.here ? worldTab(d.here) : 'joined';
    }
    if (!tabs.some(([k]) => k === sectTab)) sectTab = joined.length ? 'joined' : (worldTab(d.here) || (worlds[0] ? `w:${worlds[0].name}` : 'all'));

    const q = sectFilter.trim().toLowerCase();
    const base = sectTab === 'joined' ? joined : sectTab === 'all' ? sects : sects.filter((s) => s.world === sectTab.slice(2));
    const shown = q
      ? sects.filter((s) => s.name.toLowerCase().includes(q)
        || s.id.toLowerCase().includes(q)
        || s.world.toLowerCase().includes(q)
        || arr(s.rank1).concat(arr(s.rank2)).some((m) => m.name.toLowerCase().includes(q))
        || arr(s.skills).some((sk) => sk.name.toLowerCase().includes(q) || arr(sk.performs).some((pf) => pf.toLowerCase().includes(q))))
      : base;

    const searchInput = h('input', {
      type: 'search', class: 'sect-search', 'data-fk': 'sect:search', value: sectFilter,
      placeholder: '搜尋門派、師父、武功或絕招名…', 'aria-label': '搜尋師門',
      oninput: (e) => { sectFilter = e.target.value; renderSects(); },
    });
    const tabBar = h('div', { class: 'inv-tabs', role: 'tablist', 'aria-label': '師門世界分類' },
      tabs.map(([k, label, n]) => h('button', {
        type: 'button', role: 'tab', class: k === sectTab && !q ? 'on' : '', 'aria-selected': String(k === sectTab && !q), 'data-fk': `stab:${k}`,
        onclick: () => { sectFilter = ''; sectTab = k; renderSects(); },
      }, `${label} ${n}`)));

    const activeWorldInfo = sectTab.startsWith('w:') ? worlds.find((w) => w.name === sectTab.slice(2)) : null;
    const multi = worlds.filter((w) => w.limit > 1).map((w) => w.name);
    const summaryLine = activeWorldInfo
      ? `${activeWorldInfo.name}名額：已拜 ${activeWorldInfo.used}/${activeWorldInfo.limit} 門（合計 ${d.joinedCount}/${d.totalSlots} 門）`
      : `師門進度：已拜 ${d.joinedCount}/${d.totalSlots} 門${multi.length ? `（${multi.join('、')}可加拜）` : ''}`;

    rerender(box, [
      h('p', { class: 'note' }, summaryLine),
      searchInput,
      tabBar,
      shown.length ? h('ul', { class: 'list' }, shown.map(sectCard)) : empty(q ? `找不到符合「${sectFilter}」的師門。` : sectTab === 'joined' ? '目前還沒有拜入任何師門，請點上方各世界分頁查看師父位置。' : '這個分類目前沒有師門。'),
    ]);
  }

  // ---------- 隨身空間／法寶／雙修／傀儡／修煉／仙緣 ----------
  const guideOpen = { fabao: false, partner: false, puppet: false };
  const stripColor = (t) => String(t || '').replace(/\{[A-Z]+\}/g, '');
  const EQUIP_SLOT_LABEL = { weapon: '武器', body: '身甲', head: '頭冠', feet: '靴履', hands: '護手', accessory: '飾品' };
  function panelHeader(title, key, guideText, refreshFn) {
    return h('div', { class: 'subpanel-head' }, [
      h('h2', { class: 'sec-title' }, title),
      guideText ? h('button', {
        type: 'button', class: 'guide-btn', title: '系統導引說明', 'aria-expanded': String(!!guideOpen[key]),
        onclick: () => { guideOpen[key] = !guideOpen[key]; refreshFn(); },
      }, '？') : null,
    ]);
  }
  function guideBox(key, text) {
    if (!guideOpen[key] || !text) return null;
    return h('pre', { class: 'guide-pop' }, stripColor(text));
  }

  function renderPocket() {
    const box = tabPanel('pocket');
    const d = S.pocket;
    if (!box) return;
    if (!d) return rerender(box, [empty('尚未取得隨身空間資料。')]);
    const rooms = arr(d.unlockedRooms);
    const partners = arr(d.partners);
    const auraPct = Math.round((Number(d.auraBonus) || 0) * 100);
    const stageText = d.stage > 0 ? `第 ${d.stage} 階・${d.stageName}` : '尚未開闢（需練氣 L20+ 或煉化花枝洞天）';
    rerender(box, [
      h('h2', { class: 'sec-title' }, '隨身空間・洞天'),
      h('div', { class: 'fabao-card' }, [
        h('div', { class: 'card-row' }, [
          h('b', null, stageText),
          h('div', { class: 'btn-group' }, [
            d.inPocket
              ? h('button', { type: 'button', class: 'mini-btn on', onclick: () => act('pocket leave', true) }, '離開空間')
              : d.stage > 0
                ? h('button', { type: 'button', class: 'mini-btn', onclick: () => act('pocket enter', true) }, '進入空間')
                : null,
            d.canOpen ? h('button', { type: 'button', class: 'mini-btn', onclick: () => send('pocket open') }, '開闢芥子') : null,
            d.canRefineHuazhi ? h('button', { type: 'button', class: 'mini-btn', onclick: () => send('pocket refine') }, '煉化花枝洞天') : null,
          ].filter(Boolean)),
        ]),
        h('p', { class: 'note' }, `靈氣加成：+${auraPct}%｜可用房間：${d.roomCount || rooms.length} 間${d.returnRoomName ? `｜返回點：${d.returnRoomName}` : ''}`),
        h('p', { class: 'note' }, '三階進化：芥子空間（2 房／+5%）→ 花枝空間（5 房／含淬體室）→ 掌天洞天（7 房／+10%）。戰鬥中禁止遁入。'),
      ]),
      d.inPocket && d.dualCult ? h('div', { class: 'partner-card' }, [
        h('div', { class: 'card-row' }, [
          h('b', null, `空間道侶雙修・${d.dualCult.stage?.name || '初試雲雨'}（×${(Number(d.dualCult.venueMult) || 1).toFixed(2)}）`),
          h('button', {
            type: 'button', class: 'mini-btn on',
            disabled: !d.dualCult.canHere || !arr(d.dualCult.eligible).length || !!S.vitals?.fighting,
            title: d.dualCult.reason || '與道侶雙修，提升修為、武功經驗與默契',
            onclick: () => send('shuangxiu'),
          }, '與道侶雙修'),
        ]),
        h('p', { class: 'note' }, `累計 ${d.dualCult.count || 0} 次｜契合點 ${d.dualCult.points || 0}${d.dualCult.stage?.nextMinPts ? `/${d.dualCult.stage.nextMinPts}` : ''}｜消耗靈石 ${d.dualCult.cost || 0} 或養元丹藥（${d.dualCult.pillHint || ''}）`),
        arr(d.dualCult.eligible).length
          ? h('div', { class: 'equip-tags' }, arr(d.dualCult.eligible).map((pt) => h('button', {
            type: 'button', class: 'mini-chip',
            disabled: !!S.vitals?.fighting,
            onclick: () => send(`shuangxiu ${pt.id}`),
          }, `${pt.name}${pt.intimacy ? `・${pt.intimacy}次` : ''}`)))
          : h('p', { class: 'note' }, d.dualCult.reason || '尚未有可共修道侶。'),
      ]) : null,
      rooms.length ? h('h3', { class: 'sub-title' }, `空間房間（${rooms.length}）`) : null,
      rooms.length ? h('ul', { class: 'list' }, rooms.map((r) => h('li', { class: 'fabao-card compact' }, [
        h('div', { class: 'card-row' }, [
          h('span', null, `${r.name}${r.hasTemper ? '〔淬體〕' : ''}${r.hasHerbs ? '〔靈藥〕' : ''}${r.current ? '（目前所在）' : ''}`),
          h('button', { type: 'button', class: 'mini-btn', disabled: r.current, onclick: () => act(`pocket tp ${r.localId}`, true) }, '前往'),
        ]),
      ]))) : null,
      h('div', { class: 'subpanel-head' }, [
        h('h3', { class: 'sub-title' }, `空間駐留道侶（${partners.length}）`),
        d.pendingLootTotal > 0 ? h('button', { type: 'button', class: 'mini-btn on', onclick: () => send('partner collect') }, `一鍵領取靈草（${d.pendingLootTotal}）`) : null,
      ].filter(Boolean)),
      partners.length ? h('ul', { class: 'list' }, partners.map((pt) => h('li', { class: 'partner-card compact' }, [
        h('div', { class: 'card-row' }, [
          h('span', null, `${pt.name}・${pt.roomName}${pt.pendingLootCount ? `（待領 ${pt.pendingLootCount}）` : ''}`),
          h('div', { class: 'btn-group' }, [
            pt.pendingLootCount ? h('button', { type: 'button', class: 'mini-btn', onclick: () => send(`partner collect ${pt.id}`) }, '領取') : null,
            h('button', { type: 'button', class: 'mini-btn', onclick: () => send(`partner recall ${pt.id}`) }, '召回'),
          ].filter(Boolean)),
        ]),
      ]))) : empty('尚未將道侶安置於隨身空間；可至「雙修」分頁點選「放飛空間」。'),
    ].filter(Boolean));
  }

  function renderFabao() {
    const box = tabPanel('fabao');
    const d = S.fabao;
    if (!box) return;
    if (!d) return rerender(box, [empty('尚未取得法寶資料。')]);
    const n = d.natal || {};
    const wheel = arr(d.wheel);
    const choices = arr(d.choices);
    const temperMats = arr(d.temperMats);
    const fl = d.flame;
    rerender(box, [
      panelHeader('法寶／煉器・本命、輪盤、淬體與異火', 'fabao', d.guide, renderFabao),
      guideBox('fabao', d.guide),
      h('div', { class: 'fabao-card' }, [
        h('div', { class: 'card-row' }, [
          h('b', null, `${n.name || '青竹蜂雲劍'}（${n.count || 72} 口）`),
          h('button', { type: 'button', class: 'mini-btn', onclick: () => send('fabao temper') }, '溫養'),
        ]),
        h('p', { class: 'note' }, `劍陣溫養：${n.temper || 0}/${n.temperMax || 5}｜百脈煉寶：${n.bodyTemper || 0}/${n.bodyTemperMax || 9}`),
        h('p', { class: 'note' }, `大庚劍陣：${n.dageng ? '已解鎖' : '待 3 層'}｜辟邪神雷：${n.bixie ? '已解鎖' : '待 5 層'}`),
        d.natal2 ? h('p', { class: 'note' }, `第二本命：${d.natal2.name}`) : null,
      ]),
      h('div', { class: 'fabao-card' }, [
        h('div', { class: 'card-row' }, [
          h('b', null, `法寶輪盤（${d.used || 0}/${d.wheelLimit || 6}・同御 ${d.activeLimit || 0}）`),
          h('button', {
            type: 'button', class: `mini-btn${d.auto ? ' on' : ''}`,
            onclick: () => send(`fabao auto ${d.auto ? 'off' : 'on'}`),
          }, d.auto ? '自動御使：開' : '自動御使：關'),
        ]),
        h('ul', { class: 'slot-list' }, wheel.map((w) => h('li', { class: 'slot-row' }, [
          h('span', null, `第 ${w.slot} 格：${w.name || '（空）'}`),
          w.name ? h('button', { type: 'button', class: 'mini-btn', onclick: () => send(`fabao unequip ${w.name}`) }, '卸下') : null,
        ]))),
      ]),
      h('div', { class: 'fabao-card' }, [
        h('div', { class: 'card-row' }, [
          h('b', null, `安全淬體（僅白名單耗材 ${temperMats.length}）`),
          h('button', { type: 'button', class: 'mini-btn', onclick: () => send('temper') }, '自動淬體'),
        ]),
        temperMats.length
          ? h('div', { class: 'equip-tags' }, temperMats.map((m) => h('button', {
            type: 'button', class: 'mini-chip',
            onclick: () => send(m.rare ? `temper ${m.name} yes` : `temper ${m.name}`),
            title: m.rare ? '稀缺高階耗材（需確認）' : '使用此淬體耗材',
          }, `${m.name}${m.rare ? '（稀缺）' : ''}`)))
          : h('p', { class: 'note' }, '背包暫無白名單淬體耗材；已裝備、武器防具與鎖定物品均受硬性保護絕不誤吃。'),
      ]),
      fl ? h('div', { class: 'fabao-card' }, [
        h('div', { class: 'card-row' }, [
          h('b', null, `異火／靈火：${fl.active || '未點燃'}`),
          h('button', { type: 'button', class: 'mini-btn', onclick: () => send('flame') }, '查看異火'),
        ]),
        arr(fl.owned).length ? h('p', { class: 'note' }, `已收錄：${arr(fl.owned).join('、')}`) : h('p', { class: 'note' }, '尚未收錄異火或靈火。'),
      ]) : null,
      h('div', { class: 'btns' },
        h('button', { type: 'button', class: 'mini-btn', onclick: () => send('guide wuzi') }, '五子同心魔指引'),
        h('button', { type: 'button', class: 'mini-btn', onclick: () => send('guide yuanci') }, '元磁神光指引')),
      h('h3', { class: 'sub-title' }, '可入輪盤法寶'),
      h('ul', { class: 'list' }, choices.map((c) => h('li', { class: 'fabao-card' }, [
        h('div', { class: 'card-row' }, [
          h('span', null, `${c.name}${c.equipped ? '（已裝）' : c.owned ? '（持有）' : ''}`),
          c.equipped
            ? h('button', { type: 'button', class: 'mini-btn', onclick: () => send(`fabao unequip ${c.name}`) }, '卸下')
            : h('button', { type: 'button', class: 'mini-btn', onclick: () => send(`fabao equip ${c.name}`) }, '裝入輪盤'),
        ]),
        c.desc ? h('p', { class: 'note' }, c.desc) : null,
      ]))),
    ].filter(Boolean));
  }

  let partnerPoolTab = 'all';
  let partnerFind = '';
  const REL_MODE_LABEL = { pocket: '空間', station: '駐地', roam: '漫遊' };
  function renderPartner() {
    const box = tabPanel('partner');
    const d = S.partner;
    if (!box) return;
    if (!d) return rerender(box, [empty('尚未取得雙修資料。')]);
    const active = arr(d.active);
    const bench = arr(d.bench);
    const released = arr(d.released);
    const invGear = arr(d.invGear);
    const q = partnerFind.trim();
    const pool = arr(d.pool).filter((w) => (partnerPoolTab === 'all' || w.pool === partnerPoolTab)
      && (!q || `${w.name}${w.style || ''}${arr(w.roots).map((r) => r.label).join('')}`.includes(q)));
    const makeEquipUI = (w) => {
      const sel = invGear.length
        ? h('select', { class: 'mini-sel', 'aria-label': `給${w.name}穿戴裝備` },
          invGear.map((it) => h('option', { value: it.key }, `${it.name}（${EQUIP_SLOT_LABEL[it.slot] || it.slot}${it.reqName ? `・${it.reqName}` : ''}）`)))
        : null;
      return h('div', { class: 'equip-block' }, [
        h('div', { class: 'equip-tags' }, Object.entries(EQUIP_SLOT_LABEL).map(([sl, lbl]) => {
          const eq = w.equip?.[sl];
          return eq ? h('button', {
            type: 'button', class: 'mini-chip', title: `點擊卸下${eq.name}`,
            onclick: () => send(`partner unequip ${w.id} ${sl}`),
          }, `${lbl}:${eq.name} ✕`) : null;
        }).filter(Boolean)),
        sel ? h('div', { class: 'card-row' }, [
          sel,
          h('button', { type: 'button', class: 'mini-btn', onclick: () => send(`partner equip ${w.id} ${sel.value}`) }, '給裝備'),
        ]) : null,
      ]);
    };
    const renderCard = (w, isActive) => h('li', { class: 'partner-card' }, [
      h('div', { class: 'card-row' }, [
        h('b', null, `${w.name}（L${w.level}・×${w.mul}）`),
        h('div', { class: 'btn-group' }, [
          d.dualCult?.canHere && d.learned ? h('button', {
            type: 'button', class: 'mini-btn on', disabled: !!S.vitals?.fighting,
            onclick: () => send(`shuangxiu ${w.id}`),
          }, '雙修') : null,
          h('button', {
            type: 'button', class: 'mini-btn',
            onclick: () => send(`partner ${isActive ? 'bench' : 'active'} ${w.id}`),
          }, isActive ? '轉後備' : '設隨行'),
          h('button', { type: 'button', class: 'mini-btn', onclick: () => send(`partner release ${w.id} pocket`) }, '空間'),
          h('button', { type: 'button', class: 'mini-btn', onclick: () => send(`partner release ${w.id} station here`) }, '駐地'),
          h('button', { type: 'button', class: 'mini-btn', onclick: () => send(`partner release ${w.id} roam`) }, '漫遊'),
        ].filter(Boolean)),
      ]),
      h('p', { class: 'note' }, `${w.title}${w.style ? `｜流派：${w.style}` : ''}｜反哺 +${w.pct}%｜共修 ${w.intimacy || 0} 次${arr(w.roots).length ? `｜靈根：${arr(w.roots).map((r) => r.label).join('・')}` : ''}`),
      w.appearance ? h('p', { class: 'note' }, `風姿：${w.appearance}`) : null,
      h('p', { class: 'note' }, `HP ${w.hp || 0}/${w.maxHp || 0}｜攻 ${w.atk || 0}／防 ${w.def || 0}（等級同步玩家八成）`),
      w.skill ? h('p', { class: 'note' }, `主動：${w.skill}${w.passive ? `｜後備：${w.passive}` : ''}`) : null,
      w.gear?.count ? h('p', { class: 'note' }, `裝備加成：攻+${w.gear.dmg}／甲+${w.gear.ac}`) : null,
      makeEquipUI(w),
    ]);
    const eff = d.effectiveRoots;
    const cultPct = d.cultivateRateBonus ? Math.round(d.cultivateRateBonus * 100) : 0;
    const dc = d.dualCult;
    rerender(box, [
      panelHeader('雙修・《顛鳳》＆《引龍》＆《涅磐》', 'partner', d.guide, renderPartner),
      guideBox('partner', d.guide),
      h('div', { class: 'partner-card' }, [
        h('p', { class: 'note' }, `《顛鳳培元功》：${d.learned ? `已修成（第 ${Math.max(1, d.tier)} 重・${d.tierName}）` : '未修成（L20+ 持玉簡）'}｜總反哺 +${d.totalPct || 0}%`),
        h('p', { class: 'note' }, `《引龍訣》：${d.yinlongLearned ? '已修成' : '未修成（持《引龍訣》玉簡）'}${d.bothArts && !d.triArts ? '｜【龍鳳和鳴】雙心法協同生效' : ''}${cultPct ? `｜打坐轉化 +${cultPct}%` : ''}`),
        h('p', { class: 'note' }, `《涅磐聖靈大法》：${d.niepanLearned ? `已修成（天鳳體質改易・不死火鳳重生${d.niepanRebirthReady ? '就緒' : '冷卻中'}）` : '未修成（L987+ 持《涅磐聖靈大法》玉簡）'}${d.triArts ? '｜【三法涅槃・鳳鳴九天】' : ''}`),
        d.moSistersBonus ? h('p', { class: 'note' }, `【墨府三嬌】連攜反哺 +${d.moSistersBonus}%`) : null,
        h('div', { class: 'btn-group' }, [
          !d.learned ? h('button', { type: 'button', class: 'mini-btn', onclick: () => send('partner learn') }, '修習顛鳳培元功') : null,
          !d.yinlongLearned ? h('button', { type: 'button', class: 'mini-btn', onclick: () => send('partner learn yinlong') }, '修習引龍訣') : null,
          !d.niepanLearned ? h('button', { type: 'button', class: 'mini-btn', onclick: () => send('partner learn niepan') }, '修習涅磐聖靈大法') : null,
        ].filter(Boolean)),
      ]),
      dc ? h('div', { class: 'partner-card' }, [
        h('div', { class: 'card-row' }, [
          h('b', null, `洞府／芥子空間・道侶雙修（${dc.stage?.name || '初試雲雨'}）`),
          h('button', {
            type: 'button', class: 'mini-btn on',
            disabled: !dc.canHere || !d.learned || !arr(dc.eligible).length || !!S.vitals?.fighting,
            title: dc.reason || '於洞府或隨身空間與道侶雙修',
            onclick: () => send('shuangxiu'),
          }, '與道侶雙修'),
        ]),
        h('p', { class: 'note' }, `累計 ${dc.count || 0} 次｜契合點 ${dc.points || 0}${dc.stage?.nextMinPts ? `/${dc.stage.nextMinPts}` : ''}｜${dc.canHere ? `${dc.venueName}（×${(Number(dc.venueMult) || 1).toFixed(2)}）` : '外部世界（須先進入洞府或隨身空間）'}｜靈石 ${dc.cost || 0}`),
        dc.canHere && arr(dc.eligible).length
          ? h('div', { class: 'equip-tags' }, arr(dc.eligible).map((pt) => h('button', {
            type: 'button', class: 'mini-chip',
            disabled: !d.learned || !!S.vitals?.fighting,
            onclick: () => send(`shuangxiu ${pt.id}`),
          }, `${pt.name}${pt.intimacy ? `・${pt.intimacy}次` : ''}`)))
          : h('p', { class: 'note' }, dc.reason || '尚無可共修道侶。'),
      ]) : null,
      eff ? h('div', { class: 'partner-card' }, [
        h('b', null, '靈根共鳴總覽'),
        h('p', { class: 'note' }, eff.hasFiveElements
          ? '五行齊全（可無反噬修煉《元磁神光》）'
          : `五行尚缺：${arr(eff.missingFive).join('、')}`),
        arr(eff.resonances).length
          ? h('div', { class: 'equip-tags' }, arr(eff.resonances).map((r) =>
            h('span', { class: 'mini-chip' }, `${r.label} ×${r.count}（+${r.bonusPct}%）`)))
          : h('p', { class: 'note' }, '尚無重複同源靈根共鳴。'),
      ]) : null,
      fold('pt-active', `隨行道侶（${active.length}/${d.activeLimit || 3}）`, active.length ? h('ul', { class: 'list' }, active.map((w) => renderCard(w, true))) : empty('尚未指派隨行道侶。'), { note: '100% 反哺' }),
      fold('pt-bench', `後備欄（${bench.length}）`, bench.length ? h('ul', { class: 'list' }, bench.map((w) => renderCard(w, false))) : empty('後備欄為空。'), { note: '30% 被動' }),
      fold('pt-free', `放飛道侶（${released.length}）`, released.length ? h('ul', { class: 'list' }, released.map((rel) => h('li', { class: 'partner-card compact' }, [
        h('div', { class: 'card-row' }, [
          h('span', null, `${rel.name}〔${REL_MODE_LABEL[rel.mode] || rel.mode}〕・${rel.roomName}${rel.pendingLootCount ? `（待領 ${rel.pendingLootCount}）` : ''}`),
          h('div', { class: 'btn-group' }, [
            rel.pendingLootCount ? h('button', { type: 'button', class: 'mini-btn', onclick: () => send(`partner collect ${rel.id}`) }, '領取') : null,
            h('button', { type: 'button', class: 'mini-btn', onclick: () => send(`partner recall ${rel.id}`) }, '召回'),
          ].filter(Boolean)),
        ]),
      ]))) : empty('尚無放飛道侶。'), { note: '15% 遠程心印' }),
      fold('pt-pool', `三界可結侶道侶（${arr(d.pool).length}，皆成年）`, [
        h('p', { class: 'note' }, '親至對方所在地，或自身等級達到對方等級後即可收錄。'),
        h('input', {
          type: 'search', class: 'sect-search', 'data-fk': 'pt-find', placeholder: '找名字、流派或靈根', 'aria-label': '搜尋道侶', value: partnerFind,
          oninput: (e) => { partnerFind = e.target.value; if (!e.isComposing) renderPartner(); }, oncompositionend: () => renderPartner(),
        }),
        h('div', { class: 'inv-tabs' }, [['all', '全部'], ['renjie', '人界'], ['lingjie', '靈界'], ['xianjie', '仙界']].map(([k, lbl]) =>
          h('button', { type: 'button', class: partnerPoolTab === k ? 'on' : '', onclick: () => { partnerPoolTab = k; renderPartner(); } }, lbl))),
        pool.length ? h('ul', { class: 'list' }, pool.map((w) => h('li', { class: 'partner-card compact', title: w.appearance || '' }, [
          h('div', { class: 'card-row' }, [
            h('span', null, `${w.name}（L${w.level}×${w.mul}${arr(w.roots).length ? `・${arr(w.roots).map((r) => r.label).join('')}` : ''}${w.style ? `・${w.style}` : ''}）`),
            w.recruited
              ? h('span', { class: 'note' }, w.active ? '隨行中' : '已收錄')
              : h('button', { type: 'button', class: 'mini-btn', onclick: () => send(`dualcult ${w.id}`) }, '結侶'),
          ]),
        ]))) : empty('沒有符合的道侶。'),
      ]),
    ].filter(Boolean));
  }

  function renderPuppet() {
    const box = tabPanel('puppet');
    const d = S.puppet;
    if (!box) return;
    if (!d) return rerender(box, [empty('尚未取得傀儡資料。')]);
    const slots = arr(d.slots);
    const choices = arr(d.choices);
    const invGear = arr(d.invGear);
    const avatars = arr(d.avatars);
    const firstEmpty = (slots.find((x) => x.empty)?.slot) || 1;
    rerender(box, [
      panelHeader('傀儡＆身外化身・五槽數值狀態（玩家九成）', 'puppet', d.guide, renderPuppet),
      guideBox('puppet', d.guide),
      d.pet?.active ? h('div', { class: 'puppet-card' }, [
        h('p', { class: 'note' }, `【輔助化身】${d.pet.active.name}${d.pet.active.isLiuji ? '（六魔全效啟用中）' : ''}｜已收錄靈寵 ${d.pet.count || 0} 隻`),
      ]) : null,
      d.pet?.renjie ? fold('rj-pets', `人界靈寵（${arr(d.pet.renjie.pets).filter((x) => x.owned).length}/${arr(d.pet.renjie.pets).length}｜${d.pet.renjie.ascended ? '常駐被動／洞府護法' : d.pet.renjie.activeName ? `出戰：${d.pet.renjie.activeName}` : '未啟用'}）`, [
        h('div', { class: 'card-row' }, [
          h('p', { class: 'note' }, d.pet.renjie.ascended
            ? '已飛昇（或靈仙靈寵出戰中）：圖鑑被動常駐、不再雙重出擊，可派駐為洞府護法（八成戰力＋靈脈防務增幅）。'
            : '達門檻或持靈寵卵自動收服（亦可點擊收服）；啟用後可於戰鬥中觸發專屬主動神通與增傷。'),
          h('div', { class: 'btn-group' }, [
            !d.pet.renjie.ascended && d.pet.renjie.activeKey ? h('button', { type: 'button', class: 'mini-btn', onclick: () => send('pet renjie rest') }, '休整') : null,
            h('button', { type: 'button', class: 'mini-btn', onclick: () => send('guide pet') }, '靈寵導引'),
          ].filter(Boolean)),
        ]),
        h('ul', { class: 'list' }, arr(d.pet.renjie.pets).map((rp) => h('li', { class: 'puppet-card compact' }, [
          h('div', { class: 'card-row' }, [
            h('span', null, `${rp.guardCave ? '⛨' : rp.active ? '★' : rp.owned ? '✔' : '○'} ${rp.name}（${rp.guardCave ? `護法：${rp.guardCave}` : rp.active ? '出戰中' : rp.owned ? (d.pet.renjie.ascended ? '常駐被動' : '已收服') : `未收服・L${rp.minLevel}+`}）`),
            h('div', { class: 'btn-group' }, [
              rp.guardCave
                ? h('button', { type: 'button', class: 'mini-btn', onclick: () => send(`cave unguard ${rp.name}`) }, '撤回')
                : rp.active
                  ? h('button', { type: 'button', class: 'mini-btn', onclick: () => send('pet renjie rest') }, '休整')
                  : rp.owned
                    ? (d.pet.renjie.ascended
                      ? h('button', { type: 'button', class: 'mini-btn', onclick: () => send(`cave guard pet ${rp.name}`) }, '派駐洞府')
                      : h('button', { type: 'button', class: 'mini-btn', onclick: () => send(`pet active ${rp.name}`) }, '出戰'))
                    : h('button', { type: 'button', class: 'mini-btn', onclick: () => send(`pet tame ${rp.name}`) }, '收服'),
            ]),
          ]),
          h('p', { class: 'note' }, `被動：${rp.bonus}｜神通【${rp.skillName}】：${rp.skillDesc}${rp.owned ? '' : `（出處：${rp.where}）`}`),
        ]))),
      ]) : null,
      h('div', { class: 'puppet-card' }, [
        h('div', { class: 'card-row' }, [
          h('span', null, `模式：${d.avatarMode}｜陣型：${d.formation}`),
          h('div', { class: 'btn-group' }, [
            h('button', { type: 'button', class: `mini-btn${d.avatarMode === '攻伐' ? ' on' : ''}`, onclick: () => send('avatar mode 攻伐') }, '攻伐'),
            h('button', { type: 'button', class: `mini-btn${d.avatarMode === '替劫' ? ' on' : ''}`, onclick: () => send('avatar mode 替劫') }, '替劫'),
            h('button', { type: 'button', class: 'mini-btn', onclick: () => send('puppet repair all') }, '全修復'),
          ]),
        ]),
        h('p', { class: 'note' }, d.passiveHint || ''),
      ]),
      h('ul', { class: 'list' }, slots.map((s) => {
        if (s.empty) {
          const sel = h('select', { class: 'mini-sel', 'aria-label': `選擇第${s.slot}槽傀儡` },
            choices.filter((c) => !c.deployed).map((c) => h('option', { value: c.name }, `${c.name}（L${c.minLevel}+）`)));
          return h('li', { class: 'puppet-card empty-slot' }, [
            h('div', { class: 'card-row' }, [
              h('span', null, `第 ${s.slot} 槽（空）`),
              sel,
              h('button', { type: 'button', class: 'mini-btn', onclick: () => send(`deploy ${s.slot} ${sel.value}`) }, '部署'),
            ]),
          ]);
        }
        const eqSel = invGear.length
          ? h('select', { class: 'mini-sel', 'aria-label': `給${s.name}穿戴裝備` },
            invGear.map((it) => h('option', { value: it.key }, `${it.name}（${EQUIP_SLOT_LABEL[it.slot] || it.slot}${it.reqName ? `・${it.reqName}` : ''}）`)))
          : null;
        const qNext = s.quhun?.next;
        const healCmd = s.isAvatar ? `avatar heal ${s.slot}` : `puppet repair ${s.slot}`;
        const recallCmd = s.isAvatar ? `avatar recall ${s.slot}` : `deploy recall ${s.slot}`;
        const equipCmd = (val) => (s.isAvatar ? `avatar equip ${s.slot} ${val}` : `puppet equip ${s.slot} ${val}`);
        const unequipCmd = (sl) => (s.isAvatar ? `avatar unequip ${s.slot} ${sl}` : `puppet unequip ${s.slot} ${sl}`);
        return h('li', { class: 'puppet-card' }, [
          h('div', { class: 'card-row' }, [
            h('b', null, `第 ${s.slot} 槽：${s.name}（L${s.level}）`),
            h('div', { class: 'btn-group' }, [
              s.hp < s.maxHp ? h('button', { type: 'button', class: 'mini-btn', onclick: () => send(healCmd) }, '修復') : null,
              h('button', { type: 'button', class: 'mini-btn', onclick: () => send(recallCmd) }, '收回'),
            ].filter(Boolean)),
          ]),
          bar(s.hp, s.maxHp, 'hp', `${s.name}氣血`),
          h('p', { class: 'note' }, `HP ${s.hp}/${s.maxHp}（${s.pct}%）｜攻 ${s.atk || 0}／防 ${s.def || 0}${s.gear?.count ? `（裝攻+${s.gear.dmg}／甲+${s.gear.ac}）` : ''}`),
          s.skills?.length ? h('p', { class: 'note' }, `絕學：${s.skills.join('、')}`) : null,
          qNext ? h('div', { class: 'quhun-box' }, [
            h('p', { class: 'note' }, `曲魂下一階：${qNext.name}（L${qNext.minLevel}${qNext.missing?.length ? `・缺：${qNext.missing.map((m) => `${m.name}[${m.source}]`).join('、')}` : ''}）`),
            qNext.canUpgrade ? h('button', { type: 'button', class: 'mini-btn upgrade-badge', onclick: () => send('quhun upgrade') }, '可進階') : null,
          ].filter(Boolean)) : null,
          h('div', { class: 'equip-tags' }, Object.entries(EQUIP_SLOT_LABEL).map(([sl, lbl]) => {
            const eq = s.equip?.[sl];
            return eq ? h('button', {
              type: 'button', class: 'mini-chip', title: `點擊卸下${eq.name}`,
              onclick: () => send(unequipCmd(sl)),
            }, `${lbl}:${eq.name} ✕`) : null;
          }).filter(Boolean)),
          eqSel ? h('div', { class: 'card-row' }, [
            eqSel,
            h('button', { type: 'button', class: 'mini-btn', onclick: () => send(equipCmd(eqSel.value)) }, '給裝備'),
          ]) : null,
        ].filter(Boolean));
      })),
      h('h3', { class: 'sub-title' }, `身外化身名冊（${avatars.length}｜${d.avatarUnlocked ? '已開啟掌門／十級妖獸煉化' : '未開啟'}）`),
      h('div', { class: 'btn-group' }, [
        !d.avatarUnlocked ? h('button', { type: 'button', class: 'mini-btn', onclick: () => send('avatar refine 曲魂') }, '分魂煉化曲魂') : null,
        d.hasJiuquLingshen && !d.hasZhixian ? h('button', { type: 'button', class: 'mini-btn upgrade-badge', onclick: () => send('avatar refine 芝仙') }, '煉製芝仙化身') : null,
        d.hasZhixian ? h('button', { type: 'button', class: 'mini-btn', onclick: () => send('avatar cultivate') }, '操縱修煉') : null,
      ].filter(Boolean)),
      avatars.length ? h('ul', { class: 'list' }, avatars.map((av) => h('li', { class: 'puppet-card compact' }, [
        h('div', { class: 'card-row' }, [
          h('span', null, `【化身】${av.name}（L${av.level}・HP ${av.hp}/${av.maxHp}${av.protoId === 'zhixian' ? (av.cultivating !== false ? '・操縱修煉中' : '・已暫停') : ''}）`),
          h('div', { class: 'btn-group' }, [
            av.protoId === 'zhixian'
              ? h('button', { type: 'button', class: 'mini-btn', onclick: () => send(`avatar cultivate ${av.cultivating !== false ? 'off' : 'on'}`) }, av.cultivating !== false ? '停修' : '啟修')
              : null,
            av.deployed
              ? h('button', { type: 'button', class: 'mini-btn', onclick: () => send(`avatar recall ${av.deployedSlot}`) }, `收回(${av.deployedSlot})`)
              : h('button', { type: 'button', class: 'mini-btn', onclick: () => send(`avatar deploy ${firstEmpty} ${av.name}`) }, '部署'),
            av.protoId !== 'quhun' ? confirmBtn('釋放', '確定釋放？', `avatar release ${av.name}`) : null,
          ].filter(Boolean)),
        ]),
      ]))) : empty('尚未煉化任何身外化身。'),
      d.healPaths?.length ? h('p', { class: 'note' }, `回血途徑：${d.healPaths.join('／')}`) : null,
    ].filter(Boolean));
  }

  function renderCultivate() {
    const box = tabPanel('cultivate');
    const d = S.cultivate;
    if (!box) return;
    if (!d) return rerender(box, [empty('尚未取得修煉資料。')]);
    const yc = d.yuanci || {};
    const fmtForm = d.formation || '未部署魔晶傀儡';
    rerender(box, [
      h('h2', { class: 'sec-title' }, '修煉・突破、打坐與陣法'),
      h('div', { class: 'fabao-card' }, [
        h('div', { class: 'card-row' }, [
          h('b', null, `${d.realmName || '凡人'}（L${d.level || 1}）`),
          h('button', { type: 'button', class: 'mini-btn on', disabled: !!d.inCombat, onclick: () => send('breakthrough') }, '嘗試突破'),
        ]),
        h('div', { class: 'stat' }, h('label', null, '氣血'), bar(d.hp, d.maxHp, 'hp', '氣血'), h('span', { class: 'num' }, `${d.hp ?? 0}/${d.maxHp ?? 0}`)),
        h('div', { class: 'stat' }, h('label', null, '精神'), bar(d.jing, d.maxJing, 'jing', '精神'), h('span', { class: 'num' }, `${d.jing ?? 0}/${d.maxJing ?? 0}`)),
        h('div', { class: 'stat' }, h('label', null, '內力'), bar(d.neili, d.maxNeili, 'neili', '內力'), h('span', { class: 'num' }, `${d.neili ?? 0}/${d.maxNeili ?? 0}`)),
        h('div', { class: 'btn-group' }, [
          h('button', { type: 'button', class: 'mini-btn', disabled: !!d.inCombat, onclick: () => send('dazuo auto') }, '打坐（氣血化內力）'),
          h('button', { type: 'button', class: 'mini-btn', disabled: !!d.inCombat, onclick: () => send('tuna') }, '一鍵吐納（tuna）'),
          h('button', { type: 'button', class: 'mini-btn', disabled: !!d.inCombat, onclick: () => send('wudao all') }, '悟道（潛能化修為）'),
          h('button', { type: 'button', class: 'mini-btn', onclick: () => send('lingjie abyss formation') }, '查看傀儡陣型'),
        ]),
        h('p', { class: 'note' }, `靈氣加成：隨身空間 +${d.pocketBonusPct || 0}%｜雙修／靈根 +${d.partnerBonusPct || 0}%`),
      ]),
      h('div', { class: 'fabao-card' }, [
        h('b', null, '《元磁神光》條件檢核'),
        h('p', { class: 'note' }, yc.learned
          ? '已習得《元磁神光》。'
          : yc.hasFiveElements
            ? '五行靈根齊全，可直接參悟（lingjie yuanci learn）。'
            : `尚缺靈根：${arr(yc.missingFive).length ? arr(yc.missingFive).join('、') : '需補齊金木水火土'}（雙修道侶、五行奇物或元磁神山皆可開機緣）。`),
        h('div', { class: 'btns' }, h('button', { type: 'button', class: 'mini-btn', onclick: () => send('guide yuanci') }, '修煉指引')),
      ]),
      h('div', { class: 'fabao-card' }, [
        h('b', null, `傀儡陣型：${fmtForm}`),
        h('p', { class: 'note' }, '陣型指令：lingjie abyss formation 重斬｜盾牆（需部署魔晶傀儡，L987+）。'),
      ]),
    ]);
  }

  function renderWuchang() {
    const box = tabPanel('wuchang');
    const d = S.wuchang;
    if (!box) return;
    if (!d) return rerender(box, [empty('尚未取得仙緣資料。')]);
    const asc = d.ascension || {};
    const lines = arr(d.questLines);
    rerender(box, [
      h('h2', { class: 'sec-title' }, '仙緣・無常盟、事件與飛昇'),
      h('div', { class: 'fabao-card' }, [
        h('div', { class: 'card-row' }, [
          h('b', null, d.joined ? `無常盟・面具「${d.mask || '未顯'}」` : '無常盟（尚未加入）'),
          h('div', { class: 'btn-group' }, [
            h('button', { type: 'button', class: 'mini-btn', onclick: () => send('mask') }, '面具／任務'),
            h('button', { type: 'button', class: 'mini-btn', onclick: () => send('mask auction') }, '拍賣會'),
          ]),
        ]),
        h('p', { class: 'note' }, `盟點：${fmt(d.points)}｜紅階權限：${d.redAccess ? '已解鎖' : '未解鎖'}｜仙元石：${fmt(d.xianyuanShi)}`),
      ]),
      h('div', { class: 'fabao-card' }, [
        h('b', null, `跨界飛昇節點（目前 L${d.level || 1}）`),
        h('p', { class: 'note' }, `人界 → 靈界（L987+）：${asc.toLingjie ? '條件達成' : `尚差 ${Math.max(0, 987 - (Number(d.level) || 1))} 級`}`),
        h('p', { class: 'note' }, `靈界 → 仙界（L2027+）：${asc.toXianjie ? '條件達成' : `尚差 ${Math.max(0, 2027 - (Number(d.level) || 1))} 級`}`),
      ]),
      h('h3', { class: 'sub-title' }, '靈／仙界核心劇情線'),
      lines.length ? h('ul', { class: 'list' }, lines.map((q) => h('li', { class: 'fabao-card compact' }, [
        h('div', { class: 'card-row' }, [
          h('span', null, `${q.done ? '✔' : '○'} ${q.name}`),
          h('span', { class: `tag ${q.done ? 'on' : ''}` }, q.plane === 'xianjie' ? '仙界' : '靈界'),
        ]),
      ]))) : empty('暫無劇情線資料。'),
    ]);
  }

  // ---------- 商店 ----------
  function onShop(d) {
    const had = !!S.shop;
    S.shop = d && typeof d === 'object' ? d : null;
    if (S.shop && !had && curTab !== 'shop') tabBtn('shop').classList.add('ping');
    if (!S.shop) tabBtn('shop').classList.remove('ping');
    if (!S.shop || !had) { sellSel.clear(); shopMode = 'buy'; }
    if (S.shop && curTab === 'shop') requestData('inv');
    paint('shop');
    applyTabs();
  }

  // v141 商店分類：全部／武器／防具／丹藥／秘笈奇珍
  // 「內閣」收遠超目前修為／身家的珍品，其他分類不列。
  const SHOP_TABS = [['all', '全部'], ['weapon', '武器'], ['armor', '防具'], ['consumable', '丹藥'], ['manual', '秘笈奇珍'], ['inner', '內閣']];
  let shopTab = 'all';
  const shopKind = (it) => (SHOP_TABS.some(([k]) => k === it.kind) ? it.kind : 'manual');

  let shopMode = 'buy';
  function renderShop() {
    const box = tabPanel('shop');
    const d = S.shop;
    if (!d) return rerender(box, [empty('這裡沒有商人。')]);
    const mode = arr(d.items).length ? shopMode : 'sell'; // 收購掌櫃沒有貨架，只能賣
    const modeBtn = (k, text) => h('button', {
      type: 'button', class: k === mode ? 'on' : '', 'aria-pressed': String(k === mode), 'data-fk': `shop:${k}`, disabled: k === 'buy' && !arr(d.items).length ? '' : null,
      onclick: () => { shopMode = k; if (k === 'sell') requestData('inv'); renderShop(); },
    }, text);
    const head = [
      h('div', { class: 'shop-mode', role: 'group', 'aria-label': '買賣' }, modeBtn('buy', '買東西'), modeBtn('sell', '賣東西')),
      h('div', { class: 'money' }, h('span', null, mode === 'sell' ? `賣給${d.keeper || '商人'}` : `${d.keeper || '商人'}的貨架`), h('span', null, `${CURRENCY} `, h('b', null, fmt(S.vitals?.gold ?? S.inv?.gold ?? 0)))),
    ];
    if (mode === 'sell') return rerender(box, [head, sellNodes()]);
    const gold = S.vitals?.gold ?? S.inv?.gold;
    const all = arr(d.items);
    const keeper = d.keeper || '商人';
    const front = all.filter((it) => !it.inner);
    const counts = { all: front.length, inner: all.length - front.length };
    for (const it of front) counts[shopKind(it)] = (counts[shopKind(it)] || 0) + 1;
    if (shopTab !== 'all' && !counts[shopTab]) shopTab = 'all';
    if (shopTab === 'all' && !front.length && counts.inner) shopTab = 'inner';
    const items = shopTab === 'inner' ? all.filter((it) => it.inner)
      : shopTab === 'all' ? front : front.filter((it) => shopKind(it) === shopTab);
    const tabs = h('div', { class: 'inv-tabs shop-tabs', role: 'tablist', 'aria-label': '商品分類' },
      SHOP_TABS.map(([k, label]) => h('button', {
        type: 'button', role: 'tab', class: k === shopTab ? 'on' : '', 'aria-selected': String(k === shopTab), 'data-fk': `shoptab:${k}`,
        disabled: k !== 'all' && !counts[k] ? '' : null,
        onclick: () => { shopTab = k; renderShop(); },
      }, `${label} ${counts[k] || 0}`)));
    rerender(box, [
      head,
      all.length ? tabs : null,
      items.length
        ? h('ul', { class: 'list' }, items.map((it) => {
          const price = Number(it.price) || 0;
          const poor = gold != null && price > gold;
          const locked = it.reqOk === false;
          return h('li', { class: 'card' },
            h('div', { class: 'row-main' },
              h('span', { class: 'name' }, it.name),
              h('span', { class: `price${poor ? ' bad' : ''}` }, `${fmt(price)} ${CURRENCY}`, poor ? h('span', { class: 'sr-only' }, '（錢不夠）') : null)),
            it.tier || it.reqText ? h('div', { class: 'shop-req' },
              it.tier ? h('span', { class: 'tag slot' }, it.tier) : null,
              it.reqText ? h('span', { class: `tag${locked ? ' warn' : ''}` }, locked ? `${it.reqText}（修為不足）` : it.reqText) : null) : null,
            it.stats ? h('div', { class: 'row-sub' }, it.stats) : null,
            h('div', { class: 'btns' },
              h('button', { type: 'button', 'data-fk': `b1:${it.ref}`, 'aria-label': `買一個${it.name}`, onclick: () => send(`buy ${it.ref}`) }, '買'),
              h('button', { type: 'button', 'data-fk': `b5:${it.ref}`, 'aria-label': `買五個${it.name}`, onclick: () => send(`buy ${it.ref} 5`) }, '買 5')));
        }))
        : empty(`${keeper}現在沒有東西可賣。`),
    ]);
  }

  // ---------- 圖形地圖 ----------
  const CELL = 40; // 一格的寬度（SVG 單位）
  const RS = 14; // 房間方塊的邊長
  const DIR_VEC = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0], northeast: [1, -1], northwest: [-1, -1], southeast: [1, 1], southwest: [-1, 1] };
  const DIR_CN = { north: '北', south: '南', east: '東', west: '西', northeast: '東北', northwest: '西北', southeast: '東南', southwest: '西南', up: '上', down: '下', enter: '進', out: '出' };
  const DIR_ORDER = Object.keys(DIR_CN);
  const M = { data: null, zone: null, byId: new Map(), pos: new Map(), floors: [0], viewZ: 0, cx: 0, cy: 0, scale: 1, w: 300, h: 260, fitPending: false, asked: null, listOn: store.get('maplist') === '1', floorNames: {}, layout: '', overview: false, overviewData: null, ovKey: '', ovSel: null };
  const zOf = (r) => Number(r?.z) || 0;
  // 可替換的外觀（圖形版的斜角地圖）。只換畫法：點擊、導航、清單、朗讀與排版資料都不變。
  //   at(x, y, z) → 畫面座標；reach 同時顯示上下幾層；depth(x, y, z) 繪製順序
  //   tile(sv, room, x, y, 狀態) 房間、badges(sv, x, y, [[字, 說明]]) 設施標記、link(sv, a, b, 種類) 連線；island(sv, box, 板塊, 狀態)、bridge(sv, a, b, 種類) 總覽
  let skin = null;
  // 平面圖：三界房間間距固定為兩格，地名直接寫在格子裡；舊世界間距不一，維持小方塊
  const CARD = { w: 74, h: 38, ky: 0.77 };
  const cardLines = (name) => {
    const c = [...String(name ?? '')];
    if (c.length <= 5) return [c.join('')];
    const k = c.length > 10 ? 5 : Math.ceil(c.length / 2);
    const rest = c.slice(k);
    return [c.slice(0, k).join(''), rest.length > 5 ? `${rest.slice(0, 4).join('')}…` : rest.join('')];
  };
  const placeOf = (r) => {
    const [x, y, n] = M.pos.get(String(r.id));
    return skin ? [...skin.at(x, y, zOf(r)), n] : [x, M.cards ? y * CARD.ky : y, n];
  };
  const floorName = (z) => M.floorNames?.[String(z)] || (z === 0 ? '地面' : z > 0 ? `上 ${z} 層` : `地下 ${-z} 層`);
  const shortName = (s) => {
    const a = [...String(s ?? '')];
    return a.length > 8 ? `${a.slice(0, 7).join('')}…` : a.join('');
  };
  const dirIdx = (d) => (DIR_ORDER.includes(d) ? DIR_ORDER.indexOf(d) : 99);
  const pts = (list) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

  function exitText(r) {
    return Object.keys(r.exits || {}).sort((a, b) => dirIdx(a) - dirIdx(b)).map((dir) => {
      const t = M.byId.get(String(r.exits[dir]));
      return `${DIR_CN[dir] || dir}（${t ? t.name : '區外'}）`;
    }).join('、');
  }
  function portalText(r) {
    return arr(r?.portals).map((po) => `傳送陣→${po.name || po.to}${po.zoneName ? `（${po.zoneName}）` : ''}`).join('、');
  }

  function setMap(d) {
    const rooms = arr(d?.rooms).filter((r) => r && r.id != null);
    const zone = rooms.length ? d.zone ?? d.name ?? '' : null;
    if (zone !== M.zone) { M.fitPending = true; M.overview = false; M.ovSel = null; }
    M.zone = zone;
    M.data = rooms.length ? d : null;
    M.preview = !!d?.preview;
    M.floorNames = d?.floorNames || {};
    M.layout = d?.layout || '';
    M.cards = M.layout === 'explicit-2d' || !!d?.pocket;
    // v129：三界地圖一律帶 overview（人界 11／靈界 12／仙界 16 板塊）；切回人界／仙界或舊世界無總覽時清掉殘留的靈界總覽。
    M.overviewData = d?.overview || null;
    if (!M.overviewData) M.overview = false;
    M.byId = new Map(rooms.map((r) => [String(r.id), r]));
    M.pos = new Map();
    // v129：三界（explicit-2d）直接使用房間顯式 (x,y,z) 座標排版，不再 BFS 攤平；舊世界仍用 ui.js 算好的 (x,y)。
    const groups = new Map();
    for (const r of rooms) {
      const k = `${Number(r.x) || 0},${Number(r.y) || 0},${zOf(r)}`;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(r);
    }
    for (const g of groups.values()) {
      g.forEach((r, i) => {
        const off = (i - (g.length - 1) / 2) * 0.36 * CELL;
        M.pos.set(String(r.id), [(Number(r.x) || 0) * CELL + off, (Number(r.y) || 0) * CELL + off, g.length]);
      });
    }
    M.floors = rooms.length ? [...new Set(rooms.map(zOf))].sort((a, b) => a - b) : [0];
    const cur = M.byId.get(S.roomId);
    // 不在這張圖上（查看別區）：從房間最多的樓層看起，同數時以地面優先
    const tally = new Map();
    for (const r of rooms) tally.set(zOf(r), (tally.get(zOf(r)) || 0) + 1);
    M.viewZ = cur ? zOf(cur) : [...M.floors].sort((a, b) => (tally.get(b) || 0) - (tally.get(a) || 0) || Math.abs(a) - Math.abs(b))[0];
    M.asked = null;
    paint('map');
  }

  function mapBounds(z) {
    let b = null;
    for (const r of M.byId.values()) {
      if (zOf(r) !== z) continue;
      const [x, y] = placeOf(r);
      if (!b) b = { x0: x, y0: y, x1: x, y1: y };
      else {
        b.x0 = Math.min(b.x0, x);
        b.y0 = Math.min(b.y0, y);
        b.x1 = Math.max(b.x1, x);
        b.y1 = Math.max(b.y1, y);
      }
    }
    return b;
  }

  function mapMeasure() {
    const r = svg.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      M.w = r.width;
      M.h = r.height;
      return true;
    }
    return false;
  }

  let lastScale = 0;
  let viewQueued = false;
  // 可移動的範圍：總覽圖貼齊邊緣；板塊圖讓邊上的房間也能拉到中間
  function clampView(snug) {
    let b;
    if (M.overview && M.overviewData) {
      const g = ovGeom();
      b = { x0: -4, y0: -4, x1: g.W + 4, y1: g.H + 4 };
      snug = true;
    } else if ((b = mapBounds(M.viewZ))) b = { x0: b.x0 - 60, y0: b.y0 - 50, x1: b.x1 + 60, y1: b.y1 + 50 };
    if (!b) return;
    const lim = (v, lo, hi, size) => (!snug ? clamp(v, lo + 50, hi - 50) : hi - lo <= size ? (lo + hi) / 2 : clamp(v, lo + size / 2, hi - size / 2));
    M.cx = lim(M.cx, b.x0, b.x1, M.w / M.scale);
    M.cy = lim(M.cy, b.y0, b.y1, M.h / M.scale);
  }

  function mapView() {
    clampView(false);
    const vw = M.w / M.scale;
    const vh = M.h / M.scale;
    const vb = `${(M.cx - vw / 2).toFixed(1)} ${(M.cy - vh / 2).toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`;
    if (svg.getAttribute('viewBox') !== vb) svg.setAttribute('viewBox', vb);
    // 放大到看得清楚時才顯示每個地點的名字；字的大小維持在約 11px（縮放倍率沒變就不動樣式）
    if (M.scale !== lastScale) {
      lastScale = M.scale;
      svg.classList.toggle('zoomed', M.scale >= (skin ? 0.8 : 1.35));
      svg.style.setProperty('--lf', `${(12 / M.scale).toFixed(2)}px`);
      svg.style.setProperty('--us', (1 / M.scale).toFixed(3)); // 圖示要維持固定大小時用的反向倍率
    }
  }
  // 拖曳與雙指縮放時每個畫格最多更新一次（Safari 每改一次 viewBox 就重畫整張 SVG）
  function queueView() {
    if (viewQueued) return;
    viewQueued = true;
    requestAnimationFrame(() => {
      viewQueued = false;
      mapView();
    });
  }

  // 置中在目前位置；不在地圖上就置中在這一層的中間
  function mapCenter() {
    if (M.overview && M.overviewData) return ovCenter();
    const cur = M.byId.get(S.roomId);
    const p = cur && placeOf(cur);
    // 隨身空間只有幾間房：置中整層，才看得到全部
    if (p && zOf(cur) === M.viewZ && !M.data?.pocket) {
      M.cx = p[0];
      M.cy = p[1];
      if (M.cards) clampView(true); // 在角落時不留大片空白
      return;
    }
    const b = mapBounds(M.viewZ);
    if (b) {
      M.cx = (b.x0 + b.x1) / 2;
      M.cy = (b.y0 + b.y1) / 2;
    }
  }

  function mapFit() {
    const measured = mapMeasure();
    if (M.fitPending && measured && M.data) {
      if (M.overview && M.overviewData) {
        // 總覽以寬度為準（文字維持可讀），上下用拖曳看
        if (ovKey() !== M.ovKey) overviewSvg();
        M.scale = 1;
        ovCenter();
        M.fitPending = false;
        mapView();
        return;
      }
      // 第一次看到這個區域：縮放到整層大致放得下（太大的區域就維持可讀的大小，靠拖曳）
      const b = mapBounds(M.viewZ);
      if (b) {
        const pad = M.cards ? 120 : CELL * 1.6;
        const s = Math.min(M.w / (b.x1 - b.x0 + pad), M.h / (b.y1 - b.y0 + pad));
        // 三界地圖一開始就要看得到每格的地名；放不下的部分用移動看
        M.scale = M.cards ? clamp(s, 1.02, 1.8) : clamp(s, 0.75, 1.6);
      }
      M.fitPending = false;
    }
    mapCenter();
    mapView();
  }

  // M-06 總覽圖版面：格子大小跟著地圖區實際尺寸走（字級固定、不靠縮放），板塊依原作方位排列，
  // 隨身空間是最後一列的整排虛線框。
  const OV_GAP = 6;
  const OV_MIN_H = 46;
  const ovKey = () => `${Math.floor(M.w)}x${Math.floor(M.h)}`;

  // 由北到南分列、每列由西到東。
  function ovOrder(blocks, cols) {
    const byNorth = [...blocks].sort((a, b) => (b.center?.[1] || 0) - (a.center?.[1] || 0) || (a.center?.[0] || 0) - (b.center?.[0] || 0));
    const rows = [];
    for (let i = 0; i < byNorth.length; i += cols) rows.push(byNorth.slice(i, i + cols).sort((a, b) => (a.center?.[0] || 0) - (b.center?.[0] || 0)));
    return rows;
  }

  function ovGeom() {
    const ov = M.overviewData;
    const blocks = arr(ov.blocks);
    const n = blocks.length;
    const W = Math.max(280, Math.floor(M.w) - 8);
    const avail = Math.floor(M.h) - 8;
    // 隨身空間優先填最後一列的空格；沒有兩格以上的空位才另起一列。
    const plan = (cols) => {
      const rows = Math.ceil(n / cols);
      const rest = rows * cols - n;
      const own = !!ov.pocket && rest < 2;
      return { cols, rows, rest, own, need: rows * (OV_MIN_H + OV_GAP) - OV_GAP + (own ? OV_MIN_H + OV_GAP : 0) };
    };
    // 矮視窗就多排幾欄（格寬不低於 62px）。
    let p = plan(M.w >= 620 ? 5 : M.w >= 340 ? 4 : 3);
    while (p.need > avail && (W - p.cols * OV_GAP) / (p.cols + 1) >= 62) p = plan(p.cols + 1);
    const { cols, rows, rest, own } = p;
    const boxW = Math.floor((W - (cols - 1) * OV_GAP) / cols);
    const spare = avail - (rows - 1) * OV_GAP;
    const pocketH = own ? Math.max(OV_MIN_H, Math.min(86, spare - rows * OV_MIN_H - OV_GAP)) : 0;
    const boxH = Math.max(OV_MIN_H, Math.min(96, Math.floor((spare - (own ? pocketH + OV_GAP : 0)) / Math.max(1, rows))));
    const boxes = new Map();
    ovOrder(blocks, cols).forEach((row, y) => row.forEach((b, x) => boxes.set(b.id, { x: x * (boxW + OV_GAP), y: y * (boxH + OV_GAP), w: boxW, h: boxH })));
    let H = rows * (boxH + OV_GAP) - OV_GAP;
    if (ov.pocket) {
      if (own) {
        boxes.set(ov.pocket.id, { x: 0, y: H + OV_GAP, w: W, h: pocketH });
        H += OV_GAP + pocketH;
      } else {
        const x = (cols - rest) * (boxW + OV_GAP);
        boxes.set(ov.pocket.id, { x, y: H - boxH, w: cols * (boxW + OV_GAP) - OV_GAP - x, h: boxH });
      }
    }
    return { cols, W, H, boxes };
  }

  // 板塊名最多兩行，放得下幾個字依格寬決定（字級 12px）。
  function ovWrap(text, width) {
    const per = Math.max(3, Math.floor((width - 8) / 12.2));
    const chars = [...String(text)];
    if (chars.length <= per) return [chars.join('')];
    const first = chars.slice(0, per).join('');
    const rest = chars.slice(per);
    return [first, rest.length <= per ? rest.join('') : `${rest.slice(0, per - 1).join('')}…`];
  }

  // 目前板塊置中；整張放得下時全部可見。
  function ovCenter() {
    const g = ovGeom();
    const box = g.boxes.get(M.zone);
    const vh = M.h / M.scale;
    const top = -4;
    const bottom = g.H + 4;
    M.cx = g.W / 2;
    M.cy = bottom - top <= vh ? (top + bottom) / 2 : clamp(box ? box.y + box.h / 2 : top, top + vh / 2, bottom - vh / 2);
  }

  // 危險度：會主動攻擊的敵人比玩家強 15 級以上畫紅框、5 級以上畫橘框
  function dangerClass(r) {
    const d = Number(r.danger) || 0;
    const p = Number(S.vitals?.power) || 0;
    if (!d || !p) return '';
    return d >= p + 15 ? ' deadly' : d >= p + 5 ? ' risky' : '';
  }

  function cardNode(r, x, y, cur, faint) {
    const lines = cardLines(r.name);
    return sv('g', null,
      sv('rect', { class: 'box', x: x - CARD.w / 2, y: y - CARD.h / 2, width: CARD.w, height: CARD.h, rx: 5 }),
      faint ? null : lines.map((t, i) => sv('text', { class: 'm-name', x, y: y + (lines.length > 1 ? -2.5 + i * 14 : 4.5) }, t)));
  }

  function roomNode(r, x, y, n, faint) {
    const id = String(r.id);
    const cur = id === S.roomId;
    const hit = n > 1 ? RS + 4 : CELL - 6;
    const dc = dangerClass(r);
    const hasPortal = !!(arr(r.portals).length || r.teleport);
    const flags = [];
    if (r.hasMaster) {
      const mList = arr(r.masterNames);
      flags.push(['師', mList.length ? `師父：${mList.join('、')}` : '有師父可拜師／學藝']);
    }
    if (r.hasShop) flags.push(['店', '有商店']);
    if (r.questTarget) flags.push(['任', '目前任務目標']);
    else if (r.hasQuest) flags.push(['任', '有任務可接']);
    if (r.safe) flags.push(['安', '安全區']);
    if (r.inn) flags.push(['宿', '可休息']);
    if (arr(r.partners).length) flags.push(['侶', `道侶：${r.partners.join('、')}`]);
    if (r.temper) flags.push(['淬', '可淬體']);
    if (r.herbs) flags.push(['藥', '靈藥園']);
    if (hasPortal) {
      const ptxt = arr(r.portals).map((po) => `傳送陣→${po.name || po.to}（${po.zoneName || ''}）`).join('、') || '傳送陣';
      flags.push(['傳', ptxt]);
    }
    const badges = faint ? null : skin ? skin.badges(sv, x, y, flags) : M.cards ? sv('g', { class: 'm-badges card-badges' }, flags.filter(([ch]) => ch !== '安' && ch !== '傳').slice(0, 4).map(([ch], i) => [
      sv('circle', { cx: x - CARD.w / 2 + 6 + i * 14, cy: y - CARD.h / 2 - 3, r: 6.5 }),
      sv('text', { x: x - CARD.w / 2 + 6 + i * 14, y: y - CARD.h / 2 }, ch)])) : sv('g', { class: 'm-badges' }, flags.map(([ch], i) =>
      sv('text', { x: x - RS / 2 + 3 + (i % 2) * 7, y: y - RS / 2 + 6 + Math.floor(i / 2) * 6 }, ch)));
    const tip = `${r.name ?? id}${faint ? `（${floorName(zOf(r))}）` : ''}${dc === ' deadly' ? '（危險！）' : dc === ' risky' ? '（小心）' : ''}${flags.length ? `　${flags.map(([, t]) => t).join('、')}` : ''}`;
    const portalMark = hasPortal && M.cards && !skin
      ? sv('polygon', { class: 'm-portal-mark', points: pts([[x + CARD.w / 2 - 2, y - 5], [x + CARD.w / 2 + 3, y], [x + CARD.w / 2 - 2, y + 5], [x + CARD.w / 2 - 7, y]]) })
      : hasPortal
      ? sv('polygon', { class: 'm-portal-mark', points: pts([[x + RS / 2 + 3, y - 3], [x + RS / 2 + 7, y], [x + RS / 2 + 3, y + 3], [x + RS / 2 - 1, y]]) })
      : null;
    return sv('g', { class: `m-room${cur ? ' cur' : ''}${faint ? ' faint' : ''}${dc}${r.inn ? ' inn' : ''}${r.questTarget ? ' quest-target' : ''}${hasPortal ? ' has-portal' : ''}`, 'data-id': id, 'data-teleport': hasPortal ? '1' : null },
      sv('title', null, tip),
      ...(skin ? [skin.tile(sv, r, x, y, { cur, faint, n, dz: zOf(r) - M.viewZ })] : [
        ...(M.cards ? [cardNode(r, x, y, cur, faint)] : [
        sv('rect', { class: 'hit', x: x - hit / 2, y: y - hit / 2, width: hit, height: hit }),
        cur ? sv('circle', { class: 'm-ring', cx: x, cy: y, r: RS * 0.9 }) : null,
        sv('rect', { class: 'box', x: x - RS / 2, y: y - RS / 2, width: RS, height: RS, rx: 3 }),
        ]),
      ]),
      badges, portalMark);
  }

  function stairMark(x, y, up) {
    const half = skin ? skin.rim : RS / 2;
    const card = M.cards && !skin;
    const cx = card ? x + CARD.w / 2 - 6 : x + half + 5;
    const cy = card ? y + (up ? -CARD.h / 2 - 3 : CARD.h / 2 + 3) : up ? y - half + 2 : y + half - 2;
    const a = 4;
    return sv('polygon', { class: 'm-stair', points: pts(up
      ? [[cx, cy - a], [cx - a, cy + a * 0.8], [cx + a, cy + a * 0.8]]
      : [[cx, cy + a], [cx - a, cy - a * 0.8], [cx + a, cy - a * 0.8]]) });
  }

  // 跨區出口：往外的短箭頭
  function arrowMark(x, y, dir) {
    const v = skin ? skin.at(dir[0], dir[1], 0) : dir;
    const len = Math.hypot(v[0], v[1]);
    const ux = v[0] / len;
    const uy = v[1] / len;
    // 格子是長方形：依方向取到邊框的距離
    const half = skin ? skin.rim : M.cards ? Math.min(CARD.w / 2 / (Math.abs(ux) || 1e-6), CARD.h / 2 / (Math.abs(uy) || 1e-6)) - 1 : RS / 2;
    const ex = x + ux * (half + 12);
    const ey = y + uy * (half + 12);
    return sv('g', { class: 'm-arrow' },
      sv('line', { x1: x + ux * (half + 3), y1: y + uy * (half + 3), x2: ex, y2: ey }),
      sv('polygon', { points: pts([[ex + ux * 5, ey + uy * 5], [ex - uy * 3.5, ey + ux * 3.5], [ex + uy * 3.5, ey - ux * 3.5]]) }));
  }

  function mapSummary() {
    const d = M.data;
    const cur = M.byId.get(S.roomId);
    const multi = M.floors.length > 1;
    if (M.overview && M.overviewData) {
      const pk = M.overviewData.pocket;
      return `${M.overviewData.title || '板塊總覽圖'}，共 ${M.overviewData.blocks?.length || 0} 大板塊、${M.overviewData.rooms?.length || 0} 個地點${pk ? `，另有隨身空間（${pk.stageName}）` : ''}。目前位於${cur?.name || '目前地點'}（${d.block || d.name || ''}）。`;
    }
    let s = `${d.name || d.zone || ''}地圖，共 ${M.byId.size} 個地點${multi ? `、${M.floors.length} 層` : ''}。`;
    if (cur) {
      s += `你在${cur.name}${multi ? `（${floorName(zOf(cur))}）` : ''}`;
      const ex = exitText(cur);
      s += ex ? `，可以往${ex}。` : '。';
      if (multi && zOf(cur) !== M.viewZ) s += `現在顯示的是${floorName(M.viewZ)}。`;
    } else s += '你目前的位置不在這張地圖上。';
    return s;
  }

  // v2.2／v129 三界總覽圖；v141 改為緊湊格子排版：房間光點依板塊內的相對方位放進格子。
  const ovText = (s, n) => {
    const a = [...String(s ?? '')];
    return a.length > n ? `${a.slice(0, n - 1).join('')}…` : a.join('');
  };

  function overviewSvg() {
    const ov = M.overviewData;
    const g = ovGeom();
    M.ovKey = ovKey();
    const root = sv('g', { class: 'ov-map' });
    const mid = (id) => { const b = g.boxes.get(id); return b ? [b.x + b.w / 2, b.y + b.h / 2] : null; };
    for (const l of arr(ov.links)) {
      const a = mid(l.a);
      const b = mid(l.b);
      if (a && b) root.append(skin ? skin.bridge(sv, a, b, l) : sv('line', { class: `ov-link${l.walk ? ' walk' : ' portal'}`, x1: a[0], y1: a[1], x2: b[0], y2: b[1] }));
    }
    for (const b of arr(ov.blocks)) {
      const box = g.boxes.get(b.id);
      const cur = b.id === M.zone;
      const lines = ovWrap(b.short || b.name, box.w);
      const top = 15 + lines.length * 14;
      const dots = !skin && box.h - top > 22 ? arr(ov.rooms).filter((r) => r.zone === b.id).map((r) => {
        const here = String(r.id) === S.roomId;
        return sv('circle', {
          class: `ov-dot${cur ? ' cur' : ''}${here ? ' here' : ''}`,
          cx: box.x + 8 + (Number(r.u) || 0) * (box.w - 16), cy: box.y + top + 8 + (1 - (Number(r.v) || 0)) * (box.h - top - 16), r: here ? 4 : 2,
        });
      }) : [];
      root.append(sv('g', {
        class: 'ov-hit', 'data-ov': b.id, tabindex: '0', role: 'button',
        'aria-label': `${b.name}（${b.levels}・${b.roomCount} 房）${cur ? '，你在這裡' : ''}`,
      },
        sv('title', null, `${b.name}（${b.levels}・${b.roomCount} 房）`),
        skin ? skin.island(sv, box, b, { cur, sel: M.ovSel === b.id, top }) : sv('rect', { class: `ov-block ov-k${b.index % 8}${cur ? ' cur' : ''}${M.ovSel === b.id ? ' sel' : ''}`, x: box.x, y: box.y, width: box.w, height: box.h, rx: 8 }),
        dots,
        lines.map((text, i) => sv('text', { class: `ov-block-name${cur ? ' cur' : ''}`, x: box.x + 5, y: box.y + 15 + i * 14 }, text)),
        sv('text', { class: 'ov-block-sub', x: box.x + 5, y: box.y + 15 + lines.length * 14 }, box.w >= 100 ? `${b.levels}・${b.roomCount}房` : b.levels)));
    }
    if (ov.pocket) root.append(pocketSvg(ov.pocket, g.boxes.get(ov.pocket.id)));
    svg.replaceChildren(root);
    svg.setAttribute('aria-label', mapSummary());
  }

  // 隨身空間：虛線框內畫出目前階級的房間平面圖
  function pocketSvg(pk, box) {
    const rooms = arr(pk.rooms);
    const at = (r) => [box.x + 40 + (Number(r.u) || 0) * (box.w - 80), box.y + 44 + (Number(r.v) || 0) * (box.h - 62)];
    const byId = new Map(rooms.map((r) => [r.id, r]));
    const links = [];
    for (const r of rooms) {
      for (const to of Object.values(r.exits || {})) {
        const t = byId.get(to);
        if (!t) continue;
        const [x1, y1] = at(r);
        const [x2, y2] = at(t);
        links.push(sv('line', { class: 'ov-pk-link', x1, y1, x2, y2 }));
      }
    }
    const note = pk.inPocket ? '你在這裡' : pk.stage > 0 ? '點一下進入' : pk.canOpen ? '點一下開闢' : 'L20 練氣初期可開闢';
    return sv('g', { class: 'ov-hit', 'data-ov': pk.id, tabindex: '0', role: 'button', 'aria-label': `${pk.name}・${pk.stageName}，${note}` },
      sv('title', null, `${pk.name}（${pk.stageName}）`),
      sv('rect', { class: `ov-pocket${pk.id === M.zone ? ' cur' : ''}`, x: box.x, y: box.y, width: box.w, height: box.h, rx: 12 }),
      sv('text', { class: `ov-block-name${pk.id === M.zone ? ' cur' : ''}`, x: box.x + 5, y: box.y + 15 }, ovText(`${pk.name}・${pk.stageName}`, Math.max(4, Math.floor((box.w - 8) / 12.2)))),
      sv('text', { class: 'ov-block-sub', x: box.x + 5, y: box.y + 29 }, ovText(note, Math.max(4, Math.floor((box.w - 8) / 11.2)))),
      box.h < 70 ? null : [links, rooms.map((r) => {
        const [x, y] = at(r);
        return [
          sv('circle', { class: `ov-pk-room${r.current ? ' cur' : ''}`, cx: x, cy: y, r: r.current ? 5 : 3.5 }),
          sv('text', { class: 'ov-pk-label', x, y: y + 14 }, ovText(String(r.name).split('・')[0], 7)),
        ];
      })]);
  }

  function mapRender() {
    const d = M.data;
    const multi = M.floors.length > 1;
    const zi = M.floors.indexOf(M.viewZ);
    const overviewOn = !!(d && M.overview && M.overviewData);
    $('#map-empty').hidden = !!d;
    $('#map-name').textContent = d ? overviewOn ? M.overviewData.title || '板塊總覽圖' : `${d.name || d.zone || '地圖'}${M.preview ? '（預覽，按 ◎ 返回）' : ''}` : '地圖';
    $('#map-wrap').classList.toggle('ov', overviewOn);
    $('#tp-map').classList.toggle('ov', overviewOn);
    svg.setAttribute('role', overviewOn ? 'group' : 'img');
    $('#map-floor').textContent = overviewOn ? `・${M.overviewData.blocks.length} 大板塊・${M.overviewData.rooms.length} 房` : d && multi ? `・${floorName(M.viewZ)}` : '';
    $('#map-zup').hidden = !multi || overviewOn;
    $('#map-zdown').hidden = !multi || overviewOn;
    $('#map-zup').disabled = zi < 0 || zi >= M.floors.length - 1;
    $('#map-zdown').disabled = zi <= 0;
    const ovBtn = $('#map-overview');
    if (ovBtn) {
      ovBtn.disabled = !M.overviewData;
      ovBtn.hidden = !M.overviewData;
      ovBtn.setAttribute('aria-pressed', String(overviewOn));
      ovBtn.textContent = overviewOn ? '板塊圖' : '總覽';
      const ovTitle = M.overviewData?.title || '板塊總覽圖';
      const ovBlocks = arr(M.overviewData?.blocks).length;
      ovBtn.title = overviewOn ? '回到目前板塊的 2D／垂直地圖' : (M.overviewData ? `切換${ovTitle}（${ovBlocks} 大板塊）` : '切換板塊總覽圖');
    }
    if (!d) {
      svg.replaceChildren();
      svg.setAttribute('aria-label', '尚未取得地圖');
      mapListRender();
      return;
    }
    // 隨身空間房少、間距大，房名一律顯示
    svg.classList.toggle('named', !!d.pocket && !overviewOn);
    if (overviewOn) {
      mapMeasure();
      overviewSvg();
      mapListRender();
      return;
    }
    const z = M.viewZ;
    const gOther = sv('g', { class: 'm-other' });
    const gLinks = sv('g', { class: 'm-links' });
    const gRooms = sv('g', { class: 'm-rooms' });
    const gMarks = sv('g', { class: 'm-marks' });
    const gLabels = sv('g', { class: 'm-labels' });
    const seen = new Set();
    let curNode = null;
    let curLabel = null;
    const taken = new Set([...M.byId.values()].filter((r) => zOf(r) === z).map((r) => placeOf(r).slice(0, 2).join()));
    // 斜角時由遠到近畫，近的蓋住遠的
    const order = [...M.byId.values()];
    if (skin) { const k = (r) => { const [x, y] = M.pos.get(String(r.id)); return skin.depth(x, y, zOf(r)); }; order.sort((a, b) => k(a) - k(b)); }
    for (const r of order) {
      const id = String(r.id);
      const [x, y, n] = placeOf(r);
      // 其他樓層淡淡地畫，不畫連線
      if (zOf(r) !== z) {
        // 格子較大：其他樓層只畫不會和這一層重疊的
        if (skin ? Math.abs(zOf(r) - z) <= skin.reach : !M.cards || !taken.has(`${x},${y}`)) gOther.append(roomNode(r, x, y, n, true));
        continue;
      }
      const marks = new Set();
      for (const [dir, raw] of Object.entries(r.exits || {})) {
        const to = String(raw);
        const t = M.byId.get(to);
        const v = DIR_VEC[dir];
        if (t && zOf(t) === z) {
          const key = id < to ? `${id}\n${to}` : `${to}\n${id}`;
          if (seen.has(key)) continue;
          seen.add(key);
          const [x2, y2] = placeOf(t);
          gLinks.append(skin ? skin.link(sv, [x, y], [x2, y2], v ? 'walk' : 'dash') : sv('line', { class: v ? 'm-link' : 'm-link dash', x1: x, y1: y, x2, y2 }));
        } else if (dir === 'up' || dir === 'down' || t) {
          // 上下樓：小三角
          const up = dir === 'up' || (dir !== 'down' && zOf(t) > z);
          if (marks.has(up)) continue;
          marks.add(up);
          if (skin && t && Math.abs(zOf(t) - z) <= skin.reach) { const [x2, y2] = placeOf(t); gLinks.append(skin.link(sv, [x, y], [x2, y2], 'stair')); }
          gMarks.append(stairMark(x, y, up));
        } else if (v) gMarks.append(arrowMark(x, y, v));
        else if (!marks.has('door')) {
          marks.add('door');
          gMarks.append(sv('circle', { class: 'm-door', cx: x - (M.cards && !skin ? CARD.w / 2 - 6 : RS / 2 + 4), cy: y + (M.cards && !skin ? CARD.h / 2 + 3 : RS / 2 + 4), r: 2.4 }));
        }
      }
      const node = roomNode(r, x, y, n, false);
      const label = M.cards && !skin ? sv('g') : sv('text', { class: id === S.roomId ? 'cur' : null, x, y: y + RS / 2 + (skin ? skin.labelGap : 3) }, shortName(r.name));
      if (id === S.roomId) {
        curNode = node;
        curLabel = label;
      } else {
        gRooms.append(node);
        gLabels.append(label);
      }
    }
    // 目前位置最後畫，疊在最上面
    if (curNode) gRooms.append(curNode);
    if (curLabel) gLabels.append(curLabel);
    svg.replaceChildren(gOther, gLinks, gRooms, gMarks, gLabels);
    svg.setAttribute('aria-label', mapSummary());
    mapListRender();
  }

  // 文字清單：地點名稱＋可以走的方向（螢幕閱讀器模式預設打開）
  function mapListRender() {
    const box = $('#map-list');
    box.hidden = !M.listOn;
    $('#map-listbtn').setAttribute('aria-pressed', String(M.listOn));
    if (!M.listOn) return;
    if (!M.data) return rerender(box, [empty('尚未取得地圖。')]);
    if (M.overview && M.overviewData) {
      const pk = M.overviewData.pocket;
      const [pkLabel, pkCmd] = !pk || pk.inPocket ? [] : pk.stage > 0 ? ['進入空間', 'pocket enter'] : pk.canOpen ? ['開闢空間', 'pocket open'] : [];
      rerender(box, [
        h('h2', { class: 'sec-title' }, `${M.overviewData.title || '板塊總覽圖'}（${M.overviewData.blocks.length} 大板塊）`),
        h('ul', null, M.overviewData.blocks.map((b) => h('li', { class: b.id === M.zone ? 'cur' : null },
          h('strong', null, b.name), h('span', { class: 'tag' }, b.levels), h('span', { class: 'exits' }, `${b.roomCount} 房${b.id === M.zone ? '・你目前的板塊' : ''}`))),
          pk ? h('li', { class: pk.id === M.zone ? 'cur' : null },
            h('strong', null, `${pk.name}・${pk.stageName}`),
            pkCmd ? h('button', { type: 'button', 'data-fk': 'map:pocket', onclick: () => act(pkCmd, true) }, pkLabel) : null,
            h('span', { class: 'exits' }, `${arr(pk.rooms).map((r) => r.name).join('、')}${pk.stage > 0 ? '' : '（尚未開闢，L20 起可開闢）'}`)) : null),
      ]);
      return;
    }
    const multi = M.floors.length > 1;
    const here = (r) => String(r.id) === S.roomId;
    const rooms = [...M.byId.values()].sort((a, b) => here(b) - here(a) || zOf(b) - zOf(a) || (Number(a.y) || 0) - (Number(b.y) || 0) || (Number(a.x) || 0) - (Number(b.x) || 0));
    rerender(box, [
      h('h2', { class: 'sec-title' }, `地點清單（${rooms.length}）`),
      h('ul', null, rooms.map((r) => {
        const id = String(r.id);
        const ex = exitText(r);
        const px = portalText(r);
        return h('li', { class: here(r) ? 'cur' : null },
          here(r)
            ? h('span', { class: 'map-here' }, `${r.name}（你在這裡）`)
            : h('button', { type: 'button', 'data-fk': `map:${id}`, 'aria-label': `走到${r.name}`, onclick: () => act(r.travelCmd || `travel ${id}`, true) }, r.name),
          multi ? h('span', { class: 'tag' }, floorName(zOf(r))) : null,
          r.questTarget ? h('span', { class: 'tag on' }, '目前任務目標') : null,
          arr(r.partners).length ? h('span', { class: 'tag on' }, `道侶：${r.partners.join('、')}`) : null,
          h('span', { class: 'exits' }, `${ex ? `出口：${ex}` : '沒有出口'}${px ? `｜${px}` : ''}`));
      })),
    ]);
  }

  // 移動了：跟著換樓層、置中
  function mapOnMove() {
    // 正在預覽別區時走動了：換回目前所在的地圖。
    if (M.preview) { M.preview = false; sendQuiet('ui map'); }
    const cur = M.byId.get(S.roomId);
    if (cur) M.viewZ = zOf(cur);
    if (!tabShown('map')) {
      if (M.data) dirty.add('map');
      return;
    }
    else if (M.data && S.roomId && M.asked !== S.roomId && curTab === 'map' && panelVisible()) {
      // 走到地圖外（換區域但還沒收到新地圖）：補要一次
      M.asked = S.roomId;
      requestData('map');
    }
    mapRender();
    mapCenter();
    mapView();
  }

  // 點總覽板塊：目前板塊→回板塊圖；其他板塊→高亮並列出地點；隨身空間→進出／開闢
  function overviewTap(g, id) {
    const ov = M.overviewData;
    if (!ov) return;
    const pk = ov.pocket;
    if (pk && id === pk.id) {
      const actions = pk.inPocket ? [['看看四周', 'look'], ['離開空間', 'pocket leave', 'walk']]
        : pk.stage > 0 ? [['進入空間', 'pocket enter', 'walk']]
          : pk.canOpen ? [['開闢空間', 'pocket open']] : [['知道了', null, 'cancel']];
      const sub = pk.stage > 0 ? `${arr(pk.rooms).length} 房` : pk.canOpen ? '尚未開闢' : '尚未開闢，達 L20 練氣初期可開闢';
      return openPop(g, `${pk.name}・${pk.stageName}`, actions, sub);
    }
    const b = arr(ov.blocks).find((x) => x.id === id);
    if (!b) return;
    if (id === M.zone) {
      M.overview = false;
      M.fitPending = true;
      mapRender();
      mapFit();
      return;
    }
    M.ovSel = id;
    overviewSvg();
    const names = arr(ov.rooms).filter((r) => r.zone === id).slice(0, 6).map((r) => r.name);
    // 走不走得到由 travel 說明（戰鬥中、位面不通、危險路線都會回覆原因）。
    openPop(svg.querySelector(`[data-ov="${id}"]`), `${b.name}（${b.levels}）`, [
      ['前往', `travel ${b.entry}`, 'walk'],
      ['查看該區地圖', `ui map ${id}`, 'quiet'],
      ['取消', null, 'cancel'],
    ], `${b.roomCount} 房：${names.join('、')}${b.roomCount > names.length ? '…' : ''}`);
  }

  function mapTap(g) {
    const ovId = g.getAttribute('data-ov');
    if (ovId) return overviewTap(g, ovId);
    const id = g.getAttribute('data-id');
    const r = M.byId.get(id);
    if (!r) return;
    const ex = exitText(r);
    const px = portalText(r);
    if (id === S.roomId) return openPop(g, `${r.name}（你在這裡）`, [['看看四周', 'look']], ex || px ? `出口：${ex || '無'}${px ? `；${px}` : ''}` : '');
    // 先顯示地名與設施再決定要不要走，免得移動地圖時誤點走遠路；點兩下直接走過去
    const go = r.travelCmd || `travel ${id}`;
    const has = [r.hasMaster && '有師父', r.hasShop && '有商店', r.inn && '可休息', dangerClass(r) === ' deadly' ? '敵人遠強於你' : dangerClass(r) === ' risky' ? '敵人比你強' : ''].filter(Boolean).join('、');
    openPop(g, r.name, [['走過去', go, 'walk']], `${M.floors.length > 1 ? `${floorName(zOf(r))}　` : ''}${has ? `${has}。` : ''}${ex ? `出口：${ex}` : ''}${px ? `；${px}` : ''}`);
  }

  const minScale = () => (M.overview ? 0.25 : 0.4);
  function mapZoom(f) {
    M.scale = clamp(M.scale * f, minScale(), 3);
    mapView();
  }

  function mapFloor(dz) {
    const i = M.floors.indexOf(M.viewZ) + dz;
    if (i < 0 || i >= M.floors.length) return;
    M.viewZ = M.floors[i];
    mapRender();
    mapView();
  }

  // 以畫面上某一點為中心縮放，那一點底下的地方不會跑掉
  function mapZoomAt(f, clientX, clientY) {
    const r = svg.getBoundingClientRect();
    const old = M.scale;
    M.scale = clamp(old * f, minScale(), 3);
    const dx = clientX - r.left - M.w / 2;
    const dy = clientY - r.top - M.h / 2;
    M.cx += dx / old - dx / M.scale;
    M.cy += dy / old - dy / M.scale;
    queueView();
  }

  function setMapBig(on) {
    document.body.classList.toggle('map-big', on);
    const b = document.getElementById('map-big');
    if (!b) return;
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? '縮回' : '放大';
    M.fitPending = true;
    requestAnimationFrame(mapFit);
  }
  document.getElementById('map-big')?.addEventListener('click', () => setMapBig(!document.body.classList.contains('map-big')));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('map-big')) setMapBig(false); });

  $('#map-in').addEventListener('click', () => mapZoom(1.25));
  $('#map-out').addEventListener('click', () => mapZoom(0.8));
  $('#map-zup').addEventListener('click', () => mapFloor(1));
  $('#map-zdown').addEventListener('click', () => mapFloor(-1));
  $('#map-center').addEventListener('click', () => {
    if (M.preview) { sendQuiet('ui map'); return; }
    const cur = M.byId.get(S.roomId);
    if (cur && zOf(cur) !== M.viewZ) {
      M.viewZ = zOf(cur);
      mapRender();
    }
    mapCenter();
    mapView();
  });
  $('#map-listbtn').addEventListener('click', () => {
    M.listOn = !M.listOn;
    store.set('maplist', M.listOn ? '1' : '0');
    mapListRender();
  });
  const mapOverviewBtn = $('#map-overview');
  if (mapOverviewBtn) mapOverviewBtn.addEventListener('click', () => {
    if (!M.overviewData || !M.data) return;
    M.overview = !M.overview;
    M.fitPending = true;
    mapRender();
    mapFit();
  });

  // M-06：總覽圖的板塊可用 Tab 移動、Enter 或空白鍵開啟。
  svg.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const g = e.target.closest?.('[data-ov]');
    if (!g) return;
    e.preventDefault();
    overviewTap(g, g.getAttribute('data-ov'));
  });

  // 拖曳平移、雙指縮放；沒移動就是點選
  const ptrs = new Map();
  let gesture = null;
  svg.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    try {
      svg.setPointerCapture(e.pointerId);
    } catch {}
    if (ptrs.size === 1) gesture = { moved: false, target: e.target.closest?.('.m-room, .ov-hit') || null, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY };
    else if (gesture) {
      const [a, b] = [...ptrs.values()];
      gesture.moved = true;
      gesture.d0 = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
      gesture.s0 = M.scale;
    }
  });
  svg.addEventListener('pointermove', (e) => {
    if (!ptrs.has(e.pointerId) || !gesture) return;
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size >= 2) {
      const [a, b] = [...ptrs.values()];
      M.scale = clamp(gesture.s0 * (Math.hypot(a[0] - b[0], a[1] - b[1]) / gesture.d0), minScale(), 3);
      queueView();
      return;
    }
    if (!gesture.moved && Math.hypot(e.clientX - gesture.sx, e.clientY - gesture.sy) < 6) return;
    gesture.moved = true;
    M.cx -= (e.clientX - gesture.lx) / M.scale;
    M.cy -= (e.clientY - gesture.ly) / M.scale;
    gesture.lx = e.clientX;
    gesture.ly = e.clientY;
    queueView();
  });
  const endPtr = (e) => {
    if (!ptrs.delete(e.pointerId)) return;
    if (ptrs.size === 0) {
      const g = gesture;
      gesture = null;
      if (g && !g.moved && g.target && e.type === 'pointerup') mapTap(g.target);
    } else if (gesture) {
      const [p] = ptrs.values();
      gesture.lx = p[0];
      gesture.ly = p[1];
    }
  };
  // Mac Safari 的觸控板捏合走 gesture 事件；手機與平板的雙指已由 pointer 處理，這裡只攔下整頁縮放
  let gestureScale = 1;
  svg.addEventListener('gesturestart', (e) => { e.preventDefault(); gestureScale = 1; }, { passive: false });
  svg.addEventListener('gesturechange', (e) => {
    e.preventDefault();
    if (ptrs.size) return;
    mapZoomAt(e.scale / gestureScale, e.clientX, e.clientY);
    gestureScale = e.scale;
  }, { passive: false });
  svg.addEventListener('gestureend', (e) => e.preventDefault(), { passive: false });
  svg.addEventListener('pointerup', endPtr);
  svg.addEventListener('pointercancel', endPtr);
  svg.addEventListener('wheel', (e) => {
    e.preventDefault();
    // 觸控板兩指滑動與滾輪＝移動；捏合（瀏覽器回報為 ctrlKey）或按住 Ctrl／⌘ 滾動＝縮放
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? M.h : 1;
    if (e.ctrlKey || e.metaKey) return mapZoomAt(Math.exp(-clamp(e.deltaY * unit, -50, 50) * 0.012), e.clientX, e.clientY);
    const flip = e.shiftKey && !e.deltaX; // 滑鼠滾輪按住 Shift＝左右移動
    M.cx += ((flip ? e.deltaY : e.deltaX) * unit) / M.scale;
    M.cy += ((flip ? 0 : e.deltaY) * unit) / M.scale;
    queueView();
  }, { passive: false });
  svg.addEventListener('dblclick', (e) => {
    const r = M.byId.get(e.target.closest?.('.m-room')?.getAttribute('data-id'));
    if (!r || String(r.id) === S.roomId) return;
    closePop();
    act(r.travelCmd || `travel ${r.id}`, true);
  });
  // 鍵盤：方向鍵移動、+／- 縮放、0 回到目前位置
  svg.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: [-60, 0], ArrowRight: [60, 0], ArrowUp: [0, -60], ArrowDown: [0, 60] }[e.key];
    if (step) {
      M.cx += step[0] / M.scale;
      M.cy += step[1] / M.scale;
      queueView();
    } else if (e.key === '+' || e.key === '=') mapZoom(1.2);
    else if (e.key === '-') mapZoom(1 / 1.2);
    else if (e.key === '0') $('#map-center').click();
    else return;
    e.preventDefault();
  });
  if (window.ResizeObserver) {
    new ResizeObserver(() => {
      if (!mapMeasure()) return;
      if (M.overview && M.overviewData && ovKey() !== M.ovKey) M.fitPending = true;
      if (M.fitPending) mapFit();
      else mapView();
    }).observe(svg);
  }

  // ---------- 螢幕閱讀器模式 ----------
  function onMode(d) {
    S.sr = !!d.screenreader;
    document.body.classList.toggle('sr', S.sr);
    if (S.sr) {
      // 迷你血條、裝飾符號、純視覺的血條都藏起來；數字另有文字
      document.querySelectorAll('#mini, .brand .mark, .caret, .grip, .foe-bar, .side .vitals .track, #side-close span, .map-tools span')
        .forEach((el) => el.setAttribute('aria-hidden', 'true'));
      out.setAttribute('aria-relevant', 'additions');
      out.setAttribute('aria-live', 'polite');
      M.listOn = true;
    }
    mapListRender();
  }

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

  // 按鈕：data-dir 走路、data-cmd 直接送出、data-fill 填進輸入框（data-tab 見上面的分頁）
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
  // 字體：書卷（敘事用宋體）或等寬（原本的終端機樣式）
  const faceBtn = document.getElementById('font-face');
  const applyFace = () => {
    const mono = store.get('face') === 'mono';
    document.body.classList.toggle('face-mono', mono);
    if (faceBtn) faceBtn.textContent = mono ? '改用書卷字體' : '改用等寬字體';
  };
  faceBtn?.addEventListener('click', () => { store.set('face', store.get('face') === 'mono' ? 'book' : 'mono'); applyFace(); });
  applyFace();
  $('#font-up').addEventListener('click', () => bumpFont(1));
  $('#font-down').addEventListener('click', () => bumpFont(-1));

  // ---------- 單機版 JSON 存檔匯出／匯入 ----------
  // 只在 window.FSS_LOCAL 存在時顯示；伺服器版（WebSocket）不會出現，不會動到多人存檔。
  const saveExportBtn = $('#save-export');
  const saveImportBtn = $('#save-import');
  const saveFileInput = $('#save-file');
  if (window.FSS_LOCAL && saveExportBtn && saveImportBtn && saveFileInput) {
    saveExportBtn.hidden = false;
    saveImportBtn.hidden = false;
    saveExportBtn.addEventListener('click', async () => {
      if (saveExportBtn.disabled) return;
      saveExportBtn.disabled = true;
      const old = saveExportBtn.textContent;
      saveExportBtn.textContent = '匯出中…';
      try {
        await window.FSS_LOCAL.downloadSaveFile();
        print('\n{CYN}（已匯出單機存檔 JSON；檔案在瀏覽器的下載資料夾，內含所有角色與世界狀態。）{NOR}\n');
      } catch (e) {
        alert(`匯出存檔失敗：${e?.message || e}`);
      } finally {
        saveExportBtn.disabled = false;
        saveExportBtn.textContent = old;
      }
    });
    saveImportBtn.addEventListener('click', () => saveFileInput.click());
    saveFileInput.addEventListener('change', async () => {
      const file = saveFileInput.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        if (!window.confirm('匯入存檔會先驗證 JSON 格式與校驗碼；驗證成功後將覆蓋目前單機存檔並重新載入。確定要繼續嗎？')) return;
        // reload:false → 由這裡在成功後重新載入，失敗時留在原頁面顯示原因。
        await window.FSS_LOCAL.importSave(text, { reload: false });
        window.location.reload();
      } catch (e) {
        alert(`匯入失敗（原本的存檔沒有被更動）：${e?.message || e}`);
      } finally {
        saveFileInput.value = '';
      }
    });
  }

  // ---------- v2.2 保留帳號的角色重置（只有純靈界單機 UI 提供 resetAccount API） ----------
  const resetBtn = $('#reset-account');
  const resetDlg = $('#reset-dialog');
  const resetOriginSel = $('#reset-origin');
  const resetRootSel = $('#reset-root');
  const resetRootRow = $('#reset-root-row');
  const resetCheck = $('#reset-confirm-check');
  const resetConfirmBtn = $('#reset-confirm');
  if (window.FSS_LOCAL?.resetAccount && resetBtn && resetDlg && resetOriginSel && resetCheck && resetConfirmBtn && typeof resetDlg.showModal === 'function') {
    resetBtn.hidden = false;
    const syncResetDialog = () => {
      if (resetRootRow) resetRootRow.hidden = !['ascended', 'xian'].includes(resetOriginSel.value);
      resetConfirmBtn.disabled = !resetCheck.checked;
      const note = $('#reset-note');
      if (note) note.textContent = resetOriginSel.value === 'import'
        ? '此選項只清空目前角色的進度，保留帳號；確認後請立刻在遊戲畫面貼上 ascend import <玉簡JSON>。可先下載備份 JSON。'
        : resetOriginSel.value === 'original'
          ? '沿用目前出身回復其起點。可先下載備份 JSON；重置只覆寫同一個角色存檔槽，不刪除帳號、密碼、角色名、其他槽位或 UI 偏好。'
          : resetOriginSel.value === 'xian'
            ? '重置為仙界開局（L2027 真仙直通・靈寰界落魄山谷）：掌天瓶（仙界解封態）、基礎青竹蜂雲劍、300 仙元石與無常盟面具。'
            : resetOriginSel.value === 'renjie'
              ? '重置為人界開局（L1 經典三部曲・越國七玄門外院）：掌天瓶（綠液態）、乾糧水袋與跟班曲魂。'
              : '可先下載備份 JSON；重置會覆寫同一個角色存檔槽，保留帳號、密碼、角色名與 UI 偏好。';
    };
    for (const card of document.querySelectorAll('[data-reset-origin]')) {
      card.addEventListener('click', () => {
        resetOriginSel.value = card.dataset.resetOrigin;
        resetOriginSel.dispatchEvent(new Event('change'));
      });
    }
    resetBtn.addEventListener('click', () => {
      const info = window.FSS_LOCAL.resetInfo?.();
      if (!info?.ok) { alert(info?.error || '請先登入角色。'); return; }
      const line = $('#reset-account-info');
      if (line) line.textContent = `${info.name}（帳號 ${info.id}）`;
      const orig = resetOriginSel.querySelector('option[value="original"]');
      if (orig) orig.textContent = `沿用目前出身：${info.originLabel}`;
      resetOriginSel.value = 'original';
      resetCheck.checked = false;
      syncResetDialog();
      resetDlg.showModal();
    });
    resetOriginSel.addEventListener('change', syncResetDialog);
    resetCheck.addEventListener('change', syncResetDialog);
    $('#reset-cancel')?.addEventListener('click', () => resetDlg.close());
    $('#reset-backup')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      if (btn.disabled) return;
      btn.disabled = true;
      const old = btn.textContent;
      btn.textContent = '備份下載中…';
      try {
        await window.FSS_LOCAL.downloadSaveFile();
        print('\n{CYN}（已下載重置前的備份 JSON；確認備份保存後再按「確認重置角色」。）{NOR}\n');
      } catch (err) {
        alert(`備份下載失敗：${err?.message || err}`);
      } finally { btn.disabled = false; btn.textContent = old; }
    });
    resetConfirmBtn.addEventListener('click', async () => {
      if (!resetCheck.checked || resetConfirmBtn.disabled) return;
      resetConfirmBtn.disabled = true;
      const old = resetConfirmBtn.textContent;
      resetConfirmBtn.textContent = '重置中…';
      try {
        await window.FSS_LOCAL.resetAccount({ origin: resetOriginSel.value, root: resetRootSel?.value || '' });
        resetDlg.close();
      } catch (err) {
        alert(`角色重置失敗（存檔未被改動）：${err?.message || err}`);
        syncResetDialog();
      } finally {
        resetConfirmBtn.textContent = old;
        syncResetDialog();
      }
    });
    resetDlg.addEventListener('close', () => { resetCheck.checked = false; syncResetDialog(); });
  }

  // ---------- 視窗與虛擬鍵盤 ----------
  // iOS 的虛擬鍵盤不會縮小版面，改用 visualViewport 的高度，讓輸入框始終在鍵盤上方
  const vv = window.visualViewport;
  let appH = '';
  function fitViewport() {
    const h = vv ? `${Math.round(vv.height)}px` : '';
    if (vv && vv.offsetTop) window.scrollTo(0, 0);
    if (h === appH) return;
    // 鍵盤升降時 iOS 會連發幾十個事件；高度真的變了才改版面
    const stick = nearBottom();
    appH = h;
    document.body.style.setProperty('--app-h', h);
    if (stick) toBottom();
  }
  let vvQueued = false;
  const queueFit = () => {
    if (vvQueued) return;
    vvQueued = true;
    requestAnimationFrame(() => {
      vvQueued = false;
      fitViewport();
    });
  };
  if (vv) {
    vv.addEventListener('resize', queueFit);
    vv.addEventListener('scroll', queueFit);
  }
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      reportCols();
      if (!isPhone()) setPanel(false);
      applyTabs();
    }, 200);
  });
  input.addEventListener('focus', () => setTimeout(toBottom, 300));

  onRoom({ exits: [] });
  applyTabs();
  mapRender();
  applyFont();
  fitViewport();
  connect();
  if (!isPhone()) input.focus();
})();
