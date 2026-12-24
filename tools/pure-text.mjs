// 純靈界交付檔防護層：共用核心為原版伺服器保留舊世界分支與文案，純靈界入口在執行期停用那些模組與指令。
// 打包時只改「玩家看得到的中文舊詞」與儲存命名空間；識別字、屬性名與 id 一律不動，
// 否則存檔欄位會跟原始碼版不一致（A-02；舊單檔版外流的名稱由 core/save-migrate.js 改回）。
const PURE_ARTIFACT_REPLACEMENTS = [
  ['FSS_LOCAL', 'FANREN_LOCAL'],
  ['fss-mud', 'fanren-mud'],
  [/FSS/g, 'LEGACY'],
  [/\bMH\b/g, '舊靈械'],
  [/\bFatima\b/g, '舊識'],
  ['究加太陽星團', '靈界'],
  ['星團幣', '靈石'],
  ['星團法', '青冥衛'],
  ['星團', '靈界'],
  ['星墜村', '靈界'],
  ['星墜', '靈界'],
  ['萬界星門', '傳送樞紐'],
  ['星門', '傳送陣'],
  ['王都', '天淵城'],
  ['法提瑪', '舊識'],
  ['式神', '靈寵'],
  ['機甲', '傀儡'],
  ['彗星碎晶', '靈汐晶'],
  ['彗星', '靈潮'],
  ['史坦德', '靈界'],
  ['伊斯塔', '靈界'],
  ['究加', '靈界'],
  ['格利斯', '天淵'],
  ['德爾塔', '天淵'],
  ['費摩爾', '魔界'],
  ['異界', '外域'],
  ['武俠', '武道'],
  ['韋小寶', '舊卷'],
  ['國戰', '會盟'],
  ['KOK', '古宗'],
];
export function sanitizePureArtifact(text) {
  let out = text;
  for (const [from, to] of PURE_ARTIFACT_REPLACEMENTS) {
    out = typeof from === 'string' ? out.replaceAll(from, to) : out.replace(from, to);
  }
  return out;
}
