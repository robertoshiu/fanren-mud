// 建立世界：註冊 daemon、指令、載入內容。伺服器版與單機版共用。

import { World, syncAllMasterBasicSkills } from './world.js';
import { Session } from './session.js';
import where from './daemons/where.js';
import content from './content/index.js';
import { MAIN, SECT_TARGETS, BOUNTIES, SECT_ERRANDS, SECT_CONTACTS } from './content/quests.js';
import { SIM_SECTS } from './content/sims.js';
import { installMainExpansion } from './content/main-expansion.js';
import MODELS from './content/mecha.js';
import { AREAS } from './content/atlas.js';
import { EXTRA_FAMILY_DESC } from './content/extra-sects.js';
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
import partner from './daemons/partner.js';
import flame from './daemons/flame.js';
import renjie from './daemons/renjie.js';
import wuchang from './daemons/wuchang.js';
import xianstory from './daemons/xianstory.js';
import wuchangauction from './daemons/wuchang-auction.js';
import worldmap from './daemons/world-map.js';
import sectCmds from './commands/sect.js';
import { LINGJIE_HELP_TOPICS } from './content/lingjie-help.js';
import { LINGJIE_SECTS, LINGJIE_SIM_SECTS } from './content/lingjie-sects.js';
import { attachGearHooks, ensureTieredGear } from './content/sanjie-gear.js';
import { attachUatHooks, applySanjieUat } from './content/sanjie-uat.js';

// 純靈界單機版（fanren-mud.html）的說明目錄：不再列舊星團／人界主題。
function pureLingjieHelp() {
  const topicList = 'guide lingjie｜guide sects｜guide lingjie_origins｜guide lingjie_factions｜guide jingzhe｜guide wash｜guide maliang';
  const index = `{HIC}◎ fanren-mud《凡人修仙傳・靈界篇》說明 ◎{NOR}
${topicList}
help lingjie      純靈界總覽、三出身、境界、{STAT:lj_rooms} 房 {STAT:lj_zones} 板塊、六大主線
help sects        靈界 {STAT:lj_sects} 派、師尊與四門師承名額（全界模擬修士 {STAT:sims} 位）
help lingjie_origins  三種開局出身比較
help jingzhe      驚蟄十二變、真血收集與真靈法相
help wash         雷鳴大陸・洗靈池
help maliang      血祭魔王馬良戰前整備與接引台
help family       靈界勢力名單
help commands     常用指令（或直接看 help）
輸入 help 〈指令名〉 可查看單一指令用法。`;
  const family = `{HIY}◎ 靈界 {STAT:lj_sects} 派（同一世界可同時拜入 4 門；下列為主要勢力）◎{NOR}\n`
    + LINGJIE_SECTS.map((s, i) => `  ${i + 1}. ${s.name}（${s.memberCount} 名模擬玩家）｜師尊：${s.master}｜駐地：${s.home}`).join('\n');
  const commands = `{HIY}◎ fanren-mud 常用指令 ◎{NOR}
lingjie｜realm｜realm aura｜score｜quest｜help〈主題〉｜guide〈主題〉
bai〈師尊〉｜skills〈師尊〉｜learn｜enable｜quest cancel〈門派名〉
blood list｜blood absorb〈真靈〉｜transform〈真靈〉｜transform off
wash｜wash purify｜wash awaken〈wind|thunder|ice|dark〉
deploy 1|2|3〈傀儡〉｜pet active〈靈獸〉｜pet sea〈靈獸〉｜spirit bind〈1|2〉〈靈獸〉
fabao｜fabao equip〈法寶〉｜fabao natal〈法寶〉｜nirvana learn
travel〈靈界地標〉｜look｜kill｜dazuo｜rest｜save｜quit`;
  return {
    ...LINGJIE_HELP_TOPICS,
    index,
    family,
    commands,
  };
}

