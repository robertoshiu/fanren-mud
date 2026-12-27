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
