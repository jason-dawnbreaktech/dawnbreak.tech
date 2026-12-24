# Hugo to Astro: handoff

Branch `astro-redesign`, based on `origin/live`. Committed locally. Nothing is pushed or deployed.

## What the audit found

- **`live` is the real site, not `main`.** Production deploys from `live`, which has later edits to the article and About page. This branch starts there.
- **Production serves stale pages.** Hugo builds on top of the committed `public/` folder, so old output ships too: three empty draft posts, `/projects/`, and theme demo pages, some linking to `localhost:1313`. Astro builds to a clean `dist/`, and those addresses now redirect to the nearest real page.
- **The site is published with `http://` addresses.** HTTPS works but is not enforced. The new build uses `https://dawnbreak.tech` for canonical links.

## Compatibility

- Every page address from the current Hugo build and the committed `public/` folder resolves, as do all feeds that list articles (55 addresses).
- The article's Markdown is unmodified. Its heading anchors, code, images, and links are checked on every `npm test`.
- Feeds stay at `/index.xml`, `/posts/index.xml`, and one per term. Item ids are unchanged, so readers won't see old posts as new. The site feed now lists articles only; Hugo also included the About and Contact pages.
- Not carried over: the four feeds that listed taxonomy names (such as `/tags/index.xml`), and feeds for the leftover draft and demo terms.

## Author photo

Removed from the pages, `static/`, and the committed Hugo `public/` folder, and covered in the Company Portal screenshot. It is still on the live site until the next deploy, and in the public repository's Git history until that is rewritten.

## To deploy, when ready

1. Replace `.github/workflows/hugo.yaml` with `docs/redesign/astro-pages.yaml`. **Merging this branch to `live` without that step deploys the old Hugo site again.**
2. Merge to `live`.
3. In the repository's Pages settings, turn on Enforce HTTPS.
4. Later, once you are happy, delete the Hugo files and `public/`.

## Known issues

- `npm audit` reports advisories in `svgo`'s dependencies, which Astro uses at build time. None of it ships to visitors, and there is no fix yet that keeps the current Astro version.
- All pages share one social card.
