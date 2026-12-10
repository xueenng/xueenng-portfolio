/* ============================================================
   Project proofs (CR052): a 3-5 second self-playing animation per
   project that shows what the project does, drawn over its existing
   painting. Keyed by project id so every place a project appears can
   reuse the same proof (Selected work now; the map, the list and the
   Toolbox in later phases).

   PORTFOLIO_PROOFS.mount(host, id, opts) builds the proof inside host and
   returns { play, stop, showResult, destroy, el, dur } or null for an
   unknown id. A mounted proof never starts itself: the caller decides when
   it plays. opts.reduced forces the still result frame; opts.onCycle(proof)
   runs after each full loop plus its hold on the result.
   Colours live in css/proofs.css (custom properties), so a theme switch
   needs no restart. While the page is hidden every playing proof pauses.
   ============================================================ */
(function () {
  "use strict";

  var HOLD = 900;   // ms the result frame stays up before the loop restarts
  var playing = [];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function ease(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  function show(node, on) { node.style.opacity = on ? 1 : 0; }

  /* ---- Document Mill: an order is captured, read, checked against QNE,
     renamed and filed. 4.6 s; the stage names match the workbench plates. ---- */
  var MILL_END = "DO-88101 Southern Mock Construction.pdf";
  function buildMill(root) {
    root.classList.add("pf-mill");
    var art = el("div", "pf-art");
    art.setAttribute("role", "img");
    art.setAttribute("aria-label", "Animation: a delivery order is read, checked against QNE, renamed and filed in a drawer.");
    var drawer = el("div", "pf-m-drawer");
    var sheet = el("div", "pf-m-sheet");
    var title = el("div", "pf-m-title", "DO_88101.pdf");
    sheet.appendChild(title);
    [100, 80, 100, 60, 100, 70].forEach(function (w) {
      var line = el("i");
      line.style.width = w + "%";
      sheet.appendChild(line);
    });
    var scan = el("div", "pf-m-scan");
    var screen = el("div", "pf-m-screen");
    var lines = ["29 fields read", "QNE: customer ✓", "QNE: project ✓", "Renamed ✓"].map(function (t) {
      var d = el("div", null, t);
      screen.appendChild(d);
      return d;
    });
    var light = el("div", "pf-m-light");
    var flyer = el("div", "pf-m-flyer");
    [drawer, sheet, scan, screen, light, flyer].forEach(function (n) { art.appendChild(n); });
    var stages = el("div", "pf-stages");
    stages.setAttribute("aria-hidden", "true");
    var plates = ["Capture", "Understand", "Enrich", "Deliver"].map(function (t) {
      var s = el("div", "pf-stage", t);
      stages.appendChild(s);
      return s;
    });
    root.appendChild(art);
    root.appendChild(stages);

    function draw(ms) {
      // Capture 0-700: the sheet slides onto the clipboard
      var k = ease(seg(ms, 0, 700));
      sheet.style.opacity = ms < 3300 ? 1 : 1 - seg(ms, 3300, 3500);
      sheet.style.transform = "translateY(" + ((1 - k) * -120).toFixed(1) + "%) rotate(" + ((1 - k) * -4).toFixed(2) + "deg)";
      title.textContent = ms < 2700 ? "DO_88101.pdf" : MILL_END;
      // Understand 700-1700: a scan line sweeps the sheet, the fields are read
      var sk = seg(ms, 750, 1650);
      scan.style.opacity = sk > 0 && sk < 1 ? 1 : 0;
      scan.style.top = (19 + sk * 55).toFixed(1) + "%";
      show(lines[0], ms > 1650);
      // Enrich 1700-2700: QNE checks tick on the screen, the lamp goes green
      show(lines[1], ms > 2050);
      show(lines[2], ms > 2400);
      show(light, ms > 2400);
      // Deliver 2700-3900: renamed, then flies into the top drawer
      show(lines[3], ms > 2750);
      var fk = ease(seg(ms, 3300, 3900));
      show(flyer, ms > 3300 && ms < 3900);
      flyer.style.left = (40 - fk * 28).toFixed(1) + "%";
      flyer.style.top = (40 - fk * 12).toFixed(1) + "%";
      flyer.style.transform = "scale(" + (1 - fk * 0.4).toFixed(3) + ")";
      drawer.textContent = MILL_END;
      show(drawer, ms > 3850);
      var at = ms < 700 ? 0 : ms < 1700 ? 1 : ms < 2700 ? 2 : 3;
      var finished = ms >= 3900;
      plates.forEach(function (s, j) {
        s.classList.toggle("on", j === at && !finished);
        s.classList.toggle("done", j < at || finished);
      });
    }
    return { dur: 4600, draw: draw };
  }

  /* ---- Kellie's Castle: the candle lights and the hidden ink appears on
     the diary page - the game's real first clue, with ONE glowing. 4.0 s ---- */
  var CASTLE_INK = ["Amidst dreams of grandeur, only ", "ONE", " tower rose tall, standing against the sky."];
  function buildCastle(root) {
    root.classList.add("pf-castle");
    var art = el("div", "pf-art");
    art.setAttribute("role", "img");
    art.setAttribute("aria-label", "Animation: a candle lights and hidden ink appears on the diary page.");
    var dark = el("div", "pf-c-dark");
    var glow = el("div", "pf-c-glow");
    var candle = el("div", "pf-c-candle");
    var flame = el("div", "pf-c-flame");
    var ink = el("div", "pf-c-ink");
    var one = el("b", null, CASTLE_INK[1]);
    ink.appendChild(document.createTextNode(CASTLE_INK[0]));
    ink.appendChild(one);
    ink.appendChild(document.createTextNode(CASTLE_INK[2]));
    [dark, glow, candle, flame, ink].forEach(function (n) { art.appendChild(n); });
    root.appendChild(art);

    function draw(ms) {
      var lit = seg(ms, 300, 900);
      flame.style.opacity = lit.toFixed(3);
      flame.style.transform = "scaleY(" + (0.6 + lit * 0.4 + Math.sin(ms / 90) * 0.06 * lit).toFixed(3) + ")";
      glow.style.opacity = lit.toFixed(3);
      dark.style.opacity = (1 - lit * 0.55).toFixed(3);
      var ik = seg(ms, 1000, 2600);
      ink.style.opacity = ik.toFixed(3);
      ink.style.filter = "blur(" + ((1 - ik) * 3).toFixed(2) + "px)";
      one.classList.toggle("glow", ms > 2700);
    }
    return { dur: 4000, draw: draw };
  }

  var BUILDERS = { "do-pipeline": buildMill, "vr-escape-room": buildCastle };

  function prefersReduced() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function mount(host, id, opts) {
    var build = BUILDERS[id];
    if (!host || !build) return null;
    opts = opts || {};
    var root = el("div", "pf");
    root.setAttribute("data-proof", id);
    var spec = build(root);
    host.appendChild(root);
    var raf = 0, t0 = 0, pausedAt = -1, on = false, dead = false;

    function frame(now) {
      if (!on || pausedAt >= 0) return;
      var ms = now - t0;
      if (ms >= spec.dur + HOLD) {
        t0 = now;
        ms = 0;
        if (opts.onCycle) opts.onCycle(proof);
        if (!on) return;            // the caller handed the turn on
      }
      spec.draw(Math.min(ms, spec.dur));
      raf = requestAnimationFrame(frame);
    }
    var proof = {
      el: root,
      dur: spec.dur,
      play: function () {
        if (dead || on) return;
        if (opts.reduced || prefersReduced()) { proof.showResult(); return; }
        on = true;
        pausedAt = -1;
        t0 = performance.now();
        spec.draw(0);
        if (playing.indexOf(proof) < 0) playing.push(proof);
        if (document.hidden) { pausedAt = 0; return; }
        raf = requestAnimationFrame(frame);
      },
      stop: function () {
        on = false;
        pausedAt = -1;
        cancelAnimationFrame(raf);
        var i = playing.indexOf(proof);
        if (i >= 0) playing.splice(i, 1);
      },
      showResult: function () { if (!dead) spec.draw(spec.dur); },
      destroy: function () {
        proof.stop();
        dead = true;
        if (root.parentNode) root.parentNode.removeChild(root);
      },
      isPlaying: function () { return on; },
      _pause: function () {
        if (!on || pausedAt >= 0) return;
        pausedAt = performance.now() - t0;
        cancelAnimationFrame(raf);
      },
      _resume: function () {
        if (!on || pausedAt < 0) return;
        t0 = performance.now() - pausedAt;
        pausedAt = -1;
        raf = requestAnimationFrame(frame);
      }
    };
    proof.showResult();
    return proof;
  }

  document.addEventListener("visibilitychange", function () {
    playing.slice().forEach(function (p) { if (document.hidden) p._pause(); else p._resume(); });
  });

  window.PORTFOLIO_PROOFS = {
    mount: mount,
    has: function (id) { return Object.prototype.hasOwnProperty.call(BUILDERS, id); }
  };
})();
