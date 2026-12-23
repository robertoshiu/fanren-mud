// 可達性檢查（規格書第 9 節）：內容完整性、門檻與濫用、存檔安全。
// 檢查本體放在 tests/playability/，由這個檔案載入，沿用既有的 CI 指令即可執行。
import './playability/content.js';
import './playability/rules.js';
import './playability/progression.js';
import './playability/growth.js';
import './playability/interface.js';
import './playability/browser.js';
import './playability/architecture.js';
