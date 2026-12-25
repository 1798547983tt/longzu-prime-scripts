// 龙族远程正文 story-window.js 1.0.6
/* 龙族剧情窗口 1.0.0（自动生成，请勿直接手改成品） */
/* 龙族Prime · 剧情窗口纯函数规则引擎（03 龙族剧情窗口 & 07 龙族天机 共用 · ADR-0010）
 * 零 DOM 依赖，可在 Node 测试与浏览器双端直接运行：
 *   1. 七卷 29 篇 131 幕索引（0, 1, 2, 3, 4A, 5A, 4B），条目名与《剧情总结》<篇名·第X幕 幕名> 100% 一一对应；
 *   2. 卷三双正典分支防火墙：当 时空.当前卷 === '3' 且 时空.正典分支 === '共享' 时，跨卷预开在卷三最末幕（3/04/09）硬截断，
 *      绝不同时预开 4A（奥丁之渊）或 4B（世界的重启）任何幕与剧情篇章索引；一旦锁定 旧版线 则 3→4A→5A 顺畅贯通，锁定 重启线 则 3→4B 贯通；
 *   3. 四级定锚优先级：原作指导.手动锁幕 → 原作指导.定位(幕ID / 当前篇+幕 / 游标卡号) → 时空.日期 → 最新 AI 回复 <story> → null（不动世界书）；
 *   4. 独立常驻同步计划（不受“自动切幕”开关影响）：
 *      - 分卷人物：卷<V>人物总览（仅开当前卷）+ <姓名>·卷<V>（132 位角色全员开放，每人仅开就近匹配的 1 条，优先小于等于当前卷）；
 *      - 四池世界观：世界观·通用（常开）、世界观·卷<V>·总纲（仅当前卷）、前史/现代/旧版线/重启线按卷与分支严密互斥，且当前所在地命中的地区条目临时升为 constant 蓝灯；
 *      - 叙事核心与金手指：仅开当前激活的 叙事核心·<名称>·* 与 金手指·<名称>·*（含 [mvu_update] 前缀条目），其余全部关闭。
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    const api = factory();
    if (root) root.LZWindowRules = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const VOLUMES = Object.freeze(['0', '1', '2', '3', '4A', '5A', '4B']);
  const VOL_TITLE = Object.freeze({
    '0': '龙族前史',
    '1': '火之晨曦',
    '2': '悼亡者之瞳',
    '3': '黑月之潮',
    '4A': '奥丁之渊',
    '5A': '悼亡者归来',
    '4B': '世界的重启',
  });
  const INDEX_ENTRY = Object.freeze({
    '0': '第0卷 剧情篇章',
    '1': '第1卷 剧情篇章',
    '2': '第2卷 剧情篇章',
    '3': '第3卷 剧情篇章',
    '4A': '第4A卷 剧情篇章',
    '5A': '第5A卷 剧情篇章',
    '4B': '第4B卷 剧情篇章',
  });
  const WINDOW_MAX = 4;
  const MYTH_DATE_KEY = -9999999999;

  const CN_DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  const CN_MAP = { 零: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };

  function toCnOrdinal(num) {
    const n = Math.trunc(Number(num) || 0);
    if (n <= 0) return '零';
    if (n <= 9) return CN_DIGITS[n];
    if (n === 10) return '十';
    if (n < 20) return '十' + CN_DIGITS[n % 10];
    if (n < 100) {
      const tens = Math.floor(n / 10);
      const rem = n % 10;
      return CN_DIGITS[tens] + '十' + (rem ? CN_DIGITS[rem] : '');
    }
    return String(n);
  }

  function parseCnOrdinal(str) {
    const s = String(str == null ? '' : str)
      .trim()
      .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
    if (/^\d+$/.test(s)) return Number(s);
    let total = 0;
    let cur = 0;
    for (const ch of s) {
      if (Object.prototype.hasOwnProperty.call(CN_MAP, ch)) {
        cur = CN_MAP[ch];
      } else if (ch === '十') {
        total += (cur || 1) * 10;
        cur = 0;
      } else if (ch === '百') {
        total += (cur || 1) * 100;
        cur = 0;
      } else {
        return null;
      }
    }
    return total + cur;
  }

  // 解析公历 YYYY-MM-DD / 公元前XXXX年MM月DD日 / 神话纪元 为可比较整数键
  function parseDragonDateKey(raw) {
    if (typeof raw === 'number' && Number.isFinite(raw)) return Math.trunc(raw);
    const s = String(raw == null ? '' : raw).normalize('NFKC').trim();
    if (!s) return null;
    if (s.includes('神话纪元')) return MYTH_DATE_KEY;
    const m = s.match(/^(公元前|-|公元)?\s*(\d{1,4})\s*[年/.-]\s*(\d{1,2})\s*[月/.-]\s*(\d{1,2})\s*日?$/u);
    if (!m) return null;
    const neg = m[1] === '-' || m[1] === '公元前';
    const y = parseInt(m[2], 10);
    const mo = Math.min(12, Math.max(1, parseInt(m[3], 10) || 1));
    const d = Math.min(31, Math.max(1, parseInt(m[4], 10) || 1));
    if (!Number.isFinite(y)) return null;
    return (neg ? -y : y) * 10000 + mo * 100 + d;
  }

  function fmtDragonDateKey(key) {
    if (typeof key !== 'number' || !Number.isFinite(key)) return '';
    if (key <= MYTH_DATE_KEY + 1000) return '神话纪元';
    const neg = key < 0;
    let absVal = Math.abs(Math.trunc(key));
    if (neg) {
      // 例如 -12 * 10000 + 220 = -119780
      let y = Math.floor( key / 10000 );
      let rem = key - y * 10000;
      if (rem < 0) rem += 10000;
      const m = Math.max(1, Math.min(12, Math.floor(rem / 100) || 1));
      const d = Math.max(1, Math.min(31, (rem % 100) || 1));
      return `公元前${Math.abs(y)}年${String(m).padStart(2, '0')}月${String(d).padStart(2, '0')}日`;
    }
    const y = Math.floor(absVal / 10000);
    const m = Math.max(1, Math.min(12, Math.floor((absVal % 10000) / 100) || 1));
    const d = Math.max(1, Math.min(31, (absVal % 100) || 1));
    return `公元${y}年${String(m).padStart(2, '0')}月${String(d).padStart(2, '0')}日`;
  }

  // 从 构建.cjs 的 db ({ stages, events }) 生成紧凑且可逆的 ACT_INDEX
  function buildActIndexFromDb(db) {
    const stages = (db && db.stages) || {};
    const events = Array.isArray(db && db.events) ? db.events : [];
    const evByAct = new Map();
    for (const ev of events) {
      // [卡号, 幕ID, 开始日, 结束日, 轮回段, 时层, 标题, 候选地点]
      const actId = String(ev[1] || '');
      if (!evByAct.has(actId)) evByAct.set(actId, []);
      evByAct.get(actId).push(ev);
    }

    const volBuckets = new Map(VOLUMES.map((v) => [v, []]));
    for (const actId of Object.keys(stages)) {
      const [vol, arcNoStr, actNoStr] = actId.split('/');
      if (!volBuckets.has(vol)) continue;
      const [arcName = '', actTitle = ''] = stages[actId] || [];
      const arcNo = parseInt(arcNoStr, 10) || 1;
      const actNo = parseInt(actNoStr, 10) || 1;
      const cnOrd = toCnOrdinal(actNo);
      const entryName = `${arcName}·第${cnOrd}幕 ${actTitle}`;
      const shortPair = `${arcName}·${actTitle}`;
      const actEvs = evByAct.get(actId) || [];
      let startKey = null;
      let endKey = null;
      let startIso = '';
      let endIso = '';
      const compactEvs = actEvs.map((e, idx) => {
        const sk = parseDragonDateKey(e[2]);
        const ek = parseDragonDateKey(e[3]) ?? sk;
        if (sk != null && (startKey == null || sk < startKey)) {
          startKey = sk;
          startIso = e[2];
        }
        if (ek != null && (endKey == null || ek > endKey)) {
          endKey = ek;
          endIso = e[3] || e[2];
        }
        return [e[0], sk ?? 0, ek ?? sk ?? 0, e[6], e[2], e[4], e[5]];
      });
      volBuckets.get(vol).push({
        幕ID: actId,
        名: entryName,
        短名: shortPair,
        篇: arcName,
        篇号: arcNo,
        幕号: actNo,
        幕题: actTitle,
        卷: vol,
        起: startKey ?? 0,
        止: endKey ?? startKey ?? 0,
        起日: startIso,
        止日: endIso,
        事: compactEvs,
      });
    }

    const vols = VOLUMES.map((v) => {
      const acts = volBuckets
        .get(v)
        .sort((a, b) => a.篇号 - b.篇号 || a.幕号 - b.幕号);
      acts.forEach((a, idx) => {
        a.序 = idx;
      });
      return {
        名: v,
        标题: VOL_TITLE[v] || v,
        幕: acts,
      };
    });

    return { 卷: vols };
  }

  function normBranch(vol, rawBranch) {
    const v = String(vol || '');
    if (v === '4A' || v === '5A') return '旧版线';
    if (v === '4B') return '重启线';
    const b = String(rawBranch || '').trim();
    if (b === '旧版线' || b === '4A' || b === '5A' || b === 'A') return '旧版线';
    if (b === '重启线' || b === '4B' || b === 'B') return '重启线';
    return '共享';
  }

  // 卷三双正典分支防火墙：在卷 3 且正典分支仍为“共享”时，严禁跨卷预开 4A 或 4B！
  function nextVolOf(vol, branchName) {
    const v = String(vol || '');
    const b = normBranch(v, branchName);
    if (v === '0') return '1';
    if (v === '1') return '2';
    if (v === '2') return '3';
    if (v === '3') {
      if (b === '旧版线') return '4A';
      if (b === '重启线') return '4B';
      return null;
    }
    if (v === '4A') return '5A';
    return null;
  }

  function bookOf(index, vol) {
    const list = (index && Array.isArray(index.卷)) ? index.卷 : [];
    return list.find((x) => x.名 === String(vol)) || null;
  }

  function volActs(index, vol) {
    const b = bookOf(index, vol);
    return b && Array.isArray(b.幕) ? b.幕.slice() : [];
  }

  function orderedActs(index, vol, branchName) {
    const own = volActs(index, vol);
    const nextV = nextVolOf(vol, branchName);
    if (!nextV || !own.length) return own;
    return own.concat(volActs(index, nextV));
  }

  function allActs(index) {
    const out = [];
    for (const v of (index && index.卷) || []) {
      for (const a of v.幕 || []) out.push(a);
    }
    return out;
  }

  const ACT_LABEL_RE = /^(.+?篇)\s*[·｜|]\s*(?:第([零一二两三四五六七八九十百\d０-９]+)幕\s*)?(.*)$/u;

  function splitActLabel(label) {
    const m = String(label || '').trim().match(ACT_LABEL_RE);
    if (!m) return null;
    return {
      篇: m[1].trim(),
      幕号: m[2] ? parseCnOrdinal(m[2]) : null,
      幕题: (m[3] || '').trim(),
    };
  }

  function findAct(index, query, preferredVol = '') {
    const q = String(query == null ? '' : query).trim();
    if (!q) return null;
    const all = allActs(index);
    const pool = preferredVol
      ? all.filter((a) => a.卷 === String(preferredVol)).concat(all.filter((a) => a.卷 !== String(preferredVol)))
      : all;

    // 1. 精确匹配 幕ID / 条目全名 / 篇·幕题
    for (const a of pool) {
      if (a.幕ID === q || a.名 === q || a.短名 === q) return a;
    }

    // 2. 拆解 “篇·第X幕 幕题” 或 “篇·幕题”
    const sp = splitActLabel(q);
    if (sp) {
      if (sp.篇 && sp.幕号 != null) {
        const byNo = pool.find((a) => a.篇 === sp.篇 && a.幕号 === sp.幕号);
        if (byNo) return byNo;
      }
      if (sp.篇 && sp.幕题) {
        const byPair = pool.find((a) => a.篇 === sp.篇 && a.幕题 === sp.幕题);
        if (byPair) return byPair;
      }
      if (sp.幕题) {
        const same = all.filter((a) => a.幕题 === sp.幕题);
        if (same.length === 1) return same[0];
      }
    }

    // 3. 按事件卡号反查所属幕（如 '1-0001-01'）
    if (/^(?:0|1|2|3|4A|4B|5A)-\d{4}-\d{2}$/u.test(q)) {
      for (const a of pool) {
        if (Array.isArray(a.事) && a.事.some((ev) => ev[0] === q)) return a;
      }
    }

    // 4. 全书唯一幕题匹配
    const byTitle = all.filter((a) => a.幕题 === q);
    if (byTitle.length === 1) return byTitle[0];
    if (preferredVol) {
      const inVol = byTitle.filter((a) => a.卷 === String(preferredVol));
      if (inVol.length === 1) return inVol[0];
    }
    return null;
  }

  function storyAct(index, text, preferredVol = '') {
    const cleaned = String(text == null ? '' : text).replace(/<(?:think|thinking|核心审查|战斗审查)>[\s\S]*?<\/(?:think|thinking|核心审查|战斗审查)>/giu, '');
    const m = cleaned.match(/<story\s*>([^<\n]{1,260})(?:<\/story>|\n|$)/iu);
    if (!m) return null;
    const cols = m[1].split(/[｜|]/u).map((x) => x.trim()).filter(Boolean);
    if (cols.length < 2) return null;
    // 兼容 <story>日期｜篇·第X幕 幕名</story> 与 <story>日期｜时层｜篇·第X幕 幕名</story>
    for (let i = cols.length - 1; i >= 1; i--) {
      const hit = findAct(index, cols[i], preferredVol);
      if (hit) return hit;
    }
    return null;
  }

  function anchorByDate(index, vol, branchName, dateKey) {
    const acts = volActs(index, vol);
    if (!acts.length) return null;
    const inSpan = acts.find((a) => a.起 <= dateKey && dateKey <= a.止);
    if (inSpan) return inSpan;
    let lastStarted = null;
    for (const a of acts) {
      if (a.起 <= dateKey) lastStarted = a;
    }
    return lastStarted || acts[0] || null;
  }

  /**
   * 定位当前锚点幕：
   *   手动锁幕 → 原作指导.定位(幕ID / 当前篇+幕) / 游标卡号 → 时空.日期 → 最新回复 <story> → null
   */
  function locateAnchor(index, stat, storyText) {
    const T = stat && typeof stat.时空 === 'object' ? stat.时空 : null;
    const G = stat && typeof stat.原作指导 === 'object' ? stat.原作指导 : null;
    const curVol = T && VOLUMES.includes(String(T.当前卷)) ? String(T.当前卷) : '';
    const branchName = normBranch(curVol, T && T.正典分支);

    const pin = G && typeof G.手动锁幕 === 'string' ? G.手动锁幕.trim() : '';
    if (pin && pin !== '幕间') {
      const a = findAct(index, pin, curVol);
      if (a) return { 卷: a.卷, 分支: normBranch(a.卷, branchName), 锚点: a, 来自: '锁幕', 锁幕: a.幕ID };
    }

    const loc = G && typeof G.定位 === 'object' ? G.定位 : null;
    if (loc) {
      if (loc.幕ID) {
        const a = findAct(index, loc.幕ID, curVol);
        if (a) return { 卷: curVol || a.卷, 分支: normBranch(curVol || a.卷, branchName), 锚点: a, 来自: '变量', ...(pin ? { 锁幕: pin } : {}) };
      }
      if (loc.当前篇 && loc.当前幕) {
        const a = findAct(index, `${loc.当前篇}·${loc.当前幕}`, curVol);
        if (a) return { 卷: curVol || a.卷, 分支: normBranch(curVol || a.卷, branchName), 锚点: a, 来自: '变量', ...(pin ? { 锁幕: pin } : {}) };
      }
    }

    if (G && typeof G.游标 === 'string' && G.游标.trim()) {
      const a = findAct(index, G.游标.trim(), curVol);
      if (a) return { 卷: curVol || a.卷, 分支: normBranch(curVol || a.卷, branchName), 锚点: a, 来自: '游标' };
    }

    if (curVol && T && typeof T.日期 === 'string' && T.日期.trim()) {
      const dk = parseDragonDateKey(T.日期);
      if (dk != null) {
        const a = anchorByDate(index, curVol, branchName, dk);
        if (a) return { 卷: curVol, 分支: branchName, 锚点: a, 来自: '日期' };
      }
    }

    if (pin === '幕间' && curVol) {
      const acts = volActs(index, curVol);
      if (acts[0]) return { 卷: curVol, 分支: branchName, 锚点: acts[0], 来自: '锁幕', 锁幕: '幕间' };
    }

    const fromStory = storyAct(index, storyText, curVol);
    if (fromStory) {
      return {
        卷: fromStory.卷,
        分支: normBranch(fromStory.卷, branchName),
        锚点: fromStory,
        来自: 'story',
      };
    }

    return null;
  }

  function windowActs(index, vol, branchName, anchorNameOrId, n = WINDOW_MAX) {
    const list = orderedActs(index, vol, branchName);
    const i = list.findIndex((a) => a.名 === anchorNameOrId || a.幕ID === anchorNameOrId);
    if (i < 0) return [];
    const span = Math.max(0, Math.min(WINDOW_MAX, Math.trunc(Number(n) || 0)));
    return list.slice(i, i + 1 + span);
  }

  function indexEntries(vol, branchName) {
    const v = String(vol || '');
    const nextV = nextVolOf(v, branchName);
    return [INDEX_ENTRY[v], nextV ? INDEX_ENTRY[nextV] : null].filter(Boolean);
  }

  function planWindow(index, stat, storyText, n = WINDOW_MAX) {
    const at = locateAnchor(index, stat, storyText);
    if (!at) return null;
    const acts = windowActs(index, at.卷, at.分支, at.锚点.幕ID, n);
    return {
      ...at,
      幕对象: acts,
      幕: acts.map((a) => a.名),
      索引: indexEntries(at.卷, at.分支),
    };
  }

  function windowPlan(index, entries, plan) {
    const actNameSet = new Set(allActs(index).map((a) => a.名));
    const idxNameSet = new Set(Object.values(INDEX_ENTRY));
    const wantActs = new Set((plan && plan.幕) || []);
    const wantIdx = new Set((plan && plan.索引) || []);
    const present = new Set();
    const 改动 = [];
    for (const e of entries || []) {
      const name = e && e.name;
      let on;
      if (actNameSet.has(name)) {
        on = wantActs.has(name);
        if (on) present.add(name);
      } else if (idxNameSet.has(name)) {
        on = wantIdx.has(name);
      } else {
        continue;
      }
      if (Boolean(e.enabled) !== on) 改动.push({ uid: e.uid, name, enabled: on });
    }
    return {
      改动,
      缺幕: ((plan && plan.幕) || []).filter((n) => !present.has(n)),
      开着: ((plan && plan.幕) || []).filter((n) => present.has(n)),
    };
  }

  // ── 分卷人物与人物总览：人物总览仅开当前卷；132 位角色绿灯人设全员每人仅开最就近的 1 条（优先本卷，其次小于本卷的最近卷，再次向后最近卷） ──
  const PERSON_OVERVIEW_RE = /^卷(0|1|2|3|4A|5A|4B)人物总览$/u;
  const PERSON_ENTRY_RE = /^(.+)·卷(0|1|2|3|4A|5A|4B)$/u;
  const VOL_RANK = Object.freeze({ '0': 0, '1': 1, '2': 2, '3': 3, '4A': 4, '4B': 4, '5A': 5 });

  function parsePersonEntry(name) {
    const s = String(name || '');
    const ov = s.match(PERSON_OVERVIEW_RE);
    if (ov) return { kind: 'overview', vol: ov[1], charId: null };
    const pe = s.match(PERSON_ENTRY_RE);
    if (pe) return { kind: 'persona', charId: pe[1], vol: pe[2] };
    return null;
  }

  function personVolOf(name) {
    const p = parsePersonEntry(name);
    return p ? p.vol : null;
  }

  function pickNearestPersonVol(availVols, curVol, branchName) {
    const set = new Set((availVols || []).map(String).filter((x) => VOLUMES.includes(x)));
    if (!set.size) return null;
    const v = String(curVol || '');
    if (set.has(v)) return v;
    const b = normBranch(v, branchName);
    const pickRank4 = () => {
      if (b === '重启线') return set.has('4B') ? '4B' : set.has('4A') ? '4A' : null;
      return set.has('4A') ? '4A' : set.has('4B') ? '4B' : null;
    };
    if (v === '0') {
      for (const cand of ['1', '2', '3']) if (set.has(cand)) return cand;
      return pickRank4() || (set.has('5A') ? '5A' : null);
    }
    const curRank = VOL_RANK[v];
    if (curRank == null) return [...set][0] || null;
    // 1. 优先选小于本卷里距离最近的现代卷（1..curRank-1）
    for (let r = curRank - 1; r >= 1; r -= 1) {
      if (r === 4) {
        const p4 = pickRank4();
        if (p4) return p4;
      } else {
        const kv = String(r);
        if (set.has(kv)) return kv;
      }
    }
    // 2. 若在卷 1/2 提前接触现代主干卷（2..3）角色，优先取现代卷而非 1945/1991/2002 前史卷 0（与 龙族ZOD profile() 完全一致）
    for (let r = curRank + 1; r <= 3; r += 1) {
      const kv = String(r);
      if (set.has(kv)) return kv;
    }
    // 3. 回退小于本卷的前史卷 0（如梅涅克·卡塞尔、路山彦、楚天骄等）
    if (set.has('0')) return '0';
    // 4. 向后取距离最近的未来卷（如在卷 1~3 提前去找卷 4/5 才首次登场的角色）
    for (let r = curRank; r <= 5; r += 1) {
      if (r === 4) {
        const p4 = pickRank4();
        if (p4) return p4;
      } else if (r === 5) {
        if (set.has('5A')) return '5A';
      } else {
        const kv = String(r);
        if (set.has(kv)) return kv;
      }
    }
    return [...set][0] || null;
  }

  function effectiveVol(stat, plan) {
    const sv = stat && stat.时空 && String(stat.时空.当前卷 || '');
    if (VOLUMES.includes(sv)) return sv;
    if (plan && VOLUMES.includes(String(plan.卷))) return String(plan.卷);
    return null;
  }

  function personPlan(entries, vol, branchName) {
    const 改动 = [];
    let 开着 = 0;
    const v = String(vol || '');
    if (!VOLUMES.includes(v)) return { 改动, 开着 };
    const list = Array.isArray(entries) ? entries : [];
    const availByChar = new Map();
    for (const e of list) {
      const info = parsePersonEntry(e && (e.name ?? e.comment));
      if (!info || info.kind !== 'persona') continue;
      if (!availByChar.has(info.charId)) availByChar.set(info.charId, []);
      availByChar.get(info.charId).push(info.vol);
    }
    const chosenVolByChar = new Map();
    for (const [cid, vols] of availByChar.entries()) {
      chosenVolByChar.set(cid, pickNearestPersonVol(vols, v, branchName));
    }
    for (const e of list) {
      const nm = e && (e.name ?? e.comment);
      const info = parsePersonEntry(nm);
      if (!info) continue;
      const on = info.kind === 'overview' ? info.vol === v : chosenVolByChar.get(info.charId) === info.vol;
      if (on) 开着 += 1;
      if (Boolean(e.enabled) !== on) 改动.push({ uid: e.uid, name: e.name, enabled: on });
    }
    return { 改动, 开着 };
  }

  // ── 世界观四池调度 + 所在地命中地区条目临时升为 constant 蓝灯 ──
  const WORLD_GENERAL = '世界观·通用';
  const WORLD_VOL_RE = /^世界观·卷(0|1|2|3|4A|5A|4B)·总纲$/u;
  const WORLD_POOL_RE = /^世界观·(前史|现代|旧版线|重启线)·([^·\r\n]+)$/u;

  function worldIsRegion(entry) {
    const content = String((entry && entry.content) || '');
    return /^方位[：:]/mu.test(content);
  }

  function worldKeys(entry) {
    const keys = entry && entry.strategy && Array.isArray(entry.strategy.keys) ? entry.strategy.keys : [];
    return keys.map((k) => String(k || '').trim()).filter(Boolean);
  }

  function extractPlaceContext(stat) {
    if (!stat || typeof stat !== 'object') return '';
    const direct = String(stat.时空?.地点 || '').trim();
    const pathArr = Array.isArray(stat.地图?.当前位置?.路径) ? stat.地图.当前位置.路径.join('·') : '';
    const idStr = String(stat.地图?.当前位置?.地点ID || '').trim();
    return [direct, pathArr, idStr].filter(Boolean).join(' · ');
  }

  function worldPlan(entries, vol, branchName, placeStr) {
    const 改动 = [];
    const 常驻 = [];
    let 开着 = 0;
    const v = String(vol || '');
    if (!VOLUMES.includes(v)) return { 改动, 开着, 常驻 };
    const b = normBranch(v, branchName);
    const at = String(placeStr == null ? '' : placeStr).trim();

    for (const e of entries || []) {
      const nm = String((e && e.name) || '');
      let on = null;
      let isPoolItem = false;

      if (nm === WORLD_GENERAL) {
        on = true;
      } else {
        const vm = nm.match(WORLD_VOL_RE);
        if (vm) {
          on = vm[1] === v;
        } else {
          const pm = nm.match(WORLD_POOL_RE);
          if (pm) {
            isPoolItem = true;
            const pool = pm[1];
            if (pool === '前史') on = v === '0';
            else if (pool === '现代') on = v !== '0';
            else if (pool === '旧版线') on = b === '旧版线';
            else if (pool === '重启线') on = b === '重启线';
          }
        }
      }

      if (on === null) continue;

      let nextType = null;
      if (isPoolItem && e.strategy && (e.strategy.type === 'constant' || e.strategy.type === 'selective')) {
        const here = on && at !== '' && worldIsRegion(e) && worldKeys(e).some((k) => at.includes(k));
        const wantType = here ? 'constant' : 'selective';
        if (here) 常驻.push(nm);
        if (e.strategy.type !== wantType) nextType = wantType;
      }

      if (on) 开着 += 1;
      if (Boolean(e.enabled) !== on || nextType) {
        改动.push(nextType ? { uid: e.uid, name: nm, enabled: on, type: nextType } : { uid: e.uid, name: nm, enabled: on });
      }
    }
    return { 改动, 开着, 常驻 };
  }

  // ── 叙事核心与金手指世界书条目互斥开关（兼容官方 前尘回响·唯君忘川 / 前尘回响 与全部工坊扩展） ──
  function canonicalCoreId(raw) {
    const s = String(raw == null ? '' : raw).trim();
    if (!s || s === '无' || s === '无核心') return '';
    if (s === '前尘回响') return '前尘回响·唯君忘川';
    return s;
  }

  function canonicalGfId(raw) {
    const s = String(raw == null ? '' : raw).trim();
    if (!s || s === '无' || s === '无金手指') return '';
    return s;
  }

  function parseExtEntryOwner(entryName, prefixLabel) {
    const s = String(entryName || '').replace(/^\[mvu_update\]/iu, '').trim();
    const head = prefixLabel + '·';
    if (!s.startsWith(head)) return null;
    const rest = s.slice(head.length);
    if (prefixLabel === '叙事核心' && (rest.startsWith('前尘回响·唯君忘川·') || rest.startsWith('前尘回响·'))) {
      return '前尘回响·唯君忘川';
    }
    const idx = rest.indexOf('·');
    if (idx <= 0) return null;
    return rest.slice(0, idx).trim();
  }

  function chatCore(openingRec, stat) {
    const fromStat = stat && stat.叙事核心 && (stat.叙事核心.名称 || stat.叙事核心.核心);
    if (typeof fromStat === 'string' && fromStat.trim()) return canonicalCoreId(fromStat);
    const fromRec = openingRec && openingRec.叙事核心;
    if (typeof fromRec === 'string' && fromRec.trim()) return canonicalCoreId(fromRec);
    return '';
  }

  function chatGf(openingRec, stat) {
    const fromStat = stat && stat.金手指 && (stat.金手指.名称 || stat.金手指.类型);
    if (typeof fromStat === 'string' && fromStat.trim()) return canonicalGfId(fromStat);
    const fromRec = openingRec && openingRec.金手指;
    if (typeof fromRec === 'string' && fromRec.trim()) return canonicalGfId(fromRec);
    return '';
  }

  function corePlan(entries, activeCoreId) {
    const want = canonicalCoreId(activeCoreId);
    const 改动 = [];
    let 开着 = 0;
    for (const e of entries || []) {
      const owner = parseExtEntryOwner(e && e.name, '叙事核心');
      if (!owner) continue;
      const on = !!want && owner === want;
      if (on) 开着 += 1;
      if (Boolean(e.enabled) !== on) 改动.push({ uid: e.uid, name: e.name, enabled: on });
    }
    return { 改动, 开着 };
  }

  function gfPlan(entries, activeGfId) {
    const want = canonicalGfId(activeGfId);
    const 改动 = [];
    let 开着 = 0;
    for (const e of entries || []) {
      const owner = parseExtEntryOwner(e && e.name, '金手指');
      if (!owner) continue;
      const on = !!want && owner === want;
      if (on) 开着 += 1;
      if (Boolean(e.enabled) !== on) 改动.push({ uid: e.uid, name: e.name, enabled: on });
    }
    return { 改动, 开着 };
  }

  function applyEntryChanges(list, changes) {
    const map = new Map((changes || []).map((x) => [x.uid, x]));
    if (!map.size) return list;
    return list.map((e) => {
      const ch = map.get(e.uid);
      if (!ch) return e;
      const next = { ...e, enabled: ch.enabled };
      if (ch.type && e.strategy) next.strategy = { ...e.strategy, type: ch.type };
      return next;
    });
  }

  function undoEntryChanges(entries, changes) {
    const before = new Map((entries || []).map((e) => [e.uid, e]));
    const out = [];
    for (const ch of changes || []) {
      const e = before.get(ch.uid);
      if (!e) continue;
      const item = { uid: ch.uid, name: ch.name, enabled: Boolean(e.enabled) };
      if (ch.type && e.strategy) item.type = e.strategy.type;
      out.push(item);
    }
    return out;
  }

  return {
    VOLUMES,
    VOL_TITLE,
    INDEX_ENTRY,
    WINDOW_MAX,
    MYTH_DATE_KEY,
    toCnOrdinal,
    parseCnOrdinal,
    parseDragonDateKey,
    fmtDragonDateKey,
    buildActIndexFromDb,
    normBranch,
    nextVolOf,
    bookOf,
    volActs,
    orderedActs,
    allActs,
    splitActLabel,
    findAct,
    storyAct,
    anchorByDate,
    locateAnchor,
    windowActs,
    indexEntries,
    planWindow,
    windowPlan,
    parsePersonEntry,
    personVolOf,
    pickNearestPersonVol,
    effectiveVol,
    personPlan,
    extractPlaceContext,
    worldIsRegion,
    worldPlan,
    canonicalCoreId,
    canonicalGfId,
    parseExtEntryOwner,
    chatCore,
    chatGf,
    corePlan,
    gfPlan,
    applyEntryChanges,
    undoEntryChanges,
  };
});

