#!/usr/bin/env node
/**
 * 中英对齐检查：按文件名比，不按数量比。不对齐 exit 1。
 *
 * 例外：站内长文允许只有中文版（英文访客会留在中文页，见 AGENTS.md §16.3），
 * 所以 posts 页面、以及指向站内长文的 articles 条目缺英文时只提醒。反过来「只有英文」一律算错。
 *
 * 用法：pnpm run check:i18n（不需要先 build）
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = join(ROOT, 'src/content');
const PAGES = join(ROOT, 'src/pages');
const POST_URL = 'https://zhanglu.net/posts/';

const errors = [];
const warnings = [];

/** 目录下的文件：去掉扩展名的 key → 相对路径。 */
function listFiles(dir, exts) {
  if (!existsSync(dir)) return new Map();
  return new Map(
    readdirSync(dir, { recursive: true })
      .map((f) => f.replaceAll('\\', '/'))
      .filter((f) => exts.some((e) => f.endsWith(e)))
      .map((f) => [f.replace(/\.[^./]+$/, ''), f]),
  );
}

function compare(zh, en, zhDir, enDir, zhOnlyAllowed) {
  for (const [key, file] of zh) {
    if (en.has(key)) continue;
    const list = zhOnlyAllowed(key, file) ? warnings : errors;
    list.push(`缺英文版：${zhDir}/${file} → 应有 ${enDir}/${file}`);
  }
  for (const [key, file] of en) {
    if (!zh.has(key)) errors.push(`缺中文版：${enDir}/${file} → 应有 ${zhDir}/${file}`);
  }
}

// 内容集合：以目录为准，新增集合不用来这里登记
const dirs = readdirSync(CONTENT, { withFileTypes: true }).filter((d) => d.isDirectory());
const collections = new Set(dirs.map((d) => d.name.replace(/En$/, '')));
for (const name of collections) {
  const zhDir = join(CONTENT, name);
  compare(
    listFiles(zhDir, ['.md', '.mdx']),
    listFiles(`${zhDir}En`, ['.md', '.mdx']),
    `src/content/${name}`,
    `src/content/${name}En`,
    (_, file) =>
      name === 'articles' &&
      String(matter(readFileSync(join(zhDir, file), 'utf8')).data.url ?? '').startsWith(POST_URL),
  );
}

// 页面与端点。404 是双语单页，og/ 是中英共用的分享图，都只有根目录一份
const pageExts = ['.astro', '.mdx', '.md', '.ts'];
const all = listFiles(PAGES, pageExts);
const zhPages = new Map([...all].filter(([key]) => !key.startsWith('en/') && !key.startsWith('og/') && key !== '404'));
compare(
  zhPages,
  listFiles(join(PAGES, 'en'), pageExts),
  'src/pages',
  'src/pages/en',
  (key) => dirname(key) === 'posts' && basename(key) !== 'index',
);

const inCI = Boolean(process.env.GITHUB_ACTIONS);
for (const w of warnings) console.log(inCI ? `::warning::${w}` : `⚠️  ${w}（长文允许只有中文，仅提醒）`);
for (const e of errors) console.log(inCI ? `::error::${e}` : `❌ ${e}`);

const scope = `${collections.size} 个内容集合、${zhPages.size} 个页面文件`;
if (errors.length) {
  console.log(`\n中英不对齐：${errors.length} 处（检查了 ${scope}）`);
  process.exit(1);
}
console.log(`✓ 中英对齐（${scope}${warnings.length ? `，${warnings.length} 处只有中文` : ''}）`);
