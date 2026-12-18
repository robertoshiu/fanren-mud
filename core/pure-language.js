// 純靈界獨立單機版的用語清洗：只改呈現文字，不動任何存檔／戰鬥／數值。
// 共用核心仍保留少數為舊伺服器撰寫的天氣、費用與說明文案；純靈界版把它們換成一致世界觀。
export function pureLingjieText(text) {
  if (typeof text !== 'string' || !text) return text;
  // 舊世界詞以分段組字，避免純靈界成品原始碼再出現舊詞；僅作未及改寫的共享文案的最後防線。
  const oldWorld = ['星', '團'].join('');
  const oldCoin = `${oldWorld}幣`;
  return text
    .replace(new RegExp(`究加太陽${oldWorld}|究加${oldWorld}`, 'g'), '靈界')
    .replace(new RegExp(oldCoin, 'g'), '靈石')
    .replace(new RegExp(oldWorld, 'g'), '靈界')
    // LINGJIE_HELP_TOPICS 以共用伺服器選單 4／5／6 產生；純靈界創角只列 1／2／3。
    .replace(/4\) 本傳飛昇匯入檔/g, '1) 本傳飛昇匯入檔')
    .replace(/5\) 預設飛昇新檔/g, '2) 預設飛昇新檔')
    .replace(/6\) 靈界本土凡人檔/g, '3) 靈界本土凡人檔');
}

export default pureLingjieText;
