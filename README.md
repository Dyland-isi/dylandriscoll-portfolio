# dylan driscoll — portfolio

Dark, minimal, gallery-style portfolio. Plain HTML/CSS/JS — no build step,
no framework, no CDN dependencies. Deploys anywhere that serves static files.

## Run it

```
python3 -m http.server 8000
```

Then open http://localhost:8000. (It must be served over HTTP, not opened as a
`file://` URL.)

## Layout

```
index.html              horizontal gallery (home)
project.html            project detail template, driven by ?id=
about.html
contact.html
css/style.css
js/data.js              >>> the only file you edit to change content <<<
js/main.js              rendering + the gallery motion engine
assets/placeholders/    locally generated placeholder SVGs
reference/              the Framer template reference this was built from
```

## Adding work

Everything lives in `js/data.js`. Add an object to `PROJECTS`:

```js
{
  id: 'my-project',            // unique; becomes project.html?id=my-project
  title: 'My Project',
  subtitle: 'One line',
  discipline: 'software',      // software | fashion | graphic | marketing
  year: '2026',
  role: 'Design, build',
  cover: 'assets/my-project/cover.jpg',
  images: ['assets/my-project/01.jpg'],
  description: 'A short paragraph.',
  notes: [{ title: 'Structure', body: 'A small annotation.' }],
}
```

Order in the array is the order in the gallery. The discipline filter row and
the `NN/NN` counter follow from the data; nothing else needs touching.

## Still placeholder

- every image in `assets/placeholders/` (they say PLACEHOLDER on them)
- all 14 project entries in `js/data.js` — titles, copy, roles, years, notes
- `SITE.email`, `SITE.location`, `SITE.socials` and the whole `SITE.about` block
- the "credits" meta row on project pages

## Motion

The gallery is a 3D carousel. Items sit on the surface of a cylinder turning
about a vertical axis behind the screen, so the centred item faces you flat and
forward while its neighbours angle away and recede. The row loops: it has no
start and no end.

Vertical wheel/trackpad input drives the rotation, with drag, arrow keys
(plus Home/End) and touch. Position is eased toward a target in a rAF loop.

The knobs are the constants at the top of `js/main.js`. `RADIUS_K` is the one
to reach for: it is the cylinder radius as a multiple of viewport height, and
*lowering* it tightens the curve and rotates items harder. The rest are `GAP`,
`DIM`, `SHRINK`, `ARC_Y` (the vertical arc), `EASE`, and `FADE_ANGLE` /
`EDGE_ANGLE`, which set where an item starts dimming and where it has faded
out. Those two are in radians of turn rather than pixels, so changing
`RADIUS_K` can't leave an item snapping out while it is still face-on.

Under `prefers-reduced-motion: reduce` the row becomes a plain natively
scrollable strip with no easing, scaling or dimming. Below 768px it becomes a
vertical stack.
