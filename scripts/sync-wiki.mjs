#!/usr/bin/env node
/**
 * Wiki 打平 JSON → Docusaurus Markdown（数据与 docgeniDemo / vitePressDemo 同源）
 *
 * - 中文（默认语言 zh-Hans）：写入 docs/user-manual/…
 * - 英文（en）：写入 i18n/en/docusaurus-plugin-content-docs/current/user-manual/…（与中文同一路由 id，便于侧栏与切换）
 * 同时根据数据源中的 docusaurusSite 写入：
 *   - scripts/wiki-site.generated.json（供 docusaurus.config.ts 引用）
 *   - i18n 各语言 docusaurus-theme-classic 下的 navbar.json、footer.json（站点名、版权、页脚路径）
 *   - sidebars.generated.ts（侧栏目录名与 manualFolderSegment 一致）
 *
 *   node scripts/sync-wiki.mjs
 *   node scripts/sync-wiki.mjs --source ./scripts/wiki-mock-data.json
 *
 * 环境变量: WIKI_SYNC_SOURCE
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const LOCALE_PATHS = new Set(['zh-cn', 'en-us']);
const DEFAULT_WIKI_LOCALE = 'zh-cn';

const ZH_DOCS = path.join(ROOT, 'docs');
const EN_DOCS_CURRENT = path.join(ROOT, 'i18n', 'en', 'docusaurus-plugin-content-docs', 'current');
const WIKI_SITE_JSON = path.join(ROOT, 'scripts', 'wiki-site.generated.json');

/** @param {unknown} data */
function readDocusaurusSite(data) {
  const site = data && typeof data === 'object' && 'docusaurusSite' in data ? data.docusaurusSite : null;
  const s = site && typeof site === 'object' ? site : {};
  const title = typeof s.title === 'string' && s.title.trim() ? s.title.trim() : 'Nexus';
  const tagline = typeof s.tagline === 'string' && s.tagline.trim() ? s.tagline.trim() : 'Documentation';
  const copyrightOwner = typeof s.copyrightOwner === 'string' && s.copyrightOwner.trim() ? s.copyrightOwner.trim() : title;
  const navbarManualLabel =
    typeof s.navbarManualLabel === 'string' && s.navbarManualLabel.trim() ? s.navbarManualLabel.trim() : '用户手册';
  const manualFolderSegment =
    typeof s.manualFolderSegment === 'string' && s.manualFolderSegment.trim() ? s.manualFolderSegment.trim() : 'user-manual';
  const entryOverviewSegment =
    typeof s.entryOverviewSegment === 'string' && s.entryOverviewSegment.trim()
      ? s.entryOverviewSegment.trim()
      : 'overview';
  let docsRouteBasePath =
    typeof s.docsRouteBasePath === 'string' && s.docsRouteBasePath.trim() ? s.docsRouteBasePath.trim() : '/';
  if (docsRouteBasePath !== '/' && docsRouteBasePath.endsWith('/')) {
    docsRouteBasePath = docsRouteBasePath.replace(/\/+$/, '');
  }
  const entryDocId = `${manualFolderSegment}/${entryOverviewSegment}`;
  const footerUserManualPath =
    docsRouteBasePath === '/'
      ? `/${manualFolderSegment}/${entryOverviewSegment}`
      : `${docsRouteBasePath.replace(/\/$/, '')}/${manualFolderSegment}/${entryOverviewSegment}`;
  return {
    title,
    tagline,
    copyrightOwner,
    navbarManualLabel,
    manualFolderSegment,
    entryOverviewSegment,
    docsRouteBasePath,
    entryDocId,
    footerUserManualPath,
  };
}

/** @param {ReturnType<typeof readDocusaurusSite>} site */
function writeWikiSiteGenerated(site) {
  const out = {
    title: site.title,
    tagline: site.tagline,
    copyrightOwner: site.copyrightOwner,
    navbarManualLabel: site.navbarManualLabel,
    docsRouteBasePath: site.docsRouteBasePath,
    entryDocId: site.entryDocId,
    footerUserManualPath: site.footerUserManualPath,
  };
  fs.mkdirSync(path.dirname(WIKI_SITE_JSON), { recursive: true });
  fs.writeFileSync(WIKI_SITE_JSON, `${JSON.stringify(out, null, 2)}\n`, 'utf8');
  console.log(`写入 ${path.relative(ROOT, WIKI_SITE_JSON)}`);
}

