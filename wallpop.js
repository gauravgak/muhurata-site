/* The wallpaper card on the home page: comes every time the site is opened,
   with today's nakshatra in Hindi. It still waits its turn, so it never covers
   someone who is typing, reading an open sheet, or paying. */
(function (w, d) {
  var at = Date.now(), filling = false, prices = 0, off = false, shut = null;
  var NAK = ["अश्विनी","भरणी","कृत्तिका","रोहिणी","मृगशिरा","आर्द्रा","पुनर्वसु","पुष्य","आश्लेषा","मघा","पूर्वा फाल्गुनी","उत्तरा फाल्गुनी","हस्त","चित्रा","स्वाति","विशाखा","अनुराधा","ज्येष्ठा","मूल","पूर्वाषाढ़ा","उत्तराषाढ़ा","श्रवण","धनिष्ठा","शतभिषा","पूर्वा भाद्रपद","उत्तरा भाद्रपद","रेवती"];

  var once = w.mhTrackOnce, send = w.mhTrack;
  function note(k) { if (k === "form_start") filling = true; if (k === "plans_seen") prices = Date.now(); if (/^(buy_click|checkout_open)$/.test(k)) off = true; if (shut && !/^wall_/.test(k)) shut(); }
  if (once) w.mhTrackOnce = function (k, x) { note(k); return once(k, x); };
  if (send) w.mhTrack = function (k, x) { note(k); return send(k, x); };

  function covered() {                                    // a sheet, chat, report bar or payment window is open
    for (var e = d.elementFromPoint(w.innerWidth / 2, w.innerHeight * .6); e && e !== d.body; e = e.parentElement) if (getComputedStyle(e).position === "fixed") return true;
    return !!d.querySelector(".wp-overlay.is-open, .mh-paybar, .pr-ov") || d.documentElement.style.overflow === "hidden" || d.body.style.overflow === "hidden";
  }
  function typing() { return d.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(d.activeElement.tagName); }
  var t = setInterval(function () {
    if (off) { clearInterval(t); return; }
    if (d.hidden || typing() || covered()) return;
    if (filling ? !(prices && Date.now() - prices > 40000) : Date.now() - at < 3500) return;
    clearInterval(t); today(show);
  }, 500);

  /* Today's nakshatra in India, from the wallpaper page's own maths. */
  function today(done) {
    var s = d.createElement("script"); s.src = "wall-sky.js";
    s.onload = function () {
      var n = "";
      try { var i = new Date(Date.now() + 198e5).toISOString(); n = NAK[w.mhBirth({ name: "", date: i.slice(0, 10), time: i.slice(11, 16), city: "", lat: 23.18, lon: 75.78, year: +i.slice(0, 4) }).nak]; } catch (e) {}
      done(n);
    };
    s.onerror = function () { done(""); };
    d.head.appendChild(s);
  }

  function show(nak) {
    if (off || typing() || covered()) return;
    var s = d.createElement("style");
    s.textContent = "@font-face{font-family:RozhaD;src:url(fonts/rozha-dev.woff2) format('woff2');font-display:swap}@font-face{font-family:Rozha;src:url(fonts/rozha.woff2) format('woff2');font-display:swap}"
      + "#wpop{position:fixed;z-index:501;left:16px;bottom:calc(16px + env(safe-area-inset-bottom));width:min(420px,calc(100vw - 32px));display:grid;grid-template-columns:112px 1fr;gap:16px;align-items:center;padding:14px 16px 14px 14px;border-radius:26px;background:#2c1c57;color:#ffeedd;box-shadow:0 18px 50px rgba(0,0,0,.45);font:500 15px/1.4 'Space Grotesk',system-ui,sans-serif;animation:wpop .45s cubic-bezier(.2,.8,.3,1)}"
      + "#wpop img{width:112px;height:168px;object-fit:cover;border-radius:16px;display:block}#wpop b{display:block;font:400 25px/1.1 Rozha,Georgia,serif;margin:0 28px 6px 0;color:#fff6ea}#wpop p{margin:0 0 10px;color:#ffeedd;font-size:15px}"
      + "#wpop .hi{display:flex;align-items:baseline;flex-wrap:wrap;gap:0 8px;font-size:13px;color:#d9c3e4;margin-bottom:10px}#wpop .hi span{font:400 22px/1.35 RozhaD,serif;color:#ffc46b}"
      + "#wpop a{display:inline-flex;align-items:center;min-height:44px;padding:0 20px;border-radius:99px;background:#ffc46b;color:#26124a;font-weight:700;text-decoration:none}"
      + "#wpop button{position:absolute;top:4px;right:4px;width:44px;height:44px;border:0;background:none;color:#ffeedd;font-size:24px;line-height:1;cursor:pointer}#wpop :focus-visible{outline:3px solid #fff;outline-offset:2px}"
      + "@keyframes wpop{from{transform:translateY(130%)}}@media(prefers-reduced-motion:reduce){#wpop{animation:none}}";
    var el = d.createElement("aside");
    el.id = "wpop"; el.setAttribute("aria-label", "Your lucky wallpaper");
    el.innerHTML = '<img src="wallpop.jpg?v=2" width="336" height="450" alt="A phone wallpaper made from a birth date"><div><b>Today\u2019s a charm!</b>'
      + (nak ? '<div class="hi"><span lang="hi">' + nak + "</span>today\u2019s nakshatra</div>" : "")
      + '<p>Get your lucky wallpaper, customised to you.</p><a href="/wallpaper.html">Make mine, \u20b91</a></div><button type="button" aria-label="Close">\u00d7</button>';
    d.head.appendChild(s); d.body.appendChild(el);
    if (send) send("wall_pop");
    function key(e) { if (e.key === "Escape") close(); }
    function close() { shut = null; d.removeEventListener("keydown", key); el.remove(); }
    shut = close;                                          // opening Naksha, a sheet or a payment clears it away
    el.querySelector("button").addEventListener("click", close); d.addEventListener("keydown", key);
    el.querySelector("a").addEventListener("click", function () { if (send) send("wall_pop_tap"); });
  }
})(window, document);
