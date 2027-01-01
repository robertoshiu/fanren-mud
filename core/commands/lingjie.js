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
    usage: 'refine blood <真靈名> | refine puppet wuzi wuse-hanyan | refine fabao <極山|yuanhe-wujishan>',
    help: '《驚蟄十二變》血脈煉化（v115 引導鏈）：完成金悅仙子→天鵬試煉白璧／雷蘭→越隆老祖總綱三步後解鎖；於 aura: spirit_rich 靈脈密室輸入 refine blood <真血／真羽> 淬體煉化精血、解鎖真靈法相。v116 擴充：refine puppet wuzi wuse-hanyan（集齊五色寒焰升級五色寒焰・五子同心魔）；refine fabao <五座極山> 煉製極山、refine fabao yuanhe-wujishan 五山合一（元合五極山）。',
    fn(me, arg, w) {
      const L = w.d.lingjie;
      if (!L) return me.tell('靈界篇續作尚未開啟。\n');
      const raw = String(arg || '').trim();
      const FL = w.d.flame;
      if (FL && /^(puppet|傀儡|fabao|法寶|法宝)(\s|$)/i.test(raw)) {
        const out = FL.refine(me, raw);
        if (out !== null) return me.tell(out);
      }
      const m = raw.match(/^(?:blood|血|真血|真血煉化)?\s*(.*)$/i);
      return me.tell(L.refineBlood(me, m ? m[1].trim() : raw));
    },
  },
  {
    name: 'partner', aliases: ['雙修', '双修', '道侶', '道侣', '女修'], free: true,
    usage: 'partner [status|learn [yinlong|niepan]|practice [道侶] [丹藥]|active <女角>|bench <女角>|equip <女角> <裝備>|unequip <女角> <部位|all>|inspect <女角>] | dualcult <女角> | shuangxiu [道侶] [丹藥]',
    help: '《顛鳳培元功》女修雙修系統：partner learn 修成心法（消耗玉簡、L20+）；dualcult <女角> 收錄三界非掌門女修；在自家洞府或隨身空間輸入 shuangxiu [道侶] 或 partner practice [道侶] 可進行雙修修煉（類淬體 temper）；partner active <女角> 最多 5 人隨行出戰（房間實體化協戰＋可穿戴武器與防具）；partner bench <女角> 轉入後備欄提供 30% 背景被動。五重反哺 6%→12%→18%→25%→35%（L20/230/459/666/987；築基起特殊體質倍率生效，化神後備光環 ×1.30），已收錄道侶隨主人飛昇同步突破至 L4599。',
    fn(me, arg, w) {
      const P = w.d.partner;
      if (!P) return me.tell('雙修系統尚未開啟。\n');
      const out = P.command(me, arg);
      w.d.ui?.push?.(me, 'partner');
      if (out) return me.tell(out);
    },
  },
  {
    name: 'shuangxiu', aliases: ['共修', '同修', '合修', '雙修修煉', '双修修炼'], free: false,
    usage: 'shuangxiu [道侶名／id] [養元丹藥]',
    help: '在自家洞府或隨身空間（芥子空間／花枝空間／掌天洞天）與已收錄道侶雙修（類似淬體 temper）：消耗靈石或指定養元丹藥（回氣丹／凝元丹／回靈丹／培元丹／靈元丹），提升修為、基本功夫與特殊功夫經驗點數、丹田內力與道侶默契，並觸發古典雙修互動。',
    fn(me, arg, w) {
      const P = w.d.partner;
      if (!P) return me.tell('雙修系統尚未開啟。\n');
      P.dualCultivateSession(me, arg || '');
    },
  },
  {
    name: 'dualcult', aliases: ['收錄女修', '收录女修'], free: true,
    usage: 'dualcult <女角名／id>',
    help: '收錄道侶隨行作戰（需已 partner learn 且達 L20）：親至對方所在地，或自身等級達到對方等級即可。超過 5 人自動轉入後備欄（5 位隨行中每回合隨機 2 位出擊）。',
    fn(me, arg, w) {
      const P = w.d.partner;
      if (!P) return me.tell('雙修系統尚未開啟。\n');
      const out = P.dualcult(me, arg);
      w.d.ui?.push?.(me, 'partner');
      return me.tell(out);
    },
  },
  {
    name: 'flame', aliases: ['火焰', '五色寒焰', '五色寒焰魔陣', '噬靈天火', '噬灵天火'], free: true,
    usage: 'flame [status|absorb <寒焰／火焰素材>|fuse [qianlan shuangwugong]|infuse <兵器>]',
    help: '五色寒焰（乾藍／風離／黑水／玄玉／陰煞）全收集→refine puppet wuzi wuse-hanyan 升級五子同心魔；大火焰五階：乾藍冰焰→紫羅極火（flame fuse qianlan shuangwugong）→太陰真火→太陽精火→噬靈天火（flame fuse 三火合一＋靈族噬炎）。',
    fn(me, arg, w) {
      const FL = w.d.flame;
      if (!FL) return me.tell('火焰系統尚未開啟。\n');
      return me.tell(FL.command(me, arg));
    },
  },
  {
    name: 'consume', aliases: ['服用補根', '補靈根', '补灵根'], free: true,
    usage: 'consume <補根奇物> | consume check',
    help: '五行補靈根：金蛟王妖丹補金、萬年青木精魂補木、玄冰寒髓珠補水、九級火蛟妖丹補火、玄黃地心乳補土；也可輸入 consume check 檢核五行靈根缺口。',
    fn(me, arg, w) {
      const FL = w.d.flame;
      if (!FL) return me.tell('五行補根系統尚未開啟。\n');
      return me.tell(FL.consume(me, arg));
    },
  },
  {
    name: 'quhun', aliases: ['曲魂'], free: true,
    usage: 'quhun [status|upgrade|deploy|recall]',
    help: '人界開局跟班曲魂：玄骨上人強化進化鏈（凡軀鐵屍→血煉曲魂→玄骨煞妖曲魂→血煞魔屍曲魂），隨主人同步等級成長並主動承擔 30% 近戰傷害；也可 deploy <1-3> 曲魂。',
    fn(me, arg, w) {
      const R = w.d.renjie;
      if (!R) return me.tell('曲魂系統尚未開啟。\n');
      const out = R.quhun(me, arg);
      w.d.ui?.push?.(me, 'puppet');
      return me.tell(out);
    },
  },
  {
    name: 'mask', aliases: ['wuchang', '無常盟', '无常盟', '無常盟面具', '无常盟面具'], free: true,
    usage: 'mask [status|quest|accept <id>|trade|buy <item>|sell <item>|switch <代號>|auction ...|barter ...]',
    help: '仙界無常盟面具（v119＋v121）：於仙界任意非戰鬥房神念連線無常暗網。mask 看佩戴面具（青級／紅級）、代號、盟內積分與天庭警戒值；mask quest／accept 接取任務；mask trade／buy／sell 匿名交易；mask switch 貉十一 切換代號。v121 全仙域拍賣：mask auction 列出六大拍賣大會（黑風島／蜀天聖將／聚琨玉昆樓／黑鼬城／鎏金萬寶節／九元天字號秘拍）與壓軸競拍；mask auction search <關鍵字> 全品項 T1–T6 檢索；mask auction bid <lot_id> <金額> 壓軸競價（NPC 大能動態加價）；mask auction buy <物品> 現貨直購；mask auction ambush 反殺黑吃黑。主動以物易物：mask barter preview／new <A[,A2,+仙元石]> for <B> 以 A 換 B 自動配對四模式任務（同階託管／跨一階／跨二階／大跨度階梯換寶鍊），mask barter list／claim／cancel 交割或 100% 取回託管物。',
    fn(me, arg, w) {
      const W = w.d.wuchang;
      if (!W) return me.tell('無常盟面具系統尚未開啟。\n');
      return me.tell(W.command(me, arg));
    },
  },
];
