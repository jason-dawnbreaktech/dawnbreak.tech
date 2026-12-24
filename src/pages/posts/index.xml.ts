import type { APIRoute } from 'astro';
import { getPosts } from '../../lib/content';
import { rss } from '../../lib/feed';
import { site } from '../../site';

export const GET: APIRoute = async ({ site: origin }) =>
  rss(origin!, '/posts/index.xml', `${site.name}: Writing`, await getPosts());
