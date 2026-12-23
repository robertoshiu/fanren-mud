// 純靈界單機版 fanren-mud.html 的內容組裝：不 import 舊版 core/content/index.js，
// 因此打包檔不包含任何舊世界 zone、NPC、劇情與招式。只帶靈界資料 + 必要的基礎武功與通用物品原型。
import skills from './content/skills.js';
import {
  installLingjieArts, lingjieManualItems, LINGJIE_ARTS, LINGJIE_INHERITED_ARTS, LINGJIE_OPPORTUNITY_ARTS,
} from './content/lingjie-arts.js';
import { LINGJIE_HELP_TOPICS } from './content/lingjie-help.js';
import { LINGJIE_SECTS } from './content/lingjie-sects.js';
import { PURE_LINGJIE_ITEMS as RAW_PURE_ITEMS } from './content/lingjie-pure-items.js';

// v2.5：純靈界只安裝獨立靈界武功表（lingjie-arts.js）與七大本脈繼承武學，
// 不再整批安裝人界各派武學，也不包含 wuzi-tongxinmo（五子同心魔是 deploy 實體）。
// 注意：只改寫「每個純靈界世界的 skills 複本」，不污染共享人界世界的技能表／
// SECT_ARTS 物件同一性；共享世界載入靈界時由 lingjie.install() 另行注入。
function pureSkillsTable() {
  const table = installLingjieArts({ ...skills });
  // 即使共享模組已先把人界同名技能寫進 skills 模組，純靈界仍使用靈界專屬的繼承／機緣定義副本。
  for (const id of [...Object.keys(LINGJIE_INHERITED_ARTS), ...Object.keys(LINGJIE_OPPORTUNITY_ARTS)]) table[id] = LINGJIE_ARTS[id];
  return table;
}

// 舊版他派／舊法術秘笈已從靜態清單移除；五子同心魔舊秘笈由煉魔圖譜覆蓋。
export const PURE_LINGJIE_ITEMS = Object.freeze({
  ...RAW_PURE_ITEMS,
  ...lingjieManualItems(),
});

export function pureLingjieHelp() {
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
  return { ...LINGJIE_HELP_TOPICS, index, family, commands };
}

export function pureLingjieContent() {
  return {
    zones: [], // 房間由 lingjie.install() 等掛載。
    skills: pureSkillsTable(),
    emotes: {},
    help: pureLingjieHelp(),
    poems: {},
    items: { ...PURE_LINGJIE_ITEMS },
  };
}

export const PURE_BASE_SKILLS = pureSkillsTable();
