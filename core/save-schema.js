// 角色存檔格式版本與遷移。
// v1：v141 以前。單檔版打包時曾用全域字串取代改掉部分欄位與代號（例 fatima → legacyCompanion），
//     造成單檔版與原始碼版的存檔互不相容；遷移時一律還原成原始碼的正式名稱。
// v2：打包不再改動任何代號，兩種版本的存檔完全相同。
export const SAVE_SCHEMA = 2;

// 只出現在欄位名（物件鍵）。
const LEGACY_FIELDS = Object.freeze({
  legacyCompanion: 'fatima',
  舊靈械Owned: 'mhOwned',
  舊靈械Loan: 'mhLoan',
  舊靈械Tune: 'mhTune',
  legacyClan: 'nation',
  legacySpirit: 'shikigami',
  legacySpiritActive: 'shikigamiActive',
  legacySpiritCooldown: 'shikigamiCooldown',
  legacySpiritStarter: 'shikigamiStarter',
  legacyMartial: 'wuxia', // quests.wuxia：押鏢、緝捕與經脈進度
});

// 功法與物品代號：可能是鍵（skills）、值（inventory.p）或招式代號的一段（sword.<id>.p1）。
const LEGACY_IDS = Object.freeze([
  ['mortal_legacyMartial', 'mortal_wuxia'],
  ['xiaolegacyMartialng', 'xiaowuxiang'],
  ['renjie/legacyMoonArt-gong-yujian', 'renjie/sunv-lunhui-gong-yujian'],
  ['wc-mat-legacyMartialng-daoyin', 'wc-mat-wuxiang-daoyin'],
  ['rj-legacyMoonArt-gong', 'rj-sunv-lunhui-gong'],
  ['rj-legacyVesselArt-canpian', 'rj-baimai-lianbao-canpian'],
  ['rj-legacyBloodArt', 'rj-xueling-dafa'],
  ['rj-legacyFlameArt-jue', 'rj-moyan-zhenhuo-jue'],
  ['rj-legacySixArt-gong', 'rj-liuji-zhenmo-gong'],
  ['xj-舊靈械royal-jing', 'xj-mhroyal-jing'],
  ['xj-舊靈械royal-quan', 'xj-mhroyal-quan'],
  ['xj-舊靈械royal-dun', 'xj-mhroyal-dun'],
]);

const MANGLED = /legacy(?:Martial|MoonArt|VesselArt|BloodArt|FlameArt|SixArt)|舊靈械/;

function fixId(text) {
  if (!MANGLED.test(text)) return text;
  let out = text;
  for (const [from, to] of LEGACY_IDS) out = out.replaceAll(from, to);
  return out;
}

function restoreNames(value) {
  if (typeof value === 'string') return fixId(value);
  if (Array.isArray(value)) return value.map(restoreNames);
  if (!value || typeof value !== 'object') return value;
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    const key = Object.prototype.hasOwnProperty.call(LEGACY_FIELDS, k) ? LEGACY_FIELDS[k] : fixId(k);
    // 新舊名稱同時存在時以正式名稱為準
    if (key !== k && Object.prototype.hasOwnProperty.call(value, key)) continue;
    out[key] = restoreNames(v);
  }
  return out;
}

export function saveSchemaOf(data) {
  const v = Number(data?.v);
  return Number.isFinite(v) && v > 0 ? v : 1;
}

// 回傳可直接載入的存檔；不修改傳入物件。版本比程式新時丟錯，避免用舊程式覆寫新存檔。
export function migrateSave(data) {
  if (!data || typeof data !== 'object') return data;
  const from = saveSchemaOf(data);
  if (from > SAVE_SCHEMA) {
    const e = new Error(`存檔版本 ${from} 比目前程式支援的 ${SAVE_SCHEMA} 新。`);
    e.code = 'SAVE_NEWER';
    throw e;
  }
  if (from >= SAVE_SCHEMA) return data;
  return { ...restoreNames(data), v: SAVE_SCHEMA };
}
