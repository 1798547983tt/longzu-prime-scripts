// 龙族远程正文 status-bar.js 1.0.6
// 龙族状态栏 1.0.0 · 由 变量系统/源码/构建状态栏.cjs 自动生成，外观单源取自 样稿/状态栏样稿.html。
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

const LZ_REMOTE_CFG = {"repo":"1798547983tt/longzu-prime-scripts","mediaRepo":"1798547983tt/longzu-prime-scripts","branch":"main","major":1,"version":"1.0.6","cdns":["https://testingcf.jsdelivr.net/gh/","https://cdn.jsdelivr.net/gh/","https://fastly.jsdelivr.net/gh/"],"wait":4000,"headWait":15000,"min":"1.0.6"};
/* 龙族Prime 世界书：远程分片安装与无损增量合并引擎（ADR-0010）
 * 轻量卡不内嵌庞大 character_book（仅保留 extensions.world = "龙族Prime"），由开局页或状态栏热更新面板从 jsDelivr 拉取分片，
 * 按 SillyTavern 原生三步写入：convertCharacterBook → saveWorldInfo(名, 数据, true) → updateWorldInfoList。
 * 已有主世界书时执行无损三路合并（planBookUpdate）：
 *   - 未改动过的官方条目（正文 h53 命中已知原版列表）原地升至新版，保留 uid、开关（disable）与 displayIndex；
 *   - 玩家手工修改过或从创意工坊导入的自定义条目 100% 原样保留，记入 报告.保留；
 *   - 版本戳条目（龙族世界书版本）始终更新为目标书版本。
 */
const BOOK_NAME = '龙族Prime';
const BOOK_STAMP = '龙族世界书版本';
const BOOK_BUSY = '__LZ_BOOK_BUSY__';
const DRAGON_BOOK_RE = /^龙族Prime(?:\s*[(（_\-·vV\d].*)?$/u;

function isDragonBookName(name) {
  const s = String(name || '').trim();
  return s === BOOK_NAME || DRAGON_BOOK_RE.test(s);
}

function resolveDragonBook({ names, cb, globalNames } = {}) {
  const list = Array.isArray(names) ? names : null;
  const exists = (n) => !!n && (!list || list.includes(n));
  const primary = (cb && cb.primary) || null;
  const additional = cb && Array.isArray(cb.additional) ? cb.additional : [];
  const globals = Array.isArray(globalNames) ? globalNames : [];

  if (primary && exists(primary)) {
    return { names: list || [], primary, additional, target: primary, has: true, source: 'primary' };
  }
  const addHit = additional.find((n) => isDragonBookName(n) && exists(n));
  if (addHit) {
    return { names: list || [], primary, additional, target: addHit, has: true, source: 'additional' };
  }
  const globHit = globals.find((n) => isDragonBookName(n) && exists(n));
  if (globHit) {
    return { names: list || [], primary, additional, target: globHit, has: true, source: 'global' };
  }
  if (list && (!primary || isDragonBookName(primary))) {
    const renamedHit = list.includes(BOOK_NAME) ? BOOK_NAME : list.find((n) => isDragonBookName(n));
    if (renamedHit) {
      return { names: list, primary, additional, target: renamedHit, has: true, source: 'renamed' };
    }
  }
  return {
    names: list || [],
    primary,
    additional,
    target: primary || BOOK_NAME,
    has: false,
    source: 'missing',
  };
}

/** 53 位内容哈希（cyrb53，逐个 UTF-16 码元，14 位十六进制），与 Python 侧 远程/远程.py h53 逐位一致 */
function h53(str) {
  const s = String(str);
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i += 1) {
    const ch = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
}

const bookEntries = (data) => (data && data.entries && typeof data.entries === 'object' ? data.entries : {});
const byUid = (entries) =>
  Object.values(entries)
    .filter((e) => e && typeof e === 'object')
    .sort((a, b) => Number(a.uid) - Number(b.uid));

function stampOf(data) {
  const e = byUid(bookEntries(data)).find((x) => (x.comment || x.name) === BOOK_STAMP);
  if (!e) return null;
  try {
    const v = JSON.parse(String(e.content || ''));
    return v && typeof v.书版本 === 'string' && v.书版本 ? v : null;
  } catch (_) {
    return null;
  }
}

const mb = (bytes) => (Number(bytes) > 0 ? Math.max(0.1, Math.round((Number(bytes) / 1048576) * 10) / 10) : null);

function bookState({ has, data, manifest, error }) {
  const stamp = has ? stampOf(data) : null;
  const size = manifest ? mb(manifest.传输字节 || manifest.字节) : null;
  if (!has) {
    return manifest
      ? {
          状态: '没装',
          可开局: false,
          文字: `主世界书「${BOOK_NAME}」尚未安装${size ? `（约 ${size} MB）` : ''}：点击一键安装后即可完整开局。`,
          动作: '下载并安装',
        }
      : {
          状态: '没装',
          可开局: false,
          文字: `主世界书「${BOOK_NAME}」尚未安装，且暂未连上更新源${error ? `（${error}）` : ''}。请检查网络重试，或直接导入完整版角色卡。`,
          动作: '重试',
        };
  }
  const label = stamp ? stamp.标签 || stamp.书版本 : '版本未知';
  if (!manifest) {
    return {
      状态: '查不到',
      可开局: true,
      文字: `主世界书 ${label}：暂未连上远端清单${error ? `（${error}）` : ''}，不影响本地开局。`,
      动作: null,
      戳: stamp,
    };
  }
  if (stamp && stamp.书版本 === manifest.书版本) {
    return { 状态: '最新', 可开局: true, 文字: `主世界书 ${label}（${manifest.条数} 条），已是最新。`, 动作: null, 戳: stamp };
  }
  return {
    状态: '有新版',
    可开局: true,
    戳: stamp,
    动作: '更新',
    文字: stamp
      ? `主世界书有新版 ${manifest.标签}（当前 ${label}）：增量合并会自动保留你改过与工坊导入的条目。`
      : `主世界书有新版 ${manifest.标签}（当前本地书无版本戳）：增量合并会自动保留自定义条目。`,
  };
}

function planBookUpdate(cur, next, known, force) {
  const K = known && typeof known === 'object' ? known : {};
  const F = new Set(force || []);
  const norm = (s) => String(s == null ? '' : s).replace(/\r\n?/g, '\n');
  const isOrig = (e) => {
    const list = K[e.comment];
    if (!Array.isArray(list)) return false;
    const raw = e.content == null ? '' : String(e.content);
    return list.includes(h53(raw)) || list.includes(h53(norm(raw)));
  };
  const curList = byUid(cur || {});
  const pool = new Map();
  for (const e of curList) {
    const k = String(e.comment == null ? '' : e.comment);
    if (!pool.has(k)) pool.set(k, []);
    pool.get(k).push(e);
  }
  const out = {};
  const used = new Set();
  const 报告 = { 更新: 0, 新增: 0, 删除: 0, 不变: 0, 保留: [] };
  let nextUid = curList.reduce((m, e) => Math.max(m, Number(e.uid) + 1), 0);
  const same = (a, b) => {
    const strip = ({ uid, disable, displayIndex, ...rest }) => rest;
    return JSON.stringify(strip(a)) === JSON.stringify(strip(b));
  };
  for (const n of byUid(next || {})) {
    const k = String(n.comment == null ? '' : n.comment);
    const c = (pool.get(k) || []).find((x) => !used.has(x));
    if (c) used.add(c);
    if (!c) {
      const uid = nextUid;
      nextUid += 1;
      out[uid] = { ...n, uid, displayIndex: uid };
      报告.新增 += 1;
    } else if (k === BOOK_STAMP || isOrig(c) || F.has(k)) {
      const e = { ...n, uid: c.uid, displayIndex: c.displayIndex == null ? n.displayIndex : c.displayIndex };
      if (k !== BOOK_STAMP) e.disable = c.disable;
      out[c.uid] = e;
      if (same(c, e)) 报告.不变 += 1;
      else 报告.更新 += 1;
    } else {
      out[c.uid] = c;
      报告.保留.push(k);
    }
  }
  const nextNames = new Set(byUid(next || {}).map((n) => String(n.comment == null ? '' : n.comment)));
  for (const c of curList) {
    if (used.has(c)) continue;
    if (!nextNames.has(String(c.comment)) && isOrig(c)) 报告.删除 += 1;
    else out[c.uid] = c;
  }
  return { entries: out, 报告 };
}

function checkManifest(m) {
  const bad = (why) => {
    throw new Error('世界书清单校验失败：' + why);
  };
  if (!m || typeof m !== 'object') bad('不是对象');
  if (typeof m.书版本 !== 'string' || !/^[0-9a-f]{12}$/.test(m.书版本)) bad('书版本格式错误');
  if (!Array.isArray(m.分片) || !m.分片.length) bad('分片为空');
  let n = 0;
  for (const p of m.分片) {
    if (!p || typeof p.文件 !== 'string' || !/^part-\d{2}\.json$/.test(p.文件)) bad('分片文件名无效');
    if (typeof p.h53 !== 'string' || !/^[0-9a-f]{14}$/.test(p.h53)) bad('分片哈希无效');
    if (!Number.isInteger(p.条数) || p.条数 <= 0) bad('分片条数无效');
    n += p.条数;
  }
  if (n !== m.条数) bad('分片条数合计不符');
  if (!m.已知原版 || typeof m.已知原版 !== 'object') bad('缺少已知原版哈希表');
  return m;
}

function checkPart(text, meta) {
  if (h53(text) !== meta.h53) throw new Error(`${meta.文件} 哈希不符或内容不完整`);
  let list;
  try {
    list = JSON.parse(text);
  } catch (_) {
    throw new Error(`${meta.文件} 不是合法 JSON`);
  }
  if (!Array.isArray(list) || list.length !== meta.条数) throw new Error(`${meta.文件} 条数不符`);
  for (const e of list) {
    if (!e || !Number.isInteger(e.id) || typeof e.comment !== 'string' || typeof e.content !== 'string' || !Array.isArray(e.keys)) {
      throw new Error(`${meta.文件} 内含格式异常条目`);
    }
  }
  return list;
}

function bookFlow(deps) {
  const { W, cfg } = deps;
  const HEAD_WAIT = (cfg && cfg.headWait) || 15000;
  let memoManifest = null;
  let memoEntries = null;

  async function version(overrideVer) {
    if (overrideVer && /^\d+\.\d+\.\d+$/.test(overrideVer)) return overrideVer;
    try {
      const R = W.__LZ_REMOTE_V1__;
      if (R && typeof R.version === 'function') return await R.version(cfg);
    } catch (_) {
      /* 回退保底版本 */
    }
    return cfg.min || cfg.version || '1.0.0';
  }

  async function getChecked(relFile, ver, check) {
    const baseCdns = Array.isArray(cfg.cdns) ? cfg.cdns : [];
    const urls = baseCdns.map((cdn) => `${cdn}${cfg.repo}@${ver}/dist/book/${relFile}`);
    if (baseCdns.some((c) => String(c).includes('jsdelivr.net'))) {
      urls.push(`https://raw.githubusercontent.com/${cfg.repo}/${ver}/dist/book/${relFile}`);
    }
    const errors = [];
    for (const url of urls) {
      const ac = new W.AbortController();
      const t = W.setTimeout(() => ac.abort(), HEAD_WAIT);
      try {
        const r = await W.fetch(url, { signal: ac.signal });
        W.clearTimeout(t);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return check(await r.text());
      } catch (e) {
        W.clearTimeout(t);
        const hostLabel = url.replace(/^https?:\/\//, '').split('/')[0];
        errors.push(hostLabel + ' ' + (e && e.name === 'AbortError' ? '超时' : (e && e.message) || e));
      }
    }
    throw new Error(errors.join('；'));
  }

  async function manifest(overrideVer) {
    const ver = await version(overrideVer);
    if (memoManifest && memoManifest.ver === ver) return memoManifest.promise;
    const promise = getChecked('manifest.json', ver, (t) => checkManifest(JSON.parse(t)));
    memoManifest = { ver, promise };
    promise.catch(() => {
      if (memoManifest && memoManifest.promise === promise) memoManifest = null;
    });
    return promise;
  }

  async function download(m, progress, overrideVer) {
    if (memoEntries && memoEntries.书版本 === m.书版本) return memoEntries.list;
    const ver = await version(overrideVer);
    const list = [];
    for (let i = 0; i < m.分片.length; i += 1) {
      const p = m.分片[i];
      progress({ 步: '下载', i, n: m.分片.length });
      let part = null;
      let lastErr = null;
      for (let k = 0; k < 2 && !part; k += 1) {
        try {
          part = await getChecked(p.文件, ver, (t) => checkPart(t, p));
        } catch (e) {
          lastErr = e;
        }
      }
      if (!part) throw lastErr || new Error('下载世界书分片失败');
      for (const e of part) list.push(e);
    }
    if (list.length !== m.条数) throw new Error('下载后的世界书总条数与清单不一致');
    memoEntries = { 书版本: m.书版本, list };
    return list;
  }

  const th = (name) => {
    const f = deps.api(name);
    if (!f) throw new Error(`酒馆助手缺少 ${name} 接口：请升级酒馆助手。`);
    return f;
  };

  const st = () => {
    const c = deps.ctx();
    for (const f of ['convertCharacterBook', 'saveWorldInfo', 'loadWorldInfo', 'updateWorldInfoList']) {
      if (!c || typeof c[f] !== 'function') {
        throw new Error(`当前酒馆宿主不支持脚本自动写入世界书（缺少 ${f}）：请直接导入完整版角色卡或更新酒馆。`);
      }
    }
    return c;
  };

  function where() {
    const names = th('getWorldbookNames')() || [];
    const cb = th('getCharWorldbookNames')('current') || {};
    const getGlob = deps.api('getGlobalWorldbookNames');
    const globalNames = getGlob ? getGlob() || [] : [];
    return resolveDragonBook({ names, cb, globalNames });
  }

  async function status() {
    const w = where();
    const data = w.has ? await st().loadWorldInfo(w.target) : null;
    let m = null;
    let error = '';
    try {
      m = await manifest();
    } catch (e) {
      error = (e && e.message) || String(e);
    }
    return { ...bookState({ has: w.has, data, manifest: m, error }), 书名: w.target, 清单: m };
  }

  async function write(fn) {
    if (deps.generating && deps.generating()) throw new Error('AI 正在生成回复，请等本轮结束后再操作世界书。');
    if (W[BOOK_BUSY]) throw new Error('世界书正在写入中，请稍候。');
    W[BOOK_BUSY] = true;
    try {
      return await fn();
    } finally {
      W[BOOK_BUSY] = false;
    }
  }

  async function apply(progress = () => {}, force = null, overrideVer = null) {
    const c = st();
    const m = await manifest(overrideVer);
    const list = await download(m, progress, overrideVer);
    progress({ 步: '写入' });
    return write(async () => {
      const w = where();
      const next = c.convertCharacterBook({ name: w.target, entries: JSON.parse(JSON.stringify(list)) });
      delete next.originalData;
      let 报告;
      if (!w.has) {
        await c.saveWorldInfo(w.target, next, true);
        报告 = { 安装: Object.keys(next.entries).length };
      } else {
        const cur = JSON.parse(JSON.stringify((await c.loadWorldInfo(w.target)) || {}));
        const plan = planBookUpdate(bookEntries(cur), next.entries, m.已知原版, force);
        delete cur.originalData;
        await c.saveWorldInfo(w.target, { ...cur, entries: plan.entries }, true);
        报告 = plan.报告;
      }
      await c.updateWorldInfoList();
      if (!w.primary) await th('rebindCharWorldbooks')('current', { primary: w.target, additional: w.additional });
      return { 书名: w.target, 标签: m.标签, ...报告 };
    });
  }

  return { status, apply, manifest, version };
}

function bookReportText(r) {
  if (!r) return '';
  if (r.安装) return `主世界书「${r.书名 || BOOK_NAME}」${r.标签 || ''} 已安装（共 ${r.安装} 条）`;
  const bits = [
    `更新 ${r.更新} 条`,
    r.新增 ? `新增 ${r.新增} 条` : '',
    r.删除 ? `清理旧版废弃 ${r.删除} 条` : '',
    r.保留 && r.保留.length ? `保留个人/工坊改动 ${r.保留.length} 条` : '',
  ].filter(Boolean);
  return `主世界书已升至 ${r.标签 || '新版'}（${bits.join('，')}）`;
}

/* 龙族Prime · 卡内双端零漏检整卡热更新引擎（ADR-0010）
 * 依赖（同作用域在先注入）：远程/世界书.js（BOOK_NAME、BOOK_STAMP、h53、stampOf、bookFlow、bookReportText）。
 * 挂载入口：
 *   - window.__LZ_HOT_UPDATE__（主窗口单例，开局页 04 与状态栏 06 共用，避免重复轮询或并发写入）；
 *   - window.__LZ_WORLDBOOK__（主窗口世界书安装/状态控制器）。
 * 根治历史脚本热更两大顽疾：
 *   1. 零盲区全名单脚本完整度校验：递归拍平任意深度文件夹（兼容 folder.scripts 与 folder.value），逐项核查底层 mvu 与全部 9 个龙族官方脚本（核心/可选/内置核心/内置金手指），
 *      按精确 h53（stubH53 或同版本离线完整 contentH53）比对内容，不再靠模糊正则或 seenScripts 静默吞掉缺脚本报警；仅当玩家显式点「忽略此可选脚本」才静默该项并保留一键恢复入口。
 *   2. 写后读回强校验与双通道兜底写盘：优先调 updateScriptTreesWith 原地更新/按标准序位插入脚本，写完立即调 getScriptTrees 读回逐项核验存在性与 h53；
 *      若部分酒馆助手版本原地回调未落盘，自动降级调用 replaceScriptTrees 全量替换并二次读回确认，最后立即调 TavernHelper.builtin.saveSettings() 刷盘。
 */

const HOT_KEY = '__LZ_HOT_UPDATE__';
const WB_KEY = '__LZ_WORLDBOOK__';
const HOT_BUSY = '__LZ_HOT_BUSY__';
const HOT_CACHE_KEY = '__LZ_HOT_CACHE__';
const HOT_LS_VER_PREFIX = 'lz-hot-ver:';
const HOT_CHAR_VER_VAR = '龙族热更版本';
const HOT_IGNORED_LS_PREFIX = 'lz-hot-ignored:';
const HOT_IGNORED_CHAR_VAR = '龙族忽略脚本';
const HOT_MUTE_VER_LS_PREFIX = 'lz-hot-mute:';
const DISCORD_UPDATE_URL = 'https://discord.com/channels/1380075940285124724/1504790277100146738';

const CORE_REQUIRED_SCRIPTS = new Set(['龙族楼层', '龙族ZOD', '龙族剧情窗口', '龙族开局', '龙族状态栏']);
const MVU_SCRIPT_NAME = 'mvu';
const MVU_FALLBACK_SCRIPT = Object.freeze({
  type: 'script',
  enabled: true,
  name: 'mvu',
  id: '2ed78166-6173-4bd7-a64f-3a9a90b02dc8',
  content: "import 'https://testingcf.jsdelivr.net/gh/MagicalAstrogy/MagVarUpdate@beta/artifact/bundle.js'",
  info: 'MVU MagVarUpdate 变量引擎底座（必须排在 龙族ZOD 之前启用）',
  button: {
    enabled: true,
    buttons: [
      { name: '重新读取初始变量', visible: false },
      { name: '重新处理变量', visible: false },
      { name: '清除旧楼层变量', visible: false },
      { name: '快照楼层', visible: false },
      { name: '重演楼层', visible: false },
      { name: '重试额外模型解析', visible: false },
      { name: '增量校正额外模型解析', visible: false },
    ],
  },
  data: {},
});

const CANONICAL_SCRIPT_ORDER = Object.freeze([
  'mvu',
  '龙族楼层',
  '龙族ZOD',
  '龙族剧情窗口',
  '龙族开局',
  '龙族创意工坊',
  '龙族状态栏',
  '龙族天机',
  '龙族核心·前尘回响',
  '龙族金手指·魔鬼交易厅',
]);

function normLf(s) {
  return String(s == null ? '' : s).replace(/\r\n?/g, '\n');
}

function folderChildrenKey(node) {
  if (!node || typeof node !== 'object' || node.type !== 'folder') return null;
  if (Array.isArray(node.scripts)) return 'scripts';
  if (Array.isArray(node.value)) return 'value';
  if (Array.isArray(node.children)) return 'children';
  return null;
}

/** 递归拍平任意层级文件夹中的脚本节点 */
function flattenScriptTrees(trees) {
  const out = [];
  const walk = (list) => {
    for (const t of Array.isArray(list) ? list : []) {
      if (!t || typeof t !== 'object') continue;
      const fk = folderChildrenKey(t);
      if (fk) walk(t[fk]);
      else if (typeof t.name === 'string') out.push(t);
    }
  };
  walk(trees);
  return out;
}

/** 深拷贝脚本树结构（保留文件夹层级） */
function cloneScriptTrees(trees) {
  if (!Array.isArray(trees)) return [];
  return trees.map((t) => {
    if (!t || typeof t !== 'object') return t;
    const fk = folderChildrenKey(t);
    if (fk) return { ...t, [fk]: cloneScriptTrees(t[fk]) };
    return { ...t, data: t.data && typeof t.data === 'object' ? { ...t.data } : {} };
  });
}

/** 在任意层级脚本树中按脚本名定位可写槽位 */
function findScriptSlotByName(trees, name) {
  for (let i = 0; i < trees.length; i += 1) {
    const t = trees[i];
    if (!t || typeof t !== 'object') continue;
    const fk = folderChildrenKey(t);
    if (fk) {
      const sub = findScriptSlotByName(t[fk], name);
      if (sub) return sub;
    } else if (t.name === name) {
      return { list: trees, idx: i };
    }
  }
  return null;
}

/** 按标准脚本序位插入新脚本（确保 mvu 在 龙族ZOD 之前，龙族ZOD 在消费脚本之前） */
function insertScriptInCanonicalOrder(rootList, scriptObj) {
  const wantRank = CANONICAL_SCRIPT_ORDER.indexOf(scriptObj.name);
  if (wantRank === 0) {
    rootList.unshift(scriptObj);
    return;
  }
  if (wantRank > 0) {
    // 若后继标准脚本在顶层，插在第一个排位靠后的标准脚本之前
    for (let i = 0; i < rootList.length; i += 1) {
      const cur = rootList[i];
      if (!cur || typeof cur !== 'object' || folderChildrenKey(cur)) continue;
      const r = CANONICAL_SCRIPT_ORDER.indexOf(cur.name);
      if (r > wantRank) {
        rootList.splice(i, 0, scriptObj);
        return;
      }
    }
  }
  rootList.push(scriptObj);
}

function cardRegexToTavern(want, keepId, keepEnabled) {
  const placements = Array.isArray(want.placement) ? want.placement : [2];
  return {
    id: keepId || want.id,
    script_name: want.scriptName,
    enabled: keepEnabled !== undefined ? keepEnabled : !want.disabled,
    find_regex: want.findRegex,
    replace_string: want.replaceString,
    trim_strings: Array.isArray(want.trimStrings) ? want.trimStrings : [],
    source: {
      user_input: placements.includes(1),
      ai_output: placements.includes(2),
      slash_command: placements.includes(3),
      world_info: placements.includes(5),
      reasoning: placements.includes(6),
    },
    destination: {
      display: want.markdownOnly !== false,
      prompt: !!want.promptOnly,
    },
    run_on_edit: want.runOnEdit !== false,
    min_depth: want.minDepth ?? null,
    max_depth: want.maxDepth ?? null,
  };
}

function semverCmp(a, b) {
  const pa = String(a || '0.0.0').split('.').map((x) => Number(x) || 0);
  const pb = String(b || '0.0.0').split('.').map((x) => Number(x) || 0);
  return pa[0] - pb[0] || pa[1] - pb[1] || pa[2] - pb[2];
}

function isValidSemver(v) {
  return typeof v === 'string' && /^\d+\.\d+\.\d+$/.test(v.trim());
}

/** 根据 release.json 组装远程脚本加载器外壳 */
function buildStubFromRelease(rel, item, fallbackCfg) {
  const repo = rel.repo || (fallbackCfg && fallbackCfg.repo);
  const br = rel.branch || (fallbackCfg && fallbackCfg.branch) || 'main';
  const cdns = rel.cdns || (fallbackCfg && fallbackCfg.cdns) || [];
  let chs = rel.channels || (fallbackCfg && fallbackCfg.channels);
  if ((!Array.isArray(chs) || !chs.length) && repo && Array.isArray(cdns) && cdns.length) {
    chs = cdns.map((c) => `${c}${repo}@${br}/channels.json`);
    if (cdns.some((c) => String(c).includes('jsdelivr.net'))) {
      chs.push(`https://raw.githubusercontent.com/${repo}/${br}/channels.json`);
    }
  }
  const conf = {
    name: item.name,
    file: item.file,
    repo,
    major: rel.major,
    min: rel.version,
    cdns,
    channels: chs,
    wait: rel.wait || (fallbackCfg && fallbackCfg.wait) || 4000,
  };
  const hw = rel.headWait || (fallbackCfg && fallbackCfg.headWait);
  if (hw) {
    conf.headWait = hw;
  }
  return String(rel.loaderTemplate || '')
    .replace('"__LZ_REMOTE_CFG__"', JSON.stringify(conf))
    .replace('"__LZ_RESOLVER__"', JSON.stringify(String(rel.resolverCode || '')));
}

function expectedStubH53Of(rel, item, fallbackCfg) {
  if (item && typeof item.stubH53 === 'string' && /^[0-9a-f]{14}$/.test(item.stubH53)) return item.stubH53;
  if (item && item.remote && rel && rel.loaderTemplate && rel.resolverCode) {
    return h53(normLf(buildStubFromRelease(rel, item, fallbackCfg)));
  }
  return null;
}

/** 纯函数：评估本地整卡状态与远端 release 清单的差异（零盲区检测缺失脚本、过期脚本、正则与主世界书） */
function planCardHotUpdate(local, rel, fallbackCfg) {
  if (!rel || typeof rel !== 'object' || !isValidSemver(rel.version)) {
    return {
      状态: '查不到',
      需更新: false,
      红点: false,
      当前版本: (local && local.cardVersion) || '未知',
      最新版本: null,
      待更项: [],
      missingCoreScripts: [],
      missingOptionalScripts: [],
      ignoredOptionalScripts: [],
      outdatedScripts: [],
      说明: '暂未获取到远端发布清单',
    };
  }

  const curVer = (local && local.cardVersion) || '0.0.0';
  const items = [];
  let structural = false;

  const verBehind = !isValidSemver(curVer) || semverCmp(curVer, rel.version) < 0;
  const curMajor = isValidSemver(curVer) ? Number(curVer.split('.')[0]) : 0;
  if (curMajor && rel.major && curMajor !== rel.major) {
    items.push(`跨大版本升级（v${curMajor} → v${rel.major}）`);
    structural = true;
  }

  // 1. 全名单脚本完整度与精确哈希检查（含底层 mvu 与全部 9 个官方脚本）
  const flatLocal = flattenScriptTrees(local && local.scripts);
  const localScripts = new Map();
  for (const s of flatLocal) {
    if (s && typeof s.name === 'string' && !localScripts.has(s.name)) localScripts.set(s.name, s);
  }
  const ignoredSet = new Set(
    Array.isArray(local && local.ignoredOptionalScripts) ? local.ignoredOptionalScripts.filter(Boolean) : []
  );

  const missingCoreScripts = [];
  const missingOptionalScripts = [];
  const ignoredOptionalScripts = [];
  const outdatedScripts = [];

  // 检查底层 mvu 是否存在（允许名为 mvu 或带 MagVarUpdate 导入）
  const hasMvu =
    localScripts.has(MVU_SCRIPT_NAME) ||
    flatLocal.some(
      (s) =>
        s &&
        (String(s.name || '').toLowerCase() === 'mvu' ||
          (typeof s.content === 'string' && s.content.includes('MagVarUpdate')))
    );
  if (!hasMvu && (local && local.checkMvu !== false)) {
    missingCoreScripts.push(MVU_SCRIPT_NAME);
  }

  for (const rs of rel.scripts || []) {
    if (!rs || !rs.name) continue;
    const isCore = CORE_REQUIRED_SCRIPTS.has(rs.name) || rs.category === 'core';
    const cur = localScripts.get(rs.name);
    if (!cur) {
      if (isCore) {
        missingCoreScripts.push(rs.name);
      } else if (ignoredSet.has(rs.name)) {
        ignoredOptionalScripts.push(rs.name);
      } else {
        missingOptionalScripts.push(rs.name);
      }
      continue;
    }

    const curContent = normLf(cur.content || '');
    const curH = h53(curContent);
    const wantStubH = expectedStubH53Of(rel, rs, fallbackCfg);
    const builtStubH =
      rs.remote && rel && rel.loaderTemplate && rel.resolverCode
        ? h53(normLf(buildStubFromRelease(rel, rs, fallbackCfg)))
        : null;
    const wantFullH = typeof rs.contentH53 === 'string' ? rs.contentH53 : null;

    if (rs.remote) {
      let ok = false;
      if (wantStubH && curH === wantStubH) ok = true;
      else if (builtStubH && curH === builtStubH) ok = true;
      else if (wantFullH && curH === wantFullH) ok = true;
      else if (curContent.includes('LZ_REMOTE') && curContent.includes('pagehide')) {
        const m = curContent.match(/"major"\s*:\s*(\d+)/);
        const minM = curContent.match(/"min"\s*:\s*"([^"]+)"/);
        const fileM = curContent.match(/"file"\s*:\s*"([^"]+)"/);
        const repoM = curContent.match(/"repo"\s*:\s*"([^"]+)"/);
        const wantRepo = rel.repo || (fallbackCfg && fallbackCfg.repo) || '';
        ok = !!(
          m &&
          Number(m[1]) === rel.major &&
          minM &&
          isValidSemver(minM[1]) &&
          semverCmp(minM[1], rel.version) >= 0 &&
          (!rs.file || (fileM && fileM[1] === rs.file)) &&
          (!wantRepo || (repoM && repoM[1] === wantRepo))
        );
      }
      if (!ok) outdatedScripts.push(rs.name);
    } else if (wantFullH && curH !== wantFullH) {
      outdatedScripts.push(rs.name);
    }
  }

  if (missingCoreScripts.length) {
    items.push(`补齐 ${missingCoreScripts.length} 个核心脚本（${missingCoreScripts.join('、')}）`);
    structural = true;
  }
  if (missingOptionalScripts.length) {
    items.push(`补装 ${missingOptionalScripts.length} 个功能/扩展脚本（${missingOptionalScripts.join('、')}）`);
    structural = true;
  }
  if (outdatedScripts.length) {
    items.push(`替换更新 ${outdatedScripts.length} 个脚本（${outdatedScripts.join('、')}）`);
    if (verBehind || outdatedScripts.some((n) => !String(localScripts.get(n)?.content || '').includes('LZ_REMOTE'))) {
      structural = true;
    }
  }

  // 2. 角色局部正则（按 id + script_name 双索引比对）
  let reDiff = 0;
  if (Array.isArray(rel.regexes) && rel.regexes.length) {
    const localReById = new Map();
    const localReByName = new Map();
    for (const r of (local && local.regexes) || []) {
      if (!r || typeof r !== 'object') continue;
      if (r.id) localReById.set(r.id, r);
      const nm = r.script_name || r.scriptName;
      if (nm && !localReByName.has(nm)) localReByName.set(nm, r);
    }
    for (const want of rel.regexes) {
      const got = localReById.get(want.id) || localReByName.get(want.scriptName);
      const gotFind = got ? normLf(got.find_regex ?? got.findRegex ?? '') : null;
      const gotRep = got ? normLf(got.replace_string ?? got.replaceString ?? '') : null;
      if (!got || gotFind !== normLf(want.findRegex ?? '') || gotRep !== normLf(want.replaceString ?? '')) reDiff += 1;
    }
    if (reDiff > 0) {
      items.push(`同步 ${reDiff} 条角色局部正则`);
      structural = true;
    }
  }

  // 3. 主世界书「龙族Prime」安装与版本戳校验
  let bookBehind = false;
  if (rel.book && rel.book.书版本) {
    if (!local || !local.hasBook) {
      items.push(`下载安装主世界书「${BOOK_NAME}」（${rel.book.条数 || 536} 条）`);
      structural = true;
      bookBehind = true;
    } else if (local.bookStamp !== rel.book.书版本) {
      items.push(`增量更新主世界书至 ${rel.book.标签 || rel.version}（保留个人与工坊改动）`);
      structural = true;
      bookBehind = true;
    }
  }

  const totalExpected = 1 + ((rel.scripts && rel.scripts.length) || 0) - ignoredOptionalScripts.length;
  const readyScripts = Math.max(
    0,
    totalExpected - missingCoreScripts.length - missingOptionalScripts.length - outdatedScripts.length
  );

  const needUpdate = items.length > 0 || verBehind;
  if (!needUpdate) {
    return {
      状态: '最新',
      需更新: false,
      红点: false,
      结构更新: false,
      当前版本: curVer,
      最新版本: rel.version,
      待更项: [],
      missingCoreScripts,
      missingOptionalScripts,
      ignoredOptionalScripts,
      outdatedScripts,
      readyScripts,
      totalExpected,
      hasBook: !!(local && local.hasBook),
      日志: Array.isArray(rel.notes) ? rel.notes : [],
      说明: `当前已是最新版 ${rel.version}（脚本 ${readyScripts}/${totalExpected} 就绪）`,
    };
  }

  if (!items.length && verBehind) items.push(`更新角色卡版本印记至 ${rel.version}`);
  const isNewVer = verBehind || bookBehind || !!(curMajor && rel.major && curMajor !== rel.major);
  const status = !local || !local.hasBook ? '缺世界书' : missingCoreScripts.length || missingOptionalScripts.length ? '缺脚本' : isNewVer ? '有新版' : '待同步';
  const desc = verBehind
    ? `发现新版本 ${rel.version}（当前 ${curVer}）：${items.join('；')}`
    : `当前版本 ${curVer} 检测到 ${items.length} 项待同步：${items.join('；')}`;

  return {
    状态: status,
    需更新: true,
    红点: structural || outdatedScripts.length > 0 || verBehind,
    结构更新: structural,
    当前版本: curVer,
    最新版本: rel.version,
    待更项: items,
    missingCoreScripts,
    missingOptionalScripts,
    ignoredOptionalScripts,
    outdatedScripts,
    readyScripts,
    totalExpected,
    hasBook: !!(local && local.hasBook),
    日志: Array.isArray(rel.notes) ? rel.notes : [],
    说明: desc,
  };
}

/** 兜底预下载开局 9 段动态画卷视频至 IndexedDB（与 画卷缓存.js 共用 lz-opening-media-v3） */
async function prefetchOpeningVideosFallback(W, om, cdns, onProgress) {
  const DB_NAME = 'lz-opening-media-v3';
  const STORE = 'videos';
  const db = await new Promise((resolve) => {
    try {
      if (!W.indexedDB) {
        resolve(null);
        return;
      }
      const req = W.indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE, { keyPath: 'key' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch (_) {
      resolve(null);
    }
  });
  if (!db) return { downloaded: 0, cached: 0, failed: (om.videos || []).slice() };

  const readAll = () =>
    new Promise((resolve) => {
      try {
        const req = db.transaction(STORE, 'readonly').objectStore(STORE).getAll();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => resolve([]);
      } catch (_) {
        resolve([]);
      }
    });
  const saveRec = (rec) =>
    new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(rec);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });

  const existing = new Map((await readAll()).map((r) => [r.key, r]));
  const baseCdns =
    Array.isArray(cdns) && cdns.length
      ? cdns
      : ['https://testingcf.jsdelivr.net/gh/', 'https://cdn.jsdelivr.net/gh/', 'https://fastly.jsdelivr.net/gh/'];
  const ref = om.ref || om.branch || 'main';
  const prefix = om.prefix || 'opening/videos/';
  let downloaded = 0;
  let cached = 0;
  const failed = [];

  for (let i = 0; i < (om.videos || []).length; i += 1) {
    const v = om.videos[i];
    const slug = v.key || String(v.file || '').replace(/\.mp4$/i, '');
    const old = existing.get(slug);
    if (old && old.blob && (!v.hash || !old.hash || old.hash === v.hash)) {
      cached += 1;
      continue;
    }
    if (typeof onProgress === 'function') {
      onProgress(`正在缓存开局动态画卷（${i + 1}/${om.videos.length} · ${v.name || slug}）…`);
    }
    const fileName = v.file || `${slug}.mp4`;
    const urls = baseCdns.map((c) => `${c}${om.repo}@${ref}/${prefix}${fileName}`);
    if (baseCdns.some((c) => String(c).includes('jsdelivr.net'))) {
      urls.push(`https://raw.githubusercontent.com/${om.repo}/${ref}/${prefix}${fileName}`);
    }
    let saved = false;
    for (const u of urls) {
      let timer = 0;
      const ctrl = typeof W.AbortController === 'function' ? new W.AbortController() : null;
      try {
        if (ctrl) timer = W.setTimeout(() => { try { ctrl.abort(); } catch (_) {} }, 20000);
        const res = await W.fetch(u, { mode: 'cors', cache: 'default', signal: ctrl ? ctrl.signal : undefined });
        if (!res || !res.ok) continue;
        const buf = await res.arrayBuffer();
        const head = buf.byteLength >= 12 ? new Uint8Array(buf, 0, 12) : null;
        if (!head || head[4] !== 0x66 || head[5] !== 0x74 || head[6] !== 0x79 || head[7] !== 0x70) continue;
        const blob = new W.Blob([buf], { type: 'video/mp4' });
        await saveRec({ key: slug, hash: v.hash || '', blob, ts: Date.now() });
        downloaded += 1;
        saved = true;
        break;
      } catch (_) {
        /* 尝试下一路镜像 */
      } finally {
        if (timer) W.clearTimeout(timer);
      }
    }
    if (!saved) failed.push(v);
  }
  return { downloaded, cached, failed };
}

function createHotUpdater(deps) {
  const { W, cfg } = deps;
  const D = W.document;
  const ownFrameWin = typeof window !== 'undefined' ? window : null;
  if (!W[HOT_CACHE_KEY] || typeof W[HOT_CACHE_KEY] !== 'object') {
    W[HOT_CACHE_KEY] = {
      res: null,
      at: 0,
      progressText: '',
      lastNotice: '',
      busyAt: 0,
      busyWin: null,
      ownerUnloaded: false,
      pendingFinish: null,
    };
  }
  const HEAD_WAIT = (cfg && cfg.headWait) || 15000;
  const api = (name) => (typeof deps.api === 'function' ? deps.api(name) : null);
  const ctx = () => (typeof deps.ctx === 'function' ? deps.ctx() : null);

  function isBusyOwnerDead(s) {
    if (!s) return false;
    if (s.ownerUnloaded) return true;
    const bw = s.busyWin;
    if (!bw || bw === W) return false;
    try {
      if (bw.closed) return true;
      if ('frameElement' in bw && (!bw.frameElement || !bw.frameElement.isConnected)) return true;
    } catch (_) {
      return true;
    }
    return false;
  }

  function withTimeout(promise, ms, label) {
    if (!promise || typeof promise.then !== 'function') return Promise.resolve(promise);
    return new Promise((resolve, reject) => {
      let done = false;
      const timer = W.setTimeout(() => {
        if (done) return;
        done = true;
        reject(new Error(`${label || '操作'}超时（${Math.round(ms / 1000)}s）`));
      }, ms);
      promise.then(
        (val) => {
          if (done) return;
          done = true;
          W.clearTimeout(timer);
          resolve(val);
        },
        (err) => {
          if (done) return;
          done = true;
          W.clearTimeout(timer);
          reject(err);
        }
      );
    });
  }

  const wbController = bookFlow({ W, cfg, ctx, api, generating: deps.generating });
  W[WB_KEY] = wbController;

  function emitChanged(detail) {
    try {
      if (typeof W.CustomEvent === 'function' && typeof W.dispatchEvent === 'function') {
        W.dispatchEvent(new W.CustomEvent('lz-hot-update-changed', { detail: detail || W[HOT_CACHE_KEY].res }));
      }
    } catch (_) {
      /* VM 测试环境跳过 */
    }
  }

  function charIdentity() {
    const c = ctx();
    const ch = c && Array.isArray(c.characters) && c.characterId != null ? c.characters[c.characterId] : null;
    const avatar = ch && typeof ch.avatar === 'string' ? ch.avatar : '';
    const getName = api('getCurrentCharacterName');
    const name = (ch && ch.name) || (getName ? getName() : BOOK_NAME) || BOOK_NAME;
    const rawVer = (ch && ch.data && ch.data.character_version) || (ch && ch.character_version) || null;
    return { c, ch, avatar, name, rawVer };
  }

  function readLocalCardVersion(scriptsList) {
    const id = charIdentity();
    let best = isValidSemver(id.rawVer) ? id.rawVer.trim() : null;
    try {
      const getV = api('getVariables');
      const cv = getV ? getV({ type: 'character' }) : null;
      const v1 = cv && cv[HOT_CHAR_VER_VAR];
      if (isValidSemver(v1) && (!best || semverCmp(v1, best) > 0)) best = v1.trim();
    } catch (_) {}
    try {
      const ls = W.localStorage && W.localStorage.getItem(HOT_LS_VER_PREFIX + (id.avatar || id.name));
      if (isValidSemver(ls) && (!best || semverCmp(ls, best) > 0)) best = ls.trim();
    } catch (_) {}
    const flatScripts = flattenScriptTrees(scriptsList);
    if (flatScripts.length) {
      let minLoaderVer = null;
      let remoteCnt = 0;
      for (const s of flatScripts) {
        if (!s || typeof s.content !== 'string' || !s.content.includes('LZ_REMOTE')) continue;
        const m = s.content.match(/"min"\s*:\s*"(\d+\.\d+\.\d+)"/);
        if (!m) continue;
        remoteCnt += 1;
        if (!minLoaderVer || semverCmp(m[1], minLoaderVer) < 0) minLoaderVer = m[1];
      }
      if (remoteCnt > 0 && isValidSemver(minLoaderVer) && (!best || semverCmp(minLoaderVer, best) > 0)) {
        best = minLoaderVer;
      }
    }
    return best || (cfg && (cfg.min || cfg.version)) || '1.0.0';
  }

  function readIgnoredOptionalScripts() {
    const id = charIdentity();
    const set = new Set();
    try {
      const getV = api('getVariables');
      const cv = getV ? getV({ type: 'character' }) : null;
      const arr = cv && cv[HOT_IGNORED_CHAR_VAR];
      if (Array.isArray(arr)) {
        for (const x of arr) if (typeof x === 'string' && x.trim() && !CORE_REQUIRED_SCRIPTS.has(x.trim())) set.add(x.trim());
      }
    } catch (_) {}
    try {
      const raw = W.localStorage && W.localStorage.getItem(HOT_IGNORED_LS_PREFIX + (id.avatar || id.name));
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          for (const x of arr) if (typeof x === 'string' && x.trim() && !CORE_REQUIRED_SCRIPTS.has(x.trim())) set.add(x.trim());
        }
      }
    } catch (_) {}
    return [...set];
  }

  async function writeIgnoredOptionalScripts(names) {
    const id = charIdentity();
    const list = [
      ...new Set(
        (Array.isArray(names) ? names : [])
          .filter((x) => typeof x === 'string' && x.trim() && !CORE_REQUIRED_SCRIPTS.has(x.trim()) && x.trim() !== MVU_SCRIPT_NAME)
          .map((x) => x.trim())
      ),
    ];
    try {
      const updVar = api('updateVariablesWith');
      if (updVar) {
        await updVar((vars) => {
          const next = vars && typeof vars === 'object' ? vars : {};
          next[HOT_IGNORED_CHAR_VAR] = list;
          return next;
        }, { type: 'character' });
      }
    } catch (_) {}
    try {
      if (W.localStorage) W.localStorage.setItem(HOT_IGNORED_LS_PREFIX + (id.avatar || id.name), JSON.stringify(list));
    } catch (_) {}
    return list;
  }

  async function setOptionalScriptIgnored(scriptName, ignored = true) {
    const cur = new Set(readIgnoredOptionalScripts());
    if (ignored) cur.add(scriptName);
    else cur.delete(scriptName);
    await writeIgnoredOptionalScripts([...cur]);
    return check(true);
  }

  async function fetchJsonCdn(urls, timeoutMs = 6000) {
    if (typeof W.fetch !== 'function') throw new Error('当前环境无 fetch 接口');
    const errs = [];
    for (const url of urls) {
      const ac = typeof W.AbortController === 'function' ? new W.AbortController() : null;
      const tid = ac ? W.setTimeout(() => { try { ac.abort(); } catch (_) {} }, timeoutMs) : 0;
      try {
        const r = await W.fetch(url, { cache: 'no-cache', signal: ac ? ac.signal : undefined });
        if (tid) W.clearTimeout(tid);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return await r.json();
      } catch (e) {
        if (tid) W.clearTimeout(tid);
        errs.push((e && e.message) || String(e));
      }
    }
    throw new Error(errs.join('；'));
  }

  async function fetchTextChecked(repo, ver, relPath, checkFn) {
    const baseCdns = Array.isArray(cfg.cdns) ? cfg.cdns : [];
    const urls = baseCdns.map((cdn) => `${cdn}${repo}@${ver}/${relPath}`);
    if (baseCdns.some((c) => String(c).includes('jsdelivr.net'))) {
      urls.push(`https://raw.githubusercontent.com/${repo}/${ver}/${relPath}`);
    }
    const errs = [];
    for (const url of urls) {
      const ac = typeof W.AbortController === 'function' ? new W.AbortController() : null;
      const tid = ac ? W.setTimeout(() => { try { ac.abort(); } catch (_) {} }, HEAD_WAIT) : 0;
      try {
        const r = await W.fetch(url, { signal: ac ? ac.signal : undefined });
        if (tid) W.clearTimeout(tid);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const text = await r.text();
        return checkFn ? checkFn(text) : text;
      } catch (e) {
        if (tid) W.clearTimeout(tid);
        errs.push(url.replace(/^https?:\/\//, '').split('/')[0] + ': ' + ((e && e.message) || e));
      }
    }
    throw new Error(errs.join('；'));
  }

  function extractLatestFromChannelJson(chJson, major) {
    if (!chJson || typeof chJson !== 'object') return null;
    let best = isValidSemver(chJson.latest) ? chJson.latest.trim() : null;
    const autoMap = chJson.auto && typeof chJson.auto === 'object' ? chJson.auto : null;
    const autoVer = autoMap && autoMap[String(major)];
    if (isValidSemver(autoVer) && (!best || semverCmp(autoVer.trim(), best) > 0)) best = autoVer.trim();
    for (const [k, v] of Object.entries(chJson)) {
      if (/^\d+$/.test(k) && isValidSemver(v) && (!best || semverCmp(v.trim(), best) > 0)) best = v.trim();
    }
    return best;
  }

  function buildChannelUrls() {
    if (Array.isArray(cfg.channels) && cfg.channels.length) return cfg.channels;
    const repo = cfg && cfg.repo;
    const br = (cfg && cfg.branch) || 'main';
    const baseCdns = (cfg && Array.isArray(cfg.cdns) && cfg.cdns) || [];
    if (!repo) return [];
    const list = baseCdns.map((c) => `${c}${repo}@${br}/channels.json`);
    if (baseCdns.some((c) => String(c).includes('jsdelivr.net'))) {
      list.push(`https://raw.githubusercontent.com/${repo}/${br}/channels.json`);
    }
    return list;
  }

  function queryLatestChannelVersion(urls, floorVer, timeoutMs = 4500) {
    if (typeof W.fetch !== 'function') return Promise.reject(new Error('无网络请求能力'));
    const list = Array.isArray(urls) ? urls.filter(Boolean) : [];
    if (!list.length) return Promise.resolve({ ver: floorVer, anyOk: true });
    return new Promise((resolve, reject) => {
      let best = null;
      let anyOk = false;
      let left = list.length;
      let grace = null;
      let graceQuick = false;
      let settled = false;
      let hard = 0;
      const errs = [];
      const ctrls = [];
      const finish = () => {
        if (settled) return;
        settled = true;
        if (hard) W.clearTimeout(hard);
        if (grace) W.clearTimeout(grace);
        for (const ac of ctrls) { try { ac.abort(); } catch (_) {} }
        if (!anyOk && !best) {
          reject(new Error(errs.join('；') || '更新源无响应'));
          return;
        }
        const finalVer = !best || (isValidSemver(floorVer) && semverCmp(best, floorVer) < 0) ? floorVer : best;
        resolve({ ver: finalVer, anyOk });
      };
      for (const url of list) {
        const ac = typeof W.AbortController === 'function' ? new W.AbortController() : null;
        if (ac) ctrls.push(ac);
        W.fetch(url, { cache: 'no-cache', signal: ac ? ac.signal : undefined })
          .then(async (r) => {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            const j = await r.json();
            if (!j || typeof j !== 'object') throw new Error('非对象 JSON');
            anyOk = true;
            const cand = extractLatestFromChannelJson(j, cfg && cfg.major);
            if (cand && (!best || semverCmp(cand, best) > 0)) best = cand;
            if (best && (!isValidSemver(floorVer) || semverCmp(best, floorVer) > 0)) {
              if (!graceQuick) {
                graceQuick = true;
                if (grace) W.clearTimeout(grace);
                grace = W.setTimeout(finish, 400);
              }
            } else if (best && semverCmp(best, floorVer) >= 0 && !grace) {
              grace = W.setTimeout(finish, 1000);
            }
          })
          .catch((e) => {
            if (!settled) errs.push(e && e.name === 'AbortError' ? '超时' : (e && e.message) || String(e));
          })
          .finally(() => {
            left -= 1;
            if (left <= 0) finish();
          });
      }
      if (!settled) hard = W.setTimeout(finish, timeoutMs);
    });
  }

  function syncRemoteResolverCache(ver, repoName) {
    if (!isValidSemver(ver) || !cfg || cfg.major == null) return;
    if (cfg.major !== 'auto' && Number(ver.split('.')[0]) !== Number(cfg.major)) return;
    const targetRepo = repoName || cfg.repo;
    try {
      if (W.localStorage) {
        const k = `lz-remote:${targetRepo}@${cfg.major}`;
        const prev = W.localStorage.getItem(k);
        if (!isValidSemver(prev) || semverCmp(ver, prev) > 0) {
          W.localStorage.setItem(k, ver);
        }
      }
    } catch (_) {}
    try {
      const resolver = W.__LZ_REMOTE_V1__;
      if (resolver && typeof resolver.remember === 'function') {
        resolver.remember(targetRepo, cfg.major, ver);
      }
    } catch (_) {}
  }

  function readCharacterRegexes() {
    const getRegexes = api('getTavernRegexes');
    const id = charIdentity();
    const rawExt = id.ch && id.ch.data && id.ch.data.extensions && id.ch.data.extensions.regex_scripts;
    if (getRegexes) {
      for (const opt of [{ type: 'character' }, { scope: 'character' }]) {
        try {
          const r = getRegexes(opt);
          if (!Array.isArray(r)) continue;
          const hasScopeTag = r.some((x) => x && typeof x.scope === 'string');
          const filtered = hasScopeTag ? r.filter((x) => x && x.scope === 'character') : r;
          if (filtered.length > 0) return filtered;
          if (opt.type === 'character') {
            return Array.isArray(rawExt) && rawExt.length > 0 ? rawExt : filtered;
          }
        } catch (_) {}
      }
    }
    return Array.isArray(rawExt) ? rawExt : [];
  }

  async function fetchLatestRelease(localVer) {
    const baseMin = cfg && isValidSemver(cfg.min || cfg.version) ? cfg.min || cfg.version : '1.0.0';
    const floorVer = isValidSemver(localVer) && semverCmp(localVer, baseMin) > 0 ? localVer : baseMin;
    const { ver: latestVer } = await queryLatestChannelVersion(buildChannelUrls(), floorVer, (cfg && cfg.wait) || 4500);
    const baseCdns = Array.isArray(cfg.cdns) ? cfg.cdns : [];
    const relUrls = baseCdns.map((c) => `${c}${cfg.repo}@${latestVer}/dist/release.json`);
    if (baseCdns.some((c) => String(c).includes('jsdelivr.net'))) {
      relUrls.push(`https://raw.githubusercontent.com/${cfg.repo}/${latestVer}/dist/release.json`);
    }
    const rel = await fetchJsonCdn(relUrls, HEAD_WAIT);
    if (rel && isValidSemver(rel.version)) syncRemoteResolverCache(rel.version, rel.repo || cfg.repo);
    return rel;
  }

  async function gatherLocalState() {
    const getScripts = api('getScriptTrees');
    const getBooks = api('getWorldbookNames');
    const getCharBooks = api('getCharWorldbookNames');
    const scripts = getScripts ? getScripts({ type: 'character' }) || [] : [];
    const regexes = readCharacterRegexes();
    const bookNames = getBooks ? getBooks() || [] : [];
    const cb = getCharBooks ? getCharBooks('current') || {} : {};
    const getGlobBooks = api('getGlobalWorldbookNames');
    const globalNames = getGlobBooks ? getGlobBooks() || [] : [];
    const resolvedBook = resolveDragonBook({ names: bookNames, cb, globalNames });
    const primary = resolvedBook.target || BOOK_NAME;
    const hasBook = resolvedBook.has;
    let bookStamp = null;
    if (hasBook) {
      const c = ctx();
      if (c && typeof c.loadWorldInfo === 'function') {
        const data = await c.loadWorldInfo(primary);
        const st = stampOf(data);
        bookStamp = st ? st.书版本 : null;
      }
    }
    return {
      cardVersion: readLocalCardVersion(scripts),
      ignoredOptionalScripts: readIgnoredOptionalScripts(),
      scripts,
      regexes,
      hasBook,
      bookName: primary,
      bookStamp,
    };
  }

  async function check(forceRefresh = false) {
    const shared = W[HOT_CACHE_KEY];
    if (!forceRefresh && shared && shared.res && Date.now() - shared.at < 25000) return shared.res;
    let local;
    try {
      local = await gatherLocalState();
    } catch (e) {
      const errRes = {
        状态: '出错',
        需更新: false,
        红点: false,
        当前版本: readLocalCardVersion(),
        最新版本: null,
        待更项: [],
        说明: `读取本地角色卡状态失败：${(e && e.message) || e}`,
      };
      shared.res = errRes;
      shared.at = Date.now();
      emitChanged(errRes);
      return errRes;
    }
    let rel = null;
    try {
      rel = await fetchLatestRelease(local.cardVersion);
    } catch (e) {
      const offlineRes = {
        状态: !local.hasBook ? '缺世界书' : '查不到',
        需更新: !local.hasBook,
        红点: !local.hasBook,
        当前版本: local.cardVersion,
        最新版本: null,
        待更项: !local.hasBook ? [`主世界书「${BOOK_NAME}」尚未安装`] : [],
        hasBook: local.hasBook,
        说明: !local.hasBook
          ? `主世界书「${BOOK_NAME}」尚未安装，且暂未连上更新源（${(e && e.message) || e}）`
          : `暂未连上更新源（${(e && e.message) || e}），当前使用本地版本 ${local.cardVersion}`,
      };
      shared.res = offlineRes;
      shared.at = Date.now();
      emitChanged(offlineRes);
      return offlineRes;
    }
    const res = { ...planCardHotUpdate(local, rel, cfg), 清单: rel };
    shared.res = res;
    shared.at = Date.now();
    emitChanged(res);
    return res;
  }

  async function stampCardVersion(targetVer) {
    const id = charIdentity();
    let mergedDisk = false;
    if (id.c && typeof id.c.getRequestHeaders === 'function' && id.avatar && /\.png$/i.test(id.avatar) && typeof W.fetch === 'function') {
      try {
        const res = await W.fetch(new W.URL('/api/characters/merge-attributes', W.location.href).href, {
          method: 'POST',
          headers: id.c.getRequestHeaders(),
          body: JSON.stringify({ avatar: id.avatar, character_version: targetVer, data: { character_version: targetVer } }),
        });
        const ct = String((res.headers && res.headers.get && res.headers.get('content-type')) || '');
        if (res.ok && !/html/i.test(ct)) {
          mergedDisk = true;
          if (id.ch) {
            id.ch.character_version = targetVer;
            if (id.ch.data) id.ch.data.character_version = targetVer;
          }
        }
      } catch (_) {}
    }
    try {
      const updVar = api('updateVariablesWith');
      if (updVar) {
        await updVar((vars) => {
          const next = vars && typeof vars === 'object' ? vars : {};
          next[HOT_CHAR_VER_VAR] = targetVer;
          return next;
        }, { type: 'character' });
      }
    } catch (_) {}
    try {
      if (W.localStorage) W.localStorage.setItem(HOT_LS_VER_PREFIX + (id.avatar || id.name), targetVer);
    } catch (_) {}
    return mergedDisk;
  }

  /** 构建目标脚本树并返回 { nextTrees, expectedContentMap, updatedCnt, addedNames } */
  function buildTargetScriptTrees(curTrees, rel, nonRemotePayloads, ignoredSet, opts = {}) {
    const list = cloneScriptTrees(curTrees);
    const flat = flattenScriptTrees(list);
    const expectedMap = new Map();
    let updatedCnt = 0;
    const addedNames = [];

    // 0. 确保底层 mvu 存在且排在龙族ZOD之前
    const hasMvu =
      flat.some(
        (s) =>
          s &&
          (String(s.name || '').toLowerCase() === 'mvu' ||
            (typeof s.content === 'string' && s.content.includes('MagVarUpdate')))
      );
    if (!hasMvu && opts.checkMvu !== false) {
      const mvuCopy = JSON.parse(JSON.stringify(MVU_FALLBACK_SCRIPT));
      insertScriptInCanonicalOrder(list, mvuCopy);
      expectedMap.set(MVU_SCRIPT_NAME, h53(normLf(mvuCopy.content)));
      addedNames.push(MVU_SCRIPT_NAME);
    }

    // 1. 逐项合并或补装全部官方脚本
    for (const item of rel.scripts || []) {
      if (!item || !item.name) continue;
      const isCore = CORE_REQUIRED_SCRIPTS.has(item.name) || item.category === 'core';
      let wantContent = null;
      if (item.remote && rel.loaderTemplate && rel.resolverCode) {
        wantContent = buildStubFromRelease(rel, item, cfg);
      } else if (nonRemotePayloads.has(item.name)) {
        wantContent = nonRemotePayloads.get(item.name);
      } else if (typeof item.inlineContent === 'string') {
        wantContent = item.inlineContent;
      }

      const slot = findScriptSlotByName(list, item.name);
      if (slot) {
        const cur = { ...slot.list[slot.idx] };
        let touched = false;
        if (wantContent != null) {
          const curH = h53(normLf(cur.content || ''));
          const wantH = h53(normLf(wantContent));
          const sameOfflineVer = !opts.forceStub && item.contentH53 && curH === item.contentH53;
          if (!sameOfflineVer && curH !== wantH) {
            cur.content = wantContent;
            touched = true;
            expectedMap.set(item.name, wantH);
          } else {
            expectedMap.set(item.name, curH);
          }
        }
        if (item.info && cur.info !== item.info) {
          cur.info = item.info;
          touched = true;
        }
        if (item.button && (!cur.button || !Array.isArray(cur.button.buttons))) {
          cur.button = JSON.parse(JSON.stringify(item.button));
          touched = true;
        }
        if (item.data && typeof item.data === 'object') {
          const nextData = { ...(cur.data || {}) };
          for (const [dk, dv] of Object.entries(item.data)) {
            if (!(dk in nextData)) {
              nextData[dk] = dv;
              touched = true;
            }
          }
          cur.data = nextData;
        }
        if (isCore && cur.enabled === false && opts.reenableCore) {
          cur.enabled = true;
          touched = true;
        }
        if (touched) {
          slot.list[slot.idx] = cur;
          updatedCnt += 1;
        }
      } else {
        const shouldInstall = isCore || opts.restoreAllOptional || !ignoredSet.has(item.name);
        if (shouldInstall && wantContent != null) {
          const freshScript = {
            type: 'script',
            enabled: item.enabled !== false,
            name: item.name,
            id: item.id,
            content: wantContent,
            info: item.info || '',
            button: item.button ? JSON.parse(JSON.stringify(item.button)) : { enabled: false, buttons: [] },
            data: item.data ? JSON.parse(JSON.stringify(item.data)) : {},
          };
          insertScriptInCanonicalOrder(list, freshScript);
          expectedMap.set(item.name, h53(normLf(wantContent)));
          addedNames.push(item.name);
        }
      }
    }

    return { nextTrees: list, expectedMap, updatedCnt, addedNames };
  }

  /** 校验读回的脚本树是否完整包含 expectedMap 中的所有脚本且哈希逐项一致 */
  function verifyWrittenScriptTrees(readBackTrees, expectedMap) {
    const flat = flattenScriptTrees(readBackTrees);
    const byName = new Map();
    for (const s of flat) {
      if (s && typeof s.name === 'string') byName.set(s.name, s);
    }
    const failures = [];
    for (const [name, wantH] of expectedMap.entries()) {
      if (name === MVU_SCRIPT_NAME) {
        const okMvu =
          byName.has(MVU_SCRIPT_NAME) ||
          flat.some((s) => s && typeof s.content === 'string' && s.content.includes('MagVarUpdate'));
        if (!okMvu) failures.push(`${name}（未写入）`);
        continue;
      }
      const got = byName.get(name);
      if (!got) {
        failures.push(`${name}（缺失）`);
        continue;
      }
      if (wantH && h53(normLf(got.content || '')) !== wantH) {
        failures.push(`${name}（内容未更新）`);
      }
    }
    return failures;
  }

  function recoverIfStaleBusy() {
    const shared = W[HOT_CACHE_KEY];
    if (!shared) return false;
    const dead = isBusyOwnerDead(shared);
    const expired = W[HOT_BUSY] && Date.now() - Number(shared.busyAt || 0) > 15000;
    if (shared.pendingFinish && (!W[HOT_BUSY] || dead || expired)) {
      const pf = shared.pendingFinish;
      shared.pendingFinish = null;
      shared.progressText = '';
      shared.busyAt = 0;
      shared.busyWin = null;
      shared.ownerUnloaded = false;
      W[HOT_BUSY] = false;
      shared.res = null;
      shared.at = 0;
      shared.lastNotice = `${pf.notice || `已同步至 v${pf.version}`}（脚本已热重载生效）`;
      emitChanged();
      W.setTimeout(() => { check(true).catch(() => {}); }, 60);
      return true;
    }
    if (W[HOT_BUSY] && (dead || expired)) {
      shared.pendingFinish = null;
      shared.progressText = '';
      shared.busyAt = 0;
      shared.busyWin = null;
      shared.ownerUnloaded = false;
      W[HOT_BUSY] = false;
      shared.res = null;
      shared.at = 0;
      shared.lastNotice = dead
        ? '热更新已触发脚本重载生效，正在复检最新状态…'
        : '热更新等待响应超时，已自动释放状态锁并重新核验…';
      emitChanged();
      W.setTimeout(() => { check(true).catch(() => {}); }, 60);
      return true;
    }
    return false;
  }

  /** 一键执行整卡原地原子热更新（局部正则与脚本树统一置于世界书与版本印记之后写入，配合 iframe pagehide 失活接管彻底杜绝卡死） */
  async function apply(onProgress = () => {}, opts = {}) {
    if (deps.generating && deps.generating()) throw new Error('AI 正在生成回复，请等待本轮结束后再执行热更新。');
    const shared = W[HOT_CACHE_KEY];
    if (W[HOT_BUSY]) {
      const age = Date.now() - Number(shared.busyAt || 0);
      if (!isBusyOwnerDead(shared) && age < 15000) throw new Error('热更新正在执行中，请勿重复点击。');
      W[HOT_BUSY] = false;
    }
    W[HOT_BUSY] = true;
    shared.busyAt = Date.now();
    shared.busyWin = ownFrameWin;
    shared.ownerUnloaded = false;
    shared.pendingFinish = null;
    const onOwnerUnload = () => {
      if (shared.busyWin === ownFrameWin && W[HOT_BUSY]) {
        shared.ownerUnloaded = true;
      }
    };
    try {
      if (ownFrameWin && ownFrameWin !== W && typeof ownFrameWin.addEventListener === 'function') {
        ownFrameWin.addEventListener('pagehide', onOwnerUnload, { once: true });
      }
    } catch (_) {}
    const reportProg = (msg) => {
      shared.progressText = String(msg || '');
      shared.busyAt = Date.now();
      try { onProgress(shared.progressText); } catch (_) {}
      emitChanged();
    };
    try {
      reportProg('正在核对远端最新版本清单…');
      const local = await gatherLocalState();
      const rel = opts.release || (await fetchLatestRelease(local.cardVersion));
      if (!rel || !isValidSemver(rel.version)) throw new Error('远端发布清单格式无效');
      const summary = [];

      // 1. 若存在非远程外壳的完整脚本项，先在内存中下载并校验 h53（下载失败绝不触碰本地卡）
      const nonRemotePayloads = new Map();
      const localFlatMap = new Map(flattenScriptTrees(local.scripts).map((s) => [s.name, s]));
      const ignoredSet = new Set(opts.restoreAllOptional ? [] : local.ignoredOptionalScripts || []);
      if (opts.restoreAllOptional && (local.ignoredOptionalScripts || []).length) {
        await writeIgnoredOptionalScripts([]);
      }

      for (const rs of rel.scripts || []) {
        if (!rs || rs.remote || !rs.file || !rs.contentH53) continue;
        const cur = localFlatMap.get(rs.name);
        const needFetch =
          (!cur && (CORE_REQUIRED_SCRIPTS.has(rs.name) || !ignoredSet.has(rs.name))) ||
          (cur && h53(normLf(cur.content || '')) !== rs.contentH53);
        if (needFetch) {
          reportProg(`正在下载脚本「${rs.name}」…`);
          const rawTxt = await fetchTextChecked(rel.repo || cfg.repo, rel.version, 'dist/' + rs.file, (txt) => {
            const head = `// 龙族远程正文 ${rs.file} ${rel.version}\n`;
            const tail = '\n// 龙族远程正文结束\n';
            const stripped = txt.startsWith(head) && txt.endsWith(tail) ? txt.slice(head.length, -tail.length) : txt;
            if (h53(normLf(stripped)) !== rs.contentH53) throw new Error(`${rs.name} 哈希校验不符`);
            return stripped;
          });
          nonRemotePayloads.set(rs.name, rawTxt);
        }
      }

      // 2. 立即更新远程加载器版本缓存（含 localStorage 与 W.__LZ_REMOTE_V1__ 内存缓存）
      syncRemoteResolverCache(rel.version, rel.repo || cfg.repo);

      // 3. 同步主世界书「龙族Prime」（无书自动整本安装，有书保留个人与工坊改动增量合并）
      if (rel.book && rel.book.书版本 && (!local.hasBook || local.bookStamp !== rel.book.书版本 || opts.forceBookSync)) {
        const br = await wbController.apply(
          (p) => {
            reportProg(
              p.步 === '下载'
                ? `正在下载主世界书分片（${p.i + 1}/${p.n}）…`
                : `正在无损合并写入主世界书「${local.bookName || BOOK_NAME}」…`
            );
          },
          opts.forceBook || null,
          rel.version
        );
        summary.push(bookReportText(br));
      }

      // 4. 预下载开局 9 段动态画卷视频至浏览器 IndexedDB（失败不阻断脚本与世界书更新）
      const om = rel.openingMedia;
      if (opts.skipMedia !== true && om && om.ready && om.repo && Array.isArray(om.videos) && om.videos.length) {
        try {
          const mediaApi = W.__LZ_OPENING_MEDIA__;
          let mr = null;
          if (mediaApi && typeof mediaApi.prefetchAll === 'function') {
            mr = await mediaApi.prefetchAll(reportProg, {
              repo: om.repo,
              ref: om.ref || om.branch || rel.version,
              prefix: om.prefix || 'opening/videos/',
              cdns: rel.cdns || (cfg && cfg.cdns),
              videos: om.videos,
            });
          } else if (W.indexedDB && typeof W.fetch === 'function') {
            mr = await prefetchOpeningVideosFallback(W, om, rel.cdns || (cfg && cfg.cdns), reportProg);
          }
          if (mr && mr.downloaded > 0) summary.push(`缓存动态画卷 ${mr.downloaded} 段`);
        } catch (_) {
          /* 动态画卷可按需懒加载，不阻断主更新 */
        }
      }

      // 5. 先写回角色卡版本印记（防止后续写局部正则或脚本树触发酒馆重载脚本 iframe 时漏写版本戳）
      reportProg('正在写入角色卡版本印记…');
      await stampCardVersion(rel.version);

      // 6. 同步角色局部正则（标准 { type: 'character' } 精确比对；已一致时零写盘跳过，有差异时预挂 pendingFinish 防重载卡死）
      const updRegex = api('updateTavernRegexesWith');
      const repRegex = api('replaceTavernRegexes');
      if ((updRegex || repRegex) && Array.isArray(rel.regexes) && rel.regexes.length) {
        const verifyRegsSynced = (regs) => {
          if (!Array.isArray(regs)) return false;
          for (const want of rel.regexes) {
            const got = regs.find((r) => r && (r.id === want.id || (r.script_name || r.scriptName) === want.scriptName));
            const gotFind = got ? normLf(got.find_regex ?? got.findRegex ?? '') : null;
            const gotRep = got ? normLf(got.replace_string ?? got.replaceString ?? '') : null;
            if (!got || gotFind !== normLf(want.findRegex ?? '') || gotRep !== normLf(want.replaceString ?? '')) return false;
          }
          return true;
        };
        const initialRegs = readCharacterRegexes();
        const regsToCheck = Array.isArray(initialRegs) && initialRegs.length ? initialRegs : local.regexes;
        if (!Array.isArray(regsToCheck) || !verifyRegsSynced(regsToCheck)) {
          reportProg('正在同步角色局部正则…');
          shared.pendingFinish = {
            version: rel.version,
            notice: [...summary, '同步角色局部正则'].filter(Boolean).join('；') || `已同步至最新版本 ${rel.version}`,
            ts: Date.now(),
          };
          let reChanged = 0;
          const mergeRegs = (regs) => {
            const list = Array.isArray(regs) ? regs.slice() : [];
            for (const want of rel.regexes) {
              const idx = list.findIndex((r) => r && (r.id === want.id || (r.script_name || r.scriptName) === want.scriptName));
              if (idx >= 0) {
                const g = list[idx];
                const gFind = normLf(g.find_regex ?? g.findRegex ?? '');
                const gRep = normLf(g.replace_string ?? g.replaceString ?? '');
                if (gFind !== normLf(want.findRegex ?? '') || gRep !== normLf(want.replaceString ?? '')) {
                  const keepEnabled = g.enabled !== undefined ? g.enabled : g.disabled !== undefined ? !g.disabled : undefined;
                  list[idx] = { ...g, ...cardRegexToTavern(want, g.id || want.id, keepEnabled) };
                  reChanged += 1;
                }
              } else {
                list.push(cardRegexToTavern(want));
                reChanged += 1;
              }
            }
            return list;
          };
          let synced = false;
          if (updRegex) {
            for (const opt of [{ type: 'character' }, { scope: 'character' }]) {
              try {
                await withTimeout(Promise.resolve(updRegex(mergeRegs, opt)), 4000, '同步局部正则');
                const after = readCharacterRegexes();
                if (!after.length || verifyRegsSynced(after)) {
                  synced = true;
                  break;
                }
              } catch (_) {}
            }
          }
          if (!synced && repRegex) {
            const curRegs = readCharacterRegexes();
            const baseRegs = curRegs.length ? curRegs : local.regexes || [];
            for (const opt of [{ type: 'character' }, { scope: 'character' }]) {
              try {
                await withTimeout(Promise.resolve(repRegex(mergeRegs(baseRegs), opt)), 4000, '替换局部正则');
                if (verifyRegsSynced(readCharacterRegexes())) break;
              } catch (_) {}
            }
          }
          if (reChanged) summary.push(`同步局部正则 ${reChanged} 条`);
        }
      }

      // 7. 最后同步角色脚本树（写完若宿主当场销毁旧脚本 iframe，新实例启动时通过 pendingFinish 无缝接管收尾）
      const getScripts = api('getScriptTrees');
      const updScripts = api('updateScriptTreesWith');
      const repScripts = api('replaceScriptTrees');
      if ((updScripts || repScripts) && Array.isArray(rel.scripts) && rel.scripts.length) {
        const baseTrees = getScripts ? getScripts({ type: 'character' }) || local.scripts : local.scripts;
        const plan = buildTargetScriptTrees(baseTrees, rel, nonRemotePayloads, ignoredSet, opts);

        if (plan.updatedCnt > 0 || plan.addedNames.length > 0 || opts.forceRewriteScripts) {
          reportProg('正在写入并校验卡内脚本树…');
          const preBits = [];
          if (plan.updatedCnt) preBits.push(`更新 ${plan.updatedCnt} 项脚本`);
          if (plan.addedNames.length) preBits.push(`补装 ${plan.addedNames.length} 项脚本（${plan.addedNames.join('、')}）`);
          shared.pendingFinish = {
            version: rel.version,
            notice: [...summary, ...preBits].filter(Boolean).join('；') || `已同步至最新版本 ${rel.version}`,
            ts: Date.now(),
          };

          let writeOk = false;
          let fallbackUsed = false;

          if (updScripts) {
            await updScripts(() => cloneScriptTrees(plan.nextTrees), { type: 'character' });
            if (getScripts) {
              const afterUpd = getScripts({ type: 'character' }) || [];
              const fails = verifyWrittenScriptTrees(afterUpd, plan.expectedMap);
              writeOk = fails.length === 0;
            } else {
              writeOk = true;
            }
          }

          if (!writeOk && repScripts) {
            fallbackUsed = true;
            await repScripts(cloneScriptTrees(plan.nextTrees), { type: 'character' });
            if (getScripts) {
              const afterRep = getScripts({ type: 'character' }) || [];
              const fails2 = verifyWrittenScriptTrees(afterRep, plan.expectedMap);
              if (fails2.length > 0) {
                throw new Error(`酒馆助手脚本树写后读回校验未通过：${fails2.join('、')}`);
              }
            }
            writeOk = true;
          }

          if (!writeOk) {
            const afterFinal = getScripts ? getScripts({ type: 'character' }) || [] : [];
            const failsFinal = verifyWrittenScriptTrees(afterFinal, plan.expectedMap);
            throw new Error(`脚本树写入未生效（${failsFinal.join('、')}），请检查酒馆助手版本权限。`);
          }

          const bits = preBits.slice();
          if (fallbackUsed) bits.push('启用全量替换写盘兜底');
          if (bits.length) summary.push(bits.join('，'));
        }
      }

      try {
        const saveSet =
          (typeof window !== 'undefined' && window.builtin && window.builtin.saveSettings) ||
          (W.TavernHelper && W.TavernHelper.builtin && W.TavernHelper.builtin.saveSettings);
        if (typeof saveSet === 'function') await withTimeout(Promise.resolve(saveSet()), 5000, '刷盘设置');
      } catch (_) {}

      let workshopHint = '';
      try {
        const getV = api('getVariables');
        const gv = getV ? getV({ type: 'global' }) : null;
        const wk = gv && gv['龙族创意工坊'];
        if (wk && typeof wk === 'object' && Object.keys(wk).length > 0) {
          workshopHint = '检测到已导入创意工坊模组：若涉及覆盖原版条目，刷新后可在「龙族创意工坊 › 我的导入」一键校验重装。';
        }
      } catch (_) {}

      shared.pendingFinish = null;
      shared.res = null;
      shared.at = 0;
      const doneText = summary.length ? summary.join('；') : `已核验对齐至最新版本 ${rel.version}`;
      shared.lastNotice = `${doneText}（如涉及脚本新增或更新，建议刷新一次网页或重进聊天生效）`;
      reportProg('');
      await check(true);
      return {
        ok: true,
        version: rel.version,
        summary: doneText,
        workshopHint,
      };
    } catch (err) {
      shared.pendingFinish = null;
      throw err;
    } finally {
      try {
        if (ownFrameWin && ownFrameWin !== W && typeof ownFrameWin.removeEventListener === 'function') {
          ownFrameWin.removeEventListener('pagehide', onOwnerUnload);
        }
      } catch (_) {}
      shared.pendingFinish = null;
      shared.progressText = '';
      shared.busyAt = 0;
      shared.busyWin = null;
      shared.ownerUnloaded = false;
      W[HOT_BUSY] = false;
      emitChanged();
    }
  }

  async function prefetchMediaOnly() {
    const shared = W[HOT_CACHE_KEY];
    if (W[HOT_BUSY]) return null;
    const res = (shared && shared.res) || (await check(false));
    const om = res && res.清单 && res.清单.openingMedia;
    if (!om || !Array.isArray(om.videos) || !om.videos.length) {
      shared.lastNotice = '暂未获取到远端动态画卷清单，请先点击「检查更新」。';
      emitChanged();
      return null;
    }
    W[HOT_BUSY] = true;
    try {
      const onProg = (t) => {
        shared.progressText = t;
        emitChanged();
      };
      const mediaApi = W.__LZ_OPENING_MEDIA__;
      const mr =
        mediaApi && typeof mediaApi.prefetchAll === 'function'
          ? await mediaApi.prefetchAll(onProg, {
              repo: om.repo,
              ref: om.ref || relRefOf(res),
              prefix: om.prefix || 'opening/videos/',
              cdns: (res.清单 && res.清单.cdns) || (cfg && cfg.cdns),
              videos: om.videos,
            })
          : await prefetchOpeningVideosFallback(W, om, (res.清单 && res.清单.cdns) || (cfg && cfg.cdns), onProg);
      shared.lastNotice = `动态画卷缓存完成：新下载 ${mr.downloaded} 段，本地已有 ${mr.cached} 段${mr.failed.length ? `，未拉取 ${mr.failed.length} 段` : ''}。`;
      return mr;
    } finally {
      shared.progressText = '';
      W[HOT_BUSY] = false;
      emitChanged();
    }
  }

  function relRefOf(res) {
    return (res && res.清单 && res.清单.version) || (cfg && cfg.version) || '1.0.0';
  }

  function isMutedFor(res) {
    if (!res || !res.最新版本) return false;
    // 缺核心脚本或缺主世界书时绝不可静默红点
    if (!res.hasBook || (res.missingCoreScripts && res.missingCoreScripts.length)) return false;
    try {
      const id = charIdentity();
      const v = W.localStorage && W.localStorage.getItem(HOT_MUTE_VER_LS_PREFIX + (id.avatar || id.name));
      return v === res.最新版本;
    } catch (_) {
      return false;
    }
  }

  function toggleMuteRedDot() {
    const res = W[HOT_CACHE_KEY] && W[HOT_CACHE_KEY].res;
    if (!res || !res.最新版本) return;
    try {
      const id = charIdentity();
      const key = HOT_MUTE_VER_LS_PREFIX + (id.avatar || id.name);
      if (W.localStorage.getItem(key) === res.最新版本) W.localStorage.removeItem(key);
      else W.localStorage.setItem(key, res.最新版本);
    } catch (_) {}
    emitChanged();
  }

  function hasUpdate() {
    const res = W[HOT_CACHE_KEY] && W[HOT_CACHE_KEY].res;
    return !!(res && res.红点 && !isMutedFor(res));
  }

  /** 状态栏「设置」页内嵌热更新区块（严格只使用 kit 组件与 lz-* 类名） */
  function renderBarSection(kit) {
    if (!kit || typeof kit.section !== 'function') return null;
    recoverIfStaleBusy();
    const { h, section, between, row, btn, stamp, small, copy, slip, fold } = kit;
    const shared = W[HOT_CACHE_KEY];
    const res = shared && shared.res;
    const busy = !!W[HOT_BUSY];

    if (!res) {
      check(false).catch(() => {});
    }

    const curVer = (res && res.当前版本) || readLocalCardVersion();
    const statusTone = !res
      ? 'slate'
      : res.状态 === '最新'
      ? 'jade'
      : res.状态 === '缺世界书' || res.状态 === '缺脚本' || res.状态 === '有新版'
      ? 'crimson'
      : 'ochre';
    const statusText = !res
      ? `正在核验 v${curVer}…`
      : res.状态 === '最新'
      ? `已是最新 v${res.最新版本}`
      : `${res.状态}${res.最新版本 ? ' · v' + res.最新版本 : ''}`;

    const actions = row(
      btn(busy ? '同步执行中…' : res && res.需更新 ? '一键热更新' : '强制核验同步', async () => {
        if (W[HOT_BUSY]) return;
        try {
          await apply(() => { if (kit.draw) kit.draw(); }, { forceRewriteScripts: !(res && res.需更新) });
        } catch (e) {
          shared.lastNotice = `热更新失败：${(e && e.message) || e}`;
          emitChanged();
        }
        if (kit.draw) kit.draw();
      }, res && res.需更新 ? 'primary' : ''),
      btn('检查更新', async () => {
        if (W[HOT_BUSY]) return;
        shared.lastNotice = '';
        await check(true);
        if (kit.draw) kit.draw();
      }),
      btn('缓存动态画卷', async () => {
        if (W[HOT_BUSY]) return;
        try {
          await prefetchMediaOnly();
        } catch (e) {
          shared.lastNotice = `画卷缓存失败：${(e && e.message) || e}`;
        }
        if (kit.draw) kit.draw();
      }),
      btn('Discord更新页', () => openDiscordUpdatePage())
    );

    const children = [
      between(
        row(
          stamp(statusText, statusTone),
          res && res.totalExpected != null
            ? stamp(`脚本 ${res.readyScripts}/${res.totalExpected}`, res.readyScripts === res.totalExpected ? 'jade' : 'ochre')
            : null,
          stamp(res && res.hasBook ? `世界书·${BOOK_NAME}` : '世界书未装', res && res.hasBook ? 'jade' : 'crimson')
        ),
        actions
      ),
      copy((res && res.说明) || `本地版本 v${curVer} · 正在向更新源查询脚本、正则与主世界书状态…`),
    ];

    if (shared.progressText) {
      children.push(slip('实时进度', '执行中', 'crimson', [copy(shared.progressText)]));
    }
    if (shared.lastNotice) {
      children.push(slip('同步结果', '回执', 'jade', [copy(shared.lastNotice)]));
    }

    if (res && Array.isArray(res.待更项) && res.待更项.length) {
      children.push(
        slip(
          `待同步清单（${res.待更项.length} 项）`,
          res.最新版本 ? `目标 v${res.最新版本}` : '本地修复',
          'crimson',
          res.待更项.map((t) => copy('· ' + t))
        )
      );
    }

    if (res && Array.isArray(res.missingOptionalScripts) && res.missingOptionalScripts.length) {
      children.push(
        row(
          small('不想装某个可选扩展脚本？点击可单独忽略红点：'),
          ...res.missingOptionalScripts.map((nm) =>
            btn(`忽略「${nm}」`, async () => {
              await setOptionalScriptIgnored(nm, true);
              if (kit.draw) kit.draw();
            })
          )
        )
      );
    }

    if (res && Array.isArray(res.ignoredOptionalScripts) && res.ignoredOptionalScripts.length) {
      children.push(
        between(
          small(`已忽略可选脚本：${res.ignoredOptionalScripts.join('、')}`),
          btn('恢复并补装全部可选脚本', async () => {
            if (W[HOT_BUSY]) return;
            try {
              await apply(() => { if (kit.draw) kit.draw(); }, { restoreAllOptional: true });
            } catch (e) {
              shared.lastNotice = `恢复失败：${(e && e.message) || e}`;
              emitChanged();
            }
            if (kit.draw) kit.draw();
          })
        )
      );
    }

    if (res && res.红点 && res.hasBook && !(res.missingCoreScripts && res.missingCoreScripts.length)) {
      children.push(
        between(
          small(isMutedFor(res) ? `已静音 v${res.最新版本} 顶栏红点提醒` : '可临时静音本版本顶栏红点提醒'),
          btn(isMutedFor(res) ? '恢复红点提醒' : '静音本版红点', () => {
            toggleMuteRedDot();
            if (kit.draw) kit.draw();
          })
        )
      );
    }

    if (res && Array.isArray(res.日志) && res.日志.length) {
      children.push(fold(`版本更新公告 · ${res.日志.length} 条`, res.日志.slice(0, 8).map((n) => copy('· ' + n)), 'lz-hot-notes'));
    }

    return h('div', { class: 'lz-hot-wrap' }, section('整卡热更新 · 脚本完整性与世界书同步', `CASSELL OTA · v${curVer}`, 'crimson', ...children));
  }

  function openDiscordUpdatePage() {
    if (!D || !D.body) {
      try { W.open(DISCORD_UPDATE_URL, '_blank', 'noopener,noreferrer'); } catch (_) {}
      return;
    }
    try {
      const a = D.createElement('a');
      a.href = DISCORD_UPDATE_URL;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.style.display = 'none';
      D.body.appendChild(a);
      a.click();
      a.remove();
    } catch (_) {
      try { W.open(DISCORD_UPDATE_URL, '_blank', 'noopener,noreferrer'); } catch (__) {}
    }
  }

  /** 开局页（0 楼封面 cover / 归档秘档卡 done）热更新入口与内联面板（Top Layer + 视口自校准，免疫酒馆主题 transform 飞顶裁切） */
  function openOpeningHotModal() {
    if (!D || !D.body) return;
    const old = D.getElementById('lzo-hot-modal');
    if (old) {
      if (typeof old.__lzClose === 'function') old.__lzClose();
      else old.remove();
    }

    const curTheme =
      (D.querySelector('.lzo-cv, .lzo-done, .lzo-root')?.getAttribute('data-theme')) || 'dark';
    const overlay = D.createElement('div');
    overlay.id = 'lzo-hot-modal';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', '整卡热更新中心');
    overlay.setAttribute('data-theme', curTheme);
    if (typeof overlay.showPopover === 'function') {
      try { overlay.setAttribute('popover', 'manual'); } catch (_) {}
    }
    overlay.style.cssText =
      'position:fixed !important;inset:auto !important;left:0px;top:0px;width:100vw;height:100dvh;max-width:none !important;max-height:none !important;margin:0 !important;border:0 !important;z-index:2147483645 !important;background:rgba(8,10,15,.76);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex !important;flex-direction:column;overflow-y:auto !important;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;box-sizing:border-box;padding:max(12px,calc(env(safe-area-inset-top,0px) + 10px)) 12px max(12px,calc(env(safe-area-inset-bottom,0px) + 10px));';

    const card = D.createElement('div');
    card.style.cssText =
      curTheme === 'light'
        ? 'margin:auto;width:min(540px,100%);max-height:calc(100dvh - 28px);display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;background:#F5F4F2;color:#17181C;border:1px solid rgba(23,24,28,.18);border-top:3px solid #FF5D47;padding:18px 18px 16px;box-shadow:0 24px 64px rgba(0,0,0,.32);font-family:inherit;'
        : 'margin:auto;width:min(540px,100%);max-height:calc(100dvh - 28px);display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;background:#12151C;color:#ECEAE4;border:1px solid rgba(255,255,255,.16);border-top:3px solid #FF5D47;padding:18px 18px 16px;box-shadow:0 28px 72px rgba(0,0,0,.66);font-family:inherit;';

    let offLeft = 0;
    let offTop = 0;
    const syncModalViewport = () => {
      if (!overlay.isConnected) return;
      const vv = W.visualViewport;
      const vw = Math.max(240, Math.round((vv && vv.width) || Number(W.innerWidth) || 360));
      const vh = Math.max(240, Math.round((vv && vv.height) || Number(W.innerHeight) || 640));
      const wantL = Math.round((vv && vv.offsetLeft) || 0);
      const wantT = Math.round((vv && vv.offsetTop) || 0);
      overlay.style.width = vw + 'px';
      overlay.style.height = vh + 'px';
      card.style.maxHeight = Math.max(240, vh - 28) + 'px';
      if (typeof overlay.getBoundingClientRect === 'function') {
        const rect = overlay.getBoundingClientRect();
        if (rect && rect.width > 0 && rect.height > 0) {
          if (Number.isFinite(rect.left) && Math.abs(wantL - rect.left) > 0.5) {
            offLeft += Math.round(wantL - rect.left);
            overlay.style.left = offLeft + 'px';
          }
          if (Number.isFinite(rect.top) && Math.abs(wantT - rect.top) > 0.5) {
            offTop += Math.round(wantT - rect.top);
            overlay.style.top = offTop + 'px';
          }
        } else {
          overlay.style.left = Math.max(0, wantL) + 'px';
          overlay.style.top = Math.max(0, wantT) + 'px';
        }
      }
    };

    let closed = false;
    const watchdogTimer =
      typeof W.setInterval === 'function'
        ? W.setInterval(() => {
            if (closed) return;
            if (W[HOT_BUSY] || (W[HOT_CACHE_KEY] && W[HOT_CACHE_KEY].pendingFinish)) {
              recoverIfStaleBusy();
            }
          }, 1200)
        : 0;
    function closeModal() {
      if (closed) return;
      closed = true;
      if (watchdogTimer && typeof W.clearInterval === 'function') W.clearInterval(watchdogTimer);
      W.removeEventListener('lz-hot-update-changed', renderModalBody);
      W.removeEventListener('resize', syncModalViewport);
      W.removeEventListener('scroll', syncModalViewport, true);
      W.removeEventListener('keydown', onKeyDown);
      if (W.visualViewport) {
        W.visualViewport.removeEventListener('resize', syncModalViewport);
        W.visualViewport.removeEventListener('scroll', syncModalViewport);
      }
      try {
        if (typeof overlay.hidePopover === 'function' && overlay.matches(':popover-open')) {
          overlay.hidePopover();
        }
      } catch (_) {}
      overlay.remove();
    }
    overlay.__lzClose = closeModal;
    const onKeyDown = (ev) => {
      if (ev && ev.key === 'Escape') closeModal();
    };

    function renderModalBody() {
      if (recoverIfStaleBusy()) return;
      const shared = W[HOT_CACHE_KEY];
      const res = shared && shared.res;
      const busy = !!W[HOT_BUSY];
      const curVer = (res && res.当前版本) || readLocalCardVersion();
      card.replaceChildren();

      const topPane = D.createElement('div');
      topPane.style.cssText = 'flex:none;display:flex;flex-direction:column;';

      const head = D.createElement('div');
      head.style.cssText = 'display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:12px;';
      const titleWrap = D.createElement('div');
      titleWrap.style.cssText = 'min-width:0;flex:1;';
      const eyebrow = D.createElement('div');
      eyebrow.style.cssText = 'font-size:10.5px;letter-spacing:.14em;opacity:.65;text-transform:uppercase;';
      eyebrow.textContent = `NORMA OTASYNC · 龙族Prime v${curVer}`;
      const h3 = D.createElement('div');
      h3.style.cssText = 'font-size:16px;font-weight:700;margin-top:3px;line-height:1.3;';
      h3.textContent = '整卡热更新 · 脚本与主世界书中心';
      titleWrap.append(eyebrow, h3);

      const closeBtn = D.createElement('button');
      closeBtn.type = 'button';
      closeBtn.textContent = '× 关闭';
      closeBtn.style.cssText =
        'flex:none;min-height:32px;padding:0 12px;font-size:12.5px;font-weight:600;cursor:pointer;background:transparent;color:inherit;border:1px solid currentColor;opacity:.85;';
      closeBtn.onclick = () => closeModal();
      head.append(titleWrap, closeBtn);
      topPane.appendChild(head);

      const statusBox = D.createElement('div');
      statusBox.style.cssText =
        'padding:10px 12px;margin-bottom:10px;max-height:104px;overflow-y:auto;background:rgba(255,93,71,.09);border-left:3px solid #FF5D47;font-size:12.5px;line-height:1.58;';
      statusBox.textContent = (res && res.说明) || `当前本地版本 v${curVer}，正在向远端镜像核对最新清单…`;
      topPane.appendChild(statusBox);

      if (shared.progressText) {
        const prog = D.createElement('div');
        prog.style.cssText = 'padding:8px 11px;margin-bottom:9px;background:rgba(212,175,55,.15);font-size:12px;line-height:1.5;';
        prog.textContent = shared.progressText;
        topPane.appendChild(prog);
      }
      if (shared.lastNotice) {
        const note = D.createElement('div');
        note.style.cssText = 'padding:8px 11px;margin-bottom:9px;max-height:84px;overflow-y:auto;background:rgba(46,160,110,.16);font-size:12px;line-height:1.5;';
        note.textContent = shared.lastNotice;
        topPane.appendChild(note);
      }

      const btnRow = D.createElement('div');
      btnRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:7px;margin-top:2px;';
      const mkBtn = (label, primary, fn, allowWhenBusy) => {
        const b = D.createElement('button');
        b.type = 'button';
        b.disabled = busy && !allowWhenBusy;
        b.textContent = label;
        b.style.cssText = primary
          ? 'min-height:34px;padding:6px 14px;font-size:12.5px;font-weight:700;cursor:pointer;background:#FF5D47;color:#FFF;border:none;'
          : 'min-height:34px;padding:6px 12px;font-size:12px;cursor:pointer;background:transparent;color:inherit;border:1px solid rgba(150,150,150,.45);';
        b.onclick = fn;
        return b;
      };

      btnRow.append(
        mkBtn(busy ? '正在同步…' : res && res.需更新 ? '立即一键热更新' : '强制全量校验同步', true, async () => {
          try {
            await apply(undefined, { forceRewriteScripts: !(res && res.需更新) });
          } catch (e) {
            shared.lastNotice = `热更新失败：${(e && e.message) || e}`;
            emitChanged();
          }
        }),
        mkBtn('重新检查', false, async () => {
          if (W[HOT_BUSY] && Date.now() - Number(shared.busyAt || 0) >= 12000) {
            W[HOT_BUSY] = false;
            shared.progressText = '';
            shared.busyAt = 0;
          }
          shared.lastNotice = '';
          await check(true);
        }, Date.now() - Number(shared.busyAt || 0) >= 12000),
        mkBtn('预缓存9段动态画卷', false, async () => {
          try {
            await prefetchMediaOnly();
          } catch (e) {
            shared.lastNotice = `画卷缓存失败：${(e && e.message) || e}`;
            emitChanged();
          }
        }),
        mkBtn('Discord更新页', false, () => openDiscordUpdatePage(), true)
      );
      if (res && Array.isArray(res.ignoredOptionalScripts) && res.ignoredOptionalScripts.length) {
        btnRow.append(
          mkBtn('恢复已忽略可选脚本', false, async () => {
            try {
              await apply(undefined, { restoreAllOptional: true });
            } catch (e) {
              shared.lastNotice = `恢复失败：${(e && e.message) || e}`;
              emitChanged();
            }
          })
        );
      }
      topPane.appendChild(btnRow);
      card.appendChild(topPane);

      const hasPending = !!(res && Array.isArray(res.待更项) && res.待更项.length);
      const hasLogs = !!(res && Array.isArray(res.日志) && res.日志.length);
      if (hasPending || hasLogs) {
        const scrollPane = D.createElement('div');
        scrollPane.style.cssText =
          'flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;margin-top:12px;padding-top:10px;border-top:1px solid rgba(150,150,150,.22);';

        if (hasPending) {
          const ul = D.createElement('div');
          ul.style.cssText = 'margin-bottom:10px;font-size:12px;line-height:1.62;opacity:.94;';
          const pt = D.createElement('div');
          pt.style.cssText = 'font-weight:700;margin-bottom:4px;color:#FF6B54;';
          pt.textContent = `待同步清单（${res.待更项.length} 项）`;
          ul.appendChild(pt);
          for (const item of res.待更项) {
            const rowEl = D.createElement('div');
            rowEl.textContent = '• ' + item;
            ul.appendChild(rowEl);
          }
          scrollPane.appendChild(ul);
        }

        if (hasLogs) {
          const logWrap = D.createElement('div');
          logWrap.style.cssText = (hasPending ? 'padding-top:8px;border-top:1px dashed rgba(150,150,150,.22);' : '') + 'font-size:12px;line-height:1.6;opacity:.84;';
          const lt = D.createElement('div');
          lt.style.cssText = 'font-weight:600;margin-bottom:5px;';
          lt.textContent = '最近版本更新记录';
          logWrap.appendChild(lt);
          for (const n of res.日志.slice(0, 5)) {
            const p = D.createElement('div');
            p.style.marginBottom = '5px';
            p.textContent = '· ' + n;
            logWrap.appendChild(p);
          }
          scrollPane.appendChild(logWrap);
        }
        card.appendChild(scrollPane);
      }
    }

    overlay.onclick = (ev) => {
      if (ev.target === overlay) closeModal();
    };
    W.addEventListener('lz-hot-update-changed', renderModalBody);
    W.addEventListener('resize', syncModalViewport);
    W.addEventListener('scroll', syncModalViewport, true);
    W.addEventListener('keydown', onKeyDown);
    if (W.visualViewport) {
      W.visualViewport.addEventListener('resize', syncModalViewport);
      W.visualViewport.addEventListener('scroll', syncModalViewport);
    }
    overlay.appendChild(card);
    D.body.appendChild(overlay);
    try {
      if (typeof overlay.showPopover === 'function' && !overlay.matches(':popover-open')) {
        overlay.showPopover();
      }
    } catch (_) {}
    renderModalBody();
    syncModalViewport();
    if (!W[HOT_CACHE_KEY].res) check(false).catch(() => {});
  }

  function mountOpeningSlot(slotEl, opts = {}) {
    if (!slotEl || !D) return;
    const mode = opts.mode || 'cover';
    const shared = W[HOT_CACHE_KEY];
    if (!shared.res) check(false).catch(() => {});
    const res = shared.res;
    const curVer = (res && res.当前版本) || readLocalCardVersion();
    const alert = hasUpdate();
    slotEl.replaceChildren();

    if (mode === 'done') {
      const bar = D.createElement('div');
      bar.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:6px 0;';
      const badge = D.createElement('span');
      badge.className = 'lzo-stamp ' + (alert ? 'coral' : 'ink');
      badge.textContent = alert ? `${res.状态} · v${res.最新版本 || curVer}` : `龙族Prime v${curVer}`;
      const btn = D.createElement('button');
      btn.type = 'button';
      btn.className = 'lzo-btn lzo-btn-ink';
      btn.style.cssText = 'min-height:26px;padding:0 10px;font-size:11.5px;';
      btn.textContent = alert ? '一键热更新' : '热更新与世界书';
      btn.onclick = () => openOpeningHotModal();
      bar.append(badge, btn);
      slotEl.appendChild(bar);
      return;
    }

    slotEl.style.cssText = 'display:flex;width:100%;min-width:0;';
    const btn = D.createElement('button');
    btn.type = 'button';
    btn.className = 'lzo-cv-util';
    btn.style.width = '100%';
    btn.style.minWidth = '0';
    btn.style.overflow = 'hidden';
    btn.title = (res && res.说明) || '检查脚本、主世界书与动态画卷热更新';
    if (alert) {
      btn.style.borderColor = '#FF5D47';
      btn.style.color = '#FFD6CF';
    }
    const dot = D.createElement('span');
    dot.style.cssText = alert
      ? 'width:7px;height:7px;border-radius:50%;background:#FF5D47;box-shadow:0 0 8px #FF5D47;display:inline-block;flex:none;'
      : 'width:6px;height:6px;border-radius:50%;background:currentColor;opacity:.55;display:inline-block;flex:none;';
    const txt = D.createElement('span');
    txt.style.cssText = 'min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
    txt.textContent = !res
      ? `热更新 v${curVer}`
      : !res.hasBook
      ? '安装主世界书'
      : alert
      ? `${res.状态} v${res.最新版本 || curVer}`
      : `热更新 v${curVer}`;
    btn.append(dot, txt);
    btn.onclick = () => openOpeningHotModal();
    slotEl.appendChild(btn);
  }

  const inst = {
    check,
    apply,
    hasUpdate,
    renderBarSection,
    mountOpeningSlot,
    openOpeningHotModal,
    openDiscordUpdatePage,
    discordUrl: DISCORD_UPDATE_URL,
    prefetchMediaOnly,
    setOptionalScriptIgnored,
    readLocalCardVersion,
    planCardHotUpdate,
    buildStubFromRelease,
    flattenScriptTrees,
  };
  // 若上一轮热更新在写局部正则或脚本树触发宿主重载 iframe 时未能执行收尾，新实例启动时立即自动接管收口并刷新弹窗状态
  recoverIfStaleBusy();

  W[HOT_KEY] = inst;
  return inst;
}

const BAR_CSS = "/* ==========================================================================\n   龙族 · 官网工业制图视觉状态栏样式表\n   微调指南：只需修改下方 #lz-root 变量即可调整高度、背景壁纸清晰度、右侧立绘宽度与毛玻璃透明度。\n   ========================================================================== */\n#lz-root{\n /* 1. 面板尺寸与左右分栏比例（右侧专门留给全身立绘，不挡脸；顶边支持鼠标直接拖拽调高） */\n --lz-panel-max-h: 780px;             /* 展开面板默认上限高度 */\n --lz-panel-min-h: 540px;             /* 空间充足时的保底展开高度 */\n --lz-panel-ratio: 0.90;              /* 展开面板占聊天可视区的比例 */\n --lz-stage-left-w: 55%;              /* 有立绘时左侧信息区宽度（右侧 45% 净空居中展示放大后的全身立绘） */\n --lz-topbar-h: 42px;                 /* 顶部导航条高度 */\n --lz-left-margin: 58px;              /* 左侧竖排标题星轨边栏宽度 */\n --lz-right-margin: 30px;             /* 右侧几何星轨边栏宽度 */\n --lz-dock-h: 72px;                   /* 底部常驻栏标准高度 */\n --lz-dock-slim-h: 32px;              /* 底部常驻栏细条模式高度 */\n\n /* 2. 日间模式（晴昼银白）画布、毛玻璃与制图线框色板 */\n --lz-canvas: #F1F0F0;\n --lz-topbar-bg: rgba(243,242,242,0.93);\n --lz-topbar-line: #121215;\n --lz-side-bg: rgba(241,240,240,0.76);\n --lz-bottom-bg: rgba(234,233,233,0.86);\n --lz-dock-bg: linear-gradient(90deg,#ECEBEB,#F4F3F3 55%,#EAE9E9);\n --lz-dock-top: #121215;\n --lz-dock-bot: #C8C9CE;\n --lz-dock-div: #CCCED2;\n --lz-glass: rgba(250,250,252,0.80);\n --lz-glass-strong: rgba(253,253,254,0.86);\n --lz-slip-bg: rgba(255,255,255,0.78);\n --lz-ctrl-bg: rgba(255,255,255,0.90);\n --lz-stamp-bg: rgba(255,255,255,0.86);\n --lz-track-bg: #D5D7DD;\n --lz-avatar-bg: #FFFFFF;\n --lz-face-bg: #EAE9EC;\n --lz-crest-ring: #D6D7DD;\n --lz-black: #121215;\n --lz-accent-bar: #121215;\n --lz-dark-btn: #121215;\n --lz-dark-btn-fg: #F3F2F2;\n --lz-frame: #1D1E22;\n --lz-line: rgba(20,20,25,0.15);\n --lz-line-mid: rgba(20,20,25,0.26);\n --lz-ink: #111114;\n --lz-ink-2: #383A42;\n --lz-muted: #70737D;\n --lz-tab-idle: #757880;\n --lz-tab-div: #C8C9CE;\n\n /* 3. 活力橘红与言灵绯红点缀色 */\n --lz-orange: #ED6D34;\n --lz-coral: #FF5D47;\n --lz-crimson: #C93B3B;\n --lz-gold: #D48A3B;\n --lz-ochre-fg: #8E5918;\n --lz-jade: #2B8C80;\n --lz-jade-fg: #1C685E;\n --lz-purple-fg: #5D3B8C;\n --lz-slate: #30333C;\n\n /* 4. 背景壁纸与立绘清晰度 */\n --lz-wp-alpha: 0.64;\n --lz-char-alpha: 1;\n --lz-font: 13.5px;\n --lz-serif: \"Noto Serif SC\",\"Source Han Serif SC\",\"Songti SC\",\"SimSun\",serif;\n --lz-sans: \"PingFang SC\",\"Hiragino Sans GB\",\"Microsoft YaHei UI\",\"Segoe UI\",sans-serif;\n --lz-display: \"Didot\",\"Bodoni MT\",\"Georgia\",\"Times New Roman\",serif;\n --lz-script: \"Snell Roundhand\",\"Segoe Script\",\"Lucida Handwriting\",\"Brush Script MT\",\"Georgia\",cursive;\n --lz-time: 0.26s;\n --lz-spring: cubic-bezier(0.22, 1, 0.36, 1);\n\n color-scheme:light;\n display:block;position:relative;isolation:isolate;flex:none;width:100%;min-width:0;max-width:100%;\n color:var(--lz-ink);font:400 var(--lz-font)/1.55 var(--lz-sans);text-align:left;white-space:normal;\n letter-spacing:normal;font-variant-numeric:tabular-nums;overflow:visible\n}\n\n/* ==========================================================================\n   卡塞尔夜间模式（黑曜夜航 · 绯金流光配色：护眼不刺眼，同时让 4K 女角壁纸与立绘通透发光）\n   自定义暗色极性状态栏主题（data-polarity=\"dark\"）自动继承此套夜间底层令牌\n   ========================================================================== */\n:is(#lz-root[data-theme=dark],#lz-root[data-polarity=dark]){\n color-scheme:dark;\n --lz-canvas: #0D1017;\n --lz-topbar-bg: rgba(13,16,24,0.92);\n --lz-topbar-line: rgba(255,107,84,0.34);\n --lz-side-bg: rgba(13,16,23,0.86);\n --lz-bottom-bg: rgba(11,14,21,0.92);\n --lz-dock-bg: linear-gradient(90deg,#0F131C 0%,#151A27 54%,#0F121B 100%);\n --lz-dock-top: rgba(255,107,84,0.42);\n --lz-dock-bot: #222838;\n --lz-dock-div: rgba(255,255,255,0.10);\n --lz-glass: rgba(16,20,30,0.76);\n --lz-glass-strong: rgba(19,24,36,0.84);\n --lz-slip-bg: rgba(25,31,45,0.78);\n --lz-ctrl-bg: rgba(27,33,48,0.92);\n --lz-stamp-bg: rgba(28,35,50,0.88);\n --lz-track-bg: rgba(255,255,255,0.13);\n --lz-avatar-bg: #1A202E;\n --lz-face-bg: #141925;\n --lz-crest-ring: #2B3347;\n --lz-black: #F2F4FA;\n --lz-accent-bar: #E8B15F;\n --lz-dark-btn: #1D2435;\n --lz-dark-btn-fg: #F1F3F9;\n --lz-frame: rgba(255,255,255,0.17);\n --lz-line: rgba(255,255,255,0.09);\n --lz-line-mid: rgba(255,255,255,0.17);\n --lz-ink: #F1F3F9;\n --lz-ink-2: #C3C9D8;\n --lz-muted: #868FA3;\n --lz-tab-idle: #8C95A8;\n --lz-tab-div: rgba(255,255,255,0.12);\n --lz-orange: #F68D52;\n --lz-coral: #FF6B54;\n --lz-crimson: #FF806E;\n --lz-gold: #E8B15F;\n --lz-ochre-fg: #F2C379;\n --lz-jade: #3CC6B2;\n --lz-jade-fg: #66DFCC;\n --lz-purple-fg: #C5A8F8;\n --lz-slate: #90A4CC\n}\n\n/* 高度档位与背景浓淡档位（昼夜双模式自适应毛玻璃浓度） */\n#lz-root[data-height=compact]{--lz-panel-max-h:590px;--lz-panel-ratio:0.78;--lz-panel-min-h:450px}\n#lz-root[data-height=std]{--lz-panel-max-h:680px;--lz-panel-ratio:0.84;--lz-panel-min-h:500px}\n#lz-root[data-height=tall]{--lz-panel-max-h:780px;--lz-panel-ratio:0.90;--lz-panel-min-h:550px}\n#lz-root[data-height=full]{--lz-panel-max-h:940px;--lz-panel-ratio:0.96;--lz-panel-min-h:590px}\n#lz-root[data-bg=vivid]{--lz-wp-alpha:0.66;--lz-char-alpha:1;--lz-glass:rgba(250,250,252,0.78);--lz-glass-strong:rgba(253,253,254,0.85)}\n#lz-root[data-bg=soft]{--lz-wp-alpha:0.42;--lz-char-alpha:0.92;--lz-glass:rgba(250,250,252,0.86);--lz-glass-strong:rgba(253,253,254,0.91)}\n#lz-root[data-bg=minimal]{--lz-wp-alpha:0.18;--lz-char-alpha:0.45;--lz-glass:rgba(251,251,252,0.93);--lz-glass-strong:rgba(253,253,254,0.96)}\n:is(#lz-root[data-theme=dark],#lz-root[data-polarity=dark])[data-bg=vivid]{--lz-wp-alpha:0.62;--lz-char-alpha:1;--lz-glass:rgba(15,19,29,0.74);--lz-glass-strong:rgba(19,24,36,0.82)}\n:is(#lz-root[data-theme=dark],#lz-root[data-polarity=dark])[data-bg=soft]{--lz-wp-alpha:0.40;--lz-char-alpha:0.92;--lz-glass:rgba(15,19,29,0.84);--lz-glass-strong:rgba(19,24,36,0.89)}\n:is(#lz-root[data-theme=dark],#lz-root[data-polarity=dark])[data-bg=minimal]{--lz-wp-alpha:0.18;--lz-char-alpha:0.45;--lz-glass:rgba(14,18,27,0.92);--lz-glass-strong:rgba(18,22,33,0.95)}\n#lz-root[data-peek=true] .lz-body{opacity:.05;pointer-events:none;transition:opacity .25s ease}\n#lz-root[data-peek=true]{--lz-wp-alpha:0.96;--lz-char-alpha:1}\n#lz-root[data-peek=true] .lz-stage-veil{opacity:.12}\n#lz-root[data-font=large]{--lz-font:15px}\n\n#lz-root,#lz-root *{box-sizing:border-box}\n#lz-root *{min-width:0;overflow-wrap:anywhere}\n#lz-root :is(button,input,select){color:inherit;font:inherit;margin:0;text-align:inherit;letter-spacing:inherit;box-shadow:none;min-height:0;max-width:100%;border-radius:0}\n#lz-root button{cursor:pointer;background:none;border:0;padding:0;line-height:1.4;transition:color var(--lz-time),background-color var(--lz-time),border-color var(--lz-time),filter var(--lz-time),transform var(--lz-time)}\n#lz-root button:not(:disabled):active{transform:translateY(.5px)}\n#lz-root :disabled{opacity:.45;cursor:default}\n#lz-root :focus-visible{outline:1.5px solid var(--lz-coral);outline-offset:-1.5px}\n#lz-root [hidden]{display:none!important}\n#lz-root :is(p,h2,h3,h4,dl,dd,dt,ol,ul){padding:0;margin:0;color:inherit}\n#lz-root svg{display:block;flex:none;overflow:visible}\n\n/* 通用辅助排版 */\n#lz-root .lz-ico{width:1.15em;height:1.15em;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}\n#lz-root :is(small,.lz-small){font-size:.86em;color:var(--lz-muted)}\n#lz-root .lz-dim{color:var(--lz-ink-2)}\n#lz-root .lz-crimson{color:var(--lz-crimson)}\n#lz-root .lz-orange{color:var(--lz-orange)}\n#lz-root .lz-jade{color:var(--lz-jade)}\n#lz-root .lz-row,#lz-root .lz-apart,#lz-root .lz-inline{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n#lz-root .lz-inline{display:inline-flex;gap:6px}\n#lz-root .lz-apart{justify-content:space-between}\n#lz-root .lz-grow{flex:1;min-width:0}\n#lz-root .lz-ell{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}\n#lz-root .lz-copy{line-height:1.72;color:var(--lz-ink-2);white-space:pre-line}\n#lz-root .lz-empty{color:var(--lz-muted);font-size:.92em;line-height:1.65;padding:6px 0}\n\n/* 方形头像组件（直接从角色立绘精准裁切最佳头部特写，无需 GitHub 图源） */\n#lz-root .lz-avatar{\n --lz-d:46px;\n position:relative;display:inline-block;flex:none;vertical-align:middle;\n width:var(--lz-d);height:var(--lz-d);\n background:var(--lz-avatar-bg);border:1px solid var(--lz-frame);padding:2px;isolation:isolate;user-select:none\n}\n#lz-root .lz-avatar[data-frame=hero]{border-width:1.5px;border-color:var(--lz-frame);padding:3px;box-shadow:4px 4px 0 #0000001c}\n#lz-root .lz-avatar[data-frame=mini]{padding:1px;border-color:var(--lz-line-mid)}\n#lz-root .lz-face{position:relative;display:block;width:100%;height:100%;overflow:hidden;background:var(--lz-face-bg)}\n#lz-root .lz-face svg,#lz-root .lz-face img{\n position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none;\n object-fit:cover;object-position:center 16%;border:0;margin:0;padding:0;pointer-events:none\n}\n#lz-root .lz-face img{background:var(--lz-face-bg);opacity:0}\n#lz-root .lz-face img[data-ready=true]{opacity:1}\n#lz-root .lz-corners{position:absolute;inset:5px;pointer-events:none;z-index:2}\n#lz-root .lz-corners i{position:absolute;width:9px;height:9px;border-color:var(--lz-coral);border-style:solid;border-width:0}\n#lz-root .lz-corners i:nth-child(1){top:0;left:0;border-top-width:1.5px;border-left-width:1.5px}\n#lz-root .lz-corners i:nth-child(2){top:0;right:0;border-top-width:1.5px;border-right-width:1.5px}\n#lz-root .lz-corners i:nth-child(3){bottom:0;left:0;border-bottom-width:1.5px;border-left-width:1.5px}\n#lz-root .lz-corners i:nth-child(4){bottom:0;right:0;border-bottom-width:1.5px;border-right-width:1.5px}\n#lz-root .lz-avatar[data-hot=true]{border-color:var(--lz-coral);box-shadow:0 0 0 1px var(--lz-coral),0 0 14px #ff5d4744}\n\n/* ==========================================================================\n   底部常驻栏（工业制图风五分区 · 昼夜自适应）\n   ========================================================================== */\n#lz-root .lz-dock{\n position:relative;z-index:3;width:100%;min-height:var(--lz-dock-h);height:var(--lz-dock-h);\n display:grid;\n grid-template-columns:auto minmax(156px,188px) minmax(130px,1fr) auto auto;\n align-items:center;gap:0;padding:0 0 0 14px;\n background:var(--lz-dock-bg);\n border-top:1.5px solid var(--lz-dock-top);border-bottom:1px solid var(--lz-dock-bot);\n box-shadow:0 -6px 24px #00000028;isolation:isolate\n}\n#lz-root .lz-dzone{\n position:relative;display:flex;align-items:center;min-width:0;\n padding:6px 13px;border-left:1px solid var(--lz-dock-div);height:100%\n}\n#lz-root .lz-dzone:first-of-type{padding-left:0;border-left:0}\n#lz-root .lz-z-norma{padding-block:0;padding-right:0;gap:10px}\n\n#lz-root .lz-dhero{display:flex;align-items:center;gap:10px;text-align:left}\n#lz-root .lz-dhero>.lz-avatar{--lz-d:46px}\n#lz-root .lz-did{display:grid;gap:2px;min-width:0}\n#lz-root .lz-did strong{font:700 16.5px/1.18 var(--lz-sans);color:var(--lz-ink);letter-spacing:.02em}\n#lz-root .lz-did-sub{display:flex;align-items:baseline;gap:6px;white-space:nowrap}\n#lz-root .lz-did-sub b{font:700 17.5px/1.05 var(--lz-display);color:var(--lz-crimson)}\n#lz-root .lz-did-sub small{font:600 11.5px/1.2 var(--lz-sans);color:var(--lz-ink-2)}\n\n#lz-root .lz-dmini{display:grid;grid-template-columns:1fr 1fr;gap:7px 14px;width:100%;text-align:left}\n#lz-root .lz-dmini-item{display:grid;gap:3px;min-width:0}\n#lz-root .lz-dmini-top{display:flex;align-items:baseline;justify-content:space-between;gap:4px;font-size:11px;line-height:1.1}\n#lz-root .lz-dmini-top span{color:var(--lz-ink-2);font-weight:600}\n#lz-root .lz-dmini-top b{font:700 12px/1 var(--lz-display);color:var(--lz-ink)}\n#lz-root .lz-dmini-bar{position:relative;height:3.5px;background:var(--lz-track-bg);display:block;overflow:hidden}\n#lz-root .lz-dmini-bar i{position:absolute;left:0;top:0;bottom:0;width:var(--lz-v,0%);background:var(--lz-bar,var(--lz-slate));transition:width .48s var(--lz-spring)}\n\n#lz-root .lz-dscene{display:grid;gap:3px;text-align:left;width:100%;min-width:0}\n#lz-root .lz-dscene small{font:600 11px/1.2 var(--lz-sans);color:var(--lz-muted);letter-spacing:.03em}\n#lz-root .lz-dscene b{font:700 13.5px/1.3 var(--lz-sans);color:var(--lz-ink)}\n\n#lz-root .lz-dwho{display:flex;align-items:center;gap:4px}\n#lz-root .lz-dwho .lz-avatar{--lz-d:34px;border-color:var(--lz-line-mid)}\n#lz-root .lz-dwho-more{display:grid;place-items:center;width:34px;height:34px;background:var(--lz-dark-btn);color:var(--lz-dark-btn-fg);border:1px solid var(--lz-line-mid);font:700 11.5px/1 var(--lz-display)}\n#lz-root .lz-dwho-empty{font:600 11.5px/1.2 var(--lz-sans);color:var(--lz-muted);padding:0 4px;white-space:nowrap}\n\n#lz-root .lz-dnorma{display:flex;align-items:center;gap:10px;height:100%;white-space:nowrap}\n#lz-root .lz-dot{width:7px;height:7px;border-radius:50%;background:var(--lz-jade);flex:none;box-shadow:0 0 0 2px #2b8c8026}\n#lz-root .lz-dot[data-alert=true]{background:var(--lz-coral);box-shadow:0 0 0 3px #ff5d4730;animation:lz-pulse 1.6s ease-in-out infinite alternate}\n@keyframes lz-pulse{from{opacity:.65}to{opacity:1;transform:scale(1.18)}}\n#lz-root .lz-dnorma-btn{display:inline-flex;align-items:center;gap:7px;font:600 12.5px/1.2 var(--lz-sans);color:var(--lz-ink)}\n#lz-root .lz-dnorma-btn[data-alert=true]{color:var(--lz-crimson);font-weight:700}\n#lz-root .lz-toggle{display:grid;place-items:center;width:44px;height:100%;min-height:var(--lz-dock-h);background:var(--lz-dark-btn);color:var(--lz-dark-btn-fg);border-left:1px solid var(--lz-dock-div);flex:none}\n#lz-root .lz-toggle:hover{background:var(--lz-coral);color:#fff}\n#lz-root .lz-toggle svg{width:16px;height:16px;transition:transform .3s var(--lz-spring)}\n#lz-root[data-open=true] .lz-toggle svg{transform:rotate(180deg)}\n\n/* 底栏窄屏（390px）与细条（slim 32px）自适应 */\n#lz-root[data-small=true] .lz-dock{grid-template-columns:minmax(0,1fr) auto;gap:0;padding:0;height:auto;min-height:84px}\n#lz-root[data-small=true] .lz-dzone{border-left:0;padding:6px 10px;height:auto}\n#lz-root[data-small=true] .lz-z-hero{grid-column:1;grid-row:1}\n#lz-root[data-small=true] .lz-z-mini{grid-column:2;grid-row:1;width:154px}\n#lz-root[data-small=true] .lz-dhero>.lz-avatar{--lz-d:38px}\n#lz-root[data-small=true] .lz-did strong{font-size:14.5px}\n#lz-root[data-small=true] .lz-did-sub b{font-size:15px}\n#lz-root[data-small=true] .lz-dmini{gap:4px 8px}\n#lz-root[data-small=true] .lz-dmini-top{font-size:10px}\n#lz-root[data-small=true] .lz-z-scene{grid-column:1;grid-row:2;border-top:1px solid var(--lz-dock-div);padding-block:5px}\n#lz-root[data-small=true] .lz-dscene small{display:none}\n#lz-root[data-small=true] .lz-dscene b{font-size:12px}\n#lz-root[data-small=true] .lz-z-who{display:none}\n#lz-root[data-small=true] .lz-z-norma{grid-column:2;grid-row:2;justify-content:flex-end;border-top:1px solid var(--lz-dock-div);padding:0 0 0 8px}\n#lz-root[data-small=true] .lz-toggle{min-height:34px;height:34px;width:36px}\n\n#lz-root[data-dock=slim] .lz-dock{\n grid-template-columns:auto minmax(80px,1fr) auto auto;grid-template-rows:minmax(0,1fr);\n min-height:var(--lz-dock-slim-h);height:var(--lz-dock-slim-h);padding:0 0 0 10px;gap:0;overflow:hidden\n}\n#lz-root[data-dock=slim] .lz-dock button{line-height:1.1}\n#lz-root[data-dock=slim] .lz-z-mini{display:none}\n#lz-root[data-dock=slim] .lz-z-hero,#lz-root[data-dock=slim] .lz-z-scene,#lz-root[data-dock=slim] .lz-z-who,#lz-root[data-dock=slim] .lz-z-norma{\n grid-row:1;grid-column:auto;border-top:0;padding-block:0;height:100%;max-height:100%\n}\n#lz-root[data-dock=slim] .lz-dzone{padding-inline:8px}\n#lz-root[data-dock=slim] .lz-dzone:first-of-type{padding-left:0}\n#lz-root[data-dock=slim] .lz-z-norma{padding-right:0}\n#lz-root[data-dock=slim] .lz-dhero{gap:6px}\n#lz-root[data-dock=slim] .lz-dhero>.lz-avatar{--lz-d:21px;padding:0}\n#lz-root[data-dock=slim] .lz-did{display:flex;align-items:baseline;gap:6px}\n#lz-root[data-dock=slim] .lz-did strong{font-size:12px}\n#lz-root[data-dock=slim] .lz-did-sub b{font-size:13px}\n#lz-root[data-dock=slim] .lz-did-sub small,#lz-root[data-dock=slim] .lz-dscene small{display:none}\n#lz-root[data-dock=slim] .lz-dscene b{font-size:11.5px}\n#lz-root[data-dock=slim] .lz-dwho .lz-avatar{--lz-d:20px;padding:0}\n#lz-root[data-dock=slim] .lz-dwho .lz-avatar:nth-child(n+3),#lz-root[data-dock=slim] .lz-dwho-more{display:none}\n#lz-root[data-dock=slim] .lz-dnorma-btn{font-size:11px}\n#lz-root[data-dock=slim] .lz-toggle{min-height:0;height:100%;width:32px}\n#lz-root[data-small=true][data-dock=slim] .lz-z-who{display:none}\n#lz-root[data-small=true][data-dock=slim] .lz-dock{grid-template-columns:auto minmax(60px,1fr) auto}\n\n/* ==========================================================================\n   上弹抽屉主舞台（去掉左上角游戏 Logo 栏，顶栏直接排布干净页签 + 4K 单人女角色壁纸 + 右侧无遮挡全身立绘区）\n   ========================================================================== */\n#lz-root .lz-mask{\n position:absolute;inset:auto 0 100%;height:var(--lz-space,0px);\n background:#0b0c1055;visibility:hidden;opacity:0;\n transition:opacity var(--lz-time),visibility var(--lz-time);pointer-events:none\n}\n#lz-root[data-small=true][data-open=true] .lz-mask{visibility:visible;opacity:1;pointer-events:auto}\n\n#lz-root .lz-panel{\n position:absolute;bottom:100%;left:0;right:0;\n height:var(--lz-custom-h, clamp(min(var(--lz-panel-min-h), calc(var(--lz-space, 780px) * 0.94)), calc(var(--lz-space, 780px) * var(--lz-panel-ratio)), min(var(--lz-panel-max-h), calc(var(--lz-space, 780px) - 6px))));\n display:grid;\n grid-template-rows:var(--lz-topbar-h) minmax(0,1fr) 22px;\n grid-template-columns:var(--lz-left-margin) minmax(0,1fr) var(--lz-right-margin);\n background:var(--lz-canvas);color:var(--lz-ink);\n border-top:1.5px solid var(--lz-dock-top);border-left:1px solid var(--lz-frame);border-right:1px solid var(--lz-frame);\n box-shadow:0 -20px 54px #00000050;overflow:hidden;\n transform:translateY(16px);opacity:0;visibility:hidden;\n transition:transform var(--lz-time) var(--lz-spring),opacity var(--lz-time),visibility var(--lz-time)\n}\n#lz-root[data-open=true] .lz-panel{opacity:1;transform:none;visibility:visible}\n#lz-root[data-small=true] .lz-panel{\n grid-template-columns:minmax(0,1fr);\n grid-template-rows:var(--lz-topbar-h) minmax(0,1fr);\n height:calc(var(--lz-space, 660px) * 0.93)\n}\n\n/* 顶边自由拖拽调高条 */\n#lz-root .lz-resizer{position:absolute;top:0;left:0;right:0;height:5px;z-index:12;cursor:ns-resize}\n#lz-root .lz-resizer::after{\n content:\"\";position:absolute;left:50%;top:1px;width:48px;height:2.5px;margin-left:-24px;\n background:var(--lz-coral);opacity:0;transition:opacity .2s\n}\n#lz-root .lz-resizer:hover::after,#lz-root .lz-resizer[data-drag=true]::after{opacity:.9}\n\n/* 顶部导航栏（支持一键昼夜切换、赏图与背景清晰度切换） */\n#lz-root .lz-topbar{\n grid-column:1/-1;grid-row:1;z-index:6;\n display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:stretch;\n background:var(--lz-topbar-bg);backdrop-filter:blur(10px);\n border-bottom:1px solid var(--lz-topbar-line)\n}\n#lz-root .lz-tabs{\n position:relative;display:flex;align-items:center;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;\n -webkit-overflow-scrolling:touch;touch-action:pan-x;cursor:grab;user-select:none;\n padding:0 12px;gap:0\n}\n#lz-root .lz-tabs[data-dragging=true]{cursor:grabbing}\n#lz-root .lz-tabs::-webkit-scrollbar{display:none}\n#lz-root .lz-tab{\n position:relative;flex:none;height:100%;padding:0 14px;\n display:inline-flex;align-items:center;gap:5px;\n font:500 13.5px/1 var(--lz-sans);color:var(--lz-tab-idle);letter-spacing:.05em;white-space:nowrap\n}\n#lz-root .lz-tab+.lz-tab::before{\n content:\"\";position:absolute;left:0;top:14px;bottom:14px;width:1px;background:var(--lz-tab-div);pointer-events:none\n}\n#lz-root .lz-tab:hover{color:var(--lz-ink)}\n#lz-root .lz-tab[aria-selected=true]{color:var(--lz-ink);font-weight:700}\n#lz-root .lz-tab[aria-selected=true]::after{\n content:\"\";position:absolute;left:12px;right:12px;bottom:0;height:2.5px;background:var(--lz-coral)\n}\n#lz-root .lz-tab[data-alert=true]{color:var(--lz-crimson)}\n#lz-root .lz-tab-dot{width:5px;height:5px;background:var(--lz-coral);display:inline-block}\n\n#lz-root .lz-top-actions{display:flex;align-items:stretch}\n#lz-root .lz-bg-toggle{\n padding:0 10px;font:600 11.5px/1 var(--lz-sans);color:var(--lz-ink-2);\n border-left:1px solid var(--lz-tab-div);white-space:nowrap\n}\n#lz-root .lz-bg-toggle:hover,#lz-root .lz-bg-toggle[aria-pressed=true]{color:var(--lz-coral);background:var(--lz-line)}\n#lz-root .lz-close-blk{\n width:42px;display:grid;place-items:center;background:var(--lz-dark-btn);color:var(--lz-dark-btn-fg);border-left:1px solid var(--lz-tab-div)\n}\n#lz-root .lz-close-blk:hover{background:var(--lz-coral);color:#fff}\n\n/* ==========================================================================\n   多层顺滑动态背景舞台（4K 女角色壁纸 + 昼夜定向雾罩 + 右侧放大且水平垂直居中的透明立绘）\n   ========================================================================== */\n#lz-root .lz-stage{\n position:absolute;inset:var(--lz-topbar-h) 0 22px 0;z-index:0;pointer-events:none;overflow:hidden;\n background:\n  radial-gradient(#18181c10 0.85px, transparent 0.85px) 0 0 / 12px 12px,\n  linear-gradient(180deg,#F5F4F4 0%,#EAEAEA 100%)\n}\n:is(#lz-root[data-theme=dark],#lz-root[data-polarity=dark]) .lz-stage{\n background:\n  radial-gradient(#ffffff0d 0.85px, transparent 0.85px) 0 0 / 12px 12px,\n  linear-gradient(180deg,#111521 0%,#0B0E15 100%)\n}\n#lz-root[data-small=true] .lz-stage{bottom:0}\n\n/* 层 1：每页专属 4K 单人女角色壁纸 */\n#lz-root .lz-stage-bg{\n position:absolute;inset:0;background-size:cover;background-position:center 18%;\n opacity:0;transform:scale(1.03);\n transition:opacity .62s var(--lz-spring),transform 1.05s var(--lz-spring)\n}\n#lz-root .lz-stage-bg[data-active=true]{opacity:var(--lz-wp-alpha, 0.64);transform:scale(1)}\n\n/* 定向柔光/夜幕渐变：仅在左侧文字下方打底，右侧 45% 画卷与角色完全通透鲜亮 */\n#lz-root .lz-stage-veil{\n position:absolute;inset:0;transition:opacity .3s ease;\n background:\n  linear-gradient(90deg,rgba(243,242,243,0.78) 0%,rgba(243,242,243,0.48) 46%,rgba(243,242,243,0.06) 76%,rgba(243,242,243,0.14) 100%),\n  linear-gradient(180deg,rgba(243,242,243,0.28) 0%,transparent 22%,transparent 80%,rgba(241,240,240,0.58) 100%)\n}\n:is(#lz-root[data-theme=dark],#lz-root[data-polarity=dark]) .lz-stage-veil{\n background:\n  linear-gradient(90deg,rgba(11,14,21,0.86) 0%,rgba(11,14,21,0.54) 47%,rgba(11,14,21,0.08) 76%,rgba(11,14,21,0.24) 100%),\n  linear-gradient(180deg,rgba(11,14,21,0.34) 0%,transparent 22%,transparent 80%,rgba(11,14,21,0.68) 100%)\n}\n\n/* 层 2：卡塞尔绯红流线丝带与几何星盘 */\n#lz-root .lz-stage-svg{position:absolute;inset:0;width:100%;height:100%;opacity:.75}\n#lz-root .lz-ribbon-path{animation:lz-ribbon-breathe 9s ease-in-out infinite alternate}\n@keyframes lz-ribbon-breathe{from{transform:translateY(-4px)}to{transform:translateY(5px)}}\n#lz-root .lz-generic-crest{opacity:0;transition:opacity .5s ease}\n#lz-root[data-haschar=false] .lz-generic-crest{opacity:.38}\n:is(#lz-root[data-theme=dark],#lz-root[data-polarity=dark]) .lz-generic-crest{stroke:#e8b15f44}\n#lz-root .lz-custom-crest{position:absolute;right:12%;top:50%;width:240px;height:240px;transform:translateY(-50%);opacity:0;pointer-events:none;transition:opacity .45s ease}\n#lz-root[data-haschar=false] .lz-custom-crest:not(:empty){opacity:.42}\n#lz-root .lz-custom-crest svg{width:100%;height:100%}\n\n/* 层 3：立绘后方放大绯红半调残影（同步居中） */\n#lz-root .lz-stage-ghost{\n position:absolute;\n right:calc(var(--lz-right-margin) - (100% - var(--lz-left-margin) - var(--lz-right-margin)) * 0.045);\n top:50%;\n width:calc((100% - var(--lz-left-margin) - var(--lz-right-margin)) * 0.54);\n max-width:560px;height:96%;\n object-fit:contain;object-position:center center;\n opacity:0;transform:translate3d(18px,-50%,0) scale(1.16);\n filter:sepia(0.85) hue-rotate(-32deg) saturate(2.5) contrast(1.15);\n mask-image:radial-gradient(ellipse 70% 70% at 50% 50%,#000 32%,transparent 78%);\n -webkit-mask-image:radial-gradient(ellipse 70% 70% at 50% 50%,#000 32%,transparent 78%);\n transition:opacity .58s var(--lz-spring),transform .68s var(--lz-spring)\n}\n#lz-root .lz-stage-ghost[data-active=true]{opacity:.16;transform:translate3d(0,-50%,0) scale(1.15)}\n\n/* 层 4：右侧全身透明立绘（适度放大并严格在右侧展示区水平+垂直双向居中！） */\n#lz-root .lz-stage-char{\n position:absolute;\n right:calc(var(--lz-right-margin) - (100% - var(--lz-left-margin) - var(--lz-right-margin)) * 0.045);\n top:50%;\n width:calc((100% - var(--lz-left-margin) - var(--lz-right-margin)) * 0.54);\n max-width:550px;height:94%;\n object-fit:contain;object-position:center center;\n opacity:0;transform:translate3d(24px,calc(-50% + 8px),0) scale(1.06);\n filter:drop-shadow(0 12px 26px rgba(14,16,24,0.22));\n mask-image:linear-gradient(180deg,#000 0%,#000 90%,transparent 100%);\n -webkit-mask-image:linear-gradient(180deg,#000 0%,#000 90%,transparent 100%);\n transition:opacity .54s var(--lz-spring),transform .6s var(--lz-spring)\n}\n:is(#lz-root[data-theme=dark],#lz-root[data-polarity=dark]) .lz-stage-char{filter:drop-shadow(0 14px 32px rgba(0,0,0,0.62))}\n#lz-root .lz-stage-char[data-active=true]{\n opacity:var(--lz-char-alpha, 1);\n transform:translate3d(0,-50%,0) scale(1.10);\n animation:lz-char-float 7s ease-in-out infinite alternate\n}\n@keyframes lz-char-float{\n 0%{transform:translate3d(0,-50%,0) scale(1.10)}\n 100%{transform:translate3d(-3px,calc(-50% - 5px),0) scale(1.10)}\n}\n\n/* 层 5：右上斜切编号牌 + 像素点阵 + 竖排台词 */\n#lz-root .lz-stage-badge{\n position:absolute;right:calc(var(--lz-right-margin) + 12px);top:16px;z-index:2;\n display:flex;flex-direction:column;align-items:flex-end;gap:9px\n}\n#lz-root .lz-slash-box{\n position:relative;width:118px;height:36px;background:#12141C;border:1px solid #ffffff1a;\n display:flex;align-items:baseline;justify-content:center;gap:6px;padding:2px 10px 0;\n overflow:hidden;box-shadow:0 6px 18px #00000038\n}\n#lz-root .lz-slash-box::before{\n content:\"\";position:absolute;left:-8px;right:-8px;bottom:8px;height:1px;\n background:linear-gradient(90deg,transparent,#ffffff45,var(--lz-coral));transform:rotate(-11deg)\n}\n#lz-root .lz-slash-main{font:600 26px/1 var(--lz-display);color:var(--lz-coral);letter-spacing:.03em}\n#lz-root .lz-slash-total{font:500 14px/1 var(--lz-display);color:#C2C3CA}\n#lz-root .lz-pixels{display:grid;grid-template-columns:repeat(3,5px);gap:3px}\n#lz-root .lz-pixels i{width:5px;height:5px;background:var(--lz-coral);opacity:.85}\n#lz-root .lz-pixels i:nth-child(2),#lz-root .lz-pixels i:nth-child(4){background:transparent}\n#lz-root .lz-vquote{\n writing-mode:vertical-rl;max-height:165px;\n font:600 11.5px/1.45 var(--lz-serif);letter-spacing:.2em;color:#23252B;\n text-shadow:0 0 8px #ffffffdd,0 0 3px #fff\n}\n:is(#lz-root[data-theme=dark],#lz-root[data-polarity=dark]) .lz-vquote{\n color:#E6E9F4;\n text-shadow:0 1px 10px #000000f0,0 0 4px #000\n}\n\n/* 左右工业制图星轨边栏（夜间模式自动反相为银白细线星轨） */\n#lz-root .lz-side-l,#lz-root .lz-side-r{\n grid-row:2;z-index:2;position:relative;\n display:flex;flex-direction:column;align-items:center;padding:12px 0;\n background:var(--lz-side-bg);user-select:none;overflow:hidden\n}\n#lz-root .lz-side-l{grid-column:1;border-right:1px solid var(--lz-frame)}\n#lz-root .lz-side-r{grid-column:3;border-left:1px solid var(--lz-frame);justify-content:space-between}\n#lz-root .lz-side-l::before,#lz-root .lz-side-r::before{\n content:\"\";position:absolute;inset:0;pointer-events:none;\n background-repeat:no-repeat;background-size:100% auto\n}\n#lz-root .lz-side-l::before{background-image:url(\"https://cdn.jsdelivr.net/gh/1798547983tt/NEW-Dragon-Raja@main/statusbar/ui/side-left.webp\");background-position:left top}\n#lz-root .lz-side-r::before{background-image:url(\"https://cdn.jsdelivr.net/gh/1798547983tt/NEW-Dragon-Raja@main/statusbar/ui/side-right.webp\");background-position:right top}\n\n/* 可视化皮肤管理工作台（切头像同步切对应全身立绘） */\n#lz-root .lz-skin-mgr{display:grid;gap:12px}\n#lz-root .lz-skin-actors{display:flex;align-items:center;gap:7px;overflow-x:auto;padding:2px 1px 6px;scrollbar-width:thin}\n#lz-root .lz-skin-actor{\n display:inline-flex;align-items:center;gap:7px;flex:none;\n padding:4px 10px 4px 5px;background:var(--lz-btn-bg);border:1px solid var(--lz-line-mid);\n color:var(--lz-ink-2);font:600 12px/1.2 var(--lz-sans);transition:border-color .18s,background .18s,color .18s\n}\n#lz-root .lz-skin-actor:hover{border-color:var(--lz-coral);color:var(--lz-ink)}\n#lz-root .lz-skin-actor[aria-pressed=true]{border-color:var(--lz-coral);background:#ff5d471c;color:var(--lz-ink)}\n#lz-root .lz-skin-actor small{font:600 10.5px/1 var(--lz-display);color:var(--lz-muted);padding:2px 5px;background:var(--lz-stamp-bg);border:1px solid var(--lz-line)}\n#lz-root .lz-skin-body{display:grid;grid-template-columns:minmax(0,1fr) 188px;gap:14px;align-items:start}\n#lz-root[data-small=true] .lz-skin-body{grid-template-columns:minmax(0,1fr)}\n#lz-root .lz-skin-main{display:grid;gap:10px;min-width:0}\n#lz-root .lz-skin-toolbar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}\n#lz-root .lz-skin-toolbar select{max-width:220px;padding:5px 9px;font-size:12px}\n#lz-root .lz-skin-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:9px}\n#lz-root .lz-skin-tile{\n position:relative;display:flex;flex-direction:column;align-items:center;gap:5px;\n padding:5px;background:var(--lz-slip-bg);border:1.5px solid var(--lz-line-mid);\n color:var(--lz-ink-2);text-align:center;transition:transform .18s var(--lz-spring),border-color .18s,background .18s\n}\n#lz-root .lz-skin-tile:hover{border-color:var(--lz-coral);transform:translateY(-2px);color:var(--lz-ink)}\n#lz-root .lz-skin-tile[aria-pressed=true]{border-color:var(--lz-coral);background:#ff5d471a;color:var(--lz-ink);box-shadow:0 6px 16px #00000028}\n#lz-root .lz-skin-tile[aria-pressed=true]::after{\n content:\"✦\";position:absolute;top:6px;right:7px;z-index:2;\n width:16px;height:16px;display:grid;place-items:center;\n background:var(--lz-coral);color:#fff;font-size:9.5px;line-height:1\n}\n#lz-root .lz-skin-thumb{position:relative;width:100%;aspect-ratio:1/1;overflow:hidden;background:var(--lz-face-bg);border:1px solid var(--lz-line)}\n#lz-root .lz-skin-thumb img,#lz-root .lz-skin-thumb svg{width:100%;height:100%;object-fit:cover;display:block}\n#lz-root .lz-skin-lbl{width:100%;font:600 11px/1.25 var(--lz-sans);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#lz-root .lz-skin-stage{\n position:relative;display:flex;flex-direction:column;justify-content:space-between;\n min-height:248px;padding:10px;background:var(--lz-slip-bg);\n border:1px solid var(--lz-line-mid);border-top:2.5px solid var(--lz-coral);overflow:hidden\n}\n#lz-root .lz-skin-figure{\n position:relative;height:184px;display:grid;place-items:center;\n background:radial-gradient(circle at 50% 52%,#ff5d4718,transparent 70%)\n}\n#lz-root .lz-skin-figure img{max-width:100%;max-height:180px;width:auto;height:auto;object-fit:contain;filter:drop-shadow(0 8px 18px #00000044)}\n#lz-root .lz-skin-figure svg{width:84px;height:84px;opacity:.75}\n#lz-root .lz-skin-cap{display:flex;align-items:center;gap:8px;padding-top:8px;border-top:1px solid var(--lz-line);min-width:0}\n#lz-root .lz-skin-cap-txt{display:grid;gap:2px;min-width:0}\n#lz-root .lz-skin-cap-txt b{font:700 12.5px/1.2 var(--lz-sans);color:var(--lz-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#lz-root .lz-skin-cap-txt small{font:500 11px/1.2 var(--lz-sans);color:var(--lz-coral);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#lz-root .lz-skin-inline{\n display:flex;align-items:center;gap:8px;overflow-x:auto;\n padding:8px 10px;background:var(--lz-slip-bg);border:1px solid var(--lz-line-mid);border-left:3px solid var(--lz-coral);scrollbar-width:thin\n}\n#lz-root .lz-skin-mini{\n display:flex;flex-direction:column;align-items:center;gap:3px;flex:none;width:58px;\n padding:3px;border:1px solid var(--lz-line-mid);background:var(--lz-btn-bg);color:var(--lz-ink-2)\n}\n#lz-root .lz-skin-mini[aria-pressed=true]{border-color:var(--lz-coral);background:#ff5d4720;color:var(--lz-ink)}\n#lz-root .lz-skin-mini span{width:46px;height:46px;overflow:hidden;display:block;background:var(--lz-face-bg)}\n#lz-root .lz-skin-mini img{width:100%;height:100%;object-fit:cover;display:block}\n#lz-root .lz-skin-mini small{width:100%;font:600 10px/1.15 var(--lz-sans);text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n:is(#lz-root[data-theme=dark],#lz-root[data-polarity=dark]) .lz-side-l::before,:is(#lz-root[data-theme=dark],#lz-root[data-polarity=dark]) .lz-side-r::before{filter:invert(1) opacity(0.30)}\n#lz-root .lz-star4{position:relative;color:var(--lz-ink-2);font-size:13px;line-height:1}\n#lz-root .lz-vtitle{\n position:relative;margin-top:10px;writing-mode:vertical-rl;\n font:300 27px/1.08 \"PingFang SC\",\"Microsoft YaHei UI\",sans-serif;\n color:var(--lz-orange);letter-spacing:.14em\n}\n#lz-root .lz-vring{\n width:26px;height:26px;margin:8px 0;border:1px dashed var(--lz-muted);border-radius:50%;\n position:relative;animation:lz-spin 24s linear infinite\n}\n#lz-root .lz-vring::after{content:\"\";position:absolute;top:-2.5px;left:10px;width:4px;height:4px;border-radius:50%;background:var(--lz-orange)}\n@keyframes lz-spin{to{transform:rotate(360deg)}}\n#lz-root .lz-vsub{position:relative;writing-mode:vertical-rl;font:600 9px/1.2 var(--lz-display);letter-spacing:.22em;color:var(--lz-muted);text-transform:uppercase}\n#lz-root .lz-bottom-bar{\n grid-column:1/-1;grid-row:3;z-index:3;\n border-top:1px solid var(--lz-frame);background:var(--lz-bottom-bg);\n display:flex;align-items:center;justify-content:space-between;padding:0 14px;\n font:600 9.5px/1 var(--lz-display);letter-spacing:.18em;color:var(--lz-muted);user-select:none\n}\n\n#lz-root[data-small=true] .lz-side-l,#lz-root[data-small=true] .lz-side-r,#lz-root[data-small=true] .lz-bottom-bar,#lz-root[data-small=true] .lz-stage-badge,#lz-root[data-small=true] .lz-bg-only{display:none}\n#lz-root[data-small=true] .lz-tabs{\n padding:0 4px;\n mask-image:linear-gradient(90deg,#000 0,#000 calc(100% - 14px),transparent 100%);\n -webkit-mask-image:linear-gradient(90deg,#000 0,#000 calc(100% - 14px),transparent 100%)\n}\n#lz-root[data-small=true] .lz-tab{padding:0 8px;font-size:12.5px;letter-spacing:.01em}\n#lz-root[data-small=true] .lz-tab[aria-selected=true]::after{left:6px;right:6px}\n#lz-root[data-small=true] .lz-bg-toggle{padding:0 7px;font-size:11px}\n#lz-root[data-small=true] .lz-close-blk{width:34px}\n#lz-root .lz-file-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:5px;cursor:pointer;overflow:hidden}\n#lz-root .lz-file-btn>input[type=file]{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:0}\n\n/* 手机端专属立绘舞台：顶部 225px 完全通透无遮挡展示角色立绘，下方信息卡如抽屉般顺滑上滚 */\n#lz-root[data-small=true][data-haschar=true] .lz-stage-veil{\n background:linear-gradient(180deg,rgba(243,242,243,0.06) 0%,rgba(243,242,243,0.12) 34%,rgba(243,242,243,0.82) 54%,rgba(241,240,240,0.95) 100%)\n}\n:is(#lz-root[data-theme=dark],#lz-root[data-polarity=dark])[data-small=true][data-haschar=true] .lz-stage-veil{\n background:linear-gradient(180deg,rgba(11,14,21,0.08) 0%,rgba(11,14,21,0.16) 34%,rgba(11,14,21,0.84) 54%,rgba(11,14,21,0.96) 100%)\n}\n#lz-root[data-small=true] .lz-stage-ghost{\n left:50%;right:auto;top:6px;width:min(94%,340px);height:232px;\n transform:translate3d(-50%,0,0) scale(1.08)\n}\n#lz-root[data-small=true] .lz-stage-ghost[data-active=true]{opacity:.14;transform:translate3d(-50%,0,0) scale(1.08)}\n#lz-root[data-small=true] .lz-stage-char{\n left:50%;right:auto;top:4px;width:min(94%,340px);height:236px;max-width:340px;\n object-fit:contain;object-position:center center;\n transform:translate3d(-50%,8px,0) scale(1.02);\n mask-image:linear-gradient(180deg,#000 0%,#000 84%,transparent 100%);\n -webkit-mask-image:linear-gradient(180deg,#000 0%,#000 84%,transparent 100%)\n}\n#lz-root[data-small=true] .lz-stage-char[data-active=true]{\n opacity:var(--lz-char-alpha, 1);\n transform:translate3d(-50%,0,0) scale(1.05);\n animation:lz-char-float-sm 7s ease-in-out infinite alternate\n}\n@keyframes lz-char-float-sm{\n 0%{transform:translate3d(-50%,0,0) scale(1.05)}\n 100%{transform:translate3d(-50%,-4px,0) scale(1.05)}\n}\n#lz-root[data-small=true] .lz-page{padding:12px 12px 24px;gap:10px}\n#lz-root[data-small=true][data-haschar=true] .lz-page[data-page=\"主角\"],\n#lz-root[data-small=true][data-haschar=true] .lz-page[data-page=\"在场\"]{\n padding-top:212px\n}\n#lz-root[data-small=true][data-haschar=true] .lz-page[data-page=\"主角\"] .lz-college-bar,\n#lz-root[data-small=true][data-haschar=true] .lz-page[data-page=\"在场\"] .lz-college-bar{\n display:none\n}\n#lz-root[data-small=true] .lz-page[data-page=\"在场\"] .lz-masthead{padding-bottom:6px}\n#lz-root[data-small=true] .lz-page[data-page=\"在场\"] .lz-masthead h2{font-size:18px}\n#lz-root[data-small=true] .lz-role-showcase{grid-template-columns:80px minmax(0,1fr);gap:11px;padding:10px 12px}\n#lz-root[data-small=true] .lz-role-showcase>.lz-avatar{--lz-d:80px}\n#lz-root[data-small=true] .lz-sig-head h2{font-size:22px}\n#lz-root[data-small=true] .lz-signature{font-size:22px}\n#lz-root[data-small=true] .lz-specs{gap:6px 10px}\n#lz-root[data-small=true] .lz-deck-stage{padding:11px 12px;gap:10px}\n#lz-root[data-small=true] .lz-deck-card{width:62px;height:88px}\n#lz-root[data-small=true] .lz-deck-strip,#lz-root .lz-deck-strip,#lz-root .lz-skin-actors,#lz-root .lz-skin-inline{touch-action:pan-x;-webkit-overflow-scrolling:touch}\n\n/* 上传角色图片自由框选 1:1 头像范围裁剪台（立绘完整保留全图） */\n#lz-root .lz-cropper{\n display:grid;grid-template-columns:minmax(0,1fr) 156px;gap:12px;align-items:start;\n padding:12px;background:var(--lz-slip-bg);border:1.5px solid var(--lz-coral);\n box-shadow:0 10px 26px #00000036\n}\n#lz-root[data-small=true] .lz-cropper{grid-template-columns:minmax(0,1fr)}\n#lz-root .lz-crop-left{display:grid;gap:8px;justify-items:center}\n#lz-root .lz-crop-arena{\n position:relative;display:flex;align-items:center;justify-content:center;\n width:100%;min-height:180px;padding:8px;\n background:repeating-conic-gradient(#ffffff08 0 25%,transparent 0 50%) 0 0 / 16px 16px,#10131c;\n border:1px solid var(--lz-line-mid);overflow:hidden\n}\n#lz-root .lz-crop-wrap{\n position:relative;display:inline-block;line-height:0;max-width:100%;\n touch-action:none;user-select:none;cursor:crosshair\n}\n#lz-root .lz-crop-wrap>img{\n display:block;max-width:100%;max-height:240px;width:auto;height:auto;pointer-events:none\n}\n#lz-root .lz-crop-box{\n position:absolute;border:1.5px solid var(--lz-coral);\n box-shadow:0 0 0 9999px rgba(7,9,14,0.64);\n cursor:move;touch-action:none\n}\n#lz-root .lz-crop-box::before{\n content:\"\";position:absolute;inset:0;\n border:1px dashed #ffffff44;pointer-events:none\n}\n#lz-root .lz-crop-handle{\n position:absolute;right:-6px;bottom:-6px;width:14px;height:14px;\n background:var(--lz-coral);border:1.5px solid #fff;cursor:nwse-resize;touch-action:none\n}\n#lz-root .lz-crop-zoom{display:flex;align-items:center;gap:8px;width:100%}\n#lz-root .lz-crop-zoom input[type=range]{flex:1;padding:0;border:0;background:transparent;accent-color:var(--lz-coral)}\n#lz-root .lz-crop-side{display:grid;gap:9px;justify-items:center;text-align:center}\n#lz-root .lz-crop-duals{display:flex;gap:10px;align-items:flex-end;justify-content:center;flex-wrap:wrap}\n#lz-root .lz-crop-pv{display:grid;gap:4px;justify-items:center}\n#lz-root .lz-crop-pv canvas{width:76px;height:76px;border:1.5px solid var(--lz-coral);background:var(--lz-face-bg);display:block}\n#lz-root .lz-crop-pv-st{\n width:66px;height:76px;border:1px solid var(--lz-line-mid);background:#12151f;\n display:grid;place-items:center;overflow:hidden;padding:2px\n}\n#lz-root .lz-crop-pv-st img{max-width:100%;max-height:100%;object-fit:contain;display:block}\n\n/* ==========================================================================\n   主内容滚动区：有右侧角色立绘时，顶部核心舞台严格限制在左侧 --lz-stage-left-w (56%)，绝不挡住右侧立绘！\n   ========================================================================== */\n#lz-root .lz-body{\n grid-column:2;grid-row:2;position:relative;z-index:2;\n min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;\n scrollbar-width:thin;scrollbar-color:#9B9DA6 transparent;overflow-anchor:none;\n transition:opacity .25s ease\n}\n#lz-root[data-small=true] .lz-body{grid-column:1;grid-row:2}\n\n#lz-root .lz-page{\n display:flex;flex-direction:column;gap:15px;padding:16px 22px 28px;\n animation:lz-enter .34s var(--lz-spring)\n}\n@keyframes lz-enter{from{opacity:.22;transform:translate3d(-6px,4px,0)}to{opacity:1;transform:none}}\n\n/* 左栏专属净空区容器：保证主角页与在场页首屏右侧立绘 100% 完整露脸露全身 */\n#lz-root .lz-left-stage{\n display:flex;flex-direction:column;gap:13px;\n width:min(100%, var(--lz-stage-left-w));min-width:0\n}\n#lz-root[data-haschar=true]:not([data-small=true]) .lz-left-stage{min-height:548px}\n#lz-root[data-haschar=false] .lz-left-stage{width:min(100%, 78%)}\n#lz-root[data-small=true] .lz-left-stage{width:100%}\n\n/* 卡塞尔世界树校徽水印条 */\n#lz-root .lz-college-bar{\n display:flex;align-items:center;justify-content:flex-start;gap:14px;flex-wrap:wrap;\n padding-right:136px\n}\n#lz-root[data-haschar=true]:not([data-small=true]) .lz-college-bar{width:min(100%, var(--lz-stage-left-w));padding-right:0}\n#lz-root[data-small=true] .lz-college-bar{padding-right:0}\n#lz-root .lz-emblem{display:inline-flex;align-items:center;gap:9px;color:var(--lz-crimson)}\n#lz-root .lz-emblem svg{width:27px;height:27px;flex:none}\n#lz-root .lz-emblem-txt{display:grid;padding-left:9px;border-left:1px solid var(--lz-line-mid);line-height:1.08}\n#lz-root .lz-emblem-txt b{font:700 10.5px/1.1 var(--lz-display);letter-spacing:.12em}\n#lz-root .lz-emblem-txt small{font:600 7.5px/1.2 var(--lz-sans);letter-spacing:.14em;color:var(--lz-muted)}\n\n/* 角色名 + 绯红英文花体签名 + DESCENT/KOTODAMA 规格表 */\n#lz-root .lz-role-showcase{\n display:grid;grid-template-columns:116px minmax(0,1fr);gap:16px;align-items:center;\n padding:12px 15px;background:var(--lz-glass-strong);backdrop-filter:blur(10px);\n border:1px solid var(--lz-line-mid)\n}\n#lz-root .lz-role-showcase>.lz-avatar{--lz-d:116px}\n#lz-root .lz-sig-head{position:relative;display:inline-flex;align-items:baseline;gap:10px;flex-wrap:wrap}\n#lz-root .lz-sig-head h2{font:800 28px/1.12 var(--lz-sans);color:var(--lz-ink);letter-spacing:.05em}\n#lz-root .lz-signature{\n font:italic 400 30px/1 var(--lz-script);color:var(--lz-coral);opacity:.88;\n transform:rotate(-5deg) translateY(-3px);pointer-events:none;user-select:none;white-space:nowrap\n}\n\n#lz-root .lz-specs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 16px;margin-top:6px}\n#lz-root .lz-spec{display:grid;gap:2px}\n#lz-root .lz-spec-en{font:700 8px/1.1 var(--lz-sans);letter-spacing:.15em;color:var(--lz-muted);text-transform:uppercase}\n#lz-root .lz-spec-row{display:flex;align-items:center;gap:6px;font-size:12.5px}\n#lz-root .lz-spec-row em{font-style:normal;font-weight:700;color:var(--lz-crimson);white-space:nowrap}\n#lz-root .lz-spec-line{flex:1;min-width:10px;max-width:30px;height:1px;background:var(--lz-line-mid)}\n#lz-root .lz-spec-x{color:var(--lz-muted);font-size:11px}\n#lz-root .lz-spec-row b{font-weight:700;color:var(--lz-ink)}\n\n/* 战力主读数横幅 */\n#lz-root .lz-power-banner{\n position:relative;display:flex;align-items:center;gap:16px;flex-wrap:wrap;\n padding:12px 16px;background:var(--lz-glass-strong);backdrop-filter:blur(10px);\n border:1px solid var(--lz-line-mid);border-left:4px solid var(--lz-accent-bar);\n box-shadow:0 8px 22px #00000018\n}\n#lz-root .lz-power-num{font:700 44px/0.95 var(--lz-display);color:var(--lz-ink);letter-spacing:-.02em}\n#lz-root .lz-power-div{width:1px;height:38px;background:var(--lz-line-mid);flex:none}\n#lz-root .lz-power-meta{display:grid;gap:3px;flex:1;min-width:160px}\n#lz-root .lz-power-tier{font:700 14.5px/1.28 var(--lz-sans);color:var(--lz-crimson)}\n#lz-root .lz-power-sub{font:500 12px/1.4 var(--lz-sans);color:var(--lz-ink-2)}\n\n/* 四维战术卡尺 */\n#lz-root .lz-gauges4{\n display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 18px;\n padding:12px 15px;background:var(--lz-glass);backdrop-filter:blur(10px);\n border:1px solid var(--lz-line-mid)\n}\n#lz-root .lz-caliper{display:grid;gap:5px;align-content:start}\n#lz-root .lz-caliper-top{display:flex;align-items:baseline;justify-content:space-between;gap:8px}\n#lz-root .lz-caliper-top span{font:600 12.5px/1.2 var(--lz-sans);color:var(--lz-ink-2)}\n#lz-root .lz-caliper-top b{font:700 14px/1.1 var(--lz-display);color:var(--lz-ink)}\n#lz-root .lz-track{position:relative;height:6px;background:var(--lz-track-bg);display:block;width:100%}\n#lz-root .lz-fill{\n position:absolute;left:var(--lz-left,0%);top:0;bottom:0;width:var(--lz-v,0%);\n background:var(--lz-bar,var(--lz-slate));\n transition:width .52s var(--lz-spring),left .52s var(--lz-spring)\n}\n#lz-root .lz-mark{position:absolute;top:-3px;bottom:-3px;left:var(--lz-at,50%);width:2px;background:var(--lz-crimson);z-index:2}\n#lz-root .lz-track[data-tone=slate]{--lz-bar:var(--lz-slate)}\n#lz-root .lz-track[data-tone=ochre]{--lz-bar:var(--lz-gold)}\n#lz-root .lz-track[data-tone=crimson]{--lz-bar:var(--lz-coral)}\n#lz-root .lz-track[data-tone=jade]{--lz-bar:var(--lz-jade)}\n\n/* 双栏言灵/武装高光模块 */\n#lz-root .lz-callouts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}\n#lz-root[data-haschar=true]:not([data-small=true]) .lz-left-stage .lz-callouts{grid-template-columns:minmax(0,1fr);gap:10px}\n#lz-root .lz-callout{\n padding:12px 14px;background:var(--lz-glass-strong);backdrop-filter:blur(10px);\n border:1px solid var(--lz-line-mid);border-left:3.5px solid var(--lz-coral)\n}\n#lz-root .lz-callout[data-accent=ochre]{border-left-color:var(--lz-accent-bar)}\n#lz-root .lz-callout-in{display:flex;align-items:center;justify-content:space-between;gap:10px}\n#lz-root .lz-callout-txt{display:grid;gap:3px;min-width:0;flex:1}\n#lz-root .lz-callout-txt h3{font:700 15px/1.28 var(--lz-sans);color:var(--lz-ink)}\n#lz-root .lz-callout-txt p{font:500 12px/1.4 var(--lz-sans);color:var(--lz-muted)}\n\n/* ==========================================================================\n   在场页精简舞台：固定比例角色竖卡头像条（直接从角色立绘精准裁切半身像，点谁展开谁）\n   ========================================================================== */\n#lz-root .lz-deck-stage{\n display:grid;gap:13px;padding:15px 17px;\n background:var(--lz-glass-strong);backdrop-filter:blur(11px);\n border:1px solid var(--lz-line-mid);border-left:4px solid var(--lz-coral);\n box-shadow:0 10px 28px #00000022\n}\n#lz-root .lz-deck-strip{\n display:flex;align-items:center;gap:10px;overflow-x:auto;padding:6px 4px 4px;scrollbar-width:thin\n}\n#lz-root .lz-deck-card{\n position:relative;width:78px;height:110px;flex:none;overflow:hidden;\n background:#161922;border:1.5px solid #2E3446;\n filter:brightness(0.48) contrast(1.05);\n transition:filter .22s ease,transform .22s var(--lz-spring),border-color .22s,box-shadow .22s\n}\n#lz-root .lz-deck-card:hover{filter:brightness(0.88)}\n#lz-root .lz-deck-card[aria-pressed=true]{\n filter:brightness(1);border-color:var(--lz-coral);\n transform:translateY(-3px) scale(1.05);box-shadow:0 8px 20px #00000045\n}\n#lz-root .lz-deck-card .lz-avatar{\n --lz-d:100%;width:100%;height:100%;border:0;padding:0;background:transparent\n}\n#lz-root .lz-deck-card .lz-face{background:#1B1F2B}\n#lz-root .lz-deck-card .lz-deck-name{\n position:absolute;left:0;right:0;bottom:0;z-index:2;padding:16px 4px 4px;\n background:linear-gradient(transparent,#000000e0);\n color:#fff;font:600 11px/1.2 var(--lz-sans);text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis\n}\n#lz-root .lz-deck-card::after{\n content:\"✦\";position:absolute;left:5px;top:3px;z-index:2;font-size:10px;color:#ffffffcc;pointer-events:none\n}\n#lz-root .lz-affbar{position:relative;height:8px;display:block;width:100%;margin:2px 0}\n#lz-root .lz-affbar::before{content:\"\";position:absolute;left:0;right:0;top:2px;height:4px;background:var(--lz-track-bg)}\n#lz-root .lz-affbar i{position:absolute;left:0;top:2px;height:4px;width:var(--lz-v,0%);background:var(--lz-bar,var(--lz-coral));transition:width .5s var(--lz-spring)}\n#lz-root .lz-affbar em{position:absolute;top:-1px;left:var(--lz-tip,0%);width:2px;height:10px;background:var(--lz-bar,var(--lz-coral));transition:left .5s var(--lz-spring)}\n\n#lz-root .lz-dossier-toggle{\n width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;\n padding:8px 12px;background:var(--lz-dark-btn);color:var(--lz-dark-btn-fg);\n border:1px solid var(--lz-line-mid);font:600 12.5px/1.3 var(--lz-sans);letter-spacing:.04em\n}\n#lz-root .lz-dossier-toggle:hover{background:var(--lz-coral);border-color:var(--lz-coral);color:#fff}\n#lz-root .lz-dossier-toggle svg{width:14px;height:14px;transition:transform var(--lz-time)}\n#lz-root .lz-dossier-toggle[aria-expanded=true] svg{transform:rotate(180deg)}\n\n#lz-root .lz-active-dossier{\n display:grid;gap:13px;padding:16px 18px;\n background:var(--lz-glass-strong);backdrop-filter:blur(12px);\n border:1px solid var(--lz-line-mid);border-top:3px solid var(--lz-coral);\n animation:lz-enter .26s var(--lz-spring)\n}\n\n/* ==========================================================================\n   毛玻璃战术章节模块、印章标签、折叠抽屉与全系统组件（昼夜双模式统一令牌化）\n   ========================================================================== */\n#lz-root .lz-masthead{\n display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap;\n padding-bottom:9px;padding-right:136px;border-bottom:1.5px solid var(--lz-line-mid)\n}\n#lz-root[data-haschar=true]:not([data-small=true]) .lz-masthead{width:min(100%, var(--lz-stage-left-w));padding-right:0}\n#lz-root[data-small=true] .lz-masthead{padding-right:0}\n#lz-root .lz-masthead h2{font:800 21px/1.25 var(--lz-sans);color:var(--lz-ink);letter-spacing:.04em}\n#lz-root .lz-masthead-meta{display:flex;align-items:center;flex-wrap:wrap;font:500 12px/1.4 var(--lz-sans);color:var(--lz-ink-2)}\n#lz-root .lz-masthead-meta>span+span::before{content:\"/\";margin:0 8px;color:var(--lz-coral);font-weight:700}\n\n#lz-root .lz-sec{\n display:flex;flex-direction:column;gap:12px;padding:14px 16px;\n background:var(--lz-glass);backdrop-filter:blur(10px);\n border:1px solid var(--lz-line-mid)\n}\n#lz-root .lz-sec-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-bottom:8px;border-bottom:1px solid var(--lz-line)}\n#lz-root .lz-sec-title{display:flex;align-items:center;gap:8px;padding-left:10px;border-left:3.5px solid var(--lz-coral)}\n#lz-root .lz-sec[data-accent=ochre]>.lz-sec-head .lz-sec-title{border-left-color:var(--lz-gold)}\n#lz-root .lz-sec[data-accent=slate]>.lz-sec-head .lz-sec-title{border-left-color:var(--lz-accent-bar)}\n#lz-root .lz-sec-title h3{font:700 15px/1.25 var(--lz-sans);color:var(--lz-ink)}\n#lz-root .lz-sec-sub{font:500 12px/1.3 var(--lz-sans);color:var(--lz-muted)}\n\n#lz-root .lz-grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px;align-items:start}\n#lz-root .lz-grid3{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,164px),1fr));gap:11px;align-items:start}\n#lz-root .lz-slip{\n display:flex;flex-direction:column;gap:8px;padding:11px 13px;\n background:var(--lz-slip-bg);border:1px solid var(--lz-line);border-left:2.5px solid var(--lz-accent-bar)\n}\n#lz-root .lz-slip[data-accent=crimson]{border-left-color:var(--lz-coral)}\n#lz-root .lz-slip[data-accent=ochre]{border-left-color:var(--lz-gold)}\n#lz-root .lz-slip[data-accent=jade]{border-left-color:var(--lz-jade)}\n#lz-root .lz-slip[data-alert=true]{border-left-color:var(--lz-coral);background:#ff5d4716}\n\n#lz-root .lz-stamp{\n display:inline-flex;align-items:center;justify-content:center;gap:4px;\n font:600 11.5px/1.3 var(--lz-sans);padding:2px 8px;\n border:1px solid var(--lz-line-mid);color:var(--lz-ink-2);background:var(--lz-stamp-bg);white-space:nowrap\n}\n#lz-root .lz-stamp[data-tone=crimson]{border-color:var(--lz-coral);color:var(--lz-crimson);background:#ff5d4718}\n#lz-root .lz-stamp[data-tone=ochre]{border-color:var(--lz-gold);color:var(--lz-ochre-fg);background:#d48a3b1f}\n#lz-root .lz-stamp[data-tone=jade]{border-color:var(--lz-jade);color:var(--lz-jade-fg);background:#2b8c8020}\n#lz-root .lz-stamp[data-tone=ink]{border-color:var(--lz-line-mid);background:var(--lz-dark-btn);color:var(--lz-dark-btn-fg)}\n#lz-root .lz-stamp[data-grade=\"绝\"]{border-color:var(--lz-coral);background:#C93B3B;color:#fff}\n#lz-root .lz-stamp:is([data-grade=\"红\"],[data-grade=\"厄\"],[data-grade=\"王权级\"]){border-color:var(--lz-coral);color:var(--lz-crimson);background:#ff5d471a}\n#lz-root .lz-stamp:is([data-grade=\"金\"],[data-grade=\"黄\"],[data-grade=\"传奇炼金\"]){border-color:var(--lz-gold);color:var(--lz-ochre-fg);background:#d48a3b22}\n#lz-root .lz-stamp:is([data-grade=\"紫\"],[data-grade=\"高阶炼金\"]){border-color:#8E6BC4;color:var(--lz-purple-fg);background:#7855a820}\n\n#lz-root .lz-btn{\n display:inline-flex;align-items:center;justify-content:center;gap:5px;\n padding:4px 11px;min-height:28px;font:600 12px/1.3 var(--lz-sans);\n border:1px solid var(--lz-line-mid);background:var(--lz-ctrl-bg);color:var(--lz-ink-2)\n}\n#lz-root .lz-btn:hover,#lz-root .lz-btn[aria-pressed=true]{border-color:var(--lz-coral);background:var(--lz-coral);color:#fff}\n#lz-root .lz-link-ochre{display:inline-flex;align-items:center;gap:4px;font:700 12.5px/1.3 var(--lz-sans);color:var(--lz-orange);white-space:nowrap}\n#lz-root .lz-link-ochre svg{width:13px;height:13px;transition:transform var(--lz-time)}\n#lz-root .lz-link-ochre[aria-expanded=true] svg{transform:rotate(180deg)}\n#lz-root .lz-square{display:grid;place-items:center;width:28px;height:28px;flex:none;border:1px solid var(--lz-line-mid);background:var(--lz-ctrl-bg);color:var(--lz-ink)}\n#lz-root .lz-square:hover{background:var(--lz-coral);color:#fff;border-color:var(--lz-coral)}\n#lz-root input:not([type=file]),#lz-root select{border:1px solid var(--lz-line-mid);background:var(--lz-ctrl-bg);color:var(--lz-ink);padding:6px 10px;font-size:12.5px;min-width:80px;flex:1}\n#lz-root input[type=file]{font-size:12px;color:var(--lz-muted);flex:1}\n\n#lz-root .lz-kv{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:8px 15px}\n#lz-root .lz-kv>div{display:grid;gap:2px;align-content:start}\n#lz-root .lz-kv dt{font:600 11px/1.3 var(--lz-sans);color:var(--lz-muted)}\n#lz-root .lz-kv dd{font:600 12.8px/1.42 var(--lz-sans);color:var(--lz-ink)}\n#lz-root .lz-rule{padding:8px 0;border-top:1px solid var(--lz-line)}\n\n#lz-root .lz-fold{position:relative}\n#lz-root .lz-fold-btn{\n width:100%;display:flex;align-items:center;gap:8px;padding:8px 2px;\n border-top:1px solid var(--lz-line);font:600 12.5px/1.4 var(--lz-sans);color:var(--lz-ink-2);text-align:left\n}\n#lz-root .lz-fold-btn:hover,#lz-root .lz-fold-btn[aria-expanded=true]{color:var(--lz-coral)}\n#lz-root .lz-fold-btn>.lz-ico{margin-left:auto;transform:rotate(90deg);transition:transform var(--lz-time);color:var(--lz-muted)}\n#lz-root .lz-fold-btn[aria-expanded=true]>.lz-ico{transform:rotate(-90deg);color:var(--lz-coral)}\n#lz-root .lz-fold-box{display:grid;gap:10px;grid-template-columns:minmax(0,1fr);padding:9px 0 5px;animation:lz-enter .22s var(--lz-spring)}\n\n/* 34 档天梯标尺、六维条、契约印格、时间轴、地图与战斗对抗骰 */\n#lz-root .lz-scale{\n margin:12px 2px 4px;display:flex;align-items:flex-end;justify-content:space-between;\n position:relative;height:24px;border-bottom:1px solid var(--lz-frame)\n}\n#lz-root .lz-scale>i{height:8px;width:1px;background:var(--lz-line-mid)}\n#lz-root .lz-scale>i:nth-child(3n+1){height:15px;background:var(--lz-ink-2)}\n#lz-root .lz-scale>b{position:absolute;width:2px;bottom:0;height:23px;left:var(--lz-at);background:var(--lz-coral)}\n#lz-root .lz-scale>b::after{position:absolute;content:\"\";top:-4px;left:-3px;width:8px;height:8px;background:inherit;transform:rotate(45deg)}\n#lz-root .lz-scale>b:first-of-type{height:15px;background:var(--lz-gold)}\n\n#lz-root .lz-axis{display:grid;grid-template-columns:minmax(78px,7em) minmax(60px,1fr) minmax(56px,auto) minmax(58px,auto);gap:12px;align-items:center}\n#lz-root .lz-axis strong{text-align:right;font:700 14px/1.2 var(--lz-display)}\n#lz-root .lz-steps{display:grid;grid-template-columns:repeat(var(--lz-n),minmax(0,1fr));gap:5px}\n#lz-root .lz-steps i{height:9px;background:var(--lz-track-bg);border:1px solid var(--lz-line-mid)}\n#lz-root .lz-steps i[data-filled=true]{background:var(--lz-coral);border-color:var(--lz-coral)}\n\n#lz-root .lz-personrow{display:flex;align-items:center;gap:11px;flex:1;min-width:0}\n#lz-root .lz-personrow>.lz-avatar{--lz-d:42px;flex:none}\n#lz-root .lz-personrow strong{font:700 14.5px/1.25 var(--lz-sans);color:var(--lz-ink)}\n#lz-root .lz-personrow .lz-grow{display:grid;gap:2px;flex:1 1 150px;min-width:0}\n#lz-root .lz-personrow .lz-grow small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}\n#lz-root .lz-personmeta{display:flex;align-items:center;flex-wrap:wrap;justify-content:flex-end;gap:6px;flex:0 1 auto}\n\n#lz-root .lz-time{display:grid;gap:0;position:relative}\n#lz-root .lz-time>div{border-left:1px solid var(--lz-line-mid);margin-left:8px;padding:0 0 4px 16px;position:relative}\n#lz-root .lz-time .lz-fold-btn{position:relative;min-height:36px}\n#lz-root .lz-time .lz-fold-btn::before{position:absolute;left:-20.5px;top:calc(50% - 4px);width:7px;height:7px;content:\"\";background:var(--lz-canvas);border:1.5px solid var(--lz-ink-2);transform:rotate(45deg)}\n#lz-root .lz-time [data-due=true] .lz-fold-btn::before{background:var(--lz-coral);border-color:var(--lz-coral)}\n#lz-root .lz-time [data-due=true] .lz-grow{color:var(--lz-crimson);font-weight:700}\n\n#lz-root .lz-map{\n height:clamp(190px,calc(var(--lz-space,640px)*.35),310px);\n position:relative;background:#E5E6EA;border:1px solid var(--lz-frame);\n overflow:hidden;touch-action:none;cursor:grab;isolation:isolate;user-select:none\n}\n:is(#lz-root[data-theme=dark],#lz-root[data-polarity=dark]) .lz-map{background:#0E1420}\n#lz-root .lz-map:active{cursor:grabbing}\n#lz-root .lz-geo{position:absolute;inset:0;transform-origin:0 0;pointer-events:none}\n#lz-root .lz-geo svg{width:100%;height:100%;overflow:hidden}\n#lz-root .lz-map-btns{display:flex;gap:4px;position:absolute;bottom:9px;right:9px;align-items:center;z-index:6}\n#lz-root .lz-pin{position:absolute;transform:translate(-50%,-50%)!important;display:grid;place-items:center;width:22px;height:22px;z-index:1}\n#lz-root .lz-pin::before{width:7px;height:7px;background:var(--lz-ink);border:1.5px solid var(--lz-canvas);content:\"\";transform:rotate(45deg)}\n#lz-root .lz-pin[data-me=true]::before{background:var(--lz-coral);width:10px;height:10px;box-shadow:0 0 10px #ff5d4788}\n#lz-root .lz-pin[data-me=true]::after{position:absolute;border:1px solid var(--lz-coral);width:16px;height:16px;content:\"\";transform:rotate(45deg);animation:lz-ping 2.5s ease-out infinite}\n#lz-root .lz-pin span{position:absolute;white-space:nowrap;font:600 11px/1.3 var(--lz-sans);top:-18px;padding:1px 6px;background:var(--lz-ctrl-bg);border:1px solid var(--lz-line-mid);color:var(--lz-ink);pointer-events:none}\n#lz-root .lz-pin[data-me=true],#lz-root .lz-pin[aria-pressed=true],#lz-root .lz-pin:hover{z-index:4}\n#lz-root .lz-pin[data-me=true] span,#lz-root .lz-pin[aria-pressed=true] span,#lz-root .lz-pin:hover span{display:block!important;background:var(--lz-coral);border-color:var(--lz-coral);color:#fff}\n#lz-root .lz-flow{animation:lz-flow 9s linear infinite}\n@keyframes lz-flow{to{stroke-dashoffset:-124}}\n@keyframes lz-ping{to{transform:rotate(45deg) scale(2.3);opacity:0}}\n\n#lz-root .lz-pair{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:stretch}\n#lz-root .lz-versus{align-self:center;font:italic 800 24px var(--lz-display);color:var(--lz-coral);padding:0 6px}\n#lz-root .lz-team{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:8px}\n#lz-root .lz-die{font:700 1.45em/1 var(--lz-display);width:2.1em;height:2.1em;display:grid;place-items:center;background:var(--lz-dark-btn);border:1.5px solid var(--lz-coral);color:var(--lz-dark-btn-fg)}\n#lz-root .lz-money{font:700 1.45em/1.15 var(--lz-display);color:var(--lz-ink)}\n#lz-root .lz-threat{color:var(--lz-crimson);font:700 1.5em/1.2 var(--lz-sans)}\n#lz-root .lz-num{font:700 1.45em/1.1 var(--lz-display);color:var(--lz-ink)}\n#lz-root .lz-search{display:flex;gap:8px;flex-wrap:wrap;align-items:center}\n#lz-root .lz-flash{animation:lz-flash .6s ease-out}\n@keyframes lz-flash{from{background-color:#ff5d4728}}\n\n/* 手机窄屏（390px）内部自适应排版 */\n#lz-root[data-small=true] .lz-page{padding:13px 12px 22px;gap:13px}\n#lz-root[data-small=true] .lz-role-showcase{grid-template-columns:92px minmax(0,1fr);gap:12px}\n#lz-root[data-small=true] .lz-role-showcase>.lz-avatar{--lz-d:92px}\n#lz-root[data-small=true] .lz-sig-head h2{font-size:22px}\n#lz-root[data-small=true] .lz-signature{font-size:23px}\n#lz-root[data-small=true] .lz-specs{grid-template-columns:minmax(0,1fr);gap:6px}\n#lz-root[data-small=true] .lz-power-num{font-size:36px}\n#lz-root[data-small=true] .lz-power-div{display:none}\n#lz-root[data-small=true] .lz-gauges4{grid-template-columns:1fr 1fr;gap:10px 12px;padding:11px 12px}\n#lz-root[data-small=true] .lz-callouts,#lz-root[data-small=true] .lz-grid2,#lz-root[data-small=true] .lz-pair{grid-template-columns:minmax(0,1fr)}\n#lz-root[data-small=true] .lz-axis{grid-template-columns:5.4em 1fr auto auto;gap:7px;font-size:.92em}\n#lz-root[data-small=true] .lz-personrow{display:grid;grid-template-columns:40px minmax(0,1fr);gap:6px 10px;align-items:center}\n#lz-root[data-small=true] .lz-personrow>.lz-avatar{--lz-d:40px}\n#lz-root[data-small=true] .lz-personmeta{grid-column:2;justify-content:flex-start;gap:5px}\n\n/* 减弱与关闭动效支持 */\n#lz-root[data-motion=reduced] *,#lz-root[data-motion=reduced] *::after{animation:none!important;transition-duration:.1s!important}\n#lz-root[data-motion=off] *,#lz-root[data-motion=off] *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}\n@media(prefers-reduced-motion:reduce){#lz-root *,#lz-root *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}";
const BAR_CODE = "// 状态栏本体。唯一输入为宿主提供的 stat_data、同层结算前指令与只读目录。\n(() => {\n'use strict';\n\n// 1. 全量 GitHub 托管高清压缩图床（头像 + 多皮肤头像 + 1:1配对透明立绘 + 女角色壁纸，三线路自动回退）\nconst GH_REPO='1798547983tt/NEW-Dragon-Raja';\nconst GH_JSD='https://cdn.jsdelivr.net/gh/'+GH_REPO+'@main/statusbar/';\nconst GH_WSRV='https://wsrv.nl/?url=raw.githubusercontent.com/'+GH_REPO+'/main/statusbar/';\nconst GH_RAW='https://raw.githubusercontent.com/'+GH_REPO+'/main/statusbar/';\nconst ghUrls=rel=>[GH_JSD+rel,GH_WSRV+rel,GH_RAW+rel];\nconst ghUrl=rel=>GH_JSD+rel;\n\nconst WALLPAPER_ITEMS=[\n ['绘梨衣 · 汐月神枢','WP-01'],\n ['绘梨衣 · 汐光绯梦','WP-02'],\n ['绘梨衣 · 月读命','WP-03'],\n ['绘梨衣 · 红白巫女','WP-04'],\n ['夏弥 · 仕兰蝶语','WP-05'],\n ['夏弥 · 溯梦童心','WP-06'],\n ['诺诺 · 哥特彩窗','WP-07'],\n ['诺诺 · 暮夜鸢尾','WP-08'],\n ['樱井小暮 · 彼岸红莲','WP-09'],\n ['酒德麻衣 · 龙刃绯焰','WP-10'],\n ['苏恩曦 · 风雨潮夜','WP-11'],\n ['苏茜 · 剑御凌空','WP-12'],\n ['皇女零 · 圣夜颂歌','WP-13'],\n ['乔薇尼 · 命理变奏','WP-14'],\n ['辉夜姬 · 折扇神乐','WP-15']\n];\nconst FEMALE_WALLPAPERS=WALLPAPER_ITEMS.map(([label,wid])=>[label,ghUrl('wallpapers/'+wid+'.webp'),wid]);\nfunction themeReg(){\n if(window.__LZ_THEMES__)return window.__LZ_THEMES__;\n if(window.LZThemeSandbox?.installThemeRegistry)return window.LZThemeSandbox.installThemeRegistry(window);\n return null\n}\nconst customBarThemes=()=>themeReg()?.listBar?.()||[];\nconst barThemeOf=id=>(id==='dark'||id==='light')?null:(themeReg()?.getBar?.(id)||null);\nconst barPolarityOf=id=>id==='light'?'light':id==='dark'?'dark':(barThemeOf(id)?.polarity||'dark');\nfunction workshopWallpapers(){\n const map=window.__LZ_EXT__?.wallpapers;\n if(!map||typeof map.entries!=='function')return [];\n const out=[];\n for(const [wid,meta] of map.entries())if(meta?.url)out.push([meta.label||wid,wid,meta.url]);\n return out\n}\nfunction allWallpaperItems(){\n return [...WALLPAPER_ITEMS,...workshopWallpapers().map(([label,wid])=>[label,wid])]\n}\nconst wpUrlsOf=val=>{\n if(!val)return [];\n const hit=WALLPAPER_ITEMS.find(([,wid])=>wid===val||val.endsWith('/'+wid+'.webp'));\n if(hit)return ghUrls('wallpapers/'+hit[1]+'.webp');\n const wk=window.__LZ_EXT__?.wallpapers?.get?.(val);\n if(wk?.url)return [wk.url];\n return [val]\n};\n\nconst PAGE_META={\n '主角':{vtitle:'角色档案',en:'ROLE',en2:'INTRODUCTION',wp:'WP-01',fb:'WP-04'},\n '在场':{vtitle:'在场同行',en:'PEERS',en2:'COMPANIONS',wp:'WP-02',fb:'WP-06'},\n '名册':{vtitle:'人物名册',en:'ROSTER',en2:'ARCHIVES',wp:'WP-07',fb:'WP-08'},\n '编年':{vtitle:'时空编年',en:'CHRONO',en2:'WORLDLINE',wp:'WP-03',fb:'WP-14'},\n '行程':{vtitle:'行程舆图',en:'ATLAS',en2:'NAVIGATION',wp:'WP-05',fb:'WP-11'},\n '行囊':{vtitle:'随身行囊',en:'ARSENAL',en2:'TREASURY',wp:'WP-09',fb:'WP-15'},\n '社团':{vtitle:'社团势力',en:'FACTION',en2:'AUTHORITY',wp:'WP-08',fb:'WP-07'},\n '修行':{vtitle:'修行课单',en:'TRAIN',en2:'DISCIPLINE',wp:'WP-10',fb:'WP-12'},\n '命数':{vtitle:'命数气运',en:'DESTINY',en2:'OMENS',wp:'WP-14',fb:'WP-03'},\n '交锋':{vtitle:'实战交锋',en:'COMBAT',en2:'JUDGMENT',wp:'WP-12',fb:'WP-10'},\n '设置':{vtitle:'系统终端',en:'SYSTEM',en2:'NORMA EVA',wp:'WP-13',fb:'WP-02'}\n};\n\n// 2. 45 组角色 · 171 套「1:1 新方形头像 <-> 对应全身立绘」严格一对一配对皮肤目录（全部托管于 GitHub statusbar/）\nconst SKIN_GROUPS={\n '路明非':{sig:'Mingfei',quote:'胜率各半，拼一把',f:false,skins:[['LZ-001','僭命者'],['LZ-002','GGWP'],['LZ-003','命定溯还'],['LZ-004','星月同行'],['LZ-005','星路骑巡'],['LZ-006','星轨裁决'],['LZ-007','月芒星落'],['LZ-008','槎客渡星'],['LZ-009','狂欢夜之舞'],['LZ-010','登格鲁之星'],['LZ-011','血冕残章'],['LZ-012','逆命之握'],['LZ-013','闲暇假日']]},\n '楚子航':{sig:'Zihang',quote:'村雨出鞘，寸步不退',f:false,skins:[['LZ-014','永燃的瞳术师'],['LZ-015','沧浪行'],['LZ-016','炎魔刀舞'],['LZ-017','胧月风华'],['LZ-018','霁春宵'],['LZ-019','静默硝烟']]},\n '恺撒':{sig:'Caesar',quote:'加图索家从不退场',f:false,skins:[['LZ-020','加图索之狮'],['LZ-021','千军领袖'],['LZ-022','天下归心'],['LZ-023','暮色十四行诗'],['LZ-024','潮汐之上'],['LZ-025','破灭幽影']]},\n '诺诺':{sig:'Nono',quote:'撤退路线规划好了，随时出发',f:true,skins:[['LZ-026','因果之槛'],['LZ-027','光幕之间'],['LZ-028','平安颂歌'],['LZ-029','急速狂飙'],['LZ-030','悦动祭典'],['LZ-031','暮夜鸢尾'],['LZ-032','林萦静沐'],['LZ-033','桥都漫颂'],['LZ-034','红饴点岁'],['LZ-035','跑车与小巫女'],['LZ-036','逆位魔术师']]},\n '上杉绘梨衣':{sig:'Erii',quote:'SAKURA …最好了',f:true,skins:[['LZ-037','天命神裁'],['LZ-038','星夜未眠'],['LZ-039','星月魔女'],['LZ-040','月梦绘旅'],['LZ-041','朝露晴空'],['LZ-042','极道公主'],['LZ-043','汐光绯梦'],['LZ-044','汐月神枢'],['LZ-045','浮声未歇'],['LZ-046','稚心贺岁'],['LZ-047','绛河垂月']]},\n '夏弥':{sig:'Xiami',quote:'师兄，报销单签我名字啦',f:true,skins:[['LZ-048','风暴诗篇'],['LZ-049','中庭之蛇'],['LZ-050','仕兰蝶语'],['LZ-051','晨风哨响'],['LZ-052','溯梦童心'],['LZ-053','灯火明'],['LZ-054','醉花阴']]},\n '耶梦加得':{sig:'Jormungandr',quote:'大地与山之王座苏醒',f:true,skins:[['LZ-055','山岳天衣'],['LZ-056','寻念千山'],['LZ-057','尘海之憩'],['LZ-058','山峦吟梦']]},\n '零':{sig:'Zero',quote:'镜瞳演算完毕，指令确认',f:true,skins:[['LZ-059','极地鲸歌'],['LZ-060','圣夜颂歌'],['LZ-061','奇梦悠游'],['LZ-062','极夜绮梦'],['LZ-063','永夜终舞'],['LZ-064','沉思之歌'],['LZ-065','赛场巡疆'],['LZ-066','雪浪浮光'],['LZ-067','霜风挽歌']]},\n '苏恩曦':{sig:'Enxi',quote:'账单算清了，薯片管够',f:true,skins:[['LZ-068','墨弈星衡'],['LZ-069','披萨薯片猫'],['LZ-070','爱情导演'],['LZ-071','薯片霸权'],['LZ-072','酩酊秋日'],['LZ-073','金权天弈'],['LZ-074','风雨潮之夜']]},\n '酒德麻衣':{sig:'Mai',quote:'冥照潜行，刀锋已至',f:true,skins:[['LZ-075','灼秋之刃'],['LZ-076','夜宴华冕'],['LZ-077','夜雨幻梦'],['LZ-078','影妆暗蚀'],['LZ-079','晴礁鹭影'],['LZ-080','陇夜刀鸣'],['LZ-081','龙骸狂刃']]},\n '酒德亚纪':{sig:'Aki',quote:'水下声呐一切正常',f:true,skins:[['LZ-082','暖风煦日'],['LZ-083','标准立绘']]},\n '苏茜':{sig:'Susie',quote:'狮心会副会长，随时待命',f:true,skins:[['LZ-084','裁律影舞'],['LZ-085','凛锋'],['LZ-086','暗夜蔷薇'],['LZ-087','青鸢逐风']]},\n '矢吹樱':{sig:'Sakura',quote:'风起樱舞，谨候家主钧令',f:true,skins:[['LZ-088','风起樱舞时'],['LZ-089','暗羽夜狩'],['LZ-090','标准立绘'],['LZ-091','百貌千颜']]},\n '樱井小暮':{sig:'Kogure',quote:'极乐馆的夜樱开了',f:true,skins:[['LZ-092','彼岸红莲'],['LZ-093','奢艳瑰情'],['LZ-094','春樱浮梦'],['LZ-095','暮尽红莲']]},\n '樱井七海':{sig:'Nanami',quote:'蛇岐八家内务核准',f:true,skins:[['LZ-096','千鹤守'],['LZ-097','标准立绘']]},\n '乔薇尼':{sig:'Giovanna',quote:'星轨与命理正在交汇',f:true,skins:[['LZ-098','命理变奏'],['LZ-099','衔尾之问']]},\n '诺玛':{sig:'Norma',quote:'卡塞尔中央主机在线',f:true,skins:[['LZ-100','极寒协议'],['LZ-101','虚数天使'],['LZ-102','重启的蒙娜丽莎']]},\n '诺玛EVA':{sig:'EVA',quote:'深层记忆协议已激活',f:true,skins:[['LZ-103','灵响迷域'],['LZ-104','春幕灯语'],['LZ-105','滢音絮语'],['LZ-106','绿野晨露']]},\n '辉夜姬':{sig:'Kaguya',quote:'高天原主控镜像就绪',f:true,skins:[['LZ-107','默认图鉴']]},\n '源稚生':{sig:'Chisei',quote:'正义或许迟到，但绝不缺席',f:false,skins:[['LZ-108','鹤唳御祓'],['LZ-109','千魂夜狩'],['LZ-110','日升出曦'],['LZ-111','朱阁鬼切'],['LZ-112','樱龙显世'],['LZ-113','焰明共此时']]},\n '源稚女':{sig:'Chime',quote:'哥哥，梦该醒了',f:false,skins:[['LZ-114','胧月魂舞'],['LZ-115','渺念幽乡'],['LZ-116','素盏鸣尊'],['LZ-117','鹤鉴出云']]},\n '风间琉璃':{sig:'Ruri',quote:'浮生若梦，极乐开演',f:false,skins:[['LZ-118','极乐之舞'],['LZ-119','临溪花事晚'],['LZ-120','戏梦浮生'],['LZ-121','枫霰流火']]},\n '上杉越':{sig:'Koshi',quote:'拉面出锅前先把杂鱼清了',f:false,skins:[['LZ-122','默誓聆音'],['LZ-123','影皇'],['LZ-124','黑日之影']]},\n '昂热':{sig:'Angers',quote:'凡王之血，必以剑终',f:false,skins:[['LZ-125','风雨悼亡者'],['LZ-126','弑龙者']]},\n '芬格尔':{sig:'Finger',quote:'守夜人论坛头条预定',f:false,skins:[['LZ-127','食戟饕餮'],['LZ-128','拂晓游侠'],['LZ-129','狗仔上线']]},\n '守夜人':{sig:'Watchman',quote:'钟楼的酒还没醒完',f:false,skins:[['LZ-130','最高管理员']]},\n '帕西':{sig:'Parsi',quote:'加图索家族秘密执行官',f:false,skins:[['LZ-131','笼囚之鸟'],['LZ-132','旧梦故影']]},\n '古德里安':{sig:'Guderian',quote:'欢迎来到卡塞尔学院',f:false,skins:[['LZ-133','标准立绘']]},\n '曼施坦因':{sig:'Manstein',quote:'风纪委员会正在核查账单',f:false,skins:[['LZ-134','标准立绘']]},\n '施耐德':{sig:'Schneider',quote:'执行部不接受失败报告',f:false,skins:[['LZ-135','标准立绘']]},\n '曼斯':{sig:'Manse',quote:'摩尼亚赫号全速前进',f:false,skins:[['LZ-136','标准立绘']]},\n '富山雅史':{sig:'Toyama',quote:'心理辅导室随时敞开',f:false,skins:[['LZ-137','标准立绘']]},\n '叶胜':{sig:'Yesheng',quote:'青铜城潜航准备完毕',f:false,skins:[['LZ-138','标准立绘']]},\n '楚天骄':{sig:'Tianjiao',quote:'时间零领域展开',f:false,skins:[['LZ-139','无间行者'],['LZ-140','御神裁官'],['LZ-141','解构协议']]},\n '赫尔佐格':{sig:'Osho',quote:'梆声响起之时',f:false,skins:[['LZ-142','幕后之人']]},\n '路鸣泽':{sig:'Mingze',quote:'哥哥，要交换吗',f:false,skins:[['LZ-143','王之权座'],['LZ-144','以西结书'],['LZ-145','创世记'],['LZ-146','愚戏之冕'],['LZ-147','愚戏天使'],['LZ-148','极昼启明'],['LZ-149','灵筵仙厨'],['LZ-150','行政总厨']]},\n '诺顿':{sig:'Norton',quote:'凡王之血，必以剑终',f:false,skins:[['LZ-151','澜渊祭火'],['LZ-152','上玉山'],['LZ-153','九铸龙章']]},\n '康斯坦丁':{sig:'Constantine',quote:'哥哥，火要燃起来了',f:false,skins:[['LZ-154','春山一梦'],['LZ-155','所罗门易砂'],['LZ-156','揽明月'],['LZ-157','澄风秋日']]},\n '芬里厄':{sig:'Fenrir',quote:'姐姐，薯片吃光啦',f:false,skins:[['LZ-158','撼地者'],['LZ-159','千佛守御'],['LZ-160','开山宗师']]},\n '塞尔玛':{sig:'Selma',quote:'外勤支援就位',f:true,skins:[['LZ-161','标准立绘']]},\n '万博倩':{sig:'Wan',quote:'铜柱铭文解析中',f:true,skins:[['LZ-162','标准立绘']]},\n '奇兰':{sig:'Qilan',quote:'新生联谊会集结',f:false,skins:[['LZ-163','标准立绘']]},\n '雷蒙德':{sig:'Raymond',quote:'声呐频率锁定',f:false,skins:[['LZ-164','标准立绘']]},\n '高幂':{sig:'Gaomi',quote:'外勤侦察汇报',f:false,skins:[['LZ-165','标准立绘']]}\n};\n\nconst CHAR_GROUP_ALIAS={\n '绘梨衣':'上杉绘梨衣','陈墨瞳':'诺诺','恺撒·加图索':'恺撒','凯撒':'恺撒',\n '耶梦加德':'耶梦加得','雷娜塔':'零','蕾娜塔':'零','麻衣':'酒德麻衣','亚纪':'酒德亚纪','樱':'矢吹樱',\n '诺玛·劳恩斯':'诺玛','诺玛 EVA':'诺玛EVA','EVA':'诺玛EVA','Eva':'诺玛EVA',\n '希尔伯特·让·昂热':'昂热','芬格尔·冯·弗林斯':'芬格尔',\n '弗拉梅尔':'守夜人','尼古拉斯·弗拉梅尔':'守夜人','副校长':'守夜人',\n '曼因':'曼施坦因','卡尔·德·曼施坦因':'曼施坦因','冯·施耐德':'施耐德','曼斯·龙德施泰特':'曼斯',\n '帕西·加图索':'帕西','王将':'赫尔佐格','零号':'路鸣泽'\n};\nconst GROUP_MEMBERS={};\nfor(const g of Object.keys(SKIN_GROUPS))GROUP_MEMBERS[g]=new Set([g]);\nfor(const [al,g] of Object.entries(CHAR_GROUP_ALIAS))if(GROUP_MEMBERS[g])GROUP_MEMBERS[g].add(al);\n\n// 龙卡无独立立绘但有专属方形头像的原著角色与性转预设（同样已压缩上传至 GitHub statusbar/avatars/defaults/）\nconst DEFAULT_ONLY_AVATARS={\n '苏晓樯':'avatars/defaults/D32.webp','苏小樯':'avatars/defaults/D32.webp','苏晓嫱':'avatars/defaults/D32.webp','小天女':'avatars/defaults/D32.webp',\n '陈雯雯':'avatars/defaults/D44.webp','文学社社长':'avatars/defaults/D44.webp',\n '柳淼淼':'avatars/defaults/D20.webp',\n '伊丽莎白·洛朗':'avatars/defaults/D05.webp','伊丽莎白':'avatars/defaults/D05.webp',\n '凯莎':'avatars/defaults/D49.webp','楚紫涵':'avatars/defaults/D50.webp','路明妃':'avatars/defaults/D51.webp','路茗子':'avatars/defaults/D52.webp'\n};\n\nconst SKIN_BY_ID=new Map();\nconst SKIN_LIST=[];\nfor(const [ch,info] of Object.entries(SKIN_GROUPS)){\n for(let i=0;i<info.skins.length;i++){\n  const [id,skin]=info.skins[i];\n  const f=info.f;\n  const item={id,char:ch,skin,label:ch+' · '+skin,isDefault:i===0,sig:info.sig,quote:info.quote,f,\n   avatarRel:'avatars/skins/'+id+'.webp',standeeRel:'standees/'+id+'.webp'};\n  SKIN_BY_ID.set(id,item);\n  SKIN_LIST.push(item);\n }\n}\nconst STANDEE_PRESETS=SKIN_LIST.map(s=>[s.label,s.id]);\n\nconst TAB_ALIAS={'人物志':'名册','原作':'编年','地图':'行程','组织':'社团','训练':'修行','气运':'命数','战斗':'交锋'};\nconst training=['体能开发','实战技艺','常备构筑','机动训练','炼金造诣','战术素养'];\nconst icons={\n up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',next:'M9 5l7 7-7 7',close:'M6 6l12 12M18 6 6 18',\n target:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 2v4m0 12v4M2 12h4m12 0h4',\n map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17M15 5v17',\n plus:'M5 12h14M12 5v14',minus:'M5 12h14'\n};\nconst entries=x=>Object.entries(x||{}),vals=x=>Object.values(x||{}),keys=x=>Object.keys(x||{}),num=n=>Number(n)||0,clip=(x,a=0,b=100)=>Math.min(b,Math.max(a,num(x))),pad=x=>String(x).padStart(2,'0');\nconst fmt=n=>n==null?'—':Number(n).toLocaleString('en-US',{maximumFractionDigits:0}),round=n=>Math.round(num(n)*100)/100;\nconst pct=n=>n==null?'未测':round(n)+'%',yn=b=>b?'是':'否',list=x=>Array.isArray(x)?x.join('、'):String(x??''),sign=n=>n>0?'+'+n:String(n??'—');\nconst short=n=>n>=1e8?round(n/1e8)+'亿':n>=1e6?round(n/1e4)+'万':fmt(n);\nconst svgNS='http://www.w3.org/2000/svg';\n\nlet root,panel,topbar,tabs,themeToggleBtn,bgToggleBtn,peekBtn,sideL,sideR,bottomBar,stage,bgSlots,charSlots,ghostSlots,customCrestBox,badgeMain,badgeTotal,badgeQuote,body,dock,resizer;\nlet host,observer,dispose,ac,geoCleanup,seq=0,folder=0,prevPower=0,testMode=false;\nlet bgIdx=0,charIdx=0,bgReqId=0,charReqId=0,lastBgUrl='',lastCharUrl='';\nlet ui,st,records,people,hero,canon,exts,view,conceal=[],styleKey='lz-dragon-raja-hud-v5',prefs;\n\nconst replaceConcealToken=(str,tok,safe)=>{\n if(!tok||!str.includes(tok))return str;\n if(tok==='诺顿')return str.replace(/诺顿(?!馆)/gu,()=>safe);\n if(tok==='赫尔佐格')return str.replace(/(老?)赫尔佐格(博士)?/gu,(m,pre,suf)=>pre||(safe==='邦达列夫'&&suf)?m:safe+(suf||''));\n return str.replaceAll(tok,()=>safe)\n};\nconst visibleText=x=>{\n let s=String(x??'');\n for(const [token,safe] of conceal)if(token)s=replaceConcealToken(s,token,safe);\n return s\n};\nfunction append(el,...kids){\n for(const v of kids.flat(Infinity))if(v!=null&&v!==false)el.append(v instanceof Node?v:document.createTextNode(visibleText(v)));\n return el\n}\nfunction make(tag,props,kids,svg=false){\n const el=svg?document.createElementNS(svgNS,tag):document.createElement(tag);\n for(const [k,v] of entries(props)){\n  if(v==null||(k==='class'&&v===''))continue;\n  if(k==='text')el.textContent=visibleText(v);\n  else if(k==='style')for(const [field,val] of entries(v))el.style.setProperty(field.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),val);\n  else if(k.startsWith('on')&&typeof v==='function')el.addEventListener(k.slice(2),v);\n  else if(k==='hidden'||k==='disabled'||k==='checked'||k==='selected')el[k]=!!v;\n  else el.setAttribute(k,['title','aria-label','alt'].includes(k)?visibleText(v):v)\n }\n return append(el,kids)\n}\nconst h=(tag,p,...kids)=>make(tag,p,kids),sv=(tag,p,...kids)=>make(tag,p,kids,true);\nconst box=(cl,...v)=>h('div',{class:'lz-'+cl},...v),sp=(cl,...v)=>h('span',{class:'lz-'+cl},...v),b=(...v)=>h('b',{},...v),small=(...v)=>h('small',{},...v),heading=(...v)=>h('h4',{},...v);\nconst row=(...v)=>box('row',...v),between=(...v)=>box('apart',...v),empty=t=>box('empty',t),copy=t=>box('copy',t);\nconst ico=n=>sv('svg',{class:'lz-ico',viewBox:'0 0 24 24','aria-hidden':'true'},sv('path',{d:icons[n]||icons.next}));\nconst stamp=(t,tone='')=>t?h('span',{class:'lz-stamp',...(tone?{'data-tone':tone}:{})},t):null;\nconst tags=(arr,tone='')=>(arr||[]).filter(Boolean).map(t=>stamp(t,tone));\nconst btn=(t,fn,cl='btn',attrs={})=>h('button',{type:'button',class:'lz-'+cl,onclick:fn,...attrs},t);\nconst ib=(n,label,fn)=>btn(ico(n),fn,'square',{'aria-label':label,title:label});\nconst kv=o=>h('dl',{class:'lz-kv'},entries(o).filter(([,v])=>v!=null&&v!=='').map(([l,v])=>h('div',{},h('dt',{},l),h('dd',{},typeof v==='boolean'?yn(v):Array.isArray(v)?list(v):v))));\nconst lines=(o,fn,fallback='暂无记录')=>keys(o).length?entries(o).map(([n,v],i)=>fn(n,v,i)):empty(fallback);\nconst slip=(accent,...v)=>h('article',{class:'lz-slip',...(accent?{'data-accent':accent}:{})},...v);\n\nfunction cassellEmblem(){\n return h('div',{class:'lz-emblem','aria-hidden':'true'},\n  sv('svg',{viewBox:'0 0 36 36',fill:'none',stroke:'currentColor','stroke-width':1.35},\n   sv('circle',{cx:18,cy:18,r:16}),\n   sv('circle',{cx:18,cy:18,r:13,'stroke-dasharray':'2.5 2'}),\n   sv('path',{d:'M18 6v24M18 14c-4-4-8-3-9 1 3 0 6 1 9 4m0-5c4-4 8-3 9 1-3 0-6 1-9 4M13 28c2-2 3-4 5-4s3 2 5 4'})\n  ),\n  h('div',{class:'lz-emblem-txt'},b('CASSELL COLLEGE'),small('DRAGON SLAYING SPECIALTY'))\n )\n}\nfunction masthead(title,...meta){\n const items=meta.flat().filter(Boolean);\n return h('div',{style:{display:'grid',gap:'7px'}},\n  box('college-bar',cassellEmblem(),small('ARCHIVE // NORMA.EVA.MAINFRAME')),\n  h('header',{class:'lz-masthead'},h('h2',{},title),items.length?h('div',{class:'lz-masthead-meta'},items.map(x=>x instanceof Node?h('span',{},x):h('span',{},String(x)))):null)\n )\n}\nfunction section(title,sub='',accent='crimson',...v){\n return h('section',{class:'lz-sec','data-accent':accent},\n  box('sec-head',box('sec-title',h('h3',{},title)),sub?sp('sec-sub',sub):null),\n  ...v)\n}\nfunction fold(label,contents,key=''){\n const id='lz-detail-'+(++seq),slot=ui.tab+'-'+(key||(++folder)),on=ui.expanded.has(slot);\n const target=h('div',{id,class:'lz-fold-box',hidden:!on},contents);\n const control=btn([label,ico('next')],()=>{\n  const isOpen=target.hidden;\n  target.hidden=!isOpen;control.setAttribute('aria-expanded',String(isOpen));\n  if(isOpen)ui.expanded.add(slot);else ui.expanded.delete(slot)\n },'fold-btn',{'aria-expanded':String(on),'aria-controls':id});\n return box('fold',control,target)\n}\nfunction caliperTrack(n,tone='slate',marker=null,from=0){\n const lo=clip(Math.min(n,from)),v=clip(Math.max(n,from))-lo;\n return h('span',{class:'lz-track','data-tone':tone,'aria-hidden':'true'},\n  h('i',{class:'lz-fill',style:{'--lz-left':lo+'%','--lz-v':v+'%'}}),\n  marker==null?null:h('em',{class:'lz-mark',style:{'--lz-at':clip(marker)+'%'}}))\n}\nfunction caliper(label,n,tone='slate',note=Math.round(num(n))+'%',marker=null,range=0,tip=''){\n const x=range?50+50*num(n)/range:num(n);\n return h('div',{class:'lz-caliper',...(tip?{title:tip}:{})},\n  box('caliper-top',h('span',{},label),b(note)),\n  caliperTrack(x,range&&n<0?'crimson':tone,range?50:marker,range?50:0))\n}\nfunction select(values,active,label,fn){\n return h('select',{'aria-label':label,onchange:e=>fn(e.target.value)},values.map(([k,n])=>h('option',{value:k,selected:String(active)===String(k)},n)))\n}\nfunction group(items,value,fn,disabled=false){\n return row(items.map(([k,n])=>btn(n,()=>fn(k),'btn',{'aria-pressed':String(k===value),disabled})))\n}\nfunction plainData(x,depth=0){\n if(x==null||typeof x!=='object')return sp('dim',typeof x==='boolean'?yn(x):String(x??'—'));\n if(depth>8)return empty('更多内容已收起');\n if(Array.isArray(x)&&x.every(t=>typeof t!=='object'))return x.length?row(tags(x)):empty('无');\n return lines(x,(k,v)=>/隐藏条款|未知隐情|附加条款|真名|后台|真身|原作档案|快照/.test(k)?null:box('rule',small(Array.isArray(x)?'记录 '+(+k+1):k),plainData(v,depth+1)))\n}\n\nconst DUAL_ACTORS=new Set(['夏弥','耶梦加得','诺顿','赫尔佐格','源稚女','亚历山大·布宁','芬格尔·冯·弗林斯','诺玛']);\nconst NICKNAME_PAIRS=new Set([\n '陈墨瞳:诺诺','恺撒·加图索:恺撒','恺撒·加图索:凯撒','上杉绘梨衣:绘梨衣',\n '希尔伯特·让·昂热:昂热','芬格尔·冯·弗林斯:芬格尔','酒德麻衣:麻衣','酒德亚纪:亚纪',\n '矢吹樱:樱','零:蕾娜塔','弗拉梅尔:守夜人','冯·施耐德:施耐德','曼斯·龙德施泰特:曼斯',\n '帕西·加图索:帕西','苏晓樯:小天女','诺玛:EVA'\n]);\nconst DEFAULT_SURF_NAME={'诺顿':'老唐','赫尔佐格':'橘政宗','源稚女':'风间琉璃','耶梦加得':'夏弥','芬格尔·冯·弗林斯':'芬格尔'};\nfunction isHiddenActor(raw,key,heroName=''){\n if(!raw||typeof raw!=='object')return false;\n const baseId=raw.原作ID||raw.姓名||key;\n const isDual=!!(raw.原作档案&&raw.原作档案.双重真身)||DUAL_ACTORS.has(baseId)||DUAL_ACTORS.has(key);\n const hasDiffSurface=!!(raw.表层姓名&&raw.表层姓名!==(raw.姓名||key)&&!NICKNAME_PAIRS.has(baseId+':'+raw.表层姓名));\n const hasHidden=isDual||!!(raw.表层种属||raw.表层战力)||hasDiffSurface;\n if(!hasHidden)return false;\n const knows=raw.揭晓===true||(Array.isArray(raw.知情者)&&(raw.知情者.includes('主角')||(heroName&&raw.知情者.includes(heroName))));\n return !knows\n}\n\nconst defaultSurfNameOf=(baseId,vol)=>baseId==='赫尔佐格'?(String(vol||'')==='0'?'邦达列夫':'橘政宗'):DEFAULT_SURF_NAME[baseId];\n// 未揭晓双重真身/伪装角色严格投影保护（普通角色默认 揭晓=false 但无双重伪装时正常展示真实档案与 npc: 头像键）\nfunction publicActor(raw,key,isHero=false,heroName='',curVol=''){\n if(isHero||!isHiddenActor(raw,key,heroName))return {...raw,姓名:raw.姓名||key,表面:false};\n const baseId=raw.原作ID||raw.姓名||key;\n const name=raw.表层姓名||defaultSurfNameOf(baseId,curVol)||'未具名同行者',species=raw.表层种属||'身份未确认',surface=raw.表层战力||'暂无评估';\n const m=String(surface).trim().match(/^(?:档位)?(\\d{1,2})(?:档|[ ·：]|$)/);\n const nn=m&&Number(m[1])<34?+m[1]:-1,idx=nn>=0?nn:canon.titles.indexOf(surface);\n const rank=species.match(/(超限|[SABCDEF])级?/)?.[1]||'未知';\n const surfRole=species.includes('·')?species.split('·').slice(1).join('·').trim():'';\n const cleanRawSit=raw.处境?visibleText(raw.处境).trim():'';\n const sit=cleanRawSit||surfRole||'同行';\n return {姓名:name,种属:species,评级:rank,表面:true,在场:raw.在场,位置:raw.位置,关系:raw.关系,最后出场:raw.最后出场,记录判定:raw.记录判定,记得的人:raw.记得的人,生死判定:raw.生死判定,处境:sit,公开档:idx,公开数:idx>=0?canon.anchors[idx]:/^\\d{3,}$/.test(surface)?+surface:null,公开文本:surface}\n}\nfunction projection(s){\n conceal=[];\n const hName=s?.主角?.姓名||'',curVol=s?.时空?.当前卷||'';\n const pools=[s.人物,s.人物归档];\n for(const pool of pools)for(const [id,a] of entries(pool))if(isHiddenActor(a,id,hName)){\n  const baseId=a.原作ID||a.姓名||id;\n  const show=a.表层姓名||defaultSurfNameOf(baseId,curVol)||'未具名同行者';\n  const secret=[id,a.原作ID,a.姓名,...entries(canon.aliases).filter(([,ids])=>ids.length===1&&(ids[0]===id||ids[0]===a.原作ID)).map(([alias])=>alias)];\n  if(show==='夏弥')secret.push('耶梦加得','耶梦加德');\n  if(show==='芬格尔')secret.push('肯德基先生');\n  if(show==='橘政宗')secret.push('王将');\n  for(const t of new Set(secret))if(t&&t!==show&&t.length>=2&&!show.includes(t))conceal.push([t,show])\n }\n conceal.sort((a,b)=>b[0].length-a[0].length);\n hero=publicActor(s.主角,'主角',true,hName,curVol);\n const projected=pool=>Object.fromEntries(entries(pool).map(([k,a])=>[k,publicActor(a,k,false,hName,curVol)]));\n people=projected(s.人物);records=projected(s.人物归档)\n}\nfunction lookup(n){\n if(n===hero.姓名||n==='主角')return hero;\n const name=visibleText(n),ids=canon.aliases?.[n],id=ids?.length===1?ids[0]:null;\n return people[n]||records[n]||people[id]||records[id]||[...vals(people),...vals(records)].find(a=>a.姓名===name||a.表层姓名===name)||{姓名:name,种属:'人类',评级:'未知'}\n}\nconst present=()=>vals(people).filter(a=>a.在场===true);\nconst active=a=>!a.表面&&(a.黄金瞳失控||(a.暴血&&a.暴血!=='未开启')||a.皇血解放||vals(a.契约).some(c=>c.开启)||vals(a.言灵).some(v=>v.开启));\nconst faceKey=a=>(a===hero?'hero:':a.表面?'public:':'npc:')+a.姓名;\n\n// 通用卡塞尔世界树几何秘档标识（昼夜双模式自动配色，用于无原著立绘的 OC 或路人角色）\nfunction crest(a){\n const name=a.姓名||'秘档',ch=Array.from(name)[0]||'秘';\n const sub=a.评级&&a.评级!=='未知'?a.评级:(a.种属||'CC').slice(0,2);\n return sv('svg',{viewBox:'0 0 120 120',preserveAspectRatio:'xMidYMid slice','aria-hidden':'true'},\n  sv('rect',{width:120,height:120,fill:'var(--lz-face-bg)'}),\n  sv('circle',{cx:60,cy:58,r:43,fill:'none',stroke:'var(--lz-line-mid)','stroke-width':1,'stroke-dasharray':'4 3'}),\n  sv('circle',{cx:60,cy:58,r:32,fill:'var(--lz-avatar-bg)',stroke:'var(--lz-crest-ring)','stroke-width':.9}),\n  sv('path',{d:'M60 12v92M14 58h92',stroke:'var(--lz-line)','stroke-width':.8}),\n  sv('path',{d:'M60 28v56M60 44c-9-8-18-6-20 3 7 0 14 2 20 8m0-11c9-8 18-6 20 3-7 0-14 2-20 8',fill:'none',stroke:'var(--lz-coral)','stroke-opacity':.35,'stroke-width':1.6}),\n  sv('rect',{x:82,y:10,width:28,height:18,fill:'var(--lz-dark-btn)'}),\n  sv('text',{x:96,y:23,'text-anchor':'middle','font-size':10,'font-family':'Georgia,serif',fill:'var(--lz-coral)','font-weight':700},sub.slice(0,2)),\n  sv('text',{x:60,y:71,'text-anchor':'middle','font-size':40,'font-family':'Noto Serif SC,Songti SC,SimSun,serif',fill:'var(--lz-ink)','font-weight':700},ch),\n  sv('text',{x:60,y:108,'text-anchor':'middle','font-size':9.5,'letter-spacing':1.8,'font-family':'PingFang SC,sans-serif',fill:'var(--lz-muted)'},name.slice(0,6))\n )\n}\n\n// 解析角色归属的皮肤组与当前激活皮肤（切换任意皮肤头像时，100% 同步切换该皮肤对应的全身立绘与正文对白头像！）\nfunction canonGroupOf(a){\n if(!a)return null;\n const names=a.表面?[a.姓名]:[a.原作ID,a.姓名,a.表层姓名,...(a.别名||[])].filter(Boolean);\n for(const n of names){\n  const g=SKIN_GROUPS[n]?n:CHAR_GROUP_ALIAS[n];\n  if(g&&SKIN_GROUPS[g])return g\n }\n return null\n}\n\nfunction actorFaceKeys(a){\n if(!a)return [];\n const primary=faceKey(a);\n if(a===hero)return [primary];\n if(a.表面)return [...new Set([primary,'public:'+a.姓名,'npc:'+a.姓名])];\n const out=[primary];\n const addBoth=nm=>{\n  if(!nm)return;\n  for(const pf of ['npc:','public:']){const k=pf+nm;if(!out.includes(k))out.push(k)}\n };\n addBoth(a.姓名);\n if(a.原作ID)addBoth(a.原作ID);\n const grp=canonGroupOf(a);\n if(grp){\n  addBoth(grp);\n  for(const mem of GROUP_MEMBERS[grp]||[])addBoth(mem);\n  for(const [al,ids] of entries(canon?.aliases||{})){\n   if(Array.isArray(ids)&&ids.length===1&&(ids[0]===a.姓名||ids[0]===a.原作ID||ids[0]===grp))addBoth(al)\n  }\n }\n return out\n}\n\nfunction ownFaceOf(a){\n for(const k of actorFaceKeys(a)){\n  if(prefs.faces[k])return prefs.faces[k]\n }\n return {}\n}\n\nfunction writeActorFace(a,spec){\n const k=faceKey(a);\n if(a!==hero){\n  for(const ak of actorFaceKeys(a))if(ak!==k)delete prefs.faces[ak]\n }\n if(spec)prefs.faces[k]=spec;\n else delete prefs.faces[k]\n}\n\nfunction notifyFacesChanged(){\n if(testMode)return;\n try{window.dispatchEvent(new CustomEvent('lz-hud-faces-changed'))}catch{}\n}\n\nfunction matchLegacySkin(val){\n if(!val||typeof val!=='string')return null;\n if(SKIN_BY_ID.has(val))return SKIN_BY_ID.get(val);\n const m=val.match(/(LZ-\\d{3})/);\n if(m&&SKIN_BY_ID.has(m[1]))return SKIN_BY_ID.get(m[1]);\n const q=val.replace(/\\.png|\\.webp/gi,'').trim();\n return SKIN_LIST.find(s=>s.label===q||s.label.includes(q)||s.char===q||s.skin===q)||null\n}\n\nfunction activeSkinOf(a){\n if(!a)return null;\n const own=ownFaceOf(a);\n if(own.none)return null;\n if(own.skinId&&SKIN_BY_ID.has(own.skinId))return SKIN_BY_ID.get(own.skinId);\n if(own.standee&&!own.standee.startsWith('data:')){\n  const hit=matchLegacySkin(own.standee);\n  if(hit)return hit\n }\n const grp=canonGroupOf(a);\n if(grp){\n  const firstId=SKIN_GROUPS[grp].skins[0]?.[0];\n  return SKIN_BY_ID.get(firstId)||null\n }\n return null\n}\n\nfunction resolveStandeeInfo(a){\n if(!a)return null;\n const own=ownFaceOf(a);\n if(own.none)return null;\n if(own.standee&&(own.standee.startsWith('data:')||(/^https?:/.test(own.standee)&&!matchLegacySkin(own.standee)))){\n  return {urls:[own.standee],body:own.standee,sig:'Custom',quote:a.处境||a.身份||'',f:true}\n }\n const sk=activeSkinOf(a);\n if(sk){\n  const urls=ghUrls(sk.standeeRel);\n  return {urls,body:urls[0],alt:urls[1]||'',sig:sk.sig,quote:sk.quote,f:sk.f,skin:sk}\n }\n return null\n}\n\nfunction signatureOf(a){\n const sk=activeSkinOf(a);\n if(sk?.sig)return sk.sig;\n return 'Cassell'\n}\n\n// 1:1 方形新头像与已裁剪头像天然满框贴合；若外链图未过 Canvas 导出但记录了选框比例 customCrop，则按选框精准定位\nfunction applyFaceCrop(pic,src,isCard=false,customCrop=null){\n const w=pic.naturalWidth,h=pic.naturalHeight;\n if(!w||!h)return;\n if(Array.isArray(customCrop)&&customCrop.length===3){\n  const [cxP,cyP,szP]=customCrop;\n  const cs=Math.max(16,Math.min(w,h)*szP/100);\n  const cw=Math.min(w,isCard?cs*1.06:cs),ch=Math.min(h,isCard?cw/(78/110):cs);\n  const x0=clip(w*cxP/100-cw/2,0,Math.max(0,w-cw)),y0=clip(h*cyP/100-ch/2,0,Math.max(0,h-ch));\n  pic.style.inset='auto';pic.style.objectFit='fill';\n  pic.style.width=(w/cw*100).toFixed(2)+'%';pic.style.height=(h/ch*100).toFixed(2)+'%';\n  pic.style.left=(-x0/cw*100).toFixed(2)+'%';pic.style.top=(-y0/ch*100).toFixed(2)+'%';\n  return\n }\n pic.removeAttribute('style')\n}\n\nfunction portraitUrls(a){\n if(!a)return [];\n const own=ownFaceOf(a);\n if(own.none)return [];\n const out=[];\n if(own.url)out.push(own.url);\n if(own.defKey&&DEFAULT_ONLY_AVATARS[own.defKey])out.push(...ghUrls(DEFAULT_ONLY_AVATARS[own.defKey]));\n const sk=activeSkinOf(a);\n if(sk)out.push(...ghUrls(sk.avatarRel));\n const names=a.表面?[a.姓名]:[a.原作ID,a.姓名,a.表层姓名,...(a.别名||[])].filter(Boolean);\n for(const n of names){\n  const defRel=DEFAULT_ONLY_AVATARS[n];\n  if(defRel)out.push(...ghUrls(defRel))\n }\n return [...new Set(out)]\n}\n\nfunction setActorSkin(a,skinId){\n if(!skinId){\n  if(canonGroupOf(a))writeActorFace(a,null);\n  else writeActorFace(a,{none:true});\n }else if(skinId.startsWith('DEF:')){\n  writeActorFace(a,{defKey:skinId.slice(4)})\n }else{\n  const grp=canonGroupOf(a);\n  const defId=grp?SKIN_GROUPS[grp].skins[0]?.[0]:null;\n  if(defId&&skinId===defId)writeActorFace(a,null);\n  else writeActorFace(a,{skinId})\n }\n savePrefs();lastCharUrl='';draw(true);host.portrait?.();notifyFacesChanged()\n}\n\nfunction loadImgWithFallback(imgEl,urls,onFail){\n const q=[...urls];\n const next=()=>{\n  const u=q.shift();\n  if(!u){onFail?.();return}\n  imgEl.onerror=next;\n  imgEl.src=u\n };\n next()\n}\n\n// 通用横向触控 + 鼠标拖拽顺滑滚动（解决窄屏与桌面端无滚动条横向栏无法拖动问题）\nfunction bindDragScroll(el){\n if(!el||el.dataset.dragBound)return el;\n el.dataset.dragBound='1';\n let down=false,moved=false,startX=0,startLeft=0,pid=-1;\n el.addEventListener('pointerdown',e=>{\n  if(e.button&&e.button!==0)return;\n  down=true;moved=false;startX=e.clientX;startLeft=el.scrollLeft;pid=e.pointerId;\n });\n el.addEventListener('pointermove',e=>{\n  if(!down||e.pointerId!==pid)return;\n  const dx=e.clientX-startX;\n  if(!moved&&Math.abs(dx)>5){\n   moved=true;el.dataset.dragging='true';\n   try{el.setPointerCapture(pid)}catch{}\n  }\n  if(moved){el.scrollLeft=startLeft-dx;e.preventDefault()}\n });\n const finish=e=>{\n  if(!down)return;\n  down=false;delete el.dataset.dragging;\n  try{if(el.hasPointerCapture?.(pid))el.releasePointerCapture(pid)}catch{}\n };\n el.addEventListener('pointerup',finish);\n el.addEventListener('pointercancel',finish);\n el.addEventListener('click',e=>{if(moved){moved=false;e.preventDefault();e.stopPropagation()}},true);\n el.addEventListener('wheel',e=>{\n  if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&el.scrollWidth>el.clientWidth){\n   el.scrollLeft+=e.deltaY;e.preventDefault()\n  }\n },{passive:false});\n return el\n}\n\nfunction avatar(a,size,frame='std',corners=false){\n const hot=!!active(a);\n const wrap=h('span',{\n  class:'lz-avatar',role:'img','aria-label':a.姓名+'头像',\n  'data-hot':String(hot),'data-frame':frame,\n  ...(size?{style:{'--lz-d':size+'px'}}:{})\n });\n const fallbackSvg=crest(a);\n const inner=sp('face',fallbackSvg);\n const queue=portraitUrls(a);\n const isCard=frame==='card';\n const showPic=(pic,src)=>{\n  const ownSpec=ownFaceOf(a);\n  applyFaceCrop(pic,src,isCard,ownSpec?.url===src?ownSpec?.urlCrop:null);\n  pic.dataset.ready='true';\n  fallbackSvg.style.visibility='hidden'\n };\n const load=()=>{\n  const src=queue.shift();if(!src)return;\n  const pic=h('img',{alt:'',referrerpolicy:'no-referrer'});\n  pic.onload=()=>showPic(pic,src);\n  pic.onerror=()=>{pic.remove();fallbackSvg.style.visibility='';load()};\n  inner.append(pic);pic.src=src;\n  if(pic.complete&&pic.naturalWidth>0)showPic(pic,src)\n };\n load();\n append(wrap,inner);\n if(corners)append(wrap,h('span',{class:'lz-corners','aria-hidden':'true'},h('i'),h('i'),h('i'),h('i')));\n return wrap\n}\nconst who=(n,size=24)=>{const a=lookup(n);return sp('inline',avatar(a,size,'mini'),a.表面?a.姓名:visibleText(n))};\nconst total=a=>a.表面?a.公开数:a.战力?.实战?.数值;\nconst powerText=a=>total(a)==null?(a.公开文本||'未测'):fmt(total(a));\nfunction shortTier(a){\n const title=a.战力?.实战?.称谓||'';\n return title.split('·')[1]||((a.评级&&a.评级!=='未知'?a.评级+'级':'')+a.种属)\n}\n\n/* ==========================================================================\n   每页顺滑动态背景舞台调度器（全女角色 4K 壁纸 + 点选角色平滑切换 BWIKI 单人立绘）\n   ========================================================================== */\nfunction swapBgLayer(urlList,fallbackList=[]){\n const queue=[...(Array.isArray(urlList)?urlList:[urlList]),...(Array.isArray(fallbackList)?fallbackList:[fallbackList])].filter(Boolean);\n if(!bgSlots||!queue.length)return;\n const key=queue[0];\n if(key===lastBgUrl)return;\n lastBgUrl=key;\n const req=++bgReqId;\n const applyUrl=u=>{\n  if(req!==bgReqId)return;\n  const nextIdx=1-bgIdx,nextEl=bgSlots[nextIdx],prevEl=bgSlots[bgIdx];\n  bgIdx=nextIdx;\n  nextEl.style.backgroundImage='url(\"'+u+'\")';\n  prevEl.dataset.active='false';\n  nextEl.dataset.active='true'\n };\n if(testMode){applyUrl(key);return}\n const tryLoad=()=>{\n  const u=queue.shift();if(!u||req!==bgReqId)return;\n  const probe=new Image();probe.referrerPolicy='no-referrer';\n  probe.onload=()=>applyUrl(u);\n  probe.onerror=tryLoad;\n  probe.src=u\n };\n tryLoad()\n}\n\nfunction swapCharLayer(urlList){\n if(!charSlots)return;\n const queue=(Array.isArray(urlList)?[...urlList]:[urlList]).filter(Boolean);\n const key=queue[0]||'';\n root.dataset.haschar=String(!!key);\n if(key===lastCharUrl)return;\n lastCharUrl=key;\n const req=++charReqId;\n const hideAll=()=>{\n  charSlots[0].dataset.active='false';charSlots[1].dataset.active='false';\n  ghostSlots[0].dataset.active='false';ghostSlots[1].dataset.active='false';\n  root.dataset.haschar='false'\n };\n if(!key){hideAll();return}\n const activate=u=>{\n  if(req!==charReqId)return;\n  const nextIdx=1-charIdx,nextC=charSlots[nextIdx],prevC=charSlots[charIdx],nextG=ghostSlots[nextIdx],prevG=ghostSlots[charIdx];\n  charIdx=nextIdx;\n  nextC.src=u;nextG.src=u;\n  prevC.dataset.active='false';prevG.dataset.active='false';\n  nextC.dataset.active='true';nextG.dataset.active='true'\n };\n if(testMode){activate(key);return}\n const tryLoad=()=>{\n  const u=queue.shift();\n  if(!u){if(req===charReqId)hideAll();return}\n  const probe=new Image();probe.referrerPolicy='no-referrer';\n  probe.onload=()=>activate(u);\n  probe.onerror=tryLoad;\n  probe.src=u\n };\n tryLoad()\n}\n\nfunction updateStage(){\n if(!stage||!st)return;\n const allTabs=tabsNow(),tabPos=Math.max(1,allTabs.indexOf(ui.tab)+1);\n const meta=PAGE_META[ui.tab]||{vtitle:ui.tab.slice(0,4),en:'MODULE',en2:'EXTENSION',wp:'WP-02',fb:'WP-06'};\n\n sideL.querySelector('.lz-vtitle').textContent=meta.vtitle;\n sideL.querySelector('.lz-vsub').textContent=meta.en+' — '+meta.en2;\n sideR.querySelector('.lz-vsub').textContent=\"CASSELL'S GATE // \"+meta.en;\n\n const customTheme=barThemeOf(prefs.theme);\n const bgList=prefs.customWp?wpUrlsOf(prefs.customWp):customTheme?.wallpaper?wpUrlsOf(customTheme.wallpaper):wpUrlsOf(meta.wp);\n const fbBgList=wpUrlsOf(meta.fb);\n if(customCrestBox){\n  const svgStr=customTheme?.crestSvg||'';\n  if(customCrestBox.__lzSvg!==svgStr){customCrestBox.__lzSvg=svgStr;customCrestBox.innerHTML=svgStr}\n }\n let charList=[];\n let mainNum=pad(tabPos),totalNum=pad(allTabs.length),vquote='凡王之血 · 必以剑终';\n\n const peers=present();\n if(ui.tab==='主角'){\n  const info=resolveStandeeInfo(hero);\n  if(info){\n   charList=info.urls;\n   vquote=info.quote||(hero.身份||'卡塞尔学院执行部');\n  }else{\n   vquote=hero.身份||'CASSELL EXECUTION DEPT';\n  }\n  mainNum=pad(hero.战力.实战.档位);totalNum='33';\n }else if(ui.tab==='在场'){\n  const focusPeer=peers.find(p=>p.姓名===ui.focusPeer)||peers[0];\n  if(focusPeer){\n   ui.focusPeer=focusPeer.姓名;\n   const info=resolveStandeeInfo(focusPeer);\n   if(info)charList=info.urls;\n   const ix=peers.indexOf(focusPeer)+1;\n   mainNum=pad(ix);totalNum=pad(peers.length);\n   vquote=visibleText(info?.quote||focusPeer.关系?.记忆?.at(-1)||focusPeer.处境||'同行待命').slice(0,18);\n  }\n }else if(ui.tab==='交锋'){\n  const q=st.战斗.本合,enemy=lookup(q.目标||st.战斗.对手[0]);\n  const eInfo=resolveStandeeInfo(enemy),hInfo=resolveStandeeInfo(hero);\n  if(eInfo?.f)charList=eInfo.urls;\n  else if(hInfo?.f)charList=hInfo.urls;\n  mainNum=pad(st.战斗.回合);totalNum='RD';\n  vquote='实战交锋 · '+(st.战斗.战术||'正面迎敌');\n }else if(ui.tab==='编年'){\n  if(st.时空.世界==='γ'||st.轮回.尝试>0){\n   mainNum=pad(st.轮回.尝试);totalNum='LOOP';vquote='世界 γ · 读档循环观测';\n  }else{\n   vquote='卷'+st.时空.当前卷+' · '+(st.原作指导.定位.当前幕||'主线推进').slice(0,14);\n  }\n }else if(ui.tab==='设置'){\n  vquote='NORMA · EVA MAINFRAME';\n }\n\n swapBgLayer(bgList,fbBgList);\n swapCharLayer(charList);\n badgeMain.textContent=mainNum;\n badgeTotal.textContent=totalNum;\n badgeQuote.textContent=visibleText(vquote)\n}\n\n/* ==========================================================================\n   页签 1：主角页（左栏 56% 净空信息台 + 右侧 44% 完全无遮挡立绘与 4K 女角色壁纸）\n   ========================================================================== */\nfunction specItem(en,cn,val,useCross=false){\n return h('div',{class:'lz-spec'},\n  h('span',{class:'lz-spec-en'},en),\n  h('div',{class:'lz-spec-row'},\n   h('em',{},cn),\n   useCross?h('span',{class:'lz-spec-x'},'×'):h('span',{class:'lz-spec-line'}),\n   b(val)\n  )\n )\n}\n\nfunction heroTopStage(a){\n const p=a.战力,x=p.实战,n=p.常态,c=a.血统,d=a.血统判定,r=a.资源;\n const spellList=entries(a.言灵);\n const [spKey,spVal]=spellList.find(([,v])=>v.开启)||spellList.find(([,v])=>v.常备)||spellList[0]||[];\n const devil=a.契约?.魔鬼;\n const contractTxt=devil?'魔鬼 ('+devil.已付+'/'+devil.总份额+')':keys(a.契约).length?keys(a.契约)[0]+' ('+vals(a.契约)[0].已付+'/'+vals(a.契约)[0].总份额+')':a.暴血&&a.暴血!=='未开启'?'暴血·'+a.暴血:'稳定 '+pct(r.稳定活性);\n const nextAnchor=canon.anchors[+x.档位+1];\n const gapHint=+x.档位>=33?'已登临战力天梯顶点':'距下一阶还需 '+fmt(Math.max(0,nextAnchor-x.数值))+' 战力';\n const roleSummary=[...new Set([a.身份,...vals(a.职位)].filter(Boolean))].slice(0,2).join(' · ')||a.种属;\n const boostNote=x.数值!==n.数值?' · 常态 '+fmt(n.数值)+' ×'+round(p.临场倍率):'';\n const purity=d.有效纯度??c.血统纯度,limit=d.有效血限??c.临界血限;\n\n const {calloutsRow,spellBox,eqBox}=heroCalloutsParts(a);\n return [\n  box('college-bar',cassellEmblem(),small('FIELD DOSSIER // NO.'+(a.学籍?.学号||'CC-01'))),\n  box('left-stage',\n   box('role-showcase',\n    avatar(a,null,'hero',true),\n    h('div',{style:{display:'grid',gap:'4px'}},\n     between(\n      h('div',{class:'lz-sig-head'},\n       h('h2',{},a.姓名),\n       h('span',{class:'lz-signature','aria-hidden':'true'},signatureOf(a))\n      ),\n      skinQuickTrigger(a)\n     ),\n     box('specs',\n      specItem('DESCENT','血统',(a.评级&&a.评级!=='未知'?a.评级+'级 · ':'')+a.种属),\n      specItem('BLOOD LIMIT','血限',pct(limit)+(d.越界?' (越界!)':'')),\n      specItem('KOTODAMA','言灵',spVal?(spVal.名称||spKey)+' · NO.'+(spVal.序列??'—'):'未觉醒',true),\n      specItem('COVENANT','契约',contractTxt,true)\n     )\n    )\n   ),\n   box('power-banner',\n    h('strong',{class:'lz-power-num',id:'lz-hero-power'},fmt(x.数值)),\n    h('span',{class:'lz-power-div','aria-hidden':'true'}),\n    box('power-meta',\n     h('div',{class:'lz-power-tier'},pad(x.档位)+' · '+x.称谓+' (阶数 '+x.参考阶数.toFixed(1)+' / 33)'+boostNote),\n     h('div',{class:'lz-power-sub'},roleSummary+' · '+gapHint)\n    )\n   ),\n   box('gauges4',\n    caliper('体魄 VIT',r.体魄,'slate',Math.round(r.体魄)+'%'),\n    caliper('精神 MND',r.精神,'slate',Math.round(r.精神)+'%'),\n    caliper('血纯 BLD',purity,d.越界?'crimson':'ochre',round(purity)+'%',limit,0,'有效血纯 '+pct(purity)+' / 临界血限 '+pct(limit)+'（龙血活性 '+pct(r.龙血活性)+'）'),\n    caliper('负荷 KTD',r.言灵负荷,'crimson',Math.round(r.言灵负荷)+'%')\n   ),\n   skinQuickDrawer(a),\n   calloutsRow\n  ),\n  spellBox,\n  eqBox\n ]\n}\n\nfunction skinsForActor(a){\n const secret=new Set(conceal.map(([tok])=>tok));\n const grp=canonGroupOf(a);\n if(grp&&!secret.has(grp))return SKIN_LIST.filter(s=>s.char===grp);\n const cur=activeSkinOf(a);\n if(a===hero&&cur&&!secret.has(cur.char))return SKIN_LIST.filter(s=>s.char===cur.char);\n return []\n}\n\nfunction makeLocalUploadBtn(labelText,onFile,cls='lz-btn lz-file-btn',extra={}){\n const inp=h('input',{type:'file',accept:'image/*','aria-label':labelText,onchange:e=>{\n  const file=e.target.files?.[0];\n  try{e.target.value=''}catch{}\n  if(file)onFile(file)\n }});\n return h('label',{class:cls,...extra},h('span',{},labelText),inp)\n}\n\nfunction quickLocalAvatarBtn(a,labelText='本地换头像'){\n return makeLocalUploadBtn(labelText,async file=>{\n  try{\n   const src=await readImageAsDataUrl(file,768,768,0.9);\n   ui.skinActor=faceKey(a);\n   ui.pendingCrop={key:faceKey(a),src,avatarOnly:true};\n   open('设置')\n  }catch{host.say?.('无法读取该本地图片文件，请换一张图片试试。')}\n },'lz-btn lz-file-btn',{title:'从手机相册或电脑本地选择图片裁剪为 1:1 头像（保留原有全身立绘）'})\n}\n\nfunction skinQuickTrigger(a){\n const list=skinsForActor(a);\n const cur=activeSkinOf(a);\n const own=prefs.faces[faceKey(a)]||{};\n const slot='skin-inline:'+faceKey(a);\n const isOpen=ui.expanded.has(slot);\n const boxId='lz-skinstrip-'+a.姓名;\n if(!list.length&&a!==hero)return null;\n const txt=list.length?(cur?'皮肤 · '+cur.skin:'皮肤'):(own.url?'换头像/立绘':'上传头像');\n return btn(txt,e=>{\n  const boxEl=document.getElementById(boxId);\n  const next=boxEl?boxEl.hidden:!ui.expanded.has(slot);\n  if(boxEl)boxEl.hidden=!next;\n  e.currentTarget.setAttribute('aria-expanded',String(next));\n  if(next)ui.expanded.add(slot);else ui.expanded.delete(slot)\n },'stamp',{'data-tone':'ochre','aria-expanded':String(isOpen),'aria-controls':boxId})\n}\n\nfunction skinQuickDrawer(a){\n const slot='skin-inline:'+faceKey(a);\n const isOpen=ui.expanded.has(slot);\n const list=skinsForActor(a);\n const cur=activeSkinOf(a);\n const own=ownFaceOf(a);\n const boxId='lz-skinstrip-'+a.姓名;\n const items=list.map(sk=>{\n  const img=h('img',{alt:sk.skin,referrerpolicy:'no-referrer'});\n  loadImgWithFallback(img,ghUrls(sk.avatarRel));\n  return h('button',{\n   type:'button',class:'lz-skin-mini','aria-pressed':String(cur?.id===sk.id&&!own.url),\n   title:sk.label+'（点击同步切换头像与立绘）',\n   onclick:()=>setActorSkin(a,sk.id)\n  },h('span',{},img),h('small',{},sk.skin))\n });\n const localAvBtn=quickLocalAvatarBtn(a,'本地换头像');\n const moreBtn=btn('皮肤与立绘管理 →',()=>{ui.skinActor=faceKey(a);open('设置')},'btn');\n return bindDragScroll(h('div',{id:boxId,class:'lz-skin-inline',hidden:!isOpen},\n  ...items,\n  localAvBtn,\n  !canonGroupOf(a)&&(cur||own.url)?btn('默认徽记',()=>setActorSkin(a,''),'btn'):null,\n  moreBtn\n ))\n}\n\nfunction heroCalloutsParts(a){\n const spellList=entries(a.言灵);\n const [spKey,spVal]=spellList.find(([,v])=>v.开启)||spellList.find(([,v])=>v.常备)||spellList[0]||[];\n const eqList=entries(a.装备);\n const activeEqs=eqList.filter(([,v])=>v.装备中||v.常备);\n const eqNames=(activeEqs.length?activeEqs:eqList).slice(0,2).map(([k,v])=>v.名称||k).join(' · ')||'未佩武装';\n const firstEq=(activeEqs[0]||eqList[0])?.[1];\n const eqSub=firstEq?[firstEq.类别||'常备武装',firstEq.品质,firstEq.弹药?'装填 '+firstEq.弹药:'发挥 ×'+firstEq.倍率].filter(Boolean).join(' · '):'当前无随身炼金器械';\n\n const spellOpen=ui.expanded.has('主角-callout-spells');\n const eqOpen=ui.expanded.has('主角-callout-gear');\n const spellBox=h('div',{id:'lz-callout-spells',hidden:!spellOpen},magicList(a));\n const eqBox=h('div',{id:'lz-callout-gear',hidden:!eqOpen},equipmentList(a));\n\n const toggleBox=(slot,boxEl,ctrl)=>{\n  const next=boxEl.hidden;boxEl.hidden=!next;\n  ctrl.setAttribute('aria-expanded',String(next));\n  if(next)ui.expanded.add(slot);else ui.expanded.delete(slot)\n };\n\n const spellStamp=spVal?btn(spVal.开启?'开启中':'平稳',e=>toggleBox('主角-callout-spells',spellBox,e.currentTarget),'stamp',{'data-tone':spVal.开启?'crimson':'ink','aria-expanded':String(spellOpen),'aria-controls':'lz-callout-spells'}):stamp('未觉醒');\n const eqBtn=btn(['详情',ico('down')],e=>toggleBox('主角-callout-gear',eqBox,e.currentTarget),'link-ochre',{'aria-expanded':String(eqOpen),'aria-controls':'lz-callout-gear'});\n const leftTitle=spVal?'言灵 · '+(spVal.名称||spKey)+' (NO. '+(spVal.序列??(list(spVal.候选序列)||'—'))+(spVal.高危?' · '+(spVal.危险等级||'高危'):'')+')':'言灵 · 尚未觉醒';\n const leftSub=spVal?'领域半径 '+(spVal.领域半径?spVal.领域半径+'m':'自身')+' · 开发度 '+pct(spVal.开发度)+' · 倍率 ×'+spVal.倍率:'血统尚未开启言灵序列';\n\n const calloutsRow=box('callouts',\n  h('div',{class:'lz-callout','data-accent':'crimson'},box('callout-in',box('callout-txt',h('h3',{},leftTitle),h('p',{},leftSub)),spellStamp)),\n  h('div',{class:'lz-callout','data-accent':'ochre'},box('callout-in',box('callout-txt',h('h3',{},eqNames),h('p',{},eqSub)),eqBtn))\n );\n return {calloutsRow,spellBox,eqBox}\n}\n\nfunction powerBlock(a,isHero=true){\n const p=a.战力,n=p.常态,x=p.实战,ix=+x.档位,base=+n.档位,prev=canon.anchors[base],next=canon.anchors[base+1];\n const ratio=x.数值/Math.max(1,n.数值),boost=ratio===1?'常态持平':(ratio>1?'爆发 ↑ ':'受创 ↓ ')+pct(Math.abs(ratio-1)*100);\n const peaks=lines(p.条件峰值,(key,v)=>between(sp('grow',key),stamp(v.适用),b(fmt(v.数值)),stamp(v.开启?'生效':'待触发',v.开启?'crimson':'')),'没有条件峰值');\n const at=v=>clip(v.参考阶数/33*100)+'%';\n const details=canon.build?.(a);\n return section('战力标尺与六维行动战力',boost+' · 临场 ×'+round(p.临场倍率),'crimson',\n  h('div',{class:'lz-scale'},\n   canon.anchors.map((v,i)=>h('i',{title:pad(i)+' · '+canon.titles[i]+' '+fmt(v)})),\n   [n,x].map((v,i)=>h('b',{style:{'--lz-at':at(v)},title:(i?'实战':'常态')+' '+v.参考阶数.toFixed(2)}))\n  ),\n  between(small('00 · 凡人'),sp('orange','常态 '+pad(n.档位)+'档 ('+n.参考阶数.toFixed(2)+') · '+fmt(n.数值)),sp('crimson','实战 '+pad(x.档位)+'档 ('+x.参考阶数.toFixed(2)+') · '+fmt(x.数值)),small('33 · 黑王')),\n  h('div',{style:{display:'grid',gap:'8px',marginTop:'4px'}},\n   entries(p.六维).map(([k,v])=>box('axis',sp('dim',k),caliperTrack(v.强度,v.行动战力>x.数值?'crimson':'slate'),small(v.程度+' '+round(v.强度)),h('strong',{},short(v.行动战力))))\n  ),\n  row(small('破防特质'),p.破防.length?tags(p.破防,'ochre'):stamp('无特定破防')),\n  fold('条件峰值与战力乘区拆解',[\n   peaks,\n   kv({常态档底:fmt(prev),下一锚点:fmt(next),实战比:'×'+round(ratio),临场修正:'×'+round(p.临场倍率),暴血倍率:a.原作档案?.人物ID==='楚子航'?'分卷暴血上界':'×'+[1,1.5,2.5,4.5,8][['未开启','一度','二度','三度','四度'].indexOf(a.暴血)],爆发基数:p.临场倍率?fmt(x.数值/p.临场倍率):'已失能',原作构筑基准:a.原作构筑基准?fmt(a.原作构筑基准):''}),\n   details?kv({种属基值:fmt(details.base),体能系数:'×'+(1+a.体能开发/200).toFixed(3),实战技艺:'×'+(1+details.skill/200).toFixed(3),常备构筑:'×'+(1+details.c/100).toFixed(3),构筑原值:fmt(details.raw)}):null,\n   kv(a.六维调整)\n  ]),\n  isHero?fold('完整天梯对照 · 00 至 33 档',canon.titles.map((name,i)=>between(stamp(pad(i),i===ix?'crimson':i===base?'ochre':''),sp('grow',name),i===base?stamp('常态','ochre'):null,i===ix?stamp('实战','crimson'):null,b(fmt(canon.anchors[i]))))):null\n )\n}\n\nfunction canonArchiveBlock(a){\n const p=!a.表面&&a.原作档案;\n if(!p||(!p.种属&&!p.能力&&!p.武装))return null;\n return section('原著分卷设定档案','卷 '+(p.卷||st.时空.当前卷)+' · '+(p.人物ID||a.姓名)+(p.形态===2?' · 第二形态':''),'ochre',\n  box('grid3',\n   slip('ochre',heading('种属与血统'),copy(p.种属||'未记载')),\n   slip('crimson',heading('言灵与秘术'),copy(p.能力||'未记载')),\n   slip('slate',heading('常备武装'),copy(p.武装||'未记载'))\n  ),\n  p.条件?slip('crimson',between(heading('峰值爆发条件'),p.可用峰值!=null?stamp('最高 '+pad(p.可用峰值)+' 档','crimson'):null),copy(p.条件)):null\n )\n}\n\nfunction bodyAndBloodBlock(a,isHero=true){\n const r=a.资源,d=a.血统判定,c=a.血统;\n const flags=['黄金瞳失控','皇血解放','龙躯解放','龙形','双生融合','神格面具','王座主场','托管龙躯','双骨刀','原作爆发'];\n const activeFlags=flags.filter(k=>a[k]);\n const activeLuck=isHero?entries(st.气运).filter(([,v])=>['生效','爆发'].includes(v.状态)):[];\n const pureHuman=a.种属==='人类'&&!c.觉醒;\n const specialNonBlood=a.种属==='特殊生命'&&!c.觉醒;\n const subLine=pureHuman?'纯血人类 · 无龙血侵蚀风险':specialNonBlood?'特殊生命 · 独立本源体系':(c.觉醒?'血统已觉醒':'未觉醒')+' · '+(d.越界?'警告：越过临界血限':'血限以内');\n return section('身体伤势与血统本源',subLine,'ochre',\n  box('grid3',\n   caliper('龙血活性',r.龙血活性,r.龙血活性>r.稳定活性?'ochre':'slate',pct(r.龙血活性)+' / 稳 '+pct(r.稳定活性),r.稳定活性),\n   caliper('有效血纯',d.有效纯度,d.越界?'crimson':'ochre',pct(d.有效纯度)+' / 限 '+pct(d.有效血限),d.有效血限),\n   caliper('龙化侵蚀 · '+d.侵蚀阶段,c.侵蚀度,'crimson',pct(c.侵蚀度)+' (永 '+pct(c.永久侵蚀)+')',c.永久侵蚀)\n  ),\n  row(\n   stamp('暴血 · '+a.暴血,a.暴血!=='未开启'?'crimson':''),\n   stamp('掌握 '+a.掌握暴血+' 度'),\n   ...activeFlags.map(k=>stamp(k+' · 开','crimson')),\n   ...d.自动状态.map(t=>stamp(t,'crimson')),\n   ...activeLuck.map(([n,t])=>luckTag(n,t))\n  ),\n  box('grid2',\n   slip('crimson',between(heading('伤势记录'),small(a.失能?'失去行动能力':'行动正常')),\n    lines(r.伤势,(k,v)=>row(stamp(v.程度,v.程度==='轻伤'?'ochre':'crimson'),b(v.部位||k),sp('grow',v.描述),v.治疗中?stamp('治疗中','jade'):null),'当前无已知伤势')),\n   slip('slate',between(heading('持续生效状态'),small(keys(a.生效状态).length+' 项')),\n    lines(a.生效状态,(k,v)=>fold(row(stamp(k,v.性质==='减益'?'crimson':v.性质==='增益'?'jade':'ochre'),small(v.性质+' · '+v.强度+' · '+(v.剩余回合==null?'常驻':v.剩余回合+'回合')),v.有效&&v.剩余回合!==0?null:stamp('失效')),[copy(v.说明||'无附加说明'),kv({同源:v.同源})]),'当前无持续状态'))\n  ),\n  kv({本源纯度:pct(c.血统纯度),临界血限:pct(c.临界血限),血限调整:sign(c.血限调整)+'%',临时纯度:sign(c.临时纯度)+'%',血清:c.血清生效?'生效 · '+c.血清说明:'未使用',控制力:pct(c.控制力),再生:pct(c.再生),开发潜力:pct(d.开发潜力参考),稳定开发:pct(c.稳定开发),控制者:a.控制者}),\n  box('grid2',lines(c.源流,(k,v)=>slip(v.主脉?'ochre':'',\n   between(heading((v.血系||k)+' · '+(v.王座||'王座待考')),stamp(v.主脉?'主脉':'次脉',v.主脉?'ochre':'')),\n   caliper('源流浓度',v.浓度,'ochre',pct(v.浓度)),\n   row(stamp(v.觉醒?'已觉醒':'未觉醒'),...tags(v.特性),(v.同源组||v.血系)?stamp('统合 '+pct(d.同源统合[v.同源组||v.血系])):'')\n  ),'尚未辨认血统源流')),\n  row(small('王座权柄'),c.王座权柄.length?tags(c.王座权柄,'ochre'):stamp('暂无'))\n )\n}\n\nfunction magicList(a){\n return box('grid2',lines(a.言灵,(k,v)=>slip(v.开启?'crimson':'ochre',\n  between(heading((v.名称||k)+' · NO.'+(v.序列??(list(v.候选序列)||'待考'))),stamp(v.开启?'开启中':'平稳',v.开启?'crimson':'ink')),\n  row(stamp(v.王系||'王系待考'),v.高危?stamp(v.危险等级||'高危','crimson'):null,v.周期?stamp('周期','ochre'):null,stamp(v.常备?'常备':v.爆发限定?'爆发限定':'备用')),\n  caliper('开发度',v.开发度,'ochre',pct(v.开发度)),\n  kv({精度:pct(v.精度),领域半径:v.领域半径+' m',方向:v.方向,倍率:'×'+v.倍率}),\n  fold('进阶与代价',kv({能力编号:v.能力ID,进阶:list(v.进阶)||'无',效果:v.效果||'未记录',代价:v.代价||'未记录'}))\n ),'尚未觉醒言灵'))\n}\n\nconst quality=q=>{const t=stamp(q,({精良:'jade',炼金:'ink',高阶炼金:'ochre',传奇炼金:'ochre',王权级:'crimson',神话级:'ochre'})[q]||'');if(t&&q)t.dataset.grade=q;return t};\n\nfunction equipmentList(a){\n return box('grid2',lines(a.装备,(k,v)=>slip(v.装备中?'ochre':'',\n  between(heading(v.名称||k),quality(v.品质)),\n  row(small(v.类别||'装备'),stamp(v.装备中?'佩带中':'收纳',v.装备中?'ink':''),stamp(v.常备?'常备':'备用'),stamp(v.完好?'完好':'受损',v.完好?'':'crimson'),v.激发?stamp('已激发','crimson'):null),\n  caliper('发挥 · ×'+v.倍率,v.发挥,'ochre',pct(v.发挥)),\n  row(v.弹药?stamp('装填 '+v.弹药):null,...v.破防.map(t=>stamp('破防 · '+t,'ochre'))),\n  fold('装备详情',kv({附加效果:v.附加效果||'无',来源:v.来源||'未记录',位置:v.位置||'随身',归属:v.归属||a.姓名}))\n ),'暂无登记装备'))\n}\n\nfunction contractAndSkillBlock(a){\n return section('言灵 · 契约权柄 · 秘术与武装',keys(a.言灵).length+' 项言灵 / '+keys(a.契约).length+' 项契约 / '+keys(a.装备).length+' 件武装','slate',\n  magicList(a),\n  lines(a.契约,(k,v)=>slip('crimson',\n   between(heading(k+'契约 · '+v.模板),stamp(v.开启?'契约开启':'契约静默',v.开启?'crimson':'ink')),\n   row(who(v.对象||'未知对象'),stamp(v.方向+' ×'+v.倍率,'ochre'),v.跨轮?stamp('跨轮保留','crimson'):null,v.终极协同?stamp('终极协同','crimson'):null),\n   h('div',{class:'lz-steps',style:{'--lz-n':clip(v.总份额,1,32)}},Array.from({length:clip(v.总份额,0,32)},(_,i)=>h('i',{'data-filled':String(i<v.已付)}))),\n   between(small('已付 '+v.已付+' 份'),small('剩余 '+v.剩余+' 份'),small('总计 '+v.总份额+' 份')),\n   caliper('融合程度',v.融合程度,'crimson',pct(v.融合程度)),\n   kv({条款:v.条款,代价:v.代价,初始已付:v.初始已付,开启记录:list(v.开启记录)||'无'}),\n   keys(v.债务).length?kv(v.债务):null\n  ),'尚未缔结超凡契约'),\n  keys(a.权柄).length?box('grid2',lines(a.权柄,(k,v)=>slip('ochre',between(b(k),stamp(v.开启?'已开启':'未开启',v.开启?'crimson':'')),kv({倍率:'×'+v.倍率,方向:v.方向,条件:v.条件,代价:v.代价})))):null,\n  box('grid3',training.map((k,i)=>caliper(k,a[k],i%2?'ochre':'slate',round(a[k])))),\n  box('grid2',lines(a.秘术与体术,(k,v)=>slip('slate',\n   between(heading(k),row(stamp(v.阶段),stamp(v.参战?'参战':'备选',v.参战?'jade':''))),\n   caliper('熟练度',v.熟练度,'slate',pct(v.熟练度)),\n   row(...tags(v.分支)),copy(v.说明||'无额外说明'),v.来源?small('传承来源 · '+v.来源):null\n  ),'暂无秘术与体术')),\n  equipmentList(a)\n )\n}\n\nfunction schoolAndBioBlock(a){\n const v=a.学籍;\n return section('卡塞尔学籍与人物履历',[v.学院,v.年级,v.专业].filter(Boolean).join(' · '),'slate',\n  kv({姓名:a.姓名,别名:list(a.别名)||'无',性别:a.性别,生日:a.生日,评级:a.评级+' 级',种属:a.种属,世代:a.世代,生死:a.生死,学段:v.学段,年级:v.年级,专业:v.专业,学号:v.学号,入学日期:v.入学日期,已修学分:v.学分,绩点:v.绩点??'待评定'}),\n  v.课程&&keys(v.课程).length?fold('课程成绩单 · '+keys(v.课程).length+' 门',lines(v.课程,(k,q)=>between(b(k),small(q.状态+'　'+q.学分+' 学分'),stamp(q.成绩||'待定','ochre')))):null,\n  fold('人物简介与背景档案',[\n   copy(a.简介),\n   kv({来历:a.来历,外貌:a.外貌,性格:a.性格,背景:a.背景,前世身份:list(a.前世身份)||'无',原作知识:a.原作知识,血裔:list(a.血裔),形态:a.形态,成长期:a.成长期,人格:a.人格}),\n   kv(a.职位),kv(a.权限)\n  ])\n )\n}\n\nfunction partsForNpc(a){return [canonArchiveBlock(a),powerBlock(a,false),bodyAndBloodBlock(a,false),contractAndSkillBlock(a)]}\n\nfunction mainPage(){\n const a=hero;\n return [\n  ...heroTopStage(a),\n  canonArchiveBlock(a),\n  powerBlock(a,true),\n  bodyAndBloodBlock(a,true),\n  contractAndSkillBlock(a),\n  schoolAndBioBlock(a)\n ]\n}\n\n/* ==========================================================================\n   页签 2：在场页（已去除下方重复卡片网格！仅保留上方干净竖卡头像条，点击谁即切换谁的 BWIKI 立绘并展开谁的档案）\n   ========================================================================== */\nconst unusual=a=>!!a.记录判定&&a.记录判定!=='正常';\nfunction anomalyRow(a){\n return unusual(a)?row(stamp('世界记录 · '+a.记录判定,'crimson'),small('仍记得：'),...a.记得的人.map(n=>who(n,22))):null\n}\nfunction gapStamp(a){\n const n=total(a);if(n==null)return stamp('战力未明');\n const f=n/Math.max(1,total(hero));\n return stamp('对主角 '+(f>=3?'碾压':f>=1.4?'占优':f>=.72?'均势':'受制')+' · '+(f>100?fmt(f):f.toFixed(2))+'×',f>=1.4?'crimson':f<.72?'jade':'ochre')\n}\nfunction relationDetail(a){\n const r=a.关系;\n return [\n  box('grid2',\n   caliper('好感 · '+r.好感阶段,r.好感,'crimson',sign(r.好感),null,200),\n   caliper('信任',r.信任,'jade',sign(r.信任),null,100),\n   caliper('情意',r.情意??0,'ochre',r.情意==null?'未定':String(r.情意)),\n   caliper('羁绊 · '+r.羁绊阶段,r.羁绊,'slate',String(r.羁绊))\n  ),\n  row(small('关系定位'),...tags(r.关系,'ochre'),gapStamp(a),stamp('战力 '+powerText(a))),\n  anomalyRow(a),\n  r.记忆.length?slip('ochre',small('共同记忆录'),...r.记忆.map(m=>copy('· '+m))):empty('暂无共同记忆')\n ]\n}\nfunction fullNpcDossier(a){\n const base=kv({所在位置:a.位置||'未知',生死判定:a.生死判定||'存活',最后出场:a.最后出场?'卷 '+a.最后出场:'当前在场',世界记录:a.记录判定||'正常'});\n if(a.表面){\n  return [\n   ...relationDetail(a),base,\n   slip('ochre',between(heading('表层公开档案'),stamp('未揭晓遮罩','ochre')),\n    kv({公开姓名:a.姓名,公开身份:a.种属,表层战力评估:a.公开档>=0?pad(a.公开档)+' · '+canon.titles[a.公开档]+' ('+powerText(a)+')':a.公开文本}),\n    small('深层血统、言灵序列与真实底牌尚未在剧情中揭晓。'))\n  ]\n }\n return [\n  ...relationDetail(a),base,\n  kv({形态:a.形态,成长期:a.成长期,世代:a.世代,血裔:list(a.血裔),人格:a.人格,现实存在:a.现实存在,共享定位:a.共享定位,知情者:list(a.知情者),随身资产:list(a.随身资产)}),\n  ...partsForNpc(a),\n  a.宿命事件?.length?slip('crimson',heading('关联宿命事件'),...a.宿命事件.map(copy)):null\n ]\n}\nfunction affectionBar(fav){\n const neg=fav<0;\n const w=neg?clip(Math.abs(fav)/2,6,100):clip(fav<=100?fav*0.88:88+(fav-100)*0.12,4,100);\n return h('span',{class:'lz-affbar','aria-hidden':'true'},\n  h('i',{style:{'--lz-v':w+'%','--lz-bar':neg?'#7D1D1D':'var(--lz-coral)'}}),\n  h('em',{style:{'--lz-tip':w+'%','--lz-bar':neg?'#7D1D1D':'var(--lz-coral)'}})\n )\n}\n\nfunction deckThumb(a,isActive,onPick){\n return h('button',{\n  type:'button',class:'lz-deck-card','aria-pressed':String(isActive),\n  'data-peer-card':a.姓名,title:'点击切换立绘并查看 '+a.姓名+' 完整档案',\n  onclick:onPick\n },\n  avatar(a,null,'card'),\n  h('span',{class:'lz-deck-name'},a.姓名)\n )\n}\n\nfunction presentPage(){\n const list=present();\n const loc=st.地图.当前位置.地点ID||st.时空.地点;\n if(!list.length)return [masthead('在场同行 · 0 人',loc,'当前场景暂无同行者'),empty('这里暂时只有你独自行动。')];\n\n if(!list.some(p=>p.姓名===ui.focusPeer))ui.focusPeer=list[0].姓名;\n const focusInfoWrap=h('div',{style:{display:'grid',gap:'12px'}});\n const dossierId='lz-active-peer-dossier';\n const dossierWrap=h('div',{id:dossierId,class:'lz-active-dossier'});\n let toggleBtn=null,toggleLabel=null;\n\n const stripEl=bindDragScroll(h('div',{class:'lz-deck-strip','aria-label':'在场人物选择卡条'},\n  list.map(p=>deckThumb(p,p.姓名===ui.focusPeer,()=>{\n   if(ui.focusPeer===p.姓名){\n    // 再次点击当前已选人物：原地切换展开/收起其详细档案，不重刷图片节点\n    toggleDossier(p)\n   }else{\n    // 点击另一名人物：保留竖卡 DOM 实现丝滑弹簧缩放过渡，同时切换右侧全身立绘并展开对应档案\n    ui.focusPeer=p.姓名;\n    ui.expanded.add('在场-open:'+p.姓名);\n    updateStage();\n    renderFocus()\n   }\n  }))\n ));\n const stageWrap=box('left-stage',h('div',{class:'lz-deck-stage'},stripEl,focusInfoWrap));\n\n const syncDossier=cur=>{\n  const slot='在场-open:'+cur.姓名;\n  const isExpanded=ui.expanded.has(slot);\n  if(toggleBtn&&toggleLabel){\n   toggleBtn.setAttribute('aria-expanded',String(isExpanded));\n   toggleLabel.textContent=(isExpanded?'收起 ':'展开 ')+cur.姓名+' 的完整档案（关系四维 / 记忆 / 能力明细）';\n  }\n  dossierWrap.hidden=!isExpanded;\n  if(isExpanded){\n   dossierWrap.replaceChildren(\n    between(h('h3',{style:{fontSize:'17px'}},cur.姓名+' · 详细卷宗'),btn('收起卷宗',()=>toggleDossier(cur),'btn')),\n    ...fullNpcDossier(cur)\n   )\n  }else{\n   dossierWrap.replaceChildren()\n  }\n };\n\n const toggleDossier=cur=>{\n  const slot='在场-open:'+cur.姓名;\n  if(ui.expanded.has(slot))ui.expanded.delete(slot);\n  else ui.expanded.add(slot);\n  syncDossier(cur)\n };\n\n const renderFocus=()=>{\n  const cur=list.find(p=>p.姓名===ui.focusPeer)||list[0];\n  for(const card of stripEl.querySelectorAll('.lz-deck-card')){\n   card.setAttribute('aria-pressed',String(card.dataset.peerCard===cur.姓名))\n  }\n  const slot='在场-open:'+cur.姓名;\n  const isExpanded=ui.expanded.has(slot);\n  const spSpell=!cur.表面&&entries(cur.言灵||{})[0];\n  const roleLine=cur.表面?(cur.种属+' (未揭晓遮罩)'):[(cur.评级&&cur.评级!=='未知'?cur.评级+'级':'')+cur.种属,cur.处境||cur.关系.关系?.[0]].filter(Boolean).join(' · ');\n  const quote=cur.关系.记忆?.at(-1)||cur.处境||'静默同行，等待下一步行动指令。';\n  const favLabel=(cur.关系.好感<0?'敌意 ':'好感 ')+sign(cur.关系.好感)+' · '+cur.关系.好感阶段;\n\n  toggleLabel=h('span',{},(isExpanded?'收起 ':'展开 ')+cur.姓名+' 的完整档案（关系四维 / 记忆 / 能力明细）');\n  toggleBtn=btn([toggleLabel,ico('down')],()=>toggleDossier(cur),'dossier-toggle',{'aria-expanded':String(isExpanded),'aria-controls':dossierId});\n\n  const peerSkins=skinsForActor(cur);\n  const peerCurSkin=activeSkinOf(cur);\n  const peerSkinSlot='在场-skin:'+cur.姓名;\n  const peerSkinOpen=ui.expanded.has(peerSkinSlot);\n  const peerSkinStripId='lz-peer-skins';\n  const peerSkinStrip=bindDragScroll(h('div',{id:peerSkinStripId,class:'lz-skin-inline',hidden:!peerSkinOpen},\n   ...peerSkins.map(sk=>{\n    const img=h('img',{alt:sk.skin,referrerpolicy:'no-referrer'});\n    loadImgWithFallback(img,ghUrls(sk.avatarRel));\n    return h('button',{\n     type:'button',class:'lz-skin-mini','aria-pressed':String(peerCurSkin?.id===sk.id&&!ownFaceOf(cur).url),\n     title:sk.label+'（点击同步切换头像与全身立绘）',\n     onclick:()=>setActorSkin(cur,sk.id)\n    },h('span',{},img),h('small',{},sk.skin))\n   }),\n   quickLocalAvatarBtn(cur,'本地换头像'),\n   btn('皮肤管理 →',()=>{ui.skinActor=faceKey(cur);open('设置')},'btn')\n  ));\n  const peerSkinBtn=btn(peerSkins.length>1?'皮肤 · '+(peerCurSkin?.skin||'默认')+' ('+peerSkins.length+')':'换头像/皮肤',e=>{\n   const next=peerSkinStrip.hidden;\n   peerSkinStrip.hidden=!next;\n   e.currentTarget.setAttribute('aria-expanded',String(next));\n   if(next)ui.expanded.add(peerSkinSlot);else ui.expanded.delete(peerSkinSlot)\n  },'stamp',{'data-tone':'ochre','aria-expanded':String(peerSkinOpen),'aria-controls':peerSkinStripId});\n\n  focusInfoWrap.replaceChildren(\n   between(\n    h('div',{class:'lz-sig-head'},h('h2',{style:{fontSize:'26px'}},cur.姓名),h('span',{class:'lz-signature',style:{fontSize:'27px'}},signatureOf(cur))),\n    row(peerSkinBtn,stamp(favLabel,cur.关系.好感<0?'ink':'crimson'),gapStamp(cur))\n   ),\n   peerSkinStrip,\n   small(roleLine+(unusual(cur)?' · 世界记录'+cur.记录判定:'')),\n   affectionBar(cur.关系.好感),\n   copy('「'+quote+'」'),\n   box('specs',\n    specItem('DESCENT','血统',cur.表面?cur.种属:(cur.评级&&cur.评级!=='未知'?cur.评级+'级 · ':'')+cur.种属),\n    specItem('POWER','战力',powerText(cur)),\n    specItem('KOTODAMA','言灵',cur.表面?'未揭晓遮罩':spSpell?(spSpell[1].名称||spSpell[0]):'未公开',true),\n    specItem('BOND','羁绊',cur.关系.羁绊阶段+' ('+cur.关系.羁绊+')',true)\n   ),\n   toggleBtn\n  );\n  syncDossier(cur)\n };\n\n renderFocus();\n return [\n  masthead('在场同行 · '+list.length+' 人',loc,'点击人物竖卡即切换全身立绘并展开对应档案'),\n  stageWrap,\n  dossierWrap\n ]\n}\n\n/* ==========================================================================\n   页签 3：名册（人物志 · 搜索筛选 · 异常世界记录 · 退场归档）\n   ========================================================================== */\nfunction rosterPage(){\n const pool=vals(people),archivedPool=vals(records);\n const groups=Array.from(new Set(pool.flatMap(a=>[...(a.血裔||[]),...(a.关系?.关系||[]).slice(1),(a.处境||'').split(' · ')[0]]).filter(Boolean)));\n const filters=[['all','全部人物'],['here','当前在场'],['odd','异常世界记录']];\n const fmtActorSub=(a,archived=false)=>{\n  const head=a.表面?a.种属:(a.评级&&a.评级!=='未知'?a.评级+'级':'')+a.种属;\n  const tail=archived?'卷 '+a.最后出场+' 归档':a.处境||a.位置||'行踪未明';\n  if(!tail||head===tail||head.endsWith('· '+tail)||head.endsWith('·'+tail))return head;\n  return head+' · '+tail\n };\n const rowFor=(a,archived=false)=>fold(\n  box('personrow',\n   avatar(a,42,'peer'),\n   box('grow',\n    h('strong',{},a.姓名),\n    small(fmtActorSub(a,archived))\n   ),\n   box('personmeta',\n    stamp('战力 '+powerText(a)),\n    stamp(archived?a.生死判定:unusual(a)?a.记录判定:a.在场?'在场':'离场',unusual(a)?'crimson':a.在场?'jade':''),\n    sp('crimson',sign(a.关系.好感)+' · '+a.关系.好感阶段)\n   )\n  ),\n  [\n   archived?kv({最后出场:'卷 '+a.最后出场,生死判定:a.生死判定,关系结局:a.关系.羁绊阶段+' · '+list(a.关系.关系)}):null,\n   ...fullNpcDossier(a)\n  ],\n  (archived?'arc:':'book:')+a.姓名\n );\n const nodes=pool.map(a=>rowFor(a)),retired=archivedPool.map(a=>rowFor(a,true)),none=empty('没有匹配筛选条件的人物档案。');\n const apply=()=>{\n  const query=ui.search.trim().toLowerCase();\n  const match=a=>[a.姓名,a.种属,a.处境,...(a.血裔||[]),...(a.关系?.关系||[])].join(' ').toLowerCase().includes(query)\n   &&(!ui.group||[...(a.血裔||[]),...(a.关系?.关系||[]),(a.处境||'').split(' · ')[0]].includes(ui.group))\n   &&(ui.filter==='all'||(ui.filter==='here'?a.在场:unusual(a)));\n  nodes.forEach((n,i)=>n.hidden=!match(pool[i]));\n  retired.forEach((n,i)=>n.hidden=!match(archivedPool[i]));\n  none.hidden=nodes.some(n=>!n.hidden)\n };\n const input=h('input',{type:'search',placeholder:'检索姓名、身份、关系或血裔…','aria-label':'搜索人物',value:ui.search,oninput:e=>{ui.search=e.target.value;apply()}});\n const filterBar=row(...filters.map(([id,label])=>btn(label,e=>{\n  ui.filter=id;for(const c of filterBar.children)c.setAttribute('aria-pressed',String(c===e.currentTarget));apply()\n },'btn',{'aria-pressed':String(ui.filter===id)})));\n apply();\n return [\n  masthead('人物名册 · '+(pool.length+archivedPool.length)+' 卷',present().length+' 人在场','未揭晓角色自动启用表层遮罩'),\n  section('档案检索与阵营名录',pool.length+' 份现行档案','crimson',\n   box('search',input,select([['','全部阵营与血裔'],...groups.map(g=>[g,g])],ui.group,'阵营与血裔',v=>{ui.group=v;apply()})),\n   filterBar,\n   h('div',{style:{display:'grid',gap:'2px'}},nodes,none)\n  ),\n  section('退场与历史归档',retired.length+' 份归档记录','slate',\n   fold('展开归档名册 · '+retired.length,retired.length?retired:empty('暂无归档人物'),'archived-list'))\n ]\n}\n\n/* ==========================================================================\n   页签 4：编年（时空世界线 · 轮回读档 · 原作篇幕 · 蝴蝶效应 · 诺玛终端）\n   ========================================================================== */\nfunction panelEdit(fn,line){\n if(view.snapshot){host.say('历史快照为只读状态，请先回到最新楼层。');return}\n host.edit(fn,line)\n}\nfunction effectsList(o,permanent){\n return lines(o,(k,v)=>slip(permanent?'ochre':'crimson',\n  between(heading(k),stamp(permanent?'永久改写':v.收束?'已收束':'扩散中',permanent?'ochre':'crimson')),\n  kv({起因:v.起因,影响卡号:v.影响卡号,说明:v.说明,结果:v.结果||'待定'}),\n  row(...v.人物.map(n=>who(n)))\n ),'当前无已登记的线束偏移')\n}\nfunction canonPage(){\n const t=st.时空,g=st.原作指导,p=g.定位,x=g.基准,r=st.轮回,term=st.终端,f=st.天机;\n host.canonDetails?.ensure?.();\n const actDet=host.canonDetails?.act?.(p.幕ID)||null;\n const acts=entries(canon.stages).filter(([k])=>k.startsWith(t.当前卷+'/'));\n const sel=select([['','跟随当前事件自动定位'],...acts.map(([k,v])=>[k,k+(st.设置.沉浸遮罩&&k!==p.幕ID?'':' · '+v[1])])],g.手动锁幕,'手动选择篇幕',()=>{});\n sel.disabled=!!view.snapshot;\n const lock=fold('手动选幕控制 · '+(g.手动锁幕||'自动跟随'),[\n  sel,\n  row(\n   btn('应用选幕',()=>panelEdit(s=>{s.原作指导.手动锁幕=sel.value},'更新手动锁幕'),'btn',{disabled:view.snapshot}),\n   btn('解除锁幕',()=>panelEdit(s=>{s.原作指导.手动锁幕=''},'恢复自动定位'),'btn',{disabled:view.snapshot})\n  )\n ],'act-lock');\n const rows=p.事件表.map(([id,title,status])=>{\n  const e=canon.event.get(id),due=p.到期.includes(id);\n  const det=host.canonDetails?.event?.(id)||null;\n  const hidden=st.设置.沉浸遮罩&&status==='未发生'&&!due;\n  const tone=status==='已发生'?'jade':status==='无法发生'?'crimson':status==='已改写'?'ochre':'';\n  const startDay=e?.日期||e?.开始日;\n  const endDay=e?.结束日&&e?.结束日!==startDay?e.结束日:undefined;\n  const placeStr=e?.场景||(Array.isArray(e?.候选地点)?e.候选地点.join(' · '):'');\n  const detailNodes=[];\n  if(hidden){\n   detailNodes.push(\n    kv({事件卡号:id,起始日:startDay,结束日:endDay,轮回段:e?.轮回段,时层:e?.时层,当前状态:'未解锁（沉浸遮罩保护中）'}),\n    slip('ochre',between(\n     small('为避免剧透，后续未发生事件的具体场景、人物与经过已折叠隐藏。'),\n     btn('关闭遮罩查看具体事件',()=>panelEdit(s=>{s.设置.沉浸遮罩=false},'关闭未发事件沉浸遮罩'),'btn',{disabled:view.snapshot})\n    ))\n   );\n  }else{\n   detailNodes.push(kv({\n    事件卡号:id,\n    起始日:startDay,\n    结束日:endDay,\n    轮回段:e?.轮回段,\n    时层:det?.时层||e?.时层,\n    关联地点:placeStr||undefined,\n    当前焦点:p.当前事件===id?'是':undefined\n   }));\n   if(det){\n    if(det.场景)detailNodes.push(slip('slate',b('具体场景'),copy(det.场景)));\n    if(det.在场列表?.length)detailNodes.push(slip('jade',b('在场人物与动向'),...det.在场列表.map(line=>copy('• '+line))));\n    if(det.经过列表?.length)detailNodes.push(slip('crimson',b('事件详细经过'),...det.经过列表.map(line=>copy(line))));\n    if(det.关键台词)detailNodes.push(slip('ochre',b('关键台词'),copy(det.关键台词)));\n    if(det.情绪与关系||det.战力与机制)detailNodes.push(kv({情绪与关系:det.情绪与关系||undefined,战力与机制:det.战力与机制||undefined}));\n    if(det.结果与伏笔)detailNodes.push(slip('ochre',b('结果与伏笔'),copy(det.结果与伏笔)));\n   }else if(host.canonDetails&&!host.canonDetails.ready()){\n    detailNodes.push(small('正在从绑定世界书《龙族Prime》加载具体事件详案（若尚未导入世界书，可在「设置 → 远程热更新」一键安装）…'));\n   }\n  }\n  return h('div',{'data-due':String(due)},fold([\n   stamp(({'未发生':'○ 未发','已发生':'✓ 已发','已改写':'↗ 改写','无法发生':'× 断绝'})[status]||status,tone),\n   sp('grow',hidden?'后续未解锁事件（沉浸遮罩 · 点击可解锁）':title),\n   due?stamp('当前到期','crimson'):null\n  ],detailNodes,'event:'+id))\n });\n const recent=(host.history?.(view.floor)||[]).filter(z=>z.orders?.指令==='读档').at(-1);\n const normaActor={姓名:'诺玛 EVA',原作ID:'诺玛 EVA',种属:'学院主控 AI',评级:'超限',表面:false};\n\n return [\n  masthead('时空编年 · 卷'+t.当前卷,t.日期+' '+t.时刻,'世界 '+t.世界+' · '+t.时层),\n  section('时空坐标与世界线',t.正典分支+' · '+(g.已完结?'已完结':p.待分支?'待分支':p.自由间期?'自由间期':'主线推进中'),'crimson',\n   row(stamp(t.日期+' '+t.时刻,'ink'),stamp('世界 '+t.世界,'ochre'),stamp(t.时层,'jade'),stamp(t.轮回段)),\n   kv({当前地点:t.地点,场景日期:t.场景日期,跳时总结:t.跳时总结,开局卡号:g.开局卡号,推进游标:g.游标,定位卡号:g.定位卡号,跳时指令:g.跳时,跳至目标:g.跳至,待转场:p.待转场||'无'})\n  ),\n  (/读档|γ/.test(t.时层)||t.世界==='γ'||r.尝试||r.指令!=='无')?section('轮回读档观测','指令状态：'+(r.指令==='无'?'已结算':r.指令),'crimson',\n   between(h('strong',{class:'lz-num'},'第 '+r.尝试+' 次轮回'),stamp('上次跳过 '+(recent?.orders.跳过次数||0)+' 次','ochre')),\n   caliper('精神轮回疲劳',r.疲劳,'crimson',pct(r.疲劳)),\n   kv({读档锚点:r.锚点,外界时间:r.外界日期+' '+r.外界时刻,本次跳过:r.跳过次数,跨轮物资:r.跨轮物资,保留线索:r.保留线索,检查点:r.快照?.时空?'已建立':'未建立'}),\n   row(small('跨轮记忆资格'),...r.记忆资格.map(n=>who(n)))\n  ):null,\n  section((p.当前篇||'当前篇幕')+' · '+(p.当前幕||'自由行动'),p.幕ID||'无幕ID','ochre',\n   between(\n    small('下一幕预告：'+(st.设置.沉浸遮罩?'沉浸遮罩已隐藏':p.下一幕名||'待转场')),\n    row(\n     btn(st.设置.沉浸遮罩?'显露未发事件':'开启防剧透遮罩',()=>panelEdit(s=>{s.设置.沉浸遮罩=!s.设置.沉浸遮罩},(st.设置.沉浸遮罩?'关闭':'开启')+'未发事件沉浸遮罩'),'btn',{disabled:view.snapshot}),\n     stamp(g.手动锁幕?'手动锁幕':'自动定位','ink')\n    )\n   ),\n   actDet?.承接?slip('ochre',b('本幕前情承接'+(actDet.本幕时间?' · '+actDet.本幕时间:'')),copy(actDet.承接)):null,\n   g.关键抉择.length?row(small('关键抉择'),...tags(g.关键抉择,'crimson')):null,\n   lock,\n   box('time',rows.length?rows:empty('本幕暂无细分事件'))\n  ),\n  section('世界线要事基准','魔鬼契约与存在性核对','slate',\n   kv({路明非契约:x.路明非契约.实付份额+'/4 · 剩余 '+x.路明非契约.剩余份额,第四次交易:x.路明非契约.第四次,楚子航世界记录:x.楚子航记录,记得楚子航:x.记得楚子航}),\n   ...x.要事.map(t=>slip('ochre',copy(t))),\n   fold('已记录的退场名单',lines(x.死亡,(n,id)=>between(who(n),small(id))),'canon-deaths')\n  ),\n  section('蝴蝶效应与永久改写','扩散偏移 '+keys(st.蝴蝶效应).length+' 项 / 永久改写 '+keys(st.永久改写).length+' 项','crimson',\n   effectsList(st.蝴蝶效应,false),\n   effectsList(st.永久改写,true)\n  ),\n  section('诺玛终端与天机推演',term.状态+' · '+term.未读+' 条未读','slate',\n   slip('jade',\n    row(avatar(normaActor,46,'peer'),box('grow',heading('诺玛 · EVA 主控终端'),small(term.身份+' · 权限：'+list(term.权限))),stamp(term.未读+' 未读',term.未读?'crimson':'jade')),\n    kv({会话锚点:term.会话锚点,守夜人论坛:term.论坛锚点,当前命运节点:f.当前节点,父节点:f.父节点,推演分支:f.分支,推演锚点:f.推演锚点})\n   ),\n   fold('扩展挂载状态',[plainData(st.扩展),heading('扩展提示'),plainData(st.扩展提示)],'norma-ext')\n  )\n ]\n}\n\n/* ==========================================================================\n   页签 5：行程（精密制图舆图 · 实时路线 · 尼伯龙根特殊空间 · 人物行踪与足迹）\n   ========================================================================== */\nfunction mapPage(){\n const m=st.地图,pos=m.当前位置,v=m.当前行程,z=m.特殊空间,cam=ui.cam;\n if(cam.place!==pos.原文)Object.assign(cam,{place:pos.原文,layer:pos.地理参考点?'world':'local',region:'',chosen:'',x:0,y:0,z:1});\n const world=cam.layer==='world',w=1000,height=500;\n const known=canon.atlas.filter(([id,p,a,xy,secret])=>!secret||Object.hasOwn(m.已知地点,id)||pos.路径.includes(id));\n const focus=cam.region||pos.所属地图||pos.地点ID;\n const proj=([x,y])=>[(180+x)*w/360,(90-y)*height/180];\n const geo=new Map([...canon.geo,...entries(m.自定义地点).filter(([n,x])=>x.经度!=null&&x.纬度!=null&&(!x.秘密||m.已知地点[n])).map(([n,x])=>[n,[x.经度,x.纬度]])]);\n const coords=new Map(),local=new Map(known.map(([n,p,a,xy])=>[n,{parent:p,xy:geo.has(n)?null:xy}]));\n for(const [n,t] of entries(m.自定义地点))if(!t.秘密||m.已知地点[n])local.set(n,{parent:t.上级,xy:t.X!=null&&t.Y!=null?[t.X,t.Y]:null});\n const curr=pos.地点ID||pos.原文,me=world?pos.地理参考点:curr;\n if(world){\n  for(const [n,p] of geo)coords.set(n,proj(p));\n  if(me&&pos.经纬度)coords.set(me,proj(pos.经纬度))\n }else{\n  let i=0;const add=n=>{\n   const xy=n===focus&&n!==curr?null:local.get(n)?.xy;\n   const a=2.4*(++i);\n   coords.set(n,xy?[70+8.5*xy[0],46+4.02*xy[1]]:[500+355*Math.cos(a),255+160*Math.sin(a)])\n  };\n  for(const [n,t] of local)if(t.parent===focus||n===focus)add(n);\n  if(!cam.region||focus===pos.所属地图){for(const n of [curr,...pos.周边])if(!coords.has(n))add(n)}\n }\n if(!coords.has(cam.chosen))cam.chosen=coords.has(me)?me:(world?'':coords.keys().next().value);\n\n const surface=h('div',{class:'lz-map',tabindex:0,'aria-label':'行动舆图，滚轮或双指缩放，拖拽或方向键平移'});\n const geoEl=box('geo'),drawing=sv('svg',{viewBox:'0 0 1000 500','aria-hidden':'true'});\n geoEl.append(drawing);surface.append(geoEl);\n\n const isDark=barPolarityOf(prefs.theme)==='dark';\n let gridLines='';for(let i=0;i<=1000;i+=50)gridLines+='M'+i+' 0v500M0 '+i+'h1000';\n drawing.append(sv('path',{d:gridLines,fill:'none',stroke:isDark?'#20283A':'#CFD1D8','stroke-width':.75}));\n if(world){\n  drawing.append(sv('use',{href:'#lz-coast',transform:'scale(.8333333333)',fill:isDark?'#172031':'#F7F7F8',stroke:isDark?'#4F6084':'#7E818C','stroke-width':.85,'fill-rule':'evenodd'}));\n }else{\n  let blocks='';\n  for(let x=-150;x<=1150;x+=72)for(let y=-140;y<=655;y+=58){\n   const thickness=15+Math.abs((x*y)%19);\n   blocks+='M'+x+' '+y+'h63v48h-63zM'+(x+4)+' '+(y+4)+'h'+thickness+'v36h-'+thickness+'zM'+(x+thickness+9)+' '+(y+5)+'h'+(49-thickness)+'v17h-'+(49-thickness)+'z'\n  }\n  drawing.append(sv('g',{transform:'rotate(11 500 250)'},sv('path',{d:blocks,stroke:isDark?'#2A344B':'#CACCD4',fill:isDark?'#161D2C':'#F3F3F5','fill-rule':'evenodd'})));\n  const avenues='M-20 340Q330 100 515 260T1080 135 M145 -25 390 540M874 -10 668 520';\n  const roadCols=isDark?[['#313D58',15],['#1E2638',11],['#FF6B54',1.25]]:[['#B8BAC4',15],['#FFFFFF',11],['#FF5D47',1.2]];\n  for(const [color,sz] of roadCols)drawing.append(sv('path',{d:avenues,stroke:color,'stroke-width':sz,fill:'none',opacity:.85}))\n }\n\n const links=sv('g',{});drawing.append(links);\n const link=(n,t,live=false)=>{\n  if(n===t||!coords.has(n)||!coords.has(t))return;\n  const [x,y]=coords.get(n),[a,b]=coords.get(t),bend=Math.min(90,Math.hypot(a-x,b-y)*.24);\n  const d='M'+x+' '+y+'Q'+(x+a)/2+' '+Math.max(10,(y+b)/2-bend)+' '+a+' '+b;\n  const ink=live?'#FF6B54':(isDark?'#6C7CA0':'#525560');\n  links.append(sv('path',{d,stroke:ink,'vector-effect':'non-scaling-stroke','stroke-width':live?1.5:.9,opacity:live?.92:.45,fill:'none'}));\n  if(!animated())return;\n  links.append(sv('path',{d,stroke:ink,'vector-effect':'non-scaling-stroke','stroke-dasharray':'4 120','stroke-linecap':'round','stroke-width':live?3.2:2.2,fill:'none',class:'lz-flow'}))\n };\n const pins=[],zoomOut=small('1×'),status=row(),legend=small(''),title=world?'世界经纬舆图':'区域街廓示意 · '+(focus||pos.原文);\n const linked=host.layers(st);\n function curves(){\n  links.replaceChildren();if(!cam.lines)return;\n  if(world){\n   for(const route of [['古巴','芝加哥','格陵兰','伦敦','莫斯科','西伯利亚','东京','香港','长江三峡','北京','东京'],['纽约','伦敦','北京'],['伦敦','罗马','香港'],['东京','北海道']])\n    for(let i=1;i<route.length;i++)link(route[i-1],route[i],route[i]===me||route[i-1]===me);\n  }else{\n   const reached=[...coords.keys()].slice(0,1),unused=Array.from(coords.keys()).slice(1);\n   while(unused.length){\n    let min=Infinity,pair;\n    for(const n of reached)for(const t of unused){\n     const [x,y]=coords.get(n),[a,b]=coords.get(t),d=Math.hypot(x-a,y-b);if(d<min){min=d;pair=[n,t]}\n    }\n    link(...pair);reached.push(pair[1]);unused.splice(unused.indexOf(pair[1]),1)\n   }\n  }\n  if(cam.chosen!==me)link(me,cam.chosen,true);\n  if(v.状态==='在途')link(v.起点,v.目的地,true)\n }\n function selectPin(n,z=false){\n  cam.chosen=n;status.replaceChildren();\n  const loc=geo.get(n);\n  append(status,b(n||'区域概览'),small(world&&loc?Math.abs(loc[1]).toFixed(2)+'°'+(loc[1]>=0?'N':'S')+' '+Math.abs(loc[0]).toFixed(2)+'°'+(loc[0]>=0?'E':'W'):world?'可切至区域示意':'局部坐标'),n&&n===me?stamp('当前所在','crimson'):null);\n  if(n&&[...local.values()].some(x=>x.parent===n)&&n!==cam.region)append(status,btn('查看下级区域',()=>setLayer('local',n)));\n  if(!world&&cam.region&&local.get(focus)?.parent)append(status,btn('返回上级',()=>setLayer('local',local.get(focus).parent)));\n  legend.textContent=visibleText(linked.filter(p=>n&&p.地点.includes(n)).map(p=>p.名称).slice(0,5).join(' · '));\n  curves();if(z)center(n);else drawMap()\n }\n function drawMap(){\n  const width=surface.clientWidth,hgt=surface.clientHeight;if(width<1||hgt<1)return;\n  const base=Math.min(width/1000,hgt/500),s=base*cam.z;\n  const mx=Math.max(0,500*s-width*.45),my=Math.max(0,250*s-hgt*.45);\n  cam.x=clip(cam.x,-mx,mx);cam.y=clip(cam.y,-my,my);\n  const x=width/2-500*s+cam.x,y=hgt/2-250*s+cam.y;\n  geoEl.style.cssText='width:1000px;height:500px;transform:translate('+x+'px,'+y+'px) scale('+s+')';\n  const occupied=[],centers=[];\n  const weight=n=>n===cam.chosen?3:n===me?2:0;\n  for(const [n,el] of pins.slice().sort((a,b)=>weight(b[0])-weight(a[0]))){\n   const [u,v2]=coords.get(n),xx=x+u*s,yy=y+v2*s;\n   el.hidden=xx<0||yy<0||xx>width||yy>hgt||(!weight(n)&&centers.some(([l,t])=>Math.hypot(l-xx,t-yy)<13));\n   if(el.hidden)continue;\n   centers.push([xx,yy]);el.style.left=xx+'px';el.style.top=yy+'px';\n   el.setAttribute('aria-pressed',String(n===cam.chosen));\n   const a=el.firstElementChild,len=6+n.length*6.5,off=clip(xx,len,width-len)-xx;\n   a.style.transform='translateX('+off+'px)';a.style.top=yy<28?'18px':'-18px';\n   const hide=!weight(n)&&occupied.some(([l,t,r])=>Math.abs(l-xx)<len+r&&Math.abs(yy-t)<22);\n   a.style.display=hide?'none':'block';if(!hide)occupied.push([xx,yy,len])\n  }\n  zoomOut.textContent=round(cam.z)+'×'\n }\n function zoom(f,x=0,y=0){\n  const before=cam.z;cam.z=clip(cam.z*f,1,15);\n  cam.x=cam.z===1?0:x+(cam.x-x)*cam.z/before;cam.y=cam.z===1?0:y+(cam.y-y)*cam.z/before;drawMap()\n }\n function center(n){\n  if(!coords.has(n))return;\n  const [x,y]=coords.get(n);cam.z=Math.max(2,cam.z);const s=Math.min(surface.clientWidth/1000,surface.clientHeight/500)*cam.z;\n  cam.x=(500-x)*s;cam.y=(250-y)*s;drawMap()\n }\n function setLayer(layer,region=''){\n  Object.assign(cam,{layer,region,z:1,x:0,y:0,chosen:''});drawPage(true)\n }\n for(const n of coords.keys()){\n  const p=btn(h('span',{},n),()=>selectPin(n),'pin',{'data-me':String(n===me),title:n,'aria-label':n});\n  surface.append(p);pins.push([n,p])\n }\n const reset=()=>{Object.assign(cam,{x:0,y:0,z:1});drawMap()};\n surface.append(box('map-btns',zoomOut,ib('minus','缩小',()=>zoom(1/1.5)),ib('plus','放大',()=>zoom(1.5)),ib('target','回到当前地点',()=>{if(!coords.has(me))setLayer('local');else selectPin(me,true)}),ib('map','全图',reset)));\n\n const pointers=new Map();let from,drag=false;\n const xy=e=>{const r=surface.getBoundingClientRect();return [e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2]};\n const get=()=>{const [a,b]=pointers.values();return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]:[a[0],a[1],0]};\n surface.onpointerdown=e=>{if(e.target.closest('.lz-map-btns'))return;drag=false;pointers.set(e.pointerId,xy(e));from=get()};\n surface.onpointermove=e=>{\n  if(!pointers.has(e.pointerId))return;\n  pointers.set(e.pointerId,xy(e));const [x,y,d]=get(),[a,b,g]=from;\n  if(!drag&&Math.hypot(x-a,y-b)<4&&!g)return;\n  surface.setPointerCapture(e.pointerId);drag=true;cam.x+=x-a;cam.y+=y-b;if(g&&d)zoom(d/g,x,y);else drawMap();from=[x,y,d]\n };\n surface.onpointercancel=surface.onpointerup=e=>{pointers.delete(e.pointerId);if(pointers.size)from=get()};\n surface.addEventListener('click',e=>{if(drag&&e.detail&&e.target.closest('.lz-pin'))e.stopPropagation()},true);\n surface.addEventListener('wheel',e=>{if(!e.ctrlKey&&(cam.z===1&&e.deltaY>0||cam.z===15&&e.deltaY<0))return;e.preventDefault();zoom(Math.exp(-clip(e.deltaY,-180,180)*.003),...xy(e))},{passive:false});\n surface.ondblclick=e=>{if(!e.target.closest('button'))zoom(1.8,...xy(e))};\n surface.onkeydown=e=>{if(e.target!==surface)return;const d={ArrowLeft:[30,0],ArrowRight:[-30,0],ArrowUp:[0,30],ArrowDown:[0,-30]}[e.key];if(d){e.preventDefault();cam.x+=d[0];cam.y+=d[1];drawMap()}if('+-='.includes(e.key))zoom(e.key==='-'?.7:1.4)};\n const ro=new ResizeObserver(drawMap);ro.observe(surface);geoCleanup=()=>ro.disconnect();\n\n const choose=select([...(world&&!me?[['','选择城市']]:[]),...Array.from(coords.keys(),n=>[n,n])],cam.chosen,'地图地点',n=>selectPin(n,true));\n surface.addEventListener('click',()=>{choose.value=cam.chosen});\n selectPin(cam.chosen);\n\n return [\n  masthead('行程舆图',pos.原文,pos.定位精度),\n  section('全球与街廓导航系统',title,'slate',\n   between(group([['world','世界舆图'],['local','区域示意']],cam.layer,val=>setLayer(val)),btn('航线联络网',e=>{cam.lines=!cam.lines;e.currentTarget.setAttribute('aria-pressed',String(cam.lines));curves()},'btn',{'aria-pressed':String(cam.lines)})),\n   surface,\n   box('search',choose,btn('聚焦坐标',()=>center(cam.chosen))),\n   between(status,legend)\n  ),\n  section('当前位置与机动行程',v.状态+' · '+(pos.楼层||'地面层'),'ochre',\n   copy(pos.路径.join('　›　')),\n   row(small('周边可达：'),...pos.周边.map(n=>btn(n,()=>{const p=local.get(n);Object.assign(cam,{layer:'local',region:p?.parent||'',chosen:n,x:0,y:0,z:1});drawPage(false)}))),\n   caliper('行程推进 · '+(v.起点||curr)+' → '+(v.目的地||'原地驻留')+' ('+v.已行分钟+'/'+v.预计分钟+' min)',pos.行程进度??0,'ochre',pos.行程进度==null?'驻留':pct(pos.行程进度)),\n   kv({交通工具:v.交通工具,载具内:v.载具内,路线:v.路线,地理参考点:pos.地理参考点,环境:pos.环境,环境变化:m.环境变化,所属地图:pos.所属地图,定位提示:m.定位提示,上级提示:m.上级提示})\n  ),\n  section('特殊空间（尼伯龙根）与人物行踪',z.名称?'已进入 '+z.名称:'现实表层空间','crimson',\n   z.名称?slip('crimson',between(heading(z.名称),stamp('异空间生效','crimson')),kv({入口:z.入口,出口:z.出口,内部位置:z.内部位置})):empty('当前未处于尼伯龙根或特殊封闭空间。'),\n   lines(m.人物行踪,(k,q)=>box('rule',between(who(k,28),sp('grow',q.地点),small(q.日期+' · '+q.来源))),'暂无外部人物行踪情报'),\n   fold('探索足迹与已知标点',[\n    lines(m.探索足迹,(n,q)=>slip('ochre',between(b(n),stamp('到访 '+q.次数+' 次','ochre')),small('初访 '+q.首次+'　最近 '+q.最近),copy(q.回忆))),\n    plainData(Object.fromEntries(entries(m.标记).filter(([,val])=>val.可见))),\n    kv(m.已知地点),kv(m.地点状态),\n    plainData(Object.fromEntries(entries(m.自定义地点).filter(([n,p])=>!p.秘密||m.已知地点[n])))\n   ],'map-footprints')\n  )\n ]\n}\n\n/* ==========================================================================\n   页签 6 / 7 / 8 / 9 / 10：行囊 · 社团 · 修行 · 命数 · 交锋\n   ========================================================================== */\nfunction walletGrid(w){\n return box('grid3',entries({...w,...w.其他}).filter(([k])=>k!=='其他').map(([k,v])=>slip('ochre',small(k),sp('money',Number(v).toLocaleString('en-US',{maximumFractionDigits:2})))))\n}\nfunction bagRows(o){\n return lines(o,(k,v)=>box('rule',\n  between(row(b(k),quality(v.品质),stamp(v.类别),v.跨轮?stamp('跨轮保留','crimson'):null),b(v.数量+' '+v.单位)),\n  v.说明?copy(v.说明):null\n ),'行囊空置')\n}\nfunction bagPage(){\n const a=st.专项资产;\n const hist=(host.history?.(view.floor)||[]).flatMap(x=>entries(x.orders?.调拨).map(([k,v])=>[x.id,k,v,x.stat_data.结算.记录.some(t=>t===k+' 已调拨')?'已完成':'未完成']));\n const trans=(id,n,q,status)=>slip('slate',between(b(n),stamp('第 '+id+' 层 · '+status)),heading(q.来源+' → '+q.去向),kv({物资:q.物品||q.币种,数量:q.数量,事由:q.事由}));\n return [\n  masthead('随身行囊与资产',keys(st.行囊).length+' 种物资','卡塞尔学分 '+hero.学籍.学分),\n  section('多币种现钞与账户','独立分账核算','ochre',walletGrid(st.钱包)),\n  section('黑卡与专项配额','学院及家族授信','crimson',\n   box('grid2',lines(a.黑卡,(k,v)=>slip(v.有效?'ochre':'crimson',\n    between(heading(k),stamp(v.有效?'有效':'冻结',v.有效?'jade':'crimson')),\n    row(who(v.持卡人),small(v.发行+' · '+v.用途)),\n    caliper(v.币种+'额度',v.额度?100*v.已用/v.额度:0,'ochre',fmt(v.已用)+' / '+(v.额度==null?'无限额':fmt(v.额度)))\n   ),'暂无黑卡')),\n   kv({...a.支票,...a.权限配额})\n  ),\n  section('随身行囊物资',keys(st.行囊).length+' 项条目','slate',bagRows(st.行囊)),\n  section('佩带与收纳武装',keys(hero.装备).length+' 件炼金/常规装备','ochre',equipmentList(hero)),\n  section('魔鬼契约交易与物资调拨','履约及跨层流水','crimson',\n   lines(st.交易,(k,v)=>slip('crimson',\n    between(heading(k),stamp(v.履约,'crimson')),\n    row(who(v.对象),stamp(v.契约),stamp(v.代价类型+' · '+v.份额+' 份','ochre')),\n    kv({要求:v.要求,内容:v.内容,代价:v.免费?'免收':v.代价,已接受:v.接受,接受依据:v.接受依据,已开启:v.已开启,部分应付:v.部分应付,支付结果:v.支付结果||'未支付',已结算:v.已结算}),\n    v.隐藏条款?small('注：存在未公开附加条款'):null\n   ),'暂无契约交易账目'),\n   entries(st.调拨).map(([k,v])=>trans(view.floor,k,v,'待结算')),\n   hist.length?hist.reverse().map(x=>trans(...x)):null\n  )\n ]\n}\n\nfunction orgPage(){\n const all=keys(st.组织);\n if(!all.length)return [masthead('所属社团与组织','暂无归属'),empty('当前尚未加入或创建任何社团组织。')];\n const n=all.includes(ui.org)?ui.org:all[0],a=st.组织[n];\n const task=(k,v)=>slip('ochre',\n  between(heading(k),stamp(v.状态,'ink')),\n  caliper('推进进度',v.进度,'ochre',pct(v.进度)),\n  copy(v.说明),\n  row(small('负责人：'),who(v.负责人||'待定'),small('参与：'),...v.参与者.map(p=>who(p))),\n  kv({开始:v.开始||'待定',到期:v.到期||'未定',预算:fmt(v.预算),结果:v.结果,...v.材料})\n );\n return [\n  masthead('社团与组织 · '+n,a.类型,a.职位||a.身份),\n  all.length>1?group(all.map(s=>[s,s]),n,v=>{ui.org=v;drawPage(false)}):null,\n  section('组织态势与权责',a.自建?'自建势力':'编制所属','crimson',\n   row(stamp(a.身份),stamp(a.职位,'ink'),...tags(a.权限,'ochre')),\n   box('grid2',caliper('组织影响力',a.影响力,'crimson',pct(a.影响力)),caliper('内部凝聚力',a.凝聚力,'jade',pct(a.凝聚力))),\n   kv(a.内部局势)\n  ),\n  section('人事骨干名录',keys(a.人事).length+' 名在册骨干','ochre',\n   box('grid2',lines(a.人事,(k,v)=>slip('ochre',\n    between(who(k,34),stamp(v.职务,'crimson')),\n    row(stamp(v.派系),stamp(v.状态),...tags(v.权限)),\n    caliper('忠诚度',v.忠诚,'jade',pct(v.忠诚))\n   )))\n  ),\n  section('据点 · 工程 · 任务','战略设施与在办事项','slate',\n   box('grid2',lines(a.据点,(k,v)=>slip('slate',between(heading(k),stamp('等级 '+v.等级,'ochre')),kv({地点:v.地点,设施:v.设施,控制者:v.控制者})))),\n   lines(a.工程,task,'暂无在建工程'),\n   lines(a.任务,task,'暂无组织任务')\n  ),\n  section('组织公库与仓库','上次结算：'+(a.上次结算||'未结算'),'ochre',\n   walletGrid(a.公库),\n   row(small('每日收支：'),...entries(a.每日收支).map(([k,v])=>stamp(k+' '+sign(v),v<0?'crimson':'jade'))),\n   bagRows(a.仓库)\n  )\n ]\n}\n\nfunction trainPage(){\n const logs=host.history?.(view.floor)||[],all=logs.flatMap(x=>entries(x.orders?.训练簿).map(([k,v])=>[x.id,k,v]));\n const rests=logs.filter(x=>x.orders?.休养?.小时||x.orders?.休养?.透支||x.orders?.休养?.永久损伤);\n const rest=q=>kv({休养时长:q.小时+' 小时',恢复质量:'×'+q.质量,医疗介入:q.治疗?'治疗中':'未治疗',透支状态:q.透支?'警告 · 已透支':'正常',永久损伤:pct(q.永久损伤)});\n const entry=(id,k,v)=>slip('ochre',between(heading(v.项目||k),stamp('第 '+id+' 层 · '+v.类别,'ink')),kv({训练次数:v.次数,吸收效率:'×'+v.效率,结算依据:v.依据||'未附说明'}));\n return [\n  masthead('修行与休养课单',st.设置.训练+'模式','按楼层保留完整养成记录'),\n  section('六维养成基盘','影响战力构筑乘区','crimson',\n   box('grid3',training.map((k,i)=>caliper(k,hero[k],i%2?'ochre':'slate',round(hero[k]))))\n  ),\n  section('训练簿流水','当前与历史结算课单','ochre',\n   entries(st.训练簿).map(([k,v])=>entry('当前',k,v)),\n   all.length?all.reverse().map(r=>entry(...r)):empty('暂无历史训练课单')\n  ),\n  section('休养与医疗恢复','当前身体修整指令','slate',\n   rest(st.休养),\n   ...rests.reverse().map(x=>slip('slate',b('第 '+x.id+' 层 · 已结算休养'),rest(x.orders.休养)))\n  )\n ]\n}\n\nfunction luckTag(k,v){\n const t=stamp(v.品阶+' · '+k,'厄绝红'.includes(v.品阶)?'crimson':'金黄彩'.includes(v.品阶)?'ochre':'');\n if(t)t.dataset.grade=v.品阶;\n return t\n}\nfunction luckPage(){\n const order='绝厄彩金红紫黄白';\n return [\n  masthead('命数与气运词条',st.设置.启用气运?'系统已启用':'只读查阅',keys(st.气运).length+' 项命格'),\n  keys(st.气运).length?box('grid2',entries(st.气运).sort((a,b)=>order.indexOf(a[1].品阶)-order.indexOf(b[1].品阶)).map(([k,v])=>{\n   const evil='厄绝'.includes(v.品阶);\n   return h('article',{class:'lz-slip','data-accent':evil?'crimson':'ochre','data-alert':String(evil&&v.状态!=='化解')},\n    between(luckTag(k,v),row(stamp(v.类别),stamp(v.状态,evil&&v.状态!=='化解'?'crimson':'jade'))),\n    evil?sp('threat',v.状态==='化解'?'劫数已化解':v.剩余日==null?'应劫期限未明':v.剩余日<0?'死劫逾期 '+(-v.剩余日)+' 日':v.剩余日?'死劫剩余 '+v.剩余日+' 日':'今日应劫'):null,\n    caliper('命数应验度',v.进度,evil?'crimson':'ochre',pct(v.进度)),\n    kv({效果:v.效果||'待显现',代价:v.代价||'无',来源:v.来源,互斥项:list(v.互斥)||'无',触发条件:v.触发条件,劫兆:v.劫兆,期限:v.期限,化解条件:v.化解条件,化解依据:v.化解依据,条件达成:v.已达成})\n   )\n  })):empty('当前尚未显现任何气运或死劫词条。')\n ]\n}\n\nfunction battlePage(){\n const a=st.战斗,q=a.本合,d=a.裁决,n=q.目标||a.对手[0],enemy=lookup(n),masked=enemy.表面;\n const team=(p,mates,label,accent)=>h('div',{class:'lz-slip lz-team','data-accent':accent},\n  small(label),avatar(p,78,'hero'),heading(p.姓名),sp('num',powerText(p)),\n  mates.length?row(...mates.map(m=>who(m,24))):small('单骑对阵')\n );\n const dice=(title,v)=>slip('crimson',heading(title),row(...v.点数.map(x=>sp('die',x)),b('合计 '+v.合计)));\n const mode=d.伤害口径||q.伤害口径;\n return [\n  masthead('实战交锋 · 第 '+a.回合+' 回合',a.战术,['麻醉出局','演习'].includes(mode)?'弗里嘉非致命演习':mode),\n  section('对阵双方与战场环境',(q.环境||'常规战场')+' · 元素：'+(q.元素||'无'),'crimson',\n   row(stamp('蓄势 '+('◆'.repeat(a.蓄势)+'◇'.repeat(3-a.蓄势)),'ink'),...['地形','龙威','情报','战术'].map(k=>stamp(k+' '+sign(masked&&k==='龙威'?q[k]:d.修正?.[k]??q[k]),'ochre'))),\n   box('pair',team(hero,q.队友,'我方主战','jade'),sp('versus','VS'),team(enemy,[...new Set([...q.敌援,...a.对手.filter(t=>t!==n)])],'敌方目标','crimson')),\n   kv({本合行动:q.行动||'等待指令',主动权:a.主动,真实交锋:q.真实交锋,我方维度:d.维度||q.维度,敌方维度:masked?'待观察':d.敌方维度,我方手段:q.我方手段,敌方手段:masked?'待观察':q.敌方手段,装填弹药:q.弹药||'无',消耗量:q.弹药?q.用量:0,洞悉弱点:masked?'未看破':q.弱点})\n  ),\n  section('2d10 对抗裁决','实时战果与伤势推演','ochre',\n   d.我方骰?[\n    box('grid2',dice('我方投骰',d.我方骰),dice('敌方投骰',d.敌方骰)),\n    between(h('h3',{class:'lz-crimson',style:{fontSize:'20px'}},d.结果),stamp('净胜点 '+sign(d.净胜点),'ink')),\n    masked?null:kv({我方行动战力:fmt(d.我方战力),敌方行动战力:fmt(d.敌方战力),战力差修正:sign(d.战力修正),总修正:sign(d.总修正),破防判定:d.可破防,...d.修正}),\n    copy(d.战果参考),\n    d.伤势参考?plainData(d.伤势参考):null\n   ]:empty('本回合尚未投骰裁决。')\n  )\n ]\n}\n\n/* ==========================================================================\n   页签 11：设置（女角色 4K 壁纸选用与上传 · BWIKI 单人立绘选用与上传 · 高度与底栏微调）\n   ========================================================================== */\nfunction readImageAsDataUrl(file,maxW,maxH,qualityVal=0.9){\n return new Promise((resolve,reject)=>{\n  if(!file){reject(new Error('empty'));return}\n  const Reader=window.FileReader||FileReader;\n  const ImgCtor=window.Image||Image;\n  const reader=new Reader();\n  reader.onerror=()=>reject(new Error('read'));\n  reader.onload=()=>{\n   const rawSrc=String(reader.result||'');\n   if(!rawSrc.startsWith('data:')){reject(new Error('type'));return}\n   const img=new ImgCtor();\n   img.onload=()=>{\n    try{\n     const nw=Math.max(1,img.naturalWidth||img.width||1);\n     const nh=Math.max(1,img.naturalHeight||img.height||1);\n     const scale=Math.min(1,maxW/nw,maxH/nh);\n     const c=document.createElement('canvas');\n     c.width=Math.max(1,Math.round(nw*scale));\n     c.height=Math.max(1,Math.round(nh*scale));\n     c.getContext('2d').drawImage(img,0,0,c.width,c.height);\n     // 统一使用 image/webp 以同时完整保留 PNG/WebP 透明通道并大幅降低本地存储体积\n     const out=c.toDataURL('image/webp',qualityVal);\n     resolve(out.startsWith('data:image/webp')?out:c.toDataURL(file.type==='image/png'?'image/png':'image/jpeg',qualityVal))\n    }catch(err){reject(err)}\n   };\n   img.onerror=()=>reject(new Error('decode'));\n   img.src=rawSrc\n  };\n  reader.readAsDataURL(file)\n })\n}\n\n// 上传图片时自由框选 1:1 方形头像裁剪器（支持 avatarOnly 仅换头像保留原立绘，或同时替换全身立绘）\nfunction openInlineCropper(mountEl,fullSrc,initCrop,onConfirm,onCancel,opts={}){\n const avatarOnly=!!opts.avatarOnly;\n mountEl.replaceChildren();\n const ImgCtor=window.Image||Image;\n const img=new ImgCtor();\n if(!fullSrc.startsWith('data:'))img.crossOrigin='anonymous';\n img.referrerPolicy='no-referrer';\n const statusMsg=small('正在载入原图准备裁剪…');\n mountEl.append(statusMsg);\n\n const buildUI=(corsOk)=>{\n  const nw=Math.max(1,img.naturalWidth),nh=Math.max(1,img.naturalHeight),minSide=Math.min(nw,nh);\n  let [cxP,cyP,szP]=Array.isArray(initCrop)&&initCrop.length===3?[...initCrop]:[50,avatarOnly?50:(nh>nw*1.15?24:50),avatarOnly?86:(nh>nw*1.15?56:72)];\n  const clampState=()=>{\n   szP=clip(szP,12,100);\n   const cs=minSide*szP/100;\n   const halfX=(cs/2)/nw*100,halfY=(cs/2)/nh*100;\n   cxP=clip(cxP,halfX,100-halfX);\n   cyP=clip(cyP,halfY,100-halfY);\n  };\n  clampState();\n\n  const dispImg=h('img',{src:fullSrc,alt:'待裁剪原图',referrerpolicy:'no-referrer'});\n  const handleEl=h('i',{class:'lz-crop-handle',title:'拖拽缩放头像选框范围'});\n  const boxEl=h('div',{class:'lz-crop-box',title:'拖拽移动头像选框位置'},handleEl);\n  const wrapEl=h('div',{class:'lz-crop-wrap'},dispImg,boxEl);\n  const pvCanvas=h('canvas',{width:160,height:160});\n  const pvCtx=pvCanvas.getContext('2d');\n  const pvFallback=h('div',{style:{width:'76px',height:'76px',overflow:'hidden',position:'relative',border:'1.5px solid var(--lz-coral)',display:corsOk?'none':'block'}});\n  const pvFbImg=h('img',{src:fullSrc,alt:'',referrerpolicy:'no-referrer',style:{position:'absolute',maxWidth:'none',maxHeight:'none'}});\n  pvFallback.append(pvFbImg);\n  if(!corsOk)pvCanvas.style.display='none';\n\n  const zoomInput=h('input',{type:'range',min:12,max:100,step:1,value:Math.round(szP),'aria-label':'头像选框范围大小'});\n  const zoomVal=small(Math.round(szP)+'%');\n\n  const syncBox=()=>{\n   clampState();\n   const cs=minSide*szP/100;\n   const x0=nw*cxP/100-cs/2,y0=nh*cyP/100-cs/2;\n   boxEl.style.left=(x0/nw*100).toFixed(2)+'%';\n   boxEl.style.top=(y0/nh*100).toFixed(2)+'%';\n   boxEl.style.width=(cs/nw*100).toFixed(2)+'%';\n   boxEl.style.height=(cs/nh*100).toFixed(2)+'%';\n   zoomInput.value=String(Math.round(szP));\n   zoomVal.textContent=Math.round(szP)+'%';\n   if(corsOk&&pvCtx){\n    pvCtx.clearRect(0,0,160,160);\n    pvCtx.drawImage(img,x0,y0,cs,cs,0,0,160,160);\n   }else{\n    applyFaceCrop(pvFbImg,fullSrc,false,[cxP,cyP,szP]);\n   }\n  };\n\n  zoomInput.oninput=()=>{szP=Number(zoomInput.value)||50;syncBox()};\n  wrapEl.addEventListener('wheel',e=>{\n   e.preventDefault();\n   szP=clip(szP+(e.deltaY>0?4:-4),12,100);\n   syncBox()\n  },{passive:false});\n\n  // 指针拖拽移动与四角缩放（同时支持手机触屏与桌面鼠标）\n  let mode='',startX=0,startY=0,startCx=0,startCy=0,startSz=0,pid=-1;\n  wrapEl.addEventListener('pointerdown',e=>{\n   if(e.button&&e.button!==0)return;\n   const rect=wrapEl.getBoundingClientRect();\n   if(!rect.width||!rect.height)return;\n   e.preventDefault();\n   pid=e.pointerId;\n   try{wrapEl.setPointerCapture(pid)}catch{}\n   startX=e.clientX;startY=e.clientY;\n   if(e.target===handleEl){\n    mode='resize';startSz=szP;startCx=cxP;startCy=cyP;\n   }else if(e.target===boxEl||boxEl.contains(e.target)){\n    mode='move';startCx=cxP;startCy=cyP;\n   }else{\n    cxP=(e.clientX-rect.left)/rect.width*100;\n    cyP=(e.clientY-rect.top)/rect.height*100;\n    syncBox();\n    mode='move';startCx=cxP;startCy=cyP;\n   }\n  });\n  wrapEl.addEventListener('pointermove',e=>{\n   if(!mode||e.pointerId!==pid)return;\n   const rect=wrapEl.getBoundingClientRect();\n   if(!rect.width||!rect.height)return;\n   e.preventDefault();\n   const dx=(e.clientX-startX)/rect.width*100;\n   const dy=(e.clientY-startY)/rect.height*100;\n   if(mode==='move'){\n    cxP=startCx+dx;cyP=startCy+dy;\n   }else if(mode==='resize'){\n    const delta=Math.max(dx*nw/minSide,dy*nh/minSide);\n    szP=startSz+delta*1.35;\n   }\n   syncBox()\n  });\n  const endDrag=()=>{mode='';try{if(wrapEl.hasPointerCapture?.(pid))wrapEl.releasePointerCapture(pid)}catch{}};\n  wrapEl.addEventListener('pointerup',endDrag);\n  wrapEl.addEventListener('pointercancel',endDrag);\n\n  const confirmCrop=()=>{\n   clampState();\n   const cs=minSide*szP/100;\n   const x0=nw*cxP/100-cs/2,y0=nh*cyP/100-cs/2;\n   const cropSpec=[round(cxP),round(cyP),round(szP)];\n   const outSide=avatarOnly?256:384;\n   if(corsOk){\n    try{\n     const out=document.createElement('canvas');\n     out.width=outSide;out.height=outSide;\n     out.getContext('2d').drawImage(img,x0,y0,cs,cs,0,0,outSide,outSide);\n     let avUrl=out.toDataURL('image/webp',avatarOnly?0.88:0.90);\n     if(!avUrl.startsWith('data:image/webp'))avUrl=out.toDataURL('image/png');\n     onConfirm(avatarOnly?{url:avUrl,crop:cropSpec,avatarOnly:true}:{url:avUrl,standee:fullSrc,full:fullSrc,crop:cropSpec});\n     return\n    }catch{}\n   }\n   onConfirm(avatarOnly?{url:fullSrc,crop:cropSpec,urlCrop:cropSpec,avatarOnly:true}:{url:fullSrc,standee:fullSrc,full:fullSrc,crop:cropSpec,urlCrop:cropSpec})\n  };\n\n  const uiBox=h('div',{class:'lz-cropper'},\n   h('div',{class:'lz-crop-left'},\n    small(avatarOnly?'在图上拖动方框选取 1:1 头像位置；确认后仅更新角色头像，原有全身立绘保持不变':'在图上拖动方框选取头像位置，拉动右下角或滑块调整范围；立绘将完整展示整张原图'),\n    h('div',{class:'lz-crop-arena'},wrapEl),\n    h('div',{class:'lz-crop-zoom'},small('选框大小'),zoomInput,zoomVal)\n   ),\n   h('div',{class:'lz-crop-side'},\n    h('div',{class:'lz-crop-duals'},\n     h('div',{class:'lz-crop-pv'},small('头像 (选框)'),pvCanvas,pvFallback),\n     avatarOnly?null:h('div',{class:'lz-crop-pv'},small('立绘 (全图)'),h('div',{class:'lz-crop-pv-st'},h('img',{src:fullSrc,alt:'完整立绘预览',referrerpolicy:'no-referrer'})))\n    ),\n    btn(avatarOnly?'确认设为头像':'确认应用',confirmCrop,'btn',{'aria-pressed':'true',style:{width:'100%',justifyContent:'center'}}),\n    row(\n     btn('重置选框',()=>{cxP=50;cyP=avatarOnly?50:(nh>nw*1.15?24:50);szP=avatarOnly?86:(nh>nw*1.15?56:72);syncBox()},'btn'),\n     btn('取消',()=>onCancel?.(),'btn')\n    )\n   )\n  );\n  mountEl.replaceChildren(uiBox);\n  syncBox();\n  if(!testMode&&body?.contains(uiBox))requestAnimationFrame(()=>{\n   const br=body.getBoundingClientRect(),ur=uiBox.getBoundingClientRect();\n   if(ur.bottom>br.bottom||ur.top<br.top)body.scrollTop+=ur.top-br.top-20;\n  })\n };\n\n img.onload=()=>buildUI(true);\n img.onerror=()=>{\n  // 若外链不支持 anonymous CORS，退回普通模式并用 CSS 百分比选框裁剪\n  const img2=new ImgCtor();img2.referrerPolicy='no-referrer';\n  img2.onload=()=>{Object.defineProperty(img,'naturalWidth',{value:img2.naturalWidth});Object.defineProperty(img,'naturalHeight',{value:img2.naturalHeight});buildUI(false)};\n  img2.onerror=()=>{mountEl.replaceChildren(small('图片无法加载，请检查文件或链接是否有效。'))};\n  img2.src=fullSrc\n };\n img.src=fullSrc\n}\n\nfunction skinManagerBlock(){\n const secret=new Set(conceal.map(([tok])=>tok));\n const allActors=[];\n const seenKeys=new Set();\n const seenGroups=new Set();\n for(const a of [hero,...present(),...vals(people),...vals(records)]){\n  const k=faceKey(a);\n  if(!seenKeys.has(k)){\n   seenKeys.add(k);allActors.push(a);\n   if(a!==hero){const g=canonGroupOf(a);if(g)seenGroups.add(g)}\n  }\n }\n const extraCanonGroups=Object.keys(SKIN_GROUPS).filter(g=>!secret.has(g)&&!seenGroups.has(g));\n if(ui.skinActor&&ui.skinActor.startsWith('npc:')&&!allActors.some(a=>faceKey(a)===ui.skinActor)){\n  const pickName=ui.skinActor.slice(4);\n  if(pickName&&!secret.has(pickName)){\n   allActors.push({姓名:pickName,原作ID:pickName,种属:'原著图鉴',评级:'图鉴',表面:false});\n   seenKeys.add(ui.skinActor)\n  }\n }\n if(!ui.skinActor||!allActors.some(a=>faceKey(a)===ui.skinActor))ui.skinActor=faceKey(hero);\n const target=allActors.find(a=>faceKey(a)===ui.skinActor)||hero;\n const tKey=faceKey(target),own=ownFaceOf(target);\n const fixedGrp=canonGroupOf(target);\n const curSkin=activeSkinOf(target);\n\n // 角色切换横条（支持触屏与鼠标拖拽滑动）+ 未入场原著角色快速选取\n const actorBar=bindDragScroll(h('div',{class:'lz-skin-actors',role:'tablist','aria-label':'选择要管理皮肤的角色'},\n  allActors.map(a=>{\n   const k=faceKey(a),g=canonGroupOf(a);\n   const cnt=g&&!secret.has(g)?SKIN_GROUPS[g].skins.length:'自定';\n   return h('button',{\n    type:'button',class:'lz-skin-actor','aria-pressed':String(k===tKey),\n    onclick:()=>{ui.skinActor=k;drawPage(true)}\n   },avatar(a,26,'mini'),h('span',{},a===hero?'主角 · '+a.姓名:a.姓名),h('small',{},String(cnt)))\n  })\n ));\n const extraActorPicker=extraCanonGroups.length?select(\n  [['','更多原著角色换肤（未入场角色也可预先设头像）…'],...extraCanonGroups.map(g=>['npc:'+g,g+'（'+SKIN_GROUPS[g].skins.length+' 套）'])],\n  extraCanonGroups.some(g=>'npc:'+g===tKey)?tKey:'',\n  '选择其他原著角色换肤',\n  val=>{if(val){ui.skinActor=val;drawPage(true)}}\n ):null;\n\n // 原著角色展示其专属多套皮肤；自设 OC 主角默认展示「默认徽记 + 上传裁剪」，也可按需下拉借用任意已解锁原著角色皮肤\n const availableGroups=Object.keys(SKIN_GROUPS).filter(g=>!secret.has(g));\n let activeBrowseGrp='';\n if(fixedGrp&&!secret.has(fixedGrp)){\n  activeBrowseGrp=fixedGrp;\n }else if(ui.skinBrowseGrp!==undefined&&ui.skinBrowseGrp!==null&&(ui.skinBrowseGrp===''||availableGroups.includes(ui.skinBrowseGrp))){\n  activeBrowseGrp=ui.skinBrowseGrp;\n }else if(curSkin&&availableGroups.includes(curSkin.char)){\n  activeBrowseGrp=curSkin.char;\n }\n\n const canBrowseAll=!fixedGrp&&target===hero;\n const groupPicker=canBrowseAll?select(\n  [['','不借用（默认徽记 / 上传自设图）'],...availableGroups.map(g=>[g,'借用：'+g+' ('+SKIN_GROUPS[g].skins.length+')'])],\n  activeBrowseGrp,'切换皮肤图鉴组',val=>{ui.skinBrowseGrp=val;drawPage(true)}\n ):null;\n\n const shownSkins=(fixedGrp&&secret.has(fixedGrp))||!activeBrowseGrp?[]:SKIN_LIST.filter(s=>s.char===activeBrowseGrp);\n\n const tiles=[];\n if(!fixedGrp){\n  tiles.push(h('button',{\n   type:'button',class:'lz-skin-tile','aria-pressed':String(!curSkin&&!own.url&&!own.defKey),\n   title:'使用通用卡塞尔秘档标识',\n   onclick:()=>setActorSkin(target,'')\n  },h('span',{class:'lz-skin-thumb'},crest(target)),h('span',{class:'lz-skin-lbl'},'默认徽记')))\n }\n for(const sk of shownSkins){\n  const img=h('img',{alt:sk.label,loading:'lazy',referrerpolicy:'no-referrer'});\n  loadImgWithFallback(img,ghUrls(sk.avatarRel));\n  const isChosen=curSkin?.id===sk.id&&!own.url&&!own.defKey;\n  tiles.push(h('button',{\n   type:'button',class:'lz-skin-tile','aria-pressed':String(isChosen),\n   'data-skin-id':sk.id,\n   title:sk.label+'（点击切换该头像并同步切换对应立绘）',\n   onclick:()=>setActorSkin(target,sk.id)\n  },h('span',{class:'lz-skin-thumb'},img),h('span',{class:'lz-skin-lbl'},sk.skin)))\n }\n\n // 右侧实时「头像 + 对应完整立绘」同步预览舞台\n const stInfo=resolveStandeeInfo(target);\n const figBox=h('div',{class:'lz-skin-figure'});\n if(stInfo?.urls?.length){\n  const stImg=h('img',{alt:target.姓名+'当前立绘',referrerpolicy:'no-referrer'});\n  loadImgWithFallback(stImg,stInfo.urls,()=>{stImg.remove();figBox.append(crest(target))});\n  figBox.append(stImg)\n }else{\n  figBox.append(crest(target))\n }\n const previewStage=h('div',{class:'lz-skin-stage'},\n  figBox,\n  h('div',{class:'lz-skin-cap'},\n   avatar(target,38,'peer'),\n   h('div',{class:'lz-skin-cap-txt'},\n    b(target.姓名),\n    small(own.url&&!own.standee?'本地/自定义头像（保留原立绘）':own.url?'自定义裁剪头像 + 全图立绘':curSkin?curSkin.skin:'默认造型')\n   )\n  )\n );\n\n // 本地上传头像（仅换头像保留立绘）/ 本地上传立绘+头像 / 粘贴外链 + 可视化自由框选头像范围\n const cropperHost=h('div',{class:'lz-crop-slot'});\n const statusNote=small('');\n const saveCustom=next=>{\n  if(!next){\n   writeActorFace(target,null);\n  }else if(next.avatarOnly){\n   const keep={\n    ...(own.skinId?{skinId:own.skinId}:{}),\n    ...(own.defKey?{defKey:own.defKey}:{}),\n    ...(own.standee?{standee:own.standee}:{}),\n    ...(own.full?{full:own.full}:{}),\n    url:next.url,\n    crop:next.crop,\n    ...(next.urlCrop?{urlCrop:next.urlCrop}:{})\n   };\n   writeActorFace(target,keep);\n  }else{\n   writeActorFace(target,next);\n  }\n  savePrefs();lastCharUrl='';draw(true);host.portrait?.();notifyFacesChanged()\n };\n const launchCropper=(fullImgUrl,presetCrop,avatarOnly=false)=>{\n  statusNote.textContent='';\n  openInlineCropper(cropperHost,fullImgUrl,presetCrop,spec=>saveCustom(spec),()=>cropperHost.replaceChildren(),{avatarOnly})\n };\n\n if(ui.pendingCrop&&ui.pendingCrop.key===tKey){\n  const pend=ui.pendingCrop;\n  delete ui.pendingCrop;\n  queueMicrotask(()=>launchCropper(pend.src,null,!!pend.avatarOnly));\n }\n\n const urlInput=h('input',{type:'url',placeholder:'或粘贴 https:// 图片链接…',value:(own.full||own.standee||own.url||'').startsWith('http')?(own.full||own.standee||own.url):'','aria-label':target.姓名+'自定义图片链接'});\n const applyCustomUrl=(avatarOnly=false)=>{\n  try{\n   const v=urlInput.value.trim();if(!/^https?:$/.test(new URL(v).protocol))throw Error();\n   launchCropper(v,own.crop,avatarOnly)\n  }catch{statusNote.textContent='请输入有效的 http/https 图片链接。'}\n };\n const uploadAvatarOnlyBtn=makeLocalUploadBtn('本地上传头像',async file=>{\n  try{\n   statusNote.textContent='正在读取本地头像图片…';\n   const avDataUrl=await readImageAsDataUrl(file,768,768,0.9);\n   if(root?.contains(cropperHost))launchCropper(avDataUrl,null,true)\n  }catch{statusNote.textContent='无法解析该本地图片文件，请换一张图片重试。'}\n },'lz-btn lz-file-btn',{title:'从手机相册或电脑本地选择图片裁剪为 1:1 头像，保留当前全身立绘不变'});\n\n const uploadStandeeBtn=makeLocalUploadBtn('本地上传立绘+头像',async file=>{\n  try{\n   statusNote.textContent='正在读取完整立绘…';\n   const fullDataUrl=await readImageAsDataUrl(file,960,1280,0.88);\n   if(root?.contains(cropperHost))launchCropper(fullDataUrl,null,false)\n  }catch{statusNote.textContent='无法解析该本地图片文件，请换一张图片重试。'}\n },'lz-btn lz-file-btn',{title:'从本地上传全身立绘并框选其中一部分作为头像'});\n\n const fullSource=own.full||own.standee||'';\n const recropBtn=fullSource?btn('重裁头像选框',()=>launchCropper(fullSource,own.crop,false),'btn'):null;\n const resetAvatarOnlyBtn=(own.url&&(own.skinId||fixedGrp||own.standee))?btn('仅恢复默认头像',()=>{\n  const next={...(own.skinId?{skinId:own.skinId}:{}),...(own.standee?{standee:own.standee,full:own.full}:{})};\n  saveCustom(Object.keys(next).length?next:null)\n },'btn'):null;\n const resetCustomBtn=(own.url||own.standee||own.skinId)?btn('全部恢复默认',()=>saveCustom(null),'btn'):null;\n\n const uploadControls=[\n  box('search',small('本地图片：'),uploadAvatarOnlyBtn,uploadStandeeBtn,recropBtn,resetAvatarOnlyBtn,resetCustomBtn),\n  box('search',urlInput,btn('链接设为头像',()=>applyCustomUrl(true)),btn('链接设为立绘+头像',()=>applyCustomUrl(false))),\n  cropperHost,\n  statusNote\n ];\n const customSection=h('div',{class:'lz-skin-custom',style:{display:'grid',gap:'8px',paddingTop:'6px'}},...uploadControls);\n\n return h('div',{class:'lz-skin-mgr'},\n  actorBar,\n  extraActorPicker?box('search',small('预选角色：'),extraActorPicker):null,\n  h('div',{class:'lz-skin-body'},\n   h('div',{class:'lz-skin-main'},\n    h('div',{class:'lz-skin-toolbar'},\n     small(fixedGrp?target.姓名+' · 点击任意头像即同步切换对应立绘':target.姓名+' · 上传图片可自由框选头像范围，立绘展示完整全图'),\n     groupPicker\n    ),\n    tiles.length?h('div',{class:'lz-skin-grid'},...tiles):null,\n    customSection\n   ),\n   previewStage\n  )\n )\n}\n\nfunction wallpaperSettingsBlock(){\n const wpChoices=allWallpaperItems();\n const wpUrl=h('input',{type:'url',placeholder:'粘贴自定义 https:// 壁纸图片链接…',value:prefs.customWp?.startsWith('http')&&!wpChoices.some(([,w])=>prefs.customWp.includes(w))?prefs.customWp:'','aria-label':'自定义背景壁纸 URL'});\n const setWp=val=>{\n  if(val)prefs.customWp=val;else delete prefs.customWp;\n  savePrefs();lastBgUrl='';updateStage();drawPage(true)\n };\n const curWp=wpChoices.find(([,wid])=>prefs.customWp===wid||prefs.customWp?.endsWith('/'+wid+'.webp'))?.[1]||(prefs.customWp||'');\n const picker=select([['','默认（随页签自动切换）'],...wpChoices.map(([label,wid])=>[wid,label])],curWp,'背景壁纸选择',v=>setWp(v));\n const uploadWpBtn=makeLocalUploadBtn('本地上传壁纸',async file=>{\n  try{const dataUrl=await readImageAsDataUrl(file,1440,900,0.88);setWp(dataUrl)}catch{}\n },'lz-btn lz-file-btn',{title:'从手机相册或电脑本地选择壁纸图片'});\n return section('背景壁纸管理','','crimson',\n  box('search',small('背景壁纸：'),picker),\n  box('search',wpUrl,btn('应用壁纸链接',()=>{try{const u=wpUrl.value.trim();if(/^https?:$/.test(new URL(u).protocol))setWp(u)}catch{}})),\n  box('search',small('本地壁纸：'),uploadWpBtn,prefs.customWp?btn('恢复默认壁纸',()=>setWp('')):null)\n )\n}\n\nfunction settingsPage(){\n const line=(name,key,opts)=>between(b(name),group(opts,prefs[key],v=>setSetting(key,v)));\n const themeOpts=[['dark','卡塞尔夜间'],['light','晴昼银白'],...customBarThemes().map(t=>[t.id,t.name])];\n const curCustomTheme=barThemeOf(prefs.theme);\n const openWs=()=>{\n  if(host.openWorkshop)return host.openWorkshop();\n  if(window.LZWorkshop&&typeof window.LZWorkshop.open==='function')return window.LZWorkshop.open();\n  host.say?.('请先启用角色卡脚本「05 龙族创意工坊」，或浏览器访问 https://longzu.730107129.xyz');\n };\n const hotSec=window.__LZ_HOT_UPDATE__?.renderBarSection?.({h,section,between,row,btn,stamp,small,copy,kv,slip,fold,empty,draw:()=>drawPage(true)})||null;\n return [\n  masthead('系统终端与视觉微调','NORMA · EVA TERMINAL','所有外观与皮肤偏好自动保存在本地'),\n  section('迎着阳光盛大逃亡 · 创意工坊','一键订阅/发布状态栏主题、正文美化、叙事核心与金手指','crimson',\n   between(\n    small('在酒馆内直接打开共创工坊，一键安装或卸载玩家自创美化与玩法模组。'),\n    btn('打开创意工坊',openWs,'btn')\n   )\n  ),\n  hotSec,\n  section('皮肤管理','','crimson',skinManagerBlock()),\n  wallpaperSettingsBlock(),\n  section('昼夜主题 · 背景清晰度与面板高度','面板最顶边可直接用鼠标上下拖拽无级调高','crimson',\n   line('界面主题模式','theme',themeOpts),\n   curCustomTheme?.desc?small('当前工坊主题 · '+curCustomTheme.name+'：'+curCustomTheme.desc):null,\n   line('背景壁纸与立绘清晰度','bg',[['vivid','鲜明高清'],['soft','柔和半透'],['minimal','极简淡影']]),\n   line('展开面板高度','height',[['compact','紧凑 590'],['std','标准 680'],['tall','舒展 780'],['full','高屏铺满']]),\n   prefs.customH?between(small('当前已手动拖拽定高：'+prefs.customH+' px'),btn('重置为档位高度',()=>{delete prefs.customH;root.style.removeProperty('--lz-custom-h');savePrefs();size();drawPage(true)})):null,\n   line('底部常驻栏','dock',[['bar','标准五分区'],['slim','极简细条']]),\n   line('正文字号','font',[['std','标准 13.5px'],['large','舒朗 15px']]),\n   line('转场与立绘微动效','motion',[['full','顺滑流动'],['reduced','减弱'],['off','静止']])\n  ),\n  section('本局叙事开关',view.snapshot?'当前为历史楼层快照 · 只读':'实时跟随最新楼层','ochre',\n   between(b('训练结算模式'),group([['课单','课单制'],['叙事','叙事制']],st.设置.训练,n=>panelEdit(s=>{s.设置.训练=n},'训练模式改为'+n),view.snapshot)),\n   between(b('未发事件沉浸遮罩'),group([[true,'开启遮罩'],[false,'全部显露']],st.设置.沉浸遮罩,n=>panelEdit(s=>{s.设置.沉浸遮罩=n},'调整后续事件遮罩'),view.snapshot)),\n   small('注：未揭晓伪装角色始终严格展示表层身份与公开形象。'),\n   kv({启用气运系统:st.设置.启用气运,同楼修档保护:st.设置.同楼修档})\n  ),\n  section('本层结算校验日志','引擎版本 v'+st.版本,'slate',\n   fold('回退与校验警告 · '+st.结算.警告.length,st.结算.警告.length?st.结算.警告.map(copy):empty('本楼层无任何校验警告。'),'settle-warn'),\n   fold('本层结算流水 · '+st.结算.记录.length,[small('结算楼层 #'+st.结算.楼层),...(st.结算.记录.length?st.结算.记录.map(copy):[empty('本楼无额外变动记录。')]),kv(st.结算.账本)],'settle-log')\n  )\n ]\n}\n\nconst pages={'主角':mainPage,'在场':presentPage,'名册':rosterPage,'编年':canonPage,'行程':mapPage,'行囊':bagPage,'社团':orgPage,'修行':trainPage,'命数':luckPage,'交锋':battlePage,'设置':settingsPage};\nconst extRegistry=window.__LZ_BAR_EXT__??=new Map();\nconst extraKit=()=>({\n h,sv,icon:ico,box,sp,b,small,heading,row,between,empty,copy,stamp,tags,btn,ib,kv,lines,slip,\n masthead,section,fold,caliper,caliperTrack,select,group,plainData,who,avatar,panelEdit,\n motion:animated(),theme:'dragon-raja-hud',polarity:barPolarityOf(prefs?.theme||'dark'),\n layout:'drawer',narrow:root?.dataset.small==='true',floor:view?.floor,snapshot:!!view?.snapshot,open,refresh:()=>draw(true)\n});\nfunction safeExt(x,method){\n try{\n  const result=x[method]?.(x.data||extState(),extraKit());\n  if(Array.isArray(result))return result;\n  return result instanceof Node?result:method==='page'?empty('扩展未返回可渲染节点。'):null\n }catch(err){\n  console.error('[LZBar] 扩展页渲染异常',err);\n  return method==='page'?empty('该扩展当前不可用。'):null\n }\n}\nfunction extState(){\n const clean={...st,人物:Object.fromEntries(vals(people).map(a=>[a.姓名,a])),人物归档:Object.fromEntries(vals(records).map(a=>[a.姓名,a])),轮回:{...st.轮回,快照:{}}};\n const safe=v=>typeof v==='string'?visibleText(v):Array.isArray(v)?v.map(safe):v&&typeof v==='object'?Object.fromEntries(entries(v).filter(([k])=>!/隐藏条款|未知隐情|附加条款|真身|真名/.test(k)).map(([k,r])=>[visibleText(k),safe(r)])):v;\n return safe(clean)\n}\nfunction tabsNow(){\n const primary=['主角','在场','名册','编年','行程','行囊','社团','修行'];\n if(st.设置.启用气运||keys(st.气运).length)primary.push('命数');\n if(st.战斗.交战中)primary.push('交锋');\n exts=new Map();\n const claimedSlots=new Set();\n const data=extState();\n for(const x of (window.__LZ_BAR_EXT__||extRegistry).values())try{\n  if(!x||typeof x.tab!=='string'||!x.tab.trim())continue;\n  const tabName=TAB_ALIAS[x.tab]||x.tab;\n  if(Object.hasOwn(pages,tabName))continue;\n  if(!x.when||x.when(data)){\n   exts.set(x.tab,{...x,data});\n   if(x.slot)claimedSlots.add(x.slot);\n  }\n }catch{}\n for(const [kind,x] of [['叙事核心',st.叙事核心],['金手指',st.金手指]])if(x.名称&&!claimedSlots.has(kind)&&!exts.has(kind)){\n  exts.set(kind,{page:()=>[masthead(x.名称,kind,'扩展模块'),section(x.名称,kind,'crimson',plainData(x.数据),fold('关联锚点',plainData(st.扩展提示[kind]||{})))]})\n }\n return [...primary,...exts.keys(),'设置']\n}\n\nfunction savePrefs(){\n if(!testMode)try{localStorage.setItem(styleKey,JSON.stringify(prefs))}catch{host.say('本地存储空间已满，本次外观调整仅在当前会话生效。')}\n}\nfunction animated(){return prefs.motion==='full'&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!testMode}\nfunction themeBtnLabel(thId){\n if(thId==='dark')return '夜间';\n if(thId==='light')return '日间';\n return barThemeOf(thId)?.name||'主题'\n}\nfunction nextThemeCycle(thId){\n const all=['dark','light',...customBarThemes().map(t=>t.id)];\n const idx=all.indexOf(thId);\n return all[(idx>=0?idx+1:0)%all.length]\n}\n\nfunction setSetting(key,v){\n const allowed={height:['compact','std','tall','full'],bg:['vivid','soft','minimal'],dock:['bar','slim'],font:['std','large'],motion:['full','reduced','off']};\n if(key==='theme'){\n  if(v!=='dark'&&v!=='light'&&!barThemeOf(v))return;\n }else if(!allowed[key]?.includes(v))return;\n prefs[key]=v;root.dataset[key]=v;\n if(key==='theme'){\n  root.dataset.polarity=barPolarityOf(v);\n  lastBgUrl='';\n }\n if(key==='height'){delete prefs.customH;root.style.removeProperty('--lz-custom-h')}\n if(themeToggleBtn)themeToggleBtn.textContent=themeBtnLabel(prefs.theme);\n if(bgToggleBtn)bgToggleBtn.textContent='背景 · '+({vivid:'鲜明',soft:'柔和',minimal:'极简'})[prefs.bg];\n savePrefs();size();updateStage();\n if(ui.tab==='设置'||ui.tab==='行程')drawPage(true);\n host.appearance?.(prefs)\n}\n\n/* ==========================================================================\n   底部常驻栏渲染\n   ========================================================================== */\nfunction drawDock(){\n const a=hero,p=st.原作指导.定位,t=st.时空,d=a.血统判定,r=a.资源,peers=present(),x=total(a);\n const purity=d.有效纯度??a.血统.血统纯度;\n const actTitle='卷'+t.当前卷+' · '+(p.当前幕||'自由行动');\n\n const zHero=h('div',{class:'lz-dzone lz-z-hero'},\n  btn([\n   avatar(a,46,'peer'),\n   sp('did',\n    h('strong',{class:'lz-ell'},a.姓名),\n    h('span',{class:'lz-did-sub'},\n     h('b',{class:'lz-dock-power',title:'实战战力 '+fmt(x)},short(x)),\n     h('small',{class:'lz-ell'},shortTier(a))\n    )\n   )\n  ],()=>open('主角'),'dhero',{'aria-label':a.姓名+' · 实战战力 '+fmt(x)+' · 打开主角页'})\n );\n\n const miniItems=[\n  ['体魄',r.体魄,Math.round(r.体魄),'var(--lz-slate)'],\n  ['精神',r.精神,Math.round(r.精神),'var(--lz-slate)'],\n  ['血纯',purity,Math.round(purity)+'%',d.越界?'var(--lz-coral)':'var(--lz-gold)'],\n  ['负荷',r.言灵负荷,Math.round(r.言灵负荷)+'%','var(--lz-coral)']\n ];\n const zMini=h('div',{class:'lz-dzone lz-z-mini'},\n  btn(miniItems.map(([label,val,txt,color])=>h('span',{class:'lz-dmini-item',title:label+' '+txt},\n   h('span',{class:'lz-dmini-top'},h('span',{},label),b(txt)),\n   h('span',{class:'lz-dmini-bar'},h('i',{style:{'--lz-v':clip(val)+'%','--lz-bar':color}}))\n  )),()=>open('主角'),'dmini',{'aria-label':'四维状态概览'})\n );\n\n const zScene=h('div',{class:'lz-dzone lz-z-scene'},\n  btn([\n   h('small',{class:'lz-ell'},t.日期+' '+t.时刻+' // '+t.时层),\n   h('b',{class:'lz-ell'},actTitle)\n  ],()=>open('编年'),'dscene',{title:t.日期+' '+t.时刻+' · '+actTitle+' · '+t.地点})\n );\n\n const showCount=peers.length>4?3:4;\n const zWho=h('div',{class:'lz-dzone lz-z-who'},\n  btn(\n   peers.length?[\n    ...peers.slice(0,showCount).map(n=>avatar(n,34,'mini')),\n    peers.length>4?h('span',{class:'lz-dwho-more'},'+'+(peers.length-3)):null\n   ]:[h('span',{class:'lz-dwho-empty'},'SOLO · 独行')],\n   ()=>open('在场'),'dwho',{'aria-label':'查看在场同行 '+peers.length+' 人'}\n  )\n );\n\n const omen=vals(st.气运).find(v=>'厄绝'.includes(v.品阶)&&v.状态!=='化解');\n let statusLabel='诺玛 · 在线',statusTab='编年',isAlert=false;\n if(view.snapshot){statusLabel='#'+view.floor+' 快照';statusTab='编年';isAlert=true}\n else if(st.战斗.交战中){statusLabel='交战中 · R'+st.战斗.回合;statusTab='交锋';isAlert=true}\n else if(d.越界){statusLabel='越过血限';statusTab='主角';isAlert=true}\n else if(omen){statusLabel=omen.剩余日<0?'死劫逾期':'死劫 '+(omen.剩余日??'？')+'日';statusTab='命数';isAlert=true}\n else if(t.时层==='读档循环'||st.轮回.尝试>0){statusLabel='轮回 #'+st.轮回.尝试;statusTab='编年';isAlert=true}\n else if(st.终端.未读){statusLabel='诺玛 · '+st.终端.未读+'未读';statusTab='编年'}\n\n const extra=[...exts.values()].filter(e=>e.dock).map(e=>safeExt(e,'dock'));\n const zNorma=h('div',{class:'lz-dzone lz-z-norma'},\n  box('dnorma',\n   btn([\n    h('i',{class:'lz-dot','data-alert':String(isAlert)}),\n    h('span',{},statusLabel)\n   ],()=>view.snapshot?showFloor(null):open(statusTab),'dnorma-btn',{'data-alert':String(isAlert),title:view.snapshot?'点击回到最新楼层':'查看状态详情'}),\n   ...extra,\n   btn(ico('up'),toggle,'toggle',{'aria-label':ui.open?'收起状态栏':'展开状态栏','aria-expanded':String(ui.open),'aria-controls':'lz-panel'})\n  )\n );\n\n dock.replaceChildren(zHero,zMini,zScene,zWho,zNorma);\n\n if(prevPower&&prevPower!==x&&animated()){\n  const els=[dock.querySelector('.lz-dock-power'),body?.querySelector('#lz-hero-power')].filter(Boolean);\n  const last=prevPower,start=performance.now();\n  const tick=time=>{\n   const f=clip((time-start)/460,0,1),val=last+(x-last)*(1-(1-f)**3);\n   for(const el of els)if(el.isConnected)el.textContent=el.id==='lz-hero-power'?fmt(val):short(val);\n   if(f<1)requestAnimationFrame(tick)\n  };\n  requestAnimationFrame(tick)\n }\n prevPower=x\n}\n\nfunction drawPage(keep=false){\n const scroll=keep?body.scrollTop:0,was=ui.tab;\n geoCleanup?.();geoCleanup=null;folder=0;\n const allTabs=tabsNow();\n if(!allTabs.includes(ui.tab))ui.tab='主角';\n\n tabs.replaceChildren(...allTabs.map(label=>{\n  const hasHotUpd=label==='设置'&&!!window.__LZ_HOT_UPDATE__?.hasUpdate?.();\n  const alertTab=hasHotUpd||(label==='交锋'&&st.战斗.交战中)||(label==='命数'&&vals(st.气运).some(v=>'厄绝'.includes(v.品阶)&&v.状态!=='化解'));\n  return btn([label,alertTab?h('i',{class:'lz-tab-dot'}):null],()=>open(label),'tab',{\n   role:'tab',tabindex:ui.tab===label?0:-1,'data-page':label,\n   'data-alert':String(alertTab),\n   'aria-selected':String(ui.tab===label),'aria-controls':'lz-body'\n  })\n }));\n\n const chosen=tabs.querySelector('[aria-selected=true]');\n if(chosen){\n  const off=chosen.offsetLeft-tabs.offsetLeft;\n  if(off<tabs.scrollLeft||off+chosen.offsetWidth>tabs.scrollLeft+tabs.clientWidth)\n   tabs.scrollLeft=Math.max(0,off-(tabs.clientWidth-chosen.offsetWidth)/2)\n }\n\n if(!ui.open||!st){body.replaceChildren();return}\n updateStage();\n const content=exts.has(ui.tab)?safeExt(exts.get(ui.tab),'page'):pages[ui.tab]();\n body.setAttribute('aria-label',ui.tab);\n body.replaceChildren(h('div',{class:'lz-page','data-page':ui.tab},content));\n body.scrollTop=was===ui.tab?scroll:0;\n bottomBar.firstElementChild.textContent='CASSELL ARCHIVE // VOL.'+st.时空.当前卷+' · '+st.时空.日期;\n host.tab?.(ui.tab)\n}\n\nfunction size(){\n if(!root?.isConnected)return;\n const width=root.clientWidth,space=host.available?.()??host.chat?.clientHeight??700;\n root.dataset.small=String(width<640);\n root.style.setProperty('--lz-space',Math.max(1,Math.floor(space))+'px');\n if(prefs.customH)root.style.setProperty('--lz-custom-h',clip(prefs.customH,340,Math.max(380,space-6))+'px')\n}\nfunction draw(keep=true){\n if(!view?.stat_data){root.hidden=true;return}\n st=view.stat_data;root.hidden=false;projection(st);drawPage(keep);drawDock();size()\n}\nfunction mark(){\n root.dataset.open=String(ui.open);panel.inert=!ui.open;panel.setAttribute('aria-hidden',String(!ui.open));\n if(!ui.open){root.dataset.peek='false';peekBtn?.setAttribute('aria-pressed','false')}\n const t=dock.querySelector('.lz-toggle');\n if(t){t.setAttribute('aria-expanded',String(ui.open));t.setAttribute('aria-label',ui.open?'收起状态栏':'展开状态栏')}\n}\nfunction open(rawLabel=ui.tab){\n if(!st)return;\n const label=TAB_ALIAS[rawLabel]||rawLabel;\n const keep=ui.open&&ui.tab===label;\n ui.tab=label;ui.open=true;root.dataset.peek='false';peekBtn?.setAttribute('aria-pressed','false');\n mark();drawPage(keep);size()\n}\nfunction close(){\n ui.open=false;mark();dock.querySelector('.lz-toggle')?.focus({preventScroll:true});\n if(ui.tab==='行程'){geoCleanup?.();geoCleanup=null}\n}\nfunction toggle(){if(ui.open)close();else open()}\nfunction showFloor(n){\n const snap=n==null?host.readLatest():host.readFloor(n);if(!snap?.stat_data)return;\n view={...snap,snapshot:n!=null&&snap.floor!==host.readLatest().floor};draw();host.view?.(view)\n}\nfunction resetUI(){\n return {open:false,tab:'主角',focusPeer:'',skinActor:'',skinBrowseGrp:'',filter:'all',search:'',group:'',org:'',expanded:new Set(),cam:{layer:'world',region:'',chosen:'',x:0,y:0,z:1,lines:true}}\n}\nfunction destroy(){\n dispose?.();observer?.disconnect();geoCleanup?.();ac?.abort();root?.remove();root=null;prevPower=0;lastBgUrl='';lastCharUrl='';bgReqId++;charReqId++\n}\n\nfunction mount(slot,source){\n destroy();host=source;canon=source.catalog;testMode=!!host.testing;ac=new AbortController();const signal=ac.signal;\n ui=resetUI();\n prefs={theme:'dark',height:'tall',bg:'vivid',dock:'bar',font:'std',motion:'full',faces:{}};\n if(!testMode)try{Object.assign(prefs,JSON.parse(localStorage.getItem(styleKey)||'{}'))}catch{}\n Object.assign(prefs,host.prefs||{});prefs.faces??={};\n if(prefs.theme!=='dark'&&prefs.theme!=='light'&&!barThemeOf(prefs.theme))prefs.theme='dark';\n if(!['compact','std','tall','full'].includes(prefs.height))prefs.height='tall';\n if(!['vivid','soft','minimal'].includes(prefs.bg))prefs.bg='vivid';\n\n // 1. 顶部干净导航条（页签 + 一键主题切换 + 赏图 + 背景清晰度 + 收起块）\n tabs=bindDragScroll(h('nav',{class:'lz-tabs',role:'tablist','aria-label':'状态栏页签'}));\n const cycleBg=()=>{const seq2=['vivid','soft','minimal'];setSetting('bg',seq2[(seq2.indexOf(prefs.bg)+1)%3])};\n const openWsTop=()=>{\n  if(host.openWorkshop)return host.openWorkshop();\n  if(window.LZWorkshop&&typeof window.LZWorkshop.open==='function')return window.LZWorkshop.open();\n  host.say?.('请先启用角色卡脚本「05 龙族创意工坊」，或浏览器访问 https://longzu.730107129.xyz');\n };\n const wsToggleBtn=btn('工坊',openWsTop,'bg-toggle',{title:'打开「迎着阳光盛大逃亡」龙族创意工坊'});\n themeToggleBtn=btn(themeBtnLabel(prefs.theme),()=>setSetting('theme',nextThemeCycle(prefs.theme)),'bg-toggle',{title:'一键切换夜间/日间及已安装的工坊状态栏主题'});\n peekBtn=btn('赏图',()=>{\n  const next=root.dataset.peek!=='true';\n  root.dataset.peek=String(next);\n  peekBtn.setAttribute('aria-pressed',String(next))\n },'bg-toggle',{'aria-pressed':'false',title:'纯享查看当前页高清背景壁纸与全身立绘'});\n bgToggleBtn=btn('背景 · '+({vivid:'鲜明',soft:'柔和',minimal:'极简'})[prefs.bg],cycleBg,'bg-toggle lz-bg-only',{title:'点击切换背景清晰度'});\n topbar=h('header',{class:'lz-topbar'},tabs,h('div',{class:'lz-top-actions'},wsToggleBtn,themeToggleBtn,peekBtn,bgToggleBtn,btn(ico('close'),close,'close-blk',{'aria-label':'收起状态栏',title:'收起状态栏'})));\n\n // 2. 多层顺滑背景舞台（星盘与放大居中的右侧立绘中心同步对齐 cy=320）\n bgSlots=[h('div',{class:'lz-stage-bg'}),h('div',{class:'lz-stage-bg'})];\n ghostSlots=[h('img',{class:'lz-stage-ghost',alt:'',referrerpolicy:'no-referrer'}),h('img',{class:'lz-stage-ghost',alt:'',referrerpolicy:'no-referrer'})];\n charSlots=[h('img',{class:'lz-stage-char',alt:'',referrerpolicy:'no-referrer'}),h('img',{class:'lz-stage-char',alt:'',referrerpolicy:'no-referrer'})];\n badgeMain=h('span',{class:'lz-slash-main'},'01');\n badgeTotal=h('span',{class:'lz-slash-total'},'33');\n badgeQuote=h('div',{class:'lz-vquote'},'凡王之血 · 必以剑终');\n const stageSvg=sv('svg',{class:'lz-stage-svg',viewBox:'0 0 1000 640',preserveAspectRatio:'xMidYMid slice','aria-hidden':'true'},\n  sv('circle',{cx:766,cy:320,r:246,fill:'none',stroke:'var(--lz-line)','stroke-width':1}),\n  sv('circle',{cx:766,cy:320,r:182,fill:'none',stroke:'#ed6d3436','stroke-width':1,'stroke-dasharray':'5 4'}),\n  sv('g',{class:'lz-generic-crest',stroke:'#18181c38',fill:'none','stroke-width':1.2},\n   sv('circle',{cx:766,cy:320,r:120}),\n   sv('path',{d:'M766 200v240M646 320h240M766 244c-28-24-56-18-64 10 22 0 42 7 64 26m0-36c28-24 56-18 64 10-22 0-42 7-64 26'})\n  ),\n  sv('path',{class:'lz-ribbon-path',d:'M160 515 C 370 430, 520 155, 730 235 C 865 288, 820 112, 995 148',fill:'none',stroke:'#FF6B5445','stroke-width':1.5})\n );\n const stageBadge=h('div',{class:'lz-stage-badge','aria-hidden':'true'},\n  h('div',{class:'lz-slash-box'},badgeMain,badgeTotal),\n  h('div',{class:'lz-pixels'},h('i'),h('i'),h('i'),h('i'),h('i'),h('i')),\n  badgeQuote\n );\n customCrestBox=h('div',{class:'lz-custom-crest'});\n stage=h('div',{class:'lz-stage','aria-hidden':'true'},...bgSlots,h('div',{class:'lz-stage-veil'}),stageSvg,customCrestBox,...ghostSlots,...charSlots,stageBadge);\n\n // 3. 左右星轨边栏与底部刻度栏\n sideL=h('aside',{class:'lz-side-l','aria-hidden':'true'},h('span',{class:'lz-star4'},'✦'),h('div',{class:'lz-vtitle'},'角色档案'),h('div',{class:'lz-vring'}),h('div',{class:'lz-vsub'},'ROLE — INTRODUCTION'));\n sideR=h('aside',{class:'lz-side-r','aria-hidden':'true'},h('span',{class:'lz-star4'},'✦'),h('div',{class:'lz-vsub'},\"CASSELL'S GATE\"),h('span',{class:'lz-star4'},'✦'));\n bottomBar=h('footer',{class:'lz-bottom-bar','aria-hidden':'true'},h('span',{},'CASSELL ARCHIVE'),h('span',{},'DRAGON RAJA · 凡王之血 必以剑终 · · · ·'));\n\n body=h('div',{id:'lz-body',class:'lz-body',role:'tabpanel',tabindex:0});\n resizer=h('div',{class:'lz-resizer',title:'上下拖拽可自由微调状态栏高度'});\n panel=h('section',{class:'lz-panel',id:'lz-panel','aria-label':'龙族状态面板'},resizer,topbar,stage,sideL,body,sideR,bottomBar);\n dock=box('dock');\n root=h('div',{id:'lz-root','data-haschar':'false','data-peek':'false'},\n  sv('svg',{width:0,height:0,style:{position:'absolute'},'aria-hidden':'true'},sv('defs',{},sv('path',{id:'lz-coast',d:canon.land,'fill-rule':'evenodd'}))),\n  box('mask'),panel,dock\n );\n for(const k of ['theme','height','bg','dock','motion','font'])root.dataset[k]=prefs[k];\n root.dataset.polarity=barPolarityOf(prefs.theme);\n slot.replaceChildren(root);\n\n resizer.onpointerdown=e=>{\n  e.preventDefault();resizer.setPointerCapture(e.pointerId);resizer.dataset.drag='true';\n  const startY=e.clientY,startH=panel.getBoundingClientRect().height;\n  const space=host.available?.()??host.chat?.clientHeight??780;\n  const move=ev=>{\n   const nextH=Math.round(clip(startH+(startY-ev.clientY),340,Math.max(380,space-6)));\n   prefs.customH=nextH;root.style.setProperty('--lz-custom-h',nextH+'px')\n  };\n  const up=()=>{\n   delete resizer.dataset.drag;resizer.removeEventListener('pointermove',move);resizer.removeEventListener('pointerup',up);\n   savePrefs();if(ui.tab==='设置')drawPage(true);host.appearance?.(prefs)\n  };\n  resizer.addEventListener('pointermove',move);resizer.addEventListener('pointerup',up)\n };\n\n root.querySelector('.lz-mask').onclick=close;\n dock.addEventListener('click',e=>{if(!e.target.closest('button'))toggle()});\n tabs.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&tabs.scrollWidth>tabs.clientWidth){tabs.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});\n root.addEventListener('keydown',e=>{\n  if(e.key==='Escape'&&ui.open){close();e.preventDefault();e.stopPropagation()}\n  if(!tabs.contains(e.target))return;\n  const arr=[...tabs.querySelectorAll('.lz-tab')],ix=arr.indexOf(e.target);\n  const dest={ArrowLeft:(ix+arr.length-1)%arr.length,ArrowRight:(ix+1)%arr.length,Home:0,End:arr.length-1}[e.key];\n  if(dest!=null){e.preventDefault();open(arr[dest].dataset.page);arr[dest].focus({preventScroll:true})}\n });\n observer=new ResizeObserver(size);observer.observe(root);if(host.chat)observer.observe(host.chat);\n window.addEventListener('lz-ext-changed',()=>draw(),{signal});\n window.addEventListener('lz-hot-update-changed',()=>draw(),{signal});\n window.addEventListener('lz-theme-registry-changed',()=>{\n  if(prefs.theme!=='dark'&&prefs.theme!=='light'&&!barThemeOf(prefs.theme)){\n   prefs.theme='dark';root.dataset.theme='dark';root.dataset.polarity='dark';savePrefs()\n  }else{\n   root.dataset.polarity=barPolarityOf(prefs.theme);\n  }\n  if(themeToggleBtn)themeToggleBtn.textContent=themeBtnLabel(prefs.theme);\n  lastBgUrl='';draw(true)\n },{signal});\n window.addEventListener('resize',size,{signal});\n dispose=host.subscribe(next=>{\n  if(next.sceneReset){const {open:wasOpen,tab}=ui;ui={...resetUI(),open:wasOpen,tab}}\n  view=next;draw(!next.sceneReset);host.view?.(view);\n  if(animated()){dock.classList.remove('lz-flash');void dock.offsetWidth;dock.classList.add('lz-flash')}\n });\n view=host.readLatest();draw();mark();host.view?.(view);return api\n}\n\nconst api={\n mount,destroy,open,close,toggle,showFloor,setSetting,resize:size,\n standees:STANDEE_PRESETS,\n skins:SKIN_LIST,\n wallpapers:WALLPAPER_ITEMS.map(([l,w])=>[l,w]),\n registerTheme:(def,opts)=>themeReg()?.registerBar(def,opts),\n unregisterTheme:(id,opts)=>themeReg()?.unregister('bar',id,opts),\n themes:()=>[['dark','卡塞尔夜间'],['light','晴昼银白'],...customBarThemes().map(t=>[t.id,t.name,t])],\n avatarUrlOf:id=>SKIN_BY_ID.has(id)?ghUrl(SKIN_BY_ID.get(id).avatarRel):'',\n cropFace:applyFaceCrop,\n testCropper:openInlineCropper,\n setFace:(actorKey,spec)=>{if(spec)prefs.faces[actorKey]=spec;else delete prefs.faces[actorKey];lastCharUrl='';savePrefs();draw(true);host.portrait?.();notifyFacesChanged()},\n setWallpaper:url=>{if(url)prefs.customWp=url;else delete prefs.customWp;lastBgUrl='';savePrefs();updateStage();draw(true)},\n refresh:()=>draw(),\n get state(){return {stat:st,settings:prefs,floor:view?.snapshot?view.floor:null,tab:ui.tab,open:ui.open}},\n tabs:()=>tabsNow()\n};\nwindow.LZBar?.destroy?.();window.LZBar=api\n})();";
const BAR_CATALOG = {"titles":["凡人·普通市民","凡人·受训武装","凡人·特种兵王","混血种·E级实战","混血种·D级实战","混血种·C级初阶","混血种·C级高阶","混血种·B级初阶","混血种·B级高阶","混血种·B级极限","高阶死侍·龙形统领","混血种·A级初阶","混血种·A级稳固","混血种·A级王牌","混血种·A级绝顶","超A级·初入鬼神","超A级·皇血中坚","超A级·人间绝顶","次代种·顶尖","超级次代种·准王门槛","超级次代种·影皇绝顶","初代种·虚弱破茧态","初代种·残缺复苏态","初代种·完全体君主下等","初代种·完全体君主标准","初代种·完全体君主上等","初代种·完全体君主绝顶","双生合体·神格初成级","双生合体·神格稳固级","双生合体·完全龙王极境","白王·圣骸新神极限","白王·远古全盛本尊","准黑王·终极契约解封态","黑王尼德霍格·至高始祖级"],"vector":["近战搏杀","言灵威能","速度机动","防御再生","精神与炼金","战术素养"],"stages":{"0/01/01":["白帝城火祭篇","黑王陨落后的白帝血火"],"0/02/01":["哀悼之翼篇","汉堡雨夜开启受诅古棺"],"0/02/02":["哀悼之翼篇","苜蓿田最后的狮心会"],"0/03/01":["旧世纪屠龙暗影篇","从冰原封龙到废校樱雨"],"0/04/01":["冰海王座篇","黑天鹅港的囚童零号"],"0/04/02":["冰海王座篇","燃烧的圣诞夜"],"0/05/01":["雨落狂流之暗篇","群星未醒时的少年岁月"],"0/05/02":["雨落狂流之暗篇","格陵兰惨案后的古井锁鬼"],"0/05/03":["雨落狂流之暗篇","台风夜高架桥逆伐奥丁"],"1/01/01":["卡塞尔之门篇","丽晶酒店的一分半弃权"],"1/01/02":["卡塞尔之门篇","影城散场后的黑鹰直升机"],"1/02/01":["夔门青铜城篇","自由一日"],"1/02/02":["夔门青铜城篇","灵视考场外洞开的青铜城"],"1/02/03":["夔门青铜城篇","三峡水下死吻诀别"],"1/03/01":["星花坠落之夜篇","安珀馆舞会后的漫天星花"],"1/03/02":["星花坠落之夜篇","英灵殿双君焰对轰"],"1/03/03":["星花坠落之夜篇","钟楼偏枪难挽龙弟殉兄"],"1/04/01":["三峡除夕诛王篇","除夕重潜青铜龙墓"],"1/04/02":["三峡除夕诛王篇","首签魔鬼契约斩火王"],"2/01/01":["仕兰雨夜归人篇","十九岁生日的同学聚会"],"2/01/02":["仕兰雨夜归人篇","全网悬赏追索南站窃案"],"2/01/03":["仕兰雨夜归人篇","润德大厦顶层的炎魔刀舞"],"2/01/04":["仕兰雨夜归人篇","雨夜送别十七岁暗恋"],"2/02/01":["折翼的中庭之蛇篇","芝加哥车站初遇夏弥"],"2/02/02":["折翼的中庭之蛇篇","群龙盛宴一亿拍下七宗罪"],"2/02/03":["折翼的中庭之蛇篇","高空坠落的中庭之蛇"],"2/02/04":["折翼的中庭之蛇篇","地下冰窖惊现大地王踪"],"2/03/01":["京城猎龙迷局篇","湮没之井四方夜战"],"2/03/02":["京城猎龙迷局篇","英灵殿听证会绝地翻盘"],"2/03/03":["京城猎龙迷局篇","飞行龙巢夜航北京"],"2/03/04":["京城猎龙迷局篇","昆明湖水下拥吻订婚"],"2/04/01":["凡王之血必以剑终篇","幽灵地铁驶向第零站"],"2/04/02":["凡王之血必以剑终篇","三度暴血手刃夏弥"],"2/04/03":["凡王之血必以剑终篇","三喝撤销斩断湿婆业舞"],"2/04/04":["凡王之血必以剑终篇","悼亡日下午茶后的凛冬"],"3/01/01":["极渊高天原篇","日本海沟的古龙心跳"],"3/01/02":["极渊高天原篇","峡山大桥雨夜斩鬼"],"3/01/03":["极渊高天原篇","专机强降横滨遭通缉"],"3/01/04":["极渊高天原篇","极乐馆里的杨贵妃之舞"],"3/01/05":["极渊高天原篇","醒神寺滚水茶道试锋芒"],"3/01/06":["极渊高天原篇","蜘蛛切一刀镇新宿"],"3/01/07":["极渊高天原篇","须弥座集结前的格陵兰旧档"],"3/01/08":["极渊高天原篇","下潜八千米黑铁神葬所"],"3/01/09":["极渊高天原篇","君焰推进器冲出八千米深渊"],"3/02/01":["东京牛郎夜奔篇","庞贝跳伞示警神灾"],"3/02/02":["东京牛郎夜奔篇","落魄千鹤町圆厅盲战"],"3/02/03":["东京牛郎夜奔篇","火场痛失麻生真"],"3/02/04":["东京牛郎夜奔篇","玉藻前时间零折剑斩圣"],"3/02/05":["东京牛郎夜奔篇","新宿高天原全员晋升牛郎"],"3/02/06":["东京牛郎夜奔篇","红莲焚尽极乐馆"],"3/02/07":["东京牛郎夜奔篇","源氏重工暗室初见巫女"],"3/02/08":["东京牛郎夜奔篇","凭小黄鸭结盟绘梨衣突围"],"3/02/09":["东京牛郎夜奔篇","那落珈电梯井的正义朋友"],"3/02/10":["东京牛郎夜奔篇","雨夜拉面摊重逢影子天皇"],"3/02/11":["东京牛郎夜奔篇","雷夜共望粉紫天空树"],"3/02/12":["东京牛郎夜奔篇","银座歌舞伎座的凄艳古事记"],"3/03/01":["神国画卷崩裂篇","夜探鹿取赤鬼川"],"3/03/02":["神国画卷崩裂篇","浅草上上签后的荒唐家宴"],"3/03/03":["神国画卷崩裂篇","惠比寿窄巷浴血狂飙"],"3/03/04":["神国画卷崩裂篇","梅津寺町的温柔落日"],"3/03/05":["神国画卷崩裂篇","双魔伪史录音设杀局"],"3/03/06":["神国画卷崩裂篇","东京塔断电伏击王将"],"3/03/07":["神国画卷崩裂篇","樱坠东京塔"],"3/04/01":["红井樱落篇","赤鬼银池单骑守约还刀"],"3/04/02":["红井樱落篇","三千度银焰焚红井"],"3/04/03":["红井樱落篇","百米海啸吞没新宿夜"],"3/04/04":["红井樱落篇","风魔抱火殉沧海"],"3/04/05":["红井樱落篇","红井裂茧爬出八岐大蛇"],"3/04/06":["红井樱落篇","神社饮血化恶鬼碎颅"],"3/04/07":["红井樱落篇","海萤岛黑日化骨殉道"],"3/04/08":["红井樱落篇","红井抽血赫尔佐格登基白王"],"3/04/09":["红井樱落篇","三万米天谴轰葬新白王"],"4A/01/01":["极北旧约前史篇","莱茵核爆后的濠江赌局"],"4A/01/02":["极北旧约前史篇","橡林孤儿院至毕业传位"],"4A/02/01":["遗忘楚子航的世界篇","破冰船潜入阿瓦隆死战奥丁"],"4A/02/02":["遗忘楚子航的世界篇","全校抹除的狮心会长"],"4A/02/03":["遗忘楚子航的世界篇","淑媛岛酒窖劫走准新娘"],"4A/02/04":["遗忘楚子航的世界篇","白衣死神血洗罗马金库"],"4A/02/05":["遗忘楚子航的世界篇","五十周年校庆的错位红榜"],"4A/03/01":["百轮梦境追痕篇","夜探圣心医院初陷神枪局"],"4A/03/02":["百轮梦境追痕篇","书库碎镜自投三院入梦"],"4A/03/03":["百轮梦境追痕篇","四十七轮死磕破黑影"],"4A/03/04":["百轮梦境追痕篇","水镜斩客机封锁孤城"],"4A/03/05":["百轮梦境追痕篇","小天女签假条劫出疯人院"],"4A/04/01":["十号高架断桥篇","百零八轮探明猎人小屋"],"4A/04/02":["十号高架断桥篇","掘废墟披甲挥村雨斩替身"],"4A/04/03":["十号高架断桥篇","以心挡枪王降高架断桥"],"5A/01/01":["全球通缉亡命篇","全球通缉夜携师姐出逃"],"5A/01/02":["全球通缉亡命篇","摘除奥丁面具借羊群破围"],"5A/01/03":["全球通缉亡命篇","乌鸦苦肉计藏人入东京神社"],"5A/01/04":["全球通缉亡命篇","梆声引暴走重炮犁长街"],"5A/02/01":["东京港雨夜悲歌篇","捕鲸巨舰启航前夜"],"5A/02/02":["东京港雨夜悲歌篇","寿喜锅宴的三死绝地约"],"5A/02/03":["东京港雨夜悲歌篇","九六码头冷库血战"],"5A/02/04":["东京港雨夜悲歌篇","蒸汽室二段君焰败苏茜"],"5A/02/05":["东京港雨夜悲歌篇","东京长堤的血色黎明"],"5A/02/06":["东京港雨夜悲歌篇","冰海幽灵黑船撞舰"],"5A/02/07":["东京港雨夜悲歌篇","因陀罗雷剑斩海德拉"],"5A/03/01":["极夜鲸歌东行篇","莫斯科白桦林的枪声"],"5A/03/02":["极夜鲸歌东行篇","极夜冰原伴鲸歌"],"5A/03/03":["极夜鲸歌东行篇","西伯利亚防弹专列东行"],"5A/03/04":["极夜鲸歌东行篇","白抹香鲸碎冰护航"],"5A/03/05":["极夜鲸歌东行篇","零二三号聚变废城"],"5A/03/06":["极夜鲸歌东行篇","深洞残龙吐暴雪"],"5A/04/01":["西伯利亚避风港篇","地堡盛宴豪掷四亿金"],"5A/04/02":["西伯利亚避风港篇","核藤教堂的风琴杀局"],"5A/04/03":["西伯利亚避风港篇","龙蜘蛛破开血茧"],"5A/04/04":["西伯利亚避风港篇","快中子引爆堆芯沉城"],"5A/04/05":["西伯利亚避风港篇","风雪荒原驶来的驼鹿车"],"5A/04/06":["西伯利亚避风港篇","避风港地宫重逢双亲"],"5A/04/07":["西伯利亚避风港篇","水银池中钉着神枪的魔鬼"],"5A/04/08":["西伯利亚避风港篇","乔薇尼冰湖血雪劫子"],"5A/04/09":["西伯利亚避风港篇","银弹揭破昂热假死局"],"4B/01/01":["神门旧事篇","高更亲王号撞向神门"],"4B/02/01":["北极之墟篇","破冰船底舱的枯树活祭"],"4B/02/02":["北极之墟篇","亚瑟王八棺斩龙爪"],"4B/02/03":["北极之墟篇","天谴坠落卡塞尔"],"4B/02/04":["北极之墟篇","四度暴血耶梦加得夺舍"],"4B/02/05":["北极之墟篇","八棺钓蛟唤醒赤鳞龙躯"],"4B/02/06":["北极之墟篇","五千万吨氢弹重启世界"],"4B/03/01":["世界坍缩之春篇","人间蒸发的楚子航"],"4B/03/02":["世界坍缩之春篇","孤岛修道院酒窖劫婚"],"4B/03/03":["世界坍缩之春篇","群青殿苏醒的长老"],"4B/03/04":["世界坍缩之春篇","错位的五十周年校庆红榜"],"4B/04/01":["γ之春终极读档篇","零号高速上的挡矛死局"],"4B/04/02":["γ之春终极读档篇","天台道破三条世界线"],"4B/04/03":["γ之春终极读档篇","精神病院里的双半脑博弈"],"4B/04/04":["γ之春终极读档篇","狐狸酒吧的校服夜宴"],"4B/04/05":["γ之春终极读档篇","γ之春百零八轮速通"],"4B/04/06":["γ之春终极读档篇","骑三蹦子破镜斩假神"],"4B/04/07":["γ之春终极读档篇","王从天降斩断高架桥"]},"atlas":[["地球","","世界"],["北美洲","地球","北美"],["美国","北美洲","美利坚"],["伊利诺伊州","美国","伊州"],["芝加哥","伊利诺伊州","Chicago",[-87.63,41.88]],["芝加哥联合车站","芝加哥","芝加哥火车站|芝加哥站",[25,55]],["芝加哥国际机场","芝加哥","奥黑尔机场",[12,30]],["维达树海","伊利诺伊州","妖精海",[42,38]],["CC1000次列车","伊利诺伊州","CC1000|卡塞尔专列",[45,32]],["卡塞尔学院","伊利诺伊州","卡塞尔大学|卡塞尔校园|Cassell",[53,27]],["学院车站","卡塞尔学院","卡塞尔学院车站",[10,85]],["英灵殿","卡塞尔学院","英灵殿广场",[48,46]],["图书馆","卡塞尔学院","学院图书馆",[65,47]],["中央控制室","图书馆","中央控制大厅|控制中心",[66,20]],["冰窖","卡塞尔学院","地下冰窖",[52,55]],["钟楼","卡塞尔学院","守夜人小屋",[40,37]],["校长办公室","卡塞尔学院","昂热校长室|校长室",[22,18]],["集线器","校长办公室","地下主机房",[50,90]],["安珀馆","卡塞尔学院","学生会总部",[69,74]],["诺顿馆","卡塞尔学院","诺顿馆露台",[36,63]],["狮心会馆","卡塞尔学院","狮心会总部",[30,57]],["学生宿舍","卡塞尔学院","宿舍楼",[81,71]],["303宿舍","学生宿舍","303寝室",[45,41]],["304宿舍","学生宿舍","304寝室",[55,41]],["装备部实验室","卡塞尔学院","瓦特阿尔海姆",[16,66]],["执行部总部","卡塞尔学院","执行部办公室",[71,41]],["学院教堂","卡塞尔学院","卡塞尔教堂",[33,35]],["学院食堂","卡塞尔学院","学生餐厅",[75,68]],["游泳馆","卡塞尔学院","游泳课考场",[65,63]],["纽约","美国","纽约市",[-74.01,40.71]],["古巴","北美洲","古巴共和国",[-79.5,21.5]],["格陵兰","北美洲","格陵兰海域",[-42,72]],["亚洲","地球","亚细亚"],["中国","亚洲","中国境内"],["南方小城","中国","滨海小城|滨海城市|滨海市|南方故乡城市|故乡小城",[77,65]],["仕兰中学","南方小城","仕兰|仕兰学校",[28,51]],["丽晶酒店","南方小城","丽晶大酒店",[57,32]],["叔叔家","南方小城","路明非家|婶婶家",[40,60]],["万达影城","南方小城","万达电影院",[47,56]],["市立第三医院","南方小城","市三院",[64,37]],["狐狸酒吧","南方小城","狐狸小酒吧",[52,31]],["寰亚集团","南方小城","寰亚|寰亚集团办公楼",[15,82]],["楚天骄宿舍","寰亚集团","楚天骄单身宿舍",[30,62]],["楚天骄密室","寰亚集团","地下三层密室|寰亚地下三层|楚天骄的密室",[52,77],1],["高架桥","南方小城","城市高架|高架路",[68,48]],["零号高速","南方小城","零号高速公路",[78,45],1],["奥丁尼伯龙根","高架桥","奥丁的尼伯龙根|雨夜高架幻境",[51,45],1],["北京","中国","北京市",[116.41,39.9]],["北京地铁","北京","地铁一号线|北京地铁一号线",[45,55]],["西单大厦","北京","西单商场",[40,45]],["北京西郊地铁修理厂","北京","废弃地铁修理厂",[17,52]],["大地与山之王的尼伯龙根","北京地铁","北京尼伯龙根|北京地铁尼伯龙根|地铁尼伯龙根",[52,54],1],["幽灵列车","大地与山之王的尼伯龙根","幽灵地铁",[15,60],1],["废弃站台","大地与山之王的尼伯龙根","废弃月台",[24,64],1],["芬里厄巢穴","大地与山之王的尼伯龙根","芬里厄所在空间|芬里厄的巢穴",[82,26],1],["长江三峡","中国","三峡水库|三峡库区|三峡",[110.3,31]],["白帝城","长江三峡","夔门",[109.57,31.04]],["青铜城","长江三峡","水下青铜城|青铜与火之王宫殿",[46,76],1],["摩尼亚赫号","长江三峡","摩尼亚赫",[39,72]],["上海","中国","上海市",[121.47,31.23]],["香港","中国","香港岛",[114.17,22.32]],["澳门","中国","澳门半岛",[113.54,22.2]],["日本","亚洲","日本国"],["北海道","日本","北海道岛",[142.5,43.2]],["东京","日本","东京都|东京市",[139.69,35.69]],["新宿区","东京","新宿",[35,48]],["歌舞伎町","新宿区","歌舞伎町一番街",[47,62]],["高天原夜总会","歌舞伎町","高天原|高天原牛郎店|高天原俱乐部",[50,55]],["大海厅","高天原夜总会","高天原四楼|环形鱼缸大厅",[60,17]],["源氏重工","东京","源氏重工大厦|蛇岐八家本部",[62,54]],["源氏重工神社","源氏重工","源氏重工顶层神社",[51,14],1],["东京塔","东京","东京铁塔",[139.745,35.659]],["东京湾","日本","东京湾海域",[139.8,35.45]],["东京迪士尼乐园","日本","迪士尼乐园|迪士尼",[139.88,35.63]],["明治神宫","东京","明治神宮",[139.7,35.68]],["成田机场","日本","成田国际机场",[140.39,35.77]],["红井","日本","藏骸之井|藏骸井",[55,59],1],["京都","日本","京都市",[135.77,35.01]],["大阪","日本","大阪市",[135.5,34.69]],["富士山","日本","富士山麓",[138.73,35.36]],["俄罗斯","地球","俄罗斯联邦"],["西伯利亚","俄罗斯","西伯利亚地区",[99,62]],["黑天鹅港","西伯利亚","黑天鹅港基地",[57,12],1],["023号城","西伯利亚","零二三号城|023城",[41,28],1],["莫斯科","俄罗斯","莫斯科市",[37.62,55.75]],["欧洲","地球","欧陆"],["意大利","欧洲","意大利共和国"],["罗马","意大利","罗马市",[12.5,41.9]],["加图索家族庄园","意大利","加图索庄园",[38,32]],["罗马金库","罗马","罗马地下金库",[51,63],1],["英国","欧洲","英格兰"],["伦敦","英国","伦敦市",[-0.13,51.51]],["皮卡迪利广场","伦敦","皮卡迪利",[-0.134,51.51]],["法国","欧洲","法兰西"],["巴黎","法国","巴黎市",[2.35,48.86]],["德国","欧洲","德意志"],["卡塞尔庄园","德国","卡塞尔家族庄园",[55,45]],["北极圈","地球","北冰洋|极北冰海"],["北极之墟","北极圈","北极墟",[52,30],1],["太平洋","地球","太平洋海域"],["须弥座","太平洋","须弥座平台",[34,42]],["高天原海底古城","太平洋","高天原|高天原海床|海底高天原|高天原古城|高天原海底废墟",[38,55],1],["列宁号残骸","高天原海底古城","列宁号残骸",[48,56],1],["陆上高天原幻象","高天原海底古城","高天原|陆上高天原|高天原皇道幻象",[61,25],1],["迪里雅斯特号","太平洋","迪里雅斯特",[38,55]],["南极洲","地球","南极"],["非洲","地球","非洲大陆"],["大洋洲","地球","澳洲"],["南美洲","地球","南美"]],"aliases":{"路明非":["路明非"],"李嘉图·M·路":["路明非"],"李嘉图":["路明非"],"夕阳的刻痕":["路明非"],"S级新生":["路明非"],"零号病人":["路明非"],"楚子航":["楚子航"],"杀胚":["楚子航"],"楚师兄":["楚子航"],"戴奥丁面具的骑士":["楚子航"],"少年楚子航":["楚子航"],"奥丁烙印操控下的楚子航":["楚子航"],"恺撒·加图索":["恺撒·加图索"],"恺撒":["恺撒·加图索"],"凯撒":["恺撒·加图索"],"陈墨瞳":["陈墨瞳"],"诺诺":["陈墨瞳"],"红发巫女":["陈墨瞳"],"幼年诺诺":["陈墨瞳"],"芬格尔·冯·弗林斯":["芬格尔·冯·弗林斯"],"芬格尔":["芬格尔·冯·弗林斯"],"废柴师兄":["芬格尔·冯·弗林斯"],"肯德基先生":["芬格尔·冯·弗林斯"],"青铜面具":["芬格尔·冯·弗林斯"],"炎之龙斩者":["芬格尔·冯·弗林斯"],"离线芬格尔":["芬格尔·冯·弗林斯"],"路鸣泽":["路鸣泽"],"路鸣泽（魔鬼）":["路鸣泽"],"小魔鬼":["路鸣泽"],"零号":["路鸣泽"],"黑西装瓷娃娃男孩":["路鸣泽"],"源稚生":["源稚生"],"天照命":["源稚生"],"源家大家长":["源稚生"],"希尔伯特·让·昂热":["希尔伯特·让·昂热"],"昂热":["希尔伯特·让·昂热"],"校长":["希尔伯特·让·昂热"],"昂热校长":["希尔伯特·让·昂热"],"酒德麻衣":["酒德麻衣"],"长腿妞":["酒德麻衣"],"麻衣":["酒德麻衣"],"老板麾下忍者":["酒德麻衣"],"三无少女":["酒德麻衣"],"鹭鸶":["酒德麻衣"],"零":["零"],"蕾娜塔":["零"],"Renata":["零"],"冰山女王":["零"],"镜瞳少女":["零"],"蕾娜塔/零":["零"],"苏恩曦":["苏恩曦"],"薯片妞":["苏恩曦"],"天演少女":["苏恩曦"],"买家“ENXI”":["苏恩曦"],"亚历山大·布宁":["亚历山大·布宁"],"年轻的亚历山大·布宁":["亚历山大·布宁"],"亚历山大·布宁本体":["亚历山大·布宁"],"亚历山大·布宁克隆体":["亚历山大·布宁"],"赫尔佐格":["赫尔佐格"],"邦达列夫":["赫尔佐格"],"橘政宗":["赫尔佐格"],"王将（本尊）":["赫尔佐格"],"白王赫尔佐格":["赫尔佐格"],"王将":["赫尔佐格"],"化名邦达列夫的神秘引路人":["赫尔佐格"],"冯·施耐德":["冯·施耐德"],"施耐德":["冯·施耐德"],"施耐德教授":["冯·施耐德"],"执行部部长":["冯·施耐德"],"乌鸦":["乌鸦"],"佐伯龙治":["乌鸦"],"诺玛":["诺玛"],"诺玛·劳恩斯":["诺玛"],"EVA":["诺玛"],"Eva":["诺玛"],"源稚女":["源稚女"],"风间琉璃":["源稚女"],"梦貘":["源稚女"],"须佐之男命":["源稚女"],"上杉绘梨衣":["上杉绘梨衣"],"绘梨衣":["上杉绘梨衣"],"红发巫女公主":["上杉绘梨衣"],"夏弥":["夏弥"],"耶梦加得":["夏弥"],"大地与山之王（妹）":["夏弥"],"耶梦加得/夏弥":["夏弥"],"矢吹樱":["矢吹樱"],"樱":["矢吹樱"],"曼施坦因":["曼施坦因"],"曼施坦因教授":["曼施坦因"],"风纪主任":["曼施坦因"],"萨沙·雷巴尔科":["萨沙·雷巴尔科"],"萨沙":["萨沙·雷巴尔科"],"奥丁":["奥丁"],"独眼神王":["奥丁"],"迈巴赫骑士":["奥丁"],"“奥丁”":["奥丁"],"弗拉梅尔":["弗拉梅尔"],"尼古拉斯·弗拉梅尔":["弗拉梅尔"],"佛拉梅尔":["弗拉梅尔"],"副校长":["弗拉梅尔"],"守夜人":["弗拉梅尔"],"守夜人弗拉梅尔":["弗拉梅尔"],"副校长弗拉梅尔":["弗拉梅尔"],"弗拉梅尔导师":["弗拉梅尔"],"帕西·加图索":["帕西·加图索"],"帕西":["帕西·加图索"],"秘书帕西":["帕西·加图索"],"古德里安":["古德里安"],"古德里安教授":["古德里安"],"陈雯雯":["陈雯雯"],"文学社社长":["陈雯雯"],"阿巴斯":["阿巴斯"],"阿巴斯·扎希尔":["阿巴斯"],"阿卜杜拉·阿巴斯":["阿巴斯"],"克里斯廷娜·卡巴耶娃":["克里斯廷娜·卡巴耶娃"],"克里斯廷娜":["克里斯廷娜·卡巴耶娃"],"克里斯廷娜血茧":["克里斯廷娜·卡巴耶娃"],"路麟城":["路麟城"],"路谷城":["路谷城"],"叔叔":["路谷城"],"奥金涅茨":["奥金涅茨"],"奥金涅茨备份体":["奥金涅茨"],"奥金涅茨蜕生体":["奥金涅茨"],"乔薇尼":["乔薇尼"],"苏茜":["苏茜"],"狮心会副会长":["苏茜"],"赵孟华":["赵孟华"],"赵公子":["赵孟华"],"兰斯洛特":["兰斯洛特"],"副会长":["兰斯洛特"],"守望者":["兰斯洛特"],"诺顿":["诺顿"],"老唐":["诺顿"],"罗纳德·唐":["诺顿"],"青铜与火之王（兄）":["诺顿"],"李熊":["诺顿"],"座头鲸":["座头鲸"],"贝奥武夫":["贝奥武夫"],"瑞吉蕾芙":["瑞吉蕾芙"],"柳淼淼":["柳淼淼"],"麦卡伦":["麦卡伦"],"夜叉":["夜叉"],"源氏重工巨汉":["夜叉"],"苏晓樯":["苏晓樯"],"苏小樯":["苏晓樯"],"苏晓嫱":["苏晓樯"],"小天女":["苏晓樯"],"弗罗斯特·加图索":["弗罗斯特·加图索"],"弗罗斯特":["弗罗斯特·加图索"],"庞贝代理":["弗罗斯特·加图索"],"苏小妍":["苏小妍"],"楚子航母亲":["苏小妍"],"维多利亚·斯诺顿":["维多利亚·斯诺顿"],"维多利亚":["维多利亚·斯诺顿"],"风魔小太郎":["风魔小太郎"],"上杉越":["上杉越"],"拉面师傅":["上杉越"],"老爹":["上杉越"],"前代影皇":["上杉越"],"伊莎贝尔":["伊莎贝尔"],"伊莎贝拉":["伊莎贝尔"],"文森特·冯·安德烈斯":["文森特·冯·安德烈斯"],"文森特":["文森特·冯·安德烈斯"],"婶婶":["婶婶"],"庞贝·加图索":["庞贝·加图索"],"庞贝":["庞贝·加图索"],"雪":["雪"],"宫本志雄":["宫本志雄"],"樱井七海":["樱井七海"],"邵一峰":["邵一峰"],"邵公子":["邵一峰"],"童年邵公子":["邵一峰"],"冈萨雷斯":["冈萨雷斯"],"图灵":["图灵"],"梅涅克·卡塞尔":["梅涅克·卡塞尔"],"梅涅克":["梅涅克·卡塞尔"],"初代狮心会长":["梅涅克·卡塞尔"],"犬山贺":["犬山贺"],"犬山家主":["犬山贺"],"初代日本分部长":["犬山贺"],"藤原信之介":["藤原信之介"],"路山彦":["路山彦"],"山彦老师":["路山彦"],"汉高":["汉高"],"菲德里斯·冯·汉高":["汉高"],"快手汉高":["汉高"],"楚天骄":["楚天骄"],"迈巴赫司机":["楚天骄"],"时间零专员":["楚天骄"],"楚天骄全息残影":["楚天骄"],"康斯坦丁":["康斯坦丁"],"青铜与火之王（弟）":["康斯坦丁"],"李雾月":["李雾月"],"嵬名雾月":["李雾月"],"西夏古尸少年":["李雾月"],"芬里厄":["芬里厄"],"大地与山之王（兄）":["芬里厄"],"海拉":["芬里厄"],"叶胜":["叶胜"],"叶胜师兄":["叶胜"],"奥列夫":["奥列夫"],"路鸣泽·堂弟":["路鸣泽·堂弟"],"路鸣泽（堂弟）":["路鸣泽·堂弟"],"麻生真":["麻生真"],"索尼娅":["索尼娅"],"龙马弦一郎":["龙马弦一郎"],"曼斯·龙德施泰特":["曼斯·龙德施泰特"],"曼斯":["曼斯·龙德施泰特"],"三峡端的曼斯":["曼斯·龙德施泰特"],"娜塔莎":["娜塔莎"],"老赫尔佐格博士":["老赫尔佐格博士"],"酒德亚纪":["酒德亚纪"],"亚纪":["酒德亚纪"],"藤原勘助":["藤原勘助"],"藤原堪助":["藤原勘助"],"伊丽莎白·洛朗":["伊丽莎白·洛朗"],"洛朗女爵":["伊丽莎白·洛朗"],"夏洛子爵":["夏洛子爵"],"富山雅史":["富山雅史"],"徐淼淼":["徐淼淼"],"杜登":["杜登"],"樱井小暮":["樱井小暮"],"甘贝特侯爵":["甘贝特侯爵"],"范德比尔特":["范德比尔特"],"初代星之玛利亚":["初代星之玛利亚"],"利维坦":["利维坦"],"唐森":["唐森"],"罗马里奥·唐森":["唐森"],"安娜":["安娜"],"木村浩":["木村浩"],"海狗爪子":["海狗爪子"],"瓦洛佳":["瓦洛佳"],"黑王尼德霍格":["黑王尼德霍格"],"尼德霍格":["黑王尼德霍格"],"黑王尼德霍格胚胎":["黑王尼德霍格"],"卡尔副部长":["卡尔副部长"],"卡尔":["卡尔副部长"],"塞尔玛":["塞尔玛"],"屠小娇":["屠小娇"],"巴布鲁":["巴布鲁"],"林凤隆":["林凤隆"],"弗里德里希·冯·隆":["林凤隆"],"张伯伦少校":["张伯伦少校"],"徐岩岩":["徐岩岩"],"樱井明":["樱井明"],"赫尔薇尔":["赫尔薇尔"],"阿尔法":["阿尔法"],"鬼":["鬼"],"万博倩":["万博倩"],"博倩":["万博倩"],"中岛早苗":["中岛早苗"],"公猪尼奥":["公猪尼奥"],"唐威":["唐威"],"奥尔露恩":["奥尔露恩"],"安东":["安东"],"安德鲁·加图索":["安德鲁·加图索"],"宫本泽":["宫本泽"],"小钱形平次":["小钱形平次"],"布莱尔·比特纳":["布莱尔·比特纳"],"帕西诺":["帕西诺"],"森隆子":["森隆子"],"烟灰":["烟灰"],"爱德华":["爱德华"],"白王":["白王"],"圣骸":["白王"],"绫小路熏":["绫小路熏"],"老林":["老林"],"舞王":["舞王"],"莫德勒":["莫德勒"],"辉夜姬":["辉夜姬"],"野田寿":["野田寿"],"长谷川义隆":["长谷川义隆"],"青木千夏":["青木千夏"],"马克西姆":["马克西姆"],"马耶克勋爵":["马耶克勋爵"],"陈墨瞳之父":["陈墨瞳之父"],"陈先生":["陈墨瞳之父"],"诺诺生父":["陈墨瞳之父"]},"events":[["1-0003-03","0/01/01","神话纪元","神话纪元","常规主线","神话纪元","黑王诛白王立铜柱",["格陵兰"]],["3-0020-03","0/01/01","神话纪元","神话纪元","常规主线","神话纪元","白王留骨复生沉高天原",["东京","高天原夜总会","东京湾","北极圈","太平洋","高天原海底古城","陆上高天原幻象"]],["3-0022-03","0/01/01","神话纪元","神话纪元","常规主线","神话纪元","水银难绝圣骸两度化蛇沉古城",["高天原夜总会","红井","太平洋","高天原海底古城","陆上高天原幻象"]],["1-0002-03","0/01/01","神话纪元","神话纪元","常规主线","神话纪元","黑王尼德霍格冰峰王座陨落",[]],["1-0007-06","0/01/01","0033-06-15","0033-06-15","常规主线","历史往事","诺顿化李熊铸骨殖瓶",["青铜城"]],["0-0001-01","0/01/01","0036-12-25","0036-12-25","常规主线","历史往事","白帝城火祭康斯坦丁",["白帝城"]],["0-0001-02","0/01/01","0452-06-15","0453-09-14","常规主线","历史往事","阿提拉兵挫罗马饮毒陨命婚帐",["地球","罗马"]],["2-0012-05","0/01/01","1626-05-30","1626-05-30","常规主线","历史往事","王恭厂龙王惊醒致天启核爆天变",["北京"]],["0-0001-03","0/01/01","1839-06-03","1839-06-22","常规主线","历史往事","林则徐虎门暗毁次代龙骨",[]],["0-0002-06","0/02/01","1893-10-15","1893-10-17","常规主线","历史往事","路山彦印第安保留地救鬼收徒",["美国","欧洲"]],["2-0008-03","0/02/01","1896-10-15","1896-10-15","常规主线","历史往事","梅涅克煎鹅肝立狮心传薪约",["英国"]],["0-0002-07","0/02/01","1897-10-17","1897-10-17","常规主线","历史往事","汉堡成年舞会鬼表白路山彦心碎",["德国"]],["0-0001-06","0/02/01","1900-09-21","1900-09-21","常规主线","历史往事","汉堡港雨夜交割受诅古棺",["德国"]],["0-0001-07","0/02/01","1900-09-21","1900-09-21","常规主线","历史往事","狮心会雨夜击掌",["卡塞尔庄园"]],["0-0001-08","0/02/01","1900-09-21","1900-09-21","常规主线","历史往事","解剖误刺古尸昂热巨钉镇心",["卡塞尔庄园"]],["0-0001-09","0/02/01","1900-09-21","1900-09-21","常规主线","历史往事","建校定名夜莫德勒注药醒龙王",["卡塞尔庄园"]],["0-0001-10","0/02/01","1900-09-21","1900-09-21","常规主线","历史往事","血战龙王三杰陷酒窖",["卡塞尔庄园"]],["0-0002-01","0/02/02","1900-09-21","1900-09-21","常规主线","历史往事","梅涅克血火继位护黑卵突围",["卡塞尔庄园"]],["0-0002-02","0/02/02","1900-09-21","1900-09-21","常规主线","历史往事","苜蓿田夜遇清廷缝唇死侍伏击",["卡塞尔庄园"]],["0-0002-03","0/02/02","1900-09-21","1900-09-21","常规主线","历史往事","路山彦暴血撼王域",["卡塞尔庄园"]],["0-0002-04","0/02/02","1900-09-21","1900-09-21","常规主线","历史往事","银翼护车甘贝特铜片封密档",[]],["0-0002-05","0/02/02","1900-09-21","1900-09-21","常规主线","历史往事","甘贝特驾车撞碎无尘之地",[]],["0-0002-08","0/02/02","1900-09-21","1900-09-21","常规主线","历史往事","路山彦毁目死锁龙翼鬼迟疑饮恨",["卡塞尔庄园"]],["0-0002-09","0/02/02","1900-09-21","1900-09-21","常规主线","历史往事","梅涅克断辫送挚友死斗李雾月",["卡塞尔庄园"]],["0-0003-02","0/03/01","1908-12-25","1909-08-24","常规主线","历史往事","拉斯普京熔铁封龙巢",["北极圈"]],["0-0003-03","0/03/01","1916-12-29","1918-07-28","常规主线","历史往事","应拉斯普京死谶皇女复生",[]],["0-0003-04","0/03/01","1923-06-12","1963-11-11","常规主线","历史往事","掘通龙巢启δ计划",["西伯利亚","北极圈"]],["3-0020-06","0/03/01","1934-08-15","1934-08-15","常规主线","历史往事","上杉越加冕傀儡影皇",["日本","罗马","法国"]],["3-0020-07","0/03/01","1945-09-02","1945-09-03","常规主线","历史往事","知母惨死焚老神社杀妻弃位",["东京","罗马"]],["3-0015-07","0/03/01","1946-04-05","1946-04-05","常规主线","历史往事","犬山贺废校护妓初遇昂热",["东京"]],["3-0015-08","0/03/01","1948-07-15","1948-07-15","常规主线","历史往事","昂热驻日训徒破十番",["东京"]],["2-0007-03","0/04/01","1991-07-17","1991-07-17","常规主线","历史往事","路麟城夫妇赌命分娩保子降世",[]],["0-0002-10","0/04/01","1991-11-15","1991-11-15","常规主线","历史往事","月圆夜黑蛇碎门啸冰海",["黑天鹅港","北极圈"]],["0-0003-01","0/04/01","1991-11-22","1991-11-22","常规主线","历史往事","邦达列夫冒雪抵港会老博士",["西伯利亚","黑天鹅港","北极圈"]],["0-0003-05","0/04/01","1991-11-23","1991-11-23","常规主线","历史往事","邦达列夫炸像探龙豪赌二十亿",["黑天鹅港"]],["0-0003-06","0/04/01","1991-11-23","1991-11-23","常规主线","历史往事","蕾娜塔夜闯禁区结识囚童零号",["黑天鹅港"]],["0-0003-07","0/04/01","1991-11-23","1991-11-23","常规主线","历史往事","安东凝空挡弹照出隐形潜客",["黑天鹅港"]],["0-0003-08","0/04/01","1991-11-23","1991-11-23","常规主线","历史往事","零号威压解缚染血救护蕾娜塔",[]],["0-0004-01","0/04/01","1991-11-24","1991-11-24","常规主线","历史往事","皇孙极光召机密谋迁港",["黑天鹅港"]],["0-0004-02","0/04/02","1991-12-21","1991-12-21","常规主线","历史往事","烟囱逃亡誓约撞期天鹅之死",[]],["0-0004-03","0/04/02","1991-12-23","1991-12-23","常规主线","历史往事","蕾娜塔钻管盗枪驯犬",["黑天鹅港"]],["0-0004-04","0/04/02","1991-12-24","1991-12-24","常规主线","历史往事","致幻狂欢夜零号升龙拳救美共舞",[]],["0-0004-05","0/04/02","1991-12-24","1991-12-24","常规主线","历史往事","死龙遭劫升空长吟震塌火墙",[]],["0-0004-06","0/04/02","1991-12-25","1991-12-25","常规主线","历史往事","毁港夜零号赐血塑新生",["黑天鹅港"]],["0-0004-07","0/04/02","1991-12-25","1991-12-25","常规主线","历史往事","零号唤无茧死龙全灭战机",["北极圈"]],["0-0005-01","0/04/02","1992-01-25","1992-01-25","常规主线","历史往事","零号买断监护权并诛杀契切林夫妇",["图书馆","莫斯科"]],["0-0005-02","0/04/02","1992-01-25","1992-01-25","常规主线","历史往事","蕾娜塔蜕变赴站遇封锁南逃",["莫斯科"]],["0-0005-03","0/04/02","1992-01-26","1992-01-27","常规主线","历史往事","雪原揭谎赐名零",["西伯利亚"]],["3-0037-04","0/05/01","1992-05-15","1992-05-15","常规主线","历史往事","赫尔佐格弑盟友夺三皇",["日本","东京"]],["3-0030-03","0/05/01","1996-05-15","1996-05-15","常规主线","历史往事","战火童兵换饭归国遭弃",["日本"]],["3-0014-05","0/05/01","1997-05-15","1997-05-15","常规主线","历史往事","顽劣小恺撒获母赞善良",["意大利","加图索家族庄园"]],["3-0023-02","0/05/01","1999-08-15","1999-08-15","常规主线","历史往事","神社习舞后幼弟被独留深山",[]],["3-0031-05","0/05/01","2000-07-15","2000-07-15","常规主线","历史往事","少年源稚生厌黑道家宴拒收养",[]],["3-0031-06","0/05/01","2001-03-15","2001-03-15","常规主线","历史往事","毕业礼黑车夹道迎少主",[]],["3-0012-01","0/05/01","2001-04-15","2001-04-29","常规主线","历史往事","亿万官邸专养双猫",[]],["3-0001-03","0/05/01","2001-06-20","2001-06-20","常规主线","历史往事","楚子航苦练剑道三年雪辱",[]],["3-0007-08","0/05/01","2002-07-15","2002-07-15","常规主线","历史往事","十二岁恺撒买两千台游戏机斗管家",["意大利","加图索家族庄园"]],["3-0008-04","0/05/02","2002-11-07","2002-11-07","常规主线","历史往事","施耐德潜格陵兰冰海伤幼龙",["格陵兰"]],["3-0008-07","0/05/02","2003-02-15","2003-05-14","常规主线","历史往事","副校长荒唐认子长信诉羁绊",["卡塞尔学院","游泳馆"]],["3-0030-04","0/05/02","2003-05-15","2003-05-15","常规主线","历史往事","煤油室握手许漂亮女孩之约",[]],["3-0031-02","0/05/02","2003-08-15","2003-08-15","常规主线","历史往事","源稚女饮药酒梦中化鬼",[]],["3-0023-03","0/05/02","2003-08-15","2003-08-15","常规主线","历史往事","撞破鹿取血案挥刀斩亲弟",[]],["3-0031-03","0/05/02","2003-08-18","2003-08-18","常规主线","历史往事","舞台封龙王受木梆控双魂",[]],["0-0005-04","0/05/03","2004-07-03","2004-07-03","常规主线","历史往事","台风夜迈巴赫接子驶上诡异高架",["仕兰中学","高架桥"]],["0-0005-05","0/05/03","2004-07-03","2004-07-03","常规主线","历史往事","错放民谣引爆父子怨",["高架桥"]],["0-0005-06","0/05/03","2004-07-03","2004-07-03","常规主线","尼伯龙根幻境","初开灵视见生父村雨斩敌",["高架桥"]],["0-0005-07","0/05/03","2004-07-03","2004-07-03","常规主线","尼伯龙根幻境","楚天骄时间零逆伐奥丁",["高架桥"]],["0-0005-08","0/05/03","2004-07-03","2004-07-04","常规主线","尼伯龙根幻境","楚天骄掷刀破壁换爱子独活",["高架桥"]],["2-0015-06","0/05/03","2007-07-15","2007-07-15","常规主线","历史往事","古龙潜仕兰窥烙印抹去记忆",["仕兰中学"]],["3-0007-02","0/05/03","2008-10-15","2008-10-15","常规主线","历史往事","恺撒鸣双枪跳三楼追新生诺诺",["卡塞尔学院","学生宿舍"]],["2-0009-03","0/05/03","2009-04-15","2009-04-25","常规主线","历史往事","楚子航扮孕妇跃楼诛凶",["美国","纽约"]],["1-0001-01","1/01/01","2009-05-15","2009-05-15","常规主线","现实主线","初收卡塞尔来信星际败给诺诺",["中国","南方小城","叔叔家"]],["1-0001-02","1/01/01","2009-05-16","2009-05-16","常规主线","现实主线","老唐跨洋视频辅导面试口语",["纽约","南方小城"]],["1-0001-03","1/01/01","2009-05-17","2009-05-17","常规主线","现实主线","丽晶酒店荒诞面试一分半弃权",["丽晶酒店"]],["1-0001-04","1/01/01","2009-05-17","2009-05-17","常规主线","现实主线","古德里安夜抵揭晓唯一S级",["丽晶酒店","叔叔家"]],["1-0001-05","1/01/01","2009-05-18","2009-05-18","常规主线","现实主线","读家书痛哭误入女厕遇诺诺",["丽晶酒店"]],["1-0001-06","1/01/01","2009-05-18","2009-05-18","常规主线","现实主线","诺诺留守怂恿路明非告白",["丽晶酒店","叔叔家"]],["1-0001-07","1/01/02","2009-05-20","2009-05-20","常规主线","现实主线","为表白天台拒卡塞尔",["高架桥"]],["1-0001-08","1/01/02","2009-05-21","2009-05-21","常规主线","现实主线","万达影城沦为赵孟华告白字母",["万达影城"]],["1-0001-09","1/01/02","2009-05-21","2009-05-21","常规主线","现实主线","诺诺盛装劫场驾法拉利救明非",["万达影城","高架桥"]],["1-0001-10","1/01/02","2009-05-21","2009-05-21","常规主线","现实主线","声纹激活S级权限黑鹰降临",["南方小城"]],["1-0002-01","1/01/02","2009-09-01","2009-09-02","常规主线","现实主线","滞留车站遇芬格尔夜梦路鸣泽",["美国","芝加哥","芝加哥联合车站","芝加哥国际机场"]],["1-0002-02","1/01/02","2009-09-03","2009-09-03","常规主线","现实主线","CC1000快车揭秘屠龙使命",["芝加哥","芝加哥联合车站","CC1000次列车"]],["1-0002-04","1/02/01","2009-09-03","2009-09-03","常规主线","现实主线","开枪验鳞唤醒红龙崽",["卡塞尔学院"]],["1-0002-05","1/02/01","2009-09-03","2009-09-03","常规主线","现实主线","自由一日诺诺护路明非中弹",["卡塞尔学院"]],["1-0002-06","1/02/01","2009-09-03","2009-09-03","常规主线","现实主线","双杀恺撒楚子航夺冠自由一日",[]],["1-0002-07","1/02/01","2009-09-03","2009-09-03","常规主线","现实主线","昂热巡夔门论放养天才",["中国","长江三峡","白帝城","摩尼亚赫号"]],["1-0002-08","1/02/01","2009-09-03","2009-09-03","常规主线","现实主线","免疫龙文又惊闻诺诺属恺撒",["卡塞尔学院","学生宿舍"]],["1-0003-01","1/02/01","2009-09-03","2009-09-03","常规主线","现实主线","恺撒让馆夜师兄弟刷卡享盛宴",["诺顿馆"]],["1-0003-02","1/02/01","2009-09-03","2009-09-03","常规主线","现实主线","古德里安忆旧劝瞒白王疑云",["卡塞尔学院","图书馆"]],["1-0003-04","1/02/01","2009-09-03","2009-09-03","常规主线","现实主线","芬格尔两千五百刀兜售3E旧题",["303宿舍"]],["1-0003-05","1/02/02","2009-09-03","2009-09-03","常规主线","现实主线","急编雌白王瞒过施耐德",["图书馆"]],["1-0003-06","1/02/02","2009-09-03","2009-09-03","常规主线","现实主线","地下四十米夜会EVA托付包庇",["图书馆"]],["1-0003-07","1/02/02","2009-09-03","2009-09-03","常规主线","现实主线","豪赌夜路明非挑灯摹卷",["安珀馆","303宿舍"]],["1-0004-01","1/02/02","2009-09-04","2009-09-04","常规主线","现实主线","满场灵视唯路明非与零清醒",["卡塞尔学院","图书馆"]],["1-0004-02","1/02/02","2009-09-04","2009-09-04","常规主线","现实主线","梦醒惊现第九张卷",[]],["1-0004-03","1/02/02","2009-09-04","2009-09-04","常规主线","现实主线","叶胜亚纪深潜三峡震裂青铜巨墙",["长江三峡","摩尼亚赫号"]],["1-0004-04","1/02/02","2009-09-04","2009-09-04","常规主线","现实主线","钥匙献血喂活灵洞开青铜王城",["摩尼亚赫号"]],["1-0004-05","1/02/02","2009-09-04","2009-09-04","常规主线","现实主线","亚纪灵视割索误启青铜城巨钟",["青铜城"]],["1-0004-06","1/02/03","2009-09-04","2009-09-04","常规主线","现实主线","路鸣泽入梦解封黑羊开图秘籍",["303宿舍"]],["1-0004-07","1/02/03","2009-09-04","2009-09-04","常规主线","现实主线","黑羊破墙秒解青铜城活体地图",["卡塞尔学院","图书馆","摩尼亚赫号"]],["1-0005-01","1/02/03","2009-09-04","2009-09-04","常规主线","现实主线","深水一吻诀别亚纪推铜罐殉职",["青铜城","摩尼亚赫号"]],["1-0005-02","1/02/03","2009-09-04","2009-09-04","常规主线","现实主线","龙侍毁机吞炸弹",["长江三峡","摩尼亚赫号"]],["1-0005-03","1/02/03","2009-09-04","2009-09-04","常规主线","现实主线","夜闯三峡船闸腰斩追击龙侍",["长江三峡"]],["1-0005-04","1/02/03","2009-09-04","2009-09-04","常规主线","现实主线","败给黑王旋获校长奖学金",["卡塞尔学院","图书馆"]],["1-0005-05","1/02/03","2009-09-04","2009-09-04","常规主线","现实主线","昂热船闸收龙卵点烟送曼斯",["卡塞尔学院","图书馆","长江三峡","摩尼亚赫号"]],["1-0005-06","1/02/03","2009-09-04","2009-09-04","常规主线","现实主线","三社齐抢新晋S级",["安珀馆"]],["1-0005-07","1/03/01","2009-09-05","2009-09-05","常规主线","现实主线","树丛窥宴被诺诺抓入场",["安珀馆"]],["1-0006-01","1/03/01","2009-09-05","2009-09-05","常规主线","现实主线","探戈出丑获零救场",["安珀馆"]],["1-0006-02","1/03/01","2009-09-05","2009-09-05","常规主线","现实主线","恺撒演说逼表态突遭枪手炸校门",["图书馆","安珀馆"]],["1-0006-03","1/03/01","2009-09-05","2009-09-05","常规主线","现实主线","夜驾超跑逢魔鬼赐花咒",["安珀馆"]],["1-0006-04","1/03/01","2009-09-05","2009-09-05","常规主线","现实主线","山泉知生日心事立追求约",[]],["1-0006-05","1/03/01","2009-09-05","2009-09-05","常规主线","现实主线","守夜人熄烛解戒",["英灵殿","图书馆","钟楼"]],["1-0006-06","1/03/01","2009-09-05","2009-09-05","常规主线","现实主线","诺诺叹归墟苦等庆生电落空",[]],["1-0006-07","1/03/01","2009-09-05","2009-09-05","常规主线","现实主线","老唐黑卡闯机房获EVA指路",["图书馆"]],["1-0006-08","1/03/01","2009-09-05","2009-09-05","常规主线","现实主线","庆生烟花惹诺诺破涕笑",[]],["1-0007-01","1/03/02","2009-09-05","2009-09-05","常规主线","现实主线","三导师互揭底牌护犊",["英灵殿","图书馆"]],["1-0007-02","1/03/02","2009-09-05","2009-09-05","常规主线","现实主线","山路论言灵揪鼻自拍",[]],["1-0007-03","1/03/02","2009-09-05","2009-09-05","常规主线","现实主线","老唐坠池慑白鲨",[]],["1-0007-04","1/03/02","2009-09-05","2009-09-05","常规主线","现实主线","恺撒听破冥照十一枪清场",["英灵殿"]],["1-0007-05","1/03/02","2009-09-05","2009-09-05","常规主线","现实主线","双君焰轰教堂诱施耐德误判",["卡塞尔学院","图书馆"]],["1-0007-07","1/03/02","2009-09-05","2009-09-05","常规主线","现实主线","昂热举杯誓科学屠龙",[]],["1-0007-08","1/03/02","2009-09-05","2009-09-05","常规主线","现实主线","核磁惊现空腔昂热误遣老唐入舱",[]],["1-0008-01","1/03/03","2009-09-05","2009-09-05","常规主线","现实主线","黑影拾灰锡蚀罐释龙王",[]],["1-0008-02","1/03/03","2009-09-05","2009-09-05","常规主线","现实主线","三刀刚分胜负龙王熔穿电梯",["英灵殿"]],["1-0008-03","1/03/03","2009-09-05","2009-09-05","常规主线","现实主线","校门撞见老唐引龙王君焰焚园",["卡塞尔学院"]],["1-0008-04","1/03/03","2009-09-05","2009-09-05","常规主线","现实主线","弗里嘉弹幕退龙王",["芝加哥","卡塞尔学院","英灵殿"]],["1-0008-05","1/03/03","2009-09-05","2009-09-05","常规主线","现实主线","泳池偶遇寻兄少年钟楼受命狙龙",["钟楼","游泳馆"]],["1-0008-06","1/03/03","2009-09-05","2009-09-05","常规主线","现实主线","偏枪留情幼王护兄惨死醒诺顿",["英灵殿","钟楼"]],["1-0008-07","1/03/03","2009-09-06","2009-09-06","常规主线","现实主线","入会即遭青铜计划强征",["安珀馆","303宿舍"]],["1-0008-08","1/03/03","2009-09-11","2009-09-11","常规主线","现实主线","托孤学生证被师兄佯刷逼回",["303宿舍"]],["1-0009-01","1/04/01","2010-02-08","2010-02-08","常规主线","现实主线","诺顿唤参孙归古城",["长江三峡","白帝城"]],["1-0009-02","1/04/01","2010-02-13","2010-02-13","常规主线","现实主线","零告生理期临阵换将",["长江三峡","摩尼亚赫号"]],["1-0009-03","1/04/01","2010-02-13","2010-02-13","常规主线","现实主线","误献龙血开启青铜城",["青铜城"]],["1-0009-04","1/04/01","2010-02-13","2010-02-13","常规主线","现实主线","探寝宫惊觉汉灯刚添油",[]],["1-0009-05","1/04/01","2010-02-13","2010-02-13","常规主线","现实主线","迷宫自毁喊秘籍强征言灵蛇",["卡塞尔学院","摩尼亚赫号"]],["1-0009-06","1/04/01","2010-02-13","2010-02-13","常规主线","现实主线","诺顿毁船焚脑融参孙",["长江三峡","摩尼亚赫号"]],["1-0010-01","1/04/01","2010-02-13","2010-02-13","常规主线","现实主线","背遗匣死撑铜壁放血脱困",["青铜城","摩尼亚赫号"]],["1-0010-02","1/04/01","2010-02-13","2010-02-13","常规主线","现实主线","诺诺深水让潜服救明非",["长江三峡","青铜城"]],["1-0010-03","1/04/01","2010-02-13","2010-02-13","常规主线","现实主线","恺撒蒙眼诱诺顿直射风暴鱼雷",["长江三峡","摩尼亚赫号"]],["1-0010-04","1/04/02","2010-02-13","2010-02-13","常规主线","现实主线","诺诺锁舱护明非遭龙尾穿心",[]],["1-0010-05","1/04/02","2010-02-13","2010-02-13","常规主线","尼伯龙根幻境","黑海帆船首签魔鬼契约",[]],["1-0010-06","1/04/02","2010-02-13","2010-02-13","常规主线","现实主线","吼不要死深水救诺诺",[]],["1-0010-07","1/04/02","2010-02-13","2010-02-13","常规主线","现实主线","深水拔贪婪相拥痛刺老唐",["长江三峡"]],["1-0010-08","1/04/02","2010-02-13","2010-02-13","常规主线","现实主线","甲板拥泣声中麻衣冷枪绝杀诺顿",["长江三峡","摩尼亚赫号"]],["1-0010-09","1/04/02","2010-03-14","2010-03-14","常规主线","现实主线","昂热揭老唐真身递乔薇尼密信",["卡塞尔学院","校长办公室"]],["1-0010-10","1/04/02","2010-03-14","2010-03-14","常规主线","现实主线","归寝见双雄下厨收巧克力",["卡塞尔学院"]],["1-0010-11","1/04/02","2010-03-14","2010-03-14","常规主线","现实主线","收扣命手机听诺诺走廊道谢",[]],["1-0010-12","1/04/02","2010-04-23","2010-04-23","常规主线","现实主线","实验误烧零发祈白芭蕾裙防爆",["卡塞尔学院"]],["0-0001-04","1/04/02","2010-05-20","2010-05-20","常规主线","现实主线","零踢钢瓶暗助路明非过关",["卡塞尔学院"]],["0-0005-09","2/01/01","2010-07-12","2010-07-12","常规主线","现实主线","世界杯雨夜楚子航默背亡父日记",["地球","南方小城"]],["2-0001-01","2/01/01","2010-07-17","2010-07-17","常规主线","现实主线","生日挂科接聚餐邀约",["卡塞尔学院","中国","南方小城","叔叔家"]],["2-0001-02","2/01/01","2010-07-17","2010-07-17","常规主线","现实主线","曼施坦因独撑中控室连环危机",["地球","美国","伊利诺伊州","卡塞尔学院","图书馆","中央控制室","冰窖"]],["2-0001-03","2/01/01","2010-07-17","2010-07-17","常规主线","现实主线","南站惨案惊动校董钦点路明非",["卡塞尔学院","中央控制室"]],["2-0001-04","2/01/01","2010-07-17","2010-07-17","常规主线","现实主线","楚子航领命携村雨摘美瞳出击",[]],["2-0002-01","2/01/01","2010-07-17","2010-07-17","常规主线","现实主线","路明非携马桶圈赴文学社聚餐",[]],["2-0002-02","2/01/01","2010-07-17","2010-07-17","常规主线","现实主线","女厕听破劈腿撞见陈雯雯",[]],["2-0002-03","2/01/01","2010-07-17","2010-07-17","常规主线","现实主线","怒呛订婚秀刷黑卡遭拒付",[]],["2-0002-04","2/01/01","2010-07-17","2010-07-17","常规主线","现实主线","楚子航现身结账并尊路明非老大",[]],["2-0002-05","2/01/02","2010-07-17","2010-07-17","常规主线","现实主线","楚子航问明真心倒车邀晚宴",[]],["2-0003-01","2/01/02","2010-07-17","2010-07-17","常规主线","现实主线","楚子航悬赏诱恺撒包场",["高架桥","意大利"]],["2-0003-02","2/01/02","2010-07-17","2010-07-17","常规主线","现实主线","南站废墟诺诺远程侧写还原窃案",[]],["2-0003-03","2/01/02","2010-07-17","2010-07-17","常规主线","现实主线","锁定唐威校董越权派强援",["卡塞尔学院","中央控制室"]],["2-0003-04","2/01/02","2010-07-17","2010-07-17","常规主线","现实主线","麦当劳叔叔订件楚子航楼下蹲守",[]],["2-0003-05","2/01/02","2010-07-17","2010-07-17","常规主线","现实主线","校工闹宅路明非被逐",[]],["2-0004-01","2/01/02","2010-07-17","2010-07-17","常规主线","现实主线","大厦临战路明非赴包场晚宴",["中央控制室","意大利"]],["2-0004-02","2/01/02","2010-07-17","2010-07-17","常规主线","现实主线","突袭遇王之侍悬桥震断坠深渊",[]],["2-0004-03","2/01/03","2010-07-17","2010-07-17","常规主线","现实主线","昂热亮贤者石拒交龙骨",["意大利"]],["2-0004-04","2/01/03","2010-07-17","2010-07-17","常规主线","现实主线","恺撒拒尼伯龙根计划",[]],["2-0004-05","2/01/03","2010-07-17","2010-07-17","常规主线","现实主线","恺撒摔杯拒婚约要挟",[]],["2-0004-06","2/01/03","2010-07-17","2010-07-17","常规主线","现实主线","楚子航暴血斩幻影",["中央控制室"]],["2-0004-07","2/01/03","2010-07-17","2010-07-17","常规主线","现实主线","顶楼夺密见父子照饶命",["中央控制室"]],["2-0005-01","2/01/03","2010-07-17","2010-07-17","常规主线","现实主线","楚子航独拔碎玻璃咽下焦饺子",[]],["2-0005-02","2/01/04","2010-07-17","2010-07-17","常规主线","现实主线","表白间路鸣泽时停论权与力",[]],["2-0005-03","2/01/04","2010-07-17","2010-07-17","常规主线","现实主线","改口喜欢过你雨夜别初恋",[]],["2-0005-04","2/01/04","2010-07-17","2010-07-17","常规主线","现实主线","雨洗龙血高速夜车交心",[]],["2-0005-05","2/01/04","2010-07-17","2010-07-17","常规主线","现实主线","温泉夜话诺诺剖白择偶真心",["中国"]],["2-0005-06","2/01/04","2010-07-17","2010-07-17","常规主线","现实主线","恺撒越洋求婚入海搏浪",["意大利"]],["2-0005-07","2/01/04","2010-07-17","2010-07-17","常规主线","现实主线","诺诺溺梦惊呼李嘉图",[]],["2-0006-01","2/02/01","2010-07-18","2010-07-18","常规主线","现实主线","楚子航车站接住坠梁夏弥",["美国","芝加哥","芝加哥联合车站"]],["2-0006-02","2/02/01","2010-07-18","2010-07-18","常规主线","现实主线","夏弥偷接可乐戏言防师兄",["芝加哥","芝加哥联合车站"]],["2-0006-03","2/02/01","2010-07-18","2010-07-18","常规主线","现实主线","酒店同住揭开夏弥预科档案",["芝加哥"]],["2-0006-04","2/02/01","2010-07-18","2010-07-18","常规主线","现实主线","月夜默数夏弥睫毛",[]],["2-0006-05","2/02/01","2010-07-18","2010-07-18","常规主线","现实主线","施耐德私拆铝箱揭脑叶切除史",["卡塞尔学院","图书馆","中央控制室"]],["2-0006-06","2/02/01","2010-07-18","2010-07-18","常规主线","现实主线","三教授刚焚胶片帕西便登门",["卡塞尔学院","中央控制室"]],["2-0006-07","2/02/02","2010-07-19","2010-07-19","常规主线","现实主线","路鸣泽送餐赠加钱咒",["芝加哥"]],["2-0006-08","2/02/02","2010-07-19","2010-07-19","常规主线","现实主线","昂热无照狂飙赴拍卖",["芝加哥"]],["2-0006-09","2/02/02","2010-07-19","2010-07-19","常规主线","现实主线","扮暴发户做托被昂热踹下车",["芝加哥"]],["2-0006-10","2/02/02","2010-07-19","2010-07-19","常规主线","现实主线","黑眸独坐百双黄金瞳盛宴",["芝加哥"]],["2-0006-11","2/02/02","2010-07-19","2010-07-19","常规主线","现实主线","争七宗罪狂跳两千万",["芝加哥"]],["2-0006-12","2/02/02","2010-07-19","2010-07-19","常规主线","现实主线","作弊码刷出一亿梭哈夺七宗罪",[]],["2-0006-13","2/02/02","2010-07-19","2010-07-19","常规主线","现实主线","挥金后怕之际获蒙纱女初吻",["日本"]],["2-0006-14","2/02/02","2010-07-19","2010-07-19","常规主线","现实主线","麻衣卸装报捷聊老板抛股",["芝加哥"]],["2-0007-01","2/02/03","2010-07-19","2010-07-19","常规主线","现实主线","昂热酒局时零剃须",["芝加哥"]],["2-0007-02","2/02/03","2010-07-19","2010-07-19","常规主线","现实主线","汉高会肯德基密探揭全球汇款",["芝加哥"]],["2-0007-04","2/02/03","2010-07-19","2010-07-19","常规主线","现实主线","昂热述双亲赌命护子事",["芝加哥"]],["2-0007-05","2/02/03","2010-07-19","2010-07-19","常规主线","现实主线","昂热剖康河孤魂极速逼出心火",[]],["2-0007-06","2/02/03","2010-07-19","2010-07-19","常规主线","现实主线","摩天轮夏弥诉双生兄往事",["芝加哥"]],["2-0007-07","2/02/03","2010-07-19","2010-07-19","常规主线","现实主线","中庭之蛇路鸣泽时停预警",[]],["2-0007-08","2/02/03","2010-07-19","2010-07-19","常规主线","现实主线","喋血时零中楚子航剥线排险",[]],["2-0007-09","2/02/03","2010-07-19","2010-07-19","常规主线","现实主线","楚子航爆血熔钢坠空引夏弥扑火",[]],["2-0008-01","2/02/04","2010-07-28","2010-07-28","常规主线","现实主线","终身教授会诊锁定大地君主",["卡塞尔学院","校长办公室"]],["2-0008-02","2/02/04","2010-07-28","2010-07-28","常规主线","现实主线","探冰窖揭玛雅末日",["校长办公室"]],["2-0008-04","2/02/04","2010-07-28","2010-07-28","常规主线","现实主线","昂热深藏龙骨十字",["冰窖"]],["2-0008-05","2/02/04","2010-07-29","2010-07-29","常规主线","现实主线","夏弥彻夜守榻迎师兄苏醒",["卡塞尔学院"]],["2-0008-06","2/02/04","2010-07-29","2010-07-29","常规主线","现实主线","借楚子航血统谋撤昂热",["意大利","罗马"]],["2-0008-07","2/02/04","2010-07-29","2010-07-29","常规主线","现实主线","昂热削梨诫爆血暗催眠套秘辛",[]],["2-0008-08","2/02/04","2010-07-29","2010-07-29","常规主线","现实主线","昂热夜会守夜人揭秘尼伯龙根",["钟楼"]],["2-0009-01","2/02/04","2010-08-05","2010-08-08","常规主线","现实主线","二锅头灌调查团",["CC1000次列车"]],["2-0009-02","2/02/04","2010-08-09","2010-08-09","常规主线","现实主线","钟楼遣G级芬格尔销黑料",["钟楼"]],["2-0009-04","2/03/01","2010-08-09","2010-08-09","常规主线","现实主线","新闻部接管中控室定计栽赃",["中央控制室"]],["2-0009-05","2/03/01","2010-08-09","2010-08-09","常规主线","现实主线","帕西刷白卡受阻夜潜病房采血",[]],["2-0009-06","2/03/01","2010-08-10","2010-08-10","常规主线","现实主线","昂热早施换血计破除死局",["中央控制室","钟楼"]],["2-0009-07","2/03/01","2010-08-10","2010-08-10","常规主线","现实主线","路明非惊睹婚书瘫坐洗手间",[]],["2-0010-01","2/03/01","2010-08-10","2010-08-10","常规主线","现实主线","楚子航病房问情品尝夏弥甜羹",[]],["2-0010-02","2/03/01","2010-08-12","2010-08-12","常规主线","现实主线","芬格尔戏言点破单恋梦",["卡塞尔学院"]],["2-0010-03","2/03/01","2010-08-12","2010-08-12","常规主线","现实主线","楚子航夜喻冬鱼惊闻夏弥同校",[]],["2-0010-04","2/03/01","2010-08-12","2010-08-12","常规主线","现实主线","芬格尔求阻婚书急赴冰窖",["卡塞尔学院","图书馆"]],["2-0010-05","2/03/01","2010-08-12","2010-08-12","常规主线","现实主线","黑衣女毁阵恸抱龙骨",["冰窖"]],["2-0010-06","2/03/01","2010-08-12","2010-08-12","常规主线","现实主线","老板捏停巨镰赐麻衣神代双剑",[]],["2-0010-07","2/03/01","2010-08-12","2010-08-12","常规主线","现实主线","双剑轰塌地井逼两敌同梯逃",["英灵殿"]],["2-0010-08","2/03/02","2010-08-12","2010-08-12","常规主线","尼伯龙根幻境","赵孟华尾随专员误入地铁迷宫",["北京","北京地铁"]],["2-0011-01","2/03/02","2010-08-13","2010-08-13","常规主线","现实主线","昂热巡毁井惊见龙骨留签",[]],["2-0011-02","2/03/02","2010-08-13","2010-08-13","常规主线","尼伯龙根幻境","赵孟华困鬼车盲拨旧爱",[]],["2-0011-03","2/03/02","2010-08-13","2010-08-13","常规主线","现实主线","超英假新闻当庭破证",["英灵殿"]],["2-0011-04","2/03/02","2010-08-13","2010-08-13","常规主线","现实主线","红衣诺诺激路明非当庭顶罪",["英灵殿"]],["2-0011-05","2/03/02","2010-08-13","2010-08-13","常规主线","现实主线","北京亿万悬赏强断黑血听证会",["英灵殿","中央控制室"]],["2-0011-06","2/03/02","2010-08-13","2010-08-13","常规主线","现实主线","深夜茶会组队启七宗罪",["校长办公室"]],["2-0011-07","2/03/02","2010-08-13","2010-08-13","常规主线","现实主线","血醒七宗罪试刀",["校长办公室"]],["2-0011-08","2/03/02","2010-08-13","2010-08-13","常规主线","现实主线","昂热揭活路亲借折刀",["校长办公室"]],["2-0011-09","2/03/03","2010-08-13","2010-08-13","常规主线","现实主线","恺撒安珀馆受领火元素弩箭",["安珀馆"]],["2-0011-10","2/03/03","2010-08-13","2010-08-13","常规主线","现实主线","苏茜交爆血秘卷兑现听证交易",["安珀馆"]],["2-0011-11","2/03/03","2010-08-14","2010-08-14","常规主线","现实主线","弗罗斯特锁龙脉拿恺撒作饵",["中国","北京","意大利","罗马"]],["2-0011-12","2/03/03","2010-08-14","2010-08-14","常规主线","现实主线","各路夜航赴京惊动北极黑影群",["芝加哥","北极圈"]],["2-0012-01","2/03/03","2010-08-15","2010-08-15","常规主线","现实主线","抵京首日老板严令公开屠龙",["北京"]],["2-0012-02","2/03/03","2010-08-15","2010-08-15","常规主线","现实主线","买通暴雪铡钞雇老罗",["美国","北京"]],["2-0012-03","2/03/03","2010-08-16","2010-08-16","常规主线","现实主线","窝网吧虐菜的路明非被预言成魔",["北京"]],["2-0012-04","2/03/03","2010-08-16","2010-08-16","常规主线","现实主线","夏弥探震源邀楚子航包饺子",["北京"]],["2-0012-06","2/03/04","2010-08-19","2010-08-19","常规主线","现实主线","凤隆堂茶叙王恭厂秘辛购孤本",["北京"]],["2-0012-07","2/03/04","2010-08-19","2010-08-19","常规主线","现实主线","换喜服揭穿林凤隆真身",[]],["2-0012-08","2/03/04","2010-08-19","2010-08-19","常规主线","现实主线","载喜服满城寻诺诺",["北京"]],["2-0012-09","2/03/04","2010-08-19","2010-08-19","常规主线","现实主线","恺撒昆明湖救美水中订婚",["北京"]],["2-0013-01","2/03/04","2010-08-21","2010-08-21","常规主线","现实主线","楚子航凌晨验血破译金卡秘帖",["地球","北京"]],["2-0013-02","2/03/04","2010-08-21","2010-08-21","常规主线","现实主线","网吧美人计翻车",["北京"]],["2-0013-03","2/03/04","2010-08-21","2010-08-21","常规主线","现实主线","允雯雯寻旧爱后再被求婚片诛心",[]],["2-0013-04","2/03/04","2010-08-21","2010-08-21","常规主线","现实主线","雨街拒魔鬼入巷救人遭群殴",["北京"]],["2-0013-05","2/03/04","2010-08-21","2010-08-21","常规主线","现实主线","初试融合秒混混逃入青雾隧道",["北京","北京地铁"]],["2-0014-01","2/04/01","2010-08-22","2010-08-22","常规主线","现实主线","暗补方程诱楚子航夜遇鬼车",["北京"]],["2-0014-02","2/04/01","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","幽灵车撞碎镰鼬救路明非",[]],["2-0014-03","2/04/01","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","火龙卷合击焚尽死侍",[]],["2-0014-04","2/04/01","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","车厢重逢赵孟华同坐瓶盖赌桌",[]],["2-0014-05","2/04/01","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","受托筹码翻同花顺破荷官",[]],["2-0014-06","2/04/01","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","检修车驰抵第零站遭迈巴赫撞飞",[]],["2-0015-01","2/04/01","2010-08-22","2010-08-22","常规主线","现实主线","恺撒订凤冠持罗盘探出地变",["北京"]],["2-0015-02","2/04/01","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","陪石化巨龙吃薯片看赌圣",[]],["2-0015-03","2/04/02","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","爆血双剑贯碎龙脑",[]],["2-0015-04","2/04/02","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","夏弥黑爪穿胸自揭龙王真身",[]],["2-0015-05","2/04/02","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","拒白玫瑰交易看师兄死斗",[]],["2-0015-07","2/04/02","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","夏弥校歌唤旧忆",[]],["2-0015-08","2/04/02","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","生死相拥折刀诛夏弥",[]],["2-0015-09","2/04/02","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","芬里厄吞妹腾空跳起湿婆业舞",[]],["2-0016-01","2/04/03","2010-08-22","2010-08-22","常规主线","现实主线","恺撒炸镰鼬皇寻诺诺",[]],["2-0016-02","2/04/03","2010-08-22","2010-08-22","常规主线","现实主线","闻诺诺搏杀恺撒首开爆血破亭",["芝加哥"]],["2-0016-03","2/04/03","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","楚子航启动地铁跳车赴死",[]],["2-0016-04","2/04/03","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","闻迟到生日歌逆行救兄贯腹签契",[]],["2-0016-05","2/04/03","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","三喝撤销七剑弑龙王",[]],["2-0016-06","2/04/03","2010-08-22","2010-08-22","常规主线","现实主线","魔兽全服首杀掩盖京城屠龙血战",["地球"]],["2-0016-07","2/04/03","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","芬里厄吐出夏弥唤姐化骨",[]],["2-0016-08","2/04/03","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","路明非哭扛师兄登金卡专列",[]],["0-0001-05","2/04/04","2010-09-23","2010-09-23","常规主线","现实主线","昂热撕台历讲百年悼亡史",["卡塞尔学院","校长办公室"]],["2-0016-09","2/04/04","2010-09-23","2010-09-23","常规主线","现实主线","昂热抚照确信故友尚在",["卡塞尔学院","校长办公室"]],["2-0016-10","2/04/04","2010-12-24","2010-12-24","常规主线","现实主线","平安夜遥祝旧爱叹生命余半",["北京"]],["2-0016-11","2/04/04","2010-12-24","2010-12-24","常规主线","现实主线","斜阳独眠夏弥空屋",["北京"]],["2-0016-12","2/04/04","2010-12-25","2010-12-25","常规主线","现实主线","京城罗马两场夜谈揭开宿命暗棋",["北京","意大利","罗马"]],["3-0003-02","3/01/01","2011-03-07","2011-03-07","常规主线","历史往事","樱井明受赠基因药弑师越狱",[]],["3-0001-01","3/01/01","2011-03-21","2011-03-21","常规主线","现实主线","恺撒包场定制环球世纪婚礼",["地球","纽约"]],["3-0001-02","3/01/01","2011-03-21","2011-03-21","常规主线","现实主线","硫磺井爆夜恺撒悬赏明治神宫",["卡塞尔学院","英灵殿"]],["3-0001-04","3/01/01","2011-03-21","2011-03-21","常规主线","现实主线","楚子航与路明非午夜餐厅剖白",["卡塞尔学院"]],["3-0001-05","3/01/01","2011-03-21","2011-03-21","常规主线","现实主线","路鸣泽现身餐厅怂恿杀恺撒",["卡塞尔学院"]],["3-0001-06","3/01/01","2011-03-21","2011-03-21","常规主线","现实主线","日本海沟惊现古龙胚胎心跳",["卡塞尔学院","装备部实验室"]],["3-0001-07","3/01/01","2011-03-21","2011-03-21","常规主线","现实主线","昂热敲定深潜爆破赴日方案",["卡塞尔学院","装备部实验室"]],["3-0003-01","3/01/01","2011-03-21","2011-03-21","常规主线","现实主线","源稚生海港浇人桩审小山隆造",["东京"]],["3-0002-01","3/01/02","2011-03-22","2011-03-22","常规主线","现实主线","冰海入梦预告休假",[]],["3-0002-02","3/01/02","2011-03-22","2011-03-22","常规主线","现实主线","拒卖诺诺后魔鬼钓黑龙掀潮",[]],["3-0002-03","3/01/02","2011-03-22","2011-03-22","常规主线","现实主线","接赴日急令翻见诺诺孤独影集",["卡塞尔学院"]],["3-0003-03","3/01/02","2011-03-22","2011-03-22","常规主线","现实主线","樱伪装自闭少女列车稳住凶徒",["北海道"]],["3-0003-04","3/01/02","2011-03-22","2011-03-22","常规主线","现实主线","樱井明注射末支药剂放走少女",[]],["3-0003-05","3/01/02","2011-03-22","2011-03-22","常规主线","现实主线","源稚生峡山大桥激战樱井明",[]],["3-0003-06","3/01/02","2011-03-22","2011-03-22","常规主线","现实主线","源稚生焚车灭迹急返东京",["北海道"]],["3-0003-07","3/01/02","2011-03-22","2011-03-22","常规主线","现实主线","橘政宗锻刀定策掩埋神葬所",["东京"]],["3-0003-08","3/01/02","2011-03-22","2011-03-22","常规主线","现实主线","弗罗斯特惊闻恺撒赴日孤立无援",["意大利","罗马"]],["3-0004-01","3/01/03","2011-03-23","2011-03-23","常规主线","现实主线","专机赴日揭晓列宁号SS级任务",["东京","东京湾","太平洋"]],["3-0004-02","3/01/03","2011-03-23","2011-03-23","常规主线","现实主线","废机场立威反被和服组破势",[]],["3-0004-03","3/01/03","2011-03-23","2011-03-23","常规主线","现实主线","旧祸招来重警逼专机射导弹突围",[]],["3-0004-04","3/01/03","2011-03-23","2011-03-23","常规主线","现实主线","矢吹樱车顶飞刃破警围",["东京"]],["3-0004-05","3/01/03","2011-03-23","2011-03-23","常规主线","现实主线","约逛牛郎店途中三人遭通缉",["东京"]],["3-0005-01","3/01/03","2011-03-23","2011-03-23","常规主线","现实主线","三人入住半岛酒店查蛇岐八家",["东京"]],["3-0005-02","3/01/04","2011-03-23","2011-03-23","常规主线","现实主线","源稚生神社独饮惊觉幕后设局",["东京"]],["3-0005-03","3/01/04","2011-03-23","2011-03-23","常规主线","现实主线","源稚生神社代打街霸五秒救场",[]],["3-0005-04","3/01/04","2011-03-23","2011-03-23","常规主线","现实主线","橘政宗立屏风表决讨伐猛鬼众",[]],["3-0005-05","3/01/04","2011-03-23","2011-03-23","常规主线","现实主线","极乐馆樱井小暮替赌客血腥复仇",["大阪"]],["3-0005-06","3/01/04","2011-03-23","2011-03-23","常规主线","现实主线","风间琉璃舞罢令灭口",["大阪"]],["3-0005-07","3/01/04","2011-03-23","2011-03-23","常规主线","现实主线","风间琉璃看中路明非乘机赴东京",["大阪"]],["3-0006-01","3/01/05","2011-03-24","2011-03-24","常规主线","现实主线","雨后赴分部途论日本神裔谜团",["东京"]],["3-0006-02","3/01/05","2011-03-24","2011-03-24","常规主线","现实主线","参观源氏重工黑道帝国三中枢",["高架桥","东京","新宿区","源氏重工"]],["3-0006-03","3/01/05","2011-03-24","2011-03-24","常规主线","现实主线","醒神寺点破俄裔饮滚茶破招",["源氏重工"]],["3-0006-04","3/01/05","2011-03-24","2011-03-24","常规主线","现实主线","源稚生部署塔斯卡罗拉龙渊计划",["源氏重工"]],["3-0006-05","3/01/05","2011-03-24","2011-03-24","常规主线","现实主线","铁穹神殿验看膏药旗深潜器",["源氏重工"]],["3-0007-01","3/01/05","2011-03-24","2011-03-24","常规主线","现实主线","秋叶原扫货归来夜宴托查村雨",["东京","源氏重工"]],["3-0007-03","3/01/05","2011-03-24","2011-03-24","常规主线","现实主线","闻象龟自白恺撒劝其私奔",["东京","源氏重工"]],["3-0007-04","3/01/06","2011-03-24","2011-03-24","常规主线","现实主线","源稚生引曹操语论黑道影中社会",["东京","源氏重工"]],["3-0007-05","3/01/06","2011-03-24","2011-03-24","常规主线","现实主线","飞车闯新宿玩具店围小混混",["新宿区","歌舞伎町"]],["3-0007-06","3/01/06","2011-03-24","2011-03-24","常规主线","现实主线","矢吹樱掷刀逼切指",["新宿区","歌舞伎町"]],["3-0007-07","3/01/06","2011-03-24","2011-03-24","常规主线","现实主线","野田寿欲切指被拆穿球棒暗恋",["新宿区","歌舞伎町"]],["3-0007-09","3/01/06","2011-03-24","2011-03-24","常规主线","现实主线","名刀镇街护双雄店中言和",["新宿区","歌舞伎町"]],["3-0007-10","3/01/06","2011-03-24","2011-03-24","常规主线","现实主线","蜘蛛切镇百众令恺撒折服认友",["新宿区","歌舞伎町"]],["3-0008-01","3/01/07","2011-03-25","2011-03-25","常规主线","现实主线","摩尼丸烹蟹泊须弥座",["日本","须弥座"]],["3-0008-02","3/01/07","2011-03-25","2011-03-25","常规主线","现实主线","须弥座千人布防静候下潜令",["须弥座"]],["3-0008-03","3/01/07","2011-03-25","2011-03-25","常规主线","现实主线","曼施坦因黑卡逼宫惊见干尸半脸",["卡塞尔学院","中央控制室"]],["3-0008-05","3/01/07","2011-03-25","2011-03-25","常规主线","现实主线","密档揭穿校董双标",["中央控制室","格陵兰"]],["3-0008-06","3/01/07","2011-03-25","2011-03-25","常规主线","现实主线","施耐德餐刀刺心证噬罪",["卡塞尔学院","中央控制室","日本"]],["3-0008-08","3/01/07","2011-03-25","2011-03-25","常规主线","现实主线","父子话唤醒雨夜招徒旧忆",["中央控制室"]],["3-0008-09","3/01/07","2011-03-25","2011-03-25","常规主线","现实主线","曼施坦因闻太子秘闻交黑卡放行",["卡塞尔学院","中央控制室"]],["3-0009-01","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","施耐德密令见门即返航",["须弥座","迪里雅斯特号"]],["3-0009-02","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","橘政宗随深潜入海暗遣绘梨衣",["须弥座"]],["3-0009-03","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","酒德麻衣潜舱拆弹",["迪里雅斯特号"]],["3-0009-04","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","深潜器失压坠七千九百米",["卡塞尔学院","中央控制室","迪里雅斯特号"]],["3-0009-05","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","极渊霞光下乌贼拔鳃毙巨鲨",["日本"]],["3-0009-06","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","鬼齿龙蝰噬鲨引源稚生叩问暴力",["须弥座"]],["3-0010-01","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","极渊现黑铁龙城",[]],["3-0010-02","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","巨型鸟居前断联恺撒命查伪文",["卡塞尔学院","中央控制室"]],["3-0010-03","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","穿高天原鸟居惊醒千点心跳",[]],["3-0010-04","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","列宁号化古龙胎盘血祭高天原",["卡塞尔学院","中央控制室","高天原夜总会","高天原海底古城","列宁号残骸","陆上高天原幻象"]],["3-0010-05","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","源稚生誓师问樱背叛之道",["须弥座"]],["3-0010-06","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","启核爆深海口述遗书",["须弥座","迪里雅斯特号"]],["3-0011-01","3/01/09","2011-03-25","2011-03-25","常规主线","现实主线","核舱熄火逼恺撒孤身出舱点火",["高天原夜总会","高天原海底古城","列宁号残骸","陆上高天原幻象","迪里雅斯特号"]],["3-0011-02","3/01/09","2011-03-25","2011-03-25","常规主线","现实主线","楚子航出舱营救陷幻境恺撒",["高天原夜总会","高天原海底古城","陆上高天原幻象","迪里雅斯特号"]],["3-0011-03","3/01/09","2011-03-25","2011-03-25","常规主线","现实主线","弹网失守海底龙蝰围逼双雄",["高天原夜总会","须弥座","高天原海底古城","陆上高天原幻象"]],["3-0011-04","3/01/09","2011-03-25","2011-03-25","常规主线","现实主线","路鸣泽命麻衣清场论三死逼契",["迪里雅斯特号"]],["3-0011-05","3/01/09","2011-03-25","2011-03-25","常规主线","现实主线","幻境护恺撒免交易获密码",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0011-06","3/01/09","2011-03-25","2011-03-25","常规主线","现实主线","核爆重启后楚子航燃君焰推艇",["高天原夜总会","高天原海底古城","陆上高天原幻象","迪里雅斯特号"]],["3-0011-07","3/01/09","2011-03-25","2011-03-25","常规主线","现实主线","源稚生被迫弃绞盘由绘梨衣封海",["须弥座"]],["3-0011-08","3/01/09","2011-03-25","2011-03-25","常规主线","现实主线","绘梨衣冰枪诛龙赠黄鸭",[]],["3-0012-02","3/01/09","2011-03-25","2011-03-25","常规主线","现实主线","木村浩夜迎真主",[]],["3-0012-03","3/01/09","2011-03-25","2011-03-25","常规主线","现实主线","苏恩曦观潮遥控美舰剿尸守",[]],["3-0012-04","3/01/09","2011-03-25","2011-03-25","常规主线","现实主线","调战斧焚海剿魔获老管家救驾",["美国","富士山"]],["3-0012-05","3/02/01","2011-03-26","2011-03-26","常规主线","现实主线","昂热筹黑卡破网突逢庞贝跳伞",["卡塞尔学院"]],["3-0012-06","3/02/01","2011-03-26","2011-03-26","常规主线","现实主线","昂热亮盟约剖八家叛局",["卡塞尔学院","校长办公室"]],["3-0012-07","3/02/01","2011-03-26","2011-03-26","常规主线","现实主线","庞贝演神灾揭日本沉没危机",["卡塞尔学院","校长办公室","日本"]],["3-0012-08","3/02/01","2011-03-26","2011-03-26","常规主线","现实主线","昂热佩折刀赴日",["卡塞尔学院"]],["3-0013-01","3/02/01","2011-03-26","2011-03-26","常规主线","现实主线","麻衣鳞化濒危闯温泉求援",["富士山"]],["3-0013-02","3/02/01","2011-03-26","2011-03-26","常规主线","现实主线","苏恩曦输血救友获老板赠和服",[]],["3-0013-03","3/02/01","2011-03-26","2011-03-26","常规主线","现实主线","老板戏披诺顿骨封存古龙核",["日本"]],["3-0013-04","3/02/01","2011-03-26","2011-03-26","常规主线","现实主线","老板忧狂徒觉醒撑伞雨径吻双猫",[]],["3-0014-01","3/02/02","2011-03-26","2011-03-26","常规主线","现实主线","恺撒落魄抵千鹤町误入曼波网吧",["东京","京都"]],["3-0014-02","3/02/02","2011-03-26","2011-03-26","常规主线","现实主线","Eva查出安全港变色情店",["卡塞尔学院","中央控制室"]],["3-0014-03","3/02/02","2011-03-26","2011-03-26","常规主线","现实主线","恺撒藏曼波逢麻生真遭敌锁定",["新宿区","源氏重工"]],["3-0014-04","3/02/02","2011-03-26","2011-03-26","常规主线","现实主线","真赞恺撒善良触动亡母童年追忆",[]],["3-0014-06","3/02/02","2011-03-26","2011-03-26","常规主线","现实主线","误连假诺玛获Eva断电指路",[]],["3-0014-07","3/02/02","2011-03-26","2011-03-26","常规主线","现实主线","恺撒扛旗袍路明非闯圆厅",[]],["3-0014-08","3/02/02","2011-03-26","2011-03-26","常规主线","现实主线","摸黑拼刀认出楚子航退群敌",[]],["3-0014-09","3/02/03","2011-03-26","2011-03-26","常规主线","现实主线","躲铁柜避铲车炸管潜逃",[]],["3-0014-10","3/02/03","2011-03-26","2011-03-26","常规主线","现实主线","夺跑车脱围后为救麻生真折返",[]],["3-0014-11","3/02/03","2011-03-26","2011-03-26","常规主线","现实主线","暴血跃救失手痛失麻生真",[]],["3-0014-12","3/02/03","2011-03-26","2011-03-26","常规主线","现实主线","人造月光下恺撒驾铲车破墙接箱",["卡塞尔学院","中央控制室"]],["3-0014-13","3/02/03","2011-03-26","2011-03-26","常规主线","现实主线","剿赤备路明非飞扑挡枪",[]],["3-0014-14","3/02/03","2011-03-26","2011-03-26","常规主线","现实主线","源稚生勘案誓诛内鬼",[]],["3-0016-09","3/02/03","2011-03-26","2011-03-26","常规主线","历史往事","苏恩曦百亿买店布车网捞三人",["东京","新宿区","高天原夜总会","法国","高天原海底古城","陆上高天原幻象"]],["3-0015-01","3/02/04","2011-03-27","2011-03-27","常规主线","现实主线","绘梨衣胜兄隔门递字条",["源氏重工"]],["3-0015-02","3/02/04","2011-03-27","2011-03-27","常规主线","现实主线","蛇岐八家签令全面讨猛鬼众",["源氏重工"]],["3-0015-03","3/02/04","2011-03-27","2011-03-27","常规主线","现实主线","源稚生诉斩弟痛坠橘政宗慈父网",["东京","源氏重工"]],["3-0015-04","3/02/04","2011-03-28","2011-03-28","常规主线","现实主线","昂热抵日夜赴玉藻前",["东京","成田机场"]],["3-0015-05","3/02/04","2011-03-28","2011-03-28","常规主线","现实主线","定攻极乐馆后橘政宗惊觉驰援",["东京","源氏重工"]],["3-0015-06","3/02/04","2011-03-28","2011-03-28","常规主线","现实主线","源稚生阅昂热旧照悟黑道前辈锋芒",["源氏重工"]],["3-0015-09","3/02/04","2011-03-28","2011-03-28","常规主线","现实主线","昂热揭白王血裔激怒犬山贺",[]],["3-0015-10","3/02/04","2011-03-28","2011-03-28","常规主线","现实主线","双球棒横扫玉藻前",[]],["3-0015-11","3/02/04","2011-03-28","2011-03-28","常规主线","现实主线","犬山贺九阶刹那破防划伤昂热",[]],["3-0015-12","3/02/04","2011-03-28","2011-03-28","常规主线","现实主线","昂热剖苦心师徒解怨",[]],["3-0015-13","3/02/04","2011-03-28","2011-03-28","常规主线","现实主线","犬山贺舍身替师挡弹临终指迷津",[]],["3-0016-01","3/02/05","2011-03-29","2011-03-29","常规主线","现实主线","路明非浴醒惊见浓妆恺撒",[]],["3-0016-02","3/02/05","2011-03-29","2011-03-29","常规主线","现实主线","踏入高天原惊见师兄切鱼夺魁",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0016-03","3/02/05","2011-03-29","2011-03-29","常规主线","现实主线","泡澡挑明反攻志奉召面试",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0016-04","3/02/05","2011-03-29","2011-03-29","常规主线","现实主线","昂热火光送灵赶赴置业密谈",[]],["3-0016-05","3/02/05","2011-03-29","2011-03-29","常规主线","现实主线","双雄大海厅论道解术",["高天原夜总会","大海厅","高天原海底古城","陆上高天原幻象"]],["3-0016-06","3/02/05","2011-03-29","2011-03-29","常规主线","现实主线","路明非答无悔之爱获捧转正",["高天原夜总会","大海厅","高天原海底古城","陆上高天原幻象"]],["3-0016-07","3/02/05","2011-03-29","2011-03-29","常规主线","现实主线","麻衣密室听花语掷金刷票",[]],["3-0016-08","3/02/05","2011-03-29","2011-03-29","常规主线","现实主线","座头鲸忆百亿卖店",["高天原夜总会","大海厅","高天原海底古城","陆上高天原幻象"]],["3-0016-10","3/02/05","2011-03-29","2011-03-29","常规主线","现实主线","露台捏黄鸭悔三峡怯懦",["高天原夜总会","源氏重工","高天原海底古城","陆上高天原幻象"]],["3-0017-01","3/02/06","2011-04-01","2011-04-01","常规主线","现实主线","源稚生围焚极乐馆闻歌赴火",["大阪"]],["3-0017-02","3/02/06","2011-04-01","2011-04-01","常规主线","现实主线","小暮拒降饮药化鬼",[]],["3-0017-03","3/02/06","2011-04-01","2011-04-01","常规主线","现实主线","源稚生斩小暮暗疑遭错认",[]],["3-0017-04","3/02/06","2011-04-01","2011-04-01","常规主线","现实主线","风间琉璃夜游登车闻小暮战死",["新宿区","歌舞伎町"]],["3-0017-05","3/02/06","2011-04-01","2011-04-01","常规主线","现实主线","割喉斥王将雨夜饮魔药悲歌",[]],["3-0017-06","3/02/06","2011-04-03","2011-04-03","常规主线","现实主线","路明非救场遭扑突获传召",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0017-07","3/02/06","2011-04-03","2011-04-03","常规主线","现实主线","迷客造假证夜袭敌巢",["新宿区","高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0017-08","3/02/06","2011-04-03","2011-04-03","常规主线","现实主线","钻水轮入铁穹神殿",["新宿区","高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0017-09","3/02/06","2011-04-03","2011-04-03","常规主线","现实主线","趁潜艇卸罐白鲨替死潜入里区",["源氏重工"]],["3-0017-10","3/02/06","2011-04-03","2011-04-03","常规主线","现实主线","混搬档案闻昂热抵京潜高层",["源氏重工"]],["3-0018-01","3/02/07","2011-04-03","2011-04-03","常规主线","现实主线","入染血阴殿破译白王皇血",["源氏重工"]],["3-0018-02","3/02/07","2011-04-03","2011-04-03","常规主线","现实主线","轰塌那落珈放死侍",["源氏重工"]],["3-0018-03","3/02/07","2011-04-03","2011-04-03","常规主线","现实主线","勘化龙壁画割残片轰梯阻敌",[]],["3-0018-04","3/02/07","2011-04-03","2011-04-03","常规主线","现实主线","源稚生震中斩缆冲楼",["源氏重工"]],["3-0018-05","3/02/07","2011-04-03","2011-04-03","常规主线","现实主线","源稚生碎门中伏施无刀取脱困",[]],["3-0018-06","3/02/07","2011-04-03","2011-04-03","常规主线","现实主线","十三连闪撼皇雪茄泄真身",[]],["3-0018-07","3/02/07","2011-04-03","2011-04-03","常规主线","现实主线","签收魔鬼手机救人潜克西层",["源氏重工"]],["3-0018-08","3/02/07","2011-04-03","2011-04-03","常规主线","现实主线","昂热雨夜查黑天神社地契寻故友",["东京"]],["3-0018-09","3/02/07","2011-04-03","2011-04-03","常规主线","现实主线","强震打断四番八相",[]],["3-0018-10","3/02/07","2011-04-03","2011-04-03","常规主线","现实主线","窒息血室开金库初见红发少女",["源氏重工"]],["3-0018-11","3/02/07","2011-04-03","2011-04-03","常规主线","现实主线","火场破龙骨押皇爬电梯井",[]],["3-0019-01","3/02/08","2011-04-03","2011-04-03","常规主线","现实主线","绘梨衣认小黄鸭掷刀慑群魔",["源氏重工"]],["3-0019-02","3/02/08","2011-04-03","2011-04-03","常规主线","现实主线","井口击退死侍割绳结盟",[]],["3-0019-03","3/02/08","2011-04-03","2011-04-03","常规主线","现实主线","开宝库披甲配枪",["欧洲"]],["3-0019-04","3/02/08","2011-04-03","2011-04-03","常规主线","现实主线","六楼审判清场救人乘吊篮登顶",["源氏重工"]],["3-0019-05","3/02/08","2011-04-03","2011-04-03","常规主线","现实主线","割腕诱死侍退厅定闷烧计",[]],["3-0019-06","3/02/08","2011-04-03","2011-04-03","常规主线","现实主线","假特警天台捞走两人",["源氏重工"]],["3-0019-07","3/02/08","2011-04-03","2011-04-03","常规主线","现实主线","水银弹开路源稚生霜降斩首领",[]],["3-0019-08","3/02/09","2011-04-03","2011-04-03","常规主线","现实主线","王权镇群魔火拳焚画厅",[]],["3-0019-09","3/02/09","2011-04-03","2011-04-03","常规主线","现实主线","楚子航披血甲独入火海诱敌",[]],["3-0019-10","3/02/09","2011-04-03","2011-04-03","常规主线","现实主线","恺撒怒捆源稚生飞刀炸魔救友",[]],["3-0019-11","3/02/09","2011-04-03","2011-04-03","常规主线","现实主线","源稚生割脉掷衣救敌",[]],["3-0019-12","3/02/09","2011-04-03","2011-04-03","常规主线","现实主线","源稚生切腹贯刃携母死侍同坠",[]],["3-0019-13","3/02/09","2011-04-03","2011-04-03","常规主线","现实主线","倒吊清唱别宿敌夜查那落珈",["源氏重工"]],["3-0020-01","3/02/10","2011-04-03","2011-04-03","常规主线","现实主线","雨夜拉面摊昂热重逢前影皇上杉越",["东京"]],["3-0020-02","3/02/10","2011-04-03","2011-04-03","常规主线","现实主线","橘政宗着克格勃装请罪谈无名港",["源氏重工"]],["3-0020-04","3/02/10","2011-04-03","2011-04-03","常规主线","现实主线","夜述古卷断白王入京",[]],["3-0020-05","3/02/10","2011-04-03","2011-04-03","常规主线","现实主线","橘政宗编谎嫁祸断五指代剖腹",["源氏重工"]],["3-0020-08","3/02/10","2011-04-03","2011-04-03","常规主线","现实主线","上杉越点破绝嗣",[]],["3-0021-01","3/02/11","2011-04-04","2011-04-04","常规主线","现实主线","肥婆闹店遭拔刀封喉",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0021-02","3/02/11","2011-04-04","2011-04-04","常规主线","现实主线","风间琉璃煮面解围投壁画请柬",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0021-03","3/02/11","2011-04-04","2011-04-04","常规主线","现实主线","挤胶囊房惊见绘梨衣沐浴",["新宿区"]],["3-0021-04","3/02/11","2011-04-04","2011-04-04","常规主线","现实主线","定性最强之鬼倾囊委任看护",["新宿区"]],["3-0021-05","3/02/11","2011-04-04","2011-04-04","常规主线","现实主线","顶十亿全城悬红吃火锅遭暗拍",["东京","新宿区","歌舞伎町","源氏重工","京都"]],["3-0021-06","3/02/11","2011-04-04","2011-04-04","常规主线","现实主线","熊猫保育员组智囊启动真人秀骗局",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0021-07","3/02/11","2011-04-04","2011-04-04","常规主线","现实主线","夜看老剧获点破白王钥匙",[]],["3-0021-08","3/02/11","2011-04-04","2011-04-04","常规主线","现实主线","滑闯浴室约游天空树",["东京"]],["3-0021-09","3/02/11","2011-04-04","2011-04-04","常规主线","现实主线","麻衣领受七日婚礼死限",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0022-01","3/02/12","2011-04-05","2011-04-05","常规主线","现实主线","绘梨衣换新妆渐成诺诺影子",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0022-02","3/02/12","2011-04-05","2011-04-05","常规主线","现实主线","银座首演古事记",[]],["3-0022-04","3/02/12","2011-04-05","2011-04-05","常规主线","现实主线","卸妆认龙王解古画",[]],["3-0022-05","3/02/12","2011-04-05","2011-04-05","常规主线","现实主线","亮黑天鹅港罪证邀双雄杀王将",[]],["3-0022-06","3/02/12","2011-04-05","2011-04-05","常规主线","现实主线","发头条逼结盟留旧照告皇兄",[]],["3-0022-07","3/02/12","2011-04-05","2011-04-05","常规主线","现实主线","恺撒卖车筹游园巨款",[]],["3-0022-08","3/02/12","2011-04-05","2011-04-05","常规主线","现实主线","订法餐包蛇船立誓留守讨血债",["新宿区"]],["3-0023-01","3/03/01","2011-04-05","2011-04-05","常规主线","现实主线","鹿取掘井焚红衣",[]],["3-0023-04","3/03/01","2011-04-05","2011-04-05","常规主线","现实主线","古井立誓再斩亲弟",[]],["3-0023-05","3/03/01","2011-04-05","2011-04-05","常规主线","现实主线","昂热夜访面摊套出深地钻探图",["东京"]],["3-0023-06","3/03/01","2011-04-05","2011-04-05","常规主线","现实主线","钻穿血河樱井雅彦诱鱼自焚",["富士山"]],["3-0023-07","3/03/01","2011-04-06","2011-04-06","常规主线","现实主线","醒神寺赐刀拨款定屠神策",["源氏重工"]],["3-0023-08","3/03/01","2011-04-06","2011-04-06","常规主线","现实主线","剖白殉井底牌邀樱赴蒙塔利维",["源氏重工"]],["3-0024-01","3/03/01","2011-04-08","2011-04-08","常规主线","现实主线","老板发彩信破雨天恋爱僵局",["东京","高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0024-02","3/03/01","2011-04-08","2011-04-08","常规主线","现实主线","婶婶滞留急攀亲",["东京"]],["3-0024-03","3/03/01","2011-04-08","2011-04-08","常规主线","现实主线","八机吊掘进机入红井注水银",["红井"]],["3-0025-01","3/03/02","2011-04-09","2011-04-09","常规主线","现实主线","浅草寺抽上上签怒令魔鬼撤场",["东京"]],["3-0025-02","3/03/02","2011-04-09","2011-04-09","常规主线","现实主线","麻衣携重狙五红弹锁新娘",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0025-03","3/03/02","2011-04-09","2011-04-09","常规主线","现实主线","赴法餐惊遇同姓占座",["东京"]],["3-0025-04","3/03/02","2011-04-09","2011-04-09","常规主线","现实主线","假卡相亲穿帮路明非揽责撑场",["法国"]],["3-0025-05","3/03/02","2011-04-09","2011-04-09","常规主线","现实主线","相亲席绘梨衣召总经理俯首",[]],["3-0025-06","3/03/02","2011-04-09","2011-04-09","常规主线","现实主线","三十亿悬红泄密逼魔鬼认失算",["源氏重工"]],["3-0025-07","3/03/02","2011-04-09","2011-04-09","常规主线","现实主线","天价账单碎家宴携车钥奔逃",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0025-08","3/03/02","2011-04-09","2011-04-09","常规主线","现实主线","叔叔追塞私房钱",[]],["3-0025-09","3/03/03","2011-04-09","2011-04-09","常规主线","现实主线","黑梆摄魂魔鬼来电破杀局",[]],["3-0025-10","3/03/03","2011-04-09","2011-04-09","常规主线","现实主线","伪令飙百亿驾超跑倾弹甩替身",[]],["3-0025-11","3/03/03","2011-04-09","2011-04-09","常规主线","现实主线","窄巷浴血对镜令不要死",[]],["3-0025-12","3/03/03","2011-04-09","2011-04-09","常规主线","现实主线","绘梨衣覆鳞掷车审判屠街相拥",[]],["3-0026-01","3/03/03","2011-04-10","2011-04-10","常规主线","现实主线","梦醒隔浴缸紧拥绘梨衣",["钟楼","东京"]],["3-0026-02","3/03/03","2011-04-10","2011-04-10","常规主线","现实主线","天台夜叹无憾悲剧",["东京"]],["3-0026-03","3/03/04","2011-04-10","2011-04-10","常规主线","现实主线","醒神寺验王将影令一日搜新宿",["源氏重工"]],["3-0026-04","3/03/04","2011-04-10","2011-04-10","常规主线","现实主线","胶囊房验自愈看叔护犊落泪",["新宿区"]],["3-0026-05","3/03/04","2011-04-10","2011-04-10","常规主线","现实主线","授焚烧之血定偷渡策",["东京","新宿区"]],["3-0027-01","3/03/04","2011-04-10","2011-04-10","常规主线","现实主线","租保时捷携少女奔四国",[]],["3-0027-02","3/03/04","2011-04-10","2011-04-10","常规主线","现实主线","恺撒与楚子航高速修车议囚岛",[]],["3-0027-03","3/03/04","2011-04-10","2011-04-10","常规主线","现实主线","梅津寺观落日写世界很温柔",[]],["3-0027-04","3/03/04","2011-04-10","2011-04-10","常规主线","现实主线","海崖许好朋友暮色相拥",[]],["3-0027-05","3/03/04","2011-04-10","2011-04-10","常规主线","现实主线","末班车关门闪身送走绘梨衣",["东京"]],["3-0027-06","3/03/04","2011-04-10","2011-04-10","常规主线","现实主线","月台挥别少女致电源稚生接人",[]],["3-0028-01","3/03/05","2011-04-11","2011-04-11","常规主线","现实主线","午夜缴枪担责获师兄宽恕",["新宿区"]],["3-0028-02","3/03/05","2011-04-11","2011-04-11","常规主线","现实主线","芬格尔投夜店曝暗线",["歌舞伎町","高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0028-03","3/03/05","2011-04-11","2011-04-11","常规主线","现实主线","风间琉璃潜店通报王将已出洞",["高天原夜总会","源氏重工","高天原海底古城","陆上高天原幻象"]],["3-0028-04","3/03/05","2011-04-11","2011-04-11","常规主线","现实主线","放监听录音定东京塔杀盟",["东京","高天原夜总会","东京塔","高天原海底古城","陆上高天原幻象"]],["3-0028-05","3/03/05","2011-04-11","2011-04-11","常规主线","现实主线","守绘梨衣洗血对橘政宗起疑",["源氏重工"]],["3-0028-06","3/03/05","2011-04-11","2011-04-11","常规主线","现实主线","定高塔杀局惊瞥路明非恶鬼瞳",["东京","高天原夜总会","东京塔","高天原海底古城","陆上高天原幻象"]],["3-0029-01","3/03/06","2011-04-11","2011-04-11","常规主线","现实主线","橘政宗断电登东京塔会王将",["东京","东京塔"]],["3-0029-02","3/03/06","2011-04-11","2011-04-11","常规主线","现实主线","高塔议炼神药假意允交易",["东京","东京塔"]],["3-0029-03","3/03/06","2011-04-11","2011-04-11","常规主线","现实主线","源稚生怒闯高塔撞碎潜伏杀局",["东京","东京塔"]],["3-0029-04","3/03/06","2011-04-11","2011-04-11","常规主线","现实主线","橘政宗翻脸覆鳞逆袭",["东京","东京塔"]],["3-0029-05","3/03/06","2011-04-11","2011-04-11","常规主线","现实主线","木梆声召退群鬼",["东京","东京塔"]],["3-0029-06","3/03/06","2011-04-11","2011-04-11","常规主线","现实主线","一刀贯穿王将心黑飞艇俯冲救驾",[]],["3-0029-07","3/03/06","2011-04-11","2011-04-11","常规主线","现实主线","路明非一枪碎舵助风间斩王将",["东京","东京塔","东京湾"]],["3-0030-01","3/03/07","2011-04-12","2011-04-12","常规主线","现实主线","群鬼围高塔扑坠救援机",["东京","东京塔"]],["3-0030-02","3/03/07","2011-04-12","2011-04-12","常规主线","现实主线","矢吹樱割皇血关电梯飞顶诱敌",[]],["3-0030-05","3/03/07","2011-04-12","2011-04-12","常规主线","现实主线","痛悟樱盗血替死",["东京","东京塔"]],["3-0030-06","3/03/07","2011-04-12","2011-04-12","常规主线","现实主线","矢吹樱塔尖深鞠躬携群鬼坠亡",["东京","东京塔"]],["3-0030-07","3/03/07","2011-04-12","2011-04-12","常规主线","现实主线","橘政宗假殉道激出二度王权",["东京","东京塔"]],["3-0030-08","3/03/07","2011-04-12","2011-04-12","常规主线","现实主线","从不死王将车前甩尾抢回源稚女",[]],["3-0031-01","3/03/07","2011-04-12","2011-04-12","常规主线","现实主线","芬格尔生还归队",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0031-04","3/03/07","2011-04-12","2011-04-12","常规主线","现实主线","剖白双魂获恺撒庇护",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0031-07","3/03/07","2011-04-12","2011-04-12","常规主线","现实主线","饮残酒祭别新坟",[]],["3-0031-08","3/03/07","2011-04-12","2011-04-12","常规主线","现实主线","验刀接神切立誓明日诛白王",[]],["3-0032-01","3/04/01","2011-04-13","2011-04-13","常规主线","现实主线","关东怪胎携腥臭车尾夜抵红井",["红井"]],["3-0032-02","3/04/01","2011-04-13","2011-04-13","常规主线","现实主线","龙马遭叛袭断喉敲传电码",["红井"]],["3-0032-03","3/04/01","2011-04-13","2011-04-13","常规主线","现实主线","破截胡计宫本托名刀赴死强掘",["红井"]],["3-0032-04","3/04/01","2011-04-13","2011-04-13","常规主线","现实主线","巨屏泄密逼源稚生分兵赴井",["高天原夜总会","源氏重工","高天原海底古城","陆上高天原幻象"]],["3-0032-05","3/04/01","2011-04-13","2011-04-13","常规主线","现实主线","零水银瀑下一膝碎妖刀",["红井"]],["3-0032-06","3/04/01","2011-04-13","2011-04-13","常规主线","现实主线","零守满死约迎血瀑入池还名刀",["红井"]],["3-0032-07","3/04/01","2011-04-13","2011-04-13","常规主线","现实主线","风魔雨街认丑闻誓奉主",["新宿区","高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0032-08","3/04/01","2011-04-13","2011-04-13","常规主线","现实主线","苏恩曦现身退千军",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0033-01","3/04/02","2011-04-13","2011-04-13","常规主线","现实主线","苏恩曦摊债主牌鲸饮鱼缸烈酒",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0033-02","3/04/02","2011-04-13","2011-04-13","常规主线","现实主线","源稚女揭冰山隐患求见皇兄",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0033-03","3/04/02","2011-04-13","2011-04-13","常规主线","现实主线","共饮定留守零瞒重伤栽倒",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0033-04","3/04/02","2011-04-13","2011-04-13","常规主线","现实主线","零饮烈酒硬扛拔碎刃",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0033-05","3/04/02","2011-04-13","2011-04-13","常规主线","现实主线","银焰焚井源稚生感怀拍板见弟",["红井"]],["3-0034-01","3/04/03","2011-04-13","2011-04-13","常规主线","现实主线","群发请柬召名媛破清场",["高架桥","东京","新宿区","高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0034-02","3/04/03","2011-04-13","2011-04-13","常规主线","现实主线","风魔与苏恩曦包厢碰杯誓葬神",["新宿区"]],["3-0034-03","3/04/03","2011-04-13","2011-04-13","常规主线","现实主线","源稚生乔装观剧闻歌登三楼",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0034-04","3/04/03","2011-04-13","2011-04-13","常规主线","现实主线","源稚女含泪上妆点破暗恋",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0034-05","3/04/03","2011-04-13","2011-04-13","常规主线","现实主线","夏月间待弟突逢大海啸",["新宿区","高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0034-06","3/04/03","2011-04-13","2011-04-13","常规主线","现实主线","富士山喷发宫本泽独守危楼",["东京","京都","富士山"]],["3-0034-07","3/04/03","2011-04-13","2011-04-13","常规主线","现实主线","猛鬼众破防空投群鬼锁死天台",["东京","高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0034-08","3/04/04","2011-04-13","2011-04-13","常规主线","现实主线","水牢吼幸福重燃源稚女求生欲",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0034-09","3/04/04","2011-04-13","2011-04-13","常规主线","现实主线","芬格尔驮零破墙横扫枪手",[]],["3-0034-10","3/04/04","2011-04-13","2011-04-13","常规主线","现实主线","源稚女拔耳塞化恶鬼护路明非",["高架桥","新宿区"]],["3-0034-11","3/04/04","2011-04-13","2011-04-13","常规主线","现实主线","夏月间恶鬼一刀击穿源稚生",[]],["3-0034-12","3/04/04","2011-04-13","2011-04-13","常规主线","现实主线","风魔顶门托孤抱火殉海",["富士山"]],["3-0035-01","3/04/05","2011-04-13","2011-04-13","常规主线","现实主线","昂热吊飞知事车空降气象局",["东京"]],["3-0035-02","3/04/05","2011-04-13","2011-04-13","常规主线","现实主线","装备部控铁穹全城寻人",["东京","京都"]],["3-0035-03","3/04/05","2011-04-13","2011-04-13","常规主线","现实主线","恺撒与楚子航断桥暴血突围",["东京"]],["3-0035-04","3/04/05","2011-04-13","2011-04-13","常规主线","现实主线","庞贝跨洋移交天谴",["东京","京都"]],["3-0035-05","3/04/05","2011-04-13","2011-04-13","常规主线","现实主线","源稚生献红井遭昂热斥心弱",["东京","京都"]],["3-0035-06","3/04/05","2011-04-13","2011-04-13","常规主线","现实主线","源稚生车海赠表飞返宗祠",["高架桥","东京"]],["3-0035-07","3/04/05","2011-04-13","2011-04-13","常规主线","现实主线","源稚生割指传位送绘梨衣赴韩",[]],["3-0035-08","3/04/05","2011-04-13","2011-04-13","常规主线","现实主线","源稚生请命以身钉神",["富士山"]],["3-0035-09","3/04/05","2011-04-13","2011-04-13","常规主线","现实主线","皇血饲红井唤八岐大蛇破茧",["红井"]],["3-0035-10","3/04/05","2011-04-13","2011-04-13","常规主线","现实主线","风间琉璃凌空斩四首",["红井","富士山"]],["3-0035-11","3/04/06","2011-04-13","2011-04-13","常规主线","现实主线","昂热让机送走上杉越亲赴海萤岛",["东京","东京湾"]],["3-0035-12","3/04/06","2011-04-13","2011-04-13","常规主线","现实主线","佛拉梅尔改天谴无差别追神",[]],["3-0035-13","3/04/06","2011-04-13","2011-04-13","常规主线","现实主线","路明非冷库许下首尔海棠之约",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0035-14","3/04/06","2011-04-13","2011-04-13","常规主线","现实主线","还枪认怂查定位惊觉异变",[]],["3-0035-15","3/04/06","2011-04-13","2011-04-13","常规主线","现实主线","剖开大蛇剥出独眼圣骸",["红井"]],["3-0035-16","3/04/06","2011-04-13","2011-04-13","常规主线","现实主线","源稚生扑红井迎旋翼双刀贯弟",["红井"]],["3-0035-17","3/04/06","2011-04-13","2011-04-13","常规主线","现实主线","源稚生饮胎血化鬼捏爆替身",["红井"]],["3-0036-01","3/04/07","2011-04-13","2011-04-13","常规主线","现实主线","上杉越成田惊闻有子",["成田机场"]],["3-0036-02","3/04/07","2011-04-13","2011-04-13","常规主线","现实主线","昂热割腕诱返尸潮",[]],["3-0036-03","3/04/07","2011-04-13","2011-04-13","常规主线","现实主线","知事念女全城直播宣战",["东京","京都"]],["3-0036-04","3/04/07","2011-04-13","2011-04-13","常规主线","现实主线","昂热灯塔赐章独迎龙骸",[]],["3-0036-05","3/04/07","2011-04-13","2011-04-13","常规主线","现实主线","昂热三度暴血斩龙力竭坠海",[]],["3-0036-06","3/04/07","2011-04-13","2011-04-13","常规主线","现实主线","上杉越弃机返岛双刃诛龙救友",["成田机场"]],["3-0036-07","3/04/07","2011-04-13","2011-04-13","常规主线","现实主线","上杉越燃黑日掷昂热脱险",[]],["3-0036-08","3/04/07","2011-04-13","2011-04-13","常规主线","现实主线","上杉越化骨立殉",[]],["3-0037-01","3/04/08","2011-04-13","2011-04-13","常规主线","现实主线","风间琉璃徒手抽毁白王圣骸",["红井"]],["3-0037-02","3/04/08","2011-04-13","2011-04-13","常规主线","现实主线","鹿取噩梦源稚生弃刀甘受穿心",["红井"]],["3-0037-03","3/04/08","2011-04-13","2011-04-13","常规主线","现实主线","源稚女困兄噩梦痛哭破幻",["红井"]],["3-0037-05","3/04/08","2011-04-13","2011-04-13","常规主线","现实主线","王将摘面具惊见圣骸枯骨",["红井"]],["3-0038-01","3/04/08","2011-04-13","2011-04-13","常规主线","现实主线","路明非跃水救人获酒德麻衣渡气",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0038-02","3/04/08","2011-04-13","2011-04-13","常规主线","现实主线","闻店长箴言路明非驾车赴险",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0038-03","3/04/08","2011-04-13","2011-04-13","常规主线","现实主线","绘梨衣睁金瞳震红井",["日本","红井"]],["3-0038-04","3/04/08","2011-04-13","2011-04-13","常规主线","现实主线","路明非暴雨撞车浴血闯红井",[]],["3-0038-05","3/04/08","2011-04-13","2011-04-13","常规主线","现实主线","剧场痛睹赫尔佐格篡神",["高架桥","新宿区"]],["3-0038-06","3/04/08","2011-04-13","2011-04-13","常规主线","现实主线","痛睹红箱遗物献命融合召鬼军",["红井"]],["3-0039-01","3/04/09","2011-04-14","2011-04-14","常规主线","现实主线","新白王云端撕战机",["东京"]],["3-0039-02","3/04/09","2011-04-14","2011-04-14","常规主线","现实主线","零闯基地读脑强驾心神升空",[]],["3-0039-03","3/04/09","2011-04-14","2011-04-14","常规主线","现实主线","零驾心神拉眼镜蛇机动重创白王",["东京"]],["3-0039-04","3/04/09","2011-04-14","2011-04-14","常规主线","现实主线","路鸣泽万米救零云端宣告王葬",["东京"]],["3-0039-05","3/04/09","2011-04-14","2011-04-14","常规主线","现实主线","路鸣泽响指灭言灵冰海折翼",["东京","东京湾"]],["3-0039-06","3/04/09","2011-04-14","2011-04-14","常规主线","现实主线","三万米断翼锁敌引六剑天谴葬王",["日本","东京"]],["3-0039-07","3/04/09","2011-07-14","2011-07-14","常规主线","现实主线","高天原夏夜谢幕",["新宿区","高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0039-08","3/04/09","2011-07-14","2011-07-14","常规主线","现实主线","座头鲸亮绘梨衣一亿花票燃樱雪",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0039-09","3/04/09","2011-07-14","2011-07-14","常规主线","现实主线","受赠遗刀升空默别小怪兽",["东京"]],["5A-0023-01","4A/01/01","1992-02-25","1992-02-25","分支前史","历史往事","莱茵核爆护孤女昆古尼尔钉魔心",["西伯利亚"]],["5A-0018-06","4A/01/01","1992-06-15","1992-06-15","分支前史","历史往事","布宁卖城求影星聚变辐射灭队长",["023号城"]],["5A-0018-02","4A/01/01","1992-07-15","1995-07-14","分支前史","历史往事","茶城送别曾祖母孤女流浪陷濠江",["澳门"]],["5A-0015-07","4A/01/01","1992-10-15","1992-10-24","分支前史","历史往事","亚纳河纳米网捕脑死四螺旋古龙",["西伯利亚","023号城"]],["5A-0019-02","4A/01/01","1995-09-15","1995-09-15","分支前史","历史往事","破产返城接魔电饲虎设傀替姻缘",["莫斯科"]],["5A-0018-03","4A/01/01","1998-07-15","1998-07-15","分支前史","历史往事","葡京换牌梅花三军刺破楼随魔君",["澳门"]],["4A-0009-03","4A/01/01","1998-10-15","1998-10-15","分支前史","历史往事","英伦球场诺诺执棒护短单骑破阵",["英国"]],["5A-0011-08","4A/01/02","1999-12-20","2000-12-19","分支前史","历史往事","阿巴斯入橡林孤儿院遭焚宅祸",[]],["5A-0015-03","4A/01/02","2001-06-15","2001-06-15","分支前史","历史往事","布宁赴非卖军火酋长宠姬赌命亡",["非洲"]],["5A-0023-10","4A/01/02","2004-10-15","2004-10-15","分支前史","历史往事","五千米赛超健将终点慈母举儿郎",[]],["5A-0004-03","4A/01/02","2006-07-15","2006-07-29","分支前史","历史往事","疯母闯园护女死诺诺断父缘",[]],["5A-0003-07","4A/01/02","2008-11-20","2008-11-20","分支前史","历史往事","伊斯坦布尔轮盘赌命饮烈酒",[]],["4A-0003-01","4A/01/02","2011-02-15","2011-02-21","分支前史","历史往事","诺诺见加图索元老赴海岛修业",["意大利","罗马"]],["4A-0002-04","4A/01/02","2011-08-25","2011-08-25","分支前史","历史往事","恺撒毕业酒会传位路明非",["卡塞尔学院"]],["4A-0001-01","4A/02/01","2011-12-24","2011-12-24","常规主线","现实主线","楚子航登破冰船求见真船长",["格陵兰","俄罗斯"]],["4A-0001-02","4A/02/01","2011-12-24","2011-12-24","常规主线","现实主线","楚子航亿万豪赌五星破船长",[]],["4A-0001-03","4A/02/01","2011-12-24","2011-12-24","常规主线","现实主线","君焰炸枪逼出纳粹寻岛秘辛",[]],["4A-0001-04","4A/02/01","2011-12-24","2011-12-24","常规主线","现实主线","楚子航夜觉幻影遇通讯断绝",[]],["4A-0001-05","4A/02/01","2011-12-25","2011-12-25","常规主线","现实主线","极光映孤岛文森特坠亡冰海",["北极圈"]],["4A-0001-06","4A/02/01","2011-12-25","2011-12-25","常规主线","尼伯龙根幻境","潜冰海入阿瓦隆巨石阵惊蛇",["北极圈"]],["4A-0001-07","4A/02/01","2011-12-25","2011-12-25","常规主线","尼伯龙根幻境","探山壁铁锁群棺惊觉神临岛",["罗马"]],["4A-0001-08","4A/02/01","2011-12-25","2011-12-25","常规主线","尼伯龙根幻境","楚子航断后拔双刀死战奥丁",[]],["4A-0002-01","4A/02/02","2012-02-19","2012-02-19","常规主线","现实主线","狂欢夜舞王现身重创资深教官",[]],["4A-0002-02","4A/02/02","2012-02-19","2012-02-19","常规主线","现实主线","维多利亚诱敌冈萨雷斯舍身",[]],["4A-0002-03","4A/02/02","2012-02-19","2012-02-19","常规主线","现实主线","路明非言灵救人枪凿舞王塌楼",[]],["4A-0002-05","4A/02/02","2012-02-26","2012-02-26","常规主线","现实主线","路明非乘专列返校忆接任主席",["芝加哥","芝加哥联合车站","维达树海","CC1000次列车","卡塞尔学院","学院车站"]],["4A-0002-06","4A/02/02","2012-02-26","2012-02-26","常规主线","现实主线","安珀馆议预算偷看芬格尔网文",["卡塞尔学院","安珀馆"]],["4A-0002-07","4A/02/02","2012-02-26","2012-02-26","常规主线","现实主线","新会长拜山惊觉众人忘楚子航",["安珀馆"]],["4A-0002-08","4A/02/02","2012-02-26","2012-02-26","常规主线","现实主线","路明非彻查档案拒洗脑护记忆",["卡塞尔学院","图书馆","中央控制室"]],["4A-0003-04","4A/02/02","2012-02-27","2012-02-27","常规主线","现实主线","路明非拔枪拒催眠获昂热指点",["卡塞尔学院","校长办公室"]],["4A-0003-05","4A/02/02","2012-02-27","2012-02-28","常规主线","现实主线","冰窖失龙骨昂热重伤古巴埋人",["卡塞尔学院","冰窖","古巴"]],["4A-0003-02","4A/02/03","2012-02-29","2012-02-29","常规主线","现实主线","诺诺困守淑媛岛敷衍新娘课业",[]],["4A-0003-03","4A/02/03","2012-02-29","2012-02-29","常规主线","现实主线","诺诺浴缸擒路明非瞒持枪修女",["罗马"]],["4A-0003-06","4A/02/03","2012-02-29","2012-02-29","常规主线","现实主线","酒窖夜酌路明非诉全校忘师兄",[]],["4A-0003-07","4A/02/03","2012-02-29","2012-02-29","常规主线","现实主线","路明非拒醒幻梦诺诺撞额承诺",[]],["4A-0003-08","4A/02/03","2012-02-29","2012-02-29","常规主线","现实主线","芬格尔酒窖现身报通缉忘师兄",[]],["4A-0003-09","4A/02/03","2012-02-29","2012-02-29","常规主线","现实主线","诺诺析唯一笔触遭芬格尔敲晕",[]],["4A-0004-01","4A/02/04","2012-03-01","2012-03-01","常规主线","现实主线","恺撒米兰祭母识破芬格尔伪信",["意大利"]],["4A-0004-02","4A/02/04","2012-03-01","2012-03-01","常规主线","现实主线","元老会重放昂热遇袭析时间零",["美国","卡塞尔学院","英灵殿","图书馆","冰窖"]],["4A-0004-03","4A/02/04","2012-03-01","2012-03-01","常规主线","现实主线","贝奥武夫疑路明非庞贝设金库局",["卡塞尔学院","英灵殿","罗马"]],["4A-0004-04","4A/02/04","2012-03-01","2012-03-01","常规主线","现实主线","白衣死神闯金库焚死弗罗斯特",["卡塞尔学院","英灵殿","意大利","罗马","伦敦"]],["4A-0004-05","4A/02/04","2012-03-01","2012-03-01","常规主线","现实主线","恺撒接掌家族揭尼伯龙根计划",["地球","卡塞尔学院","英灵殿"]],["4A-0004-06","4A/02/04","2012-03-01","2012-03-01","常规主线","现实主线","元老会表决唤醒冰下怪物追捕",["卡塞尔学院","英灵殿"]],["4A-0004-07","4A/02/04","2012-03-01","2012-03-01","常规主线","现实主线","恺撒遣帕西护诺诺凝视和服生惑",["日本","意大利","罗马"]],["4A-0005-01","4A/02/05","2012-03-02","2012-03-02","常规主线","现实主线","诺诺高速苏醒妥协随行返故城",["上海"]],["4A-0005-02","4A/02/05","2012-03-02","2012-03-02","常规主线","现实主线","诺诺换仕兰校服探万神殿校门",["仕兰中学","罗马"]],["4A-0005-03","4A/02/05","2012-03-02","2012-03-02","常规主线","现实主线","校庆遇旧识惊觉取代楚子航荣光",["仕兰中学"]],["4A-0005-04","4A/02/05","2012-03-02","2012-03-02","常规主线","现实主线","露台雨中演讲套问校方查无师兄",["图书馆","仕兰中学"]],["4A-0005-05","4A/02/05","2012-03-02","2012-03-02","常规主线","现实主线","谢师宴苏晓樯倾情双姝夹击明非",[]],["4A-0005-06","4A/02/05","2012-03-02","2012-03-02","常规主线","现实主线","天台叔叔吐酒谈心劝归乡安居",[]],["4A-0005-07","4A/02/05","2012-03-02","2012-03-02","常规主线","现实主线","天台斗牛赢魔鬼推落弟弟拒美梦",[]],["4A-0006-01","4A/02/05","2012-03-02","2012-03-02","常规主线","现实主线","夜归老宅拥婶婶芬格尔绕网避追",["叔叔家"]],["4A-0006-02","4A/03/01","2012-03-03","2012-03-03","常规主线","现实主线","诺诺驾法拉利夜探楚宅获院址",["高架桥"]],["4A-0006-03","4A/03/01","2012-03-03","2012-03-03","常规主线","现实主线","路明非扮保安潜入远郊医院病房",[]],["4A-0006-04","4A/03/01","2012-03-03","2012-03-03","常规主线","现实主线","苏小妍忘长子自称怀孕碎希望",[]],["4A-0006-05","4A/03/01","2012-03-03","2012-03-03","常规主线","现实主线","暴雨夜诺诺弃伞拥抱承诺寻明非",[]],["4A-0006-06","4A/03/01","2012-03-03","2012-03-03","常规主线","尼伯龙根幻境","诺诺勘破精神病院飙车入迷途",["高架桥"]],["4A-0006-07","4A/03/01","2012-03-03","2012-03-03","常规主线","尼伯龙根幻境","探空车疑师兄早夭奥丁拦路熔弹",["高架桥"]],["4A-0006-08","4A/03/01","2012-03-03","2012-03-03","常规主线","尼伯龙根幻境","炸跑车换刃破黑影东北腔启名车",["高架桥"]],["4A-0006-09","4A/03/01","2012-03-03","2012-03-03","常规主线","尼伯龙根幻境","诺诺重伤昏迷闯入整城尼伯龙根",["高架桥"]],["4A-0006-10","4A/03/01","2012-03-03","2012-03-03","常规主线","尼伯龙根幻境","铁桥爆胎神枪锁命魔鬼叹无可救",[]],["4A-0006-11","4A/03/02","2012-03-03","2012-03-03","常规主线","现实主线","路明非恶梦惊醒查伤口遭枪敲晕",[]],["4A-0007-01","4A/03/02","2012-03-03","2012-03-03","常规主线","现实主线","老宅午醒魔鬼禁言揭鹿姓线索",["叔叔家"]],["4A-0007-02","4A/03/02","2012-07-08","2012-07-08","常规主线","现实主线","夜查旧报识破鹿芒即楚子航",["图书馆"]],["4A-0007-03","4A/03/02","2012-07-08","2012-07-08","常规主线","现实主线","奥丁破镜投矛路鸣泽掷书碎镜",["图书馆"]],["4A-0007-04","4A/03/02","2012-07-08","2012-07-08","常规主线","现实主线","恺撒冰窖馈酒弗拉梅尔揭改过去",["卡塞尔学院","冰窖"]],["4A-0007-05","4A/03/02","2012-07-08","2012-07-08","常规主线","现实主线","三院问诊自证成疯诺诺签字留院",[]],["4A-0007-06","4A/03/02","2012-07-08","2012-07-08","常规主线","现实主线","穿拘束衣识三病友挨镇静剂入梦",[]],["4A-0007-07","4A/03/03","2012-07-08","2012-07-08","奥丁循环_1","读档循环","魔鬼授欺死神之策首次读档折戟",["高架桥"]],["4A-0007-08","4A/03/03","2012-07-08","2012-07-08","奥丁循环_1","现实主线","病房验讯确认真局装疯讨针再睡",[]],["4A-0007-09","4A/03/03","2012-07-08","2012-07-08","奥丁循环_1","读档循环","二次读档开主角视野双神皆问号",["高架桥","日本"]],["4A-0008-01","4A/03/03","2012-07-09","2012-07-09","奥丁循环_1","现实主线","芬格尔佯劝弃明非激诺诺独查案",["叔叔家"]],["4A-0008-02","4A/03/03","2012-07-11","2012-07-11","奥丁循环_1","读档循环","四十六轮皆败水帘洞双猴共鸣",["高架桥"]],["4A-0008-03","4A/03/03","2012-07-11","2012-07-11","奥丁循环_1","读档循环","四十七轮缠魔鬼讨火箭筒轰黑影",["高架桥"]],["4A-0008-04","4A/03/03","2012-07-12","2012-07-12","奥丁循环_1","现实主线","诺诺借邵公子名片探楚天骄旧室",["寰亚集团"]],["4A-0008-05","4A/03/03","2012-07-12","2012-07-12","奥丁循环_1","现实主线","深度侧写忆水底凶影沉楼险溺亡",["寰亚集团"]],["4A-0008-06","4A/03/04","2012-07-13","2012-07-13","奥丁循环_2","现实主线","七十七轮苦战芬格尔探院述险情",[]],["4A-0008-07","4A/03/04","2012-07-13","2012-07-13","奥丁循环_2","现实主线","水镜奥丁挥剑毁客机孤城尽封锁",[]],["4A-0009-01","4A/03/04","2012-07-13","2012-07-13","奥丁循环_2","现实主线","邵公子念诗冷女星闻讯夜奔医院",[]],["4A-0009-02","4A/03/04","2012-07-13","2012-07-13","奥丁循环_2","现实主线","九十一轮败醒邵公子探院问情敌",[]],["4A-0009-04","4A/03/04","2012-07-13","2012-07-13","奥丁循环_2","现实主线","病房互诉痴情傻猴子语点醒邵少",[]],["4A-0009-05","4A/03/04","2012-07-13","2012-07-13","奥丁循环_2","现实主线","诺诺还车慑女星闻傻猴子语失魂",[]],["4A-0009-06","4A/03/04","2012-07-13","2012-07-13","奥丁循环_2","现实主线","面馆诺诺叹花果山病房定三日约",[]],["4A-0010-01","4A/03/05","2012-07-14","2012-07-14","奥丁循环_3","读档循环","百零一轮掉螺母魔鬼证师兄存在",["高架桥"]],["4A-0010-02","4A/03/05","2012-07-14","2012-07-14","奥丁循环_3","现实主线","苏晓樯闯院签假条三姝救出明非",[]],["4A-0010-03","4A/03/05","2012-07-14","2012-07-14","奥丁循环_3","现实主线","酒吧校服夜宴押金表租三轮出城",[]],["4A-0010-04","4A/03/05","2012-07-14","2012-07-14","奥丁循环_3","现实主线","骑三轮探十号高速窥神座急调头",[]],["4A-0010-05","4A/03/05","2012-07-14","2012-07-14","奥丁循环_3","现实主线","闻劫院诺诺探酒吧窥欢宴误痴猴",["叔叔家"]],["4A-0010-06","4A/03/05","2012-07-14","2012-07-14","奥丁循环_3","现实主线","电话亭诺诺欲召恺撒见泣童碎卡",[]],["4A-0010-07","4A/03/05","2012-07-14","2012-07-14","奥丁循环_3","现实主线","罗马识祭坛封锁恺撒邀阿巴斯出征",["美国","卡塞尔学院","英灵殿","意大利","罗马"]],["4A-0010-08","4A/03/05","2012-07-14","2012-07-14","奥丁循环_3","现实主线","凉亭夜谈证君子本色赤足劝追爱",[]],["4A-0011-01","4A/04/01","2012-07-15","2012-07-15","奥丁循环_4","读档循环","归院讨重药百零八轮轰奥丁气墙",["高架桥"]],["4A-0011-02","4A/04/01","2012-07-15","2012-07-15","奥丁循环_4","读档循环","独探楚天骄密室强记黑王红线",["古巴","寰亚集团"]],["4A-0011-03","4A/04/01","2012-07-15","2012-07-15","奥丁循环_4","读档循环","潜商场换装饮热咖重返初遇影厅",[]],["4A-0011-04","4A/04/01","2012-07-15","2012-07-15","奥丁循环_4","读档循环","放映厅诺诺破循环明非表白迎枪",[]],["4A-0011-05","4A/04/02","2012-07-15","2012-07-15","循环后主线","现实主线","夜醒割缚披战衣掘废墟取村雨军火",["寰亚集团"]],["4A-0011-06","4A/04/02","2012-07-15","2012-07-15","循环后主线","尼伯龙根幻境","半融合孤身闯神座碎面具悟诸神谜",["高架桥"]],["4A-0011-07","4A/04/02","2012-07-15","2012-07-15","循环后主线","尼伯龙根幻境","芬格尔驾战车天降燃雪茄自毁冲阵",["高架桥"]],["4A-0011-08","4A/04/02","2012-07-15","2012-07-15","循环后主线","尼伯龙根幻境","村雨破壁斩替身惊悉调虎离山计",["高架桥"]],["4A-0012-01","4A/04/02","2012-07-15","2012-07-15","循环后主线","现实主线","诺诺探楚母套旧事满园花木骤枯黑",[]],["4A-0012-02","4A/04/03","2012-07-15","2012-07-15","循环后主线","尼伯龙根幻境","空院陷无尽迷宫奥丁乘梯熔弹追猎",["罗马"]],["4A-0012-03","4A/04/03","2012-07-15","2012-07-15","循环后主线","尼伯龙根幻境","楚母泣认长子诺诺悔悟独面神枪",[]],["4A-0012-04","4A/04/03","2012-07-15","2012-07-15","循环后主线","尼伯龙根幻境","芬格尔断后跑死侍明非撞墙赴死局",[]],["4A-0012-05","4A/04/03","2012-07-15","2012-07-15","循环后主线","尼伯龙根幻境","魔鬼百障皆碎明非以心挡枪断宿命",[]],["4A-0012-06","4A/04/03","2012-07-15","2012-07-15","循环后主线","尼伯龙根幻境","击掌交易百倍王降掏马心血战奥丁",[]],["4A-0012-07","4A/04/03","2012-07-15","2012-07-15","循环后主线","尼伯龙根幻境","麻衣现身援废柴炎魔黑刃斩高架",["高架桥"]],["5A-0001-01","5A/01/01","2012-07-16","2012-07-16","常规主线","现实主线","英灵殿验神枪残枝疑龙王",["地球","卡塞尔学院","英灵殿"]],["5A-0001-02","5A/01/01","2012-07-16","2012-07-17","常规主线","现实主线","诺诺借邵宅取弹救路明非",["中国"]],["5A-0001-03","5A/01/01","2012-07-17","2012-07-17","常规主线","现实主线","芬格尔献U盘揭底层保护令",["卡塞尔学院","冰窖","校长办公室"]],["5A-0001-04","5A/01/01","2012-07-17","2012-07-17","常规主线","现实主线","火锅店接空投诺诺决意逃亡",["中国"]],["5A-0001-05","5A/01/01","2012-07-17","2012-07-17","常规主线","现实主线","地底集线器删令通缉路明非",["卡塞尔学院","校长办公室","集线器"]],["5A-0001-06","5A/01/01","2012-07-17","2012-07-17","常规主线","现实主线","诺诺留书借车路明非别叔婶",["中国"]],["5A-0001-07","5A/01/01","2012-07-17","2012-07-17","常规主线","现实主线","雨夜高速诺诺点破资产真相",[]],["5A-0001-08","5A/01/01","2012-07-17","2012-07-17","常规主线","现实主线","全球通缉令发维多利亚弃爵",["卡塞尔学院","英灵殿","伦敦","巴黎"]],["5A-0001-09","5A/01/02","2012-07-17","2012-07-17","常规主线","现实主线","房车舞池肉搏惊见楚子航",[]],["5A-0002-01","5A/01/02","2012-07-17","2012-07-17","常规主线","现实主线","反咬注药制师兄揭奥丁面具",[]],["5A-0002-02","5A/01/02","2012-07-17","2012-07-17","常规主线","现实主线","损友导航开机天眼捕获孤信",["地球","卡塞尔学院","英灵殿"]],["5A-0002-03","5A/01/02","2012-07-18","2012-07-18","常规主线","现实主线","濒死老板饮血酒命护送王座",["南方小城","丽晶酒店"]],["5A-0002-04","5A/01/02","2012-07-19","2012-07-19","常规主线","现实主线","夜渡哈拉哈河强闯武装伏击",[]],["5A-0002-05","5A/01/02","2012-07-19","2012-07-19","常规主线","现实主线","车顶搏杀遇险五万羊群破局",[]],["5A-0002-06","5A/01/02","2012-07-19","2012-07-19","常规主线","现实主线","修道院秘议诛诺诺庞贝放歌",["罗马"]],["5A-0002-07","5A/01/03","2012-08-14","2012-08-14","常规主线","现实主线","涩谷茶室佐伯表态大义割席",["东京"]],["5A-0003-01","5A/01/03","2012-08-14","2012-08-14","常规主线","现实主线","樱井卸妆托黑锅乌鸦接杀局",["东京"]],["5A-0003-02","5A/01/03","2012-08-16","2012-08-16","常规主线","现实主线","网吧录鹿芒证词留信予恺撒",["东京"]],["5A-0003-03","5A/01/03","2012-08-16","2012-08-16","常规主线","现实主线","乌鸦挨拳演绑架藏人入神社",["东京"]],["5A-0003-04","5A/01/03","2012-08-16","2012-08-16","常规主线","现实主线","魔鬼示警夜重返红井撤杀机",["新宿区","歌舞伎町","高天原夜总会","红井","高天原海底古城","陆上高天原幻象"]],["5A-0003-05","5A/01/03","2012-08-16","2012-08-16","常规主线","现实主线","炉端烧痛饮交心托查赫尔佐格",["东京","红井"]],["5A-0003-06","5A/01/03","2012-08-16","2012-08-16","常规主线","现实主线","诺诺梦巫女侧写绘梨衣旧居",[]],["5A-0003-08","5A/01/03","2012-08-16","2012-08-16","常规主线","现实主线","空校草坪忆旧盟密谋飞东京",["卡塞尔学院"]],["5A-0003-09","5A/01/03","2012-08-16","2012-08-16","常规主线","现实主线","北极鲸歌冻科考施耐德征船",["地球","卡塞尔学院","中央控制室","北极圈"]],["5A-0004-01","5A/01/04","2012-08-18","2012-08-18","常规主线","现实主线","维多利亚运重狙藤原献劝片",["东京","源氏重工","成田机场"]],["5A-0004-02","5A/01/04","2012-08-20","2012-08-20","常规主线","现实主线","密库剖瓜看劝片疑邦达列夫",["东京"]],["5A-0004-04","5A/01/04","2012-08-20","2012-08-20","常规主线","现实主线","深夜拉面馆诺诺倾吐身世恨",["东京"]],["5A-0004-05","5A/01/04","2012-08-20","2012-08-20","常规主线","现实主线","大屏暗藏梆子声路明非暴走",["东京"]],["5A-0004-06","5A/01/04","2012-08-20","2012-08-20","常规主线","现实主线","重炮犁街路明非自断双肘肌",["东京"]],["5A-0004-07","5A/01/04","2012-08-20","2012-08-20","常规主线","现实主线","无麻拔刀言灵止血苏茜现身",[]],["5A-0004-08","5A/01/04","2012-08-20","2012-08-20","常规主线","现实主线","挚友决裂破剑御诺诺掷名刀",[]],["5A-0005-01","5A/01/04","2012-08-20","2012-08-20","常规主线","现实主线","楚子航拔蜘蛛切纵火阻苏茜",[]],["5A-0005-02","5A/02/01","2012-08-21","2012-08-21","常规主线","现实主线","藤原亮失火铁证挑明加图索",["源氏重工"]],["5A-0005-03","5A/02/01","2012-08-21","2012-08-21","常规主线","现实主线","安全屋苏茜脱险迎兰斯洛特",["东京"]],["5A-0005-04","5A/02/01","2012-08-21","2012-08-21","常规主线","现实主线","阿伯丁港登巨舰整备捕鲸船",["卡塞尔学院","英灵殿"]],["5A-0005-05","5A/02/01","2012-08-21","2012-08-21","常规主线","现实主线","旅馆闻苏茜婚讯路明非怅然",["东京"]],["5A-0005-06","5A/02/01","2012-08-21","2012-08-21","常规主线","现实主线","暗拼黑天鹅图纸乌鸦决意扛",["源氏重工"]],["5A-0005-07","5A/02/01","2012-08-21","2012-08-21","常规主线","现实主线","兰斯洛特夜赴空港接重器",["东京"]],["5A-0005-08","5A/02/01","2012-08-22","2012-08-22","常规主线","现实主线","麻将局排查信标乌鸦谋反击",["东京"]],["5A-0006-01","5A/02/01","2012-08-22","2012-08-25","常规主线","现实主线","乌鸦赌赢作别楚子航护溜门",["东京"]],["5A-0009-02","5A/02/02","2012-08-24","2012-08-24","常规主线","现实主线","冰海盛宴施耐德揭雷巴尔科底",["北极圈"]],["5A-0009-03","5A/02/02","2012-08-24","2012-08-24","常规主线","现实主线","巨金买命雷巴尔科讳言极光夜",[]],["5A-0009-04","5A/02/02","2012-08-24","2012-08-24","常规主线","现实主线","切片验冥王急冻纳粹井现生机",[]],["5A-0009-05","5A/02/02","2012-08-24","2012-08-24","常规主线","现实主线","阿巴斯论存在孤女雪吐露凶兆",[]],["5A-0006-02","5A/02/02","2012-08-25","2012-08-25","常规主线","现实主线","寿喜锅宴乌鸦立三死绝地约",[]],["5A-0006-03","5A/02/02","2012-08-25","2012-08-25","常规主线","现实主线","书店接生父来电获极地坐标",["东京"]],["5A-0006-04","5A/02/02","2012-08-25","2012-08-25","常规主线","现实主线","飘窗饮酒诺诺剖白备胎心迹",[]],["5A-0009-06","5A/02/02","2012-08-25","2012-08-25","常规主线","现实主线","雪述极光血箱施耐德定航追神",[]],["5A-0006-05","5A/02/03","2012-08-26","2012-08-26","常规主线","现实主线","九六码头别乌鸦登核废货船",["东京"]],["5A-0006-06","5A/02/03","2012-08-26","2012-08-26","常规主线","现实主线","路明非留信弃船乘潮漂浓雾",[]],["5A-0006-07","5A/02/03","2012-08-26","2012-08-26","常规主线","现实主线","蛙人施森罗幻术诺诺怒读信",[]],["5A-0006-08","5A/02/03","2012-08-26","2012-08-26","常规主线","现实主线","冷库群魔破冰诺诺舍身受创",[]],["5A-0006-09","5A/02/03","2012-08-26","2012-08-26","常规主线","现实主线","乌鸦双船困敌兰斯洛特擒焰",["东京","东京湾","俄罗斯"]],["5A-0007-01","5A/02/03","2012-08-26","2012-08-26","常规主线","现实主线","路明非闯冷库龙化炸雷救诺诺",[]],["5A-0007-02","5A/02/03","2012-08-26","2012-08-26","常规主线","现实主线","兰斯洛特饮酒揭冰下怪物死局",["东京","东京湾"]],["5A-0007-03","5A/02/03","2012-08-26","2012-08-26","常规主线","现实主线","炸梯躲矮舱诺诺藏信立四约",[]],["5A-0007-04","5A/02/04","2012-08-26","2012-08-26","常规主线","现实主线","查档知不朽者楚子航锁门诱敌",[]],["5A-0007-05","5A/02/04","2012-08-26","2012-08-26","常规主线","现实主线","兰斯洛特收电话亮替身赴战场",["东京","东京湾"]],["5A-0007-06","5A/02/04","2012-08-26","2012-08-26","常规主线","现实主线","诱电爱德华楚子航君焰焚巨魔",[]],["5A-0007-07","5A/02/04","2012-08-26","2012-08-26","常规主线","现实主线","苏茜断联暗暴血剑御锁蒸汽室",[]],["5A-0007-08","5A/02/04","2012-08-26","2012-08-26","常规主线","现实主线","路鸣泽删音频揭夏弥龙血洗礼",[]],["5A-0007-09","5A/02/04","2012-08-26","2012-08-26","常规主线","现实主线","楚子航二段君焰败苏茜焊铁笼",[]],["5A-0008-01","5A/02/04","2012-08-26","2012-08-26","常规主线","现实主线","楚子航携面具兰斯洛特注血清",[]],["5A-0008-02","5A/02/05","2012-08-26","2012-08-26","常规主线","现实主线","藤原亮时间零乌鸦抱敌坠沧海",["东京","东京湾"]],["5A-0008-03","5A/02/05","2012-08-26","2012-08-26","常规主线","现实主线","铁钩悬空楚子航君焰烧断龙骨",["东京","东京湾"]],["5A-0008-04","5A/02/05","2012-08-26","2012-08-26","常规主线","现实主线","矮舱淹水听歌楚子航撕舷救人",[]],["5A-0008-05","5A/02/05","2012-08-26","2012-08-26","常规主线","现实主线","诺诺受创坠海苏茜挡弹救子航",[]],["5A-0008-06","5A/02/05","2012-08-26","2012-08-26","常规主线","现实主线","苏茜弥留拼碎影认出子航长逝",[]],["5A-0008-07","5A/02/05","2012-08-26","2012-08-26","常规主线","现实主线","奥丁金枪灭群魔伊莎贝尔救帅",["东京","东京湾"]],["5A-0008-08","5A/02/05","2012-08-27","2012-08-27","常规主线","现实主线","秘党增兵日本长堤路明非弃面具",["卡塞尔学院","英灵殿","东京","东京湾"]],["5A-0008-09","5A/02/05","2012-08-27","2012-08-27","常规主线","现实主线","东大医院脱险留源氏印托诺诺",["东京","京都"]],["5A-0008-10","5A/02/05","2012-08-27","2012-08-27","常规主线","现实主线","全城红灯乌鸦指生路含笑殉义",["东京","源氏重工"]],["5A-0009-01","5A/02/05","2012-08-27","2012-08-27","常规主线","现实主线","樱井七海雨夜仗义护住陈墨瞳",["东京","京都"]],["5A-0010-05","5A/02/06","2012-08-28","2012-08-28","常规主线","现实主线","酒德麻衣潜巨舰冰风暴断天眼",["图书馆","北极圈"]],["5A-0010-06","5A/02/06","2012-08-28","2012-08-28","常规主线","现实主线","雪茄房窃听阿巴斯阳光厅分零食",[]],["5A-0010-07","5A/02/06","2012-08-28","2012-08-28","常规主线","现实主线","冰海幽灵黑船横撞勇闯医疗舱",[]],["5A-0010-08","5A/02/06","2012-08-28","2012-08-28","常规主线","现实主线","芬格尔掌舵断黑船百蛇出幽舷",[]],["5A-0010-09","5A/02/06","2012-08-28","2012-08-28","常规主线","现实主线","白磷弹配淋浴间麻衣芬格尔屠蛇",[]],["5A-0011-01","5A/02/06","2012-08-28","2012-08-28","常规主线","现实主线","帕西金瞳飞餐刀无尘之地屠蟒",[]],["5A-0011-02","5A/02/06","2012-08-28","2012-08-28","常规主线","现实主线","五首海德拉吞大厨因陀罗化雷剑",[]],["5A-0011-03","5A/02/07","2012-08-28","2012-08-28","常规主线","现实主线","雷拳抗酸火恺撒破颈取重炮",[]],["5A-0011-04","5A/02/07","2012-08-28","2012-08-28","常规主线","现实主线","母蛇爆腹千蛇噬雪嘶吼救阿巴斯",[]],["5A-0011-05","5A/02/07","2012-08-28","2012-08-28","常规主线","现实主线","死字言灵灭群蛇止住芬格尔拔刀",[]],["5A-0011-06","5A/02/07","2012-08-28","2012-08-28","常规主线","现实主线","冰棺船议长波求援海员囚孤女",["图书馆"]],["5A-0011-07","5A/02/07","2012-08-28","2012-08-28","常规主线","现实主线","哗变弑女激怒雷帝帕西真空镇暴",[]],["5A-0011-09","5A/02/07","2012-08-29","2012-08-29","常规主线","现实主线","阿巴斯剖白赎罪心立誓秉公诛神",[]],["5A-0009-07","5A/03/01","2012-08-30","2012-08-30","常规主线","现实主线","潜艇暗渡莫斯科入住零的豪宅",["莫斯科"]],["5A-0010-01","5A/03/01","2012-08-31","2012-08-31","常规主线","现实主线","林间家宴零向瓦图京问δ计划",["莫斯科"]],["5A-0010-02","5A/03/01","2012-08-31","2012-08-31","常规主线","现实主线","瓦图京守密担罪白桦林遭处决",[]],["5A-0010-03","5A/03/01","2012-08-31","2012-08-31","常规主线","现实主线","夜步莫斯科路明非托付诛己约",["莫斯科"]],["5A-0010-04","5A/03/01","2012-08-31","2012-08-31","常规主线","现实主线","苏恩曦报死讯双字条留遗言",["莫斯科"]],["5A-0011-10","5A/03/01","2012-09-01","2012-09-01","常规主线","现实主线","庄园慈善扫货零赠楚子航彩蛋",["莫斯科"]],["5A-0012-01","5A/03/01","2012-09-01","2012-09-01","常规主线","现实主线","庄园偶遇苏恩曦路明非交老林",["莫斯科"]],["5A-0012-02","5A/03/02","2012-09-01","2012-09-01","常规主线","现实主线","路鸣泽暗警重围路明非亮徽宣战",["地球"]],["5A-0012-03","5A/03/02","2012-09-01","2012-09-01","常规主线","现实主线","古刀碎透明剑阵庄园导弹退分部",[]],["5A-0012-04","5A/03/02","2012-09-01","2012-09-01","常规主线","现实主线","饺子宴布宁揭核爆零豪饮掩护",[]],["5A-0012-08","5A/03/02","2012-09-01","2012-09-01","常规主线","现实主线","极夜雪橇避群熊三方潜行宿冰峰",["北极圈"]],["5A-0012-09","5A/03/02","2012-09-01","2012-09-01","常规主线","现实主线","恺撒梦母醒极夜青色极光伴鲸歌",[]],["5A-0013-01","5A/03/02","2012-09-01","2012-09-01","常规主线","现实主线","极寒冻灭追踪队裸潜鳕群避巨鲸",[]],["5A-0013-02","5A/03/02","2012-09-01","2012-09-01","常规主线","现实主线","麻衣屠熊救冰缝烤肉析双生迷局",[]],["5A-0013-03","5A/03/02","2012-09-01","2012-09-01","常规主线","现实主线","阿巴斯拒麻植心锁忍痛劝雪受术",["图书馆"]],["5A-0012-05","5A/03/03","2012-09-02","2012-09-02","常规主线","现实主线","假坐标试出贪心坦克黎明破宫墙",[]],["5A-0012-06","5A/03/03","2012-09-02","2012-09-02","常规主线","现实主线","布宁轰战车同逃乘防弹专列东行",["西伯利亚","莫斯科"]],["5A-0012-07","5A/03/03","2012-09-02","2012-09-02","常规主线","现实主线","专列暗调间谍星秘党遣强援入俄",["卡塞尔学院","英灵殿","西伯利亚"]],["5A-0013-04","5A/03/03","2012-09-02","2012-09-02","常规主线","现实主线","雪屋金属锥听冰海赌父母立毒誓",[]],["5A-0013-05","5A/03/03","2012-09-02","2012-09-02","常规主线","现实主线","庞贝闯殿撕理想亮潜艇逼宫夺权",["卡塞尔学院","英灵殿"]],["5A-0013-06","5A/03/03","2012-09-02","2012-09-02","常规主线","现实主线","贝奥武夫投决胜票庞贝任独裁官",["卡塞尔学院","英灵殿"]],["5A-0013-07","5A/03/03","2012-09-02","2012-09-02","常规主线","现实主线","孤船弃尸冰脊探站惊见鱼叉屠蛇",[]],["5A-0013-08","5A/03/03","2012-09-02","2012-09-02","常规主线","现实主线","剖蛇腹获拉尔夫记揭盗心双雇主",[]],["5A-0013-09","5A/03/04","2012-09-02","2012-09-02","常规主线","现实主线","省油挤宿思父道镰鼬惊觉百蛇归",[]],["5A-0014-01","5A/03/04","2012-09-02","2012-09-02","常规主线","现实主线","塞门屏息避蛇群鲸王率众碎冰架",[]],["5A-0014-02","5A/03/04","2012-09-02","2012-09-02","常规主线","现实主线","蛇粪抠出古电台铝骨作阵赌长波",[]],["5A-0014-03","5A/03/04","2012-09-02","2012-09-02","常规主线","现实主线","沉海共吸单气瓶鹦鹉螺号救落汤",[]],["5A-0014-04","5A/03/04","2012-09-02","2012-09-02","常规主线","现实主线","弃射重雷避巨鲸爆干扰雷入静默",[]],["5A-0014-05","5A/03/04","2012-09-02","2012-09-02","常规主线","现实主线","千米擦泥剥九蛇女舰长重伤托孤",[]],["5A-0014-06","5A/03/04","2012-09-02","2012-09-02","常规主线","现实主线","开声呐召鲸解围白抹香鲸叼九蛇",[]],["5A-0014-07","5A/03/04","2012-09-02","2012-09-02","常规主线","现实主线","幼蛇堵鼻逆战局恺撒射雷留鲸命",[]],["5A-0014-08","5A/03/04","2012-09-02","2012-09-02","常规主线","现实主线","甲板听歌送白鲸黑手潜雷轰鲸群",[]],["5A-0014-09","5A/03/05","2012-09-07","2012-09-07","常规主线","现实主线","慢车六日近圣湖零设三言断头宴",["西伯利亚"]],["5A-0015-01","5A/03/05","2012-09-07","2012-09-07","常规主线","现实主线","专列挂权贵作盾兰斯洛特令炸轨",["西伯利亚"]],["5A-0015-02","5A/03/05","2012-09-07","2012-09-07","常规主线","现实主线","纱裙少尉闯厢策反赤足踏雪避查",[]],["5A-0015-04","5A/03/05","2012-09-08","2012-09-08","常规主线","现实主线","高原晨宴述亡命风雪荒轨现红灯",[]],["5A-0015-05","5A/03/05","2012-09-08","2012-09-08","常规主线","现实主线","巨机吊厢换喷气兰斯洛特斩铁甲",[]],["5A-0015-06","5A/03/05","2012-09-08","2012-09-08","常规主线","现实主线","入零二三聚变城布宁揭三大神座",["西伯利亚","023号城"]],["5A-0015-08","5A/03/05","2012-09-08","2012-09-08","常规主线","现实主线","深洞展残龙追往事零揭大将死因",["023号城"]],["5A-0015-09","5A/03/06","2012-09-08","2012-09-08","常规主线","现实主线","闪光激残龙吐暴雪零哼歌护暗探",[]],["5A-0015-10","5A/03/06","2012-09-08","2012-09-08","常规主线","现实主线","衣柜飘香亮少尉夜宿老楼思旧家",["023号城"]],["5A-0016-01","5A/03/06","2012-09-08","2012-09-08","常规主线","现实主线","冰城雪夜托师兄桥头惊闻父女情",["023号城"]],["5A-0016-02","5A/03/06","2012-09-08","2012-09-08","常规主线","现实主线","布宁托女让神座零挖坑罕展欢颜",[]],["5A-0016-03","5A/03/06","2012-09-08","2012-09-08","常规主线","现实主线","少尉吞药揭渐冻床底师兄释前嫌",[]],["5A-0016-04","5A/03/06","2012-09-08","2012-09-08","常规主线","现实主线","零辨群客藏龙血兰斯洛特接杀令",["023号城"]],["5A-0016-05","5A/04/01","2012-09-09","2012-09-09","常规主线","现实主线","吞密接卡逢血案卸枪拦女抱亡人",[]],["5A-0016-06","5A/04/01","2012-09-09","2012-09-09","常规主线","现实主线","密电拒私令焚骨冰河夜火葬故人",[]],["5A-0016-07","5A/04/01","2012-09-10","2012-09-10","常规主线","现实主线","梦闻魔言赴盛宴布宁倾囊托买命",["023号城"]],["5A-0016-08","5A/04/01","2012-09-10","2012-09-10","常规主线","现实主线","致幻养蛊筛赢家少尉吻颊赠赢卡",[]],["5A-0016-09","5A/04/01","2012-09-10","2012-09-10","常规主线","现实主线","地堡验资呈六箱瓦洛佳亮剑竞金丹",[]],["5A-0017-01","5A/04/01","2012-09-10","2012-09-10","常规主线","现实主线","零做局诱托接盘高利贷套死双雄",[]],["5A-0017-02","5A/04/01","2012-09-10","2012-09-10","常规主线","现实主线","密室三尸碎水蛭路明非豪掷四亿",[]],["5A-0017-03","5A/04/01","2012-09-10","2012-09-10","常规主线","现实主线","卖身为奴揭冷棺排金三十夺五箱",[]],["5A-0017-04","5A/04/01","2012-09-10","2012-09-10","常规主线","现实主线","慈母饮弹血铺毯零逼凶卡绘地狱",[]],["5A-0017-05","5A/04/01","2012-09-10","2012-09-10","常规主线","现实主线","红裙刺凶同喋血布宁揭老辈还童",[]],["5A-0017-06","5A/04/01","2012-09-10","2012-09-10","常规主线","现实主线","强磁重启乱神智二战老兵夺枪战",[]],["5A-0017-07","5A/04/02","2012-09-10","2012-09-10","常规主线","现实主线","烟雾破阵换戎装暗道突现龙血犬",[]],["5A-0017-08","5A/04/02","2012-09-10","2012-09-10","常规主线","现实主线","双刀刺肛焚恶犬酸雾断后退深洞",[]],["5A-0017-09","5A/04/02","2012-09-10","2012-09-10","常规主线","现实主线","深洞闻龙苏恩曦惊睹蜕皮摘心魔",[]],["5A-0018-01","5A/04/02","2012-09-10","2012-09-10","常规主线","现实主线","天演断电设暗伏追忆澳门遇魔缘",[]],["5A-0018-04","5A/04/02","2012-09-10","2012-09-10","常规主线","现实主线","吐酒空裙诱恶鬼桌腿暴打逼秘情",[]],["5A-0018-05","5A/04/02","2012-09-10","2012-09-10","常规主线","现实主线","褪壳饲犬收微图断臂刺破处决窗",[]],["5A-0018-07","5A/04/02","2012-09-10","2012-09-10","常规主线","现实主线","闻秘惊觉中子祸破密潜入苔藓洞",[]],["5A-0018-08","5A/04/02","2012-09-10","2012-09-10","常规主线","现实主线","核藤教堂奏风琴真布宁擒杀旧敌",[]],["5A-0018-09","5A/04/02","2012-09-10","2012-09-10","常规主线","现实主线","克隆新犬替旧主直指布宁知幕后",[]],["5A-0019-01","5A/04/03","2012-09-10","2012-09-10","常规主线","现实主线","离间旧宾亮红点布宁控场欲同焚",[]],["5A-0019-03","5A/04/03","2012-09-10","2012-09-10","常规主线","现实主线","幼童护主揭傀局诛心真相激狂怒",["023号城"]],["5A-0019-04","5A/04/03","2012-09-10","2012-09-10","常规主线","现实主线","君焰托日许救女老傀托孤启杀阵",[]],["5A-0019-05","5A/04/03","2012-09-10","2012-09-10","常规主线","现实主线","弹雨洗桥葬双世破胸蜕壳现冥照",[]],["5A-0019-06","5A/04/03","2012-09-10","2012-09-10","常规主线","现实主线","超进化女战双杰唱曲卸防遭穿心",[]],["5A-0019-07","5A/04/03","2012-09-10","2012-09-10","常规主线","现实主线","掏钻留命碎旧忆尸坛吐丝结血茧",[]],["5A-0019-08","5A/04/03","2012-09-10","2012-09-10","常规主线","现实主线","锁父追敌中调虎楚子航舍身劈茧",[]],["5A-0019-09","5A/04/03","2012-09-10","2012-09-10","常规主线","现实主线","琥珀胶封泄圣讯血茧重涌塑双雕",[]],["5A-0019-10","5A/04/03","2012-09-10","2012-09-10","常规主线","现实主线","龙蛛破茧辩孤命天降黑衣拜圣王",[]],["5A-0020-01","5A/04/04","2012-09-10","2012-09-10","常规主线","现实主线","蛇尾绞父泄旧恨婚钻止杀吐自白",[]],["5A-0020-02","5A/04/04","2012-09-10","2012-09-10","常规主线","现实主线","暗面演说诱王权花童迎圣求赐血",[]],["5A-0020-03","5A/04/04","2012-09-10","2012-09-10","常规主线","现实主线","割舌饮浆坠槽底黄金圣浆孵眷族",[]],["5A-0020-04","5A/04/04","2012-09-10","2012-09-10","常规主线","现实主线","狂笑诱敌赌绝杀布宁割喉献子航",[]],["5A-0020-05","5A/04/04","2012-09-10","2012-09-10","常规主线","现实主线","巨蛇焚海斥僭越噬童续命阻冲锋",[]],["5A-0020-06","5A/04/04","2012-09-10","2012-09-10","常规主线","现实主线","老父贯心获圣浆真布宁食女成魔",[]],["5A-0020-07","5A/04/04","2012-09-10","2012-09-10","常规主线","现实主线","破口痛骂赌魔现借尸断首燃父怒",[]],["5A-0020-08","5A/04/04","2012-09-10","2012-09-10","常规主线","现实主线","钟摆撞绳脱悬吊奥金涅茨潜堆芯",[]],["5A-0020-09","5A/04/04","2012-09-10","2012-09-10","常规主线","现实主线","零抚盲龙吐极寒老父入火殉爱女",[]],["5A-0021-01","5A/04/04","2012-09-10","2012-09-10","常规主线","现实主线","诵诗碎壳救子航堆芯夺权劝友逃",[]],["5A-0021-02","5A/04/04","2012-09-10","2012-09-10","常规主线","现实主线","快中子穿躯爆堆冰火碎网葬狂魔",[]],["5A-0021-03","5A/04/05","2012-09-11","2012-09-11","常规主线","现实主线","飞船破浪逃沉城雪原行舟忆夏女",["023号城"]],["5A-0021-04","5A/04/05","2012-09-11","2012-09-11","常规主线","现实主线","荒原油站围炉宴双仆坦白暗面王",["西伯利亚","巴黎"]],["5A-0021-05","5A/04/05","2012-09-11","2012-09-11","常规主线","现实主线","路明非首吐魔契楚子航醉话同桌",[]],["5A-0021-06","5A/04/05","2012-09-12","2012-09-12","常规主线","现实主线","雪夜点烟劝自救追兵改约夺魔盒",[]],["5A-0021-07","5A/04/05","2012-09-14","2012-09-14","常规主线","现实主线","断油寻站失同伴风雪濒死见鹿车",[]],["5A-0021-08","5A/04/05","2012-09-14","2012-09-14","常规主线","尼伯龙根幻境","鹿车入梦归旧宅父母笑谈虚构症",[]],["5A-0021-09","5A/04/05","2012-09-14","2012-09-14","常规主线","尼伯龙根幻境","夜查病档闻墨瞳大厦偶遇陌生兄",[]],["5A-0022-01","5A/04/06","2012-09-15","2012-09-15","常规主线","尼伯龙根幻境","偷卡宴请陈墨瞳窃机群发假求婚",["美国"]],["5A-0022-02","5A/04/06","2012-09-15","2012-09-15","常规主线","尼伯龙根幻境","笑看同窗嫌恶鬼顶血遍抱祝幸福",[]],["5A-0022-03","5A/04/06","2012-09-15","2012-09-15","常规主线","尼伯龙根幻境","碎瓶如雨哭慈母梦醒病房腿坏死",[]],["5A-0022-04","5A/04/06","2012-09-16","2012-09-16","常规主线","尼伯龙根幻境","父子对饮揭暗君驼鹿巡游避风港",[]],["5A-0022-05","5A/04/06","2012-09-16","2012-09-16","常规主线","尼伯龙根幻境","深探地宫五层垒夜食珍珠认亲生",[]],["5A-0022-06","5A/04/06","2012-09-16","2012-09-16","常规主线","尼伯龙根幻境","夜话黑港见敲窗外界三日返孤翁",[]],["5A-0022-07","5A/04/07","2012-09-17","2012-09-17","常规主线","尼伯龙根幻境","测谎坦白屠龙绩杜登断定寄生魔",[]],["5A-0022-08","5A/04/07","2012-09-17","2012-09-17","常规主线","尼伯龙根幻境","述魔容貌惊长老食堂思魔呕血晕",[]],["5A-0022-09","5A/04/07","2012-09-17","2012-09-17","常规主线","尼伯龙根幻境","脏器早衰元气尽水银池升钉枪魔",[]],["5A-0023-02","5A/04/07","2012-09-17","2012-09-17","常规主线","尼伯龙根幻境","灯下闻秘悲共生雪窗惊现赤足女",[]],["5A-0023-03","5A/04/07","2012-09-19","2012-09-19","常规主线","现实主线","盲驾借印冲风眼天台授计梦斩魔",[]],["5A-0023-04","5A/04/08","2012-09-21","2012-09-21","常规主线","尼伯龙根幻境","慈母蹲雪认亲儿夜装贤石扇子逃",[]],["5A-0023-05","5A/04/08","2012-09-21","2012-09-21","常规主线","尼伯龙根幻境","黑网断电毙暗哨S级辣妈驾车逃",[]],["5A-0023-06","5A/04/08","2012-09-21","2012-09-21","常规主线","尼伯龙根幻境","冰湖弃车狙恶犬路麟城识破疑兵",[]],["5A-0023-07","5A/04/08","2012-09-21","2012-09-21","常规主线","尼伯龙根幻境","隔界闻船听狼啸正妻威名斥小三",[]],["5A-0023-08","5A/04/08","2012-09-21","2012-09-21","常规主线","尼伯龙根幻境","驱犬作饵扎腰针毒刺吐血送儿行",[]],["5A-0023-09","5A/04/08","2012-09-21","2012-09-21","常规主线","尼伯龙根幻境","严诫莫近陈墨瞳龙息火翼阻追兵",[]],["5A-0023-11","5A/04/08","2012-09-21","2012-09-21","常规主线","尼伯龙根幻境","妒女偷枪穿母胸折返目裂醒魔威",[]],["5A-0023-12","5A/04/08","2012-09-22","2012-09-22","常规主线","尼伯龙根幻境","一言血雪屠追骑全球登报召群雄",[]],["5A-0024-01","5A/04/09","2012-09-22","2012-09-22","常规主线","尼伯龙根幻境","父子决裂辩苍生一语诛心揭母伤",[]],["5A-0024-02","5A/04/09","2012-09-22","2012-09-22","常规主线","尼伯龙根幻境","白衣蛊惑思让躯孤父泣照接密电",[]],["5A-0024-03","5A/04/09","2012-09-23","2012-09-23","常规主线","尼伯龙根幻境","剥橙喂母斥鸡笼圣所诀魔惊空降",[]],["5A-0024-04","5A/04/09","2012-09-23","2012-09-23","常规主线","现实主线","元老挥军围北境唤醒钥匙揭末日",["卡塞尔学院","英灵殿","西伯利亚","北极圈"]],["5A-0024-05","5A/04/09","2012-09-23","2012-09-23","常规主线","现实主线","汉高闯院亮银弹点破昂热假死局",["卡塞尔学院","英灵殿"]],["4B-0002-06","4B/01/01","1943-12-15","1943-12-15","分支前史","历史往事","高更亲王号门前激战唯一生还",["北极圈"]],["4B-0012-07","4B/01/01","1999-05-15","1999-05-15","分支前史","历史往事","英伦小学陈墨瞳挥棒破猪膀胱霸凌",["英国"]],["4B-0013-06","4B/01/01","2003-10-15","2003-10-15","分支前史","历史往事","楚天骄地下织红线六年暗摄妻儿",["古巴","寰亚集团"]],["4B-0003-10","4B/01/01","2011-06-26","2011-06-26","分支前史","历史往事","昂热曝龙王污染请召回楚子航",["卡塞尔学院","北京","北京西郊地铁修理厂"]],["4B-0006-04","4B/01/01","2011-09-05","2011-09-05","分支前史","历史往事","恺撒联谊会传位路明非掌学生会",["卡塞尔学院"]],["4B-0001-05","4B/01/01","2011-09-24","2011-09-24","分支前史","历史往事","诺顿馆暴雨夜立佩计划誓约",["卡塞尔学院","诺顿馆"]],["4B-0007-04","4B/01/01","2011-11-11","2011-11-11","分支前史","历史往事","诺诺婚前赴马耳他岛修道",["美国","罗马"]],["4B-0001-01","4B/02/01","2011-12-24","2011-12-24","常规主线","现实主线","楚子航制伏白狼潜入顶层舱",["北极圈"]],["4B-0001-02","4B/02/01","2011-12-24","2011-12-24","常规主线","现实主线","暗室擒圣女问询赫尔佐格",[]],["4B-0001-03","4B/02/01","2011-12-24","2011-12-24","常规主线","现实主线","禁闭室揭底船长达成暗盟",[]],["4B-0001-04","4B/02/01","2011-12-24","2011-12-24","常规主线","现实主线","回舱听挚友留言连线报军情",[]],["4B-0001-06","4B/02/01","2011-12-24","2011-12-24","常规主线","现实主线","楚子航独饮忆夏弥",[]],["4B-0001-07","4B/02/01","2011-12-24","2011-12-24","常规主线","现实主线","萨沙潜底舱查获水银血管",[]],["4B-0001-08","4B/02/02","2011-12-25","2011-12-25","常规主线","现实主线","楚子航君焰破影杀探出黄昏教条",[]],["4B-0001-09","4B/02/02","2011-12-25","2011-12-25","常规主线","现实主线","楚子航呕血抑龙化查敏感词",[]],["4B-0001-10","4B/02/02","2011-12-25","2011-12-25","常规主线","现实主线","冰海露天嘉年华粉兔邀同行",[]],["4B-0002-01","4B/02/02","2011-12-25","2011-12-25","常规主线","现实主线","停机坪圣女求逃亡谈神国门",["北极圈"]],["4B-0002-02","4B/02/02","2011-12-25","2011-12-25","常规主线","现实主线","楚子航停职前为圣女申庇护",["卡塞尔学院"]],["4B-0002-03","4B/02/02","2011-12-25","2011-12-25","常规主线","现实主线","圣女受验条码夺鞭自惩",["地球"]],["4B-0002-04","4B/02/02","2011-12-25","2011-12-25","常规主线","现实主线","查女客命案识破船底古龙胎",[]],["4B-0002-05","4B/02/02","2011-12-25","2011-12-25","常规主线","现实主线","楚子航复原圣女爆头不死录像",[]],["4B-0002-07","4B/02/02","2011-12-25","2011-12-25","常规主线","现实主线","俄军机夜降送秘货",[]],["4B-0002-08","4B/02/02","2011-12-25","2011-12-25","常规主线","现实主线","麦卡伦携八棺巡水密舱斩龙爪",[]],["4B-0002-09","4B/02/03","2011-12-25","2011-12-25","常规主线","现实主线","麦卡伦揭卡戎老底索圣女钥匙",[]],["4B-0002-10","4B/02/03","2011-12-25","2011-12-25","常规主线","现实主线","鸟喙客鬼魅入室赐夏裙设梦局",[]],["4B-0003-01","4B/02/03","2011-12-26","2011-12-26","常规主线","现实主线","失联十二小时惊动学院查赤潮",["美国","伊利诺伊州","卡塞尔学院","图书馆"]],["4B-0003-02","4B/02/03","2011-12-26","2011-12-26","常规主线","现实主线","玛丽冰原集市粉兔坠船落空",["北极圈"]],["4B-0003-03","4B/02/03","2011-12-26","2011-12-26","常规主线","现实主线","昂热访汉高论四维时间收束器",["芝加哥"]],["4B-0003-04","4B/02/03","2011-12-26","2011-12-26","常规主线","现实主线","双雄合璧击落无人机惊闻大刺杀",["芝加哥"]],["4B-0003-05","4B/02/03","2011-12-26","2011-12-26","常规主线","现实主线","麦卡伦冰原诛心楚子航饮血昏迷",[]],["4B-0003-06","4B/02/03","2011-12-26","2011-12-26","常规主线","现实主线","圣女病榻坦白克隆神血真相",[]],["4B-0003-07","4B/02/03","2011-12-26","2011-12-26","常规主线","现实主线","楚子航深潜引怪出冰斩喷火蛇",[]],["4B-0003-08","4B/02/03","2011-12-26","2011-12-26","常规主线","现实主线","被劫天谴轰城逼昂热押注北极",["芝加哥","卡塞尔学院","冰窖"]],["4B-0003-09","4B/02/04","2011-12-26","2011-12-26","常规主线","现实主线","客机云端强投路明非出征",["罗马"]],["4B-0003-11","4B/02/04","2011-12-26","2011-12-26","常规主线","现实主线","恺撒观校董会秘像启程赴北极",["罗马"]],["4B-0004-01","4B/02/04","2011-12-26","2011-12-26","常规主线","现实主线","楚子航三度暴血觉醒风暴角屠蛇",[]],["4B-0004-02","4B/02/04","2011-12-26","2011-12-26","常规主线","现实主线","楚子航勘破海底黑王",[]],["4B-0004-03","4B/02/04","2011-12-27","2011-12-27","常规主线","现实主线","楚子航留字条独返魔船",[]],["4B-0004-04","4B/02/04","2011-12-27","2011-12-27","常规主线","现实主线","楚子航四度暴血遭耶梦加得夺舍",[]],["4B-0004-05","4B/02/04","2011-12-27","2011-12-27","常规主线","现实主线","娑婆世界笼罩巨舰撞冰赴血海",[]],["4B-0004-06","4B/02/05","2011-12-27","2011-12-27","常规主线","现实主线","瑞吉蕾芙唤骨爪诛双姝释老圣女",[]],["4B-0004-07","4B/02/05","2011-12-27","2011-12-27","常规主线","现实主线","楚子航困球场幻境叫破龙王",["仕兰中学"]],["4B-0004-08","4B/02/05","2011-12-27","2011-12-27","常规主线","现实主线","麦卡伦抛八棺钓蛟",[]],["4B-0004-09","4B/02/05","2011-12-27","2011-12-27","常规主线","现实主线","瑞吉蕾芙血战甲板揭黑王女嗣身",[]],["4B-0005-01","4B/02/05","2011-12-27","2011-12-27","常规主线","现实主线","地铁对决后耶梦加得觉醒龙躯",["仕兰中学","北京","北京地铁"]],["4B-0005-02","4B/02/05","2011-12-27","2011-12-27","常规主线","现实主线","耶梦加得暴起弑兄遭时间拨回",[]],["4B-0005-03","4B/02/06","2011-12-27","2011-12-27","常规主线","现实主线","老圣女燃命强推核燃料",[]],["4B-0005-04","4B/02/06","2011-12-27","2011-12-27","常规主线","现实主线","血盟反噬败帝女坠入深海蛟腹",[]],["4B-0005-05","4B/02/06","2011-12-27","2011-12-27","常规主线","现实主线","秋日小屋一吻托管亚成体龙躯",[]],["4B-0005-06","4B/02/06","2011-12-27","2011-12-27","常规主线","现实主线","天空之王倾四大权能轰杀黑王胎",[]],["4B-0005-07","4B/02/06","2011-12-27","2011-12-27","常规主线","现实主线","龙躯楚子航拔双骨刀决战奥丁",[]],["4B-0005-08","4B/02/06","2011-12-27","2011-12-27","常规主线","现实主线","路明非迎灭世海啸饮香槟重启",[]],["4B-0005-09","4B/03/01","2012-02-25","2012-02-25","常规主线","现实主线","航班惊醒空降里约挂树赴旧宫",[]],["4B-0005-10","4B/03/01","2012-02-25","2012-02-25","常规主线","现实主线","零号病人李嘉图夜宴敲打毒王",[]],["4B-0006-01","4B/03/01","2012-02-25","2012-02-25","常规主线","现实主线","公猪尼奥化身青铜巨猿炸旧宫",[]],["4B-0006-02","4B/03/01","2012-02-25","2012-02-25","常规主线","现实主线","路明非骑摩托飞顶救新生",[]],["4B-0006-03","4B/03/01","2012-02-25","2012-02-25","常规主线","现实主线","公猪尼奥落败揭医学会自尽",["钟楼"]],["4B-0006-05","4B/03/01","2012-03-03","2012-03-03","常规主线","现实主线","路明非伤愈返校忆主席传位",["伊利诺伊州","CC1000次列车","诺顿馆"]],["4B-0006-06","4B/03/01","2012-03-03","2012-03-03","常规主线","现实主线","预算会梦睹白棺",["卡塞尔学院","诺顿馆","学院教堂"]],["4B-0006-07","4B/03/01","2012-03-03","2012-03-03","常规主线","现实主线","惊觉师兄蒸发路明非怒摔新会长",["诺顿馆","意大利"]],["4B-0006-08","4B/03/01","2012-03-03","2012-03-03","常规主线","现实主线","路明非拒洗脑释放君王威压",["卡塞尔学院","英灵殿","钟楼"]],["4B-0006-09","4B/03/02","2012-03-04","2012-03-04","常规主线","现实主线","普罗米修斯刑架苏醒迎黑衣来客",["卡塞尔学院"]],["4B-0007-08","4B/03/02","2012-03-04","2012-03-04","常规主线","历史往事","昂热禁闭室烹茶赠址放飞路明非",["卡塞尔学院"]],["4B-0007-01","4B/03/02","2012-03-10","2012-03-10","常规主线","现实主线","昂热游船会四元老提两会合并",["芝加哥"]],["4B-0007-02","4B/03/02","2012-03-10","2012-03-10","常规主线","现实主线","昂热隧道遇刺留诏",["芝加哥","芝加哥国际机场"]],["4B-0007-03","4B/03/02","2012-03-10","2012-03-10","常规主线","现实主线","芬格尔哈瓦那瞒账假意卖友",["古巴"]],["4B-0007-05","4B/03/02","2012-03-11","2012-03-11","常规主线","现实主线","诺诺跳崖潜海电询路明非变故",[]],["4B-0007-06","4B/03/02","2012-03-11","2012-03-11","常规主线","现实主线","浴缸暗战湿纱缠住师姐弟",[]],["4B-0007-07","4B/03/02","2012-03-11","2012-03-11","常规主线","现实主线","酒窖侧写初二操场惊撞尸衣魔",["仕兰中学"]],["4B-0007-09","4B/03/02","2012-03-11","2012-03-11","常规主线","现实主线","芬格尔砸晕诺诺劫走",[]],["4B-0008-01","4B/03/03","2012-03-12","2012-03-12","常规主线","现实主线","恺撒米兰祭亡母获知新娘离岛",["意大利"]],["4B-0008-02","4B/03/03","2012-03-12","2012-03-12","常规主线","现实主线","群青殿长老苏醒赐权卡予恺撒",["罗马"]],["4B-0008-03","4B/03/03","2012-03-12","2012-03-12","常规主线","现实主线","全息铁证坐实弑师盗骨",["卡塞尔学院","英灵殿"]],["4B-0008-04","4B/03/03","2012-03-12","2012-03-12","常规主线","现实主线","罗马金库尊神夺骨弗罗斯特殉难",["卡塞尔学院","英灵殿","罗马"]],["4B-0008-05","4B/03/03","2012-03-12","2012-03-12","常规主线","现实主线","格杀令表决平局恺撒突断网",["卡塞尔学院","英灵殿","罗马"]],["4B-0008-06","4B/03/03","2012-03-12","2012-03-12","常规主线","现实主线","帕西断网进言劝恺撒压低通缉令",["东京","罗马"]],["4B-0008-07","4B/03/04","2012-03-14","2012-03-14","常规主线","现实主线","华东高速激将留住准新娘",["上海"]],["4B-0008-08","4B/03/04","2012-03-14","2012-03-14","常规主线","现实主线","仕兰惊变浮夸城楼",["仕兰中学"]],["4B-0009-01","4B/03/04","2012-03-14","2012-03-14","常规主线","现实主线","校庆查红榜惊觉顶替师兄成一哥",["仕兰中学"]],["4B-0009-02","4B/03/04","2012-03-14","2012-03-14","常规主线","现实主线","校庆露台掷讲稿",["图书馆","仕兰中学"]],["4B-0009-03","4B/03/04","2012-03-14","2012-03-14","常规主线","现实主线","谢师宴叔叔醉认诺诺刺痛路明非",["丽晶酒店"]],["4B-0009-04","4B/03/04","2012-03-14","2012-03-14","常规主线","现实主线","天台斗牛推落魔鬼拒退休方案",["丽晶酒店"]],["4B-0009-05","4B/03/04","2012-03-14","2012-03-14","常规主线","现实主线","夜出老宅路口遇诺诺",[]],["4B-0009-06","4B/03/04","2012-03-14","2012-03-14","常规主线","现实主线","荒宅拼碎纸夜潜圣心院",[]],["4B-0009-07","4B/03/04","2012-03-14","2012-03-14","常规主线","现实主线","雨夜医院台阶诺诺许下寻人诺",[]],["4B-0009-08","4B/04/01","2012-03-15","2012-03-15","世界γ线_初入","世界γ线","弃退路闯零号高速",[]],["4B-0010-01","4B/04/01","2012-03-15","2012-03-15","世界γ线_初入","世界γ线","高架残车拔村雨直面奥丁",[]],["4B-0010-02","4B/04/01","2012-03-15","2012-03-15","世界γ线_初入","世界γ线","血印加持三言灵逼奥丁狂猎单挑",[]],["4B-0010-03","4B/04/01","2012-03-15","2012-03-15","世界γ线_初入","世界γ线","诺诺飞身撞开师弟替挡神矛",[]],["4B-0010-04","4B/04/01","2012-03-15","2012-03-15","世界γ线_初入","世界γ线","声控迈巴赫炸车冲入奥丁死城",[]],["4B-0010-05","4B/04/01","2012-03-15","2012-03-15","世界γ线_初入","世界γ线","坠彭罗斯死环获魔鬼回档",[]],["4B-0010-06","4B/04/02","2012-03-16","2012-03-16","世界γ线_初入","世界γ线","路鸣泽封口跨线死劫",["叔叔家"]],["4B-0010-07","4B/04/02","2012-03-16","2012-03-16","世界γ线_初入","世界γ线","路鸣泽天台揭秘三世界线死劫",[]],["4B-0010-08","4B/04/02","2012-03-16","2012-03-16","世界γ线_初入","世界γ线","七星塘夜酌揭十五岁鹿芒陨落谜",[]],["4B-0011-01","4B/04/02","2012-03-16","2012-03-16","世界γ线_初入","世界γ线","七星塘沙堤论鲁伯特之泪",[]],["4B-0011-02","4B/04/02","2012-03-16","2012-03-16","世界γ线_初入","世界γ线","路鸣泽沙堤造铁骑阻击跨海神国",[]],["4B-0011-03","4B/04/02","2012-03-16","2012-03-16","世界γ线_初入","世界γ线","躲玻璃书馆痛睹魔鬼戟战沉海",["图书馆"]],["4B-0011-04","4B/04/02","2012-03-16","2012-03-16","世界γ线_初入","世界γ线","路鸣泽染血砸巨镜",["图书馆"]],["4B-0011-05","4B/04/02","2012-03-16","2012-03-16","世界γ线_初入","世界γ线","普罗米修斯阁楼恺撒携酒问真相",["卡塞尔学院","学院教堂"]],["4B-0011-06","4B/04/03","2012-03-17","2012-03-17","世界γ线_初入","世界γ线","查出双半脑独立穿拘束衣留院",["市立第三医院"]],["4B-0011-07","4B/04/03","2012-03-17","2012-03-17","世界γ线_初入","世界γ线","魔鬼探病房论死神助入梦破局",["市立第三医院"]],["4B-0011-08","4B/04/03","2012-03-17","2012-03-17","世界γ线_初入","世界γ线","芬格尔激诺诺冒雨追查",["叔叔家"]],["4B-0011-09","4B/04/03","2012-03-22","2012-03-22","世界γ线_初入","世界γ线","诺诺持铂金名片访废厂查楚天骄",["寰亚集团"]],["4B-0012-01","4B/04/03","2012-03-22","2012-03-22","世界γ线_初入","世界γ线","诺诺侧写坠水刑梦遇地陷脱险",["寰亚集团","楚天骄宿舍"]],["4B-0012-05","4B/04/03","2012-03-23","2012-03-23","世界γ线_初入","世界γ线","新闻重播惊见奥丁斩机封城",["市立第三医院"]],["4B-0012-06","4B/04/04","2012-04-01","2012-04-01","世界γ线_初入","世界γ线","邵一峰携酒探底恺撒",["市立第三医院"]],["4B-0012-08","4B/04/04","2012-04-01","2012-04-01","世界γ线_初入","世界γ线","邵公子曲解傻猴",["市立第三医院"]],["4B-0012-09","4B/04/04","2012-04-01","2012-04-01","世界γ线_初入","世界γ线","闻傻猴表白诺诺逃入火锅店自责",["狐狸酒吧"]],["4B-0012-10","4B/04/04","2012-04-01","2012-04-01","世界γ线_初入","世界γ线","十七亿清债急调酒德麻衣入局",["市立第三医院","寰亚集团","伦敦","皮卡迪利广场"]],["4B-0012-11","4B/04/04","2012-04-02","2012-04-02","世界γ线_初入","世界γ线","三姝闹院摆校服宴",["市立第三医院","狐狸酒吧"]],["4B-0012-12","4B/04/04","2012-04-02","2012-04-02","世界γ线_初入","世界γ线","押名表骑三轮上高架夜闯寰亚厂",["狐狸酒吧","寰亚集团"]],["4B-0013-01","4B/04/04","2012-04-02","2012-04-02","世界γ线_初入","世界γ线","密室取军火别楚天骄全息残影",["寰亚集团","楚天骄密室"]],["4B-0013-02","4B/04/04","2012-04-02","2012-04-02","世界γ线_初入","世界γ线","诺诺夜店暗窥误会师弟心冷",["叔叔家","狐狸酒吧"]],["4B-0013-03","4B/04/04","2012-04-02","2012-04-02","世界γ线_初入","世界γ线","电话亭两秒掐线逼恺撒拔枪驰援",["中国","罗马"]],["4B-0013-04","4B/04/04","2012-04-02","2012-04-02","世界γ线_初入","世界γ线","阿巴斯借证赴华助友",["卡塞尔学院","安珀馆","狮心会馆"]],["4B-0013-05","4B/04/04","2012-04-02","2012-04-02","世界γ线_初入","世界γ线","凉亭雨别苏晓樯返院求睡针",["市立第三医院"]],["4B-0011-10","4B/04/05","2012-03-15","2012-03-15","读档循环_1","读档循环","γ之春首败回病房装疯骗睡针",["市立第三医院","高架桥"]],["4B-0011-11","4B/04/05","2012-03-15","2012-03-15","读档循环_1","读档循环","四十六轮鏖战诉水帘洞羁绊",["高架桥"]],["4B-0012-02","4B/04/05","2012-03-15","2012-03-15","读档循环_1","读档循环","讹来火箭筒破围屡炸膛",["高架桥"]],["4B-0012-03","4B/04/05","2012-03-15","2012-03-15","读档循环_1","读档循环","九十五轮摸暗桩掉钉弃局",["高架桥"]],["4B-0012-04","4B/04/05","2012-03-15","2012-03-15","读档循环_1","读档循环","时钟塔诀别彻悟百轮生死兄弟",[]],["4B-0013-07","4B/04/05","2012-03-15","2012-03-15","读档循环_1","读档循环","百零八轮斩双狼五分钟速通",["高架桥"]],["4B-0013-08","4B/04/05","2012-03-15","2012-03-15","读档循环_1","读档循环","终轮探密室背红线",["寰亚集团","楚天骄密室"]],["4B-0013-09","4B/04/05","2012-03-15","2012-03-15","读档循环_1","读档循环","河畔煎鹅肝认百零八号师姐共战",[]],["4B-0013-10","4B/04/06","2012-04-03","2012-04-03","循环后主线","世界γ线","西装三蹦子单骑破镜闯神国",["图书馆","市立第三医院"]],["4B-0013-11","4B/04/06","2012-04-03","2012-04-03","循环后主线","世界γ线","引爆百升汽油独屠英灵潮",["高架桥"]],["4B-0014-01","4B/04/06","2012-04-03","2012-04-03","循环后主线","世界γ线","芬格尔驾比亚迪撞飞骨刃救场",["市立第三医院","高架桥","伦敦"]],["4B-0014-02","4B/04/06","2012-04-03","2012-04-03","循环后主线","世界γ线","芬格尔与路明非驾装甲车冲奥丁",["高架桥"]],["4B-0014-03","4B/04/06","2012-04-03","2012-04-03","循环后主线","世界γ线","村雨破壁斩死侍替身",["高架桥"]],["4B-0014-04","4B/04/06","2012-04-03","2012-04-03","循环后主线","世界γ线","黑雪锁医院诺诺拔枪护苏小妍",[]],["4B-0014-05","4B/04/07","2012-04-03","2012-04-03","循环后主线","世界γ线","藏苏小妍入铅室诱奥丁",[]],["4B-0014-06","4B/04/07","2012-04-03","2012-04-03","循环后主线","世界γ线","魔鬼耗尽概念硬挡必死矛",["高架桥"]],["4B-0014-07","4B/04/07","2012-04-03","2012-04-03","循环后主线","世界γ线","路明非受矛穿心抹道标",[]],["4B-0014-08","4B/04/07","2012-04-03","2012-04-03","循环后主线","世界γ线","献尽残命黑翼君王终极合体",[]],["4B-0014-09","4B/04/07","2012-04-03","2012-04-03","循环后主线","世界γ线","黑鳞神魔碎马心获诺诺相认",[]],["4B-0014-10","4B/04/07","2012-04-03","2012-04-03","循环后主线","世界γ线","芬格尔挥黑焰村雨断高架",["高架桥"]]],"land":"M1200,353.9 1198.5,355.5 1198.6,355.8 1199.8,355.1 1199.8,355.8 1198.1,356 1197.3,355.7 1196.7,356.3 1195.7,356.6 1195,356 1195.3,355.4 1196,355.4 1198.5,354.2ZM1077.3,339.8 1077,341 1078,342.1 1078.6,344.8 1078.5,345.8 1079.2,347.8 1079.9,348.2 1081.6,347.4 1082.2,348.3 1084.3,349.8 1084.2,351.6 1084.9,353.5 1084.8,354.7 1085.8,356.3 1086.4,356.4 1087.1,358.8 1086.8,360.9 1087.8,361.8 1087.7,362.8 1087.9,363.3 1090.5,364.6 1091.4,364.6 1092.5,365.9 1095.9,367.6 1096.3,368.3 1095.8,368.2 1095.6,368.6 1097.3,370.4 1098.2,371.9 1099,374.8 1099.4,374.6 1099.9,375.2 1100.1,373.9 1101.8,375.2 1102.1,374.6 1102.5,375.3 1102.8,378.2 1103.8,379.3 1106.1,380.4 1107.1,382 1108.2,382.7 1108.8,384 1109.7,384.8 1109.7,385.6 1110.5,386.5 1110.3,387.7 1110.4,390.6 1111.9,394.1 1112.1,395.6 1111.2,397.6 1110.9,399.6 1110.1,401.9 1109.8,404.8 1108.5,406.8 1108.2,408.1 1107.1,408.9 1107.2,409.2 1106,409.7 1104.8,411.7 1104.3,411.9 1104.3,413.1 1103.7,413.4 1104.1,413.4 1102.9,415 1102.7,416.7 1101.9,417.4 1100.7,419.4 1099.9,422.8 1099.8,425.1 1098.3,425.9 1092.9,426.4 1089.5,428.9 1087.4,429.1 1087.8,429.6 1088.2,429.5 1088,430.5 1087.2,429.6 1086.5,429.7 1086,428.9 1084.7,428.5 1085.1,428 1084.9,427.5 1084.3,427.5 1083.2,428.3 1082.4,427.8 1083,427.8 1083.7,427 1083,426.3 1081.3,427.1 1082.2,427.4 1078.5,429.4 1074.9,428 1072.4,427.6 1072,428 1071.4,427.9 1070,426.9 1068,426.3 1065.9,424.2 1065.8,423.5 1066.2,422.2 1065.8,421.2 1063.2,418.6 1063.9,418.4 1064.3,418.7 1064.3,417.9 1061.7,418.8 1060.6,418.7 1061.7,416.7 1061.6,415.9 1060.3,413.9 1059,417.1 1056.3,417.5 1056.7,416.4 1058,416.4 1058.3,413.9 1059.8,411.9 1059.5,410.7 1060,410.3 1059.3,408.6 1059.3,409.4 1058.1,410.6 1057.5,412.1 1054.8,413.4 1053,415.5 1053.2,416.6 1052.6,416.2 1052.2,416.5 1051.1,415.5 1050.4,415.3 1050.7,415 1051.5,415.3 1050.7,413.2 1049.6,412.1 1049.1,410.9 1047.7,410.6 1047,409.2 1047.4,409.1 1047.4,408.5 1045.6,407.4 1044,407.3 1042.5,406.5 1040.7,406.7 1039.1,405.7 1037.1,405 1035.9,405.3 1029.8,405.7 1024.4,407.5 1019.7,407.7 1015.9,409.6 1014.1,410.1 1012.9,412 1011.7,413.1 1010.7,413.3 1009.3,413 1007.2,413.3 1006.9,412.9 1004.7,412.8 999.5,413.2 998.2,414.6 996.3,414.9 993.8,416.6 992.9,416.8 988.4,416.6 986.6,416 985.2,414.8 983.4,414.2 983.3,411.7 984.5,412.1 985.6,410.6 985.4,408.9 985.8,408 985.7,405.6 983.6,401.9 982.9,397.1 980.6,393.6 980.1,391.2 977.3,387.3 977.7,387.5 977.9,386.9 978.6,388.5 979.1,388.7 979.5,388.3 979.5,387.8 978.6,387 978,385.7 978.2,385.3 979,386.1 979.1,387.1 979.5,386.7 980,387.7 980.3,388 980.7,387.6 980.7,386.2 978.1,381.5 978.3,379.6 979.2,378.1 979.3,376.4 978.9,375.5 980.1,372.9 980.4,372.8 980.5,374.9 981.3,374.5 982.4,372.7 984.9,371.6 986.7,370.1 989,368.8 991.4,369.1 994,367.9 995.8,367.5 997,366.7 998.6,366.8 1003.3,365.3 1004.5,364.4 1006.1,361.6 1007.8,360.4 1007.2,358.5 1007.5,357.1 1009.1,356 1009.9,354.8 1011.9,358.4 1012,356.8 1012.8,357.1 1012.9,356.4 1011.6,355 1012.1,354.7 1012,354.1 1012.4,354 1012.9,354.6 1013.5,354.2 1014.3,354.6 1015.9,354.7 1014.7,354.3 1014.7,353.8 1015.3,353.7 1015.5,352.9 1015,353.2 1014.6,352.5 1014.8,351.6 1015.2,351.7 1015.6,350.9 1016.9,351.5 1016.9,351 1016.4,351 1016.1,350.5 1016.8,350 1017.9,350.4 1017.9,350.1 1017.5,349.8 1017.3,349 1018.6,348.3 1018.8,347.5 1019,347.6 1018.9,348.4 1019.4,348.2 1019.6,348.7 1020.1,348.3 1020.4,347 1020.2,346.6 1020.6,346.7 1020.9,347.2 1021.3,346.7 1021.9,347.2 1022.6,346.5 1022.6,346 1023,345.8 1024.9,346.8 1027.3,349.2 1026.9,351.1 1027.2,350.8 1027.5,351 1027.3,350.1 1028.6,349.2 1030.2,349.6 1030.7,350.5 1030.9,349.6 1032.1,350.5 1032.1,349.5 1032.8,349.4 1032,348.8 1032.3,348.5 1031.3,348 1032.4,346.6 1032.8,345.2 1034.2,344.3 1033.8,343.8 1033.9,343.2 1034.4,342.9 1034.7,342.3 1035.4,342.2 1035.4,341.4 1036.2,341.9 1036.2,341.2 1036.7,341.1 1036.7,340.7 1037.6,340.2 1038.1,340.9 1040.2,340.9 1040.8,340.6 1041.4,341 1041.7,340.4 1042.4,340.4 1042.1,340.1 1042.2,338.8 1041.6,338.3 1040.4,338.3 1039.4,337.7 1039.9,337.3 1040.5,337.7 1041.1,337.4 1042.3,338.4 1043.2,338 1044,339 1046.3,339.4 1048.1,340.2 1049.1,339.9 1050.1,340.6 1050.7,340.7 1053.1,339.4 1052.3,340.7 1053.4,340.6 1053.6,341.4 1054.2,341.4 1054.2,340.4 1055.1,339.9 1055.4,340.4 1056.5,341.2 1055.1,342.6 1055.3,343.3 1054.9,344.1 1054.3,343.8 1053.1,344.3 1053.2,346.4 1051.4,349.2 1051.5,349.7 1054,351.3 1054.3,351.9 1055.7,352.3 1055.9,353 1056.7,352.9 1059,354.1 1060.8,355.7 1063.4,356.3 1064.2,357.8 1066.8,359 1068.4,358.7 1069.4,358 1071.4,353.6 1072.1,350.2 1071.7,348.2 1072,347.2 1071.6,346 1072.2,344.2 1072,343.1 1073.1,342.5 1072.3,341.6 1072.3,341.2 1072.9,339.9 1073.2,340.2 1073.9,336.5 1074.9,335.7 1075.4,335.8 1075.2,336.2 1075.9,337.1 1076.2,339.4ZM1194.3,357.9 1195.3,358.8 1195.6,360.3 1193.2,360.9 1191.1,360.3 1190.9,359.5 1191.7,358.5 1192.7,358ZM1147.3,367.5 1148.1,367.6 1150.6,369.2 1152.2,370.9 1156.5,373.6 1156.6,374.4 1155.9,374.6 1154.9,374.2 1149.8,371 1147.9,369.1 1146.8,367.2ZM1025.8,297.2 1026.3,297.2 1026.6,296.5 1027.2,296.1 1027.4,295.3 1029,294.8 1029,296.3 1027.7,297.1 1027.5,297.6 1028.7,298.2 1029.7,299.3 1026.6,298.4 1026.3,299 1026.6,300.8 1028.1,303 1026.8,302.4 1025.6,300.8 1025.7,299 1025.1,298 1025.4,297.2 1024.8,296.2 1025.4,293.9 1026.8,292.7 1026.3,293.9 1026.7,294.3 1026.7,295.6 1025.5,296.6ZM830.6,463.7 832,463.2 832.1,463.7 831.4,463.9 831.8,464.2 834.4,463.5 835.2,464 834.6,464.8 833.9,464.5 832.5,464.8 833.3,465.3 833.9,465 834.4,465.3 833.7,465.7 830.5,465.1 830,465.7 829.4,465.7 829.6,464.8 829.3,464.1 829.6,463.9 829.2,463.6 830,462.2 830.5,462.9 830.2,463.6ZM811.2,31 808.4,30.6 810.4,30.1 813.7,30 814.4,29.4 815.3,29.3 817.2,29.5 818.1,30.2 815.2,30.8ZM793.2,32.9 791.1,32.8 790.6,32 790,31.8 794.9,31.8 797.5,32.2 794.7,32.3ZM515.2,63.6 515.3,64.5 512.6,65.2 511.3,64.8 506.5,65 507.6,64.3 507.6,63.7 507.9,63.6 511.3,63.7 513.9,63.2ZM1132.5,330.9 1133.2,331.4 1134.5,331.4 1135.4,332 1136.1,332.9 1135.5,333.1 1132.7,332.5 1132,331.6 1132.1,331ZM991,271.9 990.7,272.1 991.2,271 997.4,265.1 997.7,263.4 998.5,262.3 998.4,263.5 999,265 997.9,265.6 997.3,266.5 995.9,266.9 994.8,269.1ZM1008.3,261.3 1009.5,261.3 1009.6,261.9 1010.5,261.5 1010.4,262.4 1009.3,263.4 1009.2,263.9 1006.5,265.2 1007,261.2 1006.4,260.5 1006.8,260.3ZM1010.4,269.8 1010,269.8 1009.6,268.9 1008.5,268.4 1008,267.3 1008.2,266.8 1009.5,266.4 1009.4,265 1009.9,263.7 1010.9,263.4 1011.7,263.6 1011.9,264.1 1010.5,267.1 1010.5,268 1011.1,269.1ZM1015.2,262.2 1016.4,262.1 1016.8,262.6 1016.7,264 1017.6,265.6 1017.1,266 1016.6,265.4 1016.8,266.6 1015.9,266.1 1016,264.1 1015.5,263.5 1014.8,263.6 1014.4,261.5ZM1017.5,258.2 1017.7,258.9 1018.5,259.4 1018.3,261.4 1018.6,262.5 1019.1,263.2 1017.4,262.8 1016.8,262.2 1016.4,261.5 1016.7,260.8 1014.8,259.5 1014.3,258.1ZM1002.3,255.1 1004,255.2 1005.1,256.2 1005.1,257.9 1004.6,259 1004.1,259.3 1003.1,258.3 1002.2,256.1 1001.1,255.3 1001.3,254.9ZM1119.9,322.3 1119.1,322.9 1117.8,322.4 1117.3,321 1115.9,319.8 1115.8,318.1 1117,318.7 1118.2,320.5 1119.4,321.3ZM1109.9,315.9 1109.6,316.1 1109.1,315.5 1108.9,313.8 1107.6,311.9 1103.6,309.4 1102.5,309.1 1102.8,308.6 1106.8,310.8 1110.1,313.7 1110.4,314.5ZM1061.8,327.6 1061,328 1058.8,328 1060.3,325.2 1061,324.8 1062.6,324.6 1063.3,325.7ZM1032.5,309.6 1034.6,310 1035.2,310.4 1036.2,311.9 1036,312.9 1032.8,311.1 1031.7,311.1 1031.6,311.5 1029.5,310.8 1028.4,311.5 1027.1,310.5 1026.3,311.7 1026.3,310.7 1027.3,309.6 1030,309.4 1030.6,309.8 1031.6,309.3ZM1022.9,310.3 1024.1,311.3 1024.1,312.1 1022.3,312.7 1020.7,312 1020.2,311.4 1020.3,310.4ZM1009.3,328.7 1005.5,329.7 1004.7,329.4 1004.4,329.7 1003.5,329.8 1001.8,329.3 999.7,329.5 999.4,329 999.6,328.1 1002,327.5 1004.8,328.6 1006.6,328.2 1007.7,328.8 1009.5,327.7 1009.7,327.4 1009.2,327.3 1009.7,327 1010,327.8ZM1000,331.2 1001,332.2 1001.9,332.4 1002.7,333.7 1001.5,334.3 1000.9,334.1 998.7,332.6 997,332.4 996.5,331.7 997.7,331.2 999.8,331ZM994.1,327.7 995.4,327.6 995.7,328 996.4,327.7 997.1,328.9 995.8,329.1 996.1,329.4 994.9,329.5 994.6,328.9 994,329.5 990.2,330.3 989.3,330 989.5,328.4 990.5,327.9 991.9,328.1 992.7,329 993.2,329.1 994.1,328.6 992.7,327.8 992.5,327.2 993.7,327.1ZM988.8,328.7 988.4,329.4 988.6,329.6 987.5,329.7 986.2,329.3 986.9,329.1 986.9,328.1 988,327.3 989.1,327.8ZM984.8,327.2 985.7,328 984.4,328.7 983.8,329.5 983.5,328.6 982,327.9 981.6,327.2 983.1,327.3 983.8,326.9ZM953.5,305.6 954.6,308.2 956.1,308.6 955.4,309.7 955.6,310.2 953.3,309.4 952.6,307.3 950.4,306.8 951.2,306 951.5,305.2 952,305.1 952.3,305.8 952.4,305.1 953,305ZM675.4,104.6 676.5,104.6 677.7,105.2 675.8,105.9 674.6,105.9 673.8,106.8 673.3,106.9 674,106.2 672.9,105.8 673.3,105.4 672.9,105ZM672,38 673.5,38.1 674.3,39.2 676.6,39.2 678.2,39.5 677.2,39.7 677.1,40 683,40.8 680.4,41.1 679.1,41.8 676,42.4 674.8,42.3 674.8,41.9 675.6,41.5 669.8,41.8 669.6,41.4 670.7,41.3 672.2,40.3 670.1,39.8 668.4,38.9 668.5,38.6 667.4,38.4ZM807.2,30.6 807.4,30.7 806.9,31.3 803.5,31.9 800.9,31.7 798.8,31.9 797.6,31.4 798,31 799.1,30.5ZM758.1,30.5 761.5,30.6 762.3,30.9 762.3,31.2 759,30.8 757.7,31.3 753.8,31.8 753.2,31.4 749.7,31.3ZM767.6,30.2 769.3,30.3 772.3,31 769.9,31.5 766.2,31.7 765.3,32.1 763,32.1 762.3,32.3 763.2,32.4 763.3,32.8 761.9,32.7 761.3,33 759.1,33.1 758.8,33 759.9,32.6 756.6,32.7 755.5,32.3 759.7,31.6 763.6,31.6 764,31.5 763.8,31 764.1,30.6ZM767.6,69.4 767.4,69.8 767,69.6 765.4,70.5 763,70.9 761.5,70.7 760.9,69.9 761.4,68.8 763.2,68.3 764.1,68.3ZM801.5,66.9 801.5,67.6 799.1,67.6 798.3,67.1 796.5,67 794.9,65.8 796.8,65.1ZM835.6,56.3 833.1,56.4 833.3,55.5 834.5,55.1 836.7,55 838.8,55.9ZM908.9,34.4 907.2,34.4 903.6,33.4 907.2,33.2 912.7,33.7ZM978,52 975.9,53 973.7,52.8 971.7,52.2 972.9,52.1 973.6,51.5ZM1070,53.3 1068,53.6 1067.3,53.3 1067,52.7 1069.8,52.5 1070.3,52.8ZM679.5,181.5 680.6,181.3 680.4,181.7 681.2,182.1 682.4,181.9 685.8,182.2 686,182.9 687.7,182.3 687.2,183.3 682.7,183.6 682.4,183 681.5,182.8 678.6,182.5 678.6,181.6 678.9,181.6 679.1,181.1ZM678.1,170.1 678.4,170.6 680.4,171.2 680.9,172.6 681.9,172.8 681.9,173.3 681.2,173.3 680.1,172 678.8,171.9 677.5,170.7 676.2,170.4 677.5,169.9ZM714.9,181.4 713.1,182.4 713.5,183.4 712.3,183.4 710,184.8 708.2,184.2 707.7,183.5 707.7,183.1 709.6,182.7 709.8,182 712,182.2 715.2,181.1ZM663.6,107.2 662.7,107.6 662.6,108.4 663,108.7 660.5,110.3 661,109.7 660.4,109.1 660.5,108.1 661.8,107.2 663,106.9ZM641.9,114 641.8,114.5 640.7,115.1 641.4,115.7 640.3,116 640.2,117.3 639.5,117.4 638.8,116 637.6,116 636.6,114.3 637.7,114.2 638.2,113.5 638.8,113.5 639,114.2 639.4,114.3 639.8,113.7 639.6,113.4 640.7,112.9 641.9,113.1ZM635.5,114.6 636.1,115.6 636,116.2 635.4,116.5 633.3,116.1 632.9,115.5 632.9,114.9ZM610.5,167.4 611.5,167.7 610.2,169 609.3,168.7 609,168.2 608.3,168.4 607.9,168.1 609.3,167.2 610.5,166.8ZM198.1,545.9 199.1,546.6 196.7,547.2 196.7,547.8 192.4,548 190.2,547.7 190.8,547.4 190.4,547 191.3,546.6 188.8,546.1 190,545.6ZM178.9,544.3 180.9,544.7 182.5,545.6 180.5,545.9 183.4,546.1 184.9,545.8 186.5,546.3 186.2,546.5 187.3,546.9 187.2,547.4 183,547.3 179.2,546.3 178.1,545.6 176,545.7 175.9,545.3 175.2,544.8 175.8,544.3ZM379.4,566.9 377,566.4 376.7,566 374,565.2 380,565.4 381.4,565.9 381.7,566.5ZM407.2,513.5 408.4,513.2 409.2,513.7 409.3,514.1 408.6,514.3 409,514.6 407.7,514.3 407,514.7 406.9,514.4 405.7,514.4 406.6,514.1 406.2,513.7 405.2,513.7 405.8,513.1 406.9,512.7 407.4,512.9ZM389.4,514.9 389.1,515.2 390.5,515.2 387.5,516.1 385.8,515.7 388.4,514.2 389.2,514.4ZM354.3,535.5 354.8,535.7 350.6,536.7 345.8,537.1 345,536.6 345.8,536.2 349.6,535.8 350.2,535.3 351.4,536 352,535.3ZM350,532.4 351.9,533.2 350.5,533.9 347.3,533.5 347.7,532.9ZM273,539.7 272.8,540.4 273.6,540.4 273.9,539.7 274.7,539.6 275.1,540 274.7,540.3 275.5,540.6 277.1,539.5 278.7,539.5 279.6,539.7 279,540.2 276.7,540.7 277.6,540.9 281,540.2 281.6,540.8 281.4,541.4 279.7,541.5 279.8,541.9 272.8,541.9 266,540.9 259.9,540.6 259,540.3 259.6,540 265.9,539.4 267.4,540.1 271.3,539.2ZM352.2,543.7 351.1,544.3 352.1,544.9 351.4,545.4 347,544.4 346.3,543.8 347,543.5 349.1,543.5 347.6,542.9 348.7,542.7 352.2,543.1 352.6,543.3ZM373.4,524.9 370.6,525.8 369.5,525.1 372.2,522.7 374.3,522.1 374.4,522.4 373.6,522.8 373.4,523.4 374.4,523.8 372.5,524.6ZM3.7,61.4 5.5,61.6 8.3,62.6 7.3,63.1 2.8,63.5 0,63.4 0,61.5ZM403.8,470.9 405.2,471.1 405,471.6 405.8,471.9 405.8,471.4 406.7,471.3 407.3,471.7 406.8,471.9 407.4,472.1 404.4,473.1 404.5,473.7 402.7,473.4 403.1,473.9 402.2,474 402,474.4 401.6,474.1 401.2,473.8 401.4,473.1 403.1,472.3 403,471.6ZM476.3,480.2 477.7,480.4 477.8,480.9 478.9,480.8 479.8,481.8 480.3,481.8 480.3,482.4 480.7,482.5 479.7,482.9 478.3,481.7 477,481.1 474.6,480.6 474.4,480.3 474.6,480.1 473.3,480ZM354.1,444.5 353,444.5 352,444.1 352.6,442.9 353.2,439.3 354.9,439.7 355.3,440.6 354.9,441 355.1,441.6 354,442 355.2,443.1 354.2,443.9ZM399,471.5 402,471.2 402.4,471.4 400.3,473.2 399.2,473.3 398.7,473.8 397.7,474 396.8,473.5 399.2,472.6 398.1,472.4 399.2,472.1 398.1,471.2ZM351.7,463.8 351.8,465.6 351.4,466.7 350.8,466.7 350.4,465.8 350.9,464.7 350.1,465.1 349.8,466.2 348.2,466 348.3,465.4 348.9,465.4 349,465 348.4,464.5 349.7,464.2 349.3,463.8 350.2,463.2 350.3,462.4 351.5,462.6ZM356.7,449.3 355.9,449.5 355.3,449.2 355.2,448.8 355.8,447.8 357.4,448.4ZM394,136.4 389.9,135.9 385,133.7 386.2,133.5 390.5,134.3 393.9,135.7 394.3,136.2ZM396.3,146.9 397.1,146.7 396.5,147.1 396.8,147.2 396.5,147.7 397.5,147.5 398.5,146.8 397.6,146.8 399,145.6 399.2,146 400.4,146.1 400.2,146.6 400.6,146.8 397.8,148 395.7,148.1 395.2,147.6 395,146.9 395.3,146.1 397.1,144 398.4,143.3 398.9,144.1 398.4,145.8ZM28.5,87.9 30.4,88 31.9,87.7 34.8,88.8 37.6,89 37.2,89.4 35.5,89.4 34.4,90.1 33.9,89.6 31.6,88.7 30.2,88.5 28.3,88.9 27.4,88.6 27.5,87.7ZM46.2,98.7 47.6,99 48,100.3 46.3,100.5 46.2,100.8 42.9,100 41.9,99.3 43.9,99.3 45.1,98.7ZM55.1,116.7 55.4,117.3 56.4,117.8 55.5,117.5 54.7,117.9 53.1,117.9 51.4,118.7 50.6,118.6 50.3,118.2 51.7,117 54,116.5ZM342.5,238.5 345.5,239.5 346,240.3 344.9,240.4 343.8,240.1 343.5,240.5 342.9,240.4 342.7,241 342.1,240.6 340.8,240.4 339.9,239.4 338.9,239 339.3,238.5 340.4,238.3ZM379.6,238.5 381.2,238.7 381.3,239.2 380.1,240.1 376,240 376.1,239.3 375.8,238.8 376.1,238.3ZM90.3,107.3 91.9,107.2 91.7,107.7 92.6,108.1 92,108.5 90.2,108.3 91.1,108.8 87.6,109.8 87.9,110.1 86.8,110.8 86.4,110.6 87.4,110 86.3,109.9 86.5,109.6 85.9,109.5 85.4,109.7 86.1,110 85.5,110.3 84.3,108.9 84.9,108.1 86.3,107.8 87.7,109 87.2,107.9 87.7,107.8 87,107.4 87.2,107.1 88.4,107.6 89.3,107.3 89.5,106.8 90.5,107ZM91.9,105.5 92.9,105.4 93.4,105.9 93,106.1 92.4,105.8 92.3,106.2 91.3,106.1 90.2,106.7 88.7,106.4 90.1,105.7 90.8,105.7 90.5,105.3ZM163.4,115 162.7,116 161.9,115.7 161.8,115.3 160.8,116.1 160.6,115.9 160.5,115.3 161.2,114.7 161.3,113.9 162.4,113.5 163.3,114.2ZM154.8,112.2 156,112.3 156.3,113 158,113.7 159.4,115.1 158.3,114.7 157.9,115.1 158.6,115.1 159.5,115.6 159.3,115.9 160.1,116 159.9,117.6 158.2,116.8 157.9,116.2 157.4,116.5 156.3,115.6 156.8,115.3 156.4,115 156.6,114.7 154.4,114 155.3,114 155.9,113.6 155.4,113.2 154.2,113.5 154.9,112.8ZM155.4,110 156.8,110.4 156.7,111.3 155.6,110.6 156.1,111.3 156.1,111.8 154.7,111.8 154.4,110.7 153.4,110ZM150.1,108.8 151.3,110.9 151.1,112.6 150.1,111.6 150.4,111.1 148.9,110.6 149.3,109.9 148.5,109.2 147.3,110 147.3,109.1 148.5,108.2ZM151.1,106.1 152.5,106.2 153.9,107.9 152.3,106.6 153.5,108.1 153.6,108.8 151.9,109.8 151.3,109.5 151.7,108.4 151.1,107.9 150.3,105.5ZM147.6,105.9 148,106.2 147.7,106.5 148,106.7 148.8,106.3 150.2,106.6 150.1,107.3 148.9,107.4 150.1,107.6 150.4,108 150.2,108.4 148.1,107.8 147.7,108.6 147,108.5 146.4,107.8 144.8,106.8 145.6,105.9 146.2,106.3 146.4,106ZM171.5,123.5 171.6,124.9 171.1,125.7 170.8,124.1 170.3,124.4 169.4,123.4 169.9,122.4 171.2,123ZM157.8,119.6 159,119.7 159.4,120.1 159.4,120.5 158.2,121.2 159.4,121.1 159.6,119.9 161.1,119.5 160,122.4 158.3,122.7 157.5,122.3 158.6,122.2 157.2,121.6 156.3,120 156.5,119.5ZM160.8,122.7 161.2,123.6 160.1,123.7 161.8,124.3 161.4,124.7 161.9,125.3 162.5,125.3 162.3,125.7 162.9,125.7 162.6,126.2 159.4,124.1 159.1,123.6 159.5,123.3 158.2,122.9ZM387.3,145.1 387.7,144.8 389.6,145.3 392.8,145 393.3,145.3 391.6,146 391.7,146.7 390.7,146.8 389.9,146.4 390.4,146.3 389.8,145.9 390.1,145.6 389.1,146 389.5,146 389.3,146.1 388.1,146 387.5,145.3 386.3,145.2 386.2,144.7 385.3,144.4 386.7,143.1 386.4,144.1ZM358.3,163.4 358.1,163.6 360.3,163.1 356,164.5 353.7,164.8 354,164.5 353.2,164.5 354.8,163.6 357.9,163.4 359.1,162.8ZM1106.4,314.3 1107.1,314 1108,314.5 1107.8,316.1 1106.6,316.9 1107.1,317.9 1106.9,318.2 1106.2,318.5 1105.1,318.5 1104.1,319.7 1101.6,320.9 1098.8,321 1097.9,320.3 1097,320.4 1094.5,318.9 1094.8,318.2 1097.9,318.6 1099.4,318.4 1099.9,318.2 1100.3,316.7 1100.6,316.9 1100.2,317.7 1100.6,318.4 1103,318.2 1104.4,316.5 1105.6,316.3 1105.3,314ZM1024.3,328.1 1021.6,329.7 1018,330.9 1014.8,333.8 1012.9,334.5 1012,334.2 1012.4,333.6 1012,333.2 1012.4,332 1013.3,331.2 1016.3,329.9 1017.3,328.8 1019.3,328.3 1022.1,328.2 1023.2,327.7ZM1083.5,436 1084.3,435.9 1087.7,437.2 1089.1,436.9 1089.5,437.2 1090,436.6 1091.5,436.7 1092.1,436.1 1092.9,436.2 1093.2,435.9 1094.1,436.2 1094.3,436.5 1094.5,440.7 1093.9,440.2 1094,439.9 1093.4,440.9 1093,442.2 1093.3,443.9 1092.6,444.1 1092.2,443.4 1092.7,443.1 1091.9,442.8 1091.5,443.4 1091,442.6 1091.2,443.1 1090.8,444.1 1090,443.9 1090.3,444.3 1089.6,445.4 1088.5,445 1086.8,445.2 1086.6,444.6 1087.4,444.4 1086.2,444.3 1085,443.1 1084,440.8 1084.9,441.6 1085.1,441.2 1084.4,440.5 1084.1,440.7 1084.1,440.1 1082.6,438 1082.2,436.6 1082.4,435.6ZM921.8,29.7 922.5,30.1 926.1,30.7 926.2,31 923.7,31.3 923.4,31.5 924.7,32.3 923.9,32.5 915.2,32.9 912.9,33.3 907.3,32.7 905.1,32.1 909.4,31.3 910.9,30.7 908.7,30.6 911.2,29.9 919.3,29.1ZM925.6,32.8 926.7,33.3 925.4,33.8 925.5,34.1 926.9,33.7 927.8,33.7 928.7,33.2 931,33.3 933.2,33.8 933.5,34.1 932.6,34.6 932.3,35.6 930.1,35.7 932.7,36.3 933.1,36.8 931.5,37.2 925.2,37.2 922.7,36.7 916,36.4 914.1,35.3 910.2,35 916.6,33 917.6,33.2ZM942.9,35.8 941.4,37.2 943.2,36.5 946,36.2 948.8,37.2 950.5,37.3 951.1,38 951,38.3 949.1,38.9 942.7,39.4 937.3,39.4 932.8,40.1 931,39.9 933.4,38.9 934.7,37.5 936.5,37.4 936.2,37 936.8,36.3 938.5,35.8 938.6,35.5 940.8,35.8 940.6,35.4 941.3,35.2 943.7,35.7ZM1066.8,47.2 1069.4,47.9 1069.8,47.7 1070,46.8 1071.6,46.2 1075.6,47.1 1079,47.1 1084.5,48.2 1082.4,48.8 1082.9,49.1 1080.1,49.9 1077.2,49.6 1076.1,49.1 1075.7,48.5 1076.6,47.9 1076.5,47.6 1074.4,47.7 1073.6,47.8 1074,48.7 1077.1,50.1 1074.9,50.6 1073.3,50 1067.6,50.5 1065.6,50.1 1064.4,51 1063.7,51.1 1060.3,50.7 1057.4,49.6 1056.5,48.9 1057.6,48.8 1057.6,47.5 1059,47.5 1058.3,47 1058.5,46.8 1060.7,46.3 1063.1,46ZM1073.9,53.7 1077.8,54.8 1078.3,55.8 1074.5,55.8 1068.9,55.2 1066.4,55.5 1065.6,55.2 1067.9,55.1 1070.3,53.8ZM1089.3,48.8 1094.8,48.6 1095.3,49.2 1100.3,49.3 1101.8,49.7 1102.7,49.5 1101.9,50.3 1096.8,50.8 1093.6,50.6 1087.2,49.3 1088.1,48.1 1089.2,48.3ZM1177.6,416.4 1178.2,416.1 1178.2,416.5 1180.3,417.1 1180.5,417.7 1181.1,417.5 1181.9,419.3 1181.3,419.3 1182.7,421 1182.4,422.8 1184.3,423.3 1184.6,424 1185.1,424 1185,422.3 1184.6,421.9 1184.9,421.6 1185.6,422.5 1185.9,422.5 1187,425.5 1190.9,426.6 1193.4,425.2 1195.1,425.6 1194.2,428.5 1193.3,429.1 1193,430.8 1192.6,430.4 1191.7,430.2 1190.3,430.7 1189.8,431.9 1190.4,432.2 1189.5,433.9 1186.6,437.4 1184.4,438.7 1183.9,438.1 1182.9,438.1 1182.9,437.4 1182.5,437.8 1182.1,437.6 1183.9,435.4 1184.2,434.3 1183.9,433.7 1183.4,433.2 1179.8,431.7 1179.2,431.1 1179.5,430.5 1181.3,429.9 1182,429.3 1182.8,426.7 1182.7,426.3 1183.1,426 1182,423.7 1182.4,424.1 1183.1,423.6 1182.6,423.1 1181.6,423.1 1180.6,421.6 1181.3,422 1181.3,420.8 1180.1,420.4 1179.7,419.7 1180.6,421.1 1180.2,421.2 1178,418.5 1178.8,417.7 1177.9,418.3 1177.7,418.1 1177.1,417.4 1177.3,416.7 1175.7,414.9 1176.8,414.8 1176.5,415.1ZM1177.1,437.6 1179.8,436.4 1179.3,437.6 1180.1,436.9 1180,436.6 1181,436.7 1180.1,437.5 1181.2,437 1180.2,438.1 1180.5,438.5 1180.3,438.9 1180.9,439.1 1180.7,439.5 1177.4,443.3 1175.4,444.2 1175.8,444.5 1175.1,444.9 1175.6,444.8 1176,445.4 1176.9,445.6 1177,446.1 1175,446.1 1175.3,445.9 1174.9,445.8 1174.3,446.2 1173.5,445.7 1173.9,446.3 1170.8,447.5 1171,447.7 1170.5,449.7 1170,449.7 1170.4,450.1 1169,452.3 1169.3,452.9 1167.8,453.3 1165.6,455.2 1163.7,455.4 1161.3,455.4 1160.6,454.5 1159.5,454.6 1158.5,453.8 1157.9,454.1 1156.1,454.1 1155.7,453.8 1156.4,453.2 1155.8,453.5 1155.5,453.5 1155.7,453 1155,453.2 1155,452.7 1156.7,452.4 1156,452.2 1156.6,451.8 1155.8,451.8 1155.9,451.4 1156.4,451.4 1156.2,451 1157.2,451.4 1157.1,451.1 1157.4,451 1156.8,450.7 1156.8,450.4 1157.5,450.3 1157.2,450 1158,449.4 1158.2,449.9 1158.3,449.2 1159.3,448.7 1159.7,448.9 1159.5,448.3 1161.2,446.9 1163.6,446.2 1163.9,446.4 1163.9,445.9 1166.1,445.1 1167.5,443.9 1168,443.9 1167.7,443.7 1168.7,443.6 1168.4,443.4 1168.9,443.2 1169.1,443.4 1169.9,442.4 1170.1,442.9 1170.1,442.3 1171,441.5 1170.8,441.3 1171.6,439.3 1173.2,438.5 1174.2,435.9 1175.5,435.1 1176.5,435.1 1175.8,435.1 1175.7,435.6 1176.6,436.2ZM1020,268.9 1020.6,269.1 1021,270.2 1020.5,271.3 1021.2,271.7 1021.5,272.7 1021.5,273.9 1021.9,274.4 1021.9,275.8 1020.6,277.2 1020.6,279 1019.4,275.6 1019,275.8 1017.9,277.7 1018.6,278.4 1018.9,280.1 1017.8,281.3 1017.4,279.8 1016.4,280.4 1014,279.2 1013.6,278.7 1013.3,276.7 1014,275.3 1013.2,274.5 1012.2,273.9 1011.6,274 1011.3,275.3 1010.3,274.3 1010,274.8 1009.5,274.9 1009.3,274.3 1008.7,274.1 1007.1,276.8 1006.5,276.8 1006.4,276 1007.5,273.5 1009.7,272.8 1010.2,271.9 1011.4,271 1012.8,271.9 1012.7,273.2 1014,272.6 1014.7,271.3 1015.8,271.5 1016.2,270.1 1017.1,270.4 1017.4,269.9 1018.3,270 1018.2,267.5 1019.6,268.3ZM1003.7,237.9 1006.2,239 1006.8,238.9 1007.2,238.4 1007.6,238.5 1007.7,238.9 1007.3,239.8 1007.2,241.1 1008.4,242.9 1007.1,246.1 1005.3,246.9 1005.4,247.8 1004.6,248.9 1005.7,250.9 1005.4,251.4 1005.9,252.8 1007.4,253.6 1007.6,253.3 1007.3,252.8 1008.8,252.3 1009.8,252.7 1010.3,254.2 1011,253.9 1011.1,253.1 1012.7,253.9 1012.7,254.3 1011.8,254.5 1012.7,255.8 1012.6,256.3 1013.8,256.5 1013.5,258.1 1012.9,257.7 1013.2,256.9 1012.1,257 1011,256.5 1010.5,255.2 1008.7,253.6 1008.2,253.7 1008.9,255.3 1008.7,256 1007.9,254.9 1005.9,253.5 1005,253.9 1004.5,254.5 1003.7,254.4 1002.8,253.7 1002.1,254 1002.1,252.7 1003.1,251.7 1003.1,251.2 1001.9,250.4 1002,251.7 1001.5,251.8 1000.8,250.7 1000.3,250.5 999.2,245.8 999.4,245.6 1000.5,246.5 1001.2,246.3 1001,244.5 1001.4,242.1 1001.2,241.2 1002,238.3ZM1044.9,302.4 1046.6,302.5 1047,302.8 1046.9,303.3 1047.5,304.5 1047,305.7 1047.3,307.7 1048.2,309.4 1048.3,308.6 1048.8,308.5 1049,309.8 1049.5,309.7 1049.6,310.7 1050.3,311.2 1051.6,311.2 1054.1,308.6 1054.6,307.6 1056.9,307 1057.2,306.8 1057.1,306.1 1059.7,304.9 1066,307.8 1068.7,308.2 1069.2,308.7 1070.6,308.8 1075.2,310.7 1078.4,311.4 1080.2,312.7 1081.6,312.8 1083.6,314.5 1084.4,314.6 1085.9,316.1 1085.8,318 1090.1,319.7 1091.4,319.9 1092.7,321.1 1092.7,322.3 1090.4,322.4 1089.9,323.1 1090.9,324.9 1093.8,327 1094.2,328.5 1094.8,329 1095.3,330.2 1097.3,330.1 1097.5,331.7 1100,332.3 1099.2,332.7 1099.6,333.4 1102.8,334.1 1101.5,334.4 1102.2,335.1 1101.1,335.5 1100.1,335.3 1099.2,334.5 1092.6,333.6 1090.1,331.3 1089.8,330.8 1089.9,330.2 1088.8,329.8 1086.8,326.9 1083.2,326 1082.9,325.4 1081.7,325.2 1080.5,325.9 1078.8,324.9 1079.8,326.5 1079.4,326.8 1078.4,326.7 1078.7,327.3 1075.1,327.7 1074.5,327.2 1074,327.3 1074.9,327.9 1076,327.8 1077,328.2 1077.9,329.2 1077.9,329.9 1075.5,331.1 1074.1,330.6 1070.4,330.7 1066.7,327.3 1067.1,326.4 1066.4,327 1064.6,327.3 1064.2,326.6 1063.1,327.5 1062.9,327.2 1063.6,325.3 1062.5,324.2 1063.9,324 1062.8,323.8 1062,323.1 1062.9,322.9 1061.5,321.1 1061,319.8 1061.2,319.5 1060.7,319.4 1061.1,318.9 1060.3,319 1060.2,318.2 1057.6,316.5 1055.4,316.1 1053.3,315.1 1050.7,314.8 1048.9,313.6 1049,313.2 1049.6,313.1 1047.6,313.2 1047.2,312.7 1046.6,312.7 1045.6,311.6 1045.7,310.8 1046.1,310.2 1045.7,310.3 1045.5,311.2 1045.1,311.4 1044.7,313 1044.2,313.5 1043.2,313.6 1042.5,312.3 1042.9,311.8 1042.5,311 1039.9,309.3 1040.8,308.9 1042.4,309.3 1044,308.1 1045.7,308.7 1045.8,308.2 1046.3,308 1046,307.6 1046.4,307 1043.2,307.6 1041,307.5 1040.1,306.6 1039.8,305.2 1037.6,304.6 1036.7,304.7 1037.3,303.9 1037.5,302.9 1039.3,302.3 1041.3,301.2 1042.9,301.4ZM1016.3,296.7 1014.8,298.4 1012.5,299 1010.9,298.9 1010,298.4 1003.4,298.5 1001.9,298.2 1000.6,299.1 1000,300.7 1000.2,301.9 1000.8,302.9 1001.7,303.5 1002.2,304.6 1003.8,304.5 1005.3,302.8 1006.6,303.1 1007.6,302.5 1009.6,302.5 1009.4,302.2 1010.6,301.9 1011.3,302.2 1011.4,302.6 1011.3,303.3 1009.7,303 1007.5,305.2 1006.2,305.6 1005.5,306.3 1004.5,306.3 1007.6,309.7 1008,310.7 1007.5,312.1 1009,313.6 1009.5,313.5 1009.6,314.6 1009.1,314.5 1009.1,314.7 1007,315.1 1006.8,316.1 1005.3,315.9 1005,315.3 1005.4,313.6 1003,311.7 1003.5,310.6 1003.5,309.2 1002.9,308.8 1002.2,308.9 1000.9,309.8 1001.5,312.4 1001.2,313.6 1001.4,315.4 1000.9,317.2 1001.4,318.6 999.8,318.6 999.1,319 998.5,318.7 997.9,317.7 998.6,315.1 998.7,313.4 998.2,311.7 996.6,311.8 996.2,311.3 995.9,309.1 997,308.3 997.7,306.4 997.7,304.7 998.4,303 999,302.3 999.5,302.9 999.1,300.3 999.6,299.9 999.4,299.2 999.7,298.5 1000.9,296.8 1001.4,297.2 1002,297.2 1002.9,295.8 1003.6,295.6 1004.7,295.9 1005.3,296.4 1008.1,296.6 1009.5,297.2 1010.2,296.9 1013.1,297.2 1015.1,295.9 1016.5,294.4 1017,294.4 1017.4,295ZM957.9,320 958.9,320.7 961.1,321 962.3,322.6 968.1,323.2 969.4,321.4 969.9,321.5 970.6,322.3 971.8,322.2 973.6,323 975.1,323.1 975.5,324.1 976,324.3 976,325.2 976.7,325.5 978.3,325.7 980.2,325.4 981.4,326 981.3,328 981.9,329.2 977.5,327.6 975.6,328 971.7,327.7 968.7,327.2 964.3,325.7 962.5,325.6 961.5,326 959.7,325.7 957.6,324.9 954.9,324.6 955.1,323.5 954,323.1 950.9,322.8 951.2,322.2 951.6,322.6 952.2,321.6 952.6,321.5 952.9,320.4 953.6,319.7 956.1,320.3 956.8,319.7ZM921.6,282.6 925.2,282.6 927.5,285.3 927.7,286.4 932.4,289.4 935.1,292.7 936.3,293.5 936.1,292.5 936.8,292.5 938.3,294.4 940.1,295.2 941.3,297.2 943.4,298.1 943.4,298.6 941.8,299.3 944.5,298.3 945.6,299 946,299.8 944.8,300.6 944.7,301.2 945,301.6 944.8,301.9 945.7,303 947.9,303.5 948.4,306.1 949.5,307 948.8,308.7 949.9,307.9 951.3,307.9 953.5,310.4 952.8,312 953.1,312.8 952.8,313.9 953,316.7 952.5,319.4 951.2,318.5 950.3,319.2 948.8,318.4 948.9,319.6 948.7,319.7 946.1,316.9 941.8,313.8 940.4,312 938.6,310.6 936.3,307.5 936.2,306.4 934.4,302.8 932.2,299.8 930.5,298.8 928.7,293.8 925.7,292.1 925.3,290.5 924.6,290.1 923.2,288.1 921.5,287.3 918.6,284.5 917.4,282.4 917.4,281.5 918.8,281.3 920.4,282.4ZM989.4,277.7 989.3,278 990.4,276.8 990.8,276.9 991,277.7 992,278.3 992.3,278.8 992.1,280 991.7,280.4 993.3,279.8 993.7,280.5 993.1,280.7 993.2,281 994.5,280.6 995.3,281.4 997.5,282.1 997.5,282.7 997.1,283 995.6,283.5 994.2,283.4 994,283.9 995.2,285 995.2,285.4 993.4,285.8 992.3,285.5 991.7,286.2 992.6,287.7 992.1,287.9 991.7,287.6 991.5,287.9 990.2,287.9 991.2,288.6 991.2,289.4 992,289.8 991.9,290.2 992.3,290.4 992.1,290.6 993.6,292.3 992.6,293.2 996.6,296.7 995.1,297.3 994,297.1 993,296.3 993.2,297 992.5,297.6 991.7,299.2 991.5,301.1 991.9,302.6 989.7,304.1 989.1,303.5 989.2,304.4 987.6,305.9 988.1,305.9 988.1,306.8 987.7,307.1 988.4,307.4 988.5,308 988.4,308.4 987.7,308.5 987.8,309.7 987.2,309.9 987.5,310.4 986.5,312 982.3,313.9 981.8,311.3 981.5,311.6 981.1,311.5 981.1,310.8 980.8,311.2 980.3,310.9 979,311.5 978.7,310.7 977.8,310.8 976.8,309.8 976.6,310.6 975.9,311.1 975.3,311.3 974.3,311.1 972.9,311.8 972.7,310.2 972.3,309.6 972.1,309.9 971.2,309.8 969.8,310.2 969.4,310 969.7,309.7 969,310.1 968.6,309.6 967.5,309.9 967,306.7 966.5,306.2 966.6,304.2 965.6,303.1 964.3,302.8 964.6,302.1 963.8,301.5 964.2,299.9 963.1,298.8 963,297.4 963.2,296.2 963.8,295.8 963.4,295.9 963.6,295 964.6,293.6 965.4,293.2 966.2,294.1 967.8,294.3 970.7,295.3 970.1,294.8 970.9,292.9 970.7,292.1 971.5,292.1 971.7,290.9 976.6,289.5 979.7,285.9 980,284.7 981.4,284.5 983.3,283.3 983.4,283.7 984.8,283.4 985.3,282.7 984.7,282 985.3,281.3 985.8,281.6 986.3,281.3 989.3,276.7ZM825.9,45.9 804.5,49 800.9,50 801.7,50.3 799.2,50.8 798.9,51.3 797.5,51 796.8,51.7 795.1,51.7 795.4,52.6 792.6,53.3 792.9,53.8 792.5,54.1 791,53.9 791.8,54.5 788.8,55.7 783.4,55.2 781,55.5 780.4,55.1 780.7,54.9 779.2,54.1 782.1,53.5 784.5,51.9 787.1,51.7 785.3,51.2 788.3,50.1 786.7,50 786,49.6 786.8,49.4 788.6,49.7 789.6,49.2 789.5,48.8 792,48.9 792.6,48.3 793.6,48 793.5,47.8 796.3,47.2 800.1,46.7 800.9,46.3 803.1,46.4 803.5,46.3 803.4,45.9 804,45.7 809.9,45.9 814.9,45.4 825.1,43.3 828.3,43.6 829.8,44.3 829.7,44.8 827.2,45.7ZM784.4,55.6 788.1,56 787.3,56.6 787.1,57.3 785.7,57.4 785.4,58 784.7,58.2 784.5,58.6 785.1,59.3 784.3,60.2 788.2,63 792.1,64.2 790.5,64.7 787.5,64.3 788.5,64.7 788.1,64.8 787.1,64.5 782,64.4 779.1,64 777.9,63.8 778.7,63.6 778.6,63.2 778.9,63 780.5,62.9 778,62.2 777.7,62 778,61.6 773.1,61.8 772,61.4 771.5,60.7 771.9,59.8 774.2,59.6 775.4,59 776.4,57.8 775.2,57.4 777.9,56.9 777.5,56.8 777.5,56.1 782.7,55.4ZM1075.9,118.7 1076.6,119.5 1076.4,120.7 1077.7,123.5 1077.7,124.6 1077.2,125.5 1077.3,126.9 1078.2,128.4 1079.4,132.4 1081.1,136.1 1082.3,137.1 1082.4,137.9 1081.8,137 1080.2,135.8 1079.1,135.6 1077,136 1075.2,139.8 1075.2,140.9 1076.5,142.3 1077.4,144 1078.3,144.2 1078.6,145.5 1078.1,146.6 1077.6,144.8 1075.3,144.3 1074.7,144.8 1073.6,146.9 1072.8,145.2 1073.5,142.9 1073.2,141.4 1073.9,140 1073.8,139 1072.9,137.5 1073.8,134.8 1073.6,131.2 1074,129.3 1072.4,127.5 1072.7,127.4 1072.2,126.9 1072.2,125.8 1072.9,124 1072.7,122.2 1073.8,121.7 1074.4,122 1075.1,121.8 1075.3,121.5 1075,121.4 1075.6,121.1 1075.7,120.3 1074.4,119.1ZM1079.4,152.9 1082.4,153.6 1084.6,152.2 1083.8,153.8 1083.8,154.5 1084.5,155.7 1086.1,155.4 1085,156.1 1083.1,156.7 1079.9,157.1 1078.1,158.6 1077.5,160 1072.8,158.1 1071.4,158.2 1070,158.9 1069,158.1 1068.3,158.1 1067.8,159 1070.5,160.6 1070,160.9 1068.9,160.6 1067.6,161.8 1066.8,161.8 1067,160.3 1066.1,159.1 1066.2,158.1 1068.1,156.8 1068,155.7 1070.5,156.1 1071.2,155.7 1071.3,154.5 1072.1,153.3 1072.5,151.7 1072.6,150.9 1071.9,149.5 1072.2,148.7 1073.1,148.3 1076.3,151.1ZM1070.8,162.1 1071.5,162 1071.4,164.3 1072.7,165.7 1073.3,167.4 1073.3,168.6 1073,169.6 1072.2,170.1 1071.8,170.8 1071.6,172 1070.4,172.2 1069.9,172.8 1070,176.3 1069.1,177.6 1068.6,179.2 1069.6,180.9 1068.2,181.6 1067.8,182.7 1066.1,183.6 1066.1,182.3 1067,181.4 1066.1,181.1 1065.5,182 1065.8,182.5 1065.6,182.8 1064.9,182.3 1064.2,182.4 1063.8,182.8 1063.6,183.9 1062.8,184.6 1062.5,184.3 1062.7,183.4 1063,183.2 1062.4,182.9 1061.9,183 1060.6,184.7 1058.5,184.5 1056.9,184.7 1057.6,184.1 1056.5,183.9 1056.2,184.2 1056.3,183.2 1056,183.2 1055.1,184.4 1056.3,185.2 1056.2,185.6 1054.4,186.1 1053.1,188.1 1052.3,188.4 1051.5,188.2 1050.4,186.6 1050.3,185.7 1051.4,184.6 1050.1,184.6 1049.1,184.1 1047.5,184.3 1046.6,184.9 1043.8,185.7 1042.2,185.8 1041,185.6 1040.5,187.2 1039.1,186.5 1036.4,186.7 1036.3,185.8 1036.7,185.4 1037.8,185.3 1043.1,181.6 1046.6,181.6 1050.6,180.8 1051.1,181.6 1052.3,181.7 1053,181.3 1053.7,180.8 1053.4,180 1053.6,179.6 1055.7,177.5 1055.7,176 1056.1,175.4 1057.7,174.9 1057.8,175.2 1056.3,176.3 1056.7,177.2 1057.5,177.5 1058.4,176.8 1061.1,175.9 1063,173.9 1064.5,173 1066,170.4 1066.9,167.9 1066.6,167.1 1065.8,166.9 1066.4,166.6 1066.7,165.8 1066.6,164.4 1067.6,163.8 1068,162.6 1068.8,162.7 1069.2,163.9 1069.8,163.5 1070.4,163.7 1070.8,162.6 1069.3,162.9 1069.3,162.5 1069.8,161.6ZM1047.9,185.8 1048.8,185.9 1049.1,187.3 1047.9,188 1047.3,189.2 1046.5,188.5 1045.4,188.3 1044.3,188.8 1043.3,190.5 1042.7,190.8 1042.1,190.8 1042.4,190.3 1041.7,190.3 1041.4,189.8 1041.7,189 1041.4,188.6 1040.1,188.9 1042.1,187.7 1043.1,186.3 1044,186.9 1045.3,186.6 1045.3,185.9 1046.5,185.5ZM1037.2,188 1039,188 1038.5,189.1 1039.7,189.2 1039.5,189.6 1040,190.4 1038.9,191.8 1037.8,195.3 1036.9,195.2 1037,195.8 1035.6,196.6 1036,195.8 1035.7,194.7 1035.9,194.3 1035.5,194.3 1035.2,194.8 1035.3,196.1 1034,195.7 1033.8,195.3 1034.3,195.2 1034.4,194.7 1034,194.1 1034,193 1034.6,192.6 1035.5,191.3 1035,191.1 1035.2,190.6 1034.1,189.4 1033.8,189.7 1033.9,190.5 1034.4,190.5 1034.5,191 1033.5,190.8 1032.6,191.4 1032.8,190.9 1032.3,189.8 1033.3,190.5 1031.9,189.2 1032,188.9 1032.8,188.9 1032.8,188.5 1034.6,187.9 1034.9,187.2 1035.7,186.9 1036.5,187.1ZM1003.4,224.6 1002.8,226.9 1002.5,226.8 1001.9,225.5 1001.1,224.8 1000.3,223 1000.4,221.2 1003.5,216.6 1005.3,215.7 1006.4,216.8 1004.7,222.8ZM969.6,233.4 970,234.5 968.8,235.7 968.2,237.5 966.9,238.5 965.1,239.3 962.3,238.2 962.2,235.7 964.3,234.1 963.9,234.1 964.2,233.7 967.2,233.2 968.6,233.4 968.8,232.9ZM866.6,267.3 867.5,267.3 869,268.8 870.8,271.6 871.2,271.9 871.4,272.8 872.9,275.7 872.9,277 872.1,278.6 869.1,280.1 867.6,280 867,279.5 866.2,277.2 865.7,272.7 865.8,272.4 865.9,273.3 866.4,270.3 867,269.3 867,268.1 868.1,268.4 866.8,267.8ZM765.1,341.4 766.5,343.6 767.5,349.1 768.1,350.5 768,352.1 767.3,353.2 766.3,351.5 765.5,351.7 766.1,355 765.9,356.1 765.3,356.4 764.8,357.5 764.9,359.7 764.5,361.1 759.7,374.9 758.5,379.6 757.3,382.6 755.8,383.8 753.9,384.1 751.7,385.2 750.4,385.1 749.4,384.4 747.8,384.1 746.8,383.3 745.6,381 745.7,378.4 744.2,374.6 744.3,373.1 745,371.2 746,370.6 748,366.4 748.2,364.8 747.5,363.6 747.4,362.5 746.8,361 746.6,358 748.1,355.7 748.3,354.1 749.7,353.9 750.7,353.2 751.1,353.5 752,353.3 752.3,352.7 753.9,352.5 754.7,353.1 754.4,352.4 754.9,351.7 756.5,350.7 756.8,351.5 757,351.4 757,350.5 757.8,349.2 758.2,349 758.3,350 759.2,348.8 759.9,348.9 759.2,347.9 760,346.5 759.6,346 759.8,345.5 760.1,345.3 760.9,345.7 762.7,344.2 763.1,342.8 762.6,341.6 763.1,341.5 764,340.3ZM767.3,150.5 766.7,150.2 766.7,149.9 767,149.7 766.8,150.2ZM767.7,150.1 767.5,149.9 767.8,149.7ZM69.8,566 65.7,566.1 60.4,565.7 54.3,564.8 52.4,564.2 52.9,563.3 55.8,562.4 58.7,562.5 67.7,564.7 69.8,565.6ZM365.6,565.6 361.6,565.4 360.7,564.8 361.8,563.8 364.9,562.9 375.1,561.2 377.6,561.3 369.2,564 367.7,564.8 367.9,565.1 367.6,565.4ZM449.3,562.7 454.6,562.8 456.8,564.9 456.7,566 455.8,566.6 454.1,566.7 455,567 454.9,567.3 436,568.8 434.1,569.3 419.5,569.6 418.8,569.2 418.8,568.6 422,567 423.2,567.3 425.1,566.9 425.7,567.1 432,565 432.4,564.8 432.1,564.5 430.9,564.3 431.6,563.7 431.7,563.2 432.5,562.8 432.1,562.6 432.6,562 436.4,560.2 441.8,559.4 445.8,559.3 451.4,560.1 454.1,561.1 453.5,562 449.8,562.2 448.8,562.6ZM400.9,567.8 400.6,569.1 398.1,569.8 391.1,569.4 389.5,568.6 386.4,568.8 385.8,569.2 377.4,567.6 378.7,567.4 380.1,567.9 394.6,567.8 396,567.5 394.7,567.4 394.4,566.7 395.7,566.7 395.5,566.3 398.1,565.8 400.4,565.9 401,566.3 400.7,567 402.3,567.3ZM366.5,530.6 366.4,531 367.6,531.1 368.6,531.9 369.7,533.6 372.3,536.4 372.5,539.4 371.5,540.5 369.3,541.8 364.9,542.2 358.8,542.2 356.5,541.5 357.5,540.9 363.8,541.2 366,540.8 364.9,540.5 361.1,540.8 360.3,540.4 363.2,540.1 363.9,539.7 360.6,539.4 358.9,538.8 356.9,539.7 354.1,539.5 354.9,540.1 353.3,540.6 350.7,540.2 348.7,539.4 348.9,538.8 349.7,538.5 352,538.8 351.9,538.2 352.5,538 355.1,538.6 355.4,538.4 354.7,538.2 354.7,537.8 359.3,537.8 356.5,537.1 357.6,536.9 360.9,537.2 362.7,536.6 365.4,536.5 367.1,537.1 367.1,536.3 363.6,536 362.7,535.5 363.1,535.1 365.6,534.5 367.9,534.7 365.6,533.9 362.9,534 360.9,533.5 360.4,533 360.9,531.4 359.7,530.9 359.5,530.4 360.4,529.8 365.3,529.3 366.3,529.9ZM369.4,475.6 370.7,475.3 371.4,475.6 372.5,476.9 371.9,476.9 371.7,477.5 372.8,477.7 373.3,478.5 375.7,480.2 379.2,481.8 382.7,482.3 381.8,483 378.3,483.4 372.6,482.7 369.7,483 368.4,482.9 367.6,482.4 365,482.7 360.3,482 360.7,481.4 363.1,481.5 364,481.1 364.3,481.2 364.3,481.6 365.6,481.8 363.8,480.4 363.8,479.6 364.5,479.4 364.3,479.1 364.9,478.8 365.4,480 364.6,480 365.9,481.2 367.5,481 368.8,481.5 369,481.9 369.8,481.4 366.7,480.4 366.2,479.6 366.4,479.1 368.8,478.3 368.7,477.9 366,478 365.1,477.4 365.4,476.8 366.2,476.5 365.4,475.8 366.9,476.1 368.3,475ZM327.2,222.8 329.1,222.8 329.5,223.2 331.2,223 332.1,223.5 333.9,223.7 333.8,223.9 335.7,225.3 337.7,225.4 341.2,227.3 341.7,227.4 341.4,227 341.7,227.1 342.9,227.9 342.1,228 342.5,228.4 343,228 343.9,228.7 343.8,228.9 347.6,229.6 348,230 347.6,231 350.4,231.2 351.6,232.1 352.8,232.4 352.8,232.8 349.6,233.7 349.5,233.3 349,233.7 346.1,233.4 340.9,233.8 343,232 342.6,231.2 339.6,230.8 338.4,229.8 338.1,228.6 337.6,228 335.5,228 332.6,227.1 331.7,226.3 329.9,226.4 329.4,225.8 329.1,226.3 327.2,226 326.4,225.4 327.6,225 327.2,224.4 324.2,224.4 322.1,225.9 320.3,226.1 319.9,226.9 318.3,227.4 318.3,226.9 317,227.1 318.9,226.4 318.8,225.4 319.9,224.4 322.5,223.4ZM669.7,32.5 671.8,32.5 674.3,33.2 674.8,32.7 674.8,32 676.7,31.8 677.7,31.9 677,32.7 681.3,32.1 686.1,32.7 689.5,32.8 690.5,33.1 690.7,33.6 686.7,34.6 685.5,35.3 682.5,35.5 679.8,36 676.3,35.9 675.7,35.6 676.2,35.3 669.5,35.3 667.1,35 665.6,34.7 668.3,34.6 669.3,34.2 662.4,34.1 660.9,33.6 662.9,33.2 659.7,32.9 662.6,32.7 664.5,32.9 665.1,32.8 663.9,32.2 665.8,32.6 666,32.2 665.4,31.8 665.8,31.7ZM656,33.6 657.4,33.5 659.4,34 659.9,34.3 659,34.9 658.9,35.4 661.3,34.6 662.7,35.2 662.7,35.7 662.3,35.8 665.8,36.2 666.3,36.5 667.2,36.2 668.7,36.3 669.2,36.5 668.3,36.7 671.3,37.5 665.6,38 663.8,38.7 663.3,39.2 663.3,39.7 661.5,39.9 660.8,41.6 658.7,42 657.2,43.2 657.5,43.4 656.6,44 656.9,44.5 655.7,44.7 647.9,42.6 646.7,41.6 649,41.6 649.7,41 656.8,40.7 656.4,40.3 647,40.8 646,40.5 645.6,39.9 646.5,39.7 647.7,40 647.5,39.8 652.3,39.2 652.2,39 652.6,38.9 657.2,38.6 654.8,38.3 655.9,37.8 651.4,38.4 650.8,38 651.3,37.4 650.1,37.9 649,37.6 648.2,37.7 648.4,38.1 648.1,38.4 648.8,38.6 647,39.1 643.8,39.2 639.2,37.6 639.2,37.3 639.5,37.2 637.9,36.8 641.3,36.8 639.9,36.6 639.6,36.2 640.3,35.8 639.9,35.7 638.6,35.7 638.7,36 638.4,36.2 637.4,36.2 635.8,34.9 636,34.5 635.6,34.1 637.2,34.3 639,33.9 641,34.3 640.7,34 645.6,33.8 646.4,34.1 641.9,34.8 644.4,34.8 644.6,35.1 646.5,35.5 646.9,35.4 646.8,34.7 648.6,34 649.4,34.1 652.5,36.1 654.5,36.7 652.9,34.9 652.8,34.3 654.2,33.2ZM632.1,163.7 632.7,165 632.1,165.8 632.4,166.6 631.9,169.4 630.2,169.2 629.9,170.1 628.8,170.2 628.1,169.3 628,168.4 628.5,167.2 628,166.9 628.2,165.7 627.3,164.5 627.4,163.6 628.6,163.8 630.8,162.5 632.1,163.3 631.8,163.6ZM631.6,157.3 631.8,159.6 630.6,162.1 629.4,161.4 629.6,161 629.1,160.8 629.1,160.2 628.7,160.2 629,159.7 628.6,159.5 628.9,159.1 628.6,158.8 629.4,158 631,157.6 631.2,156.6 631.5,156.7ZM651.9,172.6 650.3,175.1 651,176.5 650.4,177.7 648.3,177.3 647.5,176.5 646,176.2 643.1,174.8 642.1,174.7 641.5,173.9 642.4,172.7 643,173.2 644.3,172.7 646,173.4 650.4,172.8 651.7,172.4 652.1,172.4ZM424.2,66.9 426.5,67.3 427,68 424.1,68.8 420.8,69.1 419.4,68.7 421.1,68.4 420.6,68.2 417.6,68 416.9,67.6 417.4,66.8 418.9,66.9 417.2,66.2 417.6,65.8 418.8,65.6 422.3,66ZM176,131.2 181.7,132.3 183.9,134.9 186.7,135.9 188.3,138.1 188.6,137.7 189.1,138.5 188.1,138.9 183.3,137.6 182.9,137.3 183.8,136.6 184,136 183.6,136.6 181.5,136.8 180.6,136.4 181.2,136 180.2,135.8 180.2,135.3 178.2,135.3 178.2,134.7 179.6,134.4 178.2,134.3 177,133.5 176.3,133.7 175.8,132.9 175.5,133.2 175.1,132.8 173.8,132.9 173.9,132.4 173.5,132.2 173.6,131.8 175,132 175.1,131.4 173.1,131.7 172.2,131 172.5,130.6 173.6,130.5ZM360.2,234.3 360.9,234.2 361.5,233.7 363.5,233.6 366,234.5 366.8,234.4 367.5,235.7 369.2,235.8 368,236 367.9,236.3 371.1,237 372.1,237.8 372.1,238.2 371,239.3 370.2,238.6 369.1,238.5 367.4,238.5 365.1,239.3 364.5,238.9 363.2,239.1 361.9,241.2 361.2,240.8 361,240 359.8,239.2 357.1,239.5 355,239.2 353.7,239.9 351.8,238.7 352,237.9 352.6,237.8 357.4,238.6 358.7,238.1 358.8,237.8 357.3,236.4 357.7,235.2 355.2,234.3 355.6,233.8 357.1,233.6ZM434.6,300.8 436.3,300.5 438.7,301 438.1,303 437.2,304.1 437.2,304.6 436.5,305 436.1,304.7 435.9,305.3 435,305 434.7,305.7 434,306 433.1,305.7 431.6,306 430.8,304.1 430.9,303.8 431.4,303.7 431,303.6 430.7,303 431.2,300.9 432.5,300.4ZM589.6,104.9 589.3,105.6 586.7,106.8 586.5,107.2 587.1,107.3 586.2,108.1 588.7,107.6 593.1,107.7 594.1,108.4 591.4,111.5 589,112.1 590.4,112 591.2,112.3 591.1,112.5 588.8,113.2 587.4,113 589.8,113.5 591.3,113.2 592.8,113.7 594.5,114.8 595.9,117.7 597.8,118.3 599.7,119.6 599.3,119.9 600.4,121.3 599.1,120.9 597.8,120.9 599,121 600.9,122.2 601.2,122.8 600.2,123.6 600.9,124 601.9,123.4 603.5,123.5 605.5,124.2 605.8,125.1 605.3,126.3 604.1,126.8 604.2,127.2 604,127.3 602.5,127.6 603,127.7 603,128.1 601.4,128.4 604.7,128.8 604.7,129.4 603.2,130.2 600.7,130.8 597.4,130.8 595.3,130.3 595.6,130.6 593.2,130.9 593.5,131.2 593.2,131.3 590,130.9 588.7,131.2 587.7,132.5 586,132 584.2,132.4 582.9,133.2 581.3,133.2 581.1,132.9 583.7,131.6 584.7,130.7 584.9,130.1 585.7,129.9 586,129.4 589.5,129.3 591.9,127.5 589,128.7 587,128 585.9,128.1 586.4,127.8 585.4,127.5 583.7,127.9 582.8,127.5 582.5,127.1 582.7,126.8 585.9,125.7 586.7,124.9 586.4,124.6 586.3,123.6 584.4,124 585.8,122.9 587.5,122.3 588.9,122.2 589.7,122.5 589.4,122 589.8,121.9 590.8,122.3 589.8,121.6 590.2,120.9 589.9,120.8 589.9,120.3 590.3,120.1 590.5,119.5 589.4,119.6 588,118.1 588.5,117.4 589.9,116.8 588.2,116.8 586.8,117.4 583.9,117.2 583.6,117.7 583.2,117.5 582.8,116.7 583.1,116.7 584.4,115 583.7,114.3 583.8,113.8 584.7,113.5 583.9,113.2 584,112.8 582.6,113.7 582.6,113.1 583.3,112.6 583.1,112.7 582,113.3 582,114.1 581.5,115.4 580.9,115.6 581.1,114.6 581.7,114 581.3,114 581.3,113.1 582.7,110.8 581.2,111.6 579.6,111 580.9,110.5 580.5,110.3 581.4,109.7 581.5,109.2 580.7,108.7 580.7,108.4 581.4,108.2 580.9,107.8 581.3,107.1 582.8,107.1 582,106.4 582.2,105.9 583.3,105.8 583,105.4 583.3,104.8 585.2,105 589.8,104.6ZM576.1,116.5 576.8,116.1 579.6,115.9 580.9,117.3 580.4,117.9 581.4,117.8 581.8,118.3 581.1,118.2 581.1,118.7 581.5,118.8 581.3,119.1 578.8,120 579.5,121.4 579.9,123.6 579.3,124.9 578.5,125.5 578.9,125.8 577,126.1 576.8,125.8 573.1,127.2 572,127 572.2,127.4 572,127.6 569,128.3 567.2,128.4 568.1,127.7 566.3,128 568,127.1 565.5,127.3 565.4,127.1 567,126.3 565.4,126.2 565.5,126 567.4,125.8 567,125.3 567.9,124.8 570.7,124.4 570,124.1 569.4,124.6 566.9,124.8 568.5,123.9 569,123 570.2,122.6 568.3,122.5 567.1,122.2 567.3,122 566.4,122 566.3,121.5 567.6,121.3 567,120.9 568.1,120.6 568.1,120.4 567,120.5 567.1,119.7 566.4,119.5 566.5,119.1 571.5,119.2 571.3,118.8 572.9,117.9 570.8,117.7 572.1,117 572.4,116.2 574.4,115.8 574.8,116.3 574.5,116.8 575.1,116.5 574.9,115.8 575.6,115.4 576.8,115.9ZM0.7,70.2 3.8,70.8 4.9,71.4 4.2,71.1 4.4,71.5 6.3,71.9 6.5,72.5 7.3,72.2 5.4,71.4 8.2,72.4 8,72.6 9,72.6 15.5,74.4 15.9,75.2 15.4,75.5 16.7,75.2 17.2,75.5 16.9,76.4 17.4,77.4 16.9,77.9 18.3,78.2 18.7,78.9 19.7,78.4 19.8,79.2 20.8,78.6 19.2,77.9 20,77.4 19.7,76.9 18.2,76.4 21.1,76.2 22.8,76.4 22.3,76.8 22.2,77.2 22.5,77.2 22.7,77.1 22.7,76.7 24.9,76.8 23.3,76.5 27.3,76.9 31.8,78.9 31.3,79.2 32.3,79 32.5,79.4 34.1,79.5 34.2,79.8 31.5,80.4 31.5,81.1 31.1,81.3 28.5,80.7 29.8,81.5 29.4,81.7 27,81.7 24.1,81.1 25.5,81.7 25.3,81.8 25.9,81.8 25.6,82.4 24.5,82.5 25.7,82.6 26,83.2 23.1,83.8 24,84 23.7,84.6 25,84.9 25.4,85.2 24.2,85.3 23.7,84.9 23.6,85.4 22.8,85.7 22.1,85.5 22.2,84.9 20.9,85.5 18.1,84.3 15.2,83.9 13.8,83.3 13.8,82.6 13,81.8 9.8,81.3 8.4,81.7 5.3,81.7 4.9,81.4 5,80.9 3.5,79.9 4.2,80 4.9,78.7 3.8,79.4 3,79.2 2.9,78.7 2.2,79 2.2,79.5 1.1,79.4 0.7,80.3 2.1,81.2 2.2,81.6 1,82.7 0,83.1 0,70.1ZM548.2,79.2 551.3,78.7 549.6,79.7 551,79.9 550.6,80.8 552,80.7 552.3,81.1 551.8,81.4 552.8,81.2 554.6,81.6 554,82.2 554.5,82.4 554.2,82.7 554.8,83.1 553.8,83.4 553.8,83.8 553.2,84.2 552,84.2 551.9,84.9 551.2,85.3 547.2,86.1 544.5,87.1 540.6,87.6 540.2,88.2 537.8,88.6 532.7,88.1 531.7,87.7 532,87.3 531.2,87.5 529.6,86.9 524.5,87.2 524.3,86.4 525,86.7 526,86.5 528.5,85.4 526.5,85.6 527,85.4 526.7,85.3 526.8,85 528,84.6 526.3,84.9 525.6,84.6 525.8,84.2 525.1,84 522.2,83.9 520.6,84.2 519.9,83.8 524,83.2 527,83.2 527.5,82.8 525,82.7 527.2,81.8 523.7,81.4 520.3,82 518.4,81.6 519.2,81.3 520.5,81.5 519.7,80.7 521.3,81.1 522.4,80.8 520.6,80.5 521.6,80.4 520.7,79.9 521.9,79.9 521.3,79.6 521.8,79.4 523.1,79.7 523.3,80.1 524.5,79.9 524.6,80.4 525.2,80.3 525.2,79.8 523.5,79.3 525.1,79.1 522.9,78.9 523.7,78.5 525.2,78.6 528.6,79.9 528.3,80.1 529,80.3 528.8,80.9 527.8,80.9 528.8,81.4 528.6,81.8 529.2,81.9 529.6,82.4 530.7,81.2 531.8,81.4 532.1,80.9 532.1,79.9 532.6,79.7 535,80.8 535.4,79.7 537.2,79.4 539.5,80.9 539.7,80.6 539,79.5 540.3,79.5 541.5,80.1 542.8,79.3 543.9,79.6 545,79.3 545.2,79.1 544.9,78.5 545.8,78.3 546.7,78.3ZM617.8,122 617.3,122 618.6,121.9ZM374.7,486.3 373.8,486.1 374.9,486.1ZM367,258.5 366.4,258.2 366.5,258ZM357.3,237.4 357.3,237.6 356.4,237.4 355.7,236.8ZM655.5,156.7 657.3,156.9 656.2,157ZM656,155.8 654.7,155.6 654.8,155.4 656.3,155.6ZM593.3,135.9 592.5,136.1 592.6,135.8ZM400.7,153.5 399.6,153.5 400.9,153.3ZM381.9,239.6 381.4,239.5 382.4,239.6ZM384.1,240.7 384.7,240.8 383.7,241ZM342.2,216.6 341.5,216.6 342.4,216.5ZM329.9,217.6 329.5,217.6 330.2,217.5ZM16.1,370.6 16.4,370.4 16.1,370.9 15.5,370.4ZM775.6,148.6 775.2,148.4 775.5,148.3ZM405.2,473.4 405.2,473.7 404.9,473.4ZM733.6,246.4 733.7,246.7 733.3,246.5ZM723,215.4 721.8,214.7 721.8,214.4ZM1012,305.7 1011.6,305.6 1011.8,305ZM1109.6,46.3 1108.5,46.2 1109.3,46ZM824.5,68.2 824.2,68.5 823.4,68.4ZM821.9,64.9 821.4,64.6 821.5,64.1ZM661.4,103.2 661.2,103.3 661.6,103ZM952.4,335 952.3,335.2 951.9,335ZM311.9,245.4 311.2,245.7 312.5,245.2ZM1146.6,549.4 1145.9,549.3 1145.8,549 1147.4,548.7ZM1149.4,525.1 1148.8,525 1148.9,524.2 1149.7,524.7ZM1158.8,560.5 1157.9,560.8 1154.3,561 1153.7,560.9 1153.4,560.3 1156.2,560.7 1158.3,560ZM1144.3,522.7 1144.1,522.9 1143.6,522.3 1144.1,522.4ZM1156.9,557.7 1164.5,558.4 1161.7,558.9 1158,558.8 1155.8,559.5 1154.1,558.4 1155.4,557.9 1154.7,557.5 1155,557.3 1156.6,557.3ZM1166.1,545.3 1164.9,545.1 1165.9,544.4 1166.5,545ZM1143.2,551.9 1142.6,552.3 1142,552.2ZM936.6,518.9 935.2,519 934.2,518.7 935.4,518 936.9,518 937.5,518.4ZM886.1,523.2 885.5,523.3 884.4,522.6 886,522.6 886.5,523ZM908.7,519.4 907.5,519.1 908.3,519 908.9,519.2ZM888.5,522.6 887.4,522.4 888.8,522.4ZM884.4,522 883.6,521.9 883.9,521.7ZM833.1,539.7 832.6,540.2 832.3,539.9ZM828.2,541 828.9,540.3 829.5,540.6ZM922,520.1 923.1,520.2 923.4,520.5 921,520.6ZM840,535.4 838.9,535 838.8,534.5 839.3,534.2 840.2,535.1ZM1142,521.6 1141.7,521.7 1141,521.3 1141,520.8ZM934.2,520.7 933.6,520.6 934.3,520.4ZM929.5,521.6 928.7,521.3 929.8,521.4ZM944.7,518.2 943.9,518.2 943.7,517.7 942.5,517.2 943.8,517.3 944,517.8ZM115.9,552.4 112.8,551.9 114.1,551.7ZM111.3,556.5 109.7,556.6 109.6,556.2 112.8,556.5ZM104.7,556.7 102.5,556.6 102.3,556.4 105.2,556.6ZM102.2,555.7 105.6,555.9 103.4,556.2 101.8,555.9ZM163.1,548.6 160.5,548.5 159.5,548.1 160.8,547.7 163.4,548ZM201.5,547 200.3,546.9 201.1,546.6 200.7,546 202.6,545.9 203.7,546.3ZM210.9,547.2 208.7,547.1 212.1,546.2 212.8,546.4ZM175.4,548.7 173.6,548.5 173,548.2 172.9,547.8 176.2,548.3ZM102.6,557.8 103.6,558 101.1,557.7ZM60,577.1 56.5,577 54,576.1 61.2,576.8ZM99.2,555.9 97.1,555.8 99.7,555.8ZM111,554.2 108.6,553.6 110.2,553.7ZM110.7,555.4 110.3,555.7 108.8,555.4 109.5,555.1ZM65.1,572 53.5,571.3 56,570.9 58.5,571ZM98.7,557.9 95,557.6 96.6,557.4ZM86.9,566.8 80.8,566.1 81.1,565.9ZM102.6,557.1 97.4,556.6 100.4,556.3ZM73.4,573.7 70,572.6 73.9,573.4ZM580.4,535.2 579.5,535.4 578.5,534.8 580.1,534.7ZM610.1,535.3 609,535.4 608.6,535.1 610.8,534.7 610.7,535.1ZM590.2,537.4 589,537.3 588.7,536.9ZM604.3,534.2 603.9,534.6 603.2,533.6 604.7,533.5 604.9,533.8ZM591.6,535.9 593,536.1 592.1,536.8 590.7,537.2 590.7,536.6 590,536.2 588.1,535.7ZM615.1,534.9 613.9,534.8 613.6,534.3 615,534.2 615.4,534.6ZM761.8,522.6 761,522.5 762.6,522.4ZM654.1,533.4 653.9,533.6 651.9,532.9 653,532.4 655.4,532.5 654.4,532.8ZM689.5,534.6 687.9,534.8 686.7,534.6 686.5,534.2 687.7,533.6 688.7,533.6ZM496.3,566 497.2,565.9 497.4,565.5 501.3,566.4 498.6,566.7 493.9,566.2 493.3,565.8 494.4,565.4ZM486.9,564.4 478,564.3 478.1,564 481.6,563.6ZM589.1,535.1 588.3,535 589.4,534.4 590.6,534.3 591.1,534.6 590.9,535ZM531.3,546.3 531.2,547.2 531.9,547.7 531.7,548.3 530.6,548.2 529.4,547.1 526.5,547 529.6,546.5 531,545.4 531.6,545.7ZM546.3,542.3 545.6,542.3 544.9,541.8 545.5,541.5ZM558.3,540.6 556.8,540.2 557.4,540ZM492.2,565.6 491.4,565.5 492.1,565.1 493.6,565.2ZM447.6,501.7 449.2,502.1 449.4,502.4 446.8,502ZM419.8,504.3 419.4,504.2 419.9,503.8ZM375.8,564.8 371.5,564.8 373.2,564.1 376.4,564.2 375.9,564.4ZM416.1,504.1 415.7,504.2 415.2,503.7 417.8,503.7ZM414.9,510.6 416.1,510.7 416.4,511.1 413.9,511 412.1,511.5 411.6,511.1 413.2,510.5ZM413.8,511.8 412.5,511.6 413.8,511.4 414.3,511.6ZM409.2,515.2 408.6,515.1 408.5,514.9 410.4,514.4ZM406.7,506.4 407.9,506.7 406.2,506.9 406.1,507.2 405.1,507.1 404.8,507.5 403.3,507.4 404.4,506.7ZM393.5,513.6 393.2,513.6 394,513.2ZM393.3,532.4 393,532.4 391.4,530.6 392.5,530.6 393.9,531.3 394,531.7ZM388.9,516.2 388.1,516.4 389.4,515.8ZM392.2,514.7 390.7,514.9 391.7,514.2 391.3,513.7 391.8,513.4 393.1,513.8ZM391.3,510.2 391.6,509.7 392.3,509.6ZM402,508.1 401.1,507.8 402,507.9ZM413.1,510.3 412.2,510.6 411.3,510.2 411.7,509.9ZM397.9,508.5 400.5,508.7 399.3,509.2 398.7,508.7 396.2,508.8 397.3,508.3ZM408.8,512.7 409.7,512.8 407.7,512.7ZM396.1,533.3 395.3,533.1 396.2,532.9ZM397.5,535.7 397,535.6 396.9,535.1 398.5,535.1 398.4,535.5ZM398.2,536.8 396.8,536.6 398,536.4ZM397.8,512.9 396.8,512.8 397.3,512.8 397.6,512.2 398.1,512.3ZM296.1,543.9 295,544 295.5,543 294.4,542.1 295.7,541.8 297.3,542 297.4,542.4 297,542.7 297.4,542.8 297.4,543.3ZM251.5,543.9 250.4,544 249.6,543.3 250.1,543.1ZM283.2,542.2 282.4,542.2 284.8,541.6 285.2,542ZM361,534.2 362.2,534.4 361.1,534.8 360.7,534.3ZM360,532.3 357.4,532.2 356.8,531.8 357.1,531.4 358.5,531.5ZM353.7,544.5 352.8,544.4 353.9,543.7 354.9,543.7ZM380.5,519.5 379.4,519.4 380.1,518.6 381.2,518.5ZM378,520.7 377.1,521 377.4,520.4 378.1,520.3ZM375.5,525.9 374.4,525.9 374.2,525.5 376.2,525.5ZM375.5,523 374.7,522.9 375.2,522.5 375.8,522.8ZM0.1,356.4 0,356 0.5,355.6 0.6,355.9ZM0.2,355 0,355.1 0.3,354.8ZM1200,356.5 1199.7,356.5 1200,356ZM337,272.4 336.8,271.9 337.1,271.8ZM1116,135.6 1115.4,135.7 1116.1,134.5 1116.3,134.6ZM797.7,29 795.4,28.9 796.9,28.7ZM781.4,31.8 779.4,31.7 779.6,31.3ZM803.8,30.2 800.2,30.1 802,29.7 805.2,29.8ZM778.4,32.7 774,32.5 777.3,32 779.5,32.4ZM790.3,32.2 790.4,32.7 790,33.1 785.7,33 786.7,32.7 786.7,32.2ZM799,33.5 796.4,33.4 798.5,32.9 799.7,33.4ZM378.4,484.1 377.9,484.1 378.3,483.9ZM348.3,462.5 347.9,462.5 347.8,462 348.3,461.1 348.1,460.2 348.7,460.1 349.5,461.4 349.5,462.1ZM349,468.9 348.9,469.2 348.5,469.1 348.6,468.3 349.6,468.4ZM352,476.4 354.5,476.9 356.2,477.8 354.8,477.7 353.8,477 352.4,476.9 351,475.8ZM367.7,483.1 370.3,483.4 371.8,483.2 372,483.5 371.3,483.9 372.4,484.2 372.2,484.4 373,484.9 373.2,485.5 372.2,485 370.4,484.8 370.4,484.1 369.4,483.9 369,483.9 368.8,484.3 369.4,484.9 368.6,484.8 367.8,484.1 366.7,483.8 367.1,482.9ZM349.6,462.8 348.7,463.9 347.9,464 348.4,463.6 347.9,463.1 348.1,462.9ZM399.6,471.3 399.2,471.3 399.1,470.9 399.8,471ZM779.2,257.9 780.6,257.8 781.7,258.2 780.4,258.8 779.1,258.9 777.7,258.2 778.4,257.6ZM777.8,219.1 777.3,219 778,218.6ZM795.7,232.6 795.5,232.6 795.5,232.2 796.3,231.1 796.5,231.6ZM787.3,210.3 786.5,211 784.7,211.4 784.3,211.2 785.9,210.6 785.9,210.2 787.6,210.2ZM779.8,219.4 778.8,219.4 779.4,219.1ZM740,244.3 740.2,244 740.6,244.3 740.5,244.8 739.3,244.1 739.5,243.3ZM733.8,247.7 734.7,248.1 733.3,248 733.2,247.7 733.6,247.7 733.1,247.5 733.2,247 733.7,247.2ZM742.5,254.3 742.3,254.4 742.6,254.1ZM768.7,213.7 768.6,214 768.2,213.4 768.2,212.6 768.6,212.5ZM742.6,253.4 742.3,253.3 742.5,253.1ZM760.9,201.3 760.6,201.3 760.3,200.7 760.6,200.1 761.2,200.7ZM1197.8,360.3 1197.5,360.1 1197.7,359.8ZM1161.5,355.9 1160.6,356 1160.5,355.5 1160.7,355.3ZM1161,354.5 1159.8,354.1 1160.5,353.6ZM1161.5,358.5 1161.9,359 1161.7,359.3 1160.5,359 1160.9,358.5ZM1159.7,351.5 1158.9,351.5 1160,350.9ZM1155.8,349.4 1156,350.5 1156.9,349.8 1157.3,351.5 1157,351.9 1155.9,352.1 1155.4,351.4 1155.2,348.8ZM1158,353.7 1159.5,354.8 1158.2,355.2 1157.8,353.8 1157.2,353.6 1157.3,353 1157.8,353.1ZM1157.4,352.4 1157.1,352.1 1157.4,352.2ZM1132.9,328.4 1129.8,326.8 1128.2,325.1 1129.1,325.3 1131.4,326.8 1132.8,327.8ZM1125,324.4 1124.8,324.8 1123.7,324.4 1121.5,322.1 1123.4,323 1124,323.9ZM1003.9,279.7 1004.7,280.2 1004.3,280.4 1002.9,280.2 1003.5,279.7ZM1047.8,185.1 1047.5,185.3 1047.3,184.9ZM349.6,459.5 349.1,459.2 350.2,459.1ZM354.6,449.4 353.9,448.8 354.1,448.5 354.5,448.7ZM351.4,462 350.3,462.1 349.2,460.1 350.6,459.5 350.5,460.1 351.3,461.1ZM384.8,482.4 387.3,482.4 384.5,483 384.1,482.8ZM393.7,430.6 393.6,430.8 393,430.3ZM396.6,472.6 397.1,472.6 396.8,473.2 396.2,472.8ZM356.9,478.3 357.1,478.6 358.4,478.6 359.3,479.4 358.6,480 357.1,480.4 356.8,480.2 357.5,479.5 356.5,479.4 356.4,480 356,480 355.7,479.8 355.6,479.1 353.8,478.5 355.2,478 356.3,478.4 356.5,478ZM376.4,483.8 375.5,484.3 375,483.9 373.1,484.1 372.3,483.3 375.8,483.3ZM363.4,482.9 364,483.2 365.3,483 365.7,483.7 365.1,483.9 361.9,483ZM375.7,485.9 374.8,485.7 375.4,485.3ZM351.5,470.9 351.3,471.3 349.8,471.3 349,472.1 349.5,470.9 351.3,470.7ZM349.8,467.7 348.5,467.8 348.9,466.7 350.4,467 350.5,467.3ZM350.6,472.1 350.7,472.7 351.5,473.2 351,474.3 350.5,474.2 349.6,472.6ZM354,446.1 353.5,446.4 352.9,446.2ZM362,480.1 363.3,480.4 363.3,480.8 362.9,481.2 361.8,480.8 360.2,481 359.3,480.2 360,479.6ZM352.9,473.1 352.2,473 351.7,472.4ZM354.2,448 353.4,448.3 353.3,448.6 353.9,449.5 354.2,450.9 353,451.1 353,450.7 351.3,448.8 351.7,448.6 351.7,448.2 353,448 353.4,447.1 354.3,447.6ZM352.3,452.3 351.8,452.5 351.1,452.5 351,452.2 351.7,451.4 351.7,451 352.3,450.6 352.6,452ZM354.8,148.4 353.5,148.5 355.1,147.7ZM354.3,148 353.8,148.1 354.8,147.7ZM396.8,148.4 396.4,148.1 397,148.1ZM393.6,142.4 394.1,142.5 393.3,142.6 393.6,141.9 395.3,141.2ZM385,140.4 384.4,140.8 384.5,140.5ZM363.2,143.8 362.9,143.8 363.9,143.3ZM377.5,151.1 377,151.2 377.3,150.6ZM372.7,152.2 372,152.4 372.3,151.8ZM979.5,323.7 977.1,324.1 975.8,323.6 976.2,323 976.9,322.9 979.9,322.9 980.2,323.2ZM20.2,362.1 19.8,362.1 20.1,361.9ZM75.5,293.8 76.1,294.2 74.7,293.7 75.2,293.8 75.4,293.5 75.2,293.2 75.6,293.4ZM136.6,332.3 137.2,332.5 136.2,332.8ZM102.3,359 102.7,359.1 102.7,359.5 102.2,359.1 101.4,359.1 101.2,358.5 102.1,358.4ZM133.1,329.7 132.6,329.8 132.5,329.3 133.1,329.3ZM133.1,331.4 132.9,331.2 133.1,331.1ZM25.6,344.9 26.1,345.6 25.9,346 24.9,346 24.1,345.1ZM68.9,286.9 69.1,287.3 68.6,287.1ZM28.5,346.8 27,346.7 26.5,346.2 28,346.3ZM30.9,347.8 30.6,347.7 31.4,347.6ZM34,363.6 33.5,363.6 33.9,363.2ZM1048.7,275.4 1048.4,274.9 1048.8,274.3ZM1085.8,249.6 1085.7,249.3 1086.1,249.1ZM1082.5,255.8 1082.2,255.2 1082.9,254.6 1083.1,254.8ZM1085.5,250.1 1085.4,250.3 1085.4,249.8ZM1060.5,268.3 1060.2,268.6 1060.6,268ZM1195,363.2 1193.2,363.7 1194.4,363.1ZM1158.6,347.5 1158.1,347.6 1158,347.3 1158.4,347.1ZM1158.3,346.4 1158,346 1158.3,345.7 1158.5,346ZM1165,365.1 1164.8,365.5 1164.5,365.4 1164.1,364.9 1164.2,364.5 1164.5,364.4ZM1164.4,363.1 1163.3,362.9 1163.4,362.1 1163.8,362.1ZM1160,371.4 1160.5,371.5 1160.4,372.1 1159.9,372.1 1159.4,371.3 1160,371.1ZM1158,370.5 1156.9,370 1156.8,369.7 1157.3,369.3 1156.9,369.1 1157.7,369.1ZM1158.5,375.4 1158.1,375.5 1158.1,375.1ZM1153.8,335.9 1153,336.2 1152.6,335.9 1153.4,335.5 1153.9,335.6ZM1135.3,339.3 1134.8,339.4 1133.3,338.3ZM1135.8,327.7 1136.7,328.7 1136.5,329.3 1137.2,329.9 1137.9,332 1135.9,329.9 1135.7,328.5 1135.3,327.9ZM1139.1,334.6 1140.4,334.8 1141.2,336.1 1139.3,335.7 1138.5,335.2 1138.3,334.5 1137.6,334.4 1137.7,334ZM1138.5,332.1 1138.5,332.6 1138,332.3 1137.9,331.2ZM1130.6,330.4 1130.1,330.3 1130.4,330 1130.8,330.1ZM1133.9,330 1134.7,330.5 1133.7,330.3ZM1125.9,327.5 1126.3,328.4 1126.1,328.7 1125.3,328.2 1125.2,327.6 1124.3,327.8 1124.1,327.5 1125,326.6ZM1127,328.9 1126.5,329.1 1126.4,328.6 1127,328.5ZM1124.6,329 1124,328.6 1124.6,328.1ZM1122.3,326.4 1121.7,325.7 1121.9,325.2 1122.7,325.7ZM1123.9,327 1123.2,326.7 1123.4,326.2 1124,326.5ZM1119.5,323.7 1118.9,323.6 1119.1,323.2ZM1127.7,277.3 1127.3,277.3 1127.1,276.9 1127.6,276.8ZM1185.1,420.9 1184.5,420.7 1184.6,420.3ZM1179.7,436.2 1179.3,436.4 1179.9,435.7ZM1155.8,452.2 1155.8,452.4 1155.1,452.3ZM12.7,445.8 12.1,446.2 12,445.9 11.6,445.9 12.2,446.8 11.6,447.1 11.2,446.8 11.5,446.2 10.5,446.1 11.4,445.7ZM12.7,447.7 12.6,447.5 12.9,447.6ZM1163.9,475 1164.1,475.2 1163.4,475ZM1154.1,469.2 1154.1,469.5 1153,469.4 1153.6,468.9 1153.7,468.5 1154.2,468.5ZM1160.5,456.2 1160.1,456.4 1160.8,456.6 1160.8,456.9 1158.4,457.5 1159.3,456.4 1159.3,455.7 1159.9,455.6ZM1057,352.6 1056.5,352.4 1056.7,352ZM1055.3,352.1 1055.1,351.8 1055.4,351.8ZM1042,337.7 1041.6,336.8 1041.9,336.6ZM1096.8,367.6 1096.5,367.6 1096.6,367.2ZM1087.6,360.8 1087.7,361.6 1087,360.8ZM1074.2,335.7 1074,335.9 1073.8,335.5 1074,335.3ZM1065,355.2 1063.9,355.8 1064.3,354.9 1065.3,354.7 1065.7,355ZM1064.9,357 1065,356.6 1065.2,357ZM1055.7,346 1056.3,346 1055.8,346.9 1056.5,347.3 1056.3,347.6 1054.5,347.4 1054.8,347.1 1054.7,346.2 1055.5,345.6ZM1054.1,346.1 1053.7,346.1 1054.1,345.5ZM1055.3,337.9 1055.1,338.1 1055.9,336.7ZM1054.5,338.7 1053.9,338.9 1054.9,338.2ZM1034.9,338.9 1035.4,339.4 1033.5,339.3 1034,338.9 1033.8,338.3 1034.3,337.8ZM1035.4,337.9 1036.7,337.8 1037.6,337.3 1038.5,338.1 1036.5,339.8 1035,338.7 1034.6,337.3ZM1017.3,348.6 1017,348.6 1017.2,348.2ZM1015.3,351.3 1015.1,351.4 1015.1,350.9ZM984.8,369.3 984.4,369.5 984.8,368.9ZM977.3,386.8 976.5,385.9 976.5,385.1ZM1091.2,444.7 1091,445 1090.3,444.8 1090.9,444.3ZM1093.7,442.4 1093.4,442.4 1093.6,442 1093.9,442.2ZM1091.4,444.1 1091,443.9 1091.2,443.6ZM1082.6,435 1082.5,435.3 1082.4,435 1082.6,434.8ZM1079.8,433.7 1079.5,433 1080,431.9 1080.5,433.2ZM1094.4,434.4 1094.9,434.8 1094.7,435 1093.4,434.6ZM1093.3,432.5 1094.3,433.3 1094.4,433.9 1093.7,434.2 1092.6,432.9ZM1094.1,435.1 1094,435.3 1093.7,435.1ZM1058.7,419.1 1059.8,419.1 1060.4,419.5 1058.9,419.7 1058.2,420.2 1057.4,419.9 1055.9,420.1 1055.1,419.6 1055.5,419.2 1057.8,418.6 1058.6,418.7ZM1085,427.8 1084.3,428 1084.3,427.7ZM1084.4,428.3 1084.5,428.5 1083.8,428.4ZM1111.8,391.5 1111.4,392.4 1111.5,391.4ZM1111.5,391.1 1111.2,390.5 1111.4,390.1ZM1110.3,385.8 1109.9,385.2 1110.1,384 1110.8,383.4 1110.5,382.7 1110.9,382.4 1111.2,383.5ZM1103.8,378.3 1104.1,378.4 1104.1,379.3 1103.4,378.4ZM991.2,272.6 991,272.7 990.9,272.3ZM990.3,273.7 990.1,274 989.9,273.7 990,273.2 990.3,273.1ZM999.7,265 999.3,265.1 999.5,264.5 1000,264.8ZM999.5,261.6 999.4,262.1 999.1,261.9ZM1000.3,259.4 1000.8,259.3 1001,260 1000,260 999.6,259ZM1000.1,261 999.8,261 999.5,260.2 1000.1,260.3ZM1008.8,265.1 1008.5,265.3 1008.5,264.6 1009,264.2ZM1011.2,268.5 1011.3,266.8 1013.5,262.4 1013.3,265.3 1012.3,266.2ZM1012.5,262.4 1012.7,262.8 1012.5,262.8ZM1015.3,267.4 1013.7,268 1013.1,267.9 1012.7,267.3 1013.9,266.2 1014.5,266.1 1015.3,266.6ZM1016,269.5 1015.6,269.6 1015.5,269.2ZM1012.3,269.2 1012,269.7 1011.6,269.4ZM1000.8,282.5 999.4,283.1 1000.6,282.2ZM1007,278.6 1006.5,278.6 1006.1,277.8 1006.9,277.5 1007.7,278ZM1020.2,267.4 1020,267.2 1020.2,266.5 1020.6,267.3ZM1019,267 1018.3,266.3 1018.9,265.2ZM1000.9,254.2 1000.9,254.4 1000.3,253.9ZM1006.4,254.9 1007,255.1 1006.7,256 1006.1,255.6ZM1007,258.8 1006.7,259.6 1006.4,258.9 1006.7,258 1007.2,257.8ZM1008.8,259 1008.1,258.5 1008.7,258.4ZM1010.9,257.2 1011.2,257.7 1009.9,256.3ZM1012.6,258.5 1012.6,258.8 1012.1,257.8ZM1012.4,259 1013.5,260.1 1013.5,260.8 1011.6,259.3 1010.5,260.2 1010.8,258.1ZM1014.5,254.6 1013.9,254.9 1013.5,254.5 1014.1,253.1 1014.7,253.8ZM1006.8,250 1006.4,251.1 1006.1,249.9ZM1006.4,237 1006.1,237.2 1006.5,236.6ZM1004.2,236.4 1004.2,236.6 1004,236.1ZM1005.1,235.5 1005.1,235.8 1004.6,235.5ZM1006.5,232.1 1006.5,231.8 1006.8,231.8ZM1006.3,230.7 1006,231 1006.2,230.5ZM1093.4,319.4 1092.6,318.8 1092.6,318.3 1093.5,318.7ZM1090.6,318.1 1090,317.7 1090.4,317.3ZM1086.7,315.8 1086.3,315.6 1086.7,315.1ZM1090.2,306.5 1091.5,306.9 1090.7,307.3 1088.5,307.4 1088.9,306.6ZM1115.5,318.1 1115.1,317 1115.4,316.7 1115.8,317.4ZM1108.9,310.4 1108.8,310.7 1108.5,310.3 1108.8,310.1ZM1099.2,305.2 1098.5,304.9 1098.6,304.5ZM1101.5,308.9 1100.6,308.9 1099.9,308.2 1100.8,307.9 1101.4,308.2ZM1103.6,333.4 1104.3,333.2 1104.1,334 1103.2,333.6 1102.6,332.4ZM1101.2,331.6 1100.4,331.2 1100.7,330.7 1101.1,330.9ZM1101.8,331.2 1102.6,331.4 1103,332.2 1101.5,332.1 1101.7,331.8 1101.5,331.2ZM1103.7,329.1 1103.7,329.3 1103.3,328.4 1103.7,328.1ZM1108.8,329.9 1109.8,330.2 1109.9,330.7 1108.4,330ZM1103,335.2 1102.9,335.5 1102.6,335.3ZM1114.3,337.9 1113.7,338.1 1113.4,337.8ZM1111.8,338.3 1112.5,338.6 1111.8,338.8 1111,338.4 1110.7,337.7ZM1078.6,328.3 1077.7,327.9 1078.6,328ZM1051.3,302.2 1053,302.4 1054.6,303.6 1053.9,304 1053.1,303.9 1052.5,302.7 1052.2,302.9ZM1051.6,305.3 1056.3,306 1054.1,306.3 1051.6,305.6ZM1049.9,303.7 1049.5,303.7 1049.4,303.3 1050,303.4ZM1063,328 1061.9,327.7 1062.7,327.2ZM1045.2,314.2 1045.4,314.3 1044.4,313.7ZM1034.5,305.6 1034.7,306.6 1034.2,306.8 1032.5,306.2ZM1036.7,304.4 1035.9,304.2 1035.6,303.2 1036.8,303.1ZM1035.4,301.8 1034.9,301.6 1035.4,301.4ZM1036,300 1037.6,300.5 1037.8,301 1036.7,301.2 1035.4,300.3 1036.3,301.1 1035.8,301.5 1035.6,301 1035.2,301.2 1034.1,300.7 1034.5,300.2ZM1028.2,293.2 1027.7,293.2 1027.4,292.3 1027.8,291.8 1028.7,291.3 1029,291.8 1028.7,292.6ZM1024.2,301.7 1023.7,301.7 1023.8,300.9 1024.3,300.9ZM1024.3,302.6 1023.9,302.5 1024,302.1ZM1025.2,301.1 1025.6,301.6 1025.3,302 1026.3,302.7 1025.9,302.9 1025.4,302.6 1024.9,302.7 1024.9,302.1 1024.3,301.7 1024.4,301.1 1024.9,301.4ZM1027.2,305.5 1025.2,305.8 1024.7,305.3 1025.5,304.4ZM1049.2,319 1049,321 1048.1,321.1 1047.2,320.2 1047.7,320 1047.8,319.4 1047.4,319 1047.8,319 1048.6,318.1ZM1048.5,321.5 1047.7,322.8 1047.3,323 1047,322.8 1047,321.6 1047.3,321.5 1047,320.6ZM1043.1,319.7 1042.8,320 1043.8,317.7 1043.7,318.6ZM1042.7,319.5 1042.3,319.7 1042.1,318.7ZM1029.1,311.8 1028.7,312 1028.6,311.7ZM1028.5,312 1028,312.1 1028.2,311.7ZM1027.6,312.2 1026.6,312.6 1026.4,312.3 1027.8,311.7ZM1010.6,315.2 1010.7,316.1 1010.2,315.8 1009.9,317.1 1010.6,317.8 1009.9,318 1009.4,318.9 1008.8,318.9 1008.6,318.3 1009.2,317.4 1009.5,315.4 1010.2,314.6ZM1008.8,317.6 1008.5,318 1007.6,317.7 1008,316.9 1007.9,315.9 1009,315.4 1009.2,316.4 1008.7,317.1ZM1006.8,318.1 1006,317.5 1006.4,316.9 1006.8,317.2ZM1010.8,313.7 1010.3,314.1 1009.9,313.4 1010.7,313.3ZM1020.2,308.2 1019.5,306.9 1019.7,306.6ZM1020.1,306 1021.1,306.1 1018.3,306.5 1018,306.1ZM1016.6,305.7 1017.3,305.7 1017.7,306.3 1014.7,306.7 1014.4,306.2 1014.7,305.5ZM1010.7,303.9 1010.8,304.6 1011.4,304.1 1011.8,304.5 1011.7,304.8 1011.2,305 1010.9,304.8 1010.6,305.4 1010.5,304.3 1009.6,305.3 1009.4,304.8 1009.7,303.9ZM1006.2,301.4 1006.3,301.7 1005.5,301.8ZM1022.7,286.6 1022.3,286.4 1022.7,285.8 1022.4,285.5 1022.5,284.8 1023.1,285.7ZM1018.9,288.5 1018.4,288.5 1018.2,287.6ZM1001.8,321 1001.6,321.5 1001.6,319.3ZM1039.9,324 1039.2,323.7 1039.7,323.7ZM1036.2,327.7 1035.9,327.8 1036.7,327 1037.3,327.1ZM1037.8,326.7 1037,326.7 1037.1,325.6 1038.8,323.7 1039.1,324 1038.8,324.2 1038.7,325.4ZM1032.8,326.5 1032.4,326.8 1032,326 1032.7,326.1ZM1028.9,323.9 1028.4,323.8 1028.8,323.6ZM1026.1,327 1027.1,327.2 1026.7,327.5 1026.1,327.3ZM1024.7,325.4 1024.5,325.5 1024.6,325 1024.9,325.1ZM1022.7,325.6 1021.6,326.5 1020.1,326.3 1019.3,326.6 1019.9,325.5 1020.7,325.7 1022,325.2ZM1018.8,327.1 1018.6,327.7 1018.4,327.6ZM1011.4,334.3 1011.1,334.5 1011.1,334.2 1011.5,333.8ZM1009.8,336.4 1009.4,336.3 1009.5,335.9 1011.2,334.9 1011.4,335.5ZM1006.3,335.3 1005.7,335.2 1006.7,334.8ZM1015.3,327.1 1016.8,327.3 1017.1,327.8 1014.6,328.1 1014.8,327.3ZM1014.3,327.8 1013.8,328.4 1013.1,328.2 1014.1,327.3ZM1013.1,327.6 1012.6,327.7 1011.8,328.6 1010.8,328.4 1011.6,327.7 1011.3,327.6 1012.6,327.3ZM1011.1,327.8 1010.1,328 1010.7,327.5 1011.1,327.6ZM998.2,329.1 998,329.1 998.2,328.1 998.5,328.4ZM985.4,329.2 984.9,329.1 985.2,328.9ZM984.6,323.2 984.1,323.2 984.1,322.9 985.2,323.1ZM975.7,319.4 975.3,319.3 975.6,319.1ZM993.1,286.5 992.5,286.7 992.1,286.3 992.2,285.8 992.9,286ZM992.2,289.1 991.8,288.6 992.3,288.6ZM988.1,311.5 988,312.1 987.8,311.8ZM987.7,312.9 986.9,313.4 986.9,311.5 987.6,310.8ZM963.2,305.4 962.8,305.5 962.7,305.2ZM965.7,303.9 964.9,304.3 964.9,303.3 965.8,303.5ZM963,290.3 962.6,290.4 963,290ZM961.1,287.7 960.3,287.7 960.8,287.3 960,286.7 960.8,285.9 961.3,286.7ZM954.3,289.5 954.3,289.7 954,289.3ZM952.5,290.5 952.3,289.8 952.8,290.1ZM939,293.1 939.1,294 938.3,294.2 938,293.3ZM941.4,296.7 940.9,296.4 940.9,295.3 941.5,295.9ZM941.6,295.1 941.7,295.6 940.3,295 940.1,294.6ZM943.4,297.5 941.6,297.1 941.7,296.4 943.3,297.1ZM943.9,297.1 942.3,296.5 942.4,296.1 943.3,296.4ZM944.3,298.2 943.8,298.2 944,297.7ZM944.7,296.5 944.4,296.4 944.6,296.2ZM944.8,297.8 944.5,297.4 944.6,297.1ZM946.7,296.1 947.1,296.1 946.9,296.7 946.4,296.4ZM948.6,295.9 948.9,296.5 948.6,297.2 948.1,296.5 947.5,296.6 947.9,296.1ZM949.3,300.6 950,300.9 948.2,300.6 948.5,299.9ZM948.2,301.1 948.6,301.6 947.9,302.2 947.5,301.5ZM945.8,301.2 944.9,301.2 945.2,300.8ZM960.7,310 960.2,310.8 959.5,310.3 958.7,310.7 958.5,309.7 958.9,308.6 959.5,308.4 960.7,309 961,309.4ZM956.3,310 955.8,309.8 956.4,309.8ZM950.8,322.1 950.4,322 950.9,321.7ZM924.9,295.1 926.4,296.8 926.1,298.1 925.6,298 925.3,297.2 924.7,296.8 923.6,295.2 924.5,294.9ZM941.2,318.3 940.4,317.7 941.2,317.9ZM934.8,310.6 934.9,311.1 934,310 934,309.3 934.8,310ZM934,309.1 933.4,309.4 933.3,308.4ZM932.8,307.8 932,307.5 931.9,306.8ZM930.5,305.9 929.4,305.4 928.7,304 928.9,303.2 929.8,303.2 930.9,305.4 930.9,305.8ZM928.2,301.8 927.7,301.8 928.1,300.8 927.7,300 928.5,300.9ZM924.4,293.1 923.7,292.6 924.3,292.7ZM921.5,292.1 919.4,291.1 919.1,290.6 919.7,290.4 921.4,291.6ZM971.3,291.9 971,291.9 971.1,290.8ZM990.5,276.1 990.3,276.3 990.2,275.8 990.9,275.5 990.9,275.9ZM706.7,146 707.2,146.2 705.2,145.8 705,145.4ZM676.4,103.9 675.1,104.4 674.7,103.8 673.5,103.5 674.9,103.4 675.5,103 676.4,103.4 676.7,103.9ZM677.8,104.8 676.9,104.6 677.8,104.5ZM719.4,82.7 719.3,83.4 718.4,82.8ZM689.6,37.8 688,37.4 690,37.7ZM696.8,37 699,37 693,37.2 695,36.8ZM766.8,33.1 765.2,32.8 766.3,32.6 767.7,32.8ZM771.4,33.5 767,33.4 769.8,33ZM708.4,32.9 704.9,33 712.1,32.6ZM792.7,28.2 795.2,28.6 792.9,28.8 793.4,29.2 791.5,29.5 789.4,29.2 785.7,29.4 784.9,29 787.2,29 790.3,28.2ZM782.4,29.6 788.2,30 792.3,30.7 786.3,31.2 780.2,30.6ZM769.2,29.8 767.9,29.6 769.8,29.6ZM795.4,29.9 796.4,30.6 793.1,30.7 790.7,29.9 793.5,29.6ZM812.2,28 807,27.7 812.6,27.8ZM794.3,27.6 793,27.6 793.8,27.2 798,27.2ZM662.5,32.3 660.5,32.4 661,32.1ZM637.5,38 639.4,38.5 640.4,39.2 637.1,38.5 635.4,37.5 635.2,37 636.5,37.2ZM664.1,52 662.7,51.7 663.9,51.6 664.2,51.8ZM777.1,62.5 777.4,62.8 776.7,63.4 775.8,62.7 774.1,62.2 775.9,62ZM848.9,57.1 847,56.6 848,56.2 849.9,56.5 849.1,56.6ZM851.7,55.1 851.1,55.2 851.9,54.9 853.5,54.8ZM858.8,59 856.2,58.9 858.6,57.9 861.2,58.4ZM865,57.6 862.1,57.2 863.9,56.4 865.1,56.9ZM878.5,53.1 876.1,53 878.7,53ZM882.5,51.8 881.3,51.8 882.9,51.6ZM888.8,50.1 890.4,50.2 889.8,50.6 887.5,50.4ZM873.9,48.6 874.1,48.8 873.3,49.2 871.7,48.8 873.1,48.6 873,48.3 873.4,48.3 873.9,48.3ZM921.8,45.7 922,45.8 921,46.3 917.7,46 917.9,45.7ZM921,43.2 917.6,43.3 921.9,42.8ZM898.4,42.7 897.1,42.6 898.9,42.4ZM854.2,34.5 858.6,35 855.5,35 853.5,34.5ZM866.8,30.5 863.3,30.5 864.1,30.1 868.1,30.2ZM905.2,29.5 904.1,29.8 899.7,29.4ZM959,39.6 958.3,39.8 954.7,39.5ZM954.2,39.3 953.4,39.3 954.9,38.9 955.7,39ZM958,42.5 957.6,42.4 958.3,42.2 958.9,42.4ZM974.9,44.6 975.5,45 975.1,45.2 973.2,44.6ZM1000.9,56.4 999.3,56.5 998.8,56.3ZM1015.1,53.8 1014.5,53.6 1015.5,53.7ZM1053.2,48.6 1051.5,48.7 1052.3,47.2 1053.9,48ZM1097.2,44.5 1094.7,44.5 1098,44.1ZM1054,53.6 1051.3,52.5 1053.5,53 1054.2,53.4ZM1059.9,61.6 1059,61.9 1056.9,61.6 1059.4,61.4ZM1135.7,63.9 1135,63.9 1134.8,63.6ZM1164,68.1 1161.2,67.8 1159.3,67.2 1161.2,66.6 1164.7,67.1ZM1145.5,104.7 1144.8,104.8 1145.8,104 1145.9,103.3 1148.6,102.6 1148.7,103.7ZM1160.1,118.1 1160.3,118.3 1158.1,117.1ZM1155.5,117.2 1155.5,117.7 1152.5,115.7 1154.3,115.6 1154.2,116.1ZM1121.4,131.1 1120.6,130.9 1121.5,130.5ZM1119.7,132.3 1118,133.2 1117.5,133 1117.3,132.5 1118.9,132 1119.6,131.1 1120.3,130.8 1120.3,131.5ZM1113.6,137.4 1113.3,137.4 1114.1,137ZM1118.8,130.6 1118.2,130.3 1118.8,130.3ZM1106.7,143.7 1106.1,144 1105.7,143.8 1107.6,142.9ZM1099,147.9 1098.2,148 1099.9,146.6 1101.2,146 1101.8,146ZM1095.3,148.9 1093,150 1092.2,150.1 1090.7,151.5 1089.7,152 1090.8,150.5 1093,149.2 1093.1,148.7 1093.5,149.1 1094.4,149.1 1096,148.3 1096.1,148.8ZM1102,103.3 1101.6,103.2 1102.4,102.9ZM1059.8,116.4 1060.7,116.6 1059.1,117.8 1058.2,117.1 1057.4,117.4 1058.6,116ZM1057.3,116.3 1056.9,116.9 1055.7,116.8ZM1089,154.2 1088.7,154.2 1088.7,154 1089.7,154ZM1087.4,151.7 1088.6,151.9 1086.4,153 1085.3,153.8 1085.2,154.5 1084.8,154.2 1084.9,153.8ZM1014.3,218.3 1013.8,218.8 1013.6,218.5 1014.3,218ZM1013,219.1 1012.3,218.9 1012.6,218.6 1013.1,218.8ZM1018.1,217.5 1017.6,217.6 1017.6,217.1ZM1027.5,211.2 1026.2,211.9 1026,212.8 1025.5,213 1025.8,211.9 1026.5,211.4 1026.4,211 1027,211.1 1027.5,210.4 1027.8,210.6ZM1030,207.6 1029.7,207.6 1029.7,207ZM1031.5,206 1031.2,206.2 1030.5,205.8 1032.3,204.9 1032.4,205.2ZM1035.4,199.1 1034.8,199.1 1034.6,198.7 1035,198.4 1035.5,198.7ZM1036.5,198.7 1036.2,198.5 1036.9,197.2ZM1028.9,190.7 1029.5,190.8 1029.6,191.2 1029,191.3ZM1033.6,192.6 1033.2,192.5 1033.4,191.6 1033.9,191.5 1034,192.2ZM1034.6,191.9 1034.1,191.8 1034.9,191.6ZM1044.6,179.3 1044.1,179.4 1044,179 1044.3,178.9ZM1061.1,173.9 1060.8,173.9 1061.1,173.4 1060.8,173.1 1061.7,172.3 1061.5,173.1 1061.9,173.1ZM1064.9,159.7 1064.8,159.3 1065.2,159.2ZM1070.2,148.9 1070.1,149.1 1069.9,148.4ZM1071,149.6 1070.5,149.3 1070.8,149.2ZM1049.8,185.7 1049.4,186 1048.9,185.7 1050,184.9ZM1030.3,190.5 1030,190.2 1030.4,189.6 1030.6,190ZM1031.6,189.3 1031.2,189.4 1031.9,188.8ZM1032.7,187.5 1032.2,187.5 1032.4,187.1ZM1030.9,186.3 1030.6,186.2 1030.7,185.6 1031.1,185.7ZM1031.3,185.5 1030.9,185.4 1031.1,184.6 1031.5,184.4ZM1040.9,186.8 1041.5,187 1040.7,187.1ZM994.7,218.3 994.8,218.6 994.3,218.5ZM1029.1,184 1028.8,184.2 1028.3,183.8 1029.1,183.3ZM1026.9,184 1026.8,184.3 1026.2,184.2 1026.1,183.8 1026.4,183.6ZM1021.1,189.3 1020.6,189 1021.1,188.5 1023,188.3 1022.9,188.9ZM1020.8,185.4 1020.4,185.2 1021.1,184.9ZM1021.7,174.2 1021.5,174.6 1021.2,174.1ZM1006.2,195 1005.1,194.8 1004,194 1004.9,194.1ZM1007.7,200.1 1006.7,200 1006.6,199.5 1007.6,199.8ZM999.4,215.1 999,215.2 999.1,214.5 999.5,214.7ZM968,229.7 968.4,229.7 968.3,230.1 967.6,230ZM958.7,229.3 958,229.7 958.3,229.1ZM958.4,230.2 958,230.3 958.5,229.9ZM956.8,230.8 956.4,230.6 956.8,230.5ZM946.9,265.4 946.7,266.6 946.2,265.4ZM941.4,260 941,260.1 940.9,259.5ZM946.6,295.6 945.5,295.6 946.1,295.2ZM947.4,290.9 947.1,290.8 947.3,290.4ZM934.3,282.4 934,282.4 934.2,281.8 934.5,282ZM932.8,278.4 933.1,278.8 932.5,279.1 932.2,278.6ZM933.6,268 933.2,268.6 933.1,268.1ZM928,273.7 927.7,274.1 927.7,272.8 928.1,273ZM913,277.2 912.8,277.5 912.2,276.6 912.3,276.1 912.7,275.9ZM912.4,275.5 912.1,275.8 912,275.6ZM911.8,273.1 911.6,273.3 911.6,272.6ZM908.3,264.8 907.9,264.8 907.8,264.2 908.4,263.7 908.6,264.3ZM909,262.1 908.7,262 908.8,261.6ZM910.1,259.9 910.2,260.3 909.9,260ZM909.1,257.1 909,257.3 909,256.8ZM909.1,261.5 908.4,260.4 908.9,259.4 909.3,259.2 909.1,258.2 909.5,255.5 910.2,254.8 910.2,255.9 909.6,256.9 910,258.2 909.5,258.5ZM927.4,263.5 927.6,264.2 926.9,263.7ZM927.3,266.9 927.1,267.1 927.6,266.5ZM928.4,260.3 928.2,259.7 928.7,260.1ZM928.5,260.9 928.4,261.5 928.1,261.4 927.9,260.7ZM926.9,258.7 926.7,259.1 926.5,258.8ZM928,258 928.2,258.4 927.7,258.9 927.7,257.7ZM927.7,256.3 927.7,256.9 927.6,256ZM925.3,245.8 924.9,245.6 925.1,245ZM916,247.3 915.8,247.3 916.1,246.9ZM914.9,246.8 914.7,247.2 914.6,246.7 915.3,246ZM912.3,237.7 911.6,237.1 912.5,237.1ZM911.6,233.7 911.7,234.2 911.4,233.5ZM910,233.6 910.1,233.9 909.7,233ZM912.4,234.8 913.2,235.2 913,235.6 912.5,235.6 912.1,235ZM906.2,227.2 906.1,227.5 906.2,226.9ZM906.5,228.3 906.2,228.2 906.2,227.6 906.4,227.6ZM903.8,226.1 903.5,226.3 903.6,224.9ZM905.2,225.4 904.7,225.1 904.9,224.6ZM902.6,226.4 901.7,226.4 902.3,225.6 901.7,223.9 902,223.8 902.9,225.1ZM866.2,269.8 866.3,270.1 865.8,269.7ZM570.2,63.9 569.7,63.8 572.2,62.9 573.4,62.9 573.3,63.2ZM81.4,236.6 80.4,236.4 80.4,235.4 79.8,234.2 80.6,233.3 80.4,232.8 80.6,232.4 82.7,233.4 84,234.9ZM76,229.3 77.6,229.5 77.1,229.8 75.7,229.6ZM78.4,230.2 79.1,230.2 80,230.8 79.6,231.2 78.6,231.3 78.4,230.7 77.7,230.2 78,229.9ZM66.1,227.2 65.9,227.3 65.9,227 66.5,226.7ZM74,228.5 74.5,229 73,228.9 72.4,228 73.5,227.7ZM68.8,226.9 68,227 67.4,226.5 68.1,225.9 68.8,225.9ZM77.2,230.8 76.8,230.8 76.5,230.3 77.1,230.3ZM1199.1,127 1198.5,127 1198.3,126.7 1198.8,126.6 1199.3,126.8ZM1191.4,127.1 1190.8,127 1192.2,126.3 1192,126.8ZM1179.1,125.5 1178,125.3 1179.3,125ZM1176,123.3 1178.1,123.8 1176.5,124.2 1175,123.5ZM24.2,98.5 25.9,99 23.1,98.4 23.6,98ZM32.8,109.4 32,109.3 32.9,109.2ZM65.6,115.5 65.5,115.8 64.9,115.6ZM64.4,115.6 64.8,115.4 65,116.1 64,116.2 63.9,115.5 64.3,115.3ZM59,117.2 58.6,116.9 59.1,116.7ZM67.1,116.2 65.9,116.9 66.1,116.3 66.9,115.8ZM68.3,116.2 68.2,116.5 67.8,116.4 68.1,115.9ZM30.9,124.7 30.6,124.7 31.4,124.4ZM47.2,119.8 46.5,119.8 46.3,119.5 47,119.3 47.7,119.7ZM48.1,119.5 47.8,119.2 48.6,119.3ZM40.1,122.2 36.4,123.9 37.7,122.6 38.7,122.4 39,121.7 40.6,121.6ZM44.6,120.3 45.4,120 45.9,120.2 44.8,121 45.6,121 44.1,121.7 41.2,122.5 40.6,122.3 42.9,121.6 43.3,121 43.9,121.2 44.2,121 43.1,120.7 43.2,120.2 44.4,120ZM25.1,125.8 24.6,125.8 25.1,125.4 25.6,125.6ZM21.5,126.2 23.3,126.4 20.5,126.5 20,126.3ZM17.7,126.5 15.7,126.6 19,125.9 19.1,125.8 18.5,125.6 19.4,125.3 19.9,125.6 19.4,126 19.6,126.2ZM12.4,127.4 12.2,127.6 12,127.2ZM11.4,127.1 11.9,127.3 11.8,127.5 10.1,128 11,126.7 11.5,126.9ZM13.3,126.7 12.7,126.5 13.1,126.3ZM9.5,127.6 7.8,127.7 9.6,126.9ZM7.1,127.8 6.5,127.8 6.7,127.5 6,127.1 7.9,127.2ZM845.7,477.1 844.9,477.3 844.2,476.6 846.1,477ZM830.9,463.5 830.6,462.9 831.2,463ZM772.8,454.8 772.2,454.6 772.5,454.4ZM726.2,456.5 725.3,456.4 726,456.1ZM692.8,180.2 692.4,180.1 692.4,179.4 693,178.8 694.1,178.6 693.6,179.8ZM690.6,181.8 690.5,182 690.2,181.3 690.7,180.6ZM692.9,178.2 692.6,178 692.9,177.9ZM690.1,176.8 689.7,176.8 689.6,176.4ZM689.8,177.6 690.7,177 691.2,177.1ZM685.2,176.8 684.9,176.9 684.5,176.4 685.1,176ZM684.3,176.4 683.7,176.6 684.1,176.2ZM684.9,178.7 684.6,178.8 684.7,178.4ZM689.4,174 690.2,174.3 689.5,174.5 688.6,174.3ZM686.8,174.9 687,174.6 687.8,174.4ZM686.2,177.4 685.8,177.4 686.9,177ZM688.2,178 687.6,178.2 687.9,177.9ZM681.2,174.7 681,174.9 681.3,174.4ZM681.8,177.5 681.8,177.7 681.1,177.8ZM683.3,174.1 683.2,174.4 682.3,173.5 683.2,173.7ZM684.2,174.7 683.9,174.8 683.3,174.4ZM687,172.6 686.7,172.8 686.3,172.5 686.6,172.2 686.2,171.4 687.2,171.5ZM688,168.9 688.6,169.6 688.6,169.9 688.3,169.8 688.5,170 687.2,169.9 687,169.7 687.6,169.3 686.9,169.7 686.1,169.3 687.2,168.8ZM679.3,169.6 678.9,169.7 678.6,169.3ZM682.2,170.6 681.8,170.7 681.6,170.1ZM684.8,166.7 684.5,167.3 684.2,167 683.5,167.2 683.5,166.7ZM682.6,164.6 682.2,164.7 681.7,164.4 682.4,164ZM686.6,166.2 685.6,166.2 686.4,165.9ZM546.3,263.1 545.9,263 546.4,262.7ZM545.4,234.3 545.2,234.6 545.1,234.3 545.5,233.8ZM542.7,190.4 544.4,190.8 543.3,191.1 542.6,190.8ZM547,263.1 546.8,263.1 546.9,262.7ZM545.6,205.4 545.3,206.2 544.5,206.6 543.6,205.5 546.3,204.7ZM554.3,203.6 553.8,203.8 554,203.1 555.1,202.5 555.1,203.3ZM552.7,206.1 552.2,206.5 551.7,206.3 552.6,205.9 553.3,204.3 553.8,204.2 553.6,205.8ZM558.2,275.2 556.8,274.8 557.9,274.5 558.3,274.7ZM548.7,206.2 548.5,207.3 547.8,207.5 547.3,207 547.7,206.2ZM548.2,261.5 547.9,261.6 548.4,261.2ZM516.1,243.5 515.6,243.5 515.5,243 516.6,242.7 516.7,243ZM517,243.9 516.4,243.9 516.9,243.6ZM542.7,206.6 542.3,206.3 542.5,206 543,206.3ZM547,261.8 546.6,261.7 546.8,261.3ZM546.7,260.4 546.5,260.8 546.2,260.4ZM540.4,207.3 540.1,207.8 539.5,207.5ZM523.6,245.9 524.4,246.1 524.3,246.5 523.5,246.5ZM519,250.5 518.5,250.6 518.3,250.1 518.9,249.9ZM540.6,205 540,204.1 540.2,203.9 540.7,203.8 540.9,204.3ZM519.7,244.6 519.9,244.8 519.2,244.7 518.9,245 518.7,244.6ZM523.7,244.5 523.4,244.3 523.6,243.9ZM522.7,249.5 522.6,248.9 522.9,249.1ZM521.9,250 521.7,250.3 521,250.1 520.7,249.7 520.8,248.9ZM748.3,340.3 748.3,341.2 747.4,340.6ZM746,341 746.2,341.2 745.5,341.1 745.4,340.8ZM750.6,343.3 750.2,343 750.3,342.2 750.7,342.5ZM744.9,339.7 744.1,339.2 744.3,337.9 744.6,338ZM732.4,326.6 732,326.5 733,325.5ZM731.7,320.6 731.9,321.3 731.6,321.5 730.6,320.6 731,319.1ZM792.2,368.3 791.1,368.1 791.4,367.3 792.2,366.6 792.6,367.4ZM786,371.1 784.5,370.9 784.1,370.2 784.4,369.7 785.5,369.7 786.1,370.5ZM761.1,344.5 760.7,344.6 760.6,344.2 761,344ZM766.5,356.3 766.1,357 766.7,355.7ZM581,353.3 580.7,353.3 581,353ZM732.9,316.4 732.5,318.1 732.2,317.9 732.2,316.4ZM785.1,315.6 785.1,316 784.6,315.4 784.9,315.2ZM629.1,287.5 629.7,287.5 629.8,287.9 629,289.3 628.2,289.1 628.2,288.5ZM622.2,299.6 621.7,299.8 621.6,299.2 622.3,298.7 622.5,299.2ZM624.7,294.8 624.4,294.7 624.7,294.3ZM624.3,285.3 623.8,285.3 624.1,284.9ZM452.9,377.1 452.1,377.2 452.5,376.9ZM438.1,388 437.8,387.6 438.2,387.2ZM438.4,392.6 438.2,392.7 438.2,391.9 438.6,391.3ZM449.1,379.6 448.5,379.7 449,379.1ZM637.6,184.2 637.1,184.4 637.5,183.9ZM636.5,187.6 635.7,187.5 635.8,187 636.7,187.3ZM585.3,119.4 584,119.8 585.3,118.6 585.5,119.1ZM583,115.2 582.2,115.1 582.1,114.4 582.7,114.4ZM580.7,112.2 579,112.4 579.5,111.7 578.9,111.4 579.7,111.2 580.8,111.7ZM579.6,113.6 579.7,114.5 579,114.6 579,114.1 578.4,114.3 578.6,113.8ZM580.1,114 579.8,113.7 580.9,112.9ZM596.5,98.3 596.1,98 596.4,97.6 596.7,97.7ZM595.6,98.2 596.5,98.5 595.7,100.4 595.7,99.5 594.5,99.1 595.4,98.9 594.8,98.4 595.5,98ZM597.4,97.3 597.2,97.7 596.9,97.7 596.9,97.3ZM586,122.3 586.5,122.3 585.4,122.9 584.8,122.5 584.8,122 585.6,121.9ZM591.5,102.6 591.1,102.6 592,102.3ZM590.2,104.2 589.9,103.9 590.3,103.9ZM589.8,103.2 590.8,103.5 589.4,103.6 588.8,103.3 589.2,102.9ZM577.7,95.2 576.9,94.6 577.5,94.8ZM576,92.9 576.4,93.1 575.3,92.9ZM577.9,92.6 577.8,93 577.2,92.9 577.6,93.5 576.1,92.4ZM578.6,92.5 578.2,92.6 578.2,92.1ZM579.3,105.5 578.2,106.4 578.6,106.6 576.8,107.5 576.4,107.3 577.1,106.9 576.5,106.7 576.7,106.5 576.4,106.3 576.6,105.9 577.6,106 577.4,105.7 579.2,105ZM579.1,110.1 578.6,109.9 578.9,109.8ZM579.5,108.3 579.5,109 581.1,109.2 580,109.9 579.9,109.3 578.9,109.3 577.5,108.5 578.8,107.8ZM576,107.7 576.4,107.9 576.1,108.2 575,108ZM575.8,109.6 575.4,109.6 575.3,108.7 575.8,108.8ZM566.8,120.3 565.8,120.1 566.7,120ZM673.3,98.9 672.7,98.7 672.8,98.4ZM666.6,98.8 667.5,99.1 666.8,99.7 665.8,99.7 665.6,99.1 666.2,99.3 666.1,98.7ZM670.7,89.2 671.4,89.2 670.8,89.5 670.3,89.1ZM663.9,106.9 663.5,107 664.4,106.8ZM655.1,112.4 654.7,112.3 654.7,111.4 656.7,108.9 657.1,108.9ZM650.3,116.6 648.9,116.3 649,115.9 649.2,115.7 650.4,116.2ZM645.7,118.7 645.7,119.1 644.9,118.9 644.5,119.2 643.9,118.8 643.9,118.2 644.7,117.7 645.5,118.1 645.3,118.5ZM641.8,116.8 640.4,117 640.9,116.5ZM642.2,114.7 641.7,114.6 642.1,114.4ZM637.9,117 639.1,117.3 639.2,117.7 638.2,117.9 636.8,117.4 636.9,116.9ZM633.5,117 632.7,117 632.6,116.5ZM635.8,117.5 635.4,117.2 636.5,116.1ZM635.4,114.1 635.1,114.1 635.2,113.4 635.5,113.7ZM637.6,118.6 636.7,118.4 636.9,118.2ZM636.8,109.2 636.2,109.1 637.2,108.9ZM627.7,117.4 628,116.5 627.9,117 628.8,117ZM596.1,147 596,147.3 595.4,146.5ZM596.4,131 595.8,131.4 594.8,131.1 595.6,130.8ZM616.3,123.1 615.7,123.2 616.3,122.7ZM634.7,157.1 634.7,157.6 633.7,157.4ZM628.3,169.8 628.1,170.1 627.9,169.7ZM627.6,163.2 627.4,163.3 627.7,162.9ZM614.3,167.2 612.9,166.8 612.8,166.5 614.1,166.6ZM604.8,170.3 604.1,170.3 604.5,169.7 605.4,169.7ZM496.2,168.6 495.7,168.7 495.8,168.3ZM509.7,171.2 509,171.1 508.7,170.8 509.6,170.7ZM504.5,171.6 503.9,171.3 504.3,171.2ZM506.2,171.8 506.5,172 505.2,172 504.8,171.6ZM514.5,173.9 516.1,173.9 515.2,174.3 514.2,174.1 513.8,173.7ZM648.6,180.5 648.1,180.6 647.8,180.1ZM649.4,150.1 648.1,149.7 648.6,149.3ZM649.4,150.8 648.9,150.7 649.2,150.5ZM651.2,153.4 651.5,153.7 650.9,153.3ZM648.3,151.1 647.7,150.3 647.8,149.5 648.2,150.1ZM658.7,157.4 659.1,157.7 657.8,157.4ZM668.7,172.1 669.2,173.1 668.4,173 668.2,172.6 667.8,172.7 668.5,171.8ZM669.6,174 670,174.3 669.4,174.5 668.7,173.8 669,173.6ZM669,171.3 668.5,171.4 669,170.5ZM666.9,168.6 666.3,168.5 665.5,167.4 666.4,167.4 666.2,167.8ZM676.8,179.4 676.4,179.3 676.5,178.7ZM613.2,127.5 613.6,127.8 612.3,127.6ZM430,68.2 429.2,68.2 428.8,67.2 429.7,66.9 431.1,67.2 430.3,67.5ZM476.6,81.6 476,81.6 475.9,81 476.8,81.1ZM421.5,63.2 420.1,62.9 421.4,62.3 421.9,62.8ZM416.6,57.4 414.8,58.1 412.6,57.6ZM427.7,63.8 426.2,63.7 426.8,63.4 428,63.8ZM445.8,97.4 445.4,97.8 444,97.4 446,96.9ZM179.7,135.5 179.8,135.8 179.2,135.7 179.3,135.4ZM192,142 191.6,142.1 191.7,141.7ZM190.7,137.8 190.4,138 190,137.8ZM190,138.3 189.5,138.3 189.5,138ZM191.4,139.5 192.1,140.3 190.9,139.2 191.2,138.7 191.5,139 191,139.2ZM186.2,134.9 184.5,134.1 185.3,134.2ZM188.5,137.5 188.3,137.5 188.1,136.9ZM183.4,133.2 183.4,132.6 183.6,133.1ZM177.9,134.6 176.9,134.3 176.9,133.9 177.5,133.9ZM182.7,133 182.1,132.3 182.3,132 183,132.4ZM205.5,190.6 205.1,190.5 204.7,190ZM199.9,186.9 199.2,186.6 199.8,186.6 200.1,186.8ZM200.4,186.4 201.5,186.6 200.6,186.8ZM205.5,188.7 205.7,189 205.2,188.9 204.8,188.5ZM352.9,167.7 352.5,168.2 353,167.5ZM384.2,192.4 383.8,192.4 384.4,192.1ZM365,162.1 363.9,162.1 364.6,161.8ZM362.5,161.7 362.2,161.8 362.6,161.2ZM366.7,162.4 365.9,162.4 366.5,162ZM348.2,182.5 347.7,182.6 348.2,182.4 348.3,180.8ZM275.5,209 275.4,209.2 276.5,207.3ZM276.1,212.8 275.3,210.6 275.4,209.3ZM317,201.2 316.3,201.2 317.5,200.9ZM302.6,199.7 302.2,199.8 302.7,199.4ZM294,201.7 293.3,201.3 293.7,201.2 294.2,201.4ZM341.1,219.2 340.8,219.5 341.1,219.6 341.3,219.3 341.5,219.5 341.4,220.9 340.8,220.8 340,219.3ZM341.1,226.8 340.3,226.4 341.2,226.5ZM339.9,225.7 339.1,225.3 339.5,225.2ZM337.9,224.8 339.1,225.1 337.7,224.9ZM342.6,213.7 342,213.3 342.5,212.8 342.5,211.5 341.6,210.5 340.2,210.3 341.6,210.3 343.1,211.6 343.2,212.2 342.8,212.5ZM353.1,224.3 352.4,224.3 352.3,223.9ZM351.9,219.8 351.5,220.1 351.6,219.6ZM356.6,229.4 356.1,230.1 354.4,230.1 354.4,229.7 354.9,229.4 355.9,229.5 356.5,229ZM352.6,226 352.4,226.1 353.6,224.9 353.5,224.3 353.8,224.2 353.9,224.9ZM344.5,215 346.2,216.2 346.1,217.8 345.6,217.3 346,217.3 346.1,216.3 345.4,215.6 344.1,215.2 344.3,214.8ZM347.8,221.8 346.5,221.3 346.6,221.1ZM350.5,223.7 350.1,223.1 349.3,222.8 349.6,222.4 348.9,221.1ZM349,219.3 348.3,219.5 348.6,219.1 347.6,217.7ZM340.4,226.2 339.9,226 340,225.7ZM340.9,217.6 340.8,218.5 339.9,219 339.5,218.4 338.5,217.9 339.2,217.8 339,217.5 339.5,216 340.1,216.4ZM328.1,218 327.9,218 328.1,217.7ZM332.7,209.1 332.8,209.3 331.9,207.2ZM324.8,228.1 323.5,228.5 322.7,228 323.4,228 323.1,227.4 323.4,226.9 324.3,227ZM338.4,210.9 340.3,211 337.5,211.7 336.7,211 337.3,211.4 337.9,211.1 338,210.7ZM332.1,216.2 331.4,216.8 332.5,215.5ZM307.2,241.9 306.9,242.4 307.2,241.5ZM294.4,237.7 293.9,237.7 294.9,237.5ZM328.8,235.5 329.6,235.6 328.7,235.7ZM310.2,232.3 310.1,231.7 310.8,231.4ZM397,253.9 396.8,254.3 396.4,253.8 397,253ZM397.2,251.7 396.5,251.8 396.6,251.3 396.2,251.2 396,250.5 396.9,250.8ZM396.6,266.2 393.6,266.4 395,265.8 395.1,264.7 394.5,264.3 396.9,263.9 396.6,264.4ZM372.6,259.5 372.5,259.9 372.1,259ZM392.8,244.2 392.6,244.3 392.7,244ZM401.7,256.4 401.3,256.3 401.2,255.7 401.9,256.2ZM387.2,262.9 387.3,263.3 386.9,263.7 385.3,263.4 386,263 386.6,263.3ZM394.3,260 394.1,260 394.3,259.4 394.6,259.3ZM395.9,247 395.6,247 395.8,246.6ZM394.3,243.2 393.8,243.3 393.7,243 393.9,242.8ZM395.7,249.2 395.4,249.2 395.1,247.9 395.7,248.2ZM395.6,245.9 394.9,245.9 395.1,245 396.1,245.8ZM394.7,246.6 394.4,246.8 394.1,246.5 394.2,245.5 394.8,245.8ZM396.1,256.1 395.8,255.7 396.2,255.5ZM356.5,225.2 357.5,225.6 356.1,225.4ZM370.8,259.8 370,259.5 369.5,258.7ZM358.9,227.2 359.5,227.4 358.9,227.5ZM63.6,104.7 63.1,104.8 62.9,104.4 64.3,104ZM90,109.6 89,110 88.8,109.8 89,109.4 90.3,109.5ZM91.7,105 91.2,104.9 92.1,104.6ZM81.4,113.9 80.9,113.9 81.4,113.6ZM84.4,111.9 84.1,111.9 85.2,111.4ZM86,111.6 85.6,111.4 86.3,111.3ZM112,98.5 113,98.6 111.3,99.1 111,98.7ZM107.5,100.6 107.1,100.6 109.4,98.8 110.1,99ZM106.6,99.8 105.8,99.8 106.4,99.5 107,99.7ZM107.8,98.5 107.3,99.4 107,99 107.4,98.5ZM106.9,97.2 106.3,97.2 106.5,96.9ZM157.1,117 157.9,117 157.6,117.7 156.6,117.2 155.2,115.7 156.3,116ZM153.4,110.5 154.2,111.2 153.8,111.4 153.5,112.9 152.7,113.1 152.7,112 153.1,111.8 152.4,111.4 152.1,110.5 152.9,110.2ZM155.6,114.9 154.5,115.8 154.5,115.3 154.2,115ZM162.2,116.4 162.6,117 161.4,116.6 161.4,115.8 162,116ZM157.5,111.6 156.8,111.4 157.2,110.7 158.1,111.4ZM159.6,113 159.6,113.5 158.8,113.5 158.5,113.1 157.8,113.1 157.7,112.7 158.7,111.7 159.8,112.5ZM157.4,112.5 156.5,112.1 157.9,111.9 157.8,112.3ZM152.3,105.9 151.1,105.7 151.6,105.6ZM170.2,125 169.5,124.6 169.1,124 170,124.5ZM163.6,118.4 163.6,117.9 164.1,118ZM165.9,120.1 165.4,120.5 164.3,120.3 165.2,119.7ZM167.2,122.8 164.9,121.5 165.4,121.3 166.9,121.9 167.5,122.5ZM173.6,128.4 173,128.3 172.9,127.8 173.3,127.7ZM172.1,125.3 171.8,125.4 171.9,124.3 172.5,124.1ZM169.4,122.9 168.9,122.9 169.2,122.2ZM136.5,68.1 135.7,68 137.1,68ZM396.7,270.4 396.4,270.2 396.9,269.8 397.1,270.2ZM332.9,309.9 332.4,310 332.6,309.2 333.1,308.9 333.6,309.1ZM427.2,304.8 426.9,304.8 427.7,303.6 427.7,302.9 428.2,302.2 429.2,301.8 429.5,302.2 429.1,303.4ZM337,295.8 336.7,295.7 337,295.5ZM397.3,269.5 396.9,269.6 397.5,269.3ZM451.7,309.8 451.3,310.1 451.7,309.1ZM470.9,343.7 471.1,342.9 471.3,343.3ZM470.3,344.9 470.1,345.1 469.9,344.8 470.3,344.7ZM450.4,304.4 449.9,304.6 450.1,304.2ZM434.2,299.1 433.6,300.1 432.2,299.9 432.4,299.2ZM432.3,293.5 431.8,293.6 431.7,292.9 432.2,292.9ZM431.2,300.4 430.2,301.1 429.9,300.8 430.5,300.2ZM435.2,300.4 433.9,300.3 435,299.7 435.4,300ZM431.9,299.5 431.9,300 431.3,299.8 432.1,298 432.2,299.1ZM432.8,298.7 432.5,298.8 432.4,298.3 433.1,297.9ZM298.9,302.6 298.2,302.3 298.2,301.9 299.1,301.6 299.4,302.2ZM301.9,303 301.3,303 302.4,302.3ZM328,275.6 327.2,275.2 327.3,274.7 327.6,274.6ZM295.2,301.5 294.6,301.5 294.5,300.9 295.1,300.9ZM298.6,304.5 298.3,304.3 298.4,304.1ZM295.8,299.9 297.3,302.5 297,303.1 296.2,303.4 295.3,303.3 295,302.9 296.3,301.9 295.4,301 295.2,300.1 294.7,300 295.5,299.6ZM298.1,301.1 297.1,300.9 297.4,300.5ZM235.7,390.5 235.2,390.6 235.4,390.2 235.9,390.3ZM245,228 244.6,228.1 244.5,227.7ZM230.3,237.5 229.8,237.4 230,237.1ZM231.4,216.7 231.5,217 231,216.4ZM222.8,203.2 221.7,202.3 221.4,201.4 221.9,201.7 222.1,202.2 222.7,202.3ZM216.1,206.4 215.5,206.3 215.9,205.4ZM227.7,218.7 226.6,218.2 227.1,218.2ZM229.7,213.3 229.3,213.9 229.4,213.2ZM226,203.3 225.7,204.1 225,203.8 225.3,202.7 225.7,202.5ZM226.5,218.2 225.7,217.4 226.1,215.7 226,217.2ZM1156.6,450.6 1156.7,451 1156.3,450.8ZM1009.8,275.3 1009.3,275.6 1009.4,275.2ZM1015.4,261.7 1014.9,261.7 1014.5,261.1 1015,261ZM1012.1,317.6 1011.9,317.9 1011.8,317.6ZM1002.6,323.7 1002.1,323.7 1002.1,323.4ZM1009.9,328.5 1009.6,328.6 1010,328.2 1010.5,328.3ZM991.9,327.9 991.6,327.3 992.2,327.2ZM833.4,78.3 832.8,78.4 831.6,77.6 833.6,77.7 833.7,78.1ZM922.8,46 922.5,46 922.8,45.5 923.5,45.7ZM933.8,34.6 933.1,34.7 933.2,34.4 934.3,34.4ZM1138.2,70.3 1138.2,70 1137.1,69.6 1137.2,68.9 1136.9,68.6 1138.4,67.9 1138.7,68.3 1137.8,68.8ZM1021.4,178.4 1021.1,178.4 1021.1,178ZM1004.2,206.4 1003.8,206.5 1003.8,206.2 1004,206ZM976,228 975.7,227.7 975.9,227.4 976.2,227.5ZM975.5,227.9 975.1,227.9 975.5,227.6ZM980,226 979.5,225.9 980.1,225.6ZM622.4,121.4 622.1,121.4 622.7,121.2ZM311.4,63.3 314.5,62.8 316.4,62.8 316.7,63.2 317.3,63.2 317.7,61.2 315.5,61 313.6,60 315.6,59.2 319.1,59.9 317.2,59 317.9,58.7 315.5,58.6 314.5,57.6 314.8,57.1 315.8,56.8 319.1,57.3 315.2,56.3 316.6,55.5 318.6,55.1 320.7,55.3 320.3,54.9 322,54.6 324.5,54.2 328,54.3 328.9,54.7 329.5,55.6 331.3,56.3 331.4,56.9 332.4,57.4 329.2,59 331.3,58.5 330.2,59.3 331,59.7 330.3,59.8 330.2,60.3 332.7,59.3 333.7,59.4 333,58.9 333.9,58.5 334.7,59 335.6,58.7 336.7,59.1 336.6,59.9 338,60.4 337.1,59.7 337.7,58.8 341.6,59.4 339,58.8 338.4,58.4 338.6,58.1 340.8,57.6 343.7,57.6 347.7,58.1 349,58.4 349.8,58.9 349.8,59.2 346.9,60.9 349.5,59.8 352.4,59.9 352.6,60.2 352.3,60.5 349.3,61 351,61.1 350,62.6 351.7,61.2 353.8,60.8 354.3,60.9 352.7,62 354.3,61.4 356.1,62.4 355.7,61.5 357,61.1 361.2,61.6 362.7,62.4 361.7,63 360.2,63 357.9,63.9 359,63.9 360.9,63.2 362.1,63.4 363.9,63 364.4,63.2 364.5,63.7 364.1,64 360.4,65.2 360.9,65.3 361.9,64.8 362.4,65 361.9,66.2 363.4,64.7 366.4,63.9 371.7,64.6 372.1,64.9 371.7,65.3 366.5,66.5 370.7,66 370.9,66.2 370,66.7 370.9,66.9 372.6,66.3 372.2,66.1 372.9,65.6 373.8,65.7 375.5,66.6 376,67.5 373.3,67.4 369.2,68.3 371.6,68.1 375.5,68.4 377.7,69.1 377.3,69.5 373.5,69.2 369.9,69.7 371.9,69.4 374.2,69.9 373.7,70.7 368.9,70.5 372.6,71 373.5,71.6 377.6,71.8 376.6,72.2 377.2,72.6 376.9,73.1 377.6,72.9 377.8,73.2 377.9,72.6 379.3,72.4 379.1,73.2 378.2,73.8 378.7,73.9 380.2,73.1 380.1,73.5 380.5,73.6 381.6,73.4 381.5,74.1 382,74.4 381.9,73.7 383.4,73.2 383.9,73.4 383.2,73.7 383.3,74 384.5,73.9 387.2,74.8 386.4,75 386.6,75.5 384.3,75.5 384.7,75.6 387.2,75.8 388,75.4 389.9,75.9 387.7,77.3 390.1,76.8 392.1,77 392.9,76.5 395.7,77.8 394.9,78.1 393.7,77.7 392.9,77.9 394.7,78.6 393.8,79 391.5,78.6 392,78.9 391.6,79.2 393.4,79.9 391.3,79.9 392.1,80.6 391.1,81.2 389.4,81.1 388.5,80.5 388.6,81 387.8,81.1 388.9,81.3 388.8,82.6 388,83.6 387,83 386.2,83.1 385.5,82.8 385.8,82 384.8,82.9 382,80.8 385.2,78.9 383.3,79.7 380.6,80 380.5,79.7 381.1,79.3 379.8,79.6 378.4,79.1 376.7,77.9 376.8,78.2 376.4,78.2 375.6,78.1 376,78.6 375.9,79 373.7,78.4 374.3,79.1 376.1,79.9 375.5,80.2 373.9,80.1 371.8,79.2 370.8,79.3 372.6,79.7 372.7,80.4 373.8,80.8 373.5,81.5 374.8,81.2 376.3,81.9 375.5,82.2 377.2,83.1 377.7,83.9 377.9,83.3 379.3,83.8 379,84.1 379.3,84.3 380.2,83.7 381.9,84.2 382.4,84.6 381.6,85 383.1,85.2 382.6,85.7 381.4,85.7 382.2,85.9 382.8,86.6 384.4,86.6 384,86.9 384.7,87 385.3,87.6 384.8,87.7 385,89.1 384.5,89.2 382.7,87.5 383.3,88.9 383.1,89.1 384.4,90.3 382.8,90.2 383.2,91 383,91.2 379.3,89.6 379.2,90 378.6,89.9 377.8,89.1 377.7,89.8 373.7,87.6 374.3,88.6 371.7,87.6 370.3,87.7 372.9,89.4 374.4,89.7 374.2,90 377.9,91.3 379.1,92.3 380.1,92.6 379.6,93 379.8,93.6 378.9,93.8 375.2,92.8 371.2,92.4 369.6,91.9 368,90.8 365.9,90.8 363,90 363.5,89.6 362.2,89.8 360,88.6 361.3,88.5 362.1,88.1 360.5,87.6 359,87.6 359.4,87 358.3,87.3 357.7,86.6 355.2,85.3 355.8,84.7 353.6,84.7 353.1,85.3 352.9,84.6 351.8,84.5 351.1,83.9 350.3,84.1 351.2,84.8 351,85 347.6,84.9 347.4,85.4 343.8,85.9 340.7,85.4 339.4,84.6 339.8,83.4 342.1,82.7 341.8,82.1 342.2,81.8 347.2,82.6 348.3,83.1 348,83.6 348.5,83.9 348.8,83.3 347.3,82.3 349.4,82.4 353.4,81.6 354.8,81.7 354.2,80.8 351.9,79.4 356.6,77.6 357.4,76.6 359.3,75.8 357.6,74 355.6,72.4 355.7,72.1 354.5,72.4 353.9,72.1 353.8,71 352.9,71 353.4,71.5 351.9,71.4 351,70.6 350.3,70.6 350.9,70.3 350.2,70.1 350.9,69.8 350.5,69.8 349.3,70.3 348.3,70.2 344.7,71 344.8,70 346.8,69.9 347.8,69.3 344.9,68.3 345.1,67.9 345.9,67.8 345,67.7 344.2,68.1 343,67.9 343.8,67.4 341.4,67.2 340.8,65.9 339.1,65.9 336.4,64.7 335.3,65.3 337.3,66.1 337.3,66.6 336.4,66.9 334.9,67 327.8,66.4 329.9,67 330.5,67.4 330.3,67.6 328.1,66.9 325.7,67.2 322.8,66.6 320.5,66.8 315.2,66.3 314.1,66.5 312.3,66.2 311.7,65.5 312,65.1 307,65.8 303.8,64.9 301.8,63.1 307.2,63.5 309.5,63.3 307.1,62.6 301,61.9 300.5,61.7 299.9,60.2 301.1,59.5 300.5,59.2 300.6,58.4 302.1,57.3 302.6,56.3 304.3,55.3 307.6,54.3 310.8,53.9 316.6,54.1 316.8,54.4 313,55.8 311.1,57.5 312.3,58.5 312.2,59.6 312.6,60.3 316.6,62.2ZM368.4,23.3 378.6,23.6 371.8,24.5 382.3,24 383.7,23.7 385,24.1 388.3,24 387.9,24.3 389.7,24.8 389.2,25.2 394.3,25 396,25.5 392.7,26.5 385.2,27.5 377.9,27.9 377,28.4 371,29 384.1,28.4 371.2,31.1 368.2,32.1 364.3,31.5 366,32.4 365.8,32.6 359.8,32.9 364.8,33.1 362.1,33.6 363,33.8 362,34.1 358.5,34.4 352,33.8 351.1,33.9 355.1,34.1 356,34.7 355.1,35 348.3,35.3 343.7,35 348,35.9 351.7,35.9 351.6,36.5 338.1,36.4 340.4,36.9 345.8,36.6 351.9,37.6 350.4,38.2 345.3,38.3 349.4,38.9 346.8,40 340,40.2 339.7,41.6 338.4,42.1 331.4,42.3 327.8,41.6 329.1,42.1 326.5,42.3 327.5,42.7 329.6,42.4 332.6,42.8 335,42.7 335.5,42.8 335.6,43.4 335.9,43.5 337.4,43.7 339,43.4 340,43.8 340.1,44.2 339.1,44.8 335,45.6 330.7,46.1 330,46 330.6,45.4 330.1,45.1 327.6,45 324.9,44.3 325.9,45.1 320.4,45.2 319.3,44.4 319.1,45.5 315.5,45.6 312.9,45.2 311.8,44.7 311.1,45.4 308.8,45.2 308.4,44.7 308.3,45.4 305.3,45.3 305,44.1 304.6,44.5 304.8,45.3 301.4,45 301.7,43.9 304.8,43.1 310.6,42.7 307.7,41.9 306.4,40.9 306.6,40.7 310.8,40.5 312.8,40.8 314.7,41.8 318.4,42.1 321.3,41.9 323.7,40.9 324.7,40 320.7,41.6 317.1,41.7 315.7,41.5 315.7,40.8 314.8,40.2 317.9,39.3 319.3,39.4 317,39.2 317.4,38.2 316.6,39 314.7,39.6 312.6,39.7 313.6,38.9 310.3,39.6 308.2,39.4 308.4,38.6 310.6,37.4 316.7,37 322.4,37.4 327.5,36.7 325.2,37 318.6,36.7 318.1,36.4 321.4,36.5 315.8,34.5 311.9,33.8 311.3,32.9 311.7,32.5 320.9,32.6 327.7,34.4 331.7,34.6 332.9,34.4 330,34.4 323.4,32.3 343.8,30.5 337.6,30.2 339,29.4 343.7,28.6 336,29.6 334.1,30.5 330,31.2 323.7,31.4 325.9,30.8 316.2,31.6 311.3,31.2 315.8,30 322.4,29.5 314.1,29.9 307.6,31.1 302.5,30.3 311.7,29.9 316.9,29 309.1,29.7 301.3,29.9 300.1,29.6 302.6,29.2 301.1,28.9 301.9,28.7 308,28.2 305.1,28.1 299,28.7 298,28.6 300.6,27.9 294.4,27.9 296.9,27.2 306.5,26.3 309.9,26.8 311.2,26.5 316.5,26.7 311.3,25.9 317,25.2 321.4,25.6 324.6,26.4 325.6,26.4 324.2,26 324.9,25.8 335.3,27.2 325.2,25.3 327.7,24.9 326.3,24.6 330.6,24.7 329.4,24.2 330,24.1 337.5,24.4 332.8,23.6 333.7,23.5 341.7,23.7 346.6,24.9 348.1,24.6 342.9,23.3 352,23.3 357.8,24.3 355.2,23.5 359.8,23 363.5,23.7 361.9,23.3 366.8,22.9ZM285.6,60.8 287.3,60.8 287.5,61.2 289.9,62.2 290.4,63.1 290.1,63.8 292.1,64.6 293.2,65.7 294.1,65.6 294.8,66.1 293.8,66.2 292.3,65.9 291.6,66.3 293.4,66.5 290.4,67.8 292.3,67.8 293.6,68.2 296,67.9 295.2,68.2 298.6,68.5 297.7,68.6 297,69.1 295.9,69 297.5,69.6 298.4,70.4 298.1,71.8 299.2,72.4 300.3,71.7 301.1,70 302.4,69.1 303.1,69.1 306.5,70.6 307.2,72.3 305.5,72.4 305.6,73.5 306,74.1 308.3,75.5 308.8,76.1 311.5,75.1 312,74 313.5,73.1 314.4,71.1 315,70.8 317.1,70.8 316.3,70.5 317.1,69.8 315.4,69.2 315,67.2 318.9,67.2 321.1,67.7 325.4,67.9 324.2,68.4 325.6,68.6 325.9,69.2 328.7,69.4 328.9,69.6 326.8,70.4 328.7,70.5 329.2,70.9 329.1,71.1 327,71.8 324.8,71.8 325.9,72.8 326.6,72.7 326.5,73.6 329,75 328.4,76.4 326.9,76.8 325.8,77.5 322,78.8 321.4,78.7 320,77.6 318.9,77.4 319.1,77.2 318.2,76.8 317.2,76.6 316.3,77 317.5,76.9 319.3,77.7 320.6,79 320.4,79.3 319,79 317.9,79.3 314.7,78.1 311,78.3 311,78.8 313.5,79.6 309.7,81.9 308.5,82.2 306.8,82.2 304.2,81.1 300.8,80.2 300.2,80.2 300.4,80.4 295.2,80.2 296.5,80.6 296.7,80.3 300.3,80.7 303.4,82.2 309.9,82.7 309.9,83.1 309.1,83.9 306.3,86.1 303.9,86.7 302.7,86.3 302.9,86.8 301.3,86.6 300.6,86.1 299.9,86.2 300.5,86.8 299.4,86.7 300,87.3 299.5,87.7 297.3,88.1 293.4,87.3 292.2,87.4 287.7,86.2 288.1,87.1 289.1,87.2 288.7,86.8 292.8,87.7 291.8,88.1 293.9,87.7 297.6,89 297.4,90.1 295.2,90.7 292.1,90.6 292.3,91 293.5,91.4 291.5,91.5 290.8,92.1 291.6,92.8 289.3,92.1 290.3,92.6 289.8,93.1 288.8,93.2 288.9,93.6 288.1,93.5 289,94.1 287,95.1 287,95.5 286.4,95.7 286.4,96.2 285,98 284.1,98.3 284.5,98.6 284,100.2 284,102.4 283.5,103.1 285.7,104.3 285.6,105.7 286.3,104.2 289.4,104.2 291.9,108.9 290.7,110.3 296.3,109.2 298,109.3 303.9,110.6 306.4,111.8 308.4,113.3 314.4,114.7 315.9,115.5 315.4,116.4 316.5,115.7 320.3,115.6 323.4,115.9 325.4,116.4 325.9,117.3 325.3,119.2 326.2,120.6 326.1,122.5 325.7,123.2 328,125.2 328,125.6 327.2,125.9 328.4,126 331.1,127.5 331.9,128.7 330.5,129.6 331.7,129 333,129.1 335.5,130.8 334.3,129.6 334.4,128.8 335,128.1 335.7,127.9 336.5,128.5 337,129.3 337.6,128.3 336.7,127.4 338.5,125.8 337.5,124.5 337.6,123.8 337,123.2 336.3,121.1 336.8,120.6 336.4,120.2 336.7,120 335.9,119.7 336.2,119.5 335.5,119.1 334.3,117.8 340.7,115.7 344.1,113.3 344.9,111.7 344.8,109.4 343.7,107.5 341.5,105.9 338.3,104.5 338.6,103.7 340.8,102.1 340.5,101.7 340.9,101.1 342.2,101.4 341.7,101.1 342.2,100.7 342.4,99.9 341.4,99.7 341.8,99.5 341.1,98.6 341.7,98.2 340.7,97.9 341.3,97.2 339.4,97.3 340.8,96.1 340.9,95.2 341.6,94.8 339.9,93.9 339.6,92.4 342.1,91.4 347.7,92.5 347.4,92.7 348.9,92.3 351.2,92.9 351.2,92.6 354.3,91.8 357.7,92.9 357.9,93.2 357.4,93.9 358.3,93.6 359.2,93.9 359.9,94.4 359.3,94.7 360.4,94.4 361.2,94.6 360.5,95.2 361.2,95.3 360.9,95.5 361.9,96.1 365.7,96.4 366.7,97.1 367.6,97 367.9,96.5 368.4,96.6 368.7,97.2 367.5,98.4 367.9,99.3 367.8,99.7 364.5,99.9 367.6,100.3 368.1,101.1 367.7,102.2 368.9,102.3 368.2,103.8 367.8,103.9 367.4,103.5 366.2,104.1 367.4,104.4 369.1,103.7 371,103.7 372.1,104.2 372.6,105.1 372.1,106.1 369.9,107 372,106.5 373.3,105 373.7,105.7 373.1,106.2 374.1,105.3 374.4,106.7 374.8,106 377.6,105 378.8,104 379.7,104.5 380,105.2 380.3,104.8 379.9,103.9 380.5,103.8 380.3,103.6 380.9,103.3 382.1,103.1 381,102.6 381.6,102.2 382,102.3 381.7,101.8 383.2,102 382,101.5 381.7,101.2 381.9,100.7 383.2,100.8 382.8,100.3 383.9,98.9 385,99.1 385.3,99.4 384.1,100 385.7,99.8 386.1,100.1 385.9,100.9 386.5,100.6 387.5,101.6 386.8,102.1 387.4,102.4 388.2,102.2 388.6,102.7 386.8,103.2 389.2,103.1 389.1,103.8 389.8,103.7 390.4,104.4 388.2,105.6 389.3,105.1 391.4,105.1 390.6,106 389.1,106.6 391.7,106.2 392.3,106.8 393.5,107 393.4,108 391.7,108.4 393.6,108.6 393.8,108.8 393.4,109.2 395.6,110 395.4,111.1 391.7,110.7 394.2,111.6 393.3,111.8 393.5,111.9 395.2,112.1 394.3,112.6 395.5,112.6 395.7,113.2 395.2,113.3 396.4,113.8 397.5,113.5 398.1,114.2 398.9,114.1 398.6,114.5 399.4,115.1 397.9,116.5 400.8,115.6 401,116 401.9,116.1 400.5,117.3 402.5,116 403.3,116.2 404.1,117.2 405.3,117.4 406.8,117.1 407.2,117.6 408.7,118 407.7,118.7 405.2,119.2 404.6,119.8 400.6,120.6 399.5,121.3 398.7,121.2 399.7,121.7 398.9,122.4 404.5,120.1 406.9,119.7 405.6,119.6 405.6,119.3 408.6,119.5 409.6,120.7 408.3,121.3 408.9,121.8 410.5,120.9 411.6,120.8 413.4,121.8 414,122.6 413.7,123.3 414,124.5 412.3,124.9 414.2,125.1 414.1,125.5 413.3,125.4 414.4,126 410.1,128.5 405,129 402.8,130.7 399.7,132.5 394.3,133 393.6,132.6 390.9,132.3 382.4,132.3 378.3,132.6 376.9,133.4 375.4,135.5 372.4,136 372.6,136.2 370.2,137.2 367.8,139.3 363.3,138.5 367.4,139.7 366.7,140.9 362.4,144 359.3,144.8 356.7,146 355.1,147.5 354.3,147.6 353.2,148.3 352.3,148.2 353.3,148.6 353.4,148.8 351,150 354.8,148.6 356.1,146.6 359.6,144.8 364.9,143.2 368.4,140.1 370.6,138.8 378,136.2 381.6,135.8 384.8,136.3 385.9,137.1 386,137.3 385,137.2 385.8,137.7 385.8,138.2 385.5,138.6 382.5,139.9 380.2,139.4 377.7,139.9 378.8,139.8 380.5,140.3 381.3,141.1 383.3,140.5 383.2,140.7 384.3,140.9 383.6,142.1 382.3,143 383.9,143.1 383.6,143.7 384.9,145.9 386.9,146.1 387.2,146.3 386.5,146.6 389,147.5 391,147.5 390.8,147.8 391.7,147.9 393.5,147.1 394.1,147.8 395,147.7 395.5,148.1 395.7,148.5 395.1,148.8 396.6,149 389,151.2 388,151.1 388,151.7 386.7,151.2 386.3,151.7 386.1,151.4 385.7,151.5 385.7,152.2 381.7,154.9 380.9,154.8 380.4,154 379.6,154 379.4,152.9 380.4,151.4 379.5,151.9 379.7,151.7 383.7,149.6 385.2,149.1 385.2,148.9 385.6,149 385.5,149.5 386.2,149.9 386.1,149.5 386.4,149.3 388.8,148.8 383.8,148.8 385.6,147.2 385.1,147.3 384.6,146.8 384.7,147.3 384.1,147.9 380.4,149.3 379.6,148.9 379.9,148.6 379.4,148.9 379.5,149.2 378.5,149.7 377.1,149.8 376.3,149.4 376.3,150.4 376.7,150.6 376,151.1 373.9,151.4 373.1,152.1 372.8,151.7 371.8,151.6 371.6,152.5 370.6,152.2 371,151.9 370.7,151.8 370.8,151.4 370.1,151.9 369.8,153 369.2,153.4 368.3,153.7 368.1,153.4 367.9,153.7 367.8,153.4 367.6,153.8 367.3,153.6 367.3,154.1 366.8,153.8 366.1,154.1 363.9,157.2 364.6,157.9 363.2,158.9 364.2,159.2 365.2,160.8 366.7,160.6 365.9,159.7 366.3,159.7 366.7,160.1 366.8,161.1 364.5,161.6 364.3,161 362.8,161.7 362.8,160.8 362.4,161.1 362,160.7 361.6,162.1 356.9,162.4 353.4,164.2 353.8,163.1 353.4,162.5 353.6,163.6 352.5,164.9 353.4,165.3 353.1,167.4 353.1,166.7 351.9,168.7 350.3,170.2 350.3,169.5 348.3,168.4 348.6,167.4 349.8,166.7 348.5,167.4 348,167.9 348.1,168.4 349,170.1 349.7,170.7 349.4,171.4 349.8,171.4 349.9,171.9 346.9,176.2 346.7,175.3 347.8,173.5 347.2,173.4 347.3,173 346.9,172.8 347.1,172.1 346.5,172.4 345.8,171.9 345.8,171.3 346.6,171.2 346,170.8 345.5,171 346.1,170.5 345.6,170.3 346.2,169.7 345.9,169.8 345.9,169.4 346.4,168.8 347.1,168.7 346.7,168.6 347.1,168.3 346.5,168.1 346.3,168.6 345.8,168.5 345.7,168.9 345.6,168.7 345.3,169.3 344.8,169.1 345.2,169.6 345.1,169.9 344.8,169.8 345,171.6 345.4,172.1 344.8,171.9 344.4,171.3 344.4,171.5 345.5,173 343.8,172 343.7,172.4 343.3,171.8 342.6,172 343.2,170.4 342.3,172 343.2,172.1 343.6,172.7 345.8,173.7 345.5,174.4 345,174.4 343,172.8 344.8,174.4 345.6,174.8 345.4,174.9 345.8,175 345.8,175.5 345.3,175.4 345.2,175.8 344.1,175 345.7,176.5 345.3,176.7 344.6,175.9 342.5,175.6 344.4,176.1 345,177 346.7,177 348.2,180.6 346.8,177.8 346.7,178.4 347.3,179.6 346.2,179.1 346.2,179.5 345.8,179.4 345.9,179.6 344.8,179.9 344.2,179.2 344.2,180.1 346.4,180.1 346.4,181 347.2,180.1 347.5,180.5 347.4,181.2 346.1,182.2 345,182 344.7,181.6 344.2,181.9 343.2,181.6 345,182.4 344.1,183.4 343.1,182.8 343.4,183.2 344.2,183.5 345.1,183.4 345.5,183.5 345.2,183.9 342.3,184.7 342,184.2 342.1,184.9 340.8,185.7 340.2,186.9 340.2,186.1 340,187 338.6,186.9 337.2,187.6 336,189.2 335.9,188.7 335.7,189.5 334,190.7 333.6,190.6 333.5,191.1 332.1,191.7 331.2,191.6 331.8,191.9 331.4,192.4 330.7,191.8 331,192.6 330.3,193.5 329.6,193.7 329.8,194 329.1,194.9 329.4,194.9 328.7,195.5 329,195.8 328.5,196.2 328.3,197.3 329.2,200.7 331.6,205 331.4,205.8 331.8,207 331.3,206.1 331.3,204.9 331,205.5 331,204.7 330.5,204.1 333.2,210.6 332.9,213.9 331.7,215.9 329.6,216.2 329.5,215.6 330.2,215.8 329.6,215.4 328.8,213.9 327.6,213.4 326.8,211.7 327.2,211 326.5,211.5 326.6,210.1 325.7,210.4 324.3,208.3 325.3,207.2 324.5,206.7 324.5,207.6 323.9,207.2 324.5,203.7 321,200.2 319.9,199.7 319,199.8 318.7,200.3 315.6,201.1 315.3,200.8 315.3,200.5 315.6,200.8 315.5,200.4 314.4,199.6 314.7,199 314.1,199.4 311.8,198.7 312.9,198.6 312.5,198.4 309.3,198.9 310,198.6 310,198.1 309.4,198.2 309.1,198.9 308.4,199 308.5,198.7 307.9,199.1 306.6,199.2 307.4,199 306.6,197.7 306.2,198.8 303.6,198.6 302.3,198.8 301.4,199.4 299.6,198.8 298.9,199.1 298.6,199.5 299.4,199.9 300.9,199.4 301.1,199.6 300.6,200 301.2,200.3 302,199.8 302.2,200.6 300.9,201.3 301.6,201.9 303.3,202.7 302.8,203.3 302.5,203.1 302.1,203.4 301.9,202.7 299.5,201.5 299.8,201.9 299.5,202.9 298.3,202.3 297.5,202.9 295.7,202.4 296.2,202.3 295.8,201.5 295,201.5 293.7,200.5 292.9,201 293.1,201.4 292.5,201.5 289.4,200.7 287.2,200.9 287.1,200.6 287.4,200.2 287.2,200.1 286.8,200.6 287,201 284.1,202.1 284.9,201.5 284.1,201.5 284.2,200.8 283.3,201 283.7,202.1 282.4,203.5 280.5,204.5 279.2,205 280,204.6 278.5,204.7 277.9,204.3 278.6,205.1 277.7,205.5 277.4,205.3 277.2,206 276.1,206.2 276.2,206.5 276.6,206.4 276.4,206.7 275.2,207.2 275.7,207.8 275.2,208.9 274.1,208.5 274.4,209 275,209.2 274.8,210.1 275.2,211.7 276.2,213.2 274.4,218.7 274.2,223.5 273.8,224.6 274.1,226.3 275.6,228.1 275.3,229.1 275.4,228.1 274.2,226.6 276,230.9 278.5,233.8 279,235.5 280.7,237.3 280.3,237.3 281.2,237.7 280.9,237.4 282.7,237.7 284,238.3 285.1,239.4 288.2,238.6 290.4,238.4 291.9,237.7 293.4,237.6 293.7,237.9 293.6,238.2 294.9,238.5 295.7,237.9 295.5,237 295.1,237.2 295.2,237 297.5,235.5 297.7,234.2 298.4,233.5 298.4,231.5 298.8,230 300.6,229.1 305.1,228.1 306.6,228 309.2,228.5 309.4,228.2 308.8,228.1 309.9,228 310.6,228.6 310.6,230 308.6,232.6 308.5,233.8 307.7,234.5 307.8,234.8 308.6,234.7 307.8,235.5 307.8,235.8 308.3,235.7 307.2,239.1 306.5,238.3 306.6,237.2 306,237.6 305.5,238.8 306.2,238.8 306.4,239.2 305.8,241.3 306,241.6 305.6,244.6 303.7,246.6 303.7,247 304.7,247.5 304.7,246.8 306.2,247.7 307.7,247 308.4,247.4 310.3,247.5 312.1,247.4 313.5,246.8 313.4,246.6 315.1,247 316.8,246.7 318.1,247.3 318.6,247.2 318.3,247.1 319.1,247.3 320.8,248.6 320.1,248.3 319.6,248.4 319.7,248.7 320.2,248.7 320.8,249.3 321.7,249.3 321.2,248.8 322.1,249.2 322.8,250 322.4,250.6 322.2,250.3 322,250.6 322.3,250.8 322.7,252.2 321.7,254.2 321.4,255.6 321.6,258.6 321.2,258.5 321.4,257.6 320.8,258.3 321.2,259 321.1,259.9 320.8,259.8 320.6,260.5 321,260.6 321.2,261.2 320.4,262.3 322.2,265.6 324.1,267.8 325.4,268.6 325.5,269.3 326,269.4 325.9,269.9 326.4,270.2 327.4,270.1 327,269.5 328.2,270.6 329.8,270.6 332.9,269.3 334.7,268 336.3,268.2 336.9,268.6 338.3,268.6 340.6,269.8 343.8,273 343.7,273.5 344,273.6 344.1,272.3 343.6,271.4 345.7,270 346.6,268.8 347.9,268.5 347.7,267.6 348.2,266 347.6,266.2 349.2,264.1 350.5,263 352.2,263.3 351.6,263.8 352,264.1 352.9,262.3 355.6,262.3 357.6,261 359.1,260.4 359.5,259.4 361.3,258.6 362.5,258.9 362.9,259.8 362,260.8 360.1,261.4 360.5,262.7 361.2,263.3 360.9,263.4 361.4,264.5 359.6,267.3 361.3,269.8 362.5,269.5 363,268.8 363.2,267.6 361.7,264.9 361.8,263.5 365.9,262.1 366.3,261.6 367.3,261.8 367.3,261.1 366,261.3 365.7,260.4 366,259.7 366.7,259.4 367.1,259.8 367.9,261.7 370.6,261.9 372,262.8 372.3,264.4 372.9,265 379.2,264.6 380.5,265.8 382.9,266.4 383.8,266.3 386,265.1 387.6,265 385.8,264.9 385.7,264.5 393.7,264.2 392.1,264.8 390.3,264.9 391,265.7 390.9,266.5 391.5,266 392.3,267.4 392.6,267.1 392.8,267.3 392.8,266.7 393.1,266.7 394.2,267.9 394.1,267.3 394.7,267 397.4,268.8 396.6,269.5 395.8,271.3 394.6,271.3 395.7,272 397.3,271.4 399.4,271.3 402.7,273.1 404,274.2 405.1,275.6 404.4,278.7 405.3,277.2 406.7,277.4 408.2,278.9 409.2,279.4 409.4,281.6 410.1,280 412.5,280.4 413.7,281 413.9,280.1 418.8,280.3 419.8,280.6 419.5,282.1 420.5,280.7 421.8,281.5 423.7,281.9 425.7,283.5 425.6,284.1 425.9,283.8 426.5,284.3 426.7,285.5 427.2,284.5 427.8,286.5 428.2,285.6 429.3,286.4 431,292.9 431.8,293.9 433.5,294.5 433.7,296.1 432.4,297.2 430.8,299.3 429.1,300.3 426.7,304.6 425.9,304.5 424.5,305.2 426,305.5 426.8,305.3 430.4,303.1 430.5,303.5 430.3,303.7 431,305.9 432,306.7 433.3,306.1 434.3,306.4 435.6,305.8 434.5,308.9 435.1,308.3 436,306.4 436.7,306.1 437.6,305 438.5,305.4 438.8,304.9 438.4,304.6 438.5,303.8 439.6,302.5 441.5,302.2 441.9,302.6 442,302.1 448.5,304.5 448.9,305.7 449.7,304.9 450.9,305.8 450.7,306 451.2,305.8 451.5,306.8 450.8,307.6 451.1,307.9 451.9,307.2 452.1,307.9 451.6,308 451.4,308.6 450.9,310.7 451.9,309.8 452.6,308.2 453,308.3 452.7,309.4 453.6,308.6 455.1,308.3 455.4,307.9 456.9,308.2 459.2,309.3 460.4,309.2 461.7,309.7 465.1,309.3 466.8,309.5 471.7,312.4 473.2,314.1 474.6,315.3 475.7,315.7 476.1,316.4 478,317 480.1,316.8 481.7,317.2 482.5,318.6 483.9,323.4 483.9,326.6 482.2,330.8 480.8,332.3 480.4,332.3 480.4,332.8 478.7,334.9 477.4,335.6 476.1,336.9 475.5,338 475.5,337.5 474.4,340.3 472.5,342.8 471.7,343.2 471.6,342.5 471,342.1 470.5,342.6 470.8,343 469.7,345.3 470,345.4 469.8,346.8 470.2,346.8 469.8,348.8 470.4,352.9 469.3,357.3 469.5,359 467.8,360.8 467.4,365.2 466.7,365.8 465.3,368.6 464,369.7 463.5,370.8 463.2,371.7 463.3,373.3 461,374.4 460.1,375.3 460.2,376 459.9,376.5 456.8,376.6 456.2,375.8 455.9,376 455.9,376.6 453.7,377 453.4,376.9 454.4,376.7 453.8,376.4 451.2,376.9 451.1,377.4 451.4,377.6 448.9,378.7 448.5,379.3 446.8,379.3 443.8,380.8 440,383.5 440.2,383.9 439.3,384.7 439.4,384.4 438.7,384.2 438.4,384.8 437.6,384.6 437.7,385 438.7,385.3 437.8,386.1 438.1,386.5 437.9,387.3 437.5,387.6 437.8,388 438.2,390.7 437.9,393.6 437.3,395.3 435.8,396.2 434.2,397.9 432.3,401.4 430.3,404.2 426.5,407 426.5,406.1 427.7,405.9 429.1,404.9 429.5,403.7 430.1,403.6 430.2,403 431,402.3 430.9,401.4 431.4,401.5 431.5,400.8 429.9,401.2 429,400.1 429.1,400.8 429.5,401.2 429.1,402.5 428.8,402.2 428.3,403.7 426.8,404.6 426,406.3 426.2,407.2 424.5,410.5 421.9,412.6 420.7,414.6 419.4,415.6 417,416.4 414.4,415.9 412.7,416.4 410.5,415.6 409.4,414.8 407.2,414.9 405.3,413 405.2,412.4 405.5,410.6 406.4,409.9 406,408.2 406.1,409.9 405.3,410.4 404.8,412.2 405.4,414 404.9,414.3 405.7,415.6 408.2,416.7 409.4,417.9 408.7,419.7 409.7,421 410.9,421.3 410.9,423.2 408.7,425.8 408.2,427 406.1,428.1 400.6,429.5 396.3,430 393.8,429.9 392.2,429.3 392.3,430.8 393.2,431.2 392.7,431.3 393.1,431.5 392.9,432.8 392.4,433 392,434 392,434.9 392.5,435.6 392,436.3 390.1,437 387.9,437.2 383.8,436 383.8,435.8 383.1,436 382.8,437 383.4,440.3 384.9,440.8 384.8,441.4 385.3,441.4 386.3,441.3 386.5,440.9 385.9,440.7 387.3,440.4 387.9,440.9 387.9,442.3 387.7,442.7 386.6,442.9 385,441.7 383.4,442.2 383.2,442.5 385.6,443.2 383.9,444 382.5,445.2 382.4,447.6 382.1,448.3 381.2,448.9 381.2,450 379.4,449.9 376.9,450.9 374.7,453.5 375,454.8 377.4,456.7 380.5,457.2 380.9,457.8 380.7,458.6 379.2,459.4 380.2,459.4 380.6,459.8 375.1,463.2 374.4,464.2 374.1,466.2 373.6,466.6 372.5,467 371.1,465.8 371.1,466.5 370.1,466.7 371.3,466.7 371.9,467.2 370.2,467.9 369.5,469.5 368.8,470.1 369.3,470 369.8,471.8 368.4,471.9 370.1,472.3 372,474.4 369.2,474 367.9,474.9 364,475.9 363.4,477.9 363.3,479.3 362.3,479.6 359.4,478.8 358.6,477.8 359,477.5 360.2,477.4 360.6,478 360.4,478.4 360.7,478.3 360.9,477.4 362.4,476.8 362.8,476.3 362.6,476 362,475.9 359.1,477.1 358.2,478.2 356.5,477.5 356.9,477.1 357,476.2 357.6,475.9 358.5,476 359.6,475.5 361.6,475.4 359.2,475.1 358.5,475.4 357.6,475.1 356.3,476.9 355.5,476.8 354.5,476.1 355.9,475.7 356.4,475.1 356.3,475 355.9,475.4 354.7,475.6 353.3,475.5 353.2,474.7 352.8,474.6 352.3,473.7 353.9,474.1 354.3,474 354.4,473.6 355.8,473.9 357.3,473.2 358.1,474 357.6,474.5 358.3,474.2 357.9,473.4 358.4,472.8 358.2,472.4 356.1,471.5 358,472.7 354.9,473.5 354.2,472.7 352.7,472.3 353.1,471.9 353.6,472.1 353.5,470.9 350.6,470.2 349.7,468.9 351,468.9 350.7,468.2 351.2,467.9 352.1,468.3 352.9,469.4 354,469.8 354.2,469 354.6,468.8 354.5,468.3 353.4,469.4 352.7,468.7 352.7,468.3 353.5,468.4 351.2,467.3 352.2,466.6 353.5,466.6 352.3,465.9 352.4,465.3 353.9,465.4 353,464.8 353.6,463.4 353.2,463.4 352.6,465 352.1,464.7 352.2,462 353.3,461.6 351.8,461.5 351.4,460 353.8,460.1 354.9,460.7 355.4,460.5 354.6,460 354.3,458.9 353.5,459.8 352.6,459.9 351.2,459 351.6,458.6 352.5,458.9 352.9,458.6 351.7,458.1 352.8,457.3 352.8,456.6 352.3,456 351.8,455.9 351.6,456.3 350,455.8 350.1,455 348.2,455.7 348.7,456.2 348.6,456.4 347.9,456.2 347.6,455.7 350.3,453.9 349.8,452.9 352.8,452.6 352.9,451.7 353.5,451.3 353.9,451.5 353.1,453.2 353.3,453.5 352,454.1 353.4,453.8 353.7,452.8 354.2,452.7 354.3,453.6 353.5,455.1 353.8,455.2 354.5,454.3 354.7,453 354.7,452.6 354.1,452.3 354.2,451.6 355.8,451.2 356.9,451.5 355.9,450.9 355.2,450.8 355.3,450.3 355.5,449.9 357.5,449.1 357.7,448.6 357.8,448.1 355.8,447.2 355.9,446.3 356.4,446.2 356.7,445.4 356.4,444.4 357.1,443.5 357.5,443.5 357.2,442.2 357.4,441.7 357.9,441.7 357.4,440.9 357.9,440.7 358.6,441.3 358.3,439.9 357.5,440 357.3,439.7 358.8,438.8 358.9,438.3 358.2,439 356.8,438.4 355.9,439.3 354.6,439.2 354.2,439.1 354.6,438.6 354,438.4 353.4,437.1 354.4,433.2 355.3,432.6 355.9,430.7 354.9,428.4 355.1,426.8 354.5,425.7 354.5,424.5 354.7,424 355.9,423.9 356.3,422.3 356.6,422.1 357.4,419.9 358,419.2 357.9,418.6 359.3,417 360,413.9 361.1,412.2 360.9,410.3 361.8,408.9 361,402.1 361.1,401.1 362,400.5 362.3,398.8 361.6,396.4 362.7,394.6 364.5,387.8 364.3,385.9 365.2,384.2 364.8,382.1 365.4,378.6 364.7,377.5 364.8,376.9 365.6,376.2 366.4,371.6 366,369.1 366.2,366 365.5,361.3 362.2,358.9 361.6,357.6 358.4,355.7 354.2,354 349.7,351.4 348.2,349.7 346.9,348.8 345.4,346.2 345.8,346 345.9,344.6 343.9,341.2 342.8,340.2 342.6,338.9 341.2,337.6 340.9,336.1 339.4,333.6 337.5,328.7 335.4,326.1 333.4,322.6 329.5,320.2 329.5,319.6 330.2,319.5 330.4,318.8 328.9,315.6 329.2,314.1 330.7,312.4 333.2,310.8 334.2,308.6 333.9,306.9 333.6,308.5 333.2,308.5 333.3,307.8 332.4,309 330.1,307.3 330.8,306.9 330.8,306.4 330.3,303.6 331.5,302.8 331.8,302 332.4,302.1 331.7,301.2 333.2,299.5 333,297.4 334.2,296.7 337,296 337.1,295.1 336.6,294.6 337.4,293.8 338.1,294.1 338,292.1 338.6,291.7 339.8,291.6 340.6,290.9 341.1,290.4 341,289.9 342.1,288.8 343.1,287 342.5,287 342.4,286.5 342.1,286.9 342,285.8 341.6,286 342.2,285.3 342.4,284.3 342.1,282.3 341.6,281.5 342.5,280.7 341.8,279.4 342.1,278.1 339.4,274.9 338.6,273.1 339,273 339.5,272 340.8,272.9 339.7,271.7 339.3,272 338.7,271.6 338.6,272.1 338.3,271.2 336.8,270.2 335.2,270 334.4,270.5 333.9,271.2 334.2,271.3 331.8,272.6 331.8,273.1 333.3,275 331.9,275.8 330.5,275.9 329.8,273.7 329.1,274.6 328.3,274.3 327.6,272.9 326.1,272.7 325.9,272.3 324.4,272.3 323.8,272.5 323.7,273.1 322.4,271.1 321.8,271 322.4,272 321.3,271.7 320.9,271.3 321.3,270.7 320.9,269.5 318.1,268.1 317.6,267 315.9,265.9 315.9,266.3 317,267.3 316.4,268 315.6,267.3 314.6,267 313.8,265.7 314.5,264.5 314.4,264.2 313.6,263.7 314.2,263 311.8,260.9 310.5,259.2 307.8,257 308,256.5 308.9,256.8 308.4,255.5 307.3,255.3 307.3,255.7 306.6,256.1 304.4,255.7 305,256.1 302.4,255.1 300.7,254.8 298.4,253.7 295.4,253.4 292.5,251.4 286.9,246.5 285.4,245.7 285.2,245.9 286.7,246.6 284.5,246 284.6,245.5 284,245.7 283.7,245.3 283.3,245.7 284,246 282.9,246.1 281.8,246.8 278.3,247.8 276.1,247 274.2,246.8 271.6,245.7 270.8,244.9 267.7,244.3 263.8,242.7 261.3,241.2 260.3,240.1 257.7,239.8 255.2,238.9 253.6,237.2 250.2,235.6 248.4,233.4 247.8,232 249.1,231.4 248.9,230.8 248.3,230.6 249.2,229.6 249.3,228.4 248.6,227.9 247.8,226.7 247.8,225.6 247.4,224.6 245.3,222.7 243.5,220.4 240.8,218.4 241.6,218.8 241.6,218.4 240.2,218 239.1,216.4 239.8,216.4 237.7,215.4 237.4,214.9 236.6,215.1 236.4,214.8 237,214.2 236,214.7 235.4,214.2 235.2,213.2 236,212.3 236.3,212.5 235.7,211.6 235.1,211 234.2,211 233.5,209.7 231.7,208.9 231.3,207.8 231.6,207.1 229.6,206.8 226.1,203.3 225.9,202.4 225.4,202.2 223.1,197.8 222.9,196.5 223.2,196.1 221.3,195.5 220.8,194.8 220.2,194.6 219.5,195 216.9,193.7 217.4,194.5 217.1,196.1 218.2,199.9 220.8,202.1 221.7,203.6 222.1,203.5 222.6,204 223,205 223.8,205.3 224.2,207.2 225.6,208.3 226,209.4 226.7,209.7 227.1,211.1 227.7,211.4 227.3,210.4 228.1,211 229,214 229.9,214.9 231,217.1 231.1,218.9 232.1,219.7 232.5,218.9 235.3,221.7 235,222.8 233.3,223.7 232.1,221.3 227.7,218.1 227.3,218.2 226.4,217.2 226.4,214.8 225.4,212.6 223.3,211.4 222.8,210.2 222.4,210.7 221.3,210.9 220.5,210.1 218.5,209.3 218.2,208.6 216.7,207.5 216.5,207.2 218.1,207.4 219,207.1 219,207.4 219.8,207.7 219.5,206.9 219.1,206.9 219.8,205.2 216.9,202.2 214.4,200.8 214,200.1 213.9,199 213.3,198.6 213.1,197.3 212.3,196.8 212.2,196 211.1,194.8 210.9,194.2 211.3,193.8 210.5,193.3 209.8,192.2 208.4,189 206.4,187.6 205.3,187.5 205,186.6 202.9,186.3 201.3,185.3 198.4,185.1 197.9,184.7 197.8,182.9 197.1,182.6 197,181.9 195.7,181.1 193.7,178.9 193.6,178.1 194,177.2 192.8,176.7 192,176 191.7,174.9 191.8,174 193.1,175.1 192,173.5 192.3,173.3 194.9,173.1 192,172.9 191.7,173 191.6,173.9 190.2,173.1 190,173.4 190.1,172.6 190.4,172.9 190.3,172.7 187.7,170.3 187.2,167.4 185.5,165.4 186.4,161.8 184.9,157.3 185.5,155.5 186,155.3 185.7,155.3 186.2,154.4 186.9,148.1 186.7,145.9 189.3,146.2 188.5,145.8 186.4,145.7 186.5,144.6 186.8,145.2 187,144.5 186.3,143.8 187.2,143.5 186.3,143.2 186.2,143.5 185.4,141.1 184.5,140.1 184.3,138.7 186.7,139.4 190.1,139.8 190.7,139.5 191.1,140.4 189.8,141.5 189.5,142.1 190.3,142 189.8,141.8 191.6,140.3 191.6,140.8 191.1,141.3 191.5,141.8 191.4,142.4 191,142.3 190.8,142.6 190.6,142.2 189.9,142.9 191.2,142.9 192.2,142.1 192,140.7 192.5,140 191.9,139.4 192,139.7 191.7,139.6 191.6,139.2 192,139 191.1,138.5 191.7,138.3 191.5,137.5 191,137.4 190.6,136.6 190.1,136.4 189.7,136.7 189.7,136.2 189.3,136.2 189.2,135.8 190.2,135.7 190.4,135.3 189.1,135.5 189.4,134.4 188.9,135.1 188.2,135.3 186.8,134.9 186.5,134.5 186.7,134.2 187.3,134.7 188.1,134.4 187.1,134.2 187,133.4 187.4,133 187.1,132.8 186.8,132.7 187.1,133.1 186.8,133.7 186.2,134 185.3,134.1 184.3,133.5 183.1,131.9 183.8,131.2 183.8,130.4 183.1,131.6 181.7,131.7 181.5,131.2 181.2,131.8 179.7,131.7 178.5,131.4 180.3,131 178.3,131.1 178.8,130.5 178.3,130.4 178.3,129.8 177.9,130.3 176.5,130.4 174.3,129.5 174.4,128.9 175.3,128 177.7,127.7 175.5,127.6 174.4,128.4 173.8,127.8 174.2,126.7 173.8,126.7 174,126 175.2,125.5 175.9,125.3 177.6,126.5 176,125.1 176.8,124.3 176.6,123.9 176.4,124.5 173.9,125.8 173,127.4 172.1,126.1 173.2,125.6 173.2,125.2 173.5,124.8 172.4,125.5 173.2,123.6 172.1,123.9 171.6,122.9 169.7,122.1 169.4,121.6 169.9,121 170.5,121 170.3,121.5 171.5,121.9 172.9,121.9 173.6,122.4 172.6,121.7 171.1,121.5 170.8,120.8 171.6,120.5 171,120.3 170.1,120.5 169.3,121.2 169.1,121.9 168.1,122.5 167,121.5 165.5,120.9 166.5,119.6 167.9,119.2 166.4,119.4 165.2,118.6 165.5,117.8 168.1,115.1 167.7,115.2 167.3,114.8 167.2,115.6 166.5,116.5 166.6,113.7 166.2,114.5 166.5,115.7 166,116.8 164.9,117.5 163.8,117.3 163.2,116.1 164.2,115.6 163.8,115.5 163.6,114.2 162.9,113.5 163.2,113 160.7,113.7 160.2,114.8 159.6,114.8 159.3,114.2 160.5,112.8 161.5,112.6 160.4,112.5 159.4,111.9 158.4,111.2 158.4,110.8 157.3,110.3 157.3,109.8 155.1,109.4 155.2,108.9 154.5,107.9 154.8,107.7 156.3,108.1 154.9,107.2 156,107.1 154.8,106.9 154.3,107.2 153.2,106.4 153.2,105.7 153.7,104.9 152.6,105.9 151.1,105.4 149.6,103.9 148.8,101.9 148.4,102.3 148.7,102.6 148.3,102.7 149.7,105.8 148.1,105.3 147,105.3 147.1,104.7 146.5,103.9 147.2,103.7 146.6,103.8 146.2,103.2 146.3,103.9 145.9,104.1 143.4,103.2 143.5,103.6 143.1,103.8 144.6,104 145.3,104.3 145.1,104.6 145.9,104.7 146.5,105.2 146.4,105.5 144.6,105.9 141.5,104.7 138.3,102.8 134,101.5 135,101 134.7,100.5 135,100.2 135.6,100.4 135.7,101.3 135.9,100.6 136.7,100.5 135.2,100 131.9,101 128.6,100.3 129,100 128.6,99.6 128.5,99.9 127.8,100.1 123.5,99.7 119.5,99.9 119.7,99.7 119.4,99.5 117,98.9 117.7,97.8 115.8,98.7 113.7,98.4 114.4,97.8 111.4,97.6 112,97.3 111.2,97 111.3,96.5 112.4,96.3 111.4,96.2 108.8,97 108.1,96.7 107.3,97 106.7,96.8 107.5,95.9 105.5,96.5 105.3,96.6 106,96.6 105.5,97.2 104.8,97.2 105.8,97.7 104.5,98.4 106.3,98.1 106.8,98.4 106.1,98.7 106,99.4 105.2,100 102.4,100 102,99.6 101.3,100.8 101,100.3 100.7,100.8 100,100.7 100.1,101 99.3,101.4 98,101.5 96.9,102.5 96.1,102.3 94.2,102.7 93.5,102.4 93.8,102 95.3,101.6 96.5,100.8 95.2,101.2 93.8,100.7 95.3,99.1 95.6,97.5 98.5,96.6 103.1,97.1 99.8,96.1 102.2,95 101.2,95 100.1,95.7 98,95.7 94.7,96.7 94.1,97.1 94.2,97.5 92.4,98.2 92.5,98.6 91.5,99.1 89.9,99 91.1,99.6 91.1,100 89.3,100.5 89.9,100.7 89.7,101 88.8,101.1 88.6,100.9 87.8,101.2 86.4,102.1 86.1,102.8 88.6,103.5 88.9,103.7 88.5,104.2 85.7,105.7 86,105.7 85.8,106.1 83.3,106.6 80.7,108.1 78.5,108.8 78.7,109.3 77.9,110 75.2,110.7 74.7,111.2 73.1,111.5 73.6,111.6 72,111.9 71.5,112.3 72.4,112.7 71.7,113.1 71.4,112.7 70.7,113.4 68.3,114 67.8,114.6 67.7,113.9 67.4,113.9 65,114.9 62.7,115.4 61.8,115.4 62,114.9 62.7,114.9 61.6,114.6 59.8,116.2 58.7,116.5 57.9,115.8 57.8,116.7 57.1,116.8 56.3,116.5 56.2,116.9 55.5,117.2 55.7,116.3 57,116 59.5,114.3 61,113.6 62.6,113.3 63.7,113.4 63.3,113.7 64,114.2 64.3,113.8 65.7,114 64.9,113.3 65.7,112.3 70.3,110.4 71.1,110.7 71.1,109.9 72.3,109 73.8,108.2 75.1,108.3 74.3,107.7 74.6,106.5 74.8,106.2 76,106 75,105.8 74.9,105.3 76.8,104.2 76.5,104.1 77.3,102.9 76.2,103.7 72.7,104.6 71.7,103.8 71.9,103.3 73.1,103.4 71.9,103 71.1,103.6 70.6,103.4 70.7,105.2 70.2,105.3 67.8,103.6 66.9,103.9 65.5,103.2 62.5,104 62.1,104.4 59.5,104.5 60.9,104 60.7,103.3 61.2,103 60.1,102.8 59.9,102.4 60.6,101.4 59.2,99.4 58.6,99.1 59.5,98 60.2,97.7 59.5,97.7 57.7,99.1 58.2,99.3 58.1,100 53.6,100.6 51.1,99 49.8,98.6 49.9,98.3 48.8,98.2 50.6,97 52.3,97.4 52.1,98 53.3,97.4 54.2,98 55.3,97.5 53.6,97.2 54.7,97 49.6,96.9 49.4,96.8 50.4,96.3 48.9,96 49.1,95.8 48.7,96 48.7,96.3 48.1,96.3 47.7,95.7 47.1,95.5 47.2,94.9 46.4,95 46.1,94.5 47.3,94.3 46.4,94 48,93.8 47.6,93.5 47.6,93 49.4,91.8 50.8,91.7 50.5,91.4 51.4,91 50.7,91.3 50.7,90.3 51.1,89.9 52.1,89.9 51.6,89.6 52,89.3 53.5,89.2 54.6,89.6 54.2,89.9 55,89.6 55.7,89.8 57.9,89.1 59.1,88.2 61.6,88.4 63.6,87.8 64.1,87.3 63.4,85.8 61.7,85.2 62,84.9 63.6,84.7 63.9,84.4 63.7,84 62.9,83.6 61.8,84 60.8,83.9 57.6,85.4 56,84.5 55.7,84.6 56.5,84.9 56.2,85.3 54.3,84.7 50.1,85.2 46.2,84.7 45.1,84.2 45.3,83.6 43.6,82.8 44.9,82.8 46.1,82.4 42,81.9 39.7,81.1 43.1,80.4 45.3,79.5 47.9,79.6 48.1,79.4 47.3,79 51.8,78 54.5,78.1 53.7,78.1 54.1,78.2 53.2,79.3 54.3,79.7 60.2,79.9 61.8,79.1 63.2,79.4 62.9,78.9 60.6,78.8 60.4,78.4 59.4,77.7 58.4,77.5 58,77 58.8,76.8 59.9,77.4 59.8,77.8 60.3,78.1 61.4,78.5 65.9,78.6 65.5,78 63.8,77.8 62,78.2 60.5,77.7 60.4,77.3 61.3,76.7 60.9,76.6 54.9,76.3 52.9,74.6 48.7,73.2 44,72.1 45.4,71.9 46,70.4 52.3,70.2 54.9,69.4 56.1,68.7 56.8,67.5 60.4,65.6 60.8,65.8 59.8,66.1 63.3,65.7 66.3,64.7 66.8,64.8 66.3,65.1 66.6,65.2 66.3,65.6 67.1,65.7 67.3,65 68.7,64.9 66.4,64.6 67.7,64 69,63.7 69.4,63.8 68.9,64.1 69.2,64.2 73.6,63.8 78.4,62 78.7,62 78.1,62.2 81.4,62.9 79.5,63.6 80.1,63.9 81.4,63.7 82.8,63 84.4,63.4 84,63.7 86,64 89.2,63.6 92.3,63.8 92.6,64 91.8,64.5 94.1,64.8 93.5,65.2 102.4,65 107.6,65.9 113.9,66.1 117.9,66.7 122.6,66.3 128.6,67.8 136.1,68.3 140.4,69.7 149.1,71.1 148.6,70.5 147,70.2 146.9,70 148.1,69.9 147,69.6 147.7,69 149,69 149.5,68.4 151.8,68.4 152,67.7 153.7,68.3 152.8,69.2 156.1,68.6 157.2,67.8 158.7,67.8 158.1,67.7 158.4,67.5 159.5,67.7 161.9,66.9 162.9,67 164.4,66.2 166.9,66.4 167.7,66 168.2,66.3 167.8,66.7 163.9,67.8 160.2,68.2 158.9,69 157.3,69.3 155.3,70.5 156,70.9 155.5,70.5 157.6,70.6 158.2,70.4 157.5,70.3 157.6,69.7 160.3,69 160.7,68.6 162.2,68.5 162.3,68.8 163.1,68.5 163.4,69.3 164.9,68.1 166.3,67.6 170.3,66.8 169.5,67.3 169.8,67.7 170.5,67.5 172,66.8 172.4,66.3 174.4,65.8 172.8,65.3 173.4,64.8 175.9,65.7 178,67.6 180.9,68.7 182.8,68.6 182.2,67.8 182.7,67.2 184.1,66.7 183.4,66.6 184.8,66.2 185.2,66.3 185.3,67.4 186.3,67.7 185.1,68.6 185.5,68.8 188.2,68.7 189.3,68.2 189.9,67.3 194.2,67.3 199.5,68.7 203.8,69.1 209.2,70.3 213.1,70.5 212.5,70.1 215.2,70.2 217.9,70.8 220.1,72 219.7,72.4 217.4,72.4 215.2,73.7 216.2,73.9 225,74.4 230,74 233.1,73.4 234.6,74.2 236.5,74.4 237.2,75.3 238,74.7 240,75.8 240.3,76.1 240,76.3 238.3,76.4 242.5,78.7 241,77.5 240.8,76.8 242.8,77.1 242.2,76.5 242.4,76.3 241.4,75.8 241.2,75 240.2,74.3 240.1,73.9 240.8,73.6 240.7,73.2 245.3,72.7 245.3,72.3 246.9,71.9 247.5,71.4 245.1,71.6 244.6,72.1 241.3,72.2 240.9,72.4 240.9,72.8 238.9,72.8 237.6,72.3 238.8,71.3 246.1,70.3 247.7,70.6 248.7,72 251.2,72.6 251.7,73.1 255.1,72.9 258.9,74.2 261.5,74.4 266,73.9 269.9,74.3 272,74 271,73.4 271.2,73.1 274.6,74.6 276.1,74.2 276,73.8 274.8,73.5 272.7,73.6 271.7,72.9 272.1,72.9 271.2,72.1 274,72 273.5,71.6 273.9,71.6 275.5,71.7 276.7,72.5 278.6,72.3 277.6,73.2 280.1,72.5 278.8,75 279.5,75.8 280.9,75.6 280.7,76.1 281.9,76.1 281.9,76.6 278.6,76.5 280.7,77.9 280.9,77.7 279.9,76.9 282,76.8 282.5,75.8 281.2,74.2 281.8,73.3 284.2,73.1 288.5,71.3 287.9,71.2 287.7,70.4 287.2,70 286.5,70.7 284.7,70.7 284.8,70.3 286.4,69.6 285.8,69.5 285.8,69 287.9,68.6 287.3,69.2 287.5,69.2 288.6,68.7 287.8,68.3 285.8,68.5 284.6,67.8 283.9,68.1 279.8,67.2 278.4,66.3 278.2,65.6 279.2,64.9 280.4,64.8 280,64.6 280.4,64.4 278.8,64.4 278.2,64 278.3,62.9 279.8,62 281.5,62.2 282,61.7 280.4,61.4 282.7,60.3 284.8,60.1ZM330.9,124.2 326.5,123.2 327.2,122.7 329.5,122.6 330.8,123.6ZM354.6,74.1 351.7,74 350.8,73.3 352.1,73 355.2,73.4 355.3,74ZM340.4,88.4 341,88.6 341.6,89.2 340.2,89.6 338.2,88.6ZM326.7,90.2 326.8,90.6 326.3,91.2 323.3,92.6 321,92.8 320.3,91.9 322.1,90.3ZM334.8,92 335.8,92.7 334.4,94.5 333.9,94.7 332.4,93.9 332.5,93 333.3,92.2ZM251.5,42.9 249.3,42.7 246.4,40.9 249,41.2 250.1,41.9 251.5,42.2 251.8,42.5ZM281.7,40.7 288.1,40.8 289.6,41.1 288.2,41.8 287.2,41.8 280,41.7 279.1,41.2ZM270.7,33.4 270.7,34 270.2,34.3 268.3,33.7 266.7,33.7 266.2,33.3 267.6,32.9 269.9,33ZM300.6,42.4 299.2,42.6 296.7,42.2 296.2,42 296.1,41.5 297.2,41.2 299.4,41.4 300.9,41.9 301,42.3ZM288.2,49.9 288.5,50.5 288.1,51.1 284.9,51.2 278,49.9 280.2,48.5 283.7,47.9 287,48.6 288.3,49.5ZM233.9,37.8 235.1,38.1 235.5,38.8 231.9,39 229.4,38.7 228.3,39.1 226.2,38.8 222.4,38.9 230.4,37.5ZM205.6,48.1 203.9,48.3 202,47.9 204.6,47 208.3,46.3ZM249,56.9 243.5,55 244.6,54.3 248.3,54.1 251.4,54.7 251.3,55.6ZM266.7,53.5 269.5,54.2 274.4,53.7 276.3,54 276.7,54.4 274.6,55 275.5,55.1 275.8,55.4 274,55.7 271.9,56.8 274.5,56.6 276.4,57.5 276.2,57.9 278.2,57.7 278.4,58.6 277.3,58.9 278,59.3 277.4,59.8 277.9,60.1 278,60.6 274.7,61.2 272.7,61.1 272.3,60.5 271.8,60.8 272.7,61.9 271.1,62.3 269.4,62.1 267.6,60.8 264.7,59.5 262.6,58.9 260.9,59 257.6,57.5 258.2,56.7 259.3,56.4 260.3,56.5 262.4,57.6 265.1,57.4 265.3,56.7 266.2,57 265.9,56.3 264.9,56 267.2,56 265.4,55.5 263.7,55.7 261.6,55 263.4,54.7 264.9,55.2 263.4,54.1 266.7,54 267,53.8 265.9,53.7ZM316.9,82.5 318.3,81.8 319.7,82.6 321.7,82.9 322.7,83.5 326.5,84.5 327.7,86 327,86.6 330.6,86.4 331.4,86.9 331.1,87 332.5,87.3 329.8,88.5 325.4,87.6 325.1,86.9 323.2,86.6 323.1,86.1 322.3,86.2 321.4,86.5 320.9,87.3 319,88 317.9,89 315.4,89.6 315,89.5 314.1,87.7 309.4,88 310.2,87 312.5,86.2 312.1,84.8 313.1,81.6 314,80.6 314.8,80.3 315.9,80.7 316.3,81.3 315.9,81.6ZM347.7,72.3 349.7,72.8 349.7,74.6 349.3,75.1 347.4,75.7 344.4,75.9 343.3,75.8 342.6,75 342.3,74.3 342.6,73.8 344.2,72.6ZM334.9,54.5 339,54.4 342.6,55 345.7,56.4 345.6,56.7 346.4,57.1 339,57.1 335,57.5 333.5,57.1 332.7,55.9 330.7,55.6 330.6,55.2 330.9,55.1 330.5,54.4 330.8,54.1 332,54.1ZM274.3,45.1 274.2,45.5 274.9,46.3 274.5,46.7 274.7,47.2 273.7,47.5 275.3,47.8 275.5,48.6 274.5,48.3 273.7,48.6 273.8,49.1 274.5,49.5 273.1,49.3 273.4,49.8 265.9,50 265.1,49.4 266.2,49.2 264.2,48.8 269.4,47.7 258.2,48.3 257.3,48 259.5,47.1 263.4,47.3 262.4,47.4 261.6,46.9 261.9,46.7 260.4,46.4 261.5,45.9 259.5,45.7 260.7,45.2 262.2,45.3 263.1,45.8 267.1,46.9 267.7,46.8 266.3,46.3 268.2,46.2 265.3,45.9 266.7,45.6 263.7,45.1 266.4,44.6 270.4,45.1 269.9,44.6 271,44.4ZM255.2,35.6 257,35.9 257.8,36.3 257.6,36.8 258.1,37.1 258.7,36.6 261,36.4 263.2,36.9 262.9,37.3 266.6,37.6 268.1,38.1 267.2,38.5 267.5,39 270,40 269.4,40.5 266.8,40.7 264.7,40.4 263.1,39.4 258,39.2 257.4,39 257.6,38.8 251.6,39 250,38.3 254.8,38.2 255.1,38 253.3,37.9 255.4,37.5 252.7,37.4 253.7,37 252.8,36.7 250.3,37.3 250.1,37.1 250.8,36.6 248.2,36.6 248.1,36.3 248.7,35.6ZM293.7,29.6 297.7,31 297.9,31.4 302.5,31.6 302.9,31.9 302.7,32.5 303.8,32.8 306,33 304.6,32.5 304.5,32 304.9,31.9 307.8,32.1 307.9,32.7 306.9,33 309.3,33.2 310.1,33.7 309,34.7 312.2,34.6 313.3,35.1 314.5,34.6 316.5,35.7 310.1,36.8 307.9,37.7 306.9,37.5 306.8,36.9 307.3,36.5 306.5,36.7 306.1,36.9 305.8,37.8 306.7,38.2 306.2,38.4 304.2,38.1 304.6,38.7 303.9,39.4 303,39.3 299.9,38 299.7,38.2 301.7,39.4 298.5,38.9 297.8,39 298.9,39.4 295.3,39.4 290.5,38.5 293.8,38.2 289.1,38 287.9,37.5 289.5,37.4 286.1,36.8 291.1,36 291.5,35.7 295.7,35.4 290.6,35.2 286.9,35.7 286.3,35.6 286.9,35.4 286.3,35.3 283,35.7 280.9,35.3 281.1,34.9 285.3,34.2 280.5,34.4 278.5,33.8 277.4,32.9 284.5,33.2 285.8,32.7 282,32.9 278.7,32.3 281.5,32.1 279.5,31.5 279.6,31 280.2,30.9 282.6,31 283.7,31.4 286.9,31.5 281.6,30.5 282.4,30 289.2,29.6 286,29.2 286.1,28.9 289.9,28.8ZM285.7,43.6 287.3,43.6 289.3,44.2 289.3,44.4 288.2,45.2 290,44.6 295.6,44.4 298.2,45 295.3,45.1 302.4,45.7 302.5,45.9 302,46 295.3,45.9 302.4,47.3 302.7,47.5 301.2,48.1 303.6,48.5 304,48.3 303.8,47.9 304.5,47.8 306,48.3 307.6,48.1 308.2,48.4 309.1,47.9 313.5,48.7 313.7,48.5 313.1,48.3 318,47.8 320.2,47.3 322.5,47.5 326.2,47.2 332.3,47.9 332.9,48.1 332.5,48.4 334.5,48.5 335,49.1 332.1,49.9 334.5,49.9 335.3,50.3 333.5,50.6 332.2,50.3 332.8,50.7 332.4,51.4 326.9,51.8 323.6,51.4 322.9,51 323,50.6 321.6,50.3 322.2,50.8 321.6,51.4 318.6,51.6 316.5,51.3 316.2,51.6 315.2,51.3 314,51.7 305.3,51.7 304.8,51.4 305.5,50.7 304.9,50.6 303.8,51 303.5,50.7 302.7,50.9 302.7,51.2 301.5,51.5 298.2,51.3 296.8,50.9 297.1,50.6 296.2,50.9 296.2,51.2 295,51.2 293.5,50.7 292.8,49.8 293.1,49.6 292,49.1 292,48.6 293.1,47.8 292.7,47.2 289.7,45.5 282.4,45.8 279.9,45 281.2,44.7 277,44.2 278.7,44 277.3,43.6 277.5,43.4 280.5,43.1ZM279.3,38.2 283.6,38.7 282.2,39.2 283.6,39.7 282.7,40.1 276.7,40.6 276.6,40.3 274.5,39.7 276.9,39.5 273.2,38.9 272.3,38.4 273.1,38.1 272.2,37.5 275.4,37.4 278.4,37.8ZM231.8,39.7 234.6,39.8 234.1,40.1 230.4,40.6 232.8,40.8 232.7,41.6 226.8,42.2 222.8,41.6 222.9,41.2 222.4,40.6 222.7,40.3 225.7,40ZM214.8,42.1 215.1,42.3 212.2,42.9 214,43.5 212.5,43.7 213.5,44.3 210,44.9 209.9,45.4 209.2,45.7 206.7,45.3 207.4,44.1 207.1,44 205.7,44.2 205.1,44.8 204,45 204.6,45.4 203.4,46.2 202.8,46.2 201.4,45.6 200.9,46.3 201.6,46.7 200.3,47.1 198.6,47.2 197.2,46.1 196,46.7 193.6,46.6 192,46.9 191.2,46.6 191.5,46.4 191.4,46.1 190.3,46.2 191.9,45.4 194.8,45.2 203,42.3 210.5,42.2 211,42.1 209.9,41.8 211.6,41.5ZM239,46.5 240.9,46.7 239.9,47.3 242.6,47 243.6,47.7 243.7,47.4 244.4,47.3 243.8,46.9 244.4,46.6 247,46.6 248,46.9 248.4,47.7 247.1,49.4 246.4,49.7 242.8,50.2 238.4,50.2 237.2,49.8 224.9,51.9 221.6,51.9 218.7,51.1 223.9,50.1 227.8,49.9 229.9,49.2 226,49.6 224.7,49.3 221,49.8 220.5,49.6 220.5,49.1 221.8,48.6 219.9,48.6 219.4,49.2 218.3,49.1 218.8,49.4 218.5,49.7 216.6,50.1 215.3,49.6 214.2,50.1 211.7,49.4 208,49.1 209.1,48.5 213.1,48.4 216.2,47.7 211.9,48 209.5,47.9 210.7,47.4 216.7,47 211.1,46.8 211.5,46.6 211.4,46.3 212.6,46 217.4,46.1 213.9,45.7 214.7,45.2 216.7,45 219.4,45.2 220.6,46 224.3,46 227.1,46.9 226.5,47.2 228.2,47.3 229.8,48.2 236.4,48.3 237,48 236.9,47.7 233.8,46.9 235.2,46.6 235.2,46.3 232.7,45.7 232.3,45.3 235.5,44.1 237.2,43.9 238.4,44.2 237.9,44.7 239.6,45.9 238.6,46.4ZM289.4,52.8 292.6,53.4 296.4,53.3 298.8,53.8 295.8,55.7 294.8,55.9 295.2,56 292.9,57.5 286,57.5 287.4,57.8 288.2,58.5 286.2,60 282.7,59.9 282.5,58.3 281.3,57.1 281.2,54.3 282,54.1 284.3,54.5 282.9,53.7 283.4,53.2ZM275.2,67.9 275.9,67.8 279,68.9 280.8,70.3 282.4,70.6 278,71.8 275.1,71.5 272.5,70.9 272.3,70.5 270.7,70.6 270.3,70.2 269.2,70.5 268.1,69.9 268.5,69.6 271.7,69 271.8,68.8 271.5,68.5 271.8,68.4 271.5,68.1 273.2,68.5 272.3,67.8 273.1,67.2 274.4,67.2 275.3,67.5ZM218.3,58 221.4,57.8 221.8,57.1 223.1,56.7 229.1,57.6 228.8,58.1 227,58.8 227.7,59 232.6,57.8 232.7,57.5 231.5,57.1 231.1,56.6 233.3,56.7 237.5,58.2 239.4,60.9 240.6,61.2 242.3,60.4 241,59.5 239.2,56.2 240.2,55.9 239.7,55.7 239.9,55.5 243,56 243.5,55.7 245.1,56 247.3,56.6 248.6,57.4 250.4,60.1 252,61.4 252.1,62.1 251.5,62.9 251.6,63.1 254.7,64.6 256.4,65 256.7,64.9 256.5,64.5 260,65.7 261.1,65.7 261.5,66.2 263,66.2 263.6,67.3 263.2,67.8 262.2,67.6 261.7,67.2 261.2,67.7 259.2,67.2 258,67.6 258.2,67.9 257.9,68.2 255.2,67.8 256.5,68.4 256.3,69.3 258.5,68.4 259.5,68.4 260.1,68.6 259.8,69.1 260.7,69.4 260.5,69.9 257,70.6 249.6,70.3 249.4,70.1 249.9,69.7 246.2,69.5 245.5,69.3 245.3,68.6 244.5,68.5 241.9,70 238.8,70.2 235.1,71.1 223.3,71.7 221.5,70.8 221,69.3 214.6,69.1 211.6,68.6 209.7,67.3 209.3,66.5 218,65.6 224.5,65.9 227.9,65.6 220.8,64.4 213.4,64.7 208,64.6 205.4,63.4 207.3,62.8 213.7,62.1 213.2,61.9 213.4,61.8 215.7,61.7 206.9,62 205.9,61.8 207.5,61.1 204.7,61.2 203.4,60.8 203.5,60 206,59.1 205.1,58.6 205.4,58.2 211.4,56.5 217.9,55.4 219.3,55.7 219.8,56.4 219.8,57ZM200.9,53 202.6,52.7 202.9,53.3 204.9,52.5 208.3,52.6 214.6,54.4 215.4,55 203.5,57.7 201.6,59 199.4,59.3 198.5,61.2 197.9,61.6 195.1,62 194.2,61.9 190.5,63 189,62.8 186.6,61.1 182.3,60.1 180.5,60.1 180.8,59.5 181.4,59.4 181.2,59.2 183.4,58 183.4,57.2 184.8,56.9 184,56.2 187.3,54.1 186,53.7 184.3,52.2 195,51.5 201.5,52.6ZM284.9,47.5 284.2,47.4 283.7,46.9 285,46.7 285.7,47.4ZM335.4,126.8 334.5,126.6 335.8,126.4ZM337.2,112.8 337,112.9 337.3,112.1 337.8,111.9 337.8,112.5ZM336.9,112.4 336.1,113.7 335.8,113.6 336.1,112.6 335,113.8 334.1,114 334.9,112.9 333.7,113.8 333.3,113.6 334.9,112.2 335.1,111.5 334.9,112.7 335.4,112.4 335.8,111.3 336.8,111.9ZM333.8,110.8 333.5,110.7 333.7,110.4ZM334.3,108.3 333.9,108.4 334.2,108ZM333.4,112.6 333,112.6 333.1,112.4 334.7,111.8ZM333.1,100.8 332.8,100.8 333.7,100.5ZM277.4,56.9 276.4,56.7 276.4,56.2 277.1,56 278,56.4ZM275.5,51.6 274.2,51.6 275.3,51.2 275.7,51.4ZM272.4,53.8 270.1,54 268.6,53.7 273.1,53 274.5,53.1ZM299.3,68.6 299,69.1 298.4,68.8ZM298.4,69.3 297.4,68.9 298,68.8ZM350.4,72.2 349,71.8 348.7,71.4 349,71 350.1,71.2 350.7,71.8ZM338.2,97.6 337.8,97.6 339.2,97.3ZM336.7,72.7 336.1,72.6 336.2,72.2 337.2,72.4ZM344.4,88.7 342.1,88 342.9,87.7 344.5,88.3ZM383.9,91.5 385.3,91.7 384.5,92.1 383.5,91.8ZM391.1,76.5 390.4,76.5 392,76.1ZM372.6,99.2 372.1,99 372.9,98.1 373.9,98.5ZM365.5,91.5 364.1,91.3 362.6,90.4 365.2,90.9 365.8,91.4ZM383.9,95.4 381.9,94.5 384,94.5 384.4,94.7ZM373.6,68.2 372.6,67.9 374.2,67.9ZM335.2,67.4 335.5,67.6 334.8,67.9 333.2,67.9 333.4,68.3 330.7,67.7 331.9,67.3ZM339.9,67.6 340.1,67.9 339.9,68 337.2,68.4 338.1,67.9ZM341.2,86.7 340.1,86.7 341.5,86.6ZM322.9,79.1 323.6,79.1 323.1,79.3 322.5,78.9ZM336,70.5 335.3,70.3 337.8,69.1 337.8,68.8 338.9,68.7 339.2,69 337.2,70.3ZM343.3,69.5 342.3,69.4 342.2,68.7 344.4,68.8ZM383.2,93.7 383.8,94.1 382.8,94 382.5,93.7ZM310.3,66.3 311.6,66.6 308.9,66.4ZM320.9,80.7 322.6,81 322.1,81.2 320.7,81.1 321,80.8 320.6,80.7 319.6,80.8 319.5,80.3 318.4,79.7 320.7,80.1 321,80.3ZM311.3,74.2 310.4,73.9 310.5,73.3 310.1,73 311,72.3 311.9,72.7 312,73.7ZM317.8,81.4 316.3,80.8 316.2,79.9 316.9,80 317.5,80.5 318,81.1ZM289.9,93.9 289.3,93.6 290,93.7ZM259.2,46.6 260,46.9 258.1,47.4 255.6,47.5 256.5,46.9 254.1,47 253.4,46.9 254,46.5 252,46.3 253.3,45.9 257.6,45.6ZM262.6,44.7 261.3,44.7 263.7,44.2 265.8,44.2ZM253.3,44.7 256.6,45.2 255.1,45.6 252.1,45.6 251.3,44.7 253.5,44.5ZM256.7,39.5 255.8,39.4 256.8,39.1 257.4,39.3ZM261,41 258.7,40.9 258.4,40.4 261.2,40.4 263.3,40.9ZM300.9,45 299.5,44.9 298.1,44.2 300.2,43.9 301,44.2 300.6,44.6ZM279.7,48.3 277.1,48.8 276.6,48.4 278.8,47.8 280.1,48.2ZM282.3,51.6 280.5,51.4 281.6,51.2ZM220.6,40.8 218,40.8 216.6,40.1 218.9,39.7 221.3,40.6ZM196.4,47.5 195.9,47.5 197,46.9ZM221.5,44.2 217.2,44 220.4,43.7 221.6,43.9ZM252.9,49.9 250.4,49.5 251.2,48.8 252.2,48.6 253.8,48.8 254.5,49.4ZM415.1,128.2 414.7,128.7 413.2,128.9 413.3,129.3 413.9,129.4 414,129.9 410.9,133.3 410.6,134.6 412.7,133 412.8,133.5 415,133.4 412.9,134.6 413.8,134.4 413,135.2 415.4,135 415.5,135.4 415.9,135 415.5,136.4 418.3,134.9 418.5,135.6 420.1,135.2 421.3,135.6 421.4,136.2 419.5,137.4 420.5,137.3 420.1,137.6 421,137.8 419.6,138.7 423.2,137.9 422.9,138.7 421.3,139.3 421.4,139.7 420.4,139.9 421.2,140 420.5,140.7 421.1,141.2 422.4,140 423.8,139.6 422.8,140.9 422.8,141.6 423.5,141.5 424.1,140.8 424.5,141.5 423.1,144.4 421.4,144.5 421.3,142.8 420,143.9 419.4,143.7 420.5,141.9 420,140.8 419.4,140.5 418.4,142 418.1,142.1 418.4,141.5 417.1,142 415.6,143.6 414,143.8 413.5,143.6 413.6,143.3 415,142.8 417.4,141.1 415.4,141.1 415.2,141.7 414.7,141.8 412.9,141.7 413.8,141.4 413.8,140.6 410.8,141.5 405.5,140.9 403.5,141.4 402.5,141.2 402.2,140.2 405.6,138.3 402.8,138.1 403.9,137.5 403.6,137.8 404.3,138 405.3,136.4 406.7,136.7 406.3,136.4 406.7,135.9 406,135.8 406,135.4 406.6,134.9 407.4,135 406.9,134.3 408.6,131.6 409.4,131.3 409,131 409.8,130.5 409.9,130 411.1,128.9 413.2,128.1 414.4,128.4 414.4,128.1ZM414.9,130.9 414.6,130.9 415.1,130.7ZM418.2,134.7 417.4,135 417.1,134.7ZM419.7,134.2 420.1,134.5 419,134.7 419.1,134.3ZM412.4,143.9 412.1,143.9 412.1,143ZM419.2,141.9 418.9,142 419.6,141.2ZM265.9,70.6 264.7,70.8 264.6,70 265.6,70 266.1,70.3ZM266.7,70 266.2,70.1 265.8,69.8 266.2,69.6ZM265.6,65 264.6,64.8 264.4,64.5 265.7,64.7ZM281.6,68.1 282.1,68.3 281.7,68.8 280.9,68.8 281.1,68.5 280.8,68.1 280.4,68.8 280,68.7 280.4,68ZM262.8,68.7 262.4,68.7 262.6,68.4 262.2,68.1 263.3,68.5ZM260.5,71.4 259,71.1 260,70.6 260.6,70.7 260.9,70.9ZM251.5,72 249.8,71.5 251.3,71.5 251.9,71.8ZM240.3,75.3 240.2,75.6 239.5,75.2 239.6,74.6 240,74.6ZM239.7,76.6 240.6,76.7 240.2,77.1ZM396.7,113.2 396,113.1 396.4,112.9ZM394.2,108.2 394.5,108.6 393.3,108.2ZM369.5,103.2 368.8,103.5 369,102.9ZM673.9,98.8 674.7,99 674.4,99.1 674.5,99.4 673.6,99ZM671.5,98.2 671,98.4 670.7,98ZM672.8,99.5 672.3,99.6 672.5,99.3 672.9,99.3ZM385.3,98.8 385.2,99 384.2,98.7 383.9,98.3 384.5,98.3ZM1020.6,184.2 1020,183.8 1020.3,183.6ZM841.6,324.6 841.4,324.8 841.2,324.2 841.5,324.7 841.5,324.1ZM682.8,83.4 681.9,83.2 683.3,83.2ZM699.9,67.3 699.1,67.4 699.5,67 700.2,67.2ZM616.5,96.4 616,96.4 616.1,96.1 616.4,96ZM627,88.9 626,88.6 626.9,88.4ZM628.2,87.8 627.6,87.7 629.4,87.4ZM641.7,80.3 641.4,80.2 642.6,80ZM641.4,79.9 641.1,79.9 641.5,79.4 642.1,79.4ZM665.9,65.9 667,66.3 665.9,66.4 665.3,65.8ZM678.1,63.9 676.1,64.9 674.5,65 673.3,64.5ZM669.3,66.4 668,66.3 668.8,65.9 669.4,66ZM685.3,62.9 687.2,63.2 685.9,63.5 684.4,63.2ZM678.7,64.8 678.8,65.1 677.6,65.7 676.4,65.4 678.5,64.6ZM680.1,64.8 679.4,64.9 678.9,64.4 679.9,64.3 680.3,64.5ZM646.2,72.4 647.1,72.5 644.1,73.3 644.3,72.8ZM643.2,73.8 642.7,73.9 643.2,73.3 643.7,73.2ZM658.3,68 660,68.3 660.3,68.7 659.8,68.9 659.8,69.3 658.3,69.3 656.9,70 656,69.8 656.6,69.5 656.7,68.8 657.9,68.7 657.4,68.4ZM664.2,66.4 665.4,66.6 662.6,68.1 660.2,68 661.2,67.4 662.2,67.4 662.3,67 663.5,66.5 663.8,65.9 664,65.8ZM652.5,71.5 654.3,70.4 655.2,70.9 653.3,72 647.5,72.7 648.6,72 650.3,71.9 651.4,71.3 651.9,70.4 651.5,70.3 651.6,69.9 653,69.1 653.8,69.1 652.7,69.9 653.1,70.9ZM650.7,70.2 651.3,70.7 650.7,71.3 647.9,71 648.5,70.6 649.3,70.7 649.6,70.3 650.1,70.4 650.1,70ZM637.4,83.8 635.8,83.8 636.7,83.4ZM617,99 617,99.4 616.7,99.3 616.5,98.5ZM639.9,81.2 639.2,81.2 639.6,81ZM336.5,46.9 335.5,47.2 334.3,47.1 336.6,46.2 337.2,46.3ZM361.1,42.2 358.4,42 359.7,41.8 361.9,42ZM450.5,26.4 444.2,25.5 442.2,24.7 445.3,24.4 450.3,25.1 450.8,25.3ZM537.8,27.2 536.6,27.2 534.7,26.7 534.6,26.4 535.6,26.3ZM541.3,33.9 539.9,34.3 537.8,34.3 536.2,33.8 538.2,33.3 541.8,33.2 542,33.5ZM536.7,40.1 536.2,40.2 535.6,38.9 536.9,38.6 537.1,39.6ZM538.1,46.5 537.7,46.6 536.4,45.2 536.5,44.4 537.6,44.5ZM540,48.6 540.4,49.3 541.7,49.5 542,49.9 537.8,50 537,49.8 537.1,48.9ZM540.2,41.2 539.3,41.1 540.3,40.5 541.1,40.5 540.9,41ZM500.2,21.5 514,22.5 493.4,23 493.2,23.4 500.1,23 510,23.1 516.3,22.8 518.4,23.7 524.9,24 528.3,24.7 522.9,25.6 501.4,26.1 500.4,26.5 500.6,26.8 501.5,26.9 507.2,26.5 516.2,26.7 518,27.1 519,27.7 521.7,27.4 523.5,26.6 528.9,26.4 529.6,26.9 529.5,27.7 528.3,28.5 523.1,30.2 522.7,30.5 522.9,30.7 534.6,27.9 535.9,27.9 536.2,28.3 541.8,28.7 546.3,27.4 552.5,27.3 558.6,27.7 561.9,28.4 556.2,29.7 551.8,30 552.6,30.4 551.7,30.8 544.1,31.4 546.9,31.9 545,32.5 539.8,32.8 535.2,32.5 532.8,33.3 532.7,33.8 533.1,34.1 535.5,34.2 535.7,34.4 535.3,35.5 536.2,35.6 536.7,36.1 534.3,36.4 533.2,37.2 529.6,37.8 530.1,38.1 527.5,40.7 527.6,41 528.7,41 530.5,40.3 535,40.9 535.7,41.4 532.8,41 531.1,41.3 532.6,42.1 535.7,42.6 538.5,42.5 539,42.9 538.9,43.6 538,44.1 531.7,43.6 528,44.4 525.6,44 524.6,44.4 527.1,44.8 528.4,45.8 530.4,45.7 533.8,46.3 533.5,46.7 535,47.5 535.3,48.4 535.4,49 534.9,49.4 531.7,49 527.8,49.9 525.9,49.6 527.7,50.1 530,49.8 530.7,50.6 529.9,51.2 530.5,51.2 531.3,50.9 531.9,50.1 533.4,50.1 535.7,51.5 535.8,52.2 529.6,53 526.8,52.5 527.5,51.7 526.7,51.4 526.8,52 525.6,52.4 526,52.6 525.5,53.1 526.2,53.4 532.1,53.8 531.6,55 531.2,55.1 528.2,55.2 525.5,55.8 522.6,55.3 519.5,54.1 517.7,54.7 514.9,53.8 517.4,54.9 513.1,55.8 509.1,55.2 511.5,55.8 508.1,56.2 508.8,56.4 515.3,55.7 516.5,55.3 519.6,55.3 526.5,56.9 526.4,58.7 525.7,58.9 525.7,59.6 519.8,58.3 517.9,56.5 511.1,57.6 512,57.8 517.3,57 517.8,58.1 517.7,58.3 516,58.7 518.1,58.6 525,60.3 525.4,60.8 526.8,60.9 525,61.7 525.1,62.1 525.3,62.5 525.7,61.9 527.5,61.7 527.8,63.8 528.3,64.9 525.4,65.1 525.2,63.8 524.4,65.2 522.2,65.2 520.1,64.5 519.1,63.2 518.1,62.6 513.7,61.4 509.7,61.2 509.5,61.3 509.6,61.6 513.9,61.7 514.4,62.4 513.3,63 510.9,63.5 505.3,63.4 506.7,63.9 506.2,64.5 503.1,65.2 510.8,65.1 511.6,65.3 508.9,65.9 507.9,66.6 508.7,66.7 509.9,66 514.9,65.5 521.1,66.2 526,66.3 523,67.1 523.2,67.4 520.4,67.5 520.9,68 519,68 519.3,68.4 519,68.5 516,69.1 516.4,69.4 511.7,71.1 502.5,72.3 500.4,72.3 499.3,72.7 497.6,72.5 498,72.9 496.7,73.1 492.2,71.9 492.7,72.5 492.1,72.6 492.8,73.4 489.6,74.5 488.3,75.4 486.3,77.6 485.3,77.9 484.6,78.6 482.7,79.2 480.4,78.5 481.2,79.5 478.7,80.6 478.7,80.1 478.2,80 477.8,80.7 476.5,80.4 475.3,81.1 474.2,81.4 473.3,81 474,80.5 474,80.1 475.7,79 472.8,78.7 474.2,79.1 472.9,80.3 471.6,80 472.6,80.5 472.7,81 466.1,81.5 468.1,82.2 465.8,83.2 464.4,83 463,83.2 463.4,83.8 464.5,83.6 466.1,85.1 464.3,85.6 464.1,85.9 461.4,85.7 463.2,86.3 464.6,86.2 464.5,86.9 464.8,87.6 464.1,87.9 464.1,88.2 463.2,88.3 463,89.1 462,89.8 460.5,89.8 459.4,89.3 461.2,90.1 460.3,90.9 456.9,90.9 459.5,91.4 458.9,92.8 459.6,93.8 458,94.3 458.9,94.4 457.6,97.4 456.5,98.3 453.6,98 456,98.7 456.3,99.8 455.6,100.2 453.5,99.9 454.5,100.5 453.6,100.6 452.9,100.6 453.1,100.3 452,100.3 451.8,100 452.6,99.1 451.3,99.9 448.7,99.3 448.8,98.8 450.1,98.5 450.8,97.8 448.7,98.5 446.5,97.9 446.2,97.4 447.1,95.9 443.8,97.3 439.4,97.4 439.3,97.1 440.8,96.7 438.7,96.7 438.6,96 436.9,95.7 436.5,94.9 435.7,94.7 436,94.4 435.4,93.7 437.2,93.1 434.6,93.3 434.4,92.8 434.8,92.6 432.3,91.8 432.3,90.9 434,89.9 432,90.6 428.4,87.9 428.2,87.5 428.5,87 428.2,86.6 432.5,86 431.7,86 431.9,85.6 428.2,86.3 427.6,86 429.2,84.8 430.6,84.8 430.5,84.5 431.1,84.4 432.1,84.4 433.3,85.2 432.9,84.3 431.6,84.1 430.1,82.7 430.9,84 429.3,84.6 429.5,84 429.1,84.1 426.9,85.9 426.4,85.3 425.8,82.8 424.9,82.2 427.9,81 429.7,80.7 427.6,80.9 424.8,81.8 424.1,81.4 422.7,81.4 422.6,80.8 423,80.1 422,79.8 429.3,77.1 423.2,79.3 421.3,79.5 421.2,78.6 421.9,77.8 423.2,77.2 425.4,77.1 421,76.7 420.4,76.2 420.7,75.3 425,74.1 431.3,74.9 429.4,74.4 430.4,74.1 430.1,74 427.4,74.2 425.5,73.9 420.9,74.8 421.4,73.9 422.8,72.6 428,73.2 429.4,72 426,72.6 422.1,72.3 423.2,71.3 424.7,71 427.9,71.6 429.6,71.3 430.7,70.7 429.2,70.9 429.7,69.6 432.3,69.4 431.5,69.2 429.7,69.3 430.7,67.8 432.2,67.3 431.7,66.9 432.3,66.6 425.8,66.5 423.3,65.7 420,65.3 418.2,64.3 419.4,63.9 424,64.2 428.3,65.2 431.1,65.3 428.9,64.7 429.1,63.8 427.4,63.3 429.9,63.3 428.7,62.9 423.3,62.7 422.9,62.3 424.2,61.7 427.4,61.1 421.9,61.4 421.7,61.2 422.9,60.6 422.2,60.7 421.9,60 420.6,59 421.2,58.8 420.2,58.9 421.8,60.4 420.7,61.1 419.9,61.1 420.3,61.6 420.1,61.8 417.7,62.1 415.5,61.9 414.7,61.5 414.4,61 415.6,59.6 417.2,58.8 414.7,59.4 414.5,59 415.7,58.8 414.7,58.5 416.9,58.1 417.5,57.7 417.5,57.1 416.4,56.6 415.7,56.9 414.4,56.6 414.4,56.3 415.5,56 415.7,55.6 415.2,55.1 414.2,55.4 413,54.8 413.4,54.1 413.9,54.1 412.6,52.9 409.2,52.9 411,52.6 411.2,52.4 410.9,51.9 412.5,51.6 404.8,48.8 405.8,48.3 404.9,47.7 396,46.1 389,45.5 387.2,45.9 385.6,45.6 382.1,46.2 380.2,45.9 378.4,46.2 376.4,46 377.8,46.7 377.2,46.8 372.3,46.4 368.4,45.3 373,44.5 369.2,44.4 367,43.9 367.7,43.4 364.6,43.9 362.8,43.1 364.7,42.7 370.1,42.7 372.9,42.1 378.7,42.4 378.5,42 379.1,41.6 377.3,41 374.4,41.6 371.3,41.3 368.8,41.8 364.8,40.9 366.3,40.5 362.4,40.6 359.5,40.1 357.3,39.4 358.1,39.1 357.6,38.8 358.4,38.4 361.2,37.9 370,37.1 370.3,37.1 369.9,36.9 372.1,36.5 380.6,36.1 382.4,35.2 384,33.3 386.1,33 377.2,33.1 376.2,32.8 376,32.4 378,31.6 384.9,30 387.6,29.8 389.8,30.4 389.2,29.7 390,29.3 395.2,29.6 396.3,28.7 396,27.5 398.6,26.9 402.4,27.1 411.3,28.8 402.4,26.7 404.3,26.4 418.2,25.5 421.1,26.1 421.5,27.8 423.2,27.1 423.6,26.5 423,26.3 423.3,25.6 430.4,27 434.9,26.9 431,25.9 430,25.1 433.2,25.1 437.1,25.3 450.9,27.4 451.6,27.2 451.2,26.3 451.5,25.8 452.5,25.4 452.2,25.1 448.1,24.2 460.4,24.4 462.1,24.2 446.2,23.8 445.1,23.5 446.1,23.1 448.6,23.3 456.6,22.5 462.3,23 465.5,22.2 472.8,23.3 473.6,22.8 470.8,22.1 478,21.5ZM684.7,175.3 684.4,175 684.9,175.1ZM1170.3,276.2 1171.3,276.3 1170.1,276.1ZM130.6,359.5 130.7,359.2 131.2,358.9ZM121.9,355.4 122,355.6 121.5,355.4ZM34.1,111.2 35.1,111.4 34.6,111.5ZM1036.4,175.1 1036,175 1036.3,174.8ZM409.9,511.2 410.7,511.9 410.6,512.1 409.6,512.1 409.5,511.6 408.5,511.7 405.8,512.5 403.9,514 403.3,514 404,514.3 403.6,514.5 404,515.1 401.8,514.5 401.2,515.3 400.8,514.8 400.1,514.8 396.5,516.6 394.3,516.6 394.7,517.3 393.5,517.3 392.8,517.8 394.1,518.6 393.4,518.6 392.3,519.5 393.3,520.4 397,519.7 398.1,519.9 397.5,520.4 396.6,520.4 397,520.6 396.6,521.1 395.2,520.5 394.4,520.8 394.1,521.4 392.9,520.7 391.1,520.8 390.8,521 391.5,522.1 391.5,522.4 391.2,522.4 389.1,520.9 387.5,520.9 387.8,521.3 386.4,522.2 387.5,522.9 386.5,523.1 384.4,522.7 383.7,523.4 384,523.7 383.2,524 383.9,524.4 381.7,524.6 381.9,525.5 381.3,526.3 381.8,526.7 381.2,527.1 383.7,526.9 383.9,527.1 381.8,527.8 383.3,528 382.5,528.6 382.8,528.7 386.4,529.2 386.1,528.6 386.9,528.3 390.2,528.1 387.4,528.8 388.9,529.4 388.5,530.1 391.4,531.6 391.8,531.9 392,532.8 393.5,533.7 393.3,534.3 392.6,534.1 392.1,534.5 393.3,535 395,535 395,535.2 394.3,535.6 393.4,535.8 393.5,536.3 395.6,536.2 396.8,537.5 393.5,538.9 394.8,538.9 396,538.5 396.7,538.9 396.8,539.2 396.5,539.4 392.5,540.1 397.6,540.2 397.6,541.4 395.7,541.6 395.7,542 396.9,542.3 398.2,542.2 398.7,543.4 400,543.1 400.1,543.4 399.6,544.3 398.1,544 396.4,544.4 395.2,544 393.3,543.8 394,544.2 394.5,545 396.4,545.1 397.4,545.7 397,546.2 396,546.5 394.4,546.4 393.9,546.8 396.5,547.1 393.9,547.6 397.7,547.7 396.6,548.3 395.4,548.4 392.5,548.1 393.8,549.3 392.9,549.8 392.1,549.8 391,549.1 389.4,548.9 389.6,549.5 389.3,549.7 386.9,550 388.9,550.1 389.4,550.4 389.2,550.5 385.7,551 389.1,551.3 388.8,551.5 378.8,553.4 369,554.5 366,555.6 360.7,555.8 349.1,555.3 342.7,555.4 342.4,555.7 345.8,557.6 348.7,558.2 357.2,558.6 357.1,559 355.8,559.6 353.2,560.4 348.7,560.5 331.3,559.2 328.1,559.5 340.5,561.2 341.9,561.4 341.8,561.9 340.4,562.5 332.4,562.7 324.6,561.4 320.7,559.9 321,560.5 322.6,561.3 321.5,561.2 320.8,561.5 322.5,562.6 327.8,563.7 330.4,565 331.6,565 331.7,564.4 332.8,564.2 345.9,564.6 346.6,565.4 344.8,566.3 341,566.7 334.5,566.7 339.4,567.2 345.3,567 347.6,567.9 349.7,569.5 353.5,569.4 356.6,569.7 364.4,568.8 367.4,569.9 371.4,569.9 372.9,570.4 381.4,571.5 392.2,571.9 392.8,572.1 384.3,572.2 381.3,572.4 386,572.6 386.2,572.9 379.6,573.2 380.5,573.3 380.7,573.5 380.3,573.9 381,574.3 383.6,574.6 398.2,574 390.9,575.1 393.6,576.6 395.9,576.6 396,577 394.7,577.8 395.2,578 401.6,578.2 414,574.9 420,574 438.8,573 442.1,573.3 445.8,573.2 446.5,573.9 444.9,574.8 447.4,575 454.4,574.2 461.9,571 470.8,569.6 476,570.2 480.1,569.6 482.2,568.8 495.6,568.2 496.6,567.7 501.6,567.3 519.2,566.9 521.4,566.5 522,566.2 500.2,565.3 499.3,565 499.4,564.3 498.9,563.9 490,564.1 481.6,563.1 479.2,562.6 479.1,562.1 479.4,561.6 481.6,560.1 484.8,559.1 486.4,558.1 491.3,557.1 493.1,557.2 503.6,554.6 519.1,552.6 528.6,552.3 531.7,551.6 535,551.8 539,551.4 537.5,550.8 539.3,549.9 541.9,547.9 545.2,547.7 547.8,548 551.4,546.5 551.3,546.2 545.9,546.4 545.7,546.2 546.9,545.9 544.9,545.5 545.2,544.8 548,543.7 552.3,543.7 553.3,543.3 552.3,542.4 556,542.6 561.7,541.4 563.5,539.7 563.3,539.2 562.2,539.3 559.5,538.7 558.8,538 560.2,537.6 563.9,538.5 564.9,537.7 566.6,537.1 565.6,536.7 565.8,536.5 569.2,537.2 571.2,538.9 574.3,538.5 574.7,537.4 573.8,536.5 574.2,536.1 577.2,536.1 580.2,535.7 581.4,536.2 579.7,537.2 579.6,537.8 591.3,537.7 593.3,538.1 595.5,538 596.4,537.6 597,537.8 597.5,538.8 598.2,539 601.8,537.6 606.4,536.7 624.7,535 625.6,534.5 628.4,534.9 630.5,533.9 636.6,535.6 639,535.9 643.1,534 642.1,533.6 643.6,533.5 644.3,534.1 646.1,534.5 652.7,534.4 654.6,533.8 655.3,534 655.7,534.7 660.4,535.1 661.4,534.3 663.4,534 664,534.3 663.4,535.6 664.7,536.4 670.2,536.1 671.1,535 672.3,534.2 674.6,534.9 674.3,535.7 676.6,536 678,535.7 679.3,534.7 680.1,534.7 681.3,535.1 681.3,535.7 682.5,536.3 688.3,536.7 700,534.3 704.6,534.1 708.7,533.3 709.4,533 710,532.1 709.7,531.3 708.6,530.2 708.8,529.6 711.6,528.9 714,529 714.1,529.3 712.6,530.1 712.7,530.3 715.3,530.3 717.9,532.3 722,532.1 723.7,532.7 726,532.4 729.6,533.9 729.5,533.4 732.4,531.4 732.9,529.9 734.1,529.3 741.4,527.8 743.2,527 754.7,525.4 754.4,524.7 755.2,524.2 757.8,524.5 758,524.7 757.1,525.2 758.3,525.8 760.7,525.7 761.2,526.6 762.2,526 762.1,525.1 764.1,524.1 762.4,524.1 761.6,523.5 764.2,523.1 766.7,523.9 768.5,524 768.4,522.7 767.7,522.5 767.5,522 767.8,521.5 772.9,520.1 778.9,519.5 784.3,519.8 787.9,521.2 789.5,521.4 790.6,522 789.4,522.4 787.2,522.1 788.3,522.9 786,524 787.2,524.2 789.2,523.6 792.1,523.4 795.8,524.1 797.5,524.9 801.6,524.6 809,525.5 812.3,525 827.8,526.3 831.9,525.9 832.2,526.2 832,526.8 833.3,528.2 831.8,529.1 832.2,529.8 831.8,530.1 832.1,530.8 829.7,531.2 829.6,531.6 830.6,532.2 830.3,532.9 829.1,533.1 827.3,532.8 824.2,534.2 826.5,534.7 830.1,534.4 830.8,534.8 830.6,535.7 829.6,536.8 826.8,538 824.8,540 823,543.2 821.7,543.8 821.9,544 824.4,544.3 826.6,543.6 826.6,542.5 828.1,541.7 831.8,541.2 837.6,538.7 838.2,537.2 839.2,536 842.5,534.7 842.7,533.7 844.4,532.8 846.5,532.5 848.6,532.9 852.1,532.8 853.7,531.6 859.4,530.2 861.6,528.8 861.9,528 863.5,527.3 873.4,525.6 877.7,525.3 878.3,524.8 881.6,523.7 885.7,523.9 893.3,522.6 899,522.7 906.9,521.7 913.6,522.3 916.1,521.7 918.5,522.1 923.7,521.7 925.7,522 927.5,521.6 929.1,521.8 929.5,522.2 931.2,522.2 936.3,521.2 937.8,520.3 937.9,519.9 942.2,519.6 957.2,521.6 959.3,522.2 960.5,522.1 961.3,522.6 964.9,523 968.7,521.7 968.6,521 969.7,520.3 977,519.3 979,519.8 981.1,521.2 984.4,521.9 985.5,522.6 984.2,523.4 980,524 979.7,524.6 980.1,524.8 989,523.5 995.7,523.9 1001.2,523.3 996.4,524.4 997.1,524.6 1005,523.6 1007.3,522.9 1013.2,522 1016.1,522.3 1017,522.1 1018,521.4 1019.6,521.2 1022.2,521.7 1022.9,522.5 1025.1,523.5 1028.1,523.7 1030.8,523.5 1032.5,521.6 1035.3,520.7 1039.4,520.8 1044.8,520.3 1047.3,520.9 1047.6,521.6 1048,521.6 1051.2,520.4 1055.2,521.5 1057.8,521.2 1060.9,521.9 1064.1,521.9 1071,522.8 1073.2,522.7 1075.6,523.4 1079.1,522.9 1079.7,523.6 1081.2,523.4 1081.8,523.5 1082.1,523.8 1079.8,526 1079.9,526.2 1080.6,526.3 1083.8,525.4 1086.6,525.4 1089.4,526.5 1089.7,527.1 1089.3,527.6 1090.3,527.9 1094.9,528.2 1103.1,527.9 1103.6,527.9 1103.8,529.2 1104.3,529.4 1105.2,529 1108.5,529.1 1110.3,529.5 1112.4,529.1 1112.6,527.8 1113,527.7 1118.4,530.1 1123.5,530.6 1124.9,531 1126.4,530.6 1132.6,531.7 1133.8,532.4 1134,533.2 1135.5,533.6 1136.8,534.4 1138.1,536.1 1140.6,536.8 1141,536.6 1140.1,535.4 1140.1,534.8 1142.2,534.3 1144.5,535.4 1146.7,535.5 1148,535 1158.6,536 1160.6,537.3 1167.2,538.8 1167.6,538.1 1168.1,538.1 1169.5,539.6 1168.9,539.9 1167.4,539.8 1166.8,540.4 1166.5,541.3 1167.5,541.2 1167.4,541.9 1161.4,541.3 1162.7,541.8 1166.1,542.4 1165.2,543.5 1163.4,544 1161.3,543.6 1157.2,543.8 1154.8,543.1 1156.1,544.1 1159,544.6 1156.7,545.1 1152.9,545.3 1153.7,545.8 1151.2,546.3 1150.4,544.6 1149.4,544.7 1149.2,545.2 1149.9,546.4 1149.3,546.8 1151.4,548.5 1145.8,548.5 1144.7,547.9 1143.9,548.7 1142,549.4 1141.8,550.6 1141.4,550.8 1138.9,550.7 1136.4,551.1 1140.6,551.6 1140.8,552.1 1142.7,552.8 1141.5,553.8 1142.4,554.1 1142.7,554.9 1142.2,555.2 1142.5,555.8 1141.5,556.5 1143.6,556.8 1145.4,558 1145.4,558.6 1145.9,559 1148.3,559.8 1146.6,560.7 1148.8,561.1 1151.4,560.1 1152.2,561 1156.9,561.7 1157.1,562 1156.8,562.3 1155.1,562.3 1153.7,561.9 1148.8,562 1142.1,563 1138.9,561.8 1138.4,561.9 1138.3,562.3 1139.8,563.4 1137.3,563.3 1136.2,563.5 1134.9,564 1135.5,564.8 1133.3,565.3 1134.5,565.6 1132.9,566 1135.2,566.4 1135.2,566.7 1129.2,567.6 1128.5,567.8 1128.6,568.1 1135.5,568.2 1135.1,568.6 1136.1,569.1 1134.2,569.3 1135.7,569.7 1135.7,570.7 1134.9,571.1 1142.7,572.9 1145.6,574 1137.2,574.7 1137.6,575 1143.4,575.1 1149.2,574.5 1157.1,576 1157.7,576.6 1158.7,576.8 1160.3,576.6 1162,576.9 1160.8,577.4 1158.9,577.6 1160.4,577.9 1170.1,578.2 1173.1,578.8 1198,580.7 1200,581.2 1200,600 0,600 0,581.2 27.7,581.8 37.8,582.3 41.7,582.8 56.9,583 78.5,584 75.2,583 78.4,583 77.9,582.8 49.5,581.4 49.2,581.3 54.1,581 51,580.5 53.3,580.1 50.2,579.4 40.7,579.3 36.1,578.2 19.8,576.3 19.2,576 23.1,576.4 27.3,576.2 38.6,577.4 47.9,577.4 50.3,577.6 51.8,578.2 56.3,577.8 59.3,578.4 68.5,578.5 75.2,577.8 76.6,577.4 74.4,577.1 81.8,576.6 90,574.8 84.3,573.1 86.8,572.3 83.6,571.7 76.6,571.1 78.2,570.5 106.6,569.5 102.8,569.1 102.6,568.7 99.6,568.4 98.1,567.8 99.3,567.2 105.6,566.9 105.2,566.4 106.2,566.4 106.1,565.9 96.5,564.9 93,564.1 92.9,563.7 84.9,563.5 79.6,562.5 78.4,562.1 85.7,560.9 75.8,560.7 72.4,559.8 71.7,559.3 72.6,558.3 72.6,557.2 73.3,557 76.2,557.5 79.3,557 84,557.1 87,557.4 88.5,558.1 94.3,558.1 100.9,559.3 106.1,558.2 104.2,557.8 103.9,557.6 104.1,557.1 108.1,557.8 110.2,557.5 112,558.2 113.1,558.3 114.7,558.2 114,557.6 114.9,557.3 113.4,556.9 114.6,556.5 114.2,555.8 110.7,555 104.7,555 101.2,554.6 105.6,553.7 115.2,554.7 112.1,553.7 113.4,553 117.6,552.8 121.4,551.9 125.6,551.6 130.4,552.5 129.3,551.8 136.2,550.5 141.3,550.3 144.5,550.5 145.9,549.5 148.8,549 154,549.5 159.8,549.2 167.4,549.6 176.6,549 194.9,549.2 201.1,548.8 205.5,547.9 215.9,548.3 217.9,546.3 221.6,547 220.8,547.9 222.2,548.2 220.3,548.8 219.6,549.9 227.7,549.3 228.1,549.2 227.4,548.6 227.7,548.3 227.3,547.6 227.9,547.3 232.3,547.9 232.6,548.5 232.3,549 228.5,550.4 228.8,550.7 235.8,550.6 244.6,551.1 250.3,550.4 256.3,550.3 261,550.4 263.2,551.4 270.8,551.1 271.5,550.6 265.1,549.6 266.6,548.9 265.9,548.3 262.5,548.3 260.9,546.7 257.4,546.3 257.1,545.9 257.3,545.5 258.6,545.4 264.3,545.9 270.3,545.4 265.2,544.5 257,544.3 255.4,542.7 256.3,542.4 258.8,542.5 259.1,542.8 258.4,543.2 258.6,543.3 272.6,543.4 278.7,544.3 282.5,544.1 285.8,544.4 290.6,543.9 296.9,544.4 298.6,544.1 299.1,543.7 299,543.3 300.6,542.9 302.2,543 302.9,542.3 304.1,542.3 306,542.6 304.8,543.7 305.3,544.1 308.7,544 310.7,544.5 314,544 316.7,545 326.1,546.2 329,545.8 329.5,545.4 329.1,544.4 329.4,544.2 332.2,544.7 331.3,543.6 331.4,543.3 331.9,543.1 334.9,543.6 336.8,544.4 337.4,545 343.8,544.9 344.1,545.2 342.9,546.1 343.2,546.1 349,545.5 353.3,545.7 356.9,544.8 369.1,543.9 374.4,542.8 375.6,542 377.2,540.3 375.1,538.4 375,536.9 374.4,535.6 372,533.4 371.8,532.1 371,531.4 372.9,531.2 375.4,531.4 376.8,530.5 376.6,530.1 375.4,529.5 376.2,529.2 376.5,528.2 377.4,527.5 376.2,526.7 376.9,525.6 377.7,525.2 374.9,525.1 375,523.7 376.6,523.2 377,524.2 378,524 378.3,524.3 378.3,522.3 379,522 380.8,522.1 381.1,521.3 380.8,521 381.3,520.5 382.8,520.4 382.4,520 385,519.9 384.5,519.6 384.5,519.2 385.1,519.3 385.2,518.8 387.3,518.4 386.5,518.1 386.4,517.6 387.5,516.8 389.8,517.1 389.6,516.5 391.6,516.1 391.7,515.5 392.5,515.8 394.6,515.3 396.4,514.4 397.1,513.6 401.6,512.7 403.8,511.8 408.7,510.8 409.7,510.9ZM1196.2,63.9 1195.5,63.3 1195.6,63 1200,61.5 1200,63.4ZM659.9,102.2 661.7,102 662.1,102.2 661.4,102.4 661,103 656.6,104.5 654,104.5 656.4,105 655.5,105.2 655.9,106 655.6,106.9 655.2,107.3 655.5,108.3 654.9,109.1 655.1,109.8 653.3,112.6 652.8,112.9 649,112.9 649.2,113.2 648.5,113.2 647.4,113.9 647.8,114.9 647.2,115.3 643,115.3 643.2,114.2 641.6,112.4 642.7,112.5 642.2,111.9 642.9,111.8 642.9,111.3 641.4,110.3 640.2,108.5 639.9,108.6 639.6,107.7 639.1,107.6 639,106.8 638.2,106.3 638.1,105.5 637.5,105.4 637.2,103.4 637.3,103.1 638,103.1 636.1,102.7 635.5,102 635.3,100.8 635.2,101.4 634.7,101.6 634.8,102.4 633.9,103.3 632.8,103.5 631.9,103 632.2,103.4 631,103.8 631.3,104 627.2,106.2 624.9,106.6 623.3,106.6 622.9,106.2 622.4,106.4 621.9,106.3 622.2,105.8 620.2,105.4 618.6,104.6 618.4,103.9 618.7,103.3 620.3,103.8 621.2,103.3 620.3,103.5 619.6,103 619.8,102.3 621.4,101.5 617.2,102.8 617.5,101.5 618.2,101 619.2,101.1 620.7,100.6 619.1,100.5 621.2,98.8 621.9,98.8 621.8,99.5 622.4,98.6 623.3,98.3 620.5,98.8 619.6,99.8 617.2,101.2 617.4,99.7 619,99.6 617.6,99.3 617.1,98.5 618.8,97.7 617.5,98.1 617.1,97.9 616.7,96.5 622.6,96.2 623.5,96.8 623.5,96.4 625.3,96 624.5,95.7 624.8,95.2 624.3,96.1 623.1,96.1 622,95.7 621.3,96.2 617.7,96.3 616.7,95.8 616.6,95.4 617.8,95 616.7,94.5 616.4,94 616.6,93.7 620.1,94 622.4,93.8 620.4,93.8 617,93.2 617.1,92.8 617.9,92.8 619.1,92.1 620.7,92.2 622.3,91.8 620.5,92 621.2,91.3 625.2,91.5 625.6,91.4 625.1,91.1 627,90.9 622.4,90.9 623.1,90.2 625.2,89.7 627,89.7 628.7,90.5 627.2,89.5 627.6,89 628.8,88.9 627.9,88.3 628.6,88 630.5,88 630.3,88.3 630.5,88.5 632.3,87.9 633.4,88.7 635.9,88.5 635.8,87.9 637.9,87.3 637.3,87 638.2,86.7 637.7,86.5 636.4,86.9 636.8,87.2 636.4,87.4 633.5,88.3 632.6,87.7 631.9,87.6 635.2,85.3 638.8,84 637.7,84.2 638.3,83.4 640.5,82.7 641.7,83 643.1,82.2 641.4,82.7 640.4,82.4 640.9,81.4 642.3,80.3 643.4,80.1 642.6,79.7 646.8,79 643.7,79.2 643.6,78.6 644,77.9 645.4,77.4 646.5,77.4 645.5,77 647,76.3 651.4,76 648.1,75.8 649.9,74.8 652,75.5 652.3,74.9 650.8,74.7 651,74.1 649.3,74.4 649.3,74 650.4,73.4 652.1,73.5 651,73.2 653.4,72.6 654.4,73.7 654.2,73.3 654.6,73 654.2,72.9 654,72.3 658.5,71.9 655,71.6 658,70.7 659,69.7 660.3,69.5 660.3,68.9 660.9,68.4 662.9,69 662,68.4 663.3,68.1 664,67.5 665.6,67.3 665.5,68.6 666.5,67.3 667.7,66.8 667.8,67.9 666.8,68.8 667,68.9 668.3,68.2 669.1,68.3 668.4,67.7 668.7,67 670.5,67 670.8,66.7 671.4,66.6 673.2,67.2 672.7,66.4 671.2,65.9 674.4,65.8 675.6,65.4 676.5,65.7 676.8,66.3 677.8,66.7 677.6,66.3 677.9,65.8 680.1,65 681.4,64.3 680.9,63.9 682.5,63.3 684.2,63.9 684.8,63.6 685.9,63.9 684.2,64.8 683.3,65.9 683.5,66.3 684.7,65.9 688.4,63.6 688.9,63.5 689.1,63.8 688.5,64.4 688.8,64.5 688.6,65.3 690,65 691,64 691.8,64 690.8,63.5 691.1,63.3 692,63 693.8,63.2 694.6,63.4 694.6,63.8 693,64.4 694.2,64.4 694,65.8 695.4,64.1 696.1,63.8 699.1,64.5 700.2,64.3 700.8,64.6 700.7,64.9 702,64.9 703.2,65.5 700.9,66.3 695.9,66.2 698.7,66.7 699,67.5 700.3,67.6 700.8,67.1 701.4,67.6 702.4,67.3 705.2,67.7 706.7,67.3 706.6,66.8 710,67.6 709.7,68 707,67.9 707.9,68.4 710,68.4 709.9,68.8 711.5,68.6 711.1,69.5 710.5,69.8 712.3,69 719.5,69.4 725.8,71 728.1,72.1 729.4,72.3 731.9,73.1 732.7,73.1 732.7,72.8 734.6,73.9 736.6,74.3 737.1,75.8 737.9,76 737.3,77.2 733.7,79 728.8,79.8 718.4,78.7 716.1,78 714.9,78.2 714.8,77.8 710.5,77.2 709.5,76.6 709.8,76.4 706.3,76.1 708.3,76.7 708.2,76.9 709.5,77.6 710.6,77.7 710.7,78.2 712.2,78.5 711.2,78.9 713.7,79.2 715.6,80.2 715.9,80.8 715.4,81.6 714.7,82 716,83.4 716.1,84 716.5,84.1 716.2,84.3 716.2,84.8 716.8,85.2 718.8,85.4 721.2,86.7 724.8,87.3 726.6,86.8 726.9,86.4 726.5,85.6 723.9,85.3 721.9,84 721.8,83.5 722.6,83.4 722.9,82.8 723.8,82.7 726.7,83.7 732.5,84.7 733.5,84.1 734.8,84.1 732.7,82.2 732.7,81.3 735.6,80.1 738.3,79.6 740.7,78.3 744.1,78.6 745.5,79.2 745.1,79.6 746.1,79.5 747,80 747,79.2 748.3,77.8 748.1,76.9 747.6,76.3 745.9,75.8 747.4,73.3 747.3,72.5 744.4,71.1 746.8,71.5 750.3,71.4 753,71.7 755.6,73.4 755.6,73.8 751.8,74.1 749.7,75.3 751.9,76 753,77 755,77.3 758.9,76.7 759.7,75.2 759.6,74.7 762.8,74.4 762.5,73.7 763.9,73.8 769,72.3 773.3,71.5 774.3,71.8 773.9,72.1 774.7,72.2 775.7,71.7 774.5,71.3 779.3,70 781.6,70 779.3,70.3 779.9,70.5 779.2,71.2 779.8,71.9 777.5,72.4 781.6,72.4 782.9,72.7 783.1,72.1 784.7,71.4 786.8,71.2 790.4,71.5 793.9,70.4 796.9,70 797.9,70.9 797,71.3 797,71.9 799.1,72.2 799.7,71.8 799.7,71 801.6,70.9 803.1,70 802.9,69.5 802.2,69.6 800.6,68 803,67.2 814,68.2 816.4,68.9 816.3,69.2 823.3,70.4 825.8,71.6 828.3,72.2 830.5,70.2 828.5,70.1 827.1,69.2 826.7,68.4 825.4,68.1 823.5,67.7 823,68.2 822.7,67.5 823.1,66.6 824.1,66.3 823.8,65.9 824.3,64.2 823.8,63.9 822.3,63.9 822.2,63.7 822.8,63.1 822.1,63.1 823.1,62.4 827.6,61.1 830.1,57.8 831.3,56.8 838.7,57 842.7,57.7 841.9,60 840.9,61 839.6,61.8 841.9,62.8 842.3,63.5 842.3,65.1 841.6,65.8 842,67.4 841.9,70.1 845.3,71.7 843.8,72.7 843.9,73.4 843.6,74.1 842,74.7 839.5,76.6 837.9,76.8 838.5,77.7 835.7,78.3 834.6,78 835.6,77.5 834.3,77.7 832.9,77.2 830,77.4 830.6,78.1 833.3,78.7 840.2,79.2 841.1,78.9 841.4,78.1 846,76.7 846.9,75.3 849.2,74.1 849.1,73.1 848,71.9 848.6,70.8 850.4,70.5 854.9,70.1 857.5,71.8 857.2,74.1 859.2,74.8 863.1,74.7 858.6,74.2 858.5,73.3 858.9,72.7 860,72.5 858.8,70.3 853.3,69.2 851.4,69.2 849.4,69.7 845.9,69.3 846.3,68.6 845.2,67.6 845.3,67.3 846.1,66.1 847.8,64.7 845.3,62.6 843.6,61.9 845.6,60.5 850,59.5 850.3,59.1 850.2,58.2 849.3,57.3 851.2,57.3 852,58.1 852.5,59 850.9,60.1 850.8,60.6 851.7,61.2 850.9,61.9 851.1,62.2 852.4,62.4 856.4,62.9 858.6,62.8 861.1,63.6 863.4,63.5 863.6,63.3 861.6,63.2 860.7,62.4 858.3,62.3 854.8,61.5 853.4,60.3 856.2,59.9 858.5,60.5 860.6,60.3 860.1,59.7 858,59.6 859.9,58.9 861.6,58.7 864.7,58.7 869.2,59.7 869.5,60.1 872.2,60.9 877,60.9 877.4,61.1 876.6,61.8 874.4,62.5 874.1,63.3 874.5,64 873.9,64.7 874.1,65.3 875.3,63.7 876.7,63.7 876.8,64.7 875.6,65.9 876.9,66.4 876.9,65.7 878.3,65.5 879.1,64.8 877.2,63 878.5,61.5 878.4,61.1 877.3,60.4 875.5,60.2 873.6,59.1 869.4,58.4 868.9,57.6 869.5,56.8 868.4,56.4 868.1,55.9 868,55.5 868.7,55.1 868.6,54.8 884,54.3 889.6,53.7 890.1,53.9 886,55.2 886.1,55.6 888.9,56.3 886.4,55.4 887,54.9 890.4,54.6 891.9,54 890.7,53.7 888.6,52.5 886.7,52.3 888,51.8 889.7,52.2 890.8,52.1 886,51.2 887.3,50.6 888.8,51.1 889.5,50.9 891.6,50 889.8,49.8 890,49.4 892.2,49.6 900.6,48 913.9,46.8 910,47 909.5,46.7 910.9,46.3 918.6,46.2 920.3,46.4 918.8,47 922,46.7 921.7,47 924.5,46.6 925,46.7 928.9,45.9 932.6,46.6 931.5,47.3 931.8,47.3 932.8,46.9 932.8,46.2 929.4,45.1 936.1,44.9 938.7,45.2 938.9,45 936.4,44.8 937,44.3 936.4,43.7 938.4,42.7 942,41.6 946.7,40.9 952.4,41.6 953.5,42 947.3,43 956.5,43.2 958.1,43.6 955.5,44.8 954.6,44.7 954.7,45 959.1,44.9 960.6,44.2 970.4,44.3 973.6,45.1 973.1,45.4 975.4,45.4 976,46.2 975.5,46.5 977.2,46.1 976.6,45.9 977.6,45.8 978.5,47 979.5,46.9 978.6,48.1 974.9,47.2 976.5,48.1 977.5,48 979.1,48.5 978.7,49 976.4,49.9 966.1,52.3 966.4,52.5 966,52.8 963.6,53.2 960.7,54.4 957.6,54.6 955.6,55.6 954,55.6 952.3,56.8 950.5,57.4 952.4,57.2 954.9,56.2 959.2,56.1 964.4,55 966.2,55.1 969.6,54.2 965.8,54.3 965.6,54 967.5,53.3 970.2,53.5 970.4,53.2 971.8,53.2 970.8,53.4 971.3,53.9 973.8,54.3 976,54.2 976.5,53.9 976.1,53.5 976.8,53.6 978.1,54.5 977.2,55.1 978.3,55.5 978.2,56.5 977.1,57.2 977.7,57.8 978.9,57.9 977.4,57.3 978.5,56.5 978.5,55.9 979.6,55.5 978.4,55 980.2,54.7 984.5,54.3 994.8,54.7 996.5,55.1 994.9,55.1 994.6,55.4 994.8,55.8 999.2,56.7 1008.5,57.1 1009.2,57 1008.4,56.6 1010.5,56.8 1012.1,56 1011.1,55.2 1011.4,54.5 1015.1,54.2 1018.7,54.9 1018.7,55.2 1020.8,54.8 1021.1,55 1021,55.4 1021.8,55.6 1023.4,54.8 1025.8,55.1 1027.6,55.6 1027.5,55.8 1030.3,56.3 1028.7,57 1030.1,57.1 1030.8,57.6 1028.1,58.2 1030.9,58.5 1031.4,58.9 1031.4,59.4 1030.9,59.7 1029.8,59.7 1025.8,58.6 1029.7,60.8 1030.4,60.6 1030.4,60.2 1030.7,60.3 1031.5,60.9 1029.5,61.1 1030.4,61.4 1032.5,62.9 1035.1,63.7 1035.9,63.5 1036.7,64.2 1038.5,63.7 1040.1,62.5 1040,62.2 1040.8,61.2 1042.2,60.2 1043.8,61.3 1045.6,61.9 1049,62 1051.9,61.3 1053.6,61.3 1059.8,62.9 1059.5,62.6 1061,62.2 1059.7,62.1 1060.8,61.3 1062.6,61.2 1064,61.9 1066.6,61.7 1065.7,61 1065.7,60.4 1064.5,60.2 1067.3,59.4 1063.9,59.5 1063.8,58.9 1065.3,58.3 1070.3,58 1068.8,57.2 1069.4,57 1073.5,57.6 1078.4,57.7 1087.5,58.5 1087.4,58.8 1083,58.7 1080.6,59.1 1081.6,59.4 1089.4,59 1087,60.2 1086.7,60.2 1087.4,59.5 1085.9,59.2 1085.5,59.8 1085.9,60.2 1083.5,60.2 1083.3,60.8 1084,61 1086.9,60.6 1090.9,58.9 1094.7,59 1098.3,59.5 1100.1,60.3 1096.4,61 1102.2,61.8 1100.3,62.6 1103.2,62.1 1105.3,62.4 1107,63.3 1105.9,63.4 1108.4,63.9 1119.7,63 1124.8,63.1 1129,63.5 1131.2,64 1133,65 1133.4,65.6 1132.4,67.1 1132.8,67.4 1136.4,68 1136.8,69.7 1137.8,70.3 1137.1,71.2 1136.2,71.5 1137,71.5 1138.6,70.3 1138.3,69.3 1138.5,68.7 1140.6,68 1144,67.6 1156.1,68.3 1159.5,67.6 1160.5,68.1 1161,69.1 1164.4,69.7 1165.4,70.7 1168.5,70.6 1170,69.8 1170,69.6 1168.6,68.1 1167.2,67.9 1168.3,67.1 1168.3,66.3 1175.2,66.8 1177.6,67.3 1178.1,66.8 1186.4,67 1189.7,67.8 1196.2,68.7 1200,70.1 1200,83.1 1198.2,83.9 1195.1,84.7 1192.5,84.3 1189.6,83.1 1187.8,83.2 1190.1,83.3 1190.7,83.8 1190.2,84 1186.9,83.5 1181.8,84.4 1185.6,84.1 1186.9,83.7 1187.8,84.3 1187.1,84.7 1191.3,84.1 1191.6,84.2 1191.4,85.2 1192.3,85.7 1193.5,85.9 1194.1,85.5 1194.9,86.2 1194.8,86.6 1195.5,86.8 1195.6,87.2 1195.8,87.8 1194.9,88.1 1195.5,88.1 1195.8,88.7 1196,88.2 1196.4,88.8 1197.8,89.4 1198,89.7 1197.5,90 1198.6,90.8 1197.1,92.3 1191,91.3 1191.1,90.7 1190.1,90.7 1189.9,91.1 1190.5,91.5 1189,91.6 1181.7,93.9 1178.7,94.3 1177.1,95.3 1176.2,95.1 1176.4,95.6 1174.7,96.1 1174.6,96.5 1168.7,98.6 1167.8,100.1 1166.6,99.8 1165.4,98.5 1164.1,98 1160.5,98.1 1157.4,98.6 1154.2,100.5 1153.8,100.1 1154.5,98.4 1150.3,99.7 1149.8,100.5 1148.4,99.8 1147,100.3 1147.1,100.1 1145.8,99.9 1144.5,100.7 1144.2,102.3 1143.1,103 1143.2,103.4 1140.5,105.2 1139.9,106.4 1140.1,106.9 1141.3,107.6 1142.2,106.8 1144.1,107.4 1144,107.9 1142.6,108.8 1142.5,109.2 1142.7,110.6 1144.2,111 1144.5,112.6 1143.5,113.2 1142.8,113.1 1142.1,112.6 1143.5,111.6 1142.2,111.7 1141.6,112 1141.8,112.5 1140.3,113 1139.1,115 1139.3,116 1140.4,117.5 1138.7,118.3 1137.1,118 1135.9,118.2 1133.6,119.4 1132.8,120.7 1133.4,122.9 1132,122.5 1129.2,123.6 1128.2,123.2 1128.1,123.5 1128.7,123.8 1128.3,124.6 1128.3,125.4 1127,127.3 1122.5,130.1 1121.7,128.7 1121.2,125 1120.4,123.8 1118.5,116 1119.1,113.1 1119.9,111 1122.8,109 1123.3,108.4 1122.8,107.4 1124.8,107.3 1125.6,106.6 1127.6,106.6 1130.7,104.9 1132.8,102.9 1139.2,99.5 1140.2,98.4 1143.2,97.4 1145.7,96.9 1145.2,96.6 1146.7,95.5 1146,95.1 1146.7,94.3 1147.4,92.4 1148.7,91.8 1150.7,92.1 1151.3,91.7 1148.1,91 1144.4,91.5 1143.4,93.7 1143.4,94 1144.2,94.3 1143.6,94.8 1143.3,94.9 1142.9,94.3 1141.3,94.5 1135.9,97.5 1133.9,97.9 1134.6,96.6 1132.6,96.8 1133.2,96.2 1132.9,95.7 1134.2,94.5 1134.4,93.7 1131.8,94.3 1130.6,93.6 1126.9,94.2 1124.9,94 1123.6,94.4 1122.3,95.1 1122.1,95.8 1120.2,96.7 1119.1,97.7 1116.6,98.7 1114.3,100.6 1113.8,101.6 1116.6,101.8 1117.2,102.1 1117.2,102.7 1115.7,102.9 1114.9,102.6 1113.4,103.1 1112.3,102.6 1111.2,102.6 1110.9,103 1109.4,103.6 1107.7,103.2 1107,103.6 1104.4,103.7 1103.7,103.1 1107.5,102.6 1106,102.3 1104.5,101.5 1101.6,101.7 1102.2,101.5 1098.8,100.8 1096.9,101.2 1097.3,101.7 1096,101.6 1095.8,102.1 1096.5,102.1 1095.8,102.5 1095,102.5 1094.2,102 1091.7,102.4 1088.5,101.8 1087.6,102.6 1086.8,102.8 1085.2,102 1079.6,102 1075.3,102.5 1073.4,103.3 1072,104.5 1069.3,105.7 1068.2,107.3 1066.7,107.7 1062.2,110.1 1059,112.9 1050.9,116.9 1050.9,117.6 1052.8,118.1 1056,117.9 1055.7,120.7 1057.2,120.6 1057.5,119.9 1057,119.6 1057.1,119.4 1058.9,119.1 1057.8,119.7 1059.4,120.2 1057.5,121.5 1059.8,121.3 1061.8,120.1 1061.9,120.6 1060.8,121.6 1061.5,121.5 1062.2,120.9 1062.3,118.9 1064.4,119.4 1066,119.1 1069,121.3 1071.2,122.4 1071.3,122.7 1070.6,123.3 1069.5,123 1070.9,123.9 1070.8,124.8 1070.4,125.2 1071.6,126.1 1071.2,126.9 1069.8,127.9 1068.4,130.7 1068.5,132.9 1068.7,133.1 1068.2,133.6 1068.4,134.7 1067.7,136.5 1067.9,136.8 1067,138.6 1064.6,140.4 1063.3,142.1 1062,143.1 1061.1,144.9 1059,147.3 1056,149.4 1053.8,151.7 1052.9,152.1 1051.6,153.9 1050.4,154.9 1046.7,156.8 1043.9,157.7 1042.4,157.1 1041,157.1 1041,155.6 1039.8,156.3 1039.6,156.3 1040,155.7 1039.3,155.8 1037.2,157.9 1035.7,157.8 1036.1,158.3 1035.8,158.9 1034.1,159.4 1032.5,161 1032.4,163.8 1031.1,164.2 1028.4,166.2 1025.2,167.4 1025.2,168.5 1024.6,169.3 1026,169.7 1027.8,171.1 1031.4,176.5 1031.3,179.8 1031.9,179.8 1031.9,180.2 1030.7,182.7 1028.4,183 1028.1,183.8 1026.8,183.3 1025.7,183.5 1025.5,183.7 1025.7,184.3 1024.7,183.9 1024.9,184.6 1024.4,185.1 1023.9,184.8 1024.2,184.1 1023,185.2 1022.5,185 1021.8,185.6 1021.6,185 1020.9,184.4 1021.7,184.3 1021.6,184.1 1022,183.9 1021.4,183.9 1021,182.8 1022,181.4 1021.6,181.2 1022.5,180.4 1021.8,179.4 1021.6,177.7 1020.6,177.7 1020.5,177.4 1021.6,176.6 1022.6,176.8 1022.9,177.3 1023.3,176.9 1022.5,176 1022.6,175.7 1021.9,174.3 1022.1,174.1 1021.2,173.7 1020.4,174.2 1020.2,173.8 1019.2,173.4 1017.9,174.3 1017.7,173.9 1016.6,173.6 1017.4,173.1 1015.6,172.9 1016.2,172.6 1016.9,171.5 1018.5,171 1017.2,170.6 1018,169 1017.9,168.2 1015.9,167.5 1015.5,167.9 1014.5,166.6 1013.7,167.2 1012.2,167.1 1011.9,167.4 1009.5,168 1007.8,168.8 1006.6,169.8 1005.6,170 1005.5,170.4 1003.9,170.9 1003.7,170.3 1005.6,169.6 1005.4,169.3 1006.1,168.7 1004.3,168.7 1004.2,168.2 1005.1,167.9 1005.1,167.2 1006,166.8 1007.5,165 1006.2,163.9 1006.1,163.4 1005.8,163.8 1003.9,163.7 1001.6,165.9 998,167.5 997.4,168.6 996.6,169.4 994.3,169.8 993.5,169.2 992.6,169.6 991.8,171 992.2,171.9 993.4,172.7 996.5,173.2 997,174.3 996.6,174.5 996.5,175.6 997.6,176.2 999.2,176.1 999.6,175.5 1001,174.6 1000.9,174.4 1002.5,173.9 1005.5,175.1 1006.5,175.2 1006.9,174.9 1008.9,175.3 1008.2,176.4 1008.4,176.8 1007.8,177.2 1007.2,176.8 1006.4,176.8 1003.5,178 1002.7,177.9 1003,178.5 1002.4,178.6 1002.1,179.6 1001.3,179.8 1001.1,179.2 1000.6,179.3 1000.3,179.6 1000.9,180.1 998.1,182.3 997.2,183.8 997.3,184.2 1000.9,185.8 1002.9,189.9 1002.8,191.1 1004.5,191.9 1004.7,192.6 1006.2,193.9 1006.2,194.3 1005.6,194.3 1004.5,193.8 1003.2,193.8 1001.7,193 1000.1,193.5 1002.4,193.4 1002.6,193.9 1005.5,195.6 1006.3,196.9 1004.7,197.4 1002.7,198.8 1001.5,198.7 1000.6,199.2 1001.6,199 1002.1,199.6 1004.2,199 1005.6,200.1 1006.9,200.4 1005,201.7 1006.3,201.2 1006.6,201.7 1006.4,202.9 1005.7,202.5 1004.8,202.9 1005.6,203.5 1005.1,203.6 1005.5,203.8 1004.9,204.5 1005.4,205.7 1004.2,205.9 1003.8,205.6 1003.2,206.5 1002.5,206.6 1002.8,207 1002,208.1 1002,208.6 1000.9,209.7 1000.3,211.1 999.6,211.3 999.4,210.5 999,210.9 998.6,210.7 999.6,212.2 998.2,213.2 997.1,212.9 997.8,213.5 998.7,213.3 998.5,214.7 998.7,215.4 997.3,215.2 997.6,215.9 996.6,216 996.4,216.9 995.5,217.2 995.7,217.5 995.5,217.9 993.6,217.9 993.4,218.4 992.8,218.4 993.4,218.7 993.5,219.2 992.1,220.5 991.6,220.5 991.2,221.4 991,221 990.3,221.4 989.7,221.2 989.5,221.8 988.8,222.2 989,222.4 988.5,222.7 988.2,223.5 987.5,223.4 986.2,224 985.5,223.8 985,224.3 984,223.9 982.8,224.6 982.2,224.1 981.8,224.9 980.9,224.9 981.1,225.3 980.9,225.7 979.7,225.3 980.1,225 978.7,223.8 978.7,222.9 978.4,223 977.8,223.6 978.5,224.7 978.5,225.9 977.2,226.4 977,226 976.5,227 976,226.9 975.3,227.4 974.5,226.7 974.6,227.3 974.3,227.5 973.1,227.2 972,228.1 970.1,228.3 968.6,229.3 968,228.9 967.2,230.2 967.9,230.5 967.7,231.1 968.4,231.6 967.8,232.4 966.5,232.3 966.3,232 966.6,231.8 965.5,230.3 965.6,229.6 966.4,228.4 965.6,228.3 965.1,227.7 965.1,228.2 963.6,228.5 963.7,228 962.6,227.9 962,227 961.6,227 961.7,227.9 961.1,227.7 960.8,228.1 959.4,228.3 958,229.1 957.8,229.8 957.2,230.2 955.6,230 955.8,230.9 955.2,231.6 955.1,232.4 953.3,233.5 952.1,236.8 953,238.3 955,240.2 954.9,240.9 954.6,240.8 959.4,245.6 960.1,245.6 962.7,248.7 964.3,253.8 964.2,255.7 964.7,256.8 964.8,258 964.5,257.5 964.1,257.8 964.3,258.7 964,258.6 964.2,260.2 964,260 964,260.9 963.5,261.4 963.3,262.2 960.3,263.7 960,264.3 957.5,265.3 956.7,264.5 956.5,265.3 955.8,264.9 955.4,265.1 955.8,265.2 955.9,265.7 954.9,265.7 956,266.3 955.3,267.1 953.8,265.9 955.2,267.9 954.6,268.1 952.8,266.7 953.9,268 953.9,268.7 951.7,269.7 950.4,271.2 949.2,271.3 949.7,270.8 949.4,270.7 949.5,268 949.7,267.3 950.3,267 950.1,266.4 949.3,266 948.9,266.1 947.5,264.9 946.2,264.5 945.5,265 945.3,264.8 945.1,264.4 945.7,263.7 945.1,262.8 944.5,263.6 943.8,263.6 943.8,261.8 942,259.3 941.8,259.6 940.9,258.7 940.8,258.9 939.1,257.7 936.3,257.8 936.5,255.2 935.3,254.8 933.4,255.5 933.6,256.5 933.2,257.7 933.3,259.4 930.6,265.6 930.8,269.1 932.8,269 933.3,271.4 933.8,271.9 933.9,271.6 934.3,272.4 935.2,275.9 934.8,275.7 934.6,274.9 934.3,274.8 934.2,274.1 933.9,274.7 934.7,276 935.3,276.1 936.7,277.1 938.3,277.1 939.3,278.4 941.1,279.4 941.8,280.5 944,282.5 944.8,284.4 944.5,287.4 944.8,288.3 944.8,290.2 946,291.4 946.6,292.5 947.6,295.1 947.3,295.5 946.6,294.6 946.6,295.2 945.6,295.2 944.9,295.6 944.5,294.8 942.4,293.8 937.7,290.4 937.7,289.2 935.7,286.8 936,286.6 935.4,285.4 934.5,280.1 933.7,278.5 932.3,277.1 932.4,276.3 931.8,275.9 932,275.5 931.2,275.4 930.9,274.6 930.3,274.3 930.2,273.7 929.3,273.1 929,272.5 928.6,272.2 928.1,272.7 927.7,272.6 927.5,270.8 929,266 928.5,266.6 928.2,264.4 928.9,263.4 929.1,261.4 929.6,260.9 928.8,260.9 929,259.2 928.7,259.2 928.9,258.8 928.6,256.1 927.3,253.4 927.2,254.5 927,254.3 927,252.8 926.4,251.2 926.7,251.2 926,250.5 925.7,247.1 925.3,246.6 925.8,244.8 924.6,244.9 924,243 922.8,242 923,243.2 922.6,244.3 921.4,245 920.6,244.1 921.1,245.2 919.2,246.1 918,247.6 917.7,247.5 917.8,246.3 917.3,247.2 916.5,247.3 916.3,246.1 915.5,247 915.7,245 914.8,246.4 914.1,246.6 914.2,244.9 915.3,241.4 914.8,239.3 913.9,237.6 914.2,237.5 913.6,237 913.5,235.7 913.1,237 912.4,236.6 911.6,235.4 912.7,235.9 913.3,235.2 912,234.1 912.4,233.6 910.8,233.1 910.5,233.2 910.4,233.8 910,233.1 910.3,232.7 910.1,232.7 910.2,232.1 909.4,232.7 909.6,232.2 909.1,231.5 909.1,232.3 907.7,230.7 906.9,229.4 906.2,225.5 906,225.7 904.9,223.7 904.1,224.5 903.2,224.7 902.2,223.2 902,221.4 901.9,221.9 900.9,221.8 902,222.4 902,222.9 901.6,223.2 901.8,223.7 901.5,224.2 902.1,225.5 900.8,227.2 900.2,227 900.7,226.1 899.8,226.6 899.7,226.3 900,225.1 899.6,225.4 899.4,226.7 898.6,227.4 898.3,225.7 898.3,227 897.8,227.6 897,227.1 896.8,226.4 896.8,226.9 896.5,226.9 896.8,227.8 896.2,227.5 895.8,228.1 895.8,226.6 895.5,226.3 895.3,227.8 894.8,228 894.3,227.5 894.2,227.9 893.7,227.9 893.5,227.7 894,226.2 893.1,225.4 893.9,226.3 893.2,227.2 890.3,228.3 889.5,229.2 889.9,231 889.2,232.3 887.9,233.3 887.5,233.2 887.7,233.4 887.4,233.7 885.3,234.4 885,234.3 885,233.7 884.2,234.1 883.9,234.7 884.8,234.6 882.6,236.2 880.3,239 878.8,239.8 877.3,241.3 874.5,243 874.2,244.8 872.5,245.6 871,245.5 869.9,247.5 868.8,247 867.6,247.6 866.8,249.8 867.3,251.7 867,252.6 867.7,255 867.2,254.3 866.9,254.6 867.8,255.5 867.4,257.7 866.2,260 866,261.8 865.6,262.3 866,262.2 866.2,262.7 866.1,265.6 864.4,265.8 863.1,268.1 863.4,268.9 864.7,269.4 863.3,269.1 861.4,269.6 860.6,270.4 860.2,272.1 858.4,273.1 856.9,272.3 855.2,270.3 854.4,268.5 854.1,266.9 854.6,268.2 854.9,268.2 854.5,266.9 854,266.4 852.4,262.1 849.8,258.1 847.9,251.7 846.5,249.8 846,248.7 846.4,248.7 845.9,248.1 846.1,247.8 845.6,247.6 844.5,245.1 842.9,237.9 843.4,236.6 843.2,236.2 842.8,236.7 842.7,236.4 842.7,235.7 843.3,235.7 842.6,235.5 842.2,233.9 843,231.1 842.7,229.6 842.1,228.8 842.4,228.4 842,228.5 843.7,227.5 841.8,227.7 842.3,226.8 841.7,226.7 841.8,226.1 842.7,225.9 840.6,225.8 841,226 840.9,226.4 840.1,227.3 840.7,227.6 840.8,228.2 840.1,229.5 836.7,230.9 835,230.5 833.4,229.4 829.9,225.7 830.2,225.2 830.9,225.7 833.9,224.8 835,223.3 835,223 834.5,223.5 832.2,224.1 829.4,223.2 828.1,221.4 829.3,220.5 827.4,221.3 827.2,220.5 827.1,220.8 826.2,220.3 825.6,220.6 825.5,220.3 825.2,220.4 824.4,219.4 823.9,217.5 822.3,217.1 822.3,215.9 821.4,214.7 820.7,214.7 820.4,215 821.6,215.2 815.9,215.6 815.5,216.1 813.5,215.3 811.9,215.5 811.6,216 808.9,215.8 807.7,216.2 807.3,215.9 806.4,216.2 805.1,216 804.7,216.3 802.2,215.7 801.7,215.2 801.3,215.6 798.2,215.1 796.8,215.3 796,214.8 792.7,214.5 791.1,214 790.1,210.7 789.1,209.6 787.1,209.5 785.5,210.1 784.7,210.8 782.1,211.6 780.8,211 779,210.9 775.6,208.9 774.9,207.9 773.4,207.3 772,207.1 770.9,206.2 770.2,204.2 769.6,203.8 769.6,203.1 768.9,202.8 768.8,201.9 767.2,200.3 766.9,199.3 765.2,199.9 763.3,198.8 764,198.7 764.1,198.4 763.3,198.3 762.8,199.9 761.5,200.2 759.9,200 760.5,201.4 759.9,201.3 759.1,202 760.2,202.1 762.7,207 762.7,207.6 764.1,208.4 763.9,208.5 764.7,209.4 767.2,211.1 766.7,211.1 767.4,212.3 767.2,213 766.8,213 766.9,213.5 769.3,217.4 769.2,215.3 770,213.4 770.9,212.8 771.8,213.7 771.6,214.9 772,216.5 771.4,217.8 770.9,218 771.4,218.2 771,218.9 772,218.9 772.6,219.2 772.8,220 773.7,220.1 775.5,219.5 779.3,219.8 780.5,219.4 781.3,219.1 782.5,217.3 786.5,214 787.2,212.6 788,212.2 787.7,214.5 787.9,216.6 788.8,218.4 790.7,220.3 794.4,221.3 795.3,221.2 795.9,221.6 798.1,224.5 799.4,225 799.4,225.6 797.9,228.3 796.3,229.6 794.9,232 794,231.9 794.2,231.3 793.9,231.4 792.9,232.5 792.4,234.4 792.7,236.6 789.4,237.5 787.9,240 784.9,240.5 784.2,241.4 784.3,242.3 783.5,243.2 780.2,243.3 778.7,244.1 775.3,245.1 774.1,246.1 774.1,247.8 771.1,249.2 764.5,251.2 762.2,253.2 760,253.2 758,254.5 756,255.1 752.2,255.5 750.1,257.3 748.7,257.3 747.9,257.8 746.4,257.9 745.4,257.5 745,257.7 744.1,255.8 744.3,254.4 743.6,253.3 743.1,250.2 742.9,249.6 742.2,249.2 742.7,248.9 742.4,247.8 742.8,246.6 742.6,245.2 741,241.9 738.9,240 737.4,237.7 735.9,234.1 733.6,232.4 732.4,232 730.9,230.1 730.3,229 730.5,228.3 730,227.1 730.2,224.7 728.2,221 726.4,219.4 725.1,219 723.9,217.3 724.2,216.8 723.8,215.7 717.3,206.6 715.7,206.2 715.4,206.5 716.6,201.5 715.8,202.4 714.7,206.6 714.1,207.5 712.5,206.5 710.8,204.8 710.4,203.4 709.1,201.6 708.6,200.1 708.2,200.2 707.9,201.2 708.7,202.3 708.9,203.6 711.8,207 711.8,208 712.8,209.4 713.2,211.2 717.3,218.4 719.3,220.2 718.5,220.3 718.3,220.7 719,223.5 719.7,224.2 720.8,224.6 722.9,226.6 723.1,228 724.2,229.6 724.2,229.9 723.8,229.7 723.8,230.1 724,232.9 724.9,237.3 728.6,239.8 729.7,241.9 731,246.9 731.7,248.2 732.6,249.6 732.9,248.4 734,250 737.3,251.3 738.9,253.4 740.8,254.7 741.3,256 741.7,255.9 742.7,257.1 743.6,257.3 744.5,258.8 744.5,259.9 742.1,261.5 741.7,261.4 741.8,261.7 743.9,261.4 746.2,264.1 747.6,265.1 749.8,265.2 752.7,263.9 755.2,264.2 758,262.8 759,263 761.9,262.3 763.5,262.4 767,261.6 769.3,260.1 770.8,260.6 770.3,262.2 770.5,264.5 770.1,265.2 770.6,264.8 771.3,265.4 769.8,265.5 769.4,268.6 767,272.7 766.2,273.5 765.6,275.1 764.1,277.4 763.5,279.4 759.9,285 753.5,291.7 749.7,294 745.7,297.1 739.9,303.2 738,306.2 736.7,306.5 736.3,306.7 736.4,307.3 736,308 735.5,308.5 734.3,308.8 733.7,310.8 732.9,311.9 731.6,314.9 730.8,315.6 729.3,320.2 729.6,321.1 731.8,323.4 731,325.1 731,326 731.4,326 731.5,326.7 731,328.1 731.5,329.8 732.1,330.6 732.6,333 732.4,333.3 734.6,334.5 735.4,335.5 735,335.9 735.3,336.1 734.7,337.8 735.1,340 735,341.6 735.3,342.1 734.8,343.3 735.2,343.3 735.3,347.1 735.7,347.4 735.5,348.5 735.8,348.1 736.1,348.2 736.1,349.3 735.4,350.4 735.2,351.6 733.3,354.1 732.6,354.3 732.8,354.8 730.3,356.6 727.1,357.5 725,358.6 723.1,360 721.3,362.6 720.9,362.4 720.8,362.9 719.5,363.3 716.5,366 715.5,365.7 715.9,366.1 715.7,368.2 716.6,369.4 717.6,372.2 717.7,374.7 717.9,374.8 718.2,373.7 718.5,374.3 718.3,375.5 718.6,376.5 717.9,379.3 718.5,379.4 718.1,380.6 716.6,382.2 711.2,384.2 709.3,385.5 708.6,386.7 709.5,387.6 709.8,386.9 709.6,389.4 707.9,395 704.5,397.9 699.9,404.4 692.9,410.2 688.7,412.4 686,412.5 685.2,413.5 683.3,413.2 682.8,413.9 682,413.9 679,413.3 677.6,413.6 675.2,413.4 674.2,413.6 672.6,414.6 668.4,414.9 666.7,416 664.3,415.4 664.4,415 663.7,414.5 662.8,414.5 662.5,413.6 661.7,413.7 661.5,414.5 661.2,414 661.4,412.4 659.5,409.4 659.9,409 660.4,409.2 661.1,408.3 660.7,405.8 657.8,401.5 655.8,396.7 654.9,395.5 652.4,393.2 651.1,391.3 650.4,389.3 650.5,388.4 649.9,387.7 649.5,383.4 648.3,380.7 648,376.6 648.4,376 648.2,374.8 644.8,369.7 643.9,367.3 641.5,363.1 639.3,360 639.2,352.8 640.1,351.7 641.8,344.8 643,343.4 643.3,342.6 644.7,341.7 645.6,340.4 646.2,336.8 643.3,330.2 644.5,329 644.6,327.9 642.7,323.2 640.9,320.4 643.6,319.5 641.5,320 640.8,319.4 640.6,317.7 639.3,315.2 634.5,310 632.4,308.2 633.5,308.5 632.1,307.9 631,306.3 631.6,306.5 631.6,306.3 630.9,306.1 630.1,304.4 631.1,305.4 631.7,305.2 631,305.1 631.2,304.4 630.7,304.6 630.2,304.3 629,302 629.8,302.3 631,301.2 631.2,298.9 631.6,299.5 632.7,299.9 633.3,299.4 631.8,299 631.1,298.2 631.7,297.8 632.1,298.1 632,296.5 631.3,296.2 632.7,293.6 633.2,289.7 632.2,288.2 632.6,287.9 632.1,288 631.9,287.3 632.5,287.2 632.1,286.8 632.3,286.5 631.6,286.4 631.4,286.9 630,286.4 629.7,284.8 628.9,284.4 629,284.8 628.6,284.9 628.6,284.2 628.1,284.2 627.5,283.6 627.6,284.8 625.5,284.9 625.1,284.5 624.3,284.8 623.6,284.3 623.8,285 623.1,285.4 622.6,284.3 622.9,285.4 622.1,285.5 621.9,285.1 621.8,285.5 620.9,285.6 620.9,285.2 620.7,285.7 620.3,285.7 618.6,284.5 618.3,283.9 617.9,282.2 618.5,281.8 618,282 617.3,281.6 618.2,281.3 617.8,281 617,281.2 616.2,279.9 614.8,278.8 611.5,278.6 612.4,278 611.4,278.3 611.1,278.7 604.4,279.5 603.7,279.8 603.2,280.6 600.9,280.8 593.3,284.1 589.2,283 589.9,282.9 589.4,282.7 589.3,282.2 588.8,282.9 586.3,282.3 584.6,282.5 586.5,282.6 583.7,282.9 582.4,282.6 582.1,282.8 583.1,282.9 580.3,283.3 574.9,285.5 572.5,284.7 569.6,283.2 565.7,279.7 564,279 563.8,278.4 562.4,277.7 560.9,276.4 558.4,275.4 558.4,274.2 557.7,274.3 557.2,273.9 556.8,272.8 556.2,272.6 555.8,271.9 556.4,271.9 557,271.2 556.1,271.4 556,270.5 556.5,270.4 555.8,270 555.8,269.4 555.2,268.6 554.4,268.2 554.4,266.9 553.9,267 553.2,266.2 551.9,265.8 551.3,264.8 551.4,264.1 551.1,264.4 550.7,263.6 550.4,263.4 550,264 549.8,262.9 549.3,263.2 549.3,262.8 548.7,262.6 548.6,261.7 549.8,261.3 549.2,261 548.6,261.3 548.3,260.7 549.7,260.1 546.9,260.7 546.9,260.2 546.2,260.3 545.6,259.8 545.9,259.2 545.2,259.3 544.1,258.4 545.2,258 544.7,257.6 544.1,257.9 543.9,255.5 544.2,255.2 544.4,255.1 545.3,255.8 548.6,255.1 545.2,255.5 544.1,253.7 544.6,253.2 544,253.3 542.8,251.2 542.2,250.9 541.8,251.2 541.5,250.8 542.8,250.3 544.8,247.6 545.1,244.7 546.4,241.5 546.4,238.3 546,236.7 545,235.5 545.6,235 545.2,235.1 546,232.6 545.2,231.2 544.9,231 544.6,231.2 543.7,229.7 543.3,229.9 543.2,230.6 543,230.5 543.6,227 545.5,224.7 546,223 547.4,220.7 546.7,221.1 547,220.5 550.3,217.6 550.7,215.3 551.8,212.8 554.7,210.9 556.1,207.8 556.8,207 561.5,205.6 565,203.1 566,202.1 567.8,199.6 567.8,198.5 567.1,197.6 567.3,195.3 568.8,193 569.2,191.4 571.6,189.2 577,186.8 578.8,184.1 580.3,180.7 582.4,180.3 582.2,180.8 582.5,181.3 584.6,182.6 585.6,182.8 587.7,182.4 588.7,182.6 590.1,182 590.5,182.9 593.6,183 596.9,181.1 598.6,180.5 599.8,180.6 601,179.5 604.2,178.3 608.6,178 609.9,177.4 612.6,177 615.9,177 617.7,177.8 621.6,176.4 623.1,176.9 624.1,176.8 624,176.4 624.8,176.5 626.4,177.1 629.4,176.7 630.5,176 632.3,175.5 632.8,175.6 632.8,176.2 632.9,175.8 634,176 634.3,177.4 634.7,177.6 636.5,176.5 636.8,176.4 637.1,177.1 635,179.2 635.3,180.4 636.7,181.2 637.1,182.5 635.6,184.4 633.5,186 633.5,186.5 634.4,187.6 635.7,187.7 635.7,188.3 636.5,187.9 637.5,189 637.3,189.2 640.9,190.5 642.5,190.7 644.3,190.3 650.6,192 651.2,192.8 651.7,194.5 652.4,195.2 659.4,196.9 663.1,199 664.3,199 665.3,198.6 666.7,197.3 667.1,196 666.4,193.9 667.1,192.6 668.7,191.4 672.1,190.2 674,190.3 677,191.3 677,192.2 677.6,192.6 679.3,192.8 680.4,193.3 682.9,193.4 684.1,194.9 686.3,194.6 689.2,195.1 696.9,197.2 699.8,195.9 700.7,195.8 701.3,195.1 703.1,194.8 701.9,195.3 703.3,195.1 703.6,194.7 705.1,195.1 706.3,194.9 707.1,195.5 706.3,195.1 705.9,195.7 707,196.4 707.6,196 707.5,195.7 708.7,196.4 713,196.1 714.9,194.7 718.8,185.8 719.9,184.8 719.7,181.9 719.2,181.4 719.9,180 719.4,179 720.6,177.8 720.6,177.3 720.2,177 718,178.1 715.7,177.3 712.3,179.4 709.3,179.9 707.9,179.4 706.7,178.2 704.1,177.3 702.1,177.1 701.5,179.1 700.8,179 699,179.5 697.4,178.9 696.6,177.6 694.3,177.3 693.7,177.8 693.4,177.9 693.6,177.5 691.8,177.7 691.6,177.5 693.4,177.2 694.1,176.6 690.9,176.7 691,176.2 691.8,176.1 690.7,175.4 690.2,174.5 690.7,174.2 690.8,173.4 687.6,172.4 688.1,172.1 688.1,171.2 688.9,172.2 689.1,171.9 690.5,171.8 689.7,171.7 689.2,171 690,170.4 689.4,170.1 689.5,169.6 688.9,169 689.7,168.2 687,168.4 687.3,166.7 689.1,165.3 690.9,165.1 691.6,165.6 692.4,165.6 692.8,165.4 692.4,165.1 692.9,165 693.3,165 693.2,165.4 696.7,165.4 696,164.9 699.5,164.1 697.9,164 697,163.5 696.8,163.3 697.2,162.6 704.2,163 704.9,162.3 707.7,160.9 711.3,159.9 715.8,160.1 716.7,159.8 717.2,159.9 717.1,160.4 717.7,160.9 718.5,161.2 720.2,161.1 720.6,161.9 721.4,162.4 722.6,162.1 723.6,162.7 727.9,163.6 731.4,163 734.2,163.5 738,161.9 739,161 739.2,160.1 738.1,157.5 732.9,155.1 729.1,152.4 727.3,151.9 726.2,151 725,151 724,150.1 722.1,149.5 723.1,149 722.4,148.8 722.9,148.6 724,149.1 725.5,148.7 725.4,148.1 726.4,146.7 726.7,146.5 726.9,146.9 727.3,146.4 728.3,146.4 726.9,145.4 726.4,145.3 725.9,144.5 728.3,144.5 728.1,144 730.9,143.2 730.7,142.4 728.9,142.9 728.5,142.8 729.2,142.5 728.6,142.5 727.3,143.1 725.1,143.1 722.6,144.3 721.9,144.1 719.4,144.6 716.7,146.3 717.6,145.7 717.4,145.2 716.2,146 716.7,147.7 718.2,148.9 720.6,148.5 721.9,148.7 721.3,149.8 719.6,150 718.2,149.7 717,150.7 714.9,150.9 713,152 711.5,151.5 712,150.3 711.9,149.7 708.4,148.7 712.2,146.8 712,146.3 711.4,146.5 710.7,146.1 708.3,146.4 706.1,145.7 705.9,145.6 706.7,145.2 705.2,144.8 707.9,145.1 708.6,144.6 706.8,144.5 705.9,142.6 706.4,143.6 706.2,144.5 705.1,144.5 705.2,144.1 704.7,144.6 702.7,144.8 702.2,145.8 700.7,147.1 698.8,147.6 699.1,148.9 698.5,150.5 696.8,150.8 697,150.1 696.4,150.1 696,151.4 696.3,151.4 695.5,152.3 695.2,155 694.9,155.4 693.8,155.3 693.1,156 693,157.5 691.6,158.4 693.3,159.8 693.3,160.5 694,161.5 696.9,162.6 696.5,163.3 693.9,163.1 691.7,163.4 690.9,164.4 689.2,165 687.3,166.4 687.5,165.6 689.3,164.6 687,164.6 686.2,163.9 683.7,163.4 682.6,163.8 681.6,163.5 680.3,164.3 679.2,164.2 679.6,165.3 680.7,165.6 681.1,166.2 679.7,165.5 679.1,165.6 679.9,166.3 679.8,166.8 678.9,165.9 678.1,165.8 678.1,166.3 678.8,166.9 678,166.7 677.7,165.9 676.3,165.3 676.4,164.7 675.4,165 675.3,166.5 677.8,169.4 677.2,169.7 677.2,169.1 676.4,169 676.1,169.1 676.3,169.4 676.6,169.9 676.9,169.9 675.2,170.4 677.5,171.1 678.9,172.2 679.9,172.4 680.1,172.9 680.1,174.4 678.3,173.2 676.8,173.7 677.3,174.6 678,174.7 678.3,175.2 677.2,175.6 676.7,175.1 675.8,174.9 677.2,178.5 675.7,177.4 675.4,177.4 675,178.5 674.8,178.4 674.6,177.7 673.6,176.6 673.2,176.7 673,177.5 671.9,176.4 672.3,175.4 670.4,173.7 671.3,172.7 672.2,172.7 672.7,172.2 676.4,173.5 676.3,173.2 677.1,173.1 677.2,172.7 674.7,171.9 674.4,172.1 673.2,172 671.6,172.3 671.1,171.7 670.6,172.2 669.2,170.4 670.4,170.3 670.4,169.9 669.3,170 667.7,168.9 666.2,166.5 664.7,165.7 664.4,165.3 664.9,165.3 664.5,164.5 665.3,160.7 664,160.2 662.2,158.5 656.8,156.6 659.1,157.2 656.3,155.4 654.6,154.9 653.3,154.9 653.1,154.5 650.6,152.8 650.4,152.5 651.6,152.4 649.9,151.3 649.5,149.7 648.5,149 647.7,148.9 646.6,150.5 646.2,150.5 645.4,149.6 645.1,148.4 645.9,147.9 645.4,147.4 644,147.4 643.4,147.9 640.9,148.5 640.8,149.2 641.7,150.1 640.8,150.9 641.3,152.6 645.2,154.8 646.7,157.7 648.5,159.2 650.6,160.2 653.9,160.3 653.8,160.8 653,161.3 653,161.6 659.8,164.5 661.5,165.9 661.1,167.3 660.3,166.9 659.6,165.7 658,165.5 657.3,165 656.4,165.1 655.6,166.2 655.1,167.5 657,168.7 657.2,170 655.4,170.7 655.2,172 654.3,172.5 653.5,173.5 652.4,173.5 652.2,173.2 652.1,172.7 653,171.7 652.9,171.3 654,170.8 654,170.2 652.3,166.7 649.8,165.9 649.8,165.1 649.2,164.4 647.8,164.7 648.2,164.2 646.8,164 645.8,162.5 643.6,162.5 642.1,161.8 638.8,159 637.1,158.7 637.2,158.2 635.7,156.9 635,156.8 635.1,156 634,153.5 631,152.3 629.2,151.9 626.7,153.7 624.2,154.3 621.9,156 620.4,156.4 618,155.9 616.9,155.2 615.7,155.4 613.5,154.7 610.9,156 610.1,157.2 611,159 610.5,159.5 610.8,160.2 606.9,162.4 603.4,163.1 602.4,163.9 603,164.3 602,164.6 598.9,168.3 599.3,169.8 600.7,170.8 598.3,172.3 597.3,174.1 597.6,174.6 595.6,174.8 594.5,175.4 593,177.4 585.4,177.6 584.4,178.3 582.8,178.6 582.1,179.6 581.2,179.9 579.9,179.4 579.1,178 578.7,177.9 578.6,177.6 579.3,177 578.7,177.2 577.1,176 577.1,175.7 573.9,176.6 571.3,176.3 570,176.6 570.6,175.2 570.4,171.8 571.1,171.9 570.7,171.6 569.3,171.8 569.2,171.1 569.9,170.8 570.2,170 570.7,169.7 570.2,169.9 569.5,170.9 568.8,171 568.4,170.7 568.8,168.9 569.5,168.2 570.5,166.3 570.4,165.8 571.1,164.2 570.8,161 570.4,160.8 570.7,160.2 570.4,160.2 570.4,159.6 571,159.1 570.6,159 570.9,158.6 570.6,157.9 569.9,158 570.2,157.3 569.2,156.7 569.4,156.1 570.4,155.6 572.1,155.3 572.5,155.2 572.5,154.7 574.3,154.1 576.5,154.8 580.5,154.5 584.9,155.3 588,154.9 589.8,155.4 590.4,155.2 593.4,155.5 595.1,154.8 595.8,151.5 596.4,151 596.2,150.8 595.8,151.1 596.4,148.2 597.2,148.7 598.2,150 597.4,148.4 596,147.6 596.6,147.5 596.2,145.6 594,145 593,143.8 593.3,143.2 592.7,142.8 592.8,142.6 594.2,142.6 591.7,142.3 591.9,141.8 590.8,141.6 590.7,141.2 587,140.5 585.6,140.6 585.2,140.1 584.4,139.9 585.6,139.4 584.7,139 585.9,139 584.3,138.8 584.3,138.2 589.2,137.2 590,137.4 591,138.2 591.8,137.8 593.3,138.1 593.6,137.7 595.4,137.8 594.8,137.3 594.7,136 593.8,134.4 595.8,134.4 596.2,135.4 599.5,135.7 601.4,135.2 600.4,135 600.6,134.3 604.7,133 605.3,132.5 605.3,130.9 605.9,130.2 611.4,128.7 614.1,128.7 611.5,128.2 612.5,128 614.2,128.4 613.3,128 613.9,128 613.2,127.3 613.4,126.9 614.9,125.6 615.9,123.5 616.9,123.5 618.4,122.4 620.2,122 622.7,121.9 624,122.4 623.5,122.1 624,121.2 625.4,121 626.7,121 627.3,121.9 627.8,121.3 628.3,121.6 628.3,122 628.7,120.4 630.7,120.5 632.6,121.5 631,120.5 629.9,120.2 629.7,119.1 628.8,119 628.8,118.7 629.9,118.2 628.9,117.4 628.6,116.2 628.9,116.1 628.7,115.3 627.1,114.7 627.2,111.3 628.9,111.7 629.6,110.9 630.2,110.7 630.7,111 630.8,110 630.4,109.9 629.2,110.9 628.2,111.1 627.6,110.8 628.7,109.6 631.4,109.4 633.2,108.1 635.4,107.5 634.8,108.1 635.1,109.2 634.3,110 634.3,111.3 636.4,111.9 635.8,112.5 634.4,112.6 633.9,113.8 633,113.9 633.4,114.1 632,115 632.2,115.8 631.5,116.5 632.3,116.7 632.5,117.3 633.4,117.8 632.9,118.4 635.8,118.9 636.7,118.7 636.9,119.1 636,119.7 636.2,120 638,120.2 639.3,119.5 640.4,119.4 641.9,118.4 643.4,118.6 644.8,119.5 645.7,119.5 646.5,120.7 648.6,121.2 648.5,120.6 646.4,120.4 646.1,119.6 647.9,120.3 654,119 655.2,118.2 657.5,117.6 660.3,117.2 662.5,117.7 662.7,117.9 661.5,117.5 662.2,118.6 662.8,118.8 664.7,118.7 666.2,117.9 666.6,116.9 668,116.8 668.9,116.3 670.4,114.6 670.1,115.5 668.6,116.7 670.6,116.9 670.8,115.1 670.2,114 670.1,111.2 670.2,110.6 671.2,109.9 671.5,108.9 672.4,108.1 675.2,107.6 677.1,108.9 677.6,109.7 678.8,110.1 679.8,110 681.3,109.2 681,107.4 681.8,105.5 681.1,105.4 680.4,105.8 679.2,105.5 678.4,104.5 678.9,104 678.3,104 678.1,103.6 678.3,102.7 680.3,102.4 680.2,102.1 681.3,101.8 684.8,101.6 685,101.2 693,102 693.5,101.5 693.5,100.7 694.4,101 695.1,100.5 696.5,100.6 697.2,100 700.4,100.4 700.6,100.1 699.1,99.3 696.9,99.4 695.5,98.7 695,98.2 695.4,98.4 695.5,98 695,97.7 691.5,98.5 690.7,98.2 688.4,98.6 688.6,97.9 687.9,98.6 686.5,98.4 686.8,98.9 685.9,99.1 685.5,98.9 681.5,99.9 678.2,100 676.7,100.6 677.3,99.9 676.4,99.3 675.8,99.8 674.9,99.9 675.3,98.7 672.8,98.3 672.7,98 671.5,98 671.2,96.8 671.9,95.1 671.7,94.8 672,94.7 670.9,93.4 671.1,92.4 670.6,92 670.3,91.3 671.6,89.9 672.2,89.9 671.8,89.3 674.4,89 674.1,88.5 675.1,87.8 678.7,86.5 681.9,84 684.3,83.8 684.1,83.5 684.6,83.3 684.2,82.9 684.5,81.7 682.2,81.1 681.9,80.8 682.1,80.5 677,80.9 675.8,80.4 675.1,80.7 674.7,80.5 674.2,81.3 673.6,81.3 673.8,81.5 673.1,81.6 672.9,81.9 671.9,82 672,82.5 671.4,82.3 671.9,82.9 670.5,84 671.7,85.1 670.1,86.1 669.2,87.1 666.4,88 665.7,88.5 664.5,88.4 663.4,89.2 662,89.4 661,90 661.7,90 661.5,90.3 660.6,90.7 659.6,90.4 659.9,90.9 659.7,91.1 660.1,91.3 658.8,91.8 657.9,91.8 658.8,92.6 657.9,93.8 658.2,94.4 657.3,94.3 657.1,94.7 657.5,97.7 658.9,98.2 659.9,98 661.9,99.2 661.8,99.5 662.6,99.7 663.3,100.6ZM768.9,143.5 766.3,144.7 764.5,144.9 764.5,145.3 764,145.4 764.2,145.7 762.3,146.4 762.4,147 761.6,146.9 760.5,147.5 759,147.7 758.8,148.1 758.2,147.7 758.4,148.2 757.8,149.3 756.9,150.6 756.7,150.4 755.9,151.1 755.7,151.8 757.7,153 758.2,154.8 758.8,153.7 758.2,156.5 759.1,157.7 761.3,160.2 762.7,161.2 764.9,164 765.9,164.7 767.3,165 767.9,165.7 766.4,165.6 765.2,166 764.4,168 764.5,168.8 763.9,169.9 763.4,169.6 763.2,169.7 762.8,170.6 762.9,172 763.6,174.4 764.6,174.9 767.1,175.3 767.8,176.2 769.8,177.3 772.5,178 779.2,176.9 779.7,176.9 778.9,177.2 779.9,177.3 779.4,173.6 779.6,170.2 779,169.3 777.8,168.9 777.2,169.1 777.1,168.6 777.5,168 778.7,168.2 778.2,167.8 778.3,167 776.6,166.7 776.8,167.4 776,166.5 775.8,165.3 776.5,163.2 777.2,163.9 778.7,163.9 779.6,164.5 781.3,164.4 781.1,163.9 782.3,163.8 782.3,163.1 780.3,161.6 779.2,159.6 777.2,159.7 776.6,160.1 776,161 776.2,162.7 774.9,160.4 775.5,158.1 775.3,157.5 773,157.1 772.1,156.1 771,156.1 771,155.1 769.4,152.7 767.5,152 767.7,151.4 768,151.3 771.8,151.6 771,151.3 770,150.3 771.4,148.8 777.3,148.9 775.9,148.1 777.1,146 776.9,145.1 777.2,144.4 776.4,143.5 774.9,143.4 773.8,143.9 770.6,143ZM337.3,412.2 336.7,412.2 337.1,411.9ZM552.1,326.6 552.1,326.3 552.3,326.5Z"};
/* 龙族状态栏 · 酒馆助手（Tavern Helper）宿主适配层
 * 构建状态栏.cjs 在此段之前注入三个常量：
 *   BAR_CSS      样稿 <style id="lz-style"> 全文
 *   BAR_CODE     样稿 <script id="lz-bar"> 全文（在宿主主窗口注册 window.LZBar）
 *   BAR_CATALOG  编译期静态索引 { titles, vector, stages, atlas, aliases, events, land }
 * 本层仅负责把 LZBar 挂载到 SillyTavern 输入框正上方、对接 MVU 消息级 stat_data 与 DragonVariables 修档接口、
 * 测量移动端动态视口/顶栏可用高度，并在聊天楼层上渲染快照回看徽章。
 */
(function () {
  'use strict';
  const NAME = '龙族状态栏';
  const GLOBAL = '__LZ_BAR_HOST__';
  const W = (() => {
    try {
      if (window.parent && window.parent !== window && window.parent.document) return window.parent;
    } catch (_) {
      /* 跨域回退当前窗口 */
    }
    return window;
  })();
  const D = W.document;

  const clone = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));
  const own = (o, k) => !!o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k);
  const clamp = (n, a = 0, b = 100) => Math.min(b, Math.max(a, Number(n) || 0));

  // ───────── 1. 编译期目录与离线战力/地图兜底计算器（与 龙族ZOD 保持完全一致） ─────────
  const anchors = Object.freeze([
    100, 150, 225, 350, 500, 700, 1000, 1400, 2000, 2800, 4000, 6000, 9000, 13500, 20000, 42000, 64000, 100000,
    160000, 250000, 400000, 1000000, 1600000, 4000000, 6400000, 10000000, 16000000, 40000000, 72000000, 130000000,
    240000000, 450000000, 900000000, 2000000000,
  ]);
  const geoNames = new Set(
    '芝加哥 纽约 古巴 格陵兰 北京 长江三峡 白帝城 上海 香港 澳门 北海道 东京 东京塔 东京湾 东京迪士尼乐园 明治神宫 成田机场 京都 大阪 富士山 西伯利亚 莫斯科 罗马 伦敦 皮卡迪利广场 巴黎'.split(
      ' ',
    ),
  );
  const eventList = BAR_CATALOG.events.map(([卡号, 幕ID, 开始日, 结束日, 轮回段, 时层, 标题, 候选地点]) => {
    const [卷] = String(幕ID || '').split('/');
    const [篇名 = '', 幕名 = ''] = BAR_CATALOG.stages[幕ID] || [];
    const 地点列表 = Array.isArray(候选地点) ? 候选地点 : [];
    return {
      卡号,
      幕ID,
      卷,
      篇名,
      幕名,
      开始日,
      日期: 开始日,
      结束日,
      轮回段,
      时层,
      标题,
      候选地点: 地点列表,
      场景: 地点列表.join(' · '),
    };
  });
  const eventMap = new Map(eventList.map((e) => [e.卡号, e]));
  const eventsByAct = new Map();
  for (const ev of eventList) {
    if (!eventsByAct.has(ev.幕ID)) eventsByAct.set(ev.幕ID, []);
    eventsByAct.get(ev.幕ID).push(ev);
  }

  const CN_DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  function toCnOrdinal(num) {
    const n = Math.trunc(Number(num) || 0);
    if (n <= 0) return '零';
    if (n <= 9) return CN_DIGITS[n];
    if (n === 10) return '十';
    if (n < 20) return '十' + CN_DIGITS[n % 10];
    if (n < 100) {
      const t = Math.floor(n / 10);
      const r = n % 10;
      return CN_DIGITS[t] + '十' + (r ? CN_DIGITS[r] : '');
    }
    return String(n);
  }
  function actEntryNameOf(actId) {
    const pair = BAR_CATALOG.stages[actId];
    if (!pair) return '';
    const actNo = parseInt(String(actId).split('/')[2], 10) || 1;
    return `${pair[0]}·第${toCnOrdinal(actNo)}幕 ${pair[1]}`;
  }
  function parseWorldbookActText(actId, rawText) {
    const txt = String(rawText || '').replace(/\r/g, '');
    if (!txt) return null;
    const mTime = txt.match(/^本幕时间[：:]\s*(.+)$/m);
    const mIntro = txt.match(/^承接[：:]\s*(.+)$/m);
    const actEvs = eventsByAct.get(actId) || [];
    const parts = txt.split(/^事件(\d+)｜([^\n｜]+)｜([^\n]+)\n/m);
    const events = [];
    for (let i = 1; i + 3 < parts.length; i += 4) {
      const ord = parseInt(parts[i], 10) || (events.length + 1);
      const dateTxt = parts[i + 1].trim();
      const titleTxt = parts[i + 2].trim();
      const body = parts[i + 3].replace(/\n<\/[^>]+>\s*$/, '').trim();
      const fields = {};
      let cur = '';
      for (const rawLine of body.split('\n')) {
        const line = rawLine.trim();
        if (!line) continue;
        const mLbl = line.match(/^(时层|场景|在场|经过|关键台词|情绪与关系|战力与机制|结果与伏笔)[：:]\s*(.*)$/);
        if (mLbl) {
          cur = mLbl[1];
          if (!fields[cur]) fields[cur] = [];
          if (mLbl[2].trim()) fields[cur].push(mLbl[2].trim());
        } else if (cur) {
          fields[cur].push(line);
        }
      }
      const idx = events.length;
      const matched = actEvs[idx] || actEvs.find((x) => x.标题 === titleTxt) || null;
      events.push({
        卡号: matched ? matched.卡号 : '',
        序号: ord,
        日期原文: dateTxt,
        标题: titleTxt,
        时层: (fields.时层 || []).join(' ').replace(/[。.]$/, ''),
        场景: (fields.场景 || []).join(' '),
        在场列表: (fields.在场 || []).join('；').split('；').map((x) => x.trim()).filter(Boolean),
        经过列表: (fields.经过 || []).filter(Boolean),
        关键台词: (fields.关键台词 || []).join('\n'),
        情绪与关系: (fields.情绪与关系 || []).join(' '),
        战力与机制: (fields.战力与机制 || []).join(' '),
        结果与伏笔: (fields.结果与伏笔 || []).join(' '),
      });
    }
    return {
      幕ID: actId,
      本幕时间: mTime ? mTime[1].trim() : '',
      承接: mIntro ? mIntro[1].trim() : '',
      events,
    };
  }
  const geoMap = new Map();
  for (const [id, , , xy, hidden] of BAR_CATALOG.atlas) {
    if (xy && !hidden && geoNames.has(id)) geoMap.set(id, xy);
  }

  function buildPowerFallback(h) {
    if (!h || typeof h !== 'object') return null;
    const b = h.血统 || {};
    const t = Number(h.体能开发) || 0;
    const skills = Object.values(h.秘术与体术 || {}).filter((s) => s && s.参战);
    const gear = Object.values(h.装备 || {}).filter((w) => w && w.装备中 && w.完好);
    const skill = Math.max(
      Number(h.实战技艺) || 0,
      skills.reduce((m, s) => Math.max(m, Number(s.熟练度) || 0), 0),
    );
    const c = Math.max(
      Number(h.常备构筑) || 0,
      gear.reduce((m, w) => m + clamp(((Number(w.倍率) || 1) - 1) * 50, 0, 100), 0),
    );
    let base = 100;
    if (h.种属 === '纯血龙族') base = Number(h.本源基准) || 400000;
    else if (h.种属 === '死侍') base = Number(h.本源基准) || 1400;
    else if (b.觉醒) {
      const dev = clamp(b.稳定开发, 0, 100);
      base = 350 + 4150 * (dev / 100) ** 2;
    }
    const raw = base * (1 + t / 200) * (1 + skill / 200) * (1 + c / 100);
    return { base: Math.round(base), skill, c, raw: Math.round(raw) };
  }

  function mapLayersFallback(s) {
    try {
      if (W.DragonVariables && typeof W.DragonVariables.地图图层 === 'function') {
        return W.DragonVariables.地图图层(s);
      }
    } catch (_) {
      /* 回退内置图层提取 */
    }
    if (!s || typeof s !== 'object') return [];
    const m = s.地图 || {};
    const t = s.时空 || {};
    const points = [{ 图层: '玩家', 地点: t.地点 || '', 名称: (s.主角 && s.主角.姓名) || '主角' }];
    const people = s.人物 || {};
    const arch = s.人物归档 || {};
    for (const [name, a] of Object.entries(m.人物行踪 || {})) {
      if (!a || !a.地点 || !a.来源) continue;
      const who = people[name] || arch[name];
      const publicName = who && who.揭晓 === false ? who.表层姓名 || name : name;
      points.push({ 图层: (who && (who.在场 || who.共享定位)) ? '同伴' : '人物', 名称: publicName, ...a });
    }
    for (const [name, a] of Object.entries(m.标记 || {})) {
      if (a && a.可见) points.push({ 图层: a.图层, 名称: name, 地点: a.地点, 说明: a.说明 });
    }
    for (const [name, o] of Object.entries(s.组织 || {})) {
      for (const [base, b] of Object.entries((o && o.据点) || {})) {
        if (b && b.地点) points.push({ 图层: '势力', 名称: name + '·' + base, 地点: b.地点 });
      }
    }
    if (m.特殊空间 && m.特殊空间.入口) {
      points.push({ 图层: '特殊空间', 名称: m.特殊空间.名称, 地点: m.特殊空间.入口 });
    }
    if (m.当前行程 && m.当前行程.状态 === '在途') {
      points.push({ 图层: '行程', 名称: '目的地', 地点: m.当前行程.目的地 });
    }
    for (const [k, a] of Object.entries(m.探索足迹 || {})) {
      points.push({ 图层: '足迹', 名称: k, 地点: k, ...(a || {}) });
    }
    return points;
  }

  const catalog = {
    titles: BAR_CATALOG.titles,
    vector: BAR_CATALOG.vector,
    stages: BAR_CATALOG.stages,
    atlas: BAR_CATALOG.atlas,
    aliases: BAR_CATALOG.aliases,
    anchors,
    event: eventMap,
    geo: geoMap,
    land: BAR_CATALOG.land,
    build: buildPowerFallback,
  };

  // ───────── 2. 宿主 API 与 MVU 楼层变量读写 ─────────
  const mvu = () => (typeof Mvu === 'object' && Mvu) || window.Mvu || W.Mvu || null;
  const stCtx = () => {
    try {
      return W.SillyTavern && typeof W.SillyTavern.getContext === 'function' ? W.SillyTavern.getContext() : null;
    } catch (_) {
      return null;
    }
  };
  const callGlobal = (fnName, ...args) => {
    if (typeof window[fnName] === 'function') return window[fnName](...args);
    if (typeof W[fnName] === 'function') return W[fnName](...args);
    if (W.TavernHelper && typeof W.TavernHelper[fnName] === 'function') return W.TavernHelper[fnName](...args);
    throw new Error('缺少酒馆助手接口 ' + fnName);
  };
  const thApiOpt = (fnName) => {
    if (typeof window[fnName] === 'function') return window[fnName].bind(window);
    if (typeof W[fnName] === 'function') return W[fnName].bind(W);
    try {
      if (W.TavernHelper && typeof W.TavernHelper[fnName] === 'function') {
        return W.TavernHelper[fnName].bind(W.TavernHelper);
      }
    } catch (_) {}
    return null;
  };
  const isGenerating = () => !!(D && D.body && D.body.dataset && D.body.dataset.generating === 'true');
  if (typeof createHotUpdater === 'function' && typeof LZ_REMOTE_CFG === 'object') {
    createHotUpdater({ W, cfg: LZ_REMOTE_CFG, ctx: stCtx, api: thApiOpt, generating: isGenerating });
  }
  const lastId = () => {
    try {
      return callGlobal('getLastMessageId');
    } catch (_) {
      const c = stCtx();
      return c && Array.isArray(c.chat) ? c.chat.length - 1 : -1;
    }
  };
  const validStat = (s) => !!(s && typeof s === 'object' && s.主角 && s.时空);

  function fallbackTier(val) {
    const n = Math.max(0, Number(val) || 0);
    let idx = 0;
    for (let i = 0; i < anchors.length; i += 1) {
      if (n >= anchors[i]) idx = i;
      else break;
    }
    let ref = idx;
    if (idx < anchors.length - 1) {
      const a0 = anchors[idx],
        a1 = anchors[idx + 1];
      ref = idx + Math.log(Math.max(a0, n) / a0) / Math.log(a1 / a0);
    } else if (n > anchors[anchors.length - 1]) {
      ref = 33;
    }
    return {
      数值: Math.round(n || 100),
      档位: String(idx).padStart(2, '0'),
      称谓: BAR_CATALOG.titles[idx] || '凡人·普通市民',
      参考阶数: Math.round(ref * 100) / 100,
      超顶倍率: n > anchors[33] ? Math.round((n / anchors[33]) * 100) / 100 : null,
    };
  }

  function hydrateStat(raw) {
    if (!validStat(raw)) return null;
    let s = clone(raw);
    const needsDerive =
      !s.主角.战力 ||
      !s.主角.战力.实战 ||
      !s.主角.战力.六维 ||
      !s.主角.血统判定 ||
      !s.原作指导 ||
      !s.原作指导.定位 ||
      !Array.isArray(s.原作指导.定位.事件表) ||
      !s.地图 ||
      !s.地图.当前位置 ||
      !Array.isArray(s.地图.当前位置.路径);
    if (needsDerive && W.DragonVariables) {
      try {
        if (s.结算 && s.结算.楼层 && typeof W.DragonVariables.修档 === 'function') {
          s = W.DragonVariables.修档(s, clone(s));
        } else if (typeof W.DragonVariables.开局 === 'function') {
          s = W.DragonVariables.开局(s);
        }
      } catch (_) {
        /* 保持原样并由下方安全补齐兜底 */
      }
    }
    s.版本 = s.版本 || '1.0.0';
    s.设置 = Object.assign({ 训练: '课单', 沉浸遮罩: true, 启用气运: true, 同楼修档: true }, s.设置 || {});
    s.时空 = Object.assign(
      {
        日期: '2009-05-15',
        时刻: '',
        地点: '未知地点',
        当前卷: '1',
        正典分支: '共享',
        世界: '常规',
        时层: '现实主线',
        轮回段: '常规主线',
        场景日期: '',
        跳时总结: '',
      },
      s.时空 || {},
    );
    s.时空.当前卷 = String(s.时空.当前卷 ?? '1');
    s.时空.地点 = s.时空.地点 || '未知地点';

    const h = (s.主角 = Object.assign(
      {
        姓名: '未命名专员',
        种属: '人类',
        评级: '未知',
        暴血: '未开启',
        掌握暴血: 0,
        体能开发: 0,
        实战技艺: 0,
        常备构筑: 0,
        机动训练: 0,
        炼金造诣: 0,
        战术素养: 0,
        生死: '在世',
      },
      s.主角 || {},
    ));
    h.姓名 = h.姓名 || '未命名专员';
    h.血裔 = Array.isArray(h.血裔) ? h.血裔 : [];
    h.别名 = Array.isArray(h.别名) ? h.别名 : [];
    h.前世身份 = Array.isArray(h.前世身份) ? h.前世身份 : [];
    h.言灵 = h.言灵 || {};
    h.秘术与体术 = h.秘术与体术 || {};
    h.装备 = h.装备 || {};
    h.契约 = h.契约 || {};
    h.权柄 = h.权柄 || {};
    h.生效状态 = h.生效状态 || {};
    h.六维调整 = h.六维调整 || {};
    h.权限 = h.权限 || {};
    h.职位 = h.职位 || {};
    h.学籍 = Object.assign(
      { 学院: '', 学段: '', 年级: 0, 专业: '', 学号: '', 入学日期: '', 学分: 0, 绩点: null, 课程: {} },
      h.学籍 || {},
    );
    h.学籍.课程 = h.学籍.课程 || {};
    h.资源 = Object.assign(
      { 体魄: 100, 精神: 100, 龙血活性: 20, 稳定活性: 20, 言灵负荷: 0, 伤势: {} },
      h.资源 || {},
    );
    h.资源.伤势 = h.资源.伤势 || {};
    h.血统 = Object.assign(
      {
        觉醒: false,
        血统纯度: null,
        临界血限: 50,
        血限调整: 0,
        临时纯度: 0,
        稳定开发: 0,
        控制力: 0,
        再生: 0,
        侵蚀度: 0,
        永久侵蚀: 0,
        血清生效: false,
        血清说明: '',
        源流: {},
        王座权柄: [],
      },
      h.血统 || {},
    );
    h.血统.源流 = h.血统.源流 || {};
    h.血统.王座权柄 = Array.isArray(h.血统.王座权柄) ? h.血统.王座权柄 : [];
    h.血统判定 = Object.assign(
      {
        有效纯度: h.血统.血统纯度,
        有效血限: (Number(h.血统.临界血限) || 50) + (Number(h.血统.血限调整) || 0),
        越界: false,
        开发潜力参考: null,
        侵蚀阶段: '稳定',
        同源统合: {},
        自动状态: [],
      },
      h.血统判定 || {},
    );
    h.血统判定.同源统合 = h.血统判定.同源统合 || {};
    h.血统判定.自动状态 = Array.isArray(h.血统判定.自动状态) ? h.血统判定.自动状态 : [];

    const est = buildPowerFallback(h) || { raw: 100 };
    const fbTier = fallbackTier(est.raw);
    h.战力 = Object.assign({ 条件峰值: {}, 临场倍率: 1, 破防: [] }, h.战力 || {});
    h.战力.常态 = Object.assign({}, fbTier, h.战力.常态 || {});
    h.战力.实战 = Object.assign({}, h.战力.常态, h.战力.实战 || {});
    h.战力.条件峰值 = h.战力.条件峰值 || {};
    h.战力.破防 = Array.isArray(h.战力.破防) ? h.战力.破防 : [];
    const defaultAxes = {
      近战搏杀: { 程度: '常规', 强度: 20, 行动战力: h.战力.实战.数值 },
      言灵威能: { 程度: '常规', 强度: 20, 行动战力: h.战力.实战.数值 },
      速度机动: { 程度: '常规', 强度: 20, 行动战力: h.战力.实战.数值 },
      防御再生: { 程度: '常规', 强度: 20, 行动战力: h.战力.实战.数值 },
      精神与炼金: { 程度: '常规', 强度: 20, 行动战力: h.战力.实战.数值 },
      战术素养: { 程度: '常规', 强度: 20, 行动战力: h.战力.实战.数值 },
    };
    h.战力.六维 = Object.assign(defaultAxes, h.战力.六维 || {});

    s.人物 = s.人物 || {};
    s.人物归档 = s.人物归档 || {};
    for (const pool of [s.人物, s.人物归档]) {
      for (const npc of Object.values(pool)) {
        if (!npc || typeof npc !== 'object') continue;
        npc.关系 = Object.assign(
          { 好感: 0, 好感阶段: '初识', 信任: 0, 情意: null, 羁绊: 0, 羁绊阶段: '萍水', 关系: [], 记忆: [] },
          npc.关系 || {},
        );
        npc.关系.关系 = Array.isArray(npc.关系.关系) ? npc.关系.关系 : [];
        npc.关系.记忆 = Array.isArray(npc.关系.记忆) ? npc.关系.记忆 : [];
        npc.记得的人 = Array.isArray(npc.记得的人) ? npc.记得的人 : [];
      }
    }

    s.原作指导 = Object.assign(
      { 开局卡号: '', 游标: '', 已完结: false, 手动锁幕: '', 定位卡号: '', 跳时: false, 跳至: '', 关键抉择: [], 事件: {}, 定位: {}, 基准: {} },
      s.原作指导 || {},
    );
    s.原作指导.关键抉择 = Array.isArray(s.原作指导.关键抉择) ? s.原作指导.关键抉择 : [];
    s.原作指导.定位 = Object.assign(
      { 当前篇: '', 当前幕: '', 幕ID: '', 下一幕: '', 下一幕名: '', 当前事件: '', 到期: [], 待分支: false, 自由间期: false, 待转场: '', 场景候选: [], 事件表: [] },
      s.原作指导.定位 || {},
    );
    s.原作指导.定位.到期 = Array.isArray(s.原作指导.定位.到期) ? s.原作指导.定位.到期 : [];
    s.原作指导.定位.事件表 = Array.isArray(s.原作指导.定位.事件表) ? s.原作指导.定位.事件表 : [];
    s.原作指导.基准 = Object.assign(
      { 死亡: {}, 要事: [], 路明非契约: { 实付份额: 0, 剩余份额: 4, 第四次: '未签' }, 楚子航记录: '正常', 记得楚子航: [] },
      s.原作指导.基准 || {},
    );
    s.原作指导.基准.路明非契约 = Object.assign(
      { 实付份额: 0, 剩余份额: 4, 第四次: '未签' },
      s.原作指导.基准.路明非契约 || {},
    );
    s.原作指导.基准.要事 = Array.isArray(s.原作指导.基准.要事) ? s.原作指导.基准.要事 : [];
    s.原作指导.基准.死亡 = s.原作指导.基准.死亡 || {};

    s.蝴蝶效应 = s.蝴蝶效应 || {};
    s.永久改写 = s.永久改写 || {};

    s.地图 = Object.assign(
      { 当前位置: {}, 定位提示: '', 上级提示: '', 当前行程: {}, 标记: {}, 人物行踪: {}, 探索足迹: {}, 已知地点: {}, 地点状态: {}, 自定义地点: {}, 特殊空间: {} },
      s.地图 || {},
    );
    s.地图.当前位置 = Object.assign(
      { 地点ID: s.时空.地点, 原文: s.时空.地点, 路径: [s.时空.地点], 所属地图: '', 经纬度: null, 地理参考点: '', 局部坐标: null, 定位精度: '局部示意', 楼层: '', 周边: [], 环境: '', 行程进度: null, 在途: false, 特殊空间: '' },
      s.地图.当前位置 || {},
    );
    s.地图.当前位置.路径 = Array.isArray(s.地图.当前位置.路径) ? s.地图.当前位置.路径 : [s.时空.地点];
    s.地图.当前位置.周边 = Array.isArray(s.地图.当前位置.周边) ? s.地图.当前位置.周边 : [];
    s.地图.当前行程 = Object.assign(
      { 状态: '停留', 起点: '', 目的地: '', 交通工具: '', 载具内: '', 路线: [], 进度: null, 预计分钟: 0, 已行分钟: 0 },
      s.地图.当前行程 || {},
    );
    s.地图.当前行程.路线 = Array.isArray(s.地图.当前行程.路线) ? s.地图.当前行程.路线 : [];
    s.地图.特殊空间 = Object.assign({ 名称: '', 入口: '', 出口: '', 内部位置: '' }, s.地图.特殊空间 || {});
    s.地图.已知地点 = s.地图.已知地点 || {};
    s.地图.地点状态 = s.地图.地点状态 || {};
    s.地图.探索足迹 = s.地图.探索足迹 || {};
    s.地图.人物行踪 = s.地图.人物行踪 || {};
    s.地图.标记 = s.地图.标记 || {};
    s.地图.自定义地点 = s.地图.自定义地点 || {};

    s.钱包 = Object.assign({ 人民币: 0, 美元: 0, 日元: 0, 其他: {} }, s.钱包 || {});
    s.钱包.其他 = s.钱包.其他 || {};
    s.专项资产 = Object.assign({ 黑卡: {}, 支票: {}, 权限配额: {} }, s.专项资产 || {});
    s.专项资产.黑卡 = s.专项资产.黑卡 || {};
    s.专项资产.支票 = s.专项资产.支票 || {};
    s.专项资产.权限配额 = s.专项资产.权限配额 || {};
    s.行囊 = s.行囊 || {};
    s.调拨 = s.调拨 || {};
    s.交易 = s.交易 || {};
    s.组织 = s.组织 || {};
    s.训练簿 = s.训练簿 || {};
    s.休养 = Object.assign({ 小时: 0, 质量: 1, 治疗: false, 透支: false, 永久损伤: 0 }, s.休养 || {});
    s.气运 = s.气运 || {};
    s.战斗 = Object.assign({ 交战中: false, 战术: '常规交锋', 主动: false, 回合: 0, 蓄势: 0, 对手: [], 本合: {}, 裁决: {} }, s.战斗 || {});
    s.战斗.对手 = Array.isArray(s.战斗.对手) ? s.战斗.对手 : [];
    s.战斗.本合 = Object.assign({ 目标: '', 行动: '', 维度: '全局', 伤害口径: '自动', 队友: [], 敌援: [], 真实交锋: true }, s.战斗.本合 || {});
    s.战斗.本合.队友 = Array.isArray(s.战斗.本合.队友) ? s.战斗.本合.队友 : [];
    s.战斗.本合.敌援 = Array.isArray(s.战斗.本合.敌援) ? s.战斗.本合.敌援 : [];
    s.战斗.裁决 = s.战斗.裁决 || {};
    s.轮回 = Object.assign({ 指令: '无', 尝试: 0, 跳过次数: 0, 记忆资格: [], 跨轮物资: [], 保留线索: [], 锚点: '', 快照: {}, 外界日期: '', 外界时刻: '', 疲劳: 0 }, s.轮回 || {});
    s.轮回.记忆资格 = Array.isArray(s.轮回.记忆资格) ? s.轮回.记忆资格 : [];
    s.终端 = Object.assign({ 状态: '在线', 身份: '', 会话锚点: '', 论坛锚点: '', 未读: 0, 权限: [], 条目: {} }, s.终端 || {});
    s.终端.权限 = Array.isArray(s.终端.权限) ? s.终端.权限 : [];
    s.天机 = Object.assign({ 当前节点: '', 父节点: '', 分支: [], 推演锚点: '', 条目: {} }, s.天机 || {});
    s.天机.分支 = Array.isArray(s.天机.分支) ? s.天机.分支 : [];
    s.叙事核心 = Object.assign({ 启用: false, 名称: '', 数据: {} }, s.叙事核心 || {});
    s.金手指 = Object.assign({ 启用: false, 名称: '', 数据: {} }, s.金手指 || {});
    s.扩展 = s.扩展 || {};
    s.扩展提示 = s.扩展提示 || {};
    s.结算 = Object.assign({ 楼层: '', 记录: [], 警告: [], 账本: {} }, s.结算 || {});
    s.结算.记录 = Array.isArray(s.结算.记录) ? s.结算.记录 : [];
    s.结算.警告 = Array.isArray(s.结算.警告) ? s.结算.警告 : [];
    return s;
  }

  function readRaw(M, id) {
    if (M && typeof M.getMvuData === 'function') {
      try {
        const mv = M.getMvuData({ type: 'message', message_id: id });
        if (mv && validStat(mv.stat_data)) return mv;
      } catch (_) {
        /* 回退 getVariables */
      }
    }
    return callGlobal('getVariables', { type: 'message', message_id: id });
  }

  function floorScanOrder() {
    const max = lastId();
    if (max < 0) return [];
    const c = stCtx();
    const chat = c && Array.isArray(c.chat) ? c.chat : null;
    const ai = [],
      rest = [];
    for (let i = max; i >= 0; i -= 1) {
      const m = chat && chat[i];
      if (m && !m.is_user && !m.is_system) ai.push(i);
      else rest.push(i);
    }
    return ai.concat(rest);
  }

  function statAt(id) {
    try {
      const v = readRaw(mvu(), id);
      return v && validStat(v.stat_data) ? v.stat_data : null;
    } catch (_) {
      return null;
    }
  }

  function readLatest() {
    for (const i of floorScanOrder()) {
      const s = statAt(i);
      if (s) return { stat_data: hydrateStat(s), floor: i };
    }
    return { stat_data: null, floor: null };
  }

  function latestRaw(M) {
    for (const i of floorScanOrder()) {
      let v = null;
      try {
        v = readRaw(M, i);
      } catch (_) {
        v = null;
      }
      if (v && validStat(v.stat_data)) return { floor: i, data: clone(v) };
    }
    return null;
  }

  async function writeFloor(M, floor, data) {
    if (M && typeof M.replaceMvuData === 'function') {
      await M.replaceMvuData(data, { type: 'message', message_id: floor });
      return;
    }
    await callGlobal('replaceVariables', data, { type: 'message', message_id: floor });
  }

  function collectHistory(upToFloor) {
    const max = Number.isInteger(upToFloor) ? upToFloor : lastId();
    const list = [];
    for (let i = 0; i <= max; i += 1) {
      const s = statAt(i);
      if (s) {
        const hs = hydrateStat(s);
        list.push({
          id: i,
          stat_data: hs,
          orders: {
            训练簿: hs.训练簿 || {},
            休养: hs.休养 || {},
            调拨: hs.调拨 || {},
            指令: hs.轮回 && hs.轮回.指令,
            跳过次数: (hs.轮回 && hs.轮回.跳过次数) || 0,
          },
        });
      }
    }
    return list;
  }

  function currentChatId() {
    try {
      const c = stCtx();
      return c ? String(c.getCurrentChatId ? c.getCurrentChatId() : c.chatId || c.chat_id || '') : '';
    } catch (_) {
      return '';
    }
  }

  // ───────── 3. 挂载样式与主窗口节点注入 ─────────
  const HOST_CSS = `
#lz-bar-host{position:relative;z-index:35;flex:none;width:100%;white-space:normal}
#lz-bar-host[hidden]{display:none!important}
body.th-modern-enabled #form_sheld > #lz-bar-host{pointer-events:auto;margin-bottom:calc(var(--th-modern-quick-reply-reserve-height,0px) + 6px);transition:margin-bottom .18s ease}
body.th-modern-enabled #form_sheld > #lz-bar-host[hidden]{margin-bottom:0}
.lz-host-toast{
 position:absolute;right:14px;bottom:calc(100% + 10px);z-index:60;
 max-width:min(360px,calc(100vw - 28px));padding:7px 12px;
 background:rgba(16,19,28,0.94);color:#EEF1F8;border:1px solid #FF6B54;border-left:3.5px solid #FF6B54;
 font:600 12px/1.45 "Noto Sans SC","PingFang SC","Microsoft YaHei UI",sans-serif;
 box-shadow:0 10px 26px rgba(0,0,0,0.45);pointer-events:none;opacity:0;transform:translateY(6px);
 transition:opacity .2s ease,transform .2s ease
}
.lz-host-toast[data-show="true"]{opacity:1;transform:none}
.lz-snap-badge{
 font:600 11px/1.35 "Noto Sans SC","PingFang SC",sans-serif;
 margin:4px 0 0 6px;padding:1px 7px;min-height:21px;cursor:pointer;
 color:var(--SmartThemeBodyColor,inherit);background:transparent;
 border:1px solid var(--SmartThemeBorderColor,#6668);border-radius:0;opacity:.72;vertical-align:middle
}
.lz-snap-badge:hover,.lz-snap-badge:focus-visible{opacity:1;border-color:#FF6B54;color:#FF6B54}
.lz-snap-badge[aria-pressed="true"]{opacity:1;background:#FF6B54;border-color:#FF6B54;color:#fff}`;

  function loadBarCore() {
    try {
      if (typeof LZThemeSandbox !== 'undefined' && LZThemeSandbox && typeof LZThemeSandbox.installThemeRegistry === 'function') {
        W.LZThemeSandbox = W.LZThemeSandbox || LZThemeSandbox;
        LZThemeSandbox.installThemeRegistry(W);
      }
    } catch (_) {
      /* 忽略主题沙盒预挂载异常 */
    }
    let style = D.getElementById('lz-style');
    if (!style) {
      style = D.createElement('style');
      style.id = 'lz-style';
      D.head.append(style);
    }
    style.textContent = BAR_CSS;
    try {
      if (W.LZBar && typeof W.LZBar.destroy === 'function') W.LZBar.destroy();
    } catch (_) {
      /* 忽略旧实例清理异常 */
    }
    new W.Function('window', 'document', 'localStorage', BAR_CODE)(W, D, W.localStorage);
    return W.LZBar;
  }

  function makeHostBox() {
    const old = D.getElementById('lz-bar-host');
    if (old) old.remove();
    const box = D.createElement('div');
    box.id = 'lz-bar-host';
    box.hidden = true;
    const form = D.getElementById('form_sheld');
    const sheld = D.getElementById('sheld');
    if (form) form.prepend(box);
    else if (sheld) sheld.append(box);
    else D.body.append(box);
    return box;
  }

  function start() {
    try {
      if (W[GLOBAL] && typeof W[GLOBAL].destroy === 'function') W[GLOBAL].destroy();
    } catch (_) {
      /* 旧实例已失效 */
    }

    let hostStyle = D.getElementById('lz-bar-host-style');
    if (!hostStyle) {
      hostStyle = D.createElement('style');
      hostStyle.id = 'lz-bar-host-style';
      D.head.append(hostStyle);
    }
    hostStyle.textContent = HOST_CSS;

    const bar = loadBarCore();
    const box = makeHostBox();
    const toast = D.createElement('div');
    toast.className = 'lz-host-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    box.append(toast);

    const stops = [];
    const subs = new Set();
    let toastTimer = 0;
    let timer = 0;
    let badgeTimer = 0;
    let sizeRaf = 0;
    let writing = false;
    let viewing = null;
    let latestFloor = null;
    let lastJson = '';
    let chatId = currentChatId();
    let availSpace = 680;

    function say(msg) {
      if (!msg) return;
      toast.textContent = String(msg);
      toast.dataset.show = 'true';
      if (toastTimer) W.clearTimeout(toastTimer);
      toastTimer = W.setTimeout(() => {
        toast.dataset.show = 'false';
      }, 3200);
    }

    const chatEl = D.getElementById('chat');
    const sheld = D.getElementById('sheld');
    const viewport = W.visualViewport;

    function computeSpace() {
      if (!box.isConnected) return availSpace;
      const rect = box.getBoundingClientRect();
      if (!rect.height && box.hidden) {
        return Math.max(360, Math.floor((chatEl || sheld)?.clientHeight || W.innerHeight * 0.72));
      }
      const topBar = D.getElementById('top-bar');
      let topBarBottom = 0;
      if (topBar) {
        try {
          if (W.getComputedStyle(topBar).display !== 'none') {
            const tr = topBar.getBoundingClientRect();
            if (tr.height > 0 && tr.top <= 8) topBarBottom = Math.max(0, tr.bottom);
          }
        } catch (_) {
          /* ignore */
        }
      }
      const topEdge = Math.max(
        viewport ? viewport.offsetTop : 0,
        (chatEl || sheld)?.getBoundingClientRect().top || 0,
        topBarBottom,
      );
      const scale = rect.height / (box.offsetHeight || 1) || 1;
      availSpace = Math.max(320, Math.floor((rect.top - topEdge) / scale));
      return availSpace;
    }

    function syncSize() {
      if (sizeRaf) {
        if (W.cancelAnimationFrame) W.cancelAnimationFrame(sizeRaf);
        else W.clearTimeout(sizeRaf);
        sizeRaf = 0;
      }
      computeSpace();
      try {
        bar.resize();
      } catch (_) {
        /* ignore */
      }
    }

    function scheduleSize() {
      if (sizeRaf || box.hidden) return;
      const cb = () => {
        sizeRaf = 0;
        computeSpace();
        try {
          bar.resize();
        } catch (_) {
          /* ignore */
        }
      };
      sizeRaf = W.requestAnimationFrame ? W.requestAnimationFrame(cb) : W.setTimeout(cb, 16);
    }

    async function edit(mutatorFn, summaryText) {
      if (viewing != null) {
        say('当前为历史楼层快照（只读），请先切回最新楼层。');
        return { ok: false };
      }
      if (D.body && D.body.dataset && D.body.dataset.generating === 'true') {
        say('AI 正在生成正文，请等本轮完成后再修改。');
        return { ok: false };
      }
      if (writing) {
        say('上一项修改正在写入，请稍候…');
        return { ok: false };
      }
      writing = true;
      try {
        const M = mvu();
        const at = latestRaw(M);
        if (!at) {
          say('当前聊天尚未初始化龙族变量。');
          return { ok: false };
        }
        const before = clone(at.data.stat_data);
        const proposed = clone(before);
        mutatorFn(proposed);
        let nextStat = proposed;
        if (W.DragonVariables && typeof W.DragonVariables.修档 === 'function') {
          try {
            nextStat = W.DragonVariables.修档(before, proposed);
          } catch (err) {
            console.warn(`[${NAME}] DragonVariables.修档 校验回退，直接写入基础设置`, err);
          }
        }
        at.data.stat_data = nextStat;
        await writeFloor(M, at.floor, at.data);
        refresh(0);
        if (summaryText) say('已生效 · ' + summaryText);
        return { ok: true };
      } catch (e) {
        console.error(`[${NAME}] 写入楼层变量失败`, e);
        say('写入失败：' + ((e && e.message) || e));
        return { ok: false };
      } finally {
        writing = false;
      }
    }

    function paintBadges() {
      if (!chatEl) return;
      const nodes = chatEl.querySelectorAll('.mes[mesid]');
      for (const mes of nodes) {
        const id = Number(mes.getAttribute('mesid'));
        if (!Number.isInteger(id)) continue;
        const explicitSlot = mes.querySelector('[data-lz-snap]');
        const target = explicitSlot || mes.querySelector('.mes_block .ch_name');
        if (!target) continue;
        let b = target.querySelector(':scope > .lz-snap-badge');
        const hasStat = !!statAt(id);
        if (!hasStat) {
          if (b) b.remove();
          continue;
        }
        if (!b) {
          b = D.createElement('button');
          b.type = 'button';
          b.className = 'lz-snap-badge';
          b.addEventListener('click', (ev) => {
            ev.stopPropagation();
            bar.showFloor(viewing === id || id === latestFloor ? null : id);
          });
          target.append(b);
        }
        const isLatest = id === latestFloor;
        b.textContent = `#${id} · ${isLatest ? '最新' : '快照'}`;
        b.title = isLatest ? '当前最新状态楼层（若正在回看旧层，点击回到最新）' : `在龙族状态栏中回看第 ${id} 层快照`;
        b.setAttribute('aria-pressed', String(viewing === id));
      }
    }

    const scheduleBadges = () => {
      if (!badgeTimer) {
        badgeTimer = W.setTimeout(() => {
          badgeTimer = 0;
          paintBadges();
        }, 80);
      }
    };

    let chatMo = null;
    if (chatEl && W.MutationObserver) {
      chatMo = new W.MutationObserver((records) => {
        if (badgeTimer) return;
        if (records.some((r) => r.addedNodes && r.addedNodes.length)) scheduleBadges();
      });
      chatMo.observe(chatEl, { childList: true, subtree: false });
    }

    const canonActs = new Map();
    const canonEvents = new Map();
    let canonBookLoaded = '';
    let canonLoading = null;
    let canonLastTry = 0;

    async function loadBoundWorldbookCanon() {
      const getCharBooks = thApiOpt('getCharWorldbookNames');
      const getNames = thApiOpt('getWorldbookNames');
      const getBook = thApiOpt('getWorldbook');
      let bookName = '';
      try {
        const bound = getCharBooks ? getCharBooks('current') : null;
        if (bound && bound.primary) bookName = String(bound.primary).trim();
      } catch (_) {}
      const allNames = (() => {
        try {
          const ns = getNames ? getNames() : null;
          return Array.isArray(ns) ? ns : [];
        } catch (_) {
          return [];
        }
      })();
      const candidates = [...new Set([
        bookName,
        '龙族Prime',
        ...allNames.filter((n) => String(n || '').includes('龙族Prime')),
      ].filter(Boolean))];

      for (const cand of candidates) {
        if (canonBookLoaded === cand && canonEvents.size > 0) return true;
        let rawEntries = null;
        if (getBook) {
          try {
            if (!allNames.length || allNames.includes(cand)) {
              const res = await getBook(cand);
              if (Array.isArray(res) && res.length) rawEntries = res;
            }
          } catch (_) {}
        }
        if (!rawEntries) {
          try {
            const c = stCtx();
            if (c && typeof c.loadWorldInfo === 'function') {
              const wi = await c.loadWorldInfo(cand);
              if (wi && wi.entries && typeof wi.entries === 'object') {
                rawEntries = Object.values(wi.entries);
              }
            }
          } catch (_) {}
        }
        if (!Array.isArray(rawEntries) || !rawEntries.length) continue;

        const byName = new Map();
        for (const ent of rawEntries) {
          if (!ent || typeof ent !== 'object') continue;
          const k = String(ent.comment || ent.name || '').trim();
          if (k && ent.content) byName.set(k, String(ent.content));
        }
        let parsedCount = 0;
        for (const actId of Object.keys(BAR_CATALOG.stages)) {
          const ename = actEntryNameOf(actId);
          const text = ename ? byName.get(ename) : '';
          if (!text) continue;
          const parsed = parseWorldbookActText(actId, text);
          if (!parsed || !parsed.events.length) continue;
          canonActs.set(actId, { 幕ID: actId, 条目名: ename, 本幕时间: parsed.本幕时间, 承接: parsed.承接 });
          for (const ev of parsed.events) {
            if (ev.卡号) {
              canonEvents.set(ev.卡号, ev);
              parsedCount += 1;
            }
          }
        }
        if (parsedCount > 0) {
          canonBookLoaded = cand;
          try {
            bar.refresh();
          } catch (_) {}
          return true;
        }
      }
      return false;
    }

    function ensureWorldbookCanon() {
      if (canonEvents.size > 0) return true;
      if (canonLoading) return false;
      const now = Date.now();
      if (now - canonLastTry < 1800) return false;
      canonLastTry = now;
      canonLoading = loadBoundWorldbookCanon()
        .catch(() => false)
        .finally(() => {
          canonLoading = null;
        });
      return false;
    }

    function openWorkshop(opts = {}) {
      try {
        const ws = (W && W.LZWorkshop) || (typeof window !== 'undefined' && window.LZWorkshop);
        if (ws && typeof ws.open === 'function') {
          ws.open(opts);
          return true;
        }
      } catch (err) {
        console.error(`[${NAME}] 打开创意工坊失败`, err);
      }
      say('未能唤起创意工坊：请确认角色卡脚本「05 龙族创意工坊」已启用，或浏览器访问 https://longzu.730107129.xyz');
      return false;
    }

    const host = {
      catalog,
      layers: mapLayersFallback,
      canonDetails: {
        ensure: ensureWorldbookCanon,
        ready: () => canonEvents.size > 0,
        act: (actId) => canonActs.get(actId) || null,
        event: (cardId) => canonEvents.get(cardId) || null,
      },
      openWorkshop,
      readLatest() {
        const r = readLatest();
        lastJson = JSON.stringify(r.stat_data);
        latestFloor = r.floor;
        return r;
      },
      readFloor(id) {
        const s = statAt(id);
        return s ? { stat_data: hydrateStat(s), floor: id } : null;
      },
      history: collectHistory,
      subscribe(fn) {
        subs.add(fn);
        return () => subs.delete(fn);
      },
      edit,
      available: computeSpace,
      chat: chatEl || sheld,
      say,
      portrait() {
        try {
          W.dispatchEvent(new W.CustomEvent('lz-hud-faces-changed'));
        } catch (_) {}
      },
      view(v) {
        viewing = v && v.snapshot ? v.floor : null;
        paintBadges();
      },
    };

    function runRefresh() {
      timer = 0;
      try {
        const nowChat = currentChatId();
        const r = readLatest();
        const json = JSON.stringify(r.stat_data);
        box.hidden = !r.stat_data;
        const floorChanged = r.floor !== latestFloor;
        latestFloor = r.floor;

        if (nowChat !== chatId) {
          chatId = nowChat;
          lastJson = json;
          viewing = null;
          if (r.stat_data) {
            subs.forEach((fn) => {
              try {
                fn({ stat_data: r.stat_data, floor: r.floor, sceneReset: true });
              } catch (e) {
                console.error(`[${NAME}] 切局刷新失败`, e);
              }
            });
          }
        } else {
          if (floorChanged && viewing != null) {
            bar.showFloor(null);
          }
          if (json !== lastJson) {
            lastJson = json;
            if (r.stat_data) {
              subs.forEach((fn) => {
                try {
                  fn({ stat_data: r.stat_data, floor: r.floor, sceneReset: false });
                } catch (e) {
                  console.error(`[${NAME}] 状态刷新失败`, e);
                }
              });
            }
          }
        }
        syncSize();
        paintBadges();
      } catch (e) {
        console.error(`[${NAME}] 读取变量异常`, e);
      }
    }

    function refresh(delay = 120) {
      if (timer) {
        W.clearTimeout(timer);
        timer = 0;
      }
      if (!(delay > 0)) {
        runRefresh();
        return;
      }
      timer = W.setTimeout(runRefresh, delay);
    }

    // ───────── 4. 事件订阅与生命周期收口 ─────────
    const onEvent = (evName, fn) => {
      if (!evName) return;
      try {
        const listenFn =
          (typeof eventOn === 'function' && eventOn) ||
          (W.TavernHelper && typeof W.TavernHelper.eventOn === 'function' && W.TavernHelper.eventOn) ||
          W.eventOn;
        if (typeof listenFn === 'function') {
          const res = listenFn(evName, fn);
          if (res && typeof res.stop === 'function') stops.push(() => res.stop());
        }
      } catch (e) {
        console.warn(`[${NAME}] 事件监听失败: ${evName}`, e);
      }
    };

    // 若龙族ZOD 异步加载晚于状态栏启动，就绪后自动重算一次首楼派生字段
    if (!W.DragonVariables) {
      let dvTries = 0;
      const dvWatch = W.setInterval(() => {
        dvTries += 1;
        if (dead || dvTries > 40) {
          W.clearInterval(dvWatch);
          return;
        }
        if (W.DragonVariables) {
          W.clearInterval(dvWatch);
          lastJson = '';
          refresh(0);
        }
      }, 150);
      stops.push(() => W.clearInterval(dvWatch));
    }

    const EV = (typeof tavern_events === 'object' && tavern_events) || W.tavern_events || {};
    [
      'MESSAGE_RECEIVED',
      'MESSAGE_SWIPED',
      'MESSAGE_DELETED',
      'MESSAGE_EDITED',
      'MESSAGE_UPDATED',
      'CHAT_CHANGED',
      'GENERATION_ENDED',
      'MORE_MESSAGES_LOADED',
    ].forEach((k) => onEvent(EV[k] || k, () => refresh(90)));

    (async () => {
      try {
        const waitFn =
          (typeof waitGlobalInitialized === 'function' && waitGlobalInitialized) || W.waitGlobalInitialized;
        if (typeof waitFn === 'function' && !mvu()) await waitFn('Mvu');
        const M = mvu();
        if (M && M.events) {
          onEvent(M.events.VARIABLE_INITIALIZED, () => refresh(60));
          onEvent(M.events.VARIABLE_UPDATE_ENDED, () => {
            refresh(120);
            W.setTimeout(() => refresh(0), 750);
          });
        }
      } catch (_) {
        /* 仅依赖聊天事件亦可刷新 */
      }
    })();

    const ro = W.ResizeObserver ? new W.ResizeObserver(syncSize) : null;
    for (const el of new Set([box, box.parentElement, sheld, chatEl])) {
      if (el && ro) ro.observe(el);
    }
    W.addEventListener('resize', syncSize);
    if (viewport) {
      viewport.addEventListener('resize', syncSize);
      viewport.addEventListener('scroll', scheduleSize);
    }

    // 首次挂载
    const first = readLatest();
    box.hidden = !first.stat_data;
    bar.mount(box, host);
    syncSize();
    paintBadges();
    W.setTimeout(() => {
      try {
        if (W.__LZ_HOT_UPDATE__ && typeof W.__LZ_HOT_UPDATE__.check === 'function') {
          W.__LZ_HOT_UPDATE__.check(false).catch(() => {});
        }
      } catch (_) {}
    }, 420);

    let dead = false;
    const hostApi = {
      bar,
      refresh,
      edit,
      open: (tab) => bar.open(tab),
      close: () => bar.close(),
      toggle: () => bar.toggle(),
      showFloor: (n) => bar.showFloor(n),
      destroy() {
        if (dead) return;
        dead = true;
        stops.splice(0).forEach((f) => {
          try {
            f();
          } catch (_) {
            /* ignore */
          }
        });
        if (chatMo) chatMo.disconnect();
        if (ro) ro.disconnect();
        if (timer) W.clearTimeout(timer);
        if (badgeTimer) W.clearTimeout(badgeTimer);
        if (toastTimer) W.clearTimeout(toastTimer);
        if (sizeRaf) {
          if (W.cancelAnimationFrame) W.cancelAnimationFrame(sizeRaf);
          else W.clearTimeout(sizeRaf);
          sizeRaf = 0;
        }
        W.removeEventListener('resize', syncSize);
        if (viewport) {
          viewport.removeEventListener('resize', syncSize);
          viewport.removeEventListener('scroll', scheduleSize);
        }
        try {
          bar.destroy();
        } catch (_) {
          /* ignore */
        }
        D.querySelectorAll('.lz-snap-badge').forEach((b) => b.remove());
        box.remove();
        hostStyle.remove();
        const coreStyle = D.getElementById('lz-style');
        if (coreStyle) coreStyle.remove();
        if (W[GLOBAL] === hostApi) delete W[GLOBAL];
      },
    };
    W[GLOBAL] = hostApi;
    window.addEventListener('pagehide', () => hostApi.destroy(), { once: true });
  }

  if (D.readyState === 'loading') {
    D.addEventListener('DOMContentLoaded', () => {
      try {
        start();
      } catch (e) {
        console.error(`[${NAME}] 启动失败`, e);
      }
    }, { once: true });
  } else {
    try {
      start();
    } catch (e) {
      console.error(`[${NAME}] 启动失败`, e);
    }
  }
})();


// 龙族远程正文结束
