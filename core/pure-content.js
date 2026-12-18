// 純靈界單機版 fanren-mud.html 的內容組裝：不 import 舊版 core/content/index.js，
// 因此打包檔不包含任何舊星團／人界 zone、NPC、劇情與招式。只帶靈界資料 + 必要的基礎武功與通用物品原型。
import skills from './content/skills.js';
import { installFanrenArts } from './content/fanren-arts.js';
import { LINGJIE_HELP_TOPICS } from './content/lingjie-help.js';
import { LINGJIE_SECTS } from './content/lingjie-sects.js';
import { PURE_LINGJIE_ITEMS } from './content/lingjie-pure-items.js';

// 補上靈界師尊／神獸會用到的修仙特殊功夫（辟邪神雷、青元劍訣、大庚劍陣等）。
// 這裡只改寫技能定義，不會掛載任何人界房間；其餘舊武俠武功不會進純靈界技能表。
installFanrenArts(skills);

export function pureLingjieHelp() {
  const topicList = 'guide lingjie｜guide sects｜guide lingjie_origins｜guide lingjie_factions｜guide jingzhe｜guide wash｜guide maliang';
  const index = `{HIC}◎ fanren-mud《凡人修仙傳・靈界篇》說明 ◎{NOR}
${topicList}
help lingjie      純靈界總覽、三出身、境界、168 房八板塊、六大主線
help sects        22 大拜師勢力、師尊、99 位模擬玩家與四門師承名額
help lingjie_origins  三種開局出身比較
help jingzhe      驚蟄十二變、真血收集與真靈法相
help wash         雷鳴大陸・洗靈池
help maliang      血祭魔王馬良戰前整備與接引台
help family       22 靈界勢力名單
help commands     常用指令（或直接看 help）
輸入 help 〈指令名〉 可查看單一指令用法。`;
  const family = `{HIY}◎ 靈界 22 大拜師勢力（同一世界可同時拜入 4 門）◎{NOR}\n`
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
    zones: [], // 只有靈界八板塊；lingjie.install() 掛上 168 房。
    skills: { ...skills },
    emotes: {},
    help: pureLingjieHelp(),
    poems: {},
    items: { ...PURE_LINGJIE_ITEMS },
  };
}

export { skills as PURE_BASE_SKILLS, PURE_LINGJIE_ITEMS };
