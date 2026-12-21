// v124《凡人修仙傳・人界篇》六章主線與人界懸賞池資料。
// 房間／NPC 皆沿用 core/content/renjie-world.js 既有 id（w-renjie-*），不另外生成場景。
// 攻擊目標只挑穩定 id：門派掌門（w-renjie-*/rj-*-leader）與獨立 EXTRA_NPCS（xuan-gu、xutian-ghost…），
// 不依賴會隨名單順序變動的 rj-*-deputy-N 編號（墨居仁／田鍾神師目前由門派副手自動生成，id 會浮動）。
// 進度存於玩家存檔：p.quests.renjieLines = { [章節id]: { rooms: { [roomId]: true }, kills: { [npcId]: n } } }、
// p.quests.renjieDone = [章節id]（與 p.quests.lines / p.quests.linesDone 同型，存讀檔自動保留）。

// v125 主線章節順序依原著與練級曲線重排：
// 第一章 七玄門墨居仁（L1–60）→ 第二章 黃楓谷與血色禁地（L80–580）→
// 第三章 亂星海・天星城與虛天殿（L400–665）→ 第四章 重返天南・魔道六宗與墜魔谷禁地（L666–950）→
// 第五章 慕蘭草原與突兀大草原（L666–986）→ 第六章 大晉・小極宮・昆吾山鎮魔塔與空間節點飛昇（L850–1110）。
// 章節 id 仍依內容命名（rj-xinghai-xutian／rj-tiannan-modao…），舊存檔的 renjieDone／renjieLines 以 id 記錄不受順序調整影響。
export const RENJIE_MAINLINE = Object.freeze([
  Object.freeze({
    id: 'rj-qixuan-mojuren',
    chapter: '第一章',
    label: '越國七玄門・神手谷墨居仁',
    levels: 'L1–L60',
    desc: '在天南越國鏡州七玄門外院入門，經神手谷藥園深入神手谷密室，識破墨居仁奪舍之謀。',
    giver: 'w-renjie-jingzhou/rj-qixuan-leader',
    rooms: Object.freeze([
      'w-renjie-jingzhou/qixuan-outer-court',
      'w-renjie-jingzhou/shenshou-garden',
      'w-renjie-jingzhou/shenshou-chamber',
    ]),
    kills: Object.freeze([]),
    hint: '七玄門外院（qixuan-outer-court）→ 神手谷藥園（shenshou-garden）→ 神手谷密室（shenshou-chamber），識破墨居仁奪舍之謀。',
  }),
  Object.freeze({
    id: 'rj-yueguo-xuese',
    chapter: '第二章',
    label: '黃楓谷與血色禁地',
    levels: 'L80–L580',
    desc: '入越國黃楓谷山門與岳麓殿，隨七派弟子闖血色禁地遇險林、深入地河，再破付家莊園。',
    giver: 'w-renjie-yueguo/rj-huangfeng-leader',
    rooms: Object.freeze([
      'w-renjie-yueguo/huangfeng-gate',
      'w-renjie-yueguo/yuelu-hall',
      'w-renjie-yueguo/huangfeng-herb-garden',
      'w-renjie-yueguo/xuese-entrance',
      'w-renjie-yueguo/xuese-qiaoqian-glade',
      'w-renjie-yueguo/xuese-underground-river',
      'w-renjie-yueguo/fujia-manor-gate',
    ]),
    kills: Object.freeze(['w-renjie-yueguo/rj-fujia-leader']),
    hint: '黃楓谷山門 → 岳麓殿 → 藥園 → 血色禁地入口 → 遇險林 → 血色地河 → 付家莊園正門，擊殺付家老祖（L580）。',
  }),
  Object.freeze({
    id: 'rj-xinghai-xutian',
    chapter: '第三章',
    label: '亂星海・天星城與虛天殿',
    levels: 'L400–L665',
    desc: '自越國傳送驛站入亂星海（結丹期）：直上內星海天星城與星宮傳送陣，跨外星海拍賣碼頭闖虛天殿，於拉鼎高台擊退守殿古魔殘魂，為重返天南積累機緣。',
    giver: 'w-renjie-neixinghai/rj-tianxing-leader',
    rooms: Object.freeze([
      'w-renjie-neixinghai/tianxing-city-gate',
      'w-renjie-neixinghai/tianxing-star-palace',
      'w-renjie-neixinghai/xinggong-battle-sea',
      'w-renjie-neixinghai/xinggong-teleport-array',
      'w-renjie-waixinghai/waixing-auction-dock',
      'w-renjie-waixinghai/xutian-entrance',
      'w-renjie-waixinghai/xutian-inner-hall',
      'w-renjie-waixinghai/xutian-pull-dais',
    ]),
    kills: Object.freeze(['w-renjie-waixinghai/xutian-ghost']),
    hint: '越國傳送驛站（yueguo-post）→ 天星城門 → 天星宮主殿 → 星宮大戰海域 → 星宮傳送陣 → 外星海拍賣碼頭 → 虛天殿入口 → 虛天內殿 → 拉鼎高台，擊殺虛天殿古魔殘魂（L860 守殿強敵）。',
  }),
  Object.freeze({
    id: 'rj-tiannan-modao',
    chapter: '第四章',
    label: '重返天南・魔道六宗與墜魔谷禁地',
    levels: 'L666–L950',
    desc: '重返天南（元嬰期）：走訪天南坊市與百巧院，入墜魔谷禁地外圍靈燭果古樹；再轉天南雲夢三派與魔道六宗（合歡宗、鬼靈門、魔焰門、御靈宗）諸殿，平定鬼靈門作亂。',
    giver: 'w-renjie-tiannan/rj-hehuan-leader',
    rooms: Object.freeze([
      'w-renjie-tiannan/tiannan-market',
      'w-renjie-tiannan/baishou-forge-pavilion',
      'w-renjie-zhuimo/zhuimo-valley-gate',
      'w-renjie-zhuimo/zhuimo-lingzhu-tree',
      'w-renjie-tiannan/hehuan-secret-hall',
      'w-renjie-tiannan/guiling-main-hall',
      'w-renjie-tiannan/moyan-fire-cave',
      'w-renjie-tiannan/yuling-main-hall',
    ]),
    kills: Object.freeze(['w-renjie-tiannan/rj-guiling-leader']),
    hint: '天南坊市 → 百巧煉器閣 → 墜魔谷谷口 → 靈燭果古樹 → 天南雲夢合歡宗顛鳳秘殿 → 鬼靈門百鬼殿 → 魔焰門修羅火窟 → 御靈宗萬獸殿，擊殺鬼靈門掌門王天古（L740）。',
  }),
  Object.freeze({
    id: 'rj-mulan-prairie',
    chapter: '第五章',
    label: '慕蘭草原與突兀大草原',
    levels: 'L666–L986',
    desc: '自天南邊境要塞入慕蘭草原，赴聖禽祭壇與三大神師營帳，力戰仲神師並直探聖禽血池。',
    giver: 'w-renjie-mulan/woman-leshangshi',
    rooms: Object.freeze([
      'w-renjie-mulan/mulan-border-fort',
      'w-renjie-mulan/shengqin-altar',
      'w-renjie-mulan/zhong-shenshi-camp',
      'w-renjie-mulan/tianzhong-secret-chamber',
      'w-renjie-mulan/mulan-holy-pool',
    ]),
    kills: Object.freeze(['w-renjie-mulan/rj-mulan-leader']),
    hint: '天南傳送陣 → 慕蘭邊境要塞 → 聖禽祭壇 → 仲神師大帳（擊殺仲神師 L910）→ 田鍾神師秘窟 → 聖禽血池。',
  }),
  Object.freeze({
    id: 'rj-dajin-kunwu-ascend',
    chapter: '第六章',
    label: '大晉・小極宮・昆吾山鎮魔塔與空間節點飛昇',
    levels: 'L850–L1110',
    desc: '入大晉皇都向之禮茶肆，經千竹山轉極北小極宮寒驪台，再入昆吾山逐層登鎮魔塔、於鎮魔塔底祭壇鎮壓元剎分魂，抵空間節點暴風眼與飛昇靈界裂隙完成人界飛昇。',
    giver: 'w-renjie-dajin/xiang-zhili',
    rooms: Object.freeze([
      'w-renjie-dajin/dajin-teahouse',
      'w-renjie-dajin/qianzhu-mountain',
      'w-renjie-beiji/xiaoji-palace-gate',
      'w-renjie-beiji/xiaoji-hanli-dais',
      'w-renjie-kunwu/kunwu-entrance',
      'w-renjie-kunwu/kunwu-zhenmo-tower-1',
      'w-renjie-kunwu/kunwu-zhenmo-tower-2',
      'w-renjie-kunwu/kunwu-zhenmo-tower-3',
      'w-renjie-kunwu/kunwu-zhenmo-altar',
      'w-renjie-kunwu/space-node-storm-eye',
      'w-renjie-kunwu/ascension-rift',
    ]),
    kills: Object.freeze(['w-renjie-kunwu/yuancha-fenhun']),
    hint: '大晉向之禮茶肆 → 千竹山 → 小極宮宮門 → 寒驪台 → 昆吾山入口 → 鎮魔塔一至三層 → 鎮魔塔底祭壇（擊殺元剎聖祖分魂 L1080）→ 空間節點暴風眼 → 飛昇靈界裂隙。',
  }),
]);

