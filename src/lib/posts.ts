/**
 * 站内长文 → 接口用的 markdown。
 *
 * 长文是 src/pages/posts/ 下的页面，不是内容集合。元数据取自 articles 集合（与 /posts 列表同源），
 * 正文按页面类型取：
 *   .mdx   直接用源文件
 *   .astro 取源文件里的 HTML 转成 markdown（agent-cli / c-suite-design 两篇手写页）
 */
import { getCollection } from 'astro:content';
import matter from 'gray-matter';
import TurndownService from 'turndown';
// @ts-expect-error 这个包没有类型声明
import { gfm } from 'turndown-plugin-gfm';
import { sitePath, type Lang, type PostEntry } from './api';

const mdx = import.meta.glob<string>(['../pages/posts/*.mdx', '../pages/en/posts/*.mdx'], {
  query: '?raw',
  import: 'default',
});
const astro = import.meta.glob<string>(
  ['../pages/posts/*.astro', '../pages/en/posts/*.astro', '!**/index.astro'],
  { query: '?raw', import: 'default' }
);

const turndown = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-' });
turndown.use(gfm);

const text = (html: string) => turndown.turndown(html).trim();

const escapeHtml = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/**
 * 手写页的结构：<article> 里依次是 meta 行、h1、导语 <p>、正文。正文里只认 {`…`} 这一种表达式（代码块）。
 * <!-- footer --> 之后是页面导航，不算正文。对不上就让构建失败，别输出残缺正文。
 */
function fromAstro(source: string, file: string) {
  const m = source.match(/<\/h1>\s*<p\b[^>]*>([\s\S]*?)<\/p>([\s\S]*)<\/article>/);
  if (!m) throw new Error(`${file}.astro：没找到「h1 + 导语 + 正文」结构，接口取不到正文`);
  const [lead, body] = [m[1], m[2].split('<!-- footer -->')[0]].map((part) => {
    const code: string[] = [];
    const html = part.replace(/\{`((?:\\[\s\S]|[^`\\])*)`\}/g, (_, raw: string) => {
      if (raw.includes('${')) throw new Error(`${file}.astro：代码块里有变量，接口取不到正文`);
      // 模板字符串里只处理 \\ \` \$ 这类「反斜杠 + 符号」的转义
      return `\0${code.push(escapeHtml(raw.replace(/\\([^\w\s])/g, '$1'))) - 1}\0`;
    });
    if (/[{}]/.test(html)) throw new Error(`${file}.astro：正文里有表达式，接口取不到正文`);
    return text(html.replace(/\0(\d+)\0/g, (_, i) => code[Number(i)]));
  });
  return { lead, body: `${body}\n` };
}

export async function loadPosts(lang: Lang): Promise<PostEntry[]> {
  const dir = lang === 'en' ? '../pages/en/posts' : '../pages/posts';
  const articles = await getCollection(lang === 'en' ? 'articlesEn' : 'articles');
  const posts = await Promise.all(
    articles.map(async ({ data }): Promise<PostEntry | null> => {
      const path = sitePath(data.url, lang);
      if (path?.section !== 'posts') return null;
      const file = `${dir}/${path.slug}`;
      const meta = { slug: path.slug, data };
      if (mdx[`${file}.mdx`]) {
        const { content, data: fm } = matter(await mdx[`${file}.mdx`]());
        return { ...meta, lead: fm.lead ?? null, body: content.trimStart() };
      }
      if (astro[`${file}.astro`]) {
        return { ...meta, ...fromAstro(await astro[`${file}.astro`](), file) };
      }
      throw new Error(`articles 里有 ${data.url}，但没有对应的长文页面 ${file}`);
    })
  );
  return posts.filter((p) => p !== null);
}
