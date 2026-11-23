/* ------------------------------------------------------------------
   data.js — the only file you need to edit to add, remove or reorder work.
   ------------------------------------------------------------------

   Every project is one object in the PROJECTS array below.

     id          slug used in the URL: project.html?id=<id>  (keep it unique)
     title       large display title
     subtitle    one line under the title, also shown in the gallery caption
     discipline  one of the DISCIPLINES keys further down — drives the filter row
     year        string, shown in the right-hand meta column
     role        string, shown in the right-hand meta column
     cover       image used in the horizontal gallery
     images[]    full-bleed images stacked down the project page
     description one short paragraph
     notes[]     { title, body } — small numbered annotations down the left column

   >>> EVERYTHING SHIPPED HERE IS PLACEHOLDER COPY AND PLACEHOLDER IMAGERY. <<<
   The images live in assets/placeholders/ and are locally generated SVGs that
   literally say PLACEHOLDER on them. Replace the files, or repoint the paths.
------------------------------------------------------------------ */

const SITE = {
  wordmark: 'dylan driscoll',
  // PLACEHOLDER — swap for your real details.
  email: 'hello@example.com',
  location: 'Placeholder City',
  socials: [
    { label: 'instagram', href: '#' },
    { label: 'linkedin', href: '#' },
    { label: 'are.na', href: '#' },
  ],
  about: {
    portrait: 'assets/placeholders/portrait.svg',
    headline: 'The person\nbehind the work.',
    intro: 'Hi, I’m Dylan.',
    // PLACEHOLDER bio.
    bio: 'I’m a multidisciplinary designer working across software, fashion, graphic design and brand marketing. Most of my time goes into product and web design — interfaces, design systems and the small motion details that make a screen feel considered. The rest goes into garments, printed matter and campaigns, which keep the digital work honest.',
    bio2: 'I care about restraint: fewer elements, better proportions, type that behaves. Currently taking on selected freelance and collaboration work.',
    meta: [
      { label: 'based in', value: 'Placeholder City' },
      { label: 'focus', value: 'Software & web design' },
      { label: 'since', value: '2019' },
      { label: 'status', value: 'Open to work' },
    ],
    services: [
      'Product & web design',
      'Design systems',
      'Brand & identity',
      'Fashion design',
      'Art direction',
      'Marketing strategy',
    ],
  },
};

const DISCIPLINES = {
  all: 'all',
  software: 'software & web',
  fashion: 'fashion',
  graphic: 'graphic',
  marketing: 'marketing',
};

