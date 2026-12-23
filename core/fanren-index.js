// 純靈界獨立單機版入口（web/local-fanren.js → dist/fanren-mud.html）。
// 與共用核心 core/index.js 徹底分離：不載入舊 FSS 星團／人界 zone，也不註冊法提瑪、MH 機甲、
// 國戰、陰陽師式神、舊武俠、韋小寶履歷、試煉塔、鏢局、打工轉職、附魔、陣法、開鎖等舊世界模組。
// 只註冊靈界修仙真正需要的引擎、daemon 與指令。
import { migrateLeakedNames } from './save-migrate.js';
import { World, syncAllMasterBasicSkills } from './world.js';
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
import social from './daemons/social.js';
import nav from './daemons/nav.js';
import where from './daemons/where.js';
import team from './daemons/team.js';
import story from './daemons/story.js';
import items from './daemons/items.js';
import guide from './daemons/guide.js';
import ui from './daemons/ui.js';
import service from './daemons/service.js';
import require from './daemons/require.js';
import sim from './daemons/sim.js';
import fanren from './daemons/fanren.js';
import leveling from './daemons/leveling.js';
import lingjie from './daemons/lingjie.js';
import body from './daemons/body.js';
import sect from './daemons/sect.js';
import pet from './daemons/pet.js';
import partner from './daemons/partner.js';
import flame from './daemons/flame.js';
import renjie from './daemons/renjie.js';
import wuchang from './daemons/wuchang.js';
import xianstory from './daemons/xianstory.js';
import wuchangauction from './daemons/wuchang-auction.js';
import worldmap from './daemons/world-map.js';
import { sanjieEscortDaemon, sanjieTrackDaemon, sanjieErrandCommands } from './daemons/sanjie-errands.js';
import avatarCmds from './commands/avatar.js';
import std from './commands/std.js';
import usr from './commands/usr.js';
import { attachGearHooks, ensureTieredGear, syncLiveDrops } from './content/sanjie-gear.js';
import { attachUatHooks, applySanjieUat, purgeForbiddenAggressive } from './content/sanjie-uat.js';
import { applySanjieV134 } from './content/sanjie-v134-expand.js';
import { installV139Sects } from './content/sanjie-v139-sects.js';
import { applySanjieV141, setStock } from './content/sanjie-v141-shops.js';
import { normalizeNpcDialogue } from './content/npc-dialogue.js';
import { applySanjieGeometry } from './content/sanjie-geometry.js';
import { applySanjieLevels } from './content/sanjie-levels.js';
import { applySanjiePetSources } from './content/sanjie-pet-sources.js';
import { applySanjieProse, applyNpcProse } from './content/sanjie-prose.js';
import { applySanjieGates } from './content/sanjie-gates.js';
import { applySanjiePractice } from './content/sanjie-practice.js';
import { applySanjiePrices } from './content/sanjie-economy.js';
import { applySanjieSupplies } from './content/sanjie-supplies.js';
import { applySanjiePartners } from './content/sanjie-partners.js';
import pocket from './daemons/pocket.js';
import pocketCmds from './commands/pocket.js';
import skillCmds from './commands/skill.js';
import worldCmds from './commands/world.js';
import navCmds from './commands/nav.js';
import fanrenCmds from './commands/fanren.js';
import levelingCmds from './commands/leveling.js';
import lingjieCmds from './commands/lingjie.js';
import bodyCmds from './commands/body.js';
import sectCmds from './commands/sect.js';

