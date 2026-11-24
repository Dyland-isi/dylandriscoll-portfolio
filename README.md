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

## Live previews

Interface and Topwell embed as real, scrollable pages on their project pages,
served from this site's own origin (`assets/live/`). That matters: both sites
send `Cross-Origin-Resource-Policy: same-origin` in production, so neither can
be iframed from its public URL and neither will hotlink its own CSS or imagery
into another origin.

- `assets/live/interface/` is a straight copy of the Interface source, minus
  `.git`, the deploy files and one unused video. It runs its real JS.
- `assets/live/topwell/` is the server-rendered home page plus the assets it
  needs, taken from `topwell-main/public/`. The locale modal and chat widget
  are hidden and nav links point at the live site.
  Its videos are re-encoded for the embed (CRF 30, audio dropped from the three
  muted loops, kept on the testimonial which has controls), and the two hero
  loops are cut to 24s since they play as silent backgrounds. 43MB becomes
  12MB with no visible difference at the size the preview renders. The
  originals are untouched in the Topwell repo.
The Topwell copy is built from the Chinese edition of the site
(`topwelldenim.com/us/?lang=zh`), which is server-rendered, not translated in
the browser.

The frame renders at 1440px and is scaled into the column, so you see the
desktop layout rather than the mobile one. Below 768px it renders at the
device's own width instead.

The gallery does the same thing. A project with a `preview` gets a live frame
while its item is anywhere in view, and loses it once the item is culled — so
a video keeps playing until it actually leaves the screen rather than stopping
whenever something else takes the centre. Mounting happens only on that
crossing, never per frame: re-fitting a frame every frame means laying out a
whole embedded site every frame, which will lock up the tab.

The frame is `pointer-events: none`, so dragging the row and clicking through
to the project still work over the top of it. Items with no `preview` keep
their cover image, and neither the mobile stack nor the reduced-motion row
mounts a frame at all.

A gallery cover is held at one scroll position so it cannot drift off its
hero. `previewTop` sets where: Interface uses 128 because its orb lives in a
sticky stage with a `-128px` margin and only centres once that stage pins.

**If either site changes, these copies do not.** Re-copy Interface, and re-run
the Topwell build, when you want the preview to catch up.

## Still to replace

- years are all 2026; correct any that are wrong
- the mère capture in `assets/web/` is an 800×500 browser screenshot, so it is
  soft on a high-DPI screen

## Motion

The gallery is a 3D carousel. Items orbit the viewer on a horizontal circle
but stay square to the camera — they never turn edge-on. The depth comes from
them riding near at the centre of the arc and receding at the sides, where the
circle also draws them together so they overlap. The row loops: no start, no
end.

The projection is computed in JS and applied as a plain 2D `translate` +
`scale`, rather than handed to the browser as `preserve-3d` with real Z.
Since the items never rotate, the only thing the 3D pipeline added was
foreshortening, which is one divide — and an element at a non-zero Z inside
`preserve-3d` paints in its projected position but is **not hit-tested**
there, which made every off-centre item unclickable. `PERSPECTIVE` and
`ORIGIN_Y` set the viewing distance and vanishing point.

The row is driven by the wheel, arrow keys and touch. There is deliberately
no mouse drag: it competed with the easing, and it was what put a grab
cursor on the gallery.

This matches the reference, where every image shares the screen's single
vanishing point. Nothing rotates; the 3D read is depth and overlap.

Vertical wheel/trackpad input drives the orbit, with arrow keys (plus
Home/End) and touch drag. Position is eased toward a target in a rAF loop.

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
