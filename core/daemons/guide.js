// GUIDE_D：新手引導。重要時機第一次發生時跳出一句提示（每種只出現一次，set hints off 可關），
// 以及 next 指令的「下一步做什麼」建議。

import { REALMS } from '../realms.js';
import { MAIN } from '../content/quests.js';
import { AREAS } from '../content/atlas.js';

const HINTS = {
  firstFight: '戰鬥開始了。打不過就 flee 逃跑，對方蓄力時用 defend 防禦；學了門派武功後可以用 perform 放絕招。網頁版下方會換成戰鬥按鈕。',
  lowHp: '你的氣血不多了！可以 flee 逃跑、exert recover 用內力療傷、或 eat salve 吃金創藥。設定 set wimpy 30，血量低於三成時會自動逃跑。',
  firstKill: '打倒怪物了！用 loot 拿走屍體上的東西（set autoloot on 會自動拿）。名字有顏色的裝備帶有特殊屬性：綠色精良、藍色稀有、金色傳說。',
  hungry: '肚子餓或口渴時會一直掉血。用 eat 吃東西、drink 喝水；井邊或溪邊可以 fill 把水袋裝滿。',
  pot: '你累積了一些潛能，可以拿來學武功了：到星墜村的練武場 learn trainer sword 10（基本劍法學 10 次）。武功越高，打怪越輕鬆。',
  breakthrough: '你的經驗已經夠突破到「練氣」境界了！先 dazuo 打坐把內力上限練到 100，再輸入 breakthrough。境界越高，氣血越多，也能穿更好的裝備。',
  family: '拜師之後，用 skills 〈師父〉 看他能教什麼，learn 學門派武功，再用 enable 激發（例如 enable sword starlight-sword）才會生效。',
  capital: '這裡是格利斯王都。不知道路的話，輸入 travel 看地標清單，travel 〈地標〉 會自動帶你過去。',
  gear: '你拿到了一件帶特殊屬性的裝備！look 它可以看詳細數值。到兵器鋪或防具鋪可以用 enhance 強化。',
  heavy: '你的背包快裝不下了。賣掉用不到的東西（當鋪 sell），或到錢莊用 store 寄存。',
  gate: '萬界星門通往七個異界，每個都有自己的劇情線。輸入 portal 看清單，stories 看劇情進度。',
};

export default {
  init(world) {
    this.world = world;
  },

  hint(p, key) {
    if (!p?.isPlayer || p.settings?.hints === false) return;
    p.hintsSeen ||= [];
    if (p.hintsSeen.includes(key) || !HINTS[key]) return;
    p.hintsSeen.push(key);
    p.tell(`{HIG}【提示】${HINTS[key]}{NOR}\n`);
  },

  // next 指令：依目前狀況給一到三個建議
  next(p) {
    const w = this.world;
    const tips = [];
    const power = w.d.skills.power(p);
    if (p.ghost) return ['沿著虛數迴廊往北走，到「復生之門」輸入 out 就能復活。'];
    if (p.hp < p.maxHp * 0.4) tips.push('氣血偏低：先休息一下，或 exert recover 療傷、eat salve 吃藥。');
    if (p.food < p.maxFood * 0.2) tips.push('你餓了：eat 吃點東西（雜貨鋪、酒館都買得到）。');
    if (p.water < p.maxWater * 0.2) tips.push('你渴了：drink 喝水，或到井邊、溪邊 fill 水袋。');
    const q = MAIN[p.quests.main.step];
    if (q) tips.push(`主線「${q.title}」：${q.desc}（travel quest 自動前往）`);
    else {
      const story = w.d.story?.active(p)[0];
      if (story) {
        const [line, st] = story;
        tips.push(`劇情「${line.title}」：${line.steps[st.step]?.desc}`);
      }
    }
    if (!p.family && p.exp >= 300) tips.push('還沒拜師：到王都騎士團、魔導院，或西門外的太一宗、流雲門找師兄 bai。');
    if (p.pot >= 30 && tips.length < 3) tips.push(`你有 ${p.pot} 點潛能可以學武功（技能上限 ${w.d.skills.cap(p)} 級），去找師父 learn 吧。`);
    const next = REALMS[p.realm + 1];
    if (next && p.exp >= next.exp && tips.length < 3) tips.push(`經驗已夠突破到「${next.name}」：內力上限需要 ${next.neili}（目前 ${p.maxNeili}）${next.item ? `，還要準備突破材料` : ''}，然後 breakthrough。`);
    if (tips.length < 3) {
      const fit = AREAS.find((a) => {
        const [lo, hi] = a.levels.split('–').map(Number);
        return power >= lo && power <= hi && a.zone !== 'village';
      });
      const z = fit && w.zones.get(fit.zone);
      if (z) tips.push(`以你目前的實力（約 ${power}），適合去「${z.name}」練功：${fit.how}。`);
    }
    return tips.slice(0, 3);
  },
};
