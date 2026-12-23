// 要角外觀（圖形版專屬剪影用）。以原型代號或道侶代號指定，不用名稱比對。
export const LOOKS = Object.freeze(['hanli', 'nangongwan', 'mojuren', 'quhun', 'lihuayuan', 'xiangzhili', 'yuancha', 'yinyue', 'ziling', 'dayan', 'baohua', 'maliang']);

const BY_PROTO = {
  'w-lingjie-mojie/han-li-dacheng': 'hanli', 'w-xianjie-lunhui/lunhui-dianzhu': 'hanli',
  'w-lingjie-mojie/nangong-wan': 'nangongwan', 'w-renjie-yueguo/woman-nangong-wan': 'nangongwan', 'w-xianjie-jinyuan/bond-xj-nangong-wan': 'nangongwan',
  'w-renjie-jingzhou/rj-qixuan-rank1-1': 'mojuren', 'w-renjie-jingzhou/duoshe-mojuren': 'mojuren',
  'w-renjie-jingzhou/quhun-guard': 'quhun',
  'w-renjie-yueguo/rj-huangfeng-leader': 'lihuayuan',
  'w-renjie-dajin/xiang-zhili': 'xiangzhili',
  'w-lingjie-mojie/yuansha-huashen': 'yuancha', 'w-renjie-kunwu/yuancha-fenhun': 'yuancha', 'w-lingjie-mojie/yuancha-saint-remnant': 'yuancha',
  'w-lingjie-wilds/yinyue': 'yinyue',
  'w-lingjie-mojie/ziling': 'ziling', 'w-renjie-neixinghai/woman-ziling': 'ziling', 'w-xianjie-jinyuan/ziling': 'ziling',
  'w-renjie-dajin/rj-dayan-master': 'dayan',
  'w-lingjie-mojie/baohua-shizu': 'baohua', 'w-lingjie-mojie/bond-lj-baohua-avatar': 'baohua',
  'w-lingjie-mojie/maliang': 'maliang',
};
const BY_PARTNER = {
  'rj-nangong-wan': 'nangongwan', 'xj-nangong-wan': 'nangongwan', 'rj-ziling': 'ziling', 'lj-ziling': 'ziling', 'lj-yinyue': 'yinyue', 'lj-baohua-avatar': 'baohua',
};
export const LOOK_PROTOS = Object.freeze(Object.keys(BY_PROTO));
export const LOOK_PARTNERS = Object.freeze(Object.keys(BY_PARTNER));

export function lookOf(l) {
  if (!l || l.isPlayer) return null;
  if (l.isPuppet && !l.isAvatar) return l.puppetUnit === 'quhun' ? 'quhun' : null;
  return BY_PARTNER[l.partnerId] || BY_PROTO[l.protoId || l.id] || null;
}