/** @param {ReturnType<typeof readDocusaurusSite>} site */
function writeI18nThemeStrings(site) {
  const navKey = `item.label.${site.navbarManualLabel}`;
  const footerLinkKey = `link.item.label.${site.navbarManualLabel}`;
  const enNav = {
    title: { message: site.title, description: 'The title in the navbar' },
    'logo.alt': { message: site.title, description: 'The alt text of navbar logo' },
    [navKey]: {
      message: 'User Manual',
      description: `Navbar item with label ${site.navbarManualLabel}`,
    },
    'item.label.GitHub': { message: 'GitHub', description: 'Navbar item with label GitHub' },
  };
  const zhNav = {
    title: { message: site.title, description: 'The title in the navbar' },
    'logo.alt': { message: site.title, description: 'The alt text of navbar logo' },
    [navKey]: {
      message: site.navbarManualLabel,
      description: `Navbar item with label ${site.navbarManualLabel}`,
    },
    'item.label.GitHub': { message: 'GitHub', description: 'Navbar item with label GitHub' },
  };
  const enFooter = {
    'link.title.文档': { message: 'Documentation', description: 'The title of the footer links column with title=文档 in the footer' },
    'link.title.Community': { message: 'Community', description: 'The title of the footer links column with title=Community in the footer' },
    'link.title.More': { message: 'More', description: 'The title of the footer links column with title=More in the footer' },
    [footerLinkKey]: {
      message: 'User Manual',
      description: `The label of footer link with label=${site.navbarManualLabel} linking to ${site.footerUserManualPath}`,
    },
    'link.item.label.Stack Overflow': {
      message: 'Stack Overflow',
      description: 'The label of footer link with label=Stack Overflow linking to https://stackoverflow.com/questions/tagged/docusaurus',
    },
    'link.item.label.Discord': {
      message: 'Discord',
      description: 'The label of footer link with label=Discord linking to https://discordapp.com/invite/docusaurus',
    },
    'link.item.label.X': { message: 'X', description: 'The label of footer link with label=X linking to https://x.com/docusaurus' },
    'link.item.label.GitHub': {
      message: 'GitHub',
      description: 'The label of footer link with label=GitHub linking to https://github.com/facebook/docusaurus',
    },
    copyright: {
      message: `Copyright © ${new Date().getFullYear()} ${site.copyrightOwner}. Built with Docusaurus.`,
      description: 'The footer copyright',
    },
  };
  const zhFooter = {
    'link.title.文档': { message: '文档', description: 'The title of the footer links column with title=文档 in the footer' },
    'link.title.Community': { message: 'Community', description: 'The title of the footer links column with title=Community in the footer' },
    'link.title.More': { message: 'More', description: 'The title of the footer links column with title=More in the footer' },
    [footerLinkKey]: {
      message: site.navbarManualLabel,
      description: `The label of footer link with label=${site.navbarManualLabel} linking to ${site.footerUserManualPath}`,
    },
    'link.item.label.Stack Overflow': {
      message: 'Stack Overflow',
      description: 'The label of footer link with label=Stack Overflow linking to https://stackoverflow.com/questions/tagged/docusaurus',
    },
    'link.item.label.Discord': {
      message: 'Discord',
      description: 'The label of footer link with label=Discord linking to https://discordapp.com/invite/docusaurus',
    },
    'link.item.label.X': { message: 'X', description: 'The label of footer link with label=X linking to https://x.com/docusaurus' },
    'link.item.label.GitHub': {
      message: 'GitHub',
      description: 'The label of footer link with label=GitHub linking to https://github.com/facebook/docusaurus',
    },
    copyright: {
      message: `Copyright © ${new Date().getFullYear()} ${site.copyrightOwner}. Built with Docusaurus.`,
      description: 'The footer copyright',
    },
  };
  const paths = [
    ['i18n', 'en', 'docusaurus-theme-classic', 'navbar.json', enNav],
    ['i18n', 'zh-Hans', 'docusaurus-theme-classic', 'navbar.json', zhNav],
    ['i18n', 'en', 'docusaurus-theme-classic', 'footer.json', enFooter],
    ['i18n', 'zh-Hans', 'docusaurus-theme-classic', 'footer.json', zhFooter],
  ];
  for (const [a, b, c, file, obj] of paths) {
    const p = path.join(ROOT, a, b, c, file);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, `${JSON.stringify(obj, null, 2)}\n`, 'utf8');
    console.log(`写入 ${path.relative(ROOT, p)}`);
  }
}

