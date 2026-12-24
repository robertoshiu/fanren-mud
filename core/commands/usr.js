// 使用者指令：狀態、說話、名單、說明、別名、設定、存檔、離開。

import { Player, realmStatOf } from '../entity.js';
import { REALMS, ORIGINS, FAMILIES } from '../realms.js';
import { sectTitleHoldings, SECT_TITLE_PERKS } from '../content/sect-titles.js';
import { fanrenStageOf } from '../fanren-realms.js';
import { bar, pad, fmtNum } from '../text.js';
import { WIZ_NAMES } from '../daemons/rank.js';

const GIFTS = [['str', '膂力'], ['int', '悟性'], ['con', '根骨'], ['dex', '身法'], ['luck', '福緣']];
// 純靈界 help <指令>：共享指令檔的舊世界說明不帶進純靈界。
const PURE_CMD_HELP = {
  rest: '在客棧、茶寮或傳送樞紐休息：氣血、精神、內力回滿並吃飽喝足；境界低時免費，其餘支付靈石。輸入 supply 查最近休息處。',
  work: '在靈界客棧、茶寮、外門或坊市打工賺靈石，每次消耗精神，間隔約十秒；輸入 supply 查最近打工處。',
  guide: '靈界攻略：依目前境界說明階段目標、去哪裡練功、補給與下一個階段；guide〈主題〉可看 lingjie／sects／jingzhe／wash／maliang。',
  features: '靈界修練系統總覽：依等級列出打坐淬體、師門任務、六章主線、法寶、傀儡靈獸、驚蟄十二變、洗靈池、靈潮與傳送陣；features〈代號〉看詳情。',
  portal: '在靈界傳送陣或傳送樞紐開啟通往其他板塊的傳送門；portal home 回傳送樞紐，不加參數列出可用目的地。',
  stories: '列出靈界六章主線、建議等級與你的進度；quest 可看目前章節與下一步去處。',
  hunt: '列出附近適合目前境界的妖獸與對手：等級、習性、估計勝算與怎麼走；travel 練功 可直接前往。',
  supply: '列出附近最近的休息處、食物商店、水源與打工處，以及怎麼走。',
  time: '查看目前靈界曆時間、天候與靈潮湧動狀態。',
  bai: '拜師入門：到師門駐地向入門師父 bai〈師父〉；師門名額依位面計——人界同一世界最多拜入 4 門、靈界 4 門、仙界 3 門（三界合計最多同時保有 11 門），不同師門可並行。二階掌門需師門貢獻達標且經驗足夠。',
  contribute: '查看師門貢獻用途；在本門師父面前 contribute exchange 可兌換本派秘笈、信物、靈汐晶或專屬稱號。',
  sect: '查詢師門：sect 看總覽，sect〈世界／門派／師父名〉看詳情，sect all 看文字名單；師門名額依位面計——人界 4 門、靈界 4 門、仙界 3 門（三界合計最多 11 門）。',
  body: '查看法體雙修狀態：體修境界、法體共鳴％、流派架勢與淬體聖地；temper 在淬體聖地淬體，stance 切換架勢。',
  temper: '在靈界淬體聖地使用淬體藥散、妖血或靈石淬體，提升體修境界；靈潮湧動時效率額外 +30%。',
};

