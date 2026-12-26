/* Where the planets are, worked out in the browser. Sidereal, Lahiri, whole signs.
   Close enough to draw with (checked against chart_engine.py); reports still use the server. */
(function (w) {
  var R = Math.PI / 180, AY = 23.857;
  var n360 = function (x) { return ((x % 360) + 360) % 360; }, S = function (d) { return Math.sin(d * R); }, C = function (d) { return Math.cos(d * R); };
  // a, e, i, L, long. of perihelion, node at J2000, then the change in L, perihelion and node each century
  var EL = {
    Mercury: [0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, 149472.67411175, 0.16047689, -0.12534081],
    Venus: [0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, 58517.81538729, 0.00268329, -0.27769418],
    Earth: [1.00000261, 0.01671123, 0, 100.46457166, 102.93768193, 0, 35999.37244981, 0.32327364, 0],
    Mars: [1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 19140.30268499, 0.44441088, -0.29257343],
    Jupiter: [5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, 3034.74612775, 0.21252668, 0.20469106],
    Saturn: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, 1222.49362201, -0.41897216, -0.28867794]
  };
  function helio(p, T) {
    var q = EL[p], a = q[0], e = q[1], inc = q[2], L = q[3] + q[6] * T, pe = q[4] + q[7] * T, no = q[5] + q[8] * T;
    var M = n360(L - pe), E = M; for (var k = 0; k < 8; k++) E = M + e / R * S(E);
    var x = a * (C(E) - e), y = a * Math.sqrt(1 - e * e) * S(E), o = pe - no;
    return [(C(o) * C(no) - S(o) * S(no) * C(inc)) * x + (-S(o) * C(no) - C(o) * S(no) * C(inc)) * y,
            (C(o) * S(no) + S(o) * C(no) * C(inc)) * x + (-S(o) * S(no) + C(o) * C(no) * C(inc)) * y];
  }
  function sky(ms) {                                       // ms: UTC time
    var T = (ms / 864e5 + 2440587.5 - 2451545) / 36525, ay = AY + 1.397 * T, out = {}, E = helio("Earth", T);
    out.Sun = n360(Math.atan2(-E[1], -E[0]) / R - AY);
    var D = 297.8502 + 445267.1115 * T, M = 357.5291 + 35999.0503 * T, m = 134.9634 + 477198.8676 * T, F = 93.2721 + 483202.0175 * T;
    out.Moon = n360(218.3165 + 481267.8813 * T + 6.2888 * S(m) + 1.274 * S(2 * D - m) + .6583 * S(2 * D) + .2136 * S(2 * m) - .1851 * S(M) - .1143 * S(2 * F)
      + .0588 * S(2 * D - 2 * m) + .0571 * S(2 * D - M - m) + .0533 * S(2 * D + m) + .0458 * S(2 * D - M) - .0409 * S(M - m) - .0347 * S(D) - .0304 * S(M + m) - ay);
    ["Mars", "Mercury", "Jupiter", "Venus", "Saturn"].forEach(function (p) { var h = helio(p, T); out[p] = n360(Math.atan2(h[1] - E[1], h[0] - E[0]) / R - AY); });
    out.Rahu = n360(125.0445 - 1934.1363 * T - 1.4979 * S(2 * (D - F)) - .15 * S(M) - .1226 * S(2 * D) + .1176 * S(2 * F) - .0801 * S(2 * (m - F)) - ay);
    out.Ketu = n360(out.Rahu + 180);
    return out;
  }
  function asc(ms, lat, lon) {
    var d = ms / 864e5 + 2440587.5 - 2451545, T = d / 36525, t = n360(280.46062 + 360.98564737 * d + lon), e = 23.4393;
    return n360(Math.atan2(C(t), -(S(t) * C(e) + Math.tan(lat * R) * S(e))) / R - AY - 1.397 * T);
  }
  // Easier and harder months: the same rules as forecast.py
  var HELP = { Sun: [3, 6, 10, 11], Mars: [3, 6, 11], Mercury: [2, 4, 6, 8, 10, 11], Jupiter: [2, 5, 7, 9, 11], Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12], Saturn: [3, 6, 11] };
  var WT = { Sun: 1, Mars: 1.2, Mercury: .8, Jupiter: 1.5, Venus: 1, Saturn: 1.5 }, NOON = 6.5 * 36e5;
  function pull(ms, moon) {
    var at = sky(ms), s = 0;
    for (var p in HELP) s += HELP[p].indexOf((Math.floor(at[p] / 30) - moon + 12) % 12 + 1) >= 0 ? WT[p] : -WT[p];
    return Math.round(s * 1e6) / 1e6;
  }
  function moods(moon, year) {
    var i, a = []; for (i = 0; i < 12; i++) a.push(pull(Date.UTC(year, i, 21) + NOON, moon));
    a.sort(function (x, y) { return x - y; });
    var mean = a.reduce(function (x, y) { return x + y; }, 0) / 12, k = mean < -2.5 ? [5, 3] : mean > .5 ? [3, 5] : [4, 4], lo = a[k[0] - 1], hi = a[12 - k[1]], out = [];
    for (i = 0; i < 12; i++) {
      var last = new Date(Date.UTC(year, i + 1, 0)).getUTCDate(), v = pull(Date.UTC(year, i, 1 + Math.floor((last - 1) * 2 / 3)) + NOON, moon);
      out.push(lo >= hi ? "steady" : v <= lo ? "harder" : v >= hi ? "easier" : "steady");
    }
    return out;
  }
  w.mhMoonPhase = function (ms) { var p = sky(ms); return n360(p.Moon - p.Sun); };          // 0 new, 180 full
  function root(n) { while (n > 9) n = String(n).split("").reduce(function (a, b) { return a + +b; }, 0); return n; }
  var sum = function (s) { return s.split("").reduce(function (a, b) { return a + +b; }, 0); };
  /* o: {name, date "YYYY-MM-DD", time "HH:MM", city, lat, lon, year} in Indian time */
  w.mhBirth = function (o) {
    var ymd = o.date.split("-"), hm = o.time.split(":"), ms = Date.UTC(+ymd[0], ymd[1] - 1, +ymd[2], +hm[0], +hm[1]) - 5.5 * 36e5;
    var pos = sky(ms), all = ymd.join(""), bn = root(+ymd[2]), ln = root(sum(all)), count = {};
    (all.replace(/0/g, "") + bn + ln).split("").forEach(function (c) { count[c] = (count[c] || 0) + 1; });
    return { name: o.name, city: o.city, y: +ymd[0], m: +ymd[1], d: +ymd[2], h: +hm[0], min: hm[1], year: o.year, pos: pos, asc: asc(ms, o.lat, o.lon),
      nak: Math.floor(pos.Moon / (360 / 27)), phase: n360(pos.Moon - pos.Sun), moods: moods(Math.floor(pos.Moon / 30), o.year),
      birthNo: bn, lifeNo: ln, yearNo: root(+ymd[2] + +ymd[1] + sum(String(o.year))), count: count };
  };
})(typeof window === "undefined" ? globalThis : window);
