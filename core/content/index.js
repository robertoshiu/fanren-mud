// 世界內容總表：所有區域、武功、表情、說明。

import common from './zones/common.js';
import village from './zones/village.js';
import capital from './zones/capital.js';
import mountains from './zones/mountains.js';
import wilds from './zones/wilds.js';
import ruins from './zones/ruins.js';
import ghost from './zones/ghost.js';
import starport from './zones/starport.js';
import tower from './zones/tower.js';
import eastwood from './zones/eastwood.js';
import abyss from './zones/abyss.js';
import peak from './zones/peak.js';
import hasuha from './zones/hasuha.js';
import fillmore from './zones/fillmore.js';
import gate from './zones/gate.js';
import wPili from './zones/w-pili.js';
import wEastern from './zones/w-eastern.js';
import wDream from './zones/w-dream.js';
import wJianghu from './zones/w-jianghu.js';
import wXiake from './zones/w-xiake.js';
import wFengyun from './zones/w-fengyun.js';
import wLost from './zones/w-lost.js';
import wKok from './zones/w-kok.js';
import wXiuzhen from './zones/w-xiuzhen.js';
import fanrenWorld from './fanren-world.js';
import sims from './sims.js';
import skills from './skills.js';
import emotes from './emotes.js';
import help from './help.js';
import poems from './poems.js';
import LODGES from './lodges.js';
import { SECT_LODGES, installSects, installSectArts, installRelatedArts, installMonsterPerforms } from './sects.js';
import { installRelatedManuals } from './related-arts.js';
import { FAMILY_DESC } from './sect-lore.js';
import { installSectItems } from './sect-items.js';
import { installLevelLoot } from './level-loot.js';
import { installLevelRebalance } from './level-rebalance.js';
import { FAMILIES } from '../realms.js';
import { installFanrenArts } from './fanren-arts.js';
import { installAuras } from './aura.js';
import { installXiuzhenBridge } from './xiuzhen-bridge.js';
import { applyAllPerformRenames } from './perform-renames.js';
import { LINGJIE_ZONES, LINGJIE_ZONE_IDS, LINGJIE_ROOM_COUNT, LINGJIE_ITEM_IDS } from './lingjie-world.js';
import { LINGJIE_SECTS, LINGJIE_SECT_FAMILIES, LINGJIE_SIM_SECTS, IMMORTAL_SECT_SPECS } from './lingjie-sects.js';
import { JINGZHE_FORMS, LINGJIE_UNITS, LINGJIE_ACTIVE_PETS, LINGJIE_SEA_PETS } from './lingjie-forms.js';
import { LINGJIE_STORIES, LINGJIE_STORY_IDS, LINGJIE_STORY_META } from './lingjie-stories.js';

// 《凡人修仙傳・人界篇》19 派內功／21 門鎮派武學（v94）：在 SECT_ZONES 與 installSects 之前注入 skills。
installFanrenArts(skills);

// 新門派的休息處合併進 LODGES（同一個物件，service 與測試都看得到）。
Object.assign(LODGES, SECT_LODGES);

