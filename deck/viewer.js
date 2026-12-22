// Sermon Deck public viewer (December 1, 2026). Opens /deck/#<token>.
//
// Two calls, both to the app's own Supabase project with its public (publishable) key:
//   POST /functions/v1/deck-public {action: "view", token}  -> title, version, live place, 15 minute picture addresses
//   POST /rest/v1/rpc/get_public_deck_position {p_token}   -> {v, live, n, black}, or null once the owner turns the link off
// While the presenter has the screen black, a viewer who follows sees a black slide too (December 22, 2026).
// The position is polled every 4 s while the presenter is live and every 20 s otherwise, and not at all while the
// tab is hidden. The pictures are fetched again when the owner updates the slides or the addresses near expiry.
(function () {
  "use strict";

  var SUPABASE_URL = "https://wokvqbxkzugceuvcrsyl.supabase.co";
  var PUBLIC_KEY = "sb_publishable_EicCpT2N_LkzYKOpXA0DMw_PbhAyfdW";
  var TOKEN = /^[A-Za-z0-9_-]{43}$/;
  var LIVE_MS = 4000;
  var IDLE_MS = 20000;

  var el = function (id) {
    return document.getElementById(id);
  };
  var viewer = el("viewer");
  var stage = el("stage");
  var img = el("slide");
  var message = el("message");
  var controls = el("controls");
  var count = el("count");
  var prev = el("prev");
  var next = el("next");
  var followButton = el("follow");
  var fullscreenButton = el("fullscreen");
  var retryButton = el("retry");
  var liveChip = el("live-chip");
  var title = el("deck-title");

  var token = (location.hash || "").replace(/^#/, "");
  var state = {
    slides: [],
    index: 0,
    version: 0,
    live: false,
    liveIndex: null,
    black: false,
    follow: true,
    expiresAt: 0,
    timer: null,
    off: false,
  };

  function headers() {
    return { apikey: PUBLIC_KEY, "Content-Type": "application/json" };
  }

  function post(path, body) {
    return fetch(SUPABASE_URL + path, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify(body),
      cache: "no-store",
      credentials: "omit",
      referrerPolicy: "no-referrer",
    });
  }

  function say(strong, text) {
    message.textContent = "";
    if (strong) {
      var heading = document.createElement("strong");
      heading.textContent = strong;
      message.appendChild(heading);
    }
    message.appendChild(document.createTextNode(text));
    message.hidden = false;
  }

  function showOff() {
    state.off = true;
    clearTimeout(state.timer);
    viewer.dataset.state = "off";
    img.hidden = true;
    img.removeAttribute("src");
    controls.hidden = true;
    followButton.hidden = true;
    fullscreenButton.hidden = true;
    retryButton.hidden = true;
    liveChip.hidden = true;
    title.textContent = "Sermon Deck";
    document.title = "Sermon Deck · MyBibleLens";
    say(
      "This link is off",
      "The person who shared these slides turned the link off, or the link is not complete."
    );
  }

  function showTrouble() {
    viewer.dataset.state = "error";
    if (!state.slides.length) {
      img.hidden = true;
      say("The slides did not load", "Check your connection, then try again.");
    }
    retryButton.hidden = false;
  }

  function render() {
    var total = state.slides.length;
    if (!total) return;
    state.index = Math.max(0, Math.min(state.index, total - 1));
    var src = state.slides[state.index];
    viewer.dataset.state = "ready";
    message.hidden = true;
    retryButton.hidden = true;
    controls.hidden = false;
    fullscreenButton.hidden = !document.fullscreenEnabled;
    if (src) {
      if (img.getAttribute("src") !== src) {
        img.classList.add("is-loading");
        img.src = src;
      }
      img.hidden = false;
    }
    // Someone who looks back on their own keeps their slide; only the followed one goes dark.
    var dark = state.live && state.follow && state.black;
    stage.classList.toggle("is-black", dark);
    img.alt = dark
      ? "The presenter made the screen black"
      : "Slide " + (state.index + 1) + " of " + total;
    count.textContent = "Slide " + (state.index + 1) + " of " + total;
    prev.disabled = state.index === 0;
    next.disabled = state.index === total - 1;
    liveChip.hidden = !(state.live && state.follow);
    followButton.hidden = !(state.live && !state.follow && state.liveIndex !== null);
    // Warm the neighbours so a step feels instant.
    [state.index - 1, state.index + 1].forEach(function (n) {
      if (state.slides[n]) new Image().src = state.slides[n];
    });
  }

  function applyPosition(position) {
    state.live = position.live === true;
    state.liveIndex = typeof position.n === "number" ? position.n : null;
    state.black = position.black === true;
    if (state.live && state.follow && state.liveIndex !== null) state.index = state.liveIndex;
    if (!state.live) state.follow = true;
  }

  function loadSlides() {
    return post("/functions/v1/deck-public", { action: "view", token: token }).then(
      function (response) {
        if (response.status === 404) return showOff();
        if (!response.ok) throw new Error("HTTP_" + response.status);
        return response.json().then(function (data) {
          if (!data || !Array.isArray(data.slides) || !data.slides.length) return showOff();
          state.off = false;
          state.slides = data.slides;
          state.version = Number(data.version) || 0;
          state.expiresAt = Date.now() + (Number(data.expiresIn) || 900) * 1000;
          var name = String(data.title || "Sermon Deck");
          title.textContent = name;
          document.title = name + " · MyBibleLens";
          applyPosition(data);
          render();
        });
      }
    );
  }

  function poll() {
    clearTimeout(state.timer);
    if (state.off || document.hidden) return;
    post("/rest/v1/rpc/get_public_deck_position", { p_token: token })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP_" + response.status);
        return response.json();
      })
      .then(function (position) {
        if (!position) return showOff();
        var stale = position.v !== state.version || Date.now() > state.expiresAt - 120000;
        if (stale) return loadSlides();
        applyPosition(position);
        render();
      })
      .catch(function () {
        // A dropped poll is quiet; the next one tries again.
      })
      .then(schedule);
  }

  function schedule() {
    clearTimeout(state.timer);
    if (state.off || document.hidden) return;
    var wait = (state.live ? LIVE_MS : IDLE_MS) + Math.floor(Math.random() * 800);
    state.timer = setTimeout(poll, wait);
  }

  function step(delta) {
    if (!state.slides.length) return;
    state.index += delta;
    if (state.live) state.follow = state.index === state.liveIndex;
    render();
  }

  img.addEventListener("load", function () {
    img.classList.remove("is-loading");
  });
  img.addEventListener("error", function () {
    // An address past its time: fetch fresh ones once.
    img.classList.remove("is-loading");
    if (Date.now() > state.expiresAt - 120000) loadSlides().catch(showTrouble);
  });
  prev.addEventListener("click", function () {
    step(-1);
  });
  next.addEventListener("click", function () {
    step(1);
  });
  followButton.addEventListener("click", function () {
    state.follow = true;
    if (state.liveIndex !== null) state.index = state.liveIndex;
    render();
  });
  fullscreenButton.addEventListener("click", function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (viewer.requestFullscreen) viewer.requestFullscreen().catch(function () {});
  });
  retryButton.addEventListener("click", function () {
    start();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") {
      event.preventDefault();
      step(1);
    } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
      event.preventDefault();
      step(-1);
    }
  });
  var touchX = null;
  img.addEventListener(
    "touchstart",
    function (event) {
      touchX = event.touches[0].clientX;
    },
    { passive: true }
  );
  img.addEventListener(
    "touchend",
    function (event) {
      if (touchX === null) return;
      var dx = event.changedTouches[0].clientX - touchX;
      touchX = null;
      if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
    },
    { passive: true }
  );
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) poll();
    else clearTimeout(state.timer);
  });
  window.addEventListener("hashchange", function () {
    location.reload();
  });

  function start() {
    if (!TOKEN.test(token)) return showOff();
    retryButton.hidden = true;
    loadSlides()
      .then(schedule)
      .catch(function () {
        showTrouble();
      });
  }

  start();
})();
