/* The celebration at 100,000 and at every goal after it: the ending of the Welcome film, alive. A wall of boards joined by gold threads, people's cursors
   everywhere, and a camera that flies in and out. Loaded only when the waitlist gets there (mbl-live.js). The names are
   invented first names, in the app's languages: nobody on the real list is ever shown. */
(function () {
  "use strict";
  var NAMES = ("Grace,María,Chloé,은혜,さくら,美玲,Olena,Priya,Amara,Zuri,Ella,Sofía,Naomi,Anneliese,Giulia,Thảo,Adaeze,Beatriz,Ingrid,Ruth,Folake,Dewi,Eleni,Katarzyna,Lúcia,Malaika,अनन्या,Hana," +
    "Camille,Isabela,Nadia,Mei,Tala,Yewande,Esther,Ana,지우,Linnea,Mirela,Selam,Joy,Valentina,Ayşe,Zoé,Leticia,Tamar,ゆい,Petra,Noor,Abigail,Ximena,Marisol,Wanjiru,Lieke,Ivana,Diệu,Hope,Catarina,Rahel,Emília," +
    "Serena,Lourdes,Chiamaka,Astrid,ప్రియ,Daniela,Miriam,Noémie,雅婷,Kiara,Halima,Zsófia,Rosa,Imani,Alicja,Bituin,Lena,Paloma,하은,Milica,Fernanda,Neema,Elisabet,Ava,Ngozi,Claire,Sunita,Iris,Teodora,Marta,Sade,Lucía,Mirai,Bianca,Tigist,Hannah,Oksana,Faith,Aline,Citra,Rebeca,Maja,Leah,Thandi,Eva,Jocelyn,Kamala,Sarah,Pilar,Juno").split(",");
  var COLORS = ["#c2416b", "#b5651d", "#7a3e6d", "#d98a1f", "#a8324a", "#8c5a2b", "#c96a86", "#6b4a8a", "#5b7a3c", "#b8862b"];
  var ARROW = new Path2D("M10 10 L238 126 Q254 138 236 148 Q148 180 92 260 Q78 276 70 257 Z");
  var BOARDS = 22, BW = 1600, BH = 900, PX = 1684, PY = 984;
  var CSS = ".pt { width: 100vw; max-width: none; height: 100dvh; max-height: none; margin: 0; padding: 0; border: 0; overflow: hidden; background: #1a0d06; color: #fff4dc; } .pt::backdrop { background: #1a0d06; }" +
    ".pt[open] { animation: pt-in 0.9s ease both; } @keyframes pt-in { from { opacity: 0; } }" +
    ".pt canvas { position: absolute; inset: 0; width: 100%; height: 100%; }" +
    ".pt-card { position: absolute; left: 50%; bottom: max(3.5vh, env(safe-area-inset-bottom)); translate: -50% 0; width: max-content; max-width: 93vw; padding: clamp(1rem, 2.4vh, 1.7rem) clamp(1.2rem, 3.4vw, 3rem); border-radius: 26px; background: rgba(30, 15, 7, 0.9); box-shadow: 0 0 0 1px rgba(240, 200, 80, 0.3), 0 24px 70px rgba(0, 0, 0, 0.5); text-align: center; animation: pt-up 0.9s 1.3s cubic-bezier(0.2, 1.2, 0.4, 1) both; } @keyframes pt-up { from { opacity: 0; transform: translateY(50px); } }" +
    ".pt h2 { font: 800 clamp(1.9rem, 4.2vw, 3.5rem)/1.08 Alegreya, Georgia, serif; font-variant-numeric: lining-nums; color: #fff4dc; } .pt h2:focus { outline: none; }" +
    ".pt-line { margin-top: 0.15em; font: italic 500 clamp(1.35rem, 2.9vw, 2.4rem)/1.2 Alegreya, Georgia, serif; color: #f0d060; }" +
    ".pt-btns { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.6rem; margin-top: 1rem; } .pt button { min-height: 46px; padding: 0.5rem 1.4rem; border-radius: 13px; font-weight: 700; } .pt-share { background: linear-gradient(100deg, #f3d68a, #c08a3a); color: #3d2b1f; } .pt-go { color: #fff4dc; box-shadow: inset 0 0 0 1.5px rgba(240, 200, 80, 0.7); }" +
    "@media (prefers-reduced-motion: reduce) { .pt[open], .pt-card { animation: none; } }";

  function mod(a, n) { return ((a % n) + n) % n; }
  function hash(a, b, k) { var h = Math.imul(a + 91, 374761393) ^ Math.imul(b + 57, 668265263) ^ Math.imul(k + 13, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function ease(k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }

  window.MBLParty = function (say, share, goal) {
    var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, box = document.createElement("dialog"), css = document.createElement("style"), back = document.activeElement;
    css.textContent = CSS; box.className = "pt"; box.setAttribute("aria-labelledby", "pt-h");
    box.innerHTML = '<canvas aria-hidden="true"></canvas><div class="pt-card"><h2 id="pt-h" tabindex="-1" autofocus></h2><p class="pt-line"></p><div class="pt-btns"><button class="pt-share" type="button"></button><button class="pt-go" type="button"></button></div></div>';
    var q = function (s) { return box.querySelector(s); };
    q("h2").textContent = say("wl.won").replace("{g}", goal.toLocaleString()); q(".pt-line").textContent = say("wl.party"); q(".pt-share").textContent = say("wl.share"); q(".pt-go").textContent = say("wl.more");
    q(".pt-share").onclick = share; q(".pt-go").onclick = function () { box.close(); };
    document.head.append(css); document.body.append(box); document.documentElement.style.overflow = "hidden"; box.showModal();

    var cv = q("canvas"), c = cv.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2), W, H, phone, near, wide, tags = [], bits = [], sparks = [], raf, last = 0, t = 0, boom = 2.6;
    /* A wide wall repeats its boards; on a phone fewer of them keep the memory small. */
    var many = innerWidth <= 820 ? 11 : BOARDS, art = [];
    for (var n = 0; n < many; n++) { art[n] = new Image(); art[n].decoding = "async"; art[n].src = "assets/live/boards/" + ("0" + (many === BOARDS ? n : n * 2)).slice(-2) + ".webp"; if (calm) art[n].onload = function () { draw(performance.now()); }; }
    function which(x, y) { return mod(x * 5 + y * 8, many); }

    /* The camera. It opens close on one board, pulls back to the whole wall, then visits board after board. */
    var hops = [], at = { x: 0, y: 0 };
    function key(x, y, z, move, hold) { var p = hops[hops.length - 1]; hops.push({ x: x, y: y, z: z, from: p ? p.till : 0, there: (p ? p.till : 0) + move, till: (p ? p.till : 0) + move + hold }); }
    function plan() {
      if (!hops.length) { key(0, 0, near, 0, 0.9); key(0.5, 0.5, wide, 2.6, 2.4); }
      while (hops[hops.length - 1].till < t + 12) {
        for (var i = 0; i < 3; i++) { var a = [2, 1, -2, 3, -1, -3][Math.random() * 6 | 0], b = [1, -1, 2, 0, -2][Math.random() * 5 | 0]; at = { x: at.x + a, y: at.y + b }; key(at.x, at.y, near, 2.5, 1.9); }
        key(at.x + 0.5, at.y + 0.5, wide, 2.4, 2.2);
      }
      while (hops.length > 2 && hops[1].till < t) hops.shift();
    }
    function camera() {
      plan(); var i = 0; while (i < hops.length - 1 && t >= hops[i].till) i++;
      var b = hops[i], a = hops[i - 1] || b, k = b.there > b.from ? ease(Math.min(1, (t - b.from) / (b.there - b.from))) : 1, far = Math.hypot(b.x - a.x, b.y - a.y), dip = a.z === b.z ? Math.min(1.15, 0.45 + far * 0.2) : 0;
      var z = Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * k - dip * Math.sin(Math.PI * k)), rest = Math.max(0, t - b.there); if (calm) { z = wide; k = 1; b = { x: 0.5, y: 0.5 }; rest = 0; }
      return { x: (a.x + (b.x - a.x) * k) * PX + BW / 2, y: (a.y + (b.y - a.y) * k) * PY + BH / 2, z: z * (1 + 0.022 * Math.min(rest, 3)) , hop: i, goal: b };
    }

    /* Each person is drawn once, arrow and name, then only moved. */
    function tag(i) {
      var name = NAMES[i], color = COLORS[(i * 7) % COLORS.length], fs = phone ? 11 : 13.5, size = phone ? 0.08 : 0.105, a = document.createElement("canvas"), x = a.getContext("2d"), font = "600 " + fs + "px Inter, 'Noto Sans', system-ui, sans-serif";
      x.font = font; var tw = x.measureText(name).width, w = Math.ceil(tw + 44), h = 50; a.width = w * dpr; a.height = h * dpr; x.scale(dpr, dpr);
      x.save(); x.scale(size, size); x.shadowColor = "rgba(0,0,0,.4)"; x.shadowBlur = 4 * dpr; x.shadowOffsetY = 2 * dpr; x.lineJoin = "round"; x.lineWidth = 28; x.strokeStyle = "#fff"; x.stroke(ARROW); x.shadowColor = "transparent"; x.fillStyle = color; x.fill(ARROW); x.restore();
      var l = phone ? 15 : 20, r = phone ? 18 : 24; x.font = font; x.fillStyle = color; x.beginPath(); x.roundRect(l, r, tw + 16, fs + 9, 20); x.fill(); x.fillStyle = "#fff"; x.textBaseline = "middle"; x.fillText(name, l + 8, r + (fs + 9) / 2 + 0.5);
      return { a: a, w: w, h: h };
    }
    /* The followers run with the camera from board to board. */
    var crowd = [];
    function follow(cam, dt) {
      crowd.forEach(function (o) {
        if (o.hop !== cam.goal) { o.hop = cam.goal; var all = cam.goal.z === wide; o.tx = cam.goal.x * PX + (all ? rnd(-1.3, 2.1) : rnd(0.02, 0.9)) * BW; o.ty = cam.goal.y * PY + (all ? rnd(-1.2, 1.6) : rnd(0.04, 0.86)) * BH; o.wait = rnd(0.2, 1.3); }
        if ((o.next -= dt) < 0) { o.next = rnd(1.4, 3.4); o.tx += rnd(-260, 260); o.ty += rnd(-150, 150); }
        if ((o.wait -= dt) > 0) return; var k = 1 - Math.exp(-dt * o.k); o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k;
      });
    }

    function layout() {
      W = box.clientWidth; H = box.clientHeight; phone = W <= 820; cv.width = W * dpr; cv.height = H * dpr;
      near = phone ? W * 1.16 / BW : Math.min(W * 0.84 / BW, H * 0.84 / BH); wide = phone ? W * 0.56 / BW : Math.max(W * 0.27, H * 0.33) / BW;
      hops.forEach(function (h) { h.z = h.x % 1 ? wide : near; }); tags = NAMES.map(function (_, i) { return tag(i); });
      if (!crowd.length) for (var i = 0; i < (phone ? 9 : 20); i++) crowd.push({ x: rnd(-1, 2) * PX, y: rnd(-1, 2) * PY, k: rnd(1.6, 3.2), next: rnd(1, 3), wait: 0, tag: i });
      if (!bits.length) for (i = 0; i < (phone ? 26 : 60); i++) bits.push({ x: Math.random(), y: Math.random(), r: rnd(3, 7), v: rnd(0.035, 0.09), p: rnd(0, 6.283), c: ["#f4c6d0", "#f0c850", "#fff1d6", "#e8a3a8", "#d4921f"][i % 5], round: i % 3 });
    }
    function thread(x0, y0, x1, y1, bow, grow) {
      if (grow <= 0) return; var mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      c.moveTo(x0, y0); for (var i = 1; i <= 12 * grow; i++) { var k = i / 12, u = 1 - k; if (bow) c.lineTo(u * u * x0 + 2 * u * k * mx + k * k * x1, u * u * y0 + 2 * u * k * (my - 190) + k * k * y1); else c.lineTo(x0 + (x1 - x0) * k + Math.sin(k * 6.283) * 42, y0 + (y1 - y0) * k); }
    }
    function burst() { var x = rnd(W * 0.08, W * 0.92), y = rnd(H * 0.06, H * 0.5), col = ["#ffe08a", "#f7b7c5", "#fff4dc", "#f2a65a"][Math.random() * 4 | 0]; for (var i = 0; i < 36; i++) { var a = i / 36 * 6.283, v = rnd(110, 230); sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, l: rnd(0.9, 1.6), c: col }); } }

    function draw(now) {
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; if (!calm && (t > 0 || art[which(0, 0)].complete || now > born + 2500)) t += dt; if (calm) t = 9;
      var cam = camera(), z = cam.z, ox = W / 2 - cam.x * z, oy = H * (phone ? 0.38 : 0.42) - cam.y * z, x0 = Math.floor(-ox / z / PX) - 1, x1 = Math.ceil((W - ox) / z / PX), y0 = Math.floor(-oy / z / PY) - 1, y1 = Math.ceil((H - oy) / z / PY), x, y;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.fillStyle = "#1a0d06"; c.fillRect(0, 0, W, H);
      c.setTransform(dpr * z, 0, 0, dpr * z, dpr * ox, dpr * oy);
      for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) { var im = art[which(x, y)]; if (im.complete && im.naturalWidth) c.drawImage(im, x * PX, y * PY, BW, BH); else { c.fillStyle = "#33200f"; c.beginPath(); c.roundRect(x * PX, y * PY, BW, BH, 38); c.fill(); } }
      /* Gold threads tie every board to the next. */
      c.beginPath(); for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) { var g = calm ? 1 : Math.min(1, Math.max(0, (t - 0.7 - (Math.abs(x) + Math.abs(y)) * 0.14) / 0.7)); thread(x * PX + BW - 130, y * PY + 270, (x + 1) * PX + 120, y * PY + 270, 1, g); if (hash(x, y, 9) < 0.62) thread(x * PX + BW / 2, y * PY + BH - 70, x * PX + BW / 2 - 20, (y + 1) * PY + 60, 0, g); }
      c.lineCap = c.lineJoin = "round"; c.strokeStyle = "rgba(255,214,90,.28)"; c.lineWidth = 44; c.stroke(); c.strokeStyle = "#ffe07a"; c.lineWidth = 17; c.stroke();

      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      function put(i, wx, wy) { var g = tags[mod(i, tags.length)], sx = wx * z + ox, sy = wy * z + oy; if (sx > -g.w && sx < W && sy > -g.h && sy < H) c.drawImage(g.a, sx, sy, g.w, g.h); }
      for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) for (var p = 0; p < 3; p++) { var h1 = hash(x, y, p), h2 = hash(y, x, p + 3), s = 0.35 + h1 * 0.5, a = t * s + h2 * 6.283; put(20 + Math.floor(hash(x, y, p + 6) * (tags.length - 20)), x * PX + BW * (0.12 + 0.68 * h1 + 0.11 * Math.sin(a)), y * PY + BH * (0.1 + 0.26 * p + 0.14 * h2 + 0.1 * Math.cos(a * 1.3))); }
      follow(cam, calm ? 0 : dt); crowd.forEach(function (o) { put(o.tag, o.x, o.y); });

      bits.forEach(function (b) { b.y += b.v * dt; if (b.y > 1.03) { b.y = -0.03; b.x = Math.random(); } var r = t * 1.6 + b.p; c.save(); c.translate((b.x + Math.sin(r * 0.5) * 0.02) * W, b.y * H); c.rotate(r); c.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(r * 0.8))); c.fillStyle = b.c; c.beginPath(); if (b.round) c.ellipse(0, 0, b.r, b.r * 0.62, 0, 0, 6.283); else c.rect(-b.r * 0.7, -b.r * 0.4, b.r * 1.4, b.r * 0.8); c.fill(); c.restore(); });
      if (!calm && t > boom) { burst(); boom = t + rnd(0.8, 1.8); }
      sparks = sparks.filter(function (o) { o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= 0.975; o.vy = o.vy * 0.975 + 46 * dt; var k = 1 - o.t / o.l; if (k <= 0) return false; c.globalAlpha = k; c.fillStyle = o.c; c.beginPath(); c.arc(o.x, o.y, 3 * k + 0.5, 0, 6.283); c.fill(); return true; });
      if (!calm) raf = requestAnimationFrame(draw);
    }
    var born = performance.now();
    function redo() { layout(); if (calm) draw(performance.now()); }
    layout(); draw(born); if (document.fonts) document.fonts.ready.then(redo); addEventListener("resize", redo);
    box.addEventListener("close", function () { cancelAnimationFrame(raf); removeEventListener("resize", redo); document.documentElement.style.overflow = ""; box.remove(); css.remove(); if (back && back.focus) back.focus({ preventScroll: true }); });
  };
})();
