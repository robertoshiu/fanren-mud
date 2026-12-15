// 文字工具：色碼標記、中文寬度、方向名稱、數字轉中文。核心只產生 {HIR} 這類標記，由外殼轉成 ANSI 或 HTML。

export const COLORS = {
  RED: '31', HIR: '1;31', GRN: '32', HIG: '1;32', YEL: '33', HIY: '1;33',
  BLU: '34', HIB: '1;34', MAG: '35', HIM: '1;35', CYN: '36', HIC: '1;36',
  WHT: '37', HIW: '1;37', NOR: '0',
};
const COLOR_RE = /\{(RED|HIR|GRN|HIG|YEL|HIY|BLU|HIB|MAG|HIM|CYN|HIC|WHT|HIW|NOR)\}/g;

// 可點擊連結：{LINK=指令|種類}文字{/LINK}。網頁客戶端把它變成按鈕，telnet 只顯示文字。
// 種類：dir（直接走）、npc、player、item、corpse（點了跳出動作選單）。
const LINK_RE = /\{LINK=[^{}]*\}|\{\/LINK\}/g;

export function link(cmd, text, kind = 'dir') {
  return `{LINK=${String(cmd).replace(/[{}|]/g, '')}|${kind}}${text}{/LINK}`;
}

// 玩家輸入不能夾帶連結標記，免得別人點了就執行指令
export function sanitizeInput(s) {
  return String(s).replace(/\{\/?LINK[^}]*\}/gi, '');
}

// 螢幕閱讀器模式：去掉方塊血條、框線與裝飾符號（數字與文字保留）
export function forScreenReader(s) {
  return String(s)
    .replace(/[■□]+/g, '')
    .replace(/[─━│┃┌┐└┘├┤┬┴┼═]+/g, ' ')
    .replace(/[◎★◆◇☆]/g, '')
    .replace(/●/g, '線上')
    .replace(/○/g, '');
}

export function toAnsi(s) {
  return String(s).replace(LINK_RE, '').replace(COLOR_RE, (_, c) => (c === 'NOR' ? '\x1b[0m' : `\x1b[0;${COLORS[c]}m`));
}

export function strip(s) {
  return String(s).replace(LINK_RE, '').replace(COLOR_RE, '');
}

function charWidth(code) {
  if (code < 0x1100) return 1;
  if (
    (code >= 0x1100 && code <= 0x115f) ||
    (code >= 0x2e80 && code <= 0xa4cf) ||
    (code >= 0xac00 && code <= 0xd7a3) ||
    (code >= 0xf900 && code <= 0xfaff) ||
    (code >= 0xfe30 && code <= 0xfe4f) ||
    (code >= 0xff00 && code <= 0xff60) ||
    (code >= 0xffe0 && code <= 0xffe6) ||
    (code >= 0x20000 && code <= 0x3fffd)
  ) return 2;
  if (code === 0x25a0 || code === 0x25a1 || code === 0x2605 || code === 0x2606) return 2;
  return 1;
}

export function width(s) {
  let w = 0;
  for (const ch of strip(s)) w += charWidth(ch.codePointAt(0));
  return w;
}

export function pad(s, w, align = 'left') {
  const gap = Math.max(0, w - width(s));
  if (align === 'right') return ' '.repeat(gap) + s;
  if (align === 'center') return ' '.repeat(gap >> 1) + s + ' '.repeat(gap - (gap >> 1));
  return s + ' '.repeat(gap);
}

export function bar(cur, max, len = 10) {
  const n = max > 0 ? Math.max(0, Math.min(len, Math.round((cur / max) * len))) : 0;
  return '■'.repeat(n) + '□'.repeat(len - n);
}

const DIGITS = '零一二三四五六七八九';
export function cnum(n) {
  n = Math.floor(Number(n) || 0);
  if (n < 0) return '負' + cnum(-n);
  if (n < 10) return DIGITS[n];
  if (n < 20) return '十' + (n % 10 ? DIGITS[n % 10] : '');
  if (n >= 100000000) return cnum(Math.floor(n / 100000000)) + '億' + (n % 100000000 ? (n % 100000000 < 10000000 ? '零' : '') + cnum(n % 100000000) : '');
  if (n >= 10000) return cnum(Math.floor(n / 10000)) + '萬' + (n % 10000 ? (n % 10000 < 1000 ? '零' : '') + cnum(n % 10000) : '');
  const units = [['千', 1000], ['百', 100], ['十', 10]];
  let out = '';
  let zero = false;
  let started = false;
  for (const [u, v] of units) {
    const d = Math.floor(n / v) % 10;
    if (d) {
      if (zero && started) out += '零';
      out += DIGITS[d] + u;
      zero = false;
      started = true;
    } else if (started) zero = true;
  }
  if (n % 10) out += (zero ? '零' : '') + DIGITS[n % 10];
  return out;
}

