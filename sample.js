/* "See a sample report": four real pages to swipe through, made for an
   invented person. The pictures load only when someone asks for them. */
(function (w, d) {
  var CAPS = ["The first page", "Love, work and money, in simple words", "Every month, one by one", "Your kundli and dasha at the end"];
  w.mhSample = function () {
    if (w.mhTrack) w.mhTrack("sample_open");
    var back = d.activeElement, o = d.createElement("div");
    o.className = "sm-ov"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Sample report");
    o.innerHTML = '<div class="sm-top"><b>Sample report</b><button type="button" aria-label="Close">\u00d7</button></div>'
      + '<div class="sm-row" tabindex="0">' + CAPS.map(function (c, i) {
        return '<figure><img src="sample/page' + (i + 1) + '.jpg" width="800" height="1131" alt="Sample page: ' + c + '"><figcaption>' + c + "</figcaption></figure>";
      }).join("") + "</div>"
      + '<p class="sm-note">Made for an invented person. Yours is written from your own birth details. Swipe for more.</p>';
    function close() { d.removeEventListener("keydown", key); o.remove(); d.documentElement.style.overflow = ""; if (back && back.focus) back.focus(); }
    function key(e) { if (e.key === "Escape") close(); }
    o.addEventListener("click", function (e) { if (e.target === o) close(); });
    o.querySelector("button").addEventListener("click", close);
    d.addEventListener("keydown", key);
    d.documentElement.style.overflow = "hidden";
    d.body.appendChild(o);
    o.querySelector("button").focus();
  };
})(window, document);