/** 根路径占位：无正文，仅跳到入口文档（中英文各一份；跳转逻辑见 DocRootRedirect） */
function writeDocsIndexMdx() {
  const body = `---
slug: /
title: ' '
unlisted: true
---

import DocRootRedirect from '@site/src/components/DocRootRedirect';

<DocRootRedirect />
`;
  const zhPath = path.join(ZH_DOCS, 'index.mdx');
  fs.writeFileSync(zhPath, body, 'utf8');
  console.log(`写入 ${path.relative(ROOT, zhPath)}`);
  const enPath = path.join(EN_DOCS_CURRENT, 'index.mdx');
  fs.mkdirSync(path.dirname(enPath), { recursive: true });
  fs.writeFileSync(enPath, body, 'utf8');
  console.log(`写入 ${path.relative(ROOT, enPath)}`);
}

/** 侧栏分类等文案（与 link:null 分类一致，去掉已废弃的 generated-index 翻译键） */
function writeDocsPluginCurrentJson(site) {
  const zh = {
    'version.label': {
      message: 'Next',
      description: 'The label for version current',
    },
    'sidebar.wikiSidebar.category.用户手册': {
      message: site.navbarManualLabel,
      description: "The label for category '用户手册' in sidebar 'wikiSidebar'",
    },
    'sidebar.wikiSidebar.category.快速入门': {
      message: '快速入门',
      description: "The label for category '快速入门' in sidebar 'wikiSidebar'",
    },
  };
  const en = {
    'version.label': {
      message: 'Next',
      description: 'The label for version current',
    },
    'sidebar.wikiSidebar.category.用户手册': {
      message: 'User Manual',
      description: "The label for category '用户手册' in sidebar 'wikiSidebar'",
    },
    'sidebar.wikiSidebar.category.快速入门': {
      message: 'Getting Started',
      description: "The label for category '快速入门' in sidebar 'wikiSidebar'",
    },
    'sidebar.wikiSidebar.category.Getting Started': {
      message: 'Getting Started',
      description: "The label for category 'Getting Started' in sidebar 'wikiSidebar'",
    },
  };
  const zhP = path.join(ROOT, 'i18n', 'zh-Hans', 'docusaurus-plugin-content-docs', 'current.json');
  const enP = path.join(ROOT, 'i18n', 'en', 'docusaurus-plugin-content-docs', 'current.json');
  fs.mkdirSync(path.dirname(zhP), { recursive: true });
  fs.writeFileSync(zhP, `${JSON.stringify(zh, null, 2)}\n`, 'utf8');
  console.log(`写入 ${path.relative(ROOT, zhP)}`);
  fs.mkdirSync(path.dirname(enP), { recursive: true });
  fs.writeFileSync(enP, `${JSON.stringify(en, null, 2)}\n`, 'utf8');
  console.log(`写入 ${path.relative(ROOT, enP)}`);
}

function isDefaultWikiLocale(localeKey) {
  return localeKey === DEFAULT_WIKI_LOCALE;
}

function wikiOutputDocRel(localeKey, routeUnderLocale, hasVisibleChildren) {
  if (isDefaultWikiLocale(localeKey)) {
    return hasVisibleChildren
      ? assertSafeDocRel(path.posix.join(routeUnderLocale, 'index.md'))
      : assertSafeDocRel(`${routeUnderLocale}.md`);
  }
  return hasVisibleChildren
    ? assertSafeDocRel(path.posix.join(localeKey, routeUnderLocale, 'index.md'))
    : assertSafeDocRel(path.posix.join(localeKey, `${routeUnderLocale}.md`));
}

