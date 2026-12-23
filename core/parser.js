// 指令解析：別名展開、方向縮寫、指令／頻道／表情分派，忙碌與昏迷檢查。

import { swallow } from './optional.js';
import { DIR_ALIASES } from './text.js';
import { Item, Living } from './entity.js';

// 飛昇玉簡 JSON 為 HMAC 白名單封包，完整字串約 1–4KB；保留足夠長度才能 ascend import <玉簡>。
const MAX_LINE = 16384;
const MAX_CHAIN = 10;

export function expandAlias(me, line) {
  const aliases = me.aliases || {};
  const [verb, ...rest] = line.split(/\s+/);
  const tpl = aliases[verb];
  if (!tpl) return [line];
  const args = rest;
  let out = tpl.replace(/\$\*/g, args.join(' ')).replace(/\$(\d)/g, (_, i) => args[Number(i) - 1] ?? '');
  if (!/\$[*\d]/.test(tpl) && args.length) out += ' ' + args.join(' ');
  return out.split(';').map((s) => s.trim()).filter(Boolean).slice(0, MAX_CHAIN);
}

export async function execute(world, me, raw) {
  let line = String(raw ?? '').replace(/[\r\n]/g, '').trim();
  if (!line) return;
  if (line.length > MAX_LINE) line = line.slice(0, MAX_LINE);
  if (line === '!' && me.lastCmd) line = me.lastCmd;
  else me.lastCmd = line;
  for (const one of expandAlias(me, line)) {
    await runOne(world, me, one);
  }
}

export async function runOne(world, me, line) {
  if (line.startsWith("'")) line = 'say ' + line.slice(1);
  else if (line.startsWith(':')) line = 'emote ' + line.slice(1);
  const sp = line.search(/\s/);
  const verb = (sp < 0 ? line : line.slice(0, sp)).toLowerCase();
  const arg = sp < 0 ? '' : line.slice(sp + 1).trim();

  const cmd = world.cmds.get(verb);
  const dir = DIR_ALIASES[verb];

  if (me.unconscious > 0 && !(cmd && cmd.name === 'quit')) {
    me.tell('你昏迷不醒，什麼也做不了。\n');
    return;
  }

  if (dir && !cmd) {
    if (me.busy > 0) return me.tell('你現在正忙著，動彈不得。\n');
    return world.d.move.go(me, dir);
  }

  if (cmd) {
    if ((cmd.level || 0) > (me.wiz || 0)) return me.tell('什麼？\n');
    if (me.busy > 0 && !cmd.free) return me.tell('你現在正忙著，沒辦法做其他事。\n');
    try {
      await cmd.fn(me, arg, world);
    } catch (e) { swallow('parser.runOne', e);
      world.log('指令錯誤', verb, e?.stack || e);
      me.tell('{HIR}發生內部錯誤，已經記錄下來了。{NOR}\n');
    }
    return;
  }

  if (world.d.channel?.handle(me, verb, arg)) return;
  if (world.d.emote?.perform(me, verb, arg)) return;

  const room = me.room();
  if (room && room.exits[verb]) return world.d.move.go(me, verb);

  const guess = suggest(world, me, verb);
  me.tell(`什麼？（找不到「${verb}」這個指令${guess ? `，你是不是要輸入「${guess}」` : ''}。輸入 help 看說明）\n`);
}

// 打錯字時找最接近的指令（編輯距離 ≤ 2）
function distance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return dp[a.length][b.length];
}

export function suggest(world, me, verb) {
  if (verb.length < 3) return null;
  let best = null;
  let bestD = 3;
  for (const [name, cmd] of world.cmds) {
    if ((cmd.level || 0) > (me.wiz || 0) || !/^[a-z]+$/.test(name)) continue;
    const d = distance(verb, name);
    if (d < bestD) {
      bestD = d;
      best = name;
    }
  }
  return best;
}

// 從清單中找目標：「劍」「sword 2」「第二把劍」不支援，只支援「關鍵字 序號」
export function findIn(list, word, filter = () => true) {
  if (!word) return null;
  let w = String(word).trim();
  // @uid：網頁面板的按鈕用它精確指向某個物件
  const at = w.match(/^@(\d+)$/);
  if (at) return list.find((o) => o.uid === Number(at[1]) && filter(o)) || null;
  let nth = 1;
  const m = w.match(/^(.*\S)\s+(\d+)$/);
  if (m) {
    w = m[1];
    nth = Number(m[2]);
  }
  let n = 0;
  for (const o of list) {
    if (!filter(o)) continue;
    if (o.match(w)) {
      n++;
      if (n === nth) return o;
    }
  }
  return null;
}

export function present(me, word, where = 'both') {
  const room = me.room();
  if (where !== 'room') {
    const o = findIn(me.inv, word);
    if (o) return o;
  }
  if (where !== 'inv' && room) return findIn(room.inv, word, (o) => o !== me);
  return null;
}

export function findLiving(me, word) {
  const room = me.room();
  if (!room) return null;
  if (word === 'me' || word === '自己') return me;
  return findIn(room.inv, word, (o) => o instanceof Living);
}

export function findItem(me, word, where = 'both') {
  const room = me.room();
  if (where !== 'room') {
    const o = findIn(me.inv, word, (x) => x instanceof Item);
    if (o) return o;
  }
  if (where !== 'inv' && room) return findIn(room.inv, word, (x) => x instanceof Item);
  return null;
}
