// v135 身外化身指令（avatar）：
// 1) avatar refine 曲魂：分魂煉化曲魂入化身名冊，解鎖 quhun-yinji 印記與 avatar capture 權限；
// 2) avatar capture <掌門名>：自同房屍體煉化已擊殺的掌門／副手為身外化身；
// 3) avatar deploy <1-5> <化身名>：共用五格部署槽，部署期間原駐地停刷；
// 4) avatar recall <1-5> / avatar release <名>：解除部署即刻觸發原駐地回歸重生。
import { swallow } from '../optional.js';

function ensureAvatarState(p) {
  p.fanren ||= {};
  if (typeof p.fanren.avatarUnlocked !== 'boolean') p.fanren.avatarUnlocked = false;
  if (!p.fanren.avatars || typeof p.fanren.avatars !== 'object' || Array.isArray(p.fanren.avatars)) {
    p.fanren.avatars = {};
  }
  if (!Array.isArray(p.fanren.slots)) p.fanren.slots = [null, null, null, null, null];
  while (p.fanren.slots.length < 5) p.fanren.slots.push(null);
  return p.fanren;
}

function findAvatarByRef(f, ref) {
  const raw = String(ref || '').trim();
  if (!raw) return null;
  const low = raw.toLowerCase();
  for (const [k, av] of Object.entries(f.avatars || {})) {
    if (!av) continue;
    if (k.toLowerCase() === low || String(av.protoId || '').toLowerCase() === low || av.name === raw || String(av.name || '').includes(raw)) {
      return av;
    }
  }
  return null;
}

