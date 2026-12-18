/*
Der Flyer der Brüder Wright: deutsche Schnittbild-Szene, mit Claude erstellt.
Grundlage: "Living Cutaways - Famous cross sections" von Robert Bye (https://claude.ai/u/bye)
Original: https://claude.ai/artifact/5RZXVxgjK2FK4gPWy7R3FH
Zeichen-Engine, Bedienoberfläche und Bildstil stammen aus dem Original und wurden angepasst; die Wright-Szene ist neu.
*/
/* DER FLYER — main.js: Grundmaße, Zustandsmodell (Flüge, Böe, Verwindung), Hilfen, Himmel, Szene.
   Maße in Metern, y nach oben. Der Flyer schaut nach LINKS; x = 0 ist die Flügelvorderkante im Flugzeug-Koordinatensystem. */
(function () {
  var W = XS.sc_wright = {}, K = XS.kit, PI = Math.PI, TAU = PI * 2, INK = XS.INK, clamp = XS.clamp, lerp = XS.lerp, seq = XS.seq, sin = Math.sin, cos = Math.cos;
  var C = W.col = { card: '#f6f0de', muslin: '#efe6cc', muslinD: '#d9cca8', spruce: '#d3ab6c', spruceD: '#a87d45', ash: '#b98c52', steel: '#b9c0c4', iron: '#55555a', ironD: '#3d3a39', alu: '#c3c6c4', aluD: '#8f9698', brass: '#c9a24c',
    cu: '#c07e5a', rust: '#a4492f', sand: '#e6d3a3', sandD: '#cdb680', sandL: '#f1e4c0', sea: '#8fb0b4', water: '#86a8a4', mix: '#a9bcc8', fire: '#f0a63a', hot: '#dc6a2e', smoke: '#9a8f80', suit: '#3d3d48', red: '#b0402e', blue: '#4f6f94', green: '#6f8256', wood: '#b28a58', woodD: '#85613a', board: '#c7a878' };
  XS.cutDefs.wSand = { base: '#d8bf86', mark: '#efdfb2', kind: 'dots' };
  XS.cutDefs.wSandD = { base: '#b99a62', mark: '#dcc48c', kind: 'dash' };
  XS.cutDefs.wAlu = { base: '#8a9092', mark: '#b7bcbb', kind: 'diag', gap: 4 };
  XS.cutDefs.wIron = { base: '#6a6662', mark: '#8d8882', kind: 'fine' };
  XS.cutDefs.wWood = { base: '#a37a48', mark: '#cda56c', kind: 'diag', gap: 4 };
  W.F = function (c, lw) { return { fill: c, stroke: true, lw: lw || 'fine' }; };
  W.H = function (c, a, lw) { return { stroke: c || INK, lw: lw || 'hair', alpha: a == null ? 1 : a }; };
  W.X0 = -5.0; W.X1 = 14.0; W.FX = 0.25; W.RAIL = 0.20; W.SKID = 0.30;
  W.CH = 1.98; W.LO = [0, 0.42]; W.UP = [0, 2.30]; W.INC = -0.0597; W.PROP = [2.34, 1.38, 1.295];
  W.CARD = { VF: [4.9, 3.1, 8.55, 4.9], VR: [8.65, 3.1, 10.75, 4.9], FL: [10.85, 3.1, 13.5, 4.9],
    S1: [-4.5, -5.25, -2.0, -1.15], S2: [-1.9, -5.25, 0.2, -1.15], S3: [0.3, -5.25, 3.2, -1.15], S4: [3.3, -5.25, 5.35, -1.15], S5: [5.45, -5.25, 8.15, -1.15], S6: [8.25, -5.25, 9.9, -1.15], S7: [10.0, -5.25, 11.7, -1.15], S8: [11.8, -5.25, 13.5, -1.15] };
  W.TITLE = { VF: 'Von vorn: verwundene Flügel statt Querruder', VR: 'Von hinten: Kettenantrieb', FL: 'Vier Flüge, maßstäblich', S1: '1899 · Die Schachtel im Fahrradladen', S2: '1900–01 · Zu wenig Auftrieb', S3: '1901 · Der Windkanal im Laden',
    S4: '1902 · Steuern um drei Achsen', S5: '1903 · Ein Motor in sechs Wochen', S6: '1903 · Der Propeller', S7: '14. Dez. 1903 · Der Münzwurf', S8: 'Und danach' };

  /* ---- Zustand: eine geschlossene Funktion der Szenenzeit ---- */
  var ST = { t: -1 };
  W.ALT1 = [[0, 0], [1.6, 0.9], [3.6, 3.0], [5.2, 1.0], [7.2, 2.7], [9.0, 1.5], [10.6, 1.9], [12, 0]];
  W.ALT4 = [[0, 0], [1, 2.4], [2, 0.9], [3, 3.0], [4.2, 1.1], [5.5, 2.4], [7, 1.8], [10, 2.2], [14, 2.0], [17, 2.3], [18, 1.2], [18.8, 2.4], [20, 0]];
  W.st = function (S) {
    if (ST.t === S.t && ST.S === S) return ST;
    var P = ST, a, b, k = S.state.w; P.t = S.t; P.S = S;
    P.mode = 'WARMLAUFEN'; P.d = 0; P.alt = 0; P.y = W.SKID; P.rot = 0; P.ele = 0.05 * sin(S.t * 0.9); P.warp = 0; P.pilot = 'O'; P.run = -1; P.time = 0; P.dist = 0; P.broken = 0; P.gust = 0; P.boe = -1; P.ox = 0; P.f1 = -1; P.f4 = -1; P.free = 0; P.rew = 0; P.truck = 0; P.v = 0;
    function alt(tb, b) { return Math.max(0, seq(b, tb)); }
    if (S.actionRunning('flug1')) { a = S.actionTime('flug1'); P.f1 = a; P.mode = 'FLUG 1 · ORVILLE';
      if (a < 2) { P.run = 0; }
      else if (a < 9.2) { P.run = a - 2; P.d = 0.2325 * P.run * P.run; P.v = 0.465 * P.run; }
      else if (a < 21.2) { b = a - 9.2; P.time = b; P.dist = 36.6 * b / 12; P.d = 12.05 + P.dist; P.v = 3.05; P.alt = alt(W.ALT1, b); P.free = 1; P.ele = clamp((alt(W.ALT1, b + 0.5) - P.alt) * 0.35, -0.34, 0.34); P.rot = -clamp((alt(W.ALT1, b + 0.25) - alt(W.ALT1, Math.max(0, b - 0.25))) / 3.2, -0.16, 0.16) * clamp(P.alt / 1.3, 0, 1); P.warp = 0.35 * sin(b * 1.3); P.y = b < 1.4 ? lerp(W.SKID, 0.02, b / 1.4) + P.alt * 0.5 : 0.02 + P.alt * 0.5; }
      else { P.time = 12; P.dist = 36.6; P.free = 1; b = XS.ease((a - 26.5) / 4.5); P.d = 48.65 * (1 - b); P.rew = a > 26.5 ? 1 : 0; P.y = lerp(0.02, W.SKID, b > 0.9 ? (b - 0.9) * 10 : 0); if (b > 0.9) P.free = 0; } }
    if (S.actionRunning('flug4')) { a = S.actionTime('flug4'); P.f4 = a; P.pilot = 'W'; P.mode = 'FLUG 4 · WILBUR';
      if (a < 1) { P.run = 0; }
      else if (a < 6) { P.run = a - 1; P.d = 0.482 * P.run * P.run; P.v = 3.4; }
      else if (a < 26) { b = a - 6; P.time = 59 * b / 20; P.dist = 260 * b / 20; P.d = 12.05 + P.dist; P.v = 4.4; P.alt = alt(W.ALT4, b); P.free = 1; P.ele = clamp((alt(W.ALT4, b + 0.4) - P.alt) * 0.3, -0.34, 0.34); P.rot = -clamp((alt(W.ALT4, b + 0.2) - alt(W.ALT4, Math.max(0, b - 0.2))) / 4, -0.15, 0.15) * clamp(P.alt / 1.3, 0, 1); P.warp = 0.4 * sin(b * 1.1); P.y = b < 1.2 ? lerp(W.SKID, 0.02, b / 1.2) + P.alt * 0.5 : 0.02 + P.alt * 0.5; }
      else { P.time = 59; P.dist = 260; P.free = 1; P.broken = a < 34.5 ? 1 : 0; b = XS.ease((a - 31) / 4); P.d = 272.05 * (1 - b); P.rew = a > 31 ? 1 : 0; P.y = lerp(0.02, W.SKID, b > 0.97 ? (b - 0.97) * 33 : 0); if (b > 0.97) P.free = 0; } }
    if (S.actionRunning('boe')) { a = S.actionTime('boe'); P.boe = a; P.mode = 'DIE BÖE'; P.pilot = ''; P.d = 30; P.free = 1; P.broken = 1; P.gust = seq(a, [[0, 0.2], [4.5, 0.3], [6, 1], [11, 1], [14, 0.3]]);
      P.rot = seq(a, [[0, 0], [5.8, 0], [6.6, -0.18], [7.2, -0.12], [8.2, -1.1], [9.4, -2.4], [10.4, -PI, 'in'], [10.7, -PI + 0.12], [11, -PI]]);
      P.ox = seq(a, [[0, 0], [6.4, 0], [8.2, 1.1], [10.4, 3.4], [11.2, 3.6]]); P.cy = seq(a, [[0, 1.32], [6.2, 1.32], [7.2, 1.5], [8.4, 2.35], [9.4, 2.2], [10.4, 1.2, 'in'], [10.7, 1.3], [11, 1.18]]); }
    if (S.actionRunning('warp')) { a = S.actionTime('warp'); P.mode = 'VERWINDUNG'; P.warp = seq(a, [[0, 0], [2.5, 0], [4.5, 1], [8, 1], [10.5, -1], [14, -1], [16, 0], [18, 0]]); }
    P.mot = P.boe >= 0 ? 0 : (P.f1 > 21.2 && P.f1 < 29) || (P.f4 > 26 && P.f4 < 33.5) ? 0 : 1;
    P.th = k.th; P.pr = k.th * 8 / 23; P.slow = S.actionRunning('takt');
    P.fx = W.FX; P.fy = P.y + (P.mot && !P.free ? 0.0025 * sin(S.t * 37) : 0);
    if (P.boe >= 0) { var cs = cos(P.rot), sn = sin(P.rot), cx = 1.0, cy = 1.3; var mn = 9; [[-2.1, 1.0], [-2.0, 1.5], [4.0, 0.42], [4.0, 2.18], [0, 2.4], [1.98, 2.28], [1.75, 0.04], [0, 0.03]].forEach(function (q) { mn = Math.min(mn, (q[0] - cx) * sn + (q[1] - cy) * cs); }); P.cy = Math.max(P.cy, 0.02 - mn); P.fx = W.FX + cx + P.ox - (cx * cs - cy * sn); P.fy = P.cy - (cx * sn + cy * cs); }
    return P;
  };
  W.upright = function () { var r = XS.rt; return !!(r && r.H > r.W * 1.1); };
W.homeBox = function () { return W.upright() ? [-2.5, -5.35, 4.5, 4.35] : [-4.65, -5.5, 13.65, 4.98]; };
  W.part = function (id, a, b) { var c = W.CARD[id], m = 0.06; return [c[0] - m, a == null ? c[1] - m : c[1] + a, c[2] + m, b == null ? c[3] + m : c[1] + b]; };
  W.stop = function (S, id) { S.actions.forEach(function (a) { if (a.id !== id && a.running) { a.running = false; a.p = 0; } }); };
  W.wx = function (p, S) { return p + W.st(S).d; };   /* Bodenpunkt p (gemessen am Start) -> Blatt */

  /* ---- Bild im Speicher: einmal getuscht, unter der aktuellen Lage eingesetzt ---- */
  var CV = {};
  W.pic = function (g, key, x0, y0, x1, y1, draw) {
    var rt = XS.rt, c = g.raw || g.ctx, dpr = (rt && rt.dpr) || 1, q = g.px * dpr, e = CV[key], moving = rt && rt.cam && rt.cam.moving;
    if (g.measuring || !c || !c.drawImage || (x1 - x0) * g.px < 6) { draw(g); return; }
    var cap = Math.sqrt((rt && rt.lowMem ? 3e6 : 9e6) / ((x1 - x0) * (y1 - y0))); if (q > cap) q = cap;
    if (!e || (Math.abs(e.q / q - 1) > 0.004 && !(moving && Math.abs(e.q / q - 1) < 0.7)) || e.sv !== (W.S ? W.S.staticVersion : 0)) {
      var cv = (e && e.cv) || document.createElement('canvas'), g2 = W._g2 || (W._g2 = new XS.G()); cv.width = Math.ceil((x1 - x0) * q) + 6; cv.height = Math.ceil((y1 - y0) * q) + 6;
      g2.begin(cv.getContext('2d'), q / dpr, (3 - x0 * q) / dpr, (3 + y1 * q) / dpr, dpr, 0, 0); g2.view = { x0: x0 - 1, y0: y0 - 1, x1: x1 + 1, y1: y1 + 1 }; if (g2.ctx.setMode) { g2.ctx.setMode(2); g2.ctx.reset(q); }
      try { draw(g2); } catch (err) { if (!W._err) { W._err = 1; console.error('[XS] draw error in "' + key + '": ' + (err && err.stack)); } }
      e = CV[key] = { cv: cv, q: q, sv: W.S ? W.S.staticVersion : 0 };
    }
    c.save(); c.globalAlpha = g.ctx.globalAlpha; c.translate(x0, y1); c.scale(1 / e.q, -1 / e.q); c.drawImage(e.cv, -3, -3); c.restore();
  };
  /* lokales Maßstabsfeld für Karten */
  W.loc = function (g, ox, oy, k, fn) { g.push().translate(ox, oy).scale(k, k); fn(g); g.pop(); };
  W.lines = function (g, arr, x, y, sz, o) { o = o || {}; for (var i = 0; i < arr.length; i++) g.text(arr[i], x, y - i * sz * 1.24, { size: sz, align: o.align || 'left', fill: o.fill || '#4a382c', minPx: 4, font: o.font, fit: o.fit, halo: o.halo }); };
  W.arrow = function (g, x0, y0, x1, y1, col, w, o) { o = o || {}; var a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); if (L < w * 1.2) return; var h = Math.min(L * 0.5, w * 2.6); g.push().translate(x0, y0).rotate(a);
    g.poly([0, -w / 2, L - h, -w / 2, L - h, -w * 1.25, L, 0, L - h, w * 1.25, L - h, w / 2, 0, w / 2], { fill: col, stroke: true, lw: 'hair', alpha: o.alpha == null ? 1 : o.alpha }); g.pop(); };
  /* Gleitdaten des Flügelschnitts: Wölbung 1:20, größte Höhe bei 30 % */
  W.cam = function (s) { return s < 0.3 ? 1 - Math.pow((0.3 - s) / 0.3, 2) : 1 - Math.pow((s - 0.3) / 0.7, 2); };
  W.foil = function (g, x, y, ch, o) {   /* Vorderkante bei x,y; Hinterkante rechts; o.ang, o.cam (Wölbung), o.cut */
    o = o || {}; var cm = (o.cam == null ? 0.05 : o.cam) * ch, th = (o.th || 0.021) * ch, n = 22, i, s, up = [], lo = [], T = function (s) { return s < 0.02 ? 0.65 : s < 0.74 ? 1 : lerp(1, 0.22, (s - 0.74) / 0.26); };
    for (i = 0; i <= n; i++) { s = i / n; up.push([s * ch, cm * W.cam(s) + th * T(s) / 2]); lo.push([s * ch, cm * W.cam(s) - th * T(s) / 2]); }
    g.push().translate(x, y).rotate(o.ang || 0); g.poly(up.concat(lo.slice().reverse()), { fill: o.fill || C.muslin, stroke: true, lw: o.lw || 'obj' });
    if (o.cut) {
      /* Rippe: zwei Eschenleisten mit Klötzchen; zwei Holme aus Fichte; Baumwollstoff oben und unten */
      for (i = 2; i < n; i++) { if (i % 2) continue; s = i / n; if (Math.abs(s - 0.73) < 0.04) continue; g.rect(s * ch - 0.022, cm * W.cam(s) - th * 0.30 * T(s), 0.044, th * 0.6 * T(s), { fill: C.spruce, stroke: true, lw: 'hair' }); }
      g.polyline(up.map(function (p) { return [p[0], p[1] - th * 0.2]; }), W.H(C.woodD, 0.9, 'fine')); g.polyline(lo.map(function (p) { return [p[0], p[1] + th * 0.2]; }), W.H(C.woodD, 0.9, 'fine'));
      g.path(function (c) { c.arc(0.018, 0.0, 0.03, PI / 2, PI * 1.5); c.lineTo(0.052, -0.03); c.lineTo(0.052, 0.034); c.closePath(); }, { cut: 'wWood', lw: 'fine' });
      g.rect(0.73 * ch - 0.028, cm * W.cam(0.73) - th * 0.55, 0.056, th * 1.1, { cut: 'wWood', lw: 'fine' });
    }
    g.pop();
  };
  W.cos = { O: function (o) { return XS.costume.edwGent(3, Object.assign({ garment: 'none', top: '#3c3f4c', bottom: '#4a4a52', hat: 'flatcap', hatColor: '#4a4640', moustache: true, beard: false, collar: '#f4f1e8', hair: '#3a2a20', skin: '#e8b88f', build: 0.98, girth: -0.3, old: false, hairStyle: 'short', shoes: '#20222c', prop: null }, o || {})); },
    W: function (o) { return XS.costume.edwGent(5, Object.assign({ garment: 'none', top: '#2f3038', bottom: '#33343c', hat: 'flatcap', hatColor: '#3a3833', moustache: false, beard: false, collar: '#f4f1e8', hair: '#4a3a2c', skin: '#f1c9a5', build: 1.0, girth: -0.5, old: false, hairStyle: 'bald', shoes: '#20222c', prop: null }, o || {})); },
    sav: function (s, o) { return XS.costume.victWorker(s, Object.assign({ top: ['#2c3a58', '#34435c', '#27375f'][s % 3], bottom: '#3a3a42', hat: s % 2 ? 'flatcap' : 'cap', hatColor: '#2a2f40', sleeves: 'long', garment: 'none', old: false, prop: null }, o || {})); } };
  /* liegender Pilot */
  XS.poses.prone = function (P, t, u, st) { P.rot = -PI / 2 + 0.02; P.oy = -0.5 + 0.105; P.ox = 0; P.lean = 0.02; P.head = -1.2 + 0.04 * sin(t * 0.8); P.hnx = 0.055; P.hny = 1.10 + 0.008 * sin(t * 1.7); P.hfx = 0.03; P.hfy = 1.13; P.en = -1; P.ef = -1; P.fnx = -0.015; P.fny = 0.015; P.ffx = 0.035; P.ffy = 0.02; P.footA = -0.9; P.prop = null; };

  W.cardFrame = function (g, id) {
    var b = W.CARD[id], x = b[0], y = b[1], w = b[2] - b[0], h = b[3] - b[1];
    g.rect(x + 0.05, y - 0.06, w, h, { fill: '#8a7a60', alpha: 0.22 }); g.rect(x, y, w, h, { fill: C.card, stroke: true, lw: 'fine' }); g.rect(x + 0.045, y + 0.045, w - 0.09, h - 0.09, { stroke: INK, lw: 'hair', alpha: 0.7 });
    g.text(W.TITLE[id], x + 0.12, y + h - 0.18, { size: 0.15, font: 'display', fill: INK, align: 'left', fit: w - 0.24, minPx: 4 }); g.line(x + 0.1, y + h - 0.285, x + w - 0.1, y + h - 0.285, { stroke: INK, lw: 'hair', alpha: 0.5 });
  };

  XS.registerScene({
    id: 'wright', title: 'Der Flyer der Brüder Wright', subtitle: 'Kill Devil Hills, 17. Dezember 1903',
    bounds: { x0: W.X0 - 0.1, y0: -6.1, x1: W.X1 + 0.1, y1: 6.0 }, home: { x: 4.5, y: -0.12, w: 18.9, h: 11.7 }, nameSet: 'edwardian', maxPx: 420, capsuleBelow: 16,
    background: function (g, view, t) {
      K.sky(g, view, { y0: 0.7, y1: 6.0, top: '#c3d0d6', bottom: '#ece5d0' });
      K.cloud(g, -3.4 + 0.02 * (t % 400), 2.7, 2.3); K.cloud(g, 2.3 + 0.016 * (t % 400), 4.45, 2.0); K.cloud(g, 6.2 + 0.018 * (t % 300), 2.75, 1.7);
      g.rect(view.x0, 0.52, view.x1 - view.x0, 0.26, '#b4c6c6'); g.rect(view.x0, -0.05, view.x1 - view.x0, 0.6, '#e2d1a4');
      g.rect(view.x0, view.y0 - 1, view.x1 - view.x0, -0.05 - view.y0 + 1, '#e9dfc6');
    },
    tour: [
      { k: 'Überblick', box: [-4.65, -5.5, 13.65, 4.98], pic: [-5.0, -5.4, 14.0, 5.0], title: 'Kill Devil Hills, 17. Dezember 1903', text: 'Ein eisiger Donnerstagmorgen an der Küste von North Carolina. Zwei Fahrradbauer aus Dayton, Ohio, lassen den Motor ihrer Flugmaschine warmlaufen. Oben steht der Flyer, aufgeschnitten in der Mitte. Unten liest du, wie es dazu kam.' },
      { k: '1899 Idee', box: W.part('S1'), pic: W.part('S1', 1.18, 3.22), title: 'Das eigentliche Problem', text: 'Viele Pioniere suchten starke Motoren. Die Wrights, seit 1892 im Fahrradgeschäft, sahen es anders: Auch eine Flugmaschine ist von sich aus wackelig und muss ständig gesteuert werden. Eine verdrehte Pappschachtel zeigte Wilbur 1899, wie man Flügel gegensinnig verwindet.' },
      { k: '1900 Gleiter', box: W.part('S2'), pic: W.part('S2', 1.22, 3.22), title: 'Zwei enttäuschende Sommer', text: '1900 und 1901 testen sie Gleiter im Seewind. Die Steuerung klappt halbwegs, aber der Flügel trägt 1901 nur etwa ein Drittel dessen, was die Tabellen versprechen.' },
      { k: '1901 Windkanal', box: W.part('S3'), pic: W.part('S3', 0.8, 3.42), acts: ['kanal'], title: 'Selber messen', text: 'Also bauen sie im Laden einen Windkanal aus Holz und messen im Herbst 1901 bis zu zweihundert kleine Blechflügel durch. Danach haben sie die besten Flügeldaten der Welt.', onEnter: function (S) { if (!S.actionRunning('kanal')) S.fire('kanal'); } },
      { k: '1902 Steuerung', box: W.part('S4'), pic: W.part('S4', 0.08, 3.18), title: 'Die Steuerung ist gelöst', text: 'Der Gleiter von 1902 nickt, rollt und giert auf Kommando, seit das Seitenruder beweglich und mit den Flügeln gekoppelt ist. Dieses System lassen sie sich patentieren, nicht den Motor.' },
      { k: '1903 Motor', box: W.part('S5'), pic: W.part('S5', 0.82, 3.15), acts: ['takt'], title: 'Charlie Taylors Motor', text: 'Kein Hersteller liefert einen Motor, der leicht genug ist. Ihr Mechaniker Charlie Taylor baut ihn in sechs Wochen an Drehbank und Bohrmaschine: vier Zylinder, 12 PS, Gehäuse aus Aluminium.' },
      { k: 'Propeller', box: W.part('S6'), pic: W.part('S6', 0.4, 3.05), title: 'Ein Flügel, der sich dreht', text: 'Für Propeller gibt es keine brauchbare Theorie. Die Brüder begreifen das Blatt als Tragflügel auf einer Schraubenbahn und holen rund zwei Drittel der Motorleistung als Schub heraus.' },
      { k: 'Der Flyer', box: [-2.4, -0.75, 4.5, 2.95], pic: [-2.35, -0.15, 4.4, 2.8], title: 'Der Flyer im Schnitt', text: 'Vorn das Höhenruder, hinten das Seitenruder, dazwischen zwei gewölbte Tragflächen aus Fichte, Esche und Baumwollstoff. Der Pilot liegt auf dem Bauch, um dem Wind weniger Widerstand zu bieten; der Motor steht rechts neben ihm, hier also dahinter.' },
      { k: 'Verwinden', box: W.part('VF'), pic: W.part('VF'), acts: ['warp'], title: 'Steuern mit der Hüfte', text: 'Der Pilot schiebt einen Schlitten aus Holz nach links oder rechts. Drähte verdrehen dadurch die Flügelenden gegensinnig und schlagen zugleich das Seitenruder aus.', onEnter: function (S) { if (!S.actionRunning('warp')) S.fire('warp'); } },
      { k: 'Münzwurf', box: W.part('S7'), pic: W.part('S7', 0.06, 3.15), acts: ['muenze'], title: 'Drei Tage zuvor', text: 'Am 14. Dezember gewinnt Wilbur den Münzwurf, zieht nach dem Abheben zu steil hoch und sackt durch: 32 m in 3,5 Sekunden. Das zählen die Brüder nicht als Flug. Jetzt ist Orville an der Reihe.' },
      { k: 'Erster Flug', box: [-4.5, -0.75, 6.6, 4.3], pic: [-2.4, -0.2, 4.5, 4.3], acts: ['flug1'], title: '10:35 Uhr', text: 'Orville löst den Haltedraht. Der Flyer rollt gegen den Wind über die Holzschiene, Wilbur läuft nebenher, John Daniels drückt auf den Auslöser. Zwölf Sekunden, 36,6 Meter.', onEnter: function (S) { if (!S.actionRunning('flug1')) S.fire('flug1'); } },
      { k: 'Vier Flüge', box: W.part('FL'), pic: W.part('FL'), acts: ['flug4', 'boe'], title: 'Vier Flüge an einem Vormittag', text: 'Mit jedem Versuch lernen sie dazu. Um zwölf Uhr bleibt Wilbur 59 Sekunden oben und kommt 260 Meter weit. Kurz darauf wirft eine Böe die Maschine um. Sie fliegt nie wieder.' },
      { k: 'Danach', box: W.part('S8'), pic: W.part('S8', 0.08, 3.25), title: 'Was daraus wurde', text: 'Die Welt nimmt zunächst kaum Notiz. Erst 1908 überzeugen öffentliche Flüge bei Le Mans auch die Zweifler. 1969 reist ein Stück Holz und Stoff vom Flyer mit Apollo 11 zum Mond.' }
    ],
    build: function (S) {
      /* Tour: jeder Halt beendet laufende Aktionen, außer der eigenen */
      S.tour.forEach(function (q) { if (q._w) return; q._w = 1; var own = q.onEnter; q.onEnter = function (S) { if (own) own(S); else W.stop(S, null); }; });
      W.S = S; S.state.w = { th: 0 };
      S.onUpdate(function (t, dt, S) { var k = S.state.w, P = W.st(S); if (P.mot || S.actionRunning('takt')) k.th += dt * TAU * (S.actionRunning('takt') ? 0.16 : 1.6); ST.t = -1; var z = P.boe >= 0 ? 0.001 : 400; S.zones.forEach(function (q) { q.maxPx = z; }); });
    }
  });
})();
/* DER FLYER — die Maschine selbst, im Flugzeug-Koordinatensystem */
XS.part('wright', function (S) {
  var W = XS.sc_wright, C = W.col, F = W.F, H = W.H, K = XS.kit, INK = XS.INK, PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, clamp = XS.clamp, lerp = XS.lerp;
  var fr = W.frame = S.frame(function () { var P = W.st(S); return [P.fx, P.fy, P.rot]; });
  function strut(g, x0, y0, x1, y1, w, col) { K.bar(g, [[x0, y0], [x1, y1]], w, col || C.spruce, { hi: true }); }
  function wire(g, x0, y0, x1, y1, a) { g.line(x0, y0, x1, y1, { stroke: '#5c5d62', lw: 'fine', alpha: a == null ? 0.75 : a }); }
  function wingY(s, base) { return base + 0.099 * W.cam(s) + sin(W.INC) * s * W.CH; }

  /* alles, was hinter dem Piloten liegt */
  function far(g) {
    var i, px = g.px;
    /* ferner (rechter) Flügel: hängt nach außen 25 cm durch, darum schaut er unter dem Schnitt hervor */
    W.foil(g, 0.02, 0.20, 1.98, { ang: W.INC, fill: '#dccfac', lw: 'fine' }); W.foil(g, 0.02, 2.08, 1.98, { ang: W.INC, fill: '#dccfac', lw: 'fine' });
    [0.06, 1.44].forEach(function (x) { strut(g, x + 0.03, 0.24, x + 0.03, 2.16, 0.026, '#c2a273'); });
    /* Kufen: hinten flach, vorn zum Höhenruder hochgebogen */
    [0.05, 0].forEach(function (o, k) { var pts = [[1.72 + o, 0.05 + o * 0.4], [0.2, 0.03 + o * 0.4], [-0.75 + o, 0.04 + o * 0.4], [-1.25 + o, 0.14 + o], [-1.66 + o, 0.42 + o], [-1.98 + o, 0.84 + o], [-2.08 + o, 1.06 + o]];
      g.spline(pts, { stroke: INK, lwWorld: 0.062 }); g.spline(pts, { stroke: k ? C.ash : '#a27c4a', lwWorld: 0.046 }); });
    strut(g, 0.04, 0.42, -0.35, 0.06, 0.03); strut(g, 1.42, 0.36, 1.42, 0.05, 0.034); strut(g, 0.06, 0.42, 0.06, 0.05, 0.034);
    /* Ausleger zum Höhenruder */
    strut(g, 0.03, 1.62, -1.98, 1.02, 0.032); strut(g, 0.03, 0.46, -1.72, 0.50, 0.032); wire(g, 0.03, 2.3, -1.95, 1.1); wire(g, 0.03, 0.46, -1.98, 1.02);
    strut(g, -1.98, 0.62, -1.98, 1.50, 0.034);
    /* Ausleger zum Seitenruder */
    strut(g, 1.46, 2.32, 3.72, 2.02, 0.03); strut(g, 1.46, 0.40, 3.72, 0.56, 0.03); wire(g, 1.46, 2.30, 3.70, 0.58); wire(g, 1.46, 0.42, 3.70, 2.00); wire(g, 2.6, 2.16, 2.6, 0.48, 0.5);
    /* Kühler: hohe flache Rohre an der vorderen Strebe */
    g.rect(0.13, 0.66, 0.13, 1.42, F(C.aluD)); for (i = 1; i < 5; i++) g.line(0.13 + i * 0.026, 0.68, 0.13 + i * 0.026, 2.06, H('#4a5054', 0.8)); g.round(0.13, 0.66, 0.13, 1.42, { axis: 'v', alpha: 0.16 });
    g.rect(0.115, 2.05, 0.16, 0.05, F(C.alu)); g.rect(0.115, 0.63, 0.16, 0.05, F(C.alu));
    K.bar(g, [[0.26, 2.0], [0.46, 1.9], [0.64, 1.05]], 0.026, C.cu); K.bar(g, [[0.26, 0.68], [0.42, 0.62], [0.58, 0.62]], 0.026, C.cu);
    /* Benzintank mit Hahn und Schlauch */
    g.rrect(-0.02, 2.105, 0.34, 0.095, 0.045, F(C.brass)); g.round(-0.02, 2.105, 0.34, 0.095, { axis: 'h', alpha: 0.2 }); g.line(0.07, 2.105, 0.07, 2.2, H()); g.line(0.24, 2.105, 0.24, 2.2, H());
    g.spline([[0.30, 2.11], [0.40, 1.95], [0.44, 1.5], [0.66, 1.18], [0.74, 1.08]], { stroke: INK, lwWorld: 0.018 }); g.spline([[0.30, 2.11], [0.40, 1.95], [0.44, 1.5], [0.66, 1.18], [0.74, 1.08]], { stroke: '#7a5236', lwWorld: 0.011 }); g.rect(0.415, 1.6, 0.04, 0.03, F(C.brass, 'hair'));
    /* Motor: rechts neben dem Piloten, also hinter ihm */
    strut(g, 0.58, 0.43, 0.58, 0.58, 0.03, C.ironD); strut(g, 1.36, 0.40, 1.36, 0.58, 0.03, C.ironD);
    g.rrect(0.50, 0.56, 0.96, 0.36, 0.05, F(C.alu, 'obj')); g.round(0.50, 0.56, 0.96, 0.36, { axis: 'h', alpha: 0.18 }); if (px > 40) g.rivets(0.54, 0.9, 1.42, 0.9, { every: 12 });
    g.rrect(0.60, 0.92, 0.76, 0.12, 0.03, F(C.aluD)); g.rrect(0.68, 1.04, 0.17, 0.09, 0.02, F(C.iron)); g.text('Luft', 0.765, 1.085, { size: 0.045, fill: '#efe6d0', minPx: 6 });
    /* Magnet und Kurbelgehäusedeckel */
    g.rrect(0.36, 0.56, 0.15, 0.16, 0.02, F(C.ironD)); g.rect(0.39, 0.72, 0.09, 0.05, F(C.cu, 'hair'));
    /* Propellerwelle in ihrem Stahlrohrbock */
    strut(g, 1.46, 1.68, 2.26, 1.39, 0.024, C.steel); strut(g, 1.46, 1.06, 2.26, 1.37, 0.024, C.steel); strut(g, 1.46, 1.38, 2.46, 1.38, 0.03, C.steel);
    strut(g, 1.5, 0.75, 1.5, 0.45, 0.03, C.ironD);
  }
  /* alles davor: geschnittene Flügel, Streben der Schnittebene, Drähte */
  function near(g) {
    [0.045, 1.445].forEach(function (x, i) { var y0 = wingY(x / 1.98, 0.42), y1 = wingY(x / 1.98, 2.30); K.bar(g, [[x, y0], [x, y1]], 0.042, C.spruce); g.rect(x - 0.032, y0 - 0.004, 0.064, 0.05, F(C.steel, 'hair')); g.rect(x - 0.032, y1 - 0.05, 0.064, 0.05, F(C.steel, 'hair')); });
    wire(g, 0.05, 0.47, 1.44, 2.26, 0.95); wire(g, 1.44, 0.45, 0.05, 2.31, 0.95);
    W.foil(g, 0, 0.42, 1.98, { ang: W.INC, cut: 1, lw: 'cut' }); W.foil(g, 0, 2.30, 1.98, { ang: W.INC, cut: 1, lw: 'cut' });
    /* Messgeräte an der Strebe: Windmesser und Stoppuhr */
    g.rect(-0.06, 1.172, 0.1, 0.016, F(C.steel, 'hair')); g.rect(-0.06, 0.978, 0.1, 0.014, F(C.steel, 'hair')); g.circle(-0.055, 1.18, 0.055, F('#efe6d0')); for (var i = 0; i < 4; i++) g.line(-0.055, 1.18, -0.055 + 0.046 * cos(i * PI / 2 + 0.5), 1.18 + 0.046 * sin(i * PI / 2 + 0.5), H(INK, 0.9)); g.rect(-0.075, 1.04, 0.06, 0.085, F(C.woodD, 'hair')); g.circle(-0.055, 0.985, 0.034, F(C.brass)); g.circle(-0.055, 0.985, 0.024, F('#f6f0de', 'hair'));
  }
  var B = [-2.35, -0.12, 3.95, 2.62];
  S.mid({ name: 'flyer hinten', z: 30, bbox: false, frame: null }, function (g) { g.push(); fr.apply(g); W.pic(g, 'far', B[0], B[1], B[2], B[3], far); g.pop(); });

  function elevator(g, P) {
    var a = P.broken ? 0.55 : -P.ele; g.push().translate(-1.98, 1.02).rotate(a + (P.broken ? 0.3 : 0));
    [[-0.33, -0.31], [-0.33, 0.33]].forEach(function (q, i) { W.foil(g, q[0], q[1] - (P.broken && i ? 0.12 : 0), 0.66, { cam: clamp(0.03 + P.ele * 0.16, -0.03, 0.09), th: 0.04, ang: P.broken && i ? 0.35 : 0, cut: 0, lw: 'obj', fill: C.muslin }); });
    K.bar(g, [[-0.02, -0.3], [-0.02, 0.36]], 0.026, C.spruce); K.bar(g, [[0.24, -0.29], [0.24, 0.35]], 0.02, C.spruce); g.circle(0, 0, 0.035, F(C.steel)); g.pop();
    if (!P.broken) { g.line(-1.98 + 0.26 * cos(a), 1.02 + 0.26 * sin(a), -0.02, 0.76, { stroke: '#5c5d62', lw: 'fine' }); g.line(-1.98 - 0.02, 0.8, -0.02, 0.70, { stroke: '#5c5d62', lw: 'hair' }); }
    /* Hebel des Höhenruders in der linken Hand */
    g.line(0.01, 0.50, -0.02 - 0.12 * P.ele, 0.80, { stroke: INK, lwWorld: 0.03 }); g.line(0.01, 0.50, -0.02 - 0.12 * P.ele, 0.80, { stroke: C.ash, lwWorld: 0.018 });
  }
  function rudder(g, P) {
    var w = P.warp * 0.10, i; g.push(); if (P.boe > 8) g.translate(3.7, 0.5).rotate(-0.4).translate(-3.7, -0.5);
    for (i = 0; i < 2; i++) { var o = i ? 0 : 0.035, x0 = 3.60 + o, x1 = 4.03 + o - Math.abs(w) * 0.9, sk = w * (i ? 1 : 0.9);
      g.poly([x0, 0.42 + o * 0.6, x1, 0.42 + o * 0.6 - sk * 0.5, x1, 2.16 + o * 0.6 - sk * 0.5, x0, 2.16 + o * 0.6], F(i ? C.muslin : '#dccfac', 'obj'));
      if (i) { if (P.warp) g.poly([x0, 0.42, x1, 0.42 - sk * 0.5, x1, 2.16 - sk * 0.5, x0, 2.16], { fill: P.warp > 0 ? '#8a7a60' : '#fffbe8', alpha: Math.abs(P.warp) * 0.28 }); for (var j = 1; j < 5; j++) { var y = 0.42 + 1.74 * j / 5; g.line(x0, y, x1, y - sk * 0.5, H(C.woodD, 0.55)); } g.line(x0 + 0.12, 0.42, x0 + 0.12, 2.16, H(C.woodD, 0.9, 'fine')); } }
    g.pop();
  }
  /* Propeller von der Seite: Blatt dreht sich, die sichtbare Breite wechselt */
  function prop(g, P, far) {
    var a = P.pr * (far ? -1 : 1) + (far ? 0.9 : 0), x = W.PROP[0] + (far ? 0.02 : 0), y = W.PROP[1] + (far ? -0.02 : 0), r = W.PROP[2], k;
    for (k = 0; k < 2; k++) { var b = a + k * PI, h = r * sin(b), n = cos(b), w0 = 0.032, wt = 0.034 + 0.028 * Math.abs(n), fwd = n * 0.02; g.alpha(far ? 0.6 : 1);
      g.poly([x - w0, y, x - wt + fwd, y + h * 0.7, x - wt * 0.75 + fwd, y + h, x + wt * 0.75 + fwd, y + h, x + wt + fwd, y + h * 0.7, x + w0, y], F(far ? '#c2a273' : '#d9b27a', 'fine'));
      g.poly([x - wt * 0.95 + fwd, y + h * 0.8, x - wt * 0.75 + fwd, y + h, x + wt * 0.75 + fwd, y + h, x + wt * 0.95 + fwd, y + h * 0.8], F('#b9c0c4', 'hair')); if (Math.abs(h) > 0.3) g.line(x, y + h * 0.12, x + fwd, y + h * 0.78, H(C.woodD, 0.7)); }
    g.alpha(1); g.rrect(x - 0.06, y - 0.055, 0.12, 0.11, 0.03, F(C.steel));
  }
  S.mid({ name: 'flyer bewegt', z: 34, bbox: false }, function (g, t) {
    var P = W.st(S), i, j; g.push(); fr.apply(g);
    prop(g, P, true);
    /* Motor: vier Brennkammern glühen nacheinander (1-3-4-2) */
    var ord = [0, 3, 1, 2], cyc = ((P.th / (4 * PI)) % 1 + 1) % 1;
    for (i = 0; i < 4; i++) { var x = 0.645 + i * 0.225, ph = ((cyc - ord[i] / 4) % 1 + 1) % 1, glow = P.mot ? Math.max(0, 1 - ph * 3.2) : 0; g.circle(x, 0.74, 0.082, F(C.ironD)); g.circle(x, 0.74, 0.066, { fill: XS.col.mix('#7a3a28', '#f7b640', glow), stroke: true, lw: 'hair' }); g.rect(x - 0.02, 0.82, 0.04, 0.09 + (glow > 0.8 ? 0.012 : 0), F(C.steel, 'hair')); if (g.px > 60) g.circle(x, 0.74, 0.03, H('#3a2a20', 0.5)); }
    /* Schwungrad von der Seite, Kettenräder, Ketten in ihren Rohren */
    g.rect(1.53, 0.52, 0.07, 0.42, F(C.iron, 'obj')); for (i = 0; i < 7; i++) { j = ((i / 7 + P.th / TAU) % 1 + 1) % 1; var yy = 0.73 - 0.21 * cos(j * PI); g.line(1.535, yy, 1.595, yy, H('#c9ced2', 0.7)); }
    g.rect(1.46, 0.71, 0.36, 0.035, F(C.steel)); g.rect(1.68, 0.69, 0.03, 0.075, F(C.ironD)); g.rect(1.76, 0.69, 0.03, 0.075, F(C.ironD));
    [[1.695, 2.06], [1.775, 2.14]].forEach(function (q, k) { var x0 = q[0], x1 = q[1], s; K.bar(g, [[x0, 0.80], [x1, 1.24]], 0.04, k ? C.steel : '#98a0a4'); var off = ((P.th * 0.033) % 0.08 + 0.08) % 0.08; g.line(x0 - 0.008, 0.73, x1 - 0.008, 1.38, { stroke: INK, lw: 'fine', dash: [0.03, 0.02], dashWorld: true, dashOffset: off }); g.line(x0 + 0.012, 0.73, x1 + 0.012, 1.38, { stroke: INK, lw: 'fine', dash: [0.03, 0.02], dashWorld: true, dashOffset: -off }); g.rect(x1 - 0.014, 1.285, 0.028, 0.19, F(C.ironD)); });
    rudder(g, P); elevator(g, P);
    g.pop();
  });
  S.mid({ name: 'flyer vorn', z: 60, bbox: false }, function (g) { var P = W.st(S); g.push(); fr.apply(g);
    /* Hüftschlitten unter dem Piloten: von der Seite als Holzrahmen sichtbar */
    g.rect(0.66, 0.475, 0.30, 0.035, F(C.wood)); g.rect(0.69, 0.51, 0.035, 0.16, F(C.wood)); g.rect(0.90, 0.51, 0.035, 0.14, F(C.wood)); g.line(0.68, 0.49, 1.45, 0.46, { stroke: '#5c5d62', lw: 'fine' }); g.line(0.94, 0.49, 3.6, 0.6, { stroke: C.rust, lw: 'fine', alpha: 0.75 });
    W.pic(g, 'near', B[0], B[1], B[2], B[3], near); prop(g, P, false);
    if (P.boe > 7.5) { g.line(0.3, 1.0, 0.75, 1.5, { stroke: INK, lwWorld: 0.05 }); g.line(0.3, 1.0, 0.75, 1.5, { stroke: C.spruce, lwWorld: 0.036 }); g.poly([1.2, 2.28, 1.95, 2.12, 2.2, 1.85 + 0.06 * sin(S.t * 9), 1.75, 2.0, 1.4, 1.92 + 0.05 * sin(S.t * 7)], F(C.muslin, 'fine')); }
    g.pop(); });
  /* Piloten */
  S.person({ name: 'Orville Wright', role: 'Pilot, 32 Jahre', frame: fr, at: [0.80, 0.475], pose: 'prone', facing: -1, costume: W.cos.O(), z: 50, hidden: function () { return W.st(S).pilot !== 'O'; },
    note: function (t, S) { var P = W.st(S); return P.f1 < 0 ? 'Liegt bereit, die Hüften im Schlitten. Linke Hand am Höhenruder, rechte an der Strebe.' : P.f1 < 2 ? 'Löst den Draht, der die Maschine hält.' : P.f1 < 9.2 ? 'Rollt gegen den Wind über die Schiene.' : P.f1 < 21.2 ? 'In der Luft! Das Höhenruder reagiert viel zu heftig, es geht auf und ab.' : 'Gelandet. Zwölf Sekunden.'; } });
  S.person({ name: 'Wilbur Wright', role: 'Pilot des vierten Flugs, 36 Jahre', frame: fr, at: [0.80, 0.475], pose: 'prone', facing: -1, costume: W.cos.W(), z: 50, hidden: function () { return W.st(S).pilot !== 'W'; }, note: function (t, S) { var P = W.st(S); return P.f4 < 6 ? 'Vierter Versuch des Tages, kurz nach zwölf.' : P.f4 < 26 ? 'Nach etwa hundert Metern hat er das Auf und Ab im Griff.' : 'Hart gelandet, das Gestell des Höhenruders ist gebrochen. 260 Meter!'; } });
});
/* DER FLYER — Strand, Schiene, Baracke, Leute. Alles am Boden gleitet mit W.st(S).d nach rechts */
XS.part('wright', function (S) {
  var W = XS.sc_wright, C = W.col, F = W.F, H = W.H, K = XS.kit, INK = XS.INK, PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, clamp = XS.clamp, hash = XS.hash, X0 = W.X0, X1 = W.X1;
  function roll(g, d, per, fn) { var n0 = Math.floor((X0 - d) / per) - 1, n1 = Math.ceil((X1 - d) / per) + 1, n; for (n = n0; n <= n1; n++) fn(n * per + d, n); }
  /* ferne Dünen und Meer */
  S.under({ name: 'dünen', z: 1, bbox: [X0, 0, X1, 2.4] }, function (g, t) {
    var d = W.st(S).d, i, x; for (i = 0; i < 9; i++) { x = X0 + ((i * 2.31 + t * 0.05) % 18.2); g.line(x, 0.63 + 0.06 * hash(i, 2), x + 0.5, 0.63 + 0.06 * hash(i, 2), H('#f4f1e4', 0.8, 'fine')); }
    function hill(x, w, h, col) { g.path(function (c) { c.moveTo(x - w, 0.5); c.bezierCurveTo(x - w * 0.5, 0.55, x - w * 0.35, 0.5 + h, x, 0.5 + h); c.bezierCurveTo(x + w * 0.22, 0.5 + h * 0.98, x + w * 0.4, 0.56, x + w * 0.75, 0.5); c.closePath(); }, { fill: col, stroke: INK, lw: 'hair' }); g.shadePoly([x, 0.5 + h * 0.98, x + w * 0.2, 0.5 + h * 0.8, x + w * 0.42, 0.56, x + w * 0.7, 0.5, x + w * 0.15, 0.5], 0.10); }
    g.alpha(0.75); roll(g, d * 0.05, 24, function (x) { hill(x - 1.6, 3.6, 1.55, '#e8d8ae'); hill(x + 5.2, 2.2, 0.6, '#e3d2a6'); hill(x + 13, 2.6, 0.8, '#e6d5aa'); }); g.alpha(1);
    roll(g, d * 0.3, 6.3, function (x, n) { g.ellipse(x, 0.42, 2.2, 0.13, { fill: '#dfcc98', stroke: INK, lw: 'hair' }); for (i = 0; i < 6; i++) g.line(x - 0.9 + i * 0.3, 0.5, x - 0.98 + i * 0.32, 0.72 + 0.1 * hash(i, n), H('#7c8a55', 0.9, 'fine')); });
  });
  /* Sandfläche, Schichten, Muscheln */
  S.under({ name: 'sand', z: 3, bbox: [X0, -1.05, X1, 0.4] }, function (g, t) {
    var d = W.st(S).d, i; g.rect(X0, -0.02, X1 - X0, 0.34, '#e8d6a6'); roll(g, d, 1.9, function (x, n) { var y = 0.05 + 0.2 * hash(n, 1); g.quad(x, y, x + 0.35, y + 0.035, x + 0.75, y, H('#b59a62', 0.8, 'fine')); g.quad(x + 0.9, y - 0.05, x + 1.1, y - 0.03, x + 1.35, y - 0.05, H('#b59a62', 0.6)); });
    g.rect(X0, -0.40, X1 - X0, 0.40, { cut: 'wSand', stroke: false }); g.rect(X0, -0.74, X1 - X0, 0.34, { cut: 'wSandD', stroke: false }); g.rect(X0, -1.04, X1 - X0, 0.30, { fill: '#b9b394' }); g.shade(X0, -1.04, X1 - X0, 0.3, 0.12);
    roll(g, d, 3.7, function (x, n) { g.spline([[x, -0.40], [x + 0.9, -0.40 + 0.05 * hash(n, 4)], [x + 2.2, -0.43], [x + 3.7, -0.40]], H(INK, 0.6, 'fine')); g.spline([[x, -0.74], [x + 1.4, -0.70], [x + 2.8, -0.77], [x + 3.7, -0.74]], H(INK, 0.6, 'fine')); for (i = 0; i < 4; i++) { var xx = x + 3.7 * hash(i, n + 9), yy = -0.1 - 0.5 * hash(i, n + 5); g.arc(xx, yy, 0.035, 0.2, 3, H('#fff8e4', 0.95, 'fine')); g.line(xx, yy, xx, yy + 0.035, H('#fff8e4', 0.9)); } for (i = 0; i < 5; i++) { var xw = x + 3.7 * hash(i, n + 19); g.quad(xw, -0.9, xw + 0.12, -0.87, xw + 0.24, -0.9, H('#5f8684', 0.9, 'fine')); } });
    g.line(X0, 0, X1, 0, { stroke: INK, lw: 'obj' });
  });
  /* Windstriche: der Wind kommt von vorn */
  S.under({ name: 'wind', z: 2, bbox: [X0, 0, X1, 3.4] }, function (g, t) {
    var P = W.st(S), n = P.gust > 0.4 ? 34 : 14, i; for (i = 0; i < n; i++) { var v = (2.2 + 2 * hash(i, 1)) * (1 + P.gust * 1.5), x = X0 + ((hash(i, 2) * 18 + t * v) % 18.2), y = 0.35 + 2.9 * hash(i, 3), L = 0.5 + 0.7 * hash(i, 4) + P.gust; if (x + L > X1) continue; g.quad(x, y, x + L / 2, y + 0.03 * sin(t + i), x + L, y, H(P.gust > 0.4 ? '#8a7c62' : '#f7f3e4', 0.7, 'fine')); }
  });
  /* Startschiene: 18 m lang, Kanthölzer mit dünnem Metallband */
  S.mid({ name: 'schiene', z: 20, bbox: [X0, -0.05, X1, 0.3] }, function (g) {
    var P = W.st(S), a = Math.max(X0, -15.4 + P.d), b = Math.min(X1, 2.9 + P.d), i; if (P.boe >= 0 || b <= a) return;
    for (i = 0; i < 31; i++) { var x = -15.3 + i * 0.6 + P.d; if (x < a - 0.1 || x > b) continue; g.rect(x, 0.0, 0.12, 0.07, F(C.woodD, 'hair')); }
    g.rect(a, 0.065, b - a, 0.115, F(C.wood, 'obj')); g.rect(a, 0.18, b - a, 0.02, F(C.steel, 'hair')); for (i = 0; i < 4; i++) { var q = -15.4 + i * 4.57 + P.d; if (q > a && q < b) g.line(q, 0.065, q, 0.2, H()); } if (g.px > 60) g.grain(a, 0.07, b - a, 0.1);
  });
  /* Rollwagen: bleibt beim Abheben zurück */
  S.mid({ name: 'rollwagen', z: 28, bbox: [X0, 0, X1, 0.5] }, function (g) {
    var P = W.st(S), x = W.FX + 0.2, y = W.RAIL, dd = P.d; if (P.boe >= 0) return; if (P.free && P.d > 12.05) { dd = 12.05 + Math.min(P.d - 12.05, 1.2); x += P.d - dd; y = P.d - 12.05 > 0.6 ? 0.0 : W.RAIL; if (x > X1) return; }
    [0.05, 1.15].forEach(function (o) { K.wheel(g, x + o, y + 0.04, 0.04, dd / -0.04, { spokes: 6, color: 'steel' }); }); g.rect(x - 0.08, y + 0.065, 1.36, 0.04, F(C.ash)); g.rect(x + 0.1, y + 0.045, 0.05, 0.02, F(C.iron, 'hair'));
  });
  /* Die Baracke, aufgeschnitten: Wohnen, Kochen, Schlafen unterm Dach */
  var HX = 7.2;
  function hut(g) {
    var i, r = XS.rand(4);
    g.poly([-0.25, 1.78, 2.75, 2.72, 5.75, 1.78, 5.62, 1.66, 2.75, 2.55, -0.12, 1.66], F(C.woodD, 'obj'));
    g.poly([0, 0.1, 5.5, 0.1, 5.5, 1.74, 2.75, 2.58, 0, 1.74], { fill: '#d9c49a' }); for (i = 1; i < 27; i++) { var x = i * 0.204, top = x < 2.75 ? 1.74 + 0.84 * x / 2.75 : 2.58 - 0.84 * (x - 2.75) / 2.75; g.line(x, 0.12, x, top - 0.04, H(C.woodD, 0.55)); } g.shadePoly([0, 0.1, 5.5, 0.1, 5.5, 0.5, 0, 0.9], 0.10);
    g.poly([-0.25, 1.78, 2.75, 2.72, 5.75, 1.78, 5.62, 1.66, 2.75, 2.58, -0.12, 1.66], { cut: 'wWood', lw: 'obj' });
    g.rect(-0.08, 0.0, 0.09, 1.72, { cut: 'wWood', lw: 'obj' }); g.rect(5.5, 0.0, 0.09, 1.72, { cut: 'wWood', lw: 'obj' }); g.rect(-0.08, 0.0, 5.67, 0.10, { cut: 'wWood', lw: 'obj' });
    g.line(0, 1.68, 5.5, 1.68, { stroke: INK, lwWorld: 0.07 }); g.line(0, 1.68, 5.5, 1.68, { stroke: C.wood, lwWorld: 0.05 });
    /* Betten in den Dachsparren */
    [1.45, 3.15].forEach(function (x) { g.rect(x, 1.75, 1.0, 0.05, F(C.woodD)); g.rrect(x + 0.02, 1.80, 0.96, 0.09, 0.03, F('#7d8796')); g.rrect(x + 0.03, 1.83, 0.22, 0.08, 0.03, F('#f1ead6')); }); K.ladder(g, 2.75, 0.1, 1.75, { w: 0.24 });
    /* Kochecke mit Dosen in Reih und Glied */
    for (i = 0; i < 3; i++) { g.rect(0.2, 0.86 + i * 0.26, 1.15, 0.025, F(C.wood, 'hair')); for (var j = 0; j < 12; j++) { if (r() < 0.12) continue; var h = 0.09 + r() * 0.06; g.rect(0.24 + j * 0.09, 0.885 + i * 0.26, 0.065, h, F(r.pick([C.rust, C.green, C.blue, C.brass, '#e6dcc0']), 'hair')); } }
    g.rrect(0.45, 0.22, 0.42, 0.42, 0.04, F(C.ironD, 'obj')); g.line(0.5, 0.1, 0.5, 0.24, { stroke: INK, lw: 'obj' }); g.line(0.82, 0.1, 0.82, 0.24, { stroke: INK, lw: 'obj' }); g.rect(0.55, 0.34, 0.2, 0.14, F('#f0a63a')); K.bar(g, [[0.8, 0.62], [1.42, 0.7], [1.42, 2.75]], 0.08, '#5a5653'); g.rrect(0.5, 0.64, 0.2, 0.1, 0.03, F(C.cu));
    K.table(g, 1.75, 0.1, 0.8, { h: 0.6 }); g.rrect(1.95, 0.7, 0.1, 0.09, 0.02, F(C.alu, 'hair')); g.rect(2.2, 0.7, 0.2, 0.03, F('#f6f0de', 'hair'));
    /* Werkbank, Ersatzstreben, gebrochene Welle */
    g.rect(3.35, 0.68, 1.75, 0.07, F(C.wood, 'obj')); [3.42, 4.98].forEach(function (x) { g.rect(x, 0.1, 0.07, 0.58, F(C.woodD)); }); K.toolbox(g, 3.5, 0.75, { w: 0.34 }); g.rect(4.1, 0.75, 0.55, 0.035, F(C.steel)); g.poly([4.66, 0.75, 4.9, 0.76, 4.9, 0.79, 4.70, 0.785], F(C.steel));
    for (i = 0; i < 5; i++) K.bar(g, [[5.2 + i * 0.05, 0.12], [5.05 + i * 0.07, 1.6]], 0.03, C.spruce); g.rrect(3.7, 1.0, 0.8, 0.42, 0.01, F('#f3ecd6')); g.line(3.78, 1.12, 4.42, 1.12, H()); g.line(3.78, 1.28, 4.42, 1.28, H()); g.line(3.85, 1.05, 3.85, 1.35, H()); g.line(4.3, 1.05, 4.3, 1.35, H());
  }
  S.mid({ name: 'baracke', z: 8, bbox: false }, function (g, t) { var P = W.st(S), x = HX + P.d; if (P.boe >= 0 || x > X1 || x + 5.8 < X0) return; g.push().translate(x, 0.02); W.pic(g, 'hut', -0.35, -0.05, 5.85, 2.85, hut); g.pop(); });
  S.emitter({ kind: 'wisp', rate: 3, life: 2.2, size: 0.06, vel: [0.75, 0.10], wind: 0.5, grow: 0.8, at: function (t, S) { return [HX + 1.42, 2.82]; }, z: 2, on: function (t, S) { var P = W.st(S); return P.boe < 0 && P.d < 1; } });

  /* Kamera auf dem Stativ */
  var CAM = -3.35;
  S.mid({ name: 'kamera', z: 24, bbox: false }, function (g, t) { var P = W.st(S), x = CAM + P.d; if (P.boe >= 0 || x > X1) return; [-0.22, 0.02, 0.24].forEach(function (o) { g.line(x, 1.02, x + o, 0.04, { stroke: INK, lwWorld: 0.034 }); g.line(x, 1.02, x + o, 0.04, { stroke: C.wood, lwWorld: 0.022 }); });
    g.rect(x - 0.02, 1.04, 0.20, 0.24, F(C.woodD, 'obj')); g.poly([x - 0.02, 1.07, x - 0.02, 1.25, x - 0.16, 1.22, x - 0.16, 1.10], F('#4a2f28')); g.rect(x - 0.20, 1.09, 0.04, 0.14, F(C.wood)); g.rect(x - 0.25, 1.125, 0.05, 0.07, F(C.brass)); g.spline([[x + 0.1, 1.06], [x + 0.2, 0.86], [x + 0.36, 0.92]], { stroke: INK, lw: 'fine' });
    if (P.f1 > 9.1 && P.f1 < 10.4) { var a = 1 - Math.abs(P.f1 - 9.7) / 0.7; g.alpha(clamp(a, 0, 1)); g.text('Klick!', x - 0.1, 1.5, { size: 0.24, fill: C.rust, font: 'serif' }); for (var i = 0; i < 5; i++) g.line(x - 0.3 - 0.05 * cos(i), 1.16 + (i - 2) * 0.05, x - 0.5, 1.16 + (i - 2) * 0.12, { stroke: C.rust, lw: 'fine' }); g.alpha(1); } });

  /* ---- Menschen ---- */
  function ground(p, y) { return function (t, S) { return [p + W.st(S).d, y == null ? 0.03 : y]; }; }
  function away(p) { return function (t, S) { var P = W.st(S), x = p + P.d; return P.boe >= 0 || x > X1 - 0.2 || (P.rew && P.d > 14); }; }
  function watch(p, idle) { return function (t, S) { var P = W.st(S); if (P.f1 > 10 && P.f1 < 24 || P.f4 > 7 && P.f4 < 28) return { pose: 'cheer', facing: -1 }; return { pose: idle, facing: P.f1 >= 0 || P.f4 >= 0 ? -1 : (hash(p * 10 | 0, 2) > 0.5 ? 1 : -1) }; }; }
  /* Wilbur: steht am Flügel, läuft beim ersten Flug mit */
  S.person({ name: 'Wilbur Wright', role: 'Flugzeugbauer, 36 Jahre', costume: W.cos.W(), z: 22, at: function (t, S) { var P = W.st(S), b = -0.75; if (P.f1 >= 0 && P.f1 < 26.5) { if (P.f1 < 10.4) return [b, 0.08]; return [b + (P.d - 15.7), 0.08]; } return [b + (P.rew ? P.d : 0), 0.08]; },
    hidden: function (t, S) { var P = W.st(S); return P.boe >= 0 || P.pilot === 'W' || (P.f1 > 10.4 && P.d - 15.7 > 14) || (P.rew && P.d > 13); },
    pose: function (t, S) { var P = W.st(S); if (P.f1 > 2 && P.f1 < 10.4) return { pose: 'run', facing: -1, u: P.d / 2.2 }; if (P.f1 >= 10.4 && P.f1 < 26) return { pose: 'wave', facing: -1 }; return { pose: 'stand', facing: 1 }; },
    note: function (t, S) { var P = W.st(S); return P.f1 > 2 && P.f1 < 10.4 ? 'Läuft neben dem Flügel her und hält die Maschine in der Waage.' : P.f1 >= 10.4 ? 'Bleibt zurück und schaut zu.' : 'Hält den rechten Flügel gerade. Den Münzwurf vom 14. hat er gewonnen, heute ist sein Bruder dran.'; } });
  S.person({ name: 'Orville Wright', role: 'Flugzeugbauer, 32 Jahre', costume: W.cos.O(), z: 22, at: ground(3.05, 0.08), pose: 'wave', facing: -1, hidden: function (t, S) { var P = W.st(S); return P.pilot !== 'W' || P.d > 13; }, note: 'Schaut seinem Bruder nach.' });
  S.person({ name: 'John T. Daniels', role: 'Seenotretter, Station Kill Devil Hills', costume: W.cos.sav(2, { bulk: 1.15, moustache: true, hair: '#4a3423' }), z: 26, at: ground(CAM + 0.42), facing: -1, pose: function (t, S) { var P = W.st(S); return { pose: P.f1 > 10.6 && P.f1 < 24 ? 'cheer' : 'press', facing: -1 }; }, hidden: away(CAM + 0.42), note: function (t, S) { var P = W.st(S); return P.f1 > 9 && P.f1 < 10.6 ? 'Drückt den Gummiball. Sein Foto wird eines der berühmtesten der Welt.' : 'Wacht über Orvilles Kamera. Er hat noch nie ein Foto gemacht.'; } });
  S.person({ name: 'Johnny Moore', role: 'Junge aus Nags Head, etwa 18', costume: W.cos.sav(3, { top: '#8a7a5c', bottom: '#5a5148', hat: 'flatcap', hatColor: '#6a5a48', build: 0.9, moustache: false, hair: '#8e6a3a' }), z: 23, at: ground(-4.1, 0.1), pose: watch(-4.1, 'lookout+stand'), hidden: away(-4.1), note: 'Kam zufällig vorbei. Will wissen, was das für ein Ding ist.' });
  S.person({ name: 'Will S. Dough', role: 'Seenotretter', costume: W.cos.sav(4, { moustache: true }), z: 23, at: ground(4.75, 0.1), pose: watch(4.75, 'talk'), hidden: away(4.75), note: 'Hat die 274 Kilo schwere Maschine mit über den Sand geschleppt.' });
  S.person({ name: 'Adam D. Etheridge', role: 'Seenotretter', costume: W.cos.sav(7, { beard: true }), z: 23, at: ground(5.4, 0.1), pose: watch(5.4, 'listen'), hidden: away(5.4), note: 'Die Brüder hatten ein Tuch an die Barackenwand gehängt: das vereinbarte Signal, dass Helfer gebraucht werden.' });
  S.person({ name: 'W. C. Brinkley', role: 'Zuschauer aus Manteo', costume: XS.costume.edwGent(11, { garment: 'longcoat', garmentColor: '#5a4a3a', hat: 'bowler', moustache: true, prop: null }), z: 23, at: ground(6.15, 0.1), pose: watch(6.15, 'stand'), hidden: away(6.15), note: 'Einer von fünf Zeugen. Mehr Publikum hat der erste Motorflug nicht.' });
  /* Böe: Daniels hält fest und wird mitgerissen */
  var gD = S.person({ name: 'John T. Daniels', role: 'Seenotretter, hält am Flügel fest', costume: W.cos.sav(2, { bulk: 1.15, moustache: true, hair: '#4a3423' }), z: 63, at: function (t, S) { var P = W.st(S), w = [0, 0]; if (P.boe < 6) return [W.FX + 1.05, 0.05]; if (P.boe < 10.6) { W.frame.toWorld(1.0, 0.62, w); return [w[0], Math.max(0.05, w[1] - 0.5)]; } return [W.FX + 5.5, 0.04]; },
    pose: function (t, S) { var P = W.st(S); return P.boe < 6 ? { pose: 'strap', facing: -1 } : P.boe < 10.6 ? { pose: 'fall', facing: -1 } : P.boe < 15 ? { pose: 'sitGround', facing: -1 } : { pose: 'stand', facing: -1 }; }, hidden: function (t, S) { return W.st(S).boe < 0; }, note: function (t, S) { var P = W.st(S); return P.boe < 6 ? 'Steht zwischen den Flügeln und plaudert.' : P.boe < 10.6 ? 'Lässt nicht los und wird mitsamt Motor und Ketten überschlagen!' : 'Nur Prellungen und Schrammen.'; } });
  [['Wilbur Wright', 'W', -1.5, 1], ['Orville Wright', 'O', 3.6, -1]].forEach(function (q) { S.person({ name: q[0], role: 'nach dem vierten Flug', costume: W.cos[q[1]](), z: 62, at: function (t, S) { var P = W.st(S); return [W.FX + q[2] - (q[1] === 'O' && P.boe > 6.8 ? Math.min(4.2, (P.boe - 6.8) * 2.6) : 0), 0.04]; }, pose: function (t, S) { var P = W.st(S); return P.boe < 6 ? { pose: 'talk', facing: q[3] } : P.boe < 9 ? { pose: q[1] === 'W' ? 'haul' : 'run', facing: q[1] === 'W' ? 1 : -1, u: q[1] === 'O' ? P.boe : undefined } : { pose: 'stand', facing: 1 }; }, hidden: function (t, S) { return W.st(S).boe < 0; }, note: 'Das war der letzte Flug dieser Maschine.' }); });
  S.mid({ name: 'trümmer', z: 64, bbox: false }, function (g, t) { var P = W.st(S), i; if (P.boe < 8) return; for (i = 0; i < 9; i++) { var q = clamp((P.boe - 8 - hash(i, 1)) / 2, 0, 1), x = 1.6 + hash(i, 2) * 1.5 + q * (1.5 + 3.5 * hash(i, 3)), y = 1.8 * (1 - q) + 2.4 * q * (1 - q) + 0.05, L = 0.2 + 0.4 * hash(i, 4); if (q <= 0) continue; g.push().translate(x, y).rotate(q * (6 + 5 * hash(i, 5)) * (q < 1 ? 1 : 1)); K.bar(g, [[-L / 2, 0], [L / 2, 0]], 0.035, i % 3 ? C.spruce : C.muslin); g.pop(); } });
  S.flock({ kind: 'bird', n: 5, area: [X0 + 0.5, 2.45, -0.3, 3.3], speed: 0.7, size: 0.28, z: 1, band: 'under', color: '#f4f1e8' });

  /* Titel */
  S.back({ name: 'titel', z: 5 }, function (g) { if (W.upright()) return; /* hochkant steht der Titel schon oben in der Leiste */
    g.rect(-4.5, 3.46, 4.3, 1.44, { fill: '#f6eed8', alpha: 0.86 }); g.text('Der Flyer', -4.36, 4.60, { size: 0.50, font: 'display', align: 'left' }); g.text('der Brüder Wright, 17. Dezember 1903', -4.34, 4.20, { size: 0.21, font: 'serif', align: 'left' }); g.line(-4.34, 4.05, -0.4, 4.05, H(INK, 0.8, 'fine'));
    W.lines(g, ['Die Maschine steht im Bild still, der Strand gleitet vorbei.', 'Motor und Propeller laufen rund zehnmal langsamer als echt.', 'Die Flughöhe ist auf die Hälfte verkürzt.'], -4.34, 3.92, 0.125, { font: 'serif' });
  });
  S.back({ name: 'quelle', z: 5 }, function (g) { g.text('Grundlage: „Living Cutaways – Famous cross sections“ von Robert Bye. Wright-Szene mit Claude erstellt.', 13.5, -5.42, { size: 0.125, align: 'right', fill: '#5d4a3c', minPx: 4 }); });
  S.zone({ x: -1.6, y: -0.57, w: 3, title: 'Höhenruder', maxPx: 400 }); S.zone({ x: 1.6, y: -0.57, w: 3, title: 'Flügel und Motor', maxPx: 400 }); S.zone({ x: 4.6, y: -0.57, w: 2.6, title: 'Seitenruder', maxPx: 400 }); 
});
/* DER FLYER — Karten oben: Verwindung (von vorn), Kettenantrieb (von hinten), die vier Flüge */
XS.part('wright', function (S) {
  var W = XS.sc_wright, C = W.col, F = W.F, H = W.H, K = XS.kit, INK = XS.INK, PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, clamp = XS.clamp, lerp = XS.lerp;
  Object.keys(W.CARD).forEach(function (id) { S.back({ name: 'karte ' + id, z: 1 }, function (g) { W.cardFrame(g, id); }); });

  /* ---------- VF: von vorn. Spannweite 12,29 m, Flügel hängen außen 25 cm durch ---------- */
  var b = W.CARD.VF, cx = b[0] + 1.80, gy = b[1] + 0.33, k = 0.25, HS = 6.145;
  function droop(x) { return -0.25 * Math.pow(Math.abs(x) / HS, 1.6); }
  function tw(x, w) { var s = Math.abs(x) / HS; return (x < 0 ? 1 : -1) * w * 0.42 * Math.pow(Math.max(0, s - 0.25) / 0.75, 1.5); }  /* Hinterkante gegenüber Vorderkante */
  S.back({ name: 'VF text', z: 3 }, function (g) { var y = b[3] - 0.38;
    W.lines(g, ['Der Schlitten unter der Hüfte zieht an Drähten: Eine Flügelspitze dreht'], b[0] + 0.12, y, 0.092, { fit: 3.4 }); W.lines(g, ['die Hinterkante nach unten (mehr Auftrieb), die andere nach oben (weniger).'], b[0] + 0.12, y - 0.115, 0.092, { fit: 3.4 });
    g.line(b[0] + 0.1, gy - 0.02, b[2] - 0.1, gy - 0.02, H(INK, 0.5)); g.text('12,29 m', cx, gy - 0.1, { size: 0.085 }); g.line(cx - HS * k, gy - 0.1, cx - 0.2, gy - 0.1, H()); g.line(cx + 0.2, gy - 0.1, cx + HS * k, gy - 0.1, H()); [-1, 1].forEach(function (s) { g.line(cx + s * HS * k, gy - 0.14, cx + s * HS * k, gy - 0.06, H()); });
    g.text('linke Spitze', b[2] - 0.12, gy - 0.23, { size: 0.085, align: 'right' }); g.text('rechte Spitze', b[0] + 0.12, gy - 0.23, { size: 0.085, align: 'left' }); });
  S.mid({ name: 'VF flyer', z: 10, bbox: [b[0], b[1], b[2], b[3]] }, function (g, t) {
    var P = W.st(S), w = P.warp, i, j, n = 24; W.loc(g, cx, gy, k, function (g) {
      /* Blick von vorn: die rechte Flügelseite liegt links im Bild. w > 0: Schlitten nach links, Flyer rollt nach links */
      var sg = -1, ww = w * sg;
      [-1.5, 1.5].forEach(function (x) { g.circle(x, 1.38, 1.295, { fill: '#b9c0c4', alpha: 0.16 }); var a = P.pr * (x < 0 ? 1 : -1) + (x < 0 ? 0 : 0.8); K.bar(g, [[x - 1.27 * cos(a), 1.38 - 1.27 * sin(a)], [x + 1.27 * cos(a), 1.38 + 1.27 * sin(a)]], 0.15, '#d9b27a'); g.circle(x, 1.38, 0.1, F(C.steel, 'hair')); });
      /* Seitenruder hinten, gekoppelt */
      var rd = w * 0.28; [-0.22, 0.22].forEach(function (x) { g.poly([x, 0.45, x + rd, 0.45, x + rd, 2.2, x, 2.2], { fill: '#dccfac', stroke: true, lw: 'fine' }); g.line(x, 0.45, x, 2.2, { stroke: INK, lw: 'fine' }); });
      [2.30, 0.42].forEach(function (yb, q) {
        for (j = 0; j < 2; j++) { var s0 = j ? 0 : -HS, pts = [], pb = []; for (i = 0; i <= n; i++) { var x = s0 + HS * i / n, y = yb + droop(x) + 0.10; pts.push([x, y]); pb.push([x, y - 0.17 + tw(x, ww)]); }
          /* Unterseite der Fläche bis zur Hinterkante */
          g.poly(pts.concat(pb.slice().reverse()), { fill: q ? C.muslin : '#e8dcba', stroke: true, lw: 'fine' }); }
        var le = []; for (i = 0; i <= n * 2; i++) { var x2 = -HS + HS * i / n; le.push([x2, yb + droop(x2) + 0.10]); } g.polyline(le, { stroke: INK, lwWorld: 0.085 }); g.polyline(le, { stroke: C.muslin, lwWorld: 0.05 });
        if (g.px > 14) for (i = -19; i <= 19; i++) { var xr = i * 0.31; g.line(xr, yb + droop(xr) + 0.08, xr, yb + droop(xr) - 0.07 + tw(xr, ww), H(C.woodD, 0.5)); }
      });
      [-5.6, -4.1, -2.55, -1.0, 0.75, 2.4, 4.0, 5.6].forEach(function (x, i, A) { var d = droop(x); K.bar(g, [[x, 0.5 + d], [x, 2.36 + d]], 0.055, C.spruce); if (i < 7 && i !== 3) { var x2 = A[i + 1], d2 = droop(x2); g.line(x, 0.55 + d, x2, 2.32 + d2, H('#5c5d62', 0.8)); g.line(x, 2.32 + d, x2, 0.55 + d2, H('#5c5d62', 0.8)); } });
      /* Motor (rechts vom Piloten, hier links), Kühler, Pilot mit Schlitten */
      g.rrect(-0.92, 0.56, 0.62, 0.42, 0.06, F(C.alu)); g.rect(-1.06, 0.7, 0.07, 1.4, F(C.aluD)); g.rrect(-0.86, 2.02, 0.12, 0.12, 0.05, F(C.brass, 'hair'));
      var sx = 0.28 + w * 0.17; g.rect(sx - 0.28, 0.54, 0.56, 0.06, F(C.wood)); g.rect(sx - 0.28, 0.6, 0.06, 0.16, F(C.wood)); g.rect(sx + 0.22, 0.6, 0.06, 0.16, F(C.wood)); g.ellipse(sx * 0.6 + 0.11, 0.70, 0.21, 0.12, F(C.suit)); g.circle(0.28, 0.88, 0.13, F('#e8b88f')); g.path(function (c) { c.arc(0.28, 0.90, 0.14, 0, PI); c.closePath(); }, F('#4a4640')); g.line(0.24, 0.84, 0.32, 0.84, { stroke: INK, lw: 'fine' });
      [-0.75, 0.95].forEach(function (x) { g.line(x, 0.42, x, 0.05, { stroke: INK, lwWorld: 0.05 }); g.line(x - 0.06, 0.05, x + 0.06, 0.05, { stroke: INK, lwWorld: 0.06 }); });
      /* Höhenruder davor */
      g.alpha(0.5); g.rect(-1.83, 0.66, 3.66, 0.05, F(C.muslin)); g.rect(-1.83, 1.32, 3.66, 0.05, F(C.muslin)); g.alpha(1);
      /* Zugdrähte und Auftriebspfeile */
      if (Math.abs(w) > 0.04) { g.polyline([[sx + 0.28, 0.6], [4.0, 0.52], [5.6, 2.1]], { stroke: C.rust, lw: 'fine' }); g.polyline([[sx - 0.28, 0.6], [-4.1, 0.52], [-5.6, 2.1]], { stroke: C.rust, lw: 'fine' }); }
      [-4.9, 4.9].forEach(function (x) { var L = 0.62 - (x < 0 ? -1 : 1) * w * 0.42; W.arrow(g, x, 2.62 + droop(x), x, 2.62 + droop(x) + L, L > 0.66 ? C.rust : C.blue, 0.11); });
    });
    if (Math.abs(w) > 0.25) g.text(w > 0 ? 'Hüfte nach links: Linkskurve' : 'Hüfte nach rechts: Rechtskurve', cx, gy - 0.23, { size: 0.095, fill: C.rust });
  });

  /* ---------- VR: von hinten. Eine Kette läuft gekreuzt ---------- */
  var v = W.CARD.VR, vx = v[0] + 1.05, vy = v[1] + 0.10, vk = 0.35;
  S.back({ name: 'VR text', z: 3 }, function (g) { W.lines(g, ['8 Zähne treiben 23: Der Propeller dreht 2⅞-mal', 'langsamer als der Motor. Links kreuzt die Kette,', 'so drehen beide gegenläufig.'], v[0] + 0.12, v[3] - 0.37, 0.083, { fit: 1.9 }); });
  function chain(g, a, ra, p, rp, crossed, off) {
    var an = Math.atan2(p[1] - a[1], p[0] - a[0]), nx = -sin(an), ny = cos(an), s = crossed ? -1 : 1, q = [[a[0] + nx * ra, a[1] + ny * ra, p[0] + nx * rp * s, p[1] + ny * rp * s], [a[0] - nx * ra, a[1] - ny * ra, p[0] - nx * rp * s, p[1] - ny * rp * s]];
    q.forEach(function (l, i) { var t0 = 0.17, t1 = 0.80; g.line(l[0], l[1], l[2], l[3], { stroke: INK, lwWorld: 0.035, dash: [0.06, 0.04], dashWorld: true, dashOffset: i ? -off : off }); if (!crossed) K.bar(g, [[lerp(l[0], l[2], t0), lerp(l[1], l[3], t0)], [lerp(l[0], l[2], t1), lerp(l[1], l[3], t1)]], 0.06, C.steel); else { K.bar(g, [[lerp(l[0], l[2], 0.14), lerp(l[1], l[3], 0.14)], [lerp(l[0], l[2], 0.86), lerp(l[1], l[3], 0.86)]], 0.05, C.steel); } });
  }
  S.mid({ name: 'VR antrieb', z: 10, bbox: [v[0], v[1], v[2], v[3]] }, function (g, t) {
    var P = W.st(S); g.push().clipRect(v[0] + 0.05, v[1] + 0.05, v[2] - v[0] - 0.1, 1.15); W.loc(g, vx, vy, vk, function (g) {
      g.rect(-2.9, 0.40, 5.8, 0.07, F(C.muslin)); g.rect(-2.9, 2.28, 5.8, 0.07, F(C.muslin)); [-2.55, -0.95, 0.75, 2.4].forEach(function (x) { K.bar(g, [[x, 0.46], [x, 2.28]], 0.05, C.spruce); });
      g.rrect(0.10, 0.50, 0.62, 0.42, 0.06, F(C.alu)); var e = [0.45, 0.73], pl = [-1.5, 1.38], pr = [1.62, 1.38], off = ((P.th * 0.05) % 0.1 + 0.1) % 0.1;
      [pl, pr].forEach(function (q) { K.bar(g, [[q[0] - 0.4, 2.28], [q[0], q[1]], [q[0] - 0.4, 0.46]], 0.035, C.steel); K.bar(g, [[q[0] + 0.4, 2.28], [q[0], q[1]], [q[0] + 0.4, 0.46]], 0.035, C.steel); });
      chain(g, e, 0.05, pr, 0.15, false, off); chain(g, e, 0.05, pl, 0.15, true, off);
      g.circle(e[0], e[1], 0.21, { stroke: INK, lwWorld: 0.05 }); g.circle(e[0], e[1], 0.21, { stroke: C.iron, lwWorld: 0.035 }); for (var i = 0; i < 5; i++) { var a = -P.th + i * TAU / 5; g.line(e[0], e[1], e[0] + 0.19 * cos(a), e[1] + 0.19 * sin(a), { stroke: INK, lw: 'fine' }); }
      K.gear(g, e[0], e[1], 0.055, 8, -P.th, { color: 'brass' });
      [[pr, -1], [pl, 1]].forEach(function (q) { var c = q[0], a = P.pr * q[1] + 0.5; g.push().translate(c[0], c[1]).rotate(a); for (var h = 0; h < 2; h++) { g.rotate(PI); g.poly([0.05, -0.035, 0.45, -0.07, 1.0, -0.10, 1.28, -0.095, 1.295, 0.07, 1.0, 0.085, 0.45, 0.05, 0.05, 0.035], F('#d9b27a')); g.poly([1.08, -0.1, 1.28, -0.095, 1.295, 0.07, 1.08, 0.082], F('#b9c0c4', 'hair')); g.line(0.12, 0.0, 1.0, -0.02, H(C.woodD, 0.6)); } g.pop();
        K.gear(g, c[0], c[1], 0.15, 23, a, { color: 'steel' }); g.arc(c[0], c[1], 0.52, q[1] > 0 ? 0.4 : PI - 0.4, q[1] > 0 ? 1.5 : PI - 1.5, { stroke: C.rust, lwWorld: 0.03 }); var ea = q[1] > 0 ? 1.5 : PI - 1.5, ex = c[0] + 0.52 * cos(ea), ey = c[1] + 0.52 * sin(ea); W.arrow(g, ex + 0.12 * q[1], ey - 0.01, ex - 0.12 * q[1], ey + 0.01, C.rust, 0.05); });
    }); g.pop();
  });

  /* ---------- FL: vier Flüge, 1 : 110 ---------- */
  var f = W.CARD.FL, fx = f[0] + 0.14, fk = 2.36 / 260, FL = [['10:35', 'Orville', 36.6, '12 s', '37 m'], ['11:20', 'Wilbur', 53, '12 s', '53 m'], ['11:40', 'Orville', 61, '15 s', '61 m'], ['12:00', 'Wilbur', 260, '59 s', '260 m']];
  S.back({ name: 'FL', z: 3 }, function (g) { var i, y;
    for (i = 0; i < 4; i++) { y = f[3] - 0.46 - i * 0.215 - (i === 3 ? 0.10 : 0); var q = FL[i], L = q[2] * fk; g.line(fx, y - 0.04, fx + 2.36, y - 0.04, H(INK, 0.35)); g.rect(fx, y - 0.04, L, 0.085, { fill: i === 3 ? C.rust : '#c79a6a', stroke: true, lw: 'fine' }); var lab = q[1] + '   ' + q[4] + ' · ' + q[3]; if (i < 3) g.text(lab, fx + L + 0.07, y + 0.0, { size: 0.10, align: 'left' }); else g.text(lab, fx + 0.1, y + 0.1, { size: 0.10, align: 'left' }); }
    y = f[1] + 0.27; g.rect(fx, y, 79.8 * fk, 0.05, F(C.blue)); W.lines(g, ['zum Vergleich: Spannweite eines Airbus A380, 79,8 m.'], fx, y - 0.1, 0.083); g.line(fx, f[3] - 0.42, fx, y, H(C.rust, 0.8, 'fine')); });
  S.mid({ name: 'FL marke', z: 10, bbox: [f[0], f[1], f[2], f[3]] }, function (g, t) { var P = W.st(S), i = P.f1 > 9.2 ? 0 : P.f4 > 6 ? 3 : -1; if (i < 0 || P.rew) return; var y = f[3] - 0.46 - i * 0.215 - (i === 3 ? 0.10 : 0), x = fx + P.dist * fk; g.push().translate(x, y + 0.03).scale(-0.032, 0.032).rotate(P.rot); g.rect(-0.9, 0.4, 1.9, 0.18, F(C.muslin)); g.rect(-0.9, 2.2, 1.9, 0.18, F(C.muslin)); g.line(-0.7, 0.4, -0.7, 2.3, {}); g.line(0.7, 0.4, 0.7, 2.3, {}); g.pop(); g.line(x, y - 0.06, x, y + 0.11, { stroke: INK, lw: 'obj' }); });
});
/* DER FLYER — Geschichtskarten 1 bis 4 */
XS.part('wright', function (S) {
  var W = XS.sc_wright, C = W.col, F = W.F, H = W.H, K = XS.kit, INK = XS.INK, PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, clamp = XS.clamp, lerp = XS.lerp, seq = XS.seq;
  function B(id) { return W.CARD[id]; }
  function text(id, arr) { S.back({ name: id + ' text', z: 4 }, function (g) { var b = B(id); W.lines(g, arr, b[0] + 0.12, b[3] - 0.40, 0.105); }); }
  function bike(g, x, y, r, a) { K.wheel(g, x, y + r, r, a, { spokes: 12, color: 'darkSteel', rim: r * 0.09, hub: r * 0.08, spokeW: r * 0.012 }); K.wheel(g, x + r * 2.95, y + r, r, a, { spokes: 12, color: 'darkSteel', rim: r * 0.09, hub: r * 0.08, spokeW: r * 0.012 }); var c = [x + r * 1.28, y + r * 0.82], s = [x + r * 0.95, y + r * 2.35], h = [x + r * 2.45, y + r * 2.4]; [[[x, y + r], c], [[x, y + r], s], [s, c], [c, h], [s, h], [h, [x + r * 2.95, y + r]]].forEach(function (l) { K.bar(g, l, r * 0.08, C.rust); }); g.ellipse(s[0] - r * 0.05, s[1] + r * 0.18, r * 0.32, r * 0.09, F(C.woodD)); g.line(h[0], h[1], h[0] - r * 0.05, h[1] + r * 0.3, { stroke: INK, lw: 'obj' }); g.line(h[0] - r * 0.3, h[1] + r * 0.28, h[0] + r * 0.1, h[1] + r * 0.32, { stroke: INK, lw: 'obj' }); g.circle(c[0], c[1], r * 0.18, F(C.steel)); }

  /* ---------- S1: der Fahrradladen und die Pappschachtel ---------- */
  text('S1', ['Wilbur beobachtet, wie Vögel ihre', 'Flügelspitzen verdrehen. Beim Plaudern', 'mit einer Kundin verwindet er eine leere', 'Schachtel für Fahrradschläuche: So geht es!']);
  var b1 = B('S1'), sx = b1[0] + 0.12, sy = b1[1] + 1.32, sw = 2.26, sh = 1.82, sk = 0.62;
  S.back({ name: 'S1 laden', z: 5 }, function (g) { var i; g.rect(sx, sy, sw, sh, { fill: '#dcc9a0', stroke: true, lw: 'fine' }); K.planks(g, sx + 0.05, sy + 0.5, sw - 0.1, sh - 0.55, { color: '#d9c6a0', vertical: true }); g.rect(sx, sy, 0.06, sh, { cut: 'brick', lw: 'fine' }); g.rect(sx + sw - 0.06, sy, 0.06, sh, { cut: 'brick', lw: 'fine' }); g.rect(sx, sy + sh - 0.06, sw, 0.06, { cut: 'wWood', lw: 'fine' }); g.rect(sx, sy - 0.07, sw, 0.07, { cut: 'wWood', lw: 'fine' });
    g.rect(sx + 0.45, sy + 1.46, 1.36, 0.2, F('#5a6b52')); g.text('WRIGHT CYCLE CO.', sx + 1.13, sy + 1.555, { size: 0.12, font: 'display', fill: '#f3e7c4', fit: 1.28 });
    bike(g, sx + 0.28, sy + 0.86, 0.17, 0.3); bike(g, sx + 1.35, sy + 0.92, 0.15, 0.8);
    /* Werkbank mit Schraubstock */
    g.rect(sx + 1.28, sy + 0.44, 0.86, 0.045, F(C.wood, 'obj')); [1.33, 2.06].forEach(function (x) { g.rect(sx + x, sy, 0.04, 0.44, F(C.woodD)); }); g.rect(sx + 1.95, sy + 0.485, 0.07, 0.07, F(C.iron)); g.rect(sx + 1.36, sy + 0.16, 0.65, 0.03, F(C.woodD, 'hair')); for (i = 0; i < 5; i++) g.circle(sx + 1.42 + i * 0.12, sy + 0.23, 0.045, { stroke: '#33363f', lwWorld: 0.018 }); });
  S.mid({ name: 'S1 schachtel', z: 12, bbox: [b1[0], b1[1], b1[2], b1[3]] }, function (g, t) {
    /* die Schachtel groß: ein Quader, dessen Enden gegensinnig verdreht werden */
    var a = 0.42 * sin(t * 1.1), x0 = b1[0] + 0.42, y0 = b1[1] + 0.68, L = 1.55, h = 0.17, i, n = 14, T = [], Bm = [], T2 = [], B2 = [], dx = 0.20, dy = 0.15;
    for (i = 0; i <= n; i++) { var s = i / n, an = a * (s * 2 - 1), x = x0 + L * s, cs = cos(an) * h, sn = sin(an) * 0.20; T.push([x - sn * 0.2, y0 + cs]); Bm.push([x + sn * 0.2, y0 - cs]); T2.push([x + dx - sn * 0.2, y0 + cs + dy + sn * 0.9]); B2.push([x + dx + sn * 0.2, y0 - cs + dy + sn * 0.9]); }
    g.poly(T2.concat(B2.slice().reverse()), { fill: '#a98a5c', stroke: true, lw: 'fine' }); g.poly(T.concat(T2.slice().reverse()), F('#d8bd8a', 'obj')); g.poly(T.concat(Bm.slice().reverse()), F(C.board, 'obj')); g.poly([T[n], T2[n], B2[n], Bm[n]], F('#8f7148', 'obj'));
    for (i = 2; i < n; i += 2) g.line(T[i][0], T[i][1], Bm[i][0], Bm[i][1], H(C.woodD, 0.5)); g.text('Fahrradschläuche', x0 + L * 0.5, y0, { size: 0.11, font: 'serif', fill: '#5a4028' });
    W.arrow(g, x0 - 0.12, y0 - a * 0.28, x0 - 0.12, y0 + a * 0.5, C.rust, 0.04); W.arrow(g, x0 + L + 0.32, y0 + 0.1 + a * 0.28, x0 + L + 0.32, y0 + 0.1 - a * 0.5, C.rust, 0.04);
    g.text('oben und unten: zwei Flügel eines Doppeldeckers', b1[0] + 1.25, b1[1] + 0.2, { size: 0.092, fill: C.rust, fit: 2.2 });
    /* kleine Schachtel in Wilburs Händen */
    var qx = sx + 0.86, qy = sy + 0.70, c = a * 0.06; g.poly([qx, qy - c, qx + 0.26, qy + c, qx + 0.26, qy + 0.06 + c, qx, qy + 0.06 - c], F(C.board)); });
  S.person({ name: 'Wilbur Wright', role: 'Fahrradhändler, 32 Jahre (1899)', costume: W.cos.W({ hat: 'none', top: '#e9e2d0', tabard: '#3a3f4f' }), at: [sx + 0.72, sy], pose: 'carryStand+steer', facing: 1, scale: sk, z: 11, note: 'Verdreht gedankenverloren eine leere Schlauchschachtel. Das ist es!' });
  S.person({ name: 'Kundin', role: 'kauft einen Fahrradschlauch', costume: XS.costume.edwLady(8, { hat: 'sunhat' }), at: [sx + 1.12, sy], pose: 'listen', facing: -1, scale: sk, z: 10, note: 'Wartet auf ihren neuen Schlauch.' });
  S.person({ name: 'Orville Wright', role: 'Fahrradmechaniker, 27 Jahre (1899)', costume: W.cos.O({ hat: 'none', garment: 'apron', garmentColor: '#6a7a8a', top: '#e9e2d0' }), at: [sx + 1.60, sy], pose: 'hammer', facing: 1, scale: sk, z: 11, note: 'Baut Fahrräder der eigenen Marken „Van Cleve“ und „St. Clair“.' });

  /* ---------- S2: Gleiter 1900/01 ---------- */
  text('S2', ['Kitty Hawk: viel Wind, weicher', 'Sand, keine Zuschauer. Sie lassen', 'den Gleiter wie einen Drachen', 'steigen und messen den Zug.']);
  var b2 = B('S2'), x2 = b2[0] + 0.12, y2 = b2[1] + 1.32;
  S.back({ name: 'S2 strand', z: 5 }, function (g) { g.rect(x2, y2, 1.86, 1.82, { fill: '#d5dcd8', stroke: true, lw: 'fine' }); g.rect(x2, y2 + 0.28, 1.86, 0.12, { fill: '#a9bfc0' }); g.path(function (c) { c.moveTo(x2, y2); c.lineTo(x2, y2 + 0.30); c.quadraticCurveTo(x2 + 0.7, y2 + 0.34, x2 + 1.1, y2 + 0.2); c.lineTo(x2 + 1.86, y2 + 0.16); c.lineTo(x2 + 1.86, y2); c.closePath(); }, F(C.sand)); for (var i = 0; i < 7; i++) g.line(x2 + 1.2 + i * 0.07, y2 + 0.18, x2 + 1.18 + i * 0.075, y2 + 0.27, H(C.green, 1, 'fine')); });
  S.mid({ name: 'S2 drachen', z: 12, bbox: [b2[0], b2[1], b2[2], b2[3]] }, function (g, t) { var gx = x2 + 1.12 + 0.03 * sin(t * 0.8), gy = y2 + 1.18 + 0.05 * sin(t * 1.1), a = -0.16 + 0.04 * sin(t * 1.3);
    g.line(x2 + 0.64, y2 + 0.70, gx - 0.17, gy + 0.05, { stroke: '#7a6a50', lw: 'fine' }); g.line(x2 + 0.37, y2 + 0.70, gx - 0.12, gy + 0.38, { stroke: '#7a6a50', lw: 'fine' });
    g.push().translate(gx, gy).rotate(a); W.foil(g, -0.2, 0, 0.52, { cam: 0.07, th: 0.05, lw: 'fine' }); W.foil(g, -0.2, 0.36, 0.52, { cam: 0.07, th: 0.05, lw: 'fine' }); [-0.17, 0.18].forEach(function (x) { K.bar(g, [[x, 0.02], [x, 0.37]], 0.015, C.spruce); }); g.line(-0.17, 0.02, 0.18, 0.37, H()); g.line(0.18, 0.02, -0.17, 0.37, H()); W.foil(g, -0.46, 0.08, 0.17, { cam: 0.04, th: 0.08, lw: 'fine' }); g.line(-0.3, 0.09, -0.17, 0.04, H(INK, 1, 'fine')); g.pop();
    for (var i = 0; i < 4; i++) { var q = (t * 0.5 + i * 0.47) % 1.86; g.line(x2 + q, y2 + 0.9 + i * 0.22, Math.min(x2 + 1.86, x2 + q + 0.16), y2 + 0.9 + i * 0.22, H('#fffbe8', 0.9, 'fine')); }
    /* Balken: erwarteter und gemessener Auftrieb 1901 */
    var bx = b2[0] + 0.14, by = b2[1]; g.text('Auftrieb des Gleiters von 1901', bx, by + 1.12, { size: 0.1, align: 'left', fit: 1.85 }); g.rect(bx, by + 0.82, 1.80, 0.16, F('#d9ccaa')); g.text('laut Tabelle', bx + 0.06, by + 0.895, { size: 0.092, align: 'left' }); g.rect(bx, by + 0.56, 0.60, 0.16, F(C.rust)); g.text('gemessen: ein Drittel', bx + 0.66, by + 0.635, { size: 0.092, align: 'left' });
    W.lines(g, ['Wilbur ist so mutlos, dass er glaubt,', 'der Mensch werde zu seinen Leb-', 'zeiten nicht mehr fliegen.'], bx, by + 0.42, 0.088, { fit: 1.84 }); });
  S.person({ name: 'Wilbur Wright', role: 'an der Drachenleine, 1901', costume: W.cos.W(), at: [x2 + 0.50, y2 + 0.29], pose: 'haul', facing: 1, scale: 0.42, z: 13 }); S.person({ name: 'Orville Wright', role: 'an der Drachenleine, 1901', costume: W.cos.O(), at: [x2 + 0.22, y2 + 0.29], pose: 'haul', facing: 1, scale: 0.42, z: 13 });

  /* ---------- S3: der Windkanal ---------- */
  text('S3', ['Sind die Tabellen falsch? Sie bauen aus Holz einen', 'Windkanal, 1,83 m lang, und vergleichen bis zu zwei-', 'hundert kleine Blechflügel auf selbst gebauten Waagen.']);
  var b3 = B('S3'), x3 = b3[0] + 0.12, y3 = b3[1] + 1.46, MOD = [{ n: 'dick gewölbt, kurz', k: 0.083, l: 0.30, c: 0.72 }, { n: 'flach gewölbt, kurz', k: 0.05, l: 0.30, c: 0.86 }, { n: 'flach gewölbt, lang und schmal', k: 0.05, l: 0.46, c: 1.10 }];
  function kan() { var r = S.actionRunning('kanal'), a = r ? S.actionTime('kanal') : S.t * 0.5, per = r ? 9 : 14, i = Math.floor(a / per) % 3, u = (a % per) / per; return { i: i, m: MOD[i], al: seq(u, [[0, 0], [0.12, 0], [0.75, 18], [0.9, 18], [1, 0]]), on: u < 0.97 }; }
  W.kanal = function () { var q = kan(); return { al: q.al, cl: cl(q.m, q.al) }; };
  function cl(m, al) { return al < 13 ? m.c * Math.sin(al / 13 * PI / 2) : m.c * (1 - 0.035 * (al - 13)); }
  S.back({ name: 'S3 kasten', z: 5 }, function (g) { var i; g.rect(x3, y3 - 0.55, 2.66, 2.42, { fill: '#e2d3ad', stroke: true, lw: 'fine' }); K.planks(g, x3 + 0.02, y3 - 0.5, 2.62, 2.35, { color: '#e2d3ad', vertical: true }); g.rect(x3, y3 - 0.62, 2.66, 0.08, { cut: 'wWood', lw: 'fine' });
    /* Böcke, Kanal im Längsschnitt */
    [0.75, 2.2].forEach(function (x) { K.bar(g, [[x3 + x - 0.14, y3 - 0.54], [x3 + x, y3 + 0.2]], 0.045, C.woodD); K.bar(g, [[x3 + x + 0.14, y3 - 0.54], [x3 + x, y3 + 0.2]], 0.045, C.woodD); });
    g.rect(x3 + 0.62, y3 + 0.20, 1.88, 0.62, { fill: '#f2ead2' }); g.rect(x3 + 0.62, y3 + 0.17, 1.88, 0.045, { cut: 'wWood', lw: 'fine' }); g.rect(x3 + 0.62, y3 + 0.80, 0.80, 0.045, { cut: 'wWood', lw: 'fine' }); g.rect(x3 + 2.12, y3 + 0.80, 0.38, 0.045, { cut: 'wWood', lw: 'fine' }); g.rect(x3 + 1.42, y3 + 0.805, 0.70, 0.03, F('#bfe0e4'));
    for (i = 0; i < 9; i++) g.line(x3 + 0.78, y3 + 0.24 + i * 0.066, x3 + 0.98, y3 + 0.24 + i * 0.066, { stroke: C.iron, lw: 'fine' }); g.rect(x3 + 0.78, y3 + 0.215, 0.2, 0.58, { stroke: INK, lw: 'fine' });
    /* Blechflügel an der Wand */
    for (i = 0; i < 8; i++) { var q = x3 + 0.16 + i * 0.31; W.foil(g, q, y3 + 1.68, 0.16 + 0.06 * (i % 3), { cam: 0.02 + 0.025 * (i % 4), th: 0.07, lw: 'fine', fill: C.steel }); g.line(q + 0.08, y3 + 1.71, q + 0.08, y3 + 1.78, H()); } });
  S.mid({ name: 'S3 strömung', z: 12, bbox: [b3[0], b3[1], b3[2], b3[3]] }, function (g, t) {
    var q = kan(), i, j, m = q.m, al = q.al * PI / 180, fx = x3 + 1.78, fy = y3 + 0.50, n = 9, pts;
    /* Ventilator mit Riemen von der Werkstattwelle */
    K.bar(g, [[x3 + 0.40, y3 + 0.50], [x3 + 0.60, y3 + 0.50]], 0.035, C.steel); var a = t * 7, h = 0.26; for (i = 0; i < 2; i++) { var sy = h * sin(a + i * PI); g.poly([x3 + 0.52, y3 + 0.50, x3 + 0.48, y3 + 0.50 + sy, x3 + 0.55, y3 + 0.50 + sy], F(C.iron)); } K.pulley(g, x3 + 0.42, y3 + 0.50, 0.07, a); K.pulley(g, x3 + 0.24, y3 + 1.40, 0.11, a * 0.6); g.line(x3 + 0.35, y3 + 0.50, x3 + 0.13, y3 + 1.40, { stroke: '#7a5236', lw: 'obj' }); g.line(x3 + 0.49, y3 + 0.50, x3 + 0.35, y3 + 1.40, { stroke: '#7a5236', lw: 'obj' });
    /* Stromfäden: um das Profil gebogen, hinten verwirbelt, wenn es zu steil steht */
    for (i = 0; i < n; i++) { var y0 = y3 + 0.26 + i * 0.061, dy = y0 - fy; pts = []; for (j = 0; j <= 30; j++) { var x = x3 + 1.0 + 1.48 * j / 30, ux = (x - fx) / 0.26, df = Math.exp(-ux * ux), sg = dy >= 0 ? 1 : -1, y = y0 + df * (0.035 * Math.exp(-Math.abs(dy) * 5) * (sg > 0 ? 1.5 : -0.4)) - (ux > 0 ? 0.10 * sin(al) * (1 - Math.exp(-ux)) * Math.exp(-Math.abs(dy) * 5) : 0); if (q.al > 14 && ux > 0.2 && dy > -0.02 && dy < 0.16) y += 0.02 * sin(x * 30 - t * 9 + i * 2); pts.push([x, clamp(y, y3 + 0.225, y3 + 0.79)]); } g.polyline(pts, { stroke: C.blue, lw: 'fine', alpha: 0.75, dash: [0.07, 0.035], dashWorld: true, dashOffset: -((t * 0.5) % 0.105) }); }
    g.push().translate(fx, fy).rotate(-al); W.foil(g, -0.14, -0.01, 0.28, { cam: m.k, th: 0.05, lw: 'obj', fill: C.steel }); g.pop(); K.bar(g, [[fx, fy - 0.02], [fx, y3 + 0.22]], 0.018, C.iron);
    var L = cl(m, q.al); W.arrow(g, fx, fy + 0.05, fx, fy + 0.05 + 0.26 * L, C.rust, 0.028);
    /* Waage unter dem Kanal */
    var wa = -0.75 * L; g.circle(fx, y3 - 0.02, 0.12, F('#f6f0de')); for (i = -3; i <= 3; i++) g.line(fx + 0.09 * sin(i * 0.4), y3 - 0.02 + 0.09 * cos(i * 0.4), fx + 0.115 * sin(i * 0.4), y3 - 0.02 + 0.115 * cos(i * 0.4), H()); g.line(fx, y3 - 0.02, fx - 0.10 * sin(wa), y3 - 0.02 + 0.10 * cos(wa), { stroke: C.rust, lw: 'obj' });
    /* Messkurve */
    var ox = b3[0] + 0.30, oy = b3[1] + 0.20, wd = 1.42, ht = 0.48; g.line(ox, oy, ox + wd, oy, { stroke: INK, lw: 'fine' }); g.line(ox, oy, ox, oy + ht + 0.05, { stroke: INK, lw: 'fine' }); g.text('Anstellwinkel', ox + wd, oy - 0.07, { size: 0.08, align: 'right' }); g.text('Auftrieb', ox - 0.08, oy + ht * 0.5, { size: 0.08, rot: PI / 2 });
    MOD.forEach(function (mm, k) { var p2 = [], end = k === q.i ? Math.max(0.2, q.al) : 18; for (j = 0; j <= 24; j++) { var aa = end * j / 24; p2.push([ox + wd * aa / 19, oy + ht * cl(mm, aa) / 1.12]); } g.polyline(p2, { stroke: k === q.i ? C.rust : '#a39474', lw: k === q.i ? 'obj' : 'fine' }); if (k === q.i) g.circle(p2[24][0], p2[24][1], 0.022, F(C.rust, 'hair')); });
    g.text('Modell: ' + m.n, b3[2] - 0.12, oy + 0.40, { size: 0.09, align: 'right', fit: 1.12 }); var mw = m.l * 0.9, mh = 0.085 / m.l * 0.36; g.rect(b3[2] - 0.14 - mw, oy + 0.20, mw, mh, F(C.steel)); g.text('Grundriss', b3[2] - 0.12, oy + 0.11, { size: 0.08, align: 'right' }); g.text('Verlauf schematisch', b3[2] - 0.12, oy - 0.07, { size: 0.07, align: 'right', fill: '#7d6a58' }); });
  S.person({ name: 'Orville Wright', role: 'liest die Waage ab, Herbst 1901', costume: W.cos.O({ hat: 'none' }), at: [x3 + 0.98, y3 - 0.54], pose: 'inspect', facing: 1, scale: 0.74, z: 14, note: 'Schaut durch die Glasscheibe auf die Waage. Niemand darf sich im Raum bewegen, sonst stört es den Luftstrom.' });
  S.person({ name: 'Wilbur Wright', role: 'führt das Messbuch, Herbst 1901', costume: W.cos.W({ hat: 'none' }), at: [x3 + 2.50, y3 - 0.54], pose: 'write', facing: -1, scale: 0.74, z: 14, note: 'Trägt einen Messwert nach dem anderen in eine Tabelle ein.' });

  /* ---------- S4: drei Achsen ---------- */
  text('S4', ['Mit den neuen Daten: lange, schmale', 'Flügel. Dazu ein bewegliches Seiten-', 'ruder, gekoppelt mit der Verwindung.', 'Gut tausend Gleitflüge üben das ein.']);
  var b4 = B('S4'), x4 = b4[0] + 0.12, y4 = b4[1] + 1.50, w4 = 1.81;
  S.back({ name: 'S4 düne', z: 5 }, function (g) { g.rect(x4, y4, w4, 1.62, { fill: '#d3dde0', stroke: true, lw: 'fine' }); g.path(function (c) { c.moveTo(x4, y4); c.lineTo(x4, y4 + 0.10); c.quadraticCurveTo(x4 + 0.9, y4 + 0.12, x4 + w4, y4 + 0.78); c.lineTo(x4 + w4, y4); c.closePath(); }, F(C.sand)); });
  S.mid({ name: 'S4 gleiter', z: 12, bbox: [b4[0], b4[1], b4[2], b4[3]] }, function (g, t) {
    var u = XS.loop(t, 9), gx = x4 + w4 - 0.35 - 1.1 * u, gy = y4 + 0.98 - 0.52 * u + 0.04 * sin(t * 2), vis = u < 0.04 ? u / 0.04 : u > 0.94 ? (1 - u) / 0.06 : 1; g.alpha(vis); g.push().translate(gx, gy).rotate(0.06 * sin(t * 2.2)); W.foil(g, -0.16, 0, 0.34, { cam: 0.05, th: 0.05, lw: 'fine' }); W.foil(g, -0.16, 0.30, 0.34, { cam: 0.05, th: 0.05, lw: 'fine' }); [-0.14, 0.10].forEach(function (x) { K.bar(g, [[x, 0.01], [x, 0.31]], 0.012, C.spruce); }); W.foil(g, -0.42, 0.06, 0.14, { cam: 0.04, th: 0.08, lw: 'fine' }); g.line(-0.3, 0.06, -0.14, 0.02, H(INK, 1, 'fine')); g.line(0.1, 0.3, 0.4, 0.26, H(INK, 1, 'fine')); g.line(0.1, 0.02, 0.4, 0.05, H(INK, 1, 'fine')); g.rect(0.38, 0.03, 0.10, 0.25, F(C.muslin)); K.person(g, 0.04, 0.02, { pose: 'prone', facing: -1, costume: W._cw || (W._cw = W.cos.W()), scale: 0.18, t: t }); g.pop(); g.alpha(1);
    /* Achsenkreuz am Grundriss */
    var cx = b4[0] + 0.62, cy = b4[1] + 0.74, ph = t % 9, k = Math.floor(ph / 3), s = sin((ph % 3) / 3 * TAU), AX = [['nicken', 'Höhenruder vorn'], ['rollen', 'Flügel verwinden'], ['gieren', 'Seitenruder hinten']];
    g.push().translate(cx, cy); if (k === 0) g.scale(1, 1 + 0.12 * s); if (k === 1) g.scale(1, 1 - 0.10 * Math.abs(s)); if (k === 2) g.rotate(0.28 * s);
    g.poly([-0.46, -0.06, 0.46, -0.06, 0.46, 0.10, -0.46, 0.10], F(C.muslin, 'obj')); if (k === 1) { g.poly([-0.46, -0.06, -0.20, -0.06, -0.20, 0.10, -0.46, 0.10], { fill: s > 0 ? C.rust : C.blue, alpha: 0.5 * Math.abs(s) }); g.poly([0.46, -0.06, 0.20, -0.06, 0.20, 0.10, 0.46, 0.10], { fill: s > 0 ? C.blue : C.rust, alpha: 0.5 * Math.abs(s) }); } for (var i = -4; i <= 4; i++) g.line(i * 0.1, -0.06, i * 0.1, 0.1, H(C.woodD, 0.5)); g.line(-0.05, 0.1, -0.05, 0.34, H(INK, 1, 'fine')); g.line(0.05, 0.1, 0.05, 0.34, H(INK, 1, 'fine')); g.rect(-0.17, 0.32, 0.34, 0.075, F(k === 0 ? C.rust : C.muslin)); g.line(0, -0.06, 0, -0.34, H(INK, 1, 'fine')); g.push().translate(0, -0.30).rotate(k === 2 ? -0.5 * s : 0); g.line(0, 0.02, 0, -0.14, { stroke: INK, lwWorld: 0.035 }); g.line(0, 0.02, 0, -0.14, { stroke: k === 2 ? C.rust : C.muslin, lwWorld: 0.02 }); g.pop(); g.pop();
    AX.forEach(function (q, i) { var y = b4[1] + 1.10 - i * 0.34, on = i === k; g.text(q[0], b4[0] + 1.20, y, { size: 0.135, font: 'serif', align: 'left', fill: on ? C.rust : INK }); g.text(q[1], b4[0] + 1.20, y - 0.125, { size: 0.08, align: 'left', fit: 0.78, fill: on ? C.rust : '#5d4a3c' }); });
    g.text('von oben', cx, b4[1] + 0.16, { size: 0.08 }); });
  [[1.40, 1], [1.62, -1]].forEach(function (q, i) { S.person({ name: i ? 'Dan Tate' : 'Orville Wright', role: i ? 'Helfer aus Kitty Hawk' : 'hilft beim Start, 1902', costume: i ? W.cos.sav(6, { top: '#7a6a50' }) : W.cos.O(), at: [x4 + q[0], y4 + (i ? 0.56 : 0.40)], pose: i ? 'stand' : 'wave', facing: -1, scale: 0.26, z: 11 }); });
});
/* DER FLYER — Geschichtskarten 5 bis 8 */
XS.part('wright', function (S) {
  var W = XS.sc_wright, C = W.col, F = W.F, H = W.H, K = XS.kit, INK = XS.INK, PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, clamp = XS.clamp, lerp = XS.lerp, seq = XS.seq;
  function B(id) { return W.CARD[id]; }
  function text(id, arr, sz) { S.back({ name: id + ' text', z: 4 }, function (g) { var b = B(id); W.lines(g, arr, b[0] + 0.12, b[3] - 0.40, sz || 0.105); }); }

  /* ---------- S5: Motor, ein Zylinder im Querschnitt (Viertakt) ---------- */
  text('S5', ['Vier liegende Zylinder, 10,2 cm Bohrung und Hub.', 'Kein Vergaser, keine Zündkerzen, kein Gashebel:', 'Benzin tropft auf heißes Blech und verdampft.']);
  var b5 = B('S5'), mk = 3.6, ox = b5[0] + 1.98, oy = b5[1] + 2.08, R = 0.0508, RL = 0.215, BO = 0.0508;  /* Maßstab der Karte: 3,6fach */
  function loc(g, fn) { W.loc(g, ox, oy, mk, fn); }
  function kin(th) { return { px: -(R * cos(th) + Math.sqrt(RL * RL - R * R * sin(th) * sin(th))), cx: -R * cos(th), cy: R * sin(th) }; }   /* Zylinder liegt links der Kurbel */
  var TDC = -(R + RL), HEAD = TDC - 0.062;
  S.back({ name: 'S5 gehäuse', z: 5 }, function (g) { loc(g, function (g) {
    g.path(function (c) { c.moveTo(-0.12, 0.10); c.lineTo(0.06, 0.12); c.arc(0.0, 0.0, 0.135, 1.0, -1.0, true); c.lineTo(-0.12, -0.10); c.closePath(); }, { fill: '#e9e2cf' });
    g.path(function (c) { c.moveTo(-0.13, 0.115); c.lineTo(0.02, 0.135); c.arc(0, 0, 0.137, 1.42, -1.42, true); c.lineTo(-0.13, -0.115); c.lineTo(-0.13, -0.098); c.lineTo(0.0, -0.118); c.arc(0, 0, 0.118, -1.5, 1.5); c.lineTo(-0.13, 0.098); c.closePath(); }, { cut: 'wAlu', lw: 'obj' });
    [1, -1].forEach(function (s) { g.rect(HEAD, s > 0 ? BO : -BO - 0.008, -0.13 - HEAD, 0.008, { cut: 'wIron', lw: 'fine' }); g.rect(HEAD + 0.02, s > 0 ? BO + 0.008 : -BO - 0.034, 0.12, 0.026, { fill: C.water, stroke: true, lw: 'hair' }); g.rect(HEAD, s > 0 ? BO + 0.034 : -BO - 0.046, -0.13 - HEAD, 0.012, { cut: 'wAlu', lw: 'fine' }); g.rect(HEAD + 0.14, s > 0 ? BO + 0.008 : -BO - 0.034, -0.13 - HEAD - 0.14, 0.026, { cut: 'wAlu', lw: 'hair' }); });
    /* Ventilkammer quer am Zylinderkopf */
    g.rect(HEAD - 0.075, -0.085, 0.075, 0.17, { fill: '#e9e2cf' }); g.rect(HEAD - 0.088, -0.085, 0.013, 0.17, { cut: 'wIron', lw: 'fine' }); g.rect(HEAD - 0.013, BO, 0.013, 0.085 - BO, { cut: 'wIron', lw: 'fine' }); g.rect(HEAD - 0.013, -0.085, 0.013, 0.085 - BO, { cut: 'wIron', lw: 'fine' });
    [1, -1].forEach(function (s) { g.rect(HEAD - 0.088, s > 0 ? 0.078 : -0.088, 0.022, 0.010, { cut: 'wIron', lw: 'fine' }); g.rect(HEAD - 0.022, s > 0 ? 0.078 : -0.088, 0.022, 0.010, { cut: 'wIron', lw: 'fine' }); });
    /* Ansaugkasten: flache Kammer, Benzinrohr, Luft */
    g.poly([HEAD - 0.09, 0.09, HEAD + 0.002, 0.09, HEAD + 0.10, 0.107, HEAD + 0.15, 0.107, HEAD + 0.15, 0.150, HEAD - 0.09, 0.150], { fill: '#eef0e6', stroke: true, lw: 'obj' }); g.rect(HEAD + 0.055, 0.15, 0.055, 0.055, F(C.iron)); g.rect(HEAD + 0.062, 0.15, 0.041, 0.05, { fill: '#eef0e6' }); }); });
  S.mid({ name: 'S5 triebwerk', z: 12, bbox: [b5[0], b5[1], b5[2], b5[3]] }, function (g, t) {
    var P = W.st(S), th4 = ((P.th % (4 * PI)) + 4 * PI) % (4 * PI), k = kin(th4), st = Math.floor(th4 / PI), u = (th4 % PI) / PI, gas = ['#b7cbd2', XS.col.mix('#b7cbd2', '#d9a45c', u), XS.col.mix('#f7c24a', '#d98a4a', u), '#b3a08c'][st], i, hot = st === 2 ? 1 - u : 0;
    loc(g, function (g) {
      g.rect(HEAD, -BO, k.px - 0.032 - HEAD, BO * 2, { fill: gas }); g.rect(HEAD - 0.075, -0.078, 0.075, 0.156, { fill: gas });
      if (st === 2 && u < 0.55) { g.alpha(1 - u / 0.55); for (i = 0; i < 9; i++) { var a = i * 0.7 + t, r = 0.01 + 0.035 * u; g.circle(HEAD - 0.02 + r * 2 * cos(a), r * 1.4 * sin(a), 0.016, i % 2 ? '#fff0b0' : '#f0a63a'); } g.alpha(1); }
      /* Gemisch- und Abgasteilchen */
      for (i = 0; i < 16; i++) { var h1 = XS.hash(i, 3), h2 = XS.hash(i, 7), w = k.px - 0.04 - HEAD; if (w > 0.01) g.circle(HEAD + w * ((h1 + t * 0.2 * (0.4 + h2)) % 1), (h2 - 0.5) * BO * 1.8, 0.0022, st === 3 ? '#6a5a4a' : st === 2 ? '#fff4c8' : '#5f8090'); }
      /* Einlassventil oben (öffnet von selbst durch Unterdruck), Auslassventil unten (Nocke) */
      var iv = st === 0 ? 0.016 * sin(Math.min(1, u * 1.15) * PI) : 0, ev = st === 3 ? 0.018 * sin(u * PI) : 0, vx = HEAD - 0.044;
      g.rect(vx - 0.003, 0.074 - iv, 0.006, 0.066, F(C.steel, 'hair')); g.poly([vx - 0.026, 0.074 - iv, vx + 0.026, 0.074 - iv, vx + 0.020, 0.082 - iv, vx - 0.020, 0.082 - iv], F(C.steel));
      g.rect(vx - 0.003, -0.150 + ev, 0.006, 0.076, F(C.steel, 'hair')); g.poly([vx - 0.026, -0.074 + ev, vx + 0.026, -0.074 + ev, vx + 0.020, -0.082 + ev, vx - 0.020, -0.082 + ev], F(C.steel));
      for (i = 0; i < 5; i++) g.line(vx - 0.012, -0.096 - i * 0.009 + ev * (1 - i / 5), vx + 0.012, -0.100 - i * 0.009 + ev * (1 - i / 5), { stroke: C.ironD, lw: 'fine' });
      if (iv > 0.002) for (i = 0; i < 4; i++) { var q = (t * 0.9 + i / 4) % 1; W.arrow(g, vx + (i % 2 ? 0.03 : -0.03), 0.105 - q * 0.04, vx + (i % 2 ? 0.03 : -0.03), 0.085 - q * 0.04, C.blue, 0.004, { alpha: 1 - q }); } if (ev > 0.002) for (i = 0; i < 5; i++) { var q2 = (t * 0.9 + i / 5) % 1; g.circle(vx + (i % 2 ? 0.034 : -0.034), -0.09 - q2 * 0.06, 0.008 + 0.012 * q2, { fill: '#9a8f80', alpha: 0.7 * (1 - q2) }); }
      /* Nockenwelle und Kipphebel */
      var ca = P.th / 2 + PI / 4; g.push().translate(-0.155, -0.155).rotate(-ca); g.ellipse(0.006, 0, 0.022, 0.014, F(C.steel)); g.circle(0, 0, 0.007, F(C.ironD, 'hair')); g.pop(); g.line(-0.168, -0.14 + ev * 0.4, vx, -0.150 + ev, { stroke: INK, lwWorld: 0.012 }); g.line(-0.168, -0.14 + ev * 0.4, vx, -0.150 + ev, { stroke: C.iron, lwWorld: 0.008 }); g.circle((vx - 0.168) / 2, -0.146 + ev * 0.6, 0.006, F(C.brass, 'hair'));
      /* Abreißzündung: zwei Kontakte, die sich trennen */
      var sp = st === 1 && u > 0.82 || st === 2 && u < 0.06; g.line(HEAD - 0.075, 0.012, HEAD - 0.052, 0.006, { stroke: C.cu, lwWorld: 0.005 }); g.line(HEAD - 0.075, -0.014, HEAD - 0.052, sp ? -0.008 : 0.003, { stroke: C.cu, lwWorld: 0.005 }); if (sp) { g.circle(HEAD - 0.050, 0, 0.010, '#fff6c8'); g.circle(HEAD - 0.050, 0, 0.005, '#ffffff'); }
      /* Kolben mit drei Ringen, Pleuel, Kurbel */
      g.path(function (c) { c.moveTo(k.px - 0.032, -BO + 0.001); c.lineTo(k.px + 0.045, -BO + 0.001); c.lineTo(k.px + 0.045, -BO + 0.012); c.lineTo(k.px - 0.018, -BO + 0.012); c.lineTo(k.px - 0.018, BO - 0.012); c.lineTo(k.px + 0.045, BO - 0.012); c.lineTo(k.px + 0.045, BO - 0.001); c.lineTo(k.px - 0.032, BO - 0.001); c.closePath(); }, { cut: 'wIron', lw: 'fine' }); for (i = 0; i < 3; i++) [1, -1].forEach(function (s) { g.rect(k.px - 0.026 + i * 0.010, s > 0 ? BO - 0.006 : -BO, 0.004, 0.006, F('#c9ced2', 'hair')); });
      K.bar(g, [[k.px, 0], [k.cx, k.cy]], 0.017, C.brass, { cap: 'round' }); g.circle(k.px, 0, 0.010, F(C.steel)); g.push().rotate(-th4); g.poly([-0.065, -0.012, -0.065, 0.012, 0.02, 0.018, 0.02, -0.018], F(C.iron, 'fine')); g.pop(); g.circle(0, 0, 0.018, F(C.steel)); g.circle(k.cx, k.cy, 0.015, F(C.steel));
      /* Benzin tropft und verdunstet */
      for (i = 0; i < 2; i++) { var f = (t * 0.9 + i * 0.5) % 1; g.circle(HEAD + 0.082, 0.195 - 0.082 * f, 0.0035, '#c9a24c'); } for (i = 0; i < 4; i++) { var v = (t * 0.35 + i / 4) % 1; g.quad(HEAD + 0.08 - v * 0.12, 0.115, HEAD + 0.07 - v * 0.12, 0.128, HEAD + 0.06 - v * 0.12, 0.12 + 0.01 * sin(i), H(C.blue, 0.8 * (1 - v), 'fine')); }
    });
    var N = ['ansaugen', 'verdichten', 'arbeiten', 'ausstoßen']; for (i = 0; i < 4; i++) { var bx = b5[0] + 0.14 + i * 0.61, by = b5[1] + 0.92; g.rrect(bx, by, 0.58, 0.19, 0.03, F(i === st ? ['#a9c4cf', '#d9b06a', '#f0b64a', '#b3a08c'][i] : '#efe7d0', i === st ? 'obj' : 'hair')); g.text(N[i], bx + 0.29, by + 0.09, { size: 0.10 }); }
    g.text('Einlass', b5[0] + 0.14, oy + 0.46, { size: 0.082, align: 'left' }); g.text('Auslass, offen ins Freie', b5[0] + 0.14, oy - 0.68, { size: 0.082, align: 'left' }); g.text('Kühlwasser', ox - 0.38, oy + 0.56, { size: 0.082, align: 'left' }); g.line(ox - 0.40, oy + 0.52, ox - 0.62, oy + 0.26, H()); g.text('Zünder', b5[0] + 0.15, oy + 0.02, { size: 0.082, align: 'left' }); g.text('Benzin', ox - 0.66, oy + 0.80, { size: 0.082 }); g.text('Kurbelwelle', ox + 0.10, oy - 0.58, { size: 0.082 }); });
  S.back({ name: 'S5 taylor', z: 5 }, function (g) { var x = b5[0] + 0.14, y = b5[1] + 0.12; W.lines(g, ['Charlie Taylor, Mechaniker im', 'Laden, baut ihn ohne richtige', 'Zeichnungen. Beim Test im Feb.', '1903 bricht das Gehäuse, das', 'zweite hält. Ergebnis: 12 PS.'], x, y + 0.62, 0.092); g.rect(b5[0] + 1.56, y, 1.0, 0.04, F(C.woodD)); g.rect(b5[0] + 1.85, y + 0.22, 0.66, 0.05, F(C.iron)); g.rect(b5[0] + 1.90, y + 0.04, 0.05, 0.18, F(C.ironD)); g.rect(b5[0] + 2.42, y + 0.04, 0.05, 0.18, F(C.ironD)); g.rect(b5[0] + 1.87, y + 0.27, 0.12, 0.14, F(C.alu)); g.rect(b5[0] + 2.40, y + 0.27, 0.08, 0.11, F(C.alu)); });
  S.mid({ name: 'S5 drehbank', z: 14, bbox: [b5[0] + 1.5, b5[1], b5[2], b5[1] + 0.9] }, function (g, t) { var x = b5[0] + 1.99, y = b5[1] + 0.12 + 0.34; g.rect(x, y - 0.025, 0.42, 0.05, F(C.steel)); for (var i = 0; i < 3; i++) { var q = (t * 1.6 + i / 3) % 1; g.line(x, y - 0.025 + 0.05 * q, x + 0.42, y - 0.025 + 0.05 * q, H(INK, 0.5)); } g.rect(x - 0.03, y - 0.05, 0.03, 0.1, F(C.iron)); });
  S.person({ name: 'Charlie Taylor', role: 'Mechaniker, 34 Jahre', costume: XS.costume.victWorker(21, { top: '#e9e2d0', garment: 'apron', garmentColor: '#5c5a52', hat: 'flatcap', hatColor: '#4a4640', moustache: true, beard: false, sleeves: 'long', old: false }), at: [b5[0] + 1.72, b5[1] + 0.16], pose: 'press', facing: 1, scale: 0.40, z: 13, note: 'Dreht die Kurbelwelle aus einem Stahlblock. Er ist der einzige Angestellte der Brüder und der vergessene Dritte im Bunde.' });

  /* ---------- S6: Propeller ---------- */
  text('S6', ['Was die Schraube im Wasser', 'kann, weiß die Schifffahrt nur', 'aus Versuchen. Die Brüder', 'rechnen: Jedes Blattstück ist', 'ein kleiner Flügel.']);
  var b6 = B('S6'), px = b6[0] + 0.50, py = b6[1] + 1.62, pl = 1.28;
  S.mid({ name: 'S6 blatt', z: 12, bbox: [b6[0], b6[1], b6[2], b6[3]] }, function (g, t) {
    var u = 0.5 - 0.5 * cos(t * 0.5), r = 0.28 + 0.72 * u, yy = py + pl * r, pit = Math.atan2(0.42, r * 1.25), i;
    g.poly([px - 0.035, py, px + 0.035, py, px + 0.06, py + 0.45, px + 0.10, py + 1.0, px + 0.09, py + pl, px - 0.085, py + pl + 0.01, px - 0.10, py + 1.0, px - 0.06, py + 0.45], F('#d9b27a', 'obj')); g.poly([px - 0.095, py + 1.08, px + 0.098, py + 1.08, px + 0.09, py + pl, px - 0.085, py + pl + 0.01], F('#b9c0c4', 'fine')); for (i = -1; i < 2; i++) g.line(px + i * 0.018, py + 0.06, px + i * 0.05, py + 1.06, H(C.woodD, 0.7)); g.circle(px, py, 0.065, F(C.steel, 'obj')); g.circle(px, py, 0.02, F(C.ironD, 'hair'));
    g.line(px - 0.16, yy, px + 0.95, yy, { stroke: C.rust, lw: 'fine', dash: [3, 3] });
    g.push().translate(px + 0.66, yy).rotate(PI + pit); W.foil(g, -0.17, 0, 0.34, { cam: 0.06, th: 0.09, fill: '#d9b27a', lw: 'obj' }); g.pop();
    W.arrow(g, px + 0.66, yy + 0.03, px + 0.66 + 0.04, yy + 0.24, C.rust, 0.026); g.text('r = ' + (1.295 * r).toFixed(2).replace('.', ',') + ' m', px + 0.66, yy - 0.17, { size: 0.085, halo: '#f6f0de' });
    /* Geschwindigkeitsdreieck am Schnitt */
    var ox = b6[0] + 0.22, oy = b6[1] + 0.82, vr = 2 * PI * 340 / 60 * 1.295 * r, vf = 13.9, q = 1.18 / 48, W2 = Math.hypot(vr, vf); W.arrow(g, ox, oy, ox + vr * q, oy, C.blue, 0.022); W.arrow(g, ox + vr * q, oy, ox + vr * q, oy + vf * q, C.green, 0.022); W.arrow(g, ox, oy, ox + vr * q, oy + vf * q, C.rust, 0.022);
    g.text('Drehung ' + Math.round(vr) + ' m/s', ox, oy - 0.10, { size: 0.085, align: 'left', fill: C.blue }); g.text('Fahrt 14 m/s', ox, oy - 0.21, { size: 0.085, align: 'left', fill: C.green }); g.text('zusammen ' + Math.round(W2) + ' m/s', ox, oy - 0.32, { size: 0.085, align: 'left', fill: C.rust });
    g.text('Darum ist das Blatt verdreht.', b6[0] + 0.12, b6[1] + 0.30, { size: 0.09, align: 'left', fit: 1.42 }); g.text('Wirkungsgrad: rund 66 %', b6[0] + 0.12, b6[1] + 0.15, { size: 0.09, align: 'left', fit: 1.42 }); });

  /* ---------- S7: Münzwurf ---------- */
  text('S7', ['Wer fliegt zuerst? Eine Münze', 'entscheidet: Wilbur. Er startet', 'bergab, zieht zu steil hoch und', 'sackt in den Sand. 32 m, 3,5 s.']);
  var b7 = B('S7'), x7 = b7[0] + 0.12, y7 = b7[1] + 1.52, w7 = 1.46;
  function mu() { var r = S.actionRunning('muenze'); return r ? S.actionTime('muenze') : (S.t % 22) * 0.8; }
  S.back({ name: 'S7 hang', z: 5 }, function (g) { g.rect(x7, y7, w7, 1.55, { fill: '#d3dbe0', stroke: true, lw: 'fine' }); g.path(function (c) { c.moveTo(x7, y7); c.lineTo(x7, y7 + 0.12); c.quadraticCurveTo(x7 + 0.7, y7 + 0.16, x7 + w7, y7 + 0.72); c.lineTo(x7 + w7, y7); c.closePath(); }, F(C.sand)); g.line(x7 + 0.78, y7 + 0.30, x7 + 1.42, y7 + 0.70, { stroke: INK, lwWorld: 0.03 }); g.line(x7 + 0.78, y7 + 0.30, x7 + 1.42, y7 + 0.70, { stroke: C.wood, lwWorld: 0.018 }); });
  S.mid({ name: 'S7 sturz', z: 12, bbox: [b7[0], b7[1], b7[2], b7[3]] }, function (g, t) {
    var a = mu(), i, p = seq(a, [[0, [1.14, 0.55, 0.55]], [5, [1.14, 0.55, 0.55]], [7, [0.82, 0.36, 0.5], 'in'], [8.2, [0.55, 0.68, -0.45]], [9.2, [0.38, 0.62, -0.5]], [10.4, [0.24, 0.17, 0.35], 'in'], [12, [0.24, 0.17, 0.35]]]);
    g.push().translate(x7 + p[0], y7 + p[1]).rotate(p[2]); W.foil(g, -0.06, 0.03, 0.16, { th: 0.07, lw: 'fine' }); W.foil(g, -0.06, 0.17, 0.16, { th: 0.07, lw: 'fine' }); [-0.04, 0.06].forEach(function (x) { g.line(x, 0.03, x, 0.18, H(INK, 1, 'fine')); }); g.line(-0.2, 0.02, 0.06, 0.02, { stroke: INK, lw: 'fine' }); W.foil(g, -0.24, 0.07, 0.07, { th: 0.1, lw: 'fine' }); g.rect(0.22, 0.04, 0.04, 0.14, F(C.muslin)); g.line(0.06, 0.1, 0.22, 0.1, H(INK, 1, 'fine')); g.line(0.12, 0.0, 0.12, 0.2, { stroke: '#d9b27a', lw: 'obj' }); g.pop(); if (a > 10.2 && a < 12.5) for (i = 0; i < 6; i++) g.circle(x7 + 0.16 + i * 0.05, y7 + 0.14 + (a - 10.2) * 0.08 * (0.4 + XS.hash(i, 1)), 0.03 * (1 + a - 10.2) * 0.6, { fill: '#e6d3a3', stroke: INK, lw: 'hair', alpha: clamp(1 - (a - 10.2) / 2.3, 0, 1) });
    /* die Münze */
    var cx = b7[0] + 0.85, air = clamp(a / 3, 0, 1), cy = b7[1] + 0.58 + 0.62 * 4 * air * (1 - air), fl = air < 1 ? cos(a * 13) : 1, rr = 0.21; g.ellipse(cx, b7[1] + 0.34, 0.2 * (1 - 0.4 * air * (1 - air) * 4), 0.03, { fill: '#8a7a60', alpha: 0.3 }); g.ellipse(cx, cy - 0.015, rr, Math.max(0.02, rr * Math.abs(fl)), F('#8f7436')); g.ellipse(cx, cy, rr, Math.max(0.015, rr * Math.abs(fl)), F('#cfb15a', 'obj')); if (Math.abs(fl) > 0.5) { g.ellipse(cx, cy, rr * 0.84, rr * 0.84 * Math.abs(fl), H(INK, 0.7)); g.text(fl > 0 ? 'W' : 'O', cx, cy - 0.01, { size: 0.22, font: 'serif' }); }
    g.text(a > 3.2 ? 'Wilbur darf zuerst.' : 'Kopf oder Zahl?', cx, b7[1] + 0.17, { size: 0.105, fill: C.rust }); });

  /* ---------- S8: Danach ---------- */
  text('S8', ['Telegramm an den Vater:', 'vier Flüge, alle geglückt.', 'Der Telegrafist verstümmelt', 'Zeit und Namen.']);
  var b8 = B('S8');
  S.back({ name: 'S8 telegramm', z: 5 }, function (g) { var x = b8[0] + 0.14, y = b8[1] + 2.50; g.push().translate(x, y).rotate(0.02); g.rect(0.02, -0.03, 1.42, 0.66, { fill: '#8a7a60', alpha: 0.25 }); g.rect(0, 0, 1.42, 0.66, F('#f0dfa9')); g.text('WESTERN UNION', 0.71, 0.56, { size: 0.085, font: 'display' }); g.line(0.06, 0.50, 1.36, 0.50, H()); W.lines(g, ['VIER FLÜGE DONNERSTAG FRÜH', 'ALLE GEGEN 21 MEILEN WIND', 'LÄNGSTER 57 SEKUNDEN', 'OREVELLE WRIGHT'], 0.07, 0.41, 0.07, { font: 'mono', fit: 1.28 }); g.pop();
    g.text('(übersetzt; richtig: 59 s, Orville)', b8[0] + 0.14, b8[1] + 2.42, { size: 0.07, align: 'left', fill: '#7d6a58' });
    var T = [['1904–05', 'Kuhweide bei Dayton: Kreise,', 'bis 39 Minuten am Stück'], ['1906', 'Patent auf die Steuerung'], ['1908', 'Le Mans: Wilbur verblüfft', 'die Zweifler in Europa'], ['1928–48', 'Der Flyer hängt in London,', 'im Streit um die Ehre'], ['1969', 'Holz und Stoff vom Flyer', 'landen auf dem Mond']], yy = b8[1] + 2.16; g.line(b8[0] + 0.20, b8[1] + 0.18, b8[0] + 0.20, yy + 0.04, { stroke: INK, lw: 'fine' });
    T.forEach(function (q, i) { g.circle(b8[0] + 0.20, yy, 0.032, F(i === 4 ? C.rust : C.card, 'obj')); g.text(q[0], b8[0] + 0.30, yy, { size: 0.12, font: 'serif', align: 'left', fill: C.rust }); for (var j = 1; j < q.length; j++) g.text(q[j], b8[0] + 0.30, yy - 0.015 - j * 0.105, { size: 0.085, align: 'left', fit: 1.3 }); yy -= q.length > 2 ? 0.43 : 0.33; }); });
});
/* DER FLYER — Aktionen, Bildunterschriften, Anzeigeleiste und Nadeln */
XS.part('wright', function (S) {
  var W = XS.sc_wright, clamp = XS.clamp, HOME = 0;
  function others(id) { return function (S) { W.stop(S, id); }; }
  /* Kamera der Aktion: quer o, hochkant q; während der Tour bestimmt die Tour das Bild */
function cam(end, o, q) { return function (p, a) { var r = XS.rt; if (r.tourIdx >= 0) return null; return a < end ? r.actionView(o, q || o) : r.restView(); }; }
  S.action({ id: 'flug1', label: '10:35 Uhr: der erste Flug', desc: 'Orville fliegt 12 Sekunden und 36,6 Meter weit, in echter Zeit.', duration: 31, cooldown: 1, onStart: others('flug1'), camera: cam(26, [-4.5, -0.75, 6.8, 4.3], [-2.4, -0.4, 4.5, 4.3]) });
  S.action({ id: 'flug4', label: 'Mittag: 59 Sekunden', desc: 'Wilburs Flug über 260 Meter, dreifach beschleunigt.', duration: 35, cooldown: 1, onStart: others('flug4'), camera: cam(31, [-4.5, -0.75, 6.8, 4.3], [-2.4, -0.4, 4.5, 4.3]) });
  S.action({ id: 'boe', label: 'Die Böe', desc: 'Nach dem vierten Flug überschlägt der Wind die Maschine, und Daniels mit ihr.', duration: 22, cooldown: 1, onStart: others('boe'), camera: cam(20, [-2.6, -0.6, 9.2, 5.6], [-2.1, -0.3, 8.2, 5.4]) });
  S.action({ id: 'warp', label: 'Flügel verwinden', desc: 'Die Hüfte schiebt den Schlitten, die Flügelspitzen verdrehen sich, das Seitenruder schlägt mit aus.', duration: 18, cooldown: 1, onStart: others('warp'), camera: cam(16.5, W.part('VF')) });
  S.action({ id: 'takt', label: 'Motor in Zeitlupe', desc: 'Ein Zylinder im Schnitt: ansaugen, verdichten, arbeiten, ausstoßen.', duration: 27, cooldown: 1, onStart: others('takt'), camera: cam(25, W.part('S5', 0.8, 3.3)) });
  S.action({ id: 'kanal', label: 'Windkanal einschalten', desc: 'Drei Blechflügel nacheinander: Welcher trägt am besten, und ab wann reißt die Strömung ab?', duration: 28, cooldown: 1, onStart: others('kanal'), camera: cam(27, W.part('S3', 0, 3.45)) });
  S.action({ id: 'muenze', label: 'Der Münzwurf', desc: '14. Dezember: Wilbur gewinnt, und der erste Versuch endet nach 3,5 Sekunden.', duration: 15, cooldown: 1, onStart: others('muenze'), camera: cam(14, W.part('S7', 0, 3.2)) });

  function caption(S) { var P = W.st(S), a;
    if (P.f1 >= 0) { a = P.f1; return a < 2 ? 'Orville löst den Haltedraht. Der Wind bläst mit rund 10 Metern pro Sekunde von vorn.' : a < 9.2 ? 'Auf zwei kleinen Rollen über die Holzschiene. Wilbur läuft mit und stützt den Flügel.' : a < 10.8 ? 'Sie hebt ab! Daniels drückt den Auslöser.' : a < 21.2 ? 'Über Grund nur etwa 3 Meter pro Sekunde, gegenüber der Luft aber rund 13: Der Gegenwind hilft beim Tragen.' : a < 26.5 ? '12 Sekunden, 36,6 Meter. Zum ersten Mal hebt eine bemannte Maschine aus eigener Kraft ab, fliegt gesteuert und landet auf gleicher Höhe.' : 'Zurück zur Schiene. Bis zum zweiten Flug vergehen etwa 45 Minuten, zum Aufwärmen und Flicken.'; }
    if (P.f4 >= 0) { a = P.f4; return a < 6 ? 'Vierter Versuch, zwölf Uhr, Wilbur liegt im Schlitten.' : a < 12 ? 'Wieder das Auf und Ab: Das Höhenruder sitzt weit vorn und reagiert heftig.' : a < 23.5 ? 'Jetzt hat er sie im Griff. Fast gerade weiter, Meter um Meter.' : a < 26 ? 'Ein letzter Sprung, dann schießt sie nach unten.' : a < 31 ? '59 Sekunden, 260 Meter. Das Gestell des Höhenruders ist gebrochen, der Rest ist heil.' : 'Die Männer tragen die Maschine zurück zur Baracke.'; }
    if (P.boe >= 0) { a = P.boe; return a < 5.5 ? 'Nach dem vierten Flug: Alle stehen um die Maschine und reden.' : a < 10.6 ? 'Eine Böe fährt unter die Flügel! Daniels hält fest und wird mitgerissen.' : a < 16 ? 'Streben, Rippen, Kettenführungen und Motorfüße sind gebrochen. Daniels kommt mit Prellungen davon.' : 'Der Flyer fliegt nie wieder. Alles in allem war er weniger als zwei Minuten in der Luft.'; }
    if (S.actionRunning('warp')) { a = S.actionTime('warp'); return a < 2.5 ? 'Von vorn gesehen: Der Pilot liegt in einem Schlitten, der seitlich gleitet.' : a < 9 ? 'Hüfte nach links: Rechts senkt sich die Hinterkante, diese Seite trägt mehr und steigt. Das Seitenruder lenkt mit.' : a < 14.5 ? 'Und umgekehrt. Moderne Flugzeuge machen dasselbe mit Querrudern.' : 'Genau diese Kopplung schützt das Patent von 1906.'; }
    if (S.actionRunning('takt')) { var st = Math.floor((((P.th % (4 * Math.PI)) + 4 * Math.PI) % (4 * Math.PI)) / Math.PI); return ['Ansaugen: Der Unterdruck zieht das Einlassventil von selbst auf. Luft und Benzindampf strömen ein.', 'Verdichten: Beide Ventile sind zu, der Kolben drückt das Gemisch zusammen.', 'Arbeiten: Zwei Kontakte trennen sich, ein Funke springt über, der Druck schiebt den Kolben zur Kurbel.', 'Ausstoßen: Die Nocke öffnet das Auslassventil. Das Abgas pufft ohne Auspuff ins Freie.'][st]; }
    if (S.actionRunning('kanal')) { a = S.actionTime('kanal'); return a < 9 ? 'Modell 1, stark gewölbt: ordentlicher Auftrieb, aber viel Widerstand.' : a < 18 ? 'Modell 2, flacher gewölbt: Schon besser. Über etwa 13 Grad reißt die Strömung ab.' : 'Modell 3, gleiche Wölbung, aber lang und schmal: Es trägt am besten. So sehen die Flügel ab 1902 aus.'; }
    if (S.actionRunning('muenze')) { a = S.actionTime('muenze'); return a < 3.2 ? 'Die Münze fliegt …' : a < 5 ? 'Wilbur gewinnt.' : a < 8 ? 'Die Schiene liegt am Hang. Nach gut zehn Metern hebt die Maschine ab …' : a < 10.4 ? '… steigt zu steil, verliert Fahrt und sackt durch.' : 'Schaden gering. Drei Tage später ist sie geflickt, und Orville ist an der Reihe.'; }
    return ''; }
  function de(n, d) { return n.toFixed(d).replace('.', ','); }
  S.overlay({ name: 'anzeige' }, function (c, WW, HH, S) { var box = null; XS.rt.hudBox = null;
    if (tourOn() || !S.actions.some(function (a) { return a.running; })) return; var P = W.st(S), cap = caption(S), i, x, w, mono = XS.fonts.mono, sm = WW < 760 || HH <= 500, y = sm ? XS.rt.hudTop : HH - XS.rt.hudBottom - 26, fs = WW < 1250 ? 11 : 12.5, parts = [S.actionRunning('takt') ? 'ZEITLUPE' : S.actionRunning('kanal') ? 'WINDKANAL 1901' : S.actionRunning('muenze') ? '14. DEZEMBER' : P.mode, 'Strecke ' + de(P.dist, P.dist < 100 ? 1 : 0) + ' m', 'Flugzeit ' + de(P.time, P.time % 1 ? 1 : 0) + ' s', 'Höhe ' + de(P.alt, 1) + ' m', 'Motor ' + (P.mot ? '≈ 1000' : '0') + ' U/min', 'Propeller ' + (P.mot ? '≈ 350' : '0') + ' U/min', 'Gegenwind ≈ 10 m/s'];
    var q;
    if (S.actionRunning('takt')) parts = [parts[0], 'Takt ' + (1 + Math.floor((((P.th % (4 * Math.PI)) + 4 * Math.PI) % (4 * Math.PI)) / Math.PI)) + ' von 4', 'in echt ≈ 8 Zündungen je Zylinder pro Sekunde'];
    else if (S.actionRunning('kanal')) { q = W.kanal(); parts = [parts[0], 'Anstellwinkel ' + de(q.al, 0) + '°', 'Auftrieb ' + de(q.cl, 2)]; }
    else if (S.actionRunning('muenze')) parts = ['14. DEZEMBER 1903', 'Strecke 32 m', 'Zeit 3,5 s'];
    else if (S.actionRunning('warp')) parts = [parts[0], P.warp > 0.05 ? 'Hüfte links' : P.warp < -0.05 ? 'Hüfte rechts' : 'Hüfte in der Mitte', 'Seitenruder gekoppelt'];
    else if (P.boe >= 0) parts = [parts[0], '17. Dezember, kurz nach zwölf', 'Motor aus'];
    var small = !sm && WW < 1100; if (small) parts = parts.slice(0, 5); if (sm) parts = parts.slice(0, 3);
    c.save(); c.textBaseline = 'middle'; c.font = '500 ' + fs + 'px ' + mono; var ws = parts.map(function (p) { return c.measureText(p).width; }), gap = WW < 1250 ? 14 : 20, tot = gap * parts.length; ws.forEach(function (q) { tot += q; });
    x = Math.max(sm ? 10 : 6, (WW - tot) / 2); box = [x, y, x + tot, y + 26]; 
    c.textAlign = 'left'; c.fillStyle = 'rgba(58,42,32,0.9)'; c.beginPath(); if (c.roundRect) c.roundRect(x, y, tot, 26, 6); else c.rect(x, y, tot, 26); c.fill(); var mid = x + tot / 2; x += gap / 2;
    for (i = 0; i < parts.length; i++) { c.fillStyle = i ? '#f4efe2' : '#f0c060'; c.fillText(parts[i], x, y + 13.5); x += ws[i] + gap; if (i < parts.length - 1) { c.fillStyle = 'rgba(244,239,226,0.3)'; c.fillRect(x - gap / 2 - 0.5, y + 7, 1, 12); } }
    if (cap && !tourOn()) { c.font = (sm ? 15 : 17) + 'px ' + XS.fonts.serif; var words = cap.split(' '), lines = [''], maxW = Math.min(WW - 40, 760); words.forEach(function (wd) { var l = lines[lines.length - 1], n = l ? l + ' ' + wd : wd; if (c.measureText(n).width > maxW - 28 && l) lines.push(wd); else lines[lines.length - 1] = n; });
      w = 0; lines.forEach(function (l) { w = Math.max(w, c.measureText(l).width); }); w += 30; var lh = sm ? 19 : 22, h = lines.length * lh + 12, y0 = sm ? y + 33 : y - 8 - h; mid = clamp(mid, w / 2 + 8, WW - w / 2 - 8); c.fillStyle = 'rgba(247,241,224,0.96)'; c.strokeStyle = 'rgba(58,42,32,0.7)'; c.lineWidth = 1; c.beginPath(); if (c.roundRect) c.roundRect(mid - w / 2, y0, w, h, 6); else c.rect(mid - w / 2, y0, w, h); c.fill(); c.stroke(); c.fillStyle = '#3a2a20'; c.textAlign = 'center'; lines.forEach(function (l, i) { c.fillText(l, mid, y0 + 6 + lh * (i + 0.5)); }); box = [Math.min(box[0], mid - w / 2), Math.min(box[1], y0), Math.max(box[2], mid + w / 2), Math.max(box[3], y0 + h)]; }
    XS.rt.hudBox = box; c.restore(); });
  function tourOn() { return XS.rt && XS.rt.tourIdx >= 0; } function rtCard() { var v = document.getElementById('xs-viewer'); return v && v.classList.contains('xs-hascard'); }

  /* ---------------- Nadeln ---------------- */
  function fly(x, y, title, text, stats, minPx, pr) { var o = { x: x, y: y, title: title, text: text, at: function () { var w = [0, 0]; W.frame.toWorld(x, y, w); return w; } }; if (stats) o.stats = stats; if (minPx) o.minPx = minPx; if (pr) o.priority = pr; S.hotspot(o); }
  function pin(x, y, title, text, stats, minPx, pr) { var o = { x: x, y: y, title: title, text: text }; if (stats) o.stats = stats; if (minPx) o.minPx = minPx; if (pr) o.priority = pr; S.hotspot(o); }
  function gr(p, y, title, text, stats, minPx, pr) { var o = { x: p, y: y, title: title, text: text, at: function () { var P = W.st(S); return P.boe >= 0 || p + P.d > W.X1 ? [999, 999] : [p + P.d, y]; } }; if (stats) o.stats = stats; if (minPx) o.minPx = minPx; if (pr) o.priority = pr; S.hotspot(o); }
  var M = 125, D = 190;
  fly(0.95, 2.62, 'Der Flyer von 1903', 'Ein Doppeldecker mit dem Höhenruder vorn und zwei Schubpropellern hinten. Gebaut 1903 im Fahrradladen in Dayton, zusammengesetzt am Strand. Er flog nur an einem einzigen Tag.', [['Spannweite', '12,29 m'], ['Länge', '6,40 m'], ['Leergewicht', '274 kg'], ['Flügelfläche', '47,4 m²']], 0, 10);
  fly(-2.0, 1.62, 'Höhenruder vorn', 'Die Brüder setzten es nach vorn, weil es dort beim Durchsacken wie ein Puffer wirkt. Es ist aber fast in der Mitte gelagert und schlägt zu leicht aus. Daher die Wellenlinie der ersten Flüge.', [['Fläche', '4,5 m²']], 0, 8);
  fly(3.8, 1.5, 'Seitenruder', 'Zwei stehende Flächen. Sie sind mit der Verwindung verdrahtet und gleichen aus, dass der stärker tragende Flügel auch stärker bremst. Sonst würde die Nase in die falsche Richtung schwenken.', [['Fläche', '1,9 m²']], 0, 8);
  fly(0.62, 2.44, 'Gewölbtes Profil', 'Die Wölbung beträgt ein Zwanzigstel der Flügeltiefe, das Ergebnis der Messungen im Windkanal. Otto Lilienthal und andere bevorzugten stärkere Wölbungen.', [['Tiefe', '1,98 m'], ['Einstellwinkel', '3° 25′']], 0, 7);
  fly(1.42, 2.40, 'Holme und Rippen', 'Gerade Teile wie die Holme sind aus Fichte, gebogene wie die Rippen aus Esche. Eine Rippe besteht aus zwei dünnen Leisten mit Klötzchen dazwischen: leicht und biegsam genug zum Verwinden.', null, M);
  fly(1.7, 0.43, 'Baumwollstoff', 'Bespannt ist der Flyer mit ungebleichtem Musselin der Marke „Pride of the West“, der sonst zu Wäsche verarbeitet wurde. Er ist nicht lackiert.', null, M);
  fly(1.0, 1.72, 'Streben und Spanndraht', 'Streben und gekreuzte Drähte bilden ein Fachwerk wie bei einer Brücke. Die Hinterkante der äußeren Felder bleibt beweglich, damit sich die Flügel verdrehen lassen.', null, 0, 5);
  fly(0.05, 0.86, 'Der Pilot liegt', 'Auf dem Bauch bietet er dem Wind weniger Fläche. Die linke Hand bewegt das Höhenruder, die Hüfte den Schlitten. Im ganzen Flugzeug gibt es weder Sitz noch Gurt.', null, 0, 9);
  fly(0.80, 0.50, 'Hüftschlitten', 'Ein Holzrahmen, der seitlich gleitet. Von ihm gehen Drähte zu den Flügelspitzen und zum Seitenruder.', null, M);
  fly(1.0, 1.0, 'Der Motor', 'Vier Zylinder, wassergekühlt, rechts der Mitte montiert. Kalt leistet er fast 16 PS, warm nur noch 12. Zum Ausgleich seines Gewichts ist der rechte Flügel 10 cm länger.', [['Leistung', '12 PS (9 kW)'], ['Hubraum', '3,3 Liter']], 0, 8);
  fly(0.195, 1.55, 'Kühler', 'Flache Blechrohre an der Strebe. Warmes Wasser steigt auf, kühles sinkt ab: Der Kreislauf braucht keine Pumpe.', null, M);
  fly(0.14, 2.17, 'Benzintank', 'Gut ein Liter Benzin läuft durch sein eigenes Gewicht zum Motor. Der Hahn stammt von einer Gaslampe.', [['Inhalt', '0,4 Gallonen (1,5 l)']], M);
  fly(-0.055, 1.18, 'Bordinstrumente', 'Windmesser, Stoppuhr und Umdrehungszähler. Mit einem Hebel stoppte der Pilot alle zugleich und hatte so für jeden Flug echte Messwerte.', null, M);
  fly(2.36, 2.3, 'Schubpropeller', 'Zwei gegenläufige Propeller aus verleimter Fichte, mit Beil und Ziehmesser geschnitzt. Sie sitzen hinten, damit ihr Luftstrahl den Flügel nicht stört.', [['Durchmesser', '2,59 m'], ['Drehzahl', 'rund 350 U/min']], 0, 7);
  fly(2.06, 1.05, 'Kette wie am Fahrrad', 'Der Antrieb ist Fahrradtechnik im Großformat: Rollenkette, 8 zu 23 Zähne. Stahlrohre führen die Kette, damit sie nicht schlägt.', null, M);
  fly(1.9, 1.39, 'Die gebrochene Welle', 'Im November brachen die hohlen Propellerwellen. Orville fuhr heim nach Dayton und kam am 11. Dezember mit neuen aus massivem Federstahl zurück.', null, D);
  fly(-0.9, 0.06, 'Kufen statt Räder', 'Im weichen Sand würden Räder einsinken. Der Flyer landet auf zwei Holzkufen.', null, 0, 4);
  fly(1.3, 1.25, 'Nachgerechnet', 'Mit Pilot wiegt die Maschine rund 340 kg. Bei 13,9 m/s gegenüber der Luft, 47,4 m² Fläche und kalter, dichter Luft (1,28 kg/m³) muss der Auftriebsbeiwert etwa 0,57 sein. Das schafft ein so gewölbter Flügel bei wenigen Grad Anstellwinkel, viel Reserve bleibt nicht.', [['Formel', 'A = ½ ρ v² S c_A'], ['c_A', '≈ 0,57']], D);
  gr(-3.0, 0.14, 'Die Startschiene', 'Gut 18 Meter Kantholz mit Metallband. Die Brüder nannten sie scherzhaft „Junction Railroad“, nach einer Eisenbahngesellschaft. Der Flyer rollt darauf mit umgebauten Fahrradnaben.', [['Länge', '18,3 m']], 0, 7);
  gr(-3.5, 1.5, 'Das Foto', 'Orville stellte seine Plattenkamera auf und gab Daniels den Auslöser in die Hand. Die Aufnahme zeigt genau den Moment des Abhebens, mit Wilbur im Lauf neben dem Flügel.', null, 0, 8);
  gr(5.1, 2.02, 'Fünf Zeugen', 'Drei Männer der Seenotrettungsstation, ein Mann aus Manteo und ein Junge aus Nags Head. Die Station half den Brüdern seit Jahren.', null, 0, 6);
  gr(8.6, 1.25, 'Wohnen am Strand', 'Baracken aus rohen Brettern: Küche, Werkstatt und Hangar. Geschlafen wurde oben in den Dachsparren. Die Einrichtung ist hier frei ergänzt.', null, 0, 6);
  gr(11.4, 1.3, 'Werkbank', 'Hier wurden gerissene Rippen, verbogene Beschläge und das Höhenruder repariert, oft bei Frost.', null, M);
  pin(-3.9, 1.6, 'Big Kill Devil Hill', 'Die große Wanderdüne, damals rund 30 Meter hoch. Von hier starteten die Gleiter. Für den Flug am 17. Dezember wählten die Brüder bewusst ebenen Boden: Niemand sollte sagen können, sie seien nur bergab gesegelt.', null, 0, 5);
  pin(-4.1, -0.3, 'Warum gerade hier?', 'Wilbur suchte einen Ort mit stetigem Wind, weichem Sand und ohne Bäume. Das Wetteramt schickte Tabellen, der Wetterposten in Kitty Hawk antwortete freundlich. Von Dayton war es trotzdem eine tagelange Reise.', null, 0, 5);
  pin(8.3, 4.35, 'Verwinden', 'Querruder gab es noch nicht. Stattdessen verdreht der Pilot den ganzen Flügel. Damit das geht, sind nur die vorderen Streben starr verspannt.', null, 0, 6);
  pin(10.5, 3.3, 'Zwei gegen eins', 'Würden beide Propeller gleich herum drehen, zöge ihr Drehmoment die Maschine zur Seite. Eine zur Acht gekreuzte Kette löst das ganz einfach.', null, 0, 6);
  pin(13.2, 3.6, 'Kürzer als ein A380 breit', 'Der ganze erste Flug hätte unter die Flügel eines Airbus A380 gepasst, mehr als zweimal hintereinander.', [['Flug 1', '36,6 m in 12 s'], ['Flug 4', '260 m in 59 s']], 0, 6);
  pin(-2.2, -4.35, 'Die Drachenprobe', 'Noch 1899 baute Wilbur einen Doppeldecker-Drachen mit etwa 1,5 m Spannweite und vier Leinen. Er ließ sich tatsächlich durch Verwinden nach links und rechts lenken.', null, 0, 5);
  pin(-3.0, -2.95, 'Wright Cycle Company', 'Seit 1892 verkauften, reparierten und bauten die Brüder Fahrräder. Das Geschäft bezahlte die Versuche. Staatliches Geld bekamen sie nicht.', null, 0, 5);
  pin(0.05, -4.3, 'Der falsche Faktor', 'Alle rechneten mit dem Druckbeiwert von John Smeaton aus dem 18. Jahrhundert: 0,005. Die Brüder fanden, dass rund 0,0033 richtig ist. Ihr Flügel war also nicht schlecht, die Rechnung war es.', [['Smeaton', '0,005'], ['Wright', '≈ 0,0033']], 0, 6);
  pin(3.0, -2.5, 'Messen statt glauben', 'Die Waagen aus Fahrradspeichen und Sägeblättern verglichen den Auftrieb des Modells direkt mit dem Widerstand einer Bezugsplatte. So fiel die unsichere Windgeschwindigkeit aus der Rechnung heraus.', null, 0, 6);
  pin(5.15, -2.35, 'Das Ruder lernt sich zu bewegen', 'Anfangs war das Seitenruder starr, und der Gleiter bohrte sich manchmal seitlich in den Sand. Orville schlug vor, es beweglich zu machen, Wilbur koppelte es mit der Verwindung.', null, 0, 6);
  pin(7.95, -3.3, 'Leicht genug', 'Gefordert waren 8 PS bei höchstens 90 kg. Das Kurbelgehäuse wurde bei Buckeye Iron & Brass in Dayton aus einer Aluminium-Kupfer-Legierung gegossen, damals sehr ungewöhnlich.', [['Bohrung × Hub', '10,2 × 10,2 cm']], 0, 6);
  pin(9.7, -3.2, 'Zwei Drittel Wirkungsgrad', 'Die Propeller setzen rund 66 Prozent der Motorleistung in Schub um. Bei 12 PS zählt jedes Prozent. Beim Streit darüber tauschten die Brüder so oft ihre Meinung, dass am Ende jeder die Position des anderen vertrat.', null, 0, 6);
  pin(11.5, -2.45, 'Die Konkurrenz', 'Neun Tage vor dem Erfolg, am 8. Dezember 1903, stürzte Samuel Langleys Maschine zum zweiten Mal in den Potomac. Sie hatte einen viermal so starken Motor und Geld vom Kriegsministerium, aber keine brauchbare Steuerung.', null, 0, 6);
  pin(13.2, -4.6, 'Bis zum Mond', 'Neil Armstrong nahm 1969 ein Stück vom linken Propeller und ein Stück Bespannung in der Landefähre mit. Zwischen beiden Flügen liegen nicht einmal 66 Jahre.', null, 0, 6);
});
