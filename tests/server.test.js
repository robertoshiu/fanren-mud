import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import { acceptKey, encodeFrame, encodeMaskedFrame, decodeFrames } from '../server/ws.js';
import { FsStorage } from '../server/storage-fs.js';
import { TelnetConn } from '../server/telnet.js';
import { makeWorld, newChar } from './helpers.js';
import { Player } from '../core/entity.js';

test('WebSocket 握手金鑰（RFC 6455 範例）', () => {
  assert.equal(acceptKey('dGhlIHNhbXBsZSBub25jZQ=='), 's3pPLMBiTxaQ9kYGzzhZRbK+xOo=');
});

test('WebSocket 封包：短、126、127 長度與遮罩', () => {
  for (const len of [5, 200, 70000 - 6000]) {
    const text = '星'.repeat(Math.floor(len / 3)) + 'x';
    const { frames, rest } = decodeFrames(encodeMaskedFrame(text));
    assert.equal(rest.length, 0);
    assert.equal(frames[0].payload.toString('utf8'), text);
    assert.ok(frames[0].masked);
  }
  const plain = encodeFrame('hello');
  assert.equal(plain[0], 0x81);
  assert.equal(plain[1], 5);
  const big = encodeFrame(Buffer.alloc(70000));
  assert.equal(big[1], 127);
});

test('WebSocket 封包：分段到達與控制封包', () => {
  const a = encodeMaskedFrame('第一則');
  const b = encodeMaskedFrame('', 0x9);
  const all = Buffer.concat([a, b]);
  const half = decodeFrames(all.subarray(0, 5));
  assert.equal(half.frames.length, 0);
  const full = decodeFrames(all);
  assert.equal(full.frames.length, 2);
  assert.equal(full.frames[1].opcode, 0x9);
});

test('WebSocket 封包：超過上限會拋錯', () => {
  const head = Buffer.from([0x81, 0xff, 0, 0, 0, 0, 0, 0x10, 0, 0]);
  assert.throws(() => decodeFrames(head));
});

test('檔案存檔：原子寫入、往返、scrypt、損壞檔備份', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'fss-'));
  const st = new FsStorage(dir);
  await st.init();
  const w = makeWorld({ storage: st });
  const c = await newChar(w, 'saver', '存檔者');
  c.player.exp = 4321;
  await w.d.login.save(c.player);
  const data = await st.loadPlayer('saver');
  assert.equal(data.exp, 4321);
  const p = Player.fromJSON(w, data);
  assert.equal(p.exp, 4321);
  assert.ok(await st.verify('abcde', data.pwHash));
  assert.equal(await st.verify('wrong', data.pwHash), false);
  assert.match(data.pwHash, /^scrypt\$/);
  await fs.writeFile(path.join(dir, 'players', 'broken.json'), '{oops');
  await assert.rejects(st.loadPlayer('broken'), /損壞/);
  const files = await fs.readdir(path.join(dir, 'players'));
  assert.ok(files.some((f) => f.startsWith('broken.json.bad-')));
  assert.ok(!files.some((f) => f.endsWith('.tmp')));
  assert.throws(() => st.file('../etc'));
  await fs.rm(dir, { recursive: true, force: true });
});

test('telnet：剝除 IAC 協商、處理退格、GMCP 開關', () => {
  const written = [];
  const fake = new net.Socket();
  fake.write = (b) => written.push(Buffer.from(b));
  const conn = new TelnetConn(fake);
  const lines = [];
  conn.onLine = (l) => lines.push(l);
  conn.feed(Buffer.from([255, 253, 201]));
  assert.ok(conn.gmcp);
  conn.feed(Buffer.concat([Buffer.from([255, 251, 24]), Buffer.from('look\r\n')]));
  conn.feed(Buffer.concat([Buffer.from('星團x'), Buffer.from([8]), Buffer.from('\n')]));
  conn.feed(Buffer.concat([Buffer.from([255, 250, 24, 1, 255, 240]), Buffer.from('n\n')]));
  assert.deepEqual(lines, ['look', '星團', 'n']);
  conn.data('vitals', { hp: 1 });
  const g = written[written.length - 1];
  assert.deepEqual([...g.subarray(0, 3)], [255, 250, 201]);
  assert.match(g.toString('utf8'), /Char\.Vitals \{"hp":1\}/);
});

test('telnet：NAWS 回報視窗寬度', () => {
  const fake = new net.Socket();
  fake.write = () => true;
  const conn = new TelnetConn(fake);
  conn.feed(Buffer.from([255, 250, 31, 0, 50, 0, 30, 255, 240]));
  assert.equal(conn.cols, 50);
});
