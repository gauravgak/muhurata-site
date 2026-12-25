/* Muhurata: one place autocomplete for every birth-place field.

   Every Indian place we can chart (GeoNames, via /api/cities), as
   "Name, State", big cities first. A single dark dropdown floats under
   whichever field is in use, so it works on fields added later (Swayamvar
   partner rows) and never shows the phone's plain white list. */
(function (w) {
  var SEL = "#pob, #k-pob, #b-pob, #g-pob, #f-pob, #sw-pob, .sw-p-pob, [data-place]";
  var all = null, loading = null, input = null, items = [], active = -1;

  function norm(s) {
    return String(s || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  }
  function load() {
    if (all) return Promise.resolve(all);
    if (!loading) {
      var base = (w.MH_CONFIG && w.MH_CONFIG.API_BASE) || w.API_BASE || "";
      loading = fetch(base + "/api/cities").then(function (r) { return r.json(); })
        .then(function (d) { all = (d.cities || []).map(function (c) { return [c, norm(c)]; }); return all; })
        .catch(function () { loading = null; return []; });
    }
    return loading;
  }

  var box = document.createElement("div");
  box.className = "mh-ac"; box.setAttribute("role", "listbox");
  function mount() { if (!box.parentNode && document.body) document.body.appendChild(box); }

  function place() {
    if (!input) return;
    var r = input.getBoundingClientRect();
    box.style.left = r.left + "px"; box.style.width = r.width + "px";
    var below = w.innerHeight - r.bottom;
    if (below < 230 && r.top > below) { box.style.top = ""; box.style.bottom = (w.innerHeight - r.top + 4) + "px"; }
    else { box.style.bottom = ""; box.style.top = (r.bottom + 4) + "px"; }
  }
  function close() { box.classList.remove("on"); items = []; active = -1; }
  function pick(label) {
    if (!input) return;
    input.value = label;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    close();
  }
  function paint() {
    box.innerHTML = "";
    if (!items.length) { close(); return; }
    items.forEach(function (label, i) {
      var d = document.createElement("div");
      d.className = "mh-ac-i" + (i === active ? " on" : ""); d.setAttribute("role", "option");
      var cut = label.indexOf(", ");
      var b = document.createElement("b"); b.textContent = cut > 0 ? label.slice(0, cut) : label; d.appendChild(b);
      if (cut > 0) { var sm = document.createElement("small"); sm.textContent = label.slice(cut + 2); d.appendChild(sm); }
      d.addEventListener("mousedown", function (e) { e.preventDefault(); pick(label); });
      box.appendChild(d);
    });
    mount(); place(); box.classList.add("on");
  }
  function search() {
    var q = norm(input && input.value);
    if (!q) { close(); return; }
    var me = input;
    load().then(function (list) {
      if (me !== input) return;
      var starts = [], words = [], inside = [];
      for (var i = 0; i < list.length && starts.length < 8; i++) {
        var n = list[i][1], at = n.indexOf(q);
        if (at === 0) starts.push(list[i][0]);
        else if (at > 0 && (n[at - 1] === " " || n[at - 1] === "-")) words.push(list[i][0]);
        else if (at > 0) inside.push(list[i][0]);
      }
      items = starts.concat(words, inside).slice(0, 8); active = -1; paint();
    });
  }

  document.addEventListener("focusin", function (e) {
    var t = e.target;
    if (!(t.matches && t.matches(SEL))) return;
    input = t; t.setAttribute("autocomplete", "off"); t.removeAttribute("list");
    load();
    if (t.value) search();
  });
  document.addEventListener("input", function (e) { if (e.target === input) search(); });
  document.addEventListener("keydown", function (e) {
    if (e.target !== input || !items.length || !box.classList.contains("on")) return;
    if (e.key === "ArrowDown") { e.preventDefault(); active = Math.min(active + 1, items.length - 1); paint(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); active = Math.max(active - 1, 0); paint(); }
    else if (e.key === "Enter" && active >= 0) { e.preventDefault(); pick(items[active]); }
    else if (e.key === "Escape") close();
  });
  document.addEventListener("focusout", function (e) { if (e.target === input) setTimeout(close, 150); });
  w.addEventListener("resize", place);
  w.addEventListener("scroll", function () { if (box.classList.contains("on")) place(); }, true);
})(window);
