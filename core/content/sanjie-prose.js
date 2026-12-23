// M-04：房間描述去模板化。手寫版（room-prose.js）優先；其餘原本靠「房名＋整區總覽」拼出的房間，
// 改由房名類型、位面感官句、鄰房方位組合，並移除開發用語與「地勢／傳聞」模板物件。
import { ROOM_PROSE } from './room-prose.js';
import { strip } from '../text.js';

const PLANE = /^w-(renjie|lingjie|xianjie)-/;
export const DEV_WORDS = /2D|羅盤|\+[XY]|開局起點|真實地理|座標|板塊|緩衝|拉開 ?\d|L\d{2,4}|mortal_thin|spirit_rich|實體房|占位|佔位/;
const DIR_NAME = { north: '北', south: '南', east: '東', west: '西', northeast: '東北', northwest: '西北', southeast: '東南', southwest: '西南', up: '上方', down: '下方', enter: '裡面', out: '外面' };

const KINDS = [
  [/山門|宮門|城門|關$|關隘|谷口|入口|大門/, ['門額高懸，出入的人在此放慢腳步', '兩扇厚門半開半掩，門檻被靴底磨出弧度', '守門石獸蹲踞兩側，爪下積著香灰'], '門柱刻痕'],
  [/殿|堂|祠|廳|宮$/, ['梁柱高闊，腳步聲在頂上打個轉才落下', '殿中燈火長明，案上器物擺得一絲不苟', '高階之上垂著舊幔，蒲團排成數行'], '壁上題記'],
  [/坊市|市集|集市|街|市$|鋪|樓$/, ['攤位挨著攤位，討價還價聲此起彼落', '招幌在風裡翻動，往來的人各懷心事', '櫃台與貨架擠得緊，夥計忙得腳不沾地'], '告示木板'],
  [/谷|淵|壑|峽/, ['兩壁收攏，天光只漏下窄窄一條', '谷底常年不見日頭，苔痕爬滿石面', '地勢一路下沉，回聲比人先到'], '崖壁刻字'],
  [/洞|窟|穴|礦|地道|密道/, ['洞壁濕滑，火光照不到盡頭', '低矮的岩頂不時滴水，需彎腰前行', '洞中岔口眾多，地上有人留下炭記'], '炭筆記號'],
  [/林|竹|園|圃|田/, ['枝葉交疊，光影隨風晃成一片', '草木長得恣意，小徑時隱時現', '畦壟與樹影相間，蟲聲不歇'], '繫繩老樹'],
  [/峰|崖|嶺|山|坡|台$|臺$/, ['立足處三面臨空，雲氣從腳邊流過', '石階一路攀高，回望只見層疊山脊', '高處無遮無攔，衣袍被吹得緊貼身上'], '登高石碑'],
  [/陣|壇|台|臺|碑|塔/, ['石面陣紋縱橫，有些溝槽仍泛著微光', '古舊石座居中而立，四周散落殘香', '層層石基壘起，接縫處嵌著黯淡靈石'], '殘舊陣紋'],
  [/河|湖|泉|海|溪|渡|灘|池|港|岸/, ['水光映得四下明滅，濕氣撲在臉上', '波聲一陣緊似一陣，岸石被沖得圓潤', '水面浮著薄霧，對岸輪廓若有若無'], '水邊繫樁'],
  [/院|閣|居|舍|營|館|棧|室|府/, ['院牆不高，裡頭收拾得有條不紊', '廊下掛著舊燈籠，木地板踩上去輕響', '屋舍錯落，窗紙後人影晃動'], '廊下木牌'],
  [/道|路|原|野|荒|坪|場/, ['路面被往來足跡踩得板實，塵土貼著靴面', '視野開闊，遠近景物一覽無遺', '地上車轍深淺交錯，不知通向幾處'], '道旁界石'],
];
const FALLBACK = [['此地清幽，少有人久留', '四下布置簡樸，卻處處有人用過的痕跡', '氣氛沉靜，連說話都不自覺壓低'], '舊日刻記'];

