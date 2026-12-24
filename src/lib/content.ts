import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;
export type Project = CollectionEntry<'projects'>;

/** Drafts are visible, and labelled, in `npm run dev`. They are never built. */
const visible = ({ data }: { data: { draft: boolean } }) => import.meta.env.DEV || !data.draft;
const newestFirst = (a: Post | Project, b: Post | Project) => +b.data.date - +a.data.date;

export const getPosts = async () => (await getCollection('posts', visible)).sort(newestFirst);
export const getProjects = async () => (await getCollection('projects', visible)).sort(newestFirst);

export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/** Same reading speed as Hugo, so published estimates do not change. */
export const readingTime = (body = '') =>
  Math.max(1, Math.ceil(body.split(/\s+/).filter(Boolean).length / 213));

/** Matches Hugo's term URLs: "Systems Administration" -> systems-administration. */
export const slugify = (term: string) =>
  term.toLowerCase().trim().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s+/g, '-');

export const taxonomies = {
  tags: 'Tags',
  categories: 'Categories',
  series: 'Series',
  authors: 'Authors',
} as const;
export type Taxonomy = keyof typeof taxonomies;
export const taxonomyKeys = Object.keys(taxonomies) as Taxonomy[];

export interface Term {
  name: string;
  slug: string;
  posts: Post[];
}

export function getTerms(posts: Post[], taxonomy: Taxonomy): Term[] {
  const terms = new Map<string, Term>();
  for (const post of posts) {
    for (const name of post.data[taxonomy]) {
      const slug = slugify(name);
      const term = terms.get(slug) ?? { name, slug, posts: [] };
      term.posts.push(post);
      terms.set(slug, term);
    }
  }
  return [...terms.values()].sort((a, b) => a.name.localeCompare(b.name));
}
