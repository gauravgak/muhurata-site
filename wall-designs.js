/* Eight wallpapers, each drawn from one birth (mhBirth) in one colour set. 430 x 932, saved at 3x.
   The top third stays quiet for the clock; nothing important sits below y = 830. */
(function (w) {
  var W = 430, H = 932, CX = 215, uid = 0;
  var NAK = ["अश्विनी","भरणी","कृत्तिका","रोहिणी","मृगशिरा","आर्द्रा","पुनर्वसु","पुष्य","आश्लेषा","मघा","पूर्वा फाल्गुनी","उत्तरा फाल्गुनी","हस्त","चित्रा","स्वाति","विशाखा","अनुराधा","ज्येष्ठा","मूल","पूर्वाषाढ़ा","उत्तराषाढ़ा","श्रवण","धनिष्ठा","शतभिषा","पूर्वा भाद्रपद","उत्तरा भाद्रपद","रेवती"];
  var NAKE = ["Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra","Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishta","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati"];
  var MON = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  var PL = {
    dawn:     { label: "Dawn", sky: ["#14143c","#3a2a6b","#99498a","#ee8478","#ffc48c"], water: ["#d9797c","#8a4280","#46296a","#1b1744"], bg: "#2c1c57", bg2: "#3d2a70", ink: "#ffeedd", dim: "#c9aed6", a: "#ffc46b", b: "#ff8a72", c: "#f5abcb", dark: "#26124a" },
    marigold: { label: "Marigold", sky: ["#052a24","#0c4a3b","#3d7a4e","#e3a23a","#ffd884"], water: ["#c98f35","#3d7048","#0f4a3b","#06291f"], bg: "#0c4a3b", bg2: "#0a3d31", ink: "#ffe9c2", dim: "#8fc0aa", a: "#ffb62e", b: "#ff8a12", c: "#ffd769", dark: "#4a1420" },
    monsoon:  { label: "Monsoon", sky: ["#0a2438","#0f4a63","#2b8294","#8fcfc4","#f7e3b0"], water: ["#9cc4b4","#2f7f8c","#0f4c63","#08253a"], bg: "#0d3f58", bg2: "#0a3247", ink: "#eefaf3", dim: "#8dbccb", a: "#86e3d3", b: "#f9c862", c: "#ffa184", dark: "#082c40" },
    gulabi:   { label: "Gulabi", sky: ["#8c2c6c","#c8508a","#f0839f","#fbb5a8","#ffe1bd"], water: ["#f2a3a4","#c25688","#852b69","#561a4c"], bg: "#f9bfcd", bg2: "#f3a7bb", ink: "#5c1441", dim: "#94406f", a: "#b52a78", b: "#ff8150", c: "#fff0e2", dark: "#ffeef2" },
    haldi:    { label: "Haldi", sky: ["#6a2c86","#b64a86","#f2794f","#ffab3a","#ffe07a"], water: ["#ffb549","#d8644f","#7d2f7c","#43205e"], bg: "#ffc52b", bg2: "#f6b10f", ink: "#401a52", dim: "#80500f", a: "#6d2c8d", b: "#ff6f33", c: "#fff4d2", dark: "#fff4d2" },
    chaandni: { label: "Chaandni", sky: ["#26356f","#5468ae","#97a8dd","#ccd4f2","#f7ecdf"], water: ["#c5cbe8","#7d8fce","#40539c","#202d63"], bg: "#e8ebf6", bg2: "#d6dbef", ink: "#1d2757", dim: "#66709e", a: "#3d54cc", b: "#ff9d5c", c: "#a9b7f2", dark: "#f7f8ff" },
    raat:     { label: "Raat", sky: ["#05060d","#0d101f","#1c2138","#3f4664","#a5a3b0"], water: ["#676a80","#2a2f48","#12162a","#06070f"], bg: "#0c0e18", bg2: "#191d2d", ink: "#f4f1e8", dim: "#8e94b0", a: "#efe7d2", b: "#aab4e6", c: "#59638f", dark: "#10131f" }
  };
  var COL = { Sun: "#ffd36b", Moon: "#fff6e4", Mars: "#ff7d5c", Mercury: "#8fe0b0", Jupiter: "#ffc65c", Venus: "#ffd9ec", Saturn: "#9db4ff", Rahu: "#b9a2d6", Ketu: "#cfc3bd" };
  var SZ = { Sun: 15, Moon: 14, Jupiter: 10.5, Venus: 9, Saturn: 9.5, Mars: 8, Mercury: 7, Rahu: 7.5, Ketu: 7.5 };
  function f(n) { return (+n).toFixed(1); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function rng(s) { return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function stops(a) { return a.map(function (c, i) { return '<stop offset="' + (i / (a.length - 1)) + '" stop-color="' + c + '"/>'; }).join(""); }
  function T(x, y, size, fill, text, fam, more) { return '<text x="' + f(x) + '" y="' + f(y) + '" text-anchor="middle" font-family="' + (fam || "Hind") + '" font-weight="' + (!fam || fam === "Hind" ? 500 : 400) + '" font-size="' + size + '" fill="' + fill + '" ' + (more || "") + ">" + text + "</text>"; }
  function polar(cx, cy, r, deg) { var t = deg * Math.PI / 180; return [cx + r * Math.cos(t), cy - r * Math.sin(t)]; }
  function born(d) { return d.d + " " + MON[d.m - 1] + " " + d.y; }
  function clock(d) { return ((d.h + 11) % 12 + 1) + ":" + d.min + (d.h < 12 ? " am" : " pm"); }
  function who(d, tail) { return esc((d.name ? d.name + (tail ? "’s " + tail + ", " : ", ") : "") + born(d)); }
  function nth(n) { var t = n % 100; return n + (t > 10 && t < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th"); }
  function nakName(d, y, size, fill) { var n = NAK[d.nak]; return T(CX, y, n.length > 11 ? size * .78 : size, fill, n, "RozhaD"); }
  function monthsRow(d, y, on, off) {
    return d.moods.map(function (m, i) {
      var x = CX + (i - 5.5) * 23.5, e = m === "easier";
      return '<circle cx="' + x + '" cy="' + y + '" r="' + (e ? 5.4 : 3) + '" fill="' + (e ? on : "none") + '" stroke="' + (e ? on : off) + '" stroke-width=".9"/>' + T(x, y + 20, 9.5, e ? on : off, "JFMAMJJASOND"[i]);
    }).join("");
  }

  function sky(d, p, u, o) {
    var cy = 500, Rr = 172, r = rng(7), s = "", i, x, y;
    var at = function (lon, rad) { return polar(CX, cy, rad || Rr, 180 + lon - d.asc); };
    s += '<defs><linearGradient id="s' + u + '" x1="0" y1="0" x2="0" y2="1">' + stops(p.sky) + '</linearGradient><linearGradient id="w' + u + '" x1="0" y1="0" x2="0" y2="1">' + stops(p.water) +
      '</linearGradient><radialGradient id="g' + u + '"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".9"/><stop offset=".3" stop-color="#ffc98a" stop-opacity=".45"/><stop offset="1" stop-color="#ffc98a" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="h' + u + '" cx=".34" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".45" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#160b33" stop-opacity=".45"/></radialGradient></defs>' +
      '<rect width="430" height="501" fill="url(#s' + u + ')"/><rect y="500" width="430" height="432" fill="url(#w' + u + ')"/>';
    for (i = 0; i < 130; i++) { x = r() * W; y = Math.pow(r(), 1.5) * 380; s += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + [.4, .5, .6, .9][i % 4] + '" fill="#fff" opacity="' + ((1 - y / 410) * (.3 + r() * .6)).toFixed(2) + '"/>'; }
    var sun = at(d.pos.Sun); s += '<ellipse cx="' + f(sun[0]) + '" cy="' + f(sun[1]) + '" rx="190" ry="130" fill="url(#g' + u + ')"/>';
    [[12, p.water[1], .7], [6, p.water[2], .95]].forEach(function (g, k) {
      var a = "", b = ""; for (x = 0; x <= W; x += 5) { y = g[0] * (1 + .6 * Math.sin(x / 47 + 1 + k * 3) + .35 * Math.sin(x / 21 + k)); a += " " + x + "," + f(cy - y); b += " " + x + "," + f(cy + y); }
      s += '<polygon points="0,500' + a + ' 430,500" fill="' + g[1] + '" opacity="' + g[2] + '"/><polygon points="0,500' + b + ' 430,500" fill="' + g[1] + '" opacity="' + g[2] * .5 + '"/>';
    });
    for (i = 0; i < 55; i++) { var dp = Math.pow(r(), 1.4), l = 14 + r() * 50 * (1 + dp); x = r() * W; y = 505 + dp * 195; s += '<path d="M' + f(x - l / 2) + " " + f(y) + "q" + f(l / 4) + " -1.4 " + f(l / 2) + " 0t" + f(l / 2) + ' 0" stroke="#ffe6cc" stroke-width=".7" fill="none" opacity="' + (.4 * (1 - dp) + .05).toFixed(2) + '"/>'; }
    s += '<circle cx="215" cy="500" r="172" fill="none" stroke="#fff1e0" stroke-width=".9" opacity=".75"/>';
    for (i = 0; i < 108; i++) { var big = i % 9 === 0, q = at(i * 10 / 3, Rr - (big ? 7 : 3)), z = at(i * 10 / 3); s += '<path d="M' + f(q[0]) + " " + f(q[1]) + "L" + f(z[0]) + " " + f(z[1]) + '" stroke="#fff1e0" stroke-width="' + (big ? 1.1 : .5) + '" opacity=".7"/>'; }
    // the lotus on the water, and its reflection
    var petal = function (a, len, wd, fill, op) { return '<path d="M0 0C' + -wd + " " + -len * .35 + " " + -wd * .8 + " " + -len * .75 + " 0 " + -len + "C" + wd * .8 + " " + -len * .75 + " " + wd + " " + -len * .35 + ' 0 0Z" transform="rotate(' + a + ')" fill="' + fill + '" stroke="#fff6ea" stroke-width=".7" stroke-opacity=".8" opacity="' + op + '"/>'; };
    var L = [[-78, 62, 17], [78, 62, 17], [-56, 72, 20], [56, 72, 20], [-32, 82, 21], [32, 82, 21]].map(function (a, k) { return petal(a[0], a[1], a[2], k < 2 ? p.sky[2] : k < 4 ? p.sky[3] : p.sky[4], 1); }).join("") + petal(-14, 80, 20, p.sky[3], .95) + petal(14, 80, 20, p.sky[3], .95) + petal(0, 90, 21, "#fff3e2", 1);
    s += '<g transform="translate(215 536)"><g transform="scale(1 -.62)" opacity=".28">' + L + "</g>" + L + "</g>";
    // nudge names apart when two planets sit close together
    var ps = Object.keys(d.pos).map(function (n) { return { n: n, lon: d.pos[n] }; }).sort(function (a, b) { return a.lon - b.lon; }), last = -99, out = 0;
    ps.forEach(function (e, k) { var gap = k ? e.lon - ps[k - 1].lon : 360 + e.lon - ps[8].lon; e.lift = gap < 11 ? (ps[k ? k - 1 : 8].lift || 0) + 1 : 0; });
    ps.forEach(function (e) {
      var sz = SZ[e.n], c = at(e.lon), t = at(e.lon, Rr - sz - 19 - (e.lift % 4) * 14);
      s += '<circle cx="' + f(c[0]) + '" cy="' + f(c[1]) + '" r="' + sz * 1.8 + '" fill="' + COL[e.n] + '" opacity=".28"/>' + (e.n === "Saturn" ? '<ellipse cx="' + f(c[0]) + '" cy="' + f(c[1]) + '" rx="18" ry="5" fill="none" stroke="#dfe6ff" stroke-width="1.4" transform="rotate(-20 ' + f(c[0]) + " " + f(c[1]) + ')"/>' : "") +
        '<circle cx="' + f(c[0]) + '" cy="' + f(c[1]) + '" r="' + sz + '" fill="' + COL[e.n] + '"/><circle cx="' + f(c[0]) + '" cy="' + f(c[1]) + '" r="' + sz + '" fill="url(#h' + u + ')"/>' + T(t[0], t[1] + 3, 9.5, "#fff4e6", e.n, "", 'stroke="' + p.water[2] + '" stroke-opacity=".45" stroke-width="2.4" paint-order="stroke"');
    });
    s += nakName(d, 742, 35, "#fff0db");
    if (o.words) s += T(CX, 765, 11.5, "#f7e2dc", who(d, "sky") + ", " + clock(d) + ", " + esc(d.city));
    return s + monthsRow(d, 795, p.a === "#b52a78" || p.a === "#6d2c8d" || p.a === "#3d54cc" ? "#ffe0a3" : p.a, "#e6d3e6");
  }

  function flowers(d, p, u, o) {
    var s = '<rect width="430" height="932" fill="' + p.bg + '"/>', step = 130;
    [[4, 9, 2], [3, 5, 7], [8, 1, 6]].forEach(function (row, r) {
      row.forEach(function (n, c) {
        var x = 85 + c * step, y = 372 + r * step, k = d.count[n] || 0;
        if (!k) { s += '<circle cx="' + x + '" cy="' + y + '" r="21" fill="' + p.bg2 + '"/>' + T(x, y + 7, 21, p.dim, n, "Rozha"); return; }
        var top = n === d.birthNo, R0 = top ? 65 : 57, L = 3 + Math.min(k, 4), pal = top ? [p.b, p.b, p.a, p.a, p.c] : [p.a, p.a, p.c];
        for (var j = 0; j < L; j++) {
          var rr = R0 * (1 - j * .52 / L), m = 15 - j, q = rr * .235, g = "";
          for (var i = 0; i < m; i++) g += '<path d="M0 0L' + f(-q) + " " + f(-rr * .74) + "C" + f(-q * 1.1) + " " + f(-rr * .98) + " " + f(-q * .3) + " " + f(-rr * 1.02) + " 0 " + f(-rr * .93) + "C" + f(q * .3) + " " + f(-rr * 1.02) + " " + f(q * 1.1) + " " + f(-rr * .98) + " " + f(q) + " " + f(-rr * .74) + 'Z" transform="rotate(' + f((i + j * .5) * 360 / m) + ')"/>';
          s += '<g transform="translate(' + x + " " + y + ')" fill="' + pal[Math.floor(j * pal.length / L)] + '" stroke="' + p.bg + '" stroke-opacity=".5" stroke-width="1" stroke-linejoin="round">' + g + "</g>";
        }
        s += '<circle cx="' + x + '" cy="' + y + '" r="' + f(R0 * .42) + '" fill="' + p.ink + '"/>' + T(x, y + R0 * .23, Math.round(R0 * .68), p.bg, n, "Rozha");
      });
    });
    [[d.birthNo, "Birth number"], [d.lifeNo, "Life number"], [d.yearNo, d.year + " number"]].forEach(function (a, i) { s += T(85 + i * step, 758, 42, p.ink, a[0], "Rozha") + T(85 + i * step, 778, 11.5, p.ink, a[1]); });
    return s + (o.words ? T(CX, 811, 11.5, p.dim, who(d)) : "");
  }

  function moon(d, p, u, o) {
    var cy = 505, R = 132, e = d.phase, s = "", r = rng(11), i;
    s += '<defs><linearGradient id="n' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky[0] + '"/><stop offset=".55" stop-color="' + p.sky[1] + '"/><stop offset="1" stop-color="' + p.sky[2] + '"/></linearGradient><radialGradient id="q' + u + '"><stop offset=".5" stop-color="#fff2d6" stop-opacity=".5"/><stop offset="1" stop-color="#fff2d6" stop-opacity="0"/></radialGradient><radialGradient id="l' + u + '" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#ecdcc4"/></radialGradient><clipPath id="c' + u + '">';
    var k = Math.cos(e * Math.PI / 180), wax = e < 180, rx = Math.abs(k) * R;
    // the lit side, then the edge of the shadow
    s += '<path d="M215 ' + (cy - R) + "A" + R + " " + R + " 0 0 " + (wax ? 1 : 0) + " 215 " + (cy + R) + "A" + f(rx) + " " + R + " 0 0 " + ((k > 0) === wax ? 0 : 1) + " 215 " + (cy - R) + 'Z"/></clipPath></defs><rect width="430" height="932" fill="url(#n' + u + ')"/>';
    for (i = 0; i < 170; i++) { var x = r() * W, y = r() * H; s += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + [.4, .5, .7, 1][i % 4] + '" fill="#fff" opacity="' + (.2 + r() * .6).toFixed(2) + '"/>'; }
    s += '<circle cx="215" cy="505" r="235" fill="url(#q' + u + ')" opacity="' + (.25 + .75 * (1 - k) / 2).toFixed(2) + '"/><circle cx="215" cy="505" r="132" fill="' + p.sky[0] + '"/><circle cx="215" cy="505" r="132" fill="#fff" opacity=".1"/><g fill="#fff" opacity=".07"><ellipse cx="178" cy="455" rx="34" ry="26"/><ellipse cx="160" cy="502" rx="26" ry="34"/><ellipse cx="252" cy="470" rx="22" ry="17"/><ellipse cx="272" cy="500" rx="17" ry="21"/><ellipse cx="190" cy="545" rx="22" ry="17"/></g><circle cx="215" cy="505" r="132" fill="none" stroke="#fff2d6" stroke-width="1.6" opacity=".75"/><g clip-path="url(#c' + u + ')"><circle cx="215" cy="505" r="132" fill="url(#l' + u + ')"/>';
    [[178, 455, 34, 26], [214, 440, 24, 18], [160, 502, 26, 34], [252, 470, 22, 17], [272, 500, 17, 21], [190, 545, 22, 17], [226, 560, 12, 9], [292, 460, 10, 13], [238, 598, 9, 7], [150, 556, 9, 7]].forEach(function (m) { s += '<ellipse cx="' + m[0] + '" cy="' + m[1] + '" rx="' + m[2] + '" ry="' + m[3] + '" fill="#cbb79d" opacity=".5"/>'; });
    s += '<circle cx="222" cy="600" r="5" fill="#fffdf6"/><path d="M222 600l-26-36M222 600l30-28M222 600l-34 6M222 600l36 8" stroke="#fffdf6" stroke-width="1.6" opacity=".6"/></g>';
    for (i = 0; i < 27; i++) { var a = polar(CX, cy, 172, 90 - (i - d.nak) * 360 / 27), on = i === d.nak; s += '<circle cx="' + f(a[0]) + '" cy="' + f(a[1]) + '" r="' + (on ? 6 : 2) + '" fill="' + (on ? "#ffe0a3" : "#fff") + '" opacity="' + (on ? 1 : .6) + '"/>'; }
    var ph = phaseName(e);
    s += nakName(d, 750, 38, "#fff0db") + T(CX, 775, 13, "#fff0db", ph + ", in " + NAKE[d.nak]);
    return s + (o.words ? T(CX, 797, 11.5, "#eadcea", who(d, "moon")) : "");
  }

  // The lit part of a moon at this phase, as a path.
  function lit(cx, cy, R, e) {
    var k = Math.cos(e * Math.PI / 180), wax = e < 180;
    return "M" + f(cx) + " " + f(cy - R) + "A" + R + " " + R + " 0 0 " + (wax ? 1 : 0) + " " + f(cx) + " " + f(cy + R) + "A" + (Math.abs(k) * R).toFixed(2) + " " + R + " 0 0 " + ((k > 0) === wax ? 0 : 1) + " " + f(cx) + " " + f(cy - R) + "Z";
  }
  function phaseName(e) { return e < 12 || e > 348 ? "New moon" : e < 80 ? "Growing crescent" : e < 100 ? "Half moon, growing" : e < 168 ? "Nearly full, growing" : e < 192 ? "Full moon" : e < 260 ? "Just past full" : e < 280 ? "Half moon, fading" : "Fading crescent"; }
  function night(p, u, seed) {
    var r = rng(seed), s = '<defs><linearGradient id="n' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p.sky[0] + '"/><stop offset=".6" stop-color="' + p.sky[1] + '"/><stop offset="1" stop-color="' + p.sky[2] + '"/></linearGradient></defs><rect width="430" height="932" fill="url(#n' + u + ')"/>';
    for (var i = 0; i < 120; i++) { var x = r() * W, y = r() * H; s += '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + [.4, .5, .7, .9][i % 4] + '" fill="#fff" opacity="' + (.15 + r() * .5).toFixed(2) + '"/>'; }
    return s;
  }

  // The whole cycle in a ring, clockwise from new moon, and where yours falls.
  function phases(d, p, u, o) {
    var cy = 505, s = night(p, u, 23), i, a, e = d.phase;
    s += '<circle cx="215" cy="505" r="101" fill="none" stroke="#fff2d6" stroke-width=".9" opacity=".5"/>';
    for (i = 0; i < 12; i++) {
      a = polar(CX, cy, 152, 90 - i * 30);
      s += '<circle cx="' + f(a[0]) + '" cy="' + f(a[1]) + '" r="24" fill="' + p.sky[0] + '" stroke="#fff2d6" stroke-opacity=".55" stroke-width=".9"/>' + (i ? '<path d="' + lit(a[0], a[1], 24, i * 30) + '" fill="#f6e7cd"/>' : "");
    }
    a = polar(CX, cy, 101, 90 - e);
    s += '<circle cx="215" cy="505" r="70" fill="' + p.sky[0] + '" stroke="#fff2d6" stroke-width="1.2"/><circle cx="215" cy="505" r="70" fill="#fff" opacity=".08"/><path d="' + lit(CX, cy, 70, e) + '" fill="#fff5e0"/>' +
      '<circle cx="' + f(a[0]) + '" cy="' + f(a[1]) + '" r="12" fill="#ffd27a" opacity=".3"/><circle cx="' + f(a[0]) + '" cy="' + f(a[1]) + '" r="6.5" fill="#ffd27a"/>';
    s += nakName(d, 750, 38, "#fff0db") + T(CX, 775, 13, "#fff0db", phaseName(e) + ", in " + NAKE[d.nak]);
    return s + (o.words ? T(CX, 797, 11.5, "#f0e2ee", who(d, "moon")) : "");
  }

  // Every night of the year. Gold: the night in each cycle closest to your birth moon.
  function moonYear(d, p, u, o) {
    var s = night(p, u, 31), all = [], m, i, j;
    for (m = 0; m < 12; m++) for (i = 1; i <= new Date(d.year, m + 1, 0).getDate(); i++) all.push({ m: m, i: i, e: w.mhMoonPhase(Date.UTC(d.year, m, i, 14, 30)) });   // 8 pm in India
    all.forEach(function (n) { n.gap = Math.abs((n.e - d.phase + 540) % 360 - 180); });
    all.forEach(function (n, k) {
      var x = CX + (n.m - 5.5) * 30, y = 304 + n.i * 13.6, mine = n.gap < 7 && n.gap <= (all[k - 1] || { gap: 99 }).gap && n.gap < (all[k + 1] || { gap: 99 }).gap;
      s += (mine ? '<circle cx="' + x + '" cy="' + f(y) + '" r="9.5" fill="#ffc55c" opacity=".35"/>' : "") + '<circle cx="' + x + '" cy="' + f(y) + '" r="5.2" fill="' + p.sky[0] + '" stroke="' + (mine ? "#ffd27a" : "#fff2d6") + '" stroke-opacity="' + (mine ? 1 : .35) + '" stroke-width="' + (mine ? 1.2 : .5) + '"/><path d="' + lit(x, y, 5.2, n.e) + '" fill="' + (mine ? "#ffd27a" : "#f6ecd9") + '"/>';
      if (n.m === d.m - 1 && n.i === d.d) s += '<circle cx="' + x + '" cy="' + f(y) + '" r="8" fill="none" stroke="#fff" stroke-width="1.6"/>';
    });
    for (m = 0; m < 12; m++) s += T(CX + (m - 5.5) * 30, 300, 11, "#f4e6ef", "JFMAMJJASOND"[m]);
    s += T(CX, 768, 30, "#fff0db", d.year + " in moons", "Rozha") + T(CX, 789, 11.5, "#fff0db", "Gold nights look like the moon you were born under");
    return s + (o.words ? T(CX, 808, 11.5, "#f0e2ee", who(d)) : "");
  }

  function kundli(d, p, u, o) {
    var X = 35, Y = 330, Z = 360, s = '<defs><clipPath id="k' + u + '"><rect x="35" y="330" width="360" height="360" rx="34"/></clipPath></defs><rect width="430" height="932" fill="' + p.bg + '"/><g clip-path="url(#k' + u + ')">';
    var h = [[.5,0,.75,.25,.5,.5,.25,.25],[0,0,.5,0,.25,.25],[0,0,.25,.25,0,.5],[0,.5,.25,.25,.5,.5,.25,.75],[0,.5,.25,.75,0,1],[0,1,.25,.75,.5,1],[.5,1,.25,.75,.5,.5,.75,.75],[.5,1,.75,.75,1,1],[1,1,.75,.75,1,.5],[1,.5,.75,.75,.5,.5,.75,.25],[1,.5,.75,.25,1,0],[1,0,.75,.25,.5,0]];
    var mid = [[.5,.25],[.25,.095],[.095,.25],[.25,.5],[.095,.75],[.25,.905],[.5,.75],[.75,.905],[.905,.75],[.75,.5],[.905,.25],[.75,.095]];
    var fill = [p.a, p.bg2, p.b, p.c, p.b, p.bg2, p.a, p.bg2, p.b, p.c, p.b, p.bg2], lum = function (c) { return parseInt(c.slice(1, 3), 16) * .3 + parseInt(c.slice(3, 5), 16) * .59 + parseInt(c.slice(5), 16) * .11; };
    var asc = Math.floor(d.asc / 30), in_ = h.map(function () { return []; });
    ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"].forEach(function (n) { in_[(Math.floor(d.pos[n] / 30) - asc + 12) % 12].push(n.slice(0, 2)); });
    h.forEach(function (q, i) {
      var pts = ""; for (var j = 0; j < q.length; j += 2) pts += f(X + q[j] * Z) + "," + f(Y + q[j + 1] * Z) + " ";
      s += '<polygon points="' + pts + '" fill="' + fill[i] + '" stroke="' + p.bg + '" stroke-width="5" stroke-linejoin="round"/>';
    });
    s += "</g>";
    h.forEach(function (q, i) {
      var ink = lum(fill[i]) > 135 ? (lum(p.dark) < 135 ? p.dark : p.ink) : (lum(p.dark) > 135 ? p.dark : p.ink), kite = i % 3 === 0, side = !kite && (i % 3 === 2) === true || i === 4 || i === 10, per = kite ? 3 : (i === 1 || i === 5 || i === 7 || i === 11) ? 3 : 1, sz = kite ? 19 : 16, a = in_[i], rows = [];
      if (per === 1 && a.length > 4) per = 2; if (a.length > per * 3) per = 4;
      for (var j = 0; j < a.length; j += per) rows.push(a.slice(j, j + per).join(" "));
      if (rows.length > 2) sz = 14.5;
      rows.forEach(function (t, j) { s += T(X + mid[i][0] * Z, Y + mid[i][1] * Z + (j - (rows.length - 1) / 2) * sz * 1.08 + sz * .34, sz, ink, t, "Rozha"); });
      if (!rows.length) s += '<circle cx="' + f(X + mid[i][0] * Z) + '" cy="' + f(Y + mid[i][1] * Z) + '" r="2.6" fill="' + ink + '" opacity=".45"/>';
    });
    s += nakName(d, 748, 36, p.ink);
    if (o.words) s += T(CX, 771, 11.5, p.dim, who(d, "kundli") + ", " + esc(d.city));
    return s + monthsRow(d, 798, p.a, p.dim);
  }

  function number(d, p, u, o) {
    var s = '<rect width="430" height="932" fill="' + p.bg + '"/>', t = String(d.birthNo);
    [[p.bg2, 44], [p.c, 30], [p.b, 15], [p.a, 0]].forEach(function (a) { s += T(CX + a[1] - 22, 722 + a[1] - 12, 580, a[0], t, "Rozha", 'stroke="' + p.bg + '" stroke-width="5" paint-order="stroke"'); });
    s += T(CX, 794, 15, p.ink, "Born on the " + nth(d.d));
    return s + (o.words ? T(CX, 815, 11.5, p.dim, who(d)) : "");
  }

  function year(d, p, u, o) {
    var s = '<rect width="430" height="932" fill="' + p.bg + '"/>', n = 0, list = [], leap = new Date(d.year, 1, 29).getMonth() === 1, tot = leap ? 366 : 365, bd = "";
    for (var m = 0; m < 12; m++) {
      var len = new Date(d.year, m + 1, 0).getDate(), e = d.moods[m] === "easier"; if (e) list.push(MON[m]);
      for (var i = 1; i <= len; i++) {
        var a = n * 137.508, r = 176 * Math.sqrt((n + .5) / tot), c = polar(CX, 500, r, a), sz = 2.4 + 2.5 * r / 176;
        if (m === d.m - 1 && i === d.d) bd = '<circle cx="' + f(c[0]) + '" cy="' + f(c[1]) + '" r="11" fill="' + p.bg + '"/><circle cx="' + f(c[0]) + '" cy="' + f(c[1]) + '" r="8.5" fill="' + p.b + '"/>';
        s += '<circle cx="' + f(c[0]) + '" cy="' + f(c[1]) + '" r="' + f(sz) + '" fill="' + (e ? p.a : p.dim) + '" opacity="' + (e ? 1 : .5) + '"/>'; n++;
      }
    }
    var txt = list.length > 1 ? list.slice(0, -1).join(", ") + " and " + list[list.length - 1] : list[0] || "";
    s += bd + T(CX, 748, 46, p.ink, d.year, "Rozha") + (txt ? T(CX, 773, 12.5, p.ink, "Easier months: " + txt) : "");
    return s + '<circle cx="' + (CX - 47) + '" cy="794" r="4.5" fill="' + p.b + '"/>' + T(CX + 6, 798, 11.5, p.dim, "Your birthday") + (o.words ? T(CX, 818, 11.5, p.dim, who(d)) : "");
  }

  function stamp() {
    var s = '<g transform="rotate(-24 215 466)" font-family="Hind" font-weight="500" font-size="21" fill="#fff" fill-opacity=".34" stroke="#000" stroke-opacity=".22" stroke-width=".8">';
    for (var y = 60, i = 0; y < 900; y += 62, i++) for (var x = -120 - (i % 2) * 85; x < 560; x += 170) s += '<text x="' + x + '" y="' + y + '">muhurata.com</text>';
    return s + "</g>";
  }

  w.mhDesigns = [["sky", "Birth sky", sky], ["flowers", "Marigolds", flowers], ["moon", "Birth moon", moon], ["phases", "Moon phases", phases], ["moonyear", "Moon calendar", moonYear], ["kundli", "Colour kundli", kundli], ["number", "Big number", number], ["year", "Year in dots", year]];
  w.mhPalettes = PL;
  w.mhWallpaper = function (id, d, pal, o) {
    var g = w.mhDesigns.filter(function (x) { return x[0] === id; })[0];
    return '<svg xmlns="http://www.w3.org/2000/svg" font-style="normal" viewBox="0 0 430 932" width="' + (o.w || 430) + '" height="' + (o.h || 932) + '">' + (o.css ? "<style>" + o.css + "</style>" : "") + g[2](d, PL[pal], "u" + (++uid), o) + (o.stamp ? stamp() : "") + "</svg>";
  };
})(typeof window === "undefined" ? globalThis : window);
