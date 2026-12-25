// TITLE_D：稱號的唯一發放入口。負責收進稱號匣、佩戴、文字敕封，並把演出資料送給網頁客戶端。
// 規則不在這裡：什麼時候給、有沒有特權由各系統決定。
import { titleLore } from '../content/title-lore.js';
import { SECT_TITLE_PERKS, sectTitleHoldings } from '../content/sect-titles.js';

export const SECT_TITLE_PERK_TEXT = `同門見你交手自動助陣・隨地兌換師門之物 ${Math.round(SECT_TITLE_PERKS.discount * 10)} 折・可換本門全部秘笈`;

export default {
  init(world) { this.world = world; },

  // 新得稱號回傳 true；已經有了回傳 false（不重播）。
  grant(p, title, { source = '', perk = '', wear = true } = {}) {
    if (!p || !title) return false;
    p.titles ||= [];
    if (p.titles.includes(title)) return false;
    p.titles.push(title);
    if (wear) p.title = title;
    const { theme, lore } = titleLore(title);
    p.tell?.(`\n{HIY}　　◆ 敕　封 ◆{NOR}${source ? `　{CYN}${source}{NOR}` : ''}\n{HIW}　　【${[...title].join(' ')}】{NOR}\n{YEL}　　${lore}{NOR}\n\n`);
    p.room?.()?.broadcast?.(`{HIY}一道金榜自天際垂落，${p.name}得封「${title}」！{NOR}\n`, p);
    if (p.session?.conn?.panels) p.session.data('title', { title, theme, lore, source, perk, worn: p.title === title, name: p.name });
    this.world.d.login?.sendVitals?.(p);
    this.world.d.ui?.push?.(p, 'titles');
    return true;
  },

  // 稱號匣：面板 ui titles
  list(p) {
    const held = new Set(sectTitleHoldings(p).map((h) => h.title));
    return {
      active: p.title || '',
      titles: (Array.isArray(p.titles) ? p.titles : []).map((title) => ({ title, ...titleLore(title), worn: title === p.title, perk: held.has(title) ? SECT_TITLE_PERK_TEXT : '' })),
    };
  },
};
