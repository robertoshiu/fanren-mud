// 境界進度指令（v99）：查看越級跳級／破境契機／大境界上限；leveling set N 供測試與除錯設定 p.level。
import { leapfrogRuleText } from '../daemons/leveling.js';
import { fanrenStageOf } from '../fanren-realms.js';

export default [
  {
    name: 'realm', aliases: ['境界'], free: true,
    usage: 'realm | realm aura',
    help: '查看目前等級、凡人修仙境界、大境界 cap／next、breakthroughBonus、越級跳級認領摘要與破境提示。realm aura 顯示目前靈氣界（aura）、修仙系統權限與驚蟄十二變權限。完整玩法：guide realm／guide aura。',
    fn(me, arg, w) {
      const L = w.d.leveling;
      const F = w.d.fanren;
      const raw = String(arg || '').trim();
      if (/^(aura|靈氣|灵气|權限|权限)$/i.test(raw)) {
        if (!F?.auraOf) return me.tell('靈氣界資訊尚未開啟。\n');
        if (w.pureLingjie) {
          const pRoom = me.room?.();
          const pZone = pRoom?.zone || '';
          const pZname = w.zones?.get?.(pZone)?.name || pZone || '未知';
          return me.tell([
            '【目前靈氣界・aura】',
            `  所在地：${pZname}（${pZone}）｜aura：spirit_rich（靈界淨土）`,
            '  靈界靈氣充盈：靈根吸納、掌天瓶、法寶輪盤、傀儡、靈獸神識海與完整《驚蟄十二變》全面解鎖。',
            '  查看境界：realm；查看法體雙修與共鳴：body；查看修仙狀態：fanren。',
          ].join('\n') + '\n');
        }
        const aura = F.auraOf(me);
        const rules = F.auraRules?.(me) || {};
        const room = me.room?.();
        const zone = room?.zone || '';
        const zname = w.zones?.get?.(zone)?.name || zone || '未知';
        const can = typeof F.canUseSystems === 'function' ? F.canUseSystems(me) : rules.systems !== false;
        const jz = typeof F.canJingzheTransform === 'function' ? F.canJingzheTransform(me) : rules.jingzhe === true;
        const lines = [
          '【目前靈氣界・aura】',
          `  所在地：${zname}（${zone}）｜aura：${aura}（${rules.name || aura}）`,
          `  修仙系統（靈根／掌天瓶／法寶／3 槽化身／靈獸神識海）：${can ? '可用' : '封印'}｜完整《驚蟄十二變》：${jz ? '可用' : '不可用（須 spirit_rich 靈界）'}`,
          `  權限說明：${rules.desc || (can ? '可施展修仙系統' : '純武俠界只留武學招式、內功與兵器')}`,
          '  三級 aura：mortal_wuxia（純武俠，關閉修仙）／xiuzhen_hybrid（丹武中轉；w-xiuzhen 等）／pili_high_martial（苦境高武先天；w-pili）／mortal_thin（凡人人界，完整修仙）／spirit_rich（靈界淨土，全開）。',
          '  跨界時會顯示【靈氣界】橫幅；純武俠被阻時會提示前往金庸修真錄、苦境武林或凡人人界。',
          '  完整跨界規則：guide aura（或 help aura）；查看境界：realm；查看修仙狀態：fanren。',
        ];
        return me.tell(lines.join('\n') + '\n');
      }
      if (raw && !/^(status|狀態|状态|show|查看|進度|进度)$/i.test(raw)) {
        return me.tell('用法：realm（查看境界／瓶頸／跳級）｜realm aura（查看目前靈氣界與權限）。完整說明：guide realm／guide aura。\n');
      }
      if (!L) return me.tell('境界進度系統尚未開啟。\n');
      L.ensure?.(me);
      const level = L.levelOf(me);
      const info = L.realmInfoFor?.(me, level) || L.getRealmInfo(level);
      const fr = F?.realmOfLevel?.(level) || null;
      const stage = fanrenStageOf(level);
      const bonus = Number.isFinite(Number(me.breakthroughBonus)) ? Number(me.breakthroughBonus) : 0;
      const claimed = me.leapfrogClaimed && typeof me.leapfrogClaimed === 'object' ? me.leapfrogClaimed : {};
      const parts = [];
      for (const [k, arr] of Object.entries(claimed)) {
        if (Array.isArray(arr) && arr.length) parts.push(`${k}：${arr.join('、')}`);
      }
      const unified = !!(w.pureLingjie || L.isLingjiePlayer?.(me));
      const lines = [
        '【境界總覽】',
        `  目前境界與等級：${stage || (fr ? `${fr.name}（${fr.id}）` : info.name)}・L${level} / 鎖頂 L${info.cap}`,
        `  大境界：${info.name}（L${info.min}–L${info.cap}）｜下一境界：L${info.next} ${info.nextRealm || info.nextName || '下一大境界'}`,
        `  破境底蘊（breakthroughBonus）：+${bonus}%（上限 35%）｜越級跳級已認領：${parts.length ? parts.join('；') : '（尚無）'}`,
      ];
      if (unified) {
        const st = w.d.cultivate?.breakthroughStatus?.(me);
        if (st?.top) {
          lines.push('  破境：已達靈界大乘巔峰（L2026）；真仙至道祖（L2027–L4599）待仙界資料片開啟。');
        } else if (st) {
          lines.push(`  下階破境：${st.next.name}（一律於 L${st.cap} 衝擊${st.gap ? `，目前還差 ${st.gap} 級` : '，已達鎖頂'}）`);
          lines.push('  破境條件：');
          for (const c of st.checks) lines.push(`    ${c.ok ? '✓' : '・'} ${c.text}`);
          if (st.atCap && st.missing.length === 0) lines.push('  條件已齊備：輸入 breakthrough 即可衝擊破境。');
          else if (!st.atCap) lines.push(`  提示：距離【${st.next.name}】破境還差 ${st.gap} 級（需達 L${st.cap}）。`);
        }
      } else {
        let cond = '';
        if (info.cap === 458) cond = '服用結金丹／完成武道破虛、蓬萊啟靈或門派結丹試煉';
        else if (info.cap === 665) cond = '服用降塵丹／完成凝結元嬰心魔試煉';
        else if (info.cap === 986) cond = '完成元磁神光或化神破境任務（並於小極宮開啟飛昇資格）';
        else if (info.cap === 1110) cond = '匯出「飛昇玉簡」進入獨立靈界續作後突破煉虛';
        else cond = '完成靈界渡劫與真靈洗鍊試煉';
        lines.push(`  破境條件：${cond}。`);
        lines.push(`  破境提示：達 L${info.cap} 後輸入 breakthrough。`);
      }
      lines.push(`  越級：${leapfrogRuleText(w.pureLingjie)}；達當前鎖頂即停，溢出轉破境底蘊。`);
      lines.push('  查看靈氣界：realm aura｜進度：leveling｜完整玩法：guide realm／guide aura。');
      return me.tell(lines.join('\n') + '\n');
    },
  },
  {
    name: 'leveling', aliases: ['境界進度', '跳級'], free: true,
    usage: 'leveling [status|set N]',
    help: '查看境界進度：等級、當前境界上限、下一境界、破境契機與各境界已認領的越級跳級名單。leveling set N 可設定測試用等級（p.level）。',
    fn(me, arg, w) {
      const L = w.d.leveling;
      if (!L) return me.tell('境界進度系統尚未開啟。\n');
      const raw = String(arg || '').trim();
      if (!raw || /^(status|狀態|進度|show|查看)$/i.test(raw)) return me.tell(L.statusText(me));
      if (/^(set|設定|設|level)(?:\s+|$)/i.test(raw)) {
        const parts = raw.split(/\s+/);
        const n = Number(parts[1]);
        if (!Number.isFinite(n)) return me.tell('用法：leveling set 〈等級整數〉，例如 leveling set 450。\n');
        const v = L.setLevel(me, n);
        return me.tell(`已將境界進度等級設為 L${v}（${L.realmInfoFor(me, v).name}，當前上限 L${L.realmInfoFor(me, v).cap}）。\n`);
      }
      return me.tell('用法：leveling 查看境界進度；leveling set N 設定測試用等級。\n');
    },
  },
];
