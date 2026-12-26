// SERVICE_D：旅店休息、打工賺錢、補給導航、危險區域標示與攻略流程。

import { RENJIE_MAINLINE } from '../content/renjie-stories.js';
import { link, DIR_NAMES } from '../text.js';
import LODGES from '../content/lodges.js';
import { REALMS } from '../realms.js';
import JOBS from '../content/jobs.js';
import { zoneMetaOf } from '../content/sanjie-uat.js';
import { CAVE_OPEN_LEVEL, MAX_CAVES_PER_REALM, realmOfRoom } from './cave-abode.js';

const DEADLY = 15; // 主動攻擊的怪物比你強這麼多級：危險，走進去前要再確認
const RISKY = 5; // 比你強這麼多級：小心

// 純靈界獨立的攻略階段：不使用任何 FSS 星團、王都、異界、機甲或彗星文案。
export const RENJIE_STAGES = Object.freeze([
  { max: 19, title: '凡人起步：鏡州七玄門', lines: [
    '人界主線第一章從七玄門外院往神手谷；打同級野獸累積修為（hunt／travel 練功）。',
    '太南小會坊市可 linggen test 測靈根；藥園 gather 採藥，bottle drip 催熟，alchemy 煉丹。',
    '挑戰墨居仁前先破境練氣（L19）。',
  ] },
  { max: 229, title: '練氣：黃楓谷與血色禁地', lines: [
    '人界主線第二章在越國七派；完成後獲贈築基丹，越國坊市也買得到。',
    '拜師後向師父 learn、enable，並 ask 師父 about 任務 接師門差事。',
  ] },
  { max: 458, title: '築基：七派與雲夢山', lines: [
    '以雲夢山、付家邊境的妖獸練功；懸賞 bounty 有修為與靈石。',
    '凝金丹：主線第三章抵達天星城門時贈送，內星海坊市有售。',
  ] },
  { max: 665, title: '結丹：亂星海虛天殿', lines: [
    '人界主線第三章走亂星海與虛天殿。',
    '降塵丹：主線第四章顛鳳秘殿贈送，天南與亂星海坊市有售。',
  ] },
  { max: 986, title: '元嬰：重返天南與慕蘭草原', lines: [
    '人界主線第四、五章；第五章完成贈化神丹，大晉坊市有售。',
  ] },
  { max: 1110, title: '化神：大晉、昆吾山與飛昇', lines: [
    '人界主線第六章鎮壓元剎分魂，完成後於昆吾山「飛昇靈界裂隙」輸入 portal 飛昇。',
  ] },
]);

export const XIANJIE_STAGES = Object.freeze([
  { max: 2344, title: '真仙：靈寰界與北寒仙域', lines: [
    '仙界前期主線（story 或任務分頁）第 1–4 章給足法則晶絲；完成第 4 章後可修第一道法則。',
    '破境金仙：晶絲 10 根＋一道法則。',
  ] },
  { max: 2788, title: '金仙：黑風海域與金源仙域', lines: ['金仙劍鑄坊與坊市可換裝；太乙玉仙丹是下一關破境丹。'] },
  { max: 3455, title: '太乙：冥寒仙府與太歲仙府', lines: ['冥寒仙府九大事件給仙元石與晶絲；玄竅可由大周天星元功拓展。'] },
  { max: 4320, title: '大羅：修羅城與天庭', lines: ['收齊三道至尊法則，L4100 起於天庭問道台斬三屍。'] },
  { max: 4599, title: '道祖：超脫大道', lines: ['L4320 於超脫大道台通過三法合一試煉。'] },
]);

export const LINGJIE_STAGES = Object.freeze([
  { max: 45, title: '邊陲小鎮：風元凡人起步', lines: [
    '跟著靈界主線前進（quest 看六章進度；travel quest 自動帶路）：先在風元大陸邊陲小鎮向長者打聽修行之路。',
    '到師門駐地向入門師父 bai 拜師，learn 基本功與本門武功、enable 激發；ask 師父 about 任務 可接師門差事。',
    '打坐 dazuo 累積內力、淬體 temper 強化法體；在附近獵妖獸歷練，打完 loot 撿取材料，獸皮等可賣給商店換靈石。',
    '不知道去哪練功就輸入 hunt 查附近適合對手；需補給時 supply 可列休息、食物、水源與打工處。',
  ] },
  { max: 229, title: '四宗外城：風元大陸', lines: [
    '走訪太一門、小極宮、大衍神宗、天魔宗等外城師門，師門同一世界最多可拜入四門，各有內功、武功與絕招。',
    '師門貢獻可在師父面前 contribute exchange 兌換本派秘笈、信物、靈汐晶與專屬稱號；師門任務可一次並行多門。',
    '主線第零章《邊陲凡途・四宗入道》完成後，往天淵城傳送陣前進；地標可 travel，或向師父打聽路線。',
    '休息可到客棧 rest，順便吃飽喝足；盤纏不足可在客棧、茶寮或坊市 work 打工賺靈石。',
  ] },
  { max: 458, title: '天淵青冥：天淵城與青冥衛', lines: [
    '天淵城是風元大陸修真中樞，青冥衛、百造山、萬妖谷與各方聖族皆在此設點；sect 可查師門與師父位置。',
    '師門任務累積貢獻、經驗達標後可拜二階掌門；師門貢獻與稱號是此階段重要底蘊。',
    '法寶可輸入 fabao 查看輪盤與本命法寶；傀儡與靈獸用 deploy／pet 協戰，記得配合本命法寶溫養。',
    '跨板塊可走各大傳送陣（room 的 portals）；travel〈地標〉會自動尋路，path 可先看路線。',
  ] },
  { max: 665, title: '雷鳴血天：雷鳴大陸與血天大陸', lines: [
    '雷鳴大陸與廣寒界秘境、血天大陸與天雲十三族，是結丹至化神的重要歷練區；主線第二章於天淵青冥衛展開。',
    '雷鳴大陸洗靈池可用 wash purify／wash awaken 洗鍊靈根；驚蟄十二變真血可透過血脈試煉收集。',
    '打坐 dazuo 與淬體 temper 是長期根本；留意全界靈潮天象，靈潮時打坐與淬體效率額外提升 30%。',
    '遇到瓶頸可先 realm 查突破進度與門檻，備齊材料再 breakthrough；組隊與法寶連攜可挑戰高階妖王。',
  ] },
  { max: 1110, title: '蠻荒：靈族聖域與八荒山', lines: [
    '血天靈境、靈族聖域與蠻荒八荒山是真靈古巢所在；主線第三章《血天靈境・蠻荒八大真靈》由此深入。',
    '此階段重視真靈法相、靈獸海與四寶連攜；pet sea／spirit bind 可擴充靈獸陣容。',
    '真靈與域外古獸強悍，建議先補齊本命法寶、藥丹與傀儡再挑戰；hunt 可先估算勝算。',
    '散修與靈石資源可透過師門任務、懸賞與探索取得；青冥衛懸賞榜提供高額靈石歷練。',
  ] },
  { max: 9999, title: '魔劫終局：魔界聖域與風元血祭', lines: [
    '主線第四章《魔劫降臨》與第五章《風元血祭》直指魔界三大始祖與魔王馬良；請備齊辟邪神雷、四寶連攜、驚蟄十二變與梵聖涅槃三變。',
    '青元宮、涅槃聖祖宮與聯軍補給營是最後整備據點；出戰前可向韓立、蟹道人、火鬍子、魔光請教備戰。',
    '打坐與淬體仍不可荒廢；靈潮湧動時效率更高，突破至大乘圓滿後可挑戰風元血祭祭壇。',
    '主線全部完成後可繼續探索靈界各大板塊、挑戰真靈與魔界深處，或回顧 stories 重看六章。',
  ] },
]);

