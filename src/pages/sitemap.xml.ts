import type { APIRoute } from 'astro';
import { getPosts, getProjects, getTerms, taxonomyKeys } from '../lib/content';

export const GET: APIRoute = async ({ site }) => {
  const posts = await getPosts();
  const entries: { path: string; date?: Date }[] = [
    ...['/', '/posts/', '/projects/', '/about/', '/contact/'].map((path) => ({ path })),
    ...posts.map((p) => ({ path: `/posts/${p.id}/`, date: p.data.lastmod ?? p.data.date })),
    ...(await getProjects()).map((p) => ({ path: `/projects/${p.id}/`, date: p.data.date })),
    ...taxonomyKeys.flatMap((t) => [
      { path: `/${t}/` },
      ...getTerms(posts, t).map((term) => ({ path: `/${t}/${term.slug}/` })),
    ]),
  ];
  const urls = entries.map(
    ({ path, date }) =>
      `<url><loc>${new URL(path, site).href}</loc>${date ? `<lastmod>${date.toISOString().slice(0, 10)}</lastmod>` : ''}</url>`,
  );
  return new Response(
    `<?xml version="1.0" encoding="utf-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
