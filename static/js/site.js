/* CA-SafeFilter project page. No dependencies. */
(function () {
  "use strict";

  // ------------------------------------------------------------ explainer video
  var video = document.getElementById("explainer");
  var player = video && video.closest(".player");
  var cover = player && player.querySelector(".play-cover");
  var chapters = Array.prototype.slice.call(document.querySelectorAll(".chapters button"));

  function start(t) {
    if (!video) return;
    if (typeof t === "number") {
      try { video.currentTime = t; } catch (e) { /* metadata not ready yet: set it once it is */
        video.addEventListener("loadedmetadata", function once() { video.removeEventListener("loadedmetadata", once); video.currentTime = t; });
      }
    }
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  }

  if (video) {
    // Until the first play, the large button is the only control; the native bar appears once playback starts.
    if (cover) { video.controls = false; cover.addEventListener("click", function () { start(); }); }
    var begun = function () { player.classList.add("started"); video.controls = true; };
    video.addEventListener("play", begun);
    video.addEventListener("seeking", begun);

    chapters.forEach(function (b) {
      b.addEventListener("click", function () {
        start(parseFloat(b.getAttribute("data-t")));
        player.scrollIntoView({ block: "nearest", behavior: "smooth" });
      });
    });

    var times = chapters.map(function (b) { return parseFloat(b.getAttribute("data-t")); });
    var current = -1;
    video.addEventListener("timeupdate", function () {
      var t = video.currentTime + 0.25, k = -1;
      for (var i = 0; i < times.length; i++) if (t >= times[i]) k = i;
      if (!player.classList.contains("started")) k = -1;
      if (k === current) return;
      current = k;
      chapters.forEach(function (b, i) {
        b.classList.toggle("on", i === k);
        if (i === k) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
      });
    });
  }

  // ------------------------------------------------------------ short clips: play only while visible
  var clips = Array.prototype.slice.call(document.querySelectorAll("video[data-auto]"));
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (clips.length && !calm) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          var v = e.target;
          if (e.isIntersecting && e.intersectionRatio >= 0.35) {
            if (v.dataset.userPaused !== "1") { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
          } else if (!v.paused) {
            v.dataset.autoPaused = "1"; v.pause();
          }
        });
      }, { threshold: [0, 0.35, 0.75] });
      clips.forEach(function (v) {
        v.addEventListener("pause", function () {          // remember a pause the visitor asked for
          if (v.dataset.autoPaused === "1") { v.dataset.autoPaused = ""; return; }
          v.dataset.userPaused = "1";
        });
        v.addEventListener("play", function () { v.dataset.userPaused = ""; });
        io.observe(v);
      });
    } else {
      clips.forEach(function (v) { v.autoplay = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); });
    }
  }

  // ------------------------------------------------------------ copy BibTeX
  Array.prototype.forEach.call(document.querySelectorAll(".copy[data-copy]"), function (btn) {
    btn.addEventListener("click", function () {
      var src = document.querySelector(btn.getAttribute("data-copy"));
      if (!src) return;
      var text = src.innerText;
      function done() { btn.textContent = "Copied"; btn.classList.add("done"); setTimeout(function () { btn.textContent = "Copy"; btn.classList.remove("done"); }, 1600); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else { fallback(); }
      function fallback() {
        var r = document.createRange(); r.selectNodeContents(src);
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
        try { document.execCommand("copy"); done(); } catch (e) {}
        s.removeAllRanges();
      }
    });
  });
})();
