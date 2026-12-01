/* Five clear chapters, sixty seconds. Presentation keeps real evidence separate
   from painted scenery and never mounts the page's interactive games.
   P / the Presentation button first opens a path chooser: Quick path = this
   deck; Full tour = the restored long deck in js/present-full.js. */
(function () {
  'use strict';
  var mode = null; // 'choose' | 'quick' while open
  var choosing = false;
  var DURATIONS = [8000, 20000, 15000, 10000, 7000];
  var STARTS = [0, 8000, 28000, 43000, 53000];
  var TOTAL = 60000;
  var CHAPTERS = ['who', 'do', 'castle', 'strengths', 'closing'];
  var LABELS = ['Who I am', 'DO Rename', "Kellie's Castle", 'What I bring', "Let's connect"];
  var App, open = false, idx = 0, playing = false, started = false, complete = false;
  var elapsed = 0, anchor = 0, timer = null, ticker = null, returnFocus = null;
  var oldOverflow = '', oldScroll = [0, 0], inertStates = [], wired = false;
  var touchStart = null, focusTimer = null, focusGeneration = 0;
  function $(selector) { return document.querySelector(selector); }
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function identity() { return (App && App.content && App.content.identity) || {}; }
  function safeString(value, fallback) { return typeof value === 'string' && value.trim() ? value : fallback; }
  function currentElapsed() {
    return Math.max(0, Math.min(TOTAL, elapsed + (playing ? performance.now() - anchor : 0)));
  }
  function elapsedChapter(ms) {
    for (var i = STARTS.length - 1; i >= 0; i--) if (ms >= STARTS[i]) return i;
    return 0;
  }
  function clearTimers() {
    clearTimeout(timer); clearInterval(ticker); timer = null; ticker = null;
  }
  function captionedImage(source, alternative, caption) {
    var figure = el('figure', 'ps60-evidence');
    var img = el('img'); img.src = source; img.alt = alternative;
    img.decoding = 'async'; img.addEventListener('error', function () {
      figure.classList.add('is-unavailable');
      img.hidden = true;
      var fallback = el('p', 'ps60-evidence-fallback', 'Image unavailable. Explore the project on the portfolio.');
      figure.insertBefore(fallback, figure.firstChild);
    }, { once: true });
    figure.appendChild(img); figure.appendChild(el('figcaption', null, caption));
    return figure;
  }
  function copyFor(slide, kicker, heading, sub) {
    var copy = el('div', 'ps60-copy');
    copy.appendChild(el('p', 'ps60-kicker', kicker));
    var title = el(idx === 0 ? 'h1' : 'h2', 'ps60-title', heading);
    title.id = 'present-slide-title'; copy.appendChild(title);
    if (sub) copy.appendChild(el('p', 'ps60-sub', sub));
    slide.appendChild(copy); return copy;
  }
  function goToSection(id) {
    exit({ restoreFocus: false });
    var target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
      var focus = target.querySelector('button,a[href],h1,h2');
      if (focus) {
        var oldTab = focus.getAttribute('tabindex');
        if (!focus.matches('button,a[href]')) focus.setAttribute('tabindex', '-1');
        focus.focus({ preventScroll: true });
        if (oldTab === null && !focus.matches('button,a[href]')) focus.addEventListener('blur', function () { focus.removeAttribute('tabindex'); }, { once: true });
      }
    }
  }
  function sectionButton(label, id, primary) {
    var button = el('button', 'ps60-action' + (primary ? ' is-primary' : ''), label);
    button.type = 'button'; button.addEventListener('click', function () { goToSection(id); });
    return button;
  }
  function renderSlide() {
    var host = $('#present-stage'), box = $('#present');
    var slide = el('div', 'present-slide ps60-slide');
    box.dataset.chapter = CHAPTERS[idx]; host.replaceChildren(slide); host.scrollTop = 0;
    if (idx === 0) {
      var who = identity();
      var intro = copyFor(slide, 'A 60-second walk through my work', safeString(who.name, 'Ng Xue En'),
        safeString(who.title, 'Business System Analyst & Creative Technologist'));
      intro.appendChild(el('p', 'ps60-summary', 'I build useful systems and interactive worlds.'));
    } else if (idx === 1) {
      var work = copyFor(slide, 'DO Rename · work systems', 'From delivery orders to verified, filed records');
      var summary = el('dl', 'ps60-summary');
      [['Problem', 'Repetitive document checks'], ['Built', 'Automated inspection and routing'], ['Outcome', 'Verified, correctly filed orders']].forEach(function (pair) {
        var row = el('div'); row.appendChild(el('dt', null, pair[0])); row.appendChild(el('dd', null, pair[1])); summary.appendChild(row);
      });
      work.appendChild(summary);
      slide.appendChild(captionedImage('assets/selected/presentation-do-demo-v1.webp',
        'Document Mill demonstration showing sample orders, a document preview and inspection controls',
        'Interactive demonstration · synthetic sample orders'));
    } else if (idx === 2) {
      var castle = copyFor(slide, "Kellie's Castle · interactive worlds", 'Interactive worlds, built to explore', 'A playable castle experience');
      castle.appendChild(el('p', 'ps60-summary', 'Creative storytelling meets technical execution.'));
      var evidence = captionedImage('assets/fyp/01-blender-castle.jpg',
        "Original Kellie's Castle FYP screenshot showing my castle model in Blender",
        'Original FYP evidence - castle modelling and VR-360 exploration');
      var detail = el('div', 'ps60-evidence-detail');
      var vr = el('img'); vr.src = 'assets/fyp/16-vr360.jpg'; vr.alt = 'Original FYP screenshot showing the VR-360 exploration interface';
      detail.appendChild(vr); detail.appendChild(el('span', null, 'VR-360')); evidence.appendChild(detail); slide.appendChild(evidence);
    } else if (idx === 3) {
      var strengths = copyFor(slide, 'What I bring', 'Three strengths. One practical approach.');
      var columns = el('div', 'ps60-strengths');
      [['Automation', 'Reduce repetitive work.'], ['Systems analysis', 'Turn needs into working systems.'], ['Interactive design', 'Make complex ideas tangible.']].forEach(function (pair, i) {
        var item = el('article'); var mark = el('span', 'ps60-strength-mark'); mark.setAttribute('aria-hidden', 'true');
        var cog = '<circle cx="24" cy="24" r="13" fill="none" stroke="currentColor" stroke-width="8"/>';
        for (var tooth=0; tooth<8; tooth++) cog += '<rect x="20" y="1" width="8" height="12" rx="1" fill="currentColor" transform="rotate('+(tooth*45)+' 24 24)"/>';
        mark.innerHTML = '<svg viewBox="0 0 48 48" focusable="false">' + [cog,
          '<circle cx="20" cy="20" r="12" fill="none" stroke="currentColor" stroke-width="4"/><path d="M29 29L43 43" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
          '<path d="M13 12h22c6 0 10 18 10 23 0 5-5 7-9 2l-6-5H18l-6 5C8 42 3 40 3 35c0-5 4-23 10-23Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M15 18v11m-5-5h11" stroke="currentColor" stroke-width="3"/><circle cx="34" cy="20" r="2" fill="currentColor"/><circle cx="38" cy="26" r="2" fill="currentColor"/>'][i] + '</svg>';
        item.appendChild(mark);
        item.appendChild(el('h3', null, pair[0])); item.appendChild(el('p', null, pair[1])); columns.appendChild(item);
      });
      strengths.appendChild(columns);
    } else {
      var closing = copyFor(slide, "Let's connect", "Let's build something useful.", 'Explore the work. Start a conversation.');
      var actions = el('div', 'ps60-actions');
      actions.appendChild(sectionButton('View portfolio', 'projects', true));
      var email = safeString(identity().email, '');
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        var mail = el('a', 'ps60-action', 'Get in touch'); mail.href = 'mailto:' + email;
        mail.addEventListener('click', exit); actions.appendChild(mail);
      } else actions.appendChild(sectionButton('Get in touch', 'contact', false));
      closing.appendChild(actions);
      closing.appendChild(el('p', 'ps60-signature', safeString(identity().name, 'Ng Xue En')));
    }
    syncHud();
  }
  function makeControl(id, text, label, action) {
    var button = el('button', null, text); button.id = id; button.type = 'button';
    if (label) button.setAttribute('aria-label', label);
    button.addEventListener('click', action); return button;
  }
  function buildHud() {
    var hud = $('#present .present-hud'); hud.replaceChildren();
    var controls = el('div', 'ps60-controls');
    controls.appendChild(makeControl('present-prev', '←', 'Previous slide', function () { show(idx - 1); }));
    var counter = el('span'); counter.id = 'present-counter'; counter.setAttribute('aria-live', 'polite'); counter.setAttribute('aria-atomic', 'true'); controls.appendChild(counter);
    controls.appendChild(makeControl('present-next', '→', 'Next slide', function () { show(idx + 1); }));
    controls.appendChild(makeControl('present-auto', 'Play 60s', null, togglePlayback));
    var road = el('div', 'pr-road'); road.setAttribute('role', 'group'); road.setAttribute('aria-label', 'Presentation chapters');
    LABELS.forEach(function (label, index) {
      var dot = el('button', 'pr-dot'); dot.type = 'button'; dot.setAttribute('aria-label', (index + 1) + '. ' + label); dot.title = label;
      dot.style.left = (index * 25) + '%'; dot.addEventListener('click', function () { show(index); }); road.appendChild(dot);
    });
    var suu = el('span', 'pr-suu'); suu.setAttribute('aria-hidden', 'true');
    if (App && typeof App.suuSprite === 'function') suu.innerHTML = App.suuSprite();
    road.appendChild(suu); controls.appendChild(road);
    var clock = el('span'); clock.id = 'present-clock'; clock.setAttribute('aria-label', 'Walkthrough elapsed time'); controls.appendChild(clock);
    controls.appendChild(makeControl('present-exit', 'Exit', 'Exit presentation', exit)); hud.appendChild(controls);
  }
  function fullDeck() { return window.PORTFOLIO_PRESENT_FULL; }
  function renderChooser() {
    var box = $('#present'), host = $('#present-stage');
    mode = 'choose'; choosing = false;
    box.dataset.deck = 'choose'; box.dataset.chapter = 'choose';
    box.setAttribute('aria-label', 'Choose a portfolio walkthrough');
    var hud = $('#present .present-hud'); hud.replaceChildren();
    var controls = el('div', 'ps60-controls');
    controls.appendChild(makeControl('present-exit', 'Exit', 'Exit presentation', exit)); hud.appendChild(controls);
    var slide = el('div', 'present-slide ps60-slide ps60-choose');
    var copy = el('div', 'ps60-copy');
    copy.appendChild(el('p', 'ps60-kicker', 'Before we start'));
    var title = el('h1', 'ps60-title', 'Which way shall we walk?'); title.id = 'present-slide-title'; copy.appendChild(title);
    copy.appendChild(el('p', 'ps60-sub', 'Pick the path that fits your time. You can leave at any moment.'));
    var paths = el('div', 'ps60-paths'); paths.setAttribute('role', 'group'); paths.setAttribute('aria-label', 'Walkthrough paths');
    [['quick', 'Quick path', '60 seconds · 5 stops', 'Plays by itself. Pause any time.'],
     ['full', 'Full tour', 'Every project · your pace', 'Every project, toolbox, journey and hall.']].forEach(function (path, i) {
      var wrap = el('div', 'ps60-path');
      var sign = el('button', 'ps60-sign'); sign.type = 'button'; sign.dataset.path = path[0];
      var label = el('span'); label.appendChild(el('b', null, path[1])); label.appendChild(el('small', null, path[2]));
      sign.appendChild(label);
      var note = el('p', 'ps60-path-note', path[3]); note.id = 'ps60-path-note-' + path[0];
      sign.setAttribute('aria-describedby', note.id);
      sign.addEventListener('click', function () { choosePath(path[0]); });
      wrap.appendChild(sign); wrap.appendChild(note); paths.appendChild(wrap);
    });
    copy.appendChild(paths);
    copy.appendChild(el('p', 'ps60-path-keys', 'Press 1 or 2 · Esc to leave'));
    slide.appendChild(copy); host.replaceChildren(slide); host.scrollTop = 0;
    paths.querySelector('button').focus({ preventScroll: true });
  }
  function startQuick() {
    var box = $('#present');
    mode = 'quick'; idx = 0; box.dataset.deck = 'quick';
    box.setAttribute('aria-label', '60-second portfolio walkthrough');
    buildHud(); renderSlide(); $('#present-auto').focus({ preventScroll: true });
  }
  function startFull() {
    var full = fullDeck();
    if (!full) { startQuick(); return; } // optional script missing: keep a working deck
    var back = returnFocus;
    exit({ restoreFocus: false });
    full.enter(back);
  }
  function choosePath(path) {
    if (!open || mode !== 'choose' || choosing) return;
    choosing = true;
    var sign = $('#present .ps60-sign[data-path="' + path + '"]');
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (sign && !reduced) sign.classList.add('is-chosen');
    setTimeout(function () {
      if (!open || mode !== 'choose') return;
      if (path === 'full') startFull(); else startQuick();
    }, reduced ? 0 : 320);
  }
  function syncHud() {
    if (!open || mode !== 'quick') return;
    var ms = currentElapsed(), sec = Math.floor(ms / 1000), box = $('#present');
    $('#present-counter').textContent = (idx + 1) + ' of 5';
    $('#present-clock').textContent = Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2) + ' / 1:00';
    $('#present-prev').disabled = idx === 0; $('#present-next').disabled = idx === 4;
    var auto = $('#present-auto'); auto.textContent = playing ? 'Pause' : complete ? 'Replay 60s' : started ? 'Resume' : 'Play 60s';
    auto.setAttribute('aria-pressed', String(playing));
    auto.setAttribute('aria-label', playing ? 'Pause walkthrough' : complete ? 'Replay 60-second walkthrough' : started ? 'Resume walkthrough' : 'Play 60-second walkthrough');
    box.classList.toggle('is-playing', playing); box.classList.toggle('is-complete', complete);
    box.querySelectorAll('.pr-dot').forEach(function (dot, index) {
      dot.classList.toggle('on', index <= idx);
      if (index === idx) dot.setAttribute('aria-current', 'step'); else dot.removeAttribute('aria-current');
    });
    box.querySelector('.pr-suu').style.left = (idx * 25) + '%';
    box.style.setProperty('--present-progress', String(ms / TOTAL));
  }
  function pause() {
    if (playing) elapsed = currentElapsed();
    playing = false; clearTimers(); syncHud();
  }
  function advance() {
    if (!open || !playing) return;
    elapsed = currentElapsed(); anchor = performance.now();
    if (elapsed >= TOTAL) {
      elapsed = TOTAL; playing = false; complete = true; clearTimers();
      if (idx !== 4) { idx = 4; renderSlide(); } else syncHud();
      return;
    }
    var next = elapsedChapter(elapsed);
    if (next !== idx) { idx = next; renderSlide(); }
    syncHud(); scheduleBoundary();
  }
  function scheduleBoundary() {
    clearTimeout(timer);
    if (!open || !playing) return;
    var ms = currentElapsed(); var next = idx === 4 ? TOTAL : STARTS[idx + 1];
    timer = setTimeout(advance, Math.max(1, next - ms));
  }
  function play() {
    if (!open || mode !== 'quick' || document.hidden) return;
    if (!started || complete) { elapsed = 0; idx = 0; complete = false; renderSlide(); }
    started = true; playing = true; anchor = performance.now();
    clearTimers(); ticker = setInterval(syncHud, 250); syncHud(); scheduleBoundary();
  }
  function togglePlayback() { if (playing) pause(); else play(); }
  function show(value) {
    if (!open || mode !== 'quick') return;
    var number = Number(value); if (!Number.isFinite(number)) return;
    pause(); idx = Math.max(0, Math.min(4, Math.floor(number)));
    elapsed = STARTS[idx]; complete = false; renderSlide();
  }
  function setPageInert(on) {
    if (on) {
      inertStates = [];
      Array.prototype.forEach.call(document.body.children, function (node) {
        if (node.id === 'present' || !(node instanceof HTMLElement)) return;
        inertStates.push([node, node.inert]); node.inert = true;
      });
    } else {
      inertStates.forEach(function (entry) { if (entry[0].isConnected) entry[0].inert = entry[1]; }); inertStates = [];
    }
  }
  function restoreEntryFocus() {
    var generation = ++focusGeneration, attempts = 0;
    clearTimeout(focusTimer);
    function visible(node) {
      if (!node || !node.isConnected || !node.getClientRects().length || node.closest('[inert]')) return false;
      var style = getComputedStyle(node);
      return style.visibility !== 'hidden' && style.display !== 'none';
    }
    function attempt() {
      if (open || generation !== focusGeneration) return;
      var fallback = window.innerWidth <= 1200 ? $('#nav-toggle') : $('#btn-present');
      var preferred = returnFocus && returnFocus.isConnected ? returnFocus : fallback;
      var active = document.activeElement;
      if (active && active !== document.body && active !== document.documentElement &&
          !$('#present').contains(active) && active !== preferred) {
        // Respect a visitor's deliberate focus move while the header settles.
        focusTimer = null; return;
      }
      if (visible(preferred)) {
        preferred.focus({ preventScroll: true });
        if (document.activeElement === preferred) { focusTimer = null; return; }
      }
      // Header visibility can settle after presenting is removed. Retry briefly,
      // with a generation guard so an old exit cannot steal focus on re-entry.
      if (++attempts < 30) { focusTimer = setTimeout(attempt, 16); return; }
      if (visible(fallback)) fallback.focus({ preventScroll: true });
      focusTimer = null;
    }
    attempt();
  }
  function enter(path) {
    if (open || !$('#present') || !window.PORTFOLIO_APP) return;
    if (fullDeck() && fullDeck().state()) return; // the full tour is already showing
    clearTimeout(focusTimer); focusTimer = null; focusGeneration++;
    App = window.PORTFOLIO_APP;
    returnFocus = document.activeElement;
    if (!returnFocus || returnFocus === document.body || !returnFocus.getClientRects().length) returnFocus = window.innerWidth <= 1200 ? $('#nav-toggle') : $('#btn-present');
    if (window.PORTFOLIO_EDITOR && window.PORTFOLIO_EDITOR.isEditing()) window.PORTFOLIO_EDITOR.exit();
    if (window.PORTFOLIO_TOUR && window.PORTFOLIO_TOUR.end) window.PORTFOLIO_TOUR.end();
    if (window.PORTFOLIO_ORIGAMI && window.PORTFOLIO_ORIGAMI.stop) window.PORTFOLIO_ORIGAMI.stop();
    oldOverflow = document.body.style.overflow; oldScroll = [window.scrollX, window.scrollY];
    open = true; idx = 0; playing = false; started = false; complete = false; elapsed = 0; clearTimers();
    var box = $('#present');
    box.querySelectorAll('.present-scrim,.present-cloud').forEach(function (node) { node.remove(); });
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    $('#present-stage').setAttribute('role', 'region'); $('#present-stage').setAttribute('aria-labelledby', 'present-slide-title');
    // Evidence is fetched only after the visitor opens the deck, never at startup.
    ['assets/selected/presentation-do-demo-v1.webp', 'assets/fyp/01-blender-castle.jpg', 'assets/fyp/16-vr360.jpg'].forEach(function (source) {
      var preview = new Image(); preview.src = source;
    });
    box.hidden = false; document.body.classList.add('presenting'); document.body.style.overflow = 'hidden'; setPageInert(true);
    if (path === 'quick') startQuick();
    else if (path === 'full') startFull();
    else renderChooser();
  }
  function exit(options) {
    if (!open) return;
    pause(); open = false; mode = null; clearTimers(); $('#present').hidden = true;
    document.body.classList.remove('presenting'); document.body.style.overflow = oldOverflow; setPageInert(false);
    window.scrollTo({ left: oldScroll[0], top: oldScroll[1], behavior: 'instant' });
    if (options && options.restoreFocus === false) {
      clearTimeout(focusTimer); focusTimer = null; focusGeneration++;
    } else restoreEntryFocus();
  }
  function editable(node) { return !!node && (node.matches('input,textarea,select') || node.isContentEditable); }
  function keydown(event) {
    if (!open) {
      if (fullDeck() && fullDeck().state()) return; // the full tour handles its own keys
      if ((event.key === 'p' || event.key === 'P') && !editable(event.target) && !event.ctrlKey && !event.metaKey && !event.altKey) { event.preventDefault(); enter(); }
      return;
    }
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); exit(); return; }
    if (event.key === 'Tab') {
      var focusables = Array.prototype.filter.call($('#present').querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]'), function (node) { return !node.hidden && node.getClientRects().length; });
      if (!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (event.shiftKey && (document.activeElement === first || !$('#present').contains(document.activeElement))) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || !$('#present').contains(document.activeElement))) { event.preventDefault(); first.focus(); }
      return;
    }
    if (editable(event.target) || event.ctrlKey || event.metaKey || event.altKey) return;
    if (mode === 'choose') {
      if (event.key === '1' || event.key === '2') { event.preventDefault(); event.stopPropagation(); choosePath(event.key === '1' ? 'quick' : 'full'); }
      return;
    }
    // Focused controls retain native Space activation (including Play/Pause).
    if (event.key === ' ' && event.target.closest('button,a[href],summary,[role="button"]')) return;
    if ([' ', 'ArrowRight', 'PageDown', 'ArrowLeft', 'PageUp', 'Home', 'End'].indexOf(event.key) !== -1 || /^[1-5]$/.test(event.key)) event.stopPropagation();
    if (event.key === ' ') { event.preventDefault(); togglePlayback(); }
    else if (event.key === 'ArrowRight' || event.key === 'PageDown') { event.preventDefault(); show(idx + 1); }
    else if (event.key === 'ArrowLeft' || event.key === 'PageUp') { event.preventDefault(); show(idx - 1); }
    else if (event.key === 'Home') { event.preventDefault(); show(0); }
    else if (event.key === 'End') { event.preventDefault(); show(4); }
    else if (/^[1-5]$/.test(event.key)) { event.preventDefault(); show(Number(event.key) - 1); }
  }
  function boot() {
    if (wired || !$('#present') || !$('#btn-present')) return;
    wired = true; $('#btn-present').addEventListener('click', enter); document.addEventListener('keydown', keydown, true);
    document.addEventListener('visibilitychange', function () { if (open && document.hidden) pause(); });
    var stage = $('#present-stage');
    stage.addEventListener('touchstart', function (event) {
      if (!open || event.touches.length !== 1 || event.target.closest('button,a,input,select,textarea')) { touchStart = null; return; }
      touchStart = [event.touches[0].clientX, event.touches[0].clientY];
    }, { passive: true });
    stage.addEventListener('touchend', function (event) {
      if (!open || !touchStart || !event.changedTouches.length) return;
      var dx = event.changedTouches[0].clientX - touchStart[0], dy = event.changedTouches[0].clientY - touchStart[1]; touchStart = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) show(idx + (dx < 0 ? 1 : -1));
    }, { passive: true });
    stage.addEventListener('touchcancel', function () { touchStart = null; }, { passive: true });
  }
  document.addEventListener(window.PORTFOLIO_APP && window.PORTFOLIO_APP.readyEvent || 'DOMContentLoaded', boot);
  if (window.PORTFOLIO_APP && window.PORTFOLIO_APP.ready) boot();
  window.PORTFOLIO_PRESENT = {
    enter: enter, exit: exit, show: show,
    state: function () {
      if (open && mode === 'choose') return { chooser: true };
      return open ? { idx: idx, slides: 5, stations: 5, auto: playing, durations: DURATIONS.slice(), totalMs: TOTAL, elapsedMs: currentElapsed(), complete: complete } : null;
    }
  };
})();
