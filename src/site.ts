/** Public identity and links. Everything here was already public on the Hugo site. */
export const site = {
  name: 'Dawnbreak',
  author: 'JC Alan',
  description:
    'An independent journal of infrastructure, automation, and speculative ideas, written by JC Alan.',
  email: 'info@dawnbreak.tech',
  since: 2024,
  locale: 'en',
  nav: [
    { label: 'Writing', href: '/posts/' },
    { label: 'Projects', href: '/projects/' },
    { label: 'About', href: '/about/' },
    { label: 'Contact', href: '/contact/' },
  ],
  social: [
    { label: 'GitHub', href: 'https://github.com/jason-dawnbreaktech/' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/jasoncocrehamjr/' },
    { label: 'X', href: 'https://x.com/JC_Alan___' },
    { label: 'YouTube', href: 'https://www.youtube.com/@JC-Alan' },
  ],
  /**
   * Put an approved PDF in static/ and set this to its path, e.g. '/resume.pdf'.
   * A link then appears on the homepage and About page. Nothing shows while null.
   */
  resume: null as string | null,
};

export const github = site.social[0].href;
