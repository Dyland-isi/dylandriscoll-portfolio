/* ------------------------------------------------------------------
   data.js — the only file you need to edit to add, remove or reorder work.
   ------------------------------------------------------------------

   Every project is one object in the PROJECTS array below.

     id          slug used in the URL: project.html?id=<id>  (keep it unique)
     title       large display title
     subtitle    one line under the title, also shown in the gallery caption
     discipline  a key from DISCIPLINES — drives the filter row
     year        string, shown in the right-hand meta column
     role        string, shown in the right-hand meta column
     cover       image used in the horizontal gallery
     images[]    full-bleed images stacked down the project page
     description one short paragraph
     notes[]     { title, body } — small numbered annotations down the column
     link        optional { href, label } — a live site or a file to open
     preview     optional path to an HTML page to embed as a live preview
     previewNote optional caption under that preview
     credits     optional string for the right-hand meta column

   Only disciplines that actually have work in them appear in the filter row,
   so you can add a new one just by using it on a project.
------------------------------------------------------------------ */

const SITE = {
  wordmark: 'dylan driscoll',
  email: 'info@interfacecardiff.com',
  location: 'Cardiff, Wales',
  socials: [
    { label: 'interface', href: 'https://www.interfacecardiff.com' },
    { label: 'mère', href: 'https://xn--mre-6la.design' },
    { label: 'instagram', href: 'https://www.instagram.com/interface_dev/' },
    { label: 'linkedin', href: 'https://www.linkedin.com/in/dylan-driscoll' },
  ],
  about: {
    portrait: 'assets/about/field.jpg',
    headline: 'The person\nbehind the work.',
    intro: 'Hi, I’m Dylan.',
    bio: 'I’m a multidisciplinary designer working across software, fashion, graphic design and brand marketing. Most of my time goes into product and web design — interfaces, design systems and the small motion details that make a screen feel considered. The rest goes into garments, printed matter and campaigns, which keep the digital work honest.',
    bio2: 'I run Interface in Cardiff, building the digital systems behind other people’s businesses, and mère, my own garment label. Currently taking on selected freelance and collaboration work.',
    meta: [
      { label: 'based in', value: 'Cardiff, Wales' },
      { label: 'focus', value: 'Software & web design' },
      { label: 'studio', value: 'Interface' },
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

// label for each discipline key; only the ones in use are shown
const DISCIPLINES = {
  all: 'all',
  software: 'software & web',
  fashion: 'fashion',
  graphic: 'graphic',
  marketing: 'marketing',
};

const PROJECTS = [
  /* ---------------- software & web design ---------------- */
  {
    id: 'interface',
    title: 'Interface',
    subtitle: 'Studio site & identity',
    discipline: 'software',
    year: '2026',
    role: 'Design, build, art direction',
    credits: 'Interface, Cardiff',
    cover: 'assets/web/interface-site.jpg',
    images: [],
    link: { href: 'https://www.interfacecardiff.com', label: 'interfacecardiff.com' },
    preview: 'assets/live/interface/index.html',
    previewNote: 'Live preview — the real site, running here',
    description:
      'My own studio. Interface finds the bottleneck in a business and builds the system around it — websites, automation, AI agents and the infrastructure underneath. The site had to argue for that without sounding like every other agency.',
    notes: [
      { title: 'Premise', body: 'The site opens on the problem, not the services: your business already has a system, it just lives across inboxes, spreadsheets and people’s heads.' },
      { title: 'Motion', body: 'A scroll-driven particle field carries the whole page, resolving as each section comes into view.' },
      { title: 'Build', body: 'Static, hosted on GitHub Pages — nothing to maintain and nothing to go down.' },
    ],
  },
  {
    id: 'topwell',
    title: 'Topwell',
    subtitle: 'Manufacturing site',
    discipline: 'software',
    year: '2026',
    role: 'Web design, build',
    credits: 'Topwell, Guangdong',
    cover: 'assets/web/topwell-site.jpg',
    images: [],
    link: { href: 'https://www.topwelldenim.com', label: 'topwelldenim.com' },
    preview: 'assets/live/topwell/index.html',
    previewNote: 'Live preview — the real page, running here',
    description:
      'A clothing manufacturer taking brands from first sample through to bulk production. The job was to make an opaque, intimidating process legible to founders placing their first order.',
    notes: [
      { title: 'Structure', body: 'The whole site is built around one question — are you sampling, or are you scaling? Two routes, from the first screen.' },
      { title: 'Trust', body: 'Real sample photography and stated MOQs instead of stock imagery and vague claims.' },
      { title: 'Reach', body: 'Regional routing so pricing, currency and shipping are right for the visitor before they ask.' },
    ],
  },
  {
    id: 'mere-store',
    title: 'mère',
    subtitle: 'Brand & storefront',
    discipline: 'software',
    year: '2026',
    role: 'Brand, web design, build',
    credits: 'mère',
    cover: 'assets/web/mere-site.jpg',
    images: ['assets/web/mere-site.jpg', 'assets/mere/patch.webp'],
    link: { href: 'https://xn--mre-6la.design', label: 'mère.design' },
    description:
      'The storefront for my own garment label. Minimal, slow, and deliberately unlike a normal product grid — the entry is a single mark on a turning globe before the collection is shown at all.',
    notes: [
      { title: 'Entry', body: 'One wordmark, one button. The catalogue only exists once you choose to go in.' },
      { title: 'Restraint', body: 'No carousels, no badges, no urgency. The garment photography carries the whole thing.' },
      { title: 'Domain', body: 'An accented domain — mère.design — which resolves through punycode. Worth it for the mark.' },
    ],
  },

  /* ---------------- fashion design ---------------- */
  {
    id: 'mere-denim',
    title: 'mère Denim',
    subtitle: 'Wide-leg denim',
    discipline: 'fashion',
    year: '2026',
    role: 'Design, development, production',
    credits: 'mère',
    cover: 'assets/mere/jeans-back.jpg',
    images: [
      'assets/mere/jeans-front.webp',
      'assets/mere/jeans-back.jpg',
      'assets/mere/patch.webp',
    ],
    link: { href: 'https://xn--mre-6la.design', label: 'Shop mère' },
    description:
      'A wide-leg jean in raw indigo with contrast topstitch. The detailing is where the label lives — a koi embroidery on the back right pocket and a printed leather patch at the waistband.',
    notes: [
      { title: 'Fabric', body: 'Raw indigo denim, unwashed, so it takes its fades from whoever wears it rather than from a laundry.' },
      { title: 'Cut', body: 'A high waist and a full, straight leg that holds its shape through the knee instead of tapering.' },
      { title: 'Detail', body: 'Koi embroidered in faded rose on the back pocket; the patch is a printed texture rather than a stamped logo.' },
      { title: 'Stitch', body: 'Gold-yellow topstitch throughout, left deliberately heavy against the dark indigo.' },
    ],
  },

  /* ---------------- marketing ---------------- */
  {
    id: 'ty-nant',
    title: 'Tŷ Nant',
    subtitle: 'Trade campaign concept',
    discipline: 'marketing',
    year: '2026',
    role: 'Strategy, art direction',
    credits: 'Independent concept',
    cover: 'assets/ty-nant/01.jpg',
    images: [
      'assets/ty-nant/01.jpg',
      'assets/ty-nant/02.jpg',
      'assets/ty-nant/03.jpg',
      'assets/ty-nant/04.jpg',
      'assets/ty-nant/05.jpg',
      'assets/ty-nant/06.jpg',
      'assets/ty-nant/07.jpg',
      'assets/ty-nant/08.jpg',
      'assets/ty-nant/09.jpg',
      'assets/ty-nant/10.jpg',
    ],
    link: { href: 'assets/ty-nant/deck.pdf', label: 'Full deck (PDF)' },
    description:
      'A self-directed concept, not commissioned work. A trade campaign taking Tŷ Nant — Welsh mineral water in the Ross Lovegrove bottle — to independent hotels and restaurants, from the poster through to the CRM pipeline behind it.',
    notes: [
      { title: 'Premise', body: 'A place at the table. The bottle is already a design object; the campaign turns that into a trial order.' },
      { title: 'Funnel', body: 'One sample request form serving paid search, organic and cold email, so channels can be compared honestly.' },
      { title: 'Pilot', body: 'A 90-day search test with a decision at the end: expand only where demand and contribution support it.' },
      { title: 'Caveat', body: 'The projections in the deck are modelled, not measured. It is a concept piece and says so on every page.' },
    ],
  },
];
