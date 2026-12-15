// 世界內容總表：所有區域、武功、表情、說明。

import common from './zones/common.js';
import village from './zones/village.js';
import capital from './zones/capital.js';
import mountains from './zones/mountains.js';
import wilds from './zones/wilds.js';
import ruins from './zones/ruins.js';
import ghost from './zones/ghost.js';
import starport from './zones/starport.js';
import tower from './zones/tower.js';
import eastwood from './zones/eastwood.js';
import abyss from './zones/abyss.js';
import peak from './zones/peak.js';
import hasuha from './zones/hasuha.js';
import gate from './zones/gate.js';
import wPili from './zones/w-pili.js';
import wEastern from './zones/w-eastern.js';
import wDream from './zones/w-dream.js';
import wJianghu from './zones/w-jianghu.js';
import wXiake from './zones/w-xiake.js';
import wFengyun from './zones/w-fengyun.js';
import wLost from './zones/w-lost.js';
import wKok from './zones/w-kok.js';
import wXiuzhen from './zones/w-xiuzhen.js';
import sims from './sims.js';
import skills from './skills.js';
import emotes from './emotes.js';
import help from './help.js';
import poems from './poems.js';

export default {
  zones: [common, village, capital, mountains, wilds, ruins, ghost, starport, tower, eastwood, abyss, peak, hasuha, gate, wEastern, wDream, wJianghu, wXiake, wFengyun, wLost, wPili, wKok, wXiuzhen, sims],
  skills,
  emotes,
  help,
  poems,
};
