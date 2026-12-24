import { site } from '../site';
import type { Post } from './content';

const escape = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export function rss(origin: URL, path: string, title: string, posts: Post[]) {
  const url = (p: string) => new URL(p, origin).href;
  const items = posts.map(({ id, data }) => {
    const link = url(`/posts/${id}/`);
    // Hugo published http:// guids. Keeping them stops readers showing old posts as new.
    return `<item><title>${escape(data.title)}</title><link>${link}</link><guid isPermaLink="false">${link.replace('https:', 'http:')}</guid><pubDate>${data.date.toUTCString()}</pubDate><description>${escape(data.description)}</description>${data.tags.map((t) => `<category>${escape(t)}</category>`).join('')}</item>`;
  });
  const xml = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${escape(title)}</title><link>${url('/')}</link><description>${escape(site.description)}</description><language>${site.locale}</language><atom:link href="${url(path)}" rel="self" type="application/rss+xml"/>${items.join('')}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
