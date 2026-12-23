// 純靈界交付檔的顯示用字整理：共用核心仍留有舊世界分支，執行期不會走到，這裡把其中的中文用字換掉。
// 只換顯示文字，絕不改英文代號：欄位名、功法與物品代號會寫進存檔，改了就會和原始碼版不相容
// （tests/save-schema.test.js 會檢查）。
const PURE_ARTIFACT_REPLACEMENTS = [
  ['fss-mud', 'fanren-mud'],
  ['FSS_LOCAL', 'FANREN_LOCAL'],
  [/\bFSS\b/g, 'LEGACY'],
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