export default [
  {
    name: 'score', aliases: ['sc', '狀態'], free: true, help: '查看自己的詳細資料。',
    fn(me, arg, w) {
      const R = w.d.rank;
      const t = (w.pureLingjie ? (w.d.leveling?.realmInfoFor?.(me) || REALMS[me.realm]) : REALMS[me.realm]) || { name: '凡人', attrBonus: 0, basicBonus: 0 };
      const curLevel = w.d.leveling?.levelOf?.(me) ?? w.d.skills.power(me);
      const unifiedRealm = fanrenStageOf(curLevel);
      const realmCap = w.d.leveling?.realmInfoFor?.(me, curLevel)?.cap ?? 458;
      const L = (s) => `  ${s}\n`;
      const sects = me.sectList?.() || (me.family ? [{ family: me.family, master: me.master, contrib: me.contrib, region: w.pureLingjie ? '靈界' : '星團' }] : []);
      const sectText = sects.length ? sects.map((s) => `${R.familyName(s.family)}（${s.region}）`).join('、') : R.familyName(null);
      const masterText = sects.length ? sects.map((s) => (s.master ? w.protos.get(s.master)?.name || '？' : '無')).join('、') : '無';
      const contribText = sects.length <= 1 ? (sects[0]?.contrib || 0) : sects.map((s) => `${R.familyName(s.family)} ${s.contrib}`).join('、');
      const originName = ORIGINS[me.origin]?.name || w.d.lingjie?.originOf?.(me)?.name || '？';
      const coinName = w.pureLingjie ? '靈石' : '星團幣';
      let o = `${R.title(me)} ${me.short()}\n`;
      o += ' ─────────────────────────────────────────\n';
      o += L(`性別：${me.gender === 'female' ? '女' : '男'}　出身：${originName}　境界：{HIY}${unifiedRealm}{NOR}・L${curLevel}（鎖頂 L${realmCap}）　門派：${sectText}${sects.length > 1 ? `（共 ${sects.length} 門）` : ''}`);
      o += L(`師父：${masterText}　師門貢獻：${contribText}　叛師：${me.betrayals} 次`);
      o += L(`身負師門：${w.d.quest?.sectSummary?.(me) || '無'}`);
      const jobLine = w.d.jobtree?.scoreLine?.(me);
      if (jobLine) o += L(jobLine);
      const regionHere = w.d.ui?.worldOf?.(me.room()?.zone) || R.regionOfZone(me.room()?.zone);
      const titleCount = R.titleCountInRegion(me, regionHere);
      if (titleCount.total) o += L(`區域稱號：${regionHere} 共 ${titleCount.total} 個（師門 ${titleCount.sect}＋其他 ${titleCount.story}）→ 複數型主動怪高出你 ${titleCount.total * 10} 級以內不主動出手`);
      // 顯示有效屬性（已含境界加成）；基礎值仍存在 me.attrs
      o += L(GIFTS.map(([k, n]) => `${n}：{HIW}${me.attr(k)}{NOR}`).join('　'));
      const bonus = (w.pureLingjie ? realmStatOf(me.realm) : t) || t;
      o += L(`境界加成：${bonus.attrBonus ? `所有屬性 +${Math.round(bonus.attrBonus * 100)}%、基本功夫 +${Math.round((bonus.basicBonus || 0) * 100)}%（含氣血、精神、內力、食物、飲水）` : '無（凡人）'}`);
      o += L(`氣血：${pad(`${me.hp}/${me.maxHp}`, 11)}精神：${pad(`${me.jing}/${me.maxJing}`, 11)}內力：${me.neili}/${me.maxNeili}（加力 ${me.enforce}）`);
      o += L(`等級：{HIY}${curLevel}{NOR}（當前境界上限 L${realmCap}；輸入 realm 查看破境進度）`);
      o += L(`${w.pureLingjie ? '閱歷' : '經驗'}：${pad(fmtNum(me.exp), 11)}潛能：${pad(`${me.pot}/${w.d.combat.potCap(me)}`, 11)}技能上限：${w.d.skills.cap(me)} 級`);
      o += L(`${coinName}：${pad(String(me.gold), 9)}存款：${pad(String(me.bank), 9)}名聲：${me.fame}`);
      const pc = (a, b) => `${Math.round((a / Math.max(1, b)) * 100)}%`;
      o += L(`食物：${bar(me.food, me.maxFood)} ${pc(me.food, me.maxFood)}　飲水：${bar(me.water, me.maxWater)} ${pc(me.water, me.maxWater)}`);
      o += L(`殺敵：${me.kills}　死亡：${me.deaths}　通緝：${me.wanted > 0 ? `{HIR}懸賞 ${me.wanted}{NOR}` : '無'}${me.deviation > 0 ? '　{HIR}走火入魔中{NOR}' : ''}`);
      if (w.pureLingjie) {
        const bm = w.d.body?.modifiers?.(me) || {};
        const bs = w.d.body?.stage?.(me) || {};
        const sc = w.d.body?.school?.(me) || {};
        const pct = Math.round((Number(bm.ratio) || 0) * 100);
        o += L(`體修：{HIY}L${me.fanren?.body?.tiLevel || 1} ${bs.name || bm.stage || '銅皮境'}{NOR}　法體共鳴：{HIY}${pct}%${bm.resonance ? '・共鳴中' : ''}{NOR}（${sc.name || '法體雙修'}）`);
        if (me.spouse || me.sworn?.length) o += L(`道侶：${me.spouse?.name || '無'}　結拜：${me.sworn?.length ? me.sworn.map((s) => s.name).join('、') : '無'}`);
      } else {
        const f = me.fatima;
        o += L(`法提瑪：${f ? `{HIM}${f.name}{NOR}（好感 ${f.affinity}）` : '無'}　MH：${me.mhOwned.length ? me.mhOwned.map((m) => w.d.mecha.modelName(m)).join('、') : '無'}${me.mech ? '　{HIW}搭乘中{NOR}' : ''}`);
        const nation = me.nation ? w.state.nations[me.nation] : null;
        o += L(`國家：${nation ? `${nation.name}（${nation.members[me.id]}）` : '無'}　配偶：${me.spouse?.name || '無'}　結拜：${me.sworn.length ? me.sworn.map((s) => s.name).join('、') : '無'}`);
      }
      if (me.titles.length) {
        const others = me.titles.filter((t) => t !== me.title);
        o += L(`稱號：${me.title ? `{HIY}【${me.title}】{NOR}（顯示中）` : '（未顯示；title 〈稱號〉 切換）'}${others.length ? `　${me.title ? '其他：' : ''}${others.join('、')}` : ''}`);
      }
      const held = sectTitleHoldings(me, (f) => FAMILIES[f]?.name);
      if (held.length) o += L(`師門稱號：{HIY}${held.map((h) => `【${h.title}】`).join('')}{NOR}　特權：同門模擬玩家自動結盟助陣、隨地兌換本門丹藥秘笈（${Math.round(SECT_TITLE_PERKS.discount * 10)} 折）`);
      o += ' ─────────────────────────────────────────\n';
      me.tell(o);
    },
  },
  {
    name: 'title', aliases: ['titles', '稱號', 'chenghao'], free: true, usage: 'title｜title 〈稱號〉｜title none',
    help: '列出你擁有的稱號；title 〈稱號〉 切換名字旁顯示的稱號（score、who、狀態欄都會顯示）；title none 不顯示稱號。',
    fn(me, arg, w) {
      me.titles ||= [];
      const word = String(arg || '').trim();
      if (!word) {
        if (!me.titles.length) return me.tell('你還沒有任何稱號。師門貢獻達 30 點可在師父面前 contribute exchange 稱號 換取本門專屬師門稱號。\n');
        const held = new Set(sectTitleHoldings(me, (f) => FAMILIES[f]?.name).map((h) => h.title));
        let o = '{HIY}◎ 你的稱號 ◎{NOR}\n';
        me.titles.forEach((t, i) => { o += `  ${pad(`${i + 1}.`, 4)}${t === me.title ? '{HIY}' : ''}${t}${t === me.title ? '（顯示中）{NOR}' : ''}${held.has(t) ? '　{HIG}〔師門稱號・特權生效〕{NOR}' : ''}\n`; });
        o += '用 title 〈稱號或編號〉 切換顯示；title none 隱藏。\n';
        return me.tell(o);
      }
      if (/^(none|off|clear|無|不顯示|隱藏)$/i.test(word)) {
        me.title = '';
        me.tell('你不再於名字旁顯示稱號。\n');
        return w.d.login?.sendVitals?.(me);
      }
      const pick = /^\d+$/.test(word) ? me.titles[Number(word) - 1] : (me.titles.find((t) => t === word) || me.titles.find((t) => t.includes(word)));
      if (!pick) return me.tell(`你沒有「${word}」這個稱號。輸入 title 看看你擁有的稱號。\n`);
      me.title = pick;
      me.tell(`{HIG}你將顯示稱號切換為「${pick}」。{NOR}\n`);
      return w.d.login?.sendVitals?.(me);
    },
  },
  {
    name: 'hp', aliases: ['氣血'], free: true, help: '快速查看氣血、精神、內力、飲食。',
    fn(me, arg, w) {
      const c = (cur, max) => (cur < max * 0.3 ? '{HIR}' : cur < max * 0.7 ? '{HIY}' : '{HIG}');
      const curLevel = w.d.leveling?.levelOf?.(me) ?? w.d.skills.power(me);
      let o = `{HIY}等級 ${curLevel}{NOR}　${c(me.hp, me.maxHp)}氣血 ${bar(me.hp, me.maxHp)} ${me.hp}/${me.maxHp}{NOR}　`;
      o += `${c(me.jing, me.maxJing)}精神 ${me.jing}/${me.maxJing}{NOR}　`;
      o += `{HIC}內力 ${me.neili}/${me.maxNeili}{NOR}\n`;
      o += `食物 ${bar(me.food, me.maxFood, 6)}　飲水 ${bar(me.water, me.maxWater, 6)}　${w.pureLingjie ? '閱歷' : '經驗'} ${fmtNum(me.exp)}　潛能 ${me.pot}`;
      if (!w.pureLingjie && me.mech) o += `\n{HIW}MH ${me.mech.name} 耐久 ${bar(me.mech.hp, me.mech.maxHp)} ${me.mech.hp}/${me.mech.maxHp}{NOR}`;
      me.tell(o + '\n');
    },
  },
  {
    name: 'say', aliases: ['說'], free: true, usage: "say 〈話〉（也可以用 ' 開頭）", help: '對同一個房間的人說話。',
    fn(me, arg, w) {
      if (!arg) return me.tell('你要說什麼？\n');
      me.tell(`你說道：「${arg}」\n`);
      me.say(arg);
      w.d.quest?.onSay(me, arg);
    },
  },
  {
    name: 'tell', aliases: ['告訴'], free: true, usage: 'tell 〈玩家〉 〈話〉', help: '私下對線上的某位玩家說話。',
    fn(me, arg, w) {
      const m = arg.match(/^(\S+)\s+(.+)$/);
      if (!m) return me.tell('用法：tell 〈玩家〉 〈話〉\n');
      const t = w.findPlayer(m[1]);
      if (!t || !t.session) return me.tell('目前沒有這位玩家在線上。\n');
      t.tell(`{HIG}${me.name}(${me.id})告訴你：${m[2]}{NOR}\n`);
      me.tell(`{HIG}你告訴${t.name}：${m[2]}{NOR}\n`);
      t.lastTell = me.id;
    },
  },
  {
    name: 'reply', aliases: ['回覆'], free: true, usage: 'reply 〈話〉', help: '回覆最後一個用 tell 對你說話的人。',
    fn(me, arg, w) {
      if (!me.lastTell) return me.tell('最近沒有人跟你說話。\n');
      return w.cmds.get('tell').fn(me, `${me.lastTell} ${arg}`, w);
    },
  },
  {
    name: 'emote', aliases: ['動作'], free: true, usage: 'emote 〈動作描述〉（也可以用 : 開頭）', help: '自由描述你的動作，例如 :伸了個懶腰。',
    fn(me, arg) {
      if (!arg) return me.tell('你要做什麼動作？\n');
      me.act(`${me.name}${arg}\n`, `你${arg}\n`);
    },
  },
  {
    name: 'emotes', aliases: ['表情'], free: true, help: '列出所有預設表情。',
    fn(me, arg, w) {
      const list = Object.entries(w.content.emotes || {}).map(([k, e]) => `${pad(k, 9)}${pad(e.cn, 6)}`);
      let o = '可用的表情（輸入 smile 或 smile 〈某人〉；頻道上用 chat* smile）：\n';
      for (let i = 0; i < list.length; i += 5) o += '  ' + list.slice(i, i + 5).join('') + '\n';
      me.tell(o);
    },
  },
  {
    name: 'who', aliases: ['名單'], free: true, help: '列出線上的玩家。',
    fn(me, arg, w) {
      const list = w.onlinePlayers().sort((a, b) => (b.wiz - a.wiz) || (b.exp - a.exp));
      let o = w.pureLingjie ? '{HIC}◎ 靈界・線上人物 ◎{NOR}\n' : '{HIC}◎ 究加太陽星團・線上人物 ◎{NOR}\n';
      for (const p of list) o += `  ${w.d.rank.title(p)} ${p.short()}${p.ghost ? ' {CYN}（魂魄）{NOR}' : ''}\n`;
      o += `共有 ${list.length} 位玩家在線上。\n`;
      me.tell(o);
    },
  },
  {
    name: 'finger', aliases: ['查詢'], free: true, usage: 'finger 〈id〉', help: '查詢某位玩家的公開資料，離線也查得到。',
    async fn(me, arg, w) {
      const id = arg.toLowerCase();
      if (!id) return me.tell('你要查詢誰？\n');
      const p = w.findPlayer(id);
      const data = p ? p.toJSON() : await w.storage.loadPlayer(id);
      if (!data) return me.tell('沒有這位玩家。\n');
      const fams = data.families && Object.keys(data.families).length
        ? Object.values(data.families).map((s) => w.d.rank.familyName(s.family)).join('、')
        : w.d.rank.familyName(data.family);
      if (w.pureLingjie) {
        const shown = p || data;
        const lvl = w.d.leveling?.levelOf?.(shown) ?? data.level ?? 0;
        me.tell(`${data.name}(${data.id})　${fams}　境界：${fanrenStageOf(lvl)}
  ${p?.session ? '{HIG}目前在線上{NOR}' : '目前不在線上'}　遊戲時間：${Math.floor((data.playTime || 0) / 60)} 小時
  名聲：${data.fame || 0}　稱號：${(data.titles || []).join('、') || '無'}\n`);
      } else {
        me.tell(`${data.name}(${data.id})　${fams}　境界：${REALMS[data.realm || 0].name}
  ${p?.session ? '{HIG}目前在線上{NOR}' : '目前不在線上'}　遊戲時間：${Math.floor((data.playTime || 0) / 60)} 小時
  配偶：${data.spouse?.name || '無'}　法提瑪：${data.fatima?.name || '無'}　名聲：${data.fame || 0}\n`);
      }
    },
  },
  {
    name: 'time', aliases: ['時間'], free: true, help: '目前的時間與天象。',
    fn(me, arg, w) {
      if (w.pureLingjie) {
        me.tell(`現在是${w.d.nature.timeText()}。${w.d.nature.lingchaoActive?.() ? '{HIY}靈潮湧動中！打坐與淬體效率 +30%。{NOR}' : ''}\n`);
      } else me.tell(`現在是${w.d.nature.timeText()}。${w.state.comet?.active ? '{HIY}史坦德彗星正在接近中！{NOR}' : ''}\n`);
    },
  },
  {
    name: 'help', aliases: ['說明', '?'], free: true, usage: 'help [主題|指令]', help: '說明。',
    fn(me, arg, w) {
      const topics = w.content.help || {};
      const raw = String(arg || '').trim();
      if (!raw) return me.tell(topics.index || '沒有說明。\n');
      if (raw === 'family' || raw.startsWith('family ')) {
        const sub = raw.slice('family'.length).trim();
        if (sub && !/^(?:all|全部|完整)$/i.test(sub)) {
          const sectCmd = w.cmds.get('sect');
          if (sectCmd) return sectCmd.fn(me, sub, w);
        }
        if (/^(?:all|全部|完整)$/i.test(sub)) {
          // 明確要求完整名單時才列 78／22 派全文，平常維持精簡。
          const byFamily = new Map();
          for (const p of w.protos.values()) {
            if (!p.master || p.master.public) continue;
            const f = p.master.family;
            const e = byFamily.get(f) || { r1: [], r2: [] };
            (p.master.rank === 2 ? e.r2 : e.r1).push(p.name);
            byFamily.set(f, e);
          }
          let extra = '\n{HIY}◎ 各地師門最新名單（入門 → 二階掌門）◎{NOR}\n';
          if (!w.pureLingjie) for (const [id, desc] of Object.entries(w.legacyExtraFamilyDesc || {})) {
            extra += `{HIY}${w.d.rank.familyName(id)}{NOR}\n${desc}\n`;
          }
          extra += '\n{HIY}◎ 各地師門最新名單（入門 → 二階掌門）◎{NOR}\n';
          for (const [id, e] of byFamily) {
            extra += `  ${pad(w.d.rank.familyName(id), 14)}${e.r1.join('、')} → ${e.r2.join('、') || '（尚無）'}\n`;
          }
          extra += `二階掌門要師門貢獻 20 點、經驗 5000，向本派 rank1 入門師父拜師後再 bai 掌門；contribute 看貢獻用途與兌換（本派秘笈 12、信物 8、${w.pureLingjie ? '靈汐晶' : '彗星碎晶'} 6、專屬稱號 30）。\n`;
          extra += '\n{HIY}◎ 區域稱號威懾 ◎{NOR}\n';
          extra += '每個師門稱號（以及在該區取得的劇情稱號、contribute 換到的「薪火傳人」）都會威懾該區複數型主動怪：\n';
          extra += '  1 個稱號 → 比玩家高 10 級以內不主動出手；2 個 → 20 級以內；3 個 → 30 級以內，依此類推。\n';
          extra += '只影響會重生的複數型主動怪；Boss／人物等非複數型對手不受影響。score 會顯示你目前所在區域的稱號數與威懾級距。\n';
          return me.tell((topics.family || '') + extra);
        }
        if (w.d.sect) return me.tell(w.d.sect.rulesSummary(me));
      }
      if (topics[raw]) return me.tell(topics[raw]);
      const c = w.cmds.get(raw);
      if (c && (c.level || 0) <= me.wiz) {
        const cHelp = w.pureLingjie && PURE_CMD_HELP[c.name] ? PURE_CMD_HELP[c.name] : (c.help || '');
        const cUse = w.pureLingjie && c.name === 'portal' ? 'portal [目的地|home]' : (c.usage || c.name);
        return me.tell(`{HIY}${c.name}{NOR}${c.aliases?.length ? `（也可以用：${c.aliases.join('、')}）` : ''}\n用法：${cUse}\n${cHelp}\n`);
      }
      me.tell('沒有這個說明主題。輸入 help 看目錄。\n');
    },
  },
  {
    name: 'commands', aliases: ['指令'], free: true, help: '列出你能用的所有指令。',
    fn(me, arg, w) {
      const list = w.cmdList.filter((c) => (c.level || 0) <= me.wiz && !c.hidden).map((c) => c.name).sort();
      let o = '你可以使用的指令：\n';
      for (let i = 0; i < list.length; i += 8) o += '  ' + list.slice(i, i + 8).map((n) => pad(n, 12)).join('') + '\n';
      me.tell(o + '輸入 help 〈指令〉 看用法。\n');
    },
  },
  {
    name: 'alias', aliases: ['別名'], free: true, usage: 'alias [縮寫] [指令]', help: '設定指令別名，$1 $2 代表參數，$* 代表全部參數，; 分隔多個指令。alias 縮寫（不帶指令）會刪除。',
    fn(me, arg) {
      if (!arg) {
        const e = Object.entries(me.aliases);
        return me.tell(e.length ? e.map(([k, v]) => `  ${pad(k, 10)}= ${v}`).join('\n') + '\n' : '你沒有設定任何別名。\n');
      }
      const [k, ...rest] = arg.split(/\s+/);
      if (!rest.length) {
        delete me.aliases[k];
        return me.tell(`刪除別名 ${k}。\n`);
      }
      if (Object.keys(me.aliases).length >= 50) return me.tell('別名最多 50 個。\n');
      me.aliases[k] = rest.join(' ');
      me.tell(`設定別名：${k} = ${me.aliases[k]}\n`);
    },
  },
  {
    name: 'set', aliases: ['設定'], free: true, usage: 'set [項目] [值]',
    help: `個人設定（只輸入 set 會列出目前的值）：
  brief on|off      移動時不顯示房間長描述
  combat full|brief 戰鬥訊息：brief 時看不到別人沒打中的招式
  numbers on|off    戰鬥中顯示傷害數字
  hpline on|off     每回合顯示一行敵我血量（telnet 預設開）
  wimpy 〈0-80〉      氣血低於這個百分比時自動逃跑，0 是關閉
  autoloot on|off   打倒怪物時自動拿走屍體上的東西
  hints on|off      新手提示
  screenreader on|off  螢幕閱讀器模式（省略圖形符號，地圖改文字）`,
    fn(me, arg, w) {
      const [k, v] = arg.split(/\s+/);
      const on = v !== 'off' && v !== '0';
      const S = me.settings;
      switch (k) {
        case 'brief':
          S.brief = on;
          break;
        case 'combat':
          S.combat = v === 'brief' ? 'brief' : 'full';
          break;
        case 'numbers':
          S.numbers = on;
          break;
        case 'hpline':
          S.hpline = on;
          break;
        case 'wimpy': {
          const n = Math.max(0, Math.min(80, Number(v) || 0));
          S.wimpy = n;
          return me.tell(n ? `氣血低於 ${n}% 時你會自動逃跑。\n` : '自動逃跑已關閉。\n');
        }
        case 'autoloot':
          S.autoloot = on;
          break;
        case 'hints':
          S.hints = on;
          break;
        case 'screenreader':
          S.screenreader = on;
          me.session?.data('mode', { screenreader: on });
          return me.tell(on ? '螢幕閱讀器模式已開啟：會省略血條圖形、框線與裝飾符號，地圖改成文字描述。\n' : '螢幕閱讀器模式已關閉。\n');
        case 'invis':
          if (me.wiz < 2) return me.tell('沒有這個設定。\n');
          S.invis = on;
          break;
        case undefined:
        case '': {
          const yn = (x) => (x ? 'on' : 'off');
          const hp = S.hpline ?? me.session?.conn?.kind === 'telnet';
          return me.tell(`目前設定：
  brief ${yn(S.brief)}　combat ${S.combat || 'full'}　numbers ${yn(S.numbers !== false)}　hpline ${yn(hp)}
  wimpy ${S.wimpy || 0}%　autoloot ${yn(S.autoloot)}　hints ${yn(S.hints !== false)}　screenreader ${yn(S.screenreader)}
（輸入 help set 看說明）\n`);
        }
        default:
          return me.tell('沒有這個設定。輸入 help set 看可以設定的項目。\n');
      }
      me.tell(`設定完成：${k} ${v || ''}\n`);
    },
  },
  {
    name: 'tune', aliases: ['頻道'], free: true, usage: 'tune 〈頻道〉', help: '開關頻道：rumor（謠言）、news（江湖動態）；tune all 讓主畫面顯示全部廣播（預設只留與你有關的）。',
    fn(me, arg, w) {
      if (w.pureLingjie && /^(all|全部)$/i.test(arg)) {
        me.settings.feedAll = !me.settings.feedAll;
        return me.tell(me.settings.feedAll ? '主畫面改為顯示全部廣播。\n' : '主畫面只顯示與你有關的廣播（全部仍記在頻道面板）。\n');
      }
      if (!arg) return me.tell(`已關閉的頻道：${Object.keys(me.blocked).filter((k) => me.blocked[k]).join('、') || '無'}\n`);
      arg = w.d.channel?.index?.get(arg) || arg;
      me.blocked[arg] = !me.blocked[arg];
      me.tell(`【${arg}】頻道已${me.blocked[arg] ? '關閉' : '打開'}。\n`);
    },
  },
  {
    name: 'save', aliases: ['存檔'], free: true, help: '立刻存檔（系統每 5 分鐘也會自動存檔）。',
    async fn(me, arg, w) {
      if (await w.d.login.save(me)) me.tell('存檔完畢。\n');
    },
  },
  {
    name: 'quit', aliases: ['離開'], free: true, help: '存檔並離開遊戲。',
    async fn(me, arg, w) {
      if (me.isFighting()) return me.tell('你正在戰鬥中，不能離開！\n');
      await w.d.login.quit(me);
    },
  },
  {
    name: 'password', aliases: ['passwd', '密碼'], free: true, usage: 'password 〈舊密碼〉 〈新密碼〉', help: '修改密碼。',
    async fn(me, arg, w) {
      if (w.storage.passwordless) return me.tell('單機版不需要密碼。\n');
      const [a, b] = arg.split(/\s+/);
      if (!a || !b || b.length < 5) return me.tell('用法：password 〈舊密碼〉 〈新密碼〉（新密碼至少 5 個字元）\n');
      if (!(await w.storage.verify(a, me.pwHash))) return me.tell('舊密碼錯誤。\n');
      me.pwHash = await w.storage.hash(b);
      await w.d.login.save(me);
      me.tell('密碼已經修改。\n');
    },
  },
  {
    name: 'top', aliases: ['排行'], free: true, usage: 'top [exp|realm|wealth|fame|tower]', help: '排行榜（經驗／境界／財富／名望／試煉塔）。百曉生兵器譜的實力榜請輸入 ranking。',
    fn(me, arg, w) {
      const key = ['exp', 'realm', 'wealth', 'fame', 'tower'].includes(arg) ? arg : 'exp';
      const names = { exp: '經驗', realm: '境界', wealth: '財富', fame: '名聲', tower: '試煉塔' };
      const rows = Object.entries(w.state.top).sort((a, b) => (b[1][key] - a[1][key]) || (b[1].exp - a[1].exp)).slice(0, 10);
      let o = `{HIY}【${names[key]}排行榜】{NOR}\n`;
      rows.forEach(([id, r], i) => {
        const val = key === 'realm' ? REALMS[r.realm].name : key === 'tower' ? `第 ${r.tower || 0} 層` : fmtNum(r[key] || 0);
        o += `  ${pad(String(i + 1), 3)}${pad(`${r.name}(${id})`, 22)}${pad(w.d.rank.familyName(r.family), 14)}${val}\n`;
      });
      me.tell(rows.length ? o : '排行榜上還沒有人。\n');
    },
  },
  {
    name: 'wizlist', aliases: ['巫師名單'], free: true, help: '列出巫師。',
    fn(me, arg, w) {
      const list = [...w.players.values()].filter((p) => p.wiz > 0);
      me.tell(list.length ? list.map((p) => `  ${WIZ_NAMES[p.wiz]} ${p.short()}`).join('\n') + '\n' : '目前沒有巫師在線上。\n');
    },
  },
  {
    name: 'reset', aliases: ['重置', '重來', '重来', '重修', '角色重置'], free: true,
    usage: 'reset [confirm [local|ascended [root]|import]|cancel]',
    help: 'v2.2 保留帳號的角色重置：reset 先列保留／重置清單（不刪帳號、角色名、密碼、存檔槽與 UI 偏好）；60 秒內 reset confirm 沿用原出身，或 reset confirm local（L1 凡人）、reset confirm ascended [zhen|wind|thunder|ice|dark|tian]（L987 飛昇）、reset confirm import（清空待貼玉簡）。戰鬥中與昏迷時不可用；巫師區域重置改用 zreset。',
    async fn(me, arg, w) {
      const L = w.d.lingjie;
      if (!L?.resetCommand) return me.tell('角色重置系統尚未開啟。\n');
      await L.resetCommand(me, arg);
    },
  },
];

export { Player };
