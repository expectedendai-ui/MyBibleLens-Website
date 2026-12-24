/* The wall of boards: twenty-four of them, to touch. One wall glides sideways; each board shows one Canvas tool.
   Computer: point at a board and it comes forward. Phone: one board at a time shows itself, then "Try it" hands it over.
   Built with the pieces of mbl-live.js (window.MBLKit). Verses: KJV. */
(function () {
  "use strict";
  var K = window.MBLKit, sec = document.getElementById("wall"); if (!K || !sec) return;
  var $ = function (s, r) { return (r || sec).querySelector(s); }, el = K.el, calm = K.calm, STOP = {};
  var view = $(".wall-view"), how = $(".wall-how"), panel = $(".wall-panel"), pauseBtn = $(".wall-pause"), tryBtn = $(".wall-try");
  var ROSE = ["", "pixel", ["#fdf6f4", "#f6c3d3", "#ee9fb9", "#d4af37"]], phone, boards = [], arcs = [], seen = false, paused = calm, active = null, off = 0, aim = null, cw, ch, gap, now = 0, touched = false, raf = 0, last = 0;

  /* ===== What every board can do ===== */
  function card(b, ref, x, y, w, rot) { return put(b, "lv-card", K.cardHtml(ref), x, y, rot, w); }
  function put(b, cls, html, x, y, rot, w) {
    var e = el("div", "lv-item"), i = el("div", cls + " lv-drop", html), it = { e: e, i: i, x: x, y: y }; if (w) i.style.width = w + "px"; e.style.setProperty("--rot", (rot || 0) + "deg");
    if (b.quiet) i.classList.add("on"); e.append(i); at(it, x, y); b.layer.append(e); b.items.push(it); if (!b.quiet) requestAnimationFrame(function () { requestAnimationFrame(function () { i.classList.add("on"); }); }); return it;
  }
  function stk(b, name, x, y, w, rot) { return put(b, "lv-stk", '<img src="' + K.STK + name + '.webp" alt="" draggable="false">', x, y, rot, w); }
  function at(it, x, y) { it.x = x; it.y = y; it.e.style.left = x + "px"; it.e.style.top = y + "px"; }
  function spot(b, e) { var r = b.world.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * b.W, (e.clientY - r.top) / r.height * b.H]; }
  function inside(b, p) { return [Math.max(20, Math.min(b.W - 20, p[0])), Math.max(40, Math.min(b.H - 84, p[1]))]; }
  function thread(b, a, c, color) { var p = K.line(b.sv, color || "#b6751d"); K.curve(p, a.x, a.y, c.x, c.y); requestAnimationFrame(function () { requestAnimationFrame(function () { p.classList.add("on"); }); }); return p; }
  function later(b, ms, f) { var g = b.gen; setTimeout(function () { if (b.gen === g) f(); }, ms); }
  /* Press and move: start(point, event) returns what follows the finger. Only a board that came forward listens. */
  function press(b, node, start) {
    node.addEventListener("pointerdown", function (e) {
      if (active !== b || e.button) return; var mv = start(spot(b, e), e); if (!mv) return; e.preventDefault(); node.setPointerCapture(e.pointerId);
      function go(m) { mv(inside(b, spot(b, m))); } function up() { node.removeEventListener("pointermove", go); node.removeEventListener("pointerup", up); node.removeEventListener("pointercancel", up); if (mv.end) mv.end(); }
      node.addEventListener("pointermove", go); node.addEventListener("pointerup", up); node.addEventListener("pointercancel", up);
    });
  }
  function drag(b, it) { it.e.classList.add("wb-grab"); press(b, it.e, function (p, e) { e.stopPropagation(); it.e.style.zIndex = ++b.z; var dx = it.x - p[0], dy = it.y - p[1]; return function (q) { at(it, q[0] + dx, q[1] + dy); }; }); return it; }
  /* Ink sits under the cards, like in the app. */
  function ink(b, neon) {
    var c = b.ink.getContext("2d"); b.lines = [];
    function trace(l) { c.beginPath(); l.pts.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1]); }); c.stroke(); }
    function draw() {
      c.clearRect(0, 0, b.W, b.H); c.lineCap = c.lineJoin = "round";
      b.lines.forEach(function (l) {
        c.strokeStyle = l.color; c.lineWidth = neon === "wide" ? 30 : neon ? 7 : 3.4; if (neon === "wide") return trace(l); if (neon) { c.shadowColor = l.color; c.shadowBlur = 34; } trace(l);
        if (neon) { c.shadowBlur = 0; c.strokeStyle = "rgba(255,250,240,.85)"; c.lineWidth = 2; trace(l); }
      });
    }
    b.stroke = function (p) {
      var l = { color: b.color, pts: [p, p] }; b.lines.push(l); if (b.lines.length > 12) b.lines.shift(); draw();
      var f = function (q) { l.pts.push(q); draw(); }; f.end = function () { b.done(); }; return f;
    };
  }
  function wipe(b) { b.lines = []; b.ink.getContext("2d").clearRect(0, 0, b.W, b.H); }
  function loop(x, y, rx, ry, turn) { var a = []; for (var i = 0; i <= 60; i++) { var t = -2 + i / 60 * 6.2832 * (turn || 1.03); a.push([x + Math.cos(t) * rx * (1 + 0.02 * Math.sin(t * 3)), y + Math.sin(t) * ry]); } return a; }

  /* ===== The tools. m: a phone-shaped board. Six a row: the two middle rows, then the top row, then the bottom row ===== */
  var C = { rose: "#e0417f", gold: "#d99a1c", leaf: "#3f8f4a", plum: "#7b3fb0", ember: "#c4432b", brown: "#6b3f1d" };
  function dots(list) { return list.map(function (k) { return { dot: C[k], label: k, run: function (b) { b.color = C[k]; } }; }); }
  function word(w, s) { return { label: w, run: function (b) { var n = b.count++, p = b.m ? [[90, 90], [245, 150], [100, 235], [240, 285], [165, 175]] : [[95, 70], [385, 80], [110, 185], [375, 190], [240, 125]], q = p[n % 5]; drag(b, put(b, "lv-note lv-note--" + s, w, q[0], q[1], [-4, 3, 5, -3, 2][n % 5])); while (b.items.length > 9) b.items.splice(1, 1)[0].e.remove(); b.done(); } }; }
  var TOOLS = [
    { name: "Neon", say: "Draw a glowing ring around the verse.", scene: ROSE, who: ["Naomi", "#C2416B"], hold: 1, chips: dots(["rose", "gold", "leaf", "plum"]), clear: 1,
      make: function (b) { b.color = C.rose; ink(b, true); card(b, "Psalms 23:1", b.m ? 170 : 245, b.m ? 170 : 122, 210, -1); stk(b, "3d/03-lamb", b.m ? 275 : 415, b.m ? 285 : 190, 74, 5); },
      show: async function (b, h) { await h.draw(loop(b.m ? 170 : 245, b.m ? 170 : 122, 142, 64)); } },
    { name: "Connect", say: "Tap one card, then another, and a thread joins them.", scene: ["", "glass", ["#8b5a86", "#c9a23c", "#e8d08a", "#a8668f"]], who: ["Ruth", "#8a4b12"], thread: "#fff0b8",
      make: function (b) {
        var P = b.m ? [[100, 85], [235, 170], [105, 260], [240, 325]] : [[115, 70], [365, 75], [120, 195], [360, 200]], pick = null; b.links = {};
        ["John 8:12", "Matthew 5:14", "Psalms 119:105", "Isaiah 60:1"].forEach(function (r, i) {
          var it = put(b, "lv-card wb-ref", "<b>" + r + "</b>", P[i][0], P[i][1], [-2, 2, 1, -2][i]); it.e.classList.add("wb-tap"); it.key = i;
          b.touch[i] = function () {
            if (!pick) { pick = it; it.i.classList.add("wb-pick"); return; }
            pick.i.classList.remove("wb-pick"); var id = [pick.key, it.key].sort().join(); if (pick !== it && !b.links[id]) { b.links[id] = 1; thread(b, pick, it, "#ffe07a"); b.done(); } pick = null;
          };
          it.e.addEventListener("click", function () { if (active === b) b.touch[i](); });
        });
      },
      show: async function (b, h) { for (var p of [[0, 1], [1, 2], [2, 3]]) { await h.tapItem(p[0]); await h.tapItem(p[1]); await h.sleep(400); } } },
    { name: "Stickers", say: "Tap a sticker, then drag it anywhere.", scene: ["", "mesh", ["#f0c850", "#f6dcc0", "#f4c6d0"]], who: ["Sofia", "#7A3E6D"],
      chips: ["pixel/07-lion", "3d/06-dove", "3d/92-love", "3d/125-jeweled-crown", "pixel/104-open-bible"].map(function (s) { return { img: s, label: s.replace(/^.*\d-/, "").replace(/-/g, " ") + " sticker", run: function (b) { var n = b.count++, p = b.m ? [[90, 100], [250, 120], [95, 275], [255, 265], [170, 85]] : [[90, 75], [395, 80], [95, 185], [390, 180], [240, 55]], q = p[n % 5]; b.last = drag(b, stk(b, s, q[0], q[1], 82, [-6, 5, 4, -5, 0][n % 5])); while (b.items.length > 9) b.items.splice(1, 1)[0].e.remove(); b.done(); } }; }),
      make: function (b) { drag(b, card(b, "Psalms 118:24", b.m ? 170 : 240, b.m ? 190 : 125, 190, 1)); },
      show: async function (b, h) { await h.tapChip(0); await h.tapChip(1); await h.tapChip(2); await h.drag(b.last, b.last.x + (b.m ? 60 : 80), b.last.y + 8); } },
    { name: "Quiz card", say: "Which word is missing?", scene: ["", "pixel", ["#5d8f4a", "#7db35f", "#8a6443", "#79bfe0"]], who: ["Grace", "#C2416B"],
      chips: ["path", "door", "road"].map(function (w) { return { label: w, run: function (b) { if (b.right) return; var ok = w === "path"; b.chip(w).classList.add(ok ? "yes" : "no"); if (ok) { b.right = 1; b.blank.textContent = w; b.blank.className = "ok"; b.done("That is the word!"); } else b.tell("Not that one. Try again."); } }; }),
      make: function (b) { b.right = 0; var it = put(b, "lv-card wb-quiz", '<b>Psalms 119:105 · KJV</b><p>Thy word is a lamp unto my feet, and a light unto my <u></u>.</p>', b.m ? 170 : 240, b.m ? 170 : 115, -1, b.m ? 250 : 280); b.blank = $("u", it.i); },
      show: async function (b, h) { await h.tapChip(1); await h.sleep(500); await h.tapChip(0); } },
    { name: "Backgrounds", say: "Tap a place to study in.", scene: null, who: ["Eden", "#8a4b12"],
      chips: ["Golden dawn", "Night sky", "Still waters", "Pixel blocks", "Desert dunes"].map(function (s) { return { scene: s, label: s, run: function (b) { b.bg.set(s); b.done(); } }; }),
      make: function (b) { b.bg.set("Golden dawn"); card(b, "Isaiah 26:3", b.m ? 170 : 215, b.m ? 165 : 115, 225, -1); stk(b, "3d/06-dove", b.m ? 270 : 405, b.m ? 285 : 95, 76, 4); },
      show: async function (b, h) { for (var i of [1, 2, 4]) { await h.tapChip(i); await h.sleep(1100); } } },
    { name: "Lasso", say: "Circle a few pieces, then move them together.", scene: ["", "linen", ["#f3eadb", "#c9a46a"]], who: ["Hannah", "#C2416B"], hold: 1,
      make: function (b) {
        var a = put(b, "lv-card wb-ref", "<b>John 15:12</b>", b.m ? 95 : 105, b.m ? 95 : 75, -3), c = put(b, "lv-note", "Love", b.m ? 215 : 215, b.m ? 110 : 85, 4), d = stk(b, "3d/92-love", b.m ? 140 : 150, b.m ? 185 : 165, 66, 0), x = put(b, "lv-card wb-ref", "<b>1 John 4:19</b>", b.m ? 235 : 385, b.m ? 305 : 190, 2), g = null, c2 = b.ink.getContext("2d"); b.group = [a, c, d];
        function choose(l) { g = l; b.items.forEach(function (i) { i.i.classList.toggle("wb-pick", l.indexOf(i) > -1); }); }
        function hit(p) { return g && g.some(function (i) { return Math.abs(i.x - p[0]) < 62 && Math.abs(i.y - p[1]) < 42; }); }
        b.stroke = function (p) {
          var f, pts = [p], from = p;
          if (hit(p)) { f = function (q) { var dx = q[0] - from[0], dy = q[1] - from[1]; from = q; g.forEach(function (i) { at(i, i.x + dx, i.y + dy); }); }; f.end = function () { b.done(); }; return f; }
          choose([]); wipe(b);
          f = function (q) { pts.push(q); wipe(b); c2.beginPath(); pts.forEach(function (o, i) { c2[i ? "lineTo" : "moveTo"](o[0], o[1]); }); c2.setLineDash([7, 6]); c2.lineWidth = 2.6; c2.strokeStyle = "#8a4b12"; c2.stroke(); c2.fillStyle = "rgba(212,146,31,.12)"; c2.fill(); };
          f.end = function () { var path = new Path2D(); pts.forEach(function (o, i) { path[i ? "lineTo" : "moveTo"](o[0], o[1]); }); path.closePath(); c2.save(); c2.setTransform(1, 0, 0, 1, 0, 0); var l = b.items.filter(function (i) { return c2.isPointInPath(path, i.x, i.y); }); c2.restore(); choose(l); wipe(b); b.tell(l.length ? "Now drag them together." : "Circle a few pieces."); };
          return f;
        };
        if (b.m) x.e.style.zIndex = 1;
      },
      show: async function (b, h) { await h.draw(loop(b.m ? 150 : 158, b.m ? 130 : 112, b.m ? 135 : 135, b.m ? 100 : 88)); await h.sleep(500); var g = b.group[1]; await h.draw(h.line([g.x, g.y], [g.x + (b.m ? 25 : 95), g.y + (b.m ? 85 : 25)])); } },
    { name: "Notes", say: "Tap a word and it becomes a note.", scene: ["", "dawn", ["#f4c6d0", "#f0a07a", "#fff0e0"]], who: ["Abigail", "#7A3E6D"], chips: [word("Grace", 0), word("Hope", 1), word("Peace", 2), word("Love", 1), word("Joy", 0)],
      make: function (b) { drag(b, card(b, "Romans 15:13", b.m ? 170 : 240, b.m ? 185 : 122, b.m ? 200 : 180, 0)).i.style.fontSize = "11.5px"; },
      show: async function (b, h) { await h.tapChip(0); await h.tapChip(1); await h.tapChip(4); await h.tapChip(2); } },
    { name: "Spotlight", say: "Move the light to the verse you are teaching.", scene: ["", "marble", ["#fbf6f2", "#d4af37"]], who: ["Lydia", "#d4801f"], hold: 1, shade: 1,
      make: function (b) {
        card(b, "Psalms 27:1", b.m ? 140 : 135, b.m ? 110 : 110, 200, -2).i.style.fontSize = "12.5px"; card(b, "Psalms 56:3", b.m ? 205 : 355, b.m ? 275 : 150, 190, 2);
        b.light = function (p) { b.shade.style.setProperty("--sx", p[0] + "px"); b.shade.style.setProperty("--sy", p[1] + "px"); }; b.light(b.m ? [140, 110] : [135, 110]);
        b.stroke = function (p) { b.light(p); var f = function (q) { b.light(q); }; f.end = function () { b.done(); }; return f; };
      },
      show: async function (b, h) { await h.draw(h.line(b.m ? [140, 110] : [135, 110], b.m ? [205, 275] : [355, 150], 60)); await h.sleep(1300); await h.draw(h.line(b.m ? [205, 275] : [355, 150], b.m ? [140, 110] : [135, 110], 60)); } },
    { name: "Pencil", say: "Underline it, circle it, or draw a heart.", scene: ["", "pixel", ["#fbf7ee", "#ece4d2", "#d9cdb4", "#c9962f"]], who: ["Miriam", "#C2416B"], hold: 1, chips: dots(["brown", "ember", "leaf"]), clear: 1,
      make: function (b) { b.color = C.brown; ink(b); card(b, "1 John 4:19", b.m ? 165 : 190, b.m ? 135 : 100, 210, -1); },
      show: async function (b, h) { var x = b.m ? 165 : 190, y = b.m ? 185 : 146; await h.draw(h.line([x - 98, y], [x + 100, y - 3], 30)); b.color = C.ember; var a = [], hx = b.m ? 170 : 385, hy = b.m ? 265 : 120; for (var i = 0; i <= 50; i++) { var t = i / 50 * 6.2832; a.push([hx + 2.6 * 16 * Math.pow(Math.sin(t), 3), hy - 2.6 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]); } await h.draw(a); } },
    { name: "Effects", say: "Tap one and it drifts behind your notes.", scene: ["", "stars", ["#2a1420", "#f4c6d0"]], who: ["Esther", "#d4801f"],
      chips: [["Lanterns", "lanterns"], ["Petals", "petals"], ["Fireflies", "fireflies"], ["Rain", "rain"], ["Snow", "snow"]].map(function (a) { return { label: a[0], run: function (b) { b.wind.set(a[1]); b.done(); } }; }),
      make: function (b) { b.wind.set("lanterns"); card(b, "Psalms 119:105", b.m ? 170 : 200, b.m ? 165 : 115, 215, -1); stk(b, "3d/75-lamp", b.m ? 265 : 400, b.m ? 285 : 110, 78, 3); },
      show: async function (b, h) { for (var i of [1, 2, 4, 0]) { await h.tapChip(i); await h.sleep(1500); } } },
    { name: "Paths", say: "Press Play and fly from verse to verse.", scene: ["", "dunes", ["#e8b98a", "#c98a5a", "#a5683e", "#7a4526"]], who: ["Deborah", "#C2416B"],
      chips: [{ label: "▶ Play path", run: function (b) { if (b.fly) return; b.fly = 1; [0, 1, 2].forEach(function (i) { later(b, i * 1900, function () { b.cam(b.items[i], 1.75); }); }); later(b, 5700, function () { b.cam(); b.fly = 0; b.done(); }); } }],
      make: function (b) { b.fly = 0; b.cam(); var P = b.m ? [[110, 85], [225, 185], [115, 285]] : [[105, 75], [245, 175], [385, 80]]; ["Psalms 23:1", "John 10:11", "John 10:27"].forEach(function (r, i) { card(b, r, P[i][0], P[i][1], 165, [-2, 1, 2][i]).i.append(el("span", "wb-num", i + 1)); b.items[i].i.style.fontSize = "11.5px"; }); thread(b, b.items[0], b.items[1], "#fff0b8"); thread(b, b.items[1], b.items[2], "#fff0b8"); },
      show: async function (b, h) { await h.tapChip(0); await h.sleep(6300); } },
    { name: "Layouts", say: "Tap a Sacred Layout and your cards find their places.", scene: ["", "mesh", ["#6d3b5c", "#b8648a", "#e8b872"]], who: ["Joanna", "#8a4b12"],
      chips: [["Verse Web", [[0.5, 0.45], [0.2, 0.2], [0.8, 0.2], [0.2, 0.7], [0.8, 0.7]], [[0, 1], [0, 2], [0, 3], [0, 4]]], ["Cross", [[0.5, 0.36], [0.5, 0.14], [0.22, 0.36], [0.78, 0.36], [0.5, 0.74]], [[0, 1], [0, 2], [0, 3], [0, 4]]], ["Ladder of Faith", [[0.18, 0.74], [0.34, 0.59], [0.5, 0.44], [0.66, 0.29], [0.82, 0.14]], [[0, 1], [1, 2], [2, 3], [3, 4]]]].map(function (l) {
        return { label: l[0], run: function (b) { b.sv.innerHTML = ""; b.gen++; b.items.forEach(function (it, i) { it.e.style.setProperty("--rot", "0deg"); at(it, l[1][i][0] * b.W, l[1][i][1] * (b.H - 40) + 14); }); later(b, 650, function () { l[2].forEach(function (p) { thread(b, b.items[p[0]], b.items[p[1]], "#ffe07a"); }); b.done(); }); } };
      }),
      make: function (b) { var P = b.m ? [[90, 80], [240, 110], [120, 175], [245, 235], [95, 290]] : [[95, 65], [300, 60], [210, 130], [390, 150], [80, 185]]; ["Romans 15:13", "Isaiah 26:3", "Psalms 16:11", "John 14:18", "Psalms 34:8"].forEach(function (r, i) { put(b, "lv-card wb-ref", "<b>" + r + "</b>", P[i][0], P[i][1], [-9, 7, -4, 10, 6][i]).e.classList.add("wb-glide"); }); },
      show: async function (b, h) { await h.tapChip(0); await h.sleep(1700); await h.tapChip(1); await h.sleep(1700); await h.tapChip(2); await h.sleep(900); } }
  ];

  /* A thread from edge to edge, so its arrow heads show. */
  function styled(b, dash, a, z) {
    var A = b.items[0], Z = b.items[1]; b.sv.innerHTML = '<defs><marker id="wb-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.4" markerHeight="4.4" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" style="fill:#8a4b12;stroke:none"/></marker></defs>';
    var p = K.line(b.sv, "#8a4b12"); p.removeAttribute("pathLength"); p.style.cssText = "transition:none;stroke-width:4;stroke-dashoffset:0;stroke-dasharray:" + (dash || "none");
    if (b.m) K.curve(p, A.x, A.y + 26, Z.x, Z.y - 30); else K.curve(p, A.x + 62, A.y, Z.x - 66, Z.y);
    if (a) p.setAttribute("marker-start", "url(#wb-head)"); if (z) p.setAttribute("marker-end", "url(#wb-head)");
  }
  function ref(b, r, x, y, rot) { return put(b, "lv-card wb-ref", "<b>" + r + "</b>", x, y, rot); }
  var LOOKS = [["Sanctuary", "#FFFFFF", "#3D2B1F", [["#F8A9C7", "rgba(248, 169, 199, 0.34)"], ["#28C875", "rgba(40, 200, 117, 0.25)"], ["#A76AFF", "rgba(167, 106, 255, 0.26)"]]], ["Stained Glass", "#FBF6EA", "#2B1D14", [["#C4386B", "rgba(220, 88, 140, 0.3)"], ["#1F7A4C", "rgba(38, 150, 96, 0.26)"], ["#5B3FA8", "rgba(111, 80, 196, 0.28)"]]], ["Parchment & Ink", "#F3E7CF", "#3A2A1A", [["#B9737C", "rgba(205, 140, 150, 0.26)"], ["#6F7A3C", "rgba(130, 145, 80, 0.24)"], ["#6E5A8C", "rgba(126, 104, 160, 0.22)"]]], ["Midnight Vigil", "#1E1A2B", "#F4ECD8", [["#FF9EC4", "rgba(255, 158, 196, 0.24)"], ["#5EE0A0", "rgba(94, 224, 160, 0.22)"], ["#B58CFF", "rgba(181, 140, 255, 0.24)"]]], ["Watercolor Garden", "#FCFBF7", "#4A3A2E", [["#F7BFD3", "rgba(250, 205, 222, 0.4)"], ["#9ED9B4", "rgba(158, 217, 180, 0.32)"], ["#C9B6F2", "rgba(201, 182, 242, 0.32)"]]]];
  var SHAPES = { cross: "M50 8V92M22 36H78", heart: "M50 86C-14 42 24 2 50 32C76 2 114 42 50 86Z", star: "M50 8L62 38L94 40L69 60L78 92L50 74L22 92L31 60L6 40L38 38Z", sun: "M50 30A20 20 0 1 1 49.9 30M50 6V18M50 82V94M6 50H18M82 50H94M19 19L27 27M73 73L81 81M81 19L73 27M27 73L19 81", circle: "M50 10A40 40 0 1 1 49.9 10" };
  var PAINT = [["storm", "The storm on the Sea of Galilee, by Rembrandt", "Psalms 56:3", 142], ["shepherd", "The Good Shepherd, by Plockhorst", "John 10:11", 122], ["ark", "Noah's Ark, by Edward Hicks", "Lamentations 3:23", 205]];
  TOOLS.push(
    { name: "Verses", say: "Tap a verse and it lands on your board.", scene: ["", "dawn", ["#f7d9c4", "#e9a07c", "#fff1df"]], who: ["Priscilla", "#C2416B"],
      chips: ["Psalms 23:1", "John 15:12", "1 Peter 5:7", "Philippians 4:13"].map(function (r) { return { label: r, run: function (b) { var n = b.count++ % 4, p = b.m ? [[95, 95], [245, 125], [95, 235], [245, 265]] : [[125, 72], [355, 78], [130, 172], [350, 178]]; if (b.items.length > 3) b.items.shift().e.remove(); var it = drag(b, card(b, r, p[n][0], p[n][1], b.m ? 142 : 178, [-2, 2, 1, -2][n])); it.i.style.fontSize = "12px"; b.done(); } }; }),
      make: function () {}, show: async function (b, h) { for (var i of [0, 1, 2, 3]) await h.tapChip(i); } },
    { name: "Landscapes", say: "Tap one and it lies under your verse.", scene: ["", "linen", ["#3a2a1c", "#c9a46a"]], who: ["Tabitha", "#d4801f"],
      chips: [["Golden Sky", "golden-sky"], ["Water", "water"], ["Grass", "grass"], ["Clouds", "clouds"], ["Parchment", "parchment"]].map(function (l) { return { label: l[0], run: function (b) { if (b.land) b.land.e.remove(); b.land = put(b, "wb-land", '<img src="mockups/assets/canvas/landscapes/3d-' + l[1] + '.webp" alt="" draggable="false">', b.W / 2, b.m ? 165 : 122, -1, b.m ? 290 : 330); b.items.pop(); b.done(); } }; }),
      make: function (b) { b.land = null; card(b, "Isaiah 60:1", b.W / 2, b.m ? 165 : 122, 205, 1).e.style.zIndex = 9; },
      show: async function (b, h) { for (var i of [0, 1, 3]) { await h.tapChip(i); await h.sleep(1100); } } },
    { name: "Pins", say: "Tap a card to drop a pin on it.", scene: ["", "waves", ["#f3dcc0", "#c98a5a", "#8a5a3a"]], who: ["Martha", "#8a4b12"], hold: 1,
      chips: [["red", "#EF4444"], ["amber", "#F59E0B"], ["green", "#22C55E"], ["violet", "#8B5CF6"], ["pink", "#EC4899"]].map(function (c) { return { dot: c[1], label: c[0] + " pin", run: function (b) { b.color = c[1]; } }; }),
      make: function (b) {
        b.color = "#EF4444"; b.pins = []; (b.m ? [[115, 95], [225, 185], [115, 275]] : [[110, 95], [245, 165], [380, 95]]).forEach(function (p, i) { ref(b, ["Matthew 11:28", "Psalms 34:8", "John 8:12"][i], p[0], p[1], [-2, 1, 2][i]); });
        b.stroke = function (p) { var n = b.pins.length, it = put(b, "wb-pin", "<i>" + "ABCDEF"[n % 6] + "</i>", p[0], p[1], 0); it.i.style.background = b.color; it.e.style.zIndex = 9; b.pins.push(it); if (n > 5) b.pins.shift().e.remove(); b.done(); return function () {}; };
      },
      show: async function (b, h) { var c = b.items.slice(0, 3); for (var i = 0; i < 3; i++) { await h.tapChip(i * 2); await h.tap([c[i].x + 44, c[i].y - 12], function () { b.stroke([c[i].x + 44, c[i].y - 12]); }); } } },
    { name: "Media", say: "Add a picture beside the verse it belongs to.", scene: ["", "marble", ["#231d1a", "#d4a850"]], who: ["Phoebe", "#C2416B"],
      chips: PAINT.map(function (a) { return { src: "assets/live/boards/p/" + a[0] + ".webp", label: a[1], run: function (b) { b.items.forEach(function (i) { i.e.remove(); }); b.items = []; put(b, "wb-photo", '<img src="assets/live/boards/p/' + a[0] + '.webp" alt="" draggable="false">', b.m ? 170 : 130, b.m ? 130 : 118, -2, a[3]); card(b, a[2], b.m ? 170 : 350, b.m ? 282 : 115, b.m ? 230 : 190, 1); b.done(); } }; }),
      make: function (b) { this.chips[1].run(b); }, show: async function (b, h) { for (var i of [0, 2, 1]) { await h.tapChip(i); await h.sleep(1400); } } },
    { name: "Threads", say: "Pick how the thread between two verses looks.", scene: ["", "pixel", ["#fdf6f4", "#f3dfc4", "#e8c79a", "#d4af37"]], who: ["Eunice", "#7A3E6D"],
      chips: [["Line"], ["Dashed", "13 10"], ["Dotted", "1 11"], ["Arrow", "", 0, 1], ["Both ways", "", 1, 1]].map(function (a) { return { label: a[0], run: function (b) { styled(b, a[1], a[2], a[3]); b.done(); } }; }),
      make: function (b) { ref(b, "John 14:18", b.m ? 110 : 100, b.m ? 100 : 85, -2); ref(b, "Matthew 11:28", b.m ? 230 : 380, b.m ? 280 : 165, 2); styled(b); },
      show: async function (b, h) { for (var i of [1, 2, 3, 4]) { await h.tapChip(i); await h.sleep(800); } } },
    { name: "Sticker styles", say: "One sticker, many art styles. Tap one.", scene: ["", "mesh", ["#f8d9e0", "#f6e3c0", "#e9b7c6"]], who: ["Rachel", "#C2416B"],
      chips: [["3D", "3d"], ["Pixel", "pixel"], ["Renaissance", "renaissance"], ["Afro Art", "afro"], ["Eastern Light", "eastern"]].map(function (a) { return { label: a[0], run: function (b) { b.items.forEach(function (i) { i.e.remove(); }); b.items = []; ["07-lion", "03-lamb", "06-dove"].forEach(function (n, k) { var p = (b.m ? [[100, 115], [240, 145], [150, 260]] : [[100, 120], [240, 135], [380, 115]])[k]; drag(b, stk(b, a[1] + "/" + n, p[0], p[1], b.m ? 118 : 122, [-4, 2, 4][k])); }); b.done(); } }; }),
      make: function (b) { this.chips[0].run(b); }, show: async function (b, h) { for (var i of [1, 2, 3, 4]) { await h.tapChip(i); await h.sleep(1000); } } },
    { name: "Highlighter", say: "Swipe behind a verse to make it stand out.", scene: ["", "marble", ["#fbf6f2", "#d9b98a"]], who: ["Dinah", "#d4801f"], hold: 1, clear: 1,
      chips: [["yellow", "#ffd84d"], ["pink", "#f58bb4"], ["green", "#8fd18a"]].map(function (c) { return { dot: c[1], label: c[0], run: function (b) { b.color = c[1]; } }; }),
      make: function (b) { b.color = "#ffd84d"; ink(b, "wide"); card(b, "Philippians 4:4", b.m ? 170 : 240, b.m ? 120 : 85, 200, -1); ref(b, "Romans 15:13", b.m ? 170 : 240, b.m ? 255 : 178, 1); },
      show: async function (b, h) { var x = b.W / 2, y = b.m ? 120 : 85, z = b.m ? 255 : 178; await h.draw(h.line([x - 135, y - 14], [x + 135, y - 18], 34)); await h.draw(h.line([x + 135, y + 16], [x - 135, y + 12], 34)); await h.tapChip(1); await h.draw(h.line([x - 105, z], [x + 105, z - 3], 34)); } },
    { name: "Infinite board", say: "Drag to look around. It never runs out.", scene: ["", "stars", ["#1c110a", "#f0c850"]], who: ["Lois", "#8a4b12"], hold: 1,
      chips: [{ label: "Step back", run: function (b) { b.look(0, 0, 0.42); b.done(); } }, { label: "Come close", run: function (b) { b.look(0, 0, 1); b.done(); } }],
      make: function (b) {
        var w = b.W * 0.72, t = b.H * 0.62, x = b.W / 2, y = b.H * 0.44, L = [["Psalms 23:1", 0, 0], ["John 10:11", 1, -0.5], ["1 John 4:19", -1, -0.6], ["Psalms 147:3", -1, 0.7], ["Isaiah 26:3", 1, 0.75], ["Philippians 4:13", 0, 1.15], ["Matthew 5:14", 0, -1.1]];
        b.look = function (px, py, k) { b.eye = [px, py, k]; b.zoom.style.transform = "translate(" + (px + x * (1 - k)) + "px," + (py + y * (1 - k)) + "px) scale(" + k + ")"; }; b.look(0, 0, 1);
        L.forEach(function (l) { var it = card(b, l[0], x + l[1] * w, y + l[2] * t, 180, l[1] * 2); it.i.style.fontSize = "12.5px"; if (it !== b.items[0]) thread(b, b.items[0], it, "#f0c850"); });
        b.stroke = function (p) { var e = b.eye.slice(), f = function (q) { b.zoom.style.transition = "none"; b.look(Math.max(-w * 1.2, Math.min(w * 1.2, e[0] + q[0] - p[0])), Math.max(-t * 1.3, Math.min(t * 1.3, e[1] + q[1] - p[1])), e[2]); }; f.end = function () { b.zoom.style.transition = ""; b.done(); }; return f; };
      },
      show: async function (b, h) { var x = b.W / 2, y = b.H * 0.4; await h.draw(h.line([x + 90, y + 30], [x - 110, y + 60], 50)); await h.draw(h.line([x - 90, y + 40], [x + 120, y - 20], 50)); await h.tapChip(0); await h.sleep(2200); await h.tapChip(1); await h.sleep(900); } },
    { name: "Note themes", say: "Tap a theme and your notes change with it.", scene: ["", "dunes", ["#f3dcc8", "#e2b48e", "#c98a66", "#9a5f45"]], who: ["Anna", "#7A3E6D"],
      chips: LOOKS.map(function (l) { return { label: l[0], run: function (b) { b.items.forEach(function (it, i) { var c = l[3][i]; it.i.style.cssText += ";background:radial-gradient(circle at 85% 90%," + c[1] + ",transparent 72%)," + l[1] + ";color:" + l[2] + ";border:2.5px solid " + c[0]; }); b.done(); } }; }),
      make: function (b) { (b.m ? [[105, 105], [235, 175], [115, 255]] : [[105, 95], [240, 130], [375, 90]]).forEach(function (p, i) { drag(b, put(b, "lv-note wb-big", ["Grace", "Hope", "Faith"][i], p[0], p[1], [-4, 2, 4][i])); }); this.chips[0].run(b); },
      show: async function (b, h) { for (var i of [1, 3, 2, 4]) { await h.tapChip(i); await h.sleep(1000); } } },
    { name: "Shapes", say: "Tap a shape, then drag it into place.", scene: ["", "linen", ["#f6eee0", "#d8b98a"]], who: ["Leah", "#C2416B"],
      chips: Object.keys(SHAPES).map(function (k, n) { var svg = '<svg class="wb-shape" viewBox="0 0 100 100" aria-hidden="true"><path d="' + SHAPES[k] + '"/></svg>', color = ["#B6751D", "#EC4899", "#D4AF37", "#F59E0B", "#8B5CF6"][n]; return { svg: svg, label: k, run: function (b) { var c = b.count++, p = (b.m ? [[80, 85], [260, 95], [85, 275], [255, 275], [170, 80]] : [[70, 80], [410, 85], [75, 180], [405, 178], [240, 52]])[c % 5]; b.last = drag(b, put(b, "wb-draw", svg, p[0], p[1], 0, 78)); b.last.i.style.color = color; if (b.items.length > 7) b.items.splice(1, 1)[0].e.remove(); b.done(); } }; }),
      make: function (b) { card(b, "Colossians 3:14", b.m ? 170 : 240, b.m ? 185 : 150, 200, -1).e.style.zIndex = 999; },
      show: async function (b, h) { await h.tapChip(0); await h.tapChip(1); await h.tapChip(2); await h.drag(b.last, b.last.x + 18, b.last.y - 25); await h.tapChip(3); } },
    { name: "Arrange", say: "Messy board? One tap tidies it.", scene: ["", "mesh", ["#7a4526", "#c98a5a", "#ecc79a"]], who: ["Rhoda", "#8a4b12"],
      chips: [["Tidy up", function (b, i) { return b.m ? [i % 2 ? 245 : 95, 100 + Math.floor(i / 2) * 85] : [100 + i % 3 * 140, 90 + Math.floor(i / 3) * 80]; }], ["Line up left", function (b, i) { return [b.m ? 100 : 105, (b.m ? 62 : 34) + i * (b.m ? 50 : 38)]; }], ["Start over", function (b, i) { return b.mess[i]; }]].map(function (a) { return { label: a[0], run: function (b) { b.items.forEach(function (it, i) { var p = a[1](b, i); at(it, p[0], p[1]); it.e.style.setProperty("--rot", (a[0] === "Start over" ? b.tilt[i] : 0) + "deg"); }); b.done(); } }; }),
      make: function (b) { b.tilt = [-9, 7, -4, 11, 6, -7]; b.mess = b.m ? [[90, 85], [215, 105], [130, 165], [250, 200], [95, 240], [215, 285]] : [[90, 60], [235, 85], [380, 65], [130, 150], [290, 165], [405, 185]]; ["Psalms 16:11", "John 14:18", "Isaiah 60:1", "Psalms 34:8", "John 10:27", "Psalms 27:1"].forEach(function (r, i) { ref(b, r, b.mess[i][0], b.mess[i][1], b.tilt[i]).e.classList.add("wb-glide"); }); },
      show: async function (b, h) { await h.tapChip(0); await h.sleep(1600); await h.tapChip(2); await h.sleep(900); await h.tapChip(1); await h.sleep(1300); } },
    { name: "Labels", say: "Name the thread, so you remember why.", scene: ["", "glass", ["#7a5a3a", "#c9a23c", "#ecd9a8", "#a8764a"]], who: ["Susanna", "#7A3E6D"],
      chips: ["Shepherd", "Promise", "Fulfilled", "Same love"].map(function (w) { return { label: w, run: function (b) { if (b.tag) b.tag.e.remove(); b.tag = put(b, "wb-tag", w, b.W / 2, (b.items[0].y + b.items[1].y) / 2, 0); b.items.pop(); b.done(); } }; }),
      make: function (b) { b.tag = null; var a = card(b, "Psalms 23:1", b.m ? 170 : 108, b.m ? 95 : 118, b.m ? 210 : 165, -1), c = card(b, "John 10:11", b.m ? 170 : 372, b.m ? 280 : 118, b.m ? 220 : 165, 1); a.i.style.fontSize = c.i.style.fontSize = "12.5px"; thread(b, a, c, "#fff0b8"); },
      show: async function (b, h) { for (var i of [0, 1, 2]) { await h.tapChip(i); await h.sleep(1100); } } }
  );

  /* ===== One board ===== */
  function Board(t, i) {
    var b = { t: t, n: i, m: phone, W: phone ? 340 : 480, H: phone ? 400 : 280, items: [], touch: [], gen: 0, job: 0, z: 1, count: 0 };
    b.cell = el("div", "wb"); b.cell.setAttribute("role", "group"); b.cell.setAttribute("aria-label", t.name + ". " + t.say); b.cell.tabIndex = 0;
    b.world = el("div", "wb-world" + (t.hold ? " wb-hold" : "")); b.world.style.width = b.W + "px"; b.world.style.height = b.H + "px";
    b.back = el("div", "wb-back"); b.zoom = el("div", "wb-zoom"); b.world.append(b.back, b.zoom); b.cell.append(b.world);
    b.start = function () {
      if (t.scene) { var c = el("canvas", "lv-scene on"); b.back.append(c); K.paint(c, t.scene, b.W, b.H); } else b.bg = K.backdrop(b.back);
      if (t.name === "Effects") b.wind = K.air(b.back);
      b.ink = el("canvas", "wb-ink"); b.ink.width = b.W * 2; b.ink.height = b.H * 2; b.ink.getContext("2d").scale(2, 2); b.zoom.append(b.ink);
      b.sv = K.svg(b.zoom); b.layer = el("div"); b.zoom.append(b.layer); if (t.shade) { b.shade = el("div", "wb-shade"); b.zoom.append(b.shade); }
      b.world.append(el("span", "wb-name", t.name)); b.hint = el("p", "wb-hint"); b.world.append(b.hint);
      b.bar = el("div", "wb-bar"); (t.chips || []).concat(t.clear ? [{ label: "Clear", run: wipe }] : []).forEach(function (c) {
        var k = el("button", c.dot ? "wb-dot" : c.img || c.src || c.svg ? "wb-img" : c.scene ? "wb-sc" : ""); k.type = "button"; if (c.dot) k.style.background = c.dot; else if (c.svg) k.innerHTML = c.svg; else if (c.src) k.innerHTML = '<img src="' + c.src + '" alt="">'; else if (c.img) k.innerHTML = '<img src="' + K.STK + c.img + '.webp" alt="">'; else k.textContent = c.label;
        if (c.dot || c.img || c.src || c.svg) k.setAttribute("aria-label", c.label); k.dataset.k = c.label; k.addEventListener("click", function (e) { if (e.isTrusted || active === b) wake(b); c.run(b); }); b.bar.append(k);
      });
      b.bar.classList.toggle("wb-many", (t.chips || []).length > 4 && !t.chips[0].dot && !t.chips[0].img && !t.chips[0].svg); if (b.bar.children.length) b.world.append(b.bar); if (phone) { b.out = el("button", "wb-out", "Done"); b.out.type = "button"; b.out.addEventListener("click", function (e) { e.stopPropagation(); rest(); }); b.world.append(b.out); }
      b.cur = K.cursor(b.world, t.who[0], t.who[1]); press(b, b.world, function (p, e) { return e.target.closest("button") || !b.stroke ? null : b.stroke(p); });
      b.reset();
    };
    b.chip = function (l) { return $('[data-k="' + l + '"]', b.bar); };
    b.reset = function (quiet) { b.quiet = quiet; b.zoom.style.cssText = ""; b.gen++; b.items = []; b.touch = []; b.count = 0; b.stroke = null; b.layer.innerHTML = ""; b.sv.innerHTML = ""; wipe(b); b.bar.querySelectorAll(".yes, .no").forEach(function (k) { k.classList.remove("yes", "no"); }); b.tell(t.say); t.make(b); b.quiet = false; };
    b.tell = function (s) { (phone && now === i ? $("p", panel) : b.hint).textContent = s; };
    b.done = function (s) { if (active === b) b.tell(s || ["Beautiful!", "You've got it!", "Look at that!", "So good!"][b.wins++ % 4]); }; b.wins = 0;
    b.cam = function (it, k) { b.zoom.style.transform = it ? "translate(" + (b.W / 2 - it.x * k) + "px," + (b.H * 0.45 - it.y * k) + "px) scale(" + k + ")" : ""; };

    /* The board plays by itself until someone takes it. */
    b.stop = function () { b.job++; if (b.cur) b.cur.style.opacity = 0; };
    b.play = async function () {
      if (calm || !b.layer) return; b.stop(); var id = b.job, h = {}; b.cur.style.opacity = 1;
      h.sleep = function (ms) { return new Promise(function (ok, no) { var left = ms, was = performance.now(); (function tick() { if (b.job !== id) return no(STOP); var n = performance.now(); if (seen && !paused && !document.hidden && !b.away) left -= n - was; was = n; if (left <= 0) ok(); else setTimeout(tick, left > 90 ? 60 : 12); })(); }); };
      function to(p) { b.cur.style.transform = "translate(" + p[0] + "px," + p[1] + "px)"; }
      h.tap = async function (p, f) { to(p); await h.sleep(850); b.cur.classList.add("tap"); await h.sleep(160); b.cur.classList.remove("tap"); f(); await h.sleep(380); };
      h.tapChip = function (i) { var k = b.bar.children[i]; return h.tap([b.bar.offsetLeft + k.offsetLeft + k.offsetWidth / 2, b.bar.offsetTop + k.offsetTop + k.offsetHeight / 2], function () { t.chips[i].run(b); }); };
      h.tapItem = function (i) { return h.tap([b.items[i].x + 14, b.items[i].y + 6], b.touch[i]); };
      h.line = function (a, c, n) { var l = []; n = n || 44; for (var i = 0; i <= n; i++) { var k = i / n; k = k * k * (3 - 2 * k); l.push([a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k]); } return l; };
      h.draw = async function (pts, f) { to(pts[0]); await h.sleep(850); f = f || b.stroke(pts[0]); b.cur.style.transition = "none"; for (var i = 1; i < pts.length; i++) { f(pts[i]); to(pts[i]); await h.sleep(22); } b.cur.style.transition = ""; if (f.end) f.end(); await h.sleep(300); };
      h.drag = function (it, x, y) { return h.draw(h.line([it.x, it.y], [x, y]), function (p) { at(it, p[0], p[1]); }); };
      try { for (;;) {
        b.reset(); to([b.W * 0.7, b.H * 0.8]); await h.sleep(phone ? 700 : 500 + i % 5 * 650); await t.show(b, h); await h.sleep(phone ? 1500 : 2600);
        if (phone && !touched && now === i) { go(1); return; }
      } } catch (x) { if (x !== STOP) throw x; }
    };
    return b;
  }

  /* ===== Coming forward, and going back ===== */
  function wake(b) { if (active === b) return; rest(true); active = b; b.stop(); b.reset(true); b.cell.classList.add("live"); sec.classList.add("has-live"); touched = true; if (phone) { tryBtn.textContent = "Your turn!"; tryBtn.disabled = true; } else into(b); }
  function rest(quick) {
    var b = active; if (!b) return; active = null; b.cell.classList.remove("live"); sec.classList.remove("has-live"); aim = null; tryBtn.textContent = "Try it"; tryBtn.disabled = false;
    if (document.activeElement && b.cell.contains(document.activeElement)) document.activeElement.blur();
    setTimeout(function () { if (active !== b && (!phone || now === b.n)) b.play(); }, quick ? 2200 : 1200);
  }
  /* A board near the edge slides in, so none of it is cut off. */
  function into(b) { var x = b.x - (b.f - 1) * cw / 2, w = cw * b.f; aim = x < 20 ? off + x - 20 : x + w > view.clientWidth - 20 ? off + (x + w - view.clientWidth + 20) : null; }

  /* ===== The wall on a computer ===== */
  function mod(a, n) { return ((a % n) + n) % n; }
  function place() { var step = cw + gap, all = step * 6; boards.concat(arcs).forEach(function (b) { b.x = mod(b.col * step - off + step, all) - step; b.away = b.x > view.clientWidth || b.x + cw < 0; b.cell.style.transform = "translate3d(" + b.x + "px," + b.y + "px,0)"; }); }
  function frame(t) {
    raf = 0; if (!seen || phone) return; var dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    if (aim !== null) { off += (aim - off) * (calm ? 1 : 1 - Math.exp(-dt * 3.5)); if (Math.abs(aim - off) < 0.5) aim = null; } else if (!active && !paused) off += dt * 26;
    place(); raf = requestAnimationFrame(frame);
  }
  function run() { if (!raf && seen && !phone) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  /* ===== One board at a time on a phone ===== */
  function centre(i, quick) { var c = boards[i].cell; view.scrollTo({ left: c.offsetLeft - (view.clientWidth - c.offsetWidth) / 2, behavior: calm || quick ? "auto" : "smooth" }); }
  function land(i) { if (i === now && boards[i].cell.classList.contains("mid")) return; rest(true); boards[now].stop(); boards[now].cell.classList.remove("mid"); now = i; var b = boards[i]; b.cell.classList.add("mid"); $("h3", panel).textContent = b.t.name; $("p", panel).textContent = b.t.say; b.play(); }
  function go(d) { if (phone) centre(mod(now + d, boards.length)); else { rest(true); aim = (aim === null ? off : aim) + d * (cw + gap); run(); } }

  /* ===== Put it together, again whenever the shape changes ===== */
  function build() {
    boards.forEach(function (b) { b.stop(); if (b.wind) b.wind.run(false); }); active = null; aim = null; sec.classList.remove("has-live"); view.innerHTML = ""; boards = []; arcs = []; now = 0;
    phone = innerWidth <= 820; sec.classList.toggle("is-phone", phone); view.scrollLeft = 0;
    how.textContent = calm ? "Every board is a real tool. Pick one and play." : phone ? "Watch, then tap Try it." : "Every board is a real tool. Point at one and play.";
    TOOLS.forEach(function (t, i) {
      var b = Board(t, i); boards.push(b); view.append(b.cell); b.start();
      if (phone) { b.cell.addEventListener("click", function (e) { if (e.target.closest(".wb-out")) return; if (now !== i) centre(i); else wake(b); }); return; }
      b.col = i % 6; b.row = [0, 1, -1, 2][Math.floor(i / 6)];
      b.cell.addEventListener("click", function () { wake(b); }); b.cell.addEventListener("focusin", function () { if (b.cell.matches(":focus-visible") || $(":focus-visible", b.cell)) wake(b); });
      b.cell.addEventListener("focusout", function (e) { if (active === b && !b.cell.contains(e.relatedTarget) && !b.cell.matches(":hover")) rest(); });
      setTimeout(b.play, 0);
    });
    if (!phone) {
      /* Gold threads from board to board, like the end of the film. */
      for (var r = -1; r < 3; r++) for (var c = 0; c < 6; c++) {
        var a = el("div", "wb-arc", '<svg viewBox="0 0 120 60" aria-hidden="true"><path class="glow" d="M6 48Q60 -22 114 48"/><path d="M6 48Q60 -22 114 48"/></svg>'); view.append(a); arcs.push({ cell: a, col: c, row: r, arc: 1 });
        if (r < 2 && (c * 2 + r) % 3) { var v = el("div", "wb-arc", '<svg viewBox="0 0 60 90" aria-hidden="true"><path class="glow" d="M34 6C62 34 4 52 28 84"/><path d="M34 6C62 34 4 52 28 84"/></svg>'); view.append(v); arcs.push({ cell: v, col: c, row: r, drop: 1 }); }
      }
    }
    size(); if (phone) land(0);
  }
  function size() {
    var W = view.clientWidth;
    if (phone) { cw = Math.min(W * 0.84, 420); ch = cw * 400 / 340; }
    else { cw = Math.max(400, Math.min(620, W * 0.27), W / 5); ch = cw * 280 / 480; gap = Math.round(cw * 0.05); view.style.height = ch * 3.12 + gap * 3 + "px"; }
    boards.forEach(function (b) { b.cell.style.width = cw + "px"; b.cell.style.height = ch + "px"; b.world.style.setProperty("--k", cw / b.W); b.f = phone ? 1 : Math.max(1.04, Math.min(1.2, 520 / cw)); b.cell.style.setProperty("--f", b.f); });
    if (phone) return centre(now, true);
    boards.concat(arcs).forEach(function (b) { b.y = ch * 0.56 + gap + b.row * (ch + gap); });
    /* The top and bottom rows are cut off, so a board there also slides fully into view. */
    boards.forEach(function (b) { var more = (b.f - 1) * ch / 2, H = ch * 3.12 + gap * 3; b.cell.style.setProperty("--ty", Math.max(0, 10 - b.y + more) + Math.min(0, H - 10 - b.y - ch - more) + "px"); });
    arcs.forEach(function (a) { var w = cw * (a.arc ? 0.22 : 0.09); a.cell.style.width = w + "px"; $("svg", a.cell).style.cssText = "position:absolute;width:" + w + "px;left:" + (a.arc ? cw + gap / 2 - w / 2 : cw * 0.52) + "px;top:" + (a.arc ? ch * 0.16 : ch - w * 0.5) + "px"; });
    place();
  }

  /* ===== Buttons, fingers and wheels ===== */
  sec.querySelectorAll(".wall-go").forEach(function (g) { g.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (g.dataset.go > 0 ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7") + '"/></svg>'; g.addEventListener("click", function () { touched = true; rest(true); go(+g.dataset.go); }); });
  tryBtn.addEventListener("click", function () { wake(boards[now]); });
  function label() { pauseBtn.textContent = paused ? "Play" : "Pause"; pauseBtn.setAttribute("aria-label", paused ? "Play the moving boards" : "Pause the moving boards"); }
  pauseBtn.hidden = calm; pauseBtn.addEventListener("click", function () { paused = !paused; label(); wind(); }); label();
  function wind() { boards.forEach(function (b) { if (b.wind) b.wind.run(seen && !paused); }); }
  view.addEventListener("pointerdown", function (e) { if (phone) touched = true; else if (active && !active.cell.contains(e.target)) rest(); }, { passive: true });
  /* Only the mouse itself moving picks a board or leaves it: browsers also send these when a board or the page slides under a resting mouse. */
  var wait, near = null, spotX, spotY; function still(e) { var same = e.clientX === spotX && e.clientY === spotY; spotX = e.clientX; spotY = e.clientY; return same; }
  function leave() { clearTimeout(wait); near = null; rest(); }
  view.addEventListener("pointermove", function (e) {
    if (phone || e.pointerType !== "mouse" || still(e) || e.buttons) return; var c = e.target.closest('.wb[role="group"]'), b = c && boards.filter(function (o) { return o.cell === c; })[0];
    if (!b) return leave(); if (b === active) return clearTimeout(wait), void (near = null); if (b === near) return; if (active) rest(); near = b; clearTimeout(wait); wait = setTimeout(function () { near = null; wake(b); }, 260);
  });
  view.addEventListener("pointerleave", function (e) { if (!phone && e.pointerType === "mouse" && !still(e)) leave(); });
  view.addEventListener("wheel", function (e) { if (phone || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); if (!active) { off += e.deltaX; place(); } }, { passive: false });
  var settle; view.addEventListener("scroll", function () { if (!phone) return; clearTimeout(settle); settle = setTimeout(function () { var mid = view.scrollLeft + view.clientWidth / 2, best = 0; boards.forEach(function (b, i) { if (Math.abs(b.cell.offsetLeft + cw / 2 - mid) < Math.abs(boards[best].cell.offsetLeft + cw / 2 - mid)) best = i; }); land(best); }, 110); }, { passive: true });
  sec.addEventListener("keydown", function (e) { if (e.key === "Escape") rest(); });

  var born = false;
  new IntersectionObserver(function (es) { var on = es[es.length - 1].isIntersecting; if (on && !born) { born = true; build(); } seen = on; if (born) { wind(); run(); } }, { rootMargin: "300px 0px" }).observe(sec);
  K.onResize(view, function () { if (!born) return; if (phone !== innerWidth <= 820) { build(); wind(); run(); } else size(); });
})();
