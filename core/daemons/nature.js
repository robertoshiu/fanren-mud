// NATURE_D：星團曆時辰（1 真實分鐘 = 1 時辰）、天氣、日夜、史坦德彗星接近事件。

export const SHICHEN = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const WEATHERS = [
  { name: '晴朗', day: '天空萬里無雲，伊斯塔恆星的光芒灑滿大地。', night: '夜空清澈，究加星團的群星如碎鑽般閃爍。' },
  { name: '多雲', day: '大片雲層緩緩飄過，陽光時隱時現。', night: '雲層遮住了大半星空，四下有些昏暗。' },
  { name: '微風', day: '和煦的風輕輕吹過，帶來遠方草木的氣息。', night: '夜風微涼，吹得人精神一振。' },
  { name: '細雨', day: '天空飄著細細的雨絲，空氣裡滿是潮濕的味道。', night: '細雨在夜色裡無聲地落下。' },
  { name: '雷雨', day: '烏雲密布，雷聲在雲層裡隆隆滾動，大雨傾盆。', night: '漆黑的夜空不時被閃電撕開，暴雨打得人睜不開眼。' },
  { name: '起霧', day: '一層薄霧籠罩四周，十步之外便看不清人影。', night: '濃霧在夜色中翻湧，連燈火都變得朦朧。' },
];
// 純靈界自有天象與天氣，不使用星團曆、伊斯塔或史坦德彗星。
const LINGJIE_WEATHERS = [
  { name: '靈氣清朗', day: '天宇澄澈，靈氣如潮，遠山靈脈清晰可見。', night: '夜空明淨，靈氣化作點點螢光在山林間流轉。' },
  { name: '雲海翻湧', day: '大片靈雲在峰巒間翻湧，偶有日光穿雲而下。', night: '靈雲遮蔽星月，夜色中仍能感到充沛水靈氣。' },
  { name: '清風拂靈', day: '和煦靈風掠過原野，帶來靈草與山泉的清香。', night: '夜風微涼，吹得人神識一清。' },
  { name: '靈雨綿綿', day: '天空飄落細密靈雨，滴滴都帶著淡淡靈韻。', night: '靈雨在夜色中無聲潤物，山谷靈氣更盛。' },
  { name: '雷靈激盪', day: '雲層中雷光隱現，天地靈氣被牽引得澎湃激盪。', night: '墨色夜空時有雷靈遊走，照亮山川脈絡。' },
  { name: '靈霧繚繞', day: '一層靈霧籠罩四野，十步之外只餘朦朧人影。', night: '靈霧在月色下翻湧，連靈光都變得朦朧。' },
];