export default [
  {
    name: 'avatar',
    aliases: ['化身', '身外化身'],
    free: true,
    usage: 'avatar [status|refine 曲魂|capture <掌門名>|deploy <1-5> <名>|recall <1-5>|equip <槽|名> <裝備>|unequip <槽|名> <部位|all>|heal <槽|名|all>|release <名>]',
    help: '身外化身系統：先達 L230+ 並習得《大衍決》或《玄陰經》（或持有《玄陰煉屍秘卷》／分魂玉簡）執行 avatar refine 曲魂；之後擊殺掌門可 avatar capture <名> 收服為身外化身，並共用五格部署槽。部署期間原駐地停刷、房間顯示【化身】<掌門名> 並可協戰／穿裝／回血，解除部署即刻歸位重生。',
    fn(me, arg, w) {
      const f = ensureAvatarState(me);
      const raw = String(arg || '').trim();
      const parts = raw ? raw.split(/\s+/) : [];
      const head = (parts[0] || '').toLowerCase();
      const rest = parts.slice(1).join(' ').trim();

      if (!raw || /^(status|list|名冊|查看)$/i.test(head)) {
        const list = Object.values(f.avatars);
        const lines = [
          `{HIM}══════ 身外化身名冊（${f.avatarUnlocked ? '已開啟掌門煉化權限' : '未開啟：請先 avatar refine 曲魂'}）══════{NOR}`,
          `  已煉化化身（${list.length}）：${list.map((a) => `【化身】${a.name}(L${w.d?.fanren?.puppetLevelFor ? w.d.fanren.puppetLevelFor(me) : Math.max(1, Math.floor((w.d?.fanren?.levelOf?.(me) || me.level || 1) * 0.9))} HP ${a.hp}/${a.maxHp})`).join('、') || '（空）'}`,
          `  五格部署槽（每回合隨機 3 槽出擊）：${[0, 1, 2, 3, 4].map((i) => {
            const s = f.slots[i];
            return `[${i + 1}] ${s ? (s.kind === 'avatar' ? `【化身】${s.name}(HP ${s.hp}/${s.maxHp})` : s.name || s.unit) : '空'}`;
          }).join(' ｜ ')}`,
          '  指令：avatar refine 曲魂｜avatar capture <掌門名>｜avatar deploy <1-5> <名>｜avatar recall <1-5>｜avatar equip/unequip/heal｜avatar release <名>',
        ];
        return me.tell(lines.join('\n') + '\n');
      }

      if (/^(mode|模式|攻伐|替劫)$/i.test(head)) {
        if (!w.d?.fanren?.avatar) return me.tell('化身模式系統尚未就緒。\n');
        return me.tell(w.d.fanren.avatar(me, raw));
      }

      if (/^(equip|裝備|装备|穿戴)$/i.test(head)) {
        if (parts.length < 3) return me.tell('用法：avatar equip <槽|名> <裝備>\n');
        const r = w.d?.fanren?.equipPuppet?.(me, parts[1], parts.slice(2).join(' '));
        if (!r) return me.tell('化身裝備系統尚未就緒。\n');
        return me.tell((r.ok ? r.msg : r.error) + '\n');
      }

      if (/^(unequip|卸下|脫下|脱下)$/i.test(head)) {
        if (parts.length < 3) return me.tell('用法：avatar unequip <槽|名> <部位|all>\n');
        const r = w.d?.fanren?.unequipPuppet?.(me, parts[1], parts.slice(2).join(' '));
        if (!r) return me.tell('化身裝備系統尚未就緒。\n');
        return me.tell((r.ok ? r.msg : r.error) + '\n');
      }

      if (/^(heal|repair|修復|修复|回血|補血|补血)$/i.test(head)) {
        const r = w.d?.fanren?.repairPuppet?.(me, rest || 'all');
        if (!r) return me.tell('化身修復系統尚未就緒。\n');
        return me.tell((r.ok ? r.msg : r.error) + '\n');
      }

      if (/^(inspect|view|詳情)$/i.test(head)) {
        const t = w.d?.fanren?._resolvePuppetSlot?.(me, rest);
        if (!t) return me.tell(`找不到已部署的化身或傀儡「${rest}」。\n`);
        return me.tell(w.d.fanren.inspectPuppetText(me, t.idx));
      }

      if (/^(refine|煉化|炼化)$/i.test(head)) {
        if (rest && !/曲魂|quhun/i.test(rest)) return me.tell('目前僅能先分魂煉化初始傀儡「曲魂」（avatar refine 曲魂）。\n');
        const L = Number(w.d?.leveling?.levelOf?.(me) || me.level || 1);
        const hasArt = (Number(me.skills?.['rj-dayan-jue']) || 0) > 0
          || (Number(me.skills?.['dayan-jue']) || 0) > 0
          || (Number(me.skills?.['rj-xuanyin-jing']) || 0) > 0
          || (Number(me.skills?.['xuanyin-jing']) || 0) > 0;
        const hasItem = (me.inv || []).some((it) => /玄陰煉屍|分魂玉簡|xuanyin-lianji-juan|fenhun/.test(`${it.name || ''} ${it.protoId || ''}`));
        if (!hasItem && (L < 230 || !hasArt)) {
          return me.tell(`分魂煉化曲魂需滿足二擇一：A) L230+ 且習得《大衍決》／《玄陰經》（目前 L${L}）；B) 持有《玄陰煉屍秘卷》或分魂玉簡。\n`);
        }
        const qInfo = w.d?.renjie?.quhunInfo?.(me);
        const qStage = Number(qInfo?.stage || me.quhun?.stage) || 1;
        const qName = qInfo?.name || '曲魂';
        const qMaxHp = qInfo?.maxHp || 800 * qStage;
        f.avatarUnlocked = true;
        me.marks ||= {};
        me.marks['quhun-yinji'] = true;
        // 僅記錄神識印記與進階狀態，不覆蓋或複製已部署的進階曲魂（血煞曲魂等）
        f.avatars.quhun = {
          protoId: 'quhun',
          name: qName,
          homeRoom: null,
          family: null,
          skills: { [qInfo?.form || '凡軀鐵骨']: Math.max(10, qStage * 50) },
          baseLevel: Math.max(L, 1),
          stage: qStage,
          hp: qMaxHp,
          maxHp: qMaxHp,
          equip: {},
        };
        try { w.d?.ui?.push?.(me, 'puppet'); } catch (err) { swallow('avatar.fn', err); /* 選配 */ }
        return me.tell(`{HIM}【曲魂分魂煉化成功】{NOR}一縷神識印入曲魂識海，解鎖印記「曲魂神識印記（quhun-yinji）」！\n  曲魂已記入化身名冊（第 ${qStage} 階），並正式開啟「掌門身外化身煉化」權限（avatar capture <掌門名>）。\n`);
      }

      if (/^(capture|收服|拘魂)$/i.test(head)) {
        if (!f.avatarUnlocked) return me.tell('尚未完成曲魂分魂煉化，無法收服掌門為身外化身；請先執行 avatar refine 曲魂。\n');
        const room = me.room();
        const corpses = (room?.inv || []).filter((it) => it && it.type === 'corpse' && it.capturableMaster);
        const target = rest
          ? corpses.find((c) => c.capturableMaster.name === rest || String(c.capturableMaster.name || '').includes(rest))
          : corpses[0];
        if (!target) return me.tell(`房間內沒有可煉化的掌門屍體${rest ? `（${rest}）` : ''}。\n`);
        const m = target.capturableMaster;
        delete target.capturableMaster;
        const maxHp = Math.max(1000, (Number(m.level) || 100) * 20);
        f.avatars[m.protoId] = {
          protoId: m.protoId,
          name: m.name,
          homeRoom: m.homeRoom || null,
          family: m.family || null,
          skills: { ...(m.skills || {}) },
          baseLevel: Number(m.level) || 1,
          hp: maxHp,
          maxHp,
          equip: {},
        };
        try { w.d?.ui?.push?.(me, 'puppet'); } catch (err) { swallow('avatar.fn', err); /* 選配 */ }
        return me.tell(`{HIM}【身外化身煉化成功】{NOR}你將【${m.name}】的殘魂煉入化身名冊！輸入 {HIW}avatar deploy 1 ${m.name}{HIM} 即可部署（部署期間原駐地停刷）。\n`);
      }

      if (/^(deploy|部署|出戰)$/i.test(head)) {
        const slotIdx = Number(parts[1]) - 1;
        const nameRef = parts.slice(2).join(' ').trim();
        if (!Number.isInteger(slotIdx) || slotIdx < 0 || slotIdx > 4 || !nameRef) {
          return me.tell('用法：avatar deploy <1-5> <化身名>\n');
        }
        // 曲魂（含血煞曲魂／玄陰曲魂／化神曲魂）統一走進階傀儡部署，避免覆蓋進階形態
        if (/曲魂|quhun/i.test(nameRef)) {
          return me.tell(w.d.fanren.deploy(me, `${slotIdx + 1} quhun`));
        }
        const av = findAvatarByRef(f, nameRef);
        if (!av) return me.tell(`化身名冊中找不到「${nameRef}」。\n`);
        const posted = w.d?.cave?.findGuardAssignment?.(me, 'avatar', av.protoId);
        if (posted) return me.tell(`「${av.name}」目前派駐於洞府【${posted.cave.name}】擔任護衛，無法同時部署隨行；請先輸入 cave unguard ${av.name} 撤回。\n`);
        if (f.slots.some((s, i) => i !== slotIdx && s && s.kind === 'avatar' && s.protoId === av.protoId)) {
          return me.tell(`【${av.name}】已在其他部署槽中。\n`);
        }
        const old = f.slots[slotIdx];
        if (old?.kind === 'avatar' && old.protoId !== av.protoId) {
          w.d?.fanren?._syncAvatarSlot?.(me, old);
          try { if (old.protoId !== 'quhun') w.respawnProtoAtHome?.(old.protoId); } catch (err) { swallow('avatar.fn', err); /* 選配 */ }
        } else if (old && old.kind !== 'avatar') {
          w.d?.fanren?._returnSlotEquip?.(me, old);
        }
        const effLv = w.d?.fanren?.puppetLevelFor
          ? w.d.fanren.puppetLevelFor(me)
          : Math.max(1, Math.floor((Number(w.d?.fanren?.levelOf?.(me) || me.level || 1)) * 0.9));
        const maxHp = w.d?.fanren?.avatarScaledMaxHp
          ? w.d.fanren.avatarScaledMaxHp(me, av, effLv, av.equip || {})
          : Math.max(1000, effLv * 20);
        const hp = Math.max(0, Math.min(maxHp, Number.isFinite(Number(av.hp)) ? Number(av.hp) : maxHp));
        f.slots[slotIdx] = {
          kind: 'avatar',
          unit: av.protoId,
          id: av.protoId,
          protoId: av.protoId,
          name: av.name,
          homeRoom: av.homeRoom || null,
          family: av.family || null,
          skills: { ...(av.skills || {}) },
          mode: f.avatarMode || '攻伐',
          hp,
          maxHp,
          baseLevel: Number(av.baseLevel) || 1,
          level: effLv,
          equip: av.equip && typeof av.equip === 'object' ? { ...av.equip } : {},
        };
        try { w.d?.fanren?.syncPuppetEntities?.(me); } catch (err) { swallow('avatar.fn', err); /* 選配 */ }
        try { w.d?.ui?.push?.(me, 'puppet'); } catch (err) { swallow('avatar.fn', err); /* 選配 */ }
        try { w.d?.login?.sendRoom?.(me); } catch (err) { swallow('avatar.fn', err); /* 選配 */ }
        return me.tell(`{HIG}已將【化身】${av.name}（L${effLv}，HP ${hp}/${maxHp}）部署至第 ${slotIdx + 1} 槽！${av.protoId !== 'quhun' ? '（部署期間原駐地停刷）' : ''}{NOR}\n`);
      }

      if (/^(recall|收回|解除)$/i.test(head)) {
        const slotIdx = Number(parts[1]) - 1;
        if (!Number.isInteger(slotIdx) || slotIdx < 0 || slotIdx > 4) return me.tell('用法：avatar recall <1-5>\n');
        const slot = f.slots[slotIdx];
        if (!slot) return me.tell(`第 ${slotIdx + 1} 槽目前為空。\n`);
        if (slot.kind === 'avatar' && slot.protoId) {
          w.d?.fanren?._syncAvatarSlot?.(me, slot);
        } else {
          w.d?.fanren?._returnSlotEquip?.(me, slot);
        }
        f.slots[slotIdx] = null;
        if (slot.kind === 'avatar' && slot.protoId && slot.protoId !== 'quhun') {
          try { w.respawnProtoAtHome?.(slot.protoId); } catch (err) { swallow('avatar.fn', err); /* 選配 */ }
        }
        try { w.d?.fanren?.syncPuppetEntities?.(me); } catch (err) { swallow('avatar.fn', err); /* 選配 */ }
        try { w.d?.ui?.push?.(me, 'puppet'); } catch (err) { swallow('avatar.fn', err); /* 選配 */ }
        try { w.d?.login?.sendRoom?.(me); } catch (err) { swallow('avatar.fn', err); /* 選配 */ }
        return me.tell(`{CYN}已收回第 ${slotIdx + 1} 槽【${slot.kind === 'avatar' ? `化身・${slot.name}` : (slot.name || slot.unit)}】${slot.kind === 'avatar' && slot.protoId !== 'quhun' ? '，原掌門已解除鎖定並歸位駐地重生。' : '。'}{NOR}\n`);
      }

      if (/^(release|釋放)$/i.test(head)) {
        const av = findAvatarByRef(f, rest);
        if (!av) return me.tell(`化身名冊中找不到「${rest}」。\n`);
        const posted = w.d?.cave?.findGuardAssignment?.(me, 'avatar', av.protoId);
        if (posted) return me.tell(`「${av.name}」正在洞府【${posted.cave.name}】守衛，請先輸入 cave unguard ${av.name} 撤回再釋放。\n`);
        const returned = [];
        for (let i = 0; i < f.slots.length; i++) {
          if (f.slots[i]?.kind === 'avatar' && f.slots[i].protoId === av.protoId) {
            if (w.d?.fanren?._returnSlotEquip) returned.push(...w.d.fanren._returnSlotEquip(me, f.slots[i]));
            f.slots[i] = null;
          }
        }
        if (av.equip && Object.keys(av.equip).length && w.d?.fanren?._returnSlotEquip) {
          returned.push(...w.d.fanren._returnSlotEquip(me, av));
        }
        delete f.avatars[av.protoId];
        if (av.protoId !== 'quhun') {
          try { w.respawnProtoAtHome?.(av.protoId); } catch (err) { swallow('avatar.fn', err); /* 選配 */ }
        }
        try { w.d?.fanren?.syncPuppetEntities?.(me); } catch (err) { swallow('avatar.fn', err); /* 選配 */ }
        try { w.d?.ui?.push?.(me, 'puppet'); } catch (err) { swallow('avatar.fn', err); /* 選配 */ }
        if (returned.length) try { w.d?.ui?.push?.(me, 'inv'); } catch (err) { swallow('avatar.fn', err); /* 選配 */ }
        try { w.d?.login?.sendRoom?.(me); } catch (err) { swallow('avatar.fn', err); /* 選配 */ }
        return me.tell(`{CYN}已釋放身外化身【${av.name}】${returned.length ? `（退回裝備：${returned.join('、')}）` : ''}，原駐地重生鎖定已解除。{NOR}\n`);
      }

      return me.tell('用法：avatar [status|refine 曲魂|capture <掌門名>|deploy <1-5> <名>|recall <1-5>|equip <槽|名> <裝備>|unequip <槽|名> <部位|all>|heal <槽|名|all>|release <名>]\n');
    },
  },
];
