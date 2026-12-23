// 角色存檔版本與遷移。每次存檔寫入 schemaVersion；讀檔時依序執行遷移函式，
// 比程式新的存檔一律拒絕載入（避免舊版程式把看不懂的欄位覆蓋掉）。
import { V139_MASTER_ID_MIGRATION } from './content/sanjie-v139-sects.js';

export const SAVE_SCHEMA = 2;

export class SaveError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'SaveError';
    this.status = status; // 'corrupt' | 'future' | 'readonly' | 'quota'
  }
}

export function saveVersionOf(data) {
  const v = Number(data?.schemaVersion);
  return Number.isInteger(v) && v > 0 ? v : 1;
}

// 整份存檔內「完全等於舊 id」的字串換成新 id（師承、任務委託人等任何欄位）。
function renameValues(value, map) {
  if (typeof value === 'string') return Object.prototype.hasOwnProperty.call(map, value) ? map[value] : value;
  if (Array.isArray(value)) return value.map((v) => renameValues(v, map));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, renameValues(v, map)]));
  return value;
}

export const SAVE_MIGRATIONS = Object.freeze({
  // v2：v139 掌門 protoId 改為 <zone>/<sect>-master。
  1: (data) => renameValues(data, V139_MASTER_ID_MIGRATION),
});

export function migrateSave(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new SaveError('corrupt', '存檔內容不是角色資料');
  const from = saveVersionOf(data);
  if (from > SAVE_SCHEMA) throw new SaveError('future', `存檔版本 ${from} 比目前程式（${SAVE_SCHEMA}）新`);
  let out = data;
  for (let v = from; v < SAVE_SCHEMA; v++) out = SAVE_MIGRATIONS[v]?.(out) ?? out;
  return { ...out, schemaVersion: SAVE_SCHEMA };
}
