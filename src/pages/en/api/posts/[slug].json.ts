import type { APIRoute, GetStaticPaths } from 'astro';
import { buildPostDetail, jsonResponse, siteBase, type PostEntry } from '../../../../lib/api';
import { loadPosts } from '../../../../lib/posts';

export const getStaticPaths = (async () => {
  const posts = await loadPosts('en');
  return posts.map((p) => ({ params: { slug: p.slug }, props: { entry: p } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props, site }) =>
  jsonResponse(buildPostDetail(props.entry as PostEntry, siteBase(site), 'en'));
