import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { bundle, transform } from '../tools/bundle.mjs';

test('打包器：轉換 import／export 寫法', () => {
  const src = "import { a, b as c } from './x.js';\nimport D from './d.js';\nimport * as N from './n.js';\nexport const k = 1;\nexport function f() {}\nexport default { a };\nexport { c };\n";
  const { code, deps } = transform(src, 't.js', (s) => s.slice(2));
  assert.deepEqual(deps, ['x.js', 'd.js', 'n.js']);
  assert.match(code, /const \{ a, b: c \} = __require\("x\.js"\);/);
  assert.match(code, /const D = __require\("d\.js"\)\.default;/);
  assert.match(code, /const N = __require\("n\.js"\);/);
  assert.match(code, /__exports\.default = \{ a \};/);
  assert.match(code, /defineProperty\(__exports, "k"/);
  assert.match(code, /defineProperty\(__exports, "c", \{ enumerable: true, get: \(\) => c \}\)/);
});

test('單機版：打包後的核心能在沙盒裡建角、存進 localStorage', async () => {
  const js = await bundle('web/local.js');
  const store = new Map();
  const listeners = [];
  const sandbox = {
    console,
    setInterval: () => 0,
    clearInterval() {},
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    },
    document: { addEventListener() {}, visibilityState: 'visible' },
    addEventListener: (...a) => listeners.push(a),
    Date, Math, JSON, Promise, Object, Array, Map, Set, Number, String, Buffer: undefined,
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(js, sandbox);
  assert.ok(sandbox.FSS_LOCAL, '沒有建立 window.FSS_LOCAL');
  const out = [];
  const t = sandbox.FSS_LOCAL.connect((m) => m.t === 'out' && out.push(m.text));
  for (const line of ['solo', 'y', '單機俠', '1', '20 20 20 20', 'y', '1']) t.send(line);
  await new Promise((r) => setTimeout(r, 200));
  const text = out.join('');
  assert.match(text, /星　團　群　俠　錄/);
  assert.match(text, /村中診所/);
  assert.ok(store.has('fss-mud:p:solo'), '角色沒有存進 localStorage');
  assert.equal(JSON.parse(store.get('fss-mud:p:solo')).name, '單機俠');
});
