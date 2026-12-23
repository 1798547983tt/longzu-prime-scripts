// 龙族远程正文 core-qianchenhuixiang.js 1.0.2
import { registerMvuSchema } from 'https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js';
/* 龙族核心 · 前尘回响·唯君忘川（独立官方扩展模块 · ADR-0009）
 * 完全剥离自 龙族ZOD，通过 window.LZExt.registerCore 接入：
 *   1. 契约不变量：群像携前世记忆重生，唯独当世主角失忆（失忆恒为 true），严格从重生名单、前世因果与故人动向中剔除主角全部身份与别名；
 *   2. 分支过滤：规模="全员" 时按当前正典分支过滤 132 人总表（旧版线/共享 124 人，剔除 4B 独占角色；重启线剔除 4A/5A 独占角色），无 120 人截断上限；
 *   3. 零截断与不可变守卫：前世总纲、前世因果、前尘碎片手记全程零字数上限；开局锁定的规模、名单、总纲与“开局设定”因果严禁 AI 篡改；
 *   4. 防剧透投影：project() 绝不向提示词泄露 未知隐情，且仅投影当前在场（人物[id].在场 === true）故人的前世因果与动向；
 *   5. 界面与正文：挂载状态栏「前尘」页签（支持玩家随时添加/删除前尘线索手记）与正文 `<前尘>` 宿命残响渲染块。
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    const mod = factory();
    if (root) root.LZCorePastEchoes = mod;
    mod.autoRegister(root);
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const CORE_ID = '前尘回响·唯君忘川';
  const ECHO_TIERS = [
    [90, '劫渊临头'],
    [70, '修罗漩涡'],
    [45, '前尘迫近'],
    [20, '故影暗投'],
    [0, '忘川微澜'],
  ];
  const INSIGHT_TIERS = [
    [90, '今我执棋'],
    [70, '隔世洞明'],
    [45, '残影拼图'],
    [20, '违和初觉'],
    [0, '懵懂初见'],
  ];
  const SCALES = ['全员', '名单', '阵营'];
  const STANCES = ['暗中护道', '试探接近', '抢夺机缘', '爱恨交织', '执念失控', '蓄意索命', '暗中观察'];
  const EXPOSURES = ['未露破绽', '言行违和', '半明心迹', '已摊牌'];
  const FRAG_STAGES = ['违和', '残响', '推论', '实证', '误判', '玩家手记'];

  const MAX_ECHO_STEP = 40;
  const MAX_INSIGHT_STEP = 30;
  const MAX_HIDDEN_BONDS = 2;

  function isObj(v) {
    return !!v && typeof v === 'object' && !Array.isArray(v);
  }

  function cleanStr(v) {
    return typeof v === 'string' ? v : v == null ? '' : String(v);
  }

  function clampInt(v, lo, hi, def) {
    const n = Number(v);
    if (!Number.isFinite(n)) return def;
    return Math.min(hi, Math.max(lo, Math.round(n)));
  }

  function tierOf(table, score) {
    const n = clampInt(score, 0, 100, 0);
    for (const [min, label] of table) {
      if (n >= min) return label;
    }
    return table[table.length - 1][1];
  }

  function normScale(v) {
    const s = cleanStr(v).trim();
    if (SCALES.includes(s)) return s;
    if (s === '在册全员' || s === '全员重生') return '全员';
    if (s === '指定人选' || s === '指定名单') return '名单';
    if (s === '重要群像' || s === '阵营重生') return '阵营';
    return '全员';
  }

  function normRoster(v) {
    const raw = Array.isArray(v)
      ? v
      : typeof v === 'string' && v.trim()
        ? v.split(/[、，,;；|\n]+/u)
        : isObj(v)
          ? Object.values(v)
          : [];
    const out = [];
    const seen = new Set();
    for (const item of raw) {
      const nm = cleanStr(item).trim();
      if (!nm || seen.has(nm)) continue;
      seen.add(nm);
      out.push(nm);
    }
    return out;
  }

  function normSecrets(v) {
    if (Array.isArray(v)) return v.map(cleanStr).map((x) => x.trim()).filter(Boolean);
    if (typeof v === 'boolean') return v ? ['开启暗藏隐情'] : [];
    const s = cleanStr(v).trim();
    if (!s || /^(false|0|无|否|关闭)$/iu.test(s)) return [];
    return [s];
  }

  function normBonds(v) {
    const out = {};
    if (Array.isArray(v)) {
      for (const item of v) {
        if (!isObj(item)) continue;
        const who = cleanStr(item.人物 || item.角色 || item.姓名).trim();
        if (!who) continue;
        out[who] = {
          纠葛: cleanStr(item.纠葛),
          执念: cleanStr(item.执念 || item.前世执念),
          关系: cleanStr(item.关系 || item.性质),
          来源: item.来源 === '暗藏揭晓' ? '暗藏揭晓' : '开局设定',
        };
      }
      return out;
    }
    if (!isObj(v)) return out;
    for (const [k, raw] of Object.entries(v)) {
      const who = cleanStr(k).trim();
      if (!who || ['__proto__', 'constructor', 'prototype'].includes(who)) continue;
      if (typeof raw === 'string') {
        out[who] = { 纠葛: raw, 执念: '', 关系: '', 来源: '开局设定' };
      } else if (isObj(raw)) {
        out[who] = {
          纠葛: cleanStr(raw.纠葛),
          执念: cleanStr(raw.执念 || raw.前世执念),
          关系: cleanStr(raw.关系 || raw.性质),
          来源: raw.来源 === '暗藏揭晓' ? '暗藏揭晓' : '开局设定',
        };
      }
    }
    return out;
  }

  function normMoves(v) {
    const out = {};
    if (Array.isArray(v)) {
      for (const item of v) {
        if (!isObj(item)) continue;
        const who = cleanStr(item.人物 || item.角色 || item.姓名).trim();
        if (!who) continue;
        out[who] = {
          动向: cleanStr(item.动向 || item.今生图谋),
          执念: cleanStr(item.执念 || item.前世执念),
          姿态: STANCES.includes(item.姿态) ? item.姿态 : '试探接近',
          暴露度: EXPOSURES.includes(item.暴露度) ? item.暴露度 : '未露破绽',
        };
      }
      return out;
    }
    if (!isObj(v)) return out;
    for (const [k, raw] of Object.entries(v)) {
      const who = cleanStr(k).trim();
      if (!who || ['__proto__', 'constructor', 'prototype'].includes(who)) continue;
      if (typeof raw === 'string') {
        if (!raw.trim()) continue;
        out[who] = { 动向: raw, 执念: '', 姿态: '试探接近', 暴露度: '未露破绽' };
      } else if (isObj(raw)) {
        out[who] = {
          动向: cleanStr(raw.动向 || raw.今生图谋),
          执念: cleanStr(raw.执念 || raw.前世执念),
          姿态: STANCES.includes(raw.姿态) ? raw.姿态 : '试探接近',
          暴露度: EXPOSURES.includes(raw.暴露度) ? raw.暴露度 : '未露破绽',
        };
      }
    }
    return out;
  }

  function normFragments(v) {
    if (!Array.isArray(v)) return [];
    const out = [];
    for (const item of v) {
      if (!isObj(item)) continue;
      const title = cleanStr(item.标题).trim();
      const summary = cleanStr(item.摘要).trim();
      if (!title && !summary) continue;
      out.push({
        标题: title || '未名残响',
        来源: cleanStr(item.来源).trim() || '前尘线索',
        进展: FRAG_STAGES.includes(item.进展) ? item.进展 : '违和',
        摘要: cleanStr(item.摘要),
      });
    }
    return out;
  }

  function buildPastEchoesSchema(z) {
    const rawShape = z.any().transform((raw) => {
      const src = isObj(raw) ? raw : {};
      const echo = clampInt(src.回响, 0, 100, 15);
      const insight = clampInt(src.洞明, 0, 100, 0);
      return {
        规模: normScale(src.规模 ?? src.重生规模),
        记忆截点: cleanStr(src.记忆截点),
        阵营: cleanStr(src.阵营),
        失忆: true,
        重生名单: normRoster(src.重生名单),
        前世总纲: cleanStr(src.前世总纲),
        未知隐情: normSecrets(src.未知隐情),
        前世因果: normBonds(src.前世因果),
        故人动向: normMoves(src.故人动向),
        回响: echo,
        回响档位: tierOf(ECHO_TIERS, echo),
        洞明: insight,
        洞明档位: tierOf(INSIGHT_TIERS, insight),
        前尘碎片: normFragments(src.前尘碎片),
      };
    });
    return rawShape;
  }

  function buildHeroExcludedChecker(s, helpers) {
    const resolve = (helpers && typeof helpers.resolveName === 'function')
      ? helpers.resolveName
      : (x) => cleanStr(x).trim();
    const hero = (s && isObj(s.主角)) ? s.主角 : {};
    const tokens = new Set();
    for (const raw of [hero.姓名, hero.原作ID, ...(Array.isArray(hero.别名) ? hero.别名 : []), ...(Array.isArray(hero.前世身份) ? hero.前世身份 : [])]) {
      const t = cleanStr(raw).trim();
      if (!t) continue;
      tokens.add(t);
      const r = resolve(t);
      if (r) tokens.add(r);
    }
    return {
      resolve,
      isExcluded(name) {
        const raw = cleanStr(name).trim();
        if (!raw) return true;
        if (tokens.has(raw)) return true;
        const canon = resolve(raw);
        return !!(canon && tokens.has(canon));
      },
    };
  }

  function fullBranchCast(s, helpers, isExcluded) {
    const cast = (helpers && helpers.DB && isObj(helpers.DB.cast)) ? helpers.DB.cast : {};
    const branchName = cleanStr(s?.时空?.正典分支 || '共享');
    const curVol = cleanStr(s?.时空?.当前卷 || '1');
    const isReboot = branchName === '重启线' || curVol === '4B';
    const allowedVols = isReboot ? ['0', '1', '2', '3', '4B'] : ['0', '1', '2', '3', '4A', '5A'];
    const out = [];
    for (const [id, periods] of Object.entries(cast)) {
      if (!isObj(periods)) continue;
      if (!allowedVols.some((v) => Object.prototype.hasOwnProperty.call(periods, v))) continue;
      if (isExcluded(id)) continue;
      out.push(id);
    }
    return out;
  }

  const PAST_ECHO_CSS = `
.lzp.lzp-echo-blk{position:relative;margin:.85em 0;padding:12px 16px 12px 18px;border-left:2.5px solid var(--lzp-ac,#9B6B43);background:linear-gradient(90deg,rgba(155,107,67,.10),rgba(155,107,67,.02) 78%,transparent);border-radius:0 8px 8px 0}
.lzp-echo-hd{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px;font-size:.82em;letter-spacing:.08em;color:var(--lzp-ink2,inherit);opacity:.88}
.lzp-echo-badge{display:inline-flex;align-items:center;padding:1px 8px;border-radius:999px;background:rgba(155,107,67,.16);color:var(--lzp-ac,#9B6B43);font-weight:600;font-size:.92em}
.lzp-echo-title{font-weight:700;color:var(--lzp-ink,inherit)}
.lzp-echo-who{opacity:.76}
.lzp-echo-body{font-size:.95em;line-height:1.72}
.lzp-echo-body > p:first-child{margin-top:0}
.lzp-echo-body > p:last-child{margin-bottom:0}
`.trim();

  function parseEchoBlockInner(inner) {
    const raw = cleanStr(inner).replace(/^\s*\n|\n\s*$/gu, '');
    if (!raw.includes('\n')) {
      const idx = raw.search(/[｜|]/u);
      if (idx > 0 && idx <= 8) {
        return {
          meta: { 类型: raw.slice(0, idx).trim() },
          body: raw.slice(idx + 1).trim(),
        };
      }
    }
    const lines = raw.split(/\r?\n/u);
    const meta = {};
    let i = 0;
    for (; i < lines.length; i++) {
      const m = /^\s*(类型|人物|标题|阶段|来源)\s*[｜|]\s*(.*)$/u.exec(lines[i]);
      if (!m) break;
      meta[m[1]] = m[2].trim();
    }
    return { meta, body: lines.slice(i).join('\n').trim() };
  }

  function renderPastEchoBlock(part, kit) {
    const { h, sub, playAt } = kit;
    const { meta, body } = parseEchoBlockInner(part.inner);
    const t = typeof playAt === 'function' ? playAt() : null;
    const kind = meta.类型 || meta.阶段 || '前尘残响';
    return h(
      'div',
      {
        class: 'lzp lzp-echo-blk',
        'data-play': t != null ? true : null,
        style: t != null ? { '--lzp-t': `-${t.toFixed(2)}s` } : null,
      },
      h(
        'div',
        { class: 'lzp-echo-hd' },
        h('span', { class: 'lzp-echo-badge', text: `前尘 · ${kind}` }),
        meta.标题 ? h('span', { class: 'lzp-echo-title', text: meta.标题 }) : null,
        (meta.人物 || meta.来源) ? h('span', { class: 'lzp-echo-who', text: `· ${meta.人物 || meta.来源}` }) : null,
      ),
      h('div', { class: 'lzp-echo-body' }, sub(body || part.inner)),
    );
  }

  function createPastEchoesDef() {
    return {
      id: CORE_ID,
      标题: CORE_ID,
      页签: '前尘',
      简介: '群像故人携前世终局记忆归来，唯独当世主角饮尽忘川毫无一周目记忆，在违和残响与因果暗流中拼回真相。',
      签: ['群像重生', '唯独主角失忆', '因果追索'],
      css: PAST_ECHO_CSS,
      schema: buildPastEchoesSchema,

      derive(data, s, old, helpers) {
        const d = { ...data };
        const { resolve, isExcluded } = buildHeroExcludedChecker(s, helpers);
        const curVol = cleanStr(s?.时空?.当前卷 || '1');

        // 1. 开局契约不可变守卫（仅在存在上一轮快照 old 时锁死开局设定）
        if (isObj(old)) {
          if (SCALES.includes(old.规模)) d.规模 = old.规模;
          if (old.记忆截点) d.记忆截点 = old.记忆截点;
          if (old.阵营) d.阵营 = old.阵营;
          if (typeof old.前世总纲 === 'string') d.前世总纲 = old.前世总纲;
          if (Array.isArray(old.未知隐情)) d.未知隐情 = old.未知隐情.slice();
          if (Array.isArray(old.重生名单) && old.重生名单.length) d.重生名单 = old.重生名单.slice();
        } else {
          if (!d.记忆截点) d.记忆截点 = `卷${curVol}终局`;
        }

        // 2. 重生名单归一化 + 主角失忆排除铁律（无 120 人上限）
        if (d.规模 === '全员' && (!isObj(old) || !d.重生名单.length)) {
          const autoCast = fullBranchCast(s, helpers, isExcluded);
          if (autoCast.length) d.重生名单 = autoCast;
        }
        const cleanList = [];
        const seenNames = new Set();
        for (const rawName of d.重生名单) {
          const canon = resolve(rawName) || cleanStr(rawName).trim();
          if (!canon || isExcluded(canon) || isExcluded(rawName) || seenNames.has(canon)) continue;
          seenNames.add(canon);
          cleanList.push(canon);
        }
        d.重生名单 = cleanList;

        // 3. 前世因果主角排除 + 开局契约防篡改守卫
        const nextBonds = {};
        for (const [rawWho, b] of Object.entries(d.前世因果 || {})) {
          const canon = resolve(rawWho) || cleanStr(rawWho).trim();
          if (!canon || isExcluded(canon) || isExcluded(rawWho) || !isObj(b)) continue;
          nextBonds[canon] = {
            纠葛: cleanStr(b.纠葛),
            执念: cleanStr(b.执念),
            关系: cleanStr(b.关系),
            来源: b.来源 === '暗藏揭晓' ? '暗藏揭晓' : '开局设定',
          };
        }
        if (isObj(old) && isObj(old.前世因果)) {
          const locked = {};
          const prevHidden = {};
          for (const [rawWho, b] of Object.entries(old.前世因果)) {
            const canon = resolve(rawWho) || cleanStr(rawWho).trim();
            if (!canon || isExcluded(canon) || !isObj(b)) continue;
            if (b.来源 === '暗藏揭晓') prevHidden[canon] = { ...b, 来源: '暗藏揭晓' };
            else locked[canon] = { ...b, 来源: '开局设定' };
          }
          const merged = { ...locked };
          if (d.未知隐情.length > 0) {
            const hiddenEntries = { ...prevHidden };
            for (const [who, b] of Object.entries(nextBonds)) {
              if (Object.prototype.hasOwnProperty.call(locked, who)) continue;
              if (Object.prototype.hasOwnProperty.call(hiddenEntries, who) || Object.keys(hiddenEntries).length < MAX_HIDDEN_BONDS) {
                hiddenEntries[who] = { ...b, 来源: '暗藏揭晓' };
              }
            }
            for (const [who, hb] of Object.entries(hiddenEntries).slice(0, MAX_HIDDEN_BONDS)) {
              merged[who] = hb;
            }
          }
          d.前世因果 = merged;
        } else {
          d.前世因果 = nextBonds;
        }

        // 4. 故人动向主角排除与主键归一
        const nextMoves = {};
        for (const [rawWho, mv] of Object.entries(d.故人动向 || {})) {
          const canon = resolve(rawWho) || cleanStr(rawWho).trim();
          if (!canon || isExcluded(canon) || isExcluded(rawWho) || !isObj(mv)) continue;
          nextMoves[canon] = mv;
        }
        d.故人动向 = nextMoves;

        // 5. 回响/洞明幅度钳制与开局初值校准
        if (isObj(old)) {
          if (typeof old.回响 === 'number') {
            d.回响 = clampInt(d.回响, old.回响 - MAX_ECHO_STEP, old.回响 + MAX_ECHO_STEP, old.回响);
          }
          if (typeof old.洞明 === 'number') {
            d.洞明 = clampInt(d.洞明, old.洞明 - MAX_INSIGHT_STEP, old.洞明 + MAX_INSIGHT_STEP, old.洞明);
          }
        } else if (d.回响 === 15 && d.洞明 === 0) {
          const bondCount = Object.keys(d.前世因果).length;
          if (bondCount >= 3 || (d.规模 === '全员' && bondCount >= 1)) d.回响 = 25;
          else if (bondCount >= 1 || d.规模 === '全员') d.回响 = 20;
        }

        d.失忆 = true;
        d.回响档位 = tierOf(ECHO_TIERS, d.回响);
        d.洞明档位 = tierOf(INSIGHT_TIERS, d.洞明);
        return d;
      },

      // 向 <本局事实> 投影：严禁暴露 未知隐情，仅投影当前在场故人的因果与动向，完整保留不限字数的 前世总纲
      project(data, s, helpers) {
        const resolve = (helpers && typeof helpers.resolveName === 'function')
          ? helpers.resolveName
          : (x) => cleanStr(x).trim();
        const people = (s && isObj(s.人物)) ? s.人物 : {};
        const presentCanon = new Set();
        const displayOf = new Map();
        for (const [k, a] of Object.entries(people)) {
          if (!isObj(a) || !a.在场) continue;
          const cid = resolve(a.原作ID || k) || k;
          presentCanon.add(cid);
          presentCanon.add(k);
          const hidden = a.原作档案?.双重真身 || (a.表层姓名 && a.表层姓名 !== a.姓名);
          const known = !hidden || a.揭晓 || (Array.isArray(a.知情者) && (a.知情者.includes('主角') || (s.主角?.姓名 && a.知情者.includes(s.主角.姓名))));
          displayOf.set(cid, known ? (a.姓名 || cid) : (a.表层姓名 || a.姓名 || cid));
        }

        const rebornSet = new Set((data.重生名单 || []).map((n) => resolve(n) || n));
        const presentReborn = [];
        for (const cid of presentCanon) {
          if (rebornSet.has(cid)) {
            const shown = displayOf.get(cid) || cid;
            if (!presentReborn.includes(shown)) presentReborn.push(shown);
          }
        }

        const presentBonds = {};
        for (const [who, b] of Object.entries(data.前世因果 || {})) {
          const cid = resolve(who) || who;
          if (!presentCanon.has(cid) && !presentCanon.has(who)) continue;
          const shown = displayOf.get(cid) || who;
          presentBonds[shown] = {
            纠葛: b.纠葛,
            ...(b.执念 ? { 执念: b.执念 } : {}),
            ...(b.关系 ? { 关系: b.关系 } : {}),
          };
        }

        const presentMoves = {};
        for (const [who, mv] of Object.entries(data.故人动向 || {})) {
          const cid = resolve(who) || who;
          if (!presentCanon.has(cid) && !presentCanon.has(who)) continue;
          const shown = displayOf.get(cid) || who;
          presentMoves[shown] = mv;
        }

        const out = {
          规模: data.规模,
          记忆截点: data.记忆截点,
          主角失忆: true,
          在册重生人数: Array.isArray(data.重生名单) ? data.重生名单.length : 0,
          在场重生故人: presentReborn,
          回响: data.回响,
          回响档位: data.回响档位,
          洞明: data.洞明,
          洞明档位: data.洞明档位,
        };
        if (data.阵营) out.阵营 = data.阵营;
        if (data.前世总纲) out.前世总纲 = data.前世总纲;
        if (Object.keys(presentBonds).length) out.在场前世因果 = presentBonds;
        if (Object.keys(presentMoves).length) out.在场故人动向 = presentMoves;
        if (Array.isArray(data.前尘碎片) && data.前尘碎片.length) out.已得前尘碎片 = data.前尘碎片;
        return out;
      },

      act(action, payload, ctx) {
        const d = ctx.data;
        if (action === 'addNote') {
          const title = cleanStr(payload?.标题).trim() || '手记疑点';
          const summary = cleanStr(payload?.摘要).trim();
          if (!summary) return { ok: false, why: '请先填写前尘线索或疑点内容' };
          d.前尘碎片 = Array.isArray(d.前尘碎片) ? d.前尘碎片.slice() : [];
          d.前尘碎片.push({
            标题: title,
            来源: cleanStr(payload?.来源).trim() || '玩家手记',
            进展: '玩家手记',
            摘要: summary,
          });
          return { ok: true };
        }
        if (action === 'removeNote') {
          const idx = Number(payload?.index);
          if (!Array.isArray(d.前尘碎片) || !Number.isInteger(idx) || idx < 0 || idx >= d.前尘碎片.length) {
            return { ok: false, why: '未找到对应的手记条目' };
          }
          if (d.前尘碎片[idx]?.进展 !== '玩家手记') {
            return { ok: false, why: '剧情已解锁的前尘碎片不可直接删除' };
          }
          d.前尘碎片 = d.前尘碎片.filter((_, i) => i !== idx);
          return { ok: true };
        }
        return { ok: false, why: `未知的前尘回响动作：${action}` };
      },

      page(data, st, kit, bridge) {
        const { h, masthead, section, caliper, box, between, row, stamp, slip, fold, copy, small, empty, btn, b } = kit;
        const echo = clampInt(data.回响, 0, 100, 15);
        const insight = clampInt(data.洞明, 0, 100, 0);
        const echoTier = data.回响档位 || tierOf(ECHO_TIERS, echo);
        const insightTier = data.洞明档位 || tierOf(INSIGHT_TIERS, insight);
        const frags = Array.isArray(data.前尘碎片) ? data.前尘碎片 : [];
        const moves = isObj(data.故人动向) ? Object.entries(data.故人动向) : [];
        const bonds = isObj(data.前世因果) ? Object.entries(data.前世因果) : [];
        const roster = Array.isArray(data.重生名单) ? data.重生名单 : [];
        const lockWhy = bridge.disabledReason();

        const titleInput = h('input', {
          type: 'text',
          class: 'lz-input',
          placeholder: '线索标题（如：夏弥在车站脱口而出的旧伞）',
          'aria-label': '前尘手记标题',
        });
        const sourceInput = h('input', {
          type: 'text',
          class: 'lz-input',
          placeholder: '触发人物或旧物（选填）',
          'aria-label': '前尘手记来源',
        });
        const noteInput = h('textarea', {
          class: 'lz-input',
          rows: 3,
          placeholder: '记下你察觉到的违和细节或隔世猜想（不限字数，将同步供正文与天机参详）…',
          'aria-label': '前尘手记正文',
          style: { width: '100%', resize: 'vertical', minHeight: '64px' },
        });
        const feedback = small('');

        const submitBtn = btn(
          '记入前尘手记',
          async () => {
            const res = await bridge.act('addNote', {
              标题: titleInput.value,
              来源: sourceInput.value,
              摘要: noteInput.value,
            });
            if (!res || !res.ok) {
              feedback.textContent = (res && res.why) || '写入失败';
              return;
            }
            titleInput.value = '';
            sourceInput.value = '';
            noteInput.value = '';
            feedback.textContent = '已记入本层前尘碎片。';
          },
          'stamp',
          { 'data-tone': 'ochre', disabled: !!lockWhy, title: lockWhy || '将手记写入当前最新楼层' },
        );

        const fragNodes = frags.length
          ? frags.map((f, idx) =>
              slip(
                'ochre',
                between(
                  row(stamp(f.进展 || '违和', f.进展 === '实证' ? 'crimson' : 'ochre'), b(f.标题 || '前尘碎片')),
                  row(
                    small(f.来源 || ''),
                    f.进展 === '玩家手记' && !lockWhy
                      ? btn('删', () => bridge.act('removeNote', { index: idx }), 'btn')
                      : null,
                  ),
                ),
                copy(f.摘要 || ''),
              ),
            )
          : [empty('主角目前尚无已确认的前尘碎片，留意故人言谈中的细微违和。')];

        const exposedMoves = moves.filter(([, m]) => isObj(m) && m.暴露度 && m.暴露度 !== '未露破绽');
        const moveNodes = exposedMoves.length
          ? exposedMoves.map(([who, m]) =>
              slip(
                'crimson',
                between(row(b(who), stamp(m.姿态 || '试探接近', 'crimson')), stamp(m.暴露度 || '言行违和', 'ochre')),
                m.动向 ? copy('当世异动：' + m.动向) : null,
                m.执念 && m.暴露度 === '已摊牌' ? small('前世执念：' + m.执念) : null,
              ),
            )
          : [empty('暂未捕捉到明显露出破绽的重生故人动向。')];

        return [
          masthead(
            '前尘回响 · 唯君忘川',
            `PAST ECHOES · ${data.规模 || '全员'}（记忆截点：${data.记忆截点 || '终局'}）`,
            `在册携忆故人 ${roster.length} 位 · 当世主角饮尽忘川（失忆生效中）`,
          ),
          section(
            '忘川双轨刻度',
            `回响：${echoTier} · 洞明：${insightTier}`,
            'crimson',
            box(
              'gauges4',
              caliper('前尘回响 ECHO', echo, 'crimson', `${echo}% · ${echoTier}`),
              caliper('隔世洞明 INSIGHT', insight, 'ochre', `${insight}% · ${insightTier}`),
            ),
            small('回响衡量故人执念与前世因果卷入当世的烈度；洞明衡量失忆的你对“有人带着上一世记忆看我”的拼图察觉度。'),
          ),
          section(
            `前尘碎片与违和手记 · ${frags.length}`,
            lockWhy || '主角视角可见线索与玩家手记',
            'ochre',
            ...fragNodes,
            fold(
              '＋ 撰写新的前尘疑点手记',
              [
                box('search', titleInput, sourceInput),
                noteInput,
                between(feedback, submitBtn),
              ],
              'echo-add-note',
            ),
          ),
          section('已显露破绽的故人动向', `已显露 ${exposedMoves.length} 位`, 'crimson', ...moveNodes),
          section(
            '开局封印底牌（防剧透折叠）',
            '以下为玩家开局设定的前世底牌，主角在局内并不知晓',
            'slate',
            fold(
              `查看开局前世总纲与因果名单（重生 ${roster.length} 人 · 因果 ${bonds.length} 条）`,
              [
                data.前世总纲 ? slip('slate', b('前世总纲'), copy(data.前世总纲)) : small('未设定独立前世总纲。'),
                ...bonds.map(([who, bd]) =>
                  slip(
                    'slate',
                    between(b(who), stamp(bd.关系 || '旧世因果', 'slate')),
                    bd.纠葛 ? copy(bd.纠葛) : null,
                    bd.执念 ? small('执念：' + bd.执念) : null,
                  ),
                ),
                roster.length ? small('携忆重生名册：' + roster.join('、')) : null,
              ],
              'echo-sealed-truth',
            ),
          ),
        ];
      },

      blocks: {
        前尘: renderPastEchoBlock,
      },
    };
  }

  function installPastEchoes(target, opts = {}) {
    const def = createPastEchoesDef();
    if (target && typeof target.registerCore === 'function') {
      return target.registerCore(def, opts);
    }
    if (target && typeof target.registerExtension === 'function') {
      const zInst = opts.z;
      if (!zInst) throw new Error('installPastEchoes 直接注册到 DragonVariables 时需传入 opts.z');
      const helpers = {
        DB: target.DB,
        resolveName: target.resolveName,
        rank: target.rank,
        powerAt: target.powerAt,
      };
      return target.registerExtension('叙事核心', def.id, def.schema(zInst), {
        derive: (d, s, old) => def.derive(d, s, old, helpers),
        project: (d, s) => def.project(d, s, helpers),
      });
    }
    throw new Error('installPastEchoes 未识别的目标宿主');
  }

  function autoRegister(win, extraOpts = {}) {
    const W = (() => {
      try {
        if (win && win.parent && win.parent !== win && win.parent.document) return win.parent;
      } catch (_) {}
      return win || (typeof window !== 'undefined' ? window : globalThis);
    })();
    const def = createPastEchoesDef();
    const opts = { scriptWin: win || W, ...extraOpts };
    if (W && W.LZExt && typeof W.LZExt.registerCore === 'function') {
      return W.LZExt.registerCore(def, opts);
    }
    if (W) {
      W.__LZ_EXT_QUEUE__ = Array.isArray(W.__LZ_EXT_QUEUE__) ? W.__LZ_EXT_QUEUE__ : [];
      W.__LZ_EXT_QUEUE__.push(['core', def, opts]);
    }
    return null;
  }

  return {
    CORE_ID,
    ECHO_TIERS,
    INSIGHT_TIERS,
    createPastEchoesDef,
    installPastEchoes,
    autoRegister,
  };
});

;(function(){
  const mod = window.LZCorePastEchoes;
  if (mod && typeof mod.autoRegister === 'function') {
    mod.autoRegister(window, { registerMvuSchema });
  }
})();

// 龙族远程正文结束