// 共享指令檔仍含舊世界指令（供 fss-mud 共用核心使用）；純靈界入口在註冊時整批排除，
// 讓 fatima／attend／board／nation 等不存在、也無法從純靈界介面呼叫。
const PURE_BLOCKED_CMDS = new Set([
  'enhance', 'fatima', 'attend', 'board', 'disembark', 'fire', 'mhbuy', 'refit', 'resonance', 'nation', 'claim',
  'ranking', 'fly', 'recall',
  // S-08：單機版沒有其他真人玩家，多人指令一律不註冊（結侶走 S-01 的 propose／dualcult）。
  'team', 'tsay', 'tell', 'reply', 'friend', 'swear', 'propose', 'accept', 'divorce', 'who', 'wizlist', 'finger',
]);
// 單機版專用指令。
const PURE_COMMANDS = [
  {
    name: 'hint', aliases: ['提示'], free: true, usage: 'hint', help: '只告訴你現在最該做的一件事。',
    fn(me, arg, w) {
      return me.tell(`{HIG}▶ 現在就做：{NOR}${w.d.service.nextAction(me)}\n`);
    },
  },
  {
    name: 'story', aliases: ['劇情進度'], free: true, usage: 'story', help: '目前主線進度：仙界顯示前期六章（抵達、擊殺、對話自動結算），其他位面等同 quest。',
    fn(me, arg, w) {
      const zone = String(me.room?.()?.zone || '');
      if (zone.startsWith('w-xianjie-') && w.d.xianstory) return me.tell(w.d.xianstory.command(me, arg.trim() || 'early'));
      return w.cmds.get('quest')?.fn(me, arg, w);
    },
  },
  {
    name: 'propose', aliases: ['求婚', '結侶'], usage: 'propose 〈角色〉', help: '向好感足夠的道侶人選表明心意（需同心結；同 dualcult）。',
    fn(me, arg, w) {
      const P = w.d.partner;
      if (!P || !arg.trim()) return me.tell('用法：propose 〈角色〉。先親至對方所在地，好感 60 以上並備同心結；partner 看道侶名冊。\n');
      const out = P.court(me, arg.trim());
      w.d.ui?.push?.(me, 'partner');
      return me.tell(out);
    },
  },
];
// 舊指令的個別別名（例如 portal 的「星門」）也不帶進純靈界。
const PURE_BLOCKED_ALIASES = new Set(['星門']);

