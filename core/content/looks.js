// 要角外觀（圖形版專屬剪影用）。以原型代號或道侶代號指定，不用名稱比對。
export const LOOKS = Object.freeze(['hanli', 'nangongwan', 'mojuren', 'quhun', 'lihuayuan', 'xiangzhili', 'yuancha', 'yinyue', 'ziling', 'dayan', 'baohua', 'maliang', 'guhuojin', 'yudianzhu', 'yuanyao', 'bingfeng', 'lingyuling', 'xiedaoren']);

const BY_PROTO = {
  'w-lingjie-mojie/han-li-dacheng': 'hanli', 'w-xianjie-lunhui/lunhui-dianzhu': 'hanli', 'w-xianjie-lunhui/lunhui-lord': 'hanli',
  'w-lingjie-mojie/nangong-wan': 'nangongwan', 'w-renjie-yueguo/woman-nangong-wan': 'nangongwan', 'w-xianjie-jinyuan/bond-xj-nangong-wan': 'nangongwan',
  'w-renjie-jingzhou/rj-qixuan-rank1-1': 'mojuren', 'w-renjie-jingzhou/duoshe-mojuren': 'mojuren',
  'w-renjie-jingzhou/quhun-guard': 'quhun',
  'w-renjie-yueguo/rj-huangfeng-leader': 'lihuayuan',
  'w-renjie-dajin/xiang-zhili': 'xiangzhili',
  'w-lingjie-mojie/yuansha-huashen': 'yuancha', 'w-renjie-kunwu/yuancha-fenhun': 'yuancha', 'w-lingjie-mojie/yuancha-saint-remnant': 'yuancha', 'w-lingjie-mojie/yuansha-shengzu': 'yuancha', 'w-lingjie-mojie/yuansha-shengzu-huashen': 'yuancha',
  'w-lingjie-wilds/yinyue': 'yinyue',
  'w-lingjie-mojie/ziling': 'ziling', 'w-renjie-neixinghai/woman-ziling': 'ziling', 'w-xianjie-jinyuan/ziling': 'ziling',
  'w-renjie-dajin/rj-dayan-master': 'dayan',
  'w-lingjie-mojie/baohua-shizu': 'baohua', 'w-lingjie-mojie/bond-lj-baohua-avatar': 'baohua', 'w-lingjie-mojie/baohua-huashen': 'baohua',
  'w-lingjie-mojie/maliang': 'maliang',
  'w-xianjie-tianting/gu-huojin': 'guhuojin', 'w-xianjie-tianting/guhuojin': 'guhuojin',
  'w-lingjie-minghe/yu-dianzhu-thunder-peacock': 'yudianzhu',
  'w-renjie-neixinghai/woman-yuanyao': 'yuanyao', 'w-lingjie-tianyuan/yuanyao': 'yuanyao',
  'w-renjie-beiji/woman-bingfeng': 'bingfeng', 'w-lingjie-tianling/bond-lj-bingfeng-true': 'bingfeng',
  'w-renjie-neixinghai/woman-ling-yuling': 'lingyuling',
  'w-lingjie-mojie/xiedaoren': 'xiedaoren', 'w-xianjie-jinyuan/xiedaoren-immortal': 'xiedaoren',
};
const BY_PARTNER = {
  'rj-nangong-wan': 'nangongwan', 'xj-nangong-wan': 'nangongwan', 'rj-ziling': 'ziling', 'lj-ziling': 'ziling', 'lj-yinyue': 'yinyue',
  'lj-baohua-avatar': 'baohua', 'lj-baohua-shizu': 'baohua',
  'rj-yuanyao': 'yuanyao', 'lj-yuanyao': 'yuanyao',
  'rj-bingfeng': 'bingfeng', 'lj-bingfeng-true': 'bingfeng',
  'rj-ling-yuling': 'lingyuling',
};
export const LOOK_PROTOS = Object.freeze(Object.keys(BY_PROTO));
export const LOOK_PARTNERS = Object.freeze(Object.keys(BY_PARTNER));

export function lookOf(l) {
  if (!l || l.isPlayer) return null;
  if (l.isPuppet && !l.isAvatar) return l.puppetUnit === 'quhun' ? 'quhun' : null;
  return BY_PARTNER[l.partnerId] || BY_PROTO[l.protoId || l.id] || null;
}
