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
      a.className = "mh-pill"; a.textContent = "Download report";
      a.href = w.API_BASE + "/api/pay/order/" + encodeURIComponent(order) + "/report.pdf";
      a.onclick = function () {
        got = true;
        if (!w.mhReview || bar.querySelector(".pb-rv")) return;
        setTimeout(function () {                  // once they have had it for a moment
          if (!bar) return;
          t.textContent = "How was your report?";
          var r = document.createElement("button");
          r.type = "button"; r.className = "mh-pill pb-rv"; r.textContent = "Rate it";
          r.onclick = function () { w.mhReview(order); };
          bar.insertBefore(r, a); a.className = "pb-again"; a.textContent = "Download again";
        }, 5000);
      };
      bar.appendChild(a);
    }
    var x = document.createElement("button");
    x.type = "button"; x.setAttribute("aria-label", "Dismiss"); x.textContent = "\u00d7";
    x.onclick = function () { clearTimeout(timer); bar.remove(); bar = null; if (got) keep(null); };   // until downloaded, it comes back on the next visit
    bar.appendChild(x);
  }

  /* A little sparkle burst when the report lands — the scroll "opening".
     Once per page, never on reduced-motion. */
  var sparkled = false;
  function sparkle() {
    if (sparkled || (w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    sparkled = true;
    var cx = w.innerWidth / 2, cy = bar ? bar.getBoundingClientRect().top : w.innerHeight - 70;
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
      if (s.ready) { hideBuyUI(); show("Your full report is ready.", o.order, true); sparkle(); return; }
      if (s.paid) { hideBuyUI(); show("Payment received. Writing your report, this can take a few minutes\u2026", null, true); }
      else if (!justPaid) return;
      else if (tries > 20) { show("Your bank is still confirming the payment. Come back to this page later and your report will be here."); return; }
      else show("Confirming your payment\u2026");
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
      name: d.name, dob: d.dob, tob: d.tob, place: d.place, phone: d.phone, plan: plan, partner: d.partner,
      ref: (w.mhRef && w.mhRef.from()) || "" } })
      .then(function (o) {
        // Admin (family) accounts get the report free — no checkout window.
        if (o.admin) {
          keep(o); reset(); hideBuyUI();
          show("Generating your report\u2026 this can take a few minutes.", null, true);
          follow(o, true);
          return true;
        }
        return loadCheckout().then(function () {
          return new Promise(function (done) {
            var failed = "";
            var rzp = new w.Razorpay({
              key: o.key, order_id: o.razorpay_order_id, amount: o.amount, currency: "INR",
              name: "Muhurata", description: ({ year: "Full year", love: "Love", marriage: "Marriage", career: "Career", money: "Money", match: "Matching" }[plan] || "3 month") + " report for " + d.name + (d.partner ? " and " + d.partner.name : ""),
              prefill: { name: d.name, contact: d.phone },
              theme: { color: "#f4b52e" },
              handler: function (r) {
                keep(o); reset(); hideBuyUI(); show("Confirming your payment\u2026"); done(true);
                w.mhApiFetch("/api/pay/order/" + encodeURIComponent(o.order) + "/verify", { anon: true, body: r })
                  .then(function () { follow(o, true); })
                  .catch(function (e) {
                    if (e.status === 400) show("We couldn't verify this payment. If money left your account, tap Need help? on this page and tell us.");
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
  document.addEventListener("DOMContentLoaded", function () { var o = saved(); if (o && o.order) follow(o, false); });
})(window);
