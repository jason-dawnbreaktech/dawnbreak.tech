import { defineConfig, fontProviders } from 'astro/config';
import mdx from '@astrojs/mdx';
import { satteri } from '@astrojs/markdown-satteri';
import { markdownPlugins } from './src/lib/markdown';

const fontFile = (path: string) => `./node_modules/${path}.woff2`;

type LocalVariant = { src: [string]; weight: number; style: 'normal' };

export default defineConfig({
  site: 'https://dawnbreak.tech',
  output: 'static',
  trailingSlash: 'always',
  // Hugo's static/ folder is still the home of public files. Hugo's committed
  // public/ is old build output and must never be served.
  publicDir: './static',
  integrations: [mdx()],
  markdown: {
    processor: satteri({ hastPlugins: markdownPlugins }),
    shikiConfig: { theme: 'vesper', langAlias: { cmd: 'bat', CMD: 'bat' } },
  },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Chakra Petch',
      cssVariable: '--font-chakra',
      fallbacks: ['sans-serif'],
      options: {
        variants: ([300, 400, 600] as const).map((weight) => ({
          src: [fontFile(`@fontsource/chakra-petch/files/chakra-petch-latin-${weight}-normal`)],
          weight,
          style: 'normal' as const,
        })) as [LocalVariant, ...LocalVariant[]],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'IBM Plex Sans',
      cssVariable: '--font-plex-sans',
      fallbacks: ['Arial', 'sans-serif'],
      options: {
        variants: [
          { src: [fontFile('@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-normal')], weight: '100 700', style: 'normal' },
          { src: [fontFile('@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-italic')], weight: '100 700', style: 'italic' },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'IBM Plex Mono',
      cssVariable: '--font-plex-mono',
      fallbacks: ['monospace'],
      options: {
        variants: [
          { src: [fontFile('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal')], weight: 400, style: 'normal' },
        ],
      },
    },
  ],
});
