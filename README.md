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

## Still to replace

- `SITE.email` is `hello@interfacecardiff.com` — change it if that is not the
  address you want public
- the Instagram link in `SITE.socials` is still `#`
- the three site previews in `assets/web/` are 800×500 browser captures, so
  they are soft on a high-DPI screen; swap for retina exports when you have them
- years are all 2026; correct any that are wrong

## Motion

The gallery is a 3D carousel. Items orbit the viewer on a horizontal circle
but stay square to the camera — they never turn edge-on. The depth comes from
them riding near at the centre of the arc and receding at the sides, where the
circle also draws them together so they overlap. The row loops: no start, no
end.

This matches the reference, where every image shares the screen's single
vanishing point. Nothing rotates; the 3D read is depth and overlap.

Vertical wheel/trackpad input drives the orbit, with drag, arrow keys (plus
Home/End) and touch. Position is eased toward a target in a rAF loop.

The knobs are the constants at the top of `js/main.js`. `RADIUS_K` is the one
to reach for: it is the orbit radius as a multiple of viewport height, and
*lowering* it tightens the circle, so items recede and bunch together faster.
`GAP` is negative, which is what makes neighbours overlap. The rest are `GAP`,
`DIM`, `SHRINK`, `ARC_Y` (the vertical arc), `EASE`, and `FADE_ANGLE` /
`EDGE_ANGLE`, which set where an item starts dimming and where it has faded
out. Those two are in radians of turn rather than pixels, so changing
`RADIUS_K` can't leave an item snapping out while it is still face-on.

Under `prefers-reduced-motion: reduce` the row becomes a plain natively
scrollable strip with no easing, scaling or dimming. Below 768px it becomes a
vertical stack.
