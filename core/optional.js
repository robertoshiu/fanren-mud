// 可缺席功能的保護（體檢規格 A-03）。
// 正式版：第一次記錄、之後只計數，遊戲繼續；測試環境（setStrict）與開發時（FANREN_STRICT=1）直接丟出。
// 內容載入階段不使用這裡：載入失敗就該停下來。
export const swallowed = new Map(); // 名稱 → { count, error }
let strict = !!globalThis.process?.env?.FANREN_STRICT;
export const setStrict = (on) => { strict = !!on; };

// 放在 catch 裡：記一筆被吞掉的錯誤。
export function swallow(name, error) {
  if (strict) throw error;
  const seen = swallowed.get(name);
  if (seen) { seen.count++; return; }
  swallowed.set(name, { count: 1, error: error?.stack || String(error) });
  globalThis.console?.warn?.(`[optional:${name}]`, error?.stack || error);
}

// 包一段可有可無的呼叫；失敗時回傳 fallback。
export function optional(name, fn, fallback) {
  try {
    return fn();
  } catch (e) {
    swallow(name, e);
    return fallback;
  }
}
