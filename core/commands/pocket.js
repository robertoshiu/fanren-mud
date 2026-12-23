// 玩家專屬空間指令：pocket [status|enter|leave|tp|open|refine]
export default [
  {
    name: 'pocket',
    aliases: ['空間', '空间', '洞天', '芥子'],
    free: true,
    help: '管理三階隨身專屬空間（芥子空間／花枝空間／掌天洞天）：pocket enter｜pocket leave｜pocket tp <房>｜pocket open｜pocket refine。',
    fn(me, arg, ctx) {
      const P = (ctx?.world || me?.world)?.d?.pocket;
      if (!P) return ctx?.tell ? ctx.tell('隨身空間系統未啟用。\n') : me.tell('隨身空間系統未啟用。\n');
      me.tell(P.command(me, arg));
    },
  },
];
