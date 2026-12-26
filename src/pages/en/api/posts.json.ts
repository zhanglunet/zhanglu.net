import type { APIRoute } from 'astro';
import { buildPostList, jsonResponse, siteBase } from '../../../lib/api';
import { loadPosts } from '../../../lib/posts';

export const GET: APIRoute = async ({ site }) =>
  jsonResponse(buildPostList(await loadPosts('en'), siteBase(site), 'en'));
