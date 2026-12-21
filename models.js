/* Ibexplast pipe fitting models for the free 3D view. Needs THREE. */
window.IBX_MODELS = function (THREE) {
  'use strict';
  var V = function (x, y, z) { return new THREE.Vector3(x, y, z); }, YAX = V(0, 1, 0);
  function std(c, r, m, o) { var k = { color: c, roughness: r, metalness: m || 0, side: THREE.DoubleSide }; if (o) for (var i in o) k[i] = o[i]; return new THREE.MeshStandardMaterial(k); }
  function box(w, h, d, mat, x, y, z) { var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x || 0, y || 0, z || 0); return m; }
  /* ---------- pipe fitting models ---------- */
  function phys(c, r, cc) { return new THREE.MeshPhysicalMaterial({ color: c, roughness: r, metalness: 0, clearcoat: cc, clearcoatRoughness: .45, side: THREE.DoubleSide }); }
  var M = {
    black: phys(0x050506, .4, .45), blue: phys(0x1c63b8, .35, .4), white: phys(0xf0f0ec, .3, .4), green: phys(0x1f9a57, .35, .4), red: phys(0xd32626, .32, .45),
    steel: std(0xaab1b9, .32, .85), zinc: std(0xc9b47c, .4, .8), cast: std(0x8d949c, .55, .6), pe: phys(0x070708, .5, .2)
  };
  function sharp(p) {                       // small chamfer on every corner, so edges catch the light like moulded plastic
    var o = [], e = .028;
    for (var i = 0; i < p.length; i++) {
      var a = p[i], b = p[(i + 1) % p.length], c = p[(i - 1 + p.length) % p.length];
      var d1 = Math.hypot(a[0] - c[0], a[1] - c[1]) || 1, d2 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      if (i > 0) o.push([a[0] + (c[0] - a[0]) / d1 * e, a[1] + (c[1] - a[1]) / d1 * e]);
      o.push(a);
      if (i < p.length - 1) o.push([a[0] + (b[0] - a[0]) / d2 * e, a[1] + (b[1] - a[1]) / d2 * e]);
    }
    return o;
  }
  function lathe(p, mat, phi0, phiL) {
    var g = new THREE.LatheGeometry(sharp(p).map(function (q) { return new THREE.Vector2(Math.max(q[0], 0), q[1]); }), 64, phi0 || 0, phiL || Math.PI * 2);
    return new THREE.Mesh(g, mat);
  }
  function tube(ro, ri, len, mat) { return lathe([[ri, 0], [ro, 0], [ro, len], [ri, len], [ri, 0]], mat); }
  function at(o, pos, dir) { o.quaternion.setFromUnitVectors(YAX, dir.clone().normalize()); o.position.copy(pos); return o; }
  function grp() { var g = new THREE.Group(); for (var i = 0; i < arguments.length; i++) g.add(arguments[i]); return g; }
  function ringOf(n, R, make) { var g = new THREE.Group(); for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2, o = make(a); o.position.x += Math.sin(a) * R; o.position.z += Math.cos(a) * R; o.rotation.y = a; g.add(o); } return g; }
  function nut(r, mat) {                      // compression nut, open end at +Y
    var g = grp(lathe([[1.02 * r, 0], [1.5 * r, 0], [1.5 * r, .95 * r], [1.2 * r, 1.3 * r], [1.02 * r, 1.3 * r], [1.02 * r, 0]], mat));
    g.add(ringOf(10, 1.5 * r, function () { return box(.14 * r, .9 * r, .1 * r, mat, 0, .5 * r, 0); }));
    g.add(tube(1.0 * r, .88 * r, 1.25 * r, M.white));          // grip ring you see inside
    return g;
  }
  function thread(r, len, mat) {
    var g = grp(tube(r, .78 * r, len, mat));
    for (var i = 1; i < 8; i++) { var t = new THREE.Mesh(new THREE.TorusGeometry(r, .035 * r, 6, 32), mat); t.rotation.x = Math.PI / 2; t.position.y = len * i / 8; g.add(t); }
    g.add(tube(1.3 * r, .78 * r, .14 * r, mat)); return g;
  }
  function socket(r, mat) { var g = grp(tube(1.32 * r, .98 * r, 1.0 * r, mat)); g.add(ringOf(8, 1.32 * r, function () { return box(.16 * r, .9 * r, .08 * r, mat, 0, .5 * r, 0); })); return g; }
  function elbow(ro, ri, R, mat) {            // ends: (R,0,0) facing -Y and (0,R,0) facing -X
    var g = grp(new THREE.Mesh(new THREE.TorusGeometry(R, ro, 20, 30, Math.PI / 2), mat), new THREE.Mesh(new THREE.TorusGeometry(R, ri, 20, 30, Math.PI / 2), mat));
    g.ends = [[V(R, 0, 0), V(0, -1, 0)], [V(0, R, 0), V(-1, 0, 0)]]; return g;
  }
  function teeBody(ro, ri, half, bro, bri, blen, mat) {   // run along X, branch up
    var run = tube(ro, ri, half * 2, mat); at(run, V(-half, 0, 0), V(1, 0, 0));
    var g = grp(run, at(tube(bro, bri, blen, mat), V(0, ri * .9, 0), YAX));
    g.ends = [[V(-half, 0, 0), V(-1, 0, 0)], [V(half, 0, 0), V(1, 0, 0)], [V(0, ri * .9 + blen, 0), V(0, 1, 0)]]; return g;
  }
  function ends(g, list) { list.forEach(function (o, i) { if (o) g.add(at(o, g.ends[i][0], g.ends[i][1])); }); return g; }
  function ppBody(r, len) { return grp(at(tube(1.08 * r, .86 * r, len, M.black), V(0, -len / 2, 0), YAX), at(tube(1.26 * r, 1.07 * r, .24 * r, M.black), V(0, -.12 * r, 0), YAX)); }
  function handleT(mat) { return grp(box(.2, .5, .2, mat, 0, .25, 0), box(1.9, .16, .44, mat, 0, .55, 0)); }
  function ballValve(body, r) {
    var b = lathe([[.5, 0], [.8, 0], [.8, .7], [1.05, .95], [1.05, 1.55], [.8, 1.8], [.8, 2.5], [.5, 2.5], [.5, 0]], body); at(b, V(-1.25, 0, 0), V(1, 0, 0));
    var h = handleT(M.red); h.position.y = 1.0; return grp(b, h);
  }
  var B = {
    'pp-straight-coupler': function () { var g = ppBody(.5, 1.5); g.add(at(nut(.5, M.black), V(0, .75, 0), YAX), at(nut(.5, M.black), V(0, -.75, 0), V(0, -1, 0))); return g; },
    'pp-reducing-coupler': function () {
      var g = grp(lathe([[.42, -.75], [.54, -.75], [.54, -.1], [.38, .25], [.38, .75], [.3, .75], [.3, .25], [.42, -.1], [.42, -.75]], M.black));
      g.add(at(nut(.5, M.black), V(0, -.75, 0), V(0, -1, 0)), at(nut(.35, M.black), V(0, .75, 0), YAX)); return g;
    },
    'pp-end-cap': function () { return grp(lathe([[0, 0], [.54, 0], [.54, .8], [.43, .8], [.43, .1], [0, .1]], M.black), at(nut(.5, M.black), V(0, .8, 0), YAX)); },
    'pp-equal-bend': function () { var g = elbow(.54, .43, .7, M.black); return ends(g, [nut(.5, M.black), nut(.5, M.black)]); },
    'pp-male-bend': function () { var g = elbow(.54, .43, .7, M.black); return ends(g, [nut(.5, M.black), thread(.5, .7, M.black)]); },
    'pp-female-bend': function () { var g = elbow(.54, .43, .7, M.black); return ends(g, [nut(.5, M.black), socket(.5, M.black)]); },
    'pp-equal-tee': function () { var g = teeBody(.54, .43, .95, .54, .43, .55, M.black); return ends(g, [nut(.5, M.black), nut(.5, M.black), nut(.5, M.black)]); },
    'pp-reducing-tee': function () { var g = teeBody(.54, .43, .95, .4, .31, .55, M.black); return ends(g, [nut(.5, M.black), nut(.5, M.black), nut(.36, M.black)]); },
    'pp-male-tee': function () { var g = teeBody(.54, .43, .95, .54, .43, .35, M.black); return ends(g, [nut(.5, M.black), nut(.5, M.black), thread(.46, .7, M.black)]); },
    'pp-female-tee': function () { var g = teeBody(.54, .43, .95, .54, .43, .35, M.black); return ends(g, [nut(.5, M.black), nut(.5, M.black), socket(.46, M.black)]); },
    'pp-mta': function () { var g = ppBody(.5, .9); g.add(at(nut(.5, M.black), V(0, .45, 0), YAX), at(thread(.46, .8, M.black), V(0, -.45, 0), V(0, -1, 0))); return g; },
    'pp-fta': function () { var g = ppBody(.5, .9); g.add(at(nut(.5, M.black), V(0, .45, 0), YAX), at(socket(.46, M.black), V(0, -.45, 0), V(0, -1, 0))); return g; },
    'pp-clamp-saddle': function () {
      var g = new THREE.Group(), band = [[1, -.45], [1.14, -.45], [1.14, .45], [1, .45], [1, -.45]];
      g.add(lathe(band, M.black, -Math.PI / 2 + .04, Math.PI - .08), lathe(band, M.black, Math.PI / 2 + .04, Math.PI - .08));
      [-1, 1].forEach(function (sx) {
        [-1, 1].forEach(function (sz) { g.add(box(.34, .9, .12, M.black, sx * 1.28, 0, sz * .1)); });
        [-.25, .25].forEach(function (y) { var b = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .5, 12), M.steel); b.rotation.x = Math.PI / 2; b.position.set(sx * 1.3, y, 0); g.add(b); });
      });
      g.add(at(tube(.44, .26, .5, M.black), V(0, 0, 1.1), V(0, 0, 1))); return g;
    },
    'butt-stub-end': function () { return lathe([[.85, 0], [1, 0], [1, 1.3], [1.36, 1.3], [1.36, 1.56], [.85, 1.56], [.85, 0]], M.pe); },
    'butt-elbow': function () { var g = elbow(1, .85, 1.5, M.pe); return ends(g, [tube(1, .85, .9, M.pe), tube(1, .85, .9, M.pe)]); },
    'butt-tee': function () { return teeBody(1, .85, 1.9, 1, .85, 1.3, M.pe); },
    'butt-reducing-tee': function () { return teeBody(1, .85, 1.9, .68, .56, 1.3, M.pe); },
    'butt-reducer': function () { return lathe([[.85, 0], [1, 0], [1, .9], [.68, 1.5], [.68, 2.3], [.56, 2.3], [.56, 1.5], [.85, .85], [.85, 0]], M.pe); },
    'butt-end-cap': function () { return lathe([[.85, 0], [1, 0], [1, 1], [.9, 1.25], [.5, 1.4], [0, 1.42], [0, 1.28], [.45, 1.26], [.8, 1.1], [.85, .95], [.85, 0]], M.pe); },
    'butt-flange': function () {
      var g = grp(lathe([[.62, 0], [1.3, 0], [1.3, .16], [.62, .16], [.62, 0]], M.zinc));
      g.add(ringOf(8, 1.02, function () { return new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .17, 16), std(0x101010, .8)); })); g.children[1].position.y = .08; return g;
    },
    'butt-gate-valve': function () {
      var g = grp(at(tube(.55, .42, 1.7, M.cast), V(-.85, 0, 0), V(1, 0, 0)));
      [-1, 1].forEach(function (s) { g.add(at(lathe([[.42, 0], [.98, 0], [.98, .14], [.42, .14], [.42, 0]], M.cast), V(s * .85, 0, 0), V(s, 0, 0))); });
      g.add(at(tube(.42, .3, 1.0, M.cast), V(0, .3, 0), YAX), at(lathe([[0, 0], [.62, 0], [.62, .12], [0, .12]], M.cast), V(0, 1.3, 0), YAX));
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 1.1, 12), M.steel)); g.children[g.children.length - 1].position.y = 1.95;
      var w = new THREE.Mesh(new THREE.TorusGeometry(.58, .06, 10, 32), M.blue); w.rotation.x = Math.PI / 2; w.position.y = 2.45; g.add(w);
      [0, Math.PI / 2].forEach(function (a) { var s = box(1.16, .06, .08, M.blue, 0, 2.45, 0); s.rotation.y = a; g.add(s); }); return g;
    },
    'butt-butterfly-valve': function () {
      var g = grp(at(tube(1.1, .9, .46, M.blue), V(0, 0, -.23), V(0, 0, 1)));
      var d = new THREE.Mesh(new THREE.CylinderGeometry(.88, .88, .07, 40), M.steel); d.rotation.x = Math.PI / 2; d.rotation.y = .5; g.add(d);
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(.17, .2, .9, 16), M.blue)); g.children[2].position.y = 1.5;
      g.add(box(.6, .08, .6, M.blue, 0, 1.98, 0), box(1.7, .08, .18, std(0x2a2a2c, .5, .5), .65, 2.08, 0));
      [45, 135, 225, 315].forEach(function (a) { var r = a * Math.PI / 180; g.add(box(.3, .3, .46, M.blue, Math.cos(r) * 1.18, Math.sin(r) * 1.18, 0)); }); return g;
    },
    'butt-cross': function () { var g = teeBody(1, .85, 1.9, 1, .85, 1.3, M.pe); g.add(at(tube(1, .85, 1.3, M.pe), V(0, -.85 * .9, 0), V(0, -1, 0))); return g; },
    'butt-repair-clamp': function () {
      var g = new THREE.Group(), band = [[1, -.9], [1.16, -.9], [1.16, .9], [1, .9], [1, -.9]];
      g.add(lathe(band, M.pe, -Math.PI / 2 + .05, Math.PI - .1), lathe(band, M.pe, Math.PI / 2 + .05, Math.PI - .1));
      [-1, 1].forEach(function (sx) { [-.6, 0, .6].forEach(function (y) { [-1, 1].forEach(function (sz) { g.add(box(.34, .34, .1, M.pe, sx * 1.3, y, sz * .1)); });
        var b = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .5, 12), M.steel); b.rotation.x = Math.PI / 2; b.position.set(sx * 1.32, y, 0); g.add(b); }); });
      return g;
    },
    'valves-upvc': function () { return ballValve(M.white); },
    'valves-pprc': function () { return ballValve(M.green); },
    'valves-hdpe-compression': function () {
      var g = grp(new THREE.Mesh(new THREE.SphereGeometry(.78, 28, 20), M.black), at(tube(.54, .43, 2.0, M.black), V(-1, 0, 0), V(1, 0, 0)));
      g.add(at(nut(.5, M.black), V(1, 0, 0), V(1, 0, 0)), at(nut(.5, M.black), V(-1, 0, 0), V(-1, 0, 0)));
      g.add(box(.2, .5, .2, M.blue, 0, .95, 0), box(1.5, .5, .12, M.blue, 0, 1.3, 0)); return g;
    },
    'valves-three-way': function () {
      var g = teeBody(.54, .43, .95, .54, .43, .55, M.black); ends(g, [nut(.5, M.blue), nut(.5, M.blue), nut(.5, M.blue)]);
      g.add(new THREE.Mesh(new THREE.SphereGeometry(.7, 24, 18), M.black)); var h = handleT(M.red); h.rotation.x = Math.PI / 2; h.position.z = .6; g.add(h); return g;
    }
  };
  var cache = {};
  function model(id) {                       // centred, longest side = 2
    if (!cache[id]) {
      var g = (B[id] || B['pp-straight-coupler'])(), w = new THREE.Group(); w.add(g);
      var bb = new THREE.Box3().setFromObject(g), c = bb.getCenter(V(0, 0, 0)), s = bb.getSize(V(0, 0, 0));
      g.position.sub(c); w.scale.setScalar(2 / Math.max(s.x, s.y, s.z)); cache[id] = w;
    }
    return cache[id].clone();
  }

  return model;
};