// 把新門派的入門師父掛到既有 NPC、新師父放進房間生怪（寫入的是上面 import 的區域內容）。
const SECT_ZONES = {
  capital,
  mountains,
  'w-eastern': wEastern,
  'w-dream': wDream,
  'w-jianghu': wJianghu,
  'w-xiake': wXiake,
  'w-fengyun': wFengyun,
  'w-kok': wKok,
  'w-lost': wLost,
  'w-xiuzhen': wXiuzhen,
  'w-pili': wPili,
  'w-fanren-human': fanrenWorld,
  // 模擬玩家的手套／靴子／配飾也要注入這三個基礎區域（遺跡獵人、星際流浪者、機甲學院）。
  ruins,
  wilds,
  hasuha, fillmore,
};
// v98：全本傳三級 aura 與《金庸修真錄》丹武中轉／書中仙 overlay（在 installSects 前套用，不改既有 install 順序）。
installAuras(SECT_ZONES);
installXiuzhenBridge(SECT_ZONES);
installSects(SECT_ZONES);
installSectArts(SECT_ZONES);
installRelatedArts(SECT_ZONES);
installMonsterPerforms({
  eastwood, abyss, peak, hasuha, fillmore, ruins, wilds, village, gate, ghost, starport, capital, mountains,
  'w-eastern': wEastern, 'w-dream': wDream, 'w-jianghu': wJianghu, 'w-xiake': wXiake,
  'w-fengyun': wFengyun, 'w-kok': wKok, 'w-lost': wLost, 'w-xiuzhen': wXiuzhen, 'w-pili': wPili, sim: sims,
});
installSectItems(SECT_ZONES);
installRelatedManuals(SECT_ZONES);
// 原作戰力重構（等級上限 459、二階掌門與高階人物上調、T8 黃裳／童貫、棄天帝本體）：
// 必須在掉落分級之前套用，讓 installLevelLoot 與 world.validate 都看到新等級與新 NPC。
const REBALANCE_ZONES = {
  common, village, capital, mountains, wilds, ruins, ghost, starport, tower, eastwood,
  abyss, peak, hasuha, fillmore, gate, 'w-eastern': wEastern, 'w-dream': wDream, 'w-jianghu': wJianghu,
  'w-xiake': wXiake, 'w-fengyun': wFengyun, 'w-kok': wKok, 'w-lost': wLost,
  'w-xiuzhen': wXiuzhen, 'w-pili': wPili, sim: sims,
  'w-fanren-human': fanrenWorld,
};
installLevelRebalance(REBALANCE_ZONES, skills);
// 所有可擊殺角色（含野獸、NPC、師父、模擬玩家）依等級帶平均分配新防具與既有裝備掉落。
installLevelLoot({
  common, village, capital, mountains, wilds, ruins, ghost, starport, tower, eastwood,
  abyss, peak, hasuha, fillmore, gate, 'w-eastern': wEastern, 'w-dream': wDream, 'w-jianghu': wJianghu,
  'w-xiake': wXiake, 'w-fengyun': wFengyun, 'w-kok': wKok, 'w-lost': wLost,
  'w-xiuzhen': wXiuzhen, 'w-pili': wPili, sim: sims,
  'w-fanren-human': fanrenWorld,
});
// 門派簡介（help family 會顯示）；舊 13 派與新 40 派都補。
for (const [id, desc] of Object.entries(FAMILY_DESC)) if (FAMILIES[id] && desc) FAMILIES[id].desc = desc;

// 所有武功檔（skills／related／sect-arts／extra-sects／jinyong／fengyun-arts2／gulong／fanren）
// 與其安裝器都已合併進同一份 skills 後，才統一跑一次招式更名；舊存檔只存技能 id，重登即見新名。
applyAllPerformRenames(skills);

export const LINGJIE_CONTENT = Object.freeze({
  zones: LINGJIE_ZONES,
  zoneIds: LINGJIE_ZONE_IDS,
  roomCount: LINGJIE_ROOM_COUNT,
  sects: LINGJIE_SECTS,
  sectFamilies: LINGJIE_SECT_FAMILIES,
  simSects: LINGJIE_SIM_SECTS,
  immortalSects: IMMORTAL_SECT_SPECS,
  forms: JINGZHE_FORMS,
  units: LINGJIE_UNITS,
  activePets: LINGJIE_ACTIVE_PETS,
  seaPets: LINGJIE_SEA_PETS,
  stories: LINGJIE_STORIES,
  storyIds: LINGJIE_STORY_IDS,
  storyMeta: LINGJIE_STORY_META,
  itemIds: LINGJIE_ITEM_IDS,
});

export default {
  zones: [common, village, capital, mountains, wilds, ruins, ghost, starport, tower, eastwood, abyss, peak, hasuha, fillmore, gate, wEastern, wDream, wJianghu, wXiake, wFengyun, wLost, wPili, wKok, wXiuzhen, fanrenWorld, sims],
  skills,
  emotes,
  help,
  poems,
  // 《靈界篇》獨立續作資料層（延遲掛載；不列入上方預設 zones，舊世界房間數不變）。
  lingjie: LINGJIE_CONTENT,
};