export const RENJIE_MAINLINE_IDS = Object.freeze(RENJIE_MAINLINE.map((c) => c.id));
export const RENJIE_MAINLINE_BY_ID = Object.freeze(Object.fromEntries(RENJIE_MAINLINE.map((c) => [c.id, c])));
export const RENJIE_MAINLINE_COUNT = RENJIE_MAINLINE.length;

export function renjieChapterTitle(chapter) {
  return `${chapter.chapter}：${chapter.label}`;
}

// 人界懸賞池（僅使用 renjie 既有且 id 穩定的 NPC；不使用靈界／舊星團目標）。
export const RENJIE_BOUNTIES = Object.freeze([
  Object.freeze({ id: 'rj-bounty-fujia', target: 'w-renjie-yueguo/rj-fujia-leader', name: '付家老祖', count: 1, gold: 1200, exp: 24000, min: 60, max: 620, text: '付家莊園仗著血祭之術魚肉元武邊境，七派聯名懸賞付家老祖。' }),
  Object.freeze({ id: 'rj-bounty-guiling', target: 'w-renjie-tiannan/rj-guiling-leader', name: '王天古', count: 1, gold: 2600, exp: 56000, min: 300, max: 800, text: '鬼靈門掌門王天古驅使百鬼夜行，天南與大晉商路懸賞其首級。' }),
  Object.freeze({ id: 'rj-bounty-xuangu', target: 'w-renjie-waixinghai/xuan-gu', name: '玄骨上人', count: 1, gold: 3400, exp: 76000, min: 450, max: 860, text: '極陰島玄骨上人煉屍作亂，亂星海諸島請修士出手除害。' }),
  Object.freeze({ id: 'rj-bounty-xutian', target: 'w-renjie-waixinghai/xutian-ghost', name: '虛天殿古魔殘魂', count: 1, gold: 4200, exp: 98000, min: 500, max: 1000, text: '外星海虛天殿古魔殘魂盤踞拉鼎高台，亂星海諸島合資懸賞除魔。' }),
  Object.freeze({ id: 'rj-bounty-haoyin', target: 'w-renjie-zhuimo/haoyin-guard', name: '冰川寒魄獸', count: 1, gold: 3800, exp: 86000, min: 520, max: 1000, text: '墜魔谷昊陰冰川寒魄獸傷人無數，大晉與天南商路懸賞獵殺。' }),
  Object.freeze({ id: 'rj-bounty-yuancha', target: 'w-renjie-kunwu/yuancha-fenhun', name: '元剎聖祖分魂', count: 1, gold: 8800, exp: 220000, min: 900, max: 1200, text: '昆吾山鎮魔塔底封印鬆動，元剎聖祖分魂欲破塔而出，大晉懸賞鎮魔。' }),
]);

export default RENJIE_MAINLINE;
