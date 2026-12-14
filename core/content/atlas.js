// 地標、區域等級表、星港航線、行星劃分（travel、areas、fly 指令用）。

// travel 〈地標〉：名稱 → 房間
export const LANDMARKS = [
  ['星墜村', 'village/square'], ['村中診所', 'village/clinic'], ['練武場', 'village/training-ground'],
  ['星辰小廟', 'village/temple'], ['墜落地點', 'village/crash-site'], ['雜貨鋪', 'village/store'],
  ['王都', 'capital/plaza'], ['王都廣場', 'capital/plaza'], ['法提瑪工房', 'capital/fatima-workshop'],
  ['機庫', 'capital/hangar'], ['騎士團', 'capital/training-yard'], ['騎士團長', 'capital/knight-hall'],
  ['魔導院', 'capital/mage-tower'], ['魔導院長', 'capital/mage-library'], ['星辰神殿', 'capital/temple'], ['王宮', 'capital/palace-court'],
  ['酒館', 'capital/tavern'], ['藥鋪', 'capital/apothecary'], ['錢莊', 'capital/bank'], ['當鋪', 'capital/pawnshop'],
  ['武器店', 'capital/smithy'], ['防具店', 'capital/armory'], ['星港', 'starport/dock'], ['試煉塔', 'tower/hall'], ['萬界星門', 'gate/hall'], ['星門', 'gate/hall'],
  ['太一宗', 'mountains/taiyi-gate'], ['太一宗掌門', 'mountains/taiyi-hall'], ['流雲門', 'mountains/practice-ground'],
  ['流雲門掌門', 'mountains/liuyun-hall'], ['觀星台', 'mountains/star-dial'],
  ['荒野', 'wilds/plain'], ['舊戰場', 'wilds/battlefield'], ['盜賊前哨', 'wilds/outpost'], ['裂谷', 'wilds/canyon'],
  ['遺跡', 'ruins/entrance'], ['星核之間', 'ruins/core'],
  ['沉星林', 'eastwood/edge'], ['遺跡深層', 'abyss/gate'], ['雷劫峰', 'peak/foot'],
  ['獵人小屋', 'eastwood/hunter-cabin'], ['沉星林之心', 'eastwood/star-heart'],
  ['原型記錄體', 'abyss/memory-vault'], ['古修洞府', 'peak/hermit-cave'], ['雷劫峰頂', 'peak/summit'],
  ['拉特蘭港', 'hasuha/port'], ['傭兵公會', 'hasuha/guild'], ['拉特蘭神殿', 'hasuha/temple'], ['拉特蘭旅店', 'hasuha/inn'],
];

// areas 指令：建議等級（和怪物 level、玩家實力同一把尺：大約是你主要武功的等級）
export const AREAS = [
  { zone: 'village', levels: '1–10', how: '出生地' },
  { zone: 'eastwood', levels: '12–34', how: '星墜村後山坡往北' },
  { zone: 'mountains', levels: '8–25', how: '王都西門往西' },
  { zone: 'wilds', levels: '15–45', how: '王都北門往北' },
  { zone: 'ruins', levels: '25–45', how: '荒野裂谷往北' },
  { zone: 'hasuha', levels: '40–72', how: '王都星港搭航線（fly）' },
  { zone: 'abyss', levels: '50–85', how: '遺跡星核之間往下' },
  { zone: 'peak', levels: '70–115', how: '星隱山觀星台往上' },
  { zone: 'tower', levels: '16–190', how: '王都西市集往北；三十層，每層擊敗守關者才能上樓' },
];

// 星港航線：出發的房間 → 可以去的地方
export const ROUTES = {
  'starport/dock': [{ key: 'hasuha', name: '哈斯哈聯合共和國・拉特蘭港', to: 'hasuha/port', cost: 200 }],
  'hasuha/port': [{ key: 'grees', name: '德爾塔・貝倫・格利斯王都星港', to: 'starport/dock', cost: 200 }],
};

// 不在德爾塔・貝倫的區域
export const PLANET_OF_ZONE = { hasuha: 'hasuha' };
export const PLANET_NAMES = { delta: '德爾塔・貝倫', hasuha: '哈斯哈' };
export const PORT_OF_PLANET = { delta: 'starport/dock', hasuha: 'hasuha/port' };
