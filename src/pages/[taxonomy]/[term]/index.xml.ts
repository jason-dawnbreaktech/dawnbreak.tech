import type { APIRoute } from 'astro';
import { getPosts, getTerms, taxonomyKeys, type Term } from '../../../lib/content';
import { rss } from '../../../lib/feed';
import { site } from '../../../site';

export async function getStaticPaths() {
  const posts = await getPosts();
  return taxonomyKeys.flatMap((taxonomy) =>
    getTerms(posts, taxonomy).map((term) => ({ params: { taxonomy, term: term.slug }, props: { term } })),
  );
}

export const GET: APIRoute<{ term: Term }> = ({ site: origin, params, props }) =>
  rss(origin!, `/${params.taxonomy}/${params.term}/index.xml`, `${site.name}: ${props.term.name}`, props.term.posts);
