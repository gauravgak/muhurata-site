/* The "Need help?" form. Any [data-help] link opens it, and so does ?help=1.
   Messages go to the owner's dashboard. */
(function (w, d) {
  function open() {
    if (d.querySelector(".hp-ov")) return;
    var back = d.activeElement, o = d.createElement("div");
    o.className = "sm-ov hp-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Need help?");
    o.innerHTML = '<div class="sm-top"><b>Need help?</b><button type="button" class="hp-x" aria-label="Close">\u00d7</button></div>'
      + '<form class="hp-f"><p>Tell us what went wrong. If you paid and didn\u2019t get your report, we will send it or give your money back.</p>'
      + '<label for="hp-n">Your name</label><input id="hp-n" maxlength="120" autocomplete="name">'
      + '<label for="hp-c">Phone or email, so we can reply</label><input id="hp-c" maxlength="120" autocomplete="tel">'
      + '<label for="hp-m">What happened?</label><textarea id="hp-m" rows="4" maxlength="1500"></textarea>'
      + '<input class="hp-w" tabindex="-1" autocomplete="off" aria-hidden="true">'
      + '<p class="hp-e" role="alert"></p><button class="rd-pdf-btn" type="submit">Send</button></form>';
    function close() { d.removeEventListener("keydown", key); o.remove(); d.documentElement.style.overflow = ""; if (back && back.focus) back.focus(); }
    function key(e) { if (e.key === "Escape") close(); }
    function v(s) { return o.querySelector(s).value.trim(); }
    var p = w.mhProfile || {}, err = o.querySelector(".hp-e"), btn = o.querySelector("[type=submit]");
    o.querySelector("#hp-n").value = p.name || ""; o.querySelector("#hp-c").value = p.phone || "";
    o.querySelector(".hp-x").addEventListener("click", close);
    d.addEventListener("keydown", key);
    o.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault(); err.textContent = "";
      if (v("#hp-c").length < 6) { err.textContent = "Please add your phone or email, so we can reply."; o.querySelector("#hp-c").focus(); return; }
      if (v("#hp-m").length < 3) { err.textContent = "Please tell us what happened."; o.querySelector("#hp-m").focus(); return; }
      btn.disabled = true; btn.textContent = "Sending\u2026";
      w.mhApiFetch("/api/help", { anon: true, body: { name: v("#hp-n"), contact: v("#hp-c"), message: v("#hp-m"), website: v(".hp-w") } })
        .then(function () { o.querySelector("form").innerHTML = "<p><b>Got it, thank you.</b> We will reply on the phone or email you gave.</p>"; })
        .catch(function (x) { btn.disabled = false; btn.textContent = "Send"; err.textContent = x.message || "That didn't go through. Please try again."; });
    });
    d.documentElement.style.overflow = "hidden"; d.body.appendChild(o); o.querySelector("#hp-n").focus();
  }
  d.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("[data-help]"); if (a) { e.preventDefault(); open(); } });
  if (/[?&]help=1/.test(w.location.search)) open();
})(window, document);