export default {
  init(world) {
    this.world = world;
    this.minutes = 0;
    this.weather = 0;
  },

  now() {
    const s = this.world.state;
    const total = Math.floor((Date.now() - (s.epoch || Date.now())) / 60000) + (s.timeOffset || 0);
    const days = Math.floor(total / 12);
    const baseYear = this.world?.pureLingjie ? 1024 : 2988;
    return {
      shichen: total % 12,
      day: (days % 30) + 1,
      month: (Math.floor(days / 30) % 12) + 1,
      year: baseYear + Math.floor(days / 360),
    };
  },

  isNight() {
    const s = this.now().shichen;
    return s <= 2 || s >= 10;
  },

  timeText() {
    const t = this.now();
    return `${this.world?.pureLingjie ? '靈界曆' : '星團曆'} ${t.year} 年 ${t.month} 月 ${t.day} 日，${SHICHEN[t.shichen]}時`;
  },

  describe(room) {
    const t = this.now();
    const pure = !!this.world?.pureLingjie;
    const wth = (pure ? LINGJIE_WEATHERS : WEATHERS)[this.weather] || (pure ? LINGJIE_WEATHERS[0] : WEATHERS[0]);
    let s = `    {CYN}【${SHICHEN[t.shichen]}時・${wth.name}】${this.isNight() ? wth.night : wth.day}{NOR}`;
    if (pure && this.world.state.lingchao?.active) s += `\n    {HIY}天穹泛起潮汐般的靈光，充沛靈氣自八方湧來——靈潮湧動中！（打坐與淬體效率 +30%）{NOR}`;
    else if (!pure && this.world.state.comet?.active) s += `\n    {HIY}夜空中，史坦德彗星拖著長長的光尾橫越天際，碎片如流星雨般墜落。{NOR}`;
    return s;
  },

  outdoorTell(text) {
    for (const p of this.world.players.values()) if (p.room()?.outdoor) p.tell(text + '\n');
  },

  minute() {
    const w = this.world;
    this.minutes++;
    const sc = this.now().shichen;
    if (sc === 3 && this.lastSc !== 3) this.outdoorTell('{HIY}東方的天際泛起魚肚白，新的一天開始了。{NOR}');
    if (sc === 10 && this.lastSc !== 10) this.outdoorTell('{BLU}太陽沉入地平線，夜幕籠罩了大地。{NOR}');
    this.lastSc = sc;
    if (w.rng.chance(0.15)) {
      const weatherTable = w.pureLingjie ? LINGJIE_WEATHERS : WEATHERS;
      const next = w.rng.int(weatherTable.length);
      if (next !== this.weather) {
        this.weather = next;
        this.outdoorTell(`{CYN}天氣起了變化：${weatherTable[next].day}{NOR}`);
      }
    }
    if (w.pureLingjie) this.lingchaoTick();
    else this.cometTick();
    w.d.view?.pushSky();
  },

  // ---------- 純靈界：靈潮湧動 ----------
  lingchaoActive() {
    return !!(this.world?.pureLingjie && this.world.state.lingchao?.active);
  },

  lingchaoBonus() {
    return this.lingchaoActive() ? 1.3 : 1;
  },

  lingchaoTick() {
    const w = this.world;
    if (!w?.pureLingjie) return;
    const every = Number(w.config?.lingchaoEveryMin ?? 60);
    const last = Math.max(1, Number(w.config?.lingchaoLastMin ?? 10));
    const ev = w.state.lingchao;
    if (ev?.active) {
      ev.left = (Number(ev.left) || 0) - 1;
      if (ev.left <= 0) {
        w.state.lingchao = { active: false };
        w.d.channel.system('{HIY}【靈潮】靈潮漸息，天地靈氣緩緩回歸平靜。{NOR}', { important: true });
      }
      return;
    }
    if (every > 0 && this.minutes % every === 0) this.startLingchao(last);
  },

  startLingchao(minutes = null) {
    const w = this.world;
    if (!w?.pureLingjie) return;
    const len = Math.max(1, Number(minutes ?? w.config?.lingchaoLastMin ?? 10));
    w.state.lingchao = { active: true, left: len };
    w.d.channel.system(`{HIY}【靈潮】靈潮湧動！天地靈氣暴漲，接下來 ${len} 分鐘全界打坐與淬體效率額外 +30%——把握時機修練！{NOR}`, { important: true });
  },

  cometTick() {
    const w = this.world;
    const every = w.config.cometEveryMin;
    const last = w.config.cometLastMin;
    const c = w.state.comet;
    if (c?.active) {
      c.left--;
      if (c.left <= 0) {
        w.state.comet = { active: false };
        w.d.channel.system('{HIY}【星象】史坦德彗星漸漸遠去，夜空恢復了平靜。{NOR}');
      }
      return;
    }
    if (every > 0 && this.minutes % every === 0) this.startComet(last);
  },

  startComet(minutes) {
    if (this.world?.pureLingjie) return; // 純靈界只有靈潮，不啟動舊彗星事件
    this.world.state.comet = { active: true, left: minutes };
    this.world.d.channel.system('{HIY}【星象】史坦德彗星接近究加太陽星團！天空降下流星雨，接下來一段時間打怪經驗 1.5 倍，並可能掉落彗星碎晶。{NOR}');
  },
};
