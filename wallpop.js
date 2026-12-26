/* A small card on the home page: try the Rs 1 wallpaper. It must never get in
   the way of a reading or a payment, so it waits until nobody is typing and
   nothing else is open, and comes at most once a week on a phone. */
(function (w, d) {
  var KEY = "mh-wallpop", WEEK = 7 * 864e5, at = Date.now(), filling = false, prices = 0, off = false, shut = null;
  try { if (Date.now() - (+w.localStorage.getItem(KEY) || 0) < WEEK || w.localStorage.getItem("mh-walls")) return; } catch (e) {}

  var once = w.mhTrackOnce, send = w.mhTrack;
  function note(k) { if (k === "form_start") filling = true; if (k === "plans_seen") prices = Date.now(); if (/^(buy_click|checkout_open)$/.test(k)) off = true; if (shut && !/^wall_/.test(k)) shut(); }
  if (once) w.mhTrackOnce = function (k, x) { note(k); return once(k, x); };
  if (send) w.mhTrack = function (k, x) { note(k); return send(k, x); };

  function covered() {                                    // a sheet, chat or payment window is open
    for (var e = d.elementFromPoint(w.innerWidth / 2, w.innerHeight * .6); e && e !== d.body; e = e.parentElement) if (getComputedStyle(e).position === "fixed") return true;
    return !!d.querySelector(".wp-overlay.is-open") || d.documentElement.style.overflow === "hidden" || d.body.style.overflow === "hidden";
  }
  function typing() { return d.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(d.activeElement.tagName); }
  var t = setInterval(function () {
    if (off) { clearInterval(t); return; }
    if (d.hidden || typing() || covered()) return;
    if (filling ? !(prices && Date.now() - prices > 40000) : Date.now() - at < 15000) return;
    clearInterval(t); show();
  }, 2000);

  function show() {
    var s = d.createElement("style");
    s.textContent = "#wpop{position:fixed;z-index:501;left:16px;bottom:calc(16px + env(safe-area-inset-bottom));width:min(400px,calc(100vw - 32px));display:grid;grid-template-columns:112px 1fr;gap:16px;align-items:center;padding:14px 16px 14px 14px;border-radius:24px;background:#2c1c57;color:#ffeedd;box-shadow:0 18px 50px rgba(0,0,0,.45);font:500 15px/1.4 'Space Grotesk',system-ui,sans-serif;animation:wpop .4s cubic-bezier(.2,.8,.3,1)}"
      + "#wpop img{width:112px;height:150px;object-fit:cover;border-radius:16px;display:block}#wpop b{display:block;font-size:19px;line-height:1.2;margin:0 26px 4px 0;color:#fff6ea}#wpop p{margin:0 0 12px;color:#ffeedd;font-size:15px}"
      + "#wpop a{display:inline-flex;align-items:center;min-height:44px;padding:0 20px;border-radius:99px;background:#ffc46b;color:#26124a;font-weight:700;text-decoration:none}"
      + "#wpop button{position:absolute;top:4px;right:4px;width:44px;height:44px;border:0;background:none;color:#ffeedd;font-size:24px;line-height:1;cursor:pointer}#wpop :focus-visible{outline:3px solid #fff;outline-offset:2px}"
      + "@keyframes wpop{from{transform:translateY(130%)}}@media(prefers-reduced-motion:reduce){#wpop{animation:none}}";
    var el = d.createElement("aside");
    el.id = "wpop"; el.setAttribute("aria-label", "New: lucky charm wallpaper");
    el.innerHTML = '<img src="wallpop.jpg" width="336" height="450" alt="Three phone wallpapers made from a birth date"><div><b>Your lucky charm wallpaper, \u20b91</b><p>Made from your own birth moon, kundli and numbers.</p><a href="/wallpaper.html">Make mine</a></div><button type="button" aria-label="Close">\u00d7</button>';
    d.head.appendChild(s); d.body.appendChild(el);
    try { w.localStorage.setItem(KEY, Date.now()); } catch (e) {}
    if (send) send("wall_pop");
    function key(e) { if (e.key === "Escape") close(); }
    function close() { shut = null; d.removeEventListener("keydown", key); el.remove(); }
    shut = close;                                          // opening Naksha, a sheet or a payment clears it away
    el.querySelector("button").addEventListener("click", close); d.addEventListener("keydown", key);
    el.querySelector("a").addEventListener("click", function () { if (send) send("wall_pop_tap"); });
  }
})(window, document);