export function createWorld(opts = {}) {
  const pure = opts.pureLingjie === true || opts.standalone === 'fanren-mud';
  const w = new World(opts);
  if (pure) w.pureLingjie = true;
  // 共用世界才注入舊 FSS 主線、懸賞、師門差事、機甲型錄、atlas 與師門全文；純靈界入口完全不載入這些舊內容。
  w.legacyQuestData = { MAIN, SECT_TARGETS, BOUNTIES, SECT_ERRANDS, SECT_CONTACTS };
  w.installLegacyMainExpansion = () => installMainExpansion(w);
  w.legacyModels = MODELS;
  w.legacyAtlasAreas = AREAS;
  w.legacyExtraFamilyDesc = EXTRA_FAMILY_DESC;
  w.legacyMainQuests = MAIN;
  w.legacySimSects = SIM_SECTS;
  const daemons = { skills, combat, life, death, move, login, rank, channel, emote, nature, cultivate, quest, fatima, mecha, nation, social, nav, where, team, tower, story, items, guide, ui, service, require, sim, shikigami, track, wuxia, escort, jobtree, enchant, formation, treasure, weilu, fanren, leveling, lingjie, body, sect, partner, flame, renjie, wuchang, xianstory, wuchangauction, worldmap };
  for (const [name, d] of Object.entries(daemons)) w.registerDaemon(name, Object.create(d));
  attachGearHooks(w);
  attachUatHooks(w);
  for (const list of [std, usr, skillCmds, worldCmds, navCmds, wiz, shikigamiCmds, trackCmds, wuxiaCmds, kokCmds, treasureCmds, rankingCmds, weiluCmds, fanrenCmds, levelingCmds, lingjieCmds, bodyCmds, sectCmds]) w.registerCommands(list);
  // 每個世界使用自己的 content 外殼與 zones 陣列：靈界篇延遲掛載只改這個世界，
  // 不污染模組層共享內容，避免同進程後續 makeWorld 意外帶入 32 房。
  const baseContent = opts.content || content;
  if (pure) {
    // 真正乾淨的獨立靈界世界：不載入任何舊星團／人界 zone，只掛 8 板塊 168 房。
    // skills 先做獨立淺層副本，install 加入 12 靈界內功後再精簡成靈界實際用到的武功。
    // 靈界內容沿用少量通用物品原型（鋼劍、金創藥、妖獸皮等），只注入被引用的原型，不注入舊房間／NPC。
    const legacyItems = new Map();
    for (const z of baseContent.zones || []) {
      for (const [lid, it] of Object.entries(z.items || {})) {
        const id = `${z.id}/${lid}`;
        legacyItems.set(id, { ...it, id, kind: 'item', zone: z.id });
      }
    }
    const itemRefs = new Set(['common/beast-hide', 'common/fine-hide', 'common/rare-hide', 'common/jindan-pill', 'common/sect-letter']);
    for (const z of baseContent.lingjie?.zones || []) {
      for (const n of Object.values(z.npcs || {})) {
        for (const ref of [n.weapon, ...(n.wear || []), ...(n.carry || []), ...(n.drops || []).map((d) => d.item), ...(n.shop?.sells || [])]) {
          if (ref) itemRefs.add(String(ref).includes('/') ? String(ref) : `${z.id}/${ref}`);
        }
      }
    }
    // 靈界模擬玩家的配裝、掉落、秘笈與補給（只引用原型，不帶入舊地圖）。
    for (const s of LINGJIE_SIM_SECTS) {
      for (const ref of [s.manual, s.weapon, ...(s.wear || []), ...(s.bonusDrops || []).map((d) => d.item)]) {
        if (ref) itemRefs.add(String(ref));
      }
    }
    for (const id of ['common/robe', 'common/dry-ration', 'common/salve', 'common/neili-pill']) itemRefs.add(id);
    w.load({
      ...baseContent,
      zones: [],
      skills: { ...(baseContent.skills || {}) },
      help: pureLingjieHelp(),
      poems: {},
    });
    for (const id of itemRefs) if (legacyItems.has(id) && !w.protos.has(id)) w.protos.set(id, legacyItems.get(id));
    if (w.config) {
      w.config.startRoom = 'w-lingjie-tianyuan/feisheng-platform';
      w.config.name = '凡人修仙傳・靈界篇';
    }
  } else {
    w.load({ ...baseContent, zones: [...(baseContent.zones || [])] });
    // 遺跡寶箱／開鎖工具：在房間與模擬玩家生成後以 runtime 注入既有房間（不改 zone 原始檔）。
    w.d.treasure.install(w);
  }
  // 獨立續作 fanren-mud：伺服器／單機版傳 { lingjie: true } 可預載靈界篇；
  // 舊測試／舊世界預設不載入，維持既有 823 房與 222 位模擬玩家。
  if (pure || opts.lingjie === true || opts.sequel === 'fanren-mud' || opts.config?.lingjie === true) {
    try { w.d.lingjie.install(); } catch (e) { w.log('靈界篇預載失敗', e?.stack || e); }
  }
  if (pure) w.prunePureLingjie();
  // v124：純靈界世界開機即掛載人界與仙界（共用非 pure 舊世界不預載，維持 823 房）。
  if (pure && w.d.lingjie?.installRenjie) {
    try { w.d.lingjie.installRenjie(); } catch (e) { w.log('人界篇預載失敗', e?.stack || e); }
    try { w.d.lingjie.installXianjie(); } catch (e) { w.log('仙界篇預載失敗', e?.stack || e); }
  }
  if (w.lingjieInstalled || w.renjieInstalled || w.xianjieInstalled) {
    try { ensureTieredGear(w); } catch (e) { w.log('三界裝備補階失敗', e?.stack || e); }
    try { applySanjieUat(w); } catch (e) { w.log('UAT 世界層套用失敗', e?.stack || e); }
  }
  try { syncAllMasterBasicSkills(w); } catch (e) { w.log('師尊基本功同步失敗', e?.stack || e); }
  return w;
}

// 讀入存檔的世界狀態（國家、據點、排行榜、劍聖…）
export async function restoreState(w) {
  const s = await w.storage.loadState();
  if (s) Object.assign(w.state, s);
  if (!w.state.epoch) w.state.epoch = Date.now();
  if (w.state.comet?.active === undefined) w.state.comet = null;
  w.d.nation.restoreGuards();
}

export { World, Session };
