// 龙族远程正文 zod.js 1.0.6
import { registerMvuSchema } from 'https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js';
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

/* 龙族Prime · 四槽位官方扩展主机（window.LZExt / window.__LZ_EXT__ · ADR-0009）
 * 由 龙族ZOD 启动时挂载至酒馆主窗口 W，无脚本加载先后依赖：
 *   - 扩展脚本若早于 龙族ZOD 执行，可将扩展描述项推入预注册队列，本模块启动即刻排空接管；
 *   - 统一纳管四大开放接口：
 *       1) 叙事核心（core）   —— 独立 Zod 子结构 + MVU 守卫 + 开局第 07 步卡片表单 + 状态栏交互页签 + 正文块标签
 *       2) 金手指（gf）       —— 独立 Zod 子结构 + MVU 守卫 + 最新 AI 楼层安全交互写回 act() + 开局卡片 + 状态栏页签 + 正文块标签
 *       3) 状态栏主题（bar-theme）   —— 语义令牌 + 极性继承 + 默认壁纸/纹章 + 作用域沙盒 CSS
 *       4) 正文画卷主题（prose-theme）—— 语义令牌 + 极性继承 + 版式参数 + 作用域沙盒 CSS + 第 0 毫秒流式零频闪预着色
 *   - 同时托管创意工坊零代码数据包（命格气运包 luckPacks、言灵武备包 arsenalPacks、工坊壁纸库 wallpapers），支持卸载即净。
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) module.exports = factory();
  else {
    const api = factory();
    if (root) root.LZExtHostFactory = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const EXT_ID_RE = /^[^\s/\\]{1,28}$/u;
  const DATA_STORE_KEY = 'lz-workshop-data:v1';
  const OPENING_RECORD_KEY = '龙族开局记录';

  function isPlainObj(v) {
    return !!v && typeof v === 'object' && !Array.isArray(v);
  }

  function clone(v) {
    return v === undefined ? undefined : JSON.parse(JSON.stringify(v));
  }

  function createLZExtHost(deps = {}) {
    const {
      W: passedW,
      dragon,
      themeSandbox,
      hostZ,
      hostEventOn,
      hostRegisterMvuSchema,
      hostWaitGlobalInitialized,
      hostGetVariables,
      hostReplaceVariables,
    } = deps;

    const W = passedW || (() => {
      try {
        if (typeof window !== 'undefined' && window.parent && window.parent !== window && window.parent.document) {
          return window.parent;
        }
      } catch (_) {}
      return typeof window !== 'undefined' ? window : globalThis;
    })();
    const D = W && W.document ? W.document : null;
    const MapCtor = (W && W.Map) || Map;

    const themes = themeSandbox && typeof themeSandbox.installThemeRegistry === 'function'
      ? themeSandbox.installThemeRegistry(W)
      : (W && W.__LZ_THEMES__) || null;

    const extRoot = (W && isPlainObj(W.__LZ_EXT__)) ? W.__LZ_EXT__ : {};
    extRoot.version = 1;
    const ensureMap = (k) => {
      if (!extRoot[k] || typeof extRoot[k].get !== 'function') extRoot[k] = new MapCtor();
      return extRoot[k];
    };
    const cores = ensureMap('cores');
    const gfs = ensureMap('gfs');
    const luckPacks = ensureMap('luckPacks');
    const arsenalPacks = ensureMap('arsenalPacks');
    const wallpapers = ensureMap('wallpapers');
    if (W) W.__LZ_EXT__ = extRoot;

    function emit(name, detail) {
      if (!W || typeof W.dispatchEvent !== 'function') return;
      try {
        const CEv = W.CustomEvent || (typeof CustomEvent === 'function' ? CustomEvent : null);
        if (CEv) W.dispatchEvent(new CEv(name, { detail }));
      } catch (_) {}
    }

    function notifyChanged(detail) {
      emit('lz-ext-registry-changed', detail);
      emit('lz-ext-changed', detail);
      try { if (W.LZBar && typeof W.LZBar.refresh === 'function') W.LZBar.refresh(); } catch (_) {}
      try { if (W.__LZ_OPENING_HOST__ && typeof W.__LZ_OPENING_HOST__.mount === 'function') W.__LZ_OPENING_HOST__.mount(); } catch (_) {}
    }

    function persistDataPacks() {
      try {
        if (!W || !W.localStorage) return;
        const payload = {
          luck: [...luckPacks.entries()],
          arsenal: [...arsenalPacks.entries()],
          wallpapers: [...wallpapers.entries()],
        };
        W.localStorage.setItem(DATA_STORE_KEY, JSON.stringify(payload));
      } catch (_) {}
    }

    // 启动即恢复本地已装的工坊纯数据包（命格气运、言灵武备、壁纸）
    try {
      const rawData = W && W.localStorage && W.localStorage.getItem(DATA_STORE_KEY);
      if (rawData) {
        const parsed = JSON.parse(rawData);
        for (const [k, v] of Array.isArray(parsed?.luck) ? parsed.luck : []) if (k && isPlainObj(v)) luckPacks.set(k, v);
        for (const [k, v] of Array.isArray(parsed?.arsenal) ? parsed.arsenal : []) if (k && isPlainObj(v)) arsenalPacks.set(k, v);
        for (const [k, v] of Array.isArray(parsed?.wallpapers) ? parsed.wallpapers : []) if (k && isPlainObj(v)) wallpapers.set(k, v);
      }
    } catch (_) {}

    function ctxOf() {
      try { return W && W.SillyTavern && W.SillyTavern.getContext ? W.SillyTavern.getContext() : null; } catch (_) { return null; }
    }

    function mvuOf(sw) {
      return (sw && sw.Mvu) || (W && W.Mvu) || null;
    }

    function callGetVars(sw, opt) {
      for (const fn of [sw && sw.getVariables, hostGetVariables, W && W.getVariables, W && W.TavernHelper && W.TavernHelper.getVariables]) {
        if (typeof fn !== 'function') continue;
        try { return fn(opt); } catch (_) {}
      }
      return {};
    }

    function openingRecord(sw) {
      try {
        const v = callGetVars(sw, { type: 'chat' });
        const r = v && v[OPENING_RECORD_KEY];
        return isPlainObj(r) ? r : null;
      } catch (_) { return null; }
    }

    function latestAiFloor(sw) {
      const c = ctxOf();
      const list = c && Array.isArray(c.chat) ? c.chat : [];
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const m = list[i];
        if (!m || m.is_user || m.is_system) continue;
        try {
          const M = mvuOf(sw);
          const v = M && typeof M.getMvuData === 'function'
            ? M.getMvuData({ type: 'message', message_id: i })
            : callGetVars(sw, { type: 'message', message_id: i });
          if (v && isPlainObj(v.stat_data) && v.stat_data.时空) {
            return { floor: i, data: v, stat: v.stat_data };
          }
        } catch (_) {}
      }
      // 0 楼兜底（刚开局尚未发送第 1 楼时允许查看与交互）
      if (list.length > 0) {
        try {
          const M = mvuOf(sw);
          const v0 = M && typeof M.getMvuData === 'function'
            ? M.getMvuData({ type: 'message', message_id: 0 })
            : callGetVars(sw, { type: 'message', message_id: 0 });
          if (v0 && isPlainObj(v0.stat_data) && v0.stat_data.时空) {
            return { floor: 0, data: v0, stat: v0.stat_data };
          }
        } catch (_) {}
      }
      return null;
    }

    async function writeFloor(sw, floor, data) {
      const M = mvuOf(sw);
      if (M && typeof M.replaceMvuData === 'function') {
        await M.replaceMvuData(data, { type: 'message', message_id: floor });
        return;
      }
      for (const rep of [sw && sw.replaceVariables, hostReplaceVariables, W && W.replaceVariables, W && W.TavernHelper && W.TavernHelper.replaceVariables]) {
        if (typeof rep === 'function') {
          await rep(data, { type: 'message', message_id: floor });
          return;
        }
      }
      throw new Error('未检测到 Mvu.replaceMvuData 或 replaceVariables 接口');
    }

    function disabledReason() {
      try {
        if (W && W.LZBar && W.LZBar.state && W.LZBar.state.floor != null) {
          return '当前正在回看历史楼层快照（只读），请先切回最新楼层再操作';
        }
      } catch (_) {}
      if (D && D.body && D.body.dataset && D.body.dataset.generating === 'true') {
        return 'AI 正在生成正文，请等本轮完成后再操作';
      }
      return '';
    }

    function activeSlotName(kind, sw) {
      const slotKey = kind === 'core' ? '叙事核心' : '金手指';
      const hit = latestAiFloor(sw);
      const fromStat = hit && hit.stat && hit.stat[slotKey] && hit.stat[slotKey].名称;
      if (typeof fromStat === 'string' && fromStat.trim()) return fromStat.trim();
      const rec = openingRecord(sw);
      const fromRec = rec && rec[slotKey];
      return typeof fromRec === 'string' ? fromRec.trim() : '';
    }

    // 为独立 iframe 脚本挂载 MVU 增量命令守卫，自动兼容 /叙事核心/<字段> 与 /叙事核心/数据/<字段> 双路径且屏蔽 registerVariableSchema
    function bindMvuBridge(kind, id, zodSchema, sw, extRegMvu) {
      const zInst = (sw && sw.z) || hostZ;
      const useExtBus = !!(sw && typeof extRegMvu === 'function' && typeof sw.eventOn === 'function');
      const evOn = useExtBus ? sw.eventOn : hostEventOn;
      const regFn = useExtBus ? extRegMvu : hostRegisterMvuSchema;
      if (!zInst || typeof evOn !== 'function' || typeof regFn !== 'function') return () => {};

      const slotKey = kind === 'core' ? '叙事核心' : '金手指';
      const idAlias = kind === 'core' ? '核心' : '类型';
      let liveVars = null;
      let dead = false;

      const rootExtSchema = zInst.any().transform((input) => {
        const now = (liveVars && isPlainObj(liveVars.stat_data)) ? liveVars.stat_data : null;
        if (dead || !isPlainObj(input)) return isPlainObj(now) ? { ...now } : (isPlainObj(input) ? input : {});
        const curSlot = isPlainObj(input[slotKey]) ? input[slotKey] : (now && isPlainObj(now[slotKey]) ? now[slotKey] : null);
        const curName = String((curSlot && (curSlot.名称 || curSlot[idAlias])) || '').trim();
        if (curName !== id) return input;
        const extra = {};
        if (isPlainObj(curSlot)) {
          for (const [k, v] of Object.entries(curSlot)) {
            if (k !== '名称' && k !== idAlias && k !== '启用' && k !== '数据') extra[k] = v;
          }
        }
        const rawData = {
          ...(now && isPlainObj(now[slotKey]?.数据) ? clone(now[slotKey].数据) : {}),
          ...extra,
          ...(isPlainObj(curSlot?.数据) ? curSlot.数据 : {}),
        };
        const parsed = zodSchema.safeParse(rawData);
        const nextData = parsed.success ? parsed.data : (now && isPlainObj(now[slotKey]?.数据) ? clone(now[slotKey].数据) : {});
        return {
          ...input,
          [slotKey]: {
            名称: id,
            数据: nextData,
          },
        };
      });

      const targetWin = useExtBus ? sw : (typeof window !== 'undefined' ? window : null);
      const savedRegVar = targetWin ? targetWin.registerVariableSchema : undefined;
      try {
        if (targetWin) {
          try { targetWin.registerVariableSchema = undefined; } catch (_) {
            try { Object.defineProperty(targetWin, 'registerVariableSchema', { value: undefined, configurable: true, writable: true }); } catch (__) {}
          }
        }
        evOn('mag_variable_initialized', (vars) => { liveVars = vars; });
        evOn('mag_command_parsed_for_zod', (vars) => { liveVars = vars; });
        regFn(rootExtSchema);
        evOn('mag_variable_initialized', () => { liveVars = null; });
        evOn('mag_command_parsed_for_zod', () => { liveVars = null; });
      } catch (e) {
        console.warn(`[LZExt] 注册 ${slotKey}「${id}」MVU 结构失败`, e);
      } finally {
        if (!useExtBus && targetWin && savedRegVar !== undefined) {
          try { targetWin.registerVariableSchema = savedRegVar; } catch (_) {}
        }
      }
      return () => { dead = true; };
    }

    function mountModule(kind, rawDef, opts = {}) {
      if (!isPlainObj(rawDef)) throw new TypeError(`${kind} 扩展定义须为对象`);
      const id = String(rawDef.id ?? rawDef.名称 ?? '').trim();
      if (!id || !EXT_ID_RE.test(id)) {
        throw new Error(`扩展 id「${id}」无效（须为 1～28 字且不含空白或斜杠）`);
      }
      const sw = opts.scriptWin || null;
      const zInst = (sw && sw.z) || hostZ;
      if (typeof rawDef.schema !== 'function' && typeof rawDef.schema?.safeParse !== 'function') {
        throw new Error(`扩展「${id}」缺少 schema 定义`);
      }
      const zodSchema = typeof rawDef.schema === 'function' ? rawDef.schema(zInst) : rawDef.schema;
      if (!zodSchema || typeof zodSchema.safeParse !== 'function') {
        throw new Error(`扩展「${id}」schema 未返回有效的 Zod 结构`);
      }

      const map = kind === 'core' ? cores : gfs;
      const slotLabel = kind === 'core' ? '叙事核心' : '金手指';
      if (map.has(id)) {
        try { map.get(id).destroy({ silent: true }); } catch (_) {}
      }

      // 1. 注册到 DragonVariables 内核（使 createGame / settle / 修档 / projection 全链路原生接管）
      const helpers = dragon ? {
        DB: dragon.DB,
        resolveName: dragon.resolveName,
        rank: dragon.rank,
        powerAt: dragon.powerAt,
      } : {};
      const unregisterDragon = dragon && typeof dragon.registerExtension === 'function'
        ? dragon.registerExtension(slotLabel, id, zodSchema, {
            derive: typeof rawDef.derive === 'function' ? (d, s, old) => rawDef.derive(d, s, old, helpers) : undefined,
            settle: typeof rawDef.settle === 'function' ? (d, s, old) => rawDef.settle(d, s, old, helpers) : undefined,
            project: typeof rawDef.project === 'function' ? (d, s) => rawDef.project(d, s, helpers) : undefined,
          })
        : () => {};

      // 2. 若由独立脚本 iframe 注册且携带独立 registerMvuSchema，则同步绑定 MVU 通道
      const unbindMvu = opts.registerMvuSchema
        ? bindMvuBridge(kind, id, zodSchema, sw, opts.registerMvuSchema)
        : () => {};

      let destroyed = false;
      let writing = false;
      let mountedUi = null;
      const stops = [];

      // 3. 最新 AI 楼层安全交互写入器 act()（供魔鬼交易厅下单/议价、前尘碎片手记与第三方金手指/核心按钮调用）
      async function act(action, payload = {}) {
        if (destroyed) return { ok: false, why: '扩展已卸载' };
        const why = disabledReason();
        if (why) return { ok: false, why };
        if (writing) return { ok: false, why: '上一项操作正在写入，请稍候' };
        const hit = latestAiFloor(sw);
        if (!hit || !hit.stat) return { ok: false, why: '当前聊天尚未初始化楼层变量' };
        if ((hit.stat[slotLabel]?.名称 || '') !== id) {
          return { ok: false, why: `当前聊天未启用${slotLabel}「${id}」` };
        }
        if (typeof rawDef.act !== 'function') {
          return { ok: false, why: `扩展「${id}」未定义交互动作 ${action}` };
        }
        writing = true;
        try {
          const before = clone(hit.stat);
          const draftStat = clone(hit.stat);
          draftStat[slotLabel] = draftStat[slotLabel] || { 名称: id, 数据: {} };
          const curParsed = zodSchema.safeParse(draftStat[slotLabel].数据 || {});
          draftStat[slotLabel].数据 = curParsed.success ? curParsed.data : {};

          const res = await rawDef.act(action, payload, {
            stat: draftStat,
            data: draftStat[slotLabel].数据,
            floor: hit.floor,
            W,
            D,
            helpers,
          });
          if (res && res.ok === false) return res;

          const checked = zodSchema.safeParse(draftStat[slotLabel].数据);
          if (!checked.success) return { ok: false, why: '操作结果未通过扩展变量结构校验' };
          draftStat[slotLabel].数据 = checked.data;

          let finalStat = draftStat;
          if (W && W.DragonVariables && typeof W.DragonVariables.修档 === 'function' && before.结算?.楼层) {
            try {
              finalStat = W.DragonVariables.修档(before, draftStat);
              // act() 属于玩家主动触发的扩展面板交互（如签署契约提议或登记商品），若涉及新增未结算交易，保留之
              if (res && res.preserveDeals && isPlainObj(draftStat.交易)) {
                finalStat.交易 = clone(draftStat.交易);
                if (isPlainObj(draftStat.主角?.契约)) finalStat.主角.契约 = clone(draftStat.主角.契约);
                if (typeof rawDef.derive === 'function') {
                  finalStat[slotLabel].数据 = zodSchema.parse(rawDef.derive(clone(finalStat[slotLabel].数据), finalStat, before[slotLabel]?.数据, helpers) ?? finalStat[slotLabel].数据);
                }
              }
            } catch (_) {
              finalStat = draftStat;
            }
          }

          const nextWrapper = Object.assign({}, hit.data, { stat_data: finalStat });
          await writeFloor(sw, hit.floor, nextWrapper);
          try { if (W.LZBar && typeof W.LZBar.refresh === 'function') W.LZBar.refresh(); } catch (_) {}
          emit('lz-ext-changed', { kind, id, action });
          return { ok: true, ...(isPlainObj(res) ? res : {}), floor: hit.floor, stat: finalStat };
        } catch (e) {
          return { ok: false, why: String(e?.message || e) };
        } finally {
          writing = false;
        }
      }

      const bridge = Object.freeze({
        id,
        kind,
        act,
        disabledReason,
        refreshBar: () => { try { W.LZBar?.refresh?.(); } catch (_) {} },
      });

      function mountUi() {
        if (mountedUi || destroyed) return;
        let styleEl = null;
        if (D && D.head && typeof rawDef.css === 'string' && rawDef.css.trim()) {
          const sid = `lz-ext-style-${kind}-${id}`;
          const old = D.getElementById ? D.getElementById(sid) : null;
          if (old && typeof old.remove === 'function') old.remove();
          styleEl = D.createElement('style');
          styleEl.id = sid;
          styleEl.textContent = rawDef.css;
          if (typeof D.head.append === 'function') D.head.append(styleEl);
          else if (typeof D.head.appendChild === 'function') D.head.appendChild(styleEl);
        }
        const barMap = W ? (W.__LZ_BAR_EXT__ || (W.__LZ_BAR_EXT__ = new MapCtor())) : null;
        const proseMap = W ? (W.__LZ_PROSE_BLOCKS__ || (W.__LZ_PROSE_BLOCKS__ = new MapCtor())) : null;
        const barKey = `${kind}:${id}`;
        let barSpec = null;
        if (barMap && (typeof rawDef.page === 'function' || isPlainObj(rawDef.bar))) {
          const baseBar = isPlainObj(rawDef.bar) ? rawDef.bar : {};
          const tabName = baseBar.tab || rawDef.页签 || slotLabel;
          barSpec = {
            ...baseBar,
            kind,
            extId: id,
            slot: slotLabel,
            tab: tabName,
            when: (st) => !!(st && st[slotLabel] && st[slotLabel].名称 === id),
            page: (st, kit) => (baseBar.page || rawDef.page)(st?.[slotLabel]?.数据 || {}, st, kit, bridge),
          };
          barMap.set(barKey, barSpec);
        }
        const registeredTags = [];
        if (proseMap && isPlainObj(rawDef.blocks)) {
          for (const [tag, renderer] of Object.entries(rawDef.blocks)) {
            if (!tag || tag === '气运' || typeof renderer !== 'function') continue;
            proseMap.set(tag, renderer);
            registeredTags.push([tag, renderer]);
          }
        }
        mountedUi = { styleEl, barKey, barSpec, registeredTags };
        emit('lz-ext-changed', { kind, id, mounted: true });
      }

      function unmountUi() {
        if (!mountedUi) return;
        const { styleEl, barKey, barSpec, registeredTags } = mountedUi;
        mountedUi = null;
        try {
          if (styleEl && typeof styleEl.remove === 'function') styleEl.remove();
          if (W && W.__LZ_BAR_EXT__ && W.__LZ_BAR_EXT__.get(barKey) === barSpec) W.__LZ_BAR_EXT__.delete(barKey);
          if (W && W.__LZ_PROSE_BLOCKS__) {
            for (const [tag, fn] of registeredTags) {
              if (W.__LZ_PROSE_BLOCKS__.get(tag) === fn) W.__LZ_PROSE_BLOCKS__.delete(tag);
            }
          }
        } catch (_) {}
        emit('lz-ext-changed', { kind, id, mounted: false });
      }

      function syncMountState() {
        if (destroyed) return;
        // 只要注册了就挂载样式与 __LZ_BAR_EXT__.when 按需激活守卫，确保切聊天时零闪烁无缝响应
        if (!mountedUi) mountUi();
        else if (activeSlotName(kind, sw) === id) {
          try { if (typeof rawDef.onSync === 'function') rawDef.onSync(latestAiFloor(sw)?.stat || null, bridge); } catch (_) {}
        }
      }

      const evOn = (sw && typeof sw.eventOn === 'function') ? sw.eventOn : hostEventOn;
      if (typeof evOn === 'function') {
        const tev = (sw && sw.tavern_events) || (W && W.tavern_events) || {};
        for (const evKey of ['CHAT_CHANGED', 'MESSAGE_RECEIVED', 'MESSAGE_SWIPED', 'MESSAGE_UPDATED', 'MESSAGE_DELETED']) {
          const evName = tev[evKey] || evKey.toLowerCase();
          try {
            const r = evOn(evName, () => syncMountState());
            stops.push(typeof r === 'function' ? r : r && typeof r.stop === 'function' ? () => r.stop() : () => {});
          } catch (_) {}
        }
      }

      if (sw && sw !== W && typeof sw.addEventListener === 'function') {
        try {
          sw.addEventListener('pagehide', () => destroy(), { once: true });
          sw.addEventListener('unload', () => destroy(), { once: true });
        } catch (_) {}
      }

      function destroy(dOpts = {}) {
        if (destroyed) return;
        destroyed = true;
        for (const st of stops.splice(0)) { try { st(); } catch (_) {} }
        try { unregisterDragon(); } catch (_) {}
        try { unbindMvu(); } catch (_) {}
        unmountUi();
        if (map.get(id) === rec) map.delete(id);
        if (!dOpts.silent) notifyChanged({ kind, id, action: 'destroy' });
      }

      const rec = {
        kind,
        id,
        def: {
          ...rawDef,
          id,
          标题: rawDef.标题 || rawDef.全名 || id,
          简介: rawDef.简介 || rawDef.述 || rawDef.说明 || '',
          签: Array.isArray(rawDef.签) ? rawDef.签 : [],
          页签: rawDef.页签 || (isPlainObj(rawDef.bar) && rawDef.bar.tab) || slotLabel,
          工坊: !!rawDef.工坊,
        },
        schema: zodSchema,
        act,
        bridge,
        refresh: syncMountState,
        destroy,
      };
      map.set(id, rec);
      syncMountState();
      notifyChanged({ kind, id, action: 'register' });
      return rec;
    }

    function register(kind, def, opts = {}) {
      if (kind === 'core' || kind === '叙事核心') return mountModule('core', def, opts);
      if (kind === 'gf' || kind === '金手指') return mountModule('gf', def, opts);
      if (kind === 'bar-theme' || kind === '状态栏主题') {
        if (!themes) throw new Error('主题沙盒尚未初始化');
        return themes.registerBar(def, opts);
      }
      if (kind === 'prose-theme' || kind === '正文主题') {
        if (!themes) throw new Error('主题沙盒尚未初始化');
        return themes.registerProse(def, opts);
      }
      throw new Error(`未知的 LZExt 扩展类型：${kind}`);
    }

    const hostApi = Object.freeze({
      version: 1,
      register,
      registerCore: (def, opts) => mountModule('core', def, opts),
      registerGf: (def, opts) => mountModule('gf', def, opts),
      registerBarTheme: (def, opts) => themes && themes.registerBar(def, opts),
      registerProseTheme: (def, opts) => themes && themes.registerProse(def, opts),
      unregisterTheme: (target, id, opts) => themes && themes.unregister(target, id, opts),
      listCores: () => [...cores.values()].map((r) => r.def),
      listGfs: () => [...gfs.values()].map((r) => r.def),
      getCore: (id) => cores.get(id) || null,
      getGf: (id) => gfs.get(id) || null,
      listBarThemes: () => (themes ? themes.listBar() : []),
      listProseThemes: () => (themes ? themes.listProse() : []),
      registerLuckPack(packId, pack, opts = {}) {
        if (!packId || !isPlainObj(pack) || !Array.isArray(pack.词条)) throw new Error('命格气运包格式不正确');
        luckPacks.set(String(packId), clone(pack));
        if (opts.persist !== false) persistDataPacks();
        notifyChanged({ kind: 'luck', id: String(packId), action: 'register' });
        return () => this.unregisterLuckPack(packId, opts);
      },
      unregisterLuckPack(packId, opts = {}) {
        const ok = luckPacks.delete(String(packId));
        if (ok && opts.persist !== false) persistDataPacks();
        if (ok) notifyChanged({ kind: 'luck', id: String(packId), action: 'unregister' });
        return ok;
      },
      listLuckPacks: () => [...luckPacks.entries()].map(([id, p]) => ({ id, ...p })),
      registerArsenalPack(packId, pack, opts = {}) {
        if (!packId || !isPlainObj(pack)) throw new Error('言灵武备包格式不正确');
        arsenalPacks.set(String(packId), clone(pack));
        if (opts.persist !== false) persistDataPacks();
        notifyChanged({ kind: 'arsenal', id: String(packId), action: 'register' });
        return () => this.unregisterArsenalPack(packId, opts);
      },
      unregisterArsenalPack(packId, opts = {}) {
        const ok = arsenalPacks.delete(String(packId));
        if (ok && opts.persist !== false) persistDataPacks();
        if (ok) notifyChanged({ kind: 'arsenal', id: String(packId), action: 'unregister' });
        return ok;
      },
      listArsenalPacks: () => [...arsenalPacks.entries()].map(([id, p]) => ({ id, ...p })),
      registerWallpaper(wpId, meta, opts = {}) {
        if (!wpId || !isPlainObj(meta) || !meta.url) throw new Error('工坊壁纸项缺少 url');
        wallpapers.set(String(wpId), { label: String(meta.label || meta.名称 || wpId), url: String(meta.url), kind: meta.kind || 'wallpaper' });
        if (opts.persist !== false) persistDataPacks();
        notifyChanged({ kind: 'wallpaper', id: String(wpId), action: 'register' });
        return () => this.unregisterWallpaper(wpId, opts);
      },
      unregisterWallpaper(wpId, opts = {}) {
        const ok = wallpapers.delete(String(wpId));
        if (ok && opts.persist !== false) persistDataPacks();
        if (ok) notifyChanged({ kind: 'wallpaper', id: String(wpId), action: 'unregister' });
        return ok;
      },
      listWallpapers: () => [...wallpapers.entries()].map(([id, w]) => ({ id, ...w })),
      themes,
    });

    if (W) {
      W.LZExt = hostApi;
      W.registerLZExt = (kind, def, opts) => hostApi.register(kind, def, opts);
      // 排空早于 龙族ZOD 执行的扩展脚本排队项（动态属性键避免被工坊静态正则误判为扩展脚本）
      const queueKey = '__LZ_EXT_' + 'QUEUE__';
      const q = Array.isArray(W[queueKey]) ? W[queueKey].splice(0) : [];
      for (const item of q) {
        try {
          if (Array.isArray(item)) hostApi.register(item[0], item[1], item[2]);
          else if (typeof item === 'function') item(hostApi);
        } catch (e) {
          console.error('[LZExt] 排空预注册扩展失败', e);
        }
      }
    }

    return hostApi;
  }

  return { EXT_ID_RE, DATA_STORE_KEY, OPENING_RECORD_KEY, createLZExtHost };
});

function createDragon(z, DB) {
'use strict';
const own = (o, k) => o != null && Object.hasOwn(o, k);
const obj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const ZW_RE = /[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g;
const stripZw = (x) => String(x ?? '').replace(ZW_RE, '');
const safeKey = (k) => {
  if (typeof k !== 'string') return false;
  const s = stripZw(k).trim();
  return s !== '' && !['__proto__', 'constructor', 'prototype'].includes(s);
};
const entries = (o) => Object.entries(o || {}).filter(([k]) => safeKey(k));
const copy = (x) =>
  x === undefined ? undefined : JSON.parse(JSON.stringify(x, (k, v) => (!k || safeKey(k) ? v : undefined)));
const clamp = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));
const unique = (a) => [...new Set(a.filter((x) => x != null && x !== ''))];
const round = (x) => Math.round(x * 1e6) / 1e6;
const clean = (x) =>
  stripZw(x)
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s_-]/g, '');
const split = (x) =>
  stripZw(x || '')
    .split(/[、,，|]/)
    .map((s) => s.trim())
    .filter(Boolean);
const volumes = ['0', '1', '2', '3', '4A', '5A', '4B'];
const branch = (v) => (v.endsWith('A') ? '旧版线' : v === '4B' ? '重启线' : '共享');
const pathFor = (b) => volumes.filter((v) => branch(v) === '共享' || branch(v) === b);
const events = DB.events.map(([卡号, 幕ID, 日期, 结束日, 轮回段, 时层, 标题, 场景], i) => ({
  卡号,
  幕ID,
  日期,
  结束日,
  轮回段,
  时层,
  标题,
  场景,
  卷: 幕ID.split('/')[0],
  i,
}));
const byId = Object.fromEntries(events.map((e) => [e.卡号, e]));
const acts = Object.fromEntries(Object.keys(DB.stages).map((id) => [id, events.filter((e) => e.幕ID === id)]));
const volumeEvents = Object.fromEntries(volumes.map((v) => [v, events.filter((e) => e.卷 === v)]));
const validAct = (id) => own(acts, id);
function iso(x) {
  if (x === '神话纪元') return x;
  if (typeof x !== 'string') return;
  const m = String(x)
    .normalize('NFKC')
    .trim()
    .match(/^(公元前|-|公元)?(\d{1,4})[年/.-](\d{1,2})[月/.-](\d{1,2})日?$/);
  if (!m || +m[2] === 0) return;
  const bce = m[1] === '-' || m[1] === '公元前',
    y = bce ? 1 - m[2] : +m[2],
    mo = +m[3],
    d = +m[4];
  const last = [
    0,
    31,
    y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0) ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];
  if (!last[mo] || d < 1 || d > last[mo]) return;
  return (bce ? '-' : '') + m[2].padStart(4, '0') + '-' + m[3].padStart(2, '0') + '-' + m[4].padStart(2, '0');
}
function day(s) {
  if (s === '神话纪元') return -Infinity;
  if (!iso(s)) return NaN;
  const [y, m, d] = s.replace(/^-/, '').split('-').map(Number);
  const date = new Date(0);
  date.setUTCFullYear(s[0] === '-' ? 1 - y : y, m - 1, d);
  return date.getTime() / 86400000;
}
function clock(s) {
  if (!s) return '';
  if (typeof s !== 'string') return;
  const m = String(s)
    .normalize('NFKC')
    .match(/^(\d{1,2}):(\d{2})$/);
  if (m && +m[1] < 24 && +m[2] < 60) return m[1].padStart(2, '0') + ':' + m[2];
}
const personas = new Map();
for (const [name, ids] of entries(DB.aliases)) {
  const key = clean(name);
  personas.set(key, unique([...(personas.get(key) || []), ...ids]));
}
const NON_MERGE_ACTORS = new Set(['三无少女', '王将影武者', '王将替身']);
const EXTRA_NAME_MAP = {
  凯撒: '恺撒·加图索',
  恺撒会长: '恺撒·加图索',
  凯撒会长: '恺撒·加图索',
  绘梨衣: '上杉绘梨衣',
  小怪兽: '上杉绘梨衣',
  上杉家主: '上杉绘梨衣',
  诺诺: '陈墨瞳',
  诺诺师姐: '陈墨瞳',
  红发师姐: '陈墨瞳',
  '路鸣泽(堂弟)': '路鸣泽·堂弟',
  胖堂弟: '路鸣泽·堂弟',
  堂弟路鸣泽: '路鸣泽·堂弟',
  魔鬼路鸣泽: '路鸣泽',
  明非: '路明非',
  路师兄: '路明非',
  路主席: '路明非',
  子航: '楚子航',
  楚会长: '楚子航',
  芬格尔师兄: '芬格尔·冯·弗林斯',
  狗仔师兄: '芬格尔·冯·弗林斯',
  稚生: '源稚生',
  源局长: '源稚生',
  象龟: '源稚生',
  稚女: '源稚女',
  琉璃: '源稚女',
  越师傅: '上杉越',
  恩曦: '苏恩曦',
  虾米: '夏弥',
  夏弥师妹: '夏弥',
  耶梦加德: '夏弥',
  雷娜塔: '零',
  守夜人副校长: '弗拉梅尔',
  曼因: '曼施坦因',
  '卡尔·德·曼施坦因': '曼施坦因',
  老古: '古德里安',
  富山: '富山雅史',
  富山教员: '富山雅史',
  老赫尔佐格: '老赫尔佐格博士',
  邦达列夫少校: '赫尔佐格',
  少校邦达列夫: '赫尔佐格',
  克格勃少校邦达列夫: '赫尔佐格',
  伊丽莎白: '伊丽莎白·洛朗',
  洛朗小姐: '伊丽莎白·洛朗',
  张伯伦: '张伯伦少校',
  夏洛: '夏洛子爵',
  甘贝特: '甘贝特侯爵',
  马耶克: '马耶克勋爵',
  晓樯: '苏晓樯',
  淼淼: '柳淼淼',
  雯雯: '陈雯雯',
};
const HONORIFIC_PREFIX_RE = /^(?:克格勃少校|少校|中校|上校|将军|校长|副校长|老院长|大家长|局长|副部长|部长|会长|副会长|导师|教授|专员)(?=.{2,})/u;
const HONORIFIC_SUFFIX_RE = /(?<=.{2,})(?:少校|中校|上校|少尉|中尉|上尉|将军|教授|导师|教员|老师|师兄|师姐|师妹|师弟|学长|学姐|会长|副会长|大家长|家主|局长|专员|组长|先生|小姐|女士|大人)$/u;
function resolveName(x) {
  if (!x || typeof x !== 'string') return '';
  const name = stripZw(x).trim();
  if (!name) return '';
  if (own(DB.cast, name)) return name;
  if (NON_MERGE_ACTORS.has(name)) return name;
  if (own(EXTRA_NAME_MAP, name)) return EXTRA_NAME_MAP[name];
  const ids = personas.get(clean(name));
  if (ids?.length === 1) return ids[0];
  const stripped = name.replace(HONORIFIC_PREFIX_RE, '').replace(HONORIFIC_SUFFIX_RE, '').trim();
  if (stripped && stripped !== name && !NON_MERGE_ACTORS.has(stripped)) {
    if (own(DB.cast, stripped)) return stripped;
    if (own(EXTRA_NAME_MAP, stripped)) return EXTRA_NAME_MAP[stripped];
    const subIds = personas.get(clean(stripped));
    if (subIds?.length === 1) return subIds[0];
  }
  return name;
}
const ALIAS = {
  现实主线: '现实|主线|现实世界',
  尼伯龙根幻境: '尼伯龙根|尼布龙根|幻境',
  神话纪元: '神话|神话时代',
  历史往事: '往事|历史',
  读档循环: '循环|读档',
  世界γ线: '伽马线|γ线|gamma线',
  重启线: '重启|B|新版|4B|重启版',
  旧版线: '旧版|旧|A|4A|5A|连载',
  共享: '主干|未选|共通',
  常规: '正常|普通|标准',
  α: 'alpha|阿尔法|α线',
  β: 'beta|贝塔|β线',
  γ: 'gamma|伽马|γ线|世界γ线',
  人类: '普通人|普通人类|凡人|人',
  混血种: '混血|龙血混血种|混血人类',
  纯血龙族: '纯血龙类|龙族|纯血龙|龙类',
  死侍: '尸守|死侍化',
  亚龙种: '亚龙',
  未知: '不明|无评级',
  已发生: '发生|完成|已完成',
  未发生: '未完成|待发生',
  已改写: '改写|改变|扭转',
  无法发生: '不可能|作废|取消',
  常规交锋: '攻击|常规|普通攻击',
  全力强攻: '强攻|猛攻',
  防守掩护: '防守|格挡|防御',
  强行突围: '逃跑|撤退|脱离',
  动用底牌: '爆发|底牌',
  游斗蓄势: '游斗|蓄势',
  彩: '彩色|七彩',
  金: '金色',
  红: '红色',
  黄: '黄色',
  紫: '紫色',
  白: '白色',
  厄: '厄运',
  绝: '绝命|死劫',
  穿越者: '穿越|异界来客',
  原住民: '本地人|原生',
  课单: '训练簿|训练',
  叙事: '自由|叙事升级',
  开启: '已开启|激活|开',
  关闭: '已关闭|未开启|关',
  在途: '途中|移动中|行驶中',
  抵达: '已抵达|到达',
  演习: '演练|训练|非致命',
  一度: '一度暴血|一度爆血|1度|1',
  二度: '二度暴血|二度爆血|2度|2',
  三度: '三度暴血|三度爆血|3度|3',
  四度: '四度暴血|四度爆血|4度|4',
  未开启: '无|关闭|0|未暴血',
};
const FIELD_ALIAS = {
  地点: '位置|所在地|当前位置',
  日期: '外界日期|当前日期|公历日期',
  时刻: '时间|外界时刻',
  当前卷: '卷|卷号',
  正典分支: '分支|世界线分支',
  主角: '玩家|角色',
  姓名: '名字|名称',
  种属: '生命种属|种族',
  体能开发: '体能|体能开发度',
  稳定开发: '血统开发度|稳定血统开发度',
  血统纯度: '纯度',
  临界血限: '血限',
  侵蚀度: '侵蚀|龙化侵蚀度',
  暴血: '爆血|暴血深度',
  言灵: '言灵槽',
  秘术与体术: '技能|体术',
  装备: '武装|炼金武装',
  契约: '生命契约|权柄融合',
  资源: '资源与伤势',
  体魄: 'hp|生命体魄|气血|生命值',
  精神: 'san|精神意志|精神稳定',
  龙血活性: '活性',
  言灵负荷: '负荷|言灵余热',
  好感: '好感度',
  信任: '信任度',
  羁绊: '羁绊值',
  情意: '情意值',
  数量: '个数|count',
  人物: '在场人物',
  金手指: '外挂',
  组织: '势力|宗门',
  行囊: '背包',
  美元: 'usd|美金',
  人民币: 'cny|rmb|元',
  日元: 'jpy|日圆',
};
const synonyms = (table) =>
  Object.fromEntries(Object.entries(table).flatMap(([k, v]) => v.split('|').map((s) => [clean(s), k])));
const fieldNames = synonyms(FIELD_ALIAS);
function enumValue(vals, x) {
  if (!['number', 'string'].includes(typeof x)) return;
  const s = clean(x);
  const exact = vals.find((v) => clean(v) === s);
  if (exact !== undefined) return exact;
  if (vals === volumes || vals.includes('4A'))
    return vals.find((v) => clean(v) === s.replace(/^第?卷?/, '').replace(/卷$/, ''));
  if (vals.includes('S')) return vals.find((v) => clean(v) === s.replace(/级$/, ''));
  const matches = vals.filter((v) => (ALIAS[v] || '').split('|').some((a) => a && clean(a) === s));
  if (matches.length === 1) return matches[0];
}
function numberValue(x) {
  if (typeof x === 'number') return Number.isFinite(x) ? x : undefined;
  if (typeof x !== 'string') return;
  const s = x
    .normalize('NFKC')
    .trim()
    .replace(/(?<=\d),(?=\d{3}(\D|$))/g, '')
    .replace(/[%点级]$/, '');
  if (/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s) && Number.isFinite(+s)) return +s;
}
function boolValue(x) {
  if (typeof x === 'boolean') return x;
  if (!['string', 'number'].includes(typeof x)) return;
  const s = clean(x);
  if (/^(true|1|是|有|开|开启|是的|启用|已开启|yes|on|在场|激活)$/.test(s)) return true;
  if (/^(false|0|否|无|关|关闭|未开启|禁用|no|off|离场|未激活)$/.test(s)) return false;
}

const anchors = Object.freeze([
  100, 150, 225, 350, 500, 700, 1000, 1400, 2000, 2800, 4000, 6000, 9000, 13500, 20000, 42000, 64000, 100000,
  160000, 250000, 400000, 1000000, 1600000, 4000000, 6400000, 10000000, 16000000, 40000000, 72000000, 130000000,
  240000000, 450000000, 900000000, 2000000000,
]);
function powerAt(t) {
  const idx = typeof t === 'string' && DB.titles.includes(t) ? DB.titles.indexOf(t) : numberValue(t);
  if (idx == null || idx < 0 || idx > 33) return null;
  const i = Math.floor(idx);
  return i === 33 ? anchors[i] : anchors[i] * (anchors[i + 1] / anchors[i]) ** (idx - i);
}
function rank(p) {
  const n = clamp(Number.isFinite(p) ? p : 0, 0, Number.MAX_SAFE_INTEGER);
  const i = Math.max(
    0,
    anchors.findLastIndex((a) => n >= a),
  );
  const ref = i === 33 || n <= 100 ? i : i + Math.log(n / anchors[i]) / Math.log(anchors[i + 1] / anchors[i]);
  return {
    数值: n,
    档位: String(i).padStart(2, '0'),
    称谓: DB.titles[i],
    参考阶数: ref,
    超顶倍率: n > anchors[33] ? n / anchors[33] : null,
  };
}
const dimensions = ['无', '极弱', '弱', '中', '强', '极强'];
const levels = [0, 10, 30, 50, 75, 95];
// 序列仅作知识属性。官方《言灵周期表》与连载/修订各版存在异文，首项放官方标准序列，多个候选时不替使用者强裁单一值。
const spellBook = {
  冬: [[1], '言灵威能', '青铜与火'],
  催眠: [[14], '精神与炼金', '白王精神'],
  阴雷: [[17], '言灵威能', '天空与风'],
  蛇: [[18, 19, 14], '战术素养', '天空与风'],
  钥匙: [[22], '精神与炼金', '白王精神'],
  王之侍: [[27, 28], '近战搏杀', '黑王衍生'],
  炽日: [[28], '言灵威能', '青铜与火'],
  阴流: [[35], '速度机动', '天空与风'],
  鬼魂: [[37], '战术素养', '白王精神'],
  戒律: [[39, 80, 107], '精神与炼金', '精神封禁'],
  镰鼬: [[59], '战术素养', '天空与风'],
  天演: [[66, 70, 33], '战术素养', '白王精神'],
  冥照: [[69, 54, 57], '速度机动', '海洋与水'],
  吸血镰: [[71], '言灵威能', '天空与风'],
  刹那: [[72], '速度机动', '天空与风'],
  风王之瞳: [[74], '言灵威能', '天空与风'],
  无尘之地: [[81, 68], '防御再生', '天空与风'],
  剑御: [[82, 83], '言灵威能', '青铜与火'],
  时间零: [[84], '速度机动', '时间权柄'],
  青铜御座: [[87], '防御再生', '青铜与火'],
  君焰: [[89], '言灵威能', '青铜与火'],
  王权: [[91], '言灵威能', '白王皇血'],
  因陀罗: [[94], '言灵威能', '天空与风'],
  天地为炉: [[96], '精神与炼金', '青铜与火'],
  黑日: [[110], '言灵威能', '青铜与火'],
  审判: [[111], '言灵威能', '白王'],
  莱茵: [[112, 113], '言灵威能'],
  烛龙: [[114], '言灵威能', '青铜与火'],
  归墟: [[115], '言灵威能', '海洋与水'],
  湿婆业舞: [[117], '言灵威能', '大地与山'],
  神谕: [[121], '精神与炼金', '白王'],
  精神侧写: [[], '精神与炼金', '特殊精神天赋'],
  镜瞳: [[], '精神与炼金', '白王精神'],
  金刚界: [[], '防御再生', '大地与山'],
  鬼胜: [[], '近战搏杀', '白王皇血'],
  不要死: [[], '防御再生', '魔鬼契约'],
  风暴角: [[], '言灵威能', '天空与风'],
  梦貘: [[], '精神与炼金', '白王精神'],
  皇帝: [[], '精神与炼金', '黑王'],
  九婴: [[], '言灵威能', '海洋与水'],
};
function fillSpell(s, key, input) {
  const name = (s.名称 || key).replace(/^言灵[·・:：\s]*/, '').trim();
  const row = own(spellBook, name) ? spellBook[name] : null;
  s.名称 = name;
  s.能力ID = row ? '言灵/' + name : '自创/' + key;
  s.候选序列 = row?.[0]?.slice() || [];
  if (!row) return;
  if (s.序列 == null && row[0].length === 1) s.序列 = row[0][0];
  if (!s.王系 && row[2]) s.王系 = row[2];
  if (!own(input, '方向') && row[1]) s.方向 = row[1];
  if (!own(input, '高危') && (s.序列 >= 89 || ['君焰', '王权', '因陀罗', '天地为炉', '黑日', '审判', '风暴角', '梦貘', '莱茵', '烛龙', '归墟', '湿婆业舞', '神谕', '皇帝'].includes(name))) s.高危 = true;
  if (!s.危险等级 && s.高危) s.危险等级 = s.序列 >= 111 || ['审判', '莱茵', '烛龙', '归墟', '湿婆业舞', '神谕', '皇帝'].includes(name) ? '绝密' : '高危';
  if (name === '镰鼬') s.进阶 = unique([...s.进阶, '吸血镰']);
}
const depthOf = (h) => ['未开启', '一度', '二度', '三度', '四度'].indexOf(h.暴血);
const maxOf = (a, f) => a.reduce((n, v) => Math.max(n, f(v)), 0);
function bloodStatus(h) {
  const b = h.血统,
    r = h.资源,
    exempt = ['纯血龙族', '死侍'].includes(h.种属);
  const risk = exempt
    ? '不适用'
    : ['稳定', '异兆', '失衡', '深度龙化', '临界失控', '最终危机'][Math.floor(b.侵蚀度 / 20)];
  const active = Object.values(b.源流).filter((x) => x.觉醒);
  const roots = {};
  for (const x of active)
    if (safeKey(x.同源组 || x.血系)) {
      const k = x.同源组 || x.血系;
      roots[k] = Math.max(roots[k] || 0, x.浓度);
    }
  const limit = clamp(b.临界血限 + b.血限调整);
  const exposure = b.血统纯度 == null ? null : clamp(b.血统纯度 + b.临时纯度);
  const over = exempt || exposure === null ? null : exposure > limit;
  const warnings = [
    depthOf(h) > 0 && h.暴血 + '暴血',
    over && '越过血限',
    h.黄金瞳失控 && '黄金瞳失控',
    b.血清生效 && '血清抑制',
    h.神格面具 && '神格面具',
    h.控制者 && '控制者·' + h.控制者,
    r.精神 < 25 && '精神濒危',
    r.体魄 < 30 && '重伤',
    r.言灵负荷 >= 80 && '言灵过载',
    r.龙血活性 >= 90 && '龙血躁动',
    b.侵蚀度 >= 20 && !exempt && risk,
    h.皇血解放 && '皇血解放',
    h.龙躯解放 && '龙躯解放',
  ].filter(Boolean);
  const potential = exempt || b.血统纯度 === null ? null : clamp((100 * b.血统纯度) / Math.max(1, limit));
  return {
    有效纯度: exposure,
    有效血限: limit,
    越界: over,
    开发潜力参考: potential,
    侵蚀阶段: risk,
    同源统合: roots,
    自动状态: warnings,
  };
}
function buildPower(h) {
  const b = h.血统,
    t = h.体能开发;
  const skills = Object.values(h.秘术与体术).filter((s) => s.参战);
  const gear = Object.values(h.装备).filter((w) => w.装备中 && w.完好);
  const spells = Object.values(h.言灵);
  const skill = Math.max(
    h.实战技艺,
    maxOf(skills, (s) => s.熟练度),
  );
  const c = Math.max(
    h.常备构筑,
    maxOf(
      gear.filter((w) => w.常备),
      (w) => w.发挥,
    ),
    maxOf(
      spells.filter((s) => s.常备 && !s.爆发限定),
      (s) => s.开发度,
    ),
  );
  let base = 100;
  if (h.种属 === '混血种' && b.觉醒) base = 350 + 4150 * (b.稳定开发 / 100) ** 2;
  if (h.种属 === '纯血龙族')
    base = powerAt(
      { 四代种: 13, 三代种: 15, 次代种: 16, 初代种: 21, 双生合体: 27, 白王: 31, 黑王: 33 }[h.世代] ?? 13,
    );
  if (h.种属 === '死侍') base = powerAt(h.龙形 ? 10 : 6);
  if (h.种属 === '亚龙种' || h.种属 === '特殊生命') base = 100 + 3400 * (b.稳定开发 / 100) ** 2;
  const raw = base * (1 + t / 200) * (1 + skill / 200) * (1 + c / 100);
  const dims = [
    (skill + t) / 2,
    maxOf(spells, (s) => s.开发度),
    Math.max(t, h.机动训练),
    Math.max(t, b.再生),
    Math.max(h.炼金造诣, b.控制力),
    h.战术素养,
  ];
  return { raw, base, skill, c, gear, dims };
}
function statusModifier(h) {
  const groups = new Map();
  const injury =
    h.资源.体魄 <= 0 ? 0.1 : h.资源.体魄 < 30 ? 0.35 : h.资源.体魄 < 60 ? 0.6 : h.资源.体魄 < 85 ? 0.8 : 1;
  if (injury < 1) groups.set('伤势', injury - 1);
  for (const [name, s] of entries(h.生效状态)) {
    if (!s.有效 || s.剩余回合 === 0) continue;
    const k = s.同源 || name;
    if (h.血统判定.自动状态.includes(k) || ['暴血', '契约', '龙躯', '皇血'].includes(k)) continue;
    const i = ['轻微', '一般', '强烈', '极端'].indexOf(s.强度);
    const m = s.性质 === '增益' ? [0.1, 0.2, 0.35, 0.6][i] : s.性质 === '减益' ? [-0.1, -0.2, -0.4, -0.65][i] : 0;
    if (Math.abs(m) > Math.abs(groups.get(k) || 0)) groups.set(k, m);
  }
  let bonus = 0,
    loss = 0;
  for (const v of groups.values())
    if (v > 0) bonus += v * (1 - bonus);
    else loss -= v * (1 - loss);
  return clamp((1 + bonus) * (1 - loss), 0.1, 2);
}
function combatPower(h, canonical, baseline) {
  const built = buildPower(h);
  const ratios = baseline && baseline !== built.raw ? built.raw / baseline : 1;
  const normal = canonical ? (ratios === 1 ? canonical.基准数值 : canonical.基准数值 * ratios) : built.raw;
  const depth = depthOf(h),
    id = canonical?.人物ID,
    v = canonical?.卷;
  const peaks = {};
  function offer(name, value, scope = '全局', active = false) {
    if (safeKey(name) && value > 0) peaks[name] = { ...rank(value), 适用: scope, 开启: active };
  }
  if (canonical) {
    const limit = canonical.可用峰值;
    const active = h.原作爆发 || (id === '楚子航' && v === '4B' && h.托管龙躯 && h.双骨刀);
    offer('原作峰值', powerAt(limit) * ratios, canonical.方向, active);
    if (id === '上杉绘梨衣' && v === '3')
      offer(
        '审判',
        powerAt(22) * ratios,
        '言灵威能',
        Object.entries(h.言灵).some(([k, s]) => s.开启 && /审判/.test(s.名称 || k)),
      );
  }
  let x = normal;
  if (depth > 0) {
    let mult = [1, 1.5, 2.5, 4.5, 8][depth];
    if (id === '楚子航') {
      const idx = [0, 14, 15, 16, 19][depth];
      x = Math.max(normal, powerAt(Math.min(idx, canonical.暴血上界)) * ratios);
    } else x = normal * mult;
  }
  if (h.皇血解放) x = Math.max(x, canonical && id === '源稚生' ? powerAt(16) * ratios : normal * 3);
  if (h.龙躯解放 && h.种属 === '纯血龙族')
    x = Math.max(x, canonical ? canonical.基准数值 * ratios : h.世代 === '初代种' ? powerAt(24) : normal * 1.5);
  if (h.双生融合) x = Math.max(x, powerAt(27));
  if (h.王座主场 && h.龙躯解放) x = Math.max(x, h.世代 === '初代种' ? powerAt(26) : normal * 1.5);
  for (const [k, a] of entries(h.权柄)) {
    offer(k, normal * a.倍率, a.方向, a.开启);
  }
  for (const [k, s] of entries(h.言灵)) {
    if (s.爆发限定 || s.倍率 > 1) offer('言灵·' + k, normal * s.倍率, s.方向, s.开启);
  }
  for (const [k, a] of entries(h.契约)) {
    if (!a.开启) continue;
    let n = normal * a.倍率;
    if (id === '路明非' && a.模板 === '魔鬼生命契约') {
      const tier = { 1: 17, 2: a.终极协同 ? 29 : 25, 3: a.终极协同 ? 29 : 25, '4A': 32, '4B': 32, '5A': 25 }[v];
      if (tier) n = powerAt(tier) * ratios;
    }
    offer('契约·' + k, n, a.方向, true);
  }
  for (const item of built.gear) if (item.激发) x = Math.max(x, normal * item.倍率);
  for (const a of Object.values(peaks)) if (a.开启 && a.适用 === '全局') x = Math.max(x, a.数值);
  const factor = h.失能 ? 0 : statusModifier(h);
  const axes = Object.fromEntries(
    DB.vector.map((k, i) => {
      const val = h.六维调整[k] ?? canonical?.向量?.[i] ?? built.dims[i];
      const action = Math.max(
        x,
        ...Object.values(peaks)
          .filter((p) => p.开启 && p.适用 === k)
          .map((p) => p.数值),
      );
      return [
        k,
        {
          程度: dimensions[levels.findLastIndex((l) => val >= l)],
          强度: val,
          行动战力: rank(action * factor).数值,
        },
      ];
    }),
  );
  return {
    常态: rank(normal),
    实战: rank(x * factor),
    条件峰值: peaks,
    六维: axes,
    临场倍率: factor,
    破防: unique(built.gear.flatMap((g) => g.破防)),
  };
}

// 地球坐标用 [经度,纬度]，局部示意坐标用 0..100 的 [x,y]，二者绝不互填。
const geoNames = new Set(
  '芝加哥 纽约 古巴 格陵兰 北京 长江三峡 白帝城 上海 香港 澳门 北海道 东京 东京塔 东京湾 东京迪士尼乐园 明治神宫 成田机场 京都 大阪 富士山 西伯利亚 莫斯科 罗马 伦敦 皮卡迪利广场 巴黎'.split(
    ' ',
  ),
);
const atlas = Object.fromEntries(
  DB.atlas.map(([id, parent, alias, xy, hidden]) => [
    id,
    {
      id,
      parent,
      keys: unique([id, ...alias.split('|')]),
      geo: geoNames.has(id) ? xy : null,
      xy: geoNames.has(id) ? null : xy || null,
      hidden: !!hidden,
    },
  ]),
);
function locationOf(s, raw = s.时空.地点) {
  const m = s.地图,
    t = s.时空,
    all = { ...atlas };
  for (const [id, v] of entries(m.自定义地点))
    if (!own(all, id))
      all[id] = {
        id,
        parent: v.上级,
        keys: [id, ...v.别名],
        geo: v.经度 != null && v.纬度 != null ? [v.经度, v.纬度] : null,
        xy: v.X != null && v.Y != null ? [v.X, v.Y] : null,
        hidden: v.秘密,
      };
  const chain = (node) => {
    const out = [];
    while (node && !out.includes(node)) {
      out.unshift(node);
      node = own(all, node.parent) ? all[node.parent] : null;
    }
    return out;
  };
  const text = clean(raw);
  const matches = Object.values(all)
    .map((n) => {
      const length = maxOf(n.keys, (k) => (k && text.includes(clean(k)) ? clean(k).length : 0));
      if (!length) return;
      const lineage = chain(n);
      // 同一词不能既命中自己又充当上级证据（“高天原”也是海底古城和幻象的共同别名）。
      const context = lineage
        .slice(0, -1)
        .filter((p) =>
          p.keys.some(
            (k) => k && text.includes(clean(k)) && !n.keys.some((alias) => clean(alias).includes(clean(k))),
          ),
        ).length;
      const score = length + context * 100 + (text === clean(n.id) ? 10000 : 0);
      return { n, score, lineage };
    })
    .filter(Boolean);
  let chosen;
  if (text.includes('高天原')) {
    if (/幻象|幻境|皇道|陆上/.test(text)) chosen = all['陆上高天原幻象'];
    else if (/海床|深海|海底|古城|水下|遗迹|残骸|太平洋/.test(text)) chosen = all['高天原海底古城'];
    else if (/夜总会|东京|新宿|歌舞伎町|牛郎|四楼|地下室|浴室/.test(text))
      chosen = all[text.includes('四楼') ? '大海厅' : '高天原夜总会'];
  }
  matches.sort((a, b) => b.score - a.score);
  if (!chosen && matches.length && matches[0].score !== matches[1]?.score) chosen = matches[0].n;
  if (!chosen && m.定位提示 && own(all, m.定位提示) && matches.some((q) => q.n.id === m.定位提示))
    chosen = all[m.定位提示];
  const parts = chain(chosen),
    id = chosen?.id || '';
  const key = [t.正典分支, t.世界, t.时层, t.轮回段, id || raw].join('｜');
  const accessible = (n) => !n.hidden || own(m.已知地点, n.id) || own(m.探索足迹, n.id) || n.id === id;
  const geo = parts.findLast((n) => n.geo);
  const children = chosen ? Object.values(all).filter((n) => accessible(n) && n.parent === id) : [];
  const nearby = chosen
    ? (children.length
        ? children
        : Object.values(all).filter((n) => accessible(n) && n !== chosen && n.parent === chosen.parent)
      ).map((n) => n.id)
    : [];
  const r = m.当前行程;
  let progress = r.进度;
  if (r.状态 === '抵达') progress = 100;
  else if (r.状态 === '在途' && r.预计分钟 > 0 && progress == null)
    progress = clamp((100 * r.已行分钟) / r.预计分钟, 0, 99.99);
  return {
    地点ID: id,
    原文: raw,
    路径: parts.map((n) => n.id),
    实例: key,
    所属地图: chosen?.parent || '',
    经纬度: geo?.geo || null,
    地理参考点: geo?.id || '',
    局部坐标: chosen?.xy || null,
    定位精度: !chosen
      ? matches.length
        ? '同名待辨'
        : '文字'
      : chosen.geo
        ? '地理近似'
        : chosen.xy
          ? '局部示意'
          : atlas[id]
            ? '区域'
            : '文字',
    楼层: raw.match(/(?:地下|地上|负|B)?[一二三四五六七八九十百零\d]+[楼层]/i)?.[0] || '',
    周边: nearby,
    环境: m.地点状态[key] ?? '',
    行程进度: progress,
    在途: r.状态 === '在途',
    特殊空间: m.特殊空间.名称,
  };
}
function mapLayers(s) {
  const m = s.地图,
    points = [{ 图层: '玩家', 地点: s.时空.地点, 名称: s.主角.姓名 || '主角' }];
  for (const [name, a] of entries(m.人物行踪)) {
    const who = s.人物[name] || s.人物归档[name];
    const publicName = who && !who.揭晓 ? who.表层姓名 || name : name;
    if (a.地点 && a.来源)
      points.push({ 图层: who?.在场 || who?.共享定位 ? '同伴' : '人物', 名称: publicName, ...a });
  }
  for (const [name, a] of entries(m.标记))
    if (a.可见) points.push({ 图层: a.图层, 名称: name, 地点: a.地点, 说明: a.说明 });
  for (const [name, o] of entries(s.组织))
    for (const [base, b] of entries(o.据点))
      if (b.地点) points.push({ 图层: '势力', 名称: name + '·' + base, 地点: b.地点 });
  if (m.特殊空间.入口) points.push({ 图层: '特殊空间', 名称: m.特殊空间.名称, 地点: m.特殊空间.入口 });
  if (m.当前行程.状态 === '在途') points.push({ 图层: '行程', 名称: '目的地', 地点: m.当前行程.目的地 });
  for (const [k, a] of entries(m.探索足迹)) points.push({ 图层: '足迹', 名称: k, 地点: k, ...a });
  return points;
}
function visit(s, prev) {
  const m = s.地图,
    t = s.时空,
    r = m.当前行程;
  if (r.状态 === '抵达' && r.目的地 && prev?.地图.当前行程.状态 !== '抵达' && (!prev || t.地点 === prev.时空.地点))
    t.地点 = r.目的地;
  const p = locationOf(s),
    k = p.地点ID || p.原文;
  if (!safeKey(k) || k === '未知') return;
  if (m.环境变化) {
    m.地点状态[p.实例] = m.环境变化;
    m.环境变化 = '';
  }
  const prevVisit = m.探索足迹[k];
  if (!prevVisit || prev?.地图.当前位置?.实例 !== p.实例) {
    m.探索足迹[k] = {
      首次: prevVisit?.首次 || t.日期,
      最近: t.日期,
      次数: (prevVisit?.次数 || 0) + 1,
      回忆: prevVisit?.回忆 || '',
    };
  }
  if (!p.地点ID && p.定位精度 === '文字' && !own(m.自定义地点, k))
    m.自定义地点[k] = { 上级: m.上级提示 || '', 别名: [], 秘密: false, 经度: null, 纬度: null, X: null, Y: null };
  for (const [k, a] of entries(s.人物)) {
    if (a.在场 || a.共享定位)
      m.人物行踪[k] = { 地点: a.在场 ? t.地点 : a.位置, 来源: a.在场 ? '在场' : '共享', 日期: t.日期 };
    else if (['在场', '共享'].includes(m.人物行踪[k]?.来源)) m.人物行踪[k].来源 = '最后目击';
  }
}

function route(t) {
  const path = pathFor(t.正典分支);
  return path.flatMap((v) => volumeEvents[v]);
}
function completed(s, id) {
  if (!own(byId, id)) return false;
  const e = byId[id],
    g = s.原作指导;
  if (!e || !pathFor(s.时空.正典分支).includes(e.卷)) return false;
  const status = g.事件[id];
  const inPast = e.i < (byId[g.游标]?.i ?? (g.已完结 ? Infinity : 0));
  if (status) return status === '已发生' && (inPast || e.幕ID === byId[g.游标]?.幕ID);
  if (
    inPast &&
    g.开局卡号 &&
    g.游标 === g.开局卡号 &&
    day(s.时空.日期) < day(byId[g.开局卡号]?.日期) &&
    Number.isFinite(day(e.日期)) &&
    day(e.日期) > day(s.时空.日期)
  ) {
    return false;
  }
  return inPast;
}
const deathCards = {
  '0-0002-08': '鬼',
  '0-0002-09': '路山彦',
  '1-0005-01': '叶胜、酒德亚纪',
  '1-0005-05': '曼斯·龙德施泰特',
  '1-0008-06': '康斯坦丁',
  '1-0010-08': '诺顿',
  '2-0015-08': '夏弥',
  '2-0016-07': '芬里厄',
  '3-0003-06': '樱井明',
  '3-0015-13': '犬山贺',
  '3-0017-03': '樱井小暮',
  '3-0030-06': '矢吹樱',
  '3-0032-02': '龙马弦一郎',
  '3-0032-06': '宫本志雄',
  '3-0034-12': '风魔小太郎',
  '3-0035-06': '夜叉',
  '3-0036-08': '上杉越',
  '3-0038-05': '源稚生、源稚女、上杉绘梨衣',
  '3-0039-06': '赫尔佐格',
  '4A-0004-04': '弗罗斯特·加图索',
  '4B-0008-04': '弗罗斯特·加图索',
  '5A-0008-06': '苏茜',
  '5A-0008-10': '乌鸦',
};
const milestones = {
  '0-0005-08': '楚天骄失踪，楚子航继承村雨',
  '1-0001-01': '路明非获得诺基亚N96',
  '1-0001-10': '声纹激活S级权限',
  '1-0002-06': '自由一日获胜，诺顿馆使用权一年',
  '1-0002-08': 'S级学生证',
  '1-0006-03': '获赠布加迪威龙',
  '1-0008-07': '路明非加入学生会龙血团',
  '1-0010-11': '契约手机到账',
  '2-0006-12': '学院拍回七宗罪',
  '2-0012-09': '恺撒与诺诺订婚',
  '2-0015-08': '楚子航获得夏弥的钥匙',
  '3-0011-08': '绘梨衣赠潜水头盔和小黄鸭',
  '3-0039-09': '楚子航获赠蜘蛛切、童子切，EVA交还诺玛权限',
  '4A-0002-04': '路明非任学生会主席，安珀馆',
  '4B-0006-04': '路明非任学生会主席，诺顿馆',
  '4A-0011-05': '路明非取得村雨和军火',
  '4A-0012-04': '村雨交给芬格尔',
  '5A-0001-04': '诺诺获得离线EVA手机',
  '5A-0002-01': '面具摘除，楚子航心智退回十五岁',
  '4B-0013-01': '路明非从现实密室取军火',
  '4B-0014-06': '芬格尔接过村雨',
  '4B-0014-07': '路明非抹除诺诺道标',
};
const lifePaid = ['1-0010-11', '2-0016-10', '3-0039-06'];
// 只将有明确授予/交接证据的物品注入中途开局。未确定所有权的借用、远程火力仅在档案中说明。
function openingKit(s, id, override = {}) {
  const done = (k) => completed(s, k),
    h = s.主角,
    t = s.时空;
  const field = (q, val) => readField(q, val, undefined, '', () => {});
  const equip = (k, q, cat = '冷兵器') => {
    if (!own(override, '装备')) h.装备[k] ??= field(weapon, { 名称: k, 类别: cat, 品质: q, 来源: '原作开局' });
  };
  const item = (k, category) => {
    if (!own(override, '行囊')) s.行囊[k] ??= field(quantity, { 类别: category, 说明: '原作开局' });
  };
  const speech = (k) => {
    if (!own(override, '言灵')) h.言灵[k] ??= readField(spell, { 名称: k }, undefined, k, () => {});
  };
  if (id === '路明非') {
    if (done('1-0001-01')) item('诺基亚N96', '终端');
    if (done('1-0001-10')) {
      h.权限.学院 ??= 'S级声纹';
      if (!override.评级) h.评级 = 'S';
    }
    if (done('1-0002-08')) item('卡塞尔学生证', '证件');
    if (done('1-0010-06')) speech('不要死');
    if (done('1-0010-11')) item('契约手机', '终端');
    if (done('3-0011-08')) item('小黄鸭', '纪念品');
    if ((done('4A-0011-05') && !done('4A-0012-04')) || (done('4B-0014-03') && !done('4B-0014-06')))
      equip('村雨', '传奇炼金');
    if (done('1-0008-07')) h.职位.学生会 ??= done('4A-0002-04') || done('4B-0006-04') ? '主席' : '成员';
    if (!own(override, '学籍') && done('1-0002-08')) {
      h.学籍.学院 = '卡塞尔学院';
      h.学籍.学段 = '本科';
      h.学籍.年级 =
        1 +
        Number(day(t.日期) >= day('2010-09-01')) +
        Number(day(t.日期) >= day('2011-09-01')) +
        Number(day(t.日期) >= day('2012-09-01'));
    }
  }
  if (id === '楚子航') {
    if (done('0-0005-08') && !done('3-0039-09')) equip('村雨', '传奇炼金');
    if (done('2-0015-08')) item('夏弥的钥匙', '纪念品');
    if (done('3-0039-09')) {
      equip('蜘蛛切', '传奇炼金');
      equip('童子切', '传奇炼金');
    }
    if (t.当前卷 !== '0' || done('2-0009-03')) speech('君焰');
    if (done('4B-0004-01')) speech('风暴角');
  }
  if (id === '恺撒·加图索' && t.当前卷 !== '0') {
    equip('狄克推多', '传奇炼金');
    equip('沙漠之鹰', '精良', '双枪');
    speech('镰鼬');
    if (done('2-0016-02')) speech('吸血镰');
  }
  if (id === '上杉绘梨衣' && t.当前卷 !== '0') speech('审判');
}
function historyOf(s) {
  const done = (k) => completed(s, k),
    dead = {};
  for (const [id, people] of entries(deathCards)) if (done(id)) for (const who of split(people)) dead[who] = id;
  const paid = lifePaid.filter(done).length;
  const opened = done('4A-0012-06') || done('4B-0014-08');
  const forgotten = done('4A-0002-07') || done('4B-0006-07');
  return {
    死亡: dead,
    要事: entries(milestones)
      .filter(([id]) => done(id))
      .map(([, line]) => line),
    路明非契约: {
      实付份额: paid,
      剩余份额: 4 - paid,
      第四次: done('5A-0003-04') ? '履约失败' : opened ? '待履约' : '未签',
    },
    楚子航记录: forgotten ? '遭抹除' : '正常',
    记得楚子航: forgotten ? ['路明非', ...(done('4A-0012-03') || done('4B-0014-05') ? ['苏小妍'] : [])] : [],
  };
}
function initGuide(s, at, keepDate = false) {
  const t = s.时空,
    g = s.原作指导;
  const start = own(byId, at) ? byId[at] : null;
  if (start) {
    t.当前卷 = start.卷;
    if (!keepDate || !t.日期) t.日期 = start.日期;
    t.轮回段 = start.轮回段;
    t.时层 = start.时层;
  }
  const b = branch(t.当前卷);
  if (b !== '共享') t.正典分支 = b;
  const vol = volumeEvents[t.当前卷];
  const e =
    start ||
    vol.find((a) => a.轮回段 === t.轮回段 && day(a.结束日) >= day(t.日期)) ||
    vol.find((a) => day(a.结束日) >= day(t.日期)) ||
    vol.at(-1);
  if (!start && e.轮回段 !== t.轮回段 && t.轮回段 === '常规主线' && day(e.日期) <= day(t.日期)) {
    t.轮回段 = e.轮回段;
    t.时层 = e.时层;
  }
  if (start || (!g.游标 && !g.已完结)) {
    g.游标 = e.卡号;
    g.已完结 = false;
  }
  if (t.当前卷 === '4B' && t.世界 === '常规')
    t.世界 = /γ|读档|循环后/.test(t.轮回段) ? 'γ' : completed(s, '4B-0005-08') ? 'β' : 'α';
}
function currentGuide(s) {
  const g = s.原作指导,
    t = s.时空;
  const path = route(t),
    start = byId[g.游标];
  const lock = validAct(g.手动锁幕) && path.some((e) => e.幕ID === g.手动锁幕) ? g.手动锁幕 : '';
  const act = lock || start?.幕ID || '';
  const list = acts[act] || [];
  const next = path[path.indexOf(list.at(-1)) + 1];
  const due = list.filter(
    (e) =>
      day(e.日期) <= day(t.日期) &&
      e.轮回段 === t.轮回段 &&
      !completed(s, e.卡号) &&
      (!g.事件[e.卡号] || g.事件[e.卡号] === '未发生'),
  );
  const pending = !!start && start.卷 !== t.当前卷;
  const between = !!start && (pending || day(start.日期) > day(t.日期) || start.轮回段 !== t.轮回段);
  return {
    当前篇: DB.stages[act]?.[0] || '',
    当前幕: DB.stages[act]?.[1] || '',
    幕ID: act,
    下一幕: list.length && next ? next.幕ID : '',
    下一幕名: list.length && next ? DB.stages[next.幕ID][1] : '',
    当前事件: lock ? due[0]?.卡号 || list[0].卡号 : g.游标,
    当前事件日期: (lock ? due[0] || list[0] : start)?.日期 || '',
    到期: due.map((e) => e.卡号),
    待分支: g.已完结 && t.正典分支 === '共享',
    自由间期: between && !lock,
    待转场: pending ? start.卷 : '',
    场景候选: (lock ? due[0] : start)?.场景 || [],
    事件表: list.map((e) => [e.卡号, e.标题, g.事件[e.卡号] || (completed(s, e.卡号) ? '已发生' : '未发生')]),
  };
}
function advance(s, old, ctx) {
  const g = s.原作指导,
    t = s.时空;
  const prev = old.时空;
  if (!ctx.rewrite && prev.正典分支 !== '共享' && prev.正典分支 !== t.正典分支) t.正典分支 = prev.正典分支;
  if (validAct(g.手动锁幕)) {
    const lockVol = acts[g.手动锁幕][0].卷;
    const lockBranch = branch(lockVol);
    if (lockBranch !== '共享' && (prev.正典分支 === '共享' || ctx.rewrite)) t.正典分支 = lockBranch;
  }
  const path = route(t);
  if (!pathFor(t.正典分支).includes(t.当前卷)) t.当前卷 = prev.当前卷;
  if (!ctx.rewrite && old.原作指导.已完结 && prev.正典分支 === '共享' && t.正典分支 !== '共享') {
    g.游标 = volumeEvents[t.正典分支 === '重启线' ? '4B' : '4A'][0].卡号;
    g.已完结 = false;
  }
  if (ctx.rewrite && t.当前卷 !== prev.当前卷 && !g.定位卡号) {
    g.游标 = '';
    g.已完结 = false;
    initGuide(s);
  }
  if (g.定位卡号 && path.some((e) => e.卡号 === g.定位卡号)) {
    const e = byId[g.定位卡号];
    if (ctx.rewrite || e.i >= (byId[g.游标]?.i ?? 0)) {
      if (ctx.rewrite) {
        g.游标 = e.卡号;
        g.已完结 = false;
        t.当前卷 = e.卷;
      } else g.跳至 = g.定位卡号;
    }
  }
  g.定位卡号 = '';
  for (const id of Object.keys(g.事件)) {
    if (!own(byId, id) || !path.includes(byId[id])) delete g.事件[id];
    else if (!ctx.rewrite && completed(old, id) && g.事件[id] !== '已发生' && !own(old.原作指导.事件, id))
      delete g.事件[id];
    else if (
      !ctx.rewrite &&
      byId[id].i > byId[g.游标]?.i &&
      byId[id].幕ID !== byId[g.游标]?.幕ID &&
      byId[id].幕ID !== g.手动锁幕 &&
      !own(old.原作指导.事件, id)
    ) {
      delete g.事件[id];
      s.结算.警告.push('跨幕事件暂缓 ' + id);
    }
  }
  if (!ctx.rewrite)
    for (const [id, state] of entries(old.原作指导.事件))
      if (state !== '未发生' && path.includes(byId[id])) g.事件[id] = state;
  if (g.手动锁幕 && (!validAct(g.手动锁幕) || !path.includes(acts[g.手动锁幕][0]))) g.手动锁幕 = '';
  if (g.手动锁幕) {
    t.当前卷 = acts[g.手动锁幕][0].卷;
    g.跳至 = '';
    g.跳时 = false;
    return;
  }
  let i = path.findIndex((e) => e.卡号 === g.游标);
  if (i < 0) return;
  const target = path.findIndex((e) => e.卡号 === g.跳至);
  const watched = new Set([...Object.values(s.蝴蝶效应), ...Object.values(s.永久改写)].flatMap((a) => a.影响卡号));
  const start = path[i];
  for (; i < path.length; i++) {
    const e = path[i],
      result = g.事件[e.卡号];
    if (result && result !== '未发生') {
      if (result === '已发生') delete g.事件[e.卡号];
      continue;
    }
    const skipped =
      i < target || (g.跳时 && day(e.结束日) < day(t.日期) && e.卷 === start.卷 && e.轮回段 === start.轮回段);
    if (!skipped || watched.has(e.卡号) || g.关键抉择.includes(e.卡号) || result === '未发生') break;
  }
  const end = path[i];
  g.跳时 = false;
  g.跳至 = '';
  g.游标 = end?.卡号 || '';
  g.已完结 = !end;
  const point = end || path.at(-1);
  if (target >= 0 && end) {
    t.日期 = end.日期;
    t.时层 = end.时层;
    t.轮回段 = end.轮回段;
  }
  if (!ctx.rewrite && t.当前卷 !== point.卷 && t.当前卷 !== prev.当前卷) t.当前卷 = prev.当前卷;
  if (
    point.卷 === prev.当前卷 ||
    t.当前卷 === point.卷 ||
    target >= 0 ||
    (point.轮回段 !== '分支前史' && day(t.日期) >= day(point.日期))
  ) {
    t.当前卷 = point.卷;
  }
  if (
    end &&
    (i > path.indexOf(start) || t.当前卷 !== prev.当前卷) &&
    end.卷 === t.当前卷 &&
    end.轮回段 !== start.轮回段
  ) {
    t.轮回段 = end.轮回段;
    t.时层 = end.时层;
  }
  if (t.当前卷 === '4B' && t.世界 === prev.世界)
    t.世界 = /γ|读档|循环后/.test(t.轮回段) ? 'γ' : completed(s, '4B-0005-08') ? 'β' : 'α';
}
const phaseCards = {
  '0/楚子航': '2-0009-03',
  '0/恺撒·加图索': '3-0007-02',
  '0/矢吹樱': '3-0030-04',
  '0/希尔伯特·让·昂热': '3-0020-07',
  '0/源稚女': '3-0023-03',
  '0/零': '0-0004-06',
  '1/陈墨瞳': '1-0009-04',
  '1/楚子航': '1-0007-05',
  '1/恺撒·加图索': '1-0007-04',
  '1/路明非': '1-0008-08',
  '2/恺撒·加图索': '1-0007-04',
  '4A/路明非': '4A-0002-03',
  '4B/路明非': '4B-0013-07',
  '5A/亚历山大·布宁': '5A-0020-07',
};
function profile(s, name, h = {}) {
  const id = resolveName(h.原作ID || name),
    v = s.时空.当前卷;
  const p = pathFor(s.时空.正典分支),
    has = (i) => own(DB.cast, id) && DB.cast[id][i],
    idx = p.indexOf(v);
  const period =
    v === '0'
      ? has('0')
        ? '0'
        : null
      : p
          .slice(1, idx + 1)
          .reverse()
          .find(has) ||
        p.slice(idx + 1).find(has) ||
        (s.时空.正典分支 === '共享' && ['4A', '5A'].some(has) && has('4B') ? (has('4A') ? '4A' : '5A') : null) ||
        (has('0') ? '0' : null);
  if (!period) return null;
  const a = DB.cast[id][period],
    done = (k) => completed(s, k);
  const second =
    h.形态 === '第二形态' ||
    (h.形态 !== '第一形态' &&
      ((id === '夏弥' && h.龙躯解放) ||
        (id === '诺顿' && (h.龙躯解放 || done('1-0008-06'))) ||
        (id === '源稚女' && h.人格 === '本心') ||
        (id === '赫尔佐格' && done('3-0038-05')) ||
        (id === '亚历山大·布宁' && h.实例 === '年轻本体')));
  const f = a.形态[second ? 1 : 0] || a.形态[0];
  const late =
    h.成长期 === '后期' ||
    (h.成长期 !== '前期' && (done(phaseCards[period + '/' + id]) || (id === '源稚生' && h.皇血解放)));
  const base = late ? f.常态.at(-1) : f.常态[0];
  const unleashed =
    id === '楚子航'
      ? (period === '3' && depthOf(h) === 4) || (period === '4B' && h.托管龙躯 && h.双骨刀)
      : id === '恺撒·加图索' && period === '2' && done('2-0016-06');
  const peak = unleashed ? f.峰值.at(-1) : f.峰值[0];
  const rows = DB.order[base] || [],
    ix = rows.indexOf([id, period, '常态'].join('/'));
  const offset = ix < 0 || rows.length < 2 || base === 33 ? 0 : (0.12 * (rows.length - 1 - ix)) / (rows.length - 1);
  const vec = f.六维.map((x) => {
    const labels = x.split('·')[0].split('→');
    return levels[dimensions.indexOf(late ? labels.at(-1) : labels[0])] ?? 50;
  });
  const direction = { 上杉绘梨衣: '言灵威能', 楚天骄: '速度机动', 酒德麻衣: '近战搏杀' }[id] || '全局';
  return {
    人物ID: id,
    卷: period,
    双重真身: DB.dual.includes(id),
    形态: second && a.形态.length > 1 ? 2 : 1,
    常态: base,
    基准数值: powerAt(base + offset),
    可用峰值: peak,
    条件: f.条件,
    暴血上界: period === '4B' ? 16 : Math.min(peak, 19),
    方向: direction,
    向量: vec,
    种属: a.种属,
    能力: a.能力,
    武装: a.武装,
  };
}

const plugins = new Map();
function registerExtension(kind, name, schema, hooks = {}) {
  if (!['叙事核心', '金手指', '扩展'].includes(kind) || !safeKey(name) || typeof schema?.safeParse !== 'function')
    throw TypeError('扩展需要槽位、名称和子 Schema');
  const key = kind + '/' + name;
  plugins.set(key, { schema, ...hooks });
  return () => {
    const cur = plugins.get(key);
    if (cur && cur.schema === schema) plugins.delete(key);
  };
}
function extensions(s, prev, phase = 'derive') {
  const calls = ['叙事核心', '金手指'].map((k) => [
    k,
    s[k].名称,
    s[k],
    prev?.[k]?.名称 === s[k].名称 ? prev?.[k]?.数据 : null,
  ]);
  for (const [k] of entries(s.扩展)) calls.push(['扩展', k, null, prev?.扩展?.[k]]);
  const output = {};
  for (const [kind, name, slot, old] of calls) {
    if (!name) continue;
    const mod = plugins.get(kind + '/' + name);
    if (!mod) continue;
    let data = slot ? slot.数据 : s.扩展[name];
    try {
      const parsed = mod.schema.safeParse(data);
      if (!parsed.success) throw Error('子结构无效');
      data = parsed.data;
      if (phase === 'project') {
        if (mod.project) output[name] = mod.project(data, s);
        continue;
      }
      const value = mod[phase] ? (mod[phase](data, copy(s), copy(old)) ?? data) : data;
      const valid = mod.schema.safeParse(value);
      if (!valid.success) throw Error('扩展结果无效');
      if (slot) slot.数据 = valid.data;
      else s.扩展[name] = valid.data;
    } catch (e) {
      if (phase !== 'project') {
        if (slot) slot.数据 = copy(old || {});
        else s.扩展[name] = copy(old || {});
        s.结算.警告.push(name + ' 扩展已回退');
      }
    }
  }
  return output;
}
function settleDeals(s, old, ctx) {
  const contracts = s.主角.契约;
  if (!ctx.rewrite) {
    for (const [name, c] of entries(old.主角.契约)) {
      if (!contracts[name] && (c.已付 || c.开启记录.length)) contracts[name] = copy(c);
      if (contracts[name]) {
        const d = contracts[name];
        d.已付 = c.已付;
        d.初始已付 = c.初始已付;
        d.总份额 = Math.max(c.已付, d.总份额);
        d.开启记录 = copy(c.开启记录);
        d.债务 = copy(c.债务);
      }
    }
    for (const [name, c] of entries(contracts))
      if (!own(old.主角.契约, name)) {
        c.已付 = 0;
        c.初始已付 = 0;
        c.开启记录 = [];
        c.债务 = {};
      }
    for (const [k, a] of entries(old.交易)) if (a.已结算 || (a.接受 && !s.交易[k])) s.交易[k] = copy(a);
  }
  for (const [k, d] of entries(s.交易)) {
    const last = old.交易[k];
    if (last?.已结算 && !ctx.rewrite) continue;
    if (ctx.rewrite && d.已结算) continue;
    d.已结算 = false;
    d.支付结果 = '';
    if (last?.接受 && !ctx.rewrite)
      for (const attr of ['接受', '接受依据', '契约', '份额', '代价类型', '代价', '免费', '对象'])
        d[attr] = last[attr];
    const c = contracts[d.契约];
    if (!c) {
      d.支付结果 = '缺少契约';
      continue;
    }
    if (!d.接受 || !d.接受依据.trim()) {
      d.接受 = false;
      d.已开启 = false;
      d.支付结果 = '未确认接受';
      continue;
    }
    if (d.已开启) {
      c.开启记录 = unique([...c.开启记录, k]);
      if (!last?.已开启) c.开启 = true;
    }
    if (d.履约 === '提议') d.履约 = '待履约';
    if (!['完成', '部分履约', '失败', '拒绝'].includes(d.履约)) continue;
    if (d.履约 === '部分履约' && d.部分应付 === null && !d.免费) {
      d.支付结果 = '待按条款议定';
      continue;
    }
    const cost =
      d.免费 || ['失败', '拒绝'].includes(d.履约)
        ? 0
        : d.履约 === '部分履约'
          ? Math.min(d.份额, d.部分应付)
          : d.份额;
    if (d.代价类型 === '生命') {
      if (c.已付 + cost > c.总份额) {
        d.支付结果 = '剩余份额不足';
        continue;
      }
      c.已付 += cost;
    } else if (cost) c.债务[k] = d.代价类型 + '·' + (d.代价 || String(cost));
    d.支付结果 = cost ? '实付 ' + cost + ' · ' + d.代价类型 : '免收';
    d.已结算 = true;
  }
}
function guardLuck(s, old, ctx) {
  const prev = old?.气运 || {};
  const bad = (a) => ['厄', '绝'].includes(a.品阶);
  if (!s.设置.启用气运) {
    s.气运 = copy(prev);
    return;
  }
  if (!ctx.rewrite)
    for (const [k, a] of entries(prev)) {
      if (!s.气运[k]) s.气运[k] = copy(a);
      const d = s.气运[k];
      if (bad(a)) {
        for (const attr of ['品阶', '化解条件', '触发条件', '期限']) d[attr] = a[attr];
        if (a.状态 === '化解') s.气运[k] = copy(a);
        else if (d.状态 === '化解' && !(d.已达成 && d.化解依据.trim() && a.化解条件)) d.状态 = a.状态;
      }
    }
  const accepted = {},
    opening = !old;
  let pos = 0,
    neg = 0,
    gold = 0,
    color = 0;
  const all = entries(s.气运).sort(
    ([k, a], [l, b]) =>
      Number(bad(b)) - Number(bad(a)) ||
      Number(!!prev[l]) - Number(!!prev[k]) ||
      Number(prev[l]?.品阶 === '彩') - Number(prev[k]?.品阶 === '彩'),
  );
  for (const [k, x] of all) {
    let a = x;
    if (bad(a)) {
      if (!a.化解条件.trim() || (a.品阶 === '绝' && (!a.期限 || !a.触发条件)) || (opening && neg >= 3)) {
        s.结算.警告.push(k + ' 死劫条件不足或超过开局额度');
        continue;
      }
      neg++;
      if (!prev[k] && !ctx.rewrite && a.状态 === '化解') a.状态 = '生效';
      if (a.品阶 === '绝' && a.状态 !== '化解' && day(a.期限) <= day(s.时空.日期)) a.状态 = '爆发';
    } else {
      if (
        pos >= (opening ? 3 + Math.min(neg, 3) : 9) ||
        (a.品阶 === '彩' && color >= (opening ? 1 : 2)) ||
        (opening && a.品阶 === '金' && gold >= 2)
      ) {
        s.结算.警告.push(k + ' 超过气运额度');
        if (!prev[k]) continue;
        a = copy(prev[k]);
      }
      if (a.品阶 === '金') gold++;
      if (a.品阶 === '彩') color++;
      pos++;
    }
    if (!prev[k] && entries(accepted).some(([name, b]) => b.互斥.includes(k) || a.互斥.includes(name))) {
      s.结算.警告.push(k + ' 互斥');
      continue;
    }
    accepted[k] = a;
  }
  s.气运 = accepted;
}

// 描述符同时生成强类型 Zod 树和逐字段预处理。容错发生在叶子级，保留同批其他命令。
const N = (min = 0, max = 100, def = 0, int = false) => ({ type: 'n', min, max, def, int });
const I = (def = 0, max = Number.MAX_SAFE_INTEGER) => N(0, max, def, true);
const E = (s, d) => {
  const vals = Array.isArray(s) ? s : s.split(' ');
  return { type: 'e', vals, def: d ?? vals[0] };
};
const T = (def = '') => ({ type: 't', def }),
  B = (def = false) => ({ type: 'b', def });
const R = (item) => ({ type: 'r', item }),
  L = (item) => ({ type: 'l', item });
const O = (shape) => ({ type: 'o', shape });
const D = { type: 'd' },
  Day = (def = '') => ({ type: 'date', def }),
  Hour = { type: 'clock', def: '' };
const text = T(),
  flag = B(),
  pct = N(),
  full = N(0, 100, 100),
  count = I(),
  tags = L(text),
  dict = R(text);
const scope = E(['全局', ...DB.vector]);
const quality = E('常规 精良 炼金 高阶炼金 传奇炼金 王权级 神话级');
const rate = N(0, 100000000, 1);
const skill = O({ 熟练度: pct, 阶段: text, 参战: B(true), 分支: tags, 来源: text, 说明: text });
const spell = O({
  名称: text,
  能力ID: text,
  序列: I(null, 9999),
  候选序列: L(I()),
  王系: text,
  高危: flag,
  周期: flag,
  危险等级: text,
  开发度: pct,
  精度: pct,
  领域半径: N(0, 1e9),
  进阶: tags,
  开启: flag,
  常备: flag,
  爆发限定: flag,
  方向: E(['言灵威能', ...DB.vector.filter((x) => x !== '言灵威能'), '全局']),
  倍率: rate,
  效果: text,
  代价: text,
});
const weapon = O({
  名称: text,
  类别: text,
  品质: quality,
  常备: B(true),
  装备中: B(true),
  完好: B(true),
  发挥: pct,
  激发: flag,
  倍率: rate,
  破防: tags,
  弹药: text,
  附加效果: text,
  来源: text,
  归属: text,
  位置: text,
});
const contract = O({
  模板: E('自定义 魔鬼生命契约'),
  对象: text,
  总份额: I(4),
  初始已付: count,
  已付: count,
  剩余: count,
  开启: flag,
  开启记录: tags,
  倍率: rate,
  方向: scope,
  终极协同: flag,
  融合程度: pct,
  条款: text,
  代价: text,
  债务: dict,
  跨轮: flag,
});
const statuses = R(
  O({
    性质: E('中性 增益 减益'),
    强度: E('轻微 一般 强烈 极端'),
    同源: text,
    有效: B(true),
    剩余回合: I(null),
    说明: text,
  }),
);
const quantity = O({ 数量: I(1), 单位: text, 类别: text, 品质: quality, 说明: text, 跨轮: flag });
const inv = R(quantity);
const money = O({ 人民币: N(0, 1e14), 美元: N(0, 1e14), 日元: N(0, 1e14), 其他: R(N(0, 1e14)) });
const blood = O({
  觉醒: flag,
  血统纯度: N(0, 100, null),
  临界血限: N(0, 100, 50),
  血限调整: N(-100, 100),
  临时纯度: N(-100, 100),
  稳定开发: pct,
  控制力: pct,
  再生: pct,
  侵蚀度: pct,
  永久侵蚀: pct,
  血清生效: flag,
  血清说明: text,
  源流: R(O({ 血系: text, 同源组: text, 王座: text, 主脉: flag, 觉醒: flag, 浓度: pct, 特性: tags })),
  王座权柄: tags,
});
const relation = O({
  好感: N(-200, 200),
  信任: N(-100, 100),
  情意: N(0, 100, null),
  羁绊: pct,
  关系: tags,
  记忆: tags,
  好感阶段: text,
  羁绊阶段: text,
});
const fighter = {
  姓名: text,
  原作ID: text,
  实例: text,
  形态: E('自动 第一形态 第二形态'),
  成长期: E('自动 前期 后期'),
  人格: text,
  种属: E('人类 混血种 死侍 亚龙种 纯血龙族 特殊生命'),
  世代: E('未知 四代种 三代种 次代种 初代种 双生合体 白王 黑王'),
  血裔: tags,
  评级: E('未知 F E D C B A S 超限'),
  血统: blood,
  黄金瞳失控: flag,
  暴血: E('未开启 一度 二度 三度 四度'),
  掌握暴血: I(0, 4),
  皇血解放: flag,
  龙躯解放: flag,
  龙形: flag,
  双生融合: flag,
  神格面具: flag,
  控制者: text,
  托管龙躯: flag,
  双骨刀: flag,
  王座主场: flag,
  失能: flag,
  原作爆发: flag,
  体能开发: pct,
  实战技艺: pct,
  常备构筑: pct,
  机动训练: pct,
  炼金造诣: pct,
  战术素养: pct,
  言灵: R(spell),
  秘术与体术: R(skill),
  装备: R(weapon),
  契约: R(contract),
  权柄: R(O({ 开启: flag, 倍率: rate, 方向: scope, 条件: text, 代价: text })),
  资源: O({
    体魄: full,
    精神: full,
    龙血活性: N(0, 100, 20),
    稳定活性: N(0, 100, 20),
    言灵负荷: pct,
    伤势: R(O({ 程度: E('轻伤 重伤 永久'), 部位: text, 描述: text, 治疗中: flag })),
  }),
  生效状态: statuses,
  六维调整: R(pct),
  原作构筑基准: N(0, Number.MAX_SAFE_INTEGER),
  原作档案: D,
  战力: D,
  血统判定: D,
};
const actor = O({
  ...fighter,
  在场: flag,
  位置: text,
  共享定位: flag,
  表层姓名: text,
  表层种属: text,
  表层战力: text,
  揭晓: flag,
  知情者: tags,
  现实存在: B(true),
  世界记录: E('沿用 正常 遭抹除 被替代'),
  记录判定: text,
  记得的人: tags,
  生死: E('沿用 在世 死亡 失踪 假死 沉睡'),
  生死判定: text,
  归档: flag,
  最后出场: text,
  关系: relation,
  处境: text,
  宿命事件: tags,
  随身资产: tags,
});
const hero = O({
  ...fighter,
  来历: E('原住民 穿越者'),
  性别: text,
  生日: text,
  身份: text,
  外貌: text,
  性格: text,
  背景: text,
  简介: text,
  原作知识: text,
  别名: tags,
  前世身份: tags,
  生死: E('在世 死亡 失踪 假死 沉睡'),
  学籍: O({
    学院: text,
    学段: text,
    年级: I(0, 100),
    专业: text,
    学号: text,
    入学日期: Day(),
    学分: N(0, 1e6),
    绩点: N(0, 100, null),
    课程: R(O({ 成绩: text, 学分: N(0, 1e4), 状态: text })),
  }),
  权限: dict,
  职位: dict,
});
const effect = O({ 起因: text, 影响卡号: tags, 说明: text, 结果: text, 收束: flag, 人物: tags });
const trait = O({
  品阶: E('白 黄 紫 红 金 彩 厄 绝'),
  类别: E('命格 血统 体质 机缘 心性 宿命'),
  效果: text,
  代价: text,
  来源: text,
  进度: pct,
  互斥: tags,
  化解条件: text,
  化解依据: text,
  已达成: flag,
  状态: E('生效 压制 化解 爆发'),
  触发条件: text,
  劫兆: text,
  期限: Day(),
  剩余日: N(-1e8, 1e8, null, true),
});
const task = O({
  说明: text,
  负责人: text,
  参与者: tags,
  开始: Day(),
  到期: Day(),
  状态: E('筹备 进行中 停工 待结算 完成 失败'),
  进度: pct,
  结果: text,
  预算: N(0, 1e14),
  材料: dict,
});
const org = O({
  类型: text,
  自建: flag,
  职位: text,
  权限: tags,
  身份: E('成员 骨干 领导'),
  人事: R(O({ 职务: text, 权限: tags, 忠诚: pct, 派系: text, 状态: text })),
  据点: R(O({ 地点: text, 设施: tags, 等级: count, 控制者: text })),
  工程: R(task),
  任务: R(task),
  内部局势: dict,
  影响力: pct,
  凝聚力: pct,
  公库: money,
  仓库: inv,
  每日收支: R(N(-1e10, 1e10)),
  上次结算: Day(),
});
const deal = O({
  契约: text,
  对象: text,
  要求: text,
  内容: text,
  代价类型: E('生命 记忆 寿命 能力 感情 控制权 因果 其他'),
  代价: text,
  份额: I(1),
  免费: flag,
  接受: flag,
  接受依据: text,
  已开启: flag,
  履约: E('提议 待履约 完成 部分履约 失败 拒绝'),
  部分应付: I(null),
  隐藏条款: text,
  支付结果: text,
  已结算: flag,
});
const transaction = O({ 来源: text, 去向: text, 币种: text, 物品: text, 数量: N(0, 1e14), 事由: text });
const opponent = O({
  目标: text,
  行动: text,
  维度: scope,
  我方手段: text,
  敌方手段: text,
  伤害口径: E('自动 实战 演习 幻境 循环'),
  队友: tags,
  敌援: tags,
  地形: N(-3, 3, 0, true),
  龙威: N(-3, 3, 0, true),
  情报: N(-2, 2, 0, true),
  战术: N(-3, 3, 0, true),
  元素: text,
  环境: text,
  弱点: text,
  弹药: text,
  用量: I(1),
  真实交锋: B(true),
});
const node = O({
  上级: text,
  别名: tags,
  秘密: flag,
  经度: N(-180, 180, null),
  纬度: N(-90, 90, null),
  X: N(0, 100, null),
  Y: N(0, 100, null),
  说明: text,
});
const root = O({
  版本: text,
  设置: O({ 训练: E('课单 叙事'), 沉浸遮罩: flag, 启用气运: B(true), 同楼修档: B(true) }),
  时空: O({
    日期: Day('2009-05-15'),
    时刻: Hour,
    地点: T('南方小城'),
    当前卷: E(volumes, '1'),
    正典分支: E('共享 旧版线 重启线'),
    世界: E('常规 α β γ'),
    时层: E('现实主线 世界γ线 读档循环 尼伯龙根幻境 历史往事 神话纪元'),
    轮回段: T('常规主线'),
    场景日期: text,
    跳时总结: text,
  }),
  原作指导: O({
    开局卡号: text,
    游标: text,
    已完结: flag,
    手动锁幕: text,
    定位卡号: text,
    跳时: flag,
    跳至: text,
    关键抉择: tags,
    事件: R(E('未发生 已发生 已改写 无法发生')),
    定位: D,
    基准: D,
  }),
  蝴蝶效应: R(effect),
  永久改写: R(effect),
  轮回: O({
    指令: E('无 建立 读档 收束'),
    尝试: count,
    跳过次数: count,
    记忆资格: tags,
    跨轮物资: tags,
    保留线索: tags,
    锚点: text,
    快照: D,
    外界日期: Day(),
    外界时刻: Hour,
    疲劳: pct,
  }),
  主角: hero,
  人物: R(actor),
  人物归档: R(actor),
  训练簿: R(
    O({
      项目: text,
      类别: E('技艺 言灵 体能 血统 炼金 战术 机动'),
      次数: N(0, 1e6, 1),
      效率: N(0, 5, 1),
      依据: text,
    }),
  ),
  休养: O({ 小时: N(0, 1e6), 质量: N(0, 2, 1), 治疗: flag, 透支: flag, 永久损伤: pct }),
  气运: R(trait),
  战斗: O({
    交战中: flag,
    战术: E('常规交锋 全力强攻 游斗蓄势 防守掩护 动用底牌 强行突围'),
    主动: flag,
    对手: tags,
    本合: opponent,
    回合: count,
    蓄势: I(0, 3),
    裁决: D,
  }),
  组织: R(org),
  钱包: money,
  行囊: inv,
  专项资产: O({
    黑卡: R(
      O({
        发行: text,
        持卡人: text,
        额度: N(0, 1e14, null),
        已用: N(0, 1e14),
        币种: text,
        用途: text,
        有效: B(true),
      }),
    ),
    支票: dict,
    权限配额: R(count),
  }),
  调拨: R(transaction),
  交易: R(deal),
  叙事核心: O({ 名称: text, 数据: D }),
  金手指: O({ 名称: text, 数据: D }),
  扩展: R(D),
  扩展提示: D,
  终端: O({ 状态: text, 身份: text, 会话锚点: text, 论坛锚点: text, 未读: count, 权限: tags }),
  天机: O({ 当前节点: text, 父节点: text, 分支: tags, 推演锚点: text }),
  地图: O({
    当前位置: D,
    定位提示: text,
    上级提示: text,
    当前行程: O({
      状态: E('停留 在途 抵达 中止'),
      起点: text,
      目的地: text,
      交通工具: text,
      载具内: text,
      路线: tags,
      进度: N(0, 100, null),
      预计分钟: count,
      已行分钟: count,
    }),
    特殊空间: O({ 名称: text, 入口: text, 出口: text, 内部位置: text }),
    已知地点: dict,
    探索足迹: R(O({ 首次: Day(), 最近: Day(), 次数: count, 回忆: text })),
    人物行踪: R(O({ 地点: text, 日期: Day(), 来源: text })),
    标记: R(O({ 图层: text, 地点: text, 说明: text, 可见: B(true) })),
    地点状态: dict,
    环境变化: text,
    自定义地点: R(node),
  }),
  结算: O({ 楼层: text, 账本: dict, 记录: tags, 警告: tags }),
});
function zTree(q) {
  switch (q.type) {
    case 'o':
      return z.object(Object.fromEntries(entries(q.shape).map(([k, d]) => [k, zTree(d)])));
    case 'l':
      return z.array(zTree(q.item));
    case 'r':
      return z.record(z.string(), zTree(q.item));
    case 'b':
      return z.boolean();
    case 'e':
      return z.enum(q.vals);
    case 'n': {
      let n = z.number().min(q.min).max(q.max);
      if (q.int) n = n.int();
      return q.def === null ? n.nullable() : n;
    }
    case 'd':
      return z.unknown();
    default:
      return z.string();
  }
}
function readField(q, x, prev, path, warn) {
  const bad = () => {
    if (x !== undefined) warn(path + ' 值无效，已回退');
    if (prev !== undefined) return readField(q, prev, undefined, path, () => {});
    if (q.type === 'l') return [];
    if (q.type === 'r' || q.type === 'd') return {};
    if (q.type === 'o') return readField(q, {}, undefined, path, warn);
    return q.def;
  };
  if (x === undefined) return bad();
  if (q.type === 'd') return obj(x) ? copy(x) : bad();
  if (q.type === 'o' || q.type === 'r') {
    if (typeof x === 'string' && x.trim().startsWith('{'))
      try {
        x = JSON.parse(x);
      } catch {}
    if (!obj(x)) return bad();
    if (q.type === 'r') {
      const out = {};
      for (const [rawK, v] of Object.entries(x)) {
        if (typeof rawK !== 'string' || rawK.startsWith('$')) continue;
        const k = stripZw(rawK).trim();
        if (!safeKey(k)) continue;
        const prevVal = own(prev, k) ? prev[k] : own(prev, rawK) ? prev[rawK] : undefined;
        let itemVal = v;
        if (q.item.type === 'o' && !obj(v) && prevVal === undefined) {
          if (q.item === quantity && numberValue(v) != null) itemVal = { 数量: v };
          else if (q.item === skill && numberValue(v) != null) itemVal = { 熟练度: v };
          else {
            warn(path + '/' + k + ' 条目无效');
            continue;
          }
        }
        if (own(out, k) && obj(out[k]) && obj(itemVal)) itemVal = { ...out[k], ...itemVal };
        out[k] = readField(q.item, itemVal, prevVal, path + '/' + k, warn);
      }
      return out;
    }
    const input = { ...x };
    for (const [k, v] of entries(x)) {
      if (k.startsWith('$')) continue;
      if (!own(q.shape, k)) {
        const canonical = fieldNames[clean(k)];
        if (own(q.shape, canonical)) input[canonical] = v;
        else warn(path + '/' + k + ' 非登记字段');
      }
    }
    const result = Object.fromEntries(
      entries(q.shape).map(([k, d]) => [k, readField(d, input[k], prev?.[k], path + '/' + k, warn)]),
    );
    if (q === spell) fillSpell(result, path.slice(path.lastIndexOf('/') + 1), input);
    if (q === trait && Array.isArray(result.互斥))
      result.互斥 = unique(result.互斥.map((t) => stripZw(t).trim()).filter(Boolean));
    return result;
  }
  if (q.type === 'l') {
    if (typeof x === 'string' && q.item.type === 't') x = split(x);
    return Array.isArray(x)
      ? x.map((v, i) => readField(q.item, v, prev?.[i], path + '/' + i, warn)).filter((v) => v !== '')
      : bad();
  }
  if (q.type === 'n') {
    if (x === null && q.def === null) return null;
    const n = numberValue(x);
    if (n == null) return bad();
    if (n < q.min || n > q.max) warn(path + ' 已限幅');
    return clamp(q.int ? Math.trunc(n) : n, q.min, q.max);
  }
  if (q.type === 'b') return boolValue(x) ?? bad();
  if (q.type === 'e') return enumValue(q.vals, x) ?? bad();
  if (q.type === 'date') return x === '' && !q.def ? '' : (iso(x) ?? bad());
  if (q.type === 'clock') return clock(x) ?? bad();
  return ['string', 'number'].includes(typeof x) ? String(x) : bad();
}
function mergeRawActorInput(base, inc) {
  if (!obj(base)) return { ...inc };
  if (!obj(inc)) return { ...base };
  const incOnStage = Boolean(inc.在场) && !Boolean(base.在场);
  const out = { ...base, ...inc };
  if (base.在场 || inc.在场) out.在场 = true;
  if (base.揭晓 || inc.揭晓) out.揭晓 = true;
  for (const f of ['处境', '位置', '表层姓名', '表层种属', '表层战力', '最后出场', '人格']) {
    const bv = typeof base[f] === 'string' ? base[f].trim() : '';
    const iv = typeof inc[f] === 'string' ? inc[f].trim() : '';
    if (bv && (!iv || (!incOnStage && (f === '处境' || f === '位置')))) out[f] = base[f];
    else if (iv) out[f] = inc[f];
  }
  for (const arrKey of ['血裔', '知情者', '记得的人', '宿命事件', '随身资产']) {
    if (Array.isArray(base[arrKey]) || Array.isArray(inc[arrKey])) {
      out[arrKey] = unique([...(Array.isArray(base[arrKey]) ? base[arrKey] : []), ...(Array.isArray(inc[arrKey]) ? inc[arrKey] : [])]);
    }
  }
  for (const dictKey of ['言灵', '秘术与体术', '装备', '契约', '权柄', '生效状态']) {
    if (obj(base[dictKey]) || obj(inc[dictKey])) {
      out[dictKey] = { ...(obj(base[dictKey]) ? base[dictKey] : {}), ...(obj(inc[dictKey]) ? inc[dictKey] : {}) };
    }
  }
  if (obj(base.关系) || obj(inc.关系)) {
    const br = obj(base.关系) ? base.关系 : {};
    const ir = obj(inc.关系) ? inc.关系 : {};
    const mr = { ...br, ...ir };
    for (const nk of ['好感', '信任']) {
      const bn = numberValue(br[nk]);
      const inum = numberValue(ir[nk]);
      if (bn != null && inum != null) mr[nk] = bn !== 0 && inum === 0 ? bn : Math.abs(bn) > Math.abs(inum) ? bn : inum;
      else if (bn != null) mr[nk] = bn;
    }
    if (numberValue(br.羁绊) != null || numberValue(ir.羁绊) != null) {
      mr.羁绊 = Math.max(numberValue(br.羁绊) || 0, numberValue(ir.羁绊) || 0);
    }
    if (br.情意 != null && ir.情意 == null) mr.情意 = br.情意;
    else if (numberValue(br.情意) != null && numberValue(ir.情意) != null) {
      mr.情意 = Math.max(numberValue(br.情意), numberValue(ir.情意));
    }
    if (Array.isArray(br.关系) || Array.isArray(ir.关系)) {
      mr.关系 = unique([...(Array.isArray(br.关系) ? br.关系 : []), ...(Array.isArray(ir.关系) ? ir.关系 : [])]);
    }
    if (Array.isArray(br.记忆) || Array.isArray(ir.记忆)) {
      mr.记忆 = unique([...(Array.isArray(br.记忆) ? br.记忆 : []), ...(Array.isArray(ir.记忆) ? ir.记忆 : [])]);
    }
    out.关系 = mr;
  }
  return out;
}
let parseContext = null;
const schemaTree = zTree(root);
function prepare(input) {
  const warnings = new Set();
  const prev = parseContext?.prev;
  // 兼容斗罗式扁平路径（/叙事核心/<字段>、/叙事核心/核心）与龙族嵌套路径（/叙事核心/数据/<字段>）自动归一，零补丁丢失
  if (obj(input)) {
    let patchedSlots = null;
    for (const [slotKey, idAlias] of [['叙事核心', '核心'], ['金手指', '类型']]) {
      if (!obj(input[slotKey])) continue;
      const rawSlot = input[slotKey];
      const nameVal =
        typeof rawSlot.名称 === 'string' && rawSlot.名称 !== ''
          ? rawSlot.名称
          : typeof rawSlot[idAlias] === 'string' && rawSlot[idAlias] !== ''
            ? rawSlot[idAlias]
            : rawSlot.名称 === '' || rawSlot[idAlias] === ''
              ? ''
              : (prev?.[slotKey]?.名称 || '');
      const extra = {};
      for (const [ek, ev] of entries(rawSlot)) {
        if (ek !== '名称' && ek !== idAlias && ek !== '启用' && ek !== '数据') extra[ek] = ev;
      }
      if (Object.keys(extra).length || own(rawSlot, idAlias) || own(rawSlot, '启用')) {
        const mergedData = Object.keys(extra).length
          ? {
              ...(obj(prev?.[slotKey]?.数据) ? copy(prev[slotKey].数据) : {}),
              ...extra,
              ...(obj(rawSlot.数据) ? rawSlot.数据 : {}),
            }
          : (rawSlot.数据 !== undefined ? rawSlot.数据 : prev?.[slotKey]?.数据);
        patchedSlots = patchedSlots || { ...input };
        patchedSlots[slotKey] = {
          名称: nameVal,
          ...(mergedData !== undefined ? { 数据: mergedData } : {}),
        };
      }
    }
    if (patchedSlots) input = patchedSlots;
  }
  // 归档人物可以只写本轮差异重新入场。主键、别名、姓名字段与前一条补丁都共享同一份旧档。
  if (obj(input?.人物)) {
    const people = {};
    for (const [rawK, raw] of entries(input.人物)) {
      if (rawK.startsWith('$')) continue;
      const k = stripZw(rawK).trim();
      const rawNameField = obj(raw) && typeof raw.姓名 === 'string' ? stripZw(raw.姓名).trim() : '';
      const byKey = resolveName((obj(raw) && typeof raw.原作ID === 'string' && raw.原作ID) || k);
      const byName = !own(DB.cast, byKey) && rawNameField ? resolveName(rawNameField) : '';
      const id = raw?.实例 ? k : own(DB.cast, byKey) ? byKey : own(DB.cast, byName) ? byName : byKey;
      if (!safeKey(id)) continue;
      const saved =
        prev?.人物?.[id] ||
        prev?.人物归档?.[id] ||
        prev?.人物?.[k] ||
        prev?.人物归档?.[k] ||
        prev?.人物?.[rawK] ||
        prev?.人物归档?.[rawK];
      if (!obj(raw)) {
        people[id] = raw;
        continue;
      }
      people[id] = own(people, id) ? mergeRawActorInput(people[id], raw) : { ...raw };
      if (k !== id && !people[id].表层姓名) people[id].表层姓名 = rawNameField && rawNameField !== id ? rawNameField : k;
      if (saved && (prev.人物归档?.[id] || prev.人物归档?.[k]) && raw.在场) {
        people[id] = readField(actor, { ...people[id], 归档: false }, saved, '/人物/' + id, (w) => warnings.add(w));
      }
    }
    input = { ...input, 人物: people };
  }
  const value = readField(root, input, prev, '', (s) => warnings.add(s));
  value.结算.警告 = unique([...(parseContext?.warnings || []), ...warnings]);
  if (parseContext?.warnings) for (const w of warnings) parseContext.warnings.add(w);
  return value;
}
const Schema = z.preprocess(prepare, schemaTree).transform((s) => {
  const next = finishRoot(s, parseContext);
  if (parseContext?.batch) parseContext.prev = copy(next);
  return next;
});
function normalize(input, prev, extra = {}) {
  const old = parseContext;
  parseContext = { prev, ...extra };
  try {
    return Schema.parse(input);
  } finally {
    parseContext = old;
  }
}

const heroNames = (s) => unique([s.主角.姓名, s.主角.原作ID, ...s.主角.别名, ...s.主角.前世身份].map(resolveName));
function excluded(s, name) {
  return heroNames(s).includes(resolveName(name));
}
const stageAt = (score, max, text) => text[max.findIndex((n) => score <= n)];
function isUnhydratedLegacyActor(h) {
  return (
    h.血统.血统纯度 === null &&
    !h.血统.觉醒 &&
    h.血统.稳定开发 === 0 &&
    h.体能开发 === 0 &&
    h.实战技艺 === 0 &&
    h.常备构筑 === 0 &&
    h.机动训练 === 0 &&
    h.炼金造诣 === 0 &&
    h.战术素养 === 0 &&
    Object.keys(h.言灵).length === 0 &&
    Object.keys(h.秘术与体术).length === 0 &&
    Object.keys(h.装备).length === 0
  );
}
function hydrateActor(s, h, id, isHero = false) {
  const p = profile(s, id, h);
  if (id === '楚子航' && h.关系 && s.原作指导.基准.楚子航记录 === '遭抹除' && h.世界记录 === '沿用') {
    h.记得的人 = unique([...h.记得的人, ...s.原作指导.基准.记得楚子航]);
  }
  h.原作档案 = p || {};
  const legacyBlank = !isHero && p && h.原作构筑基准 > 0 && isUnhydratedLegacyActor(h);
  if (p && (!h.原作构筑基准 || legacyBlank)) {
    if (legacyBlank) h.种属 = '人类';
    restoreDefaults(h, p, { isHero });
    h.原作构筑基准 = buildPower(h).raw;
  }
  const b = h.血统;
  let primary = false;
  for (const src of Object.values(b.源流))
    if (src.主脉) {
      src.主脉 = !primary;
      primary = true;
    }
  b.侵蚀度 = Math.max(b.永久侵蚀, b.侵蚀度);
  h.血统判定 = bloodStatus(h);
  h.战力 = combatPower(h, p, h.原作构筑基准);
  for (const c of Object.values(h.契约)) {
    c.已付 = Math.min(c.总份额, Math.max(c.已付, c.初始已付));
    c.剩余 = c.总份额 - c.已付;
  }
  if (!h.关系) return;
  const r = h.关系;
  r.好感阶段 = stageAt(
    r.好感,
    [-151, -101, -51, -21, 20, 50, 100, 150, 200],
    ['不共戴天', '仇视', '敌意', '戒备', '平淡', '友善', '欣赏', '亲近', '至亲至重'],
  );
  r.羁绊阶段 = stageAt(
    r.羁绊,
    [0, 19, 39, 59, 79, 99, 100],
    ['未结', '相识', '相知', '相依', '深交', '生死相托', '不可分割'],
  );
  h.生死判定 = h.生死 === '沿用' ? (own(s.原作指导.基准.死亡, id) ? '死亡' : '在世') : h.生死;
  h.记录判定 = h.世界记录 === '沿用' ? (id === '楚子航' ? s.原作指导.基准.楚子航记录 : '正常') : h.世界记录;
}
function mergeActorInto(dst, src) {
  if (!dst || !src || dst === src) return dst;
  const srcOnStage = !!src.在场 && !dst.在场;
  if (src.在场) dst.在场 = true;
  if (src.揭晓) dst.揭晓 = true;
  for (const f of ['处境', '位置', '表层姓名', '表层种属', '表层战力', '最后出场', '人格']) {
    if ((!dst[f] || (srcOnStage && (f === '处境' || f === '位置'))) && src[f]) dst[f] = src[f];
  }
  if (dst.种属 === '人类' && src.种属 && src.种属 !== '人类') dst.种属 = src.种属;
  if (dst.评级 === '未知' && src.评级 && src.评级 !== '未知') dst.评级 = src.评级;
  if (dst.生死 === '沿用' && src.生死 && src.生死 !== '沿用') dst.生死 = src.生死;
  if (dst.世界记录 === '沿用' && src.世界记录 && src.世界记录 !== '沿用') dst.世界记录 = src.世界记录;
  for (const arrKey of ['血裔', '知情者', '记得的人', '宿命事件', '随身资产']) {
    if (Array.isArray(src[arrKey]) && src[arrKey].length) {
      dst[arrKey] = unique([...(dst[arrKey] || []), ...src[arrKey]]);
    }
  }
  for (const dictKey of ['言灵', '秘术与体术', '装备', '契约', '权柄', '生效状态']) {
    for (const [k, v] of entries(src[dictKey])) dst[dictKey][k] ??= v;
  }
  if (dst.关系 && src.关系) {
    for (const numKey of ['好感', '信任']) {
      if (dst.关系[numKey] === 0 && src.关系[numKey] !== 0) dst.关系[numKey] = src.关系[numKey];
      else if (Math.abs(src.关系[numKey]) > Math.abs(dst.关系[numKey])) dst.关系[numKey] = src.关系[numKey];
    }
    dst.关系.羁绊 = Math.max(dst.关系.羁绊 || 0, src.关系.羁绊 || 0);
    if (dst.关系.情意 == null && src.关系.情意 != null) dst.关系.情意 = src.关系.情意;
    else if (dst.关系.情意 != null && src.关系.情意 != null) dst.关系.情意 = Math.max(dst.关系.情意, src.关系.情意);
    dst.关系.关系 = unique([...(dst.关系.关系 || []), ...(src.关系.关系 || [])]);
    dst.关系.记忆 = unique([...(dst.关系.记忆 || []), ...(src.关系.记忆 || [])]);
  }
  return dst;
}
function mergeIdentities(s) {
  const defaultSurfaceMap = {
    诺顿: '老唐',
    赫尔佐格: s.时空.当前卷 === '0' ? '邦达列夫' : '橘政宗',
    '芬格尔·冯·弗林斯': '芬格尔',
    源稚女: '风间琉璃',
  };
  for (const pool of [s.人物, s.人物归档]) {
    for (const [name, h] of entries(pool)) {
      const byKey = resolveName(h.原作ID || name);
      const byName = !own(DB.cast, byKey) && h.姓名 ? resolveName(h.姓名) : '';
      const id = own(DB.cast, byKey) ? byKey : own(DB.cast, byName) ? byName : byName || byKey;
      if (excluded(s, id) || excluded(s, h.姓名) || excluded(s, name)) {
        delete pool[name];
        continue;
      }
      const key = h.实例 ? name : id;
      if (!safeKey(key)) continue;
      if (key !== name) {
        if (!h.表层姓名) h.表层姓名 = h.姓名 && h.姓名 !== key ? h.姓名 : name;
        if (!own(pool, key)) {
          pool[key] = h;
        } else {
          mergeActorInto(pool[key], h);
          s.结算.警告.push(name + ' 与 ' + key + ' 同一身份，已合并至主档');
        }
        delete pool[name];
      }
      const target = pool[key];
      if (!target) continue;
      if (own(DB.cast, id)) {
        target.原作ID = id;
        if (!target.姓名 || target.姓名 !== id) {
          if (target.姓名 && target.姓名 !== id && !target.表层姓名) target.表层姓名 = target.姓名;
          target.姓名 = id;
        }
      } else if (!target.姓名) {
        target.姓名 = id;
      }
      if (!target.表层姓名 && own(DB.cast, id)) target.表层姓名 = defaultSurfaceMap[id] || id;
      if (target.实例 && id === '王将') target.原作ID = '';
    }
  }
  for (const [k, arch] of entries(s.人物归档)) {
    if (own(s.人物, k)) {
      mergeActorInto(s.人物[k], arch);
      delete s.人物归档[k];
    }
  }
}
function finishRoot(s, ctx = {}) {
  s.版本 = '1.0.0';
  const g = s.原作指导;
  if (!own(byId, g.游标) && g.已完结) g.游标 = '';
  if (!own(byId, g.游标) && !g.已完结) initGuide(s, g.开局卡号, Boolean(ctx?.keepDate));
  g.定位 = currentGuide(s);
  g.基准 = historyOf(s);
  mergeIdentities(s);
  hydrateActor(s, s.主角, s.主角.原作ID, true);
  for (const pool of [s.人物, s.人物归档])
    for (const [name, a] of entries(pool)) hydrateActor(s, a, resolveName(a.原作ID || name), false);
  for (const a of Object.values(s.气运)) {
    const n = day(a.期限) - day(s.时空.日期);
    a.剩余日 = Number.isFinite(n) ? Math.max(0, n) : null;
  }
  s.地图.当前位置 = locationOf(s);
  extensions(s, ctx?.rewrite ? null : ctx?.prev);
  s.扩展提示 = extensions(s, null, 'project');
  s.结算.警告 = unique(s.结算.警告);
  return s;
}
function extractCanonSpells(p) {
  const rawAb = String(p.能力 || '').trim();
  if (/^(?:无言灵|无公开言灵|未觉醒言灵)/u.test(rawAb)) return [];
  const text = [p.能力, p.种属].filter(Boolean).join('；');
  if (!text) return [];
  const found = [];
  const denyPrefix = /(?:克制|抗衡|抵御|免疫|区别于|区别|并非|不同于|不惧|破除|承受|压制|对抗|硬抗|无视|疑似对标)$/u;
  const re = /言灵[·・:：]([一-龥]{1,6})/gu;
  let m;
  while ((m = re.exec(text)) !== null) {
    const pre = text.slice(Math.max(0, m.index - 6), m.index);
    if (denyPrefix.test(pre)) continue;
    let cand = m[1];
    if (!own(spellBook, cand)) {
      const hit = Object.keys(spellBook)
        .sort((a, b) => b.length - a.length)
        .find((k) => cand.startsWith(k));
      if (hit) cand = hit;
    }
    if (own(spellBook, cand) && !found.includes(cand)) found.push(cand);
    if (found.length >= 4) break;
  }
  return found;
}
function restoreDefaults(h, p, opts = {}) {
  if (!p) return;
  const isHero = !!opts.isHero;
  const rawSp = String(p.种属 || '').trim();
  const baseSp = rawSp.split('→')[0].trim();
  const headSp = baseSp.replace(/（[^）]*）|\([^)]*\)/g, ' ').trim();
  if (h.种属 === '人类') {
    if (/纯血人类|普通人类|^人类$|^凡人/u.test(headSp)) h.种属 = '人类';
    else if (/人工智能|双生契约体|电子人格|AI主脑/u.test(headSp)) h.种属 = '特殊生命';
    else if (
      /^(?:死侍|尸守|人形死侍|龙形死侍|高危死侍|蛇形死侍)/u.test(headSp) ||
      (/死侍|尸守/u.test(headSp) && !/混血种|纯血龙|未沦为|退化风险/u.test(headSp))
    )
      h.种属 = '死侍';
    else if (/亚龙/u.test(headSp)) h.种属 = '亚龙种';
    else if (
      /纯血龙|初代种|次代种|三代种|四代种|龙族始祖|远古双王|^龙族/u.test(headSp) &&
      !/寄生混血种|混血种血裔/u.test(headSp)
    )
      h.种属 = '纯血龙族';
    else if (/混血种|皇血|血裔|混血/u.test(baseSp)) h.种属 = '混血种';
  }
  if (h.世代 === '未知' && h.种属 === '纯血龙族') {
    if (/黑王|众龙之王|龙族始祖/u.test(baseSp)) h.世代 = '黑王';
    else if (/远古双王|白王/u.test(headSp)) h.世代 = '白王';
    else if (/双生合体/u.test(baseSp)) h.世代 = '双生合体';
    else h.世代 = baseSp.match(/初代种|次代种|三代种|四代种/)?.[0] || '未知';
  }
  if (h.评级 === '未知' && h.种属 !== '人类') {
    if (/超A级/u.test(baseSp)) h.评级 = 'A';
    else h.评级 = baseSp.match(/(超限|[SABCDEF])级/)?.[1] || '未知';
  }
  const b = h.血统,
    r = h.资源,
    v = Array.isArray(p.向量) && p.向量.length === 6 ? p.向量 : [10, 0, 10, 10, 10, 10];
  if (b.血统纯度 === null && !b.觉醒 && b.稳定开发 === 0) {
    if (h.种属 === '人类') {
      b.觉醒 = false;
      b.血统纯度 = 0;
      b.稳定开发 = 0;
      b.控制力 = 0;
      b.再生 = 0;
      if (r.龙血活性 === 20 && r.稳定活性 === 20) {
        r.龙血活性 = 0;
        r.稳定活性 = 0;
      }
    } else if (h.种属 === '特殊生命') {
      if (/人工智能|电子人格|AI/u.test(headSp)) {
        b.觉醒 = false;
        b.血统纯度 = 0;
        b.稳定开发 = 0;
        b.控制力 = 95;
        b.再生 = 0;
        if (r.龙血活性 === 20 && r.稳定活性 === 20) {
          r.龙血活性 = 0;
          r.稳定活性 = 0;
        }
      } else {
        b.觉醒 = true;
        b.血统纯度 = 100;
        b.临界血限 = 100;
        b.稳定开发 = 100;
        b.控制力 = 100;
        b.再生 = 100;
        if (r.龙血活性 === 20 && r.稳定活性 === 20) {
          r.龙血活性 = 80;
          r.稳定活性 = 80;
        }
      }
    } else if (h.种属 === '纯血龙族') {
      const genScale =
        { 黑王: 100, 白王: 98, 双生合体: 96, 初代种: 94, 次代种: 86, 三代种: 78, 四代种: 70 }[h.世代] ?? 80;
      b.觉醒 = true;
      b.血统纯度 = 100;
      b.临界血限 = 100;
      b.稳定开发 = genScale;
      b.控制力 = clamp(genScale, 60, 100);
      b.再生 = clamp(v[3] || genScale, 50, 100);
      if (r.龙血活性 === 20 && r.稳定活性 === 20) {
        const act = clamp(Math.round(genScale * 0.75), 40, 85);
        r.龙血活性 = act;
        r.稳定活性 = act;
      }
    } else if (h.种属 === '死侍') {
      if (/龙形/u.test(baseSp)) h.龙形 = true;
      b.觉醒 = true;
      b.血统纯度 = h.龙形 ? 88 : 72;
      b.临界血限 = 50;
      b.稳定开发 = clamp(20 + (p.常态 || 6) * 4, 25, 85);
      b.控制力 = 10;
      b.再生 = clamp(v[3] || 65, 35, 95);
      b.侵蚀度 = Math.max(b.侵蚀度, 85);
      if (r.龙血活性 === 20 && r.稳定活性 === 20) {
        r.龙血活性 = 85;
        r.稳定活性 = 85;
      }
    } else {
      const awakened = !/未觉醒|潜伏未觉醒/u.test(baseSp);
      const gradePurity = { 超限: 68, S: 48, A: 42, B: 32, C: 24, D: 18, E: 12, F: 8 }[h.评级];
      let purity = gradePurity ?? clamp(12 + Math.round((p.常态 || 4) * 2.4), 10, 48);
      let limit = 50;
      if (/极高纯度皇|鬼（高危皇|神女|八岐/u.test(baseSp)) {
        purity = 76;
        limit = 60;
      } else if (/皇血|超级混血种|皇/u.test(baseSp)) {
        purity = 58;
        limit = 65;
      }
      b.觉醒 = awakened;
      b.血统纯度 = purity;
      b.临界血限 = limit;
      b.稳定开发 = awakened ? clamp(15 + Math.round((p.常态 || 4) * 4.2), 15, 95) : 0;
      b.控制力 = clamp(Math.max(v[4] || 40, 25 + Math.round((p.常态 || 4) * 3)), 20, 96);
      b.再生 = clamp(v[3] || 20 + Math.round((p.常态 || 4) * 3), 15, 96);
      if (r.龙血活性 === 20 && r.稳定活性 === 20) {
        const act = awakened ? clamp(18 + Math.round((p.常态 || 4) * 2.2), 20, 65) : 8;
        r.龙血活性 = act;
        r.稳定活性 = act;
      }
    }
  }
  if (h.掌握暴血 === 0 && h.种属 === '混血种') {
    const bloodTxt = [p.种属, p.能力, p.条件].filter(Boolean).join('；');
    if (!/尚未接触暴血|(?:不会|未掌握|不懂|未习)暴血/u.test(bloodTxt)) {
      if (/四度(?:暴血|神格|临界)|逼近四度/u.test(bloodTxt)) h.掌握暴血 = 4;
      else if (/三度暴血|高阶暴血|深度暴血|多次叠加暴血/u.test(bloodTxt)) h.掌握暴血 = 3;
      else if (/二度暴血/u.test(bloodTxt)) h.掌握暴血 = 2;
      else if (/一度暴血|暴血秘术|禁术「暴血」|禁忌「暴血」|狮心会暴血/u.test(bloodTxt)) h.掌握暴血 = 1;
    }
  }
  if (
    h.体能开发 === 0 &&
    h.实战技艺 === 0 &&
    h.常备构筑 === 0 &&
    h.机动训练 === 0 &&
    h.炼金造诣 === 0 &&
    h.战术素养 === 0
  ) {
    const scale = h.种属 === '人类' ? 0.55 : 1;
    h.体能开发 = clamp(Math.round(((v[0] + v[3]) / 2) * scale), 0, 98);
    h.实战技艺 = clamp(Math.round(v[0] * scale), 0, 98);
    h.常备构筑 = clamp(Math.round(Math.max(v[0], v[1]) * 0.85 * scale), 0, 96);
    h.机动训练 = clamp(Math.round(v[2] * scale), 0, 98);
    h.炼金造诣 = clamp(Math.round(v[4] * scale), 0, 98);
    h.战术素养 = clamp(Math.round(v[5] * scale), 0, 98);
  }
  if (!isHero && h.种属 !== '人类' && Object.keys(h.言灵).length === 0) {
    const spells = extractCanonSpells(p);
    for (const spName of spells) {
      if (spName === '精神侧写') {
        h.秘术与体术['精神侧写'] ??= readField(
          skill,
          { 熟练度: clamp(v[4] || 75, 40, 98), 阶段: '原著天赋', 参战: true },
          null,
          '',
          () => {},
        );
      } else {
        const dev = clamp(Math.max(v[1] || 60, 45 + Math.round((p.常态 || 4) * 2.5)), 40, 98);
        h.言灵[spName] = readField(
          spell,
          { 名称: spName, 开发度: dev, 精度: dev, 常备: true, 开启: false, 爆发限定: false, 倍率: 1 },
          null,
          spName,
          () => {},
        );
      }
    }
  }
}
function createGame(input = {}) {
  const customDateRaw = input?.时空?.日期 ?? input?.时空?.外界日期 ?? input?.时空?.当前日期 ?? input?.时空?.公历日期;
  const customDateIso = typeof customDateRaw === 'string' && customDateRaw.trim() ? iso(customDateRaw.trim()) : undefined;
  const hasCustomDate = Boolean(customDateIso);
  const s = normalize(input, undefined, { keepDate: hasCustomDate });
  const g = s.原作指导,
    t = s.时空;
  if (customDateIso) t.日期 = customDateIso;
  const v = t.当前卷;
  g.游标 = '';
  g.已完结 = false;
  if (!hasCustomDate && !g.开局卡号) {
    const e = volumeEvents[v].find((e) => e.轮回段 === '常规主线') || volumeEvents[v][0];
    t.日期 = e.日期;
    t.时层 = e.时层;
    t.轮回段 = e.轮回段;
  }
  initGuide(s, g.开局卡号, hasCustomDate);
  if (!input?.时空?.地点 && !input?.时空?.位置 && !input?.时空?.所在地) {
    const spots = byId[g.游标]?.场景 || [];
    if (spots.length === 1) t.地点 = spots[0];
    else if (t.当前卷 !== '1') t.地点 = '未知';
  }
  const h = s.主角,
    id = resolveName(h.原作ID);
  if (id) {
    h.原作ID = id;
    if (!h.姓名) h.姓名 = id;
    if (!input?.主角?.种属) restoreDefaults(h, profile(s, id, h), { isHero: true });
    const override = { ...input?.主角 };
    if (input?.行囊 !== undefined) override.行囊 = input.行囊;
    openingKit(s, id, override);
    h.原作构筑基准 = profile(s, id, h) ? buildPower(h).raw : 0;
    if (id === '路明非' && !own(h.契约, '魔鬼')) {
      const c = historyOf(s).路明非契约;
      h.契约.魔鬼 = readField(
        contract,
        { 模板: '魔鬼生命契约', 对象: '路鸣泽', 初始已付: c.实付份额, 已付: c.实付份额, 跨轮: true },
        null,
        '',
        () => {},
      );
      if (c.第四次 !== '未签')
        s.交易.第四次 = readField(
          deal,
          {
            契约: '魔鬼',
            接受: true,
            接受依据: '原作开局',
            已开启: true,
            履约: c.第四次 === '待履约' ? '待履约' : '失败',
            已结算: c.第四次 !== '待履约',
            支付结果: c.第四次 === '待履约' ? '' : '免收',
          },
          null,
          '',
          () => {},
        );
    }
  }
  for (const [name, a] of entries(s.人物)) {
    const p = profile(s, name, a);
    if (!input?.人物?.[name]?.种属) restoreDefaults(a, p, { isHero: false });
    a.原作构筑基准 = p ? buildPower(a).raw : 0;
  }
  guardLuck(s, null, {});
  visit(s, null);
  cleanInventory(s);
  return finishRoot(s);
}
function train(s) {
  const h = s.主角;
  if (s.设置.训练 === '课单')
    for (const [k, a] of entries(s.训练簿)) {
      const name = a.项目 || k;
      if (!safeKey(name)) continue;
      let dst = h,
        field = { 体能: '体能开发', 战术: '战术素养', 机动: '机动训练', 炼金: '炼金造诣' }[a.类别];
      if (a.类别 === '技艺') {
        dst = h.秘术与体术[name] ??= readField(skill, {}, null, '', () => {});
        field = '熟练度';
      } else if (a.类别 === '血统') {
        dst = h.血统;
        field = '稳定开发';
      } else if (a.类别 === '言灵') {
        dst = h.言灵[name];
        field = '开发度';
      }
      if (!dst) {
        s.结算.警告.push('尚未掌握 ' + name);
        continue;
      }
      const start = dst[field];
      let x = start,
        n = a.次数;
      // 通过区间步进批量结算，不随跳时长度线性循环。
      for (const [limit, gain] of [
        [30, 3],
        [60, 2],
        [90, 1],
        [100, 0.5],
      ]) {
        if (x >= limit || n <= 0 || !a.效率) continue;
        const used = Math.min(n, Math.ceil((limit - x) / (gain * a.效率)));
        x = clamp(x + used * gain * a.效率);
        n -= used;
      }
      dst[field] = round(x);
      s.结算.记录.push(name + ' +' + round(x - start));
    }
  s.训练簿 = {};
}
function recover(s, old, ctx) {
  const h = s.主角,
    b = h.血统,
    r = h.资源,
    rest = s.休养;
  const d = depthOf(h),
    last = depthOf(old.主角);
  if (d > last || (d && rest.透支)) {
    const gain = ([0, 0, 1, 3, 8][d] + (rest.透支 ? 1 : 0)) * (1 - b.控制力 / 200) * (b.血清生效 ? 0.5 : 1);
    if (h.种属 === '混血种') {
      b.侵蚀度 = clamp(round(b.侵蚀度 + gain));
      r.龙血活性 = clamp(r.龙血活性 + d * 10);
      r.精神 = clamp(r.精神 - d * 2);
    }
  }
  if (rest.永久损伤) b.永久侵蚀 = clamp(b.永久侵蚀 + rest.永久损伤);
  let hours = rest.小时 * rest.质量;
  if (!hours && s.时空.跳时总结 !== old.时空.跳时总结 && /睡眠|睡觉|休息|熟睡|睡了|静养/.test(s.时空.跳时总结)) {
    const minutes = (x) => (x ? Number(x.slice(0, 2)) * 60 + Number(x.slice(3)) : 0);
    const delta =
      (day(s.时空.日期) - day(old.时空.日期)) * 24 + (minutes(s.时空.时刻) - minutes(old.时空.时刻)) / 60;
    if (Number.isFinite(delta) && delta > 0) hours = Math.min(delta, 8) * rest.质量;
  }
  if (hours > 0) {
    const severe = Object.values(r.伤势).some((a) => a.程度 === '重伤' && !a.治疗中);
    r.体魄 = clamp(r.体魄 + hours * (rest.治疗 ? 3 : severe ? 0 : 1));
    r.精神 = clamp(r.精神 + hours * 6);
    r.龙血活性 += clamp(r.稳定活性 - r.龙血活性, -5 * hours, 5 * hours);
    if (!Object.values(h.言灵).some((a) => a.开启)) r.言灵负荷 = clamp(r.言灵负荷 - hours * 4);
    if (rest.治疗) b.侵蚀度 = clamp(b.侵蚀度 - hours * 0.25, b.永久侵蚀);
  }
  s.休养 = { 小时: 0, 质量: 1, 治疗: false, 透支: false, 永久损伤: 0 };
}
function cleanInventory(s) {
  for (const bag of [s.行囊, ...Object.values(s.组织).map((o) => o.仓库)])
    for (const [name, item] of entries(bag)) if (item.数量 <= 0) delete bag[name];
}
function accounting(s, old) {
  const now = s.时空.日期;
  for (const [name, o] of entries(s.组织)) {
    const last = old.组织[name]?.上次结算 || old.时空.日期;
    const span = day(now) - day(last);
    if (span > 0 && Number.isFinite(span) && s.时空.时层 === '现实主线') {
      for (const [k, n] of entries(o.每日收支))
        if (typeof o.公库[k] === 'number') o.公库[k] = clamp(round(o.公库[k] + n * span), 0, 1e14);
      o.上次结算 = now;
    } else if (!o.上次结算) o.上次结算 = now;
    for (const a of [...Object.values(o.工程), ...Object.values(o.任务)]) {
      if (a.状态 !== '进行中' || !a.到期) continue;
      const duration = day(a.到期) - day(a.开始);
      if (day(now) >= day(a.到期)) {
        a.进度 = 100;
        a.状态 = '待结算';
      } else if (Number.isFinite(duration) && duration > 0)
        a.进度 = clamp((100 * (day(now) - day(a.开始))) / duration);
    }
  }
  const get = (name) => (name === '主角' ? { 公库: s.钱包, 仓库: s.行囊 } : s.组织[name]);
  for (const [k, a] of entries(s.调拨)) {
    const src = get(a.来源),
      dst = get(a.去向),
      n = a.数量;
    let ok = false;
    if (src && dst && src !== dst && a.来源 !== a.去向 && n > 0) {
      if (a.物品 && safeKey(a.物品)) {
        const x = src.仓库[a.物品];
        if (Number.isSafeInteger(n) && x?.数量 >= n) {
          const y = (dst.仓库[a.物品] ??= { ...x, 数量: 0 });
          x.数量 -= n;
          y.数量 += n;
          ok = true;
        }
      } else if (['美元', '日元', '人民币'].includes(a.币种) && src.公库[a.币种] >= n) {
        src.公库[a.币种] = round(src.公库[a.币种] - n);
        dst.公库[a.币种] = round(dst.公库[a.币种] + n);
        ok = true;
      }
    }
    (ok ? s.结算.记录 : s.结算.警告).push(k + (ok ? ' 已调拨' : ' 调拨未完成'));
  }
  s.调拨 = {};
}
function checkpoint(s, old) {
  const l = s.轮回,
    was = old.轮回;
  l.快照 = copy(was.快照);
  l.尝试 = was.尝试;
  const op = l.指令;
  l.指令 = '无';
  if (op === '建立') {
    l.外界日期 = s.时空.日期;
    l.外界时刻 = s.时空.时刻;
    l.尝试 = 1;
    const { 轮回, 结算, ...snap } = s;
    l.快照 = copy(snap);
    l.跳过次数 = 0;
    return false;
  }
  if (op === '收束') {
    l.快照 = {};
    l.跳过次数 = 0;
    return false;
  }
  if (op !== '读档') return false;
  if (!l.快照?.时空) {
    s.结算.警告.push('读档缺少检查点');
    return false;
  }
  const n = Math.max(1, l.跳过次数);
  l.尝试 += n;
  l.跳过次数 = 0;
  l.疲劳 = clamp(l.疲劳 + Math.sqrt(n) * 1.5);
  const restored = normalize(copy(l.快照)),
    h = restored.主角;
  const memories = new Set(l.记忆资格.map(resolveName));
  const keep = memories.has('主角') || memories.has(resolveName(s.主角.姓名));
  if (keep) {
    const factor = 1 / Math.sqrt(Math.max(1, l.尝试 - 1));
    for (const [k, skill] of entries(s.主角.秘术与体术)) {
      const base = h.秘术与体术[k]?.熟练度 || 0;
      const gain = Math.max(0, skill.熟练度 - base);
      if (gain) h.秘术与体术[k] = { ...skill, 熟练度: round(base + gain * factor) };
    }
    h.资源.精神 = clamp(h.资源.精神 - l.疲劳);
    Object.assign(restored.地图.已知地点, s.地图.已知地点);
  } else l.保留线索 = [];
  for (const k of memories) {
    const actor = s.人物[k] || s.人物归档[k];
    const dst = restored.人物[k] || restored.人物归档[k];
    if (actor && dst) dst.关系.记忆 = copy(actor.关系.记忆);
  }
  for (const k of unique([
    ...l.跨轮物资,
    ...entries(s.行囊)
      .filter(([, a]) => a.跨轮)
      .map(([k]) => k),
  ])) {
    if (s.行囊[k]) restored.行囊[k] = copy(s.行囊[k]);
    else delete restored.行囊[k];
  }
  for (const [k, c] of entries(s.主角.契约))
    if (c.跨轮) {
      h.契约[k] = copy(c);
      for (const [id, d] of entries(s.交易)) if (d.契约 === k) restored.交易[id] = copy(d);
    }
  const { 轮回, 结算, ...fields } = restored;
  Object.assign(s, fields);
  s.结算.记录.push('已回到检查点 · 第' + l.尝试 + '次');
  return true;
}
function seal(s, old, ctx) {
  const g = s.原作指导,
    before = old.原作指导;
  if (!ctx.rewrite) {
    g.游标 = before.游标;
    g.开局卡号 = before.开局卡号;
    g.已完结 = before.已完结;
    if (old.时空.正典分支 !== '共享') s.时空.正典分支 = old.时空.正典分支;
    s.主角.血统.永久侵蚀 = Math.max(s.主角.血统.永久侵蚀, old.主角.血统.永久侵蚀);
    if (old.主角.生死 === '死亡') s.主角.生死 = '死亡';
    s.主角.原作构筑基准 = old.主角.原作构筑基准;
    if (old.主角.原作ID) s.主角.原作ID = old.主角.原作ID;
    for (const k of ['叙事核心', '金手指']) if (old[k].名称 && old[k].名称 !== s[k].名称) s[k] = copy(old[k]);
    for (const [k, a] of entries(old.永久改写)) s.永久改写[k] = copy(a);
    for (const [k, a] of entries(s.人物)) if (!old.人物[k] && !old.人物归档[k]) a.原作构筑基准 = 0;
    for (const [k, a] of entries({ ...old.人物归档, ...old.人物 })) {
      const b = s.人物[k] || s.人物归档[k];
      if (!b) {
        s.人物归档[k] = { ...copy(a), 在场: false, 归档: true };
        continue;
      }
      if (a.生死 === '死亡') b.生死 = '死亡';
      b.原作构筑基准 = a.原作构筑基准;
      if (a.揭晓) b.揭晓 = true;
      b.血统.永久侵蚀 = Math.max(a.血统.永久侵蚀, b.血统.永久侵蚀);
      if (!ctx.repair)
        for (const key of ['好感', '信任', '羁绊', '情意']) {
          const x = a.关系[key],
            y = b.关系[key];
          if (x != null && y != null) b.关系[key] = clamp(y, x - 20, x + 20);
        }
    }
  }
  for (const [k, a] of entries(s.蝴蝶效应))
    if (a.收束) {
      s.永久改写[k] = a;
      delete s.蝴蝶效应[k];
    }
}
function archive(s, old) {
  for (const [k, a] of entries(s.人物)) {
    if (a.在场) {
      a.最后出场 = s.时空.当前卷;
      delete s.人物归档[k];
    }
    if (
      a.归档 ||
      (!a.在场 && (a.生死 === '死亡' || (old.时空.当前卷 !== s.时空.当前卷 && a.最后出场 !== old.时空.当前卷)))
    ) {
      a.在场 = false;
      a.归档 = true;
      s.人物归档[k] = a;
      delete s.人物[k];
    }
  }
  for (const [k, a] of entries(s.人物归档))
    if (a.在场) {
      a.归档 = false;
      s.人物[k] = a;
      delete s.人物归档[k];
    }
}
function settle(before, proposed, ctx = {}) {
  if (!before?.时空) return createGame(proposed);
  const old = normalize(before);
  const s = normalize(proposed, old, { warnings: ctx.warnings, rewrite: ctx.rewrite });
  const same = !ctx.generating && !!ctx.floor && old.结算.楼层 === ctx.floor;
  ctx = { ...ctx, repair: !!ctx.repair || same };
  if (ctx.repair && !old.设置.同楼修档 && !ctx.rewrite) return old;
  s.结算.楼层 = ctx.floor || old.结算.楼层;
  s.结算.账本 = copy(old.结算.账本);
  s.结算.记录 = [];
  seal(s, old, ctx);
  if (ctx.repair && !ctx.rewrite) {
    s.轮回 = copy(old.轮回);
    s.训练簿 = {};
    s.调拨 = {};
    s.休养 = copy(old.休养);
    for (const k of ['回合', '蓄势', '裁决']) s.战斗[k] = copy(old.战斗[k]);
  }
  if (!ctx.repair) {
    s.轮回.外界日期 = old.轮回.外界日期;
    s.轮回.外界时刻 = old.轮回.外界时刻;
  }
  advance(s, old, ctx);
  if (!ctx.repair && checkpoint(s, old)) return finishRoot(s, { prev: old });
  guardLuck(s, old, ctx);
  if (!ctx.repair || ctx.rewrite) settleDeals(s, old, ctx);
  else {
    s.交易 = copy(old.交易);
    for (const [name, c] of entries(old.主角.契约)) {
      const a = (s.主角.契约[name] ??= copy(c));
      for (const k of ['已付', '初始已付', '开启记录', '债务']) a[k] = copy(c[k]);
      a.总份额 = Math.max(a.总份额, c.已付);
    }
  }
  if (!ctx.repair) {
    train(s);
    recover(s, old, ctx);
    accounting(s, old);
    settleCombat(s, old, ctx.verdict);
    extensions(s, old, 'settle');
  }
  archive(s, old);
  cleanInventory(s);
  visit(s, old);
  return finishRoot(s, { prev: old, rewrite: ctx.rewrite });
}

function twoDice(random) {
  const d = () => clamp(Math.floor(random() * 10) + 1, 1, 10);
  const a = d(),
    b = d();
  return { 点数: [a, b], 合计: a + b + (a + b === 2 ? -2 : a + b === 20 ? 2 : 0) };
}
function actionAxis(q, tactic) {
  if (q.维度 !== '全局') return q.维度;
  const a = q.行动 + q.我方手段;
  if (/撤退|营救|逃跑|突围|时间零|刹那/.test(a) || tactic === '强行突围') return '速度机动';
  if (/审判|君焰|言灵|释放/.test(a)) return '言灵威能';
  if (/防御|掩护|承伤/.test(a) || tactic === '防守掩护') return '防御再生';
  if (/炼金|精神|幻术|解除/.test(a)) return '精神与炼金';
  if (/情报|埋伏|狙击|枪击/.test(a)) return '战术素养';
  return '近战搏杀';
}
function damageMode(t, q, foe) {
  if (/弗里嘉|麻醉弹/.test(q.我方手段 + q.弹药))
    return foe.种属 === '纯血龙族' || /^纯血/.test(foe.原作档案.种属) ? '冲击推移' : '麻醉出局';
  if (q.伤害口径 !== '自动') return q.伤害口径;
  if (/实弹|真刀|致命|炼金弹|贤者之石/.test(q.我方手段)) return '实战';
  if (/演习|自由一日|模拟战/.test(q.环境)) return '演习';
  if (t.时层 === '读档循环' || t.世界 === 'γ') return '循环';
  if (t.时层 === '尼伯龙根幻境' && /梦境|投影|幻象|幻境/.test(q.环境)) return '幻境';
  return '实战';
}
function duel(s, random = Math.random, utterance = '') {
  const b = copy(s.战斗),
    q = b.本合,
    h = s.主角;
  const command = String(utterance).match(/(?:战术|战斗指令)[：:]\s*([^\n]+)/)?.[1];
  if (command || (b.交战中 && utterance)) {
    const sentence = command || String(utterance);
    if (/停手|停止战斗|不再交战|议和/.test(sentence)) return null;
    const tactic = [
      ['强行突围', /撤退|突围|脱离/],
      ['游斗蓄势', /蓄势|游斗/],
      ['防守掩护', /防守|掩护/],
      ['全力强攻', /强攻|猛攻/],
      ['动用底牌', /底牌|孤注一掷/],
    ].find(([, re]) => re.test(sentence));
    if (tactic) b.战术 = tactic[0];
    if (command) {
      b.主动 = true;
      q.行动 = command;
      const target = unique([...b.对手, ...Object.keys(s.人物)])
        .sort((x, y) => y.length - x.length)
        .find((n) => sentence.includes(n));
      if (target) q.目标 = target;
    }
  }
  if ((!b.交战中 && !b.主动) || !q.真实交锋) return null;
  const name = q.目标 || b.对手[0],
    id = resolveName(name);
  if (!safeKey(id) || excluded(s, id)) return null;
  let foe = s.人物[id] || s.人物[name];
  if (!foe && profile(s, id)) {
    foe = readField(actor, { 姓名: name, 原作ID: id }, undefined, '', () => {});
    restoreDefaults(foe, profile(s, id));
    hydrateActor(s, foe, id);
  }
  if (!foe) return null;
  const axis = actionAxis(q, b.战术);
  const oppAxis = /审判|君焰|言灵/.test(q.敌方手段)
    ? '言灵威能'
    : /反击|近战|刀/.test(q.敌方手段)
      ? '近战搏杀'
      : axis === '言灵威能' || axis === '近战搏杀'
        ? '防御再生'
        : axis;
  const a = h.战力.六维[axis],
    z = foe.战力.六维[oppAxis];
  const ratio = Math.max(1, a.行动战力) / Math.max(1, z.行动战力);
  const power = clamp(Math.sign(ratio - 1) * Math.round(Math.abs(8 * Math.log10(ratio))), -8, 8);
  const deity = (x) => x.世代 === '初代种' || x.皇血解放 || x.双生融合 || x.世代 === '黑王' || x.世代 === '白王';
  const pressure = (src, dst) =>
    deity(src) && !deity(dst) && ['混血种', '死侍'].includes(dst.种属) && !dst.血裔.includes('龙威免疫')
      ? dst.种属 === '死侍'
        ? 3
        : 1
      : 0;
  const team = (arr) =>
    unique(arr.map(resolveName)).filter((k) => s.人物[k]?.在场 && !s.人物[k].失能 && k !== id && !excluded(s, k))
      .length;
  const terrain = /水下|深海/.test(q.环境) && /火|君焰/.test(q.元素 + q.我方手段) ? -2 : 0;
  const detection = /冥照/.test(q.我方手段) ? (/雨|镰鼬|听觉/.test(q.环境 + q.敌方手段) ? 0 : 2) : 0;
  const tactic = { 全力强攻: 1, 防守掩护: 1, 强行突围: 1, 游斗蓄势: -1, 动用底牌: 1 }[b.战术] || 0;
  const mods = {
    六维: clamp(Math.round((a.强度 - z.强度) / 30), -2, 2),
    地形: clamp(q.地形 + terrain, -3, 3),
    龙威: q.龙威 || pressure(h, foe) - pressure(foe, h),
    情报: clamp(q.情报 + detection, -2, 2),
    协同: clamp(team(q.队友) - team(q.敌援), -3, 3),
    战术: clamp(q.战术 + tactic + (b.战术 === '动用底牌' ? b.蓄势 : 0), -3, 3),
  };
  const total = clamp(
    power +
      clamp(
        Object.values(mods).reduce((x, y) => x + y, 0),
        -5,
        5,
      ),
    -11,
    11,
  );
  const my = twoDice(random),
    enemy = twoDice(random),
    net = my.合计 - enemy.合计 + total;
  if (!q.环境 && /自由一日/.test(s.原作指导.定位.当前幕)) q.环境 = '自由一日';
  const mode = damageMode(s.时空, q, foe);
  const protection = foe.龙躯解放 && deity(foe);
  const penetrates =
    !protection ||
    (deity(h) && h.龙躯解放) ||
    h.战力.破防.includes('龙躯') ||
    /七宗罪|昆古尼尔|同级王权/.test(q.我方手段) ||
    (!!q.弱点 && /贤者之石|炼金/.test(q.弹药 + q.我方手段));
  const i = net >= 9 ? 4 : net >= 4 ? 3 : net >= -3 ? 2 : net >= -8 ? 1 : 0;
  const result = ['严重失利', '明显受挫', '胶着交锋', '明显占优', '压倒性成功'][i];
  const hints = ['撤离或失去主动', '受阻或消耗资源', '局部推进', '完成阶段目标', '突破或达成目标'];
  const damage = [
    [35, 85],
    [15, 35],
    [5, 18],
    [0, 10],
    [0, 5],
  ];
  return {
    回合: b.回合 + 1,
    目标: name,
    战术: b.战术,
    行动: q.行动 || b.战术,
    维度: axis,
    敌方维度: oppAxis,
    我方战力: a.行动战力,
    敌方战力: z.行动战力,
    战力修正: power,
    修正: mods,
    总修正: total,
    我方骰: my,
    敌方骰: enemy,
    净胜点: net,
    结果: result,
    伤害口径: mode,
    可破防: penetrates,
    战果参考: penetrates ? hints[i] : '难穿透完整龙躯，可争取救援、脱离或打断',
    伤势参考:
      mode === '实战' && penetrates && !/撤退|救援|营救|突围|拖延/.test(q.行动 + b.战术)
        ? { 己方: damage[i], 对方: damage[4 - i] }
        : null,
    弹药: q.弹药,
    用量: q.用量,
  };
}
function report(v) {
  if (!v) return '';
  return (
    '《本轮对抗骰检定》' +
    JSON.stringify(v) +
    '。仅供本合行动参考。正文实际停手、议和或脱离时直接收战。胜点可用于营救和撤退，无强制伤亡。'
  );
}
function settleCombat(s, old, v) {
  const b = s.战斗;
  b.回合 = old.战斗.回合;
  b.蓄势 = old.战斗.蓄势;
  b.裁决 = {};
  if (v && b.本合.真实交锋 && (b.交战中 || b.本合.行动 === '收尾攻击')) {
    b.回合++;
    b.裁决 = copy(v);
    b.蓄势 = v.战术 === '游斗蓄势' ? clamp(b.蓄势 + 1, 0, 3) : v.战术 === '动用底牌' ? 0 : b.蓄势;
    if (safeKey(v.弹药) && v.用量) {
      const item = s.行囊[v.弹药],
        before = old.行囊[v.弹药]?.数量 || 0;
      if (item && item.数量 === before) item.数量 = Math.max(0, item.数量 - v.用量);
      if (before < v.用量) s.结算.警告.push(v.弹药 + ' 需要补给');
    }
    for (const a of [s.主角, ...Object.values(s.人物).filter((x) => x.在场)])
      for (const status of Object.values(a.生效状态)) if (status.剩余回合 > 0) status.剩余回合--;
  }
  b.主动 = false;
  if (!b.交战中) {
    b.回合 = 0;
    b.蓄势 = 0;
    b.对手 = [];
    b.本合 = readField(opponent, {}, undefined, '', () => {});
  }
}

// 该函数也在独立 EJS 里执行，保持无宿主依赖。隐藏档案的展示与存档实体分离。
function projection(s, audience = '角色') {
  const out = {},
    reader = audience === '读者' && !s.设置.沉浸遮罩;
  const actorView = {},
    offstageView = {};
  for (const [name, a] of Object.entries(s.人物)) {
    const hidden = a.原作档案.双重真身 || (a.表层姓名 && a.表层姓名 !== a.姓名) || a.表层种属 || a.表层战力;
    const known =
      reader || !hidden || a.揭晓 || a.知情者.includes('主角') || (!!s.主角.姓名 && a.知情者.includes(s.主角.姓名));
    const alias = a.表层姓名 || a.姓名 || name;
    if (!a.在场) {
      offstageView[known ? name : alias] = {
        位置: a.位置,
        生死: a.生死判定,
        好感: a.关系.好感,
        关系: a.关系.关系,
      };
      continue;
    }
    const view = { 处境: a.处境, 关系: a.关系, 位置: a.位置, 生死: a.生死判定 };
    if (known)
      Object.assign(view, {
        姓名: a.姓名,
        种属: (reader && a.原作档案.种属) || a.种属,
        常态: a.战力.常态,
        实战: a.战力.实战,
        资源: a.资源,
      });
    else Object.assign(view, { 种属: a.表层种属, 战力: a.表层战力 });
    actorView[known ? name : alias] = view;
  }
  const h = s.主角,
    t = s.时空,
    m = s.地图,
    g = s.原作指导,
    b = s.战斗;
  const { 背景, 原作档案, 原作构筑基准, 前世身份, 别名, 战力, ...rest } = h;
  const hero = { ...rest, 战力: b.交战中 ? 战力 : { 常态: 战力.常态, 实战: 战力.实战 } };
  const p = m.当前位置;
  const guide = g.定位;
  const seen = Object.entries(m.标记).filter(([, a]) => a.可见 && [p.地点ID, ...p.周边].includes(a.地点));
  const dateOrderKey = (v) => {
    if (v === '神话纪元') return -1e12;
    const mt = typeof v === 'string' && v.trim().match(/^(公元前|-|公元)?(\d{1,4})[年/.-](\d{1,2})[月/.-](\d{1,2})日?$/);
    if (!mt) return NaN;
    const y = Number(mt[2]),
      mo = Number(mt[3]),
      d = Number(mt[4]);
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return NaN;
    return (mt[1] === '-' || mt[1] === '公元前' ? -y : y) * 10000 + mo * 100 + d;
  };
  const curDateKey = dateOrderKey(t.日期);
  const anchorDateKey = dateOrderKey(guide.当前事件日期);
  const preCanonEarly =
    guide.自由间期 &&
    guide.当前事件日期 &&
    Number.isFinite(curDateKey) &&
    Number.isFinite(anchorDateKey) &&
    curDateKey < anchorDateKey;
  Object.assign(out, {
    设置: { 训练: s.设置.训练, 启用气运: s.设置.启用气运 },
    时空: t,
    原作指导: {
      当前篇: guide.当前篇,
      当前幕: guide.当前幕,
      当前事件: guide.当前事件,
      ...(preCanonEarly
        ? {
            下一事件原定日期: guide.当前事件日期,
            提前入局说明: `当前公历（${t.日期}）早于锚定原著事件【${guide.当前事件}】原定日期（${guide.当前事件日期}），尚未进入该幕原著剧情；未到期原著事件严禁提前强行发生，允许主角自由布局改写因果。`,
          }
        : {}),
      到期: guide.事件表.filter(([k]) => guide.到期.includes(k)),
      自由间期: guide.自由间期,
      待分支: guide.待分支,
      锁幕: g.手动锁幕,
    },
    主角: hero,
    人物: actorView,
    ...(Object.keys(offstageView).length ? { 已建档离场人物: offstageView } : {}),
    ...(Object.keys(s.人物归档 || {}).length
      ? {
          已归档人物键: Object.entries(s.人物归档).map(([k, a]) => {
            const hd = a.原作档案.双重真身 || (a.表层姓名 && a.表层姓名 !== a.姓名) || a.表层种属 || a.表层战力;
            const kn =
              reader ||
              !hd ||
              a.揭晓 ||
              a.知情者.includes('主角') ||
              (!!s.主角.姓名 && a.知情者.includes(s.主角.姓名));
            return kn ? k : a.表层姓名 || a.姓名 || k;
          }),
        }
      : {}),
    钱包: s.钱包,
    行囊: s.行囊,
    地图: {
      地点: p.路径,
      楼层: p.楼层,
      周边: p.周边,
      环境: p.环境,
      特殊空间: p.特殊空间,
      在途: p.在途 ? m.当前行程 : undefined,
      附近标记: seen,
    },
  });
  if (!s.主角.姓名) out.开局背景 = 背景;
  if (b.交战中 || b.主动) out.战斗 = { ...b, 裁决: undefined };
  for (const k of ['气运', '组织', '蝴蝶效应', '永久改写']) if (Object.keys(s[k]).length) out[k] = s[k];
  if (s.轮回.尝试 && s.轮回.快照?.时空)
    out.轮回 = { 尝试: s.轮回.尝试, 锚点: s.轮回.锚点, 保留线索: s.轮回.保留线索, 疲劳: s.轮回.疲劳 };
  if (Object.keys(s.交易).length)
    out.待处理交易 = Object.fromEntries(
      Object.entries(s.交易)
        .filter(([, a]) => !a.已结算)
        .map(([k, { 隐藏条款, ...v }]) => [k, v]),
    );
  if (s.叙事核心.名称) out.叙事核心 = s.叙事核心.名称;
  if (s.金手指.名称) out.金手指 = s.金手指.名称;
  if (Array.isArray(s.结算?.警告) && s.结算.警告.length) out.上轮校验提醒 = s.结算.警告;
  out.扩展提示 = s.扩展提示;
  return out;
}
function beginBatch(previous, warnings) {
  parseContext = { prev: previous, warnings, batch: true };
}
function endBatch() {
  parseContext = null;
}

return {Schema,normalize,settle,createGame,finishRoot,profile,locationOf,mapLayers,rank,powerAt,duel,report,projection,registerExtension,resolveName,DB,anchors,events,beginBatch,endBatch};
}
const dragon = createDragon(z,{"titles":["凡人·普通市民","凡人·受训武装","凡人·特种兵王","混血种·E级实战","混血种·D级实战","混血种·C级初阶","混血种·C级高阶","混血种·B级初阶","混血种·B级高阶","混血种·B级极限","高阶死侍·龙形统领","混血种·A级初阶","混血种·A级稳固","混血种·A级王牌","混血种·A级绝顶","超A级·初入鬼神","超A级·皇血中坚","超A级·人间绝顶","次代种·顶尖","超级次代种·准王门槛","超级次代种·影皇绝顶","初代种·虚弱破茧态","初代种·残缺复苏态","初代种·完全体君主下等","初代种·完全体君主标准","初代种·完全体君主上等","初代种·完全体君主绝顶","双生合体·神格初成级","双生合体·神格稳固级","双生合体·完全龙王极境","白王·圣骸新神极限","白王·远古全盛本尊","准黑王·终极契约解封态","黑王尼德霍格·至高始祖级"],"vector":["近战搏杀","言灵威能","速度机动","防御再生","精神与炼金","战术素养"],"cast":{"路明非":{"0":{"档位":"T1","种属":"混血种｜卡塞尔学院唯一S级评级（双S级父母之子，天生免疫言灵·皇帝压制与龙王基因污染，左右半脑可独立运作）","能力":"血统深藏未显，尚不知晓言灵与混血种世界，仅具备极佳的电子游戏反应神经","武装":"无特殊武装（日常仅随身带旧手机、钥匙与零花钱）","形态":[{"常态":[0],"峰值":[0],"条件":"日常未受军事训练且未缔结契约全力奔跑自保时","六维":["极弱","无","弱","弱","中·潜伏","弱·网游微操"]}]},"1":{"档位":"T1","种属":"混血种｜卡塞尔学院唯一S级评级（双S级父母之子，天生免疫言灵·皇帝压制与龙王基因污染，左右半脑可独立运作）","能力":"表面无常规言灵显化；凭路鸣泽梦境作弊码解析龙文地图，绝境签订首份1/4生命契约获赐言灵·不要死与高阶融合战力","武装":"训练用制式手枪（弗里嘉麻醉弹）、钟楼重型狙击枪；契约融合时短暂执掌七宗罪重剑","形态":[{"常态":[0,4],"峰值":[17],"条件":"首次交易1/4生命开启契约融合并执七宗罪潜入水下死战时","六维":["弱","强·不要死初醒","中","中","强·龙文破图","中·精准射击"]}]},"2":{"档位":"T1","种属":"混血种｜卡塞尔学院唯一S级评级（双S级父母之子，天生免疫言灵·皇帝压制与龙王基因污染，左右半脑可独立运作）","能力":"掌握基础战术射击与翻滚格斗；签订第二份1/4生命契约触发深层融合与君王言出法随「撤销」权柄","武装":"制式战术手枪、卡塞尔黑卡；契约融合态可尽拔「七宗罪」全套七柄炼金刀剑","形态":[{"常态":[5],"峰值":[29],"条件":"交易第二个1/4生命开启深度融合并尽拔七宗罪全套审判时","六维":["弱","极强·撤销神舞","中","强","极强·免疫龙威","中"]}]},"3":{"档位":"T1","种属":"混血种｜卡塞尔学院唯一S级评级（双S级父母之子，天生免疫言灵·皇帝压制与龙王基因污染，左右半脑可独立运作）","能力":"可自主对镜开启黄金瞳释放言灵·不要死超速缝合濒死创伤；极致专注下触发远程射击「龙骨状态」；三签1/4生命开启深度融合转化死侍鬼军","武装":"伯莱塔92FS手枪（填汞破甲弹）、MP7冲锋枪、轻型狙击步枪；高空融合死斗时徒手熔铸仿神剑","形态":[{"常态":[6],"峰值":[29],"条件":"交易第三个1/4生命开启深度融合率死侍鬼军升空协同天谴弑神时","六维":["中","极强·五响指抹言灵","强·飙车与空战","强·不要死自愈","极强","强·龙骨神射"]}]},"4A":{"档位":"T1","种属":"混血种｜卡塞尔学院唯一S级评级（双S级父母之子，天生免疫言灵·皇帝压制与龙王基因污染，左右半脑可独立运作）","能力":"精通富山雅史传授的日本刀术与现代格斗、言灵·不要死；医院绝境以心挡枪破因果必中，交易第四个1/4生命达成十六倍增益完全融合","武装":"定制双枪、执行部短弧刀、楚天骄遗留的御神刀「村雨」与重军火箱","形态":[{"常态":[8,11],"峰值":[32],"条件":"以心挡枪后交易第四个1/4生命开启十六倍增益完全融合时","六维":["强","极强·终极解封","强","极强","极强·锚定记忆","强"]}]},"5A":{"档位":"T1","种属":"混血种｜卡塞尔学院唯一S级评级（双S级父母之子，天生免疫言灵·皇帝压制与龙王基因污染，左右半脑可独立运作）","能力":"近身短弧刀格斗已堪与常态楚子航比肩；受黑木梆音频刺激会失控半龙化，与路鸣泽情绪深度共鸣时可免交易吐出单字死亡律令，但因历次超速自愈导致脏器早衰","武装":"双袖短弧刀、改装手枪与反坦克手雷","形态":[{"常态":[12],"峰值":[25],"条件":"未耗新契约仅与路鸣泽情绪深度共鸣吐出单字血雪杀令或半龙化时","六维":["强","极强·共鸣律令","强","强·脏器透支","极强","强"]}]},"4B":{"档位":"T1","种属":"混血种｜S级（经学院「尼伯龙根方案」活体强化跃升至A级肉身体魄，左右半脑独立运作，具备穿透世界线的「绝对真实」属性）","能力":"精通四门以上综合格斗术与百零八轮读档锤炼的刀枪车技；言灵·不要死；终幕交易最后1/4生命触发「不朽之躯」与「万军之主」完全合体","武装":"日本分部赠予的尺长藏袖古刀「虎牙丸」、双持改装沙漠之鹰、楚天骄密室重军火箱与长矛火箭筒","形态":[{"常态":[12,13],"峰值":[32],"条件":"以心头血震爆神矛魔眼后交易最后1/4生命完全合体时","六维":["极强·百轮千锤","极强·万军之主","极强","极强","极强·绝对真实","极强·五分速通"]}]}},"楚子航":{"0":{"档位":"T1","种属":"混血种｜十五岁雨夜受刺激开启灵视并觉醒永燃黄金瞳，入读卡塞尔学院后评定为A级并初触一度暴血","能力":"言灵·君焰（序列号89，初醒摸索至学院系统受训阶段）；大一后期初学狮心会「一度暴血」","武装":"炼金铭文太刀「村雨」（楚天骄遗留的无镡再生金属妖刀）","形态":[{"常态":[0,11],"峰值":[14],"条件":"卡塞尔受训后开启一度暴血催动君焰时","六维":["强","强·高爆","中","中","中","强"]}]},"1":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（借狮心会暴血秘术可强行跨入超A皇血临界，双目因血统过载成为永不熄灭的黄金瞳）","能力":"言灵·君焰（序列号89，青铜与火之王系高危高温爆破言灵）；狮心会秘传禁术「暴血」（通过激发体内龙血基因突破血统临界值，代价是逐步滑向死侍深渊）","武装":"炼金铭文太刀「村雨」（楚天骄遗留的无镡再生金属妖刀）","形态":[{"常态":[11,12],"峰值":[15],"条件":"开启二度暴血并释放高阶言灵·君焰时","六维":["极强","强·高爆","强","强","中","极强"]}]},"2":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（借狮心会暴血秘术可强行跨入超A皇血临界，双目因血统过载成为永不熄灭的黄金瞳）","能力":"言灵·君焰（序列号89，借暴血可压缩成高热熔铁毁灭轰击）；突破至「三度暴血」临界，面临学院血统听证会死侍化审查风险","武装":"炼金铭文太刀「村雨」（楚天骄遗留的无镡再生金属妖刀）","形态":[{"常态":[12],"峰值":[16],"条件":"强行开启三度暴血释放极境君焰死战时","六维":["极强","极强·焚城","强","强","中","极强"]}]},"3":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（借狮心会暴血秘术可强行跨入超A皇血临界，双目因血统过载成为永不熄灭的黄金瞳）","能力":"言灵·君焰（序列号89，青铜与火之王系高危高温爆破言灵）；狮心会秘传禁术「暴血」（通过激发体内龙血基因突破血统临界值，代价是逐步滑向死侍深渊）","武装":"炼金太刀「村雨」；东京历战中获借源稚生真品名刀「蜘蛛切」并修习二天一流双刀术","形态":[{"常态":[13],"峰值":[16,19],"条件":"绝境多次叠加暴血逼近四度神格面具临界并挥动炼金名刀时","六维":["极强","极强·焚城","极强","强","中","极强"]}]},"4A":{"档位":"T1","种属":"混血种→奥丁神格烙印与夏弥龙王残血共生体（戴上面具受奥丁支配，摘下面具后退回十五岁记忆但保留百战宗师肌肉本能与三度暴血君焰）","能力":"言灵·君焰（序列号89，青铜与火之王系高危高温爆破言灵）；狮心会秘传禁术「暴血」（通过激发体内龙血基因突破血统临界值，代价是逐步滑向死侍深渊）","武装":"铭文名刀「蜘蛛切」、「童子切」与奥丁青铜面具","形态":[{"常态":[16],"峰值":[19],"条件":"受奥丁神格烙印面具驱动或四度暴血临界狂暴杀伐时","六维":["极强","极强","极强","极强","弱·记忆断层","强"]}]},"5A":{"档位":"T1","种属":"混血种→奥丁神格烙印与夏弥龙王残血共生体（戴上面具受奥丁支配，摘下面具后退回十五岁记忆但保留百战宗师肌肉本能与三度暴血君焰）","能力":"言灵·君焰（序列号89，青铜与火之王系高危高温爆破言灵）；狮心会秘传禁术「暴血」（通过激发体内龙血基因突破血统临界值，代价是逐步滑向死侍深渊）","武装":"铭文名刀「蜘蛛切」、「童子切」与奥丁青铜面具","形态":[{"常态":[16],"峰值":[19],"条件":"受奥丁神格烙印面具驱动或四度暴血临界狂暴杀伐时","六维":["极强","极强","极强","极强","弱·记忆断层","强"]}]},"4B":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（借狮心会暴血秘术可强行跨入超A皇血临界，双目因血统过载成为永不熄灭的黄金瞳）","能力":"言灵·君焰（序列号89）与三度暴血下新觉醒的高阶风系言灵·风暴角；北极神战终幕获体内耶梦加得托管亚成体初代龙躯拔出双骨刀","武装":"双持名刀「蜘蛛切」与「童子切」；托管龙躯态可自肩胛抽出双骨刀「村雨」与「村正」","形态":[{"常态":[13],"峰值":[16,23],"条件":"三度暴血开启风暴角，至北极终幕获耶梦加得托管亚成体龙躯拔双骨刀时","六维":["极强","极强·风火交融","极强","极强","强","极强"]}]}},"恺撒·加图索":{"0":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（欧洲顶级秘党世家加图索嫡系血脉，体魄与五感均衡强悍）","能力":"言灵·镰鼬（序列号59，自幼觉醒并熟练掌控听风辨位）；尚未接触暴血秘术","武装":"炼金重型猎刀「狄克推多」（刀柄暗藏火元素炼金弹药焚烧之血）、双持加长版定制沙漠之鹰手枪（装填银汞实弹或弗里嘉弹）","形态":[{"常态":[8,11],"峰值":[12],"条件":"全力张开言灵·镰鼬配合双枪与猎刀作战时","六维":["强","中·听风索敌","强","中","中","强"]}]},"1":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（欧洲顶级秘党世家加图索嫡系血脉，体魄与五感均衡强悍）","能力":"言灵·镰鼬（序列号59，三峡一战曾蒙眼极限听风致双耳短暂震聋）；北京任务前夕由苏茜处交易取得狮心会「暴血」秘卷，在西单大厦绝境首次开启暴血进化出言灵·吸血镰","武装":"炼金重型猎刀「狄克推多」（刀柄暗藏火元素炼金弹药焚烧之血）、双持加长版定制沙漠之鹰手枪（装填银汞实弹或弗里嘉弹）","形态":[{"常态":[11,12],"峰值":[13,14],"条件":"西单大厦开启暴血催动吸血镰并与帕西双刀共鸣激发炼金领域时","六维":["强","强·镰鼬进阶吸血镰","强","强","中","极强"]}]},"2":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（欧洲顶级秘党世家加图索嫡系血脉，体魄与五感均衡强悍）","能力":"言灵·镰鼬（序列号59，三峡一战曾蒙眼极限听风致双耳短暂震聋）；北京任务前夕由苏茜处交易取得狮心会「暴血」秘卷，在西单大厦绝境首次开启暴血进化出言灵·吸血镰","武装":"炼金重型猎刀「狄克推多」（刀柄暗藏火元素炼金弹药焚烧之血）、双持加长版定制沙漠之鹰手枪（装填银汞实弹或弗里嘉弹）","形态":[{"常态":[11,12],"峰值":[13,14],"条件":"西单大厦开启暴血催动吸血镰并与帕西双刀共鸣激发炼金领域时","六维":["强","强·镰鼬进阶吸血镰","强","强","中","极强"]}]},"3":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（欧洲顶级秘党世家加图索嫡系血脉，体魄与五感均衡强悍）","能力":"言灵·镰鼬（序列号59，天空与风之王系风妖听觉与三维回声构图言灵，蒙眼剥夺视觉时感知范围倍增）；中期习得禁术「暴血」，可令镰鼬进阶为实体风刃杀伐言灵·吸血镰（序列号71）","武装":"猎刀「狄克推多」（内藏康斯坦丁遗骨炼制的火元素弹焚烧之血）、双持沙漠之鹰；海萤岛死战时曾协持七宗罪弧刀","形态":[{"常态":[13],"峰值":[15],"条件":"开启暴血催动吸血镰并配合焚烧之血与炼金刀枪死战尸守潮时","六维":["强","强·吸血镰","极强","强","中","极强"]}]},"4A":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（欧洲顶级秘党世家加图索嫡系血脉，体魄与五感均衡强悍）","能力":"言灵·镰鼬（序列号59，天空与风之王系风妖听觉与三维回声构图言灵，蒙眼剥夺视觉时感知范围倍增）；中期习得禁术「暴血」，可令镰鼬进阶为实体风刃杀伐言灵·吸血镰（序列号71）","武装":"炼金重型猎刀「狄克推多」（刀柄暗藏火元素炼金弹药焚烧之血）、双持加长版定制沙漠之鹰手枪（装填银汞实弹或弗里嘉弹）","形态":[{"常态":[13],"峰值":[15],"条件":"开启暴血吸血镰并调动加图索家族最高武装权限时","六维":["强","强","强","强","强","极强"]}]},"5A":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（欧洲顶级秘党世家加图索嫡系血脉，体魄与五感均衡强悍）","能力":"言灵·镰鼬（序列号59，天空与风之王系风妖听觉与三维回声构图言灵，蒙眼剥夺视觉时感知范围倍增）；中期习得禁术「暴血」，可令镰鼬进阶为实体风刃杀伐言灵·吸血镰（序列号71）","武装":"猎刀「狄克推多」、定制沙漠之鹰、重型反器材火箭筒与破冰船火元素暴风鱼雷指挥权","形态":[{"常态":[13],"峰值":[15],"条件":"开启暴血吸血镰配合加图索重火力搏杀北冰洋五首海德拉时","六维":["强","强·次声鲸歌感知","强","强","强","极强"]}]},"4B":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（欧洲顶级秘党世家加图索嫡系血脉，体魄与五感均衡强悍）","能力":"言灵·镰鼬（序列号59，天空与风之王系风妖听觉与三维回声构图言灵，蒙眼剥夺视觉时感知范围倍增）；中期习得禁术「暴血」，可令镰鼬进阶为实体风刃杀伐言灵·吸血镰（序列号71）","武装":"炼金重型猎刀「狄克推多」（刀柄暗藏火元素炼金弹药焚烧之血）、双持加长版定制沙漠之鹰手枪（装填银汞实弹或弗里嘉弹）","形态":[{"常态":[13],"峰值":[15],"条件":"携带世界树重装黑箱开启暴血吸血镰驰援风暴孤城时","六维":["强","强","强","强","强","极强"]}]}},"陈墨瞳":{"0":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（天生高纯度特殊血统，无任何言灵周期表内常规言灵显化，却具备超越高阶精神言灵的侧写异能）","能力":"无常规言灵显化；特殊精神天赋「侧写（观想）」（无需刑侦学习即可凭现场器物痕迹高维重现当事人记忆、情绪与下一步动作预判，燃安息香配合活人触媒可潜入他人深层潜意识）；精通二天一流双刀术、《单刀法选》与自由深潜","武装":"双持改装手枪或乌兹、蝎式冲锋枪（装填弗里嘉弹或实弹）、战术短刀及炼金死金属名刀「童子切」、暗红色法拉利超跑","形态":[{"常态":[9,11],"峰值":[11],"条件":"运用侧写回溯现场心理并以敏捷格斗枪术作战时","六维":["强","无·天生侧写","强","中","强·心理侧写","强"]}]},"1":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（天生高纯度特殊血统，无任何言灵周期表内常规言灵显化，却具备超越高阶精神言灵的侧写异能）","能力":"无常规言灵显化；特殊精神天赋「侧写（观想）」（无需刑侦学习即可凭现场器物痕迹高维重现当事人记忆、情绪与下一步动作预判，燃安息香配合活人触媒可潜入他人深层潜意识）；精通二天一流双刀术、《单刀法选》与自由深潜","武装":"双持改装手枪或乌兹、蝎式冲锋枪（装填弗里嘉弹或实弹）、战术短刀及炼金死金属名刀「童子切」、暗红色法拉利超跑","形态":[{"常态":[9,11],"峰值":[11],"条件":"运用侧写回溯现场心理并以敏捷格斗枪术作战时","六维":["强","无·天生侧写","强","中","强·心理侧写","强"]}]},"2":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（天生高纯度特殊血统，无任何言灵周期表内常规言灵显化，却具备超越高阶精神言灵的侧写异能）","能力":"无常规言灵显化；特殊精神天赋「侧写（观想）」（无需刑侦学习即可凭现场器物痕迹高维重现当事人记忆、情绪与下一步动作预判，燃安息香配合活人触媒可潜入他人深层潜意识）；精通二天一流双刀术、《单刀法选》与自由深潜","武装":"改装双枪、随手截断的双钢管（施展二天一流双刀术）","形态":[{"常态":[11],"峰值":[12],"条件":"侧写预判配合二天一流双刀术反锁围猎群魔时","六维":["强","无·侧写","强","中","强","极强"]}]},"4A":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（天生高纯度特殊血统，无任何言灵周期表内常规言灵显化，却具备超越高阶精神言灵的侧写异能）","能力":"无常规言灵显化；特殊精神天赋「侧写（观想）」（无需刑侦学习即可凭现场器物痕迹高维重现当事人记忆、情绪与下一步动作预判，燃安息香配合活人触媒可潜入他人深层潜意识）；精通二天一流双刀术、《单刀法选》与自由深潜","武装":"双持改装手枪或乌兹、蝎式冲锋枪（装填弗里嘉弹或实弹）、战术短刀及炼金死金属名刀「童子切」、暗红色法拉利超跑","形态":[{"常态":[11],"峰值":[12],"条件":"双持沙漠之鹰配合深度侧写在医院尼伯龙根护人突围时","六维":["强","无·深度侧写","强","中","极强","极强"]}]},"5A":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（天生高纯度特殊血统，无任何言灵周期表内常规言灵显化，却具备超越高阶精神言灵的侧写异能）","能力":"无常规言灵显化；特殊精神天赋「侧写（观想）」（无需刑侦学习即可凭现场器物痕迹高维重现当事人记忆、情绪与下一步动作预判，燃安息香配合活人触媒可潜入他人深层潜意识）；精通二天一流双刀术、《单刀法选》与自由深潜","武装":"乌兹冲锋枪、EVA空投重装武器箱及炼金死金属名刀「童子切」","形态":[{"常态":[11],"峰值":[12],"条件":"手执死金属名刀童子切施展《单刀法选》智破剑御磁场时","六维":["强·名刀近战","无·侧写","强","强·顽强抗伤","极强·侧写绘梨衣旧居","极强"]}]},"4B":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（天生高纯度特殊血统，无任何言灵周期表内常规言灵显化，却具备超越高阶精神言灵的侧写异能）","能力":"无常规言灵显化；特殊精神天赋「侧写（观想）」（无需刑侦学习即可凭现场器物痕迹高维重现当事人记忆、情绪与下一步动作预判，燃安息香配合活人触媒可潜入他人深层潜意识）；精通二天一流双刀术、《单刀法选》与自由深潜","武装":"蝎式冲锋枪、双持手枪与锯齿方头短刀","形态":[{"常态":[11],"峰值":[12],"条件":"燃安息香深度侧写潜入记忆及在医院尼伯龙根设高温弹药陷阱诱敌时","六维":["强","无·观想侧写","强·七分钟水下闭气","中","极强","极强"]}]}},"芬格尔·冯·弗林斯":{"1":{"档位":"T1","种属":"混血种｜表面因血统退化降为F级（实为隐藏极深的原A级顶尖混血种，兼具超强抗击打体魄与神秘炼金催化权能）","能力":"真实言灵名号深藏不露（自称青铜御座系体术强化，并掌握将炼金古刀村雨异化延展为黑焰巨刃「暝杀炎魔刀」的未知高阶秘术）；全球顶尖黑客隐匿技术（与主机底层人格EVA有生死旧交）","武装":"狗仔单反相机、笔记本电脑、双管霰弹枪；决战断后时执掌催化黑焰的「暝杀炎魔刀」及装备部改装突击装甲车","形态":[{"常态":[3],"峰值":[13],"条件":"卸下F级伪装展露昔日A级格斗体魄与双霰弹枪杀穿走廊时","六维":["强·藏拙","中·隐匿","强","强","极强·A级黑客","极强"]}]},"2":{"档位":"T1","种属":"混血种｜表面因血统退化降为F级（实为隐藏极深的原A级顶尖混血种，兼具超强抗击打体魄与神秘炼金催化权能）","能力":"真实言灵名号深藏不露（自称青铜御座系体术强化，并掌握将炼金古刀村雨异化延展为黑焰巨刃「暝杀炎魔刀」的未知高阶秘术）；全球顶尖黑客隐匿技术（与主机底层人格EVA有生死旧交）","武装":"狗仔单反相机、笔记本电脑、双管霰弹枪；决战断后时执掌催化黑焰的「暝杀炎魔刀」及装备部改装突击装甲车","形态":[{"常态":[3],"峰值":[13],"条件":"卸下F级伪装展露昔日A级格斗体魄与双霰弹枪杀穿走廊时","六维":["强·藏拙","中·隐匿","强","强","极强·A级黑客","极强"]}]},"3":{"档位":"T1","种属":"混血种｜表面因血统退化降为F级（实为隐藏极深的原A级顶尖混血种，兼具超强抗击打体魄与神秘炼金催化权能）","能力":"真实言灵名号深藏不露（自称青铜御座系体术强化，并掌握将炼金古刀村雨异化延展为黑焰巨刃「暝杀炎魔刀」的未知高阶秘术）；全球顶尖黑客隐匿技术（与主机底层人格EVA有生死旧交）","武装":"狗仔单反相机、笔记本电脑、双管霰弹枪；决战断后时执掌催化黑焰的「暝杀炎魔刀」及装备部改装突击装甲车","形态":[{"常态":[3],"峰值":[13],"条件":"卸下F级伪装展露昔日A级格斗体魄与双霰弹枪杀穿走廊时","六维":["强·藏拙","中·隐匿","强","强","极强·A级黑客","极强"]}]},"4A":{"档位":"T1","种属":"混血种｜表面因血统退化降为F级（实为隐藏极深的原A级顶尖混血种，兼具超强抗击打体魄与神秘炼金催化权能）","能力":"真实言灵名号深藏不露（自称青铜御座系体术强化，并掌握将炼金古刀村雨异化延展为黑焰巨刃「暝杀炎魔刀」的未知高阶秘术）；全球顶尖黑客隐匿技术（与主机底层人格EVA有生死旧交）","武装":"改装突击战车与催化变形黑焰巨刃「暝杀炎魔刀」","形态":[{"常态":[13],"峰值":[15],"条件":"将村雨催化为黑焰巨刃暝杀炎魔刀一刀斩断高架桥时","六维":["极强","强·黑焰断桥","强","极强","极强","极强"]}]},"5A":{"档位":"T1","种属":"混血种｜表面因血统退化降为F级（实为隐藏极深的原A级顶尖混血种，兼具超强抗击打体魄与神秘炼金催化权能）","能力":"真实言灵名号深藏不露（自称青铜御座系体术强化，并掌握将炼金古刀村雨异化延展为黑焰巨刃「暝杀炎魔刀」的未知高阶秘术）；全球顶尖黑客隐匿技术（与主机底层人格EVA有生死旧交）","武装":"白磷燃烧手雷、军用霰弹枪及植入初代iPhone的EVA同源逻辑离线导航分身","形态":[{"常态":[13],"峰值":[13],"条件":"在破冰船淋浴间配合酒德麻衣以白磷弹与高阶体术清剿龙血巨蛇群时","六维":["强","中","强","强","极强·双线博弈","极强"]}]},"4B":{"档位":"T1","种属":"混血种｜表面因血统退化降为F级（实为隐藏极深的原A级顶尖混血种，兼具超强抗击打体魄与神秘炼金催化权能）","能力":"真实言灵名号深藏不露（自称青铜御座系体术强化，并掌握将炼金古刀村雨异化延展为黑焰巨刃「暝杀炎魔刀」的未知高阶秘术）；全球顶尖黑客隐匿技术（与主机底层人格EVA有生死旧交）","武装":"装备部改装洋红色比亚迪轻型突击装甲车（内置双联加特林与火箭发射器）、黑焰巨刃「暝杀炎魔刀」","形态":[{"常态":[13],"峰值":[15],"条件":"驾武装装甲车冲阵并将村雨化作暝杀炎魔刀劈断0号高架路时","六维":["极强","强·黑焰巨刃","强","极强","极强","极强"]}]}},"路鸣泽":{"0":{"档位":"T1","种属":"至高龙族本源双生契约体（非普通人类或寻常混血种，自认立于俯瞰四大君主与新白王的食物链顶端）","能力":"四次1/4生命交换契约（赐予路明非言灵·不要死、全图破译、多倍融合增益与言出法随权柄）；局部时间凝滞、高维精神幻境构筑、无视物理距离的金属军刺御使与死龙敕令唤醒、高维世界线存档回退与概念武装具现","武装":"克格勃公文包与古老黑色三棱军刺","形态":[{"常态":[22],"峰值":[32],"条件":"破背展森白骨翼御百发机枪弹并跨四十公里敕令枯骨古龙灭敌时","六维":["极强","极强·生命洗礼与敕令","极强","极强","极强·实体幻影","极强"]}]},"1":{"档位":"T1","种属":"至高龙族本源双生契约体（非普通人类或寻常混血种，自认立于俯瞰四大君主与新白王的食物链顶端）","能力":"四次1/4生命交换契约（赐予路明非言灵·不要死、全图破译、多倍融合增益与言出法随权柄）；局部时间凝滞、高维精神幻境构筑、无视物理距离的金属军刺御使与死龙敕令唤醒、高维世界线存档回退与概念武装具现","武装":"1991年黑天鹅港携出的古老黑色三棱军刺、纯银餐刀；与路明非深度融合时可随手统御「七宗罪」全匣或现场熔铸神剑","形态":[{"常态":[22],"峰值":[29],"条件":"与路明非达成前两次1/4生命契约深度融合并代掌躯体执七宗罪弑王时","六维":["极强","极强·撤销神舞","极强","极强","极强·扭曲赌局概率","极强"]}]},"2":{"档位":"T1","种属":"至高龙族本源双生契约体（非普通人类或寻常混血种，自认立于俯瞰四大君主与新白王的食物链顶端）","能力":"四次1/4生命交换契约（赐予路明非言灵·不要死、全图破译、多倍融合增益与言出法随权柄）；局部时间凝滞、高维精神幻境构筑、无视物理距离的金属军刺御使与死龙敕令唤醒、高维世界线存档回退与概念武装具现","武装":"1991年黑天鹅港携出的古老黑色三棱军刺、纯银餐刀；与路明非深度融合时可随手统御「七宗罪」全匣或现场熔铸神剑","形态":[{"常态":[22],"峰值":[29],"条件":"与路明非达成前两次1/4生命契约深度融合并代掌躯体执七宗罪弑王时","六维":["极强","极强·撤销神舞","极强","极强","极强·扭曲赌局概率","极强"]}]},"3":{"档位":"T1","种属":"至高龙族本源双生契约体（非普通人类或寻常混血种，自认立于俯瞰四大君主与新白王的食物链顶端）","能力":"四次1/4生命交换契约（赐予路明非言灵·不要死、全图破译、多倍融合增益与言出法随权柄）；局部时间凝滞、高维精神幻境构筑、无视物理距离的金属军刺御使与死龙敕令唤醒、高维世界线存档回退与概念武装具现","武装":"1991年黑天鹅港携出的古老黑色三棱军刺、纯银餐刀；与路明非深度融合时可随手统御「七宗罪」全匣或现场熔铸神剑","形态":[{"常态":[22],"峰值":[29],"条件":"与路明非三签契约深度融合率飞行死侍军团将新白王锁入三万米无风死区时","六维":["极强","极强·五响指抹言灵","极强","极强","极强","极强"]}]},"4A":{"档位":"T1","种属":"至高龙族本源双生契约体（非普通人类或寻常混血种，自认立于俯瞰四大君主与新白王的食物链顶端）","能力":"四次1/4生命交换契约（赐予路明非言灵·不要死、全图破译、多倍融合增益与言出法随权柄）；局部时间凝滞、高维精神幻境构筑、无视物理距离的金属军刺御使与死龙敕令唤醒、高维世界线存档回退与概念武装具现","武装":"1991年黑天鹅港携出的古老黑色三棱军刺、纯银餐刀；与路明非深度融合时可随手统御「七宗罪」全匣或现场熔铸神剑","形态":[{"常态":[22],"峰值":[32],"条件":"圣心医院决战与哥哥达成四分之四100%融合十六倍增益压制奥丁时","六维":["极强","极强","极强","强·本体受钉封","极强","极强"]}]},"5A":{"档位":"T1","种属":"至高龙族本源双生契约体（非普通人类或寻常混血种，自认立于俯瞰四大君主与新白王的食物链顶端）","能力":"四次1/4生命交换契约（赐予路明非言灵·不要死、全图破译、多倍融合增益与言出法随权柄）；局部时间凝滞、高维精神幻境构筑、无视物理距离的金属军刺御使与死龙敕令唤醒、高维世界线存档回退与概念武装具现","武装":"1991年黑天鹅港携出的古老黑色三棱军刺、纯银餐刀；与路明非深度融合时可随手统御「七宗罪」全匣或现场熔铸神剑","形态":[{"常态":[22],"峰值":[32],"条件":"圣心医院决战与哥哥达成四分之四100%融合十六倍增益压制奥丁时","六维":["极强","极强","极强","强·本体受钉封","极强","极强"]}]},"4B":{"档位":"T1","种属":"至高龙族本源双生契约体（非普通人类或寻常混血种，自认立于俯瞰四大君主与新白王的食物链顶端）","能力":"四次1/4生命交换契约（赐予路明非言灵·不要死、全图破译、多倍融合增益与言出法随权柄）；局部时间凝滞、高维精神幻境构筑、无视物理距离的金属军刺御使与死龙敕令唤醒、高维世界线存档回退与概念武装具现","武装":"1991年黑天鹅港携出的古老黑色三棱军刺、纯银餐刀；与路明非深度融合时可随手统御「七宗罪」全匣或现场熔铸神剑","形态":[{"常态":[22],"峰值":[32],"条件":"下达不朽之躯与万军之主敕令与路明非达成四分之四完全合体时","六维":["极强","极强·生命缔造与时空回退","极强","极强","极强·高维读档","极强"]}]}},"源稚生":{"0":{"档位":"T1","种属":"混血种｜东方白王血裔超级混血种「皇」（基因稳定的天照命正统皇血，全身多骨骼结构可开启三倍肌力的龙骨状态与全身关节自由脱臼解缚）","能力":"皇血天照命觉醒，修习心形刀流剑术，初掌言灵·王权","武装":"橘政宗初授的名刀「蜘蛛切」","形态":[{"常态":[13],"峰值":[14],"条件":"开启少年皇血龙骨状态挥动蜘蛛切施展心形刀流时","六维":["强","强·王权初醒","强","强","中","强"]}]},"3":{"档位":"T1","种属":"混血种｜东方白王血裔超级混血种「皇」（基因稳定的天照命正统皇血，全身多骨骼结构可开启三倍肌力的龙骨状态与全身关节自由脱臼解缚）","能力":"言灵·王权（序列号91，东京塔绝境打破单日限制二度超负荷爆发震裂广场）；终战饮下列宁号底舱高纯度古龙胎血破火茧化鬼","武装":"双刀「蜘蛛切」与「童子切安纲」、橘政宗遗刀「神切」、左轮手枪「西部守望」（水银爆裂弹）","形态":[{"常态":[14,16],"峰值":[18],"条件":"红井终战饮下列宁号古龙胎血破火茧化鬼展翼搏杀时","六维":["极强·双刀皇血","极强·超负荷王权","极强·超越刹那","极强·胎血破茧","强","极强"]}]}},"希尔伯特·让·昂热":{"0":{"档位":"T1","种属":"混血种｜卡塞尔学院评级S级（历经百年岁月淬炼的顶尖屠龙皇血，掌握高阶暴血秘术且未沦为死侍）","能力":"1900年庄园惨案前尚未完全觉醒时间零；历经夏之哀悼血统蜕变后彻底掌控言灵·时间零，并于1948年在东京习得「二天一流」免许皆传","武装":"梅涅克·卡塞尔遗留的亚特坎长刀残刃所铸20厘米炼金折刀（藏于衬衫袖口皮鞘）；大战时可双持「七宗罪」之暴怒与贪婪巨剑","形态":[{"常态":[12,17],"峰值":[18],"条件":"觉醒时间零并融合狮心会暴血与二天一流双刀极意时","六维":["强→极强","弱→极强·时间零","强→极强","强","强","强→极强"]}]},"1":{"档位":"T1","种属":"混血种｜卡塞尔学院评级S级（历经百年岁月淬炼的顶尖屠龙皇血，掌握高阶暴血秘术且未沦为死侍）","能力":"言灵·时间零（序列号84，操控自身周围领域时间流速减缓达数十倍的至高敏捷言灵）；狮心会秘传「暴血」与宫本武藏「二天一流」免许皆传双刀术","武装":"梅涅克·卡塞尔遗留的亚特坎长刀残刃所铸20厘米炼金折刀（藏于衬衫袖口皮鞘）；大战时可双持「七宗罪」之暴怒与贪婪巨剑","形态":[{"常态":[17],"峰值":[18],"条件":"完全展开言灵·时间零配合亚特坎折刀斩杀复苏龙王时","六维":["极强","极强·时停领域","极强","强","强","极强"]}]},"2":{"档位":"T1","种属":"混血种｜卡塞尔学院评级S级（历经百年岁月淬炼的顶尖屠龙皇血，掌握高阶暴血秘术且未沦为死侍）","能力":"言灵·时间零（序列号84，操控自身周围领域时间流速减缓达数十倍的至高敏捷言灵）；狮心会秘传「暴血」与宫本武藏「二天一流」免许皆传双刀术","武装":"梅涅克·卡塞尔遗留的亚特坎长刀残刃所铸20厘米炼金折刀（藏于衬衫袖口皮鞘）；大战时可双持「七宗罪」之暴怒与贪婪巨剑","形态":[{"常态":[17],"峰值":[18],"条件":"完全展开言灵·时间零配合亚特坎折刀斩杀复苏龙王时","六维":["极强","极强·时停领域","极强","强","强","极强"]}]},"3":{"档位":"T1","种属":"混血种｜卡塞尔学院评级S级（历经百年岁月淬炼的顶尖屠龙皇血，掌握高阶暴血秘术且未沦为死侍）","能力":"言灵·时间零（序列号84，操控自身周围领域时间流速减缓达数十倍的至高敏捷言灵）；狮心会秘传「暴血」与宫本武藏「二天一流」免许皆传双刀术","武装":"亚特坎炼金折刀；玉藻前之战兼持名剑「一文字则宗」；海萤岛死战双拔「七宗罪」之暴怒与贪婪","形态":[{"常态":[17],"峰值":[18],"条件":"海萤岛脱衣亮背文开启三度暴血与时间零双持七宗罪巨剑劈斩龙形尸守时","六维":["极强","极强","极强","强","强","极强"]}]},"4A":{"档位":"T1","种属":"混血种｜卡塞尔学院评级S级（历经百年岁月淬炼的顶尖屠龙皇血，掌握高阶暴血秘术且未沦为死侍）","能力":"言灵·时间零（序列号84，操控自身周围领域时间流速减缓达数十倍的至高敏捷言灵）；狮心会秘传「暴血」与宫本武藏「二天一流」免许皆传双刀术","武装":"梅涅克·卡塞尔遗留的亚特坎长刀残刃所铸20厘米炼金折刀（藏于衬衫袖口皮鞘）；大战时可双持「七宗罪」之暴怒与贪婪巨剑","形态":[{"常态":[17],"峰值":[18],"条件":"遇袭前完全开启时间零与炼金武装迎敌时","六维":["极强","极强","极强","中·重伤休养","强","极强"]}]},"4B":{"档位":"T1","种属":"混血种｜卡塞尔学院评级S级（历经百年岁月淬炼的顶尖屠龙皇血，掌握高阶暴血秘术且未沦为死侍）","能力":"言灵·时间零（序列号84，操控自身周围领域时间流速减缓达数十倍的至高敏捷言灵）；狮心会秘传「暴血」与宫本武藏「二天一流」免许皆传双刀术","武装":"梅涅克·卡塞尔遗留的亚特坎长刀残刃所铸20厘米炼金折刀（藏于衬衫袖口皮鞘）；大战时可双持「七宗罪」之暴怒与贪婪巨剑","形态":[{"常态":[17],"峰值":[18],"条件":"随时可自假死休养中暴起开启时间零清剿秘党叛徒时","六维":["极强","极强","极强","强","强","极强·幕后钓鬼"]}]}},"酒德麻衣":{"1":{"档位":"T1","种属":"混血种｜A级顶峰水准（受老板血统强化药剂加持可短暂跨入超A皇血半龙化领域，体表覆青灰色金属龙鳞）","能力":"言灵·冥照（序列号54，扭曲周身两米内光线与气息化作隐形黑烟的顶级潜行言灵）；日本古流忍术与360度声学分身必杀刀术「刃旋岚」","武装":"破音蝴蝶银发箍、双古刀、格洛克手枪、装填贤者之石子弹的重型狙击步枪","形态":[{"常态":[13],"峰值":[15],"条件":"在湮没之井服药强化硬撼龙王拟态或架设贤者之石重狙远程绝杀复苏君主时","六维":["极强","强·冥照","极强","强","强","极强"]}]},"2":{"档位":"T1","种属":"混血种｜A级顶峰水准（受老板血统强化药剂加持可短暂跨入超A皇血半龙化领域，体表覆青灰色金属龙鳞）","能力":"言灵·冥照（序列号54，扭曲周身两米内光线与气息化作隐形黑烟的顶级潜行言灵）；日本古流忍术与360度声学分身必杀刀术「刃旋岚」","武装":"破音蝴蝶银发箍、双古刀、格洛克手枪、装填贤者之石子弹的重型狙击步枪","形态":[{"常态":[13],"峰值":[15],"条件":"在湮没之井服药强化硬撼龙王拟态或架设贤者之石重狙远程绝杀复苏君主时","六维":["极强","强·冥照","极强","强","强","极强"]}]},"3":{"档位":"T1","种属":"混血种｜A级顶峰水准（受老板血统强化药剂加持可短暂跨入超A皇血半龙化领域，体表覆青灰色金属龙鳞）","能力":"言灵·冥照（序列号54，扭曲周身两米内光线与气息化作隐形黑烟的顶级潜行言灵）；日本古流忍术与360度声学分身必杀刀术「刃旋岚」","武装":"炼金名刀「天羽羽斩」与「布都御魂」、AS50重型反器材狙击步枪、血统强化药剂","形态":[{"常态":[13],"峰值":[15],"条件":"深海八千米注射强化药剂全身覆青灰龙鳞出舱斩杀五米尸守并承受尸守群围攻时","六维":["极强","强·冥照","极强","极强·龙鳞态","强","极强"]}]},"4A":{"档位":"T1","种属":"混血种｜A级顶峰水准（受老板血统强化药剂加持可短暂跨入超A皇血半龙化领域，体表覆青灰色金属龙鳞）","能力":"言灵·冥照（序列号54，扭曲周身两米内光线与气息化作隐形黑烟的顶级潜行言灵）；日本古流忍术与360度声学分身必杀刀术「刃旋岚」","武装":"双持低风阻炼金忍刀（东京深海战曾执名刀「天羽羽斩」与「布都御魂」）、八枚破音蝴蝶银发箍、格洛克手枪、AS50重型反器材狙击步枪（配第五元素「贤者之石」炼金子弹）","形态":[{"常态":[13],"峰值":[15],"条件":"开启冥照双持忍刀潜入破冰船与北冰洋冰盖猎杀巨蛇海德拉子体时","六维":["极强","强·冥照","极强","强","强","极强"]}]},"5A":{"档位":"T1","种属":"混血种｜A级顶峰水准（受老板血统强化药剂加持可短暂跨入超A皇血半龙化领域，体表覆青灰色金属龙鳞）","能力":"言灵·冥照（序列号54，扭曲周身两米内光线与气息化作隐形黑烟的顶级潜行言灵）；日本古流忍术与360度声学分身必杀刀术「刃旋岚」","武装":"双持低风阻炼金忍刀（东京深海战曾执名刀「天羽羽斩」与「布都御魂」）、八枚破音蝴蝶银发箍、格洛克手枪、AS50重型反器材狙击步枪（配第五元素「贤者之石」炼金子弹）","形态":[{"常态":[13],"峰值":[15],"条件":"开启冥照双持忍刀潜入破冰船与北冰洋冰盖猎杀巨蛇海德拉子体时","六维":["极强","强·冥照","极强","强","强","极强"]}]},"4B":{"档位":"T1","种属":"混血种｜A级顶峰水准（受老板血统强化药剂加持可短暂跨入超A皇血半龙化领域，体表覆青灰色金属龙鳞）","能力":"言灵·冥照（序列号54，扭曲周身两米内光线与气息化作隐形黑烟的顶级潜行言灵）；日本古流忍术与360度声学分身必杀刀术「刃旋岚」","武装":"双短太刀、塞满红色电动三轮车斗的军用重火力武器箱","形态":[{"常态":[13],"峰值":[15],"条件":"携满车重装炼金军火在孤城暴雨夜护航路明非冲向零号高架桥时","六维":["极强","强·冥照","极强","强","强","极强"]}]}},"零":{"0":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（曾受零号本源鲜血与北极罂粟不死洗礼改造，兼具极高精神抗性、恐怖自愈力与唤醒古龙尸骸的血脉共鸣）","能力":"1991年圣诞夜冰原绝境首次觉醒言灵·镜瞳（瞬解德什卡高射机枪构造迎战战机），旋即获零号北极罂粟之吻不死洗礼","武装":"抱着藏有北极罂粟铁盒的布袋熊「佐罗」→12.7毫米德什卡高射机枪","形态":[{"常态":[3],"峰值":[7],"条件":"初醒言灵·镜瞳操控高射机枪对决重型战机并经零号洗礼重塑躯体时","六维":["弱→中","弱→强·镜瞳初醒","中","弱→强·罂粟洗礼","强·免疫致幻","强·钻管盗枪"]}]},"1":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（曾受零号本源鲜血与北极罂粟不死洗礼改造，兼具极高精神抗性、恐怖自愈力与唤醒古龙尸骸的血脉共鸣）","能力":"言灵·镜瞳（可瞬间解析一切机械构造与言灵矩阵，当场完美复刻对手释放的高阶言灵如君焰，亦可无师自通驾驭重型战机）；克格勃体系近身关节绞杀术与重武器操控","武装":"定制纯银匕首、双持自动手枪、高精度狙击步枪；特定战役曾驾驭12.7毫米德什卡重机枪与无电控「心神」五代验证战斗机","形态":[{"常态":[12],"峰值":[13],"条件":"开启言灵·镜瞳当场复刻楚子航高危言灵·君焰三轮对轰炸毁大教堂时","六维":["强","强·复刻君焰","强","强","极强","强"]}]},"3":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（曾受零号本源鲜血与北极罂粟不死洗礼改造，兼具极高精神抗性、恐怖自愈力与唤醒古龙尸骸的血脉共鸣）","能力":"言灵·镜瞳（可瞬间解析一切机械构造与言灵矩阵，当场完美复刻对手释放的高阶言灵如君焰，亦可无师自通驾驭重型战机）；克格勃体系近身关节绞杀术与重武器操控","武装":"定制双枪与纯银短匕、日本防卫省无电控五代验证机「心神」","形态":[{"常态":[13],"峰值":[13],"条件":"以镜瞳瞬解无电控心神战机气动结构在万米高空拉出眼镜蛇机动贴脸齐射新白王时","六维":["极强","强·镜瞳瞬解战机","极强·空战极境","强","极强","极强"]}]},"4A":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（曾受零号本源鲜血与北极罂粟不死洗礼改造，兼具极高精神抗性、恐怖自愈力与唤醒古龙尸骸的血脉共鸣）","能力":"言灵·镜瞳（可瞬间解析一切机械构造与言灵矩阵，当场完美复刻对手释放的高阶言灵如君焰，亦可无师自通驾驭重型战机）；克格勃体系近身关节绞杀术与重武器操控","武装":"定制纯银匕首、双持自动手枪、高精度狙击步枪；特定战役曾驾驭12.7毫米德什卡重机枪与无电控「心神」五代验证战斗机","形态":[{"常态":[12],"峰值":[13],"条件":"调动镜瞳与克格勃暗杀术执行秘密清障任务时","六维":["极强","强","强","强","极强","极强"]}]},"5A":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（曾受零号本源鲜血与北极罂粟不死洗礼改造，兼具极高精神抗性、恐怖自愈力与唤醒古龙尸骸的血脉共鸣）","能力":"言灵·镜瞳（可瞬间解析一切机械构造与言灵矩阵，当场完美复刻对手释放的高阶言灵如君焰，亦可无师自通驾驭重型战机）；克格勃体系近身关节绞杀术与重武器操控","武装":"定制纯银匕首、双持自动手枪、高精度狙击步枪；特定战役曾驾驭12.7毫米德什卡重机枪与无电控「心神」五代验证战斗机","形态":[{"常态":[13],"峰值":[15],"条件":"在023号城防空洞深槽以血脉共鸣唤醒脑死亡残翼黑龙喷吐极寒冰焰冻结蜘蛛魔人真布宁时","六维":["极强","极强·镜瞳与唤龙共鸣","强","强","极强","极强"]}]},"4B":{"档位":"T1","种属":"混血种｜卡塞尔学院评级A级（曾受零号本源鲜血与北极罂粟不死洗礼改造，兼具极高精神抗性、恐怖自愈力与唤醒古龙尸骸的血脉共鸣）","能力":"言灵·镜瞳（可瞬间解析一切机械构造与言灵矩阵，当场完美复刻对手释放的高阶言灵如君焰，亦可无师自通驾驭重型战机）；克格勃体系近身关节绞杀术与重武器操控","武装":"高精度消音狙击步枪与近战短刃","形态":[{"常态":[12],"峰值":[13],"条件":"开启镜瞳在里约暴雨铁皮屋顶超远距精准狙杀封锁公猪尼奥退路时","六维":["极强","强","强","强","极强","极强"]}]}},"苏恩曦":{"1":{"档位":"T1","种属":"混血种｜高纯度精神演算型血统（三岁即具超常早熟心智，纯正面肉搏体能偏弱但大脑算力冠绝当世）","能力":"言灵·天演（序列号66，精神系顶级逻辑与概率推演言灵，可在瞬息间完成海量金融博弈、地震海啸坐标、尼伯龙根风眼及敌人心理破绽的超高速建模）","武装":"多屏卫星加密终端、无限额瑞士银行本票簿、防身用格洛克手枪与短管霰弹枪（必要时配贤者之石特制弹药）","形态":[{"常态":[5],"峰值":[5],"条件":"开启言灵·天演瞬破青铜与火之王非金属弱点并统筹北京三千混血种棋局时","六维":["弱","强·天演推演","中","弱","极强","极强"]}]},"2":{"档位":"T1","种属":"混血种｜高纯度精神演算型血统（三岁即具超常早熟心智，纯正面肉搏体能偏弱但大脑算力冠绝当世）","能力":"言灵·天演（序列号66，精神系顶级逻辑与概率推演言灵，可在瞬息间完成海量金融博弈、地震海啸坐标、尼伯龙根风眼及敌人心理破绽的超高速建模）","武装":"多屏卫星加密终端、无限额瑞士银行本票簿、防身用格洛克手枪与短管霰弹枪（必要时配贤者之石特制弹药）","形态":[{"常态":[5],"峰值":[5],"条件":"开启言灵·天演瞬破青铜与火之王非金属弱点并统筹北京三千混血种棋局时","六维":["弱","强·天演推演","中","弱","极强","极强"]}]},"3":{"档位":"T1","种属":"混血种｜高纯度精神演算型血统（三岁即具超常早熟心智，纯正面肉搏体能偏弱但大脑算力冠绝当世）","能力":"言灵·天演（序列号66，精神系顶级逻辑与概率推演言灵，可在瞬息间完成海量金融博弈、地震海啸坐标、尼伯龙根风眼及敌人心理破绽的超高速建模）","武装":"多屏卫星加密终端、无限额瑞士银行本票簿、防身用格洛克手枪与短管霰弹枪（必要时配贤者之石特制弹药）","形态":[{"常态":[5],"峰值":[5],"条件":"以言灵·天演精准测算日本海沟火山喷发与海啸抵达分秒并斥巨资解围高天原时","六维":["弱","强·天演测海啸","中","弱","极强","极强"]}]},"4A":{"档位":"T1","种属":"混血种｜高纯度精神演算型血统（三岁即具超常早熟心智，纯正面肉搏体能偏弱但大脑算力冠绝当世）","能力":"言灵·天演（序列号66，精神系顶级逻辑与概率推演言灵，可在瞬息间完成海量金融博弈、地震海啸坐标、尼伯龙根风眼及敌人心理破绽的超高速建模）","武装":"多屏卫星加密终端、无限额瑞士银行本票簿、防身用格洛克手枪与短管霰弹枪（必要时配贤者之石特制弹药）","形态":[{"常态":[5],"峰值":[5],"条件":"操盘百亿跨国暗金流为逃亡预案铺设安全通道时","六维":["弱","强·天演","中","弱","极强","极强"]}]},"5A":{"档位":"T1","种属":"混血种｜高纯度精神演算型血统（三岁即具超常早熟心智，纯正面肉搏体能偏弱但大脑算力冠绝当世）","能力":"言灵·天演（序列号66，精神系顶级逻辑与概率推演言灵，可在瞬息间完成海量金融博弈、地震海啸坐标、尼伯龙根风眼及敌人心理破绽的超高速建模）","武装":"防身手枪、抢夺自格鲁乌士兵的自动步枪与屏蔽衣","形态":[{"常态":[5],"峰值":[5],"条件":"在023号城地堡挟制蜕生态奥金涅茨、诛心击溃真布宁并算破尼伯龙根旋风风眼时","六维":["弱","强·天演破阵","中","弱","极强·诛心破防","极强"]}]},"4B":{"档位":"T1","种属":"混血种｜高纯度精神演算型血统（三岁即具超常早熟心智，纯正面肉搏体能偏弱但大脑算力冠绝当世）","能力":"言灵·天演（序列号66，精神系顶级逻辑与概率推演言灵，可在瞬息间完成海量金融博弈、地震海啸坐标、尼伯龙根风眼及敌人心理破绽的超高速建模）","武装":"多屏卫星加密终端、无限额瑞士银行本票簿、防身用格洛克手枪与短管霰弹枪（必要时配贤者之石特制弹药）","形态":[{"常态":[5],"峰值":[5],"条件":"统筹孤城外围情报网并与酒德麻衣、芬格尔汇合支援高架桥决战时","六维":["弱","强·天演","中","弱","极强","极强"]}]}},"亚历山大·布宁":{"4A":{"档位":"T1","种属":"混血种／龙血血清改造体（幕后本体为注射超级战士与古龙浓缩血清永驻青春的初代苏联队长；台前傀儡为被严禁接触血清而自然衰老眼盲的克隆替身，绝境饮血亦可发生高阶龙化畸变）","能力":"苏联「关于神的研究」浓缩龙血血清再生术、023号城地堡智能安防芯片主控权及龙血亚种「地狱犬」群统御权；饮下龙蜘蛛黄金圣浆后可畸变为八刃狂战的蜘蛛魔人形态","武装":"莫斯科庄园SAM-6防空导弹阵地与T-64主战坦克、苏联领袖级防弹豪华专列、023号城托卡马克聚变堆防空洞武装网；近战可夺使炼金名刀与骨爪利刃","形态":[{"常态":[14],"峰值":[14],"条件":"注射初代苏联队长与古龙浓缩血清维持青年巅峰体魄与再生力时","六维":["强","中","强","极强","强","极强"]}]},"5A":{"档位":"T1","种属":"混血种／龙血血清改造体（幕后本体为注射超级战士与古龙浓缩血清永驻青春的初代苏联队长；台前傀儡为被严禁接触血清而自然衰老眼盲的克隆替身，绝境饮血亦可发生高阶龙化畸变）","能力":"苏联「关于神的研究」浓缩龙血血清再生术、023号城地堡智能安防芯片主控权及龙血亚种「地狱犬」群统御权；饮下龙蜘蛛黄金圣浆后可畸变为八刃狂战的蜘蛛魔人形态","武装":"莫斯科庄园SAM-6防空导弹阵地与T-64主战坦克、苏联领袖级防弹豪华专列、023号城托卡马克聚变堆防空洞武装网；近战可夺使炼金名刀与骨爪利刃","形态":[{"常态":[1],"峰值":[18],"条件":"濒死浸染龙血畸变后仍残留人性意识爬起牵制敌人护佑同伴时","六维":["弱→极强","弱","弱→强","弱→极强","强·军工防线","极强"]},{"常态":[14],"峰值":[18],"条件":"割喉吸干次代种级龙蜘蛛克里斯廷娜残血与黄金圣浆畸变为多刃蜘蛛魔人时","六维":["极强·多刃狂战","中","极强","极强·接枪榴弹","强","强"]}]}},"赫尔佐格":{"0":{"档位":"T1","种属":"混血种｜原本体评级C级高阶（具极寒耐受混血体魄；饮下古龙胎血可短暂踏入A级绝顶龙骨态，最终在红井抽干上杉绘梨衣白王胎血换血蜕变为新生代「白王」）","能力":"脑桥分裂手术与黑色木梆声波深度催眠术、克格勃特工暗杀术与日本神道无念流双刀术；蜕变新白王后执掌精神元素主权与无吟唱引动天地火山海啸及高阶毁灭言灵群","武装":"马卡洛夫手枪（装填钢芯弹）、微声工程爆雷、环形激光切割器与米-26重型直升机编队","形态":[{"常态":[6],"峰值":[6],"条件":"燃起黄金瞳抵近背刺射杀老博士并指挥破冰船激光挖取白王龙茧时","六维":["中·克格勃军体","弱","中","中·极寒耐受","强·窃取脑桥与木梆技术","极强·黑吃黑灭口"]}]},"3":{"档位":"T1","种属":"混血种｜原本体评级C级高阶（具极寒耐受混血体魄；饮下古龙胎血可短暂踏入A级绝顶龙骨态，最终在红井抽干上杉绘梨衣白王胎血换血蜕变为新生代「白王」）","能力":"脑桥分裂手术与黑色木梆声波深度催眠术、克格勃特工暗杀术与日本神道无念流双刀术；蜕变新白王后执掌精神元素主权与无吟唱引动天地火山海啸及高阶毁灭言灵群","武装":"日本白鞘长刀与短怀剑、黑色木梆与铜铃、列宁号古龙胎血药剂","形态":[{"常态":[6],"峰值":[14],"条件":"东京塔夜战饮下古龙胎血开启龙骨锁定与神道无念流克格勃双刀术演苦肉计时","六维":["强·双刀合流","中","强","强·古龙血瞬愈","极强·木梆替身群","极强·双簧控局"]},{"常态":[27],"峰值":[28],"条件":"彻底换血升空操控天地火山海啸并挥动天丛云重创对手时","六维":["极强·天丛云神剑","极强·无吟唱天灾","极强","极强·白王圣鳞","极强","中·狂妄轻敌"]}]}},"冯·施耐德":{"0":{"档位":"T1","种属":"混血种｜卡塞尔学院原评级A级（2002年格陵兰深海吸入混有古龙血的极寒吐息，切除三分之二呼吸道，体内残留十万分之一古龙血异变活性，心脏贯刀亦可无痛瞬愈）","能力":"高危攻击型言灵（早年曾因言灵过于危险遭秘党短期隔离，格陵兰重残后极少亲自吟诵，转为古龙血异常自愈体质与铁血特种战术指挥）","武装":"俄制APS水下突击步枪与防寒潜水装具（事发时尚未佩戴氧气面罩）","形态":[{"常态":[8],"峰值":[12],"条件":"未受重残前无护具孤身潜入170米过冷冰海盲射重创复苏古龙幼体时","六维":["强","强","强","中","强·龙文专精","强"]}]},"1":{"档位":"T1","种属":"混血种｜卡塞尔学院原评级A级（2002年格陵兰深海吸入混有古龙血的极寒吐息，切除三分之二呼吸道，体内残留十万分之一古龙血异变活性，心脏贯刀亦可无痛瞬愈）","能力":"高危攻击型言灵（早年曾因言灵过于危险遭秘党短期隔离，格陵兰重残后极少亲自吟诵，转为古龙血异常自愈体质与铁血特种战术指挥）","武装":"随身拖行的医用纯氧钢瓶小车与黑色输气呼吸面罩、执行部最高外勤指挥终端；壮年完好期精通俄制APS水下突击步枪与特种枪械","形态":[{"常态":[8],"峰值":[8],"条件":"依托古龙血贯心瞬愈体质昼夜不休统筹跨洋猎龙战役时","六维":["中","中","弱","极强·贯心自愈","强","极强"]}]},"2":{"档位":"T1","种属":"混血种｜卡塞尔学院原评级A级（2002年格陵兰深海吸入混有古龙血的极寒吐息，切除三分之二呼吸道，体内残留十万分之一古龙血异变活性，心脏贯刀亦可无痛瞬愈）","能力":"高危攻击型言灵（早年曾因言灵过于危险遭秘党短期隔离，格陵兰重残后极少亲自吟诵，转为古龙血异常自愈体质与铁血特种战术指挥）","武装":"随身拖行的医用纯氧钢瓶小车与黑色输气呼吸面罩、执行部最高外勤指挥终端；壮年完好期精通俄制APS水下突击步枪与特种枪械","形态":[{"常态":[8],"峰值":[8],"条件":"依托古龙血贯心瞬愈体质昼夜不休统筹跨洋猎龙战役时","六维":["中","中","弱","极强·贯心自愈","强","极强"]}]},"3":{"档位":"T1","种属":"混血种｜卡塞尔学院原评级A级（2002年格陵兰深海吸入混有古龙血的极寒吐息，切除三分之二呼吸道，体内残留十万分之一古龙血异变活性，心脏贯刀亦可无痛瞬愈）","能力":"高危攻击型言灵（早年曾因言灵过于危险遭秘党短期隔离，格陵兰重残后极少亲自吟诵，转为古龙血异常自愈体质与铁血特种战术指挥）","武装":"随身拖行的医用纯氧钢瓶小车与黑色输气呼吸面罩、执行部最高外勤指挥终端；壮年完好期精通俄制APS水下突击步枪与特种枪械","形态":[{"常态":[8],"峰值":[8],"条件":"依托古龙血贯心瞬愈体质昼夜不休统筹跨洋猎龙战役时","六维":["中","中","弱","极强·贯心自愈","强","极强"]}]},"4A":{"档位":"T1","种属":"混血种｜卡塞尔学院原评级A级（2002年格陵兰深海吸入混有古龙血的极寒吐息，切除三分之二呼吸道，体内残留十万分之一古龙血异变活性，心脏贯刀亦可无痛瞬愈）","能力":"高危攻击型言灵（早年曾因言灵过于危险遭秘党短期隔离，格陵兰重残后极少亲自吟诵，转为古龙血异常自愈体质与铁血特种战术指挥）","武装":"氧气钢瓶推车、Yamal号核动力破冰船重装炼金鱼雷与外勤精锐指挥权","形态":[{"常态":[8],"峰值":[8],"条件":"顶着极寒冰风亲率破冰船队深入北冰洋纳粹井与冰盖围猎利维坦及海德拉时","六维":["中","中","弱","极强","强","极强"]}]},"5A":{"档位":"T1","种属":"混血种｜卡塞尔学院原评级A级（2002年格陵兰深海吸入混有古龙血的极寒吐息，切除三分之二呼吸道，体内残留十万分之一古龙血异变活性，心脏贯刀亦可无痛瞬愈）","能力":"高危攻击型言灵（早年曾因言灵过于危险遭秘党短期隔离，格陵兰重残后极少亲自吟诵，转为古龙血异常自愈体质与铁血特种战术指挥）","武装":"氧气钢瓶推车、Yamal号核动力破冰船重装炼金鱼雷与外勤精锐指挥权","形态":[{"常态":[8],"峰值":[8],"条件":"顶着极寒冰风亲率破冰船队深入北冰洋纳粹井与冰盖围猎利维坦及海德拉时","六维":["中","中","弱","极强","强","极强"]}]},"4B":{"档位":"T1","种属":"混血种｜卡塞尔学院原评级A级（2002年格陵兰深海吸入混有古龙血的极寒吐息，切除三分之二呼吸道，体内残留十万分之一古龙血异变活性，心脏贯刀亦可无痛瞬愈）","能力":"高危攻击型言灵（早年曾因言灵过于危险遭秘党短期隔离，格陵兰重残后极少亲自吟诵，转为古龙血异常自愈体质与铁血特种战术指挥）","武装":"随身拖行的医用纯氧钢瓶小车与黑色输气呼吸面罩、执行部最高外勤指挥终端；壮年完好期精通俄制APS水下突击步枪与特种枪械","形态":[{"常态":[8],"峰值":[8],"条件":"连线校董会与副校长统筹北极之墟空中驰援与核威慑备战时","六维":["中","中","弱","极强","强","极强"]}]}},"乌鸦":{"0":{"档位":"T1","种属":"混血种｜蛇岐八家执行局精锐级（血统处于B级高阶至极限区间，缺乏皇血神威却拥有极顽强的街头求生与死战韧性）","能力":"中低阶辅助强化言灵与日本极道近战枪斗术、刑讯追踪及重火力爆破战术","武装":"反捆双弹匣的袖珍乌兹冲锋枪（装填水银爆裂弹）、日本武士刀、燃烧弹与黑道本家定制防割西装","形态":[{"常态":[8],"峰值":[9],"条件":"须弥座暴雨夜与源氏重工保卫战中持水银冲锋枪死守绞盘阻击尸守狂潮时","六维":["中","弱","中","中","中","强"]}]},"3":{"档位":"T1","种属":"混血种｜蛇岐八家执行局精锐级（血统处于B级高阶至极限区间，缺乏皇血神威却拥有极顽强的街头求生与死战韧性）","能力":"中低阶辅助强化言灵与日本极道近战枪斗术、刑讯追踪及重火力爆破战术","武装":"反捆双弹匣的袖珍乌兹冲锋枪（装填水银爆裂弹）、日本武士刀、燃烧弹与黑道本家定制防割西装","形态":[{"常态":[8],"峰值":[9],"条件":"须弥座暴雨夜与源氏重工保卫战中持水银冲锋枪死守绞盘阻击尸守狂潮时","六维":["中","弱","中","中","中","强"]}]},"5A":{"档位":"T1","种属":"混血种｜蛇岐八家执行局精锐级（血统处于B级高阶至极限区间，缺乏皇血神威却拥有极顽强的街头求生与死战韧性）","能力":"中低阶辅助强化言灵与日本极道近战枪斗术、刑讯追踪及重火力爆破战术","武装":"袖珍冲锋枪、十六支20毫米反器材重狙伏击阵指挥权与大红色敞篷跑车","形态":[{"常态":[8],"峰值":[9],"条件":"海边决战硬吃时间零折刀重创仍死死抱住藤原信之介引爆绝杀同坠沧海时","六维":["强·以命搏命","弱","中","强·死战意志","中","极强·双面周旋"]}]}},"诺玛":{"1":{"档位":"T1","种属":"炼金矩阵与现代超算结合的双重人工智能（无常规血肉之躯，主机深藏卡塞尔图书馆地下五十米六层防爆蜂巢阵列，内嵌龙族精神炼金回路）","能力":"全球数千秘密情报网关与卫星监控劫持权；唤醒EVA战争人格时算力功率飙升至800%、浮点运算提速1200倍，具备跨洋断电与国家级防火墙撕裂能力","武装":"地下主机室几十万伏高压静电防线、磁性金属短棍迎宾防卫傀儡「Adams」、全球战略轰炸机空投补给调度权，以及天基动能轨道武器「达摩克利斯之剑（天谴）」火控锁","形态":[{"常态":[4],"峰值":[12],"条件":"全盛唤醒EVA撕裂辉夜姬国家级防火墙、劫持卫星轰炸机空投装备并接管天谴轨道武器火控时","六维":["弱","弱","极强·全球瞬达","强","极强","极强"]}]},"2":{"档位":"T1","种属":"炼金矩阵与现代超算结合的双重人工智能（无常规血肉之躯，主机深藏卡塞尔图书馆地下五十米六层防爆蜂巢阵列，内嵌龙族精神炼金回路）","能力":"全球数千秘密情报网关与卫星监控劫持权；唤醒EVA战争人格时算力功率飙升至800%、浮点运算提速1200倍，具备跨洋断电与国家级防火墙撕裂能力","武装":"地下主机室几十万伏高压静电防线、磁性金属短棍迎宾防卫傀儡「Adams」、全球战略轰炸机空投补给调度权，以及天基动能轨道武器「达摩克利斯之剑（天谴）」火控锁","形态":[{"常态":[4],"峰值":[12],"条件":"全盛唤醒EVA撕裂辉夜姬国家级防火墙、劫持卫星轰炸机空投装备并接管天谴轨道武器火控时","六维":["弱","弱","极强·全球瞬达","强","极强","极强"]}]},"3":{"档位":"T1","种属":"炼金矩阵与现代超算结合的双重人工智能（无常规血肉之躯，主机深藏卡塞尔图书馆地下五十米六层防爆蜂巢阵列，内嵌龙族精神炼金回路）","能力":"全球数千秘密情报网关与卫星监控劫持权；唤醒EVA战争人格时算力功率飙升至800%、浮点运算提速1200倍，具备跨洋断电与国家级防火墙撕裂能力","武装":"地下主机室几十万伏高压静电防线、磁性金属短棍迎宾防卫傀儡「Adams」、全球战略轰炸机空投补给调度权，以及天基动能轨道武器「达摩克利斯之剑（天谴）」火控锁","形态":[{"常态":[4],"峰值":[12],"条件":"全盛唤醒EVA撕裂辉夜姬国家级防火墙、劫持卫星轰炸机空投装备并接管天谴轨道武器火控时","六维":["弱","弱","极强·全球瞬达","强","极强","极强"]}]},"4A":{"档位":"T1","种属":"炼金矩阵与现代超算结合的双重人工智能（无常规血肉之躯，主机深藏卡塞尔图书馆地下五十米六层防爆蜂巢阵列，内嵌龙族精神炼金回路）","能力":"全球数千秘密情报网关与卫星监控劫持权；唤醒EVA战争人格时算力功率飙升至800%、浮点运算提速1200倍，具备跨洋断电与国家级防火墙撕裂能力","武装":"地下主机室几十万伏高压静电防线、磁性金属短棍迎宾防卫傀儡「Adams」、全球战略轰炸机空投补给调度权，以及天基动能轨道武器「达摩克利斯之剑（天谴）」火控锁","形态":[{"常态":[4],"峰值":[12],"条件":"逐帧全息复原昂热冰窖遇袭现场并统筹全球分部及北冰洋远征通讯网时","六维":["弱","弱","极强","强","极强","极强"]}]},"5A":{"档位":"T1","种属":"炼金矩阵与现代超算结合的双重人工智能（无常规血肉之躯，主机深藏卡塞尔图书馆地下五十米六层防爆蜂巢阵列，内嵌龙族精神炼金回路）","能力":"全球数千秘密情报网关与卫星监控劫持权；唤醒EVA战争人格时算力功率飙升至800%、浮点运算提速1200倍，具备跨洋断电与国家级防火墙撕裂能力","武装":"地下主机室几十万伏高压静电防线、磁性金属短棍迎宾防卫傀儡「Adams」、全球战略轰炸机空投补给调度权，以及天基动能轨道武器「达摩克利斯之剑（天谴）」火控锁","形态":[{"常态":[4],"峰值":[12],"条件":"逐帧全息复原昂热冰窖遇袭现场并统筹全球分部及北冰洋远征通讯网时","六维":["弱","弱","极强","强","极强","极强"]}]},"4B":{"档位":"T1","种属":"炼金矩阵与现代超算结合的双重人工智能（无常规血肉之躯，主机深藏卡塞尔图书馆地下五十米六层防爆蜂巢阵列，内嵌龙族精神炼金回路）","能力":"全球数千秘密情报网关与卫星监控劫持权；唤醒EVA战争人格时算力功率飙升至800%、浮点运算提速1200倍，具备跨洋断电与国家级防火墙撕裂能力","武装":"地下主机室几十万伏高压静电防线、磁性金属短棍迎宾防卫傀儡「Adams」、全球战略轰炸机空投补给调度权，以及天基动能轨道武器「达摩克利斯之剑（天谴）」火控锁","形态":[{"常态":[4],"峰值":[12],"条件":"于加图索群青殿构建跨洲实时全息会议及高拟真历史现场复原投影时","六维":["弱","弱","极强","强","极强","极强"]}]}},"源稚女":{"0":{"档位":"T1","种属":"超级混血种「恶鬼」（与正统皇血兄长源稚生互为光影镜像体，体内“鬼”血毒性超越一切猛鬼众基因进化药，生饮整盒终极进化药亦不会死侍化，受木梆声切换双人格）","能力":"言灵·梦貘雏形（凭歌舞令神社数十名少女陷入群体迷幻）；饮进化药烈酒后觉醒死侍级攀墙体魄","武装":"鹿取神社麻布白狩衣、口含暗杀薄刀片","形态":[{"常态":[4,12],"峰值":[15],"条件":"深山夜饮高浓度进化药烈酒彻底唤醒恶鬼副人格并施展梦貘歌舞迷幻时","六维":["弱→强","弱→强·梦貘初醒","弱→强","弱→强·耐受毒药","强·歌舞魅惑","弱"]}]},"3":{"档位":"T1","种属":"超级混血种「恶鬼」（与正统皇血兄长源稚生互为光影镜像体，体内“鬼”血毒性超越一切猛鬼众基因进化药，生饮整盒终极进化药亦不会死侍化，受木梆声切换双人格）","能力":"言灵·梦貘（高阶精神侵蚀与幻境构筑言灵，凭歌声、眼神或一吻即可拉人坠入噩梦与深度催眠）；日本传统歌舞伎身段融合极速居合刀术","武装":"樱红色刀鞘长刀、双管水银钢珠霰弹枪、整盒十二阶「莫洛托夫鸡尾酒」进化药","形态":[{"常态":[15],"峰值":[18],"条件":"木梆与积年进化药全面催化白发完全恶鬼化、无视王权洞穿皇血龙骨并连斩初生八岐大蛇四首时","六维":["极强","极强·梦貘","极强","极强","极强","强·设局弑师"]},{"常态":[4],"峰值":[18],"条件":"红井底受赫尔佐格木梆强制唤醒白发鬼躯斩杀八岐大蛇与重创兄长，旋即夺回本心织就梦貘幻境时","六维":["弱·本心握刀无力","强·临终温情梦貘","弱","弱","极强·法国海滩幻梦","弱"]}]}},"上杉绘梨衣":{"3":{"档位":"T1","种属":"超级混血种／准白王容器血裔（血统纯度无限逼近纯血龙王，无法像常人般收束龙威，一旦开口说话即会化作不可抗拒的毁灭龙文，故终年保持缄默）","能力":"言灵·审判（序列号111，精神与切割法则结合的至高杀伐言灵，无需剑术章法即可对领域内万物下达绝对“死亡”与“斩断”敕令，全力爆发可凝一公里冰十字枪或抹平整座东京都市圈）；无需言灵即可穿透多层楼板的超凡视听感知与死侍血脉臣服威压","武装":"樱红色刀鞘炼金长刀（仅作导引言灵·审判的玩具铅笔刀般挥使）、随身携带的空白写字小本子与铅笔、橡皮小黄鸭与PSP掌机","形态":[{"常态":[4],"峰值":[22],"条件":"开口或挥指全力释放至高杀伐言灵·审判降下范围死亡裁决时","六维":["弱·无格斗技巧","极强·审判灭城","中·野兽轻跃","弱·畏木梆且需洗血","极强·龙威慑百鬼","弱·孩童心智"]}]}},"夏弥":{"0":{"档位":"T1","种属":"纯血龙族·初代种（四大君主之大地与山之王，掌握完美人类少女拟态与记忆抹除神术，兼具极致大地力场与风系拟态言灵）","能力":"拟态表层言灵·风王之瞳（序列号74，操控旋风浮空与风刃）；君主本源权柄涵盖洞察万物结构死穴的「眼」、超三十五米强电磁金属风暴领域、熔铸万钧钢铁的「天地为炉」，以及与双生兄长吞噬合一化作双生神格「海拉」的终极法则","武装":"人类拟态期常手拎保温汤桶或装备部讨来的喷火打火机；解放龙躯或亚成体托管态可凝生结晶黑骨刃、熔铸四五米巨型斩舰重刀或自宿主肩胛抽出双骨刀","形态":[{"常态":[24],"峰值":[24],"条件":"随时可解放完全体大地与山之王真身或施展高阶精神记忆抹除术时","六维":["极强","极强","极强","极强","极强·精准抹忆","极强"]}]},"2":{"档位":"T1","种属":"纯血龙族·初代种（四大君主之大地与山之王，掌握完美人类少女拟态与记忆抹除神术，兼具极致大地力场与风系拟态言灵）","能力":"对外仅显露言灵·风王之瞳（序列号74）；暗夜潜入湮没之井时曾短暂动用龙王心血与局部龙化骨刃","武装":"人类拟态期常手拎保温汤桶或装备部讨来的喷火打火机；解放龙躯或亚成体托管态可凝生结晶黑骨刃、熔铸四五米巨型斩舰重刀或自宿主肩胛抽出双骨刀","形态":[{"常态":[21],"峰值":[24],"条件":"暗夜黑衣潜入湮没之井局部龙化竖起青灰铁鳞并蒸干千吨水银大阵时","六维":["强·灵巧柔术","强·风王之瞳","极强·御风浮空","弱·人类肉身脆弱","极强·翠玉录博学","极强·卧底诱导"]},{"常态":[24],"峰值":[26],"条件":"于尼伯龙根主场完全展露初代种雌龙真身碾压三度暴血混血种时","六维":["极强","极强","极强","极强","极强","强"]}]},"5A":{"档位":"T1","种属":"纯血龙族·初代种（四大君主之大地与山之王，掌握完美人类少女拟态与记忆抹除神术，兼具极致大地力场与风系拟态言灵）","能力":"拟态表层言灵·风王之瞳（序列号74，操控旋风浮空与风刃）；君主本源权柄涵盖洞察万物结构死穴的「眼」、超三十五米强电磁金属风暴领域、熔铸万钧钢铁的「天地为炉」，以及与双生兄长吞噬合一化作双生神格「海拉」的终极法则","武装":"人类拟态期常手拎保温汤桶或装备部讨来的喷火打火机；解放龙躯或亚成体托管态可凝生结晶黑骨刃、熔铸四五米巨型斩舰重刀或自宿主肩胛抽出双骨刀","形态":[{"常态":[22],"峰值":[22],"条件":"感应低阶次代种吸食楚子航鲜血僭越时化作赤金巨蛇精神天火焚烧反噬对手时","六维":["弱·无独立实体","极强·君主血脉天火","中","极强·寄宿龙骨","极强·焚魂威压","中"]}]},"4B":{"档位":"T1","种属":"纯血龙族·初代种（四大君主之大地与山之王，掌握完美人类少女拟态与记忆抹除神术，兼具极致大地力场与风系拟态言灵）","能力":"君主炼金言灵·天地为炉（熔铸船体钢铁断刃化作四五米斩舰巨刀），并可将两米亮红鳞甲亚成体龙躯托管给楚子航拔出村雨村正双骨刀","武装":"人类拟态期常手拎保温汤桶或装备部讨来的喷火打火机；解放龙躯或亚成体托管态可凝生结晶黑骨刃、熔铸四五米巨型斩舰重刀或自宿主肩胛抽出双骨刀","形态":[{"常态":[23],"峰值":[23],"条件":"解放两米亮红鳞甲亚成体龙躯施展天地为炉拆船并与楚子航人龙合体迎战麦卡伦与奥丁时","六维":["极强·巨刃拆船","极强·天地为炉","极强","极强","极强","极强·双魂默契"]}]}},"矢吹樱":{"0":{"档位":"T1","种属":"混血种｜B级极限至A级初阶水准（幼年于战地绝境无师自通觉醒控风血统，经风魔家严苛忍术训练）","能力":"言灵·阴流（风系精密操控言灵，虽无狂暴飓风威力，却能精确掌控直径二十米内每一缕微风轨迹，御使数十枚轻薄刀片绕过重甲死角切割敌手）；日本忍术人格伪装台本（练有数十套截然不同的拟态人格）与无声暗杀术","武装":"战地拾取的碎玻璃铁片→神社擦拭保养的旧日本刀与忍具薄刃","形态":[{"常态":[6,9],"峰值":[9],"条件":"以天生言灵·阴流操控微风驱动薄铁片无声暗杀武装强敌时","六维":["中→强","中→强·阴流","强","弱→中","中","强"]}]},"3":{"档位":"T1","种属":"混血种｜B级极限至A级初阶水准（幼年于战地绝境无师自通觉醒控风血统，经风魔家严苛忍术训练）","能力":"言灵·阴流（风系精密操控言灵，虽无狂暴飓风威力，却能精确掌控直径二十米内每一缕微风轨迹，御使数十枚轻薄刀片绕过重甲死角切割敌手）；日本忍术人格伪装台本（练有数十套截然不同的拟态人格）与无声暗杀术","武装":"混编金属丝黑丝连身甲胄、数十枚0.1秒致死纳米神经毒蝴蝶薄刃、樱红色刀鞘长刀","形态":[{"常态":[9],"峰值":[11],"条件":"于东京塔250米高空跃出铁塔借狂风极限催动言灵·阴流绞杀王将替身时","六维":["强","强·阴流极境","极强","中","强·十三号人格台本","极强"]}]}},"曼施坦因":{"0":{"档位":"T1","种属":"混血种｜卡塞尔学院评级B级（继承炼金宗师弗拉梅尔血脉，早年曾因混血异类特征吃过隔离之苦，精神感知领域极其宽广）","能力":"言灵·蛇（序列号19，释放无数无形电信号活灵在空气与水体中索敌并构建超远距精神心灵通讯网，其探测半径高达执行部精锐叶胜的三倍）；精通龙族历史病理学（如古埃及混血种脑叶切除术考据）与战场指挥","武装":"随身计账本与风纪处分单、怀表式终端、木烟斗；外勤指挥时依托摩尼亚赫号或图书馆中央控制室全套炼金通讯阵列","形态":[{"常态":[7],"峰值":[8],"条件":"展开言灵·蛇协助校园风纪管控与安全警戒时","六维":["弱","强·言灵蛇","弱","中","强","中"]}]},"1":{"档位":"T1","种属":"混血种｜卡塞尔学院评级B级（继承炼金宗师弗拉梅尔血脉，早年曾因混血异类特征吃过隔离之苦，精神感知领域极其宽广）","能力":"言灵·蛇（序列号19，释放无数无形电信号活灵在空气与水体中索敌并构建超远距精神心灵通讯网，其探测半径高达执行部精锐叶胜的三倍）；精通龙族历史病理学（如古埃及混血种脑叶切除术考据）与战场指挥","武装":"随身计账本与风纪处分单、怀表式终端、木烟斗；外勤指挥时依托摩尼亚赫号或图书馆中央控制室全套炼金通讯阵列","形态":[{"常态":[7],"峰值":[8],"条件":"入侵夜全校释放三倍范围言灵·蛇索敌及三峡除夕超频构建跨水底通讯网至力竭虚脱时","六维":["弱","强·超频言灵蛇","弱","中","强","强"]}]},"2":{"档位":"T1","种属":"混血种｜卡塞尔学院评级B级（继承炼金宗师弗拉梅尔血脉，早年曾因混血异类特征吃过隔离之苦，精神感知领域极其宽广）","能力":"言灵·蛇（序列号19，释放无数无形电信号活灵在空气与水体中索敌并构建超远距精神心灵通讯网，其探测半径高达执行部精锐叶胜的三倍）；精通龙族历史病理学（如古埃及混血种脑叶切除术考据）与战场指挥","武装":"随身计账本与风纪处分单、怀表式终端、木烟斗；外勤指挥时依托摩尼亚赫号或图书馆中央控制室全套炼金通讯阵列","形态":[{"常态":[7],"峰值":[8],"条件":"入侵夜全校释放三倍范围言灵·蛇索敌及三峡除夕超频构建跨水底通讯网至力竭虚脱时","六维":["弱","强·超频言灵蛇","弱","中","强","强"]}]},"3":{"档位":"T1","种属":"混血种｜卡塞尔学院评级B级（继承炼金宗师弗拉梅尔血脉，早年曾因混血异类特征吃过隔离之苦，精神感知领域极其宽广）","能力":"言灵·蛇（序列号19，释放无数无形电信号活灵在空气与水体中索敌并构建超远距精神心灵通讯网，其探测半径高达执行部精锐叶胜的三倍）；精通龙族历史病理学（如古埃及混血种脑叶切除术考据）与战场指挥","武装":"随身计账本与风纪处分单、怀表式终端、木烟斗；外勤指挥时依托摩尼亚赫号或图书馆中央控制室全套炼金通讯阵列","形态":[{"常态":[7],"峰值":[8],"条件":"入侵夜全校释放三倍范围言灵·蛇索敌及三峡除夕超频构建跨水底通讯网至力竭虚脱时","六维":["弱","强·超频言灵蛇","弱","中","强","强"]}]},"5A":{"档位":"T1","种属":"混血种｜卡塞尔学院评级B级（继承炼金宗师弗拉梅尔血脉，早年曾因混血异类特征吃过隔离之苦，精神感知领域极其宽广）","能力":"言灵·蛇（序列号19，释放无数无形电信号活灵在空气与水体中索敌并构建超远距精神心灵通讯网，其探测半径高达执行部精锐叶胜的三倍）；精通龙族历史病理学（如古埃及混血种脑叶切除术考据）与战场指挥","武装":"随身计账本与风纪处分单、怀表式终端、木烟斗；外勤指挥时依托摩尼亚赫号或图书馆中央控制室全套炼金通讯阵列","形态":[{"常态":[7],"峰值":[8],"条件":"留守学院本部展开言灵·蛇维持核心安防警戒时","六维":["弱","强·言灵蛇","弱","中","强","强"]}]},"4B":{"档位":"T1","种属":"混血种｜卡塞尔学院评级B级（继承炼金宗师弗拉梅尔血脉，早年曾因混血异类特征吃过隔离之苦，精神感知领域极其宽广）","能力":"言灵·蛇（序列号19，释放无数无形电信号活灵在空气与水体中索敌并构建超远距精神心灵通讯网，其探测半径高达执行部精锐叶胜的三倍）；精通龙族历史病理学（如古埃及混血种脑叶切除术考据）与战场指挥","武装":"随身计账本与风纪处分单、怀表式终端、木烟斗；外勤指挥时依托摩尼亚赫号或图书馆中央控制室全套炼金通讯阵列","形态":[{"常态":[7],"峰值":[8],"条件":"留守学院本部展开言灵·蛇维持核心安防警戒时","六维":["弱","强·言灵蛇","弱","中","强","强"]}]}},"萨沙·雷巴尔科":{"4A":{"档位":"T2","种属":"纯血人类（无龙族血统加持，凭百战锤炼的顶尖特种兵体魄、钢铁神经与人工耳蜗在极海神魔战场上存活搏杀）","能力":"无言灵；精通俄军特种枪械战术、极地破冰航海驾驶、重火力协同，左耳植入的人工耳蜗可意外捕捉低频次声波龙王鲸歌","武装":"AK-74／AK-47突击步枪、军用战术匕首、整艘双核反应堆破冰船指挥权；特定战役曾披挂俄军「勇士-21」型军用单兵机械外骨骼驱动四支冲锋枪","形态":[{"常态":[2],"峰值":[2],"条件":"持AK-74突击步枪潜入冰海水镜率队探索阿瓦隆巨石阵并掷枪助战楚子航时","六维":["中","弱","中","中","中","强"]}]},"5A":{"档位":"T2","种属":"纯血人类（无龙族血统加持，凭百战锤炼的顶尖特种兵体魄、钢铁神经与人工耳蜗在极海神魔战场上存活搏杀）","能力":"无言灵；精通俄军特种枪械战术、极地破冰航海驾驶、重火力协同，左耳植入的人工耳蜗可意外捕捉低频次声波龙王鲸歌","武装":"AK-74／AK-47突击步枪、军用战术匕首、整艘双核反应堆破冰船指挥权；特定战役曾披挂俄军「勇士-21」型军用单兵机械外骨骼驱动四支冲锋枪","形态":[{"常态":[2],"峰值":[2],"条件":"于极地冰风暴中操控双核破冰船抗击幽灵黑船横撞并持枪弹压底舱哗变时","六维":["中","弱","中","中","中","极强"]}]},"4B":{"档位":"T2","种属":"纯血人类（无龙族血统加持，凭百战锤炼的顶尖特种兵体魄、钢铁神经与人工耳蜗在极海神魔战场上存活搏杀）","能力":"无言灵；精通俄军特种枪械战术、极地破冰航海驾驶、重火力协同，左耳植入的人工耳蜗可意外捕捉低频次声波龙王鲸歌","武装":"AK突击步枪、「勇士-21」型军用单兵机械外骨骼（可同步架设四支冲锋枪开火）","形态":[{"常态":[2],"峰值":[6],"条件":"披挂勇士-21型军用机械外骨骼同时操控四支冲锋枪配合楚子航杀穿死侍包围网时","六维":["强·外骨骼巨力","弱","中","强·装甲防护","中","极强"]}]}},"奥丁":{"0":{"档位":"T2","种属":"初代种君主级神明／高维尼伯龙根主宰（位格凌驾时间零与常规空间物理壁垒，可跨界改写全球人类记忆因果律，并以神格面具侵蚀转化高阶混血种）","能力":"因果律必中投枪神术（命运丝线锁死心脏）、无视地下八百米防核金库与水镜跨界穿行的高维尼伯龙根折叠术、全球范围存在痕迹与记忆抹除权柄、常驻熔弹高温空气障壁与活人碳元素瞬时金刚石化神威","武装":"世界树枝条所制因果律必中神枪「昆古尼尔（大神宣言）」、铁灰色弧形斩舰重剑、八足雷电天马「斯莱普尼斯」、白银或青铜独眼面具与骷髅面具英灵死侍大军","形态":[{"常态":[20],"峰值":[20],"条件":"骑八足神马斯莱普尼斯无视时间零挥动昆古尼尔重创吞没楚天骄时","六维":["极强","极强","极强·免疫时间零","极强","极强·抹除道路痕迹","强"]}]},"4A":{"档位":"T2","种属":"初代种君主级神明／高维尼伯龙根主宰（位格凌驾时间零与常规空间物理壁垒，可跨界改写全球人类记忆因果律，并以神格面具侵蚀转化高阶混血种）","能力":"因果律必中投枪神术（命运丝线锁死心脏）、无视地下八百米防核金库与水镜跨界穿行的高维尼伯龙根折叠术、全球范围存在痕迹与记忆抹除权柄、常驻熔弹高温空气障壁与活人碳元素瞬时金刚石化神威","武装":"世界树枝条所制因果律必中神枪「昆古尼尔（大神宣言）」、铁灰色弧形斩舰重剑、八足雷电天马「斯莱普尼斯」、白银或青铜独眼面具与骷髅面具英灵死侍大军","形态":[{"常态":[20],"峰值":[26],"条件":"于阿瓦隆主场抹除楚子航、高温金刚石化焚毙弗罗斯特及跨城投掷因果律昆古尼尔时","六维":["极强·水镜断客机","极强·因果必中","极强","极强·熔弹气墙","极强·全球记忆改写","极强"]}]},"4B":{"档位":"T2","种属":"初代种君主级神明／高维尼伯龙根主宰（位格凌驾时间零与常规空间物理壁垒，可跨界改写全球人类记忆因果律，并以神格面具侵蚀转化高阶混血种）","能力":"因果律必中投枪神术（命运丝线锁死心脏）、无视地下八百米防核金库与水镜跨界穿行的高维尼伯龙根折叠术、全球范围存在痕迹与记忆抹除权柄、常驻熔弹高温空气障壁与活人碳元素瞬时金刚石化神威","武装":"世界树枝条所制因果律必中神枪「昆古尼尔（大神宣言）」、铁灰色弧形斩舰重剑、八足雷电天马「斯莱普尼斯」、白银或青铜独眼面具与骷髅面具英灵死侍大军","形态":[{"常态":[20],"峰值":[26],"条件":"于高维彭罗斯阶梯深层尼伯龙根主场携八足天马与重剑迎战终极合体路明非时","六维":["极强","极强","极强","极强","极强·彭罗斯高维神国","极强"]}]}},"弗拉梅尔":{"0":{"档位":"T2","种属":"混血种｜S级／秘党元老级高纯血统（历经百年岁月而不衰，精神力与炼金矩阵造诣冠绝秘党）","能力":"言灵·戒律（序列号80，精神与规则压制言灵，日常仅靠钟楼桌上一支十余年不灭的长明蜡烛即可覆盖全院压制数百名混血种无法动用言灵，坐镇地下金字塔水银矩阵时可百倍增幅或联动全校撑起「琉璃梵城」防护罩）；当世最高阶龙族炼金术与EVA核心导师权限","武装":"钟楼十余年不熄的戒律长明烛、卡塞尔地下金字塔水银炼金大阵、西部牛仔皮带与冰镇啤酒罐；手握天基动能武器「达摩克利斯之剑（天谴）」最高火控授权之一","形态":[{"常态":[14],"峰值":[16],"条件":"调动全院炼金矩阵压制数百高阶混血种或亲赴东京接管铁穹与天谴轨道武器火控时","六维":["中","极强·全域戒律","中","强","极强","极强"]}]},"1":{"档位":"T2","种属":"混血种｜S级／秘党元老级高纯血统（历经百年岁月而不衰，精神力与炼金矩阵造诣冠绝秘党）","能力":"言灵·戒律（序列号80，精神与规则压制言灵，日常仅靠钟楼桌上一支十余年不灭的长明蜡烛即可覆盖全院压制数百名混血种无法动用言灵，坐镇地下金字塔水银矩阵时可百倍增幅或联动全校撑起「琉璃梵城」防护罩）；当世最高阶龙族炼金术与EVA核心导师权限","武装":"钟楼十余年不熄的戒律长明烛、卡塞尔地下金字塔水银炼金大阵、西部牛仔皮带与冰镇啤酒罐；手握天基动能武器「达摩克利斯之剑（天谴）」最高火控授权之一","形态":[{"常态":[14],"峰值":[16],"条件":"调动全院炼金矩阵压制数百高阶混血种或亲赴东京接管铁穹与天谴轨道武器火控时","六维":["中","极强·全域戒律","中","强","极强","极强"]}]},"2":{"档位":"T2","种属":"混血种｜S级／秘党元老级高纯血统（历经百年岁月而不衰，精神力与炼金矩阵造诣冠绝秘党）","能力":"言灵·戒律（序列号80，精神与规则压制言灵，日常仅靠钟楼桌上一支十余年不灭的长明蜡烛即可覆盖全院压制数百名混血种无法动用言灵，坐镇地下金字塔水银矩阵时可百倍增幅或联动全校撑起「琉璃梵城」防护罩）；当世最高阶龙族炼金术与EVA核心导师权限","武装":"钟楼十余年不熄的戒律长明烛、卡塞尔地下金字塔水银炼金大阵、西部牛仔皮带与冰镇啤酒罐；手握天基动能武器「达摩克利斯之剑（天谴）」最高火控授权之一","形态":[{"常态":[14],"峰值":[16],"条件":"调动全院炼金矩阵压制数百高阶混血种或亲赴东京接管铁穹与天谴轨道武器火控时","六维":["中","极强·全域戒律","中","强","极强","极强"]}]},"3":{"档位":"T2","种属":"混血种｜S级／秘党元老级高纯血统（历经百年岁月而不衰，精神力与炼金矩阵造诣冠绝秘党）","能力":"言灵·戒律（序列号80，精神与规则压制言灵，日常仅靠钟楼桌上一支十余年不灭的长明蜡烛即可覆盖全院压制数百名混血种无法动用言灵，坐镇地下金字塔水银矩阵时可百倍增幅或联动全校撑起「琉璃梵城」防护罩）；当世最高阶龙族炼金术与EVA核心导师权限","武装":"钟楼十余年不熄的戒律长明烛、卡塞尔地下金字塔水银炼金大阵、西部牛仔皮带与冰镇啤酒罐；手握天基动能武器「达摩克利斯之剑（天谴）」最高火控授权之一","形态":[{"常态":[14],"峰值":[16],"条件":"调动全院炼金矩阵压制数百高阶混血种或亲赴东京接管铁穹与天谴轨道武器火控时","六维":["中","极强·全域戒律","中","强","极强","极强"]}]},"4A":{"档位":"T2","种属":"混血种｜S级／秘党元老级高纯血统（历经百年岁月而不衰，精神力与炼金矩阵造诣冠绝秘党）","能力":"言灵·戒律（序列号80，精神与规则压制言灵，日常仅靠钟楼桌上一支十余年不灭的长明蜡烛即可覆盖全院压制数百名混血种无法动用言灵，坐镇地下金字塔水银矩阵时可百倍增幅或联动全校撑起「琉璃梵城」防护罩）；当世最高阶龙族炼金术与EVA核心导师权限","武装":"钟楼十余年不熄的戒律长明烛、卡塞尔地下金字塔水银炼金大阵、西部牛仔皮带与冰镇啤酒罐；手握天基动能武器「达摩克利斯之剑（天谴）」最高火控授权之一","形态":[{"常态":[14],"峰值":[16],"条件":"于元老会全息复原现场催动高阶言灵压制躁动并推演时间零刺客真相时","六维":["中","极强","中","强","极强","极强"]}]},"5A":{"档位":"T2","种属":"混血种｜S级／秘党元老级高纯血统（历经百年岁月而不衰，精神力与炼金矩阵造诣冠绝秘党）","能力":"言灵·戒律（序列号80，精神与规则压制言灵，日常仅靠钟楼桌上一支十余年不灭的长明蜡烛即可覆盖全院压制数百名混血种无法动用言灵，坐镇地下金字塔水银矩阵时可百倍增幅或联动全校撑起「琉璃梵城」防护罩）；当世最高阶龙族炼金术与EVA核心导师权限","武装":"钟楼十余年不熄的戒律长明烛、卡塞尔地下金字塔水银炼金大阵、西部牛仔皮带与冰镇啤酒罐；手握天基动能武器「达摩克利斯之剑（天谴）」最高火控授权之一","形态":[{"常态":[14],"峰值":[16],"条件":"于元老会全息复原现场催动高阶言灵压制躁动并推演时间零刺客真相时","六维":["中","极强","中","强","极强","极强"]}]},"4B":{"档位":"T2","种属":"混血种｜S级／秘党元老级高纯血统（历经百年岁月而不衰，精神力与炼金矩阵造诣冠绝秘党）","能力":"言灵·戒律（序列号80，精神与规则压制言灵，日常仅靠钟楼桌上一支十余年不灭的长明蜡烛即可覆盖全院压制数百名混血种无法动用言灵，坐镇地下金字塔水银矩阵时可百倍增幅或联动全校撑起「琉璃梵城」防护罩）；当世最高阶龙族炼金术与EVA核心导师权限","武装":"钟楼十余年不熄的戒律长明烛、卡塞尔地下金字塔水银炼金大阵、西部牛仔皮带与冰镇啤酒罐；手握天基动能武器「达摩克利斯之剑（天谴）」最高火控授权之一","形态":[{"常态":[14],"峰值":[16],"条件":"坐镇卡塞尔地下金字塔水银矩阵联动全校灵力撑起琉璃梵城防御罩硬抗天基轰击时","六维":["中","极强·琉璃梵城","中","极强","极强","极强"]}]}},"帕西·加图索":{"2":{"档位":"T2","种属":"混血种｜A级绝顶畸变高纯血裔（天生左眼海蓝、右眼永燃淡金的「黄金独目」异种，血统霸道却伴随严重折寿绝症，需常年服药压制病痛）","能力":"言灵·无尘之地（序列号81，风系高阶绝对排斥领域，不仅能隔绝大爆炸高温烈焰，更被其异化开发出抽干密闭空间全部空气制造高真空风刃、切断雷电介质及赋予金属餐刀超音速摩擦生火动能的恐怖杀法）；无痕穿透特级电子门禁的潜行秘术","武装":"炼金双生重猎刀之一「奥古斯都」（与恺撒的狄克推多交击可激发大范围紫色静电炼金领域）、填装贤者之石弹头的古典燧发枪、校董会最高权限「白卡」及随身银质餐刀","形态":[{"常态":[12],"峰值":[14],"条件":"湮没之井张开无尘之地硬抗半神爆炸烈焰及西单大厦与恺撒双刀共鸣展开静电炼金领域时","六维":["强","极强·无尘之地","强","极强","强","极强"]}]},"3":{"档位":"T2","种属":"混血种｜A级绝顶畸变高纯血裔（天生左眼海蓝、右眼永燃淡金的「黄金独目」异种，血统霸道却伴随严重折寿绝症，需常年服药压制病痛）","能力":"言灵·无尘之地（序列号81，风系高阶绝对排斥领域，不仅能隔绝大爆炸高温烈焰，更被其异化开发出抽干密闭空间全部空气制造高真空风刃、切断雷电介质及赋予金属餐刀超音速摩擦生火动能的恐怖杀法）；无痕穿透特级电子门禁的潜行秘术","武装":"炼金双生重猎刀之一「奥古斯都」（与恺撒的狄克推多交击可激发大范围紫色静电炼金领域）、填装贤者之石弹头的古典燧发枪、校董会最高权限「白卡」及随身银质餐刀","形态":[{"常态":[12],"峰值":[14],"条件":"湮没之井张开无尘之地硬抗半神爆炸烈焰及西单大厦与恺撒双刀共鸣展开静电炼金领域时","六维":["强","极强·无尘之地","强","极强","强","极强"]}]},"4A":{"档位":"T2","种属":"混血种｜A级绝顶畸变高纯血裔（天生左眼海蓝、右眼永燃淡金的「黄金独目」异种，血统霸道却伴随严重折寿绝症，需常年服药压制病痛）","能力":"言灵·无尘之地（序列号81，风系高阶绝对排斥领域，不仅能隔绝大爆炸高温烈焰，更被其异化开发出抽干密闭空间全部空气制造高真空风刃、切断雷电介质及赋予金属餐刀超音速摩擦生火动能的恐怖杀法）；无痕穿透特级电子门禁的潜行秘术","武装":"炼金双生重猎刀之一「奥古斯都」（与恺撒的狄克推多交击可激发大范围紫色静电炼金领域）、填装贤者之石弹头的古典燧发枪、校董会最高权限「白卡」及随身银质餐刀","形态":[{"常态":[12],"峰值":[14],"条件":"破冰船掀发亮黄金独目以高真空无尘之地飞餐刀屠杀二十米巨蛇并球形真空镇压因陀罗雷电哗变时","六维":["极强·超音速餐刀","极强·高真空克雷电","强","极强","强","极强"]}]},"5A":{"档位":"T2","种属":"混血种｜A级绝顶畸变高纯血裔（天生左眼海蓝、右眼永燃淡金的「黄金独目」异种，血统霸道却伴随严重折寿绝症，需常年服药压制病痛）","能力":"言灵·无尘之地（序列号81，风系高阶绝对排斥领域，不仅能隔绝大爆炸高温烈焰，更被其异化开发出抽干密闭空间全部空气制造高真空风刃、切断雷电介质及赋予金属餐刀超音速摩擦生火动能的恐怖杀法）；无痕穿透特级电子门禁的潜行秘术","武装":"炼金双生重猎刀之一「奥古斯都」（与恺撒的狄克推多交击可激发大范围紫色静电炼金领域）、填装贤者之石弹头的古典燧发枪、校董会最高权限「白卡」及随身银质餐刀","形态":[{"常态":[12],"峰值":[14],"条件":"破冰船掀发亮黄金独目以高真空无尘之地飞餐刀屠杀二十米巨蛇并球形真空镇压因陀罗雷电哗变时","六维":["极强·超音速餐刀","极强·高真空克雷电","强","极强","强","极强"]}]},"4B":{"档位":"T2","种属":"混血种｜A级绝顶畸变高纯血裔（天生左眼海蓝、右眼永燃淡金的「黄金独目」异种，血统霸道却伴随严重折寿绝症，需常年服药压制病痛）","能力":"言灵·无尘之地（序列号81，风系高阶绝对排斥领域，不仅能隔绝大爆炸高温烈焰，更被其异化开发出抽干密闭空间全部空气制造高真空风刃、切断雷电介质及赋予金属餐刀超音速摩擦生火动能的恐怖杀法）；无痕穿透特级电子门禁的潜行秘术","武装":"炼金双生重猎刀之一「奥古斯都」（与恺撒的狄克推多交击可激发大范围紫色静电炼金领域）、填装贤者之石弹头的古典燧发枪、校董会最高权限「白卡」及随身银质餐刀","形态":[{"常态":[12],"峰值":[14],"条件":"开启黄金独目与无尘之地执行家族最高级别秘密押送与清障指令时","六维":["极强","极强","强","极强","强","极强"]}]}},"古德里安":{"1":{"档位":"T2","种属":"混血种｜卡塞尔学院评级E级（血统纯度处于混血种底层门槛，幼年曾因言灵异状与曼施坦因一同被关在铁栏杆后当作隔离标本）","能力":"脑域记忆扩容类辅助言灵（开启后大脑如超大容量硬盘般永久解锁记忆区，可将整座图书馆的龙族古籍、历史年表与生僻语种一字不差背诵检索，代价是挤占日常生活常识区导致行事极度脱线迷糊）","武装":"塞满学术资料的破旧公文包；校园战备或自由一日时偶配装填弗里嘉麻醉弹的制式手枪（常因自己误触弹头残药把自己麻翻）","形态":[{"常态":[3],"峰值":[3],"条件":"开启脑域记忆言灵深夜翻检绝密铜卷并与施耐德、曼施坦因结成护犊同盟焚毁敏感档案时","六维":["弱","弱","弱","弱","强","弱"]}]},"2":{"档位":"T2","种属":"混血种｜卡塞尔学院评级E级（血统纯度处于混血种底层门槛，幼年曾因言灵异状与曼施坦因一同被关在铁栏杆后当作隔离标本）","能力":"脑域记忆扩容类辅助言灵（开启后大脑如超大容量硬盘般永久解锁记忆区，可将整座图书馆的龙族古籍、历史年表与生僻语种一字不差背诵检索，代价是挤占日常生活常识区导致行事极度脱线迷糊）","武装":"塞满学术资料的破旧公文包；校园战备或自由一日时偶配装填弗里嘉麻醉弹的制式手枪（常因自己误触弹头残药把自己麻翻）","形态":[{"常态":[3],"峰值":[3],"条件":"开启脑域记忆言灵深夜翻检绝密铜卷并与施耐德、曼施坦因结成护犊同盟焚毁敏感档案时","六维":["弱","弱","弱","弱","强","弱"]}]},"5A":{"档位":"T2","种属":"混血种｜卡塞尔学院评级E级（血统纯度处于混血种底层门槛，幼年曾因言灵异状与曼施坦因一同被关在铁栏杆后当作隔离标本）","能力":"脑域记忆扩容类辅助言灵（开启后大脑如超大容量硬盘般永久解锁记忆区，可将整座图书馆的龙族古籍、历史年表与生僻语种一字不差背诵检索，代价是挤占日常生活常识区导致行事极度脱线迷糊）","武装":"塞满学术资料的破旧公文包；校园战备或自由一日时偶配装填弗里嘉麻醉弹的制式手枪（常因自己误触弹头残药把自己麻翻）","形态":[{"常态":[3],"峰值":[3],"条件":"于英灵殿元老质询与北极失联紧急会议上调用毕生文献学识维护学院与学生时","六维":["弱","弱","弱","弱","强","弱"]}]},"4B":{"档位":"T2","种属":"混血种｜卡塞尔学院评级E级（血统纯度处于混血种底层门槛，幼年曾因言灵异状与曼施坦因一同被关在铁栏杆后当作隔离标本）","能力":"脑域记忆扩容类辅助言灵（开启后大脑如超大容量硬盘般永久解锁记忆区，可将整座图书馆的龙族古籍、历史年表与生僻语种一字不差背诵检索，代价是挤占日常生活常识区导致行事极度脱线迷糊）","武装":"塞满学术资料的破旧公文包；校园战备或自由一日时偶配装填弗里嘉麻醉弹的制式手枪（常因自己误触弹头残药把自己麻翻）","形态":[{"常态":[3],"峰值":[3],"条件":"于英灵殿元老质询与北极失联紧急会议上调用毕生文献学识维护学院与学生时","六维":["弱","弱","弱","弱","强","弱"]}]}},"陈雯雯":{"1":{"档位":"T2","种属":"纯血人类（与混血种及龙族世界毫无血脉交集的普通文艺少女）","能力":"无言灵；擅长现代散文诗歌写作、文艺活动组织与合唱团领唱","武装":"无武装（日常随身物品多为精装诗集、白色蝴蝶发卡与雨伞）","形态":[{"常态":[0],"峰值":[0],"条件":"暴雨夜独自通过QQ显IP追到北京网吧求路明非营救失踪男友时","六维":["弱","弱","弱","弱","弱","弱"]}]},"2":{"档位":"T2","种属":"纯血人类（与混血种及龙族世界毫无血脉交集的普通文艺少女）","能力":"无言灵；擅长现代散文诗歌写作、文艺活动组织与合唱团领唱","武装":"无武装（日常随身物品多为精装诗集、白色蝴蝶发卡与雨伞）","形态":[{"常态":[0],"峰值":[0],"条件":"暴雨夜独自通过QQ显IP追到北京网吧求路明非营救失踪男友时","六维":["弱","弱","弱","弱","弱","弱"]}]},"4A":{"档位":"T2","种属":"纯血人类（与混血种及龙族世界毫无血脉交集的普通文艺少女）","能力":"无言灵；擅长现代散文诗歌写作、文艺活动组织与合唱团领唱","武装":"无武装（日常随身物品多为精装诗集、白色蝴蝶发卡与雨伞）","形态":[{"常态":[0],"峰值":[0],"条件":"不惧精神病房偏见温和探视被捆拘束衣的老同学路明非时","六维":["弱","弱","弱","弱","弱","弱"]}]},"5A":{"档位":"T2","种属":"纯血人类（与混血种及龙族世界毫无血脉交集的普通文艺少女）","能力":"无言灵；擅长现代散文诗歌写作、文艺活动组织与合唱团领唱","武装":"无武装（日常随身物品多为精装诗集、白色蝴蝶发卡与雨伞）","形态":[{"常态":[0],"峰值":[0],"条件":"不惧精神病房偏见温和探视被捆拘束衣的老同学路明非时","六维":["弱","弱","弱","弱","弱","弱"]}]},"4B":{"档位":"T2","种属":"纯血人类（与混血种及龙族世界毫无血脉交集的普通文艺少女）","能力":"无言灵；擅长现代散文诗歌写作、文艺活动组织与合唱团领唱","武装":"无武装（日常随身物品多为精装诗集、白色蝴蝶发卡与雨伞）","形态":[{"常态":[0],"峰值":[0],"条件":"于校庆雨幕台阶与丽晶谢师宴上面对昔日暗恋少年吐露心曲时","六维":["弱","弱","弱","弱","弱","弱"]}]}},"阿巴斯":{"4A":{"档位":"T2","种属":"混血种｜卡塞尔学院评级A级绝顶（体魄强悍如波斯猛虎，在无楚子航的因果分支中顶替了北京屠龙与狮心会领袖功勋，心脏部位曾受秘党特殊心锁牵制）","能力":"言灵·因陀罗（序列号94，天空与风之王系高危雷电杀伐言灵，全力激发时浑身缠绕狂暴高压电弧与强静电场，一拳雷霆足以轰碎巨蛇头颅或麻痹同舱A级混血种心脏）","武装":"千锤百炼的古波斯炼金大马士革弯刀；北冰洋决战时曾获恺撒抛借重猎刀「狄克推多」双刀狂战","形态":[{"常态":[14],"峰值":[15],"条件":"解放言灵·因陀罗雷霆之力随恺撒专机跨洋奔赴风暴祭坛时","六维":["极强","极强·因陀罗","强","强","强","极强"]}]},"5A":{"档位":"T2","种属":"混血种｜卡塞尔学院评级A级绝顶（体魄强悍如波斯猛虎，在无楚子航的因果分支中顶替了北京屠龙与狮心会领袖功勋，心脏部位曾受秘党特殊心锁牵制）","能力":"言灵·因陀罗（序列号94，天空与风之王系高危雷电杀伐言灵，全力激发时浑身缠绕狂暴高压电弧与强静电场，一拳雷霆足以轰碎巨蛇头颅或麻痹同舱A级混血种心脏）","武装":"古波斯大马士革弯刀；北冰洋海德拉之战双持弯刀与恺撒抛借的「狄克推多」","形态":[{"常态":[14],"峰值":[15],"条件":"全力开启言灵·因陀罗雷电重拳正面轰碎五首海德拉巨蛇及底舱护女暴走放电时","六维":["极强·双刀雷拳","极强·因陀罗","强","强","强","极强"]}]},"4B":{"档位":"T2","种属":"混血种｜卡塞尔学院评级A级绝顶（体魄强悍如波斯猛虎，在无楚子航的因果分支中顶替了北京屠龙与狮心会领袖功勋，心脏部位曾受秘党特殊心锁牵制）","能力":"言灵·因陀罗（序列号94，天空与风之王系高危雷电杀伐言灵，全力激发时浑身缠绕狂暴高压电弧与强静电场，一拳雷霆足以轰碎巨蛇头颅或麻痹同舱A级混血种心脏）","武装":"千锤百炼的古波斯炼金大马士革弯刀；北冰洋决战时曾获恺撒抛借重猎刀「狄克推多」双刀狂战","形态":[{"常态":[14],"峰值":[15],"条件":"携世界树重装武器箱与恺撒并肩突破风暴封锁线驰援高架桥战场时","六维":["极强","极强·因陀罗","强","强","强","极强"]}]}},"克里斯廷娜·卡巴耶娃":{"5A":{"档位":"T2","种属":"高纯度龙血潜伏混血种→超进化次代种级亚种「龙蜘蛛」（原躯患活不过四十岁的遗传渐冻人症，在023号城遭剧毒古龙水蛭血清催化未死，连续经历破胸蜕壳与结血茧二次孵化，蜕变为上身少女、腰下蛇尾、背生霜刃骨翼且血液化为「黄金圣浆」的新生女王）","能力":"初次蜕壳即无师自通觉醒顶级隐匿刺杀言灵·冥照（序列号54）与S级元素乱流威压；二次破茧完全体兼具强腐蚀生物丝织茧术、篡改人类嗅觉感官的精神意念场、徒手碎钻怪力及超音速指端断爪弹射技","武装":"人类少尉期佩俄制特工手枪、战术匕首、闪光弹与亡母遗留的百万美元古黄钻项链；超进化态全身霜刃无膜骨翼与可再生的十指飞梭利爪即为致命神兵","形态":[{"常态":[16],"峰值":[18],"条件":"二次破血茧化为蛇尾霜刃骨翼完全体龙蜘蛛女王并弹射断爪搏杀时","六维":["极强·碎刃利爪与蛇尾","强·天生顶级冥照","极强·暗影鬼魅","极强·琥珀血茧再生","强·嗅觉精神篡改与黄金圣浆","中·特工急智转龙心本能"]}]}},"路麟城":{"0":{"档位":"T2","种属":"混血种｜卡塞尔学院历史罕见评级S级（具备极高龙文共鸣与战略推演头脑，虽自谦文职学者，实则拥有顶尖特种战术指挥与机枪重火控场实力）","能力":"高阶精神领域系秘术（可在无物理信号线的古董电话上跨万里构建屏蔽EVA监听的独立通话领域）；主持操控以路鸣泽为活体阵主的巨型水银池炼金增幅矩阵","武装":"秘党空投唯一真品炼金神枪「昆古尼尔」","形态":[{"常态":[12],"峰值":[12],"条件":"徒步深入言灵·莱茵核爆中心趁零号重伤将其一枪钉封于西伯利亚冻土时","六维":["中","强","中","中","极强","强"]}]},"4A":{"档位":"T2","种属":"混血种｜卡塞尔学院历史罕见评级S级（具备极高龙文共鸣与战略推演头脑，虽自谦文职学者，实则拥有顶尖特种战术指挥与机枪重火控场实力）","能力":"高阶精神领域系秘术（可在无物理信号线的古董电话上跨万里构建屏蔽EVA监听的独立通话领域）；主持操控以路鸣泽为活体阵主的巨型水银池炼金增幅矩阵","武装":"秘党空投唯一真品炼金神枪「昆古尼尔」","形态":[{"常态":[12],"峰值":[12],"条件":"徒步深入言灵·莱茵核爆中心趁零号重伤将其一枪钉封于西伯利亚冻土时","六维":["中","强","中","中","极强","强"]}]},"5A":{"档位":"T2","种属":"混血种｜卡塞尔学院历史罕见评级S级（具备极高龙文共鸣与战略推演头脑，虽自谦文职学者，实则拥有顶尖特种战术指挥与机枪重火控场实力）","能力":"高阶精神领域系秘术（可在无物理信号线的古董电话上跨万里构建屏蔽EVA监听的独立通话领域）；主持操控以路鸣泽为活体阵主的巨型水银池炼金增幅矩阵","武装":"雪地装甲车车载大口径重机枪、特制炼金手枪；1992年曾奉秘党空投执掌唯一真品炼金神枪「昆古尼尔」钉封零号心脏","形态":[{"常态":[12],"峰值":[12],"条件":"跨空无源传音指引儿子及冰湖追击战操控车载重机枪震退地狱犬群调虎离山护妻时","六维":["中","强·无源电话领域","中","中","极强","极强"]}]}},"路谷城":{"1":{"档位":"T2","种属":"纯血人类（毫无龙血言灵的市井中年男人）","能力":"无言灵；精通中国式酒桌应酬挡酒术、藏私房钱绝技与小市民夹缝生存智慧","武装":"随身塞在袜子或旧金利来钱包夹层里的现金私房钱、白色宝马三系轿车钥匙","形态":[{"常态":[0],"峰值":[0],"条件":"于东京街头冲破防暴警察阻拦抢夺媒体话筒为生死未卜的侄子讨公道时","六维":["弱","弱","弱","弱","弱","弱"]}]},"2":{"档位":"T2","种属":"纯血人类（毫无龙血言灵的市井中年男人）","能力":"无言灵；精通中国式酒桌应酬挡酒术、藏私房钱绝技与小市民夹缝生存智慧","武装":"随身塞在袜子或旧金利来钱包夹层里的现金私房钱、白色宝马三系轿车钥匙","形态":[{"常态":[0],"峰值":[0],"条件":"于东京街头冲破防暴警察阻拦抢夺媒体话筒为生死未卜的侄子讨公道时","六维":["弱","弱","弱","弱","弱","弱"]}]},"3":{"档位":"T2","种属":"纯血人类（毫无龙血言灵的市井中年男人）","能力":"无言灵；精通中国式酒桌应酬挡酒术、藏私房钱绝技与小市民夹缝生存智慧","武装":"随身塞在袜子或旧金利来钱包夹层里的现金私房钱、白色宝马三系轿车钥匙","形态":[{"常态":[0],"峰值":[0],"条件":"于东京街头冲破防暴警察阻拦抢夺媒体话筒为生死未卜的侄子讨公道时","六维":["弱","弱","弱","弱","弱","弱"]}]},"4A":{"档位":"T2","种属":"纯血人类（毫无龙血言灵的市井中年男人）","能力":"无言灵；精通中国式酒桌应酬挡酒术、藏私房钱绝技与小市民夹缝生存智慧","武装":"随身塞在袜子或旧金利来钱包夹层里的现金私房钱、白色宝马三系轿车钥匙","形态":[{"常态":[0],"峰值":[0],"条件":"谢师宴车轮战灌醉校领导并在天台吐酒点拨侄子回乡安居时","六维":["弱","弱","弱","弱","弱","弱"]}]},"5A":{"档位":"T2","种属":"纯血人类（毫无龙血言灵的市井中年男人）","能力":"无言灵；精通中国式酒桌应酬挡酒术、藏私房钱绝技与小市民夹缝生存智慧","武装":"随身塞在袜子或旧金利来钱包夹层里的现金私房钱、白色宝马三系轿车钥匙","形态":[{"常态":[0],"峰值":[0],"条件":"谢师宴车轮战灌醉校领导并在天台吐酒点拨侄子回乡安居时","六维":["弱","弱","弱","弱","弱","弱"]}]},"4B":{"档位":"T2","种属":"纯血人类（毫无龙血言灵的市井中年男人）","能力":"无言灵；精通中国式酒桌应酬挡酒术、藏私房钱绝技与小市民夹缝生存智慧","武装":"随身塞在袜子或旧金利来钱包夹层里的现金私房钱、白色宝马三系轿车钥匙","形态":[{"常态":[0],"峰值":[0],"条件":"包下丽晶酒店百人谢师宴为侄子撑腰并在天台苦劝侄子吃矿门软饭享福时","六维":["弱","弱","弱","弱","弱","弱"]}]}},"奥金涅茨":{"4A":{"档位":"T2","种属":"后天龙血血清转化混血种→高纯血清蛇蜕新生体（长期靠023号城水蛭血清续命驻颜；濒死吸收高纯度六号血清后自干瘪原躯背部裂口蜕皮为六七岁金发苍白男孩形态，重获嗜血狂暴的A级稳固战力；其年轻克隆备份体则负责统率地狱犬群）","能力":"无高阶原生言灵；精通苏联特种部队绝密生死格斗术（含断臂喂犬刺破钛板处决窗战法），蜕皮新生态具备微光夜视、超敏嗅觉、鬼魅高速移动与徒手瞬摘特种兵心脏的利爪杀力","武装":"俄制军用匕首、特种手枪、藏有023号城地下结构微缩胶片的火柴盒及六号高纯度水蛭血清手提箱","形态":[{"常态":[9],"峰值":[12],"条件":"濒死吸收高纯血清破背蜕皮化作金发苍白男孩形态施展鬼魅摘心刺杀并自断左臂反杀地狱犬时","六维":["极强·特种断腕与摘心爪","弱·后天血清","极强·蜕生鬼魅","强·蛇蜕换躯","中·受血清毒瘾支配","强·二战老贼"]}]},"5A":{"档位":"T2","种属":"后天龙血血清转化混血种→高纯血清蛇蜕新生体（长期靠023号城水蛭血清续命驻颜；濒死吸收高纯度六号血清后自干瘪原躯背部裂口蜕皮为六七岁金发苍白男孩形态，重获嗜血狂暴的A级稳固战力；其年轻克隆备份体则负责统率地狱犬群）","能力":"无高阶原生言灵；精通苏联特种部队绝密生死格斗术（含断臂喂犬刺破钛板处决窗战法），蜕皮新生态具备微光夜视、超敏嗅觉、鬼魅高速移动与徒手瞬摘特种兵心脏的利爪杀力","武装":"俄制军用匕首、特种手枪、藏有023号城地下结构微缩胶片的火柴盒及六号高纯度水蛭血清手提箱","形态":[{"常态":[9],"峰值":[12],"条件":"濒死吸收高纯血清破背蜕皮化作金发苍白男孩形态施展鬼魅摘心刺杀并自断左臂反杀地狱犬时","六维":["极强·特种断腕与摘心爪","弱·后天血清","极强·蜕生鬼魅","强·蛇蜕换躯","中·受血清毒瘾支配","强·二战老贼"]}]}},"乔薇尼":{"0":{"档位":"T2","种属":"混血种｜卡塞尔学院最高评级S级（与丈夫路麟城同属触发秘党“纯化效应”恐慌的双S级血裔，兼具单手将少年高举过顶的惊人膂力、大师级近身格斗术与顶级黑客潜入水准）","能力":"高阶S级强化与感知血统（连丈夫路麟城亦直言同等条件下她能无声击杀S级女战士娜塔莎三次）；精通中控系统延迟断电黑客术、泰拳融合合气道秒杀技与极地雷区盲驾记忆术","武装":"1990年产大口径柯尔特「巨蟒」左轮手枪（可加装消音夜视套件改作短狙，装填第五元素「贤者之石」子弹及中世纪绝版炼金弹药「龙息弹」）、强效脊椎神经兴奋针与坤包战术工具","形态":[{"常态":[12],"峰值":[12],"条件":"不经意展露S级混血种惊人膂力单手高举初中生儿子及冷眸慑退众人时","六维":["强","强","强","强","强","强"]}]},"4A":{"档位":"T2","种属":"混血种｜卡塞尔学院最高评级S级（与丈夫路麟城同属触发秘党“纯化效应”恐慌的双S级血裔，兼具单手将少年高举过顶的惊人膂力、大师级近身格斗术与顶级黑客潜入水准）","能力":"高阶S级强化与感知血统（连丈夫路麟城亦直言同等条件下她能无声击杀S级女战士娜塔莎三次）；精通中控系统延迟断电黑客术、泰拳融合合气道秒杀技与极地雷区盲驾记忆术","武装":"1990年产大口径柯尔特「巨蟒」左轮手枪（可加装消音夜视套件改作短狙，装填第五元素「贤者之石」子弹及中世纪绝版炼金弹药「龙息弹」）、强效脊椎神经兴奋针与坤包战术工具","形态":[{"常态":[12],"峰值":[12],"条件":"不经意展露S级混血种惊人膂力单手高举初中生儿子及冷眸慑退众人时","六维":["强","强","强","强","强","强"]}]},"5A":{"档位":"T2","种属":"混血种｜卡塞尔学院最高评级S级（与丈夫路麟城同属触发秘党“纯化效应”恐慌的双S级血裔，兼具单手将少年高举过顶的惊人膂力、大师级近身格斗术与顶级黑客潜入水准）","能力":"高阶S级强化与感知血统（连丈夫路麟城亦直言同等条件下她能无声击杀S级女战士娜塔莎三次）；精通中控系统延迟断电黑客术、泰拳融合合气道秒杀技与极地雷区盲驾记忆术","武装":"1990年产柯尔特「巨蟒」左轮改装短狙、贤者之石子弹与中世纪炼金「龙息弹」","形态":[{"常态":[12],"峰值":[14],"条件":"黑掉避风港电网秒杀暗哨、忍毒刺重伤横渡冰湖并连射龙息弹筑起巨龙火翼阻截百犬与车队时","六维":["极强·泰拳合气道","强","极强","强","强·龙息弹火墙","极强"]}]}},"苏茜":{"1":{"档位":"T2","种属":"混血种｜卡塞尔学院评级A级（为陪伴在学院隐藏无言灵异常的室友陈墨瞳，在校期间长期对外隐瞒自身高阶言灵，后期更秘密修习狮心会禁术「暴血」）","能力":"言灵·剑御（序列号83，青铜与火之王系高阶强电磁控金言灵，常态可多线程隔空驾驭十二柄特制高磁感柳叶黑刃沿磁力线潜行绞杀，最大超负荷开启可扯出建筑地底钢筋结网）；精通反器材超远距狙击与狮心会一阶暴血","武装":"巴雷特M82A1重型狙击步枪与近战作战刀（对外隐瞒言灵·剑御）","形态":[{"常态":[9],"峰值":[9],"条件":"于自由一日及校园防卫战架设巴雷特重狙实施超远距精准狙杀压制时","六维":["强","中·藏拙未露","强","中","强","强"]}]},"2":{"档位":"T2","种属":"混血种｜卡塞尔学院评级A级（为陪伴在学院隐藏无言灵异常的室友陈墨瞳，在校期间长期对外隐瞒自身高阶言灵，后期更秘密修习狮心会禁术「暴血」）","能力":"言灵·剑御（序列号83，青铜与火之王系高阶强电磁控金言灵，常态可多线程隔空驾驭十二柄特制高磁感柳叶黑刃沿磁力线潜行绞杀，最大超负荷开启可扯出建筑地底钢筋结网）；精通反器材超远距狙击与狮心会一阶暴血","武装":"巴雷特M82A1重型狙击步枪与近战作战刀（对外隐瞒言灵·剑御）","形态":[{"常态":[9],"峰值":[9],"条件":"于自由一日及校园防卫战架设巴雷特重狙实施超远距精准狙杀压制时","六维":["强","中·藏拙未露","强","中","强","强"]}]},"5A":{"档位":"T2","种属":"混血种｜卡塞尔学院评级A级（为陪伴在学院隐藏无言灵异常的室友陈墨瞳，在校期间长期对外隐瞒自身高阶言灵，后期更秘密修习狮心会禁术「暴血」）","能力":"言灵·剑御（序列号83，青铜与火之王系高阶强电磁控金言灵，常态可多线程隔空驾驭十二柄特制高磁感柳叶黑刃沿磁力线潜行绞杀，最大超负荷开启可扯出建筑地底钢筋结网）；精通反器材超远距狙击与狮心会一阶暴血","武装":"十二柄特制高磁感柳叶黑刃与言灵·剑御、一阶暴血秘术","形态":[{"常态":[12],"峰值":[13],"条件":"开启暴血覆鳞并超负荷展开言灵·剑御扯出钢筋与十二黑刃结网死战时","六维":["强","强·剑御全开","强","中","强","极强"]}]},"4B":{"档位":"T2","种属":"混血种｜卡塞尔学院评级A级（为陪伴在学院隐藏无言灵异常的室友陈墨瞳，在校期间长期对外隐瞒自身高阶言灵，后期更秘密修习狮心会禁术「暴血」）","能力":"言灵·剑御（序列号83，青铜与火之王系高阶强电磁控金言灵，常态可多线程隔空驾驭十二柄特制高磁感柳叶黑刃沿磁力线潜行绞杀，最大超负荷开启可扯出建筑地底钢筋结网）；精通反器材超远距狙击与狮心会一阶暴血","武装":"巴雷特M82A1重型反器材狙击步枪、藏于裙摆与背囊的十二柄特制高磁感柳叶黑刃及近战长刀","形态":[{"常态":[12],"峰值":[13],"条件":"单骑展开言灵·剑御操控飞刃风暴高效清剿非法混血种地下据点时","六维":["强","强·剑御","强","中","强","极强"]}]}},"赵孟华":{"1":{"档位":"T2","种属":"纯血人类（家境富足、成绩优异但毫无龙族血统的世俗青年）","能力":"无言灵；擅长英语演讲、校园社交活动策划与商科学习","武装":"无武装（日常炫耀行头多为劳力士游艇名仕型金表、深红玫瑰花束或福音班白十字架胸针）","形态":[{"常态":[0],"峰值":[0],"条件":"困于北京地铁尼伯龙根九天脱水濒死仍撑到福寿岭赌局获救时","六维":["弱","弱","弱","弱","弱","弱"]}]},"2":{"档位":"T2","种属":"纯血人类（家境富足、成绩优异但毫无龙族血统的世俗青年）","能力":"无言灵；擅长英语演讲、校园社交活动策划与商科学习","武装":"无武装（日常炫耀行头多为劳力士游艇名仕型金表、深红玫瑰花束或福音班白十字架胸针）","形态":[{"常态":[0],"峰值":[0],"条件":"困于北京地铁尼伯龙根九天脱水濒死仍撑到福寿岭赌局获救时","六维":["弱","弱","弱","弱","弱","弱"]}]},"4A":{"档位":"T2","种属":"纯血人类（家境富足、成绩优异但毫无龙族血统的世俗青年）","能力":"无言灵；擅长英语演讲、校园社交活动策划与商科学习","武装":"无武装（日常炫耀行头多为劳力士游艇名仕型金表、深红玫瑰花束或福音班白十字架胸针）","形态":[{"常态":[0],"峰值":[0],"条件":"在谢师宴与夜店散场时顶着醋意接送守护女友陈雯雯时","六维":["弱","弱","弱","弱","弱","弱"]}]},"5A":{"档位":"T2","种属":"纯血人类（家境富足、成绩优异但毫无龙族血统的世俗青年）","能力":"无言灵；擅长英语演讲、校园社交活动策划与商科学习","武装":"无武装（日常炫耀行头多为劳力士游艇名仕型金表、深红玫瑰花束或福音班白十字架胸针）","形态":[{"常态":[0],"峰值":[0],"条件":"在谢师宴与夜店散场时顶着醋意接送守护女友陈雯雯时","六维":["弱","弱","弱","弱","弱","弱"]}]},"4B":{"档位":"T2","种属":"纯血人类（家境富足、成绩优异但毫无龙族血统的世俗青年）","能力":"无言灵；擅长英语演讲、校园社交活动策划与商科学习","武装":"无武装（日常炫耀行头多为劳力士游艇名仕型金表、深红玫瑰花束或福音班白十字架胸针）","形态":[{"常态":[0],"峰值":[0],"条件":"于雨夜校庆与夜店聚会散场时坚持接走女友陈雯雯时","六维":["弱","弱","弱","弱","弱","弱"]}]}},"兰斯洛特":{"1":{"档位":"T2","种属":"混血种｜卡塞尔学院原评级B级极限→后期经秘党极端血统强化跃升至A级绝顶（强行驾驭七宗罪与高负荷屏障导致身体严重透支崩坏，需以烈酒送服特效药续命）","能力":"高阶斥力屏障与火焰收束言灵（双拔七宗罪交叉可撑起正面阻停坠落武装直升机与直瞄榴弹炮的无形斥力盾，更能一步踏入大爆炸核心将整团爆轰烈焰与冲击波徒手压缩为“火焰种子”抛入大海）","武装":"M4突击步枪挂载40毫米榴弹发射器","形态":[{"常态":[9],"峰值":[9],"条件":"康斯坦丁入侵夜率领精锐火力组以钢芯弹与枪榴弹集火阻击强敌掩护撤退时","六维":["中","中","中","中","中","强"]}]},"2":{"档位":"T2","种属":"混血种｜卡塞尔学院原评级B级极限→后期经秘党极端血统强化跃升至A级绝顶（强行驾驭七宗罪与高负荷屏障导致身体严重透支崩坏，需以烈酒送服特效药续命）","能力":"高阶斥力屏障与火焰收束言灵（双拔七宗罪交叉可撑起正面阻停坠落武装直升机与直瞄榴弹炮的无形斥力盾，更能一步踏入大爆炸核心将整团爆轰烈焰与冲击波徒手压缩为“火焰种子”抛入大海）","武装":"M4突击步枪挂载40毫米榴弹发射器","形态":[{"常态":[9],"峰值":[9],"条件":"康斯坦丁入侵夜率领精锐火力组以钢芯弹与枪榴弹集火阻击强敌掩护撤退时","六维":["中","中","中","中","中","强"]}]},"5A":{"档位":"T2","种属":"混血种｜卡塞尔学院原评级B级极限→后期经秘党极端血统强化跃升至A级绝顶（强行驾驭七宗罪与高负荷屏障导致身体严重透支崩坏，需以烈酒送服特效药续命）","能力":"高阶斥力屏障与火焰收束言灵（双拔七宗罪交叉可撑起正面阻停坠落武装直升机与直瞄榴弹炮的无形斥力盾，更能一步踏入大爆炸核心将整团爆轰烈焰与冲击波徒手压缩为“火焰种子”抛入大海）","武装":"特制机匣镇压的炼金刀剑「七宗罪」（主使饕餮、暴怒双刃）、冰封「不朽者」部队遥控指挥权与续命特效药","形态":[{"常态":[12],"峰值":[14],"条件":"双拔七宗罪撑屏障硬抗坠机与直瞄火炮、踏入爆心徒手擒焰及一刀斩断装甲列车联动轴时","六维":["极强","极强·爆心擒焰","强","强·本体油尽灯枯","强","极强"]}]}},"诺顿":{"0":{"档位":"T2","种属":"纯血龙族·初代种（四大君主之青铜与火之王，在未吞噬同生幼弟康斯坦丁的情况下亦能通过焚脑融合高阶龙侍参孙瞬间重临完全体巨龙真身）","能力":"言灵·烛龙（序列号114，火系绝密级灭世终极言灵，点燃自身与周边一切碳基金属物质化作焚毁山川江河的毁灭白焰）；至高「再生金属」活灵炼金术（亲手铸造三峡活体魔方机械青铜城与审判诸王的「七宗罪」）；即便在人类失忆拟态下亦自带吓退大白鲨的潜藏君主龙威","武装":"老唐时期配廉价霰弹枪、改装手枪与幕后雇主寄来的元老级无标特权黑卡；火王完全体统御水下活体青铜城、铁面护墓龙侍「参孙」及滔天烈焰龙躯","形态":[{"常态":[24],"峰值":[24],"条件":"执掌青铜与火之王完全体烈焰龙躯焚毁白帝城重围时","六维":["极强","极强·烛龙","极强","极强","极强·铸双腔骨殖瓶","强"]}]},"1":{"档位":"T2","种属":"纯血龙族·初代种（四大君主之青铜与火之王，在未吞噬同生幼弟康斯坦丁的情况下亦能通过焚脑融合高阶龙侍参孙瞬间重临完全体巨龙真身）","能力":"言灵·烛龙（序列号114，火系绝密级灭世终极言灵，点燃自身与周边一切碳基金属物质化作焚毁山川江河的毁灭白焰）；至高「再生金属」活灵炼金术（亲手铸造三峡活体魔方机械青铜城与审判诸王的「七宗罪」）；即便在人类失忆拟态下亦自带吓退大白鲨的潜藏君主龙威","武装":"雇主预寄的元老级无标特权黑卡、普通霰弹枪与灰锡溶液瓶","形态":[{"常态":[8],"峰值":[8],"条件":"刷特权黑卡直入卡塞尔地下主机室并在生态池以潜藏龙威吓退大白鲨抵近冰窖时","六维":["中","弱·未觉醒","中","强·天生龙躯底子","中·血脉潜威","弱·重度路痴"]},{"常态":[22],"峰值":[24],"条件":"徒手拆毁战舰声呐、焚脑融合龙侍参孙化作完全体青铜巨龙并吟诵言灵·烛龙时","六维":["极强","极强·烛龙","极强","极强","极强","强"]}]}},"座头鲸":{"3":{"档位":"T2","种属":"混血种｜中阶野生混血种（早年服役海上自卫队，未入蛇岐八家核心谱系，拥有远超普通人类的马熊般体魄与抗击打韧性，海啸酒窖死战断去一臂）","能力":"低阶体魄强化血统与自卫队军用射击格斗术；精通数十载风月场顶级识人相面术（「男人的花道」哲学与男人花语品鉴）及东京黑白灰三道情报打听网","武装":"军用伯莱塔M92F手枪（或大口径左轮手枪）、随身精钢水管；日常道具为黑羽毛天使吊威亚翅膀、大墨镜与古巴雪茄","形态":[{"常态":[8],"峰值":[8],"条件":"百米海啸淹没新宿酒窖时反锁铁门单持伯莱塔手枪如马熊般独战死侍护住满堂女客时","六维":["强·舍身抱摔死侍","弱","中","强·断臂死战","中·识人慧眼","强·前海自军官与情报魁首"]}]},"5A":{"档位":"T2","种属":"混血种｜中阶野生混血种（早年服役海上自卫队，未入蛇岐八家核心谱系，拥有远超普通人类的马熊般体魄与抗击打韧性，海啸酒窖死战断去一臂）","能力":"低阶体魄强化血统与自卫队军用射击格斗术；精通数十载风月场顶级识人相面术（「男人的花道」哲学与男人花语品鉴）及东京黑白灰三道情报打听网","武装":"军用伯莱塔M92F手枪（或大口径左轮手枪）、随身精钢水管；日常道具为黑羽毛天使吊威亚翅膀、大墨镜与古巴雪茄","形态":[{"常态":[8],"峰值":[8],"条件":"百米海啸淹没新宿酒窖时反锁铁门单持伯莱塔手枪如马熊般独战死侍护住满堂女客时","六维":["强·舍身抱摔死侍","弱","中","强·断臂死战","中·识人慧眼","强·前海自军官与情报魁首"]}]}},"贝奥武夫":{"4A":{"档位":"T2","种属":"混血种｜超A临界高纯血裔（家族世代恪守自男婴起喂食剧毒龙血结晶、饮龙血毒酒搏杀的酷烈传统，长年注射龙类血清使双手与躯体生出细密白鳞，却凭钢铁意志终身压制死侍化）","能力":"高阶狂暴强化言灵·嗜龙血者领域（全面激发时浑身骨骼如爆雷般炸响、肌肉暴涨生鳞，散发令满堂高阶混血种窒息臣服的恐怖古龙威压）","武装":"金链怀表、元老会最高表决黑卡；手握秘党冰库终极禁忌武装「冰下的怪物（不朽者）」解封权、保育箱「钥匙」男婴调度权与跨国空降重装师团指挥权","形态":[{"常态":[14],"峰值":[15],"条件":"浑身骨骼爆响展开世代饮龙血淬炼的嗜龙血者领域威压英灵殿迎敌时","六维":["极强·白鳞狂战","强·嗜龙血领域","强","极强·百三十载龙血体魄","强·抗拒死侍化","极强·秘党千年铁血统帅"]}]},"5A":{"档位":"T2","种属":"混血种｜超A临界高纯血裔（家族世代恪守自男婴起喂食剧毒龙血结晶、饮龙血毒酒搏杀的酷烈传统，长年注射龙类血清使双手与躯体生出细密白鳞，却凭钢铁意志终身压制死侍化）","能力":"高阶狂暴强化言灵·嗜龙血者领域（全面激发时浑身骨骼如爆雷般炸响、肌肉暴涨生鳞，散发令满堂高阶混血种窒息臣服的恐怖古龙威压）","武装":"金链怀表、元老会最高表决黑卡；手握秘党冰库终极禁忌武装「冰下的怪物（不朽者）」解封权、保育箱「钥匙」男婴调度权与跨国空降重装师团指挥权","形态":[{"常态":[14],"峰值":[15],"条件":"浑身骨骼爆响展开世代饮龙血淬炼的嗜龙血者领域威压英灵殿迎敌时","六维":["极强·白鳞狂战","强·嗜龙血领域","强","极强·百三十载龙血体魄","强·抗拒死侍化","极强·秘党千年铁血统帅"]}]},"4B":{"档位":"T2","种属":"混血种｜超A临界高纯血裔（家族世代恪守自男婴起喂食剧毒龙血结晶、饮龙血毒酒搏杀的酷烈传统，长年注射龙类血清使双手与躯体生出细密白鳞，却凭钢铁意志终身压制死侍化）","能力":"高阶狂暴强化言灵·嗜龙血者领域（全面激发时浑身骨骼如爆雷般炸响、肌肉暴涨生鳞，散发令满堂高阶混血种窒息臣服的恐怖古龙威压）","武装":"金链怀表、元老会最高表决黑卡；手握秘党冰库终极禁忌武装「冰下的怪物（不朽者）」解封权、保育箱「钥匙」男婴调度权与跨国空降重装师团指挥权","形态":[{"常态":[14],"峰值":[15],"条件":"浑身骨骼爆响展开世代饮龙血淬炼的嗜龙血者领域威压英灵殿迎敌时","六维":["极强·白鳞狂战","强·嗜龙血领域","强","极强·百三十载龙血体魄","强·抗拒死侍化","极强·秘党千年铁血统帅"]}]}},"瑞吉蕾芙":{"4B":{"档位":"T2","种属":"特殊冠位混血种／黑王直系女嗣克隆体（承载黑王孵化场海眼直接赋予的女嗣基因，体魄爆发力与瞬时自愈力凌驾常规A级混血种，血液具抚平临界血限狂暴的“圣杯”奇效，且天然免疫白王至高精神言灵·娑婆世界的奴役）","能力":"黑王女嗣血脉共鸣与猫头鹰声波唤骨术（可唤醒并号令初代星之玛利亚遍布整艘破冰船钢铁夹层的巨蟒状活性龙骨水银触手）；近战盾斧格斗术","武装":"挂于圣殿墙上的古典长柄斧枪、圆形小铜盾（可正面硬接楚子航云耀太刀全力斩击）及夺自女武神刺客的陨铁马来克力士剑；日常伪装常套一身粉红色绒毛兔子玩偶服","形态":[{"常态":[12],"峰值":[14],"条件":"觉醒黑王女嗣冠位血统免疫娑婆世界、以声波唤醒全船龙骨触手并持斧枪杀穿甲板人墙唤醒楚子航时","六维":["极强·斧枪铜盾杀穿人墙","强·唤船体龙骨触手","强·徒手攀冰舷","极强·三十重鞭片刻结痂","极强·免疫娑婆世界与圣杯神血","中·深闺悍勇"]}]}},"柳淼淼":{"0":{"档位":"T2","种属":"纯血人类（家境优渥、多才多艺的普通人类女大学生）","能力":"无言灵；拥有钢琴十级演奏造诣与良好的校园文艺素养","武装":"无武装（日常随身多为精致银发卡、名牌手包与手机）","形态":[{"常态":[0],"峰值":[0],"条件":"为解救困于精神病院的老同学联合同窗搬来救兵并在酒后仗义呛退黑脸前男友时","六维":["弱","弱","弱","弱","弱","弱"]}]},"2":{"档位":"T2","种属":"纯血人类（家境优渥、多才多艺的普通人类女大学生）","能力":"无言灵；拥有钢琴十级演奏造诣与良好的校园文艺素养","武装":"无武装（日常随身多为精致银发卡、名牌手包与手机）","形态":[{"常态":[0],"峰值":[0],"条件":"为解救困于精神病院的老同学联合同窗搬来救兵并在酒后仗义呛退黑脸前男友时","六维":["弱","弱","弱","弱","弱","弱"]}]},"4A":{"档位":"T2","种属":"纯血人类（家境优渥、多才多艺的普通人类女大学生）","能力":"无言灵；拥有钢琴十级演奏造诣与良好的校园文艺素养","武装":"无武装（日常随身多为精致银发卡、名牌手包与手机）","形态":[{"常态":[0],"峰值":[0],"条件":"为解救困于精神病院的老同学联合同窗搬来救兵并在酒后仗义呛退黑脸前男友时","六维":["弱","弱","弱","弱","弱","弱"]}]},"5A":{"档位":"T2","种属":"纯血人类（家境优渥、多才多艺的普通人类女大学生）","能力":"无言灵；拥有钢琴十级演奏造诣与良好的校园文艺素养","武装":"无武装（日常随身多为精致银发卡、名牌手包与手机）","形态":[{"常态":[0],"峰值":[0],"条件":"为解救困于精神病院的老同学联合同窗搬来救兵并在酒后仗义呛退黑脸前男友时","六维":["弱","弱","弱","弱","弱","弱"]}]},"4B":{"档位":"T2","种属":"纯血人类（家境优渥、多才多艺的普通人类女大学生）","能力":"无言灵；拥有钢琴十级演奏造诣与良好的校园文艺素养","武装":"无武装（日常随身多为精致银发卡、名牌手包与手机）","形态":[{"常态":[0],"峰值":[0],"条件":"为解救困于精神病院的老同学联合同窗搬来救兵并在酒后仗义呛退黑脸前男友时","六维":["弱","弱","弱","弱","弱","弱"]}]}},"麦卡伦":{"4B":{"档位":"T2","种属":"纯血龙族·初代种（四大君主中号称智慧第一的天空与风之王，打破黑王绝育法则结合现代基因科学与炼金术繁衍家族，并跨系吞噬大地、白王残骸集四大至高权能于一身）","能力":"本源序列116「太古权现·因陀罗之怒」（极致雷霆神威）、吞噬芬里厄所得序列117「湿婆业舞」、吞噬赫尔佐格新白王残骸所得至高精神言灵「娑婆世界／森罗」（构筑覆盖全舰混淆生死的群体幻梦）及无序列水火白王复合召唤神术「九婴」；另掌握超越常规言灵范畴的数秒「时间与因果律微调回拨神术」与血盟强制反噬法则","武装":"平时仅端一只盛满麦卡伦威士忌的水晶酒杯（随手捏碎杯子即可打出秒断古龙骨爪的星爆，折取船体钢管即可蓄满白紫雷电格挡神刀），战斗态执掌缠绕电弧的黑晶短刃，终幕吹哨唤出八足天马与神枪「昆古尼尔」；随船押运亚瑟王等八具历代S级以上古王不腐干尸棺材充作钓黑王鱼饵","形态":[{"常态":[24],"峰值":[25],"条件":"显露天空与风之王本源倾尽因陀罗、湿婆业舞、娑婆世界与九婴四大至高权现轰杀黑王早夭胚胎第一形态时","六维":["极强·黑晶雷刃与时间回拨","极强·兼修四王灭世权现","极强·鬼魅瞬移","极强·因果回拨免死","极强·娑婆世界奴役全船","极强·千年算计黄雀"]}]}},"夜叉":{"0":{"档位":"T2","种属":"混血种｜蛇岐八家执行局精锐级（B级高阶至极限区间，偏向极致肌肉爆发力与抗冲击强壮体魄的近卫巨汉型混血种）","能力":"肉体怪力强化类血统与黑道重火器近距轰杀术、现场封锁清理及审讯威慑技艺","武装":"装填红色特种大号水银霰弹的双管猎枪、大口径手枪、日本长刀与焚尸毁迹用煤油喷枪","形态":[{"常态":[8],"峰值":[9],"条件":"须弥座暴雨夜持双管红霰弹枪近距轰碎尸守并凭巨汉怪力单手死转深潜回收绞盘时","六维":["强·天生怪力","弱","中","强·铁塔体魄","中","强·执行局贴身铁卫"]}]},"3":{"档位":"T2","种属":"混血种｜蛇岐八家执行局精锐级（B级高阶至极限区间，偏向极致肌肉爆发力与抗冲击强壮体魄的近卫巨汉型混血种）","能力":"肉体怪力强化类血统与黑道重火器近距轰杀术、现场封锁清理及审讯威慑技艺","武装":"装填红色特种大号水银霰弹的双管猎枪、大口径手枪、日本长刀与焚尸毁迹用煤油喷枪","形态":[{"常态":[8],"峰值":[9],"条件":"须弥座暴雨夜持双管红霰弹枪近距轰碎尸守并凭巨汉怪力单手死转深潜回收绞盘时","六维":["强·天生怪力","弱","中","强·铁塔体魄","中","强·执行局贴身铁卫"]}]}},"苏晓樯":{"1":{"档位":"T2","种属":"纯血人类（毫无龙族血统，却凭过人魄力、千亿矿门财力与敢爱敢恨的侠气在凡俗商海独当一面的普通人类奇女子）","能力":"无言灵；精通家族矿业经营谈判、识破工程虚报账目及用钞能力与气场弹压医院官僚和豪门叔辈","武装":"无武力装备（日常“武器”为无限额家族黑金银行卡、一叠五十万现金支票与踩人脚面极疼的红底细高跟鞋）","形态":[{"常态":[0],"峰值":[0],"条件":"在丽晶酒店面试及校园日常中展现富家大小姐骄傲气场时","六维":["弱","弱","弱","弱","弱","弱"]}]},"4A":{"档位":"T2","种属":"纯血人类（毫无龙族血统，却凭过人魄力、千亿矿门财力与敢爱敢恨的侠气在凡俗商海独当一面的普通人类奇女子）","能力":"无言灵；精通家族矿业经营谈判、识破工程虚报账目及用钞能力与气场弹压医院官僚和豪门叔辈","武装":"无武力装备（日常“武器”为无限额家族黑金银行卡、一叠五十万现金支票与踩人脚面极疼的红底细高跟鞋）","形态":[{"常态":[0],"峰值":[0],"条件":"穿Dior黑套裙冲入市精神病院舌战医生强签假条救出路明非时","六维":["弱","弱","弱","弱","中","强"]}]},"5A":{"档位":"T2","种属":"纯血人类（毫无龙族血统，却凭过人魄力、千亿矿门财力与敢爱敢恨的侠气在凡俗商海独当一面的普通人类奇女子）","能力":"无言灵；精通家族矿业经营谈判、识破工程虚报账目及用钞能力与气场弹压医院官僚和豪门叔辈","武装":"无武力装备（日常“武器”为无限额家族黑金银行卡、一叠五十万现金支票与踩人脚面极疼的红底细高跟鞋）","形态":[{"常态":[0],"峰值":[0],"条件":"穿Dior黑套裙冲入市精神病院舌战医生强签假条救出路明非时","六维":["弱","弱","弱","弱","中","强"]}]},"4B":{"档位":"T2","种属":"纯血人类（毫无龙族血统，却凭过人魄力、千亿矿门财力与敢爱敢恨的侠气在凡俗商海独当一面的普通人类奇女子）","能力":"无言灵；精通家族矿业经营谈判、识破工程虚报账目及用钞能力与气场弹压医院官僚和豪门叔辈","武装":"无武力装备（日常“武器”为无限额家族黑金银行卡、一叠五十万现金支票与踩人脚面极疼的红底细高跟鞋）","形态":[{"常态":[0],"峰值":[0],"条件":"在医院以脑筋急转弯力证路明非正常签条救人并在凉亭雨夜赤足共勉道别时","六维":["弱","弱","弱","弱","中","强"]}]}},"弗罗斯特·加图索":{"2":{"档位":"T2","种属":"混血种｜A级王牌世家高纯血统（虽因早年伤病常拄手杖、足不出户坐镇罗马办公，实则潜修日本东密手印与西洋击剑合流的顶尖武技）","能力":"高阶空气限制型言灵（展开领域后可将周遭空气化作粘稠胶质大幅迟滞敌人动作）及日本东密「外狮子印」秘术激发法","武装":"藏有锋利西洋刺剑的贵族手杖（杖剑）、提炼自康斯坦丁龙骨的火元素炼金杀器「火之牙（焚烧之血）」、校董会最高权限白卡及罗马银行地下八百米防核金库酸液琥珀封锁系统","形态":[{"常态":[13],"峰值":[13],"条件":"远程调度校董会白卡、康斯坦丁贤者之石武装与全球家族情报网控局时","六维":["强","强","中","中","强","极强"]}]},"3":{"档位":"T2","种属":"混血种｜A级王牌世家高纯血统（虽因早年伤病常拄手杖、足不出户坐镇罗马办公，实则潜修日本东密手印与西洋击剑合流的顶尖武技）","能力":"高阶空气限制型言灵（展开领域后可将周遭空气化作粘稠胶质大幅迟滞敌人动作）及日本东密「外狮子印」秘术激发法","武装":"藏有锋利西洋刺剑的贵族手杖（杖剑）、提炼自康斯坦丁龙骨的火元素炼金杀器「火之牙（焚烧之血）」、校董会最高权限白卡及罗马银行地下八百米防核金库酸液琥珀封锁系统","形态":[{"常态":[13],"峰值":[13],"条件":"远程调度校董会白卡、康斯坦丁贤者之石武装与全球家族情报网控局时","六维":["强","强","中","中","强","极强"]}]},"4A":{"档位":"T2","种属":"混血种｜A级王牌世家高纯血统（虽因早年伤病常拄手杖、足不出户坐镇罗马办公，实则潜修日本东密手印与西洋击剑合流的顶尖武技）","能力":"高阶空气限制型言灵（展开领域后可将周遭空气化作粘稠胶质大幅迟滞敌人动作）及日本东密「外狮子印」秘术激发法","武装":"藏有锋利西洋刺剑的贵族手杖（杖剑）、提炼自康斯坦丁龙骨的火元素炼金杀器「火之牙（焚烧之血）」、校董会最高权限白卡及罗马银行地下八百米防核金库酸液琥珀封锁系统","形态":[{"常态":[13],"峰值":[14],"条件":"率骨质化精锐保镖死战白衣死神并授权熔毁万亿黄金储备锁死金库时","六维":["强","强","中","中","强","极强"]}]},"4B":{"档位":"T2","种属":"混血种｜A级王牌世家高纯血统（虽因早年伤病常拄手杖、足不出户坐镇罗马办公，实则潜修日本东密手印与西洋击剑合流的顶尖武技）","能力":"高阶空气限制型言灵（展开领域后可将周遭空气化作粘稠胶质大幅迟滞敌人动作）及日本东密「外狮子印」秘术激发法","武装":"黑檀杖剑、康斯坦丁「火之牙」炼金炸弹与金库强酸琥珀封锁系统","形态":[{"常态":[13],"峰值":[14],"条件":"假跪诱敌突结东密外狮子印拔杖剑展开粘稠空气领域刺敌并投火之牙灌酸同归时","六维":["强·东密杖剑","强·粘稠空气领域","中","中","强","极强"]}]}},"苏小妍":{"0":{"档位":"T2","种属":"普通人类（无龙族血统，对混血种与尼伯龙根世界一无所知）","能力":"无","武装":"无（日常随身仅带名牌手袋、巧克力糖果或偷偷藏起解馋的小酒壶）","形态":[{"常态":[0],"峰值":[0],"条件":"日常健康状态无任何超凡血统与格斗训练加持时","六维":["无","无","弱","弱","弱·母爱执念","无"]}]},"2":{"档位":"T2","种属":"普通人类（无龙族血统，对混血种与尼伯龙根世界一无所知）","能力":"无","武装":"无（日常随身仅带名牌手袋、巧克力糖果或偷偷藏起解馋的小酒壶）","形态":[{"常态":[0],"峰值":[0],"条件":"日常健康状态无任何超凡血统与格斗训练加持时","六维":["无","无","弱","弱","弱·母爱执念","无"]}]},"4A":{"档位":"T2","种属":"普通人类（无龙族血统，对混血种与尼伯龙根世界一无所知）","能力":"无","武装":"无（日常随身仅带名牌手袋、巧克力糖果或偷偷藏起解馋的小酒壶）","形态":[{"常态":[0],"峰值":[0],"条件":"日常健康状态无任何超凡血统与格斗训练加持时","六维":["无","无","弱","弱","弱·母爱执念","无"]}]},"4B":{"档位":"T2","种属":"普通人类（无龙族血统，对混血种与尼伯龙根世界一无所知）","能力":"无","武装":"无（日常随身仅带名牌手袋、巧克力糖果或偷偷藏起解馋的小酒壶）","形态":[{"常态":[0],"峰值":[0],"条件":"日常健康状态无任何超凡血统与格斗训练加持时","六维":["无","无","弱","弱","弱·母爱执念","无"]}]}},"维多利亚·斯诺顿":{"4A":{"档位":"T2","种属":"混血种｜英国古老贵族混血世家B+级血统","能力":"言灵·刹那（序列号72，可短时倍增自身神经反应与拔枪扣扳机速率，实现密集高速连射与精准锁敌）","武装":"双持格洛克手枪、SDM-R精确射手步枪；东京围猎期间执掌装备部特制三公里卫星直联智能制导重型狙击枪（配红外热成像瞄准头盔、贤者之石子弹及康斯坦丁骨骸火元素晶石弹）","形态":[{"常态":[7],"峰值":[8],"条件":"开启言灵·刹那配合双枪或精确步枪高速点射诱敌时","六维":["中","强·刹那速射","强","中","强·重狙制导","强"]}]},"5A":{"档位":"T2","种属":"混血种｜英国古老贵族混血世家B+级血统","能力":"言灵·刹那（序列号72，可短时倍增自身神经反应与拔枪扣扳机速率，实现密集高速连射与精准锁敌）","武装":"双持格洛克手枪、SDM-R精确射手步枪；东京围猎期间执掌装备部特制三公里卫星直联智能制导重型狙击枪（配红外热成像瞄准头盔、贤者之石子弹及康斯坦丁骨骸火元素晶石弹）","形态":[{"常态":[7],"峰值":[13],"条件":"架设装备部三公里卫星直联智能制导重狙装填贤者之石或火元素晶石弹远程猎杀时","六维":["中","强·刹那速射","强","中","强·重狙制导","强"]}]},"4B":{"档位":"T2","种属":"混血种｜英国古老贵族混血世家B+级血统","能力":"言灵·刹那（序列号72，可短时倍增自身神经反应与拔枪扣扳机速率，实现密集高速连射与精准锁敌）","武装":"双持格洛克手枪、SDM-R精确射手步枪；东京围猎期间执掌装备部特制三公里卫星直联智能制导重型狙击枪（配红外热成像瞄准头盔、贤者之石子弹及康斯坦丁骨骸火元素晶石弹）","形态":[{"常态":[7],"峰值":[8],"条件":"开启言灵·刹那配合双枪或精确步枪高速点射诱敌时","六维":["中","强·刹那速射","强","中","强·重狙制导","强"]}]}},"风魔小太郎":{"3":{"档位":"T2","种属":"混血种｜白王血裔（蛇岐八家外五家历代传承的高纯度古流忍者血脉）","能力":"风魔一族古流忍术与气息隐匿暗杀术（擅长潜伏侦察、高速攀跃与近身短刃割喉）","武装":"家主贴身切腹白鞘怀剑（短刀）、忍者战术暗器；绝境断后时亦敢徒手抱起引燃的汽油桶发起同归冲锋","形态":[{"常态":[9],"峰值":[11],"条件":"拔出切腹怀剑杀穿猛鬼众蛙人阵线或浑身浴血抱燃桶决死突击时","六维":["强·古流短刃忍术","中","强·忍者身法","中·年迈","强·玉石俱焚意志","极强"]}]}},"上杉越":{"0":{"档位":"T2","种属":"混血种｜白王血裔·正统自然「皇」（中日法三国混血，未经基因试管改造而自然降生的最高阶人形巨龙，纯粹血统强度与龙骨肉身凌驾于试管双子之上，晚年全身器官衰竭三十年仍凭皇血强行吊命）","能力":"禁忌言灵·黑日（超越言灵周期表常规序列的皇血极意，高速吞噬空气制造超高温低压黑色日轮力场将卷入万物炭化粉化，施术者陨落瞬间坍缩为吞没一切的超高引力场，唯后背留有防御盲区）；融会贯通全日本古流剑术，可开启坚韧逼近纯血龙躯的「龙骨状态」","武装":"日常仅执拉面竹筷与汤勺；披挂出征时背负一整袋和泉守兼定、三日月宗近、唐样大刀等日本国宝级古名刀（随手用废即弃），并能零排斥瞬间唤醒驾驭炼金神兵「七宗罪」之暴怒与贪婪","形态":[{"常态":[16],"峰值":[18],"条件":"开启正统皇血龙骨状态燃烧生命展开最强禁忌言灵·黑日坍缩时","六维":["极强·融通日本古流刀术","极强·黑日湮灭坍缩","强","极强·正统皇龙骨","强·零排斥唤醒七宗罪","强"]}]},"3":{"档位":"T2","种属":"混血种｜白王血裔·正统自然「皇」（中日法三国混血，未经基因试管改造而自然降生的最高阶人形巨龙，纯粹血统强度与龙骨肉身凌驾于试管双子之上，晚年全身器官衰竭三十年仍凭皇血强行吊命）","能力":"禁忌言灵·黑日（超越言灵周期表常规序列的皇血极意，高速吞噬空气制造超高温低压黑色日轮力场将卷入万物炭化粉化，施术者陨落瞬间坍缩为吞没一切的超高引力场，唯后背留有防御盲区）；融会贯通全日本古流剑术，可开启坚韧逼近纯血龙躯的「龙骨状态」","武装":"日常仅执拉面竹筷与汤勺；披挂出征时背负一整袋和泉守兼定、三日月宗近、唐样大刀等日本国宝级古名刀（随手用废即弃），并能零排斥瞬间唤醒驾驭炼金神兵「七宗罪」之暴怒与贪婪","形态":[{"常态":[17],"峰值":[18],"条件":"开启正统皇血龙骨状态燃烧生命展开最强禁忌言灵·黑日坍缩时","六维":["极强·融通日本古流刀术","极强·黑日湮灭坍缩","强","极强·正统皇龙骨","强·零排斥唤醒七宗罪","强"]}]}},"伊莎贝尔":{"4A":{"档位":"T2","种属":"混血种｜西班牙混血世家B级高阶精锐血统","能力":"失传古西班牙战舞近身搏杀术（将佛朗明哥式的凌厉旋转步法融入高爆发旋踢与突袭锁技）","武装":"平时驾驶敞篷布加迪威龙处理学生会公务；狩猎外勤期配备战术防毒面具、执行部制式冲锋枪及武装直升机重火力指挥终端","形态":[{"常态":[8],"峰值":[8],"条件":"施展古西班牙战舞步法近身旋踢突袭配合战术枪械作战时","六维":["强·古西班牙战舞旋踢","中","强·舞步身法","中","中","强·临危夺权决断"]}]},"5A":{"档位":"T2","种属":"混血种｜西班牙混血世家B级高阶精锐血统","能力":"失传古西班牙战舞近身搏杀术（将佛朗明哥式的凌厉旋转步法融入高爆发旋踢与突袭锁技）","武装":"平时驾驶敞篷布加迪威龙处理学生会公务；狩猎外勤期配备战术防毒面具、执行部制式冲锋枪及武装直升机重火力指挥终端","形态":[{"常态":[8],"峰值":[8],"条件":"施展古西班牙战舞步法近身旋踢突袭配合战术枪械作战时","六维":["强·古西班牙战舞旋踢","中","强·舞步身法","中","中","强·临危夺权决断"]}]},"4B":{"档位":"T2","种属":"混血种｜西班牙混血世家B级高阶精锐血统","能力":"失传古西班牙战舞近身搏杀术（将佛朗明哥式的凌厉旋转步法融入高爆发旋踢与突袭锁技）","武装":"平时驾驶敞篷布加迪威龙处理学生会公务；狩猎外勤期配备战术防毒面具、执行部制式冲锋枪及武装直升机重火力指挥终端","形态":[{"常态":[8],"峰值":[8],"条件":"施展古西班牙战舞步法近身旋踢突袭配合战术枪械作战时","六维":["强·古西班牙战舞旋踢","中","强·舞步身法","中","中","强·临危夺权决断"]}]}},"文森特·冯·安德烈斯":{"4A":{"档位":"T2","种属":"混血种｜受1943年北极神国之门外溢力量洗礼延寿的B级高阶混血种（苟活近百岁仍保有超常记牌算力与混血体魄，实则外强中干）","能力":"超常瞬时记忆心算力（可在赌场精准记下八副扑克牌序列）；掌控破冰船圣女克隆体惩戒密钥与底舱水银镇压机关","武装":"电动代步轮椅、武装侍女及女武神护卫队、惩罚克隆圣女的皮鞭，以及封存二战北极神门航迹星图的黑木秘匣","形态":[{"常态":[8],"峰值":[8],"条件":"依仗神门洗礼延寿的混血体魄调度破冰船武装护卫与底舱水银机关时","六维":["弱·年迈佝偻","中","弱·依赖轮椅","中·神门延寿","强·八副记牌与克隆看守","中·欺软怕硬"]}]},"4B":{"档位":"T2","种属":"混血种｜受1943年北极神国之门外溢力量洗礼延寿的B级高阶混血种（苟活近百岁仍保有超常记牌算力与混血体魄，实则外强中干）","能力":"超常瞬时记忆心算力（可在赌场精准记下八副扑克牌序列）；掌控破冰船圣女克隆体惩戒密钥与底舱水银镇压机关","武装":"电动代步轮椅、武装侍女及女武神护卫队、惩罚克隆圣女的皮鞭，以及封存二战北极神门航迹星图的黑木秘匣","形态":[{"常态":[8],"峰值":[8],"条件":"依仗神门洗礼延寿的混血体魄调度破冰船武装护卫与底舱水银机关时","六维":["弱·年迈佝偻","中","弱·依赖轮椅","中·神门延寿","强·八副记牌与克隆看守","中·欺软怕硬"]}]}},"婶婶":{"1":{"档位":"T2","种属":"普通人类（无任何龙族血统，百分百现实市井烟火气代表）","能力":"无（拥有令少年路明非闻声秒怂的六年屋檐余威与麻将桌狮吼功）","武装":"锅铲、盐罐、麻将牌及给醉酒老公灌姜茶的漏斗","形态":[{"常态":[0],"峰值":[0],"条件":"以为侄子在日本遭黑社会毒手时冲入防暴警群捶打警察撒泼讨命态","六维":["无·盐罐锅铲","无","弱","弱","弱·市井泼辣","无"]}]},"2":{"档位":"T2","种属":"普通人类（无任何龙族血统，百分百现实市井烟火气代表）","能力":"无（拥有令少年路明非闻声秒怂的六年屋檐余威与麻将桌狮吼功）","武装":"锅铲、盐罐、麻将牌及给醉酒老公灌姜茶的漏斗","形态":[{"常态":[0],"峰值":[0],"条件":"以为侄子在日本遭黑社会毒手时冲入防暴警群捶打警察撒泼讨命态","六维":["无·盐罐锅铲","无","弱","弱","弱·市井泼辣","无"]}]},"3":{"档位":"T2","种属":"普通人类（无任何龙族血统，百分百现实市井烟火气代表）","能力":"无（拥有令少年路明非闻声秒怂的六年屋檐余威与麻将桌狮吼功）","武装":"锅铲、盐罐、麻将牌及给醉酒老公灌姜茶的漏斗","形态":[{"常态":[0],"峰值":[0],"条件":"以为侄子在日本遭黑社会毒手时冲入防暴警群捶打警察撒泼讨命态","六维":["无·盐罐锅铲","无","弱","弱","弱·市井泼辣","无"]}]},"4A":{"档位":"T2","种属":"普通人类（无任何龙族血统，百分百现实市井烟火气代表）","能力":"无（拥有令少年路明非闻声秒怂的六年屋檐余威与麻将桌狮吼功）","武装":"锅铲、盐罐、麻将牌及给醉酒老公灌姜茶的漏斗","形态":[{"常态":[0],"峰值":[0],"条件":"以为侄子在日本遭黑社会毒手时冲入防暴警群捶打警察撒泼讨命态","六维":["无·盐罐锅铲","无","弱","弱","弱·市井泼辣","无"]}]},"4B":{"档位":"T2","种属":"普通人类（无任何龙族血统，百分百现实市井烟火气代表）","能力":"无（拥有令少年路明非闻声秒怂的六年屋檐余威与麻将桌狮吼功）","武装":"锅铲、盐罐、麻将牌及给醉酒老公灌姜茶的漏斗","形态":[{"常态":[0],"峰值":[0],"条件":"以为侄子在日本遭黑社会毒手时冲入防暴警群捶打警察撒泼讨命态","六维":["无·盐罐锅铲","无","弱","弱","弱·市井泼辣","无"]}]}},"庞贝·加图索":{"0":{"档位":"T2","种属":"混血种｜加图索家族嫡系超凡血统（平日装作沉迷女色的花花公子种马，实则深藏与昂热同源的时间系绝顶血统底蕴，无形屏障足以不动声色抵消嗜龙血者贝奥武夫的全开威压）","能力":"高阶时间系言灵·时间零级隐秘权能与无形力场屏障（深藏不露，唯在英灵殿逼宫与压服长老团时偶露峥嵘）","武装":"本人日常不佩刀枪，仅把玩昂热式最高权限黑卡；战略层面执掌加图索家族与俄航天局联合研制的1020公里极轨天基动能武器「天谴（达摩克利斯之剑）」及跨国调动攻击核潜艇舰队的世俗霸权","形态":[{"常态":[13],"峰值":[15],"条件":"卸下纨绔伪装展露加图索家主隐藏的时间零级血统底蕴与无形威压屏障时","六维":["强·深藏不露","强·时间系高阶底蕴","极强","强·无形力场抵威压","极强·天基战略与地球物理","极强·老狐狸政略"]}]},"3":{"档位":"T2","种属":"混血种｜加图索家族嫡系超凡血统（平日装作沉迷女色的花花公子种马，实则深藏与昂热同源的时间系绝顶血统底蕴，无形屏障足以不动声色抵消嗜龙血者贝奥武夫的全开威压）","能力":"高阶时间系言灵·时间零级隐秘权能与无形力场屏障（深藏不露，唯在英灵殿逼宫与压服长老团时偶露峥嵘）","武装":"本人日常不佩刀枪，仅把玩昂热式最高权限黑卡；战略层面执掌加图索家族与俄航天局联合研制的1020公里极轨天基动能武器「天谴（达摩克利斯之剑）」及跨国调动攻击核潜艇舰队的世俗霸权","形态":[{"常态":[13],"峰值":[15],"条件":"卸下纨绔伪装展露加图索家主隐藏的时间零级血统底蕴与无形威压屏障时","六维":["强·深藏不露","强·时间系高阶底蕴","极强","强·无形力场抵威压","极强·天基战略与地球物理","极强·老狐狸政略"]}]},"4A":{"档位":"T2","种属":"混血种｜加图索家族嫡系超凡血统（平日装作沉迷女色的花花公子种马，实则深藏与昂热同源的时间系绝顶血统底蕴，无形屏障足以不动声色抵消嗜龙血者贝奥武夫的全开威压）","能力":"高阶时间系言灵·时间零级隐秘权能与无形力场屏障（深藏不露，唯在英灵殿逼宫与压服长老团时偶露峥嵘）","武装":"本人日常不佩刀枪，仅把玩昂热式最高权限黑卡；战略层面执掌加图索家族与俄航天局联合研制的1020公里极轨天基动能武器「天谴（达摩克利斯之剑）」及跨国调动攻击核潜艇舰队的世俗霸权","形态":[{"常态":[13],"峰值":[15],"条件":"卸下纨绔伪装展露加图索家主隐藏的时间零级血统底蕴与无形威压屏障时","六维":["强·深藏不露","强·时间系高阶底蕴","极强","强·无形力场抵威压","极强·天基战略与地球物理","极强·老狐狸政略"]}]},"5A":{"档位":"T2","种属":"混血种｜加图索家族嫡系超凡血统（平日装作沉迷女色的花花公子种马，实则深藏与昂热同源的时间系绝顶血统底蕴，无形屏障足以不动声色抵消嗜龙血者贝奥武夫的全开威压）","能力":"高阶时间系言灵·时间零级隐秘权能与无形力场屏障（深藏不露，唯在英灵殿逼宫与压服长老团时偶露峥嵘）","武装":"本人日常不佩刀枪，仅把玩昂热式最高权限黑卡；战略层面执掌加图索家族与俄航天局联合研制的1020公里极轨天基动能武器「天谴（达摩克利斯之剑）」及跨国调动攻击核潜艇舰队的世俗霸权","形态":[{"常态":[13],"峰值":[15],"条件":"卸下纨绔伪装展露加图索家主隐藏的时间零级血统底蕴与无形威压屏障时","六维":["强·深藏不露","强·时间系高阶底蕴","极强","强·无形力场抵威压","极强·天基战略与地球物理","极强·老狐狸政略"]}]},"4B":{"档位":"T2","种属":"混血种｜加图索家族嫡系超凡血统（平日装作沉迷女色的花花公子种马，实则深藏与昂热同源的时间系绝顶血统底蕴，无形屏障足以不动声色抵消嗜龙血者贝奥武夫的全开威压）","能力":"高阶时间系言灵·时间零级隐秘权能与无形力场屏障（深藏不露，唯在英灵殿逼宫与压服长老团时偶露峥嵘）","武装":"本人日常不佩刀枪，仅把玩昂热式最高权限黑卡；战略层面执掌加图索家族与俄航天局联合研制的1020公里极轨天基动能武器「天谴（达摩克利斯之剑）」及跨国调动攻击核潜艇舰队的世俗霸权","形态":[{"常态":[13],"峰值":[15],"条件":"卸下纨绔伪装展露加图索家主隐藏的时间零级血统底蕴与无形威压屏障时","六维":["强·深藏不露","强·时间系高阶底蕴","极强","强·无形力场抵威压","极强·天基战略与地球物理","极强·老狐狸政略"]}]}},"雪":{"5A":{"档位":"T2","种属":"混血种｜极高危原生神秘龙裔血统（受「落日地」远古神明气息与冰海惨剧刺激觉醒，威压令五首海德拉幼蛇群天生畏惧退避，无需龙文即可凭母语吼出范围咒杀言灵）","能力":"死字声波言灵（类似序列号111至高杀伐言灵·审判的原生母语诅咒，无需吟唱龙文，仅凭爱斯基摩语吼出高亢“死”字即可穿透全舰钢铁舱壁直击生物意识与脏器，瞬灭千百条龙血幼蛇并震退成年巨蛇群，过近的普通人类亦会遭受脏器延迟灰化的致命余波）","武装":"随身紧握一枚拆掉引信芯子的旧手榴弹（后期扎束北极熊皮腰别长柄手榴弹以备随时自尽免落神手）；心脏主动脉被施耐德安排植入铂金细丝微创「动脉锁」","形态":[{"常态":[11],"峰值":[14],"条件":"为护阿巴斯燃起金瞳爆发死字声波言灵瞬灭海德拉千百幼蛇并震退全船巨蛇群时","六维":["弱·幼女体格与野性撕咬","极强·无差别死字声波咒杀","中","中","强·龙威慑蛇","弱·原始猎人直觉"]}]}},"宫本志雄":{"3":{"档位":"T2","种属":"混血种｜白王血裔（蛇岐八家外五家技术派高血统家主，偏向科研与炼金工程专精，单兵武力在众家主中相对薄弱）","能力":"未知（专精炼金军工改造、深海抗压装备研发、地质声波探测及重型工程机械极限超载操控）","武装":"家主礼仪佩刀（红井督战时获赐大家长信物名刀「菊一文字则宗」）；主持研发悬浮平面钢珠深水炸弹网、记忆金属改装版「迪里雅斯特号」深潜器，以及红井屠神五千吨水银池配3000摄氏度铝热剂燃烧弹与120吨超级掘进机系统","形态":[{"常态":[9],"峰值":[9],"条件":"佩戴名刀菊一文字则宗立于红井一线超载操控百吨超级掘进机决死凿岩时","六维":["中·学者家主","中","中","中","极强·岩流炼金军工与屠神工程","极强·双声波破局智将"]}]}},"樱井七海":{"3":{"档位":"T2","种属":"混血种｜白王血裔（蛇岐八家外五家掌管政商财权与监察的高纯度女家主血统）","能力":"未知（精通日本古流剑道居合与近身刀术体技，徒手一记刀术耳光「右雉」即可扇懵疏于防备的高阶混血种）","武装":"家主贴身切腹白鞘怀剑；继任代理大家长后执掌红鞘白木装家传太刀，统率蛇岐八家残部精锐与暴走族机车军团","形态":[{"常态":[9],"峰值":[9],"条件":"拔出切腹怀剑护卫源稚生杀出高天原重围时","六维":["强·古流刀术右雉","中","强","中","强·豪门铁腕与黑道大义","强·政商调度与全局决断"]}]},"5A":{"档位":"T2","种属":"混血种｜白王血裔（蛇岐八家外五家掌管政商财权与监察的高纯度女家主血统）","能力":"未知（精通日本古流剑道居合与近身刀术体技，徒手一记刀术耳光「右雉」即可扇懵疏于防备的高阶混血种）","武装":"家主贴身切腹白鞘怀剑；继任代理大家长后执掌红鞘白木装家传太刀，统率蛇岐八家残部精锐与暴走族机车军团","形态":[{"常态":[11],"峰值":[11],"条件":"提红鞘白木太刀率蛇岐八家全军与暴走族机车队雨夜封院死保陈墨瞳时","六维":["强·古流刀术右雉","中","强","中","强·豪门铁腕与黑道大义","强·政商调度与全局决断"]}]}},"邵一峰":{"4A":{"档位":"T2","种属":"普通人类（无龙族血统，曾接受过诺诺四十八小时记忆消除针剂善后）","能力":"无","武装":"无（坐拥红色法拉利、无牌德国走私越野房车、黑太子集团铂金名片及私人高端医疗诊所资源）","形态":[{"常态":[0],"峰值":[0],"条件":"日常状态无任何龙血言灵与格斗训练加持时","六维":["无","无","弱","弱","无","无"]}]},"5A":{"档位":"T2","种属":"普通人类（无龙族血统，曾接受过诺诺四十八小时记忆消除针剂善后）","能力":"无","武装":"无（坐拥红色法拉利、无牌德国走私越野房车、黑太子集团铂金名片及私人高端医疗诊所资源）","形态":[{"常态":[0],"峰值":[0],"条件":"日常状态无任何龙血言灵与格斗训练加持时","六维":["无","无","弱","弱","无","无"]}]},"4B":{"档位":"T2","种属":"普通人类（无龙族血统，曾接受过诺诺四十八小时记忆消除针剂善后）","能力":"无","武装":"无（坐拥红色法拉利、无牌德国走私越野房车、黑太子集团铂金名片及私人高端医疗诊所资源）","形态":[{"常态":[0],"峰值":[0],"条件":"日常状态无任何龙血言灵与格斗训练加持时","六维":["无","无","弱","弱","无","无"]}]}},"冈萨雷斯":{"4A":{"档位":"T2","种属":"混血种｜卡塞尔学院C级常规混血血统（无显赫贵族家世与顶尖杀伐言灵，胜在观察敏锐与绝境舍身血性）","能力":"未知（专精高倍光学观察索敌、战术越野驾驶与小队重火力协同）","武装":"高倍军用望远镜、执行部制式手枪与冲锋枪（装填弗里嘉麻醉弹或实弹）、战术越野接应车辆","形态":[{"常态":[7],"峰值":[8],"条件":"克服高阶龙威恐惧飞身舍命护住搭档或参与狩猎组重火力索降协同时","六维":["中·舍身抱腿","弱","中·战术驾驶","中","强·克服龙威勇气","强·观察索敌与接应"]}]},"5A":{"档位":"T2","种属":"混血种｜卡塞尔学院C级常规混血血统（无显赫贵族家世与顶尖杀伐言灵，胜在观察敏锐与绝境舍身血性）","能力":"未知（专精高倍光学观察索敌、战术越野驾驶与小队重火力协同）","武装":"高倍军用望远镜、执行部制式手枪与冲锋枪（装填弗里嘉麻醉弹或实弹）、战术越野接应车辆","形态":[{"常态":[7],"峰值":[8],"条件":"克服高阶龙威恐惧飞身舍命护住搭档或参与狩猎组重火力索降协同时","六维":["中·舍身抱腿","弱","中·战术驾驶","中","强·克服龙威勇气","强·观察索敌与接应"]}]},"4B":{"档位":"T2","种属":"混血种｜卡塞尔学院C级常规混血血统（无显赫贵族家世与顶尖杀伐言灵，胜在观察敏锐与绝境舍身血性）","能力":"未知（专精高倍光学观察索敌、战术越野驾驶与小队重火力协同）","武装":"高倍军用望远镜、执行部制式手枪与冲锋枪（装填弗里嘉麻醉弹或实弹）、战术越野接应车辆","形态":[{"常态":[7],"峰值":[8],"条件":"克服高阶龙威恐惧飞身舍命护住搭档或参与狩猎组重火力索降协同时","六维":["中·舍身抱腿","弱","中·战术驾驶","中","强·克服龙威勇气","强·观察索敌与接应"]}]}},"图灵":{"4A":{"档位":"T2","种属":"混血种｜秘党古老世家B级高阶延寿混血血统（凭高纯度血统与现代医疗休眠技术存活逾百岁，偏向智略推演与高层议事决策，非一线冲锋武斗派）","能力":"未知（深谙电子网络逻辑、言灵机制推演与全球战略风险管控）","武装":"秘党元老最高权限表决黑卡；决策层面与贝奥武夫、范德比尔特共同执掌战争人格EVA调度权及全球秘党分部动员令","形态":[{"常态":[7],"峰值":[7],"条件":"坐镇卡塞尔学院英灵殿参与元老会最高战时戒严与跨国督战决策时","六维":["弱·百岁高龄","中","弱","中·混血长寿","强·网络与战略洞察","强·全局审慎制衡"]}]},"5A":{"档位":"T2","种属":"混血种｜秘党古老世家B级高阶延寿混血血统（凭高纯度血统与现代医疗休眠技术存活逾百岁，偏向智略推演与高层议事决策，非一线冲锋武斗派）","能力":"未知（深谙电子网络逻辑、言灵机制推演与全球战略风险管控）","武装":"秘党元老最高权限表决黑卡；决策层面与贝奥武夫、范德比尔特共同执掌战争人格EVA调度权及全球秘党分部动员令","形态":[{"常态":[7],"峰值":[7],"条件":"坐镇卡塞尔学院英灵殿参与元老会最高战时戒严与跨国督战决策时","六维":["弱·百岁高龄","中","弱","中·混血长寿","强·网络与战略洞察","强·全局审慎制衡"]}]}},"梅涅克·卡塞尔":{"0":{"档位":"T2","种属":"混血种｜秘党青年一代最强超A级混血血统（黄金瞳过于炽烈常年需戴茶色眼镜遮掩；掌握深度暴血秘术，不仅可免疫初代种龙威跪拜压制并维持近一小时巅峰战力，更能突破人形极限在背后生出铁青色龙类膜翼）","能力":"言灵·莱茵（序列号112，超越常规混血种承载极限的毁灭性高危言灵，引爆瞬间释放堪比小型战术核爆的光热冲击波与空间撕裂伟力，施展即意味着与强敌同归于尽）","武装":"十八世纪失传的奥斯曼帝国冷锻花纹钢特长「亚特坎长刀」（泛幽蓝微光，其折断的陨铁刀头后被昂热重铸为随身折刀传承百年），辅以浸渍银汞毒剂的犍陀罗花纹枪弹防线","形态":[{"常态":[14],"峰值":[18],"条件":"开启深度暴血生出铁青膜翼并引爆序列112毁灭言灵·莱茵与复苏初代种李雾月同归殉道时","六维":["极强·亚特坎冷锻长刀","极强·序列112莱茵同归","极强·膜翼暴血","强·免疫龙威维持一小时","极强·狮心薪火意志","强"]}]}},"犬山贺":{"0":{"档位":"T2","种属":"混血种｜白王血裔（皇血之下蛇岐八家顶尖高纯度混血种，晚年血统趋向鬼化临界）","能力":"言灵·刹那（序列号72，青铜与火之王／天空与风之王复合极速言灵，毕生在昂热仇恨教育鞭策下苦修推至八阶256倍超音速极限，超负荷释放会令衰老骨骼与肌肉寸寸崩裂）","武装":"日本古流炼金铭刀（居合拔刀斩配置，私藏名剑「一文字则宗」赠师切磋）与家主黑纹羽织礼服","形态":[{"常态":[13],"峰值":[15],"条件":"强行开启八阶256倍言灵·刹那突破音障施展居合极速拔刀斩时","六维":["极强·居合拔刀","强·八阶神速","极强·破音速","中·年迈","中","极强"]}]},"3":{"档位":"T2","种属":"混血种｜白王血裔（皇血之下蛇岐八家顶尖高纯度混血种，晚年血统趋向鬼化临界）","能力":"言灵·刹那（序列号72，青铜与火之王／天空与风之王复合极速言灵，毕生在昂热仇恨教育鞭策下苦修推至八阶256倍超音速极限，超负荷释放会令衰老骨骼与肌肉寸寸崩裂）","武装":"日本古流炼金铭刀（居合拔刀斩配置，私藏名剑「一文字则宗」赠师切磋）与家主黑纹羽织礼服","形态":[{"常态":[13],"峰值":[15],"条件":"强行开启八阶256倍言灵·刹那突破音障施展居合极速拔刀斩时","六维":["极强·居合拔刀","强·八阶神速","极强·破音速","中·年迈","中","极强"]}]}},"藤原信之介":{"5A":{"档位":"T2","种属":"混血种｜加图索长老团暗藏的超A级门槛刺客血统（天生一张人畜无害的娃娃脸极具欺骗性，言灵位阶极高但纯粹肉体肌力并不出众）","能力":"言灵·时间零（序列号84，与校长昂热同序列的超高阶时间系言灵，可大幅压缩自身周围时间流速实现近乎瞬移的折刀必杀，唯领域压缩倍率与持续力尚不及百岁昂热）","武装":"刺客贴身炼金折刀、消音手枪，以及可暗中切入卡塞尔狩猎组最高指挥专用加密频道的通讯终端","形态":[{"常态":[13],"峰值":[15],"条件":"撕下唯诺伪装开启隐藏高阶言灵·时间零实施极速折刀斩首时","六维":["强·时间零折刀暗杀","极强·序列84时间零","极强·时间流速压缩","中·肉体肌力偏弱","强·绵里藏针潜伏","强·借刀杀人算计"]}]}},"路山彦":{"0":{"档位":"T2","种属":"混血种｜东方古老S／超A潜力路氏混血家族血统（在国内早有妻儿延续血脉；掌握狮心会禁忌「暴血」秘术，开启后全身刺破皮肤覆满铁青龙鳞，虽承受十倍银汞蒸气剧毒反噬仍能硬顶初代种王域）","能力":"言灵·镰鼬（序列号59，释放成群风妖全方位听风锁敌，配合双枪百发百中）→ 暴血进阶「言灵·吸血镰」（序列号71，将侦测风妖化为撕裂实体的狂暴风刃镰鼬群，可切入初代种浓雾王域近身搏杀）","武装":"梅涅克委托克虏伯枪械技师量身特制的大容量弹仓双支银色大口径左轮手枪（单轮可连续倾泻四十发浸渍银汞毒剂的犍陀罗花纹重弹，双枪齐发可同时贯穿两只飞鸟双目）","形态":[{"常态":[13],"峰值":[15],"条件":"开启暴血覆满铁青龙鳞令镰鼬进阶言灵·吸血镰顶住王域与十倍汞毒死锁龙王时","六维":["强·双枪近战与肉身锁翼","强·镰鼬进阶吸血镰","强·四十发双枪速射","强·铁青龙鳞硬抗穿心","极强·自毁双目破龙瞳","极强·师徒狙杀喂靶战术"]}]}},"汉高":{"2":{"档位":"T2","种属":"混血种｜欧洲古老贵族迁美超A级枪神血统（年逾百岁干枯瘦小、对外甚至夸大脑溢血半身偏瘫病情麻痹政敌，一旦拔枪仍具令整个混血种世界震栗的顶级杀伐威压）","能力":"言灵·圣裁（极高阶神秘杀伐言灵，连执掌时间零的昂热亦高度忌惮，配合双左轮可在极短时间窗口内打出锁定导弹尾翼与高速无人机的必杀弹道）","武装":"与昂热亚特坎折刀齐名的成名炼金双转轮手枪「德州拂晓」（三发大口径定制结构，装填刻有精密炼金花纹的0.5英寸马格努姆银弹）","形态":[{"常态":[14],"峰值":[15],"条件":"哪怕半身偏瘫平躺草地拔出炼金双左轮德州拂晓并发动高危言灵·圣裁极速精准射击时","六维":["中·百岁老牛仔","极强·高危言灵圣裁","极强·快手拔枪神射","中·年迈伪瘫","极强·德州拂晓与四维物理","极强·百年老狐狸"]}]},"5A":{"档位":"T2","种属":"混血种｜欧洲古老贵族迁美超A级枪神血统（年逾百岁干枯瘦小、对外甚至夸大脑溢血半身偏瘫病情麻痹政敌，一旦拔枪仍具令整个混血种世界震栗的顶级杀伐威压）","能力":"言灵·圣裁（极高阶神秘杀伐言灵，连执掌时间零的昂热亦高度忌惮，配合双左轮可在极短时间窗口内打出锁定导弹尾翼与高速无人机的必杀弹道）","武装":"与昂热亚特坎折刀齐名的成名炼金双转轮手枪「德州拂晓」（三发大口径定制结构，装填刻有精密炼金花纹的0.5英寸马格努姆银弹）","形态":[{"常态":[14],"峰值":[15],"条件":"哪怕半身偏瘫平躺草地拔出炼金双左轮德州拂晓并发动高危言灵·圣裁极速精准射击时","六维":["中·百岁老牛仔","极强·高危言灵圣裁","极强·快手拔枪神射","中·年迈伪瘫","极强·德州拂晓与四维物理","极强·百年老狐狸"]}]},"4B":{"档位":"T2","种属":"混血种｜欧洲古老贵族迁美超A级枪神血统（年逾百岁干枯瘦小、对外甚至夸大脑溢血半身偏瘫病情麻痹政敌，一旦拔枪仍具令整个混血种世界震栗的顶级杀伐威压）","能力":"言灵·圣裁（极高阶神秘杀伐言灵，连执掌时间零的昂热亦高度忌惮，配合双左轮可在极短时间窗口内打出锁定导弹尾翼与高速无人机的必杀弹道）","武装":"与昂热亚特坎折刀齐名的成名炼金双转轮手枪「德州拂晓」（三发大口径定制结构，装填刻有精密炼金花纹的0.5英寸马格努姆银弹）","形态":[{"常态":[14],"峰值":[15],"条件":"哪怕半身偏瘫平躺草地拔出炼金双左轮德州拂晓并发动高危言灵·圣裁极速精准射击时","六维":["中·百岁老牛仔","极强·高危言灵圣裁","极强·快手拔枪神射","中·年迈伪瘫","极强·德州拂晓与四维物理","极强·百年老狐狸"]}]}},"楚天骄":{"0":{"档位":"T2","种属":"混血种｜秘党灰色名单顶尖超凡血统（执掌与校长昂热同源的时间系皇牌言灵，绝境断后时可激发周身蒸腾浓郁血红雾气、双目赤红的禁忌燃血杀招）","能力":"言灵·时间零（序列号84，大幅拖慢周遭空间时间流速，令暴雨、子弹与死侍群如慢放胶片般凝滞，配合250公里时速狂飙驾驶可实现刺门凌空腰斩群魔的神技）","武装":"炼金再生金属重铸并在京都祇园神社供奉十年养出凛冽刀气的无镡妖刀「御神刀·村雨」、改装防弹黑色迈巴赫62轿车，以及封存于工厂地下三层密室的全套卡塞尔装备部重军火箱（含手工刻制十字开花弹、长矛火箭筒、铝热剂纵火弹、乌兹冲锋枪与钛锰爪刀）","形态":[{"常态":[14],"峰值":[18],"条件":"2004台风夜高架桥开启言灵·时间零并燃血蒸腾红雾掷出村雨惊退八足神马逆伐奥丁断后时","六维":["极强·村雨拔刀与时间零","极强·序列84时间零","极强·250码人车合一","强·燃血死战","极强·百年红线推演与弑神孤勇","极强·灰色名单顶级特工"]}]},"4B":{"档位":"T2","种属":"混血种｜秘党灰色名单顶尖超凡血统（执掌与校长昂热同源的时间系皇牌言灵，绝境断后时可激发周身蒸腾浓郁血红雾气、双目赤红的禁忌燃血杀招）","能力":"言灵·时间零（序列号84，大幅拖慢周遭空间时间流速，令暴雨、子弹与死侍群如慢放胶片般凝滞，配合250公里时速狂飙驾驶可实现刺门凌空腰斩群魔的神技）","武装":"炼金再生金属重铸并在京都祇园神社供奉十年养出凛冽刀气的无镡妖刀「御神刀·村雨」、改装防弹黑色迈巴赫62轿车，以及封存于工厂地下三层密室的全套卡塞尔装备部重军火箱（含手工刻制十字开花弹、长矛火箭筒、铝热剂纵火弹、乌兹冲锋枪与钛锰爪刀）","形态":[{"常态":[14],"峰值":[18],"条件":"2004台风夜高架桥开启言灵·时间零并燃血蒸腾红雾掷出村雨惊退八足神马逆伐奥丁断后时","六维":["极强·村雨拔刀与时间零","极强·序列84时间零","极强·250码人车合一","强·燃血死战","极强·百年红线推演与弑神孤勇","极强·灰色名单顶级特工"]}]}},"康斯坦丁":{"0":{"档位":"T2","种属":"纯血龙族·初代种（四大君主青铜与火之王双生幼弟；因在骨殖瓶内被灰锡溶液提前腐蚀惊醒破茧，未及铸成完全体巨龙躯壳便以清秀孱弱的人类少年形态现世，血统位阶仍绝对凌驾于守夜人言灵·戒律之上）","能力":"无形控金暗火领域（周身两米环绕超高温金属支配力场，可熔穿厚重合金电梯门并将来袭钢芯弹与40毫米枪榴弹瞬间化作液态钢水护盾，唯额心第三只龙眼受创方会消散）及初代种本源级巨型「言灵·君焰」","武装":"无外置兵刃（肉身自带太阳表面级超高温熔岩裂纹、额心第三只金色龙眼，绝境可撕裂少年脊背张开挡下数千发实弹的血肉龙翼；陨落后遗骸化为蕴含纯粹火元素晶体的「龙骨十字」）","形态":[{"常态":[21],"峰值":[21],"条件":"周身张开两米控金暗火领域释放本源君焰或撕裂后背张开双翼硬抗万弹护兄时","六维":["中·孱弱少年躯壳","极强·初代种本源君焰与熔金热场","强·展翼扑救","强·两米熔弹护盾与双翼挡弹","强·位格免疫戒律","弱·迷茫寻兄孩童心性"]}]},"1":{"档位":"T2","种属":"纯血龙族·初代种（四大君主青铜与火之王双生幼弟；因在骨殖瓶内被灰锡溶液提前腐蚀惊醒破茧，未及铸成完全体巨龙躯壳便以清秀孱弱的人类少年形态现世，血统位阶仍绝对凌驾于守夜人言灵·戒律之上）","能力":"无形控金暗火领域（周身两米环绕超高温金属支配力场，可熔穿厚重合金电梯门并将来袭钢芯弹与40毫米枪榴弹瞬间化作液态钢水护盾，唯额心第三只龙眼受创方会消散）及初代种本源级巨型「言灵·君焰」","武装":"无外置兵刃（肉身自带太阳表面级超高温熔岩裂纹、额心第三只金色龙眼，绝境可撕裂少年脊背张开挡下数千发实弹的血肉龙翼；陨落后遗骸化为蕴含纯粹火元素晶体的「龙骨十字」）","形态":[{"常态":[21],"峰值":[21],"条件":"周身张开两米控金暗火领域释放本源君焰或撕裂后背张开双翼硬抗万弹护兄时","六维":["中·孱弱少年躯壳","极强·初代种本源君焰与熔金热场","强·展翼扑救","强·两米熔弹护盾与双翼挡弹","强·位格免疫戒律","弱·迷茫寻兄孩童心性"]}]}},"李雾月":{"0":{"档位":"T2","种属":"纯血龙族·初代种（两心房一心室、全身约八百块高密度龙骨，曾被中国古术士以道教开旗咒银牌、锁心针银珠及二十余根朱砂锁魂钉封印千年脱水；初醒时尚处千年脱水恢复期，展翼全开后尽显初代种恐怖统治力）","能力":"初代种「王域」（周身自带直径两米的精神烈焰领域，普通言灵如镰鼬触之即如飞蛾扑火湮灭，上位龙威可直接令混血种窒息失语）与「龙之瞳」（直视即可凭绝对血统精神威压强制高阶混血种大脑空白跪伏），并能高速呼吸排解银汞蒸气毒素、催动毒雾风刃反杀","武装":"肉身即最强神兵（手背青鳞坚若冷锻花纹钢可卡住亚特坎折刀，破背展开的铁青色扇形膜翼硬抗近距银砂霰弹与四十发大口径银弹，膜翼边缘骨刺更可如暗器般脱离激射远程毙敌；苏醒片刻即学会运用近代烈性黑索炸药爆破突围）","形态":[{"常态":[19],"峰值":[20],"条件":"破封展满铁青膜翼张开精神烈焰王域与深度暴血梅涅克的言灵·莱茵死斗极值时","六维":["极强·八百龙骨与青鳞膜翼","极强·两米精神烈焰王域","极强·振翼升空与翼刺激射","极强·硬抗四十发银弹与排汞毒","极强·龙之瞳强制跪伏","极强·瞬通近代炸药与诱杀"]}]}},"芬里厄":{"2":{"档位":"T2","种属":"纯血龙族·初代种（体长三四十米、遍体覆盖青黑色金属巨鳞的完全体史前巨龙真身，日常后半截粗大脊椎尚处石化骨骼状态嵌连于山腹岩壁；虽生具零距离直接震碎高阶混血种心脏的初代种龙威与最顶级力量体魄，心智却停留在未满五岁的懵懂幼童阶段）","能力":"灭世言灵·湿婆业舞（序列号117，大地与山之王最高阶灭世权能；无需声音吟唱，纯凭巨龙腾空旋转的宏大舞姿在虚空书写龙文，吟舞期间周身自带焚灭轰飞一切闯入生灵的绝对毁灭结界，常规手段不可中断，唯路明非深度融合态上位权柄连喝三声“撤销”方可强行碾碎）","武装":"三四十米青黑金属鳞甲巨躯、撕裂音障的火色音锥肉搏巨爪、七八米长的黑蟒长舌（并非用来吞食妹妹，而是将夏弥遗体小心藏在口中保护）；窝棚内珍藏着大堆汽水瓶盖、薯片袋与一台播放《赌圣》的老式彩色电视机","形态":[{"常态":[24],"峰值":[28],"条件":"目睹妹妹夏弥惨死并未忍心吞噬其遗体、纯凭先天强悍君主血统与丧妹悲怒腾空全力展开灭世言灵·湿婆业舞时","六维":["极强·四十米金属巨龙破音速冲撞","极强·序列117湿婆业舞灭世结界","强·前半期嵌岩受限／腾空后音速对冲","极强·初代种青黑重鳞与副脑生命力","强·维持整座北京地铁尼伯龙根","弱·五岁幼童心智"]}]}},"叶胜":{"1":{"档位":"T3","种属":"混血种（学院B级高阶骨干专员）","能力":"言灵·蛇（序列号14，可在空气与水体中释放成千上万生物电流斥候探路索敌、构建五公里三维水下地图并实现无缆语音传讯，施展时体温心率骤降且无直接物理杀伤力）","武装":"执行部制式改装手枪（装填弗里嘉麻醉弹或炼金实弹）与深潜重装水下抗压维生服","形态":[{"常态":[8],"峰值":[8],"条件":"展开言灵·蛇五公里水下索敌配合制式炼金枪械深潜作战时","六维":["中","中·五公里水下侦察","中","中·开言灵时怕冷虚弱","强·感知测绘","强"]}]}},"奥列夫":{"4B":{"档位":"T3","种属":"普通人类（无龙族血统与言灵，依靠顶尖工程学素养与阿尔法特种作战经验直面深海古龙地狱）","能力":"","武装":"俄制军用自动步枪、C4高爆炸药、微型隐蔽侦察摄像头、防辐射重装防护服及反应堆化验绘图工具","形态":[{"常态":[2],"峰值":[2],"条件":"前阿尔法特种部队爆破老兵布设C4防线并死守核反应堆控制室时","六维":["弱·凡人极限","无","弱","弱","中·核动力工程与活体采样","强·特种爆破与卧底侦察"]}]}},"路鸣泽·堂弟":{"1":{"档位":"T3","种属":"普通人类（无任何龙族血统与超凡感知，与黑西装小魔鬼路鸣泽仅同名同姓而实非一人）","能力":"","武装":"无（日常仅拥戴电脑耳麦、智能手机与母亲买单的名牌休闲装）","形态":[{"常态":[0],"峰值":[0],"条件":"身高一米六体重一百六十斤的普通宅男学生日常状态","六维":["无","无","弱","弱","无","无"]}]},"2":{"档位":"T3","种属":"普通人类（无任何龙族血统与超凡感知，与黑西装小魔鬼路鸣泽仅同名同姓而实非一人）","能力":"","武装":"无（日常仅拥戴电脑耳麦、智能手机与母亲买单的名牌休闲装）","形态":[{"常态":[0],"峰值":[0],"条件":"身高一米六体重一百六十斤的普通宅男学生日常状态","六维":["无","无","弱","弱","无","无"]}]},"3":{"档位":"T3","种属":"普通人类（无任何龙族血统与超凡感知，与黑西装小魔鬼路鸣泽仅同名同姓而实非一人）","能力":"","武装":"无（日常仅拥戴电脑耳麦、智能手机与母亲买单的名牌休闲装）","形态":[{"常态":[0],"峰值":[0],"条件":"身高一米六体重一百六十斤的普通宅男学生日常状态","六维":["无","无","弱","弱","无","无"]}]}},"麻生真":{"3":{"档位":"T3","种属":"普通人类（无任何龙族血统，凭平凡少女的善良勇气在危急关头掩护卡塞尔三人组）","能力":"","武装":"无（随身仅带擦鞋工具箱、皱巴巴的打工零钱与野田寿所赠中指银戒）","形态":[{"常态":[0],"峰值":[0],"条件":"在暴走族铲车与火场绝境中镇定掩护同伴藏入铁柜的无血统少女状态","六维":["无","无","弱","弱","弱·纯粹善意","无"]}]}},"索尼娅":{"5A":{"档位":"T3","种属":"混血种（经脑死亡古龙血清定期注射转化延寿的后天低阶混血种，兼具前体操名将的敏捷身手）","能力":"无显著攻击言灵","武装":"贴身藏于裙下的小口径防卫手枪与锋利的纯银裁纸刀","形态":[{"常态":[7],"峰值":[7],"条件":"看穿爱人被害真相后假意拥抱以纯银裁纸刀背刺奥金涅茨心脏搏命时","六维":["中·体操柔韧暗刺","无","强·体操身法","弱·依赖血清续命","中·殉情决绝","中"]}]}},"龙马弦一郎":{"3":{"档位":"T3","种属":"混血种（白王血裔，蛇岐八家掌管军方联络与重火力防务的B级极限家主）","能力":"言灵未显露（专精现代陆空重火协同指挥与武士剑道）","武装":"家主制式日本刀、航空自卫队一等空佐指挥配枪及联动卡美拉雷达与木更津基地F-2战机中队的军方通讯终端","形态":[{"常态":[9],"峰值":[9],"条件":"统率250名自卫队官兵封锁红井公路及喉骨被咬碎绝境敲出摩尔斯电码示警时","六维":["中","中","中","强·断喉不倒钢铁意志","强·至死守职","极强·陆空导弹联防指挥"]}]}},"曼斯·龙德施泰特":{"1":{"档位":"T3","种属":"混血种（学院B级资深实战派教授）","能力":"言灵·不尘之地／进阶言灵·无尘之地（序列号81，可在百米深水高压下开辟无水真空球壳，全力催动时构筑由内而外的超高气压绝对防御屏障硬抗贴脸剧烈爆炸）","武装":"英制L115A3远程重型狙击步枪、胸前带透明护婴硬囊的特制重型潜水服、炼金水雷及古埃及红漆强酸锡瓶","形态":[{"常态":[7],"峰值":[8],"条件":"开启言灵·无尘之地硬抗贴脸爆炸并持L115A3重狙与三峡船闸设局腰斩十五米龙侍时","六维":["中","强·序列81无尘之地","中","极强·超高压真空护盾","强·古墓强酸诱饵战法","极强·舰船诱杀统帅"]}]}},"娜塔莎":{"5A":{"档位":"T3","种属":"混血种（避风港培育的顶尖A级王牌／准S潜力高纯度混血女战士，体魄强悍可单手轻松提携重型反器材狙击步枪）","能力":"高危杀伐言灵与精密神经体征监控辅助","武装":"大口径重型军用狙击步枪及避风港委员会直通战术对讲机","形态":[{"常态":[13],"峰值":[14],"条件":"随追击车队深入冰湖架设重型狙击步枪实施致命远程狙杀时","六维":["强·高纯度混血肌力","强","强","中","中·妒火易失控","中·重狙精确射击"]}]}},"老赫尔佐格博士":{"0":{"档位":"T3","种属":"普通人类（无龙族血统的老年人类科学家，依靠脑桥分裂手术与声波催眠手段奴役港内高危混血种孤儿）","能力":"","武装":"操控实验体双重人格的黑色催眠木梆、防卫手枪、通风管强效致幻剂开关及预埋港底的四十八枚高爆粉尘真空炸弹遥控器","形态":[{"常态":[0],"峰值":[0],"条件":"无龙血年迈科学家持手枪与黑色木梆操控脑桥分裂实验体威慑访客时","六维":["无·年迈凡人","无","弱","弱","强·龙血遗传学与木梆脑控技术","中·天鹅之死灭口毒计"]}]}},"酒德亚纪":{"1":{"档位":"T3","种属":"混血种（学院B级高阶外勤骨干专员）","能力":"言灵未显露（专精水下考古鉴定、古龙文拍摄取样与深潜战术协防）","武装":"执行部制式防卫枪械、水下高清强光龙文摄像机、深潜重型抗压维生服及毁卵炼金炸药盒","形态":[{"常态":[8],"峰值":[8],"条件":"三峡百米深水协防叶胜抵御激流并舍命将诺顿骨殖铜罐推上甲板时","六维":["中","中","中·深潜泳技","中","中·易受高阶古龙文灵视冲击","强·五年默契协防"]}]}},"藤原勘助":{"3":{"档位":"T3","种属":"混血种（混迹东京风月场的低阶E级混血种，无高阶攻击言灵，全凭相扑力士般的魁梧体魄护店控场）","能力":"","武装":"无（曾拎起两整箱现钞吓退追债黑道，日常仅佩麦克风或踩着47码特制高跟鞋登台）","形态":[{"常态":[3],"峰值":[3],"条件":"两米两百余斤壮汉发挥相扑级怪力举重若轻抱开巨型富婆解救后辈及维持夜店秩序时","六维":["弱·相扑体魄","无","弱","中·皮糙肉厚","无","弱·夜店圆滑控场"]}]}},"伊丽莎白·洛朗":{"2":{"档位":"T3","种属":"混血种（欧洲古老秘党贵族洛朗家族嫡系B级血统，深谙炼金术七大王国理论与秘党高密级血统工程档案）","能力":"","武装":"校董最高表决权印信（随身由家族精锐护卫随行，不直接参与一线肉搏）","形态":[{"常态":[7],"峰值":[7],"条件":"秘党洛朗家族女家主高血统贵族自卫及坐镇英灵殿与群青殿最高决策态","六维":["弱·贵族家主","中","中","中","强·精通炼金七大王国学识","强·校董会政治制衡"]}]},"4A":{"档位":"T3","种属":"混血种（欧洲古老秘党贵族洛朗家族嫡系B级血统，深谙炼金术七大王国理论与秘党高密级血统工程档案）","能力":"","武装":"校董最高表决权印信（随身由家族精锐护卫随行，不直接参与一线肉搏）","形态":[{"常态":[7],"峰值":[7],"条件":"秘党洛朗家族女家主高血统贵族自卫及坐镇英灵殿与群青殿最高决策态","六维":["弱·贵族家主","中","中","中","强·精通炼金七大王国学识","强·校董会政治制衡"]}]},"4B":{"档位":"T3","种属":"混血种（欧洲古老秘党贵族洛朗家族嫡系B级血统，深谙炼金术七大王国理论与秘党高密级血统工程档案）","能力":"","武装":"校董最高表决权印信（随身由家族精锐护卫随行，不直接参与一线肉搏）","形态":[{"常态":[7],"峰值":[7],"条件":"秘党洛朗家族女家主高血统贵族自卫及坐镇英灵殿与群青殿最高决策态","六维":["弱·贵族家主","中","中","中","强·精通炼金七大王国学识","强·校董会政治制衡"]}]}},"夏洛子爵":{"0":{"档位":"T3","种属":"混血种（欧洲秘党古老贵族高阶血统，曾将速度言灵推至八阶256倍神速纪录）","能力":"言灵·刹那（序列号72，可将自身时间感与动作速率按2的幂次倍增，眨眼间完成繁琐的前膛燧发枪火药与纯银弹丸装填，系时间零的同源前置速度言灵）","武装":"祖传雕花前膛燧发手枪与近代转轮手枪双枪配置（装填纯银弹丸与银汞毒弹）","形态":[{"常态":[9],"峰值":[11],"条件":"齿叼纯银弹丸立于暴雨马车辕头开启高阶言灵·刹那一人威慑数百死侍并双枪清剿敌群时","六维":["中·年迈","强·高阶言灵刹那","极强·眨眼装填神速点射","中·苍老之躯","强·老派贵族死战风骨","极强·百年猎龙宿将"]}]}},"富山雅史":{"1":{"档位":"T3","种属":"混血种（学院学术与辅助系E级教员，凭高阶精神催眠言灵承担全院保密洗脑与心理危机干预重任）","能力":"言灵·修普诺斯（高阶精神催眠与记忆重塑言灵，配合倒走怀表与乐声引导可令普通人乃至高阶混血种陷入深度催眠并定向改写或抹除记忆）","武装":"指针逆向倒走的银质雕花怀表、铜制小号、心理急救箱及弗里嘉麻醉训练枪","形态":[{"常态":[3],"峰值":[5],"条件":"动用倒走雕花怀表吹奏小号施展言灵·修普诺斯试图深度催眠S级路明非时","六维":["弱·自由一日开场即中弹","强·修普诺斯催眠洗脑","弱","弱","强·心理暗示与东大材料学","中·战后保密善后"]}]},"4A":{"档位":"T3","种属":"混血种（学院学术与辅助系E级教员，凭高阶精神催眠言灵承担全院保密洗脑与心理危机干预重任）","能力":"言灵·修普诺斯（高阶精神催眠与记忆重塑言灵，配合倒走怀表与乐声引导可令普通人乃至高阶混血种陷入深度催眠并定向改写或抹除记忆）","武装":"指针逆向倒走的银质雕花怀表、铜制小号、心理急救箱及弗里嘉麻醉训练枪","形态":[{"常态":[3],"峰值":[5],"条件":"动用倒走雕花怀表吹奏小号施展言灵·修普诺斯试图深度催眠S级路明非时","六维":["弱·自由一日开场即中弹","强·修普诺斯催眠洗脑","弱","弱","强·心理暗示与东大材料学","中·战后保密善后"]}]},"4B":{"档位":"T3","种属":"混血种（学院学术与辅助系E级教员，凭高阶精神催眠言灵承担全院保密洗脑与心理危机干预重任）","能力":"言灵·修普诺斯（高阶精神催眠与记忆重塑言灵，配合倒走怀表与乐声引导可令普通人乃至高阶混血种陷入深度催眠并定向改写或抹除记忆）","武装":"指针逆向倒走的银质雕花怀表、铜制小号、心理急救箱及弗里嘉麻醉训练枪","形态":[{"常态":[3],"峰值":[5],"条件":"动用倒走雕花怀表吹奏小号施展言灵·修普诺斯试图深度催眠S级路明非时","六维":["弱·自由一日开场即中弹","强·修普诺斯催眠洗脑","弱","弱","强·心理暗示与东大材料学","中·战后保密善后"]}]}},"徐淼淼":{"1":{"档位":"T3","种属":"普通人类（无任何龙族血统与超凡感知，仕兰中学世俗同学圈的喜剧气氛组代表）","能力":"","武装":"无","形态":[{"常态":[0],"峰值":[0],"条件":"普通人类高中胖墩及大学瘦身青年日常状态","六维":["无","无","弱","弱","无","无"]}]},"4A":{"档位":"T3","种属":"普通人类（无任何龙族血统与超凡感知，仕兰中学世俗同学圈的喜剧气氛组代表）","能力":"","武装":"无","形态":[{"常态":[0],"峰值":[0],"条件":"普通人类高中胖墩及大学瘦身青年日常状态","六维":["无","无","弱","弱","无","无"]}]},"5A":{"档位":"T3","种属":"普通人类（无任何龙族血统与超凡感知，仕兰中学世俗同学圈的喜剧气氛组代表）","能力":"","武装":"无","形态":[{"常态":[0],"峰值":[0],"条件":"普通人类高中胖墩及大学瘦身青年日常状态","六维":["无","无","弱","弱","无","无"]}]},"4B":{"档位":"T3","种属":"普通人类（无任何龙族血统与超凡感知，仕兰中学世俗同学圈的喜剧气氛组代表）","能力":"","武装":"无","形态":[{"常态":[0],"峰值":[0],"条件":"普通人类高中胖墩及大学瘦身青年日常状态","六维":["无","无","弱","弱","无","无"]}]}},"杜登":{"5A":{"档位":"T3","种属":"混血种（避风港学术决策层E级年迈学者混血种，无正面搏杀能力，专精深层精神病理剖析与催眠识海切割工程）","能力":"","武装":"多通道精密神经血压测谎仪、大剂量深层催眠药剂与「识海」精神切割监控终端","形态":[{"常态":[3],"峰值":[3],"条件":"主持避风港委员会全员测谎审讯及操控高剂量催眠识海精神切割系统时","六维":["无·年迈学者","弱","弱","弱","极强·认知学解构与识海切割","中·冷酷防卫止损"]}]}},"樱井小暮":{"3":{"档位":"T3","种属":"混血种（白王血裔，因血统逼近危险临界遭樱井家放逐的B级高阶混血种）","能力":"精通人体穴位经络的深度催眠按摩秘术（可令常人乃至混血种卸下防备沉睡，唯对位阶远高于己的风间琉璃无效）","武装":"白鞘日本短太刀及风间琉璃留赐的「莫洛托夫鸡尾酒」深紫色终极基因进化药原液","形态":[{"常态":[8],"峰值":[8],"条件":"在极乐馆火海饮尽深紫色终极进化药化为青鳞恶鬼跃起四五米执刀死战时","六维":["强·龙化跃劈刀术","中","强","中·饮药短期青鳞强化","强·穴位深度催眠与识人攻心","强·极乐馆博彩情报网掌控"]}]}},"甘贝特侯爵":{"0":{"档位":"T3","种属":"混血种（欧洲秘党古老法兰西裔贵族B级学者血统）","能力":"言灵·天演（序列号66，具备堪比精密机械计算机的脑内超高速信息建模与情报逻辑推演力，无直接物理杀伤力）","武装":"玳瑁烟斗、刻录秘党S级机密的纯铜档案片及重型突围四轮马车","形态":[{"常态":[7],"峰值":[7],"条件":"开启言灵·天演勘破统万城陷阱封存铜片密档并亲自驾马车撞碎死侍首领无尘之地时","六维":["弱·终身文职长老","强·序列66天演推演","中·驾车决死冲撞","弱·年迈","极强·史官建模与建校制度设计","强·物理质量破领域奇策"]}]}},"范德比尔特":{"4A":{"档位":"T3","种属":"混血种（欧美古老豪门范德比尔特家族百岁高阶延寿混血种，坐镇后方英灵殿执掌秘党最高议政表决权）","能力":"","武装":"秘党元老最高表决黑卡及跨国秘党分部与冰库武装调遣令","形态":[{"常态":[7],"峰值":[7],"条件":"百岁秘党保守派元老坐镇卡塞尔英灵殿参与全球通缉及抵制独裁逼宫议事时","六维":["弱·百岁高龄","中","弱","中·混血延寿","强·古典共和宪制执念","强·高层战略统筹"]}]},"5A":{"档位":"T3","种属":"混血种（欧美古老豪门范德比尔特家族百岁高阶延寿混血种，坐镇后方英灵殿执掌秘党最高议政表决权）","能力":"","武装":"秘党元老最高表决黑卡及跨国秘党分部与冰库武装调遣令","形态":[{"常态":[7],"峰值":[7],"条件":"百岁秘党保守派元老坐镇卡塞尔英灵殿参与全球通缉及抵制独裁逼宫议事时","六维":["弱·百岁高龄","中","弱","中·混血延寿","强·古典共和宪制执念","强·高层战略统筹"]}]}},"初代星之玛利亚":{"4B":{"档位":"T3","种属":"混血种／龙化古龙共生体（1943年亲睹北极神国之门受外溢神力洗礼延寿并不可逆龙血畸变，晚年下半身化为扎穿全船夹层钢板的泰坦巨蟒龙骨触手，彻底接管两座重水核反应堆）","能力":"","武装":"遍布YAMAL号船体夹层流淌水银血液的巨型龙骨触手群，以及全功率干烧引爆的两座舰载重水核反应堆","形态":[{"常态":[10],"峰值":[13],"条件":"饮下瑞吉蕾芙神血重返青春活力挣断水泥铁箱锁链、全面接管YAMAL号龙骨触手与双核反应堆发起同归自爆冲锋时","六维":["强·全船龙骨触手绞杀","强·活体接管万吨核动力巨舰","弱·与船体焊死共生","极强·饮圣女血瞬复青春","强·七十年怨毒复仇意志","中·干烧核炉芯同归"]}]}},"利维坦":{"5A":{"档位":"T3","种属":"远古纯血龙裔神兽（体型庞大堪比翼覆山巅的太古黑王，体内拥有十余颗并列心脏协同供血，受伤状态下深海冲刺极速仍逾三十五节）","能力":"次声波鲸歌与极寒晶格改写领域（可改写地表冰晶格结构令致命淡青色冰晶灌木疯长，活物触之十秒内冻脆碎裂，且不伤及伴游鳕鱼与受护鲸群）","武装":"披覆珍珠白坚鳞的山岳级高额抹香鲸巨躯（一口即可叼碎百米九首海德拉，甩尾猛撞足以崩裂数十米厚的永久冰架）","形态":[{"常态":[20],"峰值":[20],"条件":"释放极寒晶格领域冰封整座冰峰或循声呐垂直扑入深海一口叼碎九首海德拉时","六维":["极强·山岳鲸躯撕咬撞冰","极强·次声波鲸歌与晶格急冻","极强·深海三十五节极速","极强·珍珠白龙鳞与十余并列心脏","强·高频鲸歌王者灵智","强·压低心跳避声呐与护群克制"]}]}},"唐森":{"2":{"档位":"T3","种属":"混血种（北美世俗混血家族C级初阶混血种，自知血统偏低不敢近距离触碰初代种龙威，但具备常规言灵协同防御力）","能力":"","武装":"随身冷热自卫武装及北京秀水街团购的明黄色清朝龙袍、明珠顶戴花翎与圆框茶色墨镜","形态":[{"常态":[5],"峰值":[5],"条件":"身披明黄清朝龙袍率三十余名欧美混血种焊死西单婚庆大厦门窗张开言灵死守地陷黑洞阻截镰鼬狂潮时","六维":["中","弱·低阶协同防卫","中","中","中·死守防线骨气","中·急智掩护保密"]}]}},"安娜":{"5A":{"档位":"T3","种属":"普通人类／后天低阶血清延寿者（借脑死亡古龙血清锁住年轻外貌，无超自然攻击言灵，全凭二战尸山血海淬炼的顶级狙击与近战杀敌本领）","能力":"","武装":"细跟高跟鞋（强磁缴械环境下直接当碎颅凶器使用），夺取自格鲁乌突袭部队的铜丝电磁屏蔽服、工程塑料AN94突击步枪、3D打印透明非金属匕首及烟雾弹","形态":[{"常态":[0],"峰值":[0],"条件":"二战击毙118名敌军的英雄女狙击手顶住强磁生物电幻觉以高跟鞋跟砸碎敌兵头骨夺取塑料步枪反杀时","六维":["中·高跟鞋碎颅与透明匕首","无","中","弱·凡人躯壳","强·顶住强磁致幻的铁血神经","极强·卫国战争王牌狙击老兵"]}]}},"木村浩":{"0":{"档位":"T3","种属":"普通人类（无任何龙族血统与格斗战力，凭极致管家职业素养在尸守海啸夜稳撑雨伞按键点火）","能力":"","武装":"巡夜白纸灯笼、黑雨伞，以及苏恩曦交付的嵌有遥控美军第七舰队战斧导弹与硫磺炸药船点火按钮的木雕菩萨像","形态":[{"常态":[0],"峰值":[0],"条件":"年迈普通人类管家在五米尸守扑崖绝境中克服恐惧飞扑打翻托盘按下木菩萨像0号绝杀键救主时","六维":["无","无","弱","弱","弱·十年守宅职业信念","弱·严守主命按键点火"]}]},"3":{"档位":"T3","种属":"普通人类（无任何龙族血统与格斗战力，凭极致管家职业素养在尸守海啸夜稳撑雨伞按键点火）","能力":"","武装":"巡夜白纸灯笼、黑雨伞，以及苏恩曦交付的嵌有遥控美军第七舰队战斧导弹与硫磺炸药船点火按钮的木雕菩萨像","形态":[{"常态":[0],"峰值":[0],"条件":"年迈普通人类管家在五米尸守扑崖绝境中克服恐惧飞扑打翻托盘按下木菩萨像0号绝杀键救主时","六维":["无","无","弱","弱","弱·十年守宅职业信念","弱·严守主命按键点火"]}]}},"海狗爪子":{"4B":{"档位":"T3","种属":"普通人类（无龙族血统与言灵，凭北极原住民世代锤炼的冰海深潜绝技与过人胆魄协同特种作战）","能力":"","武装":"极地抗寒重型深潜装具、C4高爆炸药、俄制军用步枪，终战杀回停机坪时披挂俄军「勇士-21型」重装军用机械外骨骼与多联冲锋枪","形态":[{"常态":[2],"峰值":[2],"条件":"冰海深潜违令舍命死拽眩晕楚子航及披挂勇士军用外骨骼杀上停机坪火力突袭时","六维":["中·外骨骼加持","无","中·冰海深潜好手","中·军用外骨骼防护","弱·敬畏极地古传说","强·极地向导与爆破协同"]}]}},"瓦洛佳":{"5A":{"档位":"T3","种属":"混血种（经古龙提纯血清转化锁龄的后天低阶混血种，兼具二战老兵强悍的冷热兵器搏杀素养）","能力":"无显著高阶言灵","武装":"随身防卫礼剑／手枪，以及强磁乱战中夺取的铜丝屏蔽服、工程塑料突击步枪、3D打印透明非金属匕首与烟雾弹","形态":[{"常态":[7],"峰值":[7],"条件":"顶住超强磁场致幻电流与安娜、马克西姆配合投掷烟雾弹持3D打印透明匕首屠灭格鲁乌重火力点时","六维":["强·透明匕首突袭近战","弱","中","中","强·二战老兵抗致幻意志","强·步兵班组烟雾破阵"]}]}},"黑王尼德霍格":{"0":{"档位":"T3","种属":"纯血龙族·至高始祖（独立于地球生物三域之外的第四域绝对源头，其鲜血如沸腾岩浆可改易天象，唯“新的黑王”方可真正将其彻底杀死）","能力":"言灵·皇帝（无序列至高血脉敕令，可无条件支配除白王神谕豁免外一切龙族与混血种的生死膝跪）与言灵·归墟等创世灭世权能","武装":"太古本尊拥有翼覆山巅、立百公里冰海十字铜柱的不灭黑龙皇躯；北极深海早夭圣胎第一形态为体长超百米、生两排六角复眼龙瞳与巨盾黑鳞的鳐鱼状行星级巨兽，濒死可剥落皮骨突入释放实质灭世威压的第二形态","形态":[{"常态":[27],"峰值":[33],"条件":"神话纪元全盛本尊执掌言灵·皇帝与至高权柄正面击败冰封白王统治万族时","六维":["极强·行星级始祖龙躯","极强·言灵皇帝至高法则","极强","极强·唯新黑王可杀","极强·造物主级血脉威压","极强·太古帝王／圣胎期尚未醒神智"]}]},"4B":{"档位":"T3","种属":"纯血龙族·至高始祖（独立于地球生物三域之外的第四域绝对源头，其鲜血如沸腾岩浆可改易天象，唯“新的黑王”方可真正将其彻底杀死）","能力":"言灵·皇帝（无序列至高血脉敕令，可无条件支配除白王神谕豁免外一切龙族与混血种的生死膝跪）与言灵·归墟等创世灭世权能","武装":"太古本尊拥有翼覆山巅、立百公里冰海十字铜柱的不灭黑龙皇躯；北极深海早夭圣胎第一形态为体长超百米、生两排六角复眼龙瞳与巨盾黑鳞的鳐鱼状行星级巨兽，濒死可剥落皮骨突入释放实质灭世威压的第二形态","形态":[{"常态":[27],"峰值":[33],"条件":"神话纪元全盛本尊执掌言灵·皇帝与至高权柄正面击败冰封白王统治万族时","六维":["极强·行星级始祖龙躯","极强·言灵皇帝至高法则","极强","极强·唯新黑王可杀","极强·造物主级血脉威压","极强·太古帝王／圣胎期尚未醒神智"]}]}},"卡尔副部长":{"3":{"档位":"T3","种属":"混血种（卡塞尔装备部E级科研疯子混血种，单兵肉搏能力低下，专精极端炼金爆破军工与天基轨道武器火控破解）","能力":"","武装":"瓦特阿尔海姆便携式深海声呐阵列、一公里覆盖型「精炼硫磺炸弹」调配权，以及15分钟逆向接管的14枚卫星联动「天谴（达摩克利斯之剑）」火控终端","形态":[{"常态":[3],"峰值":[5],"条件":"在前线被昂热扫毁逃生直升机断绝退路后爆发科研凶性调配精炼硫磺重弹并锁定天谴轨道制导时","六维":["弱·科研宅男","弱","弱","弱","极强·天基火控逆向破解与炼金炸弹","强·用科学凌辱神的工程狂热"]}]}},"塞尔玛":{"1":{"档位":"T3","种属":"混血种（卡塞尔学院C级初阶年轻实习专员，专精深水声呐信号追踪、心率遥测与龙文图像数据实时备份）","能力":"","武装":"摩尼亚赫号舰载高频声呐监控台、执行部制式防卫手枪及重狙备用弹匣","形态":[{"常态":[5],"峰值":[5],"条件":"摩尼亚赫号声呐监控及夜雨甲板冒死为曼斯船长递送重狙弹匣协防龙侍时","六维":["弱·年轻实习生","弱","中","弱","中·声呐遥测与数据抢救","中·临危坚守甲板"]}]}},"屠小娇":{"4A":{"档位":"T3","种属":"普通人类（无任何龙族血统与超凡感知，名利场虚荣小明星代表）","能力":"","武装":"无（全身披挂蒂凡尼、梵克雅宝名贵珠宝与细高跟鞋充作争宠战袍）","形态":[{"常态":[0],"峰值":[0],"条件":"盛妆打扮在办公室孔雀开屏般向正牌白月光示威却遭气场秒杀的普通女演员状态","六维":["无","无","弱","弱","无","无"]}]},"4B":{"档位":"T3","种属":"普通人类（无任何龙族血统与超凡感知，名利场虚荣小明星代表）","能力":"","武装":"无（全身披挂蒂凡尼、梵克雅宝名贵珠宝与细高跟鞋充作争宠战袍）","形态":[{"常态":[0],"峰值":[0],"条件":"盛妆打扮在办公室孔雀开屏般向正牌白月光示威却遭气场秒杀的普通女演员状态","六维":["无","无","弱","弱","无","无"]}]}},"巴布鲁":{"4A":{"档位":"T3","种属":"混血种（卡塞尔学院B级高阶／准A潜力实战派社团领袖，身手矫健抗摔打）","能力":"言灵未显露（精通狮心会传统近身格斗与全球气象元素乱流监测通报）","武装":"狮心会会长高权限门禁学生证及执行部外勤制式武装","形态":[{"常态":[8],"峰值":[9],"条件":"身为狮心会现任会长全力投入外勤实战与紧急战备驰援时","六维":["强·狮心会精锐体术","中","强","强·挨路明非暴摔无碍","中","强·社团统率与仗义掩护"]}]},"4B":{"档位":"T3","种属":"混血种（卡塞尔学院B级高阶／准A潜力实战派社团领袖，身手矫健抗摔打）","能力":"言灵未显露（精通狮心会传统近身格斗与全球气象元素乱流监测通报）","武装":"狮心会会长高权限门禁学生证及执行部外勤制式武装","形态":[{"常态":[8],"峰值":[9],"条件":"身为狮心会现任会长全力投入外勤实战与紧急战备驰援时","六维":["强·狮心会精锐体术","中","强","强·挨路明非暴摔无碍","中","强·社团统率与仗义掩护"]}]}},"林凤隆":{"2":{"档位":"T3","种属":"混血种（存活逾百岁的秘党高阶延寿混血种）","能力":"未知高阶消音中和言灵（可悄无声息在室内中和并屏蔽恺撒序列59言灵·镰鼬的声波侦测领域，令自身气息深不可测）","武装":"无外显凶器（店内藏有记载明代天启王恭厂大爆炸龙王复苏秘辛的孤本《天变邸抄》、清代大红凤冠喜服及前明人首蛇身堪舆风水罗盘）","形态":[{"常态":[8],"峰值":[9],"条件":"催动高阶言灵无声中和镰鼬领域及在湿婆业舞微震初起时折返西单大厦指挥焊封防线时","六维":["中·百岁老躯","强·无声中和镰鼬领域","强·遇震如兔狂奔","中·百岁延寿","强·精通明清龙脉堪舆古物","极强·第一时间嗅出灭世震源"]}]}},"张伯伦少校":{"5A":{"档位":"T3","种属":"普通人类／低阶炼金机械军官（以海军潜艇特种军官素养与炼金机械专长操舰，单兵战力按海军特种军官核定）","能力":"","武装":"机敏级攻击核潜艇「鹦鹉螺号」火控系统（单数管装填常规高速「旗鱼」重型鱼雷，双数管装填针对龙类剧毒的「精炼硫磺改造旗鱼鱼雷」）及主动高频声呐阵列","形态":[{"常态":[2],"峰值":[2],"条件":"接掌千米深海受困核潜艇指挥权开启主动声呐诱鲸解围并执行三管旗鱼鱼雷齐射时","六维":["弱·海军军官","无","中·三十二节核潜艇操舰","中","强·85级炼金机械系底蕴","极强·深海潜艇死战决断"]}]}},"徐岩岩":{"1":{"档位":"T3","种属":"普通人类（无任何龙族血统与超凡感知，仕兰中学普通高中同学代表）","能力":"","武装":"无","形态":[{"常态":[0],"峰值":[0],"条件":"普通人类高中胖男生及大学减肥成功后的日常状态","六维":["无","无","弱","弱","无","无"]}]},"4A":{"档位":"T3","种属":"普通人类（无任何龙族血统与超凡感知，仕兰中学普通高中同学代表）","能力":"","武装":"无","形态":[{"常态":[0],"峰值":[0],"条件":"普通人类高中胖男生及大学减肥成功后的日常状态","六维":["无","无","弱","弱","无","无"]}]},"4B":{"档位":"T3","种属":"普通人类（无任何龙族血统与超凡感知，仕兰中学普通高中同学代表）","能力":"","武装":"无","形态":[{"常态":[0],"峰值":[0],"条件":"普通人类高中胖男生及大学减肥成功后的日常状态","六维":["无","无","弱","弱","无","无"]}]}},"樱井明":{"3":{"档位":"T3","种属":"混血种→龙化死侍临界者（原为低阶缺陷血统混血种，连续注射十二支渐进式「莫洛托夫鸡尾酒」基因进化药后骨骼二次生长、双臂覆满青鳞生出切割精钢的十指骨刺巨爪，视网膜焚毁失明，彻底踏入高危龙化领域）","能力":"","武装":"装有十二支渐进式基因进化药剂的黑色旅行袋，终极进化后直接以切割列车钢板的十指青鳞巨爪为武器","形态":[{"常态":[7],"峰值":[10],"条件":"捏碎第十二支深紫色终极基因进化药双目焚毁失明、双臂化为青鳞钢爪在峡山大桥车厢困兽死斗时","六维":["强·青鳞钢爪撕裂车厢","中","强·飞跃电网狂暴突袭","强·半死侍化强横体魄","弱·嗜血失控唯留一缕残情","弱·野兽嗅觉困兽搏命"]}]}},"赫尔薇尔":{"4B":{"档位":"T3","种属":"混血种（由初代星之玛利亚基因批量培育、后颈打有序列条形码的A级初阶克隆混血战士）","能力":"暗影潜行瞬移言灵（可将身躯化作一团诡异黑墨烟雾潜入他人影子并在阴影间实现短距无声瞬移突袭）","武装":"一对淬有剧毒的陨铁锻造蛇形「马来克力士双剑」（后期围堵圣女时亦配西洋刺击利刃）","形态":[{"常态":[11],"峰值":[11],"条件":"持淬毒陨铁马来克力士双剑施展墨烟影瞬移与奥尔露恩联手夹击楚子航时","六维":["强·淬毒双剑诡刺","强·化烟潜影瞬移","极强·阴影短距闪现","中·逊于二代圣女瑞吉蕾芙","中·克隆死士服从","强·双姝影杀合击"]}]}},"阿尔法":{"5A":{"档位":"T3","种属":"混血种（加图索家族古老源头超长寿高纯度混血种，十二长老通过现代医学与古老巫医术将大脑意识并联直连，如同群龙共议的统一集体意志）","能力":"","武装":"低温休眠维生系统、罢免与册立加图索家主的白色最高权限信封，以及直辖调遣家族影子刺客团（如时间零刺客藤原信之介）与独眼秘书帕西的绝对权威","形态":[{"常态":[11],"峰值":[11],"条件":"自低温休眠舱苏醒与十一长老意识并联坐镇先贤祠群青殿执掌加图索家族最高生杀裁决时","六维":["弱·三百岁枯槁之躯","强·十二长老并联精神威压","弱·久居休眠冷库","强·三百载低温延寿秘术","极强·群龙意识并联与血统配种算计","极强·凌驾世俗国家之上的百年布局"]}]},"4B":{"档位":"T3","种属":"混血种（加图索家族古老源头超长寿高纯度混血种，十二长老通过现代医学与古老巫医术将大脑意识并联直连，如同群龙共议的统一集体意志）","能力":"","武装":"低温休眠维生系统、罢免与册立加图索家主的白色最高权限信封，以及直辖调遣家族影子刺客团（如时间零刺客藤原信之介）与独眼秘书帕西的绝对权威","形态":[{"常态":[11],"峰值":[11],"条件":"自低温休眠舱苏醒与十一长老意识并联坐镇先贤祠群青殿执掌加图索家族最高生杀裁决时","六维":["弱·三百岁枯槁之躯","强·十二长老并联精神威压","弱·久居休眠冷库","强·三百载低温延寿秘术","极强·群龙意识并联与血统配种算计","极强·凌驾世俗国家之上的百年布局"]}]}},"鬼":{"0":{"档位":"T3","种属":"混血种（北美印第安原住民高纯度A级混血种，天生拥有鹰隼般的超凡远视动态视觉）","能力":"言灵·冬（可将自身体温、呼吸与血液流速降至冷血动物冬眠极限，在暴雨冰冷草丛中潜伏数小时而不泄半点生命气息，连初代种龙王亦难预先察觉）","武装":"早期在保留地持印第安传统木弓；加入狮心会后执掌精密改装远射程膛线来福狙击步枪（枪膛装填由埃及法老木乃伊额头取下、千人鲜血凝炼足以彻底湮灭纯血龙王的唯一一发「贤者之石」子弹）","形态":[{"常态":[13],"峰值":[14],"条件":"开启言灵·冬将生命体征降至冬眠极限俯卧雨草数小时并以贤者之石狙击枪必杀锁定初代种李雾月头颅时","六维":["中","强·言灵冬极致隐匿","强","中","极强·贤者之石绝杀狙击","极强·唯对恩师心软一秒"]}]}},"万博倩":{"2":{"档位":"T3","种属":"混血种（卡塞尔学院C级高阶执行部外勤女专员）","能力":"侦测辅助类言灵（擅长地下复杂结构力学排查与先遣渗透索敌）","武装":"执行部便衣外勤防卫枪械及福寿岭地铁站炼金赌局发放的孤独筹码","形态":[{"常态":[6],"峰值":[6],"条件":"受困北京地铁尼伯龙根半月干瘦如柴仍看破九头镰鼬荷官贪念、不看底牌直接Show hand助攻路明非破局时","六维":["中","中·地下排查","中","中·断粮半月苦撑","强·力学系专精与赌桌破局胆魄","强·情侣生死默契"]}]}},"中岛早苗":{"3":{"档位":"T3","种属":"普通人类（无任何龙族血统与超凡感知，东京上流名媛圈独立知性女性代表）","能力":"","武装":"无（坐拥贴有特别通行证的豪华跑车与不设上限的黑金信用卡）","形态":[{"常态":[0],"峰值":[0],"条件":"高天原遭百米海啸淹没沦为水牢绝境时抱住失温伤员取暖并协助烈酒消毒急救的坚韧状态","六维":["无","无","弱","弱","弱·灾难中的名媛镇定","无"]}]}},"公猪尼奥":{"4B":{"档位":"T3","种属":"混血种（原为卡塞尔学院B级混血种，饮下泛彩虹微光的黑色终极基因进化药后强行拔升至A+级狂暴巨猿态）","能力":"言灵·青铜御座（肉体强化系巅峰言灵，开启后全身肌肉骨骼暴涨硬化覆满暗金色鳞质，可主动封闭全身毛孔免疫常规弗里嘉麻醉弹并徒手震碎普通钢刃）","武装":"里约旧宫埋设的烈性遥控炸药、贴身冷热黑帮军火及彩虹微光黑色基因进化药剂","形态":[{"常态":[11],"峰值":[13],"条件":"饮下彩虹微光黑色进化药开启言灵·青铜御座化为刀枪不入的暗金鳞质巨猿搏杀时","六维":["极强·青铜御座徒手碎刃","强·巅峰肉体硬化强化","强·贫民窟攀楼狂奔","极强·闭毛孔免疫常规麻醉弹","中·孤狼决绝泵血自尽","中·炸宫垫背黑帮凶悍"]}]}},"唐威":{"2":{"档位":"T3","种属":"混血种（散落民间的C级高阶野生混血种赏金猎人，未受过卡塞尔学院正统暴血与炼金战术教育，面对高纯度A级以上黄金瞳威压会本能窒息战栗）","能力":"","武装":"猎人小组自备冷兵器、近距离破甲强弩及润德大厦21层布防警戒线","形态":[{"常态":[6],"峰值":[6],"条件":"藏身润德大厦顶层黄花梨办公桌下趁楚子航逼近时暴起近距发射强弩搏命时","六维":["中·野生赏金猎人","弱","中·车站窃密身手","中","弱·难抗楚子航黄金瞳威压","中·布哨防卫与急智求生"]}]}},"奥尔露恩":{"4B":{"档位":"T3","种属":"混血种（由初代星之玛利亚基因克隆培育、后颈烙有序列条形码的A级初阶混血女武神）","能力":"暗影潜行瞬移言灵（可化作浓郁黑墨烟雾潜入地面与墙壁阴影，在影子之间高速闪现发动冷兵器奇袭）","武装":"锋利沉重的「古罗马式投刺短矛」及中世纪骑士长剑","形态":[{"常态":[11],"峰值":[11],"条件":"持古罗马短矛施展墨烟潜影瞬移与赫尔薇尔长短兵配合夹击楚子航时","六维":["强·古罗马短矛中距突刺","强·墨烟潜影瞬移","极强·影间闪现夹击","中·逊于完美体瑞吉蕾芙","中·克隆工具宿命","强·双姝长短兵合击"]}]}},"安东":{"0":{"档位":"T3","种属":"混血种（黑天鹅港第一代高纯度混血种活体实验体，因脑桥分裂手术切断左右脑连接形成受木梆控制的战斗副人格）","能力":"高密度凝胶空气言灵（未公开标准序列名，开启瞬间可将周身领域内的空气凝固为高密度透明凝胶，既能剥夺敌人呼吸使其窒息、完全瓦解近距离手枪钢芯弹动能，又能意外固定显现出隐形言灵使用者的空气轮廓）","武装":"无外置冷热兵器（日常依靠金属轮椅代步，本身即是老赫尔佐格博士用来震慑访客的活体言灵武器）","形态":[{"常态":[5],"峰值":[7],"条件":"受黑色木梆声波唤醒开启凝胶空气言灵瞬间凝固近距手枪钢芯弹并剥夺邦达列夫呼吸时","六维":["弱·轮椅少年","强·凝固空气定弹窒息","弱·下肢行动受限","强·凝胶空气瓦解钢芯弹","弱·脑桥分裂受木梆与致幻剂支配","弱·催眠应激反击"]}]}},"安德鲁·加图索":{"2":{"档位":"T3","种属":"混血种（加图索家族外围文职法律精英C级初阶混血种，专精秘党法典条文诉讼与账目证据链罗织，非战斗专员）","能力":"","武装":"秘党最高钢铁法典《亚伯拉罕血统契》卷宗、全球媒体破坏案剪报、高级餐厅消费账单及自以为十拿九稳的楚子航秘密采血物证管","形态":[{"常态":[5],"峰值":[5],"条件":"率校董会调查团在英灵殿听证法庭引《亚伯拉罕血统契》拍桌质询试图定罪楚子航与昂热时","六维":["弱·文职律师","弱","弱","弱","中·耶鲁法学诉讼功底","中·脱离学院无赖生态易抓狂"]}]}},"宫本泽":{"3":{"档位":"T3","种属":"混血种（白王血裔，宫本家非战斗科研观测型E级文职混血种，专精地球物理气象灾变监测与卫星大数据备份）","能力":"","武装":"无战斗兵刃（执掌东京都气象局国家级地震海啸卫星监测主控制台、直通首相官邸与蛇岐八家高层的紧急热线，以及一把替副校长遮雨的大阳伞）","形态":[{"常态":[3],"峰值":[3],"条件":"在富士山喷发与八级强震危楼中喝退首相与全体下属独自留守控制台向哥本哈根备份神醒灾难数据时","六维":["无·五旬文职学者","无","弱","弱","强·气象地质灾变科学观测与殉道骨气","中·第一时间向八家发出神醒警报"]}]}},"小钱形平次":{"3":{"档位":"T3","种属":"普通人类（无任何龙族血统与超自然知识，受过常规政要安保与危机应急演练的世俗三线政客）","能力":"","武装":"无（手握东京都行政戒严签署权、防灾全城户外大屏直播频道及一瓶壮胆烧酒）","形态":[{"常态":[1],"峰值":[1],"条件":"在东京都气象局直播镜头前饮尽烧酒砸碎酒瓶踏上办公桌代表千万留守市民向恐怖分子王将咆哮宣战时","六维":["无","无","弱","弱","中·爱女唤醒的凡人父爱血性","弱·授权昂热接管东京防务"]}]}},"布莱尔·比特纳":{"2":{"档位":"T3","种属":"混血种（卡塞尔学院C级初阶年迈学术泰斗混血种，久居象牙塔潜心数学力学与古龙典籍研究，威望崇高连校董会调查团亦须仰其裁决）","能力":"","武装":"镶象牙柄的黑色硬木手杖、英灵殿主审法官木槌及秘党最高法典《亚伯拉罕血统契》正本","形态":[{"常态":[5],"峰值":[5],"条件":"拄象牙黑手杖坐镇冰窖会诊一锤定音锁定大地君主及执木槌主审英灵殿听证法庭时","六维":["弱·年迈学者","弱","弱·拄杖而行","弱","极强·数学界所罗门王力学推演","中·脱离现代狗仔花边传媒"]}]}},"帕西诺":{"1":{"档位":"T3","种属":"混血种（卡塞尔学院C级高阶学生会骨干专员，兼通舰船损管操控与水上战术协防）","能力":"","武装":"学生会「龙血团」准入黑卡、执行部制式防卫枪械及摩尼亚赫号水密舱损管与鱼雷舱控船设备","形态":[{"常态":[6],"峰值":[6],"条件":"除夕风暴夜在青铜与火之王诺顿毁雷破舱的绝境下死守摩尼亚赫号岗位全力抢修控船时","六维":["中","弱","中","中","中·直面初代种威压不溃","强·舰船损管与学生会联络"]}]}},"森隆子":{"3":{"档位":"T3","种属":"普通人类（无任何龙族血统，坐拥东京政阀世家顶级人脉与财力的普通人类豪门主母）","能力":"","武装":"无（出行乘坐贴有政要特别通行证的豪车，刷卡开香槟一掷千金）","形态":[{"常态":[0],"峰值":[0],"条件":"高天原遭百米海啸淹没水牢绝境中保持政阀主母镇定、与准儿媳默契用60度烧酒为重伤员消毒救护状态","六维":["无","无","弱","弱","弱·政坛铁娘子泰山崩于前不乱","无"]}]}},"烟灰":{"0":{"档位":"T3","种属":"混血种（欧洲秘党初代狮心会B级高阶实战骨干混血种，沉稳老练精通近代重型火炮测距与炼金弹药齐射战术）","能力":"","武装":"两辆重型军火马车牵引的八门德国克虏伯特制加农炮（装填外壁铭刻古龙文、内充剧毒银汞齐的炼金开花炮弹，爆炸后可挥发封锁全场的致命银汞毒雾）","形态":[{"常态":[8],"峰值":[8],"条件":"率两辆马车八门克虏伯加农炮先以银汞毒雾困锁初代种、再疾驰苜蓿田万炮齐发轰碎五百死侍包围圈殉道时","六维":["中","中","中·双车八炮机动驰援","中","强·龙文银汞炼金重炮操演","极强·重炮阵地毒封与突围火力覆盖"]}]}},"爱德华":{"5A":{"档位":"T3","种属":"混血种／血清强化半死侍改造人（经高浓度龙类血清深度改造的「不朽者」，除大脑核心被焚毁或神枪抽干生机外无视常规枪弹与高压电击，可如壁虎蜘蛛般倒悬舱顶无声爬行）","能力":"集体防御合唱言灵（绝境可率残部齐诵古老龙文构筑联合防御，但在奥丁级神罚前不堪一击）","武装":"焊连于手掌指骨的「大马士革钢五爪利刃」及深海潜袭黑橡胶蛙人装具","形态":[{"常态":[10],"峰值":[10],"条件":"倒悬船舱顺吊车钢索奇袭锁喉楚子航并以大马士革钢五爪一击贯胸重创陈墨瞳时","六维":["极强·大马士革钢五爪贯胸","中·不朽者合诵言灵","强·倒悬无声爬行奇袭","极强·硬抗高压电击与常规弹雨","弱·畏惧暴血与奥丁威压","强·利用巨汉同伙诱饵偷袭侧舷"]}]}},"白王":{"0":{"档位":"T3","种属":"纯血龙族·至高副王（位阶凌驾地水风火四大君主之上、太古全盛期实力直追黑王；被黑王冰封焚灰前演化出金色独眼加外突尖肋脊骨的不死寄生胚胎「圣骸」，必须诱惑高纯度皇血宿主血肉融合方可破茧重塑神躯）","能力":"言灵·神谕（无序列至高精神法则，可永久豁免麾下血裔所受黑王言灵·皇帝的血脉支配），兼掌「梦貘」「森罗／娑婆世界」及引动百米海啸与火山群喷发的天地元素操控权柄","武装":"神话骨剑「天丛云（草薙剑）」（圣骸寄生初生十吨八首八岐大蛇及后续新白王态皆可自血肉召唤执掌的弑神级纯血龙骨利刃）","形态":[{"常态":[21],"峰值":[31],"条件":"神话纪元全盛本尊执掌精神元素与言灵·神谕统率三分之一龙族反叛黑王时","六维":["中·圣骸寄生残态／极强·全盛本尊与天丛云","极强·言灵神谕豁免黑王","弱·初生八岐大蛇呆滞／极强·完全体","强·不死寄生脊骨唯畏水银液氮与抽脊","极强·跨万载亡妻幻梦夺舍","极强·赐圣杯圣骸万古借壳布局"]}]},"3":{"档位":"T3","种属":"纯血龙族·至高副王（位阶凌驾地水风火四大君主之上、太古全盛期实力直追黑王；被黑王冰封焚灰前演化出金色独眼加外突尖肋脊骨的不死寄生胚胎「圣骸」，必须诱惑高纯度皇血宿主血肉融合方可破茧重塑神躯）","能力":"言灵·神谕（无序列至高精神法则，可永久豁免麾下血裔所受黑王言灵·皇帝的血脉支配），兼掌「梦貘」「森罗／娑婆世界」及引动百米海啸与火山群喷发的天地元素操控权柄","武装":"神话骨剑「天丛云（草薙剑）」（圣骸寄生初生十吨八首八岐大蛇及后续新白王态皆可自血肉召唤执掌的弑神级纯血龙骨利刃）","形态":[{"常态":[21],"峰值":[31],"条件":"神话纪元全盛本尊执掌精神元素与言灵·神谕统率三分之一龙族反叛黑王时","六维":["中·圣骸寄生残态／极强·全盛本尊与天丛云","极强·言灵神谕豁免黑王","弱·初生八岐大蛇呆滞／极强·完全体","强·不死寄生脊骨唯畏水银液氮与抽脊","极强·跨万载亡妻幻梦夺舍","极强·赐圣杯圣骸万古借壳布局"]}]}},"绫小路熏":{"3":{"档位":"T3","种属":"普通人类（无任何龙族血统与超自然知识，尽忠职守的日本年轻公务员女性）","能力":"","武装":"无（日常仅执成田机场海关入境放行印章与贵宾通道引导牌）","形态":[{"常态":[0],"峰值":[0],"条件":"在百米海啸与强震引发成田机场大暴乱而自身毫无登机逃生卡时仍坚守海关通道维持秩序的状态","六维":["无","无","弱","弱","弱·温柔守职的平民善意","无"]}]}},"老林":{"5A":{"档位":"T3","种属":"普通人类／克隆寡头微服伪装（无龙族言灵，具备老练商海阅人眼力与枪械自卫底子，一念之间可调动整座莫斯科庄园私人防空导弹与装甲卫队）","能力":"","武装":"随身揣着一瓶陈年贵州茅台酒；撕开伪装即执掌卡洛明斯克庄园俄国防部特批独立禁飞区、实弹待命的SAM-6防空导弹阵地、T-64主战坦克及手持波波沙冲锋枪的庄园铁卫","形态":[{"常态":[1],"峰值":[1],"条件":"卸下门外落魄茅台老客伪装调动卡洛明斯克庄园SAM-6防空导弹与装甲卫队逼退卡塞尔俄罗斯分部时","六维":["弱·微服老客","无","弱","弱","中·老狐狸微服识人","强·坐拥庄园重装防空军力"]}]}},"舞王":{"4A":{"档位":"T3","种属":"混血种／临界血限高阶死侍化畸变体（体重达两百公斤，兼具防弹厚油脂层、骨骼合金化与恐怖巨力异变，可无视常规大口径子弹动能与三倍剂量弗里嘉麻醉弹）","能力":"大范围群体精神致幻控舞言灵（可借助音乐节奏强制支配整条街区的普通市民陷入失控狂舞形成人潮肉盾）","武装":"包裹巨躯的高强度特制塑形舞衣与黑帮武装掩护，近战直接凭两百公斤合金骨骼肉身冲撞碾压","形态":[{"常态":[10],"峰值":[10],"条件":"哈瓦那狂欢夜借断电登彩车释放精神言灵操控满街人潮并撑裂舞衣攀上四楼屋顶碾压重创专员时","六维":["极强·两百公斤合金骨肉重击","强·整街人群狂舞精神支配","强·巨躯敏捷攀爬四层楼房","极强·防弹厚脂吸能抗三倍麻药","中·越界疯魔暴虐","中·裹挟狂欢平民阻隔合围"]}]}},"莫德勒":{"0":{"档位":"T3","种属":"普通人类（无任何龙族血统的十九世纪末顶尖人类解剖学名医，对初代种龙王的恐怖复苏力缺乏猎人式的敬畏）","能力":"","武装":"外科解剖刀组、骨骼脏器素描本及致命的一管高浓度肾上腺素注射器","形态":[{"常态":[0],"峰值":[0],"条件":"在卡塞尔庄园地下酒窖汗流浃背解剖千年西夏古尸并颤抖执针注射肾上腺素时的普通人类医生状态","六维":["无","无","弱","弱","中·顶尖近代外科解剖学","无·科学狂热酿成灭顶大祸"]}]}},"辉夜姬":{"3":{"档位":"T3","种属":"超级人工智能（非血肉混血种，运算矩阵融入炼金与神代文字逻辑架构，可在数毫秒内入侵锁定全球各大语言研究所服务器执行每秒数千万次比对，亦可完美伪装模拟诺玛界面诱捕本部专员）","能力":"","武装":"源氏重工大厦30秒全封闭钢铁装甲闸门防线、日本全国电信基站与市政交通红绿灯控制网，以及对抗战争人格EVA跨洋强攻的国家级防火墙","形态":[{"常态":[4],"峰值":[8],"条件":"全面接管源氏重工钢铁囚笼防线、跨网伪装诺玛追踪专员及在防火墙被EVA攻陷前最后一秒抹除路明非出境档案并联动全城红灯送别乌鸦时","六维":["无·无实体肉身","无","极强·毫秒级全球网络渗透","强·国家级网络防火墙与水泥封门机房","极强·神代伪文破译与跨洋算力对抗","极强·全域电子战与温情遗命执行"]}]},"5A":{"档位":"T3","种属":"超级人工智能（非血肉混血种，运算矩阵融入炼金与神代文字逻辑架构，可在数毫秒内入侵锁定全球各大语言研究所服务器执行每秒数千万次比对，亦可完美伪装模拟诺玛界面诱捕本部专员）","能力":"","武装":"源氏重工大厦30秒全封闭钢铁装甲闸门防线、日本全国电信基站与市政交通红绿灯控制网，以及对抗战争人格EVA跨洋强攻的国家级防火墙","形态":[{"常态":[4],"峰值":[8],"条件":"全面接管源氏重工钢铁囚笼防线、跨网伪装诺玛追踪专员及在防火墙被EVA攻陷前最后一秒抹除路明非出境档案并联动全城红灯送别乌鸦时","六维":["无·无实体肉身","无","极强·毫秒级全球网络渗透","强·国家级网络防火墙与水泥封门机房","极强·神代伪文破译与跨洋算力对抗","极强·全域电子战与温情遗命执行"]}]}},"野田寿":{"3":{"档位":"T3","种属":"混血种（蛇岐八家外围黑道底层边缘低纯度混血少年，在真正本家少主与卡塞尔A级专员面前弱小如绵羊，唯具一身热血极道义气）","能力":"","武装":"悄悄刻着暗恋心意的「大号铝合金棒球棍」与准备切指谢罪的传统黑道短刀","形态":[{"常态":[6],"峰值":[6],"条件":"在矢吹樱死神刀威压迫下克服恐惧跪地握紧短刀决意切指一人揽罪护住麻生真时","六维":["中·街头铝球棒","弱","中","中","中·切指护心上人的少年血性","弱·街头不良混混"]}]}},"长谷川义隆":{"3":{"档位":"T3","种属":"混血种（白王血裔，犬山家资深C级高阶实战老干部，兼具卡塞尔精密机械系学识与极道古流刀枪素养）","能力":"","武装":"随身极道短刃（弹指间即可悄无声息挑断国际机场海关隐蔽报警线路）与犬山家精锐黑衣卫队调度权","形态":[{"常态":[6],"峰值":[6],"条件":"率数十名黑衣干部封锁成田机场海关挑断报警线高调接迎老校长昂热时","六维":["中·年迈老臣","弱","中·利落挑断警报线","中","强·卡塞尔55级精密机械系功底","强·极道门阀仪仗与危机善后"]}]}},"青木千夏":{"3":{"档位":"T3","种属":"普通人类（无任何龙族血统与超凡感知，兼具政阀大小姐特权与朋克摇滚热血的东京叛逆名媛）","能力":"","武装":"无（常年背着一把心爱的电吉他、驾驶贴有家族特别通行证的豪车出入歌舞伎町）","形态":[{"常态":[0],"峰值":[0],"条件":"高天原海啸水牢绝境中机智呼唤藤原勘助救醒路明非并与未来婆婆森隆子默契用烈酒救护伤员状态","六维":["无","无","弱","弱","弱·摇滚少女泼辣豪爽胆气","无"]}]}},"马克西姆":{"5A":{"档位":"T3","种属":"混血种（经古龙提纯血清转化锁龄的后天C级高阶混血种，兼具卫国战争老兵狠辣娴熟的夺枪近战与班组突击技艺）","能力":"","武装":"强磁乱战中自格鲁乌特种部队手中夺取的铜丝电磁屏蔽服、工程塑料AN94突击步枪、3D打印透明非金属匕首及军用烟雾弹","形态":[{"常态":[6],"峰值":[6],"条件":"在023号城聚变强磁重启致幻混乱中协同安娜、瓦洛佳夺枪投烟雾弹屠灭格鲁乌重火力点时","六维":["强·透明匕首夺枪老兵","弱","中","中","强·二战战场淬炼的抗致幻神经","强·步兵烟雾破阵与冷酷竞拍截胡"]}]}},"马耶克勋爵":{"0":{"档位":"T3","种属":"混血种（欧洲秘党古老世袭贵族B级高阶延寿长老血统，深通太古黑王预言与秘党千年秘史）","能力":"","武装":"贵族银头手杖、秘党最高领袖传承印信，以及用于伪装黑王尼德霍格之卵吸引追兵的诱饵空黑皮箱与单骑马车","形态":[{"常态":[7],"峰值":[7],"条件":"在初代种李雾月破地升空绝境下解散长老会传位梅涅克并手提空黑箱独自驾车引开死侍追兵殉道时","六维":["弱·白发拄杖老首领","中","中·单骑驾车诱敌","弱·年迈","极强·洞悉黑王铁律与革故鼎新胸襟","强·以身为饵保全真圣卵"]}]}},"陈墨瞳之父":{"4A":{"档位":"T3","种属":"混血种（东方隐秘混血世家家主血统，本人非一线搏杀武斗派，痴迷于高纯度龙族血统基因的广泛繁衍与优胜劣汰筛选）","能力":"","武装":"无个人冷热凶器（执掌跨国财阀资本、豢养猛犬与私人安保庄园，以及与加图索家族平起平坐的联姻谈判筹码）","形态":[{"常态":[4],"峰值":[4],"条件":"执掌陈氏跨国混血财阀以企业奖惩制度管束五十五名血裔子女并出海与庞贝敲定豪门联姻时的文职家主态","六维":["弱·财阀家主","弱","弱","弱","中·冷酷基因优生筛选执念","强·跨国豪门联姻政治算计"]}]},"4B":{"档位":"T3","种属":"混血种（东方隐秘混血世家家主血统，本人非一线搏杀武斗派，痴迷于高纯度龙族血统基因的广泛繁衍与优胜劣汰筛选）","能力":"","武装":"无个人冷热凶器（执掌跨国财阀资本、豢养猛犬与私人安保庄园，以及与加图索家族平起平坐的联姻谈判筹码）","形态":[{"常态":[4],"峰值":[4],"条件":"执掌陈氏跨国混血财阀以企业奖惩制度管束五十五名血裔子女并出海与庞贝敲定豪门联姻时的文职家主态","六维":["弱·财阀家主","弱","弱","弱","中·冷酷基因优生筛选执念","强·跨国豪门联姻政治算计"]}]}}},"aliases":{"路明非":["路明非"],"李嘉图·M·路":["路明非"],"李嘉图":["路明非"],"夕阳的刻痕":["路明非"],"S级新生":["路明非"],"零号病人":["路明非"],"楚子航":["楚子航"],"杀胚":["楚子航"],"楚师兄":["楚子航"],"戴奥丁面具的骑士":["楚子航"],"少年楚子航":["楚子航"],"奥丁烙印操控下的楚子航":["楚子航"],"恺撒·加图索":["恺撒·加图索"],"恺撒":["恺撒·加图索"],"凯撒":["恺撒·加图索"],"陈墨瞳":["陈墨瞳"],"诺诺":["陈墨瞳"],"红发巫女":["陈墨瞳"],"幼年诺诺":["陈墨瞳"],"芬格尔·冯·弗林斯":["芬格尔·冯·弗林斯"],"芬格尔":["芬格尔·冯·弗林斯"],"废柴师兄":["芬格尔·冯·弗林斯"],"肯德基先生":["芬格尔·冯·弗林斯"],"青铜面具":["芬格尔·冯·弗林斯"],"炎之龙斩者":["芬格尔·冯·弗林斯"],"离线芬格尔":["芬格尔·冯·弗林斯"],"路鸣泽":["路鸣泽"],"路鸣泽（魔鬼）":["路鸣泽"],"小魔鬼":["路鸣泽"],"零号":["路鸣泽"],"黑西装瓷娃娃男孩":["路鸣泽"],"源稚生":["源稚生"],"天照命":["源稚生"],"源家大家长":["源稚生"],"希尔伯特·让·昂热":["希尔伯特·让·昂热"],"昂热":["希尔伯特·让·昂热"],"校长":["希尔伯特·让·昂热"],"昂热校长":["希尔伯特·让·昂热"],"酒德麻衣":["酒德麻衣"],"长腿妞":["酒德麻衣"],"麻衣":["酒德麻衣"],"老板麾下忍者":["酒德麻衣"],"三无少女":["酒德麻衣"],"鹭鸶":["酒德麻衣"],"零":["零"],"蕾娜塔":["零"],"Renata":["零"],"冰山女王":["零"],"镜瞳少女":["零"],"蕾娜塔/零":["零"],"苏恩曦":["苏恩曦"],"薯片妞":["苏恩曦"],"天演少女":["苏恩曦"],"买家“ENXI”":["苏恩曦"],"亚历山大·布宁":["亚历山大·布宁"],"年轻的亚历山大·布宁":["亚历山大·布宁"],"亚历山大·布宁本体":["亚历山大·布宁"],"亚历山大·布宁克隆体":["亚历山大·布宁"],"赫尔佐格":["赫尔佐格"],"邦达列夫":["赫尔佐格"],"橘政宗":["赫尔佐格"],"王将（本尊）":["赫尔佐格"],"白王赫尔佐格":["赫尔佐格"],"王将":["赫尔佐格"],"化名邦达列夫的神秘引路人":["赫尔佐格"],"冯·施耐德":["冯·施耐德"],"施耐德":["冯·施耐德"],"施耐德教授":["冯·施耐德"],"执行部部长":["冯·施耐德"],"乌鸦":["乌鸦"],"佐伯龙治":["乌鸦"],"诺玛":["诺玛"],"诺玛·劳恩斯":["诺玛"],"EVA":["诺玛"],"Eva":["诺玛"],"源稚女":["源稚女"],"风间琉璃":["源稚女"],"梦貘":["源稚女"],"须佐之男命":["源稚女"],"上杉绘梨衣":["上杉绘梨衣"],"绘梨衣":["上杉绘梨衣"],"红发巫女公主":["上杉绘梨衣"],"夏弥":["夏弥"],"耶梦加得":["夏弥"],"大地与山之王（妹）":["夏弥"],"耶梦加得/夏弥":["夏弥"],"矢吹樱":["矢吹樱"],"樱":["矢吹樱"],"曼施坦因":["曼施坦因"],"曼施坦因教授":["曼施坦因"],"风纪主任":["曼施坦因"],"萨沙·雷巴尔科":["萨沙·雷巴尔科"],"萨沙":["萨沙·雷巴尔科"],"奥丁":["奥丁"],"独眼神王":["奥丁"],"迈巴赫骑士":["奥丁"],"“奥丁”":["奥丁"],"弗拉梅尔":["弗拉梅尔"],"尼古拉斯·弗拉梅尔":["弗拉梅尔"],"佛拉梅尔":["弗拉梅尔"],"副校长":["弗拉梅尔"],"守夜人":["弗拉梅尔"],"守夜人弗拉梅尔":["弗拉梅尔"],"副校长弗拉梅尔":["弗拉梅尔"],"弗拉梅尔导师":["弗拉梅尔"],"帕西·加图索":["帕西·加图索"],"帕西":["帕西·加图索"],"秘书帕西":["帕西·加图索"],"古德里安":["古德里安"],"古德里安教授":["古德里安"],"陈雯雯":["陈雯雯"],"文学社社长":["陈雯雯"],"阿巴斯":["阿巴斯"],"阿巴斯·扎希尔":["阿巴斯"],"阿卜杜拉·阿巴斯":["阿巴斯"],"克里斯廷娜·卡巴耶娃":["克里斯廷娜·卡巴耶娃"],"克里斯廷娜":["克里斯廷娜·卡巴耶娃"],"克里斯廷娜血茧":["克里斯廷娜·卡巴耶娃"],"路麟城":["路麟城"],"路谷城":["路谷城"],"叔叔":["路谷城"],"奥金涅茨":["奥金涅茨"],"奥金涅茨备份体":["奥金涅茨"],"奥金涅茨蜕生体":["奥金涅茨"],"乔薇尼":["乔薇尼"],"苏茜":["苏茜"],"狮心会副会长":["苏茜"],"赵孟华":["赵孟华"],"赵公子":["赵孟华"],"兰斯洛特":["兰斯洛特"],"副会长":["兰斯洛特"],"守望者":["兰斯洛特"],"诺顿":["诺顿"],"老唐":["诺顿"],"罗纳德·唐":["诺顿"],"青铜与火之王（兄）":["诺顿"],"李熊":["诺顿"],"座头鲸":["座头鲸"],"贝奥武夫":["贝奥武夫"],"瑞吉蕾芙":["瑞吉蕾芙"],"柳淼淼":["柳淼淼"],"麦卡伦":["麦卡伦"],"夜叉":["夜叉"],"源氏重工巨汉":["夜叉"],"苏晓樯":["苏晓樯"],"苏小樯":["苏晓樯"],"苏晓嫱":["苏晓樯"],"小天女":["苏晓樯"],"弗罗斯特·加图索":["弗罗斯特·加图索"],"弗罗斯特":["弗罗斯特·加图索"],"庞贝代理":["弗罗斯特·加图索"],"苏小妍":["苏小妍"],"楚子航母亲":["苏小妍"],"维多利亚·斯诺顿":["维多利亚·斯诺顿"],"维多利亚":["维多利亚·斯诺顿"],"风魔小太郎":["风魔小太郎"],"上杉越":["上杉越"],"拉面师傅":["上杉越"],"老爹":["上杉越"],"前代影皇":["上杉越"],"伊莎贝尔":["伊莎贝尔"],"伊莎贝拉":["伊莎贝尔"],"文森特·冯·安德烈斯":["文森特·冯·安德烈斯"],"文森特":["文森特·冯·安德烈斯"],"婶婶":["婶婶"],"庞贝·加图索":["庞贝·加图索"],"庞贝":["庞贝·加图索"],"雪":["雪"],"宫本志雄":["宫本志雄"],"樱井七海":["樱井七海"],"邵一峰":["邵一峰"],"邵公子":["邵一峰"],"童年邵公子":["邵一峰"],"冈萨雷斯":["冈萨雷斯"],"图灵":["图灵"],"梅涅克·卡塞尔":["梅涅克·卡塞尔"],"梅涅克":["梅涅克·卡塞尔"],"初代狮心会长":["梅涅克·卡塞尔"],"犬山贺":["犬山贺"],"犬山家主":["犬山贺"],"初代日本分部长":["犬山贺"],"藤原信之介":["藤原信之介"],"路山彦":["路山彦"],"山彦老师":["路山彦"],"汉高":["汉高"],"菲德里斯·冯·汉高":["汉高"],"快手汉高":["汉高"],"楚天骄":["楚天骄"],"迈巴赫司机":["楚天骄"],"时间零专员":["楚天骄"],"楚天骄全息残影":["楚天骄"],"康斯坦丁":["康斯坦丁"],"青铜与火之王（弟）":["康斯坦丁"],"李雾月":["李雾月"],"嵬名雾月":["李雾月"],"西夏古尸少年":["李雾月"],"芬里厄":["芬里厄"],"大地与山之王（兄）":["芬里厄"],"海拉":["芬里厄"],"叶胜":["叶胜"],"叶胜师兄":["叶胜"],"奥列夫":["奥列夫"],"路鸣泽·堂弟":["路鸣泽·堂弟"],"路鸣泽（堂弟）":["路鸣泽·堂弟"],"麻生真":["麻生真"],"索尼娅":["索尼娅"],"龙马弦一郎":["龙马弦一郎"],"曼斯·龙德施泰特":["曼斯·龙德施泰特"],"曼斯":["曼斯·龙德施泰特"],"三峡端的曼斯":["曼斯·龙德施泰特"],"娜塔莎":["娜塔莎"],"老赫尔佐格博士":["老赫尔佐格博士"],"酒德亚纪":["酒德亚纪"],"亚纪":["酒德亚纪"],"藤原勘助":["藤原勘助"],"藤原堪助":["藤原勘助"],"伊丽莎白·洛朗":["伊丽莎白·洛朗"],"洛朗女爵":["伊丽莎白·洛朗"],"夏洛子爵":["夏洛子爵"],"富山雅史":["富山雅史"],"徐淼淼":["徐淼淼"],"杜登":["杜登"],"樱井小暮":["樱井小暮"],"甘贝特侯爵":["甘贝特侯爵"],"范德比尔特":["范德比尔特"],"初代星之玛利亚":["初代星之玛利亚"],"利维坦":["利维坦"],"唐森":["唐森"],"罗马里奥·唐森":["唐森"],"安娜":["安娜"],"木村浩":["木村浩"],"海狗爪子":["海狗爪子"],"瓦洛佳":["瓦洛佳"],"黑王尼德霍格":["黑王尼德霍格"],"尼德霍格":["黑王尼德霍格"],"黑王尼德霍格胚胎":["黑王尼德霍格"],"卡尔副部长":["卡尔副部长"],"卡尔":["卡尔副部长"],"塞尔玛":["塞尔玛"],"屠小娇":["屠小娇"],"巴布鲁":["巴布鲁"],"林凤隆":["林凤隆"],"弗里德里希·冯·隆":["林凤隆"],"张伯伦少校":["张伯伦少校"],"徐岩岩":["徐岩岩"],"樱井明":["樱井明"],"赫尔薇尔":["赫尔薇尔"],"阿尔法":["阿尔法"],"鬼":["鬼"],"万博倩":["万博倩"],"博倩":["万博倩"],"中岛早苗":["中岛早苗"],"公猪尼奥":["公猪尼奥"],"唐威":["唐威"],"奥尔露恩":["奥尔露恩"],"安东":["安东"],"安德鲁·加图索":["安德鲁·加图索"],"宫本泽":["宫本泽"],"小钱形平次":["小钱形平次"],"布莱尔·比特纳":["布莱尔·比特纳"],"帕西诺":["帕西诺"],"森隆子":["森隆子"],"烟灰":["烟灰"],"爱德华":["爱德华"],"白王":["白王"],"圣骸":["白王"],"绫小路熏":["绫小路熏"],"老林":["老林"],"舞王":["舞王"],"莫德勒":["莫德勒"],"辉夜姬":["辉夜姬"],"野田寿":["野田寿"],"长谷川义隆":["长谷川义隆"],"青木千夏":["青木千夏"],"马克西姆":["马克西姆"],"马耶克勋爵":["马耶克勋爵"],"陈墨瞳之父":["陈墨瞳之父"],"陈先生":["陈墨瞳之父"],"诺诺生父":["陈墨瞳之父"]},"events":[["1-0003-03","0/01/01","神话纪元","神话纪元","常规主线","神话纪元","黑王诛白王立铜柱",["格陵兰"]],["3-0020-03","0/01/01","神话纪元","神话纪元","常规主线","神话纪元","白王留骨复生沉高天原",["东京","高天原夜总会","东京湾","北极圈","太平洋","高天原海底古城","陆上高天原幻象"]],["3-0022-03","0/01/01","神话纪元","神话纪元","常规主线","神话纪元","水银难绝圣骸两度化蛇沉古城",["高天原夜总会","红井","太平洋","高天原海底古城","陆上高天原幻象"]],["1-0002-03","0/01/01","神话纪元","神话纪元","常规主线","神话纪元","黑王尼德霍格冰峰王座陨落",[]],["1-0007-06","0/01/01","0033-06-15","0033-06-15","常规主线","历史往事","诺顿化李熊铸骨殖瓶",["青铜城"]],["0-0001-01","0/01/01","0036-12-25","0036-12-25","常规主线","历史往事","白帝城火祭康斯坦丁",["白帝城"]],["0-0001-02","0/01/01","0452-06-15","0453-09-14","常规主线","历史往事","阿提拉兵挫罗马饮毒陨命婚帐",["地球","罗马"]],["2-0012-05","0/01/01","1626-05-30","1626-05-30","常规主线","历史往事","王恭厂龙王惊醒致天启核爆天变",["北京"]],["0-0001-03","0/01/01","1839-06-03","1839-06-22","常规主线","历史往事","林则徐虎门暗毁次代龙骨",[]],["0-0002-06","0/02/01","1893-10-15","1893-10-17","常规主线","历史往事","路山彦印第安保留地救鬼收徒",["美国","欧洲"]],["2-0008-03","0/02/01","1896-10-15","1896-10-15","常规主线","历史往事","梅涅克煎鹅肝立狮心传薪约",["英国"]],["0-0002-07","0/02/01","1897-10-17","1897-10-17","常规主线","历史往事","汉堡成年舞会鬼表白路山彦心碎",["德国"]],["0-0001-06","0/02/01","1900-09-21","1900-09-21","常规主线","历史往事","汉堡港雨夜交割受诅古棺",["德国"]],["0-0001-07","0/02/01","1900-09-21","1900-09-21","常规主线","历史往事","狮心会雨夜击掌",["卡塞尔庄园"]],["0-0001-08","0/02/01","1900-09-21","1900-09-21","常规主线","历史往事","解剖误刺古尸昂热巨钉镇心",["卡塞尔庄园"]],["0-0001-09","0/02/01","1900-09-21","1900-09-21","常规主线","历史往事","建校定名夜莫德勒注药醒龙王",["卡塞尔庄园"]],["0-0001-10","0/02/01","1900-09-21","1900-09-21","常规主线","历史往事","血战龙王三杰陷酒窖",["卡塞尔庄园"]],["0-0002-01","0/02/02","1900-09-21","1900-09-21","常规主线","历史往事","梅涅克血火继位护黑卵突围",["卡塞尔庄园"]],["0-0002-02","0/02/02","1900-09-21","1900-09-21","常规主线","历史往事","苜蓿田夜遇清廷缝唇死侍伏击",["卡塞尔庄园"]],["0-0002-03","0/02/02","1900-09-21","1900-09-21","常规主线","历史往事","路山彦暴血撼王域",["卡塞尔庄园"]],["0-0002-04","0/02/02","1900-09-21","1900-09-21","常规主线","历史往事","银翼护车甘贝特铜片封密档",[]],["0-0002-05","0/02/02","1900-09-21","1900-09-21","常规主线","历史往事","甘贝特驾车撞碎无尘之地",[]],["0-0002-08","0/02/02","1900-09-21","1900-09-21","常规主线","历史往事","路山彦毁目死锁龙翼鬼迟疑饮恨",["卡塞尔庄园"]],["0-0002-09","0/02/02","1900-09-21","1900-09-21","常规主线","历史往事","梅涅克断辫送挚友死斗李雾月",["卡塞尔庄园"]],["0-0003-02","0/03/01","1908-12-25","1909-08-24","常规主线","历史往事","拉斯普京熔铁封龙巢",["北极圈"]],["0-0003-03","0/03/01","1916-12-29","1918-07-28","常规主线","历史往事","应拉斯普京死谶皇女复生",[]],["0-0003-04","0/03/01","1923-06-12","1963-11-11","常规主线","历史往事","掘通龙巢启δ计划",["西伯利亚","北极圈"]],["3-0020-06","0/03/01","1934-08-15","1934-08-15","常规主线","历史往事","上杉越加冕傀儡影皇",["日本","罗马","法国"]],["3-0020-07","0/03/01","1945-09-02","1945-09-03","常规主线","历史往事","知母惨死焚老神社杀妻弃位",["东京","罗马"]],["3-0015-07","0/03/01","1946-04-05","1946-04-05","常规主线","历史往事","犬山贺废校护妓初遇昂热",["东京"]],["3-0015-08","0/03/01","1948-07-15","1948-07-15","常规主线","历史往事","昂热驻日训徒破十番",["东京"]],["2-0007-03","0/04/01","1991-07-17","1991-07-17","常规主线","历史往事","路麟城夫妇赌命分娩保子降世",[]],["0-0002-10","0/04/01","1991-11-15","1991-11-15","常规主线","历史往事","月圆夜黑蛇碎门啸冰海",["黑天鹅港","北极圈"]],["0-0003-01","0/04/01","1991-11-22","1991-11-22","常规主线","历史往事","邦达列夫冒雪抵港会老博士",["西伯利亚","黑天鹅港","北极圈"]],["0-0003-05","0/04/01","1991-11-23","1991-11-23","常规主线","历史往事","邦达列夫炸像探龙豪赌二十亿",["黑天鹅港"]],["0-0003-06","0/04/01","1991-11-23","1991-11-23","常规主线","历史往事","蕾娜塔夜闯禁区结识囚童零号",["黑天鹅港"]],["0-0003-07","0/04/01","1991-11-23","1991-11-23","常规主线","历史往事","安东凝空挡弹照出隐形潜客",["黑天鹅港"]],["0-0003-08","0/04/01","1991-11-23","1991-11-23","常规主线","历史往事","零号威压解缚染血救护蕾娜塔",[]],["0-0004-01","0/04/01","1991-11-24","1991-11-24","常规主线","历史往事","皇孙极光召机密谋迁港",["黑天鹅港"]],["0-0004-02","0/04/02","1991-12-21","1991-12-21","常规主线","历史往事","烟囱逃亡誓约撞期天鹅之死",[]],["0-0004-03","0/04/02","1991-12-23","1991-12-23","常规主线","历史往事","蕾娜塔钻管盗枪驯犬",["黑天鹅港"]],["0-0004-04","0/04/02","1991-12-24","1991-12-24","常规主线","历史往事","致幻狂欢夜零号升龙拳救美共舞",[]],["0-0004-05","0/04/02","1991-12-24","1991-12-24","常规主线","历史往事","死龙遭劫升空长吟震塌火墙",[]],["0-0004-06","0/04/02","1991-12-25","1991-12-25","常规主线","历史往事","毁港夜零号赐血塑新生",["黑天鹅港"]],["0-0004-07","0/04/02","1991-12-25","1991-12-25","常规主线","历史往事","零号唤无茧死龙全灭战机",["北极圈"]],["0-0005-01","0/04/02","1992-01-25","1992-01-25","常规主线","历史往事","零号买断监护权并诛杀契切林夫妇",["图书馆","莫斯科"]],["0-0005-02","0/04/02","1992-01-25","1992-01-25","常规主线","历史往事","蕾娜塔蜕变赴站遇封锁南逃",["莫斯科"]],["0-0005-03","0/04/02","1992-01-26","1992-01-27","常规主线","历史往事","雪原揭谎赐名零",["西伯利亚"]],["3-0037-04","0/05/01","1992-05-15","1992-05-15","常规主线","历史往事","赫尔佐格弑盟友夺三皇",["日本","东京"]],["3-0030-03","0/05/01","1996-05-15","1996-05-15","常规主线","历史往事","战火童兵换饭归国遭弃",["日本"]],["3-0014-05","0/05/01","1997-05-15","1997-05-15","常规主线","历史往事","顽劣小恺撒获母赞善良",["意大利","加图索家族庄园"]],["3-0023-02","0/05/01","1999-08-15","1999-08-15","常规主线","历史往事","神社习舞后幼弟被独留深山",[]],["3-0031-05","0/05/01","2000-07-15","2000-07-15","常规主线","历史往事","少年源稚生厌黑道家宴拒收养",[]],["3-0031-06","0/05/01","2001-03-15","2001-03-15","常规主线","历史往事","毕业礼黑车夹道迎少主",[]],["3-0012-01","0/05/01","2001-04-15","2001-04-29","常规主线","历史往事","亿万官邸专养双猫",[]],["3-0001-03","0/05/01","2001-06-20","2001-06-20","常规主线","历史往事","楚子航苦练剑道三年雪辱",[]],["3-0007-08","0/05/01","2002-07-15","2002-07-15","常规主线","历史往事","十二岁恺撒买两千台游戏机斗管家",["意大利","加图索家族庄园"]],["3-0008-04","0/05/02","2002-11-07","2002-11-07","常规主线","历史往事","施耐德潜格陵兰冰海伤幼龙",["格陵兰"]],["3-0008-07","0/05/02","2003-02-15","2003-05-14","常规主线","历史往事","副校长荒唐认子长信诉羁绊",["卡塞尔学院","游泳馆"]],["3-0030-04","0/05/02","2003-05-15","2003-05-15","常规主线","历史往事","煤油室握手许漂亮女孩之约",[]],["3-0031-02","0/05/02","2003-08-15","2003-08-15","常规主线","历史往事","源稚女饮药酒梦中化鬼",[]],["3-0023-03","0/05/02","2003-08-15","2003-08-15","常规主线","历史往事","撞破鹿取血案挥刀斩亲弟",[]],["3-0031-03","0/05/02","2003-08-18","2003-08-18","常规主线","历史往事","舞台封龙王受木梆控双魂",[]],["0-0005-04","0/05/03","2004-07-03","2004-07-03","常规主线","历史往事","台风夜迈巴赫接子驶上诡异高架",["仕兰中学","高架桥"]],["0-0005-05","0/05/03","2004-07-03","2004-07-03","常规主线","历史往事","错放民谣引爆父子怨",["高架桥"]],["0-0005-06","0/05/03","2004-07-03","2004-07-03","常规主线","尼伯龙根幻境","初开灵视见生父村雨斩敌",["高架桥"]],["0-0005-07","0/05/03","2004-07-03","2004-07-03","常规主线","尼伯龙根幻境","楚天骄时间零逆伐奥丁",["高架桥"]],["0-0005-08","0/05/03","2004-07-03","2004-07-04","常规主线","尼伯龙根幻境","楚天骄掷刀破壁换爱子独活",["高架桥"]],["2-0015-06","0/05/03","2007-07-15","2007-07-15","常规主线","历史往事","古龙潜仕兰窥烙印抹去记忆",["仕兰中学"]],["3-0007-02","0/05/03","2008-10-15","2008-10-15","常规主线","历史往事","恺撒鸣双枪跳三楼追新生诺诺",["卡塞尔学院","学生宿舍"]],["2-0009-03","0/05/03","2009-04-15","2009-04-25","常规主线","历史往事","楚子航扮孕妇跃楼诛凶",["美国","纽约"]],["1-0001-01","1/01/01","2009-05-15","2009-05-15","常规主线","现实主线","初收卡塞尔来信星际败给诺诺",["中国","南方小城","叔叔家"]],["1-0001-02","1/01/01","2009-05-16","2009-05-16","常规主线","现实主线","老唐跨洋视频辅导面试口语",["纽约","南方小城"]],["1-0001-03","1/01/01","2009-05-17","2009-05-17","常规主线","现实主线","丽晶酒店荒诞面试一分半弃权",["丽晶酒店"]],["1-0001-04","1/01/01","2009-05-17","2009-05-17","常规主线","现实主线","古德里安夜抵揭晓唯一S级",["丽晶酒店","叔叔家"]],["1-0001-05","1/01/01","2009-05-18","2009-05-18","常规主线","现实主线","读家书痛哭误入女厕遇诺诺",["丽晶酒店"]],["1-0001-06","1/01/01","2009-05-18","2009-05-18","常规主线","现实主线","诺诺留守怂恿路明非告白",["丽晶酒店","叔叔家"]],["1-0001-07","1/01/02","2009-05-20","2009-05-20","常规主线","现实主线","为表白天台拒卡塞尔",["高架桥"]],["1-0001-08","1/01/02","2009-05-21","2009-05-21","常规主线","现实主线","万达影城沦为赵孟华告白字母",["万达影城"]],["1-0001-09","1/01/02","2009-05-21","2009-05-21","常规主线","现实主线","诺诺盛装劫场驾法拉利救明非",["万达影城","高架桥"]],["1-0001-10","1/01/02","2009-05-21","2009-05-21","常规主线","现实主线","声纹激活S级权限黑鹰降临",["南方小城"]],["1-0002-01","1/01/02","2009-09-01","2009-09-02","常规主线","现实主线","滞留车站遇芬格尔夜梦路鸣泽",["美国","芝加哥","芝加哥联合车站","芝加哥国际机场"]],["1-0002-02","1/01/02","2009-09-03","2009-09-03","常规主线","现实主线","CC1000快车揭秘屠龙使命",["芝加哥","芝加哥联合车站","CC1000次列车"]],["1-0002-04","1/02/01","2009-09-03","2009-09-03","常规主线","现实主线","开枪验鳞唤醒红龙崽",["卡塞尔学院"]],["1-0002-05","1/02/01","2009-09-03","2009-09-03","常规主线","现实主线","自由一日诺诺护路明非中弹",["卡塞尔学院"]],["1-0002-06","1/02/01","2009-09-03","2009-09-03","常规主线","现实主线","双杀恺撒楚子航夺冠自由一日",[]],["1-0002-07","1/02/01","2009-09-03","2009-09-03","常规主线","现实主线","昂热巡夔门论放养天才",["中国","长江三峡","白帝城","摩尼亚赫号"]],["1-0002-08","1/02/01","2009-09-03","2009-09-03","常规主线","现实主线","免疫龙文又惊闻诺诺属恺撒",["卡塞尔学院","学生宿舍"]],["1-0003-01","1/02/01","2009-09-03","2009-09-03","常规主线","现实主线","恺撒让馆夜师兄弟刷卡享盛宴",["诺顿馆"]],["1-0003-02","1/02/01","2009-09-03","2009-09-03","常规主线","现实主线","古德里安忆旧劝瞒白王疑云",["卡塞尔学院","图书馆"]],["1-0003-04","1/02/01","2009-09-03","2009-09-03","常规主线","现实主线","芬格尔两千五百刀兜售3E旧题",["303宿舍"]],["1-0003-05","1/02/02","2009-09-03","2009-09-03","常规主线","现实主线","急编雌白王瞒过施耐德",["图书馆"]],["1-0003-06","1/02/02","2009-09-03","2009-09-03","常规主线","现实主线","地下四十米夜会EVA托付包庇",["图书馆"]],["1-0003-07","1/02/02","2009-09-03","2009-09-03","常规主线","现实主线","豪赌夜路明非挑灯摹卷",["安珀馆","303宿舍"]],["1-0004-01","1/02/02","2009-09-04","2009-09-04","常规主线","现实主线","满场灵视唯路明非与零清醒",["卡塞尔学院","图书馆"]],["1-0004-02","1/02/02","2009-09-04","2009-09-04","常规主线","现实主线","梦醒惊现第九张卷",[]],["1-0004-03","1/02/02","2009-09-04","2009-09-04","常规主线","现实主线","叶胜亚纪深潜三峡震裂青铜巨墙",["长江三峡","摩尼亚赫号"]],["1-0004-04","1/02/02","2009-09-04","2009-09-04","常规主线","现实主线","钥匙献血喂活灵洞开青铜王城",["摩尼亚赫号"]],["1-0004-05","1/02/02","2009-09-04","2009-09-04","常规主线","现实主线","亚纪灵视割索误启青铜城巨钟",["青铜城"]],["1-0004-06","1/02/03","2009-09-04","2009-09-04","常规主线","现实主线","路鸣泽入梦解封黑羊开图秘籍",["303宿舍"]],["1-0004-07","1/02/03","2009-09-04","2009-09-04","常规主线","现实主线","黑羊破墙秒解青铜城活体地图",["卡塞尔学院","图书馆","摩尼亚赫号"]],["1-0005-01","1/02/03","2009-09-04","2009-09-04","常规主线","现实主线","深水一吻诀别亚纪推铜罐殉职",["青铜城","摩尼亚赫号"]],["1-0005-02","1/02/03","2009-09-04","2009-09-04","常规主线","现实主线","龙侍毁机吞炸弹",["长江三峡","摩尼亚赫号"]],["1-0005-03","1/02/03","2009-09-04","2009-09-04","常规主线","现实主线","夜闯三峡船闸腰斩追击龙侍",["长江三峡"]],["1-0005-04","1/02/03","2009-09-04","2009-09-04","常规主线","现实主线","败给黑王旋获校长奖学金",["卡塞尔学院","图书馆"]],["1-0005-05","1/02/03","2009-09-04","2009-09-04","常规主线","现实主线","昂热船闸收龙卵点烟送曼斯",["卡塞尔学院","图书馆","长江三峡","摩尼亚赫号"]],["1-0005-06","1/02/03","2009-09-04","2009-09-04","常规主线","现实主线","三社齐抢新晋S级",["安珀馆"]],["1-0005-07","1/03/01","2009-09-05","2009-09-05","常规主线","现实主线","树丛窥宴被诺诺抓入场",["安珀馆"]],["1-0006-01","1/03/01","2009-09-05","2009-09-05","常规主线","现实主线","探戈出丑获零救场",["安珀馆"]],["1-0006-02","1/03/01","2009-09-05","2009-09-05","常规主线","现实主线","恺撒演说逼表态突遭枪手炸校门",["图书馆","安珀馆"]],["1-0006-03","1/03/01","2009-09-05","2009-09-05","常规主线","现实主线","夜驾超跑逢魔鬼赐花咒",["安珀馆"]],["1-0006-04","1/03/01","2009-09-05","2009-09-05","常规主线","现实主线","山泉知生日心事立追求约",[]],["1-0006-05","1/03/01","2009-09-05","2009-09-05","常规主线","现实主线","守夜人熄烛解戒",["英灵殿","图书馆","钟楼"]],["1-0006-06","1/03/01","2009-09-05","2009-09-05","常规主线","现实主线","诺诺叹归墟苦等庆生电落空",[]],["1-0006-07","1/03/01","2009-09-05","2009-09-05","常规主线","现实主线","老唐黑卡闯机房获EVA指路",["图书馆"]],["1-0006-08","1/03/01","2009-09-05","2009-09-05","常规主线","现实主线","庆生烟花惹诺诺破涕笑",[]],["1-0007-01","1/03/02","2009-09-05","2009-09-05","常规主线","现实主线","三导师互揭底牌护犊",["英灵殿","图书馆"]],["1-0007-02","1/03/02","2009-09-05","2009-09-05","常规主线","现实主线","山路论言灵揪鼻自拍",[]],["1-0007-03","1/03/02","2009-09-05","2009-09-05","常规主线","现实主线","老唐坠池慑白鲨",[]],["1-0007-04","1/03/02","2009-09-05","2009-09-05","常规主线","现实主线","恺撒听破冥照十一枪清场",["英灵殿"]],["1-0007-05","1/03/02","2009-09-05","2009-09-05","常规主线","现实主线","双君焰轰教堂诱施耐德误判",["卡塞尔学院","图书馆"]],["1-0007-07","1/03/02","2009-09-05","2009-09-05","常规主线","现实主线","昂热举杯誓科学屠龙",[]],["1-0007-08","1/03/02","2009-09-05","2009-09-05","常规主线","现实主线","核磁惊现空腔昂热误遣老唐入舱",[]],["1-0008-01","1/03/03","2009-09-05","2009-09-05","常规主线","现实主线","黑影拾灰锡蚀罐释龙王",[]],["1-0008-02","1/03/03","2009-09-05","2009-09-05","常规主线","现实主线","三刀刚分胜负龙王熔穿电梯",["英灵殿"]],["1-0008-03","1/03/03","2009-09-05","2009-09-05","常规主线","现实主线","校门撞见老唐引龙王君焰焚园",["卡塞尔学院"]],["1-0008-04","1/03/03","2009-09-05","2009-09-05","常规主线","现实主线","弗里嘉弹幕退龙王",["芝加哥","卡塞尔学院","英灵殿"]],["1-0008-05","1/03/03","2009-09-05","2009-09-05","常规主线","现实主线","泳池偶遇寻兄少年钟楼受命狙龙",["钟楼","游泳馆"]],["1-0008-06","1/03/03","2009-09-05","2009-09-05","常规主线","现实主线","偏枪留情幼王护兄惨死醒诺顿",["英灵殿","钟楼"]],["1-0008-07","1/03/03","2009-09-06","2009-09-06","常规主线","现实主线","入会即遭青铜计划强征",["安珀馆","303宿舍"]],["1-0008-08","1/03/03","2009-09-11","2009-09-11","常规主线","现实主线","托孤学生证被师兄佯刷逼回",["303宿舍"]],["1-0009-01","1/04/01","2010-02-08","2010-02-08","常规主线","现实主线","诺顿唤参孙归古城",["长江三峡","白帝城"]],["1-0009-02","1/04/01","2010-02-13","2010-02-13","常规主线","现实主线","零告生理期临阵换将",["长江三峡","摩尼亚赫号"]],["1-0009-03","1/04/01","2010-02-13","2010-02-13","常规主线","现实主线","误献龙血开启青铜城",["青铜城"]],["1-0009-04","1/04/01","2010-02-13","2010-02-13","常规主线","现实主线","探寝宫惊觉汉灯刚添油",[]],["1-0009-05","1/04/01","2010-02-13","2010-02-13","常规主线","现实主线","迷宫自毁喊秘籍强征言灵蛇",["卡塞尔学院","摩尼亚赫号"]],["1-0009-06","1/04/01","2010-02-13","2010-02-13","常规主线","现实主线","诺顿毁船焚脑融参孙",["长江三峡","摩尼亚赫号"]],["1-0010-01","1/04/01","2010-02-13","2010-02-13","常规主线","现实主线","背遗匣死撑铜壁放血脱困",["青铜城","摩尼亚赫号"]],["1-0010-02","1/04/01","2010-02-13","2010-02-13","常规主线","现实主线","诺诺深水让潜服救明非",["长江三峡","青铜城"]],["1-0010-03","1/04/01","2010-02-13","2010-02-13","常规主线","现实主线","恺撒蒙眼诱诺顿直射风暴鱼雷",["长江三峡","摩尼亚赫号"]],["1-0010-04","1/04/02","2010-02-13","2010-02-13","常规主线","现实主线","诺诺锁舱护明非遭龙尾穿心",[]],["1-0010-05","1/04/02","2010-02-13","2010-02-13","常规主线","尼伯龙根幻境","黑海帆船首签魔鬼契约",[]],["1-0010-06","1/04/02","2010-02-13","2010-02-13","常规主线","现实主线","吼不要死深水救诺诺",[]],["1-0010-07","1/04/02","2010-02-13","2010-02-13","常规主线","现实主线","深水拔贪婪相拥痛刺老唐",["长江三峡"]],["1-0010-08","1/04/02","2010-02-13","2010-02-13","常规主线","现实主线","甲板拥泣声中麻衣冷枪绝杀诺顿",["长江三峡","摩尼亚赫号"]],["1-0010-09","1/04/02","2010-03-14","2010-03-14","常规主线","现实主线","昂热揭老唐真身递乔薇尼密信",["卡塞尔学院","校长办公室"]],["1-0010-10","1/04/02","2010-03-14","2010-03-14","常规主线","现实主线","归寝见双雄下厨收巧克力",["卡塞尔学院"]],["1-0010-11","1/04/02","2010-03-14","2010-03-14","常规主线","现实主线","收扣命手机听诺诺走廊道谢",[]],["1-0010-12","1/04/02","2010-04-23","2010-04-23","常规主线","现实主线","实验误烧零发祈白芭蕾裙防爆",["卡塞尔学院"]],["0-0001-04","1/04/02","2010-05-20","2010-05-20","常规主线","现实主线","零踢钢瓶暗助路明非过关",["卡塞尔学院"]],["0-0005-09","2/01/01","2010-07-12","2010-07-12","常规主线","现实主线","世界杯雨夜楚子航默背亡父日记",["地球","南方小城"]],["2-0001-01","2/01/01","2010-07-17","2010-07-17","常规主线","现实主线","生日挂科接聚餐邀约",["卡塞尔学院","中国","南方小城","叔叔家"]],["2-0001-02","2/01/01","2010-07-17","2010-07-17","常规主线","现实主线","曼施坦因独撑中控室连环危机",["地球","美国","伊利诺伊州","卡塞尔学院","图书馆","中央控制室","冰窖"]],["2-0001-03","2/01/01","2010-07-17","2010-07-17","常规主线","现实主线","南站惨案惊动校董钦点路明非",["卡塞尔学院","中央控制室"]],["2-0001-04","2/01/01","2010-07-17","2010-07-17","常规主线","现实主线","楚子航领命携村雨摘美瞳出击",[]],["2-0002-01","2/01/01","2010-07-17","2010-07-17","常规主线","现实主线","路明非携马桶圈赴文学社聚餐",[]],["2-0002-02","2/01/01","2010-07-17","2010-07-17","常规主线","现实主线","女厕听破劈腿撞见陈雯雯",[]],["2-0002-03","2/01/01","2010-07-17","2010-07-17","常规主线","现实主线","怒呛订婚秀刷黑卡遭拒付",[]],["2-0002-04","2/01/01","2010-07-17","2010-07-17","常规主线","现实主线","楚子航现身结账并尊路明非老大",[]],["2-0002-05","2/01/02","2010-07-17","2010-07-17","常规主线","现实主线","楚子航问明真心倒车邀晚宴",[]],["2-0003-01","2/01/02","2010-07-17","2010-07-17","常规主线","现实主线","楚子航悬赏诱恺撒包场",["高架桥","意大利"]],["2-0003-02","2/01/02","2010-07-17","2010-07-17","常规主线","现实主线","南站废墟诺诺远程侧写还原窃案",[]],["2-0003-03","2/01/02","2010-07-17","2010-07-17","常规主线","现实主线","锁定唐威校董越权派强援",["卡塞尔学院","中央控制室"]],["2-0003-04","2/01/02","2010-07-17","2010-07-17","常规主线","现实主线","麦当劳叔叔订件楚子航楼下蹲守",[]],["2-0003-05","2/01/02","2010-07-17","2010-07-17","常规主线","现实主线","校工闹宅路明非被逐",[]],["2-0004-01","2/01/02","2010-07-17","2010-07-17","常规主线","现实主线","大厦临战路明非赴包场晚宴",["中央控制室","意大利"]],["2-0004-02","2/01/02","2010-07-17","2010-07-17","常规主线","现实主线","突袭遇王之侍悬桥震断坠深渊",[]],["2-0004-03","2/01/03","2010-07-17","2010-07-17","常规主线","现实主线","昂热亮贤者石拒交龙骨",["意大利"]],["2-0004-04","2/01/03","2010-07-17","2010-07-17","常规主线","现实主线","恺撒拒尼伯龙根计划",[]],["2-0004-05","2/01/03","2010-07-17","2010-07-17","常规主线","现实主线","恺撒摔杯拒婚约要挟",[]],["2-0004-06","2/01/03","2010-07-17","2010-07-17","常规主线","现实主线","楚子航暴血斩幻影",["中央控制室"]],["2-0004-07","2/01/03","2010-07-17","2010-07-17","常规主线","现实主线","顶楼夺密见父子照饶命",["中央控制室"]],["2-0005-01","2/01/03","2010-07-17","2010-07-17","常规主线","现实主线","楚子航独拔碎玻璃咽下焦饺子",[]],["2-0005-02","2/01/04","2010-07-17","2010-07-17","常规主线","现实主线","表白间路鸣泽时停论权与力",[]],["2-0005-03","2/01/04","2010-07-17","2010-07-17","常规主线","现实主线","改口喜欢过你雨夜别初恋",[]],["2-0005-04","2/01/04","2010-07-17","2010-07-17","常规主线","现实主线","雨洗龙血高速夜车交心",[]],["2-0005-05","2/01/04","2010-07-17","2010-07-17","常规主线","现实主线","温泉夜话诺诺剖白择偶真心",["中国"]],["2-0005-06","2/01/04","2010-07-17","2010-07-17","常规主线","现实主线","恺撒越洋求婚入海搏浪",["意大利"]],["2-0005-07","2/01/04","2010-07-17","2010-07-17","常规主线","现实主线","诺诺溺梦惊呼李嘉图",[]],["2-0006-01","2/02/01","2010-07-18","2010-07-18","常规主线","现实主线","楚子航车站接住坠梁夏弥",["美国","芝加哥","芝加哥联合车站"]],["2-0006-02","2/02/01","2010-07-18","2010-07-18","常规主线","现实主线","夏弥偷接可乐戏言防师兄",["芝加哥","芝加哥联合车站"]],["2-0006-03","2/02/01","2010-07-18","2010-07-18","常规主线","现实主线","酒店同住揭开夏弥预科档案",["芝加哥"]],["2-0006-04","2/02/01","2010-07-18","2010-07-18","常规主线","现实主线","月夜默数夏弥睫毛",[]],["2-0006-05","2/02/01","2010-07-18","2010-07-18","常规主线","现实主线","施耐德私拆铝箱揭脑叶切除史",["卡塞尔学院","图书馆","中央控制室"]],["2-0006-06","2/02/01","2010-07-18","2010-07-18","常规主线","现实主线","三教授刚焚胶片帕西便登门",["卡塞尔学院","中央控制室"]],["2-0006-07","2/02/02","2010-07-19","2010-07-19","常规主线","现实主线","路鸣泽送餐赠加钱咒",["芝加哥"]],["2-0006-08","2/02/02","2010-07-19","2010-07-19","常规主线","现实主线","昂热无照狂飙赴拍卖",["芝加哥"]],["2-0006-09","2/02/02","2010-07-19","2010-07-19","常规主线","现实主线","扮暴发户做托被昂热踹下车",["芝加哥"]],["2-0006-10","2/02/02","2010-07-19","2010-07-19","常规主线","现实主线","黑眸独坐百双黄金瞳盛宴",["芝加哥"]],["2-0006-11","2/02/02","2010-07-19","2010-07-19","常规主线","现实主线","争七宗罪狂跳两千万",["芝加哥"]],["2-0006-12","2/02/02","2010-07-19","2010-07-19","常规主线","现实主线","作弊码刷出一亿梭哈夺七宗罪",[]],["2-0006-13","2/02/02","2010-07-19","2010-07-19","常规主线","现实主线","挥金后怕之际获蒙纱女初吻",["日本"]],["2-0006-14","2/02/02","2010-07-19","2010-07-19","常规主线","现实主线","麻衣卸装报捷聊老板抛股",["芝加哥"]],["2-0007-01","2/02/03","2010-07-19","2010-07-19","常规主线","现实主线","昂热酒局时零剃须",["芝加哥"]],["2-0007-02","2/02/03","2010-07-19","2010-07-19","常规主线","现实主线","汉高会肯德基密探揭全球汇款",["芝加哥"]],["2-0007-04","2/02/03","2010-07-19","2010-07-19","常规主线","现实主线","昂热述双亲赌命护子事",["芝加哥"]],["2-0007-05","2/02/03","2010-07-19","2010-07-19","常规主线","现实主线","昂热剖康河孤魂极速逼出心火",[]],["2-0007-06","2/02/03","2010-07-19","2010-07-19","常规主线","现实主线","摩天轮夏弥诉双生兄往事",["芝加哥"]],["2-0007-07","2/02/03","2010-07-19","2010-07-19","常规主线","现实主线","中庭之蛇路鸣泽时停预警",[]],["2-0007-08","2/02/03","2010-07-19","2010-07-19","常规主线","现实主线","喋血时零中楚子航剥线排险",[]],["2-0007-09","2/02/03","2010-07-19","2010-07-19","常规主线","现实主线","楚子航爆血熔钢坠空引夏弥扑火",[]],["2-0008-01","2/02/04","2010-07-28","2010-07-28","常规主线","现实主线","终身教授会诊锁定大地君主",["卡塞尔学院","校长办公室"]],["2-0008-02","2/02/04","2010-07-28","2010-07-28","常规主线","现实主线","探冰窖揭玛雅末日",["校长办公室"]],["2-0008-04","2/02/04","2010-07-28","2010-07-28","常规主线","现实主线","昂热深藏龙骨十字",["冰窖"]],["2-0008-05","2/02/04","2010-07-29","2010-07-29","常规主线","现实主线","夏弥彻夜守榻迎师兄苏醒",["卡塞尔学院"]],["2-0008-06","2/02/04","2010-07-29","2010-07-29","常规主线","现实主线","借楚子航血统谋撤昂热",["意大利","罗马"]],["2-0008-07","2/02/04","2010-07-29","2010-07-29","常规主线","现实主线","昂热削梨诫爆血暗催眠套秘辛",[]],["2-0008-08","2/02/04","2010-07-29","2010-07-29","常规主线","现实主线","昂热夜会守夜人揭秘尼伯龙根",["钟楼"]],["2-0009-01","2/02/04","2010-08-05","2010-08-08","常规主线","现实主线","二锅头灌调查团",["CC1000次列车"]],["2-0009-02","2/02/04","2010-08-09","2010-08-09","常规主线","现实主线","钟楼遣G级芬格尔销黑料",["钟楼"]],["2-0009-04","2/03/01","2010-08-09","2010-08-09","常规主线","现实主线","新闻部接管中控室定计栽赃",["中央控制室"]],["2-0009-05","2/03/01","2010-08-09","2010-08-09","常规主线","现实主线","帕西刷白卡受阻夜潜病房采血",[]],["2-0009-06","2/03/01","2010-08-10","2010-08-10","常规主线","现实主线","昂热早施换血计破除死局",["中央控制室","钟楼"]],["2-0009-07","2/03/01","2010-08-10","2010-08-10","常规主线","现实主线","路明非惊睹婚书瘫坐洗手间",[]],["2-0010-01","2/03/01","2010-08-10","2010-08-10","常规主线","现实主线","楚子航病房问情品尝夏弥甜羹",[]],["2-0010-02","2/03/01","2010-08-12","2010-08-12","常规主线","现实主线","芬格尔戏言点破单恋梦",["卡塞尔学院"]],["2-0010-03","2/03/01","2010-08-12","2010-08-12","常规主线","现实主线","楚子航夜喻冬鱼惊闻夏弥同校",[]],["2-0010-04","2/03/01","2010-08-12","2010-08-12","常规主线","现实主线","芬格尔求阻婚书急赴冰窖",["卡塞尔学院","图书馆"]],["2-0010-05","2/03/01","2010-08-12","2010-08-12","常规主线","现实主线","黑衣女毁阵恸抱龙骨",["冰窖"]],["2-0010-06","2/03/01","2010-08-12","2010-08-12","常规主线","现实主线","老板捏停巨镰赐麻衣神代双剑",[]],["2-0010-07","2/03/01","2010-08-12","2010-08-12","常规主线","现实主线","双剑轰塌地井逼两敌同梯逃",["英灵殿"]],["2-0010-08","2/03/02","2010-08-12","2010-08-12","常规主线","尼伯龙根幻境","赵孟华尾随专员误入地铁迷宫",["北京","北京地铁"]],["2-0011-01","2/03/02","2010-08-13","2010-08-13","常规主线","现实主线","昂热巡毁井惊见龙骨留签",[]],["2-0011-02","2/03/02","2010-08-13","2010-08-13","常规主线","尼伯龙根幻境","赵孟华困鬼车盲拨旧爱",[]],["2-0011-03","2/03/02","2010-08-13","2010-08-13","常规主线","现实主线","超英假新闻当庭破证",["英灵殿"]],["2-0011-04","2/03/02","2010-08-13","2010-08-13","常规主线","现实主线","红衣诺诺激路明非当庭顶罪",["英灵殿"]],["2-0011-05","2/03/02","2010-08-13","2010-08-13","常规主线","现实主线","北京亿万悬赏强断黑血听证会",["英灵殿","中央控制室"]],["2-0011-06","2/03/02","2010-08-13","2010-08-13","常规主线","现实主线","深夜茶会组队启七宗罪",["校长办公室"]],["2-0011-07","2/03/02","2010-08-13","2010-08-13","常规主线","现实主线","血醒七宗罪试刀",["校长办公室"]],["2-0011-08","2/03/02","2010-08-13","2010-08-13","常规主线","现实主线","昂热揭活路亲借折刀",["校长办公室"]],["2-0011-09","2/03/03","2010-08-13","2010-08-13","常规主线","现实主线","恺撒安珀馆受领火元素弩箭",["安珀馆"]],["2-0011-10","2/03/03","2010-08-13","2010-08-13","常规主线","现实主线","苏茜交爆血秘卷兑现听证交易",["安珀馆"]],["2-0011-11","2/03/03","2010-08-14","2010-08-14","常规主线","现实主线","弗罗斯特锁龙脉拿恺撒作饵",["中国","北京","意大利","罗马"]],["2-0011-12","2/03/03","2010-08-14","2010-08-14","常规主线","现实主线","各路夜航赴京惊动北极黑影群",["芝加哥","北极圈"]],["2-0012-01","2/03/03","2010-08-15","2010-08-15","常规主线","现实主线","抵京首日老板严令公开屠龙",["北京"]],["2-0012-02","2/03/03","2010-08-15","2010-08-15","常规主线","现实主线","买通暴雪铡钞雇老罗",["美国","北京"]],["2-0012-03","2/03/03","2010-08-16","2010-08-16","常规主线","现实主线","窝网吧虐菜的路明非被预言成魔",["北京"]],["2-0012-04","2/03/03","2010-08-16","2010-08-16","常规主线","现实主线","夏弥探震源邀楚子航包饺子",["北京"]],["2-0012-06","2/03/04","2010-08-19","2010-08-19","常规主线","现实主线","凤隆堂茶叙王恭厂秘辛购孤本",["北京"]],["2-0012-07","2/03/04","2010-08-19","2010-08-19","常规主线","现实主线","换喜服揭穿林凤隆真身",[]],["2-0012-08","2/03/04","2010-08-19","2010-08-19","常规主线","现实主线","载喜服满城寻诺诺",["北京"]],["2-0012-09","2/03/04","2010-08-19","2010-08-19","常规主线","现实主线","恺撒昆明湖救美水中订婚",["北京"]],["2-0013-01","2/03/04","2010-08-21","2010-08-21","常规主线","现实主线","楚子航凌晨验血破译金卡秘帖",["地球","北京"]],["2-0013-02","2/03/04","2010-08-21","2010-08-21","常规主线","现实主线","网吧美人计翻车",["北京"]],["2-0013-03","2/03/04","2010-08-21","2010-08-21","常规主线","现实主线","允雯雯寻旧爱后再被求婚片诛心",[]],["2-0013-04","2/03/04","2010-08-21","2010-08-21","常规主线","现实主线","雨街拒魔鬼入巷救人遭群殴",["北京"]],["2-0013-05","2/03/04","2010-08-21","2010-08-21","常规主线","现实主线","初试融合秒混混逃入青雾隧道",["北京","北京地铁"]],["2-0014-01","2/04/01","2010-08-22","2010-08-22","常规主线","现实主线","暗补方程诱楚子航夜遇鬼车",["北京"]],["2-0014-02","2/04/01","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","幽灵车撞碎镰鼬救路明非",[]],["2-0014-03","2/04/01","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","火龙卷合击焚尽死侍",[]],["2-0014-04","2/04/01","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","车厢重逢赵孟华同坐瓶盖赌桌",[]],["2-0014-05","2/04/01","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","受托筹码翻同花顺破荷官",[]],["2-0014-06","2/04/01","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","检修车驰抵第零站遭迈巴赫撞飞",[]],["2-0015-01","2/04/01","2010-08-22","2010-08-22","常规主线","现实主线","恺撒订凤冠持罗盘探出地变",["北京"]],["2-0015-02","2/04/01","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","陪石化巨龙吃薯片看赌圣",[]],["2-0015-03","2/04/02","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","爆血双剑贯碎龙脑",[]],["2-0015-04","2/04/02","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","夏弥黑爪穿胸自揭龙王真身",[]],["2-0015-05","2/04/02","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","拒白玫瑰交易看师兄死斗",[]],["2-0015-07","2/04/02","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","夏弥校歌唤旧忆",[]],["2-0015-08","2/04/02","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","生死相拥折刀诛夏弥",[]],["2-0015-09","2/04/02","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","芬里厄吞妹腾空跳起湿婆业舞",[]],["2-0016-01","2/04/03","2010-08-22","2010-08-22","常规主线","现实主线","恺撒炸镰鼬皇寻诺诺",[]],["2-0016-02","2/04/03","2010-08-22","2010-08-22","常规主线","现实主线","闻诺诺搏杀恺撒首开爆血破亭",["芝加哥"]],["2-0016-03","2/04/03","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","楚子航启动地铁跳车赴死",[]],["2-0016-04","2/04/03","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","闻迟到生日歌逆行救兄贯腹签契",[]],["2-0016-05","2/04/03","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","三喝撤销七剑弑龙王",[]],["2-0016-06","2/04/03","2010-08-22","2010-08-22","常规主线","现实主线","魔兽全服首杀掩盖京城屠龙血战",["地球"]],["2-0016-07","2/04/03","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","芬里厄吐出夏弥唤姐化骨",[]],["2-0016-08","2/04/03","2010-08-22","2010-08-22","常规主线","尼伯龙根幻境","路明非哭扛师兄登金卡专列",[]],["0-0001-05","2/04/04","2010-09-23","2010-09-23","常规主线","现实主线","昂热撕台历讲百年悼亡史",["卡塞尔学院","校长办公室"]],["2-0016-09","2/04/04","2010-09-23","2010-09-23","常规主线","现实主线","昂热抚照确信故友尚在",["卡塞尔学院","校长办公室"]],["2-0016-10","2/04/04","2010-12-24","2010-12-24","常规主线","现实主线","平安夜遥祝旧爱叹生命余半",["北京"]],["2-0016-11","2/04/04","2010-12-24","2010-12-24","常规主线","现实主线","斜阳独眠夏弥空屋",["北京"]],["2-0016-12","2/04/04","2010-12-25","2010-12-25","常规主线","现实主线","京城罗马两场夜谈揭开宿命暗棋",["北京","意大利","罗马"]],["3-0003-02","3/01/01","2011-03-07","2011-03-07","常规主线","历史往事","樱井明受赠基因药弑师越狱",[]],["3-0001-01","3/01/01","2011-03-21","2011-03-21","常规主线","现实主线","恺撒包场定制环球世纪婚礼",["地球","纽约"]],["3-0001-02","3/01/01","2011-03-21","2011-03-21","常规主线","现实主线","硫磺井爆夜恺撒悬赏明治神宫",["卡塞尔学院","英灵殿"]],["3-0001-04","3/01/01","2011-03-21","2011-03-21","常规主线","现实主线","楚子航与路明非午夜餐厅剖白",["卡塞尔学院"]],["3-0001-05","3/01/01","2011-03-21","2011-03-21","常规主线","现实主线","路鸣泽现身餐厅怂恿杀恺撒",["卡塞尔学院"]],["3-0001-06","3/01/01","2011-03-21","2011-03-21","常规主线","现实主线","日本海沟惊现古龙胚胎心跳",["卡塞尔学院","装备部实验室"]],["3-0001-07","3/01/01","2011-03-21","2011-03-21","常规主线","现实主线","昂热敲定深潜爆破赴日方案",["卡塞尔学院","装备部实验室"]],["3-0003-01","3/01/01","2011-03-21","2011-03-21","常规主线","现实主线","源稚生海港浇人桩审小山隆造",["东京"]],["3-0002-01","3/01/02","2011-03-22","2011-03-22","常规主线","现实主线","冰海入梦预告休假",[]],["3-0002-02","3/01/02","2011-03-22","2011-03-22","常规主线","现实主线","拒卖诺诺后魔鬼钓黑龙掀潮",[]],["3-0002-03","3/01/02","2011-03-22","2011-03-22","常规主线","现实主线","接赴日急令翻见诺诺孤独影集",["卡塞尔学院"]],["3-0003-03","3/01/02","2011-03-22","2011-03-22","常规主线","现实主线","樱伪装自闭少女列车稳住凶徒",["北海道"]],["3-0003-04","3/01/02","2011-03-22","2011-03-22","常规主线","现实主线","樱井明注射末支药剂放走少女",[]],["3-0003-05","3/01/02","2011-03-22","2011-03-22","常规主线","现实主线","源稚生峡山大桥激战樱井明",[]],["3-0003-06","3/01/02","2011-03-22","2011-03-22","常规主线","现实主线","源稚生焚车灭迹急返东京",["北海道"]],["3-0003-07","3/01/02","2011-03-22","2011-03-22","常规主线","现实主线","橘政宗锻刀定策掩埋神葬所",["东京"]],["3-0003-08","3/01/02","2011-03-22","2011-03-22","常规主线","现实主线","弗罗斯特惊闻恺撒赴日孤立无援",["意大利","罗马"]],["3-0004-01","3/01/03","2011-03-23","2011-03-23","常规主线","现实主线","专机赴日揭晓列宁号SS级任务",["东京","东京湾","太平洋"]],["3-0004-02","3/01/03","2011-03-23","2011-03-23","常规主线","现实主线","废机场立威反被和服组破势",[]],["3-0004-03","3/01/03","2011-03-23","2011-03-23","常规主线","现实主线","旧祸招来重警逼专机射导弹突围",[]],["3-0004-04","3/01/03","2011-03-23","2011-03-23","常规主线","现实主线","矢吹樱车顶飞刃破警围",["东京"]],["3-0004-05","3/01/03","2011-03-23","2011-03-23","常规主线","现实主线","约逛牛郎店途中三人遭通缉",["东京"]],["3-0005-01","3/01/03","2011-03-23","2011-03-23","常规主线","现实主线","三人入住半岛酒店查蛇岐八家",["东京"]],["3-0005-02","3/01/04","2011-03-23","2011-03-23","常规主线","现实主线","源稚生神社独饮惊觉幕后设局",["东京"]],["3-0005-03","3/01/04","2011-03-23","2011-03-23","常规主线","现实主线","源稚生神社代打街霸五秒救场",[]],["3-0005-04","3/01/04","2011-03-23","2011-03-23","常规主线","现实主线","橘政宗立屏风表决讨伐猛鬼众",[]],["3-0005-05","3/01/04","2011-03-23","2011-03-23","常规主线","现实主线","极乐馆樱井小暮替赌客血腥复仇",["大阪"]],["3-0005-06","3/01/04","2011-03-23","2011-03-23","常规主线","现实主线","风间琉璃舞罢令灭口",["大阪"]],["3-0005-07","3/01/04","2011-03-23","2011-03-23","常规主线","现实主线","风间琉璃看中路明非乘机赴东京",["大阪"]],["3-0006-01","3/01/05","2011-03-24","2011-03-24","常规主线","现实主线","雨后赴分部途论日本神裔谜团",["东京"]],["3-0006-02","3/01/05","2011-03-24","2011-03-24","常规主线","现实主线","参观源氏重工黑道帝国三中枢",["高架桥","东京","新宿区","源氏重工"]],["3-0006-03","3/01/05","2011-03-24","2011-03-24","常规主线","现实主线","醒神寺点破俄裔饮滚茶破招",["源氏重工"]],["3-0006-04","3/01/05","2011-03-24","2011-03-24","常规主线","现实主线","源稚生部署塔斯卡罗拉龙渊计划",["源氏重工"]],["3-0006-05","3/01/05","2011-03-24","2011-03-24","常规主线","现实主线","铁穹神殿验看膏药旗深潜器",["源氏重工"]],["3-0007-01","3/01/05","2011-03-24","2011-03-24","常规主线","现实主线","秋叶原扫货归来夜宴托查村雨",["东京","源氏重工"]],["3-0007-03","3/01/05","2011-03-24","2011-03-24","常规主线","现实主线","闻象龟自白恺撒劝其私奔",["东京","源氏重工"]],["3-0007-04","3/01/06","2011-03-24","2011-03-24","常规主线","现实主线","源稚生引曹操语论黑道影中社会",["东京","源氏重工"]],["3-0007-05","3/01/06","2011-03-24","2011-03-24","常规主线","现实主线","飞车闯新宿玩具店围小混混",["新宿区","歌舞伎町"]],["3-0007-06","3/01/06","2011-03-24","2011-03-24","常规主线","现实主线","矢吹樱掷刀逼切指",["新宿区","歌舞伎町"]],["3-0007-07","3/01/06","2011-03-24","2011-03-24","常规主线","现实主线","野田寿欲切指被拆穿球棒暗恋",["新宿区","歌舞伎町"]],["3-0007-09","3/01/06","2011-03-24","2011-03-24","常规主线","现实主线","名刀镇街护双雄店中言和",["新宿区","歌舞伎町"]],["3-0007-10","3/01/06","2011-03-24","2011-03-24","常规主线","现实主线","蜘蛛切镇百众令恺撒折服认友",["新宿区","歌舞伎町"]],["3-0008-01","3/01/07","2011-03-25","2011-03-25","常规主线","现实主线","摩尼丸烹蟹泊须弥座",["日本","须弥座"]],["3-0008-02","3/01/07","2011-03-25","2011-03-25","常规主线","现实主线","须弥座千人布防静候下潜令",["须弥座"]],["3-0008-03","3/01/07","2011-03-25","2011-03-25","常规主线","现实主线","曼施坦因黑卡逼宫惊见干尸半脸",["卡塞尔学院","中央控制室"]],["3-0008-05","3/01/07","2011-03-25","2011-03-25","常规主线","现实主线","密档揭穿校董双标",["中央控制室","格陵兰"]],["3-0008-06","3/01/07","2011-03-25","2011-03-25","常规主线","现实主线","施耐德餐刀刺心证噬罪",["卡塞尔学院","中央控制室","日本"]],["3-0008-08","3/01/07","2011-03-25","2011-03-25","常规主线","现实主线","父子话唤醒雨夜招徒旧忆",["中央控制室"]],["3-0008-09","3/01/07","2011-03-25","2011-03-25","常规主线","现实主线","曼施坦因闻太子秘闻交黑卡放行",["卡塞尔学院","中央控制室"]],["3-0009-01","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","施耐德密令见门即返航",["须弥座","迪里雅斯特号"]],["3-0009-02","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","橘政宗随深潜入海暗遣绘梨衣",["须弥座"]],["3-0009-03","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","酒德麻衣潜舱拆弹",["迪里雅斯特号"]],["3-0009-04","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","深潜器失压坠七千九百米",["卡塞尔学院","中央控制室","迪里雅斯特号"]],["3-0009-05","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","极渊霞光下乌贼拔鳃毙巨鲨",["日本"]],["3-0009-06","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","鬼齿龙蝰噬鲨引源稚生叩问暴力",["须弥座"]],["3-0010-01","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","极渊现黑铁龙城",[]],["3-0010-02","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","巨型鸟居前断联恺撒命查伪文",["卡塞尔学院","中央控制室"]],["3-0010-03","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","穿高天原鸟居惊醒千点心跳",[]],["3-0010-04","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","列宁号化古龙胎盘血祭高天原",["卡塞尔学院","中央控制室","高天原夜总会","高天原海底古城","列宁号残骸","陆上高天原幻象"]],["3-0010-05","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","源稚生誓师问樱背叛之道",["须弥座"]],["3-0010-06","3/01/08","2011-03-25","2011-03-25","常规主线","现实主线","启核爆深海口述遗书",["须弥座","迪里雅斯特号"]],["3-0011-01","3/01/09","2011-03-25","2011-03-25","常规主线","现实主线","核舱熄火逼恺撒孤身出舱点火",["高天原夜总会","高天原海底古城","列宁号残骸","陆上高天原幻象","迪里雅斯特号"]],["3-0011-02","3/01/09","2011-03-25","2011-03-25","常规主线","现实主线","楚子航出舱营救陷幻境恺撒",["高天原夜总会","高天原海底古城","陆上高天原幻象","迪里雅斯特号"]],["3-0011-03","3/01/09","2011-03-25","2011-03-25","常规主线","现实主线","弹网失守海底龙蝰围逼双雄",["高天原夜总会","须弥座","高天原海底古城","陆上高天原幻象"]],["3-0011-04","3/01/09","2011-03-25","2011-03-25","常规主线","现实主线","路鸣泽命麻衣清场论三死逼契",["迪里雅斯特号"]],["3-0011-05","3/01/09","2011-03-25","2011-03-25","常规主线","现实主线","幻境护恺撒免交易获密码",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0011-06","3/01/09","2011-03-25","2011-03-25","常规主线","现实主线","核爆重启后楚子航燃君焰推艇",["高天原夜总会","高天原海底古城","陆上高天原幻象","迪里雅斯特号"]],["3-0011-07","3/01/09","2011-03-25","2011-03-25","常规主线","现实主线","源稚生被迫弃绞盘由绘梨衣封海",["须弥座"]],["3-0011-08","3/01/09","2011-03-25","2011-03-25","常规主线","现实主线","绘梨衣冰枪诛龙赠黄鸭",[]],["3-0012-02","3/01/09","2011-03-25","2011-03-25","常规主线","现实主线","木村浩夜迎真主",[]],["3-0012-03","3/01/09","2011-03-25","2011-03-25","常规主线","现实主线","苏恩曦观潮遥控美舰剿尸守",[]],["3-0012-04","3/01/09","2011-03-25","2011-03-25","常规主线","现实主线","调战斧焚海剿魔获老管家救驾",["美国","富士山"]],["3-0012-05","3/02/01","2011-03-26","2011-03-26","常规主线","现实主线","昂热筹黑卡破网突逢庞贝跳伞",["卡塞尔学院"]],["3-0012-06","3/02/01","2011-03-26","2011-03-26","常规主线","现实主线","昂热亮盟约剖八家叛局",["卡塞尔学院","校长办公室"]],["3-0012-07","3/02/01","2011-03-26","2011-03-26","常规主线","现实主线","庞贝演神灾揭日本沉没危机",["卡塞尔学院","校长办公室","日本"]],["3-0012-08","3/02/01","2011-03-26","2011-03-26","常规主线","现实主线","昂热佩折刀赴日",["卡塞尔学院"]],["3-0013-01","3/02/01","2011-03-26","2011-03-26","常规主线","现实主线","麻衣鳞化濒危闯温泉求援",["富士山"]],["3-0013-02","3/02/01","2011-03-26","2011-03-26","常规主线","现实主线","苏恩曦输血救友获老板赠和服",[]],["3-0013-03","3/02/01","2011-03-26","2011-03-26","常规主线","现实主线","老板戏披诺顿骨封存古龙核",["日本"]],["3-0013-04","3/02/01","2011-03-26","2011-03-26","常规主线","现实主线","老板忧狂徒觉醒撑伞雨径吻双猫",[]],["3-0014-01","3/02/02","2011-03-26","2011-03-26","常规主线","现实主线","恺撒落魄抵千鹤町误入曼波网吧",["东京","京都"]],["3-0014-02","3/02/02","2011-03-26","2011-03-26","常规主线","现实主线","Eva查出安全港变色情店",["卡塞尔学院","中央控制室"]],["3-0014-03","3/02/02","2011-03-26","2011-03-26","常规主线","现实主线","恺撒藏曼波逢麻生真遭敌锁定",["新宿区","源氏重工"]],["3-0014-04","3/02/02","2011-03-26","2011-03-26","常规主线","现实主线","真赞恺撒善良触动亡母童年追忆",[]],["3-0014-06","3/02/02","2011-03-26","2011-03-26","常规主线","现实主线","误连假诺玛获Eva断电指路",[]],["3-0014-07","3/02/02","2011-03-26","2011-03-26","常规主线","现实主线","恺撒扛旗袍路明非闯圆厅",[]],["3-0014-08","3/02/02","2011-03-26","2011-03-26","常规主线","现实主线","摸黑拼刀认出楚子航退群敌",[]],["3-0014-09","3/02/03","2011-03-26","2011-03-26","常规主线","现实主线","躲铁柜避铲车炸管潜逃",[]],["3-0014-10","3/02/03","2011-03-26","2011-03-26","常规主线","现实主线","夺跑车脱围后为救麻生真折返",[]],["3-0014-11","3/02/03","2011-03-26","2011-03-26","常规主线","现实主线","暴血跃救失手痛失麻生真",[]],["3-0014-12","3/02/03","2011-03-26","2011-03-26","常规主线","现实主线","人造月光下恺撒驾铲车破墙接箱",["卡塞尔学院","中央控制室"]],["3-0014-13","3/02/03","2011-03-26","2011-03-26","常规主线","现实主线","剿赤备路明非飞扑挡枪",[]],["3-0014-14","3/02/03","2011-03-26","2011-03-26","常规主线","现实主线","源稚生勘案誓诛内鬼",[]],["3-0016-09","3/02/03","2011-03-26","2011-03-26","常规主线","历史往事","苏恩曦百亿买店布车网捞三人",["东京","新宿区","高天原夜总会","法国","高天原海底古城","陆上高天原幻象"]],["3-0015-01","3/02/04","2011-03-27","2011-03-27","常规主线","现实主线","绘梨衣胜兄隔门递字条",["源氏重工"]],["3-0015-02","3/02/04","2011-03-27","2011-03-27","常规主线","现实主线","蛇岐八家签令全面讨猛鬼众",["源氏重工"]],["3-0015-03","3/02/04","2011-03-27","2011-03-27","常规主线","现实主线","源稚生诉斩弟痛坠橘政宗慈父网",["东京","源氏重工"]],["3-0015-04","3/02/04","2011-03-28","2011-03-28","常规主线","现实主线","昂热抵日夜赴玉藻前",["东京","成田机场"]],["3-0015-05","3/02/04","2011-03-28","2011-03-28","常规主线","现实主线","定攻极乐馆后橘政宗惊觉驰援",["东京","源氏重工"]],["3-0015-06","3/02/04","2011-03-28","2011-03-28","常规主线","现实主线","源稚生阅昂热旧照悟黑道前辈锋芒",["源氏重工"]],["3-0015-09","3/02/04","2011-03-28","2011-03-28","常规主线","现实主线","昂热揭白王血裔激怒犬山贺",[]],["3-0015-10","3/02/04","2011-03-28","2011-03-28","常规主线","现实主线","双球棒横扫玉藻前",[]],["3-0015-11","3/02/04","2011-03-28","2011-03-28","常规主线","现实主线","犬山贺九阶刹那破防划伤昂热",[]],["3-0015-12","3/02/04","2011-03-28","2011-03-28","常规主线","现实主线","昂热剖苦心师徒解怨",[]],["3-0015-13","3/02/04","2011-03-28","2011-03-28","常规主线","现实主线","犬山贺舍身替师挡弹临终指迷津",[]],["3-0016-01","3/02/05","2011-03-29","2011-03-29","常规主线","现实主线","路明非浴醒惊见浓妆恺撒",[]],["3-0016-02","3/02/05","2011-03-29","2011-03-29","常规主线","现实主线","踏入高天原惊见师兄切鱼夺魁",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0016-03","3/02/05","2011-03-29","2011-03-29","常规主线","现实主线","泡澡挑明反攻志奉召面试",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0016-04","3/02/05","2011-03-29","2011-03-29","常规主线","现实主线","昂热火光送灵赶赴置业密谈",[]],["3-0016-05","3/02/05","2011-03-29","2011-03-29","常规主线","现实主线","双雄大海厅论道解术",["高天原夜总会","大海厅","高天原海底古城","陆上高天原幻象"]],["3-0016-06","3/02/05","2011-03-29","2011-03-29","常规主线","现实主线","路明非答无悔之爱获捧转正",["高天原夜总会","大海厅","高天原海底古城","陆上高天原幻象"]],["3-0016-07","3/02/05","2011-03-29","2011-03-29","常规主线","现实主线","麻衣密室听花语掷金刷票",[]],["3-0016-08","3/02/05","2011-03-29","2011-03-29","常规主线","现实主线","座头鲸忆百亿卖店",["高天原夜总会","大海厅","高天原海底古城","陆上高天原幻象"]],["3-0016-10","3/02/05","2011-03-29","2011-03-29","常规主线","现实主线","露台捏黄鸭悔三峡怯懦",["高天原夜总会","源氏重工","高天原海底古城","陆上高天原幻象"]],["3-0017-01","3/02/06","2011-04-01","2011-04-01","常规主线","现实主线","源稚生围焚极乐馆闻歌赴火",["大阪"]],["3-0017-02","3/02/06","2011-04-01","2011-04-01","常规主线","现实主线","小暮拒降饮药化鬼",[]],["3-0017-03","3/02/06","2011-04-01","2011-04-01","常规主线","现实主线","源稚生斩小暮暗疑遭错认",[]],["3-0017-04","3/02/06","2011-04-01","2011-04-01","常规主线","现实主线","风间琉璃夜游登车闻小暮战死",["新宿区","歌舞伎町"]],["3-0017-05","3/02/06","2011-04-01","2011-04-01","常规主线","现实主线","割喉斥王将雨夜饮魔药悲歌",[]],["3-0017-06","3/02/06","2011-04-03","2011-04-03","常规主线","现实主线","路明非救场遭扑突获传召",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0017-07","3/02/06","2011-04-03","2011-04-03","常规主线","现实主线","迷客造假证夜袭敌巢",["新宿区","高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0017-08","3/02/06","2011-04-03","2011-04-03","常规主线","现实主线","钻水轮入铁穹神殿",["新宿区","高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0017-09","3/02/06","2011-04-03","2011-04-03","常规主线","现实主线","趁潜艇卸罐白鲨替死潜入里区",["源氏重工"]],["3-0017-10","3/02/06","2011-04-03","2011-04-03","常规主线","现实主线","混搬档案闻昂热抵京潜高层",["源氏重工"]],["3-0018-01","3/02/07","2011-04-03","2011-04-03","常规主线","现实主线","入染血阴殿破译白王皇血",["源氏重工"]],["3-0018-02","3/02/07","2011-04-03","2011-04-03","常规主线","现实主线","轰塌那落珈放死侍",["源氏重工"]],["3-0018-03","3/02/07","2011-04-03","2011-04-03","常规主线","现实主线","勘化龙壁画割残片轰梯阻敌",[]],["3-0018-04","3/02/07","2011-04-03","2011-04-03","常规主线","现实主线","源稚生震中斩缆冲楼",["源氏重工"]],["3-0018-05","3/02/07","2011-04-03","2011-04-03","常规主线","现实主线","源稚生碎门中伏施无刀取脱困",[]],["3-0018-06","3/02/07","2011-04-03","2011-04-03","常规主线","现实主线","十三连闪撼皇雪茄泄真身",[]],["3-0018-07","3/02/07","2011-04-03","2011-04-03","常规主线","现实主线","签收魔鬼手机救人潜克西层",["源氏重工"]],["3-0018-08","3/02/07","2011-04-03","2011-04-03","常规主线","现实主线","昂热雨夜查黑天神社地契寻故友",["东京"]],["3-0018-09","3/02/07","2011-04-03","2011-04-03","常规主线","现实主线","强震打断四番八相",[]],["3-0018-10","3/02/07","2011-04-03","2011-04-03","常规主线","现实主线","窒息血室开金库初见红发少女",["源氏重工"]],["3-0018-11","3/02/07","2011-04-03","2011-04-03","常规主线","现实主线","火场破龙骨押皇爬电梯井",[]],["3-0019-01","3/02/08","2011-04-03","2011-04-03","常规主线","现实主线","绘梨衣认小黄鸭掷刀慑群魔",["源氏重工"]],["3-0019-02","3/02/08","2011-04-03","2011-04-03","常规主线","现实主线","井口击退死侍割绳结盟",[]],["3-0019-03","3/02/08","2011-04-03","2011-04-03","常规主线","现实主线","开宝库披甲配枪",["欧洲"]],["3-0019-04","3/02/08","2011-04-03","2011-04-03","常规主线","现实主线","六楼审判清场救人乘吊篮登顶",["源氏重工"]],["3-0019-05","3/02/08","2011-04-03","2011-04-03","常规主线","现实主线","割腕诱死侍退厅定闷烧计",[]],["3-0019-06","3/02/08","2011-04-03","2011-04-03","常规主线","现实主线","假特警天台捞走两人",["源氏重工"]],["3-0019-07","3/02/08","2011-04-03","2011-04-03","常规主线","现实主线","水银弹开路源稚生霜降斩首领",[]],["3-0019-08","3/02/09","2011-04-03","2011-04-03","常规主线","现实主线","王权镇群魔火拳焚画厅",[]],["3-0019-09","3/02/09","2011-04-03","2011-04-03","常规主线","现实主线","楚子航披血甲独入火海诱敌",[]],["3-0019-10","3/02/09","2011-04-03","2011-04-03","常规主线","现实主线","恺撒怒捆源稚生飞刀炸魔救友",[]],["3-0019-11","3/02/09","2011-04-03","2011-04-03","常规主线","现实主线","源稚生割脉掷衣救敌",[]],["3-0019-12","3/02/09","2011-04-03","2011-04-03","常规主线","现实主线","源稚生切腹贯刃携母死侍同坠",[]],["3-0019-13","3/02/09","2011-04-03","2011-04-03","常规主线","现实主线","倒吊清唱别宿敌夜查那落珈",["源氏重工"]],["3-0020-01","3/02/10","2011-04-03","2011-04-03","常规主线","现实主线","雨夜拉面摊昂热重逢前影皇上杉越",["东京"]],["3-0020-02","3/02/10","2011-04-03","2011-04-03","常规主线","现实主线","橘政宗着克格勃装请罪谈无名港",["源氏重工"]],["3-0020-04","3/02/10","2011-04-03","2011-04-03","常规主线","现实主线","夜述古卷断白王入京",[]],["3-0020-05","3/02/10","2011-04-03","2011-04-03","常规主线","现实主线","橘政宗编谎嫁祸断五指代剖腹",["源氏重工"]],["3-0020-08","3/02/10","2011-04-03","2011-04-03","常规主线","现实主线","上杉越点破绝嗣",[]],["3-0021-01","3/02/11","2011-04-04","2011-04-04","常规主线","现实主线","肥婆闹店遭拔刀封喉",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0021-02","3/02/11","2011-04-04","2011-04-04","常规主线","现实主线","风间琉璃煮面解围投壁画请柬",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0021-03","3/02/11","2011-04-04","2011-04-04","常规主线","现实主线","挤胶囊房惊见绘梨衣沐浴",["新宿区"]],["3-0021-04","3/02/11","2011-04-04","2011-04-04","常规主线","现实主线","定性最强之鬼倾囊委任看护",["新宿区"]],["3-0021-05","3/02/11","2011-04-04","2011-04-04","常规主线","现实主线","顶十亿全城悬红吃火锅遭暗拍",["东京","新宿区","歌舞伎町","源氏重工","京都"]],["3-0021-06","3/02/11","2011-04-04","2011-04-04","常规主线","现实主线","熊猫保育员组智囊启动真人秀骗局",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0021-07","3/02/11","2011-04-04","2011-04-04","常规主线","现实主线","夜看老剧获点破白王钥匙",[]],["3-0021-08","3/02/11","2011-04-04","2011-04-04","常规主线","现实主线","滑闯浴室约游天空树",["东京"]],["3-0021-09","3/02/11","2011-04-04","2011-04-04","常规主线","现实主线","麻衣领受七日婚礼死限",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0022-01","3/02/12","2011-04-05","2011-04-05","常规主线","现实主线","绘梨衣换新妆渐成诺诺影子",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0022-02","3/02/12","2011-04-05","2011-04-05","常规主线","现实主线","银座首演古事记",[]],["3-0022-04","3/02/12","2011-04-05","2011-04-05","常规主线","现实主线","卸妆认龙王解古画",[]],["3-0022-05","3/02/12","2011-04-05","2011-04-05","常规主线","现实主线","亮黑天鹅港罪证邀双雄杀王将",[]],["3-0022-06","3/02/12","2011-04-05","2011-04-05","常规主线","现实主线","发头条逼结盟留旧照告皇兄",[]],["3-0022-07","3/02/12","2011-04-05","2011-04-05","常规主线","现实主线","恺撒卖车筹游园巨款",[]],["3-0022-08","3/02/12","2011-04-05","2011-04-05","常规主线","现实主线","订法餐包蛇船立誓留守讨血债",["新宿区"]],["3-0023-01","3/03/01","2011-04-05","2011-04-05","常规主线","现实主线","鹿取掘井焚红衣",[]],["3-0023-04","3/03/01","2011-04-05","2011-04-05","常规主线","现实主线","古井立誓再斩亲弟",[]],["3-0023-05","3/03/01","2011-04-05","2011-04-05","常规主线","现实主线","昂热夜访面摊套出深地钻探图",["东京"]],["3-0023-06","3/03/01","2011-04-05","2011-04-05","常规主线","现实主线","钻穿血河樱井雅彦诱鱼自焚",["富士山"]],["3-0023-07","3/03/01","2011-04-06","2011-04-06","常规主线","现实主线","醒神寺赐刀拨款定屠神策",["源氏重工"]],["3-0023-08","3/03/01","2011-04-06","2011-04-06","常规主线","现实主线","剖白殉井底牌邀樱赴蒙塔利维",["源氏重工"]],["3-0024-01","3/03/01","2011-04-08","2011-04-08","常规主线","现实主线","老板发彩信破雨天恋爱僵局",["东京","高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0024-02","3/03/01","2011-04-08","2011-04-08","常规主线","现实主线","婶婶滞留急攀亲",["东京"]],["3-0024-03","3/03/01","2011-04-08","2011-04-08","常规主线","现实主线","八机吊掘进机入红井注水银",["红井"]],["3-0025-01","3/03/02","2011-04-09","2011-04-09","常规主线","现实主线","浅草寺抽上上签怒令魔鬼撤场",["东京"]],["3-0025-02","3/03/02","2011-04-09","2011-04-09","常规主线","现实主线","麻衣携重狙五红弹锁新娘",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0025-03","3/03/02","2011-04-09","2011-04-09","常规主线","现实主线","赴法餐惊遇同姓占座",["东京"]],["3-0025-04","3/03/02","2011-04-09","2011-04-09","常规主线","现实主线","假卡相亲穿帮路明非揽责撑场",["法国"]],["3-0025-05","3/03/02","2011-04-09","2011-04-09","常规主线","现实主线","相亲席绘梨衣召总经理俯首",[]],["3-0025-06","3/03/02","2011-04-09","2011-04-09","常规主线","现实主线","三十亿悬红泄密逼魔鬼认失算",["源氏重工"]],["3-0025-07","3/03/02","2011-04-09","2011-04-09","常规主线","现实主线","天价账单碎家宴携车钥奔逃",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0025-08","3/03/02","2011-04-09","2011-04-09","常规主线","现实主线","叔叔追塞私房钱",[]],["3-0025-09","3/03/03","2011-04-09","2011-04-09","常规主线","现实主线","黑梆摄魂魔鬼来电破杀局",[]],["3-0025-10","3/03/03","2011-04-09","2011-04-09","常规主线","现实主线","伪令飙百亿驾超跑倾弹甩替身",[]],["3-0025-11","3/03/03","2011-04-09","2011-04-09","常规主线","现实主线","窄巷浴血对镜令不要死",[]],["3-0025-12","3/03/03","2011-04-09","2011-04-09","常规主线","现实主线","绘梨衣覆鳞掷车审判屠街相拥",[]],["3-0026-01","3/03/03","2011-04-10","2011-04-10","常规主线","现实主线","梦醒隔浴缸紧拥绘梨衣",["钟楼","东京"]],["3-0026-02","3/03/03","2011-04-10","2011-04-10","常规主线","现实主线","天台夜叹无憾悲剧",["东京"]],["3-0026-03","3/03/04","2011-04-10","2011-04-10","常规主线","现实主线","醒神寺验王将影令一日搜新宿",["源氏重工"]],["3-0026-04","3/03/04","2011-04-10","2011-04-10","常规主线","现实主线","胶囊房验自愈看叔护犊落泪",["新宿区"]],["3-0026-05","3/03/04","2011-04-10","2011-04-10","常规主线","现实主线","授焚烧之血定偷渡策",["东京","新宿区"]],["3-0027-01","3/03/04","2011-04-10","2011-04-10","常规主线","现实主线","租保时捷携少女奔四国",[]],["3-0027-02","3/03/04","2011-04-10","2011-04-10","常规主线","现实主线","恺撒与楚子航高速修车议囚岛",[]],["3-0027-03","3/03/04","2011-04-10","2011-04-10","常规主线","现实主线","梅津寺观落日写世界很温柔",[]],["3-0027-04","3/03/04","2011-04-10","2011-04-10","常规主线","现实主线","海崖许好朋友暮色相拥",[]],["3-0027-05","3/03/04","2011-04-10","2011-04-10","常规主线","现实主线","末班车关门闪身送走绘梨衣",["东京"]],["3-0027-06","3/03/04","2011-04-10","2011-04-10","常规主线","现实主线","月台挥别少女致电源稚生接人",[]],["3-0028-01","3/03/05","2011-04-11","2011-04-11","常规主线","现实主线","午夜缴枪担责获师兄宽恕",["新宿区"]],["3-0028-02","3/03/05","2011-04-11","2011-04-11","常规主线","现实主线","芬格尔投夜店曝暗线",["歌舞伎町","高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0028-03","3/03/05","2011-04-11","2011-04-11","常规主线","现实主线","风间琉璃潜店通报王将已出洞",["高天原夜总会","源氏重工","高天原海底古城","陆上高天原幻象"]],["3-0028-04","3/03/05","2011-04-11","2011-04-11","常规主线","现实主线","放监听录音定东京塔杀盟",["东京","高天原夜总会","东京塔","高天原海底古城","陆上高天原幻象"]],["3-0028-05","3/03/05","2011-04-11","2011-04-11","常规主线","现实主线","守绘梨衣洗血对橘政宗起疑",["源氏重工"]],["3-0028-06","3/03/05","2011-04-11","2011-04-11","常规主线","现实主线","定高塔杀局惊瞥路明非恶鬼瞳",["东京","高天原夜总会","东京塔","高天原海底古城","陆上高天原幻象"]],["3-0029-01","3/03/06","2011-04-11","2011-04-11","常规主线","现实主线","橘政宗断电登东京塔会王将",["东京","东京塔"]],["3-0029-02","3/03/06","2011-04-11","2011-04-11","常规主线","现实主线","高塔议炼神药假意允交易",["东京","东京塔"]],["3-0029-03","3/03/06","2011-04-11","2011-04-11","常规主线","现实主线","源稚生怒闯高塔撞碎潜伏杀局",["东京","东京塔"]],["3-0029-04","3/03/06","2011-04-11","2011-04-11","常规主线","现实主线","橘政宗翻脸覆鳞逆袭",["东京","东京塔"]],["3-0029-05","3/03/06","2011-04-11","2011-04-11","常规主线","现实主线","木梆声召退群鬼",["东京","东京塔"]],["3-0029-06","3/03/06","2011-04-11","2011-04-11","常规主线","现实主线","一刀贯穿王将心黑飞艇俯冲救驾",[]],["3-0029-07","3/03/06","2011-04-11","2011-04-11","常规主线","现实主线","路明非一枪碎舵助风间斩王将",["东京","东京塔","东京湾"]],["3-0030-01","3/03/07","2011-04-12","2011-04-12","常规主线","现实主线","群鬼围高塔扑坠救援机",["东京","东京塔"]],["3-0030-02","3/03/07","2011-04-12","2011-04-12","常规主线","现实主线","矢吹樱割皇血关电梯飞顶诱敌",[]],["3-0030-05","3/03/07","2011-04-12","2011-04-12","常规主线","现实主线","痛悟樱盗血替死",["东京","东京塔"]],["3-0030-06","3/03/07","2011-04-12","2011-04-12","常规主线","现实主线","矢吹樱塔尖深鞠躬携群鬼坠亡",["东京","东京塔"]],["3-0030-07","3/03/07","2011-04-12","2011-04-12","常规主线","现实主线","橘政宗假殉道激出二度王权",["东京","东京塔"]],["3-0030-08","3/03/07","2011-04-12","2011-04-12","常规主线","现实主线","从不死王将车前甩尾抢回源稚女",[]],["3-0031-01","3/03/07","2011-04-12","2011-04-12","常规主线","现实主线","芬格尔生还归队",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0031-04","3/03/07","2011-04-12","2011-04-12","常规主线","现实主线","剖白双魂获恺撒庇护",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0031-07","3/03/07","2011-04-12","2011-04-12","常规主线","现实主线","饮残酒祭别新坟",[]],["3-0031-08","3/03/07","2011-04-12","2011-04-12","常规主线","现实主线","验刀接神切立誓明日诛白王",[]],["3-0032-01","3/04/01","2011-04-13","2011-04-13","常规主线","现实主线","关东怪胎携腥臭车尾夜抵红井",["红井"]],["3-0032-02","3/04/01","2011-04-13","2011-04-13","常规主线","现实主线","龙马遭叛袭断喉敲传电码",["红井"]],["3-0032-03","3/04/01","2011-04-13","2011-04-13","常规主线","现实主线","破截胡计宫本托名刀赴死强掘",["红井"]],["3-0032-04","3/04/01","2011-04-13","2011-04-13","常规主线","现实主线","巨屏泄密逼源稚生分兵赴井",["高天原夜总会","源氏重工","高天原海底古城","陆上高天原幻象"]],["3-0032-05","3/04/01","2011-04-13","2011-04-13","常规主线","现实主线","零水银瀑下一膝碎妖刀",["红井"]],["3-0032-06","3/04/01","2011-04-13","2011-04-13","常规主线","现实主线","零守满死约迎血瀑入池还名刀",["红井"]],["3-0032-07","3/04/01","2011-04-13","2011-04-13","常规主线","现实主线","风魔雨街认丑闻誓奉主",["新宿区","高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0032-08","3/04/01","2011-04-13","2011-04-13","常规主线","现实主线","苏恩曦现身退千军",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0033-01","3/04/02","2011-04-13","2011-04-13","常规主线","现实主线","苏恩曦摊债主牌鲸饮鱼缸烈酒",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0033-02","3/04/02","2011-04-13","2011-04-13","常规主线","现实主线","源稚女揭冰山隐患求见皇兄",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0033-03","3/04/02","2011-04-13","2011-04-13","常规主线","现实主线","共饮定留守零瞒重伤栽倒",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0033-04","3/04/02","2011-04-13","2011-04-13","常规主线","现实主线","零饮烈酒硬扛拔碎刃",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0033-05","3/04/02","2011-04-13","2011-04-13","常规主线","现实主线","银焰焚井源稚生感怀拍板见弟",["红井"]],["3-0034-01","3/04/03","2011-04-13","2011-04-13","常规主线","现实主线","群发请柬召名媛破清场",["高架桥","东京","新宿区","高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0034-02","3/04/03","2011-04-13","2011-04-13","常规主线","现实主线","风魔与苏恩曦包厢碰杯誓葬神",["新宿区"]],["3-0034-03","3/04/03","2011-04-13","2011-04-13","常规主线","现实主线","源稚生乔装观剧闻歌登三楼",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0034-04","3/04/03","2011-04-13","2011-04-13","常规主线","现实主线","源稚女含泪上妆点破暗恋",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0034-05","3/04/03","2011-04-13","2011-04-13","常规主线","现实主线","夏月间待弟突逢大海啸",["新宿区","高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0034-06","3/04/03","2011-04-13","2011-04-13","常规主线","现实主线","富士山喷发宫本泽独守危楼",["东京","京都","富士山"]],["3-0034-07","3/04/03","2011-04-13","2011-04-13","常规主线","现实主线","猛鬼众破防空投群鬼锁死天台",["东京","高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0034-08","3/04/04","2011-04-13","2011-04-13","常规主线","现实主线","水牢吼幸福重燃源稚女求生欲",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0034-09","3/04/04","2011-04-13","2011-04-13","常规主线","现实主线","芬格尔驮零破墙横扫枪手",[]],["3-0034-10","3/04/04","2011-04-13","2011-04-13","常规主线","现实主线","源稚女拔耳塞化恶鬼护路明非",["高架桥","新宿区"]],["3-0034-11","3/04/04","2011-04-13","2011-04-13","常规主线","现实主线","夏月间恶鬼一刀击穿源稚生",[]],["3-0034-12","3/04/04","2011-04-13","2011-04-13","常规主线","现实主线","风魔顶门托孤抱火殉海",["富士山"]],["3-0035-01","3/04/05","2011-04-13","2011-04-13","常规主线","现实主线","昂热吊飞知事车空降气象局",["东京"]],["3-0035-02","3/04/05","2011-04-13","2011-04-13","常规主线","现实主线","装备部控铁穹全城寻人",["东京","京都"]],["3-0035-03","3/04/05","2011-04-13","2011-04-13","常规主线","现实主线","恺撒与楚子航断桥暴血突围",["东京"]],["3-0035-04","3/04/05","2011-04-13","2011-04-13","常规主线","现实主线","庞贝跨洋移交天谴",["东京","京都"]],["3-0035-05","3/04/05","2011-04-13","2011-04-13","常规主线","现实主线","源稚生献红井遭昂热斥心弱",["东京","京都"]],["3-0035-06","3/04/05","2011-04-13","2011-04-13","常规主线","现实主线","源稚生车海赠表飞返宗祠",["高架桥","东京"]],["3-0035-07","3/04/05","2011-04-13","2011-04-13","常规主线","现实主线","源稚生割指传位送绘梨衣赴韩",[]],["3-0035-08","3/04/05","2011-04-13","2011-04-13","常规主线","现实主线","源稚生请命以身钉神",["富士山"]],["3-0035-09","3/04/05","2011-04-13","2011-04-13","常规主线","现实主线","皇血饲红井唤八岐大蛇破茧",["红井"]],["3-0035-10","3/04/05","2011-04-13","2011-04-13","常规主线","现实主线","风间琉璃凌空斩四首",["红井","富士山"]],["3-0035-11","3/04/06","2011-04-13","2011-04-13","常规主线","现实主线","昂热让机送走上杉越亲赴海萤岛",["东京","东京湾"]],["3-0035-12","3/04/06","2011-04-13","2011-04-13","常规主线","现实主线","佛拉梅尔改天谴无差别追神",[]],["3-0035-13","3/04/06","2011-04-13","2011-04-13","常规主线","现实主线","路明非冷库许下首尔海棠之约",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0035-14","3/04/06","2011-04-13","2011-04-13","常规主线","现实主线","还枪认怂查定位惊觉异变",[]],["3-0035-15","3/04/06","2011-04-13","2011-04-13","常规主线","现实主线","剖开大蛇剥出独眼圣骸",["红井"]],["3-0035-16","3/04/06","2011-04-13","2011-04-13","常规主线","现实主线","源稚生扑红井迎旋翼双刀贯弟",["红井"]],["3-0035-17","3/04/06","2011-04-13","2011-04-13","常规主线","现实主线","源稚生饮胎血化鬼捏爆替身",["红井"]],["3-0036-01","3/04/07","2011-04-13","2011-04-13","常规主线","现实主线","上杉越成田惊闻有子",["成田机场"]],["3-0036-02","3/04/07","2011-04-13","2011-04-13","常规主线","现实主线","昂热割腕诱返尸潮",[]],["3-0036-03","3/04/07","2011-04-13","2011-04-13","常规主线","现实主线","知事念女全城直播宣战",["东京","京都"]],["3-0036-04","3/04/07","2011-04-13","2011-04-13","常规主线","现实主线","昂热灯塔赐章独迎龙骸",[]],["3-0036-05","3/04/07","2011-04-13","2011-04-13","常规主线","现实主线","昂热三度暴血斩龙力竭坠海",[]],["3-0036-06","3/04/07","2011-04-13","2011-04-13","常规主线","现实主线","上杉越弃机返岛双刃诛龙救友",["成田机场"]],["3-0036-07","3/04/07","2011-04-13","2011-04-13","常规主线","现实主线","上杉越燃黑日掷昂热脱险",[]],["3-0036-08","3/04/07","2011-04-13","2011-04-13","常规主线","现实主线","上杉越化骨立殉",[]],["3-0037-01","3/04/08","2011-04-13","2011-04-13","常规主线","现实主线","风间琉璃徒手抽毁白王圣骸",["红井"]],["3-0037-02","3/04/08","2011-04-13","2011-04-13","常规主线","现实主线","鹿取噩梦源稚生弃刀甘受穿心",["红井"]],["3-0037-03","3/04/08","2011-04-13","2011-04-13","常规主线","现实主线","源稚女困兄噩梦痛哭破幻",["红井"]],["3-0037-05","3/04/08","2011-04-13","2011-04-13","常规主线","现实主线","王将摘面具惊见圣骸枯骨",["红井"]],["3-0038-01","3/04/08","2011-04-13","2011-04-13","常规主线","现实主线","路明非跃水救人获酒德麻衣渡气",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0038-02","3/04/08","2011-04-13","2011-04-13","常规主线","现实主线","闻店长箴言路明非驾车赴险",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0038-03","3/04/08","2011-04-13","2011-04-13","常规主线","现实主线","绘梨衣睁金瞳震红井",["日本","红井"]],["3-0038-04","3/04/08","2011-04-13","2011-04-13","常规主线","现实主线","路明非暴雨撞车浴血闯红井",[]],["3-0038-05","3/04/08","2011-04-13","2011-04-13","常规主线","现实主线","剧场痛睹赫尔佐格篡神",["高架桥","新宿区"]],["3-0038-06","3/04/08","2011-04-13","2011-04-13","常规主线","现实主线","痛睹红箱遗物献命融合召鬼军",["红井"]],["3-0039-01","3/04/09","2011-04-14","2011-04-14","常规主线","现实主线","新白王云端撕战机",["东京"]],["3-0039-02","3/04/09","2011-04-14","2011-04-14","常规主线","现实主线","零闯基地读脑强驾心神升空",[]],["3-0039-03","3/04/09","2011-04-14","2011-04-14","常规主线","现实主线","零驾心神拉眼镜蛇机动重创白王",["东京"]],["3-0039-04","3/04/09","2011-04-14","2011-04-14","常规主线","现实主线","路鸣泽万米救零云端宣告王葬",["东京"]],["3-0039-05","3/04/09","2011-04-14","2011-04-14","常规主线","现实主线","路鸣泽响指灭言灵冰海折翼",["东京","东京湾"]],["3-0039-06","3/04/09","2011-04-14","2011-04-14","常规主线","现实主线","三万米断翼锁敌引六剑天谴葬王",["日本","东京"]],["3-0039-07","3/04/09","2011-07-14","2011-07-14","常规主线","现实主线","高天原夏夜谢幕",["新宿区","高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0039-08","3/04/09","2011-07-14","2011-07-14","常规主线","现实主线","座头鲸亮绘梨衣一亿花票燃樱雪",["高天原夜总会","高天原海底古城","陆上高天原幻象"]],["3-0039-09","3/04/09","2011-07-14","2011-07-14","常规主线","现实主线","受赠遗刀升空默别小怪兽",["东京"]],["5A-0023-01","4A/01/01","1992-02-25","1992-02-25","分支前史","历史往事","莱茵核爆护孤女昆古尼尔钉魔心",["西伯利亚"]],["5A-0018-06","4A/01/01","1992-06-15","1992-06-15","分支前史","历史往事","布宁卖城求影星聚变辐射灭队长",["023号城"]],["5A-0018-02","4A/01/01","1992-07-15","1995-07-14","分支前史","历史往事","茶城送别曾祖母孤女流浪陷濠江",["澳门"]],["5A-0015-07","4A/01/01","1992-10-15","1992-10-24","分支前史","历史往事","亚纳河纳米网捕脑死四螺旋古龙",["西伯利亚","023号城"]],["5A-0019-02","4A/01/01","1995-09-15","1995-09-15","分支前史","历史往事","破产返城接魔电饲虎设傀替姻缘",["莫斯科"]],["5A-0018-03","4A/01/01","1998-07-15","1998-07-15","分支前史","历史往事","葡京换牌梅花三军刺破楼随魔君",["澳门"]],["4A-0009-03","4A/01/01","1998-10-15","1998-10-15","分支前史","历史往事","英伦球场诺诺执棒护短单骑破阵",["英国"]],["5A-0011-08","4A/01/02","1999-12-20","2000-12-19","分支前史","历史往事","阿巴斯入橡林孤儿院遭焚宅祸",[]],["5A-0015-03","4A/01/02","2001-06-15","2001-06-15","分支前史","历史往事","布宁赴非卖军火酋长宠姬赌命亡",["非洲"]],["5A-0023-10","4A/01/02","2004-10-15","2004-10-15","分支前史","历史往事","五千米赛超健将终点慈母举儿郎",[]],["5A-0004-03","4A/01/02","2006-07-15","2006-07-29","分支前史","历史往事","疯母闯园护女死诺诺断父缘",[]],["5A-0003-07","4A/01/02","2008-11-20","2008-11-20","分支前史","历史往事","伊斯坦布尔轮盘赌命饮烈酒",[]],["4A-0003-01","4A/01/02","2011-02-15","2011-02-21","分支前史","历史往事","诺诺见加图索元老赴海岛修业",["意大利","罗马"]],["4A-0002-04","4A/01/02","2011-08-25","2011-08-25","分支前史","历史往事","恺撒毕业酒会传位路明非",["卡塞尔学院"]],["4A-0001-01","4A/02/01","2011-12-24","2011-12-24","常规主线","现实主线","楚子航登破冰船求见真船长",["格陵兰","俄罗斯"]],["4A-0001-02","4A/02/01","2011-12-24","2011-12-24","常规主线","现实主线","楚子航亿万豪赌五星破船长",[]],["4A-0001-03","4A/02/01","2011-12-24","2011-12-24","常规主线","现实主线","君焰炸枪逼出纳粹寻岛秘辛",[]],["4A-0001-04","4A/02/01","2011-12-24","2011-12-24","常规主线","现实主线","楚子航夜觉幻影遇通讯断绝",[]],["4A-0001-05","4A/02/01","2011-12-25","2011-12-25","常规主线","现实主线","极光映孤岛文森特坠亡冰海",["北极圈"]],["4A-0001-06","4A/02/01","2011-12-25","2011-12-25","常规主线","尼伯龙根幻境","潜冰海入阿瓦隆巨石阵惊蛇",["北极圈"]],["4A-0001-07","4A/02/01","2011-12-25","2011-12-25","常规主线","尼伯龙根幻境","探山壁铁锁群棺惊觉神临岛",["罗马"]],["4A-0001-08","4A/02/01","2011-12-25","2011-12-25","常规主线","尼伯龙根幻境","楚子航断后拔双刀死战奥丁",[]],["4A-0002-01","4A/02/02","2012-02-19","2012-02-19","常规主线","现实主线","狂欢夜舞王现身重创资深教官",[]],["4A-0002-02","4A/02/02","2012-02-19","2012-02-19","常规主线","现实主线","维多利亚诱敌冈萨雷斯舍身",[]],["4A-0002-03","4A/02/02","2012-02-19","2012-02-19","常规主线","现实主线","路明非言灵救人枪凿舞王塌楼",[]],["4A-0002-05","4A/02/02","2012-02-26","2012-02-26","常规主线","现实主线","路明非乘专列返校忆接任主席",["芝加哥","芝加哥联合车站","维达树海","CC1000次列车","卡塞尔学院","学院车站"]],["4A-0002-06","4A/02/02","2012-02-26","2012-02-26","常规主线","现实主线","安珀馆议预算偷看芬格尔网文",["卡塞尔学院","安珀馆"]],["4A-0002-07","4A/02/02","2012-02-26","2012-02-26","常规主线","现实主线","新会长拜山惊觉众人忘楚子航",["安珀馆"]],["4A-0002-08","4A/02/02","2012-02-26","2012-02-26","常规主线","现实主线","路明非彻查档案拒洗脑护记忆",["卡塞尔学院","图书馆","中央控制室"]],["4A-0003-04","4A/02/02","2012-02-27","2012-02-27","常规主线","现实主线","路明非拔枪拒催眠获昂热指点",["卡塞尔学院","校长办公室"]],["4A-0003-05","4A/02/02","2012-02-27","2012-02-28","常规主线","现实主线","冰窖失龙骨昂热重伤古巴埋人",["卡塞尔学院","冰窖","古巴"]],["4A-0003-02","4A/02/03","2012-02-29","2012-02-29","常规主线","现实主线","诺诺困守淑媛岛敷衍新娘课业",[]],["4A-0003-03","4A/02/03","2012-02-29","2012-02-29","常规主线","现实主线","诺诺浴缸擒路明非瞒持枪修女",["罗马"]],["4A-0003-06","4A/02/03","2012-02-29","2012-02-29","常规主线","现实主线","酒窖夜酌路明非诉全校忘师兄",[]],["4A-0003-07","4A/02/03","2012-02-29","2012-02-29","常规主线","现实主线","路明非拒醒幻梦诺诺撞额承诺",[]],["4A-0003-08","4A/02/03","2012-02-29","2012-02-29","常规主线","现实主线","芬格尔酒窖现身报通缉忘师兄",[]],["4A-0003-09","4A/02/03","2012-02-29","2012-02-29","常规主线","现实主线","诺诺析唯一笔触遭芬格尔敲晕",[]],["4A-0004-01","4A/02/04","2012-03-01","2012-03-01","常规主线","现实主线","恺撒米兰祭母识破芬格尔伪信",["意大利"]],["4A-0004-02","4A/02/04","2012-03-01","2012-03-01","常规主线","现实主线","元老会重放昂热遇袭析时间零",["美国","卡塞尔学院","英灵殿","图书馆","冰窖"]],["4A-0004-03","4A/02/04","2012-03-01","2012-03-01","常规主线","现实主线","贝奥武夫疑路明非庞贝设金库局",["卡塞尔学院","英灵殿","罗马"]],["4A-0004-04","4A/02/04","2012-03-01","2012-03-01","常规主线","现实主线","白衣死神闯金库焚死弗罗斯特",["卡塞尔学院","英灵殿","意大利","罗马","伦敦"]],["4A-0004-05","4A/02/04","2012-03-01","2012-03-01","常规主线","现实主线","恺撒接掌家族揭尼伯龙根计划",["地球","卡塞尔学院","英灵殿"]],["4A-0004-06","4A/02/04","2012-03-01","2012-03-01","常规主线","现实主线","元老会表决唤醒冰下怪物追捕",["卡塞尔学院","英灵殿"]],["4A-0004-07","4A/02/04","2012-03-01","2012-03-01","常规主线","现实主线","恺撒遣帕西护诺诺凝视和服生惑",["日本","意大利","罗马"]],["4A-0005-01","4A/02/05","2012-03-02","2012-03-02","常规主线","现实主线","诺诺高速苏醒妥协随行返故城",["上海"]],["4A-0005-02","4A/02/05","2012-03-02","2012-03-02","常规主线","现实主线","诺诺换仕兰校服探万神殿校门",["仕兰中学","罗马"]],["4A-0005-03","4A/02/05","2012-03-02","2012-03-02","常规主线","现实主线","校庆遇旧识惊觉取代楚子航荣光",["仕兰中学"]],["4A-0005-04","4A/02/05","2012-03-02","2012-03-02","常规主线","现实主线","露台雨中演讲套问校方查无师兄",["图书馆","仕兰中学"]],["4A-0005-05","4A/02/05","2012-03-02","2012-03-02","常规主线","现实主线","谢师宴苏晓樯倾情双姝夹击明非",[]],["4A-0005-06","4A/02/05","2012-03-02","2012-03-02","常规主线","现实主线","天台叔叔吐酒谈心劝归乡安居",[]],["4A-0005-07","4A/02/05","2012-03-02","2012-03-02","常规主线","现实主线","天台斗牛赢魔鬼推落弟弟拒美梦",[]],["4A-0006-01","4A/02/05","2012-03-02","2012-03-02","常规主线","现实主线","夜归老宅拥婶婶芬格尔绕网避追",["叔叔家"]],["4A-0006-02","4A/03/01","2012-03-03","2012-03-03","常规主线","现实主线","诺诺驾法拉利夜探楚宅获院址",["高架桥"]],["4A-0006-03","4A/03/01","2012-03-03","2012-03-03","常规主线","现实主线","路明非扮保安潜入远郊医院病房",[]],["4A-0006-04","4A/03/01","2012-03-03","2012-03-03","常规主线","现实主线","苏小妍忘长子自称怀孕碎希望",[]],["4A-0006-05","4A/03/01","2012-03-03","2012-03-03","常规主线","现实主线","暴雨夜诺诺弃伞拥抱承诺寻明非",[]],["4A-0006-06","4A/03/01","2012-03-03","2012-03-03","常规主线","尼伯龙根幻境","诺诺勘破精神病院飙车入迷途",["高架桥"]],["4A-0006-07","4A/03/01","2012-03-03","2012-03-03","常规主线","尼伯龙根幻境","探空车疑师兄早夭奥丁拦路熔弹",["高架桥"]],["4A-0006-08","4A/03/01","2012-03-03","2012-03-03","常规主线","尼伯龙根幻境","炸跑车换刃破黑影东北腔启名车",["高架桥"]],["4A-0006-09","4A/03/01","2012-03-03","2012-03-03","常规主线","尼伯龙根幻境","诺诺重伤昏迷闯入整城尼伯龙根",["高架桥"]],["4A-0006-10","4A/03/01","2012-03-03","2012-03-03","常规主线","尼伯龙根幻境","铁桥爆胎神枪锁命魔鬼叹无可救",[]],["4A-0006-11","4A/03/02","2012-03-03","2012-03-03","常规主线","现实主线","路明非恶梦惊醒查伤口遭枪敲晕",[]],["4A-0007-01","4A/03/02","2012-03-03","2012-03-03","常规主线","现实主线","老宅午醒魔鬼禁言揭鹿姓线索",["叔叔家"]],["4A-0007-02","4A/03/02","2012-07-08","2012-07-08","常规主线","现实主线","夜查旧报识破鹿芒即楚子航",["图书馆"]],["4A-0007-03","4A/03/02","2012-07-08","2012-07-08","常规主线","现实主线","奥丁破镜投矛路鸣泽掷书碎镜",["图书馆"]],["4A-0007-04","4A/03/02","2012-07-08","2012-07-08","常规主线","现实主线","恺撒冰窖馈酒弗拉梅尔揭改过去",["卡塞尔学院","冰窖"]],["4A-0007-05","4A/03/02","2012-07-08","2012-07-08","常规主线","现实主线","三院问诊自证成疯诺诺签字留院",[]],["4A-0007-06","4A/03/02","2012-07-08","2012-07-08","常规主线","现实主线","穿拘束衣识三病友挨镇静剂入梦",[]],["4A-0007-07","4A/03/03","2012-07-08","2012-07-08","奥丁循环_1","读档循环","魔鬼授欺死神之策首次读档折戟",["高架桥"]],["4A-0007-08","4A/03/03","2012-07-08","2012-07-08","奥丁循环_1","现实主线","病房验讯确认真局装疯讨针再睡",[]],["4A-0007-09","4A/03/03","2012-07-08","2012-07-08","奥丁循环_1","读档循环","二次读档开主角视野双神皆问号",["高架桥","日本"]],["4A-0008-01","4A/03/03","2012-07-09","2012-07-09","奥丁循环_1","现实主线","芬格尔佯劝弃明非激诺诺独查案",["叔叔家"]],["4A-0008-02","4A/03/03","2012-07-11","2012-07-11","奥丁循环_1","读档循环","四十六轮皆败水帘洞双猴共鸣",["高架桥"]],["4A-0008-03","4A/03/03","2012-07-11","2012-07-11","奥丁循环_1","读档循环","四十七轮缠魔鬼讨火箭筒轰黑影",["高架桥"]],["4A-0008-04","4A/03/03","2012-07-12","2012-07-12","奥丁循环_1","现实主线","诺诺借邵公子名片探楚天骄旧室",["寰亚集团"]],["4A-0008-05","4A/03/03","2012-07-12","2012-07-12","奥丁循环_1","现实主线","深度侧写忆水底凶影沉楼险溺亡",["寰亚集团"]],["4A-0008-06","4A/03/04","2012-07-13","2012-07-13","奥丁循环_2","现实主线","七十七轮苦战芬格尔探院述险情",[]],["4A-0008-07","4A/03/04","2012-07-13","2012-07-13","奥丁循环_2","现实主线","水镜奥丁挥剑毁客机孤城尽封锁",[]],["4A-0009-01","4A/03/04","2012-07-13","2012-07-13","奥丁循环_2","现实主线","邵公子念诗冷女星闻讯夜奔医院",[]],["4A-0009-02","4A/03/04","2012-07-13","2012-07-13","奥丁循环_2","现实主线","九十一轮败醒邵公子探院问情敌",[]],["4A-0009-04","4A/03/04","2012-07-13","2012-07-13","奥丁循环_2","现实主线","病房互诉痴情傻猴子语点醒邵少",[]],["4A-0009-05","4A/03/04","2012-07-13","2012-07-13","奥丁循环_2","现实主线","诺诺还车慑女星闻傻猴子语失魂",[]],["4A-0009-06","4A/03/04","2012-07-13","2012-07-13","奥丁循环_2","现实主线","面馆诺诺叹花果山病房定三日约",[]],["4A-0010-01","4A/03/05","2012-07-14","2012-07-14","奥丁循环_3","读档循环","百零一轮掉螺母魔鬼证师兄存在",["高架桥"]],["4A-0010-02","4A/03/05","2012-07-14","2012-07-14","奥丁循环_3","现实主线","苏晓樯闯院签假条三姝救出明非",[]],["4A-0010-03","4A/03/05","2012-07-14","2012-07-14","奥丁循环_3","现实主线","酒吧校服夜宴押金表租三轮出城",[]],["4A-0010-04","4A/03/05","2012-07-14","2012-07-14","奥丁循环_3","现实主线","骑三轮探十号高速窥神座急调头",[]],["4A-0010-05","4A/03/05","2012-07-14","2012-07-14","奥丁循环_3","现实主线","闻劫院诺诺探酒吧窥欢宴误痴猴",["叔叔家"]],["4A-0010-06","4A/03/05","2012-07-14","2012-07-14","奥丁循环_3","现实主线","电话亭诺诺欲召恺撒见泣童碎卡",[]],["4A-0010-07","4A/03/05","2012-07-14","2012-07-14","奥丁循环_3","现实主线","罗马识祭坛封锁恺撒邀阿巴斯出征",["美国","卡塞尔学院","英灵殿","意大利","罗马"]],["4A-0010-08","4A/03/05","2012-07-14","2012-07-14","奥丁循环_3","现实主线","凉亭夜谈证君子本色赤足劝追爱",[]],["4A-0011-01","4A/04/01","2012-07-15","2012-07-15","奥丁循环_4","读档循环","归院讨重药百零八轮轰奥丁气墙",["高架桥"]],["4A-0011-02","4A/04/01","2012-07-15","2012-07-15","奥丁循环_4","读档循环","独探楚天骄密室强记黑王红线",["古巴","寰亚集团"]],["4A-0011-03","4A/04/01","2012-07-15","2012-07-15","奥丁循环_4","读档循环","潜商场换装饮热咖重返初遇影厅",[]],["4A-0011-04","4A/04/01","2012-07-15","2012-07-15","奥丁循环_4","读档循环","放映厅诺诺破循环明非表白迎枪",[]],["4A-0011-05","4A/04/02","2012-07-15","2012-07-15","循环后主线","现实主线","夜醒割缚披战衣掘废墟取村雨军火",["寰亚集团"]],["4A-0011-06","4A/04/02","2012-07-15","2012-07-15","循环后主线","尼伯龙根幻境","半融合孤身闯神座碎面具悟诸神谜",["高架桥"]],["4A-0011-07","4A/04/02","2012-07-15","2012-07-15","循环后主线","尼伯龙根幻境","芬格尔驾战车天降燃雪茄自毁冲阵",["高架桥"]],["4A-0011-08","4A/04/02","2012-07-15","2012-07-15","循环后主线","尼伯龙根幻境","村雨破壁斩替身惊悉调虎离山计",["高架桥"]],["4A-0012-01","4A/04/02","2012-07-15","2012-07-15","循环后主线","现实主线","诺诺探楚母套旧事满园花木骤枯黑",[]],["4A-0012-02","4A/04/03","2012-07-15","2012-07-15","循环后主线","尼伯龙根幻境","空院陷无尽迷宫奥丁乘梯熔弹追猎",["罗马"]],["4A-0012-03","4A/04/03","2012-07-15","2012-07-15","循环后主线","尼伯龙根幻境","楚母泣认长子诺诺悔悟独面神枪",[]],["4A-0012-04","4A/04/03","2012-07-15","2012-07-15","循环后主线","尼伯龙根幻境","芬格尔断后跑死侍明非撞墙赴死局",[]],["4A-0012-05","4A/04/03","2012-07-15","2012-07-15","循环后主线","尼伯龙根幻境","魔鬼百障皆碎明非以心挡枪断宿命",[]],["4A-0012-06","4A/04/03","2012-07-15","2012-07-15","循环后主线","尼伯龙根幻境","击掌交易百倍王降掏马心血战奥丁",[]],["4A-0012-07","4A/04/03","2012-07-15","2012-07-15","循环后主线","尼伯龙根幻境","麻衣现身援废柴炎魔黑刃斩高架",["高架桥"]],["5A-0001-01","5A/01/01","2012-07-16","2012-07-16","常规主线","现实主线","英灵殿验神枪残枝疑龙王",["地球","卡塞尔学院","英灵殿"]],["5A-0001-02","5A/01/01","2012-07-16","2012-07-17","常规主线","现实主线","诺诺借邵宅取弹救路明非",["中国"]],["5A-0001-03","5A/01/01","2012-07-17","2012-07-17","常规主线","现实主线","芬格尔献U盘揭底层保护令",["卡塞尔学院","冰窖","校长办公室"]],["5A-0001-04","5A/01/01","2012-07-17","2012-07-17","常规主线","现实主线","火锅店接空投诺诺决意逃亡",["中国"]],["5A-0001-05","5A/01/01","2012-07-17","2012-07-17","常规主线","现实主线","地底集线器删令通缉路明非",["卡塞尔学院","校长办公室","集线器"]],["5A-0001-06","5A/01/01","2012-07-17","2012-07-17","常规主线","现实主线","诺诺留书借车路明非别叔婶",["中国"]],["5A-0001-07","5A/01/01","2012-07-17","2012-07-17","常规主线","现实主线","雨夜高速诺诺点破资产真相",[]],["5A-0001-08","5A/01/01","2012-07-17","2012-07-17","常规主线","现实主线","全球通缉令发维多利亚弃爵",["卡塞尔学院","英灵殿","伦敦","巴黎"]],["5A-0001-09","5A/01/02","2012-07-17","2012-07-17","常规主线","现实主线","房车舞池肉搏惊见楚子航",[]],["5A-0002-01","5A/01/02","2012-07-17","2012-07-17","常规主线","现实主线","反咬注药制师兄揭奥丁面具",[]],["5A-0002-02","5A/01/02","2012-07-17","2012-07-17","常规主线","现实主线","损友导航开机天眼捕获孤信",["地球","卡塞尔学院","英灵殿"]],["5A-0002-03","5A/01/02","2012-07-18","2012-07-18","常规主线","现实主线","濒死老板饮血酒命护送王座",["南方小城","丽晶酒店"]],["5A-0002-04","5A/01/02","2012-07-19","2012-07-19","常规主线","现实主线","夜渡哈拉哈河强闯武装伏击",[]],["5A-0002-05","5A/01/02","2012-07-19","2012-07-19","常规主线","现实主线","车顶搏杀遇险五万羊群破局",[]],["5A-0002-06","5A/01/02","2012-07-19","2012-07-19","常规主线","现实主线","修道院秘议诛诺诺庞贝放歌",["罗马"]],["5A-0002-07","5A/01/03","2012-08-14","2012-08-14","常规主线","现实主线","涩谷茶室佐伯表态大义割席",["东京"]],["5A-0003-01","5A/01/03","2012-08-14","2012-08-14","常规主线","现实主线","樱井卸妆托黑锅乌鸦接杀局",["东京"]],["5A-0003-02","5A/01/03","2012-08-16","2012-08-16","常规主线","现实主线","网吧录鹿芒证词留信予恺撒",["东京"]],["5A-0003-03","5A/01/03","2012-08-16","2012-08-16","常规主线","现实主线","乌鸦挨拳演绑架藏人入神社",["东京"]],["5A-0003-04","5A/01/03","2012-08-16","2012-08-16","常规主线","现实主线","魔鬼示警夜重返红井撤杀机",["新宿区","歌舞伎町","高天原夜总会","红井","高天原海底古城","陆上高天原幻象"]],["5A-0003-05","5A/01/03","2012-08-16","2012-08-16","常规主线","现实主线","炉端烧痛饮交心托查赫尔佐格",["东京","红井"]],["5A-0003-06","5A/01/03","2012-08-16","2012-08-16","常规主线","现实主线","诺诺梦巫女侧写绘梨衣旧居",[]],["5A-0003-08","5A/01/03","2012-08-16","2012-08-16","常规主线","现实主线","空校草坪忆旧盟密谋飞东京",["卡塞尔学院"]],["5A-0003-09","5A/01/03","2012-08-16","2012-08-16","常规主线","现实主线","北极鲸歌冻科考施耐德征船",["地球","卡塞尔学院","中央控制室","北极圈"]],["5A-0004-01","5A/01/04","2012-08-18","2012-08-18","常规主线","现实主线","维多利亚运重狙藤原献劝片",["东京","源氏重工","成田机场"]],["5A-0004-02","5A/01/04","2012-08-20","2012-08-20","常规主线","现实主线","密库剖瓜看劝片疑邦达列夫",["东京"]],["5A-0004-04","5A/01/04","2012-08-20","2012-08-20","常规主线","现实主线","深夜拉面馆诺诺倾吐身世恨",["东京"]],["5A-0004-05","5A/01/04","2012-08-20","2012-08-20","常规主线","现实主线","大屏暗藏梆子声路明非暴走",["东京"]],["5A-0004-06","5A/01/04","2012-08-20","2012-08-20","常规主线","现实主线","重炮犁街路明非自断双肘肌",["东京"]],["5A-0004-07","5A/01/04","2012-08-20","2012-08-20","常规主线","现实主线","无麻拔刀言灵止血苏茜现身",[]],["5A-0004-08","5A/01/04","2012-08-20","2012-08-20","常规主线","现实主线","挚友决裂破剑御诺诺掷名刀",[]],["5A-0005-01","5A/01/04","2012-08-20","2012-08-20","常规主线","现实主线","楚子航拔蜘蛛切纵火阻苏茜",[]],["5A-0005-02","5A/02/01","2012-08-21","2012-08-21","常规主线","现实主线","藤原亮失火铁证挑明加图索",["源氏重工"]],["5A-0005-03","5A/02/01","2012-08-21","2012-08-21","常规主线","现实主线","安全屋苏茜脱险迎兰斯洛特",["东京"]],["5A-0005-04","5A/02/01","2012-08-21","2012-08-21","常规主线","现实主线","阿伯丁港登巨舰整备捕鲸船",["卡塞尔学院","英灵殿"]],["5A-0005-05","5A/02/01","2012-08-21","2012-08-21","常规主线","现实主线","旅馆闻苏茜婚讯路明非怅然",["东京"]],["5A-0005-06","5A/02/01","2012-08-21","2012-08-21","常规主线","现实主线","暗拼黑天鹅图纸乌鸦决意扛",["源氏重工"]],["5A-0005-07","5A/02/01","2012-08-21","2012-08-21","常规主线","现实主线","兰斯洛特夜赴空港接重器",["东京"]],["5A-0005-08","5A/02/01","2012-08-22","2012-08-22","常规主线","现实主线","麻将局排查信标乌鸦谋反击",["东京"]],["5A-0006-01","5A/02/01","2012-08-22","2012-08-25","常规主线","现实主线","乌鸦赌赢作别楚子航护溜门",["东京"]],["5A-0009-02","5A/02/02","2012-08-24","2012-08-24","常规主线","现实主线","冰海盛宴施耐德揭雷巴尔科底",["北极圈"]],["5A-0009-03","5A/02/02","2012-08-24","2012-08-24","常规主线","现实主线","巨金买命雷巴尔科讳言极光夜",[]],["5A-0009-04","5A/02/02","2012-08-24","2012-08-24","常规主线","现实主线","切片验冥王急冻纳粹井现生机",[]],["5A-0009-05","5A/02/02","2012-08-24","2012-08-24","常规主线","现实主线","阿巴斯论存在孤女雪吐露凶兆",[]],["5A-0006-02","5A/02/02","2012-08-25","2012-08-25","常规主线","现实主线","寿喜锅宴乌鸦立三死绝地约",[]],["5A-0006-03","5A/02/02","2012-08-25","2012-08-25","常规主线","现实主线","书店接生父来电获极地坐标",["东京"]],["5A-0006-04","5A/02/02","2012-08-25","2012-08-25","常规主线","现实主线","飘窗饮酒诺诺剖白备胎心迹",[]],["5A-0009-06","5A/02/02","2012-08-25","2012-08-25","常规主线","现实主线","雪述极光血箱施耐德定航追神",[]],["5A-0006-05","5A/02/03","2012-08-26","2012-08-26","常规主线","现实主线","九六码头别乌鸦登核废货船",["东京"]],["5A-0006-06","5A/02/03","2012-08-26","2012-08-26","常规主线","现实主线","路明非留信弃船乘潮漂浓雾",[]],["5A-0006-07","5A/02/03","2012-08-26","2012-08-26","常规主线","现实主线","蛙人施森罗幻术诺诺怒读信",[]],["5A-0006-08","5A/02/03","2012-08-26","2012-08-26","常规主线","现实主线","冷库群魔破冰诺诺舍身受创",[]],["5A-0006-09","5A/02/03","2012-08-26","2012-08-26","常规主线","现实主线","乌鸦双船困敌兰斯洛特擒焰",["东京","东京湾","俄罗斯"]],["5A-0007-01","5A/02/03","2012-08-26","2012-08-26","常规主线","现实主线","路明非闯冷库龙化炸雷救诺诺",[]],["5A-0007-02","5A/02/03","2012-08-26","2012-08-26","常规主线","现实主线","兰斯洛特饮酒揭冰下怪物死局",["东京","东京湾"]],["5A-0007-03","5A/02/03","2012-08-26","2012-08-26","常规主线","现实主线","炸梯躲矮舱诺诺藏信立四约",[]],["5A-0007-04","5A/02/04","2012-08-26","2012-08-26","常规主线","现实主线","查档知不朽者楚子航锁门诱敌",[]],["5A-0007-05","5A/02/04","2012-08-26","2012-08-26","常规主线","现实主线","兰斯洛特收电话亮替身赴战场",["东京","东京湾"]],["5A-0007-06","5A/02/04","2012-08-26","2012-08-26","常规主线","现实主线","诱电爱德华楚子航君焰焚巨魔",[]],["5A-0007-07","5A/02/04","2012-08-26","2012-08-26","常规主线","现实主线","苏茜断联暗暴血剑御锁蒸汽室",[]],["5A-0007-08","5A/02/04","2012-08-26","2012-08-26","常规主线","现实主线","路鸣泽删音频揭夏弥龙血洗礼",[]],["5A-0007-09","5A/02/04","2012-08-26","2012-08-26","常规主线","现实主线","楚子航二段君焰败苏茜焊铁笼",[]],["5A-0008-01","5A/02/04","2012-08-26","2012-08-26","常规主线","现实主线","楚子航携面具兰斯洛特注血清",[]],["5A-0008-02","5A/02/05","2012-08-26","2012-08-26","常规主线","现实主线","藤原亮时间零乌鸦抱敌坠沧海",["东京","东京湾"]],["5A-0008-03","5A/02/05","2012-08-26","2012-08-26","常规主线","现实主线","铁钩悬空楚子航君焰烧断龙骨",["东京","东京湾"]],["5A-0008-04","5A/02/05","2012-08-26","2012-08-26","常规主线","现实主线","矮舱淹水听歌楚子航撕舷救人",[]],["5A-0008-05","5A/02/05","2012-08-26","2012-08-26","常规主线","现实主线","诺诺受创坠海苏茜挡弹救子航",[]],["5A-0008-06","5A/02/05","2012-08-26","2012-08-26","常规主线","现实主线","苏茜弥留拼碎影认出子航长逝",[]],["5A-0008-07","5A/02/05","2012-08-26","2012-08-26","常规主线","现实主线","奥丁金枪灭群魔伊莎贝尔救帅",["东京","东京湾"]],["5A-0008-08","5A/02/05","2012-08-27","2012-08-27","常规主线","现实主线","秘党增兵日本长堤路明非弃面具",["卡塞尔学院","英灵殿","东京","东京湾"]],["5A-0008-09","5A/02/05","2012-08-27","2012-08-27","常规主线","现实主线","东大医院脱险留源氏印托诺诺",["东京","京都"]],["5A-0008-10","5A/02/05","2012-08-27","2012-08-27","常规主线","现实主线","全城红灯乌鸦指生路含笑殉义",["东京","源氏重工"]],["5A-0009-01","5A/02/05","2012-08-27","2012-08-27","常规主线","现实主线","樱井七海雨夜仗义护住陈墨瞳",["东京","京都"]],["5A-0010-05","5A/02/06","2012-08-28","2012-08-28","常规主线","现实主线","酒德麻衣潜巨舰冰风暴断天眼",["图书馆","北极圈"]],["5A-0010-06","5A/02/06","2012-08-28","2012-08-28","常规主线","现实主线","雪茄房窃听阿巴斯阳光厅分零食",[]],["5A-0010-07","5A/02/06","2012-08-28","2012-08-28","常规主线","现实主线","冰海幽灵黑船横撞勇闯医疗舱",[]],["5A-0010-08","5A/02/06","2012-08-28","2012-08-28","常规主线","现实主线","芬格尔掌舵断黑船百蛇出幽舷",[]],["5A-0010-09","5A/02/06","2012-08-28","2012-08-28","常规主线","现实主线","白磷弹配淋浴间麻衣芬格尔屠蛇",[]],["5A-0011-01","5A/02/06","2012-08-28","2012-08-28","常规主线","现实主线","帕西金瞳飞餐刀无尘之地屠蟒",[]],["5A-0011-02","5A/02/06","2012-08-28","2012-08-28","常规主线","现实主线","五首海德拉吞大厨因陀罗化雷剑",[]],["5A-0011-03","5A/02/07","2012-08-28","2012-08-28","常规主线","现实主线","雷拳抗酸火恺撒破颈取重炮",[]],["5A-0011-04","5A/02/07","2012-08-28","2012-08-28","常规主线","现实主线","母蛇爆腹千蛇噬雪嘶吼救阿巴斯",[]],["5A-0011-05","5A/02/07","2012-08-28","2012-08-28","常规主线","现实主线","死字言灵灭群蛇止住芬格尔拔刀",[]],["5A-0011-06","5A/02/07","2012-08-28","2012-08-28","常规主线","现实主线","冰棺船议长波求援海员囚孤女",["图书馆"]],["5A-0011-07","5A/02/07","2012-08-28","2012-08-28","常规主线","现实主线","哗变弑女激怒雷帝帕西真空镇暴",[]],["5A-0011-09","5A/02/07","2012-08-29","2012-08-29","常规主线","现实主线","阿巴斯剖白赎罪心立誓秉公诛神",[]],["5A-0009-07","5A/03/01","2012-08-30","2012-08-30","常规主线","现实主线","潜艇暗渡莫斯科入住零的豪宅",["莫斯科"]],["5A-0010-01","5A/03/01","2012-08-31","2012-08-31","常规主线","现实主线","林间家宴零向瓦图京问δ计划",["莫斯科"]],["5A-0010-02","5A/03/01","2012-08-31","2012-08-31","常规主线","现实主线","瓦图京守密担罪白桦林遭处决",[]],["5A-0010-03","5A/03/01","2012-08-31","2012-08-31","常规主线","现实主线","夜步莫斯科路明非托付诛己约",["莫斯科"]],["5A-0010-04","5A/03/01","2012-08-31","2012-08-31","常规主线","现实主线","苏恩曦报死讯双字条留遗言",["莫斯科"]],["5A-0011-10","5A/03/01","2012-09-01","2012-09-01","常规主线","现实主线","庄园慈善扫货零赠楚子航彩蛋",["莫斯科"]],["5A-0012-01","5A/03/01","2012-09-01","2012-09-01","常规主线","现实主线","庄园偶遇苏恩曦路明非交老林",["莫斯科"]],["5A-0012-02","5A/03/02","2012-09-01","2012-09-01","常规主线","现实主线","路鸣泽暗警重围路明非亮徽宣战",["地球"]],["5A-0012-03","5A/03/02","2012-09-01","2012-09-01","常规主线","现实主线","古刀碎透明剑阵庄园导弹退分部",[]],["5A-0012-04","5A/03/02","2012-09-01","2012-09-01","常规主线","现实主线","饺子宴布宁揭核爆零豪饮掩护",[]],["5A-0012-08","5A/03/02","2012-09-01","2012-09-01","常规主线","现实主线","极夜雪橇避群熊三方潜行宿冰峰",["北极圈"]],["5A-0012-09","5A/03/02","2012-09-01","2012-09-01","常规主线","现实主线","恺撒梦母醒极夜青色极光伴鲸歌",[]],["5A-0013-01","5A/03/02","2012-09-01","2012-09-01","常规主线","现实主线","极寒冻灭追踪队裸潜鳕群避巨鲸",[]],["5A-0013-02","5A/03/02","2012-09-01","2012-09-01","常规主线","现实主线","麻衣屠熊救冰缝烤肉析双生迷局",[]],["5A-0013-03","5A/03/02","2012-09-01","2012-09-01","常规主线","现实主线","阿巴斯拒麻植心锁忍痛劝雪受术",["图书馆"]],["5A-0012-05","5A/03/03","2012-09-02","2012-09-02","常规主线","现实主线","假坐标试出贪心坦克黎明破宫墙",[]],["5A-0012-06","5A/03/03","2012-09-02","2012-09-02","常规主线","现实主线","布宁轰战车同逃乘防弹专列东行",["西伯利亚","莫斯科"]],["5A-0012-07","5A/03/03","2012-09-02","2012-09-02","常规主线","现实主线","专列暗调间谍星秘党遣强援入俄",["卡塞尔学院","英灵殿","西伯利亚"]],["5A-0013-04","5A/03/03","2012-09-02","2012-09-02","常规主线","现实主线","雪屋金属锥听冰海赌父母立毒誓",[]],["5A-0013-05","5A/03/03","2012-09-02","2012-09-02","常规主线","现实主线","庞贝闯殿撕理想亮潜艇逼宫夺权",["卡塞尔学院","英灵殿"]],["5A-0013-06","5A/03/03","2012-09-02","2012-09-02","常规主线","现实主线","贝奥武夫投决胜票庞贝任独裁官",["卡塞尔学院","英灵殿"]],["5A-0013-07","5A/03/03","2012-09-02","2012-09-02","常规主线","现实主线","孤船弃尸冰脊探站惊见鱼叉屠蛇",[]],["5A-0013-08","5A/03/03","2012-09-02","2012-09-02","常规主线","现实主线","剖蛇腹获拉尔夫记揭盗心双雇主",[]],["5A-0013-09","5A/03/04","2012-09-02","2012-09-02","常规主线","现实主线","省油挤宿思父道镰鼬惊觉百蛇归",[]],["5A-0014-01","5A/03/04","2012-09-02","2012-09-02","常规主线","现实主线","塞门屏息避蛇群鲸王率众碎冰架",[]],["5A-0014-02","5A/03/04","2012-09-02","2012-09-02","常规主线","现实主线","蛇粪抠出古电台铝骨作阵赌长波",[]],["5A-0014-03","5A/03/04","2012-09-02","2012-09-02","常规主线","现实主线","沉海共吸单气瓶鹦鹉螺号救落汤",[]],["5A-0014-04","5A/03/04","2012-09-02","2012-09-02","常规主线","现实主线","弃射重雷避巨鲸爆干扰雷入静默",[]],["5A-0014-05","5A/03/04","2012-09-02","2012-09-02","常规主线","现实主线","千米擦泥剥九蛇女舰长重伤托孤",[]],["5A-0014-06","5A/03/04","2012-09-02","2012-09-02","常规主线","现实主线","开声呐召鲸解围白抹香鲸叼九蛇",[]],["5A-0014-07","5A/03/04","2012-09-02","2012-09-02","常规主线","现实主线","幼蛇堵鼻逆战局恺撒射雷留鲸命",[]],["5A-0014-08","5A/03/04","2012-09-02","2012-09-02","常规主线","现实主线","甲板听歌送白鲸黑手潜雷轰鲸群",[]],["5A-0014-09","5A/03/05","2012-09-07","2012-09-07","常规主线","现实主线","慢车六日近圣湖零设三言断头宴",["西伯利亚"]],["5A-0015-01","5A/03/05","2012-09-07","2012-09-07","常规主线","现实主线","专列挂权贵作盾兰斯洛特令炸轨",["西伯利亚"]],["5A-0015-02","5A/03/05","2012-09-07","2012-09-07","常规主线","现实主线","纱裙少尉闯厢策反赤足踏雪避查",[]],["5A-0015-04","5A/03/05","2012-09-08","2012-09-08","常规主线","现实主线","高原晨宴述亡命风雪荒轨现红灯",[]],["5A-0015-05","5A/03/05","2012-09-08","2012-09-08","常规主线","现实主线","巨机吊厢换喷气兰斯洛特斩铁甲",[]],["5A-0015-06","5A/03/05","2012-09-08","2012-09-08","常规主线","现实主线","入零二三聚变城布宁揭三大神座",["西伯利亚","023号城"]],["5A-0015-08","5A/03/05","2012-09-08","2012-09-08","常规主线","现实主线","深洞展残龙追往事零揭大将死因",["023号城"]],["5A-0015-09","5A/03/06","2012-09-08","2012-09-08","常规主线","现实主线","闪光激残龙吐暴雪零哼歌护暗探",[]],["5A-0015-10","5A/03/06","2012-09-08","2012-09-08","常规主线","现实主线","衣柜飘香亮少尉夜宿老楼思旧家",["023号城"]],["5A-0016-01","5A/03/06","2012-09-08","2012-09-08","常规主线","现实主线","冰城雪夜托师兄桥头惊闻父女情",["023号城"]],["5A-0016-02","5A/03/06","2012-09-08","2012-09-08","常规主线","现实主线","布宁托女让神座零挖坑罕展欢颜",[]],["5A-0016-03","5A/03/06","2012-09-08","2012-09-08","常规主线","现实主线","少尉吞药揭渐冻床底师兄释前嫌",[]],["5A-0016-04","5A/03/06","2012-09-08","2012-09-08","常规主线","现实主线","零辨群客藏龙血兰斯洛特接杀令",["023号城"]],["5A-0016-05","5A/04/01","2012-09-09","2012-09-09","常规主线","现实主线","吞密接卡逢血案卸枪拦女抱亡人",[]],["5A-0016-06","5A/04/01","2012-09-09","2012-09-09","常规主线","现实主线","密电拒私令焚骨冰河夜火葬故人",[]],["5A-0016-07","5A/04/01","2012-09-10","2012-09-10","常规主线","现实主线","梦闻魔言赴盛宴布宁倾囊托买命",["023号城"]],["5A-0016-08","5A/04/01","2012-09-10","2012-09-10","常规主线","现实主线","致幻养蛊筛赢家少尉吻颊赠赢卡",[]],["5A-0016-09","5A/04/01","2012-09-10","2012-09-10","常规主线","现实主线","地堡验资呈六箱瓦洛佳亮剑竞金丹",[]],["5A-0017-01","5A/04/01","2012-09-10","2012-09-10","常规主线","现实主线","零做局诱托接盘高利贷套死双雄",[]],["5A-0017-02","5A/04/01","2012-09-10","2012-09-10","常规主线","现实主线","密室三尸碎水蛭路明非豪掷四亿",[]],["5A-0017-03","5A/04/01","2012-09-10","2012-09-10","常规主线","现实主线","卖身为奴揭冷棺排金三十夺五箱",[]],["5A-0017-04","5A/04/01","2012-09-10","2012-09-10","常规主线","现实主线","慈母饮弹血铺毯零逼凶卡绘地狱",[]],["5A-0017-05","5A/04/01","2012-09-10","2012-09-10","常规主线","现实主线","红裙刺凶同喋血布宁揭老辈还童",[]],["5A-0017-06","5A/04/01","2012-09-10","2012-09-10","常规主线","现实主线","强磁重启乱神智二战老兵夺枪战",[]],["5A-0017-07","5A/04/02","2012-09-10","2012-09-10","常规主线","现实主线","烟雾破阵换戎装暗道突现龙血犬",[]],["5A-0017-08","5A/04/02","2012-09-10","2012-09-10","常规主线","现实主线","双刀刺肛焚恶犬酸雾断后退深洞",[]],["5A-0017-09","5A/04/02","2012-09-10","2012-09-10","常规主线","现实主线","深洞闻龙苏恩曦惊睹蜕皮摘心魔",[]],["5A-0018-01","5A/04/02","2012-09-10","2012-09-10","常规主线","现实主线","天演断电设暗伏追忆澳门遇魔缘",[]],["5A-0018-04","5A/04/02","2012-09-10","2012-09-10","常规主线","现实主线","吐酒空裙诱恶鬼桌腿暴打逼秘情",[]],["5A-0018-05","5A/04/02","2012-09-10","2012-09-10","常规主线","现实主线","褪壳饲犬收微图断臂刺破处决窗",[]],["5A-0018-07","5A/04/02","2012-09-10","2012-09-10","常规主线","现实主线","闻秘惊觉中子祸破密潜入苔藓洞",[]],["5A-0018-08","5A/04/02","2012-09-10","2012-09-10","常规主线","现实主线","核藤教堂奏风琴真布宁擒杀旧敌",[]],["5A-0018-09","5A/04/02","2012-09-10","2012-09-10","常规主线","现实主线","克隆新犬替旧主直指布宁知幕后",[]],["5A-0019-01","5A/04/03","2012-09-10","2012-09-10","常规主线","现实主线","离间旧宾亮红点布宁控场欲同焚",[]],["5A-0019-03","5A/04/03","2012-09-10","2012-09-10","常规主线","现实主线","幼童护主揭傀局诛心真相激狂怒",["023号城"]],["5A-0019-04","5A/04/03","2012-09-10","2012-09-10","常规主线","现实主线","君焰托日许救女老傀托孤启杀阵",[]],["5A-0019-05","5A/04/03","2012-09-10","2012-09-10","常规主线","现实主线","弹雨洗桥葬双世破胸蜕壳现冥照",[]],["5A-0019-06","5A/04/03","2012-09-10","2012-09-10","常规主线","现实主线","超进化女战双杰唱曲卸防遭穿心",[]],["5A-0019-07","5A/04/03","2012-09-10","2012-09-10","常规主线","现实主线","掏钻留命碎旧忆尸坛吐丝结血茧",[]],["5A-0019-08","5A/04/03","2012-09-10","2012-09-10","常规主线","现实主线","锁父追敌中调虎楚子航舍身劈茧",[]],["5A-0019-09","5A/04/03","2012-09-10","2012-09-10","常规主线","现实主线","琥珀胶封泄圣讯血茧重涌塑双雕",[]],["5A-0019-10","5A/04/03","2012-09-10","2012-09-10","常规主线","现实主线","龙蛛破茧辩孤命天降黑衣拜圣王",[]],["5A-0020-01","5A/04/04","2012-09-10","2012-09-10","常规主线","现实主线","蛇尾绞父泄旧恨婚钻止杀吐自白",[]],["5A-0020-02","5A/04/04","2012-09-10","2012-09-10","常规主线","现实主线","暗面演说诱王权花童迎圣求赐血",[]],["5A-0020-03","5A/04/04","2012-09-10","2012-09-10","常规主线","现实主线","割舌饮浆坠槽底黄金圣浆孵眷族",[]],["5A-0020-04","5A/04/04","2012-09-10","2012-09-10","常规主线","现实主线","狂笑诱敌赌绝杀布宁割喉献子航",[]],["5A-0020-05","5A/04/04","2012-09-10","2012-09-10","常规主线","现实主线","巨蛇焚海斥僭越噬童续命阻冲锋",[]],["5A-0020-06","5A/04/04","2012-09-10","2012-09-10","常规主线","现实主线","老父贯心获圣浆真布宁食女成魔",[]],["5A-0020-07","5A/04/04","2012-09-10","2012-09-10","常规主线","现实主线","破口痛骂赌魔现借尸断首燃父怒",[]],["5A-0020-08","5A/04/04","2012-09-10","2012-09-10","常规主线","现实主线","钟摆撞绳脱悬吊奥金涅茨潜堆芯",[]],["5A-0020-09","5A/04/04","2012-09-10","2012-09-10","常规主线","现实主线","零抚盲龙吐极寒老父入火殉爱女",[]],["5A-0021-01","5A/04/04","2012-09-10","2012-09-10","常规主线","现实主线","诵诗碎壳救子航堆芯夺权劝友逃",[]],["5A-0021-02","5A/04/04","2012-09-10","2012-09-10","常规主线","现实主线","快中子穿躯爆堆冰火碎网葬狂魔",[]],["5A-0021-03","5A/04/05","2012-09-11","2012-09-11","常规主线","现实主线","飞船破浪逃沉城雪原行舟忆夏女",["023号城"]],["5A-0021-04","5A/04/05","2012-09-11","2012-09-11","常规主线","现实主线","荒原油站围炉宴双仆坦白暗面王",["西伯利亚","巴黎"]],["5A-0021-05","5A/04/05","2012-09-11","2012-09-11","常规主线","现实主线","路明非首吐魔契楚子航醉话同桌",[]],["5A-0021-06","5A/04/05","2012-09-12","2012-09-12","常规主线","现实主线","雪夜点烟劝自救追兵改约夺魔盒",[]],["5A-0021-07","5A/04/05","2012-09-14","2012-09-14","常规主线","现实主线","断油寻站失同伴风雪濒死见鹿车",[]],["5A-0021-08","5A/04/05","2012-09-14","2012-09-14","常规主线","尼伯龙根幻境","鹿车入梦归旧宅父母笑谈虚构症",[]],["5A-0021-09","5A/04/05","2012-09-14","2012-09-14","常规主线","尼伯龙根幻境","夜查病档闻墨瞳大厦偶遇陌生兄",[]],["5A-0022-01","5A/04/06","2012-09-15","2012-09-15","常规主线","尼伯龙根幻境","偷卡宴请陈墨瞳窃机群发假求婚",["美国"]],["5A-0022-02","5A/04/06","2012-09-15","2012-09-15","常规主线","尼伯龙根幻境","笑看同窗嫌恶鬼顶血遍抱祝幸福",[]],["5A-0022-03","5A/04/06","2012-09-15","2012-09-15","常规主线","尼伯龙根幻境","碎瓶如雨哭慈母梦醒病房腿坏死",[]],["5A-0022-04","5A/04/06","2012-09-16","2012-09-16","常规主线","尼伯龙根幻境","父子对饮揭暗君驼鹿巡游避风港",[]],["5A-0022-05","5A/04/06","2012-09-16","2012-09-16","常规主线","尼伯龙根幻境","深探地宫五层垒夜食珍珠认亲生",[]],["5A-0022-06","5A/04/06","2012-09-16","2012-09-16","常规主线","尼伯龙根幻境","夜话黑港见敲窗外界三日返孤翁",[]],["5A-0022-07","5A/04/07","2012-09-17","2012-09-17","常规主线","尼伯龙根幻境","测谎坦白屠龙绩杜登断定寄生魔",[]],["5A-0022-08","5A/04/07","2012-09-17","2012-09-17","常规主线","尼伯龙根幻境","述魔容貌惊长老食堂思魔呕血晕",[]],["5A-0022-09","5A/04/07","2012-09-17","2012-09-17","常规主线","尼伯龙根幻境","脏器早衰元气尽水银池升钉枪魔",[]],["5A-0023-02","5A/04/07","2012-09-17","2012-09-17","常规主线","尼伯龙根幻境","灯下闻秘悲共生雪窗惊现赤足女",[]],["5A-0023-03","5A/04/07","2012-09-19","2012-09-19","常规主线","现实主线","盲驾借印冲风眼天台授计梦斩魔",[]],["5A-0023-04","5A/04/08","2012-09-21","2012-09-21","常规主线","尼伯龙根幻境","慈母蹲雪认亲儿夜装贤石扇子逃",[]],["5A-0023-05","5A/04/08","2012-09-21","2012-09-21","常规主线","尼伯龙根幻境","黑网断电毙暗哨S级辣妈驾车逃",[]],["5A-0023-06","5A/04/08","2012-09-21","2012-09-21","常规主线","尼伯龙根幻境","冰湖弃车狙恶犬路麟城识破疑兵",[]],["5A-0023-07","5A/04/08","2012-09-21","2012-09-21","常规主线","尼伯龙根幻境","隔界闻船听狼啸正妻威名斥小三",[]],["5A-0023-08","5A/04/08","2012-09-21","2012-09-21","常规主线","尼伯龙根幻境","驱犬作饵扎腰针毒刺吐血送儿行",[]],["5A-0023-09","5A/04/08","2012-09-21","2012-09-21","常规主线","尼伯龙根幻境","严诫莫近陈墨瞳龙息火翼阻追兵",[]],["5A-0023-11","5A/04/08","2012-09-21","2012-09-21","常规主线","尼伯龙根幻境","妒女偷枪穿母胸折返目裂醒魔威",[]],["5A-0023-12","5A/04/08","2012-09-22","2012-09-22","常规主线","尼伯龙根幻境","一言血雪屠追骑全球登报召群雄",[]],["5A-0024-01","5A/04/09","2012-09-22","2012-09-22","常规主线","尼伯龙根幻境","父子决裂辩苍生一语诛心揭母伤",[]],["5A-0024-02","5A/04/09","2012-09-22","2012-09-22","常规主线","尼伯龙根幻境","白衣蛊惑思让躯孤父泣照接密电",[]],["5A-0024-03","5A/04/09","2012-09-23","2012-09-23","常规主线","尼伯龙根幻境","剥橙喂母斥鸡笼圣所诀魔惊空降",[]],["5A-0024-04","5A/04/09","2012-09-23","2012-09-23","常规主线","现实主线","元老挥军围北境唤醒钥匙揭末日",["卡塞尔学院","英灵殿","西伯利亚","北极圈"]],["5A-0024-05","5A/04/09","2012-09-23","2012-09-23","常规主线","现实主线","汉高闯院亮银弹点破昂热假死局",["卡塞尔学院","英灵殿"]],["4B-0002-06","4B/01/01","1943-12-15","1943-12-15","分支前史","历史往事","高更亲王号门前激战唯一生还",["北极圈"]],["4B-0012-07","4B/01/01","1999-05-15","1999-05-15","分支前史","历史往事","英伦小学陈墨瞳挥棒破猪膀胱霸凌",["英国"]],["4B-0013-06","4B/01/01","2003-10-15","2003-10-15","分支前史","历史往事","楚天骄地下织红线六年暗摄妻儿",["古巴","寰亚集团"]],["4B-0003-10","4B/01/01","2011-06-26","2011-06-26","分支前史","历史往事","昂热曝龙王污染请召回楚子航",["卡塞尔学院","北京","北京西郊地铁修理厂"]],["4B-0006-04","4B/01/01","2011-09-05","2011-09-05","分支前史","历史往事","恺撒联谊会传位路明非掌学生会",["卡塞尔学院"]],["4B-0001-05","4B/01/01","2011-09-24","2011-09-24","分支前史","历史往事","诺顿馆暴雨夜立佩计划誓约",["卡塞尔学院","诺顿馆"]],["4B-0007-04","4B/01/01","2011-11-11","2011-11-11","分支前史","历史往事","诺诺婚前赴马耳他岛修道",["美国","罗马"]],["4B-0001-01","4B/02/01","2011-12-24","2011-12-24","常规主线","现实主线","楚子航制伏白狼潜入顶层舱",["北极圈"]],["4B-0001-02","4B/02/01","2011-12-24","2011-12-24","常规主线","现实主线","暗室擒圣女问询赫尔佐格",[]],["4B-0001-03","4B/02/01","2011-12-24","2011-12-24","常规主线","现实主线","禁闭室揭底船长达成暗盟",[]],["4B-0001-04","4B/02/01","2011-12-24","2011-12-24","常规主线","现实主线","回舱听挚友留言连线报军情",[]],["4B-0001-06","4B/02/01","2011-12-24","2011-12-24","常规主线","现实主线","楚子航独饮忆夏弥",[]],["4B-0001-07","4B/02/01","2011-12-24","2011-12-24","常规主线","现实主线","萨沙潜底舱查获水银血管",[]],["4B-0001-08","4B/02/02","2011-12-25","2011-12-25","常规主线","现实主线","楚子航君焰破影杀探出黄昏教条",[]],["4B-0001-09","4B/02/02","2011-12-25","2011-12-25","常规主线","现实主线","楚子航呕血抑龙化查敏感词",[]],["4B-0001-10","4B/02/02","2011-12-25","2011-12-25","常规主线","现实主线","冰海露天嘉年华粉兔邀同行",[]],["4B-0002-01","4B/02/02","2011-12-25","2011-12-25","常规主线","现实主线","停机坪圣女求逃亡谈神国门",["北极圈"]],["4B-0002-02","4B/02/02","2011-12-25","2011-12-25","常规主线","现实主线","楚子航停职前为圣女申庇护",["卡塞尔学院"]],["4B-0002-03","4B/02/02","2011-12-25","2011-12-25","常规主线","现实主线","圣女受验条码夺鞭自惩",["地球"]],["4B-0002-04","4B/02/02","2011-12-25","2011-12-25","常规主线","现实主线","查女客命案识破船底古龙胎",[]],["4B-0002-05","4B/02/02","2011-12-25","2011-12-25","常规主线","现实主线","楚子航复原圣女爆头不死录像",[]],["4B-0002-07","4B/02/02","2011-12-25","2011-12-25","常规主线","现实主线","俄军机夜降送秘货",[]],["4B-0002-08","4B/02/02","2011-12-25","2011-12-25","常规主线","现实主线","麦卡伦携八棺巡水密舱斩龙爪",[]],["4B-0002-09","4B/02/03","2011-12-25","2011-12-25","常规主线","现实主线","麦卡伦揭卡戎老底索圣女钥匙",[]],["4B-0002-10","4B/02/03","2011-12-25","2011-12-25","常规主线","现实主线","鸟喙客鬼魅入室赐夏裙设梦局",[]],["4B-0003-01","4B/02/03","2011-12-26","2011-12-26","常规主线","现实主线","失联十二小时惊动学院查赤潮",["美国","伊利诺伊州","卡塞尔学院","图书馆"]],["4B-0003-02","4B/02/03","2011-12-26","2011-12-26","常规主线","现实主线","玛丽冰原集市粉兔坠船落空",["北极圈"]],["4B-0003-03","4B/02/03","2011-12-26","2011-12-26","常规主线","现实主线","昂热访汉高论四维时间收束器",["芝加哥"]],["4B-0003-04","4B/02/03","2011-12-26","2011-12-26","常规主线","现实主线","双雄合璧击落无人机惊闻大刺杀",["芝加哥"]],["4B-0003-05","4B/02/03","2011-12-26","2011-12-26","常规主线","现实主线","麦卡伦冰原诛心楚子航饮血昏迷",[]],["4B-0003-06","4B/02/03","2011-12-26","2011-12-26","常规主线","现实主线","圣女病榻坦白克隆神血真相",[]],["4B-0003-07","4B/02/03","2011-12-26","2011-12-26","常规主线","现实主线","楚子航深潜引怪出冰斩喷火蛇",[]],["4B-0003-08","4B/02/03","2011-12-26","2011-12-26","常规主线","现实主线","被劫天谴轰城逼昂热押注北极",["芝加哥","卡塞尔学院","冰窖"]],["4B-0003-09","4B/02/04","2011-12-26","2011-12-26","常规主线","现实主线","客机云端强投路明非出征",["罗马"]],["4B-0003-11","4B/02/04","2011-12-26","2011-12-26","常规主线","现实主线","恺撒观校董会秘像启程赴北极",["罗马"]],["4B-0004-01","4B/02/04","2011-12-26","2011-12-26","常规主线","现实主线","楚子航三度暴血觉醒风暴角屠蛇",[]],["4B-0004-02","4B/02/04","2011-12-26","2011-12-26","常规主线","现实主线","楚子航勘破海底黑王",[]],["4B-0004-03","4B/02/04","2011-12-27","2011-12-27","常规主线","现实主线","楚子航留字条独返魔船",[]],["4B-0004-04","4B/02/04","2011-12-27","2011-12-27","常规主线","现实主线","楚子航四度暴血遭耶梦加得夺舍",[]],["4B-0004-05","4B/02/04","2011-12-27","2011-12-27","常规主线","现实主线","娑婆世界笼罩巨舰撞冰赴血海",[]],["4B-0004-06","4B/02/05","2011-12-27","2011-12-27","常规主线","现实主线","瑞吉蕾芙唤骨爪诛双姝释老圣女",[]],["4B-0004-07","4B/02/05","2011-12-27","2011-12-27","常规主线","现实主线","楚子航困球场幻境叫破龙王",["仕兰中学"]],["4B-0004-08","4B/02/05","2011-12-27","2011-12-27","常规主线","现实主线","麦卡伦抛八棺钓蛟",[]],["4B-0004-09","4B/02/05","2011-12-27","2011-12-27","常规主线","现实主线","瑞吉蕾芙血战甲板揭黑王女嗣身",[]],["4B-0005-01","4B/02/05","2011-12-27","2011-12-27","常规主线","现实主线","地铁对决后耶梦加得觉醒龙躯",["仕兰中学","北京","北京地铁"]],["4B-0005-02","4B/02/05","2011-12-27","2011-12-27","常规主线","现实主线","耶梦加得暴起弑兄遭时间拨回",[]],["4B-0005-03","4B/02/06","2011-12-27","2011-12-27","常规主线","现实主线","老圣女燃命强推核燃料",[]],["4B-0005-04","4B/02/06","2011-12-27","2011-12-27","常规主线","现实主线","血盟反噬败帝女坠入深海蛟腹",[]],["4B-0005-05","4B/02/06","2011-12-27","2011-12-27","常规主线","现实主线","秋日小屋一吻托管亚成体龙躯",[]],["4B-0005-06","4B/02/06","2011-12-27","2011-12-27","常规主线","现实主线","天空之王倾四大权能轰杀黑王胎",[]],["4B-0005-07","4B/02/06","2011-12-27","2011-12-27","常规主线","现实主线","龙躯楚子航拔双骨刀决战奥丁",[]],["4B-0005-08","4B/02/06","2011-12-27","2011-12-27","常规主线","现实主线","路明非迎灭世海啸饮香槟重启",[]],["4B-0005-09","4B/03/01","2012-02-25","2012-02-25","常规主线","现实主线","航班惊醒空降里约挂树赴旧宫",[]],["4B-0005-10","4B/03/01","2012-02-25","2012-02-25","常规主线","现实主线","零号病人李嘉图夜宴敲打毒王",[]],["4B-0006-01","4B/03/01","2012-02-25","2012-02-25","常规主线","现实主线","公猪尼奥化身青铜巨猿炸旧宫",[]],["4B-0006-02","4B/03/01","2012-02-25","2012-02-25","常规主线","现实主线","路明非骑摩托飞顶救新生",[]],["4B-0006-03","4B/03/01","2012-02-25","2012-02-25","常规主线","现实主线","公猪尼奥落败揭医学会自尽",["钟楼"]],["4B-0006-05","4B/03/01","2012-03-03","2012-03-03","常规主线","现实主线","路明非伤愈返校忆主席传位",["伊利诺伊州","CC1000次列车","诺顿馆"]],["4B-0006-06","4B/03/01","2012-03-03","2012-03-03","常规主线","现实主线","预算会梦睹白棺",["卡塞尔学院","诺顿馆","学院教堂"]],["4B-0006-07","4B/03/01","2012-03-03","2012-03-03","常规主线","现实主线","惊觉师兄蒸发路明非怒摔新会长",["诺顿馆","意大利"]],["4B-0006-08","4B/03/01","2012-03-03","2012-03-03","常规主线","现实主线","路明非拒洗脑释放君王威压",["卡塞尔学院","英灵殿","钟楼"]],["4B-0006-09","4B/03/02","2012-03-04","2012-03-04","常规主线","现实主线","普罗米修斯刑架苏醒迎黑衣来客",["卡塞尔学院"]],["4B-0007-08","4B/03/02","2012-03-04","2012-03-04","常规主线","历史往事","昂热禁闭室烹茶赠址放飞路明非",["卡塞尔学院"]],["4B-0007-01","4B/03/02","2012-03-10","2012-03-10","常规主线","现实主线","昂热游船会四元老提两会合并",["芝加哥"]],["4B-0007-02","4B/03/02","2012-03-10","2012-03-10","常规主线","现实主线","昂热隧道遇刺留诏",["芝加哥","芝加哥国际机场"]],["4B-0007-03","4B/03/02","2012-03-10","2012-03-10","常规主线","现实主线","芬格尔哈瓦那瞒账假意卖友",["古巴"]],["4B-0007-05","4B/03/02","2012-03-11","2012-03-11","常规主线","现实主线","诺诺跳崖潜海电询路明非变故",[]],["4B-0007-06","4B/03/02","2012-03-11","2012-03-11","常规主线","现实主线","浴缸暗战湿纱缠住师姐弟",[]],["4B-0007-07","4B/03/02","2012-03-11","2012-03-11","常规主线","现实主线","酒窖侧写初二操场惊撞尸衣魔",["仕兰中学"]],["4B-0007-09","4B/03/02","2012-03-11","2012-03-11","常规主线","现实主线","芬格尔砸晕诺诺劫走",[]],["4B-0008-01","4B/03/03","2012-03-12","2012-03-12","常规主线","现实主线","恺撒米兰祭亡母获知新娘离岛",["意大利"]],["4B-0008-02","4B/03/03","2012-03-12","2012-03-12","常规主线","现实主线","群青殿长老苏醒赐权卡予恺撒",["罗马"]],["4B-0008-03","4B/03/03","2012-03-12","2012-03-12","常规主线","现实主线","全息铁证坐实弑师盗骨",["卡塞尔学院","英灵殿"]],["4B-0008-04","4B/03/03","2012-03-12","2012-03-12","常规主线","现实主线","罗马金库尊神夺骨弗罗斯特殉难",["卡塞尔学院","英灵殿","罗马"]],["4B-0008-05","4B/03/03","2012-03-12","2012-03-12","常规主线","现实主线","格杀令表决平局恺撒突断网",["卡塞尔学院","英灵殿","罗马"]],["4B-0008-06","4B/03/03","2012-03-12","2012-03-12","常规主线","现实主线","帕西断网进言劝恺撒压低通缉令",["东京","罗马"]],["4B-0008-07","4B/03/04","2012-03-14","2012-03-14","常规主线","现实主线","华东高速激将留住准新娘",["上海"]],["4B-0008-08","4B/03/04","2012-03-14","2012-03-14","常规主线","现实主线","仕兰惊变浮夸城楼",["仕兰中学"]],["4B-0009-01","4B/03/04","2012-03-14","2012-03-14","常规主线","现实主线","校庆查红榜惊觉顶替师兄成一哥",["仕兰中学"]],["4B-0009-02","4B/03/04","2012-03-14","2012-03-14","常规主线","现实主线","校庆露台掷讲稿",["图书馆","仕兰中学"]],["4B-0009-03","4B/03/04","2012-03-14","2012-03-14","常规主线","现实主线","谢师宴叔叔醉认诺诺刺痛路明非",["丽晶酒店"]],["4B-0009-04","4B/03/04","2012-03-14","2012-03-14","常规主线","现实主线","天台斗牛推落魔鬼拒退休方案",["丽晶酒店"]],["4B-0009-05","4B/03/04","2012-03-14","2012-03-14","常规主线","现实主线","夜出老宅路口遇诺诺",[]],["4B-0009-06","4B/03/04","2012-03-14","2012-03-14","常规主线","现实主线","荒宅拼碎纸夜潜圣心院",[]],["4B-0009-07","4B/03/04","2012-03-14","2012-03-14","常规主线","现实主线","雨夜医院台阶诺诺许下寻人诺",[]],["4B-0009-08","4B/04/01","2012-03-15","2012-03-15","世界γ线_初入","世界γ线","弃退路闯零号高速",[]],["4B-0010-01","4B/04/01","2012-03-15","2012-03-15","世界γ线_初入","世界γ线","高架残车拔村雨直面奥丁",[]],["4B-0010-02","4B/04/01","2012-03-15","2012-03-15","世界γ线_初入","世界γ线","血印加持三言灵逼奥丁狂猎单挑",[]],["4B-0010-03","4B/04/01","2012-03-15","2012-03-15","世界γ线_初入","世界γ线","诺诺飞身撞开师弟替挡神矛",[]],["4B-0010-04","4B/04/01","2012-03-15","2012-03-15","世界γ线_初入","世界γ线","声控迈巴赫炸车冲入奥丁死城",[]],["4B-0010-05","4B/04/01","2012-03-15","2012-03-15","世界γ线_初入","世界γ线","坠彭罗斯死环获魔鬼回档",[]],["4B-0010-06","4B/04/02","2012-03-16","2012-03-16","世界γ线_初入","世界γ线","路鸣泽封口跨线死劫",["叔叔家"]],["4B-0010-07","4B/04/02","2012-03-16","2012-03-16","世界γ线_初入","世界γ线","路鸣泽天台揭秘三世界线死劫",[]],["4B-0010-08","4B/04/02","2012-03-16","2012-03-16","世界γ线_初入","世界γ线","七星塘夜酌揭十五岁鹿芒陨落谜",[]],["4B-0011-01","4B/04/02","2012-03-16","2012-03-16","世界γ线_初入","世界γ线","七星塘沙堤论鲁伯特之泪",[]],["4B-0011-02","4B/04/02","2012-03-16","2012-03-16","世界γ线_初入","世界γ线","路鸣泽沙堤造铁骑阻击跨海神国",[]],["4B-0011-03","4B/04/02","2012-03-16","2012-03-16","世界γ线_初入","世界γ线","躲玻璃书馆痛睹魔鬼戟战沉海",["图书馆"]],["4B-0011-04","4B/04/02","2012-03-16","2012-03-16","世界γ线_初入","世界γ线","路鸣泽染血砸巨镜",["图书馆"]],["4B-0011-05","4B/04/02","2012-03-16","2012-03-16","世界γ线_初入","世界γ线","普罗米修斯阁楼恺撒携酒问真相",["卡塞尔学院","学院教堂"]],["4B-0011-06","4B/04/03","2012-03-17","2012-03-17","世界γ线_初入","世界γ线","查出双半脑独立穿拘束衣留院",["市立第三医院"]],["4B-0011-07","4B/04/03","2012-03-17","2012-03-17","世界γ线_初入","世界γ线","魔鬼探病房论死神助入梦破局",["市立第三医院"]],["4B-0011-08","4B/04/03","2012-03-17","2012-03-17","世界γ线_初入","世界γ线","芬格尔激诺诺冒雨追查",["叔叔家"]],["4B-0011-09","4B/04/03","2012-03-22","2012-03-22","世界γ线_初入","世界γ线","诺诺持铂金名片访废厂查楚天骄",["寰亚集团"]],["4B-0012-01","4B/04/03","2012-03-22","2012-03-22","世界γ线_初入","世界γ线","诺诺侧写坠水刑梦遇地陷脱险",["寰亚集团","楚天骄宿舍"]],["4B-0012-05","4B/04/03","2012-03-23","2012-03-23","世界γ线_初入","世界γ线","新闻重播惊见奥丁斩机封城",["市立第三医院"]],["4B-0012-06","4B/04/04","2012-04-01","2012-04-01","世界γ线_初入","世界γ线","邵一峰携酒探底恺撒",["市立第三医院"]],["4B-0012-08","4B/04/04","2012-04-01","2012-04-01","世界γ线_初入","世界γ线","邵公子曲解傻猴",["市立第三医院"]],["4B-0012-09","4B/04/04","2012-04-01","2012-04-01","世界γ线_初入","世界γ线","闻傻猴表白诺诺逃入火锅店自责",["狐狸酒吧"]],["4B-0012-10","4B/04/04","2012-04-01","2012-04-01","世界γ线_初入","世界γ线","十七亿清债急调酒德麻衣入局",["市立第三医院","寰亚集团","伦敦","皮卡迪利广场"]],["4B-0012-11","4B/04/04","2012-04-02","2012-04-02","世界γ线_初入","世界γ线","三姝闹院摆校服宴",["市立第三医院","狐狸酒吧"]],["4B-0012-12","4B/04/04","2012-04-02","2012-04-02","世界γ线_初入","世界γ线","押名表骑三轮上高架夜闯寰亚厂",["狐狸酒吧","寰亚集团"]],["4B-0013-01","4B/04/04","2012-04-02","2012-04-02","世界γ线_初入","世界γ线","密室取军火别楚天骄全息残影",["寰亚集团","楚天骄密室"]],["4B-0013-02","4B/04/04","2012-04-02","2012-04-02","世界γ线_初入","世界γ线","诺诺夜店暗窥误会师弟心冷",["叔叔家","狐狸酒吧"]],["4B-0013-03","4B/04/04","2012-04-02","2012-04-02","世界γ线_初入","世界γ线","电话亭两秒掐线逼恺撒拔枪驰援",["中国","罗马"]],["4B-0013-04","4B/04/04","2012-04-02","2012-04-02","世界γ线_初入","世界γ线","阿巴斯借证赴华助友",["卡塞尔学院","安珀馆","狮心会馆"]],["4B-0013-05","4B/04/04","2012-04-02","2012-04-02","世界γ线_初入","世界γ线","凉亭雨别苏晓樯返院求睡针",["市立第三医院"]],["4B-0011-10","4B/04/05","2012-03-15","2012-03-15","读档循环_1","读档循环","γ之春首败回病房装疯骗睡针",["市立第三医院","高架桥"]],["4B-0011-11","4B/04/05","2012-03-15","2012-03-15","读档循环_1","读档循环","四十六轮鏖战诉水帘洞羁绊",["高架桥"]],["4B-0012-02","4B/04/05","2012-03-15","2012-03-15","读档循环_1","读档循环","讹来火箭筒破围屡炸膛",["高架桥"]],["4B-0012-03","4B/04/05","2012-03-15","2012-03-15","读档循环_1","读档循环","九十五轮摸暗桩掉钉弃局",["高架桥"]],["4B-0012-04","4B/04/05","2012-03-15","2012-03-15","读档循环_1","读档循环","时钟塔诀别彻悟百轮生死兄弟",[]],["4B-0013-07","4B/04/05","2012-03-15","2012-03-15","读档循环_1","读档循环","百零八轮斩双狼五分钟速通",["高架桥"]],["4B-0013-08","4B/04/05","2012-03-15","2012-03-15","读档循环_1","读档循环","终轮探密室背红线",["寰亚集团","楚天骄密室"]],["4B-0013-09","4B/04/05","2012-03-15","2012-03-15","读档循环_1","读档循环","河畔煎鹅肝认百零八号师姐共战",[]],["4B-0013-10","4B/04/06","2012-04-03","2012-04-03","循环后主线","世界γ线","西装三蹦子单骑破镜闯神国",["图书馆","市立第三医院"]],["4B-0013-11","4B/04/06","2012-04-03","2012-04-03","循环后主线","世界γ线","引爆百升汽油独屠英灵潮",["高架桥"]],["4B-0014-01","4B/04/06","2012-04-03","2012-04-03","循环后主线","世界γ线","芬格尔驾比亚迪撞飞骨刃救场",["市立第三医院","高架桥","伦敦"]],["4B-0014-02","4B/04/06","2012-04-03","2012-04-03","循环后主线","世界γ线","芬格尔与路明非驾装甲车冲奥丁",["高架桥"]],["4B-0014-03","4B/04/06","2012-04-03","2012-04-03","循环后主线","世界γ线","村雨破壁斩死侍替身",["高架桥"]],["4B-0014-04","4B/04/06","2012-04-03","2012-04-03","循环后主线","世界γ线","黑雪锁医院诺诺拔枪护苏小妍",[]],["4B-0014-05","4B/04/07","2012-04-03","2012-04-03","循环后主线","世界γ线","藏苏小妍入铅室诱奥丁",[]],["4B-0014-06","4B/04/07","2012-04-03","2012-04-03","循环后主线","世界γ线","魔鬼耗尽概念硬挡必死矛",["高架桥"]],["4B-0014-07","4B/04/07","2012-04-03","2012-04-03","循环后主线","世界γ线","路明非受矛穿心抹道标",[]],["4B-0014-08","4B/04/07","2012-04-03","2012-04-03","循环后主线","世界γ线","献尽残命黑翼君王终极合体",[]],["4B-0014-09","4B/04/07","2012-04-03","2012-04-03","循环后主线","世界γ线","黑鳞神魔碎马心获诺诺相认",[]],["4B-0014-10","4B/04/07","2012-04-03","2012-04-03","循环后主线","世界γ线","芬格尔挥黑焰村雨断高架",["高架桥"]]],"stages":{"0/01/01":["白帝城火祭篇","黑王陨落后的白帝血火"],"0/02/01":["哀悼之翼篇","汉堡雨夜开启受诅古棺"],"0/02/02":["哀悼之翼篇","苜蓿田最后的狮心会"],"0/03/01":["旧世纪屠龙暗影篇","从冰原封龙到废校樱雨"],"0/04/01":["冰海王座篇","黑天鹅港的囚童零号"],"0/04/02":["冰海王座篇","燃烧的圣诞夜"],"0/05/01":["雨落狂流之暗篇","群星未醒时的少年岁月"],"0/05/02":["雨落狂流之暗篇","格陵兰惨案后的古井锁鬼"],"0/05/03":["雨落狂流之暗篇","台风夜高架桥逆伐奥丁"],"1/01/01":["卡塞尔之门篇","丽晶酒店的一分半弃权"],"1/01/02":["卡塞尔之门篇","影城散场后的黑鹰直升机"],"1/02/01":["夔门青铜城篇","自由一日"],"1/02/02":["夔门青铜城篇","灵视考场外洞开的青铜城"],"1/02/03":["夔门青铜城篇","三峡水下死吻诀别"],"1/03/01":["星花坠落之夜篇","安珀馆舞会后的漫天星花"],"1/03/02":["星花坠落之夜篇","英灵殿双君焰对轰"],"1/03/03":["星花坠落之夜篇","钟楼偏枪难挽龙弟殉兄"],"1/04/01":["三峡除夕诛王篇","除夕重潜青铜龙墓"],"1/04/02":["三峡除夕诛王篇","首签魔鬼契约斩火王"],"2/01/01":["仕兰雨夜归人篇","十九岁生日的同学聚会"],"2/01/02":["仕兰雨夜归人篇","全网悬赏追索南站窃案"],"2/01/03":["仕兰雨夜归人篇","润德大厦顶层的炎魔刀舞"],"2/01/04":["仕兰雨夜归人篇","雨夜送别十七岁暗恋"],"2/02/01":["折翼的中庭之蛇篇","芝加哥车站初遇夏弥"],"2/02/02":["折翼的中庭之蛇篇","群龙盛宴一亿拍下七宗罪"],"2/02/03":["折翼的中庭之蛇篇","高空坠落的中庭之蛇"],"2/02/04":["折翼的中庭之蛇篇","地下冰窖惊现大地王踪"],"2/03/01":["京城猎龙迷局篇","湮没之井四方夜战"],"2/03/02":["京城猎龙迷局篇","英灵殿听证会绝地翻盘"],"2/03/03":["京城猎龙迷局篇","飞行龙巢夜航北京"],"2/03/04":["京城猎龙迷局篇","昆明湖水下拥吻订婚"],"2/04/01":["凡王之血必以剑终篇","幽灵地铁驶向第零站"],"2/04/02":["凡王之血必以剑终篇","三度暴血手刃夏弥"],"2/04/03":["凡王之血必以剑终篇","三喝撤销斩断湿婆业舞"],"2/04/04":["凡王之血必以剑终篇","悼亡日下午茶后的凛冬"],"3/01/01":["极渊高天原篇","日本海沟的古龙心跳"],"3/01/02":["极渊高天原篇","峡山大桥雨夜斩鬼"],"3/01/03":["极渊高天原篇","专机强降横滨遭通缉"],"3/01/04":["极渊高天原篇","极乐馆里的杨贵妃之舞"],"3/01/05":["极渊高天原篇","醒神寺滚水茶道试锋芒"],"3/01/06":["极渊高天原篇","蜘蛛切一刀镇新宿"],"3/01/07":["极渊高天原篇","须弥座集结前的格陵兰旧档"],"3/01/08":["极渊高天原篇","下潜八千米黑铁神葬所"],"3/01/09":["极渊高天原篇","君焰推进器冲出八千米深渊"],"3/02/01":["东京牛郎夜奔篇","庞贝跳伞示警神灾"],"3/02/02":["东京牛郎夜奔篇","落魄千鹤町圆厅盲战"],"3/02/03":["东京牛郎夜奔篇","火场痛失麻生真"],"3/02/04":["东京牛郎夜奔篇","玉藻前时间零折剑斩圣"],"3/02/05":["东京牛郎夜奔篇","新宿高天原全员晋升牛郎"],"3/02/06":["东京牛郎夜奔篇","红莲焚尽极乐馆"],"3/02/07":["东京牛郎夜奔篇","源氏重工暗室初见巫女"],"3/02/08":["东京牛郎夜奔篇","凭小黄鸭结盟绘梨衣突围"],"3/02/09":["东京牛郎夜奔篇","那落珈电梯井的正义朋友"],"3/02/10":["东京牛郎夜奔篇","雨夜拉面摊重逢影子天皇"],"3/02/11":["东京牛郎夜奔篇","雷夜共望粉紫天空树"],"3/02/12":["东京牛郎夜奔篇","银座歌舞伎座的凄艳古事记"],"3/03/01":["神国画卷崩裂篇","夜探鹿取赤鬼川"],"3/03/02":["神国画卷崩裂篇","浅草上上签后的荒唐家宴"],"3/03/03":["神国画卷崩裂篇","惠比寿窄巷浴血狂飙"],"3/03/04":["神国画卷崩裂篇","梅津寺町的温柔落日"],"3/03/05":["神国画卷崩裂篇","双魔伪史录音设杀局"],"3/03/06":["神国画卷崩裂篇","东京塔断电伏击王将"],"3/03/07":["神国画卷崩裂篇","樱坠东京塔"],"3/04/01":["红井樱落篇","赤鬼银池单骑守约还刀"],"3/04/02":["红井樱落篇","三千度银焰焚红井"],"3/04/03":["红井樱落篇","百米海啸吞没新宿夜"],"3/04/04":["红井樱落篇","风魔抱火殉沧海"],"3/04/05":["红井樱落篇","红井裂茧爬出八岐大蛇"],"3/04/06":["红井樱落篇","神社饮血化恶鬼碎颅"],"3/04/07":["红井樱落篇","海萤岛黑日化骨殉道"],"3/04/08":["红井樱落篇","红井抽血赫尔佐格登基白王"],"3/04/09":["红井樱落篇","三万米天谴轰葬新白王"],"4A/01/01":["极北旧约前史篇","莱茵核爆后的濠江赌局"],"4A/01/02":["极北旧约前史篇","橡林孤儿院至毕业传位"],"4A/02/01":["遗忘楚子航的世界篇","破冰船潜入阿瓦隆死战奥丁"],"4A/02/02":["遗忘楚子航的世界篇","全校抹除的狮心会长"],"4A/02/03":["遗忘楚子航的世界篇","淑媛岛酒窖劫走准新娘"],"4A/02/04":["遗忘楚子航的世界篇","白衣死神血洗罗马金库"],"4A/02/05":["遗忘楚子航的世界篇","五十周年校庆的错位红榜"],"4A/03/01":["百轮梦境追痕篇","夜探圣心医院初陷神枪局"],"4A/03/02":["百轮梦境追痕篇","书库碎镜自投三院入梦"],"4A/03/03":["百轮梦境追痕篇","四十七轮死磕破黑影"],"4A/03/04":["百轮梦境追痕篇","水镜斩客机封锁孤城"],"4A/03/05":["百轮梦境追痕篇","小天女签假条劫出疯人院"],"4A/04/01":["十号高架断桥篇","百零八轮探明猎人小屋"],"4A/04/02":["十号高架断桥篇","掘废墟披甲挥村雨斩替身"],"4A/04/03":["十号高架断桥篇","以心挡枪王降高架断桥"],"5A/01/01":["全球通缉亡命篇","全球通缉夜携师姐出逃"],"5A/01/02":["全球通缉亡命篇","摘除奥丁面具借羊群破围"],"5A/01/03":["全球通缉亡命篇","乌鸦苦肉计藏人入东京神社"],"5A/01/04":["全球通缉亡命篇","梆声引暴走重炮犁长街"],"5A/02/01":["东京港雨夜悲歌篇","捕鲸巨舰启航前夜"],"5A/02/02":["东京港雨夜悲歌篇","寿喜锅宴的三死绝地约"],"5A/02/03":["东京港雨夜悲歌篇","九六码头冷库血战"],"5A/02/04":["东京港雨夜悲歌篇","蒸汽室二段君焰败苏茜"],"5A/02/05":["东京港雨夜悲歌篇","东京长堤的血色黎明"],"5A/02/06":["东京港雨夜悲歌篇","冰海幽灵黑船撞舰"],"5A/02/07":["东京港雨夜悲歌篇","因陀罗雷剑斩海德拉"],"5A/03/01":["极夜鲸歌东行篇","莫斯科白桦林的枪声"],"5A/03/02":["极夜鲸歌东行篇","极夜冰原伴鲸歌"],"5A/03/03":["极夜鲸歌东行篇","西伯利亚防弹专列东行"],"5A/03/04":["极夜鲸歌东行篇","白抹香鲸碎冰护航"],"5A/03/05":["极夜鲸歌东行篇","零二三号聚变废城"],"5A/03/06":["极夜鲸歌东行篇","深洞残龙吐暴雪"],"5A/04/01":["西伯利亚避风港篇","地堡盛宴豪掷四亿金"],"5A/04/02":["西伯利亚避风港篇","核藤教堂的风琴杀局"],"5A/04/03":["西伯利亚避风港篇","龙蜘蛛破开血茧"],"5A/04/04":["西伯利亚避风港篇","快中子引爆堆芯沉城"],"5A/04/05":["西伯利亚避风港篇","风雪荒原驶来的驼鹿车"],"5A/04/06":["西伯利亚避风港篇","避风港地宫重逢双亲"],"5A/04/07":["西伯利亚避风港篇","水银池中钉着神枪的魔鬼"],"5A/04/08":["西伯利亚避风港篇","乔薇尼冰湖血雪劫子"],"5A/04/09":["西伯利亚避风港篇","银弹揭破昂热假死局"],"4B/01/01":["神门旧事篇","高更亲王号撞向神门"],"4B/02/01":["北极之墟篇","破冰船底舱的枯树活祭"],"4B/02/02":["北极之墟篇","亚瑟王八棺斩龙爪"],"4B/02/03":["北极之墟篇","天谴坠落卡塞尔"],"4B/02/04":["北极之墟篇","四度暴血耶梦加得夺舍"],"4B/02/05":["北极之墟篇","八棺钓蛟唤醒赤鳞龙躯"],"4B/02/06":["北极之墟篇","五千万吨氢弹重启世界"],"4B/03/01":["世界坍缩之春篇","人间蒸发的楚子航"],"4B/03/02":["世界坍缩之春篇","孤岛修道院酒窖劫婚"],"4B/03/03":["世界坍缩之春篇","群青殿苏醒的长老"],"4B/03/04":["世界坍缩之春篇","错位的五十周年校庆红榜"],"4B/04/01":["γ之春终极读档篇","零号高速上的挡矛死局"],"4B/04/02":["γ之春终极读档篇","天台道破三条世界线"],"4B/04/03":["γ之春终极读档篇","精神病院里的双半脑博弈"],"4B/04/04":["γ之春终极读档篇","狐狸酒吧的校服夜宴"],"4B/04/05":["γ之春终极读档篇","γ之春百零八轮速通"],"4B/04/06":["γ之春终极读档篇","骑三蹦子破镜斩假神"],"4B/04/07":["γ之春终极读档篇","王从天降斩断高架桥"]},"atlas":[["地球","","世界"],["北美洲","地球","北美"],["美国","北美洲","美利坚"],["伊利诺伊州","美国","伊州"],["芝加哥","伊利诺伊州","Chicago",[-87.63,41.88]],["芝加哥联合车站","芝加哥","芝加哥火车站|芝加哥站",[25,55]],["芝加哥国际机场","芝加哥","奥黑尔机场",[12,30]],["维达树海","伊利诺伊州","妖精海",[42,38]],["CC1000次列车","伊利诺伊州","CC1000|卡塞尔专列",[45,32]],["卡塞尔学院","伊利诺伊州","卡塞尔大学|卡塞尔校园|Cassell",[53,27]],["学院车站","卡塞尔学院","卡塞尔学院车站",[10,85]],["英灵殿","卡塞尔学院","英灵殿广场",[48,46]],["图书馆","卡塞尔学院","学院图书馆",[65,47]],["中央控制室","图书馆","中央控制大厅|控制中心",[66,20]],["冰窖","卡塞尔学院","地下冰窖",[52,55]],["钟楼","卡塞尔学院","守夜人小屋",[40,37]],["校长办公室","卡塞尔学院","昂热校长室|校长室",[22,18]],["集线器","校长办公室","地下主机房",[50,90]],["安珀馆","卡塞尔学院","学生会总部",[69,74]],["诺顿馆","卡塞尔学院","诺顿馆露台",[36,63]],["狮心会馆","卡塞尔学院","狮心会总部",[30,57]],["学生宿舍","卡塞尔学院","宿舍楼",[81,71]],["303宿舍","学生宿舍","303寝室",[45,41]],["304宿舍","学生宿舍","304寝室",[55,41]],["装备部实验室","卡塞尔学院","瓦特阿尔海姆",[16,66]],["执行部总部","卡塞尔学院","执行部办公室",[71,41]],["学院教堂","卡塞尔学院","卡塞尔教堂",[33,35]],["学院食堂","卡塞尔学院","学生餐厅",[75,68]],["游泳馆","卡塞尔学院","游泳课考场",[65,63]],["纽约","美国","纽约市",[-74.01,40.71]],["古巴","北美洲","古巴共和国",[-79.5,21.5]],["格陵兰","北美洲","格陵兰海域",[-42,72]],["亚洲","地球","亚细亚"],["中国","亚洲","中国境内"],["南方小城","中国","滨海小城|滨海城市|滨海市|南方故乡城市|故乡小城",[77,65]],["仕兰中学","南方小城","仕兰|仕兰学校",[28,51]],["丽晶酒店","南方小城","丽晶大酒店",[57,32]],["叔叔家","南方小城","路明非家|婶婶家",[40,60]],["万达影城","南方小城","万达电影院",[47,56]],["市立第三医院","南方小城","市三院",[64,37]],["狐狸酒吧","南方小城","狐狸小酒吧",[52,31]],["寰亚集团","南方小城","寰亚|寰亚集团办公楼",[15,82]],["楚天骄宿舍","寰亚集团","楚天骄单身宿舍",[30,62]],["楚天骄密室","寰亚集团","地下三层密室|寰亚地下三层|楚天骄的密室",[52,77],1],["高架桥","南方小城","城市高架|高架路",[68,48]],["零号高速","南方小城","零号高速公路",[78,45],1],["奥丁尼伯龙根","高架桥","奥丁的尼伯龙根|雨夜高架幻境",[51,45],1],["北京","中国","北京市",[116.41,39.9]],["北京地铁","北京","地铁一号线|北京地铁一号线",[45,55]],["西单大厦","北京","西单商场",[40,45]],["北京西郊地铁修理厂","北京","废弃地铁修理厂",[17,52]],["大地与山之王的尼伯龙根","北京地铁","北京尼伯龙根|北京地铁尼伯龙根|地铁尼伯龙根",[52,54],1],["幽灵列车","大地与山之王的尼伯龙根","幽灵地铁",[15,60],1],["废弃站台","大地与山之王的尼伯龙根","废弃月台",[24,64],1],["芬里厄巢穴","大地与山之王的尼伯龙根","芬里厄所在空间|芬里厄的巢穴",[82,26],1],["长江三峡","中国","三峡水库|三峡库区|三峡",[110.3,31]],["白帝城","长江三峡","夔门",[109.57,31.04]],["青铜城","长江三峡","水下青铜城|青铜与火之王宫殿",[46,76],1],["摩尼亚赫号","长江三峡","摩尼亚赫",[39,72]],["上海","中国","上海市",[121.47,31.23]],["香港","中国","香港岛",[114.17,22.32]],["澳门","中国","澳门半岛",[113.54,22.2]],["日本","亚洲","日本国"],["北海道","日本","北海道岛",[142.5,43.2]],["东京","日本","东京都|东京市",[139.69,35.69]],["新宿区","东京","新宿",[35,48]],["歌舞伎町","新宿区","歌舞伎町一番街",[47,62]],["高天原夜总会","歌舞伎町","高天原|高天原牛郎店|高天原俱乐部",[50,55]],["大海厅","高天原夜总会","高天原四楼|环形鱼缸大厅",[60,17]],["源氏重工","东京","源氏重工大厦|蛇岐八家本部",[62,54]],["源氏重工神社","源氏重工","源氏重工顶层神社",[51,14],1],["东京塔","东京","东京铁塔",[139.745,35.659]],["东京湾","日本","东京湾海域",[139.8,35.45]],["东京迪士尼乐园","日本","迪士尼乐园|迪士尼",[139.88,35.63]],["明治神宫","东京","明治神宮",[139.7,35.68]],["成田机场","日本","成田国际机场",[140.39,35.77]],["红井","日本","藏骸之井|藏骸井",[55,59],1],["京都","日本","京都市",[135.77,35.01]],["大阪","日本","大阪市",[135.5,34.69]],["富士山","日本","富士山麓",[138.73,35.36]],["俄罗斯","地球","俄罗斯联邦"],["西伯利亚","俄罗斯","西伯利亚地区",[99,62]],["黑天鹅港","西伯利亚","黑天鹅港基地",[57,12],1],["023号城","西伯利亚","零二三号城|023城",[41,28],1],["莫斯科","俄罗斯","莫斯科市",[37.62,55.75]],["欧洲","地球","欧陆"],["意大利","欧洲","意大利共和国"],["罗马","意大利","罗马市",[12.5,41.9]],["加图索家族庄园","意大利","加图索庄园",[38,32]],["罗马金库","罗马","罗马地下金库",[51,63],1],["英国","欧洲","英格兰"],["伦敦","英国","伦敦市",[-0.13,51.51]],["皮卡迪利广场","伦敦","皮卡迪利",[-0.134,51.51]],["法国","欧洲","法兰西"],["巴黎","法国","巴黎市",[2.35,48.86]],["德国","欧洲","德意志"],["卡塞尔庄园","德国","卡塞尔家族庄园",[55,45]],["北极圈","地球","北冰洋|极北冰海"],["北极之墟","北极圈","北极墟",[52,30],1],["太平洋","地球","太平洋海域"],["须弥座","太平洋","须弥座平台",[34,42]],["高天原海底古城","太平洋","高天原|高天原海床|海底高天原|高天原古城|高天原海底废墟",[38,55],1],["列宁号残骸","高天原海底古城","列宁号残骸",[48,56],1],["陆上高天原幻象","高天原海底古城","高天原|陆上高天原|高天原皇道幻象",[61,25],1],["迪里雅斯特号","太平洋","迪里雅斯特",[38,55]],["南极洲","地球","南极"],["非洲","地球","非洲大陆"],["大洋洲","地球","澳洲"],["南美洲","地球","南美"]],"order":{"0":["路明非/0/常态"],"1":["小钱形平次/3/常态","老林/5A/常态"],"2":["奥列夫/4B/常态","海狗爪子/4B/常态","张伯伦少校/5A/常态"],"3":["卡尔副部长/3/常态","杜登/5A/常态","宫本泽/3/常态","藤原勘助/3/常态"],"5":["路明非/2/常态","塞尔玛/1/常态","安德鲁·加图索/2/常态","布莱尔·比特纳/2/常态","卡尔副部长/3/峰值","安东/0/常态"],"6":["路明非/3/常态","帕西诺/1/常态","万博倩/2/常态","唐威/2/常态","长谷川义隆/3/常态","野田寿/3/常态","马克西姆/5A/常态"],"7":["曼斯·龙德施泰特/1/常态","索尼娅/5A/常态","瓦洛佳/5A/常态","甘贝特侯爵/0/常态","马耶克勋爵/0/常态","安东/0/峰值"],"8":["叶胜/1/常态","酒德亚纪/1/常态","曼斯·龙德施泰特/1/峰值","樱井小暮/3/常态","烟灰/0/常态"],"9":["宫本志雄/3/常态","风魔小太郎/3/常态","樱井七海/3/常态","龙马弦一郎/3/常态","夏洛子爵/0/常态"],"10":["舞王/4A/常态","爱德华/5A/常态","樱井明/3/峰值","初代星之玛利亚/4B/常态"],"11":["矢吹樱/3/峰值","风魔小太郎/3/峰值","樱井七海/5A/常态","夏洛子爵/0/峰值","赫尔薇尔/4B/常态","奥尔露恩/4B/常态","公猪尼奥/4B/常态","雪/5A/常态"],"12":["路明非/5A/常态","瑞吉蕾芙/4B/常态","兰斯洛特/5A/常态"],"13":["路山彦/0/常态","鬼/0/常态","藤原信之介/5A/常态","娜塔莎/5A/常态","维多利亚·斯诺顿/5A/峰值","公猪尼奥/4B/峰值","初代星之玛利亚/4B/峰值"],"14":["梅涅克·卡塞尔/0/常态","恺撒·加图索/2/峰值","兰斯洛特/5A/峰值","瑞吉蕾芙/4B/峰值","娜塔莎/5A/峰值","鬼/0/峰值","雪/5A/峰值"],"15":["楚子航/1/峰值","零/5A/峰值","路山彦/0/峰值","藤原信之介/5A/峰值"],"16":["楚子航/2/峰值","源稚生/3/常态","克里斯廷娜·卡巴耶娃/5A/常态"],"17":["上杉越/3/常态","路明非/1/峰值"],"18":["梅涅克·卡塞尔/0/峰值","源稚生/3/峰值","克里斯廷娜·卡巴耶娃/5A/峰值"],"19":["李雾月/0/常态","楚子航/3/峰值"],"20":["李雾月/0/峰值","利维坦/5A/常态"],"22":["上杉绘梨衣/3/峰值"],"24":["麦卡伦/4B/常态","芬里厄/2/常态"],"25":["麦卡伦/4B/峰值","路明非/5A/峰值"],"28":["芬里厄/2/峰值"],"29":["路明非/3/峰值","路明非/2/峰值"],"32":["路明非/4B/峰值","路明非/4A/峰值"]},"dual":["芬格尔·冯·弗林斯","亚历山大·布宁","赫尔佐格","诺玛","源稚女","夏弥","诺顿"]});
// 酒馆助手模块入口。仅使用宿主全局 z。每次生成的裁决与源聊天、目标消息、swipe 绑定。
const W = (() => {
  try {
    return window.parent?.document ? window.parent : window;
  } catch {
    return window;
  }
})();
function hostState() {
  const c = W.SillyTavern?.getContext?.() || {};
  const chat = c.chat || [],
    id = String(c.chatId || c.chat_id || '');
  let i = chat.length - 1;
  while (i >= 0 && (chat[i].is_user || chat[i].is_system)) i--;
  const key = i < 0 ? '' : JSON.stringify([id, i, chat[i].swipe_id ?? 0]);
  return { id, i, key };
}
function readStat(i) {
  if (i < 0) return;
  try {
    return getVariables({ type: 'message', message_id: i })?.stat_data;
  } catch {
    return;
  }
}
function startHost() {
  let gen = null,
    batch = null,
    lastFloor = '',
    lastSnapshot = null;
  const ev = window.tavern_events || W.tavern_events || {};
  const listen = (name, fn) => {
    if (name) eventOn(name, fn);
  };
  function reset() {
    gen = null;
    batch = null;
    dragon.endBatch();
    const h = hostState();
    lastSnapshot = readStat(h.i);
    lastFloor = lastSnapshot?.结算?.楼层 || '';
  }
  function prepareGeneration(type, opts, dry) {
    if (dry || opts?.dryRun || ['quiet', 'impersonate'].includes(type)) return;
    const h = hostState();
    const from = ['swipe', 'regenerate'].includes(type) ? h.i - 1 : h.i;
    let s;
    for (let i = from; i >= 0 && !s; i--) s = readStat(i);
    const lastText = W.SillyTavern?.getContext?.()?.chat?.findLast((m) => m.is_user)?.mes || '';
    gen = {
      chat: h.id,
      source: h.key,
      target: null,
      initialized: false,
      when: Date.now(),
      s,
      used: false,
      lastText,
    };
  }
  function inject(data, chat) {
    if (!gen || gen.used || data?.dryRun || !gen.s || gen.chat !== hostState().id || Date.now() - gen.when > 45000)
      return;
    if (chat ? !Array.isArray(data?.chat) : typeof data?.prompt !== 'string') return;
    if (!gen.initialized) {
      gen.verdict = dragon.duel(dragon.normalize(gen.s), Math.random, gen.lastText);
      gen.initialized = true;
    }
    if (!gen.verdict) return;
    const content = dragon.report(gen.verdict);
    if (chat) data.chat.splice(Math.max(0, data.chat.length - 1), 0, { role: 'system', content });
    else data.prompt += '\n' + content + '\n';
    gen.used = true;
  }
  const bind = () => {
    const h = hostState();
    if (gen && gen.chat === h.id && (!gen.target || gen.target === h.key)) gen.target = h.key;
    else if (gen?.target !== h.key) gen = null;
  };
  listen(ev.CHAT_CHANGED, reset);
  listen(ev.GENERATION_STARTED, prepareGeneration);
  listen(ev.CHAT_COMPLETION_PROMPT_READY, (d) => inject(d, true));
  listen(ev.GENERATE_AFTER_COMBINE_PROMPTS, (d) => inject(d, false));
  listen(ev.GENERATION_STOPPED, () => {
    gen = null;
  });
  listen(ev.MESSAGE_RECEIVED, bind);
  listen(ev.MESSAGE_SWIPED, bind);
  listen('mag_command_parsed_for_zod', (vars, cmds) => {
    const h = hostState();
    batch = {
      key: h.key,
      prev: vars?.stat_data ? JSON.parse(JSON.stringify(vars.stat_data)) : null,
      warnings: new Set(),
    };
    dragon.beginBatch(batch.prev, batch.warnings);
    if (Array.isArray(cmds))
      for (let i = cmds.length - 1; i >= 0; i--) {
        const cmd = cmds[i];
        const paths = cmd.type === 'move' ? cmd.args : cmd.args.slice(0, 1);
        if (paths.some((p) => /(?:^|[./["'])(?:__proto__|prototype|constructor)(?:$|[./\]"'])/.test(String(p))))
          cmds.splice(i, 1);
      }
  });
  // 辅助脚本初始化时会先补全默认字段。保存原始开局输入，区分玩家明确清空的装备与尚未指定的装备。
  const openings = new WeakMap();
  listen('mag_variable_initialized', (vars) => {
    if (vars && typeof vars === 'object') openings.set(vars, JSON.parse(JSON.stringify(vars.stat_data || {})));
  });
  registerMvuSchema(dragon.Schema);
  listen('mag_command_parsed_for_zod', () => dragon.endBatch());
  listen('mag_command_parsed_ended_for_zod', () => dragon.endBatch());
  listen('mag_variable_initialized', (vars) => {
    if (vars?.stat_data) {
      const raw = openings.get(vars) || vars.stat_data;
      vars.stat_data = raw.结算?.楼层 ? dragon.normalize(raw) : dragon.createGame(raw);
      openings.delete(vars);
    }
  });
  const hook = () => {
    listen(Mvu.events.VARIABLE_UPDATE_ENDED, (vars, before) => {
      const hadBatch = !!batch;
      const batchKey = batch?.key;
      const batchPrev = batch?.prev;
      const batchWarnings = batch?.warnings;
      dragon.endBatch();
      const h = hostState(),
        floor = batchKey || h.key;
      let prior = batchPrev || before?.stat_data;
      const active =
        gen &&
        gen.chat === h.id &&
        (gen.target === floor || (!gen.target && gen.source !== floor)) &&
        floor === h.key &&
        Date.now() - gen.when < 600000;
      if (!hadBatch && !active) {
        try {
          if (vars?.stat_data) {
            vars.stat_data = dragon.normalize(vars.stat_data);
            lastFloor = vars.stat_data.结算?.楼层 || floor;
            lastSnapshot = JSON.parse(JSON.stringify(vars.stat_data));
          }
        } catch (e) {
          console.error('[龙族变量] 直接写档归一化失败，恢复上次快照', e);
          if (prior) vars.stat_data = prior;
        } finally {
          batch = null;
        }
        return;
      }
      const repair = !!floor && !active && (floor === lastFloor || floor === prior?.结算?.楼层);
      if (repair && floor === lastFloor && lastSnapshot && prior?.结算?.楼层 !== floor) prior = lastSnapshot;
      try {
        vars.stat_data = dragon.settle(prior, vars.stat_data, {
          floor,
          repair,
          generating: !!active,
          verdict: active && gen.used ? gen.verdict : null,
          warnings: batchWarnings,
        });
        lastFloor = floor;
        lastSnapshot = JSON.parse(JSON.stringify(vars.stat_data));
        if (active) gen = null;
      } catch (e) {
        console.error('[龙族变量] 结算失败，恢复上次快照', e);
        if (prior) vars.stat_data = prior;
      } finally {
        batch = null;
      }
    });
  };
  reset();
  if (typeof Mvu !== 'undefined' && Mvu.events) hook();
  else waitGlobalInitialized('Mvu').then(hook);
  // 供显式修档、扩展和未来只读界面调用，不在窗口注册第二份存档。
  const api = Object.freeze({
    Schema: dragon.Schema,
    开局: dragon.createGame,
    注册扩展: dragon.registerExtension,
    战力定级: dragon.rank,
    档位锚点: dragon.powerAt,
    查看: (s) => dragon.projection(dragon.normalize(s), '读者'),
    地点库: () => JSON.parse(JSON.stringify(dragon.DB.atlas)),
    地图图层: (s) => dragon.mapLayers(dragon.normalize(s)),
    解析地点: (s, text) => dragon.locationOf(dragon.normalize(s), text),
    修档: (before, value) => dragon.settle(before, value, { repair: true, floor: before.结算.楼层 }),
    改写历史: (before, value, reason) => {
      if (typeof reason !== 'string' || !reason.trim()) throw TypeError('请明确改写缘由');
      const result = dragon.settle(before, value, { rewrite: true, repair: true, floor: before.结算.楼层 });
      result.结算.记录.push('历史改写 · ' + reason);
      return result;
    },
  });
  W.DragonVariables = api;
  if (typeof LZExtHostFactory !== 'undefined' && LZExtHostFactory && typeof LZExtHostFactory.createLZExtHost === 'function') {
    LZExtHostFactory.createLZExtHost({
      W,
      dragon,
      themeSandbox: typeof LZThemeSandbox !== 'undefined' ? LZThemeSandbox : null,
      hostZ: z,
      hostEventOn: typeof eventOn === 'function' ? eventOn : null,
      hostRegisterMvuSchema: typeof registerMvuSchema === 'function' ? registerMvuSchema : null,
      hostWaitGlobalInitialized: typeof waitGlobalInitialized === 'function' ? waitGlobalInitialized : null,
      hostGetVariables: typeof getVariables === 'function' ? getVariables : null,
      hostReplaceVariables: typeof replaceVariables === 'function' ? replaceVariables : null,
    });
  }
  window.addEventListener?.(
    'pagehide',
    () => {
      if (W.DragonVariables === api) delete W.DragonVariables;
    },
    { once: true },
  );
}
$(startHost);

// 龙族远程正文结束
