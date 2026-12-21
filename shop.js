/* Ibexplast site: gate, home film, product catalogue, product window with photo and 3D, quote list. */
(function () {
  'use strict';
  var F = window.IBX_FAMS, byId = {}, root = document.documentElement, $ = function (i) { return document.getElementById(i); };
  F.forEach(function (f) { byId[f.id] = f; });
  var RN = { pp: 'PP Compression', bf: 'Butt Fusion', bv: 'Ball Valves' }, RC = { pp: 'var(--blue)', bf: 'var(--blue)', bv: 'var(--blue)' };
  var clamp = function (x) { return Math.min(1, Math.max(0, x)); }, io = function (x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };

  /* ---------- gate ---------- */
  var gate = $('gate'), gl = gate.querySelector('.gleaf.l'), gr = gate.querySelector('.gleaf.r'), vh = 1, hint = 0;
  var flat = matchMedia('(prefers-reduced-motion: reduce)').matches || innerHeight > 1500;
  root.classList.toggle('flat', flat);
  function size() { vh = window.innerHeight; root.style.setProperty('--vh', vh + 'px'); }
  function scrollGate() {
    if (flat) return; var r = gate.getBoundingClientRect(), p = clamp(-r.top / (r.height - vh)), open = Math.max(hint, io(clamp(p / .8)));
    gl.style.transform = 'translateX(' + (-open * 50.5).toFixed(3) + '%)'; gr.style.transform = 'translateX(' + (open * 50.5).toFixed(3) + '%)';
    gl.style.visibility = gr.style.visibility = open >= 1 ? 'hidden' : 'visible';
    root.classList.toggle('attop', p < .45 && r.bottom > 0);
    var film = $('film'); if (film && !film.controls) { if (open > .12 && !gate.played) { gate.played = 1; film.currentTime = 0; film.play().catch(function () {}); } if (open < .04 && gate.played && !flat) { gate.played = 0; film.pause(); } }
  }
  function openGate() { window.scrollTo({ top: gate.offsetTop + (gate.offsetHeight - vh) * .86, behavior: 'smooth' }); }
  gl.addEventListener('click', openGate); gr.addEventListener('click', openGate);
  addEventListener('scroll', scrollGate, { passive: true }); addEventListener('resize', function () { size(); scrollGate(); }); size(); scrollGate();
  if (!flat) setTimeout(function () { var t0 = performance.now(); (function g(n) { hint = .03 * clamp((n - t0) / 900); scrollGate(); if (hint < .03) requestAnimationFrame(g); })(t0); }, 1100);

  /* ---------- home film: plays muted, a button turns the sound on ---------- */
  var film = $('film'), snd = $('snd');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { film.removeAttribute('autoplay'); film.pause(); film.controls = true; }
  snd.addEventListener('click', function () { var on = film.muted; film.muted = !on; if (on) { film.currentTime = 0; film.play(); } snd.setAttribute('aria-pressed', on); snd.querySelector('span').textContent = on ? 'Sound off' : 'Sound on'; $('sndw').setAttribute('d', on ? 'M16 9a5 5 0 0 1 0 6M19 6a9 9 0 0 1 0 12' : 'M23 9l-6 6M17 9l6 6'); });
  new IntersectionObserver(function (e) { if (!e[0].isIntersecting) film.pause(); else if (!film.controls && (gate.played || flat)) film.play().catch(function () {}); }, { threshold: .2 }).observe(film);

  /* ---------- catalogue filter and search ---------- */
  var filt = 'all', q = $('q'), cards = [].slice.call(document.querySelectorAll('.card'));
  function apply() {
    var w = q.value.trim().toLowerCase(), n = 0;
    cards.forEach(function (c) { var ok = (filt === 'all' || c.dataset.range === filt) && (!w || c.dataset.text.indexOf(w) >= 0); c.hidden = !ok; if (ok) n++; });
    $('none').hidden = n > 0;
    document.querySelectorAll('.chip').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.f === filt); });
  }
  document.addEventListener('click', function (e) {
    var an = e.target.closest('[data-ang]'); if (an) { if (!S.on) mode('spin'); S.i = +an.dataset.ang; frame(); return; }
    var c = e.target.closest('.chip'), go = e.target.closest('[data-go]'), o = e.target.closest('[data-open]'), rm = e.target.closest('[data-rm]');
    if (c) { filt = c.dataset.f; apply(); }
    if (go) { filt = go.dataset.go; q.value = ''; apply(); }
    if (o) openFam(o.dataset.open);
    if (rm) { state.items.splice(+rm.dataset.rm, 1); render(); }
  });
  q.addEventListener('input', apply);

  /* ---------- product window: real photo with zoom, and a real 360 photo spin when the frames exist ---------- */
  var dlg = $('dlg'), cur = null, picked = {}, view = $('d-view'), img = $('d-img'), Z = { s: 1, x: 0, y: 0, pts: {}, pinch: 0 }, S = { n: 0, i: 0, imgs: [] };
  var SPINS = window.IBX_SPINS || {};          // id -> number of turntable photos in img/spin/<id>/01.jpg ...
  function openFam(id) {
    cur = byId[id]; picked = {};
    $('d-tag').textContent = RN[cur.range]; $('d-name').textContent = cur.name; $('d-desc').textContent = cur.desc;
    $('d-count').textContent = cur.sizes.length + (cur.sizes.length === 1 ? ' size. Tap to choose.' : ' sizes. Tap the ones you need.');
    $('d-sizes').innerHTML = cur.sizes.map(function (s) { return '<button class="sz" type="button" aria-pressed="false" data-code="' + s[0] + '">' + s[1] + '<small>' + s[0] + '</small></button>'; }).join('');
    $('d-role').innerHTML = window.IBX_GFX.role(cur); $('d-steps').innerHTML = window.IBX_GFX.steps(cur.range);
    S.n = SPINS[cur.pic] || 0; S.imgs = []; S.i = 0;
    if (S.n) for (var k = 1; k <= S.n; k++) { var im = new Image(); im.src = 'img/spin/' + cur.pic + '/' + (k < 10 ? '0' : '') + k + '.jpg'; S.imgs.push(im); }
    $('t-spin').hidden = !S.n; var da = $('d-ang'); da.hidden = S.n < 2; da.innerHTML = S.n > 1 ? S.imgs.map(function (m, k) { return '<button class="ang" type="button" data-ang="' + k + '" aria-label="Angle ' + (k + 1) + '" aria-pressed="' + (k === 0) + '"><img src="' + m.src + '" alt=""></button>'; }).join('') : ''; $('t-photo').hidden = !cur.photo; $('d-nophoto').hidden = true;
    if (cur.photo) { img.src = 'img/' + cur.pic + '.webp'; img.alt = cur.name; } img.hidden = !cur.photo;
    addLabel(); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    mode(S.n ? 'spin' : '3d');
  }
  function mode(m) {
    S.on = m === 'spin'; V.on = m === '3d'; $('t-spin').setAttribute('aria-pressed', S.on); $('t-photo').setAttribute('aria-pressed', m === 'photo'); $('t-3d').setAttribute('aria-pressed', V.on);
    img.hidden = V.on; cv.hidden = !V.on;
    if (S.on) frame(); else if (m === 'photo') img.src = 'img/' + cur.pic + '.webp'; reset();
    if (V.on) loadThree(function () { try { if (!V.r) init3d(); place(); requestAnimationFrame(loop3d); } catch (e) { mode(cur.photo ? 'photo' : 'spin'); } });
  }
  /* real-looking 3D: soft studio reflections, tone mapping, contact shadow */
  var V = { on: false, dist: 5.8, pts: {}, pinch: 0 }, cv = $('gl');
  function loadThree(cb) { if (window.THREE) return cb(); var t = document.createElement('script'); t.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'; t.onload = cb; document.head.appendChild(t); }
  function init3d() {
    var T = window.THREE; V.T = T; V.r = new T.WebGLRenderer({ canvas: cv, antialias: true }); V.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    V.r.outputEncoding = T.sRGBEncoding; V.r.toneMapping = T.ACESFilmicToneMapping; V.r.toneMappingExposure = .9; V.r.physicallyCorrectLights = true;
    V.scene = new T.Scene(); V.scene.background = new T.Color(0xf3f5f8); V.cam = new T.PerspectiveCamera(32, 1, .01, 60);
    var studio = new T.Scene(); studio.background = new T.Color(0x0c0d0f);                       // a photo studio: big soft lights on grey walls
    function panel(w, h, x, y, z, i) { var p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: T.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 0, 0); studio.add(p); }
    panel(8, 5, 0, 7, 4, 3.2); panel(5, 6, -7, 2, 3, 1.6); panel(5, 6, 7, 1, -2, 1); panel(10, 2, 0, -5, 0, .25); panel(6, 4, 0, 2, -8, .6);
    var pm = new T.PMREMGenerator(V.r); V.scene.environment = pm.fromScene(studio, .02).texture;
    var key = new T.DirectionalLight(0xffffff, 2.2); key.position.set(3, 6, 4); V.scene.add(key);
    var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, 'rgba(20,28,40,.5)'); gr.addColorStop(1, 'rgba(20,28,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    V.shadow = new T.Mesh(new T.PlaneGeometry(3.2, 3.2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); V.shadow.rotation.x = -Math.PI / 2; V.shadow.position.y = -1.12; V.scene.add(V.shadow);
    V.model = window.IBX_MODELS(T);
  }
  function setDist(d) { V.dist = Math.min(10, Math.max(.15, d)); V.cam.position.set(0, .35, V.dist); V.cam.lookAt(0, -.05, 0); }
  function place() {
    var w = view.clientWidth, h = view.clientHeight; V.r.setSize(w, h, false); V.cam.aspect = w / h; V.cam.updateProjectionMatrix();
    if (V.obj) V.scene.remove(V.obj); V.obj = V.model(cur.pic); V.obj.rotation.set(.3, .7, 0); V.scene.add(V.obj); setDist(w / h < .9 ? 7.4 : 6); V.idle = 0;
  }
  var lt = 0;
  function loop3d(n) { if (!V.on || !dlg.open) return; requestAnimationFrame(loop3d); var dt = Math.min(.05, (n - lt) / 1000); lt = n; if (n - V.idle > 2500) V.obj.rotation.y += dt * .35; V.r.render(V.scene, V.cam); }
  function turn(dx, dy) { var T = V.T, q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), dx * .011); V.obj.quaternion.premultiply(q); q.setFromAxisAngle(new T.Vector3(1, 0, 0), dy * .011); V.obj.quaternion.premultiply(q); V.idle = performance.now(); }
  function frame() { if (S.n) { img.src = S.imgs[S.i].src; [].forEach.call(document.querySelectorAll('.ang'), function (b) { b.setAttribute('aria-pressed', +b.dataset.ang === S.i); }); } }
  function reset() { Z.s = 1; Z.x = Z.y = 0; paint(); }
  function paint() { var m = (Z.s - 1) * 50; Z.x = Math.max(-m, Math.min(m, Z.x)); Z.y = Math.max(-m, Math.min(m, Z.y)); img.style.transform = 'translate(' + Z.x + '%,' + Z.y + '%) scale(' + Z.s + ')'; $('t-out').disabled = !V.on && Z.s <= 1; }
  function zoom(f) { if (V.on && V.cam) { setDist(V.dist / f); V.idle = performance.now(); return; } Z.s = Math.min(4, Math.max(1, Z.s * f)); paint(); }
  function addLabel() { var n = Object.keys(picked).length; $('d-add').textContent = n ? 'Add ' + n + (n === 1 ? ' size' : ' sizes') + ' to quote' : 'Choose sizes first'; $('d-add').disabled = !n; $('d-add').style.opacity = n ? 1 : .55; }
  $('d-sizes').addEventListener('click', function (e) { var b = e.target.closest('.sz'); if (!b) return; var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); if (on) picked[b.dataset.code] = 1; else delete picked[b.dataset.code]; addLabel(); });
  $('d-add').addEventListener('click', function () {
    cur.sizes.forEach(function (s) { if (picked[s[0]] && !state.items.some(function (i) { return i.code === s[0]; })) state.items.push({ code: s[0], name: cur.name, size: s[1], range: RN[cur.range], qty: '' }); });
    picked = {}; render(); $('d-add').textContent = 'Added. Choose more or open the list'; document.querySelectorAll('.sz').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
  });
  function closeDlg() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  $('d-x').addEventListener('click', closeDlg); $('d-go').addEventListener('click', closeDlg);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) closeDlg(); });
  view.addEventListener('pointerdown', function (e) { if (e.target.closest('button')) return; view.setPointerCapture(e.pointerId); Z.pts[e.pointerId] = [e.clientX, e.clientY]; Z.pinch = 0; });
  view.addEventListener('pointermove', function (e) {
    var p = Z.pts[e.pointerId]; if (!p) return; var ids = Object.keys(Z.pts), dx = e.clientX - p[0], dy = e.clientY - p[1]; Z.pts[e.pointerId] = [e.clientX, e.clientY];
    if (ids.length === 2) { var a = Z.pts[ids[0]], b = Z.pts[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (Z.pinch) zoom(d / Z.pinch); Z.pinch = d; return; }
    if (V.on && V.obj) { turn(dx, dy); return; }
    if (Z.s > 1) { Z.x += dx / view.clientWidth * 100 / Z.s; Z.y += dy / view.clientHeight * 100 / Z.s; paint(); }
    else if (S.on) { S.acc = (S.acc || 0) + dx; var step = view.clientWidth / S.n / 1.5; while (Math.abs(S.acc) > step) { S.i = (S.i + (S.acc > 0 ? -1 : 1) + S.n) % S.n; S.acc -= S.acc > 0 ? step : -step; } frame(); }
  });
  ['pointerup', 'pointercancel'].forEach(function (n) { view.addEventListener(n, function (e) { delete Z.pts[e.pointerId]; Z.pinch = 0; }); });
  view.addEventListener('wheel', function (e) { e.preventDefault(); zoom(e.deltaY > 0 ? .9 : 1.1); }, { passive: false });
  view.addEventListener('dblclick', function () { if (V.on) return; Z.s > 1 ? reset() : zoom(2.2); });
  $('t-in').addEventListener('click', function () { zoom(1.4); }); $('t-out').addEventListener('click', function () { zoom(1 / 1.4); });
  $('t-3d').addEventListener('click', function () { mode('3d'); }); $('t-spin').addEventListener('click', function () { mode('spin'); }); $('t-photo').addEventListener('click', function () { mode('photo'); });

  /* ---------- quote list ---------- */
  var state = { items: [], name: '', city: '' }, list = $('qlist');
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function link() {
    var lines = ['Quote request from ibexplast.com'];
    state.items.forEach(function (it, i) { lines.push((i + 1) + '. ' + it.name + ' ' + it.size + ' [' + it.code + ']' + (it.qty ? ' qty ' + it.qty : '')); });
    if (state.name) lines.push('Name: ' + state.name); if (state.city) lines.push('Delivery city: ' + state.city);
    $('qsend').href = 'https://wa.me/923028574738?text=' + encodeURIComponent(lines.join('\n'));
  }
  function render() {
    list.innerHTML = state.items.map(function (it, i) {
      return '<li><div><strong>' + esc(it.name) + ' ' + esc(it.size) + '</strong><small>' + esc(it.range) + ' · ' + esc(it.code) + '</small></div>' +
        '<input id="qq-' + esc(it.code) + '" data-i="' + i + '" value="' + esc(it.qty || '') + '" placeholder="Qty" inputmode="numeric" aria-label="Quantity for ' + esc(it.name) + ' ' + esc(it.size) + '">' +
        '<button class="rm" type="button" data-rm="' + i + '" aria-label="Remove ' + esc(it.name) + ' ' + esc(it.size) + '">&times;</button></li>';
    }).join('');
    $('qempty').hidden = state.items.length > 0; $('qname').value = state.name || ''; $('qcity').value = state.city || '';
    var n = state.items.length; $('qcount').textContent = n + (n === 1 ? ' size' : ' sizes') + ' in your quote list'; $('qbar').classList.toggle('on', n > 0); link();
  }
  document.addEventListener('input', function (e) {
    var t = e.target; if (t.dataset.i !== undefined && t.id.indexOf('qq-') === 0) state.items[+t.dataset.i].qty = t.value; else if (t.id === 'qname') state.name = t.value; else if (t.id === 'qcity') state.city = t.value; else return; link();
  });
  $('qform').addEventListener('submit', function (e) { e.preventDefault(); });
  var hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(function () { return state; });
  var boot = function (d) { if (d && Array.isArray(d.items)) state = { items: d.items.filter(function (i) { return i && i.code; }), name: d.name || '', city: d.city || '' }; render(); };
  if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data || {});
})();