const SENSES = {
  renjie: ['風裡帶著泥土與草葉的氣味', '遠處隱約傳來幾聲犬吠', '空氣乾爽，日頭曬得石面發燙', '一股淡淡的藥香不知從何飄來', '陰涼處透著潮氣，指尖摸牆能沾上水珠', '炊煙味混著松脂香', '蟲鳴忽起忽歇', '腳下碎石咯吱作響', '寒意順著衣領往裡鑽', '鐵器敲擊聲斷斷續續', '鼻端是陳年木料的氣味', '偶有鴉啼劃破寂靜'],
  lingjie: ['靈氣濃得吸一口便覺胸中清涼', '風中夾著妖獸留下的腥膻', '地脈隱隱震動，腳心發麻', '遠空不時掠過遁光的呼嘯', '靈霧沾衣，濕涼沁膚', '石縫裡滲出溫熱的氣流', '耳邊是陣法運轉的低鳴', '空氣裡有雷雨將至的焦味', '花香甜得有些發膩', '寒氣凝在眉睫之上', '蠻荒的獸吼自天邊滾來', '足下玉石觸感溫潤'],
  xianjie: ['仙靈氣沉甸甸壓在肩頭', '雲濤翻湧聲在腳下起伏', '一縷清磬聲不知從何處傳來', '法則波動讓髮梢微微浮起', '冰晶細屑打在面上微微刺痛', '空氣清冽得像剛化的雪水', '星輝灑落，肌膚泛起涼意', '遠處傳來仙禽長唳', '腳下雲石溫熱如玉', '海風鹹澀，夾著靈果甜香', '寂靜得能聽見自己氣血流動', '古銅鏽味在鼻端縈繞'],
};
const CLUES = [
  (d, n) => `往${d}可通${n}`,
  (d, n) => `${d}邊隱約望得見${n}`,
  (d, n) => `${n}的動靜自${d}面傳來`,
  (d, n) => `沿${d}側小徑便是${n}`,
  (d, n) => `${d}去不遠即${n}`,
];

const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
const pick = (list, seed, salt = 0) => list[(seed + salt) % list.length];

const PADS = [(o) => `${o}值得停下細看。`, (o) => `不少人都在${o}前停過步。`, (o) => `此地的${o}頗有來歷。`, (o) => `仔細看看${o}，或有所得。`];

// 原本的描述只嫌短時：保留原文，補一句感官與鄰房線索。
function extend(w, room, text) {
  const seed = hash(room.id);
  const senses = SENSES[room.zone.match(PLANE)[1]];
  const exits = Object.entries(room.exits || {}).map(([dir, to]) => [DIR_NAME[dir] || dir, w.room(to)?.name]).filter(([, n]) => n);
  let out = `${text}${senses[seed % senses.length]}。`;
  if (exits.length) {
    const [dir, n] = exits[seed % exits.length];
    out += `${pick(CLUES, seed, 2)(dir, n)}。`;
  }
  if (out.length < 60) out += `${senses[(seed + 5) % senses.length]}。`;
  return out;
}

function compose(w, room) {
  const seed = hash(room.id);
  const plane = room.zone.match(PLANE)[1];
  const name = String(strip(room.name)).replace(/^.*・/, '');
  const [, shapes, object] = KINDS.find(([re]) => re.test(name)) || [null, ...FALLBACK];
  const exits = Object.entries(room.exits || {})
    .map(([dir, to]) => [DIR_NAME[dir] || dir, w.room(to)?.name])
    .filter(([, n]) => n);
  const first = exits.length ? pick(exits, seed) : null;
  const second = exits.length > 1 ? exits[(seed + 1) % exits.length] : null;
  const senses = SENSES[plane];
  const a = (seed + 3) % senses.length;
  const b = (a + 1 + ((seed >>> 7) % (senses.length - 1))) % senses.length;
  let desc = `${pick(shapes, seed, 1)}。${senses[a]}，${senses[b]}。`;
  if (first) desc += `${pick(CLUES, seed, 2)(first[0], first[1])}${second && second[1] !== first[1] ? `，${pick(CLUES, seed, 4)(second[0], second[1])}` : ''}。`;
  const extra = [
    `${name}一帶向來少有閒人逗留。`,
    `來過${name}的人，多半記得這裡的氣味與聲響。`,
    `若在${name}久立，總覺得有什麼在暗處打量。`,
    `關於${name}的舊事，只剩零星幾句還有人提起。`,
  ];
  if (desc.length < 60) desc += pick(extra, seed, 2);
  if (desc.length < 60) desc += pick(extra, seed, 3);
  const detail = `${name}的${object}上依稀可辨${first ? `「${first[1]}」` : `「${name}」`}幾個字，${pick(['筆畫已被風雨磨淺', '旁邊添了幾道新劃痕', '下方有人以指力補過一筆', '落款模糊不清'], seed, 6)}。`;
  return { desc, object, detail };
}

