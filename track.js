/* Muhurata: anonymous counts for the sales dashboard, and share links.

   mhTrack(kind, {plan})  counts one visit or tap. Nothing about the person
                          is sent: no name, no phone, no IP stored.
   mhRef.mine()           this phone's own share code, for its star card links
   mhRef.from()           the code of the link that brought this phone here

   The admin dashboard sets mh-no-track, so your own visits don't count. */
(function (w) {
  var RE = /^[a-z0-9]{4,12}$/;
  function get(k) { try { return w.localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { w.localStorage.setItem(k, v); } catch (e) {} }
  function today() { return new Date(Date.now() + 19800000).toISOString().slice(0, 10); }   // Indian date

  function mine() {
    var m = get("mh-my-ref");
    if (!m || !RE.test(m)) {
      m = ""; var a = "abcdefghijkmnpqrstuvwxyz23456789";
      for (var i = 0; i < 6; i++) m += a.charAt(Math.floor(Math.random() * a.length));
      set("mh-my-ref", m);
    }
    return m;
  }
  function from() { var r = get("mh-ref"); return r && RE.test(r) ? r : ""; }

  function send(kind, extra) {
    if (get("mh-no-track")) return;
    var body = { kind: kind, ref: from() };
    if (extra && extra.plan) body.plan = extra.plan;
    var base = (w.MH_CONFIG && w.MH_CONFIG.API_BASE) || w.API_BASE || "";
    var url = base + "/api/event", data = JSON.stringify(body);
    try {
      // text/plain keeps it a simple request: no CORS preflight, survives the page closing
      if (navigator.sendBeacon && navigator.sendBeacon(url, new Blob([data], { type: "text/plain" }))) return;
    } catch (e) {}
    try { fetch(url, { method: "POST", body: data, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(function () {}); } catch (e) {}
  }

  // arrived through someone's star card?
  try {
    var q = (new URLSearchParams(w.location.search).get("ref") || "").toLowerCase();
    if (RE.test(q) && q !== mine()) {
      if (!from()) set("mh-ref", q);                       // first link gets the credit
      if (get("mh-ref-day") !== today() + q) { set("mh-ref-day", today() + q); send("ref_visit"); }
    }
  } catch (e) {}
  // one visit per phone per day
  if (get("mh-visit-day") !== today()) { set("mh-visit-day", today()); send("visit"); }

  var sent = {};
  w.mhTrack = send;
  w.mhTrackOnce = function (kind, extra) { if (!sent[kind]) { sent[kind] = 1; send(kind, extra); } };   // once per page load
  w.mhRef = { mine: mine, from: from };
})(window);
