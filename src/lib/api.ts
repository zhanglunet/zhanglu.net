/**
 * 共享 API builder —— zh 与 en 两套端点共用同一份字段定义。
 *
 * 为什么存在：以前 10 个 zh 端点各自内联字段，已经漂过一次
 * （列表有 loc/persona/cover、详情没有）。加英文版会让漂移翻倍，
 * 所以字段形状只在这里定义一次，端点文件只做「取哪个集合 + 什么语言」。
 *
 * 加字段：改这里 → zh / en 同时生效。别在端点文件里内联字段。
 */

export type Lang = 'zh' | 'en';

/** 站内路径前缀：en 走 /en，zh 走根。 */
export const langPrefix = (lang: Lang) => (lang === 'en' ? '/en' : '');

export function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
    },
  });
}

export const siteBase = (site: URL | undefined) =>
  site?.toString().replace(/\/$/, '') ?? 'https://zhanglu.net';

/** 站内长文 / 周报的地址 → 栏目与 slug；外链或另一语言的地址返回 null。 */
export function sitePath(url: string, lang: Lang) {
  const m = url.match(/^https:\/\/zhanglu\.net(\/en)?\/(posts|weekly)\/([^/?#]+)\/?$/);
  if (!m || (m[1] ?? '') !== langPrefix(lang)) return null;
  return { section: m[2] as 'posts' | 'weekly', slug: m[3] };
}

// ── 结构化的最小 entry 形状（与 src/content/config.ts 的 schema 对齐）──

type ProjectEntry = {
  slug: string;
  body: string;
  data: {
    title: string; tagline: string; url?: string; repo?: string; cover?: string;
    tech: string[]; year: number; featured: boolean; status: string; order: number;
    loc?: number; persona?: string;
  };
};

type ArticleEntry = {
  slug: string;
  body: string;
  data: {
    title: string; source: string; url: string; date: Date;
    summary: string; tags: string[]; featured: boolean;
  };
};

/** 站内长文：元数据来自 articles 集合，正文来自页面文件（见 src/lib/posts.ts）。 */
export type PostEntry = {
  slug: string;
  lead: string | null;
  body: string;
  data: ArticleEntry['data'];
};

type PresentationEntry = {
  slug: string;
  body: string;
  data: {
    title: string; tagline: string; url: string; kind: string;
    cover?: string; year: number; featured: boolean; order: number;
  };
};

type SkillEntry = {
  slug: string;
  body: string;
  data: {
    name: string; description: string; source: string; category?: string;
    featured: boolean; handwritten: boolean; synced_at?: string;
  };
};

type WeeklyEntry = {
  slug: string;
  body: string;
  data: {
    title: string; week: string; dateRange: string; date: Date; summary: string;
  };
};

type AboutData = {
  name: string; handle: string; tagline: string; bio: string;
  tags: string[]; location: string; avatar: string;
};

type SocialLink = {
  label: string; handle?: string; url?: string; qrcode?: string; icon?: string;
};

// ────────────────────────────── projects ──────────────────────────────

/** 项目公共字段（列表与详情共用，保证两边不漂）。 */
function projectCore(p: ProjectEntry, base: string, lang: Lang) {
  return {
    slug: p.slug,
    title: p.data.title,
    tagline: p.data.tagline,
    url: p.data.url ?? null,
    repo: p.data.repo ?? null,
    cover: p.data.cover ? new URL(p.data.cover, base).toString() : null,
    tech: p.data.tech,
    year: p.data.year,
    featured: p.data.featured,
    status: p.data.status,
    order: p.data.order,
    loc: p.data.loc ?? null,
    persona: p.data.persona ?? null,
    permalink: `${base}${langPrefix(lang)}/projects/${p.slug}`,
  };
}

export function buildProjectList(entries: ProjectEntry[], base: string, lang: Lang) {
  const items = entries
    .slice()
    .sort((a, b) => a.data.order - b.data.order || b.data.year - a.data.year)
    .map((p) => ({
      ...projectCore(p, base, lang),
      body_url: `${base}${langPrefix(lang)}/api/projects/${p.slug}.json`,
    }));
  return { version: '1', lang, count: items.length, items };
}

export function buildProjectDetail(entry: ProjectEntry, base: string, lang: Lang) {
  return {
    version: '1',
    lang,
    ...projectCore(entry, base, lang),
    body_md: entry.body,
  };
}

// ────────────────────────────── articles ──────────────────────────────

export function buildArticleList(entries: ArticleEntry[], base: string, lang: Lang) {
  const items = entries
    .slice()
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
    .map((a) => {
      const path = sitePath(a.data.url, lang);
      return {
        slug: a.slug,
        title: a.data.title,
        source: a.data.source,
        url: a.data.url,
        date: a.data.date.toISOString().slice(0, 10),
        summary: a.data.summary,
        tags: a.data.tags,
        featured: a.data.featured,
        // 正文在本站才有；外链文章为 null
        body_url: path ? `${base}${langPrefix(lang)}/api/${path.section}/${path.slug}.json` : null,
      };
    });
  return { version: '1', lang, count: items.length, items };
}

// ─────────────────────────────── posts ────────────────────────────────

function postCore(p: PostEntry, base: string, lang: Lang) {
  return {
    slug: p.slug,
    title: p.data.title,
    date: p.data.date.toISOString().slice(0, 10),
    summary: p.data.summary,
    tags: p.data.tags,
    permalink: `${base}${langPrefix(lang)}/posts/${p.slug}`,
  };
}

export function buildPostList(entries: PostEntry[], base: string, lang: Lang) {
  const items = entries
    .slice()
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
    .map((p) => ({
      ...postCore(p, base, lang),
      body_url: `${base}${langPrefix(lang)}/api/posts/${p.slug}.json`,
    }));
  return { version: '1', lang, count: items.length, items };
}

export function buildPostDetail(entry: PostEntry, base: string, lang: Lang) {
  return {
    version: '1',
    lang,
    ...postCore(entry, base, lang),
    // 导语在页面上单独排版，不在正文里
    lead: entry.lead,
    body_md: entry.body,
  };
}

// ──────────────────────────── presentations ───────────────────────────

export function buildPresentationList(entries: PresentationEntry[], base: string, lang: Lang) {
  const items = entries
    .slice()
    .sort((a, b) => (a.data.order || 999) - (b.data.order || 999))
    .map((p) => ({
      slug: p.slug,
      title: p.data.title,
      tagline: p.data.tagline,
      url: p.data.url,
      kind: p.data.kind,
      cover: p.data.cover ?? null,
      year: p.data.year,
      featured: p.data.featured,
      order: p.data.order,
    }));
  return { version: '1', lang, count: items.length, items };
}

// ─────────────────────────────── skills ───────────────────────────────

function skillCore(s: SkillEntry, base: string, lang: Lang) {
  return {
    slug: s.slug,
    name: s.data.name,
    description: s.data.description,
    source: s.data.source,
    category: s.data.category ?? null,
    featured: s.data.featured,
    handwritten: s.data.handwritten,
    synced_at: s.data.synced_at ?? null,
    permalink: `${base}${langPrefix(lang)}/skills/${s.slug}`,
  };
}

export function buildSkillList(entries: SkillEntry[], base: string, lang: Lang) {
  const items = entries
    .slice()
    .sort((a, b) => a.data.name.localeCompare(b.data.name))
    .map((s) => ({
      ...skillCore(s, base, lang),
      body_url: `${base}${langPrefix(lang)}/api/skills/${s.slug}.json`,
    }));
  return { version: '1', lang, count: items.length, items };
}

/**
 * 拼一份可直接落盘的 SKILL.md —— frontmatter（name + description）+ body。
 * 为什么需要它：`body_md` 只有正文，写进 ~/.claude/skills/<x>/SKILL.md 会缺 frontmatter，
 * 不是合法 skill。装 skill 的配方（README / skills/zhanglu）用这个字段，一行 jq 就够。
 */
function skillMd(entry: SkillEntry) {
  const desc = (entry.data.description ?? '').trim();
  const indented = desc
    .split('\n')
    .map((l) => (l.length ? `  ${l}` : ''))
    .join('\n');
  const fm = [
    '---',
    `name: ${JSON.stringify(entry.data.name)}`,
    'description: |',
    indented,
    ...(entry.data.category ? [`category: ${JSON.stringify(entry.data.category)}`] : []),
    '---',
  ].join('\n');
  return `${fm}\n${entry.body.startsWith('\n') ? '' : '\n'}${entry.body}`;
}

export function buildSkillDetail(entry: SkillEntry, base: string, lang: Lang) {
  return {
    version: '1',
    lang,
    ...skillCore(entry, base, lang),
    body_md: entry.body,
    skill_md: skillMd(entry),
  };
}

// ─────────────────────────────── weekly ───────────────────────────────

function weeklyCore(w: WeeklyEntry, base: string, lang: Lang) {
  return {
    slug: w.slug,
    title: w.data.title,
    week: w.data.week,
    date_range: w.data.dateRange,
    date: w.data.date.toISOString().slice(0, 10),
    summary: w.data.summary,
    permalink: `${base}${langPrefix(lang)}/weekly/${w.slug}`,
  };
}

export function buildWeeklyList(entries: WeeklyEntry[], base: string, lang: Lang) {
  const items = entries
    .slice()
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
    .map((w) => ({
      ...weeklyCore(w, base, lang),
      body_url: `${base}${langPrefix(lang)}/api/weekly/${w.slug}.json`,
    }));
  return { version: '1', lang, count: items.length, items };
}

export function buildWeeklyDetail(entry: WeeklyEntry, base: string, lang: Lang) {
  return {
    version: '1',
    lang,
    ...weeklyCore(entry, base, lang),
    body_md: entry.body,
  };
}

// ─────────────────────────── about / social ───────────────────────────

export function buildAbout(about: AboutData, base: string, lang: Lang) {
  return {
    version: '1',
    lang,
    name: about.name,
    handle: about.handle,
    tagline: about.tagline,
    bio: about.bio,
    tags: about.tags,
    location: about.location || null,
    avatar: about.avatar ? `${base}${about.avatar}` : null,
    permalink: `${base}${langPrefix(lang)}/about`,
  };
}

export function buildSocial(links: SocialLink[], base: string, lang: Lang) {
  const out = links
    // 兜底脱敏：邮箱一律不出（真正的约束是别把 PII 写进 source，见 AGENTS §14.5）
    .filter((l) => !/email|mail/i.test(l.label || '') && !/email|mail/i.test(l.icon || ''))
    .map((l) => {
      const row: Record<string, string | null> = {
        label: l.label,
        handle: l.handle ?? null,
        icon: l.icon ?? null,
      };
      row.url = l.url && !/TODO/i.test(l.url) ? l.url : null;
      if (l.qrcode) row.qrcode = `${base}${l.qrcode}`;
      return row;
    });
  return { version: '1', lang, count: out.length, links: out };
}

// ─────────────────────────────── search ───────────────────────────────

type SearchInput = {
  projects: ProjectEntry[];
  articles: ArticleEntry[];
  posts: PostEntry[];
  presentations: PresentationEntry[];
  skills: SkillEntry[];
  weekly: WeeklyEntry[];
  about: AboutData;
};

export function buildSearch(input: SearchInput, base: string, lang: Lang) {
  const prefix = langPrefix(lang);
  type Item = {
    type: 'skill' | 'project' | 'article' | 'presentation' | 'weekly' | 'about';
    slug: string; title: string; text: string; url: string;
  };
  const items: Item[] = [];

  items.push({
    type: 'about',
    slug: 'about',
    title: input.about.name,
    text: [input.about.name, input.about.tagline, input.about.bio, ...input.about.tags].join('\n'),
    url: `${base}${prefix}/about`,
  });

  for (const p of input.projects) {
    items.push({
      type: 'project',
      slug: p.slug,
      title: p.data.title,
      text: [p.data.title, p.data.tagline, p.data.tech.join(' '), p.body].join('\n'),
      url: `${base}${prefix}/projects/${p.slug}`,
    });
  }

  const postText = new Map(input.posts.map((p) => [p.data.url, `${p.lead ?? ''}\n${p.body}`]));
  for (const a of input.articles) {
    items.push({
      type: 'article',
      slug: a.slug,
      title: a.data.title,
      text: [a.data.title, a.data.summary, a.data.tags.join(' '), postText.get(a.data.url) ?? a.body].join('\n'),
      url: a.data.url,
    });
  }

  for (const p of input.presentations) {
    items.push({
      type: 'presentation',
      slug: p.slug,
      title: p.data.title,
      text: [p.data.title, p.data.tagline, p.data.kind, p.body].join('\n'),
      url: p.data.url,
    });
  }

  for (const s of input.skills) {
    items.push({
      type: 'skill',
      slug: s.slug,
      title: s.data.name,
      text: [s.data.name, s.data.description, s.body].join('\n'),
      url: `${base}${prefix}/skills/${s.slug}`,
    });
  }

  for (const w of input.weekly) {
    items.push({
      type: 'weekly',
      slug: w.slug,
      title: w.data.title,
      text: [w.data.title, w.data.week, w.data.dateRange, w.data.summary, w.body].join('\n'),
      url: `${base}${prefix}/weekly/${w.slug}`,
    });
  }

  return { version: '1', lang, count: items.length, items };
}

// ─────────────────────────────── manifest ─────────────────────────────

type IndexInput = {
  counts: { projects: number; articles: number; posts: number; presentations: number; skills: number; weekly: number };
  about: AboutData;
};

export function buildIndex(input: IndexInput, base: string, lang: Lang) {
  const p = langPrefix(lang);
  return {
    version: '1',
    site: base,
    lang,
    name: input.about.name,
    tagline: input.about.tagline,
    bio: input.about.bio,
    generated_at: new Date().toISOString(),
    counts: input.counts,
    endpoints: {
      projects: `${base}${p}/api/projects.json`,
      project: `${base}${p}/api/projects/{slug}.json`,
      articles: `${base}${p}/api/articles.json`,
      posts: `${base}${p}/api/posts.json`,
      post: `${base}${p}/api/posts/{slug}.json`,
      presentations: `${base}${p}/api/presentations.json`,
      skills: `${base}${p}/api/skills.json`,
      skill: `${base}${p}/api/skills/{slug}.json`,
      weekly: `${base}${p}/api/weekly.json`,
      weekly_entry: `${base}${p}/api/weekly/{slug}.json`,
      about: `${base}${p}/api/about.json`,
      social: `${base}${p}/api/social.json`,
      search: `${base}${p}/api/search.json`,
    },
    languages: {
      zh: `${base}/api/index.json`,
      en: `${base}/en/api/index.json`,
    },
    cli: lang === 'en' ? 'npx zhanglu-net --lang en --help' : 'npx zhanglu-net --help',
    docs: `${base}${p}/llms.txt`,
    rss: `${base}${p}/rss.xml`,
    sitemap: `${base}/sitemap-index.xml`,
  };
}
