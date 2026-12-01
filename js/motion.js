/**
 * CodeLink — 3D motion (dependency-free)
 *
 * Three pieces, all vanilla canvas/CSS — no external library:
 *  1. Hero: a real-time 3D particle field drawn on <canvas> with manual
 *     perspective projection (drifting points + connecting lines, a rotating
 *     orange octahedron and a wireframe cube), reacting to the mouse.
 *     The logo floats and tilts in 3D (CSS) and the hero copy enters
 *     with a 3D reveal.
 *  2. Scroll reveal: every `.reveal` section unfolds in 3D when it enters
 *     the viewport (IntersectionObserver, staggered per group).
 *  3. Card tilt: service and FAQ cards tilt toward the pointer with a
 *     light glare that follows the cursor (fine pointers only).
 *
 * Performance + accessibility:
 *  - Fewer particles on small screens, devicePixelRatio capped at 1.75.
 *  - The animation pauses when the hero leaves the viewport
 *    (IntersectionObserver) and when the tab is hidden.
 *  - Under prefers-reduced-motion everything is static: one still frame is
 *    drawn, reveals show immediately, tilt is off (the CSS also disables
 *    animations/transitions there).
 *  - The reveal's hidden state is gated behind the `anim` class added by a
 *    tiny script in <head>, so with JavaScript off all content stays visible.
 */

'use strict';

