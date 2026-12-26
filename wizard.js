/* Wizard mode: a parchment-and-ink look the visitor can switch on with the
   wand in the top bar. Remembered per browser. Loaded in <head> so the page
   never flashes dark first. All the styling lives in theme.css under
   html[data-mode="wizard"]. */
(function (w, d) {
  var KEY = "mh-mode", root = d.documentElement;
  function saved() { try { return localStorage.getItem(KEY) === "wizard"; } catch (e) { return false; } }
  function fonts() {
    if (d.getElementById("wz-fonts")) return;
    var l = d.createElement("link");
    l.id = "wz-fonts"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=EB+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap";
    (d.head || root).appendChild(l);
  }
  function meta(on) {
    var m = d.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", on ? "#e9d6ad" : "#0e0b08");
  }
  function apply(on) {
    if (on) { root.setAttribute("data-mode", "wizard"); fonts(); }
    else root.removeAttribute("data-mode");
    root.setAttribute("data-theme", on ? "light" : "dark");   // text colours follow the look on screen
    meta(on);
    var bs = d.querySelectorAll(".mh-wand");
    for (var i = 0; i < bs.length; i++) {
      bs[i].setAttribute("aria-pressed", on ? "true" : "false");
      bs[i].title = on ? "Back to night mode" : "Wizard mode";
    }
  }
  function burst(btn) {
    if (w.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var r = btn.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (var i = 0; i < 18; i++) {
      var s = d.createElement("i"), a = Math.random() * Math.PI * 2, dist = 40 + Math.random() * 70;
      s.className = "wz-spark";
      s.textContent = i % 3 ? "\u2726" : "\u2727";
      s.style.left = cx + "px"; s.style.top = cy + "px";
      s.style.setProperty("--dx", Math.cos(a) * dist + "px");
      s.style.setProperty("--dy", Math.sin(a) * dist + "px");
      s.style.animationDelay = (Math.random() * 120) + "ms";
      d.body.appendChild(s);
      setTimeout(function (el) { return function () { el.remove(); }; }(s), 1100);
    }
  }
  var WAND = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20 15 9"/><path d="M15 4v2M15 12v2M11 8h2M17 8h2M12.2 5.2l1.4 1.4M16.4 9.4l1.4 1.4M17.8 5.2l-1.4 1.4"/></svg>';
  function make() {
    var b = d.createElement("button");
    b.type = "button"; b.className = "mh-wand";
    b.setAttribute("aria-label", "Wizard mode");
    b.innerHTML = WAND + '<span class="lbl">Wizard</span>';
    b.addEventListener("click", function () {
      var on = root.getAttribute("data-mode") !== "wizard";
      try { localStorage.setItem(KEY, on ? "wizard" : "night"); } catch (e) {}
      apply(on); burst(b);
      if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) {}
      if (w.mhTrack) try { w.mhTrack(on ? "wizard_on" : "wizard_off"); } catch (e) {}
    });
    return b;
  }
  apply(saved());
  d.addEventListener("DOMContentLoaded", function () {
    var right = d.querySelector(".mh-nav-right");
    if (right) right.insertBefore(make(), right.firstChild);
    var old = d.getElementById("thm");              // the retired light/dark switch
    if (old && !right) old.parentNode.replaceChild(make(), old);
    else if (old) old.style.display = "none";
    apply(root.getAttribute("data-mode") === "wizard");
  });
  w.mhWizard = { set: function (on) { try { localStorage.setItem(KEY, on ? "wizard" : "night"); } catch (e) {} apply(on); } };
})(window, document);
