// 龙族远程正文 workshop.js 1.0.5
// 龙族创意工坊（迎着阳光盛大逃亡）卡内入口 1.0.0：由 创意工坊/site/entry/build.mjs 自动生成，连接 https://longzu.730107129.xyz
(() => {
'use strict';
// shared/longzu.js
const m_shared_longzu = (() => {
// 龙族Prime 角色卡专属领域规则（迎着阳光盛大逃亡 · 创意工坊三端共享：服务端 / 网页前端 / 卡内脚本 05）
// 涵盖：原版世界书四分类、受保护脚本与版本戳、96 条内置命格气运名单、言灵武备包、双主题沙盒常量与 15 张 4K 官方壁纸名录。

const ENTRY_SCRIPT = '龙族创意工坊';
const CORE_SCRIPTS = ['mvu', '龙族楼层', '龙族ZOD', '龙族剧情窗口', '龙族开局', '龙族状态栏', '龙族天机'];

const BUILTIN_CORES = ['前尘回响·唯君忘川', '前尘回响'];
const NO_CORE = '无核心';
const RESERVED_CORE_NAMES = new Set(['', NO_CORE, '无', ...BUILTIN_CORES]);

const BUILTIN_GFS = ['魔鬼交易厅'];
const NO_GF = '无金手指';
const RESERVED_GF_NAMES = new Set(['', NO_GF, '无', ...BUILTIN_GFS]);
const BUILTIN_GF_KEYS = new Set(['devil', 'devil-exchange', 'none']);

/** 原版内置 96 条龙族命格气运词条名（工坊新增气运不覆盖原版内置项） */
const BUILTIN_LUCK_LIST = [
  '黑王逆鳞', '零号共命', '白王圣血容器', '因果道标盲区', '炼金第七王国', '双生王座遗胤', '不朽活灵之心', '世界树之钥', '永燃黄金瞳', '言灵破界者',
  '狮心会遗风', '天演超算脑', '无言灵极境侧写', '皇血龙骨天成', '古龙血清适应体', '七宗罪择主', '尼伯龙根寻路人', '加图索黑金授信', '二天一流免许', '第五精神元素亲和',
  '冻土鲸歌眷顾', '青铜活灵共鸣', '3E灵视优等', '暴血控弦手', '执行部王牌嗅觉', '诺玛底层白名单', '装备部试作挚友', '夜雨高架车神', '高天原暗巷通', '心形刀流真传',
  '重狙鹰眼', '冰窖守密人', '老板的观察名单', '龙血高再生体', '深潜抗压体魄', '安珀馆交际名流', '残卷考据癖', '孤狼绝地反扑', '星际微操圣手', '新闻部狗仔人脉',
  '弗里嘉神射手', '古董黑市淘金客', '多语种通晓', '沉稳临界心防', '自由一日黑马', '卡塞尔奖学金得主', '炼金弹药调配师', '龙威耐受训练', '夜行潜踪步', '仕兰白月光气场',
  '西伯利亚抗寒体', '秘党世家旁支', '极东剑道根基', '战地急救能手', '直觉避祸', '深夜食堂厨艺', '敏锐夜视', '小金库积蓄', '守夜人水贴熟脸', '跑酷翻越老手',
  '扑克脸伪装', '酒量千杯不倒', '机械拆装巧手', '文学社笔杆子', '长跑耐力健将', '过目不忘路感', '冷笑话吐槽役', '幸运硬币', '动物亲和力', '睡眠质量极佳',
  '随身折叠黑伞', '早起晨练习惯', '旧书摊常客', '干净清秀皮囊', '摩托车骑手', '听音辨步', '便利店夜班经验', '泳池健将', '吉他弹唱小技', '收纳强迫症',
  '辣味耐受满分', '守时强迫感', '临界血限松动', '黄金瞳失控症', '龙文梦魇侵袭', '秘党听证重点观察', '猛鬼众悬赏名单', '血统饥渴躁动', '言灵反噬暗伤', '故人旧债缠身',
  '神格面具低语', '死侍化临界倒计', '昆古尼尔因果锁定', '圣骸寄生蚀心', '黑天鹅基因崩解', '四度暴血龙化劫',
];
const BUILTIN_LUCK_NAMES = new Set(BUILTIN_LUCK_LIST);

const LUCK_FORMAT = '龙族命格气运包';
const LUCK_FORMAT_ALT = 'longzu-luck-pack/v1';
const LUCK_TIERS = ['彩', '金', '红', '紫', '黄', '白', '厄', '绝'];
const LUCK_BAD_TIERS = new Set(['厄', '绝']);
const LUCK_CATEGORIES = ['命格', '血统', '机缘', '体质', '心性', '宿命', '劫数'];

const ARSENAL_FORMAT = '龙族言灵武备包';
const ARSENAL_FORMAT_ALT = 'longzu-arsenal-pack/v1';
const SPELL_LINEAGES = ['青铜与火', '海洋与水', '大地与山', '天空与风', '精神秘系', '黑王王权', '白王圣骸', '混血通系', '工坊言灵'];
const SPELL_DIRECTIONS = ['言灵威能', '速度机动', '近战搏杀', '防御再生', '精神与炼金', '战术素养'];
const WEAPON_CATEGORIES = ['冷兵器', '枪械火器', '炼金矩阵', '防护圣装', '战术奇物', '消耗弹药'];
const WEAPON_QUALITIES = ['常规制式', '精工特配', '高阶炼金', '七宗罪级', '神明炼金', '龙王权柄'];

const THEME_FORMAT = '龙族工坊主题包';
const THEME_FORMAT_ALT = 'longzu-theme-pack/v1';
const THEME_TARGETS = ['bar', 'prose'];
const THEME_ID_RE = /^[a-z0-9][a-z0-9_-]{1,31}$/;
const RESERVED_BAR_THEME_IDS = new Set(['dark', 'light', 'auto', 'default', 'native', 'cassell-dark', 'cassell-light']);
const RESERVED_PROSE_THEME_IDS = new Set(['ivory', 'minimal', 'prism', 'paper', 'light', 'dark', 'auto', 'default', 'native']);

const BAR_THEME_TOKENS = Object.freeze([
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

const PROSE_THEME_TOKENS = Object.freeze([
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

/** 迎着阳光盛大逃亡 · 内置 15 张 4K 龙族典藏壁纸名录 */
const OFFICIAL_WALLPAPERS = Object.freeze([
  { id: 'WP-01', file: 'WP-01_绘梨衣_汐月神枢.webp', character: '上杉绘梨衣', title: '汐月神枢', chronicle: 'V · 黑月之潮', mood: '深海神殿与银辉潮汐' },
  { id: 'WP-02', file: 'WP-02_绘梨衣_汐光绯梦.webp', character: '上杉绘梨衣', title: '汐光绯梦', chronicle: 'V · 黑月之潮', mood: '东京晴空与绯樱微光' },
  { id: 'WP-03', file: 'WP-03_绘梨衣_月读命.webp', character: '上杉绘梨衣', title: '月读命', chronicle: 'V · 黑月之潮', mood: '红井白沙与残月孤影' },
  { id: 'WP-04', file: 'WP-04_绘梨衣_红白巫女.webp', character: '上杉绘梨衣', title: '红白巫女', chronicle: 'V · 黑月之潮', mood: '源氏重工神乐庭院' },
  { id: 'WP-05', file: 'WP-05_夏弥_仕兰蝶语.webp', character: '夏弥', title: '仕兰蝶语', chronicle: 'IV · 悼亡者之瞳', mood: '盛夏梧桐与透明蝶翼' },
  { id: 'WP-06', file: 'WP-06_夏弥_溯梦童心.webp', character: '夏弥', title: '溯梦童心', chronicle: 'IV · 悼亡者之瞳', mood: '过山车落日与金色摩天轮' },
  { id: 'WP-07', file: 'WP-07_诺诺_哥特彩窗.webp', character: '陈墨瞳', title: '哥特彩窗', chronicle: 'VI · 奥丁之渊', mood: '安珀馆暗红彩绘琉璃' },
  { id: 'WP-08', file: 'WP-08_诺诺_暮夜鸢尾.webp', character: '陈墨瞳', title: '暮夜鸢尾', chronicle: 'III · 火之晨曦', mood: '法拉利疾驰夜雨公路' },
  { id: 'WP-09', file: 'WP-09_樱井小暮_彼岸红莲.webp', character: '樱井小暮', title: '彼岸红莲', chronicle: 'V · 黑月之潮', mood: '高天原极夜绯红灯影' },
  { id: 'WP-10', file: 'WP-10_酒德麻衣_龙刃绯焰.webp', character: '酒德麻衣', title: '龙刃绯焰', chronicle: 'VIII · 世界的重启', mood: '冥照潜行与太刀烈焰' },
  { id: 'WP-11', file: 'WP-11_苏恩曦_风雨潮夜.webp', character: '苏恩曦', title: '风雨潮夜', chronicle: 'VII · 悼亡者归来', mood: '幕后金算盘与摩天楼雨幕' },
  { id: 'WP-12', file: 'WP-12_苏茜_剑御凌空.webp', character: '苏茜', title: '剑御凌空', chronicle: 'VII · 悼亡者归来', mood: '狮心会天台冷月狙击' },
  { id: 'WP-13', file: 'WP-13_皇女零_圣夜颂歌.webp', character: '零', title: '圣夜颂歌', chronicle: 'II · 冰海王座', mood: '黑天鹅港极光冰晶舞池' },
  { id: 'WP-14', file: 'WP-14_乔薇尼_命理变奏.webp', character: '乔薇尼', title: '命理变奏', chronicle: 'I · 哀悼之翼', mood: '西伯利亚列车旧梦琴音' },
  { id: 'WP-15', file: 'WP-15_辉夜姬_折扇神乐.webp', character: '辉夜姬', title: '折扇神乐', chronicle: 'V · 黑月之潮', mood: '岩流研究所古玉主机幻境' },
]);

const CHAPTER_TITLES = Object.freeze({
  ch1_mourning: 'I · 哀悼之翼（前史西线）',
  ch2_ice: 'II · 冰海王座（前史北线）',
  ch3_dawn: 'III · 火之晨曦（龙一）',
  ch4_mourners: 'IV · 悼亡者之瞳（龙二）',
  ch5_tide: 'V · 黑月之潮（龙三）',
  ch6_odin: 'VI · 奥丁之渊（龙四·旧版线）',
  ch7_return: 'VII · 悼亡者归来（龙五·旧版线）',
  ch8_reboot: 'VIII · 世界的重启（新龙四·重启线）',
});

const PERSON = /·卷(0|1|2|3|4A|5A|4B)$/u;
const PERSON_INDEX = /^卷(0|1|2|3|4A|5A|4B)人物总览$/u;
const ACT = /篇·第[零一二三四五六七八九十百\d]+幕\s/u;
const PLOT_INDEX = /^第(0|1|2|3|4A|5A|4B)卷 剧情篇章$/u;
const PLOT_NAMES = new Set(['剧情索引开始', '剧情索引结束', '原著指导开始', '原著指导结束']);
const WORLD = /^世界观·/u;

const CORE_ENTRY_RE = /^(\[mvu_update\])?\s*叙事核心·([^·\r\n]+(?:·唯君忘川)?)·(设定|审查|变量更新规则|.+)$/u;
const GF_ENTRY_RE = /^(\[mvu_update\])?\s*金手指·([^·\r\n]+)·(设定|变量更新规则|.+)$/u;
const EXT_ID_RE = /^[^\s/\\]{1,28}$/u;

function parseCoreEntryName(name) {
  const s = String(name ?? '').trim();
  const mvu = s.startsWith('[mvu_update]');
  const body = mvu ? s.slice('[mvu_update]'.length).trim() : s;
  if (!body.startsWith('叙事核心·')) return null;
  const rest = body.slice('叙事核心·'.length);
  const lastDot = rest.lastIndexOf('·');
  if (lastDot <= 0 || lastDot >= rest.length - 1) return null;
  return { id: rest.slice(0, lastDot).trim(), slot: rest.slice(lastDot + 1).trim(), mvu };
}

function parseGfEntryName(name) {
  const s = String(name ?? '').trim();
  const mvu = s.startsWith('[mvu_update]');
  const body = mvu ? s.slice('[mvu_update]'.length).trim() : s;
  if (!body.startsWith('金手指·')) return null;
  const rest = body.slice('金手指·'.length);
  const lastDot = rest.lastIndexOf('·');
  if (lastDot <= 0 || lastDot >= rest.length - 1) return null;
  return { id: rest.slice(0, lastDot).trim(), slot: rest.slice(lastDot + 1).trim(), mvu };
}

function isManagedExtEntry(name) {
  return Boolean(parseCoreEntryName(name) || parseGfEntryName(name));
}

const CATEGORIES = ['人物', '剧情', '世界观', '其他'];

function categorize(name) {
  const n = String(name ?? '');
  if (WORLD.test(n)) return '世界观';
  if (PERSON.test(n) || PERSON_INDEX.test(n)) return '人物';
  if (ACT.test(n) || PLOT_INDEX.test(n) || PLOT_NAMES.has(n)) return '剧情';
  return '其他';
}

function replaceOnly(entryName) {
  const n = String(entryName ?? '');
  return ACT.test(n) || PLOT_INDEX.test(n) || WORLD.test(n) || isManagedExtEntry(n);
}

function isCoreScript(name) {
  const n = String(name ?? '');
  return (
    CORE_SCRIPTS.includes(n) ||
    n === '龙族核心·前尘回响' ||
    n === '龙族金手指·魔鬼交易厅' ||
    BUILTIN_CORES.some(c => n === `龙族核心·${c}`) ||
    BUILTIN_GFS.some(g => n === `龙族金手指·${g}`)
  );
}

const SPOOF_CHARS = /[\s\u0000-\u001F\u007F-\u009F\u00AD\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\u3000\uFEFF]+/gu;
const cleanProtectedName = name => String(name ?? '').replace(SPOOF_CHARS, '');

const isEntryScript = name => cleanProtectedName(name) === ENTRY_SCRIPT;

const BOOK_STAMP = '龙族世界书版本';
const isBookStamp = name => cleanProtectedName(name) === BOOK_STAMP;

const avatarKey = (全名, 变体) => `${String(全名 ?? '').trim()}|${String(变体 ?? '').trim()}`;

/** 开局秘档检查：严格保留玩家万字长文零截断（放宽至 4 MB 上限，与 开局/建档.js createDragonSaveStore 对齐） */
const SAVE_FORMAT = '龙族开局存档';
const SAVE_DRAFT_MAX = 4 * 1024 * 1024;

function checkDraft(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return '存档里没有有效的龙族建档草稿';
  let text;
  try {
    text = JSON.stringify(d);
  } catch {
    return '存档草稿无法序列化读取';
  }
  if (text.length > SAVE_DRAFT_MAX) return '存档体积超过 4 MB 上限';
  if (d.纪章 != null && d.纪章 !== '' && !Object.prototype.hasOwnProperty.call(CHAPTER_TITLES, String(d.纪章))) {
    return `存档里的纪章标识无效：${String(d.纪章).slice(0, 24)}`;
  }
  return null;
}

function saveSummary(d) {
  const s = d && typeof d === 'object' ? d : {};
  const mode = s.扮演模式 === '原作角色' ? '原作角色' : '自创角色';
  const name = String((mode === '原作角色' ? s.原作ID : s.姓名) || '').slice(0, 40) || '未命名专员';
  const chKey = String(s.纪章 || 'ch3_dawn');
  const chTitle = CHAPTER_TITLES[chKey] || '未指定纪章';
  const species = typeof s.种属 === 'string' ? s.种属 : '混血种';
  const grade = typeof s.评级 === 'string' ? s.评级 : 'B';
  const spellNames = Array.isArray(s.言灵)
    ? s.言灵.map(x => (typeof x === 'string' ? x : x?.名称)).filter(Boolean).slice(0, 4)
    : s.言灵 && typeof s.言灵 === 'object'
      ? Object.keys(s.言灵).slice(0, 4)
      : [];
  return {
    纪章: chKey,
    纪章名: chTitle,
    姓名: name,
    模式: mode,
    来历: typeof s.来历 === 'string' ? s.来历 : '原住民',
    血统: `${species} · ${grade}级`,
    言灵: spellNames.join(' / '),
    核心: typeof s.叙事核心 === 'string' ? s.叙事核心 : '',
    金手指: typeof s.金手指 === 'string' ? s.金手指 : '',
  };
}

function luckSummary(data) {
  const d = data && typeof data === 'object' ? data : {};
  const list = Array.isArray(d.词条) ? d.词条 : [];
  const tiers = {};
  for (const t of LUCK_TIERS) tiers[t] = 0;
  for (const it of list) {
    if (it && tiers[it.品阶] !== undefined) tiers[it.品阶]++;
  }
  return {
    包名: String(d.包名 ?? d.名称 ?? '').slice(0, 36) || '未命名命格包',
    count: list.length,
    tiers,
    preview: list.slice(0, 8).map(it => ({
      名称: String(it?.名称 ?? ''),
      品阶: String(it?.品阶 ?? '紫'),
      类别: String(it?.类别 ?? '命格'),
      效果: String(it?.效果 ?? '').slice(0, 88),
    })),
  };
}

function arsenalSummary(data) {
  const d = data && typeof data === 'object' ? data : {};
  const spells = Array.isArray(d.言灵) ? d.言灵 : [];
  const weapons = Array.isArray(d.装备) ? d.装备 : [];
  return {
    包名: String(d.包名 ?? d.名称 ?? '').slice(0, 36) || '未命名言灵武备包',
    spellCount: spells.length,
    weaponCount: weapons.length,
    count: spells.length + weapons.length,
    previewSpells: spells.slice(0, 5).map(s => ({
      名称: String(s?.名称 ?? ''),
      序列: s?.序列 ?? null,
      王系: String(s?.王系 ?? '工坊言灵'),
      高危: Boolean(s?.高危),
      效果: String(s?.效果 ?? '').slice(0, 80),
    })),
    previewWeapons: weapons.slice(0, 5).map(w => ({
      名称: String(w?.名称 ?? ''),
      类别: String(w?.类别 ?? '冷兵器'),
      品质: String(w?.品质 ?? '高阶炼金'),
      倍率: Number(w?.倍率) || 1.15,
      附加效果: String(w?.附加效果 ?? '').slice(0, 80),
    })),
  };
}

function themeSummary(data) {
  const d = data && typeof data === 'object' ? data : {};
  const target = d.target === 'prose' || d.target === 'prose-theme' ? 'prose' : 'bar';
  const tokens = d.tokens && typeof d.tokens === 'object' ? d.tokens : {};
  const rawSwatches = [d.swatch, ...Object.values(tokens)]
    .map(v => String(v || '').trim())
    .filter(v => /^#[0-9a-fA-F]{3,8}$|^rgba?\(/.test(v));
  const swatches = [...new Set(rawSwatches)].slice(0, 6);
  const polarity = d.polarity === 'light' || d.polarity === 'dark'
    ? d.polarity
    : d.base === 'dark'
      ? 'dark'
      : d.base === 'light' || d.base === 'paper'
        ? 'light'
        : target === 'prose'
          ? 'light'
          : 'dark';
  return {
    target,
    targetLabel: target === 'bar' ? '状态栏主题' : '正文阅读美化',
    id: String(d.id ?? ''),
    name: String(d.name ?? d.名称 ?? d.id ?? '未命名主题'),
    polarity,
    base: String(d.base ?? polarity),
    desc: String(d.desc ?? d.简介 ?? ''),
    tokenCount: Object.keys(tokens).length,
    hasCss: Boolean(String(d.scopedCss ?? '').trim()),
    swatches,
  };
}
return { ENTRY_SCRIPT, CORE_SCRIPTS, BUILTIN_CORES, NO_CORE, RESERVED_CORE_NAMES, BUILTIN_GFS, NO_GF, RESERVED_GF_NAMES, BUILTIN_GF_KEYS, BUILTIN_LUCK_LIST, BUILTIN_LUCK_NAMES, LUCK_FORMAT, LUCK_FORMAT_ALT, LUCK_TIERS, LUCK_BAD_TIERS, LUCK_CATEGORIES, ARSENAL_FORMAT, ARSENAL_FORMAT_ALT, SPELL_LINEAGES, SPELL_DIRECTIONS, WEAPON_CATEGORIES, WEAPON_QUALITIES, THEME_FORMAT, THEME_FORMAT_ALT, THEME_TARGETS, THEME_ID_RE, RESERVED_BAR_THEME_IDS, RESERVED_PROSE_THEME_IDS, BAR_THEME_TOKENS, PROSE_THEME_TOKENS, OFFICIAL_WALLPAPERS, CHAPTER_TITLES, EXT_ID_RE, parseCoreEntryName, parseGfEntryName, isManagedExtEntry, CATEGORIES, categorize, replaceOnly, isCoreScript, isEntryScript, BOOK_STAMP, isBookStamp, avatarKey, SAVE_FORMAT, SAVE_DRAFT_MAX, checkDraft, saveSummary, luckSummary, arsenalSummary, themeSummary };
})();

// shared/parts.js
const m_shared_parts = (() => {
// 迎着阳光盛大逃亡 · 部件统一规范化与确定性哈希（服务端 / 网页前端 / 卡内入口 05 三端共用）
// 覆盖 8 大底层部件：entry（世界书条目）、regex（局部正则）、script（角色脚本）、avatar（头像/壁纸图像）、
// save（龙族开局秘档）、luck（命格气运包）、arsenal（言灵与炼金武备包）、theme（状态栏/正文美化沙盒主题包）。
// 严格遵守创作文本零截断红线：所有简介、效果、代价、背景、附加效果等自由文本均不设短字数截断！
const {
  ARSENAL_FORMAT,
  BAR_THEME_TOKENS,
  BUILTIN_LUCK_NAMES,
  LUCK_BAD_TIERS,
  LUCK_CATEGORIES,
  LUCK_TIERS,
  PROSE_THEME_TOKENS,
  RESERVED_BAR_THEME_IDS,
  RESERVED_PROSE_THEME_IDS,
  SPELL_DIRECTIONS,
  SPELL_LINEAGES,
  THEME_ID_RE,
  WEAPON_CATEGORIES,
  WEAPON_QUALITIES,
  checkDraft,
} = m_shared_longzu;
const BAR_TOKEN_SET = new Set(BAR_THEME_TOKENS);
const PROSE_TOKEN_SET = new Set(PROSE_THEME_TOKENS);

const LOGIC = ['and_any', 'not_all', 'not_any', 'and_all'];
const POSITION = [
  'before_character_definition',
  'after_character_definition',
  'before_author_note',
  'after_author_note',
  'at_depth',
  'before_example_messages',
  'after_example_messages',
  'outlet',
];
const ROLE = ['system', 'user', 'assistant'];
const KINDS = ['entry', 'regex', 'script', 'avatar', 'save', 'luck', 'arsenal', 'theme'];
const OPS = ['add', 'replace', 'disable'];
const KIND_OPS = {
  entry: OPS,
  regex: OPS,
  script: OPS,
  avatar: ['add', 'replace'],
  save: ['add'],
  luck: ['add'],
  arsenal: ['add'],
  theme: ['add'],
};

const LIMITS = {
  name: 200,
  keys: 500,
  entryContent: 10_000_000,
  regexFind: 200_000,
  regexReplace: 20_000_000,
  scriptContent: 100_000_000,
  scriptData: 10_000_000,
  greeting: 2_000_000,
  freeText: 2_000_000,
  luckItems: 300,
  arsenalItems: 500,
  themeCss: 250_000,
};

class PartError extends Error {}

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const charLen = s => [...String(s ?? '')].length;

function int(v, min, max, fallback) {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
}

const positiveOrNull = v => {
  const n = int(v, 0, 1_000_000, 0);
  return n > 0 ? n : null;
};

function text(v, max, what) {
  const s = v == null ? '' : typeof v === 'string' ? v : String(v);
  if (s.length > max) throw new PartError(`${what}超过安全字节上限（${s.length} 字）`);
  return s;
}

/** 自由创作多行文本：去除危险控制符与双向伪装符，保留完整长文换行，绝不设短字数截断 */
function cleanFreeText(v, required, what) {
  const s = text(v, LIMITS.freeText, what)
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '')
    .trim();
  if (required && !s) throw new PartError(`${what}不能为空`);
  return s;
}

function oneLine(v, max) {
  return String(v ?? '')
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function cleanBoundedIdent(v, min, max, what) {
  if (typeof v !== 'string' && typeof v !== 'number') {
    if (min > 0) throw new PartError(`${what}不能为空`);
    return '';
  }
  const s = String(v)
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const len = charLen(s);
  if (len < min) throw new PartError(`${what}不能为空`);
  if (len > max) throw new PartError(`${what}标识名过长（上限 ${max} 字）`);
  return s;
}

function parseRegexKey(input) {
  const match = input.match(/^\/([\w\W]+?)\/([gimsuy]*)$/);
  if (!match) return null;
  let [, pattern, flags] = match;
  if (pattern.match(/(^|[^\\])\//)) return null;
  pattern = pattern.replace('\\/', '/');
  try {
    return new RegExp(pattern, flags);
  } catch {
    return null;
  }
}

const keyList = v =>
  (Array.isArray(v) ? v : [])
    .map(k => {
      if (k instanceof RegExp) return String(k);
      const s = String(k ?? '');
      const re = parseRegexKey(s);
      return re ? String(re) : s;
    })
    .filter(k => k.trim())
    .slice(0, LIMITS.keys);

const ENTRY_EXTRA_DEFAULTS = {
  addMemo: true,
  matchPersonaDescription: false,
  matchCharacterDescription: false,
  matchCharacterPersonality: false,
  matchCharacterDepthPrompt: false,
  matchScenario: false,
  matchCreatorNotes: false,
  group: '',
  groupOverride: false,
  groupWeight: 100,
  caseSensitive: null,
  matchWholeWords: null,
  useGroupScoring: null,
  automationId: '',
  ignoreBudget: false,
  outletName: '',
  triggers: [],
  characterFilter: { isExclude: false, names: [], tags: [] },
};

const strList = (v, max) => (Array.isArray(v) ? v : []).map(x => String(x ?? '')).filter(Boolean).slice(0, max);

function normalizeExtras(e) {
  const out = {};
  for (const [k, d] of Object.entries(ENTRY_EXTRA_DEFAULTS)) {
    const v = e[k];
    if (k === 'characterFilter') {
      const cf = isObj(v) ? v : {};
      out[k] = { isExclude: !!cf.isExclude, names: strList(cf.names, 200), tags: strList(cf.tags, 200) };
    } else if (k === 'triggers') {
      out[k] = strList(v, 20);
    } else if (k === 'groupWeight') {
      out[k] = int(v, 0, 1_000_000, d);
    } else if (typeof d === 'string') {
      out[k] = v == null ? d : String(v).slice(0, 1000);
    } else if (d === null) {
      out[k] = v === true ? true : v === false ? false : null;
    } else {
      out[k] = v == null ? d : !!v;
    }
  }
  return out;
}

function advancedSettingsUsed(entry) {
  return Object.entries(ENTRY_EXTRA_DEFAULTS)
    .filter(([k, d]) => {
      if (k === 'addMemo') return false;
      if (d === null) return entry[k] === true;
      return stableStringify(entry[k]) !== stableStringify(d);
    })
    .map(([k]) => k);
}

function normalizeEntry(e) {
  if (!isObj(e)) throw new PartError('条目格式不对');
  const s = isObj(e.strategy) ? e.strategy : {};
  const second = isObj(s.keys_secondary) ? s.keys_secondary : {};
  const p = isObj(e.position) ? e.position : {};
  const r = isObj(e.recursion) ? e.recursion : {};
  const f = isObj(e.effect) ? e.effect : {};
  const content = text(e.content, LIMITS.entryContent, '条目内容');
  return {
    ...normalizeExtras(e),
    name: oneLine(e.name, LIMITS.name) || oneLine(content, 24) || '未命名条目',
    enabled: e.enabled !== false,
    strategy: {
      type: ['constant', 'selective', 'vectorized'].includes(s.type) ? s.type : 'selective',
      keys: keyList(s.keys),
      keys_secondary: { logic: LOGIC.includes(second.logic) ? second.logic : 'and_any', keys: keyList(second.keys) },
      scan_depth: s.scan_depth == null || s.scan_depth === 'same_as_global' ? 'same_as_global' : int(s.scan_depth, 0, 1000, 'same_as_global'),
    },
    position: {
      type: POSITION.includes(p.type) ? p.type : 'before_character_definition',
      role: ROLE.includes(p.role) ? p.role : 'system',
      depth: int(p.depth, 0, 10_000, 4),
      order: int(p.order, -1_000_000, 1_000_000, 100),
    },
    content,
    probability: int(e.probability, 0, 100, 100),
    recursion: {
      prevent_incoming: !!r.prevent_incoming,
      prevent_outgoing: !!r.prevent_outgoing,
      delay_until: r.delay_until == null || r.delay_until === false ? null : int(r.delay_until, 1, 100, 1),
    },
    effect: { sticky: positiveOrNull(f.sticky), cooldown: positiveOrNull(f.cooldown), delay: positiveOrNull(f.delay) },
  };
}

function normalizeRegex(r) {
  if (!isObj(r)) throw new PartError('正则格式不对');
  const src = isObj(r.source) ? r.source : { ai_output: true };
  const dst = isObj(r.destination) ? r.destination : { display: false, prompt: false };
  const depth = v => (v == null || v === '' ? null : int(v, -1, 1_000_000, null));
  return {
    id: typeof r.id === 'string' && r.id.trim() ? oneLine(r.id, 100) : null,
    script_name: oneLine(r.script_name, LIMITS.name) || '未命名正则',
    enabled: r.enabled !== false,
    find_regex: text(r.find_regex, LIMITS.regexFind, '查找的正则'),
    replace_string: text(r.replace_string, LIMITS.regexReplace, '替换内容'),
    trim_strings: (Array.isArray(r.trim_strings) ? r.trim_strings : []).map(String).filter(Boolean).slice(0, 100),
    source: {
      user_input: !!src.user_input,
      ai_output: !!src.ai_output,
      slash_command: !!src.slash_command,
      world_info: !!src.world_info,
      reasoning: !!src.reasoning,
    },
    destination: { display: !!dst.display, prompt: !!dst.prompt },
    run_on_edit: !!r.run_on_edit,
    min_depth: depth(r.min_depth),
    max_depth: depth(r.max_depth),
  };
}

function normalizeScript(s) {
  if (!isObj(s)) throw new PartError('脚本格式不对');
  const button = isObj(s.button) ? s.button : {};
  const data = isObj(s.data) ? s.data : {};
  if (JSON.stringify(data).length > LIMITS.scriptData) throw new PartError('脚本自带的数据太大了');
  return {
    type: 'script',
    enabled: s.enabled !== false,
    name: oneLine(s.name, LIMITS.name) || '未命名脚本',
    id: typeof s.id === 'string' && s.id.trim() ? oneLine(s.id, 100) : null,
    content: text(s.content, LIMITS.scriptContent, '脚本内容'),
    info: text(s.info, 200_000, '脚本说明'),
    button: {
      enabled: button.enabled !== false,
      buttons: (Array.isArray(button.buttons) ? button.buttons : [])
        .filter(isObj)
        .map(b => ({ name: oneLine(b.name, 100), visible: b.visible !== false }))
        .filter(b => b.name)
        .slice(0, 50),
    },
    data,
    export_with: { data: s.export_with?.data !== false, button: s.export_with?.button !== false },
  };
}

function normalizeGreeting(g) {
  return text(typeof g === 'string' ? g : g?.text, LIMITS.greeting, '开场白');
}

function normalizeAvatar(a) {
  if (!isObj(a)) throw new PartError('图像部件格式不对');
  const 全名 = oneLine(a.全名, 60);
  if (!全名) throw new PartError('图像要填写角色名或壁纸标题');
  const 图 = String(a.图 ?? '').toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(图)) throw new PartError(`「${全名}」的图片尚未上传成功`);
  return { 全名, 变体: oneLine(a.变体, 32), 图 };
}

function normalizeSave(s) {
  if (!isObj(s)) throw new PartError('存档格式不对');
  const bad = checkDraft(s.草稿);
  if (bad) throw new PartError(bad);
  return { 名: oneLine(s.名, 60) || '未命名秘档', 草稿: JSON.parse(JSON.stringify(s.草稿)) };
}

// ────────────── 命格气运包（零字数截断，对齐 命格气运库.js） ──────────────

function normalizeLuckItem(raw, idx = 0) {
  const where = `第 ${idx + 1} 条命格气运`;
  if (!isObj(raw)) throw new PartError(`${where}格式不对`);
  const 名称 = cleanBoundedIdent(raw.名称, 1, 20, `${where}的名称`);
  if (/[\s/\\]/u.test(名称)) throw new PartError(`命格词条「${名称}」不能包含空格或斜杠`);
  if (BUILTIN_LUCK_NAMES.has(名称)) {
    throw new PartError(`命格词条「${名称}」与龙族Prime内置的 ${BUILTIN_LUCK_NAMES.size} 条命格重名，请换一个名称`);
  }
  const 品阶 = String(raw.品阶 ?? '紫').trim();
  if (!LUCK_TIERS.includes(品阶)) {
    throw new PartError(`命格词条「${名称}」的品阶「${品阶}」无效，可选：${LUCK_TIERS.join('、')}`);
  }
  const 类别 = String(raw.类别 ?? '命格').trim();
  if (!LUCK_CATEGORIES.includes(类别)) {
    throw new PartError(`命格词条「${名称}」的类别「${类别}」无效，可选：${LUCK_CATEGORIES.join('、')}`);
  }
  const isBad = LUCK_BAD_TIERS.has(品阶);
  const 效果 = cleanFreeText(raw.效果 ?? raw.简介, true, `命格词条「${名称}」的效果描述`);
  const 代价 = cleanFreeText(raw.代价 ?? '', isBad, `命格词条「${名称}」的代价描述`);
  const 化解条件 = cleanFreeText(raw.化解条件 ?? (isObj(raw.化解) ? raw.化解.条件 : ''), false, `命格词条「${名称}」的化解条件`);
  const 触发条件 = cleanFreeText(raw.触发条件 ?? (isObj(raw.死劫) ? raw.死劫.条件 : ''), false, `命格词条「${名称}」的触发条件`);
  const 劫兆 = cleanFreeText(
    raw.劫兆 ?? (isObj(raw.死劫) && Array.isArray(raw.死劫.预警) ? raw.死劫.预警.join(' → ') : ''),
    false,
    `命格词条「${名称}」的劫兆描写`
  );
  const 默认期限天数 = Number(raw.默认期限天数) > 0 ? Math.min(365000, Math.round(Number(raw.默认期限天数))) : 180;
  const 互斥 = (Array.isArray(raw.互斥) ? raw.互斥 : [])
    .map(x => oneLine(x, 20))
    .filter(x => x && x !== 名称)
    .slice(0, 16);

  return { 名称, 品阶, 类别, 效果, 代价, 互斥, 化解条件, 触发条件, 劫兆, 默认期限天数 };
}

function normalizeLuck(raw) {
  if (!isObj(raw)) throw new PartError('命格气运包格式不对');
  const 包名 = cleanBoundedIdent(raw.包名 ?? raw.名称 ?? raw.名, 1, 36, '命格气运包的「包名」');
  if (!Array.isArray(raw.词条) || !raw.词条.length) {
    throw new PartError(`命格气运包「${包名}」里至少要有 1 条词条`);
  }
  if (raw.词条.length > LIMITS.luckItems) {
    throw new PartError(`命格气运包「${包名}」最多包含 ${LIMITS.luckItems} 条词条`);
  }
  const seen = new Set();
  const 词条 = raw.词条.map((item, i) => {
    const norm = normalizeLuckItem(item, i);
    if (seen.has(norm.名称)) throw new PartError(`命格气运包「${包名}」中词条「${norm.名称}」重复`);
    seen.add(norm.名称);
    return norm;
  });
  return { 包名, 词条 };
}

// ────────────── 言灵与炼金武备包（零字数截断，对齐 allSpells / allWeapons） ──────────────

function normalizeSpellItem(raw, idx = 0) {
  const where = `第 ${idx + 1} 个言灵`;
  if (!isObj(raw)) throw new PartError(`${where}格式不对`);
  const 名称 = cleanBoundedIdent(raw.名称, 1, 28, `${where}的名称`);
  if (名称.includes('/')) throw new PartError(`言灵「${名称}」名称不能含斜杠`);
  const seqNum = raw.序列 == null || raw.序列 === '' ? null : int(raw.序列, 1, 999, null);
  const 王系 = cleanBoundedIdent(raw.王系 || '工坊言灵', 1, 20, `言灵「${名称}」的王系`);
  const dirRaw = String(raw.方向 || '言灵威能').trim();
  const 方向 = SPELL_DIRECTIONS.includes(dirRaw) ? dirRaw : '言灵威能';
  const 高危 = Boolean(raw.高危 || (seqNum != null && seqNum >= 89));
  const 档 = cleanBoundedIdent(raw.档 || (高危 ? '高危序列' : '工坊扩充'), 1, 20, `言灵「${名称}」的档位描述`);
  const 效果 = cleanFreeText(raw.效果 ?? raw.简介, true, `言灵「${名称}」的效果设定`);
  const 代价 = cleanFreeText(raw.代价 ?? '', false, `言灵「${名称}」的负荷代价`);
  return { 名称, 序列: seqNum, 王系, 方向, 高危, 档, 效果, 代价 };
}

function normalizeWeaponItem(raw, idx = 0) {
  const where = `第 ${idx + 1} 件炼金武备`;
  if (!isObj(raw)) throw new PartError(`${where}格式不对`);
  const 名称 = cleanBoundedIdent(raw.名称, 1, 32, `${where}的名称`);
  if (名称.includes('/')) throw new PartError(`武备「${名称}」名称不能含斜杠`);
  const 类别 = cleanBoundedIdent(raw.类别 || '冷兵器', 1, 20, `武备「${名称}」的类别`);
  const 品质 = cleanBoundedIdent(raw.品质 || '高阶炼金', 1, 20, `武备「${名称}」的品质`);
  const 发挥 = int(raw.发挥, 0, 100, 82);
  const rawMult = Number(raw.倍率);
  const 倍率 = Number.isFinite(rawMult) && rawMult > 0 ? Math.min(5, Math.max(0.5, Math.round(rawMult * 100) / 100)) : 1.15;
  const 破防 = (Array.isArray(raw.破防) ? raw.破防 : typeof raw.破防 === 'string' ? raw.破防.split(/[,，、]/u) : [])
    .map(x => oneLine(x, 20))
    .filter(Boolean)
    .slice(0, 12);
  const 附加效果 = cleanFreeText(raw.附加效果 ?? raw.效果 ?? raw.简介, true, `武备「${名称}」的炼金效果设定`);
  return { 名称, 类别, 品质, 发挥, 倍率, 破防, 附加效果 };
}

function normalizeArsenal(raw) {
  if (!isObj(raw)) throw new PartError('言灵武备包格式不对');
  const 包名 = cleanBoundedIdent(raw.包名 ?? raw.名称 ?? raw.名, 1, 36, '言灵武备包的「包名」');
  const rawSpells = Array.isArray(raw.言灵) ? raw.言灵 : [];
  const rawWeapons = Array.isArray(raw.装备) ? raw.装备 : Array.isArray(raw.武备) ? raw.武备 : [];
  if (!rawSpells.length && !rawWeapons.length) {
    throw new PartError(`言灵武备包「${包名}」里至少要包含 1 个言灵或 1 件炼金装备`);
  }
  if (rawSpells.length + rawWeapons.length > LIMITS.arsenalItems) {
    throw new PartError(`言灵武备包「${包名}」总条目不能超过 ${LIMITS.arsenalItems} 项`);
  }
  const seenSpells = new Set();
  const 言灵 = rawSpells.map((s, i) => {
    const norm = normalizeSpellItem(s, i);
    if (seenSpells.has(norm.名称)) throw new PartError(`言灵武备包「${包名}」中言灵「${norm.名称}」重复`);
    seenSpells.add(norm.名称);
    return norm;
  });
  const seenWeapons = new Set();
  const 装备 = rawWeapons.map((w, i) => {
    const norm = normalizeWeaponItem(w, i);
    if (seenWeapons.has(norm.名称)) throw new PartError(`言灵武备包「${包名}」中装备「${norm.名称}」重复`);
    seenWeapons.add(norm.名称);
    return norm;
  });
  return { 格式: ARSENAL_FORMAT, 包名, 言灵, 装备 };
}

// ────────────── 状态栏主题 / 正文美化主题包（严格对齐 共用/主题沙盒.js 安全白名单） ──────────────

function checkSafeCssString(cssText, label) {
  const s = text(cssText, LIMITS.themeCss, label).trim();
  if (!s) return '';
  if (/@import\b/i.test(s)) throw new PartError(`${label} 严禁使用 @import 外部样式注入`);
  if (/<\/?style|<\/?script/i.test(s)) throw new PartError(`${label} 严禁包含 HTML 标签`);
  if (/(?:javascript\s*:|vbscript\s*:|expression\s*\(|behavior\s*:|-moz-binding\s*:)/i.test(s)) {
    throw new PartError(`${label} 含有被主题沙盒拦截的危险脚本表达式`);
  }
  if (/position\s*:\s*fixed\b/i.test(s)) {
    throw new PartError(`${label} 严禁使用 position: fixed 遮挡全局酒馆界面`);
  }
  if (/(?:^|[},])\s*(?:html|body|:host|#chat|#sheld|#form_sheld)\b/im.test(s)) {
    throw new PartError(`${label} 选择器不得越出主题容器（请使用 :scope 或组件内 .lz-* / .lzp-* 类名）`);
  }
  let depth = 0;
  let quote = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth < 0) throw new PartError(`${label} CSS 花括号未配对`);
    }
  }
  if (depth !== 0) throw new PartError(`${label} CSS 花括号未闭合`);
  return s;
}

function normalizeTheme(raw) {
  if (!isObj(raw)) throw new PartError('主题美化包格式不对');
  const tRaw = String(raw.target ?? raw.适用 ?? raw.类型 ?? '').trim().toLowerCase();
  const target = tRaw === 'prose' || tRaw === 'prose-theme' || tRaw === '正文' ? 'prose' : tRaw === 'bar' || tRaw === 'bar-theme' || tRaw === '状态栏' ? 'bar' : '';
  if (!target) throw new PartError('主题包必须指定 target 为 "bar"（状态栏主题）或 "prose"（正文美化主题）');

  const id = String(raw.id ?? '').trim().toLowerCase();
  if (!THEME_ID_RE.test(id)) {
    throw new PartError(`主题 id「${id || '空'}」须为 2～32 位小写字母、数字、连字符或下划线（如 cassell-crimson）`);
  }
  const reserved = target === 'bar' ? RESERVED_BAR_THEME_IDS : RESERVED_PROSE_THEME_IDS;
  if (reserved.has(id)) {
    throw new PartError(`主题 id「${id}」为系统内置保留标识，请换一个 id`);
  }

  const name = cleanBoundedIdent(raw.name ?? raw.名称, 1, 24, '主题显示名称');
  const polRaw = String(raw.polarity ?? raw.base ?? (target === 'prose' ? 'light' : 'dark')).trim().toLowerCase();
  const polarity = polRaw === 'dark' ? 'dark' : polRaw === 'light' || polRaw === 'paper' ? 'light' : target === 'prose' ? 'light' : 'dark';
  const base = target === 'prose' && polRaw === 'paper' ? 'paper' : polarity;
  const desc = cleanFreeText(raw.desc ?? raw.说明 ?? raw.简介 ?? '', false, '主题说明');

  const tokenWhitelist = target === 'bar' ? BAR_TOKEN_SET : PROSE_TOKEN_SET;
  const rawTokens = isObj(raw.tokens) ? raw.tokens : {};
  const tokens = {};
  for (const [k, rawVal] of Object.entries(rawTokens).slice(0, 80)) {
    if (rawVal == null || String(rawVal).trim() === '') continue;
    const cleanK = String(k).trim().startsWith('--') ? String(k).trim() : `--${String(k).trim()}`;
    if (!tokenWhitelist.has(cleanK)) {
      throw new PartError(`${target === 'bar' ? '状态栏主题' : '正文主题'}不支持自定义令牌「${cleanK}」（请使用创作指南列出的官方 --lz-* / --lzp-* 令牌）`);
    }
    const val = oneLine(rawVal, 320);
    if (!val) continue;
    if (/[{};]/.test(val) || /(?:javascript\s*:|vbscript\s*:|expression\s*\(|@import|<script|<style)/i.test(val)) {
      throw new PartError(`主题令牌「${cleanK}」的值包含不安全语法`);
    }
    tokens[cleanK] = val;
  }

  if (target === 'prose') {
    if (typeof raw.paperBg === 'string' && raw.paperBg.trim() && !tokens['--lzp-sheet']) {
      const bgVal = oneLine(raw.paperBg, 120);
      if (!/[{};]/.test(bgVal)) tokens['--lzp-sheet'] = bgVal;
    }
    if (typeof raw.inkColor === 'string' && raw.inkColor.trim() && !tokens['--lzp-ink']) {
      const inkVal = oneLine(raw.inkColor, 120);
      if (!/[{};]/.test(inkVal)) tokens['--lzp-ink'] = inkVal;
    }
  }

  const scopedCss = checkSafeCssString(raw.scopedCss ?? raw.css ?? '', `主题「${name}」的作用域 CSS`);
  if (!Object.keys(tokens).length && !scopedCss) {
    throw new PartError(`主题「${name}」至少需要配置一项官方颜色/版式 tokens 或 scopedCss`);
  }

  const out = { target, id, name, polarity, base, desc, tokens, scopedCss };
  if (typeof raw.swatch === 'string' && raw.swatch.trim() && !/[{};]/.test(raw.swatch)) {
    out.swatch = oneLine(raw.swatch, 80);
  }
  if (target === 'bar') {
    const wp = String(raw.wallpaper ?? raw.defaultWp ?? '').trim();
    if (wp) {
      const okWp =
        /^WP-(?:0[1-9]|1[0-5])$/.test(wp) ||
        (/^\/(?:user\/images|media|assets)\/[A-Za-z0-9._/%-]+$/.test(wp) && !wp.includes('..')) ||
        /^https:\/\/(?:raw\.githubusercontent\.com|(?:cdn|testingcf|fastly)\.jsdelivr\.net)\/1798547983tt\//.test(wp);
      if (!okWp) throw new PartError(`状态栏主题「${name}」的默认壁纸仅支持内置 WP-01..WP-15 或官方安全图源`);
      out.wallpaper = oneLine(wp, 500);
    }
  }
  if (target === 'prose' && isObj(raw.layout)) {
    const l = {};
    if (typeof raw.layout.radius === 'string' && raw.layout.radius.trim() && !/[{};]/.test(raw.layout.radius)) {
      l.radius = oneLine(raw.layout.radius, 32);
    }
    if (['editorial', 'card', 'minimal-line'].includes(raw.layout.dialogueFrame)) {
      l.dialogueFrame = raw.layout.dialogueFrame;
    }
    if (typeof raw.layout.dropCap === 'boolean') l.dropCap = raw.layout.dropCap;
    const g = Number(raw.layout.grainOpacity);
    if (Number.isFinite(g)) l.grainOpacity = Math.min(0.18, Math.max(0, g));
    if (Object.keys(l).length) out.layout = l;
  }
  return out;
}

function normalizePart(kind, data) {
  switch (kind) {
    case 'entry':
      return normalizeEntry(data);
    case 'regex':
      return normalizeRegex(data);
    case 'script':
      return normalizeScript(data);
    case 'avatar':
      return normalizeAvatar(data);
    case 'save':
      return normalizeSave(data);
    case 'luck':
      return normalizeLuck(data);
    case 'arsenal':
      return normalizeArsenal(data);
    case 'theme':
      return normalizeTheme(data);
    default:
      throw new PartError(`不认识的部件类型：${kind}`);
  }
}

function partName(kind, data, key) {
  if (kind === 'entry') return data.name;
  if (kind === 'regex') return data.script_name;
  if (kind === 'script') return data.name;
  if (kind === 'avatar') return data.变体 ? `${data.全名}·${data.变体}` : data.全名;
  if (kind === 'save') return data.名;
  if (kind === 'luck') return data.包名;
  if (kind === 'arsenal') return data.包名;
  if (kind === 'theme') return `${data.target === 'prose' ? '正文主题' : '状态栏主题'}·${data.name}`;
  return greetingLabel(key);
}

function greetingLabel(key) {
  const i = Number(String(key ?? '').replace(/^g/, ''));
  return i === 0 ? '主开场白' : Number.isFinite(i) && i > 0 ? `备选开场白 ${i}` : '新开场白';
}

function contentOf(kind, data) {
  if (kind === 'entry') {
    const { enabled, addMemo, ...rest } = data;
    return rest;
  }
  if (kind === 'regex') {
    const { id, enabled, ...rest } = data;
    return rest;
  }
  if (kind === 'script') {
    const { id, enabled, data: _data, export_with, info, ...rest } = data;
    return rest;
  }
  return data;
}

function stableStringify(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value) ?? 'null';
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  const keys = Object.keys(value).filter(k => value[k] !== undefined).sort();
  return `{${keys.map(k => `${JSON.stringify(k)}:${stableStringify(value[k])}`).join(',')}}`;
}

function hashInput(kind, data) {
  return `${kind}:${stableStringify(contentOf(kind, data))}`;
}
return { LOGIC, POSITION, ROLE, KINDS, OPS, KIND_OPS, LIMITS, PartError, oneLine, ENTRY_EXTRA_DEFAULTS, advancedSettingsUsed, normalizeEntry, normalizeRegex, normalizeScript, normalizeGreeting, normalizeAvatar, normalizeSave, normalizeLuckItem, normalizeLuck, normalizeSpellItem, normalizeWeaponItem, normalizeArsenal, normalizeTheme, normalizePart, partName, greetingLabel, contentOf, stableStringify, hashInput };
})();

// shared/codeflags.js
const m_shared_codeflags = (() => {
// 判断部件导入后会不会在玩家酒馆里跑代码（含代码），以及会不会去外部网址拉代码（远程代码）。
// 只做静态特征匹配：宁可多标，不能漏标。

const REMOTE_PATTERNS = [
  /\bimport\s*(?:[\w*{}\s,$]+?\s*from\s*)?['"`](https?:\/\/[^'"`\s]+)['"`]/g,
  /\bimport\s*\(\s*['"`](https?:\/\/[^'"`\s]+)['"`]\s*\)/g,
  /<script\b[^>]*?\bsrc\s*=\s*['"]?(https?:\/\/[^'"\s>]+)/gi,
  /\$\.getScript\s*\(\s*['"`](https?:\/\/[^'"`\s]+)/g,
  /\bimportScripts\s*\(\s*['"`](https?:\/\/[^'"`\s]+)/g,
  /<link\b[^>]*?\bhref\s*=\s*['"]?(https?:\/\/[^'"\s>]+\.m?js\b[^'"\s>]*)/gi,
];

// 先下载、再用 eval / new Function / 动态 import 执行：网址写在别处，只能把代码里出现的网址都算上
const DYNAMIC_EXEC = /\beval\b|\bFunction\s*\(|\bimport\s*\(\s*[^'"`\s)]/;
const ANY_URL = /['"`](https?:\/\/[^'"`\s]+)['"`]/g;

const CODE_PATTERNS = [
  /<script\b/i,
  /<%[\s\S]*?%>/,
  /<[a-z][^>]*\son[a-z]+\s*=/i,
  /\bjavascript\s*:/i,
];

// 方向控制符可以让代码「看起来」和实际执行的不一样
const BIDI = /[‪-‮⁦-⁩]/;

function textsOf(kind, data) {
  if (kind === 'script') return [data.content];
  if (kind === 'regex') return [data.replace_string];
  if (kind === 'entry') return [data.content];
  if (kind === 'greeting') return [data];
  return [];
}

// 龙族主卡与酒馆助手 MVU 官方自带的固定工具库（整卡 14 个核心/金手指/ZOD 脚本均固定引这一条）：仍标“含代码”，但不误判成作者自挂的“远程代码”
const BUILTIN_RUNTIME_URLS = new Set([
  'https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js',
  'https://fastly.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js',
  'https://cdn.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js',
]);

function remoteUrls(text) {
  const urls = new Set();
  for (const re of REMOTE_PATTERNS) {
    re.lastIndex = 0;
    for (const m of text.matchAll(re)) if (!BUILTIN_RUNTIME_URLS.has(m[1])) urls.add(m[1]);
  }
  if (DYNAMIC_EXEC.test(text)) {
    for (const m of text.matchAll(ANY_URL)) if (!BUILTIN_RUNTIME_URLS.has(m[1])) urls.add(m[1]);
  }
  return [...urls].slice(0, 30);
}

/** → { flag: 'none' | 'code' | 'remote', urls, hiddenChars } */
function analyzeCode(kind, data) {
  const texts = textsOf(kind, data).filter(t => typeof t === 'string' && t);
  const urls = texts.flatMap(remoteUrls);
  const isCode = kind === 'script' || urls.length > 0 || texts.some(t => CODE_PATTERNS.some(re => re.test(t)));
  return {
    flag: urls.length ? 'remote' : isCode ? 'code' : 'none',
    urls: [...new Set(urls)],
    hiddenChars: texts.some(t => BIDI.test(t)),
  };
}
return { remoteUrls, analyzeCode };
})();

// shared/extensions.js
const m_shared_extensions = (() => {
// 迎着阳光盛大逃亡 · 扩展模组结构体检与 10 大分区归类引擎（服务端 / 网页前端 / 卡内入口 05 三端共用）
// 10 大分区：theme（主题美化）、visual（壁纸与头像）、core（叙事核心）、gf（金手指）、
// luck（命格气运）、arsenal（言灵武备）、worldbook（世界书）、regex（正则）、script（脚本）、save（存档）。
const {
  BUILTIN_CORES,
  BUILTIN_GFS,
  BUILTIN_LUCK_NAMES,
  CORE_SCRIPTS,
  EXT_ID_RE,
  RESERVED_CORE_NAMES,
  RESERVED_GF_NAMES,
  isEntryScript,
  isManagedExtEntry,
  parseCoreEntryName,
  parseGfEntryName,
} = m_shared_longzu;
const { PartError, normalizeArsenal, normalizeLuck, normalizeTheme } = m_shared_parts;
const EXT_SECTIONS = ['theme', 'core', 'gf', 'luck', 'arsenal'];
const ALL_SECTIONS = ['theme', 'visual', 'core', 'gf', 'luck', 'arsenal', 'worldbook', 'regex', 'script', 'save'];
const EXT_SECTION_LABEL = {
  theme: '主题美化',
  core: '叙事核心',
  gf: '金手指',
  luck: '命格气运',
  arsenal: '言灵武备',
};
const KIND_BASE_SECTION = {
  theme: 'theme',
  avatar: 'visual',
  entry: 'worldbook',
  regex: 'regex',
  script: 'script',
  save: 'save',
  luck: 'luck',
  arsenal: 'arsenal',
};

const CORE_SCRIPT_RE = /^龙族核心·(.+)$/u;
const GF_SCRIPT_RE = /^龙族金手指·(.+)$/u;
const THEME_SCRIPT_RE = /^龙族(?:状态栏|正文)?主题·(.+)$/u;

const REGISTER_CORE_RE =
  /\bregisterLZExt\s*\(\s*['"`](?:core|叙事核心)['"`]|\bLZExt\s*\.\s*registerCore\s*\(|\bLZExt\s*\.\s*register\s*\(\s*['"`](?:core|叙事核心)['"`]|__LZ_EXT_QUEUE__\s*(?:\.\s*push\s*\(|\[\s*\d+\s*\]\s*=)\s*\[\s*['"`](?:core|叙事核心)['"`]/;
const REGISTER_GF_RE =
  /\bregisterLZExt\s*\(\s*['"`](?:gf|金手指)['"`]|\bLZExt\s*\.\s*registerGf\s*\(|\bLZExt\s*\.\s*register\s*\(\s*['"`](?:gf|金手指)['"`]|__LZ_EXT_QUEUE__\s*(?:\.\s*push\s*\(|\[\s*\d+\s*\]\s*=)\s*\[\s*['"`](?:gf|金手指)['"`]/;
const REGISTER_THEME_RE =
  /\bLZExt\s*\.\s*(?:registerBarTheme|registerProseTheme)\s*\(|\bLZ(?:Bar|Prose)\s*\.\s*registerTheme\s*\(|\bregisterLZExt\s*\(\s*['"`](?:bar-theme|prose-theme)['"`]/;

function getPartName(p) {
  if (!p || typeof p !== 'object') return '';
  if (p.op === 'disable') return String(p.target?.name ?? p.target_name ?? p.name ?? '');
  if (p.data && typeof p.data === 'object') {
    if (p.kind === 'entry') return String(p.data.name ?? p.name ?? '');
    if (p.kind === 'script') return String(p.data.name ?? p.name ?? '');
    if (p.kind === 'regex') return String(p.data.script_name ?? p.name ?? '');
    if (p.kind === 'luck') return String(p.data.包名 ?? p.name ?? '');
    if (p.kind === 'arsenal') return String(p.data.包名 ?? p.name ?? '');
    if (p.kind === 'theme') return String(p.data.name ?? p.data.id ?? p.name ?? '');
    if (p.kind === 'save') return String(p.data.名 ?? p.name ?? '');
  }
  return String(p.name ?? '');
}

function checkEntrySlot(entryPart, label, wantPos) {
  if (!entryPart) return { ok: false, label, detail: '缺失：请补齐这条世界书条目' };
  const d = entryPart.data;
  if (!d && entryPart.brief) {
    const b = entryPart.brief;
    const probs = [];
    if (b.type !== 'constant') probs.push('触发方式须设为常驻（蓝灯）');
    if (b.enabled !== false) probs.push('初始开关须设为关闭');
    if (!b.chars) probs.push('条目内容为空');
    return probs.length ? { ok: false, label, detail: probs.join('；') } : { ok: true, label, detail: '已就绪' };
  }
  if (!d || typeof d !== 'object') return { ok: true, label, detail: '已就绪' };
  const probs = [];
  if (!String(d.content ?? '').trim()) probs.push('内容不能为空');
  if (d.strategy?.type !== 'constant') probs.push('触发方式须设为「常驻（蓝灯 constant）」');
  if (d.enabled !== false) probs.push('初始开关须设为「关闭（enabled: false）」，由龙族剧情窗口按聊天自动排他开关');
  if (wantPos.type && d.position?.type !== wantPos.type) {
    const posText = wantPos.type === 'at_depth' ? '按深度插入（@深度 0）' : '角色定义之前';
    probs.push(`插入位置须设为「${posText}」`);
  }
  if (wantPos.type === 'at_depth') {
    if (Number(d.position?.depth) !== wantPos.depth) probs.push(`深度须设为 ${wantPos.depth}`);
    if (d.position?.role && d.position.role !== wantPos.role) probs.push(`角色身份须设为 ${wantPos.role}`);
  }
  if (wantPos.order != null && Number(d.position?.order) !== wantPos.order) {
    probs.push(`顺序（order）须设为 ${wantPos.order}`);
  }
  return probs.length ? { ok: false, label, detail: probs.join('；') } : { ok: true, label, detail: '已就绪' };
}

function inspectCoreGroup(id, group) {
  const checks = [];
  const isBuiltinMod = (BUILTIN_CORES.includes(id) || id === '前尘回响') && group.allReplace;
  if (isBuiltinMod) {
    return {
      type: 'core',
      label: '叙事核心',
      id,
      builtinMod: true,
      ok: true,
      checks: [{ key: 'builtin-mod', label: `改写原版内置叙事核心「${id}」`, ok: true, detail: `共改写 ${group.indices.size} 项` }],
      partIndices: [...group.indices].sort((a, b) => a - b),
      partIds: [...group.partIds],
    };
  }

  const idOk = EXT_ID_RE.test(id) && !RESERVED_CORE_NAMES.has(id);
  checks.push({
    key: 'id',
    label: `叙事核心标识「${id}」命名合规`,
    ok: idOk,
    detail: !EXT_ID_RE.test(id)
      ? '核心标识须为 1～28 字，且不含空格或斜杠'
      : RESERVED_CORE_NAMES.has(id)
        ? `「${id}」是原版内置核心或保留名，新核心请换一个标识（改写原版请选“替换”）`
        : '命名合规，未与原版重名',
  });

  checks.push({
    key: 'entry:设定',
    ...checkEntrySlot(group.entries.get('设定'), `条目「叙事核心·${id}·设定」`, { type: 'at_depth', depth: 0, role: 'system', order: 10 }),
  });

  const revEntry = group.entries.get('审查');
  const revCheck = checkEntrySlot(revEntry, `条目「叙事核心·${id}·审查」`, { type: 'at_depth', depth: 0, role: 'system', order: 11 });
  if (revCheck.ok && revEntry?.data?.content && !revEntry.data.content.includes('<核心审查>')) {
    revCheck.ok = false;
    revCheck.detail = '审查条目内容须包含 <核心审查> 输出规范';
  }
  checks.push({ key: 'entry:审查', ...revCheck });

  checks.push({
    key: 'entry:变量更新规则',
    ...checkEntrySlot(group.mvuEntries.get('变量更新规则'), `条目「[mvu_update]叙事核心·${id}·变量更新规则」`, {
      type: 'before_character_definition',
      order: 9996,
    }),
  });

  for (const extra of group.extraEntries) {
    checks.push({ key: `entry:extra:${extra.name}`, label: `附加条目「${extra.name}」`, ok: extra.ok, detail: extra.detail });
  }

  const sc = group.script;
  if (!sc) {
    checks.push({
      key: 'script',
      label: `角色脚本「龙族核心·${id}」`,
      ok: false,
      detail: `缺失：请上传名为「龙族核心·${id}」并调用 LZExt.registerCore(def) 的酒馆助手脚本`,
    });
  } else if (!sc.data) {
    const enabledOk = sc.brief ? sc.brief.enabled !== false : true;
    checks.push({
      key: 'script',
      label: `角色脚本「龙族核心·${id}」`,
      ok: enabledOk,
      detail: enabledOk ? '已就绪' : '核心脚本须保持启用（enabled: true），未选中的聊天会自动休眠',
    });
  } else {
    const code = String(sc.data.content ?? '');
    const probs = [];
    if (sc.data.enabled === false) probs.push('核心脚本须保持启用（enabled: true）');
    if (!REGISTER_CORE_RE.test(code)) probs.push('脚本中未检测到 LZExt.registerCore(...) 或 registerLZExt("core", ...) 注册调用');
    if (!/\bschema\b/.test(code)) probs.push('核心定义 def 须提供 schema(z) 子结构函数');
    checks.push({
      key: 'script',
      label: `角色脚本「龙族核心·${id}」`,
      ok: !probs.length,
      detail: probs.length ? probs.join('；') : '已包含 LZExt 叙事核心注册与 schema 定义',
    });
  }

  return {
    type: 'core',
    label: '叙事核心',
    id,
    ok: checks.every(c => c.ok),
    checks,
    partIndices: [...group.indices].sort((a, b) => a - b),
    partIds: [...group.partIds],
  };
}

function inspectGfGroup(id, group) {
  const checks = [];
  const isBuiltinMod = BUILTIN_GFS.includes(id) && group.allReplace;
  if (isBuiltinMod) {
    return {
      type: 'gf',
      label: '金手指',
      id,
      builtinMod: true,
      ok: true,
      checks: [{ key: 'builtin-mod', label: `改写原版内置金手指「${id}」`, ok: true, detail: `共改写 ${group.indices.size} 项` }],
      partIndices: [...group.indices].sort((a, b) => a - b),
      partIds: [...group.partIds],
    };
  }

  const idOk = EXT_ID_RE.test(id) && !RESERVED_GF_NAMES.has(id);
  checks.push({
    key: 'id',
    label: `金手指标识「${id}」命名合规`,
    ok: idOk,
    detail: !EXT_ID_RE.test(id)
      ? '金手指标识须为 1～28 字，且不含空格或斜杠'
      : RESERVED_GF_NAMES.has(id)
        ? `「${id}」是原版内置金手指或保留名，新金手指请换一个名字（改写原版请选“替换”）`
        : '命名合规，未与原版重名',
  });

  checks.push({
    key: 'entry:设定',
    ...checkEntrySlot(group.entries.get('设定'), `条目「金手指·${id}·设定」`, { type: 'at_depth', depth: 0, role: 'system', order: 12 }),
  });
  checks.push({
    key: 'entry:变量更新规则',
    ...checkEntrySlot(group.mvuEntries.get('变量更新规则'), `条目「[mvu_update]金手指·${id}·变量更新规则」`, {
      type: 'before_character_definition',
      order: 9997,
    }),
  });

  for (const extra of group.extraEntries) {
    checks.push({ key: `entry:extra:${extra.name}`, label: `附加条目「${extra.name}」`, ok: extra.ok, detail: extra.detail });
  }

  const sc = group.script;
  if (!sc) {
    checks.push({
      key: 'script',
      label: `角色脚本「龙族金手指·${id}」`,
      ok: false,
      detail: `缺失：请上传名为「龙族金手指·${id}」并调用 LZExt.registerGf(def) 的酒馆助手脚本`,
    });
  } else if (!sc.data) {
    const enabledOk = sc.brief ? sc.brief.enabled !== false : true;
    checks.push({
      key: 'script',
      label: `角色脚本「龙族金手指·${id}」`,
      ok: enabledOk,
      detail: enabledOk ? '已就绪' : '金手指脚本须保持启用（enabled: true）',
    });
  } else {
    const code = String(sc.data.content ?? '');
    const probs = [];
    if (sc.data.enabled === false) probs.push('金手指脚本须保持启用（enabled: true）');
    if (!REGISTER_GF_RE.test(code)) probs.push('脚本中未检测到 LZExt.registerGf(...) 或 registerLZExt("gf", ...) 注册调用');
    if (!/\bschema\b/.test(code)) probs.push('金手指定义 def 须提供 schema(z) 子结构函数');
    checks.push({
      key: 'script',
      label: `角色脚本「龙族金手指·${id}」`,
      ok: !probs.length,
      detail: probs.length ? probs.join('；') : '已包含 LZExt 金手指注册与 schema 定义',
    });
  }

  return {
    type: 'gf',
    label: '金手指',
    id,
    ok: checks.every(c => c.ok),
    checks,
    partIndices: [...group.indices].sort((a, b) => a - b),
    partIds: [...group.partIds],
  };
}

function inspectExtensionPack(parts, requestedSections = []) {
  const list = Array.isArray(parts) ? parts : [];
  const req = new Set((Array.isArray(requestedSections) ? requestedSections : []).filter(s => EXT_SECTIONS.includes(s)));
  const coreGroups = new Map();
  const gfGroups = new Map();
  const luckIndices = [];
  const arsenalIndices = [];
  const themeIndices = [];
  const themeScriptIndices = [];
  let forceMergeWb = false;

  const ensureGroup = (map, id) => {
    if (!map.has(id)) {
      map.set(id, {
        entries: new Map(),
        mvuEntries: new Map(),
        extraEntries: [],
        script: null,
        indices: new Set(),
        partIds: new Set(),
        allReplace: true,
      });
    }
    return map.get(id);
  };

  const orphanErrors = [];

  list.forEach((p, idx) => {
    if (!p || typeof p !== 'object' || p.op === 'disable') {
      if (p?.kind === 'entry' && isManagedExtEntry(getPartName(p))) forceMergeWb = true;
      return;
    }
    const name = getPartName(p);

    if (p.kind === 'entry') {
      const ce = parseCoreEntryName(name);
      if (ce) {
        forceMergeWb = true;
        const normId = ce.id === '前尘回响' ? '前尘回响' : ce.id;
        const g = ensureGroup(coreGroups, normId);
        g.indices.add(idx);
        if (p.id != null) g.partIds.add(p.id);
        if (p.op !== 'replace') g.allReplace = false;
        if (ce.mvu && ce.slot === '变量更新规则') g.mvuEntries.set('变量更新规则', p);
        else if (!ce.mvu && (ce.slot === '设定' || ce.slot === '审查')) g.entries.set(ce.slot, p);
        else {
          const ok = p.data ? p.data.strategy?.type === 'constant' && p.data.enabled === false : p.brief ? p.brief.type === 'constant' && p.brief.enabled === false : true;
          g.extraEntries.push({
            name,
            ok,
            detail: ok ? '常驻且默认关闭' : '叙事核心命名空间下的附加条目须设为常驻（constant）且初始关闭（enabled: false）',
          });
        }
        return;
      }
      const ge = parseGfEntryName(name);
      if (ge) {
        forceMergeWb = true;
        const g = ensureGroup(gfGroups, ge.id);
        g.indices.add(idx);
        if (p.id != null) g.partIds.add(p.id);
        if (p.op !== 'replace') g.allReplace = false;
        if (ge.mvu && ge.slot === '变量更新规则') g.mvuEntries.set('变量更新规则', p);
        else if (!ge.mvu && ge.slot === '设定') g.entries.set('设定', p);
        else {
          const ok = p.data ? p.data.strategy?.type === 'constant' && p.data.enabled === false : p.brief ? p.brief.type === 'constant' && p.brief.enabled === false : true;
          g.extraEntries.push({
            name,
            ok,
            detail: ok ? '常驻且默认关闭' : '金手指命名空间下的附加条目须设为常驻（constant）且初始关闭（enabled: false）',
          });
        }
        return;
      }
    }

    if (p.kind === 'script') {
      if (CORE_SCRIPTS.includes(name) || isEntryScript(name)) {
        return;
      }
      const cm = CORE_SCRIPT_RE.exec(name);
      const code = String(p.data?.content ?? '');
      if (cm) {
        const id = cm[1].trim();
        const g = ensureGroup(coreGroups, id);
        g.script = p;
        g.indices.add(idx);
        if (p.id != null) g.partIds.add(p.id);
        if (p.op !== 'replace') g.allReplace = false;
        return;
      }
      if (REGISTER_CORE_RE.test(code)) {
        orphanErrors.push(`脚本「${name}」注册了叙事核心，脚本名须按规范命名为「龙族核心·<核心名>」`);
        return;
      }

      const gm = GF_SCRIPT_RE.exec(name);
      if (gm) {
        const id = gm[1].trim();
        const g = ensureGroup(gfGroups, id);
        g.script = p;
        g.indices.add(idx);
        if (p.id != null) g.partIds.add(p.id);
        if (p.op !== 'replace') g.allReplace = false;
        return;
      }
      if (REGISTER_GF_RE.test(code)) {
        orphanErrors.push(`脚本「${name}」注册了金手指，脚本名须按规范命名为「龙族金手指·<名称>」`);
        return;
      }

      if (THEME_SCRIPT_RE.test(name) || REGISTER_THEME_RE.test(code)) {
        themeScriptIndices.push(idx);
        return;
      }
    }

    if (p.kind === 'luck') luckIndices.push(idx);
    if (p.kind === 'arsenal') arsenalIndices.push(idx);
    if (p.kind === 'theme') themeIndices.push(idx);
  });

  const packs = [];
  for (const [id, g] of coreGroups) packs.push(inspectCoreGroup(id, g));
  for (const [id, g] of gfGroups) packs.push(inspectGfGroup(id, g));

  // 主题美化包（JSON 沙盒主题 + JS 主题脚本）
  const seenThemeKeys = new Set();
  for (const idx of themeIndices) {
    const p = list[idx];
    const title = getPartName(p) || `主题包 #${idx + 1}`;
    const checks = [];
    if (p.data) {
      try {
        const norm = normalizeTheme(p.data);
        const tk = `${norm.target}:${norm.id}`;
        if (seenThemeKeys.has(tk)) {
          checks.push({ key: 'dup-theme', label: `主题标识「${tk}」唯一`, ok: false, detail: '同一作品里存在重复的主题 id' });
        } else {
          seenThemeKeys.add(tk);
          checks.push({
            key: 'schema',
            label: `${norm.target === 'prose' ? '正文美化主题' : '状态栏主题'}「${norm.name}」（id: ${norm.id}）沙盒体检`,
            ok: true,
            detail: '通过 CSS 作用域隔离与零脚本安全白名单校验',
          });
        }
      } catch (err) {
        checks.push({
          key: 'schema',
          label: `主题包「${title}」沙盒体检`,
          ok: false,
          detail: err instanceof PartError ? err.message : String(err?.message ?? err),
        });
      }
    } else {
      checks.push({ key: 'schema', label: `主题包「${title}」`, ok: true, detail: '已通过主题沙盒白名单校验' });
    }
    packs.push({
      type: 'theme',
      label: '主题美化',
      id: title,
      ok: checks.every(c => c.ok),
      checks,
      partIndices: [idx],
      partIds: p.id != null ? [p.id] : [],
    });
  }

  for (const idx of themeScriptIndices) {
    const p = list[idx];
    const title = getPartName(p) || `主题脚本 #${idx + 1}`;
    const code = String(p.data?.content ?? '');
    const ok = !p.data || REGISTER_THEME_RE.test(code);
    packs.push({
      type: 'theme',
      label: '主题美化',
      id: title,
      ok,
      checks: [
        {
          key: 'theme-script',
          label: `JS 主题脚本「${title}」`,
          ok,
          detail: ok ? '已调用 LZExt.registerBarTheme / registerProseTheme 接口' : '未检测到 LZExt 主题注册接口调用',
        },
      ],
      partIndices: [idx],
      partIds: p.id != null ? [p.id] : [],
    });
  }

  // 命格气运包体检
  const seenLuckNames = new Map();
  const seenLuckPacks = new Set();
  for (const idx of luckIndices) {
    const p = list[idx];
    const packTitle = getPartName(p) || `命格包 #${idx + 1}`;
    const checks = [];
    if (p.data) {
      try {
        const norm = normalizeLuck(p.data);
        if (seenLuckPacks.has(norm.包名)) {
          checks.push({ key: 'dup-pack', label: `命格包名「${norm.包名}」唯一`, ok: false, detail: '同一作品里有两个同名命格包' });
        } else {
          seenLuckPacks.add(norm.包名);
          checks.push({
            key: 'schema',
            label: `命格气运包「${norm.包名}」（共 ${norm.词条.length} 条）规范校验`,
            ok: true,
            detail: `符合龙族命格星盘八阶规范（描述零截断，未撞原版 ${BUILTIN_LUCK_NAMES.size} 条）`,
          });
        }
        const crossDups = [];
        for (const item of norm.词条) {
          if (BUILTIN_LUCK_NAMES.has(item.名称)) crossDups.push(`${item.名称}（撞原版）`);
          else if (seenLuckNames.has(item.名称)) crossDups.push(`${item.名称}（与包「${seenLuckNames.get(item.名称)}」重复）`);
          else seenLuckNames.set(item.名称, norm.包名);
        }
        if (crossDups.length) {
          checks.push({ key: 'cross-dup', label: '词条名跨包唯一', ok: false, detail: `重名命格：${crossDups.join('、')}` });
        }
      } catch (err) {
        checks.push({
          key: 'schema',
          label: `命格气运包「${packTitle}」体检`,
          ok: false,
          detail: err instanceof PartError ? err.message : String(err?.message ?? err),
        });
      }
    } else {
      checks.push({ key: 'schema', label: `命格气运包「${packTitle}」`, ok: true, detail: '已通过命格星盘校验' });
    }
    packs.push({
      type: 'luck',
      label: '命格气运',
      id: packTitle,
      ok: checks.every(c => c.ok),
      checks,
      partIndices: [idx],
      partIds: p.id != null ? [p.id] : [],
    });
  }

  // 言灵与炼金武备包体检
  const seenArsenalPacks = new Set();
  for (const idx of arsenalIndices) {
    const p = list[idx];
    const packTitle = getPartName(p) || `言灵武备包 #${idx + 1}`;
    const checks = [];
    if (p.data) {
      try {
        const norm = normalizeArsenal(p.data);
        if (seenArsenalPacks.has(norm.包名)) {
          checks.push({ key: 'dup-pack', label: `武备包名「${norm.包名}」唯一`, ok: false, detail: '同一作品里有两个同名言灵武备包' });
        } else {
          seenArsenalPacks.add(norm.包名);
          checks.push({
            key: 'schema',
            label: `言灵武备包「${norm.包名}」（言灵 ${norm.言灵.length} · 装备 ${norm.装备.length}）规范校验`,
            ok: true,
            detail: '符合卡塞尔言灵周期表与炼金装备库契约（设定全文零截断）',
          });
        }
      } catch (err) {
        checks.push({
          key: 'schema',
          label: `言灵武备包「${packTitle}」体检`,
          ok: false,
          detail: err instanceof PartError ? err.message : String(err?.message ?? err),
        });
      }
    } else {
      checks.push({ key: 'schema', label: `言灵武备包「${packTitle}」`, ok: true, detail: '已通过言灵武备库校验' });
    }
    packs.push({
      type: 'arsenal',
      label: '言灵武备',
      id: packTitle,
      ok: checks.every(c => c.ok),
      checks,
      partIndices: [idx],
      partIds: p.id != null ? [p.id] : [],
    });
  }

  const errors = [...orphanErrors];
  for (const pk of packs) {
    for (const c of pk.checks) {
      if (!c.ok) errors.push(`【${pk.label}·${pk.id}】${c.label}：${c.detail}`);
    }
  }

  if (req.has('theme') && !packs.some(p => p.type === 'theme')) {
    errors.push('选了「主题美化」分区，但作品里尚未添加状态栏主题或正文美化主题部件');
  }
  if (req.has('core') && !packs.some(p => p.type === 'core')) {
    errors.push('选了「叙事核心」分区，需包含 3 条「叙事核心·<名称>·设定/审查/变量更新规则」世界书条目 + 1 个「龙族核心·<名称>」脚本');
  }
  if (req.has('gf') && !packs.some(p => p.type === 'gf')) {
    errors.push('选了「金手指」分区，需包含 2 条「金手指·<名称>·设定/变量更新规则」世界书条目 + 1 个「龙族金手指·<名称>」脚本');
  }
  if (req.has('luck') && !packs.some(p => p.type === 'luck')) {
    errors.push('选了「命格气运」分区，请上传或新建一份龙族命格气运包 JSON');
  }
  if (req.has('arsenal') && !packs.some(p => p.type === 'arsenal')) {
    errors.push('选了「言灵武备」分区，请上传或新建一份龙族言灵武备包 JSON');
  }

  const detectedSections = EXT_SECTIONS.filter(s => packs.some(p => p.type === s && p.ok) || req.has(s));
  const claimedIndices = new Set(packs.flatMap(p => p.partIndices));

  return {
    ok: errors.length === 0,
    forceMergeWb,
    detectedSections,
    claimedIndices: [...claimedIndices],
    packs,
    errors,
  };
}

function resolveSections(parts, requestedSections = []) {
  const list = Array.isArray(parts) ? parts : [];
  const req = Array.isArray(requestedSections) ? requestedSections.filter(s => EXT_SECTIONS.includes(s)) : [];
  const pack = inspectExtensionPack(list, req);
  const claimed = new Set(pack.claimedIndices);
  const extSecs = EXT_SECTIONS.filter(s => pack.detectedSections.includes(s));
  const baseSecs = new Set();
  const counts = {};

  for (const pk of pack.packs) {
    counts[pk.type] = (counts[pk.type] ?? 0) + Math.max(1, pk.partIndices.length);
  }
  list.forEach((p, idx) => {
    if (!p || claimed.has(idx)) return;
    const bs = KIND_BASE_SECTION[p.kind];
    if (!bs) return;
    baseSecs.add(bs);
    counts[bs] = (counts[bs] ?? 0) + 1;
  });

  let sections = ALL_SECTIONS.filter(s => extSecs.includes(s) || baseSecs.has(s));
  if (!sections.length) {
    sections = ALL_SECTIONS.filter(s => list.some(p => KIND_BASE_SECTION[p?.kind] === s));
  }

  let main = null;
  if (extSecs.length) {
    const pref = req.find(s => extSecs.includes(s));
    if (pref) main = pref;
    else {
      for (const s of extSecs) {
        if (!main || (counts[s] ?? 0) > (counts[main] ?? 0)) main = s;
      }
    }
  } else {
    for (const s of sections) {
      if (!main || (counts[s] ?? 0) > (counts[main] ?? 0)) main = s;
    }
  }

  const unclaimedEntries = list.filter((p, idx) => p?.kind === 'entry' && !claimed.has(idx));
  return { section: main ?? sections[0] ?? 'worldbook', sections, pack, unclaimedEntries };
}
return { EXT_SECTIONS, ALL_SECTIONS, EXT_SECTION_LABEL, KIND_BASE_SECTION, inspectExtensionPack, resolveSections };
})();

// entry/src/sha256.js
const m_entry_src_sha256 = (() => {
// SHA-256（十六进制）。酒馆用局域网 IP 的 http 打开时不是安全上下文，没有 crypto.subtle，
// 这时用下面的纯 JS 实现；两边结果和服务器的 node:crypto 一致（见 test/entry.test.js）。

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function sha256Bytes(bytes) {
  const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const len = bytes.length;
  const total = (((len + 9 + 63) >> 6) << 6) >>> 0;
  const buf = new Uint8Array(total);
  buf.set(bytes);
  buf[len] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(total - 8, Math.floor(len / 0x20000000));
  view.setUint32(total - 4, (len << 3) >>> 0);
  const w = new Uint32Array(64);
  for (let off = 0; off < total; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15];
      const b = w[i - 2];
      const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3);
      const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + S1 + ch + K[i] + w[i]) | 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) | 0;
      hh = g;
      g = f;
      f = e;
      e = (d + t1) | 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) | 0;
    }
    h[0] += a;
    h[1] += b;
    h[2] += c;
    h[3] += d;
    h[4] += e;
    h[5] += f;
    h[6] += g;
    h[7] += hh;
  }
  const out = new Uint8Array(32);
  const ov = new DataView(out.buffer);
  for (let i = 0; i < 8; i++) ov.setUint32(i * 4, h[i]);
  return out;
}

const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');

async function sha256Hex(text, cryptoObj = globalThis.crypto) {
  const bytes = new TextEncoder().encode(text);
  if (cryptoObj?.subtle) {
    try {
      return hex(new Uint8Array(await cryptoObj.subtle.digest('SHA-256', bytes)));
    } catch {
      // 落到纯 JS
    }
  }
  return hex(sha256Bytes(bytes));
}
return { sha256Bytes, sha256Hex };
})();

// entry/src/host.js
const m_entry_src_host = (() => {
// 酒馆助手把脚本放在 iframe 里跑：界面挂到外层的酒馆页面上，接口优先用脚本自己窗口上的。
// 这里把要用到的酒馆助手接口收成一个对象（tv），导入、卸载的逻辑只认它，测试时换成假的。

class EntryError extends Error {
  constructor(message, code) {
    super(message);
    this.code = code;
  }
}

function resolveHostWindow(scriptWindow) {
  try {
    const parent = scriptWindow.parent;
    if (parent && parent !== scriptWindow && parent.document?.documentElement) return parent;
  } catch {
    // 跨域拿不到外层，就留在自己窗口里
  }
  return scriptWindow;
}

function helperApi(scriptWindow, hostWindow) {
  return name => {
    const local = scriptWindow[name];
    if (typeof local === 'function') return local.bind(scriptWindow);
    try {
      const helper = hostWindow.TavernHelper?.[name];
      if (typeof helper === 'function') return helper.bind(hostWindow.TavernHelper);
    } catch {
      // 拿不到就当没有
    }
    return null;
  };
}

/** 订阅酒馆事件，统一回收；eventOn 可能返回函数，也可能返回 { stop } */
function eventBinder(api) {
  const stops = [];
  const on = (name, handler) => {
    const eventOn = api('eventOn');
    if (!eventOn || !name) return;
    try {
      const result = eventOn(name, handler);
      stops.push(typeof result === 'function' ? result : typeof result?.stop === 'function' ? () => result.stop() : () => {});
    } catch {
      // 事件名不存在时忽略
    }
  };
  const stopAll = () => {
    for (const stop of stops.splice(0)) {
      try {
        stop();
      } catch {
        // 已经停了
      }
    }
  };
  return { on, stopAll };
}

const REQUIRED = [
  'getCurrentCharacterId',
  'getCurrentCharacterName',
  'getCharWorldbookNames',
  'rebindCharWorldbooks',
  'getWorldbookNames',
  'getWorldbook',
  'createWorldbook',
  'deleteWorldbook',
  'updateWorldbookWith',
  'createWorldbookEntries',
  'deleteWorldbookEntries',
  'getTavernRegexes',
  'updateTavernRegexesWith',
  'getScriptTrees',
  'updateScriptTreesWith',
  'getVariables',
  'updateVariablesWith',
];

/** 酒馆本体（SillyTavern.getContext()）的接口：世界书要靠它立即存盘 */
const ST_REQUIRED = ['loadWorldInfo', 'saveWorldInfo', 'getRequestHeaders'];

function stContext(win) {
  try {
    return win.SillyTavern?.getContext?.() ?? null;
  } catch {
    return null;
  }
}

/** 酒馆助手的 builtin.saveSettings 就是酒馆自己的「立即存设置」（getContext 只给了延时版） */
function builtinSaveSettings(scriptWindow, hostWindow) {
  for (const get of [() => scriptWindow.builtin, () => hostWindow.TavernHelper?.builtin]) {
    try {
      const fn = get()?.saveSettings;
      if (typeof fn === 'function') return fn;
    } catch {
      // 拿不到就当没有
    }
  }
  return null;
}

/** 酒馆助手 4.11.3 的接口（签名按它自带的 @types 核对过） */
function createTavern(scriptWindow) {
  const win = resolveHostWindow(scriptWindow);
  const api = helperApi(scriptWindow, win);
  const calcMissing = () => [
    ...REQUIRED.filter(n => !api(n)),
    ...ST_REQUIRED.filter(n => typeof stContext(win)?.[n] !== 'function').map(n => `SillyTavern.${n}`),
  ];
  const need = name => {
    const fn = api(name);
    if (!fn) throw new EntryError(`酒馆助手缺少接口 ${name}：请把酒馆助手更新到 4.11 以上`);
    return fn;
  };
  const needSt = name => {
    const fn = stContext(win)?.[name];
    if (typeof fn !== 'function') throw new EntryError(`酒馆缺少接口 ${name}：请更新酒馆`);
    return fn;
  };
  // 酒馆助手改世界书走的是酒馆的延时保存，而且所有世界书共用一个：一秒内接着改另一本，前一本只改了内存、没进文件，刷新就没了。
  // 所以每改完一本就马上完整存一次（同时取消那次延时保存）
  const persisted = async (name, result) => {
    const data = await needSt('loadWorldInfo')(name);
    if (!data) throw new EntryError(`世界书「${name}」读不出来，没能存盘`, 'save-failed');
    await needSt('saveWorldInfo')(name, data, true);
    return result;
  };
  const CHAR = { type: 'character' };
  // 直接调酒馆后端：地址一律传字符串。脚本在 iframe 里，iframe 造的 URL 对象交给外层窗口的 fetch，
  // 外层用 instanceof URL 认不出它（每个窗口一套内置类）。TauriTavern 的请求转发层因此不接手，
  // 请求直接打到前端资源上，拿回一张 index.html，导入头像、读备份都会失败。
  const post = (path, body, init = {}) => win.fetch(new URL(path, win.location.href).href, {
    method: 'POST',
    headers: needSt('getRequestHeaders')(),
    body: JSON.stringify(body),
    ...init,
  });
  // 返回的是网页而不是数据：说明请求没到酒馆的接口（宿主没转发），别当成功
  const isPage = res => /html/i.test(String(res.headers?.get?.('content-type') ?? ''));
  const readJson = async (res, what, code) => {
    if (isPage(res)) throw new EntryError(`${what}：酒馆没有接住这个请求（返回的是网页，不是数据）`, code);
    try {
      return await res.json();
    } catch (err) {
      throw new EntryError(`${what}：酒馆返回的不是数据（${err?.message ?? err}）`, code);
    }
  };
  return {
    win,
    api,
    get missing() {
      return calcMissing();
    },
    version: () => ({ st: safe(() => api('getTavernVersion')?.()), th: safe(() => api('getTavernHelperVersion')?.()) }),
    charId: () => need('getCurrentCharacterId')(),
    charName: () => need('getCurrentCharacterName')(),
    // 卡的版本戳（角色卡 character_version，合卡时盖上）：导入记录记下它，戳变了就知道卡更新过。读不到就是 null
    cardVersion: () => {
      const v = safe(() => {
        const c = stContext(win);
        const ch = c?.characters?.[c?.characterId];
        return ch?.data?.character_version ?? ch?.character_version;
      });
      return typeof v === 'string' && v.trim() ? v.trim().slice(0, 40) : null;
    },
    // 酒馆里现有角色的头像 id；读不到就是 null（这时不判断旧角色在不在）
    charIds: () => {
      const list = safe(() => api('getCharacterIds')?.());
      return Array.isArray(list) ? list.map(String) : null;
    },
    charBooks: () => need('getCharWorldbookNames')('current'),
    rebindBooks: books => need('rebindCharWorldbooks')('current', books),
    bookNames: () => need('getWorldbookNames')(),
    getBook: name => need('getWorldbook')(name),
    createBook: name => need('createWorldbook')(name),
    deleteBook: name => need('deleteWorldbook')(name),
    updateBook: async (name, updater) => persisted(name, await need('updateWorldbookWith')(name, updater, { render: 'debounced' })),
    addEntries: async (name, entries) => persisted(name, await need('createWorldbookEntries')(name, entries, { render: 'debounced' })),
    deleteEntries: async (name, predicate) => persisted(name, await need('deleteWorldbookEntries')(name, predicate, { render: 'debounced' })),
    /** 直接问酒馆服务器这本书存在文件里的样子（不经过网页里的缓存）→ [{ name, content }] */
    savedEntries: async name => {
      const res = await post('/api/worldinfo/get', { name }, { cache: 'no-cache' });
      if (!res.ok) throw new EntryError(`读不到世界书「${name}」的存档（${res.status}）`, 'save-failed');
      const data = await readJson(res, `读世界书「${name}」的存档`, 'save-failed');
      return Object.values(data?.entries ?? {}).map(e => ({ name: String(e?.comment ?? ''), content: String(e?.content ?? '') }));
    },
    regexes: () => need('getTavernRegexes')(CHAR),
    updateRegexes: updater => need('updateTavernRegexesWith')(updater, CHAR),
    scripts: () => need('getScriptTrees')(CHAR),
    updateScripts: async updater => need('updateScriptTreesWith')(updater, CHAR),
    /** 存一张图片到酒馆的 user/images/<dir>/<name>.webp（酒馆 1.19 /api/images/upload），返回酒馆里的地址 */
    uploadImage: async (dir, name, base64) => {
      const res = await post('/api/images/upload', { image: base64, format: 'webp', ch_name: dir, filename: name });
      if (!res.ok) throw new EntryError(`酒馆没收下图片（${res.status}）`, 'image-failed');
      const raw = String((await readJson(res, '存图片', 'image-failed'))?.path ?? '').trim().replace(/^\/+/, '');
      const path = raw ? `/${raw}` : '';
      if (!path.startsWith('/user/images/') || path.includes('..')) throw new EntryError('酒馆存图片后给的地址不对', 'image-failed');
      return path;
    },
    /** 删酒馆 user/images 下的一张图片（只能删这个目录里的） */
    deleteImage: async path => {
      const res = await post('/api/images/delete', { path });
      if (!res.ok && res.status !== 404) throw new EntryError(`酒馆没删掉图片（${res.status}）`, 'image-failed');
      if (isPage(res)) throw new EntryError('删图片：酒馆没有接住这个请求（返回的是网页）', 'image-failed');
    },
    getGlobal: () => need('getVariables')({ type: 'global' }),
    updateGlobal: updater => need('updateVariablesWith')(updater, { type: 'global' }),
    // 导入记录、挂到角色上的单独世界书都存在酒馆设置里，酒馆默认等一秒才存，这期间刷新就丢了：写完马上存一次
    saveSettings: async () => {
      const fn = builtinSaveSettings(scriptWindow, win);
      if (fn) await fn();
    },
    scriptId: () => safe(() => api('getScriptId')?.()) ?? null,
  };
}

function safe(fn) {
  try {
    return fn();
  } catch {
    return null;
  }
}
return { EntryError, resolveHostWindow, eventBinder, createTavern };
})();

// entry/src/avatars.js
const m_entry_src_avatars = (() => {
// 龙族创意工坊头像与壁纸图像存储：保存至 user/images/lz-workshop-avatars/<hash>.webp 并登记全局变量
const AVATAR_KEY = '龙族工坊头像';
const AVATAR_DIR = 'lz-workshop-avatars';

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);

function readAvatarRows(tv) {
  let raw = null;
  try {
    raw = tv.getGlobal()?.[AVATAR_KEY] ?? null;
  } catch {}
  if (!isObj(raw) || !Array.isArray(raw.列表)) return [];
  return JSON.parse(JSON.stringify(raw.列表.filter(r => isObj(r) && typeof r.key === 'string' && typeof r.src === 'string')));
}

async function writeAvatarRows(tv, fn) {
  let out = null;
  await tv.updateGlobal(vars => {
    const cur = isObj(vars?.[AVATAR_KEY]) && Array.isArray(vars[AVATAR_KEY].列表) ? vars[AVATAR_KEY].列表 : [];
    out = fn(JSON.parse(JSON.stringify(cur)));
    return { ...vars, [AVATAR_KEY]: { 版本: 1, 列表: out } };
  });
  await tv.saveSettings();
  return out;
}

function avatarOwner(rows, key, skip) {
  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i];
    if (r.key !== key) continue;
    if (skip && r.作品 === skip.workId && r.角色 === skip.charId) continue;
    return r;
  }
  return null;
}

function bytesOf(b64) {
  const bin = globalThis.atob(String(b64 ?? ''));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
return { AVATAR_KEY, AVATAR_DIR, readAvatarRows, writeAvatarRows, avatarOwner, bytesOf };
})();

// entry/src/luck.js
const m_entry_src_luck = (() => {
// 龙族创意工坊命格气运包：登记于全局变量「龙族工坊气运」并与 lz-workshop-data:v1 及 window.LZExt.luckPacks 实时同步
const LUCK_KEY = '龙族工坊气运';
const LUCK_BACKUP = 'lz-workshop-luck:v1';
const DATA_STORE_KEY = 'lz-workshop-data:v1';

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const isValidRow = r => isObj(r) && typeof r.包名 === 'string' && Array.isArray(r.词条);

function readLuckRows(tv) {
  let raw = null;
  try {
    raw = tv.getGlobal()?.[LUCK_KEY] ?? null;
  } catch {}
  if (!Array.isArray(raw)) {
    try {
      const ls = tv.win?.localStorage?.getItem(LUCK_BACKUP);
      const parsed = ls ? JSON.parse(ls) : null;
      if (Array.isArray(parsed)) raw = parsed;
    } catch {}
  }
  if (!Array.isArray(raw)) return [];
  return JSON.parse(JSON.stringify(raw.filter(isValidRow)));
}

function syncLuckToHost(tv, rows) {
  const W = tv.win;
  if (!W) return;
  try {
    let bag = {};
    try {
      bag = JSON.parse(W.localStorage?.getItem(DATA_STORE_KEY) || '{}') || {};
    } catch {}
    bag.luck = rows.map(r => [r.key || `${r.作品}:0`, { 名称: r.包名, 词条: r.词条 }]);
    W.localStorage?.setItem(DATA_STORE_KEY, JSON.stringify(bag));
  } catch {}
  try {
    if (W.LZExt && typeof W.LZExt.registerLuckPack === 'function') {
      const existing = typeof W.LZExt.listLuckPacks === 'function' ? W.LZExt.listLuckPacks() : [];
      const wantIds = new Set(rows.map(r => r.key || `${r.作品}:0`));
      for (const old of existing) {
        const oldId = typeof old === 'string' ? old : old?.id;
        if (oldId && !wantIds.has(oldId)) W.LZExt.unregisterLuckPack?.(oldId, { persist: false });
      }
      for (const r of rows) {
        W.LZExt.registerLuckPack(r.key || `${r.作品}:0`, { 名称: r.包名, 词条: r.词条 }, { persist: true });
      }
    }
  } catch {}
}

async function writeLuckRows(tv, fn) {
  let out = [];
  await tv.updateGlobal(vars => {
    const cur = Array.isArray(vars?.[LUCK_KEY]) ? vars[LUCK_KEY].filter(isValidRow) : [];
    out = fn(JSON.parse(JSON.stringify(cur)));
    return { ...vars, [LUCK_KEY]: out };
  });
  await tv.saveSettings();
  try {
    tv.win?.localStorage?.setItem(LUCK_BACKUP, JSON.stringify(out));
  } catch {}
  syncLuckToHost(tv, out);
  return out;
}

function luckClashWithInstalled(rows, packName, items, skip) {
  const names = new Set(Array.isArray(items) ? items.map(x => x?.名称).filter(Boolean) : []);
  const dupTraits = [];
  let samePackOwner = null;
  for (const r of rows) {
    if (!isValidRow(r)) continue;
    if (r.角色 && skip?.charId && r.角色 !== skip.charId) continue;
    if (skip?.workId && r.作品 === skip.workId) continue;
    if (!samePackOwner && packName && r.包名 === packName) samePackOwner = r;
    if (names.size) {
      for (const it of r.词条) {
        if (it?.名称 && names.has(it.名称)) dupTraits.push({ name: it.名称, owner: r.作品名 || r.作品 });
      }
    }
  }
  return { samePackOwner, dupTraits };
}
return { LUCK_KEY, LUCK_BACKUP, readLuckRows, syncLuckToHost, writeLuckRows, luckClashWithInstalled };
})();

// entry/src/arsenal.js
const m_entry_src_arsenal = (() => {
// 龙族创意工坊言灵与炼金武备包：登记于全局变量「龙族工坊武备」并与 lz-workshop-data:v1 及 window.LZExt.arsenalPacks 实时同步
const ARSENAL_KEY = '龙族工坊武备';
const ARSENAL_BACKUP = 'lz-workshop-arsenal:v1';
const DATA_STORE_KEY = 'lz-workshop-data:v1';

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const isValidRow = r => isObj(r) && typeof r.包名 === 'string' && (Array.isArray(r.言灵) || Array.isArray(r.装备));

function readArsenalRows(tv) {
  let raw = null;
  try {
    raw = tv.getGlobal()?.[ARSENAL_KEY] ?? null;
  } catch {}
  if (!Array.isArray(raw)) {
    try {
      const ls = tv.win?.localStorage?.getItem(ARSENAL_BACKUP);
      const parsed = ls ? JSON.parse(ls) : null;
      if (Array.isArray(parsed)) raw = parsed;
    } catch {}
  }
  if (!Array.isArray(raw)) return [];
  return JSON.parse(JSON.stringify(raw.filter(isValidRow)));
}

function syncArsenalToHost(tv, rows) {
  const W = tv.win;
  if (!W) return;
  try {
    let bag = {};
    try {
      bag = JSON.parse(W.localStorage?.getItem(DATA_STORE_KEY) || '{}') || {};
    } catch {}
    bag.arsenal = rows.map(r => [r.key || `${r.作品}:arsenal:0`, { 名称: r.包名, 言灵: r.言灵 || [], 装备: r.装备 || [] }]);
    W.localStorage?.setItem(DATA_STORE_KEY, JSON.stringify(bag));
  } catch {}
  try {
    if (W.LZExt && typeof W.LZExt.registerArsenalPack === 'function') {
      const existing = typeof W.LZExt.listArsenalPacks === 'function' ? W.LZExt.listArsenalPacks() : [];
      const wantIds = new Set(rows.map(r => r.key || `${r.作品}:arsenal:0`));
      for (const old of existing) {
        const oldId = typeof old === 'string' ? old : old?.id;
        if (oldId && !wantIds.has(oldId)) W.LZExt.unregisterArsenalPack?.(oldId, { persist: false });
      }
      for (const r of rows) {
        W.LZExt.registerArsenalPack(r.key || `${r.作品}:arsenal:0`, { 名称: r.包名, 言灵: r.言灵 || [], 装备: r.装备 || [] }, { persist: true });
      }
    }
  } catch {}
}

async function writeArsenalRows(tv, fn) {
  let out = [];
  await tv.updateGlobal(vars => {
    const cur = Array.isArray(vars?.[ARSENAL_KEY]) ? vars[ARSENAL_KEY].filter(isValidRow) : [];
    out = fn(JSON.parse(JSON.stringify(cur)));
    return { ...vars, [ARSENAL_KEY]: out };
  });
  await tv.saveSettings();
  try {
    tv.win?.localStorage?.setItem(ARSENAL_BACKUP, JSON.stringify(out));
  } catch {}
  syncArsenalToHost(tv, out);
  return out;
}

function arsenalClashWithInstalled(rows, packName, skip) {
  let samePackOwner = null;
  for (const r of rows) {
    if (!isValidRow(r)) continue;
    if (r.角色 && skip?.charId && r.角色 !== skip.charId) continue;
    if (skip?.workId && r.作品 === skip.workId) continue;
    if (!samePackOwner && packName && r.包名 === packName) {
      samePackOwner = r;
      break;
    }
  }
  return { samePackOwner };
}
return { ARSENAL_KEY, ARSENAL_BACKUP, readArsenalRows, syncArsenalToHost, writeArsenalRows, arsenalClashWithInstalled };
})();

// entry/src/themes.js
const m_entry_src_themes = (() => {
// 龙族创意工坊零代码双主题沙盒包（状态栏主题 bar-theme + 正文美化主题 prose-theme）
// 登记于全局变量「龙族工坊主题」，并实时同步至 localStorage['lz-workshop-themes:v1'] 与 window.__LZ_THEMES__ / window.LZExt。
const THEME_KEY = '龙族工坊主题';
const THEME_STORE_KEY = 'lz-workshop-themes:v1';

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const isValidRow = r => isObj(r) && typeof r.id === 'string' && (r.target === 'bar' || r.target === 'prose') && isObj(r.theme);

function readThemeRows(tv) {
  let raw = null;
  try {
    raw = tv.getGlobal()?.[THEME_KEY] ?? null;
  } catch {}
  if (!Array.isArray(raw)) return [];
  return JSON.parse(JSON.stringify(raw.filter(isValidRow)));
}

function syncThemesToHost(tv, rows) {
  const W = tv.win;
  if (!W) return;
  const barList = [];
  const proseList = [];
  for (const r of rows) {
    if (r.target === 'bar') barList.push(r.theme);
    else if (r.target === 'prose') proseList.push(r.theme);
  }
  try {
    W.localStorage?.setItem(THEME_STORE_KEY, JSON.stringify({ bar: barList, prose: proseList }));
  } catch {}

  try {
    const reg = W.__LZ_THEMES__;
    if (reg && typeof reg.register === 'function') {
      const wantBar = new Set(barList.map(t => t.id));
      const wantProse = new Set(proseList.map(t => t.id));
      for (const old of reg.listBar?.() || []) {
        if (old?.source === 'workshop' && !wantBar.has(old.id)) reg.unregister('bar', old.id, { persist: false, silent: true });
      }
      for (const old of reg.listProse?.() || []) {
        if (old?.source === 'workshop' && !wantProse.has(old.id)) reg.unregister('prose', old.id, { persist: false, silent: true });
      }
      for (const t of barList) reg.register('bar', t, { persist: false, silent: true, source: 'workshop' });
      for (const t of proseList) reg.register('prose', t, { persist: false, silent: true, source: 'workshop' });
    }
    const CEv = W.CustomEvent || (typeof CustomEvent === 'function' ? CustomEvent : null);
    if (CEv && typeof W.dispatchEvent === 'function') {
      W.dispatchEvent(new CEv('lz-theme-registry-changed', { detail: { source: 'workshop' } }));
    }
    W.LZBar?.refresh?.();
    W.LZProse?.refresh?.();
  } catch {}
}

async function writeThemeRows(tv, fn) {
  let out = [];
  await tv.updateGlobal(vars => {
    const cur = Array.isArray(vars?.[THEME_KEY]) ? vars[THEME_KEY].filter(isValidRow) : [];
    out = fn(JSON.parse(JSON.stringify(cur)));
    return { ...vars, [THEME_KEY]: out };
  });
  await tv.saveSettings();
  syncThemesToHost(tv, out);
  return out;
}

function themeClashWithInstalled(rows, target, themeId, skip) {
  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i];
    if (!isValidRow(r)) continue;
    if (r.角色 && skip?.charId && r.角色 !== skip.charId) continue;
    if (skip?.workId && r.作品 === skip.workId) continue;
    if (r.target === target && r.id === themeId) return r;
  }
  return null;
}
return { THEME_KEY, THEME_STORE_KEY, readThemeRows, syncThemesToHost, writeThemeRows, themeClashWithInstalled };
})();

// entry/src/saves.js
const m_entry_src_saves = (() => {
// 龙族开局存档仓库：与 变量系统/源码/开局/建档.js 的 createDragonSaveStore 读写同一份全局变量「龙族开局存档」与备份 lz-opening-saves:v1。
const LZ_SAVE = Object.freeze({
  KEY: '龙族开局存档',
  BACKUP: 'lz-opening-saves:v1',
  LIMIT: 30,
  AUTO: '上次开局',
  FORMAT: '龙族开局存档',
  NAME_MAX: 60,
  DRAFT_MAX: 4 * 1024 * 1024,
});

function createSaveStore(io = {}) {
  const K = LZ_SAVE;
  const now = io.now || (() => new Date());
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const copy = v => JSON.parse(JSON.stringify(v));
  const cleanStr = v => (typeof v === 'string' ? v : v == null ? '' : String(v));
  const cleanName = s => cleanStr(s).replace(/[\u0000-\u001f\u007f]/gu, '').replace(/\s+/gu, ' ').trim().slice(0, K.NAME_MAX);
  const newId = () => 'lz_' + now().getTime().toString(36) + '_' + Math.random().toString(36).slice(2, 7);

  function checkDraft(d) {
    if (!isObj(d)) return '存档中没有建档草稿对象';
    let s;
    try {
      s = JSON.stringify(d);
    } catch {
      return '存档草稿无法序列化';
    }
    if (s.length > K.DRAFT_MAX) return '存档体积超过 4 MB 上限';
    return null;
  }

  function cleanItem(x) {
    if (!isObj(x) || checkDraft(x.草稿)) return null;
    const out = {
      id: cleanStr(x.id) || newId(),
      名: cleanName(x.名) || '未命名秘档',
      时间: cleanStr(x.时间) || now().toISOString(),
      草稿: copy(x.草稿),
    };
    if (x.自动) out.自动 = true;
    if (isObj(x.来源) && x.来源.作品 != null) {
      out.来源 = { 作品: cleanStr(x.来源.作品), 作品名: cleanName(x.来源.作品名) || '', 版本: Number(x.来源.版本) || 1 };
    }
    return out;
  }

  function readBackup() {
    try {
      const raw = io.storage && io.storage.getItem(K.BACKUP);
      const arr = raw ? JSON.parse(raw) : null;
      return Array.isArray(arr) ? arr.map(cleanItem).filter(Boolean) : [];
    } catch {
      return [];
    }
  }

  function writeBackup(list) {
    try {
      if (io.storage) io.storage.setItem(K.BACKUP, JSON.stringify(list));
    } catch {}
  }

  function readRaw() {
    let vars = null;
    try {
      vars = io.getGlobal && io.getGlobal();
    } catch {
      vars = null;
    }
    if (!isObj(vars)) return { list: readBackup(), fromBackup: true, missing: true };
    const v = vars[K.KEY];
    if (!isObj(v) || !Array.isArray(v.列表)) return { list: [], missing: true };
    return { list: v.列表.map(cleanItem).filter(Boolean), missing: false };
  }

  const order = list => list.slice().sort((a, b) => (b.自动 ? 1 : 0) - (a.自动 ? 1 : 0) || String(b.时间).localeCompare(String(a.时间)));

  function list() {
    const r = readRaw();
    if (r.missing && !r.fromBackup) {
      const b = readBackup();
      if (b.length) return order(b);
    }
    return order(r.list);
  }

  async function write(fn) {
    if (!io.updateGlobal) {
      const cur = readBackup();
      const res = fn(cur);
      if (res && res.error) return { ok: false, ...res };
      const next = Array.isArray(res) ? res : res.list;
      writeBackup(next);
      return { ok: true, ...(Array.isArray(res) ? {} : res) };
    }
    let result;
    await io.updateGlobal(vars => {
      if (!isObj(vars)) vars = {};
      const cur = isObj(vars[K.KEY]) && Array.isArray(vars[K.KEY].列表) ? vars[K.KEY].列表.map(cleanItem).filter(Boolean) : readBackup();
      const next = fn(cur);
      if (next && next.error) {
        result = next;
        return vars;
      }
      const out = Array.isArray(next) ? next : next.list;
      result = Array.isArray(next) ? { ok: true } : next;
      vars[K.KEY] = { 版本: 1, 列表: out };
      return vars;
    });
    if (!result || !result.error) writeBackup(readRaw().list);
    return result && result.error ? { ok: false, ...result } : { ok: true, ...(result || {}) };
  }

  function uniqueName(v, name) {
    const base = cleanName(name) || '工坊秘档';
    const taken = new Set(v.map(x => x.名));
    if (!taken.has(base) && base !== K.AUTO) return base;
    for (let i = 2; ; i += 1) {
      const n = cleanName(`${base.slice(0, K.NAME_MAX - 6)}（${i}）`);
      if (!taken.has(n)) return n;
    }
  }

  function addFromWork(work, items) {
    const src = {
      作品: cleanStr(work && work.id),
      作品名: cleanName((work && (work.名 || work.title)) || ''),
      版本: Number(work && (work.版本 || work.version)) || 1,
    };
    for (const it of items) {
      const bad = checkDraft(it && it.草稿);
      if (bad) return Promise.resolve({ ok: false, error: `「${cleanName(it && it.名) || '未命名'}」：${bad}` });
    }
    return write(v => {
      const rest = v.filter(x => !(x.来源 && x.来源.作品 === src.作品));
      if (rest.length + items.length > K.LIMIT) {
        return { error: `存档槽超过上限 ${K.LIMIT} 份（现有 ${rest.length} 份，待导入 ${items.length} 份），请先在开局秘档库中清理` };
      }
      const ids = [];
      const out = rest.slice();
      for (const it of items) {
        const id = newId() + ids.length;
        out.push({ id, 名: uniqueName(out, it.名), 时间: now().toISOString(), 草稿: copy(it.草稿), 来源: src });
        ids.push(id);
      }
      return { list: out, ids };
    });
  }

  function removeByWork(workId) {
    const wid = cleanStr(workId);
    return write(v => v.filter(x => !(x.来源 && x.来源.作品 === wid)));
  }

  return { LIMIT: K.LIMIT, AUTO: K.AUTO, FORMAT: K.FORMAT, cleanName, list, addFromWork, removeByWork };
}
return { LZ_SAVE, createSaveStore };
})();

// entry/src/store.js
const m_entry_src_store = (() => {
// 龙族创意工坊导入记录与独立备份世界书（与斗罗工坊完全隔离，共存同一酒馆互不干扰）
const { EntryError } = m_entry_src_host;
const STATE_KEY = 'lz_workshop';
const BACKUP_BOOK = '龙族创意工坊·备份（勿删）';
const KEEP_PREFIX = '【卸载留档】';

const KIND_LABEL = { entry: '条目', regex: '正则', script: '脚本' };
const BACKUP_NAME = /^bk-([a-z0-9]+)/;

const blank = () => ({ v: 1, records: [], lastCheck: 0 });

function readState(tv) {
  let raw = null;
  try {
    raw = tv.getGlobal()?.[STATE_KEY] ?? null;
  } catch {}
  if (!raw || typeof raw !== 'object' || raw.v !== 1 || !Array.isArray(raw.records)) return blank();
  const copy = JSON.parse(JSON.stringify(raw));
  return {
    v: 1,
    records: copy.records.filter(r => r && typeof r === 'object' && typeof r.workId === 'string' && Array.isArray(r.items)),
    lastCheck: Number(copy.lastCheck) || 0,
  };
}

async function writeState(tv, state) {
  const value = JSON.parse(JSON.stringify(state));
  await tv.updateGlobal(vars => ({ ...vars, [STATE_KEY]: value }));
  await tv.saveSettings();
}

function touchLastCheck(tv, time) {
  return tv.updateGlobal(vars => {
    const cur = vars?.[STATE_KEY];
    return cur && typeof cur === 'object' ? { ...vars, [STATE_KEY]: { ...cur, lastCheck: time } } : vars;
  });
}

const backupId = name => BACKUP_NAME.exec(String(name ?? ''))?.[1] ?? null;

async function writeBackups(tv, list) {
  if (!list.length) return;
  if (!tv.bookNames().includes(BACKUP_BOOK)) await tv.createBook(BACKUP_BOOK);
  const rows = list.map(b => ({
    name: `bk-${b.id}｜${KIND_LABEL[b.kind] ?? b.kind}｜${b.name}`.slice(0, 200),
    enabled: false,
    strategy: { type: 'constant', keys: [] },
    content: JSON.stringify({ v: 1, kind: b.kind, data: b.data }),
  }));
  await tv.addEntries(BACKUP_BOOK, rows);
  let saved = null;
  try {
    saved = new Map((await tv.savedEntries(BACKUP_BOOK)).map(e => [e.name, e.content]));
  } catch {}
  if (!saved || rows.some(r => saved.get(r.name) !== r.content)) {
    const ids = new Set(list.map(b => b.id));
    try {
      await tv.deleteEntries(BACKUP_BOOK, e => ids.has(backupId(e.name)));
    } catch {}
    throw new EntryError('原版备份未能成功落盘到酒馆世界书文件，已中止导入，未改动任何内容', 'backup-failed');
  }
}

async function readBackups(tv, ids) {
  const out = new Map();
  if (!ids.size || !tv.bookNames().includes(BACKUP_BOOK)) return out;
  for (const e of await tv.getBook(BACKUP_BOOK)) {
    const id = backupId(e.name);
    if (!id || !ids.has(id)) continue;
    try {
      const parsed = JSON.parse(e.content);
      if (parsed?.v === 1) out.set(id, { kind: parsed.kind, data: parsed.data });
    } catch {}
  }
  return out;
}

async function deleteBackups(tv, ids) {
  if (!ids.size || !tv.bookNames().includes(BACKUP_BOOK)) return;
  const { worldbook } = (await tv.deleteEntries(BACKUP_BOOK, e => ids.has(backupId(e.name)))) ?? {};
  if (Array.isArray(worldbook) && !worldbook.length) await tv.deleteBook(BACKUP_BOOK);
}
return { STATE_KEY, BACKUP_BOOK, KEEP_PREFIX, readState, writeState, touchLastCheck, writeBackups, readBackups, deleteBackups };
})();

// entry/src/core.js
const m_entry_src_core = (() => {
// 龙族创意工坊卡内入口核心（preflight / import / importMany / uninstall / recordsHealth）
// 支持 8 大部件类型：entry、regex、script、avatar、save、luck、arsenal、theme，全程原子备份与卸载还原。

const { analyzeCode } = m_shared_codeflags;
const { isBookStamp, isCoreScript, isManagedExtEntry } = m_shared_longzu;
const { KINDS, KIND_OPS, LIMITS, PartError, hashInput, normalizePart, oneLine } = m_shared_parts;
const { arsenalClashWithInstalled, readArsenalRows, writeArsenalRows } = m_entry_src_arsenal;
const { AVATAR_DIR, avatarOwner, bytesOf, readAvatarRows, writeAvatarRows } = m_entry_src_avatars;
const { EntryError } = m_entry_src_host;
const { luckClashWithInstalled, readLuckRows, writeLuckRows } = m_entry_src_luck;
const { sha256Bytes, sha256Hex } = m_entry_src_sha256;
const { BACKUP_BOOK, KEEP_PREFIX, deleteBackups, readBackups, readState, writeBackups, writeState } = m_entry_src_store;
const { readThemeRows, themeClashWithInstalled, writeThemeRows } = m_entry_src_themes;
const ENTRY_VERSION = '1.0.0';
const KIND_LABEL = {
  entry: '条目',
  regex: '正则',
  script: '脚本',
  luck: '命格气运',
  arsenal: '言灵武备',
  theme: '主题美化',
  avatar: '头像/壁纸',
  save: '开局存档',
};
const OP_LABEL = { add: '新添', replace: '替换', disable: '停用' };

const HASH = /^[0-9a-f]{64}$/;
const WORK_ID = /^[A-Za-z0-9_-]{1,40}$/;
const MAX_PARTS = 3000;
const MAX_BATCH = 30;
const TARGET_MARK = '龙族力量体系';
const NO_BOOK_NOTE = name => `主世界书「${name}」尚未安装：请先在开局封面或状态栏热更新面板点击“安装主世界书”，装好后再导入`;
const BOOK_VER = /^[0-9a-f]{12}$/;
const CHANGED = '导入途中该项已被外部改动，已跳过写入';
const hexOf = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');

function randomHex(bytes) {
  const a = new Uint8Array(bytes);
  globalThis.crypto.getRandomValues(a);
  return Array.from(a, b => b.toString(16).padStart(2, '0')).join('');
}

function uuid() {
  const h = randomHex(16);
  const variant = ((parseInt(h[16], 16) & 3) | 8).toString(16);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-${variant}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

async function hashOf(kind, obj) {
  try {
    return await sha256Hex(hashInput(kind, normalizePart(kind, obj)));
  } catch (err) {
    if (err instanceof PartError) return null;
    throw err;
  }
}

const isRegExp = v => Object.prototype.toString.call(v) === '[object RegExp]';
const plain = v => JSON.parse(JSON.stringify(v, (_k, x) => (isRegExp(x) ? String(x) : x)));

function flatScripts(trees) {
  const out = [];
  const walk = list => {
    for (const t of Array.isArray(list) ? list : []) {
      if (!t || typeof t !== 'object') continue;
      if (t.type === 'folder') {
        const sub = Array.isArray(t.scripts) ? t.scripts : Array.isArray(t.value) ? t.value : [];
        walk(sub);
      } else out.push(t);
    }
  };
  walk(trees);
  return out;
}

function scriptSlot(trees, id) {
  for (let i = 0; i < trees.length; i++) {
    const t = trees[i];
    if (!t || typeof t !== 'object') continue;
    if (t.type === 'folder') {
      const sub = Array.isArray(t.scripts) ? t.scripts : Array.isArray(t.value) ? t.value : null;
      if (sub) {
        const hit = scriptSlot(sub, id);
        if (hit) return hit;
      }
    } else if (t.id === id) {
      return { list: trees, i };
    }
  }
  return null;
}

const entryKey = (book, uid) => `entry:${book}#${uid}`;
const charKey = (charId, kind, id) => `${charId}|${kind}:${id}`;
const nameOf = (kind, obj) => String((kind === 'regex' ? obj?.script_name : obj?.name) ?? '');
const sameName = (kind, obj, name) => oneLine(nameOf(kind, obj), LIMITS.name) === name;
const retireName = name => `${KEEP_PREFIX}${name}`.slice(0, LIMITS.name);

class Local {
  constructor(tv) {
    this.tv = tv;
    this.charId = tv.charId();
    if (!this.charId) throw new EntryError('请先在酒馆里打开一张角色卡', 'no-character');
    this.charName = tv.charName() ?? '';
    this.cardVer = tv.cardVersion?.() ?? null;
    const books = tv.charBooks() ?? {};
    const named = books.primary || null;
    this.primary = named && this.tv.bookNames().includes(named) ? named : null;
    this.primaryMissing = named && !this.primary ? named : null;
    this.books = new Map();
    this.memo = new WeakMap();
  }

  async version() {
    if (this._ver !== undefined) return this._ver;
    let book = null;
    try {
      const stamp = (await this.book(this.primary)).find(e => isBookStamp(e.name));
      const v = stamp ? JSON.parse(stamp.content)?.书版本 : null;
      if (BOOK_VER.test(String(v))) book = v;
    } catch {}
    this._ver = book ? `${this.cardVer ?? ''}|${book}` : this.cardVer;
    return this._ver;
  }

  async book(name) {
    if (!name) return [];
    if (!this.books.has(name)) this.books.set(name, this.tv.bookNames().includes(name) ? await this.tv.getBook(name) : []);
    return this.books.get(name);
  }

  regexes() {
    return (this._regexes ??= this.tv.regexes() ?? []);
  }

  scripts() {
    return (this._scripts ??= flatScripts(this.tv.scripts()));
  }

  avatarRows() {
    return (this._avatars ??= readAvatarRows(this.tv));
  }

  luckRows() {
    return (this._lucks ??= readLuckRows(this.tv));
  }

  arsenalRows() {
    return (this._arsenals ??= readArsenalRows(this.tv));
  }

  themeRows() {
    return (this._themes ??= readThemeRows(this.tv));
  }

  async hash(kind, obj) {
    if (!this.memo.has(obj)) this.memo.set(obj, await hashOf(kind, obj));
    return this.memo.get(obj);
  }
}

async function locate(local, kind, target) {
  if (kind === 'entry') {
    const book = local.primary;
    if (!book) return null;
    const entries = await local.book(book);
    const named = entries.filter(e => sameName('entry', e, target.key));
    let hit = named[0] ?? null;
    let how = 'name';
    if (named.length > 1) {
      for (const e of named) {
        if ((await local.hash('entry', e)) === target.hash) {
          hit = e;
          break;
        }
      }
    }
    if (!hit && target.alt != null) {
      hit = entries.find(e => String(e.uid) === String(target.alt)) ?? null;
      how = 'uid';
    }
    if (!hit) return null;
    return { obj: hit, how, loc: { book, uid: hit.uid }, locKey: entryKey(book, hit.uid), hash: await local.hash('entry', hit) };
  }
  if (kind === 'regex' || kind === 'script') {
    const list = kind === 'regex' ? local.regexes() : local.scripts();
    let hit = list.find(x => x.id === target.key) ?? null;
    let how = 'id';
    if (!hit && target.alt != null) {
      const named = list.filter(x => sameName(kind, x, target.alt));
      if (named.length === 1) [hit, how] = [named[0], 'name'];
    }
    if (!hit) return null;
    return { obj: hit, how, loc: { id: hit.id }, locKey: charKey(local.charId, kind, hit.id), hash: await local.hash(kind, hit) };
  }
  return null;
}

async function liveAt(local, it) {
  const { loc } = it;
  if (!loc) return null;
  let obj;
  if (it.kind === 'entry') obj = (await local.book(loc.book)).find(e => e.uid === loc.uid);
  else if (it.kind === 'regex') obj = local.regexes().find(r => r.id === loc.id);
  else if (it.kind === 'script') obj = local.scripts().find(s => s.id === loc.id);
  if (obj == null) return null;
  return { obj, hash: await local.hash(it.kind, obj) };
}

const TRACKED = new Set(['entry', 'regex', 'script']);

async function itemHealth(local, it) {
  if (!TRACKED.has(it.kind) || !it.loc) return 'ok';
  const live = await liveAt(local, it);
  if (!live) return 'lost';
  if (live.hash === it.hash) return 'ok';
  const mine = sameName(it.kind, live.obj, it.name) || (it.target?.name != null && sameName(it.kind, live.obj, it.target.name));
  return mine ? 'changed' : 'lost';
}

async function recordHealth(local, rec) {
  const h = { tracked: 0, ok: 0, changed: 0, lost: 0, of: new Map() };
  for (const it of rec.items) {
    if (!TRACKED.has(it.kind) || !it.loc) continue;
    const s = await itemHealth(local, it);
    h.tracked++;
    h[s]++;
    h.of.set(it, s);
  }
  const ver = await local.version();
  const verMoved = Boolean(ver) && (rec.cardVer ?? null) !== ver;
  h.stale = h.tracked > 0 && ((verMoved && h.ok < h.tracked) || (h.lost > 0 && h.ok === 0));
  return h;
}

const skipOf = (h, repair) => new Set([...h.of].filter(([, s]) => s === 'lost' || (s === 'changed' && (repair || h.stale))).map(([it]) => it));
const findRecord = (state, workId, charId) => state.records.find(r => r.workId === workId && r.charId === charId) ?? null;

function topOwner(records, locKey) {
  for (let i = records.length - 1; i >= 0; i--) {
    const item = records[i].items.find(it => it.locKey === locKey);
    if (item) return { record: records[i], item };
  }
  return null;
}

async function isTarget(local) {
  if (/龙族/i.test(local.charName)) return true;
  return (await local.book(local.primary)).some(e => e.name === TARGET_MARK);
}

async function hasTwin(local, p, mineKeys) {
  const list = p.kind === 'entry' ? await local.book(local.primary) : p.kind === 'regex' ? local.regexes() : local.scripts();
  for (const x of list) {
    const key = p.kind === 'entry' ? entryKey(local.primary, x.uid) : charKey(local.charId, p.kind, x.id);
    if (!mineKeys.has(key) && sameName(p.kind, x, p.name) && (await local.hash(p.kind, x)) === p.hash) return true;
  }
  return false;
}

function avatarState(local, work, p) {
  const other = avatarOwner(local.avatarRows(), p.key, { workId: work.id, charId: local.charId });
  if (other) return { state: 'taken', note: `《${other.作品名 || other.作品}》也登记过该角色图像：导入后优先显示本版` };
  return { state: 'ready', note: '存入酒馆图像库并同步状态栏头像/壁纸映射' };
}

function luckState(local, work, p) {
  const { samePackOwner, dupTraits } = luckClashWithInstalled(local.luckRows(), p.name, p.data?.词条, { workId: work.id, charId: local.charId });
  if (dupTraits.length) {
    const sample = dupTraits.slice(0, 3).map(d => `「${d.name}」`).join('、');
    return { state: 'taken', note: `与已装作品有 ${dupTraits.length} 条命格重名（${sample}），其余照常并入命格星盘` };
  }
  if (samePackOwner) return { state: 'taken', note: `《${samePackOwner.作品名 || samePackOwner.作品}》也装了同名命格包` };
  return { state: 'ready', note: '零代码并入开局「命格气运星盘」词条池' };
}

function arsenalState(local, work, p) {
  const { samePackOwner } = arsenalClashWithInstalled(local.arsenalRows(), p.name, { workId: work.id, charId: local.charId });
  if (samePackOwner) return { state: 'taken', note: `《${samePackOwner.作品名 || samePackOwner.作品}》也装了同名武备包` };
  return { state: 'ready', note: '零代码并入开局「言灵周期表」与「炼金武备库」' };
}

function themeState(local, work, p) {
  const t = p.data?.target || 'bar';
  const tid = p.data?.id || '';
  const clash = tid ? themeClashWithInstalled(local.themeRows(), t, tid, { workId: work.id, charId: local.charId }) : null;
  if (clash) return { state: 'taken', note: `《${clash.作品名 || clash.作品}》也注册过主题 ID「${tid}」，导入后将覆盖生效` };
  return {
    state: 'ready',
    note: t === 'prose' ? '零代码沙盒注入正文阅读美化（右上角 Aa 即刻可选）' : '零代码沙盒注入状态栏主题（状态栏 › 设置 即刻可选）',
  };
}

async function partState(local, state, work, mineKeys, ownScriptId, p) {
  if (p.kind === 'avatar') return avatarState(local, work, p);
  if (p.kind === 'luck') return luckState(local, work, p);
  if (p.kind === 'arsenal') return arsenalState(local, work, p);
  if (p.kind === 'theme') return themeState(local, work, p);
  if (p.op === 'add') {
    if (p.kind === 'entry') {
      if (work.wbMode === 'separate') return { state: 'ready' };
      if (!local.primary) {
        return { state: 'missing', note: local.primaryMissing ? NO_BOOK_NOTE(local.primaryMissing) : '当前角色未绑定主世界书，会跳过' };
      }
      if (isBookStamp(p.name)) return { state: 'missing', note: '世界书版本戳受系统保护，不可新添同名条目' };
    }
    return (await hasTwin(local, p, mineKeys)) ? { state: 'same', note: '本地已有完全一致的内容，将跳过' } : { state: 'ready' };
  }
  const hit = await locate(local, p.kind, p.target);
  if (!hit) return p.kind === 'entry' && local.primaryMissing ? { state: 'missing', note: NO_BOOK_NOTE(local.primaryMissing) } : { state: 'missing' };
  if (p.kind === 'entry' && isBookStamp(hit.obj.name)) return { state: 'missing', note: '世界书版本戳受系统保护，将跳过' };
  if (p.kind === 'script' && ownScriptId && hit.obj.id === ownScriptId) {
    return { state: 'missing', note: '「龙族创意工坊」入口脚本本身受保护，将跳过' };
  }
  const owner = topOwner(state.records, hit.locKey);
  if (owner && owner.record.workId !== work.id) {
    return { state: 'taken', note: `已被《${owner.record.title}》${OP_LABEL[owner.item.op] ?? '改'}过，导入将叠在上方，卸载按序还原`, hit };
  }
  if (owner) return { state: 'ready', note: '将先撤下旧版再写入新版', hit };
  if (p.op === 'disable') {
    if (hit.obj.enabled === false) return { state: 'same', note: '本地已是关闭状态，将跳过', hit };
  } else if (hit.hash === p.hash) {
    return { state: 'same', note: '与本地现状完全一致，将跳过', hit };
  }
  if (hit.hash !== p.target.hash) {
    return { state: 'modified', hit };
  }
  return { state: 'ready', hit };
}

function checkWork(w) {
  if (!w || typeof w !== 'object' || !WORK_ID.test(String(w.id ?? ''))) throw new EntryError('作品元数据无效', 'bad-payload');
  const version = Number(w.version);
  if (!Number.isInteger(version) || version < 1) throw new EntryError('作品版本号无效', 'bad-payload');
  return {
    id: String(w.id),
    title: oneLine(w.title, 80) || '未命名作品',
    author: { id: oneLine(w.author?.id, 40), name: oneLine(w.author?.name, 60) },
    version,
    wbMode: w.wbMode === 'separate' ? 'separate' : 'merge',
    bookName: oneLine(w.bookName, 80) || null,
  };
}

function checkParts(list) {
  if (!Array.isArray(list) || !list.length || list.length > MAX_PARTS) throw new EntryError('作品部件清单无效', 'bad-payload');
  const ids = new Set();
  return list.map(p => {
    if (!p || typeof p !== 'object' || !Number.isInteger(p.id) || ids.has(p.id) || !KINDS.includes(p.kind) || !KIND_OPS[p.kind].includes(p.op)) {
      throw new EntryError('作品内含格式异常的部件项', 'bad-payload');
    }
    if (p.op !== 'disable' && !HASH.test(String(p.hash))) throw new EntryError('部件缺少完整性校验码', 'bad-payload');
    if (p.kind === 'avatar' && (typeof p.key !== 'string' || !p.key.includes('|'))) throw new EntryError('头像部件缺少角色键', 'bad-payload');
    ids.add(p.id);
    let target = null;
    if (p.op !== 'add') {
      const t = p.target;
      if (!t || typeof t !== 'object' || typeof t.key !== 'string' || !t.key) throw new EntryError('缺少替换目标', 'bad-payload');
      target = { key: t.key, alt: t.alt == null ? null : String(t.alt), name: oneLine(t.name, LIMITS.name) || t.key, hash: HASH.test(String(t.hash)) ? t.hash : null };
    }
    return {
      id: p.id,
      kind: p.kind,
      op: p.op,
      name: oneLine(p.name, LIMITS.name) || KIND_LABEL[p.kind],
      target,
      hash: p.op === 'disable' ? null : p.hash,
      ...(p.data ? { data: p.data } : {}),
      ...(p.kind === 'avatar' ? { key: oneLine(p.key, 100) } : {}),
    };
  });
}

function uniqueBookName(existing, base) {
  const clean = oneLine(base, 60).replace(/[\\/:*?"<>|]/g, '_') || '龙族工坊作品';
  const taken = new Set([...existing, BACKUP_BOOK]);
  if (!taken.has(clean)) return clean;
  for (let i = 2; i < 1000; i++) {
    const name = `${clean} (${i})`;
    if (!taken.has(name)) return name;
  }
  return `${clean} ${randomHex(3)}`;
}

async function dropEmptyBook(tv, name) {
  if (!tv.bookNames().includes(name)) return true;
  if ((await tv.getBook(name)).length) return false;
  const cb = tv.charBooks() ?? {};
  if ((cb.additional ?? []).includes(name)) await tv.rebindBooks({ primary: cb.primary ?? null, additional: cb.additional.filter(n => n !== name) });
  await tv.deleteBook(name);
  return true;
}

const groupBy = (list, keyOf) => {
  const m = new Map();
  for (const x of list) {
    const k = keyOf(x);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(x);
  }
  return m;
};

async function guard(steps, write) {
  try {
    await write();
  } catch (err) {
    for (const s of steps) {
      s.ok = false;
      s.it.fail ??= `写入失败：${err?.message || err}`;
    }
  }
}

async function removeAvatars(tv, rec) {
  if (!rec.items.some(it => it.kind === 'avatar')) return [];
  const mine = r => r.作品 === rec.workId && r.角色 === rec.charId;
  let gone = [];
  const left = await writeAvatarRows(tv, rows => {
    gone = rows.filter(mine);
    return rows.filter(r => !mine(r));
  });
  const still = new Set(left.map(r => r.src));
  const problems = [];
  for (const src of new Set(gone.map(r => r.src))) {
    if (still.has(src)) continue;
    try {
      await tv.deleteImage(src);
    } catch {
      problems.push(`图像 ${src.split('/').pop()} 未能自动清理（可在 user/images/${AVATAR_DIR} 手动删除）`);
    }
  }
  return problems;
}

async function removeLucks(tv, rec) {
  if (!rec.items.some(it => it.kind === 'luck')) return [];
  const mine = r => r.作品 === rec.workId && r.角色 === rec.charId;
  await writeLuckRows(tv, rows => rows.filter(r => !mine(r)));
  return [];
}

async function removeArsenals(tv, rec) {
  if (!rec.items.some(it => it.kind === 'arsenal')) return [];
  const mine = r => r.作品 === rec.workId && r.角色 === rec.charId;
  await writeArsenalRows(tv, rows => rows.filter(r => !mine(r)));
  return [];
}

async function removeThemes(tv, rec) {
  if (!rec.items.some(it => it.kind === 'theme')) return [];
  const mine = r => r.作品 === rec.workId && r.角色 === rec.charId;
  await writeThemeRows(tv, rows => rows.filter(r => !mine(r)));
  return [];
}

const keepSwitch = (data, from) => (from && typeof from.enabled === 'boolean' ? { ...data, enabled: from.enabled } : data);

function mergeRestore(lower, upper) {
  if (lower === 'remove') return 'remove';
  const content = [lower, upper].some(r => r === 'content' || r === 'all');
  const sw = [lower, upper].some(r => r === 'enabled' || r === 'all');
  return content && sw ? 'all' : content ? 'content' : 'enabled';
}

async function decide(kind, it, cur, bk) {
  const curHash = cur == null ? null : await hashOf(kind, cur);
  const label = it.target?.name ?? it.name;
  if (it.restore === 'remove') {
    if (cur == null) return { act: 'keep' };
    if (curHash === it.hash) return { act: 'remove' };
    return { act: 'retire', note: `「${it.name}」安装后被你修改过，已改名为「${retireName(it.name)}」并停用留档` };
  }
  if (!bk) return { act: 'keep', note: `「${label}」缺少原版备份，未执行还原` };
  const switchBack = () => ({ ...cur, enabled: bk.data?.enabled !== false });
  if (it.restore === 'enabled') {
    if (cur == null) return { act: 'keep' };
    return { act: 'set', value: switchBack() };
  }
  const all = it.restore === 'all';
  if (cur == null) return { act: 'add', value: bk.data, note: `原版「${label}」已从备份重新补回` };
  if (curHash === (await hashOf(kind, bk.data))) return all ? { act: 'set', value: switchBack() } : { act: 'keep' };
  const value = all ? bk.data : keepSwitch(bk.data, cur);
  if (curHash === it.hash) return { act: 'set', value };
  return { act: 'set', value, copy: true, note: `「${label}」安装后被你修改过：你的版本已另存为「${retireName(nameOf(kind, cur))}」（关闭），原版已还原` };
}

function createCore({ tv, confirm, saves = null, changed = () => {} }) {
  let busy = false;
  const exclusive = async fn => {
    if (busy) throw new EntryError('上一项导入或卸载仍在执行中，请稍候', 'busy');
    busy = true;
    try {
      return await fn();
    } finally {
      busy = false;
    }
  };
  const ownScriptId = () => tv.scriptId();

  async function statesFor(local, state, work, parts) {
    const mine = findRecord(state, work.id, local.charId);
    const mineKeys = new Set(mine ? mine.items.map(it => it.locKey).filter(Boolean) : []);
    const own = ownScriptId();
    const out = new Map();
    const saveParts = parts.filter(p => p.kind === 'save');
    const savesNote = saveParts.length ? saveRoom(work, saveParts.length) : null;
    for (const p of parts) out.set(p.id, p.kind === 'save' ? savesNote : await partState(local, state, work, mineKeys, own, p));
    return { mine, states: out };
  }

  function saveRoom(work, count) {
    if (!saves) return { state: 'missing', note: '未检测到开局存档接口，将跳过' };
    const rest = saves.list().filter(x => !(x.来源 && x.来源.作品 === work.id)).length;
    if (rest + count > saves.LIMIT) return { state: 'missing', note: `秘档库已满（现有 ${rest}/${saves.LIMIT} 份），请先清理旧档` };
    return { state: 'ready', note: '存入开局「秘档库」可直接读取建档' };
  }

  async function hello() {
    const v = tv.version();
    let character = null;
    let target = false;
    try {
      const local = new Local(tv);
      character = { name: local.charName };
      target = await isTarget(local);
    } catch {}
    return { entryVersion: ENTRY_VERSION, st: v.st, th: v.th, character, isTarget: target, records: readState(tv).records.length };
  }

  async function preflight(input) {
    const work = checkWork(input?.work);
    const parts = checkParts(input?.parts);
    const local = new Local(tv);
    const state = readState(tv);
    const { mine, states } = await statesFor(local, state, work, parts);
    const out = {};
    for (const [id, s] of states) out[id] = s.note ? { state: s.state, note: s.note } : { state: s.state };
    return {
      character: { name: local.charName },
      record: mine ? { version: mine.version } : null,
      parts: out,
      primaryBook: local.primary,
      isTarget: await isTarget(local),
    };
  }

  const recordRow = r => ({
    workId: r.workId,
    title: r.title,
    author: r.author?.name ?? '',
    version: r.version,
    importedAt: r.importedAt,
    character: r.charName,
    parts: r.items.length,
    failed: r.failed?.length ?? 0,
    status: r.status,
    partIds: r.items.map(it => it.partId).filter(Number.isInteger),
    picks: r.items.map(it => ({ kind: it.kind, name: it.name })),
  });

  function records() {
    return { items: readState(tv).records.map(recordRow) };
  }

  async function recordsHealth() {
    const state = readState(tv);
    let local = null;
    try {
      local = new Local(tv);
    } catch {}
    const ids = tv.charIds?.() ?? null;
    const items = [];
    for (const r of state.records) {
      const here = Boolean(local && r.charId === local.charId);
      let health = null;
      if (here) {
        const h = await recordHealth(local, r);
        health = { tracked: h.tracked, ok: h.ok, changed: h.changed, lost: h.lost, stale: h.stale };
      }
      items.push({ ...recordRow(r), here, health, orphan: !here && Array.isArray(ids) && !ids.includes(r.charId) });
    }
    return { items, character: local ? { name: local.charName, isTarget: await isTarget(local) } : null };
  }

  async function forgetOrphan(rec, state) {
    const problems = [];
    problems.push(...(await removeAvatars(tv, rec)));
    problems.push(...(await removeLucks(tv, rec)));
    problems.push(...(await removeArsenals(tv, rec)));
    problems.push(...(await removeThemes(tv, rec)));
    const shared = state.records.some(r => r !== rec && r.workId === rec.workId);
    if (rec.items.some(it => it.kind === 'save') && saves && !shared) {
      const r = await saves.removeByWork(rec.workId);
      if (!r.ok) problems.push(`存档未清理：${r.error}`);
    }
    state.records = state.records.filter(r => r !== rec);
    await writeState(tv, state);
    const still = new Set(state.records.flatMap(r => r.items.map(it => it.backup)).filter(Boolean));
    try {
      await deleteBackups(tv, new Set(rec.items.map(it => it.backup).filter(b => b && !still.has(b))));
    } catch {}
    return problems;
  }

  async function uninstallRecord(workId, charId, { repair = false } = {}) {
    const local = new Local(tv);
    if (charId !== local.charId) throw new EntryError('请先切换到安装该作品的角色卡再执行卸载', 'other-character');
    const state = readState(tv);
    const idx = state.records.findIndex(r => r.workId === workId && r.charId === charId);
    if (idx < 0) return { problems: [] };
    const rec = state.records[idx];
    const later = state.records.slice(idx + 1);
    const problems = [];
    const dropBackups = new Set();
    const own = [];
    const health = await recordHealth(local, rec);
    const skip = skipOf(health, repair);
    const gone = [];

    for (const it of rec.items) {
      let upper = null;
      if (it.locKey) {
        for (const r of later) {
          upper = r.items.find(x => x.locKey === it.locKey) ?? null;
          if (upper) break;
        }
      }
      if (upper) {
        if (upper.backup) dropBackups.add(upper.backup);
        upper.backup = it.backup;
        upper.restore = mergeRestore(it.restore, upper.restore);
        continue;
      }
      if (skip.has(it)) {
        gone.push(it);
        if (it.backup) dropBackups.add(it.backup);
        continue;
      }
      own.push(it);
      if (it.backup) dropBackups.add(it.backup);
    }
    if (gone.length) {
      const names = gone.slice(0, 4).map(it => `「${it.name}」`).join('、') + (gone.length > 4 ? ` 等 ${gone.length} 项` : '');
      problems.push(`${names} 已被新版卡覆盖或不存在，跳过旧备份覆盖`);
    }
    const backups = await readBackups(tv, new Set(own.map(it => it.backup).filter(Boolean)));

    problems.push(...(await removeAvatars(tv, rec)));
    problems.push(...(await removeLucks(tv, rec)));
    problems.push(...(await removeArsenals(tv, rec)));
    problems.push(...(await removeThemes(tv, rec)));
    if (rec.items.some(it => it.kind === 'save') && saves) {
      const r = await saves.removeByWork(rec.workId);
      if (!r.ok) problems.push(`存档清理失败：${r.error}`);
    }

    for (const [book, items] of groupBy(own.filter(it => it.kind === 'entry' && it.loc), it => it.loc.book)) {
      if (!tv.bookNames().includes(book)) {
        problems.push(`世界书「${book}」不存在，其中 ${items.length} 项无法还原`);
        continue;
      }
      await tv.updateBook(book, async entries => {
        const drop = new Set();
        const extra = [];
        for (const it of items) {
          const i = entries.findIndex(e => e.uid === it.loc.uid);
          const cur = i >= 0 ? entries[i] : null;
          const d = await decide('entry', it, cur, backups.get(it.backup));
          if (d.note) problems.push(d.note);
          if (d.act === 'remove') drop.add(cur);
          else if (d.act === 'retire') entries[i] = { ...cur, name: retireName(cur.name), enabled: false };
          else if (d.act === 'add') extra.push({ ...d.value });
          else if (d.act === 'set') {
            if (d.copy) extra.push({ ...cur, uid: undefined, name: retireName(cur.name), enabled: false });
            entries[i] = { ...d.value, uid: cur.uid };
          }
        }
        return entries.filter(e => !drop.has(e)).concat(extra);
      });
    }

    if (rec.createdBook && rec.book && !(await dropEmptyBook(tv, rec.book))) {
      problems.push(`世界书「${rec.book}」内仍含手写条目，保留未删`);
    }

    const regexItems = own.filter(it => it.kind === 'regex' && it.loc);
    if (regexItems.length) {
      await tv.updateRegexes(async list => {
        const drop = new Set();
        const extra = [];
        const ids = new Set(list.map(r => r.id));
        for (const it of regexItems) {
          const i = list.findIndex(r => r.id === it.loc.id);
          const cur = i >= 0 ? list[i] : null;
          const d = await decide('regex', it, cur, backups.get(it.backup));
          if (d.note) problems.push(d.note);
          if (d.act === 'remove') drop.add(cur);
          else if (d.act === 'retire') list[i] = { ...cur, script_name: retireName(cur.script_name), enabled: false };
          else if (d.act === 'add') extra.push({ ...d.value, id: ids.has(d.value.id) ? uuid() : d.value.id });
          else if (d.act === 'set') {
            if (d.copy) extra.push({ ...cur, id: uuid(), script_name: retireName(cur.script_name), enabled: false });
            list[i] = { ...d.value, id: cur.id };
          }
        }
        return list.filter(r => !drop.has(r)).concat(extra);
      });
    }

    const scriptItems = own.filter(it => it.kind === 'script' && it.loc);
    if (scriptItems.length) {
      await tv.updateScripts(async trees => {
        const drop = new Set();
        const extra = [];
        const ids = new Set(flatScripts(trees).map(s => s.id));
        for (const it of scriptItems) {
          const slot = scriptSlot(trees, it.loc.id);
          const cur = slot ? slot.list[slot.i] : null;
          const d = await decide('script', it, cur, backups.get(it.backup));
          if (d.note) problems.push(d.note);
          if (d.act === 'remove') drop.add(cur);
          else if (d.act === 'retire') slot.list[slot.i] = { ...cur, name: retireName(cur.name), enabled: false };
          else if (d.act === 'add') extra.push({ ...d.value, id: ids.has(d.value.id) ? uuid() : d.value.id });
          else if (d.act === 'set') {
            if (d.copy) extra.push({ ...cur, id: uuid(), name: retireName(cur.name), enabled: false });
            slot.list[slot.i] = { ...d.value, id: cur.id };
          }
        }
        const prune = list =>
          list
            .filter(s => !drop.has(s))
            .map(t => {
              if (t?.type === 'folder') {
                if (Array.isArray(t.scripts)) return { ...t, scripts: prune(t.scripts) };
                if (Array.isArray(t.value)) return { ...t, value: prune(t.value) };
              }
              return t;
            });
        return prune(trees).concat(extra);
      });
    }

    state.records.splice(idx, 1);
    await writeState(tv, state);
    try {
      await deleteBackups(tv, dropBackups);
    } catch {}
    return { problems };
  }

  async function prepareImport(input) {
    const work = checkWork(input?.payload?.work);
    const parts = checkParts(input?.payload?.parts);
    const raw = new Map(input.payload.parts.map(p => [p.id, p]));
    const chosen = new Set((Array.isArray(input.selected) ? input.selected : []).map(Number).filter(Number.isInteger));
    const picked = parts.filter(p => chosen.has(p.id));
    if (!picked.length) throw new EntryError('请至少勾选一项要导入的内容', 'empty');

    const images = input.payload.images && typeof input.payload.images === 'object' ? input.payload.images : {};
    for (const p of picked) {
      if (p.op === 'disable') continue;
      let data;
      try {
        data = normalizePart(p.kind, raw.get(p.id).data);
      } catch (err) {
        if (err instanceof PartError) throw new EntryError(`「${p.name}」格式校验未通过：${err.message}`, 'bad-payload');
        throw err;
      }
      if ((await sha256Hex(hashInput(p.kind, data))) !== p.hash) {
        throw new EntryError(`「${p.name}」内容与完整性校验码不一致，已中止导入`, 'bad-payload');
      }
      if (p.kind === 'avatar') {
        if (`${data.全名}|${data.变体}` !== p.key) throw new EntryError(`图像「${p.name}」角色标识不匹配，已中止导入`, 'bad-payload');
        let bytes;
        try {
          bytes = bytesOf(images[data.图]);
        } catch {
          bytes = null;
        }
        if (!bytes?.length || hexOf(sha256Bytes(bytes)) !== data.图) {
          throw new EntryError(`图像「${p.name}」二进制哈希不匹配，已中止导入`, 'bad-payload');
        }
      }
      p.data = data;
      p.code = analyzeCode(p.kind, data);
      if (p.kind === 'script') p.core = isCoreScript(data.name) || isCoreScript(p.target?.name);
    }
    for (const p of picked) if (p.kind === 'script' && p.op === 'disable') p.core = isCoreScript(p.target?.name);
    if (picked.some(p => p.kind === 'entry' && isManagedExtEntry(p.data?.name ?? p.name))) {
      work.wbMode = 'merge';
      work.bookName = null;
    }

    return { work, picked, images };
  }

  const bookOf = (work, local) =>
    work.wbMode === 'separate' ? { mode: 'separate', name: work.bookName || work.title } : { mode: 'merge', name: local.primary };
  const importItems = (picked, states) =>
    picked.map(p => ({
      name: p.name,
      kind: p.kind,
      op: p.op,
      target: p.target?.name ?? null,
      state: states.get(p.id).state,
      note: states.get(p.id).note ?? null,
      code: p.code ?? { flag: 'none', urls: [], hiddenChars: false },
      core: !!p.core,
    }));

  async function importWork(input, progress = () => {}) {
    return exclusive(async () => {
      const prep = await prepareImport(input);
      const local = new Local(tv);
      const { mine, states } = await statesFor(local, readState(tv), prep.work, prep.picked);
      const ok = await confirm({
        type: 'import',
        work: prep.work,
        character: local.charName,
        book: bookOf(prep.work, local),
        existing: mine ? { version: mine.version } : null,
        items: importItems(prep.picked, states),
      });
      if (!ok) throw new EntryError('已在酒馆确认框取消导入', 'cancelled');
      progress('writing');
      return applyImport(prep, { repair: input?.repair === true });
    });
  }

  async function applyImport({ work, picked, images }, { repair = false, orphans = [] } = {}) {
    const problems = [];
    let local = new Local(tv);
    let state;
    for (const rec of orphans) {
      const cur = readState(tv);
      const same = cur.records.find(r => r.workId === rec.workId && r.charId === rec.charId);
      if (same) problems.push(...(await forgetOrphan(same, cur)));
    }
    state = readState(tv);
    const mine = findRecord(state, work.id, local.charId);
    if (mine) {
      problems.push(...(await uninstallRecord(mine.workId, mine.charId, { repair })).problems);
      local = new Local(tv);
      state = readState(tv);
    }
    const { states } = await statesFor(local, state, work, picked);

    const steps = [];
    let skipped = 0;
    for (const p of picked) {
      const s = states.get(p.id);
      if (s.state === 'missing' || s.state === 'same') skipped++;
      else steps.push({ p, hit: s.hit ?? null });
    }
    if (!steps.length) {
      if (mine) notify(mine.items.map(it => it.kind));
      return { applied: 0, skipped, failed: [], record: null, problems };
    }

    const backups = [];
    const record = {
      workId: work.id,
      title: work.title,
      author: work.author,
      version: work.version,
      importedAt: Date.now(),
      charId: local.charId,
      charName: local.charName,
      cardVer: await local.version(),
      wbMode: work.wbMode,
      book: null,
      createdBook: false,
      status: 'applying',
      items: [],
      failed: [],
    };
    for (const s of steps) {
      const { p, hit } = s;
      const backup = hit ? randomHex(6) : null;
      if (backup) backups.push({ id: backup, kind: p.kind, name: p.target.name, data: plain(hit.obj) });
      s.it = {
        partId: p.id,
        kind: p.kind,
        op: p.op,
        name: p.name,
        target: p.target ? { key: p.target.key, name: p.target.name } : null,
        loc: hit ? hit.loc : null,
        locKey: hit ? hit.locKey : null,
        hash: p.op === 'disable' ? hit.hash : p.hash,
        backup,
        restore: p.op === 'add' ? 'remove' : p.op === 'replace' ? 'content' : 'enabled',
        done: false,
      };
      record.items.push(s.it);
    }
    await writeBackups(tv, backups);
    state.records.push(record);
    await writeState(tv, state);

    const entryMods = steps.filter(s => s.p.kind === 'entry' && s.p.op !== 'add');
    if (entryMods.length) {
      await guard(entryMods, () =>
        tv.updateBook(local.primary, async entries => {
          for (const s of entryMods) {
            const i = entries.findIndex(e => e.uid === s.hit.loc.uid);
            if (i < 0 || (await hashOf('entry', entries[i])) !== s.hit.hash) {
              s.it.fail = CHANGED;
              continue;
            }
            const cur = entries[i];
            entries[i] =
              s.p.op === 'replace' ? keepSwitch({ ...s.p.data, uid: cur.uid, ...(cur.extra ? { extra: cur.extra } : {}) }, cur) : { ...cur, enabled: false };
            s.ok = true;
          }
          return entries;
        })
      );
    }

    const entryAdds = steps.filter(s => s.p.kind === 'entry' && s.p.op === 'add');
    if (entryAdds.length) {
      await guard(entryAdds, async () => {
        let book = local.primary;
        if (work.wbMode === 'separate') {
          book = uniqueBookName(tv.bookNames(), work.bookName || work.title);
          await tv.createBook(book);
          record.createdBook = true;
        }
        record.book = book;
        await writeState(tv, state);
        const { new_entries: added } = await tv.addEntries(book, entryAdds.map(s => s.p.data));
        entryAdds.forEach((s, k) => {
          const uid = added?.[k]?.uid;
          if (uid == null) return;
          s.it.loc = { book, uid };
          s.it.locKey = entryKey(book, uid);
          s.ok = true;
        });
      });
      if (record.createdBook && entryAdds.some(s => s.ok)) {
        try {
          const cb = tv.charBooks() ?? {};
          await tv.rebindBooks({ primary: cb.primary ?? null, additional: [...(cb.additional ?? []).filter(n => n !== record.book), record.book] });
        } catch (err) {
          problems.push(`独立世界书「${record.book}」自动绑定未成功（${err?.message || err}），请手动挂载`);
        }
      } else if (record.createdBook) {
        await dropEmptyBook(tv, record.book);
        record.createdBook = false;
      }
    }

    const regexSteps = steps.filter(s => s.p.kind === 'regex');
    if (regexSteps.length) {
      await guard(regexSteps, () =>
        tv.updateRegexes(async list => {
          const ids = new Set(list.map(r => r.id));
          for (const s of regexSteps) {
            if (s.p.op === 'add') {
              const id = !s.p.data.id || ids.has(s.p.data.id) ? uuid() : s.p.data.id;
              ids.add(id);
              list.push({ ...s.p.data, id });
              s.it.loc = { id };
              s.it.locKey = charKey(local.charId, 'regex', id);
              s.ok = true;
              continue;
            }
            const i = list.findIndex(r => r.id === s.hit.loc.id);
            if (i < 0 || (await hashOf('regex', list[i])) !== s.hit.hash) {
              s.it.fail = CHANGED;
              continue;
            }
            list[i] = s.p.op === 'replace' ? keepSwitch({ ...s.p.data, id: list[i].id }, list[i]) : { ...list[i], enabled: false };
            s.ok = true;
          }
          return list;
        })
      );
    }

    const avatarSteps = steps.filter(s => s.p.kind === 'avatar');
    if (avatarSteps.length) {
      const srcOf = new Map();
      for (const hash of new Set(avatarSteps.map(s => s.p.data.图))) {
        try {
          srcOf.set(hash, await tv.uploadImage(AVATAR_DIR, hash, images[hash]));
        } catch (err) {
          for (const s of avatarSteps) if (s.p.data.图 === hash) s.it.fail = `图片写入酒馆失败：${err?.message || err}`;
        }
      }
      const ready = avatarSteps.filter(s => srcOf.has(s.p.data.图));
      if (ready.length) {
        await guard(ready, () =>
          writeAvatarRows(tv, rows => {
            const keep = rows.filter(r => !(r.作品 === work.id && r.角色 === local.charId));
            const add = ready.map(s => ({
              key: s.p.key,
              全名: s.p.data.全名,
              变体: s.p.data.变体,
              图: s.p.data.图,
              src: srcOf.get(s.p.data.图),
              作品: work.id,
              作品名: work.title,
              角色: local.charId,
            }));
            for (const s of ready) {
              s.it.loc = { key: s.p.key };
              s.it.src = srcOf.get(s.p.data.图);
              s.ok = true;
            }
            return keep.concat(add);
          })
        );
      }
    }

    const luckSteps = steps.filter(s => s.p.kind === 'luck');
    if (luckSteps.length) {
      await guard(luckSteps, () =>
        writeLuckRows(tv, rows => {
          const keep = rows.filter(r => !(r.作品 === work.id && r.角色 === local.charId));
          const add = luckSteps.map((s, ord) => {
            const key = `${work.id}:${ord}`;
            s.it.loc = { key };
            s.ok = true;
            return {
              key,
              包名: s.p.data.包名,
              词条: s.p.data.词条,
              作品: work.id,
              作品名: work.title,
              版本: work.version,
              角色: local.charId,
            };
          });
          return keep.concat(add);
        })
      );
    }

    const arsenalSteps = steps.filter(s => s.p.kind === 'arsenal');
    if (arsenalSteps.length) {
      await guard(arsenalSteps, () =>
        writeArsenalRows(tv, rows => {
          const keep = rows.filter(r => !(r.作品 === work.id && r.角色 === local.charId));
          const add = arsenalSteps.map((s, ord) => {
            const key = `${work.id}:arsenal:${ord}`;
            s.it.loc = { key };
            s.ok = true;
            return {
              key,
              包名: s.p.data.包名,
              言灵: s.p.data.言灵,
              装备: s.p.data.装备,
              作品: work.id,
              作品名: work.title,
              版本: work.version,
              角色: local.charId,
            };
          });
          return keep.concat(add);
        })
      );
    }

    const themeSteps = steps.filter(s => s.p.kind === 'theme');
    if (themeSteps.length) {
      await guard(themeSteps, () =>
        writeThemeRows(tv, rows => {
          const keep = rows.filter(r => !(r.作品 === work.id && r.角色 === local.charId));
          const add = themeSteps.map((s, ord) => {
            const key = `${work.id}:theme:${ord}`;
            s.it.loc = { key };
            s.ok = true;
            return {
              key,
              target: s.p.data.target,
              id: s.p.data.id,
              name: s.p.data.name,
              theme: s.p.data,
              作品: work.id,
              作品名: work.title,
              版本: work.version,
              角色: local.charId,
            };
          });
          return keep.concat(add);
        })
      );
    }

    const saveSteps = steps.filter(s => s.p.kind === 'save');
    if (saveSteps.length) {
      await guard(saveSteps, async () => {
        const r = await saves.addFromWork(
          { id: work.id, title: work.title, version: work.version },
          saveSteps.map(s => ({ 名: s.p.data.名, 草稿: s.p.data.草稿 }))
        );
        if (!r.ok) throw new Error(r.error);
        saveSteps.forEach((s, k) => {
          s.it.loc = { id: r.ids[k] };
          s.ok = true;
        });
      });
    }

    const scriptSteps = steps.filter(s => s.p.kind === 'script');
    if (scriptSteps.length) {
      await guard(scriptSteps, () =>
        tv.updateScripts(async trees => {
          const ids = new Set(flatScripts(trees).map(x => x.id));
          for (const s of scriptSteps) {
            if (s.p.op === 'add') {
              const id = !s.p.data.id || ids.has(s.p.data.id) ? uuid() : s.p.data.id;
              ids.add(id);
              trees.push({ ...s.p.data, id });
              s.it.loc = { id };
              s.it.locKey = charKey(local.charId, 'script', id);
              s.ok = true;
              continue;
            }
            const slot = scriptSlot(trees, s.hit.loc.id);
            if (!slot || (await hashOf('script', slot.list[slot.i])) !== s.hit.hash) {
              s.it.fail = CHANGED;
              continue;
            }
            const cur = slot.list[slot.i];
            slot.list[slot.i] = s.p.op === 'replace' ? keepSwitch({ ...s.p.data, id: cur.id }, cur) : { ...cur, enabled: false };
            s.ok = true;
          }
          return trees;
        })
      );
    }

    const after = new Local(tv);
    const savedIds = saveSteps.length && saves ? new Set(saves.list().filter(x => x.来源?.作品 === work.id).map(x => x.id)) : new Set();
    for (const s of steps) {
      if (!s.ok || s.it.fail) continue;
      if (['avatar', 'save', 'luck', 'arsenal', 'theme'].includes(s.p.kind)) {
        const there =
          s.p.kind === 'avatar'
            ? after.avatarRows().some(r => r.key === s.p.key && r.作品 === work.id && r.角色 === local.charId)
            : s.p.kind === 'luck'
              ? after.luckRows().some(r => r.key === s.it.loc.key && r.作品 === work.id && r.角色 === local.charId)
              : s.p.kind === 'arsenal'
                ? after.arsenalRows().some(r => r.key === s.it.loc.key && r.作品 === work.id && r.角色 === local.charId)
                : s.p.kind === 'theme'
                  ? after.themeRows().some(r => r.key === s.it.loc.key && r.作品 === work.id && r.角色 === local.charId)
                  : savedIds.has(s.it.loc.id);
        if (there) s.it.done = true;
        else s.it.fail = '写后读回未找到该项记录';
        continue;
      }
      const live = await liveAt(after, s.it);
      if (!live) {
        s.it.fail = '写后读回未找到该项';
        continue;
      }
      s.it.hash = live.hash;
      s.it.done = true;
    }

    const failed = record.items.filter(it => !it.done).map(it => ({ name: it.name, reason: it.fail || '写入失败' }));
    const unused = new Set(record.items.filter(it => !it.done && it.backup).map(it => it.backup));
    record.items = record.items.filter(it => it.done);
    for (const it of record.items) delete it.fail;
    record.failed = failed;
    if (record.items.length) {
      record.status = 'ok';
    } else {
      state.records = state.records.filter(r => r !== record);
      if (record.createdBook) await dropEmptyBook(tv, record.book);
      if (avatarSteps.some(s => s.ok)) problems.push(...(await removeAvatars(tv, { workId: work.id, charId: local.charId, items: [{ kind: 'avatar' }] })));
      if (luckSteps.some(s => s.ok)) await removeLucks(tv, { workId: work.id, charId: local.charId, items: [{ kind: 'luck' }] });
      if (arsenalSteps.some(s => s.ok)) await removeArsenals(tv, { workId: work.id, charId: local.charId, items: [{ kind: 'arsenal' }] });
      if (themeSteps.some(s => s.ok)) await removeThemes(tv, { workId: work.id, charId: local.charId, items: [{ kind: 'theme' }] });
      if (saveSteps.some(s => s.ok)) await saves.removeByWork(work.id);
    }
    await writeState(tv, state);
    try {
      await deleteBackups(tv, unused);
    } catch {}
    notify(record.items.map(it => it.kind).concat(mine ? mine.items.map(it => it.kind) : []));
    return { applied: record.items.length, skipped, failed, record: record.items.length ? { version: record.version } : null, problems };
  }

  function notify(kinds) {
    const set = new Set(kinds);
    if (!set.size) return;
    try {
      changed(set);
    } catch {}
  }

  async function importMany(input, progress = () => {}) {
    return exclusive(async () => {
      const list = Array.isArray(input?.list) ? input.list : [];
      if (!list.length || list.length > MAX_BATCH) throw new EntryError(`单次批量重装限 1～${MAX_BATCH} 个作品`, 'bad-payload');
      const preps = [];
      const seen = new Set();
      for (const one of list) {
        const prep = await prepareImport(one);
        if (seen.has(prep.work.id)) throw new EntryError('批量清单中存在重复作品', 'bad-payload');
        seen.add(prep.work.id);
        preps.push({ prep, repair: one?.repair === true });
      }
      const local = new Local(tv);
      const state = readState(tv);
      const ids = tv.charIds?.() ?? null;
      const works = [];
      for (const x of preps) {
        const { mine, states } = await statesFor(local, state, x.prep.work, x.prep.picked);
        const orphans = Array.isArray(ids) ? state.records.filter(r => r.workId === x.prep.work.id && r.charId !== local.charId && !ids.includes(r.charId)) : [];
        works.push({
          ...x,
          orphans,
          spec: {
            work: x.prep.work,
            book: bookOf(x.prep.work, local),
            existing: mine ? { version: mine.version } : null,
            repair: x.repair,
            orphans: orphans.map(r => r.charName),
            items: importItems(x.prep.picked, states),
          },
        });
      }
      const ok = await confirm({ type: 'batch', character: local.charName, works: works.map(w => w.spec) });
      if (!ok) throw new EntryError('已在酒馆确认框取消批量重装', 'cancelled');
      progress('writing');
      const results = [];
      for (const w of works) {
        const head = { workId: w.prep.work.id, title: w.prep.work.title, version: w.prep.work.version };
        try {
          results.push({ ...head, ok: true, ...(await applyImport(w.prep, { repair: w.repair, orphans: w.orphans })) });
        } catch (err) {
          results.push({ ...head, ok: false, error: err?.message || String(err) });
        }
      }
      return { results };
    });
  }

  async function uninstall(input, progress = () => {}) {
    return exclusive(async () => {
      const workId = String(input?.workId ?? '');
      const state = readState(tv);
      const charId = tv.charId();
      const candidates = state.records.filter(r => r.workId === workId);
      if (!candidates.length) throw new EntryError('未找到该作品的导入记录', 'no-record');
      const rec = candidates.find(r => r.charId === charId) ?? candidates[0];
      if (rec.charId !== charId) throw new EntryError(`该作品安装在角色「${rec.charName}」上，请先切换到对应角色再卸载`, 'other-character');
      const counts = {};
      const kinds = {};
      const allKinds = new Set();
      for (const it of rec.items) {
        allKinds.add(it.kind);
        if (['avatar', 'save', 'luck', 'arsenal', 'theme'].includes(it.kind)) kinds[it.kind] = (kinds[it.kind] ?? 0) + 1;
        else counts[it.op] = (counts[it.op] ?? 0) + 1;
      }
      const ok = await confirm({
        type: 'uninstall',
        record: { title: rec.title, version: rec.version, author: rec.author?.name ?? '', character: rec.charName, counts, kinds, book: rec.createdBook ? rec.book : null },
      });
      if (!ok) throw new EntryError('已在酒馆确认框取消卸载', 'cancelled');
      progress('writing');
      const out = await uninstallRecord(rec.workId, rec.charId);
      notify([...allKinds]);
      return out;
    });
  }

  return { hello, preflight, importWork, importMany, uninstall, records, recordsHealth };
}
return { ENTRY_VERSION, KIND_LABEL, OP_LABEL, uuid, hashOf, createCore };
})();

// entry/src/ui.js
const m_entry_src_ui = (() => {
// 龙族创意工坊（迎着阳光盛大逃亡）· 封闭 Shadow DOM 全屏浮层与二次授权确认框
const { KIND_LABEL, OP_LABEL } = m_entry_src_core;
const CSS = `
:host{all:initial}
*{box-sizing:border-box;margin:0;padding:0}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
button:disabled{cursor:not-allowed}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.ov{--paper:#F5F3EE;--paper2:#FDFCF9;--paper3:#EBE7DE;--ink:#17181C;--ink2:#54524D;--ink3:#8A857C;--accent:#C84635;--accent2:#E05A47;
  --rule:rgba(23,24,28,.82);--rule2:rgba(23,24,28,.18);--rule3:rgba(23,24,28,.08);--ok:#2B7A57;--bad:#B83B31;--badbg:#F6E3DF;--warn:#A66212;--warnbg:#F6EBD4;
  --serif:"Noto Serif SC","Source Han Serif SC","Songti SC","STSong",serif;--sans:system-ui,-apple-system,"PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif;
  --mono:"JetBrains Mono",ui-monospace,"SFMono-Regular",Consolas,monospace;--ease:cubic-bezier(.22,1,.36,1);
  position:absolute;inset:0;width:100%;height:100%;background:var(--paper);color:var(--ink);font:14.5px/1.7 var(--sans);-webkit-font-smoothing:antialiased;
  opacity:0;transition:opacity .28s var(--ease);overflow:hidden}
.ov.on{opacity:1}
.ov:not(.on){pointer-events:none}
iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;background:var(--paper);opacity:0;transition:opacity .4s var(--ease)}
.ov.live iframe{opacity:1}
.x{position:absolute;top:max(14px,calc(env(safe-area-inset-top,0px) + 8px));right:max(16px,calc(env(safe-area-inset-right,0px) + 12px));z-index:6;width:38px;height:38px;display:grid;place-items:center;background:var(--paper2);
  color:var(--ink2);font:400 22px/1 var(--serif);box-shadow:0 8px 24px rgba(0,0,0,.08);transition:color .2s,background-color .2s,transform .3s var(--ease)}
.x:hover{color:var(--paper2);background:var(--ink);transform:rotate(90deg)}
.ov.live .x{display:none}
.boot{position:absolute;inset:0;display:grid;place-items:center;text-align:center;transition:opacity .35s var(--ease)}
.ov.live .boot{opacity:0;pointer-events:none}
.boot .core{display:grid;justify-items:center;gap:16px}
.ring{width:108px;height:108px;position:relative}
.ring i{position:absolute;border-radius:50%;border:1px solid var(--rule2)}
.ring i:nth-child(1){inset:0}
.ring i:nth-child(2){inset:12px;border-color:var(--rule3)}
.ring i:nth-child(3){inset:0;border:2px solid transparent;border-top-color:var(--accent);animation:spin 1.35s linear infinite}
.ring i:nth-child(4){inset:12px;border:1px solid transparent;border-bottom-color:#C9A563;animation:spin 2.1s linear infinite reverse}
.ring b{position:absolute;inset:38px;display:grid;place-items:center;background:var(--accent);color:var(--paper2);font:800 16px/1 var(--serif)}
.ring b::after{content:"龙"}
@keyframes spin{to{transform:rotate(360deg)}}
.tag{font:600 11.5px/1 var(--serif);letter-spacing:.34em;color:var(--accent);text-transform:uppercase}
.tag.dim{color:var(--ink3)}
.boot p{color:var(--ink2);font:15px/1.6 var(--serif);letter-spacing:.08em}
.caret::after{content:"……";animation:blink 1.2s steps(1) infinite;color:var(--accent)}
@keyframes blink{50%{opacity:0}}
.bar{width:200px;height:2px;background:var(--rule3);overflow:hidden}
.bar span{display:block;height:100%;width:40%;background:var(--accent);animation:slide 1.4s var(--ease) infinite}
@keyframes slide{from{transform:translateX(-110%)}to{transform:translateX(280%)}}

.local{position:absolute;inset:0;overflow:auto;padding:max(56px,8dvh) 16px 32px;display:none}
.ov.offline .local{display:block}
.ov.offline .boot{display:none}
.sheet{width:min(760px,100%);margin:0 auto}
.sheet h2{font:800 28px/1.3 var(--serif);letter-spacing:.06em;margin:10px 0 8px}
.sheet .lead{color:var(--ink2);font:15px/1.8 var(--sans);max-width:38em}
.sheet .row{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0 30px}
.btn{min-height:38px;padding:0 18px;background:var(--paper3);font:600 13.5px/1 var(--sans);letter-spacing:.06em;transition:color .2s,background-color .2s,transform .2s var(--ease)}
.btn:hover:not(:disabled){background:var(--ink);color:var(--paper2)}
.btn.primary{color:#FFF;background:var(--accent)}
.btn.primary:hover:not(:disabled){background:var(--accent2);transform:translateY(-1px)}
.btn.danger{color:var(--bad);background:var(--badbg)}
.btn.danger:hover:not(:disabled){background:var(--bad);color:#FFF}
.btn:disabled{opacity:.45}
.recs{display:grid;gap:10px;margin-top:12px}
.rec{display:flex;align-items:center;gap:14px;padding:16px 18px;background:var(--paper2);box-shadow:0 8px 24px -12px rgba(0,0,0,.08)}
.rec div{flex:1;min-width:0}
.rec h4{font:700 16px/1.4 var(--serif);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rec h4 small{font:400 12px var(--mono);color:var(--ink3);margin-left:8px}
.rec p{font:13px/1.6 var(--sans);color:var(--ink3)}
.empty{padding:22px 2px;color:var(--ink3);font:14px var(--sans)}

.layer{position:absolute;inset:0;z-index:8;display:flex;flex-direction:column;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:max(12px,calc(env(safe-area-inset-top,0px) + 8px)) 12px max(12px,calc(env(safe-area-inset-bottom,0px) + 8px));background:rgba(15,17,22,.56);backdrop-filter:blur(6px)}
.dlg{position:relative;margin:auto;width:min(760px,100%);max-height:calc(100dvh - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px) - 24px);display:flex;flex-direction:column;background:var(--paper2);box-shadow:0 28px 72px rgba(0,0,0,.28)}
.dlg header{padding:22px 24px 16px;background:var(--paper)}
.dlg h3{font:800 22px/1.35 var(--serif);margin-top:8px;word-break:break-word}
.dlg h3 small{font:400 12.5px var(--mono);color:var(--ink3);margin-left:8px;white-space:nowrap}
.meta{margin-top:6px;font:13.5px/1.7 var(--sans);color:var(--ink2)}
.meta b{color:var(--accent);font-weight:700}
.body{padding:16px 24px;overflow:auto;display:grid;gap:10px}
.note{padding:10px 14px;border-left:3px solid var(--rule2);background:var(--paper);font:13.5px/1.7 var(--sans);color:var(--ink2)}
.note.warn{border-color:var(--warn);color:var(--warn);background:var(--warnbg)}
.note.danger{border-color:var(--bad);color:var(--bad);background:var(--badbg)}
.items{background:var(--paper);display:grid;gap:1px}
.bw{margin:10px 0;background:var(--paper)}
.bw>summary{cursor:pointer;padding:10px 14px;font:600 15px/1.6 var(--serif)}
.it{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 12px;padding:10px 14px;background:var(--paper2)}
.it .k{font:600 12px/22px var(--sans);color:var(--ink3);white-space:nowrap}
.it .n{min-width:0;word-break:break-word}
.it .n b{font:600 14.5px/1.5 var(--serif)}
.it .n .to{color:var(--ink3);font:12.5px var(--sans)}
.it .s{grid-column:2;font:12.5px/1.6 var(--sans);color:var(--ink3)}
.it.skip{opacity:.55}
.it.red{background:var(--badbg);box-shadow:inset 3px 0 var(--bad)}
.it .s.amber{color:var(--warn)}.it .s.red{color:var(--bad)}.it .s.g{color:var(--ok)}
.chip{display:inline-block;margin-left:6px;padding:1px 7px;background:var(--badbg);color:var(--bad);font:600 11px/18px var(--sans)}
.chip.core{background:var(--warnbg);color:var(--warn)}
.urls{grid-column:2;font:400 12px/1.5 var(--mono);color:var(--bad);word-break:break-all}
.dlg footer{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:16px 24px;background:var(--paper)}
.dlg footer small{color:var(--ink3);font:12.5px var(--sans)}
.dlg footer .btns{display:flex;gap:10px;margin-left:auto}
.arm{position:relative;overflow:hidden}
.arm::after{content:"";position:absolute;left:0;bottom:0;height:2px;width:100%;background:rgba(255,255,255,.65);transform-origin:left;animation:arm var(--arm,900ms) linear both}
@keyframes arm{from{transform:scaleX(1)}to{transform:scaleX(0)}}
@media (max-width:560px){
  .dlg header,.body,.dlg footer{padding-left:14px;padding-right:14px}
  .dlg footer{flex-direction:column;align-items:stretch}
  .dlg footer .btns{margin-left:0}
  .dlg footer .btns .btn{flex:1}
}
`;

const ARM_MS = 900;
const STATE_TEXT = {
  ready: ['将写入', ''],
  same: ['与本地一致，将跳过', ''],
  modified: ['本地曾修改过原版，导入将覆盖（原版已备份，卸载可还原）', 'amber'],
  taken: ['已被其他已装模组修改：将叠在上方', 'red'],
  missing: ['本地未找到对应目标，将跳过', ''],
};

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

const fmtTime = t => {
  const d = new Date(t);
  if (!Number.isFinite(d.getTime())) return '';
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

function itemRow(i, n) {
  const skip = i.state === 'missing' || i.state === 'same';
  const [label, tone] = STATE_TEXT[i.state] ?? STATE_TEXT.ready;
  const red = i.code.flag !== 'none' && !skip;
  const chip =
    (i.code.flag === 'remote' ? '<span class="chip">远程代码</span>' : i.code.flag === 'code' ? '<span class="chip">含代码</span>' : '') +
    (i.core ? '<span class="chip core">核心底座</span>' : '');
  const urls = red && i.code.urls.length ? `<div class="urls">${i.code.urls.map(esc).join('<br>')}</div>` : '';
  return `<div class="it${skip ? ' skip' : ''}${red ? ' red' : ''}" style="--i:${Math.min(n, 30)}">
        <span class="k">${esc(KIND_LABEL[i.kind] || i.kind)}·${esc(OP_LABEL[i.op] || i.op)}</span>
        <span class="n"><b>${esc(i.name)}</b>${chip}${i.target ? ` <span class="to">→ 原版「${esc(i.target)}」</span>` : ''}</span>
        <span class="s ${tone}">${esc(i.note || label)}</span>${urls}</div>`;
}

function batchBody(spec) {
  const live = i => !['missing', 'same'].includes(i.state);
  const sum = { code: 0, remote: 0, core: 0, hidden: 0 };
  const blocks = spec.works.map(w => {
    const code = w.items.filter(i => i.code.flag !== 'none' && live(i));
    const remote = code.filter(i => i.code.flag === 'remote');
    const core = w.items.filter(i => i.core && live(i));
    const hidden = w.items.filter(i => i.code.hiddenChars);
    sum.code += code.length;
    sum.remote += remote.length;
    sum.core += core.length;
    sum.hidden += hidden.length;
    const writes = w.items.filter(live).length;
    const how = w.existing ? (w.existing.version === w.work.version ? `重装 v${w.work.version}` : `v${w.existing.version} → v${w.work.version}`) : `装入 v${w.work.version}`;
    const flag = (code.length ? `<span class="chip">${remote.length ? '远程代码' : '含代码'}</span>` : '') + (core.length ? '<span class="chip core">核心底座</span>' : '');
    return `<details class="bw"${code.length || core.length || hidden.length ? ' open' : ''}>
        <summary><b>《${esc(w.work.title)}》</b>${flag} <span class="to">${esc(how)} · 写入 ${writes} 项</span></summary>
        <div class="items">${w.items.map(itemRow).join('')}</div></details>`;
  });
  return `<header><span class="tag">迎着阳光盛大逃亡 · 批量重装授权</span>
      <h3>${spec.works.length} 个工坊模组</h3>
      <p class="meta">目标角色卡：<b>${esc(spec.character || '（未知）')}</b></p></header>
    <div class="body">
      ${sum.code ? `<div class="note danger"><b>共 ${sum.code} 项包含可执行脚本/HTML 代码</b>（标红）：请在信任作者的前提下确认导入。</div>` : ''}
      ${sum.core ? `<div class="note warn"><b>涉及 ${sum.core} 个核心脚本</b>：若出现异常可随时在「导入记录」一键卸载还原。</div>` : ''}
      ${blocks.join('')}
    </div>
    <footer><small>此确认框由本地「龙族创意工坊」沙盒弹出，网页无法越权代点。</small>
      <span class="btns"><button class="btn" type="button" data-no>取消</button><button class="btn ${sum.remote ? 'danger' : 'primary'} arm" type="button" data-yes disabled>确认写入 ${spec.works.length} 个作品</button></span></footer>`;
}

function importBody(spec) {
  const { work, items } = spec;
  const live = i => !['missing', 'same'].includes(i.state);
  const code = items.filter(i => i.code.flag !== 'none' && live(i));
  const remote = code.filter(i => i.code.flag === 'remote');
  const hidden = items.filter(i => i.code.hiddenChars);
  const core = items.filter(i => i.core && live(i));
  const themes = items.filter(i => i.kind === 'theme' && live(i)).length;
  const lucks = items.filter(i => i.kind === 'luck' && live(i)).length;
  const arsenals = items.filter(i => i.kind === 'arsenal' && live(i)).length;
  const saves = items.filter(i => i.kind === 'save' && live(i)).length;
  const entries = items.some(i => i.kind === 'entry');
  const book = spec.book.mode === 'separate' ? `新建独立世界书「${esc(spec.book.name)}」并挂载` : `并入主世界书「${esc(spec.book.name ?? '未绑定')}」`;
  return `<header><span class="tag">迎着阳光盛大逃亡 · 导入写入授权</span>
      <h3>《${esc(work.title)}》<small>v${esc(work.version)}${work.author?.name ? ` · ${esc(work.author.name)}` : ''}</small></h3>
      <p class="meta">写入角色卡：<b>${esc(spec.character || '（未知）')}</b>${entries ? `<br>世界书去向：${book}` : ''}</p></header>
    <div class="body">
      ${spec.existing ? `<div class="note warn">已安装过旧版 v${esc(spec.existing.version)}：将先无损撤下旧版再写入当前版本。</div>` : ''}
      ${code.length ? `<div class="note danger"><b>${code.length} 项包含可执行脚本/HTML 代码</b>（标红）：导入后将在本地酒馆运行。${remote.length ? `其中 <b>${remote.length} 项引用了外部网址代码</b>。` : ''}</div>` : ''}
      ${core.length ? `<div class="note warn"><b>涉及 ${core.length} 个核心脚本</b>（${core.map(i => esc(i.target || i.name)).join('、')}）：卸载可随时完整还原。</div>` : ''}
      ${hidden.length ? `<div class="note danger"><b>警告：检测到隐藏双向控制符</b>，请仔细核查代码内容！</div>` : ''}
      ${themes ? `<div class="note">${themes} 个主题美化包（零代码沙盒 CSS）将即刻注册到状态栏「设置」或正文右上角「Aa」主题列表。</div>` : ''}
      ${lucks ? `<div class="note">${lucks} 个命格气运包（纯数据零代码）将并入开局「命格气运星盘」。</div>` : ''}
      ${arsenals ? `<div class="note">${arsenals} 个言灵武备包（纯数据零代码）将并入开局「言灵周期表」与「炼金武备库」。</div>` : ''}
      ${saves ? `<div class="note">${saves} 份开局秘档将存入开局「秘档库」。</div>` : ''}
      <div class="items">${items.map(itemRow).join('')}</div>
      <p class="note">被替换或停用的原版内容将自动备份至世界书「龙族创意工坊·备份（勿删）」，随时可一键卸载还原。</p>
    </div>
    <footer><small>此确认框由本地「龙族创意工坊」沙盒弹出。</small>
      <span class="btns"><button class="btn" type="button" data-no>取消</button><button class="btn ${remote.length ? 'danger' : 'primary'} arm" type="button" data-yes disabled>确认导入</button></span></footer>`;
}

function uninstallBody(spec) {
  const { record } = spec;
  const c = record.counts ?? {};
  const k = record.kinds ?? {};
  const parts = [
    c.add ? `移除 ${c.add} 项新添条目/脚本` : '',
    c.replace ? `还原 ${c.replace} 项被替换的原版内容` : '',
    c.disable ? `重新启用 ${c.disable} 项被停用的原版内容` : '',
    k.theme ? `卸载 ${k.theme} 个工坊主题美化` : '',
    k.avatar ? `移除 ${k.avatar} 张工坊头像/壁纸` : '',
    k.luck ? `移除 ${k.luck} 个命格气运包` : '',
    k.arsenal ? `移除 ${k.arsenal} 个言灵武备包` : '',
    k.save ? `移除 ${k.save} 份工坊开局秘档` : '',
  ].filter(Boolean);
  return `<header><span class="tag">迎着阳光盛大逃亡 · 卸载确认</span>
      <h3>《${esc(record.title)}》<small>v${esc(record.version)}${record.author ? ` · ${esc(record.author)}` : ''}</small></h3>
      <p class="meta">当前角色卡：<b>${esc(record.character)}</b></p></header>
    <div class="body">
      <div class="note">将${parts.join('，') || '清理该条导入记录'}。</div>
      <div class="note">导入后你曾手工二次修改过的条目不会被直接删除，将自动改名为「【卸载留档】…」并停用保留。</div>
    </div>
    <footer><small>此确认框由本地「龙族创意工坊」沙盒弹出。</small>
      <span class="btns"><button class="btn" type="button" data-no>取消</button><button class="btn danger arm" type="button" data-yes disabled>确认卸载</button></span></footer>`;
}

function createOverlay(win, { siteOrigin, onClose }) {
  const doc = win.document;
  const host = doc.createElement('div');
  host.setAttribute('data-lz-workshop', '');
  const topLayer = typeof host.showPopover === 'function';
  host.style.cssText =
    'position:fixed;inset:auto;left:0px;top:0px;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;overflow:hidden;z-index:2147483647';
  if (topLayer) host.popover = 'manual';
  const setDisplay = value => host.style.setProperty('display', value, 'important');
  setDisplay('none');
  let offL = 0;
  let offT = 0;
  const syncHostBox = (force = false) => {
    if ((!shown && !force) || !host.isConnected) return;
    const vv = win.visualViewport;
    const vw = Math.round((vv && vv.width) || win.innerWidth || 0);
    const vh = Math.round((vv && vv.height) || win.innerHeight || 0);
    const wantL = Math.round((vv && vv.offsetLeft) || 0);
    const wantT = Math.round((vv && vv.offsetTop) || 0);
    if (vw > 0) host.style.width = vw + 'px';
    if (vh > 0) host.style.height = vh + 'px';
    if (typeof host.getBoundingClientRect === 'function') {
      const r = host.getBoundingClientRect();
      if (r && r.width > 0 && r.height > 0) {
        if (Number.isFinite(r.left) && Math.abs(wantL - r.left) > 0.5) {
          offL += Math.round(wantL - r.left);
          host.style.left = offL + 'px';
        }
        if (Number.isFinite(r.top) && Math.abs(wantT - r.top) > 0.5) {
          offT += Math.round(wantT - r.top);
          host.style.top = offT + 'px';
        }
      }
    }
  };
  win.addEventListener('resize', syncHostBox);
  win.addEventListener('scroll', syncHostBox, true);
  if (win.visualViewport) {
    win.visualViewport.addEventListener('resize', syncHostBox);
    win.visualViewport.addEventListener('scroll', syncHostBox);
  }
  const reveal = () => {
    setDisplay('block');
    if (topLayer) {
      try {
        if (host.matches(':popover-open')) host.hidePopover();
        host.showPopover();
      } catch (_) {}
    }
    syncHostBox(true);
  };
  const conceal = () => {
    if (topLayer) {
      try {
        if (host.matches(':popover-open')) host.hidePopover();
      } catch (_) {}
    }
    setDisplay('none');
  };
  const root = host.attachShadow({ mode: 'closed' });
  root.innerHTML = `<style>${CSS}</style>
    <div class="ov" role="dialog" aria-modal="true" aria-label="迎着阳光盛大逃亡 · 龙族创意工坊">
      <div class="boot"><div class="core">
        <div class="ring"><i></i><i></i><i></i><i></i><b></b></div>
        <span class="tag">SUNLIT GRAND ESCAPE</span><p class="caret">正在展开迎着阳光盛大逃亡画卷</p><div class="bar"><span></span></div></div></div>
      <div class="local"></div>
      <button class="x" type="button" aria-label="关闭创意工坊">×</button>
    </div>`;
  doc.body.appendChild(host);
  const ov = root.querySelector('.ov');
  const local = root.querySelector('.local');
  let frame = null;
  let shown = false;
  let pending = null;

  const close = () => {
    if (!shown) return;
    if (pending) pending.finish(false);
    shown = false;
    ov.classList.remove('on');
    setTimeout(() => {
      if (!shown) conceal();
    }, 300);
    onClose?.();
  };
  root.querySelector('.x').addEventListener('click', close);
  const onKey = e => {
    if (!shown || e.key !== 'Escape') return;
    e.stopPropagation();
    if (pending) pending.finish(false);
    else close();
  };
  doc.addEventListener('keydown', onKey, true);

  const prevBack = typeof win.__TAURITAVERN_HANDLE_BACK__ === 'function' ? win.__TAURITAVERN_HANDLE_BACK__ : null;
  const handleBack = (...args) => {
    if (shown) {
      if (pending) pending.finish(false);
      else close();
      return true;
    }
    return prevBack ? prevBack.apply(win, args) : false;
  };
  try {
    win.__TAURITAVERN_HANDLE_BACK__ = handleBack;
  } catch {}

  return {
    get open() {
      return shown;
    },
    frameWindow: () => frame?.contentWindow ?? null,
    show(url) {
      if (url) {
        frame?.remove();
        ov.classList.remove('live', 'offline');
        frame = doc.createElement('iframe');
        frame.title = '迎着阳光盛大逃亡 · 龙族创意工坊';
        frame.referrerPolicy = 'no-referrer';
        frame.allow = 'clipboard-write';
        frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads');
        frame.src = url;
        ov.insertBefore(frame, ov.firstChild);
      }
      shown = true;
      reveal();
      requestAnimationFrame(() => ov.classList.add('on'));
    },
    close,
    connected() {
      ov.classList.remove('offline');
      ov.classList.add('live');
    },
    get isLive() {
      return ov.classList.contains('live');
    },
    showOffline({ items, onUninstall, onRetry, message = null }) {
      ov.classList.remove('live');
      ov.classList.add('offline');
      const list = items.length
        ? items
            .map(
              (r, n) => `<div class="rec" style="--i:${n}"><div><h4>${esc(r.title)}<small>v${esc(r.version)}</small></h4>
              <p>${r.author ? `${esc(r.author)} · ` : ''}角色「${esc(r.character)}」· ${esc(fmtTime(r.importedAt))} · ${esc(r.parts)} 项</p></div>
              <button class="btn danger" type="button" data-un="${esc(r.workId)}">卸载</button></div>`
            )
            .join('')
        : '<p class="empty">当前尚无本地导入记录。</p>';
      local.innerHTML = `<div class="sheet"><span class="tag">离线模式 · ${esc(siteOrigin.replace(/^https?:\/\//, ''))}</span>
        <h2>暂未连上创意工坊「迎着阳光盛大逃亡」</h2>
        <p class="lead">浏览与下载新模组需联网连接；本地已导入过的模组可在此直接离线无损卸载。</p>
        <div class="row"><button class="btn primary" type="button" data-retry>重新连接</button><button class="btn" type="button" data-close>关闭面板</button></div>
        ${message ? `<p class="note ${esc(message.tone)}" style="margin-bottom:18px">${esc(message.text)}</p>` : ''}
        <span class="tag dim">本地导入记录</span><div class="recs">${list}</div></div>`;
      local.onclick = async e => {
        const t = e.target.closest('button');
        if (!t) return;
        if (t.matches('[data-retry]')) onRetry();
        else if (t.matches('[data-close]')) close();
        else if (t.dataset.un) {
          t.disabled = true;
          try {
            await onUninstall(t.dataset.un);
          } finally {
            t.disabled = false;
          }
        }
      };
    },
    confirm(spec) {
      if (pending) pending.finish(false);
      if (!shown) this.show();
      const layer = doc.createElement('div');
      layer.className = 'layer';
      layer.innerHTML = `<div class="dlg" role="alertdialog" aria-modal="true">${
        spec.type === 'import' ? importBody(spec) : spec.type === 'batch' ? batchBody(spec) : uninstallBody(spec)
      }</div>`;
      ov.appendChild(layer);
      const yes = layer.querySelector('[data-yes]');
      const no = layer.querySelector('[data-no]');
      yes.style.setProperty('--arm', `${ARM_MS}ms`);
      no.focus();
      const armTimer = setTimeout(() => (yes.disabled = false), ARM_MS);
      return new Promise(resolve => {
        const finish = ok => {
          clearTimeout(armTimer);
          pending = null;
          layer.remove();
          resolve(ok);
        };
        pending = { finish };
        yes.addEventListener('click', () => finish(true));
        no.addEventListener('click', () => finish(false));
      });
    },
    destroy() {
      if (pending) pending.finish(false);
      doc.removeEventListener('keydown', onKey, true);
      try {
        if (win.__TAURITAVERN_HANDLE_BACK__ === handleBack) {
          if (prevBack) win.__TAURITAVERN_HANDLE_BACK__ = prevBack;
          else delete win.__TAURITAVERN_HANDLE_BACK__;
        }
      } catch {}
      host.remove();
    },
  };
}
return { esc, createOverlay };
})();

// entry/src/bridge.js
const m_entry_src_bridge = (() => {
// 和网站（浮层 iframe 里的创意工坊）通信：只认这个 iframe 发来的、只认工坊的域名、只接受登记过的几种请求。
// 写酒馆的请求（导入、卸载）由 core 先弹入口自己的确认框，网站没法让它直接写（ADR 0001）。

function createBridge({ win, siteOrigin, frameWindow, handlers }) {
  const onMessage = async e => {
    const w = frameWindow();
    if (!w || e.source !== w || e.origin !== siteOrigin) return;
    const d = e.data;
    if (!d || typeof d !== 'object' || d.cygf !== 1 || typeof d.action !== 'string' || !Number.isSafeInteger(d.id)) return;
    const reply = msg => {
      try {
        w.postMessage({ cygf: 1, re: d.id, ...msg }, siteOrigin);
      } catch (err) {
        console.warn('[迎着阳光盛大逃亡] 回复网站失败', err);
      }
    };
    // 进度走「事件」消息：不认识它的旧网页会直接忽略，不会当成请求结束
    const progress = stage => {
      try {
        w.postMessage({ cygf: 1, event: 'progress', data: { re: d.id, stage } }, siteOrigin);
      } catch {
        // 网页已经关了
      }
    };
    const handler = Object.prototype.hasOwnProperty.call(handlers, d.action) ? handlers[d.action] : null;
    if (!handler) {
      reply({ ok: false, error: `入口不认识这个请求：${d.action}`, code: 'unknown-action' });
      return;
    }
    try {
      reply({ ok: true, result: (await handler(d.payload ?? {}, progress)) ?? null });
    } catch (err) {
      reply({ ok: false, error: err?.message || String(err), code: err?.code || 'error' });
    }
  };
  win.addEventListener('message', onMessage);
  return { destroy: () => win.removeEventListener('message', onMessage) };
}
return { createBridge };
})();

// entry/src/main.js
const m_entry_src_main = (() => {
// 「龙族创意工坊」（迎着阳光盛大逃亡）卡内入口主控制器（05 龙族创意工坊）
// 启动时自动把全局变量中的已安装主题包、命格气运包、言灵武备包同步水合进主窗口 LZExt / LZThemeSandbox，
// 并向工坊前端提供 postMessage 桥接（含一键应用 4K 龙族官方壁纸到状态栏背景功能）。

const { readArsenalRows, syncArsenalToHost } = m_entry_src_arsenal;
const { createBridge } = m_entry_src_bridge;
const { createCore } = m_entry_src_core;
const { EntryError, createTavern, eventBinder, resolveHostWindow } = m_entry_src_host;
const { readLuckRows, syncLuckToHost } = m_entry_src_luck;
const { createSaveStore } = m_entry_src_saves;
const { readState, touchLastCheck } = m_entry_src_store;
const { readThemeRows, syncThemesToHost } = m_entry_src_themes;
const { createOverlay } = m_entry_src_ui;
const SITE = "https://longzu.730107129.xyz";
const GLOBAL_KEY = '__LZ_WORKSHOP__';
const BUTTON = '创意工坊';
const LINK_TIMEOUT = 15_000;
const CHECK_EVERY = 20 * 3_600_000;
const WORK_ID = /^[a-z0-9]{6,20}$/;
const REPAIR_NAG = 'lz-workshop-repair-nag';
const NAG_EVERY = 3 * 24 * 3_600_000;

function hostOrigin(win) {
  const raw = String(win?.location?.origin ?? '').trim();
  if (raw && raw !== 'null') return raw;
  const href = String(win?.location?.href ?? '').trim();
  const m = /^(https?|tauri|app):\/\/([^/?#]+)/i.exec(href);
  return m ? `${m[1].toLowerCase()}://${m[2].toLowerCase()}` : raw;
}

function isDelegateOpenHost(win) {
  try {
    return Boolean(win?.__TAURITAVERN_MOBILE_WINDOW_OPEN_COMPAT__ || win?.__TAURITAVERN_HOST__?.kind === 'mobile');
  } catch {
    return false;
  }
}

function resolveAuthUrl(payload, site = SITE) {
  const rawUrl = String(payload?.path ?? payload?.url ?? '').trim();
  if (!rawUrl) throw new EntryError('缺少登录地址', 'bad-url');
  let siteUrl;
  let resolved;
  try {
    siteUrl = new URL(site);
    resolved = new URL(rawUrl, siteUrl.origin);
  } catch {
    throw new EntryError('登录地址格式无效', 'bad-url');
  }
  if (resolved.origin !== siteUrl.origin || resolved.username || resolved.password || !resolved.pathname.startsWith('/auth/')) {
    throw new EntryError('只允许打开创意工坊自身的认证地址', 'forbidden-url');
  }
  return resolved.href;
}

function applyWallpaperToBar(win, payload, siteOrigin) {
  const rawUrl = String(payload?.url ?? '').trim();
  if (!rawUrl) throw new EntryError('缺少壁纸链接', 'bad-url');
  let fullUrl;
  try {
    fullUrl = new URL(rawUrl, siteOrigin).href;
  } catch {
    throw new EntryError('壁纸链接格式无效', 'bad-url');
  }
  if (!/^https?:\/\//i.test(fullUrl)) throw new EntryError('仅支持 HTTP/HTTPS 壁纸地址', 'bad-url');
  const label = String(payload?.title ?? '工坊壁纸').slice(0, 60);
  try {
    const rawPrefs = win.localStorage?.getItem('lz-bar');
    const prefs = rawPrefs ? JSON.parse(rawPrefs) : {};
    prefs.customWp = fullUrl;
    win.localStorage?.setItem('lz-bar', JSON.stringify(prefs));
  } catch {}
  try {
    win.LZExt?.registerWallpaper?.(String(payload?.id || label), { label, url: fullUrl });
  } catch {}
  try {
    win.LZBar?.refresh?.();
  } catch {}
  return { ok: true, url: fullUrl, label };
}

function createEntry(scriptWindow) {
  const tv = createTavern(scriptWindow);
  const siteOrigin = new URL(SITE).origin;
  const events = eventBinder(tv.api);
  let overlay = null;
  let bridge = null;
  let watchdog = null;
  let checkTimer = null;
  let pendingSave = null;

  const toast = (type, text, options = {}) => {
    try {
      tv.win.toastr?.[type]?.(text, '迎着阳光盛大逃亡', { escapeHtml: true, ...options });
    } catch {}
  };

  let storage = null;
  try {
    storage = tv.win.localStorage;
  } catch {}

  const saves = createSaveStore({
    getGlobal: () => tv.getGlobal(),
    updateGlobal: async fn => {
      const out = await tv.updateGlobal(fn);
      await tv.saveSettings();
      return out;
    },
    storage,
  });

  // 启动即刻水合已安装的工坊主题、命格气运包、言灵武备包
  try {
    syncThemesToHost(tv, readThemeRows(tv));
    syncLuckToHost(tv, readLuckRows(tv));
    syncArsenalToHost(tv, readArsenalRows(tv));
  } catch {}

  const changed = kinds => {
    if (kinds.has('theme')) {
      try {
        syncThemesToHost(tv, readThemeRows(tv));
      } catch {}
    }
    if (kinds.has('luck')) {
      try {
        syncLuckToHost(tv, readLuckRows(tv));
      } catch {}
    }
    if (kinds.has('arsenal')) {
      try {
        syncArsenalToHost(tv, readArsenalRows(tv));
      } catch {}
    }
    if (kinds.has('save') || kinds.has('luck') || kinds.has('arsenal') || kinds.has('entry') || kinds.has('script')) {
      try {
        tv.win.__LZ_OPENING_HOST__?.mount?.();
      } catch {}
    }
    try {
      tv.win.LZBar?.refresh?.();
    } catch {}
    try {
      const Ev = tv.win.CustomEvent || CustomEvent;
      tv.win.dispatchEvent(new Ev('lz-workshop-changed', { detail: { kinds: [...kinds] } }));
      tv.win.dispatchEvent(new Ev('lz-ext-registry-changed', { detail: { kinds: [...kinds] } }));
    } catch {}
  };

  const core = createCore({ tv, confirm: spec => ensureOverlay().confirm(spec), saves, changed });

  const urlFor = path => {
    const u = new URL(path || '/', SITE);
    u.searchParams.set('embed', '1');
    const st = hostOrigin(tv.win);
    if (st) u.searchParams.set('st', st);
    return u.href;
  };

  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = createOverlay(tv.win, { siteOrigin, onClose: () => clearTimeout(watchdog) });
    bridge = createBridge({
      win: tv.win,
      siteOrigin,
      frameWindow: () => overlay.frameWindow(),
      handlers: {
        hello: async () => {
          clearTimeout(watchdog);
          overlay.connected();
          return { ...(await core.hello()), delegateOpen: isDelegateOpenHost(tv.win) };
        },
        openAuth: payload => {
          const href = resolveAuthUrl(payload, SITE);
          tv.win.open?.(href, '_blank', 'noopener');
          return { opened: true, url: href };
        },
        applyWallpaper: payload => {
          const res = applyWallpaperToBar(tv.win, payload, siteOrigin);
          toast('success', `已将「${res.label}」设为龙族状态栏背景壁纸`);
          return res;
        },
        preflight: p => core.preflight(p),
        import: (p, progress) => core.importWork(p, progress),
        importMany: (p, progress) => core.importMany(p, progress),
        records: () => core.records(),
        recordsHealth: () => core.recordsHealth(),
        uninstall: (p, progress) => core.uninstall(p, progress),
        pendingSave: () => {
          const out = pendingSave;
          pendingSave = null;
          return out;
        },
        close: () => {
          overlay.close();
          return null;
        },
      },
    });
    return overlay;
  }

  function offline(message = null) {
    overlay.showOffline({
      items: core.records().items,
      message,
      onRetry: () => open('/', true),
      onUninstall: async workId => {
        let next = null;
        try {
          const out = await core.uninstall({ workId });
          next = out.problems.length ? { tone: 'warn', text: `已卸载（提示：${out.problems.join('；')}）` } : { tone: '', text: '已干净卸载。' };
        } catch (err) {
          if (err?.code !== 'cancelled') next = { tone: 'danger', text: err?.message || String(err) };
        }
        if (overlay.open && !overlay.isLive) offline(next);
      },
    });
  }

  function open(path, reload = false) {
    if (tv.missing.length) {
      toast('error', `酒馆助手缺少必需接口（${tv.missing.join('、')}），请升级酒馆助手至 4.11+`);
      return false;
    }
    const o = ensureOverlay();
    const fresh = reload || Boolean(path) || !o.frameWindow() || !o.isLive;
    o.show(fresh ? urlFor(path) : undefined);
    if (fresh) {
      clearTimeout(watchdog);
      watchdog = setTimeout(() => {
        if (o.open && !o.isLive) offline();
      }, LINK_TIMEOUT);
    }
    return true;
  }

  function openFromCard(opts = {}) {
    if (opts && opts.publishSave && typeof opts.publishSave === 'object') {
      pendingSave = JSON.parse(JSON.stringify(opts.publishSave));
      return open('/publish?from=card-save');
    }
    if (opts && typeof opts.path === 'string' && opts.path.startsWith('/')) {
      return open(opts.path);
    }
    if (opts && WORK_ID.test(String(opts.manage ?? ''))) return open(`/me?tab=imports&work=${opts.manage}`);
    return open('/');
  }

  async function checkUpdates() {
    const state = readState(tv);
    const pairs = [...new Set(state.records.filter(r => WORK_ID.test(r.workId)).map(r => `${r.workId}.${r.version}`))].slice(0, 100);
    if (!pairs.length || Date.now() - state.lastCheck < CHECK_EVERY) return;
    touchLastCheck(tv, Date.now());
    const res = await fetch(`${SITE}/api/updates/check?w=${encodeURIComponent(pairs.join(','))}`, {
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      cache: 'no-store',
    });
    if (!res.ok) return;
    const items = ((await res.json())?.items ?? []).filter(x => x?.status === 'update');
    if (!items.length) return;
    const text =
      items.length === 1
        ? `《${String(items[0].title ?? '').slice(0, 40)}》发布了新版本 v${Number(items[0].latest) || ''}`
        : `你导入的 ${items.length} 个工坊模组有新版本`;
    toast('info', `${text}，点击前往查看`, { timeOut: 15_000, extendedTimeOut: 5_000, onclick: () => open('/me?tab=imports') });
  }

  async function checkRepair() {
    const r = await core.recordsHealth();
    if (!r.character?.isTarget) return;
    const hereIds = new Set(r.items.filter(x => x.here).map(x => x.workId));
    const stale = r.items.filter(x => (x.here && x.health?.stale) || (x.orphan && !hereIds.has(x.workId)));
    if (!stale.length) return;
    const key = stale.map(x => `${x.workId}.${x.version}`).sort().join(',');
    try {
      const prev = JSON.parse(storage?.getItem(REPAIR_NAG) ?? 'null');
      if (prev?.key === key && Date.now() - prev.at < NAG_EVERY) return;
      storage?.setItem(REPAIR_NAG, JSON.stringify({ key, at: Date.now() }));
    } catch {}
    toast('info', `检测到 ${stale.length} 个曾导入的工坊模组可在新版卡上一键重装，点击打开`, {
      timeOut: 18_000,
      extendedTimeOut: 6_000,
      onclick: () => open('/me?tab=imports'),
    });
  }

  const btnEvName = tv.api('getButtonEvent')?.(BUTTON) || BUTTON;
  events.on(btnEvName, () => open());

  checkTimer = setTimeout(() => {
    checkUpdates().catch(() => {});
    checkRepair().catch(() => {});
  }, 4_000);

  const destroy = () => {
    clearTimeout(watchdog);
    clearTimeout(checkTimer);
    events.stopAll();
    bridge?.destroy();
    overlay?.destroy();
  };

  return { open, openFromCard, destroy, core };
}

function startEntry(scriptWindow = globalThis.window) {
  const host = resolveHostWindow(scriptWindow);
  try {
    host[GLOBAL_KEY]?.destroy?.();
  } catch {}
  const entry = createEntry(scriptWindow);
  host[GLOBAL_KEY] = entry;
  host.LZWorkshop = Object.freeze({ open: opts => entry.openFromCard(opts), version: 1 });
  try {
    host.LZOpening?.refresh?.();
  } catch {}
  const stop = () => {
    if (host[GLOBAL_KEY] === entry) {
      entry.destroy();
      delete host[GLOBAL_KEY];
      delete host.LZWorkshop;
    }
  };
  scriptWindow.addEventListener('pagehide', stop, { once: true });
  scriptWindow.addEventListener('unload', stop, { once: true });
  return entry;
}
return { resolveAuthUrl, startEntry };
})();

try {
  m_entry_src_main.startEntry(window);
} catch (error) {
  console.error('[龙族创意工坊] 启动失败', error);
}
})();

// 龙族远程正文结束
