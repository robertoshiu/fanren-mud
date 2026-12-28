// 法寶出手效果（神識御寶）：每回合一次，免費、不佔玩家出招。
// strike 重擊｜seal 鎮封（傷害並讓對手停手一回合，對首領四成機率）｜ward 護體（數回合減傷）
// restore 回復氣血或內力｜haste 縮短絕招冷卻。mult 為傷害倍率，cd 為冷卻回合。
const strike = (mult, cd) => ({ type: 'strike', mult, cd });
const seal = (mult, cd) => ({ type: 'seal', mult, cd });
const ward = (reduce, rounds, cd) => ({ type: 'ward', reduce, rounds, cd });
const restore = (hp, neili, cd) => ({ type: 'restore', hp, neili, cd });
const haste = (rounds, cd) => ({ type: 'haste', rounds, cd });

export const FABAO_EFFECTS = Object.freeze({
  'xutian-ding': ward(0.3, 3, 7),
  'fenglei-chi': ward(0.4, 2, 6),
  'yuanci-shenshan': seal(1.0, 5),
  'ganlan-bingyan': seal(1.1, 5),
  'shanhe-zhu': seal(1.2, 6),
  'pingtian-chi': strike(1.6, 4),
  'xuantian-zhanling': strike(2.6, 6),
  'baling-chi': seal(1.3, 6),
  'qingyuan-gujian': strike(1.4, 3),
  'qixing-yueren': strike(1.4, 3),
  'qinglong-zhantao': strike(1.7, 4),
  'xueyu-xiuluo-dao': strike(1.8, 4),
  'xuantian-ruyi-ren': strike(2.0, 5),
  'xuantian-xianteng-bian': seal(1.2, 5),
  'bingpo-hanjing-suo': seal(1.1, 5),
  'wanling-fulong-bian': seal(1.2, 5),
  'leiluo-zhentian-gun': seal(1.4, 6),
  'jinlei-zhuzhang': restore(0.1, 0, 6),
  'potian-chui': seal(1.5, 6),
  'zhuque-huan': strike(1.3, 3),
  'jingang-quan-huan': strike(2.0, 5),
  'qiyan-shan': strike(1.7, 4),
  'zhenlei-gu': seal(1.3, 6),
  'xuantian-hulu': restore(0, 0.2, 5),
  'yuanhe-wuji-shan': ward(0.35, 3, 7),
  'heifeng-qi': ward(0.25, 3, 6),
  'zixiao-sword': strike(1.5, 4),
  'tianpeng-spear': strike(1.5, 4),
  'ziyan-ding': ward(0.25, 3, 7),
  'zhenmo-suo': seal(1.3, 6),
  'liuji-banner': seal(1.2, 6),
  'qianlan-ding': strike(1.8, 5),
  'jiugong-tiangan-tu': ward(0.3, 3, 7),
  'jinfuzi-mu-ren': strike(1.2, 2),
  'xuanyin-jushou-fan': strike(1.5, 4),
  'liudao-moyin': seal(1.2, 6),
  'miejianzhu': strike(2.5, 8),
  'suiyue-shendeng': haste(3, 6),
  'liudao-lunhui-pan': restore(0.3, 0, 10),
  'dongyi-shenmu-zhang': seal(1.6, 6),
  'yingang-liekong-ren': strike(2.2, 5),
  'jinyuan-fenguang-jian': strike(2.1, 5),
  'wuse-bingyan': seal(2.2, 4),
  // v155 補登 6 件既有原著重寶＋新增 12 件經典法寶
  'zhongshui-zhenlun': seal(2.1, 5),
  'zhenyan-baolun': haste(3, 6),
  'pojie-zhu': strike(2.2, 5),
  'mozu-xuefan': strike(2.3, 5),
  'tiange-fu': ward(0.32, 3, 6),
  'wuse-kongque-yu': ward(0.28, 3, 6),
  'sanyan-shan': strike(1.85, 5),
  'qingning-jing': ward(0.26, 3, 6),
  'huanglin-jia': ward(0.30, 3, 7),
  'hunyuan-bo': ward(0.24, 2, 5),
  'guiluo-fan': seal(1.35, 5),
  'wulong-duo': strike(1.35, 3),
  'guanghan-yi': seal(1.75, 5),
  'wanyao-fan': strike(1.9, 5),
  'musheng-zhu': restore(0.18, 0.08, 6),
  'xingyue-baojing': ward(0.36, 3, 6),
  'tianhu-huaxuedao': strike(2.45, 5),
  'taiyi-danlu': restore(0.22, 0.22, 7),
  // v157 天雲十三族／廣寒界 8 件原著法寶
  'bikong-san': ward(0.34, 3, 6),
  'tiangang-yin': seal(1.75, 5),
  'jinglin-dun': ward(0.28, 3, 5),
  'tianwai-mojia': ward(0.38, 3, 6),
  'taiyi-qingshan': seal(1.95, 5),
  'wanjian-tu': strike(2.05, 4),
  'jindu-jinling-pan': seal(1.65, 5),
  'xuanguang-ren': strike(1.90, 4),
});

// 本命飛劍溫養到 3 層後的大庚劍陣（本命槽，不佔輪盤）。
export const DAGENG_ARRAY = Object.freeze({ name: '大庚劍陣', base: 1.6, perTemper: 0.15, cd: 5 });

export function effectText(e) {
  if (!e) return '';
  const cd = `冷卻 ${e.cd} 回合`;
  if (e.type === 'strike') return `重擊 ×${e.mult}，${cd}`;
  if (e.type === 'seal') return `鎮封 ×${e.mult}（令對手停手一回合），${cd}`;
  if (e.type === 'ward') return `護體減傷 ${Math.round(e.reduce * 100)}%（${e.rounds} 回合），${cd}`;
  if (e.type === 'restore') return `回復${e.hp ? `氣血 ${Math.round(e.hp * 100)}%` : ''}${e.neili ? `內力 ${Math.round(e.neili * 100)}%` : ''}，${cd}`;
  return `絕招冷卻縮短 ${e.rounds} 回合，${cd}`;
}