export function applySanjieProse(w) {
  const seen = new Map();
  for (const room of w.rooms.values()) {
    if (!PLANE.test(room.zone || '')) continue;
    const key = `${room.zone}|${strip(room.desc || '').split(room.name).join('')}`;
    seen.set(key, (seen.get(key) || 0) + 1);
  }
  let written = 0;
  let composed = 0;
  for (const room of w.rooms.values()) {
    if (!PLANE.test(room.zone || '')) continue;
    const details = { ...(room.details || {}) };
    delete details['地勢'];
    delete details['傳聞'];
    for (const [k, v] of Object.entries(details)) if (DEV_WORDS.test(String(v))) delete details[k];
    // 「地勢」改寫成實際鄰房方位，取代原本的等級區間模板。
    const around = Object.entries(room.exits || {}).map(([dir, to]) => [DIR_NAME[dir] || dir, w.room(to)?.name]).filter(([, n]) => n);
    if (around.length) details['地勢'] = `${strip(room.name)}：${around.map(([d, n]) => `${d}面是${n}`).join('，')}。`;
    const hand = ROOM_PROSE[room.id];
    const old = strip(room.desc || '');
    const templated = DEV_WORDS.test(old) || old.includes('——') || /位於.+（L\d/.test(old) || old.length < 40
      || seen.get(`${room.zone}|${old.split(room.name).join('')}`) > 1;
    if (hand) {
      let desc = hand.desc;
      if (desc.length < 60) desc += pick(PADS, hash(room.id))(hand.object);
      room.desc = desc;
      details[hand.object] = hand.detail;
      written++;
    } else if (templated) {
      const made = compose(w, room);
      // 原描述點明所屬大陸的，保留地名（同名城與海域靠它區分）。
      const region = String(w.zones.get(room.zone)?.name || '').replace(/^.*靈界篇・/, '');
      room.desc = region && old.includes(region) && !room.name.includes(region) ? `${region}境內。${made.desc}` : made.desc;
      details[made.object] = made.detail;
      composed++;
    } else if (old.length < 60) {
      room.desc = extend(w, room, old);
    }
    // 每房至少兩個可細看的東西（方位之外再一件物件）。
    if (Object.keys(details).length < 2) {
      const made = compose(w, room);
      details[made.object] = made.detail;
    }
    room.details = details;
  }
  return { written, composed };
}

// D-04：名字不同卻共用同一段描述（或沒有描述）的人物，各自改寫成獨有描述。
const BEARING = [
  '眉目沉靜，說話前總要先停一停', '指節粗大，看得出是下過苦功的人', '腰間掛著磨舊的本門玉牌，走路帶風',
  '袖口沾著丹灰，身上有淡淡藥味', '目光銳利，打量人時毫不掩飾', '笑起來很和氣，手卻從不離開法器',
  '鬢角微白，語氣裡有閱歷沉澱出的耐心', '背著一只舊行囊，像是隨時要遠行',
];

export function applyNpcProse(w) {
  const groups = new Map();
  for (const p of w.protos.values()) {
    if (p.kind !== 'npc') continue;
    const d = strip(p.desc || '');
    groups.set(d, [...(groups.get(d) || []), p]);
  }
  let n = 0;
  const rewritten = new Map();
  for (const [desc, list] of groups) {
    if (desc && new Set(list.map((p) => p.name)).size < 2) continue;
    for (const p of list) {
      const seed = hash(p.id);
      const room = w.room(w.d.nav?.spawnRoomOf?.(p.id) || '')?.name;
      const role = desc.match(/^一位(.+?)（[男女]）/)?.[1] || p.title || '';
      const gender = p.gender === 'female' || /（女）/.test(desc) ? '她' : '他';
      p.desc = `${p.name}${role ? `是${role}` : ''}，${pick(BEARING, seed)}。${room ? `${gender}常在${room}一帶走動。` : ''}`;
      rewritten.set(p.id, p.desc);
      n++;
    }
  }
  // 開機時已經生成的人物（含模擬修士）持有自己的描述副本，一併更新。
  for (const l of w.livings.values()) {
    const next = !l.isPlayer && rewritten.get(l.protoId);
    if (next) {
      l.desc = next;
      if (l.proto) l.proto.desc = next;
    }
  }
  return n;
}