const ACT_INDEX = {"卷":[{"名":"0","标题":"龙族前史","幕":[{"幕ID":"0/01/01","名":"白帝城火祭篇·第一幕 黑王陨落后的白帝血火","短名":"白帝城火祭篇·黑王陨落后的白帝血火","篇":"白帝城火祭篇","篇号":1,"幕号":1,"幕题":"黑王陨落后的白帝血火","卷":"0","起":-9999999999,"止":18390622,"起日":"神话纪元","止日":"1839-06-22","事":[["1-0003-03",-9999999999,-9999999999,"黑王诛白王立铜柱","神话纪元","常规主线","神话纪元"],["3-0020-03",-9999999999,-9999999999,"白王留骨复生沉高天原","神话纪元","常规主线","神话纪元"],["3-0022-03",-9999999999,-9999999999,"水银难绝圣骸两度化蛇沉古城","神话纪元","常规主线","神话纪元"],["1-0002-03",-9999999999,-9999999999,"黑王尼德霍格冰峰王座陨落","神话纪元","常规主线","神话纪元"],["1-0007-06",330615,330615,"诺顿化李熊铸骨殖瓶","0033-06-15","常规主线","历史往事"],["0-0001-01",361225,361225,"白帝城火祭康斯坦丁","0036-12-25","常规主线","历史往事"],["0-0001-02",4520615,4530914,"阿提拉兵挫罗马饮毒陨命婚帐","0452-06-15","常规主线","历史往事"],["2-0012-05",16260530,16260530,"王恭厂龙王惊醒致天启核爆天变","1626-05-30","常规主线","历史往事"],["0-0001-03",18390603,18390622,"林则徐虎门暗毁次代龙骨","1839-06-03","常规主线","历史往事"]],"序":0},{"幕ID":"0/02/01","名":"哀悼之翼篇·第一幕 汉堡雨夜开启受诅古棺","短名":"哀悼之翼篇·汉堡雨夜开启受诅古棺","篇":"哀悼之翼篇","篇号":2,"幕号":1,"幕题":"汉堡雨夜开启受诅古棺","卷":"0","起":18931015,"止":19000921,"起日":"1893-10-15","止日":"1900-09-21","事":[["0-0002-06",18931015,18931017,"路山彦印第安保留地救鬼收徒","1893-10-15","常规主线","历史往事"],["2-0008-03",18961015,18961015,"梅涅克煎鹅肝立狮心传薪约","1896-10-15","常规主线","历史往事"],["0-0002-07",18971017,18971017,"汉堡成年舞会鬼表白路山彦心碎","1897-10-17","常规主线","历史往事"],["0-0001-06",19000921,19000921,"汉堡港雨夜交割受诅古棺","1900-09-21","常规主线","历史往事"],["0-0001-07",19000921,19000921,"狮心会雨夜击掌","1900-09-21","常规主线","历史往事"],["0-0001-08",19000921,19000921,"解剖误刺古尸昂热巨钉镇心","1900-09-21","常规主线","历史往事"],["0-0001-09",19000921,19000921,"建校定名夜莫德勒注药醒龙王","1900-09-21","常规主线","历史往事"],["0-0001-10",19000921,19000921,"血战龙王三杰陷酒窖","1900-09-21","常规主线","历史往事"]],"序":1},{"幕ID":"0/02/02","名":"哀悼之翼篇·第二幕 苜蓿田最后的狮心会","短名":"哀悼之翼篇·苜蓿田最后的狮心会","篇":"哀悼之翼篇","篇号":2,"幕号":2,"幕题":"苜蓿田最后的狮心会","卷":"0","起":19000921,"止":19000921,"起日":"1900-09-21","止日":"1900-09-21","事":[["0-0002-01",19000921,19000921,"梅涅克血火继位护黑卵突围","1900-09-21","常规主线","历史往事"],["0-0002-02",19000921,19000921,"苜蓿田夜遇清廷缝唇死侍伏击","1900-09-21","常规主线","历史往事"],["0-0002-03",19000921,19000921,"路山彦暴血撼王域","1900-09-21","常规主线","历史往事"],["0-0002-04",19000921,19000921,"银翼护车甘贝特铜片封密档","1900-09-21","常规主线","历史往事"],["0-0002-05",19000921,19000921,"甘贝特驾车撞碎无尘之地","1900-09-21","常规主线","历史往事"],["0-0002-08",19000921,19000921,"路山彦毁目死锁龙翼鬼迟疑饮恨","1900-09-21","常规主线","历史往事"],["0-0002-09",19000921,19000921,"梅涅克断辫送挚友死斗李雾月","1900-09-21","常规主线","历史往事"]],"序":2},{"幕ID":"0/03/01","名":"旧世纪屠龙暗影篇·第一幕 从冰原封龙到废校樱雨","短名":"旧世纪屠龙暗影篇·从冰原封龙到废校樱雨","篇":"旧世纪屠龙暗影篇","篇号":3,"幕号":1,"幕题":"从冰原封龙到废校樱雨","卷":"0","起":19081225,"止":19631111,"起日":"1908-12-25","止日":"1963-11-11","事":[["0-0003-02",19081225,19090824,"拉斯普京熔铁封龙巢","1908-12-25","常规主线","历史往事"],["0-0003-03",19161229,19180728,"应拉斯普京死谶皇女复生","1916-12-29","常规主线","历史往事"],["0-0003-04",19230612,19631111,"掘通龙巢启δ计划","1923-06-12","常规主线","历史往事"],["3-0020-06",19340815,19340815,"上杉越加冕傀儡影皇","1934-08-15","常规主线","历史往事"],["3-0020-07",19450902,19450903,"知母惨死焚老神社杀妻弃位","1945-09-02","常规主线","历史往事"],["3-0015-07",19460405,19460405,"犬山贺废校护妓初遇昂热","1946-04-05","常规主线","历史往事"],["3-0015-08",19480715,19480715,"昂热驻日训徒破十番","1948-07-15","常规主线","历史往事"]],"序":3},{"幕ID":"0/04/01","名":"冰海王座篇·第一幕 黑天鹅港的囚童零号","短名":"冰海王座篇·黑天鹅港的囚童零号","篇":"冰海王座篇","篇号":4,"幕号":1,"幕题":"黑天鹅港的囚童零号","卷":"0","起":19910717,"止":19911124,"起日":"1991-07-17","止日":"1991-11-24","事":[["2-0007-03",19910717,19910717,"路麟城夫妇赌命分娩保子降世","1991-07-17","常规主线","历史往事"],["0-0002-10",19911115,19911115,"月圆夜黑蛇碎门啸冰海","1991-11-15","常规主线","历史往事"],["0-0003-01",19911122,19911122,"邦达列夫冒雪抵港会老博士","1991-11-22","常规主线","历史往事"],["0-0003-05",19911123,19911123,"邦达列夫炸像探龙豪赌二十亿","1991-11-23","常规主线","历史往事"],["0-0003-06",19911123,19911123,"蕾娜塔夜闯禁区结识囚童零号","1991-11-23","常规主线","历史往事"],["0-0003-07",19911123,19911123,"安东凝空挡弹照出隐形潜客","1991-11-23","常规主线","历史往事"],["0-0003-08",19911123,19911123,"零号威压解缚染血救护蕾娜塔","1991-11-23","常规主线","历史往事"],["0-0004-01",19911124,19911124,"皇孙极光召机密谋迁港","1991-11-24","常规主线","历史往事"]],"序":4},{"幕ID":"0/04/02","名":"冰海王座篇·第二幕 燃烧的圣诞夜","短名":"冰海王座篇·燃烧的圣诞夜","篇":"冰海王座篇","篇号":4,"幕号":2,"幕题":"燃烧的圣诞夜","卷":"0","起":19911221,"止":19920127,"起日":"1991-12-21","止日":"1992-01-27","事":[["0-0004-02",19911221,19911221,"烟囱逃亡誓约撞期天鹅之死","1991-12-21","常规主线","历史往事"],["0-0004-03",19911223,19911223,"蕾娜塔钻管盗枪驯犬","1991-12-23","常规主线","历史往事"],["0-0004-04",19911224,19911224,"致幻狂欢夜零号升龙拳救美共舞","1991-12-24","常规主线","历史往事"],["0-0004-05",19911224,19911224,"死龙遭劫升空长吟震塌火墙","1991-12-24","常规主线","历史往事"],["0-0004-06",19911225,19911225,"毁港夜零号赐血塑新生","1991-12-25","常规主线","历史往事"],["0-0004-07",19911225,19911225,"零号唤无茧死龙全灭战机","1991-12-25","常规主线","历史往事"],["0-0005-01",19920125,19920125,"零号买断监护权并诛杀契切林夫妇","1992-01-25","常规主线","历史往事"],["0-0005-02",19920125,19920125,"蕾娜塔蜕变赴站遇封锁南逃","1992-01-25","常规主线","历史往事"],["0-0005-03",19920126,19920127,"雪原揭谎赐名零","1992-01-26","常规主线","历史往事"]],"序":5},{"幕ID":"0/05/01","名":"雨落狂流之暗篇·第一幕 群星未醒时的少年岁月","短名":"雨落狂流之暗篇·群星未醒时的少年岁月","篇":"雨落狂流之暗篇","篇号":5,"幕号":1,"幕题":"群星未醒时的少年岁月","卷":"0","起":19920515,"止":20020715,"起日":"1992-05-15","止日":"2002-07-15","事":[["3-0037-04",19920515,19920515,"赫尔佐格弑盟友夺三皇","1992-05-15","常规主线","历史往事"],["3-0030-03",19960515,19960515,"战火童兵换饭归国遭弃","1996-05-15","常规主线","历史往事"],["3-0014-05",19970515,19970515,"顽劣小恺撒获母赞善良","1997-05-15","常规主线","历史往事"],["3-0023-02",19990815,19990815,"神社习舞后幼弟被独留深山","1999-08-15","常规主线","历史往事"],["3-0031-05",20000715,20000715,"少年源稚生厌黑道家宴拒收养","2000-07-15","常规主线","历史往事"],["3-0031-06",20010315,20010315,"毕业礼黑车夹道迎少主","2001-03-15","常规主线","历史往事"],["3-0012-01",20010415,20010429,"亿万官邸专养双猫","2001-04-15","常规主线","历史往事"],["3-0001-03",20010620,20010620,"楚子航苦练剑道三年雪辱","2001-06-20","常规主线","历史往事"],["3-0007-08",20020715,20020715,"十二岁恺撒买两千台游戏机斗管家","2002-07-15","常规主线","历史往事"]],"序":6},{"幕ID":"0/05/02","名":"雨落狂流之暗篇·第二幕 格陵兰惨案后的古井锁鬼","短名":"雨落狂流之暗篇·格陵兰惨案后的古井锁鬼","篇":"雨落狂流之暗篇","篇号":5,"幕号":2,"幕题":"格陵兰惨案后的古井锁鬼","卷":"0","起":20021107,"止":20030818,"起日":"2002-11-07","止日":"2003-08-18","事":[["3-0008-04",20021107,20021107,"施耐德潜格陵兰冰海伤幼龙","2002-11-07","常规主线","历史往事"],["3-0008-07",20030215,20030514,"副校长荒唐认子长信诉羁绊","2003-02-15","常规主线","历史往事"],["3-0030-04",20030515,20030515,"煤油室握手许漂亮女孩之约","2003-05-15","常规主线","历史往事"],["3-0031-02",20030815,20030815,"源稚女饮药酒梦中化鬼","2003-08-15","常规主线","历史往事"],["3-0023-03",20030815,20030815,"撞破鹿取血案挥刀斩亲弟","2003-08-15","常规主线","历史往事"],["3-0031-03",20030818,20030818,"舞台封龙王受木梆控双魂","2003-08-18","常规主线","历史往事"]],"序":7},{"幕ID":"0/05/03","名":"雨落狂流之暗篇·第三幕 台风夜高架桥逆伐奥丁","短名":"雨落狂流之暗篇·台风夜高架桥逆伐奥丁","篇":"雨落狂流之暗篇","篇号":5,"幕号":3,"幕题":"台风夜高架桥逆伐奥丁","卷":"0","起":20040703,"止":20090425,"起日":"2004-07-03","止日":"2009-04-25","事":[["0-0005-04",20040703,20040703,"台风夜迈巴赫接子驶上诡异高架","2004-07-03","常规主线","历史往事"],["0-0005-05",20040703,20040703,"错放民谣引爆父子怨","2004-07-03","常规主线","历史往事"],["0-0005-06",20040703,20040703,"初开灵视见生父村雨斩敌","2004-07-03","常规主线","尼伯龙根幻境"],["0-0005-07",20040703,20040703,"楚天骄时间零逆伐奥丁","2004-07-03","常规主线","尼伯龙根幻境"],["0-0005-08",20040703,20040704,"楚天骄掷刀破壁换爱子独活","2004-07-03","常规主线","尼伯龙根幻境"],["2-0015-06",20070715,20070715,"古龙潜仕兰窥烙印抹去记忆","2007-07-15","常规主线","历史往事"],["3-0007-02",20081015,20081015,"恺撒鸣双枪跳三楼追新生诺诺","2008-10-15","常规主线","历史往事"],["2-0009-03",20090415,20090425,"楚子航扮孕妇跃楼诛凶","2009-04-15","常规主线","历史往事"]],"序":8}]},{"名":"1","标题":"火之晨曦","幕":[{"幕ID":"1/01/01","名":"卡塞尔之门篇·第一幕 丽晶酒店的一分半弃权","短名":"卡塞尔之门篇·丽晶酒店的一分半弃权","篇":"卡塞尔之门篇","篇号":1,"幕号":1,"幕题":"丽晶酒店的一分半弃权","卷":"1","起":20090515,"止":20090518,"起日":"2009-05-15","止日":"2009-05-18","事":[["1-0001-01",20090515,20090515,"初收卡塞尔来信星际败给诺诺","2009-05-15","常规主线","现实主线"],["1-0001-02",20090516,20090516,"老唐跨洋视频辅导面试口语","2009-05-16","常规主线","现实主线"],["1-0001-03",20090517,20090517,"丽晶酒店荒诞面试一分半弃权","2009-05-17","常规主线","现实主线"],["1-0001-04",20090517,20090517,"古德里安夜抵揭晓唯一S级","2009-05-17","常规主线","现实主线"],["1-0001-05",20090518,20090518,"读家书痛哭误入女厕遇诺诺","2009-05-18","常规主线","现实主线"],["1-0001-06",20090518,20090518,"诺诺留守怂恿路明非告白","2009-05-18","常规主线","现实主线"]],"序":0},{"幕ID":"1/01/02","名":"卡塞尔之门篇·第二幕 影城散场后的黑鹰直升机","短名":"卡塞尔之门篇·影城散场后的黑鹰直升机","篇":"卡塞尔之门篇","篇号":1,"幕号":2,"幕题":"影城散场后的黑鹰直升机","卷":"1","起":20090520,"止":20090903,"起日":"2009-05-20","止日":"2009-09-03","事":[["1-0001-07",20090520,20090520,"为表白天台拒卡塞尔","2009-05-20","常规主线","现实主线"],["1-0001-08",20090521,20090521,"万达影城沦为赵孟华告白字母","2009-05-21","常规主线","现实主线"],["1-0001-09",20090521,20090521,"诺诺盛装劫场驾法拉利救明非","2009-05-21","常规主线","现实主线"],["1-0001-10",20090521,20090521,"声纹激活S级权限黑鹰降临","2009-05-21","常规主线","现实主线"],["1-0002-01",20090901,20090902,"滞留车站遇芬格尔夜梦路鸣泽","2009-09-01","常规主线","现实主线"],["1-0002-02",20090903,20090903,"CC1000快车揭秘屠龙使命","2009-09-03","常规主线","现实主线"]],"序":1},{"幕ID":"1/02/01","名":"夔门青铜城篇·第一幕 自由一日","短名":"夔门青铜城篇·自由一日","篇":"夔门青铜城篇","篇号":2,"幕号":1,"幕题":"自由一日","卷":"1","起":20090903,"止":20090903,"起日":"2009-09-03","止日":"2009-09-03","事":[["1-0002-04",20090903,20090903,"开枪验鳞唤醒红龙崽","2009-09-03","常规主线","现实主线"],["1-0002-05",20090903,20090903,"自由一日诺诺护路明非中弹","2009-09-03","常规主线","现实主线"],["1-0002-06",20090903,20090903,"双杀恺撒楚子航夺冠自由一日","2009-09-03","常规主线","现实主线"],["1-0002-07",20090903,20090903,"昂热巡夔门论放养天才","2009-09-03","常规主线","现实主线"],["1-0002-08",20090903,20090903,"免疫龙文又惊闻诺诺属恺撒","2009-09-03","常规主线","现实主线"],["1-0003-01",20090903,20090903,"恺撒让馆夜师兄弟刷卡享盛宴","2009-09-03","常规主线","现实主线"],["1-0003-02",20090903,20090903,"古德里安忆旧劝瞒白王疑云","2009-09-03","常规主线","现实主线"],["1-0003-04",20090903,20090903,"芬格尔两千五百刀兜售3E旧题","2009-09-03","常规主线","现实主线"]],"序":2},{"幕ID":"1/02/02","名":"夔门青铜城篇·第二幕 灵视考场外洞开的青铜城","短名":"夔门青铜城篇·灵视考场外洞开的青铜城","篇":"夔门青铜城篇","篇号":2,"幕号":2,"幕题":"灵视考场外洞开的青铜城","卷":"1","起":20090903,"止":20090904,"起日":"2009-09-03","止日":"2009-09-04","事":[["1-0003-05",20090903,20090903,"急编雌白王瞒过施耐德","2009-09-03","常规主线","现实主线"],["1-0003-06",20090903,20090903,"地下四十米夜会EVA托付包庇","2009-09-03","常规主线","现实主线"],["1-0003-07",20090903,20090903,"豪赌夜路明非挑灯摹卷","2009-09-03","常规主线","现实主线"],["1-0004-01",20090904,20090904,"满场灵视唯路明非与零清醒","2009-09-04","常规主线","现实主线"],["1-0004-02",20090904,20090904,"梦醒惊现第九张卷","2009-09-04","常规主线","现实主线"],["1-0004-03",20090904,20090904,"叶胜亚纪深潜三峡震裂青铜巨墙","2009-09-04","常规主线","现实主线"],["1-0004-04",20090904,20090904,"钥匙献血喂活灵洞开青铜王城","2009-09-04","常规主线","现实主线"],["1-0004-05",20090904,20090904,"亚纪灵视割索误启青铜城巨钟","2009-09-04","常规主线","现实主线"]],"序":3},{"幕ID":"1/02/03","名":"夔门青铜城篇·第三幕 三峡水下死吻诀别","短名":"夔门青铜城篇·三峡水下死吻诀别","篇":"夔门青铜城篇","篇号":2,"幕号":3,"幕题":"三峡水下死吻诀别","卷":"1","起":20090904,"止":20090904,"起日":"2009-09-04","止日":"2009-09-04","事":[["1-0004-06",20090904,20090904,"路鸣泽入梦解封黑羊开图秘籍","2009-09-04","常规主线","现实主线"],["1-0004-07",20090904,20090904,"黑羊破墙秒解青铜城活体地图","2009-09-04","常规主线","现实主线"],["1-0005-01",20090904,20090904,"深水一吻诀别亚纪推铜罐殉职","2009-09-04","常规主线","现实主线"],["1-0005-02",20090904,20090904,"龙侍毁机吞炸弹","2009-09-04","常规主线","现实主线"],["1-0005-03",20090904,20090904,"夜闯三峡船闸腰斩追击龙侍","2009-09-04","常规主线","现实主线"],["1-0005-04",20090904,20090904,"败给黑王旋获校长奖学金","2009-09-04","常规主线","现实主线"],["1-0005-05",20090904,20090904,"昂热船闸收龙卵点烟送曼斯","2009-09-04","常规主线","现实主线"],["1-0005-06",20090904,20090904,"三社齐抢新晋S级","2009-09-04","常规主线","现实主线"]],"序":4},{"幕ID":"1/03/01","名":"星花坠落之夜篇·第一幕 安珀馆舞会后的漫天星花","短名":"星花坠落之夜篇·安珀馆舞会后的漫天星花","篇":"星花坠落之夜篇","篇号":3,"幕号":1,"幕题":"安珀馆舞会后的漫天星花","卷":"1","起":20090905,"止":20090905,"起日":"2009-09-05","止日":"2009-09-05","事":[["1-0005-07",20090905,20090905,"树丛窥宴被诺诺抓入场","2009-09-05","常规主线","现实主线"],["1-0006-01",20090905,20090905,"探戈出丑获零救场","2009-09-05","常规主线","现实主线"],["1-0006-02",20090905,20090905,"恺撒演说逼表态突遭枪手炸校门","2009-09-05","常规主线","现实主线"],["1-0006-03",20090905,20090905,"夜驾超跑逢魔鬼赐花咒","2009-09-05","常规主线","现实主线"],["1-0006-04",20090905,20090905,"山泉知生日心事立追求约","2009-09-05","常规主线","现实主线"],["1-0006-05",20090905,20090905,"守夜人熄烛解戒","2009-09-05","常规主线","现实主线"],["1-0006-06",20090905,20090905,"诺诺叹归墟苦等庆生电落空","2009-09-05","常规主线","现实主线"],["1-0006-07",20090905,20090905,"老唐黑卡闯机房获EVA指路","2009-09-05","常规主线","现实主线"],["1-0006-08",20090905,20090905,"庆生烟花惹诺诺破涕笑","2009-09-05","常规主线","现实主线"]],"序":5},{"幕ID":"1/03/02","名":"星花坠落之夜篇·第二幕 英灵殿双君焰对轰","短名":"星花坠落之夜篇·英灵殿双君焰对轰","篇":"星花坠落之夜篇","篇号":3,"幕号":2,"幕题":"英灵殿双君焰对轰","卷":"1","起":20090905,"止":20090905,"起日":"2009-09-05","止日":"2009-09-05","事":[["1-0007-01",20090905,20090905,"三导师互揭底牌护犊","2009-09-05","常规主线","现实主线"],["1-0007-02",20090905,20090905,"山路论言灵揪鼻自拍","2009-09-05","常规主线","现实主线"],["1-0007-03",20090905,20090905,"老唐坠池慑白鲨","2009-09-05","常规主线","现实主线"],["1-0007-04",20090905,20090905,"恺撒听破冥照十一枪清场","2009-09-05","常规主线","现实主线"],["1-0007-05",20090905,20090905,"双君焰轰教堂诱施耐德误判","2009-09-05","常规主线","现实主线"],["1-0007-07",20090905,20090905,"昂热举杯誓科学屠龙","2009-09-05","常规主线","现实主线"],["1-0007-08",20090905,20090905,"核磁惊现空腔昂热误遣老唐入舱","2009-09-05","常规主线","现实主线"]],"序":6},{"幕ID":"1/03/03","名":"星花坠落之夜篇·第三幕 钟楼偏枪难挽龙弟殉兄","短名":"星花坠落之夜篇·钟楼偏枪难挽龙弟殉兄","篇":"星花坠落之夜篇","篇号":3,"幕号":3,"幕题":"钟楼偏枪难挽龙弟殉兄","卷":"1","起":20090905,"止":20090911,"起日":"2009-09-05","止日":"2009-09-11","事":[["1-0008-01",20090905,20090905,"黑影拾灰锡蚀罐释龙王","2009-09-05","常规主线","现实主线"],["1-0008-02",20090905,20090905,"三刀刚分胜负龙王熔穿电梯","2009-09-05","常规主线","现实主线"],["1-0008-03",20090905,20090905,"校门撞见老唐引龙王君焰焚园","2009-09-05","常规主线","现实主线"],["1-0008-04",20090905,20090905,"弗里嘉弹幕退龙王","2009-09-05","常规主线","现实主线"],["1-0008-05",20090905,20090905,"泳池偶遇寻兄少年钟楼受命狙龙","2009-09-05","常规主线","现实主线"],["1-0008-06",20090905,20090905,"偏枪留情幼王护兄惨死醒诺顿","2009-09-05","常规主线","现实主线"],["1-0008-07",20090906,20090906,"入会即遭青铜计划强征","2009-09-06","常规主线","现实主线"],["1-0008-08",20090911,20090911,"托孤学生证被师兄佯刷逼回","2009-09-11","常规主线","现实主线"]],"序":7},{"幕ID":"1/04/01","名":"三峡除夕诛王篇·第一幕 除夕重潜青铜龙墓","短名":"三峡除夕诛王篇·除夕重潜青铜龙墓","篇":"三峡除夕诛王篇","篇号":4,"幕号":1,"幕题":"除夕重潜青铜龙墓","卷":"1","起":20100208,"止":20100213,"起日":"2010-02-08","止日":"2010-02-13","事":[["1-0009-01",20100208,20100208,"诺顿唤参孙归古城","2010-02-08","常规主线","现实主线"],["1-0009-02",20100213,20100213,"零告生理期临阵换将","2010-02-13","常规主线","现实主线"],["1-0009-03",20100213,20100213,"误献龙血开启青铜城","2010-02-13","常规主线","现实主线"],["1-0009-04",20100213,20100213,"探寝宫惊觉汉灯刚添油","2010-02-13","常规主线","现实主线"],["1-0009-05",20100213,20100213,"迷宫自毁喊秘籍强征言灵蛇","2010-02-13","常规主线","现实主线"],["1-0009-06",20100213,20100213,"诺顿毁船焚脑融参孙","2010-02-13","常规主线","现实主线"],["1-0010-01",20100213,20100213,"背遗匣死撑铜壁放血脱困","2010-02-13","常规主线","现实主线"],["1-0010-02",20100213,20100213,"诺诺深水让潜服救明非","2010-02-13","常规主线","现实主线"],["1-0010-03",20100213,20100213,"恺撒蒙眼诱诺顿直射风暴鱼雷","2010-02-13","常规主线","现实主线"]],"序":8},{"幕ID":"1/04/02","名":"三峡除夕诛王篇·第二幕 首签魔鬼契约斩火王","短名":"三峡除夕诛王篇·首签魔鬼契约斩火王","篇":"三峡除夕诛王篇","篇号":4,"幕号":2,"幕题":"首签魔鬼契约斩火王","卷":"1","起":20100213,"止":20100520,"起日":"2010-02-13","止日":"2010-05-20","事":[["1-0010-04",20100213,20100213,"诺诺锁舱护明非遭龙尾穿心","2010-02-13","常规主线","现实主线"],["1-0010-05",20100213,20100213,"黑海帆船首签魔鬼契约","2010-02-13","常规主线","尼伯龙根幻境"],["1-0010-06",20100213,20100213,"吼不要死深水救诺诺","2010-02-13","常规主线","现实主线"],["1-0010-07",20100213,20100213,"深水拔贪婪相拥痛刺老唐","2010-02-13","常规主线","现实主线"],["1-0010-08",20100213,20100213,"甲板拥泣声中麻衣冷枪绝杀诺顿","2010-02-13","常规主线","现实主线"],["1-0010-09",20100314,20100314,"昂热揭老唐真身递乔薇尼密信","2010-03-14","常规主线","现实主线"],["1-0010-10",20100314,20100314,"归寝见双雄下厨收巧克力","2010-03-14","常规主线","现实主线"],["1-0010-11",20100314,20100314,"收扣命手机听诺诺走廊道谢","2010-03-14","常规主线","现实主线"],["1-0010-12",20100423,20100423,"实验误烧零发祈白芭蕾裙防爆","2010-04-23","常规主线","现实主线"],["0-0001-04",20100520,20100520,"零踢钢瓶暗助路明非过关","2010-05-20","常规主线","现实主线"]],"序":9}]},{"名":"2","标题":"悼亡者之瞳","幕":[{"幕ID":"2/01/01","名":"仕兰雨夜归人篇·第一幕 十九岁生日的同学聚会","短名":"仕兰雨夜归人篇·十九岁生日的同学聚会","篇":"仕兰雨夜归人篇","篇号":1,"幕号":1,"幕题":"十九岁生日的同学聚会","卷":"2","起":20100712,"止":20100717,"起日":"2010-07-12","止日":"2010-07-17","事":[["0-0005-09",20100712,20100712,"世界杯雨夜楚子航默背亡父日记","2010-07-12","常规主线","现实主线"],["2-0001-01",20100717,20100717,"生日挂科接聚餐邀约","2010-07-17","常规主线","现实主线"],["2-0001-02",20100717,20100717,"曼施坦因独撑中控室连环危机","2010-07-17","常规主线","现实主线"],["2-0001-03",20100717,20100717,"南站惨案惊动校董钦点路明非","2010-07-17","常规主线","现实主线"],["2-0001-04",20100717,20100717,"楚子航领命携村雨摘美瞳出击","2010-07-17","常规主线","现实主线"],["2-0002-01",20100717,20100717,"路明非携马桶圈赴文学社聚餐","2010-07-17","常规主线","现实主线"],["2-0002-02",20100717,20100717,"女厕听破劈腿撞见陈雯雯","2010-07-17","常规主线","现实主线"],["2-0002-03",20100717,20100717,"怒呛订婚秀刷黑卡遭拒付","2010-07-17","常规主线","现实主线"],["2-0002-04",20100717,20100717,"楚子航现身结账并尊路明非老大","2010-07-17","常规主线","现实主线"]],"序":0},{"幕ID":"2/01/02","名":"仕兰雨夜归人篇·第二幕 全网悬赏追索南站窃案","短名":"仕兰雨夜归人篇·全网悬赏追索南站窃案","篇":"仕兰雨夜归人篇","篇号":1,"幕号":2,"幕题":"全网悬赏追索南站窃案","卷":"2","起":20100717,"止":20100717,"起日":"2010-07-17","止日":"2010-07-17","事":[["2-0002-05",20100717,20100717,"楚子航问明真心倒车邀晚宴","2010-07-17","常规主线","现实主线"],["2-0003-01",20100717,20100717,"楚子航悬赏诱恺撒包场","2010-07-17","常规主线","现实主线"],["2-0003-02",20100717,20100717,"南站废墟诺诺远程侧写还原窃案","2010-07-17","常规主线","现实主线"],["2-0003-03",20100717,20100717,"锁定唐威校董越权派强援","2010-07-17","常规主线","现实主线"],["2-0003-04",20100717,20100717,"麦当劳叔叔订件楚子航楼下蹲守","2010-07-17","常规主线","现实主线"],["2-0003-05",20100717,20100717,"校工闹宅路明非被逐","2010-07-17","常规主线","现实主线"],["2-0004-01",20100717,20100717,"大厦临战路明非赴包场晚宴","2010-07-17","常规主线","现实主线"],["2-0004-02",20100717,20100717,"突袭遇王之侍悬桥震断坠深渊","2010-07-17","常规主线","现实主线"]],"序":1},{"幕ID":"2/01/03","名":"仕兰雨夜归人篇·第三幕 润德大厦顶层的炎魔刀舞","短名":"仕兰雨夜归人篇·润德大厦顶层的炎魔刀舞","篇":"仕兰雨夜归人篇","篇号":1,"幕号":3,"幕题":"润德大厦顶层的炎魔刀舞","卷":"2","起":20100717,"止":20100717,"起日":"2010-07-17","止日":"2010-07-17","事":[["2-0004-03",20100717,20100717,"昂热亮贤者石拒交龙骨","2010-07-17","常规主线","现实主线"],["2-0004-04",20100717,20100717,"恺撒拒尼伯龙根计划","2010-07-17","常规主线","现实主线"],["2-0004-05",20100717,20100717,"恺撒摔杯拒婚约要挟","2010-07-17","常规主线","现实主线"],["2-0004-06",20100717,20100717,"楚子航暴血斩幻影","2010-07-17","常规主线","现实主线"],["2-0004-07",20100717,20100717,"顶楼夺密见父子照饶命","2010-07-17","常规主线","现实主线"],["2-0005-01",20100717,20100717,"楚子航独拔碎玻璃咽下焦饺子","2010-07-17","常规主线","现实主线"]],"序":2},{"幕ID":"2/01/04","名":"仕兰雨夜归人篇·第四幕 雨夜送别十七岁暗恋","短名":"仕兰雨夜归人篇·雨夜送别十七岁暗恋","篇":"仕兰雨夜归人篇","篇号":1,"幕号":4,"幕题":"雨夜送别十七岁暗恋","卷":"2","起":20100717,"止":20100717,"起日":"2010-07-17","止日":"2010-07-17","事":[["2-0005-02",20100717,20100717,"表白间路鸣泽时停论权与力","2010-07-17","常规主线","现实主线"],["2-0005-03",20100717,20100717,"改口喜欢过你雨夜别初恋","2010-07-17","常规主线","现实主线"],["2-0005-04",20100717,20100717,"雨洗龙血高速夜车交心","2010-07-17","常规主线","现实主线"],["2-0005-05",20100717,20100717,"温泉夜话诺诺剖白择偶真心","2010-07-17","常规主线","现实主线"],["2-0005-06",20100717,20100717,"恺撒越洋求婚入海搏浪","2010-07-17","常规主线","现实主线"],["2-0005-07",20100717,20100717,"诺诺溺梦惊呼李嘉图","2010-07-17","常规主线","现实主线"]],"序":3},{"幕ID":"2/02/01","名":"折翼的中庭之蛇篇·第一幕 芝加哥车站初遇夏弥","短名":"折翼的中庭之蛇篇·芝加哥车站初遇夏弥","篇":"折翼的中庭之蛇篇","篇号":2,"幕号":1,"幕题":"芝加哥车站初遇夏弥","卷":"2","起":20100718,"止":20100718,"起日":"2010-07-18","止日":"2010-07-18","事":[["2-0006-01",20100718,20100718,"楚子航车站接住坠梁夏弥","2010-07-18","常规主线","现实主线"],["2-0006-02",20100718,20100718,"夏弥偷接可乐戏言防师兄","2010-07-18","常规主线","现实主线"],["2-0006-03",20100718,20100718,"酒店同住揭开夏弥预科档案","2010-07-18","常规主线","现实主线"],["2-0006-04",20100718,20100718,"月夜默数夏弥睫毛","2010-07-18","常规主线","现实主线"],["2-0006-05",20100718,20100718,"施耐德私拆铝箱揭脑叶切除史","2010-07-18","常规主线","现实主线"],["2-0006-06",20100718,20100718,"三教授刚焚胶片帕西便登门","2010-07-18","常规主线","现实主线"]],"序":4},{"幕ID":"2/02/02","名":"折翼的中庭之蛇篇·第二幕 群龙盛宴一亿拍下七宗罪","短名":"折翼的中庭之蛇篇·群龙盛宴一亿拍下七宗罪","篇":"折翼的中庭之蛇篇","篇号":2,"幕号":2,"幕题":"群龙盛宴一亿拍下七宗罪","卷":"2","起":20100719,"止":20100719,"起日":"2010-07-19","止日":"2010-07-19","事":[["2-0006-07",20100719,20100719,"路鸣泽送餐赠加钱咒","2010-07-19","常规主线","现实主线"],["2-0006-08",20100719,20100719,"昂热无照狂飙赴拍卖","2010-07-19","常规主线","现实主线"],["2-0006-09",20100719,20100719,"扮暴发户做托被昂热踹下车","2010-07-19","常规主线","现实主线"],["2-0006-10",20100719,20100719,"黑眸独坐百双黄金瞳盛宴","2010-07-19","常规主线","现实主线"],["2-0006-11",20100719,20100719,"争七宗罪狂跳两千万","2010-07-19","常规主线","现实主线"],["2-0006-12",20100719,20100719,"作弊码刷出一亿梭哈夺七宗罪","2010-07-19","常规主线","现实主线"],["2-0006-13",20100719,20100719,"挥金后怕之际获蒙纱女初吻","2010-07-19","常规主线","现实主线"],["2-0006-14",20100719,20100719,"麻衣卸装报捷聊老板抛股","2010-07-19","常规主线","现实主线"]],"序":5},{"幕ID":"2/02/03","名":"折翼的中庭之蛇篇·第三幕 高空坠落的中庭之蛇","短名":"折翼的中庭之蛇篇·高空坠落的中庭之蛇","篇":"折翼的中庭之蛇篇","篇号":2,"幕号":3,"幕题":"高空坠落的中庭之蛇","卷":"2","起":20100719,"止":20100719,"起日":"2010-07-19","止日":"2010-07-19","事":[["2-0007-01",20100719,20100719,"昂热酒局时零剃须","2010-07-19","常规主线","现实主线"],["2-0007-02",20100719,20100719,"汉高会肯德基密探揭全球汇款","2010-07-19","常规主线","现实主线"],["2-0007-04",20100719,20100719,"昂热述双亲赌命护子事","2010-07-19","常规主线","现实主线"],["2-0007-05",20100719,20100719,"昂热剖康河孤魂极速逼出心火","2010-07-19","常规主线","现实主线"],["2-0007-06",20100719,20100719,"摩天轮夏弥诉双生兄往事","2010-07-19","常规主线","现实主线"],["2-0007-07",20100719,20100719,"中庭之蛇路鸣泽时停预警","2010-07-19","常规主线","现实主线"],["2-0007-08",20100719,20100719,"喋血时零中楚子航剥线排险","2010-07-19","常规主线","现实主线"],["2-0007-09",20100719,20100719,"楚子航爆血熔钢坠空引夏弥扑火","2010-07-19","常规主线","现实主线"]],"序":6},{"幕ID":"2/02/04","名":"折翼的中庭之蛇篇·第四幕 地下冰窖惊现大地王踪","短名":"折翼的中庭之蛇篇·地下冰窖惊现大地王踪","篇":"折翼的中庭之蛇篇","篇号":2,"幕号":4,"幕题":"地下冰窖惊现大地王踪","卷":"2","起":20100728,"止":20100809,"起日":"2010-07-28","止日":"2010-08-09","事":[["2-0008-01",20100728,20100728,"终身教授会诊锁定大地君主","2010-07-28","常规主线","现实主线"],["2-0008-02",20100728,20100728,"探冰窖揭玛雅末日","2010-07-28","常规主线","现实主线"],["2-0008-04",20100728,20100728,"昂热深藏龙骨十字","2010-07-28","常规主线","现实主线"],["2-0008-05",20100729,20100729,"夏弥彻夜守榻迎师兄苏醒","2010-07-29","常规主线","现实主线"],["2-0008-06",20100729,20100729,"借楚子航血统谋撤昂热","2010-07-29","常规主线","现实主线"],["2-0008-07",20100729,20100729,"昂热削梨诫爆血暗催眠套秘辛","2010-07-29","常规主线","现实主线"],["2-0008-08",20100729,20100729,"昂热夜会守夜人揭秘尼伯龙根","2010-07-29","常规主线","现实主线"],["2-0009-01",20100805,20100808,"二锅头灌调查团","2010-08-05","常规主线","现实主线"],["2-0009-02",20100809,20100809,"钟楼遣G级芬格尔销黑料","2010-08-09","常规主线","现实主线"]],"序":7},{"幕ID":"2/03/01","名":"京城猎龙迷局篇·第一幕 湮没之井四方夜战","短名":"京城猎龙迷局篇·湮没之井四方夜战","篇":"京城猎龙迷局篇","篇号":3,"幕号":1,"幕题":"湮没之井四方夜战","卷":"2","起":20100809,"止":20100812,"起日":"2010-08-09","止日":"2010-08-12","事":[["2-0009-04",20100809,20100809,"新闻部接管中控室定计栽赃","2010-08-09","常规主线","现实主线"],["2-0009-05",20100809,20100809,"帕西刷白卡受阻夜潜病房采血","2010-08-09","常规主线","现实主线"],["2-0009-06",20100810,20100810,"昂热早施换血计破除死局","2010-08-10","常规主线","现实主线"],["2-0009-07",20100810,20100810,"路明非惊睹婚书瘫坐洗手间","2010-08-10","常规主线","现实主线"],["2-0010-01",20100810,20100810,"楚子航病房问情品尝夏弥甜羹","2010-08-10","常规主线","现实主线"],["2-0010-02",20100812,20100812,"芬格尔戏言点破单恋梦","2010-08-12","常规主线","现实主线"],["2-0010-03",20100812,20100812,"楚子航夜喻冬鱼惊闻夏弥同校","2010-08-12","常规主线","现实主线"],["2-0010-04",20100812,20100812,"芬格尔求阻婚书急赴冰窖","2010-08-12","常规主线","现实主线"],["2-0010-05",20100812,20100812,"黑衣女毁阵恸抱龙骨","2010-08-12","常规主线","现实主线"],["2-0010-06",20100812,20100812,"老板捏停巨镰赐麻衣神代双剑","2010-08-12","常规主线","现实主线"],["2-0010-07",20100812,20100812,"双剑轰塌地井逼两敌同梯逃","2010-08-12","常规主线","现实主线"]],"序":8},{"幕ID":"2/03/02","名":"京城猎龙迷局篇·第二幕 英灵殿听证会绝地翻盘","短名":"京城猎龙迷局篇·英灵殿听证会绝地翻盘","篇":"京城猎龙迷局篇","篇号":3,"幕号":2,"幕题":"英灵殿听证会绝地翻盘","卷":"2","起":20100812,"止":20100813,"起日":"2010-08-12","止日":"2010-08-13","事":[["2-0010-08",20100812,20100812,"赵孟华尾随专员误入地铁迷宫","2010-08-12","常规主线","尼伯龙根幻境"],["2-0011-01",20100813,20100813,"昂热巡毁井惊见龙骨留签","2010-08-13","常规主线","现实主线"],["2-0011-02",20100813,20100813,"赵孟华困鬼车盲拨旧爱","2010-08-13","常规主线","尼伯龙根幻境"],["2-0011-03",20100813,20100813,"超英假新闻当庭破证","2010-08-13","常规主线","现实主线"],["2-0011-04",20100813,20100813,"红衣诺诺激路明非当庭顶罪","2010-08-13","常规主线","现实主线"],["2-0011-05",20100813,20100813,"北京亿万悬赏强断黑血听证会","2010-08-13","常规主线","现实主线"],["2-0011-06",20100813,20100813,"深夜茶会组队启七宗罪","2010-08-13","常规主线","现实主线"],["2-0011-07",20100813,20100813,"血醒七宗罪试刀","2010-08-13","常规主线","现实主线"],["2-0011-08",20100813,20100813,"昂热揭活路亲借折刀","2010-08-13","常规主线","现实主线"]],"序":9},{"幕ID":"2/03/03","名":"京城猎龙迷局篇·第三幕 飞行龙巢夜航北京","短名":"京城猎龙迷局篇·飞行龙巢夜航北京","篇":"京城猎龙迷局篇","篇号":3,"幕号":3,"幕题":"飞行龙巢夜航北京","卷":"2","起":20100813,"止":20100816,"起日":"2010-08-13","止日":"2010-08-16","事":[["2-0011-09",20100813,20100813,"恺撒安珀馆受领火元素弩箭","2010-08-13","常规主线","现实主线"],["2-0011-10",20100813,20100813,"苏茜交爆血秘卷兑现听证交易","2010-08-13","常规主线","现实主线"],["2-0011-11",20100814,20100814,"弗罗斯特锁龙脉拿恺撒作饵","2010-08-14","常规主线","现实主线"],["2-0011-12",20100814,20100814,"各路夜航赴京惊动北极黑影群","2010-08-14","常规主线","现实主线"],["2-0012-01",20100815,20100815,"抵京首日老板严令公开屠龙","2010-08-15","常规主线","现实主线"],["2-0012-02",20100815,20100815,"买通暴雪铡钞雇老罗","2010-08-15","常规主线","现实主线"],["2-0012-03",20100816,20100816,"窝网吧虐菜的路明非被预言成魔","2010-08-16","常规主线","现实主线"],["2-0012-04",20100816,20100816,"夏弥探震源邀楚子航包饺子","2010-08-16","常规主线","现实主线"]],"序":10},{"幕ID":"2/03/04","名":"京城猎龙迷局篇·第四幕 昆明湖水下拥吻订婚","短名":"京城猎龙迷局篇·昆明湖水下拥吻订婚","篇":"京城猎龙迷局篇","篇号":3,"幕号":4,"幕题":"昆明湖水下拥吻订婚","卷":"2","起":20100819,"止":20100821,"起日":"2010-08-19","止日":"2010-08-21","事":[["2-0012-06",20100819,20100819,"凤隆堂茶叙王恭厂秘辛购孤本","2010-08-19","常规主线","现实主线"],["2-0012-07",20100819,20100819,"换喜服揭穿林凤隆真身","2010-08-19","常规主线","现实主线"],["2-0012-08",20100819,20100819,"载喜服满城寻诺诺","2010-08-19","常规主线","现实主线"],["2-0012-09",20100819,20100819,"恺撒昆明湖救美水中订婚","2010-08-19","常规主线","现实主线"],["2-0013-01",20100821,20100821,"楚子航凌晨验血破译金卡秘帖","2010-08-21","常规主线","现实主线"],["2-0013-02",20100821,20100821,"网吧美人计翻车","2010-08-21","常规主线","现实主线"],["2-0013-03",20100821,20100821,"允雯雯寻旧爱后再被求婚片诛心","2010-08-21","常规主线","现实主线"],["2-0013-04",20100821,20100821,"雨街拒魔鬼入巷救人遭群殴","2010-08-21","常规主线","现实主线"],["2-0013-05",20100821,20100821,"初试融合秒混混逃入青雾隧道","2010-08-21","常规主线","现实主线"]],"序":11},{"幕ID":"2/04/01","名":"凡王之血必以剑终篇·第一幕 幽灵地铁驶向第零站","短名":"凡王之血必以剑终篇·幽灵地铁驶向第零站","篇":"凡王之血必以剑终篇","篇号":4,"幕号":1,"幕题":"幽灵地铁驶向第零站","卷":"2","起":20100822,"止":20100822,"起日":"2010-08-22","止日":"2010-08-22","事":[["2-0014-01",20100822,20100822,"暗补方程诱楚子航夜遇鬼车","2010-08-22","常规主线","现实主线"],["2-0014-02",20100822,20100822,"幽灵车撞碎镰鼬救路明非","2010-08-22","常规主线","尼伯龙根幻境"],["2-0014-03",20100822,20100822,"火龙卷合击焚尽死侍","2010-08-22","常规主线","尼伯龙根幻境"],["2-0014-04",20100822,20100822,"车厢重逢赵孟华同坐瓶盖赌桌","2010-08-22","常规主线","尼伯龙根幻境"],["2-0014-05",20100822,20100822,"受托筹码翻同花顺破荷官","2010-08-22","常规主线","尼伯龙根幻境"],["2-0014-06",20100822,20100822,"检修车驰抵第零站遭迈巴赫撞飞","2010-08-22","常规主线","尼伯龙根幻境"],["2-0015-01",20100822,20100822,"恺撒订凤冠持罗盘探出地变","2010-08-22","常规主线","现实主线"],["2-0015-02",20100822,20100822,"陪石化巨龙吃薯片看赌圣","2010-08-22","常规主线","尼伯龙根幻境"]],"序":12},{"幕ID":"2/04/02","名":"凡王之血必以剑终篇·第二幕 三度暴血手刃夏弥","短名":"凡王之血必以剑终篇·三度暴血手刃夏弥","篇":"凡王之血必以剑终篇","篇号":4,"幕号":2,"幕题":"三度暴血手刃夏弥","卷":"2","起":20100822,"止":20100822,"起日":"2010-08-22","止日":"2010-08-22","事":[["2-0015-03",20100822,20100822,"爆血双剑贯碎龙脑","2010-08-22","常规主线","尼伯龙根幻境"],["2-0015-04",20100822,20100822,"夏弥黑爪穿胸自揭龙王真身","2010-08-22","常规主线","尼伯龙根幻境"],["2-0015-05",20100822,20100822,"拒白玫瑰交易看师兄死斗","2010-08-22","常规主线","尼伯龙根幻境"],["2-0015-07",20100822,20100822,"夏弥校歌唤旧忆","2010-08-22","常规主线","尼伯龙根幻境"],["2-0015-08",20100822,20100822,"生死相拥折刀诛夏弥","2010-08-22","常规主线","尼伯龙根幻境"],["2-0015-09",20100822,20100822,"芬里厄吞妹腾空跳起湿婆业舞","2010-08-22","常规主线","尼伯龙根幻境"]],"序":13},{"幕ID":"2/04/03","名":"凡王之血必以剑终篇·第三幕 三喝撤销斩断湿婆业舞","短名":"凡王之血必以剑终篇·三喝撤销斩断湿婆业舞","篇":"凡王之血必以剑终篇","篇号":4,"幕号":3,"幕题":"三喝撤销斩断湿婆业舞","卷":"2","起":20100822,"止":20100822,"起日":"2010-08-22","止日":"2010-08-22","事":[["2-0016-01",20100822,20100822,"恺撒炸镰鼬皇寻诺诺","2010-08-22","常规主线","现实主线"],["2-0016-02",20100822,20100822,"闻诺诺搏杀恺撒首开爆血破亭","2010-08-22","常规主线","现实主线"],["2-0016-03",20100822,20100822,"楚子航启动地铁跳车赴死","2010-08-22","常规主线","尼伯龙根幻境"],["2-0016-04",20100822,20100822,"闻迟到生日歌逆行救兄贯腹签契","2010-08-22","常规主线","尼伯龙根幻境"],["2-0016-05",20100822,20100822,"三喝撤销七剑弑龙王","2010-08-22","常规主线","尼伯龙根幻境"],["2-0016-06",20100822,20100822,"魔兽全服首杀掩盖京城屠龙血战","2010-08-22","常规主线","现实主线"],["2-0016-07",20100822,20100822,"芬里厄吐出夏弥唤姐化骨","2010-08-22","常规主线","尼伯龙根幻境"],["2-0016-08",20100822,20100822,"路明非哭扛师兄登金卡专列","2010-08-22","常规主线","尼伯龙根幻境"]],"序":14},{"幕ID":"2/04/04","名":"凡王之血必以剑终篇·第四幕 悼亡日下午茶后的凛冬","短名":"凡王之血必以剑终篇·悼亡日下午茶后的凛冬","篇":"凡王之血必以剑终篇","篇号":4,"幕号":4,"幕题":"悼亡日下午茶后的凛冬","卷":"2","起":20100923,"止":20101225,"起日":"2010-09-23","止日":"2010-12-25","事":[["0-0001-05",20100923,20100923,"昂热撕台历讲百年悼亡史","2010-09-23","常规主线","现实主线"],["2-0016-09",20100923,20100923,"昂热抚照确信故友尚在","2010-09-23","常规主线","现实主线"],["2-0016-10",20101224,20101224,"平安夜遥祝旧爱叹生命余半","2010-12-24","常规主线","现实主线"],["2-0016-11",20101224,20101224,"斜阳独眠夏弥空屋","2010-12-24","常规主线","现实主线"],["2-0016-12",20101225,20101225,"京城罗马两场夜谈揭开宿命暗棋","2010-12-25","常规主线","现实主线"]],"序":15}]},{"名":"3","标题":"黑月之潮","幕":[{"幕ID":"3/01/01","名":"极渊高天原篇·第一幕 日本海沟的古龙心跳","短名":"极渊高天原篇·日本海沟的古龙心跳","篇":"极渊高天原篇","篇号":1,"幕号":1,"幕题":"日本海沟的古龙心跳","卷":"3","起":20110307,"止":20110321,"起日":"2011-03-07","止日":"2011-03-21","事":[["3-0003-02",20110307,20110307,"樱井明受赠基因药弑师越狱","2011-03-07","常规主线","历史往事"],["3-0001-01",20110321,20110321,"恺撒包场定制环球世纪婚礼","2011-03-21","常规主线","现实主线"],["3-0001-02",20110321,20110321,"硫磺井爆夜恺撒悬赏明治神宫","2011-03-21","常规主线","现实主线"],["3-0001-04",20110321,20110321,"楚子航与路明非午夜餐厅剖白","2011-03-21","常规主线","现实主线"],["3-0001-05",20110321,20110321,"路鸣泽现身餐厅怂恿杀恺撒","2011-03-21","常规主线","现实主线"],["3-0001-06",20110321,20110321,"日本海沟惊现古龙胚胎心跳","2011-03-21","常规主线","现实主线"],["3-0001-07",20110321,20110321,"昂热敲定深潜爆破赴日方案","2011-03-21","常规主线","现实主线"],["3-0003-01",20110321,20110321,"源稚生海港浇人桩审小山隆造","2011-03-21","常规主线","现实主线"]],"序":0},{"幕ID":"3/01/02","名":"极渊高天原篇·第二幕 峡山大桥雨夜斩鬼","短名":"极渊高天原篇·峡山大桥雨夜斩鬼","篇":"极渊高天原篇","篇号":1,"幕号":2,"幕题":"峡山大桥雨夜斩鬼","卷":"3","起":20110322,"止":20110322,"起日":"2011-03-22","止日":"2011-03-22","事":[["3-0002-01",20110322,20110322,"冰海入梦预告休假","2011-03-22","常规主线","现实主线"],["3-0002-02",20110322,20110322,"拒卖诺诺后魔鬼钓黑龙掀潮","2011-03-22","常规主线","现实主线"],["3-0002-03",20110322,20110322,"接赴日急令翻见诺诺孤独影集","2011-03-22","常规主线","现实主线"],["3-0003-03",20110322,20110322,"樱伪装自闭少女列车稳住凶徒","2011-03-22","常规主线","现实主线"],["3-0003-04",20110322,20110322,"樱井明注射末支药剂放走少女","2011-03-22","常规主线","现实主线"],["3-0003-05",20110322,20110322,"源稚生峡山大桥激战樱井明","2011-03-22","常规主线","现实主线"],["3-0003-06",20110322,20110322,"源稚生焚车灭迹急返东京","2011-03-22","常规主线","现实主线"],["3-0003-07",20110322,20110322,"橘政宗锻刀定策掩埋神葬所","2011-03-22","常规主线","现实主线"],["3-0003-08",20110322,20110322,"弗罗斯特惊闻恺撒赴日孤立无援","2011-03-22","常规主线","现实主线"]],"序":1},{"幕ID":"3/01/03","名":"极渊高天原篇·第三幕 专机强降横滨遭通缉","短名":"极渊高天原篇·专机强降横滨遭通缉","篇":"极渊高天原篇","篇号":1,"幕号":3,"幕题":"专机强降横滨遭通缉","卷":"3","起":20110323,"止":20110323,"起日":"2011-03-23","止日":"2011-03-23","事":[["3-0004-01",20110323,20110323,"专机赴日揭晓列宁号SS级任务","2011-03-23","常规主线","现实主线"],["3-0004-02",20110323,20110323,"废机场立威反被和服组破势","2011-03-23","常规主线","现实主线"],["3-0004-03",20110323,20110323,"旧祸招来重警逼专机射导弹突围","2011-03-23","常规主线","现实主线"],["3-0004-04",20110323,20110323,"矢吹樱车顶飞刃破警围","2011-03-23","常规主线","现实主线"],["3-0004-05",20110323,20110323,"约逛牛郎店途中三人遭通缉","2011-03-23","常规主线","现实主线"],["3-0005-01",20110323,20110323,"三人入住半岛酒店查蛇岐八家","2011-03-23","常规主线","现实主线"]],"序":2},{"幕ID":"3/01/04","名":"极渊高天原篇·第四幕 极乐馆里的杨贵妃之舞","短名":"极渊高天原篇·极乐馆里的杨贵妃之舞","篇":"极渊高天原篇","篇号":1,"幕号":4,"幕题":"极乐馆里的杨贵妃之舞","卷":"3","起":20110323,"止":20110323,"起日":"2011-03-23","止日":"2011-03-23","事":[["3-0005-02",20110323,20110323,"源稚生神社独饮惊觉幕后设局","2011-03-23","常规主线","现实主线"],["3-0005-03",20110323,20110323,"源稚生神社代打街霸五秒救场","2011-03-23","常规主线","现实主线"],["3-0005-04",20110323,20110323,"橘政宗立屏风表决讨伐猛鬼众","2011-03-23","常规主线","现实主线"],["3-0005-05",20110323,20110323,"极乐馆樱井小暮替赌客血腥复仇","2011-03-23","常规主线","现实主线"],["3-0005-06",20110323,20110323,"风间琉璃舞罢令灭口","2011-03-23","常规主线","现实主线"],["3-0005-07",20110323,20110323,"风间琉璃看中路明非乘机赴东京","2011-03-23","常规主线","现实主线"]],"序":3},{"幕ID":"3/01/05","名":"极渊高天原篇·第五幕 醒神寺滚水茶道试锋芒","短名":"极渊高天原篇·醒神寺滚水茶道试锋芒","篇":"极渊高天原篇","篇号":1,"幕号":5,"幕题":"醒神寺滚水茶道试锋芒","卷":"3","起":20110324,"止":20110324,"起日":"2011-03-24","止日":"2011-03-24","事":[["3-0006-01",20110324,20110324,"雨后赴分部途论日本神裔谜团","2011-03-24","常规主线","现实主线"],["3-0006-02",20110324,20110324,"参观源氏重工黑道帝国三中枢","2011-03-24","常规主线","现实主线"],["3-0006-03",20110324,20110324,"醒神寺点破俄裔饮滚茶破招","2011-03-24","常规主线","现实主线"],["3-0006-04",20110324,20110324,"源稚生部署塔斯卡罗拉龙渊计划","2011-03-24","常规主线","现实主线"],["3-0006-05",20110324,20110324,"铁穹神殿验看膏药旗深潜器","2011-03-24","常规主线","现实主线"],["3-0007-01",20110324,20110324,"秋叶原扫货归来夜宴托查村雨","2011-03-24","常规主线","现实主线"],["3-0007-03",20110324,20110324,"闻象龟自白恺撒劝其私奔","2011-03-24","常规主线","现实主线"]],"序":4},{"幕ID":"3/01/06","名":"极渊高天原篇·第六幕 蜘蛛切一刀镇新宿","短名":"极渊高天原篇·蜘蛛切一刀镇新宿","篇":"极渊高天原篇","篇号":1,"幕号":6,"幕题":"蜘蛛切一刀镇新宿","卷":"3","起":20110324,"止":20110324,"起日":"2011-03-24","止日":"2011-03-24","事":[["3-0007-04",20110324,20110324,"源稚生引曹操语论黑道影中社会","2011-03-24","常规主线","现实主线"],["3-0007-05",20110324,20110324,"飞车闯新宿玩具店围小混混","2011-03-24","常规主线","现实主线"],["3-0007-06",20110324,20110324,"矢吹樱掷刀逼切指","2011-03-24","常规主线","现实主线"],["3-0007-07",20110324,20110324,"野田寿欲切指被拆穿球棒暗恋","2011-03-24","常规主线","现实主线"],["3-0007-09",20110324,20110324,"名刀镇街护双雄店中言和","2011-03-24","常规主线","现实主线"],["3-0007-10",20110324,20110324,"蜘蛛切镇百众令恺撒折服认友","2011-03-24","常规主线","现实主线"]],"序":5},{"幕ID":"3/01/07","名":"极渊高天原篇·第七幕 须弥座集结前的格陵兰旧档","短名":"极渊高天原篇·须弥座集结前的格陵兰旧档","篇":"极渊高天原篇","篇号":1,"幕号":7,"幕题":"须弥座集结前的格陵兰旧档","卷":"3","起":20110325,"止":20110325,"起日":"2011-03-25","止日":"2011-03-25","事":[["3-0008-01",20110325,20110325,"摩尼丸烹蟹泊须弥座","2011-03-25","常规主线","现实主线"],["3-0008-02",20110325,20110325,"须弥座千人布防静候下潜令","2011-03-25","常规主线","现实主线"],["3-0008-03",20110325,20110325,"曼施坦因黑卡逼宫惊见干尸半脸","2011-03-25","常规主线","现实主线"],["3-0008-05",20110325,20110325,"密档揭穿校董双标","2011-03-25","常规主线","现实主线"],["3-0008-06",20110325,20110325,"施耐德餐刀刺心证噬罪","2011-03-25","常规主线","现实主线"],["3-0008-08",20110325,20110325,"父子话唤醒雨夜招徒旧忆","2011-03-25","常规主线","现实主线"],["3-0008-09",20110325,20110325,"曼施坦因闻太子秘闻交黑卡放行","2011-03-25","常规主线","现实主线"]],"序":6},{"幕ID":"3/01/08","名":"极渊高天原篇·第八幕 下潜八千米黑铁神葬所","短名":"极渊高天原篇·下潜八千米黑铁神葬所","篇":"极渊高天原篇","篇号":1,"幕号":8,"幕题":"下潜八千米黑铁神葬所","卷":"3","起":20110325,"止":20110325,"起日":"2011-03-25","止日":"2011-03-25","事":[["3-0009-01",20110325,20110325,"施耐德密令见门即返航","2011-03-25","常规主线","现实主线"],["3-0009-02",20110325,20110325,"橘政宗随深潜入海暗遣绘梨衣","2011-03-25","常规主线","现实主线"],["3-0009-03",20110325,20110325,"酒德麻衣潜舱拆弹","2011-03-25","常规主线","现实主线"],["3-0009-04",20110325,20110325,"深潜器失压坠七千九百米","2011-03-25","常规主线","现实主线"],["3-0009-05",20110325,20110325,"极渊霞光下乌贼拔鳃毙巨鲨","2011-03-25","常规主线","现实主线"],["3-0009-06",20110325,20110325,"鬼齿龙蝰噬鲨引源稚生叩问暴力","2011-03-25","常规主线","现实主线"],["3-0010-01",20110325,20110325,"极渊现黑铁龙城","2011-03-25","常规主线","现实主线"],["3-0010-02",20110325,20110325,"巨型鸟居前断联恺撒命查伪文","2011-03-25","常规主线","现实主线"],["3-0010-03",20110325,20110325,"穿高天原鸟居惊醒千点心跳","2011-03-25","常规主线","现实主线"],["3-0010-04",20110325,20110325,"列宁号化古龙胎盘血祭高天原","2011-03-25","常规主线","现实主线"],["3-0010-05",20110325,20110325,"源稚生誓师问樱背叛之道","2011-03-25","常规主线","现实主线"],["3-0010-06",20110325,20110325,"启核爆深海口述遗书","2011-03-25","常规主线","现实主线"]],"序":7},{"幕ID":"3/01/09","名":"极渊高天原篇·第九幕 君焰推进器冲出八千米深渊","短名":"极渊高天原篇·君焰推进器冲出八千米深渊","篇":"极渊高天原篇","篇号":1,"幕号":9,"幕题":"君焰推进器冲出八千米深渊","卷":"3","起":20110325,"止":20110325,"起日":"2011-03-25","止日":"2011-03-25","事":[["3-0011-01",20110325,20110325,"核舱熄火逼恺撒孤身出舱点火","2011-03-25","常规主线","现实主线"],["3-0011-02",20110325,20110325,"楚子航出舱营救陷幻境恺撒","2011-03-25","常规主线","现实主线"],["3-0011-03",20110325,20110325,"弹网失守海底龙蝰围逼双雄","2011-03-25","常规主线","现实主线"],["3-0011-04",20110325,20110325,"路鸣泽命麻衣清场论三死逼契","2011-03-25","常规主线","现实主线"],["3-0011-05",20110325,20110325,"幻境护恺撒免交易获密码","2011-03-25","常规主线","现实主线"],["3-0011-06",20110325,20110325,"核爆重启后楚子航燃君焰推艇","2011-03-25","常规主线","现实主线"],["3-0011-07",20110325,20110325,"源稚生被迫弃绞盘由绘梨衣封海","2011-03-25","常规主线","现实主线"],["3-0011-08",20110325,20110325,"绘梨衣冰枪诛龙赠黄鸭","2011-03-25","常规主线","现实主线"],["3-0012-02",20110325,20110325,"木村浩夜迎真主","2011-03-25","常规主线","现实主线"],["3-0012-03",20110325,20110325,"苏恩曦观潮遥控美舰剿尸守","2011-03-25","常规主线","现实主线"],["3-0012-04",20110325,20110325,"调战斧焚海剿魔获老管家救驾","2011-03-25","常规主线","现实主线"]],"序":8},{"幕ID":"3/02/01","名":"东京牛郎夜奔篇·第一幕 庞贝跳伞示警神灾","短名":"东京牛郎夜奔篇·庞贝跳伞示警神灾","篇":"东京牛郎夜奔篇","篇号":2,"幕号":1,"幕题":"庞贝跳伞示警神灾","卷":"3","起":20110326,"止":20110326,"起日":"2011-03-26","止日":"2011-03-26","事":[["3-0012-05",20110326,20110326,"昂热筹黑卡破网突逢庞贝跳伞","2011-03-26","常规主线","现实主线"],["3-0012-06",20110326,20110326,"昂热亮盟约剖八家叛局","2011-03-26","常规主线","现实主线"],["3-0012-07",20110326,20110326,"庞贝演神灾揭日本沉没危机","2011-03-26","常规主线","现实主线"],["3-0012-08",20110326,20110326,"昂热佩折刀赴日","2011-03-26","常规主线","现实主线"],["3-0013-01",20110326,20110326,"麻衣鳞化濒危闯温泉求援","2011-03-26","常规主线","现实主线"],["3-0013-02",20110326,20110326,"苏恩曦输血救友获老板赠和服","2011-03-26","常规主线","现实主线"],["3-0013-03",20110326,20110326,"老板戏披诺顿骨封存古龙核","2011-03-26","常规主线","现实主线"],["3-0013-04",20110326,20110326,"老板忧狂徒觉醒撑伞雨径吻双猫","2011-03-26","常规主线","现实主线"]],"序":9},{"幕ID":"3/02/02","名":"东京牛郎夜奔篇·第二幕 落魄千鹤町圆厅盲战","短名":"东京牛郎夜奔篇·落魄千鹤町圆厅盲战","篇":"东京牛郎夜奔篇","篇号":2,"幕号":2,"幕题":"落魄千鹤町圆厅盲战","卷":"3","起":20110326,"止":20110326,"起日":"2011-03-26","止日":"2011-03-26","事":[["3-0014-01",20110326,20110326,"恺撒落魄抵千鹤町误入曼波网吧","2011-03-26","常规主线","现实主线"],["3-0014-02",20110326,20110326,"Eva查出安全港变色情店","2011-03-26","常规主线","现实主线"],["3-0014-03",20110326,20110326,"恺撒藏曼波逢麻生真遭敌锁定","2011-03-26","常规主线","现实主线"],["3-0014-04",20110326,20110326,"真赞恺撒善良触动亡母童年追忆","2011-03-26","常规主线","现实主线"],["3-0014-06",20110326,20110326,"误连假诺玛获Eva断电指路","2011-03-26","常规主线","现实主线"],["3-0014-07",20110326,20110326,"恺撒扛旗袍路明非闯圆厅","2011-03-26","常规主线","现实主线"],["3-0014-08",20110326,20110326,"摸黑拼刀认出楚子航退群敌","2011-03-26","常规主线","现实主线"]],"序":10},{"幕ID":"3/02/03","名":"东京牛郎夜奔篇·第三幕 火场痛失麻生真","短名":"东京牛郎夜奔篇·火场痛失麻生真","篇":"东京牛郎夜奔篇","篇号":2,"幕号":3,"幕题":"火场痛失麻生真","卷":"3","起":20110326,"止":20110326,"起日":"2011-03-26","止日":"2011-03-26","事":[["3-0014-09",20110326,20110326,"躲铁柜避铲车炸管潜逃","2011-03-26","常规主线","现实主线"],["3-0014-10",20110326,20110326,"夺跑车脱围后为救麻生真折返","2011-03-26","常规主线","现实主线"],["3-0014-11",20110326,20110326,"暴血跃救失手痛失麻生真","2011-03-26","常规主线","现实主线"],["3-0014-12",20110326,20110326,"人造月光下恺撒驾铲车破墙接箱","2011-03-26","常规主线","现实主线"],["3-0014-13",20110326,20110326,"剿赤备路明非飞扑挡枪","2011-03-26","常规主线","现实主线"],["3-0014-14",20110326,20110326,"源稚生勘案誓诛内鬼","2011-03-26","常规主线","现实主线"],["3-0016-09",20110326,20110326,"苏恩曦百亿买店布车网捞三人","2011-03-26","常规主线","历史往事"]],"序":11},{"幕ID":"3/02/04","名":"东京牛郎夜奔篇·第四幕 玉藻前时间零折剑斩圣","短名":"东京牛郎夜奔篇·玉藻前时间零折剑斩圣","篇":"东京牛郎夜奔篇","篇号":2,"幕号":4,"幕题":"玉藻前时间零折剑斩圣","卷":"3","起":20110327,"止":20110328,"起日":"2011-03-27","止日":"2011-03-28","事":[["3-0015-01",20110327,20110327,"绘梨衣胜兄隔门递字条","2011-03-27","常规主线","现实主线"],["3-0015-02",20110327,20110327,"蛇岐八家签令全面讨猛鬼众","2011-03-27","常规主线","现实主线"],["3-0015-03",20110327,20110327,"源稚生诉斩弟痛坠橘政宗慈父网","2011-03-27","常规主线","现实主线"],["3-0015-04",20110328,20110328,"昂热抵日夜赴玉藻前","2011-03-28","常规主线","现实主线"],["3-0015-05",20110328,20110328,"定攻极乐馆后橘政宗惊觉驰援","2011-03-28","常规主线","现实主线"],["3-0015-06",20110328,20110328,"源稚生阅昂热旧照悟黑道前辈锋芒","2011-03-28","常规主线","现实主线"],["3-0015-09",20110328,20110328,"昂热揭白王血裔激怒犬山贺","2011-03-28","常规主线","现实主线"],["3-0015-10",20110328,20110328,"双球棒横扫玉藻前","2011-03-28","常规主线","现实主线"],["3-0015-11",20110328,20110328,"犬山贺九阶刹那破防划伤昂热","2011-03-28","常规主线","现实主线"],["3-0015-12",20110328,20110328,"昂热剖苦心师徒解怨","2011-03-28","常规主线","现实主线"],["3-0015-13",20110328,20110328,"犬山贺舍身替师挡弹临终指迷津","2011-03-28","常规主线","现实主线"]],"序":12},{"幕ID":"3/02/05","名":"东京牛郎夜奔篇·第五幕 新宿高天原全员晋升牛郎","短名":"东京牛郎夜奔篇·新宿高天原全员晋升牛郎","篇":"东京牛郎夜奔篇","篇号":2,"幕号":5,"幕题":"新宿高天原全员晋升牛郎","卷":"3","起":20110329,"止":20110329,"起日":"2011-03-29","止日":"2011-03-29","事":[["3-0016-01",20110329,20110329,"路明非浴醒惊见浓妆恺撒","2011-03-29","常规主线","现实主线"],["3-0016-02",20110329,20110329,"踏入高天原惊见师兄切鱼夺魁","2011-03-29","常规主线","现实主线"],["3-0016-03",20110329,20110329,"泡澡挑明反攻志奉召面试","2011-03-29","常规主线","现实主线"],["3-0016-04",20110329,20110329,"昂热火光送灵赶赴置业密谈","2011-03-29","常规主线","现实主线"],["3-0016-05",20110329,20110329,"双雄大海厅论道解术","2011-03-29","常规主线","现实主线"],["3-0016-06",20110329,20110329,"路明非答无悔之爱获捧转正","2011-03-29","常规主线","现实主线"],["3-0016-07",20110329,20110329,"麻衣密室听花语掷金刷票","2011-03-29","常规主线","现实主线"],["3-0016-08",20110329,20110329,"座头鲸忆百亿卖店","2011-03-29","常规主线","现实主线"],["3-0016-10",20110329,20110329,"露台捏黄鸭悔三峡怯懦","2011-03-29","常规主线","现实主线"]],"序":13},{"幕ID":"3/02/06","名":"东京牛郎夜奔篇·第六幕 红莲焚尽极乐馆","短名":"东京牛郎夜奔篇·红莲焚尽极乐馆","篇":"东京牛郎夜奔篇","篇号":2,"幕号":6,"幕题":"红莲焚尽极乐馆","卷":"3","起":20110401,"止":20110403,"起日":"2011-04-01","止日":"2011-04-03","事":[["3-0017-01",20110401,20110401,"源稚生围焚极乐馆闻歌赴火","2011-04-01","常规主线","现实主线"],["3-0017-02",20110401,20110401,"小暮拒降饮药化鬼","2011-04-01","常规主线","现实主线"],["3-0017-03",20110401,20110401,"源稚生斩小暮暗疑遭错认","2011-04-01","常规主线","现实主线"],["3-0017-04",20110401,20110401,"风间琉璃夜游登车闻小暮战死","2011-04-01","常规主线","现实主线"],["3-0017-05",20110401,20110401,"割喉斥王将雨夜饮魔药悲歌","2011-04-01","常规主线","现实主线"],["3-0017-06",20110403,20110403,"路明非救场遭扑突获传召","2011-04-03","常规主线","现实主线"],["3-0017-07",20110403,20110403,"迷客造假证夜袭敌巢","2011-04-03","常规主线","现实主线"],["3-0017-08",20110403,20110403,"钻水轮入铁穹神殿","2011-04-03","常规主线","现实主线"],["3-0017-09",20110403,20110403,"趁潜艇卸罐白鲨替死潜入里区","2011-04-03","常规主线","现实主线"],["3-0017-10",20110403,20110403,"混搬档案闻昂热抵京潜高层","2011-04-03","常规主线","现实主线"]],"序":14},{"幕ID":"3/02/07","名":"东京牛郎夜奔篇·第七幕 源氏重工暗室初见巫女","短名":"东京牛郎夜奔篇·源氏重工暗室初见巫女","篇":"东京牛郎夜奔篇","篇号":2,"幕号":7,"幕题":"源氏重工暗室初见巫女","卷":"3","起":20110403,"止":20110403,"起日":"2011-04-03","止日":"2011-04-03","事":[["3-0018-01",20110403,20110403,"入染血阴殿破译白王皇血","2011-04-03","常规主线","现实主线"],["3-0018-02",20110403,20110403,"轰塌那落珈放死侍","2011-04-03","常规主线","现实主线"],["3-0018-03",20110403,20110403,"勘化龙壁画割残片轰梯阻敌","2011-04-03","常规主线","现实主线"],["3-0018-04",20110403,20110403,"源稚生震中斩缆冲楼","2011-04-03","常规主线","现实主线"],["3-0018-05",20110403,20110403,"源稚生碎门中伏施无刀取脱困","2011-04-03","常规主线","现实主线"],["3-0018-06",20110403,20110403,"十三连闪撼皇雪茄泄真身","2011-04-03","常规主线","现实主线"],["3-0018-07",20110403,20110403,"签收魔鬼手机救人潜克西层","2011-04-03","常规主线","现实主线"],["3-0018-08",20110403,20110403,"昂热雨夜查黑天神社地契寻故友","2011-04-03","常规主线","现实主线"],["3-0018-09",20110403,20110403,"强震打断四番八相","2011-04-03","常规主线","现实主线"],["3-0018-10",20110403,20110403,"窒息血室开金库初见红发少女","2011-04-03","常规主线","现实主线"],["3-0018-11",20110403,20110403,"火场破龙骨押皇爬电梯井","2011-04-03","常规主线","现实主线"]],"序":15},{"幕ID":"3/02/08","名":"东京牛郎夜奔篇·第八幕 凭小黄鸭结盟绘梨衣突围","短名":"东京牛郎夜奔篇·凭小黄鸭结盟绘梨衣突围","篇":"东京牛郎夜奔篇","篇号":2,"幕号":8,"幕题":"凭小黄鸭结盟绘梨衣突围","卷":"3","起":20110403,"止":20110403,"起日":"2011-04-03","止日":"2011-04-03","事":[["3-0019-01",20110403,20110403,"绘梨衣认小黄鸭掷刀慑群魔","2011-04-03","常规主线","现实主线"],["3-0019-02",20110403,20110403,"井口击退死侍割绳结盟","2011-04-03","常规主线","现实主线"],["3-0019-03",20110403,20110403,"开宝库披甲配枪","2011-04-03","常规主线","现实主线"],["3-0019-04",20110403,20110403,"六楼审判清场救人乘吊篮登顶","2011-04-03","常规主线","现实主线"],["3-0019-05",20110403,20110403,"割腕诱死侍退厅定闷烧计","2011-04-03","常规主线","现实主线"],["3-0019-06",20110403,20110403,"假特警天台捞走两人","2011-04-03","常规主线","现实主线"],["3-0019-07",20110403,20110403,"水银弹开路源稚生霜降斩首领","2011-04-03","常规主线","现实主线"]],"序":16},{"幕ID":"3/02/09","名":"东京牛郎夜奔篇·第九幕 那落珈电梯井的正义朋友","短名":"东京牛郎夜奔篇·那落珈电梯井的正义朋友","篇":"东京牛郎夜奔篇","篇号":2,"幕号":9,"幕题":"那落珈电梯井的正义朋友","卷":"3","起":20110403,"止":20110403,"起日":"2011-04-03","止日":"2011-04-03","事":[["3-0019-08",20110403,20110403,"王权镇群魔火拳焚画厅","2011-04-03","常规主线","现实主线"],["3-0019-09",20110403,20110403,"楚子航披血甲独入火海诱敌","2011-04-03","常规主线","现实主线"],["3-0019-10",20110403,20110403,"恺撒怒捆源稚生飞刀炸魔救友","2011-04-03","常规主线","现实主线"],["3-0019-11",20110403,20110403,"源稚生割脉掷衣救敌","2011-04-03","常规主线","现实主线"],["3-0019-12",20110403,20110403,"源稚生切腹贯刃携母死侍同坠","2011-04-03","常规主线","现实主线"],["3-0019-13",20110403,20110403,"倒吊清唱别宿敌夜查那落珈","2011-04-03","常规主线","现实主线"]],"序":17},{"幕ID":"3/02/10","名":"东京牛郎夜奔篇·第十幕 雨夜拉面摊重逢影子天皇","短名":"东京牛郎夜奔篇·雨夜拉面摊重逢影子天皇","篇":"东京牛郎夜奔篇","篇号":2,"幕号":10,"幕题":"雨夜拉面摊重逢影子天皇","卷":"3","起":20110403,"止":20110403,"起日":"2011-04-03","止日":"2011-04-03","事":[["3-0020-01",20110403,20110403,"雨夜拉面摊昂热重逢前影皇上杉越","2011-04-03","常规主线","现实主线"],["3-0020-02",20110403,20110403,"橘政宗着克格勃装请罪谈无名港","2011-04-03","常规主线","现实主线"],["3-0020-04",20110403,20110403,"夜述古卷断白王入京","2011-04-03","常规主线","现实主线"],["3-0020-05",20110403,20110403,"橘政宗编谎嫁祸断五指代剖腹","2011-04-03","常规主线","现实主线"],["3-0020-08",20110403,20110403,"上杉越点破绝嗣","2011-04-03","常规主线","现实主线"]],"序":18},{"幕ID":"3/02/11","名":"东京牛郎夜奔篇·第十一幕 雷夜共望粉紫天空树","短名":"东京牛郎夜奔篇·雷夜共望粉紫天空树","篇":"东京牛郎夜奔篇","篇号":2,"幕号":11,"幕题":"雷夜共望粉紫天空树","卷":"3","起":20110404,"止":20110404,"起日":"2011-04-04","止日":"2011-04-04","事":[["3-0021-01",20110404,20110404,"肥婆闹店遭拔刀封喉","2011-04-04","常规主线","现实主线"],["3-0021-02",20110404,20110404,"风间琉璃煮面解围投壁画请柬","2011-04-04","常规主线","现实主线"],["3-0021-03",20110404,20110404,"挤胶囊房惊见绘梨衣沐浴","2011-04-04","常规主线","现实主线"],["3-0021-04",20110404,20110404,"定性最强之鬼倾囊委任看护","2011-04-04","常规主线","现实主线"],["3-0021-05",20110404,20110404,"顶十亿全城悬红吃火锅遭暗拍","2011-04-04","常规主线","现实主线"],["3-0021-06",20110404,20110404,"熊猫保育员组智囊启动真人秀骗局","2011-04-04","常规主线","现实主线"],["3-0021-07",20110404,20110404,"夜看老剧获点破白王钥匙","2011-04-04","常规主线","现实主线"],["3-0021-08",20110404,20110404,"滑闯浴室约游天空树","2011-04-04","常规主线","现实主线"],["3-0021-09",20110404,20110404,"麻衣领受七日婚礼死限","2011-04-04","常规主线","现实主线"]],"序":19},{"幕ID":"3/02/12","名":"东京牛郎夜奔篇·第十二幕 银座歌舞伎座的凄艳古事记","短名":"东京牛郎夜奔篇·银座歌舞伎座的凄艳古事记","篇":"东京牛郎夜奔篇","篇号":2,"幕号":12,"幕题":"银座歌舞伎座的凄艳古事记","卷":"3","起":20110405,"止":20110405,"起日":"2011-04-05","止日":"2011-04-05","事":[["3-0022-01",20110405,20110405,"绘梨衣换新妆渐成诺诺影子","2011-04-05","常规主线","现实主线"],["3-0022-02",20110405,20110405,"银座首演古事记","2011-04-05","常规主线","现实主线"],["3-0022-04",20110405,20110405,"卸妆认龙王解古画","2011-04-05","常规主线","现实主线"],["3-0022-05",20110405,20110405,"亮黑天鹅港罪证邀双雄杀王将","2011-04-05","常规主线","现实主线"],["3-0022-06",20110405,20110405,"发头条逼结盟留旧照告皇兄","2011-04-05","常规主线","现实主线"],["3-0022-07",20110405,20110405,"恺撒卖车筹游园巨款","2011-04-05","常规主线","现实主线"],["3-0022-08",20110405,20110405,"订法餐包蛇船立誓留守讨血债","2011-04-05","常规主线","现实主线"]],"序":20},{"幕ID":"3/03/01","名":"神国画卷崩裂篇·第一幕 夜探鹿取赤鬼川","短名":"神国画卷崩裂篇·夜探鹿取赤鬼川","篇":"神国画卷崩裂篇","篇号":3,"幕号":1,"幕题":"夜探鹿取赤鬼川","卷":"3","起":20110405,"止":20110408,"起日":"2011-04-05","止日":"2011-04-08","事":[["3-0023-01",20110405,20110405,"鹿取掘井焚红衣","2011-04-05","常规主线","现实主线"],["3-0023-04",20110405,20110405,"古井立誓再斩亲弟","2011-04-05","常规主线","现实主线"],["3-0023-05",20110405,20110405,"昂热夜访面摊套出深地钻探图","2011-04-05","常规主线","现实主线"],["3-0023-06",20110405,20110405,"钻穿血河樱井雅彦诱鱼自焚","2011-04-05","常规主线","现实主线"],["3-0023-07",20110406,20110406,"醒神寺赐刀拨款定屠神策","2011-04-06","常规主线","现实主线"],["3-0023-08",20110406,20110406,"剖白殉井底牌邀樱赴蒙塔利维","2011-04-06","常规主线","现实主线"],["3-0024-01",20110408,20110408,"老板发彩信破雨天恋爱僵局","2011-04-08","常规主线","现实主线"],["3-0024-02",20110408,20110408,"婶婶滞留急攀亲","2011-04-08","常规主线","现实主线"],["3-0024-03",20110408,20110408,"八机吊掘进机入红井注水银","2011-04-08","常规主线","现实主线"]],"序":21},{"幕ID":"3/03/02","名":"神国画卷崩裂篇·第二幕 浅草上上签后的荒唐家宴","短名":"神国画卷崩裂篇·浅草上上签后的荒唐家宴","篇":"神国画卷崩裂篇","篇号":3,"幕号":2,"幕题":"浅草上上签后的荒唐家宴","卷":"3","起":20110409,"止":20110409,"起日":"2011-04-09","止日":"2011-04-09","事":[["3-0025-01",20110409,20110409,"浅草寺抽上上签怒令魔鬼撤场","2011-04-09","常规主线","现实主线"],["3-0025-02",20110409,20110409,"麻衣携重狙五红弹锁新娘","2011-04-09","常规主线","现实主线"],["3-0025-03",20110409,20110409,"赴法餐惊遇同姓占座","2011-04-09","常规主线","现实主线"],["3-0025-04",20110409,20110409,"假卡相亲穿帮路明非揽责撑场","2011-04-09","常规主线","现实主线"],["3-0025-05",20110409,20110409,"相亲席绘梨衣召总经理俯首","2011-04-09","常规主线","现实主线"],["3-0025-06",20110409,20110409,"三十亿悬红泄密逼魔鬼认失算","2011-04-09","常规主线","现实主线"],["3-0025-07",20110409,20110409,"天价账单碎家宴携车钥奔逃","2011-04-09","常规主线","现实主线"],["3-0025-08",20110409,20110409,"叔叔追塞私房钱","2011-04-09","常规主线","现实主线"]],"序":22},{"幕ID":"3/03/03","名":"神国画卷崩裂篇·第三幕 惠比寿窄巷浴血狂飙","短名":"神国画卷崩裂篇·惠比寿窄巷浴血狂飙","篇":"神国画卷崩裂篇","篇号":3,"幕号":3,"幕题":"惠比寿窄巷浴血狂飙","卷":"3","起":20110409,"止":20110410,"起日":"2011-04-09","止日":"2011-04-10","事":[["3-0025-09",20110409,20110409,"黑梆摄魂魔鬼来电破杀局","2011-04-09","常规主线","现实主线"],["3-0025-10",20110409,20110409,"伪令飙百亿驾超跑倾弹甩替身","2011-04-09","常规主线","现实主线"],["3-0025-11",20110409,20110409,"窄巷浴血对镜令不要死","2011-04-09","常规主线","现实主线"],["3-0025-12",20110409,20110409,"绘梨衣覆鳞掷车审判屠街相拥","2011-04-09","常规主线","现实主线"],["3-0026-01",20110410,20110410,"梦醒隔浴缸紧拥绘梨衣","2011-04-10","常规主线","现实主线"],["3-0026-02",20110410,20110410,"天台夜叹无憾悲剧","2011-04-10","常规主线","现实主线"]],"序":23},{"幕ID":"3/03/04","名":"神国画卷崩裂篇·第四幕 梅津寺町的温柔落日","短名":"神国画卷崩裂篇·梅津寺町的温柔落日","篇":"神国画卷崩裂篇","篇号":3,"幕号":4,"幕题":"梅津寺町的温柔落日","卷":"3","起":20110410,"止":20110410,"起日":"2011-04-10","止日":"2011-04-10","事":[["3-0026-03",20110410,20110410,"醒神寺验王将影令一日搜新宿","2011-04-10","常规主线","现实主线"],["3-0026-04",20110410,20110410,"胶囊房验自愈看叔护犊落泪","2011-04-10","常规主线","现实主线"],["3-0026-05",20110410,20110410,"授焚烧之血定偷渡策","2011-04-10","常规主线","现实主线"],["3-0027-01",20110410,20110410,"租保时捷携少女奔四国","2011-04-10","常规主线","现实主线"],["3-0027-02",20110410,20110410,"恺撒与楚子航高速修车议囚岛","2011-04-10","常规主线","现实主线"],["3-0027-03",20110410,20110410,"梅津寺观落日写世界很温柔","2011-04-10","常规主线","现实主线"],["3-0027-04",20110410,20110410,"海崖许好朋友暮色相拥","2011-04-10","常规主线","现实主线"],["3-0027-05",20110410,20110410,"末班车关门闪身送走绘梨衣","2011-04-10","常规主线","现实主线"],["3-0027-06",20110410,20110410,"月台挥别少女致电源稚生接人","2011-04-10","常规主线","现实主线"]],"序":24},{"幕ID":"3/03/05","名":"神国画卷崩裂篇·第五幕 双魔伪史录音设杀局","短名":"神国画卷崩裂篇·双魔伪史录音设杀局","篇":"神国画卷崩裂篇","篇号":3,"幕号":5,"幕题":"双魔伪史录音设杀局","卷":"3","起":20110411,"止":20110411,"起日":"2011-04-11","止日":"2011-04-11","事":[["3-0028-01",20110411,20110411,"午夜缴枪担责获师兄宽恕","2011-04-11","常规主线","现实主线"],["3-0028-02",20110411,20110411,"芬格尔投夜店曝暗线","2011-04-11","常规主线","现实主线"],["3-0028-03",20110411,20110411,"风间琉璃潜店通报王将已出洞","2011-04-11","常规主线","现实主线"],["3-0028-04",20110411,20110411,"放监听录音定东京塔杀盟","2011-04-11","常规主线","现实主线"],["3-0028-05",20110411,20110411,"守绘梨衣洗血对橘政宗起疑","2011-04-11","常规主线","现实主线"],["3-0028-06",20110411,20110411,"定高塔杀局惊瞥路明非恶鬼瞳","2011-04-11","常规主线","现实主线"]],"序":25},{"幕ID":"3/03/06","名":"神国画卷崩裂篇·第六幕 东京塔断电伏击王将","短名":"神国画卷崩裂篇·东京塔断电伏击王将","篇":"神国画卷崩裂篇","篇号":3,"幕号":6,"幕题":"东京塔断电伏击王将","卷":"3","起":20110411,"止":20110411,"起日":"2011-04-11","止日":"2011-04-11","事":[["3-0029-01",20110411,20110411,"橘政宗断电登东京塔会王将","2011-04-11","常规主线","现实主线"],["3-0029-02",20110411,20110411,"高塔议炼神药假意允交易","2011-04-11","常规主线","现实主线"],["3-0029-03",20110411,20110411,"源稚生怒闯高塔撞碎潜伏杀局","2011-04-11","常规主线","现实主线"],["3-0029-04",20110411,20110411,"橘政宗翻脸覆鳞逆袭","2011-04-11","常规主线","现实主线"],["3-0029-05",20110411,20110411,"木梆声召退群鬼","2011-04-11","常规主线","现实主线"],["3-0029-06",20110411,20110411,"一刀贯穿王将心黑飞艇俯冲救驾","2011-04-11","常规主线","现实主线"],["3-0029-07",20110411,20110411,"路明非一枪碎舵助风间斩王将","2011-04-11","常规主线","现实主线"]],"序":26},{"幕ID":"3/03/07","名":"神国画卷崩裂篇·第七幕 樱坠东京塔","短名":"神国画卷崩裂篇·樱坠东京塔","篇":"神国画卷崩裂篇","篇号":3,"幕号":7,"幕题":"樱坠东京塔","卷":"3","起":20110412,"止":20110412,"起日":"2011-04-12","止日":"2011-04-12","事":[["3-0030-01",20110412,20110412,"群鬼围高塔扑坠救援机","2011-04-12","常规主线","现实主线"],["3-0030-02",20110412,20110412,"矢吹樱割皇血关电梯飞顶诱敌","2011-04-12","常规主线","现实主线"],["3-0030-05",20110412,20110412,"痛悟樱盗血替死","2011-04-12","常规主线","现实主线"],["3-0030-06",20110412,20110412,"矢吹樱塔尖深鞠躬携群鬼坠亡","2011-04-12","常规主线","现实主线"],["3-0030-07",20110412,20110412,"橘政宗假殉道激出二度王权","2011-04-12","常规主线","现实主线"],["3-0030-08",20110412,20110412,"从不死王将车前甩尾抢回源稚女","2011-04-12","常规主线","现实主线"],["3-0031-01",20110412,20110412,"芬格尔生还归队","2011-04-12","常规主线","现实主线"],["3-0031-04",20110412,20110412,"剖白双魂获恺撒庇护","2011-04-12","常规主线","现实主线"],["3-0031-07",20110412,20110412,"饮残酒祭别新坟","2011-04-12","常规主线","现实主线"],["3-0031-08",20110412,20110412,"验刀接神切立誓明日诛白王","2011-04-12","常规主线","现实主线"]],"序":27},{"幕ID":"3/04/01","名":"红井樱落篇·第一幕 赤鬼银池单骑守约还刀","短名":"红井樱落篇·赤鬼银池单骑守约还刀","篇":"红井樱落篇","篇号":4,"幕号":1,"幕题":"赤鬼银池单骑守约还刀","卷":"3","起":20110413,"止":20110413,"起日":"2011-04-13","止日":"2011-04-13","事":[["3-0032-01",20110413,20110413,"关东怪胎携腥臭车尾夜抵红井","2011-04-13","常规主线","现实主线"],["3-0032-02",20110413,20110413,"龙马遭叛袭断喉敲传电码","2011-04-13","常规主线","现实主线"],["3-0032-03",20110413,20110413,"破截胡计宫本托名刀赴死强掘","2011-04-13","常规主线","现实主线"],["3-0032-04",20110413,20110413,"巨屏泄密逼源稚生分兵赴井","2011-04-13","常规主线","现实主线"],["3-0032-05",20110413,20110413,"零水银瀑下一膝碎妖刀","2011-04-13","常规主线","现实主线"],["3-0032-06",20110413,20110413,"零守满死约迎血瀑入池还名刀","2011-04-13","常规主线","现实主线"],["3-0032-07",20110413,20110413,"风魔雨街认丑闻誓奉主","2011-04-13","常规主线","现实主线"],["3-0032-08",20110413,20110413,"苏恩曦现身退千军","2011-04-13","常规主线","现实主线"]],"序":28},{"幕ID":"3/04/02","名":"红井樱落篇·第二幕 三千度银焰焚红井","短名":"红井樱落篇·三千度银焰焚红井","篇":"红井樱落篇","篇号":4,"幕号":2,"幕题":"三千度银焰焚红井","卷":"3","起":20110413,"止":20110413,"起日":"2011-04-13","止日":"2011-04-13","事":[["3-0033-01",20110413,20110413,"苏恩曦摊债主牌鲸饮鱼缸烈酒","2011-04-13","常规主线","现实主线"],["3-0033-02",20110413,20110413,"源稚女揭冰山隐患求见皇兄","2011-04-13","常规主线","现实主线"],["3-0033-03",20110413,20110413,"共饮定留守零瞒重伤栽倒","2011-04-13","常规主线","现实主线"],["3-0033-04",20110413,20110413,"零饮烈酒硬扛拔碎刃","2011-04-13","常规主线","现实主线"],["3-0033-05",20110413,20110413,"银焰焚井源稚生感怀拍板见弟","2011-04-13","常规主线","现实主线"]],"序":29},{"幕ID":"3/04/03","名":"红井樱落篇·第三幕 百米海啸吞没新宿夜","短名":"红井樱落篇·百米海啸吞没新宿夜","篇":"红井樱落篇","篇号":4,"幕号":3,"幕题":"百米海啸吞没新宿夜","卷":"3","起":20110413,"止":20110413,"起日":"2011-04-13","止日":"2011-04-13","事":[["3-0034-01",20110413,20110413,"群发请柬召名媛破清场","2011-04-13","常规主线","现实主线"],["3-0034-02",20110413,20110413,"风魔与苏恩曦包厢碰杯誓葬神","2011-04-13","常规主线","现实主线"],["3-0034-03",20110413,20110413,"源稚生乔装观剧闻歌登三楼","2011-04-13","常规主线","现实主线"],["3-0034-04",20110413,20110413,"源稚女含泪上妆点破暗恋","2011-04-13","常规主线","现实主线"],["3-0034-05",20110413,20110413,"夏月间待弟突逢大海啸","2011-04-13","常规主线","现实主线"],["3-0034-06",20110413,20110413,"富士山喷发宫本泽独守危楼","2011-04-13","常规主线","现实主线"],["3-0034-07",20110413,20110413,"猛鬼众破防空投群鬼锁死天台","2011-04-13","常规主线","现实主线"]],"序":30},{"幕ID":"3/04/04","名":"红井樱落篇·第四幕 风魔抱火殉沧海","短名":"红井樱落篇·风魔抱火殉沧海","篇":"红井樱落篇","篇号":4,"幕号":4,"幕题":"风魔抱火殉沧海","卷":"3","起":20110413,"止":20110413,"起日":"2011-04-13","止日":"2011-04-13","事":[["3-0034-08",20110413,20110413,"水牢吼幸福重燃源稚女求生欲","2011-04-13","常规主线","现实主线"],["3-0034-09",20110413,20110413,"芬格尔驮零破墙横扫枪手","2011-04-13","常规主线","现实主线"],["3-0034-10",20110413,20110413,"源稚女拔耳塞化恶鬼护路明非","2011-04-13","常规主线","现实主线"],["3-0034-11",20110413,20110413,"夏月间恶鬼一刀击穿源稚生","2011-04-13","常规主线","现实主线"],["3-0034-12",20110413,20110413,"风魔顶门托孤抱火殉海","2011-04-13","常规主线","现实主线"]],"序":31},{"幕ID":"3/04/05","名":"红井樱落篇·第五幕 红井裂茧爬出八岐大蛇","短名":"红井樱落篇·红井裂茧爬出八岐大蛇","篇":"红井樱落篇","篇号":4,"幕号":5,"幕题":"红井裂茧爬出八岐大蛇","卷":"3","起":20110413,"止":20110413,"起日":"2011-04-13","止日":"2011-04-13","事":[["3-0035-01",20110413,20110413,"昂热吊飞知事车空降气象局","2011-04-13","常规主线","现实主线"],["3-0035-02",20110413,20110413,"装备部控铁穹全城寻人","2011-04-13","常规主线","现实主线"],["3-0035-03",20110413,20110413,"恺撒与楚子航断桥暴血突围","2011-04-13","常规主线","现实主线"],["3-0035-04",20110413,20110413,"庞贝跨洋移交天谴","2011-04-13","常规主线","现实主线"],["3-0035-05",20110413,20110413,"源稚生献红井遭昂热斥心弱","2011-04-13","常规主线","现实主线"],["3-0035-06",20110413,20110413,"源稚生车海赠表飞返宗祠","2011-04-13","常规主线","现实主线"],["3-0035-07",20110413,20110413,"源稚生割指传位送绘梨衣赴韩","2011-04-13","常规主线","现实主线"],["3-0035-08",20110413,20110413,"源稚生请命以身钉神","2011-04-13","常规主线","现实主线"],["3-0035-09",20110413,20110413,"皇血饲红井唤八岐大蛇破茧","2011-04-13","常规主线","现实主线"],["3-0035-10",20110413,20110413,"风间琉璃凌空斩四首","2011-04-13","常规主线","现实主线"]],"序":32},{"幕ID":"3/04/06","名":"红井樱落篇·第六幕 神社饮血化恶鬼碎颅","短名":"红井樱落篇·神社饮血化恶鬼碎颅","篇":"红井樱落篇","篇号":4,"幕号":6,"幕题":"神社饮血化恶鬼碎颅","卷":"3","起":20110413,"止":20110413,"起日":"2011-04-13","止日":"2011-04-13","事":[["3-0035-11",20110413,20110413,"昂热让机送走上杉越亲赴海萤岛","2011-04-13","常规主线","现实主线"],["3-0035-12",20110413,20110413,"佛拉梅尔改天谴无差别追神","2011-04-13","常规主线","现实主线"],["3-0035-13",20110413,20110413,"路明非冷库许下首尔海棠之约","2011-04-13","常规主线","现实主线"],["3-0035-14",20110413,20110413,"还枪认怂查定位惊觉异变","2011-04-13","常规主线","现实主线"],["3-0035-15",20110413,20110413,"剖开大蛇剥出独眼圣骸","2011-04-13","常规主线","现实主线"],["3-0035-16",20110413,20110413,"源稚生扑红井迎旋翼双刀贯弟","2011-04-13","常规主线","现实主线"],["3-0035-17",20110413,20110413,"源稚生饮胎血化鬼捏爆替身","2011-04-13","常规主线","现实主线"]],"序":33},{"幕ID":"3/04/07","名":"红井樱落篇·第七幕 海萤岛黑日化骨殉道","短名":"红井樱落篇·海萤岛黑日化骨殉道","篇":"红井樱落篇","篇号":4,"幕号":7,"幕题":"海萤岛黑日化骨殉道","卷":"3","起":20110413,"止":20110413,"起日":"2011-04-13","止日":"2011-04-13","事":[["3-0036-01",20110413,20110413,"上杉越成田惊闻有子","2011-04-13","常规主线","现实主线"],["3-0036-02",20110413,20110413,"昂热割腕诱返尸潮","2011-04-13","常规主线","现实主线"],["3-0036-03",20110413,20110413,"知事念女全城直播宣战","2011-04-13","常规主线","现实主线"],["3-0036-04",20110413,20110413,"昂热灯塔赐章独迎龙骸","2011-04-13","常规主线","现实主线"],["3-0036-05",20110413,20110413,"昂热三度暴血斩龙力竭坠海","2011-04-13","常规主线","现实主线"],["3-0036-06",20110413,20110413,"上杉越弃机返岛双刃诛龙救友","2011-04-13","常规主线","现实主线"],["3-0036-07",20110413,20110413,"上杉越燃黑日掷昂热脱险","2011-04-13","常规主线","现实主线"],["3-0036-08",20110413,20110413,"上杉越化骨立殉","2011-04-13","常规主线","现实主线"]],"序":34},{"幕ID":"3/04/08","名":"红井樱落篇·第八幕 红井抽血赫尔佐格登基白王","短名":"红井樱落篇·红井抽血赫尔佐格登基白王","篇":"红井樱落篇","篇号":4,"幕号":8,"幕题":"红井抽血赫尔佐格登基白王","卷":"3","起":20110413,"止":20110413,"起日":"2011-04-13","止日":"2011-04-13","事":[["3-0037-01",20110413,20110413,"风间琉璃徒手抽毁白王圣骸","2011-04-13","常规主线","现实主线"],["3-0037-02",20110413,20110413,"鹿取噩梦源稚生弃刀甘受穿心","2011-04-13","常规主线","现实主线"],["3-0037-03",20110413,20110413,"源稚女困兄噩梦痛哭破幻","2011-04-13","常规主线","现实主线"],["3-0037-05",20110413,20110413,"王将摘面具惊见圣骸枯骨","2011-04-13","常规主线","现实主线"],["3-0038-01",20110413,20110413,"路明非跃水救人获酒德麻衣渡气","2011-04-13","常规主线","现实主线"],["3-0038-02",20110413,20110413,"闻店长箴言路明非驾车赴险","2011-04-13","常规主线","现实主线"],["3-0038-03",20110413,20110413,"绘梨衣睁金瞳震红井","2011-04-13","常规主线","现实主线"],["3-0038-04",20110413,20110413,"路明非暴雨撞车浴血闯红井","2011-04-13","常规主线","现实主线"],["3-0038-05",20110413,20110413,"剧场痛睹赫尔佐格篡神","2011-04-13","常规主线","现实主线"],["3-0038-06",20110413,20110413,"痛睹红箱遗物献命融合召鬼军","2011-04-13","常规主线","现实主线"]],"序":35},{"幕ID":"3/04/09","名":"红井樱落篇·第九幕 三万米天谴轰葬新白王","短名":"红井樱落篇·三万米天谴轰葬新白王","篇":"红井樱落篇","篇号":4,"幕号":9,"幕题":"三万米天谴轰葬新白王","卷":"3","起":20110414,"止":20110714,"起日":"2011-04-14","止日":"2011-07-14","事":[["3-0039-01",20110414,20110414,"新白王云端撕战机","2011-04-14","常规主线","现实主线"],["3-0039-02",20110414,20110414,"零闯基地读脑强驾心神升空","2011-04-14","常规主线","现实主线"],["3-0039-03",20110414,20110414,"零驾心神拉眼镜蛇机动重创白王","2011-04-14","常规主线","现实主线"],["3-0039-04",20110414,20110414,"路鸣泽万米救零云端宣告王葬","2011-04-14","常规主线","现实主线"],["3-0039-05",20110414,20110414,"路鸣泽响指灭言灵冰海折翼","2011-04-14","常规主线","现实主线"],["3-0039-06",20110414,20110414,"三万米断翼锁敌引六剑天谴葬王","2011-04-14","常规主线","现实主线"],["3-0039-07",20110714,20110714,"高天原夏夜谢幕","2011-07-14","常规主线","现实主线"],["3-0039-08",20110714,20110714,"座头鲸亮绘梨衣一亿花票燃樱雪","2011-07-14","常规主线","现实主线"],["3-0039-09",20110714,20110714,"受赠遗刀升空默别小怪兽","2011-07-14","常规主线","现实主线"]],"序":36}]},{"名":"4A","标题":"奥丁之渊","幕":[{"幕ID":"4A/01/01","名":"极北旧约前史篇·第一幕 莱茵核爆后的濠江赌局","短名":"极北旧约前史篇·莱茵核爆后的濠江赌局","篇":"极北旧约前史篇","篇号":1,"幕号":1,"幕题":"莱茵核爆后的濠江赌局","卷":"4A","起":19920225,"止":19981015,"起日":"1992-02-25","止日":"1998-10-15","事":[["5A-0023-01",19920225,19920225,"莱茵核爆护孤女昆古尼尔钉魔心","1992-02-25","分支前史","历史往事"],["5A-0018-06",19920615,19920615,"布宁卖城求影星聚变辐射灭队长","1992-06-15","分支前史","历史往事"],["5A-0018-02",19920715,19950714,"茶城送别曾祖母孤女流浪陷濠江","1992-07-15","分支前史","历史往事"],["5A-0015-07",19921015,19921024,"亚纳河纳米网捕脑死四螺旋古龙","1992-10-15","分支前史","历史往事"],["5A-0019-02",19950915,19950915,"破产返城接魔电饲虎设傀替姻缘","1995-09-15","分支前史","历史往事"],["5A-0018-03",19980715,19980715,"葡京换牌梅花三军刺破楼随魔君","1998-07-15","分支前史","历史往事"],["4A-0009-03",19981015,19981015,"英伦球场诺诺执棒护短单骑破阵","1998-10-15","分支前史","历史往事"]],"序":0},{"幕ID":"4A/01/02","名":"极北旧约前史篇·第二幕 橡林孤儿院至毕业传位","短名":"极北旧约前史篇·橡林孤儿院至毕业传位","篇":"极北旧约前史篇","篇号":1,"幕号":2,"幕题":"橡林孤儿院至毕业传位","卷":"4A","起":19991220,"止":20110825,"起日":"1999-12-20","止日":"2011-08-25","事":[["5A-0011-08",19991220,20001219,"阿巴斯入橡林孤儿院遭焚宅祸","1999-12-20","分支前史","历史往事"],["5A-0015-03",20010615,20010615,"布宁赴非卖军火酋长宠姬赌命亡","2001-06-15","分支前史","历史往事"],["5A-0023-10",20041015,20041015,"五千米赛超健将终点慈母举儿郎","2004-10-15","分支前史","历史往事"],["5A-0004-03",20060715,20060729,"疯母闯园护女死诺诺断父缘","2006-07-15","分支前史","历史往事"],["5A-0003-07",20081120,20081120,"伊斯坦布尔轮盘赌命饮烈酒","2008-11-20","分支前史","历史往事"],["4A-0003-01",20110215,20110221,"诺诺见加图索元老赴海岛修业","2011-02-15","分支前史","历史往事"],["4A-0002-04",20110825,20110825,"恺撒毕业酒会传位路明非","2011-08-25","分支前史","历史往事"]],"序":1},{"幕ID":"4A/02/01","名":"遗忘楚子航的世界篇·第一幕 破冰船潜入阿瓦隆死战奥丁","短名":"遗忘楚子航的世界篇·破冰船潜入阿瓦隆死战奥丁","篇":"遗忘楚子航的世界篇","篇号":2,"幕号":1,"幕题":"破冰船潜入阿瓦隆死战奥丁","卷":"4A","起":20111224,"止":20111225,"起日":"2011-12-24","止日":"2011-12-25","事":[["4A-0001-01",20111224,20111224,"楚子航登破冰船求见真船长","2011-12-24","常规主线","现实主线"],["4A-0001-02",20111224,20111224,"楚子航亿万豪赌五星破船长","2011-12-24","常规主线","现实主线"],["4A-0001-03",20111224,20111224,"君焰炸枪逼出纳粹寻岛秘辛","2011-12-24","常规主线","现实主线"],["4A-0001-04",20111224,20111224,"楚子航夜觉幻影遇通讯断绝","2011-12-24","常规主线","现实主线"],["4A-0001-05",20111225,20111225,"极光映孤岛文森特坠亡冰海","2011-12-25","常规主线","现实主线"],["4A-0001-06",20111225,20111225,"潜冰海入阿瓦隆巨石阵惊蛇","2011-12-25","常规主线","尼伯龙根幻境"],["4A-0001-07",20111225,20111225,"探山壁铁锁群棺惊觉神临岛","2011-12-25","常规主线","尼伯龙根幻境"],["4A-0001-08",20111225,20111225,"楚子航断后拔双刀死战奥丁","2011-12-25","常规主线","尼伯龙根幻境"]],"序":2},{"幕ID":"4A/02/02","名":"遗忘楚子航的世界篇·第二幕 全校抹除的狮心会长","短名":"遗忘楚子航的世界篇·全校抹除的狮心会长","篇":"遗忘楚子航的世界篇","篇号":2,"幕号":2,"幕题":"全校抹除的狮心会长","卷":"4A","起":20120219,"止":20120228,"起日":"2012-02-19","止日":"2012-02-28","事":[["4A-0002-01",20120219,20120219,"狂欢夜舞王现身重创资深教官","2012-02-19","常规主线","现实主线"],["4A-0002-02",20120219,20120219,"维多利亚诱敌冈萨雷斯舍身","2012-02-19","常规主线","现实主线"],["4A-0002-03",20120219,20120219,"路明非言灵救人枪凿舞王塌楼","2012-02-19","常规主线","现实主线"],["4A-0002-05",20120226,20120226,"路明非乘专列返校忆接任主席","2012-02-26","常规主线","现实主线"],["4A-0002-06",20120226,20120226,"安珀馆议预算偷看芬格尔网文","2012-02-26","常规主线","现实主线"],["4A-0002-07",20120226,20120226,"新会长拜山惊觉众人忘楚子航","2012-02-26","常规主线","现实主线"],["4A-0002-08",20120226,20120226,"路明非彻查档案拒洗脑护记忆","2012-02-26","常规主线","现实主线"],["4A-0003-04",20120227,20120227,"路明非拔枪拒催眠获昂热指点","2012-02-27","常规主线","现实主线"],["4A-0003-05",20120227,20120228,"冰窖失龙骨昂热重伤古巴埋人","2012-02-27","常规主线","现实主线"]],"序":3},{"幕ID":"4A/02/03","名":"遗忘楚子航的世界篇·第三幕 淑媛岛酒窖劫走准新娘","短名":"遗忘楚子航的世界篇·淑媛岛酒窖劫走准新娘","篇":"遗忘楚子航的世界篇","篇号":2,"幕号":3,"幕题":"淑媛岛酒窖劫走准新娘","卷":"4A","起":20120229,"止":20120229,"起日":"2012-02-29","止日":"2012-02-29","事":[["4A-0003-02",20120229,20120229,"诺诺困守淑媛岛敷衍新娘课业","2012-02-29","常规主线","现实主线"],["4A-0003-03",20120229,20120229,"诺诺浴缸擒路明非瞒持枪修女","2012-02-29","常规主线","现实主线"],["4A-0003-06",20120229,20120229,"酒窖夜酌路明非诉全校忘师兄","2012-02-29","常规主线","现实主线"],["4A-0003-07",20120229,20120229,"路明非拒醒幻梦诺诺撞额承诺","2012-02-29","常规主线","现实主线"],["4A-0003-08",20120229,20120229,"芬格尔酒窖现身报通缉忘师兄","2012-02-29","常规主线","现实主线"],["4A-0003-09",20120229,20120229,"诺诺析唯一笔触遭芬格尔敲晕","2012-02-29","常规主线","现实主线"]],"序":4},{"幕ID":"4A/02/04","名":"遗忘楚子航的世界篇·第四幕 白衣死神血洗罗马金库","短名":"遗忘楚子航的世界篇·白衣死神血洗罗马金库","篇":"遗忘楚子航的世界篇","篇号":2,"幕号":4,"幕题":"白衣死神血洗罗马金库","卷":"4A","起":20120301,"止":20120301,"起日":"2012-03-01","止日":"2012-03-01","事":[["4A-0004-01",20120301,20120301,"恺撒米兰祭母识破芬格尔伪信","2012-03-01","常规主线","现实主线"],["4A-0004-02",20120301,20120301,"元老会重放昂热遇袭析时间零","2012-03-01","常规主线","现实主线"],["4A-0004-03",20120301,20120301,"贝奥武夫疑路明非庞贝设金库局","2012-03-01","常规主线","现实主线"],["4A-0004-04",20120301,20120301,"白衣死神闯金库焚死弗罗斯特","2012-03-01","常规主线","现实主线"],["4A-0004-05",20120301,20120301,"恺撒接掌家族揭尼伯龙根计划","2012-03-01","常规主线","现实主线"],["4A-0004-06",20120301,20120301,"元老会表决唤醒冰下怪物追捕","2012-03-01","常规主线","现实主线"],["4A-0004-07",20120301,20120301,"恺撒遣帕西护诺诺凝视和服生惑","2012-03-01","常规主线","现实主线"]],"序":5},{"幕ID":"4A/02/05","名":"遗忘楚子航的世界篇·第五幕 五十周年校庆的错位红榜","短名":"遗忘楚子航的世界篇·五十周年校庆的错位红榜","篇":"遗忘楚子航的世界篇","篇号":2,"幕号":5,"幕题":"五十周年校庆的错位红榜","卷":"4A","起":20120302,"止":20120302,"起日":"2012-03-02","止日":"2012-03-02","事":[["4A-0005-01",20120302,20120302,"诺诺高速苏醒妥协随行返故城","2012-03-02","常规主线","现实主线"],["4A-0005-02",20120302,20120302,"诺诺换仕兰校服探万神殿校门","2012-03-02","常规主线","现实主线"],["4A-0005-03",20120302,20120302,"校庆遇旧识惊觉取代楚子航荣光","2012-03-02","常规主线","现实主线"],["4A-0005-04",20120302,20120302,"露台雨中演讲套问校方查无师兄","2012-03-02","常规主线","现实主线"],["4A-0005-05",20120302,20120302,"谢师宴苏晓樯倾情双姝夹击明非","2012-03-02","常规主线","现实主线"],["4A-0005-06",20120302,20120302,"天台叔叔吐酒谈心劝归乡安居","2012-03-02","常规主线","现实主线"],["4A-0005-07",20120302,20120302,"天台斗牛赢魔鬼推落弟弟拒美梦","2012-03-02","常规主线","现实主线"],["4A-0006-01",20120302,20120302,"夜归老宅拥婶婶芬格尔绕网避追","2012-03-02","常规主线","现实主线"]],"序":6},{"幕ID":"4A/03/01","名":"百轮梦境追痕篇·第一幕 夜探圣心医院初陷神枪局","短名":"百轮梦境追痕篇·夜探圣心医院初陷神枪局","篇":"百轮梦境追痕篇","篇号":3,"幕号":1,"幕题":"夜探圣心医院初陷神枪局","卷":"4A","起":20120303,"止":20120303,"起日":"2012-03-03","止日":"2012-03-03","事":[["4A-0006-02",20120303,20120303,"诺诺驾法拉利夜探楚宅获院址","2012-03-03","常规主线","现实主线"],["4A-0006-03",20120303,20120303,"路明非扮保安潜入远郊医院病房","2012-03-03","常规主线","现实主线"],["4A-0006-04",20120303,20120303,"苏小妍忘长子自称怀孕碎希望","2012-03-03","常规主线","现实主线"],["4A-0006-05",20120303,20120303,"暴雨夜诺诺弃伞拥抱承诺寻明非","2012-03-03","常规主线","现实主线"],["4A-0006-06",20120303,20120303,"诺诺勘破精神病院飙车入迷途","2012-03-03","常规主线","尼伯龙根幻境"],["4A-0006-07",20120303,20120303,"探空车疑师兄早夭奥丁拦路熔弹","2012-03-03","常规主线","尼伯龙根幻境"],["4A-0006-08",20120303,20120303,"炸跑车换刃破黑影东北腔启名车","2012-03-03","常规主线","尼伯龙根幻境"],["4A-0006-09",20120303,20120303,"诺诺重伤昏迷闯入整城尼伯龙根","2012-03-03","常规主线","尼伯龙根幻境"],["4A-0006-10",20120303,20120303,"铁桥爆胎神枪锁命魔鬼叹无可救","2012-03-03","常规主线","尼伯龙根幻境"]],"序":7},{"幕ID":"4A/03/02","名":"百轮梦境追痕篇·第二幕 书库碎镜自投三院入梦","短名":"百轮梦境追痕篇·书库碎镜自投三院入梦","篇":"百轮梦境追痕篇","篇号":3,"幕号":2,"幕题":"书库碎镜自投三院入梦","卷":"4A","起":20120303,"止":20120708,"起日":"2012-03-03","止日":"2012-07-08","事":[["4A-0006-11",20120303,20120303,"路明非恶梦惊醒查伤口遭枪敲晕","2012-03-03","常规主线","现实主线"],["4A-0007-01",20120303,20120303,"老宅午醒魔鬼禁言揭鹿姓线索","2012-03-03","常规主线","现实主线"],["4A-0007-02",20120708,20120708,"夜查旧报识破鹿芒即楚子航","2012-07-08","常规主线","现实主线"],["4A-0007-03",20120708,20120708,"奥丁破镜投矛路鸣泽掷书碎镜","2012-07-08","常规主线","现实主线"],["4A-0007-04",20120708,20120708,"恺撒冰窖馈酒弗拉梅尔揭改过去","2012-07-08","常规主线","现实主线"],["4A-0007-05",20120708,20120708,"三院问诊自证成疯诺诺签字留院","2012-07-08","常规主线","现实主线"],["4A-0007-06",20120708,20120708,"穿拘束衣识三病友挨镇静剂入梦","2012-07-08","常规主线","现实主线"]],"序":8},{"幕ID":"4A/03/03","名":"百轮梦境追痕篇·第三幕 四十七轮死磕破黑影","短名":"百轮梦境追痕篇·四十七轮死磕破黑影","篇":"百轮梦境追痕篇","篇号":3,"幕号":3,"幕题":"四十七轮死磕破黑影","卷":"4A","起":20120708,"止":20120712,"起日":"2012-07-08","止日":"2012-07-12","事":[["4A-0007-07",20120708,20120708,"魔鬼授欺死神之策首次读档折戟","2012-07-08","奥丁循环_1","读档循环"],["4A-0007-08",20120708,20120708,"病房验讯确认真局装疯讨针再睡","2012-07-08","奥丁循环_1","现实主线"],["4A-0007-09",20120708,20120708,"二次读档开主角视野双神皆问号","2012-07-08","奥丁循环_1","读档循环"],["4A-0008-01",20120709,20120709,"芬格尔佯劝弃明非激诺诺独查案","2012-07-09","奥丁循环_1","现实主线"],["4A-0008-02",20120711,20120711,"四十六轮皆败水帘洞双猴共鸣","2012-07-11","奥丁循环_1","读档循环"],["4A-0008-03",20120711,20120711,"四十七轮缠魔鬼讨火箭筒轰黑影","2012-07-11","奥丁循环_1","读档循环"],["4A-0008-04",20120712,20120712,"诺诺借邵公子名片探楚天骄旧室","2012-07-12","奥丁循环_1","现实主线"],["4A-0008-05",20120712,20120712,"深度侧写忆水底凶影沉楼险溺亡","2012-07-12","奥丁循环_1","现实主线"]],"序":9},{"幕ID":"4A/03/04","名":"百轮梦境追痕篇·第四幕 水镜斩客机封锁孤城","短名":"百轮梦境追痕篇·水镜斩客机封锁孤城","篇":"百轮梦境追痕篇","篇号":3,"幕号":4,"幕题":"水镜斩客机封锁孤城","卷":"4A","起":20120713,"止":20120713,"起日":"2012-07-13","止日":"2012-07-13","事":[["4A-0008-06",20120713,20120713,"七十七轮苦战芬格尔探院述险情","2012-07-13","奥丁循环_2","现实主线"],["4A-0008-07",20120713,20120713,"水镜奥丁挥剑毁客机孤城尽封锁","2012-07-13","奥丁循环_2","现实主线"],["4A-0009-01",20120713,20120713,"邵公子念诗冷女星闻讯夜奔医院","2012-07-13","奥丁循环_2","现实主线"],["4A-0009-02",20120713,20120713,"九十一轮败醒邵公子探院问情敌","2012-07-13","奥丁循环_2","现实主线"],["4A-0009-04",20120713,20120713,"病房互诉痴情傻猴子语点醒邵少","2012-07-13","奥丁循环_2","现实主线"],["4A-0009-05",20120713,20120713,"诺诺还车慑女星闻傻猴子语失魂","2012-07-13","奥丁循环_2","现实主线"],["4A-0009-06",20120713,20120713,"面馆诺诺叹花果山病房定三日约","2012-07-13","奥丁循环_2","现实主线"]],"序":10},{"幕ID":"4A/03/05","名":"百轮梦境追痕篇·第五幕 小天女签假条劫出疯人院","短名":"百轮梦境追痕篇·小天女签假条劫出疯人院","篇":"百轮梦境追痕篇","篇号":3,"幕号":5,"幕题":"小天女签假条劫出疯人院","卷":"4A","起":20120714,"止":20120714,"起日":"2012-07-14","止日":"2012-07-14","事":[["4A-0010-01",20120714,20120714,"百零一轮掉螺母魔鬼证师兄存在","2012-07-14","奥丁循环_3","读档循环"],["4A-0010-02",20120714,20120714,"苏晓樯闯院签假条三姝救出明非","2012-07-14","奥丁循环_3","现实主线"],["4A-0010-03",20120714,20120714,"酒吧校服夜宴押金表租三轮出城","2012-07-14","奥丁循环_3","现实主线"],["4A-0010-04",20120714,20120714,"骑三轮探十号高速窥神座急调头","2012-07-14","奥丁循环_3","现实主线"],["4A-0010-05",20120714,20120714,"闻劫院诺诺探酒吧窥欢宴误痴猴","2012-07-14","奥丁循环_3","现实主线"],["4A-0010-06",20120714,20120714,"电话亭诺诺欲召恺撒见泣童碎卡","2012-07-14","奥丁循环_3","现实主线"],["4A-0010-07",20120714,20120714,"罗马识祭坛封锁恺撒邀阿巴斯出征","2012-07-14","奥丁循环_3","现实主线"],["4A-0010-08",20120714,20120714,"凉亭夜谈证君子本色赤足劝追爱","2012-07-14","奥丁循环_3","现实主线"]],"序":11},{"幕ID":"4A/04/01","名":"十号高架断桥篇·第一幕 百零八轮探明猎人小屋","短名":"十号高架断桥篇·百零八轮探明猎人小屋","篇":"十号高架断桥篇","篇号":4,"幕号":1,"幕题":"百零八轮探明猎人小屋","卷":"4A","起":20120715,"止":20120715,"起日":"2012-07-15","止日":"2012-07-15","事":[["4A-0011-01",20120715,20120715,"归院讨重药百零八轮轰奥丁气墙","2012-07-15","奥丁循环_4","读档循环"],["4A-0011-02",20120715,20120715,"独探楚天骄密室强记黑王红线","2012-07-15","奥丁循环_4","读档循环"],["4A-0011-03",20120715,20120715,"潜商场换装饮热咖重返初遇影厅","2012-07-15","奥丁循环_4","读档循环"],["4A-0011-04",20120715,20120715,"放映厅诺诺破循环明非表白迎枪","2012-07-15","奥丁循环_4","读档循环"]],"序":12},{"幕ID":"4A/04/02","名":"十号高架断桥篇·第二幕 掘废墟披甲挥村雨斩替身","短名":"十号高架断桥篇·掘废墟披甲挥村雨斩替身","篇":"十号高架断桥篇","篇号":4,"幕号":2,"幕题":"掘废墟披甲挥村雨斩替身","卷":"4A","起":20120715,"止":20120715,"起日":"2012-07-15","止日":"2012-07-15","事":[["4A-0011-05",20120715,20120715,"夜醒割缚披战衣掘废墟取村雨军火","2012-07-15","循环后主线","现实主线"],["4A-0011-06",20120715,20120715,"半融合孤身闯神座碎面具悟诸神谜","2012-07-15","循环后主线","尼伯龙根幻境"],["4A-0011-07",20120715,20120715,"芬格尔驾战车天降燃雪茄自毁冲阵","2012-07-15","循环后主线","尼伯龙根幻境"],["4A-0011-08",20120715,20120715,"村雨破壁斩替身惊悉调虎离山计","2012-07-15","循环后主线","尼伯龙根幻境"],["4A-0012-01",20120715,20120715,"诺诺探楚母套旧事满园花木骤枯黑","2012-07-15","循环后主线","现实主线"]],"序":13},{"幕ID":"4A/04/03","名":"十号高架断桥篇·第三幕 以心挡枪王降高架断桥","短名":"十号高架断桥篇·以心挡枪王降高架断桥","篇":"十号高架断桥篇","篇号":4,"幕号":3,"幕题":"以心挡枪王降高架断桥","卷":"4A","起":20120715,"止":20120715,"起日":"2012-07-15","止日":"2012-07-15","事":[["4A-0012-02",20120715,20120715,"空院陷无尽迷宫奥丁乘梯熔弹追猎","2012-07-15","循环后主线","尼伯龙根幻境"],["4A-0012-03",20120715,20120715,"楚母泣认长子诺诺悔悟独面神枪","2012-07-15","循环后主线","尼伯龙根幻境"],["4A-0012-04",20120715,20120715,"芬格尔断后跑死侍明非撞墙赴死局","2012-07-15","循环后主线","尼伯龙根幻境"],["4A-0012-05",20120715,20120715,"魔鬼百障皆碎明非以心挡枪断宿命","2012-07-15","循环后主线","尼伯龙根幻境"],["4A-0012-06",20120715,20120715,"击掌交易百倍王降掏马心血战奥丁","2012-07-15","循环后主线","尼伯龙根幻境"],["4A-0012-07",20120715,20120715,"麻衣现身援废柴炎魔黑刃斩高架","2012-07-15","循环后主线","尼伯龙根幻境"]],"序":14}]},{"名":"5A","标题":"悼亡者归来","幕":[{"幕ID":"5A/01/01","名":"全球通缉亡命篇·第一幕 全球通缉夜携师姐出逃","短名":"全球通缉亡命篇·全球通缉夜携师姐出逃","篇":"全球通缉亡命篇","篇号":1,"幕号":1,"幕题":"全球通缉夜携师姐出逃","卷":"5A","起":20120716,"止":20120717,"起日":"2012-07-16","止日":"2012-07-17","事":[["5A-0001-01",20120716,20120716,"英灵殿验神枪残枝疑龙王","2012-07-16","常规主线","现实主线"],["5A-0001-02",20120716,20120717,"诺诺借邵宅取弹救路明非","2012-07-16","常规主线","现实主线"],["5A-0001-03",20120717,20120717,"芬格尔献U盘揭底层保护令","2012-07-17","常规主线","现实主线"],["5A-0001-04",20120717,20120717,"火锅店接空投诺诺决意逃亡","2012-07-17","常规主线","现实主线"],["5A-0001-05",20120717,20120717,"地底集线器删令通缉路明非","2012-07-17","常规主线","现实主线"],["5A-0001-06",20120717,20120717,"诺诺留书借车路明非别叔婶","2012-07-17","常规主线","现实主线"],["5A-0001-07",20120717,20120717,"雨夜高速诺诺点破资产真相","2012-07-17","常规主线","现实主线"],["5A-0001-08",20120717,20120717,"全球通缉令发维多利亚弃爵","2012-07-17","常规主线","现实主线"]],"序":0},{"幕ID":"5A/01/02","名":"全球通缉亡命篇·第二幕 摘除奥丁面具借羊群破围","短名":"全球通缉亡命篇·摘除奥丁面具借羊群破围","篇":"全球通缉亡命篇","篇号":1,"幕号":2,"幕题":"摘除奥丁面具借羊群破围","卷":"5A","起":20120717,"止":20120719,"起日":"2012-07-17","止日":"2012-07-19","事":[["5A-0001-09",20120717,20120717,"房车舞池肉搏惊见楚子航","2012-07-17","常规主线","现实主线"],["5A-0002-01",20120717,20120717,"反咬注药制师兄揭奥丁面具","2012-07-17","常规主线","现实主线"],["5A-0002-02",20120717,20120717,"损友导航开机天眼捕获孤信","2012-07-17","常规主线","现实主线"],["5A-0002-03",20120718,20120718,"濒死老板饮血酒命护送王座","2012-07-18","常规主线","现实主线"],["5A-0002-04",20120719,20120719,"夜渡哈拉哈河强闯武装伏击","2012-07-19","常规主线","现实主线"],["5A-0002-05",20120719,20120719,"车顶搏杀遇险五万羊群破局","2012-07-19","常规主线","现实主线"],["5A-0002-06",20120719,20120719,"修道院秘议诛诺诺庞贝放歌","2012-07-19","常规主线","现实主线"]],"序":1},{"幕ID":"5A/01/03","名":"全球通缉亡命篇·第三幕 乌鸦苦肉计藏人入东京神社","短名":"全球通缉亡命篇·乌鸦苦肉计藏人入东京神社","篇":"全球通缉亡命篇","篇号":1,"幕号":3,"幕题":"乌鸦苦肉计藏人入东京神社","卷":"5A","起":20120814,"止":20120816,"起日":"2012-08-14","止日":"2012-08-16","事":[["5A-0002-07",20120814,20120814,"涩谷茶室佐伯表态大义割席","2012-08-14","常规主线","现实主线"],["5A-0003-01",20120814,20120814,"樱井卸妆托黑锅乌鸦接杀局","2012-08-14","常规主线","现实主线"],["5A-0003-02",20120816,20120816,"网吧录鹿芒证词留信予恺撒","2012-08-16","常规主线","现实主线"],["5A-0003-03",20120816,20120816,"乌鸦挨拳演绑架藏人入神社","2012-08-16","常规主线","现实主线"],["5A-0003-04",20120816,20120816,"魔鬼示警夜重返红井撤杀机","2012-08-16","常规主线","现实主线"],["5A-0003-05",20120816,20120816,"炉端烧痛饮交心托查赫尔佐格","2012-08-16","常规主线","现实主线"],["5A-0003-06",20120816,20120816,"诺诺梦巫女侧写绘梨衣旧居","2012-08-16","常规主线","现实主线"],["5A-0003-08",20120816,20120816,"空校草坪忆旧盟密谋飞东京","2012-08-16","常规主线","现实主线"],["5A-0003-09",20120816,20120816,"北极鲸歌冻科考施耐德征船","2012-08-16","常规主线","现实主线"]],"序":2},{"幕ID":"5A/01/04","名":"全球通缉亡命篇·第四幕 梆声引暴走重炮犁长街","短名":"全球通缉亡命篇·梆声引暴走重炮犁长街","篇":"全球通缉亡命篇","篇号":1,"幕号":4,"幕题":"梆声引暴走重炮犁长街","卷":"5A","起":20120818,"止":20120820,"起日":"2012-08-18","止日":"2012-08-20","事":[["5A-0004-01",20120818,20120818,"维多利亚运重狙藤原献劝片","2012-08-18","常规主线","现实主线"],["5A-0004-02",20120820,20120820,"密库剖瓜看劝片疑邦达列夫","2012-08-20","常规主线","现实主线"],["5A-0004-04",20120820,20120820,"深夜拉面馆诺诺倾吐身世恨","2012-08-20","常规主线","现实主线"],["5A-0004-05",20120820,20120820,"大屏暗藏梆子声路明非暴走","2012-08-20","常规主线","现实主线"],["5A-0004-06",20120820,20120820,"重炮犁街路明非自断双肘肌","2012-08-20","常规主线","现实主线"],["5A-0004-07",20120820,20120820,"无麻拔刀言灵止血苏茜现身","2012-08-20","常规主线","现实主线"],["5A-0004-08",20120820,20120820,"挚友决裂破剑御诺诺掷名刀","2012-08-20","常规主线","现实主线"],["5A-0005-01",20120820,20120820,"楚子航拔蜘蛛切纵火阻苏茜","2012-08-20","常规主线","现实主线"]],"序":3},{"幕ID":"5A/02/01","名":"东京港雨夜悲歌篇·第一幕 捕鲸巨舰启航前夜","短名":"东京港雨夜悲歌篇·捕鲸巨舰启航前夜","篇":"东京港雨夜悲歌篇","篇号":2,"幕号":1,"幕题":"捕鲸巨舰启航前夜","卷":"5A","起":20120821,"止":20120825,"起日":"2012-08-21","止日":"2012-08-25","事":[["5A-0005-02",20120821,20120821,"藤原亮失火铁证挑明加图索","2012-08-21","常规主线","现实主线"],["5A-0005-03",20120821,20120821,"安全屋苏茜脱险迎兰斯洛特","2012-08-21","常规主线","现实主线"],["5A-0005-04",20120821,20120821,"阿伯丁港登巨舰整备捕鲸船","2012-08-21","常规主线","现实主线"],["5A-0005-05",20120821,20120821,"旅馆闻苏茜婚讯路明非怅然","2012-08-21","常规主线","现实主线"],["5A-0005-06",20120821,20120821,"暗拼黑天鹅图纸乌鸦决意扛","2012-08-21","常规主线","现实主线"],["5A-0005-07",20120821,20120821,"兰斯洛特夜赴空港接重器","2012-08-21","常规主线","现实主线"],["5A-0005-08",20120822,20120822,"麻将局排查信标乌鸦谋反击","2012-08-22","常规主线","现实主线"],["5A-0006-01",20120822,20120825,"乌鸦赌赢作别楚子航护溜门","2012-08-22","常规主线","现实主线"]],"序":4},{"幕ID":"5A/02/02","名":"东京港雨夜悲歌篇·第二幕 寿喜锅宴的三死绝地约","短名":"东京港雨夜悲歌篇·寿喜锅宴的三死绝地约","篇":"东京港雨夜悲歌篇","篇号":2,"幕号":2,"幕题":"寿喜锅宴的三死绝地约","卷":"5A","起":20120824,"止":20120825,"起日":"2012-08-24","止日":"2012-08-25","事":[["5A-0009-02",20120824,20120824,"冰海盛宴施耐德揭雷巴尔科底","2012-08-24","常规主线","现实主线"],["5A-0009-03",20120824,20120824,"巨金买命雷巴尔科讳言极光夜","2012-08-24","常规主线","现实主线"],["5A-0009-04",20120824,20120824,"切片验冥王急冻纳粹井现生机","2012-08-24","常规主线","现实主线"],["5A-0009-05",20120824,20120824,"阿巴斯论存在孤女雪吐露凶兆","2012-08-24","常规主线","现实主线"],["5A-0006-02",20120825,20120825,"寿喜锅宴乌鸦立三死绝地约","2012-08-25","常规主线","现实主线"],["5A-0006-03",20120825,20120825,"书店接生父来电获极地坐标","2012-08-25","常规主线","现实主线"],["5A-0006-04",20120825,20120825,"飘窗饮酒诺诺剖白备胎心迹","2012-08-25","常规主线","现实主线"],["5A-0009-06",20120825,20120825,"雪述极光血箱施耐德定航追神","2012-08-25","常规主线","现实主线"]],"序":5},{"幕ID":"5A/02/03","名":"东京港雨夜悲歌篇·第三幕 九六码头冷库血战","短名":"东京港雨夜悲歌篇·九六码头冷库血战","篇":"东京港雨夜悲歌篇","篇号":2,"幕号":3,"幕题":"九六码头冷库血战","卷":"5A","起":20120826,"止":20120826,"起日":"2012-08-26","止日":"2012-08-26","事":[["5A-0006-05",20120826,20120826,"九六码头别乌鸦登核废货船","2012-08-26","常规主线","现实主线"],["5A-0006-06",20120826,20120826,"路明非留信弃船乘潮漂浓雾","2012-08-26","常规主线","现实主线"],["5A-0006-07",20120826,20120826,"蛙人施森罗幻术诺诺怒读信","2012-08-26","常规主线","现实主线"],["5A-0006-08",20120826,20120826,"冷库群魔破冰诺诺舍身受创","2012-08-26","常规主线","现实主线"],["5A-0006-09",20120826,20120826,"乌鸦双船困敌兰斯洛特擒焰","2012-08-26","常规主线","现实主线"],["5A-0007-01",20120826,20120826,"路明非闯冷库龙化炸雷救诺诺","2012-08-26","常规主线","现实主线"],["5A-0007-02",20120826,20120826,"兰斯洛特饮酒揭冰下怪物死局","2012-08-26","常规主线","现实主线"],["5A-0007-03",20120826,20120826,"炸梯躲矮舱诺诺藏信立四约","2012-08-26","常规主线","现实主线"]],"序":6},{"幕ID":"5A/02/04","名":"东京港雨夜悲歌篇·第四幕 蒸汽室二段君焰败苏茜","短名":"东京港雨夜悲歌篇·蒸汽室二段君焰败苏茜","篇":"东京港雨夜悲歌篇","篇号":2,"幕号":4,"幕题":"蒸汽室二段君焰败苏茜","卷":"5A","起":20120826,"止":20120826,"起日":"2012-08-26","止日":"2012-08-26","事":[["5A-0007-04",20120826,20120826,"查档知不朽者楚子航锁门诱敌","2012-08-26","常规主线","现实主线"],["5A-0007-05",20120826,20120826,"兰斯洛特收电话亮替身赴战场","2012-08-26","常规主线","现实主线"],["5A-0007-06",20120826,20120826,"诱电爱德华楚子航君焰焚巨魔","2012-08-26","常规主线","现实主线"],["5A-0007-07",20120826,20120826,"苏茜断联暗暴血剑御锁蒸汽室","2012-08-26","常规主线","现实主线"],["5A-0007-08",20120826,20120826,"路鸣泽删音频揭夏弥龙血洗礼","2012-08-26","常规主线","现实主线"],["5A-0007-09",20120826,20120826,"楚子航二段君焰败苏茜焊铁笼","2012-08-26","常规主线","现实主线"],["5A-0008-01",20120826,20120826,"楚子航携面具兰斯洛特注血清","2012-08-26","常规主线","现实主线"]],"序":7},{"幕ID":"5A/02/05","名":"东京港雨夜悲歌篇·第五幕 东京长堤的血色黎明","短名":"东京港雨夜悲歌篇·东京长堤的血色黎明","篇":"东京港雨夜悲歌篇","篇号":2,"幕号":5,"幕题":"东京长堤的血色黎明","卷":"5A","起":20120826,"止":20120827,"起日":"2012-08-26","止日":"2012-08-27","事":[["5A-0008-02",20120826,20120826,"藤原亮时间零乌鸦抱敌坠沧海","2012-08-26","常规主线","现实主线"],["5A-0008-03",20120826,20120826,"铁钩悬空楚子航君焰烧断龙骨","2012-08-26","常规主线","现实主线"],["5A-0008-04",20120826,20120826,"矮舱淹水听歌楚子航撕舷救人","2012-08-26","常规主线","现实主线"],["5A-0008-05",20120826,20120826,"诺诺受创坠海苏茜挡弹救子航","2012-08-26","常规主线","现实主线"],["5A-0008-06",20120826,20120826,"苏茜弥留拼碎影认出子航长逝","2012-08-26","常规主线","现实主线"],["5A-0008-07",20120826,20120826,"奥丁金枪灭群魔伊莎贝尔救帅","2012-08-26","常规主线","现实主线"],["5A-0008-08",20120827,20120827,"秘党增兵日本长堤路明非弃面具","2012-08-27","常规主线","现实主线"],["5A-0008-09",20120827,20120827,"东大医院脱险留源氏印托诺诺","2012-08-27","常规主线","现实主线"],["5A-0008-10",20120827,20120827,"全城红灯乌鸦指生路含笑殉义","2012-08-27","常规主线","现实主线"],["5A-0009-01",20120827,20120827,"樱井七海雨夜仗义护住陈墨瞳","2012-08-27","常规主线","现实主线"]],"序":8},{"幕ID":"5A/02/06","名":"东京港雨夜悲歌篇·第六幕 冰海幽灵黑船撞舰","短名":"东京港雨夜悲歌篇·冰海幽灵黑船撞舰","篇":"东京港雨夜悲歌篇","篇号":2,"幕号":6,"幕题":"冰海幽灵黑船撞舰","卷":"5A","起":20120828,"止":20120828,"起日":"2012-08-28","止日":"2012-08-28","事":[["5A-0010-05",20120828,20120828,"酒德麻衣潜巨舰冰风暴断天眼","2012-08-28","常规主线","现实主线"],["5A-0010-06",20120828,20120828,"雪茄房窃听阿巴斯阳光厅分零食","2012-08-28","常规主线","现实主线"],["5A-0010-07",20120828,20120828,"冰海幽灵黑船横撞勇闯医疗舱","2012-08-28","常规主线","现实主线"],["5A-0010-08",20120828,20120828,"芬格尔掌舵断黑船百蛇出幽舷","2012-08-28","常规主线","现实主线"],["5A-0010-09",20120828,20120828,"白磷弹配淋浴间麻衣芬格尔屠蛇","2012-08-28","常规主线","现实主线"],["5A-0011-01",20120828,20120828,"帕西金瞳飞餐刀无尘之地屠蟒","2012-08-28","常规主线","现实主线"],["5A-0011-02",20120828,20120828,"五首海德拉吞大厨因陀罗化雷剑","2012-08-28","常规主线","现实主线"]],"序":9},{"幕ID":"5A/02/07","名":"东京港雨夜悲歌篇·第七幕 因陀罗雷剑斩海德拉","短名":"东京港雨夜悲歌篇·因陀罗雷剑斩海德拉","篇":"东京港雨夜悲歌篇","篇号":2,"幕号":7,"幕题":"因陀罗雷剑斩海德拉","卷":"5A","起":20120828,"止":20120829,"起日":"2012-08-28","止日":"2012-08-29","事":[["5A-0011-03",20120828,20120828,"雷拳抗酸火恺撒破颈取重炮","2012-08-28","常规主线","现实主线"],["5A-0011-04",20120828,20120828,"母蛇爆腹千蛇噬雪嘶吼救阿巴斯","2012-08-28","常规主线","现实主线"],["5A-0011-05",20120828,20120828,"死字言灵灭群蛇止住芬格尔拔刀","2012-08-28","常规主线","现实主线"],["5A-0011-06",20120828,20120828,"冰棺船议长波求援海员囚孤女","2012-08-28","常规主线","现实主线"],["5A-0011-07",20120828,20120828,"哗变弑女激怒雷帝帕西真空镇暴","2012-08-28","常规主线","现实主线"],["5A-0011-09",20120829,20120829,"阿巴斯剖白赎罪心立誓秉公诛神","2012-08-29","常规主线","现实主线"]],"序":10},{"幕ID":"5A/03/01","名":"极夜鲸歌东行篇·第一幕 莫斯科白桦林的枪声","短名":"极夜鲸歌东行篇·莫斯科白桦林的枪声","篇":"极夜鲸歌东行篇","篇号":3,"幕号":1,"幕题":"莫斯科白桦林的枪声","卷":"5A","起":20120830,"止":20120901,"起日":"2012-08-30","止日":"2012-09-01","事":[["5A-0009-07",20120830,20120830,"潜艇暗渡莫斯科入住零的豪宅","2012-08-30","常规主线","现实主线"],["5A-0010-01",20120831,20120831,"林间家宴零向瓦图京问δ计划","2012-08-31","常规主线","现实主线"],["5A-0010-02",20120831,20120831,"瓦图京守密担罪白桦林遭处决","2012-08-31","常规主线","现实主线"],["5A-0010-03",20120831,20120831,"夜步莫斯科路明非托付诛己约","2012-08-31","常规主线","现实主线"],["5A-0010-04",20120831,20120831,"苏恩曦报死讯双字条留遗言","2012-08-31","常规主线","现实主线"],["5A-0011-10",20120901,20120901,"庄园慈善扫货零赠楚子航彩蛋","2012-09-01","常规主线","现实主线"],["5A-0012-01",20120901,20120901,"庄园偶遇苏恩曦路明非交老林","2012-09-01","常规主线","现实主线"]],"序":11},{"幕ID":"5A/03/02","名":"极夜鲸歌东行篇·第二幕 极夜冰原伴鲸歌","短名":"极夜鲸歌东行篇·极夜冰原伴鲸歌","篇":"极夜鲸歌东行篇","篇号":3,"幕号":2,"幕题":"极夜冰原伴鲸歌","卷":"5A","起":20120901,"止":20120901,"起日":"2012-09-01","止日":"2012-09-01","事":[["5A-0012-02",20120901,20120901,"路鸣泽暗警重围路明非亮徽宣战","2012-09-01","常规主线","现实主线"],["5A-0012-03",20120901,20120901,"古刀碎透明剑阵庄园导弹退分部","2012-09-01","常规主线","现实主线"],["5A-0012-04",20120901,20120901,"饺子宴布宁揭核爆零豪饮掩护","2012-09-01","常规主线","现实主线"],["5A-0012-08",20120901,20120901,"极夜雪橇避群熊三方潜行宿冰峰","2012-09-01","常规主线","现实主线"],["5A-0012-09",20120901,20120901,"恺撒梦母醒极夜青色极光伴鲸歌","2012-09-01","常规主线","现实主线"],["5A-0013-01",20120901,20120901,"极寒冻灭追踪队裸潜鳕群避巨鲸","2012-09-01","常规主线","现实主线"],["5A-0013-02",20120901,20120901,"麻衣屠熊救冰缝烤肉析双生迷局","2012-09-01","常规主线","现实主线"],["5A-0013-03",20120901,20120901,"阿巴斯拒麻植心锁忍痛劝雪受术","2012-09-01","常规主线","现实主线"]],"序":12},{"幕ID":"5A/03/03","名":"极夜鲸歌东行篇·第三幕 西伯利亚防弹专列东行","短名":"极夜鲸歌东行篇·西伯利亚防弹专列东行","篇":"极夜鲸歌东行篇","篇号":3,"幕号":3,"幕题":"西伯利亚防弹专列东行","卷":"5A","起":20120902,"止":20120902,"起日":"2012-09-02","止日":"2012-09-02","事":[["5A-0012-05",20120902,20120902,"假坐标试出贪心坦克黎明破宫墙","2012-09-02","常规主线","现实主线"],["5A-0012-06",20120902,20120902,"布宁轰战车同逃乘防弹专列东行","2012-09-02","常规主线","现实主线"],["5A-0012-07",20120902,20120902,"专列暗调间谍星秘党遣强援入俄","2012-09-02","常规主线","现实主线"],["5A-0013-04",20120902,20120902,"雪屋金属锥听冰海赌父母立毒誓","2012-09-02","常规主线","现实主线"],["5A-0013-05",20120902,20120902,"庞贝闯殿撕理想亮潜艇逼宫夺权","2012-09-02","常规主线","现实主线"],["5A-0013-06",20120902,20120902,"贝奥武夫投决胜票庞贝任独裁官","2012-09-02","常规主线","现实主线"],["5A-0013-07",20120902,20120902,"孤船弃尸冰脊探站惊见鱼叉屠蛇","2012-09-02","常规主线","现实主线"],["5A-0013-08",20120902,20120902,"剖蛇腹获拉尔夫记揭盗心双雇主","2012-09-02","常规主线","现实主线"]],"序":13},{"幕ID":"5A/03/04","名":"极夜鲸歌东行篇·第四幕 白抹香鲸碎冰护航","短名":"极夜鲸歌东行篇·白抹香鲸碎冰护航","篇":"极夜鲸歌东行篇","篇号":3,"幕号":4,"幕题":"白抹香鲸碎冰护航","卷":"5A","起":20120902,"止":20120902,"起日":"2012-09-02","止日":"2012-09-02","事":[["5A-0013-09",20120902,20120902,"省油挤宿思父道镰鼬惊觉百蛇归","2012-09-02","常规主线","现实主线"],["5A-0014-01",20120902,20120902,"塞门屏息避蛇群鲸王率众碎冰架","2012-09-02","常规主线","现实主线"],["5A-0014-02",20120902,20120902,"蛇粪抠出古电台铝骨作阵赌长波","2012-09-02","常规主线","现实主线"],["5A-0014-03",20120902,20120902,"沉海共吸单气瓶鹦鹉螺号救落汤","2012-09-02","常规主线","现实主线"],["5A-0014-04",20120902,20120902,"弃射重雷避巨鲸爆干扰雷入静默","2012-09-02","常规主线","现实主线"],["5A-0014-05",20120902,20120902,"千米擦泥剥九蛇女舰长重伤托孤","2012-09-02","常规主线","现实主线"],["5A-0014-06",20120902,20120902,"开声呐召鲸解围白抹香鲸叼九蛇","2012-09-02","常规主线","现实主线"],["5A-0014-07",20120902,20120902,"幼蛇堵鼻逆战局恺撒射雷留鲸命","2012-09-02","常规主线","现实主线"],["5A-0014-08",20120902,20120902,"甲板听歌送白鲸黑手潜雷轰鲸群","2012-09-02","常规主线","现实主线"]],"序":14},{"幕ID":"5A/03/05","名":"极夜鲸歌东行篇·第五幕 零二三号聚变废城","短名":"极夜鲸歌东行篇·零二三号聚变废城","篇":"极夜鲸歌东行篇","篇号":3,"幕号":5,"幕题":"零二三号聚变废城","卷":"5A","起":20120907,"止":20120908,"起日":"2012-09-07","止日":"2012-09-08","事":[["5A-0014-09",20120907,20120907,"慢车六日近圣湖零设三言断头宴","2012-09-07","常规主线","现实主线"],["5A-0015-01",20120907,20120907,"专列挂权贵作盾兰斯洛特令炸轨","2012-09-07","常规主线","现实主线"],["5A-0015-02",20120907,20120907,"纱裙少尉闯厢策反赤足踏雪避查","2012-09-07","常规主线","现实主线"],["5A-0015-04",20120908,20120908,"高原晨宴述亡命风雪荒轨现红灯","2012-09-08","常规主线","现实主线"],["5A-0015-05",20120908,20120908,"巨机吊厢换喷气兰斯洛特斩铁甲","2012-09-08","常规主线","现实主线"],["5A-0015-06",20120908,20120908,"入零二三聚变城布宁揭三大神座","2012-09-08","常规主线","现实主线"],["5A-0015-08",20120908,20120908,"深洞展残龙追往事零揭大将死因","2012-09-08","常规主线","现实主线"]],"序":15},{"幕ID":"5A/03/06","名":"极夜鲸歌东行篇·第六幕 深洞残龙吐暴雪","短名":"极夜鲸歌东行篇·深洞残龙吐暴雪","篇":"极夜鲸歌东行篇","篇号":3,"幕号":6,"幕题":"深洞残龙吐暴雪","卷":"5A","起":20120908,"止":20120908,"起日":"2012-09-08","止日":"2012-09-08","事":[["5A-0015-09",20120908,20120908,"闪光激残龙吐暴雪零哼歌护暗探","2012-09-08","常规主线","现实主线"],["5A-0015-10",20120908,20120908,"衣柜飘香亮少尉夜宿老楼思旧家","2012-09-08","常规主线","现实主线"],["5A-0016-01",20120908,20120908,"冰城雪夜托师兄桥头惊闻父女情","2012-09-08","常规主线","现实主线"],["5A-0016-02",20120908,20120908,"布宁托女让神座零挖坑罕展欢颜","2012-09-08","常规主线","现实主线"],["5A-0016-03",20120908,20120908,"少尉吞药揭渐冻床底师兄释前嫌","2012-09-08","常规主线","现实主线"],["5A-0016-04",20120908,20120908,"零辨群客藏龙血兰斯洛特接杀令","2012-09-08","常规主线","现实主线"]],"序":16},{"幕ID":"5A/04/01","名":"西伯利亚避风港篇·第一幕 地堡盛宴豪掷四亿金","短名":"西伯利亚避风港篇·地堡盛宴豪掷四亿金","篇":"西伯利亚避风港篇","篇号":4,"幕号":1,"幕题":"地堡盛宴豪掷四亿金","卷":"5A","起":20120909,"止":20120910,"起日":"2012-09-09","止日":"2012-09-10","事":[["5A-0016-05",20120909,20120909,"吞密接卡逢血案卸枪拦女抱亡人","2012-09-09","常规主线","现实主线"],["5A-0016-06",20120909,20120909,"密电拒私令焚骨冰河夜火葬故人","2012-09-09","常规主线","现实主线"],["5A-0016-07",20120910,20120910,"梦闻魔言赴盛宴布宁倾囊托买命","2012-09-10","常规主线","现实主线"],["5A-0016-08",20120910,20120910,"致幻养蛊筛赢家少尉吻颊赠赢卡","2012-09-10","常规主线","现实主线"],["5A-0016-09",20120910,20120910,"地堡验资呈六箱瓦洛佳亮剑竞金丹","2012-09-10","常规主线","现实主线"],["5A-0017-01",20120910,20120910,"零做局诱托接盘高利贷套死双雄","2012-09-10","常规主线","现实主线"],["5A-0017-02",20120910,20120910,"密室三尸碎水蛭路明非豪掷四亿","2012-09-10","常规主线","现实主线"],["5A-0017-03",20120910,20120910,"卖身为奴揭冷棺排金三十夺五箱","2012-09-10","常规主线","现实主线"],["5A-0017-04",20120910,20120910,"慈母饮弹血铺毯零逼凶卡绘地狱","2012-09-10","常规主线","现实主线"],["5A-0017-05",20120910,20120910,"红裙刺凶同喋血布宁揭老辈还童","2012-09-10","常规主线","现实主线"],["5A-0017-06",20120910,20120910,"强磁重启乱神智二战老兵夺枪战","2012-09-10","常规主线","现实主线"]],"序":17},{"幕ID":"5A/04/02","名":"西伯利亚避风港篇·第二幕 核藤教堂的风琴杀局","短名":"西伯利亚避风港篇·核藤教堂的风琴杀局","篇":"西伯利亚避风港篇","篇号":4,"幕号":2,"幕题":"核藤教堂的风琴杀局","卷":"5A","起":20120910,"止":20120910,"起日":"2012-09-10","止日":"2012-09-10","事":[["5A-0017-07",20120910,20120910,"烟雾破阵换戎装暗道突现龙血犬","2012-09-10","常规主线","现实主线"],["5A-0017-08",20120910,20120910,"双刀刺肛焚恶犬酸雾断后退深洞","2012-09-10","常规主线","现实主线"],["5A-0017-09",20120910,20120910,"深洞闻龙苏恩曦惊睹蜕皮摘心魔","2012-09-10","常规主线","现实主线"],["5A-0018-01",20120910,20120910,"天演断电设暗伏追忆澳门遇魔缘","2012-09-10","常规主线","现实主线"],["5A-0018-04",20120910,20120910,"吐酒空裙诱恶鬼桌腿暴打逼秘情","2012-09-10","常规主线","现实主线"],["5A-0018-05",20120910,20120910,"褪壳饲犬收微图断臂刺破处决窗","2012-09-10","常规主线","现实主线"],["5A-0018-07",20120910,20120910,"闻秘惊觉中子祸破密潜入苔藓洞","2012-09-10","常规主线","现实主线"],["5A-0018-08",20120910,20120910,"核藤教堂奏风琴真布宁擒杀旧敌","2012-09-10","常规主线","现实主线"],["5A-0018-09",20120910,20120910,"克隆新犬替旧主直指布宁知幕后","2012-09-10","常规主线","现实主线"]],"序":18},{"幕ID":"5A/04/03","名":"西伯利亚避风港篇·第三幕 龙蜘蛛破开血茧","短名":"西伯利亚避风港篇·龙蜘蛛破开血茧","篇":"西伯利亚避风港篇","篇号":4,"幕号":3,"幕题":"龙蜘蛛破开血茧","卷":"5A","起":20120910,"止":20120910,"起日":"2012-09-10","止日":"2012-09-10","事":[["5A-0019-01",20120910,20120910,"离间旧宾亮红点布宁控场欲同焚","2012-09-10","常规主线","现实主线"],["5A-0019-03",20120910,20120910,"幼童护主揭傀局诛心真相激狂怒","2012-09-10","常规主线","现实主线"],["5A-0019-04",20120910,20120910,"君焰托日许救女老傀托孤启杀阵","2012-09-10","常规主线","现实主线"],["5A-0019-05",20120910,20120910,"弹雨洗桥葬双世破胸蜕壳现冥照","2012-09-10","常规主线","现实主线"],["5A-0019-06",20120910,20120910,"超进化女战双杰唱曲卸防遭穿心","2012-09-10","常规主线","现实主线"],["5A-0019-07",20120910,20120910,"掏钻留命碎旧忆尸坛吐丝结血茧","2012-09-10","常规主线","现实主线"],["5A-0019-08",20120910,20120910,"锁父追敌中调虎楚子航舍身劈茧","2012-09-10","常规主线","现实主线"],["5A-0019-09",20120910,20120910,"琥珀胶封泄圣讯血茧重涌塑双雕","2012-09-10","常规主线","现实主线"],["5A-0019-10",20120910,20120910,"龙蛛破茧辩孤命天降黑衣拜圣王","2012-09-10","常规主线","现实主线"]],"序":19},{"幕ID":"5A/04/04","名":"西伯利亚避风港篇·第四幕 快中子引爆堆芯沉城","短名":"西伯利亚避风港篇·快中子引爆堆芯沉城","篇":"西伯利亚避风港篇","篇号":4,"幕号":4,"幕题":"快中子引爆堆芯沉城","卷":"5A","起":20120910,"止":20120910,"起日":"2012-09-10","止日":"2012-09-10","事":[["5A-0020-01",20120910,20120910,"蛇尾绞父泄旧恨婚钻止杀吐自白","2012-09-10","常规主线","现实主线"],["5A-0020-02",20120910,20120910,"暗面演说诱王权花童迎圣求赐血","2012-09-10","常规主线","现实主线"],["5A-0020-03",20120910,20120910,"割舌饮浆坠槽底黄金圣浆孵眷族","2012-09-10","常规主线","现实主线"],["5A-0020-04",20120910,20120910,"狂笑诱敌赌绝杀布宁割喉献子航","2012-09-10","常规主线","现实主线"],["5A-0020-05",20120910,20120910,"巨蛇焚海斥僭越噬童续命阻冲锋","2012-09-10","常规主线","现实主线"],["5A-0020-06",20120910,20120910,"老父贯心获圣浆真布宁食女成魔","2012-09-10","常规主线","现实主线"],["5A-0020-07",20120910,20120910,"破口痛骂赌魔现借尸断首燃父怒","2012-09-10","常规主线","现实主线"],["5A-0020-08",20120910,20120910,"钟摆撞绳脱悬吊奥金涅茨潜堆芯","2012-09-10","常规主线","现实主线"],["5A-0020-09",20120910,20120910,"零抚盲龙吐极寒老父入火殉爱女","2012-09-10","常规主线","现实主线"],["5A-0021-01",20120910,20120910,"诵诗碎壳救子航堆芯夺权劝友逃","2012-09-10","常规主线","现实主线"],["5A-0021-02",20120910,20120910,"快中子穿躯爆堆冰火碎网葬狂魔","2012-09-10","常规主线","现实主线"]],"序":20},{"幕ID":"5A/04/05","名":"西伯利亚避风港篇·第五幕 风雪荒原驶来的驼鹿车","短名":"西伯利亚避风港篇·风雪荒原驶来的驼鹿车","篇":"西伯利亚避风港篇","篇号":4,"幕号":5,"幕题":"风雪荒原驶来的驼鹿车","卷":"5A","起":20120911,"止":20120914,"起日":"2012-09-11","止日":"2012-09-14","事":[["5A-0021-03",20120911,20120911,"飞船破浪逃沉城雪原行舟忆夏女","2012-09-11","常规主线","现实主线"],["5A-0021-04",20120911,20120911,"荒原油站围炉宴双仆坦白暗面王","2012-09-11","常规主线","现实主线"],["5A-0021-05",20120911,20120911,"路明非首吐魔契楚子航醉话同桌","2012-09-11","常规主线","现实主线"],["5A-0021-06",20120912,20120912,"雪夜点烟劝自救追兵改约夺魔盒","2012-09-12","常规主线","现实主线"],["5A-0021-07",20120914,20120914,"断油寻站失同伴风雪濒死见鹿车","2012-09-14","常规主线","现实主线"],["5A-0021-08",20120914,20120914,"鹿车入梦归旧宅父母笑谈虚构症","2012-09-14","常规主线","尼伯龙根幻境"],["5A-0021-09",20120914,20120914,"夜查病档闻墨瞳大厦偶遇陌生兄","2012-09-14","常规主线","尼伯龙根幻境"]],"序":21},{"幕ID":"5A/04/06","名":"西伯利亚避风港篇·第六幕 避风港地宫重逢双亲","短名":"西伯利亚避风港篇·避风港地宫重逢双亲","篇":"西伯利亚避风港篇","篇号":4,"幕号":6,"幕题":"避风港地宫重逢双亲","卷":"5A","起":20120915,"止":20120916,"起日":"2012-09-15","止日":"2012-09-16","事":[["5A-0022-01",20120915,20120915,"偷卡宴请陈墨瞳窃机群发假求婚","2012-09-15","常规主线","尼伯龙根幻境"],["5A-0022-02",20120915,20120915,"笑看同窗嫌恶鬼顶血遍抱祝幸福","2012-09-15","常规主线","尼伯龙根幻境"],["5A-0022-03",20120915,20120915,"碎瓶如雨哭慈母梦醒病房腿坏死","2012-09-15","常规主线","尼伯龙根幻境"],["5A-0022-04",20120916,20120916,"父子对饮揭暗君驼鹿巡游避风港","2012-09-16","常规主线","尼伯龙根幻境"],["5A-0022-05",20120916,20120916,"深探地宫五层垒夜食珍珠认亲生","2012-09-16","常规主线","尼伯龙根幻境"],["5A-0022-06",20120916,20120916,"夜话黑港见敲窗外界三日返孤翁","2012-09-16","常规主线","尼伯龙根幻境"]],"序":22},{"幕ID":"5A/04/07","名":"西伯利亚避风港篇·第七幕 水银池中钉着神枪的魔鬼","短名":"西伯利亚避风港篇·水银池中钉着神枪的魔鬼","篇":"西伯利亚避风港篇","篇号":4,"幕号":7,"幕题":"水银池中钉着神枪的魔鬼","卷":"5A","起":20120917,"止":20120919,"起日":"2012-09-17","止日":"2012-09-19","事":[["5A-0022-07",20120917,20120917,"测谎坦白屠龙绩杜登断定寄生魔","2012-09-17","常规主线","尼伯龙根幻境"],["5A-0022-08",20120917,20120917,"述魔容貌惊长老食堂思魔呕血晕","2012-09-17","常规主线","尼伯龙根幻境"],["5A-0022-09",20120917,20120917,"脏器早衰元气尽水银池升钉枪魔","2012-09-17","常规主线","尼伯龙根幻境"],["5A-0023-02",20120917,20120917,"灯下闻秘悲共生雪窗惊现赤足女","2012-09-17","常规主线","尼伯龙根幻境"],["5A-0023-03",20120919,20120919,"盲驾借印冲风眼天台授计梦斩魔","2012-09-19","常规主线","现实主线"]],"序":23},{"幕ID":"5A/04/08","名":"西伯利亚避风港篇·第八幕 乔薇尼冰湖血雪劫子","短名":"西伯利亚避风港篇·乔薇尼冰湖血雪劫子","篇":"西伯利亚避风港篇","篇号":4,"幕号":8,"幕题":"乔薇尼冰湖血雪劫子","卷":"5A","起":20120921,"止":20120922,"起日":"2012-09-21","止日":"2012-09-22","事":[["5A-0023-04",20120921,20120921,"慈母蹲雪认亲儿夜装贤石扇子逃","2012-09-21","常规主线","尼伯龙根幻境"],["5A-0023-05",20120921,20120921,"黑网断电毙暗哨S级辣妈驾车逃","2012-09-21","常规主线","尼伯龙根幻境"],["5A-0023-06",20120921,20120921,"冰湖弃车狙恶犬路麟城识破疑兵","2012-09-21","常规主线","尼伯龙根幻境"],["5A-0023-07",20120921,20120921,"隔界闻船听狼啸正妻威名斥小三","2012-09-21","常规主线","尼伯龙根幻境"],["5A-0023-08",20120921,20120921,"驱犬作饵扎腰针毒刺吐血送儿行","2012-09-21","常规主线","尼伯龙根幻境"],["5A-0023-09",20120921,20120921,"严诫莫近陈墨瞳龙息火翼阻追兵","2012-09-21","常规主线","尼伯龙根幻境"],["5A-0023-11",20120921,20120921,"妒女偷枪穿母胸折返目裂醒魔威","2012-09-21","常规主线","尼伯龙根幻境"],["5A-0023-12",20120922,20120922,"一言血雪屠追骑全球登报召群雄","2012-09-22","常规主线","尼伯龙根幻境"]],"序":24},{"幕ID":"5A/04/09","名":"西伯利亚避风港篇·第九幕 银弹揭破昂热假死局","短名":"西伯利亚避风港篇·银弹揭破昂热假死局","篇":"西伯利亚避风港篇","篇号":4,"幕号":9,"幕题":"银弹揭破昂热假死局","卷":"5A","起":20120922,"止":20120923,"起日":"2012-09-22","止日":"2012-09-23","事":[["5A-0024-01",20120922,20120922,"父子决裂辩苍生一语诛心揭母伤","2012-09-22","常规主线","尼伯龙根幻境"],["5A-0024-02",20120922,20120922,"白衣蛊惑思让躯孤父泣照接密电","2012-09-22","常规主线","尼伯龙根幻境"],["5A-0024-03",20120923,20120923,"剥橙喂母斥鸡笼圣所诀魔惊空降","2012-09-23","常规主线","尼伯龙根幻境"],["5A-0024-04",20120923,20120923,"元老挥军围北境唤醒钥匙揭末日","2012-09-23","常规主线","现实主线"],["5A-0024-05",20120923,20120923,"汉高闯院亮银弹点破昂热假死局","2012-09-23","常规主线","现实主线"]],"序":25}]},{"名":"4B","标题":"世界的重启","幕":[{"幕ID":"4B/01/01","名":"神门旧事篇·第一幕 高更亲王号撞向神门","短名":"神门旧事篇·高更亲王号撞向神门","篇":"神门旧事篇","篇号":1,"幕号":1,"幕题":"高更亲王号撞向神门","卷":"4B","起":19431215,"止":20111111,"起日":"1943-12-15","止日":"2011-11-11","事":[["4B-0002-06",19431215,19431215,"高更亲王号门前激战唯一生还","1943-12-15","分支前史","历史往事"],["4B-0012-07",19990515,19990515,"英伦小学陈墨瞳挥棒破猪膀胱霸凌","1999-05-15","分支前史","历史往事"],["4B-0013-06",20031015,20031015,"楚天骄地下织红线六年暗摄妻儿","2003-10-15","分支前史","历史往事"],["4B-0003-10",20110626,20110626,"昂热曝龙王污染请召回楚子航","2011-06-26","分支前史","历史往事"],["4B-0006-04",20110905,20110905,"恺撒联谊会传位路明非掌学生会","2011-09-05","分支前史","历史往事"],["4B-0001-05",20110924,20110924,"诺顿馆暴雨夜立佩计划誓约","2011-09-24","分支前史","历史往事"],["4B-0007-04",20111111,20111111,"诺诺婚前赴马耳他岛修道","2011-11-11","分支前史","历史往事"]],"序":0},{"幕ID":"4B/02/01","名":"北极之墟篇·第一幕 破冰船底舱的枯树活祭","短名":"北极之墟篇·破冰船底舱的枯树活祭","篇":"北极之墟篇","篇号":2,"幕号":1,"幕题":"破冰船底舱的枯树活祭","卷":"4B","起":20111224,"止":20111224,"起日":"2011-12-24","止日":"2011-12-24","事":[["4B-0001-01",20111224,20111224,"楚子航制伏白狼潜入顶层舱","2011-12-24","常规主线","现实主线"],["4B-0001-02",20111224,20111224,"暗室擒圣女问询赫尔佐格","2011-12-24","常规主线","现实主线"],["4B-0001-03",20111224,20111224,"禁闭室揭底船长达成暗盟","2011-12-24","常规主线","现实主线"],["4B-0001-04",20111224,20111224,"回舱听挚友留言连线报军情","2011-12-24","常规主线","现实主线"],["4B-0001-06",20111224,20111224,"楚子航独饮忆夏弥","2011-12-24","常规主线","现实主线"],["4B-0001-07",20111224,20111224,"萨沙潜底舱查获水银血管","2011-12-24","常规主线","现实主线"]],"序":1},{"幕ID":"4B/02/02","名":"北极之墟篇·第二幕 亚瑟王八棺斩龙爪","短名":"北极之墟篇·亚瑟王八棺斩龙爪","篇":"北极之墟篇","篇号":2,"幕号":2,"幕题":"亚瑟王八棺斩龙爪","卷":"4B","起":20111225,"止":20111225,"起日":"2011-12-25","止日":"2011-12-25","事":[["4B-0001-08",20111225,20111225,"楚子航君焰破影杀探出黄昏教条","2011-12-25","常规主线","现实主线"],["4B-0001-09",20111225,20111225,"楚子航呕血抑龙化查敏感词","2011-12-25","常规主线","现实主线"],["4B-0001-10",20111225,20111225,"冰海露天嘉年华粉兔邀同行","2011-12-25","常规主线","现实主线"],["4B-0002-01",20111225,20111225,"停机坪圣女求逃亡谈神国门","2011-12-25","常规主线","现实主线"],["4B-0002-02",20111225,20111225,"楚子航停职前为圣女申庇护","2011-12-25","常规主线","现实主线"],["4B-0002-03",20111225,20111225,"圣女受验条码夺鞭自惩","2011-12-25","常规主线","现实主线"],["4B-0002-04",20111225,20111225,"查女客命案识破船底古龙胎","2011-12-25","常规主线","现实主线"],["4B-0002-05",20111225,20111225,"楚子航复原圣女爆头不死录像","2011-12-25","常规主线","现实主线"],["4B-0002-07",20111225,20111225,"俄军机夜降送秘货","2011-12-25","常规主线","现实主线"],["4B-0002-08",20111225,20111225,"麦卡伦携八棺巡水密舱斩龙爪","2011-12-25","常规主线","现实主线"]],"序":2},{"幕ID":"4B/02/03","名":"北极之墟篇·第三幕 天谴坠落卡塞尔","短名":"北极之墟篇·天谴坠落卡塞尔","篇":"北极之墟篇","篇号":2,"幕号":3,"幕题":"天谴坠落卡塞尔","卷":"4B","起":20111225,"止":20111226,"起日":"2011-12-25","止日":"2011-12-26","事":[["4B-0002-09",20111225,20111225,"麦卡伦揭卡戎老底索圣女钥匙","2011-12-25","常规主线","现实主线"],["4B-0002-10",20111225,20111225,"鸟喙客鬼魅入室赐夏裙设梦局","2011-12-25","常规主线","现实主线"],["4B-0003-01",20111226,20111226,"失联十二小时惊动学院查赤潮","2011-12-26","常规主线","现实主线"],["4B-0003-02",20111226,20111226,"玛丽冰原集市粉兔坠船落空","2011-12-26","常规主线","现实主线"],["4B-0003-03",20111226,20111226,"昂热访汉高论四维时间收束器","2011-12-26","常规主线","现实主线"],["4B-0003-04",20111226,20111226,"双雄合璧击落无人机惊闻大刺杀","2011-12-26","常规主线","现实主线"],["4B-0003-05",20111226,20111226,"麦卡伦冰原诛心楚子航饮血昏迷","2011-12-26","常规主线","现实主线"],["4B-0003-06",20111226,20111226,"圣女病榻坦白克隆神血真相","2011-12-26","常规主线","现实主线"],["4B-0003-07",20111226,20111226,"楚子航深潜引怪出冰斩喷火蛇","2011-12-26","常规主线","现实主线"],["4B-0003-08",20111226,20111226,"被劫天谴轰城逼昂热押注北极","2011-12-26","常规主线","现实主线"]],"序":3},{"幕ID":"4B/02/04","名":"北极之墟篇·第四幕 四度暴血耶梦加得夺舍","短名":"北极之墟篇·四度暴血耶梦加得夺舍","篇":"北极之墟篇","篇号":2,"幕号":4,"幕题":"四度暴血耶梦加得夺舍","卷":"4B","起":20111226,"止":20111227,"起日":"2011-12-26","止日":"2011-12-27","事":[["4B-0003-09",20111226,20111226,"客机云端强投路明非出征","2011-12-26","常规主线","现实主线"],["4B-0003-11",20111226,20111226,"恺撒观校董会秘像启程赴北极","2011-12-26","常规主线","现实主线"],["4B-0004-01",20111226,20111226,"楚子航三度暴血觉醒风暴角屠蛇","2011-12-26","常规主线","现实主线"],["4B-0004-02",20111226,20111226,"楚子航勘破海底黑王","2011-12-26","常规主线","现实主线"],["4B-0004-03",20111227,20111227,"楚子航留字条独返魔船","2011-12-27","常规主线","现实主线"],["4B-0004-04",20111227,20111227,"楚子航四度暴血遭耶梦加得夺舍","2011-12-27","常规主线","现实主线"],["4B-0004-05",20111227,20111227,"娑婆世界笼罩巨舰撞冰赴血海","2011-12-27","常规主线","现实主线"]],"序":4},{"幕ID":"4B/02/05","名":"北极之墟篇·第五幕 八棺钓蛟唤醒赤鳞龙躯","短名":"北极之墟篇·八棺钓蛟唤醒赤鳞龙躯","篇":"北极之墟篇","篇号":2,"幕号":5,"幕题":"八棺钓蛟唤醒赤鳞龙躯","卷":"4B","起":20111227,"止":20111227,"起日":"2011-12-27","止日":"2011-12-27","事":[["4B-0004-06",20111227,20111227,"瑞吉蕾芙唤骨爪诛双姝释老圣女","2011-12-27","常规主线","现实主线"],["4B-0004-07",20111227,20111227,"楚子航困球场幻境叫破龙王","2011-12-27","常规主线","现实主线"],["4B-0004-08",20111227,20111227,"麦卡伦抛八棺钓蛟","2011-12-27","常规主线","现实主线"],["4B-0004-09",20111227,20111227,"瑞吉蕾芙血战甲板揭黑王女嗣身","2011-12-27","常规主线","现实主线"],["4B-0005-01",20111227,20111227,"地铁对决后耶梦加得觉醒龙躯","2011-12-27","常规主线","现实主线"],["4B-0005-02",20111227,20111227,"耶梦加得暴起弑兄遭时间拨回","2011-12-27","常规主线","现实主线"]],"序":5},{"幕ID":"4B/02/06","名":"北极之墟篇·第六幕 五千万吨氢弹重启世界","短名":"北极之墟篇·五千万吨氢弹重启世界","篇":"北极之墟篇","篇号":2,"幕号":6,"幕题":"五千万吨氢弹重启世界","卷":"4B","起":20111227,"止":20111227,"起日":"2011-12-27","止日":"2011-12-27","事":[["4B-0005-03",20111227,20111227,"老圣女燃命强推核燃料","2011-12-27","常规主线","现实主线"],["4B-0005-04",20111227,20111227,"血盟反噬败帝女坠入深海蛟腹","2011-12-27","常规主线","现实主线"],["4B-0005-05",20111227,20111227,"秋日小屋一吻托管亚成体龙躯","2011-12-27","常规主线","现实主线"],["4B-0005-06",20111227,20111227,"天空之王倾四大权能轰杀黑王胎","2011-12-27","常规主线","现实主线"],["4B-0005-07",20111227,20111227,"龙躯楚子航拔双骨刀决战奥丁","2011-12-27","常规主线","现实主线"],["4B-0005-08",20111227,20111227,"路明非迎灭世海啸饮香槟重启","2011-12-27","常规主线","现实主线"]],"序":6},{"幕ID":"4B/03/01","名":"世界坍缩之春篇·第一幕 人间蒸发的楚子航","短名":"世界坍缩之春篇·人间蒸发的楚子航","篇":"世界坍缩之春篇","篇号":3,"幕号":1,"幕题":"人间蒸发的楚子航","卷":"4B","起":20120225,"止":20120303,"起日":"2012-02-25","止日":"2012-03-03","事":[["4B-0005-09",20120225,20120225,"航班惊醒空降里约挂树赴旧宫","2012-02-25","常规主线","现实主线"],["4B-0005-10",20120225,20120225,"零号病人李嘉图夜宴敲打毒王","2012-02-25","常规主线","现实主线"],["4B-0006-01",20120225,20120225,"公猪尼奥化身青铜巨猿炸旧宫","2012-02-25","常规主线","现实主线"],["4B-0006-02",20120225,20120225,"路明非骑摩托飞顶救新生","2012-02-25","常规主线","现实主线"],["4B-0006-03",20120225,20120225,"公猪尼奥落败揭医学会自尽","2012-02-25","常规主线","现实主线"],["4B-0006-05",20120303,20120303,"路明非伤愈返校忆主席传位","2012-03-03","常规主线","现实主线"],["4B-0006-06",20120303,20120303,"预算会梦睹白棺","2012-03-03","常规主线","现实主线"],["4B-0006-07",20120303,20120303,"惊觉师兄蒸发路明非怒摔新会长","2012-03-03","常规主线","现实主线"],["4B-0006-08",20120303,20120303,"路明非拒洗脑释放君王威压","2012-03-03","常规主线","现实主线"]],"序":7},{"幕ID":"4B/03/02","名":"世界坍缩之春篇·第二幕 孤岛修道院酒窖劫婚","短名":"世界坍缩之春篇·孤岛修道院酒窖劫婚","篇":"世界坍缩之春篇","篇号":3,"幕号":2,"幕题":"孤岛修道院酒窖劫婚","卷":"4B","起":20120304,"止":20120311,"起日":"2012-03-04","止日":"2012-03-11","事":[["4B-0006-09",20120304,20120304,"普罗米修斯刑架苏醒迎黑衣来客","2012-03-04","常规主线","现实主线"],["4B-0007-08",20120304,20120304,"昂热禁闭室烹茶赠址放飞路明非","2012-03-04","常规主线","历史往事"],["4B-0007-01",20120310,20120310,"昂热游船会四元老提两会合并","2012-03-10","常规主线","现实主线"],["4B-0007-02",20120310,20120310,"昂热隧道遇刺留诏","2012-03-10","常规主线","现实主线"],["4B-0007-03",20120310,20120310,"芬格尔哈瓦那瞒账假意卖友","2012-03-10","常规主线","现实主线"],["4B-0007-05",20120311,20120311,"诺诺跳崖潜海电询路明非变故","2012-03-11","常规主线","现实主线"],["4B-0007-06",20120311,20120311,"浴缸暗战湿纱缠住师姐弟","2012-03-11","常规主线","现实主线"],["4B-0007-07",20120311,20120311,"酒窖侧写初二操场惊撞尸衣魔","2012-03-11","常规主线","现实主线"],["4B-0007-09",20120311,20120311,"芬格尔砸晕诺诺劫走","2012-03-11","常规主线","现实主线"]],"序":8},{"幕ID":"4B/03/03","名":"世界坍缩之春篇·第三幕 群青殿苏醒的长老","短名":"世界坍缩之春篇·群青殿苏醒的长老","篇":"世界坍缩之春篇","篇号":3,"幕号":3,"幕题":"群青殿苏醒的长老","卷":"4B","起":20120312,"止":20120312,"起日":"2012-03-12","止日":"2012-03-12","事":[["4B-0008-01",20120312,20120312,"恺撒米兰祭亡母获知新娘离岛","2012-03-12","常规主线","现实主线"],["4B-0008-02",20120312,20120312,"群青殿长老苏醒赐权卡予恺撒","2012-03-12","常规主线","现实主线"],["4B-0008-03",20120312,20120312,"全息铁证坐实弑师盗骨","2012-03-12","常规主线","现实主线"],["4B-0008-04",20120312,20120312,"罗马金库尊神夺骨弗罗斯特殉难","2012-03-12","常规主线","现实主线"],["4B-0008-05",20120312,20120312,"格杀令表决平局恺撒突断网","2012-03-12","常规主线","现实主线"],["4B-0008-06",20120312,20120312,"帕西断网进言劝恺撒压低通缉令","2012-03-12","常规主线","现实主线"]],"序":9},{"幕ID":"4B/03/04","名":"世界坍缩之春篇·第四幕 错位的五十周年校庆红榜","短名":"世界坍缩之春篇·错位的五十周年校庆红榜","篇":"世界坍缩之春篇","篇号":3,"幕号":4,"幕题":"错位的五十周年校庆红榜","卷":"4B","起":20120314,"止":20120314,"起日":"2012-03-14","止日":"2012-03-14","事":[["4B-0008-07",20120314,20120314,"华东高速激将留住准新娘","2012-03-14","常规主线","现实主线"],["4B-0008-08",20120314,20120314,"仕兰惊变浮夸城楼","2012-03-14","常规主线","现实主线"],["4B-0009-01",20120314,20120314,"校庆查红榜惊觉顶替师兄成一哥","2012-03-14","常规主线","现实主线"],["4B-0009-02",20120314,20120314,"校庆露台掷讲稿","2012-03-14","常规主线","现实主线"],["4B-0009-03",20120314,20120314,"谢师宴叔叔醉认诺诺刺痛路明非","2012-03-14","常规主线","现实主线"],["4B-0009-04",20120314,20120314,"天台斗牛推落魔鬼拒退休方案","2012-03-14","常规主线","现实主线"],["4B-0009-05",20120314,20120314,"夜出老宅路口遇诺诺","2012-03-14","常规主线","现实主线"],["4B-0009-06",20120314,20120314,"荒宅拼碎纸夜潜圣心院","2012-03-14","常规主线","现实主线"],["4B-0009-07",20120314,20120314,"雨夜医院台阶诺诺许下寻人诺","2012-03-14","常规主线","现实主线"]],"序":10},{"幕ID":"4B/04/01","名":"γ之春终极读档篇·第一幕 零号高速上的挡矛死局","短名":"γ之春终极读档篇·零号高速上的挡矛死局","篇":"γ之春终极读档篇","篇号":4,"幕号":1,"幕题":"零号高速上的挡矛死局","卷":"4B","起":20120315,"止":20120315,"起日":"2012-03-15","止日":"2012-03-15","事":[["4B-0009-08",20120315,20120315,"弃退路闯零号高速","2012-03-15","世界γ线_初入","世界γ线"],["4B-0010-01",20120315,20120315,"高架残车拔村雨直面奥丁","2012-03-15","世界γ线_初入","世界γ线"],["4B-0010-02",20120315,20120315,"血印加持三言灵逼奥丁狂猎单挑","2012-03-15","世界γ线_初入","世界γ线"],["4B-0010-03",20120315,20120315,"诺诺飞身撞开师弟替挡神矛","2012-03-15","世界γ线_初入","世界γ线"],["4B-0010-04",20120315,20120315,"声控迈巴赫炸车冲入奥丁死城","2012-03-15","世界γ线_初入","世界γ线"],["4B-0010-05",20120315,20120315,"坠彭罗斯死环获魔鬼回档","2012-03-15","世界γ线_初入","世界γ线"]],"序":11},{"幕ID":"4B/04/02","名":"γ之春终极读档篇·第二幕 天台道破三条世界线","短名":"γ之春终极读档篇·天台道破三条世界线","篇":"γ之春终极读档篇","篇号":4,"幕号":2,"幕题":"天台道破三条世界线","卷":"4B","起":20120316,"止":20120316,"起日":"2012-03-16","止日":"2012-03-16","事":[["4B-0010-06",20120316,20120316,"路鸣泽封口跨线死劫","2012-03-16","世界γ线_初入","世界γ线"],["4B-0010-07",20120316,20120316,"路鸣泽天台揭秘三世界线死劫","2012-03-16","世界γ线_初入","世界γ线"],["4B-0010-08",20120316,20120316,"七星塘夜酌揭十五岁鹿芒陨落谜","2012-03-16","世界γ线_初入","世界γ线"],["4B-0011-01",20120316,20120316,"七星塘沙堤论鲁伯特之泪","2012-03-16","世界γ线_初入","世界γ线"],["4B-0011-02",20120316,20120316,"路鸣泽沙堤造铁骑阻击跨海神国","2012-03-16","世界γ线_初入","世界γ线"],["4B-0011-03",20120316,20120316,"躲玻璃书馆痛睹魔鬼戟战沉海","2012-03-16","世界γ线_初入","世界γ线"],["4B-0011-04",20120316,20120316,"路鸣泽染血砸巨镜","2012-03-16","世界γ线_初入","世界γ线"],["4B-0011-05",20120316,20120316,"普罗米修斯阁楼恺撒携酒问真相","2012-03-16","世界γ线_初入","世界γ线"]],"序":12},{"幕ID":"4B/04/03","名":"γ之春终极读档篇·第三幕 精神病院里的双半脑博弈","短名":"γ之春终极读档篇·精神病院里的双半脑博弈","篇":"γ之春终极读档篇","篇号":4,"幕号":3,"幕题":"精神病院里的双半脑博弈","卷":"4B","起":20120317,"止":20120323,"起日":"2012-03-17","止日":"2012-03-23","事":[["4B-0011-06",20120317,20120317,"查出双半脑独立穿拘束衣留院","2012-03-17","世界γ线_初入","世界γ线"],["4B-0011-07",20120317,20120317,"魔鬼探病房论死神助入梦破局","2012-03-17","世界γ线_初入","世界γ线"],["4B-0011-08",20120317,20120317,"芬格尔激诺诺冒雨追查","2012-03-17","世界γ线_初入","世界γ线"],["4B-0011-09",20120322,20120322,"诺诺持铂金名片访废厂查楚天骄","2012-03-22","世界γ线_初入","世界γ线"],["4B-0012-01",20120322,20120322,"诺诺侧写坠水刑梦遇地陷脱险","2012-03-22","世界γ线_初入","世界γ线"],["4B-0012-05",20120323,20120323,"新闻重播惊见奥丁斩机封城","2012-03-23","世界γ线_初入","世界γ线"]],"序":13},{"幕ID":"4B/04/04","名":"γ之春终极读档篇·第四幕 狐狸酒吧的校服夜宴","短名":"γ之春终极读档篇·狐狸酒吧的校服夜宴","篇":"γ之春终极读档篇","篇号":4,"幕号":4,"幕题":"狐狸酒吧的校服夜宴","卷":"4B","起":20120401,"止":20120402,"起日":"2012-04-01","止日":"2012-04-02","事":[["4B-0012-06",20120401,20120401,"邵一峰携酒探底恺撒","2012-04-01","世界γ线_初入","世界γ线"],["4B-0012-08",20120401,20120401,"邵公子曲解傻猴","2012-04-01","世界γ线_初入","世界γ线"],["4B-0012-09",20120401,20120401,"闻傻猴表白诺诺逃入火锅店自责","2012-04-01","世界γ线_初入","世界γ线"],["4B-0012-10",20120401,20120401,"十七亿清债急调酒德麻衣入局","2012-04-01","世界γ线_初入","世界γ线"],["4B-0012-11",20120402,20120402,"三姝闹院摆校服宴","2012-04-02","世界γ线_初入","世界γ线"],["4B-0012-12",20120402,20120402,"押名表骑三轮上高架夜闯寰亚厂","2012-04-02","世界γ线_初入","世界γ线"],["4B-0013-01",20120402,20120402,"密室取军火别楚天骄全息残影","2012-04-02","世界γ线_初入","世界γ线"],["4B-0013-02",20120402,20120402,"诺诺夜店暗窥误会师弟心冷","2012-04-02","世界γ线_初入","世界γ线"],["4B-0013-03",20120402,20120402,"电话亭两秒掐线逼恺撒拔枪驰援","2012-04-02","世界γ线_初入","世界γ线"],["4B-0013-04",20120402,20120402,"阿巴斯借证赴华助友","2012-04-02","世界γ线_初入","世界γ线"],["4B-0013-05",20120402,20120402,"凉亭雨别苏晓樯返院求睡针","2012-04-02","世界γ线_初入","世界γ线"]],"序":14},{"幕ID":"4B/04/05","名":"γ之春终极读档篇·第五幕 γ之春百零八轮速通","短名":"γ之春终极读档篇·γ之春百零八轮速通","篇":"γ之春终极读档篇","篇号":4,"幕号":5,"幕题":"γ之春百零八轮速通","卷":"4B","起":20120315,"止":20120315,"起日":"2012-03-15","止日":"2012-03-15","事":[["4B-0011-10",20120315,20120315,"γ之春首败回病房装疯骗睡针","2012-03-15","读档循环_1","读档循环"],["4B-0011-11",20120315,20120315,"四十六轮鏖战诉水帘洞羁绊","2012-03-15","读档循环_1","读档循环"],["4B-0012-02",20120315,20120315,"讹来火箭筒破围屡炸膛","2012-03-15","读档循环_1","读档循环"],["4B-0012-03",20120315,20120315,"九十五轮摸暗桩掉钉弃局","2012-03-15","读档循环_1","读档循环"],["4B-0012-04",20120315,20120315,"时钟塔诀别彻悟百轮生死兄弟","2012-03-15","读档循环_1","读档循环"],["4B-0013-07",20120315,20120315,"百零八轮斩双狼五分钟速通","2012-03-15","读档循环_1","读档循环"],["4B-0013-08",20120315,20120315,"终轮探密室背红线","2012-03-15","读档循环_1","读档循环"],["4B-0013-09",20120315,20120315,"河畔煎鹅肝认百零八号师姐共战","2012-03-15","读档循环_1","读档循环"]],"序":15},{"幕ID":"4B/04/06","名":"γ之春终极读档篇·第六幕 骑三蹦子破镜斩假神","短名":"γ之春终极读档篇·骑三蹦子破镜斩假神","篇":"γ之春终极读档篇","篇号":4,"幕号":6,"幕题":"骑三蹦子破镜斩假神","卷":"4B","起":20120403,"止":20120403,"起日":"2012-04-03","止日":"2012-04-03","事":[["4B-0013-10",20120403,20120403,"西装三蹦子单骑破镜闯神国","2012-04-03","循环后主线","世界γ线"],["4B-0013-11",20120403,20120403,"引爆百升汽油独屠英灵潮","2012-04-03","循环后主线","世界γ线"],["4B-0014-01",20120403,20120403,"芬格尔驾比亚迪撞飞骨刃救场","2012-04-03","循环后主线","世界γ线"],["4B-0014-02",20120403,20120403,"芬格尔与路明非驾装甲车冲奥丁","2012-04-03","循环后主线","世界γ线"],["4B-0014-03",20120403,20120403,"村雨破壁斩死侍替身","2012-04-03","循环后主线","世界γ线"],["4B-0014-04",20120403,20120403,"黑雪锁医院诺诺拔枪护苏小妍","2012-04-03","循环后主线","世界γ线"]],"序":16},{"幕ID":"4B/04/07","名":"γ之春终极读档篇·第七幕 王从天降斩断高架桥","短名":"γ之春终极读档篇·王从天降斩断高架桥","篇":"γ之春终极读档篇","篇号":4,"幕号":7,"幕题":"王从天降斩断高架桥","卷":"4B","起":20120403,"止":20120403,"起日":"2012-04-03","止日":"2012-04-03","事":[["4B-0014-05",20120403,20120403,"藏苏小妍入铅室诱奥丁","2012-04-03","循环后主线","世界γ线"],["4B-0014-06",20120403,20120403,"魔鬼耗尽概念硬挡必死矛","2012-04-03","循环后主线","世界γ线"],["4B-0014-07",20120403,20120403,"路明非受矛穿心抹道标","2012-04-03","循环后主线","世界γ线"],["4B-0014-08",20120403,20120403,"献尽残命黑翼君王终极合体","2012-04-03","循环后主线","世界γ线"],["4B-0014-09",20120403,20120403,"黑鳞神魔碎马心获诺诺相认","2012-04-03","循环后主线","世界γ线"],["4B-0014-10",20120403,20120403,"芬格尔挥黑焰村雨断高架","2012-04-03","循环后主线","世界γ线"]],"序":17}]}]};
/* 龙族剧情窗口 · 酒馆助手宿主脚本（03 龙族剧情窗口 · ADR-0010）
 * 构建窗口.cjs 在本段前注入：
 *   ACT_INDEX       七卷 29 篇 131 幕静态索引
 *   LZWindowRules   窗口/规则.js
 * 职责：
 *   1. 在 AI 生成前（GENERATION_STARTED，最长 8s 等待，跳过 quiet/dryRun，regenerate/swipe 自动 skipTail）与生成后/切聊天/MVU 更新后，
 *      串行队列自动调度主世界书 `龙族Prime`（及附加世界书中的核心/金手指条目）；
 *   2. 严格执行卷三双正典分支防火墙（共享分支下绝不跨开 4A/4B）与所在地地区条目临时蓝灯晋升；
 *   3. 避让主窗口 `W.__LZ_BOOK_BUSY__` 互斥锁，并提供脚本按钮「剧情窗口」悬浮控制面板（支持自动开关、窗口大小 0..4、手动锁幕/解锁、世界书一键安装/更新联动）。
 */