export function createWorld(opts = {}) {
  const w = new World(opts);
  w.pureLingjie = true;
  // 純靈界只使用靈潮天象；舊版純靈界設定若帶 comet 參數也一併移除。
  delete w.config.cometEveryMin;
  delete w.config.cometLastMin;
  delete w.state.comet;
  delete w.state.nations;
  delete w.state.nextNation;
  delete w.state.kensei;
  w.state.lingchao ??= null;
  if (w.config.lingchaoEveryMin == null) w.config.lingchaoEveryMin = 60;
  if (w.config.lingchaoLastMin == null) w.config.lingchaoLastMin = 10;
  const daemons = { skills, combat, life, death, move, login, rank, channel, emote, nature, cultivate, quest, social, nav, where, team, story, items, guide, ui, service, require, sim, fanren, leveling, lingjie, body, sect, pet, partner, flame, renjie, wuchang, xianstory, wuchangauction, worldmap, pocket, escort: sanjieEscortDaemon, track: sanjieTrackDaemon };
  for (const [name, d] of Object.entries(daemons)) w.registerDaemon(name, Object.create(d));
  attachGearHooks(w);
  attachUatHooks(w);
  const commandLists = [std, usr, skillCmds, worldCmds, navCmds, fanrenCmds, levelingCmds, lingjieCmds, bodyCmds, sectCmds, sanjieErrandCommands, avatarCmds, pocketCmds];
  for (const list of commandLists) {
    const safe = list.filter((c) => !PURE_BLOCKED_CMDS.has(c.name))
      .map((c) => ({ ...c, aliases: (c.aliases || []).filter((a) => !PURE_BLOCKED_ALIASES.has(a)) }));
    w.registerCommands(safe);
  }
  // 單機版版本的同名指令（propose）在封鎖舊版後另行註冊。
  w.registerCommands(PURE_COMMANDS);
  const content = opts.content || pureLingjieContent();
  w.load({ ...content, zones: [...(content.zones || [])] });
  if (w.config) {
    w.config.startRoom = 'w-lingjie-tianyuan/feisheng-platform';
    w.config.name = '凡人修仙傳・靈界篇';
  }
  // 通用物品原型（鋼劍、丹藥、妖獸皮、靈界師尊秘笈等）先放進世界，再掛靈界 zone；
  // 這些是靈界 NPC／模擬玩家掉落配裝所必需，不含任何舊房間。
  for (const [id, proto] of Object.entries(PURE_LINGJIE_ITEMS)) if (!w.protos.has(id)) w.protos.set(id, { ...proto });
  // v124 登入穩定性：開機即掛載三界（靈界 234＋人界 168＋仙界 369 房），
  // 避免重登時 savedLocation／recall 指向尚未掛載的位面而 fallback 到靈界飛昇台。
  w.d.lingjie.install();
  try { w.d.lingjie.installRenjie(); } catch (e) { w.log('人界篇開機掛載失敗', e?.stack || e); }
  try { w.d.lingjie.installXianjie(); } catch (e) { w.log('仙界篇開機掛載失敗', e?.stack || e); }
  w.prunePureLingjie();
  try { ensureTieredGear(w); } catch (e) { w.log('三界裝備補階失敗', e?.stack || e); }
  try { applySanjieUat(w); } catch (e) { w.log('UAT 世界層套用失敗', e?.stack || e); }
  try { applySanjieV134(w); } catch (e) { w.log('v134 世界擴編失敗', e?.stack || e); }
  try { installV139Sects(w); purgeForbiddenAggressive(w); } catch (e) { w.log('v139 新門派安裝失敗', e?.stack || e); }
  try { applySanjieV141(w); } catch (e) { w.log('v141 兵甲上架失敗', e?.stack || e); }
  try { applySanjieGates(w); purgeForbiddenAggressive(w); } catch (e) { w.log('三界關卡安裝失敗', e?.stack || e); }
  try { applySanjiePrices(w); } catch (e) { w.log('定價套用失敗', e?.stack || e); }
  try { applySanjieSupplies(w, setStock); } catch (e) { w.log('補給與打工安裝失敗', e?.stack || e); }
  try { applySanjiePartners(w, setStock); purgeForbiddenAggressive(w); } catch (e) { w.log('道侶安裝失敗', e?.stack || e); }
  try { w.d.pocket?.installRooms?.(); } catch (e) { w.log('v139 隨身空間安裝失敗', e?.stack || e); }
  try { applySanjiePractice(w); } catch (e) { w.log('練功怪安裝失敗', e?.stack || e); }
  try { applySanjiePetSources(w); } catch (e) { w.log('靈寵用品來源安裝失敗', e?.stack || e); }
  try { applySanjieGeometry(w); } catch (e) { w.log('路網重排失敗', e?.stack || e); }
  try { applySanjieLevels(w); } catch (e) { w.log('區域等級帶安裝失敗', e?.stack || e); }
  try { w._sanjieGearSig = null; ensureTieredGear(w); syncLiveDrops(w); } catch (e) { w.log('v134 裝備同步失敗', e?.stack || e); }
  try { syncAllMasterBasicSkills(w); } catch (e) { w.log('師尊基本功同步失敗', e?.stack || e); }
  try { normalizeNpcDialogue(w); } catch (e) { w.log('NPC 對話正規化失敗', e?.stack || e); }
  try { applySanjieProse(w); applyNpcProse(w); } catch (e) { w.log('房間與人物描述套用失敗', e?.stack || e); }
  return w;
}

export async function restoreState(w) {
  const s = await w.storage.loadState();
  if (s) Object.assign(w.state, migrateLeakedNames(s));
  if (!w.state.epoch) w.state.epoch = Date.now();
  // 純靈界沒有星團彗星與國戰；舊版純靈界存檔殘留 state.comet／nations 一律忽略。
  delete w.state.comet;
  delete w.state.nations;
  if (w.state.lingchao?.active === undefined) w.state.lingchao = null;
}

export { World, Session };
