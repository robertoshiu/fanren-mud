// 伺服器進入點：node server/main.js
// 環境變數可覆寫設定：FSS_HOST、FSS_HTTP_PORT、FSS_TELNET_PORT、FSS_DATA

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createWorld, restoreState } from '../core/index.js';
import { FsStorage } from './storage-fs.js';
import { startTelnet } from './telnet.js';
import { startHttp } from './http.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

const config = JSON.parse(await fs.readFile(path.join(ROOT, 'config.json'), 'utf8'));
const host = process.env.FSS_HOST || config.host || '127.0.0.1';
const httpPort = Number(process.env.FSS_HTTP_PORT || process.env.PORT || config.httpPort || 8080);
const telnetPort = Number(process.env.FSS_TELNET_PORT || config.telnetPort || 4000);
const dataDir = path.resolve(ROOT, process.env.FSS_DATA || config.dataDir || 'data');

const storage = new FsStorage(dataDir);
await storage.init();
const world = createWorld({ storage, lingjie: config.lingjie !== false, config, logger: (...a) => log('[world]', ...a) });
await restoreState(world);
const problems = world.validate();
for (const p of problems) log('[內容警告]', p);
world.start();

const telnet = startTelnet(world, { port: telnetPort, host }, log);
const web = startHttp(world, { port: httpPort, host }, log);
log(`《凡人修仙傳・靈界篇》fanren-mud 啟動：${world.rooms.size} 個房間、${world.livings.size} 個 NPC、${world.cmdList.length} 個指令。存檔目錄 ${dataDir}`);

let stopping = false;
async function shutdown() {
  if (stopping) return;
  stopping = true;
  log('存檔中，準備關閉……');
  world.stop();
  try {
    await world.saveAll();
  } catch (e) {
    log('關閉時存檔失敗', e);
  }
  telnet.close();
  web.close();
  setTimeout(() => process.exit(0), 300);
}
world.onShutdown = shutdown;
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
