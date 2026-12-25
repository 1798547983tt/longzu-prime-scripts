// 龙族远程正文 floor.js 1.0.6
// 龙族楼层 1.0.0 · 由 变量系统/源码/构建楼层.cjs 自动生成，外观与解析单源取自 样稿/正文样稿.html。
/* 龙族Prime · 双轨主题沙盒与零频闪样式编译器（状态栏主题 bar-theme / 正文画卷主题 prose-theme）
 * 同时供 龙族ZOD / 龙族状态栏 / 龙族楼层 / 创意工坊服务端与前端 共用（纯函数 + 可选浏览器注册表挂载）。
 * 安全红线（ADR-0009）：
 *   1. 主题 ID 严格匹配 ^[a-z0-9][a-z0-9_-]{1,31}$，禁覆写内置保留 ID（dark/light/ivory/minimal/prism）；
 *   2. 语义令牌仅放行白名单 CSS 变量（--lz-* / --lzp-*），拦截 expression()、javascript:、@import、</style> 与非白名单外链 url()；
 *   3. scopedCss 逐块解析并强制作用域化到 #lz-root[data-theme="<id>"] 或 [data-lzp-theme="<id>"]，彻底阻断逃逸选择器；
 *   4. 正文主题自动编译 html:not([data-lzp-bg="native"])[data-lzp-root="<id>"] 第 0 毫秒预着色与 .lz-upd / .lz-verdict 区外卡片联动规则，流式零频闪。
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else {
    const api = factory();
    if (root) root.LZThemeSandbox = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const THEME_ID_RE = /^[a-z0-9][a-z0-9_-]{1,31}$/;
  const RESERVED_BAR_IDS = new Set(['dark', 'light', 'auto', 'default', 'native']);
  const RESERVED_PROSE_IDS = new Set(['ivory', 'minimal', 'prism', 'auto', 'default', 'native']);
  const THEME_STORE_KEY = 'lz-workshop-themes:v1';

  const BAR_TOKENS = new Set([
    '--lz-canvas', '--lz-topbar-bg', '--lz-topbar-line', '--lz-side-bg', '--lz-bottom-bg',
    '--lz-dock-bg', '--lz-dock-top', '--lz-dock-bot', '--lz-dock-div',
    '--lz-glass', '--lz-glass-strong', '--lz-slip-bg', '--lz-ctrl-bg', '--lz-stamp-bg',
    '--lz-track-bg', '--lz-avatar-bg', '--lz-face-bg', '--lz-crest-ring',
    '--lz-black', '--lz-accent-bar', '--lz-dark-btn', '--lz-dark-btn-fg',
    '--lz-frame', '--lz-line', '--lz-line-mid',
    '--lz-ink', '--lz-ink-2', '--lz-muted', '--lz-tab-idle', '--lz-tab-div',
    '--lz-orange', '--lz-coral', '--lz-crimson', '--lz-gold', '--lz-ochre-fg',
    '--lz-jade', '--lz-jade-fg', '--lz-purple-fg', '--lz-slate',
    '--lz-wp-alpha', '--lz-char-alpha', '--lz-font',
    '--lz-serif', '--lz-sans', '--lz-display', '--lz-script',
  ]);

  const PROSE_TOKENS = new Set([
    '--lzp-sheet', '--lzp-sheet-edge', '--lzp-sheet-shadow',
    '--lzp-bg', '--lzp-bg2',
    '--lzp-ink', '--lzp-ink2', '--lzp-ink3',
    '--lzp-on', '--lzp-on2', '--lzp-on-line',
    '--lzp-line', '--lzp-line2',
    '--lzp-acc', '--lzp-acc-ink', '--lzp-gold',
    '--lzp-ring-edge', '--lzp-speech-bar', '--lzp-speech-ul',
    '--lzp-card-bg', '--lzp-card-edge', '--lzp-lead-ink',
    '--lzp-ctrl-bg', '--lzp-ctrl-pop', '--lzp-spec',
    '--lzp-serif', '--lzp-sans', '--lzp-kai', '--lzp-mono', '--lzp-title', '--lzp-num', '--lzp-body-font',
  ]);

  const PROSE_LIGHT_DEFAULTS = Object.freeze({
    '--lzp-sheet': '#F4EFE4',
    '--lzp-sheet-edge': 'rgba(184,151,98,.38)',
    '--lzp-sheet-shadow': '0 8px 26px rgba(46,36,22,.08)',
    '--lzp-bg': '#F9F5EB',
    '--lzp-bg2': '#EFE8D8',
    '--lzp-ink': '#201B16',
    '--lzp-ink2': '#5E5548',
    '--lzp-ink3': '#8B806E',
    '--lzp-on': '#201B16',
    '--lzp-on2': '#62584A',
    '--lzp-on-line': 'rgba(184,151,98,.36)',
    '--lzp-line': 'rgba(184,151,98,.34)',
    '--lzp-line2': '#B89558',
    '--lzp-acc': '#C66E4B',
    '--lzp-acc-ink': '#FCF9F2',
    '--lzp-gold': '#B89352',
    '--lzp-ring-edge': 'rgba(160,126,72,.58)',
    '--lzp-speech-bar': 'rgba(184,151,98,.75)',
    '--lzp-speech-ul': 'rgba(198,110,75,.72)',
    '--lzp-card-bg': 'rgba(252,248,239,.72)',
    '--lzp-card-edge': 'rgba(184,151,98,.34)',
    '--lzp-lead-ink': '#1A1510',
    '--lzp-ctrl-bg': 'rgba(249,245,235,.92)',
    '--lzp-ctrl-pop': '#FCF9F2',
  });

  const PROSE_DARK_DEFAULTS = Object.freeze({
    '--lzp-sheet': '#0B0E14',
    '--lzp-sheet-edge': 'rgba(255,255,255,.12)',
    '--lzp-sheet-shadow': '0 14px 40px rgba(0,0,0,.55)',
    '--lzp-bg': '#111622',
    '--lzp-bg2': '#181F2F',
    '--lzp-ink': '#ECEEF4',
    '--lzp-ink2': '#A2ABC0',
    '--lzp-ink3': '#727C92',
    '--lzp-on': '#ECEEF4',
    '--lzp-on2': '#A2ABC0',
    '--lzp-on-line': 'rgba(255,255,255,.18)',
    '--lzp-line': 'rgba(255,255,255,.13)',
    '--lzp-line2': 'rgba(255,255,255,.32)',
    '--lzp-acc': '#78C6FF',
    '--lzp-acc-ink': '#08101A',
    '--lzp-gold': '#E7C36A',
    '--lzp-ring-edge': 'rgba(255,255,255,.35)',
    '--lzp-speech-bar': 'rgba(255,255,255,.38)',
    '--lzp-speech-ul': 'linear-gradient(90deg,#DF6982,#8B78E8,#5CC8FF)',
    '--lzp-card-bg': 'rgba(22,28,42,.74)',
    '--lzp-card-edge': 'rgba(255,255,255,.14)',
    '--lzp-lead-ink': '#F7F9FD',
    '--lzp-ctrl-bg': 'rgba(20,26,38,.88)',
    '--lzp-ctrl-pop': '#141A26',
  });

  class ThemeError extends Error {}

  const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const oneLine = (v, max = 80) =>
    String(v ?? '')
      .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, max);

  function sanitizeSvg(raw) {
    const s = typeof raw === 'string' ? raw.trim() : '';
    if (!s) return '';
    if (s.length > 120000) throw new ThemeError('纹章 SVG 体积过大（上限 120KB）');
    return s
      .replace(/<script[\s\S]*?<\/script>/giu, '')
      .replace(/<foreignObject[\s\S]*?<\/foreignObject>/giu, '')
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/giu, '')
      .replace(/(?:javascript|vbscript|data:text\/html)\s*:/giu, '');
  }

  function isSafeAssetUrl(u) {
    const s = String(u || '').trim();
    if (!s) return true;
    if (/^WP-(?:0[1-9]|1[0-5])$/.test(s)) return true;
    if (/^\/(?:user\/images|media|assets)\/[A-Za-z0-9._/%-]+$/.test(s) && !s.includes('..')) return true;
    if (/^data:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=]+$/i.test(s)) return !(/<script|onload|onerror|javascript:/i.test(s));
    if (/^data:image\/svg\+xml,(?:%[0-9A-Fa-f]{2}|[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=-])+$/.test(s)) {
      const dec = decodeURIComponent(s);
      return !(/<script|\son[a-z]+\s*=|javascript:|<foreignObject/i.test(dec));
    }
    if (/^https:\/\/(?:raw\.githubusercontent\.com|(?:cdn|testingcf|fastly)\.jsdelivr\.net)\/1798547983tt\//.test(s)) return true;
    return false;
  }

  function sanitizeCssValue(rawVal, propName) {
    const s = String(rawVal ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
    if (!s) return '';
    if (s.length > 4000) throw new ThemeError(`样式属性 ${propName || ''} 值过长`);
    if (/<\/?style|expression\s*\(|javascript\s*:|vbscript\s*:|-moz-binding|behavior\s*:|@import\b|@charset\b/i.test(s)) {
      throw new ThemeError(`样式属性 ${propName || ''} 含有被禁止的危险语法`);
    }
    if (/[{};]/.test(s)) {
      throw new ThemeError(`令牌 ${propName || ''} 的值不能包含分号或花括号`);
    }
    const urlRe = /url\(\s*(['"]?)(.*?)\1\s*\)/gi;
    let m;
    while ((m = urlRe.exec(s)) !== null) {
      if (!isSafeAssetUrl(m[2])) {
        throw new ThemeError(`样式属性 ${propName || ''} 中的 url(${m[2].slice(0, 60)}) 不在安全图源白名单内`);
      }
    }
    return s;
  }

  function sanitizeTokens(rawTokens, whitelist, label) {
    if (rawTokens == null) return {};
    if (!isObj(rawTokens)) throw new ThemeError(`${label} 的 tokens 必须是键值对象`);
    const out = {};
    for (const [rawKey, rawVal] of Object.entries(rawTokens)) {
      if (rawVal == null || String(rawVal).trim() === '') continue;
      const key = rawKey.startsWith('--') ? rawKey.trim() : '--' + rawKey.trim();
      if (!whitelist.has(key)) {
        throw new ThemeError(`${label} 不支持自定义令牌「${key}」（请使用文档列出的官方主题变量）`);
      }
      out[key] = sanitizeCssValue(rawVal, key);
    }
    return out;
  }

  function stripCssComments(css) {
    return String(css || '').replace(/\/\*[\s\S]*?\*\//g, '');
  }

  function splitTopLevelCssBlocks(css) {
    const s = stripCssComments(css);
    const blocks = [];
    let i = 0;
    const skipStr = (pos) => {
      const q = s[pos];
      let k = pos + 1;
      while (k < s.length) {
        if (s[k] === '\\') k += 2;
        else if (s[k] === q) return k + 1;
        else k += 1;
      }
      throw new ThemeError('scopedCss 存在未闭合的引号字符串');
    };
    while (i < s.length) {
      while (i < s.length && /\s/.test(s[i])) i += 1;
      if (i >= s.length) break;
      const headStart = i;
      let paren = 0;
      while (i < s.length) {
        const ch = s[i];
        if (ch === '"' || ch === "'") { i = skipStr(i); continue; }
        if (ch === '(') paren += 1;
        else if (ch === ')') paren = Math.max(0, paren - 1);
        else if (ch === '{' && paren === 0) break;
        else if (ch === ';' && paren === 0) {
          const stmt = s.slice(headStart, i + 1).trim();
          throw new ThemeError(`scopedCss 不允许顶层语句「${stmt.slice(0, 48)}」（严禁 @import 等指令）`);
        }
        i += 1;
      }
      if (i >= s.length || s[i] !== '{') throw new ThemeError('scopedCss 花括号未配对闭合');
      const head = s.slice(headStart, i).trim();
      const bodyStart = i + 1;
      let depth = 1;
      i += 1;
      while (i < s.length && depth > 0) {
        const ch = s[i];
        if (ch === '"' || ch === "'") { i = skipStr(i); continue; }
        if (ch === '{') depth += 1;
        else if (ch === '}') depth -= 1;
        i += 1;
      }
      if (depth !== 0) throw new ThemeError('scopedCss 花括号未配对闭合');
      const body = s.slice(bodyStart, i - 1).trim();
      blocks.push({ head, body });
    }
    return blocks;
  }

  function sanitizeDeclarations(declText) {
    const parts = [];
    let cur = '';
    let paren = 0;
    let quote = '';
    for (let i = 0; i < declText.length; i += 1) {
      const ch = declText[i];
      if (quote) {
        cur += ch;
        if (ch === '\\' && i + 1 < declText.length) { cur += declText[++i]; continue; }
        if (ch === quote) quote = '';
        continue;
      }
      if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
      if (ch === '(') paren += 1;
      else if (ch === ')') paren = Math.max(0, paren - 1);
      if (ch === ';' && paren === 0) {
        if (cur.trim()) parts.push(cur.trim());
        cur = '';
      } else cur += ch;
    }
    if (cur.trim()) parts.push(cur.trim());

    const out = [];
    for (const item of parts) {
      const colon = item.indexOf(':');
      if (colon <= 0) throw new ThemeError(`scopedCss 声明格式有误：「${item.slice(0, 48)}」`);
      const prop = item.slice(0, colon).trim();
      const val = item.slice(colon + 1).trim();
      if (!/^(?:--[a-zA-Z0-9_-]+|[a-zA-Z-]+)$/.test(prop)) {
        throw new ThemeError(`scopedCss 属性名不合法：「${prop}」`);
      }
      if (/^(?:behavior|-moz-binding)$/i.test(prop)) {
        throw new ThemeError(`scopedCss 禁止使用属性「${prop}」`);
      }
      const cleanVal = sanitizeCssValue(val, prop);
      if (/position\s*:\s*fixed/i.test(`${prop}:${cleanVal}`)) {
        throw new ThemeError('scopedCss 禁止使用 position: fixed 遮挡全局酒馆界面');
      }
      out.push(`${prop}:${cleanVal}`);
    }
    return out.join(';');
  }

  function scopeSelectorList(rawHead, scopeSel) {
    const list = [];
    let cur = '';
    let paren = 0;
    let bracket = 0;
    for (let i = 0; i < rawHead.length; i += 1) {
      const ch = rawHead[i];
      if (ch === '(') paren += 1;
      else if (ch === ')') paren = Math.max(0, paren - 1);
      else if (ch === '[') bracket += 1;
      else if (ch === ']') bracket = Math.max(0, bracket - 1);
      if (ch === ',' && paren === 0 && bracket === 0) {
        if (cur.trim()) list.push(cur.trim());
        cur = '';
      } else cur += ch;
    }
    if (cur.trim()) list.push(cur.trim());
    if (!list.length) throw new ThemeError('scopedCss 选择器不能为空');

    return list.map((sel) => {
      if (/<\/?style|@import/i.test(sel)) throw new ThemeError(`非法选择器：「${sel}」`);
      let s = sel.replace(/\s+/g, ' ').trim();
      if (s === ':root' || s === ':scope' || s === '&') return scopeSel;
      if (s.startsWith('&')) return scopeSel + s.slice(1);
      if (s.startsWith(':root')) return scopeSel + s.slice(5);
      if (s.startsWith(scopeSel)) {
        const rest = s.slice(scopeSel.length);
        if (!rest || /^[\s>+~.:[:]/.test(rest)) return s;
      }
      if (/^(?:html|body|:host|#chat|#sheld|#form_sheld)\b/i.test(s)) {
        throw new ThemeError(`scopedCss 选择器「${s}」试图越出主题容器作用域`);
      }
      return `${scopeSel} ${s}`;
    }).join(',');
  }

  function sanitizeScopedCss(rawCss, scopeSel, themeId) {
    const txt = String(rawCss ?? '').trim();
    if (!txt) return '';
    if (txt.length > 64000) throw new ThemeError('scopedCss 长度超过 64KB 上限');
    if (/<\/?style/i.test(txt)) throw new ThemeError('scopedCss 严禁包含 <style> 标签');
    const blocks = splitTopLevelCssBlocks(txt);
    const compiled = [];
    for (const b of blocks) {
      if (b.head.startsWith('@')) {
        if (/^@(?:media|container|supports)\b/i.test(b.head)) {
          if (/[;{}]/.test(b.head)) throw new ThemeError(`非法条件规则头：「${b.head}」`);
          const inner = sanitizeScopedCss(b.body, scopeSel, themeId);
          if (inner) compiled.push(`${b.head}{${inner}}`);
        } else if (/^@(?:-webkit-)?keyframes\s+([a-zA-Z0-9_-]+)$/i.test(b.head)) {
          const kfFrames = splitTopLevelCssBlocks(b.body).map((fb) => {
            if (!/^(?:from|to|\d+(?:\.\d+)?%(?:\s*,\s*\d+(?:\.\d+)?%)*)$/i.test(fb.head)) {
              throw new ThemeError(`@keyframes 帧选择器非法：「${fb.head}」`);
            }
            return `${fb.head}{${sanitizeDeclarations(fb.body)}}`;
          });
          compiled.push(`${b.head}{${kfFrames.join('')}}`);
        } else {
          throw new ThemeError(`scopedCss 不允许使用「${b.head.split(/\s+/)[0]}」规则`);
        }
      } else {
        const scopedHead = scopeSelectorList(b.head, scopeSel);
        const decls = sanitizeDeclarations(b.body);
        if (decls) compiled.push(`${scopedHead}{${decls}}`);
      }
    }
    return compiled.join('\n');
  }

  function normalizeBarTheme(raw) {
    if (!isObj(raw)) throw new ThemeError('状态栏主题定义必须是对象');
    const id = String(raw.id ?? '').trim().toLowerCase();
    if (!THEME_ID_RE.test(id)) {
      throw new ThemeError(`状态栏主题 id「${raw.id ?? ''}」不合法（须为 2～32 位小写字母、数字、连字符或下划线，且以字母或数字开头）`);
    }
    if (RESERVED_BAR_IDS.has(id)) {
      throw new ThemeError(`状态栏主题 id「${id}」为系统内置保留名，请换一个 id`);
    }
    const name = oneLine(raw.name ?? raw.名称, 24);
    if (!name) throw new ThemeError(`状态栏主题「${id}」缺少名称（name）`);
    const polarity = raw.polarity === 'light' ? 'light' : 'dark';
    // 主题说明文本不设人工短字数截断（仅以协议级上限兜底）
    const desc = String(raw.desc ?? raw.说明 ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim();
    const tokens = sanitizeTokens(raw.tokens, BAR_TOKENS, `状态栏主题「${name}」`);
    const swatch = sanitizeCssValue(
      raw.swatch || tokens['--lz-coral'] || tokens['--lz-accent-bar'] || tokens['--lz-canvas'] || (polarity === 'dark' ? '#161C2A' : '#F1F0F0'),
      'swatch',
    );
    const wallpaper = raw.wallpaper ? String(raw.wallpaper).trim() : '';
    if (wallpaper && !isSafeAssetUrl(wallpaper)) {
      throw new ThemeError(`状态栏主题「${name}」的默认壁纸地址不在安全图源白名单内`);
    }
    const crestSvg = sanitizeSvg(raw.crestSvg);
    const scopeSel = `#lz-root[data-theme="${id}"]`;
    const scopedCss = sanitizeScopedCss(raw.scopedCss, scopeSel, id);

    const tokenLines = [`color-scheme:${polarity}`];
    for (const [k, v] of Object.entries(tokens)) tokenLines.push(`${k}:${v}`);
    const rules = [`${scopeSel}{${tokenLines.join(';')}}`];
    if (tokens['--lz-glass'] || tokens['--lz-glass-strong']) {
      const g = tokens['--lz-glass'] ? `--lz-glass:${tokens['--lz-glass']};` : '';
      const gs = tokens['--lz-glass-strong'] ? `--lz-glass-strong:${tokens['--lz-glass-strong']};` : '';
      rules.push(`${scopeSel}[data-bg=vivid],${scopeSel}[data-bg=soft],${scopeSel}[data-bg=minimal]{${g}${gs}}`);
    }
    if (scopedCss) rules.push(scopedCss);

    return {
      target: 'bar',
      id,
      name,
      polarity,
      swatch,
      desc,
      wallpaper,
      crestSvg,
      tokens,
      scopedCss,
      cssText: rules.join('\n'),
    };
  }

  function normalizeProseTheme(raw) {
    if (!isObj(raw)) throw new ThemeError('正文主题定义必须是对象');
    const id = String(raw.id ?? '').trim().toLowerCase();
    if (!THEME_ID_RE.test(id)) {
      throw new ThemeError(`正文主题 id「${raw.id ?? ''}」不合法（须为 2～32 位小写字母、数字、连字符或下划线，且以字母或数字开头）`);
    }
    if (RESERVED_PROSE_IDS.has(id)) {
      throw new ThemeError(`正文主题 id「${id}」为系统内置保留名，请换一个 id`);
    }
    const name = oneLine(raw.name ?? raw.名称, 24);
    if (!name) throw new ThemeError(`正文主题「${id}」缺少名称（name）`);
    const polarity = raw.polarity === 'dark' ? 'dark' : 'light';
    const desc = String(raw.desc ?? raw.说明 ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim();
    const tokens = sanitizeTokens(raw.tokens, PROSE_TOKENS, `正文主题「${name}」`);
    const baseDefaults = polarity === 'dark' ? PROSE_DARK_DEFAULTS : PROSE_LIGHT_DEFAULTS;
    const merged = { ...baseDefaults, ...tokens };
    const swatch = sanitizeCssValue(raw.swatch || merged['--lzp-sheet'] || (polarity === 'dark' ? '#161E30' : '#EFE5CE'), 'swatch');

    const rawLayout = isObj(raw.layout) ? raw.layout : {};
    const radius = rawLayout.radius != null ? sanitizeCssValue(rawLayout.radius, 'layout.radius') : '6px';
    const dialogueFrame = ['editorial', 'card', 'minimal-line'].includes(rawLayout.dialogueFrame) ? rawLayout.dialogueFrame : 'editorial';
    const dropCap = rawLayout.dropCap !== false;
    const grainNum = Number(rawLayout.grainOpacity);
    const grainOpacity = Number.isFinite(grainNum) ? Math.min(0.18, Math.max(0, grainNum)) : (polarity === 'light' ? 0.03 : 0);
    const layout = { radius, dialogueFrame, dropCap, grainOpacity };

    const ornamentSvg = sanitizeSvg(raw.ornamentSvg);
    const scopeSel = `[data-lzp-theme="${id}"]`;
    const scopedCss = sanitizeScopedCss(raw.scopedCss, scopeSel, id);

    const tokenDecls = [`color-scheme:${polarity}`, `border-radius:${radius}`];
    for (const [k, v] of Object.entries(merged)) tokenDecls.push(`${k}:${v}`);

    const sheet = merged['--lzp-sheet'];
    const ink = merged['--lzp-ink'];
    const edge = merged['--lzp-sheet-edge'];
    const shadow = merged['--lzp-sheet-shadow'];
    const bg = merged['--lzp-bg'];
    const line = merged['--lzp-line'];
    const acc = merged['--lzp-acc'];

    const rules = [
      `${scopeSel}:not(html){${tokenDecls.join(';')}}`,
      // 流式第 0 毫秒预着色规则：杜绝刚插入裸 [data-lz-content] 尚未经 JS 水合时出现黑底白底闪烁
      `html:not([data-lzp-bg="native"])[data-lzp-root="${id}"] :is(.mes_text,.TH-streaming) [data-lz-content]:not([data-lzp-theme]){box-sizing:border-box;margin:.35em 0 .6em;padding:28px 26px 26px;border-radius:${radius};background:${sheet};color:${ink};border:1px solid ${edge};box-shadow:${shadow}}`,
      // 区外折叠卡（变量更新 / 2d10 交锋裁决）自动与当前正文主题和谐联动
      `html:not([data-lzp-bg="native"])[data-lzp-root="${id}"] :is(.mes_text,.TH-streaming) .lz-upd{background:${bg};color:${ink};border-color:${line};border-left-color:${acc};border-radius:${radius}}`,
      `html:not([data-lzp-bg="native"])[data-lzp-root="${id}"] :is(.mes_text,.TH-streaming) .lz-upd-b{border-top-color:${line}}`,
      `html:not([data-lzp-bg="native"])[data-lzp-root="${id}"] :is(.mes_text,.TH-streaming) .lz-verdict{background:${bg};color:${ink};border-color:${line};border-left-color:${acc};border-radius:${radius}}`,
      `html:not([data-lzp-bg="native"])[data-lzp-root="${id}"] :is(.mes_text,.TH-streaming) .lz-verdict-b{border-top-color:${line}}`,
    ];
    if (polarity === 'dark') {
      rules.push(`${scopeSel} .lzp-ctrl-pop{color-scheme:dark}`);
      rules.push(`${scopeSel} .lzp-face{padding:3px;border-radius:3px;background:${merged['--lzp-bg2']};box-shadow:0 0 0 1px ${line}}`);
    } else {
      rules.push(`${scopeSel} .lzp-face{padding:3px;border-radius:2px;background:${bg};box-shadow:0 0 0 1px ${line},inset 0 0 0 1px ${line}}`);
    }
    if (grainOpacity > 0) {
      rules.push(`${scopeSel}::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;background-image:var(--lzp-grain);opacity:${grainOpacity}}`);
    }
    if (!dropCap) {
      rules.push(`${scopeSel} .lzp-flow > p.lzp-lead::first-letter{font-size:1em;font-weight:400;padding-right:0}`);
    }
    if (dialogueFrame === 'card') {
      rules.push(`${scopeSel} .lzp-bubble{padding:8px 14px 10px 14px;background:${merged['--lzp-card-bg']};border:1px solid ${merged['--lzp-card-edge']};border-radius:4px}`);
    } else if (dialogueFrame === 'minimal-line') {
      rules.push(`${scopeSel} .lzp-bubble{padding:6px 4px 8px 12px;border-top:1px dashed ${line}}`);
    }
    if (scopedCss) rules.push(scopedCss);

    return {
      target: 'prose',
      id,
      name,
      polarity,
      swatch,
      desc,
      layout,
      ornamentSvg,
      tokens,
      scopedCss,
      cssText: rules.join('\n'),
    };
  }

  function normalizeThemePack(raw) {
    if (!isObj(raw)) throw new ThemeError('工坊主题包格式不正确');
    const target = raw.target === 'bar' || raw.target === 'bar-theme' || raw.适用 === '状态栏'
      ? 'bar'
      : raw.target === 'prose' || raw.target === 'prose-theme' || raw.适用 === '正文'
        ? 'prose'
        : '';
    if (!target) throw new ThemeError('工坊主题包必须指明 target 为 "bar"（状态栏主题）或 "prose"（正文主题）');
    return target === 'bar' ? normalizeBarTheme(raw) : normalizeProseTheme(raw);
  }

  function installThemeRegistry(W) {
    if (!W || typeof W !== 'object') return null;
    if (W.__LZ_THEMES__ && typeof W.__LZ_THEMES__.register === 'function') return W.__LZ_THEMES__;

    const D = W.document || null;
    const MapCtor = W.Map || Map;
    const barMap = new MapCtor();
    const proseMap = new MapCtor();

    function syncStyleSheet() {
      if (!D || !D.head) return;
      let styleEl = D.getElementById ? D.getElementById('lz-custom-themes-style') : null;
      const chunks = [];
      for (const t of barMap.values()) chunks.push(`/* bar:${t.id} */\n${t.cssText}`);
      for (const t of proseMap.values()) chunks.push(`/* prose:${t.id} */\n${t.cssText}`);
      if (!chunks.length) {
        if (styleEl && typeof styleEl.remove === 'function') styleEl.remove();
        return;
      }
      if (!styleEl && typeof D.createElement === 'function') {
        styleEl = D.createElement('style');
        styleEl.id = 'lz-custom-themes-style';
        if (typeof D.head.append === 'function') D.head.append(styleEl);
        else if (typeof D.head.appendChild === 'function') D.head.appendChild(styleEl);
      }
      if (styleEl) styleEl.textContent = chunks.join('\n\n');
    }

    function persistSaved() {
      try {
        if (!W.localStorage) return;
        const saved = { bar: [], prose: [] };
        for (const t of barMap.values()) if (t._persisted) saved.bar.push(t._raw);
        for (const t of proseMap.values()) if (t._persisted) saved.prose.push(t._raw);
        W.localStorage.setItem(THEME_STORE_KEY, JSON.stringify(saved));
      } catch (_) { /* ignore */ }
    }

    function emitChange(detail) {
      try {
        const CEv = W.CustomEvent || (typeof CustomEvent === 'function' ? CustomEvent : null);
        if (CEv && typeof W.dispatchEvent === 'function') {
          W.dispatchEvent(new CEv('lz-theme-registry-changed', { detail }));
          W.dispatchEvent(new CEv('lz-ext-changed', { detail }));
        }
      } catch (_) { /* ignore */ }
    }

    function register(targetOrRaw, maybeRaw, opts = {}) {
      let raw = maybeRaw;
      let target = targetOrRaw;
      if (isObj(targetOrRaw)) {
        raw = targetOrRaw;
        target = raw.target;
        opts = isObj(maybeRaw) ? maybeRaw : {};
      }
      const norm = target === 'bar' || target === 'bar-theme'
        ? normalizeBarTheme(raw)
        : target === 'prose' || target === 'prose-theme'
          ? normalizeProseTheme(raw)
          : normalizeThemePack(raw);
      const rec = { ...norm, _persisted: !!opts.persist, _raw: JSON.parse(JSON.stringify(raw)), source: opts.source || 'script' };
      const map = norm.target === 'bar' ? barMap : proseMap;
      map.set(norm.id, rec);
      syncStyleSheet();
      if (opts.persist) persistSaved();
      if (!opts.silent) emitChange({ kind: norm.target + '-theme', id: norm.id, action: 'register' });
      return () => unregister(norm.target, norm.id);
    }

    function unregister(target, id, opts = {}) {
      const t = target === 'bar' || target === 'bar-theme' ? 'bar' : 'prose';
      const map = t === 'bar' ? barMap : proseMap;
      const hit = map.get(id);
      if (!hit) return false;
      map.delete(id);
      syncStyleSheet();
      if (hit._persisted || opts.persist) persistSaved();
      if (!opts.silent) emitChange({ kind: t + '-theme', id, action: 'unregister' });
      return true;
    }

    // 启动瞬间立即从 localStorage 水合已安装的工坊主题，保证首帧流式零频闪预着色就绪
    try {
      const rawSaved = W.localStorage && W.localStorage.getItem(THEME_STORE_KEY);
      if (rawSaved) {
        const parsed = JSON.parse(rawSaved);
        for (const item of Array.isArray(parsed?.bar) ? parsed.bar : []) {
          try { register('bar', item, { persist: false, silent: true, source: 'workshop' }); barMap.get(String(item.id).toLowerCase())._persisted = true; } catch (_) {}
        }
        for (const item of Array.isArray(parsed?.prose) ? parsed.prose : []) {
          try { register('prose', item, { persist: false, silent: true, source: 'workshop' }); proseMap.get(String(item.id).toLowerCase())._persisted = true; } catch (_) {}
        }
      }
    } catch (_) { /* ignore */ }

    const registry = {
      bar: barMap,
      prose: proseMap,
      register,
      registerBar: (def, opts) => register('bar', def, opts),
      registerProse: (def, opts) => register('prose', def, opts),
      unregister,
      listBar: () => [...barMap.values()],
      listProse: () => [...proseMap.values()],
      getBar: (id) => barMap.get(id) || null,
      getProse: (id) => proseMap.get(id) || null,
      syncStyleSheet,
    };
    W.__LZ_THEMES__ = registry;
    return registry;
  }

  return {
    THEME_ID_RE,
    RESERVED_BAR_IDS,
    RESERVED_PROSE_IDS,
    THEME_STORE_KEY,
    BAR_TOKENS,
    PROSE_TOKENS,
    ThemeError,
    sanitizeSvg,
    isSafeAssetUrl,
    sanitizeCssValue,
    sanitizeScopedCss,
    normalizeBarTheme,
    normalizeProseTheme,
    normalizeThemePack,
    installThemeRegistry,
  };
});

const PROSE_CSS = "/* ═══════════════ 龙族正文画卷：象牙暖白 / 极简白 / 光学棱镜（与状态栏彻底解耦；前缀 lzp-） ═══════════════ */\n[data-lzp-theme]:not(html){\n  container-type:inline-size;container-name:lzp;\n  position:relative;isolation:isolate;overflow:visible;\n  box-sizing:border-box;margin:.35em 0 .6em;\n  padding:28px 26px 26px;\n  border-radius:6px;\n  font-size:var(--lzp-fs,15px);\n  --lzp-av:64px;\n  line-height:1.86;\n  text-align:left;\n  letter-spacing:.01em;\n  font-variant-numeric:tabular-nums;\n  --lzp-serif:\"Noto Serif SC\",\"Source Han Serif SC\",\"Source Han Serif CN\",\"Songti SC\",\"STSong\",\"SimSun\",serif;\n  --lzp-sans:\"Noto Sans SC\",\"PingFang SC\",\"Hiragino Sans GB\",\"Microsoft YaHei\",system-ui,sans-serif;\n  --lzp-kai:\"LXGW WenKai\",\"Kaiti SC\",\"STKaiti\",\"KaiTi\",\"BiauKai\",var(--lzp-serif);\n  --lzp-mono:\"JetBrains Mono\",\"Cascadia Mono\",\"SFMono-Regular\",Consolas,monospace;\n  --lzp-title:var(--lzp-serif);\n  --lzp-num:var(--lzp-serif);\n  --lzp-body-font:var(--lzp-serif);\n  --lzp-ease:cubic-bezier(.22,1,.36,1);\n  --lzp-grain:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E\");\n  color:var(--lzp-ink);\n  background:var(--lzp-sheet);\n  border:1px solid var(--lzp-sheet-edge);\n  box-shadow:var(--lzp-sheet-shadow);\n  font-family:var(--lzp-body-font);\n}\n/* 流式零频闪预着色：酒馆每次重写 .mes_text 刚插入裸 [data-lz-content] 尚未经 JS 水合（或 .TH-streaming 克隆）的第 0 毫秒起，\n   即按 html[data-lzp-root] 锁定与水合态一致的纸面底色与边框，根除透明黑底→象牙白呼吸频闪 */\nhtml:not([data-lzp-bg=\"native\"])[data-lzp-root=\"ivory\"] :is(.mes_text,.TH-streaming) [data-lz-content]:not([data-lzp-theme]){\n  box-sizing:border-box;margin:.35em 0 .6em;padding:28px 26px 26px;border-radius:6px;\n  background:#F4EFE4;color:#201B16;border:1px solid rgba(184,151,98,.38);box-shadow:0 8px 26px rgba(46,36,22,.08);\n}\nhtml:not([data-lzp-bg=\"native\"])[data-lzp-root=\"minimal\"] :is(.mes_text,.TH-streaming) [data-lz-content]:not([data-lzp-theme]){\n  box-sizing:border-box;margin:.35em 0 .6em;padding:28px 26px 26px;border-radius:3px;\n  background:#F7F5EF;color:#141414;border:1px solid rgba(20,20,20,.16);border-top:3px solid #161616;box-shadow:0 6px 22px rgba(20,20,20,.06);\n}\nhtml:not([data-lzp-bg=\"native\"]):not([data-lzp-host=\"dark\"])[data-lzp-root=\"prism\"] :is(.mes_text,.TH-streaming) [data-lz-content]:not([data-lzp-theme]){\n  box-sizing:border-box;margin:.35em 0 .6em;padding:28px 26px 26px;border-radius:6px;\n  background:#0B0E14;color:#ECEEF4;border:1px solid rgba(255,255,255,.12);box-shadow:0 14px 40px rgba(0,0,0,.55);\n}\n[data-lzp-theme][data-lzp-font=\"sans\"]{--lzp-body-font:var(--lzp-sans)}\n[data-lzp-theme][data-lzp-font=\"kai\"]{--lzp-body-font:var(--lzp-kai)}\n[data-lzp-theme] *,[data-lzp-theme] *::before,[data-lzp-theme] *::after{box-sizing:border-box}\n[data-lzp-theme][data-lzp-open=\"1\"]:not(html),\n[data-lzp-theme]:not(html):has(> .lzp-ctrl.open){z-index:40}\n/* 第三方生图/前端插件兼容（如 st-chatu8 智绘姬与内嵌 HTML iframe 前端） */\n[data-lzp-theme] .TH-render,[data-lzp-theme] iframe{color-scheme:light;background:transparent}\n[data-lzp-theme] .lzp-flow :is(.image-tag-button,.st-chatu8-image-button){\n  font-family:var(--lzp-sans);vertical-align:middle;margin:3px 6px 3px 0;pointer-events:auto;\n}\n[data-lzp-theme] .lzp-flow :is(.st-chatu8-image-span,.st-chatu8-image-container,.st-chatu8-collapse-wrapper){\n  max-width:100%;\n}\n[data-lzp-theme] .lzp-flow .st-chatu8-image-container img,\n[data-lzp-theme] .lzp-flow .st-chatu8-image-container video{\n  max-width:100%;height:auto;\n}\n[data-lzp-theme] .lzp-flow{position:relative;z-index:2}\n[data-lzp-theme] .lzp-flow > p{margin:.72em 0;color:var(--lzp-ink);line-height:1.88;overflow-wrap:anywhere}\n[data-lzp-theme] .lzp-flow > p:first-child{margin-top:0}\n[data-lzp-theme] .lzp-flow > p:last-child{margin-bottom:0}\n[data-lzp-theme] .lzp-flow > p.lzp-lead::first-letter{\n  font-family:var(--lzp-serif);font-size:1.68em;font-weight:700;line-height:1;\n  color:var(--lzp-lead-ink,var(--lzp-ink));padding-right:.12em;\n}\n[data-lzp-theme] .lzp{position:relative;margin:.95em 0;font-family:var(--lzp-body-font);font-style:normal;text-align:left;line-height:1.68;font-variant-numeric:tabular-nums}\n[data-lzp-theme] .lzp p{margin:0}\n[data-lzp-theme] .lzp strong,[data-lzp-theme] .lzp small,[data-lzp-theme] .lzp b,[data-lzp-theme] .lzp i{font-style:normal;text-decoration:none}\n[data-lzp-theme] .lzp:first-child{margin-top:0}\n.lzp-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}\n\n/* ══ 主题 1：象牙暖白（ivory · 默认） ══ */\n[data-lzp-theme=\"ivory\"]{\n  color-scheme:light;\n  --lzp-sheet:#F4EFE4;\n  --lzp-sheet-edge:rgba(184,151,98,.38);\n  --lzp-sheet-shadow:0 8px 26px rgba(46,36,22,.08);\n  --lzp-bg:#F9F5EB;\n  --lzp-bg2:#EFE8D8;\n  --lzp-ink:#201B16;\n  --lzp-ink2:#5E5548;\n  --lzp-ink3:#8B806E;\n  --lzp-on:#201B16;\n  --lzp-on2:#62584A;\n  --lzp-on-line:rgba(184,151,98,.36);\n  --lzp-line:rgba(184,151,98,.34);\n  --lzp-line2:#B89558;\n  --lzp-acc:#C66E4B;\n  --lzp-acc-ink:#FCF9F2;\n  --lzp-gold:#B89352;\n  --lzp-ring-edge:rgba(160,126,72,.58);\n  --lzp-speech-bar:rgba(184,151,98,.75);\n  --lzp-speech-ul:rgba(198,110,75,.72);\n  --lzp-card-bg:rgba(252,248,239,.72);\n  --lzp-card-edge:rgba(184,151,98,.34);\n  --lzp-lead-ink:#1A1510;\n  --lzp-ctrl-bg:rgba(249,245,235,.92);\n  --lzp-ctrl-pop:#FCF9F2;\n}\n[data-lzp-theme=\"ivory\"]::before{\n  content:\"\";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;\n  background:radial-gradient(62% 38% at 100% 0%,rgba(220,194,142,.22),transparent 62%),\n             radial-gradient(56% 36% at 0% 100%,rgba(216,188,136,.20),transparent 60%);\n}\n[data-lzp-theme=\"ivory\"]::after{\n  content:\"\";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;\n  background-image:var(--lzp-grain);opacity:.035;\n}\n\n/* ══ 主题 2：极简白（minimal） ══ */\n[data-lzp-theme=\"minimal\"]{\n  color-scheme:light;\n  --lzp-sheet:#F7F5EF;\n  --lzp-sheet-edge:rgba(20,20,20,.16);\n  --lzp-sheet-shadow:0 6px 22px rgba(20,20,20,.06);\n  --lzp-bg:#FCFBF7;\n  --lzp-bg2:#EFECE4;\n  --lzp-ink:#141414;\n  --lzp-ink2:#4E4E4E;\n  --lzp-ink3:#7A7872;\n  --lzp-on:#141414;\n  --lzp-on2:#555555;\n  --lzp-on-line:rgba(20,20,20,.22);\n  --lzp-line:rgba(20,20,20,.18);\n  --lzp-line2:#181818;\n  --lzp-acc:#C02E2E;\n  --lzp-acc-ink:#FFFFFF;\n  --lzp-gold:#9F7B24;\n  --lzp-ring-edge:rgba(20,20,20,.45);\n  --lzp-speech-bar:#181818;\n  --lzp-speech-ul:#C02E2E;\n  --lzp-card-bg:rgba(255,254,250,.76);\n  --lzp-card-edge:rgba(20,20,20,.22);\n  --lzp-lead-ink:#0D0D0D;\n  --lzp-ctrl-bg:rgba(252,251,247,.94);\n  --lzp-ctrl-pop:#FFFFFF;\n  border-top:3px solid #161616;\n  border-radius:3px;\n}\n[data-lzp-theme=\"minimal\"]::before{\n  content:\"\";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;\n  background-image:linear-gradient(90deg,rgba(20,20,20,.048) 1px,transparent 1px);\n  background-size:20% 100%;background-position:10% 0;\n}\n[data-lzp-theme=\"minimal\"]::after{\n  content:\"\";position:absolute;left:16px;right:16px;top:3px;height:1px;pointer-events:none;z-index:1;\n  background:rgba(20,20,20,.72);\n}\n\n/* ══ 主题 3：光学棱镜 / 黑夜模式（prism；深色宿主下透明融入原生酒馆背景，浅色宿主保留暗曜石底保可读） ══ */\n[data-lzp-theme=\"prism\"]{\n  --lzp-sheet:#0B0E14;\n  --lzp-sheet-edge:rgba(255,255,255,.12);\n  --lzp-sheet-shadow:0 14px 40px rgba(0,0,0,.55);\n  --lzp-bg:#111622;\n  --lzp-bg2:#181F2F;\n  --lzp-ink:#ECEEF4;\n  --lzp-ink2:#A2ABC0;\n  --lzp-ink3:#727C92;\n  --lzp-on:#ECEEF4;\n  --lzp-on2:#A2ABC0;\n  --lzp-on-line:rgba(255,255,255,.18);\n  --lzp-line:rgba(255,255,255,.13);\n  --lzp-line2:rgba(255,255,255,.32);\n  --lzp-acc:#78C6FF;\n  --lzp-acc-ink:#08101A;\n  --lzp-gold:#E7C36A;\n  --lzp-ring-edge:rgba(255,255,255,.35);\n  --lzp-speech-bar:rgba(255,255,255,.38);\n  --lzp-speech-ul:linear-gradient(90deg,#DF6982,#8B78E8,#5CC8FF);\n  --lzp-card-bg:color-mix(in srgb,var(--SmartThemeBlurTintColor,#121826) 58%,rgba(255,255,255,.05));\n  --lzp-card-edge:rgba(255,255,255,.14);\n  --lzp-lead-ink:#F7F9FD;\n  --lzp-ctrl-bg:rgba(20,26,38,.88);\n  --lzp-ctrl-pop:#141A26;\n  --lzp-spec:linear-gradient(90deg,rgba(255,255,255,.06) 0%,#5EC8FF 18%,#A682FF 38%,#F278A8 56%,#F2C66D 76%,#5FE4C4 92%,rgba(255,255,255,.06) 100%);\n}\n[data-lzp-theme=\"prism\"]::before{\n  content:\"\";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;\n  background:radial-gradient(60% 42% at 95% 4%,rgba(116,184,255,.13),transparent 62%),\n             radial-gradient(48% 36% at 5% 96%,rgba(176,120,255,.10),transparent 64%),\n             linear-gradient(180deg,rgba(255,255,255,.025) 0%,transparent 28%);\n}\n[data-lzp-theme=\"prism\"]::after{\n  content:\"\";position:absolute;left:18px;right:18px;top:0;height:1.5px;pointer-events:none;z-index:3;\n  background:var(--lzp-spec);opacity:.92;\n}\n[data-lzp-theme=\"prism\"][data-lzp-host=\"dark\"]:not(html){\n  background:transparent;\n  border:0;\n  border-radius:0;\n  box-shadow:none;\n  padding:26px 2px 6px;\n  margin:.2em 0 .45em;\n  --lzp-sheet:transparent;\n  --lzp-bg:rgba(255,255,255,.06);\n  --lzp-bg2:rgba(255,255,255,.09);\n  --lzp-ink:var(--SmartThemeBodyColor,#ECEEF4);\n  --lzp-ink2:color-mix(in srgb,var(--SmartThemeBodyColor,#ECEEF4) 74%,transparent);\n  --lzp-ink3:color-mix(in srgb,var(--SmartThemeBodyColor,#ECEEF4) 52%,transparent);\n  --lzp-on:var(--SmartThemeBodyColor,#ECEEF4);\n  --lzp-on2:color-mix(in srgb,var(--SmartThemeBodyColor,#ECEEF4) 72%,transparent);\n  --lzp-lead-ink:var(--SmartThemeBodyColor,#F7F9FD);\n}\n[data-lzp-theme=\"prism\"][data-lzp-host=\"dark\"]::before,\n[data-lzp-theme=\"prism\"][data-lzp-host=\"dark\"]::after,\n[data-lzp-theme=\"prism\"][data-lzp-host=\"dark\"] > .lzp-orn{\n  display:none;\n}\n[data-lzp-theme=\"prism\"][data-lzp-host=\"dark\"] > .lzp-ctrl{top:0;right:0}\n\n/* ══ 原生背景模式（关闭外层纸面/棱镜背景，切回酒馆原生背景；头像、书卷无框对白与全部卡片排版保持不变） ══ */\n[data-lzp-theme][data-lzp-bg=\"native\"]:not(html){\n  background:transparent !important;\n  border:0 !important;\n  border-top:0 !important;\n  border-radius:0 !important;\n  box-shadow:none !important;\n  padding:26px 0 4px !important;\n  margin:.2em 0 .45em;\n}\n[data-lzp-theme][data-lzp-bg=\"native\"]::before,\n[data-lzp-theme][data-lzp-bg=\"native\"]::after,\n[data-lzp-theme][data-lzp-bg=\"native\"] > .lzp-orn{\n  display:none !important;\n}\n[data-lzp-theme][data-lzp-bg=\"native\"] > .lzp-ctrl{top:0;right:0}\n[data-lzp-theme][data-lzp-bg=\"native\"][data-lzp-surface=\"dark\"]{\n  --lzp-sheet:transparent;\n  --lzp-bg:rgba(255,255,255,.06);\n  --lzp-bg2:rgba(255,255,255,.09);\n  --lzp-ink:var(--SmartThemeBodyColor,#E6E9F0);\n  --lzp-ink2:color-mix(in srgb,var(--SmartThemeBodyColor,#E6E9F0) 74%,transparent);\n  --lzp-ink3:color-mix(in srgb,var(--SmartThemeBodyColor,#E6E9F0) 54%,transparent);\n  --lzp-on:var(--SmartThemeBodyColor,#E6E9F0);\n  --lzp-on2:color-mix(in srgb,var(--SmartThemeBodyColor,#E6E9F0) 72%,transparent);\n  --lzp-on-line:rgba(255,255,255,.20);\n  --lzp-line:rgba(255,255,255,.18);\n  --lzp-line2:rgba(255,255,255,.34);\n  --lzp-ring-edge:rgba(255,255,255,.36);\n  --lzp-speech-bar:rgba(255,255,255,.36);\n  --lzp-card-bg:color-mix(in srgb,var(--SmartThemeBlurTintColor,#141822) 56%,rgba(255,255,255,.05));\n  --lzp-card-edge:rgba(255,255,255,.16);\n  --lzp-lead-ink:var(--SmartThemeBodyColor,#F4F6FA);\n  --lzp-ctrl-bg:rgba(22,26,36,.82);\n  --lzp-ctrl-pop:#171B24;\n}\n[data-lzp-theme=\"prism\"] .lzp-ctrl-pop,\n[data-lzp-theme][data-lzp-bg=\"native\"][data-lzp-surface=\"dark\"] .lzp-ctrl-pop{color-scheme:dark}\n[data-lzp-theme][data-lzp-bg=\"native\"][data-lzp-surface=\"light\"]{\n  color-scheme:light;\n  --lzp-sheet:transparent;\n  --lzp-bg:rgba(0,0,0,.04);\n  --lzp-bg2:rgba(0,0,0,.07);\n  --lzp-ink:var(--SmartThemeBodyColor,#1E1B18);\n  --lzp-ink2:color-mix(in srgb,var(--SmartThemeBodyColor,#1E1B18) 72%,transparent);\n  --lzp-ink3:color-mix(in srgb,var(--SmartThemeBodyColor,#1E1B18) 54%,transparent);\n  --lzp-on:var(--SmartThemeBodyColor,#1E1B18);\n  --lzp-on2:color-mix(in srgb,var(--SmartThemeBodyColor,#1E1B18) 70%,transparent);\n  --lzp-on-line:rgba(24,22,20,.20);\n  --lzp-line:rgba(24,22,20,.18);\n  --lzp-line2:rgba(24,22,20,.36);\n  --lzp-ring-edge:rgba(24,22,20,.36);\n  --lzp-speech-bar:rgba(24,22,20,.36);\n  --lzp-card-bg:rgba(255,255,255,.52);\n  --lzp-card-edge:rgba(24,22,20,.16);\n  --lzp-lead-ink:var(--SmartThemeBodyColor,#12100E);\n  --lzp-ctrl-bg:rgba(252,250,246,.88);\n  --lzp-ctrl-pop:#FCFBF8;\n}\n[data-lzp-theme][data-lzp-bg=\"native\"] .lzp-cp-seg button[aria-pressed=\"true\"],\n[data-lzp-theme=\"prism\"][data-lzp-host=\"dark\"] .lzp-cp-seg button[aria-pressed=\"true\"]{\n  background:var(--lzp-ink);color:var(--lzp-ctrl-pop);border-color:var(--lzp-ink);\n}\n[data-lzp-theme][data-lzp-bg=\"native\"][data-lzp-surface=\"dark\"] .lzp-name{--nc:var(--d)}\n[data-lzp-theme][data-lzp-bg=\"native\"][data-lzp-surface=\"light\"] .lzp-name{--nc:var(--l)}\n[data-lzp-theme=\"minimal\"][data-lzp-bg=\"native\"][data-lzp-surface=\"dark\"] .lzp-st-mark,\n[data-lzp-theme=\"ivory\"][data-lzp-bg=\"native\"][data-lzp-surface=\"dark\"] .lzp-st-mark{\n  background:rgba(255,255,255,.06);border:1.5px solid var(--lzp-line2);color:var(--lzp-ink);\n  box-shadow:inset 0 0 0 3px rgba(0,0,0,.35),inset 0 0 0 4px var(--lzp-line);\n}\n[data-lzp-theme=\"minimal\"][data-lzp-bg=\"native\"][data-lzp-surface=\"dark\"] .lzp-st-div{border-top-color:var(--lzp-line2);border-bottom-color:var(--lzp-line)}\n[data-lzp-theme=\"minimal\"][data-lzp-bg=\"native\"][data-lzp-surface=\"dark\"] .lzp-face{\n  background:rgba(255,255,255,.06);border-color:var(--lzp-rim,var(--lzp-line2));\n  box-shadow:0 0 0 1px var(--lzp-line2),inset 0 0 0 1px var(--lzp-line);\n}\n[data-lzp-theme=\"minimal\"][data-lzp-bg=\"native\"][data-lzp-surface=\"dark\"] .lzp-face-ring{border-color:var(--lzp-rim,var(--lzp-line2));opacity:.65}\n[data-lzp-theme=\"ivory\"][data-lzp-bg=\"native\"][data-lzp-surface=\"dark\"] .lzp-face{\n  background:rgba(255,255,255,.06);\n  box-shadow:0 0 0 1px rgba(212,175,98,.48),inset 0 0 0 1px rgba(212,175,98,.32);\n}\n[data-lzp-theme=\"ivory\"][data-lzp-bg=\"native\"][data-lzp-surface=\"dark\"] .lzp-skill{background:var(--lzp-card-bg)}\n[data-lzp-theme=\"ivory\"][data-lzp-bg=\"native\"][data-lzp-surface=\"dark\"] .lzp-sk-box{\n  background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 3px rgba(0,0,0,.35),inset 0 0 0 4px rgba(212,175,98,.42);\n}\n[data-lzp-theme=\"ivory\"][data-lzp-bg=\"native\"][data-lzp-surface=\"dark\"] .lzp-sk-kind{background:rgba(255,255,255,.06);border-color:rgba(212,175,98,.45)}\n[data-lzp-theme=\"minimal\"][data-lzp-bg=\"native\"][data-lzp-surface=\"dark\"] .lzp-skill{border-bottom-color:var(--lzp-line2);background:var(--lzp-card-bg)}\n[data-lzp-theme=\"minimal\"][data-lzp-bg=\"native\"][data-lzp-surface=\"dark\"] .lzp-sk-rule{border-top-color:var(--lzp-line2);border-bottom-color:var(--lzp-line)}\n[data-lzp-theme=\"minimal\"][data-lzp-bg=\"native\"][data-lzp-surface=\"dark\"] .lzp-sk-box{border-color:var(--lzp-line2);background:rgba(255,255,255,.06)}\n[data-lzp-theme=\"minimal\"][data-lzp-bg=\"native\"][data-lzp-surface=\"dark\"] .lzp-sc-rule{background:var(--lzp-line2)}\n[data-lzp-theme][data-lzp-bg=\"native\"][data-lzp-surface=\"dark\"] .lzp-qy-line > b,\n[data-lzp-theme][data-lzp-bg=\"native\"][data-lzp-surface=\"dark\"] .lzp-qy-k,\n[data-lzp-theme][data-lzp-bg=\"native\"][data-lzp-surface=\"dark\"] .lzp-qy-chip.to,\n[data-lzp-theme][data-lzp-bg=\"native\"][data-lzp-surface=\"dark\"] .lzp-qy-warn{color:var(--q2)}\n[data-lzp-theme][data-lzp-bg=\"native\"][data-lzp-surface=\"dark\"] .lzp-qy-k{border-color:color-mix(in srgb,var(--q2) 50%,transparent)}\n[data-lzp-theme][data-lzp-bg=\"native\"][data-lzp-surface=\"dark\"] .lzp-qy-chip.to{border-color:var(--q2)}\n\n/* ── 画卷背景装饰层（象牙暖白古铜星轨+小朱印 / 光学棱镜晶面三角） ── */\n.lzp-orn{position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none;z-index:1}\n.lzp-orn-ivory,.lzp-orn-prism,.lzp-orn-custom{display:none;position:absolute;inset:0}\n[data-lzp-theme=\"ivory\"] .lzp-orn-ivory{display:block}\n[data-lzp-theme=\"prism\"] .lzp-orn-prism{display:block}\n[data-lzp-theme]:not([data-lzp-theme=\"ivory\"]):not([data-lzp-theme=\"minimal\"]):not([data-lzp-theme=\"prism\"]) .lzp-orn-custom:not(:empty){display:block}\n.lzp-orn-tr{position:absolute;top:-14px;right:-14px;width:142px;height:142px;opacity:.52}\n.lzp-orn-bl{position:absolute;bottom:-18px;left:-18px;width:128px;height:128px;opacity:.46}\n.lzp-orn-seal{position:absolute;left:54px;bottom:10px;width:22px;height:22px;opacity:.68}\n.lzp-orn-p1{position:absolute;top:-8px;right:-8px;width:290px;height:210px;opacity:.75}\n.lzp-orn-p2{position:absolute;bottom:-10px;right:-10px;width:240px;height:190px;opacity:.62}\n.lzp-orn-p3{position:absolute;top:24%;left:-18px;width:110px;height:160px;opacity:.48}\n\n/* ── 右上角独立阅读控件（Aa 微标 + 浮层，捕获级事件委托兼容 .TH-streaming 克隆） ── */\n.lzp-ctrl{position:absolute;top:7px;right:10px;z-index:60;font-family:var(--lzp-sans);pointer-events:auto}\n.lzp-ctrl-btn{\n  display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 9px;\n  border-radius:999px;border:1px solid var(--lzp-line);\n  background:var(--lzp-ctrl-bg);color:var(--lzp-ink2);\n  font:600 11px/1 var(--lzp-sans);letter-spacing:.04em;cursor:pointer;\n  opacity:.46;backdrop-filter:blur(6px);pointer-events:auto;touch-action:manipulation;\n  transition:opacity .2s ease,border-color .2s ease,color .2s ease,transform .18s var(--lzp-ease);\n}\n.lzp-ctrl-btn > *,.lzp-ctrl-pop button > *{pointer-events:none}\n[data-lzp-theme]:hover .lzp-ctrl-btn,.lzp-ctrl.open .lzp-ctrl-btn,.lzp-ctrl-btn:hover,.lzp-ctrl-btn:focus-visible{\n  opacity:1;border-color:var(--lzp-acc);color:var(--lzp-ink);outline:none;\n}\n.lzp-ctrl-btn:active{transform:scale(.96)}\n.lzp-ctrl-dot{width:6px;height:6px;border-radius:50%;background:var(--lzp-acc);flex:none}\n[data-lzp-theme=\"prism\"] .lzp-ctrl-dot{background:conic-gradient(#5EC8FF,#A682FF,#F278A8,#F2C66D,#5EC8FF)}\n.lzp-ctrl-pop{\n  position:absolute;top:calc(100% + 6px);right:0;z-index:65;width:248px;max-width:calc(100cqw - 16px);\n  padding:12px 13px;border-radius:10px;border:1px solid var(--lzp-line2);\n  background:var(--lzp-ctrl-pop);color:var(--lzp-ink);\n  box-shadow:0 14px 36px rgba(0,0,0,.24);pointer-events:auto;\n  display:none;flex-direction:column;gap:10px;\n}\n.lzp-ctrl.open .lzp-ctrl-pop{display:flex;animation:lzpPopIn .18s var(--lzp-ease) both}\n@keyframes lzpPopIn{from{opacity:0;transform:translateY(-4px) scale(.98)}to{opacity:1;transform:none}}\n.lzp-cp-row{display:flex;flex-direction:column;gap:5px}\n.lzp-cp-hd{display:flex;align-items:center;justify-content:space-between;font-size:11px;color:var(--lzp-ink2);letter-spacing:.04em}\n.lzp-cp-hd b{font-family:var(--lzp-mono);color:var(--lzp-ink);font-weight:600}\n.lzp-cp-seg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}\n.lzp-cp-seg.lzp-cp-seg--2{grid-template-columns:repeat(2,minmax(0,1fr))}\n.lzp-cp-seg button{\n  display:inline-flex;align-items:center;justify-content:center;gap:4px;\n  height:28px;padding:0 4px;border-radius:6px;border:1px solid var(--lzp-line);\n  background:transparent;color:var(--lzp-ink2);font:500 11px/1 var(--lzp-sans);\n  cursor:pointer;white-space:nowrap;transition:all .16s ease;\n}\n.lzp-cp-seg button:hover{border-color:var(--lzp-line2);color:var(--lzp-ink)}\n.lzp-cp-seg button[aria-pressed=\"true\"]{background:var(--lzp-ink);color:var(--lzp-sheet);border-color:var(--lzp-ink);font-weight:600}\n.lzp-cp-sw{width:8px;height:8px;border-radius:50%;border:1px solid rgba(128,128,128,.35);flex:none}\n.lzp-cp-size{display:flex;align-items:center;gap:6px}\n.lzp-cp-size button{\n  width:28px;height:26px;border-radius:6px;border:1px solid var(--lzp-line);\n  background:transparent;color:var(--lzp-ink);font:600 13px/1 var(--lzp-mono);cursor:pointer;flex:none;\n}\n.lzp-cp-size button:hover{border-color:var(--lzp-acc);color:var(--lzp-acc)}\n.lzp-cp-size input[type=\"range\"]{\n  flex:1;min-width:0;height:4px;accent-color:var(--lzp-acc);cursor:pointer;margin:0;\n}\n@media (hover:none){.lzp-ctrl-btn{opacity:.76}}\n\n/* ── 角色名字色板（8 档配角色 + 主角金，深浅画卷自动切换高可读色） ── */\n[data-lzp-tone=\"0\"]{--d:#6EC8E8;--l:#1C647E}\n[data-lzp-tone=\"1\"]{--d:#C4D268;--l:#5B6816}\n[data-lzp-tone=\"2\"]{--d:#E87F95;--l:#A93450}\n[data-lzp-tone=\"3\"]{--d:#74D196;--l:#276E44}\n[data-lzp-tone=\"4\"]{--d:#A694F2;--l:#5B43A0}\n[data-lzp-tone=\"5\"]{--d:#EB9E6B;--l:#9E4E20}\n[data-lzp-tone=\"6\"]{--d:#7EA8F4;--l:#2B509E}\n[data-lzp-tone=\"7\"]{--d:#A8B8C2;--l:#4A5D68}\n[data-lzp-tone=\"hero\"]{--d:#EBC668;--l:#8F641A}\n[data-lzp-theme=\"ivory\"] .lzp-name,[data-lzp-theme=\"minimal\"] .lzp-name,[data-lzp-polarity=\"light\"] .lzp-name{--nc:var(--l)}\n[data-lzp-theme=\"prism\"] .lzp-name,[data-lzp-polarity=\"dark\"] .lzp-name{--nc:var(--d)}\n.lzp-name{color:inherit;font-weight:500;white-space:nowrap}\n.lzp-name b{font-weight:600;color:var(--nc,inherit)}\n/* 对白头部角色名：首标字大一号显色，其余字雅致收墨（完全对照斗罗三主题书卷无框设计稿） */\n.lzp-say-hd{display:inline-flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px}\n[data-lzp-theme] .lzp-say > .lzp-col .lzp-name{\n  display:inline-flex;align-items:baseline;gap:.05em;\n  font:500 1.02em/1.15 var(--lzp-title);letter-spacing:.08em;color:var(--lzp-ink2);\n}\n[data-lzp-theme] .lzp-say > .lzp-col .lzp-name b{\n  font-size:1.58em;font-weight:700;line-height:1;color:var(--nc);\n}\n.lzp-mood{\n  font:400 .78em/1.25 var(--lzp-sans);color:var(--lzp-ink3);letter-spacing:.03em;\n}\n.lzp-mood::before{content:\"· \";opacity:.6}\n\n/* ════════ 1. 幕签 <story>（公历/神话纪元 + 七卷印章 + 131 幕进度） ════════ */\n.lzp-story{\n  display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;\n  gap:4px 16px;padding:4px 2px 14px;margin:0 0 18px !important;\n  position:relative;color:var(--lzp-ink);\n}\n.lzp-st-mark{\n  position:relative;display:grid;place-items:center;flex:none;\n  width:42px;height:42px;font:700 20px/1 var(--lzp-serif);color:var(--lzp-ink);\n}\n.lzp-st-main{display:flex;flex-direction:column;gap:3px;min-width:0}\n.lzp-st-top{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px;font-size:.78em;color:var(--lzp-ink2);letter-spacing:.04em}\n.lzp-st-date{font-family:var(--lzp-sans)}\n.lzp-st-layer{\n  padding:0 6px;border:1px solid var(--lzp-line);border-radius:2px;\n  font:500 .92em/1.35 var(--lzp-sans);color:var(--lzp-ink2);\n}\n.lzp-st-title{\n  display:block;font:700 clamp(20px,3.4cqw,29px)/1.2 var(--lzp-title);\n  letter-spacing:.06em;color:var(--lzp-ink);overflow-wrap:anywhere;\n}\n.lzp-st-no{\n  display:flex;align-items:flex-end;gap:8px;text-align:right;white-space:nowrap;padding-top:4px;\n}\n.lzp-st-no-lbl{display:flex;flex-direction:column;align-items:flex-end;gap:1px;line-height:1.25}\n.lzp-st-no-lbl b{font:700 .9em/1.2 var(--lzp-serif);color:var(--lzp-ink)}\n.lzp-st-no-lbl small{font:400 .72em/1.1 var(--lzp-sans);color:var(--lzp-ink3)}\n.lzp-st-no-dig{display:inline-flex;align-items:baseline;gap:2px;font-family:var(--lzp-serif);line-height:.88}\n.lzp-st-no-dig em{font-style:normal;font-size:2.35em;font-weight:400;letter-spacing:-.03em;color:var(--lzp-ink)}\n.lzp-st-no-dig span{font-size:.82em;color:var(--lzp-ink3)}\n.lzp-story[data-known=\"false\"] .lzp-st-no-dig{display:none}\n.lzp-story[data-known=\"false\"] .lzp-st-no-lbl small{display:none}\n\n/* 幕签三主题专属分割线与左印框 */\n.lzp-st-div{\n  position:absolute;left:0;right:0;bottom:0;height:1px;pointer-events:none;\n}\n[data-lzp-theme=\"ivory\"] .lzp-st-mark{\n  border:0;color:var(--lzp-ink2);\n  background-color:var(--lzp-bg);\n  background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 42 42'%3E%3Cpolygon points='7,1 35,1 41,7 41,35 35,41 7,41 1,35 1,7' fill='none' stroke='%23B89352' stroke-width='1.1'/%3E%3Cpolygon points='9.5,4.2 32.5,4.2 37.8,9.5 37.8,32.5 32.5,37.8 9.5,37.8 4.2,32.5 4.2,9.5' fill='none' stroke='%23B89352' stroke-opacity='.55' stroke-width='.75'/%3E%3C/svg%3E\");\n  background-position:center;background-size:100% 100%;background-repeat:no-repeat;\n  clip-path:polygon(16.5% 2%,83.5% 2%,98% 16.5%,98% 83.5%,83.5% 98%,16.5% 98%,2% 83.5%,2% 16.5%);\n}\n[data-lzp-theme=\"ivory\"] .lzp-st-div{\n  background:linear-gradient(90deg,rgba(184,147,82,.18),rgba(184,147,82,.68) 25%,rgba(184,147,82,.68) 75%,rgba(184,147,82,.18));\n}\n[data-lzp-theme=\"ivory\"] .lzp-st-div::after{\n  content:\"\";position:absolute;left:50%;top:50%;width:6px;height:6px;\n  background:var(--lzp-gold);transform:translate(-50%,-50%) rotate(45deg);\n}\n[data-lzp-theme=\"minimal\"] .lzp-st-mark{\n  border:1.5px solid #181818;background:var(--lzp-bg);color:#141414;\n  box-shadow:inset 0 0 0 3px var(--lzp-bg),inset 0 0 0 4px #181818;\n}\n[data-lzp-theme=\"minimal\"] .lzp-st-div{\n  height:5px;border-top:2px solid #161616;border-bottom:1px solid #161616;\n}\n[data-lzp-theme=\"prism\"] .lzp-st-mark{\n  border:1px solid rgba(164,210,255,.55);\n  background:linear-gradient(145deg,rgba(44,58,84,.8),rgba(14,19,30,.92));\n  color:#F2F6FC;\n  box-shadow:inset 0 0 0 2px rgba(12,16,26,.85),inset 0 0 0 3px rgba(255,255,255,.22),0 0 16px -4px rgba(112,190,255,.45);\n}\n[data-lzp-theme=\"prism\"] .lzp-st-div{\n  height:1.5px;background:var(--lzp-spec);box-shadow:0 0 12px rgba(114,194,255,.32);\n}\n\n/* ════════ 2. 对白 {名}「…」：仅取“书卷无框”模式（方正血统/种属色头像 + 无框编辑风排版） ════════ */\n.lzp-say{\n  display:flex;align-items:flex-start;gap:clamp(10px,calc(var(--lzp-av,64px) * .22),18px);margin:1.05em 0 !important;\n  --lzp-face:var(--lzp-av,64px);\n}\n[data-lzp-theme][data-lzp-hero=\"right\"] .lzp-say[data-side=\"me\"]{flex-direction:row-reverse}\n[data-lzp-theme] .lzp-say[data-cont]{margin-top:-.32em !important}\n.lzp-face,.lzp-gap{flex:none;width:var(--lzp-face)}\n.lzp-face{\n  position:relative;display:grid;place-items:center;\n  width:var(--lzp-face);height:var(--lzp-face);\n  background:var(--lzp-bg2);\n  border:2px solid var(--lzp-rim,var(--lzp-line2));\n  overflow:visible;\n  transition:transform .24s var(--lzp-ease),box-shadow .24s ease;\n}\n.lzp-face-in{\n  position:relative;width:100%;height:100%;display:grid;place-items:center;overflow:hidden;\n}\n.lzp-face img{display:block;width:100%;height:100%;object-fit:cover;position:relative}\n.lzp-face b{\n  position:relative;z-index:2;\n  font:700 calc(var(--lzp-face) * .46)/1 var(--lzp-serif);\n  color:var(--lzp-ink);\n}\n.lzp-face-ring{\n  position:absolute;inset:5px;border-radius:50%;\n  border:1.5px solid var(--lzp-rim,var(--lzp-line2));opacity:.48;pointer-events:none;\n}\n.lzp-face-ticks{position:absolute;inset:3px;pointer-events:none;z-index:3}\n.lzp-face-ticks i{position:absolute;width:7px;height:7px;border-color:var(--lzp-rim,var(--lzp-acc));border-style:solid;border-width:0}\n.lzp-face-ticks i:nth-child(1){top:0;left:0;border-top-width:1.4px;border-left-width:1.4px}\n.lzp-face-ticks i:nth-child(2){top:0;right:0;border-top-width:1.4px;border-right-width:1.4px}\n.lzp-face-ticks i:nth-child(3){bottom:0;left:0;border-bottom-width:1.4px;border-left-width:1.4px}\n.lzp-face-ticks i:nth-child(4){bottom:0;right:0;border-bottom-width:1.4px;border-right-width:1.4px}\n/* 方正头像三主题细化（外框随角色公开血统评级/种属阶位着色） */\n[data-lzp-theme=\"ivory\"] .lzp-face{\n  padding:3px;background:var(--lzp-bg);border-radius:2px;\n  box-shadow:0 0 0 1px rgba(184,147,82,.42),inset 0 0 0 1px rgba(184,147,82,.35);\n}\n[data-lzp-theme=\"ivory\"] .lzp-face-ticks{inset:5px;opacity:.65}\n[data-lzp-theme=\"minimal\"] .lzp-face{\n  padding:3px;background:var(--lzp-bg);border-radius:0;\n  border-color:var(--lzp-rim,#181818);\n  box-shadow:0 0 0 1px #181818,inset 0 0 0 1px #181818;\n}\n[data-lzp-theme=\"minimal\"] .lzp-face-ring{border-color:#181818;opacity:.75;inset:6px}\n[data-lzp-theme=\"prism\"] .lzp-face{\n  padding:3px;border-radius:3px;background:linear-gradient(145deg,#1A2234,#0C101A);\n  box-shadow:0 0 0 1px rgba(255,255,255,.16),0 0 18px -4px var(--lzp-rim,rgba(120,198,255,.45));\n}\n[data-lzp-theme=\"prism\"] .lzp-face b{color:#F2F6FC;text-shadow:0 0 10px var(--lzp-rim,rgba(120,198,255,.4))}\n[data-lzp-theme=\"prism\"] .lzp-face-ring{opacity:.68;box-shadow:0 0 10px -2px var(--lzp-rim,rgba(120,198,255,.35))}\n.lzp-say:hover .lzp-face{transform:translateY(-1px)}\n[data-lzp-theme=\"prism\"] .lzp-say:hover .lzp-face{box-shadow:0 0 0 1px rgba(255,255,255,.28),0 0 24px -2px var(--lzp-rim,rgba(120,198,255,.72))}\n\n.lzp-col{display:flex;flex-direction:column;align-items:flex-start;gap:6px;min-width:0;max-width:min(38em,calc(100% - var(--lzp-face) - 16px))}\n[data-lzp-theme][data-lzp-hero=\"right\"] .lzp-say[data-side=\"me\"] .lzp-col{align-items:flex-end}\n[data-lzp-theme][data-lzp-hero=\"right\"] .lzp-say[data-side=\"me\"] .lzp-say-hd{justify-content:flex-end}\n[data-lzp-theme] .lzp-bubble{\n  position:relative;padding:2px 0 8px 12px;\n  background:transparent;color:var(--lzp-ink);\n  font-size:1em;line-height:1.72;white-space:pre-wrap;overflow-wrap:anywhere;\n}\n[data-lzp-theme][data-lzp-hero=\"right\"] .lzp-say[data-side=\"me\"] .lzp-bubble{\n  padding:2px 12px 8px 0;text-align:right;\n}\n.lzp-say-bar{\n  position:absolute;left:0;top:4px;bottom:10px;width:1.5px;\n  background:var(--lzp-speech-bar);pointer-events:none;\n}\n[data-lzp-theme][data-lzp-hero=\"right\"] .lzp-say[data-side=\"me\"] .lzp-say-bar{\n  left:auto;right:0;\n}\n/* 对白引号三档：single（默认单引号，居左在句尾 ”、居右在句首 “） / double（成对双引号 “…”） / off（关闭引号） */\n[data-lzp-theme]:not([data-lzp-quote=\"off\"]):not([data-lzp-quote=\"double\"]) .lzp-say[data-side=\"them\"] .lzp-bubble::after,\n[data-lzp-theme]:not([data-lzp-quote=\"off\"]):not([data-lzp-quote=\"double\"]):not([data-lzp-hero=\"right\"]) .lzp-say[data-side=\"me\"] .lzp-bubble::after,\n[data-lzp-theme][data-lzp-quote=\"double\"] .lzp-say .lzp-bubble::after{\n  content:\"\\2060”\";display:inline;margin-left:.22em;white-space:nowrap;\n  font:700 1.2em/.8 var(--lzp-serif);color:var(--lzp-ink2);vertical-align:.08em;\n}\n[data-lzp-theme]:not([data-lzp-quote=\"off\"]):not([data-lzp-quote=\"double\"])[data-lzp-hero=\"right\"] .lzp-say[data-side=\"me\"] .lzp-bubble::before,\n[data-lzp-theme][data-lzp-quote=\"double\"] .lzp-say .lzp-bubble::before{\n  content:\"“\\2060\";display:inline;margin-right:.22em;white-space:nowrap;\n  font:700 1.2em/.8 var(--lzp-serif);color:var(--lzp-ink2);vertical-align:.08em;\n}\n.lzp-say-ul{\n  position:absolute;left:0;right:0;bottom:0;height:1.5px;pointer-events:none;\n  background:var(--lzp-speech-ul);\n}\n[data-lzp-theme=\"minimal\"] .lzp-say-ul{height:2px}\n[data-lzp-theme=\"prism\"] .lzp-say[data-side=\"me\"] .lzp-say-ul{\n  background:linear-gradient(90deg,#5CC8FF,#A682FF,#E7B866);\n}\n.lzp-caret{\n  display:inline-block;width:.42em;height:1em;margin-left:.18em;vertical-align:-.12em;\n  background:var(--lzp-acc);opacity:.72;animation:lzpBlink 1s steps(2,jump-none) infinite;\n}\n@keyframes lzpBlink{50%{opacity:.12}}\n\n/* ════════ 3. 龙族能力签 <skill>（方框单字大印 言/血/龙/炼/契/权/术 + 右侧 [类别] + 方形色标） ════════ */\n.lzp-skill{\n  position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;\n  gap:6px 18px;padding:18px 18px 16px;margin:1.25em 0 !important;\n  background:var(--lzp-card-bg);color:var(--lzp-ink);\n  border:1px solid var(--lzp-card-edge);border-top:0;\n  --lzp-rc:var(--lzp-line2);--lzp-rcv:var(--lzp-rc);\n  overflow:visible;\n}\n.lzp-skill[data-dark]{--lzp-rcv:var(--lzp-ring-edge)}\n.lzp-sk-rule{position:absolute;left:0;right:0;top:0;height:1px;pointer-events:none;z-index:2}\n[data-lzp-theme=\"ivory\"] .lzp-skill{\n  border-left:0;border-right:0;border-radius:0;\n  border-top:1px solid rgba(184,147,82,.42);border-bottom:1px solid rgba(184,147,82,.38);\n  padding:20px 10px 18px;\n  background-color:var(--lzp-card-bg);\n}\n[data-lzp-theme=\"ivory\"] .lzp-sk-rule{\n  top:-1px;height:1px;\n  background:linear-gradient(90deg,rgba(184,147,82,.18),rgba(184,147,82,.72) 20%,rgba(184,147,82,.72) 80%,rgba(184,147,82,.18));\n}\n[data-lzp-theme=\"ivory\"] .lzp-sk-rule::after{\n  content:\"\";position:absolute;left:50%;top:50%;width:6px;height:6px;\n  background:var(--lzp-gold);transform:translate(-50%,-50%) rotate(45deg);\n}\n[data-lzp-theme=\"minimal\"] .lzp-skill{border-radius:0;border-left:0;border-right:0;border-bottom:1px solid #161616;padding:20px 8px 16px;background:transparent}\n[data-lzp-theme=\"minimal\"] .lzp-sk-rule{height:5px;border-top:2.5px solid #161616;border-bottom:1px solid #161616}\n[data-lzp-theme=\"prism\"] .lzp-skill{\n  border-radius:3px;border:1px solid rgba(255,255,255,.12);\n  box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 10px 28px -14px rgba(0,0,0,.65);\n}\n[data-lzp-theme=\"prism\"] .lzp-sk-rule{height:1.5px;background:var(--lzp-spec)}\n\n/* 能力签左侧方框单字大印（言 / 血 / 龙 / 炼 / 契 / 权 / 术） */\n.lzp-sk-em{\n  position:relative;flex:none;width:72px;height:72px;\n  display:grid;place-items:center;\n}\n.lzp-sk-box{\n  position:relative;width:100%;height:100%;display:grid;place-items:center;\n  border:1.5px solid var(--lzp-line2);background:var(--lzp-bg);\n}\n.lzp-sk-box svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}\n.lzp-sk-glyph{\n  position:relative;z-index:2;font:700 34px/1 var(--lzp-serif);color:var(--lzp-ink);\n  letter-spacing:0;\n}\n.lzp-sk-corners{position:absolute;inset:4px;pointer-events:none;z-index:3}\n.lzp-sk-corners i{position:absolute;width:8px;height:8px;border-style:solid;border-width:0;border-color:var(--lzp-rcv)}\n.lzp-sk-corners i:nth-child(1){top:0;left:0;border-top-width:1.6px;border-left-width:1.6px}\n.lzp-sk-corners i:nth-child(2){top:0;right:0;border-top-width:1.6px;border-right-width:1.6px}\n.lzp-sk-corners i:nth-child(3){bottom:0;left:0;border-bottom-width:1.6px;border-left-width:1.6px}\n.lzp-sk-corners i:nth-child(4){bottom:0;right:0;border-bottom-width:1.6px;border-right-width:1.6px}\n.lzp-sk-wreath{display:none}\n[data-lzp-theme=\"ivory\"] .lzp-sk-box{\n  border-color:rgba(184,147,82,.65);background:var(--lzp-bg);\n  box-shadow:inset 0 0 0 3px var(--lzp-sheet),inset 0 0 0 4px rgba(184,147,82,.42);\n}\n[data-lzp-theme=\"ivory\"] .lzp-sk-corners{display:none}\n[data-lzp-theme=\"ivory\"] .lzp-sk-wreath{display:block}\n[data-lzp-theme=\"minimal\"] .lzp-sk-box{\n  border:1.5px solid #181818;background:var(--lzp-bg);\n}\n[data-lzp-theme=\"prism\"] .lzp-sk-box{\n  border:1px solid color-mix(in srgb,var(--lzp-rcv) 55%,rgba(255,255,255,.22));\n  background:radial-gradient(circle at 50% 48%,color-mix(in srgb,var(--lzp-rcv) 22%,transparent),rgba(13,17,26,.94) 72%);\n  box-shadow:0 0 22px -6px color-mix(in srgb,var(--lzp-rcv) 55%,transparent),inset 0 0 12px color-mix(in srgb,var(--lzp-rcv) 18%,transparent);\n}\n[data-lzp-theme=\"prism\"] .lzp-sk-glyph{\n  color:color-mix(in srgb,var(--lzp-rcv) 52%,#F4F7FC);\n  text-shadow:0 0 14px color-mix(in srgb,var(--lzp-rcv) 55%,transparent);\n}\n\n.lzp-sk-body{min-width:0;display:flex;flex-direction:column;gap:3px}\n.lzp-sk-top{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;font-size:.82em;color:var(--lzp-ink2)}\n.lzp-sk-top .lzp-name{color:var(--lzp-ink);font-weight:600}\n.lzp-sk-kind{\n  margin-left:auto;font:500 .95em/1.2 var(--lzp-sans);color:var(--lzp-ink2);white-space:nowrap;letter-spacing:.04em;\n}\n.lzp-sk-kind::before{content:\"[ \";opacity:.65}\n.lzp-sk-kind::after{content:\" ]\";opacity:.65}\n[data-lzp-theme=\"ivory\"] .lzp-sk-kind{\n  padding:1px 7px;border:1px solid rgba(184,147,82,.42);border-radius:2px;background-color:var(--lzp-bg);\n}\n.lzp-sk-name{\n  display:block;font:700 1.42em/1.25 var(--lzp-title);letter-spacing:.06em;\n  color:var(--lzp-ink);overflow-wrap:anywhere;margin:1px 0 2px;\n}\n.lzp-sk-meta{\n  display:flex;flex-wrap:wrap;align-items:center;gap:2px 6px;\n  font-size:.82em;color:var(--lzp-ink2);line-height:1.5;\n}\n.lzp-sk-meta > span:not(.lzp-sk-dot):not(.lzp-sk-loose):not(:first-child)::before{\n  content:\"|\";margin-right:6px;opacity:.42;\n}\n.lzp-sk-dot{\n  flex:none;width:.74em;height:.74em;border-radius:1px;\n  background:var(--lzp-rc);box-shadow:0 0 0 1px var(--lzp-ring-edge);margin-right:2px;\n}\n.lzp-sk-meta b{font-weight:600;color:var(--lzp-ink)}\n.lzp-sk-loose{\n  padding:0 5px;font-size:.88em;color:var(--lzp-ink3);border:1px dashed var(--lzp-line2);border-radius:2px;\n}\n[data-lzp-theme] .lzp-sk-fx{\n  margin-top:2px !important;font-size:.88em;line-height:1.68;color:var(--lzp-ink2);\n}\n.lzp-sk-sweep{\n  position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:inherit;\n}\n.lzp-sk-sweep::before{\n  content:\"\";position:absolute;inset:0;opacity:0;\n  background:linear-gradient(108deg,transparent 32%,rgba(255,255,255,.22) 50%,transparent 68%);\n  transform:translateX(-110%);\n}\n[data-lzp-theme=\"ivory\"] .lzp-sk-sweep::before{background:linear-gradient(108deg,transparent 32%,rgba(200,169,110,.22) 50%,transparent 68%)}\n[data-lzp-theme=\"minimal\"] .lzp-sk-sweep::before{background:linear-gradient(108deg,transparent 38%,rgba(192,46,46,.10) 50%,transparent 62%)}\n\n/* ════════ 4. 转场 <scene> ════════ */\n.lzp-scene{display:flex;align-items:center;gap:14px;margin:1.3em 0 !important;color:var(--lzp-ink2)}\n.lzp-sc-rule{flex:1 1 0;height:1px;background:var(--lzp-line);position:relative}\n.lzp-sc-tag{display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:2px 8px;max-width:76%;text-align:center}\n.lzp-sc-tag b{font:600 .94em/1.4 var(--lzp-title);letter-spacing:.08em;color:var(--lzp-ink)}\n.lzp-sc-tag small{font-size:.78em;color:var(--lzp-ink3);font-family:var(--lzp-sans)}\n[data-lzp-theme=\"ivory\"] .lzp-sc-rule:first-child{background:linear-gradient(90deg,transparent,rgba(184,147,82,.65))}\n[data-lzp-theme=\"ivory\"] .lzp-sc-rule:last-child{background:linear-gradient(90deg,rgba(184,147,82,.65),transparent)}\n[data-lzp-theme=\"ivory\"] .lzp-sc-tag::before,[data-lzp-theme=\"ivory\"] .lzp-sc-tag::after{\n  content:\"◆\";font-size:.6em;color:var(--lzp-gold);align-self:center;opacity:.85;\n}\n[data-lzp-theme=\"minimal\"] .lzp-sc-rule{height:1px;background:#181818;opacity:.45}\n[data-lzp-theme=\"minimal\"] .lzp-sc-tag b::before{content:\"〔 \";color:var(--lzp-acc)}\n[data-lzp-theme=\"minimal\"] .lzp-sc-tag b::after{content:\" 〕\";color:var(--lzp-acc)}\n[data-lzp-theme=\"prism\"] .lzp-sc-rule:first-child{background:linear-gradient(90deg,transparent,#5EC8FF,#A682FF)}\n[data-lzp-theme=\"prism\"] .lzp-sc-rule:last-child{background:linear-gradient(90deg,#A682FF,#F278A8,transparent)}\n[data-lzp-theme=\"prism\"] .lzp-sc-tag{padding:2px 12px;border:1px solid rgba(255,255,255,.16);background:rgba(18,24,36,.72);border-radius:2px}\n\n/* ════════ 5. 心声折叠卡 <inner_voice> ════════ */\n[data-lzp-theme] .lzp-voice{\n  --lzp-face:clamp(30px,calc(var(--lzp-av,64px) * .56),48px);margin:.75em 0 !important;max-width:40em;\n  background:var(--lzp-card-bg);color:var(--lzp-ink2);\n  border:1px solid var(--lzp-card-edge);border-left:2.5px solid var(--lzp-acc);border-radius:3px;\n}\n[data-lzp-theme] .lzp-voice > summary{\n  display:flex;align-items:center;gap:10px;padding:7px 12px;cursor:pointer;list-style:none;color:var(--lzp-ink);\n}\n[data-lzp-theme] .lzp-voice > summary::-webkit-details-marker{display:none}\n[data-lzp-theme] .lzp-voice .lzp-face{border-width:1.5px;padding:2px}\n[data-lzp-theme] .lzp-voice .lzp-face-ticks{display:none}\n[data-lzp-theme] .lzp-vo-dots{display:inline-flex;gap:3px;align-items:center}\n[data-lzp-theme] .lzp-vo-dots i{width:4.5px;height:4.5px;border-radius:50%;background:var(--lzp-acc);opacity:.55}\n[data-lzp-theme] .lzp-vo-t small{color:var(--lzp-ink3)}\n[data-lzp-theme] .lzp-vo-b{\n  padding:4px 14px 12px calc(var(--lzp-face) + 22px);font-style:italic;line-height:1.82;color:var(--lzp-ink2);overflow-wrap:anywhere;\n}\n[data-lzp-theme] .lzp-vo-b p{margin:.25em 0}\n[data-lzp-theme][data-lzp-motion=\"full\"] .lzp-voice:not([open]) .lzp-vo-dots i{animation:lzpVo 1.5s ease-in-out infinite}\n[data-lzp-theme][data-lzp-motion=\"full\"] .lzp-voice .lzp-vo-dots i:nth-child(2){animation-delay:.2s}\n[data-lzp-theme][data-lzp-motion=\"full\"] .lzp-voice .lzp-vo-dots i:nth-child(3){animation-delay:.4s}\n@keyframes lzpVo{50%{opacity:1;transform:translateY(-2px)}}\n\n/* ════════ 6. 块标签素框 & 命数气运 <气运> / <结局>（对接龙族顶层 stat.气运） ════════ */\n.lzp-block{margin:1em 0;padding:.3em 0 .3em 1em;border-left:2px solid var(--lzp-line2)}\n.lzp-qy{--q:#8E867B;--q2:#C6BEB2}\n.lzp-qy[data-tier=\"彩\"]{--q:#C96B8C;--q2:#82A8F4}\n.lzp-qy[data-tier=\"金\"]{--q:#B88928;--q2:#E5C264}\n.lzp-qy[data-tier=\"红\"]{--q:#BE3E34;--q2:#E87A6D}\n.lzp-qy[data-tier=\"紫\"]{--q:#7D5BAE;--q2:#B696E8}\n.lzp-qy[data-tier=\"黄\"]{--q:#AE8A32;--q2:#DFBE68}\n.lzp-qy[data-tier=\"白\"]{--q:#8A8680;--q2:#BDB8B0}\n.lzp-qy[data-tier=\"厄\"]{--q:#9B433E;--q2:#CF706A}\n.lzp-qy[data-tier=\"绝\"]{--q:#A82424;--q2:#E45A5A}\n.lzp-qy-line{\n  position:relative;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;\n  padding:8px 14px;margin:.85em 0 !important;\n  background:var(--lzp-card-bg);border:1px solid var(--lzp-card-edge);border-left:3px solid var(--q);\n  border-radius:3px;color:var(--lzp-ink);line-height:1.72;\n}\n.lzp-qy-line > b{font-family:var(--lzp-title);font-weight:700;color:var(--q);letter-spacing:.06em;white-space:nowrap}\n[data-lzp-theme=\"prism\"] .lzp-qy-line > b,[data-lzp-polarity=\"dark\"] .lzp-qy-line > b{color:var(--q2)}\n.lzp-qy-line > span{color:var(--lzp-ink2)}\n.lzp-qy-blk{\n  position:relative;overflow:hidden;margin:1.1em 0 !important;padding:15px 18px 14px;\n  background:var(--lzp-card-bg);border:1px solid color-mix(in srgb,var(--q) 46%,var(--lzp-card-edge));\n  border-top:2px solid var(--q);border-radius:3px;color:var(--lzp-ink);\n}\n[data-lzp-theme=\"minimal\"] .lzp-qy-blk{border-radius:0;border-left:0;border-right:0;border-top:2.5px solid var(--q);border-bottom:1px solid var(--lzp-line2)}\n.lzp-qy-blk > header{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px;font-size:.78em;color:var(--lzp-ink2);letter-spacing:.14em}\n.lzp-qy-k{padding:1px 7px;border:1px solid color-mix(in srgb,var(--q) 55%,transparent);color:var(--q);font-weight:600}\n[data-lzp-theme=\"prism\"] .lzp-qy-k,[data-lzp-polarity=\"dark\"] .lzp-qy-k{color:var(--q2);border-color:color-mix(in srgb,var(--q2) 50%,transparent)}\n.lzp-qy-t{margin:2px 0 4px;font:700 1.32em/1.3 var(--lzp-title);letter-spacing:.08em;color:var(--lzp-ink)}\n.lzp-qy-t small{font-size:.66em;margin-left:6px;color:var(--q);font-weight:500}\n.lzp-qy-tr{display:flex;align-items:center;gap:8px;margin:4px 0 6px}\n.lzp-qy-chip{padding:2px 8px;font-size:.76em;border:1px solid var(--lzp-line2);color:var(--lzp-ink2)}\n.lzp-qy-chip.to{border-color:var(--q);color:var(--q);font-weight:700}\n[data-lzp-theme=\"prism\"] .lzp-qy-chip.to,[data-lzp-polarity=\"dark\"] .lzp-qy-chip.to{color:var(--q2);border-color:var(--q2)}\n.lzp-qy-arr{width:20px;height:1px;background:var(--q)}\n.lzp-qy-eff,.lzp-qy-who,.lzp-qy-warn,.lzp-qy-hint{margin:4px 0 !important;font-size:.86em;color:var(--lzp-ink2);line-height:1.6}\n.lzp-qy-warn{color:var(--q);font-weight:500}\n[data-lzp-theme=\"prism\"] .lzp-qy-warn,[data-lzp-polarity=\"dark\"] .lzp-qy-warn{color:var(--q2)}\n.lzp-qy-body{margin-top:8px;padding-top:8px;border-top:1px dashed var(--lzp-line)}\n.lzp-qy-st{margin-left:auto;display:inline-flex;gap:4px}\n.lzp-qy-st i{padding:1px 6px;border:1px solid var(--lzp-line);font-size:.9em;color:var(--lzp-ink3)}\n.lzp-qy-st i.on{border-color:var(--q);color:var(--q)}\n.lzp-qy-st i.cur{background:var(--q);color:#fff;font-weight:700}\n.lzp-qy-crack{position:absolute;right:10px;top:10px;width:120px;height:28px;opacity:.22;pointer-events:none;fill:none;stroke:var(--q);stroke-width:1.4}\n.lzp-qy-end dl{display:grid;grid-template-columns:52px minmax(0,1fr);gap:4px 10px;margin:8px 0;font-size:.88em}\n.lzp-qy-end dt{color:var(--lzp-ink3)}\n.lzp-qy-end dd{margin:0;color:var(--lzp-ink)}\n.lzp-qy-endf{margin-top:10px !important;font-size:.82em;color:var(--lzp-ink3);letter-spacing:.12em}\n\n/* ════════ 7. 克制微动效（仅最新楼层 [data-play] 播一次，历史与离屏自动静默） ════════ */\n@keyframes lzpRise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}\n@keyframes lzpRuleIn{from{transform:scaleX(.2);opacity:0}to{transform:scaleX(1);opacity:1}}\n@keyframes lzpSweep{0%{opacity:0;transform:translateX(-110%)}25%{opacity:1}100%{opacity:0;transform:translateX(115%)}}\n@keyframes lzpWreathSpin{to{transform:rotate(360deg)}}\n@keyframes lzpPrismGlow{0%,100%{opacity:.82}50%{opacity:1}}\n[data-lzp-theme][data-lzp-motion=\"full\"] .lzp-story[data-play]{animation:lzpRise .42s var(--lzp-ease) both;animation-delay:var(--lzp-t,0s)}\n[data-lzp-theme][data-lzp-motion=\"full\"] .lzp-story[data-play] .lzp-st-div{transform-origin:center;animation:lzpRuleIn .55s var(--lzp-ease) both;animation-delay:var(--lzp-t,0s)}\n[data-lzp-theme][data-lzp-motion=\"full\"] .lzp-skill[data-play]{animation:lzpRise .45s var(--lzp-ease) both;animation-delay:var(--lzp-t,0s)}\n[data-lzp-theme][data-lzp-motion=\"full\"] .lzp-skill[data-play] .lzp-sk-sweep::before{animation:lzpSweep 1.1s var(--lzp-ease) both;animation-delay:calc(var(--lzp-t,0s) + .12s)}\n[data-lzp-theme=\"ivory\"][data-lzp-motion=\"full\"] .lzp-sk-wreath{transform-origin:50% 50%;animation:lzpWreathSpin 34s linear infinite}\n[data-lzp-theme=\"ivory\"][data-lzp-motion=\"full\"] .lzp-orn-tr{transform-origin:50% 50%;animation:lzpWreathSpin 90s linear infinite}\n[data-lzp-theme=\"prism\"][data-lzp-motion=\"full\"]::after{animation:lzpPrismGlow 5s ease-in-out infinite}\n[data-lzp-theme][data-lzp-motion=\"reduced\"] [data-play]{animation:lzpFade .24s ease-out both}\n@keyframes lzpFade{from{opacity:0}to{opacity:1}}\n[data-lzp-theme][data-lzp-motion=\"off\"],\n[data-lzp-theme][data-lzp-motion=\"off\"]::before,\n[data-lzp-theme][data-lzp-motion=\"off\"]::after,\n[data-lzp-theme][data-lzp-motion=\"off\"] :is([class*=\"lzp-\"],.lzp-vo-dots i,.lzp-ctrl *),\n[data-lzp-theme][data-lzp-motion=\"off\"] [class*=\"lzp-\"]::before,\n[data-lzp-theme][data-lzp-motion=\"off\"] [class*=\"lzp-\"]::after{\n  animation:none !important;transition:none !important;\n}\n.mes[data-lz-offscreen=\"1\"] [data-lzp-theme],\n.mes[data-lz-offscreen=\"1\"] [data-lzp-theme]::before,\n.mes[data-lz-offscreen=\"1\"] [data-lzp-theme]::after,\n.mes[data-lz-offscreen=\"1\"] [data-lzp-theme] :is([class*=\"lzp-\"],.lzp-vo-dots i,.lzp-ctrl *),\n.mes[data-lz-offscreen=\"1\"] [data-lzp-theme] [class*=\"lzp-\"]::before,\n.mes[data-lz-offscreen=\"1\"] [data-lzp-theme] [class*=\"lzp-\"]::after{\n  animation-play-state:paused !important;\n}\n@media (prefers-reduced-motion:reduce){\n  [data-lzp-theme],[data-lzp-theme]::before,[data-lzp-theme]::after,\n  [data-lzp-theme] :is([class*=\"lzp-\"],.lzp-vo-dots i,.lzp-ctrl *),\n  [data-lzp-theme] [class*=\"lzp-\"]::before,[data-lzp-theme] [class*=\"lzp-\"]::after{animation:none !important;transition:none !important}\n}\n\n/* ════════ 8. 窄屏响应式（手机与窄聊天气泡） ════════ */\n@container lzp (max-width:520px){\n  [data-lzp-theme]:not(html){padding:26px 14px 20px}\n  [data-lzp-theme][data-lzp-bg=\"native\"]:not(html){padding:24px 0 4px !important}\n  [data-lzp-theme=\"prism\"][data-lzp-host=\"dark\"]:not(html){padding:24px 0 4px}\n  .lzp-story{grid-template-columns:auto minmax(0,1fr);gap:4px 12px;padding-bottom:12px}\n  .lzp-st-mark{width:36px;height:36px;font-size:17px}\n  .lzp-st-no{grid-column:1 / -1;justify-content:flex-end;padding-top:2px}\n  .lzp-st-no-dig em{font-size:1.85em}\n  .lzp-say{--lzp-face:clamp(36px,calc(var(--lzp-av,64px) * .8),78px);gap:10px}\n  .lzp-col{max-width:calc(100% - var(--lzp-face) - 10px)}\n  .lzp-skill{gap:4px 12px;padding:15px 12px 14px}\n  .lzp-sk-em{width:56px;height:56px}\n  .lzp-sk-glyph{font-size:26px}\n  .lzp-sk-name{font-size:1.22em}\n  .lzp-sc-tag{max-width:84%}\n  .lzp-ctrl-pop{width:230px}\n}";
const PROSE_CODE = "/* 龙族正文本体（ADR 0008）：象牙暖白 / 极简白 / 光学棱镜 三套独立正文画卷 + 书卷无框对白 + 龙族六类能力签 + 右上角 Aa 阅读控件。\n * 只管“文字 → 节点”与画卷外观/偏好；宿主（楼层脚本）负责取严格行首单行 <content>、取变量、流式挂载。\n * window.LZProse = { build, has, look, getPrefs, setPrefs, detach, THEMES, themeOf, pure }\n */\n(function () {\n  'use strict';\n  const SVGNS = 'http://www.w3.org/2000/svg';\n  const PREFS_KEY = 'lz-prose:v1';\n  const HUD_KEY = 'lz-dragon-raja-hud-v5';\n  const THEMES = ['ivory', 'minimal', 'prism'];\n  const FONTS = ['serif', 'sans', 'kai'];\n  const MOTIONS = ['full', 'reduced', 'off'];\n  const QUOTES = ['single', 'double', 'off'];\n  const HERO_ALIGNS = ['left', 'right'];\n  const DEFAULT_PREFS = { theme: 'ivory', fontSize: 15, font: 'serif', motion: 'full', nativeBg: false, avatarSize: 64, quote: 'single', heroAlign: 'left' };\n\n  function setAttrs(el, attrs) {\n    for (const k in attrs || {}) {\n      const v = attrs[k];\n      if (v == null || v === false) continue;\n      if (k === 'class') el.setAttribute('class', v);\n      else if (k === 'text') el.textContent = v;\n      else if (k === 'style') { for (const p in v) if (v[p] != null) el.style.setProperty(p, v[p]); }\n      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);\n      else el.setAttribute(k, v === true ? '' : v);\n    }\n  }\n  function add(el, kids) {\n    for (const c of kids.flat(Infinity)) {\n      if (c == null || c === false || c === '') continue;\n      el.append(c.nodeType ? c : document.createTextNode(String(c)));\n    }\n    return el;\n  }\n  const h = (tag, attrs, ...kids) => { const el = document.createElement(tag); setAttrs(el, attrs); return add(el, kids); };\n  const sv = (tag, attrs, ...kids) => { const el = document.createElementNS(SVGNS, tag); setAttrs(el, attrs); return add(el, kids); };\n  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));\n  const entries = (o) => Object.entries(o && typeof o === 'object' ? o : {});\n  const SEP = /[\\s·•・.\\-_]/u;\n\n  /* ═══════════════ 0. 独立正文偏好管理与开放主题注册表（与状态栏彻底解耦） ═══════════════ */\n  function themeReg() {\n    if (typeof window !== 'undefined' && window) {\n      if (window.__LZ_THEMES__) return window.__LZ_THEMES__;\n      if (window.LZThemeSandbox && typeof window.LZThemeSandbox.installThemeRegistry === 'function') {\n        return window.LZThemeSandbox.installThemeRegistry(window);\n      }\n    }\n    return null;\n  }\n  function customProseThemes() {\n    const r = themeReg();\n    return r && typeof r.listProse === 'function' ? r.listProse() : [];\n  }\n  function proseThemeDef(id) {\n    if (!id || THEMES.includes(id)) return null;\n    const r = themeReg();\n    return r && typeof r.getProse === 'function' ? r.getProse(id) : null;\n  }\n  function isValidProseTheme(id) {\n    return THEMES.includes(id) || !!proseThemeDef(id);\n  }\n  function proseThemePolarity(id) {\n    if (id === 'prism') return 'dark';\n    if (id === 'ivory' || id === 'minimal') return 'light';\n    const d = proseThemeDef(id);\n    return d && d.polarity === 'dark' ? 'dark' : 'light';\n  }\n  function normPrefs(raw) {\n    const o = raw && typeof raw === 'object' ? raw : {};\n    const fs = Number(o.fontSize);\n    const av = Number(o.avatarSize);\n    return {\n      theme: isValidProseTheme(o.theme) ? o.theme : DEFAULT_PREFS.theme,\n      fontSize: Number.isFinite(fs) ? clamp(Math.round(fs), 13, 20) : DEFAULT_PREFS.fontSize,\n      font: FONTS.includes(o.font) ? o.font : DEFAULT_PREFS.font,\n      motion: MOTIONS.includes(o.motion) ? o.motion : DEFAULT_PREFS.motion,\n      nativeBg: Boolean(o.nativeBg),\n      avatarSize: Number.isFinite(av) ? clamp(Math.round(av), 40, 96) : DEFAULT_PREFS.avatarSize,\n      quote: QUOTES.includes(o.quote) ? o.quote : DEFAULT_PREFS.quote,\n      heroAlign: HERO_ALIGNS.includes(o.heroAlign) ? o.heroAlign : DEFAULT_PREFS.heroAlign,\n    };\n  }\n  function detectNativeSurface() {\n    try {\n      if (typeof document === 'undefined' || typeof window === 'undefined' || !window.getComputedStyle) return 'dark';\n      const hostEl = document.querySelector('#chat .mes_text') || document.getElementById('chat') || document.getElementById('pv-app') || document.body;\n      if (!hostEl) return 'dark';\n      const pv = hostEl.closest && hostEl.closest('[data-chat]');\n      if (pv && (pv.dataset.chat === 'light' || pv.dataset.chat === 'dark')) return pv.dataset.chat;\n      const m = /rgba?\\(\\s*([\\d.]+)[\\s,]+([\\d.]+)[\\s,]+([\\d.]+)/u.exec(window.getComputedStyle(hostEl).color || '');\n      if (!m) return 'dark';\n      return (0.2126 * Number(m[1]) + 0.7152 * Number(m[2]) + 0.0722 * Number(m[3])) / 255 > 0.5 ? 'dark' : 'light';\n    } catch (_) { return 'dark'; }\n  }\n  let memPrefs = null;\n  let storageBroken = false;\n  function getPrefs() {\n    if (!storageBroken) {\n      try {\n        if (typeof localStorage !== 'undefined') {\n          const s = localStorage.getItem(PREFS_KEY);\n          if (s) return normPrefs(JSON.parse(s));\n        }\n      } catch (_) { storageBroken = true; }\n    }\n    return Object.assign({}, memPrefs || DEFAULT_PREFS);\n  }\n  function syncToolbarDom(wrap, p) {\n    if (!wrap || !p) return;\n    const pop = wrap.querySelector(':scope > .lzp-ctrl-pop');\n    if (!pop) return;\n    for (const b of pop.querySelectorAll('button[data-lzp-act=\"theme\"]')) {\n      const v = String(b.dataset.k === p.theme);\n      if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);\n    }\n    for (const b of pop.querySelectorAll('button[data-lzp-act=\"bg\"]')) {\n      const v = String((b.dataset.bg === 'native') === !!p.nativeBg);\n      if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);\n    }\n    for (const b of pop.querySelectorAll('button[data-lzp-act=\"font\"]')) {\n      const v = String(b.dataset.k === p.font);\n      if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);\n    }\n    for (const b of pop.querySelectorAll('button[data-lzp-act=\"motion\"]')) {\n      const v = String(b.dataset.k === p.motion);\n      if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);\n    }\n    for (const b of pop.querySelectorAll('button[data-lzp-act=\"quote\"]')) {\n      const v = String(b.dataset.k === p.quote);\n      if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);\n    }\n    for (const b of pop.querySelectorAll('button[data-lzp-act=\"hero-align\"]')) {\n      const v = String(b.dataset.k === p.heroAlign);\n      if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);\n    }\n    const fsLabel = pop.querySelector('[data-lzp-fs-lbl]');\n    const fsSlider = pop.querySelector('input[data-lzp-act=\"fs-range\"]');\n    const fsTxt = p.fontSize + 'px';\n    if (fsLabel && fsLabel.textContent !== fsTxt) fsLabel.textContent = fsTxt;\n    if (fsSlider && fsSlider.value !== String(p.fontSize)) fsSlider.value = String(p.fontSize);\n    const avLabel = pop.querySelector('[data-lzp-av-lbl]');\n    const avSlider = pop.querySelector('input[data-lzp-act=\"av-range\"]');\n    const avTxt = p.avatarSize + 'px';\n    if (avLabel && avLabel.textContent !== avTxt) avLabel.textContent = avTxt;\n    if (avSlider && avSlider.value !== String(p.avatarSize)) avSlider.value = String(p.avatarSize);\n  }\n  function syncAllControls(prefs) {\n    if (typeof document === 'undefined') return;\n    if (document.documentElement.dataset.lzpRoot !== prefs.theme) document.documentElement.dataset.lzpRoot = prefs.theme;\n    if (prefs.nativeBg) {\n      if (document.documentElement.dataset.lzpBg !== 'native') document.documentElement.dataset.lzpBg = 'native';\n    } else if (document.documentElement.dataset.lzpBg != null) {\n      delete document.documentElement.dataset.lzpBg;\n    }\n    const hostSurf = detectNativeSurface();\n    if (document.documentElement.dataset.lzpHost !== hostSurf) document.documentElement.dataset.lzpHost = hostSurf;\n    const pol = proseThemePolarity(prefs.theme);\n    const surf = prefs.nativeBg ? hostSurf : pol;\n    const customOrn = proseThemeDef(prefs.theme)?.ornamentSvg || '';\n    const fsVal = prefs.fontSize + 'px', avVal = prefs.avatarSize + 'px';\n    for (const box of document.querySelectorAll('[data-lzp-theme]')) {\n      if (box === document.documentElement) continue;\n      if (box.dataset.lzpTheme !== prefs.theme) box.dataset.lzpTheme = prefs.theme;\n      if (box.dataset.lzpPolarity !== pol) box.dataset.lzpPolarity = pol;\n      if (box.dataset.lzpFont !== prefs.font) box.dataset.lzpFont = prefs.font;\n      if (box.dataset.lzpMotion !== prefs.motion) box.dataset.lzpMotion = prefs.motion;\n      if (box.dataset.lzpQuote !== prefs.quote) box.dataset.lzpQuote = prefs.quote;\n      if (box.dataset.lzpHero !== prefs.heroAlign) box.dataset.lzpHero = prefs.heroAlign;\n      if (box.dataset.lzpSurface !== surf) box.dataset.lzpSurface = surf;\n      if (box.dataset.lzpHost !== hostSurf) box.dataset.lzpHost = hostSurf;\n      if (prefs.nativeBg) { if (box.dataset.lzpBg !== 'native') box.dataset.lzpBg = 'native'; }\n      else if (box.dataset.lzpBg != null) delete box.dataset.lzpBg;\n      if (box.style.getPropertyValue('--lzp-fs') !== fsVal) box.style.setProperty('--lzp-fs', fsVal);\n      if (box.style.getPropertyValue('--lzp-av') !== avVal) box.style.setProperty('--lzp-av', avVal);\n      const cOrn = box.querySelector(':scope > .lzp-orn > .lzp-orn-custom');\n      if (cOrn && cOrn.__lzSvg !== customOrn) { cOrn.__lzSvg = customOrn; cOrn.innerHTML = customOrn; }\n      const ctrl = box.querySelector(':scope > .lzp-ctrl');\n      if (ctrl) syncToolbarDom(ctrl, prefs);\n    }\n  }\n  function setPrefs(patch) {\n    const next = normPrefs(Object.assign(getPrefs(), patch || {}));\n    memPrefs = next;\n    try {\n      if (typeof localStorage !== 'undefined') {\n        localStorage.setItem(PREFS_KEY, JSON.stringify(next));\n        storageBroken = false;\n      }\n    } catch (_) { storageBroken = true; }\n    syncAllControls(next);\n    try {\n      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {\n        window.dispatchEvent(new CustomEvent('lz-prose-prefs-changed', { detail: next }));\n        window.dispatchEvent(new CustomEvent('lzp-prefs-changed', { detail: next }));\n      }\n    } catch (_) { /* ignore */ }\n    return next;\n  }\n\n  /* ═══════════════ 1. 数字、龙族血统/言灵/炼金阶位色盘与内置言灵表 ═══════════════ */\n  const DIGIT = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };\n  const UNIT = { 十: 10, 百: 100, 千: 1000 };\n  const half = (t) => String(t == null ? '' : t).replace(/[０-９]/gu, (d) => String.fromCharCode(d.charCodeAt(0) - 0xfee0));\n  function cnNumber(text) {\n    const s = half(text).replace(/[,，\\s]/gu, '');\n    if (!s) return null;\n    const m = /^(\\d+(?:\\.\\d+)?)(十万|百万|千万|万|千|百|亿)?$/u.exec(s);\n    if (m) return Math.round(parseFloat(m[1]) * ({ 百: 100, 千: 1e3, 万: 1e4, 十万: 1e5, 百万: 1e6, 千万: 1e7, 亿: 1e8 }[m[2]] || 1));\n    let total = 0, section = 0, num = 0;\n    for (const ch of s) {\n      if (ch in DIGIT) num = DIGIT[ch];\n      else if (ch in UNIT) { section += (num || 1) * UNIT[ch]; num = 0; }\n      else if (ch === '万') { total += (section + num || 1) * 1e4; section = 0; num = 0; }\n      else if (ch === '亿') { total = (total + section + num || 1) * 1e8; section = 0; num = 0; }\n      else return null;\n    }\n    return total + section + num;\n  }\n  const CN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];\n  const cnOrdinal = (n) => (n >= 1 && n <= 10 ? CN[n] : n > 10 && n < 20 ? '十' + CN[n - 10] : String(n));\n\n  // 复用斗罗原装校准色值曲线（银灰白 → 琥珀金黄 → 紫晶 → 曜石黑 → 绯红 → 灿金 → 神辉彩金），映射到龙族血统/序列/品质\n  const TIER_PALETTE = {\n    silver:  { color: '#CFC8B8', dark: false, band: '常阶' },\n    amber:   { color: '#D6A438', dark: false, band: '初阶' },\n    purple:  { color: '#845CC0', dark: false, band: '高阶' },\n    obsidian:{ color: '#26242C', dark: true,  band: '死侍' },\n    crimson: { color: '#B4262F', dark: false, band: '高危' },\n    gold:    { color: '#D9A636', dark: false, band: '君王' },\n    divine:  { color: '#E8C25A', dark: false, band: '神权', rainbow: true },\n  };\n  const QUALITY_TIER = {\n    常规: 'silver', 精良: 'silver', 炼金: 'amber', 高阶炼金: 'purple',\n    传奇炼金: 'crimson', 王权级: 'gold', 神话级: 'divine',\n  };\n  const SPELL_BOOK = {\n    蛇: { seq: 14, lineage: '精神与探测', effect: '释放无形电波蛇群探测地形并建立心灵通话' },\n    炽日: { seq: 28, lineage: '青铜与火', effect: '释放刺目强光与灼热辐射剥夺视野' },\n    王之侍: { seq: 28, lineage: '精神与统御', effect: '唤醒对王权的绝对服从本能' },\n    冥照: { seq: 54, lineage: '天空与风', effect: '扭曲周身光线折射实现光学隐匿潜行' },\n    镰鼬: { seq: 59, lineage: '天空与风', effect: '放出风妖群全方位捕捉声波与气流轨迹' },\n    天演: { seq: 66, lineage: '精神与演算', effect: '大脑超频构建树状推演模型穷举全局最优解' },\n    吸血镰: { seq: 71, lineage: '天空与风', effect: '镰鼬狂化进阶，无形风刃高速撕裂猎物吸血' },\n    刹那: { seq: 72, lineage: '天空与风', effect: '几何级数倍增爆发速度，瞬息斩出残影连击' },\n    风王之瞳: { seq: 74, lineage: '天空与风', effect: '局部气压塌缩卷起毁灭性龙卷风柱' },\n    戒律: { seq: 80, lineage: '精神与炼金', effect: '压制领域内一切低于施术者血统者的言灵活化' },\n    无尘之地: { seq: 81, lineage: '海洋与水', effect: '展开高密度斥力球形真空护盾排斥外物入侵' },\n    剑御: { seq: 83, lineage: '青铜与火', effect: '以磁场力线远程御使金属刀剑集群杀伐' },\n    时间零: { seq: 84, lineage: '天空与风', effect: '延缓领域内时间流速，令施术者独享绝对快慢差' },\n    君焰: { seq: 89, lineage: '青铜与火', high: true, danger: '高危', effect: '高温高压气体瞬时爆轰，掀起焚城烈焰冲击波' },\n    王权: { seq: 91, lineage: '大地与山', high: true, danger: '高危', effect: '成百上千倍重力场轰然镇压领域内一切生灵' },\n    因陀罗: { seq: 94, lineage: '天空与风', high: true, danger: '高危', effect: '引动大气电离劈落毁天灭地的雷霆风暴' },\n    审判: { seq: 111, lineage: '白王系', high: true, danger: '绝密', effect: '对领域内目标下达死亡概念切割命令，万物断绝' },\n    莱茵: { seq: 112, lineage: '周期绝唱', high: true, danger: '绝密', effect: '燃尽龙血引爆堪比热核聚变的毁灭白光' },\n    烛龙: { seq: 114, lineage: '青铜与火', high: true, danger: '绝密', effect: '青铜与火之王灭世终极言灵，熔毁大地与山河' },\n    湿婆业舞: { seq: 117, lineage: '大地与山', high: true, danger: '绝密', effect: '大地与山之王毁灭之舞，引发板块崩解与生态归零' },\n    神谕: { seq: 121, lineage: '白王系', high: true, danger: '绝密', effect: '精神元素极致支配，直接改写认知与灵魂意志' },\n    镜瞳: { seq: null, lineage: '精神解析', effect: '洞穿并镜像复刻万物的构造原理与言灵矩阵' },\n    不要死: { seq: null, lineage: '生命权柄', high: true, danger: '高危', effect: '强行锁死濒死者的生命体征，逆转死亡坠落' },\n    风暴角: { seq: null, lineage: '天空与风', high: true, danger: '高危', effect: '吹响撕裂极地冰海与云层的暴风号角' },\n    黑日: { seq: null, lineage: '皇系言灵', high: true, danger: '绝密', effect: '凝聚吞噬光热与生机的漆黑烈日焚灭敌群' },\n    梦貘: { seq: null, lineage: '白王系', high: true, danger: '高危', effect: '编织多重深层噩梦迷宫囚禁并瓦解目标心智' },\n    八岐: { seq: null, lineage: '白王血裔', high: true, danger: '绝密', effect: '解放白王圣骸基因蜕变为八首神魔形态' },\n    皇帝: { seq: null, lineage: '黑王权柄', high: true, danger: '绝密', effect: '诸龙始祖至高威压，令万血俯首、言灵熄灭' },\n    九婴: { seq: null, lineage: '水火双极', high: true, danger: '绝密', effect: '水火狂暴交织的远古龙王级灾厄领域' },\n  };\n\n  function tierBySpell(seq, high, danger, lineage) {\n    if (/黑王|白王/.test(String(lineage || '')) && (seq == null || seq >= 111)) return seq >= 120 || /皇帝|神谕/.test(String(danger || '')) ? TIER_PALETTE.divine : TIER_PALETTE.gold;\n    if (danger === '绝密' || (typeof seq === 'number' && seq >= 101)) return seq >= 120 ? TIER_PALETTE.divine : TIER_PALETTE.gold;\n    if (high || danger === '高危' || (typeof seq === 'number' && seq >= 89)) return TIER_PALETTE.crimson;\n    if (typeof seq === 'number' && seq >= 59) return TIER_PALETTE.purple;\n    if (typeof seq === 'number' && seq > 0) return TIER_PALETTE.amber;\n    return high ? TIER_PALETTE.crimson : TIER_PALETTE.purple;\n  }\n\n  function parseSaidTier(raw) {\n    const s = half(String(raw || '')).trim();\n    if (!s) return null;\n    const hex = s.match(/^#(?:[0-9a-f]{6}|[0-9a-f]{3})$/iu);\n    if (hex) return { color: hex[0].toUpperCase(), dark: false, band: '异色', text: '' };\n    const seqM = /(?:序列\\s*)?(\\d{1,3})\\s*号?/u.exec(s);\n    if (seqM && !/年|度|级/.test(s)) {\n      const n = Number(seqM[1]);\n      const t = tierBySpell(n, n >= 89, n >= 101 ? '绝密' : n >= 89 ? '高危' : '', s);\n      return { ...t, seq: n, text: `序列 ${n}` };\n    }\n    if (/黑王|白王|神话|终极|双生/u.test(s)) return { ...TIER_PALETTE.divine, text: s };\n    if (/初代种|龙王|君主|君王|王权|绝密/u.test(s)) return { ...TIER_PALETTE.gold, text: s };\n    if (/高危|S级|超限|皇血|四度|三度|传奇|次代种/u.test(s)) return { ...TIER_PALETTE.crimson, text: s };\n    if (/死侍|失控|侵蚀/u.test(s)) return { ...TIER_PALETTE.obsidian, text: s };\n    if (/A级|高阶|二度|三代种|四代种|亚龙/u.test(s)) return { ...TIER_PALETTE.purple, text: s };\n    if (/[BC]级|一度|炼金/u.test(s)) return { ...TIER_PALETTE.amber, text: s };\n    if (/[DEF]级|常规|精良|人类|普通/u.test(s)) return { ...TIER_PALETTE.silver, text: s };\n    return { ...TIER_PALETTE.purple, text: s };\n  }\n\n  function rimByProfile(species, generation, rating) {\n    const sp = String(species || ''), gen = String(generation || ''), rt = String(rating || '');\n    if (/黑王|白王|双生合体/u.test(sp + gen)) return TIER_PALETTE.divine.color;\n    if (/纯血龙族|初代种|次代种|三代种|四代种|龙王/u.test(sp + gen)) return TIER_PALETTE.gold.color;\n    if (/死侍/u.test(sp)) return TIER_PALETTE.obsidian.color;\n    if (/超限|^S$/iu.test(rt) || /超限|S级|皇血|影皇/u.test(sp)) return TIER_PALETTE.crimson.color;\n    if (/^A$/iu.test(rt) || /A级|亚龙种|特殊生命/u.test(sp)) return TIER_PALETTE.purple.color;\n    if (/^[BC]$/iu.test(rt) || /[BC]级|混血种/u.test(sp)) return TIER_PALETTE.amber.color;\n    if (/^[DEF]$/iu.test(rt) || /人类|[DEF]级/u.test(sp)) return TIER_PALETTE.silver.color;\n    return null;\n  }\n\n  /* ═══════════════ 2. 状态栏 165 套头像图床与换肤/裁剪实时同步 ═══════════════ */\n  const GH_REPO = '1798547983tt/NEW-Dragon-Raja';\n  const GH_JSD = 'https://cdn.jsdelivr.net/gh/' + GH_REPO + '@main/statusbar/';\n  const GH_WSRV = 'https://wsrv.nl/?url=raw.githubusercontent.com/' + GH_REPO + '/main/statusbar/';\n  const GH_RAW = 'https://raw.githubusercontent.com/' + GH_REPO + '/main/statusbar/';\n  const ghUrls = (rel) => [GH_JSD + rel, GH_WSRV + rel, GH_RAW + rel];\n\n  const SKIN_GROUPS = {\n    路明非: ['LZ-001','LZ-002','LZ-003','LZ-004','LZ-005','LZ-006','LZ-007','LZ-008','LZ-009','LZ-010','LZ-011','LZ-012','LZ-013'],\n    楚子航: ['LZ-014','LZ-015','LZ-016','LZ-017','LZ-018','LZ-019'],\n    恺撒: ['LZ-020','LZ-021','LZ-022','LZ-023','LZ-024','LZ-025'],\n    诺诺: ['LZ-026','LZ-027','LZ-028','LZ-029','LZ-030','LZ-031','LZ-032','LZ-033','LZ-034','LZ-035','LZ-036'],\n    上杉绘梨衣: ['LZ-037','LZ-038','LZ-039','LZ-040','LZ-041','LZ-042','LZ-043','LZ-044','LZ-045','LZ-046','LZ-047'],\n    夏弥: ['LZ-048','LZ-049','LZ-050','LZ-051','LZ-052','LZ-053','LZ-054'],\n    耶梦加得: ['LZ-055','LZ-056','LZ-057','LZ-058'],\n    零: ['LZ-059','LZ-060','LZ-061','LZ-062','LZ-063','LZ-064','LZ-065','LZ-066','LZ-067'],\n    苏恩曦: ['LZ-068','LZ-069','LZ-070','LZ-071','LZ-072','LZ-073','LZ-074'],\n    酒德麻衣: ['LZ-075','LZ-076','LZ-077','LZ-078','LZ-079','LZ-080','LZ-081'],\n    酒德亚纪: ['LZ-082','LZ-083'],\n    苏茜: ['LZ-084','LZ-085','LZ-086','LZ-087'],\n    矢吹樱: ['LZ-088','LZ-089','LZ-090','LZ-091'],\n    樱井小暮: ['LZ-092','LZ-093','LZ-094','LZ-095'],\n    樱井七海: ['LZ-096','LZ-097'],\n    乔薇尼: ['LZ-098','LZ-099'],\n    诺玛: ['LZ-100','LZ-101','LZ-102'],\n    诺玛EVA: ['LZ-103','LZ-104','LZ-105','LZ-106'],\n    辉夜姬: ['LZ-107'],\n    源稚生: ['LZ-108','LZ-109','LZ-110','LZ-111','LZ-112','LZ-113'],\n    源稚女: ['LZ-114','LZ-115','LZ-116','LZ-117'],\n    风间琉璃: ['LZ-118','LZ-119','LZ-120','LZ-121'],\n    上杉越: ['LZ-122','LZ-123','LZ-124'],\n    昂热: ['LZ-125','LZ-126'],\n    芬格尔: ['LZ-127','LZ-128','LZ-129'],\n    守夜人: ['LZ-130'],\n    帕西: ['LZ-131','LZ-132'],\n    古德里安: ['LZ-133'],\n    曼施坦因: ['LZ-134'],\n    施耐德: ['LZ-135'],\n    曼斯: ['LZ-136'],\n    富山雅史: ['LZ-137'],\n    叶胜: ['LZ-138'],\n    楚天骄: ['LZ-139','LZ-140','LZ-141'],\n    赫尔佐格: ['LZ-142'],\n    路鸣泽: ['LZ-143','LZ-144','LZ-145','LZ-146','LZ-147','LZ-148','LZ-149','LZ-150'],\n    诺顿: ['LZ-151','LZ-152','LZ-153'],\n    康斯坦丁: ['LZ-154','LZ-155','LZ-156','LZ-157'],\n    芬里厄: ['LZ-158','LZ-159','LZ-160'],\n    塞尔玛: ['LZ-161'],\n    万博倩: ['LZ-162'],\n    奇兰: ['LZ-163'],\n    雷蒙德: ['LZ-164'],\n    高幂: ['LZ-165'],\n  };\n  const SKIN_IDS = new Set(Object.values(SKIN_GROUPS).flat());\n  const CHAR_GROUP_ALIAS = {\n    绘梨衣: '上杉绘梨衣', 陈墨瞳: '诺诺', '恺撒·加图索': '恺撒', 凯撒: '恺撒',\n    耶梦加德: '耶梦加得', 雷娜塔: '零', 蕾娜塔: '零', Renata: '零', 麻衣: '酒德麻衣', 亚纪: '酒德亚纪', 樱: '矢吹樱',\n    '诺玛·劳恩斯': '诺玛', '诺玛 EVA': '诺玛EVA', EVA: '诺玛EVA', Eva: '诺玛EVA',\n    '希尔伯特·让·昂热': '昂热', '芬格尔·冯·弗林斯': '芬格尔',\n    弗拉梅尔: '守夜人', '尼古拉斯·弗拉梅尔': '守夜人', 副校长: '守夜人',\n    曼因: '曼施坦因', '卡尔·德·曼施坦因': '曼施坦因', '冯·施耐德': '施耐德', '曼斯·龙德施泰特': '曼斯',\n    '帕西·加图索': '帕西', 王将: '赫尔佐格', 零号: '路鸣泽',\n  };\n  const GROUP_MEMBERS = {};\n  for (const g of Object.keys(SKIN_GROUPS)) GROUP_MEMBERS[g] = new Set([g]);\n  for (const [al, g] of Object.entries(CHAR_GROUP_ALIAS)) {\n    if (GROUP_MEMBERS[g]) GROUP_MEMBERS[g].add(al);\n  }\n  const DEFAULT_ONLY_AVATARS = {\n    苏晓樯: 'avatars/defaults/D32.webp', 苏小樯: 'avatars/defaults/D32.webp', 苏晓嫱: 'avatars/defaults/D32.webp', 小天女: 'avatars/defaults/D32.webp',\n    陈雯雯: 'avatars/defaults/D44.webp', 文学社社长: 'avatars/defaults/D44.webp',\n    柳淼淼: 'avatars/defaults/D20.webp',\n    '伊丽莎白·洛朗': 'avatars/defaults/D05.webp', 伊丽莎白: 'avatars/defaults/D05.webp',\n    凯莎: 'avatars/defaults/D49.webp', 楚紫涵: 'avatars/defaults/D50.webp', 路明妃: 'avatars/defaults/D51.webp', 路茗子: 'avatars/defaults/D52.webp',\n  };\n  // 双重真身集合与日常昵称白名单（与 龙族ZOD 投影规则严格对齐）\n  const DUAL_ACTORS = new Set(['夏弥', '耶梦加得', '诺顿', '赫尔佐格', '源稚女', '亚历山大·布宁', '芬格尔·冯·弗林斯', '诺玛']);\n  const NICKNAME_PAIRS = new Set([\n    '陈墨瞳:诺诺', '恺撒·加图索:恺撒', '恺撒·加图索:凯撒', '上杉绘梨衣:绘梨衣',\n    '希尔伯特·让·昂热:昂热', '芬格尔·冯·弗林斯:芬格尔', '酒德麻衣:麻衣', '酒德亚纪:亚纪',\n    '矢吹樱:樱', '零:蕾娜塔', '弗拉梅尔:守夜人', '冯·施耐德:施耐德', '曼斯·龙德施泰特:曼斯',\n    '帕西·加图索:帕西', '苏晓樯:小天女', '诺玛:EVA',\n  ]);\n  // 叙述裸词扫描排除词：单字名（零/樱/雪/鬼等）已由长度 ≥ 2 硬性过滤，此处排除易与日常名词/职称撞车的泛称别名\n  const AMBIGUOUS_BARE_NAMES = new Set([\n    '校长', '副校长', '副会长', '叔叔', '婶婶', '老爹', '老板', '杀胚', '长腿妞', '薯片妞',\n    '三无少女', '文学社社长', '狮心会副会长', '执行部部长', '风纪主任', '拉面师傅', '迈巴赫司机',\n    '时间零专员', '独眼神王', '圣骸', '白王', '黑王', '梦貘', '天照命', '最高管理员', '守望者',\n    '老林', '安娜', '卡尔', '唐森', '文森特', '维多利亚', '伊莎贝尔', '爱德华', '图灵', '阿尔法',\n  ]);\n\n  function readHudFaces(env) {\n    if (env && env.hudFaces && typeof env.hudFaces === 'object') return env.hudFaces;\n    try {\n      if (typeof localStorage !== 'undefined') {\n        const raw = localStorage.getItem(HUD_KEY);\n        if (raw) {\n          const parsed = JSON.parse(raw);\n          if (parsed && typeof parsed.faces === 'object' && parsed.faces) return parsed.faces;\n        }\n      }\n    } catch (_) { /* ignore */ }\n    return {};\n  }\n\n  function applyFaceCrop(pic, customCrop) {\n    const w = pic.naturalWidth, h = pic.naturalHeight;\n    if (!w || !h || !Array.isArray(customCrop) || customCrop.length !== 3) {\n      pic.removeAttribute('style');\n      return;\n    }\n    const [cxP, cyP, szP] = customCrop;\n    const cs = Math.max(16, (Math.min(w, h) * Number(szP || 100)) / 100);\n    const cw = Math.min(w, cs), ch = Math.min(h, cs);\n    const x0 = clamp((w * Number(cxP || 50)) / 100 - cw / 2, 0, Math.max(0, w - cw));\n    const y0 = clamp((h * Number(cyP || 50)) / 100 - ch / 2, 0, Math.max(0, h - ch));\n    pic.style.position = 'absolute';\n    pic.style.inset = 'auto';\n    pic.style.objectFit = 'fill';\n    pic.style.width = ((w / cw) * 100).toFixed(2) + '%';\n    pic.style.height = ((h / ch) * 100).toFixed(2) + '%';\n    pic.style.left = ((-x0 / cw) * 100).toFixed(2) + '%';\n    pic.style.top = ((-y0 / ch) * 100).toFixed(2) + '%';\n  }\n\n  /* ═══════════════ 3. 拆分：文字 → 结构化段（保留外部预设标签与代码块掩码） ═══════════════ */\n  const TAGS = ['story', 'scene', 'skill'];\n  const TAG_OPEN = /<(story|scene|skill)\\s*>/giu;\n  const NAME_BODY = '[^{}\\\\n「」『』“”\"\\'：:，,。！？!?<>=;/\\\\\\\\]{1,20}?';\n  const MOOD_BODY = '[^()（）\\\\n「」『』“”\"\\'{}]+?';\n  const SAY_START = new RegExp(`^[ \\\\t]*\\\\{\\\\s*(${NAME_BODY})\\\\s*\\\\}[ \\\\t]*(?:[(（]\\\\s*(${MOOD_BODY})\\\\s*[)）])?[ \\\\t]*[：:]?[ \\\\t]*(?=[「“\"『])`, 'u');\n  const NAME_ONLY = new RegExp(`^[ \\\\t]*\\\\{\\\\s*(${NAME_BODY})\\\\s*\\\\}[ \\\\t]*(?:[(（][^()（）\\\\n「」『』“”\"'{}]*[)）]?)?[ \\\\t]*[：:]?[ \\\\t]*$`, 'u');\n  const VOICE_OPEN = /<inner_voice\\b([^<>]*)>/giu;\n  const VOICE_HALF = /^<\\/?(?:i(?:n(?:n(?:e(?:r(?:_(?:v(?:o(?:i(?:c(?:e)?)?)?)?)?)?)?)?)?)?)?$|^<inner_voice\\b[^>\\n]*$/u;\n  const INLINE_NAME = `(?<!\\\\{)\\\\{\\\\s*(${NAME_BODY})\\\\s*\\\\}(?!\\\\})`;\n  const CLOSE_OF = { '「': '」', '『': '』', '“': '”', '\"': '\"' };\n  const TRAILING = /^[\\s。．.，,、！!？?…—\\-~～）)]*$/u;\n  const NAME_LIMIT = 21;\n  const isName = (name) => /\\p{L}/u.test(String(name == null ? '' : name));\n\n  function blockTable() {\n    const m = typeof window !== 'undefined' && window && window.__LZ_PROSE_BLOCKS__;\n    if (!(m && typeof m.get === 'function' && m.size)) return OWN_BLOCKS;\n    const all = new Map(OWN_BLOCKS);\n    for (const [tag, spec] of m) {\n      if (tag === '气运') continue;\n      all.set(tag, spec);\n    }\n    return all;\n  }\n\n  /* 命数气运内置块（<气运>、<结局>，对接龙族顶层 stat.气运，无强制锁死聊天的结局锁） */\n  const QY_TN = { 彩: '彩阶', 金: '金阶', 红: '红阶', 紫: '紫阶', 黄: '黄阶', 白: '白阶', 厄: '厄运', 绝: '绝命' };\n  const QY_DOWN = { 彩: '金', 金: '红', 红: '紫', 紫: '黄', 黄: '白' };\n  const QY_OMEN = ['未显', '将至', '临头'];\n  const QY_HEAD = ['词条', '事件', '死因', '下手'];\n  const qyOf = (stat) => {\n    if (!stat || typeof stat !== 'object') return null;\n    if (stat.气运 && typeof stat.气运 === 'object') return stat.气运;\n    if (stat.主角 && stat.主角.气运 && typeof stat.主角.气运.词条 === 'object') return stat.主角.气运.词条;\n    return null;\n  };\n  const qyEntry = (stat, n) => { const q = qyOf(stat); return (q && q[n]) || null; };\n  function qyHead(inner) {\n    const lines = String(inner || '').replace(/^\\s*\\n|\\n\\s*$/gu, '').split('\\n');\n    const meta = {};\n    let i = 0;\n    for (; i < lines.length; i++) {\n      const m = /^\\s*([^｜|\\s]{1,4})\\s*[｜|]\\s*(.*)$/u.exec(lines[i]);\n      if (!m || !QY_HEAD.includes(m[1])) break;\n      meta[m[1]] = m[2].trim();\n    }\n    return { meta, body: lines.slice(i).join('\\n').trim() };\n  }\n  const qyPlay = (kit) => { const t = kit && typeof kit.playAt === 'function' ? kit.playAt() : null; return t == null ? {} : { 'data-play': true, style: { '--lzp-t': `-${t.toFixed(2)}s` } }; };\n  function qyStageIndex(e) {\n    if (!e) return 1;\n    const omen = String((e.死劫 && e.死劫.劫兆) || e.劫兆 || '');\n    if (QY_OMEN.includes(omen)) return QY_OMEN.indexOf(omen);\n    if (e.状态 === '爆发' || (typeof e.剩余日 === 'number' && e.剩余日 <= 1)) return 2;\n    if (typeof e.剩余日 === 'number' && e.剩余日 > 7) return 0;\n    return 1;\n  }\n  function qyBlock(part, kit) {\n    const stat = kit.env && kit.env.stat, raw = String(part.inner || '').trim(), writing = part.closed ? null : true;\n    const shell = (cls, tier, more) => Object.assign({ class: 'lzp lzp-qy ' + cls, 'data-tier': tier, 'data-writing': writing }, qyPlay(kit), more || {});\n    if (!raw.includes('\\n')) {\n      const cut = raw.search(/[｜|]/u);\n      const name = (cut < 0 ? raw : raw.slice(0, cut)).trim(), line = cut < 0 ? '' : raw.slice(cut + 1).trim();\n      const e = qyEntry(stat, name);\n      return h('div', shell('lzp-qy-line', (e && e.品阶) || '白'), h('b', { text: name }), line ? h('span', { text: line }) : null);\n    }\n    const { meta, body } = qyHead(raw);\n    const name = meta.词条 || '', e = qyEntry(stat, name);\n    const ev = meta.事件 || (e && ['厄', '绝'].includes(e.品阶) ? '劫兆' : '');\n    const text = body ? h('div', { class: 'lzp-qy-body' }, kit.sub(body)) : null;\n    if (ev === '晋阶') {\n      const to = e && QY_TN[e.品阶] ? e.品阶 : null, from = to && QY_DOWN[to];\n      return h('section', shell('lzp-qy-blk lzp-qy-up', to || '金'),\n        h('header', null, h('span', { class: 'lzp-qy-k', text: '命数 · 晋阶' })),\n        from ? h('div', { class: 'lzp-qy-tr' }, h('span', { class: 'lzp-qy-chip', 'data-tier': from, text: QY_TN[from] }), h('i', { class: 'lzp-qy-arr', 'aria-hidden': 'true' }), h('span', { class: 'lzp-qy-chip to', 'data-tier': to, text: QY_TN[to] })) : null,\n        h('h4', { class: 'lzp-qy-t', text: name }),\n        e && e.效果 ? h('p', { class: 'lzp-qy-eff', text: e.效果 }) : null, text);\n    }\n    if (ev === '化解' || ev === '压制') {\n      const press = ev === '压制' || !!(e && e.状态 === '压制');\n      const cond = e && (e.化解条件 || (e.化解 && e.化解.条件));\n      return h('section', shell('lzp-qy-blk lzp-qy-fix', (e && e.品阶) || '厄', { 'data-kind': press ? 'press' : 'free' }),\n        h('header', null, h('span', { class: 'lzp-qy-k', text: press ? '命数 · 压制' : '命数 · 化解' })),\n        h('h4', { class: 'lzp-qy-t' }, press ? name : h('s', { text: name })),\n        cond ? h('p', { class: 'lzp-qy-eff', text: cond }) : null, text);\n    }\n    if (ev === '劫兆' || ev === '爆发') {\n      const idx = ev === '爆发' ? 2 : qyStageIndex(e), stage = QY_OMEN[idx];\n      const warn = (e && e.劫兆 && !QY_OMEN.includes(e.劫兆) ? e.劫兆 : '') || (e && e.触发条件 ? '触发：' + e.触发条件 : '');\n      const leftDays = e && (e.剩余日 != null ? e.剩余日 : e.倒计时);\n      const resolveCond = e && (e.化解条件 || (e.化解 && e.化解.条件));\n      return h('section', shell('lzp-qy-blk lzp-qy-omen', (e && e.品阶) || '绝', { 'data-stage': String(idx) }),\n        sv('svg', { class: 'lzp-qy-crack', viewBox: '0 0 120 28', 'aria-hidden': 'true' }, sv('path', { d: 'M0 16 L24 10 L42 20 L68 6 L92 18 L120 12' })),\n        h('header', null, h('span', { class: 'lzp-qy-k', text: '命数 · 劫兆' }),\n          h('span', { class: 'lzp-qy-st' }, QY_OMEN.map((s, i) => h('i', { class: (i <= idx ? 'on' : '') + (i === idx ? ' cur' : '') || null, text: s })))),\n        h('h4', { class: 'lzp-qy-t', 'data-text': '劫兆' + stage, text: '劫兆' + stage }),\n        h('p', { class: 'lzp-qy-who' }, name, leftDays != null ? [' · ', h('b', { text: leftDays }), ' 天'] : (e && e.期限 ? [' · 期限 ', h('b', { text: e.期限 })] : null)),\n        warn ? h('p', { class: 'lzp-qy-warn', text: warn }) : null, text,\n        (idx === 2 || resolveCond) ? h('p', { class: 'lzp-qy-hint', text: '化解：' + (resolveCond || '条件不明') }) : null);\n    }\n    return h('section', shell('lzp-qy-line', (e && e.品阶) || '白', { style: { display: 'block' } }), h('b', { text: name || '命数' }), text);\n  }\n  function qyEnding(part, kit) {\n    const { meta, body } = qyHead(part.inner);\n    const rows = [['死因', meta.死因], ['下手', meta.下手]].filter(([, v]) => v);\n    return h('section', Object.assign({ class: 'lzp lzp-qy lzp-qy-blk lzp-qy-end', 'data-tier': '绝', 'data-writing': part.closed ? null : true }, qyPlay(kit)),\n      h('header', null, h('span', { class: 'lzp-qy-k', text: '命数终章' })),\n      h('h4', { class: 'lzp-qy-t' }, meta.词条 || '终局', h('small', { text: '落幕' })),\n      rows.length ? h('dl', null, rows.map(([k, v]) => [h('dt', { text: k }), h('dd', { text: v })])) : null,\n      body ? h('div', { class: 'lzp-qy-body' }, kit.sub(body)) : null,\n      part.closed ? h('p', { class: 'lzp-qy-endf', text: '凡王之血，必以剑终。' }) : null);\n  }\n  const OWN_BLOCKS = new Map([['气运', { render: qyBlock }], ['结局', { render: qyEnding }]]);\n\n  // 掩码保护：代码块、st-chatu8 生图提示词标签与配对的非龙族容器标签原样保留，绝不拆坏\n  const escRe = (s) => String(s).replace(/[.*+?^${}()|[\\]\\\\]/gu, '\\\\$&');\n  function chatu8TagPattern() {\n    let startTag = 'image###', endTag = '###';\n    try {\n      if (typeof window !== 'undefined' && window) {\n        const ctxSettings = window.SillyTavern && typeof window.SillyTavern.getContext === 'function' && window.SillyTavern.getContext().extensionSettings;\n        const cfg = (ctxSettings && ctxSettings['st-chatu8']) || (window.extension_settings && window.extension_settings['st-chatu8']);\n        if (cfg && typeof cfg.startTag === 'string' && cfg.startTag) startTag = cfg.startTag;\n        if (cfg && typeof cfg.endTag === 'string' && cfg.endTag) endTag = cfg.endTag;\n      }\n    } catch (_) { /* 读不到扩展配置时用默认标签 */ }\n    return new RegExp(`${escRe(startTag)}[\\\\s\\\\S]*?${escRe(endTag)}`, 'gu');\n  }\n  const INLINE_HTML = new Set(['a', 'b', 'strong', 'i', 'em', 'u', 's', 'del', 'ins', 'mark', 'small', 'sub', 'sup', 'span', 'font', 'ruby', 'rt', 'rp', 'q', 'cite', 'abbr', 'kbd']);\n  const VOID_HTML = new Set(['br', 'hr', 'img', 'input', 'meta', 'link', 'wbr', 'col', 'area', 'base', 'embed', 'param', 'source', 'track']);\n  const FOREIGN_TOK = /<(\\/?)([A-Za-z][\\w:-]{0,31}|[\\u4e00-\\u9fa5][\\w\\u4e00-\\u9fa5:-]{0,15})(?:\\s[^<>]*?)?(\\/?)>/gu;\n  function ownTagSet() {\n    const set = new Set(['story', 'scene', 'skill', 'content', 'updatevariable', 'inner_voice']);\n    const table = blockTable();\n    if (table) for (const k of table.keys()) if (typeof k === 'string' && k) set.add(k.toLowerCase());\n    return set;\n  }\n  function maskCode(text) {\n    let coded = String(text).replace(/(`{3,}|~{3,})[\\s\\S]*?(?:\\1|$)|`[^`\\n]*`/gu, (m) => m.replace(/[^\\n]/gu, ' '));\n    const imgRe = chatu8TagPattern();\n    coded = coded.replace(imgRe, (m) => m.replace(/[^\\n]/gu, ' '));\n    if (!coded.includes('<')) return coded;\n    const own = ownTagSet(), stack = [], spans = [];\n    FOREIGN_TOK.lastIndex = 0;\n    for (let m = FOREIGN_TOK.exec(coded); m; m = FOREIGN_TOK.exec(coded)) {\n      const closing = m[1] === '/', name = m[2].toLowerCase(), self = m[3] === '/';\n      if (self || own.has(name) || INLINE_HTML.has(name) || VOID_HTML.has(name)) continue;\n      if (!closing) { stack.push({ name, start: m.index }); continue; }\n      for (let k = stack.length - 1; k >= 0; k -= 1) {\n        if (stack[k].name !== name) continue;\n        spans.push([stack[k].start, m.index + m[0].length]);\n        stack.length = k;\n        break;\n      }\n    }\n    if (!spans.length) return coded;\n    spans.sort((a, b) => a[0] - b[0] || b[1] - a[1]);\n    let out = '', pos = 0;\n    for (const [s, e] of spans) {\n      if (e <= pos) continue;\n      if (s > pos) out += coded.slice(pos, s);\n      const from = Math.max(s, pos);\n      out += coded.slice(from, e).replace(/[^\\n]/gu, ' ');\n      pos = e;\n    }\n    return out + coded.slice(pos);\n  }\n  function blockRanges(masked) {\n    const table = blockTable();\n    if (!table) return [];\n    const names = [...table.keys()].filter((t) => typeof t === 'string' && t);\n    if (!names.length) return [];\n    const open = new RegExp(`^[ \\\\t]*<(${names.map(escRe).join('|')})\\\\s*>`, 'gmu');\n    const out = [];\n    for (let m = open.exec(masked); m; m = open.exec(masked)) {\n      const tag = m[1], from = m.index + m[0].length;\n      const close = new RegExp(`</${escRe(tag)}\\\\s*>`, 'u').exec(masked.slice(from));\n      const innerEnd = close ? from + close.index : masked.length, end = close ? innerEnd + close[0].length : masked.length;\n      out.push({ start: m.index, from, innerEnd, end, tag, closed: !!close });\n      open.lastIndex = end;\n    }\n    return out;\n  }\n  function pendingCut(masked) {\n    let cut = -1;\n    const lt = masked.lastIndexOf('<');\n    if (lt !== -1) {\n      const tail = masked.slice(lt).toLowerCase();\n      const table = blockTable(), tags = table ? TAGS.concat([...table.keys()]) : TAGS;\n      if (!tail.includes('>') && !/\\n/u.test(tail) && (tail === '<' || tail === '</' || tags.some((t) => `<${t}>`.startsWith(tail) || `</${t}>`.startsWith(tail)) || VOICE_HALF.test(tail))) cut = lt;\n    }\n    const brace = masked.lastIndexOf('{');\n    if (brace !== -1 && !/[}\\n]/u.test(masked.slice(brace)) && masked.length - brace <= NAME_LIMIT) cut = cut === -1 ? brace : Math.min(cut, brace);\n    const lineStart = masked.lastIndexOf('\\n') + 1;\n    const only = NAME_ONLY.exec(masked.slice(lineStart));\n    if (only && isName(only[1])) cut = cut === -1 ? lineStart : Math.min(cut, lineStart);\n    return cut;\n  }\n  function closeQuote(line, at) {\n    const open = line[at], close = CLOSE_OF[open];\n    let depth = 0;\n    for (let i = at; i < line.length; i++) {\n      const ch = line[i];\n      if (open === close) { if (i > at && ch === close) return i; }\n      else if (ch === open) depth++;\n      else if (ch === close && --depth === 0) return i;\n    }\n    return -1;\n  }\n  function sayLine(line, masked) {\n    const items = [];\n    let rest = line, restMasked = masked;\n    for (;;) {\n      const m = SAY_START.exec(restMasked);\n      if (!m || !isName(m[1])) break;\n      const quoteAt = m[0].length, end = closeQuote(restMasked, quoteAt);\n      items.push({ type: 'say', name: m[1].trim(), mood: (m[2] || '').trim(), speech: rest.slice(quoteAt + 1, end === -1 ? rest.length : end).trim(), closed: end !== -1 });\n      const after = end === -1 ? rest.length : end + 1;\n      rest = rest.slice(after); restMasked = restMasked.slice(after);\n    }\n    if (!items.length) return null;\n    if (!TRAILING.test(rest)) items.push({ type: 'text', text: rest.trim() });\n    return items;\n  }\n  function textParts(text, masked, out) {\n    let offset = 0;\n    for (const line of text.split(/(?<=\\n)/u)) {\n      const body = line.replace(/\\r?\\n$/u, '');\n      const items = sayLine(body, masked.slice(offset, offset + body.length));\n      if (items) out.push(...items, { type: 'text', text: line.slice(body.length) });\n      else out.push({ type: 'text', text: line });\n      offset += line.length;\n    }\n  }\n  const cells = (inner) => String(inner).split(/[｜|]/u).map((c) => c.trim());\n  const STORY_LAYERS = ['现实主线', '世界γ线', '读档循环', '尼伯龙根幻境', '历史往事', '神话纪元'];\n  function storyFields(inner) {\n    const out = { date: '', layer: '', arc: '', no: null, title: '' };\n    const raw = String(inner).replace(/(当前(?:时间|日期|时层)|当前篇章?|当前幕)\\s*[:：]\\s*/gu, '｜').replace(/\\s{2,}/gu, '｜');\n    for (const cell of cells(raw)) {\n      if (!cell) continue;\n      if (!out.date && /^神话纪元$/u.test(cell)) { out.date = '神话纪元'; continue; }\n      if (!out.layer && STORY_LAYERS.includes(cell)) { out.layer = cell === '现实主线' ? '' : cell; continue; }\n      const act = /^第\\s*([0-9〇零一二两三四五六七八九十]{1,4})\\s*幕[\\s·:：、.\\-—]*(.*)$/u.exec(cell);\n      if (act) { out.no = cnNumber(act[1]); out.title = act[2].trim(); continue; }\n      if (!out.date && (/(?:公元前?|前)?\\s*\\d+\\s*年/u.test(half(cell)) || /^-?\\d{1,6}[-/.]\\d{1,2}[-/.]\\d{1,2}$/u.test(half(cell)))) { out.date = cell; continue; }\n      const both = /^(.+?篇)[\\s·]*第\\s*([0-9〇零一二两三四五六七八九十]{1,4})\\s*幕[\\s·:：、.\\-—]*(.*)$/u.exec(cell);\n      if (both) { out.arc = both[1]; out.no = cnNumber(both[2]); out.title = both[3].trim(); continue; }\n      if (!out.arc && /篇$/u.test(cell)) { out.arc = cell; continue; }\n      if (!out.title) out.title = cell;\n    }\n    return out;\n  }\n  function storyDate(text) {\n    const s = half(String(text || '')).trim();\n    if (!s) return null;\n    if (/^神话纪元$/u.test(s)) return { myth: true };\n    const m = /^(?:公元)?\\s*(前|-)?\\s*(\\d{1,6})\\s*[年\\-/.]\\s*(\\d{1,2})\\s*[月\\-/.]\\s*(\\d{1,2})\\s*日?$/u.exec(s);\n    return m ? { myth: false, bc: !!m[1], y: +m[2], m: +m[3], d: +m[4] } : null;\n  }\n  function skillFields(inner) {\n    const c = cells(inner);\n    if (c.length < 2 || !c[0]) return null;\n    return c.length === 2 ? { who: c[0], kind: '', name: c[1], rank: '', effect: '' } : { who: c[0], kind: c[1], name: c[2] || '', rank: c[3] || '', effect: c.slice(4).join('｜') };\n  }\n  const moodKey = (m) => String(m == null ? '' : m).replace(/\\s+/gu, '');\n  function voiceRanges(text, masked) {\n    const out = [];\n    VOICE_OPEN.lastIndex = 0;\n    for (let m = VOICE_OPEN.exec(masked); m; m = VOICE_OPEN.exec(masked)) {\n      const open = text.slice(m.index, m.index + m[0].length);\n      const attr = (k) => { const r = new RegExp(`\\\\b${k}\\\\s*=\\\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\\\s\"'>]+))`, 'iu').exec(open); return r ? [r[1], r[2], r[3]].find((x) => x != null).trim() : ''; };\n      const from = m.index + m[0].length;\n      const close = /<\\/inner_voice\\s*>/iu.exec(masked.slice(from));\n      const innerEnd = close ? from + close.index : masked.length, end = close ? innerEnd + close[0].length : masked.length;\n      out.push({ start: m.index, from, innerEnd, end, voice: true, name: attr('name') || attr('role'), mood: attr('mood'), closed: !!close });\n      VOICE_OPEN.lastIndex = end;\n    }\n    return out;\n  }\n  function flatParts(text, masked, parts) {\n    const marks = [];\n    TAG_OPEN.lastIndex = 0;\n    for (let m = TAG_OPEN.exec(masked); m; m = TAG_OPEN.exec(masked)) {\n      const tag = m[1].toLowerCase(), from = m.index + m[0].length;\n      const nl = masked.indexOf('\\n', from), lineEnd = nl === -1 ? masked.length : nl;\n      const close = new RegExp(`</${tag}\\\\s*>`, 'iu').exec(masked.slice(from, lineEnd));\n      if (!close && nl === -1) { marks.push({ start: m.index, end: masked.length, part: null }); break; }\n      const innerEnd = close ? from + close.index : lineEnd, end = close ? innerEnd + close[0].length : lineEnd;\n      const inner = text.slice(from, innerEnd).trim();\n      let part = null;\n      if (tag === 'story') { const f = storyFields(inner); if (f.date || f.layer || f.arc || f.no || f.title) part = { type: 'story', fields: f }; }\n      else if (tag === 'scene') { const c = cells(inner); if (c[0] || c[1]) part = { type: 'scene', place: c[0] || '', time: c.slice(1).join(' ') }; }\n      else { const f = skillFields(inner); if (f) part = { type: 'skill', ...f }; }\n      marks.push({ start: m.index, end, part });\n      TAG_OPEN.lastIndex = end;\n    }\n    let cursor = 0;\n    for (const mark of marks) {\n      textParts(text.slice(cursor, mark.start), masked.slice(cursor, mark.start), parts);\n      if (mark.part) parts.push(mark.part);\n      cursor = mark.end;\n    }\n    textParts(text.slice(cursor), masked.slice(cursor), parts);\n  }\n  function parse(raw) {\n    let text = String(raw == null ? '' : raw), masked = maskCode(text);\n    const cut = pendingCut(masked);\n    if (cut !== -1) { text = text.slice(0, cut); masked = masked.slice(0, cut); }\n    const parts = [];\n    let at = 0;\n    const ranges = blockRanges(masked).concat(voiceRanges(text, masked)).sort((a, b) => a.start - b.start);\n    for (const b of ranges) {\n      if (b.start < at) continue;\n      flatParts(text.slice(at, b.start), masked.slice(at, b.start), parts);\n      const inner = text.slice(b.from, b.innerEnd).replace(/^[ \\t]*\\r?\\n/u, '').replace(/\\s+$/u, '');\n      if (!b.voice) parts.push({ type: 'block', tag: b.tag, inner, closed: b.closed });\n      else {\n        const body = inner.replace(/^\\$\\{\\s*/u, '').replace(/\\s*\\}$/u, '').trim();\n        if (b.name && (body || !b.closed)) parts.push({ type: 'voice', name: b.name, mood: b.mood, body, closed: b.closed });\n        else flatParts(inner, maskCode(inner), parts);\n      }\n      at = b.end;\n    }\n    flatParts(text.slice(at), masked.slice(at), parts);\n    const merged = [];\n    let last = null, lastMood = '';\n    for (const part of parts) {\n      if (part.type === 'text') {\n        if (!part.text) continue;\n        const prev = merged[merged.length - 1];\n        if (prev && prev.type === 'text') prev.text += part.text; else merged.push({ ...part });\n        if (part.text.trim()) last = null;\n      } else if (part.type === 'say') {\n        const k = moodKey(part.mood), same = last === part.name;\n        merged.push({ ...part, cont: same && !(k && k !== lastMood) });\n        lastMood = k || (same ? lastMood : '');\n        last = part.name;\n      } else { merged.push(part); last = null; }\n    }\n    return { parts: merged, cut: cut !== -1 };\n  }\n  function has(text) {\n    const value = maskCode(String(text == null ? '' : text));\n    if (/<\\/?(?:story|scene|skill)\\s*>/iu.test(value)) return true;\n    if (blockRanges(value).length || /<inner_voice\\b/iu.test(value)) return true;\n    for (const m of value.matchAll(new RegExp(INLINE_NAME, 'gu'))) if (isName(m[1])) return true;\n    return pendingCut(value) !== -1;\n  }\n\n  /* ═══════════════ 4. 认人：角色色号、165 套头像与裁剪、伪装防剧透遮罩、血统边框色 ═══════════════ */\n  function context(env) {\n    const e = env || {};\n    const stat = e.stat || null;\n    const catalog = e.catalog || null;\n    const aliases = (catalog && catalog.aliases) || {};\n    const vol = (stat && stat.时空 && String(stat.时空.当前卷 ?? '')) || null;\n    const hero = (stat && stat.主角) || null;\n    const hudFaces = readHudFaces(e);\n    const maskOn = !(stat && stat.设置 && stat.设置.沉浸遮罩 === false);\n\n    // 别名 → 唯一人物ID 映射\n    const aliasMap = new Map();\n    for (const [al, ids] of entries(aliases)) {\n      if (Array.isArray(ids) && ids.length === 1 && ids[0]) aliasMap.set(al, ids[0]);\n    }\n    const EXTRA_CANON = {\n      凯撒: '恺撒·加图索', 恺撒: '恺撒·加图索', 绘梨衣: '上杉绘梨衣', 诺诺: '陈墨瞳',\n      '路鸣泽(堂弟)': '路鸣泽·堂弟', '路鸣泽（堂弟）': '路鸣泽·堂弟', 魔鬼路鸣泽: '路鸣泽',\n      耶梦加德: '夏弥', 耶梦加得: '夏弥', 老唐: '诺顿', 橘政宗: '赫尔佐格', 邦达列夫: '赫尔佐格',\n      风间琉璃: '源稚女', 昂热: '希尔伯特·让·昂热', 芬格尔: '芬格尔·冯·弗林斯',\n      施耐德: '冯·施耐德', 曼斯: '曼斯·龙德施泰特', 帕西: '帕西·加图索', 守夜人: '弗拉梅尔',\n      蕾娜塔: '零', Renata: '零', 麻衣: '酒德麻衣', 亚纪: '酒德亚纪', 樱: '矢吹樱', 小天女: '苏晓樯',\n    };\n    function canonId(raw) {\n      const n = String(raw || '').trim();\n      if (!n) return '';\n      if (hero && (n === hero.姓名 || (hero.原作ID && n === hero.原作ID) || (Array.isArray(hero.别名) && hero.别名.includes(n)))) {\n        return hero.姓名 || hero.原作ID || n;\n      }\n      if (stat && stat.人物 && stat.人物[n]) return n;\n      if (stat && stat.人物归档 && stat.人物归档[n]) return n;\n      if (EXTRA_CANON[n]) return EXTRA_CANON[n];\n      if (aliasMap.has(n)) return aliasMap.get(n);\n      return n;\n    }\n    const heroId = hero && (hero.姓名 || hero.原作ID) ? (hero.姓名 || hero.原作ID) : null;\n    function isHeroName(raw) {\n      const n = String(raw || '').trim();\n      if (!hero || !n) return false;\n      if (n === hero.姓名 || (hero.原作ID && n === hero.原作ID)) return true;\n      if (Array.isArray(hero.别名) && hero.别名.includes(n)) return true;\n      return canonId(n) === heroId;\n    }\n\n    // 构建伪装角色防剧透投影（与 状态栏样稿.html & 龙族ZOD 投影.js 一致）\n    const disguised = new Map(); // actorKey -> { raw, show, surfaceSpecies, surfaceRating }\n    const conceal = [];\n    const secretTokens = new Set();\n    if (stat && maskOn) {\n      for (const pool of [stat.人物, stat.人物归档]) {\n        for (const [key, a] of entries(pool)) {\n          if (!a || typeof a !== 'object') continue;\n          const baseId = a.原作ID || a.姓名 || key;\n          const isDual = !!(a.原作档案 && a.原作档案.双重真身) || DUAL_ACTORS.has(baseId) || DUAL_ACTORS.has(key);\n          const pairKey = `${baseId}:${a.表层姓名 || ''}`;\n          const hasDiffSurface = !!(a.表层姓名 && a.表层姓名 !== (a.姓名 || key) && !NICKNAME_PAIRS.has(pairKey));\n          const hasHidden = isDual || !!(a.表层种属 || a.表层战力) || hasDiffSurface;\n          const known = !hasHidden || a.揭晓 === true || (Array.isArray(a.知情者) && (a.知情者.includes('主角') || (heroId && a.知情者.includes(heroId))));\n          if (known) continue;\n          const show = a.表层姓名 || ({ 诺顿: '老唐', 赫尔佐格: String(vol || '') === '0' ? '邦达列夫' : '橘政宗', 源稚女: '风间琉璃', 耶梦加得: '夏弥' }[baseId]) || key;\n          const surfSp = a.表层种属 || (show === '夏弥' ? '混血种 · A级' : show === '老唐' ? '人类' : show === '橘政宗' ? '混血种 · A级' : show === '风间琉璃' ? '混血种 · 皇血' : '混血种');\n          const surfRt = (surfSp.match(/(超限|[SABCDEF])级?/u) || [])[1] || '未知';\n          disguised.set(key, { raw: a, show, surfaceSpecies: surfSp, surfaceRating: surfRt });\n          if (baseId !== key) disguised.set(baseId, { raw: a, show, surfaceSpecies: surfSp, surfaceRating: surfRt });\n          disguised.set(show, { raw: a, show, surfaceSpecies: surfSp, surfaceRating: surfRt });\n          const secrets = new Set([key, a.原作ID, a.姓名]);\n          for (const [al, ids] of entries(aliases)) {\n            if (Array.isArray(ids) && ids.length === 1 && (ids[0] === key || ids[0] === baseId)) secrets.add(al);\n          }\n          if (show === '夏弥') { secrets.add('耶梦加得'); secrets.add('耶梦加德'); }\n          if (show === '芬格尔') secrets.add('肯德基先生');\n          if (show === '橘政宗') { secrets.add('赫尔佐格'); secrets.add('王将'); }\n          if (show === '老唐') secrets.add('诺顿');\n          for (const tok of secrets) {\n            if (tok && tok !== show && [...tok].length >= 2 && !show.includes(tok)) {\n              secretTokens.add(tok);\n              conceal.push([tok, show]);\n            }\n          }\n        }\n      }\n      conceal.sort((a, b) => b[0].length - a[0].length);\n    }\n\n    function concealText(s) {\n      let out = String(s == null ? '' : s);\n      if (!conceal.length || !out) return out;\n      for (const [tok, safe] of conceal) {\n        if (!tok || !out.includes(tok)) continue;\n        if (tok === '诺顿') out = out.replace(/诺顿(?!馆)/gu, () => safe);\n        else if (tok === '赫尔佐格') out = out.replace(/(老?)赫尔佐格(博士)?/gu, (m, pre, suf) => (pre || (safe === '邦达列夫' && suf) ? m : safe + (suf || '')));\n        else out = out.split(tok).join(safe);\n      }\n      return out;\n    }\n\n    function findRawPerson(name) {\n      if (!stat) return null;\n      const n = String(name || '').trim();\n      if (isHeroName(n)) return Object.assign({ __isHero: true, 姓名: hero.姓名 || n }, hero);\n      const cid = canonId(n);\n      for (const pool of [stat.人物, stat.人物归档]) {\n        if (!pool) continue;\n        if (pool[n]) return Object.assign({ __key: n, 姓名: pool[n].姓名 || n }, pool[n]);\n        if (cid && pool[cid]) return Object.assign({ __key: cid, 姓名: pool[cid].姓名 || cid }, pool[cid]);\n        for (const [k, a] of entries(pool)) {\n          if (a && (a.姓名 === n || a.表层姓名 === n || a.原作ID === n || (cid && a.原作ID === cid))) {\n            return Object.assign({ __key: k, 姓名: a.姓名 || k }, a);\n          }\n        }\n      }\n      return null;\n    }\n\n    function maskInfo(name, p) {\n      const n = String(name || '').trim();\n      if (disguised.has(n)) return disguised.get(n);\n      if (p && p.__key && disguised.has(p.__key)) return disguised.get(p.__key);\n      if (p && p.原作ID && disguised.has(p.原作ID)) return disguised.get(p.原作ID);\n      const cid = canonId(n);\n      if (cid && disguised.has(cid)) return disguised.get(cid);\n      return null;\n    }\n\n    function shown(name) {\n      const n = String(name || '').trim();\n      if (!n) return '';\n      if (isHeroName(n)) return hero.姓名 || n;\n      const p = findRawPerson(n);\n      const m = maskInfo(n, p);\n      if (m) return m.show;\n      if (p && p.表层姓名 && NICKNAME_PAIRS.has(`${p.__key || p.原作ID || p.姓名}:${p.表层姓名}`) && n === p.表层姓名) return n;\n      return concealText(n);\n    }\n\n    function idOf(name) {\n      const n = String(name || '').trim();\n      if (isHeroName(n)) return heroId || n;\n      const p = findRawPerson(n);\n      const m = maskInfo(n, p);\n      if (m) return 'public:' + m.show;\n      return canonId(n) || n;\n    }\n\n    function tone(name) {\n      if (isHeroName(name)) return 'hero';\n      const id = idOf(name);\n      let hash = 2166136261;\n      for (const ch of id) { hash ^= ch.codePointAt(0); hash = Math.imul(hash, 16777619); }\n      return String((hash >>> 0) % 8);\n    }\n\n    function groupOfName(n) {\n      if (!n) return null;\n      if (SKIN_GROUPS[n]) return n;\n      const al = CHAR_GROUP_ALIAS[n];\n      return al && SKIN_GROUPS[al] ? al : null;\n    }\n\n    // 解析头像候选队列 + 可选 1:1 自定义裁剪框（完全同步状态栏 localStorage['lz-dragon-raja-hud-v5'].faces）\n    function avatarInfo(name) {\n      const n = String(name || '').trim();\n      const isHero = isHeroName(n);\n      const p = findRawPerson(n);\n      const m = maskInfo(n, p);\n      const disp = m ? m.show : (isHero ? (hero.姓名 || n) : (p ? (p.姓名 || n) : n));\n      const faceKeys = [];\n      const pushKey = (k) => { if (k && !faceKeys.includes(k)) faceKeys.push(k); };\n      const pushNpcAndPublic = (nm) => {\n        if (!nm) return;\n        pushKey('npc:' + nm);\n        pushKey('public:' + nm);\n      };\n      if (isHero) {\n        pushKey('hero:' + disp);\n        pushKey('hero:' + n);\n        if (hero && hero.姓名) pushKey('hero:' + hero.姓名);\n        if (hero && hero.原作ID) {\n          pushKey('hero:' + hero.原作ID);\n          pushNpcAndPublic(hero.原作ID);\n        }\n        pushNpcAndPublic(disp);\n      } else if (m) {\n        pushKey('public:' + m.show);\n        pushKey('npc:' + m.show);\n      } else {\n        const seeds = [disp, canonId(n), n, p && p.姓名, p && p.原作ID, p && p.__key].filter(Boolean);\n        for (const sName of seeds) {\n          pushNpcAndPublic(sName);\n          const cid = canonId(sName);\n          if (cid) pushNpcAndPublic(cid);\n          const grp = groupOfName(sName) || (cid ? groupOfName(cid) : null);\n          if (grp) {\n            pushNpcAndPublic(grp);\n            for (const mem of GROUP_MEMBERS[grp] || []) pushNpcAndPublic(mem);\n            const gcid = canonId(grp);\n            if (gcid) pushNpcAndPublic(gcid);\n          }\n        }\n      }\n      let ownSpec = null;\n      for (const fk of faceKeys) {\n        if (hudFaces && hudFaces[fk]) { ownSpec = hudFaces[fk]; break; }\n      }\n      if (ownSpec && ownSpec.none) return { urls: [], crop: null };\n      const urls = [];\n      let crop = null;\n      if (ownSpec && ownSpec.url) {\n        urls.push(ownSpec.url);\n        if (Array.isArray(ownSpec.urlCrop) && ownSpec.urlCrop.length === 3) crop = { url: ownSpec.url, box: ownSpec.urlCrop };\n      }\n      if (ownSpec && ownSpec.defKey && DEFAULT_ONLY_AVATARS[ownSpec.defKey]) {\n        urls.push(...ghUrls(DEFAULT_ONLY_AVATARS[ownSpec.defKey]));\n      }\n      if (ownSpec && ownSpec.skinId && SKIN_IDS.has(ownSpec.skinId)) {\n        urls.push(...ghUrls('avatars/skins/' + ownSpec.skinId + '.webp'));\n      }\n      // 外部 chosen 覆盖兼容\n      const chosen = e.chosen || {};\n      const chHit = chosen[disp] || chosen[n];\n      if (chHit && chHit.src) urls.push(chHit.src);\n\n      const candidateNames = m\n        ? [m.show]\n        : isHero\n          ? [hero && hero.原作ID, disp, ...(Array.isArray(hero && hero.别名) ? hero.别名 : [])].filter(Boolean)\n          : [n, disp, p && p.原作ID, p && p.姓名, p && p.表层姓名, canonId(n)].filter(Boolean);\n      // 注意：若角色已揭晓且直呼“耶梦加得”，优先匹配耶梦加得组；若写“夏弥”则匹配夏弥组\n      for (const cn of candidateNames) {\n        const grp = groupOfName(cn);\n        if (grp && SKIN_GROUPS[grp] && SKIN_GROUPS[grp][0]) {\n          urls.push(...ghUrls('avatars/skins/' + SKIN_GROUPS[grp][0] + '.webp'));\n          break;\n        }\n      }\n      for (const cn of candidateNames) {\n        if (DEFAULT_ONLY_AVATARS[cn]) {\n          urls.push(...ghUrls(DEFAULT_ONLY_AVATARS[cn]));\n          break;\n        }\n      }\n      if (isHero && e.persona) urls.push(e.persona);\n      return { urls: [...new Set(urls.filter(Boolean))], crop };\n    }\n\n    function rim(name) {\n      const n = String(name || '').trim();\n      const p = findRawPerson(n);\n      const m = maskInfo(n, p);\n      if (m) return rimByProfile(m.surfaceSpecies, '未知', m.surfaceRating);\n      if (p) {\n        const archSp = p.原作档案 && p.原作档案.种属;\n        const hit = rimByProfile(p.种属 || archSp, p.世代, p.评级) || (archSp ? rimByProfile(archSp, p.世代, p.评级) : null);\n        if (hit) return hit;\n      }\n      // 无变量档案时的原著常见角色静态兜底（绝不泄露未入档之外的隐藏身份）\n      const cid = canonId(n);\n      if (['黑王尼德霍格', '白王'].includes(cid)) return TIER_PALETTE.divine.color;\n      if (['诺顿', '康斯坦丁', '耶梦加得', '芬里厄', '奥丁', '路鸣泽', '李雾月'].includes(n) || ['康斯坦丁', '芬里厄', '奥丁', '路鸣泽', '李雾月'].includes(cid)) return TIER_PALETTE.gold.color;\n      if (['路明非', '希尔伯特·让·昂热', '昂热', '上杉绘梨衣', '绘梨衣', '源稚生', '上杉越', '楚天骄', '梅涅克·卡塞尔', '路麟城'].includes(cid)) return TIER_PALETTE.crimson.color;\n      if (['楚子航', '恺撒·加图索', '陈墨瞳', '夏弥', '零', '酒德麻衣', '苏恩曦', '矢吹樱', '苏茜', '帕西·加图索', '风间琉璃', '源稚女'].includes(cid)) return TIER_PALETTE.purple.color;\n      if (['陈雯雯', '苏晓樯', '柳淼淼', '赵孟华', '路谷城', '婶婶', '路鸣泽·堂弟', '老唐'].includes(cid) || n === '老唐') return TIER_PALETTE.silver.color;\n      return null;\n    }\n\n    // 叙述无括号自动扫名词表：严格限制字数 ≥ 2、排除歧义泛称，且绝不把未揭晓真名放进公开高亮词表\n    const known = new Set();\n    const pushKnown = (nm) => {\n      const s = String(nm || '').trim();\n      if (!s || [...s].length < 2) return;\n      if (AMBIGUOUS_BARE_NAMES.has(s)) return;\n      if (secretTokens.has(s)) return;\n      if (/[()（）/]/u.test(s)) return;\n      known.add(s);\n    };\n    if (hero && hero.姓名) pushKnown(hero.姓名);\n    for (const [k, a] of entries(stat && stat.人物)) {\n      const m = maskInfo(k, a);\n      if (m) { pushKnown(m.show); continue; }\n      pushKnown(k);\n      if (a && a.姓名) pushKnown(a.姓名);\n      if (a && a.表层姓名) pushKnown(a.表层姓名);\n    }\n    for (const k of Object.keys(SKIN_GROUPS)) if (!secretTokens.has(k)) pushKnown(k);\n    for (const k of Object.keys(CHAR_GROUP_ALIAS)) if (!secretTokens.has(k)) pushKnown(k);\n    for (const k of Object.keys(DEFAULT_ONLY_AVATARS)) if (!secretTokens.has(k)) pushKnown(k);\n    for (const [al, ids] of entries(aliases)) {\n      if (Array.isArray(ids) && ids.length === 1 && !secretTokens.has(al) && !secretTokens.has(ids[0])) pushKnown(al);\n    }\n    const list = [...known].sort((a, b) => b.length - a.length);\n    const finder = new RegExp(INLINE_NAME + (list.length ? '|(' + list.map(escRe).join('|') + ')' : ''), 'gu');\n\n    return {\n      env: e, stat, vol, hero, heroId, isHeroName, idOf, findRawPerson, maskInfo,\n      tone, avatarInfo, rim, finder, shown, concealText,\n    };\n  }\n\n  function nameGlyphs(name) {\n    const chars = [...String(name == null ? '' : name)];\n    let marked;\n    if (/^[A-Za-z]/u.test(chars[0] || '')) marked = [0];\n    else {\n      const counted = chars.map((ch, i) => (SEP.test(ch) ? -1 : i)).filter((i) => i !== -1);\n      marked = counted.length <= 1 ? counted : counted.filter((_, k) => k % 2 === 0 && k < counted.length - 1);\n    }\n    return chars.map((ch, i) => ({ ch, hi: marked.includes(i) }));\n  }\n  function nameTag(name, ctx) {\n    const disp = ctx.shown(name);\n    return h('span', { class: 'lzp-name', 'data-lzp-tone': ctx.tone(name), 'data-id': ctx.idOf(name) },\n      nameGlyphs(disp).map(({ ch, hi }) => (hi ? h('b', { text: ch }) : ch)));\n  }\n\n  /* ═══════════════ 5. 龙族六类能力签解析（查 stat_data 优先，内置言灵表辅助，正文补写兜底） ═══════════════ */\n  function skillKind(raw) {\n    const s = String(raw || '').replace(/\\s+/gu, '');\n    if (/言灵/u.test(s)) return { kind: 'spell', label: s || '言灵', glyph: '言' };\n    if (/暴血|爆血|皇血|鬼化|血统|黄金瞳|神格面具/u.test(s)) return { kind: 'blood', label: s || '血统爆发', glyph: '血' };\n    if (/龙躯|龙化|龙形|双生融合|龙王真身|八岐|茧化/u.test(s)) return { kind: 'dragon', label: s || '龙躯解放', glyph: '龙' };\n    if (/炼金|武装|名器|七宗罪|矩阵|贤者之石|装备|武器/u.test(s)) return { kind: 'alchemy', label: s || '炼金武装', glyph: '炼' };\n    if (/权柄|王座/u.test(s)) return { kind: 'pact', label: s || '王座权柄', glyph: '权' };\n    if (/契约|交易|融合/u.test(s)) return { kind: 'pact', label: s || '生命契约', glyph: '契' };\n    if (/秘术|体术|刀术|剑术|枪术|格斗|战技|狙击/u.test(s)) return { kind: 'art', label: s || '秘术体术', glyph: '术' };\n    return { kind: 'other', label: s || '能力', glyph: '技' };\n  }\n  const cleanSpellName = (n) => String(n || '').replace(/^言灵[·・:：\\-\\s]*/u, '').trim();\n  const sameName = (a, b) => !!a && !!b && (a === b || a.includes(b) || b.includes(a));\n\n  function resolveSkill(tag, ctx) {\n    const k = skillKind(tag.kind);\n    const pRaw = ctx.findRawPerson(tag.who);\n    const m = ctx.maskInfo(tag.who, pRaw);\n    // 未揭晓伪装角色不可通过 <skill> 反向扒取其后台隐藏的龙王权柄或真身档案字段\n    const p = m ? null : pRaw;\n    const said = parseSaidTier(tag.rank);\n    const rawName = String(tag.name || '').trim();\n    const spKey = cleanSpellName(rawName);\n    const out = {\n      who: tag.who, kind: k.kind, label: k.label, glyph: k.glyph,\n      name: rawName, sub: '', look: null, meta: [], effect: '', cost: '', loose: false,\n    };\n    let hit = false;\n\n    const tryMatchSpell = () => {\n      const dict = p && p.言灵;\n      const found = entries(dict).find(([n, v]) => cleanSpellName(n) === spKey || cleanSpellName(v && v.名称) === spKey)\n        || entries(dict).find(([n, v]) => sameName(cleanSpellName(n), spKey) || sameName(cleanSpellName(v && v.名称), spKey));\n      const book = SPELL_BOOK[spKey] || null;\n      if (!found && !book && k.kind !== 'spell') return false;\n      out.kind = 'spell';\n      out.glyph = '言';\n      out.label = k.kind === 'spell' ? k.label : '言灵';\n      if (found) {\n        hit = true;\n        const [fn, svObj] = found;\n        const seq = svObj.序列 != null ? svObj.序列 : (Array.isArray(svObj.候选序列) && svObj.候选序列.length ? svObj.候选序列[0] : (book ? book.seq : null));\n        const lineage = svObj.王系 || (book ? book.lineage : '');\n        const danger = svObj.危险等级 || (svObj.高危 ? '高危' : (book && book.danger) || '');\n        out.name = '言灵·' + cleanSpellName(svObj.名称 || fn || spKey);\n        out.sub = lineage;\n        out.look = tierBySpell(seq, svObj.高危 || (book && book.high), danger, lineage);\n        if (seq != null) out.meta.push({ bold: `序列 ${seq}` });\n        else out.meta.push({ bold: lineage ? lineage : '无序列言灵' });\n        if (danger) out.meta.push({ text: danger });\n        if (svObj.领域半径 > 0) out.meta.push({ text: `半径 ${svObj.领域半径}m` });\n        if (svObj.开发度 > 0) out.meta.push({ text: `开发度 ${Math.round(svObj.开发度)}%` });\n        out.effect = svObj.效果 || (book ? book.effect : '');\n        out.cost = svObj.代价 || '';\n        return true;\n      }\n      if (book) {\n        hit = true;\n        out.name = '言灵·' + spKey;\n        out.sub = book.lineage || '';\n        out.look = tierBySpell(book.seq, book.high, book.danger, book.lineage);\n        out.meta.push({ bold: book.seq != null ? `序列 ${book.seq}` : (book.lineage || '特殊言灵') });\n        if (book.danger) out.meta.push({ text: book.danger });\n        out.effect = book.effect || '';\n        return true;\n      }\n      if (spKey) out.name = /^言灵/u.test(rawName) ? rawName : '言灵·' + spKey;\n      return false;\n    };\n\n    const tryMatchAlchemy = () => {\n      const gear = p && p.装备;\n      const found = entries(gear).find(([n, w]) => n === rawName || (w && w.名称 === rawName))\n        || entries(gear).find(([n, w]) => sameName(n, rawName) || sameName(w && w.名称, rawName));\n      if (!found) return false;\n      hit = true;\n      const [gn, w] = found;\n      out.kind = 'alchemy';\n      out.glyph = '炼';\n      out.label = k.kind === 'alchemy' ? k.label : '炼金武装';\n      out.name = w.名称 || gn;\n      out.sub = w.类别 || '';\n      const qTier = TIER_PALETTE[QUALITY_TIER[w.品质] || 'amber'];\n      out.look = qTier;\n      if (w.品质) out.meta.push({ bold: w.品质 });\n      if (Array.isArray(w.破防) && w.破防.length) out.meta.push({ text: '破防：' + w.破防.join(' / ') });\n      if (w.弹药) out.meta.push({ text: '弹药：' + w.弹药 });\n      if (w.发挥 > 0 && w.发挥 < 100) out.meta.push({ text: `发挥 ${Math.round(w.发挥)}%` });\n      out.effect = w.附加效果 || '';\n      return true;\n    };\n\n    const tryMatchPact = () => {\n      const pacts = p && p.契约;\n      const auths = p && p.权柄;\n      const fp = entries(pacts).find(([n, c]) => sameName(n, rawName) || sameName(c && c.模板, rawName));\n      if (fp) {\n        hit = true;\n        const [pn, c] = fp;\n        out.kind = 'pact';\n        out.glyph = '契';\n        out.label = '生命契约';\n        out.name = rawName || c.模板 || pn;\n        out.sub = c.对象 ? '契约对象 · ' + ctx.concealText(c.对象) : '';\n        out.look = c.终极协同 ? TIER_PALETTE.divine : TIER_PALETTE.gold;\n        out.meta.push({ bold: c.终极协同 ? '终极协同' : (c.模板 || '生命契约') });\n        if (c.总份额 > 0) out.meta.push({ text: `已付 ${c.已付 || 0}/${c.总份额}` });\n        if (c.融合程度 > 0) out.meta.push({ text: `融合度 ${Math.round(c.融合程度)}%` });\n        out.effect = c.条款 || '';\n        out.cost = c.代价 || '';\n        return true;\n      }\n      const fa = entries(auths).find(([n]) => sameName(n, rawName));\n      if (fa) {\n        hit = true;\n        const [an, a] = fa;\n        out.kind = 'pact';\n        out.glyph = '权';\n        out.label = '王座权柄';\n        out.name = rawName || an;\n        out.look = TIER_PALETTE.gold;\n        out.meta.push({ bold: '权柄解放' });\n        if (a.方向 && a.方向 !== '全局') out.meta.push({ text: a.方向 });\n        out.effect = a.条件 ? '条件：' + a.条件 : '';\n        out.cost = a.代价 || '';\n        return true;\n      }\n      return false;\n    };\n\n    const tryMatchArt = () => {\n      const arts = p && p.秘术与体术;\n      const fa = entries(arts).find(([n]) => n === rawName) || entries(arts).find(([n]) => sameName(n, rawName));\n      if (!fa) return false;\n      hit = true;\n      const [an, a] = fa;\n      out.kind = 'art';\n      out.glyph = '术';\n      out.label = k.kind === 'art' ? k.label : '秘术体术';\n      out.name = rawName || an;\n      out.sub = a.来源 || '';\n      out.look = a.熟练度 >= 85 ? TIER_PALETTE.purple : TIER_PALETTE.amber;\n      if (a.阶段) out.meta.push({ bold: a.阶段 });\n      else if (a.熟练度 > 0) out.meta.push({ bold: `熟练度 ${Math.round(a.熟练度)}%` });\n      if (Array.isArray(a.分支) && a.分支.length) out.meta.push({ text: a.分支.join(' · ') });\n      out.effect = a.说明 || '';\n      return true;\n    };\n\n    const tryMatchBloodOrDragon = () => {\n      if (k.kind === 'blood') {\n        const depthMatch = /(一度|二度|三度|四度)/u.exec(rawName + k.label) || (p && p.暴血 && p.暴血 !== '未开启' ? [null, p.暴血] : null);\n        if (depthMatch || /皇血|鬼化|神格面具|黄金瞳/u.test(rawName + k.label)) {\n          if (p) hit = true;\n          const depth = depthMatch ? depthMatch[1] : '';\n          out.look = /四度|神格|皇血/u.test(rawName + depth) ? TIER_PALETTE.gold : /三度|二度/u.test(depth) ? TIER_PALETTE.crimson : TIER_PALETTE.purple;\n          out.meta.push({ bold: /皇血/u.test(rawName + k.label) ? '皇血临界解放' : depth ? `${depth}暴血` : '血统临界激发' });\n          if (p && p.血统判定 && p.血统判定.有效纯度 != null) out.meta.push({ text: `有效纯度 ${Math.round(p.血统判定.有效纯度)}%` });\n          if (p && p.血统 && p.血统.侵蚀度 > 0) out.meta.push({ text: `侵蚀度 ${Math.round(p.血统.侵蚀度)}%` });\n          return true;\n        }\n      }\n      if (k.kind === 'dragon') {\n        if (p) hit = true;\n        const isTwin = /双生|合体/u.test(rawName + k.label) || !!(p && p.双生融合);\n        out.look = isTwin ? TIER_PALETTE.divine : TIER_PALETTE.gold;\n        out.meta.push({ bold: isTwin ? '双生合体神躯' : (p && p.世代 && p.世代 !== '未知' ? `${p.世代}龙躯` : '纯血龙躯解放') });\n        if (p && p.王座主场) out.meta.push({ text: '王座主场' });\n        return true;\n      }\n      return false;\n    };\n\n    if (k.kind === 'spell') tryMatchSpell();\n    else if (k.kind === 'alchemy') tryMatchAlchemy();\n    else if (k.kind === 'pact') tryMatchPact();\n    else if (k.kind === 'art') tryMatchArt();\n    else if (k.kind === 'blood' || k.kind === 'dragon') tryMatchBloodOrDragon();\n    else {\n      tryMatchSpell() || tryMatchAlchemy() || tryMatchPact() || tryMatchArt();\n    }\n\n    if (!out.look && said) {\n      out.look = said;\n      if (said.text) out.meta.unshift({ bold: said.text });\n      out.loose = true;\n    } else if (said && said.text && !out.meta.length) {\n      out.meta.push({ bold: said.text });\n      if (!hit) out.loose = true;\n    }\n    if (!out.effect && tag.effect) {\n      out.effect = tag.effect;\n      if (!hit) out.loose = true;\n    }\n    if (!hit && !out.loose && (tag.rank || tag.effect)) out.loose = true;\n    if (!out.look) {\n      const fallbackColor = ctx.rim(tag.who);\n      if (fallbackColor) out.look = { color: fallbackColor, dark: fallbackColor === TIER_PALETTE.obsidian.color, band: '' };\n    }\n    return out;\n  }\n\n  /* ═══════════════ 6. 渲染节点（严格对齐三主题画卷与书卷无框对白） ═══════════════ */\n  const VOL_MARK = { '0': '史', '1': '壹', '2': '贰', '3': '叁', '4A': '肆', '4B': '肆', '5A': '伍' };\n  const two = (v) => String(v).padStart(2, '0');\n\n  function storyCard(fields, ctx, key) {\n    const act = ctx.env.acts && ctx.env.acts.resolve ? ctx.env.acts.resolve({ arc: fields.arc, no: fields.no, title: fields.title, vol: ctx.vol }) : null;\n    const known = !!(act && act.known);\n    const vol = String((act && act.vol) || ctx.vol || '');\n    const ymd = storyDate(fields.date);\n    const no = known ? act.no : fields.no;\n    const mark = VOL_MARK[vol] || '卷';\n    const statLayer = ctx.stat && ctx.stat.时空 && ctx.stat.时空.时层;\n    const layer = fields.layer || (statLayer && statLayer !== '现实主线' && (!ymd || !ymd.myth || statLayer !== '神话纪元') ? statLayer : '');\n    const dateTxt = ymd\n      ? (ymd.myth ? '神话纪元' : `公元${ymd.bc ? '前 ' : ' '}${ymd.y}年${two(ymd.m)}月${two(ymd.d)}日`)\n      : fields.date;\n    const t = ctx.env.playAt ? ctx.env.playAt(key) : null;\n    return h('div', { class: 'lzp lzp-story', 'data-known': String(known), 'data-play': t != null ? true : null, style: { '--lzp-t': t != null ? `-${t.toFixed(2)}s` : null } },\n      h('span', { class: 'lzp-st-mark', 'aria-hidden': 'true', text: mark }),\n      h('span', { class: 'lzp-st-main' },\n        h('span', { class: 'lzp-st-top' },\n          dateTxt ? h('span', { class: 'lzp-st-date', text: dateTxt }) : null,\n          layer ? h('span', { class: 'lzp-st-layer', text: layer }) : null,\n          (known ? act.arc : fields.arc) ? h('span', { text: known ? act.arc : fields.arc }) : null),\n        h('strong', { class: 'lzp-st-title', text: ctx.concealText((known ? act.title : fields.title) || (no ? `第${cnOrdinal(no)}幕` : '')) })),\n      no ? h('span', { class: 'lzp-st-no' },\n        h('span', { class: 'lzp-st-no-lbl' }, h('b', { text: `第${cnOrdinal(no)}幕` }), known ? h('small', { text: '本篇' }) : null),\n        known ? h('span', { class: 'lzp-st-no-dig' }, h('em', { text: two(act.at) }), h('span', { text: '/' + two(act.of) })) : null) : null,\n      h('i', { class: 'lzp-st-div', 'aria-hidden': 'true' }));\n  }\n\n  function sceneLine(part, ctx) {\n    return h('div', { class: 'lzp lzp-scene' },\n      h('i', { class: 'lzp-sc-rule', 'aria-hidden': 'true' }),\n      h('span', { class: 'lzp-sc-tag' }, h('span', { class: 'lzp-sr', text: '转场：' }), part.place ? h('b', { text: ctx.concealText(part.place) }) : null, part.time ? h('small', { text: ctx.concealText(part.time) }) : null),\n      h('i', { class: 'lzp-sc-rule', 'aria-hidden': 'true' }));\n  }\n\n  function face(rawName, dispName, ctx) {\n    const info = ctx.avatarInfo(rawName), rim = ctx.rim(rawName);\n    const glyph = () => [h('i', { class: 'lzp-face-ring', 'aria-hidden': 'true' }), h('b', { text: ([...dispName].find((ch) => !SEP.test(ch)) || '?').toUpperCase() })];\n    const inner = h('span', { class: 'lzp-face-in' });\n    const queue = info.urls.slice();\n    if (!queue.length) {\n      add(inner, glyph());\n    } else {\n      const img = h('img', { alt: '', decoding: 'async', draggable: 'false', referrerpolicy: 'no-referrer' });\n      const loadNext = () => {\n        const nextUrl = queue.shift();\n        if (!nextUrl) { inner.replaceChildren(...glyph()); return; }\n        img.onerror = loadNext;\n        img.onload = () => {\n          if (info.crop && info.crop.url === nextUrl) applyFaceCrop(img, info.crop.box);\n          else img.removeAttribute('style');\n        };\n        img.src = nextUrl;\n      };\n      inner.append(img);\n      loadNext();\n    }\n    return h('span', { class: 'lzp-face', 'aria-hidden': 'true', style: { '--lzp-rim': rim } },\n      inner,\n      h('span', { class: 'lzp-face-ticks', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i')));\n  }\n\n  function sayRow(part, ctx) {\n    const me = ctx.isHeroName(part.name);\n    const disp = ctx.shown(part.name);\n    const moodTxt = part.mood ? ctx.concealText(part.mood) : '';\n    const speechTxt = ctx.concealText(part.speech);\n    return h('div', { class: 'lzp lzp-say', 'data-side': me ? 'me' : 'them', 'data-cont': part.cont || null, 'data-lzp-tone': ctx.tone(part.name), 'data-mood': moodTxt || null },\n      part.cont ? h('span', { class: 'lzp-gap', 'aria-hidden': 'true' }) : face(part.name, disp, ctx),\n      h('div', { class: 'lzp-col' },\n        part.cont\n          ? (moodTxt ? h('span', { class: 'lzp-say-hd' }, h('span', { class: 'lzp-sr', text: disp + '：' }), h('span', { class: 'lzp-mood', text: moodTxt })) : h('span', { class: 'lzp-sr', text: disp + '：' }))\n          : h('span', { class: 'lzp-say-hd' }, nameTag(part.name, ctx), moodTxt ? h('span', { class: 'lzp-mood', text: moodTxt }) : null),\n        h('p', { class: 'lzp-bubble' }, h('i', { class: 'lzp-say-bar', 'aria-hidden': 'true' }), speechTxt, part.closed ? null : h('i', { class: 'lzp-caret', 'aria-hidden': 'true' }), h('i', { class: 'lzp-say-ul', 'aria-hidden': 'true' }))));\n  }\n\n  function voiceCard(part, ctx) {\n    const disp = ctx.shown(part.name);\n    const moodTxt = part.mood ? ctx.concealText(part.mood) : '';\n    const paras = ctx.concealText(part.body).split(/\\n+/u).map((t) => t.trim()).filter(Boolean);\n    return h('details', { class: 'lzp lzp-voice', 'data-lzp-tone': ctx.tone(part.name), 'data-mood': moodTxt || null },\n      h('summary', { class: 'lzp-vo-h' }, face(part.name, disp, ctx),\n        h('span', { class: 'lzp-vo-dots', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),\n        h('span', { class: 'lzp-vo-t' }, nameTag(part.name, ctx), h('small', { text: moodTxt ? ` 的心声（${moodTxt}）` : ' 的心声' }))),\n      h('div', { class: 'lzp-vo-b' }, paras.map((t) => h('p', { text: t })), part.closed ? null : h('i', { class: 'lzp-caret', 'aria-hidden': 'true' })));\n  }\n\n  // 象牙暖白专属交织花环 SVG（围绕方框单字大印，颜色随本招阶位色）\n  function ivoryWreathSvg() {\n    const s = sv('svg', { class: 'lzp-sk-wreath', viewBox: '0 0 80 80', 'aria-hidden': 'true' });\n    const g = sv('g', { fill: 'none', stroke: 'var(--lzp-rcv)', 'stroke-width': 1.25, opacity: .82 });\n    g.append(\n      sv('circle', { cx: 40, cy: 40, r: 30, opacity: .45 }),\n      sv('circle', { cx: 40, cy: 40, r: 25, 'stroke-dasharray': '3 3', opacity: .55 }),\n    );\n    for (let i = 0; i < 8; i++) {\n      g.appendChild(sv('ellipse', { cx: 40, cy: 40, rx: 31, ry: 21, transform: `rotate(${i * 22.5} 40 40)`, opacity: i % 2 ? .32 : .55 }));\n    }\n    s.appendChild(g);\n    return s;\n  }\n\n  function skillCard(part, ctx, key) {\n    const info = resolveSkill(part, ctx);\n    const look = info.look;\n    const color = look && look.color ? look.color : null;\n    const t = ctx.env.playAt ? ctx.env.playAt(key) : null;\n    const metaNodes = [];\n    if (color) metaNodes.push(h('span', { class: 'lzp-sk-dot', 'aria-hidden': 'true' }));\n    for (const item of info.meta) {\n      if (item.bold) metaNodes.push(h('b', { text: ctx.concealText(item.bold) }));\n      else if (item.text) metaNodes.push(h('span', { text: ctx.concealText(item.text) }));\n    }\n    if (info.cost) metaNodes.push(h('span', { text: '代价：' + ctx.concealText(info.cost) }));\n    if (info.loose) metaNodes.push(h('span', { class: 'lzp-sk-loose', title: '这张能力签的阶位或效果取自正文，变量里尚未建档', text: '未入档' }));\n\n    return h('div', {\n      class: 'lzp lzp-skill', 'data-kind': info.kind, 'data-dark': look && look.dark ? true : null,\n      'data-play': t != null ? true : null, 'data-lzp-tone': ctx.tone(info.who),\n      style: { '--lzp-rc': color, '--lzp-t': t != null ? `-${t.toFixed(2)}s` : null },\n    },\n    h('i', { class: 'lzp-sk-rule', 'aria-hidden': 'true' }),\n    h('span', { class: 'lzp-sk-em', 'aria-hidden': 'true' },\n      h('span', { class: 'lzp-sk-box' },\n        ivoryWreathSvg(),\n        h('span', { class: 'lzp-sk-corners' }, h('i'), h('i'), h('i'), h('i')),\n        h('span', { class: 'lzp-sk-glyph', text: info.glyph }))),\n    h('div', { class: 'lzp-sk-body' },\n      h('div', { class: 'lzp-sk-top' }, nameTag(info.who, ctx),\n        info.sub ? h('span', { text: ctx.concealText(info.sub) }) : null,\n        h('b', { class: 'lzp-sk-kind', text: ctx.concealText(info.label) })),\n      h('strong', { class: 'lzp-sk-name', text: ctx.concealText(info.name || info.label) }),\n      metaNodes.length ? h('div', { class: 'lzp-sk-meta' }, metaNodes) : null,\n      info.effect ? h('p', { class: 'lzp-sk-fx', text: ctx.concealText(info.effect) }) : null),\n    h('i', { class: 'lzp-sk-sweep', 'aria-hidden': 'true' }));\n  }\n\n  /* ── 名字着色、伪装真名遮罩与关键节点首段汉字首字放大（跳过第三方按钮与生图提示词区间） ── */\n  const EXT_SKIP_SEL = 'button, .TH-render, [class*=\"custom-\"], .image-tag-button, .st-chatu8-image-button, .st-chatu8-image-span, .st-chatu8-image-container, .st-chatu8-collapse-wrapper, [data-chatu8-managed]';\n  const NAME_SKIP = `code, pre, textarea, script, style, details, summary, ${EXT_SKIP_SEL}, .lzp-story, .lzp-scene, .lzp-name, .lzp-face, .lzp-sk-meta, .lzp-sk-name, .lzp-sk-kind, .lzp-nodeco, .lzp-ctrl`;\n  function decorateNames(root, ctx) {\n    const imgRe = chatu8TagPattern();\n    const walker = document.createTreeWalker(root, 4);\n    const hits = [];\n    for (let node = walker.nextNode(); node; node = walker.nextNode()) if (node.nodeValue.trim() && !(node.parentElement && node.parentElement.closest(NAME_SKIP))) hits.push(node);\n    for (const node of hits) {\n      const rawText = node.nodeValue;\n      const text = ctx.concealText(rawText);\n      const pieces = [];\n      const skipRanges = [];\n      imgRe.lastIndex = 0;\n      for (let im = imgRe.exec(text); im; im = imgRe.exec(text)) skipRanges.push([im.index, im.index + im[0].length]);\n      let cursor = 0;\n      ctx.finder.lastIndex = 0;\n      for (const m of text.matchAll(ctx.finder)) {\n        const name = (m[1] != null ? m[1] : m[2] || '').trim();\n        if (!name || (m[1] != null && !isName(name))) continue;\n        const ms = m.index, me = ms + m[0].length;\n        if (skipRanges.some(([s, e]) => ms < e && me > s)) continue;\n        pieces.push(text.slice(cursor, ms), nameTag(name, ctx));\n        cursor = me;\n      }\n      if (!pieces.length) {\n        if (text !== rawText) node.nodeValue = text;\n        continue;\n      }\n      pieces.push(text.slice(cursor));\n      node.replaceWith(...pieces.filter((p) => p !== ''));\n    }\n  }\n  function markLeadParagraphs(holder) {\n    const imgRe = chatu8TagPattern();\n    let wantLead = true;\n    for (const node of [...holder.children]) {\n      if (node.classList && (node.classList.contains('lzp-story') || node.classList.contains('lzp-skill') || node.classList.contains('lzp-scene') || node.classList.contains('lzp-qy-blk') || node.classList.contains('lzp-block'))) {\n        wantLead = true;\n        continue;\n      }\n      if (node.classList && (node.classList.contains('lzp-say') || node.classList.contains('lzp-voice') || node.classList.contains('TH-render'))) {\n        wantLead = false;\n        continue;\n      }\n      if (wantLead && node.tagName === 'P' && !node.classList.contains('lzp') && !node.closest(EXT_SKIP_SEL) && !node.querySelector(EXT_SKIP_SEL)) {\n        const txt = (node.textContent || '').trim();\n        imgRe.lastIndex = 0;\n        if (txt.length >= 12 && /^[\\u4e00-\\u9fa5]/u.test(txt) && !imgRe.test(txt)) {\n          node.classList.add('lzp-lead');\n          wantLead = false;\n        }\n      }\n    }\n  }\n\n  function blockEl(part, env, key) {\n    const table = blockTable(), spec = table && table.get(part.tag);\n    const renderFn = typeof spec === 'function' ? spec : (spec && typeof spec.render === 'function' ? spec.render : null);\n    const sub = (text) => build(String(text == null ? '' : text), env);\n    if (renderFn) {\n      try {\n        const out = renderFn(part, { h, sv, sub, env, key, playAt: env && env.playAt ? () => env.playAt(key) : () => null });\n        if (out && out.nodeType) return out;\n      } catch (e) { console.error(`[龙族正文本体] 块标签 <${part.tag}> 没画出来，按普通正文显示`, e); }\n    }\n    return h('div', { class: 'lzp lzp-block', 'data-tag': part.tag }, sub(part.inner));\n  }\n\n  const SLOT = /LZPSLOT(\\d+)Q/gu;\n  function build(text, env) {\n    const ctx = context(env || {});\n    const { parts } = parse(text);\n    const made = [];\n    let source = '', skills = 0, stories = 0, blocksSeen = 0;\n    for (const part of parts) {\n      if (part.type === 'text') { source += part.text; continue; }\n      const floor = env && env.floor != null ? env.floor : '';\n      const el = part.type === 'story' ? storyCard(part.fields, ctx, `${floor}:st${stories++}`)\n        : part.type === 'scene' ? sceneLine(part, ctx)\n        : part.type === 'skill' ? skillCard(part, ctx, `${floor}:${skills++}:${part.who}:${part.name}`)\n        : part.type === 'block' ? blockEl(part, env, `${floor}:b${blocksSeen++}:${part.tag}`)\n        : part.type === 'voice' ? voiceCard(part, ctx)\n        : sayRow(part, ctx);\n      source += `\\n\\nLZPSLOT${made.length}Q\\n\\n`;\n      made.push(el);\n    }\n    const holder = document.createElement('div');\n    if (source.trim()) holder.innerHTML = env && env.format ? env.format(source) : '';\n    const placed = new Set();\n    const take = (i) => { const el = made[+i]; if (!el || placed.has(el)) return null; placed.add(el); return el; };\n    const SLOT_SKIP = 'code, pre, textarea, script, style';\n    const walker = document.createTreeWalker(holder, 4), hits = [];\n    for (let node = walker.nextNode(); node; node = walker.nextNode()) if (node.nodeValue.includes('LZPSLOT') && !(node.parentElement && node.parentElement.closest(SLOT_SKIP))) hits.push(node);\n    for (const node of hits) {\n      const tokens = [...node.nodeValue.matchAll(SLOT)], parent = node.parentElement;\n      if (tokens.length === 1 && parent && parent !== holder && parent.textContent.trim() === tokens[0][0]) { const el = take(tokens[0][1]); if (el) parent.replaceWith(el); else parent.remove(); continue; }\n      const out = [];\n      let cursor = 0;\n      for (const tk of tokens) { out.push(node.nodeValue.slice(cursor, tk.index)); const el = take(tk[1]); if (el) out.push(el); cursor = tk.index + tk[0].length; }\n      out.push(node.nodeValue.slice(cursor));\n      node.replaceWith(...out.filter((p) => p !== ''));\n    }\n    if (placed.size < made.length && env && env.format) {\n      holder.replaceChildren();\n      let i = 0;\n      for (const part of parts) {\n        if (part.type !== 'text') { holder.append(made[i++]); continue; }\n        if (!part.text.trim()) continue;\n        const box = document.createElement('div');\n        box.innerHTML = env.format(part.text);\n        holder.append(...box.childNodes);\n      }\n    }\n    for (const el of made) if (!holder.contains(el)) holder.append(el);\n    decorateNames(holder, ctx);\n    markLeadParagraphs(holder);\n    if (env && env.streaming) {\n      const last = holder.lastElementChild;\n      if (last && last.tagName === 'P' && !last.classList.contains('lzp') && !last.querySelector('.lzp-caret')) {\n        last.append(h('i', { class: 'lzp-caret', 'aria-hidden': 'true' }));\n      }\n    }\n    return [...holder.childNodes];\n  }\n\n  /* ═══════════════ 7. 画卷背景装饰与右上角 Aa 控制浮层（仅保留书卷无框 8 项控件） ═══════════════ */\n  let ornUid = 0;\n  function createOrnaments() {\n    const gid = 'lzp-pg-' + (++ornUid);\n    const ivoryAstro = (cls) => sv('svg', { class: cls, viewBox: '0 0 160 160', 'aria-hidden': 'true' },\n      sv('g', { fill: 'none', stroke: '#B89352', 'stroke-width': .9 },\n        sv('circle', { cx: 80, cy: 80, r: 66 }), sv('circle', { cx: 80, cy: 80, r: 52, 'stroke-dasharray': '2 4' }),\n        sv('circle', { cx: 80, cy: 80, r: 34 }),\n        sv('line', { x1: 80, y1: 6, x2: 80, y2: 154, opacity: .6 }),\n        sv('line', { x1: 6, y1: 80, x2: 154, y2: 80, opacity: .6 }),\n        sv('path', { d: 'M80 28 L85 75 L132 80 L85 85 L80 132 L75 85 L28 80 L75 75 Z', fill: 'rgba(184,147,82,.10)' })));\n    const seal = sv('svg', { class: 'lzp-orn-seal', viewBox: '0 0 36 36', 'aria-hidden': 'true' },\n      sv('rect', { x: 2, y: 2, width: 32, height: 32, rx: 3, fill: 'none', stroke: '#B8473C', 'stroke-width': 1.8 }),\n      sv('text', { x: 18, y: 23, 'text-anchor': 'middle', fill: '#B8473C', 'font-size': 15, 'font-family': 'Noto Serif SC, serif', 'font-weight': 700, text: '卷' }));\n    const p1 = sv('svg', { class: 'lzp-orn-p1', viewBox: '0 0 300 220', 'aria-hidden': 'true' },\n      sv('defs', null,\n        sv('linearGradient', { id: gid, x1: 0, y1: 0, x2: 1, y2: 1 },\n          sv('stop', { offset: '0%', 'stop-color': '#5EC8FF', 'stop-opacity': '.34' }),\n          sv('stop', { offset: '50%', 'stop-color': '#A682FF', 'stop-opacity': '.14' }),\n          sv('stop', { offset: '100%', 'stop-color': '#F278A8', 'stop-opacity': '.04' }))),\n      sv('polygon', { points: '120,0 300,0 240,128', fill: `url(#${gid})`, stroke: 'rgba(150,210,255,.26)', 'stroke-width': .8 }),\n      sv('polygon', { points: '220,30 300,90 265,215 170,130', fill: 'rgba(166,130,255,.07)', stroke: 'rgba(242,120,168,.24)', 'stroke-width': .8 }),\n      sv('polygon', { points: '250,0 300,0 300,82', fill: 'rgba(95,228,196,.12)', stroke: 'rgba(255,255,255,.2)', 'stroke-width': .6 }));\n    const p2 = sv('svg', { class: 'lzp-orn-p2', viewBox: '0 0 240 190', 'aria-hidden': 'true' },\n      sv('polygon', { points: '240,30 240,190 90,190 165,98', fill: 'rgba(94,200,255,.07)', stroke: 'rgba(140,210,255,.22)', 'stroke-width': .8 }),\n      sv('polygon', { points: '140,190 240,118 240,190', fill: 'rgba(242,198,109,.06)', stroke: 'rgba(242,198,109,.2)', 'stroke-width': .7 }));\n    const p3 = sv('svg', { class: 'lzp-orn-p3', viewBox: '0 0 110 160', 'aria-hidden': 'true' },\n      sv('polygon', { points: '0,16 74,78 0,144', fill: 'rgba(166,130,255,.06)', stroke: 'rgba(166,130,255,.22)', 'stroke-width': .8 }));\n    return h('div', { class: 'lzp-orn', 'aria-hidden': 'true' },\n      h('div', { class: 'lzp-orn-ivory' }, ivoryAstro('lzp-orn-tr'), ivoryAstro('lzp-orn-bl'), seal),\n      h('div', { class: 'lzp-orn-prism' }, p1, p2, p3),\n      h('div', { class: 'lzp-orn-custom' }));\n  }\n\n  const OWNER_TOKEN = {};\n  let openKey = null;\n  function createPopover() {\n    const themeBtns = [\n      ['ivory', '象牙暖白', '#EFE5CE'],\n      ['minimal', '极简白', '#FFFFFF'],\n      ['prism', '光学棱镜', '#161E30'],\n      ...customProseThemes().map((t) => [t.id, t.name, t.swatch || (t.polarity === 'dark' ? '#161E30' : '#EFE5CE')]),\n    ].map(([k, lbl, sw]) => h('button', { type: 'button', 'data-lzp-act': 'theme', 'data-k': k, title: lbl }, h('i', { class: 'lzp-cp-sw', style: { background: sw } }), lbl));\n\n    const bgBtns = [\n      ['card', '画卷背景'],\n      ['native', '原生背景'],\n    ].map(([k, lbl]) => h('button', { type: 'button', 'data-lzp-act': 'bg', 'data-bg': k }, lbl));\n\n    const fsLabel = h('b', { 'data-lzp-fs-lbl': '1', text: '15px' });\n    const fsSlider = h('input', { type: 'range', 'data-lzp-act': 'fs-range', min: '13', max: '20', step: '1', value: '15', 'aria-label': '正文字号' });\n    const fsMinus = h('button', { type: 'button', 'data-lzp-act': 'fs-dec', 'aria-label': '减小字号' }, 'A-');\n    const fsPlus = h('button', { type: 'button', 'data-lzp-act': 'fs-inc', 'aria-label': '增大字号' }, 'A+');\n\n    const avLabel = h('b', { 'data-lzp-av-lbl': '1', text: '64px' });\n    const avSlider = h('input', { type: 'range', 'data-lzp-act': 'av-range', min: '40', max: '96', step: '2', value: '64', 'aria-label': '正文头像大小' });\n    const avMinus = h('button', { type: 'button', 'data-lzp-act': 'av-dec', 'aria-label': '缩小头像' }, '−');\n    const avPlus = h('button', { type: 'button', 'data-lzp-act': 'av-inc', 'aria-label': '放大头像' }, '+');\n\n    const fontBtns = [\n      ['serif', '宋体'],\n      ['sans', '黑体'],\n      ['kai', '楷体'],\n    ].map(([k, lbl]) => h('button', { type: 'button', 'data-lzp-act': 'font', 'data-k': k }, lbl));\n\n    const motionBtns = [\n      ['full', '完整'],\n      ['reduced', '减弱'],\n      ['off', '关闭'],\n    ].map(([k, lbl]) => h('button', { type: 'button', 'data-lzp-act': 'motion', 'data-k': k }, lbl));\n\n    const quoteBtns = [\n      ['single', '单引号'],\n      ['double', '双引号'],\n      ['off', '关闭'],\n    ].map(([k, lbl]) => h('button', { type: 'button', 'data-lzp-act': 'quote', 'data-k': k }, lbl));\n\n    const heroBtns = [\n      ['left', '主角居左'],\n      ['right', '主角居右'],\n    ].map(([k, lbl]) => h('button', { type: 'button', 'data-lzp-act': 'hero-align', 'data-k': k }, lbl));\n\n    return h('div', { class: 'lzp-ctrl-pop', role: 'dialog', 'aria-label': '正文画卷设置' },\n      h('div', { class: 'lzp-cp-row' }, h('div', { class: 'lzp-cp-hd' }, h('span', { text: '正文主题' })), h('div', { class: 'lzp-cp-seg' }, themeBtns)),\n      h('div', { class: 'lzp-cp-row' }, h('div', { class: 'lzp-cp-hd' }, h('span', { text: '正文背景' })), h('div', { class: 'lzp-cp-seg lzp-cp-seg--2' }, bgBtns)),\n      h('div', { class: 'lzp-cp-row' }, h('div', { class: 'lzp-cp-hd' }, h('span', { text: '阅读字号' }), fsLabel), h('div', { class: 'lzp-cp-size' }, fsMinus, fsSlider, fsPlus)),\n      h('div', { class: 'lzp-cp-row' }, h('div', { class: 'lzp-cp-hd' }, h('span', { text: '头像大小' }), avLabel), h('div', { class: 'lzp-cp-size' }, avMinus, avSlider, avPlus)),\n      h('div', { class: 'lzp-cp-row' }, h('div', { class: 'lzp-cp-hd' }, h('span', { text: '对白引号' })), h('div', { class: 'lzp-cp-seg' }, quoteBtns)),\n      h('div', { class: 'lzp-cp-row' }, h('div', { class: 'lzp-cp-hd' }, h('span', { text: '对白方向' })), h('div', { class: 'lzp-cp-seg lzp-cp-seg--2' }, heroBtns)),\n      h('div', { class: 'lzp-cp-row' }, h('div', { class: 'lzp-cp-hd' }, h('span', { text: '字体样式' })), h('div', { class: 'lzp-cp-seg' }, fontBtns)),\n      h('div', { class: 'lzp-cp-row' }, h('div', { class: 'lzp-cp-hd' }, h('span', { text: '微动效' })), h('div', { class: 'lzp-cp-seg' }, motionBtns)));\n  }\n  function closeAllPopovers(except) {\n    if (!except) openKey = null;\n    if (typeof document === 'undefined') return;\n    for (const c of document.querySelectorAll('.lzp-ctrl.open')) {\n      if (c === except) continue;\n      c.classList.remove('open');\n      const b = c.querySelector('.lzp-ctrl-btn');\n      if (b) b.setAttribute('aria-expanded', 'false');\n      const pop = c.querySelector(':scope > .lzp-ctrl-pop');\n      if (pop) pop.remove();\n      const box = c.closest('[data-lzp-theme]');\n      if (box && box !== document.documentElement) delete box.dataset.lzpOpen;\n    }\n  }\n  function openToolbar(wrap, prefs) {\n    if (!wrap) return;\n    closeAllPopovers(wrap);\n    if (!wrap.querySelector(':scope > .lzp-ctrl-pop')) wrap.append(createPopover());\n    wrap.classList.add('open');\n    const b = wrap.querySelector('.lzp-ctrl-btn');\n    if (b) b.setAttribute('aria-expanded', 'true');\n    const box = wrap.closest('[data-lzp-theme]');\n    if (box && box !== document.documentElement) box.dataset.lzpOpen = '1';\n    openKey = box && box.dataset ? box.dataset.lzpKey || null : null;\n    syncToolbarDom(wrap, prefs || getPrefs());\n  }\n  function bindDocEvents() {\n    if (typeof document === 'undefined' || !document || typeof document.addEventListener !== 'function' || typeof window === 'undefined' || !window) return;\n    if (window.__LZ_PROSE_CLOSE__) {\n      if (window.__LZ_PROSE_CLOSE__.owner === OWNER_TOKEN) return;\n      try { if (typeof window.__LZ_PROSE_CLOSE__.off === 'function') window.__LZ_PROSE_CLOSE__.off(); } catch (_) { /* ignore */ }\n    }\n    const targetEl = (e) => (e && e.target ? (e.target.nodeType === 1 ? e.target : e.target.parentElement) : null);\n    const onClick = (e) => {\n      const t = targetEl(e);\n      if (!t || !t.closest) { closeAllPopovers(null); return; }\n      const toggleBtn = t.closest('.lzp-ctrl-btn');\n      if (toggleBtn) {\n        const wrap = toggleBtn.closest('.lzp-ctrl');\n        if (!wrap) return;\n        e.preventDefault();\n        e.stopPropagation();\n        if (wrap.classList.contains('open')) closeAllPopovers(null);\n        else openToolbar(wrap, getPrefs());\n        return;\n      }\n      const actBtn = t.closest('.lzp-ctrl-pop button[data-lzp-act]');\n      if (actBtn) {\n        e.preventDefault();\n        e.stopPropagation();\n        const act = actBtn.dataset.lzpAct;\n        if (act === 'theme' && actBtn.dataset.k) setPrefs({ theme: actBtn.dataset.k });\n        else if (act === 'bg') setPrefs({ nativeBg: actBtn.dataset.bg === 'native' });\n        else if (act === 'font' && actBtn.dataset.k) setPrefs({ font: actBtn.dataset.k });\n        else if (act === 'motion' && actBtn.dataset.k) setPrefs({ motion: actBtn.dataset.k });\n        else if (act === 'quote' && actBtn.dataset.k) setPrefs({ quote: actBtn.dataset.k });\n        else if (act === 'hero-align' && actBtn.dataset.k) setPrefs({ heroAlign: actBtn.dataset.k });\n        else if (act === 'fs-dec') setPrefs({ fontSize: getPrefs().fontSize - 1 });\n        else if (act === 'fs-inc') setPrefs({ fontSize: getPrefs().fontSize + 1 });\n        else if (act === 'av-dec') setPrefs({ avatarSize: getPrefs().avatarSize - 4 });\n        else if (act === 'av-inc') setPrefs({ avatarSize: getPrefs().avatarSize + 4 });\n        return;\n      }\n      if (t.closest('.lzp-ctrl')) return;\n      closeAllPopovers(null);\n    };\n    const onRange = (e) => {\n      const t = targetEl(e);\n      if (!t || !t.matches) return;\n      if (t.matches('.lzp-ctrl-pop input[data-lzp-act=\"fs-range\"]')) setPrefs({ fontSize: Number(t.value) });\n      else if (t.matches('.lzp-ctrl-pop input[data-lzp-act=\"av-range\"]')) setPrefs({ avatarSize: Number(t.value) });\n    };\n    const onKey = (e) => { if (e.key === 'Escape') closeAllPopovers(null); };\n    const onThemeReg = () => {\n      closeAllPopovers(null);\n      syncAllControls(getPrefs());\n    };\n    document.addEventListener('click', onClick, true);\n    document.addEventListener('input', onRange, true);\n    document.addEventListener('change', onRange, true);\n    document.addEventListener('keydown', onKey);\n    if (typeof window.addEventListener === 'function') window.addEventListener('lz-theme-registry-changed', onThemeReg);\n    window.__LZ_PROSE_CLOSE__ = {\n      owner: OWNER_TOKEN,\n      off() {\n        document.removeEventListener('click', onClick, true);\n        document.removeEventListener('input', onRange, true);\n        document.removeEventListener('change', onRange, true);\n        document.removeEventListener('keydown', onKey);\n        if (typeof window.removeEventListener === 'function') window.removeEventListener('lz-theme-registry-changed', onThemeReg);\n        if (window.__LZ_PROSE_CLOSE__ && window.__LZ_PROSE_CLOSE__.owner === OWNER_TOKEN) delete window.__LZ_PROSE_CLOSE__;\n      },\n    };\n  }\n  bindDocEvents();\n\n  function createToolbar() {\n    bindDocEvents();\n    return h('div', { class: 'lzp-ctrl' },\n      h('button', {\n        type: 'button', class: 'lzp-ctrl-btn', 'data-lzp-act': 'toggle', 'aria-haspopup': 'dialog', 'aria-expanded': 'false',\n        title: '正文外观设置（主题 · 背景 · 字号 · 头像 · 引号 · 方向 · 字体 · 动效）',\n      }, h('i', { class: 'lzp-ctrl-dot', 'aria-hidden': 'true' }), 'Aa'));\n  }\n\n  function look(el, o) {\n    if (!el) return;\n    if (!o) {\n      delete el.dataset.lzpTheme; delete el.dataset.lzpPolarity; delete el.dataset.lzpMotion; delete el.dataset.lzpSurface; delete el.dataset.lzpHost; delete el.dataset.lzpFont; delete el.dataset.lzpBg; delete el.dataset.lzpOpen; delete el.dataset.lzpQuote; delete el.dataset.lzpHero;\n      el.style.removeProperty('--lzp-fs');\n      el.style.removeProperty('--lzp-av');\n      const orn = el.querySelector(':scope > .lzp-orn'); if (orn) orn.remove();\n      const ctrl = el.querySelector(':scope > .lzp-ctrl'); if (ctrl) ctrl.remove();\n      return;\n    }\n    const p = normPrefs(Object.assign(getPrefs(), o));\n    const pol = proseThemePolarity(p.theme);\n    const hostSurf = (o.hostSurface === 'dark' || o.hostSurface === 'light') ? o.hostSurface : detectNativeSurface();\n    const surf = p.nativeBg\n      ? ((o.surface === 'dark' || o.surface === 'light') ? o.surface : hostSurf)\n      : pol;\n    if (el.dataset.lzpTheme !== p.theme) el.dataset.lzpTheme = p.theme;\n    if (el.dataset.lzpPolarity !== pol) el.dataset.lzpPolarity = pol;\n    if (el.dataset.lzpFont !== p.font) el.dataset.lzpFont = p.font;\n    if (el.dataset.lzpMotion !== p.motion) el.dataset.lzpMotion = p.motion;\n    if (el.dataset.lzpQuote !== p.quote) el.dataset.lzpQuote = p.quote;\n    if (el.dataset.lzpHero !== p.heroAlign) el.dataset.lzpHero = p.heroAlign;\n    if (el.dataset.lzpSurface !== surf) el.dataset.lzpSurface = surf;\n    if (el.dataset.lzpHost !== hostSurf) el.dataset.lzpHost = hostSurf;\n    if (p.nativeBg) { if (el.dataset.lzpBg !== 'native') el.dataset.lzpBg = 'native'; }\n    else if (el.dataset.lzpBg != null) delete el.dataset.lzpBg;\n    const fsVal = p.fontSize + 'px', avVal = p.avatarSize + 'px';\n    if (el.style.getPropertyValue('--lzp-fs') !== fsVal) el.style.setProperty('--lzp-fs', fsVal);\n    if (el.style.getPropertyValue('--lzp-av') !== avVal) el.style.setProperty('--lzp-av', avVal);\n    if (typeof document !== 'undefined') {\n      if (document.documentElement.dataset.lzpRoot !== p.theme) document.documentElement.dataset.lzpRoot = p.theme;\n      if (document.documentElement.dataset.lzpHost !== hostSurf) document.documentElement.dataset.lzpHost = hostSurf;\n      if (p.nativeBg) { if (document.documentElement.dataset.lzpBg !== 'native') document.documentElement.dataset.lzpBg = 'native'; }\n      else if (document.documentElement.dataset.lzpBg != null) delete document.documentElement.dataset.lzpBg;\n      if (!el.querySelector(':scope > .lzp-orn')) el.prepend(createOrnaments());\n      const customOrn = proseThemeDef(p.theme)?.ornamentSvg || '';\n      const cOrn = el.querySelector(':scope > .lzp-orn > .lzp-orn-custom');\n      if (cOrn && cOrn.__lzSvg !== customOrn) { cOrn.__lzSvg = customOrn; cOrn.innerHTML = customOrn; }\n      let ctrl = el.querySelector(':scope > .lzp-ctrl');\n      if (!ctrl) {\n        ctrl = createToolbar();\n        el.append(ctrl);\n        if (openKey && el.dataset.lzpKey === openKey) openToolbar(ctrl, p);\n      } else if (ctrl.classList.contains('open')) syncToolbarDom(ctrl, p);\n    }\n  }\n  const themeOf = () => getPrefs().theme;\n  function detach() {\n    if (typeof window !== 'undefined' && window.__LZ_PROSE_CLOSE__ && typeof window.__LZ_PROSE_CLOSE__.off === 'function') {\n      window.__LZ_PROSE_CLOSE__.off();\n    }\n    openKey = null;\n  }\n\n  window.LZProse = {\n    build, has, look, getPrefs, setPrefs, detach, THEMES, themeOf,\n    polarityOf: proseThemePolarity,\n    registerTheme: (def, opts) => themeReg()?.registerProse(def, opts),\n    unregisterTheme: (id, opts) => themeReg()?.unregister('prose', id, opts),\n    listThemes: () => [\n      ['ivory', '象牙暖白'],\n      ['minimal', '极简白'],\n      ['prism', '光学棱镜'],\n      ...customProseThemes().map((t) => [t.id, t.name, t]),\n    ],\n    pure: {\n      parse, nameGlyphs, cnNumber, storyFields, storyDate, skillKind, resolveSkill,\n      context, normPrefs, tierBySpell, rimByProfile, parseSaidTier, SPELL_BOOK, SKIN_GROUPS,\n    },\n  };\n})();";
const LZ_ACTS = [["0","白帝城火祭篇",["黑王陨落后的白帝血火"]],["0","哀悼之翼篇",["汉堡雨夜开启受诅古棺","苜蓿田最后的狮心会"]],["0","旧世纪屠龙暗影篇",["从冰原封龙到废校樱雨"]],["0","冰海王座篇",["黑天鹅港的囚童零号","燃烧的圣诞夜"]],["0","雨落狂流之暗篇",["群星未醒时的少年岁月","格陵兰惨案后的古井锁鬼","台风夜高架桥逆伐奥丁"]],["1","卡塞尔之门篇",["丽晶酒店的一分半弃权","影城散场后的黑鹰直升机"]],["1","夔门青铜城篇",["自由一日","灵视考场外洞开的青铜城","三峡水下死吻诀别"]],["1","星花坠落之夜篇",["安珀馆舞会后的漫天星花","英灵殿双君焰对轰","钟楼偏枪难挽龙弟殉兄"]],["1","三峡除夕诛王篇",["除夕重潜青铜龙墓","首签魔鬼契约斩火王"]],["2","仕兰雨夜归人篇",["十九岁生日的同学聚会","全网悬赏追索南站窃案","润德大厦顶层的炎魔刀舞","雨夜送别十七岁暗恋"]],["2","折翼的中庭之蛇篇",["芝加哥车站初遇夏弥","群龙盛宴一亿拍下七宗罪","高空坠落的中庭之蛇","地下冰窖惊现大地王踪"]],["2","京城猎龙迷局篇",["湮没之井四方夜战","英灵殿听证会绝地翻盘","飞行龙巢夜航北京","昆明湖水下拥吻订婚"]],["2","凡王之血必以剑终篇",["幽灵地铁驶向第零站","三度暴血手刃夏弥","三喝撤销斩断湿婆业舞","悼亡日下午茶后的凛冬"]],["3","极渊高天原篇",["日本海沟的古龙心跳","峡山大桥雨夜斩鬼","专机强降横滨遭通缉","极乐馆里的杨贵妃之舞","醒神寺滚水茶道试锋芒","蜘蛛切一刀镇新宿","须弥座集结前的格陵兰旧档","下潜八千米黑铁神葬所","君焰推进器冲出八千米深渊"]],["3","东京牛郎夜奔篇",["庞贝跳伞示警神灾","落魄千鹤町圆厅盲战","火场痛失麻生真","玉藻前时间零折剑斩圣","新宿高天原全员晋升牛郎","红莲焚尽极乐馆","源氏重工暗室初见巫女","凭小黄鸭结盟绘梨衣突围","那落珈电梯井的正义朋友","雨夜拉面摊重逢影子天皇","雷夜共望粉紫天空树","银座歌舞伎座的凄艳古事记"]],["3","神国画卷崩裂篇",["夜探鹿取赤鬼川","浅草上上签后的荒唐家宴","惠比寿窄巷浴血狂飙","梅津寺町的温柔落日","双魔伪史录音设杀局","东京塔断电伏击王将","樱坠东京塔"]],["3","红井樱落篇",["赤鬼银池单骑守约还刀","三千度银焰焚红井","百米海啸吞没新宿夜","风魔抱火殉沧海","红井裂茧爬出八岐大蛇","神社饮血化恶鬼碎颅","海萤岛黑日化骨殉道","红井抽血赫尔佐格登基白王","三万米天谴轰葬新白王"]],["4A","极北旧约前史篇",["莱茵核爆后的濠江赌局","橡林孤儿院至毕业传位"]],["4A","遗忘楚子航的世界篇",["破冰船潜入阿瓦隆死战奥丁","全校抹除的狮心会长","淑媛岛酒窖劫走准新娘","白衣死神血洗罗马金库","五十周年校庆的错位红榜"]],["4A","百轮梦境追痕篇",["夜探圣心医院初陷神枪局","书库碎镜自投三院入梦","四十七轮死磕破黑影","水镜斩客机封锁孤城","小天女签假条劫出疯人院"]],["4A","十号高架断桥篇",["百零八轮探明猎人小屋","掘废墟披甲挥村雨斩替身","以心挡枪王降高架断桥"]],["5A","全球通缉亡命篇",["全球通缉夜携师姐出逃","摘除奥丁面具借羊群破围","乌鸦苦肉计藏人入东京神社","梆声引暴走重炮犁长街"]],["5A","东京港雨夜悲歌篇",["捕鲸巨舰启航前夜","寿喜锅宴的三死绝地约","九六码头冷库血战","蒸汽室二段君焰败苏茜","东京长堤的血色黎明","冰海幽灵黑船撞舰","因陀罗雷剑斩海德拉"]],["5A","极夜鲸歌东行篇",["莫斯科白桦林的枪声","极夜冰原伴鲸歌","西伯利亚防弹专列东行","白抹香鲸碎冰护航","零二三号聚变废城","深洞残龙吐暴雪"]],["5A","西伯利亚避风港篇",["地堡盛宴豪掷四亿金","核藤教堂的风琴杀局","龙蜘蛛破开血茧","快中子引爆堆芯沉城","风雪荒原驶来的驼鹿车","避风港地宫重逢双亲","水银池中钉着神枪的魔鬼","乔薇尼冰湖血雪劫子","银弹揭破昂热假死局"]],["4B","神门旧事篇",["高更亲王号撞向神门"]],["4B","北极之墟篇",["破冰船底舱的枯树活祭","亚瑟王八棺斩龙爪","天谴坠落卡塞尔","四度暴血耶梦加得夺舍","八棺钓蛟唤醒赤鳞龙躯","五千万吨氢弹重启世界"]],["4B","世界坍缩之春篇",["人间蒸发的楚子航","孤岛修道院酒窖劫婚","群青殿苏醒的长老","错位的五十周年校庆红榜"]],["4B","γ之春终极读档篇",["零号高速上的挡矛死局","天台道破三条世界线","精神病院里的双半脑博弈","狐狸酒吧的校服夜宴","γ之春百零八轮速通","骑三蹦子破镜斩假神","王从天降斩断高架桥"]]];
const LZ_ALIASES = {"路明非":["路明非"],"李嘉图·M·路":["路明非"],"李嘉图":["路明非"],"夕阳的刻痕":["路明非"],"S级新生":["路明非"],"零号病人":["路明非"],"楚子航":["楚子航"],"杀胚":["楚子航"],"楚师兄":["楚子航"],"戴奥丁面具的骑士":["楚子航"],"少年楚子航":["楚子航"],"奥丁烙印操控下的楚子航":["楚子航"],"恺撒·加图索":["恺撒·加图索"],"恺撒":["恺撒·加图索"],"凯撒":["恺撒·加图索"],"陈墨瞳":["陈墨瞳"],"诺诺":["陈墨瞳"],"红发巫女":["陈墨瞳"],"幼年诺诺":["陈墨瞳"],"芬格尔·冯·弗林斯":["芬格尔·冯·弗林斯"],"芬格尔":["芬格尔·冯·弗林斯"],"废柴师兄":["芬格尔·冯·弗林斯"],"肯德基先生":["芬格尔·冯·弗林斯"],"青铜面具":["芬格尔·冯·弗林斯"],"炎之龙斩者":["芬格尔·冯·弗林斯"],"离线芬格尔":["芬格尔·冯·弗林斯"],"路鸣泽":["路鸣泽"],"路鸣泽（魔鬼）":["路鸣泽"],"小魔鬼":["路鸣泽"],"零号":["路鸣泽"],"黑西装瓷娃娃男孩":["路鸣泽"],"源稚生":["源稚生"],"天照命":["源稚生"],"源家大家长":["源稚生"],"希尔伯特·让·昂热":["希尔伯特·让·昂热"],"昂热":["希尔伯特·让·昂热"],"校长":["希尔伯特·让·昂热"],"昂热校长":["希尔伯特·让·昂热"],"酒德麻衣":["酒德麻衣"],"长腿妞":["酒德麻衣"],"麻衣":["酒德麻衣"],"老板麾下忍者":["酒德麻衣"],"三无少女":["酒德麻衣"],"鹭鸶":["酒德麻衣"],"零":["零"],"蕾娜塔":["零"],"Renata":["零"],"冰山女王":["零"],"镜瞳少女":["零"],"蕾娜塔/零":["零"],"苏恩曦":["苏恩曦"],"薯片妞":["苏恩曦"],"天演少女":["苏恩曦"],"买家“ENXI”":["苏恩曦"],"亚历山大·布宁":["亚历山大·布宁"],"年轻的亚历山大·布宁":["亚历山大·布宁"],"亚历山大·布宁本体":["亚历山大·布宁"],"亚历山大·布宁克隆体":["亚历山大·布宁"],"赫尔佐格":["赫尔佐格"],"邦达列夫":["赫尔佐格"],"橘政宗":["赫尔佐格"],"王将（本尊）":["赫尔佐格"],"白王赫尔佐格":["赫尔佐格"],"王将":["赫尔佐格"],"化名邦达列夫的神秘引路人":["赫尔佐格"],"冯·施耐德":["冯·施耐德"],"施耐德":["冯·施耐德"],"施耐德教授":["冯·施耐德"],"执行部部长":["冯·施耐德"],"乌鸦":["乌鸦"],"佐伯龙治":["乌鸦"],"诺玛":["诺玛"],"诺玛·劳恩斯":["诺玛"],"EVA":["诺玛"],"Eva":["诺玛"],"源稚女":["源稚女"],"风间琉璃":["源稚女"],"梦貘":["源稚女"],"须佐之男命":["源稚女"],"上杉绘梨衣":["上杉绘梨衣"],"绘梨衣":["上杉绘梨衣"],"红发巫女公主":["上杉绘梨衣"],"夏弥":["夏弥"],"耶梦加得":["夏弥"],"大地与山之王（妹）":["夏弥"],"耶梦加得/夏弥":["夏弥"],"矢吹樱":["矢吹樱"],"樱":["矢吹樱"],"曼施坦因":["曼施坦因"],"曼施坦因教授":["曼施坦因"],"风纪主任":["曼施坦因"],"萨沙·雷巴尔科":["萨沙·雷巴尔科"],"萨沙":["萨沙·雷巴尔科"],"奥丁":["奥丁"],"独眼神王":["奥丁"],"迈巴赫骑士":["奥丁"],"“奥丁”":["奥丁"],"弗拉梅尔":["弗拉梅尔"],"尼古拉斯·弗拉梅尔":["弗拉梅尔"],"佛拉梅尔":["弗拉梅尔"],"副校长":["弗拉梅尔"],"守夜人":["弗拉梅尔"],"守夜人弗拉梅尔":["弗拉梅尔"],"副校长弗拉梅尔":["弗拉梅尔"],"弗拉梅尔导师":["弗拉梅尔"],"帕西·加图索":["帕西·加图索"],"帕西":["帕西·加图索"],"秘书帕西":["帕西·加图索"],"古德里安":["古德里安"],"古德里安教授":["古德里安"],"陈雯雯":["陈雯雯"],"文学社社长":["陈雯雯"],"阿巴斯":["阿巴斯"],"阿巴斯·扎希尔":["阿巴斯"],"阿卜杜拉·阿巴斯":["阿巴斯"],"克里斯廷娜·卡巴耶娃":["克里斯廷娜·卡巴耶娃"],"克里斯廷娜":["克里斯廷娜·卡巴耶娃"],"克里斯廷娜血茧":["克里斯廷娜·卡巴耶娃"],"路麟城":["路麟城"],"路谷城":["路谷城"],"叔叔":["路谷城"],"奥金涅茨":["奥金涅茨"],"奥金涅茨备份体":["奥金涅茨"],"奥金涅茨蜕生体":["奥金涅茨"],"乔薇尼":["乔薇尼"],"苏茜":["苏茜"],"狮心会副会长":["苏茜"],"赵孟华":["赵孟华"],"赵公子":["赵孟华"],"兰斯洛特":["兰斯洛特"],"副会长":["兰斯洛特"],"守望者":["兰斯洛特"],"诺顿":["诺顿"],"老唐":["诺顿"],"罗纳德·唐":["诺顿"],"青铜与火之王（兄）":["诺顿"],"李熊":["诺顿"],"座头鲸":["座头鲸"],"贝奥武夫":["贝奥武夫"],"瑞吉蕾芙":["瑞吉蕾芙"],"柳淼淼":["柳淼淼"],"麦卡伦":["麦卡伦"],"夜叉":["夜叉"],"源氏重工巨汉":["夜叉"],"苏晓樯":["苏晓樯"],"苏小樯":["苏晓樯"],"苏晓嫱":["苏晓樯"],"小天女":["苏晓樯"],"弗罗斯特·加图索":["弗罗斯特·加图索"],"弗罗斯特":["弗罗斯特·加图索"],"庞贝代理":["弗罗斯特·加图索"],"苏小妍":["苏小妍"],"楚子航母亲":["苏小妍"],"维多利亚·斯诺顿":["维多利亚·斯诺顿"],"维多利亚":["维多利亚·斯诺顿"],"风魔小太郎":["风魔小太郎"],"上杉越":["上杉越"],"拉面师傅":["上杉越"],"老爹":["上杉越"],"前代影皇":["上杉越"],"伊莎贝尔":["伊莎贝尔"],"伊莎贝拉":["伊莎贝尔"],"文森特·冯·安德烈斯":["文森特·冯·安德烈斯"],"文森特":["文森特·冯·安德烈斯"],"婶婶":["婶婶"],"庞贝·加图索":["庞贝·加图索"],"庞贝":["庞贝·加图索"],"雪":["雪"],"宫本志雄":["宫本志雄"],"樱井七海":["樱井七海"],"邵一峰":["邵一峰"],"邵公子":["邵一峰"],"童年邵公子":["邵一峰"],"冈萨雷斯":["冈萨雷斯"],"图灵":["图灵"],"梅涅克·卡塞尔":["梅涅克·卡塞尔"],"梅涅克":["梅涅克·卡塞尔"],"初代狮心会长":["梅涅克·卡塞尔"],"犬山贺":["犬山贺"],"犬山家主":["犬山贺"],"初代日本分部长":["犬山贺"],"藤原信之介":["藤原信之介"],"路山彦":["路山彦"],"山彦老师":["路山彦"],"汉高":["汉高"],"菲德里斯·冯·汉高":["汉高"],"快手汉高":["汉高"],"楚天骄":["楚天骄"],"迈巴赫司机":["楚天骄"],"时间零专员":["楚天骄"],"楚天骄全息残影":["楚天骄"],"康斯坦丁":["康斯坦丁"],"青铜与火之王（弟）":["康斯坦丁"],"李雾月":["李雾月"],"嵬名雾月":["李雾月"],"西夏古尸少年":["李雾月"],"芬里厄":["芬里厄"],"大地与山之王（兄）":["芬里厄"],"海拉":["芬里厄"],"叶胜":["叶胜"],"叶胜师兄":["叶胜"],"奥列夫":["奥列夫"],"路鸣泽·堂弟":["路鸣泽·堂弟"],"路鸣泽（堂弟）":["路鸣泽·堂弟"],"麻生真":["麻生真"],"索尼娅":["索尼娅"],"龙马弦一郎":["龙马弦一郎"],"曼斯·龙德施泰特":["曼斯·龙德施泰特"],"曼斯":["曼斯·龙德施泰特"],"三峡端的曼斯":["曼斯·龙德施泰特"],"娜塔莎":["娜塔莎"],"老赫尔佐格博士":["老赫尔佐格博士"],"酒德亚纪":["酒德亚纪"],"亚纪":["酒德亚纪"],"藤原勘助":["藤原勘助"],"藤原堪助":["藤原勘助"],"伊丽莎白·洛朗":["伊丽莎白·洛朗"],"洛朗女爵":["伊丽莎白·洛朗"],"夏洛子爵":["夏洛子爵"],"富山雅史":["富山雅史"],"徐淼淼":["徐淼淼"],"杜登":["杜登"],"樱井小暮":["樱井小暮"],"甘贝特侯爵":["甘贝特侯爵"],"范德比尔特":["范德比尔特"],"初代星之玛利亚":["初代星之玛利亚"],"利维坦":["利维坦"],"唐森":["唐森"],"罗马里奥·唐森":["唐森"],"安娜":["安娜"],"木村浩":["木村浩"],"海狗爪子":["海狗爪子"],"瓦洛佳":["瓦洛佳"],"黑王尼德霍格":["黑王尼德霍格"],"尼德霍格":["黑王尼德霍格"],"黑王尼德霍格胚胎":["黑王尼德霍格"],"卡尔副部长":["卡尔副部长"],"卡尔":["卡尔副部长"],"塞尔玛":["塞尔玛"],"屠小娇":["屠小娇"],"巴布鲁":["巴布鲁"],"林凤隆":["林凤隆"],"弗里德里希·冯·隆":["林凤隆"],"张伯伦少校":["张伯伦少校"],"徐岩岩":["徐岩岩"],"樱井明":["樱井明"],"赫尔薇尔":["赫尔薇尔"],"阿尔法":["阿尔法"],"鬼":["鬼"],"万博倩":["万博倩"],"博倩":["万博倩"],"中岛早苗":["中岛早苗"],"公猪尼奥":["公猪尼奥"],"唐威":["唐威"],"奥尔露恩":["奥尔露恩"],"安东":["安东"],"安德鲁·加图索":["安德鲁·加图索"],"宫本泽":["宫本泽"],"小钱形平次":["小钱形平次"],"布莱尔·比特纳":["布莱尔·比特纳"],"帕西诺":["帕西诺"],"森隆子":["森隆子"],"烟灰":["烟灰"],"爱德华":["爱德华"],"白王":["白王"],"圣骸":["白王"],"绫小路熏":["绫小路熏"],"老林":["老林"],"舞王":["舞王"],"莫德勒":["莫德勒"],"辉夜姬":["辉夜姬"],"野田寿":["野田寿"],"长谷川义隆":["长谷川义隆"],"青木千夏":["青木千夏"],"马克西姆":["马克西姆"],"马耶克勋爵":["马耶克勋爵"],"陈墨瞳之父":["陈墨瞳之父"],"陈先生":["陈墨瞳之父"],"诺诺生父":["陈墨瞳之父"]};
/* 龙族楼层（酒馆助手脚本宿主适配层 · ADR 0008）
 * 构建楼层.cjs 在此段之前注入四个常量：
 *   PROSE_CSS    样稿/正文样稿.html 的 <style id="lzp-style"> 全文
 *   PROSE_CODE   样稿/正文样稿.html 的 <script id="lzp-prose"> 全文（注册 window.LZProse）
 *   LZ_ACTS      [[卷, 篇名, [幕名…]]…]，核对 131 幕进度用
 *   LZ_ALIASES   编译期 132 位角色别名索引（供认人与伪装防剧透遮罩使用）
 * 职责：
 * 1 AI 回复里的 <UpdateVariable> 块显示成可折叠“变量更新”卡片；流式未闭合时显示“变量更新中…”。
 * 2 正文区：严格仅认行首第 0 列单独成行的 <content>…</content>，交由 window.LZProse 渲染三主题书卷无框画卷、幕签、对白、转场、六类能力签与命数气运。
 * 3 发给 AI 之前：只裁剪最近 N 层以外的旧 <UpdateVariable> 块（默认 3 层）并清理 <StatusPlaceHolderImpl/>；2d10 发前投骰维持由 龙族ZOD 唯一执行，本层只读已落库的 stat_data.战斗.裁决 渲染只读交锋折叠卡。
 * 4 在每层 AI 回复末尾留快照徽章位 [data-lz-snap]，与 龙族状态栏 无缝对接；实时同步 localStorage['lz-dragon-raja-hud-v5'] 换肤与自定义裁剪头像。
 * 5 脚本按钮“排除渲染”：隐藏自定义起止标签包住的思维链等内容，自动清理 <thinking>/<think> 等预设标签（仅改显示，不改原文）。
 */
(function () {
  'use strict';
  const NAME = '龙族楼层';
  const GLOBAL = '__LZ_FLOOR__';
  const KEEP_KEY = '保留更新块层数';
  const DEFAULT_KEEP = 3;
  const OPEN = '<UpdateVariable>', CLOSE = '</UpdateVariable>';
  const BLOCKS = /<UpdateVariable>[\s\S]*?<\/UpdateVariable>/gu;
  const HAS_BLOCK = /<UpdateVariable>[\s\S]*?<\/UpdateVariable>/u;
  const UNCLOSED = /<UpdateVariable>(?:(?!<\/UpdateVariable>)[\s\S])*$/u;
  // 严格只认行首第 0 列单独成行的 <content>…</content>，绝不吞思维链里的行内提及，也绝不对无 <content> 的楼层整层改写
  const CONTENT_ALL = /^<content>[ \t]*(?:\r?\n|$)((?:(?!^<content>[ \t]*(?:\r?\n|$))[\s\S])*?)(?:(<\/content>[ \t]*(?=\r?\n|$))|(?=^<UpdateVariable>[ \t]*(?:\r?\n|$))|(?![\s\S]))/gimu;
  const HAS_CONTENT = /^<content>[ \t]*(?:\r?\n|$)/imu;
  const UPD_ALL = /^[ \t]*<UpdateVariable>((?:(?!^[ \t]*<UpdateVariable>)[\s\S])*?)(<\/UpdateVariable>|(?![\s\S]))/gimu;
  const SLOT_CONTENT = '[data-lz-content]', SLOT_UPD = '[data-lz-upd]';
  const EXT_LIVE_SEL = '.TH-render, .image-tag-button, .st-chatu8-image-button, .st-chatu8-image-span, .st-chatu8-image-container, .st-chatu8-collapse-wrapper, [data-chatu8-managed], button, iframe';
  const EXT_WIDGET_SEL = '.TH-render, .TH-streaming, .lzp-ctrl, .lzp-orn, .lz-first-guard, .image-tag-button, .st-chatu8-image-button, .st-chatu8-image-span, .st-chatu8-image-container, .st-chatu8-collapse-wrapper, [data-chatu8-managed]';
  const OWN_REGEX = /^龙族正文区/u;
  const FMT_HOOK = '__LZ_FMT_HOOK__';
  const IS_FRONTEND = /html>|<head>|<body/u;
  const PLACEHOLDER = /<StatusPlaceHolderImpl\s*\/?>/giu;
  const HAS_PLACEHOLDER = /<StatusPlaceHolderImpl\s*\/?>/iu;
  const HUD_STORE_KEY = 'lz-dragon-raja-hud-v5';
  const PROSE_KEY = 'lz-prose:v1';
  const EX_START = '排除渲染起始标签', EX_END = '排除渲染结束标签';
  const REVIEW_KEY = '显示核心审查';
  const REVIEW = /<(核心审查|战斗审查)>([\s\S]*?)(?:<\/\1>|(?=^[ \t]*<content>)|(?![\s\S]))/mu;
  const REVIEW_ALL = /<(?:核心审查|战斗审查)>([\s\S]*?)(?:<\/(?:核心审查|战斗审查)>|(?=^[ \t]*<content>)|(?![\s\S]))/gmu;
  const ANALYSIS_GROUPS = ['时空', '时空与地图', '时空与原作', '原作指导', '蝴蝶效应', '人物在场', '人物与成长', '人物', '关系', '关系与记忆', '成长', '主角成长', '资源与伤势', '资源战斗', '生效状态', '战斗', '物品与钱包', '资产组织', '组织', '社团与组织', '地图', '地图与行程', '气运', '气运契约', '契约与交易', '交易', '扩展', '叙事核心', '金手指', '轮回'];

  const W = (() => { try { if (window.parent && window.parent !== window && window.parent.document) return window.parent; } catch (_) { /* 跨域退回本窗口 */ } return window; })();
  const D = W.document;
  const ctx = () => { try { return W.SillyTavern && W.SillyTavern.getContext ? W.SillyTavern.getContext() : null; } catch (_) { return null; } };
  const chat = () => { const c = ctx(); return c && Array.isArray(c.chat) ? c.chat : []; };
  const mvu = () => (typeof Mvu === 'object' && Mvu) || window.Mvu || W.Mvu || null;

  // ───────── 0. 显示前文字清理（纯函数，不改聊天记录原文） ─────────
  function unwrapProtocolFences(raw) {
    const text = String(raw == null ? '' : raw);
    const opening = /(^|\n)[ \t]{0,3}(`{3,}|~{3,})[^\n]*\n/gu;
    let out = '', cursor = 0, match;
    while ((match = opening.exec(text))) {
      const bodyStart = opening.lastIndex;
      const protocol = /^\s*<(content|UpdateVariable|Interleaving)\b[^>]*>/iu.exec(text.slice(bodyStart));
      const closeFence = new RegExp(`^[ \\t]{0,3}${match[2][0]}{${match[2].length},}[ \\t]*$`, 'gmu');
      if (protocol) {
        const element = new RegExp(`<(content|UpdateVariable|Interleaving|thinking|think|type)\\b[^>]*>|^[ \\t]{0,3}${match[2][0]}{${match[2].length},}[ \\t]*$`, 'gimu');
        element.lastIndex = bodyStart;
        let item, fence = null;
        while ((item = element.exec(text))) {
          if (!item[1]) { fence = item; break; }
          const closeTag = new RegExp(`<\\/${item[1]}\\s*>`, 'giu');
          closeTag.lastIndex = element.lastIndex;
          if (!closeTag.exec(text)) break;
          element.lastIndex = closeTag.lastIndex;
        }
        out += text.slice(cursor, match.index) + match[1] + text.slice(bodyStart, fence ? fence.index : text.length);
        cursor = fence ? fence.index + fence[0].length : text.length;
        opening.lastIndex = cursor;
        continue;
      }
      closeFence.lastIndex = bodyStart;
      const fence = closeFence.exec(text);
      const from = cursor;
      cursor = fence ? fence.index + fence[0].length : text.length;
      out += text.slice(from, cursor);
      opening.lastIndex = cursor;
    }
    return out + text.slice(cursor);
  }

  function cleanPresetTags(raw, keep) {
    const text = unwrapProtocolFences(raw);
    const token = /^[ \t]{0,3}(`{3,}|~{3,})[^\n]*$|<(think(?:ing)?)\b[^>]*>|<\/?Interleaving\b[^>]*>|<type\b[^>]*>/gimu;
    let out = '', cursor = 0, protectedTail = false, match;
    while ((match = token.exec(text))) {
      out += text.slice(cursor, match.index);
      if (match[1]) {
        const endFence = new RegExp(`^[ \\t]{0,3}${match[1][0]}{${match[1].length},}[ \\t]*$`, 'gmu');
        endFence.lastIndex = token.lastIndex + 1;
        const close = endFence.exec(text);
        cursor = close ? close.index + close[0].length : text.length;
        out += text.slice(match.index, cursor);
        protectedTail = !close;
      } else if (match[2]) {
        const close = new RegExp(`<\\/${match[2]}\\s*>`, 'giu');
        close.lastIndex = token.lastIndex;
        const end = close.exec(text);
        cursor = end ? close.lastIndex : text.length;
        if (keep && keep.think) out += text.slice(match.index, cursor);
      } else if (/^<type\b/iu.test(match[0])) {
        const close = /<\/type\s*>/giu;
        close.lastIndex = token.lastIndex;
        const end = close.exec(text);
        cursor = end ? close.lastIndex : text.length;
        const value = text.slice(token.lastIndex, end ? end.index : text.length).trim();
        if ((keep && keep.type) || !/^(?:non|none|normal)$/iu.test(value)) out += text.slice(match.index, cursor);
      } else {
        cursor = token.lastIndex;
        if (keep && keep.interleave) out += match[0];
      }
      token.lastIndex = cursor;
    }
    out += text.slice(cursor);
    if (!protectedTail) {
      const tags = [];
      if (!(keep && keep.think)) tags.push('<thinking>', '<think>');
      if (!(keep && keep.interleave)) tags.push('<interleaving>', '</interleaving>');
      if (!(keep && keep.type)) tags.push('<type>');
      const at = tags.length ? out.lastIndexOf('<') : -1;
      if (at >= 0) {
        const tail = out.slice(at).toLowerCase();
        if (tail.length >= 3 && tags.some((tag) => tag.startsWith(tail))) out = out.slice(0, at);
      }
    }
    return out;
  }

  function excludeFloorText(raw, range) {
    const text = String(raw == null ? '' : raw);
    const start = (range && range.start) || '', end = (range && range.end) || '';
    if (!end) return text;
    if (!start) {
      const at = text.indexOf(end);
      if (at !== -1) return text.slice(at + end.length);
      const opening = end.startsWith('</') && end.endsWith('>') ? `<${end.slice(2)}` : '';
      return opening && text.includes(opening) ? '' : text;
    }
    let out = '', cursor = 0, at;
    while ((at = text.indexOf(start, cursor)) !== -1) {
      out += text.slice(cursor, at);
      const close = text.indexOf(end, at + start.length);
      if (close === -1) return out;
      cursor = close + end.length;
    }
    const tail = text.slice(cursor);
    for (let size = Math.min(start.length - 1, tail.length); size >= 2; size -= 1) {
      if (tail.endsWith(start.slice(0, size))) return out + tail.slice(0, -size);
    }
    return out + tail;
  }

  // ───────── 1. 变量更新块拆块与解析（纯函数） ─────────
  function splitBlocks(text) {
    const s = String(text || '');
    const parts = [];
    let pos = 0;
    for (;;) {
      const i = s.indexOf(OPEN, pos);
      if (i < 0) { parts.push({ text: s.slice(pos) }); break; }
      parts.push({ text: s.slice(pos, i) });
      const j = s.indexOf(CLOSE, i);
      if (j < 0) { parts.push({ block: s.slice(i + OPEN.length), closed: false }); break; }
      parts.push({ block: s.slice(i + OPEN.length, j), closed: true });
      pos = j + CLOSE.length;
    }
    return parts;
  }
  function pickTag(body, tag) {
    const m = body.match(new RegExp(`<${tag}>([\\s\\S]*?)(?:</${tag}>|$)`, 'u'));
    return m ? m[1].trim() : '';
  }
  function parseBlock(body) {
    const analysis = pickTag(body, 'analysis');
    const patchText = pickTag(body, 'JSONPatch');
    const rows = analysis.split(/\r?\n/u).map((l) => l.trim()).filter(Boolean).map((l) => {
      const k = l.indexOf('｜') >= 0 ? l.indexOf('｜') : l.indexOf('|');
      return k > 0 ? [l.slice(0, k).trim(), l.slice(k + 1).trim()] : ['', l];
    });
    let ops = null, error = '';
    if (patchText) {
      try {
        const v = JSON.parse(patchText);
        if (Array.isArray(v)) ops = v; else error = 'JSONPatch 不是数组';
      } catch (e) { error = 'JSONPatch 不是合法 JSON：' + e.message; }
    } else error = '没有 JSONPatch';
    return { rows, ops, error };
  }
  const short = (v, n = 90) => { let s; try { s = typeof v === 'string' ? v : JSON.stringify(v); } catch (_) { s = String(v); } return s && s.length > n ? s.slice(0, n) + '…' : s; };
  const decodePath = (p) => String(p || '').split('/').slice(1).map((x) => x.replace(/~1/gu, '/').replace(/~0/gu, '~')).join(' › ');
  const OP_NAME = { add: '新增', replace: '改为', remove: '删除', move: '移动' };
  const fmtPower = (n) => {
    const v = Number(n);
    if (!Number.isFinite(v)) return String(n ?? '—');
    if (v >= 1e8) return (Math.round((v / 1e8) * 100) / 100) + '亿';
    if (v >= 1e4) return (Math.round((v / 1e4) * 10) / 10) + '万';
    return Math.round(v).toLocaleString('en-US');
  };

  // ───────── 2. 区外折叠卡片（变量更新 / 审查 / 2d10 战斗裁决） ─────────
  function el(tag, attrs, ...kids) {
    const n = D.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'text') n.textContent = v; else n.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) n.append(c.nodeType ? c : D.createTextNode(String(c)));
    return n;
  }
  function card(part) {
    if (!part.closed) {
      return el('div', { class: 'lz-upd', 'data-pending': true, role: 'status' },
        el('span', { class: 'lz-upd-dot', 'aria-hidden': 'true' }), '变量更新中…',
        el('small', { text: '生成结束后仍停在这里，说明更新块没写完整（缺 </UpdateVariable>），这一轮变量不会更新。' }));
    }
    const r = parseBlock(part.block);
    const changes = r.ops ? r.ops.length : 0;
    const kept = r.rows.filter(([, v]) => /^保持/u.test(v)).length;
    const sum = el('summary', null,
      el('b', { text: '变量更新' }),
      el('span', { class: 'lz-upd-n', text: r.error ? r.error : changes ? `改动 ${changes} 处` : '无改动' }),
      r.rows.length ? el('span', { class: 'lz-upd-n', text: `${r.rows.length - kept} 项有变化` }) : null);
    const rows = r.rows.map(([k, v]) => el('div', { class: 'lz-upd-r', 'data-keep': /^保持/u.test(v) ? 'true' : null, 'data-unknown': k && !ANALYSIS_GROUPS.includes(k) ? 'true' : null },
      el('span', { class: 'lz-upd-k', text: k || '—' }), el('span', { text: v })));
    const ops = (r.ops || []).map((o) => el('li', null,
      el('code', { text: OP_NAME[o && o.op] || String(o && o.op) }), ' ', el('span', { class: 'lz-upd-p', text: decodePath(o && (o.path || o.from)) }),
      o && o.op === 'move' ? el('span', { text: ' → ' + decodePath(o.to || o.path) }) : null,
      o && 'value' in o ? el('span', { class: 'lz-upd-v', text: ' ＝ ' + short(o.value) }) : null));
    return el('details', { class: 'lz-upd', 'data-error': r.error ? 'true' : null }, sum,
      el('div', { class: 'lz-upd-b' }, rows.length ? el('div', { class: 'lz-upd-rows' }, rows) : null, ops.length ? el('ol', { class: 'lz-upd-ops' }, ops) : null));
  }

  const CSS = `
:is(.mes_text,.TH-streaming) .lz-upd{margin:.6em 0;border:1px solid var(--SmartThemeBorderColor,#5557);border-left-width:3px;padding:0;font-size:.92em;line-height:1.55;background:color-mix(in srgb,var(--SmartThemeBlurTintColor,#000) 35%,transparent)}
:is(.mes_text,.TH-streaming) .lz-upd>summary{cursor:pointer;display:flex;flex-wrap:wrap;gap:.3em .9em;align-items:baseline;padding:.35em .7em;list-style:none}
:is(.mes_text,.TH-streaming) .lz-upd>summary::-webkit-details-marker{display:none}
:is(.mes_text,.TH-streaming) .lz-upd>summary::before{content:"▸";opacity:.7}
:is(.mes_text,.TH-streaming) .lz-upd[open]>summary::before{content:"▾"}
:is(.mes_text,.TH-streaming) .lz-upd-n{opacity:.75;font-size:.92em}
:is(.mes_text,.TH-streaming) .lz-upd[data-error] .lz-upd-n:first-of-type{color:var(--warning,#d98b3a);opacity:1}
:is(.mes_text,.TH-streaming) .lz-upd-b{padding:.2em .7em .6em;border-top:1px dashed var(--SmartThemeBorderColor,#5557)}
:is(.mes_text,.TH-streaming) .lz-upd-r{display:grid;grid-template-columns:6.8em minmax(0,1fr);gap:.6em;padding:.12em 0}
:is(.mes_text,.TH-streaming) .lz-upd-r[data-keep]{opacity:.55}
:is(.mes_text,.TH-streaming) .lz-upd-k{font-weight:600}
:is(.mes_text,.TH-streaming) .lz-upd-r[data-unknown] .lz-upd-k{text-decoration:underline dotted}
:is(.mes_text,.TH-streaming) .lz-upd-ops{margin:.4em 0 0;padding-left:1.6em;font-size:.92em}
:is(.mes_text,.TH-streaming) .lz-upd-ops code{font-size:.92em}
:is(.mes_text,.TH-streaming) .lz-upd-v{opacity:.8;word-break:break-all}
:is(.mes_text,.TH-streaming) .lz-review-b{white-space:pre-wrap;font-size:.92em;opacity:.85}
:is(.mes_text,.TH-streaming) .lz-upd[data-pending]{display:flex;flex-wrap:wrap;align-items:center;gap:.5em;padding:.35em .7em}
:is(.mes_text,.TH-streaming) .lz-upd[data-pending] small{flex-basis:100%;opacity:.6}
:is(.mes_text,.TH-streaming) .lz-upd-dot{width:.55em;height:.55em;border-radius:50%;background:currentColor;opacity:.6;animation:lz-upd-pulse 1.2s ease-in-out infinite}
@keyframes lz-upd-pulse{50%{opacity:.15}}
@media (prefers-reduced-motion:reduce){:is(.mes_text,.TH-streaming) .lz-upd-dot{animation:none}}
:is(.mes_text,.TH-streaming) .lz-snap-slot:empty{display:none}
:is(.mes_text,.TH-streaming) .lz-first-guard{display:none!important}
:is(.mes_text,.TH-streaming) .lz-verdict{margin:.55em 0;border:1px solid color-mix(in srgb,var(--SmartThemeQuoteColor,#d4af37) 48%,#5557);border-left:3px solid var(--SmartThemeQuoteColor,#d4af37);background:color-mix(in srgb,var(--SmartThemeBlurTintColor,#000) 42%,transparent);font-size:.9em;line-height:1.55;border-radius:4px}
:is(.mes_text,.TH-streaming) .lz-verdict>summary{cursor:pointer;display:flex;flex-wrap:wrap;gap:.3em .75em;align-items:center;padding:.38em .75em;list-style:none}
:is(.mes_text,.TH-streaming) .lz-verdict>summary::-webkit-details-marker{display:none}
:is(.mes_text,.TH-streaming) .lz-verdict-tag{padding:1px 7px;border-radius:2px;font-weight:700;font-size:.88em;background:color-mix(in srgb,var(--SmartThemeQuoteColor,#d4af37) 22%,transparent);border:1px solid color-mix(in srgb,var(--SmartThemeQuoteColor,#d4af37) 55%,transparent)}
:is(.mes_text,.TH-streaming) .lz-verdict[data-bad="1"]{border-left-color:#d9534f}
:is(.mes_text,.TH-streaming) .lz-verdict[data-bad="1"] .lz-verdict-tag{background:rgba(217,83,79,.2);border-color:rgba(217,83,79,.6);color:#ffb3b0}
:is(.mes_text,.TH-streaming) .lz-verdict-b{padding:.35em .8em .65em;border-top:1px dashed var(--SmartThemeBorderColor,#5557);font-size:.92em;display:grid;gap:.25em}
/* 区外折叠条（变量更新 / 审查 / 2d10 交锋）跟随正文画卷三主题视觉和谐；切回原生背景时自动退回酒馆原生样式 */
html:not([data-lzp-bg="native"])[data-lzp-root="ivory"] :is(.mes_text,.TH-streaming) .lz-upd{background:#F6F1E6;color:#28221B;border-color:rgba(184,151,98,.42);border-left-color:#B89352;border-radius:4px}
html:not([data-lzp-bg="native"])[data-lzp-root="ivory"] :is(.mes_text,.TH-streaming) .lz-upd-b{border-top-color:rgba(184,151,98,.35)}
html:not([data-lzp-bg="native"])[data-lzp-root="ivory"] :is(.mes_text,.TH-streaming) .lz-verdict{background:#F8F2E7;color:#28221B;border-color:rgba(184,151,98,.46);border-left-color:#C66E4B}
html:not([data-lzp-bg="native"])[data-lzp-root="ivory"] :is(.mes_text,.TH-streaming) .lz-verdict-tag{background:rgba(198,110,75,.12);border-color:rgba(198,110,75,.48);color:#9B4527}
html:not([data-lzp-bg="native"])[data-lzp-root="ivory"] :is(.mes_text,.TH-streaming) .lz-verdict[data-bad="1"] .lz-verdict-tag{background:rgba(192,46,46,.12);border-color:rgba(192,46,46,.5);color:#A82424}
html:not([data-lzp-bg="native"])[data-lzp-root="ivory"] :is(.mes_text,.TH-streaming) .lz-verdict-b{border-top-color:rgba(184,151,98,.35)}
html:not([data-lzp-bg="native"])[data-lzp-root="minimal"] :is(.mes_text,.TH-streaming) .lz-upd{background:#FAF9F5;color:#181818;border-color:rgba(24,24,24,.18);border-left-color:#181818;border-radius:2px}
html:not([data-lzp-bg="native"])[data-lzp-root="minimal"] :is(.mes_text,.TH-streaming) .lz-upd-b{border-top-color:rgba(24,24,24,.16)}
html:not([data-lzp-bg="native"])[data-lzp-root="minimal"] :is(.mes_text,.TH-streaming) .lz-verdict{background:#FAF9F5;color:#181818;border-color:rgba(24,24,24,.22);border-left-color:#C02E2E;border-radius:2px}
html:not([data-lzp-bg="native"])[data-lzp-root="minimal"] :is(.mes_text,.TH-streaming) .lz-verdict-tag{background:rgba(192,46,46,.08);border-color:rgba(192,46,46,.42);color:#A31F1F}
html:not([data-lzp-bg="native"])[data-lzp-root="minimal"] :is(.mes_text,.TH-streaming) .lz-verdict-b{border-top-color:rgba(24,24,24,.16)}
html:not([data-lzp-bg="native"])[data-lzp-root="prism"] :is(.mes_text,.TH-streaming) .lz-upd{background:color-mix(in srgb,var(--SmartThemeBlurTintColor,#0e131f) 72%,rgba(255,255,255,.04));color:var(--SmartThemeBodyColor,#E4E9F5);border-color:rgba(128,176,255,.26);border-left-color:#72B6FF;border-radius:5px}
html:not([data-lzp-bg="native"])[data-lzp-root="prism"] :is(.mes_text,.TH-streaming) .lz-upd-b{border-top-color:rgba(128,176,255,.2)}
html:not([data-lzp-bg="native"])[data-lzp-root="prism"] :is(.mes_text,.TH-streaming) .lz-verdict{background:color-mix(in srgb,var(--SmartThemeBlurTintColor,#101624) 74%,rgba(255,255,255,.04));color:var(--SmartThemeBodyColor,#E4E9F5);border-color:rgba(166,130,255,.32);border-left-color:#A682FF;border-radius:5px}
html:not([data-lzp-bg="native"])[data-lzp-root="prism"] :is(.mes_text,.TH-streaming) .lz-verdict-tag{background:rgba(114,182,255,.16);border-color:rgba(114,182,255,.48);color:#AEE0FF}
html:not([data-lzp-bg="native"])[data-lzp-root="prism"] :is(.mes_text,.TH-streaming) .lz-verdict[data-bad="1"]{border-left-color:#FF6E8A}
html:not([data-lzp-bg="native"])[data-lzp-root="prism"] :is(.mes_text,.TH-streaming) .lz-verdict[data-bad="1"] .lz-verdict-tag{background:rgba(255,110,138,.18);border-color:rgba(255,110,138,.55);color:#FFB3C1}
html:not([data-lzp-bg="native"])[data-lzp-root="prism"] :is(.mes_text,.TH-streaming) .lz-verdict-b{border-top-color:rgba(166,130,255,.22)}
#lz-ex{box-sizing:border-box;width:min(32rem,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 32px);margin:auto;padding:20px;overflow:auto;border:1px solid #6c6658;border-radius:2px;background:#191b1d;color:#e4dfd3;font:14px/1.65 system-ui,"Microsoft YaHei",sans-serif;text-align:left}
#lz-ex::backdrop{background:rgba(0,0,0,.65)}
#lz-ex form{display:grid;gap:10px;margin:0}
#lz-ex h2{margin:0;color:inherit;font-size:18px}
#lz-ex p{margin:0;color:#c1bbaf;overflow-wrap:anywhere}
#lz-ex label{color:inherit;font-weight:600}
#lz-ex input{box-sizing:border-box;width:100%;min-width:0;min-height:44px;margin:0;padding:8px;border:1px solid #6c6658;border-radius:2px;background:#111315;color:#eee9df;font:14px/1.5 ui-monospace,Consolas,monospace}
#lz-ex footer{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px}
#lz-ex button{min-height:40px;padding:6px 14px;border:1px solid #6c6658;border-radius:2px;background:#24272a;color:#eee9df;font:inherit;cursor:pointer}
#lz-ex button[type="submit"]{background:#e4dfd3;color:#191b1d;border-color:#e4dfd3}`;

  // ───────── 3. 正文本体加载与 131 幕索引、楼层变量、状态栏头像同步 ─────────
  let Prose = null;
  function loadProse() {
    try {
      if (typeof LZThemeSandbox !== 'undefined' && LZThemeSandbox && typeof LZThemeSandbox.installThemeRegistry === 'function') {
        W.LZThemeSandbox = W.LZThemeSandbox || LZThemeSandbox;
        LZThemeSandbox.installThemeRegistry(W);
      }
      new W.Function('window', 'document', 'localStorage', PROSE_CODE)(W, D, W.localStorage);
      Prose = W.LZProse || null;
    } catch (e) {
      console.error(`[${NAME}] 正文本体加载失败，正文按酒馆原样显示`, e);
      Prose = null;
    }
  }
  const CATALOG = { aliases: LZ_ALIASES || {} };
  const ACTS = (() => {
    const byArc = new Map(), byTitle = new Map();
    for (const [vol, arc, titles] of LZ_ACTS || []) {
      byArc.set(arc, { vol, titles });
      titles.forEach((t, i) => { if (!byTitle.has(t)) byTitle.set(t, [arc, i + 1]); });
    }
    return {
      resolve(q) {
        const arcName = String((q && q.arc) || '').replace(/\s+/gu, '');
        let hit = byArc.has(arcName) && q.no >= 1 && q.no <= byArc.get(arcName).titles.length ? [arcName, q.no] : null;
        if (!hit && q && q.title && byTitle.has(q.title)) hit = byTitle.get(q.title);
        if (!hit) return null;
        const a = byArc.get(hit[0]);
        return { known: true, vol: a.vol, arc: hit[0], no: hit[1], title: a.titles[hit[1] - 1], at: hit[1], of: a.titles.length };
      },
    };
  })();

  const statCache = new Map();
  function readMessageVars(id) {
    const M = mvu();
    if (M && typeof M.getMvuData === 'function') {
      try {
        const mv = M.getMvuData({ type: 'message', message_id: id });
        if (mv && mv.stat_data) return mv;
      } catch (_) { /* 回退 getVariables */ }
    }
    if (typeof getVariables === 'function') return getVariables({ type: 'message', message_id: id });
    if (typeof W.getVariables === 'function') return W.getVariables({ type: 'message', message_id: id });
    return null;
  }
  function statAt(id) {
    try {
      const v = readMessageVars(id);
      const st = v && v.stat_data;
      return st && typeof st === 'object' && st.主角 && st.时空 ? st : null;
    } catch (_) { return null; }
  }
  function statFor(id) {
    if (statCache.has(id)) return statCache.get(id);
    let found = null;
    for (let i = id, n = 0; i >= 0 && n < 8 && !found; i -= 1, n += 1) found = statAt(i);
    statCache.set(id, found);
    return found;
  }
  let hudFacesCache = null;
  function hudFaces() {
    if (hudFacesCache) return hudFacesCache;
    try { hudFacesCache = (JSON.parse(W.localStorage.getItem(HUD_STORE_KEY) || '{}').faces) || {}; } catch (_) { hudFacesCache = {}; }
    return hudFacesCache;
  }
  const persona = () => { try { return (typeof getPersonaAvatarPath === 'function' && getPersonaAvatarPath('current')) || null; } catch (_) { return null; } };
  function surface() {
    try {
      const m = /rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/u.exec(W.getComputedStyle(D.querySelector('#chat .mes_text') || D.getElementById('chat') || D.body).color || '');
      if (!m) return 'dark';
      return (0.2126 * Number(m[1]) + 0.7152 * Number(m[2]) + 0.0722 * Number(m[3])) / 255 > 0.5 ? 'dark' : 'light';
    } catch (_) { return 'dark'; }
  }

  let version = 0;
  let statVersion = 0;
  function currentLook() {
    const p = Prose && typeof Prose.getPrefs === 'function'
      ? Prose.getPrefs()
      : { theme: 'ivory', fontSize: 15, font: 'serif', motion: 'full', nativeBg: false, avatarSize: 64, quote: 'single', heroAlign: 'left' };
    let motion = p.motion;
    if (motion === 'full') {
      try { if (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches) motion = 'reduced'; } catch (_) { /* ignore */ }
    }
    const nativeBg = !!p.nativeBg;
    const hostSurf = surface();
    const pol = Prose && typeof Prose.polarityOf === 'function' ? Prose.polarityOf(p.theme) : (p.theme === 'prism' ? 'dark' : 'light');
    const look = {
      theme: p.theme,
      fontSize: p.fontSize,
      font: p.font,
      motion,
      nativeBg,
      avatarSize: p.avatarSize || 64,
      quote: p.quote || 'single',
      heroAlign: p.heroAlign || 'left',
      hostSurface: hostSurf,
      surface: nativeBg ? hostSurf : pol,
    };
    look.key = String(version);
    return look;
  }

  const played = new Map();
  let generating = false, generatedAt = -1e9, streamGuardUntil = 0;
  const isHostGenerating = () => generating || !!(D.body && D.body.dataset && D.body.dataset.generating === 'true');
  const isStreamActive = () => isHostGenerating() || W.performance.now() < streamGuardUntil;
  const chatKey = () => { try { const c = ctx(); return String(c && c.getCurrentChatId ? c.getCurrentChatId() : c && (c.chatId || c.chat_id) || ''); } catch (_) { return ''; } };
  function playAt(key, id) {
    const now = W.performance.now();
    if (played.has(key)) { const t = (now - played.get(key)) / 1000; return t < 3 ? t : null; }
    const live = (isHostGenerating() || now - generatedAt < 2500) && id === chat().length - 1;
    played.set(key, live ? now : -1e9);
    return live ? 0 : null;
  }

  // ───────── 4. 排除渲染与审查调试折叠卡 ─────────
  function readExclusion() {
    try {
      const v = (typeof getVariables === 'function' ? getVariables({ type: 'script' }) : null) || {};
      return { start: typeof v[EX_START] === 'string' ? v[EX_START].trim() : '', end: typeof v[EX_END] === 'string' ? v[EX_END].trim() : '' };
    } catch (_) { return { start: '', end: '' }; }
  }
  let exclusion = { start: '', end: '' };
  let showReview = false;
  function readReview() {
    try { const v = ((typeof getVariables === 'function' ? getVariables({ type: 'script' }) : null) || {})[REVIEW_KEY]; return v === true || v === 'true'; } catch (_) { return false; }
  }
  function syncReview(textEl, raw) {
    const old = textEl.querySelector('.lz-review');
    const all = showReview ? [...raw.matchAll(new RegExp(REVIEW.source, 'gmu'))] : [];
    const body = all.map((m) => `【${m[1]}】\n${m[2].trim()}`).filter(Boolean).join('\n\n');
    if (!body) { if (old) old.remove(); return; }
    if (old && old.__lzSrc === body) return;
    const node = el('details', { class: 'lz-upd lz-review' },
      el('summary', null, el('b', { text: '审查记录（核心 / 战斗）' }), el('span', { class: 'lz-upd-n', text: '调试显示（脚本变量“显示核心审查”）；AI 看不到这段' })),
      el('div', { class: 'lz-upd-b lz-review-b', text: body }));
    node.__lzSrc = body;
    if (old) { old.replaceWith(node); return; }
    const slot = textEl.querySelector(SLOT_CONTENT);
    if (slot && slot.parentNode) slot.parentNode.insertBefore(node, slot); else textEl.prepend(node);
  }

  // ───────── 5. 只读渲染 龙族ZOD 已落库的 2d10 战斗对抗骰裁决折叠卡（绝不重复投骰） ─────────
  function syncBattleWidgets(textEl, id) {
    const oldCard = textEl.querySelector('.lz-verdict');
    const ownStat = statAt(id);
    const v = ownStat && ownStat.战斗 && ownStat.战斗.裁决;
    if (!v || typeof v !== 'object' || !v.结果 || !v.目标) {
      if (oldCard) oldCard.remove();
      return;
    }
    const pCtx = Prose && Prose.pure && typeof Prose.pure.context === 'function' ? Prose.pure.context({ stat: ownStat, catalog: CATALOG }) : null;
    const heroName = (ownStat.主角 && ownStat.主角.姓名) || '主角';
    const foeName = pCtx ? pCtx.shown(v.目标) : String(v.目标);
    const bad = /^(?:严重失利|明显受挫)$/u.test(v.结果 || '');
    const myPts = v.我方骰 && Array.isArray(v.我方骰.点数) ? `${v.我方骰.点数[0]}+${v.我方骰.点数[1]}` : '—';
    const foePts = v.敌方骰 && Array.isArray(v.敌方骰.点数) ? `${v.敌方骰.点数[0]}+${v.敌方骰.点数[1]}` : '—';
    const modSign = (n) => (Number(n) >= 0 ? '+' + Number(n) : String(n));
    const diceTxt = `2d10 [${myPts}] vs [${foePts}]（修正 ${modSign(v.总修正 || 0)}，净 ${modSign(v.净胜点 || 0)}）`;
    const sumText = `${heroName} ${v.维度 || ''} ${fmtPower(v.我方战力)} vs ${foeName} ${v.敌方维度 || ''} ${fmtPower(v.敌方战力)}`.replace(/\s+/gu, ' ').trim();
    const vKey = JSON.stringify([v.回合, v.结果, v.净胜点, foeName]);

    if (!oldCard || oldCard.__lzKey !== vKey) {
      const modParts = [];
      if (v.战力修正) modParts.push(`战力差 ${modSign(v.战力修正)}`);
      for (const [mk, mv] of Object.entries(v.修正 || {})) if (mv) modParts.push(`${mk} ${modSign(mv)}`);
      const dmg = v.伤势参考 && typeof v.伤势参考 === 'object'
        ? `伤势参考：对方约 ${Array.isArray(v.伤势参考.对方) ? v.伤势参考.对方.join('%～') + '%' : '—'} ｜ 己方约 ${Array.isArray(v.伤势参考.己方) ? v.伤势参考.己方.join('%～') + '%' : '—'}`
        : null;
      const cardNode = el('details', { class: 'lz-verdict', 'data-bad': bad ? '1' : null },
        el('summary', null,
          el('b', { text: `⚔️ 第 ${v.回合 || 1} 回合交锋` }),
          el('span', { class: 'lz-verdict-tag', text: v.结果 }),
          el('span', { class: 'lz-upd-n', text: `${sumText} ｜ ${diceTxt}` })),
        el('div', { class: 'lz-verdict-b' },
          el('div', { text: `战术：${v.战术 || '常规交锋'} ｜ 行动：${pCtx ? pCtx.concealText(v.行动 || '') : (v.行动 || '—')} ｜ 口径：${v.伤害口径 || '实战'}${v.可破防 === false ? '（难穿龙躯）' : ''}` }),
          modParts.length ? el('div', { text: `修正明细：${modParts.join('；')}` }) : null,
          v.战果参考 ? el('div', { text: `战果参考：${v.战果参考}` }) : null,
          dmg ? el('div', { text: dmg }) : null));
      cardNode.__lzKey = vKey;
      if (oldCard) oldCard.replaceWith(cardNode);
      else {
        const anchor = textEl.querySelector(SLOT_CONTENT) || textEl.querySelector('[data-lz-zone]') || textEl.firstChild;
        if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(cardNode, anchor);
        else textEl.prepend(cardNode);
      }
    }
  }

  // ───────── 6. 与酒馆正则及外部前端协同 ─────────
  let inInnerFormat = false;
  let keepsCache;
  let selfEmitDepth = 0;
  const pendingNotify = new Map();

  function beforeRegex(mes, info) {
    if (inInnerFormat || typeof mes !== 'string' || !mes) return mes;
    if (info && (info.isSystem || info.isUser || info.isReasoning)) return mes;
    if (info && Number(info.messageId) === 0 && mes.includes('<开局创建角色>')) return mes;
    const s = /(`{3,}|~{3,})/u.test(mes) ? unwrapProtocolFences(mes) : mes;
    if (!HAS_CONTENT.test(s)) return mes;
    return s
      .replace(REVIEW_ALL, '')
      .replace(CONTENT_ALL, '<div data-lz-content="1"></div>')
      .replace(UPD_ALL, '<div data-lz-upd="1"></div>');
  }
  function ensureFormatHook() {
    const c = ctx(), mf = c && c.messageFormatter;
    if (!mf || typeof mf.addHook !== 'function' || W[FMT_HOOK]) return;
    const stage = (mf.stage && mf.stage.BEFORE_REGEX) || 'beforeRegex';
    const order = mf.order && typeof mf.order.EARLIEST === 'number' ? mf.order.EARLIEST : 0;
    try {
      mf.addHook((mes, info) => {
        const cur = W[GLOBAL];
        return cur && typeof cur._beforeRegex === 'function' ? cur._beforeRegex(mes, info) : mes;
      }, { stage, order });
      W[FMT_HOOK] = true;
    } catch (_) { /* 旧版酒馆无此接口时仍靠角色显示正则 */ }
  }
  function activeDisplayRegexes() {
    if (typeof getTavernRegexes !== 'function') return [];
    const all = [];
    let ok = false;
    for (const opt of [{ type: 'global' }, { type: 'preset', name: 'in_use' }, { type: 'character', name: 'current' }]) {
      try {
        const res = getTavernRegexes(opt);
        if (Array.isArray(res)) { ok = true; all.push(...res); }
      } catch (_) { /* 旧版酒馆助手退回 scope 写法 */ }
    }
    if (!ok) {
      try { const res = getTavernRegexes({ scope: 'all', enable_state: 'enabled' }); if (Array.isArray(res)) all.push(...res); } catch (_) { return []; }
    }
    return all.filter((r) => r && r.enabled !== false && !OWN_REGEX.test(String(r.script_name || '')) && !/^龙族核心审查/u.test(String(r.script_name || ''))
      && (!r.destination || r.destination.display !== false) && (!r.source || r.source.ai_output !== false));
  }
  function currentKeeps() {
    if (keepsCache !== undefined) return keepsCache;
    const list = activeDisplayRegexes();
    if (!list.length) { keepsCache = null; return null; }
    let think = false, interleave = false, type = false;
    for (const r of list) {
      const f = String(r.find_regex || '');
      if (!think && /think/iu.test(f)) think = true;
      if (!interleave && /interleaving/iu.test(f)) interleave = true;
      if (!type && /<\\?\/?type\b/iu.test(f)) type = true;
    }
    keepsCache = think || interleave || type ? { think, interleave, type } : null;
    return keepsCache;
  }
  function hasUnrenderedFrontend(root) {
    if (!root) return false;
    for (const pre of root.querySelectorAll('pre')) {
      if (!pre.closest('.TH-render') && IS_FRONTEND.test(pre.textContent || '')) return true;
    }
    return false;
  }
  function syncStreamingMirror(mes, textEl, now) {
    if (!mes || !textEl || !Prose) return;
    const streamEl = mes.querySelector('.TH-streaming');
    if (!streamEl) return;
    const srcSlots = [...textEl.querySelectorAll(SLOT_CONTENT)];
    const dstSlots = [...streamEl.querySelectorAll(SLOT_CONTENT)];
    dstSlots.forEach((mSlot, i) => {
      const sSlot = srcSlots[i];
      if (!sSlot) return;
      if (sSlot.dataset.lzpKey && mSlot.dataset.lzpKey !== sSlot.dataset.lzpKey) mSlot.dataset.lzpKey = sSlot.dataset.lzpKey;
      const sFlow = sSlot.querySelector(':scope > .lzp-flow');
      if (sFlow) {
        let mFlow = mSlot.querySelector(':scope > .lzp-flow');
        if (!mFlow) {
          mFlow = D.createElement('div');
          mFlow.className = 'lzp-flow';
          mSlot.append(mFlow);
        }
        const clones = [...sFlow.childNodes].map((n) => n.cloneNode(true));
        patchFlow(mFlow, clones, true);
      }
      Prose.look(mSlot, now);
    });
    const srcUpds = [...textEl.querySelectorAll(SLOT_UPD)];
    const dstUpds = [...streamEl.querySelectorAll(SLOT_UPD)];
    dstUpds.forEach((mUpd, i) => {
      const sUpd = srcUpds[i];
      if (!sUpd || mUpd.__lzSrc === sUpd.__lzSrc) return;
      mUpd.replaceChildren(...[...sUpd.childNodes].map((n) => n.cloneNode(true)));
      mUpd.__lzSrc = sUpd.__lzSrc;
    });
  }
  function notifyFrontend(mes, textEl, id, notifyKey) {
    if (generating || !mes || !Number.isInteger(id) || id < 0) return;
    if (mes.__lzNotifiedSrc === notifyKey) return;
    const unrendered = hasUnrenderedFrontend(textEl);
    const streamingHost = !!mes.querySelector('.TH-streaming');
    if (!unrendered && !streamingHost) return;
    if (pendingNotify.has(id)) return;
    const E = typeof tavern_events === 'object' && tavern_events ? tavern_events : {};
    const tid = W.setTimeout(async () => {
      pendingNotify.delete(id);
      if (!W[GLOBAL] || !mes.isConnected) return;
      const needPre = hasUnrenderedFrontend(textEl);
      const needStream = !!mes.querySelector('.TH-streaming');
      mes.__lzNotifiedSrc = notifyKey;
      if (!needPre && !needStream) return;
      const c = ctx(), es = c && c.eventSource;
      if (!es || typeof es.emit !== 'function') return;
      selfEmitDepth += 1;
      try {
        if (needPre) await es.emit(E.MESSAGE_UPDATED || 'message_updated', id);
        await es.emit(E.CHARACTER_MESSAGE_RENDERED || 'character_message_rendered', id);
      } catch (_) { /* ignore */ } finally {
        selfEmitDepth -= 1;
      }
    }, 0);
    pendingNotify.set(id, tid);
  }

  // ───────── 7. 增量 DOM 补丁与流式防回顶 ─────────
  const seen = new WeakMap();
  const streamCache = new WeakMap();
  let streamFloor = { textEl: null, maxH: 0, timer: 0 };
  function releaseStreamFloor(immediate) {
    if (streamFloor.timer) { W.clearTimeout(streamFloor.timer); streamFloor.timer = 0; }
    const clear = () => {
      if (streamFloor.textEl) {
        try { streamFloor.textEl.style.removeProperty('min-height'); delete streamFloor.textEl.dataset.lzStreamLock; } catch (_) { /* ignore */ }
      }
      streamFloor.textEl = null;
      streamFloor.maxH = 0;
      streamFloor.timer = 0;
    };
    if (immediate || !streamFloor.textEl) { clear(); return; }
    streamFloor.timer = W.setTimeout(clear, 260);
  }
  function pinStreamHeight(textEl) {
    if (!textEl || !textEl.isConnected) return;
    if (streamFloor.timer) { W.clearTimeout(streamFloor.timer); streamFloor.timer = 0; }
    if (streamFloor.textEl && streamFloor.textEl !== textEl) releaseStreamFloor(true);
    const h = Math.ceil(Math.max(textEl.offsetHeight || 0, (textEl.getBoundingClientRect && textEl.getBoundingClientRect().height) || 0));
    if (h <= 0) return;
    if (streamFloor.textEl !== textEl) { streamFloor.textEl = textEl; streamFloor.maxH = h; }
    else if (h > streamFloor.maxH) streamFloor.maxH = h;
    const px = streamFloor.maxH + 'px';
    if (textEl.style.minHeight !== px) textEl.style.minHeight = px;
    if (textEl.dataset.lzStreamLock !== '1') textEl.dataset.lzStreamLock = '1';
  }
  function nodeSig(n) {
    if (!n) return '';
    if (n.nodeType === 3) return '#t:' + n.nodeValue;
    if (n.nodeType === 1) return n.outerHTML;
    return '#o:' + n.nodeType;
  }
  function hasExtLive(n) {
    return !!(n && n.nodeType === 1 && ((n.matches && n.matches(EXT_LIVE_SEL)) || (n.querySelector && n.querySelector(EXT_LIVE_SEL))));
  }
  function ensureFirstDivGuard(textEl) {
    if (!textEl) return;
    const firstDiv = textEl.querySelector(':scope > div');
    if (!firstDiv || firstDiv.classList.contains('lz-first-guard')) return;
    if (firstDiv.matches(SLOT_CONTENT + ', [data-lz-zone]') || firstDiv.querySelector(SLOT_CONTENT + ', [data-lz-zone]')) {
      const guard = textEl.querySelector(':scope > .lz-first-guard') || el('div', { class: 'lz-first-guard', hidden: true, 'aria-hidden': 'true' });
      textEl.prepend(guard);
    }
  }
  function resetStaleChatu8Markers(textEl) {
    if (!textEl || textEl.querySelector('.image-tag-button, .st-chatu8-image-button, .st-chatu8-image-container')) return;
    if (textEl.dataset) {
      if ('chatu8Processed' in textEl.dataset) delete textEl.dataset.chatu8Processed;
      if ('chatu8ContentLength' in textEl.dataset) delete textEl.dataset.chatu8ContentLength;
    }
    for (const attr of [...(textEl.attributes || [])]) {
      if (attr.name && attr.name.startsWith('data-tag-inserted-')) textEl.removeAttribute(attr.name);
    }
  }
  function syncSayPreservingBubble(a, b) {
    let changed = false;
    if (a.dataset.side !== b.dataset.side) { a.dataset.side = b.dataset.side; changed = true; }
    if (a.dataset.lzpTone !== b.dataset.lzpTone) { a.dataset.lzpTone = b.dataset.lzpTone; changed = true; }
    const fa = a.querySelector(':scope > .lzp-face'), fb = b.querySelector(':scope > .lzp-face');
    if (fa && fb && fa.outerHTML !== fb.outerHTML) { fa.replaceWith(fb); changed = true; }
    const na = a.querySelector(':scope > .lzp-col .lzp-say-hd'), nb = b.querySelector(':scope > .lzp-col .lzp-say-hd');
    if (na && nb && na.outerHTML !== nb.outerHTML) { na.replaceWith(nb); changed = true; }
    return changed;
  }
  function patchFlow(flow, nextNodes, preserveExt) {
    const cur = [...flow.childNodes];
    if (preserveExt && cur.length === nextNodes.length) {
      let changed = false;
      for (let i = 0; i < cur.length; i += 1) {
        const a = cur[i], b = nextNodes[i];
        if (a.nodeType === b.nodeType && nodeSig(a) === nodeSig(b)) continue;
        if (a.nodeType === 1 && b.nodeType === 1 && a.classList.contains('lzp-say') && b.classList.contains('lzp-say')) {
          if (hasExtLive(a)) {
            if (syncSayPreservingBubble(a, b)) changed = true;
            continue;
          }
          const na = a.querySelector(':scope > .lzp-col .lzp-name'), nb = b.querySelector(':scope > .lzp-col .lzp-name');
          const ba = a.querySelector(':scope > .lzp-col > .lzp-bubble'), bb = b.querySelector(':scope > .lzp-col > .lzp-bubble');
          if (ba && bb && a.dataset.side === b.dataset.side && a.hasAttribute('data-cont') === b.hasAttribute('data-cont')
            && ((na && nb && na.textContent === nb.textContent) || (!na && !nb))) {
            if (syncSayPreservingBubble(a, b)) changed = true;
            if (ba.outerHTML !== bb.outerHTML) { ba.replaceWith(bb); changed = true; }
            continue;
          }
        }
        if (hasExtLive(a)) continue;
        a.replaceWith(b);
        changed = true;
      }
      return changed;
    }
    if (preserveExt && flow.querySelector(EXT_LIVE_SEL)) {
      let changed = false;
      for (const cls of ['lzp-story', 'lzp-skill', 'lzp-qy', 'lzp-voice', 'lzp-say']) {
        const curList = cur.filter((n) => n.nodeType === 1 && n.classList.contains(cls));
        const nextList = nextNodes.filter((n) => n.nodeType === 1 && n.classList.contains(cls));
        if (curList.length !== nextList.length) continue;
        for (let i = 0; i < curList.length; i += 1) {
          const a = curList[i], b = nextList[i];
          if (nodeSig(a) === nodeSig(b)) continue;
          if (hasExtLive(a)) {
            if (cls === 'lzp-say' && syncSayPreservingBubble(a, b)) changed = true;
            continue;
          }
          a.replaceWith(b);
          changed = true;
        }
      }
      return changed;
    }
    let i = 0;
    const min = Math.min(cur.length, nextNodes.length);
    let sayPatched = false;
    while (i < min) {
      const a = cur[i], b = nextNodes[i];
      if (a.nodeType === b.nodeType && nodeSig(a) === nodeSig(b)) { i += 1; continue; }
      if (a.nodeType === 1 && b.nodeType === 1 && a.classList.contains('lzp-say') && b.classList.contains('lzp-say')
        && a.dataset.side === b.dataset.side && a.hasAttribute('data-cont') === b.hasAttribute('data-cont')) {
        const na = a.querySelector(':scope > .lzp-col .lzp-name'), nb = b.querySelector(':scope > .lzp-col .lzp-name');
        const ba = a.querySelector(':scope > .lzp-col > .lzp-bubble'), bb = b.querySelector(':scope > .lzp-col > .lzp-bubble');
        if (ba && bb && ((na && nb && na.textContent === nb.textContent) || (!na && !nb))) {
          if (syncSayPreservingBubble(a, b)) sayPatched = true;
          if (ba.outerHTML !== bb.outerHTML) { ba.replaceWith(bb); sayPatched = true; }
          i += 1;
          continue;
        }
      }
      break;
    }
    if (i === cur.length && i === nextNodes.length) return sayPatched;
    while (flow.childNodes.length > i) flow.lastChild.remove();
    if (i < nextNodes.length) flow.append(...nextNodes.slice(i));
    return true;
  }
  function slotBucket(mes) {
    let m = streamCache.get(mes);
    if (!m) { m = new Map(); streamCache.set(mes, m); }
    return m;
  }
  function formatted(text, msg, id) {
    const t = String(text || '').replace(PLACEHOLDER, '');
    if (!t.trim()) return '';
    const c = ctx();
    inInnerFormat = true;
    try {
      try { if (c && typeof c.messageFormatting === 'function') return c.messageFormatting(t, msg.name, !!msg.is_system, !!msg.is_user, id); } catch (_) { /* ignore */ }
      try { if (typeof formatAsDisplayedMessage === 'function') return formatAsDisplayedMessage(t, { message_id: id }); } catch (_) { /* ignore */ }
      const p = D.createElement('p'); p.textContent = t; return p.outerHTML;
    } finally {
      inInnerFormat = false;
    }
  }
  // 在每层 AI 回复末尾挂载 [data-lz-snap]，与 龙族状态栏 状态栏宿主.js 第 525 行快照徽章位无缝对接
  function ensureSlot(textEl, id) {
    if (textEl.querySelector(':scope > [data-lz-snap]')) return;
    textEl.append(el('div', { class: 'lz-snap-slot', 'data-lz-snap': String(id) }));
  }
  function proseNodes(text, msg, id, partNo, _look, streaming) {
    const clean = String(text || '').replace(PLACEHOLDER, '');
    if (!clean.trim()) return [];
    if (Prose) {
      try {
        const base = `${chatKey()}:${id}:${msg.swipe_id || 0}:${partNo}`;
        return Prose.build(clean, {
          format: (src) => formatted(src, msg, id),
          stat: statFor(id),
          acts: ACTS,
          catalog: CATALOG,
          hudFaces: hudFaces(),
          persona: persona(),
          floor: base,
          playAt: (key) => playAt(key, id),
          streaming: !!streaming,
        });
      } catch (e) { console.error(`[${NAME}] 第 ${id} 层正文没画出来，按酒馆原样显示`, e); }
    }
    const box = D.createElement('div');
    box.innerHTML = formatted(clean, msg, id);
    return [...box.childNodes];
  }

  let warnedNoSlot = false;
  function fillSlots(mes, textEl, raw, msg, id, look) {
    let slots = [...textEl.querySelectorAll(SLOT_CONTENT)];
    if (!slots.length && W[FMT_HOOK] && textEl.__lzReformatted !== raw) {
      const c = ctx();
      if (c && typeof c.messageFormatting === 'function') {
        try {
          textEl.__lzReformatted = raw;
          textEl.innerHTML = c.messageFormatting(raw, msg.name, !!msg.is_system, !!msg.is_user, id);
          mes.__lzNotifiedSrc = '';
          slots = [...textEl.querySelectorAll(SLOT_CONTENT)];
        } catch (_) { /* ignore */ }
      }
    }
    if (!slots.length) {
      if (!warnedNoSlot) {
        warnedNoSlot = true;
        const text = '回复里有 <content>，但卡里的“龙族正文区”显示正则未生效（角色正则未允许或被关闭）。本层先按严格 <content> 切片回退渲染；建议在正则设置中启用本角色正则。';
        console.warn(`[${NAME}]`, text);
        try { if (W.toastr && W.toastr.warning) W.toastr.warning(text, NAME, { timeOut: 12000 }); } catch (_) { /* ignore */ }
      }
      return false;
    }
    const now = look || currentLook();
    const keeps = currentKeeps();
    const keepsKey = keeps ? `${+!!keeps.think}${+!!keeps.interleave}${+!!keeps.type}` : '';
    const inners = [...raw.matchAll(CONTENT_ALL)].map((m) => ({ body: m[1], closed: !!m[2] }));
    const recentFloor = id >= chat().length - 2;
    const isLast = id === chat().length - 1;
    const genNow = isHostGenerating();
    const bucket = isLast ? slotBucket(mes) : null;
    const srcParts = [];
    let textRebuilt = false;
    let domChanged = false;
    slots.forEach((slot, i) => {
      const entry = inners[i] || { body: '', closed: true };
      const inner = cleanPresetTags(excludeFloorText(entry.body, exclusion), keeps);
      const isStreaming = genNow && isLast && !entry.closed;
      const live = recentFloor ? statVersion : (slot.__lzLiveVer ?? 0);
      const textKey = [inner, msg.swipe_id || 0, keepsKey, isStreaming ? 1 : 0].join('\u0000');
      const src = [textKey, now.key, live].join('\u0000');
      srcParts.push(src);
      const sKey = `${id}:c${i}`;
      slot.dataset.lzpKey = sKey;
      let flow = slot.querySelector(':scope > .lzp-flow');
      let restored = false;
      if (!flow && bucket && bucket.has(sKey)) {
        const cached = bucket.get(sKey);
        if (cached && cached.flow) {
          if (cached.orn && !slot.querySelector(':scope > .lzp-orn')) slot.prepend(cached.orn);
          slot.append(cached.flow);
          if (cached.ctrl && !slot.querySelector(':scope > .lzp-ctrl')) slot.append(cached.ctrl);
          flow = cached.flow;
          restored = true;
          domChanged = true;
        }
      }
      if (slot.__lzSrc !== src || !flow) {
        const sameText = slot.__lzTextKey === textKey && !!flow;
        if (!flow) {
          flow = el('div', { class: 'lzp-flow' });
          slot.replaceChildren(flow);
        }
        const nextNodes = proseNodes(inner, msg, id, i, now, isStreaming);
        if (sameText && flow.childNodes.length) {
          if (patchFlow(flow, nextNodes, true)) domChanged = true;
        } else if (isLast && (genNow || restored || flow.childNodes.length)) {
          if (patchFlow(flow, nextNodes, false)) domChanged = true;
        } else {
          flow.replaceChildren(...nextNodes);
          domChanged = true;
        }
        if (!sameText) textRebuilt = true;
        slot.__lzTextKey = textKey;
        slot.__lzLiveVer = live;
        slot.__lzSrc = src;
      }
      if (Prose) Prose.look(slot, now);
      if (bucket) {
        bucket.set(sKey, {
          flow,
          orn: slot.querySelector(':scope > .lzp-orn'),
          ctrl: slot.querySelector(':scope > .lzp-ctrl'),
        });
      }
    });
    const blocks = [...raw.matchAll(UPD_ALL)].map((m) => ({ block: m[1], closed: !!m[2] }));
    [...textEl.querySelectorAll(SLOT_UPD)].forEach((slot, i) => {
      const part = blocks[i];
      const src = part ? `${part.closed}\u0000${part.block}` : '';
      srcParts.push(src);
      if (slot.__lzSrc === src) return;
      slot.replaceChildren(...(part ? [card(part)] : []));
      slot.__lzSrc = src;
      domChanged = true;
    });
    if (domChanged) mes.__lzNotifiedSrc = '';
    if (textEl.dataset.lzpTheme && Prose) Prose.look(textEl, null);
    ensureFirstDivGuard(textEl);
    if (textRebuilt) resetStaleChatu8Markers(textEl);
    syncReview(textEl, raw);
    syncBattleWidgets(textEl, id);
    if (!genNow || !isLast) ensureSlot(textEl, id);
    if (isLast && genNow) pinStreamHeight(textEl);
    else if (streamFloor.textEl === textEl && !isStreamActive()) releaseStreamFloor(true);
    syncStreamingMirror(mes, textEl, now);
    const notifyKey = domChanged || !mes.__lzNotifiedSrc ? srcParts.join('\u0001') : mes.__lzNotifiedSrc;
    notifyFrontend(mes, textEl, id, notifyKey);
    return true;
  }

  function plainNodes(text, msg, id) {
    const clean = String(text || '').replace(PLACEHOLDER, '');
    if (!clean.trim()) return [];
    const box = D.createElement('div');
    box.innerHTML = formatted(clean, msg, id);
    return [...box.childNodes];
  }
  function process(mes, look) {
    if (!mes || !mes.isConnected) return;
    const id = Number(mes.getAttribute('mesid'));
    if (!Number.isInteger(id) || mes.getAttribute('is_user') === 'true' || mes.getAttribute('is_system') === 'true') return;
    const textEl = mes.querySelector('.mes_text');
    if (!textEl || textEl.querySelector('textarea')) return;
    const msg = chat()[id];
    if (!msg || msg.is_user || msg.is_system) return;
    const raw = String(msg.extra && typeof msg.extra.display_text === 'string' ? msg.extra.display_text : msg.mes == null ? '' : msg.mes);
    if (id === 0 && raw.includes('<开局创建角色>')) return;
    if (HAS_CONTENT.test(raw) && fillSlots(mes, textEl, raw, msg, id, look)) return;
    const keeps = currentKeeps();
    const keepsKey = keeps ? `${+!!keeps.think}${+!!keeps.interleave}${+!!keeps.type}` : '';
    const shown = cleanPresetTags(excludeFloorText(raw, exclusion), keeps);
    const zoned = HAS_CONTENT.test(shown);
    if (zoned || shown !== raw || shown.includes(OPEN) || HAS_PLACEHOLDER.test(shown) || seen.has(textEl)) {
      const now = look || currentLook();
      const isLast = id === chat().length - 1;
      const genNow = isHostGenerating();
      const zLive = zoned ? (id >= chat().length - 2 ? statVersion : (textEl.__lzZoneLiveVer ?? 0)) : 0;
      const zoneTextKey = [shown, msg.swipe_id || 0, keepsKey, zoned && genNow && isLast ? 1 : 0].join('\u0000');
      const src = [zoneTextKey, zoned ? now.key : '', zLive].join('\u0000');
      if (seen.get(textEl) !== src || ((!genNow || !isLast) && !textEl.querySelector(':scope > [data-lz-snap]'))) {
        const sameZoneText = zoned && textEl.__lzZoneTextKey === zoneTextKey;
        const liveZones = sameZoneText ? [...textEl.querySelectorAll('[data-lz-zone]')] : [];
        if (sameZoneText && liveZones.length) {
          let zi = 0;
          splitBlocks(shown).forEach((part, i) => {
            if (part.block != null) return;
            let k = 0;
            for (const m of part.text.matchAll(CONTENT_ALL)) {
              const box = liveZones[zi++];
              const flow = box && box.querySelector(':scope > .lzp-flow');
              if (box && flow) {
                const isStreaming = genNow && isLast && !m[2];
                const nextNodes = proseNodes(m[1], msg, id, `${i}.${k}`, now, isStreaming);
                patchFlow(flow, nextNodes, true);
                if (Prose) Prose.look(box, now);
              }
              k += 1;
            }
          });
          textEl.__lzZoneLiveVer = zLive;
          seen.set(textEl, src);
          mes.__lzNotifiedSrc = '';
        } else {
          const bucket = zoned && isLast ? slotBucket(mes) : null;
          const nodes = [];
          splitBlocks(shown).forEach((part, i) => {
            if (part.block != null) nodes.push(card(part));
            else if (!zoned) nodes.push(...plainNodes(part.text, msg, id));
            else {
              let pos = 0, k = 0;
              for (const m of part.text.matchAll(CONTENT_ALL)) {
                nodes.push(...plainNodes(part.text.slice(pos, m.index), msg, id));
                const isStreaming = genNow && isLast && !m[2];
                const zKey = `${id}:z${i}.${k}`;
                const cached = bucket && bucket.get(zKey);
                let flow, box;
                const nextNodes = proseNodes(m[1], msg, id, `${i}.${k}`, now, isStreaming);
                if (cached && cached.box && cached.flow) {
                  box = cached.box;
                  flow = cached.flow;
                  patchFlow(flow, nextNodes, false);
                } else {
                  flow = el('div', { class: 'lzp-flow' }, ...nextNodes);
                  box = el('div', { 'data-lz-zone': '', 'data-lzp-key': zKey }, flow);
                }
                k += 1;
                if (Prose) Prose.look(box, now);
                if (bucket) bucket.set(zKey, { box, flow });
                nodes.push(box);
                pos = m.index + m[0].length;
              }
              nodes.push(...plainNodes(part.text.slice(pos), msg, id));
            }
          });
          textEl.replaceChildren(...nodes);
          textEl.__lzZoneTextKey = zoneTextKey;
          textEl.__lzZoneLiveVer = zLive;
          if (!sameZoneText) resetStaleChatu8Markers(textEl);
          seen.set(textEl, src);
          mes.__lzNotifiedSrc = '';
        }
      } else if (zoned && Prose) {
        textEl.querySelectorAll('[data-lz-zone]').forEach((box) => Prose.look(box, now));
      }
      if (textEl.dataset.lzpTheme && Prose) Prose.look(textEl, null);
      if (zoned) ensureFirstDivGuard(textEl);
      syncReview(textEl, raw);
      syncBattleWidgets(textEl, id);
      if (!genNow || !isLast) ensureSlot(textEl, id);
      if (zoned && isLast && genNow) pinStreamHeight(textEl);
      else if (streamFloor.textEl === textEl && (!zoned || !isStreamActive())) releaseStreamFloor(true);
      notifyFrontend(mes, textEl, id, src);
      return;
    } else if (textEl.dataset.lzpTheme && Prose) Prose.look(textEl, null);
    if (streamFloor.textEl === textEl && !isStreamActive()) releaseStreamFloor(true);
    syncReview(textEl, raw);
    syncBattleWidgets(textEl, id);
    ensureSlot(textEl, id);
  }
  function rescan() { keepsCache = undefined; showReview = readReview(); const look = currentLook(); for (const mes of D.querySelectorAll('#chat .mes')) process(mes, look); }

  // ───────── 8. 发给 AI 前裁剪旧更新块（不碰格式示例，不重复注入 2d10 骰点） ─────────
  function keepCount() {
    try {
      const v = getVariables({ type: 'script' })[KEEP_KEY];
      const n = Number(v);
      return Number.isFinite(n) && n >= 0 ? Math.floor(n) : DEFAULT_KEEP;
    } catch (_) { return DEFAULT_KEEP; }
  }
  const textOf = (m) => (typeof m.content === 'string' ? m.content : Array.isArray(m.content) ? m.content.filter((p) => p && p.type === 'text').map((p) => p.text).join('\n') : '');
  function mapText(m, fn) {
    if (typeof m.content === 'string') m.content = fn(m.content);
    else if (Array.isArray(m.content)) m.content.forEach((p) => { if (p && p.type === 'text' && typeof p.text === 'string') p.text = fn(p.text); });
  }
  function oldBlocks(n) {
    const floors = [], unclosed = [];
    const c = chat();
    for (let i = c.length - 1; i >= 0; i -= 1) {
      const m = c[i];
      if (!m || m.is_user || m.is_system) continue;
      const text = String(m.mes || '');
      const found = text.match(BLOCKS);
      if (found) floors.push(found);
      const cut = text.match(UNCLOSED);
      if (cut) unclosed.push(cut[0]);
    }
    return floors.slice(n).flat().concat(unclosed);
  }
  const dropExact = (text, blocks, blockSet) => {
    if (!blocks || !blocks.length || typeof text !== 'string' || !text.includes(OPEN)) return text;
    const set = blockSet || new Set(blocks);
    let out = text.replace(BLOCKS, (m) => (set.has(m) ? '' : m));
    if (out.includes(OPEN)) out = out.replace(UNCLOSED, (m) => (set.has(m) ? '' : m));
    return out;
  };
  function trimChat(list, n) {
    let removed = 0;
    const withBlock = [];
    list.forEach((m, i) => { if (m && m.role === 'assistant' && HAS_BLOCK.test(textOf(m))) withBlock.push(i); });
    const keep = new Set(withBlock.slice(Math.max(0, withBlock.length - n)));
    for (const i of withBlock) {
      if (keep.has(i)) continue;
      mapText(list[i], (t) => t.replace(BLOCKS, () => { removed += 1; return ''; }));
    }
    list.forEach((m) => { if (m && m.role === 'assistant') mapText(m, (t) => t.replace(UNCLOSED, () => { removed += 1; return ''; })); });
    const old = oldBlocks(n);
    const oldSet = old.length ? new Set(old) : null;
    for (const m of list) {
      if (!m) continue;
      mapText(m, (t) => {
        let out = oldSet ? dropExact(t, old, oldSet) : t;
        if (out !== t) removed += 1;
        if (m.role === 'assistant') out = out.replace(PLACEHOLDER, '');
        return out;
      });
    }
    return removed;
  }
  function trimText(prompt, n) {
    const old = oldBlocks(n);
    const oldSet = old.length ? new Set(old) : null;
    let removed = 0;
    let out = prompt;
    if (oldSet && typeof prompt === 'string' && prompt.includes(OPEN)) {
      out = out.replace(BLOCKS, (m) => (oldSet.has(m) ? (removed += 1, '') : m));
      if (out.includes(OPEN)) out = out.replace(UNCLOSED, (m) => (oldSet.has(m) ? (removed += 1, '') : m));
    }
    out = out.replace(PLACEHOLDER, '');
    return { out, removed };
  }

  // ───────── 9. “排除渲染”设置框 ─────────
  let exDialog = null;
  function closeExclusion() { if (exDialog) { try { if (exDialog.open) exDialog.close(); } catch (_) { /* ignore */ } exDialog.remove(); exDialog = null; } }
  function openExclusion(onSaved) {
    if (exDialog && exDialog.isConnected) { const first = exDialog.querySelector('input'); if (first) first.focus(); return; }
    const saved = readExclusion();
    const input = (id, value, hint) => el('input', { id, type: 'text', value, maxlength: '200', autocomplete: 'off', spellcheck: 'false', placeholder: hint });
    const start = input('lz-ex-start', saved.start, '<thinking>'), end = input('lz-ex-end', saved.end, '</thinking>');
    const status = el('p', { role: 'status', 'aria-live': 'polite' });
    const button = (text, type) => el('button', { type: type || 'button', text });
    const save = button('保存并应用', 'submit'), clear = button('清空停用'), cancel = button('取消');
    const form = el('form', null,
      el('h2', { id: 'lz-ex-title', text: '排除渲染' }),
      el('p', { text: '填两个标签，隐藏它们包着的内容和标签本身。只填结束标签时，隐藏这一层从开头到结束标签的全部文字。' }),
      el('label', { for: 'lz-ex-start', text: '起始标签（可留空）' }), start,
      el('label', { for: 'lz-ex-end', text: '结束标签' }), end,
      el('p', { text: '只影响楼层显示，不改聊天记录，也不改发给 AI 的内容。保存后对已有和以后的楼层都生效。' }),
      status, el('footer', null, clear, cancel, save));
    const dialog = el('dialog', { id: 'lz-ex', 'aria-labelledby': 'lz-ex-title' }, form);
    let busy = false;
    async function apply(disable) {
      if (busy) return;
      const next = disable ? { start: '', end: '' } : { start: start.value.trim(), end: end.value.trim() };
      if (next.start && !next.end) { status.textContent = '请填写结束标签；只按结束标签排除时，把起始标签留空。'; end.focus(); return; }
      if (next.start && next.start === next.end) { status.textContent = '起始和结束标签要不一样。'; end.focus(); return; }
      busy = true;
      status.textContent = '正在保存…';
      try {
        if (typeof insertOrAssignVariables !== 'function') throw new Error('找不到脚本变量的保存接口，请确认酒馆助手已启用');
        await insertOrAssignVariables({ [EX_START]: next.start, [EX_END]: next.end }, { type: 'script' });
        closeExclusion();
        onSaved();
      } catch (e) { status.textContent = '保存失败：' + ((e && e.message) || '请重试'); } finally { busy = false; }
    }
    form.addEventListener('submit', (e) => { e.preventDefault(); apply(false); });
    clear.addEventListener('click', () => apply(true));
    cancel.addEventListener('click', closeExclusion);
    dialog.addEventListener('close', closeExclusion);
    exDialog = dialog;
    D.body.append(dialog);
    try { dialog.showModal(); } catch (_) { dialog.setAttribute('open', ''); }
    start.focus();
  }

  function warnRegexes() {
    const list = activeDisplayRegexes();
    const hit = list.filter((r) => {
      const find = String(r.find_regex || '');
      if (!W[FMT_HOOK] && /UpdateVariable/iu.test(find)) return true;
      return /StatusPlaceHolder|<\\?\/?(?:story|scene|skill)\b/iu.test(find) || (/\\\{|\{\(/u.test(find) && /[「“]/u.test(find));
    }).map((r) => `「${r.script_name || '未命名'}」`);
    if (!hit.length) return;
    const text = `这些开着的正则也在处理变量更新块、幕签、转场、能力签或对白：${hit.join('、')}。这些现在由“${NAME}”脚本渲染，建议关掉避免重复处理。`;
    console.warn(`[${NAME}]`, text);
    try { if (W.toastr && W.toastr.warning) W.toastr.warning(text, NAME, { timeOut: 15000 }); } catch (_) { /* ignore */ }
  }

  // ───────── 10. 生命周期 ─────────
  function start() {
    try { if (W[GLOBAL] && typeof W[GLOBAL].destroy === 'function') W[GLOBAL].destroy(); } catch (_) { /* ignore */ }
    const style = D.createElement('style');
    style.id = 'lz-floor-style';
    style.textContent = CSS;
    const old = D.getElementById(style.id);
    if (old) old.remove();
    D.head.append(style);
    const proseStyle = D.createElement('style');
    proseStyle.id = 'lzp-style';
    proseStyle.textContent = PROSE_CSS;
    const oldProse = D.getElementById(proseStyle.id);
    if (oldProse) oldProse.remove();
    D.head.append(proseStyle);
    loadProse();
    exclusion = readExclusion();

    const stops = [];
    const on = (name, fn) => { if (!name) return; try { const r = eventOn(name, fn); if (r && typeof r.stop === 'function') stops.push(() => r.stop()); } catch (e) { console.warn(`[${NAME}] 监听 ${name} 失败`, e); } };
    let timer = 0;
    const later = () => { if (selfEmitDepth > 0) return; statCache.clear(); keepsCache = undefined; if (!timer) timer = W.setTimeout(() => { timer = 0; rescan(); }, 40); };
    const restyle = () => { version += 1; hudFacesCache = null; later(); };
    const root = D.getElementById('chat');
    let lastUserInputAt = -1e9;
    let scrollGuardRaf = 0;
    const scrollTrack = { top: 0, atBottom: true, valid: false };
    function resetScrollTrack() {
      scrollTrack.top = 0; scrollTrack.atBottom = true; scrollTrack.valid = false;
      if (scrollGuardRaf && W.cancelAnimationFrame) { W.cancelAnimationFrame(scrollGuardRaf); scrollGuardRaf = 0; }
    }
    function armSendScrollGuard(ms = 1800) {
      const nowT = W.performance.now();
      streamGuardUntil = Math.max(streamGuardUntil, nowT + ms);
      if (!root) return;
      const curTop = root.scrollTop;
      const curMax = Math.max(0, root.scrollHeight - root.clientHeight);
      if (curTop > 40 || curMax - curTop < 120) {
        scrollTrack.top = Math.max(curTop, scrollTrack.valid ? scrollTrack.top : 0);
        scrollTrack.atBottom = curMax - curTop < 120 || (scrollTrack.valid && scrollTrack.atBottom && curTop === 0);
        scrollTrack.valid = true;
      }
    }

    const E = typeof tavern_events === 'object' && tavern_events ? tavern_events : {};
    ['CHARACTER_MESSAGE_RENDERED', 'MESSAGE_UPDATED', 'MESSAGE_EDITED', 'MESSAGE_SWIPED', 'MESSAGE_DELETED', 'MORE_MESSAGES_LOADED', 'CHAT_CHANGED', 'GENERATION_ENDED'].forEach((k) => on(E[k], later));
    on(E.MESSAGE_SENT || 'message_sent', () => armSendScrollGuard(2200));
    on(E.USER_MESSAGE_RENDERED || 'user_message_rendered', () => {
      armSendScrollGuard(2000);
      later();
    });
    on(E.GENERATION_STARTED, (_type, _opt, dryRun) => {
      if (dryRun) return;
      generating = true;
      armSendScrollGuard(2200);
    });
    const ended = () => {
      if (generating) { generating = false; generatedAt = W.performance.now(); }
      streamGuardUntil = W.performance.now() + 300;
      releaseStreamFloor(false);
      later();
    };
    on(E.GENERATION_ENDED, ended);
    on(E.GENERATION_STOPPED, ended);
    on(E.CHAT_CHANGED, () => {
      generating = false; generatedAt = -1e9; streamGuardUntil = 0; played.clear();
      releaseStreamFloor(true);
      resetScrollTrack();
    });
    (async () => {
      try {
        if (typeof waitGlobalInitialized === 'function') await waitGlobalInitialized('Mvu');
        const M = mvu();
        if (!M || !M.events) return;
        const bump = () => { statVersion += 1; later(); };
        on(M.events.VARIABLE_INITIALIZED, bump);
        on(M.events.VARIABLE_UPDATE_ENDED, () => { bump(); W.setTimeout(bump, 900); });
      } catch (_) { /* 无 MVU 时用正文补写兜底 */ }
    })();

    const syncProseLook = () => {
      if (!Prose) return;
      const now = currentLook();
      D.documentElement.dataset.lzpRoot = now.theme;
      D.documentElement.dataset.lzpHost = now.hostSurface;
      if (now.nativeBg) D.documentElement.dataset.lzpBg = 'native';
      else delete D.documentElement.dataset.lzpBg;
      D.querySelectorAll('#chat [data-lzp-theme]').forEach((s) => Prose.look(s, now));
    };
    syncProseLook();
    W.addEventListener('lz-ext-changed', restyle);
    W.addEventListener('lz-theme-registry-changed', () => { syncProseLook(); restyle(); });
    W.addEventListener('lz-prose-prefs-changed', syncProseLook);
    W.addEventListener('lzp-prefs-changed', syncProseLook);
    // 同窗口内状态栏改写 localStorage['lz-dragon-raja-hud-v5'] 时拦截同步（跨标签靠 storage 事件，同窗口靠聚焦/点击或补丁联动）
    let lastHudRaw = '';
    try { lastHudRaw = W.localStorage.getItem(HUD_STORE_KEY) || ''; } catch (_) { /* ignore */ }
    const checkHudSync = () => {
      try {
        const cur = W.localStorage.getItem(HUD_STORE_KEY) || '';
        if (cur !== lastHudRaw) { lastHudRaw = cur; restyle(); }
      } catch (_) { /* ignore */ }
    };
    const onHudFacesChanged = () => {
      try { lastHudRaw = W.localStorage.getItem(HUD_STORE_KEY) || ''; } catch (_) { /* ignore */ }
      restyle();
    };
    W.addEventListener('lz-hud-faces-changed', onHudFacesChanged);
    const hudPoll = W.setInterval(checkHudSync, 1500);
    const onStorage = (e) => {
      if (!e || e.key === HUD_STORE_KEY) { checkHudSync(); restyle(); }
      else if (e.key === PROSE_KEY) syncProseLook();
    };
    W.addEventListener('storage', onStorage);
    try { if (typeof getButtonEvent === 'function') on(getButtonEvent('排除渲染'), () => openExclusion(() => { exclusion = readExclusion(); restyle(); })); } catch (e) { console.warn(`[${NAME}] “排除渲染”按钮未挂载`, e); }

    on(E.CHAT_COMPLETION_PROMPT_READY, (data) => {
      if (!data || !Array.isArray(data.chat)) return;
      const removed = trimChat(data.chat, keepCount());
      if (removed && !data.dryRun) console.info(`[${NAME}] 发给 AI 前删去 ${removed} 处旧的变量更新块，保留最近 ${keepCount()} 层`);
    });
    on(E.GENERATE_AFTER_COMBINE_PROMPTS, (data) => {
      if (!data || typeof data.prompt !== 'string') return;
      const r = trimText(data.prompt, keepCount());
      data.prompt = r.out;
      if (r.removed && !data.dryRun) console.info(`[${NAME}] 发给 AI 前删去 ${r.removed} 处旧的变量更新块`);
    });

    let io = null;
    const observedMes = new WeakSet();
    function watchOffscreen(mes) {
      if (!io || !mes || observedMes.has(mes)) return;
      observedMes.add(mes);
      io.observe(mes);
    }
    if (W.IntersectionObserver) {
      io = new W.IntersectionObserver((entries) => {
        const lastIdx = chat().length - 1;
        for (const ent of entries) {
          const mes = ent.target;
          const id = Number(mes.getAttribute('mesid'));
          const recent = Number.isInteger(id) && lastIdx >= 0 && id >= lastIdx - 1;
          if (ent.isIntersecting || recent) mes.removeAttribute('data-lz-offscreen');
          else mes.setAttribute('data-lz-offscreen', '1');
        }
      }, { rootMargin: '200px 0px' });
    }
    const baseRescan = rescan;
    rescan = () => {
      baseRescan();
      if (io) D.querySelectorAll('#chat .mes').forEach(watchOffscreen);
    };

    const queue = new Set();
    let mo = null;
    const SCROLL_KEYS = new Set(['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown', ' ']);
    const isEditableTarget = (t) => {
      if (!t || t.nodeType !== 1) return false;
      const tag = t.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
      return !!(t.isContentEditable || (t.closest && t.closest('textarea, input, select, [contenteditable="true"]')));
    };
    const onUserInput = (e) => {
      if (!e || !root) return;
      const t = e.target && e.target.nodeType === 1 ? e.target : (e.target && e.target.parentElement);
      if (e.type === 'wheel' || e.type === 'touchmove') {
        if (!root.contains(t)) return;
      } else if (e.type === 'pointerdown') {
        // 仅直接拖拽 #chat 原生滚动条本身才视为主动滚动；点击发送按钮或输入框绝不误关防回顶保护
        if (t !== root) return;
      } else if (e.type === 'keydown') {
        if (!SCROLL_KEYS.has(e.key) || isEditableTarget(t)) return;
      } else {
        return;
      }
      lastUserInputAt = W.performance.now();
      if (scrollGuardRaf && W.cancelAnimationFrame) { W.cancelAnimationFrame(scrollGuardRaf); scrollGuardRaf = 0; }
    };
    const USER_EVENTS = ['wheel', 'touchmove', 'pointerdown', 'keydown'];
    USER_EVENTS.forEach((ev) => D.addEventListener(ev, onUserInput, { capture: true, passive: true }));
    const onChatScroll = () => {
      if (!root) return;
      const nowT = W.performance.now();
      const top = root.scrollTop;
      const maxTop = Math.max(0, root.scrollHeight - root.clientHeight);
      const userRecent = nowT - lastUserInputAt < 400;
      if (!userRecent && isStreamActive() && scrollTrack.valid && (scrollTrack.top > 80 || scrollTrack.atBottom) && top < Math.max(40, scrollTrack.top - 60) && maxTop > 80) {
        const target = scrollTrack.atBottom ? maxTop : Math.min(scrollTrack.top, maxTop);
        if (target > top + 40) {
          root.scrollTop = target;
          if (W.requestAnimationFrame && !scrollGuardRaf) {
            scrollGuardRaf = W.requestAnimationFrame(() => {
              scrollGuardRaf = 0;
              if (dead || !root.isConnected || W.performance.now() - lastUserInputAt < 400) return;
              const nextMax = Math.max(0, root.scrollHeight - root.clientHeight);
              if (nextMax > 80 && root.scrollTop < 40) {
                root.scrollTop = scrollTrack.atBottom ? nextMax : Math.min(scrollTrack.top, nextMax);
              }
            });
          }
          return;
        }
      }
      scrollTrack.top = top;
      scrollTrack.atBottom = maxTop - top < 28;
      scrollTrack.valid = true;
    };
    if (root) {
      root.addEventListener('scroll', onChatScroll, { passive: true });
      const initMax = Math.max(0, root.scrollHeight - root.clientHeight);
      scrollTrack.top = root.scrollTop;
      scrollTrack.atBottom = initMax - root.scrollTop < 28;
      scrollTrack.valid = true;
    }
    if (root && W.MutationObserver) {
      mo = new W.MutationObserver((records) => {
        for (const r of records) {
          const t = r.target.nodeType === 1 ? r.target : r.target.parentElement;
          const thStream = t && t.closest ? t.closest('.TH-streaming') : null;
          if (thStream) {
            if (thStream.querySelector('[data-lz-content]:not([data-lzp-theme])')) {
              const m = thStream.closest('.mes');
              if (m) queue.add(m);
            }
            continue;
          }
          if (t && t.closest && t.closest(EXT_WIDGET_SEL)) continue;
          const changed = [...(r.addedNodes || []), ...(r.removedNodes || [])];
          if (r.type === 'childList' && changed.length && changed.every((n) => n.nodeType === 1 && n.matches && n.matches(EXT_WIDGET_SEL))) {
            for (const n of r.addedNodes || []) {
              if (n.nodeType === 1 && n.matches && n.matches('.TH-streaming') && n.querySelector('[data-lz-content]:not([data-lzp-theme])')) {
                const m = n.closest('.mes');
                if (m) queue.add(m);
              }
            }
            continue;
          }
          const mes = t && t.closest ? t.closest('.mes') : null;
          if (mes) queue.add(mes);
          for (const n of r.addedNodes || []) if (n.nodeType === 1) { if (n.matches && n.matches('.mes')) queue.add(n); else if (n.querySelectorAll) n.querySelectorAll('.mes').forEach((m) => queue.add(m)); }
        }
        const batch = [...queue];
        queue.clear();
        if (!batch.length || dead) return;
        const nowT = W.performance.now();
        const streamGuard = isStreamActive() && (nowT - lastUserInputAt >= 400);
        const beforeTop = root.scrollTop;
        const beforeMax = Math.max(0, root.scrollHeight - root.clientHeight);
        const jumpedBefore = streamGuard && scrollTrack.valid && scrollTrack.top > 80 && beforeTop < scrollTrack.top - 60;
        const anchorTop = jumpedBefore ? scrollTrack.top : beforeTop;
        const anchorBottom = jumpedBefore ? scrollTrack.atBottom : (beforeMax - beforeTop < 28);
        const look = currentLook();
        batch.forEach((mes) => { if (mes.isConnected) { process(mes, look); watchOffscreen(mes); } });
        if (streamGuard && anchorTop > 40) {
          const restore = () => {
            if (dead || !root.isConnected || W.performance.now() - lastUserInputAt < 400) return;
            const curMax = Math.max(0, root.scrollHeight - root.clientHeight);
            if (curMax <= 40) return;
            const curTop = root.scrollTop;
            if (anchorBottom) {
              if (curTop < Math.max(0, anchorTop - 40)) root.scrollTop = Math.max(anchorTop, curMax);
            } else if (curTop < anchorTop - 40) {
              root.scrollTop = Math.min(anchorTop, curMax);
            }
          };
          restore();
          if (W.requestAnimationFrame) {
            if (scrollGuardRaf && W.cancelAnimationFrame) W.cancelAnimationFrame(scrollGuardRaf);
            scrollGuardRaf = W.requestAnimationFrame(() => { scrollGuardRaf = 0; restore(); });
          }
        }
      });
      mo.observe(root, { childList: true, subtree: true, characterData: true });
    }

    let dead = false;
    const api = {
      rescan,
      _beforeRegex: beforeRegex,
      destroy() {
        if (dead) return;
        dead = true;
        stops.splice(0).forEach((f) => { try { f(); } catch (_) { /* ignore */ } });
        if (mo) mo.disconnect();
        if (io) io.disconnect();
        if (timer) W.clearTimeout(timer);
        if (hudPoll) W.clearInterval(hudPoll);
        releaseStreamFloor(true);
        resetScrollTrack();
        USER_EVENTS.forEach((ev) => D.removeEventListener(ev, onUserInput, { capture: true }));
        if (root) root.removeEventListener('scroll', onChatScroll);
        pendingNotify.forEach((tid) => W.clearTimeout(tid));
        pendingNotify.clear();
        W.removeEventListener('lz-ext-changed', restyle);
        W.removeEventListener('lz-hud-faces-changed', onHudFacesChanged);
        W.removeEventListener('lz-prose-prefs-changed', syncProseLook);
        W.removeEventListener('lzp-prefs-changed', syncProseLook);
        W.removeEventListener('storage', onStorage);
        closeExclusion();
        style.remove();
        proseStyle.remove();
        D.querySelectorAll('#chat .lz-first-guard').forEach((g) => g.remove());
        D.querySelectorAll('#chat [data-lzp-theme]').forEach((t) => {
          if (Prose && typeof Prose.look === 'function') Prose.look(t, null);
        });
        delete D.documentElement.dataset.lzpRoot;
        delete D.documentElement.dataset.lzpHost;
        delete D.documentElement.dataset.lzpBg;
        try { if (Prose && typeof Prose.detach === 'function') Prose.detach(); } catch (_) { /* ignore */ }
        try { if (Prose && W.LZProse === Prose) delete W.LZProse; } catch (_) { /* ignore */ }
        if (W[GLOBAL] === api) delete W[GLOBAL];
      },
      pure: { splitBlocks, parseBlock, trimChat, trimText, acts: ACTS, playAt, cleanPresetTags, excludeFloorText, unwrapProtocolFences },
    };
    W[GLOBAL] = api;
    ensureFormatHook();
    rescan();
    warnRegexes();
    window.addEventListener('pagehide', () => api.destroy(), { once: true });
  }

  try { start(); } catch (e) { console.error(`[${NAME}] 启动失败`, e); }
})();


// 龙族远程正文结束
