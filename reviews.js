/* Reviews from people who really bought a report.

   mhReviews            promise of {count, average, reviews}
   mhReviewsHtml(r, n)  the first n as cards, or "" when there are none
   mhReview(token)      the form; ?review=<token> opens it too
   Nothing is shown anywhere until there is a real, approved review. */
(function (w, d) {
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]; }); }
  var PLAN = { quarter: "3 month report", year: "full year report", love: "love report", career: "career report", money: "money report", match: "matching report" };
  function stars(n) { return '<span class="rv-s" role="img" aria-label="' + n + ' out of 5 stars">' + "\u2605\u2605\u2605\u2605\u2605".slice(0, n) + "<i>" + "\u2605\u2605\u2605\u2605\u2605".slice(n) + "</i></span>"; }

  w.mhReviews = w.mhApiFetch("/api/reviews", { anon: true }).catch(function () { return { count: 0, reviews: [] }; });
  w.mhReviewsHtml = function (r, n) {
    if (!r || !r.count) return "";
    return '<div class="rv-l">' + r.reviews.slice(0, n).map(function (x) {
      return "<figure>" + stars(x.stars) + "<blockquote>" + esc(x.text) + "</blockquote><figcaption>" + esc(x.name || "Anonymous")
        + " \u00b7 bought the " + (PLAN[x.plan] || "report") + ", " + esc(x.when) + "</figcaption></figure>";
    }).join("") + "</div>";
  };
  w.mhReviews.then(function (r) {
    var box = d.getElementById("reviews");
    if (!box || !r.count) return;
    box.innerHTML = '<div class="rise is-in"><h2>What our buyers say</h2><p class="say">' + r.average + " out of 5, from " + r.count + (r.count === 1 ? " person" : " people") + " who bought a report.</p></div>" + w.mhReviewsHtml(r, 6);
    box.hidden = false;
  });

  w.mhReview = function (token) {
    if (!token || d.querySelector(".rv-ov")) return;
    var o = d.createElement("div"), n = 0;
    o.className = "sm-ov rv-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Your review");
    o.innerHTML = '<div class="sm-top"><b>How was your report?</b><button type="button" class="hp-x" aria-label="Close">\u00d7</button></div>'
      + '<form class="hp-f"><div class="rv-pick" role="radiogroup" aria-label="Stars">' + [1, 2, 3, 4, 5].map(function (i) {
        return '<button type="button" role="radio" aria-checked="false" aria-label="' + i + (i === 1 ? " star" : " stars") + '" data-n="' + i + '">\u2605</button>'; }).join("") + "</div>"
      + '<label for="rv-t">In your own words. Please be honest.</label><textarea id="rv-t" rows="4" maxlength="600" placeholder="What was useful? What could be better?"></textarea>'
      + '<label class="rv-c"><input type="radio" name="rv-a" value="0" checked><span>Show my first name</span></label>'
      + '<label class="rv-c"><input type="radio" name="rv-a" value="1"><span>Keep me anonymous</span></label>'
      + '<p class="rv-n">We never show your surname, phone or birth details.</p><p class="hp-e" role="alert"></p><button class="rd-pdf-btn" type="submit">Send my review</button></form>';
    function close() { d.removeEventListener("keydown", key); o.remove(); d.documentElement.style.overflow = ""; }
    function key(e) { if (e.key === "Escape") close(); }
    d.addEventListener("keydown", key); o.querySelector(".hp-x").addEventListener("click", close);
    var picks = o.querySelectorAll(".rv-pick button"), err = o.querySelector(".hp-e"), btn = o.querySelector("[type=submit]");
    picks.forEach(function (b) { b.addEventListener("click", function () {
      n = +b.getAttribute("data-n"); err.textContent = "";
      picks.forEach(function (x) { var k = +x.getAttribute("data-n"); x.classList.toggle("on", k <= n); x.setAttribute("aria-checked", String(k === n)); });
    }); });
    o.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      var t = o.querySelector("#rv-t").value.trim();
      if (!n) { err.textContent = "Please tap the stars first."; return; }
      if (t.length < 5) { err.textContent = "Please write a few words."; return; }
      btn.disabled = true; btn.textContent = "Sending\u2026";
      w.mhApiFetch("/api/pay/order/" + encodeURIComponent(token) + "/review", { anon: true, body: { stars: n, text: t, anonymous: o.querySelector("[name=rv-a]:checked").value === "1" } })
        .then(function () { o.querySelector("form").innerHTML = "<p><b>Thank you!</b> This really helps us.</p>"
          + (n >= 4 ? '<p>Liked our work? <a href="https://razorpay.me/@muhurata" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;min-height:44px;color:#f4b52e">Buy us a coffee \u2615</a></p>' : ""); })
        .catch(function (x) { btn.disabled = false; btn.textContent = "Send my review"; err.textContent = x.message || "That didn't go through. Please try again."; });
    });
    d.documentElement.style.overflow = "hidden"; d.body.appendChild(o);
  };
  try {
    var q = new URLSearchParams(w.location.search).get("review");
    if (q) { w.mhReview(q); w.history.replaceState(null, "", w.location.pathname); }       // the token shouldn't stay in the address bar
  } catch (e) {}
})(window, document);
