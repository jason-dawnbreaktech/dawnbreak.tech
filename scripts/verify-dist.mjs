/**
 * Checks the built site in dist/. Run after `npm run build`.
 * - every address the Hugo site served still resolves
 * - internal links, #anchors, images and assets exist
 * - the migrated article kept its anchors, code, images and links
 * - nothing private or draft leaked into the output
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist';
const problems = [];
const fail = (message) => problems.push(message);
const decode = (s) =>
  s
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const toFile = (path) => join(dist, decodeURI(path).replace(/\/$/, '/index.html'));

const files = readdirSync(dist, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map((f) => join(f.parentPath, f.name));
const pages = new Map(files.filter((f) => f.endsWith('.html')).map((f) => [f, readFileSync(f, 'utf8')]));

const legacy = readFileSync('scripts/legacy-routes.txt', 'utf8').trim().split('\n');
// Hugo also wrote a feed per taxonomy index, listing terms rather than articles. Not carried over.
const retired = new Set(['/tags/index.xml', '/categories/index.xml', '/series/index.xml', '/authors/index.xml']);
for (const route of legacy) if (!retired.has(route) && !existsSync(toFile(route))) fail(`legacy route missing: ${route}`);

let links = 0;
for (const [file, html] of pages) {
  const base = new URL(file.slice(dist.length).replace(/index\.html$/, ''), 'https://dawnbreak.tech');
  const refs = [...html.matchAll(/\s(?:href|src)="([^"]*)"/g)].map((m) => decode(m[1]));
  for (const set of html.matchAll(/\ssrcset="([^"]*)"/g)) refs.push(...set[1].split(',').map((s) => s.trim().split(' ')[0]));
  for (const ref of refs) {
    if (/^(mailto|data):/.test(ref)) continue;
    const url = new URL(ref, base);
    if (url.origin !== base.origin) continue;
    links++;
    const target = toFile(url.pathname);
    if (!existsSync(target)) fail(`${file}: broken link ${ref}`);
    else if (url.hash && !pages.get(target)?.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`)) fail(`${file}: missing anchor ${ref}`);
  }
  const redirect = html.includes('http-equiv="refresh"');
  if (!redirect && (html.match(/<h1[\s>]/g) ?? []).length !== 1) fail(`${file}: expected exactly one h1`);
  for (const [img] of html.matchAll(/<img\s[^>]*>/g)) {
    if (!/\salt(=|\s|>)/.test(img)) fail(`${file}: image without alt`);
    if (!/\swidth=/.test(img)) fail(`${file}: image without dimensions`);
  }
}

const source = readFileSync('content/posts/restore-w11-context.md', 'utf8');
const article = pages.get(`${dist}/posts/restore-w11-context/index.html`);
for (const id of [
  'a-welcome-change-or-not',
  'identifying-the-registry-key--restoring-the-pre-windows-11-context-menu',
  'for-the-system-administrators---intune-win32-application-deployment',
]) if (!article.includes(`id="${id}"`)) fail(`article anchor changed: ${id}`);
const sourceCode = [...source.matchAll(/^``` ?\w*\n([\s\S]*?)^```$/gm)].map((m) => m[1].trimEnd());
const builtCode = [...article.matchAll(/<pre[^>]*>([\s\S]*?)<\/pre>/g)].map((m) => decode(m[1].replace(/<[^>]+>/g, '')).trimEnd());
if (!sourceCode.length || JSON.stringify(sourceCode) !== JSON.stringify(builtCode)) fail('article code blocks differ from the source');
for (const [, url] of source.matchAll(/\]\(([^)]+)\)/g)) if (!decode(article).includes(url)) fail(`article lost link or image: ${url}`);

const leaks = [/localhost:\d/, /\b(?:192\.168|10\.\d+\.\d+)\.\d+/, /\b100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+/, /\.ts\.net/, /worldline/i, /vault-pass/];
for (const file of files.filter((f) => /\.(html|xml|txt|js|css)$/.test(f))) {
  const text = readFileSync(file, 'utf8');
  for (const leak of leaks) if (leak.test(text)) fail(`${file}: contains ${leak}`);
}

if (problems.length) {
  console.error(problems.join('\n') + `\n\n${problems.length} problem(s)`);
  process.exit(1);
}
console.log(`OK: ${pages.size} pages, ${legacy.length - retired.size} legacy routes (${retired.size} retired), ${links} internal links, ${sourceCode.length} article code blocks`);
