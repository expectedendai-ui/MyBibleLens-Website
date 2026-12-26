/* The living Scripture Canvas on the home page. Backgrounds are painted by the app's own painter (mbl-scenes.js). Verses: KJV. */
(function () {
  "use strict";
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  var STK = "mockups/assets/canvas/stickers/";
  var WHO = { Serena: "#C2416B", Ella: "#B5651D", Ava: "#7A3E6D" };
  var KJV = {
    "1 Peter 5:7": "Casting all your care upon him; for he careth for you.",
    "Isaiah 26:3": "Thou wilt keep him in perfect peace, whose mind is stayed on thee: because he trusteth in thee.",
    "Psalms 56:3": "What time I am afraid, I will trust in thee.",
    "John 14:18": "I will not leave you comfortless: I will come to you.",
    "1 John 4:19": "We love him, because he first loved us.",
    "Proverbs 17:17": "A friend loveth at all times, and a brother is born for adversity.",
    "John 15:12": "This is my commandment, That ye love one another, as I have loved you.",
    "1 Corinthians 16:14": "Let all your things be done with charity.",
    "Colossians 3:14": "And above all these things put on charity, which is the bond of perfectness.",
    "Psalms 119:105": "Thy word is a lamp unto my feet, and a light unto my path.",
    "Lamentations 3:23": "They are new every morning: great is thy faithfulness.",
    "Isaiah 60:1": "Arise, shine; for thy light is come, and the glory of the LORD is risen upon thee.",
    "Matthew 5:14": "Ye are the light of the world. A city that is set on an hill cannot be hid.",
    "Psalms 23:1": "The LORD is my shepherd; I shall not want.",
    "John 10:11": "I am the good shepherd: the good shepherd giveth his life for the sheep.",
    "John 10:27": "My sheep hear my voice, and I know them, and they follow me:",
    "Matthew 5:4": "Blessed are they that mourn: for they shall be comforted.",
    "Psalms 34:18": "The LORD is nigh unto them that are of a broken heart; and saveth such as be of a contrite spirit.",
    "Psalms 147:3": "He healeth the broken in heart, and bindeth up their wounds.",
    "Psalms 118:24": "This is the day which the LORD hath made; we will rejoice and be glad in it.",
    "Philippians 4:4": "Rejoice in the Lord alway: and again I say, Rejoice.",
    "Psalms 27:1": "The LORD is my light and my salvation; whom shall I fear? the LORD is the strength of my life; of whom shall I be afraid?",
    "2 Timothy 1:7": "For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.",
    "Psalms 34:8": "O taste and see that the LORD is good: blessed is the man that trusteth in him.",
    "Philippians 4:13": "I can do all things through Christ which strengtheneth me.",
    "Psalms 16:11": "Thou wilt shew me the path of life: in thy presence is fulness of joy; at thy right hand there are pleasures for evermore.",
    "Romans 15:13": "Now the God of hope fill you with all joy and peace in believing, that ye may abound in hope, through the power of the Holy Ghost.",
    "Matthew 11:28": "Come unto me, all ye that labour and are heavy laden, and I will give you rest.",
    "John 8:12": "Then spake Jesus again unto them, saying, I am the light of the world: he that followeth me shall not walk in darkness, but shall have the light of life."
  };
  var SCENES = [
    ["Pixel blocks", "pixel", ["#fdf6f4", "#f4dfe0", "#e3c2c6", "#d4af37"]], ["Mesh glow", "mesh", ["#f4c6d0", "#f6dcc0", "#f0c850"]],
    ["Night sky", "stars", ["#2a1420", "#f4c6d0"]], ["Still waters", "waves", ["#b8648a", "#e8a48f", "#f9e1d3"]],
    ["Golden dawn", "dawn", ["#f4c6d0", "#f0a07a", "#fff0e0"]], ["Desert dunes", "dunes", ["#fbeee6", "#f1cdbd", "#e2a99a", "#c98a7a"]],
    ["Candlelight", "candle", ["#1c110a", "#f0b450"]], ["Marble", "marble", ["#fbf6f2", "#d4af37"]],
    ["Stained glass", "glass", ["#e8a3a8", "#f4d9a0", "#d4af37", "#b8648a"]], ["Linen weave", "linen", ["#f3eadb", "#c9a46a"]],
    ["Terrazzo", "terrazzo", ["#fbf3ee", "#e8a3a8", "#d4af37", "#c9b8a8"]]
  ];
  var AIRS = [["None", ""], ["Falling petals", "petals"], ["Butterflies", "butterflies"], ["Fireflies", "fireflies"], ["Lanterns", "lanterns"], ["Snowfall", "snow"], ["Twinkling lights", "sparkle"], ["Falling leaves", "leaves"], ["Rain", "rain"]];

  function sceneOf(name) { return SCENES.filter(function (s) { return s[0] === name; })[0]; }
  function paint(cv, s, w, h) {
    var d = Math.min(Math.ceil(devicePixelRatio || 1), 2); cv.width = w * d; cv.height = h * d;
    var c = cv.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0);
    window.MBLScenes.paintScene(c, w, h, { id: s[1], colors: s[2] }, w < 150 ? 0.3 : 1.3);
  }
  /* Two canvases that cross-fade, so changing the background never flashes. */
  function backdrop(root) {
    var a = el("canvas", "lv-scene"), b = el("canvas", "lv-scene"), now = null; root.prepend(a, b);
    function set(name) { now = name; paint(b, sceneOf(name), root.clientWidth, root.clientHeight); b.classList.add("on"); a.classList.remove("on"); var t = a; a = b; b = t; }
    return { set: set, redo: function () { if (now) paint(a, sceneOf(now), root.clientWidth, root.clientHeight); }, name: function () { return now; } };
  }
  function glow(color, r) { var c = el("canvas"); c.width = c.height = r * 2; var g = c.getContext("2d"), q = g.createRadialGradient(r, r, 0, r, r, r); q.addColorStop(0, color); q.addColorStop(0.25, color); q.addColorStop(1, "transparent"); g.fillStyle = q; g.fillRect(0, 0, r * 2, r * 2); return c; }
  /* What drifts behind the notes. */
  function air(root) {
    var cv = el("canvas", "lv-air"), c = cv.getContext("2d"), kind = "", ps = [], W, H, on = false, last = 0, fly = glow("rgba(255,232,140,.95)", 16), lamp = glow("rgba(255,170,60,.75)", 34);
    cv.setAttribute("aria-hidden", "true"); root.append(cv);
    function size() { W = root.clientWidth; H = root.clientHeight; var d = Math.min(devicePixelRatio || 1, 1.5); cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); }
    function set(k) {
      kind = k; var n = { petals: 26, snow: 60, leaves: 18, rain: 90, fireflies: 30, sparkle: 34, lanterns: 13, butterflies: 9 }[k] || 0;
      ps = []; for (var i = 0; i < n; i++) ps.push({ x: Math.random() * W, y: Math.random() * H, s: 0.6 + Math.random() * 0.8, p: Math.random() * 6.28, v: 0.7 + Math.random() * 0.6 }); draw(0, 0);
    }
    function draw(t, dt) {
      c.clearRect(0, 0, W, H);
      if (kind === "rain") { c.fillStyle = "rgba(40,30,50,.28)"; c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 1.4; }
      ps.forEach(function (p) {
        var s = p.s, sway = Math.sin(t * 0.9 * p.v + p.p);
        c.save();
        if (kind === "petals" || kind === "leaves") {
          p.y += 34 * p.v * dt; p.x += sway * 16 * dt; c.translate(p.x, p.y); c.rotate(p.p + t * 0.7 * p.v); c.scale(s, s * (0.45 + 0.55 * Math.abs(Math.cos(t * p.v + p.p))));
          c.fillStyle = kind === "petals" ? (p.p > 3 ? "#e0708f" : "#f7a8c0") : (p.p > 3 ? "#c2701f" : "#dc9a35");
          c.beginPath(); c.moveTo(0, -13); c.quadraticCurveTo(13, -2, 0, 13); c.quadraticCurveTo(-13, -2, 0, -13); c.fill();
        } else if (kind === "snow") { p.y += 38 * p.v * dt; p.x += sway * 12 * dt; c.fillStyle = "#fff"; c.shadowColor = "rgba(120,80,90,.5)"; c.shadowBlur = 3; c.beginPath(); c.arc(p.x, p.y, 3.4 * s, 0, 7); c.fill(); }
        else if (kind === "rain") { p.y += 620 * p.v * dt; p.x -= 60 * dt; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - 2, p.y + 17 * s); c.stroke(); }
        else if (kind === "fireflies") { p.x += Math.cos(t * 0.5 * p.v + p.p) * 16 * dt; p.y += sway * 14 * dt; c.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(t * p.v + p.p)); c.drawImage(fly, p.x - 14 * s, p.y - 14 * s, 28 * s, 28 * s); }
        else if (kind === "sparkle") { var k = Math.abs(Math.sin(t * p.v + p.p)); c.translate(p.x, p.y); c.scale(s * k, s * k); c.fillStyle = p.p > 2 ? "#e8b52e" : "#fff"; c.beginPath(); for (var j = 0; j < 4; j++) { c.rotate(Math.PI / 2); c.moveTo(0, -13); c.quadraticCurveTo(1.5, -1.5, 13, 0); c.lineTo(0, 0); } c.fill(); if (k < 0.04) { p.x = Math.random() * W; p.y = Math.random() * H; } }
        else if (kind === "lanterns") { p.y -= 20 * p.v * dt; p.x += sway * 7 * dt; c.translate(p.x, p.y); c.scale(s * 1.25, s * 1.25); c.drawImage(lamp, -34, -34); var g = c.createLinearGradient(0, -14, 0, 14); g.addColorStop(0, "#f39a35"); g.addColorStop(1, "#ffe9a6"); c.fillStyle = g; c.beginPath(); c.moveTo(-8, -13); c.quadraticCurveTo(0, -18, 8, -13); c.lineTo(10, 11); c.lineTo(-10, 11); c.fill(); c.fillStyle = "#8a4a14"; c.fillRect(-7, 11, 14, 2.5); }
        else if (kind === "butterflies") { p.x += Math.cos(t * 0.35 * p.v + p.p) * 42 * dt; p.y += Math.sin(t * 0.8 * p.v + p.p * 2) * 26 * dt; var f = 0.25 + 0.75 * Math.abs(Math.sin(t * 6 * p.v + p.p)); c.translate(p.x, p.y); c.rotate(sway * 0.35); c.scale(s * 1.3, s * 1.3); [-1, 1].forEach(function (m) { c.save(); c.scale(m * f, 1); c.fillStyle = p.p > 3 ? "#e88a3a" : "#d2668c"; c.strokeStyle = "#5a2a1a"; c.lineWidth = 1; c.beginPath(); c.ellipse(8, -5, 8, 7, -0.5, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(6, 6, 5.5, 5, 0.5, 0, 7); c.fill(); c.stroke(); c.restore(); }); c.fillStyle = "#3d1f12"; c.fillRect(-1, -8, 2, 17); }
        c.restore();
        if (p.y > H + 30) { p.y = -25; p.x = Math.random() * W; } if (p.y < -60) { p.y = H + 40; p.x = Math.random() * W; } if (p.x > W + 40) p.x = -30; if (p.x < -40) p.x = W + 30;
      });
    }
    function loop(ms) { if (!on) return; var dt = Math.min(0.05, (ms - last) / 1000 || 0); last = ms; draw(ms / 1000, dt); requestAnimationFrame(loop); }
    size();
    return { set: set, kind: function () { return kind; }, size: function () { var k = kind; size(); set(k); }, run: function (v) { if (calm) return; if (v && !on) { on = true; last = performance.now(); requestAnimationFrame(loop); } else if (!v) on = false; } };
  }
  var SVGNS = "http://www.w3.org/2000/svg";
  function svg(root) { var s = document.createElementNS(SVGNS, "svg"); s.setAttribute("class", "lv-threads"); s.setAttribute("aria-hidden", "true"); root.append(s); return s; }
  function line(s, color) { var p = document.createElementNS(SVGNS, "path"); p.setAttribute("pathLength", "1"); p.setAttribute("stroke", color); s.append(p); return p; }
  function curve(p, x1, y1, x2, y2) { var m = (x2 - x1) * 0.5; p.setAttribute("d", Math.abs(x2 - x1) > Math.abs(y2 - y1) ? "M" + x1 + " " + y1 + "C" + (x1 + m) + " " + y1 + " " + (x2 - m) + " " + y2 + " " + x2 + " " + y2 : "M" + x1 + " " + y1 + "C" + x1 + " " + (y1 + (y2 - y1) / 2) + " " + x2 + " " + (y2 - (y2 - y1) / 2) + " " + x2 + " " + y2); }
  function cardHtml(ref) { return "<b>" + ref + " · KJV</b><p>" + KJV[ref] + "</p>"; }
  function cursor(root, name, color) { var c = color || WHO[name], e = el("div", "lv-cur", '<svg viewBox="0 0 252 276"><path d="M10 10 L238 126 Q254 138 236 148 Q148 180 92 260 Q78 276 70 257 Z" fill="' + c + '" stroke="#fff" stroke-width="14" stroke-linejoin="round"/></svg><em>' + name + "</em>"); e.style.setProperty("--c", c); e.setAttribute("aria-hidden", "true"); e.style.transform = "translate(-80px,-80px)"; root.append(e); return e; }
  function seen(node, fn) { new IntersectionObserver(function (es) { fn(es[es.length - 1].isIntersecting); }, { rootMargin: "60px" }).observe(node); }
  function onResize(node, fn) { var t, w = node.clientWidth, h = node.clientHeight; new ResizeObserver(function () { if (Math.abs(node.clientWidth - w) < 2 && Math.abs(node.clientHeight - h) < 2) return; w = node.clientWidth; h = node.clientHeight; clearTimeout(t); t = setTimeout(fn, 160); }).observe(node); }

  /* The wall of boards (mbl-wall.js) is built with the same pieces. */
  window.MBLKit = { calm: calm, STK: STK, el: el, paint: paint, backdrop: backdrop, air: air, svg: svg, line: line, curve: curve, cardHtml: cardHtml, cursor: cursor, onResize: onResize };

  /* ===== The waitlist: one form written in the page, copied to the bottom of it ===== */
  (function () {
    var hero = $("#hero"), form = $("#hero .wl-form"), slot = $(".wl-end .wl-slot"); if (!form) return;
    slot.append(form.cloneNode(true));
    var forms = document.querySelectorAll(".wl-form"), draft = !!$(".wl-draft"), link = "https://mybiblelens.us/", busy = false, script;
    var invite = (new URLSearchParams(location.search).get("invite") || "").slice(0, 20), KEEP = "mbl_waitlist";
    function say(key) { return window.MBLT(key); }
    /* A spot or a link we don't have stays hidden: an email already on the list only hears that it is on it. */
    function done(spot, code) {
      if (code) link = "https://mybiblelens.us/?invite=" + code;
      forms.forEach(function (g) {
        hero.classList.add("joined"); $("form", g).hidden = true; $(".wl-done", g).hidden = false; $(".wl-spot", g).hidden = !spot;
        if (spot) $(".wl-spot b", g).textContent = Number(spot).toLocaleString();
        $(".wl-inv", g).hidden = !code; $(".wl-share", g).hidden = !navigator.share;
      });
    }
    function copy() {
      var b = this, back = b.innerHTML;
      if (navigator.clipboard) navigator.clipboard.writeText(link).then(function () { b.textContent = say("wl.copied"); setTimeout(function () { b.innerHTML = back; }, 1800); }, function () {});
    }
    function give() {
      if (!navigator.share) return copy.call(this);
      navigator.share({ title: "MyBibleLens", text: say("hero.tagline"), url: link }).catch(function () {});
    }
    /* Cloudflare's person check loads only once somebody starts on the form, so reading the page calls nobody. */
    function person() {
      return (script = script || new Promise(function (ok, no) {
        var s = document.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.onload = ok; s.onerror = function () { script = null; s.remove(); no(new Error("check")); }; document.head.append(s);
      }));
    }
    function token(box) {
      return person().then(function () {
        return new Promise(function (ok, no) {
          var id = window.turnstile.render(box, { sitekey: hero.dataset.check, action: "join", appearance: "interaction-only", callback: function (t) { ok(t); setTimeout(function () { window.turnstile.remove(id); }, 0); }, "error-callback": function () { no(new Error("check")); setTimeout(function () { window.turnstile.remove(id); }, 0); return true; } });
        });
      });
    }
    forms.forEach(function (f, i) {
      var input = $("input", f), bad = $(".wl-bad", f), send = $("form button", f); bad.id = "wl-bad-" + i; input.setAttribute("aria-describedby", bad.id);
      function wrong(key) { bad.textContent = say(key); bad.hidden = false; if (key === "wl.bad") { input.setAttribute("aria-invalid", "true"); input.focus(); } }
      input.addEventListener("input", function () { bad.hidden = true; input.removeAttribute("aria-invalid"); });
      input.addEventListener("focus", function () { if (hero.dataset.check) person().catch(function () {}); });
      $("form", f).addEventListener("submit", function (e) {
        e.preventDefault(); if (busy) return;
        if (!input.value.trim() || !input.checkValidity()) return wrong("wl.bad");
        if (!hero.dataset.check) { if (!draft) return wrong("wl.oops"); done(214, "sample"); return $(".wl-done h2", f).focus(); }
        busy = true; bad.hidden = true; send.setAttribute("aria-busy", "true");
        token($(".wl-check", f)).then(function (t) {
          return fetch(hero.dataset.join, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: input.value.trim(), language: window.MBLT("code"), invite: invite, token: t }) });
        }).then(function (r) { return r.json(); }).then(function (r) {
          if (!r.ok) return wrong(r.error === "email" ? "wl.bad" : "wl.oops");
          try { localStorage.setItem(KEEP, r.code || ""); } catch (x) {}
          done(r.spot, r.code); if (r.spot) show(total + 1); $(".wl-done h2", f).focus();
        }).catch(function () { wrong("wl.oops"); }).then(function () { busy = false; send.removeAttribute("aria-busy"); });
      });
      $(".wl-share", f).addEventListener("click", give);
      $(".wl-copy", f).addEventListener("click", copy);
    });
    /* How many are on the list, live. The true number shows from FLOOR up; before that, an invitation to be early.
       Passing a goal moves the page to the next one by itself, without end: after the last one here come 1,000,000,
       2,500,000, 5,000,000, 10,000,000 and so on. BIG is the headline goal, and the first with the full celebration. */
    var GOALS = [5000, 10000, 50000, 100000, 250000, 500000], BIG = 100000, FLOOR = 100, total = 0, shown = 0, news = null, tick;
    function num(n) { return Math.round(n).toLocaleString(); }
    function fill(key, n, g, h) { return say(key).replace("{n}", num(n)).replace("{g}", num(g)).replace("{h}", num(h)); }
    /* The cheer above the bar. A goal just passed is celebrated first, then the way to the next one. */
    function cheer(goal, before) {
      if (total >= goal * 0.85) return say("wl.near");
      if (total >= goal * 0.5 && total >= before * 1.2) return say("wl.half");
      return before ? fill("wl.hit", 0, before, goal) : "";
    }
    function next() {
      while (total >= GOALS[GOALS.length - 1]) GOALS.push(GOALS[GOALS.length - 3] * 10);
      return GOALS.find(function (g) { return g > total; });
    }
    function paintGoal(n) {
      var goal = next(), text = cheer(goal, GOALS[GOALS.indexOf(goal) - 1] || 0), early = total < FLOOR;
      forms.forEach(function (f) {
        $(".wl-goal", f).hidden = false; $(".wl-bar i", f).style.width = Math.max(2, Math.min(100, n / goal * 100)) + "%";
        $(".wl-in", f).textContent = early ? fill("wl.first", 0, goal, 0) : fill("wl.in", n, 0, 0); $(".wl-to", f).textContent = early ? "" : fill("wl.goal", 0, goal, 0);
        $(".wl-big", f).textContent = goal >= BIG ? "" : fill("wl.big", 0, BIG, 0);
        if (text !== news) { var hit = $(".wl-hit", f); hit.hidden = !text; hit.textContent = text; if (text && news !== null && !calm) { hit.classList.remove("wow"); void hit.offsetWidth; hit.classList.add("wow"); } }
      });
      news = text;
    }
    function show(n) {
      total = n; var won = GOALS[GOALS.indexOf(next()) - 1]; if (won >= BIG && n < won * 1.05) party(won); cancelAnimationFrame(tick); if (calm || document.hidden) return paintGoal(shown = n);
      var from = shown, at = performance.now(); (function step(now) { var k = Math.min(1, Math.max(0, now - at) / 1200); shown = Math.round(from + (n - from) * (1 - Math.pow(1 - k, 3))); paintGoal(shown); if (k < 1) tick = requestAnimationFrame(step); })(at);
    }
    function count() { if (!document.hidden) fetch(hero.dataset.join).then(function (r) { return r.json(); }).then(function (r) { if (r.ok && r.total > total) show(r.total); else if (r.ok && news === null) show(total); }).catch(function () {}); }
    /* 100,000, and every goal after it! Each visitor sees a goal's celebration once, only while it is fresh (up to 5% past the
       goal, so later visitors meet the email box first), and never in the middle of typing their email. */
    function party(goal, again) {
      if (!again) { try { if (localStorage.getItem("mbl_party") >= goal) return; } catch (x) {} if (busy || document.activeElement.type === "email" || $("dialog[open]")) return; try { localStorage.setItem("mbl_party", goal); } catch (x) {} }
      var s = el("script"); s.src = "assets/live/mbl-party.js"; s.onload = function () { window.MBLParty(say, give, goal); }; document.head.append(s);
    }
    if (location.hostname === "localhost" && /[?&]party\b/.test(location.search)) party(BIG, true);
    /* The words (MBLT) come from a script further down the page, so the first count waits for them. */
    if (hero.dataset.check) { document.addEventListener("DOMContentLoaded", count); setInterval(count, 30000); document.addEventListener("visibilitychange", count); } else if (draft) show(0);
    window.MBLGoal = show;

    var kept = null; try { kept = localStorage.getItem(KEEP); } catch (x) {}
    if (kept !== null && hero.dataset.check) done(0, /^[0-9a-f]{10}$/.test(kept) ? kept : "");
  })();

  /* ===== First screen: a study that builds itself around the waitlist ===== */
  (function () {
    var hero = $("#hero"), stage = $(".wl-stage"), hub = $(".wl-hub"), pause = $(".wl-pause"); if (!stage) return;
    var SHOW = [
      { scene: "Pixel blocks", air: "petals", thread: "#b6751d", cards: ["1 Peter 5:7", "Psalms 56:3", "John 14:18", "Isaiah 26:3"], more: ["Matthew 11:28", "Philippians 4:4"], stk: ["3d/06-dove", "3d/72-anchor-hope"] },
      { scene: "Night sky", air: "lanterns", thread: "#f0c850", cards: ["Psalms 119:105", "Isaiah 60:1", "Matthew 5:14", "Lamentations 3:23"], more: ["Psalms 27:1", "Psalms 118:24"], stk: ["3d/75-lamp", "3d/88-nativity-star"] },
      { scene: "Golden dawn", air: "butterflies", thread: "#a3483f", cards: ["1 John 4:19", "John 15:12", "Proverbs 17:17", "1 Corinthians 16:14"], more: ["Colossians 3:14", "Psalms 34:8"], stk: ["3d/92-love", "3d/03-lamb"] }
    ];
    var bg = backdrop(stage), wind = air(stage), sv = svg(stage), layer = el("div"), curs = Object.keys(WHO).map(function (n) { return cursor(stage, n); });
    sv.after(layer);
    var parts = [], turn = 0, run = 0, playing = !calm, visible = true;
    function small() { return hero.clientWidth <= 820; }
    /* A thread from a card to the sign-up box, tied again whenever the box grows. */
    function tie(p, x, y) {
      var W = hero.clientWidth, H = hero.clientHeight, hb = hub.getBoundingClientRect(), hr = hero.getBoundingClientRect(), l = hb.left - hr.left, t = hb.top - hr.top;
      if (small()) curve(p, x, y, W / 2 + (x - W / 2) * 0.3, y < H / 2 ? t + 10 : t + hb.height - 10); else {
        /* On a wide screen every thread ends on the side of the email box, or of the thank-you card that replaces it. */
        var b = [".wl-done", ".wl-row"].map(function (q) { return $(q, hub); }).filter(function (e) { return e && e.offsetHeight; })[0], r = b ? b.getBoundingClientRect() : hb;
        curve(p, x, y, x < W / 2 ? r.left - hr.left + 3 : r.right - hr.left - 3, r.top - hr.top + r.height * (y < H * 0.4 ? 0.3 : y > H * 0.6 ? 0.7 : 0.5));
      }
    }
    new ResizeObserver(function () { parts.forEach(function (p) { if (p.path) tie(p.path, p.x, p.y); }); }).observe(hub);
    function build(show) {
      layer.innerHTML = ""; sv.innerHTML = ""; parts = [];
      var m = small(), W = hero.clientWidth, H = hero.clientHeight, slots = m ? [[27, 11], [73, 14], [27, 84.5], [73, 83.5]] : [[14, 21], [86, 20], [12, 79], [87, 80], [11.5, 50], [88.5, 50]];
      var cw = m ? Math.min(W * 0.44, 230) : Math.max(180, Math.min(280, W * 0.19));
      layer.style.setProperty("--cw", cw + "px"); layer.style.fontSize = "";
      show.cards.concat(W < 1200 ? [] : show.more).forEach(function (ref, i) {
        var wrap = el("div", "lv-item"), card = el("div", "lv-card lv-drop", cardHtml(ref)); card.style.fontSize = (m ? 13 : Math.max(13.5, cw / 16.5)) + "px";
        wrap.style.left = slots[i][0] + "%"; wrap.style.top = slots[i][1] + "%"; wrap.style.setProperty("--rot", [-2, 2, 1.5, -2, 1, -1][i] + "deg"); wrap.append(card); layer.append(wrap);
        var x = slots[i][0] / 100 * W, y = slots[i][1] / 100 * H, p = line(sv, show.thread); tie(p, x, y);
        parts.push({ card: card, path: p, x: x, y: y });
      });
      show.stk.forEach(function (s, i) { var e = el("div", "lv-item", '<img class="lv-stk lv-drop" src="' + STK + s + '.webp" alt="">'); e.style.cssText = m ? "left:" + [52, 50][i] + "%;top:" + [21, 95][i] + "%;--sw:46px;display:" + (i || H < 860 ? "none" : "block") : "left:" + [27, 73][i] + "%;top:" + [11, 90][i] + "%;--sw:" + Math.min(92, W * 0.07) + "px"; layer.append(e); parts.push({ card: e.firstChild, stk: 1 }); });
    }
    function all() { parts.forEach(function (p) { p.card.classList.add("on"); if (p.path) p.path.classList.add("on"); }); }
    function wait(ms, id) { return new Promise(function (ok, no) { var left = ms, at = performance.now(); (function tick() { if (id !== run) return no(); var n = performance.now(); if (playing && visible && !document.hidden) left -= n - at; at = n; if (left <= 0) ok(); else setTimeout(tick, 60); })(); }); }
    function dress(s) { bg.set(s.scene); wind.set(s.air); hero.classList.toggle("day", s.scene !== "Night sky"); build(s); }
    async function play() {
      var id = ++run;
      try { for (;;) {
        var s = SHOW[turn % SHOW.length]; dress(s); await wait(250, id);
        for (var i = 0; i < parts.length; i++) {
          var p = parts[i];
          if (!p.stk) { var c = curs[i % 3]; c.style.transform = "translate(" + (p.x + 30) + "px," + (p.y + 26) + "px)"; await wait(i ? 420 : 150, id); }
          p.card.classList.add("on"); await wait(p.stk ? 260 : 330, id); if (p.path) p.path.classList.add("on");
        }
        await wait(5200, id); parts.forEach(function (p) { p.card.classList.remove("on"); if (p.path) p.path.classList.remove("on"); }); await wait(550, id); turn++;
      } } catch (e) { if (e) throw e; }
    }
    function still() { run++; var s = SHOW[turn % SHOW.length]; dress(s); all(); }
    function icon() { pause.innerHTML = playing ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>' : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>'; pause.setAttribute("aria-label", playing ? "Pause the moving board" : "Play the moving board"); }
    function sync() { wind.run(playing && visible); }
    pause.addEventListener("click", function () { playing = !playing; if (calm && playing) { calm = false; play(); } icon(); sync(); });
    icon(); seen(hero, function (v) { visible = v; sync(); });
    if (calm) still(); else play();
    onResize(hero, function () { wind.size(); if (calm) still(); else play(); });
    document.fonts.ready.then(function () { if (calm) still(); });
  })();

  /* ===== The board you can play with ===== */
  (function () {
    var root = $("#play"); if (!root) return;
    var I = { bg: "M12 3a9 9 0 1 0 0 18c1.7 0 2-1.2 1.4-2.2-.8-1.4.2-2.8 1.8-2.8H18a3 3 0 0 0 3-3c0-5.500-4-10-9-10zM7.500 12h.01M10 7.500h.01M15 7.500h.01", air: "M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9", verse: "M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM12 7v7M9.500 9.500h5", note: "M5 4h14v10l-5 6H5zM14 20v-6h5", stk: "M12 20s-7-4.500-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.500-7 10-7 10z", spot: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300L19 19M19 5l-1.700 1.700M6.700 17.300L5 19", quiz: "M9 9a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.200-1.500 2.400M12 17.500h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", play: "M8 5l11 7-11 7z" };
    var DOCK = [["bg", "Background"], ["air", "Effects"], ["verse", "Verse"], ["note", "Note"], ["stk", "Stickers"], ["spot", "Spotlight"], ["quiz", "Quiz"], ["play", "Play path"]];
    root.innerHTML = '<div class="pl-board"><div class="pl-world"></div><div class="pl-spot"></div><p class="pl-hint"></p><div class="pl-tray" hidden></div></div><div class="pl-dock" role="toolbar" aria-label="Canvas tools">' + DOCK.map(function (d) { return '<button type="button" data-tool="' + d[0] + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + I[d[0]] + '"/></svg>' + d[1] + "</button>"; }).join("") + "</div>";
    var board = $(".pl-board", root), world = $(".pl-world", root), tray = $(".pl-tray", root), hint = $(".pl-hint", root), bg = backdrop(world), wind = air(world), sv = svg(world);
    var btn = function (t) { return $('[data-tool="' + t + '"]', root); }, items = [], links = [], open = "", taken = false, visible = false, flying = 0, nextNote = 0, z = 1;
    function small() { return board.clientWidth < 640; }
    function place(it) { it.e.style.left = it.x * 100 + "%"; it.e.style.top = it.y * 100 + "%"; }
    function wire() { var W = world.clientWidth, H = world.clientHeight; links.forEach(function (l) { curve(l.p, l.a.x * W, l.a.y * H, l.b.x * W, l.b.y * H); }); }
    function add(cls, html, x, y, rot, label) {
      var e = el("div", "lv-item"), inner = el("div", cls + " lv-drop"); if (html instanceof Node) inner.append(html); else inner.innerHTML = html;
      e.append(inner); e.tabIndex = 0; e.setAttribute("role", "group"); e.setAttribute("aria-label", label + ". Drag it, or use the arrow keys."); e.style.setProperty("--rot", (rot || 0) + "deg");
      var it = { e: e, x: x, y: y, inner: inner }; place(it); world.append(e); items.push(it); requestAnimationFrame(function () { requestAnimationFrame(function () { inner.classList.add("on"); }); });
      e.addEventListener("pointerdown", function (ev) {
        if (flying) return; ev.preventDefault(); e.setPointerCapture(ev.pointerId); e.style.zIndex = ++z; var r = world.getBoundingClientRect(), ox = ev.clientX / r.width - it.x, oy = ev.clientY / r.height - it.y;
        function mv(m) { move(it, m.clientX / r.width - ox, m.clientY / r.height - oy); } function up() { e.removeEventListener("pointermove", mv); e.removeEventListener("pointerup", up); e.removeEventListener("pointercancel", up); }
        e.addEventListener("pointermove", mv); e.addEventListener("pointerup", up); e.addEventListener("pointercancel", up);
      });
      e.addEventListener("keydown", function (k) { var d = { ArrowLeft: [-0.03, 0], ArrowRight: [0.03, 0], ArrowUp: [0, -0.04], ArrowDown: [0, 0.04] }[k.key]; if (d) { k.preventDefault(); move(it, it.x + d[0], it.y + d[1]); } });
      if (items.length > 14) { var old = items.filter(function (i) { return !i.keep && i !== it; })[0]; if (old) { old.e.remove(); items.splice(items.indexOf(old), 1); } }
      return it;
    }
    function move(it, x, y) { it.x = Math.max(0.06, Math.min(0.94, x)); it.y = Math.max(0.08, Math.min(0.92, y)); place(it); wire(); }
    function join(a, b, c) { var l = { a: a, b: b, p: line(sv, c) }; links.push(l); setTimeout(function () { l.p.classList.add("on"); }, 500); }
    function reset() {
      items.forEach(function (i) { i.e.remove(); }); items = []; links = []; sv.innerHTML = ""; root.classList.remove("spot", "path"); cam(); btn("spot").removeAttribute("aria-pressed");
      var m = small(); world.style.setProperty("--cw", m ? "170px" : "250px"); world.style.fontSize = "";
      var P = m ? [[0.29, 0.2], [0.7, 0.44], [0.3, 0.7], [0.76, 0.17], [0.78, 0.72]] : [[0.2, 0.3], [0.52, 0.56], [0.82, 0.3], [0.5, 0.2], [0.2, 0.68]];
      ["Psalms 23:1", "John 10:11", "John 10:27"].forEach(function (r, i) { var it = add("lv-card", cardHtml(r) + '<span class="pl-num">' + (i + 1) + "</span>", P[i][0], P[i][1], [-2, 1, 2][i], r); it.inner.style.fontSize = m ? "13.5px" : "17px"; it.keep = 1; });
      var n = add("lv-note", "He knows me", P[3][0], P[3][1], 3, "Note: He knows me"), s = add("lv-stk", '<img src="' + STK + '3d/03-lamb.webp" alt="">', P[4][0], P[4][1], -6, "Lamb sticker"); n.keep = s.keep = 1; if (!m) s.inner.style.setProperty("--sw", "118px");
      join(items[0], items[1], "#b6751d"); join(items[1], items[2], "#b6751d"); wire();
    }
    function cam(it, k) { var W = world.clientWidth, H = world.clientHeight; world.style.transform = it ? "translate(" + (W / 2 - it.x * W * k) + "px," + (H / 2 - it.y * H * k) + "px) scale(" + k + ")" : ""; world.style.transformOrigin = "0 0"; }
    function free() { return [0.2 + Math.random() * 0.6, small() ? 0.55 + Math.random() * 0.3 : 0.7 + Math.random() * 0.15]; }
    function shut() { open = ""; tray.hidden = true; root.querySelectorAll("[aria-expanded]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); }); }
    function grid(list, make, pick) { var g = el("div", "pl-grid"); list.forEach(function (x) { var b = el("button"); b.type = "button"; make(b, x); b.addEventListener("click", function () { pick(x, b, g); }); g.append(b); }); return g; }
    function mark(b, g) { g.querySelectorAll("button").forEach(function (o) { o.setAttribute("aria-pressed", o === b); }); }
    var TRAY = {
      bg: function () { return grid(SCENES, function (b, s) { var c = el("canvas"); paint(c, s, 100, 44); b.append(c, s[0]); b.dataset.pick = s[0]; b.setAttribute("aria-pressed", bg.name() === s[0]); }, function (s, b, g) { bg.set(s[0]); mark(b, g); }); },
      air: function () { return grid(AIRS, function (b, a) { b.textContent = a[0]; b.dataset.pick = a[0]; b.setAttribute("aria-pressed", wind.kind() === a[1]); }, function (a, b, g) { wind.set(a[1]); mark(b, g); }); },
      verse: function () { return grid(["Psalms 34:8", "1 Peter 5:7", "Matthew 11:28", "Philippians 4:13", "John 15:12", "Psalms 118:24"], function (b, r) { b.textContent = r; b.dataset.pick = r; }, function (r) { var f = free(), it = add("lv-card", cardHtml(r), f[0], f[1], Math.random() * 6 - 3, r); it.inner.style.fontSize = small() ? "13.5px" : "16px"; shut(); }); },
      stk: function () { return grid(["3d/06-dove", "3d/03-lamb", "3d/07-lion", "pixel/104-open-bible", "3d/92-love", "3d/125-jeweled-crown", "pixel/06-dove", "3d/74-living-water", "renaissance/07-lion", "3d/88-nativity-star"], function (b, s) { b.innerHTML = '<img src="' + STK + s + '.webp" alt="">'; b.setAttribute("aria-label", s.replace(/^.*\d-/, "").replace(/-/g, " ") + " sticker"); b.dataset.pick = s; }, function (s) { var f = free(), it = add("lv-stk", '<img src="' + STK + s + '.webp" alt="">', f[0], f[1], Math.random() * 16 - 8, "Sticker"); it.inner.style.setProperty("--sw", small() ? "84px" : "112px"); }); },
      note: function () { var f = el("form", "", '<input maxlength="40" aria-label="Your note" placeholder="Write a note" /><button>Add</button>'); f.addEventListener("submit", function (e) { e.preventDefault(); var v = $("input", f).value.trim(); if (!v) return; var p = free(); add("lv-note lv-note--" + (nextNote++ % 3), document.createTextNode(v), p[0], p[1], Math.random() * 8 - 4, "Note"); shut(); }); return f; },
      quiz: function () {
        var q = el("div", "", '<h4>Psalms 23:1</h4><p class="q" style="text-align:left;color:inherit">The LORD is my <b>&nbsp;</b>; I shall not want.</p>'), say = el("p", "", "Which word is missing?"); say.setAttribute("role", "status");
        q.append(grid(["shall", "want", "shepherd", "LORD"], function (b, w) { b.textContent = w; b.dataset.pick = w; }, function (w, b, g) { if (w === "shepherd") { var s = $(".q b", q); s.textContent = w; s.className = "ok"; b.className = "yes"; g.querySelectorAll("button").forEach(function (o) { if (o !== b) o.className = "no"; }); say.textContent = "That is the word!"; } else { b.className = "no"; say.textContent = "Not that one. Try again."; } }), say); return q;
      }
    };
    async function flight(ok) {
      if (flying) return; var id = ++flying; shut(); root.classList.remove("spot"); btn("spot").removeAttribute("aria-pressed"); root.classList.add("path"); btn("play").setAttribute("aria-pressed", "true");
      var stops = items.slice(0, 3);
      for (var i = 0; i < 3 && flying === id; i++) { cam(stops[i], small() ? 1.7 : 2); await new Promise(function (r) { setTimeout(r, 2300); }); }
      cam(); btn("play").removeAttribute("aria-pressed"); setTimeout(function () { root.classList.remove("path"); flying = 0; if (ok) ok(); }, 1300);
    }
    $(".pl-dock", root).addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return; var t = b.dataset.tool;
      if (t === "play") return void flight();
      if (t === "spot") { shut(); var on = root.classList.toggle("spot"); b.setAttribute("aria-pressed", on); return; }
      if (open === t) return shut(); shut(); open = t; tray.className = "pl-tray" + (t === "quiz" ? " pl-quiz" : ""); tray.innerHTML = ""; tray.append(TRAY[t]()); tray.hidden = false; b.setAttribute("aria-expanded", "true"); if (t === "note" && taken) $("input", tray).focus();
    });
    root.addEventListener("keydown", function (e) { if (e.key === "Escape" && open) { var b = btn(open); shut(); b.focus(); } });
    board.addEventListener("pointermove", function (e) { var r = board.getBoundingClientRect(); $(".pl-spot", root).style.setProperty("--sx", e.clientX - r.left + "px"); $(".pl-spot", root).style.setProperty("--sy", e.clientY - r.top + "px"); });

    /* Until someone touches it, the board plays by itself, like a video. */
    var cur = cursor(root, "Serena"), STOP = {};
    function sleep(ms) { return new Promise(function (ok, no) { var left = ms, at = performance.now(); (function tick() { if (taken) return no(STOP); var n = performance.now(); if (visible && !document.hidden) left -= n - at; at = n; if (left <= 0) ok(); else setTimeout(tick, 50); })(); }); }
    async function to(node, dx, dy) { var r = node.getBoundingClientRect(), o = root.getBoundingClientRect(); cur.style.transform = "translate(" + (r.left - o.left + r.width * (dx || 0.5)) + "px," + (r.top - o.top + r.height * (dy || 0.5)) + "px)"; await sleep(900); }
    async function tap(node) { await to(node); cur.classList.add("tap"); await sleep(180); cur.classList.remove("tap"); node.click(); await sleep(420); }
    async function tool(t, pick) { var b = btn(t), d = b.parentNode; d.scrollLeft = b.offsetLeft - d.clientWidth / 2; await tap(b); if (pick) { var p = $('[data-pick="' + pick + '"]', tray); tray.scrollTop = p.offsetTop - 60; await sleep(150); await tap(p); } }
    async function drag(it, x, y) { await to(it.e); var x0 = it.x, y0 = it.y, r = world.getBoundingClientRect(), o = root.getBoundingClientRect(), i; cur.style.transition = "none"; for (i = 1; i <= 34; i++) { var k = i / 34; k = k * k * (3 - 2 * k); move(it, x0 + (x - x0) * k, y0 + (y - y0) * k); cur.style.transform = "translate(" + (r.left - o.left + it.x * r.width) + "px," + (r.top - o.top + it.y * r.height) + "px)"; await sleep(16); } cur.style.transition = ""; }
    async function demo() {
      try { for (;;) {
        await sleep(900); await drag(items[3], items[3].x + (small() ? -0.02 : 0.05), items[3].y + 0.05);
        await tool("stk", "3d/06-dove"); shut(); await tool("bg", "Night sky"); shut(); await tool("air", "Lanterns"); shut(); await sleep(1500);
        await tool("play"); await sleep(8800);
        await tool("bg", "Golden dawn"); shut(); await tool("air", "Butterflies"); shut(); await tool("quiz", "shepherd"); await sleep(1900); shut();
        await tool("spot"); await sleep(1700); await tap(btn("spot"));
        await tool("bg", "Pixel blocks"); shut(); await tool("air", "Falling petals"); shut(); await sleep(1400); reset();
      } } catch (e) { if (e !== STOP) throw e; }
    }
    function take() { if (taken) return; taken = true; cur.style.opacity = 0; hint.textContent = "Your turn. Drag anything."; setTimeout(function () { hint.style.opacity = 0; hint.style.transition = "opacity .5s"; }, 2600); }
    root.addEventListener("pointerdown", take, true); root.addEventListener("keydown", take, true); root.addEventListener("focusin", take);
    bg.set("Pixel blocks"); wind.set("petals"); reset();
    seen(root, function (v) { visible = v; wind.run(v); });
    onResize(board, function () { bg.redo(); wind.size(); wire(); });
    if (calm) { taken = true; cur.remove(); hint.textContent = "Drag anything. Tap a tool below."; } else { hint.textContent = "Watch Serena build. Tap to take over."; demo(); }
  })();

  /* ===== Build a board: tap a feeling, and verses arrive around it ===== */
  (function () {
    var stage = $("#build-stage"), chips = $("#build-chips"); if (!stage) return;
    var B = { Anxiety: ["Mesh glow", ["1 Peter 5:7", "Isaiah 26:3", "Psalms 56:3", "John 14:18"]], Grief: ["Candlelight", ["Matthew 5:4", "Psalms 34:18", "Psalms 147:3", "Matthew 11:28"]], Joy: ["Golden dawn", ["Psalms 118:24", "Philippians 4:4", "Psalms 34:8", "Lamentations 3:23"]], Fear: ["Night sky", ["2 Timothy 1:7", "Psalms 56:3", "Psalms 119:105", "Philippians 4:13"]] };
    var bg = backdrop(stage), sv = svg(stage), layer = el("div"), job = 0, now = "Anxiety", started = false; layer.setAttribute("aria-live", "polite"); stage.append(layer);
    function show(name) {
      now = name; var id = ++job, b = B[name], W = stage.clientWidth, H = stage.clientHeight; bg.set(b[0]); layer.innerHTML = ""; sv.innerHTML = "";
      chips.querySelectorAll("button").forEach(function (c) { c.setAttribute("aria-pressed", c.textContent === name); });
      var hub = el("div", "lv-item", '<div class="lv-hub lv-drop">' + name + "</div>"); hub.style.cssText = "left:50%;top:50%;z-index:2"; layer.append(hub);
      var list = b[1].map(function (r, i) { var x = [0.25, 0.75, 0.25, 0.75][i], y = [0.21, 0.21, 0.79, 0.79][i], e = el("div", "lv-item", '<div class="lv-card lv-drop">' + cardHtml(r) + "</div>"); e.style.cssText = "left:" + x * 100 + "%;top:" + y * 100 + "%;width:var(--cw)"; e.firstChild.style.width = "100%"; layer.append(e); var p = line(sv, b[0] === "Candlelight" || b[0] === "Night sky" ? "#f0c850" : "#b6751d"); curve(p, W / 2, H / 2, x * W, y * H); return [e.firstChild, p]; });
      function on(ms, f) { setTimeout(function () { if (id === job) f(); }, calm ? 0 : ms); }
      on(60, function () { hub.firstChild.classList.add("on"); }); list.forEach(function (l, i) { on(450 + i * 380, function () { l[1].classList.add("on"); }); on(650 + i * 380, function () { l[0].classList.add("on"); }); });
    }
    Object.keys(B).forEach(function (n) { var b = el("button", "", n); b.type = "button"; b.addEventListener("click", function () { show(n); }); chips.append(b); });
    seen(stage, function (v) { if (v && !started) { started = true; show(now); } }); onResize(stage, function () { if (started) show(now); });
  })();

  /* ===== Find a verse by its words ===== */
  (function () {
    var input = $("#find-verse"), out = $("#find-out"), count = $("#find-count"); if (!input) return;
    function go() {
      var words = input.value.toLowerCase().match(/[a-z']+/g) || [], hits = words.length ? Object.keys(KJV).filter(function (r) { var t = KJV[r].toLowerCase(); return words.every(function (w) { return t.indexOf(w) > -1; }); }) : [];
      out.innerHTML = ""; count.textContent = words.length ? "Verses with these words: " + hits.length : "Type any words you remember";
      hits.forEach(function (r) { var li = el("li", "", "<b>" + r + "</b>"), re = new RegExp("(" + words.join("|") + ")", "ig"); KJV[r].split(re).forEach(function (s, i) { li.append(i % 2 ? Object.assign(el("mark"), { textContent: s }) : s); }); out.append(li); });
    }
    input.addEventListener("input", go); go();
  })();
})();
