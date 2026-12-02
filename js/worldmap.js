/* ============================================================
   worldmap.js - map mode: the same valley, explorable.
   One painted SVG valley where every project is a place: the
   castle on the hill is the FYP (clicking it enters kellie.html),
   the works district runs the mills and towers, the school
   quarter holds the academic projects - and the binary search
   tree is, of course, an actual tree.
   Entry: the "Explore the valley" signpost (hero) or #map, both
   of which now open the All Projects destination on its Map view -
   this file registers itself as that view and paints into the
   shell's .pj-stage. Same data as the scroll site
   (PORTFOLIO_APP.content); clicking a building opens the shared
   project scroll (js/proj-scroll.js), which mounts the exhibits.
   Layout lives HERE (presentation), keyed by project id -
   projects without a place are seated along the south meadow.
   The camera is clamped inside WORLD so the page background can
   never show; WASD / arrow keys walk Suu around the valley.
   ============================================================ */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- where everything lives (id -> place) ----------
     The stall / exchange house / tavern / warehouse row steps by about
     (+215, -65) a building, so it reads as ONE line receding up the valley
     rather than as four places that happen to be near each other.
     The Document Mill sits 56 higher than its blueprint spot for one reason:
     at 886 its label lands squarely on the Exchange House's roof. It still
     stands beside the water, and on firmer ground than before - its footprint
     straddled the bank. Move it back down and that label collides again. */
  /* Projects that have no painted building yet (none since the Counting House). */
  var UNMAPPED = {};

  /* Owner-tuned placements from the admin scene editor (scene "valley", Spec B):
     js/scene-layout.js may carry "<project id>.x" / ".y" in the same world units
     as LAYOUT. Read every placement through here, never LAYOUT directly, or a
     saved move shows in one place and not another. */
  function layoutOf(id) {
    var L = LAYOUT[id];
    if (!L) return L;
    var o = (window.SCENE_LAYOUT && window.SCENE_LAYOUT.valley) || {};
    var x = o[id + ".x"], y = o[id + ".y"];
    if (typeof x !== "number" && typeof y !== "number") return L;
    return { x: typeof x === "number" ? x : L.x, y: typeof y === "number" ? y : L.y,
             kind: L.kind, label: L.label };
  }

  var LAYOUT = {
    "vr-escape-room":             { x: 3068, y: 1055, kind: "castle",  label: "Kellie's Castle" },
    "do-pipeline":                { x: 1665, y: 830,  kind: "mill",    label: "Document Mill" },
    "forex-sync":                 { x: 1767, y: 1022,  kind: "kiosk",   label: "Exchange House" },
    "notify-hub":                 { x: 2649, y: 872,  kind: "post",    label: "Post Office" },
    "ssrs-monitor":               { x: 932,  y: 890,  kind: "tower",   label: "Watchtower" },
    "ops-portal":                 { x: 2579, y: 1659, kind: "hall",    label: "Town Hall" },
    "work-record":                { x: 1212, y: 1280, kind: "print",   label: "Print Shop" },
    "student-routine-organizer":  { x: 2175, y: 1209, kind: "school",  label: "Schoolhouse" },
    "mindharmony":                { x: 1438, y: 745,  kind: "pavilion", label: "Calm Garden" },
    "ai-waste-sorting":           { x: 1098, y: 925,  kind: "shed",    label: "Sorting Shed" },
    "ar-fire-extinguisher":       { x: 2813, y: 1364, kind: "fire",    label: "Fire Station" },
    "vr-fire-extinguisher":       { x: 3089, y: 1477, kind: "drill",   label: "Drill Tower" },
    "math-adventure":             { x: 2600, y: 1055, kind: "tent",    label: "Number Tent" },
    "stock-management":           { x: 2181, y: 874,  kind: "barn",    label: "Warehouse" },
    "fruit-stall-inventory":      { x: 1539, y: 1072, kind: "stall",   label: "Fruit Stall" },
    "food-ordering":              { x: 1973, y: 938,  kind: "tavern",  label: "Tavern" },
    "library-student-management": { x: 2466, y: 1238, kind: "library", label: "Library" },
    "student-record-bst":         { x: 1013, y: 1139, kind: "tree",    label: "The Sorting Tree" },
    "fifo-costing":               { x: 2420, y: 880,  kind: "counting", label: "Counting House" }
  };

  /* ---------- free flight ----------
     Flight used to be three stacked CSS keyframe loops: a traverse, a sine bob,
     and a bank that followed the bob. That is periodic BY CONSTRUCTION - watch
     one bird for a minute and the loop shows, which is exactly what reads as
     "flying in a sine". No arrangement of keyframes fixes it, because a
     keyframe animation is a closed path by definition.

     So the path is now integrated per frame from a steering model instead. The
     WING stays a CSS frame loop, because a wingbeat genuinely IS periodic - it
     is only the PATH that must never repeat. That keeps the two-system split
     that made this work in the first place: wing animation and flight movement
     remain independent, they just no longer share a mechanism. */
  var FLIERS = [];
  var flyRaf = null, flyLast = 0;

  /* The Document Mill's water wheel: the wheel painted on the building, turned
     on its own perspective plane (strip built by build_mill_wheel in
     tools/build-world-assets.py - one 45 deg spoke step, seamless). Speed is
     the story: slow at rest, quicker while you point at the mill, fast while
     its project scroll is open. A frame index is driven from a continuous
     angle so the speed EASES - a CSS steps() loop jumps when its duration
     changes. Rides the flight loop, so it stops with the map and never runs
     under reduced motion (frame 0 is the original painting). */
  var WHEEL = { node: null, angle: 0, vel: 0, shown: -1, hover: false, working: false };
  var WHEEL_REV = { idle: 22, hover: 12, work: 3.2 };   // seconds per full turn

  /* The Town Hall's and Schoolhouse's painted clocks keep the visitor's own
     time. build_clocks (tools/build-world-assets.py) paints the frozen hands
     out of each dial and ships the clean disc as a patch; live hands are drawn
     on it here, in the building's source pixels. A clock needs no frame loop:
     a 1s interval, started and stopped with the map. Reduced motion keeps the
     right time but moves the hands once a minute instead of creeping. */
  var clockTimer = null, clockHands = [], clockKey = null;

  /* The Sorting Tree is the binary-search-tree project, and its painted
     medallions already hang sorted: 3, 8, 13. build_tree_medallions lifts each
     rope+disc off the painting (a fill plate goes behind, and a hole mask
     erases the originals - an overlay cannot). At rest they sway out of step;
     on hover 8 rises to the root, 3 and 13 drop to be its children, twine edges
     draw, and a glint runs one search (13 > 8 go right / 3 < 8 go left,
     alternating per visit). Rides the flight loop; under reduced motion there
     is no sway or travel - the hover pose simply appears. */
  var TREE = null;                       // bound nodes, once rendered
  var TREE_S = { pose: 0, hover: false, t: 0, clock: 0, right: true };
  var TREE_LIFT = 30, TREE_DROP = 24;    // source px
  var TREE_SWAY = { "3": [2.4, 3.7, 0.0], "8": [1.6, 4.3, 1.9], "13": [2.4, 3.9, 3.1] };  // deg, s, phase

  /* Small touches lifted off the paintings (build_lifts): hanging signs swing
     (harder for a moment when you point at the building), the Town Hall
     banners flutter, the Number Tent pennant waves and the Fire Station
     weathervane turns - calm in clear weather, swinging in the site's rain.
     The soot sprite at the Sorting Shed blinks; its eyelids are vector, at eye
     centres measured on sorting-shed.webp. All ride the flight loop, so under
     reduced motion everything rests exactly as painted. */
  var LIFT = { parts: [], lids: [], nudge: {}, clock: 0, gust: 0, blinkAt: 2, blinkT: -1, dbl: false };
  var SOOT = { slug: "sorting-shed", eyes: [[30, 110.3], [40, 110.3]], r: 3.8 };

  /* One sprite that the animator drives. The art is drawn from its top-left, so
     the inner shift puts the sprite's CENTRE on the origin - otherwise every
     tilt would swing the bird around its own shoulder. */
  function flierNode(name) {
    var m = window.WORLD_ART && window.WORLD_ART.sprites[name];
    if (!m) return "";
    var id = "wm-clip-" + (seqId++);
    return '<g class="wm-flier">' +
      '<g transform="translate(' + (-m.w / 2) + ',' + (-m.h / 2) + ')">' +
      '<clipPath id="' + id + '"><rect x="0" y="0" width="' + m.w + '" height="' + m.h + '"/></clipPath>' +
      '<g clip-path="url(#' + id + ')">' +
      '<image class="wm-wing" href="assets/world/sprites/' + name + '.webp" ' +
      'x="0" y="0" width="' + (m.w * m.frames) + '" height="' + m.h + '"/>' +
      "</g></g></g>";
  }

  /* ---------- wingbeat ----------
     The strip holds ~4.7 beats, not one, so running it as a single CSS loop in
     a second flapped at 4.7Hz - sparrow-fast for a bird crossing a valley.
     Worse, a CSS loop flaps FOREVER at one rate, and that is the tell: a real
     bird flaps in bursts and then glides on held wings, and beats harder going
     up than coming down. So the wing is driven here now, beside the flight.
     It costs one transform write per bird and buys behaviour a keyframe
     cannot express. */
  var FRAMES_PER_BEAT = 27 / 4.7;
  var GLIDE_FRAME = 8;        // measured: the widest, flattest pose in the strip

  function stepWing(f, dt) {
    var sp = f.sprite;
    if (!sp) return;
    if (f.kind === "bfly") {          // butterflies never stop beating
      f.wf = (f.wf + f.hz * dt) % sp.frames;
      return;
    }
    f.wt -= dt;
    if (f.mode === "glide") {
      f.wf = GLIDE_FRAME;             // a glide holds the wings OUT, it is not a paused flap
      if (f.wt <= 0) { f.mode = "flap"; f.wt = rnd(1.1, 3.0); }
      return;
    }
    // climbing costs effort; descending, the bird eases off
    var eff = 1 + Math.max(-0.3, Math.min(0.45, -f.a * 1.2));
    f.wf = (f.wf + f.hz * FRAMES_PER_BEAT * eff * dt) % sp.frames;
    if (f.wt <= 0) {
      f.mode = "glide";
      // little gliding while climbing - you cannot coast uphill
      f.wt = f.a < -0.12 ? rnd(0.3, 0.8) : rnd(0.9, 2.4);
    }
  }

  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* A bird holds a course and wanders off it. `turn` is a DAMPED random walk
     rather than raw noise, so a turn eases in and eases out the way a real one
     does; feeding random straight into the angle gives a twitch, not a bank. */
  function bird(dir, y0, y1) {
    return {
      kind: "bird",
      dir: dir, x: dir > 0 ? rnd(-300, WORLD.x1) : rnd(0, WORLD.x1 + 300),
      y: rnd(y0, y1), y0: y0, y1: y1,
      spd: rnd(46, 82), a: rnd(-0.2, 0.2), turn: 0, jit: rnd(0.5, 1.0),
      s: rnd(0.42, 0.8),
      hz: rnd(1.5, 2.1), wf: rnd(0, 27), mode: "flap", wt: rnd(0.4, 2.6)
    };
  }

  /* A follower keeps station on a leader instead of flying its own course, so
     the formation bends when the leader turns rather than sliding as a block.
     The offset is measured BEHIND the leader, so it flips with the leader's
     direction. `wob` is that member's own drift - without it the formation is
     rigid, which is the cut-out look this is meant to avoid. */
  function follower(lead, ox, oy, s) {
    return {
      kind: "bird", lead: lead, ox: ox, oy: oy, s: s,
      x: lead.x, y: lead.y, a: 0, dir: lead.dir,
      wx: 0, wy: 0, wvx: 0, wvy: 0,
      hz: rnd(1.5, 2.1), wf: rnd(0, 27), mode: "flap", wt: rnd(0.4, 2.6)
    };
  }

  /* Butterflies do not travel - they potter about one patch of meadow. Free 2D
     heading with a hard pull back when they stray past their home radius, which
     is what keeps them over grass without scripting a path. */
  function butterfly(hx, hy, r) {
    return {
      kind: "bfly", x: hx, y: hy, hx: hx, hy: hy, r: r,
      hdg: rnd(0, Math.PI * 2), spd: rnd(16, 30), turn: 0, jit: rnd(3.2, 5.5),
      s: rnd(0.17, 0.24), hz: rnd(18, 24), wf: rnd(0, 30)
    };
  }

  /* ---------- the train ----------
     The train rides the rail path measured at build time - WORLD_ART.railPath,
     the midpoint BETWEEN the two rails, which is the axle line. It used to run
     on a straight CSS translate, and a straight line can only agree with a
     curved one at two points: seating the train on the rail at one phase left
     it ~20 units off at another, so its height and angle kept needing another
     hand-tuned constant. Position AND tilt now come from the measurement, so
     re-drawing the track re-fits the train instead of starting another round
     of nudging. */
  var TRAIN = null;
  var TRAIN_SECS = 46;

  function trainNode() {
    var art = window.WORLD_ART;
    var nat = art && art.scenery && art.scenery["steam-train"];
    var ax = art && art.trainAxle;
    if (!nat || !ax) return "";
    var w = 520, k = w / nat[0], h = Math.round(nat[1] * k);
    /* Hang the sprite from its MEASURED axle, not its bbox. The train is drawn
       on a slope, so its bottom edge is a corner - hanging it there put the
       wheels wherever the corner happened to fall. The origin is the wheel
       line at the sprite's centre, which is also the right pivot to rotate
       about. */
    TRAIN = { u: 0, w: w, h: h, deg: ax.deg, node: null };
    /* Smoke lives INSIDE the train's group, so it travels and tilts with the
       engine instead of being left behind on the meadow. It starts at the
       measured funnel and hangs from its own base, so the plume rises out of
       the stack rather than through it. */
    var sm = window.WORLD_ART.sprites.smoke;
    var puff = "";
    if (sm) {
      /* Big enough to read as steam at map zoom. At 0.30 the plume was there
         but nobody noticed it - a pale wisp on a green meadow needs size to
         register at all. */
      var ss = 1.05;
      /* Anchored on the plume's MEASURED emission point, not the frame's
         centre-bottom. The puff leaves the frame's lower left and drifts up
         and right, so centring the frame put the source beside the stack -
         and scale-dependently, since half the frame width grows with ss. That
         is what the old hand-tuned nudge was really compensating for; with the
         emission point anchored, the plume stays on the stack at any size. */
      var o = sm.origin || [sm.w / 2, sm.h];
      /* A small lean forward over the stack, by eye. Applied AFTER the anchor
         so it stays put if the plume is resized - the offset it replaced was
         folded in before the scale and drifted with it. */
      var SMOKE_DX = 8;
      var fx = -w / 2 + ax.funnel[0] * k + SMOKE_DX;
      var fy = -ax.midY * k + ax.funnel[1] * k;
      puff = seq("smoke", fx - o[0] * ss, fy - o[1] * ss, ss, 1.4);
    }
    /* The locomotive already has a headlamp painted on its boiler - measured at
       these fractions of the sprite, so they hold at any display width. The
       train runs WEST and the art faces west too, so the beam throws along
       local -x, which is straight ahead. */
    var hx = -w / 2 + 0.0645 * w, hy = -ax.midY * k + 0.3894 * h;
    /* The throw sits BELOW the lamp it comes from. Cast from the lamp's own
       centre it ran level with the boiler and lit the air over the track; a
       real headlamp's beam falls onto the rails ahead. The glow stays on the
       lamp - only the beam drops. */
    var beam = headlampBeam(hx, hy + 15);
    var lamp = '<ellipse class="wm-headlamp wm-night-only" cx="' + hx.toFixed(1) +
      '" cy="' + hy.toFixed(1) + '" rx="26" ry="26" fill="url(#wm-head)" ' +
      'pointer-events="none"/>';
    /* Beam BEFORE the engine so the light throws out in front of it; drawn
       after, it would lie across the boiler and wash the locomotive out. The
       lamp glow goes last, so the lamp itself reads as the source. */
    return '<g class="wm-train">' + beam +
      '<image href="assets/world/scenery/steam-train.webp" ' +
      'x="' + (-w / 2).toFixed(1) + '" y="' + (-ax.midY * k).toFixed(1) + '" ' +
      'width="' + w + '" height="' + h + '"/>' + puff + lamp + '</g>';
  }

  /* The headlamp's throw: a fan along the track ahead of the engine. It lives
     INSIDE the train group, so it swings with the tilt as the train follows the
     rail's slope rather than pointing off into the meadow on the gradients.
     Flattened to 0.6 so it lies along the line like a lamp's throw on ballast
     instead of standing up as a searchlight - safe here, unlike the
     lighthouse, because this fan never rotates within its own group. */
  function headlampBeam(hx, hy) {
    var R = 330, half = 13 * Math.PI / 180;
    // straight ahead is -x, so the wedge spans 180deg +/- half
    var a1 = Math.PI - half, a2 = Math.PI + half;
    var x1 = (R * Math.cos(a1)).toFixed(1), y1 = (R * Math.sin(a1)).toFixed(1);
    var x2 = (R * Math.cos(a2)).toFixed(1), y2 = (R * Math.sin(a2)).toFixed(1);
    return '<g class="wm-headbeam wm-night-only" pointer-events="none" ' +
      'transform="translate(' + hx.toFixed(1) + ',' + hy.toFixed(1) + ') scale(1,0.6)">' +
      '<path d="M0 0 L' + x1 + ' ' + y1 + ' A' + R + ' ' + R + ' 0 0 0 ' +
      x2 + ' ' + y2 + ' Z" fill="url(#wm-head)"/></g>';
  }

  /* World y of the axle line at a world x. Clamped at both ends so a train
     nose sampling past the last rail still gets a sane slope. */
  function railAt(wx) {
    var art = window.WORLD_ART, p = art && art.railPath;
    if (!p || p.length < 2) return null;
    var o = SCENERY[0], k = o[3] / art.scenery.railway[0];
    var lx = (wx - o[1]) / k;
    if (lx <= p[0][0]) return o[2] + p[0][1] * k;
    if (lx >= p[p.length - 1][0]) return o[2] + p[p.length - 1][1] * k;
    for (var i = 1; i < p.length; i++) {
      if (p[i][0] >= lx) {
        var a = p[i - 1], b = p[i];
        return o[2] + (a[1] + (b[1] - a[1]) * (lx - a[0]) / (b[0] - a[0])) * k;
      }
    }
    return null;
  }

  function stepTrain(dt) {
    var t = TRAIN;
    if (!t || !t.node) return;
    var art = window.WORLD_ART, p = art && art.railPath;
    if (!p || p.length < 2) return;
    var o = SCENERY[0], k = o[3] / art.scenery.railway[0];
    var x0 = o[1] + p[0][0] * k;
    /* The run STARTS AT THE STATION, not at the rail's east end: the train is
       parked behind the platform and pulls out of it. Starting further east
       had it trundling along open track before reaching the station, which
       read as passing through rather than departing. */
    var st = SCENERY[1];
    var x1 = st[1] + st[3] / 2;
    t.u += dt / TRAIN_SECS;
    if (t.u > 1) t.u -= 1;
    var x = x1 - (x1 - x0) * t.u;
    var y = railAt(x);
    if (y === null) return;
    /* Tilt is the DIFFERENCE between the track's slope and the slope already
       drawn into the sprite. Rotating by the track's full angle tilts a train
       that is drawn tilted, which is what every hand-tuned angle here was
       really fighting. Measured over the train's own length, so it matches
       what the train spans rather than the slope at one point beneath it. */
    var hw = t.w / 2;
    var track = Math.atan2(railAt(x + hw) - railAt(x - hw), t.w) * 180 / Math.PI;
    var deg = track - t.deg;
    /* Only the WEST end fades. There is nothing to hide at the start - the
       train begins hidden behind the platform and slides out from under it,
       which is a better reveal than a fade, and it means the loop's restart
       happens out of sight too. */
    var f = Math.max(0, Math.min((1 - t.u) / 0.08, 1));
    t.node.setAttribute("transform",
      "translate(" + x.toFixed(1) + "," + y.toFixed(1) + ") rotate(" + deg.toFixed(2) + ")");
    t.node.setAttribute("opacity", f.toFixed(3));
  }

  function stepFlier(f, dt) {
    if (f.lead) {
      // station-keeping: offset trails the leader and flexes with its own drift
      f.dir = f.lead.dir;
      f.wvx += rnd(-1, 1) * 26 * dt; f.wvx -= f.wvx * 1.4 * dt;
      f.wvy += rnd(-1, 1) * 20 * dt; f.wvy -= f.wvy * 1.4 * dt;
      f.wx += f.wvx * dt; f.wy += f.wvy * dt;
      f.wx -= f.wx * 0.5 * dt; f.wy -= f.wy * 0.5 * dt;
      var px = f.lead.x - f.lead.dir * f.ox + f.wx;
      var py = f.lead.y + f.oy + f.wy;
      f.vx = (px - f.x) / Math.max(dt, 0.001);
      f.vy = (py - f.y) / Math.max(dt, 0.001);
      f.x = px; f.y = py;
      f.a = f.lead.a;
      stepWing(f, dt);
      return;
    }

    if (f.kind === "bfly") {
      f.turn += rnd(-1, 1) * f.jit * dt;
      f.turn -= f.turn * 2.6 * dt;
      f.hdg += f.turn * dt;
      var dx = f.x - f.hx, dy = f.y - f.hy;
      if (dx * dx + dy * dy > f.r * f.r) {
        // steer home by the SHORT way round, so it turns back rather than spins
        var home = Math.atan2(-dy, -dx);
        var d = ((home - f.hdg + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        f.hdg += d * 2.4 * dt;
      }
      f.vx = Math.cos(f.hdg) * f.spd;
      f.vy = Math.sin(f.hdg) * f.spd;
      f.x += f.vx * dt; f.y += f.vy * dt;
      stepWing(f, dt);
      return;
    }

    f.turn += rnd(-1, 1) * f.jit * dt;
    f.turn -= f.turn * 2.2 * dt;
    f.a += f.turn * dt;
    // hold the altitude band: low in the band means climb, high means descend
    var mid = (f.y0 + f.y1) / 2, half = Math.max(1, (f.y1 - f.y0) / 2);
    f.a -= ((f.y - mid) / half) * 0.6 * dt;
    if (f.a > 0.5) f.a = 0.5;
    if (f.a < -0.5) f.a = -0.5;
    f.vx = f.dir * f.spd * Math.cos(f.a);
    f.vy = f.spd * Math.sin(f.a);
    f.x += f.vx * dt; f.y += f.vy * dt;
    // gone past the far edge: come back on the other side, somewhere new
    if (f.dir > 0 && f.x > WORLD.x1 + 320) { f.x = -320; f.y = rnd(f.y0, f.y1); }
    if (f.dir < 0 && f.x < -320) { f.x = WORLD.x1 + 320; f.y = rnd(f.y0, f.y1); }
    stepWing(f, dt);
  }

  /* The art faces LEFT, so a bird travelling right is mirrored. Mirroring first
     and tilting second means the tilt is read in the bird's own frame - nose up
     is nose up whichever way it is facing. Tilt comes from the flight path
     itself, so a climbing bird noses up because it is climbing. */
  function drawFlier(f) {
    if (!f.node) return;
    var sx = (f.vx > 0 ? -f.s : f.s);
    var pitch = -(f.kind === "bfly"
      ? Math.atan2(f.vy, Math.abs(f.vx) + 0.001) * 0.5
      : f.a) * 180 / Math.PI;
    f.node.setAttribute("transform",
      "translate(" + f.x.toFixed(1) + "," + f.y.toFixed(1) + ") " +
      "scale(" + sx.toFixed(3) + "," + f.s.toFixed(3) + ") " +
      "rotate(" + pitch.toFixed(1) + ")");
    if (f.img && f.sprite) {
      f.img.setAttribute("transform",
        "translate(" + (-Math.floor(f.wf) * f.sprite.w) + ",0)");
    }
  }

  function flyStep(now) {
    var dt = Math.min(0.05, (now - flyLast) / 1000) || 0.016;
    flyLast = now;
    for (var i = 0; i < FLIERS.length; i++) {
      stepFlier(FLIERS[i], dt);
      drawFlier(FLIERS[i]);
    }
    stepTrain(dt);
    stepWheel(dt);
    stepTree(dt);
    stepLifts(dt);
    stepJobs(dt);
    flyRaf = requestAnimationFrame(flyStep);
  }

  function stepWheel(dt) {
    if (!WHEEL.node) return;
    var S = window.PORTFOLIO_PROJ_SCROLL;
    if (WHEEL.working && !(S && S.isOpen())) WHEEL.working = false;
    var rev = WHEEL.working ? WHEEL_REV.work : WHEEL.hover ? WHEEL_REV.hover : WHEEL_REV.idle;
    // exponential ease toward the target speed, settling in about 1.6s
    WHEEL.vel += (360 / rev - WHEEL.vel) * (1 - Math.exp(-dt * 1.9));
    WHEEL.angle = (WHEEL.angle + WHEEL.vel * dt) % 45;
    drawWheel();
  }
  function tickClocks() {
    var t = new Date();
    var mins = t.getHours() * 60 + t.getMinutes() + (reduced ? 0 : t.getSeconds() / 60);
    var key = reduced ? Math.floor(mins) : Math.round(mins * 60);
    if (key === clockKey) return;           // touch the DOM only when a hand moves
    clockKey = key;
    var h = "rotate(" + ((mins / 60 % 12) * 30).toFixed(2) + ")";
    var m = "rotate(" + ((mins % 60) * 6).toFixed(2) + ")";
    clockHands.forEach(function (c) { c[0].setAttribute("transform", h); c[1].setAttribute("transform", m); });
  }
  function startTree(svg) {
    var g = svg.querySelector(".wm-tree");
    TREE = null;
    if (!g) return;
    var parts = {};
    [].forEach.call(g.querySelectorAll(".wm-tree-sway"), function (n) {
      parts[n.getAttribute("data-v")] = { sway: n, move: n.querySelector(".wm-tree-move"),
        ext: n.querySelector(".wm-tree-ext"), img: n.querySelector(".wm-tree-piece") };
    });
    TREE = { M: window.WORLD_ART.sprites["tree-medallions"], parts: parts, glint: g.querySelector(".wm-tree-glint"),
             edges: g.querySelectorAll(".wm-tree-edge"), cores: g.querySelectorAll(".wm-tree-core") };
    stepTree(0);
  }
  function startLifts(svg) {
    var L = (window.WORLD_ART && window.WORLD_ART.sprites.lifts) || {};
    LIFT.parts = []; LIFT.lids = [];
    [].forEach.call(svg.querySelectorAll(".wm-lift"), function (g) {
      var slug = g.getAttribute("data-slug"), spec = L[slug];
      if (!spec) return;
      [].forEach.call(g.querySelectorAll(".wm-lift-part"), function (n, i) {
        var name = n.getAttribute("data-name");
        var p = spec.parts.filter(function (q) { return q.name === name; })[0];
        if (p) LIFT.parts.push({ g: n, p: p, slug: slug, ph: (slug.length * 1.3 + i * 2.1) % (Math.PI * 2) });
      });
    });
    [].forEach.call(svg.querySelectorAll(".wm-soot-lid"), function (e, i) { LIFT.lids.push({ el: e, c: SOOT.eyes[i] }); });
  }
  /* motion rules - the ones prototypes/touches-review shows */
  function liftAbout(px, py, op) { return "translate(" + px + "," + py + ") " + op + " translate(" + (-px) + "," + (-py) + ")"; }
  function stepLifts(dt) {
    if (!LIFT.parts.length && !LIFT.lids.length) return;
    var TAU = Math.PI * 2, t = (LIFT.clock += dt);
    var rain = document.body.classList.contains("weather-rain");
    LIFT.gust += ((rain ? 1 : 0) - LIFT.gust) * (1 - Math.exp(-dt * .8));
    Object.keys(LIFT.nudge).forEach(function (k) { LIFT.nudge[k] *= Math.exp(-dt / 1.1); });
    LIFT.parts.forEach(function (q) {
      var p = q.p, ph = q.ph, tf = "";
      if (p.motion === "swing") {
        var a = 1.4 * Math.sin(TAU * t / 3.4 + ph) + (LIFT.nudge[q.slug] || 0) * Math.sin(TAU * t / 1.2);
        tf = "rotate(" + a.toFixed(2) + " " + p.pivot[0] + " " + p.pivot[1] + ")";
      } else if (p.motion === "flutter") {
        var f = (rain ? 1.8 : 1) * (2.0 * Math.sin(TAU * t / 2.3 + ph) + .7 * Math.sin(TAU * t / .95 + ph * 1.7));
        tf = liftAbout(p.pivot[0], p.pivot[1], "skewX(" + f.toFixed(2) + ")");
      } else if (p.motion === "wave") {
        var w = (rain ? 1.5 : 1) * (6 * Math.sin(TAU * t / 1.4 + ph) + 2 * Math.sin(TAU * t / .6 + ph));
        tf = liftAbout(p.pivot[0], p.pivot[1], "skewY(" + w.toFixed(2) + ")");
      } else if (p.motion === "vane") {
        var calm = 22 * Math.sin(TAU * t / 11), storm = 70 * Math.sin(TAU * t / 3.1) + 18 * Math.sin(TAU * t / 1.3);
        var sx = Math.cos((calm + (storm - calm) * LIFT.gust) * Math.PI / 180);
        if (Math.abs(sx) < .18) sx = sx < 0 ? -.18 : .18;              // never edge-on to nothing
        tf = liftAbout(p.pivot[0], 0, "scale(" + sx.toFixed(3) + ",1)");
      }
      q.g.setAttribute("transform", tf);
    });
    if (LIFT.lids.length) {
      var k = 0;
      if (t >= LIFT.blinkAt && LIFT.blinkT < 0) { LIFT.blinkT = 0; LIFT.dbl = Math.random() < .25; }
      if (LIFT.blinkT >= 0) {
        var b = (LIFT.blinkT += dt), one = function (x) { return x < .06 ? x / .06 : x < .10 ? 1 : x < .16 ? 1 - (x - .10) / .06 : 0; };
        k = one(b);
        if (LIFT.dbl && b > .26) k = one(b - .26);
        if (b >= (LIFT.dbl ? .42 : .16)) { LIFT.blinkT = -1; LIFT.blinkAt = t + 2.5 + Math.random() * 3.5; }
      }
      LIFT.lids.forEach(function (L) {
        L.el.setAttribute("transform", liftAbout(L.c[0], L.c[1] - SOOT.r, "scale(1," + k.toFixed(3) + ")"));
      });
    }
  }
  function treeEase(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function stepTree(dt) {
    if (!TREE) return;
    var S = TREE_S, M = TREE.M, w = S.hover;
    S.clock += dt;
    if (reduced) S.pose = w ? 1 : 0;
    else {
      S.pose += ((w ? 1 : 0) - S.pose) * (1 - Math.exp(-dt * (w ? 6 : 8)));
      if (Math.abs(S.pose - (w ? 1 : 0)) < .002) S.pose = w ? 1 : 0;
    }
    S.t = w ? S.t + dt : 0;
    var e = treeEase(S.pose), draw = reduced ? S.pose : Math.max(0, Math.min(1, (S.pose - .55) / .4));
    ["3", "8", "13"].forEach(function (v) {
      var p = M.pieces[v], P = TREE.parts[v], sw = TREE_SWAY[v];
      var ang = reduced ? 0 : sw[0] * (1 - .7 * e) * Math.sin(S.clock * 2 * Math.PI / sw[1] + sw[2]);
      P.sway.setAttribute("transform", "rotate(" + ang.toFixed(2) + " " + p.pivot[0] + " " + p.pivot[1] + ")");
      var dy = v === "8" ? -TREE_LIFT * e : TREE_DROP * e;
      P.move.setAttribute("transform", "translate(0," + dy.toFixed(2) + ")");
      P.ext.setAttribute("y2", (p.pivot[1] + Math.max(0, dy) + 2).toFixed(1));   // a child's rope lengthens
      P.ext.style.display = dy > .5 ? "" : "none";
    });
    // edges: root's lower rim -> each child's top, with a little twine sag
    var c8 = M.pieces["8"].centre, r8 = M.pieces["8"].r, ry = c8[1] - TREE_LIFT * e, k3 = M.pieces["3"], k13 = M.pieces["13"];
    var ends = [[[c8[0] - r8 * .62, ry + r8 * .78], [k3.centre[0] + 6, k3.centre[1] + TREE_DROP * e - k3.r + 2]],
                [[c8[0] + r8 * .62, ry + r8 * .78], [k13.centre[0] - 6, k13.centre[1] + TREE_DROP * e - k13.r + 2]]];
    ends.forEach(function (ft, i) {
      var a = ft[0], b = ft[1];
      var dpath = "M" + a[0].toFixed(1) + "," + a[1].toFixed(1) + " Q" + ((a[0] + b[0]) / 2).toFixed(1) + "," +
        (Math.max(a[1], b[1]) + 6).toFixed(1) + " " + b[0].toFixed(1) + "," + b[1].toFixed(1);
      [TREE.edges[i], TREE.cores[i]].forEach(function (path) {
        path.setAttribute("d", dpath);
        var len = path.getTotalLength();
        path.style.strokeDasharray = len;
        path.style.strokeDashoffset = (len * (1 - draw)).toFixed(1);
        path.style.opacity = draw > 0 ? 1 : 0;
      });
    });
    // the search: a glint runs root -> child, then the child it found lights up
    var g = (S.t - .8) / .55, path = TREE.edges[S.right ? 1 : 0];
    var found = TREE.parts[S.right ? "13" : "3"].img, other = TREE.parts[S.right ? "3" : "13"].img;
    var lit = reduced ? w : (w && g >= .95 && g < 1.6);
    if (!reduced && w && S.pose === 1 && g > 0 && g < 1.35) {
      var pt = path.getPointAtLength(path.getTotalLength() * treeEase(Math.min(1, g)));
      TREE.glint.setAttribute("cx", pt.x.toFixed(1));
      TREE.glint.setAttribute("cy", pt.y.toFixed(1));
      TREE.glint.setAttribute("opacity", g < 1 ? 1 : Math.max(0, 1 - (g - 1) / .35).toFixed(2));
    } else TREE.glint.setAttribute("opacity", 0);
    found.style.filter = lit ? "brightness(1.18) drop-shadow(0 0 4px #fff2b0)" : "";
    other.style.filter = "";
  }

  /* Work buildings act out their jobs while you point at them (owner
     2026-12-02, prototypes/work-buildings-review): FIFO crates at the Counting
     House, the month's rates on the Exchange House sign, a Post Office letter
     that splits into email + Teams, the Watchtower's heartbeat / fault /
     restart, and the Print Shop's pages pinning themselves up. Vector overlays
     in each painting's own source pixels - nothing redrawn. Each loops while
     hovered and rides the flight loop; under reduced motion hovering shows the
     end state, still. Rates, batch numbers and amounts are illustrative. */
  var JOB_NS = "http://www.w3.org/2000/svg";
  var JOB_DUR = { "counting-house": 3.2, "exchange-house": 5.2, "post-office": 3.4, "watchtower": 6.2, "print-shop": 4.6 };
  /* Reduced motion holds the moment that shows the result (the prototype used
     the loop's last frame, which is blank for three of them - all faded out). */
  var JOB_HOLD = { "counting-house": 3.0, "exchange-house": 5.1, "post-office": 2.2, "watchtower": 5.0, "print-shop": 3.5 };
  var JOB_FONT = "Segoe UI, sans-serif";
  var JOBS = [];
  function jel(tag, a, parent) {
    var e = document.createElementNS(JOB_NS, tag);
    for (var k in a) e.setAttribute(k, a[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function jseg(t, a, b) { return Math.max(0, Math.min(1, (t - a) / (b - a))); }
  function jlerp(a, b, x) { return a + (b - a) * x; }
  function jtext(parent, a, s) { a["font-family"] = a["font-family"] || JOB_FONT; var t = jel("text", a, parent); t.textContent = s; return t; }
  var JOB_BUILD = {
    /* FIFO: four crates on the path; the oldest leaves (+RM), the queue moves
       up and a new batch comes out of the arched door */
    "counting-house": function (ink, light) {
      var SLOT = [118, 141, 164, 187], Y = 274, W = 19, H = 16, DOOR = [203, 250], first = 101;
      var crates = [];
      for (var i = 0; i < 5; i++) {
        var c = jel("g", {}, ink);
        jel("rect", { x: -W / 2, y: -H, width: W, height: H, rx: 1.2, fill: "#c99a5e", stroke: "#6e4b26", "stroke-width": 1.1 }, c);
        jel("line", { x1: -W / 2 + 1, y1: -H / 2, x2: W / 2 - 1, y2: -H / 2, stroke: "#8a6434", "stroke-width": .8 }, c);
        crates.push({ g: c, t: jtext(c, { x: 0, y: -H / 2 - 1.3, "font-size": 6.2, "font-weight": 700, "text-anchor": "middle", fill: "#2c1d0e" }, "") });
      }
      var coin = jel("g", { opacity: 0 }, light);
      jel("circle", { r: 7, fill: "#f2c94c", stroke: "#a87b14", "stroke-width": 1 }, coin);
      jtext(coin, { y: 2.4, "font-size": 7, "font-weight": 800, "text-anchor": "middle", fill: "#6b4a07" }, "RM");
      var cycles = 0, lastLoop = -1;
      return function (t, on, loop) {
        if (loop !== lastLoop) { if (lastLoop >= 0) cycles++; lastLoop = loop; }
        var base = first + cycles;
        var out = treeEase(jseg(t, .1, .9)), shift = treeEase(jseg(t, .9, 1.7)), arrive = treeEase(jseg(t, 1.7, 2.5));
        crates.forEach(function (c, i) {
          var x, y = Y, op = 1, id = base + i;
          if (i === 0) { x = jlerp(SLOT[0], SLOT[0] - 40, out); op = 1 - out; }
          else if (i < 4) x = jlerp(SLOT[i], SLOT[i - 1], shift);
          else { x = jlerp(DOOR[0], SLOT[3], arrive); y = jlerp(DOOR[1], Y, arrive); op = arrive > 0 ? 1 : 0; }
          if (!on) { x = i < 4 ? SLOT[i] : DOOR[0]; y = i < 4 ? Y : DOOR[1]; op = i < 4 ? 1 : 0; id = first + i; }
          c.g.setAttribute("transform", "translate(" + x.toFixed(1) + "," + y.toFixed(1) + ")");
          c.g.setAttribute("opacity", op.toFixed(2));
          c.t.textContent = String(id);
        });
        var cp = jseg(t, .35, 1.25);
        coin.setAttribute("opacity", on && cp > 0 && cp < 1 ? (1 - cp).toFixed(2) : 0);
        coin.setAttribute("transform", "translate(" + (SLOT[0] - 22) + "," + (Y - 22 - 26 * treeEase(cp)).toFixed(1) + ")");
      };
    },
    /* Forex: the month's rates flip on the blank hanging sign (riding its
       swing), then a green tick */
    "exchange-house": function (ink, light, host) {
      var CX = 245, CY = 131, RATES = [["USD", "4.47"], ["SGD", "3.31"], ["EUR", "4.86"], ["GBP", "5.62"]];
      var card = jel("g", { opacity: 0 }, host ? host.ink : ink);
      jel("rect", { x: 227, y: 118, width: 37, height: 27, rx: 1.5, fill: "#f4e8c8" }, card);
      var cur = jtext(card, { x: CX, y: 127.5, "font-size": 7, "font-weight": 800, "text-anchor": "middle", fill: "#8a6434", "letter-spacing": ".08em" }, "");
      var val = jtext(card, { x: CX, y: 140, "font-size": 11, "font-weight": 800, "text-anchor": "middle", fill: "#2c2416", "font-family": "Georgia, serif" }, "");
      var ok = jel("g", { opacity: 0 }, host ? host.light : light);
      jel("rect", { x: 227, y: 118, width: 37, height: 27, rx: 1.5, fill: "#e3f1df" }, ok);
      jtext(ok, { x: CX, y: 131, "font-size": 12, "font-weight": 800, "text-anchor": "middle", fill: "#1d8a4b" }, "✓");
      jtext(ok, { x: CX, y: 141, "font-size": 5.6, "font-weight": 700, "text-anchor": "middle", fill: "#1d6a3b" }, "BNM rates in");
      return function (t, on) {
        if (!on) { card.setAttribute("opacity", 0); ok.setAttribute("opacity", 0); return; }
        card.setAttribute("opacity", 1);
        var step = .85, k = Math.floor(t / step);
        if (k < RATES.length) {
          var f = (t - k * step) / step, flip = f < .12 ? f / .12 : 1;
          cur.textContent = RATES[k][0]; val.textContent = RATES[k][1];
          card.setAttribute("transform", "translate(0," + CY + ") scale(1," + Math.abs(Math.cos((1 - flip) * Math.PI / 2)).toFixed(3) + ") translate(0," + (-CY) + ")");
          ok.setAttribute("opacity", 0);
        } else {
          card.setAttribute("transform", "");
          ok.setAttribute("opacity", Math.min(1, (t - RATES.length * step) * 4).toFixed(2));
        }
      };
    },
    /* Notify Hub: a letter from the postbox splits into an email and a Teams chat */
    "post-office": function (ink, light) {
      var SLOT = [187, 112];
      function envelope() {
        var e = jel("g", { opacity: 0 }, light);
        jel("rect", { x: -6.5, y: -4.5, width: 13, height: 9, rx: 1, fill: "#fffaf0", stroke: "#7a6a52", "stroke-width": .8 }, e);
        jel("path", { d: "M-6.5,-4.5 L0,0.8 L6.5,-4.5", fill: "none", stroke: "#7a6a52", "stroke-width": .8 }, e);
        return e;
      }
      var letter = envelope(), mail = envelope();
      var teams = jel("g", { opacity: 0 }, light);
      jel("path", { d: "M-7,-5 h14 a2,2 0 0 1 2,2 v6 a2,2 0 0 1 -2,2 h-9 l-3,3 v-3 h-2 a2,2 0 0 1 -2,-2 v-6 a2,2 0 0 1 2,-2z", fill: "#6264a7" }, teams);
      [-3.5, 0, 3.5].forEach(function (x) { jel("circle", { cx: x, cy: 0, r: .95, fill: "#fff" }, teams); });
      var lab1 = jtext(light, { "font-size": 6.5, "font-weight": 700, "text-anchor": "middle", fill: "#3a2a1a", opacity: 0 }, "email");
      var lab2 = jtext(light, { "font-size": 6.5, "font-weight": 700, "text-anchor": "middle", fill: "#3a2a1a", opacity: 0 }, "Teams");
      function at(n, x, y, s, o) {
        n.setAttribute("transform", "translate(" + x.toFixed(1) + "," + y.toFixed(1) + ") scale(" + s.toFixed(2) + ")");
        n.setAttribute("opacity", o.toFixed(2));
      }
      return function (t, on) {
        if (!on) { [letter, mail, teams, lab1, lab2].forEach(function (n) { n.setAttribute("opacity", 0); }); return; }
        var up = treeEase(jseg(t, 0, .55));
        at(letter, SLOT[0], jlerp(SLOT[1], SLOT[1] - 22, up), jlerp(.4, 1.4, up), t < .8 ? Math.min(1, t * 5) : 0);
        var f = treeEase(jseg(t, .8, 2.1)), fade = 1 - jseg(t, 2.3, 2.9), o = t >= .8 ? fade : 0;
        at(mail, jlerp(SLOT[0], 150, f), jlerp(SLOT[1] - 22, 60 - 8 * Math.sin(f * Math.PI), f), 1.6, o);
        at(teams, jlerp(SLOT[0], 228, f), jlerp(SLOT[1] - 22, 54 - 8 * Math.sin(f * Math.PI), f), 1.6, o);
        var lo = t >= 1.6 ? fade : 0;
        at(lab1, 150, 80, 1, lo); at(lab2, 228, 76, 1, lo);
      };
    },
    /* Report-server watchdog: green heartbeat, amber fault, beam sweep, "back" */
    "watchtower": function (ink, light) {
      var C = [105, 47];
      var beam = jel("path", { d: "M0,0 L128,-30 A131,131 0 0 1 128,30 Z", fill: "url(#wm-job-beam)", opacity: 0 }, light);
      var halo = jel("circle", { cx: C[0], cy: C[1], r: 6, fill: "#3fd97a", opacity: 0 }, light);
      var orb = jel("circle", { cx: C[0], cy: C[1], r: 5.2, fill: "#3fd97a", stroke: "#1d6a3b", "stroke-width": .8, opacity: 0 }, light);
      var bang = jtext(light, { x: C[0], y: C[1] + 2.4, "font-size": 8.5, "font-weight": 900, "text-anchor": "middle", fill: "#5a3600", opacity: 0 }, "!");
      var msg = jel("g", { opacity: 0 }, light);
      jel("rect", { x: 66, y: -15, width: 78, height: 14, rx: 3, fill: "#e3f1df", stroke: "#1d8a4b", "stroke-width": .9 }, msg);
      jtext(msg, { x: 105, y: -5, "font-size": 7.5, "font-weight": 800, "text-anchor": "middle", fill: "#1d6a3b" }, "✓ report server back");
      return function (t, on) {
        if (!on) { [beam, halo, orb, bang, msg].forEach(function (n) { n.setAttribute("opacity", 0); }); return; }
        var amber = t >= 2.6 && t < 4.4, col = amber ? "#f0a52a" : "#3fd97a";
        orb.setAttribute("fill", col); halo.setAttribute("fill", col);
        orb.setAttribute("stroke", amber ? "#8a5a00" : "#1d6a3b");
        var beat = amber ? (Math.sin(t * 22) > 0 ? 1 : .35) : 1;
        orb.setAttribute("opacity", beat);
        bang.setAttribute("opacity", amber ? beat : 0);
        var p = (t % .8) / .8;                                     // heartbeat ripple
        halo.setAttribute("r", (5 + 12 * p).toFixed(1));
        halo.setAttribute("opacity", amber ? 0 : (0.6 * (1 - p)).toFixed(2));
        var s = jseg(t, 3.1, 4.4);
        beam.setAttribute("opacity", s > 0 && s < 1 ? Math.min(1, Math.sin(s * Math.PI) * 1.4).toFixed(2) : 0);
        beam.setAttribute("transform", "translate(" + C[0] + "," + C[1] + ") rotate(" + (-170 + 340 * treeEase(s)).toFixed(1) + ")");
        var m = jseg(t, 4.5, 4.8), mo = 1 - jseg(t, 5.7, 6.1);
        msg.setAttribute("opacity", t >= 4.5 ? Math.min(m, mo).toFixed(2) : 0);
        msg.setAttribute("transform", "translate(0," + (-4 * m).toFixed(1) + ")");
      };
    },
    /* Work record: pages fly from the door and pin themselves to the notice board */
    "print-shop": function (ink, light) {
      var DOOR = [116, 160], PINS = [[197, 145], [209, 149], [202, 160]];
      var pages = PINS.map(function () {
        var p = jel("g", { opacity: 0 }, ink);
        jel("rect", { x: -5, y: -6.5, width: 10, height: 13, fill: "#fffdf6", stroke: "#8f8270", "stroke-width": .6 }, p);
        [-3, -1, 1, 3].forEach(function (y, i) { jel("line", { x1: -3.4, y1: y, x2: i === 3 ? .5 : 3.4, y2: y, stroke: "#9aa0a8", "stroke-width": .7 }, p); });
        jel("circle", { cx: 0, cy: -5.6, r: .9, fill: "#c23c3c" }, p);
        return p;
      });
      var done = jel("g", { opacity: 0 }, light);
      jel("rect", { x: 189, y: 165, width: 31, height: 9, rx: 2, fill: "#e3f1df", stroke: "#1d8a4b", "stroke-width": .7 }, done);
      jtext(done, { x: 204.5, y: 171.6, "font-size": 6, "font-weight": 800, "text-anchor": "middle", fill: "#1d6a3b" }, "report ✓");
      return function (t, on) {
        if (!on) { pages.forEach(function (p) { p.setAttribute("opacity", 0); }); done.setAttribute("opacity", 0); return; }
        var fade = 1 - jseg(t, 4.0, 4.5);
        pages.forEach(function (p, i) {
          if (t < .15 + i * .75) { p.setAttribute("opacity", 0); return; }
          var f = treeEase(jseg(t, .15 + i * .75, .95 + i * .75));
          var x = jlerp(DOOR[0], PINS[i][0], f), y = jlerp(DOOR[1], PINS[i][1], f) - 26 * Math.sin(f * Math.PI);
          p.setAttribute("transform", "translate(" + x.toFixed(1) + "," + y.toFixed(1) + ") rotate(" +
            jlerp(-25, (i - 1) * 6, f).toFixed(1) + ") scale(" + jlerp(.6, 1.35, f).toFixed(2) + ")");
          p.setAttribute("opacity", fade.toFixed(2));
        });
        done.setAttribute("opacity", t >= 2.9 ? Math.min(jseg(t, 2.9, 3.2), fade).toFixed(2) : 0);
      };
    }
  };
  /* Bind each rendered .wm-job group to its overlay. The Exchange House card
     is built inside the lifted sign's own group, so it swings with the sign. */
  function startJobs(svg) {
    JOBS = [];
    [].forEach.call(svg.querySelectorAll(".wm-job"), function (g) {
      var slug = g.getAttribute("data-slug"), build = JOB_BUILD[slug];
      if (!build) return;
      var b = g.closest(".wm-b"), sign = b && b.querySelector('.wm-lift-part[data-name="sign"]');
      var host = sign ? { ink: jel("g", { "class": "wm-job-ink" }, sign), light: jel("g", { "class": "wm-job-light" }, sign) } : null;
      var j = { node: g, slug: slug, dur: JOB_DUR[slug], hover: false, t: 0, loop: 0, wasOn: false };
      j.draw = build(g.querySelector(".wm-job-ink"), g.querySelector(".wm-job-light"), host);
      j.draw(0, false, 0);
      JOBS.push(j);
    });
  }
  function stepJobs(dt) {
    JOBS.forEach(function (j) {
      if (!j.hover) {
        if (j.wasOn) { j.t = 0; j.draw(0, false, j.loop); j.wasOn = false; }
        return;
      }
      if (!j.wasOn) { j.t = 0; j.wasOn = true; }
      if (reduced) { j.draw(JOB_HOLD[j.slug], true, j.loop); return; }   // the result, no movement
      j.t += dt;
      if (j.t >= j.dur) { j.t -= j.dur; j.loop++; }
      j.draw(j.t, true, j.loop);
    });
  }
  function startClocks(svg) {
    clockHands = [].map.call(svg.querySelectorAll(".wm-clock-hands"), function (g) {
      return [g.querySelector(".wm-clock-h"), g.querySelector(".wm-clock-m")];
    });
    clockKey = null;
    if (!clockHands.length) return;
    tickClocks();
    clockTimer = setInterval(tickClocks, 1000);
  }
  function drawWheel() {
    var m = window.WORLD_ART.sprites["mill-wheel"];
    var f = Math.floor(WHEEL.angle / 45 * m.frames) % m.frames;
    if (f === WHEEL.shown) return;          // touch the DOM only on a new frame
    WHEEL.shown = f;
    WHEEL.node.setAttribute("x", String(-f * m.w));
  }

  /* Bind the model to the nodes the render just produced, and settle the flock
     before the first paint - otherwise every follower starts stacked on its
     leader and the formation visibly springs apart in the opening second. */
  function startFlight(svg) {
    stopFlight();
    var nodes = svg.querySelectorAll(".wm-flier");
    var sprites = (window.WORLD_ART && window.WORLD_ART.sprites) || {};
    for (var i = 0; i < FLIERS.length && i < nodes.length; i++) {
      FLIERS[i].node = nodes[i];
      FLIERS[i].img = nodes[i].querySelector("image");
      FLIERS[i].sprite = sprites[FLIERS[i].kind === "bfly" ? "butterfly" : "bird"];
      FLIERS[i].vx = FLIERS[i].dir || 1;
      FLIERS[i].vy = 0;
    }
    for (var w = 0; w < 40; w++) {
      for (var j = 0; j < FLIERS.length; j++) stepFlier(FLIERS[j], 0.05);
    }
    FLIERS.forEach(drawFlier);
    if (TRAIN) { TRAIN.node = svg.querySelector(".wm-train"); stepTrain(0); }
    WHEEL.node = svg.querySelector(".wm-wheel-strip");
    WHEEL.shown = -1;
    if (reduced) WHEEL.angle = 0;
    if (WHEEL.node) drawWheel();
    if (!WHEEL.vel) WHEEL.vel = 360 / WHEEL_REV.idle;
    startClocks(svg);         // runs under reduced motion too - it is the time
    startTree(svg);           // placed at rest; reduced motion poses it on hover
    startLifts(svg);          // placed at rest; only the loop moves them
    startJobs(svg);           // after the lifts: the Exchange House card rides its sign
    if (reduced) return;      // placed, but never animated
    flyLast = performance.now();
    flyRaf = requestAnimationFrame(flyStep);
  }

  function stopFlight() {
    if (flyRaf) cancelAnimationFrame(flyRaf);
    flyRaf = null;
    if (clockTimer) clearInterval(clockTimer);
    clockTimer = null;
  }

  /* Scenery placed in world space: [slug, x, y, displayWidth]. Framing reads
     this table too - when only LAYOUT was measured, the station and its line
     fell outside the opening view entirely. */
  var STATION_ID = "wm-station-journey";
  var SCENERY = [
    ["railway", 786, 1802, 2750],
    ["station", 3060, 1690, 680]
  ];

  /* ---------- painted buildings (ground at y=0, as the old painters were) ----------
     kind -> [art slug, display height]. Natural widths come from world-art.js,
     so aspect ratios are never hand-maintained. */
  var INK = "#5d4a33";
  /* Display heights. The six tallest are held where they are - they already set
     the valley's skyline, and growing them too would just restore the old
     crowding; everything else is up 18%, which reads as more substantial
     without pushing any neighbour into its label. */
  var ART = {
    castle:    ["kellies-castle", 415],
    hall:      ["town-hall", 281],       // held
    drill:     ["drill-tower", 267],     // held
    tower:     ["watchtower", 236],      // held
    fire:      ["fire-station", 225],    // held
    kiosk:     ["exchange-house", 166],
    post:      ["post-office", 141],     // held
    stall:     ["fruit-stall", 166],
    tree:      ["sorting-tree", 166],
    mill:      ["document-mill", 137],   // held
    school:    ["schoolhouse", 150],
    pavilion:  ["calm-garden", 150],
    library:   ["library", 150],
    barn:      ["warehouse", 145],
    counting:  ["counting-house", 200],   // 214 wide: the ordinary buildings' 205-250 (owner 2026-12-01)
    shed:      ["sorting-shed", 133],
    tavern:    ["tavern", 133],
    print:     ["print-shop", 175],
    tent:      ["number-tent", 116],
    generic:   ["schoolhouse", 150]
  };
  /* [displayWidth, displayHeight, slug] - shared by the building image and the
     night glow, which has to be sized from the building it is lighting. */
  function artSize(kind) {
    var a = ART[kind] || ART.generic;
    var slug = a[0], h = a[1];
    var nat = (window.WORLD_ART && window.WORLD_ART.buildings[slug]) || [h, h];
    return [Math.round(h * (nat[0] / nat[1])), h, slug];
  }
  function paint(kind) {
    var d = artSize(kind);
    var tree = treeArt(d);
    return '<image href="assets/world/buildings/' + d[2] + '.webp" ' +
      'x="' + (-Math.round(d[0] / 2)) + '" y="' + (-d[1]) + '" ' +
      'width="' + d[0] + '" height="' + d[1] + '"' +
      (tree ? ' mask="url(#wm-tree-holes)"' : liftsFor(d) ? ' mask="url(#wm-lift-' + d[2] + ')"' : '') + '/>' +
      millWheel(kind, d) + liftArt(d) + clockFace(d) + sootLids(d) + tree + jobArt(d);
  }
  /* The empty overlay groups for a work building's job (startJobs fills them),
     in the painting's source pixels like the lifts. The Watchtower's beam
     gradient rides along - there is one Watchtower, so the id is unique. */
  function jobArt(d) {
    var nat = window.WORLD_ART && window.WORLD_ART.buildings[d[2]];
    if (!JOB_BUILD[d[2]] || !nat) return "";
    var beam = d[2] === "watchtower" ? '<defs><radialGradient id="wm-job-beam" cx="0" cy=".5" r="1">' +
      '<stop offset="0" stop-color="#fff3a6" stop-opacity="1"/><stop offset=".55" stop-color="#fff3a6" stop-opacity=".55"/>' +
      '<stop offset="1" stop-color="#fff3a6" stop-opacity="0"/></radialGradient></defs>' : "";
    return beam + '<g class="wm-job" data-slug="' + d[2] + '" pointer-events="none" transform="translate(' +
      (-Math.round(d[0] / 2)) + ',' + (-d[1]) + ') scale(' + (d[0] / nat[0]).toFixed(5) + ',' + (d[1] / nat[1]).toFixed(5) +
      ')"><g class="wm-job-ink"></g><g class="wm-job-light"></g></g>';
  }
  function liftsFor(d) {
    var art = window.WORLD_ART || {};
    return art.sprites && art.sprites.lifts && art.sprites.lifts[d[2]];
  }
  /* The building's lifted parts: a mask erases them from the painting (an
     overlay cannot), the plate fills behind, and each part sits in a group
     the loop transforms. Keyed by the art slug, in source pixels. */
  function liftArt(d) {
    var L = liftsFor(d), nat = window.WORLD_ART && window.WORLD_ART.buildings[d[2]];
    if (!L || !nat) return "";
    var x0 = -Math.round(d[0] / 2), y0 = -d[1], P = L.plate;
    var tf = 'translate(' + x0 + ',' + y0 + ') scale(' +
      (d[0] / nat[0]).toFixed(5) + ',' + (d[1] / nat[1]).toFixed(5) + ')';
    var box = 'x="' + x0 + '" y="' + y0 + '" width="' + d[0] + '" height="' + d[1] + '"';
    var at = function (o) { return 'x="' + o.at[0] + '" y="' + o.at[1] + '" width="' + o.w + '" height="' + o.h + '"'; };
    var base = 'assets/world/sprites/lift-' + d[2] + '-';
    var s = '<defs><mask id="wm-lift-' + d[2] + '" maskUnits="userSpaceOnUse" ' + box + '>' +
      '<rect ' + box + ' fill="#fff"/><g transform="' + tf + '"><image href="' + base + 'holes.webp" ' + at(P) + '/></g></mask></defs>' +
      '<g class="wm-lift" data-slug="' + d[2] + '" pointer-events="none" transform="' + tf + '">' +
      '<image href="' + base + 'plate.webp" ' + at(P) + '/>';
    L.parts.forEach(function (p) {
      s += '<g class="wm-lift-part" data-name="' + p.name + '"><image href="' + base + p.name + '.webp" ' + at(p) + '/></g>';
    });
    return s + '</g>';
  }
  function sootLids(d) {
    var nat = window.WORLD_ART && window.WORLD_ART.buildings[d[2]];
    if (d[2] !== SOOT.slug || !nat) return "";
    var s = '<g class="wm-soot" pointer-events="none" transform="translate(' + (-Math.round(d[0] / 2)) + ',' + (-d[1]) +
      ') scale(' + (d[0] / nat[0]).toFixed(5) + ',' + (d[1] / nat[1]).toFixed(5) + ')">';
    SOOT.eyes.forEach(function (e) {
      s += '<ellipse class="wm-soot-lid" cx="' + e[0] + '" cy="' + e[1] + '" rx="' + SOOT.r + '" ry="' + SOOT.r +
        '" transform="scale(1,0)"/>';
    });
    return s + '</g>';
  }
  /* The tree drawn without its medallions (masked), the fill behind them, the
     BST edges, then each medallion in a sway group whose clip hides a lifted
     rope above its knot. All in the tree's source pixels. */
  function treeArt(d) {
    var art = window.WORLD_ART || {};
    var M = art.sprites && art.sprites["tree-medallions"];
    var nat = art.buildings && art.buildings[d[2]];
    if (d[2] !== "sorting-tree" || !M || !nat) return "";
    var x0 = -Math.round(d[0] / 2), y0 = -d[1], P = M.plate;
    var tf = 'translate(' + x0 + ',' + y0 + ') scale(' +
      (d[0] / nat[0]).toFixed(5) + ',' + (d[1] / nat[1]).toFixed(5) + ')';
    var box = 'x="' + x0 + '" y="' + y0 + '" width="' + d[0] + '" height="' + d[1] + '"';
    var at = function (o) { return 'x="' + o.at[0] + '" y="' + o.at[1] + '" width="' + o.w + '" height="' + o.h + '"'; };
    var s = '<defs><mask id="wm-tree-holes" maskUnits="userSpaceOnUse" ' + box + '>' +
      '<rect ' + box + ' fill="#fff"/><g transform="' + tf + '">' +
      '<image href="assets/world/sprites/tree-holes.webp" ' + at(P) + '/></g></mask>';
    ["3", "8", "13"].forEach(function (v) {
      var p = M.pieces[v];
      s += '<clipPath id="wm-tree-c' + v + '"><rect x="' + (p.pivot[0] - 60) + '" y="' + (p.pivot[1] - 1) +
        '" width="120" height="220"/></clipPath>';
    });
    s += '</defs><g class="wm-tree" pointer-events="none" transform="' + tf + '">' +
      '<image class="wm-tree-fill" href="assets/world/sprites/tree-plate.webp" ' + at(P) + '/>' +
      '<g class="wm-tree-lines"><path class="wm-tree-edge"/><path class="wm-tree-edge"/>' +
      '<path class="wm-tree-core"/><path class="wm-tree-core"/></g>';
    ["3", "8", "13"].forEach(function (v) {
      var p = M.pieces[v];
      s += '<g class="wm-tree-sway" data-v="' + v + '">' +
        '<line class="wm-tree-ext" x1="' + p.pivot[0] + '" y1="' + p.pivot[1] + '" x2="' + p.pivot[0] +
        '" y2="' + p.pivot[1] + '" style="display:none"/>' +
        '<g clip-path="url(#wm-tree-c' + v + ')"><g class="wm-tree-move">' +
        '<image class="wm-tree-piece" href="assets/world/sprites/tree-m' + v + '.webp" ' + at(p) + '/></g></g></g>';
    });
    return s + '<circle class="wm-tree-glint" r="6" opacity="0"/></g>';
  }
  /* Keyed by the ART, not the kind: any building drawn with a clocked painting
     gets its live clock. Same source-pixel transform as the wheel. */
  function clockFace(d) {
    var art = window.WORLD_ART || {};
    var m = art.sprites && art.sprites["clock-" + d[2]];
    var nat = art.buildings && art.buildings[d[2]];
    if (!m || !nat) return "";
    return '<g class="wm-clock" pointer-events="none" transform="translate(' +
      (-Math.round(d[0] / 2)) + ',' + (-d[1]) + ') scale(' +
      (d[0] / nat[0]).toFixed(5) + ',' + (d[1] / nat[1]).toFixed(5) + ')">' +
      '<image href="assets/world/sprites/clock-' + d[2] + '.webp" x="' + m.at[0] + '" y="' + m.at[1] +
      '" width="' + m.w + '" height="' + m.h + '"/>' +
      '<g class="wm-clock-hands" transform="translate(' + m.centre[0] + ',' + m.centre[1] + ')">' +
      '<line class="wm-clock-h" x1="0" y1="0" x2="0" y2="' + (-m.r * 0.5).toFixed(2) + '" stroke-width="1.5"/>' +
      '<line class="wm-clock-m" x1="0" y1="0" x2="0" y2="' + (-m.r * 0.8).toFixed(2) + '" stroke-width="0.95"/>' +
      '<circle r="1.1"/></g></g>';
  }
  /* Laid in the building's own source pixels, then scaled exactly as the
     building image is stretched (x and y separately - its width is rounded),
     so the strip registers on the painted wheel pixel for pixel. */
  function millWheel(kind, d) {
    var art = window.WORLD_ART || {};
    var m = art.sprites && art.sprites["mill-wheel"];
    var nat = art.buildings && art.buildings[d[2]];
    if (kind !== "mill" || !m || !nat) return "";
    return '<g class="wm-wheel" pointer-events="none" transform="translate(' +
      (-Math.round(d[0] / 2)) + ',' + (-d[1]) + ') scale(' +
      (d[0] / nat[0]).toFixed(5) + ',' + (d[1] / nat[1]).toFixed(5) + ')">' +
      '<svg x="' + m.at[0] + '" y="' + m.at[1] + '" width="' + m.w + '" height="' + m.h +
      '" viewBox="0 0 ' + m.w + ' ' + m.h + '" overflow="hidden">' +
      '<image class="wm-wheel-strip" href="assets/world/sprites/mill-wheel.webp" x="0" y="0" ' +
      'width="' + (m.w * m.frames) + '" height="' + m.h + '"/></svg></g>';
  }
  /* Buildings used to carry their own night glow: an ellipse sized from the
     building and centred ON it, which is the signature of a light SOURCE and
     read as eighteen radioactive houses. A building is not a lamp. The valley's
     light now comes from the lamp posts below, and nothing is emitted here. */

  /* Lamp posts - the only light in the valley after dark.
     A lamp stands BESIDE THE BUILDING IT LIGHTS, a stride from its wall, the way
     a real house has a light by its door. The first layout put one lamp midway
     between each pair of buildings, which is where a surveyor would put it and
     nowhere a villager would: the posts stood alone in open meadow lighting bare
     grass while the houses beside them stayed dark. Measured afterwards, 15 of
     the 18 buildings were receiving exactly ZERO light.
     Wide civic buildings (Town Hall, Fire Station) get a flanking PAIR at the
     entrance rather than one lamp at a far corner - both because that is what
     flanks real steps, and because a single pool cannot span 493 units of frontage.
     Every post is measured: clear of every other post, standing on dry ground
     (sampled from the plate - an earlier pass put the Mill's lamp in the river),
     and never overlapping a building it stands BEHIND.
     Four buildings are NOT here: the Watchtower, Drill Tower, Kellie's Castle
     and the Train Station light themselves - see SELF_LIT.
     [x, y, poolRadius, postHeight] */
  var LAMPS = [
    [1310, 755, 289, 72],   // Calm Garden - garden lamp
    [1816, 826, 336, 84],   // Document Mill
    [2524, 882, 282, 84],   // Post Office
    [2316, 884, 304, 84],   // Warehouse
    [1227, 935, 291, 84],   // Sorting Shed
    [2096, 948, 278, 84],   // Tavern
    [1896, 1032, 291, 84],  // Exchange House
    [2691, 1065, 208, 72],  // Number Tent - garden lamp
    [1685, 1082, 328, 72],  // Fruit Stall - garden lamp over the awning
    [894,  1149, 269, 72],  // The Sorting Tree - garden lamp
    [2307, 1219, 297, 84],  // Schoolhouse
    [2606, 1248, 315, 84],  // Library
    [1339, 1290, 287, 84],  // Print Shop
    [2626, 1360, 360, 96],  // Fire Station - west of the doors
    [2897, 1416, 317, 96],  // Fire Station - east of the doors
    [2314, 1671, 420, 96],  // Town Hall - west flank
    [2844, 1671, 420, 96]   // Town Hall - east flank
  ];
  /* Post height by role rather than one size for all: civic 96, ordinary 84,
     garden 72. Three sizes read as a village that grew; one reads as a kit. */
  var LAMP_H = 84;      // ~55% of a typical house: a post, not a tower

  /* ---------- buildings that carry their own light ----------
     A lamp post beside a lighthouse is redundant, and it looked it. These four
     already have a light source PAINTED IN - the watchtower's open gallery, the
     drill tower's burning brazier, the castle's windows, and the station's own
     lamp on the platform - so they light themselves and have no post.
     The old whole-building halo failed because it was sized from the building
     and centred ON it. These are the opposite: small, and pinned to the spot the
     light actually comes from, measured off the sprite.
     [fx, fy, rx, ry, class] - fx/fy are fractions of the art's box (fy from its
     TOP), rx/ry are fractions of its WIDTH, so anchors survive a resize. */
  var SELF_LIT = {
    tower: [                                   // Watchtower - a lighthouse
      [0.50, 0.17, 0.26, 0.26, "wm-lantern"]   // the lamp burning in its gallery
    ],                                         // ...its sweep is lighthouseBeam()
    drill: [                                   // Drill Tower
      [0.50, 0.15, 0.40, 0.40, "wm-flame"],    // the brazier, measured
      [0.50, 1.00, 0.80, 0.30, "wm-flame"]     // firelight down the frame
    ],
    /* Kellie's Castle: its WINDOWS and nothing else. These ten are measured -
       connected components of the pale arched glazing against the dark brick.
       Detecting DARK openings instead found crenellation shadows and hillside
       foliage and missed every real window, which is what put the first set of
       glows on bushes. */
    castle: [
      [0.283, 0.193, 0.030, 0.040, ""], [0.300, 0.192, 0.030, 0.040, ""],
      [0.296, 0.349, 0.032, 0.045, ""], [0.397, 0.380, 0.030, 0.042, ""],
      [0.441, 0.378, 0.032, 0.043, ""], [0.490, 0.378, 0.032, 0.043, ""],
      [0.539, 0.374, 0.033, 0.043, ""], [0.396, 0.511, 0.030, 0.042, ""],
      [0.490, 0.514, 0.032, 0.043, ""], [0.541, 0.524, 0.032, 0.038, ""]
    ],
    /* Train Station: its own painted platform lamp, and its windows. The lamp
       anchor is the LANTERN HEAD - the earlier 0.22/0.29 sat on the post's
       shaft, which is why the glow looked shifted off the lamp. */
    station: [
      /* The platform lamp, in two coats: a wide halo and a tight core on the
         same anchor. Screen-blended they stack, so the lamp burns brighter at
         its centre than one ellipse can - raising a single one's radius only
         spreads the same light thinner. */
      [0.180, 0.268, 0.115, 0.115, ""],        // the lamp it already carries
      [0.180, 0.268, 0.062, 0.062, ""],        // ...its inner bloom
      [0.180, 0.268, 0.030, 0.030, ""],        // ...and its hot centre
      [0.315, 0.369, 0.027, 0.029, ""], [0.375, 0.385, 0.027, 0.029, ""],
      [0.435, 0.401, 0.027, 0.029, ""], [0.495, 0.417, 0.027, 0.029, ""],
      [0.560, 0.434, 0.027, 0.029, ""], [0.625, 0.451, 0.027, 0.029, ""],
      [0.692, 0.474, 0.026, 0.028, ""]         // the ticket window
    ]
  };

  /* The Watchtower's sweep. A lighthouse is not a brighter lamp - it is a BEAM
     that turns, and that motion is the whole read. Two opposed wedges pivot on
     the lantern and turn about Z - a true circle in the plane of the screen.
     There is deliberately NO vertical scale here. Earlier versions flattened
     this group (0.42, then 0.7) to sit the light on the ground plane, but
     squashing a Z rotation into an ellipse is precisely what makes it read as
     a tilt about X: the beam foreshortens and stretches through every pass.
     Unscaled, the beam keeps one length the whole way round, which is what
     turning about the tower's own axis looks like.
     Drawn after the buildings so no roof clips it as it comes round. */
  function lighthouseBeam(cx, cy) {
    var R = 640, half = 10 * Math.PI / 180;
    var x1 = (R * Math.cos(-half)).toFixed(1), y1 = (R * Math.sin(-half)).toFixed(1);
    var x2 = (R * Math.cos(half)).toFixed(1), y2 = (R * Math.sin(half)).toFixed(1);
    var wedge = '<path d="M0 0 L' + x1 + ' ' + y1 + ' A' + R + ' ' + R +
                ' 0 0 1 ' + x2 + ' ' + y2 + ' Z" fill="url(#wm-beam)"/>';
    return '<g class="wm-lighthouse wm-night-only" pointer-events="none" ' +
      'transform="translate(' + cx + ',' + cy + ')">' +
      '<g class="wm-beam-spin">' + wedge +
      '<g transform="rotate(180)">' + wedge + '</g></g></g>';
  }

  /* Glows for one self-lit building, given where its art sits in the CURRENT
     coordinate space - buildings are drawn in a translated group (x0 = -w/2,
     y0 = -h) while the station is placed absolutely, so the box is passed in
     rather than assumed. */
  function selfLit(key, x0, y0, w, h) {
    var pts = SELF_LIT[key];
    if (!pts) return "";
    var s = "";
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      s += '<ellipse class="wm-selflit wm-night-only ' + p[4] + '" ' +
        'cx="' + Math.round(x0 + p[0] * w) + '" cy="' + Math.round(y0 + p[1] * h) + '" ' +
        'rx="' + Math.round(p[2] * w) + '" ry="' + Math.round(p[3] * w) + '" ' +
        'fill="url(#wm-pool)" pointer-events="none"/>';
    }
    return s;
  }
  /* How flat the ground pool lies. At 0.30 the pool was so squashed that a
     building standing 100 units upslope sat at 2.5x its vertical radius and
     caught nothing at all - Town Hall's own lamp delivered zero. */
  var LAMP_POOL_FLATTEN = 0.45;

  /* One lamp: its ground pool, then the post standing in it. The whole group is
     night-only, so no unlit posts clutter the day map.
     Called AFTER the buildings are drawn, so the pool falls ACROSS their feet -
     drawn before them it would light bare meadow and leave the village dark,
     which is the entire point of the exercise. */
  function lampNode(lx, ly, rx, i, ph) {
    var m = window.WORLD_ART && window.WORLD_ART.sprites && window.WORLD_ART.sprites.lamp;
    if (!m) return "";
    var h = ph || LAMP_H, k = h / m.h, w = m.w * k;
    var id = "wm-lampclip-" + i;
    return '<g class="wm-lamp wm-night-only" style="--ldelay:' + (i * 0.35).toFixed(2) + 's" ' +
      'pointer-events="none">' +
      '<ellipse class="wm-lamp-pool" cx="' + lx + '" cy="' + ly + '" rx="' + rx +
        '" ry="' + Math.round(rx * LAMP_POOL_FLATTEN) + '" fill="url(#wm-pool)"/>' +
      '<g transform="translate(' + (lx - w / 2).toFixed(1) + ',' + (ly - h) +
        ') scale(' + k.toFixed(4) + ')">' +
      '<clipPath id="' + id + '"><rect x="0" y="0" width="' + m.w + '" height="' + m.h + '"/></clipPath>' +
      /* The post's true footprint, stated so it can be measured. The <image> is
         the whole 14-frame STRIP and getBoundingClientRect ignores SVG clipping,
         so measuring the image reports a lamp fourteen frames wide - and its
         left edge slides as the switch-on plays. This rect is the clip window
         itself: invisible, inert, and the same box whatever frame is showing. */
      '<rect class="wm-lamp-post" x="0" y="0" width="' + m.w + '" height="' + m.h + '" fill="none"/>' +
      '<g clip-path="url(#' + id + ')">' +
      /* The strip holds frames 1-14 and the CSS holds the LAST one, so the
         travel stops one frame short of the strip's end - running the full
         width would hold a blank frame past the final lamp. */
      '<image class="wm-lamp-img" href="assets/world/sprites/lamp.webp" x="0" y="0" ' +
      'width="' + (m.w * m.frames) + '" height="' + m.h + '" ' +
      'style="--travel:' + (-m.w * (m.frames - 1)) + 'px;--steps:' + (m.frames - 1) + '"/>' +
      "</g></g></g>";
  }

  /* Story marks the label-free art dropped. These are not labels - they are the
     point of the building that carries them. The tree's 3/8/13 tags were drawn
     here while the art lacked them; the current tree art has them painted in, so
     only the tent's sum is still needed - drawing both would stack tags on tags.
     Sized from the building so it tracks any change to display height, and
     non-interactive so the click target is unaffected. */
  function storyMarks(kind) {
    var d = artSize(kind), w = d[0], h = d[1];
    if (kind === "tent") {
      var bw = Math.round(w * 0.34), bh = Math.round(h * 0.17), by = Math.round(-h * 0.56);
      return '<g pointer-events="none">' +
        '<rect x="' + (-Math.round(bw / 2)) + '" y="' + by + '" width="' + bw + '" height="' + bh +
        '" rx="3" fill="#f2e3bd" stroke="' + INK + '" stroke-width="1.8"/>' +
        '<text x="0" y="' + (by + Math.round(bh * 0.74)) + '" text-anchor="middle" font-size="' +
        Math.round(bh * 0.66) + '" font-weight="700" fill="' + INK + '">1+2</text></g>';
    }
    return "";
  }

  /* ---------- state ---------- */
  var open = false, overlay = null, panG = null, suuG = null, svgEl = null;
  var legendEl = null, legendBtnEl = null, zoomEl = null, hoverEl = null, hoverProject = null;
  var legendAutoFolded = false; // one-shot per page-load session, not per mount
  var hoverCapable = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var tx = 0, ty = 0, scale = 1;
  /* The world is a FIXED design space; the plate's pixel size is only a quality
     knob. Deriving world units from plate pixels meant that re-exporting the art
     at a higher resolution silently moved all 18 buildings - LAYOUT coordinates
     are world units, and the world would have grown out from under them. Only
     the plate's ASPECT is read here, so the plate can be re-rendered at any
     resolution without touching a single placement. */
  var WORLD_W = 3840;    // world units across; LAYOUT lives in these
  var PLATE_PX = (window.WORLD_ART && window.WORLD_ART.plate) || [1920, 1060];  // only reached if world-art.js is missing
  var PLATE = { w: WORLD_W, h: Math.round(WORLD_W * PLATE_PX[1] / PLATE_PX[0]) };
  var WORLD = { x0: 0, y0: 0, x1: PLATE.w, y1: PLATE.h };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function projects() {
    return (window.PORTFOLIO_APP && window.PORTFOLIO_APP.content) ? window.PORTFOLIO_APP.content.projects : [];
  }

  /* ---------- ambient sprite loops ----------
     One strip image inside a clip window, slid one frame at a time by CSS
     steps(). --fw/--frames drive the keyframe, so one rule animates them all.

     Two nested groups on purpose: the OUTER one carries the base placement as a
     transform attribute, the INNER one gets the CSS drift animation. A CSS
     transform would otherwise replace the attribute outright and snap the
     sprite to the world origin. Passing a drift makes the thing travel instead
     of flapping on the spot - what "flying freely" needs. */
  var seqId = 0;
  function seq(name, x, y, scale, dur, drift) {
    var m = window.WORLD_ART && window.WORLD_ART.sprites[name];
    if (!m) return "";
    var id = "wm-clip-" + (seqId++);
    var inner = '<g clip-path="url(#' + id + ')">' +
      '<image class="wm-seq" href="assets/world/sprites/' + name + '.webp" ' +
      'x="0" y="0" width="' + (m.w * m.frames) + '" height="' + m.h + '" ' +
      'style="--fw:' + m.w + ';--frames:' + m.frames + ';--dur:' + dur + 's"/></g>';
    if (drift) {
      inner = '<g class="wm-fly" style="--dx:' + drift.dx + 'px;--dy:' + drift.dy +
        'px;--fdur:' + drift.dur + 's">' + inner + "</g>";
    }
    return '<g class="wm-seq-holder" transform="translate(' + x + ',' + y + ') scale(' + scale + ')">' +
      '<clipPath id="' + id + '"><rect x="0" y="0" width="' + m.w + '" height="' + m.h + '"/></clipPath>' +
      inner + "</g>";
  }

  /* Single-image world scenery (station, track, train). Sized from world-art.js
     the same way buildings are, so only a display width is specified here. */
  function scenery(name, x, y, w) {
    var nat = window.WORLD_ART && window.WORLD_ART.scenery && window.WORLD_ART.scenery[name];
    if (!nat) return "";
    var h = Math.round(w * nat[1] / nat[0]);
    // the rail art carries its own slope now, so nothing here needs rotating
    return '<image href="assets/world/scenery/' + name + '.webp" ' +
      'x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>';
  }

  /* One label board, tucked tight under its building's base. The board used to
     hang 14-40 units below, far enough that the Document Mill's reached the
     Warehouse; 3-25 keeps every label over its own footprint. */
  function board(id, x, y, text) {
    var bw = Math.max(58, text.length * 7 + 16);
    return '<g class="wm-board" data-id="' + id + '" transform="translate(' + x + ',' + y + ')">' +
      '<rect x="' + (-Math.round(bw / 2)) + '" y="3" width="' + bw + '" height="22" rx="5" ' +
      'fill="#f7ecd2" stroke="' + INK + '" stroke-width="1.6"/>' +
      '<text x="0" y="18.5" text-anchor="middle" font-size="13" font-weight="600" fill="' + INK + '">' +
      text + '</text></g>';
  }

  /* ---------- build the valley SVG (day, or night when the site is dark) ---------- */
  function valleySvg() {
    var ps = projects();
    var placed = [], southSeat = 0;
    ps.forEach(function (p) {
      var L = layoutOf(p.id);
      // a project with no painted building yet stays off the map rather than
      // borrowing a copy of the Schoolhouse; it is still in the list and deck
      if (!L && UNMAPPED[p.id]) return;
      if (!L) { L = { x: 620 + (southSeat++) * 150, y: 920, kind: "generic", label: p.title.slice(0, 16) }; }
      placed.push({ p: p, L: L });
    });

    var s = '<svg id="wm-svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid meet">';
    s += '<defs>' +
         /* The pool a lamp throws on the ground. It is now the valley's only
            light after dark, so it carries the brighter stops the old
            building bloom used - a warm core with a fast falloff. */
         '<radialGradient id="wm-pool" cx=".5" cy=".5" r=".5">' +
         '<stop offset="0" stop-color="rgba(255,224,150,.55)"/><stop offset=".4" stop-color="rgba(255,206,120,.26)"/><stop offset="1" stop-color="rgba(255,196,110,0)"/></radialGradient>' +
         /* The lighthouse beam. userSpaceOnUse pins the gradient to the beam's
            PIVOT - left on objectBoundingBox it centres on the wedge's bbox
            instead, so the bright end would sit halfway down the shaft. */
         '<radialGradient id="wm-beam" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="640">' +
         '<stop offset="0" stop-color="rgba(255,242,205,.50)"/><stop offset=".45" stop-color="rgba(255,232,180,.15)"/><stop offset="1" stop-color="rgba(255,226,170,0)"/></radialGradient>' +
         /* The engine's headlamp. Its own gradient rather than wm-beam's: that
            one fades over 640 units and the headlamp only throws 330, so
            borrowing it would leave the beam still bright at its cut end. */
         '<radialGradient id="wm-head" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="330">' +
         '<stop offset="0" stop-color="rgba(255,240,196,.62)"/><stop offset=".45" stop-color="rgba(255,230,172,.20)"/><stop offset="1" stop-color="rgba(255,222,160,0)"/></radialGradient>' +
         /* A hard-edged ellipse under a building reads as a sticker's shadow.
            Blurring it turns the contact into a pool the meadow absorbs, which
            is most of what makes a cut-out look like it is standing there. */
         '<filter id="wm-soft" x="-60%" y="-60%" width="220%" height="220%">' +
         '<feGaussianBlur stdDeviation="7"/></filter></defs>';
    s += '<g id="wm-pan">';
    // The painted valley - one plate, filling the whole clamped world. Night is
    // the same view repainted, so the two swap rather than one being tinted into
    // the other: no tint turns a noon sky into a moonlit one with a moon in it.
    function plateImage(file, cls) {
      return '<image class="wm-plate ' + cls + '" href="assets/world/' + file + '" x="0" y="0" ' +
             'width="' + PLATE.w + '" height="' + PLATE.h + '" ' +
             'preserveAspectRatio="xMidYMid slice"/>';
    }
    s += plateImage("valley.webp", "wm-day-only");
    s += plateImage("valley-night.webp", "wm-night-only");

    /* Railway along the southern meadow, station on its eastern end, both from
       the blueprint. Laid before the buildings so the village sits in front. */
    SCENERY.forEach(function (o) {
      var art = scenery(o[0], o[1], o[2], o[3]);
      // the train is laid between them, so the platform hides it at rest
      if (o[0] !== "station") { s += art + (o[0] === "railway" ? trainNode() : ""); return; }
      /* The station is the one place here that is not a project. It opens the
         journey - the timeline is literally a line of stations - so the biggest
         new asset in the valley does something when a visitor tries it. */
      var nat = window.WORLD_ART && window.WORLD_ART.scenery && window.WORLD_ART.scenery[o[0]];
      var sh = nat ? Math.round(o[3] * nat[1] / nat[0]) : 200;
      s += '<g class="wm-b wm-station" data-id="' + STATION_ID + '" tabindex="0" role="button" ' +
        'aria-label="Train Station - open my journey">' + art +
        // the station's lamp is painted into its own art - light THAT, rather
        // than standing a second post beside it
        selfLit("station", o[1], o[2], o[3], sh) +
        '<rect class="wm-hit" x="' + o[1] + '" y="' + o[2] + '" width="' + o[3] +
        '" height="' + sh + '" fill="transparent"/></g>';
    });

    /* The train runs the line on a long loop. It fades at both ends of the run
       so the restart is never seen as a jump - a hard reset on a linear
       translate reads as broken rather than as a timetable. */
    /* Ambient life. Frame sizes are capped at 128px, so a sprite left at scale 1
       renders as tall as a house - birds and butterflies need to be small
       against the buildings, not equal to them. Fliers carry a drift so they
       cross the valley instead of flapping on one spot. */
    s += seq("smoke", 1650,  770, 0.30, 1.6);      // Document Mill chimney
    s += seq("smoke", 1205, 1215, 0.30, 2.1);      // Print Shop chimney

    /* Sky traffic. Real sky is a mix - some birds travel alone, some hold a
       loose group - so it is built as a mix rather than a uniform scatter. Most
       head left to right; a couple cross the other way, because a sky where
       everything moves one direction reads as a conveyor belt. */
    FLIERS = [];
    FLIERS.push(bird( 1, 120, 300), bird( 1, 200, 420), bird( 1, 300, 520),
                bird( 1, 150, 360), bird(-1, 240, 460), bird(-1, 130, 330));

    /* Two flocks. Members trail their leader and flex around it, so the shape
       bends through a turn instead of sliding across as one rigid piece. */
    var lead = bird(1, 170, 340); lead.s = 0.62; lead.spd = 64;
    FLIERS.push(lead,
      follower(lead,  62, -28, 0.54), follower(lead,  64,  29, 0.56),
      follower(lead, 126, -54, 0.47), follower(lead, 129,  56, 0.49));

    var lead2 = bird(1, 90, 210); lead2.s = 0.42; lead2.spd = 44;
    FLIERS.push(lead2,
      follower(lead2, 78,  24, 0.37), follower(lead2, 44, -36, 0.39));

    for (var bi = 0; bi < FLIERS.length; bi++) s += flierNode("bird");

    /* Butterflies potter over open meadow, each round its own patch, kept clear
       of every building so none flits across a roof. */
    [[1750, 1450, 190], [1900, 1560, 160], [2280, 1560, 200],
     [2050, 1490, 170], [1640, 1580, 150]].forEach(function (p) {
      FLIERS.push(butterfly(p[0], p[1], p[2]));
      s += flierNode("butterfly");
    });

    /* A balloon high over the valley, drifting the long way across. */
    s += seq("balloon", 900, 250, 0.78, 2.6, { dx: 2400, dy: -110, dur: 150 });

    /* Two passes. Every building is drawn first, then every label on top, so a
       neighbour can never cover a label - packed blueprint spacing made the
       Warehouse sit over the Document Mill's board and read as "Document M".
       The hit rect tracks the building's real size now that heights vary from
       113 to 234; the old fixed 160x200 was tuned for uniformly larger art. */
    placed.forEach(function (pl) {
      var d = artSize(pl.L.kind);
      var hw = Math.round(d[0] / 2) + 10, hh = d[1] + 16;
      s += '<g class="wm-b" data-id="' + pl.p.id + '" transform="translate(' + pl.L.x + "," + pl.L.y + ')">' +
        // No night light of its own - a building emits nothing. The only lamp
        // in the valley is a lamp. This is the daytime contact shadow.
        '<ellipse filter="url(#wm-soft)" cx="0" cy="5" rx="' + Math.round(d[0] * 0.44) + '" ry="' + Math.round(d[1] * 0.10) + '" fill="rgba(58,48,28,.20)"/>' + paint(pl.L.kind) +
        // the four that carry their own light; art spans -w/2..w/2 and -h..0
        selfLit(pl.L.kind, -d[0] / 2, -d[1], d[0], d[1]) +
        storyMarks(pl.L.kind) +
        '<rect class="wm-hit" x="' + (-hw) + '" y="' + (-d[1] - 8) + '" width="' + (hw * 2) + '" height="' + hh + '" fill="transparent"/></g>';
    });

    /* Lamps after the buildings, so each pool falls across the feet of the pair
       it lights rather than behind them. */
    LAMPS.forEach(function (L, i) { s += lampNode(L[0], L[1], L[2], i, L[3]); });

    // the Watchtower's sweep, pivoting on its lantern gallery
    (function () {
      var W = layoutOf("ssrs-monitor"), d = artSize("tower");
      if (W) s += lighthouseBeam(W.x, W.y - Math.round(d[1] * 0.83));
    })();

    // labels layer - above every building, never occluded by one
    s += '<g id="wm-labels">';
    (function () {
      var st = SCENERY[1];   // station
      var nat = window.WORLD_ART && window.WORLD_ART.scenery && window.WORLD_ART.scenery.station;
      var base = st[2] + (nat ? Math.round(st[3] * nat[1] / nat[0]) : 269);
      // sit the label on the platform, not across the rails below it
      s += board(STATION_ID, st[1] + Math.round(st[3] / 2), base - 52, "Train Station");
    })();
    placed.forEach(function (pl) { s += board(pl.p.id, pl.L.x, pl.L.y, pl.L.label); });
    s += "</g>";

    // Suu wanders the map too
    s += '<g id="wm-suu" transform="translate(1050,890)">' +
      '<ellipse cx="0" cy="12" rx="14" ry="4" fill="rgba(60,50,30,.2)"/>' +
      '<path d="M0 -18 C-11 -18 -14 -8 -13 -1 C-12 8 -7 11 0 11 C7 11 12 8 13 -1 C14 -8 11 -18 0 -18 Z" fill="#2a251d"/>' +
      '<circle cx="-4.5" cy="-5" r="3.6" fill="#fffdf4"/><circle cx="4.5" cy="-5" r="3.6" fill="#fffdf4"/>' +
      '<circle cx="-3.8" cy="-4.4" r="1.5" fill="#17130d"/><circle cx="5.2" cy="-4.4" r="1.5" fill="#17130d"/></g>';

    /* The tinted sheet that used to sit here is gone: it existed to fake night
       on the DAY plate, and there is a painted night plate now. Left in, it
       darkened an already-moonlit painting a second time. What still needs
       grading is the art on top of it - see .wm-night #wm-pan image in the CSS. */
    s += "</g></svg>";
    return s;
  }

  /* The station leaves the valley for the journey timeline - the one place on
     the map that is a section rather than a project. */
  function enterJourney() {
    closeMap();
    var el = document.getElementById("journey");
    if (el) el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  }

  /* ---------- detail panel ----------
     The map no longer draws its own panel. Every view of the projects
     destination opens the SAME parchment scroll (js/proj-scroll.js), so a
     project reads identically whether you arrived by clicking its building or
     by picking it out of the list. */
  function openDetail(p) {
    if (p.id === "vr-escape-room") { window.location.href = "kellie.html"; return; }
    if (p.id === "do-pipeline") WHEEL.working = true;     // eases back once the scroll closes
    window.PORTFOLIO_PROJ_SCROLL.open(p);
  }

  /* ---------- pan / zoom (camera clamped inside WORLD) ---------- */
  function viewRect(svg) {
    // the visible region in viewBox units (preserveAspectRatio="meet" centers
    // the 1600x1000 box, so the viewport can be wider or taller than it)
    var w = svg.clientWidth || 1600, h = svg.clientHeight || 1000;
    var m = Math.min(w / 1600, h / 1000) || 1;
    var vw = w / m, vh = h / m;
    return { x: 800 - vw / 2, y: 500 - vh / 2, w: vw, h: vh };
  }
  function toView(svg, clientX, clientY) {
    var r = svg.getBoundingClientRect();
    var m = Math.min(r.width / 1600, r.height / 1000) || 1;
    return { x: 800 + (clientX - (r.left + r.width / 2)) / m,
             y: 500 + (clientY - (r.top + r.height / 2)) / m };
  }
  /* Open on the village rather than on the world's top-left corner. At scale 1
     that corner is mostly sky and distant hills, so the arrival - the whole
     point of the valley - was landing on empty air with a couple of buildings
     clipped at the bottom edge. Frames the bounding box of every placed
     building, so it stays right whenever LAYOUT moves. Buildings are drawn
     upward from their base, hence the asymmetric vertical padding. */
  function frameBuildings() {
    if (!svgEl) return;
    var keys = Object.keys(LAYOUT);
    if (!keys.length) return;
    /* Measure each building's real extent rather than padding by a guess: the
       castle is twice the width of the fruit stall, so a single margin either
       clips the widest or wastes space around the rest. */
    var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    keys.forEach(function (k) {
      var L = layoutOf(k), d = artSize(L.kind), hw = d[0] / 2;
      if (L.x - hw < x0) x0 = L.x - hw;
      if (L.x + hw > x1) x1 = L.x + hw;
      if (L.y - d[1] < y0) y0 = L.y - d[1];
      if (L.y + 46 > y1) y1 = L.y + 46;        // label board bottom edge
    });
    SCENERY.forEach(function (o) {
      var nat = window.WORLD_ART && window.WORLD_ART.scenery && window.WORLD_ART.scenery[o[0]];
      if (!nat) return;
      var sh = o[3] * nat[1] / nat[0];
      if (o[1] < x0) x0 = o[1];
      if (o[1] + o[3] > x1) x1 = o[1] + o[3];
      if (o[2] < y0) y0 = o[2];
      if (o[2] + sh > y1) y1 = o[2] + sh;
    });
    var m = 260;                                // breathing room around the lot
    x0 -= m; x1 += m; y0 -= m; y1 += m;
    var v = viewRect(svgEl);
    scale = Math.min(v.w / (x1 - x0), v.h / (y1 - y0));
    tx = v.x + (v.w - (x1 - x0) * scale) / 2 - x0 * scale;
    ty = v.y + (v.h - (y1 - y0) * scale) / 2 - y0 * scale;
    applyPan();
  }

  function applyPan() {
    if (svgEl) {
      var v = viewRect(svgEl);
      // never zoom out past the painted world, never pan beyond its edges
      var minS = Math.max(v.w / (WORLD.x1 - WORLD.x0), v.h / (WORLD.y1 - WORLD.y0));
      scale = Math.min(2.6, Math.max(minS, scale));
      tx = Math.min(v.x - WORLD.x0 * scale, Math.max(v.x + v.w - WORLD.x1 * scale, tx));
      ty = Math.min(v.y - WORLD.y0 * scale, Math.max(v.y + v.h - WORLD.y1 * scale, ty));
    }
    panG.setAttribute("transform", "translate(" + tx + "," + ty + ") scale(" + scale + ")");
    // the scene editor's handles are screen boxes; they must follow a pan/zoom
    if (window.SCENE_EDITOR_API) window.dispatchEvent(new Event("wm-pan"));
  }
  function zoomAt(factor, cx, cy) {
    maybeAutoFoldLegend();
    var s0 = scale, s1 = Math.min(2.6, Math.max(0.2, s0 * factor));
    tx = cx - (cx - tx) * (s1 / s0);
    ty = cy - (cy - ty) * (s1 / s0);
    scale = s1;
    applyPan();
  }
  function wirePanZoom(svg) {
    var pointers = {}, lastDist = 0, moved = 0, downTarget = null;
    svg.addEventListener("pointerdown", function (ev) {
      pointers[ev.pointerId] = [ev.clientX, ev.clientY];
      moved = 0;
      downTarget = ev.target;
      try { svg.setPointerCapture(ev.pointerId); } catch (e) { /* synthetic events */ }
    });
    svg.addEventListener("pointermove", function (ev) {
      if (!pointers[ev.pointerId]) return;
      var ids = Object.keys(pointers);
      var prev = pointers[ev.pointerId];
      var r = svg.getBoundingClientRect();
      var k = 1 / (Math.min(r.width / 1600, r.height / 1000) || 1);   // css px -> viewBox units
      if (ids.length === 1) {
        maybeAutoFoldLegend();
        tx += (ev.clientX - prev[0]) * k;
        ty += (ev.clientY - prev[1]) * k;
        moved += Math.abs(ev.clientX - prev[0]) + Math.abs(ev.clientY - prev[1]);
        applyPan();
      } else if (ids.length === 2) {
        pointers[ev.pointerId] = [ev.clientX, ev.clientY];
        var a = pointers[ids[0]], b = pointers[ids[1]];
        var dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (lastDist) {
          var mid = toView(svg, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
          zoomAt(dist / lastDist, mid.x, mid.y);
        }
        lastDist = dist;
      }
      pointers[ev.pointerId] = [ev.clientX, ev.clientY];
    });
    function up(ev) {
      delete pointers[ev.pointerId];
      lastDist = 0;
    }
    svg.addEventListener("pointerup", up);
    svg.addEventListener("pointercancel", up);
    svg.addEventListener("wheel", function (ev) {
      ev.preventDefault();
      var pt = toView(svg, ev.clientX, ev.clientY);
      zoomAt(ev.deltaY < 0 ? 1.12 : 0.89, pt.x, pt.y);
    }, { passive: false });
    // treat as click only if the pointer barely moved; pointer capture makes
    // the click event land on the svg itself, so resolve the building from
    // the element the pointer actually went DOWN on
    svg.addEventListener("click", function (ev) {
      if (moved > 8) return;
      var src = (ev.target.closest && ev.target.closest(".wm-b")) ||
                (downTarget && downTarget.closest && downTarget.closest(".wm-b"));
      if (!src) return;
      var id = src.getAttribute("data-id");
      if (id === STATION_ID) { enterJourney(); return; }
      var p = null;
      projects().forEach(function (x) { if (x.id === id) p = x; });
      if (!p) return;
      walkSuuTo(src);
      if (id === "vr-escape-room") {
        setTimeout(function () { window.location.href = "kellie.html"; }, reduced ? 0 : 550);
        return;
      }
      openDetail(p);
    });
  }

  /* ---------- Suu: walks to what you click, and by WASD / arrows ---------- */
  var suuAnim = null, suuX = 1050, suuY = 890, suuFace = 1;
  var keys = { up: 0, down: 0, left: 0, right: 0 }, kbRaf = null, kbLast = 0;
  var KEYMAP = { w: "up", arrowup: "up", s: "down", arrowdown: "down",
                 a: "left", arrowleft: "left", d: "right", arrowright: "right" };
  function renderSuu(bob) {
    if (suuG) suuG.setAttribute("transform", "translate(" + suuX + "," + (suuY - (bob || 0)) + ") scale(" + suuFace + ",1)");
  }
  function walkSuuTo(buildingG) {
    if (!suuG) return;
    var m = /translate\(([-\d.]+)[ ,]([-\d.]+)\)/.exec(buildingG.getAttribute("transform"));
    if (!m) return;
    var txB = parseFloat(m[1]) - 95, tyB = parseFloat(m[2]) + 6;
    var sx = suuX, sy = suuY;
    suuFace = txB >= sx ? 1 : -1;
    if (reduced) { suuX = txB; suuY = tyB; renderSuu(0); return; }
    if (suuAnim) cancelAnimationFrame(suuAnim);
    var t0 = performance.now(), dur = 900;
    (function step(now) {
      var kk = Math.min(1, (now - t0) / dur);
      var e = 1 - Math.pow(1 - kk, 3);
      suuX = sx + (txB - sx) * e;
      suuY = sy + (tyB - sy) * e;
      renderSuu(Math.abs(Math.sin(kk * Math.PI * 5)) * 9);
      if (kk < 1) suuAnim = requestAnimationFrame(step); else suuAnim = null;
    })(t0);
  }
  function followSuu() {
    // nudge the camera so Suu stays inside the middle of the view
    if (!svgEl) return;
    var v = viewRect(svgEl);
    var px = tx + scale * suuX, py = ty + scale * suuY;
    var mX = v.w * 0.22, mY = v.h * 0.22;
    if (px < v.x + mX) tx += (v.x + mX) - px;
    else if (px > v.x + v.w - mX) tx -= px - (v.x + v.w - mX);
    if (py < v.y + mY) ty += (v.y + mY) - py;
    else if (py > v.y + v.h - mY) ty -= py - (v.y + v.h - mY);
    applyPan();
  }
  function kbStep(now) {
    kbRaf = null;
    if (!open || !suuG) return;
    var dx = keys.right - keys.left, dy = keys.down - keys.up;
    if (!dx && !dy) { renderSuu(0); return; }
    var dt = Math.min(0.05, (now - kbLast) / 1000);
    kbLast = now;
    var inv = 1 / Math.hypot(dx, dy);
    suuX = Math.max(WORLD.x0 + 70, Math.min(WORLD.x1 - 70, suuX + dx * inv * 320 * dt));
    // 720 = the painted horizon: measured on valley.webp, the lowest point at
    // which every column has turned to solid ground (grass/forest/rock). Above
    // it some columns are still sky or hazy far mountain, so that is as far
    // north as Suu can walk and still have ground under her feet.
    suuY = Math.max(720, Math.min(WORLD.y1 - 60, suuY + dy * inv * 320 * dt)); // stays on the ground
    if (dx) suuFace = dx > 0 ? 1 : -1;
    renderSuu(reduced ? 0 : Math.abs(Math.sin(now / 110)) * 7);
    followSuu();
    kbRaf = requestAnimationFrame(kbStep);
  }

  /* The list fallback that used to live here is gone: the shell's List View is
     the one list now, so a second one would be a second thing to keep in step
     with the content. */

  /* ---------- open / close ---------- */
  /* Hovering a building brightens its label. They are separate groups now, so
     the link is made by data-id rather than by CSS descent. Delegated, so it
     costs two listeners rather than one per building. */
  function wireLabelHover(svg) {
    function mark(ev, on) {
      var b = ev.target.closest && ev.target.closest(".wm-b");
      if (!b) return;
      if (b.getAttribute("data-id") === "do-pipeline") WHEEL.hover = on;
      // moving between a building's own parts fires out/over pairs - only a
      // real enter or leave counts (or each wiggle would flip the tree's search)
      var real = !(ev.relatedTarget && b.contains(ev.relatedTarget));
      if (real && on) {
        var lg = b.querySelector(".wm-lift");
        if (lg) LIFT.nudge[lg.getAttribute("data-slug")] = 6;          // the sign gets a push
        if (b.querySelector(".wm-soot")) LIFT.blinkAt = LIFT.clock;    // the soot notices you
      }
      var jg = real && b.querySelector(".wm-job");
      if (jg) JOBS.forEach(function (j) {
        if (j.node !== jg) return;
        j.hover = on;
        if (reduced) stepJobs(0);       // no loop runs: show (or clear) the end state now
      });
      if (TREE && b.querySelector(".wm-tree") && real) {
        if (TREE_S.hover && !on) TREE_S.right = !TREE_S.right;
        TREE_S.hover = on;
        if (reduced) stepTree(0);
      }
      var lab = svg.querySelector('#wm-labels .wm-board[data-id="' + b.getAttribute("data-id") + '"]');
      if (lab) lab.classList.toggle("is-hot", on);
    }
    svg.addEventListener("keydown", function (ev) {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      var b = ev.target.closest && ev.target.closest(".wm-station");
      if (!b) return;
      ev.preventDefault();
      enterJourney();
    });
    svg.addEventListener("mouseover", function (ev) { mark(ev, true); });
    svg.addEventListener("mouseout", function (ev) { mark(ev, false); });
  }

  function renderValley() {
    // paints (or repaints, on theme flip) the valley to match the site theme
    var night = document.documentElement.getAttribute("data-theme") === "dark";
    overlay.classList.toggle("wm-night", night);
    var old = document.getElementById("wm-svg");
    if (old) old.remove();
    overlay.insertAdjacentHTML("beforeend", valleySvg());
    panG = document.getElementById("wm-pan");
    suuG = document.getElementById("wm-suu");
    svgEl = document.getElementById("wm-svg");
    renderSuu(0);
    applyPan();
    wirePanZoom(svgEl);
    wireLabelHover(svgEl);
    wireHoverCard(svgEl);
    startFlight(svgEl);
  }

  /* ---------- legend card ----------
     Task 5 deleted the old wm-bar, which carried the only hint that the map
     had controls at all ("drag to wander - scroll to zoom - WASD / arrows
     walk Suu - click a building"). This restores that hint as a painted card
     instead of a text strip. The mouse-with-scroll-wheel and the four WASD
     keycaps are drawn inline - the library has no such icons - kept small,
     as glyphs rather than scenery. */
  function glyphMouse() {
    return '<svg class="wm-glyph" viewBox="0 0 24 24" width="19" height="19" ' +
      'aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="7" ' +
      'fill="none" stroke="currentColor" stroke-width="1.6"/>' +
      '<line x1="12" y1="2" x2="12" y2="9" stroke="currentColor" stroke-width="1.6"/>' +
      '<rect x="10.4" y="4.5" width="3.2" height="5.4" rx="1.6" fill="currentColor"/></svg>';
  }
  function glyphKeys() {
    function key(x, y, label) {
      return '<g transform="translate(' + x + ',' + y + ')">' +
        '<rect width="9.5" height="9.5" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.3"/>' +
        '<text x="4.75" y="7" text-anchor="middle" font-size="5.6" font-weight="700" ' +
        'fill="currentColor">' + label + "</text></g>";
    }
    return '<svg class="wm-glyph" viewBox="0 0 35 22" width="30" height="19" aria-hidden="true">' +
      key(12.5, 0, "W") + key(1, 11.5, "A") + key(12.5, 11.5, "S") + key(24, 11.5, "D") + "</svg>";
  }
  function legendRow(iconHtml, text) {
    var row = el("div", "wm-leg-row");
    row.insertAdjacentHTML("beforeend", iconHtml);
    row.appendChild(el("span", null, text));
    return row;
  }
  /* Collapsible per Task 11: a full legend permanently over the valley reads
     as a header band by another name. `pf-legend-open` in localStorage
     ("0"/"1") remembers the user's own choice; setLegendOpen() is the only
     writer, so it is also the single place a re-render must call from. */
  function setLegendOpen(isOpen) {
    if (legendEl) legendEl.classList.toggle("is-collapsed", !isOpen);
    if (legendBtnEl) {
      legendBtnEl.setAttribute("aria-expanded", String(isOpen));
      legendBtnEl.setAttribute("aria-label", isOpen ? "Hide the guide" : "Show the guide");
      layoutLegendHelp();
    }
    try { localStorage.setItem("pf-legend-open", isOpen ? "1" : "0"); } catch (e) { /* private mode */ }
  }
  function buildLegend() {
    var lg = el("div", "wm-legend");
    var saved = null;
    try { saved = localStorage.getItem("pf-legend-open"); } catch (e) { /* private mode */ }
    if (saved === "0") lg.classList.add("is-collapsed");
    if (saved === "1") lg.classList.add("is-reopened");
    var xBtn = el("button", "wm-legend-x", "×");
    xBtn.type = "button";
    xBtn.setAttribute("aria-label", "Hide the guide");
    xBtn.addEventListener("click", function () {
      setLegendOpen(false);
      if (legendBtnEl) legendBtnEl.focus({ preventScroll: true });
    });
    lg.appendChild(xBtn);
    lg.appendChild(el("h4", "wm-leg-h", "Explore the Valley"));
    /* assets/projects/, NOT art-source/. That tree is gitignored - zero files
       tracked - and publish-site.ps1 copies only css/, assets/ and js/. An
       <img> pointing into art-source/ renders on the authoring machine and 404s
       on a fresh clone and on the live site alike. The builder emits these two
       as glyph-*.webp for exactly this reason. */
    if (!hoverCapable) {
      /* Touch device: no hover, no keyboard - the mouse-drag and WASD rows
         below would describe affordances this device does not have. */
      lg.appendChild(legendRow(glyphMouse(), "Drag to explore"));
      lg.appendChild(legendRow(
        '<img class="wm-glyph" src="assets/projects/glyph-click.webp" alt="" width="19" height="19">',
        "Tap a place to open it"));
      return lg;
    }
    lg.appendChild(legendRow(glyphMouse(), "Drag to wander"));
    lg.appendChild(legendRow(
      '<img class="wm-glyph" src="assets/projects/glyph-click.webp" alt="" width="19" height="19">',
      "Click a building to open it"));
    lg.appendChild(legendRow(
      '<img class="wm-glyph" src="assets/projects/glyph-zoom.webp" alt="" width="19" height="19">',
      "Scroll to zoom"));
    lg.appendChild(legendRow(glyphKeys(), "WASD / arrows walk Suu"));
    return lg;
  }
  /* Normalized browser-local placement survives map remounts and resizing.
     Reserve a readable guide beneath the button, including on short screens. */
  var legendHelpPosition = null;
  var LEGEND_HELP_KEY = "pf-map-help-position-v1";
  function helpClamp(value, low, high) { return Math.max(low, Math.min(high, value)); }
  function readLegendHelpPosition() {
    try {
      var p = JSON.parse(localStorage.getItem(LEGEND_HELP_KEY));
      if (p && p.v === 1 && typeof p.x === "number" && typeof p.y === "number" &&
          isFinite(p.x) && isFinite(p.y) && p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1) return p;
    } catch (e) { /* unavailable or malformed storage uses the default */ }
    return null;
  }
  function helpBounds() {
    return {
      x: Math.max(10, overlay.clientWidth - legendBtnEl.offsetWidth - 10),
      y: Math.max(10, overlay.clientHeight - legendBtnEl.offsetHeight - 8 - 150 - 14)
    };
  }
  function saveLegendHelpPosition() {
    try { localStorage.setItem(LEGEND_HELP_KEY, JSON.stringify(legendHelpPosition)); } catch (e) {}
  }
  function layoutLegendHelp() {
    if (!overlay || !legendBtnEl) return;
    var limits = helpBounds();
    var x = legendHelpPosition ? 10 + legendHelpPosition.x * (limits.x - 10) : 14;
    var y = legendHelpPosition ? 10 + legendHelpPosition.y * (limits.y - 10) : overlay.clientHeight / 2 - legendBtnEl.offsetHeight / 2;
    x = helpClamp(x, 10, limits.x);
    y = helpClamp(y, 10, limits.y);
    legendBtnEl.style.left = x + "px";
    legendBtnEl.style.top = y + "px";
    legendBtnEl.style.transform = "none";
    if (legendEl && legendEl.classList.contains("is-reopened") && !legendEl.classList.contains("is-collapsed")) {
      var top = y + legendBtnEl.offsetHeight + 8;
      legendEl.style.top = top + "px";
      legendEl.style.left = helpClamp(x, 10, Math.max(10, overlay.clientWidth - legendEl.offsetWidth - 10)) + "px";
      legendEl.style.maxHeight = Math.max(0, overlay.clientHeight - top - 14) + "px";
    }
  }
  function moveLegendHelp(x, y) {
    var limits = helpBounds();
    legendHelpPosition = { v: 1,
      x: limits.x > 10 ? (helpClamp(x, 10, limits.x) - 10) / (limits.x - 10) : 0,
      y: limits.y > 10 ? (helpClamp(y, 10, limits.y) - 10) / (limits.y - 10) : 0 };
    legendEl.classList.add("is-reopened");
    layoutLegendHelp();
  }
  /* Keep the button available while the guide is open, so it can move too. */
  function buildLegendReopenBtn() {
    var btn = el("button", "wm-legend-btn is-draggable", "?");
    btn.type = "button";
    var expanded = legendEl && !legendEl.classList.contains("is-collapsed");
    btn.setAttribute("aria-label", expanded ? "Hide the guide" : "Show the guide");
    btn.setAttribute("aria-expanded", String(!!expanded));
    btn.setAttribute("aria-description", "Drag to reposition, or use arrow keys while focused. Click or press Enter to toggle the guide.");
    btn.title = "Drag to move; arrow keys also move this button";
    var gesture = null, ignoreClick = false;
    btn.addEventListener("pointerdown", function (ev) {
      if (!ev.isPrimary || ev.button !== 0) return;
      ev.stopPropagation();
      ignoreClick = false;
      gesture = { id: ev.pointerId, x: ev.clientX, y: ev.clientY,
        left: btn.offsetLeft, top: btn.offsetTop, previous: legendHelpPosition,
        previousReopened: legendEl.classList.contains("is-reopened"), moved: false };
      btn.setPointerCapture(ev.pointerId);
    });
    btn.addEventListener("pointermove", function (ev) {
      if (!gesture || gesture.id !== ev.pointerId) return;
      ev.stopPropagation();
      var dx = ev.clientX - gesture.x, dy = ev.clientY - gesture.y;
      if (!gesture.moved && Math.hypot(dx, dy) < 6) return;
      gesture.moved = true;
      btn.classList.add("is-dragging");
      moveLegendHelp(gesture.left + dx, gesture.top + dy);
    });
    function finish(cancelled) {
      if (!gesture) return;
      var ended = gesture;
      gesture = null;
      ignoreClick = ended.moved;
      btn.classList.remove("is-dragging");
      if (cancelled) {
        legendHelpPosition = ended.previous;
        legendEl.classList.toggle("is-reopened", ended.previousReopened);
        if (!ended.previousReopened) {
          legendEl.style.top = ""; legendEl.style.left = ""; legendEl.style.maxHeight = "";
        }
        layoutLegendHelp();
      }
      else if (ended.moved) saveLegendHelpPosition();
      if (btn.hasPointerCapture(ended.id)) btn.releasePointerCapture(ended.id);
    }
    btn._cancelHelpDrag = function () { finish(true); };
    function toggleGuide() {
      if (legendEl) legendEl.classList.add("is-reopened");
      setLegendOpen(legendEl.classList.contains("is-collapsed"));
    }
    btn.addEventListener("pointerup", function (ev) {
      if (!gesture || ev.pointerId !== gesture.id) return;
      var touchTap = ev.pointerType === "touch" && !gesture.moved;
      finish(false);
      // Touch capture can suppress/delay a compatibility click. Handle the
      // completed tap once here, and ignore that compatibility click if sent.
      if (touchTap) { ignoreClick = true; toggleGuide(); }
    });
    btn.addEventListener("pointercancel", btn._cancelHelpDrag);
    btn.addEventListener("lostpointercapture", btn._cancelHelpDrag);
    btn.addEventListener("keydown", function (ev) {
      var delta = { ArrowLeft: [-10,0], ArrowRight: [10,0], ArrowUp: [0,-10], ArrowDown: [0,10] }[ev.key];
      if (!delta) return;
      ev.preventDefault(); ev.stopPropagation();
      moveLegendHelp(btn.offsetLeft + delta[0], btn.offsetTop + delta[1]);
      saveLegendHelpPosition();
    });
    btn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      if (ignoreClick && ev.detail !== 0) { ignoreClick = false; return; }
      ignoreClick = false;
      toggleGuide();
    });
    return btn;
  }
  /* First pan or zoom of the SESSION (not per mount - legendAutoFolded lives
     outside mountMap/unmountMap): if the legend is still open and the user
     has never explicitly toggled it, fold it out of the way once. One-shot
     via the flag, so a user who reopens it can pan freely afterward without
     it snapping shut on them again. */
  function maybeAutoFoldLegend() {
    if (legendAutoFolded) return;
    legendAutoFolded = true;
    var saved = null;
    try { saved = localStorage.getItem("pf-legend-open"); } catch (e) { /* private mode */ }
    if (saved !== null) return;
    if (legendEl && !legendEl.classList.contains("is-collapsed")) setLegendOpen(false);
  }

  /* ---------- zoom stack ---------- */
  function buildZoom() {
    var z = el("div", "wm-zoom");
    var zin = el("button", null, "+"); zin.type = "button"; zin.dataset.z = "in";
    zin.setAttribute("aria-label", "Zoom in");
    var zout = el("button", null, "−"); zout.type = "button"; zout.dataset.z = "out";
    zout.setAttribute("aria-label", "Zoom out");
    var zreset = el("button", "wm-zoom-reset", "Reset"); zreset.type = "button"; zreset.dataset.z = "reset";
    zreset.setAttribute("aria-label", "Reset view");
    z.appendChild(zin); z.appendChild(zout); z.appendChild(zreset);
    z.addEventListener("click", function (ev) {
      var b = ev.target.closest && ev.target.closest("button[data-z]");
      if (!b) return;
      var act = b.dataset.z;
      if (act === "reset") { frameBuildings(); return; }
      if (!svgEl) return;
      var v = viewRect(svgEl);
      zoomAt(act === "in" ? 1.25 : 0.8, v.x + v.w / 2, v.y + v.h / 2);
    });
    return z;
  }

  /* ---------- hover card ----------
     Gated entirely behind (hover: hover) and (pointer: fine) - a
     pointermove-driven transform breaks taps on touch, a trap this codebase
     has hit before. On a coarse pointer wireHoverCard() never attaches, so
     hoverEl simply never shows. */
  function buildHoverCard() {
    var h = el("div", "wm-hover");
    h.addEventListener("click", function () {
      if (hoverProject) openDetail(hoverProject);
    });
    return h;
  }
  function positionHover(clientX, clientY) {
    if (!hoverEl || !overlay) return;
    var r = overlay.getBoundingClientRect();
    var x = clientX - r.left + 18, y = clientY - r.top + 18;
    var maxX = r.width - hoverEl.offsetWidth - 10, maxY = r.height - hoverEl.offsetHeight - 10;
    hoverEl.style.left = Math.max(10, Math.min(maxX, x)) + "px";
    hoverEl.style.top = Math.max(10, Math.min(maxY, y)) + "px";
  }
  function showHover(p, clientX, clientY) {
    if (!hoverEl) return;
    hoverProject = p;
    var labels = (window.PORTFOLIO_APP && window.PORTFOLIO_APP.CATEGORY_LABELS) || {};
    hoverEl.innerHTML = "";
    hoverEl.appendChild(el("div", "wm-hov-kicker", (labels[p.category] || p.category) +
      (p.year ? " · " + p.year : "")));
    hoverEl.appendChild(el("div", "wm-hov-title", p.title));
    if (p.subtitle) hoverEl.appendChild(el("div", "wm-hov-sub", p.subtitle));
    hoverEl.appendChild(el("div", "wm-hov-cta", "View project →"));
    hoverEl.style.display = "block";
    positionHover(clientX, clientY);
  }
  function hideHover() {
    if (!hoverEl) return;
    hoverEl.style.display = "none";
    hoverProject = null;
  }
  function wireHoverCard(svg) {
    if (!hoverCapable) return;
    svg.addEventListener("mousemove", function (ev) {
      var b = ev.target.closest && ev.target.closest(".wm-b");
      if (!b || b.getAttribute("data-id") === STATION_ID) { hideHover(); return; }
      var id = b.getAttribute("data-id"), p = null;
      projects().forEach(function (x) { if (x.id === id) p = x; });
      if (!p) { hideHover(); return; }
      if (hoverProject !== p) showHover(p, ev.clientX, ev.clientY);
      else positionHover(ev.clientX, ev.clientY);
    });
    svg.addEventListener("mouseleave", hideHover);
  }
  /* ---------- the map as a mounted view ----------
     The valley used to own a full-screen overlay of its own, with its own title
     band, Back button and List view button. It is one VIEW of the projects
     destination now, so the shell (js/projects.js) owns all of that chrome -
     plus Escape, the hash and body.overflow. What is left here is the valley
     itself, painted into whatever box the shell hands over.

     .worldmap is still the class, because the whole night grading / lamp /
     sprite stylesheet keys off it. Only its POSITIONING is wrong inside a
     host: the class says `position: fixed; inset: 0`, which would cover the
     shell's own title band. .pj-stage is position:relative + overflow:hidden,
     so absolute + the class's own inset:0 fills exactly the stage. */
  function mountMap(host) {
    if (open) return;
    open = true;
    overlay = el("div", "worldmap");
    overlay.id = "wm-view";
    overlay.setAttribute("data-view", "map");
    overlay.style.position = "absolute";
    host.appendChild(overlay);
    tx = 0; ty = 0; scale = 1;
    suuX = 1050; suuY = 890; suuFace = 1;
    keys.up = keys.down = keys.left = keys.right = 0;
    renderValley();
    legendEl = buildLegend(); overlay.appendChild(legendEl);
    legendBtnEl = buildLegendReopenBtn(); overlay.appendChild(legendBtnEl);
    legendHelpPosition = readLegendHelpPosition();
    if (legendHelpPosition) legendEl.classList.add("is-reopened");
    layoutLegendHelp();
    zoomEl = buildZoom(); overlay.appendChild(zoomEl);
    /* Coarse-pointer devices never wire the hover card (see wireHoverCard),
       so on those devices don't even mount the empty element - a phone
       should show no trace of a hover card, not a hidden one. */
    if (hoverCapable) { hoverEl = buildHoverCard(); overlay.appendChild(hoverEl); }
    // Framing needs the svg's real size, but clientWidth is still 0 in the tick
    // it is inserted, so viewRect falls back to assumed dimensions and the fit
    // comes out slightly off. Frame once now (so nothing flashes at the wrong
    // zoom) and again once layout is real. Nobody can have panned within 0ms,
    // so the second pass cannot fight the user.
    frameBuildings();
    setTimeout(frameBuildings, 0);
    // The shell's own .pj-wipe already plays this overlay in; a second wipe
    // here just replayed the same reveal twice.
  }
  function unmountMap() {
    if (legendBtnEl && legendBtnEl._cancelHelpDrag) legendBtnEl._cancelHelpDrag();
    open = false;
    stopFlight();          // nothing animates behind a closed map
    if (overlay) overlay.remove();
    overlay = null;
    panG = suuG = svgEl = null;
    legendEl = legendBtnEl = zoomEl = hoverEl = null;
    hoverProject = null;
    keys.up = keys.down = keys.left = keys.right = 0;
  }
  /* Dim, never remove. Emptying the valley of 17 of its 18 buildings leaves
     bare painted meadow where a village was - the map stops being a map. A
     dimmed building keeps the composition intact and reads as "not this one",
     which is what a filter means. The label board fades with its building, and
     the station dims with them: it is not a project, so no category matches it. */
  function setMapFilter(cat) {
    if (!svgEl) return;
    var byId = {};
    projects().forEach(function (p) { byId[p.id] = p; });
    [].forEach.call(svgEl.querySelectorAll(".wm-b"), function (g) {
      var id = g.getAttribute("data-id");
      var p = byId[id];
      var on = cat === "all" || (p && p.category === cat);
      g.classList.toggle("is-dim", !on);
      var lab = svgEl.querySelector('#wm-labels .wm-board[data-id="' + id + '"]');
      if (lab) lab.classList.toggle("is-dim", !on);
    });
  }

  /* Kept as the public entry the hero CTA, the nav's "Valley map" links and the
     #map hash have always used. The valley is no longer a destination of its
     own - it is one view of the projects destination - so this now opens that,
     on the map view. */
  function openMap() {
    window.PORTFOLIO_PROJECTS.open("map");
  }
  function closeMap() {
    window.PORTFOLIO_PROJECTS.close();
  }

  /* ---------- boot ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    /* worldmap.js loads BEFORE projects.js, so this handler runs first and the
       real map is registered before the shell's placeholder views check
       whether a name is already taken. */
    window.PORTFOLIO_PROJECTS.registerView("map", {
      mount: mountMap,
      unmount: unmountMap,
      setFilter: setMapFilter
    });

    var cta = document.querySelector(".hero-cta");
    if (cta) {
      var b = document.getElementById("btn-map");
      if (!b) {
        b = el("a", "btn btn-ghost magnetic", "\uD83D\uDDFA Explore the valley");
        b.href = "#map";
        b.id = "btn-map";
        cta.appendChild(b);
      }
      b.addEventListener("click", function (ev) { ev.preventDefault(); openMap(); });
    }
    /* The shell owns the hash, Escape and body.overflow - it writes #projects
       and closes on its own listeners, and a second copy here would be two
       handlers fighting over one piece of state. What survives is the OPEN
       direction of #map only: the two nav "Valley map" links are plain
       anchors with no JS behind them, so a hashchange is the only signal they
       give. It never closes anything, so it cannot fight the shell. */
    window.addEventListener("hashchange", function () {
      if (location.hash === "#map") openMap();
    });
    // A native critical-view link can be used before this enhancement arrives.
    if (location.hash === "#map") openMap();
    // WASD / arrow keys walk Suu (only in map mode, and not while the scroll is open).
    // Coarse-pointer devices have no keyboard worth binding to, so skip it
    // entirely there rather than wire a listener nothing will ever fire. Below
    // the 760px phone tier (the same breakpoint --ar-cols and the deck arrows
    // already key off) there is no room for a keyboard walk either, even on a
    // device that reports a mouse - so the two conditions are ANDed rather
    // than relying on hover-capability alone.
    var wasdCapable = hoverCapable && !window.matchMedia("(max-width: 760px)").matches;
    if (wasdCapable) {
      document.addEventListener("keydown", function (ev) {
        if (!open) return;
        var k = KEYMAP[(ev.key || "").toLowerCase()];
        if (!k) return;
        if (window.PORTFOLIO_PROJ_SCROLL && window.PORTFOLIO_PROJ_SCROLL.isOpen()) return;
        ev.preventDefault();
        if (suuAnim) { cancelAnimationFrame(suuAnim); suuAnim = null; }
        keys[k] = 1;
        if (!kbRaf) { kbLast = performance.now(); kbRaf = requestAnimationFrame(kbStep); }
      });
      document.addEventListener("keyup", function (ev) {
        var k = KEYMAP[(ev.key || "").toLowerCase()];
        if (k) keys[k] = 0;
      });
      window.PORTFOLIO_WORLDMAP.__wasdBound = true;
    }
    window.addEventListener("blur", function () {
      if (legendBtnEl && legendBtnEl._cancelHelpDrag) legendBtnEl._cancelHelpDrag();
      keys.up = keys.down = keys.left = keys.right = 0;
    });
    window.addEventListener("resize", function () {
      if (legendBtnEl && legendBtnEl._cancelHelpDrag) legendBtnEl._cancelHelpDrag();
      layoutLegendHelp();
      if (open && panG) applyPan();
    });
    // theme flip while the map is open -> repaint the valley to match
    new MutationObserver(function () {
      if (open) renderValley();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    if (location.hash === "#map") openMap();
  });

  /* ---------- scene editor adapter: the valley (Spec B, buildings only) ----------
     Owner-only in effect: the editor that drives it (js/scene-editor.js) loads
     only for ?editor=1 and never ships. Each building is a handle; dragging writes
     "<id>.x"/".y" in world units, so perPx is world units per screen pixel at the
     current zoom. The label board rides the same translate, so it follows. Lamps,
     snapping and multi-select are out of scope (spec: z-order across buildings
     and lamps is the hard part). A drag only moves transforms - no full repaint -
     and the next normal render reads the same overrides through layoutOf(). */
  function moveBuildings() {
    if (!svgEl) return;
    Object.keys(LAYOUT).forEach(function (id) {
      var L = layoutOf(id), t = "translate(" + L.x + "," + L.y + ")";
      var b = svgEl.querySelector('.wm-b[data-id="' + id + '"]');
      if (b) b.setAttribute("transform", t);
      var lab = svgEl.querySelector('#wm-labels .wm-board[data-id="' + id + '"]');
      if (lab) lab.setAttribute("transform", t);
    });
  }
  function valleyHandleList() {
    if (!svgEl || !panG || !overlay || !overlay.isConnected) return [];
    var ctm = panG.getScreenCTM();
    if (!ctm || !ctm.a) return [];
    var per = 1 / ctm.a, out = [];
    projects().forEach(function (p) {
      var L = layoutOf(p.id);
      if (!L) return;
      var img = svgEl.querySelector('.wm-b[data-id="' + p.id + '"] image[href*="buildings/"]');
      if (!img) return;
      var r = img.getBoundingClientRect();
      var x = { path: p.id + ".x", axis: "x", perPx: per, value: L.x, min: 80, max: WORLD_W - 80,
                step: 1, label: L.label + " · across" };
      var y = { path: p.id + ".y", axis: "y", perPx: per, value: L.y, min: 200, max: PLATE.h - 20,
                step: 1, label: L.label + " · up / down" };
      out.push({ path: p.id, label: L.label, kind: "item",
                 rect: { x: r.left, y: r.top, w: r.width, h: r.height },
                 moves: [x, y], props: [x, y] });
    });
    return out;
  }
  var valleyPanQueued = false;
  window.addEventListener("wm-pan", function () {
    if (valleyPanQueued || !document.body.classList.contains("sed-on")) return;
    valleyPanQueued = true;
    requestAnimationFrame(function () {
      valleyPanQueued = false;
      // only the valley scene keeps the map open; other scenes close it on activate
      if (window.SCENE_EDITOR_API && overlay && overlay.isConnected) window.SCENE_EDITOR_API.refresh();
    });
  });
  window.SCENE_ADAPTERS = window.SCENE_ADAPTERS || [];
  window.SCENE_ADAPTERS.push({
    id: "valley",
    label: "Valley map",
    handles: valleyHandleList,
    activate: function () {
      // #map closes the Hall room (app.js hashchange) and opens the valley
      if (location.hash !== "#map") location.hash = "#map";
      else openMap();
    },
    waitForReady: function () {
      return new Promise(function (resolve, reject) {
        var t0 = Date.now();
        (function poll() {
          if (svgEl && svgEl.isConnected && svgEl.querySelector(".wm-b image")) return resolve();
          if (Date.now() - t0 > 8000) return reject(new Error("the valley map did not open"));
          setTimeout(poll, 50);
        })();
      });
    },
    render: moveBuildings,
    bounds: {},
    // a different world size or plate re-crop would put saved coordinates elsewhere
    fingerprint: function () { return "valley-world" + WORLD_W + "x" + PLATE.h; }
  });

  window.PORTFOLIO_WORLDMAP = {
    open: openMap,
    close: closeMap,
    view: function (x, y, s) {   // debug / test hook: jump the camera
      if (!open) return;
      if (s) scale = s;
      tx = x; ty = y;
      applyPan();
    },
    /* debug / test hook: park the train at a point in its run, 0..1.
       The train is integrated per frame, and headless freezes rAF - so without
       this it sits at u=0 for every screenshot, which is behind the platform.
       Anything mounted ON the train (its headlamp) is invisible to a shot
       otherwise. */
    train: function (u) {
      if (!TRAIN || !TRAIN.node) return;
      TRAIN.u = Math.max(0, Math.min(1, u));
      stepTrain(0);
    }
  };
})();
