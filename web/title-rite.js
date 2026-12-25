// 敕封：獲得稱號時的演出，以及點名字打開的稱號匣。
// 每個稱號有一種意象（core/content/title-lore.js），背景照意象作畫：劍修是萬劍來朝，冰修是霜花蔓生。
// 只是演出，稱號早已發放；按任意鍵、點擊或切到背景都會立即結束，按鍵照常送進輸入框。
(() => {
  const client = window.FANREN_CLIENT;
  if (!client) return;
  const { h, act, ui } = client;
  const TAU = Math.PI * 2;
  const LENGTH = 5.6; // 秒；字、印、題詞約 3.2 秒到齊，其餘留給人讀完
  const { sin, cos, min, max, abs, PI } = Math;
  const clamp = (v) => max(0, min(1, v));
  const ease = (v) => 1 - (1 - clamp(v)) ** 3;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const rnd = (n) => { const x = sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }; // 固定亂數：同一意象每次構圖相同

  // 意象：[稱號匣的單字, 主色, 輔色, 作畫(c, t, m)]；m = { w, h, x, y, r }，(x,y) 為稱號中心，r 為構圖半徑
  const line = (c, pts, w, color, a = 1) => { c.globalAlpha = a; c.strokeStyle = color; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
  const disc = (c, x, y, r, color, a = 1) => { if (r <= 0) return; c.globalAlpha = a; c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const ring = (c, x, y, r, w, color, a = 1, from = 0, to = TAU) => { if (r <= 0) return; c.globalAlpha = a; c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, from, to); c.stroke(); };
  const glow = (c, x, y, r, color, a = 1) => { if (r <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, 'transparent'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const at = (c, x, y, rot, fn) => { c.save(); c.translate(x, y); c.rotate(rot); fn(); c.restore(); };
  const motes = (c, t, m, n, color, { up = 1, size = 2.2, sway = 18, a = 0.8 } = {}) => {
    for (let i = 0; i < n; i++) {
      const life = (rnd(i) + t * (0.1 + rnd(i + 50) * 0.16)) % 1;
      const y = up > 0 ? m.h * (1.05 - life * 1.1) : m.h * (life * 1.1 - 0.05);
      disc(c, rnd(i + 9) * m.w + sin(t * 1.4 + i) * sway, y, size * (0.4 + rnd(i + 3)), color, a * sin(life * PI));
    }
  };
  const ridge = (c, m, base, amp, seed, color, a) => {
    c.globalAlpha = a; c.fillStyle = color; c.beginPath(); c.moveTo(0, m.h);
    for (let i = 0; i <= 24; i++) { const x = (i / 24) * m.w; c.lineTo(x, base - amp * (0.35 + 0.65 * abs(sin(i * 0.83 + seed) * cos(i * 0.31 + seed * 2)))); }
    c.lineTo(m.w, m.h); c.fill();
  };

  const MOTIFS = {
    // 萬劍自四方飛來，列成劍輪
    sword: ['劍', '#9fd8ff', '#e8f6ff', (c, t, m) => {
      const n = 26; const spin = t * 0.09;
      for (let i = 0; i < n; i++) {
        const k = ease(seg(t, 0.05 + rnd(i) * 0.5, 0.9 + rnd(i) * 0.5)); const ang = (i / n) * TAU + spin;
        const R = m.r * (2.6 - 1.62 * k); const len = m.r * (i % 2 ? 0.44 : 0.6);
        at(c, m.x + cos(ang) * R, m.y + sin(ang) * R, ang, () => {
          if (k < 1) line(c, [[0, 0], [m.r * 0.9 * (1 - k), 0]], 1.5, '#9fd8ff', 0.5 * (1 - k));
          const g = c.createLinearGradient(-len, 0, len * 0.4, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#4b9fd0');
          c.globalAlpha = 0.9 * k; c.fillStyle = g; c.beginPath(); c.moveTo(-len * 0.72, 0); c.lineTo(-len * 0.56, -4.5); c.lineTo(len * 0.12, -3.6); c.lineTo(len * 0.12, 3.6); c.lineTo(-len * 0.56, 4.5); c.fill();
          c.fillStyle = '#d9b566'; c.fillRect(len * 0.12, -9, 4, 18); c.fillRect(len * 0.14, -2, len * 0.18, 4);
        });
      }
      const p = seg(t, 1.75, 2.7); ring(c, m.x, m.y, m.r * (0.4 + p * 1.7), 2.5, '#cfeeff', (1 - p) * (p > 0 ? 0.8 : 0));
    }],
    // 火舌自下捲起，火羽紛飛
    flame: ['火', '#ff9a4d', '#ffe2a8', (c, t, m) => {
      const k = ease(seg(t, 0, 1.2));
      for (const [z, col, hgt] of [[0, '#7a1c0c', 1], [1, '#d9481a', 0.74], [2, '#ffb64a', 0.46]]) {
        for (let i = 0; i < 17; i++) {
          const x = (i / 16) * m.w; const H = m.h * 0.56 * hgt * k * (0.55 + 0.45 * sin(t * (2.2 + rnd(i) * 2) + i * 1.9 + z)) * (0.6 + 0.5 * abs(i - 8) / 8); const w = m.w / 14;
          c.globalAlpha = 0.5; c.fillStyle = col; c.beginPath(); c.moveTo(x - w, m.h); c.quadraticCurveTo(x - w * 0.9, m.h - H * 0.5, x + sin(t * 3 + i) * w * 0.5, m.h - H); c.quadraticCurveTo(x + w * 0.9, m.h - H * 0.5, x + w, m.h); c.fill();
        }
      }
      glow(c, m.x, m.y, m.r * 1.5 * k, 'rgba(255,120,40,0.42)'); motes(c, t * 1.7, m, 70, '#ffca7a', { size: 2.6, sway: 26 });
    }],
    // 霜花由中心六向蔓生，雪落
    frost: ['冰', '#a9e4ff', '#f2fbff', (c, t, m) => {
      const grow = (x, y, ang, len, d, delay) => {
        const k = ease(seg(t, delay, delay + 0.55)); if (k <= 0 || len < 7) return;
        const X = x + cos(ang) * len * k; const Y = y + sin(ang) * len * k; line(c, [[x, y], [X, Y]], max(0.8, d * 0.85), d > 2 ? '#e9f9ff' : '#8fd3f2', 0.35 + d * 0.13);
        if (d > 1) for (const f of [0.38, 0.66, 0.92]) for (const s of [-1, 1]) grow(x + cos(ang) * len * f, y + sin(ang) * len * f, ang + s * PI / 3, len * 0.38 * (1.15 - f * 0.5), d - 1, delay + f * 0.5);
      };
      glow(c, m.x, m.y, m.r * 1.6, 'rgba(90,170,220,0.3)', seg(t, 0, 1));
      for (let i = 0; i < 6; i++) grow(m.x, m.y, i * PI / 3 + PI / 6, m.r * 1.35, 4, 0.1);
      motes(c, t, m, 70, '#f2fbff', { up: -1, size: 2.4 });
    }],
    // 雷光自天劈落，電弧環身
    thunder: ['雷', '#c9b6ff', '#fff6c8', (c, t, m) => {
      glow(c, m.x, m.y, m.r * 1.6, 'rgba(110,80,220,0.42)', seg(t, 0, 0.8));
      const bolt = (x0, y0, x1, y1, s, a, w) => { const p = []; for (let i = 0; i <= 12; i++) { const k = i / 12; const j = sin(k * PI) * m.r * 0.24; p.push([x0 + (x1 - x0) * k + (rnd(s + i) - 0.5) * j, y0 + (y1 - y0) * k + (rnd(s + i + 40) - 0.5) * j * 0.5]); } line(c, p, w * 3.4, '#7d5cff', a * 0.32); line(c, p, w, '#fffbe6', a); };
      for (let i = 0; i < 16; i++) { const s = 0.1 + i * 0.32; const k = seg(t, s, s + 0.85); if (k > 0 && k < 1) { const side = i % 2 ? 1 : -1; const x = m.x + side * m.r * (0.7 + rnd(i + 2) * 0.95); const x0 = m.x + side * m.r * rnd(i) * 0.9; const y1 = m.h * (0.66 + rnd(i + 7) * 0.36); const a = 1 - k; bolt(x0, -10, x, y1, i * 60, a, 3); for (let b = 0; b < 3; b++) { const q = 0.35 + b * 0.18; bolt(x0 + (x - x0) * q, -10 + (y1 + 10) * q, x + (b % 2 ? 1 : -1) * m.r * (0.4 + rnd(i + b) * 0.3), y1 * (0.62 + b * 0.14), i * 60 + b * 13 + 5, a * 0.7, 1.4); } } }
      const beat = Math.floor(t * 7);
      for (let i = 0; i < 12; i++) glow(c, (i / 11) * m.w + sin(t * 0.5 + i) * 30, 0, m.r * (0.55 + rnd(i) * 0.3), 'rgba(70,56,130,0.75)', 0.8 * seg(t, 0, 0.7));
      for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + t * 0.5; const b = a + 0.72; const R = m.r * 1.02; bolt(m.x + cos(a) * R, m.y + sin(a) * R, m.x + cos(b) * R, m.y + sin(b) * R, i * 31 + beat * 7, 0.7 * seg(t, 0.6, 1.4), 1.3); }
    }],
    // 海潮一層層漲上來，浪尖捲白
    wave: ['海', '#7fd4e6', '#eafcff', (c, t, m) => {
      const k = ease(seg(t, 0, 1.5)); glow(c, m.x, m.y - m.r * 0.5, m.r * 1.3, 'rgba(190,235,255,0.34)', k);
      for (let z = 0; z < 5; z++) {
        const base = m.h * (1.16 - (0.62 - z * 0.12) * k); const A = m.h * (0.035 + z * 0.006); const pts = [];
        for (let i = 0; i <= 60; i++) { const x = (i / 60) * m.w; pts.push([x, base + sin(x * 0.011 + t * (1.5 - z * 0.12) + z * 1.8) * A + sin(x * 0.027 - t * 1.1 + z) * A * 0.4]); }
        c.globalAlpha = 0.8; c.fillStyle = ['#0c3346', '#0f4a5e', '#146478', '#1d8093', '#2f9fae'][z]; c.beginPath(); c.moveTo(0, m.h); pts.forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(m.w, m.h); c.fill();
        line(c, pts, 2.2, '#dff8ff', 0.75); for (let i = 3; i < 60; i += 7) { const [x, y] = pts[i]; if (pts[i - 1][1] > y && pts[i + 1][1] > y - 2) for (let q = 1; q < 4; q++) ring(c, x, y + 7, q * 6, 1.4, '#c9f1f8', 0.5, PI, TAU); }
      }
      motes(c, t, m, 30, '#eafcff', { size: 2 });
    }],
    // 藤蔓自兩側盤生，開花，花瓣飛落
    wood: ['花', '#ffb3c7', '#c7f0b0', (c, t, m) => {
      for (const s of [-1, 1]) for (let v = 0; v < 3; v++) {
        const k = ease(seg(t, v * 0.18, 1.7 + v * 0.2)); const P = (q) => { const a = q * PI * (1.05 + v * 0.16) + PI * 0.5; const R = m.r * (1.5 - v * 0.2) * (1 - q * 0.22); return [m.x + s * -cos(a) * R * 1.25 * (0.35 + q), m.y + sin(a) * R * 0.95]; };
        const pts = []; for (let i = 0; i <= 44 * k; i++) pts.push(P(i / 44)); if (pts.length < 2) continue; line(c, pts, 5 - v, '#4f8a4c', 0.95);
        for (let i = 3; i < pts.length; i += 3) {
          const [x, y] = pts[i]; const g = ease(seg(t, 0.35 + i * 0.028 + v * 0.15, 1.05 + i * 0.028 + v * 0.15));
          const f = (i / 3) % 3 === 0; const z = m.r * (0.07 + rnd(i + v) * 0.035) * g; if (f) for (let p = 0; p < 5; p++) at(c, x, y, p * TAU / 5 + i, () => { c.globalAlpha = 0.95; c.fillStyle = v % 2 ? '#ffd9e4' : '#ff9fba'; c.beginPath(); c.ellipse(z, 0, z, z * 0.66, 0, 0, TAU); c.fill(); });
          else at(c, x, y, i * 1.3, () => { c.globalAlpha = 0.9; c.fillStyle = '#86c470'; c.beginPath(); c.ellipse(z, 0, z * 1.15, z * 0.46, 0, 0, TAU); c.fill(); });
          if (f) disc(c, x, y, z * 0.36, '#ffe9a8');
        }
      }
      for (let i = 0; i < 34; i++) { const l = (rnd(i) + t * 0.13) % 1; at(c, rnd(i + 4) * m.w + sin(t + i) * 40, l * m.h, t * 1.6 + i, () => { c.globalAlpha = 0.85 * sin(l * PI) * seg(t, 0.4, 1.4); c.fillStyle = '#ffc4d4'; c.beginPath(); c.ellipse(0, 0, 7, 3.6, 0, 0, TAU); c.fill(); }); }
    }],
    // 三道爪痕撕開夜幕，獸瞳亮起
    beast: ['獸', '#ffcf6b', '#fff0c0', (c, t, m) => {
      for (let i = 0; i < 4; i++) {
        const k = ease(seg(t, 0.12 + i * 0.07, 0.5 + i * 0.07)); const x = m.x + (i - 1.5) * m.r * 0.62; const L = m.r * 1.35;
        const X = (q) => x + (0.5 - q) * m.r * 0.75 + sin(q * PI) * m.r * 0.16; const Y = (q) => m.y - L + q * L * 2;
        if (k > 0) { c.globalAlpha = 0.85; const g = c.createLinearGradient(0, Y(0), 0, Y(1)); g.addColorStop(0, '#ffdf8a'); g.addColorStop(0.5, '#c4551c'); g.addColorStop(1, '#4a140a'); c.fillStyle = g; c.beginPath(); for (let j = 0; j <= 20; j++) { const q = (j / 20) * k; c.lineTo(X(q) - sin(q * PI) * 11, Y(q)); } for (let j = 20; j >= 0; j--) { const q = (j / 20) * k; c.lineTo(X(q) + sin(q * PI) * 11, Y(q)); } c.fill(); }
      }
      const e = ease(seg(t, 0.9, 1.5)) * (abs(((t + 0.6) % 2.9) - 2.8) < 0.07 ? 0.1 : 1);
      for (const s of [-1, 1]) { const x = m.x + s * m.r * 0.42; const y = m.y - m.r * 0.8; glow(c, x, y, m.r * 0.5, 'rgba(255,190,60,0.55)', e); at(c, x, y, s * 0.24, () => { c.globalAlpha = 1; c.fillStyle = '#ffc13d'; c.beginPath(); c.ellipse(0, 0, m.r * 0.17, m.r * 0.085 * e, 0, 0, TAU); c.fill(); c.fillStyle = '#1a0d02'; c.beginPath(); c.ellipse(0, 0, m.r * 0.022, m.r * 0.08 * e, 0, 0, TAU); c.fill(); }); }
      motes(c, t, m, 36, '#ffb052', { size: 2 });
    }],
    // 雙翼自名後展開，羽落
    wing: ['羽', '#ffe08f', '#fffbe9', (c, t, m) => {
      const k = ease(seg(t, 0.1, 1.6)); const flap = sin(t * 1.7) * 0.05 * k; glow(c, m.x, m.y, m.r * 1.5, 'rgba(255,205,110,0.32)', k);
      for (const s of [-1, 1]) for (let row = 0; row < 3; row++) for (let i = 0; i < 13; i++) {
        const q = i / 12; const a = -PI * (0.08 + (0.5 - 0.62 * q) * k) + flap * (1 + q); const L = m.r * (1.75 - row * 0.46) * (0.66 + 0.34 * sin(q * PI * 0.8 + 0.5)) * k;
        at(c, m.x + s * m.r * (0.2 + q * 0.16), m.y + m.r * (0.1 + q * 0.32), 0, () => { c.scale(s, 1); c.rotate(a); const g = c.createLinearGradient(0, 0, L, 0); g.addColorStop(0, '#8a5a1c'); g.addColorStop(0.6, ['#e9b45a', '#f4cd80', '#fff0c8'][row]); g.addColorStop(1, '#fffaf0'); c.globalAlpha = 0.72; c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * 0.55, -L * 0.085, L, 0); c.quadraticCurveTo(L * 0.55, L * 0.07, 0, 0); c.fill(); });
      }
      for (let i = 0; i < 16; i++) { const l = (rnd(i) + t * 0.09) % 1; at(c, rnd(i + 2) * m.w, l * m.h, sin(t + i) * 0.9, () => { c.globalAlpha = 0.7 * sin(l * PI) * k; c.fillStyle = '#fff3d2'; c.beginPath(); c.ellipse(0, 0, 13, 3, 0, 0, TAU); c.fill(); }); }
    }],
    // 長龍繞名盤旋
    dragon: ['龍', '#7fe0b8', '#f0ffe9', (c, t, m) => {
      const n = 78; const P = (q) => { const u = t * 1.15 - q * 4.7; const R = m.r * (1.12 + 0.16 * sin(u * 1.7)); return [m.x + cos(u) * R * 1.32, m.y + sin(u) * R * 0.74 + sin(u * 2.6) * m.r * 0.13]; };
      const k = seg(t, 0, 0.9); glow(c, m.x, m.y, m.r * 1.6, 'rgba(60,180,140,0.26)', k);
      for (let i = n; i >= 0; i--) { const q = i / n; const [x, y] = P(q); const [X, Y] = P(q + 0.01); const w = m.r * 0.125 * (1 - q) ** 0.55 * (0.8 + 0.2 * min(1, q * 9)) + 1; disc(c, x, y, w, i % 2 ? '#1f7d62' : '#2fa582', k); disc(c, x, y, w * 0.55, '#a8f0cf', k * 0.55); if (i % 3 === 0 && q < 0.92) at(c, x, y, Math.atan2(Y - y, X - x), () => { c.globalAlpha = k * 0.9; c.fillStyle = '#ffd985'; c.beginPath(); c.moveTo(-5, -w * 0.8); c.lineTo(7, -w * 1.75); c.lineTo(5, -w * 0.7); c.fill(); }); }
      const [x, y] = P(0); const [X, Y] = P(-0.012); const s = m.r * 0.16;
      at(c, x, y, Math.atan2(Y - y, X - x), () => { if (X < x) c.scale(1, -1); c.globalAlpha = k; c.fillStyle = '#2fa582'; c.beginPath(); c.moveTo(-s, -s * 0.75); c.quadraticCurveTo(s * 0.4, -s * 0.95, s * 1.7, -s * 0.15); c.lineTo(s * 1.6, s * 0.22); c.lineTo(s * 0.5, s * 0.25); c.lineTo(s * 1.35, s * 0.6); c.quadraticCurveTo(0, s * 1.05, -s, s * 0.7); c.fill(); c.lineCap = 'round'; for (const d of [0, 0.35]) line(c, [[-s * (0.2 + d), -s * 0.7], [-s * (1 + d), -s * 1.45], [-s * (1.7 + d), -s * 1.5]], 3.4, '#ffd985', k); line(c, [[s * 1.4, 0], [s * 1.2, s * 1], [s * 0.1, s * 1.7 + sin(t * 5) * 6]], 1.8, '#ffe9b8', k); disc(c, s * 0.35, -s * 0.32, s * 0.15, '#fff3a0', k); });
      motes(c, t, m, 36, '#d6ffe6', { size: 1.8 });
    }],
    // 磷火提燈，幽魂繞行
    spirit: ['幽', '#8ff0d0', '#dffff4', (c, t, m) => {
      for (let i = 0; i < 6; i++) glow(c, (rnd(i) * 1.2 - 0.1) * m.w + sin(t * 0.4 + i) * 60, m.h * (0.7 + rnd(i + 5) * 0.3), m.r * 1.1, 'rgba(50,130,115,0.34)', seg(t, 0, 1));
      for (let i = 0; i < 13; i++) {
        const a = (i / 13) * TAU + t * 0.36; const k = ease(seg(t, i * 0.06, 0.9 + i * 0.06)); const x = m.x + cos(a) * m.r * 1.42; const y = m.y + sin(a) * m.r * 0.82 + sin(t * 2 + i) * 9; const s = m.r * 0.1 * k;
        glow(c, x, y, s * 4, 'rgba(110,240,200,0.5)', 0.85); c.globalAlpha = 0.9; c.fillStyle = '#baffea'; c.beginPath(); c.moveTo(x - s * 0.62, y); c.quadraticCurveTo(x - s * 0.7, y - s, x + sin(t * 6 + i) * s * 0.5, y - s * 2.5); c.quadraticCurveTo(x + s * 0.7, y - s, x + s * 0.62, y); c.arc(x, y, s * 0.62, 0, PI); c.fill(); disc(c, x, y, s * 0.3, '#ffffff');
        const p = []; for (let j = 0; j < 9; j++) p.push([m.x + cos(a - j * 0.045) * m.r * 1.42, m.y + sin(a - j * 0.045) * m.r * 0.82 + s * 0.4 + j]); line(c, p, 1.6, '#6fd8b8', 0.35 * k);
      }
      motes(c, t, m, 30, '#8ff0d0', { size: 1.8 });
    }],
    // 血月升起，魔氣橫流
    blood: ['魔', '#ff7a6b', '#ffd6c4', (c, t, m) => {
      const k = ease(seg(t, 0, 1.4)); const y = m.y + m.r * 1.1 * (1 - k); glow(c, m.x, y, m.r * 2, 'rgba(200,30,30,0.5)', k); const g = c.createRadialGradient(m.x - m.r * 0.3, y - m.r * 0.3, 0, m.x, y, m.r * 1.08); g.addColorStop(0, '#e8503c'); g.addColorStop(0.75, '#a01c1c'); g.addColorStop(1, '#6a0f14'); disc(c, m.x, y, m.r * 1.08, g, 0.92 * k);
      for (let i = 0; i < 7; i++) disc(c, m.x + (rnd(i) - 0.5) * m.r * 1.4, y + (rnd(i + 9) - 0.5) * m.r * 1.4, m.r * (0.05 + rnd(i + 4) * 0.12), '#6d1216', 0.4 * k);
      for (let i = 0; i < 9; i++) { const yy = m.y + (i - 4) * m.r * 0.3; const x = ((rnd(i) + t * (0.03 + rnd(i + 2) * 0.05)) % 1.4 - 0.2) * m.w; c.globalAlpha = 0.6 * k; c.fillStyle = '#12050a'; c.beginPath(); c.ellipse(x, yy, m.w * (0.16 + rnd(i + 5) * 0.16), 7 + rnd(i + 7) * 11, 0, 0, TAU); c.fill(); }
      for (let i = 0; i < 9; i++) { const l = (rnd(i + 20) + t * 0.12) % 1; const x = l * m.w * 1.2 - m.w * 0.1; const yy = m.y - m.r * (0.4 + rnd(i) * 0.9) + sin(t * 2 + i) * 14; const f = sin(t * 11 + i) * 6; line(c, [[x - 13, yy - 4 - f], [x - 5, yy], [x, yy + 3], [x + 5, yy], [x + 13, yy - 4 - f]], 2.6, '#0c0306', k); }
      motes(c, t, m, 50, '#ff5a48', { size: 2.2 });
    }],
    // 機括齒輪咬合，懸絲牽字
    craft: ['匠', '#f2b866', '#ffeccb', (c, t, m) => {
      const gear = (x, y, R, n, rot, col, a) => at(c, x, y, rot, () => { c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 2.4; c.beginPath(); for (let i = 0; i < n * 4; i++) { const q = (i / (n * 4)) * TAU; const r = i % 4 < 2 ? R : R * 0.87; c.lineTo(cos(q) * r, sin(q) * r); } c.closePath(); c.stroke(); ring(c, 0, 0, R * 0.68, 1.4, col, a); ring(c, 0, 0, R * 0.2, 2, col, a); for (let i = 0; i < 6; i++) line(c, [[cos(i * PI / 3) * R * 0.2, sin(i * PI / 3) * R * 0.2], [cos(i * PI / 3) * R * 0.68, sin(i * PI / 3) * R * 0.68]], 2, col, a); });
      const k = ease(seg(t, 0, 1)); const w = t * 0.7 + (1 - k) * 3; glow(c, m.x, m.y, m.r * 1.5, 'rgba(210,140,50,0.26)', k);
      gear(m.x, m.y, m.r * 1.18 * k, 30, w * 0.5, '#c98d3c', 0.75); gear(m.x - m.r * 1.62, m.y + m.r * 0.72, m.r * 0.74 * k, 18, -w * 0.83 + 0.1, '#a87431', 0.7); gear(m.x + m.r * 1.62, m.y - m.r * 0.72, m.r * 0.74 * k, 18, -w * 0.83, '#a87431', 0.7); gear(m.x + m.r * 1.3, m.y + m.r * 1.02, m.r * 0.42 * k, 11, w * 1.35, '#e0a95a', 0.6); gear(m.x - m.r * 1.3, m.y - m.r * 1.02, m.r * 0.42 * k, 11, w * 1.35, '#e0a95a', 0.6);
      for (let i = 0; i < 9; i++) line(c, [[m.x + (i - 4) * m.r * 0.34, -5], [m.x + (i - 4) * m.r * 0.22 + sin(t * 2 + i) * 3, m.y - m.r * 0.24]], 1, '#ffe7bf', 0.5 * seg(t, 0.4, 1.2));
      for (let i = 0; i < 26; i++) { const l = (rnd(i) + t * 0.9) % 1; const a = rnd(i + 3) * TAU; disc(c, m.x + cos(a) * m.r * (1.18 + l * 0.5), m.y + sin(a) * m.r * (1.18 + l * 0.5) + l * l * 40, 2 * (1 - l), '#ffd27a', k); }
    }],
    // 星宿一顆顆點亮，連成星圖
    star: ['星', '#a9c4ff', '#fff6d6', (c, t, m) => {
      for (let i = 0; i < 130; i++) disc(c, rnd(i) * m.w, rnd(i + 300) * m.h, 0.6 + rnd(i + 7) * 1.4, '#dfe8ff', (0.35 + 0.45 * sin(t * 2 + i)) * seg(t, 0, 0.8));
      const k = ease(seg(t, 0.1, 1.5)); at(c, m.x, m.y, t * 0.06, () => { for (const [r, a] of [[1.5, 0.5], [1.3, 0.35], [0.98, 0.28]]) ring(c, 0, 0, m.r * r, 1.2, '#8fb0ff', a, 0, TAU * k); for (let i = 0; i < 56 * k; i++) { const a = (i / 56) * TAU; const l = i % 7 ? 0.03 : 0.08; line(c, [[cos(a) * m.r * 1.5, sin(a) * m.r * 1.5], [cos(a) * m.r * (1.5 - l), sin(a) * m.r * (1.5 - l)]], 1.2, '#b9ceff', 0.7); } });
      // 北斗橫過名後，左下右上各一組小星官
      const SHAPES = [[[-1.5, -0.62], [-1.02, -0.8], [-0.62, -0.62], [-0.16, -0.5], [0.05, -0.02], [0.72, 0.02], [0.86, -0.5], [-0.16, -0.5]], [[-1.3, 0.62], [-0.86, 0.94], [-0.4, 0.72], [-0.7, 0.44], [-1.3, 0.62]], [[0.66, 0.98], [1.06, 0.6], [1.5, 0.74], [1.34, 0.22]]];
      SHAPES.forEach((pts, z) => pts.forEach(([X, Y], i) => { const d = 0.25 + z * 0.35 + i * 0.12; const q = seg(t, d, d + 0.28); const x = m.x + X * m.r; const y = m.y + Y * m.r; if (i && q > 0) { const [px, py] = [m.x + pts[i - 1][0] * m.r, m.y + pts[i - 1][1] * m.r]; line(c, [[px, py], [px + (x - px) * q, py + (y - py) * q]], 1.6, '#cfdcff', 0.75); } const big = z ? 0.7 : 1; glow(c, x, y, 26 * q * big, 'rgba(200,215,255,0.9)', q * (0.8 + 0.2 * sin(t * 4 + i))); disc(c, x, y, 4 * q * big, '#ffffff'); }));
      for (let i = 0; i < 3; i++) { const q = seg(t, 1 + i * 1.3, 1.6 + i * 1.3); if (q > 0 && q < 1) { const x = m.w * (0.15 + i * 0.3) + q * m.w * 0.36; const y = m.h * 0.1 + q * m.h * 0.24; line(c, [[x - 90, y - 34], [x, y]], 2, '#ffffff', sin(q * PI)); } }
    }],
    // 太極居中，八卦輪轉
    dao: ['道', '#ffdf8e', '#ffffff', (c, t, m) => {
      const k = ease(seg(t, 0, 1.3)); const R = m.r * 0.92 * k; glow(c, m.x, m.y, m.r * 1.9, 'rgba(230,180,80,0.34)', k);
      at(c, m.x, m.y, t * 0.32, () => { c.globalAlpha = 0.42; c.fillStyle = '#f1e6c4'; c.beginPath(); c.arc(0, 0, R, -PI / 2, PI / 2); c.arc(0, R / 2, R / 2, PI / 2, -PI / 2, true); c.arc(0, -R / 2, R / 2, PI / 2, -PI / 2); c.fill(); c.fillStyle = '#0a0f10'; c.beginPath(); c.arc(0, 0, R, PI / 2, -PI / 2); c.arc(0, -R / 2, R / 2, -PI / 2, PI / 2); c.arc(0, R / 2, R / 2, -PI / 2, PI / 2, true); c.fill(); disc(c, 0, -R / 2, R * 0.12, '#0a0f10', 0.6); disc(c, 0, R / 2, R * 0.12, '#f1e6c4', 0.5); ring(c, 0, 0, R, 2, '#ffdf8e', 0.9); });
      const TRI = [7, 3, 5, 1, 0, 4, 2, 6];
      at(c, m.x, m.y, -t * 0.16, () => TRI.forEach((b, i) => at(c, cos(i * PI / 4) * m.r * 1.36, sin(i * PI / 4) * m.r * 1.36, i * PI / 4 + PI / 2, () => { const q = ease(seg(t, 0.4 + i * 0.1, 0.9 + i * 0.1)); c.fillStyle = '#ffdf8e'; c.globalAlpha = 0.95 * q; const w = m.r * 0.3; for (let j = 0; j < 3; j++) { const y = (j - 1) * m.r * 0.095; if (b >> j & 1) c.fillRect(-w / 2, y, w, m.r * 0.045); else { c.fillRect(-w / 2, y, w * 0.42, m.r * 0.045); c.fillRect(w * 0.08, y, w * 0.42, m.r * 0.045); } } })));
      for (const r of [1.14, 1.6]) ring(c, m.x, m.y, m.r * r * k, 1.4, '#ffdf8e', 0.6); motes(c, t, m, 34, '#ffe9b8', { size: 2 });
    }],
    // 明月當空，薄雲與霓裳流過
    moon: ['月', '#d9e6ff', '#fff8ff', (c, t, m) => {
      const k = ease(seg(t, 0, 1.3)); const y = m.y - m.r * 0.1; glow(c, m.x, y, m.r * 2.1, 'rgba(170,195,255,0.42)', k); const g = c.createRadialGradient(m.x - m.r * 0.35, y - m.r * 0.35, 0, m.x, y, m.r * 1.15); g.addColorStop(0, '#f3f5ff'); g.addColorStop(1, '#93a6d6'); disc(c, m.x, y, m.r * 1.15, g, 0.6 * k);
      for (let i = 0; i < 5; i++) disc(c, m.x + (rnd(i) - 0.5) * m.r * 1.3, y + (rnd(i + 3) - 0.5) * m.r * 1.3, m.r * (0.08 + rnd(i + 8) * 0.13), '#8797c6', 0.32 * k);
      for (let i = 0; i < 6; i++) { const x = ((rnd(i) + t * 0.035) % 1.3 - 0.15) * m.w; at(c, x, m.y + (i - 2.5) * m.r * 0.46, 0, () => { c.scale(1, 0.13); glow(c, 0, 0, m.r * (0.8 + rnd(i + 3) * 0.6), 'rgba(24,32,58,0.6)', k); }); }
      for (let r = 0; r < 3; r++) for (let q = 0; q < 7; q++) { const p = []; for (let i = 0; i <= 40 * ease(seg(t, 0.3 + r * 0.2, 1.8 + r * 0.2)); i++) { const u = i / 40; p.push([u * m.w * 1.1 - m.w * 0.05, m.y + m.r * (0.75 - r * 0.72) + sin(u * 6 + t * 1.2 + r * 2) * m.r * 0.3 + q * 3 * sin(u * 5 + t + r)]); } if (p.length > 1) line(c, p, 1.3, ['#ffd9ee', '#d9e6ff', '#e9dcff'][r], 0.38); }
      motes(c, t, m, 36, '#ffffff', { up: -1, size: 1.8 });
    }],
    // 群峰自雲海拔起
    mount: ['嶽', '#cfe0c2', '#fff4d6', (c, t, m) => {
      const k = (d) => ease(seg(t, d, d + 1.1)); glow(c, m.x, m.y - m.r * 0.2, m.r * 1.8, 'rgba(240,205,130,0.42)', k(0)); disc(c, m.x, m.y - m.r * 0.35, m.r * 0.82, '#f3d592', 0.4 * k(0));
      [['#4d635e', 0.62, 0.42, 1.2], ['#364a47', 0.76, 0.36, 3.1], ['#22322f', 0.9, 0.3, 5.3], ['#111b19', 1.03, 0.26, 7.7]].forEach(([col, b, a, s], i) => { const q = k(i * 0.2); ridge(c, m, m.h * (b + (1 - q) * 0.7), m.h * a, s, col, 0.95); for (let j = 0; j < 5; j++) { const x = ((rnd(j + i * 7) + t * 0.018 * (i + 1)) % 1.3 - 0.15) * m.w; c.globalAlpha = 0.13 * q; c.fillStyle = '#e9f0e6'; c.beginPath(); c.ellipse(x, m.h * (b - 0.02), m.w * 0.17, 11, 0, 0, TAU); c.fill(); } });
      const s = seg(t, 0.2, 1.3); for (let i = 0; i < 26; i++) { const x = rnd(i) * m.w; const y = m.h * (0.55 + rnd(i + 5) * 0.4) - sin(s * PI) * m.h * 0.24 * rnd(i + 9); at(c, x, y, i + t, () => { c.globalAlpha = 1 - s; c.fillStyle = '#5a6f69'; c.fillRect(-4, -4, 8 + rnd(i) * 7, 7); }); }
    }],
    // 日晷飛轉，流沙落下
    time: ['歲', '#f3d9a0', '#fffaf0', (c, t, m) => {
      const k = ease(seg(t, 0, 1.1)); const R = m.r * 1.32 * k; glow(c, m.x, m.y, m.r * 1.8, 'rgba(200,165,90,0.28)', k); for (const r of [1, 0.84, 0.5]) ring(c, m.x, m.y, R * r, 1.8, '#d9b566', 0.75);
      c.font = `${m.r * 0.15}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const hand = ease(seg(t, 0.1, 2.6)) * TAU * 2.25 + t * 0.12;
      [...'子丑寅卯辰巳午未申酉戌亥'].forEach((z, i) => { const a = (i / 12) * TAU - PI / 2; const near = max(0, cos(a - hand + PI / 2)) ** 14; c.globalAlpha = 0.5 + 0.5 * near; c.fillStyle = near > 0.4 ? '#ffffff' : '#e9cf94'; c.fillText(z, m.x + cos(a) * R * 0.92, m.y + sin(a) * R * 0.92); for (let j = 0; j < 5; j++) { const b = a + (j / 60) * TAU + TAU / 24; line(c, [[m.x + cos(b) * R * 0.84, m.y + sin(b) * R * 0.84], [m.x + cos(b) * R * 0.79, m.y + sin(b) * R * 0.79]], 1.2, '#d9b566', 0.6); } });
      for (let i = 0; i < 26; i++) { const a = hand - PI / 2 - i * 0.022; line(c, [[m.x + cos(a) * R * 0.5, m.y + sin(a) * R * 0.5], [m.x + cos(a) * R * 0.82, m.y + sin(a) * R * 0.82]], 3, '#ffe9b8', (1 - i / 26) * (i ? 0.2 : 1)); }
      for (let i = 0; i < 110; i++) { const l = (rnd(i) + t * (0.24 + rnd(i + 2) * 0.12)) % 1; const s = i % 2 ? 1 : -1; disc(c, m.x + s * (m.r * 1.75 + (rnd(i + 5) - 0.5) * (12 + l * 50)), l * m.h, 1.6, '#f3d9a0', 0.75 * k); }
    }],
    // 琴弦震動，音波一圈圈盪開
    sound: ['音', '#ffd0f0', '#fff6fd', (c, t, m) => {
      glow(c, m.x, m.y, m.r * 1.7, 'rgba(210,120,190,0.28)', seg(t, 0, 1)); for (let i = 0; i < 7; i++) { const l = ((t * 0.34 + i / 7) % 1); ring(c, m.x, m.y, m.r * (0.3 + l * 2.2), 2.4 * (1 - l) + 0.4, '#ffc2ea', (1 - l) * 0.75 * seg(t, 0.1, 0.9)); }
      for (let s = 0; s < 7; s++) { const y = m.y + (s - 3) * m.r * 0.27; const pluck = 0.2 + s * 0.13; const A = m.r * 0.17 * Math.exp(-max(0, (t - pluck) % 2.4) * 1.5) * (t > pluck ? 1 : 0); const k = ease(seg(t, 0, 0.5 + s * 0.05)); const p = []; for (let i = 0; i <= 70; i++) { const u = i / 70; p.push([m.x + (u - 0.5) * m.w * 1.05 * k, y + sin(u * PI) * sin(u * PI * (3 + s)) * sin(t * 34 + s) * A]); } line(c, p, 1.5, '#ffe6f8', 0.75); }
      for (let i = 0; i < 24; i++) { const l = (rnd(i) + t * 0.2) % 1; const x = m.x + (rnd(i + 3) - 0.5) * m.w * 0.95; const y = m.y - (l - 0.35) * m.r * 2.4; disc(c, x + sin(t * 2 + i) * 12, y, 3.8, '#ffd0f0', sin(l * PI)); line(c, [[x + 3 + sin(t * 2 + i) * 12, y], [x + 3 + sin(t * 2 + i) * 12, y - 17]], 1.5, '#ffd0f0', sin(l * PI)); }
    }],
    // 長風捲雲，流線環身
    wind: ['風', '#bfeee0', '#ffffff', (c, t, m) => {
      glow(c, m.x, m.y, m.r * 1.6, 'rgba(110,190,170,0.26)', seg(t, 0, 1));
      for (let i = 0; i < 26; i++) { const d = rnd(i) * 1.2; const head = ((t - d) * (0.42 + rnd(i + 4) * 0.3)) % 1.7; if (t < d) continue; const p = []; for (let j = 0; j < 30; j++) { const u = head - j * 0.018; if (u < 0) break; const a = u * 5.2 + rnd(i + 8) * TAU; const R = m.r * (0.75 + rnd(i + 2) * 0.95 + u * 0.32); p.push([m.x + cos(a) * R * 1.45, m.y + sin(a) * R * 0.62]); } if (p.length > 1) line(c, p, 1.2 + rnd(i) * 2.4, i % 3 ? '#a9e2d2' : '#f4fffb', 0.7 * min(1, (1.7 - head) * 2)); }
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = m.x + s * m.r * (1.75 - i * 0.12) + sin(t + i) * 8; const y = m.y + s * m.r * (0.55 - i * 0.5); const k = ease(seg(t, 0.3 + i * 0.2, 1.3 + i * 0.2)); const p = []; for (let j = 0; j <= 40 * k; j++) { const a = j * 0.24 - PI / 2; const R = m.r * 0.22 * (1 - j / 46); p.push([x + s * cos(a) * R, y - sin(a) * R]); } if (p.length > 1) line(c, p, 3, '#e6fff8', 0.8); line(c, [[x, y + m.r * 0.22], [x - s * m.r * 0.8 * k, y + m.r * 0.22]], 3, '#e6fff8', 0.8 * k); }
      for (let i = 0; i < 22; i++) { const l = (rnd(i) + t * 0.42) % 1; at(c, l * m.w * 1.1 - 20, rnd(i + 6) * m.h + sin(l * 9 + i) * 30, t * 4 + i, () => { c.globalAlpha = 0.8 * sin(l * PI); c.fillStyle = '#9fd6b0'; c.beginPath(); c.ellipse(0, 0, 8, 3, 0, 0, TAU); c.fill(); }); }
    }],
    // 墨煙聚攏又散開，煙後一張無相面具
    shadow: ['影', '#c7b8e6', '#f4efff', (c, t, m) => {
      const k = ease(seg(t, 0.2, 1.5)); glow(c, m.x, m.y, m.r * 1.8, 'rgba(110,85,170,0.4)', k); const y = m.y - m.r * 0.05; const w = m.r * 0.92; const H = m.r * 1.22;
      c.globalAlpha = 0.5 * k; const g = c.createLinearGradient(m.x - w, 0, m.x + w, 0); g.addColorStop(0, '#efe8ff'); g.addColorStop(0.5, '#9a8cc0'); g.addColorStop(0.505, '#1b1630'); g.addColorStop(1, '#3a3158'); c.fillStyle = g; c.beginPath(); c.moveTo(m.x, y - H); c.bezierCurveTo(m.x + w * 1.1, y - H, m.x + w, y + H * 0.35, m.x, y + H); c.bezierCurveTo(m.x - w, y + H * 0.35, m.x - w * 1.1, y - H, m.x, y - H); c.fill();
      for (const s of [-1, 1]) { const o = ease(seg(t, 1.2, 1.7)); at(c, m.x + s * w * 0.42, y - H * 0.34, s * 0.16, () => { c.globalAlpha = 0.95 * k; c.fillStyle = '#07050f'; c.beginPath(); c.ellipse(0, 0, w * 0.24, H * 0.055, 0, 0, TAU); c.fill(); glow(c, 0, 0, w * 0.3 * o, 'rgba(200,170,255,0.85)', o); }); }
      const open = ease(seg(t, 0.5, 1.8)); for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1; const x = m.x + s * (rnd(i) * 0.5 + open * 1.25 + rnd(i + 4) * 0.5) * m.r + sin(t * 0.8 + i) * 16; const yy = m.y + (rnd(i + 7) - 0.5) * m.r * 2.9 + cos(t * 0.6 + i) * 12; const R = m.r * (0.3 + rnd(i + 2) * 0.35); const f = c.createRadialGradient(x, yy, 0, x, yy, R); f.addColorStop(0, 'rgba(16,12,28,0.9)'); f.addColorStop(1, 'rgba(16,12,28,0)'); c.globalAlpha = 1; c.fillStyle = f; c.fillRect(x - R, yy - R, R * 2, R * 2); }
      motes(c, t, m, 30, '#c7b8e6', { size: 1.7 });
    }],
  };

  // ---------- 播放 ----------
  const queue = [];
  let cur = null;
  const enabled = () => ui.store.get('titlefx') !== '0';
  // 圖形版可改寫 mode，讓「純文字」與「關閉動畫」的設定一併生效
  const api = { MOTIFS, mode: null, get current() { return cur; }, play, skip: () => cur?.end(), pending: () => queue.length };
  const modeNow = () => (enabled() ? api.mode?.() || 'full' : 'off');
  const busy = () => cur || document.hidden || client.vitals?.fighting || document.querySelector('.gfx-rite, dialog[open], .tablock');
  let waiting = 0;
  function pump() {
    clearTimeout(waiting);
    if (!queue.length) return;
    if (busy()) { waiting = setTimeout(pump, 400); return; } // 戰鬥、破境演出或對話框結束後再播
    play(queue.shift());
  }

  function play(d) {
    cur?.end(true);
    const mode = modeNow();
    if (mode === 'off') { ui.toast(`得封「${d.title}」：${d.lore}`); return null; }
    const still = mode === 'still' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const [, tone, , draw] = MOTIFS[d.theme] || MOTIFS.dao;
    const chars = [...d.title];
    const canvas = h('canvas', null);
    const name = h('div', { class: 'tr-title' }, chars.map((ch, i) => h('b', { style: `--i:${i}` }, ch)), h('span', { class: 'tr-seal' }, h('i', null, '敕'), h('i', null, '封')));
    const root = h('div', { class: `title-rite${still ? ' still' : ''}`, 'aria-hidden': 'true', style: `--tone:${tone};--size:min(88px, ${(82 / (chars.length + 0.6)).toFixed(2)}vw)` },
      canvas,
      h('div', { class: 'tr-box' }, d.source ? h('div', { class: 'tr-src' }, d.source) : null, name, h('div', { class: 'tr-lore' }, [...d.lore].map((ch, i) => h('span', { style: `--i:${i}` }, ch))), d.perk ? h('div', { class: 'tr-perk' }, d.perk) : null),
      h('div', { class: 'tr-skip' }, '按任意鍵或點擊跳過'));
    document.body.append(root);
    const dpr = min(1.6, window.devicePixelRatio || 1);
    const m = { w: root.clientWidth, h: root.clientHeight };
    Object.assign(m, { x: m.w / 2, y: m.h / 2, r: min(m.w * 0.3, m.h * 0.3, 270) });
    canvas.width = Math.round(m.w * dpr);
    canvas.height = Math.round(m.h * dpr);
    const c = canvas.getContext('2d');
    const paint = (t) => { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, m.w, m.h); c.lineCap = 'round'; c.lineJoin = 'round'; draw(c, t, m); };
    let raf = 0;
    let t0 = 0;
    const me = { title: d.title, theme: d.theme, still, t: 0, frames: 0, done: false };
    const skip = () => me.end();
    me.end = (now = false) => {
      if (me.done) return;
      me.done = true;
      cur = null;
      cancelAnimationFrame(raf);
      clearTimeout(me.timer);
      window.removeEventListener('keydown', skip, true);
      document.removeEventListener('visibilitychange', skip);
      if (now) root.remove();
      else {
        const who = document.getElementById('who-name');
        const to = d.worn && !still ? who?.getBoundingClientRect() : null;
        root.classList.remove('on');
        root.classList.add('out');
        // 佩戴中的稱號飛向右側的名字
        if (to?.width && to.right <= window.innerWidth + 1 && to.top >= 0 && who.offsetParent) {
          const from = name.getBoundingClientRect();
          name.animate([{ transform: 'none' }, { transform: `translate(${to.left + to.width / 2 - from.left - from.width / 2}px, ${to.top + to.height / 2 - from.top - from.height / 2}px) scale(${max(0.12, 18 / (from.height || 60)).toFixed(3)})` }], { duration: 420, easing: 'cubic-bezier(0.5, 0, 0.7, 0.4)', fill: 'forwards' });
          setTimeout(() => { who.classList.remove('honored'); void who.offsetWidth; who.classList.add('honored'); }, 380);
        }
        setTimeout(() => root.remove(), 460);
      }
      me.resolve();
      pump();
    };
    me.finished = new Promise((r) => { me.resolve = r; });
    const frame = (ts) => {
      t0 ||= ts;
      me.t = (ts - t0) / 1000;
      if (me.t >= LENGTH) return me.end();
      try { paint(me.t); } catch (e) { console.error('[title-rite]', e); return me.end(true); }
      me.frames++;
      raf = requestAnimationFrame(frame);
    };
    cur = me;
    root.addEventListener('pointerdown', skip);
    window.addEventListener('keydown', skip, true);
    document.addEventListener('visibilitychange', skip);
    if (still) { paint(2.6); me.timer = setTimeout(skip, LENGTH * 1000); } else raf = requestAnimationFrame(frame);
    requestAnimationFrame(() => root.classList.add('on'));
    return me;
  }

  // ---------- 稱號匣 ----------
  let dlg = null;
  function openBox() {
    if (!dlg) {
      dlg = h('dialog', { class: 'reset-dialog title-dialog', 'aria-labelledby': 'title-box-h' });
      dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
      document.body.append(dlg);
    }
    drawBox(null);
    if (!dlg.open) dlg.showModal();
    client.quiet('ui titles');
  }
  const wear = (t) => { act(`title ${t}`); client.quiet('ui titles'); };
  function drawBox(d) {
    const list = d?.titles || [];
    const fx = h('input', { type: 'checkbox', checked: enabled(), onchange: (e) => ui.store.set('titlefx', e.target.checked ? '1' : '0') });
    dlg.replaceChildren(...[
      h('h2', { id: 'title-box-h' }, `稱號匣（${d ? list.length : '…'}）`),
      d && !list.length ? h('p', null, '還沒有稱號。師門貢獻滿 30 點，可在師父面前用 contribute exchange 稱號 換取本門專屬稱號；推進主線與劇情也會獲封。') : null,
      list.length ? h('ul', { class: 'title-list' }, [...list].reverse().map((x) => {
        const [sign, tone] = MOTIFS[x.theme] || MOTIFS.dao;
        return h('li', { class: x.worn ? 'worn' : '' },
          h('span', { class: 'title-sign', style: `--tone:${tone}`, 'aria-hidden': 'true' }, sign),
          h('div', null, h('span', { class: 'tn' }, x.title), h('span', { class: 'tl' }, x.lore), x.perk ? h('span', { class: 'tp-perk' }, x.perk) : null),
          h('div', { class: 'acts' },
            h('button', { type: 'button', 'aria-label': `${x.worn ? '卸下' : '佩戴'}${x.title}`, onclick: () => wear(x.worn ? 'none' : x.title) }, x.worn ? '卸下' : '佩戴'),
            h('button', { type: 'button', 'aria-label': `重演${x.title}的敕封`, onclick: () => { dlg.close(); play({ ...x, perk: '', source: '重演', worn: false }); } }, '重演')));
      })) : null,
      h('div', { class: 'title-foot' }, h('label', null, fx, '獲得稱號時播放動畫'), h('button', { type: 'button', class: 'primary', onclick: () => dlg.close() }, '完成')),
    ].filter(Boolean));
  }
  const who = document.getElementById('who-name');
  if (who?.tagName === 'BUTTON') who.addEventListener('click', openBox);

  client.onData((t, d) => {
    if (t === 'title' && d?.title) { queue.push(d); pump(); } else if (t === 'titles' && d && dlg?.open) drawBox(d);
  });
  window.FANREN_TITLE = api;
})();
