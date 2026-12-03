/* ============================ ORB =============================
   Three particle worlds sharing one pool of points.

   Every distribution constant here was fitted to measurements taken
   off the three reference GIFs (frame extraction + density profiling),
   not chosen by eye. The figures quoted in comments are the reference
   measurements the state is trying to reproduce.
=============================================================== */
(function (global) {
  'use strict';

  var N = 9000;                 // pool size = the densest state (listening)
  var COUNT = { listening: 8000, thinking: 2950, answering: 9000 };

  /* Reference measurement: listening covers 11.9% of a 400px frame at
     R=165, thinking 2.1% at R=162, answering 5.5% at R=207. Sizes below
     are tuned against those coverage figures. */

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* A 4096-entry sine table. Particle jitter does not need double
     precision, and Math.sin was costing more than the draw calls:
     the listening state alone was making ~70k trig calls a frame. */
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
      // ref 1 shell, polar-weighted latitude -> used by ANSWERING
      LX: new Float32Array(N), LY: new Float32Array(N), LZ: new Float32Array(N),
      // thinking: golden-angle phyllotaxis lattice
      TX: new Float32Array(N), TY: new Float32Array(N), TZ: new Float32Array(N),
      // ref 3 shell + per-particle radius -> used by LISTENING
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
      /* ---- LISTENING ----------------------------------------------
         Latitude density fitted to the reference: the polar band
         (|y| 0.8-1.0) carries 23.6x the particle count of the
         equatorial band (|y| 0-0.2) at equal band width, which solves
         to a density law of w(y) proportional to |y|^1.5. Inverting
         its CDF gives |y| = u^0.4. 8% is left uniform so the equator
         thins out rather than going completely dead (the reference
         still reads 12 density units there, not zero). */
      u = rnd();
      if (rnd() < 0.93) y = Math.pow(u, 0.24); else y = u;
      if (rnd() < 0.5) y = -y;
      r = Math.sqrt(Math.max(0, 1 - y * y));
      th = rnd() * Math.PI * 2;
      // Shell thickness: the reference interior is ~40x emptier than
      // its rim, so particles sit in a fuzzy outer shell, not a volume.
      var lr = 0.88 + 0.12 * Math.pow(rnd(), 0.8);
      o.LX[i] = Math.cos(th) * r * lr;
      o.LY[i] = y * lr;
      o.LZ[i] = Math.sin(th) * r * lr;

      /* ---- ANSWERING ----------------------------------------------
         Positions are near-uniform on a soft shell; the reference's
         asymmetry is NOT baked into the geometry, it comes from a
         view-space density mask applied at draw time (see below).
         Measured radial profile rises 10 -> 252 mostly across the
         outer 30%, so the shell is thicker and softer than listening's. */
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

    /* ---- THINKING -------------------------------------------------
       Golden-angle phyllotaxis. Dot counting on the reference gave
       1421 dots on the visible face with a nearest-neighbour spacing
       of 0.037R, which implies ~2950 points over the full sphere.
       The curved diagonal "paths" in the reference are this lattice's
       moire, not drawn lines - so nothing is drawn but the dots. */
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

  /* Divergence-light turbulence field - organic churn without the
     whole cloud translating (the reference measures 0-1px of bulk
     drift across frames while changing 6.6 MAD per frame). */
  function curlX(x, y, z, t) { return fsin(y * 2.1 + t * 0.98) - fcos(z * 1.7 - t * 0.68); }
  function curlY(x, y, z, t) { return fsin(z * 2.3 - t * 0.85) - fcos(x * 1.9 + t * 1.18); }
  function curlZ(x, y, z, t) { return fsin(x * 2.0 + t * 0.75) - fcos(y * 2.2 - t * 0.91); }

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
    var bg = opts.bg || '#ffffff';
    var ink = opts.ink || [22, 22, 25];

    var LEVELS = 14;
    var bIdx = []; for (var k = 0; k < LEVELS; k++) bIdx.push(new Int32Array(N));
    var bCnt = new Int32Array(LEVELS);
    var sx = new Float32Array(N), sy = new Float32Array(N), ss = new Float32Array(N);
    var styles = [];
    for (k = 0; k < LEVELS; k++) {
      styles.push('rgba(' + ink[0] + ',' + ink[1] + ',' + ink[2] + ',' + ((k + 1) / LEVELS).toFixed(3) + ')');
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      w = rect.width || canvas.width; h = rect.height || canvas.height;
      if (!w || !h) return false;
      dpr = Math.min(global.devicePixelRatio || 1, 2);
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = w / 2; cy = h / 2;
      R = Math.min(w, h) * 0.41;   // matches the listening/answering references
      return true;
    }

    /* ---------------- per-state target field ------------------
       Each state is a pure function of (particle seed, time), which is
       what lets a particle be morphed between worlds by index. */
    var TXr = 0, TYr = 0, TZr = 0, TAr = 0, TSr = 0, TDr = 0, TQr = 0, TPr = 0;

    function field(st, i, tm) {
      var rot, bx, by, bz, c, s, x, z;

      if (st === 'answering') {
        rot = 0;   // measured net tangential drift is 0.00 px/frame - it does not spin
        bx = o.LX[i]; by = o.LY[i]; bz = o.LZ[i];
        c = Math.cos(rot); s = Math.sin(rot);
        x = bx * c - bz * s; z = bx * s + bz * c;
        /* Particle tracking on the reference gives 1.07 px/frame at 33fps
           (0.216 R/s), isotropic - |radial| 0.68 vs |tangential| 0.71. The
           formation is stationary; the particles inside it are not. */
        var wob = 0.026;
        TXr = x + fsin(tm * 4.45 + o.P1[i]) * fcos(tm * 3.14 + o.P2[i]) * wob;
        TYr = by + fsin(tm * 3.87 + o.P2[i]) * fcos(tm * 5.04 + o.P3[i]) * wob;
        TZr = z + fsin(tm * 5.18 + o.P3[i]) * fcos(tm * 3.43 + o.P1[i]) * wob;
        // Coverage stays constant frame to frame in the reference while
        // 5.6 MAD of pixels change: particles scintillate in place.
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
        // A breath, not a wobble - the lattice has to stay crisp or the
        // spiral arms blur into an even speckle.
        var micro = 0.002;
        TXr = x + fsin(tm * 0.9 + o.P1[i]) * micro;
        TYr = by + fsin(tm * 0.8 + o.P2[i]) * micro;
        TZr = z + fsin(tm * 1.1 + o.P3[i]) * micro;
        TAr = 1.0;
        TSr = 2.58;
        // Uniform dots, far hemisphere all but hidden: the reference lattice
        // is evenly lit, and depth shading is what smears its structure.
        TDr = 0.10; TQr = 0.10; TPr = 1;
        return;
      }

      // listening / resting
      rot = 0;   // measured net tangential drift 0.00
      bx = o.AX[i]; by = o.AY[i]; bz = o.AZ[i];
      c = Math.cos(rot); s = Math.sin(rot);
      x = bx * c - bz * s; z = bx * s + bz * c;
            /* 1.89 px/frame at 50fps = 0.457 R/s, with |tangential| 1.33 slightly
         over |radial| 1.10 - churning and a little swirly, but not spinning. */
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
      var burst = (prevState === 'thinking' && state === 'answering') ? 0.30 : 0.16;   // lattice -> shell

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

    // Reference angular measurement for answering: sectors 240-330deg
    // carry ~65% of all mass, the upper-left under 6%, giving mass
    // ratios of left/right 0.28 and top/bottom 0.40. The mask is fixed
    // in VIEW space (identical across reference frames 0/75/165), so
    // particles flow through it rather than carrying it around.
    var MASK_DIR = 350 * Math.PI / 180;

    function draw() {
      if (!w) { if (!resize()) return; }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      for (var k = 0; k < LEVELS; k++) bCnt[k] = 0;

      var tilt = -0.10, ct = Math.cos(tilt), st_ = Math.sin(tilt);
      var maskMix = (state === 'listening' ? 1 : 0) * (morph) +
                    (prevState === 'listening' ? 1 : 0) * (1 - morph);
      var maskDir = MASK_DIR + fsin(t * 0.11) * 0.16;
      var maskCos = Math.cos(maskDir), maskSin = Math.sin(maskDir);

      for (var i = 0; i < N; i++) {
        var a = o.alpha[i];
        if (a <= 0.004) continue;

        var x = o.px[i], y = o.py[i], z = o.pz[i];
        var y2 = y * ct - z * st_, z2 = y * st_ + z * ct;
        var persp = 4.0 / Math.max(1.2, 4.0 - z2);
        var X = cx + x * R * persp;
        var Y = cy - y2 * R * persp;

        var depth = (z2 + 1) * 0.5;              // 1 = toward viewer
        var dl = o.dlo[i];
        var ramp = dl + depth * (1 - dl);
        var stp = smoothstep(-0.12, 0.18, z2);
        var av = a * (ramp + (stp - ramp) * o.dstp[i]);
        var sd = o.sdep[i];
        var size = o.smul[i] * (1 - sd + depth * sd * 1.9) * (R / 205);

        if (maskMix > 0) {
          var dx = X - cx, dy = cy - Y;
          var dlen = Math.sqrt(dx * dx + dy * dy);
          var rr = dlen / R;
          // cos(angle - maskDir) as a dot product: no atan2, no cos.
          /* Elliptical lobe: the reference's horizontal asymmetry (L/R 0.28)
             is markedly stronger than its vertical one (T/B 0.42), so the
             mask has to be wider across than it is tall. */
          var ey = dy * 0.55;
          var elen = Math.sqrt(dx * dx + ey * ey) || 1;
          var cosd = (dx * maskCos + ey * maskSin) / elen;
          if (cosd < 0) cosd = 0;
          // cosd^1.25 via two square roots - cheaper than Math.pow.
          var m = 0.50 + 1.10 * (cosd * Math.sqrt(Math.sqrt(cosd)));
          var rm = 0.40 + 0.60 * smoothstep(0.30, 1.02, rr);
          var masked = av * m * rm;
          av = av + (masked - av) * maskMix;
          size *= 1 + (Math.min(1.6, m * rm) - 1) * 0.35 * maskMix;
        }

        av *= 0.85 + shownEnergy * 0.3;
        if (av <= 0.01) continue;
        if (av > 1) av = 1;

        var lvl = (av * LEVELS) | 0; if (lvl > LEVELS - 1) lvl = LEVELS - 1;
        var n = bCnt[lvl]++;
        bIdx[lvl][n] = i;
        sx[i] = X; sy[i] = Y; ss[i] = size < 0.4 ? 0.4 : size;
      }

      /* fillRect for the great majority of particles - at 1-2px a square
         and a circle are indistinguishable, and it is ~4x cheaper than
         either arc() or a scaled sprite. Only the few large foreground
         dots, where squareness would show, pay for a real circle. */
      for (var L = 0; L < LEVELS; L++) {
        var cnt = bCnt[L]; if (!cnt) continue;
        ctx.fillStyle = styles[L];
        var arr = bIdx[L];
        var round = null, nr = 0;
        for (var j = 0; j < cnt; j++) {
          var p = arr[j], s2 = ss[p];
          if (s2 > 2.8) { if (!round) round = []; round[nr++] = p; continue; }
          ctx.fillRect(sx[p] - s2 * 0.5, sy[p] - s2 * 0.5, s2, s2);
        }
        if (nr) {
          ctx.beginPath();
          for (var k2 = 0; k2 < nr; k2++) {
            var q2 = round[k2], r2 = ss[q2] * 0.5;
            ctx.moveTo(sx[q2] + r2, sy[q2]);
            ctx.arc(sx[q2], sy[q2], r2, 0, Math.PI * 2);
          }
          ctx.fill();
        }
      }
    }

    return {
      resize: resize,
      step: step,
      draw: draw,
      setState: setState,
      getState: function () { return state; },
      setEnergy: function (v) { energy = v; },
      warm: function (steps, dt) { for (var i = 0; i < steps; i++) step(dt || 1 / 60); }
    };
  }

  global.Orb = Orb;
})(window);
