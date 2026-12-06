/* Bump ASSET_VERSION whenever an image is replaced in place (same filename,
   new picture). Without it, browsers keep showing the old file from cache.
   The same value is on the css/js tags in each HTML page — keep them in step. */
const ASSET_VERSION = '74';

function asset(url) {
  if (!url || /^(https?:|data:|\/\/)/.test(url)) return url;
  return url + (url.includes('?') ? '&' : '?') + 'v=' + ASSET_VERSION;
}

/* ==================================================================
   main.js — rendering + the horizontal gallery motion engine.
   No framework, no build step. Loaded after js/data.js.
   ================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mobileQuery = window.matchMedia('(max-width: 768px)');

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  /* ------------------------------------------------------------------
     Gallery motion tuning. These are the knobs worth touching.
  ------------------------------------------------------------------ */
  // Items orbit the viewer on a horizontal circle but stay FACING the camera
  // (billboarded) — they never turn edge-on. The depth read comes from them
  // coming near at the centre of the arc and receding at the sides, where the
  // circle also pulls them together so they overlap.
  var GAP = -16;       // px of arc length between items; negative = overlap
  // Radius keys off viewport HEIGHT, because item widths derive from their
  // vh-based heights. Keying it to width would flatten the arc on wide screens
  // and exaggerate it on narrow ones.
  var RADIUS_K = 0.75; // orbit radius as a multiple of viewport height
  var RADIUS_MAX = 1000; // keep the far side of the orbit in front of the camera
  // Fade and cull are measured in radians of travel, not pixels, so changing
  // RADIUS_K cannot leave items snapping out while still near the centre.
  // Widened so a fourth item is still bright at the edge of the screen
  // rather than most of the way to invisible: the row is meant to read
  // as a row, not a single item with two hints either side.
  var FADE_ANGLE = 1.35; // rad at which an item has dimmed by DIM
  var EDGE_ANGLE = 2.0;  // rad at which it has faded out completely
  var CULL_ANGLE = 1.4;  // rad past which an item is not drawn at all — just
                         // short of 90°, where the arc starts swinging an
                         // item's projection back toward the middle
  // No dimming with distance: every item on screen is at full strength,
  // and depth is carried by scale and perspective alone. The ramp to
  // invisible past FADE_ANGLE stays, but that only begins beyond the
  // edge of the screen, so nothing visible is ever transparent.
  var DIM = 0;
  var SHRINK = 0.22;   // extra scale falloff on top of the perspective
  var ARC_Y = 260;     // radius of the gentle vertical arc, in px
  var PERSPECTIVE = 1500; // viewing distance used for the foreshortening
  var ORIGIN_Y = 0.47; // vanishing point, as a fraction of viewport height
  var EASE = 0.085;    // lerp factor per frame
  // per-item vertical stagger, as a fraction of viewport height (cycles)
  // biased slightly upward: the caption hangs below the centred item and has
  // to stay clear of the counter at the bottom of the screen
  var STAGGER = [-0.05, 0.00, -0.08, 0.01, -0.04, 0.02];

  // signed distance into (-L/2, L/2] so the row wraps seamlessly
  function wrapRel(v, L) {
    if (!L) return v;
    v = ((v % L) + L) % L;
    return v > L / 2 ? v - L : v;
  }

  function byId(id) {
    for (var i = 0; i < PROJECTS.length; i++) {
      if (PROJECTS[i].id === id) return PROJECTS[i];
    }
    return null;
  }

  /* ================================================================
     GALLERY (index.html)
  ================================================================ */
  function initGallery() {
    var viewport = document.getElementById('viewport');
    var track = document.getElementById('track');
    var counter = document.getElementById('counter');
    var thumb = document.getElementById('railThumb');
    var filtersEl = document.getElementById('filters');
    var emptyEl = document.getElementById('galleryEmpty');
    var liveRegion = document.getElementById('liveRegion');

    var filter = new URLSearchParams(location.search).get('d') || 'all';
    if (!DISCIPLINES[filter]) filter = 'all';

    var items = [];      // { node, frame, center, width }
    var list = [];       // filtered projects
    var offset = 0;      // current arc position (px travelled along the cylinder)
    var target = 0;
    var minOffset = 0;   // only used by the reduced-motion / mobile fallbacks
    var maxOffset = 0;
    var loopWidth = 0;   // arc length of one full revolution
    var radius = 1000;
    var active = -1;
    var raf = null;
    var dragging = false;
    var dragged = false;
    var dragStartX = 0;
    var dragStartTarget = 0;
    var targetIndex = null;  // set when snapping to a specific item (keys, focus)
    var snapIndex = 0;       // the card a swipe counts from, kept across drags
    var moving = false;      // the row is still travelling toward target

    /* ---------- filters ---------- */
    // only offer disciplines that actually have work in them
    var used = {};
    PROJECTS.forEach(function (p) { used[p.discipline] = true; });
    var filterKeys = Object.keys(DISCIPLINES).filter(function (k) {
      return k === 'all' || used[k];
    });
    if (!DISCIPLINES[filter] || (filter !== 'all' && !used[filter])) filter = 'all';

    filterKeys.forEach(function (key) {
      var b = el('button', null, DISCIPLINES[key]);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(key === filter));
      b.addEventListener('click', function () {
        if (filter === key) return;
        filter = key;
        var url = key === 'all' ? location.pathname : location.pathname + '?d=' + key;
        history.replaceState(null, '', url);
        Array.prototype.forEach.call(filtersEl.children, function (c, i) {
          c.setAttribute('aria-pressed', String(filterKeys[i] === key));
        });
        build();
      });
      filtersEl.appendChild(b);
    });

    /* ---------- build the row ---------- */
    function build() {
      clearLive();
      track.innerHTML = '';
      items = [];
      list = PROJECTS.filter(function (p) {
        return filter === 'all' || p.discipline === filter;
      });

      emptyEl.classList.toggle('is-shown', list.length === 0);

      list.forEach(function (p, i) {
        var a = el('a', 'item');
        a.href = 'project.html?id=' + encodeURIComponent(p.id);
        a.setAttribute('role', 'listitem');
        a.setAttribute('aria-label', p.title + ' — ' + p.subtitle);

        var frame = el('div', 'item__frame');
        var img = el('img');
        img.src = asset(p.cover);
        img.alt = p.title + ' — placeholder cover image';
        // Covers are eager: the row's geometry depends on their decoded width,
        // and a lazy image has no width until it scrolls in, which would make
        // the whole measurement wrong.
        img.loading = 'eager';
        img.decoding = 'async';
        img.draggable = false;
        frame.appendChild(img);

        if (p.preview) frame.classList.add('item__frame--live');

        var cap = el('div', 'item__caption');
        cap.appendChild(el('p', 'item__title', p.title));
        cap.appendChild(el('p', 'item__sub', p.subtitle + ' · ' + p.year));

        a.appendChild(frame);
        a.appendChild(cap);

        a.addEventListener('click', function (e) {
          if (dragged) { e.preventDefault(); }
        });

        track.appendChild(a);
        items.push({
          node: a, frame: frame, center: 0, width: 0, revealed: false,
          preview: p.preview || null,
          previewTop: p.previewTop || 0,
        });
      });

      offset = 0;
      target = 0;
      active = -1;
      targetIndex = items.length ? 0 : null;
      snapIndex = 0;
      measure();
      // start centred on the first item, and stay there as covers decode
      if (items.length) {
        offset = target = items[0].center - viewport.clientWidth / 2;
      }
      update(true);
      // reveal whatever is already near the viewport, staggered
      items.forEach(function (it, i) {
        setTimeout(function () { reveal(i); }, 90 * i);
      });
    }

    function reveal(i) {
      var it = items[i];
      if (!it || it.revealed) return;
      if (is3D()) {
        var vw = viewport.clientWidth;
        var rel = wrapRel(it.center - offset - vw / 2, loopWidth);
        if (Math.abs(rel) > EDGE_ANGLE * radius) return;
      }
      it.revealed = true;
      it.node.classList.add('is-revealed');
    }

    /* ---------- measurement ---------- */
    // The arc runs on a phone too now: the flat row was a separate feel,
    // and the depth is the thing. Reduced motion still gets the flat one.
    function is3D() { return !reduceMotion.matches; }
    // Looping is about the row being endless, not about the 3D drawing of
    // it. Reduced motion gets the flat row and no easing, but it still
    // wraps — only the stacked phone layout has a real start and end.
    function loops() { return true; }

    function measure() {
      var vw = viewport.clientWidth;
      var vh = viewport.clientHeight;

      if (!is3D()) {
        if (mobileQuery.matches) {
          // JS owns the phone row: lay it out, one card plus a gap
          var mcum = 0;
          var mgap = Math.round(vw * 0.06);
          items.forEach(function (it, i) {
            it.width = it.node.offsetWidth;
            it.height = it.node.offsetHeight;
            it.stagger = 0;
            it.center = mcum + it.width / 2;
            mcum += it.width + mgap;
          });
          loopWidth = mcum;
          minOffset = maxOffset = 0;
          return;
        }
        // flex/grid fallbacks: the browser owns positioning
        items.forEach(function (it) {
          it.width = it.node.offsetWidth;
          it.center = it.node.offsetLeft + it.width / 2;
        });
        if (!items.length) { minOffset = maxOffset = loopWidth = 0; return; }
        minOffset = items[0].center - vw / 2;
        maxOffset = items[items.length - 1].center - vw / 2;
        if (maxOffset < minOffset) maxOffset = minOffset;
        // one full revolution of the flat row, so it can wrap as well
        var last = items[items.length - 1];
        loopWidth = last.node.offsetLeft + last.width + GAP;
        return;
      }

      // 3D: we lay the items out ourselves along the arc
      // The desktop numbers put the cards shoulder to shoulder, which on a
      // phone packs several into the middle at once: the centred item barely
      // changes as you swipe. A real gap and a tighter radius separate them.
      var phone = mobileQuery.matches;
      var gap = phone ? Math.round(vw * 0.16) : GAP;
      var cum = 0;
      items.forEach(function (it, i) {
        it.width = it.node.offsetWidth;
        it.height = it.node.offsetHeight;
        it.stagger = STAGGER[i % STAGGER.length] * vh * (phone ? 0.35 : 1);
        it.center = cum + it.width / 2;
        cum += it.width + gap;
      });
      loopWidth = cum;
      radius = phone ? clamp(vh * 0.42, 280, 520)
                     : clamp(vh * RADIUS_K, 520, RADIUS_MAX);
      // item sizes have just changed, so any mounted preview needs re-fitting
      items.forEach(fitLive);
    }

    /* ---------- per-frame visual update ---------- */
    function update(snap) {
      var vw = viewport.clientWidth;
      var vh = viewport.clientHeight;
      if (!items.length) {
        track.style.transform = 'translate3d(0,0,0)';
        counter.textContent = '00/00';
        return;
      }

      var best = 0;
      var bestD = Infinity;
      var spatial = is3D();
      // Only the local neighbours are drawn. Past about a radian the arc has
      // swung an item far enough round that its projection comes back toward
      // the middle of the screen — it lands between the near items and out of
      // sequence, which is what read as shuffled once the fade stopped
      // hiding them.
      var cull = CULL_ANGLE * radius;

      // In the stacked (mobile) and reduced-motion layouts CSS owns the layout
      // entirely; "the middle" is then read off the native scroll position.
      var base = offset;

      if (!spatial) track.style.transform = '';

      for (var i = 0; i < items.length; i++) {
        var it = items[i];

        if (!spatial) {
          it.node.style.opacity = '';
          it.node.style.visibility = '';
          if (!loops()) {
            // stacked phone layout: CSS owns everything
            var dFlat = Math.abs(it.center - base - vw / 2);
            if (dFlat < bestD) { bestD = dFlat; best = i; }
            it.node.style.transform = '';
            continue;
          }
          // flat but endless: slide each item to its wrapped position
          var relFlat = wrapRel(it.center - base - vw / 2, loopWidth);
          var dF = Math.abs(relFlat);
          if (dF < bestD) { bestD = dF; best = i; }
          var xFlat = relFlat + vw / 2 - it.center;
          if (mobileQuery.matches) {
            // the phone cards are absolutely positioned at left:0, so the
            // translate is the whole position, not a nudge off a CSS one
            xFlat = vw / 2 + relFlat - it.width / 2;
            // falloff measured in screen widths, so it holds on any phone
            var u = Math.min(dF / vw, 1.6);
            var sc = 1 - 0.14 * u;
            var op = 1 - 0.62 * Math.min(u, 1);
            if (dF > vw * 1.7) { it.node.style.visibility = 'hidden'; continue; }
            it.node.style.visibility = '';
            it.node.style.opacity = op.toFixed(3);
            it.node.style.transform =
              'translate3d(' + xFlat.toFixed(2) + 'px,-50%,0) scale(' + sc.toFixed(4) + ')';
            continue;
          }
          it.node.style.transform = 'translate3d(' + xFlat.toFixed(2) + 'px,0,0)';
          continue;
        }

        // Signed arc distance from the centre of the screen, wrapped so the
        // row is endless in both directions.
        var rel = wrapRel(it.center - base - vw / 2, loopWidth);
        var d = Math.abs(rel);
        if (d < bestD) { bestD = d; best = i; }

        // a margin on the way out, so an item sitting on the boundary cannot
        // flicker between mounted and torn down
        if (d > cull) {
          it.node.style.visibility = 'hidden';
          if (d > cull * 1.15) syncLive(i, false);
          continue;
        }
        it.node.style.visibility = '';
        syncLive(i, true);

        // Position on a circle of `radius` about a vertical axis:
        // translateZ(-r) rotateY(t) translateZ(r) puts the item on the orbit,
        // and the closing rotateY(-t) cancels the facing so it stays square to
        // the camera. The item therefore never turns — it comes near at the
        // centre and recedes at the sides, which is what reads as depth.
        var theta = rel / radius;                 // radians
        var deg = theta * 180 / Math.PI;
        var at = Math.abs(theta);

        var u = Math.min(1, at / FADE_ANGLE);
        var eased = u * u * (3 - 2 * u);          // smoothstep

        // beyond FADE_ANGLE, ramp the rest of the way to invisible so nothing
        // ever vanishes abruptly when it turns past edge-on
        var e = clamp((at - FADE_ANGLE) / (EDGE_ANGLE - FADE_ANGLE), 0, 1);
        var edge = 1 - e * e * (3 - 2 * e);

        // Project the point on the orbit by hand. World position first:
        var wx = radius * Math.sin(theta);              // along the arc
        var wz = radius * (Math.cos(theta) - 1);        // how far it recedes
        var wy = vh / 2 + it.stagger + ARC_Y * (1 - Math.cos(theta));

        // then the perspective divide, about the vanishing point
        var persp = PERSPECTIVE / (PERSPECTIVE - wz);
        var ox = vw / 2, oy = vh * ORIGIN_Y;
        var cxp = ox + wx * persp;
        var cyp = oy + (wy - oy) * persp;

        var scale = persp * (1 - SHRINK * eased);
        // the item sits at left:0; top:50%, so its own centre starts here
        var dx = cxp - it.width / 2;
        var dy = cyp - (vh / 2 + it.height / 2);

        // Nothing you can see is transparent. The ramp exists so an item
        // does not pop out of existence at the cull, but it is keyed to
        // the angle, and the arc wraps — an item can be far round it and
        // still project inside the screen. So the ramp only applies once
        // the item is actually off the edge.
        var leftEdge = dx;
        var rightEdge = dx + it.width * scale;
        var onScreen = rightEdge > 0 && leftEdge < vw;
        it.node.style.opacity = onScreen ? '1' : ((1 - DIM * eased) * edge).toFixed(3);
        it.node.style.transform =
          'translate3d(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px,0)' +
          ' scale(' + scale.toFixed(5) + ')';
        // the 2D projection carries no depth of its own, so paint order has
        // to say which item is in front: the nearest to centre wins
        it.node.style.zIndex = String(1000 - Math.round(d));

        if (!it.revealed && d < cull) reveal(i);
      }

      if (best !== active) {
        active = best;
        items.forEach(function (it, i) {
          it.node.classList.toggle('is-active', i === best);
        });
        counter.textContent = pad(best + 1) + '/' + pad(items.length);
        if (liveRegion) {
          liveRegion.textContent =
            list[best].title + ', ' + (best + 1) + ' of ' + items.length;
        }
      }

      var progress;
      if (loops() && loopWidth > 0) {
        // the row loops, so the rail shows position within one revolution
        var start = items.length ? items[0].center - vw / 2 : 0;
        progress = (((offset - start) % loopWidth) + loopWidth) % loopWidth / loopWidth;
      } else {
        var span = maxOffset - minOffset;
        progress = span > 0 ? (offset - minOffset) / span : 0;
      }
      var railW = thumb.parentNode.clientWidth;
      var thumbW = thumb.offsetWidth;
      thumb.style.transform = 'translateX(' + (progress * (railW - thumbW)).toFixed(2) + 'px)';

      if (snap) { /* nothing extra */ }
    }

    /* ---------- live covers ----------
       Each project that has a preview gets its own frame, mounted while the
       item is anywhere in view and torn down once it is culled — so a video
       keeps playing until its item actually leaves the screen rather than
       stopping the moment something else takes the centre. Only the handful
       of items within the cull angle can ever be mounted at once. */
    var LIVE_W = 1440;        // logical width the preview renders at

    // Desktop only. Mounting a live page in the phone row meant an iframe
    // load on every settle, and each load re-measures the row and re-aims
    // it — the carousel stopped moving. A phone gets the still cover here;
    // the real page is one tap away on the project page.
    function liveAllowed() { return is3D(); }

    function makeLive(it) {
      var wrap = el('div', 'item__live');
      var frame = document.createElement('iframe');
      frame.className = 'item__live-frame';
      // decorative here: the item's own link is what you interact with
      frame.setAttribute('sandbox', 'allow-same-origin allow-scripts');
      // without this the embedded page's muted autoplay is blocked
      frame.setAttribute('allow', 'autoplay');
      frame.setAttribute('tabindex', '-1');
      frame.setAttribute('aria-hidden', 'true');
      // the cover is a fixed view of the hero, never a scrollable page
      frame.setAttribute('scrolling', 'no');
      frame.addEventListener('load', function () {
        wrap.classList.add('is-on');
        pinToTop(frame, it.previewTop);
      });
      wrap.appendChild(frame);
      it.frame.appendChild(wrap);
      it.live = { wrap: wrap, frame: frame };
      fitLive(it);
      frame.src = asset(it.preview);
      return it.live;
    }

    function dropLive(it) {
      if (!it || !it.live) return;
      if (it.live.wrap.parentNode) it.live.wrap.parentNode.removeChild(it.live.wrap);
      it.live.frame.removeAttribute('src');
      it.live = null;
      it.liveOn = false;
    }

    // Called from update(), so it must do nothing on the vast majority of
    // frames: it only acts when an item crosses in or out of view. Re-fitting
    // a frame every frame means laying out a whole embedded site every frame,
    // which is enough to saturate the main thread on its own.
    function syncLive(i, visible) {
      var it = items[i];
      if (!it || !it.preview) return;
      // Mounting a preview means a whole real page — stylesheets, video, a
      // backdrop-filter UI — parsing and painting in one frame. Doing that
      // mid-scroll is what made the row stall a second or two in. Nothing
      // mounts while the row is still moving; they come in once it settles.
      var want = liveAllowed() && visible && !moving;
      if (want === !!it.liveOn) return;
      it.liveOn = want;
      if (want) makeLive(it); else dropLive(it);
    }

    // Hold the cover at one position. The embedded site is a real page and
    // will happily scroll — from its own scripts, from a restored position,
    // from a stray gesture — and a cover showing section three of a site is
    // just confusing. `at` is normally 0, but a site whose hero only settles
    // once a sticky stage pins needs to be held a little further down.
    // Same-origin, so this can be enforced from the inside.
    function pinToTop(f, at) {
      var y = at || 0;
      var d;
      try { d = f.contentDocument; } catch (e) { return; }
      if (!d) return;

      if (!d.getElementById('__cover_lock')) {
        var st = d.createElement('style');
        st.id = '__cover_lock';
        st.textContent =
          'html,body{overflow:hidden !important;scroll-behavior:auto !important}';
        (d.head || d.documentElement).appendChild(st);
      }

      var hold = function () {
        if (d.documentElement.scrollTop !== y) d.documentElement.scrollTop = y;
        if (d.body && d.body.scrollTop && d.body.scrollTop !== y) d.body.scrollTop = y;
      };
      hold();
      if (!f.__pinned) {
        f.__pinned = true;
        d.addEventListener('scroll', hold, true);
        try { f.contentWindow.addEventListener('scroll', hold, true); } catch (e) { /* ignore */ }
      }
    }

    // Fit the frame to the item: render at a real desktop width, scale down,
    // and give it the item's own aspect so the site's hero fills the cover
    // exactly rather than being cropped off-centre.
    function fitLive(it) {
      if (!it || !it.live) return;
      var w = it.node.offsetWidth, h = it.node.offsetHeight;
      if (!w || !h) return;
      var k = w / LIVE_W;
      it.live.frame.style.width = LIVE_W + 'px';
      it.live.frame.style.height = Math.round(h / k) + 'px';
      it.live.frame.style.transform = 'scale(' + k.toFixed(5) + ')';
    }

    function clearLive() {
      items.forEach(dropLive);
    }

    /* ---------- rAF loop with inertial lerp ---------- */
    function tick() {
      var diff = target - offset;
      if (Math.abs(diff) < 0.08) {
        offset = target;
        moving = false;
        update();   // settled: this pass is what mounts the centred preview
        raf = null;
        return;
      }
      moving = true;
      offset += diff * EASE;
      update();
      raf = requestAnimationFrame(tick);
    }

    function kick() {
      if (raf == null) raf = requestAnimationFrame(tick);
    }

    function setTarget(v) {
      // a looping row is never clamped; clamping is what makes a row stop dead
      target = loops() ? v : clamp(v, minOffset, maxOffset);
      kick();
    }

    function goTo(index) {
      if (!items.length) return;
      var vw = viewport.clientWidth;
      if (!loops()) {
        targetIndex = clamp(index, 0, items.length - 1);
        setTarget(items[targetIndex].center - vw / 2);
        return;
      }
      // wrap the index too, and take the shorter way round
      var n = items.length;
      targetIndex = ((index % n) + n) % n;
      snapIndex = targetIndex;
      target += wrapRel(items[targetIndex].center - vw / 2 - target, loopWidth);
      kick();
    }

    // Re-aim at whatever we were heading for. Called after a re-measure so a
    // late-decoding image can't leave the row off-centre.
    function retarget(holdCentre) {
      // After a re-measure the widths have moved under the offset, so what
      // was centred has drifted. With no explicit target we can re-aim at
      // whatever is centred now — but only when asked. On a phone the lazy
      // covers finish loading one by one, and re-aiming on every one of
      // those pulled the row back mid-swipe.
      var idx = targetIndex == null ? (holdCentre ? active : null) : targetIndex;
      if (idx == null || idx < 0 || !items[idx]) return;
      var vw = viewport.clientWidth;
      if (loops()) {
        target += wrapRel(items[idx].center - vw / 2 - target, loopWidth);
      } else {
        target = clamp(items[idx].center - vw / 2, minOffset, maxOffset);
      }
      kick();
    }

    /* ---------- input: wheel / trackpad ---------- */
    // On the document, not the viewport: over an item the wheel was reaching
    // the embedded preview instead, and that page is pinned to the top, so
    // the gesture went nowhere and the row looked frozen. The gallery page
    // does not scroll, so nothing else wants these events.
    document.addEventListener('wheel', function (e) {
      if (!loops()) return;
      // vertical wheel drives horizontal movement; honour real horizontal input too
      var delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (!delta) return;
      e.preventDefault();
      targetIndex = null;
      setTarget(target + delta * 1.05);
    }, { passive: false });

    /* ---------- input: drag / touch swipe ---------- */
    // Touch and pen only. A mouse drag fought the wheel easing — you would
    // start a gesture mid-glide and the row would jump — and it is what put
    // the grab cursor on the gallery. Pointer devices steer with the wheel.
    viewport.addEventListener('pointerdown', function (e) {
      if (reduceMotion.matches && !mobileQuery.matches) return;
      if (e.pointerType === 'mouse') return;
      if (e.button != null && e.button !== 0) return;
      dragging = true;
      dragged = false;
      dragStartX = e.clientX;
      dragStartTarget = target;
      viewport.classList.add('is-dragging');
      // NB: pointer capture is taken only once a real drag starts. Capturing on
      // pointerdown would retarget the subsequent click at the viewport, and the
      // item's <a> would never be followed.
    });

    viewport.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - dragStartX;
      if (!dragged && Math.abs(dx) > 4) {
        dragged = true;
        try { viewport.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      }
      if (!dragged) return;
      targetIndex = null;
      setTarget(dragStartTarget - dx * 1.35);
    });

    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      viewport.classList.remove('is-dragging');
      try {
        if (viewport.hasPointerCapture && viewport.hasPointerCapture(e.pointerId)) {
          viewport.releasePointerCapture(e.pointerId);
        }
      } catch (err) { /* ignore */ }
      // a phone swipe snaps to the nearest card instead of coasting to
      // rest between two of them
      // No snap: a swipe lets the row glide and settle, the same as the
      // wheel does on a desktop. Stepping it one card per swipe meant
      // fighting the arc's own projection for which card is centred, and
      // the counter lagged the motion by two or three cards.
      // let the click handler see the drag, then clear it
      setTimeout(function () { dragged = false; }, 0);
    }

    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);

    /* ---------- input: keyboard ---------- */
    document.addEventListener('keydown', function (e) {
      if (!loops()) return;
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      var from = targetIndex == null ? active : targetIndex;
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(from + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(from - 1); }
      else if (e.key === 'Home') { e.preventDefault(); goTo(0); }
      else if (e.key === 'End') { e.preventDefault(); goTo(items.length - 1); }
    });

    /* keyboard focus should bring an item into view */
    track.addEventListener('focusin', function (e) {
      if (mobileQuery.matches || reduceMotion.matches) return;
      for (var i = 0; i < items.length; i++) {
        if (items[i].node === e.target) { goTo(i); break; }
      }
    });

    /* ---------- reduced motion: native scrolling ---------- */
    viewport.addEventListener('scroll', function () {
      if (!reduceMotion.matches || mobileQuery.matches) return;
      // update() reads viewport.scrollLeft itself in this mode.
      update();
    });

    /* ---------- resize ---------- */
    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        measure();
        retarget(true);
        update(true);
        if (liveAllowed()) items.forEach(fitLive); else clearLive();
      }, 120);
    });

    /* images change layout width once decoded — re-measure then */
    track.addEventListener('load', function () {
      measure();
      retarget();
      update(true);
    }, true);

    build();
    window.addEventListener('load', function () {
      measure();
      retarget();
      update(true);
    });
  }

  /* ================================================================
     PROJECT DETAIL (project.html)
  ================================================================ */
  function initProject() {
    var root = document.getElementById('project');
    var id = new URLSearchParams(location.search).get('id');
    var p = id ? byId(id) : null;

    if (!p) {
      root.classList.remove('project');
      root.appendChild(el('p', 'micro', 'Project not found.'));
      var back = el('a', 'back', '← all projects');
      back.href = 'index.html';
      root.appendChild(back);
      return;
    }

    document.title = p.title + ' — dylan driscoll';
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', p.title + ' — ' + p.subtitle);

    /* left column */
    var aside = el('div', 'project__aside');
    var back = el('a', 'back', '← all projects');
    back.href = 'index.html';
    aside.appendChild(back);

    aside.appendChild(el('h1', 'project__title', p.title));
    aside.appendChild(el('p', 'project__sub', p.subtitle));

    if (p.link && p.link.href) {
      var ext = /^https?:/i.test(p.link.href);
      var visit = el('a', 'project__link', p.link.label || p.link.href);
      visit.href = p.link.href;
      if (ext) { visit.target = '_blank'; visit.rel = 'noopener noreferrer'; }
      visit.appendChild(el('span', 'project__link-arrow', ext ? '↗' : '↓'));
      aside.appendChild(visit);
    }

    /* centre column */
    var media = el('div', 'project__media');

    // A live, scrollable preview of the real site, served from this origin so
    // the remote site's frame rules never apply.
    if (p.preview) {
      var fig = el('figure', 'preview');
      var bar = el('div', 'preview__bar');
      bar.appendChild(el('span', 'preview__dots'));
      bar.appendChild(el('span', 'preview__url',
        (p.link && p.link.label) || p.title));
      var shell = el('div', 'preview__shell');
      var frame = document.createElement('iframe');
      frame.className = 'preview__frame';
      frame.src = asset(p.preview);
      // Not lazy: it sits inside a scaled container, and the loading
      // heuristic never fired for it on a phone — the frame stayed on
      // about:blank, so the embedded page never ran and its hero video
      // never started. It is the first thing on the page anyway.
      frame.loading = 'eager';
      frame.title = p.title + ' — live preview';
      frame.setAttribute('scrolling', 'yes');
      // the preview is Dylan's own page, but it stays sandboxed anyway
      frame.setAttribute('sandbox', 'allow-same-origin allow-scripts allow-popups');
      // without this the embedded page's muted autoplay is blocked
      frame.setAttribute('allow', 'autoplay; fullscreen');
      shell.appendChild(frame);
      fig.appendChild(bar);
      fig.appendChild(shell);

      // scale a 1440px-wide desktop render down into the column; on a phone
      // that would be unreadable, so let the site use its own mobile layout
      var fit = function () {
        var w = shell.clientWidth;
        if (!w) return;
        // A CSS-scaled iframe breaks compositing for a backdrop-filter UI —
        // the Reach capture is all glass and came out blank. Those render at
        // the column's own width instead of a scaled-down desktop render.
        var PREVIEW_W = (mobileQuery.matches || p.previewFit === 'native') ? w : 1440;
        var k = w / PREVIEW_W;
        shell.style.setProperty('--preview-k', k.toFixed(5));
        shell.style.setProperty('--preview-w', PREVIEW_W + 'px');
        // make the logical height cover the shell once scaled down
        shell.style.setProperty('--preview-h', Math.round(shell.clientHeight / k) + 'px');
      };
      window.addEventListener('resize', fit);
      requestAnimationFrame(fit);
      setTimeout(fit, 250);
      fig.appendChild(el('figcaption', 'preview__cap', p.previewNote || 'Live preview — scroll inside the frame'));
      media.appendChild(fig);
    }

    // A project can be a document instead of a stack of images: numbered
    // pages, each one either a picture or a real page running in a frame.
    // A project whose images are the pages of a document gets the same
    // contact sheet as a hand-written deck: numbered pages, all at once.
    var deck = p.slides;
    if (!deck && (p.images || []).length > 2) {
      deck = p.images.map(function (src) { return { image: src }; });
    }

    if (deck && deck.length) {
      var total = deck.length;
      media.classList.add('project__media--sheet');
      if (total > 6) media.classList.add('project__media--dense');
      deck.forEach(function (sl, i) {
        var fig = el('figure', 'slide');

        var sheet = el('div', 'slide__sheet');
        if (sl.page) {
          sheet.classList.add('slide__sheet--live');
          var sfr = document.createElement('iframe');
          sfr.className = 'slide__frame';
          sfr.src = asset(sl.page);
          sfr.loading = 'eager';
          sfr.title = p.title + ' — page ' + (i + 1);
          sfr.setAttribute('scrolling', 'no');
          sfr.setAttribute('sandbox', 'allow-same-origin allow-scripts');
          // without this a page's muted autoplay is blocked inside the frame
          sfr.setAttribute('allow', 'autoplay');
          sfr.addEventListener('load', function () {
            pinToTop(sfr, sl.pin);
            // The page is inert in a slide — no pointer events — so a page
            // that waits for a keypress would sit on one state forever.
            // Same origin, so send it the key it listens for.
          });
          sheet.appendChild(sfr);
          // the frame is laid out at a desktop width and scaled into the
          // column, the same trick the single preview uses
          var sfit = function () {
            var w = sheet.clientWidth;
            if (!w) return;
            // Always the desktop render, even on a phone. Giving the frame
            // the device width made each app lay out its mobile UI inside a
            // sheet a few hundred pixels tall, which crops and collides —
            // a whole window shrunk reads as the thing it is, and tapping
            // it opens the mobile layout at a size you can actually use.
            var W = 1440;
            sheet.style.setProperty('--slide-k', (w / W).toFixed(5));
            sheet.style.setProperty('--slide-w', W + 'px');
            sheet.style.setProperty('--slide-h',
              Math.round(sheet.clientHeight / (w / W)) + 'px');
          };
          window.addEventListener('resize', sfit);
          requestAnimationFrame(sfit);
          setTimeout(sfit, 250);
        } else {
          var sim = el('img');
          sim.src = asset(sl.image);
          sim.alt = sl.caption || (p.title + ' — page ' + (i + 1));
          // the whole sheet is above the fold, and a lazy page shows as an
          // empty panel until it arrives
          sim.loading = 'eager';
          sim.decoding = 'async';
          sheet.appendChild(sim);
        }

        // open a page full screen, at its own proportions
        sheet.classList.add('is-openable');
        sheet.addEventListener('click', function () {
          if (sl.image) openPage(sl.image, i + 1, total);
          else openLivePage(sl.page, sl.pin, i + 1, total);
        });

        var num = el('span', 'slide__num', pad(i + 1) + ' / ' + pad(total));
        fig.appendChild(sheet);

        var cap = el('figcaption', 'slide__cap');
        cap.appendChild(num);
        if (sl.caption) cap.appendChild(el('span', 'slide__text', sl.caption));
        fig.appendChild(cap);

        media.appendChild(fig);
      });
    }

    (deck ? [] : (p.images || [])).forEach(function (src, i) {
      var fig = el('figure');
      var img = el('img');
      img.src = asset(src);
      img.alt = p.title + ' — placeholder image ' + (i + 1);
      img.loading = i === 0 ? 'eager' : 'lazy';
      img.decoding = 'async';
      fig.appendChild(img);
      media.appendChild(fig);
    });

    root.appendChild(aside);
    root.appendChild(media);

    /* prev / next */
    var idx = PROJECTS.indexOf(p);
    var prev = PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length];
    var next = PROJECTS[(idx + 1) % PROJECTS.length];
    var nav = el('nav', 'project-nav');
    nav.setAttribute('aria-label', 'Project');
    var a1 = el('a', null, '← ' + prev.title);
    a1.href = 'project.html?id=' + encodeURIComponent(prev.id);
    var a2 = el('a', null, next.title + ' →');
    a2.href = 'project.html?id=' + encodeURIComponent(next.id);
    nav.appendChild(a1);
    nav.appendChild(a2);
    root.parentNode.appendChild(nav);
  }


  /* ================================================================
     FULL-SCREEN PAGE
     A page opened from a deck fills the screen without being reshaped:
     the image is sized by its own ratio against the viewport's, so a
     tall sheet is bounded by the height and a wide one by the width,
     and neither is cropped or stretched.
  ================================================================ */
  var lightbox = null;

  function closePage() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    document.documentElement.style.overflow = '';
    var node = lightbox;
    setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 240);
    lightbox = null;
  }

  function openPage(src, index, total) {
    closePage();
    var box = el('div', 'lightbox');
    var img = el('img', 'lightbox__img');
    img.src = asset(src);
    img.alt = 'Page ' + index + ' of ' + total;
    var cap = el('div', 'lightbox__cap', pad(index) + ' / ' + pad(total));
    var close = el('button', 'lightbox__close', '\u00d7');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close');

    box.appendChild(img);
    box.appendChild(cap);
    box.appendChild(close);
    box.addEventListener('click', closePage);
    document.body.appendChild(box);
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { box.classList.add('is-open'); });
    lightbox = box;
  }


  /* A live page opened full screen: laid out at a desktop width and scaled
     to fit, so it keeps a 16:10 window rather than reflowing to whatever
     shape the screen happens to be. */
  function openLivePage(src, pin, index, total) {
    closePage();
    var box = el('div', 'lightbox lightbox--live');
    var stage = el('div', 'lightbox__stage');
    var frame = document.createElement('iframe');
    frame.className = 'lightbox__frame';
    frame.src = asset(src);
    frame.setAttribute('scrolling', 'no');
    frame.setAttribute('sandbox', 'allow-same-origin allow-scripts');
    frame.setAttribute('allow', 'autoplay');
    frame.addEventListener('load', function () { pinToTop(frame, pin); });

    // On a phone a 1440px render scaled into 375px is unreadable, so the
    // page is given the device's own width and renders its mobile layout.
    var phone = mobileQuery.matches;
    var W = phone ? Math.round(window.innerWidth) : 1440;
    var H = phone ? Math.round(window.innerHeight * 0.82) : 900;
    var fit = function () {
      var availW = window.innerWidth * (phone ? 1 : 0.92);
      var availH = window.innerHeight * (phone ? 0.84 : 0.86);
      var k = Math.min(availW / W, availH / H);
      stage.style.width = Math.round(W * k) + 'px';
      stage.style.height = Math.round(H * k) + 'px';
      frame.style.width = W + 'px';
      frame.style.height = H + 'px';
      frame.style.transform = 'scale(' + k.toFixed(5) + ')';
    };
    fit();
    window.addEventListener('resize', fit);

    stage.appendChild(frame);
    var cap = el('div', 'lightbox__cap', pad(index) + ' / ' + pad(total));
    var close = el('button', 'lightbox__close', '\u00d7');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close');

    box.appendChild(stage);
    box.appendChild(cap);
    box.appendChild(close);
    box.addEventListener('click', closePage);
    document.body.appendChild(box);
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { box.classList.add('is-open'); });
    lightbox = box;
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closePage();
  });

  /* ================================================================
     ABOUT (about.html)
  ================================================================ */
  function initAbout() {
    var root = document.getElementById('about');
    var a = SITE.about;

    var portrait = el('div', 'about__portrait');
    var img = el('img');
    img.src = asset(a.portrait);
    img.alt = 'Dylan Driscoll';
    portrait.appendChild(img);

    var col = el('div');
    col.appendChild(el('h1', 'about__headline', a.headline));
    col.appendChild(el('p', 'about__intro', a.intro));
    col.appendChild(el('p', 'about__bio', a.bio));
    if (a.bio2) col.appendChild(el('p', 'about__bio', a.bio2));

    var meta = el('dl', 'about__meta');
    a.meta.forEach(function (m) {
      var d = el('div', 'meta-pair');
      d.appendChild(el('dt', null, m.label));
      d.appendChild(el('dd', null, m.value));
      meta.appendChild(d);
    });
    col.appendChild(meta);

    if (a.cv) {
      var cv = el('a', 'project__link', a.cv.label);
      cv.href = asset(a.cv.href);
      cv.target = '_blank';
      cv.rel = 'noopener';
      cv.appendChild(el('span', 'project__link-arrow', '\u2192'));
      col.appendChild(cv);
    }

    var services = el('section', 'services');
    services.appendChild(el('h2', 'services__label', 'Services'));
    var ul = el('ul', 'services__list');
    a.services.forEach(function (s) { ul.appendChild(el('li', null, s)); });
    services.appendChild(ul);

    root.appendChild(portrait);
    root.appendChild(col);
    root.appendChild(services);

  }

  /* ================================================================
     CONTACT (contact.html)
  ================================================================ */
  function initContact() {
    var root = document.getElementById('contact');

    var col = el('div');
    col.appendChild(el('h1', 'contact__headline', 'Let’s make something quiet.'));
    col.appendChild(el('p', 'contact__lead',
      'Available for selected freelance and collaboration work across product, web, fashion and brand. The fastest way to reach me is email.'));
    var mail = el('a', 'contact__email', SITE.email);
    mail.href = 'mailto:' + SITE.email;
    col.appendChild(mail);

    var side = el('div', 'contact__side');
    var l1 = el('div');
    l1.appendChild(el('p', 'micro', 'elsewhere'));
    var ul = el('ul', 'link-list');
    SITE.socials.forEach(function (s) {
      var li = el('li');
      var a = el('a', null, s.label);
      a.href = s.href;
      a.rel = 'me noopener';
      li.appendChild(a);
      ul.appendChild(li);
    });
    l1.appendChild(ul);

    var l2 = el('div');
    l2.appendChild(el('p', 'micro', 'based in'));
    l2.appendChild(el('p', 'micro-lower', SITE.location));

    side.appendChild(l1);
    side.appendChild(l2);

    root.appendChild(col);
    root.appendChild(side);
  }

  /* ================================================================ */
  function boot() {
    if (document.getElementById('viewport')) initGallery();
    else if (document.getElementById('project')) initProject();
    else if (document.getElementById('about')) initAbout();
    else if (document.getElementById('contact')) initContact();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