(function () {
  'use strict';

  const NAME = '龙族剧情窗口';
  const GLOBAL = '__LZ_WINDOW__';
  const BOOK_BUSY = '__LZ_BOOK_BUSY__';
  const BUTTON = '剧情窗口';
  const OPENING_KEY = '龙族开局记录';
  const KEY_AUTO = '自动剧情窗口';
  const KEY_N = '剧情窗口后几幕';
  const KEY_HINT = '窗口移动时提示';
  const START_WAIT = 8000;
  const SKIP_TAIL = new Set(['regenerate', 'swipe']);

  const W = (() => {
    try {
      if (window.parent && window.parent !== window && window.parent.document) return window.parent;
    } catch (_) {}
    return window;
  })();
  const D = W.document;
  const R = window.LZWindowRules || W.LZWindowRules;

  try {
    if (W[GLOBAL] && typeof W[GLOBAL].destroy === 'function') W[GLOBAL].destroy();
  } catch (_) {}

  const api = (name) => {
    if (typeof window[name] === 'function') return window[name].bind(window);
    if (typeof W[name] === 'function') return W[name].bind(W);
    try {
      const f = W.TavernHelper && W.TavernHelper[name];
      if (typeof f === 'function') return f.bind(W.TavernHelper);
    } catch (_) {}
    return null;
  };
  const need = (name) => {
    const f = api(name);
    if (!f) throw new Error(`酒馆助手缺少接口 ${name}，请确认已启用酒馆助手 4.8+`);
    return f;
  };
  const ctx = () => {
    try {
      return W.SillyTavern && W.SillyTavern.getContext ? W.SillyTavern.getContext() : null;
    } catch (_) {
      return null;
    }
  };
  const chat = () => {
    const c = ctx();
    return c && Array.isArray(c.chat) ? c.chat : [];
  };

  const EVENTS = {
    GENERATION_STARTED: 'generation_started',
    GENERATION_ENDED: 'generation_ended',
    GENERATION_STOPPED: 'generation_stopped',
    MESSAGE_RECEIVED: 'message_received',
    MESSAGE_SWIPED: 'message_swiped',
    MESSAGE_EDITED: 'message_edited',
    MESSAGE_UPDATED: 'message_updated',
    MESSAGE_DELETED: 'message_deleted',
    MESSAGE_SENT: 'message_sent',
    CHAT_CHANGED: 'chat_id_changed',
  };

  const stops = [];
  function listen(name, fn) {
    const eventOn = api('eventOn');
    if (!eventOn || !name) return;
    try {
      const r = eventOn(name, fn);
      stops.push(typeof r === 'function' ? r : r && typeof r.stop === 'function' ? () => r.stop() : () => {});
    } catch (_) {}
  }
  const on = (key, fn) => listen((window.tavern_events || W.tavern_events || {})[key] || EVENTS[key], fn);

  function notify(text, level = 'info') {
    (level === 'warning' ? console.warn : console.info)(`[${NAME}]`, text);
    try {
      if (W.toastr && W.toastr[level]) W.toastr[level](text, NAME, { timeOut: level === 'warning' ? 6500 : 3200 });
    } catch (_) {}
  }

  function settings() {
    let v = {};
    try {
      const gv = api('getVariables');
      v = (gv && gv({ type: 'script' })) || {};
    } catch (_) {
      v = {};
    }
    const off = (x) => x === false || x === 0 || /^(false|0|off|no|关|否|不)$/iu.test(String(x == null ? '' : x).trim());
    const n = Math.round(Number(v[KEY_N]));
    return {
      auto: !off(v[KEY_AUTO]),
      n: v[KEY_N] !== '' && v[KEY_N] != null && Number.isFinite(n) ? Math.min(R.WINDOW_MAX, Math.max(0, n)) : R.WINDOW_MAX,
      hint: v[KEY_HINT] != null && !off(v[KEY_HINT]),
    };
  }

  async function saveSettings(patch) {
    const ins = api('insertOrAssignVariables');
    if (ins) await ins(patch, { type: 'script' });
  }

  const DRAGON_BOOK_RE = /^龙族Prime(?:\s*[(（_\-·vV\d].*)?$/u;
  const isDragonBookName = (n) => {
    const s = String(n || '').trim();
    return s === '龙族Prime' || DRAGON_BOOK_RE.test(s);
  };

  function primaryBook() {
    try {
      const f = api('getCharWorldbookNames');
      const r = (f && f('current')) || {};
      const p = r.primary || null;
      const add = Array.isArray(r.additional) ? r.additional : [];
      const g = api('getWorldbookNames');
      const names = g ? g() : null;
      const gg = api('getGlobalWorldbookNames');
      const globals = gg ? gg() || [] : [];
      const exists = (n) => !!n && (!Array.isArray(names) || names.includes(n));
      if (p && exists(p)) return p;
      const addHit = add.find((n) => isDragonBookName(n) && exists(n));
      if (addHit) return addHit;
      const globHit = globals.find((n) => isDragonBookName(n) && exists(n));
      if (globHit) return globHit;
      if (Array.isArray(names) && (!p || isDragonBookName(p))) {
        const renamedHit = names.includes('龙族Prime') ? '龙族Prime' : names.find((n) => isDragonBookName(n));
        if (renamedHit) return renamedHit;
      }
      return null;
    } catch (_) {
      return null;
    }
  }

  function boundPrimaryName() {
    try {
      const resolved = primaryBook();
      if (resolved) return resolved;
      const f = api('getCharWorldbookNames');
      const r = f && f('current');
      return (r && r.primary) || '龙族Prime';
    } catch (_) {
      return '龙族Prime';
    }
  }

  function extraBooks() {
    try {
      const f = api('getCharWorldbookNames');
      const r = f && f('current');
      const pri = primaryBook() || (r && r.primary) || '';
      const add = r && Array.isArray(r.additional) ? r.additional : [];
      return [...new Set(add.map((x) => String(x || '').trim()).filter((x) => x && x !== pri))];
    } catch (_) {
      return [];
    }
  }

  function statAt(id) {
    try {
      const M = window.Mvu || W.Mvu;
      const v = M && typeof M.getMvuData === 'function'
        ? M.getMvuData({ type: 'message', message_id: id })
        : need('getVariables')({ type: 'message', message_id: id });
      const s = v && v.stat_data;
      return s && typeof s === 'object' && s.时空 ? s : null;
    } catch (_) {
      return null;
    }
  }

  function latest(skipTail) {
    const c = chat();
    let end = c.length - 1;
    if (skipTail && end > 0 && c[end] && !c[end].is_user) end -= 1;
    let stat = null;
    let story = '';
    for (let i = end; i >= 0; i -= 1) {
      stat = statAt(i);
      if (stat) break;
    }
    for (let i = end; i >= 0; i -= 1) {
      if (c[i] && !c[i].is_user && !c[i].is_system) {
        story = String(c[i].mes || '');
        break;
      }
    }
    return { stat, story };
  }

  function openingRecord() {
    try {
      const gv = api('getVariables');
      const v = gv && gv({ type: 'chat' });
      const r = v && v[OPENING_KEY];
      return r && typeof r === 'object' ? r : null;
    } catch (_) {
      return null;
    }
  }

  const allActNameSet = new Set(R.allActs(ACT_INDEX).map((a) => a.名));
  const allIdxNameSet = new Set(Object.values(R.INDEX_ENTRY));

  const status = {
    book: null,
    plan: null,
    wp: null,
    open: [],
    people: null,
    world: null,
    core: null,
    gf: null,
    note: '',
    busy: false,
  };

  let generating = false;
  let destroyed = false;
  let chain = Promise.resolve();
  let lastAnchor = null;

  const run = (task) => {
    const next = chain
      .then(() => (destroyed ? undefined : task()))
      .catch((e) => {
        console.warn(`[${NAME}]`, e);
        status.note = `同步出错：${(e && e.message) || e}`;
        return undefined;
      });
    chain = next;
    return next;
  };

  async function flushChatSave() {
    try {
      const c = W.SillyTavern && typeof W.SillyTavern.getContext === 'function' ? W.SillyTavern.getContext() : null;
      if (!c) return;
      if (typeof c.saveMetadata === 'function') await c.saveMetadata();
      else if (typeof c.saveMetadataDebounced === 'function') c.saveMetadataDebounced();
      if (typeof c.saveChat === 'function') await c.saveChat();
      else if (typeof c.saveChatConditional === 'function') await c.saveChatConditional();
      else if (typeof c.saveChatDebounced === 'function') c.saveChatDebounced();
    } catch (_) {}
  }

  async function healClobberedZeroIfNeeded() {
    if (generating) return false;
    const rec = openingRecord();
    if (!rec) return false;
    const wantCard =
      rec.开局卡号 || (typeof rec.事件 === 'string' && (rec.事件.match(/【([^】]+)】/) || [])[1]) || '';
    if (!wantCard || wantCard === '1-0001-01') return false;
    const M = window.Mvu || W.Mvu;
    let zeroWrap = null;
    try {
      zeroWrap =
        M && typeof M.getMvuData === 'function'
          ? M.getMvuData({ type: 'message', message_id: 0 })
          : api('getVariables')?.({ type: 'message', message_id: 0 });
    } catch (_) {}
    const s0 = zeroWrap && zeroWrap.stat_data;
    if (!s0 || !s0.时空 || !s0.原作指导) return false;
    const isClobbered =
      !s0.原作指导.开局卡号 &&
      String(s0.时空.当前卷 || '1') === '1' &&
      (!s0.原作指导.游标 || s0.原作指导.游标 === '1-0001-01');
    if (!isClobbered) return false;
    try {
      let restored = rec.开局快照 && rec.开局快照.时空 ? JSON.parse(JSON.stringify(rec.开局快照)) : null;
      const actHit = R.findActByCard ? R.findActByCard(ACT_INDEX, wantCard) : null;
      const wantVol = rec.当前卷 || (actHit && actHit.卷) || wantCard.split('-')[0] || '1';
      const wantBranch =
        rec.正典分支 || (wantVol.endsWith('A') ? '旧版线' : wantVol === '4B' ? '重启线' : '共享');
      const cleanDate = (typeof rec.日期 === 'string' && rec.日期.split('（')[0].trim()) || s0.时空.日期;
      if (!restored) {
        restored = JSON.parse(JSON.stringify(s0));
        restored.时空.当前卷 = wantVol;
        restored.时空.正典分支 = wantBranch;
        if (cleanDate) restored.时空.日期 = cleanDate;
        if (rec.地点) restored.时空.地点 = rec.地点;
        restored.原作指导.开局卡号 = wantCard;
        restored.原作指导.游标 = wantCard;
        restored.原作指导.已完结 = false;
        if (W.DragonVariables && W.DragonVariables.Schema && typeof W.DragonVariables.Schema.parse === 'function') {
          restored = W.DragonVariables.Schema.parse(restored);
        }
      }
      const nextWrap = Object.assign({}, JSON.parse(JSON.stringify(zeroWrap)), { stat_data: restored });
      await writeFloorWrapper(0, nextWrap);
      await flushChatSave();
      return true;
    } catch (_) {
      return false;
    }
  }

  async function inspect(skipTail) {
    await healClobberedZeroIfNeeded();
    status.book = primaryBook();
    const { stat, story } = latest(skipTail);
    status.plan = R.planWindow(ACT_INDEX, stat, story, settings().n);
    const vol = R.effectiveVol(stat, status.plan);
    const branchName = R.normBranch(vol, (stat && stat.时空 && stat.时空.正典分支) || (status.plan && status.plan.分支));
    if (!status.book) {
      status.wp = null;
      status.open = [];
      status.people = null;
      status.world = null;
      status.core = null;
      status.gf = null;
      return null;
    }
    const entries = await need('getWorldbook')(status.book);
    status.wp = status.plan ? R.windowPlan(ACT_INDEX, entries, status.plan) : null;
    status.people = vol ? { 卷: vol, ...R.personPlan(entries, vol, branchName) } : null;
    const place = R.extractPlaceContext(stat);
    status.world = vol ? { 卷: vol, 分支: branchName, 地点: place, ...R.worldPlan(entries, vol, branchName, place) } : null;
    const rec = openingRecord();
    const core = R.chatCore(rec, stat);
    const gf = R.chatGf(rec, stat);
    status.core = { 核心: core, ...R.corePlan(entries, core) };
    status.gf = { 金手指: gf, ...R.gfPlan(entries, gf) };
    status.open = entries
      .filter((e) => e.enabled && (allActNameSet.has(e.name) || allIdxNameSet.has(e.name)))
      .map((e) => e.name);
    return entries;
  }

  async function sync({ skipTail = false, force = false } = {}) {
    if (W[BOOK_BUSY]) return { reason: 'bookBusy' };
    const s = settings();
    const entries = await inspect(skipTail);
    if (!entries) return { reason: 'book' };

    const alwaysChanges = []
      .concat(status.people ? status.people.改动 : [])
      .concat(status.world ? status.world.改动 : [])
      .concat(status.core ? status.core.改动 : [])
      .concat(status.gf ? status.gf.改动 : []);
    const windowOn = (s.auto || force) && !!status.plan;
    const changes = alwaysChanges.concat(windowOn && status.wp ? status.wp.改动 : []);

    let extraChanged = 0;
    const rec = openingRecord();
    const wantCore = status.core ? status.core.核心 : R.chatCore(rec, null);
    const wantGf = status.gf ? status.gf.金手指 : R.chatGf(rec, null);
    const updBook = api('updateWorldbookWith');
    const repBook = api('replaceWorldbook');

    for (const eb of extraBooks()) {
      let eList = null;
      try {
        eList = await need('getWorldbook')(eb);
      } catch (_) {
        eList = null;
      }
      if (!Array.isArray(eList) || !eList.length) continue;
      const eDiff = [...R.corePlan(eList, wantCore).改动, ...R.gfPlan(eList, wantGf).改动];
      if (!eDiff.length) continue;
      if (updBook) {
        await updBook(eb, (list) => R.applyEntryChanges(list, eDiff), { render: 'debounced' });
      } else if (repBook) {
        await repBook(eb, R.applyEntryChanges(eList, eDiff));
      }
      extraChanged += eDiff.length;
    }

    if (!changes.length && !extraChanged) {
      return !s.auto && !force ? { reason: 'off' } : !status.plan ? { reason: 'unknown' } : { changed: 0 };
    }

    if (changes.length) {
      if (updBook) {
        await updBook(status.book, (list) => R.applyEntryChanges(list, changes), { render: 'debounced' });
      } else if (repBook) {
        await repBook(status.book, R.applyEntryChanges(entries, changes));
      }
      status.open = R.applyEntryChanges(entries, changes)
        .filter((e) => e.enabled && (allActNameSet.has(e.name) || allIdxNameSet.has(e.name)))
        .map((e) => e.name);
    }

    if (status.people) status.people = { ...status.people, 改动: [] };
    if (status.world) status.world = { ...status.world, 改动: [] };
    if (status.core) status.core = { ...status.core, 改动: [] };
    if (status.gf) status.gf = { ...status.gf, 改动: [] };

    const totalChanged = changes.length + extraChanged;
    if (!windowOn) return { changed: totalChanged, peopleOnly: true };
    if (status.wp) status.wp = { ...status.wp, 改动: [] };
    const anchor = status.plan.锚点.名;
    if (s.hint && anchor !== lastAnchor) {
      notify(`从「${anchor}」起开启 ${status.plan.幕.length} 幕`);
    }
    lastAnchor = anchor;
    return { changed: totalChanged };
  }

  function noteOf(r) {
    if (!r) return status.note;
    if (r.reason === 'off') return '自动切幕已关：幕条目保持不变（人设、世界观、核心与金手指仍自动跟随）。';
    if (r.peopleOnly) return `自动切幕已关；已同步 ${r.changed} 条人设/世界观/扩展条目开关。`;
    if (r.reason === 'book') return `未检测到主世界书「${boundPrimaryName()}」：可在面板点击一键下载安装或开启远程同步。`;
    if (r.reason === 'bookBusy') return '世界书正在安装或热更新，本轮自动跳过避免写入冲突。';
    if (r.reason === 'unknown') return '尚未识别出当前幕锚点，世界书保持原状。';
    return r.changed ? `已更新 ${r.changed} 个世界书条目开关。` : '当前窗口与世界书一致，无需改动。';
  }

  // ───────── 悬浮控制面板（Top Layer + 视口自校准防移动端飞顶裁切） ─────────
  const CSS = `
#lzw-layer{position:fixed;inset:auto;top:var(--lzw-vvt,0px);left:var(--lzw-vvl,0px);width:var(--lzw-vvw,100vw);height:var(--lzw-vvh,100dvh);max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;overflow:visible;z-index:2147483641;pointer-events:none}
#lzw-layer[hidden]{display:none !important}
#lzw-panel{pointer-events:auto;--bg:#11141B;--bg2:#181D27;--ink:#EDE9DF;--ink2:#AEB4C2;--ink3:#778093;--line:#2A3140;--line2:#465168;--acc:#D4A857;--acc-ink:#10131A;--warn:#E06C53;
  position:absolute;z-index:1;right:max(12px,env(safe-area-inset-right));bottom:max(82px,calc(env(safe-area-inset-bottom) + 82px));width:min(392px,calc(100vw - 24px));max-height:min(640px,calc(var(--lzw-vvh,100dvh) - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px) - 96px));
  display:flex;flex-direction:column;background:var(--bg);color:var(--ink);border:1px solid var(--line2);border-radius:10px;box-shadow:0 20px 54px rgba(0,0,0,.5);font:13.5px/1.55 "PingFang SC","Microsoft YaHei",system-ui,sans-serif;overflow:hidden}
#lzw-panel[data-polarity="light"]{--bg:#F5F2EA;--bg2:#ECE7DA;--ink:#1D1B18;--ink2:#555046;--ink3:#857E71;--line:#D6CEBC;--line2:#9E927C;--acc:#8F2D38;--acc-ink:#FAF7F0;--warn:#B8473C;box-shadow:0 16px 44px rgba(30,24,14,.22)}
#lzw-panel *{box-sizing:border-box}
#lzw-panel header{display:flex;align-items:center;gap:10px;padding:10px 8px 10px 15px;border-bottom:1px solid var(--line)}
#lzw-panel header b{flex:1;font-size:14.5px;letter-spacing:.14em}
#lzw-panel button,#lzw-panel select{font:inherit;color:inherit}
#lzw-panel button{cursor:pointer}
#lzw-panel .x{width:36px;height:36px;background:none;border:0;color:var(--ink2);font-size:20px;line-height:1}
#lzw-panel .x:hover{color:var(--ink)}
#lzw-panel .body{overflow-y:auto;padding:12px 15px 14px;overscroll-behavior:contain}
#lzw-panel .row{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:40px}
#lzw-panel .lbl{color:var(--ink2);font-size:13px}
#lzw-panel .tg{display:inline-flex;align-items:center;gap:8px;min-height:36px;background:none;border:0;padding:0;color:var(--ink2)}
#lzw-panel .tg i{position:relative;width:36px;height:18px;border:1px solid var(--line2);border-radius:99px}
#lzw-panel .tg i::after{content:"";position:absolute;top:3px;left:3px;width:10px;height:10px;border-radius:50%;background:var(--ink3);transition:left .2s}
#lzw-panel .tg[aria-pressed="true"]{color:var(--ink)}
#lzw-panel .tg[aria-pressed="true"] i{border-color:var(--acc)}
#lzw-panel .tg[aria-pressed="true"] i::after{left:21px;background:var(--acc)}
#lzw-panel .seg{display:inline-flex;border:1px solid var(--line2);border-radius:6px;overflow:hidden}
#lzw-panel .seg button{min-width:36px;min-height:32px;background:none;border:0;border-left:1px solid var(--line2);color:var(--ink2)}
#lzw-panel .seg button:first-child{border-left:0}
#lzw-panel .seg button[aria-pressed="true"]{background:var(--acc);color:var(--acc-ink);font-weight:600}
#lzw-panel h6{margin:13px 0 6px;font-size:11.5px;font-weight:700;letter-spacing:.18em;color:var(--ink3)}
#lzw-panel ol,#lzw-panel ul{margin:0;padding:0;list-style:none}
#lzw-panel li{position:relative;padding:3px 0 3px 20px;font-size:13px;color:var(--ink2)}
#lzw-panel ol{counter-reset:w}
#lzw-panel ol li::before{counter-increment:w;content:counter(w);position:absolute;left:0;width:14px;text-align:right;font:11px/1.85 ui-monospace,Consolas,monospace;color:var(--ink3)}
#lzw-panel li.me{color:var(--acc);font-weight:600}
#lzw-panel li.miss{color:var(--warn)}
#lzw-panel .src{font-size:12.5px;color:var(--ink2);line-height:1.5}
#lzw-panel .pin-box{margin:8px 0 4px;padding:9px 10px;background:var(--bg2);border:1px solid var(--line);border-radius:8px;display:grid;gap:7px}
#lzw-panel .pin-box select{width:100%;min-height:32px;padding:4px 8px;background:var(--bg);color:var(--ink);border:1px solid var(--line2);border-radius:6px;font-size:12.5px}
#lzw-panel .pin-acts{display:flex;gap:6px;flex-wrap:wrap}
#lzw-panel .pin-btn{flex:1;min-height:32px;padding:4px 10px;border:1px solid var(--acc);border-radius:6px;background:var(--acc);color:var(--acc-ink);font-weight:600;font-size:12.5px}
#lzw-panel .pin-btn.sub{background:none;color:var(--ink2);border-color:var(--line2);font-weight:400}
#lzw-panel .pin-btn[disabled]{opacity:.45;cursor:default}
#lzw-panel .note{margin:10px 0 0;padding:8px 10px;border-left:2.5px solid var(--acc);background:var(--bg2);border-radius:0 6px 6px 0;font-size:12.5px;color:var(--ink2)}
#lzw-panel .note:empty{display:none}
#lzw-panel footer{padding:10px 15px calc(10px + env(safe-area-inset-bottom));border-top:1px solid var(--line)}
#lzw-panel .go{width:100%;min-height:40px;border:0;border-radius:7px;background:var(--acc);color:var(--acc-ink);font-weight:700;letter-spacing:.12em}
#lzw-panel .go[disabled]{opacity:.5;cursor:default}
@media (max-width:520px){#lzw-panel{left:12px;right:12px;width:auto;bottom:max(12px,env(safe-area-inset-bottom));max-height:calc(var(--lzw-vvh,100dvh) - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px) - 24px)}}
`.trim();

  let layer = null;
  let panel = null;
  let styleNode = null;
  let pickVol = '';
  let pickActId = '';
  let pickSyncDate = false;

  function el(tag, attrs, ...kids) {
    const n = D.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'text') n.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : String(v));
    }
    for (const c of kids.flat()) {
      if (c != null && c !== false) n.append(typeof c === 'string' ? D.createTextNode(c) : c);
    }
    return n;
  }

  function detectPolarity() {
    try {
      const barRoot = D.getElementById('lz-root');
      if (barRoot && barRoot.dataset.polarity === 'light') return 'light';
    } catch (_) {}
    return 'dark';
  }

  function latestFloorWrapper() {
    const c = chat();
    const M = window.Mvu || W.Mvu;
    for (let i = c.length - 1; i >= 0; i -= 1) {
      try {
        const v = M && typeof M.getMvuData === 'function'
          ? M.getMvuData({ type: 'message', message_id: i })
          : need('getVariables')({ type: 'message', message_id: i });
        if (v && v.stat_data && typeof v.stat_data === 'object' && v.stat_data.时空) {
          return { floor: i, wrapper: JSON.parse(JSON.stringify(v)) };
        }
      } catch (_) {}
    }
    return null;
  }

  async function writeFloorWrapper(floor, wrapper) {
    const M = window.Mvu || W.Mvu;
    if (M && typeof M.replaceMvuData === 'function') {
      await M.replaceMvuData(wrapper, { type: 'message', message_id: floor });
      return;
    }
    const rep = api('replaceVariables');
    if (rep) await rep(wrapper, { type: 'message', message_id: floor });
  }

  async function manualSwitchAct(targetActId, syncDate) {
    if (generating || status.busy) {
      status.note = 'AI 生成或同步进行中，请稍后再换幕。';
      return;
    }
    const hit = latestFloorWrapper();
    if (!hit) {
      status.note = '当前聊天尚未初始化楼层变量，无法手动锁幕。';
      return;
    }
    const before = JSON.parse(JSON.stringify(hit.wrapper.stat_data));
    const draft = JSON.parse(JSON.stringify(before));
    draft.原作指导 = draft.原作指导 && typeof draft.原作指导 === 'object' ? draft.原作指导 : {};
    draft.时空 = draft.时空 && typeof draft.时空 === 'object' ? draft.时空 : {};

    let needBranchRewrite = false;
    if (!targetActId) {
      draft.原作指导.手动锁幕 = '';
      const curCard = draft.原作指导.游标 || '';
      const curVol = curCard.includes('-') ? curCard.split('-')[0] : '';
      if (curVol && R.VOLUMES.includes(curVol)) {
        draft.时空.当前卷 = curVol;
      }
    } else {
      const actObj = R.findAct(ACT_INDEX, targetActId);
      if (!actObj) {
        status.note = '未找到所选幕条目。';
        return;
      }
      draft.原作指导.手动锁幕 = actObj.幕ID;
      draft.时空.当前卷 = actObj.卷;
      const targetBranch = actObj.卷.endsWith('A') ? '旧版线' : actObj.卷 === '4B' ? '重启线' : '共享';
      if (targetBranch !== '共享' && draft.时空.正典分支 !== targetBranch) {
        if (draft.时空.正典分支 && draft.时空.正典分支 !== '共享') needBranchRewrite = true;
        draft.时空.正典分支 = targetBranch;
      }
      if (syncDate && actObj.起日) {
        draft.时空.日期 = actObj.起日;
      }
    }

    let finalStat = draft;
    if (W.DragonVariables) {
      try {
        if (needBranchRewrite && typeof W.DragonVariables.改写历史 === 'function') {
          finalStat = W.DragonVariables.改写历史(before, draft, `剧情窗口手动跨分支锁幕至 ${targetActId}`);
        } else if (typeof W.DragonVariables.修档 === 'function') {
          finalStat = W.DragonVariables.修档(before, draft);
        }
      } catch (_) {
        finalStat = draft;
      }
    }
    hit.wrapper.stat_data = finalStat;
    await writeFloorWrapper(hit.floor, hit.wrapper);
    await flushChatSave();
    try {
      if (W.LZBar && typeof W.LZBar.refresh === 'function') W.LZBar.refresh();
    } catch (_) {}
    const syncRes = await sync({ force: true });
    status.note = !targetActId
      ? `已解除手动锁幕，恢复按游标推进。${noteOf(syncRes)}`
      : `已手动锁幕至「${targetActId}」（第 ${finalStat?.时空?.当前卷 || ''} 卷）。${noteOf(syncRes)}`;
  }

  let layerOffL = 0;
  let layerOffT = 0;
  function syncLayerViewport() {
    if (!layer || layer.hidden || !layer.isConnected) return;
    const vv = W.visualViewport;
    const vw = Math.max(240, Math.round((vv && vv.width) || Number(W.innerWidth) || 360));
    const vh = Math.max(240, Math.round((vv && vv.height) || Number(W.innerHeight) || 640));
    const wantL = Math.round((vv && vv.offsetLeft) || 0);
    const wantT = Math.round((vv && vv.offsetTop) || 0);
    layer.style.setProperty('--lzw-vvw', vw + 'px');
    layer.style.setProperty('--lzw-vvh', vh + 'px');
    layer.style.setProperty('--lzw-vvl', layerOffL + 'px');
    layer.style.setProperty('--lzw-vvt', layerOffT + 'px');
    if (typeof layer.getBoundingClientRect === 'function') {
      const r = layer.getBoundingClientRect();
      if (r && r.width > 0 && r.height > 0) {
        if (Number.isFinite(r.left) && Math.abs(wantL - r.left) > 0.5) {
          layerOffL += Math.round(wantL - r.left);
          layer.style.setProperty('--lzw-vvl', layerOffL + 'px');
        }
        if (Number.isFinite(r.top) && Math.abs(wantT - r.top) > 0.5) {
          layerOffT += Math.round(wantT - r.top);
          layer.style.setProperty('--lzw-vvt', layerOffT + 'px');
        }
      }
    }
  }

  function closePanel() {
    if (!layer) return;
    try {
      if (typeof layer.hidePopover === 'function' && layer.matches(':popover-open')) {
        layer.hidePopover();
      }
    } catch (_) {}
    layer.hidden = true;
  }

  function ensureMount() {
    if (panel && D.body.contains(layer)) return;
    styleNode = D.getElementById('lzw-style');
    if (!styleNode) {
      styleNode = el('style', { id: 'lzw-style', text: CSS });
      D.head.append(styleNode);
    } else {
      styleNode.textContent = CSS;
    }
    panel = el('section', { id: 'lzw-panel', role: 'dialog', 'aria-label': NAME });
    layer = el('div', { id: 'lzw-layer', hidden: true }, panel);
    if (typeof layer.showPopover === 'function') {
      try { layer.setAttribute('popover', 'manual'); } catch (_) {}
    }
    D.body.append(layer);
    W.addEventListener('resize', syncLayerViewport);
    W.addEventListener('scroll', syncLayerViewport, true);
    stops.push(() => {
      W.removeEventListener('resize', syncLayerViewport);
      W.removeEventListener('scroll', syncLayerViewport, true);
    });
    if (W.visualViewport) {
      W.visualViewport.addEventListener('resize', syncLayerViewport);
      W.visualViewport.addEventListener('scroll', syncLayerViewport);
      stops.push(() => {
        W.visualViewport.removeEventListener('resize', syncLayerViewport);
        W.visualViewport.removeEventListener('scroll', syncLayerViewport);
      });
    }
  }

  function renderPanel() {
    if (!panel || !layer || layer.hidden) return;
    panel.setAttribute('data-polarity', detectPolarity());
    const s = settings();
    const p = status.plan;
    const busy = status.busy || generating;
    const curStat = latest(false).stat;
    const curPin = String(curStat?.原作指导?.手动锁幕 || '').trim();
    const curVol = R.effectiveVol(curStat, p) || '1';
    const curBranch = R.normBranch(curVol, curStat?.时空?.正典分支 || p?.分支);

    const allowedVols = curBranch === '重启线'
      ? ['0', '1', '2', '3', '4B']
      : curBranch === '旧版线'
        ? ['0', '1', '2', '3', '4A', '5A']
        : ['0', '1', '2', '3'];
    if (!pickVol || !allowedVols.includes(pickVol)) pickVol = allowedVols.includes(curVol) ? curVol : '1';
    const actsInPickVol = R.volActs(ACT_INDEX, pickVol);
    if (!pickActId || !actsInPickVol.some((a) => a.幕ID === pickActId)) {
      pickActId = (p && p.锚点 && p.锚点.卷 === pickVol ? p.锚点.幕ID : (actsInPickVol[0]?.幕ID || ''));
    }

    const toggleBtn = (label, pressed, onClick) =>
      el(
        'button',
        { type: 'button', class: 'tg', 'aria-pressed': String(!!pressed), disabled: busy, onclick: onClick },
        el('span', { text: label }),
        el('i'),
      );

    // 世界书状态与远程下载安装桥接（联动 Step 4 的 W.__LZ_WORLDBOOK__ / W.__LZ_HOT_UPDATE__）
    const wbBridge = W.__LZ_WORLDBOOK__;
    const wbBox = el('div', { class: 'pin-box' },
      el('div', {
        class: 'src',
        text: status.book
          ? `主世界书：${status.book}（已就绪）`
          : `主世界书「${boundPrimaryName()}」尚未安装（当前为轻量卡未装书态）`,
      }),
      !status.book && wbBridge && typeof wbBridge.installOrUpdate === 'function'
        ? el('button', {
            type: 'button',
            class: 'pin-btn',
            disabled: busy,
            text: '一键远程下载并安装主世界书',
            onclick: () => run(async () => {
              status.busy = true;
              renderPanel();
              try {
                const r = await wbBridge.installOrUpdate({ onProgress: (msg) => { status.note = msg; renderPanel(); } });
                status.note = r?.ok ? `主世界书安装完成（共 ${r.count || 0} 条），正在同步窗口…` : (r?.why || '世界书安装未完成');
                await sync({ force: true });
              } finally {
                status.busy = false;
                renderPanel();
              }
            }),
          })
        : null,
    );

    const firewallHint = curVol === '3' && curBranch === '共享'
      ? '〔卷三分支防火墙生效中：未锁定旧版线/重启线前不跨卷预开 4A/4B〕'
      : '';

    const openList = p
      ? el(
          'ol',
          {},
          p.幕.map((name, idx) => {
            const miss = status.wp && status.wp.缺幕.includes(name);
            return el('li', { class: idx === 0 ? 'me' : miss ? 'miss' : '' }, name, idx === 0 ? ' 〔当前锚点〕' : miss ? ' 〔书内缺失〕' : '');
          }),
        )
      : el('div', { class: 'src', text: '暂未识别到当前幕锚点。' });

    panel.replaceChildren(
      el(
        'header',
        {},
        el('b', { text: NAME }),
        el('button', { type: 'button', class: 'x', 'aria-label': '关闭', text: '×', onclick: () => closePanel() }),
      ),
      el(
        'div',
        { class: 'body' },
        wbBox,
        el(
          'div',
          { class: 'row' },
          el('span', { class: 'lbl', text: '自动推进剧情窗口' }),
          toggleBtn(s.auto ? '已开' : '已关', s.auto, () =>
            run(async () => {
              await saveSettings({ [KEY_AUTO]: !s.auto });
              status.note = noteOf(await sync());
              renderPanel();
            }),
          ),
        ),
        el(
          'div',
          { class: 'row' },
          el('span', { class: 'lbl', text: '向后预开幕数' }),
          el(
            'div',
            { class: 'seg', role: 'group' },
            [0, 1, 2, 3, 4].map((k) =>
              el('button', {
                type: 'button',
                'aria-pressed': String(s.n === k),
                disabled: busy,
                text: k === 0 ? '仅本幕' : `+${k}`,
                onclick: () =>
                  run(async () => {
                    await saveSettings({ [KEY_N]: k });
                    status.note = noteOf(await sync({ force: !s.auto }));
                    renderPanel();
                  }),
              }),
            ),
          ),
        ),
        el(
          'div',
          { class: 'row' },
          el('span', { class: 'lbl', text: '窗口换幕提示' }),
          toggleBtn(s.hint ? '提示' : '静默', s.hint, () =>
            run(async () => {
              await saveSettings({ [KEY_HINT]: !s.hint });
              renderPanel();
            }),
          ),
        ),
        el('h6', { text: '当前窗口与分支状态' }),
        el('div', {
          class: 'src',
          text: p
            ? `卷 ${p.卷}（${R.VOL_TITLE[p.卷] || p.卷}）· 分支：${p.分支} · 来源：${p.来自}${curPin ? `（手动锁幕 ${curPin}）` : ''} ${firewallHint}`
            : '等待开局或首轮变量落盘…',
        }),
        openList,
        el('h6', { text: '常驻联动池（人设 · 世界观 · 扩展）' }),
        el('div', {
          class: 'src',
          text: [
            status.people ? `卷${status.people.卷}就近人设开启 ${status.people.开着} 条` : '人设未同步',
            status.world
              ? `世界观开启 ${status.world.开着} 条${status.world.常驻.length ? `（所在地蓝灯：${status.world.常驻.map((x) => x.split('·').pop()).join('、')}）` : ''}`
              : '',
            status.core?.核心 ? `核心：${status.core.核心}（${status.core.开着} 条）` : '核心：无',
            status.gf?.金手指 ? `金手指：${status.gf.金手指}（${status.gf.开着} 条）` : '金手指：无',
          ].filter(Boolean).join(' ｜ '),
        }),
        el('h6', { text: '手动换幕 / 锁幕控制' }),
        el(
          'div',
          { class: 'pin-box' },
          el(
            'select',
            {
              'aria-label': '选择分卷',
              disabled: busy || !curStat,
              onchange: (e) => {
                pickVol = e.target.value;
                pickActId = '';
                renderPanel();
              },
            },
            allowedVols.map((v) =>
              el('option', { value: v, selected: v === pickVol, text: `第 ${v} 卷 · ${R.VOL_TITLE[v]}` }),
            ),
          ),
          el(
            'select',
            {
              'aria-label': '选择目标幕',
              disabled: busy || !curStat,
              onchange: (e) => {
                pickActId = e.target.value;
              },
            },
            actsInPickVol.map((a) =>
              el('option', { value: a.幕ID, selected: a.幕ID === pickActId, text: `[${a.幕ID}] ${a.名}` }),
            ),
          ),
          el(
            'label',
            { class: 'src', style: 'display:flex;align-items:center;gap:6px;cursor:pointer' },
            el('input', {
              type: 'checkbox',
              checked: pickSyncDate,
              onchange: (e) => {
                pickSyncDate = !!e.target.checked;
              },
            }),
            '同时把当前公历日期对齐到该幕起始日',
          ),
          el(
            'div',
            { class: 'pin-acts' },
            el('button', {
              type: 'button',
              class: 'pin-btn',
              disabled: busy || !curStat || !pickActId,
              text: '锁定到此幕',
              onclick: () => run(async () => {
                status.busy = true;
                renderPanel();
                try {
                  await manualSwitchAct(pickActId, pickSyncDate);
                } finally {
                  status.busy = false;
                  renderPanel();
                }
              }),
            }),
            curPin
              ? el('button', {
                  type: 'button',
                  class: 'pin-btn sub',
                  disabled: busy,
                  text: '解除锁幕',
                  onclick: () => run(async () => {
                    status.busy = true;
                    renderPanel();
                    try {
                      await manualSwitchAct('', false);
                    } finally {
                      status.busy = false;
                      renderPanel();
                    }
                  }),
                })
              : null,
          ),
        ),
        el('div', { class: 'note', text: status.note }),
      ),
      el(
        'footer',
        {},
        el('button', {
          type: 'button',
          class: 'go',
          disabled: busy,
          text: busy ? '正在同步世界书…' : '立即校准并写入世界书',
          onclick: () =>
            run(async () => {
              status.busy = true;
              renderPanel();
              try {
                status.note = noteOf(await sync({ force: true }));
              } finally {
                status.busy = false;
                renderPanel();
              }
            }),
        }),
      ),
    );
  }

  function openPanel() {
    ensureMount();
    layer.hidden = false;
    try {
      if (typeof layer.showPopover === 'function') {
        if (layer.matches(':popover-open')) layer.hidePopover();
        layer.showPopover();
      }
    } catch (_) {}
    syncLayerViewport();
    renderPanel();
    run(async () => {
      await inspect(false);
      renderPanel();
    });
  }

  function togglePanel() {
    if (layer && !layer.hidden) {
      closePanel();
      return;
    }
    openPanel();
  }

  // ───────── 酒馆生命周期接线 ─────────
  let debounceTimer = 0;
  function scheduleSync(delay = 140) {
    if (generating || destroyed) return;
    if (debounceTimer) W.clearTimeout(debounceTimer);
    debounceTimer = W.setTimeout(() => {
      debounceTimer = 0;
      run(async () => {
        status.note = noteOf(await sync());
        renderPanel();
      });
    }, delay);
  }

  on('GENERATION_STARTED', async (type, _opts, dryRun) => {
    if (dryRun || type === 'quiet') return;
    generating = true;
    const skipTail = SKIP_TAIL.has(String(type || ''));
    let timer = 0;
    await Promise.race([
      run(async () => {
        status.note = noteOf(await sync({ skipTail }));
      }),
      new Promise((resolve) => {
        timer = W.setTimeout(resolve, START_WAIT);
      }),
    ]);
    if (timer) W.clearTimeout(timer);
  });

  const onGenDone = () => {
    generating = false;
    scheduleSync(200);
  };
  on('GENERATION_ENDED', onGenDone);
  on('GENERATION_STOPPED', onGenDone);
  on('MESSAGE_RECEIVED', () => { if (!generating) scheduleSync(220); });
  on('MESSAGE_SWIPED', () => { if (!generating) scheduleSync(120); });
  on('MESSAGE_EDITED', () => { if (!generating) scheduleSync(160); });
  on('MESSAGE_UPDATED', () => { if (!generating) scheduleSync(180); });
  on('MESSAGE_DELETED', () => { if (!generating) scheduleSync(120); });
  on('CHAT_CHANGED', () => {
    generating = false;
    lastAnchor = null;
    scheduleSync(100);
  });

  const mvuEv = (W.Mvu && W.Mvu.events && W.Mvu.events.VARIABLE_UPDATE_ENDED) || 'mag_variable_update_ended';
  listen(mvuEv, () => {
    generating = false;
    scheduleSync(120);
  });

  const getBtnEv = api('getButtonEvent');
  if (getBtnEv) {
    listen(getBtnEv(BUTTON), () => togglePanel());
  }

  const onExtChanged = () => scheduleSync(100);
  W.addEventListener('lz-ext-registry-changed', onExtChanged);
  stops.push(() => W.removeEventListener('lz-ext-registry-changed', onExtChanged));

  const hostApi = {
    name: NAME,
    rules: R,
    index: ACT_INDEX,
    status,
    sync: (opts) => run(() => sync(opts)),
    inspect: (skipTail) => run(() => inspect(skipTail)),
    open: openPanel,
    toggle: togglePanel,
    close: () => closePanel(),
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (debounceTimer) W.clearTimeout(debounceTimer);
      while (stops.length) {
        try { stops.pop()(); } catch (_) {}
      }
      try { if (layer) layer.remove(); } catch (_) {}
      try { if (styleNode) styleNode.remove(); } catch (_) {}
      if (W[GLOBAL] === hostApi) delete W[GLOBAL];
    },
  };

  W[GLOBAL] = hostApi;
  window.addEventListener('pagehide', () => hostApi.destroy(), { once: true });
  scheduleSync(160);
})();

// 龙族远程正文结束
