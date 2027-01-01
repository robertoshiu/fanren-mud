// 洞府分頁：我的洞府（平面圖、防務、倉庫、護衛、賓客、遷洞）與三界情報（專屬洞府、古修遺跡）。
// 透過 window.FANREN_CLIENT 接上 client.js；資料由引擎 core/daemons/cave-abode.js 的 snapshot／intel 提供。
(() => {
  const client = window.FANREN_CLIENT;
  if (!client || !document.getElementById('tab-cultivate')) return;
  const { h, act, ui } = client;
  const { fold, confirmBtn, empty, fmt } = ui;
  const pct = (x) => `${Math.round((Number(x) || 0) * 100)}%`;
  const KIND = { default: '靈傀', partner: '道侶', puppet: '傀儡', avatar: '化身', pet: '靈寵' };
  const MAX_LEVEL = 10; // 禁制與大陣的重數上限
  // 畫面狀態（不進存檔）
  let view = 'mine';
  let pick = null; // 平面圖上選中的房間
  let nameDraft = '';
  let renameDraft = '';
  let guestDraft = '';
  let intel = null;
  let intelKind = 'caves';
  let intelScope = 'here';

  const redraw = () => client.repaint('cave');
  const btn = (label, cmd, { walk, ...props } = {}) => h('button', { type: 'button', class: 'mini-btn', 'data-fk': `cave:${cmd}`, onclick: () => act(cmd, walk), ...props }, label);
  const chips = (label, list, cur, set) => h('div', { class: 'inv-tabs', role: 'radiogroup', 'aria-label': label }, list.map(([k, text]) => h('button', {
    type: 'button', role: 'radio', 'aria-checked': String(cur === k), class: cur === k ? 'on' : '', 'data-fk': `cave-${label}:${k}`, onclick: () => { set(k); redraw(); },
  }, text)));
  const lack = (gold, cost) => (gold < cost ? `還差 ${fmt(cost - gold)} 靈石` : '');
  const tile = (label, value, tip) => h('div', { class: 'cave-tile', title: tip }, h('b', null, value), h('span', null, label));
  const step = (ok, text, more) => h('li', { class: ok ? 'ok' : 'no' }, h('span', { class: 'mark', 'aria-hidden': 'true' }, ok ? '✓' : '○'), h('span', null, text, more ? h('small', null, more) : null), h('span', { class: 'sr-only' }, ok ? '已符合' : '未符合'));

  // ---------- 尚未開闢／加闢新洞 ----------
  function openCard(d) {
    const plan = d.openPlan || { cost: 0, name: '', roomCount: 4 };
    const levelOk = d.level >= d.openLevel;
    const goldOk = d.gold >= plan.cost;
    const ready = levelOk && goldOk && d.canOpenHere && !d.fighting;
    const maxR = d.maxPerRealm || 3;
    const br = d.byRealm || { 人界: 0, 靈界: 0, 仙界: 0 };
    return h('div', { class: 'card cave-open' },
      h('div', { class: 'row-main' }, h('span', { class: 'name' }, d.established ? `再開闢洞府（${d.hereRealm || ''} ${(br[d.hereRealm] || 0)}/${maxR}）` : '開闢你的洞府'), h('span', { class: 'tag slot' }, `每界最多 ${maxR} 座・人界 4 / 靈界 7 / 仙界 10 房`)),
      h('p', { class: 'note' }, '在野外藏一處只有你和賓客看得見的居所：洞內打坐更快、渡劫更穩，還有護衛替你看家（傀儡九成／道侶八成同步）。'),
      h('ul', { class: 'cave-steps' },
        step(levelOk, `修為 L${d.openLevel}（築基）`, levelOk ? '' : `目前 L${d.level}，還差 ${d.openLevel - d.level} 級`),
        step(goldOk, `靈石 ${fmt(plan.cost)}`, goldOk ? `持有 ${fmt(d.gold)}` : lack(d.gold, plan.cost)),
        step(d.canOpenHere, d.canOpenHere ? `「${d.hereName}${d.hereZoneName ? `（${d.hereZoneName}）` : ''}」是可開闢的靈地` : '站在野外靈地', d.canOpenHere ? '' : d.siteReason)),
      !d.canOpenHere && d.nearSite ? h('div', { class: 'btns' }, btn(`前往最近靈地・${d.nearSite.name}（${d.nearSite.steps} 步）`, `travel ${d.nearSite.id}`, { walk: true, class: 'mini-btn on' })) : null,
      h('div', { class: 'cave-line' },
        h('input', { type: 'text', maxlength: 18, class: 'cave-input', 'data-fk': 'cave-name', 'aria-label': '洞府名稱', placeholder: '洞府名稱（可留空）', value: nameDraft, oninput: (e) => { nameDraft = e.target.value; } }),
        h('button', { type: 'button', class: 'primary', 'data-fk': 'cave-open', disabled: !ready, onclick: () => { act(`cave open ${nameDraft.trim()}`.trim()); nameDraft = ''; } }, ready ? `開闢（${fmt(plan.cost)} 靈石）` : '條件未齊')));
  }

  function cavesBar(d) {
    const caves = d.caves || [];
    if (!caves.length) return null;
    const maxR = d.maxPerRealm || 3;
    const br = d.byRealm || { 人界: 0, 靈界: 0, 仙界: 0 };
    return h('div', { class: 'card cave-list-bar' },
      h('div', { class: 'row-main' },
        h('span', { class: 'name' }, `三界洞府（${caves.length} 座）`),
        h('span', { class: 'note' }, `人界 ${br['人界'] || 0}/${maxR}｜靈界 ${br['靈界'] || 0}/${maxR}｜仙界 ${br['仙界'] || 0}/${maxR}`)),
      h('div', { class: 'btns' }, caves.map((c) => h('button', {
        type: 'button',
        class: `mini-btn${c.active ? ' on' : ''}`,
        'data-fk': `cave-sel:${c.id}`,
        onclick: () => { if (!c.active) { pick = null; renameDraft = ''; act(`cave select ${c.id}`); } },
      }, `${c.index}. [${c.realm}・${c.zoneName}] ${c.name}${c.here ? '（你在此）' : ''}`))));
  }

  // ---------- 我的洞府 ----------
  function headCard(d) {
    const here = d.rooms.find((r) => r.key === d.hereKey);
    const up = d.guards.filter((g) => g.alive).length;
    const doRename = () => {
      const n = renameDraft.trim();
      if (!n) return;
      renameDraft = '';
      act(`cave rename ${d.activeId || 1} ${n}`);
    };
    return h('div', { class: `card cave-head${d.inCave ? ' in' : ''}` },
      h('div', { class: 'row-main' },
        h('span', { class: 'name' }, d.name),
        h('span', { class: 'tag slot' }, `${d.realm || ''}・${d.zoneName || '未知區域'}`),
        h('span', { class: 'tag slot' }, `${d.tier} 階・${d.tierName}`),
        h('span', { class: `tag${d.inCave ? ' on' : ''}` }, here ? `身在${here.name}` : d.inAnyCave ? `身在${d.standingName}` : '在外')),
      h('div', { class: 'cave-tiles' },
        tile('打坐', `+${pct(d.auraBonus)}`, '在洞府任何一間打坐都有加成'),
        tile('天劫', `−${pct(d.tribulationReduce)}`, `在洞府內渡劫，天劫削弱；破境成功率另 +${pct(d.tribulationReduce / 2)}`),
        tile('隱匿', `L${d.detectLevel}`, `低於 L${d.detectLevel} 的外人看不見入口`),
        tile('守衛', `${up}/${d.guards.length}`, `斬殺侵入者 ${d.stats.intrudersSlain || 0} 名`)),
      h('div', { class: 'cave-line' },
        h('input', { type: 'text', maxlength: 18, class: 'cave-input', 'data-fk': 'cave-rename-input', 'aria-label': '洞府新名稱', placeholder: '輸入新洞府名稱…', value: renameDraft, oninput: (e) => { renameDraft = e.target.value; }, onkeydown: (e) => { if (e.key === 'Enter' && !e.isComposing) doRename(); } }),
        h('button', { type: 'button', class: 'mini-btn', 'data-fk': 'cave-rename', onclick: doRename }, '改名')),
      h('div', { class: 'btns' }, d.inCave
        ? [
          btn('打坐', 'dazuo auto', { class: 'primary', disabled: d.fighting }),
          btn('道侶雙修', 'shuangxiu', {
            disabled: d.fighting || !d.dualCult?.canHere || !d.dualCult?.eligible?.length,
            title: d.dualCult?.reason || '在洞府內與道侶雙修，提升修為、武功經驗與默契',
          }),
          btn('嘗試突破', 'breakthrough', { disabled: d.fighting }),
          btn('出洞', 'cave leave', { disabled: d.fighting }),
        ]
        : [btn('玉簡歸洞', 'cave return', { class: 'primary', disabled: d.fighting, title: d.fighting ? '戰鬥中無法歸洞' : '從任何地方直接回到這座洞府的玄關' }), d.inAnyCave ? btn('出洞', 'cave leave', { disabled: d.fighting }) : null]),
      d.inCave && d.dualCult ? h('div', { class: 'cave-assign' },
        h('span', { class: 'note' }, `靜室雙修：${d.dualCult.stage?.name || '初試雲雨'}（×${(Number(d.dualCult.venueMult) || 1).toFixed(2)}｜累計 ${d.dualCult.count || 0} 次｜耗 ${d.dualCult.cost || 0} 靈石）`),
        d.dualCult.eligible?.length
          ? h('div', { class: 'equip-tags' }, d.dualCult.eligible.map((pt) => h('button', {
            type: 'button', class: 'mini-chip', 'data-fk': `cave:shuangxiu:${pt.id}`, disabled: d.fighting,
            onclick: () => act(`shuangxiu ${pt.id}`),
          }, `共修・${pt.name}${pt.intimacy ? `（${pt.intimacy}）` : ''}`)))
          : h('span', { class: 'note' }, d.dualCult.reason || '尚未修成《顛鳳培元功》或無可共修道侶。')) : null);
  }

  function vaultCard(d) {
    const count = new Map();
    for (const n of d.vault.items) count.set(n, (count.get(n) || 0) + 1);
    if (!count.size && !d.vault.gold) return h('p', { class: 'note' }, '藏寶石庫是空的。侵入者在洞府裡伏誅後，他們的東西會自動收進來。');
    return h('div', { class: 'card cave-vault' },
      h('div', { class: 'row-main' }, h('span', { class: 'name' }, '石庫有戰利品'), h('span', { class: 'lv' }, `${d.vault.items.length} 件・${fmt(d.vault.gold)} 靈石`)),
      count.size ? h('div', { class: 'equip-tags' }, [...count].map(([n, c]) => h('span', { class: 'mini-chip' }, c > 1 ? `${n} ×${c}` : n))) : null,
      h('div', { class: 'btns' }, btn('全部領取', 'cave claim', { class: 'primary' })));
  }

  // 點一下看房間，半秒內再點同一間就走過去（重畫會換掉按鈕，不能靠 dblclick）
  let pickedAt = 0;
  function choose(d, r) {
    const again = pick === r.key && performance.now() - pickedAt < 500;
    pick = r.key;
    pickedAt = again ? 0 : performance.now();
    if (again && !r.ghost) return goRoom(d, r.key);
    redraw();
  }
  const goRoom = (d, key) => { if (!d.fighting && key !== d.hereKey) act(`cave return ${key}`, true); };

  function plan(d) {
    const next = d.nextTier?.rooms || [];
    const all = [...d.rooms, ...next.map((r) => ({ ...r, ghost: true }))];
    const top = Math.min(...all.map((r) => r.y));
    const cell = (r) => {
      const guards = d.guards.filter((g) => g.roomKey === r.key);
      const vault = r.key === 'vault' && (d.vault.items.length || d.vault.gold);
      const cls = ['plan-room', r.ghost && 'ghost', r.key === d.hereKey && 'here', r.key === pick && 'pick', r.y < 3 && 'south', r.key === 'yard' && 'east', r.key === 'vault' && 'west'].filter(Boolean).join(' ');
      const info = [r.ghost ? `擴建後開放` : '', r.key === d.hereKey ? '你在這裡' : '', guards.length ? `守衛 ${guards.length}` : '', vault ? '有戰利品' : ''].filter(Boolean).join('、');
      return h('button', {
        type: 'button', class: cls, style: `grid-area:${r.y - top + 1}/${r.x + 1}`, 'data-fk': `plan:${r.key}`, 'aria-pressed': String(r.key === pick), 'aria-label': `${r.name}${info ? `（${info}）` : ''}`,
        onclick: () => choose(d, r),
      },
      h('span', { class: 'nm' }, r.name),
      h('span', { class: 'marks', 'aria-hidden': 'true' }, r.key === d.hereKey ? h('i', { class: 'me' }, '你') : null, guards.length ? h('i', { class: guards.some((g) => !g.alive) ? 'down' : '' }, `守${guards.length > 1 ? guards.length : ''}`) : null, vault ? h('i', { class: 'loot' }, '寶') : null));
    };
    return h('div', { class: 'cave-plan' },
      h('div', { class: 'plan-grid' }, all.map(cell)),
      h('p', { class: 'plan-door' }, `洞口：${d.anchorName}的${d.attachDirName}方`),
      roomCard(d, all.find((r) => r.key === pick) || d.rooms[0]));
  }

  function roomCard(d, r) {
    if (r.ghost) return h('div', { class: 'card' }, h('div', { class: 'row-main' }, h('span', { class: 'name' }, r.name), h('span', { class: 'tag' }, '尚未開放')), h('p', { class: 'note' }, r.desc), h('p', { class: 'note' }, `擴建為「${d.nextTier.name}」後開放。`));
    const here = r.key === d.hereKey;
    const guards = d.guards.filter((g) => g.roomKey === r.key);
    const hands = [
      ...(d.benchPartners || []).map((x) => btn(`道侶・${x.name}`, `cave guard partner ${x.name} ${r.key}`)),
      ...(d.guardChoices?.avatars || []).map((x) => btn(`化身・${x.name}${x.slot ? '（隨行中）' : ''}`, `cave guard avatar ${x.name} ${r.key}`, { title: x.slot ? `自第 ${x.slot} 槽收回並派駐` : '' })),
      ...(d.guardChoices?.units || []).map((x) => btn(`傀儡・${x.name}${x.slot ? '（隨行中）' : ''}`, `cave guard puppet ${x.name} ${r.key}`, { title: x.slot ? `自第 ${x.slot} 槽收回並派駐，裝備退回背包` : '' })),
      ...(d.guardChoices?.pets || []).map((x) => btn(`靈寵・${x.name}${x.active ? '（出戰中）' : ''}`, `cave guard pet ${x.name} ${r.key}`, { title: x.active ? '自出戰位轉為洞府護法，不再雙重出擊' : `派駐為洞府護法（八成戰力＋靈脈防務增幅｜${x.skillName || ''}）` })),
    ];
    return h('div', { class: 'card plan-info' },
      h('div', { class: 'row-main' }, h('span', { class: 'name' }, r.name),
        here ? h('span', { class: 'tag on' }, '你在這裡') : h('button', { type: 'button', class: 'mini-btn on', 'data-fk': 'cave-go', disabled: d.fighting, onclick: () => goRoom(d, r.key) }, d.inCave ? '走過去' : '玉簡直達')),
      h('p', { class: 'note' }, r.desc),
      guards.length ? h('ul', { class: 'cave-guards' }, guards.map(guardRow)) : null,
      h('div', { class: 'cave-assign' }, h('span', { class: 'note' }, '派人駐守這間：'),
        hands.length ? h('div', { class: 'btns' }, hands) : h('div', { class: 'btns' }, h('span', { class: 'note' }, '後備道侶、傀儡、化身與人界靈寵可以守洞，目前都沒有。'),
          h('button', { type: 'button', class: 'mini-btn', onclick: () => client.openTab('partner') }, '看道侶'), h('button', { type: 'button', class: 'mini-btn', onclick: () => client.openTab('puppet') }, '看傀儡'))));
  }

  const guardRow = (g) => h('li', null,
    h('span', { class: `dot${g.alive ? '' : ' off'}`, 'aria-hidden': 'true' }),
    h('span', { class: 'who' }, g.name, h('small', null, `${KIND[g.kind] || '護衛'}・L${g.level}（${(g.kind === 'partner' || g.kind === 'pet') ? '八成' : '九成'}）`)),
    h('span', { class: 'note' }, g.fighting ? '交戰中' : g.alive ? '在崗' : `${g.backMin} 分鐘後歸位`),
    g.kind === 'default' ? null : btn('撤回', `cave unguard ${g.name}`));

  function defence(d) {
    const row = (name, key, level, power, tip) => {
      const cost = d.fortifyCost[key];
      const full = level >= MAX_LEVEL;
      const why = full ? '' : lack(d.gold, cost);
      return h('div', { class: 'cave-def' },
        h('div', { class: 'def-main' }, h('span', { class: 'name' }, name), h('span', { class: 'note' }, `第 ${level} 重・威能 ${fmt(power)}`)),
        h('span', { class: 'pips', role: 'img', 'aria-label': `${level}／${MAX_LEVEL} 重` }, Array.from({ length: MAX_LEVEL }, (_, i) => h('i', { class: i < level ? 'on' : '' }))),
        btn(full ? '已圓滿' : `強化（${fmt(cost)}）`, `cave fortify ${key}`, { disabled: full || !!why, title: why || tip }),
        h('p', { class: 'note' }, why ? `${tip}。${why}。` : `${tip}。`));
    };
    return h('div', { class: 'card' },
      row('護洞禁制', 'ward', d.wardLevel, d.wardPower, '每重讓入口再隱匿 15 級，並先擋一次闖入者'),
      row('護府大陣', 'array', d.arrayLevel, d.arrayPower, '破了禁制的人還要過這一關，失敗會受重創'));
  }

  function expand(d) {
    const n = d.nextTier;
    if (!n) return h('p', { class: 'note' }, '洞府已是最高的三階「仙脈洞天」。');
    const why = d.level < n.minLevel ? `需 L${n.minLevel}，目前 L${d.level}` : lack(d.gold, n.cost);
    const gain = (label, a, b) => h('li', null, label, h('span', null, a), h('span', { 'aria-hidden': 'true' }, '→'), h('b', null, b));
    return h('div', { class: 'card' },
      h('div', { class: 'row-main' }, h('span', { class: 'name' }, `擴建為${n.name}`), h('span', { class: 'lv' }, `${fmt(n.cost)} 靈石`)),
      h('ul', { class: 'cave-gain' }, gain('房間', d.roomCount, n.roomCount), gain('打坐', `+${pct(d.auraBonus)}`, `+${pct(n.auraBonus)}`), gain('天劫', `−${pct(d.tribulationReduce)}`, `−${pct(n.tribulationReduce)}`)),
      h('div', { class: 'btns' }, confirmBtn('擴建洞府', `確定花 ${fmt(n.cost)} 靈石？`, 'cave upgrade', { disabled: !!why }), why ? h('span', { class: 'note' }, why) : null));
  }

  function guests(d) {
    const add = () => { const n = guestDraft.trim(); if (!n) return; guestDraft = ''; act(`cave invite ${n}`); };
    return [
      h('p', { class: 'note' }, '賓客看得見入口、直接進洞，不會被禁制、大陣與護衛攔下。'),
      d.whitelist.length ? h('div', { class: 'equip-tags' }, d.whitelist.map((n) => h('button', { type: 'button', class: 'mini-chip', 'data-fk': `guest:${n}`, 'aria-label': `將${n}移出賓客名單`, onclick: () => act(`cave ban ${n}`) }, `${n} ✕`))) : null,
      h('div', { class: 'cave-line' },
        h('input', { type: 'text', class: 'cave-input', 'data-fk': 'cave-guest', 'aria-label': '賓客名字', placeholder: '輸入名字', value: guestDraft, oninput: (e) => { guestDraft = e.target.value; }, onkeydown: (e) => { if (e.key === 'Enter' && !e.isComposing) add(); } }),
        h('button', { type: 'button', class: 'mini-btn', 'data-fk': 'cave-guest-add', onclick: add }, '邀請')),
    ];
  }

  function moving(d) {
    const m = d.relocate;
    const why = m.reason || lack(d.gold, m.cost);
    return h('div', { class: 'card' },
      h('div', { class: 'cave-more' }, confirmBtn(`遷到此地（${fmt(m.cost)} 靈石）`, `確定遷到「${d.hereName}」？`, 'cave relocate', { disabled: !m.ok || !!why }), h('p', { class: 'note' }, why || '倉庫與護衛會一起搬走，原入口消失。')),
      h('div', { class: 'cave-more' }, btn('散修闖洞演練', 'cave raid'), h('p', { class: 'note' }, '引一名劫修闖入玄關，看看護衛擋不擋得住；伏誅後戰利品照常入庫。')));
  }

  function mine(d) {
    if (!d.established) return [openCard(d)];
    if (!pick || ![...d.rooms, ...(d.nextTier?.rooms || [])].some((r) => r.key === pick)) pick = d.hereKey || 'gate';
    const loot = d.vault.items.length || d.vault.gold;
    const down = d.guards.filter((g) => !g.alive).length;
    const realmCnt = d.byRealm?.[d.hereRealm] || 0;
    const maxR = d.maxPerRealm || 3;
    return [
      cavesBar(d),
      headCard(d),
      loot ? vaultCard(d) : null,
      fold('cave-plan', '洞府平面圖', plan(d), { note: '點一下看房間，點兩下前往' }),
      fold('cave-def', '防務', defence(d), { note: `禁制 ${d.wardLevel}・大陣 ${d.arrayLevel}` }),
      fold('cave-guards', `護衛（${d.guards.length}）`, h('ul', { class: 'cave-guards card' }, d.guards.map(guardRow)), { open: false, note: down ? `${down} 名待歸位` : '全數在崗' }),
      fold('cave-tier', '擴建', expand(d), { open: !!d.nextTier && d.level >= d.nextTier.minLevel, note: d.nextTier ? `下一階 L${d.nextTier.minLevel}` : '已至最高階' }),
      fold('cave-guests', `賓客（${d.whitelist.length}）`, guests(d), { open: false }),
      fold('cave-move', '遷洞與演練', moving(d), { open: false }),
      realmCnt < maxR ? fold('cave-open-more', `再開闢一處洞府（${d.hereRealm || ''} ${realmCnt}/${maxR}）`, openCard(d), { open: false, note: d.canOpenHere ? `「${d.hereName}」可開闢` : '走到野外可再闢' }) : null,
      loot ? null : vaultCard(d),
    ];
  }

  // ---------- 三界情報 ----------
  const loadIntel = () => client.quiet('ui caveintel');
  function intelView() {
    if (!intel) return [empty('正在打聽各處洞府…')];
    const caves = intelKind === 'caves';
    const all = caves ? intel.caves : intel.ruins;
    const list = all.filter((x) => intelScope === 'all' || (intelScope === 'here' ? x.realm === intel.plane : x.need <= intel.level)).sort((a, b) => a.need - b.need);
    const card = (x) => {
      const short = x.need - intel.level;
      const far = x.realm !== intel.plane;
      return h('li', { class: `card cave-spot${short > 0 ? ' locked' : ''}` },
        h('div', { class: 'row-main' }, h('span', { class: 'name' }, x.name),
          caves ? h('span', { class: `tag ${x.home ? 'warn' : ''}` }, x.home ? '主人在內' : '主人外出') : h('span', { class: `tag ${x.looted ? '' : 'on'}` }, x.looted ? '已搜刮' : '遺寶尚存'),
          x.waitMin ? h('span', { class: 'tag' }, `${x.waitMin} 分鐘後可再取寶`) : null),
        h('p', { class: 'note' }, caves ? `${x.owner}${x.beast ? '（妖獸）' : ''}｜${x.entrance}・${x.dir}方｜守衛 L${x.guardLevel}` : `傳聞在${x.region}一帶的野外｜守衛 L${x.guardLevel}`),
        h('div', { class: 'cave-foot' }, h('span', { class: `note${short > 0 ? ' bad' : ''}` }, short > 0 ? `需 L${x.need}，還差 ${short} 級` : `需 L${x.need}，看得見入口`),
          caves ? btn(far ? `在${x.realm}` : '前往洞口', `travel ${x.entranceId}`, { walk: true, disabled: far || short > 0 }) : null));
    };
    return [
      chips('種類', [['caves', `專屬洞府（${intel.caves.length}）`], ['ruins', `古修遺跡（${intel.ruins.length}）`]], intelKind, (k) => { intelKind = k; }),
      chips('範圍', [['here', intel.plane || '本界'], ['can', '闖得進的'], ['all', '全部']], intelScope, (k) => { intelScope = k; }),
      h('p', { class: 'note' }, caves ? '進洞先過禁制與大陣，再打敗守衛；主人若在內也要一併擊敗，才能開啟藏寶陣。主人每 10 分鐘可能換地方。' : '遺跡每 20 分鐘換一處野外，每輪只能取寶一次；到了傳聞的地區，留意出口多出來的上或下。'),
      list.length ? h('ul', { class: 'list' }, list.map(card)) : empty(intelScope === 'can' ? '目前沒有闖得進的，先提升修為。' : '這裡沒有消息。'),
      h('div', { class: 'btns' }, h('button', { type: 'button', class: 'mini-btn', 'data-fk': 'intel-again', onclick: loadIntel }, '重新打聽')),
    ];
  }

  client.addTab({
    id: 'cave', label: '洞府', after: 'cultivate',
    render(d) {
      if (!d) return empty('尚未取得洞府資料。');
      const toggle = h('div', { class: 'shop-mode' }, [['mine', '我的洞府'], ['intel', '三界情報']].map(([k, text]) => h('button', {
        type: 'button', class: view === k ? 'on' : '', 'aria-pressed': String(view === k), 'data-fk': `cave-view:${k}`,
        onclick: () => { view = k; if (k === 'intel') loadIntel(); redraw(); },
      }, text)));
      return [toggle, ...(view === 'intel' ? intelView() : mine(d))].flat();
    },
  });

  client.onData((t, d) => {
    if (t === 'caveintel') {
      intel = d;
      redraw();
    } else if (t === 'cave' && d) {
      client.gate('cave', d.established || d.level >= d.openLevel);
      client.badge('cave', d.established && (d.vault.items.length || d.vault.gold) ? '石庫有戰利品' : '');
    }
  });
})();