/* ================= 3D motion ================= */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ----- Scroll reveal: sections unfold in 3D ----- */
  var revealEls = document.querySelectorAll('.reveal');
  var counts = [];
  function countFor(parent) {
    for (var i = 0; i < counts.length; i++) {
      if (counts[i].p === parent) { counts[i].n += 1; return counts[i].n; }
    }
    counts.push({ p: parent, n: 0 });
    return 0;
  }
  for (var r = 0; r < revealEls.length; r++) {
    var idx = countFor(revealEls[r].parentNode);
    revealEls[r].style.setProperty('--rd', Math.min(idx * 90, 360) + 'ms');
  }
  function markIn(el) {
    el.classList.add('in');
    setTimeout(function () {
      el.classList.add('tilt-ready');
      el.style.removeProperty('--rd');
    }, 950);
  }
  if (reduced || !('IntersectionObserver' in window)) {
    for (var a = 0; a < revealEls.length; a++) markIn(revealEls[a]);
  } else {
    var revealIO = new IntersectionObserver(function (entries) {
      for (var e = 0; e < entries.length; e++) {
        if (entries[e].isIntersecting) {
          markIn(entries[e].target);
          revealIO.unobserve(entries[e].target);
        }
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    for (var b = 0; b < revealEls.length; b++) revealIO.observe(revealEls[b]);
  }

  /* ----- Card tilt with light glare (desktop pointers only) ----- */
  if (finePointer && !reduced) {
    var tiltEls = document.querySelectorAll('.service');
    for (var t = 0; t < tiltEls.length; t++) {
      (function (el) {
        el.addEventListener('pointermove', function (ev) {
          var rect = el.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          var px = (ev.clientX - rect.left) / rect.width;
          var py = (ev.clientY - rect.top) / rect.height;
          el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
          el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
          el.style.transform = 'perspective(950px) rotateX(' + ((0.5 - py) * 7).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * 9).toFixed(2) + 'deg) translateY(-3px)';
          el.classList.add('is-tilting');
        });
        el.addEventListener('pointerleave', function () {
          el.style.transform = '';
          el.classList.remove('is-tilting');
        });
      })(tiltEls[t]);
    }
  }

  /* ----- Hero: real-time 3D particle field + wireframe shapes ----- */
  var canvas = document.getElementById('heroCanvas');
  var heroTilt = document.getElementById('heroTilt');
  var heroCopy = document.getElementById('heroCopy');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var hero = canvas.parentNode;
  var W = 0, H = 0, points = [];
  var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  var running = false, heroVisible = true, rafId = null;
  var tmx = 0, tmy = 0, mx = 0, my = 0;

  function rand(min, max) { return min + Math.random() * (max - min); }

  function buildPoints() {
    var n = W < 640 ? 40 : (W < 1024 ? 62 : 84);
    if (points.length === n) return; // keep the field stable on height-only changes
    points = [];
    for (var i = 0; i < n; i++) {
      points.push({ x: rand(-1.6, 1.6), y: rand(-1.0, 1.0), z: rand(-1, 1), o: Math.random() < 0.3 });
    }
  }

  function project(x, y, z, ax, ay) {
    var cy = Math.cos(ay), sy = Math.sin(ay);
    var cx = Math.cos(ax), sx = Math.sin(ax);
    var x1 = x * cy + z * sy;
    var z1 = -x * sy + z * cy;
    var y2 = y * cx - z1 * sx;
    var z2 = y * sx + z1 * cx;
    var p = 3.4 / (3.4 - z2);
    var unit = Math.min(W, H) * 0.5;
    return { x: W / 2 + x1 * unit * p, y: H / 2 + y2 * unit * p, p: p };
  }

  var OCTA = {
    c: [1.18, 0.02, -0.15], s: 0.52, col: '242,153,74', alpha: 0.5, dots: true,
    v: [[0, -1, 0], [0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]],
    e: [[0, 2], [0, 4], [0, 3], [0, 5], [1, 2], [1, 4], [1, 3], [1, 5], [2, 4], [4, 3], [3, 5], [5, 2]]
  };
  var CUBE = {
    c: [-1.45, -0.55, -0.3], s: 0.26, col: '255,255,255', alpha: 0.16, dots: false,
    v: [[-1, -1, -1], [1, -1, -1], [-1, 1, -1], [1, 1, -1], [-1, -1, 1], [1, -1, 1], [-1, 1, 1], [1, 1, 1]],
    e: [[0, 1], [1, 3], [3, 2], [2, 0], [4, 5], [5, 7], [7, 6], [6, 4], [0, 4], [1, 5], [2, 6], [3, 7]]
  };

  function drawShape(sh, ax, ay) {
    var pts = [];
    for (var i = 0; i < sh.v.length; i++) {
      pts.push(project(
        sh.c[0] + sh.v[i][0] * sh.s,
        sh.c[1] + sh.v[i][1] * sh.s,
        sh.c[2] + sh.v[i][2] * sh.s, ax, ay));
    }
    ctx.beginPath();
    for (var j = 0; j < sh.e.length; j++) {
      var p1 = pts[sh.e[j][0]], p2 = pts[sh.e[j][1]];
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
    }
    ctx.strokeStyle = 'rgba(' + sh.col + ',' + sh.alpha + ')';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    if (sh.dots) {
      ctx.fillStyle = 'rgba(' + sh.col + ',0.9)';
      for (var k = 0; k < pts.length; k++) {
        ctx.beginPath();
        ctx.arc(pts[k].x, pts[k].y, 2 * pts[k].p, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function draw(ax, ay) {
    ctx.clearRect(0, 0, W, H);
    var proj = [];
    for (var i = 0; i < points.length; i++) {
      proj.push(project(points[i].x, points[i].y, points[i].z, ax, ay));
    }
    ctx.lineWidth = 1;
    for (var a = 0; a < points.length; a++) {
      for (var b = a + 1; b < points.length; b++) {
        var dx = points[a].x - points[b].x;
        var dy = points[a].y - points[b].y;
        var dz = points[a].z - points[b].z;
        var d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < 0.34) {
          var al = (1 - Math.sqrt(d2) / 0.58) * 0.16;
          ctx.strokeStyle = 'rgba(160,185,230,' + al.toFixed(3) + ')';
          ctx.beginPath();
          ctx.moveTo(proj[a].x, proj[a].y);
          ctx.lineTo(proj[b].x, proj[b].y);
          ctx.stroke();
        }
      }
    }
    for (var c = 0; c < points.length; c++) {
      var pt = points[c], pp = proj[c];
      var alpha = Math.min(0.95, pp.p * (pt.o ? 0.6 : 0.38));
      ctx.fillStyle = pt.o
        ? 'rgba(242,153,74,' + alpha.toFixed(3) + ')'
        : 'rgba(255,255,255,' + alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(pp.x, pp.y, (pt.o ? 2.1 : 1.5) * pp.p, 0, Math.PI * 2);
      ctx.fill();
    }
    drawShape(CUBE, ax, ay);
    drawShape(OCTA, ax, ay);
  }

  function frame(ts) {
    if (!running) return;
    mx += (tmx - mx) * 0.045;
    my += (tmy - my) * 0.045;
    var ay = ts * 0.00011 + mx * 0.4;
    var ax = Math.sin(ts * 0.00023) * 0.14 + my * 0.3;
    draw(ax, ay);
    if (heroTilt) {
      if (finePointer) {
        heroTilt.style.transform = 'rotateX(' + (-my * 8).toFixed(2) + 'deg) rotateY(' + (mx * 10).toFixed(2) + 'deg)';
      } else {
        heroTilt.style.transform = 'rotateX(' + (Math.sin(ts * 0.0004) * 3).toFixed(2) + 'deg) rotateY(' + (Math.sin(ts * 0.0003) * 4).toFixed(2) + 'deg)';
      }
    }
    if (heroCopy && finePointer) {
      heroCopy.style.transform = 'translate3d(' + (-mx * 7).toFixed(1) + 'px,' + (-my * 5).toFixed(1) + 'px,0)';
    }
    rafId = requestAnimationFrame(frame);
  }
  function start() {
    if (running || reduced) return;
    running = true;
    rafId = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
  }

  function resize() {
    var rect = hero.getBoundingClientRect();
    var w = rect.width, h = rect.height;
    if (!w || !h) return;
    if (Math.abs(w - W) < 0.5 && Math.abs(h - H) < 0.5) return;
    W = w;
    H = h;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildPoints();
    // Repaint immediately so a resized canvas is never blank or stretched,
    // even while the animation is paused (reduced motion / off-screen).
    draw(reduced ? 0.35 : (performance.now() * 0.00011), reduced ? 0.6 : 0);
  }

  if (finePointer) {
    hero.addEventListener('pointermove', function (ev) {
      var rect = hero.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      tmx = ((ev.clientX - rect.left) / rect.width - 0.5) * 2;
      tmy = ((ev.clientY - rect.top) / rect.height - 0.5) * 2;
    });
    hero.addEventListener('pointerleave', function () { tmx = 0; tmy = 0; });
  }

  if ('IntersectionObserver' in window) {
    var heroIO = new IntersectionObserver(function (entries) {
      heroVisible = entries[0].isIntersecting;
      if (heroVisible && !document.hidden) start(); else stop();
    }, { threshold: 0.02 });
    heroIO.observe(hero);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else if (heroVisible) start();
  });
  // The hero's height changes after load (web fonts, logo image, EN/AR text
  // length), not only on window resize, so observe the element itself.
  if ('ResizeObserver' in window) {
    var resizeRaf = null;
    new ResizeObserver(function () {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(resize);
    }).observe(hero);
  } else {
    window.addEventListener('resize', resize);
  }

  resize();
  if (!reduced) start();
})();