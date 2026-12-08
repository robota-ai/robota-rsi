/* Deferred media loading and viewport-aware playback. */
(function () {
  "use strict";
  if (window.RobotaMedia) return;

  var states = new Map();
  var targets = new Map();
  var preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduced = preference.matches;
  var nearObserver = null;
  var viewObserver = null;

  function pauseNative(s) {
    if (!s.video.paused) {
      s.managedPauses += 1;
      s.video.pause();
    }
  }

  function permitted(s) {
    return s.active && s.visible && !document.hidden &&
      (!reduced || s.userRequested) && (s.wanted || s.userRequested) && !s.userPaused;
  }

  function load(video) {
    var s = register(video);
    var src = video.getAttribute("data-src");
    if (!src) return false;
    if (s.loadedSource !== src || !video.getAttribute("src")) {
      s.loadedSource = src;
      video.preload = "auto";
      video.src = src;
      video.load();
    }
    return true;
  }

  function sync(s) {
    if (!s.active || !s.visible || document.hidden) {
      pauseNative(s);
      if (!s.visible) s.userRequested = false;
      return;
    }
    if (!permitted(s)) {
      pauseNative(s);
      return;
    }
    if (!load(s.video) || !s.video.paused || s.playPending || s.video.ended) return;
    s.playPending = true;
    var generation = s.generation;
    var result = s.video.play();
    Promise.resolve(result).then(function () {
      if (s.generation !== generation) return;
      s.playPending = false;
      if (!permitted(s)) pauseNative(s);
    }).catch(function () {
      if (s.generation === generation) s.playPending = false;
      // A source switch, visibility change or browser autoplay policy can interrupt playback.
    });
  }

  function refresh(video) {
    var s = states.get(video);
    if (!s) return;
    var r = s.target.getBoundingClientRect();
    var h = window.innerHeight || document.documentElement.clientHeight;
    var w = window.innerWidth || document.documentElement.clientWidth;
    var drawn = r.width > 0 && r.height > 0 && getComputedStyle(s.target).visibility !== "hidden";
    s.visible = drawn && r.bottom > 0 && r.top < h && r.right > 0 && r.left < w;
    s.near = drawn && r.bottom > -240 && r.top < h + 240 && r.right > 0 && r.left < w;
    if (s.active && s.near && !reduced && !document.hidden) load(video);
    sync(s);
  }

  function attachTarget(s, target) {
    if (s.target && targets.has(s.target)) {
      var old = targets.get(s.target);
      old.delete(s);
      if (!old.size) {
        if (nearObserver) nearObserver.unobserve(s.target);
        if (viewObserver) viewObserver.unobserve(s.target);
        targets.delete(s.target);
      }
    }
    s.target = target;
    if (!targets.has(target)) {
      targets.set(target, new Set());
      if (nearObserver) nearObserver.observe(target);
      if (viewObserver) viewObserver.observe(target);
    }
    targets.get(target).add(s);
  }

  function register(video, options) {
    options = options || {};
    var s = states.get(video);
    if (s) {
      if (options.target && options.target !== s.target) attachTarget(s, options.target);
      if (options.autoplay !== undefined) s.wanted = !!options.autoplay;
      if (options.active !== undefined) s.active = !!options.active;
      return s;
    }
    var manual = options.manual !== undefined ? options.manual : video.hasAttribute("data-media-manual");
    var autoplay = options.autoplay !== undefined ? options.autoplay : video.hasAttribute("data-auto") || video.autoplay;
    s = {
      video: video, target: null, active: options.active !== undefined ? !!options.active : !manual,
      wanted: !!autoplay, visible: false, near: false, loadedSource: video.getAttribute("src") || "",
      userPaused: false, userRequested: false, managedPauses: 0, playPending: false, generation: 0,
      originalControls: video.controls
    };
    states.set(video, s);
    video.removeAttribute("autoplay");
    video.preload = s.loadedSource ? "metadata" : "none";
    video.playsInline = true;
    if (reduced) video.controls = true;
    if (s.loadedSource && !video.hasAttribute("data-src")) video.setAttribute("data-src", s.loadedSource);
    attachTarget(s, options.target || video);
    video.addEventListener("loadedmetadata", function () { sync(s); });
    video.addEventListener("loadeddata", function () { sync(s); });
    video.addEventListener("pause", function () {
      if (s.managedPauses) { s.managedPauses -= 1; return; }
      if (s.active && s.visible && !document.hidden && !video.ended) s.userPaused = true;
    });
    video.addEventListener("play", function () {
      if (!s.playPending) { s.userPaused = false; s.userRequested = true; }
      if (!s.active || !s.visible || document.hidden) pauseNative(s);
    });
    function interact(event) {
      if (event.type === "keydown" && event.key !== "Enter" && event.key !== " ") return;
      if (!video.getAttribute("src")) {
        s.userRequested = true;
        s.userPaused = false;
        s.active = true;
        refresh(video);
        load(video);
        sync(s);
      }
    }
    video.addEventListener("pointerdown", interact, true);
    video.addEventListener("keydown", interact, true);
    refresh(video);
    return s;
  }

  function setSource(video, src, options) {
    options = options || {};
    var s = register(video, options);
    if (options.poster !== undefined) {
      if (options.poster) video.poster = options.poster;
      else video.removeAttribute("poster");
    }
    if (video.getAttribute("data-src") !== src) {
      pauseNative(s);
      s.generation += 1;
      s.playPending = false;
      s.userPaused = false;
      s.userRequested = false;
      s.loadedSource = "";
      video.removeAttribute("src");
      video.preload = "none";
      video.setAttribute("data-src", src);
      video.load();
    } else if (options.reset && video.readyState) {
      try { video.currentTime = 0; } catch (e) {}
    }
    refresh(video);
  }

  function setActive(video, active, options) {
    var s = register(video, options);
    s.active = !!active;
    if (active && options && options.reset) {
      try { video.currentTime = 0; } catch (e) {}
    }
    refresh(video);
  }

  function play(video, options) {
    var s = register(video);
    s.wanted = true;
    s.userPaused = false;
    if (options && options.userGesture) s.userRequested = true;
    refresh(video);
  }

  function pause(video) {
    var s = register(video);
    s.wanted = false;
    s.userRequested = false;
    pauseNative(s);
  }

  function observe(root) {
    root = root || document;
    if (root.matches && root.matches("video[data-src],video[data-media]")) register(root);
    root.querySelectorAll("video[data-src],video[data-media]").forEach(function (v) { register(v); });
  }

  if ("IntersectionObserver" in window) {
    nearObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var group = targets.get(entry.target);
        if (!group) return;
        group.forEach(function (s) {
          s.near = entry.isIntersecting;
          if (s.near && s.active && !reduced && !document.hidden) load(s.video);
        });
      });
    }, { rootMargin: "240px 0px", threshold: 0 });
    viewObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var group = targets.get(entry.target);
        if (!group) return;
        group.forEach(function (s) { s.visible = entry.isIntersecting && entry.intersectionRatio > 0; sync(s); });
      });
    }, { threshold: [0, 0.01, 0.1] });
  } else {
    var queued = false;
    window.addEventListener("scroll", function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; states.forEach(function (s) { refresh(s.video); }); });
    }, { passive: true });
  }
  window.addEventListener("resize", function () { states.forEach(function (s) { refresh(s.video); }); }, { passive: true });
  document.addEventListener("visibilitychange", function () { states.forEach(function (s) { refresh(s.video); }); });
  function changePreference() {
    reduced = preference.matches;
    states.forEach(function (s) {
      s.video.controls = reduced || s.originalControls;
      if (reduced) s.userRequested = false;
      refresh(s.video);
    });
  }
  if (preference.addEventListener) preference.addEventListener("change", changePreference);
  else if (preference.addListener) preference.addListener(changePreference);

  window.RobotaMedia = { register: register, observe: observe, setSource: setSource, setActive: setActive,
    load: load, play: play, pause: pause, refresh: refresh,
    reducedMotion: function () { return reduced; } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { observe(); }, { once: true });
  else observe();
})();
