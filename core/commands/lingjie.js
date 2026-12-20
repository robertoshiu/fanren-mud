// 《凡人修仙傳・靈界篇》續作指令：lingjie（狀態／三種開局／匯入）、blood（驚蟄真血）、
// transform（十二真靈法相）、wash（雷鳴洗靈池）、nirvana（梵聖涅槃三變）。
// 實際邏輯在 core/daemons/lingjie.js；此檔只做輸出與防呆。
export default [
  {
    name: 'lingjie', aliases: ['靈界', '灵界', 'fanren-mud', '續作', '续作', 'fanrenmud'], free: true,
    usage: 'lingjie [status|start new [root]|start local [root]|import <飛昇玉簡JSON>|blood|transform <真靈>|wash|yuanci|forms]',
    help: '《凡人修仙傳・靈界篇》fanren-mud 續作入口。lingjie 查看續作狀態（等級／境界鎖頂、出身、第二本命槽、四寶連攜、驚蟄真血、涅槃三變、仙界預留）。三種出身：lingjie start new [zhen|wind|thunder|ice|dark|tian]（預設飛昇 L987）、lingjie start local [root]（本土凡人 L1，靈氣 3x–5x）、lingjie import <本傳 HMAC 飛昇玉簡 JSON>（全額繼承本傳資產）。元磁神光為機緣秘術：lingjie yuanci 查看條件／參悟（五行靈根、元磁神山或本傳天星宮飛昇繼承），不屬任何常規門派。亦可由創角選單輸入 4／5／6，或直接使用 ascend import／ascend new／ascend mortal。',
    fn(me, arg, w) {
      const L = w.d.lingjie;
      if (!L) return me.tell('靈界篇續作尚未開啟。\n');
      return me.tell(L.command(me, arg));
    },
  },
  {
    name: 'blood', aliases: ['真血', '血譜', '血谱', '真靈精血', '真灵精血'], free: true,
    usage: 'blood [list|inspect <真靈>|absorb <真靈>]',
    help: '《驚蟄十二變》真靈血譜：blood list 檢視十二神獸／真靈真血收集與解鎖；blood inspect <真靈> 看被動與實戰神通；blood absorb <真靈> 於來源地（真靈血池、八荒王殿、雷鵬古巢、上古禁地、古傳送壇、廣寒殘門、涅槃殿）吸納未收集的真血。十二變：真龍、真鳳、游天鯤鵬、山嶽巨猿、五色孔雀、雷鵬、九天青鸞、玄武、騰蛇、麒麟、蜃龍、羅睺（可替換朱厭／霸下）。',
    fn(me, arg, w) {
      const L = w.d.lingjie;
      if (!L) return me.tell('靈界篇續作尚未開啟。\n');
      return me.tell(L.blood(me, arg));
    },
  },
  {
    name: 'transform', aliases: ['真靈法相', '真灵法相', '神獸變身', '神兽变身'], free: true,
    usage: 'transform <真靈名> | transform off',
    help: '於 aura: spirit_rich 靈界展開《驚蟄十二變》完整神獸法相：transform <真靈名>（例：transform 五色孔雀、transform 雷鵬、transform 羅睺 或 transform 朱厭 替換血脈）；transform 看目前法相；transform off 收起。需已收集該真靈精血並達指定等級；法相被動與實戰神通（真龍吐息、鳳火浴火、雷鵬與辟邪神雷 +25%、玄武反彈、蜃氣幻境等）立即生效。',
    fn(me, arg, w) {
      const L = w.d.lingjie;
      if (!L) return me.tell('靈界篇續作尚未開啟。\n');
      return me.tell(L.transform(me, arg));
    },
  },
  {
    name: 'wash', aliases: ['洗靈', '洗灵', '洗靈池', '洗灵池'], free: true,
    usage: 'wash | wash purify | wash awaken <wind|thunder|ice|dark>',
    help: '雷鳴大陸洗靈池：wash 查看主／副靈根、有效倍率與真血存量；wash purify 消耗 1 份真靈精血提純主靈根（純度 +8%，上限 200%）；wash awaken <wind|thunder|ice|dark> 額外覺醒 1 種副異靈根（終身一次，不可與主靈根同系）。偽靈根於大乘後期 L1688+ 觸發底蘊反超，與副靈根並用可後期逆襲。',
    fn(me, arg, w) {
      const L = w.d.lingjie;
      if (!L) return me.tell('靈界篇續作尚未開啟。\n');
      return me.tell(L.wash(me, arg));
    },
  },
  {
    name: 'nirvana', aliases: ['fansheng', '涅槃三變', '涅槃三变', '梵聖真魔功', '梵圣真魔功'], free: true,
    usage: 'nirvana [status|learn]',
    help: '查看《梵聖真魔功》終極魔相「三頭六臂・涅槃三變」狀態。達大乘期（L1688+）親至魔界聖域涅槃始祖殿，ask 涅槃始祖 about 梵聖真魔功（或 nirvana learn）即可補全；永久增幅物理／法術傷害、法寶傷害與減傷，與驚蟄十二變、六格神識御寶輪盤共鳴。',
    fn(me, arg, w) {
      const L = w.d.lingjie;
      if (!L) return me.tell('靈界篇續作尚未開啟。\n');
      const raw = String(arg || '').trim();
      if (/^(learn|學習|学习|補全|补全|參悟|参悟)$/i.test(raw)) {
        const room = me.room?.()?.id;
        if (room !== 'w-lingjie-mojie/nirvana-palace') {
          return me.tell('補全涅槃三變須親至魔界聖域涅槃始祖殿，ask 涅槃始祖 about 梵聖真魔功。\n');
        }
        return me.tell(L.learnNirvana(me));
      }
      return me.tell(L.nirvanaText(me));
    },
  },
  {
    name: 'refine', aliases: ['煉化', '炼化', '真血煉化'], free: true,
    usage: 'refine blood <真靈名> | refine',
    help: '《驚蟄十二變》血脈煉化（v115 引導鏈）：完成金悅仙子→天鵬試煉白璧／雷蘭→越隆老祖總綱三步後解鎖；於 aura: spirit_rich 靈脈密室輸入 refine blood <真血／真羽>，耗時 1 回合淬體煉化精血、解鎖對應真靈法相（4 變雙相切換、8 變真靈威壓、12 變十二真靈合一）。refine 或 refine blood 查看引導進度。',
    fn(me, arg, w) {
      const L = w.d.lingjie;
      if (!L) return me.tell('靈界篇續作尚未開啟。\n');
      const raw = String(arg || '').trim();
      const m = raw.match(/^(?:blood|血|真血|真血煉化)?\s*(.*)$/i);
      return me.tell(L.refineBlood(me, m ? m[1].trim() : raw));
    },
  },
];