/** 去掉 en-us/ 前缀，得到写在 docs / i18n current 下的相对路径（中英目录树一致） */
function relUnderDocTree(localeKey, wikiDocRel) {
  if (isDefaultWikiLocale(localeKey)) {
    return wikiDocRel;
  }
  const prefix = 'en-us/';
  if (wikiDocRel.startsWith(prefix)) {
    return wikiDocRel.slice(prefix.length);
  }
  return wikiDocRel;
}

function localeDocRoot(localeKey) {
  return isDefaultWikiLocale(localeKey) ? ZH_DOCS : EN_DOCS_CURRENT;
}

function assertSafeSegment(seg, pageId) {
  const s = String(seg).trim();
  if (!s || s === '.' || s === '..') {
    throw new Error(`非法或空的 path 片段（页面 id=${pageId ?? 'unknown'}）`);
  }
  if (/[\\/]/.test(s) || /[\x00-\x1f]/.test(s) || s.includes('..')) {
    throw new Error(`path 片段含非法字符: ${JSON.stringify(s)}（id=${pageId ?? 'unknown'}）`);
  }
  return s;
}

function parseArgs(argv) {
  let source = process.env.WIKI_SYNC_SOURCE || path.join(ROOT, 'scripts', 'wiki-mock-data.json');
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--source' && argv[i + 1]) {
      source = path.resolve(ROOT, argv[++i]);
    } else if (a === '--help' || a === '-h') {
      console.log(`Wiki sync → Docusaurus（zh-Hans 默认 + en i18n）

  --source <file>   Wiki JSON（默认 scripts/wiki-mock-data.json）

环境变量 WIKI_SYNC_SOURCE`);
      process.exit(0);
    }
  }
  return { source };
}

function assertSafeDocRel(relPosix) {
  const normalized = path.normalize(relPosix).replace(/^(\.\.(\/|\\|$))+/, '').replace(/\\/g, '/');
  if (normalized.startsWith('..') || path.isAbsolute(normalized)) {
    throw new Error(`非法文档相对路径: ${relPosix}`);
  }
  if (/[\x00-\x1f]/.test(normalized)) {
    throw new Error(`非法字符: ${relPosix}`);
  }
  return normalized;
}

function yamlDoubleQuoted(s) {
  if (s == null) {
    return '""';
  }
  const escaped = String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n');
  return `"${escaped}"`;
}

/** @param {{ name?: string, description?: string, order?: number, path?: string }} page */
/** @param {string | null} pathMetaLeaf */
function buildFrontMatter(page, pathMetaLeaf) {
  const lines = ['---'];
  const title = typeof page.name === 'string' && page.name.trim() ? page.name.trim() : page.path || 'Untitled';
  lines.push(`title: ${yamlDoubleQuoted(title)}`);
  if (page.description) {
    lines.push(`description: ${yamlDoubleQuoted(page.description)}`);
  }
  if (typeof page.order === 'number' && !Number.isNaN(page.order)) {
    lines.push(`sidebar_position: ${page.order}`);
  }
  lines.push('---');
  return lines.join('\n') + '\n';
}

function rmMarkdownUnder(dir) {
  if (!fs.existsSync(dir)) {
    return;
  }
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const ent of entries) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      rmMarkdownUnder(full);
      try {
        fs.rmdirSync(full);
      } catch {
        /* 保留非空目录 */
      }
    } else if (ent.isFile() && ent.name.endsWith('.md')) {
      fs.unlinkSync(full);
    }
  }
}

function chainRootToLeaf(page, byId) {
  const up = [];
  let cur = page;
  const seen = new Set();
  while (cur && typeof cur === 'object' && cur.id != null && !seen.has(cur.id)) {
    seen.add(cur.id);
    up.push(cur);
    const pid = cur.parent_id;
    cur = pid != null && byId.has(pid) ? byId.get(pid) : null;
  }
  return up.reverse();
}