const PROJECTS = [
  /* ---------------- software & web design (primary focus) ---------------- */
  {
    id: 'ledger-interface',
    title: 'Ledger',
    subtitle: 'Product interface system',
    discipline: 'software',
    year: '2025',
    role: 'Product design, front-end',
    cover: 'assets/placeholders/ledger-interface-cover.svg',
    images: [
      'assets/placeholders/ledger-interface-01.svg',
      'assets/placeholders/ledger-interface-02.svg',
      'assets/placeholders/ledger-interface-03.svg',
      'assets/placeholders/ledger-interface-04.svg',
    ],
    description:
      'PLACEHOLDER. A finance tool rebuilt around a single dense table. The work was mostly subtraction — one type scale, one accent, and a grid that holds at every breakpoint.',
    notes: [
      { title: 'Structure', body: 'One table, three densities. Every other screen is a drawer over it rather than a new page.' },
      { title: 'Type', body: 'A single grotesk at five sizes. Numerals tabular throughout so columns never shift.' },
      { title: 'Motion', body: 'Nothing animates longer than 180ms. Movement signals state, never decoration.' },
    ],
  },
  {
    id: 'northbound-system',
    title: 'Northbound',
    subtitle: 'Design system & component library',
    discipline: 'software',
    year: '2025',
    role: 'Systems design',
    cover: 'assets/placeholders/northbound-system-cover.svg',
    images: [
      'assets/placeholders/northbound-system-01.svg',
      'assets/placeholders/northbound-system-02.svg',
      'assets/placeholders/northbound-system-03.svg',
      'assets/placeholders/northbound-system-04.svg',
    ],
    description:
      'PLACEHOLDER. Tokens, components and documentation for a product team of twelve. Shipped as a package the engineers could install rather than a file they had to interpret.',
    notes: [
      { title: 'Tokens', body: 'Colour, spacing and type defined once and consumed by both the design files and the code.' },
      { title: 'Adoption', body: 'Migration done surface by surface, with the old styles kept working until the last screen moved.' },
      { title: 'Docs', body: 'Each component page leads with the wrong way to use it.' },
    ],
  },
  {
    id: 'atlas-dashboard',
    title: 'Atlas',
    subtitle: 'Analytics dashboard',
    discipline: 'software',
    year: '2024',
    role: 'UX, UI, data viz',
    cover: 'assets/placeholders/atlas-dashboard-cover.svg',
    images: [
      'assets/placeholders/atlas-dashboard-01.svg',
      'assets/placeholders/atlas-dashboard-02.svg',
      'assets/placeholders/atlas-dashboard-03.svg',
    ],
    description:
      'PLACEHOLDER. A reporting surface for operations teams. The hardest part was deciding what not to chart.',
    notes: [
      { title: 'Hierarchy', body: 'One headline number per card. Everything else is available but quiet.' },
      { title: 'Colour', body: 'Four series colours, tested at both themes and for colour vision deficiency.' },
    ],
  },
  {
    id: 'quiet-hours-app',
    title: 'Quiet Hours',
    subtitle: 'iOS concept',
    discipline: 'software',
    year: '2024',
    role: 'Concept, UI, prototype',
    cover: 'assets/placeholders/quiet-hours-app-cover.svg',
    images: [
      'assets/placeholders/quiet-hours-app-01.svg',
      'assets/placeholders/quiet-hours-app-02.svg',
      'assets/placeholders/quiet-hours-app-03.svg',
      'assets/placeholders/quiet-hours-app-04.svg',
    ],
    description:
      'PLACEHOLDER. A self-directed study in an app that asks for almost nothing. Three screens, no onboarding, no settings page.',
    notes: [
      { title: 'Premise', body: 'If a feature needs explaining in a tooltip, it was cut.' },
      { title: 'Prototype', body: 'Built as a working front-end rather than a clickable mock, so the timing is real.' },
    ],
  },
  {
    id: 'field-notes-cms',
    title: 'Field Notes',
    subtitle: 'Editorial platform',
    discipline: 'software',
    year: '2023',
    role: 'Design & build',
    cover: 'assets/placeholders/field-notes-cms-cover.svg',
    images: [
      'assets/placeholders/field-notes-cms-01.svg',
      'assets/placeholders/field-notes-cms-02.svg',
      'assets/placeholders/field-notes-cms-03.svg',
    ],
    description:
      'PLACEHOLDER. A publishing tool for a small independent magazine. Writers get a blank page; the structure happens behind them.',
    notes: [
      { title: 'Editor', body: 'Markdown underneath, typography on top — what you write is what the page looks like.' },
      { title: 'Performance', body: 'Static output. The whole site is a folder of files.' },
    ],
  },
  {
    id: 'signal-web',
    title: 'Signal',
    subtitle: 'Marketing site & motion',
    discipline: 'software',
    year: '2023',
    role: 'Web design, motion',
    cover: 'assets/placeholders/signal-web-cover.svg',
    images: [
      'assets/placeholders/signal-web-01.svg',
      'assets/placeholders/signal-web-02.svg',
      'assets/placeholders/signal-web-03.svg',
    ],
    description:
      'PLACEHOLDER. A one-page site for a developer tool, built around a single scroll-driven sequence.',
    notes: [
      { title: 'Scroll', body: 'One continuous sequence rather than stacked sections, so the page reads as one object.' },
      { title: 'Fallback', body: 'Reduced-motion users get the same content as a plain stack.' },
    ],
  },

  /* ---------------- fashion design ---------------- */
  {
    id: 'raw-seam-aw',
    title: 'Raw Seam',
    subtitle: 'AW capsule collection',
    discipline: 'fashion',
    year: '2025',
    role: 'Design, pattern, styling',
    cover: 'assets/placeholders/raw-seam-aw-cover.svg',
    images: [
      'assets/placeholders/raw-seam-aw-01.svg',
      'assets/placeholders/raw-seam-aw-02.svg',
      'assets/placeholders/raw-seam-aw-03.svg',
      'assets/placeholders/raw-seam-aw-04.svg',
    ],
    description:
      'PLACEHOLDER. Eight pieces built around exposed construction — the seam allowance left outside, finished rather than hidden.',
    notes: [
      { title: 'Fabric', body: 'Heavy cotton canvas and a washed wool, both chosen for how they hold a crease.' },
      { title: 'Fit', body: 'One block, scaled up and down rather than redrawn per garment.' },
      { title: 'Finishing', body: 'Flat-felled outside, bound in a contrast tape.' },
    ],
  },
  {
    id: 'uniform-study',
    title: 'Uniform Study',
    subtitle: 'Workwear research',
    discipline: 'fashion',
    year: '2024',
    role: 'Research, design',
    cover: 'assets/placeholders/uniform-study-cover.svg',
    images: [
      'assets/placeholders/uniform-study-01.svg',
      'assets/placeholders/uniform-study-02.svg',
      'assets/placeholders/uniform-study-03.svg',
    ],
    description:
      'PLACEHOLDER. A research project on repetition — what changes when you design the same jacket eleven times.',
    notes: [
      { title: 'Method', body: 'One silhouette, one fabric, eleven variations in pocket and closure only.' },
      { title: 'Output', body: 'A bound document and three sewn samples.' },
    ],
  },
  {
    id: 'second-skin-knit',
    title: 'Second Skin',
    subtitle: 'Knitwear series',
    discipline: 'fashion',
    year: '2023',
    role: 'Design, knit development',
    cover: 'assets/placeholders/second-skin-knit-cover.svg',
    images: [
      'assets/placeholders/second-skin-knit-01.svg',
      'assets/placeholders/second-skin-knit-02.svg',
      'assets/placeholders/second-skin-knit-03.svg',
    ],
    description:
      'PLACEHOLDER. Four knitted pieces developed on a domestic machine, where the gauge limits became the shape language.',
    notes: [
      { title: 'Gauge', body: 'Everything worked at a single tension; shaping comes from stitch count alone.' },
      { title: 'Colour', body: 'Undyed yarn throughout. The variation is in the fibre, not the dye.' },
    ],
  },

  /* ---------------- graphic design ---------------- */
  {
    id: 'specimen-01',
    title: 'Specimen 01',
    subtitle: 'Typeface specimen',
    discipline: 'graphic',
    year: '2025',
    role: 'Editorial design',
    cover: 'assets/placeholders/specimen-01-cover.svg',
    images: [
      'assets/placeholders/specimen-01-01.svg',
      'assets/placeholders/specimen-01-02.svg',
      'assets/placeholders/specimen-01-03.svg',
    ],
    description:
      'PLACEHOLDER. A printed specimen for a grotesk in four weights, set entirely in the typeface it documents.',
    notes: [
      { title: 'Grid', body: 'A twelve-column grid used at three densities across the book.' },
      { title: 'Print', body: 'Two-colour risograph on an uncoated stock.' },
    ],
  },
  {
    id: 'slow-press',
    title: 'Slow Press',
    subtitle: 'Publication identity',
    discipline: 'graphic',
    year: '2024',
    role: 'Identity, layout',
    cover: 'assets/placeholders/slow-press-cover.svg',
    images: [
      'assets/placeholders/slow-press-01.svg',
      'assets/placeholders/slow-press-02.svg',
      'assets/placeholders/slow-press-03.svg',
    ],
    description:
      'PLACEHOLDER. Identity and layout system for a quarterly print publication — a mark, a grid and a set of rules thin enough for a volunteer team to follow.',
    notes: [
      { title: 'Mark', body: 'Drawn from the folded signature of the publication itself.' },
      { title: 'System', body: 'Six page templates. Every issue is made from those six.' },
    ],
  },
  {
    id: 'monolith-identity',
    title: 'Monolith',
    subtitle: 'Brand identity',
    discipline: 'graphic',
    year: '2023',
    role: 'Identity, art direction',
    cover: 'assets/placeholders/monolith-identity-cover.svg',
    images: [
      'assets/placeholders/monolith-identity-01.svg',
      'assets/placeholders/monolith-identity-02.svg',
      'assets/placeholders/monolith-identity-03.svg',
      'assets/placeholders/monolith-identity-04.svg',
    ],
    description:
      'PLACEHOLDER. A full identity for an architecture studio: wordmark, stationery, signage and a site that is mostly photography.',
    notes: [
      { title: 'Wordmark', body: 'Custom-drawn, with the spacing tuned for small signage first and screen second.' },
      { title: 'Application', body: 'Black, white and one grey. No secondary palette.' },
    ],
  },

  /* ---------------- marketing case studies ---------------- */
  {
    id: 'harbor-launch',
    title: 'Harbor',
    subtitle: 'Go-to-market case study',
    discipline: 'marketing',
    year: '2025',
    role: 'Strategy, art direction',
    cover: 'assets/placeholders/harbor-launch-cover.svg',
    images: [
      'assets/placeholders/harbor-launch-01.svg',
      'assets/placeholders/harbor-launch-02.svg',
      'assets/placeholders/harbor-launch-03.svg',
    ],
    description:
      'PLACEHOLDER. Positioning, messaging and launch creative for a B2B product entering a crowded category. Replace this with your real numbers and outcome.',
    notes: [
      { title: 'Positioning', body: 'One sentence the whole company could repeat without reading it off a slide.' },
      { title: 'Channels', body: 'Three channels run properly instead of seven run thinly.' },
      { title: 'Result', body: 'PLACEHOLDER METRIC — put the real figure here.' },
    ],
  },
  {
    id: 'grove-rebrand',
    title: 'Grove',
    subtitle: 'Rebrand & campaign',
    discipline: 'marketing',
    year: '2024',
    role: 'Brand strategy, campaign',
    cover: 'assets/placeholders/grove-rebrand-cover.svg',
    images: [
      'assets/placeholders/grove-rebrand-01.svg',
      'assets/placeholders/grove-rebrand-02.svg',
      'assets/placeholders/grove-rebrand-03.svg',
    ],
    description:
      'PLACEHOLDER. A consumer rebrand taken from audit through to the first campaign flight.',
    notes: [
      { title: 'Audit', body: 'Interviews with twenty customers before a single visual was made.' },
      { title: 'Campaign', body: 'One idea stretched across print, out-of-home and social without restating itself.' },
    ],
  },
];
