/*
Der Flyer der Brüder Wright: deutsche Schnittbild-Szene, mit Claude erstellt.
Grundlage: "Living Cutaways - Famous cross sections" von Robert Bye (https://claude.ai/u/bye)
Original: https://claude.ai/artifact/5RZXVxgjK2FK4gPWy7R3FH
Zeichen-Engine, Bedienoberfläche und Bildstil stammen aus dem Original und wurden angepasst; die Wright-Szene ist neu.
*/
/* Living Cutaways engine — GENERATED from src/*.js by tools/build.sh; do not edit directly */
/* Living Cutaways engine — core: utils, palette, patterns, drawing wrapper */
(function () {
'use strict';
var XS = window.XS = window.XS || {};
XS.version = '1.0';
var TAU = XS.TAU = Math.PI * 2;
var INK = XS.INK = '#3a2a20';   /* warm sepia-black pen ink (style pass; was blue-black #1c2340) */
var clamp = XS.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
XS.lerp = function (a, b, t) { return a + (b - a) * t; };
XS.map = function (v, a, b, c, d) { return c + (d - c) * clamp((v - a) / (b - a), 0, 1); };
XS.smooth = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
var EASE = {
  linear: function (t) { return t; },
  in: function (t) { return t * t; },
  out: function (t) { return 1 - (1 - t) * (1 - t); },
  inOut: function (t) { return t * t * (3 - 2 * t); },
  cubic: function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
  back: function (t) { var c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  bounce: function (t) { var n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; },
  step: function (t) { return t < 1 ? 0 : 1; }
};
XS.ease = function (t, kind) { return (EASE[kind || 'inOut'] || EASE.inOut)(clamp(t, 0, 1)); };
XS.osc = function (t, period, lo, hi, phase) { if (lo == null) lo = -1; if (hi == null) hi = 1; return lo + (hi - lo) * (0.5 + 0.5 * Math.sin(TAU * (t / period + (phase || 0)))); };
XS.loop = function (t, period, phase) { var u = t / period + (phase || 0); return u - Math.floor(u); };
XS.pingpong = function (t, period, phase) { var u = XS.loop(t, period, phase) * 2; return u < 1 ? u : 2 - u; };
/* keyframes: [[t,v],[t,v,'ease'],...] v number or array; opts.loop = period */
XS.seq = function (t, keys, loop) {
  if (loop) { t = t % loop; if (t < 0) t += loop; }
  var n = keys.length; if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys[n - 1][0]) return keys[n - 1][1];
  for (var i = 1; i < n; i++) if (t < keys[i][0]) {
    var a = keys[i - 1], b = keys[i], u = XS.ease((t - a[0]) / (b[0] - a[0]), b[2] || 'inOut');
    if (typeof a[1] === 'number') return a[1] + (b[1] - a[1]) * u;
    var o = []; for (var k = 0; k < a[1].length; k++) o.push(a[1][k] + (b[1][k] - a[1][k]) * u); return o;
  }
  return keys[n - 1][1];
};
/* deterministic PRNG (mulberry32) */
XS.rand = function (seed) {
  var s = (typeof seed === 'string' ? XS.strHash(seed) : (seed | 0)) + 0x9e3779b9 | 0;
  function r() { s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  r.range = function (a, b) { return a + (b - a) * r(); };
  r.int = function (a, b) { return Math.floor(a + (b - a + 1) * r()); };
  r.pick = function (arr) { return arr[Math.floor(r() * arr.length)]; };
  r.chance = function (p) { return r() < p; };
  r.sign = function () { return r() < 0.5 ? -1 : 1; };
  return r;
};
XS.strHash = function (str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h | 0; };
/* stateless hash 0..1 */
XS.hash = function (a, b) { var n = Math.imul((a | 0) ^ 0x27d4eb2d, 0x85ebca6b) ^ Math.imul((b | 0) + 0x165667b1, 0xc2b2ae35); n ^= n >>> 15; n = Math.imul(n, 0x2c1b3c6d); n ^= n >>> 12; n = Math.imul(n, 0x297a2d39); n ^= n >>> 15; return (n >>> 0) / 4294967296; };
/* smooth 1D value noise, -1..1 */
XS.noise = function (x, seed) { var i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); seed = seed || 0; return (XS.hash(i, seed) * (1 - u) + XS.hash(i + 1, seed) * u) * 2 - 1; };

/* ---------- colour ---------- */
var colCache = new Map();
function parse(c) {
  if (c.charCodeAt(0) !== 35) return null;
  if (c.length === 4) return [parseInt(c[1] + c[1], 16), parseInt(c[2] + c[2], 16), parseInt(c[3] + c[3], 16)];
  return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)];
}
function hex(r, g, b) { return '#' + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1); }
function cstr(c) { return (c && c.base) ? c.base : c; }
XS.col = {
  mix: function (a, b, t) {
    a = cstr(a); b = cstr(b); var k = a + b + t, v = colCache.get(k); if (v) return v;
    var p = parse(a), q = parse(b); if (!p || !q) return a;
    v = hex(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); colCache.set(k, v); return v;
  },
  /* k<0 darker (towards warm umber), k>0 lighter (towards warm white) */
  shade: function (c, k) { return k < 0 ? XS.col.mix(c, '#2e2026', -k) : XS.col.mix(c, '#fff8e6', k); },   /* style pass: shadows go warm umber, not blue-black */
  alpha: function (c, a) {
    c = cstr(c); var k = c + '@' + a, v = colCache.get(k); if (v) return v; var p = parse(c); if (!p) return c;
    v = 'rgba(' + p[0] + ',' + p[1] + ',' + p[2] + ',' + a + ')'; colCache.set(k, v); return v;
  }
};
XS.SHADOW = 'rgba(58,40,52,';   /* warm violet-umber shadow wash (style pass) */   // + alpha + ')'

/* ---------- house palette ---------- */
var M = XS.mat = {};
function mat(name, base, shade, light) { M[name] = { name: name, base: base, shade: shade || XS.col.shade(base, -0.3), light: light || XS.col.shade(base, 0.32), toString: function () { return base; } }; }
[
 ['steel', '#8a98a8'], ['darkSteel', '#566273'], ['iron', '#4a505c'], ['castIron', '#3b414d'], ['blackIron', '#2c3140'],
 ['brass', '#d9a441'], ['copper', '#c9713f'], ['bronze', '#a67c3d'], ['gold', '#e8c04a'], ['lead', '#6f7684'], ['aluminium', '#c3cbd3'], ['zinc', '#a9b4bb'], ['rust', '#a5532f'], ['chrome', '#dfe6ea'],
 ['timber', '#c99a5e'], ['timberDark', '#8b5e34'], ['oak', '#a87943'], ['pine', '#e0bd7d'], ['mahogany', '#7a3b26'], ['teak', '#c7a26b'], ['tar', '#3a3230'],
 ['stone', '#d6c19a'], ['stoneGrey', '#b1b3ad'], ['travertine', '#e3d3b0'], ['marble', '#ece8df'], ['limestone', '#d9d2bd'], ['sandstone', '#cfa86e'], ['granite', '#8f8a8b'], ['slate', '#59616f'], ['flint', '#7d8086'],
 ['brick', '#b5553c'], ['brickDark', '#8a4032'], ['brickYellow', '#c9a765'], ['terracotta', '#c86f48'], ['tile', '#e8e2d2'], ['tileGreen', '#5f9c8a'], ['plaster', '#e9dfc8'], ['whitewash', '#f1ece0'],
 ['concrete', '#b9b6ab'], ['concreteDark', '#8e8c85'], ['asphalt', '#4b4d55'],
 ['earth', '#8d6a45'], ['earthDark', '#6b4d33'], ['topsoil', '#5a4630'], ['clay', '#a67858'], ['londonClay', '#7a6a5c'], ['chalk', '#e6e3d3'], ['sand', '#e2c88c'], ['gravel', '#a39a88'], ['rock', '#77757a'], ['bedrock', '#5c5a66'], ['coal', '#2e2f38'], ['ore', '#7b4a3a'],
 ['ice', '#cfe6ef'], ['snow', '#f2f6f8'], ['grass', '#7fa64a'], ['foliage', '#5c8f3f'], ['foliageDark', '#3f6b38'], ['straw', '#d8bd62'],
 ['water', '#4f9cc0'], ['waterShallow', '#7fc3d2'], ['waterDeep', '#2b5f8e'], ['sea', '#3a7ca5'], ['seaDeep', '#1f4a73'], ['bath', '#6fc1c4'], ['sewage', '#7c8455'],
 ['glass', '#bfe0e4'], ['glassDark', '#6aa0b0'], ['canvas', '#e4d7b4'], ['rope', '#c2a468'], ['leather', '#8a5a36'], ['paper', '#f3ecd8'], ['cloth', '#d9cdb8'], ['rubber', '#33363f'], ['wool', '#c9c2b0'], ['velvet', '#8a2f3a'],
 ['white', '#f4f1e8'], ['cream', '#efe4c4'], ['black', '#262b3a'], ['grey', '#8d939c'], ['greyDark', '#5a606c'], ['greyLight', '#c5cad0'],
 ['red', '#c8402f'], ['redOxide', '#9c3a2c'], ['crimson', '#a8243a'], ['orange', '#e2792b'], ['hivis', '#f0a020'], ['yellow', '#ecc53a'], ['hivisYellow', '#d7e23a'], ['green', '#4f9a55'], ['olive', '#77803f'], ['teal', '#2f8f8c'],
 ['blue', '#3f76b8'], ['navy', '#27375f'], ['skyBlue', '#9fd0e6'], ['purple', '#7a4f9a'], ['pink', '#dc8ea0'], ['tan', '#c9a877'], ['khaki', '#b5a66f'], ['brown', '#7b5236'],
 ['fire', '#f59a23'], ['ember', '#e2502a'], ['flame', '#ffd34d'], ['lampGlow', '#ffe9a3'], ['screen', '#8fe3c8'], ['led', '#6df09a'],
 ['sky', '#bfe3ee'], ['skyDeep', '#7fbcdc'], ['night', '#1d2748'], ['space', '#0d1226'], ['cloud', '#f6f3ea']
].forEach(function (a) { mat(a[0], a[1], a[2], a[3]); });
XS.c = function (name, k) { var m = M[name] || { base: name }; return k ? XS.col.shade(m.base, k) : m.base; };

/* ---------- cut (poché) hatch patterns ---------- */
var CUTDEF = {
  stone:    { base: '#7d6c58', mark: '#b5a487', kind: 'diag', gap: 8 },
  stoneGrey:{ base: '#6d7078', mark: '#a9adb3', kind: 'diag', gap: 8 },
  marble:   { base: '#9c9a98', mark: '#d9d6cf', kind: 'diag', gap: 10 },
  brick:    { base: '#7a3327', mark: '#c77b62', kind: 'diag2', gap: 8 },
  brickYellow:{ base: '#8a6c3c', mark: '#d4b67a', kind: 'diag2', gap: 8 },
  concrete: { base: '#777a80', mark: '#b4b6b7', kind: 'speckle' },
  earth:    { base: '#5d452f', mark: '#96754f', kind: 'stipple' },
  topsoil:  { base: '#3f3226', mark: '#77603f', kind: 'stipple' },
  clay:     { base: '#6e5443', mark: '#9a7b62', kind: 'dash' },
  londonClay:{ base: '#5b5048', mark: '#877a6f', kind: 'dash' },
  sand:     { base: '#b89b62', mark: '#e6d39b', kind: 'dots' },
  gravel:   { base: '#7d7669', mark: '#b5ad9c', kind: 'pebble' },
  rock:     { base: '#4f4e58', mark: '#8c8a94', kind: 'broken' },
  bedrock:  { base: '#3f3e4b', mark: '#77768a', kind: 'broken' },
  chalk:    { base: '#b9b6a6', mark: '#ecebdf', kind: 'broken' },
  coal:     { base: '#23242d', mark: '#4d4f5f', kind: 'broken' },
  steel:    { base: '#2d3447', mark: '#44506a', kind: 'fine' },
  iron:     { base: '#262b3a', mark: '#3c4359', kind: 'fine' },
  aluminium:{ base: '#59667c', mark: '#8b98ad', kind: 'fine' },
  timber:   { base: '#6f4a2a', mark: '#b98a55', kind: 'grain' },
  oak:      { base: '#5e4226', mark: '#a37a48', kind: 'grain' },
  ice:      { base: '#8fb9cc', mark: '#e3f3f8', kind: 'dash' },
  insulation:{ base: '#c7a94f', mark: '#f0dc8c', kind: 'zig' },
  glass:    { base: '#5f9aa8', mark: '#a8d5dc', kind: 'fine' },
  rubber:   { base: '#22252e', mark: '#22252e', kind: 'solid' },
  lead:     { base: '#434956', mark: '#434956', kind: 'solid' },
  tile:     { base: '#9a9484', mark: '#d6d0c0', kind: 'dots' },
  plaster:  { base: '#a89f8a', mark: '#d8d0bc', kind: 'dots' },
  water:    { base: '#2b5f8e', mark: '#5a93bd', kind: 'dash' }
};
XS.cutDefs = CUTDEF;
var tiles = {}, pats = new Map();
/* style pass: poché is a mid-tone wash of the material under dense hand-drawn pen texture (hatching, coursing ticks, stipple, end grain) */
function makeTile(def) {
  var T = 128, cv = document.createElement('canvas'); cv.width = cv.height = T; var c = cv.getContext('2d'), r = XS.rand(XS.strHash(def.base + def.kind)), i, x, y, W = XS.wash || function (q) { return q; };
  var k = def.kind, solid = k === 'solid', base = W(XS.col.mix(def.base, def.mark, solid ? 0 : k === 'fine' ? 0.35 : 0.62)), ink = XS.col.mix(XS.INK, W(def.base), k === 'fine' ? 0.1 : 0.22);
  c.fillStyle = base; c.fillRect(0, 0, T, T);
  /* uneven wash inside the tile (tiles seamlessly: blobs are wrapped) */
  function wrap(fn) { for (var dx = -T; dx <= T; dx += T) for (var dy = -T; dy <= T; dy += T) { c.save(); c.translate(dx, dy); fn(); c.restore(); } }
  for (i = 0; i < 9; i++) { x = r() * T; y = r() * T; var br = 14 + r() * 26, dk = r() < 0.55; c.fillStyle = dk ? XS.col.alpha(W(def.base), 0.07) : 'rgba(255,248,228,0.06)'; wrap(function () { c.beginPath(); c.ellipse(x, y, br * 1.5, br * 0.8, r() * 3, 0, TAU); c.fill(); }); }
  c.strokeStyle = ink; c.fillStyle = ink; c.lineCap = 'round'; c.lineJoin = 'round';
  /* a hand-ruled stroke: slight bow and waver, pressure varies */
  function hl(x0, y0, x1, y1, w) { var n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 14)), j, nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny) || 1, ph = r() * 9, am = 0.5 + r() * 0.6; nx /= l; ny /= l; c.lineWidth = w * (0.8 + r() * 0.5); c.beginPath(); c.moveTo(x0, y0); for (j = 1; j <= n; j++) { var u = j / n, d = j === n ? 0 : Math.sin(u * 5.3 + ph) * am + (r() - 0.5) * 0.5; c.lineTo(x0 + (x1 - x0) * u + nx * d, y0 + (y1 - y0) * u + ny * d); } c.stroke(); }
  /* diagonal hatch that tiles: every stroke crosses the whole tile; long strokes are broken into two or three with small gaps */
  function diag(gap, w, dbl, alpha) { c.globalAlpha = alpha; for (i = -T; i < T; i += gap) { var o = i + (r() - 0.5) * gap * 0.3, segs = r() < 0.4 ? 1 : r() < 0.7 ? 2 : 3, a0 = 0, q; for (q = 0; q < segs; q++) { var a1 = q === segs - 1 ? 1 : (q + 1) / segs + (r() - 0.5) * 0.2, g0 = a0 + (q ? 0.03 + r() * 0.03 : 0); hl(o + T * g0, T - T * g0, o + T * a1, T - T * a1, w); if (dbl) hl(o + 4.2 + T * g0, T - T * g0, o + 4.2 + T * a1, T - T * a1, w * 0.8); if (o + T * a1 > T) { hl(o - T + T * g0, T - T * g0, o - T + T * a1, T - T * a1, w); } a0 = a1; } } c.globalAlpha = 1; }
  if (k === 'diag') diag((def.gap || 8) * 1.7, 1.5, false, 0.72);
  else if (k === 'diag2') diag((def.gap || 8) * 2.1, 1.4, true, 0.75);
  else if (k === 'fine') { diag(6.5, 1.1, false, 0.8); }
  else if (k === 'speckle') {
    c.globalAlpha = 0.75; for (i = 0; i < 70; i++) { x = r() * T; y = r() * T; var s = 0.6 + r() * 1.2; wrap(function () { c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); }); }
    for (i = 0; i < 12; i++) { x = r() * T; y = r() * T; var a = r() * TAU, q2 = 3 + r() * 4; c.lineWidth = 1.1; wrap(function () { c.beginPath(); c.moveTo(x + Math.cos(a) * q2, y + Math.sin(a) * q2); c.lineTo(x + Math.cos(a + 2.2) * q2 * 0.9, y + Math.sin(a + 2.2) * q2 * 0.9); c.lineTo(x + Math.cos(a + 4.1) * q2, y + Math.sin(a + 4.1) * q2); c.closePath(); c.stroke(); }); }
    c.globalAlpha = 1;
  } else if (k === 'stipple') {
    c.globalAlpha = 0.7; for (i = 0; i < 150; i++) { x = r() * T; y = r() * T; var s2 = 0.6 + r() * 1.1; wrap(function () { c.beginPath(); c.arc(x, y, s2, 0, TAU); c.fill(); }); }
    c.lineWidth = 1.2; for (i = 0; i < 26; i++) { x = r() * T; y = r() * T; var a2 = (r() - 0.5) * 1.4, l = 3 + r() * 6; wrap(function () { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a2) * l * 0.5, y + Math.sin(a2) * l * 0.5 + 1, x + Math.cos(a2) * l, y + Math.sin(a2) * l); c.stroke(); }); }
    for (i = 0; i < 5; i++) { x = r() * T; y = r() * T; var pr = 2 + r() * 3.5; c.lineWidth = 1; wrap(function () { c.beginPath(); c.ellipse(x, y, pr, pr * 0.7, r(), 0, TAU); c.stroke(); }); }
    c.globalAlpha = 1;
  } else if (k === 'dash') {
    c.globalAlpha = 0.7; for (i = 0; i < 40; i++) { x = r() * T; y = Math.round(r() * 12) * 10.6 + 4 + (r() - 0.5) * 3; var l2 = 7 + r() * 18; c.lineWidth = 1.2; wrap(function () { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l2 / 2, y + (r() - 0.5) * 2.4, x + l2, y + (r() - 0.5) * 1.5); c.stroke(); }); } c.globalAlpha = 1;
  } else if (k === 'dots') {
    c.globalAlpha = 0.7; for (i = 0; i < 230; i++) { x = r() * T; y = r() * T; var ds = 0.5 + r() * 0.7; wrap(function () { c.beginPath(); c.arc(x, y, ds, 0, TAU); c.fill(); }); } c.globalAlpha = 1;
  } else if (k === 'pebble') {
    c.globalAlpha = 0.72; c.lineWidth = 1.2; for (i = 0; i < 64; i++) { x = r() * T; y = r() * T; var rr = 2 + r() * 5, ra = r() * 3; wrap(function () { c.beginPath(); c.ellipse(x, y, rr, rr * (0.55 + r() * 0.3), ra, 0.3, TAU - 0.2); c.stroke(); }); }
    for (i = 0; i < 60; i++) { x = r() * T; y = r() * T; wrap(function () { c.beginPath(); c.arc(x, y, 0.7, 0, TAU); c.fill(); }); } c.globalAlpha = 1;
  } else if (k === 'broken') {
    c.globalAlpha = 0.72; for (i = 0; i < 52; i++) { x = r() * T; y = r() * T; var l3 = 8 + r() * 22, a3 = -0.9 + (r() - 0.5) * 0.7; c.lineWidth = 1 + r() * 0.8; wrap(function () { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a3) * l3 * 0.5 + (r() - 0.5) * 3, y + Math.sin(a3) * l3 * 0.5); c.lineTo(x + Math.cos(a3) * l3, y + Math.sin(a3) * l3); if (r() < 0.4) c.lineTo(x + Math.cos(a3) * l3 + 5, y + Math.sin(a3) * l3 + 3); c.stroke(); }); } c.globalAlpha = 1;
  } else if (k === 'grain') {
    /* timber cut along its length: wavy grain lines with the odd knot */
    c.globalAlpha = 0.68; for (i = 0; i < 16; i++) { y = i * 8 + 3 + (r() - 0.5) * 2; var ph = r() * 6, am2 = 1.2 + r() * 1.6; c.lineWidth = 0.9 + r() * 0.8; c.beginPath(); for (x = -4; x <= T + 4; x += 4) { var yy = y + Math.sin((x / T) * TAU * 2 + ph) * am2 + Math.sin((x / T) * TAU * 5 + i) * 0.5; if (x === -4) c.moveTo(x, yy); else c.lineTo(x, yy); } c.stroke(); }
    c.globalAlpha = 1;
  } else if (k === 'zig') {
    c.globalAlpha = 0.7; c.lineWidth = 1.3; for (y = 8; y < T; y += 16) { c.beginPath(); for (x = 0; x <= T; x += 8) { var zy = y + ((x / 8) % 2 ? 5 : -5) + (r() - 0.5) * 1.5; if (x === 0) c.moveTo(x, y - 5); else c.lineTo(x, x === T ? y - 5 : zy); } c.stroke(); } c.globalAlpha = 1;
  }
  return cv;
}
/* returns a CanvasPattern for cut material `name`, scaled for px-per-metre `px` (octave-quantised) */
XS.cutPattern = function (name, px) {
  var def = CUTDEF[name]; if (!def) { def = CUTDEF.stone; }
  if (def.kind === 'solid') return XS.wash ? XS.wash(def.base) : def.base;
  var k = Math.round(Math.log2(1 / px)), key = name + k, p = pats.get(key); if (p) return p;
  var tile = tiles[name] || (tiles[name] = makeTile(def));
  var sc = document.createElement('canvas').getContext('2d');
  p = sc.createPattern(tile, 'repeat'); var s = Math.pow(2, k) / 2;  /* 128 px tile = 64 world-px: drawn at 2x for a clean pen line */
  if (p.setTransform) p.setTransform(new DOMMatrix([s, 0, 0, -s, 0, 0]));
  pats.set(key, p); return p;
};

/* ---------- fonts ---------- */
XS.fonts = {   /* style pass: hand-lettered notes, old-style serif titles; mono stays for exact figures (HUD digits, gauges) */
  display: '"IM Fell English SC","IM Fell English","Sorts Mill Goudy","Hoefler Text","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif',
  text: '"Patrick Hand","Kalam","Segoe Print","Bradley Hand","Comic Neue","Comic Sans MS","Chalkboard SE",cursive',
  serif: '"IM Fell English","Sorts Mill Goudy","Hoefler Text","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif',
  plain: '"Barlow","Helvetica Neue",Helvetica,Arial,sans-serif',
  mono: '"IBM Plex Mono","SFMono-Regular",Menlo,Consolas,monospace'
};

/* ---------- G: world-space drawing wrapper ---------- */
var WEIGHT = { cut: 2.0, obj: 1.15, fine: 0.7, hair: 0.45 };   /* style pass: a finer pen (the shadow side of every contour is re-inked heavier by the pen) */
XS.inkWeights = WEIGHT;
function G() { this.ctx = null; this.px = 1; this.t = 0; this.dt = 0; this.inkScale = 1; this.view = { x0: 0, y0: 0, x1: 0, y1: 0 }; this._st = []; this._xf = 0; this._flip = 1; this.measuring = false; this.basePx = 1; this._a0 = 1; this.labels = true; }
XS.G = G;
var gp = G.prototype;
/* ox,oy: css-pixel position of world origin; dpr device scale */
gp.begin = function (ctx, px, ox, oy, dpr, t, dt) {
  var pen = ctx; if (ctx && !ctx._pt && !ctx.r && XS.Pen) { pen = ctx._pen || (ctx._pen = new XS.Pen(ctx)); } this.raw = pen.r || ctx;
  this.ctx = pen; ctx = pen; this.px = this.basePx = px; this.t = t || 0; this.dt = dt || 0; this._st.length = 0; this._xf = 0; this._flip = 1;
  this.inkScale = clamp(Math.pow(px / 20, 0.35), 0.4, 1.6);
  ctx.setTransform(px * dpr, 0, 0, -px * dpr, ox * dpr, oy * dpr); if (pen.reset) pen.reset(px * dpr);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.globalAlpha = 1; this._a0 = 1; this._bands = null;
  return this;
};
gp.push = function () { this.ctx.save(); this._st.push(this.px, this._xf, this._flip, this._a0); this._a0 = this.ctx.globalAlpha; return this; };
gp.pop = function () { var s = this._st; this._a0 = s.pop(); this._flip = s.pop(); this._xf = s.pop(); this.px = s.pop(); this.ctx.restore(); return this; };
gp.translate = function (x, y) { this.ctx.translate(x, y); this._xf++; return this; };
gp.rotate = function (a) { this.ctx.rotate(a); this._xf++; return this; };
gp.scale = function (sx, sy) { if (sy == null) sy = sx; this.ctx.scale(sx, sy); this.px *= Math.sqrt(Math.abs(sx * sy)); if (sx < 0) this._flip = -this._flip; this._xf++; return this; };
gp.clipRect = function (x, y, w, h) { var c = this.ctx; c.beginPath(); c.rect(x, y, w, h); c.clip(); return this; };
gp.clip = function (fn) { var c = this.ctx; c.beginPath(); fn(c); c.clip(); return this; };
/* alpha relative to the enclosing push (or the item): g.alpha(0.5); g.alpha(0.5) stays 0.5; g.alpha(1) resets */
gp.alpha = function (a) { this.ctx.globalAlpha = this._a0 * (a < 0 ? 0 : a > 1 ? 1 : a); return this; };
gp.ink = function (w) { return w === 'cut' ? INK_CUT : w === 'fine' ? INK_FINE : w === 'hair' ? INK_HAIR : INK_OBJ; };
var INK_CUT = { stroke: INK, lw: 'cut' }, INK_OBJ = { stroke: INK, lw: 'obj' }, INK_FINE = { stroke: INK, lw: 'fine' }, INK_HAIR = { stroke: INK, lw: 'hair' };
/* line width (world units) for a style */
gp.lw = function (st) {
  if (st.lwWorld != null) { var m = (st.minLw == null ? 0.6 : st.minLw) / this.px; return st.lwWorld > m ? st.lwWorld : m; }
  var w = st.lw; if (w == null) w = st.cut ? 'cut' : 'obj';
  if (typeof w === 'string') w = (WEIGHT[w] || 1.3) * this.inkScale;
  return w / this.px;
};
gp.cut = function (name) { return XS.cutPattern(name, this.px); };
/* paint the current ctx path with style */
gp.paint = function (st) {
  var c = this.ctx;
  if (typeof st === 'string') { c.fillStyle = st; c.fill(); return this; }
  if (st && (st.crisp || st.flat) && !c.cr && c.setMode) { var f0 = c.flat; c.cr = true; if (st.flat) c.flat = true; var o2 = {}; for (var k2 in st) if (k2 !== 'crisp' && k2 !== 'flat') o2[k2] = st[k2]; this.paint(o2); c.cr = false; c.flat = f0; return this; }
  if (!st) { c.strokeStyle = INK; c.lineWidth = WEIGHT.obj * this.inkScale / this.px; c.stroke(); return this; }
  if (st.base && !st.fill) { c.fillStyle = st.base; c.fill(); return this; }
  var ga = 0; if (st.alpha != null) { ga = c.globalAlpha; c.globalAlpha = ga * st.alpha; }
  var f = st.fill; if (st.cut) f = XS.cutPattern(st.cut, this.px);
  if (f && f !== 'none' && f !== 'transparent') { c.fillStyle = f.base || f; c.fill(); }   /* r6: 'none' is not a canvas colour: it used to leave the previous fill style in place (a solid dark shape on dynamic bands) */
  var s = st.stroke; if (s === undefined && (st.cut || st.lw != null || st.lwWorld != null)) s = INK;
  if (s && s !== 'none' && s !== 'transparent') {
    c.strokeStyle = s === true ? INK : (s.base || s); c.lineWidth = this.lw(st);
    if (st.dash) { var k = 1 / this.px; c.setLineDash(st.dashWorld ? st.dash : [st.dash[0] * k, st.dash[1] * k]); if (st.dashOffset) c.lineDashOffset = st.dashOffset * (st.dashWorld ? 1 : k); }
    if (st.cap) c.lineCap = st.cap; if (st.join) c.lineJoin = st.join;
    c.stroke();
    if (st.dash) { c.setLineDash(NODASH); c.lineDashOffset = 0; } if (st.cap) c.lineCap = 'round'; if (st.join) c.lineJoin = 'round';
  }
  if (st.alpha != null) c.globalAlpha = ga;
  return this;
};
var NODASH = [];
gp.path = function (fn, st) { var c = this.ctx; c.beginPath(); fn(c); return this.paint(st); };
gp.rect = function (x, y, w, h, st) { var c = this.ctx; c.beginPath(); c.rect(x, y, w, h); this.paint(st); if (typeof st === 'string' && !this._xf && (this.bgPass || c.mode === 1) && this.view && w >= (this.view.x1 - this.view.x0) * (this.bgPass ? 0.98 : 0.6)) bandBlend(this, x, y, w, h, st); return this; };
/* background washes: full-width bands of similar colour that touch are blended into one graded wash (no hard steps in a sky) */
function bandBlend(g, x, y, w, h, col) {
  if (!XS.style.on || XS.style.soft === false || g.measuring) return; if (h < 0) { y += h; h = -h; }
  if (g._btok !== g.ctx.itok) { g._btok = g.ctx.itok; g._bands = null; } var L = g._bands || (g._bands = []), i, tol = 2.5 / g.px, c = g.raw, a = parse(col); if (!a || c.globalAlpha < 0.99) return;
  for (i = 0; i < L.length; i++) { var b = L[i], e = Math.abs(b.y0 - (y + h)) < tol ? b.y0 : Math.abs(b.y1 - y) < tol ? b.y1 : null; if (e == null || Math.abs(b.x - x) > tol || Math.abs(b.w - w) > tol) continue;
    var q = b.rgb, d = Math.abs(q[0] - a[0]) + Math.abs(q[1] - a[1]) + Math.abs(q[2] - a[2]); if (d > 200 || d < 2) continue;
    var hh = Math.min(h, b.y1 - b.y0, 60 / g.px * 6) * 0.5, below = e === b.y0 ? col : b.col, above = e === b.y0 ? b.col : col, gr = c.createLinearGradient(0, e - hh, 0, e + hh);
    gr.addColorStop(0, XS.wash(below)); gr.addColorStop(1, XS.wash(above)); c.fillStyle = gr; c.fillRect(x, e - hh, w, hh * 2); }
  if (L.length < 24) L.push({ y0: y, y1: y + h, x: x, w: w, col: col, rgb: a });
}
/* opt-outs from the hand-drawn treatment. g.crisp(fn): exact geometry (no wobble, pooling or hatching) with palette colours;
   g.flat(fn): exact geometry AND the exact colours you pass (screens, signal lamps, HUD digits). Also paint styles {crisp:true} / {flat:true}. */
/* r8: inside def.background: fn(g) is painted sharp at full size on top of the soft wash, into the kept background (repainted every 10 resting frames,
   or at once after S.redrawBackground()). Anywhere else fn runs at once. Returns true when it was deferred. */
gp.later = function (fn) { var R = XS.rt; if (this.bgPass && R && R.bgLater) { R.bgLater.push(fn); return true; } fn(this); return false; };
/* r8: a kept picture for dynamic drawing that rarely changes. fn(g) draws inside bbox [x0,y0,x1,y1] (world metres, no g.push transform in force); the picture is
   inked once the camera and `key` have been the same for two frames and blitted until either changes; until then (and in screenshots) fn draws live. */
gp.cached = function (slot, key, bbox, fn) { var R = XS.rt; if (R && R.cachedPic && !this.measuring && !this.bgPass && !this._xf) return R.cachedPic(this, slot, key, bbox, fn); fn(this); return false; };
gp.crisp = function (fn) { var c = this.ctx, o = c.cr; c.cr = true; try { fn(this); } finally { c.cr = o; } return this; };
gp.flat = function (fn) { var c = this.ctx, o = c.cr, f = c.flat; c.cr = true; c.flat = true; try { fn(this); } finally { c.cr = o; c.flat = f; } return this; };
gp.rrect = function (x, y, w, h, r, st) {
  var c = this.ctx; c.beginPath(); r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arcTo(x + w, y, x + w, y + r, r); c.lineTo(x + w, y + h - r); c.arcTo(x + w, y + h, x + w - r, y + h, r);
  c.lineTo(x + r, y + h); c.arcTo(x, y + h, x, y + h - r, r); c.lineTo(x, y + r); c.arcTo(x, y, x + r, y, r); c.closePath(); return this.paint(st);
};
function trace(c, pts, close) {
  var i, n = pts.length;
  if (typeof pts[0] === 'number') { c.moveTo(pts[0], pts[1]); for (i = 2; i < n; i += 2) c.lineTo(pts[i], pts[i + 1]); }
  else { c.moveTo(pts[0][0], pts[0][1]); for (i = 1; i < n; i++) c.lineTo(pts[i][0], pts[i][1]); }
  if (close) c.closePath();
}
XS.trace = trace;
gp.poly = function (pts, st) { var c = this.ctx; c.beginPath(); trace(c, pts, true); return this.paint(st); };
gp.polyline = function (pts, st) { var c = this.ctx; c.beginPath(); trace(c, pts, false); return this.paint(st || INK_OBJ); };
gp.line = function (x0, y0, x1, y1, st) { var c = this.ctx; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); return this.paint(st || INK_OBJ); };
gp.circle = function (cx, cy, r, st) { var c = this.ctx; c.beginPath(); c.arc(cx, cy, r, 0, TAU); return this.paint(st); };
gp.ellipse = function (cx, cy, rx, ry, st, rot) { var c = this.ctx; c.beginPath(); c.ellipse(cx, cy, Math.abs(rx), Math.abs(ry), rot || 0, 0, TAU); return this.paint(st); };
/* arc from a0 to a1, radians counter-clockwise from +x */
gp.arc = function (cx, cy, r, a0, a1, st) { var c = this.ctx; c.beginPath(); c.arc(cx, cy, r, a0, a1, a1 < a0); return this.paint(st || INK_OBJ); };
/* filled pie/sector */
gp.sector = function (cx, cy, r, a0, a1, st) { var c = this.ctx; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r, a0, a1, a1 < a0); c.closePath(); return this.paint(st); };
gp.bezier = function (x0, y0, c1x, c1y, c2x, c2y, x1, y1, st) { var c = this.ctx; c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(c1x, c1y, c2x, c2y, x1, y1); return this.paint(st || INK_OBJ); };
gp.quad = function (x0, y0, cx, cy, x1, y1, st) { var c = this.ctx; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1); return this.paint(st || INK_OBJ); };
/* smooth curve through points (Catmull-Rom) */
gp.spline = function (pts, st, close) {
  var c = this.ctx, n = pts.length, i; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (i = 0; i < n - 1; i++) { var p0 = pts[i ? i - 1 : 0], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2 < n ? i + 2 : n - 1]; c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]); }
  if (close) c.closePath(); return this.paint(st || INK_OBJ);
};
/* dots: flat array or pairs, radius world r */
gp.dots = function (pts, r, st) { var c = this.ctx, i; c.beginPath(); if (typeof pts[0] === 'number') for (i = 0; i < pts.length; i += 2) { c.moveTo(pts[i] + r, pts[i + 1]); c.arc(pts[i], pts[i + 1], r, 0, TAU); } else for (i = 0; i < pts.length; i++) { c.moveTo(pts[i][0] + r, pts[i][1]); c.arc(pts[i][0], pts[i][1], r, 0, TAU); } return this.paint(st || INK); };
var E = {};
/* text: opts {size (metres) | px (screen px), minPx, maxPx, fill, align, baseline, font, weight, rot, halo, spacing(px), alpha} ; returns false if culled */
gp.text = function (str, x, y, o) {
  o = o || E; var size;
  if (o.size != null) { size = o.size * this.px; if (size < (o.minPx == null ? 5 : o.minPx)) return false; if (o.maxPx && size > o.maxPx) size = o.maxPx; }
  else size = o.px || 11;
  var c = this.ctx;
  if (this.measuring) { var hw = String(str).length * size * 0.32 / this.px, hh = size * 0.7 / this.px; c._pt(x - hw * 2, y - hh); c._pt(x + hw * 2, y + hh); return true; }
  c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); var k = 1 / this.px; c.scale(k * this._flip, -k);
  var fam = XS.fonts[o.font || 'text'] || o.font, wt = o.font === 'mono' || o.font === 'plain' ? (o.weight || 500) : 400; if (!o.font || o.font === 'text') size *= 1.12; c.font = wt + ' ' + size.toFixed(2) + 'px ' + fam;
  if (o.fit) { var mw = c.measureText(str).width, lim = o.fit * this.px; if (mw > lim) { size *= lim / mw; c.font = wt + ' ' + size.toFixed(2) + 'px ' + fam; } }
  c.textAlign = o.align || 'center'; c.textBaseline = o.baseline || 'middle';
  if (o.spacing != null && 'letterSpacing' in c) c.letterSpacing = o.spacing + 'px';
  if (o.alpha != null) c.globalAlpha *= o.alpha;
  if (o.halo) { c.strokeStyle = o.halo === true ? 'rgba(242,232,210,0.85)' : o.halo; c.lineWidth = o.haloW || Math.max(2, size * 0.22); c.lineJoin = 'round'; c.strokeText(str, 0, 0); }
  if (o.flat) c.flat = true; c.fillStyle = cstr(o.fill) || INK; c.fillText(str, 0, 0); if (o.flat) c.flat = false;
  c.restore(); return true;
};
/* single shadow tone / highlight helpers */
/* shadow tone: on static plates a pale wash under slanted pen hatching; a plain wash on moving things. o: {gap (px), dir: -1, lw (px), wash: false} */
gp.shade = function (x, y, w, h, a, o) { var c = this.ctx; if (a == null) a = 0.16; if (c.mode === 2 && c.hatchRect) { if (!o || o.wash !== false) { c.fillStyle = XS.SHADOW + (a * 0.55) + ')'; c.fillRect(x, y, w, h); } c.hatchRect(x, y, w, h, a, o); return this; } c.fillStyle = XS.SHADOW + a + ')'; c.fillRect(x, y, w, h); return this; };
gp.hatch = function (x, y, w, h, a, o) { var c = this.ctx; if (c.hatchRect && c.mode > 0) c.hatchRect(x, y, w, h, a == null ? 0.2 : a, o); return this; };
gp.light = function (x, y, w, h, a) { var c = this.ctx; c.fillStyle = 'rgba(255,248,225,' + (a == null ? 0.22 : a) + ')'; c.fillRect(x, y, w, h); return this; };
gp.shadePoly = function (pts, a) { var c = this.ctx; c.beginPath(); trace(c, pts, true); c.fillStyle = XS.SHADOW + (a == null ? 0.16 : a) + ')'; c.fill(); return this; };
gp.lightPoly = function (pts, a) { var c = this.ctx; c.beginPath(); trace(c, pts, true); c.fillStyle = 'rgba(255,248,225,' + (a == null ? 0.22 : a) + ')'; c.fill(); return this; };
/* ---- style-pass helpers for scenes ---- */
var hash = XS.hash;
/* hand-lettered note at (x,y) with a thin curving leader to (tx,ty) ending in a dot. o: {size (m) | px, fill, align, bend (-1..1), dot (px), maxPx, minPx, halo} */
gp.note = function (str, x, y, tx, ty, o) {
  o = o || E; var c = this.ctx, px = this.px, sz = o.size != null ? o.size * px : (o.px || 13); if (sz < (o.minPx == null ? 6 : o.minPx)) return false;
  if (tx != null) { var dx = tx - x, dy = ty - y, l = Math.hypot(dx, dy) || 1, b = (o.bend == null ? 0.18 : o.bend) * l, gap = sz * 0.75 / px, sx = x + dx / l * gap, sy = y + dy / l * gap, mx = (sx + tx) / 2 - dy / l * b, my = (sy + ty) / 2 + dx / l * b;
    c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(mx, my, tx, ty); this.paint({ stroke: o.fill || INK, lw: o.lw || 0.8 });
    c.beginPath(); c.arc(tx, ty, (o.dot || 2.2) / px, 0, TAU); this.paint(o.fill || INK); }
  var lines = String(str).split('\n'), i, lh = sz * 1.08 / px, y0 = y + (lines.length - 1) * lh / 2;
  for (i = 0; i < lines.length; i++) this.text(lines[i], x, y0 - i * lh, { px: sz / 1.12, fill: o.fill, align: o.align || (tx == null ? 'center' : tx > x ? 'right' : 'left'), halo: o.halo, maxPx: o.maxPx, font: o.font, rot: o.rot });
  return true;
};
/* numbered key circle (paper disc, pen ring, hand-lettered number). r in screen px */
gp.key = function (n, x, y, o) { o = o || E; var r = (o.r || 9) / this.px, c = this.ctx; c.beginPath(); c.arc(x, y, r, 0, TAU); this.paint({ fill: o.fill || XS.PAPER || '#f2e8d2', stroke: o.stroke || INK, lw: 1 }); this.text(String(n), x, y - r * 0.06, { px: (o.r || 9) * 1.5, fill: o.stroke || INK }); return this; };
/* soft-edged wash shadow lying on the floor under an object: centre x, floor y, width w (m). o: {h, alpha, skew} */
gp.castShadow = function (x, y, w, o) { o = o || E; var c = this.ctx, a = o.alpha == null ? 0.3 : o.alpha, h = o.h || w * 0.12, sk = o.skew == null ? w * 0.12 : o.skew, i; if (w * this.px < 5) return this;
  for (i = 0; i < 3; i++) { var k = 1 - i * 0.22; c.beginPath(); c.ellipse(x + sk, y, w * 0.5 * k, h * 0.5 * k, 0, 0, TAU); c.fillStyle = XS.SHADOW + (a * 0.42) + ')'; c.cr = true; c.fill(); c.cr = false; } return this; };
/* soft wash shadow thrown on the wall behind an object (down-right of it): rect of the object. o: {d (m offset), alpha} */
gp.wallShadow = function (x, y, w, h, o) { o = o || E; var d = o.d == null ? Math.min(w, h) * 0.12 : o.d, a = o.alpha == null ? 0.13 : o.alpha, c = this.ctx; c.fillStyle = XS.SHADOW + (a * 0.6) + ')'; c.cr = true; c.fillRect(x + d, y - d, w, h); c.fillRect(x + d * 0.55, y - d * 0.55, w, h); c.cr = false; return this; };
/* pen wood grain inside a rect: long broken wavy lines along the long side (or o.vertical), with a knot now and then */
gp.grain = function (x, y, w, h, o) { o = o || E; var c = this.ctx, px = this.px, vert = o.vertical == null ? h > w : o.vertical, S = vert ? w : h, L = vert ? h : w, gap = (o.gap || 5) / px, n = Math.min(40, Math.floor(S / gap)), i, k, seed = ((x * 31.7) | 0) ^ ((y * 17.3) | 0); if (S * px < 6 || L * px < 12) return this;
  c.beginPath(); for (i = 1; i <= n; i++) { var q = (i - 0.5 + (hash(i, seed) - 0.5) * 0.6) / n * S, a = L * hash(i, seed + 3) * 0.5, b = Math.min(L, a + L * (0.25 + hash(i, seed + 7) * 0.6)), m = Math.max(2, Math.min(10, Math.round((b - a) * px / 30)));
    for (k = 0; k <= m; k++) { var u = a + (b - a) * k / m, d = Math.sin(u * px / 23 + i * 1.7 + seed) * 0.9 / px, X = vert ? x + q + d : x + u, Y = vert ? y + u : y + q + d; if (k) c.lineTo(X, Y); else c.moveTo(X, Y); } }
  this.paint({ stroke: o.stroke || INK, lw: o.lw || 0.55, alpha: o.alpha == null ? 0.32 : o.alpha }); return this; };
/* a row of pen rivets from (x0,y0) to (x1,y1): tiny rings every o.every px (default 9) */
gp.rivets = function (x0, y0, x1, y1, o) { o = o || E; var px = this.px, l = Math.hypot(x1 - x0, y1 - y0), every = (o.every || 9) / px, n = Math.min(300, Math.floor(l / every)), i, r = (o.r || 0.9) / px, c = this.ctx; if (n < 2 || px < (o.minPx || 10)) return this; c.beginPath(); for (i = 0; i <= n; i++) { var u = i / n, X = x0 + (x1 - x0) * u, Y = y0 + (y1 - y0) * u; c.moveTo(X + r, Y); c.arc(X, Y, r, 0, TAU); } c.cr = true; this.paint({ stroke: o.stroke || INK, lw: 0.6, alpha: o.alpha == null ? 0.55 : o.alpha }); c.cr = false; return this; };
/* form shading for a round thing seen side-on (boiler, tank, mast, column, pipe, funnel): wash gradation + contour hatching on the shadow side.
   Rect x,y,w,h; o.axis 'h' (axis horizontal: shadow along the bottom) | 'v' (axis vertical: shadow down the right side); o.alpha */
gp.round = function (x, y, w, h, o) { o = o || E; var a = o.alpha == null ? 0.2 : o.alpha, ax = o.axis || (w >= h ? 'h' : 'v'), c = this.ctx, r = this.raw || c, ga = r.globalAlpha, gr, SH = XS.SHADOW;
  if (this.measuring) { c.beginPath(); c.rect(x, y, w, h); return this; }
  if (Math.min(w, h) * this.px < 5) return this;
  gr = ax === 'h' ? r.createLinearGradient(0, y + h, 0, y) : r.createLinearGradient(x, 0, x + w, 0);
  gr.addColorStop(0, SH + (a * 0.25) + ')'); gr.addColorStop(0.1, 'rgba(255,248,225,' + (a * 0.6) + ')'); gr.addColorStop(0.24, 'rgba(255,248,225,' + (a * 1.5) + ')'); gr.addColorStop(0.42, 'rgba(255,248,225,0)'); gr.addColorStop(0.5, SH + '0)'); gr.addColorStop(0.86, SH + (a * 1.5) + ')'); gr.addColorStop(1, SH + (a * 1.9) + ')');
  r.fillStyle = gr; r.fillRect(x, y, w, h); r.globalAlpha = ga; c.fillStyle = c.fillStyle;
  if (ax === 'h') this.hatch(x, y, w, h * 0.24, a, o); else this.hatch(x + w * 0.76, y, w * 0.24, h, a, o);
  return this; };
/* is world rect visible in current view (only meaningful outside local transforms) */
gp.vis = function (x0, y0, x1, y1) { var v = this.view; return this._xf > 0 || !(x1 < v.x0 || x0 > v.x1 || y1 < v.y0 || y0 > v.y1); };
/* visible sub-range helpers for long repetitive loops */
gp.visX0 = function (x) { return this._xf > 0 ? x : Math.max(x, this.view.x0); };
gp.visX1 = function (x) { return this._xf > 0 ? x : Math.min(x, this.view.x1); };
gp.visY0 = function (y) { return this._xf > 0 ? y : Math.max(y, this.view.y0); };
gp.visY1 = function (y) { return this._xf > 0 ? y : Math.min(y, this.view.y1); };

/* ---------- measuring context: records the bbox of whatever is drawn ---------- */
function MCtx() { this.reset(); }
var mp = MCtx.prototype;
mp.reset = function () { this.m = [1, 0, 0, 1, 0, 0]; this.st = []; this.x0 = 1e30; this.y0 = 1e30; this.x1 = -1e30; this.y1 = -1e30; this.globalAlpha = 1; };
mp._pt = function (x, y) { var m = this.m, X = m[0] * x + m[2] * y + m[4], Y = m[1] * x + m[3] * y + m[5]; if (X < this.x0) this.x0 = X; if (X > this.x1) this.x1 = X; if (Y < this.y0) this.y0 = Y; if (Y > this.y1) this.y1 = Y; };
mp.save = function () { this.st.push(this.m.slice()); }; mp.restore = function () { if (this.st.length) this.m = this.st.pop(); };
mp.setTransform = function () { this.m = [1, 0, 0, 1, 0, 0]; };  // base transform = identity in world units
mp.transform = function (a, b, c, d, e, f) { var m = this.m; this.m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]]; };
mp.translate = function (x, y) { this.transform(1, 0, 0, 1, x, y); };
mp.scale = function (x, y) { this.transform(x, 0, 0, y, 0, 0); };
mp.rotate = function (a) { var c = Math.cos(a), s = Math.sin(a); this.transform(c, s, -s, c, 0, 0); };
mp.moveTo = mp.lineTo = function (x, y) { this._pt(x, y); };
mp.bezierCurveTo = function (a, b, c, d, e, f) { this._pt(a, b); this._pt(c, d); this._pt(e, f); };
mp.quadraticCurveTo = function (a, b, c, d) { this._pt(a, b); this._pt(c, d); };
mp.arcTo = function (a, b, c, d) { this._pt(a, b); this._pt(c, d); };
mp.arc = function (x, y, r) { this._pt(x - r, y - r); this._pt(x + r, y + r); this._pt(x - r, y + r); this._pt(x + r, y - r); };
mp.ellipse = function (x, y, rx, ry) { var r = Math.max(rx, ry); this.arc(x, y, r); };
mp.rect = mp.fillRect = mp.strokeRect = mp.clearRect = function (x, y, w, h) { this._pt(x, y); this._pt(x + w, y + h); this._pt(x + w, y); this._pt(x, y + h); };
mp.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
mp.drawImage = function (im, x, y, w, h) { this.rect(x, y, w || 0, h || 0); };
mp.measureText = function (s) { return { width: String(s).length * 6 }; };
['beginPath', 'closePath', 'fill', 'stroke', 'clip', 'fillText', 'strokeText', 'setLineDash'].forEach(function (k) { mp[k] = function () {}; });
mp.createLinearGradient = mp.createRadialGradient = mp.createConicGradient = function () { return { addColorStop: function () {} }; };
XS.MCtx = MCtx;
var mctx = new MCtx(), mg = new G();
/* measure the world bbox of a draw fn (at high detail). times: array of t samples */
XS.measure = function (fn, times, pad) {
  mctx.reset(); var i;
  times = times || [0];
  for (i = 0; i < times.length; i++) {
    mg.begin(mctx, 160, 0, 0, 1, times[i], 1 / 60); mg.measuring = true; mg.view = { x0: -1e9, y0: -1e9, x1: 1e9, y1: 1e9 };
    mctx.m = [1, 0, 0, 1, 0, 0];
    try { fn(mg, times[i], 1 / 60); } catch (e) { if (window.__DEV) console.warn('XS.measure: draw fn threw', e); }
  }
  if (mctx.x0 > mctx.x1) return null;
  var w = mctx.x1 - mctx.x0, h = mctx.y1 - mctx.y0; pad = pad == null ? 0.02 : pad; var p = Math.max(w, h) * pad + 0.05;
  return [mctx.x0 - p, mctx.y0 - p, mctx.x1 + p, mctx.y1 + p];
};
/* bbox of points (flat or pairs) with padding */
XS.bbox = function (pts, pad) {
  var x0 = 1e30, y0 = 1e30, x1 = -1e30, y1 = -1e30, i; pad = pad || 0;
  if (typeof pts[0] === 'number') for (i = 0; i < pts.length; i += 2) { if (pts[i] < x0) x0 = pts[i]; if (pts[i] > x1) x1 = pts[i]; if (pts[i + 1] < y0) y0 = pts[i + 1]; if (pts[i + 1] > y1) y1 = pts[i + 1]; }
  else for (i = 0; i < pts.length; i++) { if (pts[i][0] < x0) x0 = pts[i][0]; if (pts[i][0] > x1) x1 = pts[i][0]; if (pts[i][1] < y0) y0 = pts[i][1]; if (pts[i][1] > y1) y1 = pts[i][1]; }
  return [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
};
XS.dist = function (x0, y0, x1, y1) { return Math.hypot(x1 - x0, y1 - y0); };
/* point along a polyline of [x,y] pairs at distance d; returns [x,y,angle] (reuses out if given) */
XS.along = function (pts, d, out) {
  out = out || [0, 0, 0]; var i, n = pts.length;
  for (i = 0; i < n - 1; i++) { var a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l || i === n - 2) { var u = l ? clamp(d / l, 0, 1) : 0; out[0] = a[0] + (b[0] - a[0]) * u; out[1] = a[1] + (b[1] - a[1]) * u; out[2] = Math.atan2(b[1] - a[1], b[0] - a[0]); return out; } d -= l; }
  return out;
};
XS.pathLen = function (pts) { var L = 0; for (var i = 0; i < pts.length - 1; i++) L += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); return L; };
})();

/* Living Cutaways engine — pen: the hand-illustration layer (style pass).
   Every scene and kit call draws through a Pen that wraps the real 2D context. The pen
     - remaps every colour to the muted watercolour palette (XS.wash),
     - records paths so that fills become slightly uneven washes (wobbly edge, pigment pooling at the edge, a soft
       light-to-shadow gradation, tiny tint differences between neighbouring washes) and
     - strokes become hand-inked lines (slight wobble, tremor, pressure swells, a heavier contour on the shadow side,
       tiny overshoots and gaps at corners).
   All noise is a fixed field over LOCAL coordinates, so nothing boils when the camera pans or an item animates inside its own frame.
   Modes: 0 exact (colour remap only: people, tiny things), 1 live (dynamic bands: wobble on big shapes only), 2 plate (static caches: everything). */
(function () {
'use strict';
var XS = window.XS, TAU = XS.TAU, hash = XS.hash;
XS.style = { on: true, wobble: 1, ink: 1, wash: 1, grain: 1, soft: 1, people: 1, pool: 1, grad: 1, streak: 1, gmin: 22 };

/* ---------- watercolour palette ---------- */
var PAPER = XS.PAPER = '#f2e8d2', PR = 242, PG = 232, PB = 210;
function hx2(v) { v = v < 0 ? 0 : v > 255 ? 255 : Math.round(v); return (v < 16 ? '0' : '') + v.toString(16); }
function washRGB(r, g, b, out) {
  var l = 0.3 * r + 0.59 * g + 0.11 * b, mx = Math.max(r, g, b), mn = Math.min(r, g, b), ch = mx - mn, t;
  var k = 0.9 - 0.2 * Math.min(1, ch / 190);                      /* vivid colours lose more */
  var cool = b > r ? Math.min(1, (b - r) / 40) : 0;
  if (cool > 0.5 && b >= g - 6) k -= 0.1;                          /* UI blues go towards slate */
  r = l + (r - l) * k; g = l + (g - l) * k; b = l + (b - l) * k;
  r = r * 1.0 + 4; g = g * 0.985 + 2; b = b * (0.92 + 0.07 * cool) + 1;   /* warm; blues and blue-greens keep their hue (a light cyan must not turn sage) */
  if (cool > 0) { g -= 3 * cool; r -= 2 * cool; var gx = g - (r + b) / 2 - 3; if (gx > 0 && b > g - 10) g -= gx * 0.45 * cool; }
  if (l < 105) { t = (1 - l / 105) * 0.72 * (1 - 0.85 * cool); r += (l * 1.1 + 26 - r) * t; g += (l * 0.97 + 15 - g) * t; b += (l * 0.84 + 9 - b) * t; }   /* darks towards sepia, never blue-black */
  if (l > 185) { t = (l - 185) / 70 * 0.6; r += (250 - 15 * cool - r) * t; g += (244 - 4 * cool - g) * t; b += (228 + 13 * cool - b) * t; }   /* (a pale sky blue stays a pale blue: cyan + cream must not make green) */                                /* whites = barely tinted paper */
  out[0] = r < 0 ? 0 : r > 255 ? 255 : r; out[1] = g < 0 ? 0 : g > 255 ? 255 : g; out[2] = b < 0 ? 0 : b > 255 ? 255 : b; return out;
}
var CM = new Map(), TMP = [0, 0, 0];
function Entry(src, s, r, g, b, a) { this.src = src; this.s = s; this.st = s; this.r = r; this.g = g; this.b = b; this.a = a; this.lum = 0.3 * r + 0.59 * g + 0.11 * b; this.dk = null; this.v = null; this.g1 = null; }
var INKS = { '#1c2340': 1, '#161c38': 1, '#1b2140': 1 };
function mkEntry(c) {
  var r, g, b, a = 1, m, e;
  if (c.charCodeAt(0) === 35) {
    if (c.length === 4 || c.length === 5) { r = parseInt(c[1] + c[1], 16); g = parseInt(c[2] + c[2], 16); b = parseInt(c[3] + c[3], 16); if (c.length === 5) a = parseInt(c[4] + c[4], 16) / 255; }
    else { r = parseInt(c.substr(1, 2), 16); g = parseInt(c.substr(3, 2), 16); b = parseInt(c.substr(5, 2), 16); if (c.length === 9) a = parseInt(c.substr(7, 2), 16) / 255; }
  } else if ((m = /^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,\/]+([\d.]+%?))?\s*\)$/.exec(c))) { r = +m[1]; g = +m[2]; b = +m[3]; if (m[4] != null) a = m[4].charAt(m[4].length - 1) === '%' ? parseFloat(m[4]) / 100 : +m[4]; }
  else if (c === 'white') { r = g = b = 255; } else if (c === 'black') { r = g = b = 0; }
  if (r == null || isNaN(r + g + b + a)) { e = new Entry(c, c, 128, 128, 128, 1); e.plain = true; CM.set(c, e); return e; }
  var lc = c.toLowerCase();
  if (lc === XS.INK || INKS[lc]) { var p = /^#(..)(..)(..)$/.exec(XS.INK); TMP[0] = parseInt(p[1], 16); TMP[1] = parseInt(p[2], 16); TMP[2] = parseInt(p[3], 16); }
  else washRGB(r, g, b, TMP);
  var s = a >= 1 ? '#' + hx2(TMP[0]) + hx2(TMP[1]) + hx2(TMP[2]) : 'rgba(' + Math.round(TMP[0]) + ',' + Math.round(TMP[1]) + ',' + Math.round(TMP[2]) + ',' + a + ')';
  e = new Entry(c, s, TMP[0], TMP[1], TMP[2], a);
  /* washes are transparent paint on cream paper: darks are lifted when used as a FILL; the same colour used as a LINE keeps its depth */
  var l = e.lum; if (l < 135 && !(lc === XS.INK || INKS[lc])) { var t = (135 - l) / 135 * 0.38, fr = TMP[0] + (PR - TMP[0]) * t, fg = TMP[1] + (PG - TMP[1]) * t, fb = TMP[2] + ((b > r ? 236 : PB) - TMP[2]) * t; e.s = a >= 1 ? '#' + hx2(fr) + hx2(fg) + hx2(fb) : 'rgba(' + Math.round(fr) + ',' + Math.round(fg) + ',' + Math.round(fb) + ',' + a + ')'; e.r = fr; e.g = fg; e.b = fb; e.lum = 0.3 * fr + 0.59 * fg + 0.11 * fb; e.slum = l; } else e.slum = l;
  CM.set(c, e); return e;
}
function entry(c) { return CM.get(c) || mkEntry(c); }
/* the colour a scene colour is painted with (public: UI chrome and tools use it too) */
XS.wash = function (c) { if (c && c.base) c = c.base; return typeof c === 'string' && XS.style.on ? entry(c).s : c; };
function edgeCol(e) { /* pooled pigment at the edge of a wash: darker, a little more saturated */
  var l = e.lum, k = 0.66, r = (e.r + (e.r - l) * 0.25) * k, g = (e.g + (e.g - l) * 0.25) * k, b = (e.b + (e.b - l) * 0.25) * k;
  e.dkr = Math.round(r < 0 ? 0 : r); e.dkg = Math.round(g < 0 ? 0 : g); e.dkb = Math.round(b < 0 ? 0 : b);
  return (e.dk = 'rgb(' + e.dkr + ',' + e.dkg + ',' + e.dkb + ')');
}
var VL = [1, 0.955, 1.035, 0.975, 1.02, 0.94, 1.0, 0.985], VW = [0, 0.012, -0.012, -0.02, 0.018, 0.006, 0.025, -0.008];
function variants(e) { var v = [], i; for (i = 0; i < 8; i++) { var k = VL[i], w = VW[i]; v.push(i === 0 ? e.s : '#' + hx2(e.r * (k + w)) + hx2(e.g * k) + hx2(e.b * (k - w * 1.4))); } return (e.v = v); }

/* ---------- the wobble field ---------- */
var NT = 64, NM = 63, TX = new Float32Array(NT * NT), TY = new Float32Array(NT * NT), TP = new Float32Array(NT * NT);
(function () { for (var i = 0; i < NT * NT; i++) { TX[i] = hash(i, 911) * 2 - 1; TY[i] = hash(i, 353) * 2 - 1; TP[i] = hash(i, 77) * 2 - 1; } })();
function fld(T, u, v) {
  var iu = Math.floor(u), iv = Math.floor(v), fu = u - iu, fv = v - iv; fu = fu * fu * (3 - 2 * fu); fv = fv * fv * (3 - 2 * fv);
  var i0 = iu & NM, i1 = (iu + 1) & NM, j0 = (iv & NM) * NT, j1 = ((iv + 1) & NM) * NT, a = T[j0 + i0], c = T[j1 + i0];
  a += (T[j0 + i1] - a) * fu; c += (T[j1 + i1] - c) * fu; return a + (c - a) * fv;
}
XS._fld = function (k, u, v) { return fld(k === 1 ? TY : k === 2 ? TP : TX, u, v); };

/* ---------- path buffers (shared by all pens: drawing is single-threaded) ---------- */
var M_ = 1, L_ = 2, Q_ = 3, C_ = 4, Z_ = 5, ARC_ = 6, ELL_ = 7, RECT_ = 8, ARCTO_ = 9, RRECT_ = 10;
var NARG = [0, 2, 2, 4, 6, 0, 6, 8, 4, 5, 5];
var PCAP = 4096, PX = new Float64Array(PCAP), PY = new Float64Array(PCAP), CF = new Uint8Array(PCAP), np = 0;
var SS = new Int32Array(512), SE = new Int32Array(512), SCL = new Uint8Array(512), ns = 0, subOpen = false, curved = false;
function growP() { PCAP *= 2; var a = new Float64Array(PCAP); a.set(PX); PX = a; a = new Float64Array(PCAP); a.set(PY); PY = a; var c = new Uint8Array(PCAP); c.set(CF); CF = c; }
function pt(x, y, corner) { if (np >= PCAP) growP(); PX[np] = x; PY[np] = y; CF[np++] = corner; }
function startSub(x, y) { endSub(false); if (ns >= SS.length) { var a = new Int32Array(ns * 2); a.set(SS); SS = a; a = new Int32Array(ns * 2); a.set(SE); SE = a; var c = new Uint8Array(ns * 2); c.set(SCL); SCL = c; } SS[ns] = np; subOpen = true; pt(x, y, 1); }
function endSub(closed) { if (!subOpen) return; subOpen = false; if (np - SS[ns] < 2) { np = SS[ns]; return; } SE[ns] = np; SCL[ns] = closed ? 1 : 0; ns++; }
var STEP = 16;
function lineP(x0, y0, x1, y1, sc) { var d = Math.hypot(x1 - x0, y1 - y0) * sc, n = d > STEP ? Math.min(240, Math.ceil(d / STEP)) : 1, i; for (i = 1; i < n; i++) pt(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 0); pt(x1, y1, 1); }
function arcP(cx, cy, rx, ry, rot, a0, a1, ccw, sc, first) {
  var sw = a1 - a0;
  if (!ccw) { if (sw >= TAU) sw = TAU; else { sw %= TAU; if (sw < 0) sw += TAU; } } else { if (sw <= -TAU) sw = -TAU; else { sw %= TAU; if (sw > 0) sw -= TAU; } }
  var rpx = Math.max(rx, ry) * sc, n = Math.max(2, Math.min(200, Math.ceil(Math.abs(sw) * Math.sqrt(rpx) / 1.3))), i, cr = rot ? Math.cos(rot) : 1, sr = rot ? Math.sin(rot) : 0;
  for (i = first ? 0 : 1; i <= n; i++) { var a = a0 + sw * i / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry; pt(cx + x * cr - y * sr, cy + x * sr + y * cr, 0); }
  curved = true;
}
/* flatten ops [o0,o1) of pen p into PX/PY (local coords) */
function flatten(p, o0, a0, o1) {
  var op = p.op, ar = p.ar, sc = p.sc, i, k = a0, cx = 0, cy = 0, sx = 0, sy = 0, has = false, j, n, x, y;
  np = 0; ns = 0; subOpen = false; curved = false;
  for (i = o0; i < o1; i++) {
    var o = op[i];
    switch (o) {
      case M_: cx = sx = ar[k]; cy = sy = ar[k + 1]; startSub(cx, cy); has = true; break;
      case L_: if (!has) { cx = sx = ar[k]; cy = sy = ar[k + 1]; startSub(cx, cy); has = true; } else { if (!subOpen) startSub(cx, cy); lineP(cx, cy, ar[k], ar[k + 1], sc); cx = ar[k]; cy = ar[k + 1]; } break;
      case Q_: case C_:
        if (!has) { cx = sx = ar[k]; cy = sy = ar[k + 1]; startSub(cx, cy); has = true; } if (!subOpen) startSub(cx, cy);
        var x1 = ar[k], y1 = ar[k + 1], x2 = ar[k + 2], y2 = ar[k + 3], x3, y3;
        if (o === Q_) { x3 = x2; y3 = y2; n = (Math.hypot(x1 - cx, y1 - cy) + Math.hypot(x2 - x1, y2 - y1)) * sc; }
        else { x3 = ar[k + 4]; y3 = ar[k + 5]; n = (Math.hypot(x1 - cx, y1 - cy) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2)) * sc; }
        n = Math.max(2, Math.min(60, Math.ceil(n / 7)));
        for (j = 1; j <= n; j++) { var t = j / n, u = 1 - t; if (o === Q_) { x = u * u * cx + 2 * u * t * x1 + t * t * x2; y = u * u * cy + 2 * u * t * y1 + t * t * y2; } else { x = u * u * u * cx + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3; y = u * u * u * cy + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3; } pt(x, y, j === n ? 1 : 0); }
        cx = x3; cy = y3; curved = true; break;
      case Z_: if (subOpen) { if (Math.abs(cx - sx) + Math.abs(cy - sy) > 1e-9) lineP(cx, cy, sx, sy, sc); if (np - SS[ns] > 1 && Math.abs(PX[np - 1] - sx) + Math.abs(PY[np - 1] - sy) < 1e-9) np--; endSub(true); } cx = sx; cy = sy; break;
      case ARC_: case ELL_:
        var ex, ey, erx, ery, erot, ea0, ea1, eccw;
        if (o === ARC_) { ex = ar[k]; ey = ar[k + 1]; erx = ery = Math.abs(ar[k + 2]); erot = 0; ea0 = ar[k + 3]; ea1 = ar[k + 4]; eccw = ar[k + 5]; }
        else { ex = ar[k]; ey = ar[k + 1]; erx = Math.abs(ar[k + 2]); ery = Math.abs(ar[k + 3]); erot = ar[k + 4]; ea0 = ar[k + 5]; ea1 = ar[k + 6]; eccw = ar[k + 7]; }
        var bx = Math.cos(ea0) * erx, by = Math.sin(ea0) * ery, cr = Math.cos(erot), sr = Math.sin(erot), px0 = ex + bx * cr - by * sr, py0 = ey + bx * sr + by * cr;
        if (!has || !subOpen) { if (has && !subOpen) { startSub(cx, cy); lineP(cx, cy, px0, py0, sc); } else { startSub(px0, py0); sx = px0; sy = py0; } has = true; } else lineP(cx, cy, px0, py0, sc);
        arcP(ex, ey, erx, ery, erot, ea0, ea1, eccw, sc, false); cx = PX[np - 1]; cy = PY[np - 1]; break;
      case RECT_: x = ar[k]; y = ar[k + 1]; var w = ar[k + 2], h = ar[k + 3]; startSub(x, y); lineP(x, y, x + w, y, sc); lineP(x + w, y, x + w, y + h, sc); lineP(x + w, y + h, x, y + h, sc); lineP(x, y + h, x, y, sc); np--; endSub(true); cx = sx = x; cy = sy = y; has = true; break;
      case RRECT_: x = ar[k]; y = ar[k + 1]; w = ar[k + 2]; h = ar[k + 3]; var rr = Math.min(Math.abs(ar[k + 4]), Math.abs(w) / 2, Math.abs(h) / 2), qx = w < 0 ? -1 : 1, qy = h < 0 ? -1 : 1, HP = Math.PI / 2;
        startSub(x + rr * qx, y); lineP(x + rr * qx, y, x + w - rr * qx, y, sc);
        if (rr > 0) arcQ(x + w - rr * qx, y + rr * qy, rr, qx, qy, 0, sc); lineP(PX[np - 1], PY[np - 1], x + w, y + h - rr * qy, sc);
        if (rr > 0) arcQ(x + w - rr * qx, y + h - rr * qy, rr, qx, qy, 1, sc); lineP(PX[np - 1], PY[np - 1], x + rr * qx, y + h, sc);
        if (rr > 0) arcQ(x + rr * qx, y + h - rr * qy, rr, qx, qy, 2, sc); lineP(PX[np - 1], PY[np - 1], x, y + rr * qy, sc);
        if (rr > 0) arcQ(x + rr * qx, y + rr * qy, rr, qx, qy, 3, sc); endSub(true); cx = sx = x; cy = sy = y; has = true; break;
      case ARCTO_:
        if (!has) { cx = sx = ar[k]; cy = sy = ar[k + 1]; startSub(cx, cy); has = true; break; } if (!subOpen) startSub(cx, cy);
        var ax = ar[k], ay = ar[k + 1], bx2 = ar[k + 2], by2 = ar[k + 3], R = ar[k + 4], v1x = cx - ax, v1y = cy - ay, v2x = bx2 - ax, v2y = by2 - ay, l1 = Math.hypot(v1x, v1y), l2 = Math.hypot(v2x, v2y);
        if (l1 < 1e-9 || l2 < 1e-9 || R <= 0) { lineP(cx, cy, ax, ay, sc); cx = ax; cy = ay; break; }
        v1x /= l1; v1y /= l1; v2x /= l2; v2y /= l2; var cs = v1x * v2x + v1y * v2y, crs = v1x * v2y - v1y * v2x;
        if (Math.abs(crs) < 1e-6) { lineP(cx, cy, ax, ay, sc); cx = ax; cy = ay; break; }
        var th = Math.acos(cs < -1 ? -1 : cs > 1 ? 1 : cs), dd = R / Math.tan(th / 2), t1x = ax + v1x * dd, t1y = ay + v1y * dd, t2x = ax + v2x * dd, t2y = ay + v2y * dd, bl = Math.hypot(v1x + v2x, v1y + v2y), hh = R / Math.sin(th / 2), ccx = ax + (v1x + v2x) / bl * hh, ccy = ay + (v1y + v2y) / bl * hh;
        lineP(cx, cy, t1x, t1y, sc); var aa0 = Math.atan2(t1y - ccy, t1x - ccx), aa1 = Math.atan2(t2y - ccy, t2x - ccx);
        arcP(ccx, ccy, R, R, 0, aa0, aa1, crs > 0, sc, false); cx = t2x; cy = t2y; break;
    }
    k += NARG[o];
  }
  endSub(false);
}
function arcQ(cx, cy, r, qx, qy, q, sc) { /* quarter arc of a rounded rect, corner q = 0..3 going round from the first edge */
  var n = Math.max(2, Math.min(24, Math.ceil(1.6 * Math.sqrt(r * sc) / 1.3))), i, a0 = -Math.PI / 2 + q * Math.PI / 2;
  for (i = 1; i <= n; i++) { var a = a0 + (Math.PI / 2) * i / n; pt(cx + Math.cos(a) * r * qx, cy + Math.sin(a) * r * qy, 0); } curved = true;
}
/* displace every flattened point by the field. amp, trem in px; f = field cells per local unit */
var LAMBDA = 78;
function warp(p, amp, trem, phase) {
  var sc = p.sc, q = Math.pow(2, Math.round(Math.log2(sc) * 2) / 2), f = q / LAMBDA, a = amp / sc, t = trem / sc, ox = p.ox, oy = p.oy, i, u, v;
  if (t > 0) for (i = 0; i < np; i++) { u = (PX[i] - ox) * f + phase; v = (PY[i] - oy) * f + phase * 1.7; PX[i] += fld(TX, u, v) * a + fld(TY, u * 6.1 + 3.3, v * 6.1) * t; PY[i] += fld(TY, u, v) * a + fld(TX, u * 6.1, v * 6.1 + 7.7) * t; }
  else for (i = 0; i < np; i++) { u = (PX[i] - ox) * f + phase; v = (PY[i] - oy) * f + phase * 1.7; PX[i] += fld(TX, u, v) * a; PY[i] += fld(TY, u, v) * a; }
}
/* r8: native closePath gets slower with every subpath already in the path (quadratic: 8000 closed squares took 680 ms in Chromium), so a path of
   many shapes (a stipple, a brick field) is closed by drawing back to its first point and on along its first edge, which gives the same fill and
   the same joined corner. MANY: from how many subpaths on. */
var MANY = 40;
function tracePts(r) { var s, i, many = ns > MANY; r.beginPath(); for (s = 0; s < ns; s++) { var a = SS[s], b = SE[s]; r.moveTo(PX[a], PY[a]); for (i = a + 1; i < b; i++) r.lineTo(PX[i], PY[i]); if (SCL[s]) { if (many) { r.lineTo(PX[a], PY[a]); if (b - a > 2) r.lineTo(PX[a + 1], PY[a + 1]); } else r.closePath(); } } }

/* ---------- Pen ---------- */
function Pen(real) {
  this.r = real; this.mode = 1; this.flat = false; this.sc = 1; this.scs = []; this.ox = 0; this.oy = 0;
  this.op = new Uint8Array(1024); this.ar = new Float64Array(4096); this.n = 0; this.na = 0; this.live = true;
  this.bx0 = 1e30; this.by0 = 1e30; this.bx1 = -1e30; this.by1 = -1e30; this.pv = 0; this.ev = -1; this.est = 0; this.fv = -1;
  this._fill = '#000000'; this._stroke = '#000000'; this.fe = null; this.se = null; this._lw = 1; this._dash = false; this.fwd = true; this.rec = true;
  this.setMode(1);
}
XS.Pen = Pen;
var pp = Pen.prototype;
/* generic forwarding of the whole CanvasRenderingContext2D surface; the interesting members are overridden below */
(function () {
  var proto = window.CanvasRenderingContext2D && window.CanvasRenderingContext2D.prototype; if (!proto) return;
  Object.getOwnPropertyNames(proto).forEach(function (k) {
    if (k === 'constructor') return; var d = Object.getOwnPropertyDescriptor(proto, k);
    if (d.get || d.set) Object.defineProperty(pp, k, { get: function () { return this.r[k]; }, set: function (v) { this.r[k] = v; }, configurable: true });
    else if (typeof d.value === 'function') pp[k] = function () { return this.r[k].apply(this.r, arguments); };
  });
})();
pp.setMode = function (m) { if (!XS.style.on) m = 0; this.mode = m; this.fwd = m < 2; this.rec = m > 0; if (m === 0) this.live = true; this.flat = false; this.ox = 0; this.oy = 0; };
/* called by the runtime at the start of every item: transform scale (device px per local unit) and a clean path */
pp.reset = function (sc) { this.sc = sc; this.scs.length = 0; this.n = 0; this.na = 0; this.live = true; this.flat = false; this.cr = false; this.itok = (this.itok | 0) + 1; this.ox = 0; this.oy = 0; };
Object.defineProperty(pp, 'fillStyle', { get: function () { return this._fill; }, set: function (v) { this._fill = v; if (typeof v === 'string' && !this.flat) { var e = CM.get(v) || mkEntry(v); this.fe = e; this.r.fillStyle = e.s; } else { this.fe = null; this.r.fillStyle = v; } } });
Object.defineProperty(pp, 'strokeStyle', { get: function () { return this._stroke; }, set: function (v) { this._stroke = v; if (typeof v === 'string' && !this.flat) { var e = CM.get(v) || mkEntry(v); this.se = e; this.r.strokeStyle = e.st; } else { this.se = null; this.r.strokeStyle = v; } } });
Object.defineProperty(pp, 'lineWidth', { get: function () { return this._lw; }, set: function (v) { this._lw = v; this.r.lineWidth = v; } });
Object.defineProperty(pp, 'globalAlpha', { get: function () { return this.r.globalAlpha; }, set: function (v) { this.r.globalAlpha = v; } });
Object.defineProperty(pp, 'lineCap', { get: function () { return this.r.lineCap; }, set: function (v) { this.r.lineCap = v; } });
Object.defineProperty(pp, 'lineJoin', { get: function () { return this.r.lineJoin; }, set: function (v) { this.r.lineJoin = v; } });
Object.defineProperty(pp, 'canvas', { get: function () { return this.r.canvas; } });
pp.setLineDash = function (d) { this._dash = !!(d && d.length); this.r.setLineDash(d); };
/* transforms: only the scale is tracked (cheap); the full matrix is read from the real context when a plate needs it */
pp.save = function () { this.scs.push(this.sc, this._lw, this._dash, this._fill, this._stroke, this.fe, this.se); this.r.save(); };
pp.restore = function () { var s = this.scs; if (s.length) { this.se = s.pop(); this.fe = s.pop(); this._stroke = s.pop(); this._fill = s.pop(); this._dash = s.pop(); this._lw = s.pop(); this.sc = s.pop(); } this.r.restore(); };
pp.translate = function (x, y) { this.r.translate(x, y); };
pp.rotate = function (a) { this.r.rotate(a); };
pp.scale = function (x, y) { this.sc *= Math.sqrt(Math.abs(x * y)) || 1e-9; this.r.scale(x, y); };
pp.transform = function (a, b, c, d, e, f) { this.sc *= Math.sqrt(Math.abs(a * d - b * c)) || 1e-9; this.r.transform(a, b, c, d, e, f); };
pp.setTransform = function (a, b, c, d, e, f) { if (typeof a === 'object' && a) { this.r.setTransform(a); this.sc = Math.sqrt(Math.abs(a.a * a.d - a.b * a.c)) || 1e-9; return; } if (a === undefined) { this.r.setTransform(); this.sc = 1; return; } this.sc = Math.sqrt(Math.abs(a * d - b * c)) || 1e-9; this.r.setTransform(a, b, c, d, e, f); };
pp.resetTransform = function () { this.sc = 1; this.r.resetTransform(); };
/* path recording */
function grow(p, no, na) { if (p.n + no > p.op.length) { var a = new Uint8Array(p.op.length * 2); a.set(p.op); p.op = a; } if (p.na + na > p.ar.length) { var b = new Float64Array(p.ar.length * 2); b.set(p.ar); p.ar = b; } }
function bb(p, x, y) { if (x < p.bx0) p.bx0 = x; if (x > p.bx1) p.bx1 = x; if (y < p.by0) p.by0 = y; if (y > p.by1) p.by1 = y; }
pp.beginPath = function () { this.n = 0; this.na = 0; this.pv++; this.bx0 = 1e30; this.by0 = 1e30; this.bx1 = -1e30; this.by1 = -1e30; if (this.fwd) { this.r.beginPath(); this.live = true; } else this.live = false; };
pp._exact = function () { /* make the real path equal the recorded one */
  if (this.live) return; var r = this.r, op = this.op, a = this.ar, i, k = 0, zc = 0, mx = 0, my = 0; r.beginPath();
  for (i = 0; i < this.n; i++) { var o = op[i];
    switch (o) { case M_: r.moveTo(mx = a[k], my = a[k + 1]); break; case L_: r.lineTo(a[k], a[k + 1]); break; case Q_: r.quadraticCurveTo(a[k], a[k + 1], a[k + 2], a[k + 3]); break; case C_: r.bezierCurveTo(a[k], a[k + 1], a[k + 2], a[k + 3], a[k + 4], a[k + 5]); break; case Z_: if (++zc > MANY) r.lineTo(mx, my); else r.closePath(); break; /* r8: see tracePts */
      case ARC_: r.arc(a[k], a[k + 1], a[k + 2], a[k + 3], a[k + 4], !!a[k + 5]); break; case ELL_: r.ellipse(a[k], a[k + 1], a[k + 2], a[k + 3], a[k + 4], a[k + 5], a[k + 6], !!a[k + 7]); break; case RECT_: r.rect(a[k], a[k + 1], a[k + 2], a[k + 3]); break;
      case ARCTO_: r.arcTo(a[k], a[k + 1], a[k + 2], a[k + 3], a[k + 4]); break; case RRECT_: if (r.roundRect) r.roundRect(a[k], a[k + 1], a[k + 2], a[k + 3], a[k + 4]); else r.rect(a[k], a[k + 1], a[k + 2], a[k + 3]); break; }
    k += NARG[o]; }
  this.live = true;
};
function pre(p) { if (p.fwd && !p.live) p._exact(); if (p.n + 1 > p.op.length || p.na + 8 > p.ar.length) grow(p, 1, 8); p.pv++; }
pp.moveTo = function (x, y) { if (!this.rec) { this.r.moveTo(x, y); return; } pre(this); this.op[this.n++] = M_; var a = this.ar, k = this.na; a[k] = x; a[k + 1] = y; this.na = k + 2; bb(this, x, y); if (this.fwd) this.r.moveTo(x, y); };
pp.lineTo = function (x, y) { if (!this.rec) { this.r.lineTo(x, y); return; } pre(this); this.op[this.n++] = L_; var a = this.ar, k = this.na; a[k] = x; a[k + 1] = y; this.na = k + 2; bb(this, x, y); if (this.fwd) this.r.lineTo(x, y); };
pp.quadraticCurveTo = function (a1, b1, x, y) { if (!this.rec) { this.r.quadraticCurveTo(a1, b1, x, y); return; } pre(this); this.op[this.n++] = Q_; var a = this.ar, k = this.na; a[k] = a1; a[k + 1] = b1; a[k + 2] = x; a[k + 3] = y; this.na = k + 4; bb(this, a1, b1); bb(this, x, y); if (this.fwd) this.r.quadraticCurveTo(a1, b1, x, y); };
pp.bezierCurveTo = function (a1, b1, a2, b2, x, y) { if (!this.rec) { this.r.bezierCurveTo(a1, b1, a2, b2, x, y); return; } pre(this); this.op[this.n++] = C_; var a = this.ar, k = this.na; a[k] = a1; a[k + 1] = b1; a[k + 2] = a2; a[k + 3] = b2; a[k + 4] = x; a[k + 5] = y; this.na = k + 6; bb(this, a1, b1); bb(this, a2, b2); bb(this, x, y); if (this.fwd) this.r.bezierCurveTo(a1, b1, a2, b2, x, y); };
pp.closePath = function () { if (!this.rec) { this.r.closePath(); return; } pre(this); this.op[this.n++] = Z_; if (this.fwd) this.r.closePath(); };
pp.arc = function (x, y, r, a0, a1, ccw) { if (!this.rec) { this.r.arc(x, y, r, a0, a1, !!ccw); return; } pre(this); this.op[this.n++] = ARC_; var a = this.ar, k = this.na; a[k] = x; a[k + 1] = y; a[k + 2] = r; a[k + 3] = a0; a[k + 4] = a1; a[k + 5] = ccw ? 1 : 0; this.na = k + 6; bb(this, x - r, y - r); bb(this, x + r, y + r); if (this.fwd) this.r.arc(x, y, r, a0, a1, !!ccw); };
pp.ellipse = function (x, y, rx, ry, rot, a0, a1, ccw) { if (!this.rec) { this.r.ellipse(x, y, rx, ry, rot, a0, a1, !!ccw); return; } pre(this); this.op[this.n++] = ELL_; var a = this.ar, k = this.na, m = Math.max(rx, ry); a[k] = x; a[k + 1] = y; a[k + 2] = rx; a[k + 3] = ry; a[k + 4] = rot || 0; a[k + 5] = a0; a[k + 6] = a1; a[k + 7] = ccw ? 1 : 0; this.na = k + 8; bb(this, x - m, y - m); bb(this, x + m, y + m); if (this.fwd) this.r.ellipse(x, y, rx, ry, rot, a0, a1, !!ccw); };
pp.rect = function (x, y, w, h) { if (!this.rec) { this.r.rect(x, y, w, h); return; } pre(this); this.op[this.n++] = RECT_; var a = this.ar, k = this.na; a[k] = x; a[k + 1] = y; a[k + 2] = w; a[k + 3] = h; this.na = k + 4; bb(this, x, y); bb(this, x + w, y + h); if (this.fwd) this.r.rect(x, y, w, h); };
pp.arcTo = function (x1, y1, x2, y2, r) { if (!this.rec) { this.r.arcTo(x1, y1, x2, y2, r); return; } pre(this); this.op[this.n++] = ARCTO_; var a = this.ar, k = this.na; a[k] = x1; a[k + 1] = y1; a[k + 2] = x2; a[k + 3] = y2; a[k + 4] = r; this.na = k + 5; bb(this, x1, y1); bb(this, x2, y2); if (this.fwd) this.r.arcTo(x1, y1, x2, y2, r); };
pp.roundRect = function (x, y, w, h, rr) { var q = typeof rr === 'number' ? rr : (rr && rr.length ? +rr[0] || 0 : 0); if (!this.rec) { if (this.r.roundRect) this.r.roundRect(x, y, w, h, rr); else this.r.rect(x, y, w, h); return; } pre(this); this.op[this.n++] = RRECT_; var a = this.ar, k = this.na; a[k] = x; a[k + 1] = y; a[k + 2] = w; a[k + 3] = h; a[k + 4] = q; this.na = k + 5; bb(this, x, y); bb(this, x + w, y + h); if (this.fwd) { if (this.r.roundRect) this.r.roundRect(x, y, w, h, rr); else this.r.rect(x, y, w, h); } };
/* gradients made by scenes: their colour stops go through the watercolour palette too */
function wrapGrad(p, gr) { if (!XS.style.on || p.flat) return gr; var add = gr.addColorStop; gr.addColorStop = function (o, c) { add.call(gr, o, XS.wash(c)); }; return gr; }
pp.createLinearGradient = function (a, b, c, d) { return wrapGrad(this, this.r.createLinearGradient(a, b, c, d)); };
pp.createRadialGradient = function (a, b, c, d, e, f) { return wrapGrad(this, this.r.createRadialGradient(a, b, c, d, e, f)); };
pp.clip = function (a, b) { if (a && typeof a === 'object') { this.r.clip(a, b); return; } this._exact(); if (a) this.r.clip(a); else this.r.clip(); };
pp.isPointInPath = function (a, b, c, d) { if (typeof a !== 'object') this._exact(); return this.r.isPointInPath(a, b, c, d); };
pp.isPointInStroke = function (a, b, c) { if (typeof a !== 'object') this._exact(); return this.r.isPointInStroke(a, b, c); };

/* ---- painting ---- */
var MTX = { a: 1, b: 0, c: 0, d: 1 };
function shadowDir(p) { /* local direction of the screen vector (1,1): where the shadow side is (light from the upper left) */
  var m = p.r.getTransform(), det = m.a * m.d - m.b * m.c; MTX.a = m.a; MTX.b = m.b; MTX.c = m.c; MTX.d = m.d; MTX.det = det;
  if (Math.abs(det) < 1e-12) { MTX.lx = 0.7; MTX.ly = -0.7; return; }
  var lx = (m.d - m.c) / det, ly = (m.a - m.b) / det, l = Math.hypot(lx, ly) || 1; MTX.lx = lx / l; MTX.ly = ly / l;
}
/* flatten + warp the current path once per path version; kind 1 = wash edge, 2 = ink (adds tremor on top) */
function prep(p, kind, amp) {
  if (p.ev !== p.pv) { flatten(p, 0, 0, p.n); warp(p, amp, 0, 0); p.ev = p.pv; p.est = 1; }
  if (kind === 2 && p.est < 2) { warp(p, 0.42 * XS.style.wobble, 0.3 * XS.style.wobble, 5.37); p.est = 2; }
}
pp.fill = function (a, b) {
  if (a && typeof a === 'object') { this.r.fill(a, b); return; }
  var m = this.mode, r = this.r;
  if (this.cr) { this._exact(); if (a) r.fill(a); else r.fill(); return; }
  if (this.n === 0 && !this.live) return; /* r8: nothing recorded and the real context still holds an older traced path (a plate, or after a clip): painting it would fill that stale shape */
  if (m === 0 || this.n === 0) { if (a) r.fill(a); else r.fill(); return; }
  var sc = this.sc, w = (this.bx1 - this.bx0) * sc, h = (this.by1 - this.by0) * sc, big = w > h ? w : h, small = w > h ? h : w;
  if (m === 1) { this._exact(); if (a) r.fill(a); else r.fill(); return; }   /* moving things: exact washes (fast raster paths), wobbly ink */
  /* plate */
  var fe = this.fe;
  if (big < 5) { this._exact(); if (fe && big > 1.5) vary(this, fe, r); if (a) r.fill(a); else r.fill(); if (fe) r.fillStyle = fe.s; return; }
  prep(this, 1, (big < 14 ? 0.5 : big < 60 ? 1.0 : 1.5) * XS.style.wobble); tracePts(r); this.live = false;
  if (!fe || fe.plain) { if (a) r.fill(a); else r.fill(); return; }
  var ga = r.globalAlpha, W = XS.style.wash; if (fe.a >= 1 && ga > 0.9) this.fv = this.pv;
  if (big < 320) vary(this, fe, r);
  if (a) r.fill(a); else r.fill();
  if (W > 0 && small > 11 && ga > 0.5 && (fe.a >= 1 || fe.lum < 110)) {
    var ST = XS.style; if (!fe.dk) edgeCol(fe);
    if (ST.grad && small > ST.gmin && big < 760 && fe.a >= 1 && ga > 0.9) { /* soft gradation: lighter towards the light, a little deeper away from it */
      shadowDir(this); var cx = (this.bx0 + this.bx1) / 2, cy = (this.by0 + this.by1) / 2, hw = (this.bx1 - this.bx0) / 2, hh = (this.by1 - this.by0) / 2, ex = Math.abs(MTX.lx) * hw + Math.abs(MTX.ly) * hh;
      var gr = r.createLinearGradient(cx - MTX.lx * ex, cy - MTX.ly * ex, cx + MTX.lx * ex, cy + MTX.ly * ex);
      gr.addColorStop(0, 'rgba(255,250,236,0.13)'); gr.addColorStop(0.45, 'rgba(255,250,236,0)'); gr.addColorStop(0.55, 'rgba(' + fe.dkr + ',' + fe.dkg + ',' + fe.dkb + ',0)'); gr.addColorStop(1, 'rgba(' + fe.dkr + ',' + fe.dkg + ',' + fe.dkb + ',0.2)');
      r.fillStyle = gr; r.globalAlpha = ga * W; if (a) r.fill(a); else r.fill();
    }
    if (ST.pool) { /* pigment pooled at the edge of the wash */
      r.strokeStyle = fe.dk; r.lineWidth = (big > 60 ? 2.1 : 1.3) / sc; r.globalAlpha = ga * (fe.a >= 1 ? 0.2 : 0.1) * W; if (this._dash) r.setLineDash(NODASH); r.stroke(); }
    if (ST.streak && small > 15 && big < 1400 && fe.a >= 1 && ga > 0.9 && this.n === 1 && this.op[0] === RECT_) streaks(this, fe, r, ga, sc);
    r.globalAlpha = ga; r.lineWidth = this._lw; r.strokeStyle = this.se ? this.se.st : this._stroke; if (this._dash) this._redash();
  }
  r.fillStyle = fe.s;
};
var NODASH = [], TK = new Float64Array(2404);
/* dry-brush streaks along the long side of a rectangular wash; warm timber-like colours get more of them, so they read as wood grain */
function woody(e) { if (e.wd != null) return e.wd; var r = e.r, g = e.g, b = e.b; return (e.wd = (r > g && g > b && r - b > 38 && r - b < 150 && g > r * 0.58 && g < r * 0.9 && e.lum > 60 && e.lum < 205) ? 1 : 0); }
function streaks(p, fe, r, ga, sc) {
  var x0 = p.ar[0], y0 = p.ar[1], w = p.ar[2], h = p.ar[3]; if (w < 0) { x0 += w; w = -w; } if (h < 0) { y0 += h; h = -h; }
  var horiz = w >= h, L = horiz ? w : h, S = horiz ? h : w, wd = woody(fe), n = Math.min(16, Math.max(2, Math.round(S * sc / (wd ? 6.5 : 13)))), i, seed = ((x0 * 53.1) | 0) ^ ((y0 * 91.7) | 0), f = Math.pow(2, Math.round(Math.log2(sc) * 2) / 2) / LAMBDA;
  r.beginPath();
  for (i = 0; i < n; i++) {
    var h1 = hash(i, seed), h2 = hash(i + 40, seed), h3 = hash(i + 80, seed), q = (i + 0.2 + h1 * 0.6) / n * S, a = L * h2 * 0.75, b = Math.min(L, a + L * (0.12 + h3 * 0.5)), m = Math.max(2, Math.min(12, Math.ceil((b - a) * sc / 26))), k;
    for (k = 0; k <= m; k++) { var u = a + (b - a) * k / m, px = horiz ? x0 + u : x0 + q, py = horiz ? y0 + q : y0 + u, d = fld(TP, px * f * 2.1 + i, py * f * 2.1) * 1.3 / sc; if (horiz) py += d; else px += d; if (k) r.lineTo(px, py); else r.moveTo(px, py); }
  }
  r.strokeStyle = fe.dk; r.lineWidth = 0.75 / sc; r.globalAlpha = ga * (wd ? 0.3 : 0.15) * XS.style.wash; if (p._dash) r.setLineDash(NODASH); r.stroke();
}
/* pen hatching: the shadow tone of the plate. A pale wash plus slanted hand strokes (called by g.shade / g.hatch on static plates) */
pp.hatchRect = function (x, y, w, h, alpha, o) {
  if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; }
  var r = this.r, sc = this.sc, ga = r.globalAlpha, gap = ((o && o.gap) || 3.4) / sc, big = Math.max(w, h) * sc, n, i, seed = ((x * 37.7) | 0) ^ ((y * 71.3) | 0), dir = o && o.dir === -1 ? -1 : 1;
  if (big < 5) return; if ((w + h) / gap > 500) gap = (w + h) / 500; n = Math.ceil((w + h) / gap);
  var ink = entry(XS.INK), f = Math.pow(2, Math.round(Math.log2(sc) * 2) / 2) / LAMBDA;
  r.beginPath();
  for (i = 0; i < n; i++) {
    var k = (i + (hash(i, seed) - 0.5) * 0.5) * gap, ax = x - h + k, ay = y, bx = x + k, by = y + h, t;
    if (ax < x) { t = (x - ax); ax = x; ay = y + t; } if (bx > x + w) { t = bx - (x + w); bx = x + w; by = y + h - t; } if (bx - ax < 1.5 / sc) continue;
    var j0 = hash(i, seed + 5), j1 = hash(i, seed + 9), len = bx - ax; ax += len * j0 * 0.12; ay += len * j0 * 0.12; bx -= len * j1 * 0.14; by -= len * j1 * 0.14;
    if (dir < 0) { ax = 2 * x + w - ax; bx = 2 * x + w - bx; }
    var mx = (ax + bx) / 2, my = (ay + by) / 2, d = fld(TP, mx * f * 3 + i * 0.37, my * f * 3) * 1.1 / sc; r.moveTo(ax, ay); r.quadraticCurveTo(mx - d, my + d, bx, by);
  }
  r.strokeStyle = ink.s; r.lineWidth = ((o && o.lw) || 0.6) / sc; r.globalAlpha = ga * Math.min(0.62, 0.16 + alpha * 1.7) * XS.style.ink; r.setLineDash(NODASH); r.lineCap = 'round'; r.stroke();
  r.globalAlpha = ga; r.lineWidth = this._lw; r.strokeStyle = this.se ? this.se.st : this._stroke; this.live = false;
};
pp._redash = function () { /* dash state lives on the real context; nothing to restore unless we cleared it */ };
function vary(p, fe, r) { if (fe.a < 1) return; var i = (Math.imul((p.bx0 * 61.7) | 0, 0x9e3779b1) ^ Math.imul((p.by0 * 47.3) | 0, 0x85ebca6b) ^ Math.imul(((p.bx1 - p.bx0) * 131) | 0, 0xc2b2ae35)) >>> 13 & 7; if (i) r.fillStyle = (fe.v || variants(fe))[i]; }
pp.stroke = function (a) {
  if (a && typeof a === 'object') { this.r.stroke(a); return; }
  var m = this.mode, r = this.r;
  if (this.cr) { this._exact(); r.stroke(); return; }
  if (this.n === 0 && !this.live) return;
  if (m === 0 || this.n === 0) { r.stroke(); return; }
  var sc = this.sc, w = (this.bx1 - this.bx0) * sc, h = (this.by1 - this.by0) * sc, big = w > h ? w : h;
  if (m === 1) { if (big < 60 || this.n > 200 || XS.style.live === false) { this._exact(); r.stroke(); return; } prep(this, 1, 0.7 * XS.style.wobble); tracePts(r); this.live = false; r.stroke(); return; }
  if (big < 5) { this._exact(); r.stroke(); return; }
  var se = this.se, lw = this._lw * sc, inky = se && !se.plain && se.slum < 120 && lw < 4.6 && XS.style.ink > 0;
  if (!inky) { prep(this, 1, (big < 14 ? 0.5 : big < 60 ? 1.0 : 1.5) * XS.style.wobble); tracePts(r); this.live = false; r.stroke(); return; }
  if (this.ev !== this.pv) prep(this, 1, (big < 14 ? 0.5 : big < 60 ? 1.0 : 1.5) * XS.style.wobble);
  prep(this, 2, 0); this.live = false;
  var dash = this._dash, s, i, k, f = Math.pow(2, Math.round(Math.log2(sc) * 2) / 2) / LAMBDA, fine = lw < 2.3 && !dash;
  /* pass 1: the line itself, with small overshoots / gaps at sharp corners and at loose ends */
  r.beginPath();
  for (s = 0; s < ns; s++) {
    var p0 = SS[s], p1 = SE[s], closed = SCL[s], cnt = p1 - p0, x0 = PX[p0], y0 = PY[p0];
    if (!fine || cnt < 2) { r.moveTo(x0, y0); for (i = p0 + 1; i < p1; i++) r.lineTo(PX[i], PY[i]); if (closed) { if (ns > MANY) { r.lineTo(x0, y0); if (cnt > 2) r.lineTo(PX[p0 + 1], PY[p0 + 1]); } else r.closePath(); } continue; }
    if (!closed) { /* loose ends run on a touch */
      var e0 = ovr(x0, y0, sc), dx = x0 - PX[p0 + 1], dy = y0 - PY[p0 + 1], dl = Math.hypot(dx, dy) || 1; r.moveTo(x0 + dx / dl * e0, y0 + dy / dl * e0);
      for (i = p0 + 1; i < p1 - 1; i++) { if (CF[i] && corner(r, i, sc)) continue; r.lineTo(PX[i], PY[i]); }
      var xe = PX[p1 - 1], ye = PY[p1 - 1]; e0 = ovr(xe, ye, sc); dx = xe - PX[p1 - 2]; dy = ye - PY[p1 - 2]; dl = Math.hypot(dx, dy) || 1; r.lineTo(xe + dx / dl * e0, ye + dy / dl * e0);
    } else {
      /* start mid-way along the first edge so that every corner can be treated the same way */
      r.moveTo(x0, y0); var broke = false;
      for (i = p0 + 1; i < p1; i++) { if (CF[i] && cornerC(r, i, p0, p1, sc)) { broke = true; continue; } r.lineTo(PX[i], PY[i]); }
      if (CF[p0] && cornerC(r, p0, p0, p1, sc, true)) { /* first vertex handled as a corner: path ends there */ } else if (!broke) { if (ns > MANY) { r.lineTo(x0, y0); if (cnt > 2) r.lineTo(PX[p0 + 1], PY[p0 + 1]); } else r.closePath(); } else r.lineTo(x0, y0);
    }
  }
  r.stroke();
  /* pass 2: weight. closed shapes: heavier on the shadow side; open lines: pressure swells */
  if (lw > 0.35 && !dash && big > 9) {
    shadowDir(this); var any = false, a_ = MTX.a, b_ = MTX.b, c_ = MTX.c, d_ = MTX.d; r.beginPath();
    var tk = this.fv === this.pv && big > 24 && big < 620 && lw < 2.3 && XS.style.ink > 0, ntk = 0, tkx = (d_ + c_) / MTX.det, tky = (-b_ - a_) / MTX.det;
    for (s = 0; s < ns; s++) {
      p0 = SS[s]; p1 = SE[s]; closed = SCL[s]; cnt = p1 - p0; if (cnt < 2) continue; var on = false;
      if (closed && cnt > 2) {
        var ar2 = 0; for (i = p0; i < p1; i++) { k = i + 1 < p1 ? i + 1 : p0; ar2 += PX[i] * PY[k] - PX[k] * PY[i]; } var sg = (ar2 * MTX.det) >= 0 ? 1 : -1;
        if (Math.abs(ar2) * sc * sc < 60) continue;
        for (i = p0; i <= p1; i++) { var i0 = i < p1 ? i : p0, i1 = i0 + 1 < p1 ? i0 + 1 : p0; dx = PX[i1] - PX[i0]; dy = PY[i1] - PY[i0]; var sx = a_ * dx + c_ * dy, sy = b_ * dx + d_ * dy, sl = Math.hypot(sx, sy) || 1, mm = sg * (sy - sx) / sl * 0.7071;
          if (mm > 0.32 && i < p1) { if (!on) { r.moveTo(PX[i0], PY[i0]); on = true; } r.lineTo(PX[i1], PY[i1]); any = true;
            if (tk && mm > 0.5 && ntk < 2400) { /* short slanted pen strokes just inside the shadow-side edge: form */
              var nt = Math.floor(sl / 4.4), q, sgn = sg * (sy + sx) > 0 ? -1 : 1, hs = (PX[i0] * 311.7) | 0;
              for (q = 0; q < nt; q++) { var hq = hash(q + i0 * 7, hs); if (hq < 0.18) continue; var u = (q + 0.3 + hq * 0.5) / nt, bx = PX[i0] + dx * u, by = PY[i0] + dy * u, tl = sgn * (2.6 + hq * 5.2) * (mm > 0.8 ? 1.25 : 1); TK[ntk++] = bx; TK[ntk++] = by; TK[ntk++] = bx + tkx * tl; TK[ntk++] = by + tky * tl; } }
          } else on = false; }
      } else {
        for (i = p0; i < p1 - 1; i++) { var pr = fld(TP, (PX[i] - this.ox) * f * 1.3 + 11.1, (PY[i] - this.oy) * f * 1.3 + 4.2);
          if (pr > 0.16) { if (!on) { r.moveTo(PX[i], PY[i]); on = true; } r.lineTo(PX[i + 1], PY[i + 1]); any = true; } else on = false; }
      }
    }
    if (any) { r.lineWidth = this._lw * (lw > 1.9 ? 1.3 : 1.7); r.stroke(); r.lineWidth = this._lw; }
    if (ntk) { r.beginPath(); for (i = 0; i < ntk; i += 4) { r.moveTo(TK[i], TK[i + 1]); r.lineTo(TK[i + 2], TK[i + 3]); } var ga2 = r.globalAlpha; r.globalAlpha = ga2 * 0.42; r.lineWidth = 0.55 / sc; r.stroke(); r.globalAlpha = ga2; r.lineWidth = this._lw; }
  }
};
function ovr(x, y, sc) { return (hash((x * 977) | 0, (y * 613) | 0) * 1.9 - 0.45) / sc * XS.style.ink; }
/* open polyline corner at point i: returns true if it drew an overshoot/gap break */
function corner(r, i, sc) {
  var ax = PX[i] - PX[i - 1], ay = PY[i] - PY[i - 1], bx = PX[i + 1] - PX[i], by = PY[i + 1] - PY[i], la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
  if (la * sc < 5 || lb * sc < 5) return false; var cs = (ax * bx + ay * by) / (la * lb); if (cs > 0.55) return false;
  var o1 = ovr(PX[i], PY[i], sc), o2 = ovr(PY[i], PX[i], sc);
  r.lineTo(PX[i] + ax / la * o1, PY[i] + ay / la * o1); r.moveTo(PX[i] - bx / lb * o2, PY[i] - by / lb * o2); return true;
}
function cornerC(r, i, p0, p1, sc, last) {
  var ip = i > p0 ? i - 1 : p1 - 1, inx = i + 1 < p1 ? i + 1 : p0, ax = PX[i] - PX[ip], ay = PY[i] - PY[ip], bx = PX[inx] - PX[i], by = PY[inx] - PY[i], la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
  if (la * sc < 5 || lb * sc < 5) return false; var cs = (ax * bx + ay * by) / (la * lb); if (cs > 0.55) return false;
  var o1 = ovr(PX[i], PY[i], sc), o2 = ovr(PY[i], PX[i], sc);
  r.lineTo(PX[i] + ax / la * o1, PY[i] + ay / la * o1); if (!last) r.moveTo(PX[i] - bx / lb * o2, PY[i] - by / lb * o2); return true;
}
/* rectangles painted directly: same treatment through a temporary one-rect path */
function tmpRect(p, x, y, w, h, fill) {
  var n0 = p.n, na0 = p.na, b0 = p.bx0, b1 = p.by0, b2 = p.bx1, b3 = p.by1, pv = p.pv, fw = p.fwd;
  p.n = 0; p.na = 0; p.fwd = false; p.live = false; p.bx0 = 1e30; p.by0 = 1e30; p.bx1 = -1e30; p.by1 = -1e30;
  var so = p.op[0], sa0 = p.ar[0], sa1 = p.ar[1], sa2 = p.ar[2], sa3 = p.ar[3];
  p.pv++; p.op[0] = RECT_; p.ar[0] = x; p.ar[1] = y; p.ar[2] = w; p.ar[3] = h; p.n = 1; p.na = 4; bb(p, x, y); bb(p, x + w, y + h);
  if (fill) p.fill(); else p.stroke();
  p.op[0] = so; p.ar[0] = sa0; p.ar[1] = sa1; p.ar[2] = sa2; p.ar[3] = sa3; p.n = n0; p.na = na0; p.bx0 = b0; p.by0 = b1; p.bx1 = b2; p.by1 = b3; p.pv = pv + 2; p.fwd = fw; p.live = false; p.ev = -1;
}
pp.fillRect = function (x, y, w, h) {
  var m = this.mode; if (m === 0 || this.cr) { this.r.fillRect(x, y, w, h); return; }
  var big = Math.max(Math.abs(w), Math.abs(h)) * this.sc; if (big < 5 || m === 1) { this.r.fillRect(x, y, w, h); return; }
  tmpRect(this, x, y, w, h, true);
};
pp.strokeRect = function (x, y, w, h) {
  var m = this.mode; if (m === 0 || this.cr) { this.r.strokeRect(x, y, w, h); return; }
  var big = Math.max(Math.abs(w), Math.abs(h)) * this.sc; if (big < 5 || (m === 1 && big < 60)) { this.r.strokeRect(x, y, w, h); return; }
  tmpRect(this, x, y, w, h, false);
};

/* ---------- paper and wash textures ---------- */
var TEX = {};
function tileNoise(T, cell, seed) { /* tiling value noise: returns fn(x,y) -> -1..1 */
  var n = Math.round(T / cell), tab = new Float32Array(n * n), i; for (i = 0; i < n * n; i++) tab[i] = hash(i, seed) * 2 - 1;
  return function (x, y) { var u = x / cell, v = y / cell, iu = Math.floor(u), iv = Math.floor(v), fu = u - iu, fv = v - iv; fu = fu * fu * (3 - 2 * fu); fv = fv * fv * (3 - 2 * fv); var i0 = ((iu % n) + n) % n, i1 = (i0 + 1) % n, j0 = (((iv % n) + n) % n) * n, j1 = (((iv + 1) % n + n) % n) * n, a = tab[j0 + i0], c = tab[j1 + i0]; a += (tab[j0 + i1] - a) * fu; c += (tab[j1 + i1] - c) * fu; return a + (c - a) * fv; };
}
function tileNoise2(T, cx, cy, seed) { var nx = Math.round(T / cx), ny = Math.round(T / cy), tab = new Float32Array(nx * ny), i; for (i = 0; i < nx * ny; i++) tab[i] = hash(i, seed) * 2 - 1;
  return function (x, y) { var u = x / cx, v = y / cy, iu = Math.floor(u), iv = Math.floor(v), fu = u - iu, fv = v - iv; fu = fu * fu * (3 - 2 * fu); fv = fv * fv * (3 - 2 * fv); var i0 = ((iu % nx) + nx) % nx, i1 = (i0 + 1) % nx, j0 = (((iv % ny) + ny) % ny) * nx, j1 = (((iv + 1) % ny + ny) % ny) * nx, a = tab[j0 + i0], c = tab[j1 + i0]; a += (tab[j0 + i1] - a) * fu; c += (tab[j1 + i1] - c) * fu; return a + (c - a) * fv; }; }
/* opaque paper: warm cream with a soft tooth, a few fibres */
XS.paperTile = function () {
  if (TEX.paper) return TEX.paper; var T = 256, cv = document.createElement('canvas'); cv.width = cv.height = T; var c = cv.getContext('2d'), d = c.createImageData(T, T), q = d.data, x, y, i = 0;
  var n1 = tileNoise(T, 64, 5), n2 = tileNoise(T, 8, 6), n3 = tileNoise(T, 2, 7);
  for (y = 0; y < T; y++) for (x = 0; x < T; x++) { var v = n1(x, y) * 3 + n2(x, y) * 2.2 + n3(x, y) * 3.2 + (hash(x, y + 9000) - 0.5) * 5; q[i++] = PR + v; q[i++] = PG + v * 1.02; q[i++] = PB + v * 1.2; q[i++] = 255; }
  c.putImageData(d, 0, 0);
  var rr = XS.rand(31); c.lineCap = 'round';
  for (i = 0; i < 46; i++) { var fx = rr() * T, fy = rr() * T, fa = rr() * TAU, fl = 3 + rr() * 9, dark = rr() < 0.6; c.strokeStyle = dark ? 'rgba(120,96,60,0.10)' : 'rgba(255,252,240,0.35)'; c.lineWidth = 0.6 + rr() * 0.5;
    for (var ox = -T; ox <= T; ox += T) for (var oy = -T; oy <= T; oy += T) { c.beginPath(); c.moveTo(fx + ox, fy + oy); c.quadraticCurveTo(fx + ox + Math.cos(fa) * fl * 0.5 + (rr() - 0.5) * 3, fy + oy + Math.sin(fa) * fl * 0.5, fx + ox + Math.cos(fa) * fl, fy + oy + Math.sin(fa) * fl); c.stroke(); } }
  return (TEX.paper = cv);
};
/* translucent wash mottle laid over finished plates: blotches (wet-in-wet tone changes), pigment granulation, paper flecks */
XS.mottleTile = function () {
  if (TEX.mottle) return TEX.mottle; var T = 512, cv = document.createElement('canvas'); cv.width = cv.height = T; var c = cv.getContext('2d'), d = c.createImageData(T, T), q = d.data, x, y, i = 0;
  var n1 = tileNoise(T, 128, 15), n2 = tileNoise(T, 32, 16), n3 = tileNoise(T, 8, 17), n4 = tileNoise(T, 2, 18), n5 = tileNoise(T, 64, 19);
  for (y = 0; y < T; y++) for (x = 0; x < T; x++) {
    var blot = n1(x, y) * 0.6 + n2(x, y) * 0.3 + n5(x + 37, y + 91) * 0.3, gran = n3(x, y) * 0.5 + n4(x, y) * 0.6 + (hash(x, y + 5000) - 0.5) * 0.9, v = blot * 0.17 + gran * 0.07, fleck = hash(x + 700, y + 300) > 0.985 - Math.max(0, gran) * 0.03;
    if (fleck && gran > 0.25) { q[i++] = 255; q[i++] = 250; q[i++] = 234; q[i++] = 46 + gran * 40; }
    else if (v > 0) { q[i++] = 255; q[i++] = 249; q[i++] = 230; q[i++] = Math.min(80, v * 255 * 1.15); }
    else { q[i++] = 92; q[i++] = 66; q[i++] = 48; q[i++] = Math.min(70, -v * 255 * 0.95); }
  }
  c.putImageData(d, 0, 0); return (TEX.mottle = cv);
};
/* granulation used on the sky/sea wash: mostly paper showing through */
XS.grainTile = function () {
  if (TEX.grain) return TEX.grain; var T = 512, cv = document.createElement('canvas'); cv.width = cv.height = T; var c = cv.getContext('2d'), d = c.createImageData(T, T), q = d.data, x, y, i = 0;
  var n1 = tileNoise2(T, 256, 64, 25), n2 = tileNoise2(T, 64, 16, 26), n3 = tileNoise(T, 4, 27), n4 = tileNoise(T, 128, 28);
  for (y = 0; y < T; y++) for (x = 0; x < T; x++) {
    /* streaky: brush strokes run roughly along x */
    var st = n1(x, y) * 0.22 + n2(x, y) * 0.42 + n4(x, y) * 0.16, gr = n3(x, y) * 0.6 + (hash(x + 123, y + 456) - 0.5), v = st * 0.12 + gr * 0.075;
    if (v > 0) { q[i++] = PR + 6; q[i++] = PG + 6; q[i++] = PB + 6; q[i++] = Math.min(90, v * 255 * 1.5); }
    else { q[i++] = 70; q[i++] = 70; q[i++] = 84; q[i++] = Math.min(50, -v * 255 * 0.5); }
  }
  c.putImageData(d, 0, 0); return (TEX.grain = cv);
};
var patCache = new Map();
/* a CanvasPattern of one of the tiles for context c, shifted so the texture is anchored to the world (integer device px: the fast path) */
XS.texPattern = function (c, name, offX, offY) {
  var tile = name === 'paper' ? XS.paperTile() : name === 'grain' ? XS.grainTile() : XS.mottleTile(), key = name, p = patCache.get(key);
  if (!p) { p = c.createPattern(tile, 'repeat'); patCache.set(key, p); }
  var T = tile.width, ox = ((Math.round(offX) % T) + T) % T, oy = ((Math.round(offY) % T) + T) % T;
  if (p.setTransform) p.setTransform(new DOMMatrix([1, 0, 0, 1, ox, oy]));
  return p;
};
})();

/* Living Cutaways engine — kit A: structure, architecture, piping, context */
(function () {
'use strict';
var XS = window.XS, M = XS.mat, INK = XS.INK, TAU = XS.TAU, clamp = XS.clamp, hash = XS.hash;
var K = XS.kit = {};
/* colour triple from material | string */
function tri(c, def) { c = c || def; if (typeof c === 'string') { var m = M[c]; if (m) return m; return triCache[c] || (triCache[c] = { base: c, shade: XS.col.shade(c, -0.3), light: XS.col.shade(c, 0.32) }); } return c; }
var triCache = {};
K._tri = tri;
XS.tri = tri;
function O(o) { return o || EMPTY; } var EMPTY = {};
function norm(x0, y0, x1, y1) { var l = Math.hypot(x1 - x0, y1 - y0) || 1; return [(x1 - x0) / l, (y1 - y0) / l, l]; }

/* outlined bar/tube along a polyline: world width w, ink outline */
K.bar = function (g, pts, w, color, o) {
  o = O(o); var c = g.ctx, col = tri(color, 'steel');
  if (w * g.px < 1.2) { g.polyline(pts, { stroke: o.farInk || col.shade, lw: Math.max(0.6, w * g.px) }); return; }
  var ol = (o.outline == null ? 1 : o.outline) * g.inkScale / g.px;
  c.lineCap = o.cap || 'butt'; c.lineJoin = o.join || 'round';
  c.beginPath(); XS.trace(c, pts, o.close);
  if (ol > 0) { c.strokeStyle = INK; c.lineWidth = w + ol * 2; c.stroke(); }
  c.strokeStyle = col.base; c.lineWidth = w; c.stroke();
  if (o.hi !== false && w * g.px > 5) { c.strokeStyle = col.light; c.lineWidth = w * 0.28; c.globalAlpha *= 0.8; c.stroke(); c.globalAlpha /= 0.8; }
  c.lineCap = 'round';
};

/* ---- surfaces ---- */
K.room = function (g, x, y, w, h, o) {
  o = O(o); var wall = tri(o.wall, 'plaster');
  g.rect(x, y, w, h, wall.base);
  if (o.dado) { var dh = o.dadoH || 1.0; g.rect(x, y, w, dh, tri(o.dado).base); if (g.px > 10) g.line(x, y + dh, x + w, y + dh, { stroke: XS.col.shade(tri(o.dado).base, -0.25), lw: 'fine' }); }
  if (o.panel && g.px > 14) { var pw = o.panel, c = g.ctx, i; c.beginPath(); for (i = g.visX0(x) - ((g.visX0(x) - x) % pw); i < g.visX1(x + w); i += pw) { c.moveTo(i, y); c.lineTo(i, y + h); } g.paint({ stroke: wall.shade, lw: 'hair', alpha: 0.6 }); }
  var cd = o.ceil == null ? Math.min(0.4, h * 0.14) : o.ceil;
  if (cd > 0) g.shade(x, y + h - cd, w, cd, 0.16);
  var ls = o.side == null ? Math.min(0.3, w * 0.05) : o.side; if (ls > 0) g.shade(x, y, ls, h - cd, 0.09);
  if (o.floor) { var fh = o.floorH || 0.08, fl = tri(o.floor); g.rect(x, y, w, fh, fl.base); if (g.px > 6) g.line(x, y + fh, x + w, y + fh, { stroke: fl.shade, lw: 'fine' }); }
  if (o.skirt !== false && g.px > 18) g.rect(x, y + (o.floor ? (o.floorH || 0.08) : 0), w, 0.1, { fill: wall.shade, alpha: 0.5 });
};
function courses(g, x, y, w, h, ch, bl, markCol, lwName, tone) {
  var px = g.px, c = g.ctx, i, j;
  if (ch * px < 2.2) { if (ch * px > 0.9) { c.beginPath(); var st = ch * Math.ceil(4 / (ch * px)); for (i = y + st; i < y + h - 1e-6; i += st) { c.moveTo(x, i); c.lineTo(x + w, i); } g.paint({ stroke: markCol, lw: 'hair', alpha: 0.5 }); } return; }
  var y0 = g.visY0(y), y1 = g.visY1(y + h), x0 = g.visX0(x), x1 = g.visX1(x + w);
  if (y1 <= y0 || x1 <= x0) return;
  var r0 = Math.max(0, Math.floor((y0 - y) / ch)), r1 = Math.min(Math.ceil(h / ch), Math.ceil((y1 - y) / ch));
  if (tone && ch * px > 9) {
    for (i = r0; i < r1; i++) { var off = (i % 2) * bl * 0.5, b0 = Math.floor((x0 - x - off) / bl), b1 = Math.ceil((x1 - x - off) / bl); for (j = b0; j < b1; j++) { var hv = hash(i, j + tone); if (hv > 0.72) { var bx = Math.max(x, x + off + j * bl), bx1 = Math.min(x + w, x + off + (j + 1) * bl), yy = y + i * ch; if (bx1 > bx) { c.fillStyle = hv > 0.86 ? 'rgba(255,246,220,0.16)' : 'rgba(30,30,60,0.10)'; c.fillRect(bx, yy, bx1 - bx, Math.min(ch, y + h - yy)); } } } }
  }
  c.beginPath();
  for (i = Math.max(1, r0); i < r1; i++) { c.moveTo(x0, y + i * ch); c.lineTo(x1, y + i * ch); }
  if (ch * px >= 5 && bl) for (i = r0; i < r1; i++) { var of2 = (i % 2) * bl * 0.5, yy0 = y + i * ch, yy1 = Math.min(y + h, yy0 + ch); for (j = x + of2 + Math.ceil((x0 - x - of2) / bl) * bl; j < x1; j += bl) { if (j > x + 1e-6) { c.moveTo(j, yy0); c.lineTo(j, yy1); } } }
  g.paint({ stroke: markCol, lw: lwName || 'hair', alpha: 0.75 });
}
K.bricks = function (g, x, y, w, h, o) { o = O(o); var col = tri(o.color, 'brick'); g.rect(x, y, w, h, col.base); courses(g, x, y, w, h, o.course || 0.075, o.len || 0.225, o.mortar || col.shade, 'hair', o.plain ? 0 : (o.seed || 7)); if (o.outline) g.rect(x, y, w, h, g.ink(o.outline === true ? 'obj' : o.outline)); };
K.ashlar = function (g, x, y, w, h, o) { o = O(o); var col = tri(o.color, 'stone'); g.rect(x, y, w, h, col.base); courses(g, x, y, w, h, o.course || 0.4, o.len || 0.9, o.mortar || col.shade, 'fine', o.plain ? 0 : (o.seed || 3)); if (o.outline) g.rect(x, y, w, h, g.ink(o.outline === true ? 'obj' : o.outline)); };
K.tiles = function (g, x, y, w, h, o) { o = O(o); var col = tri(o.color, 'tile'), s = o.size || 0.15; g.rect(x, y, w, h, col.base); var c = g.ctx, i; if (s * g.px < 3) return; var x0 = g.visX0(x), x1 = g.visX1(x + w), y0 = g.visY0(y), y1 = g.visY1(y + h); c.beginPath(); for (i = x + Math.ceil((x0 - x) / s) * s; i < x1; i += s) { c.moveTo(i, y0); c.lineTo(i, y1); } for (i = y + Math.ceil((y0 - y) / s) * s; i < y1; i += s) { c.moveTo(x0, i); c.lineTo(x1, i); } g.paint({ stroke: col.shade, lw: 'hair', alpha: 0.6 }); if (o.band) g.rect(x, y + (o.bandY || h * 0.6), w, s, tri(o.band).base); };
K.planks = function (g, x, y, w, h, o) {
  o = O(o); var col = tri(o.color, 'timber'), pw = o.width || 0.2, c = g.ctx, i, px = g.px; g.rect(x, y, w, h, col.base);
  if (pw * px < 2.5) return;
  var x0 = g.visX0(x), x1 = g.visX1(x + w), y0 = g.visY0(y), y1 = g.visY1(y + h); if (x1 <= x0 || y1 <= y0) return; c.beginPath();
  if (o.dir === 'v') { for (i = x + Math.ceil((x0 - x) / pw) * pw; i < x1; i += pw) if (i > x) { c.moveTo(i, y0); c.lineTo(i, y1); } }
  else { var bl = o.len || 3.2; for (i = Math.max(0, Math.floor((y0 - y) / pw)); y + i * pw < y1; i++) { var yy = y + i * pw; if (i > 0) { c.moveTo(x0, yy); c.lineTo(x1, yy); } if (pw * px > 6) { var off = hash(i, 5) * bl; for (var j = x + off + Math.floor((x0 - x - off) / bl) * bl; j < x1; j += bl) if (j > x && j > x0) { c.moveTo(j, yy); c.lineTo(j, Math.min(y + h, yy + pw)); } } } }
  g.paint({ stroke: col.shade, lw: 'hair', alpha: 0.8 });
  if (o.outline) g.rect(x, y, w, h, g.ink('obj'));
};
K.plating = function (g, x, y, w, h, o) {
  o = O(o); var col = tri(o.color, 'steel'), sh = o.strake || 1.5, pl = o.plate || 4, c = g.ctx, i, j, px = g.px; g.rect(x, y, w, h, col.base);
  if (sh * px < 4) return;
  var x0 = g.visX0(x), x1 = g.visX1(x + w), y0 = g.visY0(y), y1 = g.visY1(y + h); if (x1 <= x0 || y1 <= y0) return;
  c.beginPath();
  for (i = Math.max(0, Math.floor((y0 - y) / sh)); y + i * sh < y1; i++) { var yy = y + i * sh; if (i > 0) { c.moveTo(x0, yy); c.lineTo(x1, yy); } var off = (i % 2) * pl * 0.5; for (j = x + off + Math.ceil((x0 - x - off) / pl) * pl; j < x1; j += pl) if (j > x) { c.moveTo(j, yy); c.lineTo(j, Math.min(y + h, yy + sh)); } }
  g.paint({ stroke: col.shade, lw: 'fine', alpha: 0.8 });
  if (o.rivets !== false && px >= 28) {
    var rp = o.pitch || 0.16, rr = 0.022; c.beginPath(); var n = 0;
    for (i = Math.max(1, Math.ceil((y0 - y) / sh)); y + i * sh < y1 && n < 4000; i++) { yy = y + i * sh; for (j = x + Math.ceil((x0 - x) / rp) * rp; j < x1; j += rp) { c.moveTo(j + rr, yy + 0.05); c.arc(j, yy + 0.05, rr, 0, TAU); n++; } }
    c.fillStyle = col.shade; c.fill();
  }
  if (o.outline) g.rect(x, y, w, h, g.ink('obj'));
};
K.corrugated = function (g, x, y, w, h, o) {
  o = O(o); var col = tri(o.color, 'zinc'), p = o.pitch || 0.09, c = g.ctx, i; g.rect(x, y, w, h, col.base); if (p * g.px < 2) return;
  c.beginPath(); if (o.dir === 'h') { var y0 = g.visY0(y), y1 = g.visY1(y + h); for (i = y + Math.ceil((y0 - y) / p) * p; i < y1; i += p) { c.moveTo(x, i); c.lineTo(x + w, i); } } else { var x0 = g.visX0(x), x1 = g.visX1(x + w); for (i = x + Math.ceil((x0 - x) / p) * p; i < x1; i += p) { c.moveTo(i, y); c.lineTo(i, y + h); } }
  g.paint({ stroke: col.shade, lw: 'hair', alpha: 0.8 });
};
/* cut-through solid: poché rect with heavy outline */
K.wall = function (g, x, y, w, h, cut, o) { g.rect(x, y, w, h, { cut: cut || 'stone', lw: (o && o.lw) || 'cut' }); };
K.slab = K.wall;

/* ---- framing ---- */
K.truss = function (g, p0, p1, depth, o) {
  o = O(o); var col = tri(o.color, 'darkSteel'), n = norm(p0[0], p0[1], p1[0], p1[1]), L = n[2], bays = o.bays || Math.max(2, Math.round(L / Math.abs(depth))), mw = o.member || Math.abs(depth) * 0.09;
  var nx = n[1] * depth, ny = -n[0] * depth, i, top = [], bot = [];
  for (i = 0; i <= bays; i++) { var u = i / bays; top.push([p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u]); bot.push([top[i][0] + nx, top[i][1] + ny]); }
  var webs = [], type = o.type || 'warren', bo = { outline: 0.8, hi: false };
  if (Math.abs(depth) * g.px < 4) { K.bar(g, [p0, p1], mw * 1.3, col, bo); K.bar(g, [bot[0], bot[bays]], mw * 1.3, col, bo); return; }
  for (i = 0; i < bays; i++) {
    if (type === 'warren') webs.push(i % 2 ? [top[i], bot[i + 1]] : [bot[i], top[i + 1]]);
    else if (type === 'x') { webs.push([top[i], bot[i + 1]]); webs.push([bot[i], top[i + 1]]); }
    else { var left = i < bays / 2, d = (type === 'pratt') === left; webs.push(d ? [top[i], bot[i + 1]] : [bot[i], top[i + 1]]); }
    if (type !== 'warren' || o.verticals) webs.push([top[i], bot[i]]);
  }
  webs.push([top[bays], bot[bays]]); if (type === 'warren' && !o.verticals) webs.push([top[0], bot[0]]);
  for (i = 0; i < webs.length; i++) K.bar(g, webs[i], mw * 0.75, col.shade, bo);
  K.bar(g, [top[0], top[bays]], mw * 1.4, col, bo); K.bar(g, [bot[0], bot[bays]], mw * 1.4, col, bo);
  if (g.px * mw > 4) { var pts = []; for (i = 0; i <= bays; i++) { pts.push(top[i][0], top[i][1], bot[i][0], bot[i][1]); } g.dots(pts, mw * 0.5, { fill: col.shade, stroke: INK, lw: 'hair' }); }
};
/* I-beam / plate girder seen from the side, between two points (top flange line), depth downward */
K.ibeam = function (g, x0, y0, x1, y1, depth, o) {
  o = O(o); var col = tri(o.color, 'darkSteel'), n = norm(x0, y0, x1, y1), a = Math.atan2(n[1], n[0]), L = n[2], f = o.flange || Math.max(0.03, depth * 0.12);
  g.push().translate(x0, y0).rotate(a);
  g.rect(0, -depth, L, depth, { fill: col.base, stroke: INK, lw: 'obj' });
  if (depth * g.px > 5) { g.rect(0, -f, L, f, col.light); g.rect(0, -depth, L, f, col.shade); g.shade(0, -f - depth * 0.18, L, depth * 0.18, 0.18); g.rect(0, -depth, L, depth, g.ink('obj'));
    if (o.stiffeners !== false && depth * g.px > 12) { var sp = o.spacing || depth * 1.6, c = g.ctx, i; c.beginPath(); for (i = sp; i < L - 0.01; i += sp) { c.moveTo(i, -f); c.lineTo(i, -depth + f); } g.paint({ stroke: col.shade, lw: 'fine' }); } }
  g.pop();
};
K.lattice = function (g, x0, y0, x1, y1, depth, o) { o = O(o); K.truss(g, [x0, y0], [x1, y1], depth, { type: 'x', color: o.color, bays: o.bays, member: o.member || depth * 0.07 }); };

/* ---- masonry forms ---- */
/* arch ring. cx = centre x, y = springing line, span = clear span, rise = clear rise; type round|segmental|pointed */
function archPts(cx, y, span, rise, type, n) {
  var pts = [], i, hs = span / 2;
  if (type === 'pointed') { var R = (hs * hs + rise * rise) / (2 * hs), a1 = Math.atan2(rise, R - hs); for (i = 0; i <= n; i++) { var u = i / n; if (u <= 0.5) { var a = Math.PI - a1 * (u * 2); pts.push([cx - hs + R + R * Math.cos(a), y + R * Math.sin(a)]); } else { var b = a1 * ((1 - u) * 2); pts.push([cx + hs - R + R * Math.cos(b), y + R * Math.sin(b)]); } } }
  else if (Math.abs(rise - hs) < 1e-6) { for (i = 0; i <= n; i++) { var t = Math.PI - Math.PI * i / n; pts.push([cx + hs * Math.cos(t), y + hs * Math.sin(t)]); } }
  else { var R2 = (hs * hs + rise * rise) / (2 * rise), cy = y + rise - R2, a0 = Math.atan2(y - cy, -hs), a2 = Math.atan2(y - cy, hs); if (rise > hs) { a0 = Math.PI + Math.asin((cy - y) / R2); a2 = -Math.asin((cy - y) / R2); } for (i = 0; i <= n; i++) { var tt = a0 + (a2 - a0) * i / n; pts.push([cx + R2 * Math.cos(tt), cy + R2 * Math.sin(tt)]); } }
  return pts;
}
K.archPts = archPts;
/* path of an arched opening (for clips / fills): rectangle legs of height `legs` below springing */
K.archPath = function (c, cx, y, span, rise, legs, type) { var p = archPts(cx, y, span, rise, type, 20), i; c.moveTo(cx - span / 2, y - (legs || 0)); for (i = 0; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.lineTo(cx + span / 2, y - (legs || 0)); c.closePath(); };
K.arch = function (g, cx, y, span, rise, o) {
  o = O(o); var th = o.thick == null ? Math.max(0.25, span * 0.09) : o.thick, type = o.type || 'round', nseg = 24, inn = archPts(cx, y, span, rise, type, nseg), out = archPts(cx, y, span + th * 2, rise + th, type, nseg), i, c = g.ctx;
  if (o.fill) { c.beginPath(); K.archPath(c, cx, y, span, rise, o.legs || 0, type); g.paint(o.fill); }
  c.beginPath(); for (i = 0; i <= nseg; i++) c[i ? 'lineTo' : 'moveTo'](out[i][0], out[i][1]); for (i = nseg; i >= 0; i--) c.lineTo(inn[i][0], inn[i][1]); c.closePath();
  if (o.cut) g.paint({ cut: o.cut }); else { var col = tri(o.color, 'stone'); g.paint({ fill: col.base, stroke: INK, lw: 'obj' });
    if (o.voussoirs !== false && th * g.px > 5) { var nv = o.voussoirs || Math.max(5, Math.round((span * 1.6) / 0.45) | 1); c.beginPath(); for (i = 1; i < nv; i++) { var u = i / nv * nseg, k = Math.floor(u), f = u - k, a = inn[k], b = inn[Math.min(nseg, k + 1)], a2 = out[k], b2 = out[Math.min(nseg, k + 1)]; c.moveTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); c.lineTo(a2[0] + (b2[0] - a2[0]) * f, a2[1] + (b2[1] - a2[1]) * f); } g.paint({ stroke: col.shade, lw: 'fine' }); if (o.keystone !== false) { var m = nseg / 2, ks = Math.max(1, Math.round(nseg / nv / 2)); g.poly([inn[m - ks], out[m - ks], out[m + ks], inn[m + ks]], { fill: col.light, stroke: INK, lw: 'fine' }); } } }
};
/* vaulted room: wall-coloured interior with an arched ceiling, drawn inside rect x,y,w,h (springing at y+h-rise) */
K.vault = function (g, x, y, w, h, o) {
  o = O(o); var rise = o.rise == null ? Math.min(w / 2, h * 0.5) : o.rise, type = o.type || (Math.abs(rise - w / 2) < 1e-6 ? 'round' : 'segmental'), wall = tri(o.wall, 'stone'), c = g.ctx;
  g.push(); c.beginPath(); K.archPath(c, x + w / 2, y + h - rise, w, rise, h - rise, type); c.clip();
  g.rect(x, y, w, h, wall.base);
  if (o.courses && g.px > 5) courses(g, x, y, w, h, o.courses, o.courses * 2.2, wall.shade, 'hair', 0);
  var p = archPts(x + w / 2, y + h - rise, w, rise, type, 20), q = archPts(x + w / 2, y + h - rise - Math.min(0.4, h * 0.12), w, rise, type, 20), i; c.beginPath(); for (i = 0; i <= 20; i++) c[i ? 'lineTo' : 'moveTo'](p[i][0], p[i][1]); for (i = 20; i >= 0; i--) c.lineTo(q[i][0], q[i][1]); c.closePath(); c.fillStyle = XS.SHADOW + '0.16)'; c.fill();
  g.shade(x, y, Math.min(0.3, w * 0.05), h, 0.09);
  if (o.floor) { g.rect(x, y, w, o.floorH || 0.08, tri(o.floor).base); }
  g.pop();
  if (o.outline !== false) { c.beginPath(); for (i = 0; i <= 20; i++) c[i ? 'lineTo' : 'moveTo'](p[i][0], p[i][1]); g.paint(g.ink(o.outline || 'cut')); }
};
/* classical / iron column standing on (x = centre, y = base) */
K.column = function (g, x, y, h, o) {
  o = O(o); var d = o.d || h / 8, order = o.order || 'doric', col = tri(o.color, order === 'iron' ? 'castIron' : 'travertine'), r = d / 2, c = g.ctx;
  var baseH = order === 'doric' || order === 'plain' ? 0 : d * 0.5, capH = order === 'corinthian' ? d * 1.15 : order === 'ionic' ? d * 0.55 : order === 'iron' ? d * 0.8 : d * 0.5;
  if (d * g.px < 2) { g.line(x, y, x, y + h, { stroke: col.shade, lw: Math.max(1, d * g.px) }); return; }
  var y0 = y + baseH, y1 = y + h - capH, rt = r * (order === 'iron' ? 0.8 : 0.84);
  g.poly([x - r, y0, x + r, y0, x + rt, y1, x - rt, y1], { fill: col.base, stroke: INK, lw: 'obj' });
  g.poly([x + r * 0.35, y0, x + r, y0, x + rt, y1, x + rt * 0.35, y1], { fill: col.shade, alpha: 0.45 });
  g.poly([x - r * 0.75, y0, x - r * 0.45, y0, x - rt * 0.45, y1, x - rt * 0.75, y1], { fill: col.light, alpha: 0.6 });
  if (o.flutes !== false && order !== 'plain' && order !== 'iron' && d * g.px > 14) { c.beginPath(); for (var i = -2; i <= 2; i++) { var u = Math.sin(i * 0.5); c.moveTo(x + r * u, y0); c.lineTo(x + rt * u, y1); } g.paint({ stroke: col.shade, lw: 'hair' }); }
  if (baseH) { g.rect(x - r * 1.35, y, r * 2.7, baseH * 0.45, { fill: col.base, stroke: INK, lw: 'fine' }); g.rrect(x - r * 1.2, y + baseH * 0.45, r * 2.4, baseH * 0.55, baseH * 0.25, { fill: col.base, stroke: INK, lw: 'fine' }); }
  var yc = y1;
  if (order === 'ionic') { g.rect(x - r * 1.25, yc, r * 2.5, capH * 0.55, { fill: col.base, stroke: INK, lw: 'fine' }); g.circle(x - r * 1.2, yc + capH * 0.3, capH * 0.36, { fill: col.base, stroke: INK, lw: 'fine' }); g.circle(x + r * 1.2, yc + capH * 0.3, capH * 0.36, { fill: col.base, stroke: INK, lw: 'fine' }); if (d * g.px > 20) { g.circle(x - r * 1.2, yc + capH * 0.3, capH * 0.15, g.ink('hair')); g.circle(x + r * 1.2, yc + capH * 0.3, capH * 0.15, g.ink('hair')); } g.rect(x - r * 1.3, yc + capH * 0.6, r * 2.6, capH * 0.4, { fill: col.base, stroke: INK, lw: 'fine' }); }
  else if (order === 'corinthian') { g.poly([x - rt, yc, x + rt, yc, x + r * 1.35, yc + capH * 0.85, x - r * 1.35, yc + capH * 0.85], { fill: col.base, stroke: INK, lw: 'fine' }); if (d * g.px > 16) { c.beginPath(); for (var k = -2; k <= 2; k++) { c.moveTo(x + k * r * 0.4, yc); c.quadraticCurveTo(x + k * r * 0.45, yc + capH * 0.5, x + k * r * 0.62, yc + capH * 0.45); c.moveTo(x + k * r * 0.5, yc + capH * 0.42); c.quadraticCurveTo(x + k * r * 0.55, yc + capH * 0.8, x + k * r * 0.72, yc + capH * 0.76); } g.paint({ stroke: col.shade, lw: 'fine' }); } g.rect(x - r * 1.4, yc + capH * 0.85, r * 2.8, capH * 0.15, { fill: col.base, stroke: INK, lw: 'fine' }); }
  else if (order === 'iron') { g.poly([x - rt, yc, x + rt, yc, x + r * 1.5, yc + capH, x - r * 1.5, yc + capH], { fill: col.base, stroke: INK, lw: 'fine' }); g.rect(x - r * 1.1, yc - d * 0.12, r * 2.2, d * 0.12, { fill: col.light, stroke: INK, lw: 'hair' }); }
  else { g.poly([x - rt, yc, x + rt, yc, x + r * 1.25, yc + capH * 0.5, x - r * 1.25, yc + capH * 0.5], { fill: col.base, stroke: INK, lw: 'fine' }); g.rect(x - r * 1.3, yc + capH * 0.5, r * 2.6, capH * 0.5, { fill: col.base, stroke: INK, lw: 'fine' }); }
};

/* ---- circulation ---- */
/* stairs from (x0,y0) to (x1,y1); walkers follow the straight line between the two points */
K.stairs = function (g, x0, y0, x1, y1, o) {
  o = O(o); var col = tri(o.color, 'timber'), dy = y1 - y0, dx = x1 - x0, n = o.steps || Math.max(2, Math.round(Math.abs(dy) / 0.19)), tw = dx / n, rh = dy / n, i, pts = [], th = o.thick || 0.22;
  if (Math.abs(rh) * g.px < 1.6) { var lo = Math.min(y0, y1); if (o.solid) g.poly([x0, y0, x1, y1, dy > 0 ? x1 : x0, lo], { fill: col.base, stroke: INK, lw: 'fine' }); else g.line(x0, y0, x1, y1, { stroke: col.shade, lwWorld: th, cap: 'butt' }); return; }
  pts.push(x0, y0);
  for (i = 0; i < n; i++) { var ty = y0 + (i + 0.5) * rh; pts.push(x0 + i * tw, ty, x0 + (i + 1) * tw, ty); }
  pts.push(x1, y1);
  if (o.solid) { var base = o.base == null ? Math.min(y0, y1) : o.base; pts.push(x1, base, x0, base); }
  else { var len = Math.hypot(dx, dy), ox = -dy / len * th * (dx > 0 ? -1 : 1), oy = dx / len * th * (dx > 0 ? -1 : 1); pts.push(x1 + ox, y1 + oy - Math.abs(rh) * 0.5, x0 + ox, y0 + oy - Math.abs(rh) * 0.5); }
  if (o.cut) g.poly(pts, { cut: o.cut }); else { g.poly(pts, { fill: col.base, stroke: INK, lw: 'obj' });
    if (g.px * Math.abs(rh) > 4) { var c = g.ctx; c.beginPath(); for (i = 0; i < n; i++) { var yy = y0 + (i + 0.5) * rh; c.moveTo(x0 + i * tw, yy); c.lineTo(x0 + (i + 1) * tw, yy); } g.paint({ stroke: col.light, lw: 'fine' }); } }
  if (o.rail) K.railing(g, x0, y0, x1, y1, typeof o.rail === 'object' ? o.rail : { color: o.railColor });
};
K.ladder = function (g, x, y0, y1, o) {
  o = O(o); var col = tri(o.color, 'darkSteel'), w = o.w || 0.42, x1 = o.x1 == null ? x : o.x1, rs = o.rung || 0.3, n = norm(x, y0, x1, y1), L = n[2], a = Math.atan2(n[1], n[0]);
  if (w * g.px < 2) { g.line(x, y0, x1, y1, { stroke: col.shade, lw: 1 }); return; }
  g.push().translate(x, y0).rotate(a); var c = g.ctx, i, sw = Math.max(0.035, w * 0.09);
  if (rs * g.px > 2.5) { c.beginPath(); for (i = rs * 0.7; i < L - 0.05; i += rs) { c.moveTo(i, -w / 2); c.lineTo(i, w / 2); } g.paint({ stroke: col.base, lwWorld: sw * 0.8, cap: 'butt' }); }
  K.bar(g, [[0, -w / 2], [L, -w / 2]], sw, col, { outline: 0.7, hi: false }); K.bar(g, [[0, w / 2], [L, w / 2]], sw, col, { outline: 0.7, hi: false });
  g.pop();
};
K.railing = function (g, x0, y0, x1, y1, o) {
  o = O(o); var col = tri(o.color, 'darkSteel'), h = o.h || 1.05, sp = o.posts || 1.4, n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / sp)), i, c = g.ctx, style = o.style || 'bar';
  if (h * g.px < 2.5) return;
  if (h * g.px < 7) { g.line(x0, y0 + h, x1, y1 + h, { stroke: col.base, lw: 1 }); return; }
  c.beginPath();
  if (style === 'baluster' && sp * g.px > 30) { var nb = n * 6; for (i = 0; i <= nb; i++) { var u = i / nb, bx = x0 + (x1 - x0) * u, by = y0 + (y1 - y0) * u; c.moveTo(bx, by); c.lineTo(bx, by + h); } g.paint({ stroke: col.base, lw: 'fine' }); c.beginPath(); }
  for (i = 0; i <= n; i++) { var u2 = i / n, px = x0 + (x1 - x0) * u2, py = y0 + (y1 - y0) * u2; c.moveTo(px, py); c.lineTo(px, py + h); }
  if (style === 'bar') { var rails = o.rails || 2; for (i = 1; i < rails; i++) { c.moveTo(x0, y0 + h * i / rails); c.lineTo(x1, y1 + h * i / rails); } }
  if (style === 'chain') { for (i = 0; i < n; i++) { var ax = x0 + (x1 - x0) * i / n, ay = y0 + (y1 - y0) * i / n + h, bx2 = x0 + (x1 - x0) * (i + 1) / n, by2 = y0 + (y1 - y0) * (i + 1) / n + h; c.moveTo(ax, ay); c.quadraticCurveTo((ax + bx2) / 2, (ay + by2) / 2 - h * 0.35, bx2, by2); } }
  g.paint({ stroke: col.base, lw: 'obj' });
  if (style === 'mesh') { g.poly([x0, y0 + 0.08, x1, y1 + 0.08, x1, y1 + h, x0, y0 + h], { fill: col.base, alpha: 0.22 }); }
  if (style !== 'chain') g.line(x0, y0 + h, x1, y1 + h, { stroke: o.top ? tri(o.top).base : col.base, lw: 2 * g.inkScale });
};
K.door = function (g, x, y, w, h, o) {
  o = O(o); var col = tri(o.color, 'timberDark'), type = o.type || 'panel', open = o.open || 0, c = g.ctx, fr = o.frame === false ? 0 : Math.min(0.08, w * 0.08);
  if (h * g.px < 3) { g.rect(x, y, w, h, col.shade); return; }
  if (type === 'watertight') { g.rrect(x - 0.06, y - 0.06, w + 0.12, h + 0.12, w * 0.3, { fill: tri(o.frameColor, 'darkSteel').base, stroke: INK, lw: 'obj' }); g.rrect(x, y, w, h, w * 0.25, { fill: open > 0.05 ? XS.col.shade(col.base, -0.6) : col.base, stroke: INK, lw: 'fine' }); if (open > 0.05) g.rrect(x, y, w * (1 - 0.8 * open), h, w * 0.2, { fill: col.base, stroke: INK, lw: 'fine' }); if (h * g.px > 24) { g.circle(x + w * (1 - 0.8 * open) * 0.5, y + h * 0.5, w * 0.16, { stroke: col.light, lw: 'obj' }); var dg = [x + 0.03, y + h * 0.25, x + 0.03, y + h * 0.75]; g.dots(dg, 0.03, INK); } return; }
  if (type === 'sliding') { g.rect(x, y, w, h, { fill: XS.col.shade(col.base, -0.55), stroke: INK, lw: 'obj' }); var lw2 = w / 2 * (1 - open); g.rect(x, y, lw2, h, { fill: col.base, stroke: INK, lw: 'fine' }); g.rect(x + w - lw2, y, lw2, h, { fill: col.base, stroke: INK, lw: 'fine' }); return; }
  function shape() { c.beginPath(); if (o.arch) { K.archPath(c, x + w / 2, y + h - w / 2, w, w / 2, h - w / 2, 'round'); } else c.rect(x, y, w, h); }
  if (fr) { c.beginPath(); if (o.arch) K.archPath(c, x + w / 2, y + h - w / 2, w + fr * 2, w / 2 + fr, h - w / 2, 'round'); else c.rect(x - fr, y, w + fr * 2, h + fr); g.paint({ fill: tri(o.frameColor || col.shade).base, stroke: INK, lw: 'fine' }); }
  shape(); g.paint({ fill: open > 0.05 || type === 'bars' || type === 'open' ? (o.dark || XS.col.shade(col.base, -0.62)) : col.base, stroke: INK, lw: 'obj' });
  if (type === 'open') return;
  if (type === 'bars') { c.beginPath(); for (var bx = x + 0.12; bx < x + w - 0.02; bx += 0.12) { c.moveTo(bx, y); c.lineTo(bx, y + h); } c.moveTo(x, y + h * 0.5); c.lineTo(x + w, y + h * 0.5); g.paint({ stroke: tri(o.color, 'iron').base, lw: 'obj' }); return; }
  var lw = w * (1 - 0.82 * open);
  if (open > 0.05) { g.push(); shape(); c.clip(); g.rect(x, y, lw, h, { fill: col.base, stroke: INK, lw: 'fine' }); g.pop(); }
  if (h * g.px > 22) {
    g.push(); shape(); c.clip();
    if (type === 'plank') { c.beginPath(); for (var px = x + lw / 5; px < x + lw - 0.01; px += lw / 5) { c.moveTo(px, y); c.lineTo(px, y + h); } g.paint({ stroke: col.shade, lw: 'fine' }); g.rect(x, y + h * 0.2, lw, 0.07, tri('iron').base); g.rect(x, y + h * 0.7, lw, 0.07, tri('iron').base); }
    else { var m = lw * 0.14; g.rect(x + m, y + h * 0.08, lw - 2 * m, h * 0.36, { stroke: col.shade, lw: 'fine' }); g.rect(x + m, y + h * 0.5, lw - 2 * m, h * 0.4, o.glazed ? { fill: tri('glass').base, stroke: col.shade, lw: 'fine' } : { stroke: col.shade, lw: 'fine' }); }
    g.pop(); g.circle(x + lw - Math.min(0.1, lw * 0.15), y + h * 0.46, 0.035, { fill: tri(o.knob, 'brass').base, stroke: INK, lw: 'hair' });
  }
};
K.window = function (g, x, y, w, h, o) {
  o = O(o); var type = o.type || 'sash', fr = tri(o.frame, type === 'porthole' ? 'brass' : 'white'), glass = o.lit ? tri('lampGlow') : tri(o.glass, 'glass'), c = g.ctx;
  if (h * g.px < 2.5) { g.rect(x, y, w, h, glass.base); return; }
  if (type === 'porthole') { var r = Math.min(w, h) / 2; g.circle(x + w / 2, y + h / 2, r, { fill: fr.base, stroke: INK, lw: 'obj' }); g.circle(x + w / 2, y + h / 2, r * 0.72, { fill: glass.base, stroke: INK, lw: 'fine' }); if (r * g.px > 6) g.arc(x + w / 2, y + h / 2, r * 0.5, 1.7, 2.9, { stroke: glass.light, lw: 'obj' }); return; }
  if (type === 'slit') { g.rect(x, y, w, h, { fill: o.dark || '#2a2d3e', stroke: INK, lw: 'fine' }); return; }
  function shape(c2, ins) { if (type === 'arch' || type === 'lancet') { var rise = type === 'lancet' ? (w - 2 * ins) * 0.9 : (w - 2 * ins) / 2; K.archPath(c2, x + w / 2, y + h - ins - rise, w - 2 * ins, rise, h - 2 * ins - rise, type === 'lancet' ? 'pointed' : 'round'); } else c2.rect(x + ins, y + ins, w - 2 * ins, h - 2 * ins); }
  c.beginPath(); shape(c, 0); g.paint({ fill: fr.base, stroke: INK, lw: 'obj' });
  var ins = Math.min(0.07, w * 0.1); c.beginPath(); shape(c, ins); g.paint({ fill: glass.base, stroke: INK, lw: 'fine' });
  if (h * g.px > 12) { g.push(); c.beginPath(); shape(c, ins); c.clip(); if (!o.lit) g.lightPoly([x + w * 0.15, y, x + w * 0.4, y, x + w * 0.9, y + h, x + w * 0.65, y + h], 0.28);
    var nx = o.cols || (type === 'grid' ? Math.max(2, Math.round(w / 0.4)) : 2), ny = o.rows || (type === 'grid' ? Math.max(2, Math.round(h / 0.4)) : 2), i; c.beginPath(); for (i = 1; i < nx; i++) { c.moveTo(x + w * i / nx, y); c.lineTo(x + w * i / nx, y + h); } for (i = 1; i < ny; i++) { c.moveTo(x, y + h * i / ny); c.lineTo(x + w, y + h * i / ny); } g.paint({ stroke: fr.base, lw: type === 'sash' ? 'obj' : 'fine' }); g.pop(); }
  if (o.sill !== false && type !== 'grid' && h * g.px > 14) g.rect(x - 0.06, y - 0.07, w + 0.12, 0.07, { fill: fr.base, stroke: INK, lw: 'fine' });
};
K.hatch = function (g, x, y, w, o) { o = O(o); var col = tri(o.color, 'darkSteel'), op = o.open || 0; g.rect(x, y - 0.06, w, 0.06, { fill: XS.col.shade(col.base, -0.5) }); g.push().translate(x, y).rotate(op * 1.75); g.rect(0, 0, w, 0.07, { fill: col.base, stroke: INK, lw: 'fine' }); if (w * g.px > 20) g.rect(w * 0.42, 0.07, w * 0.16, 0.05, { stroke: INK, lw: 'fine' }); g.pop(); if (o.coaming !== false) { g.rect(x - 0.05, y, 0.05, 0.14, { fill: col.shade, stroke: INK, lw: 'hair' }); g.rect(x + w, y, 0.05, 0.14, { fill: col.shade, stroke: INK, lw: 'hair' }); } };

/* ---- pipes, ducts, cables ---- */
K.pipe = function (g, pts, dia, o) {
  o = O(o); var col = tri(o.color, 'steel'); K.bar(g, pts, dia, col, { join: o.join || 'round', outline: o.outline });
  if (o.flanges && dia * g.px > 5) { var i, fw = dia * 1.5, ft = Math.max(0.03, dia * 0.22), every = o.every || 0, n = pts.length;
    for (i = 0; i < n - 1; i++) { var a = pts[i], b = pts[i + 1], d = norm(a[0], a[1], b[0], b[1]), ang = Math.atan2(d[1], d[0]), list = [0.02, d[2] - 0.02 - ft], s; if (every) for (s = every; s < d[2] - every * 0.5; s += every) list.push(s);
      g.push().translate(a[0], a[1]).rotate(ang); for (s = 0; s < list.length; s++) g.rect(list[s], -fw / 2, ft, fw, { fill: col.shade, stroke: INK, lw: 'hair' }); g.pop(); } }
  if (o.lagging && dia * g.px > 8) g.polyline(pts, { stroke: 'rgba(255,255,255,0.5)', lwWorld: dia * 0.9, dash: [dia * 0.15, dia * 1.2], dashWorld: true, cap: 'butt' });
};
/* animated flow marks along a polyline; speed m/s (negative = reverse) */
K.pipeFlow = function (g, pts, o) { o = O(o); var size = o.size || 0.05, d = o.dash || size * 4, gap = o.gap || d * 1.6; if (size * g.px < 0.5 || (d + gap) * g.px < 3) return; g.polyline(pts, { stroke: o.color || '#ffffff', lwWorld: size, minLw: 0.8, dash: [d, gap], dashWorld: true, dashOffset: -((g.t * (o.speed == null ? 1 : o.speed)) % (d + gap)), cap: 'butt', alpha: o.alpha == null ? 0.85 : o.alpha }); };
K.duct = function (g, pts, w, o) { o = O(o); var col = tri(o.color, 'zinc'); K.bar(g, pts, w, col, { join: 'miter', hi: false }); if (w * g.px > 6) { g.polyline(pts, { stroke: col.shade, lwWorld: w, dash: [0.03, o.seam || 1.2], dashWorld: true, cap: 'butt', join: 'miter' }); } };
/* catenary sample points between p0 and p1 with mid sag (m) */
K.catenary = function (p0, p1, sag, n) { n = n || 16; var pts = [], i; for (i = 0; i <= n; i++) { var u = i / n; pts.push([p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u - sag * 4 * u * (1 - u)]); } return pts; };
K.cable = function (g, p0, p1, sag, o) { o = O(o); var st = { stroke: tri(o.color, 'black').base, lw: o.lw || 'fine' }; if (o.dia) { st.lwWorld = o.dia; st.lw = undefined; } if (!sag) g.line(p0[0], p0[1], p1[0], p1[1], st); else g.quad(p0[0], p0[1], (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 - sag * 2, p1[0], p1[1], st); };
K.chain = function (g, p0, p1, o) {
  o = O(o); var col = tri(o.color, 'iron'), link = o.link || 0.16, pts = o.sag ? K.catenary(p0, p1, o.sag, 14) : [p0, p1];
  if (link * g.px < 5) { g.polyline(pts, { stroke: col.base, lw: Math.max(1, link * 0.5 * g.px), dash: [2, 1.5] }); return; }
  var L = XS.pathLen(pts), n = Math.max(1, Math.round(L / (link * 0.8))), i, q = [0, 0, 0], c = g.ctx;
  for (i = 0; i < n; i++) { XS.along(pts, (i + 0.5) * L / n, q); c.beginPath(); c.ellipse(q[0], q[1], link / 2, i % 2 ? link * 0.12 : link * 0.3, q[2], 0, TAU); g.paint({ stroke: col.base, lwWorld: link * 0.16 }); }
};
K.rope = function (g, pts, o) { o = O(o); var col = tri(o.color, 'rope'), d = o.dia || 0.04; if (d * g.px < 1.5) { g.polyline(pts, { stroke: col.shade, lw: Math.max(0.7, d * g.px) }); return; } K.bar(g, pts, d, col, { outline: 0.6, hi: false, cap: 'round' }); if (d * g.px > 4) g.polyline(pts, { stroke: col.shade, lwWorld: d, dash: [d * 0.25, d * 0.9], dashWorld: true, cap: 'butt' }); };

/* ---- context ---- */
/* banded flat sky filling the view. o: {top, bottom, y0 (horizon), y1 (height of top colour), bands} */
K.sky = function (g, view, o) {
  o = O(o); var top = tri(o.top, 'skyDeep').base, bot = tri(o.bottom, 'sky').base, y0 = o.y0 || 0, y1 = o.y1 || (y0 + 120), n = o.bands || 7, i, x = view.x0 - 1, w = view.x1 - view.x0 + 2, c = g.ctx;
  if (!XS.style.on || o.flat || g.measuring) { g.rect(x, y1, w, Math.max(0, view.y1 - y1) + 1, top); if (view.y0 < y0) g.rect(x, view.y0 - 1, w, y0 - view.y0 + 1, bot);
    for (i = 0; i < n; i++) { var ya = y0 + (y1 - y0) * i / n, yb = y0 + (y1 - y0) * (i + 1) / n; if (yb < view.y0 || ya > view.y1) continue; g.rect(x, ya, w, yb - ya + 0.02, XS.col.mix(bot, top, (i + 0.5) / n)); } return; }
  /* style pass: one graded wash, palest at the horizon, with a few soft blooms where the wet wash dried unevenly */
  var gr = c.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, bot); gr.addColorStop(0.5, XS.col.mix(bot, top, 0.56)); gr.addColorStop(1, top);
  c.fillStyle = gr; c.fillRect(x, view.y0 - 1, w, view.y1 - view.y0 + 2);
  if (o.blooms !== false) { var cell = Math.max(40, (y1 - y0) * 0.9), raw = g.raw, ga = raw.globalAlpha, ix, iy, lum = top.charAt(0) === '#' && top.length > 6 ? (parseInt(top.substr(1, 2), 16) * 3 + parseInt(top.substr(3, 2), 16) * 6 + parseInt(top.substr(5, 2), 16)) / 10 : 150;
    for (ix = Math.floor(view.x0 / cell) - 1; ix * cell < view.x1 + cell; ix++) for (iy = Math.floor(Math.max(view.y0, y0 - cell) / cell) - 1; iy * cell < Math.min(view.y1, y1 + cell * 2) + cell; iy++) {
      var h1 = hash(ix * 3 + 1, iy * 7 + 5), h2 = hash(ix * 5 + 2, iy * 11 + 3), h3 = hash(ix + 9, iy + 4), bx = (ix + h1) * cell, by = (iy + h2) * cell, rx = cell * (0.5 + h3 * 0.7), ry = rx * (0.22 + h1 * 0.2);
      raw.save(); raw.translate(bx, by); raw.scale(1, ry / rx); var rg = raw.createRadialGradient(0, 0, rx * 0.15, 0, 0, rx), light = h3 > 0.42;
      rg.addColorStop(0, light ? 'rgba(250,244,226,' + (lum > 90 ? 0.2 : 0.07) + ')' : 'rgba(70,84,120,0.1)'); rg.addColorStop(1, light ? 'rgba(250,244,226,0)' : 'rgba(70,84,120,0)');
      raw.fillStyle = rg; raw.fillRect(-rx, -rx, rx * 2, rx * 2); raw.restore(); }
    raw.globalAlpha = ga; }
};
K.stars = function (g, view, o) { o = O(o); if (g.bgPass && XS.rt && XS.rt.bgLater && !o._later) { var o2 = {}, kk, al = g.ctx.globalAlpha; for (kk in o) o2[kk] = o[kk]; o2._later = true; XS.rt.bgLater.push(function (g2) { g2.ctx.globalAlpha = al; K.stars(g2, g2.view, o2); }); return; } var n = o.n || 220, seed = o.seed || 11, i, c = g.ctx, cell = o.cell || 400; c.fillStyle = o.color || '#f4f1e8'; c.beginPath(); var cx0 = Math.floor(view.x0 / cell), cx1 = Math.floor(view.x1 / cell), cy0 = Math.floor(view.y0 / cell), cy1 = Math.floor(view.y1 / cell), per = Math.max(2, Math.round(n / Math.max(1, (cx1 - cx0 + 1) * (cy1 - cy0 + 1)))); for (var ix = cx0; ix <= cx1; ix++) for (var iy = cy0; iy <= cy1; iy++) for (i = 0; i < per; i++) { var h1 = hash(ix * 7919 + i, iy * 104729 + seed), h2 = hash(ix * 31 + i * 17, iy * 57 + seed + 1), r = (0.5 + hash(i, ix + iy) * 1.1) / g.px, sx = (ix + h1) * cell, sy = (iy + h2) * cell; c.moveTo(sx + r, sy); c.arc(sx, sy, r, 0, TAU); } c.fill(); };
/* ground strata across the view: layers [{to: yBottom, cut|fill, line}] from surface y downward; o.x0/x1 limit */
K.ground = function (g, view, y, layers, o) {
  o = O(o); var x0 = o.x0 == null ? view.x0 - 1 : o.x0, x1 = o.x1 == null ? view.x1 + 1 : o.x1, top = y, i;
  for (i = 0; i < layers.length; i++) { var l = layers[i], bot = l.to == null ? Math.min(view.y0 - 1, top - 1) : l.to; if (!(top < view.y0 || bot > view.y1)) { g.rect(x0, bot, x1 - x0, top - bot, l.cut ? { cut: l.cut, stroke: false } : (l.fill || tri('earth').base)); if (l.line !== false) g.line(x0, top, x1, top, i === 0 ? g.ink('cut') : { stroke: INK, lw: 'fine', alpha: 0.6 }); } top = bot; }
};
K.chimney = function (g, x, y, w, h, o) {
  o = O(o); var col = tri(o.color, 'brick'), tw = w * (o.taper == null ? 0.7 : o.taper), c = g.ctx;
  g.push(); c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.lineTo(x + tw / 2, y + h); c.lineTo(x - tw / 2, y + h); c.closePath(); c.clip();
  if (o.brick === false) g.rect(x - w / 2, y, w, h, col.base); else K.bricks(g, x - w / 2, y, w, h, { color: col });
  g.shade(x + w * 0.12, y, w / 2, h, 0.2); g.light(x - w * 0.36, y, w * 0.1, h, 0.25);
  if (o.bands) { for (var i = 1; i <= o.bands; i++) g.rect(x - w / 2, y + h * i / (o.bands + 1), w, Math.max(0.08, w * 0.05), tri(o.bandColor, 'iron').base); }
  g.pop(); g.poly([x - w / 2, y, x + w / 2, y, x + tw / 2, y + h, x - tw / 2, y + h], g.ink('obj'));
  if (o.cap !== false) { var ch = Math.max(0.15, w * 0.18); g.rect(x - tw / 2 - w * 0.06, y + h - ch, tw + w * 0.12, ch, { fill: col.shade, stroke: INK, lw: 'obj' }); }
};
/* railway track in side elevation; y = top of rail */
K.track = function (g, x0, x1, y, o) {
  o = O(o); var rh = o.rail || 0.16, sl = o.sleeper || 0.65, c = g.ctx, a = g.visX0(x0), b = g.visX1(x1), i; if (b <= a) return;
  if (o.ballast !== false) g.poly([x0 - 0.3, y - rh - 0.45, x1 + 0.3, y - rh - 0.45, x1, y - rh - 0.1, x0, y - rh - 0.1], { fill: tri(o.ballastColor, 'gravel').base });
  if (sl * g.px > 4) { c.beginPath(); for (i = x0 + Math.ceil((a - x0) / sl) * sl; i < b; i += sl) c.rect(i - 0.12, y - rh - 0.14, 0.24, 0.14); g.paint({ fill: tri(o.sleeperColor, 'timberDark').base, stroke: INK, lw: 'hair' }); }
  g.rect(x0, y - rh, x1 - x0, rh, { fill: tri(o.color, 'darkSteel').base }); g.line(x0, y, x1, y, { stroke: INK, lw: 'obj' });
  if (rh * g.px > 3) g.line(x0, y - rh * 0.3, x1, y - rh * 0.3, { stroke: tri('steel').light, lw: 'hair' });
  if (o.thirdRail) { g.rect(x0, y - rh + 0.02, x1 - x0, 0.09, tri('rust').base); }
};
K.sign = function (g, x, y, w, h, text, o) { o = O(o); g.rect(x, y, w, h, { fill: tri(o.color, 'navy').base, stroke: o.border || INK, lw: 'fine' }); g.text(text, x + w / 2, y + h / 2, { fit: w * 0.9, size: o.size || h * 0.55, fill: o.text || '#f4f1e8', font: o.font || 'display', minPx: 4.5, weight: 700 }); };
})();

/* Living Cutaways engine — kit B: machinery */
(function () {
'use strict';
var XS = window.XS, M = XS.mat, INK = XS.INK, TAU = XS.TAU, clamp = XS.clamp, hash = XS.hash, K = XS.kit, tri = XS.tri;
function O(o) { return o || EMPTY; } var EMPTY = {};
var FINE = { stroke: INK, lw: 'fine' }, HAIR = { stroke: INK, lw: 'hair' };
function F(col, w) { return { fill: col, stroke: INK, lw: w || 'obj' }; }

K.pulley = function (g, cx, cy, r, angle, o) {
  o = O(o); var col = tri(o.color, 'iron'); g.circle(cx, cy, r, F(col.base));
  if (r * g.px > 4) { g.circle(cx, cy, r * 0.8, { stroke: col.shade, lw: 'fine' }); var c = g.ctx, i, n = o.spokes || 4; c.beginPath(); for (i = 0; i < n; i++) { var a = (angle || 0) + i * TAU / n; c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78); } g.paint({ stroke: col.shade, lw: 'obj' }); g.circle(cx, cy, r * 0.22, F(col.light, 'fine')); }
};
/* spur gear: r = pitch radius; tooth centred at `angle` */
K.gear = function (g, cx, cy, r, teeth, angle, o) {
  o = O(o); var col = tri(o.color, 'iron'), m = 2 * r / teeth, ro = r + m, ri = r - 1.25 * m, c = g.ctx, i, a = angle || 0, pitch = TAU / teeth;
  if (pitch * r * g.px < 2.2) { g.circle(cx, cy, r, { fill: col.base, stroke: INK, lw: 'obj' }); if (r * g.px > 4) g.circle(cx, cy, ro, { stroke: INK, lw: 'fine', dash: [1.5, 1.5] }); }
  else { c.beginPath(); for (i = 0; i < teeth; i++) { var t = a + i * pitch; pt(t - pitch * 0.5, ri, i === 0); pt(t - pitch * 0.27, ri); pt(t - pitch * 0.14, ro); pt(t + pitch * 0.14, ro); pt(t + pitch * 0.27, ri); } c.closePath();
    var ns = o.spokes || 0, rh = o.hub || r * 0.22, rw = ri * 0.82;
    if (ns && r * g.px > 9) { var sw = (o.spokeW || 0.5) / ns * TAU * 0.5; for (i = 0; i < ns; i++) { var s0 = a + i * TAU / ns + sw, s1 = a + (i + 1) * TAU / ns - sw, hw = Math.min(0.9, sw * rw / (rh * 1.5)); c.moveTo(cx + Math.cos(s0) * rw, cy + Math.sin(s0) * rw); c.arc(cx, cy, rw, s0, s1, false); c.arc(cx, cy, rh * 1.5, s1 - (hw - sw) * 0.6, s0 + (hw - sw) * 0.6, true); c.closePath(); } }
    c.fillStyle = col.base; c.fill('evenodd'); c.strokeStyle = INK; c.lineWidth = g.lw(FINE) * 1.3; c.stroke(); }
  if (r * g.px > 6) { g.circle(cx, cy, o.hub || r * 0.22, F(col.light, 'fine')); g.circle(cx, cy, (o.hub || r * 0.22) * 0.45, F(col.shade, 'hair')); if (r * g.px > 20) g.line(cx, cy, cx + Math.cos(a) * (o.hub || r * 0.22), cy + Math.sin(a) * (o.hub || r * 0.22), HAIR); }
  function pt(t, rad, first) { var X = cx + Math.cos(t) * rad, Y = cy + Math.sin(t) * rad; if (first) c.moveTo(X, Y); else c.lineTo(X, Y); }
};
/* angle for gear B (teethB) meshing with gear A (angleA, teethA) when B's centre lies at direction `dir` (radians) from A's centre */
K.meshAngle = function (angleA, teethA, teethB, dir) { return dir + Math.PI - Math.PI / teethB + (dir - angleA) * teethA / teethB; };
/* centre + radius of gear B meshing with A: returns {x,y,r} */
K.meshPos = function (ax, ay, ra, teethA, teethB, dir) { var rb = ra * teethB / teethA; return { x: ax + Math.cos(dir) * (ra + rb), y: ay + Math.sin(dir) * (ra + rb), r: rb }; };
K.wheel = function (g, cx, cy, r, angle, o) {
  o = O(o); var col = tri(o.color, 'timberDark'), n = o.spokes == null ? 8 : o.spokes, rim = o.rim || r * 0.12, c = g.ctx, i;
  if (r * g.px < 2.5) { g.circle(cx, cy, r, col.shade); return; }
  if (o.tyre) g.circle(cx, cy, r, F(tri(o.tyre).base));
  var rr = o.tyre ? r - (o.tyreW || r * 0.16) : r;
  if (o.solid) { g.circle(cx, cy, rr, F(col.base)); }
  else { c.beginPath(); c.arc(cx, cy, rr - rim / 2, 0, TAU); c.strokeStyle = INK; c.lineWidth = rim + 2 * g.inkScale / g.px; c.stroke(); c.strokeStyle = col.base; c.lineWidth = rim; c.stroke();
    if (r * g.px > 5) { c.beginPath(); for (i = 0; i < n; i++) { var a = (angle || 0) + i * TAU / n; c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * (rr - rim), cy + Math.sin(a) * (rr - rim)); } g.paint({ stroke: col.shade, lwWorld: Math.max(o.spokeW || r * 0.06, 1 / g.px), cap: 'butt' }); } }
  g.circle(cx, cy, o.hub || r * 0.16, F(o.hubColor ? tri(o.hubColor).base : col.light, 'fine'));
  if (o.solid && r * g.px > 8) { var a2 = angle || 0; g.dots([cx + Math.cos(a2) * r * 0.55, cy + Math.sin(a2) * r * 0.55, cx - Math.cos(a2) * r * 0.55, cy - Math.sin(a2) * r * 0.55, cx - Math.sin(a2) * r * 0.55, cy + Math.cos(a2) * r * 0.55, cx + Math.sin(a2) * r * 0.55, cy - Math.cos(a2) * r * 0.55], r * 0.07, col.shade); }
};
K.flywheel = function (g, cx, cy, r, angle, o) { o = O(o); K.wheel(g, cx, cy, r, angle, { color: o.color || 'castIron', spokes: o.spokes || 6, rim: o.rim || r * 0.2, hub: o.hub || r * 0.2, spokeW: r * 0.09, hubColor: o.hubColor || 'steel' }); if (r * g.px > 30) g.arc(cx, cy, r * 0.97, 1.9, 2.8, { stroke: tri(o.color, 'castIron').light, lw: 'obj' }); };
/* slider-crank solver. axis = direction (radians) of the slider line through the crank centre. */
K.crank = function (cx, cy, r, angle, rod, axis, out) {
  out = out || {}; axis = axis || 0; var rel = angle - axis, s = r * Math.cos(rel) + Math.sqrt(Math.max(0, rod * rod - r * r * Math.sin(rel) * Math.sin(rel)));
  out.px = cx + r * Math.cos(angle); out.py = cy + r * Math.sin(angle); out.x = cx + s * Math.cos(axis); out.y = cy + s * Math.sin(axis); out.s = s; out.frac = (s - (rod - r)) / (2 * r); return out;
};
/* connecting rod between two pins */
K.conrod = function (g, x0, y0, x1, y1, o) { o = O(o); var col = tri(o.color, 'steel'), w = o.w || 0.12; K.bar(g, [[x0, y0], [x1, y1]], w, col, { cap: 'round' }); if (w * g.px > 3) { g.circle(x0, y0, w * 0.85, F(col.base, 'fine')); g.circle(x1, y1, w * 0.85, F(col.base, 'fine')); g.circle(x0, y0, w * 0.35, F(tri('brass').base, 'hair')); g.circle(x1, y1, w * 0.35, F(tri('brass').base, 'hair')); } };
/* cutaway cylinder: (x,y)=centre of the closed end, bore runs `len` along `angle`. piston 0..1 = position along the stroke; rod continues to rodLen beyond piston */
K.cylinder = function (g, x, y, len, dia, o) {
  o = O(o); var col = tri(o.color, 'castIron'), wt = o.wall || dia * 0.12, p = clamp(o.piston == null ? 0.5 : o.piston, 0, 1), pt = o.pistonT || dia * 0.22, travel = len - pt - wt * 0.4, pxp = wt * 0.2 + p * travel;
  g.push().translate(x, y).rotate(o.angle || 0);
  g.rect(0, -dia / 2, len, dia, { fill: o.bore || '#e8e2d0' });
  if (o.steam !== false) { var side = o.side == null ? 1 : o.side; if (side > 0) g.rect(0, -dia / 2, pxp, dia, { fill: tri(o.steamColor, 'white').base, alpha: 0.75 }); else g.rect(pxp + pt, -dia / 2, len - pxp - pt, dia, { fill: tri(o.steamColor, 'white').base, alpha: 0.75 }); }
  var rl = o.rodTo != null ? o.rodTo - pxp - pt : (o.rod == null ? len : o.rod); K.bar(g, [[pxp + pt, 0], [pxp + pt + rl, 0]], o.rodW || dia * 0.14, 'steel', { outline: 0.8 });
  g.rect(pxp, -dia / 2, pt, dia, F(tri(o.pistonColor, 'steel').base, 'fine')); if (dia * g.px > 14) { g.line(pxp + pt * 0.3, -dia / 2, pxp + pt * 0.3, dia / 2, HAIR); g.line(pxp + pt * 0.7, -dia / 2, pxp + pt * 0.7, dia / 2, HAIR); }
  g.rect(-wt, -dia / 2 - wt, len + wt * 2, wt, { cut: o.cut || 'iron', lw: 'obj' }); g.rect(-wt, dia / 2, len + wt * 2, wt, { cut: o.cut || 'iron', lw: 'obj' }); g.rect(-wt, -dia / 2, wt, dia, { cut: o.cut || 'iron', lw: 'obj' });
  g.rect(len, -dia / 2, wt, dia / 2 - dia * 0.1, { cut: o.cut || 'iron', lw: 'obj' }); g.rect(len, dia * 0.1, wt, dia / 2 - dia * 0.1, { cut: o.cut || 'iron', lw: 'obj' });
  g.pop();
};
K.valve = function (g, x, y, size, o) {
  o = O(o); var col = tri(o.color, 'brass'), s = size || 0.3, a = o.angle || 0;
  if (s * g.px < 3) { g.circle(x, y, s * 0.4, col.base); return; }
  g.push().translate(x, y).rotate(o.rot || 0);
  g.poly([-s * 0.5, -s * 0.3, -s * 0.5, s * 0.3, s * 0.5, -s * 0.3, s * 0.5, s * 0.3], F(col.base, 'fine'));
  g.rect(-s * 0.07, 0, s * 0.14, s * 0.7, F(col.shade, 'hair'));
  if (o.type === 'lever') { g.push().translate(0, s * 0.7).rotate(a); g.rect(-s * 0.1, -s * 0.05, s * 1.1, s * 0.1, F(tri(o.handle, 'red').base, 'fine')); g.pop(); }
  else { var hw = s * 0.55; g.ellipse(0, s * 0.72, hw, s * 0.1, F(tri(o.handle, 'red').base, 'fine')); if (s * g.px > 10) { var u = Math.cos(a) * hw, v = Math.cos(a + 2.1) * hw; g.line(0, s * 0.72, u, s * 0.72, FINE); g.line(0, s * 0.72, v, s * 0.72, FINE); } }
  g.pop();
};
/* tank with liquid level. round: 'h' (horizontal capsule) | 'v' (vertical capsule) | undefined (flat) */
K.tank = function (g, x, y, w, h, o) {
  o = O(o); var col = tri(o.color, 'steel'), c = g.ctx, r = o.round === 'h' ? h / 2 : o.round === 'v' ? w / 2 : (o.r || 0), lev = o.level;
  function shape() { c.beginPath(); if (r > 0) { var rr = Math.min(r, w / 2, h / 2); c.moveTo(x + rr, y); c.lineTo(x + w - rr, y); c.arcTo(x + w, y, x + w, y + rr, rr); c.lineTo(x + w, y + h - rr); c.arcTo(x + w, y + h, x + w - rr, y + h, rr); c.lineTo(x + rr, y + h); c.arcTo(x, y + h, x, y + h - rr, rr); c.lineTo(x, y + rr); c.arcTo(x, y, x + rr, y, rr); c.closePath(); } else c.rect(x, y, w, h); }
  shape(); g.paint(lev != null ? (o.inside || '#e9e4d4') : col.base);
  g.push(); shape(); c.clip();
  if (lev != null) { var ly = y + h * clamp(lev, 0, 1), liq = tri(o.liquid, 'water'); if (o.slosh && w * g.px > 20) { c.beginPath(); c.moveTo(x, y); for (var i = 0; i <= 12; i++) c.lineTo(x + w * i / 12, ly + Math.sin(g.t * 2 + i * 1.1) * (o.slosh === true ? 0.03 : o.slosh)); c.lineTo(x + w, y); c.closePath(); g.paint(liq.base); } else g.rect(x, y, w, ly - y, liq.base); g.rect(x, ly - Math.min(0.06, h * 0.03), w, Math.min(0.06, h * 0.03), liq.light); g.shade(x + w * 0.7, y, w * 0.3, h, 0.1); }
  else { g.shade(x, y, w, h * 0.3, 0.2); g.light(x, y + h * 0.68, w, h * 0.1, 0.35); if (o.bands && h * g.px > 10) { c.beginPath(); for (var b = 1; b <= o.bands; b++) { var bx = x + w * b / (o.bands + 1); c.moveTo(bx, y); c.lineTo(bx, y + h); } g.paint({ stroke: col.shade, lw: 'obj' }); } }
  g.pop(); shape(); g.paint(lev != null ? { cut: o.cut, stroke: INK, lw: 'cut' } : g.ink('obj'));
  if (o.legs) { g.rect(x + w * 0.15, y - o.legs, w * 0.06, o.legs, F(col.shade, 'fine')); g.rect(x + w * 0.79, y - o.legs, w * 0.06, o.legs, F(col.shade, 'fine')); }
};
/* animated flat flames filling roughly w x h above (x..x+w, y) */
K.fire = function (g, x, y, w, h, o) {
  o = O(o); var k = o.intensity == null ? 1 : o.intensity; if (k <= 0.02) return; var t = g.t, seed = o.seed || 1, n = Math.max(2, Math.min(14, Math.round(w / (h * 0.4)))), c = g.ctx, L, i;
  if (h * g.px < 2) { g.rect(x, y, w, h * 0.6, M.fire.base); return; }
  if (o.glow) g.ellipse(x + w / 2, y + h * 0.4, w * 0.9, h * 1.1, { fill: M.fire.base, alpha: 0.16 * k });
  var cols = [M.ember.base, M.fire.base, M.flame.base], sc = [1, 0.74, 0.42];
  for (L = 0; L < 3; L++) { c.beginPath(); for (i = 0; i < n; i++) { var cx = x + w * (i + 0.5) / n, bw = w / n * 0.72 * (L === 0 ? 1.25 : 1), fh = h * k * sc[L] * (0.55 + 0.45 * (0.5 + 0.5 * XS.noise(t * 3.1 + i * 7.3 + L, seed + i))), sway = XS.noise(t * 2.3 + i * 3.1, seed + 9) * bw * 0.5;
      c.moveTo(cx - bw, y); c.quadraticCurveTo(cx - bw * 0.9, y + fh * 0.5, cx + sway, y + fh); c.quadraticCurveTo(cx + bw * 0.9, y + fh * 0.45, cx + bw, y); c.closePath(); } c.fillStyle = cols[L]; c.fill(); }
};
/* stylised cutaway boiler. firetube: horizontal shell (x,y = lower-left of shell), furnace door at the left end */
K.boiler = function (g, x, y, len, dia, o) {
  o = O(o); var col = tri(o.color, 'darkSteel'), fire = o.fire == null ? 1 : o.fire, c = g.ctx, r = dia / 2, wl = o.level == null ? 0.68 : o.level, i;
  if (dia * g.px < 5) { g.rrect(x, y, len, dia, r * 0.5, F(col.base)); return; }
  if (o.type === 'watertube') {
    var set = tri(o.setting, 'brick'); K.bricks(g, x, y, len, dia, { color: set }); g.rect(x + 0.25, y + 0.2, len - 0.5, dia - 0.5, '#3b3038');
    K.fire(g, x + 0.4, y + 0.25, len * 0.5, dia * 0.3, { intensity: fire, seed: o.seed, glow: true }); g.rect(x + 0.3, y + 0.2, len * 0.55, 0.06, M.iron.base);
    var n = 7; for (i = 0; i < n; i++) { var yy = y + dia * 0.38 + i * dia * 0.045; K.bar(g, [[x + 0.5, yy], [x + len - 0.5, yy + dia * 0.18]], dia * 0.022, 'steel', { outline: 0.5, hi: false }); }
    K.tank(g, x + len * 0.25, y + dia * 0.74, len * 0.6, dia * 0.2, { round: 'h', level: 0.5, color: col, cut: 'steel' });
    g.rect(x, y, len, dia, g.ink('cut')); return;
  }
  g.push(); c.beginPath(); rr(c, x, y, len, dia, r * 0.35); c.clip();
  g.rect(x, y, len, dia, '#ece5d3'); g.rect(x, y, len, dia * wl, M.water.base); g.rect(x, y + dia * wl - 0.04, len, 0.04, M.water.light);
  var fd = dia * 0.34, fy = y + dia * 0.12, fl = len * 0.42;
  g.rect(x, fy, len - dia * 0.18, fd, { fill: '#40323a', stroke: INK, lw: 'fine' });
  g.rect(x, fy, fl, fd * 0.14, M.iron.base);
  K.fire(g, x + 0.1, fy + fd * 0.14, fl - 0.2, fd * 0.8, { intensity: fire, seed: o.seed });
  if (fire > 0.05) g.rect(x, fy, len - dia * 0.18, fd, { fill: M.fire.base, alpha: 0.12 * fire });
  var nt = 4; c.beginPath(); for (i = 0; i < nt; i++) { var ty = fy + fd + dia * 0.05 + i * dia * 0.045; c.moveTo(x + dia * 0.1, ty); c.lineTo(x + len - dia * 0.18, ty); } g.paint({ stroke: M.steel.shade, lwWorld: dia * 0.018, cap: 'butt' });
  g.rect(x + len - dia * 0.18, y, dia * 0.18, dia, { fill: '#55464a' });
  if (dia * g.px > 30) { var bub = []; for (i = 0; i < 14; i++) { var bu = XS.loop(g.t * (0.5 + hash(i, 3) * 0.6), 1, hash(i, 9)); bub.push(x + len * (0.08 + 0.8 * hash(i, 5)), y + dia * (0.5 + (wl - 0.5) * bu)); } g.dots(bub, dia * 0.012, { stroke: '#e8f6fa', lw: 'hair' }); }
  g.pop();
  c.beginPath(); rr(c, x, y, len, dia, r * 0.35); g.paint({ stroke: INK, lw: 'cut' });
  c.beginPath(); rr(c, x + 0.04, y + 0.04, len - 0.08, dia - 0.08, r * 0.33); g.paint({ stroke: col.base, lwWorld: 0.07 });
  if (o.dome !== false) { g.rrect(x + len * 0.55, y + dia - 0.02, dia * 0.3, dia * 0.26, dia * 0.1, F(col.base)); g.rect(x + len * 0.55 + dia * 0.12, y + dia * 1.24, dia * 0.06, dia * 0.12, F(M.brass.base, 'fine')); }
  g.rect(x - 0.08, fy + fd * 0.1, 0.1, fd * 0.8, F(M.castIron.base, 'fine'));
  function rr(c2, X, Y, W, H, R) { c2.moveTo(X + R, Y); c2.lineTo(X + W - R, Y); c2.arcTo(X + W, Y, X + W, Y + R, R); c2.lineTo(X + W, Y + H - R); c2.arcTo(X + W, Y + H, X + W - R, Y + H, R); c2.lineTo(X + R, Y + H); c2.arcTo(X, Y + H, X, Y + H - R, R); c2.lineTo(X, Y + R); c2.arcTo(X, Y, X + R, Y, R); c2.closePath(); }
};
/* lamps. (x,y) = light source position. o.pool = radius of light pool (m) */
K.lamp = function (g, x, y, o) {
  o = O(o); var type = o.type || 'bulb', on = o.on !== false, glow = tri(o.glow, 'lampGlow'), s = o.size || 0.22, c = g.ctx;
  if (on && o.pool && o.pool * g.px > 3) { var fl = type === 'torch' || type === 'candle' || type === 'oil' ? 1 + 0.06 * XS.noise(g.t * 6, (x * 13) | 0) : 1; if (o.cone) { g.poly([x - s * 0.5, y, x + s * 0.5, y, x + o.pool * 0.8, y - o.cone, x - o.pool * 0.8, y - o.cone], { fill: glow.base, alpha: 0.13 }); } else { /* r3: a small warm halo with an ink outline (not two big translucent rings); o.halo = radius in m to override */ var hr = (o.halo || Math.min(o.pool * 0.3, s * 1.3 + 0.06)) * fl; if (hr * g.px > 2.5) { c.beginPath(); c.arc(x, y, hr, 0, TAU); c.fillStyle = glow.base; var ga = c.globalAlpha; c.globalAlpha = ga * 0.42; c.fill(); c.globalAlpha = ga * 0.35; c.strokeStyle = INK; c.lineWidth = 0.45 / g.px; c.stroke(); c.globalAlpha = ga; } } }
  if (s * g.px < 1.2) return;
  if (s * g.px < 4) { g.circle(x, y, s * 0.5, on ? glow.base : M.grey.base); return; }
  var met = tri(o.color, type === 'lantern' || type === 'gas' || type === 'oil' ? 'brass' : 'darkSteel');
  if (type === 'bulb') { if (o.drop) g.line(x, y + s * 0.5, x, y + o.drop, FINE); g.poly([x - s * 0.9, y - s * 0.05, x + s * 0.9, y - s * 0.05, x + s * 0.25, y + s * 0.55, x - s * 0.25, y + s * 0.55], F(met.base, 'fine')); g.circle(x, y - s * 0.12, s * 0.3, F(on ? glow.base : M.greyLight.base, 'hair')); }
  else if (type === 'lantern') { if (o.drop) g.line(x, y + s, x, y + o.drop, FINE); g.rect(x - s * 0.45, y - s * 0.7, s * 0.9, s * 1.4, F(on ? glow.base : M.glass.base, 'fine')); g.rect(x - s * 0.55, y + s * 0.7, s * 1.1, s * 0.25, F(met.base, 'hair')); g.rect(x - s * 0.55, y - s * 0.9, s * 1.1, s * 0.2, F(met.base, 'hair')); g.line(x, y - s * 0.7, x, y + s * 0.7, HAIR); if (on) g.ellipse(x, y - s * 0.1, s * 0.12, s * 0.3, M.fire.base); }
  else if (type === 'gas') { var d = o.side || 1; g.polyline([[x - d * s * 1.6, y - s * 0.9], [x - d * s * 0.2, y - s * 0.9], [x, y - s * 0.5]], { stroke: met.base, lw: 'obj' }); g.circle(x, y, s * 0.55, F(on ? glow.base : M.glass.base, 'fine')); g.rect(x - s * 0.2, y - s * 0.75, s * 0.4, s * 0.25, F(met.base, 'hair')); }
  else if (type === 'oil') { g.poly([x - s * 0.5, y - s, x + s * 0.5, y - s, x + s * 0.2, y - s * 0.3, x - s * 0.2, y - s * 0.3], F(met.base, 'fine')); g.ellipse(x, y + s * 0.1, s * 0.3, s * 0.5, F(on ? glow.base : M.glass.base, 'hair')); if (on) g.ellipse(x, y, s * 0.08, s * 0.22, M.fire.base); }
  else if (type === 'candle') { g.rect(x - s * 0.12, y - s * 1.1, s * 0.24, s * 0.9, F(M.cream.base, 'hair')); if (on) { var fk = XS.noise(g.t * 8, (x * 7) | 0) * s * 0.06; g.ellipse(x + fk, y, s * 0.13, s * 0.3, M.flame.base); } }
  else if (type === 'torch') { g.rect(x - s * 0.1, y - s * 1.6, s * 0.2, s * 1.5, F(M.timberDark.base, 'hair')); g.poly([x - s * 0.3, y - s * 0.2, x + s * 0.3, y - s * 0.2, x + s * 0.15, y - s * 0.6, x - s * 0.15, y - s * 0.6], F(M.iron.base, 'hair')); if (on) K.fire(g, x - s * 0.35, y - s * 0.2, s * 0.7, s * 1.3, { seed: (x * 31 + y * 17) | 0 }); }
  else if (type === 'flood') { var a = o.angle == null ? -1.2 : o.angle; g.push().translate(x, y).rotate(a); g.poly([-s * 0.2, -s * 0.5, -s * 0.2, s * 0.5, s * 0.5, s * 0.7, s * 0.5, -s * 0.7], F(met.base, 'fine')); g.rect(s * 0.5, -s * 0.7, s * 0.12, s * 1.4, F(on ? glow.base : M.glass.base, 'hair')); g.pop(); }
  else if (type === 'strip') { var w = o.w || 1.2; g.rect(x - w / 2, y, w, s * 0.25, F(met.base, 'hair')); g.rect(x - w / 2 + 0.03, y - s * 0.22, w - 0.06, s * 0.22, F(on ? '#f4fbff' : M.greyLight.base, 'hair')); }
  else if (type === 'bulkhead') { g.rrect(x - s * 0.5, y - s * 0.35, s, s * 0.7, s * 0.3, F(on ? glow.base : M.glass.base, 'fine')); if (s * g.px > 8) { c.beginPath(); for (var i = -1; i <= 1; i++) { c.moveTo(x + i * s * 0.25, y - s * 0.35); c.lineTo(x + i * s * 0.25, y + s * 0.35); } g.paint({ stroke: met.base, lw: 'fine' }); } }
  else if (type === 'street') { var hh = o.h || 4; g.rect(x - 0.05, y - hh, 0.1, hh - s, F(met.base, 'fine')); g.poly([x - s * 0.6, y - s, x + s * 0.6, y - s, x + s * 0.8, y + s * 0.5, x - s * 0.8, y + s * 0.5], F(on ? glow.base : M.glass.base, 'fine')); g.poly([x - s * 0.9, y + s * 0.5, x + s * 0.9, y + s * 0.5, x, y + s * 1.1], F(met.base, 'hair')); }
};
K.gauge = function (g, cx, cy, r, value, o) {
  o = O(o); if (r * g.px < 1.5) return; g.circle(cx, cy, r, F(tri(o.color, 'brass').base, 'fine')); if (r * g.px < 4) return;
  g.circle(cx, cy, r * 0.8, F(o.face || '#f6f1e2', 'hair'));
  var a0 = Math.PI * 1.25, a1 = -Math.PI * 0.25, c = g.ctx, i;
  if (r * g.px > 9) { c.beginPath(); for (i = 0; i <= 8; i++) { var a = a0 + (a1 - a0) * i / 8; c.moveTo(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62); c.lineTo(cx + Math.cos(a) * r * 0.76, cy + Math.sin(a) * r * 0.76); } g.paint(HAIR); if (o.redline != null) g.arc(cx, cy, r * 0.69, a0 + (a1 - a0) * o.redline, a1, { stroke: M.red.base, lwWorld: r * 0.12, cap: 'butt' }); }
  var av = a0 + (a1 - a0) * clamp(value, 0, 1); g.line(cx, cy, cx + Math.cos(av) * r * 0.66, cy + Math.sin(av) * r * 0.66, { stroke: o.needle || M.red.base, lw: 'obj' }); g.circle(cx, cy, r * 0.1, INK);
  if (o.label) g.text(o.label, cx, cy - r * 0.42, { size: r * 0.28, minPx: 5, font: 'mono' });
};
function blink(i, seed, t, rate) { return hash(i * 131 + seed, Math.floor(t * (rate || 1) * (0.4 + hash(i, seed) * 1.6) + hash(seed, i) * 7)) > 0.45; }
K.blink = blink;
var LEDS = ['#6df09a', '#f5c84a', '#ef5a4a', '#8fd4f5', '#f4f1e8'];
function lights(g, x, y, w, h, cols, rows, seed, rate, size) { var c = g.ctx, i, j, k = 0, r = size || Math.min(w / cols, h / rows) * 0.28; if (r * g.px < 0.6) return; for (j = 0; j < rows; j++) for (i = 0; i < cols; i++, k++) { var on = blink(k, seed, g.t, rate), col = LEDS[(hash(k, seed + 3) * (hash(k, seed + 5) > 0.6 ? 4 : 1.2)) | 0]; c.fillStyle = on ? col : '#3a4152'; c.fillRect(x + (i + 0.5) * w / cols - r, y + (j + 0.5) * h / rows - r, r * 2, r * 2); } }
K.lights = lights;
/* screen with animated content. o.kind: 'lines'|'graph'|'radar'|'text'|'map' */
K.screen = function (g, x, y, w, h, o) {
  o = O(o); var col = tri(o.color, 'screen'), kind = o.kind || 'lines', seed = o.seed || 1, c = g.ctx, i, t = g.t;
  g.rect(x, y, w, h, F(o.bg || '#1f2c3c', 'fine')); if (h * g.px < 6) { g.rect(x + w * 0.1, y + h * 0.15, w * 0.8, h * 0.7, { fill: col.base, alpha: 0.5 }); return; }
  g.push(); g.clipRect(x, y, w, h); c.beginPath();
  if (kind === 'graph') { for (i = 0; i <= 24; i++) { var gx = x + w * i / 24, gy = y + h * (0.5 + 0.35 * XS.noise(i * 0.6 + t * 1.5, seed)); c[i ? 'lineTo' : 'moveTo'](gx, gy); } g.paint({ stroke: col.base, lw: 'fine' }); }
  else if (kind === 'radar') { var r = Math.min(w, h) * 0.45, cx = x + w / 2, cy = y + h / 2; g.circle(cx, cy, r, { stroke: col.base, lw: 'hair' }); g.circle(cx, cy, r * 0.5, { stroke: col.base, lw: 'hair' }); var a = -t * 1.5; g.sector(cx, cy, r, a, a + 0.6, { fill: col.base, alpha: 0.35 }); g.line(cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, { stroke: col.base, lw: 'fine' }); for (i = 0; i < 4; i++) g.circle(cx + (hash(i, seed) - 0.5) * r * 1.4, cy + (hash(i, seed + 1) - 0.5) * r * 1.4, r * 0.05, col.light); }
  else if (kind === 'map') { for (i = 0; i < 5; i++) { c.moveTo(x + w * hash(i, seed), y); c.lineTo(x + w * hash(i, seed + 2), y + h); } g.paint({ stroke: col.base, lw: 'hair', alpha: 0.6 }); g.circle(x + w * (0.5 + 0.3 * Math.sin(t * 0.3 + seed)), y + h * 0.5, Math.min(w, h) * 0.06, M.red.base); }
  else { var rows = Math.max(3, Math.round(h / (kind === 'text' ? 0.05 : 0.08))), sc = kind === 'text' ? Math.floor(t * 2) : 0; for (i = 0; i < rows; i++) { var ly = y + h * (i + 0.6) / rows, lw = w * (0.25 + 0.6 * hash(i + sc, seed)); c.moveTo(x + w * 0.08, ly); c.lineTo(x + w * 0.08 + lw, ly); } g.paint({ stroke: col.base, lw: 'fine', alpha: 0.9 }); }
  g.pop();
};
/* desk console in elevation: o.lights (count), o.screens (count) */
K.console = function (g, x, y, w, h, o) {
  o = O(o); var col = tri(o.color, 'greyDark'), seed = o.seed || ((x * 7 + y * 13) | 0), ph = h * 0.42;
  if (h * g.px < 4) { g.rect(x, y, w, h, col.base); return; }
  g.rect(x, y, w, h - ph, F(col.base)); g.poly([x - 0.04, y + h - ph, x + w + 0.04, y + h - ph, x + w, y + h, x, y + h], F(col.light)); g.shade(x, y, w, (h - ph) * 0.35, 0.18);
  if (h * g.px < 12) return;
  var ns = o.screens == null ? Math.max(1, Math.round(w / 1.2)) : o.screens, i, sw = Math.min(0.5, w / (ns + 1) * 0.8);
  for (i = 0; i < ns; i++) K.screen(g, x + w * (i + 0.5) / ns - sw / 2, y + h - ph * 0.86, sw, ph * 0.72, { seed: seed + i, kind: ['lines', 'graph', 'text', 'radar'][(hash(i, seed) * 4) | 0], color: o.screenColor });
  var nl = o.lights == null ? Math.round(w / 0.12) : o.lights; if (nl) lights(g, x + 0.05, y + (h - ph) * 0.55, w - 0.1, (h - ph) * 0.3, nl, 2, seed, o.rate, 0.018);
};
/* wall panel: switchboard with meters, lights, breaker handles */
K.panel = function (g, x, y, w, h, o) {
  o = O(o); var col = tri(o.color, 'slate'), seed = o.seed || ((x * 11 + y * 5) | 0), i; g.rect(x, y, w, h, F(col.base));
  if (h * g.px < 10) { if (h * g.px > 4) lights(g, x, y + h * 0.5, w, h * 0.3, Math.max(2, Math.round(w / 0.3)), 1, seed, o.rate); return; }
  var n = o.meters == null ? Math.max(1, Math.round(w / 0.5)) : o.meters, mr = Math.min(h * 0.14, w / n * 0.32);
  for (i = 0; i < n; i++) K.gauge(g, x + w * (i + 0.5) / n, y + h * 0.78, mr, 0.5 + 0.3 * XS.noise(g.t * 0.6 + i * 3, seed + i), { color: o.trim || 'brass' });
  lights(g, x + w * 0.06, y + h * 0.46, w * 0.88, h * 0.14, Math.max(3, Math.round(w / 0.14)), 2, seed, o.rate);
  if (h * g.px > 26) { var ns = Math.max(2, Math.round(w / 0.2)), c = g.ctx; for (i = 0; i < ns; i++) { var sx = x + w * (i + 0.5) / ns, up = hash(i, seed + 8) > 0.3; g.rect(sx - 0.025, y + h * 0.12, 0.05, h * 0.22, { fill: col.shade }); g.rect(sx - 0.04, y + h * (up ? 0.26 : 0.12), 0.08, h * 0.08, F(up ? M.brass.base : M.red.base, 'hair')); } }
};
K.rack = function (g, x, y, w, h, o) {
  o = O(o); var col = tri(o.color, 'black'), seed = o.seed || ((x * 5 + y * 3) | 0), u = o.unit || 0.09, n = Math.floor((h - 0.1) / u), i; g.rect(x, y, w, h, F(col.base));
  if (u * g.px < 2.2) { lights(g, x + w * 0.1, y + h * 0.1, w * 0.8, h * 0.8, 2, Math.min(10, n), seed, o.rate); return; }
  var c = g.ctx; c.beginPath(); for (i = 1; i < n; i++) { c.moveTo(x + 0.03, y + 0.05 + i * u); c.lineTo(x + w - 0.03, y + 0.05 + i * u); } g.paint({ stroke: col.light, lw: 'hair', alpha: 0.5 });
  for (i = 0; i < n; i++) { if (hash(i, seed) < 0.15) continue; var on1 = blink(i, seed, g.t, o.rate || 2), on2 = blink(i + 99, seed, g.t, o.rate || 3); c.fillStyle = on1 ? '#6df09a' : '#2f5140'; c.fillRect(x + w * 0.12, y + 0.05 + (i + 0.35) * u, u * 0.3, u * 0.3); c.fillStyle = on2 ? (hash(i, seed + 4) > 0.8 ? '#f5c84a' : '#8fd4f5') : '#33405a'; c.fillRect(x + w * 0.12 + u * 0.6, y + 0.05 + (i + 0.35) * u, u * 0.3, u * 0.3); }
};
/* side-view propeller on a horizontal shaft: rotating-blade illusion */
K.propeller = function (g, cx, cy, r, angle, o) {
  o = O(o); var col = tri(o.color, 'bronze'), n = o.blades || 4, bw = o.bladeW || r * 0.36, i, pass;
  if (r * g.px < 2) { g.line(cx, cy - r, cx, cy + r, { stroke: col.shade, lw: 1 }); return; }
  for (pass = 0; pass < 2; pass++) { for (i = 0; i < n; i++) { var a = (angle || 0) + i * TAU / n, s = Math.sin(a), cz = Math.cos(a); if ((cz < 0) !== (pass === 0)) continue; var ry = r * 0.5 * Math.abs(s) + r * 0.03, rx = bw * (0.22 + 0.78 * Math.abs(cz)); g.ellipse(cx + (cz) * bw * 0.25, cy + s * r * 0.52, rx, ry, F(pass ? col.base : col.shade, 'fine'), 0); }
    if (pass === 0) { var hl = o.hubL || r * 0.5, hr = o.hubR || r * 0.17, d = o.facing || 1; g.poly([cx - d * hl * 0.5, cy - hr, cx + d * hl * 0.3, cy - hr, cx + d * hl, cy, cx + d * hl * 0.3, cy + hr, cx - d * hl * 0.5, cy + hr], F(col.base, 'fine')); } }
};
/* face-on fan / rotor */
K.fan = function (g, cx, cy, r, angle, o) {
  o = O(o); var col = tri(o.color, 'steel'), n = o.blades || 4, i, c = g.ctx;
  if (o.housing !== false) g.circle(cx, cy, r, F(o.bg || '#39404f', 'obj'));
  if (r * g.px < 3) return;
  c.beginPath(); for (i = 0; i < n; i++) { var a = (angle || 0) + i * TAU / n, a1 = a + TAU / n * 0.55; c.moveTo(cx, cy); c.quadraticCurveTo(cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7, cx + Math.cos(a + 0.1) * r * 0.9, cy + Math.sin(a + 0.1) * r * 0.9); c.lineTo(cx + Math.cos(a1) * r * 0.9, cy + Math.sin(a1) * r * 0.9); c.closePath(); }
  g.paint(F(col.base, 'fine')); g.circle(cx, cy, r * 0.18, F(col.shade, 'fine'));
  if (o.guard && r * g.px > 10) { g.circle(cx, cy, r * 0.6, HAIR); g.line(cx - r, cy, cx + r, cy, HAIR); g.line(cx, cy - r, cx, cy + r, HAIR); }
};
K.motor = function (g, x, y, w, h, o) {
  o = O(o); var col = tri(o.color, 'teal'), c = g.ctx, i, d = o.shaft == null ? 1 : o.shaft;
  if (h * g.px < 3) { g.rect(x, y, w, h, col.base); return; }
  g.rect(x + w * 0.1, y - h * 0.08, w * 0.8, h * 0.1, F(M.castIron.base, 'fine'));
  if (d) K.bar(g, [[d > 0 ? x + w : x, y + h / 2], [d > 0 ? x + w + w * 0.22 : x - w * 0.22, y + h / 2]], h * 0.16, 'steel', { outline: 0.8 });
  g.rrect(x, y, w, h, h * 0.18, F(col.base)); g.rrect(x, y + h * 0.05, w * 0.12, h * 0.9, h * 0.08, F(col.shade, 'fine')); g.rrect(x + w * 0.88, y + h * 0.05, w * 0.12, h * 0.9, h * 0.08, F(col.shade, 'fine'));
  if (h * g.px > 10) { c.beginPath(); for (i = 1; i < 7; i++) { c.moveTo(x + w * 0.14, y + h * i / 7); c.lineTo(x + w * 0.86, y + h * i / 7); } g.paint({ stroke: col.shade, lw: 'fine' }); g.light(x + w * 0.14, y + h * 0.72, w * 0.72, h * 0.1, 0.3); g.rect(x + w * 0.38, y + h, w * 0.24, h * 0.16, F(col.shade, 'fine')); }
};
K.generator = function (g, x, y, w, h, o) {
  o = O(o); var col = tri(o.color, 'green'); if (h * g.px < 3) { g.rect(x, y, w, h, col.base); return; }
  g.rect(x, y - h * 0.08, w, h * 0.1, F(M.castIron.base, 'fine')); K.bar(g, [[x - w * 0.1, y + h * 0.5], [x + w * 1.1, y + h * 0.5]], h * 0.12, 'steel', { outline: 0.8 });
  g.rrect(x + w * 0.08, y, w * 0.6, h, h * 0.2, F(col.base)); g.rrect(x + w * 0.72, y + h * 0.2, w * 0.22, h * 0.6, h * 0.1, F(col.shade));
  if (h * g.px > 12) { var c = g.ctx, i; c.beginPath(); for (i = 0; i < 6; i++) { var vx = x + w * (0.16 + i * 0.075); c.moveTo(vx, y + h * 0.25); c.lineTo(vx, y + h * 0.75); } g.paint({ stroke: INK, lw: 'fine', alpha: 0.6 }); g.light(x + w * 0.1, y + h * 0.8, w * 0.56, h * 0.08, 0.3); var a = o.angle || 0; g.circle(x + w * 0.7, y + h * 0.5, h * 0.14, F(M.steel.base, 'fine')); g.line(x + w * 0.7, y + h * 0.5 - h * 0.14 * Math.sin(a), x + w * 0.7, y + h * 0.5 + h * 0.14 * Math.sin(a), FINE); }
};
/* axial turbine in cutaway side view; angle animates blade shimmer. o.taper: outlet/inlet diameter ratio */
K.turbine = function (g, x, y, len, dia, o) {
  o = O(o); var col = tri(o.color, 'darkSteel'), st = o.stages || Math.max(3, Math.round(len / (dia * 0.3))), tp = o.taper == null ? 1.8 : o.taper, r0 = dia / 2 / Math.max(1, tp), r1 = dia / 2, cy = y + dia / 2, c = g.ctx, i, a = o.angle || 0;
  if (tp < 1) { r0 = dia / 2; r1 = dia / 2 * tp; }
  if (dia * g.px < 5) { g.poly([x, cy - r0, x + len, cy - r1, x + len, cy + r1, x, cy + r0], F(col.base)); return; }
  g.poly([x, cy - r0, x + len, cy - r1, x + len, cy + r1, x, cy + r0], { fill: '#e6e0d0' });
  K.bar(g, [[x - len * 0.12, cy], [x + len * 1.12, cy]], Math.min(r0, r1) * 0.5, 'steel', { outline: 0.8 });
  for (i = 0; i < st; i++) { var u = (i + 0.5) / st, bx = x + len * u, rr = r0 + (r1 - r0) * u, bw = len / st * 0.3; g.rect(bx - bw * 1.2, cy - rr, bw * 0.7, rr * 2, { fill: col.shade, alpha: 0.8 }); g.rect(bx, cy - rr * 0.97, bw, rr * 1.94, F(tri(o.blade, 'steel').base, 'hair'));
    if (rr * g.px > 12) { var nb = 7, j; c.beginPath(); for (j = 0; j < nb; j++) { var ph = XS.loop(a / TAU * ((i % 2) ? 1 : 1) + j / nb + i * 0.13, 1), yy = cy - rr * 0.97 + rr * 1.94 * ph; c.moveTo(bx, yy); c.lineTo(bx + bw, yy + rr * 0.06); } g.paint({ stroke: INK, lw: 'hair', alpha: 0.7 }); } }
  var wt = Math.max(0.04, dia * 0.07); g.poly([x, cy - r0, x + len, cy - r1, x + len, cy - r1 - wt, x, cy - r0 - wt], { cut: o.cut || 'steel', lw: 'obj' }); g.poly([x, cy + r0, x + len, cy + r1, x + len, cy + r1 + wt, x, cy + r0 + wt], { cut: o.cut || 'steel', lw: 'obj' });
};
/* centrifugal pump, face-on. (x,y)=centre */
K.pump = function (g, x, y, r, o) {
  o = O(o); var col = tri(o.color, 'blue'), a = o.angle || 0, c = g.ctx, i; if (r * g.px < 2.5) { g.circle(x, y, r, col.base); return; }
  g.rect(x - r * 1.1, y - r * 1.25, r * 2.2, r * 0.3, F(M.castIron.base, 'fine')); g.rect(x + r * 0.35, y, r * 0.6, r * 1.4, F(col.base, 'fine')); g.rect(x + r * 0.25, y + r * 1.3, r * 0.8, r * 0.14, F(col.shade, 'hair'));
  g.circle(x, y, r, F(col.base)); g.circle(x, y, r * 0.7, F('#e6e0d0', 'fine'));
  if (r * g.px > 8) { c.beginPath(); for (i = 0; i < 6; i++) { var t = a + i * TAU / 6; c.moveTo(x + Math.cos(t) * r * 0.15, y + Math.sin(t) * r * 0.15); c.quadraticCurveTo(x + Math.cos(t + 0.5) * r * 0.45, y + Math.sin(t + 0.5) * r * 0.45, x + Math.cos(t + 1.1) * r * 0.66, y + Math.sin(t + 1.1) * r * 0.66); } g.paint({ stroke: col.shade, lw: 'obj' }); }
  g.circle(x, y, r * 0.16, F(M.steel.base, 'fine'));
};
/* belt conveyor between p0 and p1 (centres of end pulleys, top run above). speed m/s towards p1 */
K.conveyor = function (g, p0, p1, o) {
  o = O(o); var r = o.r || 0.25, dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy), ang = Math.atan2(dy, dx), sp = o.speed == null ? 1 : o.speed, t = g.t, c = g.ctx, i, belt = tri(o.color, 'rubber');
  if (r * g.px < 1.2) { g.line(p0[0], p0[1], p1[0], p1[1], { stroke: belt.base, lw: 1.2 }); return; }
  g.push().translate(p0[0], p0[1]).rotate(ang);
  if (o.frame !== false) g.rect(0, -r * 0.5, L, r * 0.5, F(tri(o.frameColor, 'darkSteel').base, 'fine'));
  var vx0 = 0, vx1 = L;
  if (o.items && r * g.px > 2) {
    var kind = o.items, pitch = o.pitch || (kind === 'coal' || kind === 'ore' || kind === 'spoil' ? 0.5 : 1.6), off = ((t * sp) % pitch + pitch) % pitch, ic = tri(o.itemColor, kind === 'coal' ? 'coal' : kind === 'ore' ? 'ore' : kind === 'spoil' ? 'earth' : kind === 'bags' ? 'canvas' : 'timber'), base = Math.floor((t * sp) / pitch);
    if (kind === 'coal' || kind === 'ore' || kind === 'spoil') { c.beginPath(); c.moveTo(0, r); var st = Math.max(pitch / 2, 3 / g.px); for (var sx = 0; sx <= L; sx += st) { var hh = r * (0.35 + 0.5 * (0.5 + 0.5 * XS.noise((sx - t * sp) * 1.7, 4))); c.lineTo(sx, r + hh); } c.lineTo(L, r); c.closePath(); g.paint(F(ic.base, 'fine')); }
    else for (i = 0; off + i * pitch < L; i++) { var ix = off + i * pitch, id = i - base, hs = hash(id, 7); if (o.gaps && hs < o.gaps) continue; var bw = kind === 'bags' ? 0.6 : 0.4 + hs * 0.4, bh = kind === 'bags' ? 0.22 : 0.3 + hash(id, 9) * 0.3; if (kind === 'bags') g.rrect(ix - bw / 2, r, bw, bh, bh * 0.4, F(ic.base, 'fine')); else g.rect(ix - bw / 2, r, bw, bh, F(hs > 0.6 ? ic.shade : ic.base, 'fine')); }
  }
  c.beginPath(); c.moveTo(vx0, r); c.lineTo(vx1, r); c.arc(L, 0, r, Math.PI / 2, -Math.PI / 2, true); c.lineTo(0, -r); c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, true); c.closePath();
  var bt = Math.max(0.03, r * 0.16); c.strokeStyle = INK; c.lineWidth = bt + 1.6 * g.inkScale / g.px; c.stroke(); c.strokeStyle = belt.base; c.lineWidth = bt; c.stroke();
  if (r * g.px > 5) { var mp = o.mark || 0.5, mo = ((t * sp) % mp + mp) % mp; c.beginPath(); for (i = mo; i < L; i += mp) { c.moveTo(i, r - bt * 0.5); c.lineTo(i, r + bt * 0.5); c.moveTo(L - i, -r - bt * 0.5); c.lineTo(L - i, -r + bt * 0.5); } g.paint({ stroke: belt.light, lw: 'fine', cap: 'butt' });
    var ra = -t * sp / r; K.pulley(g, 0, 0, r * 0.86, ra, { color: 'steel' }); K.pulley(g, L, 0, r * 0.86, ra, { color: 'steel' });
    var idl = o.idlers || 1.5, pts = []; for (i = idl; i < L - idl * 0.5; i += idl) pts.push(i, r - bt - r * 0.2); if (pts.length) g.dots(pts, r * 0.2, F(M.steel.base, 'hair')); }
  g.pop();
};
/* crane hook block hanging from (x,yTop) with the hook at y */
K.hook = function (g, x, yTop, y, o) {
  o = O(o); var falls = o.falls || 2, s = o.size || 0.5, col = tri(o.color, 'yellow'), i, bw = s * 0.6, by = y + s * 0.9;
  for (i = 0; i < falls; i++) { var fx = x + (falls === 1 ? 0 : (i / (falls - 1) - 0.5) * bw * 0.7); g.line(fx, yTop, fx, by + s * 0.3, { stroke: INK, lw: 'fine' }); }
  if (s * g.px < 3) { g.rect(x - bw / 2, y, bw, s, col.base); return; }
  g.rrect(x - bw / 2, by, bw, s * 0.7, s * 0.12, F(col.base)); g.circle(x, by + s * 0.35, s * 0.2, F(M.iron.base, 'fine'));
  g.path(function (c) { c.moveTo(x, by); c.lineTo(x, y + s * 0.55); c.arc(x - s * 0.22, y + s * 0.38, s * 0.22, 0, -Math.PI * 1.15, true); }, { stroke: INK, lwWorld: s * 0.13 });
  g.path(function (c) { c.moveTo(x, by); c.lineTo(x, y + s * 0.55); c.arc(x - s * 0.22, y + s * 0.38, s * 0.22, 0, -Math.PI * 1.15, true); }, { stroke: tri(o.hookColor, 'steel').base, lwWorld: s * 0.07 });
  if (o.load) { var lw = o.loadW || 1.2, lh = o.loadH || 0.9, ly = y + s * 0.2 - 0.6 - lh; g.line(x - s * 0.2, y + s * 0.2, x - lw / 2, ly + lh, FINE); g.line(x - s * 0.2, y + s * 0.2, x + lw / 2, ly + lh, FINE);
    if (o.load === 'net') { g.path(function (c) { c.moveTo(x - lw / 2, ly + lh); c.quadraticCurveTo(x, ly - lh * 0.5, x + lw / 2, ly + lh); c.closePath(); }, F(M.canvas.base, 'fine')); }
    else if (o.load === 'bucket') { g.poly([x - lw / 2, ly + lh, x + lw / 2, ly + lh, x + lw * 0.35, ly, x - lw * 0.35, ly], F(M.darkSteel.base)); }
    else if (o.load === 'container') { K.corrugated(g, x - lw / 2, ly, lw, lh, { color: o.loadColor || 'redOxide', pitch: 0.15 }); g.rect(x - lw / 2, ly, lw, lh, g.ink('obj')); }
    else K.crate(g, x - lw / 2, ly, lw, lh, { color: o.loadColor }); }
};
/* lift car: x = centre, y = car floor. o.door 0..1 open, o.top = y of headgear (cable drawn), o.style 'cab'|'cage' */
K.liftCar = function (g, x, y, w, h, o) {
  o = O(o); var col = tri(o.color, 'brass'), d = o.door || 0, c = g.ctx;
  if (o.top != null) { g.line(x, y + h, x, o.top, { stroke: INK, lw: 'fine' }); }
  if (h * g.px < 4) { g.rect(x - w / 2, y, w, h, col.base); return; }
  g.rect(x - w / 2, y, w, h, { fill: o.inside || '#efe2bd' }); g.shade(x - w / 2, y + h * 0.82, w, h * 0.18, 0.18);
  g.rect(x - w / 2, y - 0.1, w, 0.1, F(col.shade, 'fine')); g.rect(x - w / 2 - 0.04, y + h, w + 0.08, 0.14, F(col.shade, 'fine'));
  if (o.style === 'cage') { c.beginPath(); for (var i = 0; i <= 6; i++) { c.moveTo(x - w / 2 + w * i / 6, y); c.lineTo(x - w / 2 + w * i / 6, y + h); } c.moveTo(x - w / 2, y + h * 0.5); c.lineTo(x + w / 2, y + h * 0.5); g.paint({ stroke: col.base, lw: 'fine' }); }
  g._liftFront = null;
  g.rect(x - w / 2, y, w, h, g.ink('obj'));
};
/* front of a lift car (doors) – draw in a MID item with z above people */
K.liftDoors = function (g, x, y, w, h, o) {
  o = O(o); var col = tri(o.color, 'brass'), d = clamp(o.door || 0, 0, 1), lw = w / 2 * (1 - d * 0.92); if (h * g.px < 6) return;
  if (o.style === 'cage') { var c = g.ctx, i, n = Math.max(2, Math.round(8 * (1 - d))); c.beginPath(); for (i = 0; i <= n; i++) { var gx = x - w / 2 + lw * 2 * i / n * 0.5; c.moveTo(gx, y); c.lineTo(gx, y + h); c.moveTo(x + w / 2 - lw * i / n, y); c.lineTo(x + w / 2 - lw * i / n, y + h); } g.paint({ stroke: col.base, lw: 'fine' }); return; }
  g.rect(x - w / 2, y, lw, h, { fill: col.base, stroke: INK, lw: 'fine', alpha: o.alpha == null ? 0.92 : o.alpha }); g.rect(x + w / 2 - lw, y, lw, h, { fill: col.base, stroke: INK, lw: 'fine', alpha: o.alpha == null ? 0.92 : o.alpha });
};
/* escalator from p0 (lower or upper landing) to p1; dir +1 = steps move p0->p1 */
K.escalator = function (g, p0, p1, o) {
  o = O(o); var dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy), sp = (o.speed == null ? 0.65 : o.speed) * (o.dir == null ? 1 : o.dir), col = tri(o.color, 'steel'), th = o.thick || 0.9, c = g.ctx, i;
  var ux = dx / L, uy = dy / L, sgn = dx > 0 ? 1 : -1; th = o.thick || 0.55;
  g.poly([p0[0], p0[1], p1[0], p1[1], p1[0], p1[1] - th, p0[0] + sgn * (dy > 0 ? th : -th) * 0.8, p0[1] - th, p0[0], p0[1] - th], F(col.shade));
  if (L * g.px < 20) { g.line(p0[0], p0[1] + 0.9, p1[0], p1[1] + 0.9, { stroke: INK, lw: 1 }); return; }
  var pitch = 0.4, off = ((g.t * sp) % pitch + pitch) % pitch, rise = Math.abs(uy) * pitch, run = Math.abs(ux) * pitch;
  if (pitch * g.px > 3) { c.beginPath(); for (i = off; i < L; i += pitch) { var sx = p0[0] + ux * i, sy = p0[1] + uy * i; c.moveTo(sx, sy); c.lineTo(sx, sy - rise * 0.5); c.lineTo(sx - sgn * run, sy - rise * 0.5); c.moveTo(sx, sy); } g.paint({ stroke: INK, lw: 'fine' }); c.beginPath(); for (i = off; i < L; i += pitch) { var qx = p0[0] + ux * i, qy = p0[1] + uy * i; c.moveTo(qx, qy); c.lineTo(qx - sgn * run * ((dy * sgn) > 0 ? 1 : -1) * 0, qy); c.rect(Math.min(qx, qx - sgn * run * 0.98), qy - rise * 0.5, run * 0.98, rise * 0.5); } g.paint({ fill: tri(o.step, 'zinc').base }); }
  g.poly([p0[0], p0[1] + 0.12, p1[0], p1[1] + 0.12, p1[0], p1[1] + 0.92, p0[0], p0[1] + 0.92], { fill: tri(o.panel, 'glass').base, alpha: 0.45, stroke: INK, lw: 'fine' });
  g.line(p0[0], p0[1] + 0.95, p1[0], p1[1] + 0.95, { stroke: INK, lwWorld: 0.09, cap: 'round' });
  g.line(p0[0], p0[1] + 0.95, p1[0], p1[1] + 0.95, { stroke: '#4a4f5e', lwWorld: 0.05, dash: [0.3, 0.5], dashWorld: true, dashOffset: -((g.t * sp) % 0.8), cap: 'butt' });
};
/* ---- water ---- */
K.waveY = function (x, t, o) { o = o || EMPTY; var amp = o.amp == null ? 0.15 : o.amp, len = o.len || 6, sp = o.speed == null ? 1 : o.speed; return amp * (Math.sin((x / len - t * sp / len) * TAU) * 0.72 + Math.sin((x / (len * 0.41) + t * sp / len * 1.7) * TAU + 1.3) * 0.28); };
/* animated water surface from x0..x1 at level y, filled down to o.bottom */
K.water = function (g, x0, x1, y, o) {
  o = O(o); var col = tri(o.color, 'water'), a = g.visX0(x0), b = g.visX1(x1), bot = o.bottom == null ? y - (o.depth || 2) : o.bottom, c = g.ctx, t = g.t; if (b <= a) return;
  var amp = o.amp == null ? 0.15 : o.amp, len = o.len || 6, step = Math.max(len / 24, 3 / g.px), x, flat = amp * g.px < 0.4;
  var botV = Math.max(bot, g.visY0(bot) - 1);
  c.beginPath(); c.moveTo(a, botV);
  if (flat) { c.lineTo(a, y); c.lineTo(b, y); } else { var xs = Math.floor(a / step) * step; for (x = xs; x < b + step; x += step) { var xx = clamp(x, a, b); c.lineTo(xx, y + K.waveY(xx, t, o)); } }
  c.lineTo(b, botV); c.closePath(); g.paint({ fill: col.base, alpha: o.alpha });
  if (o.line !== false) { c.beginPath(); if (flat) { c.moveTo(a, y); c.lineTo(b, y); } else { var xs2 = Math.floor(a / step) * step, first = true; for (x = xs2; x < b + step; x += step) { var x2 = clamp(x, a, b); if (first) { c.moveTo(x2, y + K.waveY(x2, t, o)); first = false; } else c.lineTo(x2, y + K.waveY(x2, t, o)); } } g.paint({ stroke: o.crest || col.light, lw: 'obj' }); }
  if (o.bands) { var n = o.bands, i, d = (y - bot) / (n + 1); for (i = 1; i <= n; i++) g.rect(a, bot, b - a, (y - bot) - d * i - amp, { fill: (o.deep ? tri(o.deep) : tri('waterDeep')).base, alpha: 0.28 }); }
};
/* still water body with depth bands and drifting light flecks */
K.waterBody = function (g, x0, y0, x1, y1, o) {
  o = O(o); var col = tri(o.color, 'water'), deep = tri(o.deep, 'waterDeep'), n = o.bands || 4, i, a = g.visX0(x0), b = g.visX1(x1); if (b <= a) return;
  g.rect(a, y0, b - a, y1 - y0, { fill: col.base, alpha: o.alpha }); for (i = 1; i <= n; i++) g.rect(a, y0, b - a, (y1 - y0) * (1 - i / (n + 1)), { fill: deep.base, alpha: 0.3 });
  if (o.flecks !== false && g.px > 3) { var c = g.ctx, cell = o.cell || 6, t = g.t; c.beginPath(); for (var ix = Math.floor(a / cell); ix * cell < b; ix++) for (i = 0; i < 2; i++) { var h1 = hash(ix, i + 3), yy = y0 + (y1 - y0) * (0.25 + 0.7 * hash(ix, i + 17)), xx = ix * cell + h1 * cell + Math.sin(t * 0.3 + h1 * 9) * 0.6, l = 0.4 + h1 * 1.2; if (xx > x0 && xx + l < x1) { c.moveTo(xx, yy); c.lineTo(xx + l, yy); } } g.paint({ stroke: col.light, lw: 'fine', alpha: 0.5 }); }
};
K.bubbles = function (g, x, y, h, o) { o = O(o); var n = o.n || 8, sp = o.spread || 0.3, sz = o.size || 0.04, seed = o.seed || 1, t = g.t, i, pts = []; if (sz * g.px < 0.5) return; for (i = 0; i < n; i++) { var u = XS.loop(t * (o.speed || 0.5) * (0.6 + hash(i, seed) * 0.8) / Math.max(0.5, h), 1, hash(i, seed + 1)); pts.push(x + (hash(i, seed + 2) - 0.5) * sp * (0.4 + u) + Math.sin(t * 3 + i) * sz, y + u * h); } g.dots(pts, sz, { stroke: o.color || '#e8f6fa', lw: 'fine', fill: 'rgba(255,255,255,0.25)' }); };
})();

/* Living Cutaways engine — kit C: furnishings, stores, nautical bits, nature, critters */
(function () {
'use strict';
var XS = window.XS, M = XS.mat, INK = XS.INK, TAU = XS.TAU, clamp = XS.clamp, hash = XS.hash, K = XS.kit, tri = XS.tri;
function O(o) { return o || EMPTY; } var EMPTY = {};
var FINE = { stroke: INK, lw: 'fine' }, HAIR = { stroke: INK, lw: 'hair' };
function F(col, w) { return { fill: col, stroke: INK, lw: w || 'obj' }; }

K.crate = function (g, x, y, w, h, o) {
  o = O(o); var col = tri(o.color, 'pine'); g.rect(x, y, w, h, F(col.base, 'fine')); if (h * g.px < 7) return;
  var b = Math.min(w, h) * 0.14; g.rect(x, y, w, b, F(col.shade, 'hair')); g.rect(x, y + h - b, w, b, F(col.shade, 'hair')); g.rect(x, y, b, h, F(col.shade, 'hair')); g.rect(x + w - b, y, b, h, F(col.shade, 'hair'));
  if (o.brace !== false) g.line(x + b, y + b, x + w - b, y + h - b, { stroke: col.shade, lwWorld: b * 0.8, cap: 'butt' });
  if (o.label) g.text(o.label, x + w / 2, y + h / 2, { size: h * 0.2, minPx: 5, font: 'mono', fill: XS.col.shade(col.base, -0.6) });
};
K.barrel = function (g, x, y, h, o) {
  o = O(o); var col = tri(o.color, 'oak'), d = o.d || h * 0.72, hoop = tri(o.hoop, 'iron').base;
  if (o.lying) { var r = d / 2; g.circle(x + r, y + r, r, F(col.base, 'fine')); if (r * g.px > 5) { g.circle(x + r, y + r, r * 0.82, { stroke: col.shade, lw: 'fine' }); g.line(x + r * 0.3, y + r, x + r * 1.7, y + r, { stroke: col.shade, lw: 'hair' }); } return; }
  if (h * g.px < 4) { g.rect(x, y, d, h, col.base); return; }
  var b = d * 0.1; g.path(function (c) { c.moveTo(x + b, y); c.lineTo(x + d - b, y); c.quadraticCurveTo(x + d + b, y + h / 2, x + d - b, y + h); c.lineTo(x + b, y + h); c.quadraticCurveTo(x - b, y + h / 2, x + b, y); c.closePath(); }, F(col.base, 'fine'));
  if (h * g.px > 9) { g.shade(x + d * 0.62, y + h * 0.04, d * 0.3, h * 0.92, 0.15); g.line(x + b * 0.5, y + h * 0.18, x + d - b * 0.5, y + h * 0.18, { stroke: hoop, lwWorld: h * 0.05, cap: 'butt' }); g.line(x + b * 0.5, y + h * 0.82, x + d - b * 0.5, y + h * 0.82, { stroke: hoop, lwWorld: h * 0.05, cap: 'butt' }); g.line(x - b * 0.1, y + h * 0.5, x + d + b * 0.1, y + h * 0.5, { stroke: col.shade, lw: 'hair' }); }
};
K.drum = function (g, x, y, o) { o = O(o); var col = tri(o.color, 'blue'), h = o.h || 0.88, d = o.d || 0.58; g.rect(x, y, d, h, F(col.base, 'fine')); if (h * g.px > 8) { g.line(x, y + h * 0.33, x + d, y + h * 0.33, { stroke: col.shade, lw: 'obj' }); g.line(x, y + h * 0.66, x + d, y + h * 0.66, { stroke: col.shade, lw: 'obj' }); g.light(x + d * 0.15, y, d * 0.12, h, 0.3); } };
K.sack = function (g, x, y, w, o) {
  o = O(o); var col = tri(o.color, 'canvas'), n = o.n || 1, h = w * 0.5, i, row = 0, k = 0, per = o.per || Math.ceil(Math.sqrt(n * 2));
  for (i = 0; i < n; i++) { var sx = x + k * w * 0.92 + row * w * 0.46, sy = y + row * h * 0.82; g.rrect(sx, sy, w, h, h * 0.42, F(hash(i, 3) > 0.5 ? col.base : col.shade, 'fine')); if (h * g.px > 8) g.line(sx + w * 0.2, sy + h * 0.5, sx + w * 0.8, sy + h * 0.55, { stroke: col.shade, lw: 'hair' }); k++; if (k >= per - row) { k = 0; row++; } }
};
K.pallet = function (g, x, y, w, o) { var col = tri(O(o).color, 'pine'); g.rect(x, y + 0.1, w, 0.04, F(col.base, 'hair')); g.rect(x, y, w, 0.03, F(col.base, 'hair')); for (var i = 0; i < 3; i++) g.rect(x + (w - 0.1) * i / 2, y + 0.03, 0.1, 0.07, F(col.shade, 'hair')); };
K.bucket = function (g, x, y, o) { o = O(o); var col = tri(o.color, 'zinc'), s = o.size || 0.3; g.poly([x - s * 0.38, y, x + s * 0.38, y, x + s * 0.5, y + s, x - s * 0.5, y + s], F(col.base, 'fine')); if (s * g.px > 6) g.arc(x, y + s, s * 0.5, 0.2, Math.PI - 0.2, FINE); };
K.toolbox = function (g, x, y, o) { o = O(o); var col = tri(o.color, 'red'), w = o.w || 0.5; g.rect(x, y, w, w * 0.4, F(col.base, 'fine')); g.rect(x + w * 0.3, y + w * 0.4, w * 0.4, w * 0.12, FINE); };
K.amphora = function (g, x, y, o) { o = O(o); var col = tri(o.color, 'terracotta'), h = o.h || 0.9, w = h * 0.38; g.path(function (c) { c.moveTo(x, y); c.quadraticCurveTo(x - w * 0.9, y + h * 0.45, x - w * 0.25, y + h * 0.78); c.lineTo(x - w * 0.22, y + h); c.lineTo(x + w * 0.22, y + h); c.lineTo(x + w * 0.25, y + h * 0.78); c.quadraticCurveTo(x + w * 0.9, y + h * 0.45, x, y); c.closePath(); }, F(col.base, 'fine')); if (h * g.px > 12) { g.arc(x - w * 0.42, y + h * 0.82, w * 0.26, 0.6, 3.6, FINE); g.arc(x + w * 0.42, y + h * 0.82, w * 0.26, -0.5, 2.5, FINE); } };

/* table: (x,y) = floor at left end, w long. o.h height, o.cloth colour, o.items */
K.table = function (g, x, y, w, o) {
  o = O(o); var col = tri(o.color, 'timberDark'), h = o.h || 0.76, t = 0.05;
  if (h * g.px < 3) { g.rect(x, y + h - t, w, t, col.base); return; }
  if (o.cloth) { var cl = tri(o.cloth); g.rect(x - 0.04, y + h * 0.55, w + 0.08, h * 0.45, F(cl.base, 'fine')); g.rect(x + 0.06, y, 0.06, h * 0.55, F(col.base, 'hair')); g.rect(x + w - 0.12, y, 0.06, h * 0.55, F(col.base, 'hair')); }
  else { g.rect(x + 0.06, y, 0.07, h - t, F(col.base, 'hair')); g.rect(x + w - 0.13, y, 0.07, h - t, F(col.base, 'hair')); if (o.rail !== false) g.rect(x + 0.13, y + h - t - 0.09, w - 0.26, 0.09, F(col.shade, 'hair')); g.rect(x - 0.04, y + h - t, w + 0.08, t, F(col.base, 'fine')); }
  var it = o.items, ty = y + h, n, i, seed = o.seed || ((x * 17) | 0); if (!it || g.px < 22) return;
  n = Math.max(1, Math.round(w / 0.45));
  for (i = 0; i < n; i++) { var ix = x + w * (i + 0.5) / n, hs = hash(i, seed);
    if (it === 'plates' || it === 'food') { g.ellipse(ix, ty + 0.012, 0.13, 0.014, F(M.white.base, 'hair')); if (it === 'food') g.ellipse(ix, ty + 0.04, 0.07, 0.03, [M.brown.base, M.red.base, M.foliage.base, M.straw.base][(hs * 4) | 0]); g.rect(ix + 0.16, ty, 0.05, 0.09 + hs * 0.04, F(hs > 0.5 ? M.glass.base : M.brass.base, 'hair')); }
    else if (it === 'papers' || it === 'maps') { g.rect(ix - 0.16, ty, 0.3, 0.012, F(M.paper.base, 'hair')); if (hs > 0.5) g.rect(ix + 0.05, ty + 0.012, 0.16, 0.05, F(M.leather.base, 'hair')); if (it === 'maps' && hs < 0.4) g.rect(ix - 0.1, ty + 0.012, 0.04, 0.12, F(M.brass.base, 'hair')); }
    else if (it === 'tools') { g.rect(ix - 0.15, ty, 0.25, 0.03, F(M.steel.base, 'hair')); if (hs > 0.4) g.rect(ix + 0.06, ty, 0.07, 0.14, F(M.red.base, 'hair')); }
    else if (it === 'bottles') { g.rect(ix - 0.03, ty, 0.07, 0.2 + hs * 0.08, F([M.foliageDark.base, M.brown.base, M.glass.base][(hs * 3) | 0], 'hair')); g.rect(ix + 0.08, ty, 0.06, 0.08, F(M.brass.base, 'hair')); }
    else if (it === 'instruments') { g.rect(ix - 0.12, ty, 0.24, 0.16, F(M.greyDark.base, 'hair')); g.rect(ix - 0.09, ty + 0.05, 0.18, 0.08, { fill: K.blink(i, seed, g.t, 1) ? M.screen.base : '#2b3d48' }); }
  }
};
K.chair = function (g, x, y, o) {
  o = O(o); var col = tri(o.color, 'timberDark'), d = o.facing || 1, type = o.type || 'wood', sh = o.seat || 0.46, w = 0.42;
  if (sh * g.px < 3) return; g.push().translate(x, y); if (d < 0) g.scale(-1, 1);
  if (type === 'stool') { g.rect(-w * 0.4, sh - 0.04, w * 0.8, 0.05, F(col.base, 'fine')); g.line(-w * 0.3, sh - 0.04, -w * 0.4, 0, { stroke: INK, lw: 'obj' }); g.line(w * 0.3, sh - 0.04, w * 0.4, 0, { stroke: INK, lw: 'obj' }); }
  else if (type === 'office') { g.line(0, sh - 0.05, 0, 0.08, { stroke: INK, lwWorld: 0.04 }); g.line(-0.25, 0.05, 0.25, 0.05, { stroke: INK, lwWorld: 0.035 }); g.dots([-0.25, 0.03, 0.25, 0.03], 0.03, INK); g.rrect(-w / 2, sh - 0.05, w, 0.09, 0.03, F(col.base, 'fine')); g.rrect(-w / 2 - 0.05, sh + 0.1, 0.09, 0.5, 0.04, F(col.base, 'fine')); }
  else if (type === 'arm') { g.rrect(-w / 2 - 0.06, 0.06, w + 0.14, sh, 0.06, F(col.base, 'fine')); g.rrect(-w / 2 - 0.1, sh - 0.05, 0.16, 0.62, 0.07, F(col.base, 'fine')); g.rrect(-w / 2 + 0.02, sh, w, 0.1, 0.04, F(col.light, 'hair')); g.rect(-w / 2, 0, 0.06, 0.07, INK); g.rect(w / 2, 0, 0.06, 0.07, INK); }
  else { g.rect(-w / 2, 0, 0.045, sh + 0.48, F(col.base, 'hair')); g.rect(w / 2 - 0.045, 0, 0.045, sh, F(col.base, 'hair')); g.rect(-w / 2, sh - 0.045, w, 0.045, F(col.base, 'fine')); if (sh * g.px > 14) { g.rect(-w / 2, sh + 0.34, 0.05, 0.12, F(col.shade, 'hair')); g.line(-w / 2 + 0.045, sh * 0.4, w / 2 - 0.045, sh * 0.4, { stroke: col.shade, lw: 'fine' }); } }
  g.pop();
};
K.bench = function (g, x, y, w, o) { o = O(o); var col = tri(o.color, 'timber'), sh = o.h || 0.45; if (sh * g.px < 3) return; g.rect(x + 0.08, y, 0.07, sh, F(col.shade, 'hair')); g.rect(x + w - 0.15, y, 0.07, sh, F(col.shade, 'hair')); g.rect(x, y + sh - 0.05, w, 0.06, F(col.base, 'fine')); if (o.back) { g.rect(x, y + sh + 0.3, w, 0.14, F(col.base, 'fine')); g.rect(x + 0.08, y + sh, 0.05, 0.4, F(col.shade, 'hair')); g.rect(x + w - 0.13, y + sh, 0.05, 0.4, F(col.shade, 'hair')); } };
K.bed = function (g, x, y, w, o) {
  o = O(o); var col = tri(o.color, 'timberDark'), bl = tri(o.blanket, 'red'), hd = o.head === 'right' ? -1 : 1, h = o.h || 0.5;
  if (h * g.px < 3) { g.rect(x, y + h * 0.5, w, h * 0.4, bl.base); return; }
  g.push().translate(hd > 0 ? x : x + w, y); if (hd < 0) g.scale(-1, 1);
  g.rect(0, 0, 0.07, h + 0.45, F(col.base, 'fine')); g.rect(w - 0.07, 0, 0.07, h + 0.15, F(col.base, 'fine')); g.rect(0.07, h * 0.45, w - 0.14, 0.1, F(col.shade, 'hair'));
  g.rrect(0.07, h * 0.55 + 0.1 - 0.1, w - 0.14, 0.16, 0.05, F(M.white.base, 'hair')); g.rrect(w * 0.3, h * 0.55, w * 0.7 - 0.07, 0.2, 0.06, F(bl.base, 'fine')); g.rrect(0.1, h * 0.55 + 0.14, w * 0.2, 0.1, 0.05, F(M.white.base, 'hair'));
  g.pop();
};
/* tiered bunks. (x,y) floor-left; o.tiers; o.gap vertical spacing; o.occupied: fn(i)->bool or array */
K.bunk = function (g, x, y, w, o) {
  o = O(o); var col = tri(o.color, 'darkSteel'), n = o.tiers || 2, gap = o.gap || 0.8, i, bl = tri(o.blanket, 'grey');
  if (gap * g.px < 3) { g.rect(x, y, w, n * gap, { fill: col.base, alpha: 0.5 }); return; }
  g.rect(x, y, 0.05, n * gap + 0.1, F(col.base, 'hair')); g.rect(x + w - 0.05, y, 0.05, n * gap + 0.1, F(col.base, 'hair'));
  for (i = 0; i < n; i++) { var by = y + 0.25 + i * gap; g.rect(x, by, w, 0.05, F(col.base, 'hair')); g.rrect(x + 0.05, by + 0.05, w - 0.1, 0.1, 0.04, F(M.white.base, 'hair')); if (gap * g.px > 10) { g.rrect(x + w * 0.3, by + 0.06, w * 0.65, 0.13, 0.05, F(hash(i, (x * 9) | 0) > 0.5 ? bl.base : bl.shade, 'hair')); g.rrect(x + 0.08, by + 0.13, w * 0.16, 0.08, 0.04, F(M.white.base, 'hair')); } }
};
K.hammock = function (g, x0, x1, y, o) {
  o = O(o); var col = tri(o.color, 'canvas'), sag = o.sag || 0.35, sw = o.swing ? Math.sin(g.t * 1.2 + x0) * o.swing : 0, mx = (x0 + x1) / 2 + sw, c = g.ctx;
  c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo(mx, y - sag * 2.2, x1, y); c.quadraticCurveTo(mx, y - sag * (o.occupied ? 0.5 : 1.5), x0, y); c.closePath(); g.paint(F(col.base, 'fine'));
  if (o.occupied && g.px > 10) { g.circle(x0 + (x1 - x0) * 0.22 + sw * 0.5, y - sag * 0.55, 0.11, F(o.skin || '#e0b090', 'hair')); }
};
K.locker = function (g, x, y, w, h, o) { o = O(o); var col = tri(o.color, 'greyLight'), n = o.n || Math.max(1, Math.round(w / 0.4)), i; g.rect(x, y, w, h, F(col.base, 'fine')); if (h * g.px < 10) return; for (i = 0; i < n; i++) { var lx = x + w * i / n; if (i) g.line(lx, y, lx, y + h, FINE); if (h * g.px > 24) { g.rect(lx + w / n * 0.25, y + h * 0.82, w / n * 0.5, h * 0.02, INK); g.rect(lx + w / n * 0.25, y + h * 0.86, w / n * 0.5, h * 0.02, INK); g.rect(lx + w / n * 0.78, y + h * 0.5, w / n * 0.08, h * 0.06, col.shade); } } };
/* shelving with goods: 'boxes'|'bottles'|'books'|'jars'|'sacks'|'tins'|'amphorae'|'crates'|'files'|'parts'|'mixed' */
K.shelf = function (g, x, y, w, h, o) {
  o = O(o); var col = tri(o.color, 'timberDark'), rows = o.rows || Math.max(1, Math.round(h / 0.45)), seed = o.seed || ((x * 31 + y * 7) | 0), goods = o.goods || 'boxes', i, j, rh = h / rows;
  if (o.back) g.rect(x, y, w, h, tri(o.back).base);
  if (rh * g.px < 3) { g.rect(x, y, w, h, { fill: col.base, alpha: 0.6 }); return; }
  if (rh * g.px > 7) for (j = 0; j < rows; j++) { var by = y + j * rh + 0.04, cx = x + 0.05, kind = goods === 'mixed' ? ['boxes', 'bottles', 'jars', 'tins', 'books'][(hash(j, seed) * 5) | 0] : goods, max = rh - 0.09;
    for (i = 0; cx < x + w - 0.1 && i < 80; i++) { var hs = hash(i + j * 97, seed), h2 = hash(i + j * 53, seed + 1), iw, ih;
      if (hs < (o.gaps == null ? 0.12 : o.gaps)) { cx += 0.12; continue; }
      if (kind === 'bottles') { iw = 0.075; ih = Math.min(max, 0.26 + h2 * 0.08); g.rect(cx, by, iw, ih * 0.7, F([M.foliageDark.base, M.brown.base, M.glass.base, M.navy.base][(h2 * 4) | 0], 'hair')); g.rect(cx + iw * 0.3, by + ih * 0.7, iw * 0.4, ih * 0.3, F(M.foliageDark.base, 'hair')); cx += iw + 0.015; }
      else if (kind === 'books' || kind === 'files') { iw = 0.035 + h2 * 0.04; ih = Math.min(max, 0.2 + hs * 0.1); g.rect(cx, by, iw, ih, F([M.redOxide.base, M.navy.base, M.olive.base, M.leather.base, M.cream.base, M.teal.base][(h2 * 6) | 0], 'hair')); cx += iw; }
      else if (kind === 'jars') { iw = 0.11; ih = Math.min(max, 0.16); g.rrect(cx, by, iw, ih, 0.02, F([M.glass.base, M.straw.base, M.terracotta.base, M.cream.base][(h2 * 4) | 0], 'hair')); g.rect(cx + 0.015, by + ih, iw - 0.03, 0.02, F(M.brass.base, 'hair')); cx += iw + 0.025; }
      else if (kind === 'tins') { iw = 0.1; ih = Math.min(max, 0.13); var st = h2 > 0.5 && ih * 2 < max ? 2 : 1; for (var s = 0; s < st; s++) g.rect(cx, by + s * ih, iw, ih, F([M.red.base, M.yellow.base, M.zinc.base, M.blue.base][(hash(i, seed + s) * 4) | 0], 'hair')); cx += iw + 0.01; }
      else if (kind === 'sacks') { iw = 0.5; ih = Math.min(max, 0.22); g.rrect(cx, by, iw, ih, ih * 0.4, F(M.canvas.base, 'hair')); cx += iw; }
      else if (kind === 'amphorae') { K.amphora(g, cx + 0.14, by, { h: Math.min(max, 0.7) }); cx += 0.3; }
      else if (kind === 'crates') { iw = 0.4 + h2 * 0.25; ih = Math.min(max, 0.28 + hs * 0.12); K.crate(g, cx, by, iw, ih, { brace: false }); cx += iw + 0.03; }
      else if (kind === 'parts') { iw = 0.12 + h2 * 0.2; ih = Math.min(max, 0.08 + hs * 0.18); g.rrect(cx, by, iw, ih, 0.02, F([M.steel.base, M.darkSteel.base, M.brass.base, M.rust.base][(h2 * 4) | 0], 'hair')); cx += iw + 0.03; }
      else { iw = 0.16 + h2 * 0.2; ih = Math.min(max, 0.12 + hs * 0.2); g.rect(cx, by, iw, ih, F([M.pine.base, M.tan.base, M.cream.base, M.timber.base][(h2 * 4) | 0], 'hair')); cx += iw + 0.02; } } }
  for (j = 0; j <= rows; j++) g.rect(x, y + j * rh - (j === rows ? 0.04 : 0), w, 0.04, F(col.base, 'hair'));
  g.rect(x, y, 0.045, h, F(col.base, 'hair')); g.rect(x + w - 0.045, y, 0.045, h, F(col.base, 'hair'));
};
K.bottles = function (g, x, y, w, o) { o = O(o); var n = o.n || Math.round(w / 0.1), i, seed = o.seed || 3, h = o.h || 0.3; if (h * g.px < 3) return; for (i = 0; i < n; i++) { var bx = x + w * i / n, hs = hash(i, seed), bh = h * (0.8 + hs * 0.2), col = (o.colors || [M.foliageDark.base, M.brown.base, M.glass.base])[(hash(i, seed + 1) * (o.colors ? o.colors.length : 3)) | 0]; g.rect(bx, y, w / n * 0.72, bh * 0.68, F(col, 'hair')); g.rect(bx + w / n * 0.22, y + bh * 0.68, w / n * 0.28, bh * 0.32, F(col, 'hair')); } };
K.stove = function (g, x, y, w, h, o) {
  o = O(o); var col = tri(o.color, 'castIron'); g.rect(x, y, w, h, F(col.base)); if (h * g.px < 6) return;
  g.rect(x - 0.03, y + h - 0.05, w + 0.06, 0.05, F(col.shade, 'fine')); var dw = Math.min(0.45, w * 0.4); g.rect(x + w * 0.1, y + h * 0.2, dw, h * 0.45, F('#3a2f36', 'fine')); K.fire(g, x + w * 0.1 + 0.03, y + h * 0.22, dw - 0.06, h * 0.36, { intensity: o.fire == null ? 1 : o.fire, seed: (x * 3) | 0 });
  if (w > 0.9) g.rect(x + w * 0.58, y + h * 0.2, w * 0.32, h * 0.45, F(col.light, 'fine'));
  if (o.pots !== false) { g.rect(x + w * 0.15, y + h, 0.3, 0.2, F(M.copper.base, 'fine')); if (w > 0.9) g.rect(x + w * 0.6, y + h, 0.24, 0.14, F(M.darkSteel.base, 'fine')); }
  if (o.flue) g.rect(x + w * 0.75, y + h, 0.14, o.flue, F(col.base, 'fine'));
};
K.sink = function (g, x, y, w, o) { o = O(o); var col = tri(o.color, 'white'); g.rect(x, y + 0.7, w, 0.2, F(col.base, 'fine')); g.rect(x + w * 0.45, y, w * 0.1, 0.7, F(M.grey.base, 'hair')); g.polyline([[x + w * 0.15, y + 0.9], [x + w * 0.15, y + 1.08], [x + w * 0.3, y + 1.08]], { stroke: M.chrome.base, lw: 'obj' }); };
K.clock = function (g, cx, cy, r, o) { o = O(o); var secs = o.time == null ? g.t * (o.rate || 60) + (o.start || 36000) : o.time; g.circle(cx, cy, r, F(tri(o.color, 'brass').base, 'fine')); if (r * g.px < 4) return; g.circle(cx, cy, r * 0.82, F('#f6f1e2', 'hair')); var ha = Math.PI / 2 - (secs / 43200) * TAU, ma = Math.PI / 2 - (secs / 3600) * TAU; g.line(cx, cy, cx + Math.cos(ha) * r * 0.42, cy + Math.sin(ha) * r * 0.42, { stroke: INK, lw: 'obj' }); g.line(cx, cy, cx + Math.cos(ma) * r * 0.66, cy + Math.sin(ma) * r * 0.66, { stroke: INK, lw: 'fine' }); };
K.bell = function (g, x, y, r, o) { o = O(o); var a = o.swing ? Math.sin(g.t * 3) * o.swing : 0; g.push().translate(x, y).rotate(a); g.path(function (c) { c.moveTo(-r * 0.3, 0); c.quadraticCurveTo(-r * 0.5, -r * 1.2, -r, -r * 1.5); c.lineTo(r, -r * 1.5); c.quadraticCurveTo(r * 0.5, -r * 1.2, r * 0.3, 0); c.closePath(); }, F(tri(o.color, 'bronze').base, 'fine')); g.circle(0, -r * 1.6, r * 0.14, INK); g.pop(); };
/* hand cart / wagon. (x,y) = ground under centre. o.roll = distance travelled (wheel rotation) */
K.cart = function (g, x, y, o) {
  o = O(o); var col = tri(o.color, 'timber'), w = o.w || 1.6, h = o.h || 0.5, r = o.r || 0.32, d = o.facing || 1, a = -(o.roll || 0) / r * d;
  g.push().translate(x, y); if (d < 0) g.scale(-1, 1);
  g.rect(-w / 2, r * 1.3, w, h, F(col.base)); if (h * g.px > 8) { g.line(-w / 2, r * 1.3 + h * 0.5, w / 2, r * 1.3 + h * 0.5, { stroke: col.shade, lw: 'hair' }); }
  if (o.load === 'coal' || o.load === 'ore' || o.load === 'earth') g.path(function (c) { c.moveTo(-w / 2 + 0.05, r * 1.3 + h); c.quadraticCurveTo(0, r * 1.3 + h * 1.9, w / 2 - 0.05, r * 1.3 + h); c.closePath(); }, F(tri(o.load === 'earth' ? 'earth' : o.load).base, 'fine'));
  else if (o.load === 'crates') { K.crate(g, -w * 0.4, r * 1.3 + h, w * 0.4, 0.4); K.crate(g, 0.02, r * 1.3 + h, w * 0.35, 0.3); }
  else if (o.load === 'barrels') { K.barrel(g, -w * 0.4, r * 1.3 + h, 0.7); K.barrel(g, 0.05, r * 1.3 + h, 0.7); }
  if (o.shaft !== false) g.line(w / 2, r * 1.3 + h * 0.3, w / 2 + (o.shaftL || 0.9), r * 1.3 + h * 0.5, { stroke: INK, lwWorld: 0.05 });
  var two = o.wheels !== 2; K.wheel(g, two ? -w * 0.28 : 0, r, r, a, { spokes: 8, color: o.wheelColor || 'timberDark', rim: r * 0.16 }); if (two) K.wheel(g, w * 0.28, r, r, a + 0.4, { spokes: 8, color: o.wheelColor || 'timberDark', rim: r * 0.16 });
  g.pop();
};
/* ---- nautical ---- */
K.steeringWheel = function (g, cx, cy, r, angle, o) {
  o = O(o); var col = tri(o.color, 'mahogany'), n = o.spokes || 8, i, c = g.ctx; if (r * g.px < 2.5) { g.circle(cx, cy, r, { stroke: col.base, lw: 1 }); return; }
  c.beginPath(); for (i = 0; i < n; i++) { var a = (angle || 0) + i * TAU / n; c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * r * 1.28, cy + Math.sin(a) * r * 1.28); } g.paint({ stroke: INK, lwWorld: r * 0.1 }); g.paint({ stroke: col.base, lwWorld: r * 0.055, minLw: 0.4 });
  c.beginPath(); c.arc(cx, cy, r * 0.92, 0, TAU); g.paint({ stroke: INK, lwWorld: r * 0.2 }); g.paint({ stroke: col.base, lwWorld: r * 0.13, minLw: 0.5 }); g.circle(cx, cy, r * 0.18, F(tri(o.hub, 'brass').base, 'fine'));
};
/* naval gun on a truck carriage. (x,y) = deck under carriage centre. o.elev radians, o.recoil m */
K.cannon = function (g, x, y, o) {
  o = O(o); var len = o.len || 2.8, d = o.facing || 1, col = tri(o.color, 'blackIron'), wood = tri(o.carriage, 'redOxide'), cal = o.d || len * 0.11, rc = o.recoil || 0;
  g.push().translate(x - d * rc, y); if (d < 0) g.scale(-1, 1);
  if (len * g.px < 8) { g.rect(-len * 0.4, 0.25, len, cal * 1.4, col.base); g.pop(); return; }
  var tr = len * 0.085; g.poly([-len * 0.42, tr * 1.1, len * 0.22, tr * 1.1, len * 0.22, tr * 1.1 + cal * 2.4, len * 0.05, tr * 1.1 + cal * 2.4, -len * 0.08, tr * 1.1 + cal * 1.6, -len * 0.25, tr * 1.1 + cal * 1.0, -len * 0.42, tr * 1.1 + cal * 0.5], F(wood.base));
  K.wheel(g, -len * 0.28, tr, tr, 0, { solid: true, color: wood.shade }); K.wheel(g, len * 0.12, tr * 1.15, tr * 1.15, 0, { solid: true, color: wood.shade });
  g.push().translate(len * 0.1, tr * 1.1 + cal * 2.3).rotate(o.elev || 0);
  g.poly([-len * 0.48, -cal * 0.95, len * 0.52, -cal * 0.62, len * 0.52, cal * 0.62, -len * 0.48, cal * 0.95], F(col.base)); g.circle(-len * 0.5, 0, cal * 0.45, F(col.base, 'fine')); g.rect(len * 0.47, -cal * 0.78, len * 0.05, cal * 1.56, F(col.base, 'fine'));
  if (len * g.px > 30) { g.line(-len * 0.3, -cal * 0.9, -len * 0.3, cal * 0.9, { stroke: col.light, lw: 'fine' }); g.line(-len * 0.05, -cal * 0.8, -len * 0.05, cal * 0.8, { stroke: col.light, lw: 'fine' }); g.line(len * 0.25, -cal * 0.72, len * 0.25, cal * 0.72, { stroke: col.light, lw: 'fine' }); g.circle(0, 0, cal * 0.4, F(col.shade, 'hair')); }
  g.pop(); g.pop();
};
K.anchor = function (g, x, y, h, o) {
  o = O(o); var col = tri(o.color, 'blackIron'), w = h * 0.62, st = { stroke: col.base, lwWorld: h * 0.07, cap: 'round', minLw: 1 };
  g.push().translate(x, y).rotate(o.rot || 0);
  g.line(0, 0, 0, h * 0.9, st); g.line(-w * 0.45, h * 0.82, w * 0.45, h * 0.82, st); g.path(function (c) { c.moveTo(-w / 2, h * 0.28); c.quadraticCurveTo(-w * 0.35, 0, 0, 0); c.quadraticCurveTo(w * 0.35, 0, w / 2, h * 0.28); }, st);
  if (h * g.px > 10) { g.poly([-w / 2, h * 0.36, -w * 0.62, h * 0.2, -w * 0.38, h * 0.22], F(col.base, 'hair')); g.poly([w / 2, h * 0.36, w * 0.62, h * 0.2, w * 0.38, h * 0.22], F(col.base, 'hair')); g.circle(0, h * 0.96, h * 0.07, { stroke: col.base, lwWorld: h * 0.035 }); }
  g.pop();
};
/* capstan (side view): drum on deck at (x,y), bars sweep round (o.bars) */
K.capstan = function (g, x, y, r, angle, o) {
  o = O(o); var col = tri(o.color, 'oak'), h = o.h || r * 2.4, n = o.bars == null ? 6 : o.bars, bl = o.barL || r * 4, i;
  for (i = 0; i < n; i++) { var a = (angle || 0) + i * TAU / n; if (Math.sin(a) > 0) bar(a); }
  g.poly([x - r, y, x + r, y, x + r * 0.7, y + h * 0.7, x - r * 0.7, y + h * 0.7], F(col.base)); g.rect(x - r * 0.95, y + h * 0.7, r * 1.9, h * 0.3, F(col.shade));
  if (r * g.px > 8) { var c = g.ctx; c.beginPath(); for (i = 0; i < 5; i++) { var u = XS.loop((angle || 0) / TAU * 5 + i, 5) / 5, wx = Math.cos(Math.PI * u); c.moveTo(x - wx * r, y); c.lineTo(x - wx * r * 0.7, y + h * 0.7); } g.paint({ stroke: col.shade, lw: 'fine' }); }
  for (i = 0; i < n; i++) { var a2 = (angle || 0) + i * TAU / n; if (Math.sin(a2) <= 0) bar(a2); }
  function bar(a) { var ex = x + Math.cos(a) * bl; g.line(x + Math.cos(a) * r * 0.8, y + h * 0.85, ex, y + h * 0.85, { stroke: INK, lwWorld: 0.09 }); g.line(x + Math.cos(a) * r * 0.8, y + h * 0.85, ex, y + h * 0.85, { stroke: tri(o.barColor, 'timber').base, lwWorld: 0.055, minLw: 0.4 }); }
};
/* winch drum with wound cable, face-on */
K.winch = function (g, cx, cy, r, angle, o) { o = O(o); var col = tri(o.color, 'darkSteel'); g.circle(cx, cy, r, F(col.base)); if (r * g.px < 4) return; g.circle(cx, cy, r * 0.78, F(tri(o.cable, 'iron').base, 'fine')); if (r * g.px > 10) { g.circle(cx, cy, r * 0.66, { stroke: M.steel.base, lw: 'hair' }); g.circle(cx, cy, r * 0.54, { stroke: M.steel.base, lw: 'hair' }); } g.circle(cx, cy, r * 0.36, F(col.shade, 'fine')); var i, pts = []; for (i = 0; i < 6; i++) { var a = (angle || 0) + i * TAU / 6; pts.push(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9); } g.dots(pts, r * 0.05, col.light); g.line(cx, cy, cx + Math.cos(angle || 0) * r * 0.36, cy + Math.sin(angle || 0) * r * 0.36, FINE); };
K.dish = function (g, x, y, r, o) { o = O(o); var col = tri(o.color, 'white'), a = o.angle == null ? 0.7 : o.angle; if (o.mast) g.rect(x - 0.06, y - o.mast, 0.12, o.mast, F(M.darkSteel.base, 'fine')); g.push().translate(x, y).rotate(a); g.path(function (c) { c.moveTo(0, -r); c.quadraticCurveTo(-r * 0.7, 0, 0, r); c.quadraticCurveTo(-r * 0.3, 0, 0, -r); c.closePath(); }, F(col.base, 'fine')); g.line(-r * 0.3, 0, r * 0.45, 0, FINE); g.circle(r * 0.45, 0, r * 0.07, INK); g.pop(); };
/* ---- nature ---- */
K.tree = function (g, x, y, h, o) {
  o = O(o); var type = o.type || 'round', seed = o.seed || ((x * 13) | 0), col = tri(o.color, 'foliage'), tw = h * 0.06, i, sway = Math.sin(g.t * 0.8 + seed) * h * 0.008;
  if (h * g.px < 3) { g.line(x, y, x, y + h, { stroke: col.shade, lw: 1.5 }); return; }
  g.poly([x - tw, y, x + tw, y, x + tw * 0.5, y + h * 0.5, x - tw * 0.5, y + h * 0.5], F(tri(o.trunk, 'brown').base, 'fine'));
  if (type === 'conifer') { for (i = 0; i < 4; i++) { var by = y + h * (0.2 + i * 0.19), bw = h * (0.26 - i * 0.05); g.poly([x - bw, by, x + bw, by, x + sway * (i + 1), by + h * 0.3], F(i % 2 ? col.base : col.shade, 'fine')); } }
  else if (type === 'poplar') { g.ellipse(x + sway, y + h * 0.6, h * 0.12, h * 0.4, F(col.base, 'fine')); g.ellipse(x + sway + h * 0.03, y + h * 0.55, h * 0.06, h * 0.3, { fill: col.shade, alpha: 0.5 }); }
  else if (type === 'palm') { g.line(x, y, x + h * 0.06, y + h * 0.9, { stroke: tri('brown').base, lwWorld: tw }); for (i = 0; i < 7; i++) { var a = 0.2 + i * 0.45, ex = x + h * 0.06 + Math.cos(a) * h * 0.32, ey = y + h * 0.9 + Math.sin(a) * h * 0.16 - Math.abs(Math.cos(a)) * h * 0.1; g.quad(x + h * 0.06, y + h * 0.9, (x + ex) / 2, y + h * 1.0, ex + sway * 3, ey, { stroke: col.base, lwWorld: h * 0.035, cap: 'round' }); } }
  else { var n = 5; for (i = 0; i < n; i++) { var hx = hash(i, seed), hy = hash(i, seed + 1); g.circle(x + (hx - 0.5) * h * 0.4 + sway, y + h * (0.55 + hy * 0.25), h * (0.17 + hash(i, seed + 2) * 0.08), F(i % 2 ? col.base : col.shade, 'fine')); } g.circle(x - h * 0.06 + sway, y + h * 0.74, h * 0.16, col.base); g.circle(x - h * 0.1 + sway, y + h * 0.8, h * 0.07, { fill: col.light, alpha: 0.5 }); }
};
K.shrub = function (g, x, y, w, o) { o = O(o); var col = tri(o.color, 'foliageDark'), seed = o.seed || ((x * 7) | 0), i, n = Math.max(2, Math.round(w / 0.5)); if (w * g.px < 3) return; for (i = 0; i < n; i++) g.circle(x + w * (i + 0.5) / n, y + w * 0.18 + hash(i, seed) * w * 0.08, w / n * (0.6 + hash(i, seed + 1) * 0.3), F(i % 2 ? col.base : col.shade, 'hair')); };
K.grass = function (g, x0, x1, y, o) { o = O(o); var col = tri(o.color, 'grass'), h = o.h || 0.25; g.rect(x0, y - 0.02, x1 - x0, h * 0.4, col.base); if (g.px < 14) return; var c = g.ctx, a = g.visX0(x0), b = g.visX1(x1), i; c.beginPath(); for (i = Math.ceil(a / 0.22); i * 0.22 < b; i++) { var bx = i * 0.22 + hash(i, 4) * 0.1; c.moveTo(bx, y); c.lineTo(bx + (hash(i, 5) - 0.5) * 0.14 + Math.sin(g.t + i) * 0.015, y + h * (0.5 + hash(i, 6) * 0.5)); } g.paint({ stroke: col.shade, lw: 'fine' }); };
K.cloud = function (g, x, y, w, o) { o = O(o); var col = tri(o.color, 'cloud'), seed = o.seed || ((x * 3) | 0), n = 5, i, c = g.ctx, h = w * 0.22; if (w * g.px < 4) return;
  function shape(k, dy) { c.beginPath(); for (i = 0; i < n; i++) { var cx = x + w * (i + 0.5) / n, r = h * (0.55 + hash(i, seed) * 0.6) * (1 - Math.abs(i - 2) * 0.15) * k; c.moveTo(cx + r, y + r * 0.3 + dy); c.arc(cx, y + r * 0.3 + dy, r, 0, TAU); } var bx = (w / 2 - h * 0.25) * k, by = h * 0.4 * k; c.moveTo(x + w / 2 + bx, y + h * 0.05 + dy); c.ellipse(x + w / 2, y + h * 0.05 + dy, bx, by, 0, 0, TAU); }
  var al = o.alpha == null ? 0.92 : o.alpha;
  if (XS.style.on && o.shade !== false && w * g.px > 14 && !g.measuring) { /* a watercolour cloud: bare paper left in the sky wash, a grey-blue shadow wash along its base */
    var raw = g.raw; shape(1.06, 0); g.paint({ fill: col.base, alpha: al * 0.35 }); shape(1, 0); g.paint({ fill: col.base, alpha: al });
    g.push(); shape(1, 0); c.clip(); var gr = raw.createLinearGradient(0, y - h * 0.35, 0, y + h * 0.75), ga = raw.globalAlpha; gr.addColorStop(0, 'rgba(122,132,160,0.5)'); gr.addColorStop(0.55, 'rgba(140,150,172,0.14)'); gr.addColorStop(1, 'rgba(140,150,172,0)');
    raw.fillStyle = gr; raw.globalAlpha = ga * al; raw.fillRect(x - h, y - h, w + h * 2, h * 3); raw.globalAlpha = ga; g.pop(); return; }
  shape(1, 0); g.paint({ fill: col.base, alpha: al }); };
/* waving flag on a staff at (x,y) = top of hoist; w fly, h hoist. o.colors horizontal stripes | o.draw(g,w,h) custom in local 0..w,0..h | o.wind (−1..1 direction) */
K.flag = function (g, x, y, w, h, o) {
  o = O(o); var cols = o.colors || [M.red.base], n = 8, i, j, c = g.ctx, t = g.t, dir = o.wind == null ? 1 : (o.wind < 0 ? -1 : 1), amp = h * 0.12 * Math.min(1, Math.abs(o.wind == null ? 1 : o.wind) + 0.3);
  if (o.pole) g.line(x, y, x, y - o.pole, { stroke: tri(o.poleColor, 'timberDark').base, lwWorld: Math.max(0.04, h * 0.05), minLw: 0.8 });
  if (h * g.px < 2) return;
  function wy(u) { return Math.sin(u * 5 - t * 5 + x) * amp * u; }
  for (j = 0; j < cols.length; j++) { var y0 = y - h * j / cols.length, y1 = y - h * (j + 1) / cols.length; c.beginPath(); for (i = 0; i <= n; i++) { var u = i / n; c[i ? 'lineTo' : 'moveTo'](x + dir * w * u, y0 + wy(u)); } for (i = n; i >= 0; i--) { var u2 = i / n; c.lineTo(x + dir * w * u2, y1 + wy(u2)); } c.closePath(); g.paint(cols[j].base || cols[j]); }
  if (o.draw && h * g.px > 6) { g.push(); g.translate(x, y - h + wy(0.5)); if (dir < 0) g.scale(-1, 1); o.draw(g, w, h); g.pop(); }
  c.beginPath(); for (i = 0; i <= n; i++) { var u3 = i / n; c[i ? 'lineTo' : 'moveTo'](x + dir * w * u3, y + wy(u3)); } for (i = n; i >= 0; i--) { var u4 = i / n; c.lineTo(x + dir * w * u4, y - h + wy(u4)); } c.closePath(); g.paint(FINE);
};
/* ---- critters ---- */
K.fish = function (g, x, y, len, o) {
  o = O(o); var col = tri(o.color, 'steel'), d = o.facing || 1, ph = o.phase || 0, wag = Math.sin(g.t * 6 + ph) * 0.35;
  if (len * g.px < 2) return; if (len * g.px < 6) { g.ellipse(x, y, len * 0.45, len * 0.14, col.base); return; }
  g.push().translate(x, y); if (d < 0) g.scale(-1, 1);
  g.push().translate(-len * 0.34, 0).rotate(wag); g.poly([0, 0, -len * 0.26, len * 0.17, -len * 0.2, 0, -len * 0.26, -len * 0.17], F(col.shade, 'fine')); g.pop();
  g.path(function (c) { c.moveTo(len * 0.5, 0); c.quadraticCurveTo(len * 0.1, len * 0.26, -len * 0.38, 0); c.quadraticCurveTo(len * 0.1, -len * 0.22, len * 0.5, 0); c.closePath(); }, F(col.base, 'fine'));
  if (len * g.px > 14) { g.circle(len * 0.33, len * 0.03, len * 0.022, INK); g.poly([0, len * 0.1, -len * 0.14, len * 0.22, -len * 0.16, len * 0.08], F(col.shade, 'hair')); }
  g.pop();
};
K.bird = function (g, x, y, span, o) {
  o = O(o); var col = tri(o.color, 'white'), d = o.facing || 1, f = Math.sin(g.t * (o.rate || 7) + (o.phase || 0)), wy = span * 0.22 * f;
  if (span * g.px < 2.5) return;
  if (span * g.px < 12) { g.polyline([[x - span / 2, y + wy], [x, y], [x + span / 2, y + wy]], { stroke: o.farColor || INK, lw: 'fine' }); return; }
  g.push().translate(x, y); if (d < 0) g.scale(-1, 1);
  g.poly([0, 0, -span * 0.42, wy + span * 0.04, -span * 0.3, wy * 0.5 - span * 0.03], F(col.shade, 'fine'));
  g.ellipse(0, 0, span * 0.2, span * 0.07, F(col.base, 'fine')); g.circle(span * 0.2, span * 0.03, span * 0.055, F(col.base, 'fine')); g.poly([span * 0.25, span * 0.04, span * 0.33, span * 0.02, span * 0.25, 0], tri(o.beak, 'yellow').base);
  g.poly([0, span * 0.02, span * 0.1, wy * 1.6 + span * 0.1, -span * 0.16, wy * 1.2 + span * 0.02], F(col.base, 'fine')); g.poly([-span * 0.18, 0, -span * 0.32, -span * 0.03, -span * 0.3, span * 0.03], F(col.shade, 'hair'));
  g.pop();
};
K.rat = function (g, x, y, o) {
  o = O(o); var col = tri(o.color, 'greyDark'), d = o.facing || 1, s = o.size || 0.22, ph = (o.phase || 0) * TAU * 3; if (s * g.px < 2.5) return;
  g.push().translate(x, y); if (d < 0) g.scale(-1, 1);
  g.quad(-s * 0.5, s * 0.2, -s * 1.0, s * 0.1 + Math.sin(ph) * s * 0.1, -s * 1.4, s * 0.3, { stroke: tri('pink').base, lw: 'fine' });
  if (s * g.px > 8) { g.line(-s * 0.3, s * 0.15, -s * 0.3 + Math.sin(ph) * s * 0.15, 0, FINE); g.line(s * 0.25, s * 0.15, s * 0.25 - Math.sin(ph) * s * 0.15, 0, FINE); }
  g.ellipse(0, s * 0.28, s * 0.55, s * 0.26, F(col.base, 'fine')); g.poly([s * 0.35, s * 0.42, s * 0.85, s * 0.2, s * 0.35, s * 0.1], F(col.base, 'fine')); g.circle(s * 0.42, s * 0.5, s * 0.1, F(tri('pink').base, 'hair')); if (s * g.px > 10) g.circle(s * 0.6, s * 0.3, s * 0.03, INK);
  g.pop();
};
/* four-legged animal generator. gait phase 0..1 (cycle); o.moving */
function quad(g, x, y, d, ph, L) {
  var s = L.h, col = tri(L.color), bl = s * L.len, bh = s * L.deep, by = s * L.leg, moving = L.moving !== false, c = g.ctx, i, spx = s * g.px;
  g.push().translate(x, y); if (d < 0) g.scale(-1, 1);
  if (spx < 5) { g.rect(-bl / 2, by, bl, bh, col.base); g.rect(bl * 0.4, by + bh * 0.5, s * 0.1, s * L.neck, col.base); g.pop(); return; }
  /* people pass: drawn like the figures: tapered legs with paws, one organic body silhouette, a wedge head with a muzzle, a shadow tone under the belly */
  var lw = 1.1 * g.inkScale / g.px, w0 = s * L.legW * 0.95, w1 = s * L.legW * 0.55, w2 = s * L.legW * 0.42, ph2 = w2 * 0.9;
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = lw;
  var legs = [[-bl * 0.42, 0], [-bl * 0.34, 0.5], [bl * 0.36, 0.25], [bl * 0.44, 0.75]];
  for (i = 0; i < 4; i++) { var u = XS.loop(ph + legs[i][1], 1), sw = moving ? (u < 0.6 ? 0.5 - u / 0.6 : (u - 0.6) / 0.4 - 0.5) : (i % 2 ? 0.08 : -0.08), lift = moving && u > 0.6 ? Math.sin((u - 0.6) / 0.4 * Math.PI) * by * 0.25 : 0, hx = legs[i][0], fx = hx + sw * by * L.stride, kx = (hx + fx) / 2 + (i < 2 ? -1 : 1) * by * 0.12 * (lift > 0 ? 2 : 1), ky = by * 0.5 + lift * 0.6, top = by + bh * 0.4;
    c.beginPath(); c.moveTo(hx - w0, top); c.lineTo(kx - w1, ky); c.lineTo(fx - w2, lift + ph2); c.lineTo(fx - w2, lift); c.lineTo(fx + w2 * 2, lift); c.lineTo(fx + w2 * 1.7, lift + ph2); c.lineTo(fx + w2, lift + ph2 * 1.1); c.lineTo(kx + w1, ky); c.lineTo(hx + w0, top); c.closePath();
    c.fillStyle = i % 2 ? col.base : col.shade; c.fill(); c.stroke(); }
  var bob = moving ? Math.sin(ph * TAU * 2) * s * 0.012 : 0, x0 = -bl * 0.5, x1 = bl * 0.5, yb = by + bob, yt = by + bh + bob;
  g.quad(x0 + bl * 0.02, yb + bh * 0.8, -bl * 0.62, yb + bh * 0.5, -bl * 0.56 + (moving ? Math.sin(ph * TAU) * s * 0.03 : 0), by + bh * (L.tailDown ? -0.3 : 0.1), { stroke: INK, lwWorld: s * L.tail + lw * 2, cap: 'round' });
  g.quad(x0 + bl * 0.02, yb + bh * 0.8, -bl * 0.62, yb + bh * 0.5, -bl * 0.56 + (moving ? Math.sin(ph * TAU) * s * 0.03 : 0), by + bh * (L.tailDown ? -0.3 : 0.1), { stroke: tri(L.mane || L.color).shade, lwWorld: s * L.tail, cap: 'round' });
  var nx = bl * 0.42, ny = yb + bh * 0.7, hx2 = nx + s * L.neck * 0.5, hy2 = ny + s * L.neck * (L.headUp == null ? 0.9 : L.headUp);
  g.poly([nx - s * L.neckW, ny, nx + s * L.neckW * 0.6, ny - bh * 0.3, hx2 + s * L.neckW * 0.5, hy2 - s * L.neckW * 0.4, hx2 - s * L.neckW * 0.6, hy2 + s * L.neckW * 0.2], F(col.base, 'fine'));
  c.beginPath(); c.moveTo(x0, yb + bh * 0.55);
  c.quadraticCurveTo(x0 - bl * 0.02, yt + bh * 0.03, x0 + bl * 0.2, yt);
  c.quadraticCurveTo(0, yt - bh * 0.12, x1 - bl * 0.2, yt + bh * 0.03);
  c.quadraticCurveTo(x1 + bl * 0.05, yt, x1 + bl * 0.02, yb + bh * 0.5);
  c.quadraticCurveTo(x1, yb - bh * 0.07, x1 - bl * 0.25, yb);
  c.quadraticCurveTo(0, yb + bh * 0.04, x0 + bl * 0.25, yb + bh * 0.2);
  c.quadraticCurveTo(x0 + bl * 0.04, yb + bh * 0.14, x0, yb + bh * 0.55); c.closePath();
  c.fillStyle = col.base; c.fill(); c.strokeStyle = INK; c.lineWidth = lw; c.stroke();
  if (spx > 16) { c.beginPath(); c.moveTo(x1 - bl * 0.25, yb + lw); c.quadraticCurveTo(0, yb + bh * 0.05, x0 + bl * 0.25, yb + bh * 0.21); c.quadraticCurveTo(0, yb + bh * 0.4, x1 - bl * 0.1, yb + bh * 0.22); c.closePath(); c.fillStyle = col.shade; c.globalAlpha *= 0.7; c.fill(); c.globalAlpha /= 0.7; }
  var h = s * L.head;
  g.push().translate(hx2, hy2).rotate(L.headA || -0.5);
  g.poly([-h * 0.2, h * 0.18, -h * 0.07, h * 0.58, h * 0.1, h * 0.2], F(col.shade, 'hair'));
  c.beginPath(); c.moveTo(-h * 0.28, h * 0.16); c.quadraticCurveTo(-h * 0.05, h * 0.38, h * 0.26, h * 0.25); c.lineTo(h * 0.66, h * 0.1); c.quadraticCurveTo(h * 0.82, h * 0.02, h * 0.72, -h * 0.13); c.lineTo(h * 0.3, -h * 0.24); c.quadraticCurveTo(-h * 0.26, -h * 0.36, -h * 0.28, h * 0.16); c.closePath();
  c.fillStyle = col.base; c.fill(); c.strokeStyle = INK; c.lineWidth = lw; c.stroke();
  if (spx > 24) { g.circle(h * 0.22, h * 0.1, Math.max(s * 0.012, 0.6 / g.px), INK); g.circle(h * 0.74, -h * 0.01, Math.max(s * 0.014, 0.6 / g.px), INK); }
  g.pop();
  if (L.mane && s * g.px > 10) g.line(nx - s * L.neckW * 0.8, ny + s * 0.02, hx2 - s * L.neckW * 0.7, hy2 + s * L.neckW * 0.1, { stroke: tri(L.mane).shade, lwWorld: s * 0.045, cap: 'round' });
  if (L.after) L.after(g, s, bl, by, bh + bob);
  g.pop();
}
/* r3: horse with its own silhouette (arched neck, withers, croup, deep girth) and jointed legs: forearm-knee-cannon-fetlock-pastern-hoof in front,
   gaskin-hock-cannon behind; four-beat walk (LH, LF, RH, RF). Hooves and pasterns above ~60 px/m. o: {h (withers, m), color, mane, facing, phase, moving, harness, saddle, graze} */
var HJ = [0, 0];
function hik(ax, ay, bx, by, l1, l2, dir) { var dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1e-6, mx = l1 + l2 - 1e-3; if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; } var a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)); HJ[0] = ax + dx / d * a - dir * h * dy / d; HJ[1] = ay + dy / d * a + dir * h * dx / d; }
var HLEG = [[0.3, 0.6, 0.25, 1, -1], [0.27, 0.6, 0.75, 1, 1], [-0.33, 0.62, 0, 0, -1], [-0.36, 0.62, 0.5, 0, 1]];  /* [hipX, hipY, phase, front?, near(1)/far(-1)] */
function horseLeg(g, L, ph, moving, col, near, s, lwO, detail) {
  var c = g.ctx, front = L[3], u = XS.loop(ph + L[2], 1), stance = 0.62, sw, lift = 0, fold = 0, st = 0.36;
  if (moving) { if (u < stance) sw = 0.5 - u / stance; else { var v = (u - stance) / (1 - stance); sw = -0.5 + XS.ease(v, 'inOut'); lift = Math.sin(v * Math.PI); fold = lift; } } else sw = front ? (L[4] > 0 ? 0.12 : -0.22) : (L[4] > 0 ? -0.12 : 0.28);   /* standing square-ish: far legs offset so all four read */
  var ax = L[0], ay = L[1], hx = ax + (front ? 0.04 : -0.02) + sw * st, hy = 0.035 + lift * (front ? 0.12 : 0.08);
  /* fetlock above the hoof; in the swing the pastern folds back */
  var fx = hx - (front ? 0.03 : 0.035) + (-0.07 * fold), fy = hy + 0.075 - 0.02 * fold;
  var l1 = front ? 0.27 : 0.3, l2 = front ? 0.238 : 0.26, kx, ky;
  hik(ax, ay, fx, fy, l1, l2, front ? 1 : -1); kx = HJ[0]; ky = HJ[1];
  if (front && fold > 0) { kx += 0.05 * fold; ky += 0.03 * fold; }   /* the knee comes forward as the leg picks up */
  var base = near > 0 ? col.base : col.shade, w1 = front ? 0.09 : 0.12, w2 = 0.05, ty = front ? 0.04 : 0.12;   /* the gaskin starts high, into the quarter */
  c.lineCap = 'round'; c.lineJoin = 'round';
  /* people pass: the upper leg is a tapered muscle shape, the cannon a slim bone (was two sausages) */
  var ux = kx - ax, uy = ky - (ay + ty), ul = Math.hypot(ux, uy) || 1, px = -uy / ul, py = ux / ul, wa = w1 * 0.62, wb = w2 * 0.5;
  c.beginPath(); c.moveTo(kx, ky); c.lineTo(fx, fy); c.lineTo(hx, hy); c.strokeStyle = INK; c.lineWidth = w2 * 0.8 + lwO * 2; c.stroke(); c.strokeStyle = base; c.lineWidth = w2 * 0.8; c.stroke();
  c.beginPath(); c.moveTo(ax + px * wa, ay + ty + py * wa); c.quadraticCurveTo((ax + kx) / 2 + px * wa * 1.05, (ay + ty + ky) / 2 + py * wa * 1.05, kx + px * wb, ky + py * wb); c.lineTo(kx - px * wb, ky - py * wb); c.quadraticCurveTo((ax + kx) / 2 - px * wa * 0.8, (ay + ty + ky) / 2 - py * wa * 0.8, ax - px * wa, ay + ty - py * wa); c.closePath(); c.fillStyle = base; c.fill();
  c.beginPath(); c.moveTo(ax + px * wa * 0.95 + ux / ul * 0.05, ay + ty + py * wa * 0.95 + uy / ul * 0.05); c.quadraticCurveTo((ax + kx) / 2 + px * wa * 1.05, (ay + ty + ky) / 2 + py * wa * 1.05, kx + px * wb, ky + py * wb); c.moveTo(kx - px * wb, ky - py * wb); c.quadraticCurveTo((ax + kx) / 2 - px * wa * 0.8, (ay + ty + ky) / 2 - py * wa * 0.8, ax - px * wa * 0.95 + ux / ul * 0.05, ay + ty - py * wa * 0.95 + uy / ul * 0.05); c.strokeStyle = INK; c.lineWidth = lwO; c.stroke();
  if (detail) {
    c.beginPath(); c.arc(kx, ky, w2 * 0.62, 0, TAU); c.fillStyle = base; c.fill();   /* knee / hock knob */
    c.beginPath(); c.arc(fx, fy, w2 * 0.6, 0, TAU); c.fillStyle = base; c.fill(); c.lineWidth = lwO; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(hx - 0.035, hy - 0.035); c.lineTo(hx + 0.05, hy - 0.035); c.lineTo(hx + 0.022, hy + 0.02); c.lineTo(hx - 0.03, hy + 0.02); c.closePath(); c.fillStyle = '#2a2420'; c.fill(); c.strokeStyle = INK; c.lineWidth = lwO; c.stroke();   /* hoof */
  }
}
K.horse = function (g, x, y, o) {
  o = O(o); var s = o.h || 1.6, d = o.facing || 1, ph = o.phase || 0, moving = o.moving !== false, col = tri(o.color || 'brown'), mane = tri(o.mane || 'black'), spx = s * g.px, c = g.ctx, i;
  if (spx < 5) { g.push().translate(x, y); if (d < 0) g.scale(-1, 1); g.rect(-s * 0.48, s * 0.55, s * 0.96, s * 0.4, col.base); g.rect(s * 0.4, s * 0.8, s * 0.12, s * 0.5, col.base); g.pop(); return; }
  var bob = moving ? Math.sin(ph * TAU * 2) * 0.012 : 0, graze = o.graze ? 1 : 0, lwO = 1.1 * g.inkScale / spx, detail = g.px > 60 || spx > 100;
  g.push().translate(x, y); g.scale(d * s, s);
  for (i = 0; i < 4; i++) if (HLEG[i][4] < 0) horseLeg(g, HLEG[i], ph, moving, col, -1, s, lwO, detail);
  /* tail */
  var sw = Math.sin(g.t * 1.3 + ph * 2) * 0.04 + (moving ? Math.sin(ph * TAU) * 0.03 : 0);
  c.beginPath(); c.moveTo(-0.49, 0.93 + bob); c.quadraticCurveTo(-0.62, 0.86, -0.6 + sw, 0.42); c.lineTo(-0.53 + sw, 0.44); c.quadraticCurveTo(-0.54, 0.8, -0.45, 0.88 + bob); c.closePath(); c.fillStyle = mane.base; c.fill(); c.strokeStyle = INK; c.lineWidth = lwO; c.stroke();
  /* body, neck and head in one silhouette */
  var hy = graze ? -0.55 : 0, hx = graze ? 0.06 : 0;
  c.beginPath(); c.moveTo(-0.5, 0.86 + bob);
  c.quadraticCurveTo(-0.5, 0.99 + bob, -0.36, 1.0 + bob);                     /* croup */
  c.quadraticCurveTo(-0.06, 0.92 + bob, 0.2, 0.99 + bob);                     /* back to withers */
  c.quadraticCurveTo(0.36 + hx * 0.5, 1.12 + bob + hy * 0.3, 0.56 + hx, 1.42 + bob + hy);   /* neck crest to the poll */
  c.lineTo(0.6 + hx, 1.44 + bob + hy);
  c.quadraticCurveTo(0.74 + hx, 1.3 + bob + hy, 0.86 + hx, 1.13 + bob + hy * 1.05);    /* face */
  c.quadraticCurveTo(0.89 + hx, 1.07 + bob + hy * 1.05, 0.84 + hx, 1.05 + bob + hy * 1.05);     /* muzzle */
  c.quadraticCurveTo(0.74 + hx, 1.08 + bob + hy, 0.68 + hx, 1.15 + bob + hy);   /* jaw */
  c.quadraticCurveTo(0.6 + hx, 1.2 + bob + hy, 0.56 + hx * 0.7, 1.1 + bob + hy * 0.75);   /* round jowl to the throat */
  c.quadraticCurveTo(0.5, 0.86 + bob, 0.46, 0.76 + bob);                       /* underside of the neck to the breast */
  c.quadraticCurveTo(0.45, 0.62 + bob, 0.32, 0.6 + bob);                       /* chest to the elbow */
  c.quadraticCurveTo(0.0, 0.53 + bob, -0.26, 0.6 + bob);                       /* belly */
  c.quadraticCurveTo(-0.4, 0.58 + bob, -0.44, 0.66 + bob);                     /* stifle / gaskin */
  c.quadraticCurveTo(-0.52, 0.74 + bob, -0.5, 0.86 + bob); c.closePath();
  c.fillStyle = col.base; c.fill(); c.strokeStyle = INK; c.lineWidth = lwO * 1.1; c.stroke();
  if (spx > 30) {   /* one shadow tone under the barrel and down the hind quarter */
    c.beginPath(); c.moveTo(0.3, 0.62 + bob); c.quadraticCurveTo(0.0, 0.55 + bob, -0.26, 0.62 + bob); c.quadraticCurveTo(-0.05, 0.62 + bob, 0.3, 0.66 + bob); c.closePath(); c.fillStyle = col.shade; c.globalAlpha *= 0.7; c.fill(); c.globalAlpha /= 0.7;
    /* mane along the crest, forelock */
    c.beginPath(); c.moveTo(0.19, 0.995 + bob); c.quadraticCurveTo(0.36 + hx * 0.5, 1.12 + bob + hy * 0.3, 0.56 + hx, 1.42 + bob + hy); c.quadraticCurveTo(0.46 + hx * 0.6, 1.22 + bob + hy * 0.6, 0.25, 1.0 + bob); c.closePath(); c.fillStyle = mane.base; c.fill(); c.strokeStyle = INK; c.lineWidth = lwO * 0.8; c.stroke();
    /* ear, eye, nostril */
    c.beginPath(); c.moveTo(0.57 + hx, 1.42 + bob + hy); c.lineTo(0.55 + hx, 1.53 + bob + hy); c.lineTo(0.61 + hx, 1.45 + bob + hy); c.closePath(); c.fillStyle = col.base; c.fill(); c.stroke();
    if (spx > 45) { c.beginPath(); c.arc(0.68 + hx, 1.3 + bob + hy, 0.014, 0, TAU); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(0.85 + hx, 1.1 + bob + hy * 1.05, 0.01, 0, TAU); c.fill(); }
  }
  if (o.harness) { c.beginPath(); c.ellipse(0.47, 0.95 + bob, 0.05, 0.17, -0.5, 0, TAU); c.fillStyle = tri('leather').base; c.fill(); c.strokeStyle = INK; c.lineWidth = lwO; c.stroke(); c.fillStyle = tri('leather').base; c.fillRect(-0.12, 0.62 + bob, 0.05, 0.33); c.fillRect(-0.45, 0.8 + bob, 0.85, 0.025); }
  else if (o.saddle) { c.beginPath(); c.moveTo(-0.2, 0.96 + bob); c.quadraticCurveTo(-0.04, 0.92 + bob, 0.16, 0.99 + bob); c.lineTo(0.12, 0.86 + bob); c.lineTo(-0.16, 0.86 + bob); c.closePath(); c.fillStyle = tri('leather').base; c.fill(); c.strokeStyle = INK; c.lineWidth = lwO; c.stroke(); c.fillStyle = tri('leather').shade; c.fillRect(-0.02, 0.6 + bob, 0.035, 0.27); }
  for (i = 0; i < 4; i++) if (HLEG[i][4] > 0) horseLeg(g, HLEG[i], ph, moving, col, 1, s, lwO, detail);
  g.pop();
};
K.dog = function (g, x, y, o) { o = O(o); quad(g, x, y, o.facing || 1, o.phase || 0, { h: o.h || 0.55, color: o.color || 'tan', len: 1.0, deep: 0.36, leg: 0.5, legW: 0.07, stride: 0.9, neck: 0.22, neckW: 0.1, head: 0.34, tail: 0.05, headA: -0.15, headUp: 0.7, moving: o.moving }); };
K.cow = function (g, x, y, o) { o = O(o); quad(g, x, y, o.facing || 1, o.phase || 0, { h: o.h || 1.4, color: o.color || 'cream', len: 1.1, deep: 0.45, leg: 0.42, legW: 0.07, stride: 0.7, neck: 0.16, neckW: 0.14, head: 0.3, tail: 0.03, tailDown: true, headA: -0.3, headUp: 0.3, moving: o.moving }); };
K.cat = function (g, x, y, o) { o = O(o); quad(g, x, y, o.facing || 1, o.phase || 0, { h: o.h || 0.3, color: o.color || 'greyDark', len: 1.1, deep: 0.36, leg: 0.45, legW: 0.07, stride: 0.8, neck: 0.14, neckW: 0.1, head: 0.36, tail: 0.06, headA: 0, headUp: 0.8, moving: o.moving }); };
})();

/* Living Cutaways engine — people: articulated figures, poses, costumes, names */
(function () {
'use strict';
var XS = window.XS, M = XS.mat, INK = XS.INK, TAU = XS.TAU, clamp = XS.clamp, hash = XS.hash, K = XS.kit, tri = XS.tri, PI = Math.PI;
var sin = Math.sin, cos = Math.cos;
var HM = 1.75;                      // metres for build = 1
var L_TH = 0.25, L_SH = 0.25, L_UA = 0.165, L_FA = 0.165, TORSO = 0.31, NECK = 0.345, HEADR = 0.089;   /* style pass: slightly generous heads so faces read */
XS.GAIT = { walk: 0.68, stairs: 0.52, run: 1.49, wade: 0.6, push: 0.6, ladder: 0.17, crawl: 0.5, march: 0.68, sneak: 0.5, swim: 1.0, float: 1.0 };

/* ---------- pose scratch ---------- */
var P = {};
function reset(P) {
  P.hx = 0; P.hy = 0.53; P.lean = 0; P.head = 0; P.fnx = 0.03; P.fny = 0; P.ffx = -0.04; P.ffy = 0;
  P.hnx = 0.03; P.hny = 0.51; P.hfx = -0.02; P.hfy = 0.51; P.rot = 0; P.ox = 0; P.oy = 0; P.kn = 1; P.kf = 1; P.en = -1; P.ef = -1;
  P.prop = null; P.propA = null; P.two = false; P.footA = 0; P.blink = 0; P.propHand = 0; P.prop2 = null; P.prop2A = 0;
}
/* cyclic keyframe blend: arr of rows [u, v0, v1, ...] sorted by u in 0..1; writes into out */
var KF = [0, 0, 0, 0, 0, 0, 0, 0];
function kf(u, arr) {
  var n = arr.length, i, a = arr[n - 1], b = arr[0], ua = a[0] - 1, ub = b[0];
  for (i = 0; i < n; i++) { if (u < arr[i][0]) { b = arr[i]; ub = b[0]; a = arr[(i + n - 1) % n]; ua = i ? a[0] : a[0] - 1; break; } if (i === n - 1) { a = arr[n - 1]; ua = a[0]; b = arr[0]; ub = b[0] + 1; } }
  var f = (u - ua) / ((ub - ua) || 1); f = f * f * (3 - 2 * f);
  for (i = 1; i < a.length; i++) KF[i - 1] = a[i] + (b[i] - a[i]) * f;
  return KF;
}
function stepFoot(u, a, lift, stance, out) { // out: [x,y]
  u = u - Math.floor(u);
  if (u < stance) { out[0] = a * (1 - 2 * u / stance); out[1] = 0; }
  else { var s = (u - stance) / (1 - stance), e = s * s * (3 - 2 * s); out[0] = -a + 2 * a * e; out[1] = lift * sin(PI * s); }
}
var F2 = [0, 0];
function gait(P, u, a, lift, stance, slope, hipBase, bob) {
  stepFoot(u, a, lift, stance, F2); P.fnx = F2[0]; P.fny = F2[1] + slope * F2[0];
  stepFoot(u + 0.5, a, lift, stance, F2); P.ffx = F2[0]; P.ffy = F2[1] + slope * F2[0];
  P.hy = hipBase - bob * cos(4 * PI * u) + Math.max(0, slope) * 0.0;
}
var POSES = XS.poses = {};
/* each pose: fn(P, t, u, st) — t seconds (person-local), u gait phase (cycles), st person state */
POSES.walk = function (P, t, u, st) {
  var sl = st.slope || 0, a = sl ? 0.13 : 0.17;
  gait(P, u, a, sl ? 0.09 : 0.055, 0.5, sl, sl ? 0.49 : 0.512, 0.013);
  P.lean = 0.05 + (sl > 0 ? 0.12 : sl < 0 ? -0.02 : 0); var c = cos(TAU * u);
  P.hnx = 0.02 - 0.12 * c; P.hny = 0.5 + 0.035 * Math.abs(c); P.hfx = 0.0 + 0.12 * c; P.hfy = 0.5 + 0.035 * Math.abs(c); P.head = sl > 0 ? -0.08 : 0;
};
POSES.stairs = POSES.walk;
POSES.march = function (P, t, u, st) { POSES.walk(P, t, u, st); P.lean = 0; var c = cos(TAU * u); P.hnx = 0.02 - 0.2 * c; P.hny = 0.5 + 0.08 * Math.abs(c); };
POSES.sneak = function (P, t, u, st) { gait(P, u, 0.13, 0.1, 0.5, 0, 0.46, 0.008); P.lean = 0.3; P.hnx = 0.16; P.hny = 0.5; P.hfx = 0.12; P.hfy = 0.46; };
POSES.wade = function (P, t, u, st) { gait(P, u, 0.15, 0.12, 0.5, 0, 0.5, 0.008); P.lean = 0.1; var c = cos(TAU * u); P.hnx = 0.08 - 0.08 * c; P.hny = 0.6; P.hfx = 0.06 + 0.08 * c; P.hfy = 0.6; };
POSES.run = function (P, t, u, st) {
  gait(P, u, 0.26, 0.17, 0.35, st.slope || 0, 0.455, 0); P.hy = 0.485 + 0.03 * Math.abs(sin(TAU * u + 0.9)); P.lean = 0.24;
  var c = cos(TAU * u); P.hnx = 0.06 - 0.17 * c; P.hny = 0.6 - 0.05 * c; P.hfx = 0.06 + 0.17 * c; P.hfy = 0.6 + 0.05 * c;
};
POSES.push = function (P, t, u, st) { if (!st.moving) u = t * 0.7; gait(P, u, 0.15, 0.04, 0.55, st.slope || 0, 0.47, 0.008); P.lean = 0.42; P.hnx = 0.36; P.hny = 0.6; P.hfx = 0.34; P.hfy = 0.56; P.hx = -0.04; };
POSES.ladder = function (P, t, u, st) {
  function lim(v) { v = v - Math.floor(v); return v < 0.7 ? 0.085 - 0.17 * (v / 0.7) : -0.085 + 0.17 * ((v - 0.7) / 0.3); }
  P.hx = -0.1; P.hy = 0.52; P.lean = 0.1; P.head = -0.2;
  P.hnx = 0.13; P.hny = 0.92 + lim(u); P.hfx = 0.13; P.hfy = 0.92 + lim(u + 0.5);
  P.fnx = 0.09; P.fny = 0.085 + lim(u + 0.5); P.ffx = 0.09; P.ffy = 0.085 + lim(u); P.en = -1; P.ef = -1; P.footA = 0.2;
};
function stand0(P, t, u, st) {
  var s = sin(t * 0.7), s2 = XS.noise(t * 0.35, st.seed);
  P.hx = 0.012 * s; P.hy = 0.527 - 0.003 * Math.abs(s); P.lean = 0.015 + 0.012 * s2; P.head = 0.1 * XS.noise(t * 0.5 + 9, st.seed);
  P.hnx = 0.03 + 0.012 * s; P.hfx = -0.03 + 0.012 * s; P.hny = P.hfy = 0.505 + 0.004 * sin(t * 1.6);
}
/* people pass: an idle person stands in his own way (by seed): hand on hip, arms folded, hands behind the back, weight on one leg, thumbs in the belt.
   Poses built on standing (talk, read, drink ...) use the neutral stand0; anyone holding or carrying something keeps the hands where they were. */
POSES.stand = function (P, t, u, st) {
  stand0(P, t, u, st); var co = st.costume || ST0; if (st.prop || co.prop || st.carry || co.shield) return;
  var v = hash(st.seed | 0, 91), b = 0.004 * sin(t * 1.3 + (st.seed || 0));
  if (v < 0.36) { P.hnx = 0.045; P.hfx = -0.045; }
  else if (v < 0.5) { P.hnx = 0.085; P.hny = 0.565 + b; P.en = -1; P.fnx = 0.05; P.ffx = -0.06; P.lean -= 0.02; }                           /* hand on hip */
  else if (v < 0.62) { P.hnx = 0.105; P.hny = 0.715 + b; P.hfx = 0.1; P.hfy = 0.69 + b; P.en = -1; P.ef = -1; P.lean -= 0.03; P.fnx = 0.05; P.ffx = -0.05; }   /* arms folded */
  else if (v < 0.74) { P.hnx = -0.075; P.hny = 0.535; P.hfx = -0.085; P.hfy = 0.53; P.en = -1; P.ef = -1; P.lean -= 0.015; }                   /* hands behind the back */
  else if (v < 0.86) { P.fnx = 0.075; P.ffx = -0.07; P.hx += 0.02; P.lean += 0.03; P.hnx = 0.06; P.hny = 0.52; P.hfx = 0.0; }                 /* weight on one leg */
  else { P.hnx = 0.07; P.hny = 0.545; P.hfx = 0.055; P.hfy = 0.54; P.en = -1; P.ef = -1; P.fnx = 0.045; P.ffx = -0.05; }                       /* thumbs in the belt */
};
POSES.attention = function (P, t) { P.fnx = 0.01; P.ffx = -0.01; P.hnx = 0.01; P.hfx = -0.01; P.hy = 0.53; };
POSES.talk = function (P, t, u, st) { stand0(P, t, u, st); var n = XS.noise(t * 1.7, st.seed + 3), n2 = XS.noise(t * 2.3 + 4, st.seed + 5); P.hnx = 0.17 + 0.07 * n; P.hny = 0.6 + 0.09 * n2; P.head = 0.08 * sin(t * 2.2); if (XS.noise(t * 0.4, st.seed + 8) > 0.2) { P.hfx = 0.13 - 0.05 * n2; P.hfy = 0.55 + 0.06 * n; } };
POSES.listen = function (P, t, u, st) { stand0(P, t, u, st); P.hnx = 0.07; P.hny = 0.62; P.en = -1; P.hfx = 0.1; P.hfy = 0.6; P.head = 0.06 * sin(t * 0.9); };
POSES.sit = function (P, t, u, st) { var b = sin(t * 0.9) * 0.004; P.hx = -0.03; P.hy = 0.275 + b; P.lean = -0.04; P.fnx = 0.22; P.fny = 0; P.ffx = 0.18; P.ffy = 0; P.hnx = 0.13; P.hny = 0.34; P.hfx = 0.1; P.hfy = 0.33; P.head = 0.08 * XS.noise(t * 0.4, st.seed); };
POSES.type = function (P, t, u, st) { POSES.sit(P, t, u, st); P.lean = 0.1; P.hnx = 0.27 + 0.012 * sin(t * 13 + st.seed); P.hny = 0.44 + 0.012 * sin(t * 17); P.hfx = 0.24 + 0.012 * sin(t * 11 + 2); P.hfy = 0.44 + 0.012 * sin(t * 15 + 1); P.head = 0.12; };
POSES.sitGround = function (P, t, u, st) { P.hx = -0.05; P.hy = 0.07; P.lean = -0.18; P.fnx = 0.4; P.fny = 0.02; P.ffx = 0.34; P.ffy = 0.14; P.hnx = -0.16; P.hny = 0.03; P.hfx = 0.16; P.hfy = 0.2; P.head = 0.1 * XS.noise(t * 0.4, st.seed); };
POSES.lounge = function (P, t, u, st) { P.hx = 0; P.hy = 0.09; P.lean = -0.95; P.fnx = 0.46; P.fny = 0.03; P.ffx = 0.36; P.ffy = 0.16; P.hnx = -0.22; P.hny = 0.04; P.en = 1; P.hfx = 0.08; P.hfy = 0.24 + 0.03 * sin(t * 0.8); P.head = 0.5; };
POSES.sleep = function (P, t, u, st) { P.rot = -PI / 2; P.oy = -0.5 + 0.11; P.hnx = 0.03; P.hny = 0.5; P.hfx = 0.06; P.hfy = 0.56 + 0.006 * sin(t * 1.3); P.fnx = 0.0; P.ffx = 0.03; P.ffy = 0.01; P.blink = 1; P.head = -0.1; };
POSES.lie = POSES.sleep;
POSES.crouch = function (P, t, u, st) { P.hx = -0.07; P.hy = 0.25; P.lean = 0.55; P.fnx = 0.05; P.ffx = -0.1; P.ffy = 0.0; P.hnx = 0.26 + 0.02 * sin(t * 5); P.hny = 0.14 + 0.02 * sin(t * 7); P.hfx = 0.2; P.hfy = 0.16; P.head = -0.25; };
POSES.kneel = function (P, t, u, st) { P.hx = 0; P.hy = 0.285; P.lean = 0.18; P.fnx = -0.25; P.fny = 0.02; P.ffx = 0.2; P.ffy = 0; P.hnx = 0.27 + 0.02 * sin(t * 6 + st.seed); P.hny = 0.36 + 0.02 * sin(t * 4.3); P.hfx = 0.24; P.hfy = 0.3; P.head = 0.15; P.footA = -1.2; };
POSES.pray = function (P, t, u, st) { P.hx = 0; P.hy = 0.27; P.lean = 0.12; P.fnx = -0.25; P.fny = 0.02; P.ffx = -0.22; P.ffy = 0.02; P.hnx = 0.16; P.hny = 0.66; P.hfx = 0.15; P.hfy = 0.65; P.head = 0.3; P.footA = -1.2; };
POSES.scrub = function (P, t, u, st) { var s = sin(t * 4 + st.seed); P.hx = -0.1 + 0.02 * s; P.hy = 0.26; P.lean = 1.15; P.fnx = -0.36; P.fny = 0.02; P.ffx = -0.33; P.ffy = 0.02; P.hnx = 0.34 + 0.09 * s; P.hny = 0.03; P.hfx = 0.22 + 0.03 * s; P.hfy = 0.03; P.head = -0.6; P.footA = -1.2; };
POSES.crawl = function (P, t, u, st) { if (!st.moving) u = t * 0.8; var s = sin(TAU * u); P.hx = -0.14; P.hy = 0.25; P.lean = 1.35; P.fnx = -0.4 + 0.07 * s; P.fny = 0.02; P.ffx = -0.4 - 0.07 * s; P.ffy = 0.02; P.hnx = 0.28 - 0.08 * s; P.hny = 0.02 + 0.03 * Math.max(0, cos(TAU * u)); P.hfx = 0.28 + 0.08 * s; P.hfy = 0.02 + 0.03 * Math.max(0, -cos(TAU * u)); P.head = -0.9; P.footA = -1.2; };
var SHOVEL = [[0.0, 0.3, 0.16, 0.06, 0.4, 0.55, -0.02], [0.28, 0.3, 0.14, 0.08, 0.38, 0.6, -0.03], [0.5, 0.26, 0.42, 0.02, 0.52, 0.18, 0], [0.7, 0.34, 0.66, 0.14, 0.52, -0.02, 0.02], [0.82, 0.3, 0.5, 0.1, 0.5, 0.2, 0]];
POSES.shovel = function (P, t, u, st) { var k = kf(XS.loop(t, 2.4), SHOVEL); P.hnx = k[0]; P.hny = k[1]; P.hfx = k[2]; P.hfy = k[3]; P.lean = k[4]; P.hx = k[5]; P.hy = 0.5 - 0.05 * (k[4] > 0.3 ? (k[4] - 0.3) * 2 : 0); P.fnx = 0.14; P.ffx = -0.12; P.head = -0.1; P.prop = 'shovel'; P.two = true; };
POSES.dig = POSES.shovel;
POSES.sweep = function (P, t, u, st) { var s = sin(t * 2.6 + st.seed); P.lean = 0.2; P.hy = 0.51; P.fnx = 0.1; P.ffx = -0.08; P.hfx = 0.1; P.hfy = 0.72; P.hnx = 0.22 + 0.07 * s; P.hny = 0.5; P.prop = 'broom'; P.two = true; P.head = 0.2; };
POSES.mop = function (P, t, u, st) { POSES.sweep(P, t, u, st); P.prop = 'mop'; };
var HAMMER = [[0, 0.1, 0.9, 0.05], [0.3, 0.14, 0.92, 0.05], [0.45, 0.3, 0.44, 0.3], [0.6, 0.28, 0.5, 0.25]];
POSES.hammer = function (P, t, u, st) { var k = kf(XS.loop(t, 1.15, st.seed * 0.37), HAMMER); P.hnx = k[0]; P.hny = k[1]; P.lean = 0.12 + k[2] * 0.4; P.hfx = 0.24; P.hfy = 0.42; P.fnx = 0.12; P.ffx = -0.1; P.hy = 0.5; P.prop = 'hammer'; P.head = 0.2; };
POSES.pickaxe = function (P, t, u, st) { var k = kf(XS.loop(t, 1.9, st.seed * 0.37), HAMMER); P.hnx = k[0] + 0.04; P.hny = k[1] + 0.06; P.hfx = k[0] - 0.02; P.hfy = k[1] - 0.04; P.lean = 0.1 + k[2] * 0.6; P.fnx = 0.16; P.ffx = -0.12; P.hy = 0.49; P.prop = 'pickaxe'; P.two = true; };
POSES.haul = function (P, t, u, st) { var c = XS.loop(t, 2.0, st.seed * 0.13), pull = c < 0.55 ? XS.ease(c / 0.55) : 1 - XS.ease((c - 0.55) / 0.45); P.lean = 0.1 - 0.42 * pull; P.hx = -0.02 - 0.08 * pull; P.hy = 0.5 - 0.05 * pull; P.fnx = 0.2; P.ffx = -0.06; P.hnx = 0.32 - 0.26 * pull; P.hny = 0.6 - 0.06 * pull; P.hfx = 0.4 - 0.26 * pull; P.hfy = 0.63 - 0.06 * pull; P.head = -0.1; };
POSES.row = function (P, t, u, st) { var c = XS.loop(t, 2.8, st.phase0 || 0), d = c < 0.45 ? XS.ease(c / 0.45) : 1 - XS.ease((c - 0.45) / 0.55); P.hx = -0.04 - 0.02 * d; P.hy = 0.2; P.lean = 0.5 - 0.85 * d; P.fnx = 0.36; P.fny = 0.06; P.ffx = 0.34; P.ffy = 0.08; P.hnx = 0.42 - 0.3 * d; P.hny = 0.4 + 0.05 * sin(c * TAU); P.hfx = 0.4 - 0.3 * d; P.hfy = 0.4 + 0.05 * sin(c * TAU); P.prop = 'oar'; P.propA = -2.2 + 0.5 * d; };
POSES.salute = function (P, t, u, st) { POSES.attention(P, t); P.hnx = 0.085; P.hny = 0.935; P.en = 1; };
POSES.wave = function (P, t, u, st) { stand0(P, t, u, st); P.hnx = 0.1 + 0.09 * sin(t * 6); P.hny = 1.08; P.en = 1; };
POSES.cheer = function (P, t, u, st) { var j = Math.abs(sin(t * 5 + st.seed)); P.oy = 0.03 * j; P.hnx = 0.12; P.hny = 1.02 + 0.06 * j; P.hfx = -0.06; P.hfy = 1.02 + 0.06 * (1 - j); P.en = 1; P.ef = -1; P.head = -0.15; };
POSES.clap = function (P, t, u, st) { stand0(P, t, u, st); var c = Math.abs(sin(t * 7 + st.seed)); P.hnx = 0.2; P.hny = 0.66 + 0.03 * c; P.hfx = 0.2; P.hfy = 0.66 - 0.03 * c; };
POSES.point = function (P, t, u, st) { stand0(P, t, u, st); P.hnx = 0.33; P.hny = 0.84 + 0.01 * sin(t * 2); };
POSES.pointUp = function (P, t, u, st) { stand0(P, t, u, st); P.hnx = 0.22; P.hny = 1.08; P.head = -0.3; };
POSES.read = function (P, t, u, st) { stand0(P, t, u, st); P.hnx = 0.2; P.hny = 0.64; P.hfx = 0.17; P.hfy = 0.62; P.head = 0.28; P.prop = 'book'; P.propA = 0.5; };
POSES.write = function (P, t, u, st) { stand0(P, t, u, st); P.hfx = 0.2; P.hfy = 0.6; P.hnx = 0.21 + 0.015 * sin(t * 9); P.hny = 0.635 + 0.008 * sin(t * 13); P.head = 0.28; P.prop = 'clipboard'; P.propHand = 1; P.propA = 0.4; };
POSES.eat = function (P, t, u, st) { var c = XS.loop(t, 2.6, st.seed * 0.21), up = c < 0.3 ? XS.ease(c / 0.3) : c < 0.5 ? 1 : c < 0.75 ? 1 - XS.ease((c - 0.5) / 0.25) : 0; P.hnx = 0.22 - 0.12 * up; P.hny = 0.52 + 0.33 * up; P.hfx = 0.2; P.hfy = 0.5; P.head = 0.15 - 0.1 * up; };
POSES.drink = function (P, t, u, st) { var c = XS.loop(t, 5.5, st.seed * 0.21), up = c < 0.12 ? XS.ease(c / 0.12) : c < 0.3 ? 1 : c < 0.42 ? 1 - XS.ease((c - 0.3) / 0.12) : 0; stand0(P, t, u, st); P.hnx = 0.2 - 0.09 * up; P.hny = 0.58 + 0.3 * up; P.head = -0.25 * up; P.prop = 'mug'; P.propA = PI / 2 + 0.9 * up; };
POSES.steer = function (P, t, u, st) { var s = sin(t * 0.9 + st.seed) * 0.5 + sin(t * 2.1) * 0.2; P.fnx = 0.1; P.ffx = -0.1; P.hy = 0.515; P.lean = 0.06; P.hnx = 0.3; P.hny = 0.66 + 0.09 * s; P.hfx = 0.3; P.hfy = 0.6 - 0.09 * s; };
POSES.lean = function (P, t, u, st) { P.lean = 0.3; P.hx = -0.07; P.hy = 0.515; P.fnx = 0.02; P.ffx = -0.14; P.hnx = 0.22; P.hny = 0.6; P.hfx = 0.18; P.hfy = 0.6; P.head = -0.12 + 0.08 * XS.noise(t * 0.4, st.seed); };
POSES.lookout = function (P, t, u, st) { stand0(P, t, u, st); P.hnx = 0.17; P.hny = 0.93; P.hfx = 0.24; P.hfy = 0.92; P.head = -0.05 + 0.06 * sin(t * 0.5); P.prop = 'telescope'; P.propA = 0.05 + 0.06 * sin(t * 0.5); };
POSES.aim = function (P, t, u, st) { P.fnx = 0.12; P.ffx = -0.12; P.hy = 0.51; P.lean = 0.08; P.hnx = 0.12; P.hny = 0.78; P.hfx = 0.33; P.hfy = 0.8; P.prop = 'rifle'; P.two = true; };
POSES.pump = function (P, t, u, st) { var s = sin(t * 3.2 + st.seed); P.fnx = 0.12; P.ffx = -0.1; P.lean = 0.22 - 0.2 * s; P.hy = 0.5 + 0.02 * s; P.hnx = 0.3; P.hny = 0.56 + 0.2 * s; P.hfx = 0.27; P.hfy = 0.54 + 0.2 * s; };
POSES.turn = function (P, t, u, st) { var a = -t * 3 + st.seed; P.fnx = 0.12; P.ffx = -0.1; P.lean = 0.2 + 0.08 * cos(a); P.hy = 0.5; P.hnx = 0.3 + 0.1 * cos(a); P.hny = 0.58 + 0.1 * sin(a); P.hfx = 0.28 + 0.1 * cos(a); P.hfy = 0.56 + 0.1 * sin(a); };
POSES.lever = function (P, t, u, st) { var c = XS.pingpong(t, 4, st.seed * 0.17), e = XS.ease(c); P.fnx = 0.14; P.ffx = -0.1; P.lean = 0.25 - 0.3 * e; P.hy = 0.51; P.hnx = 0.34 - 0.2 * e; P.hny = 0.7 - 0.08 * e; P.hfx = 0.32 - 0.2 * e; P.hfy = 0.66 - 0.08 * e; };
POSES.stir = function (P, t, u, st) { var a = t * 4; stand0(P, t, u, st); P.lean = 0.12; P.hnx = 0.26 + 0.04 * cos(a); P.hny = 0.6 + 0.015 * sin(a); P.prop = 'ladle'; P.propA = -PI / 2; };
POSES.cook = POSES.stir;
POSES.bow = function (P, t, u, st) { var c = XS.pingpong(t, 3, 0), e = XS.ease(clamp(c * 2 - 0.3, 0, 1)); P.lean = 0.75 * e; P.hx = -0.05 * e; P.head = 0.2 * e; P.hnx = 0.03 + 0.2 * e; P.hfx = 0.2 * e; P.hny = P.hfy = 0.48; };
POSES.dance = function (P, t, u, st) { var s = sin(t * 5 + st.seed), c2 = cos(t * 5 + st.seed); P.hx = 0.03 * s; P.hy = 0.51 - 0.02 * Math.abs(c2); P.lean = 0.06 * s; P.fnx = 0.06 + 0.05 * Math.max(0, s); P.fny = 0.05 * Math.max(0, s); P.ffx = -0.06 - 0.05 * Math.max(0, -s); P.ffy = 0.05 * Math.max(0, -s); P.hnx = 0.2 + 0.05 * c2; P.hny = 0.72 + 0.1 * s; P.hfx = -0.1 - 0.05 * c2; P.hfy = 0.72 - 0.1 * s; };
POSES.strap = function (P, t, u, st) { stand0(P, t, u, st); P.hx += 0.015 * sin(t * 1.7); P.hnx = 0.06; P.hny = 1.1; P.en = 1; };
POSES.phone = function (P, t, u, st) { stand0(P, t, u, st); P.hnx = 0.17; P.hny = 0.68; P.head = 0.3; P.prop = 'phone'; P.propA = 1.2; };
POSES.photo = function (P, t, u, st) { stand0(P, t, u, st); P.hnx = 0.17; P.hny = 0.9; P.hfx = 0.16; P.hfy = 0.88; P.prop = 'camera'; P.propA = 0; };
POSES.ride = function (P, t, u, st) { var b = sin(t * 6) * 0.008 * (st.moving ? 1 : 0); P.hy = 0.45 + b; P.hx = -0.02; P.lean = 0.08; P.fnx = 0.1; P.fny = 0.0; P.ffx = 0.08; P.ffy = 0.01; P.hnx = 0.24; P.hny = 0.55; P.hfx = 0.22; P.hfy = 0.53; };
POSES.swim = function (P, t, u, st) {
  var a = t * 3.2 + st.seed; P.rot = -1.36; P.oy = -0.5; P.head = -0.5 + 0.1 * sin(a);
  var sx = sin(P.lean) * TORSO, sy = 0.5 + TORSO;
  P.hnx = sx + 0.1 + 0.16 * sin(a); P.hny = sy + 0.12 + 0.2 * cos(a); P.hfx = sx + 0.1 - 0.16 * sin(a); P.hfy = sy + 0.12 - 0.2 * cos(a); P.en = 1; P.ef = 1;
  P.fnx = 0.04 * sin(a * 2); P.fny = 0.02; P.ffx = -0.04 * sin(a * 2); P.ffy = 0.03;
};
POSES.tread = function (P, t, u, st) { var a = t * 3 + st.seed; P.oy = -0.5; P.hnx = 0.2 + 0.06 * sin(a); P.hny = 0.74 + 0.04 * cos(a); P.hfx = -0.16 - 0.06 * sin(a); P.hfy = 0.74 - 0.04 * cos(a); P.fnx = 0.06 * sin(a); P.fny = 0.06 + 0.03 * cos(a); P.ffx = -0.06 * sin(a); P.ffy = 0.06 - 0.03 * cos(a); };
POSES.float = function (P, t, u, st) {
  var n = XS.noise(t * 0.25, st.seed), n2 = XS.noise(t * 0.2 + 5, st.seed + 2); P.rot = (st.rot || 0) + 0.5 * n + 0.25 * sin(t * 0.21 + st.seed); P.oy = -0.5 + 0.02 * sin(t * 0.6 + st.seed);
  P.lean = 0.12 + 0.08 * n2; P.fnx = 0.1 + 0.05 * n; P.fny = 0.12 + 0.04 * n2; P.ffx = -0.02 - 0.05 * n; P.ffy = 0.08 - 0.03 * n2;
  P.hnx = 0.22 + 0.06 * n2; P.hny = 0.62 + 0.08 * n; P.hfx = 0.18 - 0.05 * n; P.hfy = 0.56 + 0.07 * n2; P.head = 0.1 * n;
};
POSES.floatWork = function (P, t, u, st) { POSES.float(P, t, u, st); P.rot = (st.rot || 0) + 0.08 * sin(t * 0.4 + st.seed); P.hnx = 0.26 + 0.02 * sin(t * 5); P.hny = 0.66 + 0.02 * sin(t * 7); P.hfx = 0.24; P.hfy = 0.6; };
POSES.fight = function (P, t, u, st) {
  var c = XS.loop(t, 1.7, st.phase0 || 0), lunge = c < 0.18 ? XS.ease(c / 0.18) : c < 0.3 ? 1 : c < 0.5 ? 1 - XS.ease((c - 0.3) / 0.2) : 0, parry = c > 0.55 && c < 0.85 ? sin((c - 0.55) / 0.3 * PI) : 0;
  P.fnx = 0.2 + 0.1 * lunge; P.ffx = -0.17; P.hy = 0.47 - 0.03 * lunge; P.hx = 0.02 + 0.09 * lunge - 0.04 * parry; P.lean = 0.12 + 0.2 * lunge - 0.15 * parry;
  P.hnx = P.hx + 0.2 + 0.2 * lunge; P.hny = 0.68 + 0.02 * lunge + 0.14 * parry; P.hfx = P.hx + 0.14; P.hfy = 0.6 + 0.05 * parry; P.prop = 'sword'; P.propA = 0.25 - 0.2 * lunge + 0.9 * parry;
};
/* r3: guard keeps the costume's weapon (co.prop) and brings a shield (co.shield) forward on the far arm; a spear only when it carries nothing else */
POSES.guard = function (P, t, u, st) { POSES.attention(P, t); var co = st.costume || ST0, w = st.prop !== undefined ? st.prop : co.prop; P.hnx = 0.1; P.hny = 0.52; if (!w && !co.shield) P.prop = 'spear'; else if (w && !VERTICAL[w]) { P.hnx = 0.2; P.hny = 0.6; P.propA = 0.55; } if (co.shield) { P.hfx = 0.22; P.hfy = 0.6; P.ef = -1; P.fnx = 0.09; P.ffx = -0.07; } };
POSES.hang = function (P, t, u, st) { var s = sin(t * 1.5 + st.seed) * 0.05; P.hnx = 0.03; P.hny = 1.12; P.hfx = -0.03; P.hfy = 1.12; P.en = 1; P.rot = s; P.oy = 0; P.fnx = 0.03; P.fny = 0.03; P.ffx = -0.02; P.ffy = 0.05; };
POSES.fall = function (P, t, u, st) { P.rot = t * 4; P.oy = -0.5; P.hnx = 0.2; P.hny = 1.0; P.hfx = -0.2; P.hfy = 0.95; P.fnx = 0.15; P.fny = 0.1; P.ffx = -0.12; P.ffy = 0.05; P.en = 1; };
POSES.weld = function (P, t, u, st) { POSES.kneel(P, t, u, st); P.prop = 'torch'; P.head = 0.3; };
POSES.inspect = function (P, t, u, st) { stand0(P, t, u, st); P.lean = 0.3; P.hx = -0.05; P.hnx = 0.26; P.hny = 0.5 + 0.02 * sin(t * 3); P.head = 0.25; };
/* r3: one hand up to a shelf or valve, the other steadying at the chest (two raised hands read as a hold-up) */
POSES.reach = function (P, t, u, st) { stand0(P, t, u, st); P.lean = 0.04; P.hnx = 0.2 + 0.02 * sin(t * 4); P.hny = 1.06 + 0.015 * sin(t * 3); P.hfx = 0.17; P.hfy = 0.7; P.head = -0.3; P.en = 1; P.ef = -1; };
/* r3: use a machine / press buttons / swipe a card at chest height */
POSES.press = function (P, t, u, st) { stand0(P, t, u, st); var c = XS.loop(t, 2.2, (st.seed || 0) * 0.13), tap = c < 0.5 ? 0.012 * sin(c * 2 * TAU * 2) : 0; P.lean = 0.07; P.hnx = 0.29 + tap; P.hny = 0.74 + 0.03 * sin(t * 0.9 + (st.seed || 0)) ; P.hfx = 0.03; P.hfy = 0.5; P.head = 0.12; };
POSES.machine = POSES.press;
/* r3: violin / fiddle: instrument under the chin on the far hand, bow (prop2) in the near hand sliding along its own length */
POSES.violin = function (P, t, u, st) { stand0(P, t, u, st); var k = 0.5 + 0.42 * sin(t * 2.6 + (st.seed || 0)), a = 1.2, L = 0.42, bx = 0.15, by = 0.885;
  P.lean = 0.02; P.head = 0.28; P.hfx = 0.36; P.hfy = 0.86; P.ef = -1; P.prop = 'violin'; P.propHand = 1; P.propA = PI - 0.14;
  P.hnx = bx - L * k * cos(a); P.hny = by - L * k * sin(a); P.en = -1; P.prop2 = 'fiddlebow'; P.prop2A = a; };
POSES.fiddle = POSES.violin;
POSES.carryStand = POSES.stand;
XS.poseNames = function () { return Object.keys(POSES); };

/* arm overrides for carrying */
var CARRY_HOW = { crate: 'hands', box: 'hands', sack: 'back', tray: 'tray', bucket: 'hang', suitcase: 'hang', bag: 'hang', briefcase: 'hang', plank: 'shoulder', amphora: 'shoulder', basket: 'hands', shell: 'hands', barrel: 'hands', books: 'hands', lantern: 'hang', coalbag: 'back', bale: 'back', jug: 'shoulder', pipe: 'shoulder', toolbox: 'hang', pot: 'hands', towel: 'hands', laundry: 'hands', baby: 'hands', pail: 'hang', stretcher: 'hands', ammo: 'shoulder', food: 'tray', drinks: 'tray' };
function applyCarry(P, how) {
  var sx = P.hx + sin(P.lean) * TORSO, sy = P.hy + cos(P.lean) * TORSO;
  if (how === 'shoulder') { P.hnx = sx + 0.07; P.hny = sy + 0.14; P.en = -1; }
  else if (how === 'hands') { P.hnx = sx + 0.19; P.hny = sy - 0.26; P.hfx = sx + 0.17; P.hfy = sy - 0.28; }
  else if (how === 'tray') { P.hnx = sx + 0.22; P.hny = sy - 0.08; }
  else if (how === 'hang') { P.hnx = sx + 0.03; P.hny = sy - 0.325; }
  else if (how === 'back') { P.lean += 0.22; sx = P.hx + sin(P.lean) * TORSO; sy = P.hy + cos(P.lean) * TORSO; P.hnx = sx + 0.07; P.hny = sy + 0.03; P.hfx = sx + 0.05; P.hfy = sy + 0.02; P.en = -1; P.ef = -1; }
  else if (how === 'head') { P.hnx = sx + 0.06; P.hny = sy + 0.3; P.en = 1; }
}

/* ---------- IK ---------- */
var JX = 0, JY = 0, EX = 0, EY = 0, IKMAX = 0.002;   /* IKMAX: how far short of fully straight a limb stops (arms keep a relaxed bend) */
function ik(ax, ay, tx, ty, l1, l2, dir) {
  var dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy) || 1e-6, mx = l1 + l2 - IKMAX;
  if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; } var mn = Math.abs(l1 - l2) + 0.01; if (d < mn) { dx *= mn / d; dy *= mn / d; d = mn; }
  var a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  JX = ax + dx / d * a + dir * h * (-dy / d); JY = ay + dy / d * a + dir * h * (dx / d); EX = ax + dx; EY = ay + dy;
}

/* ---------- costume ---------- */
var SKINS = ['#f1c9a5', '#e8b88f', '#d9a074', '#c68a5c', '#a86f47', '#8a5636', '#6b3f28', '#f4d3b8'];
var HAIRS = ['#2b2320', '#4a3423', '#6b4a2a', '#8e6a3a', '#c9a45a', '#a8502a', '#8c8c8c', '#d8d5cc', '#1c1b22'];
XS.skins = SKINS; XS.hairs = HAIRS;
function normCostume(c) {
  if (c._n) return c;
  var o = c; o._n = true;
  o.skin = o.skin || SKINS[1]; o.hair = o.hair || HAIRS[1]; o.hairStyle = o.hairStyle || 'short';
  o.top = (o.top && o.top.base) || o.top || '#7d8aa0'; if (o.garment === 'overalls' && !o.bottom) o.bottom = o.top; o.bottom = (o.bottom && o.bottom.base) || o.bottom || '#4a5568'; o.shoes = (o.shoes && o.shoes.base) || o.shoes || '#2c2a2e';
  if (o.garment === 'overalls' && !o.bottom) o.bottom = o.top;
  o.hat = o.hat || 'none'; o.garment = o.garment || 'none'; o.build = o.build || 1; o.bulk = o.bulk || 1;
  if (o.child) { o.build = Math.min(o.build, 0.68); }
  o.sleeves = o.sleeves || 'long'; o.legs = o.legs || 'long';
  o.garmentColor = (o.garmentColor && o.garmentColor.base) || o.garmentColor || o.top; o.hatColor = (o.hatColor && o.hatColor.base) || o.hatColor || o.top; o.trim = (o.trim && o.trim.base) || o.trim || null; o.belt = (o.belt && o.belt.base) || o.belt || null;
  o._top2 = XS.col.shade(o.top, -0.26); o._bot2 = XS.col.shade(o.bottom, -0.26); o._skin2 = XS.col.shade(o.skin, -0.2); o._gar2 = XS.col.shade(o.garmentColor, -0.2); o._topS = XS.col.mix(o.top, '#4a3040', 0.2); o._botS = XS.col.mix(o.bottom, '#4a3040', 0.2); o._skinS = XS.col.mix(o.skin, '#8a4a3a', 0.2); o._garS = XS.col.mix(o.garmentColor, '#4a3040', 0.2);
  if (o.garment === 'spacesuit') { o.bulk = Math.max(o.bulk, 1.35); }
  /* people pass: per-costume character (stable: hashed from the costume itself unless given): girth (-0.5 thin .. 1 stout), old (stoop, lined face), nose, chin, hair variant, mood */
  var hsh = XS.strHash(o.skin + o.hair + o.top + o.bottom + ((o.build * 1e5) | 0)); o._h = hsh & 255;
  var hg = hash(hsh, 1); o._girth = o.girth != null ? o.girth : (o.child || o.garment === 'spacesuit' ? 0 : hg < 0.2 ? 0.45 + hash(hsh, 2) * 0.55 : hg > 0.74 ? -0.5 : (hg - 0.47) * 0.6);
  o._old = o.old != null ? !!o.old : (!o.child && (o.hair === '#8c8c8c' || o.hair === '#d8d5cc') && hash(hsh, 3) < 0.55);
  o._nose = hash(hsh, 4); o._chin = hash(hsh, 7); o._hv = hash(hsh, 5); o._mood = hash(hsh, 6);
  o._topS = XS.col.mix(o.top, '#3a2c48', 0.3); o._botS = XS.col.mix(o.bottom, '#3a2c48', 0.3); o._garS = XS.col.mix(o.garmentColor, '#3a2c48', 0.3); o._skinS = XS.col.mix(o.skin, '#8a4a3a', 0.27);
  o._hairS = XS.col.shade(o.hair, -0.28); o._shoe2 = o.shoes === 'none' ? o._skin2 : XS.col.shade(o.shoes, -0.2);
  return o;
}
XS.normCostume = normCostume;

/* ---------- props ---------- */
var PROP = {};
function pline(g, x0, y0, x1, y1, w, col) { var c = g.ctx; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineCap = 'butt'; c.strokeStyle = INK; c.lineWidth = w + 1.4 / g.px; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.lineCap = 'round'; }
function FS(col) { return { fill: col, stroke: INK, lw: 'hair' }; }
/* props are drawn in a frame translated to the hand and rotated to angle a (x = along the tool) */
PROP.shovel = function (g, col) { pline(g, -0.22, 0, 0.3, 0, 0.022, M.timber.base); g.poly([0.3, -0.055, 0.44, -0.045, 0.46, 0, 0.44, 0.045, 0.3, 0.055], FS(col || M.darkSteel.base)); };
PROP.broom = function (g, col) { pline(g, -0.25, 0, 0.5, 0, 0.02, M.timber.base); g.poly([0.5, -0.07, 0.6, -0.09, 0.6, 0.09, 0.5, 0.07], FS(col || M.straw.base)); };
PROP.mop = function (g, col) { pline(g, -0.25, 0, 0.52, 0, 0.02, M.timber.base); g.ellipse(0.56, 0, 0.05, 0.09, FS(col || M.cloth.base)); };
PROP.hammer = function (g, col) { pline(g, -0.03, 0, 0.2, 0, 0.022, M.timber.base); g.rect(0.18, -0.06, 0.06, 0.12, FS(col || M.iron.base)); };
PROP.pickaxe = function (g, col) { pline(g, -0.2, 0, 0.28, 0, 0.024, M.timber.base); g.path(function (c) { c.moveTo(0.26, -0.17); c.quadraticCurveTo(0.34, 0, 0.26, 0.17); c.lineTo(0.25, 0.14); c.quadraticCurveTo(0.3, 0, 0.25, -0.14); c.closePath(); }, FS(col || M.iron.base)); };
PROP.spanner = function (g, col) { pline(g, -0.02, 0, 0.17, 0, 0.022, col || M.steel.base); g.circle(0.18, 0, 0.03, FS(col || M.steel.base)); };
PROP.wrench = PROP.spanner; PROP.tool = PROP.spanner;
PROP.rifle = function (g, col) { pline(g, -0.16, -0.01, 0.1, 0, 0.035, col || M.timberDark.base); pline(g, 0.08, 0.005, 0.5, 0.005, 0.016, M.iron.base); };
PROP.musket = function (g, col) { pline(g, -0.18, -0.01, 0.14, 0, 0.035, col || M.timberDark.base); pline(g, 0.1, 0.005, 0.62, 0.005, 0.015, M.iron.base); if (g.px > 60) pline(g, 0.62, 0.005, 0.8, 0.005, 0.008, M.steel.base); };
PROP.sword = function (g, col) { pline(g, 0.02, 0, 0.5, 0, 0.022, col || M.chrome.base); pline(g, 0.02, -0.05, 0.02, 0.05, 0.02, M.brass.base); };
PROP.gladius = function (g, col) { pline(g, 0.02, 0, 0.34, 0, 0.032, col || M.chrome.base); pline(g, 0.02, -0.04, 0.02, 0.04, 0.02, M.brass.base); };
PROP.cutlass = function (g, col) { g.path(function (c) { c.moveTo(0.02, -0.012); c.quadraticCurveTo(0.3, -0.05, 0.42, 0.06); c.quadraticCurveTo(0.28, 0.03, 0.02, 0.022); c.closePath(); }, FS(col || M.chrome.base)); pline(g, 0.02, -0.045, 0.02, 0.045, 0.02, M.brass.base); };
PROP.spear = function (g, col) { pline(g, -0.5, 0, 0.62, 0, 0.02, M.timber.base); g.poly([0.62, -0.03, 0.76, 0, 0.62, 0.03], FS(col || M.steel.base)); };
PROP.pike = PROP.spear; PROP.pilum = PROP.spear;
PROP.halberd = function (g, col) { pline(g, -0.5, 0, 0.68, 0, 0.02, M.timberDark.base); g.poly([0.52, 0.01, 0.6, 0.11, 0.66, 0.01], FS(col || M.steel.base)); g.poly([0.68, -0.025, 0.82, 0, 0.68, 0.025], FS(col || M.steel.base)); g.poly([0.54, -0.01, 0.6, -0.07, 0.64, -0.01], FS(col || M.steel.base)); };
PROP.partisan = PROP.halberd;
PROP.trident = function (g, col) { pline(g, -0.45, 0, 0.6, 0, 0.02, M.timber.base); var s = { stroke: col || M.steel.base, lwWorld: 0.014, minLw: 0.7 }; g.polyline([[0.74, -0.06], [0.6, -0.06], [0.6, 0.06], [0.74, 0.06]], s); g.line(0.6, 0, 0.76, 0, s); };
PROP.staff = function (g, col) { pline(g, -0.5, 0, 0.55, 0, 0.022, col || M.timber.base); };
PROP.cane = function (g, col) { pline(g, 0, 0, 0.48, 0, 0.016, col || M.black.base); };
PROP.flag = function (g, col) { pline(g, -0.3, 0, 0.7, 0, 0.016, M.timber.base); var w = sin(g.t * 5) * 0.02; g.poly([0.7, 0, 0.7, -0.26, 0.5 + w, -0.26, 0.5 - w, 0], FS(col || M.red.base)); };
PROP.flags = function (g, col) { pline(g, 0, 0, 0.22, 0, 0.012, M.timber.base); g.rect(0.1, 0, 0.12, 0.12, FS(col || M.yellow.base)); };
PROP.wand = function (g, col) { pline(g, 0, 0, 0.28, 0, 0.022, col || M.hivis.base); };
PROP.baton = PROP.wand;
PROP.torch = function (g, col) { pline(g, -0.02, 0, 0.16, 0, 0.026, col || M.darkSteel.base); if (g.px > 16) g.poly([0.16, -0.02, 0.26, 0, 0.16, 0.02], { fill: XS.noise(g.t * 20, 3) > -0.2 ? '#bfe9ff' : M.flame.base }); };
PROP.flame = function (g, col) { pline(g, -0.05, 0, 0.2, 0, 0.024, M.timberDark.base); g.push().translate(0.2, 0).rotate(-PI / 2 - (g._propA || 0)); K.fire(g, -0.05, 0, 0.1, 0.16, { seed: 5 }); g.pop(); };
PROP.lantern = function (g, col) { g.rect(-0.035, -0.14, 0.07, 0.1, FS(M.lampGlow.base)); g.rect(-0.045, -0.15, 0.09, 0.02, FS(col || M.brass.base)); g.rect(-0.045, -0.04, 0.09, 0.02, FS(col || M.brass.base)); g.line(0, -0.02, 0, 0, { stroke: INK, lw: 'hair' }); };
PROP.bucket = function (g, col) { g.poly([-0.05, -0.15, 0.05, -0.15, 0.065, -0.04, -0.065, -0.04], FS(col || M.zinc.base)); g.arc(0, -0.04, 0.06, 0.2, PI - 0.2, { stroke: INK, lw: 'hair' }); };
PROP.pail = PROP.bucket;
PROP.suitcase = function (g, col) { g.rrect(-0.13, -0.24, 0.26, 0.2, 0.02, FS(col || M.leather.base)); g.rect(-0.03, -0.04, 0.06, 0.035, { stroke: INK, lw: 'hair' }); };
PROP.briefcase = function (g, col) { g.rrect(-0.1, -0.17, 0.2, 0.14, 0.015, FS(col || M.brown.base)); g.rect(-0.03, -0.03, 0.06, 0.03, { stroke: INK, lw: 'hair' }); };
PROP.bag = function (g, col) { g.path(function (c) { c.moveTo(-0.07, -0.05); c.quadraticCurveTo(-0.12, -0.22, 0, -0.22); c.quadraticCurveTo(0.12, -0.22, 0.07, -0.05); c.closePath(); }, FS(col || M.canvas.base)); g.arc(0, -0.05, 0.05, 0, PI, { stroke: INK, lw: 'hair' }); };
PROP.toolbox = function (g, col) { g.rect(-0.12, -0.14, 0.24, 0.1, FS(col || M.red.base)); g.rect(-0.04, -0.04, 0.08, 0.04, { stroke: INK, lw: 'hair' }); };
PROP.book = function (g, col) { g.rect(-0.02, -0.01, 0.13, 0.03, FS(col || M.redOxide.base)); g.rect(-0.015, 0.005, 0.12, 0.012, { fill: M.paper.base }); };
PROP.scroll = function (g, col) { g.rect(-0.02, -0.005, 0.16, 0.025, FS(col || M.paper.base)); g.circle(-0.02, 0.008, 0.016, FS(M.paper.base)); };
PROP.clipboard = function (g, col) { g.rect(-0.02, -0.01, 0.15, 0.022, FS(col || M.brown.base)); g.rect(-0.01, 0.012, 0.13, 0.008, { fill: M.paper.base }); };
PROP.tablet = function (g, col) { g.rect(-0.02, -0.008, 0.15, 0.02, FS(col || M.black.base)); g.rect(-0.01, 0.012, 0.13, 0.006, { fill: M.screen.base }); };
PROP.phone = function (g, col) { g.rect(-0.01, -0.012, 0.075, 0.024, FS(col || M.black.base)); };
PROP.camera = function (g, col) { g.rect(-0.02, -0.035, 0.09, 0.07, FS(col || M.black.base)); g.rect(0.07, -0.022, 0.04, 0.044, FS(M.greyDark.base)); };
PROP.telescope = function (g, col) { pline(g, -0.02, 0, 0.14, 0, 0.03, col || M.brass.base); pline(g, 0.14, 0, 0.3, 0, 0.022, col || M.brass.base); };
PROP.binoculars = function (g, col) { g.rect(-0.01, -0.025, 0.11, 0.05, FS(col || M.black.base)); };
PROP.mug = function (g, col) { g.rect(-0.03, -0.01, 0.08, 0.055, FS(col || M.zinc.base)); };
PROP.cup = PROP.mug;
PROP.bottle = function (g, col) { g.rect(-0.02, -0.022, 0.1, 0.044, FS(col || M.foliageDark.base)); g.rect(0.08, -0.01, 0.05, 0.02, FS(col || M.foliageDark.base)); };
PROP.ladle = function (g, col) { pline(g, -0.02, 0, 0.22, 0, 0.014, col || M.timber.base); g.circle(0.23, 0, 0.025, FS(M.copper.base)); };
PROP.oar = function (g, col) { pline(g, -0.12, 0, 0.75, 0, 0.022, col || M.pine.base); g.rrect(0.75, -0.035, 0.3, 0.07, 0.03, FS(col || M.pine.base)); };
PROP.paddle = PROP.oar;
PROP.rod = function (g, col) { g.line(0, 0, 0.9, 0.12, { stroke: col || M.timberDark.base, lw: 'fine' }); g.line(0.9, 0.12, 0.9, -0.5, { stroke: INK, lw: 'hair' }); };
PROP.whip = function (g, col) { pline(g, 0, 0, 0.14, 0, 0.018, M.leather.base); g.quad(0.14, 0, 0.4, 0.14 * sin(g.t * 5), 0.56, -0.06, { stroke: col || M.leather.base, lw: 'fine' }); };
PROP.net = function (g, col) { g.path(function (c) { c.moveTo(0, 0); c.quadraticCurveTo(0.14, -0.3, 0.3, -0.34); c.quadraticCurveTo(0.2, -0.1, 0.02, 0.02); c.closePath(); }, { fill: 'rgba(200,180,120,0.35)', stroke: col || M.rope.base, lw: 'hair' }); };
PROP.umbrella = function (g, col) { pline(g, -0.02, 0, 0.5, 0, 0.012, M.black.base); g.sector(0.42, 0, 0.26, -PI / 2, PI / 2, FS(col || M.black.base)); };
PROP.brolly = function (g, col) { pline(g, -0.02, 0, 0.62, 0, 0.012, M.black.base); g.poly([0.12, -0.022, 0.5, -0.008, 0.5, 0.008, 0.12, 0.022], FS(col || M.black.base)); g.arc(-0.02, -0.035, 0.035, PI / 2, PI * 1.5, { stroke: INK, lw: 'fine' }); };  /* furled umbrella, carried like a cane */
PROP.hose = function (g, col) { pline(g, -0.02, 0, 0.2, 0, 0.03, col || M.brass.base); g.quad(-0.02, 0, -0.2, -0.3, -0.1, -0.62, { stroke: M.canvas.base, lwWorld: 0.035 }); };
PROP.extinguisher = function (g, col) { g.rrect(-0.04, -0.2, 0.08, 0.18, 0.03, FS(col || M.red.base)); };
PROP.radio = function (g, col) { g.rect(-0.015, -0.02, 0.09, 0.04, FS(col || M.black.base)); g.line(0.07, 0.01, 0.16, 0.03, { stroke: INK, lw: 'hair' }); };
PROP.drill = function (g, col) { g.rect(-0.02, -0.03, 0.14, 0.06, FS(col || M.yellow.base)); pline(g, 0.12, 0, 0.24, 0, 0.012, M.steel.base); };
PROP.gun = function (g, col) { g.rect(0, -0.015, 0.11, 0.03, FS(col || M.blackIron.base)); };
PROP.pistol = PROP.gun;
PROP.bow = function (g, col) { g.arc(0, 0, 0.3, -1.1, 1.1, { stroke: col || M.timberDark.base, lwWorld: 0.02, minLw: 0.8 }); g.line(0.3 * cos(1.1), -0.3 * sin(1.1), 0.3 * cos(1.1), 0.3 * sin(1.1), { stroke: INK, lw: 'hair' }); };
PROP.sponge = function (g, col) { g.rrect(-0.02, -0.03, 0.09, 0.05, 0.015, FS(col || M.yellow.base)); };
PROP.strigil = function (g, col) { g.arc(0.08, 0.06, 0.1, -PI / 2, 0.2, { stroke: col || M.bronze.base, lwWorld: 0.014, minLw: 0.8 }); };
PROP.rammer = function (g, col) { pline(g, -0.35, 0, 0.6, 0, 0.022, M.timber.base); g.rect(0.6, -0.04, 0.09, 0.08, FS(col || M.wool.base)); };
PROP.shield = function () {};
/* r3: violin (scroll at the hand, x along the neck towards the chin) and its bow (frog at the hand) */
PROP.violin = function (g, col) { var c = g.ctx, b = col || '#8a4a1e'; pline(g, 0.0, 0, 0.15, 0, 0.016, '#2a1e18'); g.circle(0.005, 0.004, 0.012, FS(b));
  g.path(function (q) { q.moveTo(0.14, 0); q.bezierCurveTo(0.14, 0.06, 0.2, 0.07, 0.22, 0.05); q.bezierCurveTo(0.24, 0.035, 0.26, 0.035, 0.27, 0.05); q.bezierCurveTo(0.3, 0.08, 0.36, 0.07, 0.36, 0); q.bezierCurveTo(0.36, -0.07, 0.3, -0.08, 0.27, -0.05); q.bezierCurveTo(0.26, -0.035, 0.24, -0.035, 0.22, -0.05); q.bezierCurveTo(0.2, -0.07, 0.14, -0.06, 0.14, 0); q.closePath(); }, FS(b));
  if (g.px > 40) { g.line(0.02, 0, 0.3, 0, { stroke: '#d8d0b8', lw: 'hair' }); g.rect(0.235, -0.025, 0.008, 0.05, { fill: '#e8d8b0' }); g.rect(0.3, -0.02, 0.04, 0.04, { fill: '#2a1e18' }); } };
PROP.fiddle = PROP.violin;
PROP.fiddlebow = function (g, col) { var c = g.ctx; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0.22, 0.02, 0.43, 0); c.strokeStyle = INK; c.lineWidth = 0.011 + 1.2 / g.px; c.stroke(); c.strokeStyle = col || '#6a3a1c'; c.lineWidth = 0.011; c.stroke(); if (g.px > 30) g.line(0.01, -0.012, 0.42, -0.006, { stroke: '#efe8d8', lw: 'hair' }); g.rect(-0.012, -0.02, 0.03, 0.02, FS('#20222c')); };
PROP.violinbow = PROP.fiddlebow;
XS.props = PROP;
var VERTICAL = { spear: 1, pike: 1, pilum: 1, halberd: 1, partisan: 1, trident: 1, staff: 1, flag: 1, cane: -1, brolly: -1, umbrella: 1, rammer: 1 };
var HANGING = { bucket: 1, pail: 1, suitcase: 1, briefcase: 1, bag: 1, toolbox: 1, lantern: 1, extinguisher: 1 };

/* carried items, drawn in a frame at the carry anchor (unrotated) */
var ITEM = {};
ITEM.crate = function (g, col) { K.crate(g, -0.11, -0.02, 0.22, 0.18, { color: col }); };
ITEM.box = function (g, col) { g.rect(-0.1, -0.02, 0.2, 0.15, FS(col || M.tan.base)); g.line(-0.1, 0.07, 0.1, 0.07, { stroke: INK, lw: 'hair' }); };
ITEM.ammo = function (g, col) { g.rect(-0.12, 0, 0.24, 0.09, FS(col || M.olive.base)); };
ITEM.shell = function (g, col) { g.path(function (c) { c.moveTo(-0.14, -0.035); c.lineTo(0.06, -0.035); c.quadraticCurveTo(0.14, -0.03, 0.18, 0); c.quadraticCurveTo(0.14, 0.03, 0.06, 0.035); c.lineTo(-0.14, 0.035); c.closePath(); }, FS(col || M.brass.base)); };
ITEM.sack = function (g, col) { g.rrect(-0.14, -0.05, 0.28, 0.2, 0.08, FS(col || M.canvas.base)); };
ITEM.coalbag = function (g, col) { g.rrect(-0.13, -0.05, 0.26, 0.22, 0.07, FS(col || M.coal.base)); };
ITEM.bale = function (g, col) { g.rrect(-0.15, -0.05, 0.3, 0.22, 0.04, FS(col || M.straw.base)); g.line(-0.05, -0.05, -0.05, 0.17, { stroke: INK, lw: 'hair' }); g.line(0.05, -0.05, 0.05, 0.17, { stroke: INK, lw: 'hair' }); };
ITEM.barrel = function (g, col) { K.barrel(g, -0.09, -0.04, 0.24, { color: col }); };
ITEM.tray = function (g, col) { g.rect(-0.12, 0, 0.24, 0.012, FS(col || M.zinc.base)); g.rect(-0.07, 0.012, 0.04, 0.05, FS(M.glass.base)); g.rect(0.02, 0.012, 0.05, 0.035, FS(M.white.base)); };
ITEM.food = function (g, col) { g.ellipse(0, 0.008, 0.11, 0.012, FS(col || M.white.base)); g.ellipse(0, 0.03, 0.06, 0.028, FS(M.brown.base)); };
ITEM.drinks = function (g, col) { g.rect(-0.12, 0, 0.24, 0.012, FS(col || M.zinc.base)); for (var i = 0; i < 3; i++) g.rect(-0.09 + i * 0.07, 0.012, 0.035, 0.06, FS(M.glass.base)); };
ITEM.plank = function (g, col) { g.rect(-0.5, 0, 1.0, 0.035, FS(col || M.pine.base)); };
ITEM.pipe = function (g, col) { g.rect(-0.5, 0, 1.0, 0.04, FS(col || M.steel.base)); };
ITEM.amphora = function (g, col) { g.push().rotate(-0.5); K.amphora(g, 0, -0.1, { h: 0.34, color: col }); g.pop(); };
ITEM.jug = function (g, col) { g.rrect(-0.06, -0.02, 0.12, 0.16, 0.04, FS(col || M.terracotta.base)); };
ITEM.basket = function (g, col) { g.poly([-0.1, 0.12, 0.1, 0.12, 0.07, -0.02, -0.07, -0.02], FS(col || M.straw.base)); if (g.px > 50) g.ellipse(0, 0.13, 0.08, 0.035, FS(M.cloth.base)); };
ITEM.laundry = ITEM.basket;
ITEM.books = function (g, col) { g.rect(-0.08, -0.02, 0.16, 0.035, FS(M.redOxide.base)); g.rect(-0.07, 0.015, 0.15, 0.03, FS(M.navy.base)); g.rect(-0.08, 0.045, 0.14, 0.03, FS(M.olive.base)); };
ITEM.pot = function (g, col) { g.rect(-0.08, -0.02, 0.16, 0.11, FS(col || M.copper.base)); if (g.px > 30) { var c = g.ctx; c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.arc(0.02 * sin(g.t * 2), 0.14 + 0.03 * XS.loop(g.t, 1), 0.02, 0, TAU); c.fill(); } };
ITEM.towel = function (g, col) { g.rrect(-0.08, -0.02, 0.16, 0.07, 0.02, FS(col || M.white.base)); };
ITEM.baby = function (g, col) { g.rrect(-0.09, -0.03, 0.18, 0.09, 0.04, FS(col || M.white.base)); g.circle(0.09, 0.04, 0.035, FS('#f1c9a5')); };
ITEM.stretcher = function (g, col) { g.rect(-0.1, 0, 0.6, 0.02, FS(col || M.canvas.base)); };
ITEM.bucket = function (g, col) { g.translate(0, 0.02); PROP.bucket(g, col); };
ITEM.pail = ITEM.bucket; ITEM.suitcase = function (g, col) { PROP.suitcase(g, col); }; ITEM.bag = function (g, col) { PROP.bag(g, col); }; ITEM.briefcase = function (g, col) { PROP.briefcase(g, col); }; ITEM.toolbox = function (g, col) { PROP.toolbox(g, col); }; ITEM.lantern = function (g, col) { PROP.lantern(g, col); };
XS.items = ITEM;

/* ---------- hats (unit head: centre 0,0 radius 1, facing +x) ---------- */
var HAT = {};
function HS(col) { return { fill: col, stroke: INK, lw: 'hair' }; }
HAT.cap = function (g, c) { g.sector(0, 0.15, 1.05, 0.05, PI, HS(c)); g.poly([0.7, 0.2, 1.75, 0.12, 1.7, 0.3, 0.9, 0.42], HS(c)); };
HAT.flatcap = function (g, c) { g.path(function (x) { x.moveTo(-1.1, 0.35); x.quadraticCurveTo(-0.9, 1.25, 0.3, 1.1); x.lineTo(1.6, 0.4); x.lineTo(1.0, 0.3); x.closePath(); }, HS(c)); };
HAT.beret = function (g, c) { g.path(function (x) { x.moveTo(-1.05, 0.4); x.quadraticCurveTo(-1.6, 1.3, 0, 1.2); x.quadraticCurveTo(1.1, 1.1, 1.0, 0.45); x.closePath(); }, HS(c)); };
HAT.peaked = function (g, c, o) { g.poly([-1.0, 0.45, 1.0, 0.45, 1.25, 1.2, -1.2, 1.1], HS(o.trim || '#f4f1e8')); g.rect(-1.0, 0.3, 2.0, 0.3, HS(c)); g.poly([0.8, 0.3, 1.8, 0.1, 1.75, 0.28, 1.0, 0.5], HS('#20222c')); if (g.px > 5) g.circle(0.85, 0.72, 0.14, { fill: M.gold.base }); };
/* r3: flat-topped navy transport / security cap (no white top): crown in the hat colour, dark band, short black peak, small badge */
HAT.transport = function (g, c, o) { g.poly([-0.98, 0.45, 0.98, 0.45, 1.12, 1.02, -1.08, 0.98], HS(c)); g.rect(-1.0, 0.28, 2.0, 0.28, HS(o.trim || XS.col.shade(c, -0.35))); g.poly([0.8, 0.3, 1.65, 0.16, 1.62, 0.3, 1.0, 0.46], HS('#15171f')); if (g.px > 5) g.rect(0.62, 0.6, 0.26, 0.22, { fill: o.badge || '#c9cfd8' }); };
HAT.kepi = function (g, c) { g.poly([-0.95, 0.35, 0.95, 0.35, 0.8, 1.3, -0.8, 1.2], HS(c)); g.poly([0.8, 0.35, 1.7, 0.2, 1.65, 0.35, 0.9, 0.5], HS('#20222c')); };
HAT.hardhat = function (g, c) { g.sector(0, 0.2, 1.18, 0, PI, HS(c)); g.rect(-1.2, 0.12, 2.75, 0.16, HS(c)); if (g.px > 5) g.line(-0.1, 1.38, 0.2, 0.3, { stroke: XS.col.shade(c, -0.25), lw: 'hair' }); };
HAT.helmet = function (g, c) { g.path(function (x) { x.moveTo(-1.2, -0.25); x.lineTo(-1.2, 0.3); x.arc(0, 0.2, 1.2, PI, 0, true); x.lineTo(1.2, 0.05); x.lineTo(0.3, 0.05); x.lineTo(0.1, -0.25); x.closePath(); }, HS(c)); };
HAT.steel = function (g, c) { g.sector(0, 0.3, 1.1, 0, PI, HS(c)); g.poly([-1.55, 0.2, 1.6, 0.2, 1.3, 0.42, -1.3, 0.42], HS(c)); };
HAT.tricorne = function (g, c, o) { g.poly([-1.7, 0.45, 1.9, 0.35, 0.9, 1.15, -0.8, 1.2], HS(c)); g.line(-1.5, 0.5, 1.7, 0.42, { stroke: o.trim || M.gold.base, lw: 'fine' }); };
HAT.bicorne = function (g, c, o) { g.path(function (x) { x.moveTo(-1.75, 0.2); x.quadraticCurveTo(-0.6, 2.3, 0.2, 1.9); x.quadraticCurveTo(1.0, 1.9, 1.85, 0.2); x.quadraticCurveTo(0, 0.75, -1.75, 0.2); x.closePath(); }, HS(c)); if (g.px > 4) g.circle(0.2, 1.2, 0.2, { fill: o.trim || M.gold.base }); };
HAT.tophat = function (g, c) { g.rect(-0.85, 0.5, 1.7, 1.75, HS(c)); g.rect(-1.5, 0.42, 3.0, 0.18, HS(c)); if (g.px > 4) g.rect(-0.85, 0.6, 1.7, 0.25, { fill: XS.col.shade(c, 0.2) }); };
HAT.bowler = function (g, c) { g.sector(0, 0.45, 1.0, 0, PI, HS(c)); g.rect(-1.4, 0.36, 2.9, 0.16, HS(c)); };
HAT.fedora = function (g, c) { g.poly([-0.9, 0.5, 0.9, 0.5, 0.8, 1.4, 0, 1.25, -0.8, 1.4], HS(c)); g.rect(-1.5, 0.4, 3.1, 0.16, HS(c)); };
HAT.straw = function (g, c) { g.sector(0, 0.45, 0.9, 0, PI, HS(c || M.straw.base)); g.rect(-1.8, 0.38, 3.7, 0.14, HS(c || M.straw.base)); };
HAT.sunhat = HAT.straw;
HAT.turban = function (g, c) { g.ellipse(-0.05, 0.75, 1.3, 0.85, HS(c)); if (g.px > 5) { g.arc(0, 0.5, 1.0, 0.5, 2.4, { stroke: XS.col.shade(c, -0.2), lw: 'hair' }); g.arc(0.2, 0.2, 1.1, 1.0, 2.4, { stroke: XS.col.shade(c, -0.2), lw: 'hair' }); } };
HAT.hood = function (g, c) { g.path(function (x) { x.moveTo(0.55, 1.0); x.quadraticCurveTo(-0.6, 1.7, -1.3, 0.3); x.lineTo(-1.15, -1.4); x.lineTo(-0.2, -1.3); x.quadraticCurveTo(-0.2, 0.4, 0.75, 0.75); x.closePath(); }, HS(c)); };
HAT.cowl = HAT.hood;
HAT.veil = function (g, c) { g.path(function (x) { x.moveTo(0.6, 1.0); x.quadraticCurveTo(-0.5, 1.5, -1.2, 0.4); x.lineTo(-1.3, -2.2); x.lineTo(-0.5, -1.6); x.quadraticCurveTo(-0.3, 0.4, 0.7, 0.8); x.closePath(); }, HS(c)); };
HAT.headscarf = function (g, c) { g.path(function (x) { x.moveTo(0.75, 0.75); x.quadraticCurveTo(-0.3, 1.5, -1.15, 0.3); x.quadraticCurveTo(-1.3, -0.9, -0.4, -1.2); x.lineTo(0.3, -1.05); x.quadraticCurveTo(-0.5, -0.2, 0.4, 0.5); x.closePath(); }, HS(c)); };
HAT.hijab = HAT.headscarf;
HAT.bonnet = function (g, c) { g.path(function (x) { x.moveTo(1.1, 0.9); x.quadraticCurveTo(-0.2, 1.7, -1.25, 0.5); x.quadraticCurveTo(-1.4, -0.6, -0.5, -0.9); x.quadraticCurveTo(-0.2, 0.2, 1.25, 0.4); x.closePath(); }, HS(c)); };
HAT.mobcap = function (g, c) { g.ellipse(-0.2, 0.75, 1.15, 0.75, HS(c || '#f4f1e8')); };
HAT.coif = function (g, c) { g.path(function (x) { x.moveTo(0.6, 0.9); x.quadraticCurveTo(-0.6, 1.4, -1.1, 0.2); x.lineTo(-0.6, -0.9); x.lineTo(-0.1, -0.6); x.quadraticCurveTo(-0.3, 0.5, 0.6, 0.9); x.closePath(); }, HS(c || '#efe4c4')); };
HAT.chef = function (g, c) { g.rect(-0.8, 0.5, 1.6, 1.1, HS(c || '#f4f1e8')); g.ellipse(0, 1.7, 1.05, 0.55, HS(c || '#f4f1e8')); };
HAT.galea = function (g, c, o) { g.path(function (x) { x.moveTo(-1.25, -0.5); x.lineTo(-1.15, 0.3); x.arc(0, 0.2, 1.15, PI, 0, true); x.lineTo(1.3, 0.25); x.lineTo(0.5, 0.15); x.lineTo(0.35, -0.75); x.lineTo(0.0, -0.75); x.lineTo(-0.1, -0.1); x.lineTo(-0.7, -0.4); x.closePath(); }, HS(c || M.bronze.base)); if (o.crest !== false) g.path(function (x) { x.moveTo(-1.0, 1.0); x.quadraticCurveTo(0, 2.3, 1.0, 1.0); x.quadraticCurveTo(0, 1.55, -1.0, 1.0); x.closePath(); }, HS(o.trim || M.red.base)); };
HAT.gladiator = function (g, c, o) { g.path(function (x) { x.moveTo(-1.2, -0.6); x.lineTo(-1.2, 0.3); x.arc(0, 0.2, 1.2, PI, 0, true); x.lineTo(1.25, -0.8); x.lineTo(0.2, -0.9); x.closePath(); }, HS(c || M.bronze.base)); g.rect(-1.6, 0.25, 3.3, 0.16, HS(c || M.bronze.base)); g.path(function (x) { x.moveTo(-0.9, 1.1); x.quadraticCurveTo(-0.2, 2.2, 0.9, 1.5); x.lineTo(0.5, 1.2); x.closePath(); }, HS(o.trim || M.bronze.base)); if (g.px > 6) { var d = []; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) d.push(0.45 + i * 0.25, -0.5 + j * 0.3); g.dots(d, 0.06, INK); } };
HAT.morion = function (g, c) { g.sector(0, 0.3, 1.1, 0, PI, HS(c || M.steel.base)); g.path(function (x) { x.moveTo(-1.8, 0.55); x.quadraticCurveTo(0, -0.1, 1.9, 0.55); x.lineTo(1.2, 0.5); x.quadraticCurveTo(0, 0.25, -1.2, 0.5); x.closePath(); }, HS(c || M.steel.base)); g.path(function (x) { x.moveTo(-0.9, 1.0); x.quadraticCurveTo(0, 1.9, 0.9, 1.0); }, { stroke: INK, lw: 'fine' }); };
HAT.kettle = function (g, c) { g.sector(0, 0.35, 1.05, 0, PI, HS(c || M.steel.base)); g.poly([-1.7, 0.2, 1.7, 0.2, 1.1, 0.5, -1.1, 0.5], HS(c || M.steel.base)); };
HAT.greathelm = function (g, c) { g.rrect(-1.15, -1.0, 2.35, 2.3, 0.3, HS(c || M.steel.base)); g.rect(0.2, 0.1, 1.0, 0.14, INK); };
HAT.tudor = function (g, c, o) { g.ellipse(-0.1, 0.95, 1.45, 0.42, HS(c)); g.rect(-1.0, 0.55, 2.0, 0.3, HS(c)); if (g.px > 4) g.quad(-0.6, 1.2, -1.6, 2.0, -2.0, 1.2, { stroke: o.trim || '#f4f1e8', lw: 'obj' }); };
HAT.warder = function (g, c, o) { g.poly([-0.95, 0.5, 0.95, 0.5, 1.1, 1.35, -1.1, 1.35], HS(c || M.black.base)); g.rect(-1.5, 0.42, 3.0, 0.16, HS(c || M.black.base)); if (g.px > 4) g.rect(-0.98, 0.58, 1.96, 0.16, { fill: o.trim || M.red.base }); };
HAT.crown = function (g, c) { g.poly([-0.9, 0.6, -0.95, 1.5, -0.45, 1.05, 0, 1.6, 0.45, 1.05, 0.95, 1.5, 0.9, 0.6], HS(c || M.gold.base)); };
HAT.wreath = function (g, c) { g.arc(0, 0.1, 1.05, 0.5, 2.9, { stroke: c || M.foliage.base, lwWorld: 0.28 }); };
HAT.fez = function (g, c) { g.poly([-0.75, 0.6, 0.75, 0.6, 0.6, 1.6, -0.6, 1.6], HS(c || M.crimson.base)); };
HAT.pith = function (g, c) { g.sector(0, 0.3, 1.2, 0, PI, HS(c || M.cream.base)); g.poly([-1.9, 0.1, 1.6, 0.2, 1.2, 0.42, -1.2, 0.42], HS(c || M.cream.base)); };
HAT.souwester = function (g, c) { g.sector(0, 0.35, 1.1, 0, PI, HS(c || M.yellow.base)); g.poly([-2.0, -0.1, 1.5, 0.3, 1.1, 0.5, -1.1, 0.5], HS(c || M.yellow.base)); };
HAT.bandana = function (g, c) { g.sector(0, 0.2, 1.06, 0.1, PI - 0.1, HS(c)); g.poly([-1.0, 0.3, -1.7, 0.0, -1.5, 0.45], HS(c)); };
HAT.headset = function (g, c) { g.arc(0, 0, 1.12, 0.5, PI - 0.5, { stroke: c || '#20222c', lwWorld: 0.2 }); g.rrect(-0.45, -0.4, 0.6, 0.85, 0.2, HS(c || '#20222c')); g.line(0.1, -0.3, 0.9, -0.55, { stroke: INK, lw: 'hair' }); };
HAT.cranial = function (g, c, o) { g.path(function (x) { x.moveTo(-1.15, -0.5); x.lineTo(-1.15, 0.3); x.arc(0, 0.2, 1.15, PI, 0.35, true); x.lineTo(0.2, 0.55); x.lineTo(0.0, -0.5); x.closePath(); }, HS(c)); g.rrect(-0.55, -0.45, 0.7, 0.9, 0.2, HS(o.trim || '#20222c')); if (g.px > 4) g.rect(0.35, 0.05, 0.75, 0.42, HS('#3a4150')); };
HAT.flighthelmet = function (g, c) { g.circle(0, 0.1, 1.28, HS(c || '#f4f1e8')); g.path(function (x) { x.moveTo(0.25, 0.75); x.quadraticCurveTo(1.35, 0.6, 1.2, -0.35); x.lineTo(0.3, -0.35); x.closePath(); }, HS('#2a3550')); };
HAT.spacehelmet = function (g, c) { g.circle(0, 0.05, 1.55, { fill: c || '#f4f1e8', stroke: INK, lw: 'hair' }); g.path(function (x) { x.moveTo(0.1, 1.1); x.quadraticCurveTo(1.6, 0.9, 1.45, -0.4); x.quadraticCurveTo(0.8, -0.95, 0.1, -0.8); x.closePath(); }, { fill: '#e2b23c', stroke: INK, lw: 'hair' }); if (g.px > 4) g.arc(0.55, 0.1, 0.75, 0.3, 1.4, { stroke: '#fff5c9', lw: 'fine' }); };
HAT.divinghelmet = function (g, c) { g.circle(0, 0.05, 1.5, HS(c || M.copper.base)); g.circle(0.8, 0.1, 0.5, HS(M.glass.base)); };
HAT.gasmask = function (g, c) { HAT.helmet(g, c); g.circle(0.85, -0.3, 0.42, HS('#3c4050')); };
HAT.welding = function (g, c) { g.rrect(0.1, -1.0, 1.1, 2.0, 0.25, HS(c || '#3c4050')); g.rect(0.55, 0.05, 0.6, 0.3, { fill: '#1b2030' }); g.arc(0, 0, 1.1, 0.6, PI - 0.3, { stroke: INK, lw: 'fine' }); };
HAT.goggles = function (g, c) { g.arc(0, 0.1, 1.03, 0.2, PI - 0.2, { stroke: '#20222c', lw: 'fine' }); g.rrect(0.5, 0.0, 0.6, 0.4, 0.12, HS(c || '#8fd4f5')); };
HAT.busby = function (g, c) { g.rrect(-1.0, 0.35, 2.0, 2.1, 0.7, HS(c || '#20222c')); };
HAT.nurse = function (g, c) { g.poly([-0.9, 0.6, 0.6, 0.75, 0.5, 1.35, -1.1, 1.2], HS(c || '#f4f1e8')); };
HAT.mitre = function (g, c) { g.poly([-0.85, 0.55, 0.85, 0.55, 0.75, 1.3, 0, 2.2, -0.75, 1.3], HS(c || '#f4f1e8')); };
HAT.feather = function (g, c, o) { g.rect(-1.0, 0.35, 2.0, 0.22, HS(c)); g.quad(-0.6, 0.5, -1.2, 1.9, -1.8, 1.6, { stroke: o.trim || M.red.base, lw: 'obj' }); };
HAT.none = null;
XS.hats = HAT;

/* ---------- figure drawing ----------
   people pass: figures are built from tapered, jointed SHAPES (not thick strokes): each part is a closed curve through a few control
   points, inked with a contour that is heavier on the shadow side (light from the upper left of the sheet) and thin or missing on the
   lit side, washed with its colour and, when big enough, a second shadow-side tone. A little wobble comes from a per-person table lookup
   keyed by the control point's index, so it is fixed in the limb's own coordinates: nothing boils while a figure walks. */
var ST0 = { seed: 0, slope: 0, moving: false };
var JT = new Float32Array(256); (function () { for (var i = 0; i < 256; i++) JT[i] = hash(i, 4177) * 2 - 1; })();
var BP = new Float64Array(160), BS = new Uint8Array(80), BN = 0;      /* control points of the shape being built, and their 'sharp corner' flags */
var LX = -0.7, LY = 0.7, OL = 0.01, JB = 0, JA = 0, SHON = false, SMALL = false;     /* light direction in figure coordinates, ink width, wobble base / amplitude, form shading on */
function b0(jb) { BN = 0; JB = jb; }
function bq(x, y) { var k = (JB + BN * 7) & 255; BS[BN >> 1] = 0; BP[BN++] = x + JT[k] * JA; BP[BN++] = y + JT[(k + 89) & 255] * JA; }
function bs(x, y) { BS[BN >> 1] = 1; BP[BN++] = x; BP[BN++] = y; }
var BQ = new Float64Array(160);
function trace(c, A) {
  var n = BN, i, x = A[0], y = A[1], nx, ny;
  c.beginPath();
  if (SMALL) { c.moveTo(x, y); for (i = 2; i < n; i += 2) c.lineTo(A[i], A[i + 1]); c.closePath(); return; }
  c.moveTo((A[n - 2] + x) * 0.5, (A[n - 1] + y) * 0.5);
  for (i = 0; i < n; i += 2) {
    if (i + 2 < n) { nx = A[i + 2]; ny = A[i + 3]; } else { nx = A[0]; ny = A[1]; }
    if (BS[i >> 1]) { c.lineTo(x, y); c.lineTo((x + nx) * 0.5, (y + ny) * 0.5); } else c.quadraticCurveTo(x, y, (x + nx) * 0.5, (y + ny) * 0.5);
    x = nx; y = ny;
  }
  c.closePath();
}
/* ink + wash the current shape. The ink is a second, slightly larger copy of the shape laid underneath and pushed away from the light, so the
   contour swells on the shadow side and thins to almost nothing on the lit side (no stroking: two fills are cheaper than a stroked curve).
   sh = shadow-side tone (laid first, then the lit colour is pulled in from the shadow edge by `band`) */
function shape(c, col, sh, band) {
  var n = BN, i, j, k, e = OL * 0.84, dx = -LX * OL * 0.44, dy = -LY * OL * 0.44, tx, ty, l, ar = 0;
  if (SMALL) { dx *= 2.2; dy *= 2.2; for (i = 0; i < n; i += 2) { BQ[i] = BP[i] + dx; BQ[i + 1] = BP[i + 1] + dy; } }
  else {
    for (i = 0, j = n - 2; i < n; j = i, i += 2) ar += BP[j] * BP[i + 1] - BP[i] * BP[j + 1];
    if (ar < 0) e = -e;
    for (i = 0; i < n; i += 2) { j = i ? i - 2 : n - 2; k = i + 2 < n ? i + 2 : 0; tx = BP[k] - BP[j]; ty = BP[k + 1] - BP[j + 1]; l = e / (Math.sqrt(tx * tx + ty * ty) || 1); BQ[i] = BP[i] + ty * l + dx; BQ[i + 1] = BP[i + 1] - tx * l + dy; }
  }
  trace(c, BQ); c.fillStyle = INK; c.fill();
  trace(c, BP);
  if (sh && SHON) {
    c.fillStyle = sh; c.fill();
    var cx = 0, cy = 0, vx, vy, f; for (i = 0; i < n; i += 2) { cx += BP[i]; cy += BP[i + 1]; } cx /= n >> 1; cy /= n >> 1;
    for (i = 0; i < n; i += 2) { if (BS[i >> 1]) continue; vx = BP[i] - cx; vy = BP[i + 1] - cy; l = Math.sqrt(vx * vx + vy * vy) || 1; f = -(vx * LX + vy * LY) / l; if (f > 0) { BP[i] += LX * band * f; BP[i + 1] += LY * band * f; } }
    trace(c, BP);
  }
  c.fillStyle = col; c.fill();
}
/* tapered two-segment limb a -> j -> b, half widths w0, w1, w2. cut: square end (hem, cuff). calf: half width of a bulge behind the lower segment */
function limb(ax, ay, jx, jy, bx, by, w0, w1, w2, cut, calf) {
  var d1x = jx - ax, d1y = jy - ay, l1 = Math.sqrt(d1x * d1x + d1y * d1y) || 1e-6, d2x = bx - jx, d2y = by - jy, l2 = Math.sqrt(d2x * d2x + d2y * d2y) || 1e-6;
  d1x /= l1; d1y /= l1; d2x /= l2; d2y /= l2;
  var n1x = -d1y, n1y = d1x, n2x = -d2y, n2y = d2x, mx = n1x + n2x, my = n1y + n2y, ml = mx * mx + my * my, k;
  if (ml < 0.6) { mx = n1x; my = n1y; k = w1; } else { k = w1 * 2 / ml; if (k > w1 * 1.8) k = w1 * 1.8; }
  var kx = mx * k, ky = my * k;
  bq(ax + n1x * w0, ay + n1y * w0); bq(jx + kx, jy + ky);
  if (cut) { bs(bx + n2x * w2, by + n2y * w2); bs(bx - n2x * w2, by - n2y * w2); }
  else { bq(bx + n2x * w2, by + n2y * w2); bq(bx + d2x * w2 * 1.3, by + d2y * w2 * 1.3); bq(bx - n2x * w2, by - n2y * w2); }
  if (calf) bq(jx + d2x * l2 * 0.34 - n2x * calf, jy + d2y * l2 * 0.34 - n2y * calf);
  bq(jx - kx, jy - ky); bq(ax - n1x * w0, ay - n1y * w0); bq(ax - d1x * w0, ay - d1y * w0);
}
/* one tapered segment with a square far end (sleeve, shorts leg, boot shaft) */
function taper(ax, ay, bx, by, w0, w1) {
  var dx = bx - ax, dy = by - ay, l = Math.sqrt(dx * dx + dy * dy) || 1e-6; dx /= l; dy /= l; var nx = -dy, ny = dx;
  bq(ax + nx * w0, ay + ny * w0); bs(bx + nx * w1, by + ny * w1); bs(bx - nx * w1, by - ny * w1); bq(ax - nx * w0, ay - ny * w0); bq(ax - dx * w0, ay - dy * w0);
}
function arm(c, ax, ay, ex, ey, wx, wy, co, col, skin, sh, skinSh, wf, jb) {
  if (col !== skin && co.sleeves === 'long') { b0(jb); limb(ax, ay, ex, ey, wx - (wx - ex) * 0.1, wy - (wy - ey) * 0.1, 0.045 * wf, 0.036 * wf, 0.031 * wf, 1, 0); shape(c, col, sh, 0.022); return; }
  b0(jb); limb(ax, ay, ex, ey, wx, wy, 0.04 * wf, 0.03 * wf, 0.022 * wf, 0, 0.03 * wf); shape(c, skin, skinSh, 0.018);
  if (col !== skin) { b0(jb + 9); taper(ax, ay, ax + (ex - ax) * 0.8, ay + (ey - ay) * 0.8, 0.047 * wf, 0.043 * wf); shape(c, col, sh, 0.022); }
}
function leg(c, ax, ay, kx, ky, bx, by, co, col, skin, sh, skinSh, lb, jb) {
  if (co.legs === 'long') { b0(jb); limb(ax, ay, kx, ky, bx + (kx - bx) * 0.05, by + (ky - by) * 0.05, 0.062 * lb, 0.05 * lb, 0.043 * lb, 1, 0); shape(c, col, sh, 0.026); return; }
  b0(jb); limb(ax, ay, kx, ky, bx, by, 0.056 * lb, 0.04 * lb, 0.026 * lb, 0, 0.045 * lb); shape(c, skin, skinSh, 0.02);
  if (co.legs === 'short') { b0(jb + 9); taper(ax, ay, ax + (kx - ax) * 0.9, ay + (ky - ay) * 0.9, 0.064 * lb, 0.057 * lb); shape(c, col, sh, 0.026); }
}
/* shoe with a heel and a toe, or a bare foot; (x, y) is the ankle, fa the foot angle */
function foot(c, x, y, fa, col, bare, jb) {
  var ca = cos(fa || 0), sa = sin(fa || 0); b0(jb);
  if (bare) { bq(x - 0.024 * ca, y - 0.024 * sa); bq(x - 0.03 * ca + 0.034 * sa, y - 0.03 * sa - 0.034 * ca); bs(x + 0.058 * ca + 0.037 * sa, y + 0.058 * sa - 0.037 * ca); bq(x + 0.086 * ca + 0.03 * sa, y + 0.086 * sa - 0.03 * ca); bq(x + 0.07 * ca + 0.012 * sa, y + 0.07 * sa - 0.012 * ca); bq(x + 0.024 * ca - 0.01 * sa, y + 0.024 * sa + 0.01 * ca); }
  else { bq(x - 0.03 * ca - 0.006 * sa, y - 0.03 * sa + 0.006 * ca); bs(x - 0.037 * ca + 0.037 * sa, y - 0.037 * sa - 0.037 * ca); bs(x + 0.07 * ca + 0.038 * sa, y + 0.07 * sa - 0.038 * ca); bq(x + 0.094 * ca + 0.026 * sa, y + 0.094 * sa - 0.026 * ca); bq(x + 0.07 * ca + 0.002 * sa, y + 0.07 * sa - 0.002 * ca); bq(x + 0.03 * ca - 0.018 * sa, y + 0.03 * sa + 0.018 * ca); }
  shape(c, col, null, 0);
  if (!bare && !SMALL && OL < 0.011) { c.beginPath(); c.moveTo(x - 0.012 * ca + 0.037 * sa, y - 0.012 * sa - 0.037 * ca); c.lineTo(x - 0.014 * ca + 0.026 * sa, y - 0.014 * sa - 0.026 * ca); c.lineTo(x + 0.06 * ca + 0.027 * sa, y + 0.06 * sa - 0.027 * ca); c.strokeStyle = INK; c.lineWidth = OL * 0.6; c.stroke(); }
}
/* hand: a mitten continuing the forearm, with a thumb when there is room */
function hand(c, ex, ey, x, y, col, thumb, jb, s) {
  var dx = x - ex, dy = y - ey, d = Math.sqrt(dx * dx + dy * dy) || 1; dx /= d; dy /= d; var nx = -dy * s, ny = dx * s; dx *= s; dy *= s; b0(jb);
  bq(x + nx * 0.019, y + ny * 0.019); if (thumb) { bq(x + dx * 0.024 + nx * 0.04, y + dy * 0.024 + ny * 0.04); bq(x + dx * 0.032 + nx * 0.017, y + dy * 0.032 + ny * 0.017); }
  bq(x + dx * 0.048 + nx * 0.02, y + dy * 0.048 + ny * 0.02); bq(x + dx * 0.07 - nx * 0.002, y + dy * 0.07 - ny * 0.002); bq(x + dx * 0.048 - nx * 0.021, y + dy * 0.048 - ny * 0.021); bq(x - nx * 0.019, y - ny * 0.019); bq(x - dx * 0.012, y - dy * 0.012);
  shape(c, col, null, 0);
}
/* torso profile: half widths in front of / behind the spine at height a above the hip (inside the inked contour) */
var TB = 1, TBE = 0;
function tfr(a) { return (a < 0.075 ? 0.055 + (a + 0.04) * 0.2 : a < 0.215 ? 0.078 + (a - 0.075) * 0.07 : 0.088 - (a - 0.215) * 0.42) * TB + TBE * (a < 0.075 ? 0.35 + (a + 0.04) * 4 : Math.max(0, 0.81 - (a - 0.075) * 4.5)); }
function tbk(a) { return (a < 0.1 ? 0.066 + (a + 0.035) * 0.05 : a < 0.275 ? 0.073 + (a - 0.1) * 0.06 : 0.0835 - (a - 0.275) * 0.55) * TB; }
var THX = 0, THY = 0, TUX = 0, TUY = 1;
/* add a band across the torso between heights a0 and a1 to the current path (f0/f1: fractions of the front/back half widths, -1 = back edge, 1 = front edge) */
function band(c, a0, a1, e0, e1) {
  var px = TUY, py = -TUX, b00 = e0 < 0 ? e0 * tbk(a0) : e0 * tfr(a0), b01 = e1 < 0 ? e1 * tbk(a0) : e1 * tfr(a0), b10 = e0 < 0 ? e0 * tbk(a1) : e0 * tfr(a1), b11 = e1 < 0 ? e1 * tbk(a1) : e1 * tfr(a1);
  c.moveTo(THX + TUX * a0 + px * b00, THY + TUY * a0 + py * b00); c.lineTo(THX + TUX * a0 + px * b01, THY + TUY * a0 + py * b01);
  c.lineTo(THX + TUX * a1 + px * b11, THY + TUY * a1 + py * b11); c.lineTo(THX + TUX * a1 + px * b10, THY + TUY * a1 + py * b10); c.closePath();
}
function tpt(a, b) { bq(THX + TUX * a + TUY * b, THY + TUY * a - TUX * b); }
function tps(a, b) { bs(THX + TUX * a + TUY * b, THY + TUY * a - TUX * b); }
/* skirt / coat / robe: Wb, Kb, Hb, Hf, Kf, Wf (waist back, back of the knees, hem back, hem front, front of the knees, waist front) */
var SK = new Float64Array(12), SKK = false;
function skTrace(c, dx, dy, open) {
  c.beginPath(); c.moveTo(SK[0] + dx, SK[1] + dy);
  if (SKK) c.arcTo(SK[2] + dx, SK[3] + dy, SK[4] + dx, SK[5] + dy, 0.06); c.lineTo(SK[4] + dx, SK[5] + dy);
  c.quadraticCurveTo((SK[4] + SK[6]) * 0.5 + dx, (SK[5] + SK[7]) * 0.5 - 0.014 + dy, SK[6] + dx, SK[7] + dy);
  if (SKK) c.arcTo(SK[8] + dx, SK[9] + dy, SK[10] + dx, SK[11] + dy, 0.06); c.lineTo(SK[10] + dx, SK[11] + dy);
  if (!open) c.closePath();
}
/* the cloth wraps both legs: its two edges run outside whichever leg is in front / behind at the knees and at the hem, measured across the
   legs' own direction, so it also works sitting, kneeling and lying. frac: hem position down the leg (0.5 = knee, 1 = ankle) */
function skirtPts(frac, flare, hx, kfx, kfy, ffx, ffy, knx, kny, fnx, fny, hy, level) {
  var tfx = kfx - hx, tfy = kfy - hy, tnx = knx - hx, tny = kny - hy, l, t, w = 0.05 + flare;
  l = Math.sqrt(tfx * tfx + tfy * tfy) || 1; tfx /= l; tfy /= l; l = Math.sqrt(tnx * tnx + tny * tny) || 1; tnx /= l; tny /= l;
  var ax = tfx + tnx, ay = tfy + tny; if (ax * ax + ay * ay < 0.2) { ax = 0; ay = -1; }
  if (frac <= 0.5) { t = frac * 2; var e0x = hx + (kfx - hx) * t, e0y = hy + (kfy - hy) * t, e1x = hx + (knx - hx) * t, e1y = hy + (kny - hy) * t, nf = (e1x - e0x) * -ay + (e1y - e0y) * ax >= 0;   /* near leg in front? */
    SKK = false; if (nf) { SK[6] = e1x - tny * w; SK[7] = e1y + tnx * w; SK[4] = e0x + tfy * w; SK[5] = e0y - tfx * w; } else { SK[6] = e0x - tfy * w; SK[7] = e0y + tfx * w; SK[4] = e1x + tny * w; SK[5] = e1y - tnx * w; }
  } else {
    var sfx = ffx - kfx, sfy = ffy - kfy, snx = fnx - knx, sny = fny - kny; l = Math.sqrt(sfx * sfx + sfy * sfy) || 1; sfx /= l; sfy /= l; l = Math.sqrt(snx * snx + sny * sny) || 1; snx /= l; sny /= l;
    t = frac * 2 - 1; var g0x = kfx + (ffx - kfx) * t, g0y = kfy + (ffy - kfy) * t, g1x = knx + (fnx - knx) * t, g1y = kny + (fny - kny) * t, bx = sfx + snx, by = sfy + sny; if (bx * bx + by * by < 0.2) { bx = 0; by = -1; }
    var hf = (g1x - g0x) * -by + (g1y - g0y) * bx >= 0, kf = (knx - kfx) * -ay + (kny - kfy) * ax >= 0, wk = 0.056 + flare * 0.7, mx, my, bend;
    SKK = true;
    if (hf) { SK[6] = g1x - sny * w; SK[7] = g1y + snx * w; SK[4] = g0x + sfy * w; SK[5] = g0y - sfx * w; } else { SK[6] = g0x - sfy * w; SK[7] = g0y + sfx * w; SK[4] = g1x + sny * w; SK[5] = g1y - snx * w; }
    /* knee points: out along the bisector of thigh and shin; the inside of a bent knee needs more cloth */
    if (kf) { mx = -tny - sny; my = tnx + snx; bend = 1 - (tnx * snx + tny * sny); l = Math.sqrt(mx * mx + my * my) || 1; SK[8] = knx + mx / l * wk * (1 + bend * 0.5); SK[9] = kny + my / l * wk * (1 + bend * 0.5);
      mx = -tfy - sfy; my = tfx + sfx; bend = 1 - (tfx * sfx + tfy * sfy); l = Math.sqrt(mx * mx + my * my) || 1; SK[2] = kfx - mx / l * wk * (1 + bend * 1.3); SK[3] = kfy - my / l * wk * (1 + bend * 1.3); }
    else { mx = -tfy - sfy; my = tfx + sfx; bend = 1 - (tfx * sfx + tfy * sfy); l = Math.sqrt(mx * mx + my * my) || 1; SK[8] = kfx + mx / l * wk * (1 + bend * 0.5); SK[9] = kfy + my / l * wk * (1 + bend * 0.5);
      mx = -tny - sny; my = tnx + snx; bend = 1 - (tnx * snx + tny * sny); l = Math.sqrt(mx * mx + my * my) || 1; SK[2] = knx - mx / l * wk * (1 + bend * 1.3); SK[3] = kny - my / l * wk * (1 + bend * 1.3); }
  }
  if (level) { SK[5] = SK[7] = Math.min(SK[5], SK[7]); }
}
var EFFORT = { haul: 1, push: 1, pump: 1, turn: 1, lever: 1, shovel: 1, dig: 1, pickaxe: 1, hammer: 1, row: 1, scrub: 1, fight: 1, crawl: 1, hang: 1, ladder: 1, cheer: 2, dance: 2, clap: 2, wave: 2, fall: 3, pointUp: 3, point: 3, sleep: 5, lie: 5, lounge: 5, pray: 5, read: 6, write: 6, type: 6, inspect: 6, weld: 6, aim: 6, press: 6, machine: 6, violin: 5, fiddle: 5 };
var ARMBACK = { cheer: 1, wave: 1, strap: 1, hang: 1, pointUp: 1, reach: 1, fall: 1 };
var HEAVY = { crate: 1, sack: 1, barrel: 1, coalbag: 1, bale: 1, shell: 1, plank: 1, pipe: 1, stretcher: 1, ammo: 1, amphora: 1 };
function shOf(co, col) { return col === co.skin ? co._skinS : col === co.top ? co._topS : col === co.bottom ? co._botS : col === co.garmentColor ? co._garS : null; }

/* st: {x,y,facing,pose,t,u,costume,carry,carryHow,prop,propColor,slope,moving,seed,rot,scale,armPose}  */
/* style pass: figures are drawn with exact geometry (pen mode 0: palette remap only); their hand-drawn character is built in below */
/* r6 (people sprites): a safe bounding box of the figure about to be drawn, in metres relative to (st.x, st.y), from the pose joints plus
   allowances for head and hat, clothes, props and loads. XS._figWant = 1: fill XS._figBox while drawing; 2: box only, draw nothing. */
var FB = XS._figBox = [0, 0, 0, 0], REACH = {};
function reach(tbl, k) { var key = (tbl === PROP ? 'p' : 'i') + k, r = REACH[key]; if (r != null) return r; var fn = tbl[k], m = 0.3; if (fn) { var re = /(\d*\.\d+)/g, q, src = String(fn); while ((q = re.exec(src))) { var v = +q[1]; if (v <= 1.6 && v > m) m = v; } } else m = 0.5; return (REACH[key] = Math.min(1.6, m * 1.45 + 0.1)); /* the largest coordinate literal in the drawing function, with room for x + w */ }
function figBox(st, co, Hm, f, prop, carry) {
  var ux = sin(P.lean), uy = cos(P.lean), hx = P.hx, hy = P.hy, sx = hx + ux * TORSO, sy = hy + uy * TORSO, hcx = hx + ux * (NECK + 0.1), hcy = hy + uy * (NECK + 0.1), pad = 0.21, hp = co.child ? 0.46 : 0.4;
  var x0 = Math.min(hx, sx, P.hnx, P.hfx, P.ffx, P.fnx) - pad, x1 = Math.max(hx, sx, P.hnx, P.hfx, P.ffx, P.fnx) + pad, y0 = Math.min(0, hy, sy, P.hny, P.hfy, P.ffy, P.fny) - pad, y1 = Math.max(hy, sy, P.hny, P.hfy, P.ffy, P.fny) + pad, R;
  if (hcx - hp < x0) x0 = hcx - hp; if (hcx + hp > x1) x1 = hcx + hp; if (hcy - hp < y0) y0 = hcy - hp; if (hcy + hp > y1) y1 = hcy + hp;
  if (prop) { R = reach(PROP, prop); if (P.hnx - R < x0) x0 = P.hnx - R; if (P.hnx + R > x1) x1 = P.hnx + R; if (P.hny - R < y0) y0 = P.hny - R; if (P.hny + R > y1) y1 = P.hny + R; }
  if (carry) { R = 0.34 + reach(ITEM, carry); if (sx - R < x0) x0 = sx - R; if (sx + R > x1) x1 = sx + R; if (sy - R < y0) y0 = sy - R; if (sy + R > y1) y1 = sy + R; }
  if (co.shield || co.cape || co.garment === 'cloak') { x0 -= 0.14; x1 += 0.14; }
  if (P.rot || P.oy || P.ox) { var dy0 = y0 - 0.5, dy1 = y1 - 0.5, r = Math.sqrt(Math.max(x0 * x0, x1 * x1) + Math.max(dy0 * dy0, dy1 * dy1)); if (P.rot) { x0 = P.ox - r; x1 = P.ox + r; y0 = 0.5 + P.oy - r; y1 = 0.5 + P.oy + r; } else { x0 += P.ox; x1 += P.ox; y0 += P.oy; y1 += P.oy; } }
  if (f < 0) { var q0 = x0; x0 = -x1; x1 = -q0; }
  FB[0] = x0 * Hm; FB[1] = y0 * Hm; FB[2] = x1 * Hm; FB[3] = y1 * Hm;
}
/* r8 (pose-keyed sprites): everything the picture of the figure about to be drawn depends on, apart from where it stands. XS._figPose: the pose
   joints and angles in device pixels (an angle times the length it swings); XS._figSig: the small states (bend sides, blink, talk, facing, moving)
   as one number; XS._figKey: costume, pose names, props and loads. Two calls that leave the same key and state and poses less than about half a
   pixel apart paint the same picture to within that half pixel. A prop or load whose drawing reads the clock (a flag, a whip, a lamp flame)
   makes the state change every frame. */
var FPO = XS._figPose = new Float64Array(22), FSG = XS._figSig = [0, 0], FKY = XS._figKey = [null, null, null, null, null, null, null, null, null, null, null, null, null, null], TIMED = {};
function timed(tbl, k) { var key = (tbl === PROP ? 'p' : 'i') + k, r = TIMED[key]; if (r != null) return r; var fn = tbl[k]; return (TIMED[key] = fn && /\bg\.t\b|\.time\b|performance|Date/.test(String(fn)) ? 1 : 0); }
function figSig(st, co, hpx, f, prop, carry, how, base, upper, t) {
  var q = hpx, A = FPO;
  A[0] = P.hx * q; A[1] = P.hy * q; A[2] = P.fnx * q; A[3] = P.fny * q; A[4] = P.ffx * q; A[5] = P.ffy * q; A[6] = P.hnx * q; A[7] = P.hny * q; A[8] = P.hfx * q; A[9] = P.hfy * q;
  A[10] = P.ox * q; A[11] = P.oy * q; A[12] = P.rot * q * 0.7; A[13] = P.lean * q * 0.42; A[14] = P.head * q * 0.12; A[15] = (P.footA || 0) * q * 0.1;
  A[16] = P.propA == null ? -1e4 : P.propA * q * 0.5; A[17] = (P.prop2A || 0) * q * 0.5; A[18] = (st.slope || 0) * q * 0.3; A[19] = hpx * 4;
  A[20] = co.cape || co.garment === 'cloak' ? 0.03 * sin(t * 2 + st.seed) * q : 0; A[21] = st.moving ? 0.03 * sin(t * 8) * q : 0; /* a cloak sways; a pigtail swings while its owner walks */
  var shut = P.blink || XS.loop(t + st.seed * 1.37, 3.7) > 0.96, talk = (upper === 'talk' || base === 'talk') && sin(t * 9 + st.seed) > 0;
  var v = (P.kn > 0 ? 1 : 0) | (P.kf > 0 ? 2 : 0) | (P.en > 0 ? 4 : 0) | (P.ef > 0 ? 8 : 0) | (P.two ? 16 : 0) | (shut ? 32 : 0) | (talk ? 64 : 0) | (st.moving ? 128 : 0) | (f > 0 ? 256 : 0) | ((P.propHand | 0) << 9);
  FSG[1] = (prop && timed(PROP, prop)) || (P.prop2 && timed(PROP, P.prop2)) || (carry && timed(ITEM, carry)) || co._timed ? t : 0; FSG[0] = v;
  FKY[0] = st.costume || DEFAULT_COSTUME; FKY[1] = st.pose || 'stand'; FKY[2] = prop || null; FKY[3] = carry || null; FKY[4] = how; FKY[5] = st.propColor || null; FKY[6] = st.carryColor || null; FKY[7] = P.prop2 || null;
  FKY[8] = co.hat; FKY[9] = co.hatColor; FKY[10] = co.garment; FKY[11] = co.garmentColor; FKY[12] = co.top; FKY[13] = co.bottom; /* scenes change these on a live costume (a helmet at general quarters) */
}
function drawPerson(g, st) { var pen = g.ctx, m = pen.mode; if (m > 0 && pen.setMode) { var fl = pen.flat; pen.mode = 0; pen.fwd = true; pen.rec = false; pen.live = true; pen.n = 0; try { drawPerson0(g, st); } finally { pen.mode = m; pen.fwd = m < 2; pen.rec = true; pen.flat = fl; pen.n = 0; pen.na = 0; pen.live = m < 2; } } else drawPerson0(g, st); }
function drawPerson0(g, st) {
  var co = normCostume(st.costume || DEFAULT_COSTUME), Hm = HM * co.build * (st.scale || 1), hpx = Hm * g.px;
  if (hpx < 2.2) return;
  var c = g.ctx;
  if (hpx < 4.5) { c.fillStyle = co.top; c.fillRect(st.x - Hm * 0.07, st.y + Hm * 0.45, Hm * 0.14, Hm * 0.5); c.fillStyle = co.bottom; c.fillRect(st.x - Hm * 0.07, st.y, Hm * 0.14, Hm * 0.45); return; }
  /* pose */
  reset(P);
  var pose = st.pose || 'stand', plus = pose.indexOf('+'), base = plus < 0 ? pose : pose.substr(0, plus), fn = POSES[base] || POSES.stand, t = st.t || 0, u = st.u || 0, upper = base;
  fn(P, t, u, st);
  if (plus >= 0) { var shx = P.hx, shy = P.hy, sl = P.lean, ffx = P.ffx, ffy = P.ffy, fnx = P.fnx, fny = P.fny, rot = P.rot, oy = P.oy, ox = P.ox, fa = P.footA; var s0x = shx + sin(sl) * TORSO, s0y = shy + cos(sl) * TORSO;
    upper = pose.substr(plus + 1); reset(P); (POSES[upper] || POSES.stand)(P, t, u, st); var s1x = P.hx + sin(P.lean) * TORSO, s1y = P.hy + cos(P.lean) * TORSO;
    P.hnx += s0x - s1x; P.hny += s0y - s1y; P.hfx += s0x - s1x; P.hfy += s0y - s1y; P.hx = shx; P.hy = shy; P.lean = sl + (P.lean > 0.2 ? 0.1 : 0); P.ffx = ffx; P.ffy = ffy; P.fnx = fnx; P.fny = fny; P.rot = rot; P.oy = oy; P.ox = ox; P.footA = fa; }
  var old = co._old && !P.rot && P.hy > 0.4; if (old) { P.lean += 0.07; }
  var carry = st.carry, how = null;
  if (carry) { how = st.carryHow || CARRY_HOW[carry] || 'hands'; applyCarry(P, how); }
  var prop = st.prop === undefined ? (P.prop || co.prop) : st.prop; if (carry && how !== 'hang' && !st.prop) prop = how === 'hang' ? prop : (P.two ? null : prop); if (carry) { if (how === 'hands' || how === 'back') prop = null; }
  var f = st.facing < 0 ? -1 : 1, bulk = co.bulk, child = co.child;
  if (XS._figWant) { figBox(st, co, Hm, f, prop, carry); figSig(st, co, hpx, f, prop, carry, how, base, upper, t); if (XS._figWant === 2) return; }
  /* no save/restore per figure (it dominated script cost): transforms are undone exactly in undoFig */
  var px0 = g.px, fl0 = g._flip, xf0 = g._xf, rt0 = !!(P.rot || P.oy || P.ox), ox0 = P.ox, oy0 = P.oy, ro0 = P.rot;
  c.translate(st.x, st.y); c.scale(Hm * f, Hm); g.px = px0 * Hm; g._flip = fl0 * f; g._xf = xf0 + 1;
  if (rt0) { c.translate(P.ox, 0.5 + P.oy); if (P.rot) c.rotate(P.rot); c.translate(0, -0.5); }
  function undoFig() { if (rt0) { c.translate(0, 0.5); if (ro0) c.rotate(-ro0); c.translate(-ox0, -0.5 - oy0); } c.scale(1 / (Hm * f), 1 / Hm); c.translate(-st.x, -st.y); g.px = px0; g._flip = fl0; g._xf = xf0; c.lineCap = 'round'; c.lineJoin = 'round'; }
  /* light from the upper left of the sheet, in the figure's own (flipped, rotated) coordinates */
  LX = -0.7071 * f; LY = 0.7071; if (ro0) { var cr = cos(ro0), sr = sin(ro0), tlx = LX * cr + LY * sr; LY = -LX * sr + LY * cr; LX = tlx; }
  var hx = P.hx, hy = P.hy, ux = sin(P.lean), uy = cos(P.lean), sx = hx + ux * TORSO, sy = hy + uy * TORSO, nx = hx + ux * NECK, ny = hy + uy * NECK;
  var ha = P.lean * 0.5 + P.head + (old ? 0.14 : 0), hr = HEADR * (child ? 1.3 : 1), hcx = nx + sin(ha) * (hr + 0.012), hcy = ny + cos(ha) * (hr + 0.012);
  var gar = co.garment, long = LONG[gar];
  var torsoCol = (gar === 'toga' || gar === 'robe' || gar === 'dress' || gar === 'spacesuit' || gar === 'tunic' || gar === 'longcoat' || gar === 'cloak') ? (gar === 'cloak' ? co.top : co.garmentColor) : (gar === 'nude-modest' || gar === 'towel' ? co.skin : co.top);
  /* ---- small LOD: a gestural silhouette (legs, a tapered body, a head with its hair or hat), inked on the shadow side only ---- */
  if (hpx < XS.capsuleBelow) {
    c.lineCap = 'round'; var wL = 0.085, o1 = 0.6 / g.px, ex = -LX * o1 * 1.2, ey = -LY * o1 * 1.2, tw = 0.1 * bulk * (1 + 0.12 * co._girth), qx = uy, qy = -ux;
    var legCol = co.legs === 'bare' ? co.skin : co.bottom, skirt = long && hy > 0.4, f0x = P.ffx, f0y = P.ffy + 0.03, f1x = P.fnx, f1y = P.fny + 0.03;
    c.beginPath(); c.moveTo(f0x + ex, f0y + ey); c.lineTo(hx + ex, hy + ey); c.lineTo(f1x + ex, f1y + ey); c.strokeStyle = INK; c.lineWidth = wL + o1; c.stroke();
    c.beginPath(); c.moveTo(hx - qx * tw * 0.8 + ex, hy - qy * tw * 0.8 + ey); c.lineTo(hx + qx * tw * 0.8 + ex, hy + qy * tw * 0.8 + ey); c.lineTo(sx + qx * tw * 1.05 + ex, sy + qy * tw * 1.05 + ey); c.lineTo(nx + ex, ny + 0.02 + ey); c.lineTo(sx - qx * tw * 1.1 + ex, sy - qy * tw * 1.1 + ey); c.closePath();
    c.moveTo(hcx + ex + hr * 1.15, hcy + ey); c.arc(hcx + ex, hcy + ey, hr * 1.15 + o1 * 0.4, 0, TAU); c.fillStyle = INK; c.lineWidth = o1 * 1.4; c.lineJoin = 'round'; c.fill(); c.stroke();
    if (skirt) { var sx0 = Math.min(f0x, f1x, hx) - 0.07, sx1 = Math.max(f0x, f1x, hx) + 0.07, syb = Math.min(f0y, f1y) + 0.04; c.beginPath(); c.moveTo(f0x, f0y); c.lineTo(f0x, f0y + 0.06); c.moveTo(f1x, f1y); c.lineTo(f1x, f1y + 0.06); c.strokeStyle = co.shoes === 'none' ? co.skin : co.shoes; c.lineWidth = wL * 0.8; c.stroke();
      c.beginPath(); c.moveTo(hx - tw * 0.8, hy + 0.04); c.lineTo(hx + tw * 0.8, hy + 0.04); c.lineTo(sx1, syb); c.lineTo(sx0, syb); c.closePath(); c.fillStyle = co.garmentColor; c.fill(); }
    else { seg(c, hx, hy, f0x, f0y, wL, co.legs === 'bare' ? co._skin2 : co._bot2); seg(c, hx, hy, f1x, f1y, wL, legCol); }
    if (hpx > 9 && (P.hny > sy - 0.1 || P.hnx > sx + 0.15)) { seg(c, sx, sy, P.hnx, P.hny, 0.055, co.sleeves === 'none' ? co.skin : torsoCol); }
    c.beginPath(); c.moveTo(hx - qx * tw * 0.8, hy - qy * tw * 0.8); c.lineTo(hx + qx * tw * 0.8, hy + qy * tw * 0.8); c.lineTo(sx + qx * tw * 1.05, sy + qy * tw * 1.05); c.lineTo(nx, ny + 0.02); c.lineTo(sx - qx * tw * 1.1, sy - qy * tw * 1.1); c.closePath(); c.fillStyle = torsoCol; c.fill();
    if (hpx > 8) { if (gar === 'hivis') { c.beginPath(); c.moveTo(hx - qx * tw * 0.8 + ux * 0.09, hy - qy * tw * 0.8 + uy * 0.09); c.lineTo(hx + qx * tw * 0.85 + ux * 0.09, hy + qy * tw * 0.85 + uy * 0.09); c.lineTo(sx + qx * tw - ux * 0.05, sy + qy * tw - uy * 0.05); c.lineTo(sx - qx * tw - ux * 0.05, sy - qy * tw - uy * 0.05); c.closePath(); c.fillStyle = co.garmentColor; c.fill(); }
      else if ((gar === 'none' || gar === 'apron' || gar === 'overalls') && co.legs !== 'bare' && hy > 0.2) { c.beginPath(); c.moveTo(hx - qx * tw * 0.8, hy - qy * tw * 0.8); c.lineTo(hx + qx * tw * 0.8, hy + qy * tw * 0.8); c.lineTo(hx + qx * tw * 0.84 + ux * 0.05, hy + qy * tw * 0.84 + uy * 0.05); c.lineTo(hx - qx * tw * 0.84 + ux * 0.05, hy - qy * tw * 0.84 + uy * 0.05); c.closePath(); c.fillStyle = co.bottom; c.fill(); } }
    c.beginPath(); c.arc(hcx, hcy, hr * 1.15, 0, TAU); c.fillStyle = co.hat === 'spacehelmet' ? '#f4f1e8' : co.skin; c.fill();
    if (co.hat !== 'none' && co.hat !== 'spacehelmet' && co.hat !== 'headset' && co.hat !== 'goggles') { c.beginPath(); c.arc(hcx, hcy, hr * 1.2, ha * -1 + 0.2, PI - 0.2 - ha); c.fillStyle = co.hatColor; c.fill(); if (BIGHAT[co.hat]) { c.fillRect(hcx - hr * 1.7, hcy + hr * 0.3, hr * 3.4, hr * 0.5); } if (TALLHAT[co.hat]) c.fillRect(hcx - hr * 0.9, hcy + hr * 0.4, hr * 1.8, hr * 1.7); }
    else if (co.hairStyle !== 'bald' && co.hat === 'none') { c.beginPath(); c.arc(hcx, hcy, hr * 1.2, 0.55 - ha, PI + 0.75 - ha); c.fillStyle = co.hair; c.fill(); }
    if (carry && hpx > 8) { var cp = carryPos(how, sx, sy); c.fillStyle = INK; c.fillRect(cp[0] - 0.11, cp[1] - 0.03, 0.22, 0.19); c.fillStyle = st.carryColor || M.pine.base; c.fillRect(cp[0] - 0.09, cp[1] - 0.01, 0.18, 0.15); }
    else if (prop && hpx > 10 && PROP[prop] && (VERTICAL[prop] || P.two)) { var pa0 = propAngle(prop, st); c.beginPath(); c.moveTo(P.hnx - cos(pa0) * 0.25, P.hny - sin(pa0) * 0.25); c.lineTo(P.hnx + cos(pa0) * 0.5, P.hny + sin(pa0) * 0.5); c.strokeStyle = INK; c.lineWidth = 1 / g.px; c.stroke(); }
    undoFig(); return;
  }
  /* ---- full figure ---- */
  var styled = !!XS.style.people, ol = Math.min(1.0, 0.5 + hpx / 260) / g.px, big = hpx > 36 && styled, big2 = hpx > 110 && styled, jb = ((st.seed | 0) * 37 + co._h) & 255;
  OL = ol; JA = styled ? 0.0075 : 0; SHON = big; SMALL = hpx < 56;
  var gir = co._girth, lb = (0.6 + 0.4 * bulk) * (1 + 0.1 * gir), B = bulk * (1 + (gir > 0 ? 0.1 : 0.12) * gir), belly = gir > 0 ? 0.042 * gir * bulk : 0;
  var armsSkin = co.sleeves === 'none', legSkin = co.legs === 'bare', suit = gar === 'spacesuit', qx2 = uy, qy2 = -ux;
  c.lineCap = 'round'; c.lineJoin = 'round';
  // joints
  IKMAX = 0.012; ik(sx - 0.012, sy, P.hfx, P.hfy, L_UA, L_FA, P.ef); var efx = JX, efy = JY, hfx = EX, hfy = EY;
  ik(sx + 0.012, sy, P.hnx, P.hny, L_UA, L_FA, P.en); var enx = JX, eny = JY, hnx = EX, hny = EY; IKMAX = 0.002;
  ik(hx - 0.01, hy, P.ffx, P.ffy + 0.035, L_TH, L_SH, P.kf); var kfx = JX, kfy = JY, ffx = EX, ffy = EY;
  ik(hx + 0.01, hy, P.fnx, P.fny + 0.035, L_TH, L_SH, P.kn); var knx = JX, kny = JY, fnx = EX, fny = EY;
  var nac = armsSkin || torsoCol === co.skin ? co.skin : (gar === 'toga' || gar === 'robe' || gar === 'dress' || suit || gar === 'longcoat' || gar === 'tunic' ? co.garmentColor : co.top), fac = nac === co.skin ? co._skin2 : nac === co.top ? co._top2 : co._gar2;
  var wfA = lb * (suit ? 1.25 : 1), bare = co.shoes === 'none' || co.barefoot, hsc = (child ? 1.15 : 1) * (suit ? 1.2 : 1);
  if (!rt0 && big && base !== 'ride' && base !== 'ladder' && (P.ffy < 0.05 || P.fny < 0.05)) { /* a soft wash shadow on the floor, cast away from the light */ var shx0 = Math.min(P.ffx, P.fnx, hy < 0.3 ? hx - 0.08 : 1), shx1 = Math.max(P.ffx, P.fnx, hy < 0.3 ? hx + 0.05 : -1); c.beginPath(); c.ellipse((shx0 + shx1) * 0.5 + 0.035 * f, -0.004, (shx1 - shx0) * 0.5 + 0.12, 0.02, 0, 0, TAU); c.fillStyle = 'rgba(58,44,72,0.16)'; c.fill(); }
  // cape / pack behind
  if (gar === 'cloak' || co.cape) { var cc = co.cape || co.garmentColor, sway = 0.03 * sin(t * 2 + st.seed), mv = st.moving ? 0.06 : 0; b0(jb + 3); bq(sx + 0.03, sy + 0.035); bq(sx - 0.1, sy + 0.02); bq(hx - 0.17 - sway * 0.5, hy + 0.02); bs(hx - 0.17 - mv - sway, 0.12); bs(hx + 0.035, 0.14); bq(hx + 0.05, hy); shape(c, XS.col.shade(cc, -0.15), null, 0); }
  if (co.pack) { var pk = co.pack === true ? '#6b6f55' : co.pack; g.push(); c.translate(hx, hy); c.rotate(-P.lean); if (suit) g.rrect(-0.22, 0.02, 0.14, 0.34, 0.03, { fill: co.packColor || '#e8e6dd', stroke: INK, lwWorld: ol }); else if (pk === 'quiver') { g.rect(-0.16, 0.08, 0.05, 0.3, { fill: M.leather.base, stroke: INK, lwWorld: ol }); } else if (pk === 'tank') { g.rrect(-0.2, 0.05, 0.09, 0.3, 0.04, { fill: co.packColor || M.yellow.base, stroke: INK, lwWorld: ol }); } else g.rrect(-0.21, 0.06, 0.13, 0.25, 0.04, { fill: co.packColor || (typeof pk === 'string' && pk[0] === '#' ? pk : '#6b6f55'), stroke: INK, lwWorld: ol }); g.pop(); }
  if (carry && how === 'back') drawItem(g, carry, sx - 0.17, sy - 0.14, st.carryColor);
  // FAR arm
  arm(c, sx - 0.012, sy, efx, efy, hfx, hfy, co, fac, co._skin2, null, null, wfA, jb + 11);
  hand(c, efx, efy, hfx, hfy, suit ? co._top2 : co._skin2, false, jb + 29, hsc);
  // FAR leg
  leg(c, hx - 0.01, hy, kfx, kfy, ffx, ffy, co, co._bot2, co._skin2, null, null, lb, jb + 41);
  if (co.boots && hpx > 30) { b0(jb + 47); taper(ffx, ffy, (kfx + ffx) / 2, (kfy + ffy) / 2, 0.04 * lb, 0.05 * lb); shape(c, co._shoe2, null, 0); }
  foot(c, ffx, ffy, P.footA, bare ? co._skin2 : co._shoe2, bare, jb + 53);
  var pa = null; if (prop && PROP[prop]) { pa = propAngle(prop, st); }
  if (co.shield || prop === 'shield') { var shc = co.shieldColor || M.red.base; if (co.shield === 'round') g.ellipse(hfx + 0.02, hfy + 0.03, 0.09, 0.16, { fill: shc, stroke: INK, lwWorld: ol }); else g.rrect(hfx - 0.05, hfy - 0.2, 0.13, 0.42, 0.03, { fill: shc, stroke: INK, lwWorld: ol }); if (hpx > 60) g.circle(hfx + 0.015, hfy + 0.02, 0.025, { fill: M.brass.base }); }
  // NEAR leg
  leg(c, hx + 0.01, hy, knx, kny, fnx, fny, co, co.bottom, co.skin, big2 ? co._botS : null, big2 ? co._skinS : null, lb, jb + 67);
  if (co.boots && hpx > 30) { b0(jb + 73); taper(fnx, fny, (knx + fnx) / 2, (kny + fny) / 2, 0.04 * lb, 0.05 * lb); shape(c, co.shoes, null, 0); }
  foot(c, fnx, fny, P.footA, bare ? co.skin : co.shoes, bare, jb + 79);
  // torso
  var bd = clamp(P.lean, -0.5, 1.2) * 0.03, dress = gar === 'dress', tuck = !(long || SHORTSK[gar]) || gar === 'apron' || gar === 'kilt' || gar === 'skirt';
  TB = B; TBE = belly; THX = hx; THY = hy; TUX = ux; TUY = uy;
  b0(jb + 97);
  if (tuck && !suit) { tps(0.012, -0.076 * B); tps(0.012, 0.068 * B + belly * 0.5); } else { tpt(-0.035, -0.078 * B); tpt(-0.045, 0.05 * B); }
  var nude = torsoCol === co.skin;
  tpt(0.075, (dress || nude ? 0.072 : 0.088) * B + belly - bd); tpt(0.215, (dress ? 0.108 : nude ? 0.106 : 0.102) * B + belly * 0.3 - bd * 0.4); tpt(0.31, 0.062 * B); tpt(0.345, 0.014); tpt(0.345, -0.048);
  tpt(0.275, -0.098 * B - (old ? 0.022 : 0) - bd * 0.5); tpt(0.1, (dress || nude ? -0.066 : -0.083) * B - bd);
  shape(c, torsoCol, shOf(co, torsoCol), 0.05 * B);
  if (torsoCol === co.skin && hpx > 60) { /* bare chest: a line under the chest, the hollow of the back */ c.beginPath(); c.moveTo(hx + ux * 0.2 + qx2 * tfr(0.2) * 0.9, hy + uy * 0.2 + qy2 * tfr(0.2) * 0.9); c.quadraticCurveTo(hx + ux * 0.185 + qx2 * 0.05, hy + uy * 0.185 + qy2 * 0.05, hx + ux * 0.2 + qx2 * 0.02, hy + uy * 0.2 + qy2 * 0.02); c.moveTo(hx + ux * 0.09 + qx2 * (tfr(0.09) - 0.02), hy + uy * 0.09 + qy2 * (tfr(0.09) - 0.02)); c.lineTo(hx + ux * 0.085 + qx2 * (tfr(0.09) - 0.032), hy + uy * 0.085 + qy2 * (tfr(0.09) - 0.032)); c.strokeStyle = co._skin2; c.lineWidth = ol * 1.1; c.stroke(); }
  // skirts, robes, coat tails (after the body, so the waist is a seam and not an outline)
  if ((long || SHORTSK[gar]) && gar !== 'apron') {
    var gc = gar === 'towel' || gar === 'nude-modest' ? (co.garmentColor === co.top ? '#f4f1e8' : co.garmentColor) : co.garmentColor, gcs = gc === co.garmentColor ? co._garS : null, gc2 = gc === co.garmentColor ? co._gar2 : '#b9b2a0', done = false;
    SK[0] = hx + ux * 0.03 - qx2 * 0.082 * B; SK[1] = hy + uy * 0.03 - qy2 * 0.082 * B; SK[10] = hx + ux * 0.03 + qx2 * (0.077 * B + belly * 0.7); SK[11] = hy + uy * 0.03 + qy2 * (0.077 * B + belly * 0.7);
    if (gar === 'longcoat') {
      if (hy < 0.4) {   /* r3: low poses (kneel, crouch, sit): the coat drapes over the forward thigh and hangs behind, not a box over the legs */
        var fk = knx > kfx, kX = fk ? knx : kfx, kY = fk ? kny : kfy, hemY = Math.max(0.025, hy - 0.22);
        c.beginPath(); c.moveTo(hx - 0.085 * bulk + ux * 0.08, hy + uy * 0.08); c.lineTo(hx + 0.085 * bulk + ux * 0.08, hy + uy * 0.08 - 0.01);
        c.lineTo(kX + 0.045, kY + 0.035); c.lineTo(kX + 0.035, kY - 0.05); c.quadraticCurveTo(hx + 0.05, Math.min(kY - 0.07, hy - 0.04), hx - 0.02, Math.max(hemY, Math.min(kY - 0.12, hy - 0.1)));
        c.lineTo(hx - 0.13, hemY); c.quadraticCurveTo(hx - 0.13, hy - 0.05, hx - 0.1 * bulk, hy + 0.03); c.closePath(); c.fillStyle = gc; c.strokeStyle = INK; c.lineWidth = ol; c.fill(); c.stroke();
        if (hpx > 40) { c.beginPath(); c.moveTo(hx + 0.02, hy + 0.02); c.quadraticCurveTo((hx + kX) / 2 + 0.02, (hy + kY) / 2 + 0.01, kX + 0.01, kY + 0.0); c.strokeStyle = co._gar2; c.lineWidth = ol * 0.9; c.stroke(); }
        done = true;
      } else { var cy = Math.min(Math.min(kfy, kny) - 0.02, hy - 0.12), swg = st.moving ? 0.02 * sin(TAU * u) : 0; SKK = false; SK[4] = hx - 0.115 - swg - ux * 0.05; SK[5] = cy - 0.012; SK[6] = hx + 0.012 - swg; SK[7] = cy - 0.03; SK[10] -= qx2 * 0.025; SK[11] -= qy2 * 0.025; }
    } else skirtPts(gar === 'toga' ? 0.86 : gar === 'robe' || dress ? 0.94 : gar === 'towel' ? 0.4 : gar === 'nude-modest' ? 0.24 : 0.45, dress ? 0.04 : gar === 'robe' ? 0.012 : gar === 'toga' ? 0.0 : gar === 'towel' ? 0.02 : 0.012, hx, kfx, kfy, ffx, ffy, knx, kny, fnx, fny, hy, hy > 0.4);
    if (!done) {
      var dd = ol * 0.5; skTrace(c, -LX * dd, -LY * dd, true); c.strokeStyle = INK; c.lineWidth = ol * 1.7; c.stroke();
      skTrace(c, 0, 0, false); c.fillStyle = gc; c.fill();
      if (big && gcs) { /* shadow tone down the side away from the light */ var si = LX < 0 ? 6 : 4, so = LX < 0 ? -1 : 1, wi = LX < 0 ? 10 : 0, sw2 = 0.035 + (SK[6] - SK[4]) * 0.12;
        var ki = LX < 0 ? 8 : 2; c.beginPath(); c.moveTo(SK[wi], SK[wi + 1]); if (SKK) c.arcTo(SK[ki], SK[ki + 1], SK[si], SK[si + 1], 0.06); c.lineTo(SK[si], SK[si + 1]); c.lineTo(SK[si] + so * sw2, SK[si + 1] - 0.004); if (SKK) c.lineTo(SK[ki] + so * sw2 * 1.1, SK[ki + 1] - sw2 * 0.9 * (SK[ki + 1] > SK[wi + 1] - 0.08 ? 1 : 0)); c.lineTo(SK[wi] + so * sw2 * 0.4, SK[wi + 1]); c.closePath(); c.fillStyle = gcs; c.fill(); }
      if (hpx > 30) { /* folds from the waist to the hem */ c.beginPath(); for (var fi = 0; fi < (hpx > 60 && (long || dress) ? 3 : 2); fi++) { var ft = fi === 0 ? 0.6 : fi === 1 ? 0.3 : 0.82, wxx = SK[0] + (SK[10] - SK[0]) * ft, wyy = SK[1] + (SK[11] - SK[1]) * ft, hxx = SK[4] + (SK[6] - SK[4]) * (ft + JT[(jb + fi * 31) & 255] * 0.05), hyy = SK[5] + (SK[7] - SK[5]) * ft;
          c.moveTo(wxx + (hxx - wxx) * 0.22, wyy + (hyy - wyy) * 0.22); if (SKK) c.quadraticCurveTo(SK[2] + (SK[8] - SK[2]) * ft, SK[3] + (SK[9] - SK[3]) * ft, hxx, hyy + 0.012); else c.lineTo(hxx, hyy + 0.01); }
        c.strokeStyle = gc2; c.lineWidth = ol * 0.9; c.stroke(); }
      if (co.trim && gar !== 'toga' && hpx > 30) { c.lineCap = 'butt'; seg(c, SK[4] + 0.008, SK[5] + 0.018, SK[6] - 0.008, SK[7] + 0.018, 0.02, co.trim); c.lineCap = 'round'; }
    }
  }
  if (hpx > 26) {
    var px = uy, py = -ux, wT = 0.15 * B; // px,py = forward normal
    if (gar === 'armor' && legSkin && hpx > 30) { /* strips of the skirt under a cuirass */ skirtPts(0.36, 0.012, hx, kfx, kfy, ffx, ffy, knx, kny, fnx, fny, hy, hy > 0.4); SK[0] = hx + ux * 0.03 - px * 0.07 * B; SK[1] = hy + uy * 0.03 - py * 0.07 * B; SK[10] = hx + ux * 0.03 + px * 0.066 * B; SK[11] = hy + uy * 0.03 + py * 0.066 * B; skTrace(c, 0, 0, false); c.fillStyle = co.top; c.strokeStyle = INK; c.lineWidth = ol; c.fill(); c.stroke(); if (hpx > 50) { c.beginPath(); for (var pi = 1; pi < 4; pi++) { c.moveTo(SK[0] + (SK[10] - SK[0]) * pi / 4, SK[1] + (SK[11] - SK[1]) * pi / 4); c.lineTo(SK[4] + (SK[6] - SK[4]) * pi / 4, SK[5] + (SK[7] - SK[5]) * pi / 4); } c.lineWidth = ol * 0.6; c.stroke(); } }
    if (gar === 'overalls') { c.beginPath(); band(c, 0.012, 0.19, -0.97, 0.97); c.fillStyle = co.bottom; c.fill(); seg(c, hx + ux * 0.19 + px * 0.03, hy + uy * 0.19 + py * 0.03, sx + px * 0.035, sy + py * 0.035 + 0.01, 0.022, co.bottom); }
    if (gar === 'hivis') { c.beginPath(); band(c, 0.05, 0.285, -0.96, 0.96); c.fillStyle = co.garmentColor; c.fill(); c.beginPath(); band(c, 0.105, 0.13, -0.96, 0.96); band(c, 0.195, 0.22, -0.96, 0.96); c.fillStyle = '#eef2f2'; c.fill(); }
    if (gar === 'armor') { c.beginPath(); band(c, 0.03, 0.3, -0.97, 0.97); c.fillStyle = co.garmentColor; c.fill(); if (big) { c.beginPath(); if (LX < 0) band(c, 0.03, 0.3, 0.45, 0.97); else band(c, 0.03, 0.3, -0.97, -0.45); c.fillStyle = co._garS; c.fill(); } if (hpx > 44) { c.beginPath(); for (var bi = 0; bi < 4; bi++) { var bu = 0.075 + bi * 0.058; c.moveTo(hx + ux * bu - px * tbk(bu) * 0.97, hy + uy * bu - py * tbk(bu) * 0.97); c.lineTo(hx + ux * bu + px * tfr(bu) * 0.97, hy + uy * bu + py * tfr(bu) * 0.97); } c.strokeStyle = INK; c.lineWidth = ol * 0.7; c.stroke(); } }
    if (gar === 'apron') { c.beginPath(); band(c, 0.02, 0.235, 0.12, 0.98); c.fillStyle = co.garmentColor; c.fill();
      b0(jb + 131); bs(hx + ux * 0.03 - px * 0.01, hy + uy * 0.03 - py * 0.01); bs(hx + ux * 0.03 + px * (0.072 * B + belly * 0.6), hy + uy * 0.03 + py * (0.072 * B + belly * 0.6)); bq(knx + 0.062, kny + 0.03); bs(knx + 0.05, kny - 0.035); bs(knx - 0.04, kny - 0.03); shape(c, co.garmentColor, big ? co._garS : null, 0.03);
      if (hpx > 40) { c.beginPath(); c.moveTo(hx + ux * 0.04 - px * tbk(0.04), hy + uy * 0.04 - py * tbk(0.04)); c.lineTo(hx + ux * 0.035 + px * 0.01, hy + uy * 0.035 + py * 0.01); c.moveTo(hx + ux * 0.235 + px * tfr(0.235) * 0.5, hy + uy * 0.235 + py * tfr(0.235) * 0.5); c.lineTo(sx - px * 0.01, sy + 0.02); c.strokeStyle = co._gar2; c.lineWidth = ol * 1.4; c.stroke(); } }
    if (gar === 'toga') { /* the cloth crosses the chest from the far shoulder and its folds swing round to the hip */ c.beginPath(); c.moveTo(sx - px * 0.05 + ux * 0.0, sy - py * 0.05 - 0.01); c.quadraticCurveTo(hx + ux * 0.2 + px * 0.05, hy + uy * 0.2 + py * 0.05, hx + ux * 0.05 + px * tfr(0.05) * 0.95, hy + uy * 0.05 + py * tfr(0.05) * 0.95);
      if (co.trim) { c.strokeStyle = co.trim; c.lineWidth = 0.022; c.stroke(); c.beginPath(); }
      c.moveTo(sx + px * 0.01, sy - py * 0.01 - 0.03); c.quadraticCurveTo(hx + ux * 0.16 + px * 0.07, hy + uy * 0.16 + py * 0.07, hx + ux * 0.0 + px * 0.03, hy - 0.02); if (hpx > 50) { c.moveTo(sx - px * 0.06, sy - py * 0.06 - 0.05); c.quadraticCurveTo(hx + ux * 0.14 - px * 0.02, hy + uy * 0.14 - py * 0.02, hx - px * 0.02 + 0.01, hy - 0.1); }
      c.strokeStyle = co._gar2; c.lineWidth = ol * 1.0; c.stroke(); }
    if (co.belt) { c.beginPath(); band(c, 0.03, 0.058, -1, 1.02); c.fillStyle = co.belt; c.fill(); if (hpx > 60) { c.beginPath(); band(c, 0.026, 0.062, 0.55, 0.85); c.fillStyle = M.brass.base; c.fill(); } }
    else if (tuck && !suit && hpx > 44 && gar !== 'overalls' && gar !== 'apron') { /* waistband */ c.beginPath(); c.moveTo(hx + ux * 0.0 - px * tbk(0) * 0.9, hy - py * tbk(0) * 0.9 - uy * 0.0); c.lineTo(hx + px * tfr(0) * 0.9, hy + py * tfr(0) * 0.9); c.strokeStyle = INK; c.lineWidth = ol * 0.5; c.globalAlpha *= 0.6; c.stroke(); c.globalAlpha /= 0.6; }
    if (co.sash) { seg(c, hx - px * tbk(0.05) * 0.8 + ux * 0.05, hy + uy * 0.05 - py * tbk(0.05) * 0.8, sx + px * 0.035, sy + py * 0.035 - 0.03, 0.03, co.sash); }
    if (co.stripe && hpx > 30) { c.beginPath(); for (var si2 = 0; si2 < 4; si2++) { var su = 0.07 + si2 * 0.058; band(c, su, su + 0.02, -0.95, 0.95); } c.fillStyle = co.stripe; c.fill(); }
    if (co.tabard && hpx > 30) { c.beginPath(); band(c, 0.06, 0.235, -0.15, 0.8); c.fillStyle = co.tabard; c.fill(); }
    if (co.crossbelts && hpx > 34) { c.lineCap = 'butt'; seg(c, hx - px * tbk(0.05) * 0.85 + ux * 0.05, hy - py * tbk(0.05) * 0.85 + uy * 0.05, sx + px * 0.03, sy + py * 0.03 - 0.02, 0.02, co.crossbelts); seg(c, hx + px * tfr(0.05) * 0.85 + ux * 0.05, hy + py * tfr(0.05) * 0.85 + uy * 0.05, sx - px * 0.04, sy - py * 0.04 - 0.02, 0.02, co.crossbelts); c.lineCap = 'round'; }
    if (co.buttons && hpx > 44) { var bcol = co.buttons === true ? M.gold.base : co.buttons; c.beginPath(); for (var bj = 0; bj < 3; bj++) { var bv = 0.1 + bj * 0.065, bw = tfr(bv) - 0.028; c.moveTo(hx + ux * bv + px * bw + 0.009, hy + uy * bv + py * bw); c.arc(hx + ux * bv + px * bw, hy + uy * bv + py * bw, 0.009, 0, TAU); } c.fillStyle = bcol; c.fill(); }
    if (gar === 'longcoat' && hpx > 50) { /* lapel and the front edge of the coat */ c.beginPath(); c.moveTo(sx + px * 0.045, sy + py * 0.045 - 0.01); c.lineTo(hx + ux * 0.2 + px * tfr(0.2) * 0.5, hy + uy * 0.2 + py * tfr(0.2) * 0.5); c.lineTo(hx + ux * 0.04 + px * tfr(0.04) * 0.75, hy + uy * 0.04 + py * tfr(0.04) * 0.75); c.strokeStyle = INK; c.lineWidth = ol * 0.6; c.globalAlpha *= 0.6; c.stroke(); c.globalAlpha /= 0.6; }
    if (co.collar && hpx > 34) { seg(c, sx + px * 0.02 - ux * 0.005, sy + py * 0.02 + 0.012, sx + px * 0.06 - ux * 0.03, sy + py * 0.06 - 0.022, 0.02, co.collar); }
    if (co.epaulettes && hpx > 34) { c.beginPath(); c.arc(sx - 0.0, sy + 0.03, 0.028, 0, TAU); c.fillStyle = M.gold.base; c.fill(); }
  }
  var armBack = (ARMBACK[upper] && !carry && P.hny > sy + 0.1) || how === 'shoulder' || how === 'head';
  if (armBack) { arm(c, sx + 0.012, sy, enx, eny, hnx, hny, co, nac, co.skin, null, null, wfA, jb + 211); hand(c, enx, eny, hnx, hny, suit ? co.top : co.skin, hpx > 46, jb + 229, hsc); }
  // neck
  var hat = co.hat, hatFn = HAT[hat], hs = co.hairStyle, hc = co.hair, covers = hat === 'spacehelmet' || hat === 'greathelm' || hat === 'divinghelmet';
  if (!suit && !covers) { var nw = 0.05 + 0.012 * (gir > 0 ? gir : 0), n0x = nx - ux * 0.035, n0y = ny - uy * 0.035, n1x = hcx - sin(ha) * hr * 0.35, n1y = hcy - cos(ha) * hr * 0.35, dn = ol * 0.5; c.lineCap = 'butt';
    c.beginPath(); c.moveTo(n0x - LX * dn, n0y - LY * dn); c.lineTo(n1x - LX * dn, n1y - LY * dn); c.strokeStyle = INK; c.lineWidth = nw + ol * 1.5; c.stroke();
    c.beginPath(); c.moveTo(n0x, n0y); c.lineTo(n1x, n1y); c.strokeStyle = big ? co._skinS : co.skin; c.lineWidth = nw; c.stroke(); c.lineCap = 'round'; }
  // head: drawn in units of the head radius, facing +x
  var hrot = -ha * 0.6 - P.head * 0.4, lxs = LX, lys = LY, chh = cos(hrot), shh = sin(hrot), pxh = g.px, hp = hr * pxh, jas = JA;
  c.translate(hcx, hcy); c.rotate(hrot); c.scale(hr, hr); g.px = hp; LX = lxs * chh + lys * shh; LY = -lxs * shh + lys * chh; OL = ol / hr; JA = jas / hr * 0.7;
  var oh = OL, expr = EFFORT[upper] || 0; if (carry && HEAVY[carry] && !expr) expr = 1;
  if (!covers) {
    var nz = child ? 0.06 : 0.1 + 0.24 * co._nose, hv = co._hv, tail = hs === 'ponytail' || hs === 'queue', backh = hs === 'long' || hs === 'bun' || tail;
    if (hs === 'long') { b0(jb + 151); bq(-0.2, 0.95); bq(-1.2, 0.6); bq(-1.42, -0.6); bq(-1.3 - 0.1 * hv, -1.75); bq(-0.7, -1.8); bq(-0.3, -0.9); shape(c, hc, big ? co._hairS : null, 0.3); }
    else if (tail) { var tw2 = st.moving ? 0.3 * sin(t * 8) : 0, ty = hs === 'queue' ? -1.75 : -1.3; c.beginPath(); c.moveTo(-0.85, 0.1); c.quadraticCurveTo(-1.65, -0.25 + tw2, -1.32, ty); c.strokeStyle = INK; c.lineWidth = 0.34 + oh * 1.6; c.stroke(); c.strokeStyle = hc; c.lineWidth = 0.34; c.stroke(); }
    else if (hs === 'bun') { c.beginPath(); c.arc(-1.02, 0.5, 0.42, 0, TAU); c.fillStyle = hc; c.fill(); c.strokeStyle = INK; c.lineWidth = oh; c.stroke(); }
    /* skull and profile */
    b0(jb + 163); bq(-0.98, 0.06); bq(-0.72, 0.8); bq(0.0, 1.07); bq(0.66, 0.82); bq(0.99, 0.32); bq(0.97, 0.04); bq(1.14 + nz, -0.2); bq(0.97, -0.36); bq(1.02, -0.58); bq(0.82 + 0.1 * co._chin, -0.97); bq(0.22, -1.03); bq(-0.45, -0.8); bq(-0.9, -0.45);
    SHON = hpx > 30 && styled; shape(c, co.skin, co._skinS, 0.42); SHON = big;
    if (hpx > 42 && !co.beard) { c.beginPath(); c.arc(0.34, -0.24, 0.22, 0, TAU); c.fillStyle = 'rgba(205,96,72,0.24)'; c.fill(); }
    if (hs !== 'bald') {
      b0(jb + 181);
      if (hs === 'curly' || hs === 'afro') { var r1 = hs === 'afro' ? 1.42 : 1.2, r2 = hs === 'afro' ? 1.26 : 1.03, an; for (var ci = 0; ci < 9; ci++) { an = 0.42 + ci * 0.44; var rr = ci & 1 ? r2 : r1; bq(rr * cos(an), rr * sin(an)); } bq(-0.5, -0.38); bq(-0.3, 0.2); bq(0.3, 0.42); }
      else { var back = backh ? 0.16 : 0, rec = old ? 0.3 : 0;
        if (hv < 0.3 && !backh && !old) bq(1.04, 0.6); else bq(0.9 - back - rec, 0.44 + rec * 0.9);
        bq(0.56 - rec * 0.6, 1.0); bq(-0.1, 1.14); bq(-0.76, 0.88); bq(-1.08, 0.24); bq(-1.0, -0.44 - (hv > 0.75 ? 0.2 : 0)); bq(-0.6, -0.54); bq(-0.42, -0.06); bq(-0.2, 0.34); bq(0.2 - rec, 0.32 + rec); if (!rec) bq(0.52 - back, 0.5); }
      shape(c, hc, big ? co._hairS : null, 0.3);
    }
    if (co.beard) { b0(jb + 201); bq(-0.22, 0.02); bq(-0.34, -0.62); bq(0.1, -1.16); if (co.beard === 'long') { bq(0.5, -1.9); bq(1.0, -1.25); } else bq(0.8, -1.14); bq(1.03, -0.72); bq(0.74, -0.44); bq(0.25, -0.4); shape(c, co.beardColor || hc, null, 0); }
    if (co.moustache && hpx > 40) { c.beginPath(); c.moveTo(0.66, -0.4); c.quadraticCurveTo(0.9, -0.36, 1.06, -0.5); c.strokeStyle = co.beardColor || hc; c.lineWidth = 0.17; c.stroke(); }
    if (hpx > 34) {
      /* expression: 1 effort, 2 laughing, 3 shouting, 5 asleep / eyes shut, 6 concentrating; else the person's own mood */
      var mood = co._mood, shut = P.blink || expr === 5 || XS.loop(t + st.seed * 1.37, 3.7) > 0.96, talk = (upper === 'talk' || base === 'talk') && sin(t * 9 + st.seed) > 0, open = expr === 2 || expr === 3 || talk || (expr === 1 && mood > 0.5);
      if (open && hpx > 44 && !co.beard) { c.beginPath(); if (expr === 2) { c.moveTo(0.5, -0.46); c.quadraticCurveTo(0.74, -0.52, 1.0, -0.44); c.quadraticCurveTo(0.86, -0.86, 0.56, -0.7); c.closePath(); } else c.ellipse(0.8, -0.58, expr === 3 ? 0.17 : 0.13, expr === 3 ? 0.2 : 0.12, 0.2, 0, TAU); c.fillStyle = '#6a2f2a'; c.fill(); }
      c.beginPath();
      if (shut || expr === 2) { if (expr === 2) { c.moveTo(0.36, 0.08); c.quadraticCurveTo(0.52, 0.28, 0.68, 0.08); } else { c.moveTo(0.36, 0.15); c.quadraticCurveTo(0.52, 0.03, 0.68, 0.13); } }
      if (hpx > 48) {
        if (expr === 1 || expr === 6) { c.moveTo(0.3, 0.46); c.lineTo(0.78, expr === 1 ? 0.25 : 0.31); }
        else if (expr === 2 || expr === 3) { c.moveTo(0.3, 0.42); c.quadraticCurveTo(0.54, 0.6, 0.8, 0.46); }
        else if (mood > 0.82) { c.moveTo(0.3, 0.32); c.lineTo(0.76, 0.46); }
        else { c.moveTo(0.3, 0.4); c.lineTo(0.76, 0.38); }
        if (!co.beard && !(open && hpx > 44)) {
          if (expr === 1) { c.moveTo(0.58, -0.5); c.lineTo(0.96, -0.6); c.moveTo(0.6, -0.6); c.lineTo(0.9, -0.66); }
          else if (expr === 5 || expr === 6) { c.moveTo(0.72, -0.56); c.lineTo(0.96, -0.56); }
          else if (mood < 0.5) { c.moveTo(0.52, -0.44); c.quadraticCurveTo(0.7, -0.68, 0.98, -0.5); }
          else if (mood > 0.82) { c.moveTo(0.56, -0.62); c.quadraticCurveTo(0.76, -0.48, 0.98, -0.58); }
          else { c.moveTo(0.6, -0.56); c.lineTo(0.97, -0.54); }
        }
        if (hpx > 40 && hs !== 'long' && hs !== 'afro' && !(hat === 'hood' || hat === 'cowl' || hat === 'hijab' || hat === 'veil' || hat === 'headscarf' || hat === 'coif')) { c.moveTo(-0.04, 0.12); c.quadraticCurveTo(-0.34, 0.16, -0.24, -0.14); c.quadraticCurveTo(-0.16, -0.3, -0.04, -0.2); }
        if (old && hpx > 60) { c.moveTo(0.78, -0.2); c.quadraticCurveTo(0.62, -0.32, 0.66, -0.46); c.moveTo(0.3, -0.02); c.lineTo(0.2, -0.08); }
        if (co.glasses) { c.moveTo(0.78, 0.12); c.arc(0.54, 0.12, 0.24, 0, TAU); c.moveTo(0.3, 0.15); c.lineTo(-0.5, 0.26); }
      }
      c.strokeStyle = INK; c.lineWidth = oh * 0.85; c.stroke();
      if (!shut && expr !== 2) { c.beginPath(); c.arc(0.54, 0.12, Math.max(expr === 3 ? 0.12 : 0.095, 0.55 / hp), 0, TAU); c.fillStyle = INK; c.fill(); }
      if (hpx > 84 && hs !== 'bald' && hat === 'none') { /* a few pen strokes in the hair */ c.beginPath(); c.arc(0, 0, 0.78, PI * 0.55, PI * 0.95); c.moveTo(0.2, 0.86); c.arc(0, 0, 0.88, 1.35, 1.9); if (hs === 'long') { c.moveTo(-1.0, 0.0); c.quadraticCurveTo(-1.2, -0.8, -1.0, -1.5); } c.strokeStyle = INK; c.lineWidth = oh * 0.5; c.globalAlpha *= 0.5; c.stroke(); c.globalAlpha /= 0.5; }
    }
  }
  if (hatFn) hatFn(g, co.hatColor, co);
  c.scale(1 / hr, 1 / hr); c.rotate(-hrot); c.translate(-hcx, -hcy); g.px = pxh; LX = lxs; LY = lys; OL = ol; JA = jas;
  // props & near arm
  if (prop && PROP[prop] && (P.two || VERTICAL[prop] || P.propHand === 1)) drawProp(g, prop, P.two ? hfx : (P.propHand === 1 ? hfx : hnx), P.two ? hfy : (P.propHand === 1 ? hfy : hny), P.two ? Math.atan2(hny - hfy, hnx - hfx) : pa, st.propColor || co.propColor);
  if (carry && (how === 'hands' || how === 'tray' || how === 'shoulder' || how === 'head')) { var cp2 = carryPos(how, sx, sy); if (how === 'tray') { cp2[0] = hnx; cp2[1] = hny + 0.02; } if (how === 'hands') { cp2[0] = hnx + 0.03; cp2[1] = hny + 0.0; } drawItem(g, carry, cp2[0], cp2[1], st.carryColor); }
  if (!armBack) arm(c, sx + 0.012, sy, enx, eny, hnx, hny, co, nac, co.skin, big2 ? shOf(co, nac) : null, big2 ? co._skinS : null, wfA, jb + 211);
  if (co.cuffs && hpx > 40 && co.sleeves === 'long' && !armBack) { c.lineCap = 'butt'; seg(c, hnx + (enx - hnx) * 0.1, hny + (eny - hny) * 0.1, hnx + (enx - hnx) * 0.3, hny + (eny - hny) * 0.3, 0.06 * wfA, co.cuffs); c.lineCap = 'round'; }
  if (hpx > 64) { /* pen creases at the elbow, the knee and the lap */ c.beginPath(); if (!armBack) { c.moveTo(enx - 0.016, eny + 0.012); c.lineTo(enx + 0.012, eny - 0.014); } if (!long) { c.moveTo(knx - 0.024, kny + 0.006); c.lineTo(knx + 0.012, kny - 0.02); if (!legSkin) { c.moveTo(knx - 0.03, kny - 0.03); c.lineTo(knx + 0.0, kny - 0.045); } } c.moveTo(sx - 0.02, sy - 0.07); c.lineTo(sx + 0.012, sy - 0.11);
    if (hpx > 84) { /* a few quick hatch strokes down the shadow side of the body and the near leg */ var hs2 = LX < 0 ? 1 : -1, hk; for (hk = 0; hk < 3; hk++) { var ha2 = 0.1 + hk * 0.045 + JT[(jb + hk * 17) & 255] * 0.008, hw = (hs2 > 0 ? tfr(ha2) : tbk(ha2)) * hs2; c.moveTo(hx + ux * ha2 + qx2 * hw * 0.92, hy + uy * ha2 + qy2 * hw * 0.92); c.lineTo(hx + ux * (ha2 + 0.03) + qx2 * hw * 0.56, hy + uy * (ha2 + 0.03) + qy2 * hw * 0.56); }
      if (!long && !legSkin) { var lx1 = (hx + knx) * 0.5, ly1 = (hy + kny) * 0.5; c.moveTo(lx1 + hs2 * 0.03, ly1 + 0.03); c.lineTo(lx1 + hs2 * 0.012, ly1 + 0.055); c.moveTo(lx1 + hs2 * 0.032, ly1 - 0.005); c.lineTo(lx1 + hs2 * 0.012, ly1 + 0.02); c.moveTo((knx + fnx) * 0.5 + hs2 * 0.026, (kny + fny) * 0.5 + 0.02); c.lineTo((knx + fnx) * 0.5 + hs2 * 0.01, (kny + fny) * 0.5 + 0.042); } }
    c.strokeStyle = INK; c.lineWidth = ol * 0.55; c.globalAlpha *= 0.55; c.stroke(); c.globalAlpha /= 0.55; }
  if (prop && PROP[prop] && !(P.two || VERTICAL[prop] || P.propHand === 1)) drawProp(g, prop, hnx, hny, pa, st.propColor || co.propColor);
  if (P.prop2 && PROP[P.prop2] && !carry) drawProp(g, P.prop2, hnx, hny, P.prop2A, null);   /* r3: second prop in the near hand (fiddle bow) */
  if (carry && how === 'hang') drawItem(g, carry, hnx, hny, st.carryColor);
  if (!armBack) hand(c, enx, eny, hnx, hny, suit ? co.top : co.skin, hpx > 46, jb + 229, hsc);
  undoFig();
}
function seg(c, ax, ay, bx, by, w, col) { c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
var LONG = { toga: 1, robe: 1, dress: 1, longcoat: 1, cloak: 0 }, SHORTSK = { tunic: 1, towel: 1, 'nude-modest': 1, kilt: 1, apron: 1, skirt: 1 };
var BIGHAT = { tricorne: 1, bicorne: 1, straw: 1, sunhat: 1, hardhat: 1, tudor: 1, morion: 1, kettle: 1, pith: 1, souwester: 1, bowler: 1, fedora: 1, tophat: 1, warder: 1, steel: 1 }, TALLHAT = { tophat: 1, busby: 1, chef: 1, mitre: 1, warder: 1 };
var CP = [0, 0];
function carryPos(how, sx, sy) { if (how === 'shoulder') { CP[0] = sx - 0.01; CP[1] = sy + 0.075; } else if (how === 'head') { CP[0] = sx + 0.02; CP[1] = sy + 0.27; } else if (how === 'back') { CP[0] = sx - 0.17; CP[1] = sy - 0.14; } else if (how === 'tray') { CP[0] = sx + 0.22; CP[1] = sy - 0.06; } else if (how === 'hang') { CP[0] = sx + 0.03; CP[1] = sy - 0.33; } else { CP[0] = sx + 0.21; CP[1] = sy - 0.27; } return CP; }
function drawItem(g, name, x, y, col) { var fn = ITEM[name] || ITEM.box; g.push(); g.ctx.translate(x, y); fn(g, col); g.pop(); }
function propAngle(prop, st) {
  if (P.propA != null) return P.propA;
  if (VERTICAL[prop]) return VERTICAL[prop] * PI / 2 - P.lean * 0.5;
  if (HANGING[prop]) return 0;
  var a = Math.atan2(P.hny - (P.hy + TORSO), P.hnx - P.hx); return a + 0.9;
}
function drawProp(g, prop, x, y, a, col) { g.push(); var c = g.ctx; c.translate(x, y); if (!HANGING[prop]) c.rotate(a || 0); g._propA = a || 0; PROP[prop](g, col); g.pop(); }
var DEFAULT_COSTUME = { top: '#7d8aa0', bottom: '#4a5568' };
XS.drawPerson = drawPerson;
XS.capsuleBelow = 21;  /* figure height (px) under which people are capsules; per scene: registerScene({capsuleBelow}) */
/* immediate-mode figure for use inside any draw fn: K.person(g, x, y, {costume, pose, facing, t, u, carry, prop, seed, scale}) */
var IM = {};
K.person = function (g, x, y, o) {
  o = o || IM; var s = IMS; s.x = x; s.y = y; s.facing = o.facing || 1; s.pose = o.pose || 'stand'; s.t = (o.t == null ? g.t : o.t) + (o.seed || 0) * 1.618; s.u = o.u || 0; s.costume = o.costume; s.carry = o.carry; s.carryHow = o.carryHow; s.carryColor = o.carryColor; s.prop = o.prop; s.propColor = o.propColor; s.slope = o.slope || 0; s.moving = !!o.moving; s.seed = o.seed || 0; s.rot = o.rot || 0; s.scale = o.scale || 1; s.phase0 = o.phase || 0;
  drawPerson(g, s);
};
var IMS = {};
XS.personHeight = function (costume) { return HM * (normCostume(costume || DEFAULT_COSTUME).build); };
})();

/* Living Cutaways engine — costume presets and name generator */
(function () {
'use strict';
var XS = window.XS, M = XS.mat;
var C = XS.costume = {};
function mk(seed, base, over) {
  var r = XS.rand(typeof seed === 'number' ? seed * 7919 + 13 : XS.strHash(String(seed)));
  var o = base(r) || {};
  if (!o.skin) o.skin = r.pick(o._skins || XS.skins);
  if (!o.hair) o.hair = r.pick(o._hairs || XS.hairs);
  if (!o.build) o.build = 0.93 + r() * 0.14;
  if (over) for (var k in over) o[k] = over[k];
  return o;
}
function def(name, base) { C[name] = function (seed, over) { return mk(seed == null ? 1 : seed, base, over); }; }
function v(r, col, amt) { var k = (r() - 0.5) * 2 * (amt || 0.12); return XS.col.shade(col.base || col, k); }
var EU = ['#f1c9a5', '#e8b88f', '#f4d3b8', '#d9a074'], MED = ['#e8b88f', '#d9a074', '#c68a5c', '#a86f47'], DARKH = ['#2b2320', '#4a3423', '#1c1b22', '#6b4a2a'], GREY = ['#8c8c8c', '#d8d5cc'];
/* --- Roman --- */
def('romanCitizen', function (r) { return { _skins: MED, _hairs: DARKH, garment: 'toga', garmentColor: v(r, r.pick(['#efe6d0', '#e6d9bd', '#f2ecdc', '#d9c9a6']), 0.05), top: '#e9dfc8', bottom: '#e9dfc8', legs: 'bare', sleeves: 'short', shoes: '#8a5a36', beard: r.chance(0.15) }; });
def('romanSenator', function (r) { return { _skins: MED, _hairs: ['#8c8c8c', '#d8d5cc', '#4a3423'], garment: 'toga', garmentColor: '#f4efe2', trim: '#7a2a5a', top: '#f4efe2', bottom: '#f4efe2', legs: 'bare', sleeves: 'short', shoes: '#a8243a', hairStyle: r.chance(0.4) ? 'bald' : 'short' }; });
def('romanWoman', function (r) { return { _skins: MED, _hairs: DARKH, garment: 'dress', garmentColor: v(r, r.pick(['#c96f5a', '#7fa5a0', '#d9b65a', '#a88ab5', '#e6d9bd', '#8fb07a'])), top: '#e6d9bd', bottom: '#e6d9bd', hairStyle: 'bun', sleeves: 'short', shoes: '#8a5a36', sash: r.chance(0.5) ? '#efe6d0' : null }; });
def('romanSlave', function (r) { return { _skins: MED.concat(['#8a5636', '#f1c9a5']), _hairs: DARKH, garment: 'tunic', garmentColor: v(r, r.pick(['#a89272', '#8f7d5f', '#b5a184', '#7d6f5a'])), top: '#a89272', bottom: '#a89272', legs: 'bare', sleeves: 'short', shoes: 'none', barefoot: true, belt: '#5c4630' }; });
def('romanPleb', function (r) { return { _skins: MED, _hairs: DARKH, garment: 'tunic', garmentColor: v(r, r.pick(['#b56a4a', '#6f8f9a', '#c9a85a', '#8a9a62', '#d9cdb8', '#9a6f8a'])), top: '#b56a4a', bottom: '#b56a4a', legs: 'bare', sleeves: 'short', shoes: '#8a5a36', belt: '#5c4630' }; });
def('legionary', function (r) { return { _skins: MED, _hairs: DARKH, garment: 'armor', garmentColor: '#9aa3ad', top: '#a8243a', bottom: '#a8243a', legs: 'bare', sleeves: 'short', shoes: '#6b4a2a', hat: 'galea', hatColor: '#b08a45', trim: '#c8402f', belt: '#6b4a2a', prop: 'pilum', shield: 'scutum', shieldColor: '#a8243a' }; });
def('gladiator', function (r) { var t = r.pick(['murmillo', 'thraex', 'retiarius', 'secutor']); var o = { _skins: MED.concat(['#8a5636', '#6b3f28']), _hairs: DARKH, garment: 'nude-modest', garmentColor: r.pick(['#efe6d0', '#a8243a', '#3f76b8']), top: '#c68a5c', bottom: '#c68a5c', legs: 'bare', sleeves: 'none', shoes: 'none', barefoot: true, belt: '#b08a45', bulk: 1.12, type: t };
  if (t === 'retiarius') { o.prop = 'trident'; o.hat = 'none'; } else { o.prop = 'gladius'; o.hat = 'gladiator'; o.hatColor = '#b08a45'; o.shield = t === 'thraex' ? 'round' : 'scutum'; o.shieldColor = r.pick(['#a8243a', '#27375f', '#b08a45']); } return o; });
def('bather', function (r) { return { _skins: MED, _hairs: DARKH, garment: 'towel', garmentColor: v(r, '#efe6d0', 0.06), top: '#c68a5c', bottom: '#c68a5c', legs: 'bare', sleeves: 'none', shoes: 'none', barefoot: true, hairStyle: r.pick(['short', 'short', 'bald', 'bun']) }; });
/* --- Georgian navy 1805 --- */
def('georgianSailor', function (r) { return { _skins: EU.concat(['#a86f47']), top: v(r, r.pick(['#e9e2d0', '#3f5f8f', '#c8402f', '#e9e2d0', '#d9cdb8'])), bottom: v(r, r.pick(['#e9e2d0', '#d9cdb8', '#3a4a6a'])), stripe: r.chance(0.35) ? '#3f5f8f' : null, shoes: r.chance(0.5) ? 'none' : '#2c2a2e', barefoot: true, hairStyle: r.pick(['queue', 'queue', 'short']), hat: r.pick(['none', 'none', 'bandana', 'straw', 'flatcap']), hatColor: r.pick(['#c8402f', '#27375f', '#20222c']), legs: r.chance(0.3) ? 'short' : 'long', sleeves: r.chance(0.5) ? 'short' : 'long' }; });
def('georgianOfficer', function (r) { return { _skins: EU, garment: 'longcoat', garmentColor: '#27375f', top: '#27375f', bottom: '#f1ece0', shoes: '#20222c', hat: 'bicorne', hatColor: '#20222c', trim: '#e8c04a', buttons: true, epaulettes: true, cuffs: '#f1ece0', collar: '#f1ece0', hairStyle: 'queue', boots: r.chance(0.4) }; });
def('midshipman', function (r) { return { _skins: EU, top: '#27375f', bottom: '#f1ece0', shoes: '#20222c', hat: 'tophat', hatColor: '#20222c', buttons: true, collar: '#f1ece0', build: 0.84 + r() * 0.08, hairStyle: 'queue' }; });
def('marine', function (r) { return { _skins: EU, top: '#c8402f', bottom: '#f1ece0', shoes: '#20222c', hat: 'tophat', hatColor: '#20222c', crossbelts: '#f4f1e8', cuffs: '#27375f', collar: '#27375f', prop: 'musket', hairStyle: 'queue' }; });
def('powderMonkey', function (r) { return { _skins: EU, top: v(r, '#d9cdb8'), bottom: '#3a4a6a', shoes: 'none', barefoot: true, child: true, build: 0.66, legs: 'short' }; });
def('surgeon', function (r) { return { _skins: EU, top: '#f1ece0', bottom: '#3a3f4f', garment: 'apron', garmentColor: '#b8a59a', shoes: '#20222c', hairStyle: 'queue', sleeves: 'short' }; });
/* --- Edwardian liner --- */
def('edwGent', function (r) { return { _skins: EU, garment: r.chance(0.5) ? 'longcoat' : 'none', garmentColor: v(r, r.pick(['#2c2f3d', '#3a3f4f', '#4a4038'])), top: r.pick(['#2c2f3d', '#3a3f4f', '#4a4038', '#5a5148']), bottom: r.pick(['#2c2f3d', '#4a4a55', '#5c5a52']), shoes: '#20222c', hat: r.pick(['tophat', 'bowler', 'bowler', 'none', 'fedora']), hatColor: '#20222c', collar: '#f4f1e8', moustache: r.chance(0.6), beard: r.chance(0.2), prop: r.chance(0.25) ? 'cane' : undefined }; });
def('edwLady', function (r) { return { _skins: EU, garment: 'dress', garmentColor: v(r, r.pick(['#8a2f3a', '#3f5f8f', '#6b8f6a', '#c9a0b5', '#e6dcc8', '#7a4f9a', '#2c2f3d', '#c8a85a'])), top: '#8a2f3a', bottom: '#8a2f3a', shoes: '#20222c', hairStyle: 'bun', hat: r.pick(['sunhat', 'sunhat', 'none', 'bonnet']), hatColor: r.pick(['#efe4c4', '#2c2f3d', '#c9a0b5', '#f4f1e8']), trim: r.chance(0.5) ? '#f4f1e8' : null, build: 0.88 + r() * 0.08 }; });
def('edw2nd', function (r) { return r.chance(0.5) ? C.edwLady(r.int(0, 9999), { garmentColor: v(r, r.pick(['#5a5f6a', '#7a6a55', '#4f6a7a', '#6a4a55'])), hat: r.pick(['none', 'bonnet', 'straw']) }) : { _skins: EU, top: v(r, r.pick(['#5a5148', '#4a5568', '#6b5d4a'])), bottom: r.pick(['#3a3f4f', '#5c5a52']), shoes: '#20222c', hat: r.pick(['bowler', 'flatcap', 'none']), hatColor: '#3a3a40', collar: '#f4f1e8', moustache: r.chance(0.5) }; });
def('edw3rd', function (r) { return r.chance(0.45) ? { _skins: EU, garment: 'dress', garmentColor: v(r, r.pick(['#6a5a4a', '#5a6a5a', '#7a5a4a', '#4a5568', '#8a7a62'])), top: '#6a5a4a', bottom: '#6a5a4a', shoes: '#3a2a22', hairStyle: 'bun', hat: r.pick(['headscarf', 'headscarf', 'none', 'bonnet']), hatColor: r.pick(['#a8243a', '#d9cdb8', '#4f6a7a', '#c9a85a']), build: 0.88 + r() * 0.08 } : { _skins: EU, top: v(r, r.pick(['#7a6a55', '#5a5f55', '#6b4a3a', '#4a5568', '#8a8272'])), bottom: r.pick(['#4a4038', '#5c5a52', '#3a3f4f']), shoes: '#3a2a22', hat: r.pick(['flatcap', 'flatcap', 'none', 'bowler']), hatColor: r.pick(['#5a5148', '#3a3a40', '#6b5d4a']), moustache: r.chance(0.5), beard: r.chance(0.2) }; });
def('steward', function (r) { return { _skins: EU, top: '#f4f1e8', bottom: '#20222c', shoes: '#20222c', buttons: true, collar: '#20222c', hairStyle: 'short' }; });
def('stewardess', function (r) { return { _skins: EU, garment: 'dress', garmentColor: '#2c2f3d', top: '#2c2f3d', bottom: '#2c2f3d', hat: 'mobcap', hatColor: '#f4f1e8', hairStyle: 'bun', shoes: '#20222c', trim: '#f4f1e8', build: 0.9 }; });
def('stoker', function (r) { return { _skins: EU, top: v(r, r.pick(['#8a8478', '#6a655c', '#a89f8f'])), bottom: '#3a3836', shoes: '#20222c', sleeves: r.chance(0.5) ? 'none' : 'short', hat: r.pick(['none', 'flatcap', 'bandana']), hatColor: '#3a3836', skin: XS.col.mix(r.pick(EU), '#3a3836', 0.25), bulk: 1.1 }; });
def('shipOfficer', function (r) { return { _skins: EU, top: '#1f2a44', bottom: '#1f2a44', shoes: '#20222c', hat: 'peaked', hatColor: '#1f2a44', buttons: true, cuffs: '#e8c04a', beard: r.chance(0.4), moustache: true }; });
def('cook', function (r) { return { top: '#f4f1e8', bottom: r.pick(['#5a606c', '#3a3f4f']), garment: 'apron', garmentColor: '#f4f1e8', hat: 'chef', hatColor: '#f4f1e8', shoes: '#20222c', bulk: 1 + r() * 0.2 }; });
def('bandsman', function (r) { return { _skins: EU, top: '#2c2f3d', bottom: '#2c2f3d', shoes: '#20222c', collar: '#f4f1e8', moustache: r.chance(0.5) }; });
/* --- Victorian --- */
def('victEngineer', function (r) { return { _skins: EU, top: '#f1ece0', bottom: '#4a4a55', garment: 'none', shoes: '#20222c', hat: r.pick(['bowler', 'flatcap', 'none']), hatColor: '#2c2f3d', sleeves: 'short', moustache: true, beard: r.chance(0.3), belt: '#5c4630', tabard: '#3a3f4f' }; });
def('victStoker', function (r) { return C.stoker(r.int(0, 9999)); });
def('victGent', function (r) { return { _skins: EU, garment: 'longcoat', garmentColor: v(r, r.pick(['#2c2f3d', '#3f3a4a', '#4a3a30'])), top: '#2c2f3d', bottom: r.pick(['#5c5a52', '#3a3f4f', '#6b6458']), shoes: '#20222c', hat: 'tophat', hatColor: '#20222c', collar: '#f4f1e8', beard: r.chance(0.5), moustache: true, prop: r.chance(0.4) ? 'cane' : undefined }; });
def('victLady', function (r) { return { _skins: EU, garment: 'dress', garmentColor: v(r, r.pick(['#6a2f4a', '#2f4f6a', '#4a6a4f', '#7a5a8a', '#8a6a3a', '#3a3a48'])), top: '#6a2f4a', bottom: '#6a2f4a', shoes: '#20222c', hairStyle: 'bun', hat: r.pick(['bonnet', 'bonnet', 'none']), hatColor: r.pick(['#2c2f3d', '#efe4c4', '#6a2f4a']), trim: '#efe4c4', build: 0.88 + r() * 0.07 }; });
def('victWorker', function (r) { return { _skins: EU, top: v(r, r.pick(['#8a8272', '#6b6f5a', '#9a7a5a', '#d9cdb8', '#7a8a9a'])), bottom: r.pick(['#4a4038', '#5c5a52', '#6b5d4a']), shoes: '#3a2a22', hat: r.pick(['flatcap', 'flatcap', 'bowler', 'none']), hatColor: r.pick(['#5a5148', '#3a3a40']), sleeves: r.chance(0.5) ? 'short' : 'long', moustache: r.chance(0.5), garment: r.chance(0.25) ? 'apron' : 'none', garmentColor: '#8a5a36' }; });
def('navvy', function (r) { return C.victWorker(r.int(0, 9999), { prop: 'pickaxe', sleeves: 'short', bulk: 1.12 }); });
def('bobby', function (r) { return { _skins: EU, top: '#1f2a44', bottom: '#1f2a44', shoes: '#20222c', hat: 'busby', hatColor: '#1f2a44', buttons: '#dfe6ea', belt: '#20222c', moustache: true }; });
def('victBoy', function (r) { return { _skins: EU, top: v(r, '#8a8272'), bottom: '#4a4038', hat: 'flatcap', hatColor: '#5a5148', child: true, build: 0.68, shoes: '#3a2a22', legs: 'short' }; });
/* --- medieval / Tudor --- */
def('medievalGuard', function (r) { return { _skins: EU, garment: 'tunic', garmentColor: v(r, r.pick(['#a8243a', '#27375f', '#6b7a3a'])), top: '#8d939c', bottom: '#5a5148', shoes: '#3a2a22', hat: r.pick(['kettle', 'kettle', 'coif']), hatColor: '#9aa3ad', prop: r.pick(['spear', 'halberd']), belt: '#3a2a22' }; });
def('knight', function (r) { return { garment: 'armor', garmentColor: '#aab3bd', top: '#8d939c', bottom: '#8d939c', shoes: '#6a707c', hat: 'greathelm', hatColor: '#aab3bd', prop: 'sword', shield: 'round', shieldColor: r.pick(['#a8243a', '#27375f', '#e8c04a']), bulk: 1.15, tabard: r.pick(['#a8243a', '#27375f', '#f4f1e8']) }; });
def('yeomanWarder', function (r) { return { _skins: EU, garment: 'tunic', garmentColor: '#1f2a44', top: '#1f2a44', bottom: '#1f2a44', trim: '#c8402f', shoes: '#20222c', hat: 'warder', hatColor: '#1f2a44', beard: r.chance(0.6), _hairs: GREY.concat(DARKH), belt: '#c8402f', tabard: '#c8402f', bulk: 1.1 }; });
def('tudorNoble', function (r) { return { _skins: EU, garment: 'tunic', garmentColor: v(r, r.pick(['#6a1f3a', '#1f3a5a', '#2f5a3a', '#4a2a5a', '#8a6a1f'])), top: '#6a1f3a', bottom: r.pick(['#efe4c4', '#2c2f3d', '#a8243a']), shoes: '#3a2a22', hat: 'tudor', hatColor: '#2c2f3d', trim: '#e8c04a', beard: r.chance(0.7), cape: r.chance(0.5) ? '#3a2a30' : null, collar: '#f4f1e8' }; });
def('tudorLady', function (r) { return { _skins: EU, garment: 'dress', garmentColor: v(r, r.pick(['#6a1f3a', '#1f4a4a', '#5a3a6a', '#8a6a1f', '#2c2f3d'])), top: '#6a1f3a', bottom: '#6a1f3a', hat: 'veil', hatColor: r.pick(['#2c2f3d', '#efe4c4']), trim: '#e8c04a', hairStyle: 'bun', build: 0.88, shoes: '#3a2a22' }; });
def('servant', function (r) { return r.chance(0.5) ? { _skins: EU, garment: 'dress', garmentColor: v(r, r.pick(['#8a7a62', '#6a6f5a', '#7a5a4a'])), top: '#8a7a62', bottom: '#8a7a62', hat: 'coif', hatColor: '#efe4c4', hairStyle: 'bun', shoes: '#3a2a22', build: 0.88 } : { _skins: EU, garment: 'tunic', garmentColor: v(r, r.pick(['#8a7a62', '#6a6f5a', '#7a5a4a', '#9a8a5a'])), top: '#8a7a62', bottom: '#5a5148', hat: r.pick(['coif', 'none', 'hood']), hatColor: '#6b5d4a', shoes: '#3a2a22', belt: '#3a2a22' }; });
def('peasant', function (r) { return C.servant(r.int(0, 9999)); });
def('monk', function (r) { return { _skins: EU, garment: 'robe', garmentColor: r.pick(['#4a3a30', '#2c2f3d', '#6b5d4a']), top: '#4a3a30', bottom: '#4a3a30', hairStyle: 'bald', shoes: '#6b4a2a', belt: '#c2a468', hat: r.chance(0.3) ? 'cowl' : 'none' }; });
def('prisoner', function (r) { return { _skins: EU, garment: 'tunic', garmentColor: v(r, '#9a9282'), top: '#9a9282', bottom: '#6b6458', shoes: 'none', barefoot: true, beard: 'long', hairStyle: 'long' }; });
def('king', function (r) { return { _skins: EU, garment: 'robe', garmentColor: '#8a1f2f', top: '#8a1f2f', bottom: '#8a1f2f', hat: 'crown', hatColor: '#e8c04a', trim: '#f4f1e8', beard: true, cape: '#6a1f5a', shoes: '#3a2a22', bulk: 1.15 }; });
def('executioner', function (r) { return { top: '#2c2f3d', bottom: '#2c2f3d', hat: 'hood', hatColor: '#20222c', shoes: '#20222c', prop: 'halberd', bulk: 1.2, sleeves: 'none' }; });
/* --- modern navy --- */
var JERSEY = { yellow: '#ecc53a', green: '#3f9a55', red: '#c8402f', purple: '#7a4f9a', blue: '#3f76b8', brown: '#7b5236', white: '#f4f1e8' };
def('navyDeck', function (r) { var col = r.pick(Object.keys(JERSEY)); return { top: JERSEY[col], bottom: '#3a4660', shoes: '#20222c', hat: 'cranial', hatColor: JERSEY[col], jersey: col, garment: 'none', tabard: XS.col.shade(JERSEY[col], -0.2) }; });
Object.keys(JERSEY).forEach(function (col) { def('navy' + col[0].toUpperCase() + col.slice(1), function (r) { return { top: JERSEY[col], bottom: '#3a4660', shoes: '#20222c', hat: 'cranial', hatColor: JERSEY[col], tabard: XS.col.shade(JERSEY[col], -0.2) }; }); });
def('navySailor', function (r) { return { top: r.pick(['#4a5f8a', '#4a5f8a', '#27375f']), bottom: '#27375f', shoes: '#20222c', hat: r.pick(['cap', 'none', 'cap']), hatColor: '#27375f' }; });
def('navyOfficer', function (r) { return { top: '#c9b98a', bottom: '#c9b98a', shoes: '#5c4630', hat: r.pick(['peaked', 'cap', 'none']), hatColor: '#c9b98a', belt: '#20222c' }; });
def('pilot', function (r) { return { top: '#5f7048', bottom: '#5f7048', shoes: '#20222c', hat: 'flighthelmet', hatColor: r.pick(['#f4f1e8', '#c8402f', '#ecc53a', '#3a4660']), pack: 'pack', packColor: '#4a5540', belt: '#3a3f33' }; });
def('navyCook', function (r) { return C.cook(r.int(0, 9999), { hat: 'cap', hatColor: '#f4f1e8' }); });
def('marineModern', function (r) { return { top: '#6b7355', bottom: '#6b7355', shoes: '#5c4630', hat: 'helmet', hatColor: '#5a6248', prop: 'rifle' }; });
def('submariner', function (r) { return { _skins: EU, top: r.pick(['#27375f', '#27375f', '#2f4a7a']), bottom: '#27375f', shoes: '#20222c', hat: r.pick(['none', 'none', 'cap', 'beret']), hatColor: '#20222c', stripe: r.chance(0.5) ? '#e9e6dc' : null, collar: '#e9e6dc' }; });
def('subOfficer', function (r) { return { _skins: EU, top: '#1f2a44', bottom: '#1f2a44', shoes: '#20222c', hat: 'peaked', hatColor: '#1f2a44', buttons: true, moustache: r.chance(0.5) }; });
def('subReactor', function (r) { return { _skins: EU, top: '#e9e6dc', bottom: '#e9e6dc', garment: 'overalls', shoes: '#f4f1e8', hat: 'cap', hatColor: '#e9e6dc' }; });
/* --- space --- */
def('astronautIVA', function (r) { return { top: r.pick(['#3f76b8', '#27375f', '#c8402f', '#5f7048', '#8d939c', '#e9e6dc']), bottom: r.pick(['#8d8a72', '#27375f', '#5a606c']), shoes: '#e9e6dc', sleeves: 'short', hat: r.chance(0.2) ? 'headset' : 'none', hairStyle: r.pick(['short', 'short', 'ponytail', 'bald', 'bun']) }; });
def('astronautEVA', function (r) { return { garment: 'spacesuit', garmentColor: '#f1efe8', top: '#f1efe8', bottom: '#f1efe8', shoes: '#d8d5cc', hat: 'spacehelmet', hatColor: '#f4f1e8', pack: 'life', packColor: '#e2e0d8', stripe: r.chance(0.5) ? '#c8402f' : null, bulk: 1.35 }; });
def('astronautLaunch', function (r) { return { garment: 'spacesuit', garmentColor: '#e2792b', top: '#e2792b', bottom: '#e2792b', shoes: '#20222c', hat: 'spacehelmet', hatColor: '#f4f1e8', bulk: 1.2 }; });
def('launchTech', function (r) { return { top: '#f4f1e8', bottom: '#f4f1e8', garment: 'overalls', shoes: '#f4f1e8', hat: r.pick(['cap', 'headset', 'hardhat']), hatColor: '#f4f1e8' }; });
def('flightController', function (r) { return { top: r.pick(['#f4f1e8', '#bfd4e6', '#f4f1e8']), bottom: r.pick(['#3a3f4f', '#5a5148']), shoes: '#20222c', hat: 'headset', sleeves: 'short', glasses: r.chance(0.4), collar: '#2c2f3d' }; });
/* --- industry --- */
def('offshore', function (r) { return { top: r.pick(['#e2792b', '#e2792b', '#c8402f', '#3f76b8']), bottom: null, garment: 'overalls', shoes: '#5c4630', hat: 'hardhat', hatColor: r.pick(['#f4f1e8', '#ecc53a', '#3f9a55', '#c8402f']), stripe: '#eef2f2', bulk: 1.1 }; });
def('roughneck', function (r) { return C.offshore(r.int(0, 9999), { top: '#e2792b', hatColor: '#f4f1e8', skin: XS.col.mix(r.pick(EU), '#5a4a3a', 0.2) }); });
def('miner', function (r) { return { top: v(r, r.pick(['#e2792b', '#ecc53a', '#5a606c'])), bottom: '#3a3f4f', garment: 'hivis', garmentColor: r.pick(['#f0a020', '#d7e23a']), shoes: '#3a2a22', hat: 'hardhat', hatColor: r.pick(['#ecc53a', '#f4f1e8', '#e2792b']) }; });
def('operator', function (r) { return { top: v(r, r.pick(['#3f76b8', '#5a606c', '#4f9a55'])), bottom: '#3a3f4f', shoes: '#3a2a22', hat: r.pick(['hardhat', 'cap', 'headset']), hatColor: '#ecc53a', garment: r.chance(0.5) ? 'hivis' : 'none', garmentColor: '#f0a020' }; });
def('construction', function (r) { return { top: v(r, r.pick(['#3f76b8', '#8d939c', '#c8402f', '#e9e6dc', '#4f9a55'])), bottom: r.pick(['#3a4660', '#5a5148', '#4a5568']), garment: 'hivis', garmentColor: r.pick(['#f0a020', '#d7e23a', '#d7e23a']), shoes: '#5c4630', hat: 'hardhat', hatColor: r.pick(['#ecc53a', '#f4f1e8', '#3f76b8', '#e2792b']) }; });
def('engineerHiVis', function (r) { return C.construction(r.int(0, 9999), { hatColor: '#f4f1e8', prop: r.chance(0.4) ? 'clipboard' : undefined }); });
def('firefighter', function (r) { return { top: '#c9a85a', bottom: '#c9a85a', garment: 'hivis', garmentColor: '#c9a85a', stripe: '#d7e23a', shoes: '#20222c', hat: 'helmet', hatColor: r.pick(['#ecc53a', '#c8402f', '#f4f1e8']), pack: 'tank', bulk: 1.15 }; });
def('welder', function (r) { return { top: '#5a606c', bottom: '#3a4660', garment: 'apron', garmentColor: '#7b5236', hat: 'welding', shoes: '#3a2a22', prop: 'torch' }; });
def('cleaner', function (r) { return { top: v(r, r.pick(['#5f9c8a', '#7a8fb5', '#8d939c'])), bottom: '#3a3f4f', garment: 'apron', garmentColor: '#bfd4e6', shoes: '#20222c', hairStyle: r.pick(['bun', 'short', 'ponytail']) }; });
/* --- modern civilians --- */
var CIV = ['#3f76b8', '#c8402f', '#4f9a55', '#ecc53a', '#7a4f9a', '#e2792b', '#2f8f8c', '#dc8ea0', '#f4f1e8', '#27375f', '#5a606c', '#8d939c', '#7b5236', '#a8243a', '#bfd4e6'];
def('office', function (r) { var w = r.chance(0.45); return w ? { top: v(r, r.pick(['#f4f1e8', '#bfd4e6', '#a8243a', '#27375f', '#2f8f8c', '#dc8ea0'])), bottom: r.pick(['#2c2f3d', '#3a3f4f', '#5a5148']), garment: r.chance(0.4) ? 'skirt' : 'none', garmentColor: r.pick(['#2c2f3d', '#3a3f4f', '#6a2f4a']), hairStyle: r.pick(['long', 'bun', 'ponytail', 'short']), shoes: '#20222c', build: 0.86 + r() * 0.1, hat: r.chance(0.12) ? 'headscarf' : 'none', hatColor: r.pick(CIV) } : { top: v(r, r.pick(['#f4f1e8', '#bfd4e6', '#2c2f3d', '#3a4660', '#8d939c'])), bottom: r.pick(['#2c2f3d', '#3a3f4f', '#4a5568', '#6b6458']), shoes: '#20222c', collar: '#f4f1e8', glasses: r.chance(0.3), hairStyle: r.pick(['short', 'short', 'bald']), beard: r.chance(0.2) }; });
def('commuter', function (r) { var o = C.office(r.int(0, 9999)); if (r.chance(0.5)) { o.garment = 'longcoat'; o.garmentColor = r.pick(['#2c2f3d', '#5a5148', '#8a7a62', '#3a4660', '#6a2f4a', '#4a5540']); } if (r.chance(0.35)) o.prop = r.pick(['briefcase', 'bag', 'phone', 'brolly']); if (r.chance(0.2)) o.pack = 'pack'; o.packColor = r.pick(['#2c2f3d', '#c8402f', '#3f76b8']); return o; });
def('tourist', function (r) { return { top: v(r, r.pick(CIV)), bottom: r.pick(['#3a4660', '#8a7a62', '#5a606c', '#c9b98a', '#2c2f3d']), legs: r.chance(0.3) ? 'short' : 'long', sleeves: r.chance(0.5) ? 'short' : 'long', shoes: r.pick(['#f4f1e8', '#20222c', '#7b5236']), hat: r.pick(['none', 'none', 'cap', 'sunhat', 'headscarf']), hatColor: r.pick(CIV), hairStyle: r.pick(['short', 'long', 'ponytail', 'bun', 'curly', 'bald']), pack: r.chance(0.35) ? 'pack' : null, packColor: r.pick(CIV), prop: r.chance(0.2) ? r.pick(['camera', 'phone']) : undefined, build: 0.86 + r() * 0.2 }; });
def('child', function (r) { return { top: v(r, r.pick(CIV)), bottom: r.pick(['#3a4660', '#c8402f', '#5a606c']), child: true, build: 0.56 + r() * 0.14, shoes: '#f4f1e8', hairStyle: r.pick(['short', 'ponytail', 'curly']), legs: r.chance(0.5) ? 'short' : 'long' }; });
def('gulfMan', function (r) { return { _skins: MED, _hairs: DARKH, garment: 'robe', garmentColor: '#f4f1e8', top: '#f4f1e8', bottom: '#f4f1e8', hat: 'headscarf', hatColor: r.pick(['#f4f1e8', '#f4f1e8', '#c8402f']), shoes: '#7b5236', beard: r.chance(0.7) }; });
def('gulfWoman', function (r) { return { _skins: MED, _hairs: DARKH, garment: 'robe', garmentColor: '#2c2f3d', top: '#2c2f3d', bottom: '#2c2f3d', hat: 'hijab', hatColor: r.pick(['#2c2f3d', '#2c2f3d', '#6a2f4a', '#c9b98a']), shoes: '#20222c', build: 0.88 }; });
def('waiter', function (r) { return { top: r.pick(['#f4f1e8', '#2c2f3d']), bottom: '#2c2f3d', garment: 'apron', garmentColor: r.pick(['#2c2f3d', '#f4f1e8', '#6a2f4a']), shoes: '#20222c' }; });
def('chef', function (r) { return C.cook(r.int(0, 9999)); });
def('scientist', function (r) { return { garment: 'longcoat', garmentColor: '#f4f1e8', top: '#f4f1e8', bottom: r.pick(['#3a4660', '#5a5148', '#2c2f3d']), shoes: '#20222c', glasses: r.chance(0.5), hairStyle: r.pick(['short', 'long', 'bun', 'bald', 'curly', 'ponytail']), beard: r.chance(0.25), prop: r.chance(0.3) ? r.pick(['tablet', 'clipboard']) : undefined }; });
def('physicist', function (r) { return { top: v(r, r.pick(CIV)), bottom: r.pick(['#3a4660', '#5a5148', '#6b6458']), shoes: r.pick(['#7b5236', '#f4f1e8']), glasses: r.chance(0.5), hairStyle: r.pick(['short', 'long', 'curly', 'bald', 'ponytail']), beard: r.chance(0.35), sleeves: r.chance(0.4) ? 'short' : 'long', hat: 'none' }; });
def('technician', function (r) { return { top: v(r, r.pick(['#3f76b8', '#27375f', '#8d939c', '#2f8f8c'])), bottom: '#3a4660', shoes: '#20222c', hat: r.pick(['hardhat', 'none', 'cap']), hatColor: r.pick(['#f4f1e8', '#3f76b8', '#ecc53a']), belt: '#5c4630', prop: r.chance(0.3) ? 'spanner' : undefined }; });
def('cleanroom', function (r) { return { garment: 'overalls', top: '#eef2f2', bottom: '#eef2f2', hat: 'hood', hatColor: '#eef2f2', shoes: '#bfd4e6' }; });
def('doctor', function (r) { return C.scientist(r.int(0, 9999), { prop: undefined }); });
def('guardModern', function (r) { return { top: r.pick(['#f4f1e8', '#27375f']), bottom: '#2c2f3d', shoes: '#20222c', hat: 'transport', hatColor: '#2c2f3d', belt: '#20222c', prop: r.chance(0.3) ? 'radio' : undefined }; });
def('police', function (r) { return { top: '#27375f', bottom: '#27375f', garment: 'hivis', garmentColor: '#d7e23a', shoes: '#20222c', hat: 'peaked', hatColor: '#27375f' }; });
def('stationStaff', function (r) { return { top: '#27375f', bottom: '#27375f', garment: 'hivis', garmentColor: '#e2792b', shoes: '#20222c', hat: r.pick(['cap', 'none', 'transport']), hatColor: '#27375f', prop: r.chance(0.3) ? 'baton' : undefined }; });
def('trainDriver', function (r) { return { top: '#3f5f8f', bottom: '#27375f', shoes: '#20222c', hat: 'none', collar: '#f4f1e8' }; });
def('busker', function (r) { return C.tourist(r.int(0, 9999), { hat: 'fedora', hatColor: '#5a5148' }); });
def('soldier', function (r) { return { top: '#6b7355', bottom: '#6b7355', shoes: '#3a2a22', hat: 'helmet', hatColor: '#5a6248', prop: 'rifle', belt: '#4a5040', pack: r.chance(0.5) ? 'pack' : null }; });
def('guardsman', function (r) { return { top: '#c8402f', bottom: '#1f2a44', shoes: '#20222c', hat: 'busby', hatColor: '#20222c', belt: '#f4f1e8', buttons: true, prop: 'rifle' }; });
def('diver', function (r) { return { top: '#2c2f3d', bottom: '#2c2f3d', shoes: '#ecc53a', hat: 'divinghelmet', hatColor: '#ecc53a', pack: 'tank', packColor: '#ecc53a' }; });
def('farmer', function (r) { return { top: v(r, r.pick(['#8a8272', '#d9cdb8', '#7a8a9a'])), bottom: '#6b5d4a', hat: 'straw', shoes: '#3a2a22' }; });
/* generic random pick across a list of preset names */
XS.costume.mix = function (names, seed, over) { var r = XS.rand(seed * 31 + 7); return C[r.pick(names)](seed, over); }; /* r8: `over` is passed on */

/* ---------- names ---------- */
var N = {
  roman: [['Marcus', 'Gaius', 'Lucius', 'Quintus', 'Titus', 'Publius', 'Aulus', 'Sextus', 'Decimus', 'Gnaeus', 'Servius', 'Tiberius', 'Julia', 'Claudia', 'Livia', 'Cornelia', 'Flavia', 'Octavia', 'Aemilia', 'Fausta'], ['Valerius', 'Cornelius', 'Flavius', 'Aurelius', 'Claudius', 'Fabius', 'Domitius', 'Caecilius', 'Licinius', 'Pompeius', 'Sempronius', 'Vitellius', 'Rufus', 'Felix', 'Crispus', 'Niger', 'Maximus', 'Priscus', 'Celer', 'Varro']],
  british1805: [['William', 'John', 'Thomas', 'James', 'George', 'Henry', 'Samuel', 'Joseph', 'Richard', 'Robert', 'Edward', 'Charles', 'Daniel', 'Peter', 'Isaac', 'Benjamin', 'Josiah', 'Nathaniel'], ['Hardy', 'Pasco', 'Atkinson', 'Burke', 'Scott', 'Adair', 'Chevalier', 'Beatty', 'Rivers', 'Willmet', 'Bunce', 'Roteley', 'Pollard', 'King', 'Brown', 'Smith', 'Carter', 'Westphal', 'Yule', 'Bligh', 'Quilliam', 'Secker', 'Saunders', 'Morris', 'Parker', 'Welsh']],
  edwardian: [['Arthur', 'Albert', 'Frederick', 'Harold', 'Herbert', 'Ernest', 'Walter', 'Percy', 'Alfred', 'Sidney', 'Reginald', 'Cecil', 'Edith', 'Florence', 'Mabel', 'Ethel', 'Lillian', 'Gertrude', 'Ada', 'Winifred', 'Violet', 'Hilda', 'Patrick', 'Bridget', 'Olaus', 'Anna'], ['Barrett', 'Hesketh', 'Dillon', 'Harvey', 'Shepherd', 'Ward', 'Fleet', 'Hichens', 'Lightoller', 'Joughin', 'Hart', 'Collins', 'Murphy', 'Sage', 'Goodwin', 'Andersson', 'Brown', 'Wilde', 'Cavell', 'Threlfall', 'Hendrickson', 'Jessop', 'Ryerson', 'Becker', 'Abbott']],
  victorian: [['Albert', 'Alfred', 'Ebenezer', 'Josiah', 'Isambard', 'Silas', 'Obadiah', 'Jabez', 'George', 'Thomas', 'Henry', 'Walter', 'Edwin', 'Horace', 'Ada', 'Florence', 'Emily', 'Harriet', 'Martha', 'Clara'], ['Crabtree', 'Holloway', 'Pettigrew', 'Blackwood', 'Tanner', 'Higgs', 'Marsh', 'Gribble', 'Cobb', 'Fenwick', 'Bazley', 'Thorne', 'Wragg', 'Pocock', 'Stubbs', 'Hawkins', 'Mudge', 'Perkins', 'Dobson', 'Jessop']],
  'modern-us': [['James', 'Michael', 'Robert', 'David', 'Chris', 'Daniel', 'Matthew', 'Anthony', 'Jose', 'Marcus', 'Tyler', 'Brandon', 'Jennifer', 'Jessica', 'Ashley', 'Maria', 'Sarah', 'Emily', 'Nicole', 'Aisha', 'Kevin', 'Luis', 'DeShawn', 'Megan'], ['Johnson', 'Williams', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Wilson', 'Anderson', 'Taylor', 'Thomas', 'Moore', 'Jackson', 'Nguyen', 'Lee', 'Harris', 'Clark', 'Lewis', 'Walker', 'Kowalski', 'Okafor', 'Ramirez', 'Kim', 'Sullivan']],
  'modern-uk': [['Oliver', 'Jack', 'Harry', 'Mohammed', 'Callum', 'Liam', 'Tom', 'Raj', 'Kwame', 'Sean', 'Emma', 'Olivia', 'Priya', 'Chloe', 'Sophie', 'Aisha', 'Hannah', 'Zoe', 'Niamh', 'Grace', 'Darren', 'Gareth', 'Fiona', 'Imran'], ['Smith', 'Jones', 'Taylor', 'Patel', 'Khan', 'Williams', 'Brown', 'Davies', 'Evans', 'Wilson', 'Thomas', 'Roberts', 'Okonkwo', 'Singh', 'Murphy', 'Campbell', 'Hughes', 'Begum', 'Clarke', 'Walker', 'Ahmed', 'Wright', 'MacDonald', 'Nowak']],
  russian: [['Aleksandr', 'Sergei', 'Vladimir', 'Nikolai', 'Dmitri', 'Andrei', 'Yuri', 'Viktor', 'Igor', 'Oleg', 'Mikhail', 'Pavel', 'Anatoli', 'Boris', 'Gennadi', 'Valeri', 'Konstantin', 'Leonid'], ['Ivanov', 'Petrov', 'Sidorov', 'Kuznetsov', 'Popov', 'Sokolov', 'Lebedev', 'Kozlov', 'Novikov', 'Morozov', 'Volkov', 'Smirnov', 'Fedorov', 'Orlov', 'Makarov', 'Zaitsev', 'Belov', 'Titov', 'Gusev', 'Kovalenko']],
  international: [['Anna', 'Luca', 'Yuki', 'Sergei', 'Samantha', 'Thomas', 'Chris', 'Koichi', 'Alexander', 'Jessica', 'Oleg', 'Paolo', 'Akihiko', 'Peggy', 'Tim', 'Andreas', 'Mei', 'Rajesh', 'Fatima', 'Carlos', 'Ingrid', 'Pierre', 'Amara', 'Hyun-woo', 'Elena', 'Omar', 'Sofia', 'Kenji'], ['Fischer', 'Rossi', 'Tanaka', 'Volkov', 'Carter', 'Dubois', 'Hansen', 'Sato', 'Novak', 'Meier', 'Petrov', 'Bianchi', 'Yamamoto', 'Walsh', 'Kowalski', 'Lindqvist', 'Chen', 'Sharma', 'Al-Farsi', 'Mendes', 'Olsen', 'Laurent', 'Okoye', 'Park', 'Sokolova', 'Haddad', 'Costa', 'Mori']],
  german: [['Hans', 'Klaus', 'Jürgen', 'Dieter', 'Uwe', 'Stefan', 'Andreas', 'Thomas', 'Wolfgang', 'Günter', 'Heike', 'Sabine', 'Petra', 'Monika', 'Frank', 'Rainer', 'Markus', 'Jens'], ['Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber', 'Meyer', 'Wagner', 'Becker', 'Schulz', 'Hoffmann', 'Koch', 'Richter', 'Klein', 'Wolf', 'Schröder', 'Neumann', 'Braun', 'Zimmermann']],
  medieval: [['William', 'Robert', 'Hugh', 'Geoffrey', 'Walter', 'Ralph', 'Roger', 'Gilbert', 'Simon', 'Adam', 'Osbert', 'Godric', 'Alice', 'Matilda', 'Agnes', 'Joan', 'Isabel', 'Margery', 'Emma', 'Cecily'], ['de Mandeville', 'FitzWalter', 'le Breton', 'atte Welle', 'Carpenter', 'Fletcher', 'Smith', 'the Cook', 'Marshal', 'de Lacy', 'Baker', 'Chandler', 'Porter', 'Mason', 'Ward', 'Thatcher', 'de Burgh', 'Cooper']],
  tudor: [['Thomas', 'Henry', 'Edward', 'William', 'Richard', 'John', 'Francis', 'Nicholas', 'Walter', 'Anthony', 'Anne', 'Jane', 'Catherine', 'Elizabeth', 'Mary', 'Margaret', 'Dorothy', 'Bess'], ['Kingston', 'Cromwell', 'Walsingham', 'Skeffington', 'Gage', 'Bedingfield', 'Partridge', 'Cholmondeley', 'Blount', 'Carew', 'Howard', 'Seymour', 'Wyatt', 'Rich', 'Cobham', 'Throckmorton', 'Peckham', 'Bray']],
  gulf: [['Ahmed', 'Mohammed', 'Khalid', 'Omar', 'Yusuf', 'Rashid', 'Saeed', 'Hamad', 'Fatima', 'Aisha', 'Mariam', 'Noura', 'Layla', 'Ravi', 'Sanjay', 'Imran', 'Joseph', 'Maria', 'Arjun', 'Bilal', 'Chen', 'Dmitri', 'Sophie', 'Tariq'], ['Al-Mansoori', 'Al-Maktoum', 'Khan', 'Hussain', 'Al-Suwaidi', 'Nair', 'Kumar', 'Sharma', 'Fernandes', 'Santos', 'Al-Hashimi', 'Qureshi', 'Menon', 'Reyes', 'Malik', 'Al-Falasi', 'Pillai', 'Siddiqui', 'Wang', 'Petrov', 'Martin', 'Aziz']]
};
XS.nameSets = N;
/* r8: XS.name(set, seed, sex): sex 'f' | 'm' picks the first name from the women's / men's names of the set (a set without such names is used whole); no sex = the old mixed pick */
var FEM = {}; 'Julia Claudia Livia Cornelia Flavia Octavia Aemilia Fausta Edith Florence Mabel Ethel Lillian Gertrude Ada Winifred Violet Hilda Bridget Anna Emily Harriet Martha Clara Jennifer Jessica Ashley Maria Sarah Nicole Aisha Megan Emma Olivia Priya Chloe Sophie Hannah Zoe Niamh Grace Fiona Yuki Samantha Peggy Mei Fatima Ingrid Amara Elena Sofia Heike Sabine Petra Monika Alice Matilda Agnes Joan Isabel Margery Cecily Anne Jane Catherine Elizabeth Mary Margaret Dorothy Bess Mariam Noura Layla'.split(' ').forEach(function (n) { FEM[n] = 1; });
XS.name = function (set, seed, sex) { var s = N[set] || N.international, r = XS.rand((seed | 0) * 2654435761 + 99), first = s[0];
  if (sex === 'f' || sex === 'm') { var k = sex === 'f' ? '_f' : '_m', l = s[k] || (s[k] = first.filter(function (n) { return !!FEM[n] === (sex === 'f'); })); if (l.length) first = l; }
  return r.pick(first) + ' ' + r.pick(s[1]); };
/* sex of a figure for its name: given (`sex` on the person or its costume), else read from clear signs only (a dress or a bun: 'f'; a beard or moustache: 'm'), else unknown */
XS.sexOf = function (o, co) { var x = (o && o.sex) || (co && co.sex); if (x === 'f' || x === 'm') return x; if (!co) return null; if (co.garment === 'dress' || co.hairStyle === 'bun') return 'f'; if (co.beard || co.moustache) return 'm'; return null; };
})();

/* Living Cutaways engine — scene builder: display list, people behaviours, nav graph, lifts, stories, particles, actions, labels */
(function () {
'use strict';
var XS = window.XS, M = XS.mat, INK = XS.INK, TAU = XS.TAU, clamp = XS.clamp, hash = XS.hash, K = XS.kit, PI = Math.PI;
var BANDS = ['under', 'back', 'mid', 'front', 'fx'], STATIC = { back: 1, front: 1 };
function dev() { return !!window.__DEV; }
function fail(msg) { var e = new Error('[XS] ' + msg); if (dev()) throw e; console.error(e.message); }

XS.scenes = {}; XS.parts = {}; XS.manifest = XS.manifest || [];
XS.registerScene = function (def) {
  if (!def || !def.id) return fail('registerScene: missing id');
  if (!def.bounds || !(def.bounds.x1 > def.bounds.x0) || !(def.bounds.y1 > def.bounds.y0)) return fail('registerScene(' + def.id + '): bounds must be {x0,y0,x1,y1} with x1>x0, y1>y0 (metres, y up)');
  XS.scenes[def.id] = def; if (XS._onRegister) XS._onRegister(def);
};
XS.part = function (id, fn) { (XS.parts[id] = XS.parts[id] || []).push(fn); };

/* ---------- frames ---------- */
function Frame(S, fn, o) { this.S = S; this.fn = fn; this.x = 0; this.y = 0; this.rot = 0; this.scale = 1; this._tick = -1; this.parent = (o && o.parent) || null; this.bbox = (o && o.bbox) || null; }
Frame.prototype.update = function () {
  var S = this.S; if (this._tick === S.tick) return this; this._tick = S.tick;
  var r = this.fn(S.t, S); if (r) { if (r.length) { this.x = r[0]; this.y = r[1]; this.rot = r[2] || 0; this.scale = r[3] || 1; } else { this.x = r.x; this.y = r.y; this.rot = r.rot || 0; this.scale = r.scale || 1; } }
  if (this.parent) { var p = this.parent.update(), c = Math.cos(p.rot), s = Math.sin(p.rot), x = this.x * p.scale, y = this.y * p.scale; this.x = p.x + x * c - y * s; this.y = p.y + x * s + y * c; this.rot += p.rot; this.scale *= p.scale; }
  return this;
};
Frame.prototype.apply = function (g) { this.update(); g.translate(this.x, this.y); if (this.rot) g.rotate(this.rot); if (this.scale !== 1) g.scale(this.scale); };
Frame.prototype.toWorld = function (x, y, out) { this.update(); var c = Math.cos(this.rot), s = Math.sin(this.rot); out[0] = this.x + (x * c - y * s) * this.scale; out[1] = this.y + (x * s + y * c) * this.scale; return out; };

/* ---------- Track: closed-form movement timeline ---------- */
function Track(Hm) { this.segs = []; this.T = 0; this.x = 0; this.y = 0; this.facing = 1; this.u = 0; this.Hm = Hm || 1.75; this.mod = { carry: null, prop: undefined, note: null, frame: null, carryHow: null, carryColor: null }; this.started = false; }
var tp = Track.prototype;
tp.at = function (x, y, facing) { this.x = x; this.y = y; if (facing) this.facing = facing; this.started = true; return this; };
function segType(dx, dy) { var ax = Math.abs(dx), ay = Math.abs(dy); if (ay <= 0.14 * ax || (ax + ay) < 1e-6) return 0; if (ay > 1.5 * ax) return 2; return 1; }
tp._seg = function (o) { var m = this.mod; o.carry = m.carry; o.carryHow = m.carryHow; o.carryColor = m.carryColor; if (o.prop === undefined) o.prop = m.prop; if (o.note == null) o.note = m.note; o.frame = m.frame; this.segs.push(o); this.T = o.t1; return o; };
tp.walkTo = function (pts, o) {
  o = o || {}; if (typeof pts[0] === 'number') pts = [pts]; var speed = o.speed || 1.3, i;
  for (i = 0; i < pts.length; i++) {
    var x1 = pts[i][0], y1 = pts[i][1], dx = x1 - this.x, dy = y1 - this.y, len = Math.hypot(dx, dy); if (len < 1e-4) continue;
    var gaitName = o.gait, type = gaitName && (gaitName === 'float' || gaitName === 'swim' || gaitName === 'fly' || gaitName === 'crawl') ? 0 : segType(dx, dy), pose, sp = speed, cyc;
    if (type === 2) { pose = 'ladder'; sp = o.ladderSpeed || Math.min(speed, 1.3) * 0.38; cyc = XS.GAIT.ladder; }
    else if (type === 1) { pose = gaitName === 'run' ? 'run' : 'walk'; sp = speed * (o.stairFactor || 0.62); cyc = XS.GAIT.stairs; }
    else { pose = gaitName || (speed > 2.4 ? 'run' : 'walk'); cyc = XS.GAIT[pose] || XS.GAIT.walk; }
    if (Math.abs(dx) > 0.05) this.facing = type === 2 ? (dx * dy > 0 ? 1 : -1) /* r8: a climber faces the rungs of a leaning ladder, going up or down (was: kept the facing of the leg before) */ : (dx > 0 ? 1 : -1);
    if (type === 2 && o.face) this.facing = o.face; if (o.facing) this.facing = o.facing;
    var du = len / (cyc * this.Hm), dur = len / sp;
    this._seg({ k: 0, t0: this.T, t1: this.T + dur, x0: this.x, y0: this.y, x1: x1, y1: y1, pose: pose, slope: type === 1 ? dy / Math.abs(dx) : 0, facing: this.facing, u0: this.u, du: du, rot: (pose === 'float' || pose === 'swim') ? (Math.atan2(dy, Math.abs(dx)) - (pose === 'float' ? PI / 2 : 0)) * (pose === 'float' ? 0.85 : 1) : 0, prop: o.prop, note: o.note });
    this.u += du; this.x = x1; this.y = y1;
  }
  return this;
};
tp.hold = function (dur, pose, o) { o = o || {}; if (o.facing) this.facing = o.facing; if (!(dur > 0)) return this; this._seg({ k: 1, t0: this.T, t1: this.T + dur, x0: this.x, y0: this.y, x1: this.x, y1: this.y, pose: pose || 'stand', facing: this.facing, u0: this.u, du: 0, hidden: !!o.hidden, prop: o.prop, note: o.note, rot: o.rot || 0, slope: 0 }); return this; };
var TS = { i: 0 };
tp.eval = function (t, st) {
  var segs = this.segs, n = segs.length; if (!n) { st.x = this.x; st.y = this.y; st.pose = 'stand'; st.facing = this.facing; st.moving = false; st.hidden = false; st.frame = this.mod.frame; return st; }
  if (t < 0) t = 0; var lo = 0, hi = n - 1; if (t >= this.T) lo = n - 1; else while (lo < hi) { var mid = (lo + hi) >> 1; if (segs[mid].t1 <= t) lo = mid + 1; else hi = mid; }
  var s = segs[lo], f = s.t1 > s.t0 ? clamp((t - s.t0) / (s.t1 - s.t0), 0, 1) : 1;
  st.x = s.x0 + (s.x1 - s.x0) * f; st.y = s.y0 + (s.y1 - s.y0) * f; st.pose = s.pose; st.facing = s.facing; st.slope = s.slope; st.u = s.u0 + s.du * f; st.moving = s.k === 0 && t < this.T; if (s.k === 0 && t >= this.T) st.pose = (s.pose === 'float' || s.pose === 'swim') ? s.pose : 'stand';
  st.hidden = !!s.hidden; st.carry = s.carry; st.carryHow = s.carryHow; st.carryColor = s.carryColor; st.prop = s.prop; st.note = s.note; st.frame = s.frame; st.rot = s.rot || 0; return st;
};
XS.Track = Track;

/* actor builder for stories (thin chainable wrapper over Track) */
function Actor(track, person) { this.track = track; this.person = person; }
var ap = Actor.prototype;
ap.at = function (x, y, facing) { this.track.at(x, y, facing); return this; };
ap.walkTo = function (x, y, o) { if (typeof x === 'number') this.track.walkTo([[x, y]], o); else this.track.walkTo(x, y); return this; };
ap.runTo = function (x, y, o) { if (typeof x !== 'number') { o = Object.assign({}, y || {}); o.speed = o.speed || 3.6; this.track.walkTo(x, o); return this; } o = Object.assign({}, o || {}); o.speed = o.speed || 3.6; return this.walkTo(x, y, o); };
ap.wait = function (dur, pose, o) { this.track.hold(dur, pose || 'stand', o); return this; };
ap.pose = function (pose, dur, o) { this.track.hold(dur, pose, o); return this; };
ap.hide = function (dur) { this.track.hold(dur, 'stand', { hidden: true }); return this; };
ap.face = function (d) { this.track.facing = d < 0 ? -1 : 1; return this; };
ap.carry = function (item, how, color) { var m = this.track.mod; m.carry = item || null; m.carryHow = how || null; m.carryColor = color || null; return this; };
ap.prop = function (name) { this.track.mod.prop = name === undefined ? undefined : name; return this; };
ap.note = function (text) { this.track.mod.note = text || null; return this; };
/* attach to a moving frame: subsequent coordinates are local to the frame. Pass null to detach (give world x,y to continue from) */
ap.attach = function (frame, x, y) { this.track.mod.frame = frame || null; if (x != null) { this.track.x = x; this.track.y = y; } return this; };
ap.teleport = function (x, y) { this.track.x = x; this.track.y = y; return this; };
/* hold until absolute story time t (to synchronise actors) */
ap.until = function (t, pose, o) { var d = t - this.track.T; if (d > 0) this.track.hold(d, pose || 'stand', o); return this; };
ap.time = function () { return this.track.T; };

/* ---------- Scene ---------- */
function Scene(def) {
  this.def = def; this.id = def.id; this.bounds = def.bounds; this.t = 0; this.dt = 0; this.tick = 0; this.state = {}; this._state0 = '{}';
  this.items = { under: [], back: [], mid: [], front: [], fx: [] }; this._seq = 0; this.people = []; this.frames = [];
  this.floors = {}; this.floorList = []; this.links = []; this.pois = []; this.agents = []; this.lifts = {}; this.liftList = []; this.stories = []; this.emitters = [];
  this.actions = []; this.actionMap = {}; this.hotspots = []; this.zones = []; this.tour = def.tour || []; this.errors = []; this._errSeen = {}; this._routeCache = new Map(); this.staticVersion = 0; this._pid = 0; this._nameSeed = XS.strHash(def.id); this.nameSet = def.nameSet || 'international';
  this.kit = K; this.mat = M; this.ui = { labels: true, following: null, speed: 1 }; this.overlays = []; this.crowds = [];
}
var sp = Scene.prototype;
sp._err = function (item, e) { var key = item.name || ('item#' + item.seq); if (this._errSeen[key]) { this._errSeen[key].count++; return; } var rec = { name: key, band: item.band, message: String(e && e.message || e), count: 1 }; this._errSeen[key] = rec; this.errors.push(rec); console.error('[XS] draw error in "' + key + '" (' + item.band + '): ' + rec.message); };
/* core primitive */
sp.draw = function (band, opts, fn) {
  if (typeof opts === 'function') { fn = opts; opts = {}; }
  opts = opts || {}; if (!this.items[band]) return fail('S.draw: unknown band "' + band + '" (use under|back|mid|front|fx)');
  if (typeof fn !== 'function') return fail('S.draw: draw function missing' + (opts.name ? ' for ' + opts.name : ''));
  var it = { band: band, z: opts.z || 0, seq: this._seq++, name: opts.name || null, fn: fn, minPx: opts.minPx || 0, maxPx: opts.maxPx || Infinity, frame: opts.frame || null, x0: -Infinity, y0: -Infinity, x1: Infinity, y1: Infinity, kind: 0, ref: null, cull: true,
    /* r8 (dynamic bands): hidden = off the band; when(t, S) -> false = off the band this frame; behind [x0,y0,x1,y1] = off while the view lies inside that rect (the item is covered there);
       bake (under only) true | px/m = painted into the kept background while the camera rests (below that zoom) */
    hidden: !!opts.hidden, when: typeof opts.when === 'function' ? opts.when : null, behind: opts.behind && opts.behind.length === 4 ? opts.behind : null, bake: band === 'under' ? opts.bake || 0 : 0 };
  var bb = opts.bbox;
  if (!bb && !opts.frame && opts.bbox !== false) { bb = XS.measure(fn, STATIC[band] ? null : [0, 0.7, 1.9, 3.3, 5.1, 8.3, 13.7]); if (bb && !STATIC[band]) { var px = (bb[2] - bb[0]) * 0.1 + 0.2, py = (bb[3] - bb[1]) * 0.1 + 0.2; bb = [bb[0] - px, bb[1] - py, bb[2] + px, bb[3] + py]; } }
  if (bb) { if (!(isFinite(bb[0]) && isFinite(bb[1]) && isFinite(bb[2]) && isFinite(bb[3]))) return fail('S.draw: non-finite bbox' + (opts.name ? ' for ' + opts.name : '')); it.x0 = Math.min(bb[0], bb[2]); it.y0 = Math.min(bb[1], bb[3]); it.x1 = Math.max(bb[0], bb[2]); it.y1 = Math.max(bb[1], bb[3]); }
  else it.cull = false;
  if (opts.frame && opts.frame.bbox) { var fb = opts.frame.bbox; it.x0 = fb[0]; it.y0 = fb[1]; it.x1 = fb[2]; it.y1 = fb[3]; it.cull = true; }
  this.items[band].push(it); return it;
};
sp.under = function (o, fn) { return this.draw('under', o, fn); };
/* r8: the kept background (def.background, g.later pictures, baked under items) is repainted in the next frame instead of within 10 frames */
sp.redrawBackground = function () { if (XS.rt) XS.rt._bgFresh = true; };
sp.back = function (o, fn) { return this.draw('back', o, fn); };
sp.mid = function (o, fn) { return this.draw('mid', o, fn); };
sp.front = function (o, fn) { return this.draw('front', o, fn); };
sp.fx = function (o, fn) { return this.draw('fx', o, fn); };
sp.frame = function (fn, o) { var f = new Frame(this, fn, o); this.frames.push(f); return f; };
sp.redrawStatic = function () { this.staticVersion++; };
sp._sort = function () { for (var i = 0; i < BANDS.length; i++) this.items[BANDS[i]].sort(function (a, b) { return (a.z - b.z) || (a.seq - b.seq); }); };

/* ---------- people ---------- */
function resolveCostume(c, i, r) {
  if (typeof c === 'function') c = c(i, r);
  if (typeof c === 'string') { if (!XS.costume[c]) { fail('unknown costume preset "' + c + '"'); c = {}; } else c = XS.costume[c](r ? r.int(0, 1e6) : i * 131 + 7); }
  return XS.normCostume(c || XS.costume.tourist(i * 131 + 7));
}
sp._person = function (o, ctrl) {
  var id = this._pid++, seed = o.seed != null ? o.seed : XS.strHash(this.id) % 9973 + id * 37, costume = resolveCostume(o.costume, id, null);
  var p = { kind: 'person', id: id, name: o.name || XS.name(o.nameSet || this.nameSet, seed + this._nameSeed, XS.sexOf(o, costume)), role: o.role || '', note: o.note || '', noteFn: typeof o.note === 'function' ? o.note : null, costume: costume, ctrl: ctrl, seed: seed, phase: o.phase != null ? o.phase : hash(seed, 3) * 20,
    st: { x: 0, y: 0, facing: o.facing || 1, pose: 'stand', t: 0, u: 0, costume: costume, carry: o.carry || null, carryHow: o.carryHow || null, carryColor: o.carryColor || null, prop: o.prop, propColor: o.propColor, slope: 0, moving: false, seed: seed % 1000, rot: 0, scale: o.scale || 1, hidden: false, note: null, frame: null, phase0: o.phase || 0 },
    wx: 0, wy: 0, scale0: o.scale || 1, frame: o.frame || null, hiddenFn: o.hidden || null, o: o, Hm: XS.personHeight(costume) * (o.scale || 1), story: null, critter: o.critter || null, critterOpts: o.critterOpts || null, _w: [0, 0], opts: o };
  this.people.push(p);
  var S = this, it = { band: o.band || 'mid', z: o.z == null ? 50 : o.z, seq: this._seq++, name: 'person:' + p.name, fn: null, minPx: o.minPx || 0, maxPx: o.maxPx || Infinity, frame: null, x0: 0, y0: 0, x1: 0, y1: 0, kind: 1, ref: p, cull: true };
  this.items[it.band].push(it); p.item = it; return p;
};
/* evaluate a person's state at the current scene time; returns false if hidden */
sp._evalPerson = function (p) {
  var t = this.t, st = p.st, o = p.o, c = p.ctrl;
  st.t = t + p.phase; st.note = null;
  if (c.type === 0) { // static poser
    /* transient flags are reset every frame (r3), before at()/pose() run: a pose fn that returns hidden/rot/u/scale in one branch only does not leave them stuck. carry/prop/facing stay sticky (documented). */
    st.hidden = false; st.rot = 0; st.moving = false; st.scale = p.scale0;
    var at = c.at; if (typeof at === 'function') at = at(t, this); st.x = at[0]; st.y = at[1];
    var pose = c.pose; if (typeof pose === 'function') { pose = pose(t, this); if (pose && typeof pose === 'object') { if (pose.facing) st.facing = pose.facing; if ('carry' in pose) st.carry = pose.carry; if ('prop' in pose) st.prop = pose.prop; if (pose.note) st.note = pose.note; if (pose.hidden) st.hidden = true; if (pose.at) { st.x = pose.at[0]; st.y = pose.at[1]; } if (pose.rot != null) st.rot = pose.rot; if (pose.u != null) { st.u = pose.u; st.moving = true; } if (pose.scale > 0) st.scale = p.scale0 * pose.scale; pose = pose.pose; } }
    st.pose = pose || 'stand'; if (typeof c.facing === 'function') st.facing = c.facing(t, this); st.frame = p.frame;
  } else if (c.type === 1) { // track (walker / actor)
    var tt = c.clock ? c.clock(t, this) : t + (c.offset || 0);
    if (tt == null || tt < 0) { if (c.idleHidden) { st.hidden = true; return false; } tt = 0; }
    if (c.loop) { tt = tt % c.loop; }
    c.track.eval(tt, st); if (!st.frame) st.frame = p.frame;
  } else if (c.type === 2) { // agent
    var a = c.agent; st.x = a.x; st.y = a.y; st.pose = a.pose; st.facing = a.facing; st.u = a.u; st.slope = a.slope; st.moving = a.moving; st.hidden = a.hidden; st.note = a.note; st.frame = null; st.prop = a.prop; st.carry = a.carry;
  }
  if (p.hiddenFn) st.hidden = !!p.hiddenFn(t, this);
  /* world position is kept up to date even while hidden (follow camera tracks a hidden person) */
  if (st.frame) { st.frame.toWorld(st.x, st.y, p._w); p.wx = p._w[0]; p.wy = p._w[1]; } else { p.wx = st.x; p.wy = st.y; }
  return !st.hidden;
};
sp.personNote = function (p) { var st = p.st; if (p.noteFn) return p.noteFn(this.t, this, p); return st.note || p.note || ''; };
sp.person = function (o) {
  if (!o || (!o.at && !o.frame)) return fail('S.person: needs at:[x,y] (or a function of t)');
  return this._person(o, { type: 0, at: o.at || [0, 0], pose: o.pose || 'stand', facing: typeof o.facing === 'function' ? o.facing : null });
};
sp.walker = function (o) {
  if (!o || !o.route || o.route.length < 2) return fail('S.walker: route needs at least 2 points');
  var p = this._person(o, { type: 1, track: null, loop: 0, offset: 0 }), tr = new Track(p.Hm), r = o.route, n = r.length, stops = {}, i, mode = o.mode || 'loop', wo = { speed: o.speed || 1.3, gait: o.gait };
  (o.stops || []).forEach(function (s) { stops[s.i] = s; });
  if (o.carry) { tr.mod.carry = o.carry; tr.mod.carryHow = o.carryHow || null; tr.mod.carryColor = o.carryColor || null; } if (o.prop !== undefined) tr.mod.prop = o.prop;
  function stop(i) { var s = stops[i]; if (s) tr.hold(s.dur || 2, s.pose || 'stand', s); }
  tr.at(r[0][0], r[0][1], o.facing || (r[1][0] >= r[0][0] ? 1 : -1)); stop(0);
  for (i = 1; i < n; i++) { tr.walkTo([r[i]], wo); stop(i); }
  if (mode === 'pingpong') { for (i = n - 2; i >= 0; i--) { tr.walkTo([r[i]], wo); if (i > 0) stop(i); } }
  else if (mode === 'loop') { if (Math.hypot(r[n - 1][0] - r[0][0], r[n - 1][1] - r[0][1]) > 0.01) tr.walkTo([r[0]], wo); }
  else if (mode === 'restart') { if (o.gap) tr.hold(o.gap, 'stand', { hidden: true }); }
  p.ctrl.track = tr; p.ctrl.loop = mode === 'once' ? 0 : tr.T; p.ctrl.offset = o.offset != null ? o.offset : hash(p.seed, 11) * tr.T; if (o.clock) p.ctrl.clock = o.clock; p.ctrl.idleHidden = !!o.idleHidden; p.track = tr;
  return p;
};
/* scripted story */
sp.story = function (o) {
  if (!o || !o.actors) return fail('S.story: needs actors');
  var S = this, actors = {}, list = [], key, st = { name: o.name || 'story', actors: actors, loop: 0, people: list };
  for (key in o.actors) { var spec = o.actors[key]; spec = Object.assign({}, spec); var p = this._person(spec, { type: 1, track: null, loop: 0, offset: 0, clock: o.clock || null, idleHidden: !!o.idleHidden }); p.track = p.ctrl.track = new Track(p.Hm); if (spec.carry) p.track.mod.carry = spec.carry; if (spec.prop !== undefined) p.track.mod.prop = spec.prop; p.story = st; actors[key] = new Actor(p.track, p); list.push(p); }
  if (o.script) o.script(actors, this);
  var T = 0; list.forEach(function (p) { T = Math.max(T, p.track.T); });
  st.loop = o.loop === false ? 0 : (o.loop || T); st.duration = T;
  list.forEach(function (p) { p.ctrl.loop = st.loop; p.ctrl.offset = o.offset || 0; if (!p.track.started && dev()) console.warn('[XS] story "' + st.name + '": actor ' + p.name + ' has no .at(x,y)'); });
  if (o.update) { var upd = o.update; this._updaters.push(function (t, dt) { upd(st.loop ? t % st.loop : t, actors, S); }); }
  this.stories.push(st); return st;
};

/* ---------- nav graph ---------- */
/* S.floor(id, x0, x1, y, o): y may be [yAtX0, yAtX1] (or o.y1 = height at x1) for a straight sloping floor */
sp.floor = function (id, x0, x1, y, o) {
  o = o || {}; if (this.floors[id]) return fail('S.floor: duplicate id ' + id);
  var ya = y, yb = y; if (Array.isArray(y)) { ya = y[0]; yb = y[1]; } else if (o.y1 != null) yb = o.y1;
  if (!(isFinite(ya) && isFinite(yb))) return fail('S.floor(' + id + '): y must be a number or [y0, y1]');
  if (x1 < x0) { var tx = x0; x0 = x1; x1 = tx; var ty = ya; ya = yb; yb = ty; }
  var f = { id: id, x0: x0, x1: x1, y: ya, ya: ya, yb: yb, k: x1 > x0 ? (yb - ya) / (x1 - x0) : 0, links: [], label: o.label || id, pois: [], idx: this.floorList.length, wander: o.wander !== false };
  f.yAt = function (x) { return this.k ? this.ya + this.k * ((x < this.x0 ? this.x0 : x > this.x1 ? this.x1 : x) - this.x0) : this.ya; };
  this.floors[id] = f; this.floorList.push(f); return f;
};
function fy(f, x) { return f.k ? f.yAt(x) : f.y; }
sp.link = function (a, xa, b, xb, type, o) {
  o = o || {}; var fa = this.floors[a], fb = this.floors[b]; if (!fa || !fb) return fail('S.link: unknown floor ' + (fa ? b : a));
  type = type || 'stairs'; var oneWay = o.oneWay == null ? type === 'escalator' : o.oneWay;
  var pts = [[xa, fy(fa, xa)]].concat(o.via || []).concat([[xb, fy(fb, xb)]]);
  var l = { a: fa, xa: xa, b: fb, xb: xb, type: type, pts: pts, lift: null, speed: o.speed, rev: null, face: o.face || 0 };
  fa.links.push(l); this.links.push(l);
  if (!oneWay) { var r = { a: fb, xa: xb, b: fa, xb: xa, type: type, pts: pts.slice().reverse(), lift: null, speed: o.speed, rev: l }; l.rev = r; fb.links.push(r); this.links.push(r); }
  this._routeCache.clear(); return l;
};
sp.poi = function (floorId, x, o) { o = o || {}; var f = this.floors[floorId]; if (!f) return fail('S.poi: unknown floor ' + floorId); var p = { floor: f, x: x, pose: o.pose || 'stand', dur: o.dur || [4, 12], facing: o.facing || 0, note: o.note || '', prop: o.prop, carry: o.carry || null, user: null, tag: o.tag || null, weight: o.weight || 1 }; if (typeof p.dur === 'number') p.dur = [p.dur, p.dur]; f.pois.push(p); this.pois.push(p); return p; };
/* first link to take from floor a to reach floor b (BFS over links) */
sp._route = function (a, b, variant) {
  var key = a.idx * 4096 + b.idx + (variant || 0) * 16777216, hit = this._routeCache.get(key); if (hit !== undefined) return hit;
  var prev = new Map(), q = [a], qi = 0, found = false; prev.set(a, null);
  while (qi < q.length && !found) { var f = q[qi++], n = f.links.length; for (var i = 0; i < n; i++) { var l = f.links[(i + (variant || 0)) % n]; if (!prev.has(l.b)) { prev.set(l.b, l); if (l.b === b) { found = true; break; } q.push(l.b); } } }
  var res = null; if (found) { var cur = b; while (prev.get(cur) && prev.get(cur).a !== a) cur = prev.get(cur).a; res = prev.get(cur); }
  this._routeCache.set(key, res); return res;
};
sp.lift = function (o) {
  if (!o || !o.id || !o.floors || o.floors.length < 2) return fail('S.lift: needs id and floors:[floorId,...]');
  var S = this, stops = o.floors.map(function (f) { var fl = S.floors[f]; if (!fl) fail('S.lift: unknown floor ' + f); return fl; }), w = o.w || 1.6, h = o.h || 2.3, side = o.side || -1;
  stops.sort(function (a, b) { return a.y - b.y; });
  var L = { id: o.id, x: o.x, w: w, h: h, stops: stops, y: stops[0].y, v: 0, speed: o.speed || 1.6, door: 0, doorTime: o.doorTime || 2.6, state: 'idle', at: 0, target: -1, timer: 0, calls: stops.map(function () { return 0; }), riders: 0, capacity: o.capacity || 6, side: side, patrol: o.patrol !== false, patrolWait: o.patrolWait || 5, idleT: 0, pdir: 1, opts: o, frame: null, top: o.top == null ? stops[stops.length - 1].y + h + 1.2 : o.top };
  L.frame = this.frame(function () { return [L.x, L.y, 0]; });
  this.lifts[o.id] = L; this.liftList.push(L);
  for (var i = 0; i < stops.length; i++) for (var j = 0; j < stops.length; j++) if (i !== j) { var l = { a: stops[i], xa: o.x + side * (w / 2 + 0.5), b: stops[j], xb: o.x + side * (w / 2 + 0.5), type: 'lift', pts: null, lift: L, from: i, to: j }; stops[i].links.push(l); this.links.push(l); }
  this._routeCache.clear();
  if (o.draw !== false) {
    var y0 = stops[0].y, y1 = L.top, col = o.color, style = o.style;
    this.draw('mid', { z: o.z == null ? 40 : o.z, bbox: [o.x - w, y0 - 1, o.x + w + 1.2, y1 + 0.5], name: 'lift:' + o.id }, typeof o.draw === 'function' ? function (g, t) { o.draw(g, L, t); } : function (g) {
      K.liftCar(g, L.x, L.y, w, h, { color: col, door: L.door, top: y1, style: style });
      if (o.counterweight !== false) { var span = stops[stops.length - 1].y - y0, cy = y0 + span - (L.y - y0) + h * 0.3, cx = L.x + (o.cwSide || 1) * (w / 2 + 0.28); g.line(cx, cy + 0.9, cx, y1, { stroke: INK, lw: 'fine' }); g.rect(cx - 0.14, cy, 0.28, 0.9, { fill: M.castIron.base, stroke: INK, lw: 'fine' }); K.pulley(g, L.x + (o.cwSide || 1) * (w / 4 + 0.14), y1, w / 4 + 0.14, -L.y / (w / 4 + 0.14), { color: 'iron' }); }
    });
    if (o.doors !== false) this.draw('mid', { z: o.zFront == null ? 60 : o.zFront, bbox: [o.x - w, y0 - 1, o.x + w, y1], name: 'liftdoors:' + o.id, minPx: 6 }, function (g) { K.liftDoors(g, L.x, L.y, w, h, { color: col, door: L.door, style: style, alpha: o.doorAlpha == null ? 0.55 : o.doorAlpha }); });
  }
  return L;
};
function liftReset(L) { L.y = L.stops[0].y; L.v = 0; L.door = 0; L.state = 'idle'; L.at = 0; L.target = -1; L.timer = 0; L.riders = 0; L.idleT = 0; L.pdir = 1; for (var i = 0; i < L.calls.length; i++) L.calls[i] = 0; }
function liftStep(L, dt) {
  var i, n = L.stops.length;
  if (L.state === 'doors') { L.timer -= dt; var T = L.doorTime, e = T - L.timer; L.door = e < 0.6 ? e / 0.6 : L.timer < 0.6 ? Math.max(0, L.timer / 0.6) : 1; if (L.timer <= 0) { L.state = 'idle'; L.door = 0; L.idleT = 0; } return; }
  if (L.state === 'idle') {
    var best = -1, bd = 1e9; for (i = 0; i < n; i++) if (L.calls[i] > 0) { var d = Math.abs(L.stops[i].y - L.y); if (d < bd) { bd = d; best = i; } }
    if (best < 0 && L.patrol) { L.idleT += dt; if (L.idleT > L.patrolWait) { if (L.at + L.pdir < 0 || L.at + L.pdir >= n) L.pdir = -L.pdir; best = L.at + L.pdir; } }
    if (best >= 0) { if (best === L.at && Math.abs(L.stops[best].y - L.y) < 0.01) { L.calls[best] = 0; L.state = 'doors'; L.timer = L.doorTime; } else { L.target = best; L.state = 'moving'; } }
    return;
  }
  if (L.state === 'moving') {
    var ty = L.stops[L.target].y, dy = ty - L.y, dir = dy > 0 ? 1 : -1, dist = Math.abs(dy), vmax = Math.min(L.speed, Math.sqrt(2 * 1.2 * dist) + 0.15); L.v += clamp(vmax - L.v, -3 * dt, 1.2 * dt); if (L.v > vmax) L.v = vmax;
    var step = L.v * dt; if (step >= dist) { L.y = ty; L.v = 0; L.at = L.target; L.calls[L.target] = 0; L.state = 'doors'; L.timer = L.doorTime; } else L.y += dir * step;
  }
}
/* autonomous wanderers */
sp.wander = function (o) {
  o = o || {}; var S = this, n = o.n || 10, r = XS.rand(o.seed == null ? 1234 + this.agents.length : o.seed), fl = (o.floors || this.floorList.filter(function (f) { return f.wander; }).map(function (f) { return f.id; })).map(function (id) { var f = S.floors[id]; if (!f) fail('S.wander: unknown floor ' + id); return f; }), out = [], i;
  if (!fl.length) return fail('S.wander: no floors');
  var total = 0; fl.forEach(function (f) { total += f.x1 - f.x0; });
  for (i = 0; i < n; i++) {
    var pick = r() * total, f = fl[0], k; for (k = 0; k < fl.length; k++) { pick -= fl[k].x1 - fl[k].x0; if (pick <= 0) { f = fl[k]; break; } }
    var cseed = r.int(0, 1e6), cos = o.costume, costume = typeof cos === 'function' ? cos(i, r) : typeof cos === 'string' ? XS.costume[cos](cseed) : (Array.isArray(cos) ? XS.costume[r.pick(cos)](cseed) : cos);
    var a = { floor: f, x: f.x0 + 0.4 + r() * Math.max(0.1, f.x1 - f.x0 - 0.8), y: 0, facing: r.sign(), pose: 'stand', u: 0, slope: 0, moving: false, hidden: false, note: '', prop: undefined, carry: null, state: 'idle', timer: r() * 6, tx: 0, dest: null, destX: 0, link: null, ls: 0, lpts: null, lseg: 0, poi: null, lift: null, speed: (o.speed ? o.speed[0] + r() * (o.speed[1] - o.speed[0]) : 1.0 + r() * 0.5), r: XS.rand(cseed + 17), floors: fl, idle: o.idle || [2, 9], idlePoses: o.idlePoses || ['stand', 'stand', 'talk', 'stand', 'listen'], roam: o.roam == null ? 0.4 : o.roam, usePois: o.pois !== false, tag: o.tag || null, variant: i % 3, notes: o.notes || null, Hm: 1.75, idx: this.agents.length, init: null, carry0: o.carry || null };
    a.y = fy(f, a.x); a.init = { floor: a.floor, x: a.x, facing: a.facing, timer: a.timer };
    var p = this._person({ costume: costume, name: o.names ? o.names[i] : undefined, nameSet: o.nameSet, role: typeof o.role === 'function' ? o.role(i) : o.role, z: o.z, seed: cseed, minPx: o.minPx, scale: o.scale }, { type: 2, agent: a });
    a.Hm = p.Hm; a.person = p; a.carry = a.carry0; this.agents.push(a); out.push(p);
  }
  return out;
};
function agentReset(a) { var i = a.init; a.floor = i.floor; a.x = i.x; a.y = fy(i.floor, i.x); a.facing = i.facing; a.timer = i.timer; a.state = 'idle'; a.pose = 'stand'; a.u = 0; a.moving = false; a.hidden = false; a.note = ''; a.link = null; a.dest = null; if (a.poi) { a.poi.user = null; a.poi = null; } a.lift = null; a.prop = undefined; a.carry = a.carry0; a.r = XS.rand(a.person.seed + 17); }
function agentChoose(S, a) {
  var r = a.r, poi = null, i;
  if (a.usePois && S.pois.length && r() < 0.6) { var c = [], tw = 0; for (i = 0; i < S.pois.length; i++) { var q = S.pois[i]; if (!q.user && a.floors.indexOf(q.floor) >= 0 && (!q.tag || q.tag === a.tag) && (q.floor === a.floor || S._route(a.floor, q.floor, a.variant))) { c.push(q); tw += q.weight; } } if (c.length) { var pk = r() * tw; for (i = 0; i < c.length; i++) { pk -= c[i].weight; if (pk <= 0) { poi = c[i]; break; } } poi = poi || c[0]; } }
  if (poi) { poi.user = a; a.poi = poi; a.dest = poi.floor; a.destX = poi.x; }
  else { var f = a.floor; if (a.floors.length > 1 && r() < a.roam) { f = r.pick(a.floors); if (f !== a.floor && !S._route(a.floor, f, a.variant)) f = a.floor; } a.dest = f; a.destX = f.x0 + 0.4 + r() * Math.max(0.1, f.x1 - f.x0 - 0.8); a.poi = null; }
  agentNext(S, a);
}
function agentNext(S, a) { // decide next leg from current floor
  if (a.floor === a.dest) { a.tx = a.destX; a.link = null; a.state = 'walk'; a.note = a.poi && a.poi.note ? 'Heading over: ' + a.poi.note : ''; return; }
  var l = S._route(a.floor, a.dest, a.variant); if (!l) { a.dest = a.floor; a.destX = a.x; a.state = 'idle'; a.timer = 2; return; }
  a.link = l; a.tx = l.type === 'lift' ? l.xa + l.lift.side * a.r() * 1.2 : l.xa; a.state = 'walk'; a.note = 'On the way to ' + a.dest.label;
}
function agentStep(S, a, dt) {
  var st = a.state, d, step;
  if (st === 'idle' || st === 'poi') { a.moving = false; a.timer -= dt; if (a.timer <= 0) { if (a.poi) { a.poi.user = null; a.poi = null; a.prop = undefined; a.carry = a.carry0; } agentChoose(S, a); } return; }
  if (st === 'walk') {
    d = a.tx - a.x; step = a.speed * dt; a.pose = 'walk'; a.moving = true; var fk = a.floor.k; a.slope = fk && (fk > 0.14 || fk < -0.14) ? (d > 0 ? fk : -fk) : 0;
    if (Math.abs(d) <= step) { a.x = a.tx; a.u += Math.abs(d) / (XS.GAIT.walk * a.Hm);
      if (a.link) { var l = a.link; if (l.type === 'lift') { a.state = 'waitlift'; a.lift = l.lift; a.pose = 'stand'; a.moving = false; a.facing = -l.lift.side; l.lift.calls[l.from]++; a.note = 'Waiting for the lift to ' + a.dest.label; }
        else if (l.type === 'door' && Math.abs(l.pts[0][0] - l.pts[l.pts.length - 1][0]) < 0.3 && Math.abs(fy(l.a, l.xa) - fy(l.b, l.xb)) < 0.05) { a.floor = l.b; a.x = l.xb; a.y = fy(l.b, l.xb); agentNext(S, a); }
        else { a.state = 'link'; a.lpts = l.pts; a.lseg = 0; a.ls = 0; } }
      else { var p = a.poi, r = a.r; a.moving = false; if (p) { a.state = 'poi'; a.pose = p.pose; a.timer = p.dur[0] + r() * (p.dur[1] - p.dur[0]); if (p.facing) a.facing = p.facing; a.note = p.note; if (p.prop !== undefined) a.prop = p.prop; if (p.carry) a.carry = p.carry; } else { a.state = 'idle'; a.pose = r.pick(a.idlePoses); a.timer = a.idle[0] + r() * (a.idle[1] - a.idle[0]); a.note = a.notes ? r.pick(a.notes) : ''; if (r() < 0.5) a.facing = -a.facing; } }
    } else { a.x += d > 0 ? step : -step; a.facing = d > 0 ? 1 : -1; a.u += step / (XS.GAIT.walk * a.Hm); }
    if (fk) a.y = a.floor.yAt(a.x);
    return;
  }
  if (st === 'link') {
    var pts = a.lpts, p0 = pts[a.lseg], p1 = pts[a.lseg + 1], dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.hypot(dx, dy) || 1e-6, type = a.link.type, ty = segType(dx, dy), sp2;
    a.moving = true;
    if (type === 'escalator') { sp2 = a.link.speed || 0.65; a.pose = 'stand'; a.slope = 0; a.moving = false; }
    else if (ty === 2 || type === 'ladder') { sp2 = Math.min(a.speed, 1.3) * 0.38; a.pose = 'ladder'; a.slope = 0; a.u += sp2 * dt / (XS.GAIT.ladder * a.Hm); }
    else if (ty === 1) { sp2 = a.speed * 0.62; a.pose = 'walk'; a.slope = dy / Math.abs(dx); a.u += sp2 * dt / (XS.GAIT.stairs * a.Hm); }
    else { sp2 = a.speed; a.pose = 'walk'; a.slope = 0; a.u += sp2 * dt / (XS.GAIT.walk * a.Hm); }
    if (a.pose === 'ladder') { if (a.link.face) a.facing = a.link.face; else if (Math.abs(dx) > 0.05 && Math.abs(dy) > 1e-6) a.facing = dx * dy > 0 ? 1 : -1; } /* r8: face the rungs (S.link option face: 1 | -1 for a vertical ladder) */
    else if (Math.abs(dx) > 0.05) a.facing = dx > 0 ? 1 : -1;
    a.ls += sp2 * dt; if (a.ls >= len) { a.ls -= len; a.lseg++; if (a.lseg >= pts.length - 1) { a.floor = a.link.b; a.x = a.link.xb; a.y = fy(a.floor, a.x); a.slope = 0; agentNext(S, a); return; } p0 = pts[a.lseg]; p1 = pts[a.lseg + 1]; dx = p1[0] - p0[0]; dy = p1[1] - p0[1]; len = Math.hypot(dx, dy) || 1e-6; }
    var f = clamp(a.ls / len, 0, 1); a.x = p0[0] + dx * f; a.y = p0[1] + dy * f; return;
  }
  if (st === 'waitlift') { var L = a.lift, l2 = a.link; a.moving = false; a.pose = 'stand';
    if (L.state === 'doors' && L.at === l2.from && L.door > 0.8 && L.riders < L.capacity && L.timer > 0.9) { a.state = 'ride'; L.riders++; L.calls[l2.to]++; a.rx = (a.r() - 0.5) * (L.w - 0.6); a.note = 'Riding the lift to ' + a.dest.label; a.facing = L.side; a.x = L.x + a.rx; }
    else if (L.calls[l2.from] <= 0 && !(L.state === 'doors' && L.at === l2.from)) L.calls[l2.from] = 1;
    return; }
  if (st === 'ride') { var L2 = a.lift; a.x = L2.x + a.rx; a.y = L2.y; a.pose = 'stand'; a.moving = false;
    if (L2.state === 'doors' && L2.at === a.link.to && L2.door > 0.8) { L2.riders--; a.floor = a.link.b; a.y = fy(a.floor, L2.x + a.rx); a.lift = null; a.x = L2.x + a.rx; a.link = null; agentNext(S, a); if (a.state === 'walk' && a.link == null && a.dest === a.floor) { /* walk out */ } }
    else if (L2.state === 'idle' && L2.calls[a.link.to] <= 0) L2.calls[a.link.to] = 1;
    return; }
}

/* ---------- particles (stateless, closed-form) ---------- */
var EK = {
  smoke: { vel: [0, 1.6], spread: 0.35, life: 6, size: 0.45, grow: 3.5, color: '#5b5f6e', alpha: 0.5, wind: 1, gravity: 0 },
  steam: { vel: [0, 2.0], spread: 0.45, life: 2.4, size: 0.25, grow: 3.2, color: '#f6f8f8', alpha: 0.6, wind: 0.5, gravity: 0 },
  exhaust: { vel: [0, 3], spread: 0.6, life: 3, size: 0.4, grow: 4, color: '#d9d4c7', alpha: 0.45, wind: 1, gravity: 0 },
  spark: { vel: [0, 2.5], spread: 2.4, life: 0.7, size: 0.035, grow: 0, color: '#ffd34d', alpha: 1, wind: 0, gravity: -9.8, streak: 0.06 },
  drip: { vel: [0, 0], spread: 0.03, life: 1.1, size: 0.035, grow: 0, color: '#8fd4f5', alpha: 0.9, wind: 0, gravity: -9.8, streak: 0.03 },
  spray: { vel: [2, 3], spread: 1.2, life: 1.2, size: 0.07, grow: 0.6, color: '#eef8fb', alpha: 0.8, wind: 0, gravity: -9.8 },
  dust: { vel: [0, 0.4], spread: 0.5, life: 3, size: 0.3, grow: 2.5, color: '#b9a27c', alpha: 0.35, wind: 0.3, gravity: 0 },
  bubble: { vel: [0, 0.6], spread: 0.12, life: 4, size: 0.04, grow: 0.6, color: '#e8f6fa', alpha: 0.8, wind: 0, gravity: 0, ring: true, wobble: 0.08 },
  flame: { vel: [0, 1.5], spread: 0.3, life: 0.55, size: 0.24, grow: -0.75, color: '#ffd34d', color2: '#e2502a', alpha: 0.9, wind: 0, gravity: 0 },
  rain: { vel: [-1.5, -11], spread: 0.3, life: 1.2, size: 0.02, grow: 0, color: '#cfe6ef', alpha: 0.6, wind: 0, gravity: 0, streak: 0.05 },
  snow: { vel: [-0.3, -1.1], spread: 0.3, life: 9, size: 0.035, grow: 0, color: '#ffffff', alpha: 0.9, wind: 0, gravity: 0, wobble: 0.3 },
  leaf: { vel: [0.6, -0.5], spread: 0.4, life: 7, size: 0.05, grow: 0, color: '#c98a3a', alpha: 0.9, wind: 0, gravity: 0, wobble: 0.5 },
  /* r3: tapering outlined strands that rise and lean downwind (chimney threads, a pipe smoker, a candle snuffed) */
  wisp: { vel: [0, 0.9], spread: 0.25, life: 5, size: 0.12, grow: 1.2, color: '#c9c6c0', alpha: 0.85, wind: 0.5, gravity: 0, strands: 2 }
};
XS.emitterKinds = EK;
sp.emitter = function (o) {
  var k = EK[o.kind || 'smoke']; if (!k) return fail('S.emitter: unknown kind ' + o.kind);
  var e = { kind: o.kind || 'smoke', x: o.x || 0, y: o.y || 0, at: o.at || null, frame: o.frame || null, box: o.box || null, rate: o.rate || 6, life: o.life || k.life, vx: (o.vel || k.vel)[0], vy: (o.vel || k.vel)[1], spread: o.spread == null ? k.spread : o.spread, size: o.size || k.size, grow: o.grow == null ? k.grow : o.grow, color: (o.color && o.color.base) || o.color || k.color, color2: o.color2 || k.color2 || null, alpha: o.alpha == null ? k.alpha : o.alpha, wind: o.wind == null ? k.wind : o.wind, gravity: o.gravity == null ? k.gravity : o.gravity, streak: o.streak == null ? (k.streak || 0) : o.streak, ring: o.ring == null ? !!k.ring : o.ring, wobble: o.wobble == null ? (k.wobble || 0) : o.wobble, on: o.on || null,
    style: o.style || (o.kind === 'wisp' ? 'wisp' : (o.kind || 'smoke') === 'smoke' || o.kind === 'steam' ? 'puff' : 'disc'), strands: o.strands || k.strands || 2, shade: null, hist: [], isOn: true, seed: o.seed || (this.emitters.length * 97 + 5), n: 0 };
  e.n = Math.max(1, Math.min(o.max || 400, Math.ceil(e.rate * e.life)));
  if (e.on) { e.isOn = false; }
  this.emitters.push(e);
  var S = this, wmax = Math.abs(typeof e.wind === 'function' ? 3 : e.wind) * e.life, ext = (Math.abs(e.vx) + e.spread) * e.life + wmax + e.size * (1 + Math.max(0, e.grow)) + (e.box ? e.box[0] / 2 : 0), gy = 0.5 * e.gravity * e.life * e.life, up = Math.max(0, (e.vy + e.spread) * e.life) + e.size * (1 + Math.max(0, e.grow)) + (e.box ? e.box[1] / 2 : 0), down = Math.min(0, (e.vy - e.spread) * e.life + gy) - e.size * 2 - (e.box ? e.box[1] / 2 : 0);
  var bb = o.bbox || (e.at || e.frame ? false : [e.x - ext, e.y + down, e.x + ext, e.y + up]);
  var it = this.draw(o.band || 'fx', { z: o.z || 0, bbox: bb, minPx: o.minPx || 0, maxPx: o.maxPx, name: o.name || ('emitter:' + e.kind), frame: e.frame }, function (g, t) { drawEmitter(g, e, t, S); });
  it.kind = 2; it.ref = e; e.item = it; return e;
};
var EP = [0, 0];
/* is emission time tb inside an 'on' interval of the emitter? */
function onAt(e, tb) { var hist = e.hist; for (var h = hist.length - 2; h >= 0; h -= 2) { if (tb >= hist[h] && tb <= hist[h + 1]) return true; if (tb > hist[h + 1]) return false; } return false; }
/* tapering filled strand along points (X[k], Y[k]) with half-widths R[k]; ink outline */
var WX = new Float64Array(64), WY = new Float64Array(64), WR = new Float64Array(64);
function strand(c, X, Y, R, a, b) {
  if (b - a < 1) return; var k, nx, ny, dx, dy, l;
  c.moveTo(X[a], Y[a]);
  for (k = a; k <= b; k++) { dx = X[Math.min(b, k + 1)] - X[Math.max(a, k - 1)]; dy = Y[Math.min(b, k + 1)] - Y[Math.max(a, k - 1)]; l = Math.hypot(dx, dy) || 1; nx = -dy / l; ny = dx / l; c.lineTo(X[k] + nx * R[k], Y[k] + ny * R[k]); }
  for (k = b; k >= a; k--) { dx = X[Math.min(b, k + 1)] - X[Math.max(a, k - 1)]; dy = Y[Math.min(b, k + 1)] - Y[Math.max(a, k - 1)]; l = Math.hypot(dx, dy) || 1; nx = -dy / l; ny = dx / l; c.lineTo(X[k] - nx * R[k], Y[k] - ny * R[k]); }
  c.closePath();
}
function drawWisps(g, e, t, S) {
  var c = g.ctx, px = g.px, life = e.life, K = 22, j, k, wind = typeof e.wind === 'function' ? e.wind(t) : e.wind, tau = 1.4, ex = e.frame ? 0 : e.x, ey = e.frame ? 0 : e.y, hasOn = !!e.on;
  if (e.size * px < 0.6) return;
  var ol = WEIGHT_HAIR / px, al = e.alpha;
  for (j = 0; j < e.strands; j++) {
    var sj = hash(j, e.seed) - 0.5, bx = e.box ? sj * e.box[0] : sj * e.size * 1.5, a = -1;
    c.beginPath();
    for (k = 0; k < K; k++) {
      var u = k / (K - 1), age = u * life * (0.8 + 0.25 * (hash(j, e.seed + 3))), tb = t - age, vis = tb >= 0 && (!hasOn || onAt(e, tb));
      var x0 = ex + bx, y0 = ey; if (e.at) { var q = e.at(Math.max(0, tb), S); x0 = q[0] + bx; y0 = q[1]; }
      /* the strand's kinks were born at the source and ride up with it: phase by emission time */
      var wig = (Math.sin(tb * 1.25 + j * 2.4) * 0.6 + Math.sin(tb * 2.7 + j * 1.3) * 0.4) * e.spread * age * 0.55;
      WX[k] = x0 + e.vx * age + wind * (age - tau * (1 - Math.exp(-age / tau))) + wig; WY[k] = y0 + e.vy * age + 0.5 * e.gravity * age * age;
      WR[k] = e.size * 0.5 * (1 + e.grow * u) * Math.pow(1 - u, 0.85) * (u < 0.08 ? 0.45 + u / 0.08 * 0.55 : 1) + 0.3 / px;
      if (vis && a < 0) a = k; if ((!vis || k === K - 1) && a >= 0) { strand(c, WX, WY, WR, a, vis ? k : k - 1); a = -1; }
    }
    c.globalAlpha = g._a0 * al; c.fillStyle = e.color; c.fill(); c.globalAlpha = g._a0 * al * 0.8; c.strokeStyle = INK; c.lineWidth = ol; c.stroke();
  }
  c.globalAlpha = g._a0;
}
var WEIGHT_HAIR = 0.5;
/* lobed outlined puff: three overlapping lobes, ink outline under an opaque-ish fill (overlapping puffs read as one billow) */
function puff(c, x, y, s, h) {
  var r = h * 6.28, cs = Math.cos(r), sn = Math.sin(r), i;
  c.beginPath();
  for (i = 0; i < 3; i++) { var ox = PL[i * 3] * s, oy = PL[i * 3 + 1] * s, rr = PL[i * 3 + 2] * s, X = x + ox * cs - oy * sn * 0.5, Y = y + oy + ox * sn * 0.2; c.moveTo(X + rr, Y); c.arc(X, Y, rr, 0, TAU); }
}
var PL = [-0.42, -0.08, 0.62, 0.44, -0.12, 0.58, 0.02, 0.3, 0.66];
var QX = new Float64Array(400), QY = new Float64Array(400), QS = new Float64Array(400), QA = new Float64Array(400), QH = new Float64Array(400);
function drawPuffs(g, e, t, S) {
  var c = g.ctx, n = e.n, life = e.life, i, m = 0, px = g.px, wind = typeof e.wind === 'function' ? e.wind(t) : e.wind, hasOn = !!e.on, ex = e.frame ? 0 : e.x, ey = e.frame ? 0 : e.y, tau = 1.4, a0 = g._a0;
  if (!e.shade) e.shade = XS.col.mix(e.color, '#1c2340', 0.2);
  var fa = clamp(0.6 + e.alpha * 0.8, 0.7, 1);   /* near-opaque: the outline carries the shape, not translucency */
  for (i = n - 1; i >= 0 && m < 400; i--) {   /* oldest (highest, biggest) first: newer puffs overlap them */
    var ph = i / n, cyc = Math.floor(t / life - ph), age = t - (cyc + ph) * life, tb = t - age;
    if (tb < 0) continue; if (hasOn && !onAt(e, tb)) continue;
    var h1 = hash(i, cyc + e.seed) - 0.5, h2 = hash(i + 7919, cyc + e.seed) - 0.5, u = age / life, x0 = ex, y0 = ey;
    if (e.at) { var q = e.at(tb, S); x0 = q[0]; y0 = q[1]; }
    if (e.box) { x0 += (hash(i, cyc * 3 + e.seed + 1) - 0.5) * e.box[0]; y0 += (hash(i, cyc * 5 + e.seed + 2) - 0.5) * e.box[1]; }
    var x = x0 + (e.vx + h1 * 2 * e.spread) * age + wind * (age - tau * (1 - Math.exp(-age / tau))), y = y0 + (e.vy + h2 * 2 * e.spread) * age + 0.5 * e.gravity * age * age;
    if (e.wobble) x += Math.sin(age * 2.2 + i) * e.wobble * (0.5 + u);
    var sz = e.size * (1 + e.grow * u) * (0.75 + (h1 + 0.5) * 0.5) * (u > 0.75 ? 1 - (u - 0.75) * 1.6 : 1);
    if (sz * px < 0.35) continue;
    var a = fa * (u < 0.05 ? u / 0.05 : 1) * (u > 0.6 ? 1 - (u - 0.6) / 0.4 : 1); if (a <= 0.03) continue;
    QX[m] = x; QY[m] = y; QS[m] = sz; QA[m] = Math.round(a * 12) / 12; QH[m] = h2 + 0.5; m++;
  }
  if (!m) return;
  /* pass 1: ink outlines (wide stroke, the fills cover its inner half) -> one outline round the merged billow */
  var ol = WEIGHT_HAIR * 2.6 / px, la = -1; c.lineWidth = ol; c.strokeStyle = INK;
  for (i = 0; i < m; i++) { if (QS[i] * px < 2.2) continue; if (QA[i] !== la) { la = QA[i]; c.globalAlpha = a0 * la * 0.8; } puff(c, QX[i], QY[i], QS[i], QH[i]); c.stroke(); }
  /* pass 2: shadow tone; pass 3: base colour shifted to the upper left, leaving a shade crescent lower right */
  la = -1; c.fillStyle = e.shade;
  for (i = 0; i < m; i++) { if (QA[i] !== la) { la = QA[i]; c.globalAlpha = a0 * la; } if (QS[i] * px < 2.2) { c.beginPath(); c.arc(QX[i], QY[i], QS[i], 0, TAU); c.fillStyle = e.color; c.fill(); c.fillStyle = e.shade; continue; } puff(c, QX[i], QY[i], QS[i], QH[i]); c.fill(); }
  la = -1; c.fillStyle = e.color;
  for (i = 0; i < m; i++) { var sz2 = QS[i]; if (sz2 * px < 5) { if (sz2 * px >= 2.2) { if (QA[i] !== la) { la = QA[i]; c.globalAlpha = a0 * la; } puff(c, QX[i], QY[i], sz2, QH[i]); c.fill(); } continue; } if (QA[i] !== la) { la = QA[i]; c.globalAlpha = a0 * la; } puff(c, QX[i] - sz2 * 0.1, QY[i] + sz2 * 0.1, sz2 * 0.86, QH[i]); c.fill(); }
  c.globalAlpha = a0;
}
function drawEmitter(g, e, t, S) {
  if (e.style === 'wisp') return drawWisps(g, e, t, S);
  if (e.style === 'puff' && !e.streak && !e.ring && !e.color2) { if (e.size * (1 + Math.max(0, e.grow)) * g.px < 0.5) return; return drawPuffs(g, e, t, S); }
  var c = g.ctx, n = e.n, life = e.life, i, px = g.px, sizePx = e.size * (1 + Math.max(0, e.grow)) * px;
  if (sizePx < 0.5 && !e.streak) return; if (e.streak && px < 4) return;
  var step = sizePx < 1.6 && n > 12 ? 2 : 1, wind = typeof e.wind === 'function' ? e.wind(t) : e.wind, hist = e.hist, hn = hist.length, hasOn = !!e.on, lastA = -1;
  var ex = e.frame ? 0 : e.x, ey = e.frame ? 0 : e.y, tau = 1.4;
  c.fillStyle = e.color; c.strokeStyle = e.color; if (e.streak || e.ring) c.lineWidth = Math.max(e.size, 0.8 / px);
  for (i = 0; i < n; i += step) {
    var ph = i / n, cyc = Math.floor(t / life - ph), age = t - (cyc + ph) * life, tb = t - age;
    if (tb < 0) continue;
    if (hasOn) { var ok = false; for (var h = hn - 2; h >= 0; h -= 2) { if (tb >= hist[h] && tb <= hist[h + 1]) { ok = true; break; } if (tb > hist[h + 1]) break; } if (!ok) continue; }
    var h1 = hash(i, cyc + e.seed) - 0.5, h2 = hash(i + 7919, cyc + e.seed) - 0.5, u = age / life, x0 = ex, y0 = ey;
    if (e.at) { var q = e.at(tb, S); x0 = q[0]; y0 = q[1]; }
    if (e.box) { x0 += (hash(i, cyc * 3 + e.seed + 1) - 0.5) * e.box[0]; y0 += (hash(i, cyc * 5 + e.seed + 2) - 0.5) * e.box[1]; }
    var x = x0 + (e.vx + h1 * 2 * e.spread) * age + wind * (age - tau * (1 - Math.exp(-age / tau))), y = y0 + (e.vy + h2 * 2 * e.spread) * age + 0.5 * e.gravity * age * age;
    if (e.wobble) x += Math.sin(age * 2.2 + i) * e.wobble * (0.5 + u);
    var s = e.size * (1 + e.grow * u) * (0.75 + (h1 + 0.5) * 0.5), a = e.alpha * (u < 0.08 ? u / 0.08 : 1) * (1 - u * u);
    if (s * px < 0.35 && !e.streak) continue;
    a = Math.round(a * 16) / 16; if (a <= 0) continue; if (a !== lastA) { c.globalAlpha = a; lastA = a; }
    if (e.color2) c.fillStyle = u < 0.35 ? e.color : u < 0.7 ? XS.col.mix(e.color, e.color2, 0.5) : e.color2;
    if (e.streak) { var vx = e.vx + h1 * 2 * e.spread, vy = e.vy + h2 * 2 * e.spread + e.gravity * age, vl = Math.hypot(vx, vy) || 1, sl = Math.max(e.streak * vl, 1.5 / px); c.beginPath(); c.moveTo(x, y); c.lineTo(x - vx / vl * sl, y - vy / vl * sl); c.stroke(); }
    else if (e.ring) { c.beginPath(); c.arc(x, y, s, 0, TAU); c.stroke(); }
    else { c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); }
  }
  c.globalAlpha = 1;
}
/* flock of simple critters wandering inside an area (closed-form) */
sp.flock = function (o) {
  var kind = o.kind || 'bird', n = o.n || 8, a = o.area, seed = o.seed || 77, speed = o.speed || (kind === 'bird' ? 6 : 0.8), size = o.size || (kind === 'bird' ? 1.1 : 0.5), w = a[2] - a[0], h = a[3] - a[1], draw = typeof kind === 'function' ? kind : null, col = o.color;
  return this.draw(o.band || (kind === 'bird' ? 'fx' : 'mid'), { z: o.z == null ? 5 : o.z, bbox: [a[0] - size, a[1] - size, a[2] + size, a[3] + size], minPx: o.minPx || 0, maxPx: o.maxPx, name: o.name || ('flock:' + (draw ? 'custom' : kind)) }, function (g, t) {
    for (var i = 0; i < n; i++) { var s = speed * (0.6 + hash(i, seed) * 0.8), per = 2 * w / s, ph = hash(i, seed + 1), u = XS.loop(t, per, ph), dir = u < 0.5 ? 1 : -1, x = a[0] + w * (u < 0.5 ? u * 2 : 2 - u * 2), y = a[1] + h * (0.5 + 0.45 * Math.sin(t * (0.1 + hash(i, seed + 2) * 0.25) * (kind === 'bird' ? 2 : 1) + hash(i, seed + 3) * 9)), sz = size * (0.7 + hash(i, seed + 4) * 0.6);
      if (draw) draw(g, x, y, dir, i, t); else if (kind === 'bird') K.bird(g, x, y, sz, { facing: dir, phase: i * 1.7, color: col, rate: o.rate }); else K.fish(g, x, y, sz, { facing: dir, phase: i * 2.1, color: col || [M.steel.base, M.orange.base, M.zinc.base, M.olive.base][i % 4] }); }
  });
};

/* ---------- actions ---------- */
sp.action = function (o) {
  if (!o || !o.id) return fail('S.action: needs id'); if (this.actionMap[o.id]) return fail('S.action: duplicate id ' + o.id);
  var a = { id: o.id, camera: typeof o.camera === 'function' ? o.camera : null, label: o.label || o.id, desc: o.desc || '', duration: o.duration || 10, cooldown: o.cooldown || 0, toggle: !!o.toggle, onStart: o.onStart || null, update: o.update || null, onEnd: o.onEnd || null, running: false, t0: -1e9, p: 0, readyAt: 0, on: false, count: 0 };
  this.actions.push(a); this.actionMap[o.id] = a; return a;
};
sp.fire = function (id) {
  var a = this.actionMap[id]; if (!a) { fail('fire: unknown action ' + id); return false; }
  if (a.toggle) { a.on = !a.on; a.t0 = this.t; a.count++; if (a.on && a.onStart) a.onStart(this); if (!a.on && a.onEnd) a.onEnd(this); return true; }
  if (a.running || this.t < a.readyAt) return false;
  a.running = true; a.t0 = this.t; a.p = 0; a.count++; if (a.onStart) a.onStart(this); return true;
};
sp.actionProgress = function (id) { var a = this.actionMap[id]; return a ? (a.running ? a.p : 0) : 0; };
sp.actionRunning = function (id) { var a = this.actionMap[id]; return !!a && (a.toggle ? a.on : a.running); };
/* seconds since the action last started (running or not); -1 if never fired */
sp.actionTime = function (id) { var a = this.actionMap[id]; return a && a.count ? this.t - a.t0 : -1; };
sp.actionCount = function (id) { var a = this.actionMap[id]; return a ? a.count : 0; };
/* ---------- labels ---------- */
sp.hotspot = function (o) { if (!o || o.x == null || !o.title) return fail('S.hotspot: needs x,y,title'); var h = { x: o.x, y: o.y, at: o.at || null, title: o.title, text: o.text || '', stats: o.stats || null, minPx: o.minPx || 0, maxPx: o.maxPx || Infinity, priority: o.priority == null ? 5 : o.priority, n: this.hotspots.length + 1, view: o.view || null }; this.hotspots.push(h); return h; };
sp.zone = function (o) { if (!o || o.x == null || !o.title) return fail('S.zone: needs x,y,title'); var z = { x: o.x, y: o.y, w: o.w || 10, title: String(o.title).toUpperCase(), maxPx: o.maxPx || Infinity, minPx: o.minPx || 0, color: o.color || null, size: o.size || 0, minW: o.minW == null ? 90 : o.minW }; this.zones.push(z); return z; };
/* UI state readable from draw fns: S.ui.labels (Labels toggle), S.ui.following (followed person or null), S.ui.speed */
/* post-build tweaks: fn(p, i) for every person; set p.hidden = fn(t,S)->bool | bool, p.minPx = n, p.maxPx = n */
sp.eachPerson = function (fn) {
  for (var i = 0; i < this.people.length; i++) {
    var p = this.people[i], h0 = p.hidden, m0 = p.item.minPx, m1 = p.item.maxPx; p.hidden = p.hiddenFn; p.minPx = m0; p.maxPx = m1;
    fn(p, i);
    if (p.hidden !== p.hiddenFn) { var h = p.hidden; p.hiddenFn = typeof h === 'function' ? h : (h ? function () { return true; } : null); }
    p.item.minPx = p.minPx || 0; p.item.maxPx = p.maxPx || Infinity; delete p.hidden; delete p.minPx; delete p.maxPx;
  }
};
sp.labelsOn = function () { return !!this.ui.labels; };
/* screen-fixed overlay drawn above everything in CSS px: fn(c, W, H, S) with c the raw 2D context (identity transform x dpr).
   Hidden while Labels are off unless o.labels === false. */
sp.overlay = function (o, fn) { if (typeof o === 'function') { fn = o; o = {}; } o = o || {}; if (typeof fn !== 'function') return fail('S.overlay: draw function missing'); var ov = { fn: fn, labels: o.labels !== false, name: o.name || 'overlay', band: 'overlay', seq: -2 }; this.overlays.push(ov); return ov; };
/* per-step hook for bespoke simulation: fn(t, dt, S). Use sparingly; keep deterministic. */
sp.onUpdate = function (fn) { this._updaters.push(fn); };

/* ---------- build / reset / step ---------- */
sp._build = function () {
  this._updaters = [];
  var def = this.def; if (def.build) def.build(this);
  var parts = XS.parts[this.id] || []; for (var i = 0; i < parts.length; i++) parts[i](this);
  this._sort(); this._state0 = JSON.stringify(this.state); this.counts = this.count();
};
sp.count = function () { var it = this.items, n = function (b) { return it[b].filter(function (i) { return i.kind !== 1; }).length; }; return { static: n('back') + n('front'), dynamic: n('under') + n('mid') + n('fx'), people: this.people.length, hotspots: this.hotspots.length, zones: this.zones.length, actions: this.actions.length, tour: this.tour.length, emitters: this.emitters.length, stories: this.stories.length, floors: this.floorList.length, lifts: this.liftList.length }; };
/* deep in-place refill: nested objects and arrays keep their identity, so captured references (var st = S.state, var b = S.state.bridge) stay live */
function refill(dst, src) {
  var k; for (k in dst) if (Object.prototype.hasOwnProperty.call(dst, k) && !Object.prototype.hasOwnProperty.call(src, k)) delete dst[k];
  for (k in src) { var a = dst[k], b = src[k];
    if (b && typeof b === 'object' && a && typeof a === 'object' && Array.isArray(a) === Array.isArray(b)) { if (Array.isArray(b)) { a.length = 0; for (var i = 0; i < b.length; i++) a.push(b[i]); } else refill(a, b); }
    else dst[k] = b; }
}
sp.reset = function () {
  var i, k, fresh = JSON.parse(this._state0), st = this.state; this.t = 0; this.tick++; if (st && typeof st === 'object' && !Array.isArray(st)) refill(st, fresh); else this.state = fresh; /* refilled in place: parts may hold var st = S.state */ if (this.def.reset) this.def.reset(this);
  for (i = 0; i < this.pois.length; i++) this.pois[i].user = null;
  for (i = 0; i < this.liftList.length; i++) liftReset(this.liftList[i]);
  for (i = 0; i < this.agents.length; i++) agentReset(this.agents[i]);
  for (i = 0; i < this.actions.length; i++) { var a = this.actions[i]; a.running = false; a.p = 0; a.t0 = -1e9; a.readyAt = 0; a.on = false; a.count = 0; }
  for (i = 0; i < this.emitters.length; i++) { var e = this.emitters[i]; e.hist.length = 0; e.isOn = !e.on; }
};
sp.step = function (dt) {
  if (dt <= 0) { this.dt = 0; return; }
  this.t += dt; this.dt = dt; this.tick++; var i, t = this.t;
  for (i = 0; i < this.actions.length; i++) { var a = this.actions[i]; if (a.toggle) { if (a.on && a.update) a.update(1, t - a.t0, this); continue; } if (!a.running) continue; a.p = clamp((t - a.t0) / a.duration, 0, 1); if (a.update) a.update(a.p, t - a.t0, this); if (a.p >= 1) { a.running = false; a.readyAt = t + a.cooldown; if (a.onEnd) a.onEnd(this); } }
  for (i = 0; i < this._updaters.length; i++) this._updaters[i](t, dt, this);
  for (i = 0; i < this.liftList.length; i++) liftStep(this.liftList[i], dt);
  for (i = 0; i < this.agents.length; i++) agentStep(this, this.agents[i], dt);
  for (i = 0; i < this.emitters.length; i++) { var e = this.emitters[i]; if (!e.on) continue; var on = !!e.on(t, this), h = e.hist; if (on && !e.isOn) { h.push(t, Infinity); if (h.length > 12) h.splice(0, 2); } else if (!on && e.isOn && h.length) { h[h.length - 1] = t; } e.isOn = on; }
};
XS.Scene = Scene;
XS.BANDS = BANDS;
})();

/* Living Cutaways engine — S.crowd: huge seated/standing masses drawn cheaply (cached bitmaps far, live figures close) */
(function () {
'use strict';
var XS = window.XS, clamp = XS.clamp, hash = XS.hash, sp = XS.Scene.prototype;
var CHUNK = 512, MAXCHUNKS = 90;
function fail(msg) { var e = new Error('[XS] ' + msg); if (window.__DEV) throw e; console.error(e.message); }

/* S.crowd({x0,x1,y, rows, rowDy, rowDx, spacing, density, costume, seed, pose, facing, wave, scale, jitter, live, z, band, minPx, maxPx, name, rowList})
   rows of figures from (x0..x1, y) upwards: row r spans x0 + r*rowDx .. x1 + r*rowDx at y + r*rowDy (or give rowList: [{x0,x1,y}, ...]).
   costume: preset name | array of names | object | fn(i, rng, row) -> costume or name.  pose: 'sit' | 'stand' | any pose | fn(i, row) -> pose.
   wave: fn(t, x, row, S) -> 0..1 (above 0.5 the figure cheers with arms up).  live: figure height in px above which real animated
   figures are drawn (default 100, about 57 px/m); below it figures come from cached bitmaps (quarter-octave zoom levels, chunked, built on demand). */
sp.crowd = function (o) {
  o = o || {}; var S = this, rl = o.rowList, i, r;
  if (!rl) {
    if (o.x0 == null || o.x1 == null || o.y == null) return fail('S.crowd: needs x0, x1, y (or rowList)');
    rl = []; var nr = o.rows || 1, dy = o.rowDy == null ? 0.45 : o.rowDy, dx = o.rowDx || 0;
    for (r = 0; r < nr; r++) rl.push({ x0: Math.min(o.x0, o.x1) + r * dx, x1: Math.max(o.x0, o.x1) + r * dx, y: o.y + r * dy });
  }
  var rng = XS.rand(o.seed == null ? 4242 + S.crowds.length * 101 : o.seed), pitch = o.spacing || 0.55, dens = o.density == null ? 0.85 : o.density, jit = o.jitter == null ? 0.12 : o.jitter;
  var xs = [], ys = [], cos = [], hm = [], ph = [], fa = [], rowOf = [], poses = [], rowStart = [], scale = o.scale || 1, cfn = o.costume, k = 0;
  var X0 = 1e30, X1 = -1e30, Y0 = 1e30, Y1 = -1e30, Hmax = 0;
  for (r = 0; r < rl.length; r++) {
    var R = rl[r]; rowStart.push(xs.length);
    for (var x = R.x0 + pitch * 0.5; x <= R.x1 - pitch * 0.3; x += pitch) {
      if (rng() >= dens) continue;
      var c = typeof cfn === 'function' ? cfn(k, rng, r) : Array.isArray(cfn) ? rng.pick(cfn) : cfn;
      if (typeof c === 'string') { if (!XS.costume[c]) { fail('S.crowd: unknown costume preset "' + c + '"'); c = null; } else c = XS.costume[c](rng.int(0, 1e6)); }
      c = XS.normCostume(c ? Object.assign({}, c) : XS.costume.tourist(rng.int(0, 1e6)));
      if (c.prop === 'umbrella') c.prop = null;
      var fx = x + (rng() - 0.5) * jit * pitch * 2, H = XS.personHeight(c) * scale * (0.96 + rng() * 0.08);
      xs.push(fx); ys.push(R.y); cos.push(c); hm.push(H); ph.push(rng() * 40); rowOf.push(r);
      fa.push(o.facing === 0 ? rng.sign() : (o.facing || 1));
      poses.push(typeof o.pose === 'function' ? o.pose(k, r) : (o.pose || 'sit'));
      if (fx < X0) X0 = fx; if (fx > X1) X1 = fx; if (R.y < Y0) Y0 = R.y; if (R.y > Y1) Y1 = R.y; if (H > Hmax) Hmax = H; k++;
    }
  }
  rowStart.push(xs.length);
  var C = { n: xs.length, xs: new Float32Array(xs), ys: new Float32Array(ys), cos: cos, hm: new Float32Array(hm), ph: new Float32Array(ph), fa: new Int8Array(fa), row: new Int16Array(rowOf), poses: poses, rowStart: rowStart, rows: rl.length,
    x0: X0 - 0.6, x1: X1 + 0.6, y0: Y0 - 0.25, y1: Y1 + Hmax + 0.35, wave: o.wave || null, live: o.live || 100, levels: new Map(), use: 0, S: S, name: o.name || 'crowd', hidden: typeof o.hidden === 'function' ? o.hidden : (o.hidden ? function () { return true; } : null) };
  if (!C.n) { if (window.__DEV) console.warn('[XS] S.crowd "' + C.name + '": no figures (check x0/x1/density)'); }
  S.crowds.push(C);
  var it = this.draw(o.band || 'mid', { z: o.z == null ? 45 : o.z, bbox: [C.x0, C.y0, C.x1, C.y1 + 0.5], minPx: o.minPx, maxPx: o.maxPx, name: C.name, frame: o.frame }, function (g, t) { drawCrowd(g, C, t); });
  C.item = it; return C;
};

var ST = { x: 0, y: 0, facing: 1, pose: 'sit', t: 0, u: 0, costume: null, scale: 1, seed: 0, slope: 0, moving: false, rot: 0, phase0: 0, carry: null, prop: undefined };
/* index range [a,b) of row r with x in [xa, xb] (rows are x-sorted up to jitter) */
function rowRange(C, r, xa, xb, out) {
  var s = C.rowStart[r], e = C.rowStart[r + 1], lo = s, hi = e, xs = C.xs;
  while (lo < hi) { var m = (lo + hi) >> 1; if (xs[m] < xa) lo = m + 1; else hi = m; }
  var a = Math.max(s, lo - 2); lo = a; hi = e;
  while (lo < hi) { var m2 = (lo + hi) >> 1; if (xs[m2] <= xb) lo = m2 + 1; else hi = m2; }
  out[0] = a; out[1] = Math.min(e, lo + 2); return out;
}
var RR = [0, 0];
function figure(g, C, i, t, live) {
  var S = C.S, st = ST, w = 0;
  st.x = C.xs[i]; st.y = C.ys[i]; st.facing = C.fa[i]; st.costume = C.cos[i]; st.seed = i % 1000; st.scale = C.hm[i] / XS.personHeight(C.cos[i]);
  st.pose = C.poses[i]; st.t = live ? t + C.ph[i] : C.ph[i];
  if (live && C.wave) { w = C.wave(t, st.x, C.row[i], S); if (w > 0.5) st.pose = 'cheer'; }
  XS.drawPerson(g, st);
}
/* tiny figures (under 4.5 px): coloured ticks, at least ~1 device px wide so a stand reads as a mass */
function tick(c, C, i, ppx) {
  var x = C.xs[i], y = C.ys[i], H = C.hm[i], co = C.cos[i], sit = C.poses[i] === 'sit' || String(C.poses[i]).indexOf('sit') === 0, h = H * (sit ? 0.72 : 1), w = Math.max(H * 0.15, 1.1 / ppx), lo = sit ? h * 0.22 : h * 0.45;
  c.fillStyle = co.bottom; c.fillRect(x - w / 2, y, w, lo);
  c.fillStyle = (co.garment === 'toga' || co.garment === 'robe' || co.garment === 'dress') ? co.garmentColor : co.top; c.fillRect(x - w / 2, y + lo, w, h * 0.82 - lo);
  c.fillStyle = co.hat !== 'none' ? co.hatColor : co.skin; c.fillRect(x - w * 0.4, y + h * 0.82, w * 0.8, Math.max(h * 0.18, 0.8 / ppx));
}
function getLevel(C, cpx, dpr) {
  var key = Math.round(cpx * 1e4) * 8 + dpr, L = C.levels.get(key);
  if (!L) { C.levels.forEach(function (l, k) { if (!l.chunks.size && !l.base) C.levels.delete(k); }); L = { cpx: cpx, dpr: dpr, chunks: new Map(), use: 0 }; C.levels.set(key, L); }
  L.use = ++C.use; return L;
}
function buildChunk(C, L, ix, iy) {
  var ppx = L.cpx * L.dpr, wm = CHUNK / ppx, cx0 = C.x0 + ix * wm, cy1 = C.y1 - iy * wm, cy0 = Math.max(C.y0, cy1 - wm), cx1 = Math.min(C.x1, cx0 + wm);
  var cw = Math.max(1, Math.ceil((cx1 - cx0) * ppx)), ch = Math.max(1, Math.ceil((cy1 - cy0) * ppx)), cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
  var ctx = cv.getContext('2d'), g = new XS.G(); g.begin(ctx, L.cpx, -cx0 * L.cpx, cy1 * L.cpx, L.dpr, 0, 0); g.view = { x0: cx0, y0: cy0, x1: cx1, y1: cy1 };
  var small = C.hmMax == null ? (C.hmMax = Math.max.apply(null, Array.prototype.slice.call(C.hm, 0, 64).concat([1.75]))) : C.hmMax;
  var tiny = 1.75 * L.cpx < 4.6;
  for (var r = C.rows - 1; r >= 0; r--) {
    var yr = C.ys[C.rowStart[r]]; if (C.rowStart[r] === C.rowStart[r + 1] || yr > cy1 + 0.2 || yr + small < cy0 - 0.2) continue;
    rowRange(C, r, cx0 - 0.7, cx1 + 0.7, RR);
    for (var i = RR[0]; i < RR[1]; i++) { if (tiny) tick(ctx, C, i, ppx); else { ctx.save(); figure(g, C, i, 0, false); ctx.restore(); } }
  }
  var ch2 = { cv: cv, x0: cx0, y1: cy1, use: 0 }; L.chunks.set(ix * 4096 + iy, ch2); C.nChunks = (C.nChunks || 0) + 1; return ch2;
}
function evict(C) {
  if ((C.nChunks || 0) <= MAXCHUNKS) return;
  var best = null, bl = null, bk = 0, bu = 1e30;
  C.levels.forEach(function (L) { L.chunks.forEach(function (ch, k) { var u = L.use * 1e6 + ch.use; if (u < bu && !L.base) { bu = u; best = ch; bl = L; bk = k; } }); });
  if (best) { bl.chunks.delete(bk); C.nChunks--; if (!bl.chunks.size) C.levels.forEach(function (L, key) { if (L === bl) C.levels.delete(key); }); }
}
/* draw level L over the view; missing chunks are built while time is left (never while the camera moves), else drawn from fallbacks */
function blitLevel(g, C, L, vx0, vy0, vx1, vy1, budgetEnd, fbs) {
  var ppx = L.cpx * L.dpr, wm = CHUNK / ppx, c = g.ctx, ok = true;
  var ix0 = Math.max(0, Math.floor((vx0 - C.x0) / wm)), ix1 = Math.floor((Math.min(vx1, C.x1) - C.x0) / wm), iy0 = Math.max(0, Math.floor((C.y1 - vy1) / wm)), iy1 = Math.floor((C.y1 - Math.max(vy0, C.y0)) / wm);
  for (var ix = ix0; ix <= ix1; ix++) for (var iy = iy0; iy <= iy1; iy++) {
    var ch = L.chunks.get(ix * 4096 + iy);
    if (!ch) {
      if (budgetEnd < 0 || (budgetEnd > 0 && performance.now() > budgetEnd)) {
        ok = false; var ax = C.x0 + ix * wm, ay1 = C.y1 - iy * wm;
        for (var f = 0; f < fbs.length; f++) if (fbs[f] && fbs[f] !== L) { c.save(); c.beginPath(); c.rect(ax, ay1 - wm, wm, wm); c.clip(); var got = blitLevel(g, C, fbs[f], Math.max(vx0, ax), Math.max(vy0, ay1 - wm), Math.min(vx1, ax + wm), Math.min(vy1, ay1), -1, fbs.slice(f + 1)); c.restore(); break; }
        continue;
      }
      ch = buildChunk(C, L, ix, iy);
    }
    ch.use = ++C.use;
    c.save();
    if (L.exact && !g._xf) { var m = c.getTransform(); c.setTransform(1, 0, 0, 1, Math.round(m.a * ch.x0 + m.e), Math.round(m.d * ch.y1 + m.f)); }  /* 1:1 pixel copy: much cheaper than a resampled blit */
    else { c.translate(ch.x0, ch.y1); c.scale(1 / ppx, -1 / ppx); }
    c.drawImage(ch.cv, 0, 0); c.restore();
  }
  return ok;
}
function drawCrowd(g, C, t) {
  if (!C.n) return;
  if (C.hidden && !g.measuring && C.hidden(t, C.S)) return;   /* r3: o.hidden(t, S) -> bool toggles the whole crowd */
  var px = g.px, hpx = 1.75 * px, v = g.view, c = g.ctx;
  if (g.measuring) { c.rect(C.x0, C.y0, C.x1 - C.x0, C.y1 - C.y0); return; }
  var vx0 = g._xf ? C.x0 : v.x0, vx1 = g._xf ? C.x1 : v.x1, vy0 = g._xf ? C.y0 : v.y0, vy1 = g._xf ? C.y1 : v.y1;
  if (hpx >= C.live) {
    for (var r = C.rows - 1; r >= 0; r--) {
      if (C.rowStart[r] === C.rowStart[r + 1]) continue; var yr = C.ys[C.rowStart[r]]; if (yr > vy1 + 0.3 || yr + 2.2 < vy0) continue;
      rowRange(C, r, vx0 - 0.8, vx1 + 0.8, RR);
      for (var i = RR[0]; i < RR[1]; i++) figure(g, C, i, t, true);
    }
    return;
  }
  var rt = XS.rt, dpr = (rt && rt.dpr) || 1, sync = rt && rt.sync, moving = rt && rt.cam && rt.cam.moving;
  /* base level: whole crowd at a low resolution (built once, synchronously): the fallback while finer chunks build */
  if (!C.base) { var bp = Math.min(6, 3000 / Math.max(1, C.x1 - C.x0), 3000 / Math.max(1, C.y1 - C.y0)); C.base = getLevel(C, Math.pow(2, Math.floor(Math.log2(bp) * 4) / 4), 1); C.base.base = true; var bw = CHUNK / C.base.cpx; for (var bx = 0; bx * bw < C.x1 - C.x0; bx++) for (var by = 0; by * bw < C.y1 - C.y0; by++) buildChunk(C, C.base, bx, by); }
  /* at rest: a level at exactly this zoom (blits 1:1); while moving: reuse what exists (last level, else the base) */
  var cpx = moving ? Math.pow(2, Math.round(Math.log2(px) * 4) / 4) : px, L = cpx <= C.base.cpx * 1.01 && dpr === 1 ? C.base : getLevel(C, cpx, dpr);
  if (!moving && L !== C.base) L.exact = !g._xf && Math.abs(g.basePx / px - 1) < 1e-6;
  var last = C.last && C.last !== L && C.last.cpx < cpx * 2.2 && C.last.cpx > cpx / 2.2 ? C.last : null; if (last) last.exact = false;
  var ok = blitLevel(g, C, L, vx0, vy0, vx1, vy1, sync ? 0 : (moving && L !== C.base ? -1 : performance.now() + 5), [last, C.base]);
  if (ok) C.last = L;
  evict(C);
  /* waves at bitmap LOD: draw raised arms for the figures that cheer */
  if (C.wave && hpx > 3) {
    var col = null;
    for (var r2 = 0; r2 < C.rows; r2++) {
      if (C.rowStart[r2] === C.rowStart[r2 + 1]) continue; var y2 = C.ys[C.rowStart[r2]]; if (y2 > vy1 || y2 + 2.2 < vy0) continue;
      rowRange(C, r2, vx0, vx1, RR);
      for (var j = RR[0]; j < RR[1]; j++) { var w = C.wave(t, C.xs[j], r2, C.S); if (w <= 0.5) continue; var H = C.hm[j], co = C.cos[j], top = C.ys[j] + H * (C.poses[j] === 'sit' ? 0.72 : 1); if (co.skin !== col) { col = co.skin; c.fillStyle = col; } c.fillRect(C.xs[j] - H * 0.09, top - H * 0.05, H * 0.05, H * 0.3 * w); c.fillRect(C.xs[j] + H * 0.04, top - H * 0.05, H * 0.05, H * 0.3 * w); }
    }
  }
}
var cnt0 = sp.count;
sp.count = function () { var o = cnt0.call(this), n = 0; for (var i = 0; i < this.crowds.length; i++) n += this.crowds[i].n; o.crowd = n; return o; };
})();

/* Living Cutaways engine — runtime: loader, camera, cached renderer, input, labels, dev API */
(function () {
'use strict';
var XS = window.XS, INK = XS.INK, clamp = XS.clamp, TAU = XS.TAU, K = XS.kit;
var rt = XS.rt = { canvas: null, ctx: null, S: null, W: 0, H: 0, dpr: 1, speed: 1, labels: true, follow: null, hover: null, hoverPerson: null, openHotspot: null, ui: {}, running: false, sync: false, frameMs: 0, tourIdx: -1, loading: null, stats: { frame: 0, dyn: 0, people: 0, job: 0 }, maxPx: 220, minPx: 1 };
var cam = rt.cam = { x: 0, y: 0, px: 10, tx: 0, ty: 0, tpx: 10, anchor: null, vx: 0, vy: 0, fly: null, moving: false };
var g = new XS.G(), gs = new XS.G();
XS.base = XS.base || '';

/* ---------- loader ---------- */
var scriptP = {};
function loadScript(src) {
  if (scriptP[src]) return scriptP[src];
  return (scriptP[src] = new Promise(function (res, rej) { var s = document.createElement('script'); s.src = XS.base + src + (XS.cacheBust ? '?v=' + XS.cacheBust : ''); s.onload = function () { res(); }; s.onerror = function () { delete scriptP[src]; rej(new Error('Could not load ' + src)); }; document.head.appendChild(s); }));
}
XS.loadScript = loadScript;
/* Scene loading. Development: scenes/<id>/main.js, then its parts one by one. Published page: window.XS_BUNDLED = true (set in index.html)
   loads ONE file, dist/<id>.js (main.js + parts in load order, made by tools/bundle.sh); if that file is missing the separate parts are used. */
var bundled = {};
XS.load = function (id) {
  var p;
  if (XS.scenes[id]) p = Promise.resolve();
  else if (window.XS_BUNDLED) p = loadScript(id + '.js').then(function () { if (!XS.scenes[id]) throw new Error('empty bundle'); bundled[id] = true; }).catch(function () { return loadScript('scenes/' + id + '/main.js'); });
  else p = loadScript('scenes/' + id + '/main.js');
  return p.then(function () {
    var def = XS.scenes[id]; if (!def) throw new Error('scenes/' + id + '/main.js did not call XS.registerScene({id:"' + id + '"})');
    var parts = bundled[id] ? [] : (def.parts || []), chain = Promise.resolve();
    parts.forEach(function (src) { if (src.indexOf('/') < 0) src = 'scenes/' + id + '/' + src; chain = chain.then(function () { return loadScript(src); }); });
    return chain.then(function () { return def; });
  }).then(function (def) {
    var S = new XS.Scene(def); S._build(); return S;
  });
};

/* ---------- static caches ---------- */
function Cache() { this.cv = [document.createElement('canvas'), document.createElement('canvas')]; this.cx = [null, null]; this.valid = false; this.wx0 = 0; this.wy1 = 0; this.px = 1; this.w = 0; this.h = 0; this.scale = 1; this.version = -1; this.t = 0; }
Cache.prototype.setup = function (wx0, wy1, w, h, px, scale) {
  this.wx0 = wx0; this.wy1 = wy1; this.px = px; this.w = w; this.h = h; this.scale = scale; this.valid = false;
  var pw = Math.max(1, Math.round(w * scale)), ph = Math.max(1, Math.round(h * scale));
  for (var k = 0; k < 2; k++) { var cv = this.cv[k]; if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; this.cx[k] = cv.getContext('2d'); } else { var c = this.cx[k] || (this.cx[k] = cv.getContext('2d')); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, pw, ph); } }
};
var base = new Cache(), cur = new Cache(), nxt = new Cache(), job = null, baseJob = null;
var cacheSerial = 0;
function layerSig() { return (cur.valid ? cur.serial : 0) * 4096 + (base.valid ? base.serial % 4096 : 0); }
function flushC(c) { try { c.getImageData(0, 0, 1, 1); } catch (e) {} }
function Job(cache, S) { this.c = cache; this.S = S; this.band = 0; this.i = 0; this.done = false; this.count = 0; }
Job.prototype.run = function (budget) {
  var S = this.S, c = this.c, t0 = performance.now(), bands = ['back', 'front'], n = 0;
  var vx0 = c.wx0, vy1 = c.wy1, vx1 = vx0 + c.w / c.px, vy0 = vy1 - c.h / c.px, px = c.px;
  while (this.band < 2) {
    var items = S.items[bands[this.band]], len = items.length, ctx = c.cx[this.band];
    gs.begin(ctx, px, -c.wx0 * px, c.wy1 * px, c.scale, S.t, 0); gs.view.x0 = vx0; gs.view.y0 = vy0; gs.view.x1 = vx1; gs.view.y1 = vy1;
    var pen = gs.ctx, sc0 = px * c.scale;
    while (this.i < len) {
      var it = items[this.i++];
      if (px < it.minPx || px >= it.maxPx) continue;
      if (it.cull && (it.x1 < vx0 || it.x0 > vx1 || it.y1 < vy0 || it.y0 > vy1)) continue;
      pen.setMode(2); pen.reset(sc0); pen.save(); gs.px = px; gs._xf = 0; gs._flip = 1; gs._st.length = 0; gs._a0 = 1;
      var pf = rt._prof, pt0 = pf ? performance.now() : 0;
      try { it.fn(gs, S.t, 0); } catch (e) { S._err(it, e); }
      pen.restore(); ctx.globalAlpha = 1; this.count++;
      if (pf) { var pt1 = performance.now(); flushC(ctx); pf.push({ it: it, js: pt1 - pt0, ms: performance.now() - pt0 }); }
      if (performance.now() - t0 > budget) return false;
    }
    /* style pass: one translucent mottle over the finished layer (kept inside what is painted): uneven pigment, granulation, paper flecks */
    if (XS.style.on && XS.style.wash > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = XS.texPattern(ctx, 'mottle', -c.wx0 * px * c.scale, c.wy1 * px * c.scale); ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.globalCompositeOperation = 'source-over'; }
    this.band++; this.i = 0;
  }
  this.done = true; c.valid = true; c.version = S.staticVersion; c.serial = ++cacheSerial; return true;
};
function viewWorld(c, out) { out.x0 = c.x - rt.W / 2 / c.px; out.x1 = c.x + rt.W / 2 / c.px; out.y0 = c.y - rt.H / 2 / c.px; out.y1 = c.y + rt.H / 2 / c.px; out.px = c.px; out.w = rt.W; out.h = rt.H; return out; }
var view = { x0: 0, y0: 0, x1: 0, y1: 0, px: 1, w: 0, h: 0 };
rt.view = view;
function startJob(S, x, y, px, lo) {
  var m = 0.2, w = rt.W * (1 + 2 * m), h = rt.H * (1 + 2 * m), scale = Math.min(rt.dpr, Math.sqrt((rt.lowMem ? 5e6 : 9e6) / (w * h)));
  /* r6: a cache started in the middle of a zoom gesture is inked at 0.7x (it is shown scaled anyway) and re-inked at full size when the camera rests */
  if (lo) scale *= 0.7; nxt.lo = !!lo;
  /* r8: a whole number of device pixels each way. A cache of 929.6 x 2 = 1859.2 px was rounded to 1859 and then blitted 0.01 % enlarged, which takes Chromium's filtered path: 4 ms a layer instead of 0.5 on a phone-sized canvas (any window whose size times 1.4 is not whole) */
  w = Math.ceil(w * scale) / scale; h = Math.ceil(h * scale) / scale;
  nxt.setup(x - w / 2 / px, y + h / 2 / px, w, h, px, scale); job = new Job(nxt, S); job.tx = x; job.ty = y; job.tpx = px;
}
function covers(c, x, y, px, slack) { var hw = rt.W / 2 / px * slack, hh = rt.H / 2 / px * slack; return c.wx0 <= x - hw && c.wx0 + c.w / c.px >= x + hw && c.wy1 >= y + hh && c.wy1 - c.h / c.px <= y - hh; }
var lastPx = 0;
function manageJobs(S, budget) {
  var tx = cam.tx, ty = cam.ty, tpx = cam.tpx, zooming = cam.moving && Math.abs(cam.px / (lastPx || cam.px) - 1) > 1e-4; lastPx = cam.px;
  if (cam.fly) { tx = cam.x; ty = cam.y; tpx = cam.px; }
  if (job && job.S !== S) job = null;
  if (job) { var r = job.tpx / tpx; if (r > 1.6 || r < 0.625 || !covers(job.c, tx, ty, job.tpx, 0.6)) job = null; }
  if (!job) {
    var need = !cur.valid || cur.version !== S.staticVersion || (cur.lo && !cam.moving) || Math.abs(cur.px / tpx - 1) > 0.004 || !covers(cur, tx, ty, tpx, 1.0) || Math.abs((cur.wx0 + cur.w / cur.px / 2) - tx) * tpx > rt.W * 0.12 || Math.abs((cur.wy1 - cur.h / cur.px / 2) - ty) * tpx > rt.H * 0.12;
    /* r3: while the camera moves, keep scaling the current cache (no re-render every few frames: each fresh cache costs its full raster on
       first blit) as long as it covers the view and is not magnified more than 1.3x; re-render once the zoom settles (pans keep the early re-render) */
    if (need && zooming && rt._lazyMove !== false && cur.valid && cur.version === S.staticVersion) { var rr = cam.px / cur.px; if (rr < 1.5 && rr > 0.5 && covers(cur, cam.x, cam.y, cam.px, 1.0)) need = false; }
    /* r8: a slow touch device in the middle of a pan (frames over ~24 ms): no re-inking ahead of need. The cache is kept until the view runs off it (the coarse whole-scene picture fills the gap meanwhile); every early re-ink stole a slice from each frame and was often thrown away before it was finished */
    if (need && !zooming && cam.moving && rt.touch && rt._ema > 24 && !rt.sync && cur.valid && cur.version === S.staticVersion && Math.abs(cur.px / cam.px - 1) < 0.01 && covers(cur, cam.x, cam.y, cam.px, 1.0)) need = false;
    if (need) startJob(S, tx, ty, tpx, (zooming || (rt.touch && cam.moving)) && !rt.sync && rt._loMove !== false); /* r8: on touch devices a cache started during any gesture (a pan too) is inked at 0.7x and re-inked sharp at rest */
  }
  if (job) { var t0 = performance.now(); if (job.run(budget)) { var tmp = cur; cur = job.c; nxt = tmp; job = null; } rt.stats.job = performance.now() - t0; } else rt.stats.job = 0;
}
function buildBase(S) {
  var b = S.bounds, pad = 0.04, bw = (b.x1 - b.x0) * (1 + 2 * pad), bh = (b.y1 - b.y0) * (1 + 2 * pad), lm = rt.lowMem, px = Math.min((lm ? 2600 : 3200) / bw, (lm ? 2600 : 3200) / bh, Math.sqrt((lm ? 3.5e6 : 7e6) / (bw * bh))); /* m9: rt.lowMem (phones): half the pixels */
  base.setup(b.x0 - (b.x1 - b.x0) * pad, b.y1 + (b.y1 - b.y0) * pad, bw * px, bh * px, px, 1);
  baseJob = new Job(base, S); cur.valid = false; nxt.valid = false; job = null;
}
function blit(ctx, k) {
  var dpr = rt.dpr, W = rt.W, H = rt.H, hasCur = cur.valid, sx = 0, sy = 0, sw = 0, sh = 0, full = false;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (hasCur) { var r = cam.px / cur.px; sx = (cur.wx0 - cam.x) * cam.px + W / 2; sy = H / 2 - (cur.wy1 - cam.y) * cam.px; sw = cur.w * r; sh = cur.h * r; full = sx <= 0 && sy <= 0 && sx + sw >= W && sy + sh >= H; if (Math.abs(r - 1) < 1e-4) { sx = Math.round(sx * dpr) / dpr; sy = Math.round(sy * dpr) / dpr; sw = cur.w; sh = cur.h; } }
  if (rt._legacyBlit) { /* round-1 path, kept only for A/B benchmarks (XS.rt._legacyBlit = true) */
    if (!full && base.valid) { var br0 = cam.px / base.px, bx0 = (base.wx0 - cam.x) * cam.px + W / 2, by0 = H / 2 - (base.wy1 - cam.y) * cam.px; ctx.save(); if (hasCur) { ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(sx + 0.5, sy + 0.5, sw - 1, sh - 1); ctx.clip('evenodd'); } ctx.drawImage(base.cv[k], bx0, by0, base.w * br0, base.h * br0); ctx.restore(); }
    if (hasCur) ctx.drawImage(cur.cv[k], sx, sy, sw, sh); return;
  }
  if (!full && base.valid) {
    /* the low-res whole-scene bitmap fills only what cur does not cover: up to four strips, each a source-rect blit (no clip path) */
    var br = cam.px / base.px, bx = (base.wx0 - cam.x) * cam.px + W / 2, by = H / 2 - (base.wy1 - cam.y) * cam.px, bw = base.w * br, bh = base.h * br, bc = base.cv[k];
    ctx.imageSmoothingEnabled = true;
    if (!hasCur) part(ctx, bc, bx, by, bw, bh, 0, 0, W, H);
    else { var cx0 = Math.max(0, sx + 0.5), cy0 = Math.max(0, sy + 0.5), cx1 = Math.min(W, sx + sw - 0.5), cy1 = Math.min(H, sy + sh - 0.5);
      if (cx1 <= cx0 || cy1 <= cy0) part(ctx, bc, bx, by, bw, bh, 0, 0, W, H);
      else { part(ctx, bc, bx, by, bw, bh, 0, 0, W, cy0); part(ctx, bc, bx, by, bw, bh, 0, cy1, W, H); part(ctx, bc, bx, by, bw, bh, 0, cy0, cx0, cy1); part(ctx, bc, bx, by, bw, bh, cx1, cy0, W, cy1); } }
  }
  if (hasCur) { if (rt._fastMove !== false && cam.moving) ctx.imageSmoothingEnabled = false; part(ctx, cur.cv[k], sx, sy, sw, sh, 0, 0, W, H); ctx.imageSmoothingEnabled = true; }
}
/* draw the part of image cv (placed at X,Y size Wd x Hd in CSS px) that falls inside the screen rect a0,b0..a1,b1 */
function part(ctx, cv, X, Y, Wd, Hd, a0, b0, a1, b1) {
  var scr = a0 <= 0 && b0 <= 0 && a1 >= rt.W && b1 >= rt.H;
  if (X > a0) a0 = X; if (Y > b0) b0 = Y; if (X + Wd < a1) a1 = X + Wd; if (Y + Hd < b1) b1 = Y + Hd; if (a1 - a0 < 0.01 || b1 - b0 < 0.01) return;
  var kx = cv.width / Wd, ky = cv.height / Hd, u0 = (a0 - X) * kx, v0 = (b0 - Y) * ky, u1 = (a1 - X) * kx, v1 = (b1 - Y) * ky;
  if (Math.abs(kx / rt.dpr - 1) < 1e-3 && Math.abs(ky / rt.dpr - 1) < 1e-3) {
    if (scr) { ctx.drawImage(cv, X, Y, cv.width / rt.dpr, cv.height / rt.dpr); return; } /* r8: the whole screen from a pixel-for-pixel picture: the plain whole-image blit (the canvas clips it) is 2 to 3 times cheaper than a source-rect blit */
    u0 = Math.floor(u0); v0 = Math.floor(v0); u1 = Math.ceil(u1); v1 = Math.ceil(v1); if (u1 > cv.width) u1 = cv.width; if (v1 > cv.height) v1 = cv.height; a0 = X + u0 / kx; b0 = Y + v0 / ky; a1 = a0 + (u1 - u0) / rt.dpr; b1 = b0 + (v1 - v0) / rt.dpr; /* r8: exactly one source pixel per device pixel */ }
  ctx.drawImage(cv, u0, v0, u1 - u0, v1 - v0, a0, b0, a1 - a0, b1 - b0);
}

/* ---------- dynamic bands ---------- */
var hits = rt.hits = { n: 0, p: [], x: new Float32Array(2048), y: new Float32Array(2048), r: new Float32Array(2048) };
/* ---------- r6: people sprites ----------
   Figures between about 6 and 150 device px tall are drawn into one sprite sheet (an off-screen canvas) and blitted from it. A figure's sprite is
   redrawn every 2 to 4 frames (staggered across the crowd), so its pose runs at 15 to 30 Hz while its position still moves every frame.
   The sprite is drawn at the figure's own sub-pixel offset and blitted on whole device pixels, so a figure that stands still is identical to a direct
   drawing. All sprites are refreshed in one pass BEFORE the frame is painted (a canvas that is written after it has been read is copied whole).
   Not used: while the zoom changes, for critters, people riding a frame, very small / very large figures, or when the sheet is full. */
var SPR = rt.sprites = { on: true, active: false, g: null, pen: null, px: 0, dpr: 0, S: null, gen: 1, fc: 0, stable: 0, pool: {}, used: 0, area: 0, pooled: 0, r: 1, tv: -1, MAX: 12e6, maxH: 560, bigH: 130, tol: 0.5, probe: false, cx: NaN, cy: NaN, redrawn: 0, direct: 0 };
var LAD = [10, 14, 20, 28, 40, 56, 80, 112, 160];
function lad(v) { for (var i = 0; i < LAD.length; i++) if (LAD[i] >= v) return LAD[i]; return v <= 704 ? Math.ceil(v / 32) * 32 : 0; /* r8: cells above 160 px in steps of 32 */ }
/* Each sprite is an ImageBitmap: the figure is drawn on a scratch OffscreenCanvas of its size class and the finished bitmap is taken away with
   transferToImageBitmap (no copy; the scratch canvas is left blank). Blitting an immutable bitmap is the cheap path. Measured slower: one shared sheet
   (a canvas that is written after it has been read is copied whole) and one small canvas per figure (every blit snapshots the canvas). */
SPR.ok = typeof OffscreenCanvas === 'function' && !!OffscreenCanvas.prototype.transferToImageBitmap;
function sprReset() { var P = SPR.S ? SPR.S.people : [], i; for (i = 0; i < P.length; i++) if (P[i]._sp) sprDrop(P[i]); SPR.gen++; }
function sprScratch(w, h) { var key = w * 1024 + h, oc = SPR.pool[key]; if (!oc) { oc = SPR.pool[key] = new OffscreenCanvas(w, h); oc._c = oc.getContext('2d', { willReadFrequently: true }); /* keeps the scratch canvas on the CPU: with a GPU canvas every sprite would be its own render target (measured 4x slower on an emulated GPU) */ oc._c._pen = SPR.pen; } return oc; }
function sprDrop(p) { var sp = p._sp; if (!sp) return; if (sp.bmp) { sp.bmp.close(); SPR.area -= sp.cw * sp.ch; SPR.used--; } p._sp = null; }
function sprPass(S, dt) {
  var px = cam.px, dpr = rt.dpr, W = rt.W, H = rt.H, fc = ++SPR.fc, on = SPR.on && SPR.ok && XS.style.on && !rt._noSpr && XS._figBox;
  if (!on) { SPR.active = false; return; }
  /* the sheet is drawn for one zoom (SPR.px). While the zoom changes its sprites are blitted scaled (0.45x to 2.1x: a little soft, only during the
     gesture); outside that range, or two frames after the camera has come to rest at another zoom, the sheet is started again at the exact zoom. */
  var r = SPR.px ? px / SPR.px : 0, same = dpr === SPR.dpr && S === SPR.S && SPR.tv === S.staticVersion, again = !same || !(r > 0.45 && r < 2.1);
  if (!again && r !== 1) { if (cam.moving || rt._benchMoving) SPR.stable = 0; else if (++SPR.stable >= 2) again = true; }
  if (again) { sprReset(); SPR.px = px; SPR.dpr = dpr; SPR.S = S; SPR.tv = S.staticVersion; SPR.stable = 0; r = 1; }
  SPR.r = r; var apx = px; px = SPR.px;
  if (!SPR.g) { SPR.g = new XS.G(); var c0 = document.createElement('canvas'); c0.width = c0.height = 8; SPR.c0 = c0.getContext('2d'); SPR.pen = new XS.Pen(SPR.c0); SPR.c0._pen = SPR.pen; }
  SPR.active = true; var cpx = rt.canvas.width * rt.canvas.height; SPR.MAX = SPR.cap || (cpx < 2.2e6 ? 6e6 : 12e6); PIC.MAX = cpx < 2.2e6 ? 3e6 : 6e6; /* r8: memory caps in pixels (4 bytes each): a phone-sized canvas gets half (24 MB of figure bitmaps, 12 MB of kept pictures); past the cap figures and pictures are drawn directly */
  var c = SPR.c0, G = SPR.g, ox = W / 2 - cam.x * px, oy = H / 2 + cam.y * px, P = S.people, n = P.length, i, vx0 = view.x0, vx1 = view.x1, vy0 = view.y0, vy1 = view.y1, FB = XS._figBox, fast = rt.speed > 1.5, t = S.t;
  var SG = XS._figSig, KY = XS._figKey, PO = XS._figPose, TOL = SPR.tol * (rt.touch && (cam.moving || r !== 1) ? 3 : 1) /* r8: during a gesture on a touch device a figure is redrawn only for a change of 1.5 px */, rephase = 24, mx = cam.x * apx, my = cam.y * apx, camMoved = again || r !== 1 || cam.moving || !!rt._benchMoving || Math.abs(mx - SPR.cx) > 0.01 || Math.abs(my - SPR.cy) > 0.01; SPR.cx = mx; SPR.cy = my; SPR.redrawn = 0; SPR.direct = 0; var zooming = r !== 1 || (cam.tpx && Math.abs(cam.tpx - cam.px) > cam.px * 1e-4);
  SPR.pen.r = c; G.begin(c, px, ox, oy, dpr, t, dt); G.ctx.setMode(0); G.view.x0 = vx0; G.view.y0 = vy0; G.view.x1 = vx1; G.view.y1 = vy1; G.labels = rt.labels;
  for (i = 0; i < n; i++) {
    var p = P[i], it = p.item, vis = false;
    if (!(apx < it.minPx || apx >= it.maxPx)) { vis = S._evalPerson(p); p._ef = fc; p._ev = vis; }
    var st = p.st, Hm = p.Hm, hpd = Hm * px * dpr, sp = p._sp;
    if (!vis || p.critter || st.frame || hpd < 6 || hpd > SPR.maxH || p.wx < vx0 - 1.5 || p.wx > vx1 + 1.5 || p.wy < vy0 - Hm - 1.2 || p.wy > vy1 + 1.2 || p._spNo > fc) { if (sp) sprDrop(p); continue; }
    var live = sp && sp.gen === SPR.gen, big = hpd > SPR.bigH, K = big ? 1 : hpd < 14 ? 6 : hpd < 48 ? 4 : hpd < 120 ? 3 : 2; if (fast && K > 2) K--;
    if (live && (sp.t === t || (fc + i) % (SPR.K || K))) continue;
    /* pose box and pose signature first (no drawing): does the figure fit its cell, and has its picture changed at all? */
    var bad = false; XS._figWant = 2; try { XS.drawPerson(G, st); } catch (e) { bad = true; } XS._figWant = 0;
    var X = (st.x * px + ox) * dpr, Y = (oy - st.y * px) * dpr, k = px * dpr, bx = Math.floor(X + FB[0] * k) - 2, by = Math.floor(Y - FB[3] * k) - 2, tw = Math.ceil(X + FB[2] * k) + 2 - bx, th = Math.ceil(Y - FB[1] * k) + 2 - by;
    if (bad || !(tw > 0 && th > 0)) { if (sp) sprDrop(p); p._spNo = fc + 240; continue; }
    /* r8: the sprite is keyed by the pose. A figure whose signature has not changed keeps its bitmap (no drawing at all); one that changes is
       redrawn at once. Large figures (above bigH) are looked at every frame, so they are never a frame behind; a large figure that changes in more
       than about one frame out of four (walking, hauling) is drawn directly until it settles, because a sprite would only add a copy. */
    var sk = p._sk || (p._sk = { v: new Float32Array(22), s0: -1, s1: 0, k: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], act: 0, dir: false, f: -9 }), kk = sk.k, sv = sk.v, j, dv, same = sk.s0 === SG[0] && sk.s1 === SG[1];
    if (same) for (j = 0; j < 14; j++) if (kk[j] !== KY[j]) { same = false; break; }
    if (same) for (j = 0; j < 22; j++) { dv = PO[j] - sv[j]; if (dv > TOL || dv < -TOL) { same = false; break; } }
    if (!same) { sk.s0 = SG[0]; sk.s1 = SG[1]; for (j = 0; j < 14; j++) kk[j] = KY[j]; for (j = 0; j < 22; j++) sv[j] = PO[j]; }
    if (big) {
      if (sk.f !== fc - 1) { sk.act = 0; sk.dir = false; } /* not looked at in the last frame (off screen, hidden): start calm */
      sk.f = fc; sk.act = same ? (sk.act > 0 ? sk.act - 1 : 0) : (sk.act < 9 ? sk.act + 3 : 12);
      if (sk.dir ? sk.act > 2 : sk.act >= 9) { sk.dir = true; if (sp) sprDrop(p); SPR.direct++; continue; }
      sk.dir = false;
    }
    if (big && !live && zooming) continue; /* no new large bitmaps in the middle of a zoom (they would be blitted scaled and thrown away): drawn directly until the camera rests */
    if (live && same && !(tw > sp.cw || th > sp.ch)) {
      /* same picture: keep it. When the camera rests, a bitmap drawn for another sub-pixel position is redrawn (a few per frame) so that a still view is exact */
      if (camMoved) continue; var dX = X - sp.X0, dY = Y - sp.Y0; dX -= Math.round(dX); dY -= Math.round(dY);
      if ((dX < 0.13 && dX > -0.13 && dY < 0.13 && dY > -0.13) || --rephase < 0) continue;
    }
    if (!live || tw > sp.cw || th > sp.ch) {
      if (sp) sprDrop(p); var cw = lad(tw * (big ? 1.04 : 1.12) + 2), ch = lad(th * (big ? 1.03 : 1.06) + 2);
      if (!cw || !ch || SPR.area + cw * ch > SPR.MAX) { p._spNo = fc + (cw && ch ? 45 : 240); p._sp = null; continue; }
      sp = p._sp = { gen: SPR.gen, bmp: null, cw: cw, ch: ch, tw: 0, th: 0, bx: 0, by: 0, X0: 0, Y0: 0, t: -1, u0: 0, v0: 0, uw: 0, vh: 0 };
    }
    SPR.redrawn++;
    var oc = sprScratch(sp.cw, sp.ch), c2 = oc._c; SPR.pen.r = c2;
    G.begin(c2, px, ox - bx / dpr, oy - by / dpr, dpr, t, dt); G.ctx.setMode(0);
    if (SPR.probe) { /* benchJS: the same calls with nothing to paint (script without raster); the bitmaps are thrown away afterwards */
      c2.save(); c2.beginPath(); c2.rect(0, 0, 0, 0); c2.clip(); try { XS.drawPerson(G, st); } catch (e) { } c2.restore(); sp.t = t; continue; }
    try { XS.drawPerson(G, st); } catch (e) { S._err(it, e); p._spNo = fc + 240; }
    /* r8: blit only the inked part of the cell (the pose box is generous; the blit of a large figure is paid by the pixel) */
    var u0 = 0, v0 = 0, u1 = tw, v1 = th;
    if (hpd > 40 && tw <= sp.cw && th <= sp.ch) { var D = c2.getImageData(0, 0, tw, th).data, row = tw * 4, e, z;
      for (; v0 < v1; v0++) { for (z = v0 * row + 3, e = z + row; z < e; z += 4) if (D[z]) break; if (z < e) break; }
      for (; v1 > v0; v1--) { for (z = (v1 - 1) * row + 3, e = z + row; z < e; z += 4) if (D[z]) break; if (z < e) break; }
      for (; u0 < u1; u0++) { for (z = v0 * row + u0 * 4 + 3, e = v1 * row; z < e; z += row) if (D[z]) break; if (z < e) break; }
      for (; u1 > u0; u1--) { for (z = v0 * row + (u1 - 1) * 4 + 3, e = v1 * row; z < e; z += row) if (D[z]) break; if (z < e) break; }
      if (u1 <= u0 || v1 <= v0) { u0 = v0 = 0; u1 = v1 = 1; } }
    if (sp.bmp) sp.bmp.close(); else { SPR.area += sp.cw * sp.ch; SPR.used++; } sp.bmp = oc.transferToImageBitmap();
    sp.bx = bx; sp.by = by; sp.tw = tw; sp.th = th; sp.X0 = X; sp.Y0 = Y; sp.t = t; sp.u0 = u0; sp.v0 = v0; sp.uw = u1 - u0; sp.vh = v1 - v0;
  }
  SPR.pen.r = SPR.c0;
}
/* ---------- r8: kept pictures for dynamic drawing (g.cached) ---------- */
var PIC = rt.pics = { S: null, m: {}, area: 0, MAX: 6e6, fc: 0 };
rt.cachedPic = function (G, slot, key, bb, fn) {
  var S = rt.S, c = rt.ctx, pen = G.ctx;
  if (G !== g || !S || pen.r !== c || pen.mode !== 1 || !SPR.on || rt._noSpr || !bb || bb.length !== 4) { fn(G); return false; }
  if (PIC.S !== S) { PIC.S = S; PIC.m = {}; PIC.area = 0; }
  var dpr = rt.dpr, px = cam.px, k = px * dpr, oxd = (rt.W / 2 - cam.x * px) * dpr, oyd = (rt.H / 2 + cam.y * px) * dpr, DW = rt.canvas.width, DH = rt.canvas.height;
  var x0 = Math.max(0, Math.floor(Math.min(bb[0], bb[2]) * k + oxd) - 2), x1 = Math.min(DW, Math.ceil(Math.max(bb[0], bb[2]) * k + oxd) + 2), y0 = Math.max(0, Math.floor(oyd - Math.max(bb[1], bb[3]) * k) - 2), y1 = Math.min(DH, Math.ceil(oyd - Math.min(bb[1], bb[3]) * k) + 2), w = x1 - x0, h = y1 - y0;
  if (w <= 0 || h <= 0) return false; /* off screen */
  var e = PIC.m[slot] || (PIC.m[slot] = { cv: null, cx: null, pen: null, ok: false, key: undefined, px: 0, x: 0, y: 0, dpr: 0, w: 0, h: 0, x0: 0, y0: 0, n: 0, wkey: undefined, f: 0 });
  var cur = e.px === px && e.x === cam.x && e.y === cam.y && e.dpr === dpr && e.w === w && e.h === h && e.x0 === x0 && e.y0 === y0;
  if (e.ok && cur && e.key === key) { if (!SPR.probe) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(e.cv, 0, 0, w, h, x0, y0, w, h); c.setTransform(k, 0, 0, -k, oxd, oyd); } return true; }
  /* not the kept picture: count the frames for which the camera and the key have stood still */
  if (cur && e.wkey === key && !cam.moving) e.n++; else { e.n = 0; e.wkey = key; e.px = px; e.x = cam.x; e.y = cam.y; e.dpr = dpr; e.w = w; e.h = h; e.x0 = x0; e.y0 = y0; e.ok = false; }
  var cw = Math.ceil(w / 64) * 64, ch = Math.ceil(h / 64) * 64, have = e.cv ? e.cv.width * e.cv.height : 0;
  if (e.n < 2 || SPR.probe || PIC.area - have + cw * ch > PIC.MAX) { fn(G); return false; }
  if (!e.cv) { e.cv = document.createElement('canvas'); e.cv.width = cw; e.cv.height = ch; e.cx = e.cv.getContext('2d'); PIC.area += cw * ch; }
  else if (e.cv.width < w || e.cv.height < h || e.cv.width > cw + 256 || e.cv.height > ch + 256) { PIC.area += cw * ch - have; e.cv.width = cw; e.cv.height = ch; }
  var o = e.cx, sc = pen.sc, a0 = c.globalAlpha; o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, e.cv.width, e.cv.height); o.globalAlpha = 1;
  /* the item's own pen draws into the picture: same wobble anchors, same line weights, moved by whole device pixels */
  o.save(); o.beginPath(); o.rect(0, 0, w, h); o.clip(); o.setTransform(k, 0, 0, -k, oxd - x0, oyd - y0); o.lineJoin = 'round'; o.lineCap = 'round'; o.lineWidth = pen._lw; if (typeof pen._fill === 'string') o.fillStyle = c.fillStyle; if (typeof pen._stroke === 'string') o.strokeStyle = c.strokeStyle; o.font = c.font; o.textAlign = c.textAlign; o.textBaseline = c.textBaseline;
  pen.r = o; G.raw = o; pen.beginPath(); var ok = true;
  try { fn(G); } catch (err) { ok = false; pen.r = c; G.raw = c; o.restore(); pen.sc = sc; pen.beginPath(); throw err; }
  pen.r = c; G.raw = c; o.restore(); pen.sc = sc; pen.beginPath(); c.globalAlpha = a0;
  e.ok = true; e.key = key; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(e.cv, 0, 0, w, h, x0, y0, w, h); c.setTransform(k, 0, 0, -k, oxd, oyd); return true;
};
var PEOPLE_KEY = { name: '(people: engine figure renderer)', kind: 1 };
function profD(m, it, band, t0, c) { var t1 = performance.now(); flushC(c); var e = m.get(it); if (!e) { e = { it: it, band: band, js: 0, ms: 0, n: 0 }; m.set(it, e); } e.js += t1 - t0; e.ms += performance.now() - t0; e.n++; }
function drawBand(S, band, t, dt) {
  var items = S.items[band], n = items.length, px = cam.px, c = rt.ctx, vx0 = view.x0, vx1 = view.x1, vy0 = view.y0, vy1 = view.y1, i, it, pen = g.ctx, sc0 = px * rt.dpr, pfd = rt._profD, pd0 = 0;
  pen.setMode(1); pen.reset(sc0);
  for (i = 0; i < n; i++) {
    it = items[i];
    if (px < it.minPx || px >= it.maxPx) continue;
    if (it.kind === 1) {
      var p = it.ref; if (!(SPR.active && p._ef === SPR.fc ? p._ev : S._evalPerson(p))) continue;
      var Hm = p.Hm; if (p.wx < vx0 - 1.5 || p.wx > vx1 + 1.5 || p.wy < vy0 - Hm - 1.2 || p.wy > vy1 + 1.2) continue;
      if (Hm * px < 2.2) continue;
      var st = p.st, fr = st.frame; rt.stats.people++; if (pfd) pd0 = performance.now();
      var sp = SPR.active ? p._sp : null;
      if (sp && sp.gen === SPR.gen && SPR.probe) rt.stats.sprites++; else
      if (sp && sp.bmp && sp.gen === SPR.gen) { /* r6: the figure has a sprite (same pixels as a direct drawing; its pose refreshed every few frames) */
        var dq = rt.dpr, oxq = rt.W / 2 - cam.x * px, oyq = rt.H / 2 + cam.y * px, rq = SPR.r, bq = rt._benchSpr ? performance.now() : 0; c.setTransform(1, 0, 0, 1, 0, 0);
        if (rq === 1) c.drawImage(sp.bmp, sp.u0, sp.v0, sp.uw, sp.vh, sp.bx + sp.u0 + Math.round((st.x * px + oxq) * dq - sp.X0), sp.by + sp.v0 + Math.round((oyq - st.y * px) * dq - sp.Y0), sp.uw, sp.vh);
        else c.drawImage(sp.bmp, sp.u0, sp.v0, sp.uw, sp.vh, (st.x * px + oxq) * dq + (sp.bx + sp.u0 - sp.X0) * rq, (oyq - st.y * px) * dq + (sp.by + sp.v0 - sp.Y0) * rq, sp.uw * rq, sp.vh * rq);
        c.setTransform(px * dq, 0, 0, -px * dq, oxq * dq, oyq * dq); rt.stats.sprites++; if (bq) rt.stats.sprRaster += performance.now() - bq; /* a blit forces the raster of a freshly drawn sprite: benches book it as raster, not script */
      } else
      try {
        if (fr) { g.push(); fr.apply(g); }
        if (p.critter) K[p.critter](g, st.x, st.y, Object.assign(p._co || (p._co = {}), p.critterOpts, { facing: st.facing, phase: st.u, moving: st.moving }));
        else XS.drawPerson(g, st);
        if (fr) g.pop();
      } catch (e) { S._err(it, e); g.begin(c, px, rt.W / 2 - cam.x * px, rt.H / 2 + cam.y * px, rt.dpr, t, dt); pen.setMode(1); }
      if (pfd) profD(pfd, PEOPLE_KEY, band, pd0, c);
      if (hits.n < 2048 && Hm * px > 5) { var k = hits.n++; hits.p[k] = p; hits.x[k] = (p.wx - cam.x) * px + rt.W / 2; hits.y[k] = rt.H / 2 - (p.wy + (st.pose === 'sleep' || st.pose === 'lie' ? 0.2 : Hm * (st.pose === 'float' || st.pose === 'swim' ? 0 : 0.5)) - cam.y) * px; hits.r[k] = Math.max(11, Hm * px * 0.55); }
      continue;
    }
    if (it.cull && (it.x1 < vx0 || it.x0 > vx1 || it.y1 < vy0 || it.y0 > vy1)) continue;
    if (it.hidden || (it.bake && rt._bgBaked && (it.bake === true || px < it.bake))) continue; /* r8 */
    if (it.behind) { var hb = it.behind; if (vx0 >= hb[0] && vy0 >= hb[1] && vx1 <= hb[2] && vy1 <= hb[3]) continue; }
    if (it.when) { var wo = true; try { wo = it.when(t, S); } catch (e) { S._err(it, e); } if (!wo) continue; }
    rt.stats.dyn++; if (pfd) pd0 = performance.now();
    pen.setMode(1); pen.reset(sc0); pen.save(); g.px = px; g._xf = 0; g._flip = 1; g._st.length = 0; g._a0 = 1;
    try { if (it.frame) it.frame.apply(g); it.fn(g, t, dt); } catch (e) { S._err(it, e); }
    pen.restore(); c.globalAlpha = 1; if (pfd) profD(pfd, it, band, pd0, c);
  }
}

/* ---------- labels overlay (screen space) ---------- */
var shown = rt.shownHotspots = [];
function layoutHotspots(S) {
  shown.length = 0; if (!rt.labels) return; var hs = S._hsSorted || (S._hsSorted = S.hotspots.slice().sort(function (a, b) { return b.priority - a.priority || a.n - b.n; })), px = cam.px, i, j, W = rt.W, H = rt.H, gap2 = rt.touch ? 46 * 46 : 30 * 30; /* m9: finger-sized pins keep finger-sized gaps */
  for (i = 0; i < hs.length; i++) { var h = hs[i]; if (px < h.minPx || px >= h.maxPx) continue; var hx = h.x, hy = h.y; if (h.at) { var q = h.at(S.t, S); hx = q[0]; hy = q[1]; } var sx = (hx - cam.x) * px + W / 2, sy = H / 2 - (hy - cam.y) * px; if (sx < -20 || sx > W + 20 || sy < -20 || sy > H + 20) continue; var hb = rt.hudBox; if (hb && sx > hb[0] - 14 && sx < hb[2] + 14 && sy > hb[1] - 14 && sy < hb[3] + 14) continue; /* keine Nadel auf der Bildunterschrift */
    var ok = true; if (h !== rt.openHotspot) for (j = 0; j < shown.length; j++) { var o = shown[j], dx = o.sx - sx, dy = o.sy - sy; if (dx * dx + dy * dy < gap2) { ok = false; break; } }
    if (ok) { h.sx = sx; h.sy = sy; shown.push(h); if (shown.length > 70) break; } }
}
var OVC = rt.ovCam = { x: 0, y: 0, px: 1, view: view };
function drawOv(S, ov, c, dpr, W, H) { OVC.x = cam.x; OVC.y = cam.y; OVC.px = cam.px; c.save(); try { ov.fn(c, W, H, S, OVC); } catch (e) { S._err(ov, e); } c.restore(); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; }
var FONT_D = XS.fonts.display, FONT_T = XS.fonts.text, FONT_M = XS.fonts.mono;
function drawOverlay(S) {
  var c = rt.ctx, dpr = rt.dpr, W = rt.W, H = rt.H, px = cam.px, i; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1;
  if (rt.labels) {
    for (i = 0; i < S.overlays.length; i++) drawOv(S, S.overlays[i], c, dpr, W, H);
    for (i = 0; i < S.zones.length; i++) { var z = S.zones[i]; if (px >= z.maxPx || px < z.minPx) continue; var a = z.maxPx === Infinity ? 1 : clamp((z.maxPx - px) / (z.maxPx * 0.35), 0, 1); if (a <= 0.02) continue; var sx = (z.x - cam.x) * px + W / 2, sy = H / 2 - (z.y - cam.y) * px, wpx = z.w * px; if (sx < -wpx || sx > W + wpx || sy < -40 || sy > H + 40) continue;
      /* calm captions: size follows the region but is capped (default 17 px, or z.size); hidden while the region is narrower than z.minW px */
      if (wpx < z.minW) continue; a *= clamp((wpx - z.minW) / (z.minW * 0.6), 0, 1); if (a <= 0.02) continue;
      var size = clamp(wpx / (z.title.length * 0.9 + 2), rt.touch ? 11 : 9.5, z.size || 17); c.font = size.toFixed(1) + 'px ' + FONT_D; c.textAlign = 'center'; c.textBaseline = 'middle'; if ('letterSpacing' in c) c.letterSpacing = (size * 0.2).toFixed(1) + 'px';
      if (c.measureText(z.title).width > wpx * 1.1) continue;
      var zc = z.color || INK, pale = z._pale; if (pale == null) { var zr = typeof zc === 'string' && zc.charAt(0) === '#' && zc.length > 6 ? (parseInt(zc.substr(1, 2), 16) * 3 + parseInt(zc.substr(3, 2), 16) * 6 + parseInt(zc.substr(5, 2), 16)) / 10 : 0; pale = z._pale = zr > 140; }
      /* pale lettering (meant for dark ground) gets a dark sepia edge, dark lettering a paper halo: never hollow-looking */
      c.globalAlpha = a * (pale ? 0.5 : 0.78); c.lineJoin = 'round'; c.strokeStyle = pale ? 'rgba(46,32,26,0.85)' : 'rgba(244,236,214,0.7)'; c.lineWidth = Math.max(2.2, size * 0.22); c.strokeText(z.title, sx, sy); c.globalAlpha = a * (pale ? 0.95 : 0.75); c.fillStyle = pale ? '#f6eeda' : zc; c.fillText(z.title, sx, sy); }
    if ('letterSpacing' in c) c.letterSpacing = '0px'; c.globalAlpha = 1;
    /* style pass: little numbered key circles: paper disc, pen ring (slightly off-round, heavier on the shadow side), hand-lettered number */
    for (i = shown.length - 1; i >= 0; i--) { var h = shown[i], open = h === rt.openHotspot, hot = h === rt.hover || open, r = rt.touch ? (open ? 14 : 12) : hot ? 11.5 : 9, wob = (h.n * 2.399) % 6.283;
      c.beginPath(); c.ellipse(h.sx, h.sy, r + 0.6, r - 0.2, wob, 0, TAU); c.fillStyle = open ? '#b5432f' : 'rgba(246,238,218,0.95)'; c.fill();
      c.strokeStyle = open ? '#6e2418' : '#3a2a20'; c.lineWidth = 1.15; c.stroke(); c.beginPath(); c.ellipse(h.sx + 0.5, h.sy + 0.5, r + 0.5, r - 0.1, wob + 0.3, wob * 0.1, wob * 0.1 + 2.2); c.lineWidth = 1.1; c.stroke();
      c.font = (rt.touch ? 15.5 : hot ? 14 : 12.5) + 'px ' + FONT_T; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = open ? '#fbf3e0' : '#3a2a20'; c.fillText(String(h.n), h.sx, h.sy + 0.5); }
    if (rt.hover && rt.hover !== rt.openHotspot) tip(c, rt.hover.title, rt.hover.sx, rt.hover.sy - 16);
  }
  if (!rt.labels) for (i = 0; i < S.overlays.length; i++) if (!S.overlays[i].labels) drawOv(S, S.overlays[i], c, dpr, W, H);
  var f = rt.follow || rt.hoverPerson;
  if (f && !f.st.hidden) { var fx = (f.wx - cam.x) * px + W / 2, fy = H / 2 - (f.wy - cam.y) * px, hh = f.Hm * px; c.beginPath(); c.ellipse(fx, fy, Math.max(7, hh * 0.3), Math.max(2.5, hh * 0.08), 0, 0, TAU); c.strokeStyle = rt.follow === f ? '#b5432f' : 'rgba(58,42,32,0.7)'; c.lineWidth = 1.5; c.setLineDash(rt.follow === f ? [] : [3, 3]); c.stroke(); c.setLineDash([]);
    if (rt.hoverPerson === f && rt.follow !== f) tip(c, f.name + (f.role ? ' · ' + f.role : ''), fx, fy - hh - 12); }
}
function tip(c, text, x, y) { c.font = '15px ' + FONT_T; var w = c.measureText(text).width + 16; x = clamp(x, w / 2 + 4, rt.W - w / 2 - 4); y = Math.max(16, y); c.fillStyle = 'rgba(58,42,32,0.94)'; c.beginPath(); if (c.roundRect) c.roundRect(x - w / 2, y - 11, w, 22, 4); else c.rect(x - w / 2, y - 11, w, 22); c.fill(); c.fillStyle = '#f4eedc'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y + 0.5); }

/* ---------- style pass: background wash and sheet edge ---------- */
var BGQ = 3, gb = new XS.G(), bgL = null, bgC = null, bgS = { ok: false, x: 0, y: 0, px: 0, age: 0, S: null };
rt.bgLater = [];
function drawBackground(S, c, dt, ox, oy, bakeGrain) {
  /* paper, then the scene's background painted small and scaled up softly (a wet wash). While the camera rests the whole lot (paper + wash, and the
     granulation too when nothing is painted under the plate) is kept in one full-size canvas and re-painted only every few frames: one blit per frame. */
  var dpr = rt.dpr, W = rt.W, H = rt.H, DW = Math.round(W * dpr), DH = Math.round(H * dpr), lw = Math.ceil(DW / BGQ), lh = Math.ceil(DH / BGQ), i;
  var rest = !cam.moving && !rt._bgFresh; rt._bgFresh = false;
  /* r6: the kept canvas is opaque (a plain copy, no blending; the `copy` operator measured slower); when nothing is painted under the static layers it also holds the `back` layer, which then needs no blit of its own */
  var sig = bakeGrain && rt._bakeBack !== false ? layerSig() : -1;
  if (rest && bgS.ok && bgS.S === S && bgS.x === cam.x && bgS.y === cam.y && bgS.px === cam.px && bgS.grain === bakeGrain && bgS.sig === sig && bgC.width === DW && bgC.height === DH && ++bgS.age < 10) { c.drawImage(bgC, 0, 0); rt._backDone = sig >= 0; rt._bgBaked = true; return bgS.grain; }
  if (!bgL) { bgL = document.createElement('canvas'); bgC = document.createElement('canvas'); }
  var T = c, pq = rt._profP, pq0 = pq ? performance.now() : 0; function bm(k) { if (!pq) return; flushC(T); if (bgL.width) flushC(bgL.getContext('2d')); var n = performance.now(); pq[k] = (pq[k] || 0) + n - pq0; pq0 = n; } bgS.ok = false;
  if (rest) { if (bgC.width !== DW || bgC.height !== DH) { bgC.width = DW; bgC.height = DH; } T = bgC._c || (bgC._c = bgC.getContext('2d', { alpha: false })); T.setTransform(1, 0, 0, 1, 0, 0); T.globalAlpha = 1; }
  T.setTransform(1, 0, 0, 1, 0, 0); T.fillStyle = XS.texPattern(T, 'paper', ox * dpr, oy * dpr); T.fillRect(0, 0, DW, DH); bm('bg.paper');
  if (S.def.background) {
    if (bgL.width !== lw || bgL.height !== lh) { bgL.width = lw; bgL.height = lh; }
    var lc = bgL.getContext('2d'); lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalAlpha = 1; lc.clearRect(0, 0, lw, lh);
    gb.begin(lc, cam.px, ox, oy, dpr / BGQ, S.t, dt); gb.view.x0 = view.x0; gb.view.y0 = view.y0; gb.view.x1 = view.x1; gb.view.y1 = view.y1; gb.labels = rt.labels; gb.bgPass = true; gb.ctx.setMode(0); rt.bgLater.length = 0;
    lc.save(); try { S.def.background(gb, view, S.t, S); } catch (e) { S._err({ name: 'background', band: 'under', seq: -1 }, e); } lc.restore(); bm('bg.fn');
    T.setTransform(1, 0, 0, 1, 0, 0); T.imageSmoothingEnabled = rest || rt.sync || !cam.moving; /* while the camera moves: nearest-neighbour (5x cheaper), the wash melts again when it rests */ T.drawImage(bgL, 0, 0, lw * BGQ, lh * BGQ); T.imageSmoothingEnabled = true; bm('bg.up');
    if (rt.bgLater.length) { gb.begin(T, cam.px, ox, oy, dpr, S.t, dt); gb.view.x0 = view.x0; gb.view.y0 = view.y0; gb.view.x1 = view.x1; gb.view.y1 = view.y1; gb.bgPass = false; gb.ctx.setMode(0); for (i = 0; i < rt.bgLater.length; i++) { T.save(); try { rt.bgLater[i](gb); } catch (e) {} T.restore(); } T.globalAlpha = 1; }
  }
  if (!rest) return false;
  /* r8: `under` items marked bake are painted here, into the kept picture, and left out of the frame while it is in use */
  var UI = S.items.under, nb = 0; for (i = 0; i < UI.length; i++) { var ui = UI[i]; if (!ui.bake || ui.kind !== 0 || ui.hidden || cam.px < ui.minPx || cam.px >= ui.maxPx || !(ui.bake === true || cam.px < ui.bake)) continue;
    if (ui.cull && (ui.x1 < view.x0 || ui.x0 > view.x1 || ui.y1 < view.y0 || ui.y0 > view.y1)) continue; if (ui.when) { var uo = true; try { uo = ui.when(S.t, S); } catch (e) { } if (!uo) continue; }
    if (!nb++) { gb.begin(T, cam.px, ox, oy, dpr, S.t, dt); gb.view.x0 = view.x0; gb.view.y0 = view.y0; gb.view.x1 = view.x1; gb.view.y1 = view.y1; gb.bgPass = false; gb.labels = rt.labels; }
    var bp = gb.ctx; bp.setMode(1); bp.reset(cam.px * dpr); bp.save(); gb.px = cam.px; gb._xf = 0; gb._flip = 1; gb._st.length = 0; gb._a0 = 1;
    try { if (ui.frame) ui.frame.apply(gb); ui.fn(gb, S.t, dt); } catch (e) { S._err(ui, e); } bp.restore(); T.globalAlpha = 1; }
  if (nb) { gb.ctx.setMode(0); bm('bg.baked'); } rt._bgBaked = true;
  if (bakeGrain) { T.setTransform(1, 0, 0, 1, 0, 0); T.globalAlpha = 1; T.fillStyle = XS.texPattern(T, 'grain', ox * dpr, oy * dpr); T.fillRect(0, 0, DW, DH); } bm('bg.grain');
  if (sig >= 0) { blit(T, 0); T.setTransform(1, 0, 0, 1, 0, 0); rt._backDone = true; bm('bg.back'); }
  c.drawImage(bgC, 0, 0); bgS.sig = sig; bgS.ok = true; bgS.S = S; bgS.x = cam.x; bgS.y = cam.y; bgS.px = cam.px; bgS.age = 0; bgS.grain = bakeGrain; return bakeGrain;
}
/* the sheet: washes stop short of the edge of the drawing's bounds in an uneven, soft line and bare paper is left around them (a book plate) */
var sheet = { S: null, cv: null, x0: 0, y0: 0, x1: 0, y1: 0, band: 0 };
function buildSheet(S) {
  var b = S.bounds, bw = b.x1 - b.x0, bh = b.y1 - b.y0, m = S.def.margin == null ? 1 : S.def.margin, band = Math.min(bw, bh) * 0.055 * m, pad = Math.max(bw, bh) * 0.04;
  sheet.S = S; sheet.band = band; sheet.cv = null; if (!(band > 0)) return;
  var X0 = b.x0 - pad, X1 = b.x1 + pad, Y0 = b.y0 - pad, Y1 = b.y1 + pad, k = Math.min(1024 / (X1 - X0), 1024 / (Y1 - Y0)), w = Math.max(8, Math.round((X1 - X0) * k)), h = Math.max(8, Math.round((Y1 - Y0) * k));
  var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var c = cv.getContext('2d'), d = c.createImageData(w, h), q = d.data, x, y, i = 0, sd = XS.strHash(S.id || 'x') & 1023, bp = band * k;
  for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
    var wx = X0 + x / k, wy = Y1 - y / k, e = Math.min(wx - b.x0, b.x1 - wx, wy - b.y0, b.y1 - wy) / band, a;
    if (e <= 0) a = 1; else if (e >= 1.25) a = 0; else { var n = XS._fld(0, x / bp * 1.6 + sd, y / bp * 1.6) * 0.6 + XS._fld(1, x / bp * 5.3, y / bp * 5.3 + sd) * 0.3 + XS._fld(2, x / bp * 17, y / bp * 17) * 0.16; a = (0.6 + 0.42 * n - e) / 0.2; a = a < 0 ? 0 : a > 1 ? 1 : a; a = a * a * (3 - 2 * a); }
    q[i++] = 242; q[i++] = 232; q[i++] = 210; q[i++] = a * 255;
  }
  c.putImageData(d, 0, 0); sheet.cv = cv; sheet.x0 = X0; sheet.y0 = Y0; sheet.x1 = X1; sheet.y1 = Y1;
}
function drawSheetEdge(S, c) {
  if (sheet.S !== S) buildSheet(S); if (!sheet.cv) return; var b = S.bounds, bd = sheet.band * 1.3;
  if (view.x0 > b.x0 + bd && view.x1 < b.x1 - bd && view.y0 > b.y0 + bd && view.y1 < b.y1 - bd) return;
  var dpr = rt.dpr, W = rt.W, H = rt.H, px = cam.px; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.imageSmoothingEnabled = true;
  var X = (sheet.x0 - cam.x) * px + W / 2, Y = H / 2 - (sheet.y1 - cam.y) * px, Wd = (sheet.x1 - sheet.x0) * px, Hd = (sheet.y1 - sheet.y0) * px, cv = sheet.cv;
  /* inner clear rectangle in screen px: only the four strips around it are drawn */
  var ix0 = (b.x0 + bd - cam.x) * px + W / 2, ix1 = (b.x1 - bd - cam.x) * px + W / 2, iy0 = H / 2 - (b.y1 - bd - cam.y) * px, iy1 = H / 2 - (b.y0 + bd - cam.y) * px;
  /* outside the bounds: plain paper (cheap fills); only the thin uneven edge band inside the bounds is drawn from the mask */
  var bx0 = (b.x0 - cam.x) * px + W / 2, bx1 = (b.x1 - cam.x) * px + W / 2, by0 = H / 2 - (b.y1 - cam.y) * px, by1 = H / 2 - (b.y0 - cam.y) * px, o = 1.5;
  c.fillStyle = XS.texPattern(c, 'paper', (W / 2 - cam.x * px) * dpr, (H / 2 + cam.y * px) * dpr);
  if (bx0 > 0) c.fillRect(0, 0, bx0 + o, H); if (bx1 < W) c.fillRect(bx1 - o, 0, W - bx1 + o, H); if (by0 > 0) c.fillRect(0, 0, W, by0 + o); if (by1 < H) c.fillRect(0, by1 - o, W, H - by1 + o);
  var cx0 = Math.max(0, bx0), cx1 = Math.min(W, bx1), cy0 = Math.max(0, by0), cy1 = Math.min(H, by1); if (cx1 <= cx0 || cy1 <= cy0) return;
  var R = shR, n = 0, ya = Math.max(cy0, iy0), yb = Math.min(cy1, iy1);
  if (iy0 > cy0) { R[n++] = cx0; R[n++] = cy0; R[n++] = cx1; R[n++] = Math.min(cy1, iy0); } if (iy1 < cy1) { R[n++] = cx0; R[n++] = Math.max(cy0, iy1); R[n++] = cx1; R[n++] = cy1; }
  if (yb > ya) { if (ix0 > cx0) { R[n++] = cx0; R[n++] = ya; R[n++] = Math.min(cx1, ix0); R[n++] = yb; } if (ix1 < cx1) { R[n++] = Math.max(cx0, ix1); R[n++] = ya; R[n++] = cx1; R[n++] = yb; } }
  /* while the camera rests the scaled strips are kept at screen size and blitted 1:1 (scaling the mask every frame costs several ms) */
  var DW = Math.round(W * dpr), DH = Math.round(H * dpr), i, j, hit = shK.S === S && shK.x === cam.x && shK.y === cam.y && shK.px === cam.px && shK.w === DW && shK.h === DH && shK.n === n;
  if (!hit && !cam.moving) {
    for (i = 0, j = 0; i < n; i += 4, j++) { var x0 = Math.floor(R[i] * dpr), y0 = Math.floor(R[i + 1] * dpr), x1 = Math.min(DW, Math.ceil(R[i + 2] * dpr)), y1 = Math.min(DH, Math.ceil(R[i + 3] * dpr)), sv = shC[j] || (shC[j] = document.createElement('canvas')), sw = Math.max(1, x1 - x0), sh = Math.max(1, y1 - y0);
      if (sv.width !== sw || sv.height !== sh) { sv.width = sw; sv.height = sh; } var sc = sv.getContext('2d'); sc.setTransform(dpr, 0, 0, dpr, -x0, -y0); sc.clearRect(x0 / dpr, y0 / dpr, sw / dpr + 1, sh / dpr + 1); sc.imageSmoothingEnabled = true;
      part(sc, cv, X, Y, Wd, Hd, R[i], R[i + 1], R[i + 2], R[i + 3]); shP[j * 2] = x0; shP[j * 2 + 1] = y0; }
    shK.S = S; shK.x = cam.x; shK.y = cam.y; shK.px = cam.px; shK.w = DW; shK.h = DH; shK.n = n; hit = true; }
  if (hit) { if (SPR.probe) return; /* benchJS: these large blits can push Chromium over its limit of pending work, and the frame's raster is then flushed here and read as script (iss mid: 10 ms) */ c.setTransform(1, 0, 0, 1, 0, 0); for (j = 0; j < n / 4; j++) c.drawImage(shC[j], shP[j * 2], shP[j * 2 + 1]); c.setTransform(dpr, 0, 0, dpr, 0, 0); }
  else for (i = 0; i < n; i += 4) part(c, cv, X, Y, Wd, Hd, R[i], R[i + 1], R[i + 2], R[i + 3]);
}
var shC = [], shK = { S: null, x: 0, y: 0, px: 0, w: 0, h: 0, n: 0 }, shR = new Float64Array(16), shP = new Float64Array(8);

/* ---------- frame ---------- */
function render(dt) {
  var S = rt.S, c = rt.ctx, dpr = rt.dpr, W = rt.W, H = rt.H; if (!S || !c) return;
  var t0 = performance.now(); viewWorld(cam, view); var U = S.ui; U.labels = rt.labels; U.following = rt.follow; U.speed = rt.speed; g.labels = rt.labels;
  rt.stats.dyn = 0; rt.stats.people = 0; rt.stats.sprites = 0; hits.n = 0; sprPass(S, dt); if (rt._benchSpr) rt.stats.sprRaster += performance.now() - t0; /* benches: the sprite pass (figure drawing, mostly raster) is not booked as script time */
  var ox = W / 2 - cam.x * cam.px, oy = H / 2 + cam.y * cam.px;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  var grainDone = false, bakeGrain = XS.style.grain > 0 && !rt._underN; /* r6: also baked when no `under` item was on screen in the last frame */
  var ph = rt._profP, pl = t0; function mark(k) { if (!ph) return; flushC(c); var n = performance.now(); ph[k] = (ph[k] || 0) + n - pl; pl = n; }
  if (ph) mark('sprites');
  rt._backDone = false; rt._bgBaked = false;
  if (XS.style.on && XS.style.soft) { grainDone = drawBackground(S, c, dt, ox, oy, bakeGrain); }
  else { c.fillStyle = S.def.paper || '#d8e2e6'; c.fillRect(0, 0, W * dpr, H * dpr);
    g.begin(c, cam.px, ox, oy, dpr, S.t, dt); g.view.x0 = view.x0; g.view.y0 = view.y0; g.view.x1 = view.x1; g.view.y1 = view.y1; g.ctx.setMode(0);
    if (S.def.background) { c.save(); try { S.def.background(g, view, S.t, S); } catch (e) { S._err({ name: 'background', band: 'under', seq: -1 }, e); } c.restore(); } }
  g.begin(c, cam.px, ox, oy, dpr, S.t, dt); g.view.x0 = view.x0; g.view.y0 = view.y0; g.view.x1 = view.x1; g.view.y1 = view.y1;
  mark('background'); g.begin(c, cam.px, ox, oy, dpr, S.t, dt); var dn0 = rt.stats.dyn + rt.stats.people; drawBand(S, 'under', S.t, dt); rt._underN = rt.stats.dyn + rt.stats.people - dn0; mark('under');
  /* style pass: one streaky granulation over the background wash and everything painted under the plate (sea, far ships): paper shows through */
  if (XS.style.on && XS.style.grain > 0 && !grainDone) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = XS.texPattern(c, 'grain', ox * dpr, oy * dpr); c.fillRect(0, 0, W * dpr, H * dpr); }
  mark('grain'); if (!rt._backDone) blit(c, 0); mark('blit');
  g.begin(c, cam.px, ox, oy, dpr, S.t, dt); drawBand(S, 'mid', S.t, dt); mark('mid');
  blit(c, 1); mark('blit');
  g.begin(c, cam.px, ox, oy, dpr, S.t, dt); drawBand(S, 'fx', S.t, dt); mark('fx');
  if (XS.style.on && XS.style.sheet !== false) drawSheetEdge(S, c); mark('sheet');
  layoutHotspots(S); drawOverlay(S); mark('labels');
  rt.frameMs = performance.now() - t0; rt._ema = (rt._ema || 0) * 0.9 + (rt.frameMs + (rt.stats.job || 0)) * 0.1;
  if (rt.sync) { manageJobs(S, 1e9); } else manageJobs(S, cam.moving ? 5 : 12);
}
rt.render = render;
/* render with fully fresh static caches (dev / screenshots) */
rt.renderSync = function () { var S = rt.S; if (!S) return; rt._bgFresh = true; rt._noSpr = !rt._sprShot; try { renderSync0(S); } finally { rt._noSpr = false; } };
function renderSync0(S) { if (baseJob && !baseJob.done) baseJob.run(1e9); viewWorld(cam, view); cur.valid = false; job = null; manageJobs(S, 1e9); render(0); };

/* r4: the most recently started running action whose camera returns a view drives the camera (a toggle that started a
   timed action first, or a camera returning null, no longer blocks a later action's camera) */
function pickActionCam(S, off) { var best = null; for (var i = 0; i < S.actions.length; i++) { var a = S.actions[i];
  if (!a.camera || !(a.running || a.on) || (off && off[a.id] === a.count)) continue; if (best && (a.t0 || 0) < (best.a.t0 || 0)) continue;
  var cv = a.camera(a.toggle ? 1 : a.p, S.t - a.t0, S); if (cv && cv.w) best = { a: a, cv: cv }; } return best; }
/* ---------- camera ---------- */
function limits() { var S = rt.S; if (!S) return; var b = S.bounds; rt.minPx = Math.min(rt.W / (b.x1 - b.x0), rt.H / (b.y1 - b.y0)) * (rt.H <= 500 ? 0.7 : 0.9); rt.maxPx = Math.max(rt.minPx * 2, S.def.maxPx || 220); }
rt.limits = limits; rt.pad = [0, 0, 0, 0];
function clampCam(o, kx, ky, kp) { var S = rt.S; if (!S) return; var b = S.bounds, P = rt.pad; o[kp] = clamp(o[kp], rt.minPx, rt.maxPx); var hw = rt.W / 2 / o[kp], hh = rt.H / 2 / o[kp], mx = (b.x1 - b.x0) * 0.03, my = (b.y1 - b.y0) * 0.03;
  /* a view larger than the bounds may sit anywhere that still covers them (r3: was forced to the centre) */
  var x0 = b.x0 - mx + hw - P[0] / o[kp], x1 = b.x1 + mx - hw + P[2] / o[kp]; o[kx] = x0 > x1 ? clamp(o[kx], x1, x0) : clamp(o[kx], x0, x1); var y0 = b.y0 - my + hh, y1 = b.y1 + my - hh + P[1] / o[kp], pb = Math.max(rt.padB || 0, P[3]) / o[kp]; /* m9: rt.padB = px of the view hidden under a bottom sheet: the camera may sink that much further so what was tapped can clear the sheet */
  o[ky] = y0 > y1 ? clamp(o[ky], y1 - pb, y0) : clamp(o[ky], y0 - pb, y1); }
rt.setView = function (x, y, px, instant) { cam.tx = x; cam.ty = y; cam.tpx = px; cam.anchor = null; cam.fly = null; clampCam(cam, 'tx', 'ty', 'tpx'); if (instant) { cam.x = cam.tx; cam.y = cam.ty; cam.px = cam.tpx; cam.vx = cam.vy = 0; } notifyCam(); };
/* ---------- home view: def.home {x,y,w[,h]} | def.home/homeBounds {x0,y0,x1,y1} | automatic crop to the subject ---------- */
function autoHomeBox(S) {
  var b = S.bounds, BA = (b.x1 - b.x0) * (b.y1 - b.y0), x0 = 1e30, y0 = 1e30, x1 = -1e30, y1 = -1e30, i, n = 0;
  var PX = [], PY = [];
  for (i = 0; i < S.people.length; i++) { var p = S.people[i]; if (!S._evalPerson(p)) continue; if (p.wx < b.x0 || p.wx > b.x1 || p.wy < b.y0 || p.wy > b.y1) continue; PX.push(p.wx); PY.push(p.wy); }
  if (PX.length > 8) { /* keep the biggest vertical cluster of people (an inset or a seabed party far below must not set the crop) */
    var idx = PY.map(function (v, k) { return k; }).sort(function (a, c) { return PY[a] - PY[c]; }), gap = Math.max(25, (b.y1 - b.y0) * 0.12), best = [0, 0], st0 = 0;
    for (i = 1; i <= idx.length; i++) if (i === idx.length || PY[idx[i]] - PY[idx[i - 1]] > gap) { if (i - st0 > best[1] - best[0]) best = [st0, i]; st0 = i; }
    var keep = idx.slice(best[0], best[1]); PX = keep.map(function (k) { return PX[k]; }); PY = keep.map(function (k) { return PY[k]; }); }
  if (PX.length) { /* 5th..95th percentile: a lone diver or a far lookout does not stretch the crop */ PX.sort(function (a, c) { return a - c; }); PY.sort(function (a, c) { return a - c; }); var lo = Math.floor(PX.length * 0.05), hi = Math.ceil(PX.length * 0.95) - 1; x0 = PX[lo]; x1 = PX[hi]; y0 = PY[lo]; y1 = PY[hi] + 2; n++; }
  var px0 = x0 - 2, px1 = x1 + 2, py0 = y0 - 2, py1 = y1 + 2;
  for (i = 0; i < S.crowds.length; i++) { var cr = S.crowds[i]; if (cr.x0 < x0) x0 = cr.x0; if (cr.x1 > x1) x1 = cr.x1; if (cr.y0 < y0) y0 = cr.y0; if (cr.y1 > y1) y1 = cr.y1; n++; }
  var fr = S.items.front; for (i = 0; i < fr.length; i++) { var it = fr[i]; if (!it.cull || it.minPx > 4) continue; var w = it.x1 - it.x0, h = it.y1 - it.y0; if (PX.length && (it.x1 < px0 || it.x0 > px1 || it.y1 < py0 || it.y0 > py1)) continue; /* only structure that touches where the people are */ if (w * h > BA * 0.4 || w > (b.x1 - b.x0) * 0.97 || h > (b.y1 - b.y0) * 0.97) continue; n++; if (it.x0 < x0) x0 = it.x0; if (it.x1 > x1) x1 = it.x1; if (it.y0 < y0) y0 = it.y0; if (it.y1 > y1) y1 = it.y1; }
  if (!n) return null;
  var pw = (x1 - x0) * 0.06 + 2, ph = (y1 - y0) * 0.08 + 2; x0 = Math.max(b.x0, x0 - pw); x1 = Math.min(b.x1, x1 + pw); y0 = Math.max(b.y0, y0 - ph); y1 = Math.min(b.y1, y1 + ph);
  if (!(x1 > x0 && y1 > y0)) return null; if ((x1 - x0) * (y1 - y0) > BA * 0.85) return null;
  return { x0: x0, y0: y0, x1: x1, y1: y1 };
}
/* m9: upright screens (phones held upright). A wide subject fitted to the width is a thin strip in a tall, empty page, so the opening view
   is a taller crop: zoomed in until the sheet fills the height, at most 3x the fitted zoom, centred on the home point. Fit (pressed twice) shows it all. */
function tallPx(px, b) { if (!(rt.H > rt.W * 1.15)) return px; return clamp(rt.H / (b.y1 - b.y0), px, Math.min(rt.maxPx, px * 3)); }
rt.homeView = function () {
  var S = rt.S; if (!S) return null; limits(); var d = S.def, h = d.home || d.homeBounds, b = S.bounds, box;
  if (h && h.w) { /* explicit {x,y,w[,h]} (r3): exactly w across (or fit w x h), centred on (x, y); no x4 zoom cap, no trim; y is only clamped so the bounds stay covered */
    var hh = h.h || h.w * rt.H / rt.W, ep = tallPx(clamp(Math.min(rt.W / h.w, rt.H / hh), rt.minPx, rt.maxPx), b), eo = { x: h.x, y: h.y, px: ep }; clampCam(eo, 'x', 'y', 'px');
    return { x: eo.x, y: eo.y, px: eo.px, box: { x0: h.x - h.w / 2, x1: h.x + h.w / 2, y0: h.y - hh / 2, y1: h.y + hh / 2 } }; }
  var explicit = !!(h && h.x1 > h.x0);
  if (explicit) box = h;
  else { if (S._autoHome === undefined) S._autoHome = autoHomeBox(S); box = S._autoHome; }
  if (!box) box = b;
  var bw = box.x1 - box.x0, bh = box.y1 - box.y0, px = Math.min(rt.W / bw, rt.H / bh), cover = Math.max(rt.W / bw, rt.H / bh);
  if (rt.H > rt.W * 1.05) { if (cover > px * 1.7) px = Math.min(cover, px * 2.6); px = tallPx(px, b); } /* portrait screens: open zoomed in rather than letterboxed */
  else if (bw / bh > rt.W / rt.H) px = px * Math.min(cover / px, 1.12); /* landscape: fit, trimming at most ~5 % off each end of a long subject */
  px = clamp(px, rt.minPx, explicit ? rt.maxPx : Math.min(rt.maxPx, rt.minPx * 4)); /* the x4 cap only guards the automatic crop */
  var o = { x: (box.x0 + box.x1) / 2, y: (box.y0 + box.y1) / 2, px: px }; clampCam(o, 'x', 'y', 'px');
  return { x: o.x, y: o.y, px: o.px, box: box };
};
rt.home = function (instant) { var v = rt.homeView(); if (!v) return; if (instant) rt.setView(v.x, v.y, v.px, true); else { rt.setFollow(null); rt.flyTo(v.x, v.y, v.px, 1.2); } rt._atHome = true; rt._homePx = v.px; rt._homeX = v.x; rt._homeY = v.y; };
/* Fit button: home view, or the whole drawing if already home */
rt.fitToggle = function () { var v = rt.homeView(); if (!v) return; var near = Math.abs(cam.tpx / v.px - 1) < 0.05 && Math.abs(cam.tx - v.x) * cam.tpx < 30 && Math.abs(cam.ty - v.y) * cam.tpx < 30; if (near && v.px > rt.minPx * 1.03) { var w = rt.wholeView(); rt.setFollow(null); rt.flyTo(w.x, w.y, w.px, 1.2); rt._atHome = false; } else rt.home(false); };
/* union of the cut structure (static items visible at overview zoom) and the people, inside the bounds */
function contentBox(S) {
  var b = S.bounds, x0 = 1e30, y0 = 1e30, x1 = -1e30, y1 = -1e30, BW = b.x1 - b.x0, BH = b.y1 - b.y0, n = 0, i, k, L;
  for (k = 0; k < 2; k++) { L = S.items[k ? 'front' : 'back']; for (i = 0; i < L.length; i++) { var it = L[i]; if (!it.cull || it.minPx > 4 || !isFinite(it.x0)) continue; if (it.x1 - it.x0 > BW * 0.97 && it.y1 - it.y0 > BH * 0.97) continue; /* full-sheet backdrops do not count */
    var a0 = Math.max(b.x0, it.x0), a1 = Math.min(b.x1, it.x1), c0 = Math.max(b.y0, it.y0), c1 = Math.min(b.y1, it.y1); if (a1 <= a0 || c1 <= c0) continue; if (a0 < x0) x0 = a0; if (a1 > x1) x1 = a1; if (c0 < y0) y0 = c0; if (c1 > y1) y1 = c1; n++; } }
  for (i = 0; i < S.people.length; i++) { var p = S.people[i]; if (!(p.wx >= b.x0 && p.wx <= b.x1 && p.wy >= b.y0 && p.wy <= b.y1)) continue; if (p.wx < x0) x0 = p.wx; if (p.wx > x1) x1 = p.wx; if (p.wy < y0) y0 = p.wy; if (p.wy + 2 > y1) y1 = Math.min(b.y1, p.wy + 2); n++; }
  return n ? { x0: x0, y0: y0, x1: x1, y1: y1 } : null;
}
/* whole-drawing view (second Fit press, 0 key, overview shots): zoomed out to the bounds, centred on them; where the view is larger than
   the bounds def.fit = {anchor: 'bottom'|'top'|'content'|'centre'} or {x, y} places it (clamped so the bounds stay covered) */
rt.wholeView = function () {
  var S = rt.S; if (!S) return null; limits(); var b = S.bounds, f = S.def.fit || {}, o = { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, px: rt.minPx }, hh = rt.H / 2 / o.px, my = (b.y1 - b.y0) * 0.03;
  if (S._contentBox === undefined) S._contentBox = contentBox(S); var cb = S._contentBox;
  if (cb && f.anchor === 'content') { o.x = (cb.x0 + cb.x1) / 2; o.y = (cb.y0 + cb.y1) / 2; }
  if (f.anchor === 'bottom') o.y = b.y0 - my + hh; else if (f.anchor === 'top') o.y = b.y1 + my - hh;
  if (f.x != null) o.x = f.x; if (f.y != null) o.y = f.y;
  clampCam(o, 'x', 'y', 'px'); return o;
};
rt.fit = function (instant) { var S = rt.S; if (!S) return; var w = rt.wholeView(); rt.setView(w.x, w.y, w.px, instant); };
rt.flyTo = function (x, y, px, dur) { var o = { tx: x, ty: y, tpx: px }; clampCam(o, 'tx', 'ty', 'tpx'); var d = Math.hypot(o.tx - cam.x, o.ty - cam.y), mid = Math.min(cam.px, o.tpx, Math.max(rt.minPx, rt.W / (d * 1.6 + 1e-6))); cam.fly = { x0: cam.x, y0: cam.y, p0: cam.px, x1: o.tx, y1: o.ty, p1: o.tpx, pm: mid, u: 0, dur: dur || clamp(1.2 + Math.abs(Math.log(o.tpx / cam.px)) * 0.5 + d * Math.min(cam.px, o.tpx) / 2500, 1.2, 4.2) }; cam.tx = o.tx; cam.ty = o.ty; cam.tpx = o.tpx; cam.anchor = null; rt.follow && rt.setFollow(null); };
rt.zoomAt = function (sx, sy, factor) { var wx = cam.x + (sx - rt.W / 2) / cam.px, wy = cam.y - (sy - rt.H / 2) / cam.px; cam.fly = null; cam.tpx = clamp(cam.tpx * factor, rt.minPx, rt.maxPx); cam.anchor = { wx: wx, wy: wy, sx: sx, sy: sy }; cam.tx = wx - (sx - rt.W / 2) / cam.tpx; cam.ty = wy + (sy - rt.H / 2) / cam.tpx; clampCam(cam, 'tx', 'ty', 'tpx'); };
function updateCam(dt) {
  var px0 = cam.px, x0 = cam.x, y0 = cam.y;
  if (cam.fly) { var f = cam.fly; f.u = Math.min(1, f.u + dt / f.dur); var e = XS.ease(f.u, 'cubic'), lp; if (f.pm < Math.min(f.p0, f.p1) * 0.98) { lp = f.u < 0.5 ? XS.lerp(Math.log(f.p0), Math.log(f.pm), XS.ease(f.u * 2, 'out')) : XS.lerp(Math.log(f.pm), Math.log(f.p1), XS.ease(f.u * 2 - 1, 'in')); } else lp = XS.lerp(Math.log(f.p0), Math.log(f.p1), e); cam.px = Math.exp(lp); cam.x = XS.lerp(f.x0, f.x1, e); cam.y = XS.lerp(f.y0, f.y1, e); if (f.u >= 1) cam.fly = null; }
  else {
    var S0 = rt.S, drove = false; if (S0 && !rt.follow && !rt.dragging) { var pick = pickActionCam(S0, rt._actCamOff); if (pick) { drove = true; actionCam(cam, pick.cv, 'tx', 'ty', 'tpx'); } }
    if (rt._actCam && !drove) { clampCam(cam, 'tx', 'ty', 'tpx'); cam.anchor = null; } rt._actCam = drove; /* back inside the bounds when the action stops driving */
    if (rt.follow) { var p = rt.follow; if (S0) S0._evalPerson(p); /* r3: tracks st.x/y while hidden too */ cam.tx = p.wx; cam.ty = p.wy + p.Hm * 0.55; clampCam(cam, 'tx', 'ty', 'tpx'); }
    if (!rt.dragging && (Math.abs(cam.vx) > 0.5 || Math.abs(cam.vy) > 0.5)) { cam.tx -= cam.vx * dt / cam.px; cam.ty += cam.vy * dt / cam.px; var dec = Math.exp(-dt * 4.5); cam.vx *= dec; cam.vy *= dec; clampCam(cam, 'tx', 'ty', 'tpx'); }
    var k = 1 - Math.exp(-dt * (rt.follow ? 5 : 14)), kz = 1 - Math.exp(-dt * 11);
    if (Math.abs(cam.tpx - cam.px) > cam.px * 0.0005) { cam.px = Math.exp(Math.log(cam.px) + (Math.log(cam.tpx) - Math.log(cam.px)) * kz); if (cam.anchor) { var a = cam.anchor; cam.x = a.wx - (a.sx - rt.W / 2) / cam.px; cam.y = a.wy + (a.sy - rt.H / 2) / cam.px; var b = rt.S.bounds; if (cam.x < b.x0 - 1e3 || cam.x > b.x1 + 1e3) cam.anchor = null; } else { cam.x += (cam.tx - cam.x) * k; cam.y += (cam.ty - cam.y) * k; } }
    else { cam.px = cam.tpx; cam.anchor = null; cam.x += (cam.tx - cam.x) * k; cam.y += (cam.ty - cam.y) * k; if (Math.abs(cam.tx - cam.x) * cam.px < 0.05) cam.x = cam.tx; if (Math.abs(cam.ty - cam.y) * cam.px < 0.05) cam.y = cam.ty; }
  }
  cam.moving = Math.abs(px0 - cam.px) > 1e-7 * cam.px || Math.abs(x0 - cam.x) * cam.px > 0.01 || Math.abs(y0 - cam.y) * cam.px > 0.01;
  if (cam.moving || rt._camDirty) notifyCam();
}
/* action cameras may leave the bounds (r3): position is free, zoom stays within the scene's limits */
function actionCam(o, cv, kx, ky, kp) { o.anchor = null; o[kx] = cv.x; o[ky] = cv.y; o[kp] = clamp(rt.W / cv.w, rt.minPx, rt.maxPx); }
rt.actionCam = actionCam;
function notifyCam() { rt._camDirty = false; if (rt.ui.onCamera) rt.ui.onCamera(cam); }
rt.setFollow = function (p) { rt.follow = p || null; if (rt.ui.onFollow) rt.ui.onFollow(rt.follow); if (p && cam.tpx < 26) { cam.tpx = Math.min(rt.maxPx, 42); cam.anchor = null; } };
rt.openSpot = function (h) { rt.openHotspot = h || null; if (rt.ui.onHotspot) rt.ui.onHotspot(rt.openHotspot); };
rt.tourGo = function (i) { var S = rt.S; if (!S || !S.tour.length) return; var n = S.tour.length; i = ((i % n) + n) % n; var s = S.tour[i], px = Math.min(rt.W / s.w, rt.H / (s.h || s.w * 0.6));
  /* r3: per-stop scene clock (jumped before tourIdx changes, so scene hooks that watch rt.tourIdx see the new time) and hooks */
  if (typeof s.t === 'number' && isFinite(s.t)) rt.jumpTo(s.t);
  rt.tourIdx = i; rt.flyTo(s.x, s.y, px);
  if (typeof s.onEnter === 'function') { try { s.onEnter(S, s, i); } catch (e) { S._err({ name: 'tour[' + i + '].onEnter', band: 'tour' }, e); } }
  if (typeof S.def.onTour === 'function') { try { S.def.onTour(i, s, S); } catch (e) { S._err({ name: 'onTour', band: 'tour' }, e); } }
  if (rt.ui.onTour) rt.ui.onTour(i, s); };
/* move the scene clock to time t (forward: stepped; backward: reset, then stepped). Deterministic like XS.dev.setTime. */
rt.jumpTo = function (t, fixed) { var S = rt.S; if (!S || !(t >= 0)) return; if (t < S.t - 1e-9) S.reset(); var dt = fixed || clamp((t - S.t) / 600, 1 / 30, 0.5); /* at most ~600 steps */ while (S.t < t - 1e-9) S.step(Math.min(dt, t - S.t)); };
rt.tourStop = function () { rt.tourIdx = -1; if (rt.ui.onTour) rt.ui.onTour(-1, null); };

/* ---------- main loop ---------- */
var last = 0, raf = 0;
function loop(now) {
  raf = requestAnimationFrame(loop);
  var rdt = (now - last) / 1000 || 0, dt = Math.min(0.1, rdt); last = now; var S = rt.S; if (!S || document.hidden) return;
  if (baseJob && !baseJob.done) { baseJob.run(14); if (rt.ui.onProgress) rt.ui.onProgress(baseJob.done ? 1 : 0.5); }
  var sdt = dt * rt.speed; if (sdt > 0) { var n = Math.max(1, Math.ceil(sdt / 0.05)); for (var i = 0; i < n; i++) S.step(sdt / n); } else S.dt = 0;
  updateCam(dt); render(sdt); autoQuality(rdt);
  rt.stats.frame++; if (rt.ui.onFrame) rt.ui.onFrame(S, dt);
}
/* r6: resolution guard for slow machines. The canvas is drawn at min(devicePixelRatio, 2). If frames stay slower than ~30 per second for two
   seconds while that scale is above 1, it is lowered one step (2 -> 1.5 -> 1) and stays there until the page is resized or another scene
   is opened: a slightly softer picture instead of a stuttering one. Never active at devicePixelRatio 1. XS.rt.autoQuality = false turns it off. */
var aq = { n: 0, sum: 0, wait: 0 };
function autoQuality(dt) {
  if (rt.autoQuality === false || rt.sync || rt.dpr <= 1) return;
  if (aq.wait > 0) { aq.wait--; return; } if (!(dt > 0) || dt >= 0.6) return;   /* skip the frames right after a change, and hitches (tab switches, loading) */
  aq.sum += dt; if (++aq.n < 12 || aq.sum < (rt.touch ? 1.2 : 2)) return; var avg = aq.sum / aq.n; aq.n = 0; aq.sum = 0;
  /* m9: touch devices decide after 1.2 s, and a frame slower than 55 ms goes straight to 1x (two seconds per step was a long stutter on a slow phone) */
  if (avg > 0.034) { rt.dprCap = Math.max(1, (rt.dpr > 1.5 && !(rt.touch && avg > 0.055) ? 1.5 : 1)); aq.wait = 20; rt._dprLowered = (rt._dprLowered || 0) + 1; if (rt.touch) rt._dprSession = rt.dprCap; /* m9: a phone that had to step down starts the next scene there */ rt.resize(); }
}
rt.start = function () { if (rt.running) return; rt.running = true; last = performance.now(); raf = requestAnimationFrame(loop); };
rt.stop = function () { rt.running = false; cancelAnimationFrame(raf); };
rt.resize = function () {
  var cv = rt.canvas; if (!cv) return; var r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, rt.dprCap || 2), W = Math.max(50, Math.round(r.width)), H = Math.max(50, Math.round(r.height));
  if (rt.maxCanvasPx && W * H * dpr * dpr > rt.maxCanvasPx) dpr = Math.max(1, Math.floor(Math.sqrt(rt.maxCanvasPx / (W * H)) * 4) / 4); /* m9: pixel budget for the canvas on phones and tablets (set by the app shell) */
  if (W === rt.W && H === rt.H && dpr === rt.dpr) return; var sized = W !== rt.W || H !== rt.H; rt.W = W; rt.H = H; rt.dpr = dpr; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  if (rt.S) { var atMin = cam.tpx <= rt.minPx * 1.02; limits(); /* m9: a change of resolution alone never moves the camera; a new size re-frames the opening view only if the camera still sits on it */
    if (!sized) { } else if (rt._atHome && Math.abs(cam.tpx / (rt._homePx || 1) - 1) < 0.02 && Math.abs(cam.tx - rt._homeX) * cam.tpx < 24 && Math.abs(cam.ty - rt._homeY) * cam.tpx < 24) rt.home(true); else if (atMin) rt.fit(true); else { clampCam(cam, 'tx', 'ty', 'tpx'); clampCam(cam, 'x', 'y', 'px'); }
    /* r8: a change of resolution alone (the step-down on a slow phone) keeps the static picture on screen, scaled, and re-inks it in slices behind it; it used to be thrown away, which left the phone re-inking everything from the coarse base two or three times in its first seconds */
    if (sized || !cur.valid) cur.valid = false; else cur.lo = true; job = null; rt._camDirty = true; if (!rt.running) render(0); }
};
rt.mount = function (canvas) { rt.canvas = canvas; rt.ctx = canvas.getContext('2d', { alpha: false }); rt.resize(); bindInput(canvas); window.addEventListener('resize', function () { rt.dprCap = (rt.touch && rt._dprSession) || 0; rt.resize(); }); if (window.ResizeObserver) new ResizeObserver(rt.resize).observe(canvas); };
rt.open = function (id) { rt.dprCap = (rt.touch && rt._dprSession) || 0; aq.n = 0; aq.sum = 0; aq.wait = rt.touch ? 24 : 40;
  rt.close(); rt.loading = id;
  return XS.load(id).then(function (S) {
    if (rt.loading !== id) return null; rt.loading = null; rt.S = S; rt.follow = null; rt.openHotspot = null; rt.hover = null; rt.hoverPerson = null; rt.tourIdx = -1;
    XS.capsuleBelow = def0(S.def.capsuleBelow, 21); rt._actCamOff = {}; rt.resize(); limits(); rt.fit(true); buildBase(S); S.reset(); S.step(1 / 60); S._autoHome = autoHomeBox(S); S._contentBox = contentBox(S); if (!rt.sync) rt.home(true); /* opening view = home (see rt.homeView) */
    if (rt.sync) { baseJob.run(1e9); } else rt.start();
    if (rt.ui.onScene) rt.ui.onScene(S); return S;
  });
};
rt.close = function () { rt.stop(); sprReset(); SPR.S = null; rt.S = null; rt.loading = null; job = null; baseJob = null; cur.valid = false; base.valid = false; rt.follow = null; rt.openHotspot = null; };

function def0(v, d) { return typeof v === 'number' && v > 0 ? v : d; }
/* ---------- input ---------- */
function bindInput(cv) {
  /* m9: one input path for mouse, pen and touch. One pointer pans (with inertia), two pinch about their midpoint and pan with it, a tap
     picks a pin or a person (wider hit areas for fingers), a double tap zooms in on the spot. rt.touch = the last pointer was a finger. */
  var pts = new Map(), panned = false, multi = false, lastT = 0, downX = 0, downY = 0, gx = 0, gy = 0, gd = 0, tapT = 0, tapX = 0, tapY = 0;
  rt.touch = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function camOff() { var S = rt.S; if (S) for (var i = 0; i < S.actions.length; i++) if (S.actions[i].running || S.actions[i].on) rt._actCamOff[S.actions[i].id] = S.actions[i].count; }
  function two() { var it = pts.values(), a = it.next().value, b = it.next().value; gx = (a[0] + b[0]) / 2; gy = (a[1] + b[1]) / 2; return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  cv.addEventListener('pointerdown', function (e) {
    if (!rt.S || (e.pointerType === 'mouse' && e.button > 1)) return; var touch = e.pointerType !== 'mouse'; if (touch !== rt.touch) { rt.touch = touch; rt._camDirty = true; } if (touch) { rt.hover = null; rt.hoverPerson = null; }
    if (pts.size >= 2) return; camOff(); try { cv.setPointerCapture(e.pointerId); } catch (err) {} var p = pos(e); pts.set(e.pointerId, p);
    if (pts.size === 1) { panned = false; multi = false; downX = p[0]; downY = p[1]; rt.dragging = true; cam.vx = cam.vy = 0; cam.fly = null; cam.anchor = null; cam.tx = cam.x; cam.ty = cam.y; cam.tpx = cam.px; lastT = e.timeStamp; }
    else { multi = true; cam.vx = cam.vy = 0; cam.fly = null; cam.anchor = null; cam.tx = cam.x; cam.ty = cam.y; cam.tpx = cam.px; gd = two(); }
  });
  cv.addEventListener('pointermove', function (e) {
    if (!rt.S) return; var p = pos(e), prev = pts.get(e.pointerId);
    if (!prev) { if (e.pointerType === 'mouse' && !pts.size) hoverAt(p[0], p[1]); return; }
    var dx = p[0] - prev[0], dy = p[1] - prev[1];
    if (pts.size === 1) {
      if (!panned) { if (Math.hypot(p[0] - downX, p[1] - downY) <= (rt.touch ? 9 : 4)) return; panned = true; dx = 0; dy = 0; /* the drag starts here: no jump by the slop */ if (rt.follow) rt.setFollow(null); }
      pts.set(e.pointerId, p); cam.tx -= dx / cam.px; cam.ty += dy / cam.px; clampCam(cam, 'tx', 'ty', 'tpx'); cam.x = cam.tx; cam.y = cam.ty;
      var now = e.timeStamp, ddt = Math.max(4, now - lastT) / 1000; lastT = now; /* event times, not handling times: a busy frame must not kill the flick */ cam.vx = clamp(cam.vx * 0.5 + dx / ddt * 0.5, -5000, 5000); cam.vy = clamp(cam.vy * 0.5 + dy / ddt * 0.5, -5000, 5000); cv.style.cursor = 'grabbing'; rt._camDirty = true;
    } else {
      /* the world point under the old midpoint goes to the new midpoint, at the new spread: zoom about the fingers and pan with them in one step */
      var ox = gx, oy = gy, od = gd; pts.set(e.pointerId, p); var d = two(); if (!(od > 0) || !(d > 0)) { gd = d; return; }
      var wx = cam.x + (ox - rt.W / 2) / cam.px, wy = cam.y - (oy - rt.H / 2) / cam.px, npx = clamp(cam.px * d / od, rt.minPx, rt.maxPx); gd = d;
      if (rt.follow) { cam.px = cam.tpx = npx; rt._camDirty = true; return; } /* following: the pinch only sets the zoom */
      cam.px = cam.tpx = npx; cam.tx = wx - (gx - rt.W / 2) / npx; cam.ty = wy + (gy - rt.H / 2) / npx; clampCam(cam, 'tx', 'ty', 'tpx'); cam.x = cam.tx; cam.y = cam.ty; rt._camDirty = true;
    }
  });
  function up(e) {
    if (!pts.has(e.pointerId)) return; var p = pos(e), cancelled = e.type === 'pointercancel'; pts.delete(e.pointerId);
    if (pts.size) { cam.vx = cam.vy = 0; lastT = e.timeStamp; return; } /* one finger of a pinch lifted: the other carries on panning, no jump */
    rt.dragging = false; cv.style.cursor = ''; var now = e.timeStamp; if (now - lastT > 120 || multi) cam.vx = cam.vy = 0;
    if (multi || panned || cancelled) { tapT = 0; return; }
    if (rt.touch && now - tapT < 330 && Math.hypot(p[0] - tapX, p[1] - tapY) < 34) { tapT = 0; dbl(p[0], p[1], false); return; }
    var hit = clickAt(p[0], p[1], rt.touch); if (rt.touch && !hit) { tapT = now; tapX = p[0]; tapY = p[1]; } else tapT = 0;
  }
  /* double tap / double click: zoom in about the spot; at the closest zoom it returns to the opening view */
  function dbl(x, y, out) { if (out) { rt.zoomAt(x, y, 0.4); return; } if (cam.tpx >= rt.maxPx * 0.97) { rt.home(false); return; } if (rt.follow) { cam.tpx = clamp(cam.tpx * 2.2, rt.minPx, rt.maxPx); return; } rt.zoomAt(x, y, 2.2); }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('pointerleave', function () { rt.hover = null; rt.hoverPerson = null; });
  /* fingers: no page scroll, rubber-banding, browser zoom, long-press callout or synthetic mouse events on the drawing (pointer events still arrive) */
  cv.addEventListener('touchstart', function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false });
  cv.addEventListener('touchmove', function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false });
  cv.addEventListener('contextmenu', function (e) { if (rt.touch) e.preventDefault(); });
  cv.addEventListener('wheel', function (e) { if (!rt.S) return; camOff(); e.preventDefault(); var p = pos(e), d = e.deltaY * (e.deltaMode === 1 ? 30 : 1); if (e.ctrlKey) d *= 4; /* trackpad pinch */ if (rt.follow) { cam.tpx = clamp(cam.tpx * Math.exp(-d * 0.0016), rt.minPx, rt.maxPx); return; } rt.zoomAt(p[0], p[1], Math.exp(-d * 0.0016)); }, { passive: false });
  cv.addEventListener('dblclick', function (e) { if (!rt.S || rt.touch) return; var p = pos(e); if (e.shiftKey) dbl(p[0], p[1], true); else rt.zoomAt(p[0], p[1], 2.5); });
  cv.addEventListener('keydown', function (e) {
    if (!rt.S) return; var s = 90 / cam.px, used = true;
    if (e.key === 'ArrowLeft') { cam.tx -= s; } else if (e.key === 'ArrowRight') { cam.tx += s; } else if (e.key === 'ArrowUp') { cam.ty += s; } else if (e.key === 'ArrowDown') { cam.ty -= s; }
    else if (e.key === '+' || e.key === '=') rt.zoomAt(rt.W / 2, rt.H / 2, 1.5); else if (e.key === '-' || e.key === '_') rt.zoomAt(rt.W / 2, rt.H / 2, 1 / 1.5); else if (e.key === '0') rt.fitToggle(); else used = false;
    if (used) { e.preventDefault(); if (e.key.indexOf('Arrow') === 0) { cam.fly = null; cam.anchor = null; if (rt.follow) rt.setFollow(null); clampCam(cam, 'tx', 'ty', 'tpx'); } }
  });
}
/* m9: fingers get wider hit areas than the mouse (pins 24 px, people their own radius + 12 px, at least 24 px), and the nearest one wins */
function pickHotspot(x, y, rad) { if (!rt.labels) return null; var best = null, bd = (rad || 14) * (rad || 14); for (var i = 0; i < shown.length; i++) { var h = shown[i], dx = h.sx - x, dy = h.sy - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = h; } } return best; }
function pickPerson(x, y, slop) { var best = null, bd = 1e9; slop = slop || 0; for (var i = 0; i < hits.n; i++) { var dx = hits.x[i] - x, dy = hits.y[i] - y, r = hits.r[i] + slop, d = dx * dx + dy * dy; if (slop && r < 24) r = 24; if (d < r * r && d < bd) { bd = d; best = hits.p[i]; } } return best; }
function hoverAt(x, y) { var h = pickHotspot(x, y); rt.hover = h; rt.hoverPerson = h ? null : pickPerson(x, y); rt.canvas.style.cursor = h || rt.hoverPerson ? 'pointer' : ''; }
function clickAt(x, y, touch) {
  var h = pickHotspot(x, y, touch ? 24 : 14), p;
  if (h && touch && Math.hypot(h.sx - x, h.sy - y) > 14 && (p = pickPerson(x, y, 0))) h = null; /* a finger in a pin's outer ring but squarely on a person means the person */
  if (h) { rt.openSpot(h === rt.openHotspot ? null : h); return true; }
  p = p || pickPerson(x, y, touch ? 12 : 0); if (p) { rt.setFollow(p === rt.follow ? null : p); return true; }
  if (rt.openHotspot) rt.openSpot(null); return false;
}
rt.pickPerson = pickPerson;

/* ---------- dev API ---------- */
/* person lookup for --follow (r3): exact name, then 'story:actorKey' / story actor names, then name substring (story actors first), then role substring */
function findPerson(S, q) {
  var s = q.toLowerCase(), P = S.people, i, k, m = /^([^:]+):(.+)$/.exec(s);
  if (m) for (i = 0; i < S.stories.length; i++) { var st = S.stories[i]; if (String(st.name).toLowerCase() !== m[1]) continue; for (k in st.actors) if (k.toLowerCase() === m[2] || st.actors[k].person.name.toLowerCase() === m[2]) return st.actors[k].person; }
  for (i = 0; i < P.length; i++) if (P[i].name.toLowerCase() === s) return P[i];
  for (i = 0; i < S.stories.length; i++) for (k in S.stories[i].actors) if (k.toLowerCase() === s) return S.stories[i].actors[k].person;
  for (i = 0; i < P.length; i++) if (P[i].story && P[i].name.toLowerCase().indexOf(s) >= 0) return P[i];
  for (i = 0; i < P.length; i++) if (P[i].name.toLowerCase().indexOf(s) >= 0) return P[i];
  for (i = 0; i < P.length; i++) if ((P[i].role || '').toLowerCase().indexOf(s) >= 0) return P[i];
  return null;
}
var sched = [];
function flush() { try { rt.canvas.getContext('2d').getImageData(0, 0, 1, 1); } catch (e) {} }
XS.dev = {
  ready: function () { return rt._ready || Promise.resolve(rt.S); },
  open: function (id) { rt.sync = true; rt.stop(); rt._ready = rt.open(id); return rt._ready.then(function () { return true; }); },  /* resolves to true (not S: CDP cannot serialise big scenes) */
  setView: function (cx, cy, wMetres) { rt.resize(); rt.setView(cx, cy, rt.W / wMetres, true); },
  overview: function () { rt.resize(); rt.fit(true); },
  home: function () { rt.resize(); rt.home(true); return rt.homeView(); },
  /* frame a person at close zoom: q = index into S.people or a name/role substring; w = metres across (default 9). Returns 'name · role' or null */
  follow: function (q, w) {
    var S = rt.S; if (!S) return null; var p = null, i;
    if (typeof q === 'number' || /^\d+$/.test(String(q))) p = S.people[+q] || null;
    else p = findPerson(S, String(q));
    if (!p) return null; rt.follow = p; rt.resize();
    S._evalPerson(p); rt.setView(p.wx, p.wy + p.Hm * 0.55, rt.W / (w || 9), true);  /* r3: framed at st.x/y even while hidden */
    return p.name + (p.role ? ' · ' + p.role : '') + (p.st.hidden ? ' (hidden now)' : '');
  },
  /* apply the running action's camera (as the app would, ignoring user cancels) instantly; returns 'actionId x,y,w' or null */
  actionCam: function () { var S = rt.S; if (!S) return null; rt.resize(); var pk = pickActionCam(S, null); if (!pk) return null; var cv = pk.cv; actionCam(cam, cv, 'tx', 'ty', 'tpx'); cam.x = cam.tx; cam.y = cam.ty; cam.px = cam.tpx; cam.fly = null; return pk.a.id + ' ' + cv.x.toFixed(1) + ',' + cv.y.toFixed(1) + ',' + cv.w.toFixed(1); },
  /* go to tour stop i instantly (applies the stop's t / onEnter like the app); returns the stop title */
  tour: function (i) { var S = rt.S; if (!S || !S.tour.length) return null; rt.resize(); rt.tourGo(i); var f = cam.fly; if (f) { cam.x = cam.tx; cam.y = cam.ty; cam.px = cam.tpx; cam.fly = null; } return S.tour[rt.tourIdx].title || ('stop ' + rt.tourIdx); },
  viewInfo: function () { return { x: cam.x, y: cam.y, px: cam.px, w: rt.W / cam.px, h: rt.H / cam.px, t: rt.S ? rt.S.t : 0 }; },
  /* deterministic: reset and step the sim with fixed dt to time t */
  setTime: function (t, fixed) { var S = rt.S, dt = fixed || 1 / 30; if (!S) return; if (t < S.t - 1e-9) { S.reset(); sched.forEach(function (s) { s.done = false; }); } while (S.t < t - 1e-9) { var d = Math.min(dt, t - S.t); for (var i = 0; i < sched.length; i++) if (!sched[i].done && S.t + d >= sched[i].t) { sched[i].done = true; S.fire(sched[i].id); } S.step(d); } },
  schedule: function (id, t0) { sched.push({ id: id, t: t0 || 0, done: false }); },
  clearSchedule: function () { sched.length = 0; },
  render: function () { rt.renderSync(); },
  fire: function (id) { return rt.S && rt.S.fire(id); },
  labels: function (on) { rt.labels = !!on; },
  errors: function () { return rt.S ? rt.S.errors : []; },
  counts: function () { return rt.S ? rt.S.count() : null; },
  /* time n frames at the current view: steady = caches warm; returns ms */
  /* benches force a raster flush per frame (1px readback) so that per-frame times are real, not deferred */
  bench: function (n, dt) { var S = rt.S, i, tot = 0, mx = 0, a = [], js = []; rt.renderSync(); rt._benchSpr = true; for (i = 0; i < (n || 60); i++) { S.step(dt || 1 / 60); var t0 = performance.now(); rt.stats.sprRaster = 0; render(1 / 60); js.push(performance.now() - t0 - rt.stats.sprRaster); flush(); var d = performance.now() - t0; tot += d; if (d > mx) mx = d; a.push(d); } rt._benchSpr = false; a.sort(function (x, y) { return x - y; }); js.sort(function (x, y) { return x - y; }); return { sprites: rt.stats.sprites, med: a[a.length >> 1], js: js[js.length >> 1], avg: tot / a.length, max: mx, p95: a[Math.floor(a.length * 0.95)], dyn: rt.stats.dyn, people: rt.stats.people }; },
  /* r8: median script time of a frame as shipped (people sprites on). Sprites are drawn through an empty clip and not blitted, so nothing is
     rasterised inside the frame (a blit of large bitmaps makes Chromium flush the pending raster in the middle of it, which would be booked as script). */
  benchJS: function (n) { var S = rt.S, i, js = []; rt.renderSync(); for (i = 0; i < 6; i++) { S.step(1 / 60); render(1 / 60); } flush(); SPR.probe = true; var bc = rt.ctx; bc.drawImage = function () { }; /* image blits left out: enough large images queued make Chromium flush the frame's raster in the middle of it (sheet edge, big sprites, a scene's own kept bitmaps) */
    try { for (i = 0; i < (n || 30); i++) { S.step(1 / 60); var t0 = performance.now(); render(1 / 60); js.push(performance.now() - t0); flush(); } } finally { SPR.probe = false; delete bc.drawImage; sprReset(); }
    js.sort(function (x, y) { return x - y; }); return { js: js[js.length >> 1], people: rt.stats.people, sprites: rt.stats.sprites, direct: SPR.direct }; },
  /* time a full static re-render (cache job) at the current view */
  benchStatic: function () { var S = rt.S; viewWorld(cam, view); cur.valid = false; job = null; var t0 = performance.now(); manageJobs(S, 1e9); flushC(cur.cx[0]); flushC(cur.cx[1]); return { ms: performance.now() - t0, items: S.items.back.length + S.items.front.length }; },
  /* per-item cost at the current view (check.sh --items). static: every static item drawn into the cache, raster flushed after each (ms each);
     dynamic: `frames` frames with a flush after every item (ms per frame, script `js` and script+raster `ms`); phases: where a steady frame goes */
  itemCosts: function (frames, top) {
    var S = rt.S, n = frames || 20, k = top || 10, i, nm = function (it) { return it.name || ('item#' + it.seq + (it.kind === 2 ? ' (emitter)' : '')); };
    rt._prof = []; viewWorld(cam, view); cur.valid = false; job = null; var t0 = performance.now(); manageJobs(S, 1e9); var sl = rt._prof, stot = performance.now() - t0; rt._prof = null;
    sl.sort(function (a, b) { return b.ms - a.ms; });
    rt.renderSync(); rt._profD = new Map(); rt._profP = {}; for (i = 0; i < n; i++) { S.step(1 / 60); render(1 / 60); }
    var dl = Array.from(rt._profD.values()), ph = rt._profP; rt._profD = null; rt._profP = null; dl.sort(function (a, b) { return b.ms - a.ms; });
    var people = 0, scene = 0, emit = 0; dl.forEach(function (e) { if (e.it === PEOPLE_KEY) people += e.ms / n; else if (e.it.kind === 2) emit += e.ms / n; else scene += e.ms / n; });
    for (var q in ph) ph[q] = +(ph[q] / n).toFixed(2);
    return { staticMs: stot, staticN: sl.length, statics: sl.slice(0, k).map(function (e) { return { name: nm(e.it), band: e.it.band, js: e.js, ms: e.ms }; }),
      dynamics: dl.slice(0, k).map(function (e) { return { name: nm(e.it), band: e.band, js: e.js / n, ms: e.ms / n, n: e.n / n }; }), phases: ph, people: people, emitters: emit, sceneDyn: scene };
  },
  /* simulate a pan/zoom gesture with live (time-sliced) caches; returns per-frame ms incl. job slices */
  benchMove: function (n) { var S = rt.S, i, tot = 0, mx = 0, x0 = cam.x, p0 = cam.px; rt.sync = false; for (i = 0; i < (n || 90); i++) { var u = i / (n || 90); cam.x = cam.tx = x0 + Math.sin(u * 6.28) * rt.W * 0.4 / p0; cam.px = cam.tpx = p0 * (1 + 0.5 * Math.sin(u * 12.56)); cam.moving = true; S.step(1 / 60); var t0 = performance.now(); render(1 / 60); flush(); var d = performance.now() - t0; tot += d; if (d > mx) mx = d; } rt.sync = true; cam.x = cam.tx = x0; cam.px = cam.tpx = p0; cam.moving = false; /* r6: was left set, so every later bench ran in camera-moving mode */ return { avg: tot / (n || 90), max: mx }; },
  /* r6: people sprites on/off (A/B), and a check that the sprite path paints the same picture as direct drawing at the current view:
     returns the number of pixels that differ by more than 24/255 in any channel, and how many figures came from the sheet */
  sprites: function (on) { SPR.on = !!on; if (!on) { SPR.active = false; } return SPR.on; },
  spriteDiff: function (control) { var S = rt.S, c = rt.canvas.getContext('2d'), w = rt.canvas.width, h = rt.canvas.height, i, n = 0, on = SPR.on; SPR.on = false; rt.renderSync(); render(0); var a = c.getImageData(0, 0, w, h).data; SPR.on = !control; rt._bgFresh = true; render(0); render(0); render(0); render(0); var b = c.getImageData(0, 0, w, h).data, spr = rt.stats.sprites, ppl = rt.stats.people;
    var x0 = w, y0 = h, x1 = 0, y1 = 0; for (i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) > 24 || Math.abs(a[i + 1] - b[i + 1]) > 24 || Math.abs(a[i + 2] - b[i + 2]) > 24) { n++; var q = i >> 2, x = q % w, y = (q / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    SPR.on = on; return { diff: n, box: n ? [x0, y0, x1, y1] : null, sprites: spr, people: ppl, sheet: SPR.used + ' sprites, ' + (SPR.area / 1e6).toFixed(2) + ' Mpx' }; },
  rt: rt
};
})();

/* Living Cutaways engine — app shell behaviour (gallery, viewer chrome). Markup + CSS live in index.html */
(function () {
'use strict';
var XS = window.XS, rt = XS.rt, clamp = XS.clamp;
function $(id) { return document.getElementById(id); }
function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
var ui = XS.ui = {};
ui.init = function () {
  var viewer = $('xs-viewer'), canvas = $('xs-canvas'); if (!viewer || !canvas) return;
  /* m9: phones and tablets (coarse pointer): finger wording, a pixel budget for the canvas and smaller caches (see API.md, "Mobile") */
  var coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  var nav = null;
  function phone() { return viewer.clientWidth <= 640; } /* the layout where cards are bottom sheets and the toolbar sits at the bottom (index.html) */
  if (coarse) { rt.lowMem = true; rt.maxCanvasPx = 2.6e6; }
  rt.mount(canvas);
  /* the lettering faces are drawn on the canvas: make sure they are loaded, then re-ink the scene so no fallback face is left in a cache */
  if (document.fonts && document.fonts.load) { Promise.all(['16px "Patrick Hand"', '16px "IM Fell English"', 'italic 16px "IM Fell English"', '16px "IM Fell English SC"', '500 16px "IBM Plex Mono"'].map(function (f) { return document.fonts.load(f).catch(function () {}); })).then(function () { if (rt.S) rt.S.staticVersion++; }); }
  /* ----- eine einzige Szene: direkt öffnen ----- */
  function setLoading(msg, err) { var l = $('xs-loading'); l.hidden = !msg; if (msg) { $('xs-loading-text').textContent = msg; l.classList.toggle('xs-err', !!err); } }
  function route() { closeMenus(); rt.resize(); setLoading('Die Szene wird getuscht \u2026');
    rt.open('wright').then(function (S) { if (!S) return; setLoading(null); canvas.focus({ preventScroll: true }); }).catch(function (e) { console.error(e); setLoading('Die Zeichnung konnte nicht geladen werden. Bitte lade die Seite neu.', true); }); }
  /* fingers on the viewer never zoom or scroll the page (iOS Safari: gesture events; the rest is touch-action / overscroll-behavior in the CSS) */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (t) { document.addEventListener(t, function (e) { if (!viewer.hidden) e.preventDefault(); }, { passive: false }); });
  viewer.addEventListener('touchmove', function (e) { var n = e.target; while (n && n !== viewer) { if (n.classList && (n.classList.contains('xs-cardbox') || n.id === 'xs-actions') && n.scrollHeight > n.clientHeight + 1) return; n = n.parentNode; } if (e.cancelable) e.preventDefault(); }, { passive: false });
  /* cards are bottom sheets on phones: a downward flick on one (while its text is scrolled to the top) puts it away */
  function sheet(card, close) { var y0 = 0, t0 = 0, on = false;
    card.addEventListener('touchstart', function (e) { on = e.touches.length === 1 && card.scrollTop <= 0; y0 = e.touches[0].clientY; t0 = e.timeStamp; }, { passive: true });
    card.addEventListener('touchmove', function (e) { if (!on) return; var dy = e.touches[0].clientY - y0; if (dy < -6 || card.scrollTop > 0) { on = false; card.style.transform = ''; return; } if (phone() && dy > 0) card.style.transform = 'translateY(' + Math.round(dy * 0.8) + 'px)'; }, { passive: true });
    function end(e) { if (!on) return; on = false; var dy = (e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientY : y0) - y0; card.style.transform = ''; if (phone() && e.type === 'touchend' && (dy > 70 || (dy > 28 && e.timeStamp - t0 < 260))) close(); }
    card.addEventListener('touchend', end); card.addEventListener('touchcancel', end); }
  sheet($('xs-spot'), function () { rt.openSpot(null); }); sheet($('xs-tour'), function () { rt.tourStop(); }); sheet($('xs-follow'), function () { rt.setFollow(null); }); sheet($('xs-actions'), function () { closeMenus(); });
  function cards() { viewer.classList.toggle('xs-hascard', !$('xs-spot').hidden || !$('xs-tour').hidden || !$('xs-follow').hidden || !$('xs-actions').hidden || !!(nav && nav.isOpen())); if (nav) nav.pad();
    if (rt.padB && $('xs-spot').hidden) { rt.padB = 0; if (rt.S && !rt.cam.fly && !rt.dragging) rt.zoomAt(rt.W / 2, rt.H / 2, 1); } /* the sheet is gone: the camera settles back inside the sheet of paper */ }
  /* the part of the viewer a card leaves free: above a bottom sheet, or left of a side card; [x0, y0, x1, y1] in canvas pixels */
  function freeBox(card) { var W = rt.W, H = rt.H, v = viewer.getBoundingClientRect(), r = card.getBoundingClientRect(), tb = viewer.querySelector('.xs-tl').getBoundingClientRect(), top = tb.bottom - v.top + 8;
    if (r.left - v.left > W * 0.35) return [0, top, r.left - v.left, H]; return r.top - v.top > H * 0.35 ? [0, top, W, r.top - v.top] : [0, top, W, H]; }
  /* ----- scene hooks ----- */
  var S = null, lastBar = '', hintT = 0;
  function hideHint() { $('xs-hint').classList.add('xs-gone'); }
  canvas.addEventListener('pointerdown', function () { clearTimeout(hintT); hintT = setTimeout(hideHint, 900); });
  rt.ui.onScene = function (s) {
    S = s; $('xs-title').textContent = s.def.title || s.id;
    buildActions(); $('xs-btn-tour').hidden = !s.tour.length; $('xs-btn-actions').hidden = !s.actions.length; setSpeed(1); setLabels(true); showFollow(null); showSpot(null); nav.build(); lastBar = ''; rt._camDirty = true;
    var hint = $('xs-hint'), tall = rt.H > rt.W * 1.15; hint.textContent = rt.touch || coarse ? 'Mit einem Finger schieben, mit zwei Fingern zoomen' : 'Ziehen zum Verschieben · Scrollen zum Zoomen · Nadeln und Personen anklicken';
    hint.classList.remove('xs-gone'); clearTimeout(hintT); hintT = setTimeout(hideHint, 7000); cards();
  };
  var NICE = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
  rt.ui.onCamera = function (cam) {
    var px = cam.px, L = NICE[0], i; for (i = 0; i < NICE.length; i++) if (NICE[i] * px <= 150) L = NICE[i];
    var key = L + '|' + Math.round(L * px); if (key === lastBar) return; lastBar = key;
    $('xs-bar').style.width = (L * px).toFixed(1) + 'px'; $('xs-bar-label').textContent = (L < 1 ? (L * 100) + ' cm' : L + ' m');
    var hp = 1.75 * px, man = $('xs-man'); if (hp >= 5 && hp <= 46) { man.style.height = hp.toFixed(1) + 'px'; man.style.visibility = 'visible'; } else man.style.visibility = 'hidden';
    $('xs-scale').textContent = '1 : ' + fmt(Math.round(3779.5 / px));
  };
  function fmt(n) { return n >= 1000 ? Math.round(n / 10) * 10 : n; }
  /* ----- toolbar ----- */
  function setLabels(on) { want0 = on; if (nav) nav.want(on); else rt.labels = on; $('xs-btn-labels').setAttribute('aria-pressed', on ? 'true' : 'false'); if (!on) { rt.openSpot(null); } }
  var want0 = true; $('xs-btn-labels').onclick = function () { setLabels(!want0); };
  function setSpeed(v) { rt.speed = v; ['0', '1', '4'].forEach(function (k) { $('xs-sp-' + k).setAttribute('aria-pressed', String(v) === k ? 'true' : 'false'); }); $('xs-speed-v').textContent = v === 0 ? 'II' : v + '×'; $('xs-btn-speed').setAttribute('aria-label', 'Tempo: ' + (v === 0 ? 'Pause' : v + '-fach')); $('xs-speed-l').textContent = v === 0 ? 'Pause' : 'Tempo'; }
  $('xs-sp-0').onclick = function () { setSpeed(0); }; $('xs-sp-1').onclick = function () { setSpeed(1); }; $('xs-sp-4').onclick = function () { setSpeed(4); };
  /* actions menu */
  var actRows = [];
  function buildActions() {
    var list = $('xs-actions-list'); list.textContent = ''; actRows = [];
    S.actions.forEach(function (a) {
      var b = el('button', 'xs-action'); b.type = 'button'; var top = el('span', 'xs-action-top'); top.appendChild(el('span', 'xs-action-label', a.label)); var stt = el('span', 'xs-action-state', a.toggle ? 'AUS' : 'BEREIT'); top.appendChild(stt); b.appendChild(top);
      if (a.desc) b.appendChild(el('span', 'xs-action-desc', a.desc)); var bar = el('span', 'xs-action-bar'), fill = el('i'); bar.appendChild(fill); b.appendChild(bar);
      b.onclick = function () { if (rt.tourIdx >= 0) rt.tourStop(); if (rt.follow) rt.setFollow(null); if (rt.openHotspot) rt.openSpot(null); nav.action(a.id); S.fire(a.id); updateActions(true); if (compact()) setTimeout(closeMenus, 250); /* m9: the sheet gets out of the way of the set piece */ }; list.appendChild(b); actRows.push({ a: a, b: b, st: stt, fill: fill, last: '' });
    });
  }
  function updateActions(force) {
    if (!S || ($('xs-actions').hidden && !force)) { var any = false; if (S) for (var k = 0; k < S.actions.length; k++) if (S.actions[k].running || S.actions[k].on) any = true; $('xs-btn-actions').classList.toggle('xs-busy', any); return; }
    var any2 = false;
    actRows.forEach(function (r) { var a = r.a, s, p = 0, dis = false; if (a.toggle) { s = a.on ? 'AN' : 'AUS'; p = a.on ? 1 : 0; any2 = any2 || a.on; } else if (a.running) { s = 'LÄUFT ' + Math.round(a.p * 100) + ' %'; p = a.p; dis = true; any2 = true; } else if (S.t < a.readyAt) { s = 'MOMENT'; dis = true; p = 0; } else s = 'BEREIT';
      if (s !== r.last) { r.last = s; r.st.textContent = s; r.b.disabled = dis; r.b.classList.toggle('xs-running', !!a.running || !!a.on); } r.fill.style.transform = 'scaleX(' + p.toFixed(3) + ')'; });
    $('xs-btn-actions').classList.toggle('xs-busy', any2);
  }
  function closeMenus() { $('xs-actions').hidden = true; $('xs-btn-actions').setAttribute('aria-expanded', 'false'); cards(); }
  $('xs-btn-actions').onclick = function (e) { var m = $('xs-actions'); m.hidden = !m.hidden; this.setAttribute('aria-expanded', m.hidden ? 'false' : 'true'); if (!m.hidden) { updateActions(true); m.scrollTop = 0; if (rt.openHotspot) rt.openSpot(null); /* the pin card sits where the menu opens */ if (phone() && rt.tourIdx >= 0) rt.tourStop(); } cards(); e.stopPropagation(); };
  $('xs-actions-close').onclick = closeMenus;
  document.addEventListener('pointerdown', function (e) { var m = $('xs-actions'); if (!m.hidden && !m.contains(e.target) && e.target !== $('xs-btn-actions') && !$('xs-btn-actions').contains(e.target)) closeMenus(); });
  /* follow card */
  var fNote = '';
  function showFollow(p) { var c = $('xs-follow'); c.hidden = !p; cards(); if (!p) return; if (nav) nav.want(want0); if (phone()) { closeMenus(); if (rt.openHotspot) rt.openSpot(null); if (rt.tourIdx >= 0) rt.tourStop(); } $('xs-follow-name').textContent = p.name; $('xs-follow-role').textContent = p.role || ''; fNote = ''; updateFollow(); }
  function updateFollow() { var p = rt.follow; if (!p || !S) return; var n = S.personNote(p) || defaultNote(p); if (p.st.hidden) n = 'Gerade nicht im Bild. Die Kamera hält den Platz.'; if (n !== fNote) { fNote = n; $('xs-follow-note').textContent = n; } }
  var POSE_NOTE = { walk: 'Geht', run: 'Rennt', stand: 'Steht da und schaut', talk: 'Redet', listen: 'Hört zu', haul: 'Zieht an der Leine', wave: 'Winkt', cheer: 'Jubelt', hammer: 'Hämmert', write: 'Schreibt mit' };
  function defaultNote(p) { return POSE_NOTE[(p.st.pose || '').split('+')[0]] || 'Ist beschäftigt'; }
  rt.ui.onFollow = showFollow; $('xs-follow-stop').onclick = function () { rt.setFollow(null); };
  /* hotspot card */
  function showSpot(h) { var c = $('xs-spot'); c.hidden = !h; cards(); if (!h) return; if (rt.tourIdx >= 0) rt.tourStop(); closeMenus(); c.scrollTop = 0; $('xs-spot-n').textContent = h.n; $('xs-spot-title').textContent = h.title; $('xs-spot-text').textContent = h.text; var st = $('xs-spot-stats'); st.textContent = ''; st.hidden = !(h.stats && h.stats.length); (h.stats || []).forEach(function (r) { st.appendChild(el('dt', null, r[0])); st.appendChild(el('dd', null, r[1])); }); cards();
    /* m9: a pin that the card would cover (or that sits under the top bar) slides into the free part of the view */
    if (h.sx != null && !rt.follow && S) { var f = freeBox(c), m = 26; rt.padB = phone() ? Math.max(0, rt.H - f[3]) : 0; var tx = clamp(h.sx, f[0] + m, f[2] - m), ty = clamp(h.sy, f[1] + m, f[3] - m); if ((tx !== h.sx || ty !== h.sy) && f[2] - f[0] > 2 * m && f[3] - f[1] > 2 * m) { var cam = rt.cam; rt.flyTo(cam.x + (h.sx - tx) / cam.px, cam.y - (h.sy - ty) / cam.px, cam.px, 0.55); } } }
  rt.ui.onHotspot = showSpot; $('xs-spot-close').onclick = function () { rt.openSpot(null); };
  var fc = 0; rt.ui.onFrame = function () { if ((++fc & 7) === 0) { updateActions(false); updateFollow(); } };
  /* keys */
  document.addEventListener('keydown', function (e) {
    if (viewer.hidden || e.metaKey || e.ctrlKey || e.altKey) return; var tag = (e.target && e.target.tagName) || '';
    if (e.key === 'Escape') { if (!$('xs-actions').hidden) closeMenus(); else if (rt.follow) rt.setFollow(null); else if (rt.openHotspot) rt.openSpot(null); else if (rt.tourIdx >= 0) rt.tourStop(); return; }
    if (tag === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
    if (e.key === 'l' || e.key === 'L') setLabels(!want0); else if (e.key === ' ') { setSpeed(rt.speed ? 0 : 1); e.preventDefault(); } else if (e.key === ']' || (e.key === 'n' && rt.tourIdx >= 0)) rt.tourGo(rt.tourIdx + 1); else if (e.key === '[') rt.tourGo(rt.tourIdx - 1); else if (e.key === 't' || e.key === 'T') { if (rt.tourIdx >= 0) rt.tourStop(); else rt.tourGo(0); }
  });
  $('xs-zoom-in').onclick = function () { rt.zoomAt(rt.W / 2, rt.H / 2, 1.8); }; $('xs-zoom-out').onclick = function () { rt.zoomAt(rt.W / 2, rt.H / 2, 1 / 1.8); }; 
  /* ----- Kapitel: Leiste (Laptop), Blätterknöpfe und Liste (Handy) ----- */
  var MQ = '(max-width:640px),(max-height:500px)', chap = -1, txt = false, want = true, strip = $('xs-strip'), pager = $('xs-pager'), list = $('xs-chapters');
  function compact() { return window.matchMedia(MQ).matches; }
  function shown(e) { return !!e && !e.hidden && e.getClientRects().length > 0; }
  /* der Rand, den Knöpfe und Karten verdecken: [links, oben, rechts, unten] in Bildpunkten */
  function insets() {
    var v = viewer.getBoundingClientRect(), H = rt.H, w = rt.W, o = [10, 10, compact() ? 10 : 62, 12], tl = viewer.querySelector('.xs-tl'), tr = viewer.querySelector('.xs-tr');
    [tl, tr].forEach(function (e) { var r = e.getBoundingClientRect(); if (r.top - v.top < H * 0.4) o[1] = Math.max(o[1], r.bottom - v.top + 8); });
    rt.hudTop = o[1];
    [tr, strip, pager].forEach(function (e) { if (!shown(e)) return; var r = e.getBoundingClientRect(); if (r.top - v.top > H * 0.5) o[3] = Math.max(o[3], v.bottom - r.top + 8); });
    rt.hudBottom = o[3];
    var c = $('xs-tour'); if (shown(c)) { var r = c.getBoundingClientRect(); if (r.width > w * 0.7) o[3] = Math.max(o[3], v.bottom - r.top + 8); else if (r.left - v.left < w * 0.3) o[0] = r.right - v.left + 16; }
    return o;
  }
  function fitBox(b, o, top) {   /* Ausschnitt [x0,y0,x1,y1] in den freien Teil des Fensters setzen */
    var fw = Math.max(60, rt.W - o[0] - o[2]), fh = Math.max(60, rt.H - o[1] - o[3]), bw = b[2] - b[0], bh = b[3] - b[1], px = Math.min(fw / bw, fh / bh), y;
    if (top && px < 90) { px = Math.min(fw / bw, 125); px = clamp(px, rt.minPx, rt.maxPx); return { x: (b[0] + b[2]) / 2 - (o[0] - o[2]) / 2 / px, y: b[3] - (rt.H / 2 - o[1]) / px, px: px }; }
    px = clamp(px, rt.minPx, rt.maxPx); return { x: (b[0] + b[2]) / 2 - (o[0] - o[2]) / 2 / px, y: (b[1] + b[3]) / 2 + (o[1] - o[3]) / 2 / px, px: px };
  }
  function syncPad() { if (!rt.W) return; rt.pad = insets(); }
  rt.homeView = function () { if (!rt.S) return null; rt.limits(); syncPad(); var b = XS.sc_wright.homeBox(), v = fitBox(b, rt.pad); v.box = { x0: b[0], y0: b[1], x1: b[2], y1: b[3] }; return v; };
  /* Ruhelage nach einer Aktion: das gewählte Kapitel, sonst die Übersicht */
  function chapView() { var s = S.tour[chap], c = compact(); syncPad(); return fitBox(c && txt && s.pic ? s.pic : s.box, rt.pad, c && !txt && rt.W > rt.H && s.pic && chap > 0); }
  rt.restView = function () { var v = chap >= 0 ? chapView() : rt.homeView(); return { x: v.x, y: v.y, w: rt.W / v.px }; };
  /* Kamera einer Aktion: Platz für Anzeige und Bildunterschrift freihalten */
  rt.actionView = function (land, port) { var o = insets(); if (compact()) o[1] += rt.W > rt.H ? 56 : 104; else o[3] += 94; var v = fitBox(rt.H > rt.W ? port : land, o); return { x: v.x, y: v.y, w: rt.W / v.px }; };
  function applyLabels() { rt.labels = want && !(txt && compact()); }
  function mark() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-k]'), function (b) { var on = +b.dataset.k === chap; if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); if (on && b.parentNode.id === 'xs-strip-list') { var p = b.parentNode; p.scrollTo({ left: b.offsetLeft - p.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); } });
    $('xs-pager-mid').innerHTML = ''; var m = $('xs-pager-mid');
    if (chap < 0) { m.appendChild(el('b', null, 'Tour starten')); m.appendChild(el('small', null, 'Die Geschichte in ' + S.tour.length + ' Bildern')); m.setAttribute('aria-label', 'Tour starten'); }
    else { m.appendChild(el('b', null, S.tour[chap].title)); m.appendChild(el('small', null, (chap + 1) + ' von ' + S.tour.length + ' · Text lesen')); m.setAttribute('aria-label', S.tour[chap].title + ', Text lesen'); }
    $('xs-pager-prev').hidden = $('xs-pager-next').hidden = chap < 0;
  }
  function frame() { if (chap < 0) return; var v = chapView(); rt._atHome = false; rt.flyTo(v.x, v.y, v.px); }
  function go(i, text) {
    if (!S) return; var n = S.tour.length, s; i = ((i % n) + n) % n; s = S.tour[i]; if (rt.openHotspot) rt.openSpot(null); if (rt.follow) rt.setFollow(null);
    closeMenus(); closeList(); var fresh = i !== chap; chap = i; txt = text; rt.tourIdx = text ? i : -1;
    if (fresh || text) { try { s.onEnter(S, s, i); } catch (e) { console.error(e); } }
    paint(); frame();
  }
  function paint() {
    var c = $('xs-tour'), s = chap >= 0 && S.tour[chap]; c.hidden = !(txt && s); $('xs-btn-tour').setAttribute('aria-pressed', txt ? 'true' : 'false');
    if (txt && s) { $('xs-tour-n').textContent = (chap + 1) + ' von ' + S.tour.length; $('xs-tour-title').textContent = s.title; $('xs-tour-text').textContent = s.text; c.scrollTop = 0; $('xs-tour-prev').disabled = chap === 0; $('xs-tour-next').textContent = chap === S.tour.length - 1 ? 'Von vorn' : 'Weiter →'; }
    applyLabels(); mark(); cards();
  }
  function shut(refit) { if (!txt) return; txt = false; rt.tourIdx = -1; paint(); if (refit) frame(); }
  rt.tourGo = function (i) { go(i, true); }; rt.tourStop = function () { shut(false); }; rt.ui.onTour = function () {};
  function leave() { chap = -1; txt = false; rt.tourIdx = -1; paint(); }
  function closeList() { list.hidden = true; $('xs-btn-chapters').setAttribute('aria-expanded', 'false'); cards(); }
  function buildNav() {
    $('xs-strip-list').textContent = ''; $('xs-chapters-list').textContent = '';
    S.tour.forEach(function (s, i) { var a = el('button', 'xs-tab', s.k), b = el('button', 'xs-row'); a.type = b.type = 'button'; a.title = s.title; a.dataset.k = b.dataset.k = i; b.appendChild(el('span', 'xs-row-n', String(i + 1))); var t = el('span', 'xs-row-t'); t.appendChild(el('b', null, s.title)); t.appendChild(el('small', null, s.k)); b.appendChild(t); a.onclick = b.onclick = function () { go(i, true); }; $('xs-strip-list').appendChild(a); $('xs-chapters-list').appendChild(b); });
    chap = -1; txt = false; paint();
  }
  $('xs-btn-tour').onclick = function () { if (txt) shut(true); else go(chap < 0 ? 0 : chap, true); };
  $('xs-tour-prev').onclick = function () { go(chap - 1, true); }; $('xs-tour-next').onclick = function () { go(chap + 1, true); };
  $('xs-tour-close').onclick = $('xs-tour-big').onclick = function () { shut(true); };
  $('xs-strip-prev').onclick = function () { go(chap < 0 ? 0 : chap - 1, txt || chap < 0); }; $('xs-strip-next').onclick = function () { go(chap + 1, txt || chap < 0); };
  $('xs-pager-prev').onclick = function () { go(chap - 1, false); }; $('xs-pager-next').onclick = function () { go(chap + 1, false); }; $('xs-pager-mid').onclick = function () { go(chap < 0 ? 0 : chap, true); };
  $('xs-btn-chapters').onclick = function () { var open = list.hidden; closeMenus(); if (rt.openHotspot) rt.openSpot(null); if (rt.follow) rt.setFollow(null); if (txt) shut(false); list.hidden = !open; this.setAttribute('aria-expanded', open ? 'true' : 'false'); cards(); if (open) { var cur = list.querySelector('[aria-current]'); list.scrollTop = cur && cur.offsetTop > list.clientHeight - 70 ? cur.offsetTop - list.clientHeight / 2 : 0; } };
  $('xs-chapters-close').onclick = closeList; sheet(list, closeList);
  document.addEventListener('pointerdown', function (e) { if (!list.hidden && !list.contains(e.target) && !$('xs-btn-chapters').contains(e.target)) closeList(); });
  $('xs-btn-speed').onclick = function () { setSpeed(rt.speed === 1 ? 4 : rt.speed === 4 ? 0 : 1); };
  $('xs-btn-fit').onclick = $('xs-zoom-fit').onclick = function () { if (chap >= 0 || txt) { leave(); rt.home(false); } else rt.fitToggle(); };
  /* quer über die Textkarte wischen blättert */
  (function () { var c = $('xs-tour'), x0 = 0, y0 = 0, on = false; c.addEventListener('touchstart', function (e) { on = e.touches.length === 1; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true }); c.addEventListener('touchend', function (e) { if (!on || !txt) return; on = false; var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; if (Math.abs(dx) > 55 && Math.abs(dx) > 2 * Math.abs(dy)) { if (dx < 0) go(chap + 1, true); else if (chap > 0) go(chap - 1, true); } }, { passive: true }); })();
  /* Tastatur: Bild auf/ab blättert immer, die Pfeile nur, solange ein Kapiteltext offen ist */
  document.addEventListener('keydown', function (e) { if (!S || e.metaKey || e.ctrlKey || e.altKey) return; var d = e.key === 'PageDown' || (txt && e.key === 'ArrowRight') ? 1 : e.key === 'PageUp' || (txt && e.key === 'ArrowLeft') ? -1 : 0; if (d) { e.preventDefault(); e.stopPropagation(); if (chap < 0) go(0, true); else if (chap + d >= 0) go(chap + d, txt); } else if (e.key === 'Escape' && !list.hidden) { closeList(); e.stopPropagation(); } else if (e.key === 'Escape' && txt && $('xs-actions').hidden && !rt.openHotspot) { shut(true); e.stopPropagation(); } }, true);
  var rz = 0, tall = null; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { if (!S) return; closeList(); closeMenus(); applyLabels(); syncPad(); var up = rt.H > rt.W * 1.1; if (tall !== null && up !== tall) S.staticVersion++; tall = up; if (chap >= 0) frame(); else if (rt._atHome) rt.home(true); }, 180); });
  nav = { build: function () { tall = rt.H > rt.W * 1.1; buildNav(); rt.home(true); }, pad: syncPad, isOpen: function () { return !list.hidden; }, want: function (v) { want = v; applyLabels(); }, action: function (id) { txt = false; rt.tourIdx = -1; chap = -1; for (var i = 0; i < S.tour.length; i++) if (S.tour[i].acts && S.tour[i].acts.indexOf(id) >= 0) chap = i; paint(); } };
  route();
};
})();

