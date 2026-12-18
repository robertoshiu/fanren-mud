// 純靈界獨立單機版入口（web/local-fanren.js → dist/fanren-mud.html）。
// 與共用核心 core/index.js 不同：完全不 import content/index.js（舊 855 房／所有人界與萬界 zone），
// 只註冊引擎與 daemons，載入靈界 32 房、12 派、45 模擬玩家、12 門內功與四主線。
import { World } from './world.js';
import { Session } from './session.js';
import { pureLingjieContent, PURE_LINGJIE_ITEMS } from './pure-content.js';
import skills from './daemons/skills.js';
import combat from './daemons/combat.js';
import life from './daemons/life.js';
import death from './daemons/death.js';
import move from './daemons/move.js';
import login from './daemons/login.js';
import rank from './daemons/rank.js';
import channel from './daemons/channel.js';
import emote from './daemons/emote.js';
import nature from './daemons/nature.js';
import cultivate from './daemons/cultivate.js';
import quest from './daemons/quest.js';
import fatima from './daemons/fatima.js';
import mecha from './daemons/mecha.js';
import nation from './daemons/nation.js';
import social from './daemons/social.js';
import nav from './daemons/nav.js';
import team from './daemons/team.js';
import tower from './daemons/tower.js';
import story from './daemons/story.js';
import items from './daemons/items.js';
import guide from './daemons/guide.js';
import ui from './daemons/ui.js';
import service from './daemons/service.js';
import require from './daemons/require.js';
import sim from './daemons/sim.js';
import shikigami from './daemons/shikigami.js';
import track from './daemons/track.js';
import wuxia from './daemons/wuxia.js';
import escort from './daemons/escort.js';
import jobtree from './daemons/jobtree.js';
import enchant from './daemons/enchant.js';
import formation from './daemons/formation.js';
import treasure from './daemons/treasure.js';
import std from './commands/std.js';
import usr from './commands/usr.js';
import skillCmds from './commands/skill.js';
import worldCmds from './commands/world.js';
import wiz from './commands/wiz.js';
import navCmds from './commands/nav.js';
import shikigamiCmds from './commands/shikigami.js';
import trackCmds from './commands/track.js';
import wuxiaCmds from './commands/wuxia.js';
import kokCmds from './commands/kok.js';
import treasureCmds from './commands/treasure.js';
import rankingCmds from './commands/ranking.js';
import weilu from './daemons/weilu.js';
import weiluCmds from './commands/weilu.js';
import fanren from './daemons/fanren.js';
import fanrenCmds from './commands/fanren.js';
import leveling from './daemons/leveling.js';
import levelingCmds from './commands/leveling.js';
import lingjie from './daemons/lingjie.js';
import lingjieCmds from './commands/lingjie.js';
import body from './daemons/body.js';
import bodyCmds from './commands/body.js';
import sect from './daemons/sect.js';
import sectCmds from './commands/sect.js';

export function createWorld(opts = {}) {
  const w = new World(opts);
  w.pureLingjie = true;
  const daemons = { skills, combat, life, death, move, login, rank, channel, emote, nature, cultivate, quest, fatima, mecha, nation, social, nav, team, tower, story, items, guide, ui, service, require, sim, shikigami, track, wuxia, escort, jobtree, enchant, formation, treasure, weilu, fanren, leveling, lingjie, body, sect };
  for (const [name, d] of Object.entries(daemons)) w.registerDaemon(name, Object.create(d));
  for (const list of [std, usr, skillCmds, worldCmds, navCmds, wiz, shikigamiCmds, trackCmds, wuxiaCmds, kokCmds, treasureCmds, rankingCmds, weiluCmds, fanrenCmds, levelingCmds, lingjieCmds, bodyCmds, sectCmds]) w.registerCommands(list);
  const content = opts.content || pureLingjieContent();
  w.load({ ...content, zones: [...(content.zones || [])] });
  if (w.config) {
    w.config.startRoom = 'w-lingjie-tianyuan/feisheng-platform';
    w.config.name = '凡人修仙傳・靈界篇';
  }
  // 通用物品原型（鋼劍、丹藥、妖獸皮、靈界師尊秘笈等）先放進世界，再掛靈界 zone；
  // 這些是靈界 NPC／模擬玩家掉落配裝所必需，不含任何舊房間。
  for (const [id, proto] of Object.entries(PURE_LINGJIE_ITEMS)) if (!w.protos.has(id)) w.protos.set(id, { ...proto });
  w.d.lingjie.install();
  w.prunePureLingjie();
  return w;
}

export async function restoreState(w) {
  const s = await w.storage.loadState();
  if (s) Object.assign(w.state, s);
  if (!w.state.epoch) w.state.epoch = Date.now();
  if (w.state.comet?.active === undefined) w.state.comet = null;
  try { w.d.nation?.restoreGuards?.(); } catch { /* 純靈界不需舊國戰守衛 */ }
}

export { World, Session };
