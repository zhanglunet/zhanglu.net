#!/usr/bin/env node
/**
 * 站内死链检查：扫 dist/ 里所有 HTML，以及 JSON / XML / llms.txt 里指向本站的绝对地址。有死链 exit 1。
 *
 * 不查外链：外站偶尔抽风、或对机器返回 403，会让检查时好时坏。
 *
 * 用法：pnpm run check:links（要先有 dist/）
 *
 * --deploy：pnpm run build（也就是 Cloudflare 的构建）用的模式。指向已下架 skill 的死链只提醒、不算错，
 * 否则别处还留着一个旧链接，下架就上不了线，不该公开的 skill 会继续挂在站上。
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const ORIGIN = 'https://zhanglu.net';
const DEPLOY = process.argv.includes('--deploy');
const SKILL_PATH = /^(\/en)?(\/api)?\/skills\/[^/]+\/?$/;

if (!existsSync(join(DIST, 'index.html'))) {
  console.error('❌ 没有 dist/，先跑 pnpm run build');
  process.exit(1);
}

const files = readdirSync(DIST, { recursive: true })
  .map((f) => f.replaceAll('\\', '/'))
  .filter((f) => statSync(join(DIST, f)).isFile());
const fileSet = new Set(files);

const decode = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replaceAll('&quot;', '"')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&');

/** 取出所有标签的属性。脚本、样式、注释里的内容不算页面链接。 */
function* attributes(html) {
  const clean = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(<(script|style)\b[^>]*>)[\s\S]*?<\/\2>/gi, '$1');
  for (const [, , attrs] of clean.matchAll(/<([a-z][\w-]*)((?:\s+[^\s=>"'/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>"']+))?|\s*\/)*)\s*>/gi)) {
    for (const [, name, dq, sq, bare] of attrs.matchAll(/([^\s=>"'/]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+))/g)) {
      yield [name.toLowerCase(), decode(dq ?? sq ?? bare)];
    }
  }
}

const html = new Map(files.filter((f) => f.endsWith('.html')).map((f) => [f, readFileSync(join(DIST, f), 'utf8')]));
const idCache = new Map();
function idsOf(file) {
  if (!idCache.has(file)) {
    const ids = new Set();
    for (const [name, value] of attributes(html.get(file))) if (name === 'id' || name === 'name') ids.add(value);
    idCache.set(file, ids);
  }
  return idCache.get(file);
}

/** URL 路径 → dist 里的文件，规则同 Cloudflare Pages。 */
function resolve(pathname) {
  let p;
  try {
    p = decodeURIComponent(pathname).replace(/^\/+/, '');
  } catch {
    return undefined;
  }
  const bare = p.replace(/\/+$/, '');
  const candidates = p === '' ? ['index.html'] : p.endsWith('/') ? [`${p}index.html`, `${bare}.html`] : [p, `${p}.html`, `${p}/index.html`];
  return candidates.find((c) => fileSet.has(c));
}

const dead = new Map();
const removedSkills = new Map(); // 只在 --deploy 时用
let checked = 0;

function check(raw, from) {
  const pagePath = '/' + from.replace(/(^|\/)index\.html$/, '$1');
  let url;
  try {
    url = new URL(raw.trim(), ORIGIN + pagePath);
  } catch {
    return report(raw, from, '地址格式不对');
  }
  if (url.origin !== ORIGIN) return;
  checked++;
  const target = resolve(url.pathname);
  if (!target) {
    const list = DEPLOY && SKILL_PATH.test(url.pathname) ? removedSkills : dead;
    return report(raw, from, '页面或文件不存在', list);
  }
  const hash = url.hash.slice(1);
  if (!hash || hash === 'top' || !target.endsWith('.html')) return;
  let id = hash;
  try {
    id = decodeURIComponent(hash);
  } catch {}
  if (!idsOf(target).has(id)) report(raw, from, '页面在，但锚点不存在');
}

function report(link, from, why, list = dead) {
  const key = `${link}（${why}）`;
  if (!list.has(key)) list.set(key, new Set());
  list.get(key).add(from);
}

for (const [file, text] of html) {
  for (const [name, value] of attributes(text)) {
    if (name === 'href' || name === 'src' || name === 'poster') check(value, file);
    else if (name === 'srcset') for (const part of value.split(',')) check(part.trim().split(/\s+/)[0], file);
    // og:image / og:url 等
    else if (name === 'content' && value.startsWith(`${ORIGIN}/`) && !/\s/.test(value)) check(value, file);
  }
}

// 机读接口、RSS、sitemap、llms.txt：只看写全了域名的地址，跳过 <slug> / {slug} / * 这类占位写法
for (const file of files.filter((f) => /\.(json|xml|txt)$/.test(f))) {
  const text = readFileSync(join(DIST, file), 'utf8');
  // XML 常压成一行，地址必须在 < 处截断，否则会把后面的标签和地址一起吞掉、整段漏查
  const pattern = file.endsWith('.xml')
    ? /https:\/\/zhanglu\.net(?:\/[^\s"'`\\,;|<\u0080-\uffff]*)?/g
    : /https:\/\/zhanglu\.net(?:\/[^\s"'`\\,;|\u0080-\uffff]*)?/g;
  for (const [raw] of text.matchAll(pattern)) {
    if (/[{}*$]|&lt;|<(?!\/)|\.\.\./.test(raw)) continue;
    const link = decode(raw.replace(/<\/.*$/, '')).replace(/[).\]:!?]+$/, '');
    check(link, file);
  }
}

const inCI = Boolean(process.env.GITHUB_ACTIONS);
function print(list, prefix) {
  for (const [link, sources] of list) {
    const from = [...sources];
    const more = from.length > 3 ? ` 等 ${from.length} 处` : '';
    console.log(`${prefix}${link} ← ${from.slice(0, 3).join('、')}${more}`);
  }
}
print(removedSkills, '⚠️  指向不存在的 skill，请清理（不拦上线）：');
print(dead, inCI ? '::error::死链 ' : '❌ ');
if (dead.size) {
  console.log(`\n站内死链 ${dead.size} 条（检查了 ${html.size} 个页面、${checked} 个站内链接）`);
  process.exit(1);
}
console.log(`✓ 没有${removedSkills.size ? '其他' : ''}站内死链（检查了 ${html.size} 个页面、${checked} 个站内链接）`);
