/* Tools page task gallery: recorded episode pairs (no harness | Robota-Harness) with a "View calls" viewer. */
(function () {
  var D = window.GALLERY_CALLS || {};
  var ITEMS = [
    { id: "t3", title: "Put the black bowl in the bottom drawer and close it", bench: "LIBERO-10 · Opus 5.5",
      act: "assets/libero/final/opus_t3_r10", ours: "assets/libero/final/ours_t3_r10" },
    { id: "t9", title: "Put the mug in the microwave and close it", bench: "LIBERO-10 · Opus 5.5",
      act: "assets/libero/final/opus_t9_r10", ours: "assets/libero/final/ours_t9_r10" }
  ];
  var gal = document.getElementById("gal");
  if (!gal) return;
  var EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function n(k) { var e = D[k]; return e ? e.calls.length : 0; }
  gal.innerHTML = ITEMS.map(function (it) {
    return '<figure class="gcard">' +
      '<div class="gpair">' +
        '<div class="gclip"><video data-gsrc="' + it.act + '.mp4" poster="' + it.act + '_poster.webp" muted loop playsinline preload="none"></video><span class="gtag gfail">No harness</span></div>' +
        '<div class="gclip"><video data-gsrc="' + it.ours + '.mp4" poster="' + it.ours + '_poster.webp" muted loop playsinline preload="none"></video><span class="gtag gpass">Robota-Harness</span></div>' +
        '<button class="gview" type="button" data-g="' + it.id + '" aria-label="View calls: ' + esc(it.title) + '">' + EYE + '<span>View calls</span></button>' +
      '</div>' +
      '<figcaption><b>' + esc(it.title) + '</b><span>' + esc(it.bench) + ' · ' + n(it.id + "_act") + ' calls without, ' + n(it.id + "_ours") + ' with the harness</span></figcaption>' +
    '</figure>';
  }).join("");

  // play clips only while visible
  var vids = [].slice.call(gal.querySelectorAll("video"));
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { if (!v.src) v.src = v.dataset.gsrc; v.play().catch(function () {}); } else v.pause();
      });
    }, { rootMargin: "120px" });
    vids.forEach(function (v) { io.observe(v); });
  } else vids.forEach(function (v) { v.src = v.dataset.gsrc; });

  // viewer
  var box = document.createElement("div");
  box.className = "gcv"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.hidden = true;
  box.innerHTML = '<div class="gcv-box"><div class="gcv-head"><h3 id="gcv-title"></h3><button type="button" class="gcv-x" aria-label="Close">Esc</button></div>' +
    '<div class="gcv-tabs" role="tablist"></div><ol class="gcv-list"></ol><p class="gcv-end"></p>' +
    '<p class="gcv-note">Recorded LIBERO-10 final-test episodes (trial 10, Opus 5.5). Arguments exactly as the model sent them; results shortened. Units: cm, radians.</p></div>';
  document.body.appendChild(box);
  box.setAttribute("aria-labelledby", "gcv-title");
  var last = null;
  function val(v) {
    if (typeof v === "string") return '<span class="gs">"' + esc(v) + '"</span>';
    if (v && typeof v === "object") return "{" + Object.keys(v).map(function (k) { return esc(k) + ": " + val(v[k]); }).join(", ") + "}";
    return '<span class="gn">' + esc(v) + "</span>";
  }
  function call(c) {
    var a = c[1] || {};
    return '<span class="gf">' + esc(c[0]) + "</span>(" + Object.keys(a).map(function (k) { return esc(k) + "=" + val(a[k]); }).join(", ") + ")";
  }
  function show(id, which) {
    var it = ITEMS.filter(function (x) { return x.id === id; })[0], e = D[id + "_" + which];
    if (!it || !e) return;
    box.querySelector("#gcv-title").textContent = it.title;
    box.querySelector(".gcv-tabs").innerHTML = [["ours", "Robota-Harness"], ["act", "No harness"]].map(function (t) {
      return '<button type="button" role="tab" data-w="' + t[0] + '" aria-selected="' + (t[0] === which) + '">' + t[1] + " · " + n(id + "_" + t[0]) + " calls</button>";
    }).join("");
    box.querySelector(".gcv-list").innerHTML = e.calls.map(function (c) {
      return "<li><code>" + call(c) + '</code><span class="gr">→ ' + esc(c[2]) + "</span></li>";
    }).join("");
    box.querySelector(".gcv-end").innerHTML = e.success
      ? '<b class="gok">Task success</b> after ' + e.native + " of " + e.budget + " control steps."
      : '<b class="gno">Step limit</b>: all ' + e.budget + " control steps used, task not done.";
    box.dataset.g = id;
    box.querySelector(".gcv-list").scrollTop = 0;
  }
  function open(id, btn) { last = btn; show(id, "ours"); box.hidden = false; document.body.style.overflow = "hidden"; box.querySelector(".gcv-x").focus(); }
  function close() { box.hidden = true; document.body.style.overflow = ""; if (last) last.focus(); }
  gal.addEventListener("click", function (ev) { var b = ev.target.closest(".gview"); if (b) open(b.dataset.g, b); });
  box.addEventListener("click", function (ev) {
    if (ev.target === box || ev.target.closest(".gcv-x")) return close();
    var t = ev.target.closest("[data-w]"); if (t) show(box.dataset.g, t.dataset.w);
  });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && !box.hidden) close(); });
})();
