# dawnbreak.tech

Source for [dawnbreak.tech](https://dawnbreak.tech): writing and engineering projects by JC Alan.
Static site built with Astro and TypeScript. Needs Node 22.23.4 or newer.

```bash
npm ci
npm run dev       # http://localhost:4321, drafts visible and labelled
npm run build     # static output in dist/
npm run preview   # serve dist/
npm test          # type check, build, then verify links, routes and content
```

## Adding content

- **Article:** `content/posts/<slug>.md`, published at `/posts/<slug>/`. Copy the front matter from an existing post. Start headings at `##`.
- **Project:** `content/projects/<slug>.md`, published at `/projects/<slug>/`. Set `featured = true` to show it on the homepage.
- **Drafts:** `draft = true` keeps an entry out of every build.
- **Images:** put them in `static/images/` and link to `/images/name.png`.
- **Résumé:** put an approved PDF in `static/` and set `resume` in `src/site.ts`. Links appear on the homepage and About page.

Front matter fields are defined and checked in `src/content.config.ts`.

## Layout

| Path | Purpose |
| --- | --- |
| `content/`, `static/` | Writing and public files, shared with the old Hugo site |
| `src/styles/global.css` | Design tokens: colour, type, spacing, borders, motion |
| `src/components/Hero.astro` | Homepage scene |
| `src/components/Wordmark.astro` | The hand-drawn DAWNBREAK lettering |
| `src/components/Terminal.astro` | The typing terminal: edit `scenes` to change the jokes |
| `src/lib/galaxy.ts` | The turning galaxy behind the wordmark (plain WebGL, no library) |
| `src/lib/markdown.ts` | Heading links, image sizes, table scrolling |
| `src/pages/[...legacy].astro` | Redirects for old addresses |
| `scripts/verify-dist.mjs` | Post-build checks |
| `scripts/art/make_sky.py` | Generates the hero sky |
| `docs/redesign/` | Handoff notes, screenshots, proposed deploy workflow |

The Hugo setup (`hugo.toml`, `themes/`, `public/`, `.github/workflows/hugo.yaml`) is still here and still builds, minus the author photo.
Don't edit `public/`: it is old Hugo output, and Astro does not use it.

Fonts are Chakra Petch, IBM Plex Sans, and IBM Plex Mono, all under the SIL Open Font License and self-hosted.
