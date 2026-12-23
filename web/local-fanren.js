// 網頁外殼：在瀏覽器裡直接跑遊戲核心，存檔放在 localStorage。由 tools/bundle.mjs 打包進 dist/fanren-mud.html。
import { createWorld as createCoreWorld, restoreState } from '../core/fanren-index.js';
import { SAVE_APP, SAVE_PREFIX } from './save-transfer-fanren.js';
import { createLocalApi } from './local-api.js';

const createWorld = (opts) => createCoreWorld({ ...opts, pureLingjie: true, lingjie: true });

if (typeof window !== 'undefined') window.FANREN_LOCAL = createLocalApi({ createWorld, restoreState, app: SAVE_APP, prefix: SAVE_PREFIX });
