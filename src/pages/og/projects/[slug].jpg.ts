/**
 * 项目分享图：build 时把 `cover` 截图裁成 1200×630 的 JPG。中英共用，路径不加 /en。
 * 不直接拿 cover 当分享图：它是 webp、比例也不对，部分平台不认。
 */
import { join } from 'node:path';
import { getCollection } from 'astro:content';
import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';

export const getStaticPaths = (async () => {
  const projects = await getCollection('projects');
  return projects
    .filter((p) => p.data.cover)
    .map((p) => ({ params: { slug: p.slug }, props: { cover: p.data.cover } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const jpg = await sharp(join(process.cwd(), 'public', props.cover))
    .resize(1200, 630, { fit: 'cover', position: 'top' })
    .jpeg({ quality: 82 })
    .toBuffer();
  return new Response(new Uint8Array(jpg), { headers: { 'Content-Type': 'image/jpeg' } });
};
