import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { buildSearch, jsonResponse, siteBase } from '../../../lib/api';
import { loadPosts } from '../../../lib/posts';
import about from '../../../data/about.en.json';

export const GET: APIRoute = async ({ site }) => {
  const [projects, articles, posts, presentations, skills, weekly] = await Promise.all([
    getCollection('projectsEn'),
    getCollection('articlesEn'),
    loadPosts('en'),
    getCollection('presentationsEn'),
    getCollection('skillsEn'),
    getCollection('weeklyEn'),
  ]);

  return jsonResponse(
    buildSearch({ projects, articles, posts, presentations, skills, weekly, about }, siteBase(site), 'en')
  );
};
