import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { buildIndex, jsonResponse, siteBase } from '../../lib/api';
import { loadPosts } from '../../lib/posts';
import about from '../../data/about.json';

export const GET: APIRoute = async ({ site }) => {
  const [projects, articles, posts, presentations, skills, weekly] = await Promise.all([
    getCollection('projects'),
    getCollection('articles'),
    loadPosts('zh'),
    getCollection('presentations'),
    getCollection('skills'),
    getCollection('weekly'),
  ]);

  return jsonResponse(
    buildIndex(
      {
        counts: {
          projects: projects.length,
          articles: articles.length,
          posts: posts.length,
          presentations: presentations.length,
          skills: skills.length,
          weekly: weekly.length,
        },
        about,
      },
      siteBase(site),
      'zh'
    )
  );
};
