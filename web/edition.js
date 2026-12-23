// 單機版的版本設定。文字版用預設值；圖形版在載入 local-fanren.js 之前呼叫 setEdition，
// 換成自己的名稱、存檔命名空間與世界入口，其餘（分頁鎖、備份、匯出入）共用同一套程式。
export const edition = {
  app: 'fanren-mud',
  prefix: 'fanren-mud:',
  createWorld: null, // 預設用 core/fanren-index.js
  connOptions: {}, // 併入連線物件，例如 { gfx: true }
  adaptImport: null, // (內容, 目前存檔) → 本版封包；不需轉換時回傳 null
};
export const setEdition = (o) => Object.assign(edition, o);
