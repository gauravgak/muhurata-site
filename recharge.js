/* Naksha recharge: Rs 10 a question, sold in packs. Load after api.js.

   mhRecharge.panel(onDone) returns the pack picker to drop into the chat.
   onDone(credits) runs once Razorpay has confirmed the money and the
   server has added the questions. Prices come from the server; the ones
   below are only for drawing the buttons before it answers. */
(function (w, d) {
  var PACKS = [
    { id: "p50", rupees: 50, credits: 5 },
    { id: "p100", rupees: 100, credits: 11 },
    { id: "p200", rupees: 200, credits: 25 }
  ];

  function loadCheckout() {
    if (w.Razorpay) return Promise.resolve();
    return new Promise(function (ok, no) {
      var s = d.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = ok;
      s.onerror = function () { s.remove(); no(new Error("Couldn't open the payment window. Check your connection and try again.")); };
      d.head.appendChild(s);
    });
  }

  function tag(p) {
    var bonus = p.credits - p.rupees / 10;
    if (bonus >= 5) return '<em>Best value \u00b7 +' + bonus + ' free</em>';
    if (bonus > 0) return '<em>+' + bonus + ' free</em>';
    return "";
  }

  /* After checkout: ask the server until Razorpay has confirmed. */
  function confirm(order, receipt, msg, onDone, tries) {
    return w.mhApiFetch("/api/naksha/recharge/" + encodeURIComponent(order) + "/verify", { body: receipt || {} })
      .then(function (r) {
        if (r.credited) { onDone(r.credits); return; }
        if (tries > 12) { msg.textContent = "Still confirming with your bank. Your questions will appear here within a few minutes."; return; }
        setTimeout(function () { confirm(order, null, msg, onDone, tries + 1); }, 3000);
      })
      .catch(function (e) {
        if (e.status === 400) msg.textContent = "We couldn't verify this payment. If money left your account, tap Need help? at the bottom of the home page and tell us.";
        else setTimeout(function () { confirm(order, null, msg, onDone, tries + 1); }, 4000);
      });
  }

  function buy(pack, btn, msg, onDone) {
    var all = btn.parentNode.querySelectorAll("button");
    function lock(on) { for (var i = 0; i < all.length; i++) all[i].disabled = on; }
    lock(true); msg.textContent = "Opening payment\u2026";
    if (w.mhTrack) w.mhTrack("recharge_click", { plan: pack.id });
    var u = w.mhAuth && w.mhAuth.user && w.mhAuth.user();
    w.mhApiFetch("/api/naksha/recharge", { body: { pack: pack.id, ref: (w.mhRef && w.mhRef.from()) || "" } })
      .then(function (o) {
        return loadCheckout().then(function () {
          var failed = "";
          var rzp = new w.Razorpay({
            key: o.key, order_id: o.razorpay_order_id, amount: o.amount, currency: "INR",
            name: "Muhurata", description: o.credits + " Naksha questions",
            prefill: { email: (u && u.email) || "" },
            theme: { color: "#f4b52e" },
            handler: function (r) {
              msg.textContent = "Confirming your payment\u2026";
              confirm(o.order, r, msg, onDone, 0);
            },
            modal: { ondismiss: function () {
              if (w.mhTrack) w.mhTrack(failed ? "pay_failed" : "recharge_close", { plan: pack.id });
              lock(false);
              msg.textContent = failed || "";
              if (!failed) w.mhApiFetch("/api/naksha/recharge/" + encodeURIComponent(o.order) + "/verify", { body: {} })
                .then(function (r) { if (r.credited) onDone(r.credits); }).catch(function () {});   // paid, then closed?
            } }
          });
          rzp.on("payment.failed", function (r) {
            failed = "The payment didn't go through" + (r && r.error && r.error.description ? ": " + r.error.description : ".") + " You can try again.";
          });
          msg.textContent = "";
          rzp.open();
        });
      })
      .catch(function (e) {
        lock(false);
        msg.textContent = e.code === "unavailable"
          ? "Recharge isn't open just yet. Your free questions come back tomorrow."
          : (e.code === "unauthorized" ? "Please sign in again first." : (e.message || "Something went wrong. Nothing was charged."));
      });
  }

  function panel(onDone, packs) {
    var el = d.createElement("div");
    el.className = "nk-recharge";
    el.innerHTML = '<b>Keep asking Naksha</b>'
      + '<span class="nk-r-sub">\u20b910 a question. Your questions never expire.</span>'
      + '<div class="nk-packs"></div><p class="nk-r-msg" role="status"></p>';
    var row = el.querySelector(".nk-packs"), msg = el.querySelector(".nk-r-msg");
    if (w.mhTrack) w.mhTrack("recharge_seen");
    (packs && packs.length ? packs : PACKS).forEach(function (p) {
      var b = d.createElement("button");
      b.type = "button"; b.className = "nk-pack" + (p.id === "p100" ? " is-pick" : "");
      b.innerHTML = '<strong>\u20b9' + p.rupees + '</strong><span>' + p.credits + ' questions</span>' + tag(p);
      b.addEventListener("click", function () {
        buy(p, b, msg, function (credits) {
          el.classList.add("is-done");
          el.innerHTML = '<b>\u2728 Recharged</b><span class="nk-r-sub">You have ' + credits + ' question' + (credits === 1 ? "" : "s") + '. Ask away.</span>';
          onDone(credits);
        });
      });
      row.appendChild(b);
    });
    return el;
  }

  w.mhRecharge = { panel: panel };
})(window, document);
