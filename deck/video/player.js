/* The YouTube player for a video on a Sermon Deck slide (see index.html). #v=<video id>&start=<s>&end=<s> */
(function () {
  "use strict";
  const asked = new URLSearchParams(window.location.hash.slice(1));
  const id = asked.get("v") || "";
  if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return;
  const seconds = (name) => (/^\d{1,6}$/.test(asked.get(name) || "") ? asked.get(name) : null);

  const params = new URLSearchParams({
    autoplay: "1",
    playsinline: "1",
    rel: "0",
    modestbranding: "1",
  });
  if (seconds("start")) params.set("start", seconds("start"));
  if (seconds("end")) params.set("end", seconds("end"));

  const frame = document.createElement("iframe");
  frame.src = "https://www.youtube-nocookie.com/embed/" + id + "?" + params.toString();
  frame.title = "YouTube";
  frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  frame.allowFullscreen = true;
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  document.body.append(frame);
})();
