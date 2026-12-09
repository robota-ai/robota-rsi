/* Tools page: "View code" on every tool card. Fetches assets/code/<tool>.json on first use and shows the tool's real source. */
(function () {
  var grid = document.getElementById("grid");
  if (!grid) return;
  var CODE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg>';

  // a button on each card (cards are rendered by the page script before this file runs)
  [].forEach.call(grid.querySelectorAll(".tool"), function (card) {
    var nm = card.querySelector(".nm"), tags = card.querySelector(".tags");
    var id = card.getAttribute("data-t");
    if (!id || !tags) return;
    var b = document.createElement("button");
    b.type = "button"; b.className = "tcode"; b.setAttribute("data-t", id);
    b.setAttribute("aria-label", "View code: " + (nm ? nm.textContent : id));
    b.innerHTML = CODE + "<span>View code</span>";
    tags.appendChild(b);
  });

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var KW = "and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" ");
  var CONST = ["None", "True", "False", "self"];
  var TOK = /((?:\b[rRbBfFuU]{1,2})?(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))|(#[^\n]*)|(@[A-Za-z_][\w.]*)|\b(\d+(?:\.\d+)?(?:[eE][-+]?\d+)?)\b|\b([A-Za-z_]\w*)\b/g;
  // wrap a token so every line keeps its own closed span (the code is split into numbered lines afterwards)
  function wrap(cls, text) { return text.split("\n").map(function (p) { return p ? '<span class="' + cls + '">' + esc(p) + "</span>" : ""; }).join("\n"); }
  function highlight(src) {
    var out = "", last = 0, m, prevDef = false;
    TOK.lastIndex = 0;
    while ((m = TOK.exec(src))) {
      out += esc(src.slice(last, m.index));
      if (m[1]) out += wrap("cs", m[1]);
      else if (m[2]) out += wrap("cc", m[2]);
      else if (m[3]) out += wrap("cd", m[3]);
      else if (m[4]) out += wrap("cn", m[4]);
      else {
        var w = m[5];
        if (prevDef) out += wrap("cf", w);
        else if (KW.indexOf(w) >= 0) out += wrap("ck", w);
        else if (CONST.indexOf(w) >= 0) out += wrap("cn", w);
        else out += esc(w);
        prevDef = w === "def" || w === "class";
        last = TOK.lastIndex;
        continue;
      }
      prevDef = false;
      last = TOK.lastIndex;
    }
    return out + esc(src.slice(last));
  }

  // viewer
  var box = document.createElement("div");
  box.className = "gcv tcv"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.hidden = true;
  box.setAttribute("aria-labelledby", "tcv-title");
  box.innerHTML = '<div class="gcv-box"><div class="gcv-head"><div><h3 id="tcv-title"></h3><p class="tcv-src"></p></div>' +
    '<div class="tcv-btns"><button type="button" class="gcv-x tcv-copy">Copy</button><button type="button" class="gcv-x tcv-close" aria-label="Close">Esc</button></div></div>' +
    '<div class="gcv-tabs" role="tablist"></div><pre class="tcv-pre"><code></code></pre>' +
    '<p class="gcv-note">Verbatim from Robota-Harness <span class="tcv-ver"></span>. The first part is what the model sees, the description and parameters (an <code>@macro</code> block or the base tool\'s spec); the code after it runs when the model calls the tool. Helpers it calls live in the same files.</p></div>';
  document.body.appendChild(box);
  var cur = null, last = null, loading = null;

  var cache = {};
  function load(tool) {
    if (cache[tool]) return cache[tool];
    cache[tool] = fetch("assets/code/" + encodeURIComponent(tool) + ".json").then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).catch(function (e) { delete cache[tool]; throw e; });
    return cache[tool];
  }
  function render(D, k) {
    var parts = D.parts, p = parts[k];
    cur = { D: D, k: k };
    box.querySelector(".tcv-ver").textContent = D.version.split(" · ").slice(0, 2).join(" (") + ")";
    box.querySelector(".tcv-src").textContent = p.file + " · lines " + p.start + "–" + p.end;
    var tabs = box.querySelector(".gcv-tabs");
    tabs.hidden = parts.length < 2;
    tabs.innerHTML = parts.map(function (q, i) {
      return '<button type="button" role="tab" data-k="' + i + '" aria-selected="' + (i === k) + '">' + esc(q.fn) + " · " + (q.end - q.start + 1) + " lines</button>";
    }).join("");
    var lines = highlight(p.code).split("\n");
    box.querySelector(".tcv-pre code").innerHTML = lines.map(function (l, i) {
      return '<span class="tl"><i>' + (p.start + i) + "</i>" + (l || " ") + "</span>";
    }).join("");
    box.querySelector(".tcv-pre").scrollTop = 0;
    box.querySelector(".tcv-copy").textContent = "Copy";
  }
  function open(tool, btn) {
    last = btn;
    var nm = btn.closest(".tool").querySelector(".nm");
    box.querySelector("#tcv-title").textContent = nm ? nm.textContent : tool + "()";
    box.querySelector(".tcv-src").textContent = "Loading…";
    box.querySelector(".tcv-pre code").innerHTML = "";
    box.querySelector(".gcv-tabs").hidden = true;
    box.hidden = false; document.body.style.overflow = "hidden";
    box.querySelector(".tcv-close").focus();
    load(tool).then(function (D) {
      if (last !== btn || box.hidden) return;
      render(D, 0);
    }, function () { box.querySelector(".tcv-src").textContent = "Could not load the source."; });
  }
  function close() { box.hidden = true; document.body.style.overflow = ""; if (last) last.focus(); }
  grid.addEventListener("click", function (ev) { var b = ev.target.closest(".tcode"); if (b) open(b.getAttribute("data-t"), b); });
  box.addEventListener("click", function (ev) {
    if (ev.target === box || ev.target.closest(".tcv-close")) return close();
    var t = ev.target.closest("[data-k]"); if (t && cur) return render(cur.D, +t.getAttribute("data-k"));
    if (ev.target.closest(".tcv-copy") && cur && navigator.clipboard) {
      navigator.clipboard.writeText(cur.D.parts[cur.k].code).then(function () { box.querySelector(".tcv-copy").textContent = "Copied"; });
    }
  });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && !box.hidden) close(); });
})();
