// 五子同心魔：操縱類實體道具的祭煉／解鎖圖譜（不是技能書，也不是法術）。
// 單獨成檔供人界、靈界與純靈界單機入口共用，避免純靈界打包整份人界 fanren-arts.js。
export const WUZI_PUPPET_TOME = Object.freeze({
  name: '《五子同心魔》煉魔圖譜',
  ids: Object.freeze([
    'wuzi-tongxinmo-manual', 'wuzi-tongxinmo manual', '五子同心魔圖譜', '五子同心魔煉魔圖譜', '《五子同心魔》煉魔圖譜',
    '五子同心魔秘笈', '《五子同心魔》秘笈', '五子同心魔卷軸', '五子圖譜', '五子魔匣', '魔匣', '魔幡', '五子同心魔',
  ]),
  unit: '卷', type: 'misc', value: 140000, weight: 1,
  puppetTome: Object.freeze({ unit: 'wuzi-tongxinmo', kind: 'deploy', control: true }),
  tome: Object.freeze({ unit: 'wuzi-tongxinmo', kind: 'deploy', requires: Object.freeze(['魔匣', '魔幡']) }),
  desc: '祭煉五子同心魔的操縱圖譜，記載以五子魔匣溫養、以五魔幡號令五魔合擊的法門；持有圖譜或魔匣、魔幡者可以 deploy 2 五子同心魔，令實體獨立出戰，佔 1 槽，萬不可當作自身法術研習。',
});

export default WUZI_PUPPET_TOME;
