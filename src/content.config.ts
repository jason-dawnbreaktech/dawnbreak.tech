import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Collections read Hugo's original content/ folder, TOML front matter included,
// so there is one copy of the writing and the old site can still build from it.

const posts = defineCollection({
  loader: glob({ base: './content/posts', pattern: '**/[^_]*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    lastmod: z.coerce.date().optional(),
    description: z.string(),
    authors: z.array(z.string()).default(['JC Alan']),
    tags: z.array(z.string()).default([]),
    categories: z.array(z.string()).default([]),
    series: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const projects = defineCollection({
  loader: glob({ base: './content/projects', pattern: '**/[^_]*.{md,mdx}' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),
      status: z.string(),
      stack: z.array(z.string()).default([]),
      repo: z.url().optional(),
      relatedPost: reference('posts').optional(),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
    }),
});

const pages = defineCollection({
  loader: glob({ base: './content', pattern: '{about,contact}.md' }),
  schema: z.object({ title: z.string(), description: z.string().optional() }),
});

export const collections = { posts, projects, pages };
