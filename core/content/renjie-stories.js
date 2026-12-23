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
    desc: '在天南越國鏡州七玄門外院入門，經神手谷藥園深入神手谷密室與內室，識破墨居仁奪舍之謀並擊敗奪舍墨居仁。（最終戰 L35–38，凡人鎖頂 L19：請先破境練氣。）',
    giver: 'w-renjie-jingzhou/rj-qixuan-leader',
    rooms: Object.freeze([
      'w-renjie-jingzhou/qixuan-outer-court',
      'w-renjie-jingzhou/shenshou-garden',
      'w-renjie-jingzhou/shenshou-chamber',
      'w-renjie-jingzhou/shenshou-inner-sanctum',
    ]),
    kills: Object.freeze(['w-renjie-jingzhou/duoshe-mojuren']),
    hint: '七玄門外院 → 神手谷藥園 → 神手谷密室 → 神手谷內室，擊敗奪舍墨居仁（L38）與曲魂護衛（L35）。',
    reward: Object.freeze({ levels: 5, pot: 300, gold: 2000, items: Object.freeze([['w-fanren-human/lingcao-100', 2], ['renjie/qingzhu-sword-embryo', 1]]) }),
    arrive: '神手谷的藥香裡混著一絲鐵鏽味——墨大夫替你把脈的手指，停得太久了。',
    slay: '墨居仁臨死前嘶聲道：「長春功……你以為是誰給你的？」話音散在藥圃的風裡。',
  }),
  Object.freeze({
    id: 'rj-yueguo-xuese',
    chapter: '第二章',
    label: '黃楓谷與血色禁地',
    levels: 'L65–L220',
    desc: '入越國黃楓谷山門與岳麓殿，隨七派弟子闖血色禁地擊敗墨蛟，再赴靈溪外谷破除付家護法。',
    giver: 'w-renjie-yueguo/rj-huangfeng-leader',
    rooms: Object.freeze([
      'w-renjie-yueguo/huangfeng-gate',
      'w-renjie-yueguo/yuelu-hall',
      'w-renjie-yueguo/huangfeng-herb-garden',
      'w-renjie-yueguo/xuese-entrance',
      'w-renjie-yueguo/xuese-qiaoqian-glade',
      'w-renjie-yueguo/xuese-underground-river',
      'w-renjie-yueguo/yanyue-creek',
    ]),
    kills: Object.freeze(['w-renjie-yueguo/xuese-mojiao', 'w-renjie-yueguo/fujia-hufa']),
    hint: '黃楓谷山門 → 血色禁地（擊敗墨蛟 L150）→ 靈溪外谷（擊敗付家護法 L215）。',
    reward: Object.freeze({ levels: 10, pot: 1200, gold: 12000, items: Object.freeze([['common/zhuji-dan', 1]]) }),
    arrive: '黃楓谷的鐘聲敲過三遍，執事長老掃了你一眼：「血色禁地五年一開，能活著出來的才算弟子。」',
    slay: '墨蛟殘軀沉入石殿寒潭，潭底浮起一株血色靈藥——這就是七派爭奪的築基之物。',
  }),
  Object.freeze({
    id: 'rj-xinghai-xutian',
    chapter: '第三章',
    label: '亂星海・天星城與虛天殿',
    levels: 'L350–L620',
    desc: '自越國傳送驛站入亂星海（結丹期）：直上內星海天星城與星宮傳送陣，跨外星海拍賣碼頭闖虛天殿，於天都峰黑石灘／拉鼎高台擊退古魔初魂。',
    giver: 'w-renjie-neixinghai/rj-tianxing-leader',
    rooms: Object.freeze([
      'w-renjie-neixinghai/tianxing-city-gate',
      'w-renjie-neixinghai/tianxing-star-palace',
      'w-renjie-neixinghai/xinggong-battle-sea',
      'w-renjie-neixinghai/xinggong-teleport-array',
      'w-renjie-waixinghai/waixing-auction-dock',
      'w-renjie-waixinghai/xutian-entrance',
      'w-renjie-waixinghai/xutian-inner-hall',
      'w-renjie-waixinghai/tiandu-beach',
    ]),
    kills: Object.freeze(['w-renjie-waixinghai/xutian-chuhun']),
    hint: '天星城門 → 星宮傳送陣 → 外星海拍賣碼頭 → 虛天殿 → 天都峰黑石灘，擊敗虛天殿古魔初魂（L580）。',
    reward: Object.freeze({ levels: 12, pot: 3000, gold: 60000, items: Object.freeze([['renjie/xutian-ding-shard', 1]]) }),
    midGift: Object.freeze({ room: 'w-renjie-neixinghai/tianxing-city-gate', item: 'common/jindan-pill', level: 458, note: '天星城門的老散修塞給你一只玉瓶：「結丹的關頭，別省這一顆凝金丹。」' }),
    arrive: '海風鹹得發苦，天星城的琉璃星塔在雲縫裡忽明忽滅。',
    slay: '古魔初魂潰散時，虛天鼎嗡鳴一聲，落下一片殘角。',
  }),
  Object.freeze({
    id: 'rj-tiannan-modao',
    chapter: '第四章',
    label: '重返天南・魔道六宗與墜魔谷禁地',
    levels: 'L650–L800',
    desc: '重返天南（元嬰期）：走訪天南坊市與百巧院，入墜魔谷禁地外圍靈燭果古樹；再轉魔道六宗諸殿與前哨血陣坪，平定鬼靈門死士。',
    giver: 'w-renjie-modao/rj-hehuan-leader',
    rooms: Object.freeze([
      'w-renjie-zhengdao/tiannan-market',
      'w-renjie-tiannan/baishou-forge-pavilion',
      'w-renjie-zhuimo/zhuimo-valley-gate',
      'w-renjie-zhuimo/zhuimo-lingzhu-tree',
      'w-renjie-modao/hehuan-secret-hall',
      'w-renjie-modao/guiling-outpost',
      'w-renjie-modao/moyan-fire-cave',
      'w-renjie-modao/yuling-main-hall',
    ]),
    kills: Object.freeze(['w-renjie-modao/guiling-sishi']),
    hint: '天南坊市 → 百巧煉器閣 → 墜魔谷 → 魔道六宗 → 鬼靈門前哨血陣坪，擊敗鬼靈門死士（L750）。',
    reward: Object.freeze({ levels: 12, pot: 5000, gold: 150000, items: Object.freeze([['renjie/guiling-blood-token', 1]]) }),
    midGift: Object.freeze({ room: 'w-renjie-modao/hehuan-secret-hall', item: 'common/yuanying-dan', level: 665, note: '顛鳳秘殿的香案下壓著一枚降塵丹——元嬰關前，正用得上。' }),
    arrive: '重返天南，坊市叫賣聲依舊，只是街角多了魔道的暗記。',
    slay: '鬼靈門死士倒下時，手裡仍攥著一面血祭令牌。',
  }),
  Object.freeze({
    id: 'rj-mulan-prairie',
    chapter: '第五章',
    label: '慕蘭草原與突兀大草原',
    levels: 'L800–L930',
    desc: '自天南邊境要塞入慕蘭草原，赴邊哨、聖禽祭壇與三大神師營帳，擊潰慕蘭法士先鋒並直探聖禽血池。',
    giver: 'w-renjie-mulan/woman-leshangshi',
    rooms: Object.freeze([
      'w-renjie-mulan/mulan-border-fort',
      'w-renjie-mulan/mulan-scout-post',
      'w-renjie-mulan/shengqin-altar',
      'w-renjie-mulan/zhong-shenshi-camp',
      'w-renjie-mulan/mulan-holy-pool',
    ]),
    kills: Object.freeze(['w-renjie-mulan/mulan-xianfeng']),
    hint: '慕蘭邊境要塞 → 慕蘭草原邊哨（擊敗慕蘭法士先鋒 L880）→ 聖禽祭壇 → 聖禽血池。',
    reward: Object.freeze({ levels: 12, pot: 7000, gold: 300000, items: Object.freeze([['common/huashen-dan', 1]]) }),
    arrive: '慕蘭草原的風裡帶著聖禽的尖唳，突兀人的狼煙已經升起。',
    slay: '慕蘭先鋒的法旗折斷，遠處三位神師的營帳燈火同時一暗。',
  }),
  Object.freeze({
    id: 'rj-dajin-kunwu-ascend',
    chapter: '第六章',
    label: '大晉・小極宮・昆吾山鎮魔塔與空間節點飛昇',
    levels: 'L930–L1110',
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
    reward: Object.freeze({ levels: 15, pot: 10000, gold: 600000, title: '飛昇修士', items: Object.freeze([]) }),
    arrive: '向之禮放下茶盞：「昆吾山的鎮魔塔快撐不住了，飛昇的路也在那裡。」',
    slay: '元剎分魂崩散，鎮魔塔底的裂隙透出靈界的清光。',
  }),
]);

