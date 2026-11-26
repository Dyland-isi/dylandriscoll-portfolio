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
     previewTop  optional scroll offset, in px, to hold that preview at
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
    // the orb sits in a sticky stage with a -128px margin, so it only centres
    // once that stage pins; hold the cover there rather than at the very top
    previewTop: 128,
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
    subtitle: '90-day commercial growth proposal',
    discipline: 'marketing',
    year: '2026',
    role: 'Strategy, art direction',
    credits: 'Interface Cardiff',
    cover: 'assets/ty-nant/01.jpg',
    images: [
      'assets/ty-nant/01.jpg',
      'assets/ty-nant/02.jpg',
      'assets/ty-nant/03.jpg',
      'assets/ty-nant/04.jpg',
      'assets/ty-nant/05.jpg',
    ],
    link: { href: 'assets/ty-nant/deck.pdf', label: 'Full deck (PDF)' },
    description:
      'A 90-day partnership proposed by Interface Cardiff to Tŷ Nant — Welsh mineral water in the Ross Lovegrove bottle. The brief: build a wholesale pipeline and strengthen how the brand shows up online, from the trade routes on the website through to the paid media, daily outreach and CRM behind them. £3,000 a month in fees against £1,800 a month in suggested media.',
    notes: [
      { title: 'Commerce', body: 'Two trade routes through the site: a wholesale checkout with case pricing, volume breaks and repeat orders, and a trade-pricing request for bespoke orders, distribution and stockist applications.' },
      { title: 'Demand', body: '£60 a day of media across Google Search, Meta prospecting and retargeting, running alongside daily outreach to hotels, restaurants, sports facilities, wholesale buyers and vending operators — all tracked in one CRM.' },
      { title: 'Art direction', body: 'A modest lift in creative investment: studio visuals, Blender-made ads, ecommerce product photography and editorial campaign work, used across the website, paid, organic and email.' },
      { title: 'Numbers', body: 'Three illustrative first-order scenarios — £1,000, £4,500 and £12,000 a month at 10–20% conversion. Modelled, not measured, and they exclude repeat revenue and costs. The deck says so on the page.' },
    ],
  },
];
