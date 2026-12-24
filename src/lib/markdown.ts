import { readFileSync } from 'node:fs';
import { satteriHeadingIdsPlugin } from '@astrojs/markdown-satteri';
import { defineHastPlugin } from 'satteri';

/** Width and height from a PNG header, so images reserve their space. */
function pngSize(src: string) {
  try {
    const head = readFileSync(`./static${src}`).subarray(0, 24);
    if (head.toString('latin1', 1, 4) !== 'PNG') return;
    return { width: head.readUInt32BE(16), height: head.readUInt32BE(20) };
  } catch {
    return;
  }
}

/** "# Heading" becomes h2, because the page title is the only h1. Ids do not change. */
const demoteH1 = defineHastPlugin({
  name: 'demote-h1',
  element: { filter: ['h1'], visit: (node, ctx) => ctx.setField(node, 'tagName', 'h2') },
});

const headingLinks = defineHastPlugin({
  name: 'heading-links',
  element: {
    filter: ['h2', 'h3', 'h4'],
    visit(node, ctx) {
      ctx.appendChild(node, {
        type: 'element',
        tagName: 'a',
        properties: {
          className: ['heading-link'],
          href: `#${node.properties.id}`,
          ariaLabel: `Link to section: ${ctx.textContent(node)}`,
        },
        children: [],
      });
    },
  },
});

/** Wide tables scroll in their own box. Images get dimensions and a full-size link. */
const media = defineHastPlugin({
  name: 'media',
  element: [
    {
      filter: ['table'],
      visit: (node, ctx) =>
        ctx.wrapNode(node, {
          type: 'element',
          tagName: 'div',
          properties: { className: ['table-scroll'], tabIndex: 0, role: 'region', ariaLabel: 'Table' },
          children: [],
        }),
    },
    {
      filter: ['img'],
      visit(node, ctx) {
        const src = String(node.properties.src ?? '');
        if (!src.startsWith('/')) return;
        const size = pngSize(src);
        if (size) {
          ctx.setProperty(node, 'width', size.width);
          ctx.setProperty(node, 'height', size.height);
          if (size.height > size.width * 1.5) ctx.setProperty(node, 'className', ['tall']);
        }
        ctx.setProperty(node, 'loading', 'lazy');
        ctx.setProperty(node, 'decoding', 'async');
        ctx.wrapNode(node, {
          type: 'element',
          tagName: 'a',
          properties: { className: ['full-size'], href: src },
          children: [],
        });
      },
    },
  ],
});

export const markdownPlugins = [demoteH1, satteriHeadingIdsPlugin(), headingLinks, media];