export const RENJIE_MAINLINE_IDS = Object.freeze(RENJIE_MAINLINE.map((c) => c.id));
export const RENJIE_MAINLINE_BY_ID = Object.freeze(Object.fromEntries(RENJIE_MAINLINE.map((c) => [c.id, c])));
export const RENJIE_MAINLINE_COUNT = RENJIE_MAINLINE.length;

export function renjieChapterTitle(chapter) {
  return `${chapter.chapter}：${chapter.label}`;
}

// 人界懸賞池（全數使用非 master 獨立反派／妖獸 Boss；避免懸賞指向本門掌門）。
export const RENJIE_BOUNTIES = Object.freeze([
  Object.freeze({ id: 'rj-bounty-fujia', target: 'w-renjie-yueguo/fujia-hufa', name: '付家護法', count: 1, gold: 1200, exp: 24000, min: 60, max: 320, text: '付家莊園護法四處劫掠元武邊境，七派聯名懸賞付家護法。' }),
  Object.freeze({ id: 'rj-bounty-xuese', target: 'w-renjie-yueguo/xuese-outer-barrier-puppet', name: '外障血霧傀儡', count: 2, gold: 1600, exp: 30000, min: 200, max: 320, text: '血色禁地外障的血霧傀儡失控傷人，七派懸賞清剿兩具。' }),
  Object.freeze({ id: 'rj-bounty-toad', target: 'w-renjie-tiannan/yunmeng-marsh-toad', name: '雲夢澤毒蟾', count: 3, gold: 2000, exp: 40000, min: 260, max: 380, text: '雲夢澤毒蟾毒害往來商旅，落雲宗懸賞清除三隻。' }),
  Object.freeze({ id: 'rj-bounty-guiling', target: 'w-renjie-modao/guiling-sishi', name: '鬼靈門死士', count: 1, gold: 2600, exp: 56000, min: 300, max: 800, text: '鬼靈門血祭死士驅使百鬼擾亂商路，天南盟懸賞其首級。' }),
  Object.freeze({ id: 'rj-bounty-xuangu', target: 'w-renjie-waixinghai/xuan-gu', name: '玄骨上人', count: 1, gold: 3400, exp: 76000, min: 450, max: 860, text: '極陰島玄骨上人煉屍作亂，亂星海諸島請修士出手除害。' }),
  Object.freeze({ id: 'rj-bounty-xutian', target: 'w-renjie-waixinghai/xutian-ghost', name: '虛天殿古魔殘魂', count: 1, gold: 4200, exp: 98000, min: 500, max: 1000, text: '外星海虛天殿古魔殘魂盤踞拉鼎高台，亂星海諸島合資懸賞除魔。' }),
  Object.freeze({ id: 'rj-bounty-haoyin', target: 'w-renjie-zhuimo/haoyin-guard', name: '冰川寒魄獸', count: 1, gold: 3800, exp: 86000, min: 520, max: 1000, text: '墜魔谷昊陰冰川寒魄獸傷人無數，大晉與天南商路懸賞獵殺。' }),
  Object.freeze({ id: 'rj-bounty-yuancha', target: 'w-renjie-kunwu/yuancha-fenhun', name: '元剎聖祖分魂', count: 1, gold: 8800, exp: 220000, min: 900, max: 1200, text: '昆吾山鎮魔塔底封印鬆動，元剎聖祖分魂欲破塔而出，大晉懸賞鎮魔。' }),
]);

export default RENJIE_MAINLINE;