export default {
  init(world) {
    this.world = world;
    // 純靈界使用獨立階段表；共享舊世界仍用舊 FSS STAGES。
    this.STAGES = world?.pureLingjie ? LINGJIE_STAGES : this.STAGES;
    this._danger = null;
    this._food = null;
  },

  // ---------- 危險度 ----------
  // 房間的危險度＝會在這裡出現、會主動攻擊的怪物裡等級最高的（從區域檔的 spawns 算，不看當下有沒有在）
  dangerMap() {
    if (this._danger) return this._danger;
    const w = this.world;
    const map = new Map();
    for (const room of w.rooms.values()) {
      let lv = 0;
      for (const s of room.spawns || []) {
        if (s.kind !== 'npc') continue;
        const p = w.protos.get(s.id);
        if (!p?.level || !(p.flags || []).includes('aggressive') || w.d.combat.isProtected(p)) continue;
        if (w.d.life?.calmed?.(p, room)) continue;
        lv = Math.max(lv, p.level);
      }
      if (lv) map.set(room.id, lv);
    }
    this._danger = map;
    return map;
  },

  // v131 UAT-18：傳入玩家時回傳該房對他的風險分級（'deadly'／'risky'／null）；只傳房號維持原本數值等級。
  dangerOf(roomId, player = null) {
    if (player?.isPlayer) return this.dangerFor(player, roomId);
    return this.dangerMap().get(roomId) || 0;
  },

  // v131：對「這位玩家」真正具威脅的主動怪等級（高於玩家太多而不敢動手的、被同區稱號威懾的都不算）。
  threatOf(p, roomId) {
    const w = this.world;
    const room = w.room(roomId);
    if (!room) return 0;
    if (!p?.isPlayer) return this.dangerOf(roomId);
    const L = w.d.life;
    let lv = 0;
    for (const s of room.spawns || []) {
      if (s.kind !== 'npc') continue;
      const npc = w.protos.get(s.id);
      if (!npc?.level || !(npc.flags || []).includes('aggressive') || w.d.combat?.isProtected(npc) || L?.calmed?.(npc, room)) continue;
      // 注意：danger 只依 aggressive 潛能判斷（與 dangerMap 舊行為一致），不因 aggressiveWhen 目前未觸發就隱藏警告。
      if (L?.tooWeakToAggro?.(npc, p)) continue;
      if (L?.tooStrongForTitles?.(npc, p, room)) continue;
      lv = Math.max(lv, npc.level);
    }
    return lv;
  },

  // 'deadly'、'risky' 或 null
  dangerFor(p, roomId) {
    if (!p?.isPlayer) return null;
    const d = this.threatOf(p, roomId);
    if (!d) return null;
    const power = this.world.d.skills.power(p);
    if (d >= power + DEADLY) return 'deadly';
    if (d >= power + RISKY) return 'risky';
    return null;
  },

  // 每個出口（含 room.portals 跨區傳送點）通往的地方危不危險：{ 方向|portal:<to>: 'deadly' | 'risky' }
  exitDangers(p, room) {
    const out = {};
    for (const [dir, to] of Object.entries(room.exits || {})) {
      const lv = this.dangerFor(p, to);
      if (lv) out[dir] = lv;
    }
    for (const po of room.portals || []) {
      const lv = this.dangerFor(p, po?.to);
      if (lv) out[`portal:${po.to}`] = lv;
    }
    return out;
  },

  // 警示寫在「隔壁」：站在這裡就先告訴你哪個方向有會主動追殺、比你強的敵人（走進去才說就來不及了）
  dangerNote(p, room) {
    const w = this.world;
    const power = w.d.leveling?.shownLevel(p) ?? w.d.skills.power(p);
    const lines = [];
    const dangers = this.exitDangers(p, room);
    for (const [dir, lv] of Object.entries(dangers)) {
      if (dir.startsWith('portal:')) continue;
      const to = w.room(room.exits[dir]);
      const d = to ? this.threatOf(p, to.id) : 0;
      lines.push(lv === 'deadly'
        ? `{HIR}    ⚠ 往${w.pureLingjie ? DIR_NAMES[dir] || dir : ` ${dir}`}（${to?.name || '？'}）有會主動追殺的敵人，約 ${d} 級，遠超過你的 ${power} 級——別過去。{NOR}\n`
        : `{YEL}    ⚠ 往${w.pureLingjie ? DIR_NAMES[dir] || dir : ` ${dir}`}（${to?.name || '？'}）有會主動攻擊的敵人，約 ${d} 級，比你強一些，小心。{NOR}\n`);
    }
    for (const po of room.portals || []) {
      const lv = dangers[`portal:${po.to}`];
      if (!lv) continue;
      const to = w.room(po.to);
      if (!to) continue;
      const d = this.threatOf(p, to.id);
      const zn = w.d.ui?.worldOf?.(to.zone) || w.zones.get(to.zone)?.name || '';
      lines.push(lv === 'deadly'
        ? `{HIR}    ⚠ 傳送陣往 ${to.name}${zn ? `（${zn}）` : ''}有會主動追殺的敵人，約 ${d} 級，遠超過你的 ${power} 級——別過去。{NOR}\n`
        : `{YEL}    ⚠ 傳送陣往 ${to.name}${zn ? `（${zn}）` : ''}有會主動攻擊的敵人，約 ${d} 級，比你強一些，小心。{NOR}\n`);
    }
    return lines.join('');
  },

  // 走進去之前：致命的地方要再走一次才會進去
  confirmEnter(p, target) {
    if (!p.isPlayer || this.dangerFor(p, target.id) !== 'deadly') return true;
    if (p.travelling?.confirmed) return true;
    const w = this.world;
    if (p.dangerAck?.room === target.id && p.dangerAck.until > w.pulses) return true;
    p.dangerAck = { room: target.id, until: w.pulses + 120 };
    p.tell(`{HIR}⚠ 前方「${target.name}」有會主動攻擊的敵人（約 ${this.dangerOf(target.id)} 級），以你的等級（${w.d.leveling?.shownLevel(p) ?? w.d.skills.power(p)}）進去很可能沒命。真的要進去，三十秒內再走一次。{NOR}\n`);
    return false;
  },

  // 跨區進入高危板塊時的入境警示（UAT-14）
  zoneEntryWarning(p, from, target) {
    if (!p?.isPlayer || !from || !target || from.zone === target.zone) return '';
    if (!/^w-(renjie|lingjie|xianjie)-/.test(target.zone || '')) return '';
    const meta = zoneMetaOf(target.zone);
    if (!meta) return '';
    const zoneAggro = this.uatAggroZones().get(target.zone) || 0;
    if (!zoneAggro) return '';
    const lv = Number(p.level) || this.world.d.skills.power(p);
    if (!meta.min || meta.min <= lv + 15) return '';
    return `{HIR}⚠ 警告：前方為高階險地【${meta.name}】（建議 Lv${meta.min}+，深處 Lv${meta.max}），內有主動攻擊敵人（共 ${zoneAggro} 隻）！{NOR}\n{YEL}若只是誤入，可隨時沿原路退回（${from.name}）。{NOR}\n`;
  },

  uatAggroZones() {
    if (this._uatAggroZones) return this._uatAggroZones;
    const map = new Map();
    for (const room of this.world.rooms.values()) {
      if (!/^w-(renjie|lingjie|xianjie)-/.test(room.zone || '')) continue;
      let n = 0;
      for (const s of room.spawns || []) {
        if (s.kind !== 'npc') continue;
        const npc = this.world.protos.get(s.id);
        if (npc && (npc.flags || []).includes('aggressive') && !this.world.d.combat?.isProtected(npc)) n++;
      }
      if (n) map.set(room.zone, (map.get(room.zone) || 0) + n);
    }
    this._uatAggroZones = map;
    return map;
  },

  // 路線上危險的房間（不含起點）
  deadlyOnPath(p, fromId, dirs) {
    const w = this.world;
    const out = [];
    let cur = fromId;
    for (const d of dirs) {
      cur = w.room(cur)?.exits[d];
      if (!cur) break;
      if (this.dangerFor(p, cur) === 'deadly') out.push(cur);
    }
    return out;
  },

  // ---------- 休息 ----------
  canRestHere(room) {
    // 純靈界：安全房都能休息。
    return room.has('inn') || room.has('recall') || room.has('portal') || !!LODGES[room.id] || (!!this.world?.pureLingjie && room.has('safe'));
  },

  restCost(p) {
    if (this.world?.pureLingjie) {
      const level = this.world.d.leveling?.levelOf?.(p) ?? this.world.d.skills.power(p);
      // L20 以下免費；之後收持有靈石的 1%，上限 5,000。
      return level < 20 ? 0 : Math.min(5000, Math.floor((Number(p.gold) || 0) * 0.01));
    }
    const power = this.world.d.skills.power(p);
    return power < 20 ? 0 : Math.round(5 + power * 1.5);
  },

  rest(p) {
    const room = p.room();
    if (p.isFighting()) return p.tell('戰鬥中怎麼休息？\n');
    if (p.ghost) return p.tell('你現在只是一縷魂魄。\n');
    if (!this.canRestHere(room)) {
      const inn = this.nearest(p, 'inn');
      return p.tell(`這裡沒地方休息。${inn ? `最近能休息的地方是「${inn.room.name}」（${inn.dist} 步，travel 旅店）。` : ''}\n`);
    }
    const cost = this.restCost(p);
    const cur = this.world?.pureLingjie ? '靈石' : '星團幣';
    const full = p.hp >= p.maxHp && p.jing >= p.maxJing && p.neili >= p.maxNeili && p.food >= p.maxFood * 0.9 && p.water >= p.maxWater * 0.9;
    const wounded = p.soulWoundStacks?.() > 0;
    if (full && !wounded) return p.tell('你精神飽滿，不需要休息。\n');
    if (p.gold < cost) return p.tell(`在這裡休息一晚要 ${cost} ${cur}，你身上的錢不夠。可以先去打工（help work）。\n`);
    p.gold -= cost;
    p.hp = p.maxHp;
    p.jing = p.maxJing;
    p.neili = Math.max(p.neili, p.maxNeili);
    p.food = p.maxFood;
    p.water = p.maxWater;
    p.unconscious = 0;
    p.deviation = 0;
    if (wounded) {
      p.soulWound = null;
      p.tell('{HIG}一夜安眠，神魂創傷盡復。{NOR}\n');
    }
    const lodge = LODGES[room.id];
    const fee = { temple: '香油錢', sect: '借宿費', palace: '打點費', house: '房錢' }[lodge?.kind] || '';
    const pay = !cost ? '（新手不收錢）' : lodge?.kind === 'temple' ? `捐了 ${cost} ${cur}香油錢，` : `付了 ${cost} ${cur}${fee}，`;
    const meal = lodge?.meal || (lodge?.kind === 'temple' ? '齋飯' : '一頓飯');
    room.broadcast(lodge ? `${p.name}到${lodge.place}歇息去了。\n` : `${p.name}吃了頓熱飯，倒頭睡了一覺。\n`, p);
    p.tell(lodge
      ? `{HIG}你${pay}在${lodge.place}用過${meal}、安安穩穩睡了一覺。氣血、精神、內力全滿，肚子也飽了。{NOR}\n`
      : `{HIG}你${pay}吃了一頓熱飯、好好睡了一覺。氣血、精神、內力全滿，肚子也飽了。{NOR}\n`);
    this.world.d.login.sendVitals(p);
  },

  // ---------- 買賣：誰收這件東西 ----------
  // 當鋪什麼都收；藏經書商（bookshop）專門收購秘笈書冊；一般商店收自己有在賣的同類東西（武器鋪收武器、防具鋪收防具、藥舖收丹藥）
  // 收購價比例：靈界功法、秘笈六成，其他四成
  sellRatio(it) {
    return this.world?.pureLingjie && (it?.type === 'book' || it?.book) ? 0.6 : 0.4;
  },

  buyerFor(p, it) {
    const w = this.world;
    const here = p.room().livings().filter((l) => !l.isPlayer && l.unconscious <= 0);
    const pawn = here.find((l) => l.has?.('pawn'));
    if (pawn) return pawn;
    if (it && (it.type === 'book' || it.book)) {
      const bookBuyer = here.find((l) => l.has?.('bookshop'));
      if (bookBuyer) return bookBuyer;
    }
    return here.find((l) => l.shop && l.shop.sells.some((r) => w.protos.get(w.resolveId(l.proto.zone, r))?.type === it.type)) || null;
  },

  // ---------- 打工 ----------
  jobAt(room) {
    // 單機版的打工掛在房間上（content/sanjie-supplies.js）。
    if (this.world?.pureLingjie) return room.job || null;
    return JOBS[room.id] || null;
  },

  work(p) {
    const w = this.world;
    const cur = w?.pureLingjie ? '靈石' : '星團幣';
    const job = this.jobAt(p.room());
    if (!job) {
      const near = this.nearest(p, 'work');
      return p.tell(`這裡沒有工作可做。${near ? `最近可以打工的地方是「${near.room.name}」（${near.dist} 步，travel 打工）。` : ''}\n`);
    }
    if (p.isFighting()) return p.tell('先把架打完吧。\n');
    if (p.busy > 0) return p.tell('你正忙著呢。\n');
    const cd = p.workCd || 0;
    if (cd > w.pulses) return p.tell(`你剛做完一輪，先喘口氣（約 ${Math.ceil((cd - w.pulses) / 4)} 秒）。\n`);
    const need = job.jing || 10;
    if (p.jing < need) return p.tell('你累得眼皮都抬不起來了。去旅店休息一下（rest），或打坐恢復精神。\n');
    const power = w.pureLingjie ? (w.d.leveling?.levelOf?.(p) || 1) : w.d.skills.power(p);
    const pay = w.rng.range(job.pay[0], job.pay[1]) + Math.round(power * 1.2);
    p.jing -= need;
    p.gold += pay;
    p.busy = 2;
    p.workCd = w.pulses + 40;
    p.exp += 3;
    p.room().broadcast(`${p.name}${job.other || '正埋頭幹活。'}\n`, p);
    p.tell(`{CYN}${job.verb}，賺到 ${pay} ${cur}。{NOR}\n`);
    w.d.login.sendVitals(p);
  },

  // ---------- 補給導航 ----------
  foodRooms() {
    if (this._food) return this._food;
    const w = this.world;
    const set = new Set();
    for (const room of w.rooms.values()) {
      for (const s of room.spawns || []) {
        const p = s.kind === 'npc' && w.protos.get(s.id);
        if (!p?.shop?.sells) continue;
        if (p.shop.sells.some((ref) => {
          const it = w.protos.get(w.resolveId(p.zone, ref));
          return it?.food || it?.drink;
        })) set.add(room.id);
      }
    }
    this._food = set;
    return set;
  },

  KINDS: {
    inn: { name: '休息處', test(s, room) { return s.canRestHere(room); } },
    food: { name: '食物商店', test(s, room) { return s.foodRooms().has(room.id); } },
    water: { name: '水源', test(_s, room) { return room.has('water'); } },
    work: { name: '打工處', test(s, room) { return !!s.jobAt(room); } },
    hangar: { name: '機庫', test(_s, room) { return room.has('hangar'); } },
    bank: { name: '錢莊', test(_s, room) { return room.has('bank') || room.livings().some((l) => l.has?.('banker')); } },
  },

  // travel 練功：走到 hunt 清單第一名的地方
  nearestHunt(p) {
    const best = this.huntSpots(p, 1)[0];
    return best ? best.room.id : null;
  },

  // 同一顆行星（或同一個異界）裡最近的地點
  nearest(p, kind) {
    const w = this.world;
    const nav = w.d.nav;
    const start = p.room();
    if (!start) return null;
    const k = this.KINDS[kind];
    const planet = nav.planet(start.id);
    if (k.test(this, start)) return { room: start, dist: 0 };
    const seen = new Map([[start.id, 0]]);
    const queue = [start.id];
    while (queue.length && seen.size < 3000) {
      const id = queue.shift();
      for (const to of Object.values(w.room(id)?.exits || {})) {
        if (seen.has(to)) continue;
        const r = w.room(to);
        if (!r || nav.planet(to) !== planet || !nav.canEnter(p, r)) continue;
        seen.set(to, seen.get(id) + 1);
        if (k.test(this, r)) return { room: r, dist: seen.get(to) };
        queue.push(to);
      }
    }
    return null;
  },

  // ---------- 練功：附近適合你等級的怪物 ----------
  // 估計勝算：等級比加上菁英的加成（和 combat.winChance 同一套公式，只是用原型算）
  protoWin(p, proto) {
    const power = this.world.d.skills.power(p);
    const f = proto.flags || [];
    const c = f.includes('boss') ? 0.93 : f.includes('elite') ? 0.85 : 0.75;
    return 1 / (1 + Math.exp(-9 * ((power + 10) / (proto.level + 10) - c)));
  },

  // 能拿來練功的怪：會死、不是首領、不是師父商人衛兵、不是試煉塔
  trainable(proto) {
    const f = proto?.flags || [];
    if (!proto || proto.kind !== 'npc' || !proto.level) return false;
    if (['shopkeeper', 'guard', 'tower', 'spar', 'boss'].some((x) => f.includes(x))) return false;
    if (this.world.d.combat.isProtected(proto)) return false;
    if (proto.shop || proto.master) return false;
    // 不主動攻擊的人：有名有姓的人物、或只會聊天不掉東西的平民（老農夫）不算練功對象
    const human = !f.includes('animal') && !f.includes('machine') && proto.gender !== 'none';
    if (human && !f.includes('aggressive') && (proto.title || (proto.ask && !(proto.drops || []).length))) return false;
    return true;
  },

  // G-04（純靈界）：可擊殺、且非商人、師父、守衛、不可殺與劇情保護對象；切磋標記與稱號不排除。
  pureTrainable(proto) {
    const f = proto?.flags || [];
    if (!proto || proto.kind !== 'npc' || !proto.level || proto.sim) return false;
    if (['shopkeeper', 'guard', 'nokill', 'tower', 'trial', 'friendly', 'guide', 'boss', 'main', 'sect-master', 'leader', 'renjie-woman', 'ally', 'spirit-ally'].some((x) => f.includes(x))) return false;
    return !proto.shop && !proto.master;
  },

  // 主等級估勝算（與 protoWin 同一條曲線，改用玩家主等級）。
  levelWin(level, proto) {
    const f = proto.flags || [];
    const c = f.includes('elite') ? 0.85 : 0.75;
    return 1 / (1 + Math.exp(-9 * ((level + 10) / (proto.level + 10) - c)));
  },

  // 同位面練功點：先沿路走（算步數），不足再看整個位面（經傳送前往）。
  pureHuntSpots(p, limit = 6) {
    const w = this.world;
    const start = p.room();
    if (!start) return [];
    const L = w.d.leveling.levelOf(p);
    const plane = String(start.zone || '').match(/^w-(renjie|lingjie|xianjie)-/)?.[1]
      || w.d.quest?.planeOf?.(p) || 'lingjie';
    const fits = (proto) => {
      if (!this.pureTrainable(proto) || proto.level < L - 9) return 0;
      const win = this.levelWin(L, proto);
      return win >= 0.45 ? win : 0;
    };
    const spots = new Map();
    const consider = (room, dist) => {
      if (room.has('city') || room.has('safe')) return;
      for (const s of room.spawns || []) {
        const proto = w.protos.get(s.id);
        const win = proto && fits(proto);
        if (!win) continue;
        const prev = spots.get(proto.id);
        if (prev && (prev.live || !room.livings().some((l) => l.protoId === proto.id && !l.ghost))) continue;
        const agg = (proto.flags || []).includes('aggressive');
        const live = room.livings().some((l) => l.protoId === proto.id && !l.ghost);
        spots.set(proto.id, { room, dist, proto, live, n: s.max || 1, agg, win, elite: (proto.flags || []).includes('elite') });
      }
    };
    const seen = new Map([[start.id, 0]]);
    const queue = [start.id];
    while (queue.length && seen.size < 4000) {
      const id = queue.shift();
      consider(w.room(id), seen.get(id));
      for (const to of Object.values(w.room(id).exits || {})) {
        if (seen.has(to) || !w.room(to)) continue;
        seen.set(to, seen.get(id) + 1);
        queue.push(to);
      }
    }
    if (spots.size < limit) {
      for (const room of w.rooms.values()) if (room.zone.startsWith(`w-${plane}-`) && !seen.has(room.id)) consider(room, null);
    }
    // 剛被打光的地點往後排，免得帶路過去卻撲空。
    const score = (x) => Math.abs(x.proto.level - L) * 2 + (x.dist ?? 60) * 0.5 + (1 - x.win) * 40 + (x.agg ? 15 : 0) + (x.live ? 0 : 30);
    return [...spots.values()].sort((a, b) => score(a) - score(b)).slice(0, limit);
  },

  pureHunt(p) {
    const w = this.world;
    const L = w.d.leveling.levelOf(p);
    const list = this.pureHuntSpots(p);
    if (!list.length) return p.tell(`這一帶沒有適合 L${L} 練功的對手。\n${this.worldHint(p)}`);
    const rows = list.map((x) => {
      const where = x.dist === null ? `跨區・${w.zones.get(x.room.zone)?.name || ''}` : x.dist ? `${x.dist} 步` : '就在這裡';
      const tag = x.agg ? '{YEL}主動攻擊{NOR}' : '不主動攻擊';
      const go = x.dist === 0 ? '' : `　${link(`travel ${x.room.id}`, '［前往］', 'cmd')}`;
      return `  Lv${String(x.proto.level).padEnd(4)}${x.proto.name}${x.elite ? '（菁英）' : ''}　${tag}　勝算約 ${Math.round(Math.min(0.99, x.win) * 10)} 成\n        ${x.room.name}（${where}）${go}`;
    });
    p.tell(`{HIC}◎ 適合你練功的對手（L${L}）◎{NOR}\n${rows.join('\n')}\n同級擊殺累積修為；低 10 級以上不給修為。travel 練功 直接走到第一個。\n`);
  },

  huntSpots(p, limit = 6) {
    const w = this.world;
    if (w.pureLingjie) return this.pureHuntSpots(p, limit);
    const nav = w.d.nav;
    const start = p.room();
    if (!start) return [];
    const power = w.d.skills.power(p);
    const planet = nav.planet(start.id);
    const spots = [];
    const seen = new Map([[start.id, 0]]);
    const queue = [start.id];
    while (queue.length && seen.size < 4000) {
      const id = queue.shift();
      const room = w.room(id);
      if (!room.has('city')) {
        for (const s of room.spawns || []) {
          const proto = w.protos.get(s.id);
          if (!this.trainable(proto)) continue;
          const agg = (proto.flags || []).includes('aggressive');
          const n = s.max + (agg ? 0 : w.extraSpawn(s.id, w.zones.get(room.zone)));
          const win = this.protoWin(p, proto) - (agg ? 0.12 * (n - 1) : 0);
          if (win < 0.55 || proto.level < power - 12) continue;
          spots.push({ room, dist: seen.get(id), proto, n, agg, win, elite: (proto.flags || []).includes('elite') });
        }
      }
      for (const to of Object.values(room.exits || {})) {
        if (seen.has(to)) continue;
        const r = w.room(to);
        if (!r || nav.planet(to) !== planet || !nav.canEnter(p, r)) continue;
        seen.set(to, seen.get(id) + 1);
        queue.push(to);
      }
    }
    // 不主動攻擊的優先，再挑等級最貼近、最近的；同一種怪只列最近的一處
    const score = (x) => (x.agg ? 40 : 0) + (x.elite ? 20 : 0) + Math.abs(x.proto.level - (power - 2)) * 2 + x.dist * 0.5;
    spots.sort((a, b) => score(a) - score(b));
    const out = [];
    const used = new Set();
    for (const x of spots) {
      if (used.has(x.proto.id)) continue;
      used.add(x.proto.id);
      out.push(x);
      if (out.length >= limit) break;
    }
    return out;
  },

  // 等級範圍涵蓋這個等級的異界（建議等級的下限不高於你、上限不低於你）
  worldsFor(power) {
    return this.world.d.nav.worlds().filter((x) => {
      const [lo, hi] = String(x.levels || '').split(/[–-]/).map(Number);
      return lo && hi && power >= lo - 3 && power <= hi;
    });
  },

  // 怎麼跨到異界：在星團就教你走星門，在異界就教你回去
  worldHint(p) {
    const w = this.world;
    if (w.pureLingjie) {
      const room = p.room?.();
      const board = w.d.ui?.worldOf?.(room?.zone) || '靈界';
      const portal = room?.portals?.length ? `此處傳送陣可往：${room.portals.map((po) => w.room(po.to)?.name || po.name || po.to).join('、')}；` : '';
      return `你目前在「${board}」。${portal}跨板塊可走到傳送陣使用 portal〈目的地〉；也可直接 travel〈地標或師門〉自動尋路，sect 查師門與師父位置。\n`;
    }
    const power = w.d.skills.power(p);
    const inWorld = w.d.nav.planet(p.room().id).startsWith('world:');
    const fit = this.worldsFor(power);
    const names = fit.map((x) => `${x.name}（${x.levels}，portal ${x.key}）`).join('、');
    let o = fit.length ? `適合你等級的異界：${names}。\n` : '';
    o += inWorld
      ? '換世界：回到這個異界的入口輸入 portal home 回萬界星門，再 portal 〈代號〉 到別的異界（portal 不加代號會列出全部）。\n'
      : '怎麼去異界：travel 萬界星門（王都中央廣場往下），在那裡輸入 portal 〈代號〉；要回來時到異界入口輸入 portal home。\n';
    return o;
  },

  hunt(p) {
    const w = this.world;
    if (w.pureLingjie) return this.pureHunt(p);
    const power = w.d.skills.power(p);
    const list = this.huntSpots(p);
    if (!list.length) {
      return p.tell(`這一帶沒有適合你（等級 ${power}）練功的對手。\n${this.worldHint(p)}`);
    }
    const rows = list.map((x) => {
      const where = x.dist ? `${x.dist} 步` : '就在這裡';
      const tag = x.agg ? `{YEL}主動攻擊${x.n > 1 ? `、一次 ${x.n} 隻` : ''}{NOR}` : `不主動攻擊${x.n > 1 ? `、${x.n} 隻` : ''}`;
      return `  Lv${String(x.proto.level).padEnd(4)}${x.proto.name}${x.elite ? '（菁英）' : ''}　${tag}　勝算約 ${Math.round(Math.min(0.99, x.win) * 10)} 成\n        ${x.room.name}（${where}${x.dist ? `，travel ${x.room.id}` : ''}）`;
    });
    p.tell(`{HIC}◎ 附近適合練功的對手（你的等級 ${power}）◎{NOR}\n${rows.join('\n')}\n輸入 travel 練功 直接走到最適合的地方；比你低 12 級以上的經驗太少，不列。\n{CYN}${this.worldHint(p)}{NOR}`);
  },

  // ---------- 情報：這個世界哪裡拿得到武器、防具、武功秘笈 ----------
  // 突破境界的材料與強化用的彗星碎晶
  materialKind(proto) {
    if (!proto || proto.kind === 'npc') return null;
    if (proto.pill?.effect === 'realm' || proto.id === 'common/comet-crystal' || proto.id === 'common/lingxi-crystal') return 'material';
    return null;
  },

  gearKind(proto) {
    if (!proto || proto.kind === 'npc' || proto.kind === 'room') return null;
    if (proto.weapon || proto.type === 'weapon') return 'weapon';
    if (proto.armor || proto.type === 'armor') return 'armor';
    if (proto.book || proto.type === 'book') return 'book';
    return null;
  },

  // 依星球（或異界）建一次索引：{ planet: [{ item, kind, how, who, chance, room, level }] }
  petKind(it) {
    return it && (it.type === 'petgear' || it.type === 'petsupply') ? 'pet' : null;
  },

  intelIndex() {
    if (this._intel) return this._intel;
    const w = this.world;
    const nav = w.d.nav;
    const out = new Map();
    const add = (roomId, e) => {
      if (!roomId) return;
      const key = nav.planet(roomId);
      if (!out.has(key)) out.set(key, []);
      out.get(key).push({ ...e, room: roomId });
    };
    // 怪物與人物：掉落、隨身帶的（一定掉）、穿戴的（四分之一機率）
    for (const npc of w.protos.values()) {
      if (npc.kind !== 'npc' || w.d.combat.isProtected(npc)) continue;
      const roomId = nav.spawnRoomOf(npc.id);
      if (!roomId) continue;
      const rank = (npc.flags || []).includes('boss') ? '首領' : (npc.flags || []).includes('elite') ? '菁英' : '';
      const who = `${npc.name}（Lv${npc.level || '?'}${rank ? `・${rank}` : ''}）`;
      const ref = (r) => w.protos.get(w.resolveId(npc.zone, r));
      for (const d of npc.drops || []) {
        const it = ref(d.item);
        const kind = this.gearKind(it) || this.materialKind(it) || this.petKind(it);
        if (kind) add(roomId, { item: it, kind, how: 'drop', who, chance: Math.min(1, (d.chance ?? 1) * (rank ? 1 : 1.5)), level: npc.level || 0 });
      }
      for (const c of npc.carry || []) {
        const it = ref(c);
        const kind = this.gearKind(it) || this.materialKind(it);
        if (kind) add(roomId, { item: it, kind, how: 'carry', who, chance: 1, level: npc.level || 0 });
      }
      for (const g of [npc.weapon, ...(npc.wear || [])].filter(Boolean)) {
        const it = ref(g);
        const kind = this.gearKind(it);
        if (kind && !String(g).startsWith('common/')) add(roomId, { item: it, kind, how: 'gear', who, chance: 0.25, level: npc.level || 0 });
      }
      for (const r of npc.shop?.sells || []) {
        const it = ref(r);
        const kind = this.gearKind(it) || this.materialKind(it);
        if (kind) add(roomId, { item: it, kind, how: 'shop', who: npc.name, chance: 1, level: 0 });
      }
    }
    // S-05：化形素材產地
    for (const room of w.rooms.values()) {
      const it = room.gatherItem ? w.protos.get(room.gatherItem) : null;
      if (it) add(room.id, { item: it, kind: this.petKind(it) || 'material', how: 'gather', who: room.name, chance: 1, level: 0 });
    }
    // 地上撿得到的
    for (const room of w.rooms.values()) {
      for (const sp of room.spawns || []) {
        if (sp.kind !== 'item') continue;
        const it = w.protos.get(sp.id);
        const kind = this.gearKind(it);
        if (kind) add(room.id, { item: it, kind, how: 'ground', who: '', chance: 1, level: 0 });
      }
    }
    // 劇情獎勵
    for (const line of w.d.story?.lines?.values() || []) {
      const roomId = nav.spawnRoomOf(line.giver) || w.zones.get(line.zone)?.rooms[0]?.id;
      line.steps.forEach((st, i) => {
        for (const id of st.reward?.items || []) {
          const it = w.protos.get(id);
          const kind = this.gearKind(it);
          if (kind) add(roomId, { item: it, kind, how: 'story', who: `劇情「${line.title}」第 ${i + 1} 步「${st.title}」`, start: w.d.story.startHint(line), chance: 1, level: 0 });
        }
      });
    }
    this._intel = out;
    return out;
  },

  intel(p, arg = '') {
    const w = this.world;
    const nav = w.d.nav;
    const planet = nav.planet(p.room().id);
    const all = this.intelIndex().get(planet) || [];
    const KIND_NAME = { weapon: '武器', armor: '防具', book: '武功秘笈與書', material: w.pureLingjie ? '突破材料與靈汐晶' : '突破材料與彗星碎晶', pet: '靈寵用品' };
    const want = /武器|兵器|weapon/i.test(arg) ? 'weapon' : /防具|護甲|armor/i.test(arg) ? 'armor' : /秘笈|祕笈|書|book/i.test(arg) ? 'book' : /材料|突破|碎晶|material/i.test(arg) ? 'material' : null;
    const word = want ? '' : arg.trim();
    let list = all.filter((e) => (!want || e.kind === want) && (!word || e.item.name.includes(word) || e.who.includes(word)));
    if (!list.length) return p.tell(word ? `這個世界沒有聽說過「${word}」的消息。\n` : '這個世界沒有什麼特別的武器、防具或秘笈的消息。\n');
    const HOW = { drop: '身上可能掉落', carry: '身上帶著（打倒就拿得到）', gear: '穿戴著（打倒有機會掉）', ground: '地上就撿得到', shop: '有賣', story: '的獎勵', gather: '可採集' };
    const line = (e) => {
      const room = w.room(e.room);
      const odds = e.how === 'drop' || e.how === 'gear' ? `約 ${Math.max(1, Math.round(e.chance * 100))}%` : '';
      const src = e.how === 'gather' ? `在「${room.name}」採集（gather）`
        : e.how === 'ground' ? `「${room.name}」${HOW.ground}`
        : e.how === 'shop' ? `「${room.name}」的${e.who}${HOW.shop}`
          : e.how === 'story' ? `完成${e.who}${HOW.story}——${e.start}`
            : `${e.who}${HOW[e.how]}${odds ? `，${odds}` : ''}——在「${room.name}」`;
      return `  ${e.item.name}：${src}`;
    };
    const order = { story: 0, gather: 1, carry: 1, drop: 2, gear: 3, ground: 4, shop: 5 };
    const whereName = w.pureLingjie ? (w.d.ui?.worldOf?.(p.room()?.zone) || '靈界') : (nav.planetName ? nav.planetName(planet) : '這一帶');
    let o = `{HIC}◎ 情報：${whereName}哪裡拿得到裝備與秘笈 ◎{NOR}\n`;
    for (const kind of ['weapon', 'armor', 'book', 'material', 'pet']) {
      const rows = list.filter((e) => e.kind === kind).sort((a, b) => order[a.how] - order[b.how] || b.level - a.level);
      if (!rows.length) continue;
      const seen = new Set();
      const uniq = rows.filter((e) => { const k = `${e.item.id}|${e.how}|${e.room}`; if (seen.has(k)) return false; seen.add(k); return true; });
      const shown = want || word ? uniq : uniq.slice(0, 10);
      o += `{HIY}${KIND_NAME[kind]}{NOR}（${uniq.length}）\n${shown.map(line).join('\n')}\n`;
      if (shown.length < uniq.length) o += `  ……還有 ${uniq.length - shown.length} 樣，用 intel ${KIND_NAME[kind].slice(0, 2)} 看全部。\n`;
    }
    o += '想去哪裡就 travel 那個地方的名字；打聽人物的消息用 ask 〈人物〉 about 〈話題〉。\n';
    p.tell(o);
  },

  supply(p) {
    const rows = [];
    for (const [kind, label] of [['inn', '休息（rest）'], ['food', '買食物飲水（list／buy）'], ['water', '裝水（fill）'], ['work', '打工（work）']]) {
      const n = this.nearest(p, kind);
      const key = { inn: '旅店', food: '補給', water: '水源', work: '打工' }[kind];
      rows.push(n ? `  ${label}：${n.room.name}（${n.dist ? `${n.dist} 步，travel ${key}` : '就在這裡'}）` : `  ${label}：這一帶沒有`);
    }
    p.tell(`{HIC}◎ 附近的補給 ◎{NOR}\n${rows.join('\n')}\n休息一次會把氣血、精神、內力補滿，順便吃飽喝足；實力 20 以下免費。\n`);
  },

  // ---------- 攻略 ----------
  STAGES: [
    { max: 12, title: '新手：星墜村', lines: [
      '跟著主線走（quest；travel quest 自動帶路）：先找村長、再去墜落地點打晶化野獸。',
      '到練武場 learn trainer sword 5（或 blade、unarmed），把基本功學到 10 級左右；fight 教頭可以切磋練功。',
      '缺錢就到麥田、農舍或雜貨鋪 work 打工；累了回診所 rest（新手免費）。',
      '村東林間、後山坡的野豬，麥田的母雞都能打；打完 loot，獸皮可以拿去雜貨鋪 sell 換錢。',
      '不知道去哪練功就輸入 hunt（練功），會列出附近適合你等級的怪物；travel 練功 直接走過去。',
    ] },
    { max: 25, title: '拜師與王都', lines: [
      '主線會帶你去格利斯王都，把晶片交給法提瑪大師，接著拜師（騎士團、魔導院在王都，太一宗、流雲門在西山；各異界也都有當地門派，help family 看一覽）。',
      '拜師後 learn 門派武功並 enable 激發，跟師父 ask 任務 接師門任務。',
      '練功地點：星隱山（王都西門往西）、沉星林（星墜村後山坡往北）。',
      '王都的流星酒館可以休息、接懸賞，西市集與機庫可以打工。',
    ] },
    { max: 45, title: '荒野、遺跡與第一個異界', lines: [
      '主線往北境荒野與古代遺跡，取回星核；記得先 dazuo 打坐，把內力上限練到 100 再 breakthrough 突破練氣。',
      '可以開始走萬界星門（王都中央廣場往下）的異界：東方故事（15–45）。',
      '荒野的盜賊前哨要搭 MH 打，先到王都機庫借練習機（ask 機庫長 about 借機）。',
    ] },
    { max: 80, title: '異界歷練', lines: [
      '主線第二章會帶你走遍異界；next 會依實力推薦還沒走過的劇情。',
      '適合的異界：異想世界、再戰江湖、俠客古道、風雲城、坦格拉美亞。',
      '築基要準備突破材料（築基丹），遺跡、荒野的敵人與首領會掉；彗星碎晶可以強化裝備。',
    ] },
    { max: 130, title: '高手之路', lines: [
      '失落的國度、金庸修真錄、苦境武林都在這個區間；俠客古道與再戰江湖的第二、三條劇情也在這裡。',
      '金丹以上要過雷劫與心魔試煉；試煉塔可以檢驗實力。',
      '主線第二章最後在星門深處面對彗星之影，可以組隊。',
    ] },
    { max: 999, title: '巔峰', lines: [
      '苦境武林的魔劫與三劫、試煉塔頂層、元嬰與化神的天劫。',
      '跟各界的正道高人切磋（help spar），把武功練到極致。',
    ] },
  ],

  // U-03／U-13：此刻只該做的一件事（攻略第一行與開局提示共用）。
  nextAction(p) {
    const w = this.world;
    const plane = String(p.room?.()?.zone || '').match(/^w-(renjie|lingjie|xianjie)-/)?.[1] || w.d.quest?.planeOf?.(p) || 'lingjie';
    const L = w.d.leveling.levelOf(p);
    const spot = this.pureHuntSpots(p, 1)[0];
    const train = (why) => (spot
      ? `${why}到「${spot.room.name}」打${spot.proto.name}練功：${link('travel 練功', 'travel 練功', 'cmd')}，再 ${link(`kill ${spot.proto.name}`, `kill ${spot.proto.name}`, 'cmd')}。`
      : `${why}輸入 hunt 找適合的對手練功。`);
    const run = (cmd) => link(cmd, cmd, 'cmd');
    const goThen = (room, cmd) => (p.room()?.id === room.id ? `${run(cmd)}` : `${run(`travel ${room.name}`)}，再 ${run(cmd)}`);
    if (p.ghost) {
      const dir = Object.keys(p.room()?.exits || {})[0];
      return `你還是魂魄，走一步就能還陽：${run(dir || 'look')}。`;
    }
    const supply = this.supplyStep(p, goThen, run);
    if (supply) return supply;
    // 鎖頂了就先破境（衝關失敗的調息期間先去做別的）。
    const bt = w.d.cultivate?.breakthroughStatus?.(p);
    const resting = (Number(p.breakthroughRest) || 0) > Date.now();
    if (bt?.atCap && bt.next && !resting) {
      const lack = bt.checks.find((c) => !c.ok);
      if (!lack) return `輸入 ${run('breakthrough')} 突破到${bt.next.name}。`;
      if (lack.key === 'hp') {
        const inn = this.nearest(p, 'inn');
        return inn ? `突破前先把氣血養滿：${goThen(inn.room, 'rest')}。` : `突破前先把氣血養滿（原地稍候即可回復），再 ${run('breakthrough')}。`;
      }
      const hall = lack.key === 'root' && w.room(plane === 'renjie' ? 'w-renjie-jingzhou/tainan-market' : 'w-lingjie-mortal/clan-root-hall');
      if (hall) return `突破${bt.next.name}前先測靈根：${goThen(hall, 'linggen test yes')}，再 ${run('linggen pick 1')}（三枚任選）。`;
      return `突破${bt.next.name}前還差一件事——${lack.text}。`;
    }
    // 新手：先拜師、再學第一門功夫（練出絕招）。
    if (L >= 3 && L < 30) {
      const step = this.firstLessons(p, L, goThen, run);
      if (step) return step;
    }
    // 人界主線首領比自己高太多：先練功，不要直接送命。
    if (plane === 'renjie') {
      const chapter = RENJIE_MAINLINE.find((ch) => !(p.quests.renjieDone || []).includes(ch.id));
      const need = Math.max(0, ...(chapter?.kills || []).map((id) => w.protos.get(id)?.level || 0));
      if (chapter && need > L + 5) return train(`主線首領 L${need}，你目前 L${L}，先`);
      // 夠強了：人在首領房就開打，否則直接帶路。
      const boss = p.room()?.livings().find((l) => (chapter?.kills || []).includes(l.protoId) && !l.ghost);
      if (boss) return `擊敗主線首領：${run(`kill ${boss.name}`)}。`;
    }
    const tip = (w.d.guide.next(p) || [])[0];
    if (!tip) return train('');
    const text = tip.replace(/^[①②③④]\s*/, '');
    return /\{LINK=/.test(text) ? text : `${text.replace(/（quest[^）]*）$/, '')}：${run('travel quest')}。`;
  },

  // 餓了渴了先處理，否則氣血回不來。
  supplyStep(p, goThen, run) {
    const w = this.world;
    for (const [key, max, flag, verb, label, kind] of [['food', 'maxFood', 'food', 'eat', '食物', 'food'], ['water', 'maxWater', 'drink', 'drink', '飲水', 'water']]) {
      if ((Number(p[key]) || 0) >= (Number(p[max]) || 0) * 0.2) continue;
      const own = (p.inv || []).find((it) => it[flag]);
      if (own) return `${label}快見底了：${run(`${verb} ${own.name}`)}。`;
      const spot = this.nearest(p, kind);
      if (!spot) continue;
      let item = null;
      for (const seller of spot.room.livings()) {
        const id = (seller.shop?.sells || []).map((ref) => w.resolveId(seller.proto.zone, ref)).find((x) => w.protos.get(x)?.[flag]);
        if (id) { item = w.protos.get(id); break; }
      }
      if (item) return `${label}快見底了：${goThen(spot.room, `buy ${item.name}`)}，然後 ${run(`${verb} ${item.name}`)}。`;
      return `${label}快見底了：${goThen(spot.room, 'fill')}。`;
    }
    return null;
  },

  // U-09：快捷列依位面、等級與本房對象產生。hide 是目前用不到的固定按鈕，add 是本房可做的事。
  quickContext(p, room) {
    const w = this.world;
    const L = w.d.leveling.levelOf(p);
    const hide = [];
    const need = [['flame', 459], ['fabao', 20], ['guide jingzhe', 666], ['blood list', 666], ['guide wash', 1111], ['guide maliang', 1688]];
    for (const [cmd, min] of need) if (L < min) hide.push(cmd);
    if (!(p.fanren?.slots || []).some((s) => s?.unit === 'quhun')) hide.push('quhun');
    // 「南宮婉・虛天」只在虛天殿與顛鳳秘殿那兩章出現。
    const chapter = RENJIE_MAINLINE.findIndex((ch) => !(p.quests.renjieDone || []).includes(ch.id));
    if (chapter !== 2 && chapter !== 3) hide.push('quest');
    if (!(p.inv || []).some((it) => String(it.protoId || '').endsWith('wuchang-mask'))) hide.push('mask');
    const add = [];
    const living = room.livings().filter((l) => !l.isPlayer && !l.ghost);
    const foe = living.find((l) => this.pureTrainable(l.proto) && l.proto.level <= L + 5);
    if (foe) add.push({ label: `打${foe.name}`, cmd: `kill ${foe.name}` });
    else if (!room.has('city')) add.push({ label: '找練功', cmd: 'hunt' });
    const master = living.find((l) => l.master);
    if (master) add.push({ label: `請教${master.name}`, cmd: `skills ${master.name}` });
    if (living.some((l) => l.shop)) add.push({ label: '商品', cmd: 'list' });
    if (this.canRestHere(room)) add.push({ label: '休息', cmd: 'rest' });
    if (this.jobAt(room)) add.push({ label: '打工', cmd: 'work' });
    add.unshift(...this.caveChips(p, room, living));
    if (room.has('water')) add.push({ label: '裝水', cmd: 'fill' });
    return { hide, add: add.slice(0, 5) };
  },

  // 洞府相關的快捷鈕；tab 表示打開右側分頁，不直接送指令（開闢要花靈石，先讓玩家看清楚）。
  caveChips(p, room, living) {
    const C = this.world.d.cave;
    const data = C?.ensureData?.(p);
    if (!C || !data) return [];
    const cur = C.currentCave(p);
    if (cur) {
      const vault = cur.storehouse?.items?.length || cur.storehouse?.gold;
      return [{ label: '打坐', cmd: 'dazuo auto' }, vault ? { label: '領取倉庫', cmd: `cave claim ${cur.id}` } : null, { label: '出洞', cmd: 'cave leave' }].filter(Boolean);
    }
    if ((room.canonInner || room.ruinInner) && !living.some((l) => l.canonCaveHost || l.canonGuard || l.ruinGuard)) return [{ label: '開啟藏寶陣', cmd: 'cave loot' }];
    const atCave = data.list.find((x) => x.anchorRoomId === room.id);
    if (atCave) return [{ label: '進洞府', cmd: `cave return ${atCave.id}` }];
    if (this.world.d.leveling.levelOf(p) >= CAVE_OPEN_LEVEL && C.canEstablishHere(p, room).ok) {
      const realm = realmOfRoom(room);
      if (data.list.filter((x) => x.realm === realm).length < MAX_CAVES_PER_REALM) return [{ label: '此地可開闢洞府', tab: 'cave' }];
    }
    return [];
  },

  firstLessons(p, L, goThen, run) {
    const w = this.world;
    const sects = p.sectList?.() || [];
    if (!sects.length) {
      // 五步內、現在就收得了你的入門師父。
      const seen = new Map([[p.room().id, 0]]);
      const queue = [p.room().id];
      while (queue.length) {
        const id = queue.shift();
        const room = w.room(id);
        const master = room.livings().find((l) => l.master && l.proto?.master?.rank !== 2 && (Number(l.proto?.master?.minLevel) || 0) <= L && !l.ghost);
        if (master) return `拜師學功夫：${goThen(room, `bai ${master.name}`)}。`;
        if (seen.get(id) >= 5) continue;
        for (const to of Object.values(room.exits || {})) if (w.room(to) && !seen.has(to)) { seen.set(to, seen.get(id) + 1); queue.push(to); }
      }
      return null;
    }
    const masterId = sects[0].master || p.master;
    const proto = masterId && w.protos.get(masterId);
    const roomId = masterId && w.d.nav.spawnRoomOf(masterId);
    if (!proto || !roomId) return null;
    const special = Object.keys(proto.master?.teaches || {}).filter((id) => !w.d.skills.name(id).startsWith('基本'));
    if (!special.length || special.some((id) => (p.skills?.[id] || 0) > 0) || (p.pot || 0) < 1) return null;
    return `向${proto.name}學第一招：${goThen(w.room(roomId), `learn ${proto.name} ${w.d.skills.name(special[0])}`)}。`;
  },

  // U-03：攻略依目前位面與進度；第一行就是此刻能做的事。
  pureGuide(p) {
    const w = this.world;
    const plane = String(p.room?.()?.zone || '').match(/^w-(renjie|lingjie|xianjie)-/)?.[1] || w.d.quest?.planeOf?.(p) || 'lingjie';
    const L = w.d.leveling.levelOf(p);
    const stages = plane === 'renjie' ? RENJIE_STAGES : plane === 'xianjie' ? XIANJIE_STAGES : LINGJIE_STAGES;
    const stage = stages.find((s) => L <= s.max) || stages[stages.length - 1];
    const idx = stages.indexOf(stage);
    const planeName = { renjie: '人界', lingjie: '靈界', xianjie: '仙界' }[plane];
    const tips = (w.d.guide.next(p) || []).filter((t) => !/^主線「/.test(t)).map((t) => t.replace(/^[①②③④]\s*/, ''));
    const spot = this.huntSpots(p, 1)[0];
    const todo = this.nextAction(p);
    const main = (w.d.guide.next(p) || []).find((t) => t.startsWith('①'))?.replace(/^①\s*/, '');
    if (main && main !== todo) tips.unshift(main);
    else if (tips[0] === todo) tips.shift();
    let out = `{HIC}◎ ${planeName}攻略｜現在就做：{NOR}${todo}\n`;
    out += `你的境界約 L${L}（${w.d.fanren?.stageOf?.(p) || ''}），目前在「${stage.title}」階段（${idx + 1}/${stages.length}）。\n`;
    out += stage.lines.map((l) => `  ・${l}`).join('\n') + '\n';
    if (tips.length) out += `{HIG}其他建議：{NOR}\n${tips.map((t) => `  ・${t}`).join('\n')}\n`;
    const inn = this.nearest(p, 'inn');
    const food = this.nearest(p, 'food');
    out += `{CYN}補給：{NOR}休息 ${inn ? `${inn.room.name}（${inn.dist} 步）` : '附近沒有'}　食物 ${food ? `${food.room.name}（${food.dist} 步）` : '附近沒有'}　（supply 看完整清單）\n`;
    out += `{CYN}練功：{NOR}${spot ? `Lv${spot.proto.level} ${spot.proto.name}，${spot.room.name}${spot.dist === null ? '（跨區）' : `（${spot.dist} 步）`}　${link('travel 練功', '［前往］', 'cmd')}` : '附近沒有適合的對手'}\n`;
    const next = stages[idx + 1];
    if (next) out += `下一階段：${next.title}（L${stage.max + 1} 起）。\n`;
    p.tell(out);
  },

  guide(p) {
    const w = this.world;
    const pure = !!w.pureLingjie;
    if (pure) return this.pureGuide(p);
    const power = w.d.skills.power(p);
    const stage = this.STAGES.find((s) => power <= s.max) || this.STAGES[this.STAGES.length - 1];
    const idx = this.STAGES.indexOf(stage);
    const q = pure ? null : (w.legacyQuestData?.MAIN || [])[p.quests.main.step];
    const realm = pure ? (w.d.fanren?.stageOf?.(p) || '') : (REALMS[p.realm]?.name || '');
    let out = pure
      ? `{HIC}◎ 靈界攻略 ◎{NOR}　你的境界約 L${power}（${realm}），目前在「${stage.title}」階段（${idx + 1}/${this.STAGES.length}）。\n`
      : `{HIC}◎ 攻略 ◎{NOR}　你的實力約 ${power}（${realm}），目前在「${stage.title}」階段（${idx + 1}/${this.STAGES.length}）。\n`;
    out += stage.lines.map((l) => `  ・${l}`).join('\n') + '\n';
    if (q) out += `{HIY}主線：${q.title}{NOR}——${q.desc}\n`;
    const tips = w.d.guide.next(p).filter((t) => !/^主線「/.test(t));
    if (tips.length) out += `{HIG}現在建議：{NOR}\n${tips.map((t) => `  ・${t}`).join('\n')}\n`;
    const inn = this.nearest(p, 'inn');
    const food = this.nearest(p, 'food');
    out += `{CYN}補給：{NOR}休息 ${inn ? `${inn.room.name}（${inn.dist} 步）` : '附近沒有'}　食物 ${food ? `${food.room.name}（${food.dist} 步）` : '附近沒有'}　（supply 看完整清單）\n`;
    const spot = this.huntSpots(p, 1)[0];
    out += `{CYN}練功：{NOR}${spot ? `Lv${spot.proto.level} ${spot.proto.name}，${spot.room.name}（${spot.dist} 步）` : '附近沒有適合的對手'}　（hunt 看完整清單，travel 練功 直接過去）\n`;
    if (power >= 12) out += this.worldHint(p);
    const next = this.STAGES[idx + 1];
    if (next) out += `下一階段：${next.title}（實力約 ${stage.max} 以上）。\n`;
    out += '危險的地方會用紅色標出；自動導航會繞開，非經過不可時會先提醒你。\n';
    p.tell(out);
  },
};
