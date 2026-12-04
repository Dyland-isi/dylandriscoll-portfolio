/* ========================== INTERFACE BRAIN ==========================
   Three particle worlds sharing one pool of points — listening (also the
   resting/idle look), thinking, and answering. Every distribution constant
   was fitted to frame measurements taken off three reference recordings,
   not chosen by eye; see macos-app/ or the design working folder for the
   originals this was ported from. Replaces the previous wireframe-globe
   mesh, which had no per-voice-state look at all, just one continuous
   energy dial.
================================================================== */
var setBrainState, pulseBrainActivity, refreshBrainInk;
(function brain() {
  // Cut to ~1/3 of the density the reference measurements called for —
  // confirmed live in the native app that even after batching every
  // particle into one fill() call per level (see draw() below), 9000
  // particles' worth of accumulated path geometry was still enough
  // rasterization work per frame to read as laggy. Ratios between states
  // are kept the same; only the absolute density drops.
  var N = 3000;                 // pool size = the densest state (listening)
  var COUNT = { listening: 2700, thinking: 1000, answering: 3000 };
  // A flat multiplier on every particle's rendered size, applied once in
  // draw() rather than baked into the per-state TSr targets above field() —
  // those were fitted to reference frame measurements and shouldn't be
  // reshaped, this just scales the whole result up. Requested after cutting
  // density to 1/3: fewer, larger particles read as a fuller, more solid
  // cloud than the same count at the original reference thinness.
  var SIZE_SCALE = 1.45;

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // A 4096-entry sine table — the listening state alone makes ~70k trig
  // calls a frame, which cost more than the draw calls when left as
  // Math.sin/Math.cos.
  var TRIG_N = 4096, TRIG_K = TRIG_N / (Math.PI * 2);
  var SIN = new Float32Array(TRIG_N);
  for (var _i = 0; _i < TRIG_N; _i++) SIN[_i] = Math.sin(_i / TRIG_K);
  function fsin(x) { return SIN[((x * TRIG_K) | 0) & (TRIG_N - 1)]; }
  function fcos(x) { return SIN[(((x * TRIG_K) | 0) + 1024) & (TRIG_N - 1)]; }

  function smoothstep(e0, e1, x) {
    var t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  }

  function build() {
    var rnd = mulberry32(20260907);

    var o = {
      // ref shell, polar-weighted latitude -> used by ANSWERING
      LX: new Float32Array(N), LY: new Float32Array(N), LZ: new Float32Array(N),
      // thinking: golden-angle phyllotaxis lattice
      TX: new Float32Array(N), TY: new Float32Array(N), TZ: new Float32Array(N),
      // ref shell + per-particle radius -> used by LISTENING
      AX: new Float32Array(N), AY: new Float32Array(N), AZ: new Float32Array(N),
      AR: new Float32Array(N),
      // per-particle phases / variation
      P1: new Float32Array(N), P2: new Float32Array(N), P3: new Float32Array(N),
      SZ: new Float32Array(N), DL: new Float32Array(N), KK: new Float32Array(N),
      // live state
      px: new Float32Array(N), py: new Float32Array(N), pz: new Float32Array(N),
      fx: new Float32Array(N), fy: new Float32Array(N), fz: new Float32Array(N),
      ax: new Float32Array(N), ay: new Float32Array(N), az: new Float32Array(N),
      alpha: new Float32Array(N), falpha: new Float32Array(N),
      smul: new Float32Array(N), dlo: new Float32Array(N), sdep: new Float32Array(N),
      dstp: new Float32Array(N)
    };

    var i, u, y, r, th;

    for (i = 0; i < N; i++) {
      // LISTENING: latitude density weighted so the polar bands carry far
      // more particles than the equator (w(y) proportional to |y|^1.5,
      // inverted CDF gives |y| = u^0.24), sitting in a fuzzy outer shell
      // rather than a filled volume.
      u = rnd();
      if (rnd() < 0.93) y = Math.pow(u, 0.24); else y = u;
      if (rnd() < 0.5) y = -y;
      r = Math.sqrt(Math.max(0, 1 - y * y));
      th = rnd() * Math.PI * 2;
      var lr = 0.88 + 0.12 * Math.pow(rnd(), 0.8);
      o.LX[i] = Math.cos(th) * r * lr;
      o.LY[i] = y * lr;
      o.LZ[i] = Math.sin(th) * r * lr;

      // LISTENING (despite the array's "A" name — see field()'s own comment
      // on this mismatch): a uniform spherical shell, no directional density
      // bias. A view-space mask used to weight one angular sector ~3x
      // brighter than the rest to match a reference recording's own
      // asymmetry, but that made the resting orb read as lumpy/off-round
      // rather than a consistent sphere — removed; the turbulence in
      // field()'s curl noise is untouched, only this draw-time weighting
      // is gone.
      y = rnd() * 2 - 1;
      r = Math.sqrt(Math.max(0, 1 - y * y));
      th = rnd() * Math.PI * 2;
      o.AX[i] = Math.cos(th) * r;
      o.AY[i] = y;
      o.AZ[i] = Math.sin(th) * r;
      o.AR[i] = 0.88 + 0.12 * Math.pow(rnd(), 0.6);

      o.P1[i] = rnd() * Math.PI * 2;
      o.P2[i] = rnd() * Math.PI * 2;
      o.P3[i] = rnd() * Math.PI * 2;
      o.SZ[i] = 0.75 + rnd() * 0.55;
      o.DL[i] = rnd() * 0.30;          // transition stagger
      o.KK[i] = rnd();                 // generic per-particle variation
    }

    // THINKING: golden-angle phyllotaxis lattice — the curved diagonal
    // "paths" seen in the reference are this lattice's own moire pattern,
    // not drawn lines, so nothing but the dots is ever rendered.
    var TN = COUNT.thinking;
    var GA = Math.PI * (3 - Math.sqrt(5));
    for (i = 0; i < TN; i++) {
      y = 1 - (i / (TN - 1)) * 2;
      r = Math.sqrt(Math.max(0, 1 - y * y));
      th = GA * i;
      o.TX[i] = Math.cos(th) * r;
      o.TY[i] = y;
      o.TZ[i] = Math.sin(th) * r;
    }

    for (i = 0; i < N; i++) { o.px[i] = o.LX[i]; o.py[i] = o.LY[i]; o.pz[i] = o.LZ[i]; }
    return o;
  }

  // Divergence-light turbulence — organic churn without the whole cloud
  // translating.
  function curlX(x, y, z, t) { return fsin(y * 2.1 + t * 0.98) - fcos(z * 1.7 - t * 0.68); }
  function curlY(x, y, z, t) { return fsin(z * 2.3 - t * 0.85) - fcos(x * 1.9 + t * 1.18); }
  function curlZ(x, y, z, t) { return fsin(x * 2.0 + t * 0.75) - fcos(y * 2.2 - t * 0.91); }

  // The orb sits on the same black box as everything else in dark mode
  // (see the dark-mode CSS above), so its fixed dark ink colour needs to
  // flip to something light there or it's invisible — unlike --ink-2/3/4,
  // which stay put because they sit on boxes that stay put.
  function currentInk() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? [236, 236, 236] : [28, 28, 28];
  }

  function Orb(canvas, opts) {
    opts = opts || {};
    var o = build();
    var ctx = canvas.getContext('2d');
    var w = 0, h = 0, cx = 0, cy = 0, R = 0, dpr = 1;
    var state = opts.state || 'listening';
    var prevState = state;
    var morph = 1;                 // 1 = settled
    var MORPH_TIME = 1.35;
    var t = 0;
    var energy = 0, shownEnergy = 0;
    var bg = opts.bg || null;      // null = leave whatever's already painted (transparent bg)
    var ink = opts.ink || currentInk();

    var LEVELS = 14;
    var bIdx = []; for (var k = 0; k < LEVELS; k++) bIdx.push(new Int32Array(N));
    var bCnt = new Int32Array(LEVELS);
    var sx = new Float32Array(N), sy = new Float32Array(N), ss = new Float32Array(N);
    var styles = [];
    function buildStyles() {
      styles = [];
      for (var lvl = 0; lvl < LEVELS; lvl++) {
        styles.push('rgba(' + ink[0] + ',' + ink[1] + ',' + ink[2] + ',' + ((lvl + 1) / LEVELS).toFixed(3) + ')');
      }
    }
    buildStyles();
    // Called when the theme toggle flips — the orb is created once and
    // reused for the rest of the session (see boundCanvas below), so its
    // ink needs a way to catch up without a full reconstruction.
    function refreshInk() {
      if (opts.ink) return; // an explicit ink was requested — theme is not this orb's call
      ink = currentInk();
      buildStyles();
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      w = rect.width || canvas.width; h = rect.height || canvas.height;
      if (!w || !h) return false;
      // Capped at 1.5, not 2 — a soft particle cloud doesn't need full
      // Retina sharpness, and each particle's fill cost scales with its
      // rasterized pixel area, not just its count.
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = w / 2; cy = h / 2;
      R = Math.min(w, h) * 0.41;
      return true;
    }

    /** Re-point at a different (freshly re-rendered) canvas element without
     * losing any simulation state — the Home view's #grid gets replaced
     * wholesale on every render(), which destroys and recreates the canvas
     * element each time. Only the render target changes here; particle
     * positions, current state, and elapsed time all carry over untouched,
     * so nothing visibly resets when navigating back to Home. */
    function bind(newCanvas) {
      canvas = newCanvas;
      ctx = canvas.getContext('2d');
      w = 0; h = 0; // force a fresh resize() on the next draw
    }

    var TXr = 0, TYr = 0, TZr = 0, TAr = 0, TSr = 0, TDr = 0, TQr = 0, TPr = 0;

    function field(st, i, tm) {
      var rot, bx, by, bz, c, s, x, z;

      if (st === 'answering') {
        rot = 0;   // measured net tangential drift is 0 — it does not spin
        bx = o.LX[i]; by = o.LY[i]; bz = o.LZ[i];
        c = Math.cos(rot); s = Math.sin(rot);
        x = bx * c - bz * s; z = bx * s + bz * c;
        var wob = 0.026;
        TXr = x + fsin(tm * 4.45 + o.P1[i]) * fcos(tm * 3.14 + o.P2[i]) * wob;
        TYr = by + fsin(tm * 3.87 + o.P2[i]) * fcos(tm * 5.04 + o.P3[i]) * wob;
        TZr = z + fsin(tm * 5.18 + o.P3[i]) * fcos(tm * 3.43 + o.P1[i]) * wob;
        TAr = 0.52 + 0.48 * (0.5 + 0.5 * fsin(tm * 0.90 + o.P1[i] * 7.0));
        TSr = o.SZ[i] * 2.05;
        TDr = 0.62; TQr = 0.38; TPr = 0;
        return;
      }

      if (st === 'thinking') {
        rot = tm * 0.115;                       // ~55s per revolution; structure stays legible
        bx = o.TX[i]; by = o.TY[i]; bz = o.TZ[i];
        c = Math.cos(rot); s = Math.sin(rot);
        x = bx * c - bz * s; z = bx * s + bz * c;
        var micro = 0.002;
        TXr = x + fsin(tm * 0.9 + o.P1[i]) * micro;
        TYr = by + fsin(tm * 0.8 + o.P2[i]) * micro;
        TZr = z + fsin(tm * 1.1 + o.P3[i]) * micro;
        TAr = 1.0;
        TSr = 2.58;
        TDr = 0.10; TQr = 0.10; TPr = 1;
        return;
      }

      // listening — also the resting/idle look.
      rot = 0;   // measured net tangential drift 0
      bx = o.AX[i]; by = o.AY[i]; bz = o.AZ[i];
      c = Math.cos(rot); s = Math.sin(rot);
      x = bx * c - bz * s; z = bx * s + bz * c;
      var A = 0.42;
      var qx = x + A * curlX(x, by, z, tm);
      var qy = by + A * curlY(x, by, z, tm);
      var qz = z + A * curlZ(x, by, z, tm);
      var len = Math.sqrt(qx * qx + qy * qy + qz * qz) || 1;
      var rr = o.AR[i] * (1 + 0.03 * fsin(tm * 0.7 + o.P2[i]));
      TXr = qx / len * rr; TYr = qy / len * rr; TZr = qz / len * rr;
      TAr = 0.93 + 0.07 * fsin(tm * 3.70 + o.P1[i] * 0.6);   // ~1.7s density breathing
      TSr = (0.7 + o.KK[i] * 0.7) * 1.33;
      TDr = 0.50; TQr = 0.45; TPr = 0;
    }

    function setState(next) {
      if (next === state) return;
      for (var i = 0; i < N; i++) {
        o.fx[i] = o.px[i]; o.fy[i] = o.py[i]; o.fz[i] = o.pz[i];
        o.falpha[i] = o.alpha[i];
        // Arc control offset: transitions bow along a per-particle
        // direction so points travel curved paths, not straight lines.
        var a1 = o.P1[i] * 3.1, a2 = o.P2[i] * 2.7;
        o.ax[i] = Math.cos(a1) * Math.sin(a2);
        o.ay[i] = Math.sin(a1) * Math.sin(a2);
        o.az[i] = Math.cos(a2);
      }
      prevState = state; state = next; morph = 0;
    }

    function step(dt) {
      t += dt;
      shownEnergy += (energy - shownEnergy) * 0.06;
      if (morph < 1) morph = Math.min(1, morph + dt / MORPH_TIME);

      var nActive = COUNT[state];
      var burst = (prevState === 'thinking' && state === 'answering') ? 0.30 : 0.16;

      for (var i = 0; i < N; i++) {
        field(state, i, t);
        var tx = TXr, ty = TYr, tz = TZr;
        var ta = (i < nActive) ? TAr : 0;

        if (morph < 1) {
          var e = smoothstep(o.DL[i], o.DL[i] + 0.70, morph);
          var bow = fsin(Math.PI * e) * burst * (0.4 + o.KK[i]);
          o.px[i] = o.fx[i] + (tx - o.fx[i]) * e + o.ax[i] * bow;
          o.py[i] = o.fy[i] + (ty - o.fy[i]) * e + o.ay[i] * bow;
          o.pz[i] = o.fz[i] + (tz - o.fz[i]) * e + o.az[i] * bow;
          o.alpha[i] = o.falpha[i] + (ta - o.falpha[i]) * e;
        } else {
          o.px[i] = tx; o.py[i] = ty; o.pz[i] = tz;
          o.alpha[i] = ta;
        }
        var lag = 0.10;
        o.smul[i] += (TSr - o.smul[i]) * lag;
        o.dlo[i]  += (TDr - o.dlo[i]) * lag;
        o.sdep[i] += (TQr - o.sdep[i]) * lag;
        o.dstp[i] += (TPr - o.dstp[i]) * lag;
      }
    }

    function draw() {
      if (!w) { if (!resize()) return; }
      if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h); }
      else { ctx.clearRect(0, 0, w, h); }
      for (var k = 0; k < LEVELS; k++) bCnt[k] = 0;

      var tilt = -0.10, ct = Math.cos(tilt), st_ = Math.sin(tilt);

      for (var i = 0; i < N; i++) {
        var a = o.alpha[i];
        if (a <= 0.004) continue;

        var x = o.px[i], y = o.py[i], z = o.pz[i];
        var y2 = y * ct - z * st_, z2 = y * st_ + z * ct;
        var persp = 4.0 / Math.max(1.2, 4.0 - z2);
        var X = cx + x * R * persp;
        var Y = cy - y2 * R * persp;

        var depth = (z2 + 1) * 0.5;
        var dl = o.dlo[i];
        var ramp = dl + depth * (1 - dl);
        var stp = smoothstep(-0.12, 0.18, z2);
        var av = a * (ramp + (stp - ramp) * o.dstp[i]);
        var sd = o.sdep[i];
        var size = SIZE_SCALE * o.smul[i] * (1 - sd + depth * sd * 1.9) * (R / 205);

        av *= 0.85 + shownEnergy * 0.3;
        if (av <= 0.01) continue;
        if (av > 1) av = 1;

        var lvl = (av * LEVELS) | 0; if (lvl > LEVELS - 1) lvl = LEVELS - 1;
        var n = bCnt[lvl]++;
        bIdx[lvl][n] = i;
        sx[i] = X; sy[i] = Y; ss[i] = size < 0.4 ? 0.4 : size;
      }

      // One accumulated path + one fill() per alpha level, not one draw call
      // per particle. A separate fillRect() per particle measured fast in
      // isolated JS timing (performance.now() around step()+draw() alone)
      // but was still producing a ~21ms average / 66ms worst real
      // frame-to-frame gap in WebKit — confirmed live in the native app —
      // because each fillRect is its own paint/rasterize operation the
      // browser's render pipeline has to process after this function
      // already returned; that cost never shows up in a JS-side timer.
      // Batching thousands of rects (plus the few large circles) into one
      // path per level cuts LEVELS (14) fill() calls total instead of up to
      // N+14, which is what a canvas-heavy WebKit workload actually needs.
      for (var L = 0; L < LEVELS; L++) {
        var cnt = bCnt[L]; if (!cnt) continue;
        ctx.fillStyle = styles[L];
        var arr = bIdx[L];
        ctx.beginPath();
        for (var j = 0; j < cnt; j++) {
          var p = arr[j], s2 = ss[p];
          if (s2 > 2.8) {
            var r2 = s2 * 0.5;
            ctx.moveTo(sx[p] + r2, sy[p]);
            ctx.arc(sx[p], sy[p], r2, 0, Math.PI * 2);
          } else {
            ctx.rect(sx[p] - s2 * 0.5, sy[p] - s2 * 0.5, s2, s2);
          }
        }
        ctx.fill();
      }
    }

    return {
      resize: resize, step: step, draw: draw, bind: bind,
      setState: setState, getState: function () { return state; },
      setEnergy: function (v) { energy = v; },
      warm: function (steps, dt) { for (var i = 0; i < steps; i++) step(dt || 1 / 60); },
      refreshInk: refreshInk
    };
  }

  var boundCanvas = document.getElementById('brain');
  var orb = boundCanvas ? Orb(boundCanvas, { state: 'listening' }) : null;

  var stateEnergy = { listening: 0.5, thinking: 1, answering: 0.7 };
  var baseEnergy = stateEnergy.listening, pulse = 0;
  setBrainState = function (voiceState) {
    // idle uses the same resting look as listening — see field()'s own
    // "listening — also the resting/idle look" comment.
    var next = voiceState === 'thinking' ? 'thinking' : voiceState === 'speaking' ? 'answering' : 'listening';
    baseEnergy = stateEnergy[next];
    if (orb) orb.setState(next);
  };
  // A short-lived spike on top of voice energy, for background activity that
  // has nothing to do with the microphone (an autonomous tool call, the
  // scheduled briefing). Combined via max rather than replacing energy, so a
  // tool firing mid-speech adds to what's already showing instead of
  // cancelling it.
  pulseBrainActivity = function () { pulse = 1; };
  // Called by the theme toggle in mountSettings() — the orb is created once
  // and reused all session (see boundCanvas above), so switching themes
  // needs an explicit nudge rather than just re-reading data-theme on the
  // next construction, which may never happen.
  refreshBrainInk = function () { if (orb) orb.refreshInk(); };

  // Capped at 60fps, not throttled below it — this loop was dropped to
  // ~24fps earlier while chasing a "whole app feels laggy" report that kept
  // recurring no matter what got cut here (density, draw calls, then this
  // frame rate itself). That report's real cause turned out to be unrelated
  // entirely: the native app's microphone was cycling its recognition
  // session continuously, pegging a system speech service at ~30-60% CPU
  // for as long as it ran (see JarvisWindow.swift) — not this render loop.
  // With that fixed, there is no real reason left to hold the orb below a
  // full, smooth 60fps; the cap here just guards against double-firing on
  // 120Hz/ProMotion displays, where requestAnimationFrame itself runs at
  // twice this rate. Real elapsed time is still passed to step(), not a
  // fixed 1/60, so the simulation's own pacing stays correct regardless of
  // exactly when each frame lands.
  var FRAME_INTERVAL = 1000 / 60;
  var lastFrameAt = 0;

  function frame(now) {
    requestAnimationFrame(frame);
    if (now - lastFrameAt < FRAME_INTERVAL) return;
    var dt = lastFrameAt ? (now - lastFrameAt) / 1000 : 1 / 60;
    lastFrameAt = now;

    // The canvas only exists on the Home view, and #grid gets replaced
    // wholesale on every render() — re-acquire and rebind whenever the
    // element currently in the DOM isn't the one the orb is drawing to.
    var current = document.getElementById('brain');
    if (!current) return;
    if (current !== boundCanvas) {
      boundCanvas = current;
      if (orb) orb.bind(boundCanvas); else orb = Orb(boundCanvas, { state: 'listening' });
    }

    pulse *= 0.94;
    orb.setEnergy(Math.max(baseEnergy, pulse));
    orb.step(Math.min(dt, 0.1));
    orb.draw();
  }
  frame(performance.now());
})();
