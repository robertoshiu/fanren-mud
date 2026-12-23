// 體修指令：body／temper／stance（v2.1 法體雙修）。
export default [
  {
    name: 'body', aliases: ['體修', '炼体', '煉體', '法體'], free: true, usage: 'body', help: '檢視法體雙修：法修與體修雙軌等級、八大體修境界、目前流派、法體共鳴與實戰加成。',
    fn(me, arg, w) {
      const B = w.d.body;
      if (!B) return me.tell('法體雙修系統尚未開啟。\n');
      B.ensure(me);
      return B.command(me, arg);
    },
  },
  {
    name: 'temper', aliases: ['淬體', '淬体', '煉體', '炼体'], free: false, usage: 'temper [藥散|妖血|yes|melt <白裝> yes|mark <白裝>]', help: '在淬體聖地消耗白名單專屬淬體耗材（凡階淬體藥散、妖血、辟穀丹）或靈石淬鍊肉身；裝備／法寶／秘笈／任務物品與已鎖定物品（keep）硬性禁吃，稀缺高階耗材與白裝熔煉需加 yes 二次確認。',
    fn(me, arg, w) {
      w.d.body?.temper(me, arg || '');
    },
  },
  {
    name: 'stance', aliases: ['架勢', '架势', '法體架勢'], free: false, usage: 'stance <fa|ti|dual>', help: '切換戰鬥架勢：fa 法修禦寶、ti 體修硬扛、dual 法體連攜。',
    fn(me, arg, w) {
      w.d.body?.setStance(me, arg || '');
    },
  },
];