function resolveLocaleAndSegments(chain) {
  let localeIdx = -1;
  for (let i = 0; i < chain.length; i++) {
    const p = chain[i];
    const seg = typeof p?.path === 'string' ? p.path.trim() : '';
    if (LOCALE_PATHS.has(seg)) {
      localeIdx = i;
      break;
    }
  }
  if (localeIdx < 0) {
    return null;
  }
  const localeKey = chain[localeIdx].path.trim();
  const rest = chain.slice(localeIdx + 1);
  const segments = rest.map((p) => (typeof p.path === 'string' ? p.path.trim() : ''));
  return { localeKey, segments };
}

function writeSidebarsGenerated(site) {
  const p = path.join(ROOT, 'sidebars.generated.ts');
  const dir = JSON.stringify(site.manualFolderSegment);
  const body = `import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

/** 由 scripts/sync-wiki.mjs 根据 wiki 数据 docusaurusSite.manualFolderSegment 生成，请勿手改 */
const sidebars: SidebarsConfig = {
  wikiSidebar: [{type: 'autogenerated', dirName: ${dir}}],
};

export default sidebars;
`;
  fs.writeFileSync(p, body, 'utf8');
  console.log(`写入 ${path.relative(ROOT, p)}`);
}

function main() {
  const { source } = parseArgs(process.argv);

  if (!fs.existsSync(source)) {
    console.error(`找不到数据源: ${source}`);
    process.exit(1);
  }

  const legacyFromWikiZh = path.join(ZH_DOCS, 'from-wiki');
  const legacyFromWikiEn = path.join(EN_DOCS_CURRENT, 'from-wiki');
  for (const legacy of [legacyFromWikiZh, legacyFromWikiEn]) {
    if (fs.existsSync(legacy)) {
      fs.rmSync(legacy, { recursive: true, force: true });
      console.log(`已删除旧目录 ${path.relative(ROOT, legacy)}`);
    }
  }

  const raw = fs.readFileSync(source, 'utf8');
  /** @type {{ pages?: unknown[], fetchedAt?: string, docusaurusSite?: unknown }} */
  const data = JSON.parse(raw);
  const site = readDocusaurusSite(data);
  writeWikiSiteGenerated(site);
  writeI18nThemeStrings(site);

  const zhUserManual = path.join(ZH_DOCS, site.manualFolderSegment);
  const enUserManual = path.join(EN_DOCS_CURRENT, site.manualFolderSegment);
  fs.mkdirSync(zhUserManual, { recursive: true });
  fs.mkdirSync(enUserManual, { recursive: true });
  rmMarkdownUnder(zhUserManual);
  rmMarkdownUnder(enUserManual);
  for (const dir of [zhUserManual, enUserManual]) {
    const cat = path.join(dir, '_category_.json');
    if (fs.existsSync(cat)) {
      fs.unlinkSync(cat);
    }
  }

  const pages = Array.isArray(data.pages) ? data.pages : [];

  const byId = new Map();
  for (const p of pages) {
    if (p && typeof p === 'object' && p.id != null) {
      byId.set(String(p.id), p);
    }
  }

  const parentIdsWithVisibleChildren = new Set();
  for (const p of pages) {
    if (p && typeof p === 'object' && p.hidden !== true && p.parent_id != null) {
      parentIdsWithVisibleChildren.add(String(p.parent_id));
    }
  }

  writeSidebarsGenerated(site);

  writeDocsIndexMdx();
  writeDocsPluginCurrentJson(site);

  let written = 0;
  let skippedHidden = 0;
  let skippedNoPath = 0;
  let skippedNoLocale = 0;
  const usedRoutes = new Set();

  for (const page of pages) {
    if (!page || typeof page !== 'object') {
      continue;
    }
    if (page.hidden === true) {
      skippedHidden++;
      continue;
    }
    if (typeof page.path !== 'string' || !page.path.trim()) {
      console.warn('跳过无 path 的条目', page.id ?? '');
      skippedNoPath++;
      continue;
    }

    const chain = chainRootToLeaf(page, byId);
    const resolved = resolveLocaleAndSegments(chain);
    if (!resolved) {
      console.warn('跳过无法归属 zh-cn / en-us 的条目', page.id ?? '', page.path);
      skippedNoLocale++;
      continue;
    }

    const { localeKey, segments } = resolved;
    let safeSegments;
    try {
      safeSegments = segments.map((s) => assertSafeSegment(s, page.id));
    } catch (e) {
      console.warn(String(e.message || e));
      continue;
    }

    const routeUnderLocale = safeSegments.join('/');
    const pathMetaLeaf = safeSegments[safeSegments.length - 1];
    const hasVisibleChildren = parentIdsWithVisibleChildren.has(String(page.id));
    const wikiDocRel = wikiOutputDocRel(localeKey, routeUnderLocale, hasVisibleChildren);
    const diskRel = relUnderDocTree(localeKey, wikiDocRel);
    const routeKey = `${localeKey}:${wikiDocRel}`;
    if (usedRoutes.has(routeKey)) {
      console.warn('路由重复，后写覆盖:', routeKey, 'id=', page.id);
    }
    usedRoutes.add(routeKey);

    const body =
      typeof page.bodyMarkdown === 'string'
        ? page.bodyMarkdown
        : typeof page.body === 'string'
          ? page.body
          : localeKey === 'zh-cn'
            ? '_（无正文）_\n'
            : '_（No content）_\n';

    const base = localeDocRoot(localeKey);
    const absPath = path.join(base, ...diskRel.split('/'));
    fs.mkdirSync(path.dirname(absPath), { recursive: true });

    const fm = buildFrontMatter(page, pathMetaLeaf);
    fs.writeFileSync(absPath, `${fm}\n${body.endsWith('\n') ? body : `${body}\n`}`, 'utf8');
    written++;
    console.log(`写入 ${path.relative(ROOT, absPath)}`);
  }

  let folderIndexWritten = 0;
  const emittedCategoryIndex = new Set();
  for (const folder of pages) {
    if (!folder || typeof folder !== 'object' || folder.hidden !== true) {
      continue;
    }
    if (typeof folder.path !== 'string' || !folder.path.trim()) {
      continue;
    }
    if (LOCALE_PATHS.has(folder.path.trim())) {
      continue;
    }
    if (!parentIdsWithVisibleChildren.has(String(folder.id))) {
      continue;
    }
    let seg;
    try {
      seg = assertSafeSegment(folder.path, folder.id);
    } catch {
      continue;
    }
    if (seg === site.manualFolderSegment) {
      continue;
    }
    const chain = chainRootToLeaf(folder, byId);
    const resolved = resolveLocaleAndSegments(chain);
    if (!resolved) {
      continue;
    }
    const { localeKey } = resolved;
    const wikiDocRel = isDefaultWikiLocale(localeKey)
      ? assertSafeDocRel(path.posix.join(seg, 'index.md'))
      : assertSafeDocRel(path.posix.join(localeKey, seg, 'index.md'));
    const diskRel = relUnderDocTree(localeKey, wikiDocRel);
    const routeKey = `${localeKey}:folder:${wikiDocRel}`;
    if (usedRoutes.has(routeKey) || emittedCategoryIndex.has(routeKey)) {
      continue;
    }
    emittedCategoryIndex.add(routeKey);
    usedRoutes.add(routeKey);

    const base = localeDocRoot(localeKey);
    const absPath = path.join(base, ...diskRel.split('/'));
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    const fm = buildFrontMatter(
      {
        name: folder.name,
        description: folder.description,
        order: typeof folder.order === 'number' && !Number.isNaN(folder.order) ? folder.order : undefined,
      },
      seg,
    );
    fs.writeFileSync(absPath, fm, 'utf8');
    folderIndexWritten++;
    console.log(`写入分类索引 ${path.relative(ROOT, absPath)}`);
  }

  console.log(
    `\n完成: 写入 ${written} 个页面, 分类索引 ${folderIndexWritten}; 跳过 hidden=${skippedHidden}, 无 path=${skippedNoPath}, 无语言根=${skippedNoLocale}。数据源: ${path.relative(ROOT, source)}`,
  );
  if (data.fetchedAt) {
    console.log(`fetchedAt: ${data.fetchedAt}`);
  }
  console.log(
    '\n下一步: npm run start（默认 zh-Hans）或 npm run start:en（英文开发，需单独起服）或 npm run build',
  );
}

main();
