/**
 * 「这个页面有没有另一种语言的版本」—— build 时查，给跳转 / hreflang / 语言切换按钮用。
 *
 * 以前这三处都假设每个路径两语都在，于是只有中文的长文会把英文访客跳到 404。
 * 现在缺哪边就不往哪边指。只在 .astro frontmatter 里用（依赖 node:fs），别 import 进客户端脚本。
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { getCollection, type CollectionKey } from 'astro:content';
import { altPath, localizePath, stripLang, type Locale } from './utils';

/** 有 `[slug].astro` 详情页的集合。新增带详情页的集合时在这里登记。 */
const DETAIL_COLLECTIONS: Record<string, Record<Locale, CollectionKey>> = {
  projects: { zh: 'projects', en: 'projectsEn' },
  skills: { zh: 'skills', en: 'skillsEn' },
  weekly: { zh: 'weekly', en: 'weeklyEn' },
};

async function pageExists(barePath: string, lang: Locale): Promise<boolean> {
  const parts = barePath.split('/').filter(Boolean);
  const base = join(process.cwd(), 'src/pages', lang === 'en' ? 'en' : '', ...parts);
  const files = ['.astro', '.mdx', '.md'].flatMap((ext) => [base + ext, join(base, 'index' + ext)]);
  if (files.some((f) => existsSync(f))) return true;

  const coll = parts.length === 2 ? DETAIL_COLLECTIONS[parts[0]] : undefined;
  if (!coll) return false;
  const entries = await getCollection(coll[lang]);
  return entries.some((e) => e.slug === parts[1]);
}

export interface Alternate {
  /** 目标语言里真有这个页面。 */
  exists: boolean;
  /** 一定可达的链接：有对应页就指过去，没有就退到所在栏目的列表页，再退到首页。 */
  href: string;
}

export async function getAlternate(pathname: string, target: Locale): Promise<Alternate> {
  const bare = stripLang(pathname);
  if (await pageExists(bare, target)) return { exists: true, href: altPath(pathname, target) };
  const section = bare.split('/').filter(Boolean)[0];
  const fallback = section && (await pageExists(`/${section}`, target)) ? `/${section}` : '/';
  return { exists: false, href: localizePath(fallback, target) };
}
