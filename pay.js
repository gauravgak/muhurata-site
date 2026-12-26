/* Automatic payment for the full report. Load after api.js.

   mhPay.buy(details, button, plan) opens checkout, then shows the download link.

   The order token is kept on this device, so someone who closes the page
   after paying finds their report waiting when they come back. */
(function (w) {
  var KEY = "mh-report-order", bar = null, timer = null;

  function saved() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function keep(o) { try { o ? localStorage.setItem(KEY, JSON.stringify(o)) : localStorage.removeItem(KEY); } catch (e) {} }

  function loadCheckout() {
    if (w.Razorpay) return Promise.resolve();
    return new Promise(function (ok, no) {
      var s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = ok;
      s.onerror = function () { s.remove(); no(new Error("Couldn't open the payment window. Check your connection and try again.")); };
      document.head.appendChild(s);
    });
  }

  /* Once payment is through, take the buy options away — the picker, the
     early button and the sticky bar — so the only thing left is the report. */
  function hideBuyUI() {
    ["#rd-sticky", ".rd-actions", ".rd-cta-early", ".mm-buy"].forEach(function (sel) {
      var el = document.querySelector(sel);
      if (el) el.style.display = "none";
    });
  }

  function show(text, order, good) {
    if (!bar) {
      bar = document.createElement("div");
      bar.setAttribute("role", "status");
      document.body.appendChild(bar);
    }
    bar.className = good ? "mh-paybar is-good" : "mh-paybar";
    bar.textContent = "";
    var got = false;
    var t = document.createElement("span"); t.textContent = text; bar.appendChild(t);
    if (order) {
      var a = document.createElement("a");
      a.className = "mh-pill"; a.textContent = "Open report"; a.target = "_blank"; a.rel = "noopener";
      a.href = pdf(order, "?view=read");
      a.onclick = function () {
        got = true; last(order);
        if (!w.mhReview || bar.querySelector(".pb-rv")) return;
        setTimeout(function () {                  // once they have had it for a moment
          if (!bar) return;
          t.textContent = "How was your report?";
          var r = document.createElement("button");
          r.type = "button"; r.className = "mh-pill pb-rv"; r.textContent = "Rate it";
          r.onclick = function () { w.mhReview(order); };
          bar.insertBefore(r, a); a.className = "pb-again"; a.textContent = "Open again";
        }, 5000);
      };
      bar.appendChild(a);
    }
    var x = document.createElement("button");
    x.type = "button"; x.setAttribute("aria-label", "Dismiss"); x.textContent = "\u00d7";
    x.onclick = function () { clearTimeout(timer); bar.remove(); bar = null; if (got) keep(null); };   // until downloaded, it comes back on the next visit
    bar.appendChild(x);
  }

  /* The big screen after paying. A thin bar was too easy to miss.
     stage: "confirm", "write" or "ready". Closing it leaves the bar. */
  var sheet = null, tucked = false, opened = false;
  var inApp = /Instagram|FBAN|FBAV|FB_IAB|Line\/|Snapchat/i.test(navigator.userAgent);
  function pdf(order, how) { return w.API_BASE + "/api/pay/order/" + encodeURIComponent(order) + "/report.pdf" + (how || ""); }
  function home(order) { return w.location.origin + "/?report=" + encodeURIComponent(order); }
  function away() { if (sheet) { sheet.remove(); sheet = null; document.removeEventListener("keydown", esc); } }
  function esc(e) { if (e.key === "Escape") tuck(); }
  function tuck() {
    var was = sheet && sheet.getAttribute("data-stage"), o = saved(); away(); tucked = true;
    if (was === "ready" && o) { if (opened) { last(o.order); keep(null); } else show("Your report is ready.", o.order, true); }
    else if (was) show("Writing your report. It will open here when it\u2019s ready.", null, true);
  }
  function last(order) { try { localStorage.setItem("mh-report-last", order); } catch (e) {} mine(); }
  /* "My report" in the footer, so it can always be found again on this phone */
  function mine() {
    var a = document.querySelector("[data-my-report]"), t = null;
    try { t = localStorage.getItem("mh-report-last"); } catch (e) {}
    if (a && t) { a.href = pdf(t, "?view=read"); a.hidden = false; }
  }
  function stage(name, order) {
    if (tucked && name !== "ready") { if (!bar) show("Writing your report. It will open here when it\u2019s ready.", null, true); return; }
    if (sheet && sheet.getAttribute("data-stage") === name) return;
    if (bar) { bar.remove(); bar = null; }
    var fresh = !sheet;
    if (fresh) { sheet = document.createElement("div"); sheet.className = "pr-ov"; sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "true"); sheet.setAttribute("aria-label", "Your report"); document.body.appendChild(sheet); document.addEventListener("keydown", esc); }
    sheet.setAttribute("data-stage", name);
    var ready = name === "ready", link = home(order);
    sheet.innerHTML = '<div class="pr-box"><button type="button" class="pr-x" aria-label="Close">\u00d7</button>'
      + (ready ? '<div class="pr-scroll" aria-hidden="true">\ud83d\udcdc</div><h2>Your report is ready</h2><p>Tap the button to read it.</p>'
          + '<a class="pr-open" target="_blank" rel="noopener" href="' + pdf(order, "?view=read") + '">Open my report</a>'
        : '<div class="pr-spin" aria-hidden="true"></div><h2>' + (name === "write" ? "Payment received \u2714" : "Confirming your payment") + "</h2><p>"
          + (name === "write" ? "We are writing your report now. It takes a few minutes. <b>Stay on this page</b> and it will open here." : "This takes a few seconds. Please don\u2019t close this page.") + "</p>")
      + (name === "confirm" ? "" : '<p class="pr-save">' + (ready ? "Keep it safe:" : "Have to go? Save your link first:") + '</p><div class="pr-two">'
          + '<a target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent("My Muhurata report: " + link) + '">WhatsApp it to me</a>'
          + (ready ? '<a href="' + pdf(order) + '">Download PDF</a>' : '<button type="button" data-copy>Copy link</button>') + "</div>"
          + (ready && inApp ? '<p class="pr-tip">Doesn\u2019t open? You are inside another app. Tap <b>Copy link</b> and open it in Chrome or Safari. <button type="button" data-copy>Copy link</button></p>' : ""))
      + '<p class="pr-help">Any problem? <a href="/?help=1">Tell us</a> and we will fix it or give your money back.</p></div>';
    sheet.querySelector(".pr-x").onclick = tuck;
    [].forEach.call(sheet.querySelectorAll("[data-copy]"), function (b) {
      b.onclick = function () {
        function by() { var t = document.createElement("textarea"); t.value = link; t.style.cssText = "position:fixed;opacity:0"; sheet.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e) {} t.remove(); }
        (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(link).catch(by) : Promise.resolve(by())).then(function () { b.textContent = "Copied \u2714"; });
      };
    });
    if (ready) [].forEach.call(sheet.querySelectorAll('a[href*="report.pdf"]'), function (a) {
      a.addEventListener("click", function () {
        opened = true; last(order);
        setTimeout(function () {                    // once they have had it for a moment
          var box = sheet && sheet.querySelector(".pr-help");
          if (!box || !w.mhReview || sheet.querySelector(".pr-rate")) return;
          var q = document.createElement("button"); q.type = "button"; q.className = "pr-rate"; q.textContent = "How was it? Rate your report";
          q.onclick = function () { away(); keep(null); w.mhReview(order); };
          box.parentNode.insertBefore(q, box); sheet.querySelector(".pr-open").textContent = "Open it again";
        }, 5000);
      });
    });
    if (fresh || ready) sheet.querySelector(ready ? ".pr-open" : ".pr-x").focus({ preventScroll: true });
  }

  /* A little sparkle burst when the report lands — the scroll "opening".
     Once per page, never on reduced-motion. */
  var sparkled = false;
  function sparkle() {
    if (sparkled || (w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    sparkled = true;
    var cx = w.innerWidth / 2, cy = w.innerHeight * .4;
    for (var i = 0; i < 28; i++) {
      var s = document.createElement("div");
      s.className = "rd-spark";
      var ang = (Math.PI * 2 * i) / 28 + Math.random(), dist = 70 + Math.random() * 150;
      s.style.left = cx + "px"; s.style.top = cy + "px";
      s.style.setProperty("--dx", Math.cos(ang) * dist + "px");
      s.style.setProperty("--dy", (Math.sin(ang) * dist - 40) + "px");
      s.style.animationDelay = (Math.random() * 0.12) + "s";
      if (i % 3 === 0) { s.style.width = "6px"; s.style.height = "6px"; s.style.opacity = ".85"; }
      document.body.appendChild(s);
      setTimeout(function (el) { return function () { el.remove(); }; }(s), 1100);
    }
  }

  /* justPaid: the buyer has just finished checkout, so say so while we wait
     for confirmation. Otherwise stay silent unless there's something paid. */
  function follow(o, justPaid, tries) {
    clearTimeout(timer);
    tries = tries || 0;
    w.mhApiFetch("/api/pay/order/" + encodeURIComponent(o.order), { anon: true }).then(function (s) {
      if (s.ready) { hideBuyUI(); stage("ready", o.order); sparkle(); return; }
      if (s.paid) { hideBuyUI(); stage("write", o.order); }
      else if (!justPaid) return;
      else if (tries > 20) { away(); show("Your bank is still confirming the payment. Come back to this page later and your report will be here."); return; }
      else stage("confirm", o.order);
      timer = setTimeout(function () { follow(o, justPaid, tries + 1); }, 5000);
    }).catch(function (e) {
      if (e.status === 404) { keep(null); return; }
      if (justPaid && tries < 20) timer = setTimeout(function () { follow(o, justPaid, tries + 1); }, 8000);
    });
  }

  function buy(d, btn, plan) {
    var label = btn.querySelector("span") || btn, was = label.textContent;
    btn.disabled = true; label.textContent = "Opening payment\u2026";
    function reset() { btn.disabled = false; label.textContent = was; }
    /* sends the sign-in, so the owner can try test keys on the live site */
    return w.mhApiFetch("/api/pay/order", { body: {
      name: d.name, dob: d.dob, tob: d.tob, place: d.place, phone: d.phone || "", plan: plan, partner: d.partner,
      ref: (w.mhRef && w.mhRef.from()) || "" } })
      .then(function (o) {
        // Admin (family) accounts get the report free — no checkout window.
        if (o.admin) {
          keep(o); reset(); hideBuyUI();
          tucked = opened = false; stage("write", o.order);
          follow(o, true);
          return true;
        }
        return loadCheckout().then(function () {
          return new Promise(function (done) {
            var failed = "";
            var rzp = new w.Razorpay({
              key: o.key, order_id: o.razorpay_order_id, amount: o.amount, currency: "INR",
              name: "Muhurata", description: ({ week: "Weekly horoscope", year: "Full year horoscope", quarter: "3 months horoscope", love: "Love report", marriage: "Marriage report", career: "Career report", money: "Money report", match: "Matching report" }[plan] || "Report") + " for " + d.name + (d.partner ? " and " + d.partner.name : ""),
              prefill: { name: d.name, contact: d.phone || "" },
              theme: { color: "#f4b52e" },
              handler: function (r) {
                keep(o); reset(); hideBuyUI(); tucked = opened = false; stage("confirm", o.order); done(true);
                w.mhApiFetch("/api/pay/order/" + encodeURIComponent(o.order) + "/verify", { anon: true, body: r })
                  .then(function () { follow(o, true); })
                  .catch(function (e) {
                    if (e.status === 400) { away(); show("We couldn't verify this payment. If money left your account, tap Need help? on this page and tell us."); }
                    else follow(o, true);   // a network slip: ask again rather than alarm them
                  });
              },
              modal: { ondismiss: function () {
                if (w.mhTrack) w.mhTrack(failed ? "pay_failed" : "checkout_close", { plan: plan });
                keep(o); reset(); done(true);
                if (failed) show(failed); else follow(o, false);
              } }
            });
            rzp.on("payment.failed", function (r) {
              failed = "The payment didn't go through" + (r && r.error && r.error.description ? ": " + r.error.description : ".")
                + " You can try again.";
            });
            if (w.mhTrack) w.mhTrack("checkout_open", { plan: plan });
            rzp.open();
          });
        });
      })
      .catch(function (e) {
        reset();
        show(e.code === "unavailable" ? "Payments aren't available right now. Nothing was charged. Please try again later." : e.message);
      });
  }

  w.mhPay = { buy: buy };
  document.addEventListener("DOMContentLoaded", function () {
    var t = new URLSearchParams(w.location.search).get("report");        // the link they saved
    if (t && /^[\w-]{20,64}$/.test(t)) { keep({ order: t }); w.history.replaceState(null, "", w.location.pathname); }
    mine();
    var o = saved(); if (o && o.order) follow(o, false);
  });
})(window);