export const DIRS = ['north', 'south', 'east', 'west', 'up', 'down', 'northeast', 'northwest', 'southeast', 'southwest', 'enter', 'out'];

export const DIR_NAMES = {
  north: '北', south: '南', east: '東', west: '西', up: '上', down: '下',
  northeast: '東北', northwest: '西北', southeast: '東南', southwest: '西南', enter: '裡面', out: '外面',
};

export const DIR_ALIASES = {
  n: 'north', s: 'south', e: 'east', w: 'west', u: 'up', d: 'down',
  ne: 'northeast', nw: 'northwest', se: 'southeast', sw: 'southwest',
  北: 'north', 南: 'south', 東: 'east', 西: 'west', 上: 'up', 下: 'down',
  東北: 'northeast', 西北: 'northwest', 東南: 'southeast', 西南: 'southwest', 進: 'enter', 出: 'out',
  north: 'north', south: 'south', east: 'east', west: 'west', up: 'up', down: 'down',
  northeast: 'northeast', northwest: 'northwest', southeast: 'southeast', southwest: 'southwest', enter: 'enter', out: 'out',
};

export const REVERSE = {
  north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up',
  northeast: 'southwest', southwest: 'northeast', northwest: 'southeast', southeast: 'northwest', enter: 'out', out: 'enter',
};

export const DIR_VEC = {
  north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0],
  northeast: [1, -1], northwest: [-1, -1], southeast: [1, 1], southwest: [-1, 1],
};

// 句子模板：$N 行動者、$n 目標、$w 武器、$l 部位、$P 行動者的他/她、$p 目標的他/她
export function fill(tpl, v = {}) {
  return String(tpl)
    .replace(/\$N/g, v.N ?? '')
    .replace(/\$n/g, v.n ?? '')
    .replace(/\$w/g, v.w ?? '')
    .replace(/\$l/g, v.l ?? '')
    .replace(/\$P/g, v.P ?? '他')
    .replace(/\$p/g, v.p ?? '他');
}

// ---------- 戰鬥敘述的上色：武器與招式各用一種顏色 ----------
// 嵌在其他顏色裡的片段用 {C=色}…{/C} 標記，結束後回到外層原本的顏色（resolveSpans 轉回一般色碼）
export const WEAPON_COLOR = 'YEL';
export const MOVE_COLOR = 'HIM';

export function span(text, color) {
  return `{C=${color}}${strip(text)}{/C}`;
}

const SPAN_RE = /\{C=(RED|HIR|GRN|HIG|YEL|HIY|BLU|HIB|MAG|HIM|CYN|HIC|WHT|HIW)\}|\{\/C\}|\{(RED|HIR|GRN|HIG|YEL|HIY|BLU|HIB|MAG|HIM|CYN|HIC|WHT|HIW|NOR)\}/g;

export function resolveSpans(s) {
  s = String(s);
  if (!s.includes('{C=')) return s;
  let cur = null;
  const stack = [];
  return s.replace(SPAN_RE, (m, open, plain) => {
    if (open) {
      stack.push(cur);
      cur = open;
      return `{${open}}`;
    }
    if (m === '{/C}') {
      cur = stack.length ? stack.pop() : null;
      return cur ? `{${cur}}` : '{NOR}';
    }
    cur = plain === 'NOR' ? null : plain;
    return m;
  });
}

// 招式名稱：「…」裡的短名稱（2～10 字、不含標點；不是「道：「…」」這種對白，也不是「轟」「噗」這種狀聲詞）改成招式色
export function markMoves(tpl) {
  return String(tpl).replace(/(?<![：:呼喊叫道說唸念唱罵吼])「([^「」\n]+)」/g, (m, inner) => {
    const name = strip(inner).replace(/\{\/?C(=[A-Z]+)?\}/g, '');
    if (name.length < 2 || name.length > 10 || /[，。！？；…、,.!?~～]/.test(name)) return m;
    return `「${span(name, MOVE_COLOR)}」`;
  });
}

export function pronoun(obj) {
  if (!obj) return '它';
  if (obj.gender === 'female') return '她';
  if (obj.gender === 'none') return '它';
  return '他';
}

export function capitalize(s) {
  s = String(s || '');
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

export function isAscii(s) {
  return /^[\x20-\x7e]+$/.test(String(s || ''));
}

export function fmtNum(n) {
  return Math.floor(n).toLocaleString('en-US');
}
