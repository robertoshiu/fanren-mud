// 舊版單檔（v155 以前）打包時用全域字串取代清舊詞，連識別字與功法／物品 id 一起改掉並寫進了存檔。
// 打包器現在只改中文顯示字串；載入存檔時把外流的名稱改回原名，兩種版本的存檔才會一致（A-02）。

// 當時的取代規則（順序一致）。
const OLD_RULES = [
  [/fatima/gi, 'legacyCompanion'], [/mecha(?![a-z])/gi, 'legacyArmor'], [/mech(?![a-z])/gi, 'legacyArmor'],
  [/shikigami/gi, 'legacySpirit'], [/wuxia/gi, 'legacyMartial'], [/weilu/gi, 'legacyResume'], [/comet/gi, 'legacyTide'],
  [/\bnations?\b/gi, 'legacyClan'], [/mh/gi, '舊靈械'],
  [/wuxing-wanfa/g, 'legacyFiveArt'], [/yuling-qushou/g, 'legacyBeastArt'], [/lingchong-peiyu/g, 'legacyBugArt'],
  [/xueling-dafa/g, 'legacyBloodArt'], [/yinlv-shenshi/g, 'legacySoundArt'], [/moyan-zhenhuo/g, 'legacyFlameArt'],
  [/huayi-shengong/g, 'legacyWillArt'], [/liuji-zhenmo/g, 'legacySixArt'], [/baimai-lianbao(?!-jue)/g, 'legacyVesselArt'],
  [/hongfen-kulou/g, 'legacyBoneArt'], [/wanjian-guiyi/g, 'legacySwordArt'], [/sunv-lunhui(?!-jue)/g, 'legacyMoonArt'],
];
export const oldName = (name) => OLD_RULES.reduce((s, [from, to]) => s.replace(from, to), name);

// 原始碼裡會被上述規則改到的名稱（撞名時前面的優先）。
const NAMES = [
  'fatima', 'nation', 'mecha', 'mh', 'mhOwned', 'mhLoan', 'mhTune', 'shikigami', 'shikigamiActive',
  'shikigamiCooldown', 'shikigamiStarter', 'Fatima', 'MH', 'MORTAL_WUXIA_ZONES', 'baimai-lianbao', 'comet',
  'comet-crystal', 'cometEveryMin', 'cometId', 'cometLastMin', 'cometTick', 'destroyMech', 'farmhouse',
  'fatima-workshop', 'fatimaHowTo', 'hasFatima', 'hasMech', 'hongfen-kulou', 'huayi-shengong', 'isFatima',
  'lingchong-peiyu', 'liuji-zhenmo', 'liuji-zhenmo-gong', 'mat-wuxiang-daoyin', 'mech', 'mhAllowed', 'mhDone',
  'mhDoneN', 'mhEvents', 'mhEventsDone', 'mhHowTo', 'mhHp', 'mhLines', 'mhNext', 'mhNextDesc', 'mhSale',
  'mhText', 'mhTitle', 'mhTotal', 'mhWorld', 'mhbuy', 'mhdealer', 'mhkill', 'mhschool', 'mhschool-boots-a',
  'mhschool-boots-b', 'mhschool-charm', 'mhschool-gloves-a', 'mhschool-gloves-b', 'mortal_wuxia',
  'moyan-zhenhuo', 'nations', 'needsMH', 'nextMh', 'nmortal_wuxia', 'nomh', 'onFatima', 'realmHere',
  'rj-baimai-lianbao-canpian', 'rj-hongfen-kulou-jue', 'rj-liuji-zhenmo-gong', 'rj-moyan-zhenhuo-jue',
  'rj-sunv-lunhui-gong', 'rj-xueling-dafa', 'roomHas', 'roomHasMaster', 'shikigamiOwned', 'startComet',
  'sunv-lunhui', 'sunv-lunhui-gong', 'sunv-lunhui-gong-yujian', 'wanjian-guiyi', 'weilu', 'wuxiao-daoyi',
  'wuxing-wanfa', 'xiaowuxiang', 'xiaowuxiang-gong', 'xiaowuxiang-manual', 'xj-mhroyal-dun',
  'xj-mhroyal-jing', 'xj-mhroyal-quan', 'xueling-dafa', 'yinlv-shenshi', 'yuling-qushou',
];
const BACK = new Map();
for (const n of NAMES) if (!BACK.has(oldName(n))) BACK.set(oldName(n), n);

const TOKEN = /(?:[A-Za-z0-9_$-]|舊靈械)+/g;
const MARK = /legacy[A-Z]|舊靈械/;
const fixText = (s) => (MARK.test(s) ? s.replace(TOKEN, (t) => BACK.get(t) || t) : s);

// 回傳改回原名的副本；沒有任何外流名稱時原樣回傳。
export function migrateLeakedNames(value) {
  if (typeof value === 'string') return fixText(value);
  if (Array.isArray(value)) {
    const out = value.map(migrateLeakedNames);
    return out.some((v, i) => v !== value[i]) ? out : value;
  }
  if (!value || typeof value !== 'object') return value;
  let changed = false;
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    const key = fixText(k);
    const next = migrateLeakedNames(v);
    if (key !== k || next !== v) changed = true;
    out[key] = next;
  }
  return changed ? out : value;
}
