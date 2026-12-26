/* The wallpaper page. Pictures are drawn here on the phone; the server only
   takes the Rs 1 and says which picture it was for. The preview is stamped and
   small, because no website can stop a screenshot. */
(function (w, d) {
  var $ = function (i) { return d.getElementById(i); };
  var YEAR = Math.max(2027, new Date().getFullYear());
  var SAMPLE = { who: "Aarav", date: "2003-04-09", time: "05:52", city: "Jaipur", lat: 26.92, lon: 75.79 };
  var st = { design: "sky", pal: "dawn" }, spot = null, birth = null, timer = 0, busy = false;
  var phone = /iPhone|iPad|Android/.test(navigator.userAgent);
  var TODAY = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

  function get(k) { try { return JSON.parse(w.localStorage.getItem(k)); } catch (e) { return null; } }
  function set(k, v) { try { w.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function track(k) { if (w.mhTrack) w.mhTrack(k); }

  /* What is on screen. Empty boxes are filled from the made-up example. */
  function spec() {
    var dt = $("bdate").value, ok = dt >= "1930" && dt <= TODAY;
    return { design: st.design, pal: st.pal, words: $("words").checked, year: YEAR, who: $("who").value.trim() || ($("bdate").value ? "" : SAMPLE.who),
      date: ok ? dt : SAMPLE.date, time: $("btime").value || SAMPLE.time, city: spot ? spot.city : SAMPLE.city, lat: spot ? spot.lat : SAMPLE.lat, lon: spot ? spot.lon : SAMPLE.lon };
  }
  function born(s) { return w.mhBirth({ name: s.who, date: s.date, time: s.time, city: s.city, lat: s.lat, lon: s.lon, year: s.year }); }
  /* Fingerprints: Rs 1 pays for one exact picture, Rs 49 for one person's birth
     (the name can still be corrected) in every design and colour. */
  function look(s) { return mark("w", [s.design, s.pal, s.words, s.year, s.who, s.date, s.time, s.city, s.lat, s.lon]); }
  function person(s) { return mark("p", [s.date, s.time, s.city, s.lat, s.lon]); }
  function mark(head, parts) {
    var t = parts.join("|"), a = 5381, b = 52711;
    for (var i = 0; i < t.length; i++) { a = (a * 33 ^ t.charCodeAt(i)) >>> 0; b = (b * 31 ^ t.charCodeAt(i)) >>> 0; }
    return head + a.toString(36) + b.toString(36) + t.length.toString(36);
  }
  function walls() { return get("mh-walls") || []; }
  function pack(s) { var p = person(s); return walls().some(function (x) { return x.plan === "all" && x.look === p; }); }
  function owned(s) { var l = look(s); return pack(s) || walls().some(function (x) { return x.look === l; }); }
  /* The first picture on this phone is Rs 1. After that it is the pack. */
  function buttons() {
    var s = spec(), mine = owned(s), first = !walls().length;
    $("buy").textContent = mine ? (pack(s) ? "Download" : "Download again") : first ? "Get this one, \u20b91" : "All 8 designs, \u20b949";
    $("all").hidden = mine ? pack(s) : !first;
    $("stamp").textContent = mine ? "Paid. Your download has no stamp." : "The muhurata.com stamp goes away when you pay.";
    $("deal").textContent = pack(s) ? "All 8 designs and 7 colours are yours for this birth date. Pick any and tap Download."
      : first ? "Your first wallpaper is \u20b91. The pack has all 8 designs in all 7 colours for one person." : "The pack has all 8 designs in all 7 colours for one person. Download them whenever you like.";
  }

  /* The preview. A new design slides in, a new colour fades in, and typing just updates. */
  function preview(how) {
    var s = spec(), p = w.mhPalettes[st.pal], art = $("art"), old = art.lastElementChild, lay = d.createElement("div");
    birth = born(s);
    lay.className = "lay"; lay.innerHTML = w.mhWallpaper(st.design, birth, st.pal, { words: s.words, stamp: true });
    $("clock").style.color = /^(sky|moon|phases|moonyear)$/.test(st.design) ? "#fff" : p.ink;
    if (!busy) buttons();
    while (art.children.length > 1) art.firstElementChild.remove();
    if (!old || !how) { art.textContent = ""; art.appendChild(lay); return; }
    lay.classList.add(how); art.appendChild(lay); void lay.offsetWidth; lay.classList.remove(how);
    if (how !== "fade") old.classList.add(how === "right" ? "left" : "right");
    setTimeout(function () { if (old.parentNode && old !== art.lastElementChild) old.remove(); }, 460);
  }
  /* The small pictures: drawn once, and again only when the colour or the birth changes. */
  function thumbs() {
    w.mhDesigns.forEach(function (x) { $("d-" + x[0]).firstElementChild.innerHTML = w.mhWallpaper(x[0], birth, st.pal, { words: false }); });
  }
  function colours() {
    var p = w.mhPalettes[st.pal], r = d.documentElement.style;
    ["bg", "bg2", "ink", "dim", "a", "dark"].forEach(function (k) { r.setProperty("--" + k, p[k]); });
  }
  function build() {
    $("designs").innerHTML = w.mhDesigns.map(function (x) { return '<button type="button" class="pick" id="d-' + x[0] + '"><i></i><span>' + x[1] + "</span></button>"; }).join("");
    $("colours").innerHTML = Object.keys(w.mhPalettes).map(function (k) { var q = w.mhPalettes[k]; return '<button type="button" id="c-' + k + '"><i style="background:conic-gradient(' + q.bg + " 0 34%," + q.a + " 0 67%," + q.b + ' 0)"></i>' + q.label + "</button>"; }).join("");
    pressed(); colours(); preview(); thumbs();
  }
  function pressed() {
    [["designs", "d-" + st.design], ["colours", "c-" + st.pal]].forEach(function (x) {
      [].forEach.call($(x[0]).children, function (b) { b.setAttribute("aria-pressed", String(b.id === x[1])); });
    });
  }
  function centre(b) {                                       // keep the picked one in view, without moving the page
    var box = b.parentNode; if (box.scrollWidth > box.clientWidth) box.scrollTo({ left: b.offsetLeft - box.offsetLeft - (box.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
  }
  function soon() { preview(); clearTimeout(timer); timer = setTimeout(thumbs, 350); }
  function names() { return w.mhDesigns.map(function (x) { return x[0]; }); }
  function design(id) {
    if (id === st.design) return;
    var n = names(), on = n.indexOf(id) > n.indexOf(st.design);
    st.design = id; $("msg").textContent = ""; pressed(); centre($("d-" + id)); preview(on ? "right" : "left");
  }
  $("designs").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) design(b.id.slice(2)); });
  $("colours").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b || b.id.slice(2) === st.pal) return;
    st.pal = b.id.slice(2); $("msg").textContent = ""; pressed(); centre(b); colours(); preview("fade"); setTimeout(thumbs, 60);
  });
  /* Swipe the phone to go through the designs. */
  var x0 = null, y0 = 0;
  $("phone").addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  $("phone").addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0, n = names(), i = n.indexOf(st.design) + (dx < 0 ? 1 : -1); x0 = null;
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) && n[i]) design(n[i]);
  });
  ["who", "bdate", "btime"].forEach(function (i) { $(i).addEventListener(i === "who" ? "input" : "change", soon); });
  $("words").addEventListener("change", function () { preview(); });

  /* The city, looked up once chosen. */
  var asked = "";
  function findCity() {
    var q = $("w-pob").value.trim();
    if (!q) { spot = null; asked = ""; soon(); return Promise.resolve(); }
    if (q === asked && spot) return Promise.resolve();
    asked = q; spot = null;
    return w.mhApiFetch("/api/place?q=" + encodeURIComponent(q), { anon: true }).then(function (r) {
      if (q !== asked) return;
      spot = { city: q.split(",")[0].trim().slice(0, 24), lat: +(+r.lat).toFixed(2), lon: +(+r.lon).toFixed(2) }; $("msg").textContent = ""; soon();
    });
  }
  $("w-pob").addEventListener("change", function () { findCity().catch(function (e) { $("msg").textContent = e.message; }); });

  /* The clean picture, 1290 x 2796, with its letters packed inside. */
  var css = null;
  function letters() {
    return css || (css = Promise.all([["Rozha", "rozha", 400], ["RozhaD", "rozha-dev", 400], ["Hind", "hind", 500]].map(function (f) {
      return fetch("fonts/" + f[1] + ".woff2").then(function (r) { if (!r.ok) throw new Error("fonts"); return r.blob(); }).then(function (b) {
        return new Promise(function (ok, no) { var fr = new FileReader(); fr.onload = function () { ok("@font-face{font-family:'" + f[0] + "';font-weight:" + f[2] + ";src:url(data:font/woff2;base64," + String(fr.result).split(",")[1] + ")}"); }; fr.onerror = no; fr.readAsDataURL(b); });
      });
    })).then(function (a) { return a.join(""); }).catch(function (e) { css = null; throw e; }));
  }
  function picture(s) {
    return letters().then(function (c) {
      var im = new Image(); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(w.mhWallpaper(s.design, born(s), s.pal, { words: s.words, css: c, w: 1290, h: 2796 }));
      return im.decode().then(function () {
        var cv = d.createElement("canvas"), x; cv.width = 1290; cv.height = 2796; x = cv.getContext("2d"); x.drawImage(im, 0, 0);
        return new Promise(function (r) { setTimeout(r, 300); }).then(function () { x.drawImage(im, 0, 0);    // Safari has the letters ready only the second time
          return new Promise(function (ok, no) { cv.toBlob(function (b) { if (b) ok(b); else no(new Error("picture")); }, "image/png"); }); });
      });
    });
  }

  var file = null, last = null;
  function hand(s) {
    last = s; $("msg").textContent = "Making your picture\u2026";
    return picture(s).then(function (b) {
      file = new File([b], "muhurata-" + s.design + ".png", { type: "image/png" });
      return new Promise(function (ok) { var fr = new FileReader(); fr.onload = function () { ok(fr.result); }; fr.readAsDataURL(b); });
    }).then(function (url) {
      $("done").querySelector("img").src = url;
      $("how").textContent = phone ? "Tap Save picture, or press and hold it. Then set it as your lock screen." : "Save it, then send it to your phone.";
      var all = pack(s); $("title").textContent = all ? "All 8 are yours" : "It\u2019s yours"; $("more").hidden = all;
      if (all) $("how").textContent += " Then close this, pick another design and tap Download.";
      $("msg").textContent = ""; if (!$("done").open) $("done").showModal();
    }).catch(function () { $("msg").textContent = "Your payment is safe, but this browser couldn\u2019t draw the picture. Open this page in Chrome or Safari on this phone and tap Download."; });
  }
  $("keep").addEventListener("click", function () {
    track("wall_saved");
    if (phone && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file] }).catch(function () {}); return; }
    var a = d.createElement("a"), u = URL.createObjectURL(file); a.href = u; a.download = file.name; d.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
  });
  $("share").addEventListener("click", function () {
    var url = w.location.origin + "/wallpaper?ref=" + w.mhRef.mine(), me = this;
    if (navigator.share) navigator.share({ text: "I got my birth sky as a wallpaper. Make yours:", url: url }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { me.textContent = "Link copied"; }).catch(function () { me.textContent = url; });
    else me.textContent = url;
  });
  $("shut").addEventListener("click", function () { $("done").close(); });

  /* Paying. The open order is remembered, so a page that reloads while the
     buyer is in their UPI app still hands over the picture. */
  function lock(on) { busy = on; $("buy").disabled = $("all").disabled = on; if (!on) preview(); }
  function checkout() {
    if (w.Razorpay) return Promise.resolve();
    return new Promise(function (ok, no) {
      var s = d.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = ok;
      s.onerror = function () { s.remove(); no(new Error("Couldn\u2019t open the payment window. Check your connection and try again.")); }; d.head.appendChild(s);
    });
  }
  function ask(o, receipt) { return w.mhApiFetch("/api/wallpaper/order/" + encodeURIComponent(o.order) + "/verify", { body: receipt || {} }); }
  function paid(o) {
    var a = walls().filter(function (x) { return x.look !== o.look; }); a.push(o);
    while (a.length > 30) a.splice(a.findIndex(function (x) { return x.plan !== "all"; }) || 0, 1);      // packs are never pushed out by single pictures
    set("mh-walls", a); set("mh-wall-open", null);
    lock(false); return hand(o.spec);
  }
  function confirm(o, receipt, tries) {
    return ask(o, receipt).then(function (r) {
      if (r.paid && r.look === o.look) return paid(o);
      if (tries > 12) { lock(false); $("msg").textContent = "Still confirming with your bank. Keep this page or open it again in a few minutes, and your picture will be here."; return; }
      setTimeout(function () { confirm(o, null, tries + 1); }, 2500);
    }).catch(function (e) {
      if (e.status === 400) { lock(false); $("msg").textContent = "We couldn\u2019t verify this payment. If money left your account, tap Need help? below."; }
      else if (tries > 12) { lock(false); $("msg").textContent = e.message; }
      else setTimeout(function () { confirm(o, null, tries + 1); }, 4000);
    });
  }
  function pay(s, plan) {
    lock(true); $("msg").textContent = "Opening payment\u2026"; track("wall_click");
    var o = { look: plan === "all" ? person(s) : look(s), plan: plan, spec: s };
    return w.mhApiFetch("/api/wallpaper/order", { body: { design: s.design, look: o.look, plan: plan, ref: w.mhRef.from() } }).then(function (r) {
      o.order = r.order;
      if (r.admin) return confirm(o, null, 0);
      set("mh-wall-open", o);
      return checkout().then(function () {
        var failed = "", finished = false;
        var z = new w.Razorpay({ key: r.key, order_id: r.razorpay_order_id, amount: r.amount, currency: "INR", name: "Muhurata", description: plan === "all" ? "All 8 phone wallpapers" : "Phone wallpaper", theme: { color: "#f4b52e" },
          handler: function (x) { finished = true; $("msg").textContent = "Confirming your payment\u2026"; confirm(o, x, 0); },
          modal: { ondismiss: function () {
            if (finished) return;
            track("wall_close"); lock(false); $("msg").textContent = failed;
            if (!failed) ask(o).then(function (v) { if (v.paid && v.look === o.look) paid(o); }).catch(function () {});     // paid, then closed?
          } } });
        z.on("payment.failed", function (x) { failed = "The payment didn\u2019t go through" + (x && x.error && x.error.description ? ": " + x.error.description : ".") + " You can try again."; });
        $("msg").textContent = ""; z.open();
      });
    }).catch(function (e) { lock(false); $("msg").textContent = e.code === "unavailable" ? "Downloads aren\u2019t open just yet. Please try again soon." : (e.message || "Something went wrong. Nothing was charged."); });
  }
  function want(plan) {
    var need = [["bdate", "your birth date"], ["btime", "your birth time"], ["w-pob", "your city of birth"]].filter(function (x) { return !$(x[0]).value.trim(); })[0];
    if (need) { $("msg").textContent = "First add " + need[1] + ", so the picture is really yours."; if (need[0] === "w-pob") $("w-pob").focus(); else $(need[0] === "bdate" ? "t-date" : "t-time").click(); return; }
    if ($("bdate").value < "1930" || $("bdate").value > TODAY) { $("msg").textContent = "Please check the birth date."; $("t-date").click(); return; }
    lock(true);
    findCity().then(function () {
      var s = spec();
      if (plan === "all" ? pack(s) : owned(s)) { lock(false); return hand(s); }
      return pay(s, plan === "all" || walls().length ? "all" : "one");
    }).catch(function (e) { lock(false); $("msg").textContent = e.message; });
  }
  $("buy").addEventListener("click", function () { want("one"); });
  $("all").addEventListener("click", function () { want("all"); });
  /* From the "it's yours" sheet: the pack for the person that picture was made for. */
  $("more").addEventListener("click", function () { $("done").close(); if (last) { lock(true); pay(last, "all"); } });

  track("wall_open"); build();
  var open = get("mh-wall-open");
  if (open && open.order) ask(open).then(function (r) { if (r.paid && r.look === open.look) paid(open); }).catch(function (e) { if (e.status === 404) set("mh-wall-open", null); });
})(window, document);
