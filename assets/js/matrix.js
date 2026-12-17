// The Matrix: the red pill. The same theme as BOLD.OS's easter egg (bold-os, eggs.js and bold.css):
// the page in green on black, glyphs raining over it. The blue pill, Esc or typing `bluepill` wakes you up.
// Kept across pages (epMatrix); head.html sets the class before anything paints.
(function () {
  var root = document.documentElement, typed = '', rain = null;

  function matrix(on) {
    root.classList.toggle('is-matrix', on);
    try { if (on) localStorage.setItem('epMatrix', '1'); else localStorage.removeItem('epMatrix'); } catch (e) {}
    if (window.placeNav) placeNav();   // the fonts differ, so the intro moves
    if (!on) {
      if (rain) { rain.stop(); rain = null; }
      document.querySelectorAll('.mx-pill, .mx-scan').forEach(function (n) { n.remove(); });
      return;
    }
    if (!document.querySelector('.mx-pill')) {
      var pill = document.createElement('button');
      pill.type = 'button'; pill.className = 'mx-pill';
      pill.setAttribute('aria-label', 'Take the blue pill'); pill.title = 'Take the blue pill';
      pill.addEventListener('click', function () { turn(false); });
      document.body.appendChild(pill);
    }
    if (!rain) rain = startRain();
    if (!document.querySelector('.mx-scan')) {
      var scan = document.createElement('div');
      scan.className = 'mx-scan'; scan.setAttribute('aria-hidden', 'true');
      document.body.appendChild(scan);
    }
  }

  // The film's digital rain. Glyphs sit in fixed cells; nothing slides. A stream is a head moving down a
  // column: each cell it reaches lights up near-white with a fresh glyph, then fades where it is, so a trail
  // is the cells it has passed, fading at their column's rate. Lit glyphs change now and then. Mirrored
  // half-width katakana and digits; some columns dimmer, smaller and slower, for depth.
  var RAIN_GLYPHS = 'ｦｱｳｴｵｶｷｹｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈﾊﾋﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾜ012345789Z:.=*+-<>¦|';
  function rainGlyph(){ return RAIN_GLYPHS[Math.floor(Math.random() * RAIN_GLYPHS.length)]; }
  function rainColumn(rows, depth){
    var c = { depth: depth, rows: rows, cells: [], heads: [], decay: 0.9 + Math.random() * 0.06 };
    for (var r = 0; r < rows; r++) c.cells.push({ g: rainGlyph(), b: 0 });
    return c;
  }
  function rainHead(c, top){ return { y: top ? Math.random() * c.rows : -Math.random() * c.rows * 0.8, speed: (0.3 + Math.random() * 0.5) * (c.depth < 1 ? 0.7 : 1), row: -1 }; }
  // One step of a column: heads move; a cell a head reaches lights up; every lit cell fades.
  function rainStep(c, respawn){
    c.cells.forEach(function(cell){ if (cell.b > 0) { cell.b *= c.decay; if (cell.b < 0.03) cell.b = 0; else if (Math.random() < 0.02) cell.g = rainGlyph(); } });
    c.heads = c.heads.filter(function(h){
      h.y += h.speed;
      var r = Math.floor(h.y);
      if (r !== h.row && r >= 0 && r < c.rows) { h.row = r; c.cells[r].g = rainGlyph(); c.cells[r].b = 1; }
      if (r >= c.rows) return respawn ? (Object.assign(h, rainHead(c, false)), true) : false;
      return true;
    });
  }
  function rainDraw(cx, c, x, S){
    var fs = Math.round(S * (c.depth < 1 ? 0.8 : 1)), dim = c.depth < 1 ? 0.45 : 1;
    cx.font = '600 ' + fs + 'px "MS Gothic", "Hiragino Kaku Gothic Pro", "Noto Sans JP", ui-monospace, monospace';
    var heads = {}; c.heads.forEach(function(h){ heads[h.row] = true; });
    c.cells.forEach(function(cell, r){
      if (!cell.b) return;
      cx.save();
      cx.translate(x + S / 2, r * S);
      cx.scale(-1, 1);   // mirrored, as in the film
      if (heads[r]) { cx.shadowColor = '#bfffd0'; cx.shadowBlur = 12; cx.fillStyle = 'rgba(225,255,232,' + dim + ')'; }
      else { cx.shadowBlur = 0; cx.fillStyle = cell.b > 0.75 ? 'rgba(150,255,170,' + cell.b * dim + ')' : 'rgba(40,215,90,' + Math.min(1, cell.b * 1.3) * dim + ')'; }
      cx.fillText(cell.g, 0, 0);
      cx.restore();
    });
  }
  // The whole screen of it. Drawn over the page, screened (dark adds nothing), taking no clicks. No opening
  // downpour, unlike BOLD.OS: the page looks the same from the first frame.
  function startRain(){
    var cv = document.createElement('canvas'), cx = cv.getContext('2d');
    cv.className = 'mx-rain'; cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    var S = 18, cols = [], frame = 0, last = 0, W = 0, H = 0;
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function size(){
      var d = window.devicePixelRatio || 1;
      W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
      var rows = Math.ceil(H / S) + 1; cols = [];
      for (var x = 0; x < Math.ceil(W / S); x++){
        var c = rainColumn(rows, Math.random() < 0.3 ? 0.55 : 1);
        c.heads.push(rainHead(c, true));
        if (Math.random() < 0.35) c.heads.push(rainHead(c, false));
        cols.push(c);
      }
    }
    function draw(){
      cx.fillStyle = '#030a06'; cx.fillRect(0, 0, W, H);
      cx.textBaseline = 'top'; cx.textAlign = 'center';
      cols.forEach(function(c, x){ rainStep(c, true); rainDraw(cx, c, x * S, S); });
    }
    function loop(t){ frame = requestAnimationFrame(loop); if (t - last < 33) return; last = t; draw(); }
    size();
    for (var k = 0; k < 40; k++) cols.forEach(function(c){ rainStep(c, true); });   // already falling when it appears
    draw();
    if (!still) frame = requestAnimationFrame(loop);
    addEventListener('resize', size);
    return { stop: function(){ cancelAnimationFrame(frame); removeEventListener('resize', size); cv.remove(); } };
  }

  // In and out behind a curtain: the new background's colour fades in over the page, the theme changes behind it,
  // and it fades out. Every element has its own transition (_main.scss), so without this each block's background
  // would fade by itself. Timers, not animation events: those stop in a hidden tab.
  var turning = false;
  function turn(on) {
    if (turning || root.classList.contains('is-matrix') === on) return;
    function swap() {
      root.classList.add('mx-turning');
      matrix(on);
      root.offsetWidth;   // settle the new styles before transitions are back
      setTimeout(function () { root.classList.remove('mx-turning'); }, 50);
    }
    if (document.hidden || !document.body.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return swap();
    turning = true;
    var curtain = document.createElement('div');
    curtain.className = 'mx-curtain'; curtain.setAttribute('aria-hidden', 'true');
    curtain.style.background = on ? '#08140e' : '#fff';
    document.body.appendChild(curtain);
    curtain.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-in', fill: 'forwards' });
    setTimeout(function () {
      swap();
      curtain.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: 'ease-out', fill: 'forwards' });
      setTimeout(function () { curtain.remove(); turning = false; }, 400);
    }, 240);
  }

  function onPress(id, f) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('click', f);
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } });
  }
  document.addEventListener('keydown', function (e) {
    if (!root.classList.contains('is-matrix')) return;
    if (e.key === 'Escape') return turn(false);
    if (e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey || e.key === ' ') return;
    typed = (typed + e.key.toLowerCase()).slice(-8);
    if (typed === 'bluepill') { typed = ''; turn(false); }
  });
  addEventListener('storage', function (e) { if (e.key === 'epMatrix') turn(e.newValue === '1'); });
  document.addEventListener('DOMContentLoaded', function () {
    onPress('init', function () { turn(true); });
    onPress('reset', function () { turn(false); });
    if (root.classList.contains('is-matrix')) matrix(true);
  });
})();
