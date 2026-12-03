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
    cv: { href: 'assets/docs/dylan-driscoll-cv.pdf', label: 'Curriculum vitae (PDF)' },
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
  cv: 'cv',
  software: 'software & web',
  fashion: 'fashion',
  graphic: 'graphic',
  photography: 'photography',
  study: 'studies',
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
  {
    id: 'reach',
    title: 'Interface Reach',
    subtitle: 'Outbound CRM & AI prospecting',
    discipline: 'software',
    year: '2026',
    role: 'Product design, build',
    credits: 'Interface, Cardiff',
    cover: 'assets/reach/native.jpg',
    preview: 'assets/live/reach/index.html',
    previewFit: 'native',
    previewNote: 'The running app, captured \u2014 scroll inside the frame',
    images: [
      'assets/reach/native.jpg',
      'assets/reach/outreach.jpg',
      'assets/reach/pipeline.jpg',
    ],
    description:
      'An AI-first outbound platform I built for my own studio and then kept using. You describe who you want to sell to in plain English; it finds matching companies, audits each one\u2019s web presence, scores the opportunity and drafts an email that references what is actually wrong with that company\u2019s site \u2014 not a template with a merge tag. Next.js and Supabase, running locally against the real pipeline.',
    notes: [
      { title: 'Premise', body: 'Existing tools optimise for volume: a thousand sprayed emails at a three percent reply rate. This one bets on precision \u2014 fewer companies, each one understood before it is contacted.' },
      { title: 'Pipeline', body: 'One prompt moves through find, audit, score, draft, review and send. Nothing is sent without a human pass over it.' },
      { title: 'Data', body: 'Five tables behind it. Scores, drafts and outcomes are append-only, so re-scoring under a new rubric adds a row instead of overwriting history \u2014 old scores stay comparable to the rubric that produced them.' },
      { title: 'Interface', body: 'A dark console that stays quiet until it has something to say. Every figure on the dashboard recomputes against the product filter in the header rather than showing one company-wide roll-up.' },
      { title: 'Honesty', body: 'The dashboard only shows numbers it can source. The AI flags and a human confirms \u2014 nothing is inferred into a metric.' },
    ],
  },
  {
    id: 'interface-os',
    title: 'Interface OS',
    subtitle: 'AI operating system',
    discipline: 'software',
    year: '2026',
    role: 'Architecture, product design, build',
    credits: 'Interface, Cardiff',
    cover: 'assets/interface-os/app.jpg',
    images: [
      'assets/interface-os/app.jpg',
    ],
    description:
      'A native macOS operating layer for running the studio. Five agents \u2014 Analyst, Creative, Developer, Operator, Research \u2014 sit behind one ask-anything bar; underneath is the pipeline that turns a contact list and a piece of copy into queued outreach. It grew out of JARVIS, the CLI that still runs beneath it: persistent SQLite memory, eighty-seven tools, and an MCP client so any Model Context Protocol server becomes something it can call.',
    notes: [
      { title: 'Agents', body: 'You ask in the bar and the right agent picks it up, or you open one and talk to it directly. Each has a stated remit rather than a personality \u2014 Research finds and qualifies leads and reports back; it never queues or sends anything itself.' },
      { title: 'Approval', body: 'Anything that reaches the outside world waits. `outreach_send_live` sends real cold emails to real companies, so it sits in a Needs your approval card with ALLOW and DENY, and pushes to Telegram when nobody is at the machine.' },
      { title: 'Brains', body: 'A provider chain, not one model: a free hosted model first, a local Ollama model next, a plain rules engine last. Every downgrade is announced in the output instead of degrading quietly, and only the top tier may use tools.' },
      { title: 'Boundaries', body: 'File access is limited to folders you name, and three limits cannot be configured: paths are resolved and contained, credential files are refused by name whatever the roots, and there is no delete tool.' },
      { title: 'Surface', body: 'Real macOS glass over the desktop, panels you drag to rearrange and resize, and a double-click on empty space for a note. The window is the workspace rather than a chrome around a web view.' },
    ],
  },

  /* ---------------- fashion design ---------------- */

  {
    id: 'mere-art-direction',
    title: 'Born Upstream',
    subtitle: 'Season One campaign art direction',
    discipline: 'fashion',
    year: '2026',
    role: 'Art direction, photography, layout',
    credits: 'm\u00e8re',
    cover: 'assets/mere-ad/02.jpg',
    images: [
      'assets/mere-ad/01.jpg',
      'assets/mere-ad/02.jpg',
      'assets/mere-ad/03.jpg',
      'assets/mere-ad/04.jpg',
      'assets/mere-ad/05.jpg',
      'assets/mere-ad/06.jpg',
      'assets/mere-ad/07.jpg',
      'assets/mere-ad/08.jpg',
    ],
    link: { href: 'assets/mere-ad/deck.pdf', label: 'Full series (PDF)' },
    description:
      'The art direction for m\u00e8re\u2019s first season. Every garment is named after a river and photographed twice \u2014 once in the water it was named for, once on a bare cyclorama \u2014 with the same unwashed pair running through both. Nothing was styled between them.',
    notes: [
      { title: 'Rule', body: 'Two frames per garment, location and studio, no restyling in between. The repetition is the format: the same jean, the same day, two completely different kinds of light.' },
      { title: 'Patch', body: 'The leather patch prints a photograph of the riverbank itself rather than an illustration of one. Every pair carries its location on the waistband, under the belt loop, where only the wearer ever sees it.' },
      { title: 'Grid', body: 'An experimental grid running across the series \u2014 images set hard to a baseline with the captions small and low, so the garment carries the page instead of the typography.' },
    ],
  },

  /* ---------------- graphic design ---------------- */
  {
    id: 'ftn-sounds',
    title: 'Sonic Architecture',
    subtitle: 'Record sleeve \u2014 FTN Sounds',
    discipline: 'graphic',
    year: '2026',
    role: 'Design, art direction',
    credits: 'FTN Sounds',
    cover: 'assets/ftn/sleeve.jpg',
    images: [
      'assets/ftn/sleeve.jpg',
    ],
    description:
      'A sleeve for Electronic Excursions on FTN Sounds. A photographed fabric surface, ridged and shot close enough to lose its scale, with hard black rectangles cut into it \u2014 the architecture of the title, placed rather than drawn.',
    notes: [
      { title: 'Image', body: 'Teal shot off real material instead of rendered. Keeping the moir\u00e9 and the dust in rather than retouching them out is what stops it reading as a gradient.' },
      { title: 'Type', body: 'A wide, light sans across the top in two weights, letterspaced and set against the sleeve rather than over the image \u2014 the record label sits alone in the bottom corner.' },
      { title: 'Format', body: 'Built square for a 12-inch sleeve, with the image inset so the grey board frames it on all four sides.' },
    ],
  },

  /* ---------------- cv ---------------- */
  {
    id: 'cv',
    title: 'Curriculum vitae',
    subtitle: 'Dylan Driscoll',
    discipline: 'cv',
    year: '2026',
    cover: 'assets/docs/cv-01.jpg',
    images: [
      'assets/docs/cv-01.jpg',
    ],
    link: { href: 'assets/docs/dylan-driscoll-cv.pdf', label: 'Download (PDF)' },
  },

  /* ---------------- photography ---------------- */
  {
    id: 'security',
    title: 'Security',
    subtitle: 'Photograph',
    discipline: 'photography',
    year: '2026',
    role: 'Photography',
    cover: 'assets/photography/security.jpg',
    images: [
      'assets/photography/security.jpg',
    ],
  },

  /* ---------------- studies ---------------- */
  {
    id: 'orb',
    title: 'Orb',
    subtitle: 'Particle study \u2014 listening, thinking, answering',
    discipline: 'study',
    year: '2026',
    role: 'Design, build',
    credits: 'Interface',
    cover: 'assets/orb/cover.jpg',
    images: [],
    preview: 'assets/live/orb/index.html',
    previewNote: 'The study page, running here \u2014 live canvas against the three references',
    description:
      'Three states for one voice interface, drawn as a single particle field: settled and breathing while it listens, churning while it thinks, resolving outward as it answers. The same simulation runs on the Interface site behind the whole page.',
  },

  /* ---------------- marketing ---------------- */
  {
    id: 'ty-nant',
    title: 'T\u0177 Nant',
    subtitle: 'Marketing application',
    discipline: 'marketing',
    year: '2026',
    role: 'Strategy, art direction',
    credits: 'Personal application',
    cover: 'assets/ty-nant/01.jpg',
    images: [
      'assets/ty-nant/01.jpg',
      'assets/ty-nant/02.jpg',
      'assets/ty-nant/03.jpg',
      'assets/ty-nant/04.jpg',
      'assets/ty-nant/05.jpg',
    ],
    link: { href: 'assets/ty-nant/deck.pdf', label: 'Full document (PDF)' },
    description:
      'Applying for a full-time marketing role at T\u0177 Nant by doing the work first \u2014 a plan for greater visibility and commercial growth, written for a Welsh brand I have admired for years. It starts with the original Ross Lovegrove bottle and extends across the range.',
    notes: [
      { title: 'Premise', body: 'I see the Lovegrove bottle less often in the shops I visit. The opening move is a retail pilot with independent shops and regional wholesalers in South Wales, expanded only where repeat orders support it.' },
      { title: 'Range', body: 'A route to buyers for each part of the range rather than one campaign over all of it \u2014 Ross Lovegrove PET to independents, Cobalt and Crimson to boutique hotels and wedding venues, Heritage to Welsh visitor venues, TAU to design-led hotels and spas, TAUTONIC to distilleries and bars.' },
      { title: 'Demand', body: 'Studio photography, ecommerce imagery and Blender campaign assets, organic posts every three days and a monthly subscriber email, against a proposed \u00a360 daily test budget split across search, prospecting, retargeting and creative tests.' },
      { title: 'Ninety days', body: 'Review accounts and agree the pilot; launch outreach and creative tests, tracking samples and first orders in the CRM; then review reorders, qualified enquiries and acquisition costs and agree the next stage.' },
      { title: 'Caveat', body: 'The revenue ranges are illustrative \u2014 enquiries \u00d7 conversion \u00d7 first-order value, excluding repeat orders and costs. The audiences are proposed, to test with the sales team against existing distribution and margins. The document says so on the page.' },
    ],
  },
];
