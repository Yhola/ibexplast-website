/* Picture guides: where each fitting goes in a pipe line, and how to fit each range in 4 steps. One blue, plain shapes. */
window.IBX_GFX = (function () {
  'use strict';
  var B = '#0b5cad', D = '#16263b', P = '#d7dee8', PS = '#8a99ad', W = '#ffffff';
  function svg(w, h, body, label) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + label + '" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>'; }
  function pipeH(x1, x2, y, r) { r = r || 9; return '<rect x="' + Math.min(x1, x2) + '" y="' + (y - r) + '" width="' + Math.abs(x2 - x1) + '" height="' + 2 * r + '" rx="2" fill="' + P + '" stroke="' + PS + '" stroke-width="1.2"/>'; }
  function pipeV(x, y1, y2, r) { r = r || 9; return '<rect x="' + (x - r) + '" y="' + Math.min(y1, y2) + '" width="' + 2 * r + '" height="' + Math.abs(y2 - y1) + '" rx="2" fill="' + P + '" stroke="' + PS + '" stroke-width="1.2"/>'; }
  function blk(x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="' + (c || D) + '"/>'; }
  function ring(x, y, w, h) { return '<rect x="' + (x - 4) + '" y="' + (y - 4) + '" width="' + (w + 8) + '" height="' + (h + 8) + '" rx="7" fill="none" stroke="' + B + '" stroke-width="2.4" stroke-dasharray="5 4"/>'; }
  function arrow(x1, y1, x2, y2, c) { var a = Math.atan2(y2 - y1, x2 - x1), s = 6; c = c || B;
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round"/><path d="M' + x2 + ' ' + y2 + ' L' + (x2 - s * Math.cos(a - .5)) + ' ' + (y2 - s * Math.sin(a - .5)) + ' L' + (x2 - s * Math.cos(a + .5)) + ' ' + (y2 - s * Math.sin(a + .5)) + 'Z" fill="' + c + '"/>'; }
  function flow(x1, x2, y) { return arrow(x1, y, x2, y, B); }
  function tap(x, y) { return blk(x - 7, y - 22, 14, 22, PS) + '<path d="M' + (x - 7) + ' ' + (y - 22) + ' h22 v8 h-8" fill="none" stroke="' + PS + '" stroke-width="4"/>' + '<circle cx="' + x + '" cy="' + (y - 26) + '" r="5" fill="' + PS + '"/>'; }
  function tank(x, y) { return '<rect x="' + x + '" y="' + (y - 30) + '" width="40" height="52" rx="6" fill="#eef3f9" stroke="' + PS + '" stroke-width="1.4"/><path d="M' + (x + 4) + ' ' + (y + 6) + ' h32" stroke="' + B + '" stroke-width="1.4" opacity=".5"/>'; }
  function hand(x, y) { return '<path d="M' + x + ' ' + y + ' a14 14 0 1 1 10 -13" fill="none" stroke="' + B + '" stroke-width="2.4"/>' + arrow(x + 9, y - 16, x + 10, y - 13); }
  function cap(t) { return '<text x="100" y="114" text-anchor="middle" font-family="Plus Jakarta Sans,Arial,sans-serif" font-size="11" font-weight="700" fill="' + D + '">' + t + '</text>'; }

  // where the fitting goes: 200 x 120, highlighted part inside the dashed ring
  var ROLE = {
    join: function () { return pipeH(10, 90, 50) + pipeH(110, 190, 50) + blk(78, 38, 44, 24) + ring(78, 38, 44, 24) + flow(20, 60, 82) + cap('Joins two pipes'); },
    bend: function () { return pipeH(10, 100, 70) + pipeV(124, 10, 50) + blk(96, 50, 40, 32) + ring(96, 46, 40, 36) + cap('Turns the line 90°'); },
    bend45: function () { return pipeH(10, 96, 72) + '<g transform="rotate(-45 112 66)">' + pipeH(112, 200, 66) + '</g>' + blk(92, 58, 30, 26) + ring(92, 58, 30, 26) + cap('Turns the line 45°'); },
    tee: function () { return pipeH(10, 190, 66) + pipeV(100, 10, 54) + blk(80, 50, 40, 32) + ring(80, 50, 40, 32) + cap('Adds a branch'); },
    cross: function () { return pipeH(10, 190, 54) + pipeV(100, 4, 104) + blk(82, 38, 36, 32) + ring(82, 38, 36, 32) + cap('Four ways from one point'); },
    cap: function () { return pipeH(10, 140, 54) + blk(138, 40, 20, 28) + ring(138, 40, 20, 28) + flow(30, 80, 86) + '<line x1="170" y1="44" x2="182" y2="64" stroke="' + B + '" stroke-width="2.4"/><line x1="182" y1="44" x2="170" y2="64" stroke="' + B + '" stroke-width="2.4"/>' + cap('Closes the end'); },
    reduce: function () { return pipeH(10, 86, 54, 13) + pipeH(118, 190, 54, 7) + '<path d="M84 38 h16 l18 10 v12 l-18 10 h-16z" fill="' + D + '"/>' + ring(82, 38, 38, 32) + cap('Big pipe to small pipe'); },
    reducetee: function () { return pipeH(10, 190, 68, 11) + pipeV(100, 10, 54, 6) + blk(82, 52, 36, 32) + ring(82, 52, 36, 32) + cap('Smaller branch'); },
    male: function () { return pipeH(10, 96, 60) + blk(92, 46, 30, 28) + '<rect x="122" y="52" width="16" height="16" fill="' + D + '"/>' + [0, 4, 8, 12].map(function (k) { return '<line x1="' + (124 + k) + '" y1="51" x2="' + (124 + k) + '" y2="69" stroke="' + W + '" stroke-width="1"/>'; }).join('') + ring(92, 46, 46, 28) + tank(146, 60) + cap('PE pipe into a threaded hole'); },
    female: function () { return pipeH(10, 96, 60) + blk(92, 44, 36, 32) + ring(92, 44, 36, 32) + '<rect x="128" y="54" width="22" height="12" fill="' + PS + '"/>' + tap(158, 66) + cap('PE pipe onto a threaded tap'); },
    mbend: function () { return pipeH(10, 96, 76) + blk(92, 56, 32, 30) + '<rect x="100" y="38" width="16" height="18" fill="' + D + '"/>' + ring(92, 38, 32, 48) + tank(88, 26).replace('y="-4"', '') + cap('Turn plus a male thread'); },
    fbend: function () { return pipeH(10, 96, 76) + blk(92, 50, 34, 36) + ring(92, 50, 34, 36) + '<rect x="103" y="30" width="12" height="20" fill="' + PS + '"/>' + cap('Turn plus a female thread'); },
    mtee: function () { return pipeH(10, 190, 72) + blk(82, 56, 36, 32) + '<rect x="92" y="38" width="16" height="18" fill="' + D + '"/>' + ring(82, 38, 36, 50) + cap('Branch with a male thread'); },
    ftee: function () { return pipeH(10, 190, 72) + blk(82, 50, 36, 38) + ring(82, 50, 36, 38) + '<rect x="94" y="28" width="12" height="22" fill="' + PS + '"/>' + cap('Branch with a female thread'); },
    saddle: function () { return pipeH(10, 190, 70, 12) + blk(74, 52, 52, 10) + blk(74, 78, 52, 8) + blk(92, 34, 16, 18) + ring(74, 34, 52, 52) + pipeV(100, 4, 34, 5) + cap('Branch from a laid pipe'); },
    flange: function () { return pipeH(10, 86, 56) + blk(84, 34, 10, 44) + blk(98, 34, 10, 44, PS) + '<rect x="108" y="40" width="40" height="32" rx="4" fill="#9aa6b5"/>' + ring(80, 30, 32, 52) + cap('Bolted joint to a valve or pump'); },
    repair: function () { return pipeH(10, 190, 56, 12) + '<path d="M96 46 l6 10 l-5 8" stroke="#c0392b" stroke-width="2" fill="none"/>' + blk(76, 40, 48, 32) + ring(76, 40, 48, 32) + cap('Seals a crack without cutting'); },
    valve: function () { return pipeH(10, 84, 64) + pipeH(116, 190, 64) + blk(82, 50, 36, 28) + blk(96, 34, 8, 16) + blk(78, 28, 44, 8, B) + ring(78, 24, 44, 58) + flow(24, 64, 94) + flow(136, 176, 94) + cap('Opens and closes the flow'); },
    valve3: function () { return pipeH(10, 84, 64) + pipeH(116, 190, 64) + pipeV(100, 82, 104) + blk(82, 50, 36, 30) + blk(80, 34, 40, 8, B) + ring(78, 30, 44, 54) + cap('Sends flow one way or the other'); }
  };
  var MAP = {
    'Straight Coupler': 'join', 'Equal Bend': 'bend', 'Equal Tee': 'tee', 'End Cap': 'cap', 'Reducing Coupler': 'reduce', 'Reducing Tee': 'reducetee',
    'Male Threaded Adapter': 'male', 'Female Threaded Adapter': 'female', 'Male Bend': 'mbend', 'Female Bend': 'fbend', 'Male Tee': 'mtee', 'Female Tee': 'ftee', 'Clamp Saddle': 'saddle',
    'Equal Elbow 90°': 'bend', 'Equal Elbow 45°': 'bend45', 'Equal Cross': 'cross', 'Stub End': 'flange', 'Reducer': 'reduce', 'Repair Clamp': 'repair',
    'HDPE Straight Valve': 'valve', 'PVC Ball Valve': 'valve', 'PPR Ball Valve': 'valve', 'HDPE Tee Valve': 'valve3'
  };
  function role(f) { var k = MAP[f.name] || 'join'; return svg(200, 120, ROLE[k](), 'Where it goes'); }

  // how to fit: 4 pictures per range
  var STEPS = {
    pp: [
      ['Cut the pipe square', function () { return pipeH(20, 180, 56) + '<line x1="120" y1="30" x2="120" y2="84" stroke="' + B + '" stroke-width="2.6" stroke-dasharray="4 3"/><path d="M132 26 l-24 0 l4 -6 h16z" fill="' + D + '"/>' + '<path d="M132 70 v14 h-12" fill="none" stroke="' + B + '" stroke-width="2"/>'; }],
      ['Slide the nut on', function () { return pipeH(10, 120, 56) + blk(132, 40, 26, 32) + '<rect x="132" y="47" width="26" height="18" fill="#2d3e55"/>' + arrow(178, 56, 122, 56); }],
      ['Push in to the mark', function () { return pipeH(10, 112, 56) + '<line x1="86" y1="42" x2="86" y2="70" stroke="' + B + '" stroke-width="2.4"/>' + blk(100, 38, 70, 36) + arrow(30, 90, 80, 90); }],
      ['Tighten by hand', function () { return pipeH(10, 100, 56) + blk(96, 38, 30, 36) + blk(126, 42, 50, 28, '#2d3e55') + hand(104, 30); }]
    ],
    bf: [
      ['Clamp and trim the ends', function () { return pipeH(10, 92, 56, 12) + pipeH(108, 190, 56, 12) + blk(60, 36, 14, 40, PS) + blk(126, 36, 14, 40, PS) + '<rect x="94" y="34" width="12" height="44" rx="2" fill="' + B + '"/>'; }],
      ['Heat both ends', function () { return pipeH(10, 88, 56, 12) + pipeH(112, 190, 56, 12) + '<rect x="94" y="30" width="12" height="52" rx="2" fill="#c0392b"/>' + [0, 1, 2].map(function (k) { return '<path d="M' + (80 + k * 18) + ' 26 q4 -6 0 -12 q-4 -6 0 -12" fill="none" stroke="#c0392b" stroke-width="1.6"/>'; }).join(''); }],
      ['Press together and hold', function () { return pipeH(10, 100, 56, 12) + pipeH(100, 190, 56, 12) + '<ellipse cx="100" cy="56" rx="4" ry="15" fill="' + D + '"/>' + arrow(40, 88, 86, 88) + arrow(160, 88, 114, 88); }],
      ['Let it cool, then test', function () { return pipeH(10, 190, 56, 12) + '<ellipse cx="100" cy="56" rx="4" ry="15" fill="' + D + '"/><circle cx="150" cy="24" r="16" fill="#fff" stroke="' + D + '" stroke-width="2"/>' + arrow(150, 24, 160, 16, B); }]
    ],
    bv: [
      ['Fit it in the line', function () { return pipeH(10, 80, 60) + pipeH(120, 190, 60) + blk(80, 46, 40, 28) + blk(96, 30, 8, 16) + arrow(40, 90, 76, 90) + arrow(160, 90, 124, 90); }],
      ['Handle along the pipe: open', function () { return pipeH(10, 80, 60) + pipeH(120, 190, 60) + blk(80, 46, 40, 28) + blk(76, 30, 48, 8, B) + flow(20, 70, 92) + flow(130, 180, 92); }],
      ['Handle across: closed', function () { return pipeH(10, 80, 60) + pipeH(120, 190, 60) + blk(80, 46, 40, 28) + blk(96, 16, 8, 30, B) + '<line x1="138" y1="82" x2="152" y2="98" stroke="' + B + '" stroke-width="2.6"/><line x1="152" y1="82" x2="138" y2="98" stroke="' + B + '" stroke-width="2.6"/>'; }],
      ['Support both sides', function () { return pipeH(10, 80, 50) + pipeH(120, 190, 50) + blk(80, 36, 40, 28) + '<path d="M40 60 v30 M160 60 v30 M28 90 h24 M148 90 h24" stroke="' + PS + '" stroke-width="4"/>'; }]
    ]
  };
  function steps(range) {
    return STEPS[range].map(function (s, i) { return '<figure class="step"><span class="no">' + (i + 1) + '</span>' + svg(200, 104, s[1](), s[0]) + '<figcaption>' + s[0] + '</figcaption></figure>'; }).join('');
  }
  return { role: role, steps: steps };
})();
