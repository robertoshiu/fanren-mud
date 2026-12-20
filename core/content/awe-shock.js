export const AWE_SHOCK_TYPE = 'awe_shock';
export const AWE_SHOCK_ROUNDS = Object.freeze({
  wuxing: 2,
  yuanci: 3,
  shiling: 3,
});

export const WUXING_FLAME_AWE = Object.freeze([
  {
    key: 'qianlan',
    name: '乾藍冰焰',
    text: '五魔齊嘯，口中猛然噴出一團幽藍深邃的『乾藍冰焰』，虛空瞬間凝出萬道藍冰霜花！{target} 眼見連元嬰都能煉化的傳說異火近在咫尺，頓時駭得魂飛魄散、僵立原地，整整 2 回合竟驚呆得忘了催動法力！',
  },
  {
    key: 'fengli',
    name: '風離冰焰',
    text: '五子同心魔身形化影，捲起青白交織的『風離冰焰』化作寒風龍捲席捲全場！{target} 被那股足以撕裂靈域的極寒罡風震懾得心神失守，呆愣當場 2 回合毫無反應！',
  },
  {
    key: 'heishui',
    name: '黑水冰焰',
    text: '漆黑如墨的『黑水冰焰』自五魔口中奔湧而出，所過之處連靈氣都被凍結沉墜！{target} 望著如淵獄傾瀉般的墨黑奇焰，瞳孔驟縮、手腳發軟，驚駭呆滯足足 2 回合！',
  },
  {
    key: 'xuanyu',
    name: '玄玉寒焰',
    text: '五魔聯手結陣，激射出晶瑩奪目的『玄玉寒焰』，漫天玉白寒芒將方圓百丈化為萬載玄冰琉璃界！{target} 被這等驚世駭俗的極寒神通震得目瞪口呆，2 回合內完全喪失反擊念頭！',
  },
  {
    key: 'yinsha',
    name: '陰煞寒焰',
    text: '伴隨五聲淒厲魔嘯，碧灰森冷的『陰煞寒焰』驟然吞沒天穹，陰寒魔威直逼神魂本源！{target} 臉色劇變、神識瞬間一片空白，竟被這股鬼神難測的寒焰嚇傻在原地整整 2 回合！',
  },
]);

export const YUANCI_AWE_TEXT = Object.freeze(
  '你雙手掐訣催動元磁神山，一道五色交融、瞬息化為深邃灰芒的宏大『元磁神光』橫掃天際！天地五行頓時倒轉失序，{target} 祭出的法寶靈光霎時黯淡墜落，整個人如遭雷擊般呆立當場，滿臉不可置信地望著那道鎮壓五行的灰芒，竟被這股通天徹地的宏大威勢震得徹底失神，整整 3 回合毫無還手之力！',
);

export const SHILING_AWE_TEXT = Object.freeze(
  '你神念一動，太陰、太陽與紫羅三焰轟然合流，混沌級萬火之王『噬靈天火』化作一隻遮天蔽日的五色火鳳仰天長鳴！焚天煮海、吞噬萬靈的滅世火威瞬間籠罩乾坤，{target} 只覺神識劇震、體內靈力狂瀉，被這股根本不屬於此界的無上天火徹底嚇傻，雙目呆滯僵立原地足足 3 回合動彈不得！',
);

export function fillAweText(tpl, targetName) {
  return String(tpl || '').replace(/\{target\}/g, targetName || '對手');
}
