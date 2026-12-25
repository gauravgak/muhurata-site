/* Muhurata — the shareable "star card". Self-contained, no build step.
   window.mhStarCard.open(data) shows a magical, downloadable card with the
   person's sun sign, its powers, and their planets orbiting the sun.

   data = { name, dob:"YYYY-MM-DD", positions:[{name, sign, longitude}] }

   Also the match card (openMatch), and the welcome for friends who arrive
   through a shared card link.   */
(function (w) {
  // Western (tropical) sun sign — what people share ("I'm a Capricorn").
  var SIGNS = [
    ["Capricorn", "\u2651", "Earth", "The Architect",
     "You build empires while everyone else is still making a to-do list. Time is your spell \u2014 it always pays you back.", "#8c7ae6"],
    ["Aquarius", "\u2652", "Air", "The Visionary",
     "You see the timeline three steps ahead. Weird is your superpower, and the future always proves you right.", "#4bc0ff"],
    ["Pisces", "\u2653", "Water", "The Dreamweaver",
     "You feel what others can't name. Your intuition is basically wifi for emotions \u2014 trust the signal.", "#56d6c0"],
    ["Aries", "\u2648", "Fire", "The Spark",
     "You move before the fear catches up. First through every door, and the brave one everyone secretly follows.", "#ff6b6b"],
    ["Taurus", "\u2649", "Earth", "The Fortress",
     "Soft life, strong roots. You can't be rushed and you can't be moved \u2014 comfort is a flex and you've mastered it.", "#2ecc71"],
    ["Gemini", "\u264a", "Air", "The Shapeshifter",
     "Two minds, zero dull moments. You can talk your way into anything and out of everything.", "#ffd15e"],
    ["Cancer", "\u264b", "Water", "The Guardian",
     "You hold people like home. Soft shell, steel core \u2014 cross your circle and you'll see the armor.", "#b8c6ff"],
    ["Leo", "\u264c", "Fire", "The Sun King",
     "You walk in and the room reorganizes around you. Main character energy, and honestly the plot needs you.", "#ffb020"],
    ["Virgo", "\u264d", "Earth", "The Alchemist",
     "You turn chaos into order like it's nothing. The one who notices everything and quietly fixes it all.", "#7bd389"],
    ["Libra", "\u264e", "Air", "The Harmonizer",
     "You find the beauty and the balance no one else can. Charm is your currency and you're rich.", "#ff9ecb"],
    ["Scorpio", "\u264f", "Water", "The Phoenix",
     "You feel everything at max volume and rise from everything. Mysterious on purpose \u2014 depth is the whole point.", "#c0392b"],
    ["Sagittarius", "\u2650", "Fire", "The Wanderer",
     "You chase the horizon for a living. Luck follows the bold, and you're always somewhere better next week.", "#f39c12"],
  ];
  function sunSign(dob) {
    var p = (dob || "").split("-");
    return SIGNS[signIndexFromDate(+p[1], +p[2])];
  }
  function signIndexFromDate(m, d) {
    var r = [[1,19,0],[2,18,1],[3,20,2],[4,19,3],[5,20,4],[6,20,5],[7,22,6],
             [8,22,7],[9,22,8],[10,22,9],[11,21,10],[12,21,11],[12,31,0]];
    for (var i = 0; i < r.length; i++) if (m < r[i][0] || (m === r[i][0] && d <= r[i][1])) return r[i][2];
    return 0;
  }
  var PGLYPH = { Sun:"\u2609", Moon:"\u263d", Mars:"\u2642", Mercury:"\u263f",
                 Jupiter:"\u2643", Venus:"\u2640", Saturn:"\u2644", Rahu:"\u260a", Ketu:"\u260b" };

  function esc(s){ return String(s==null?"":s).replace(/[&<>]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;"}[c];}); }

  function buildSVG(data) {
    var W = 1080, H = 1350, cx = W/2, cy = 578;
    var s = sunSign(data.dob), accent = s[5];
    var planets = (data.positions || []).filter(function(p){ return PGLYPH[p.name]; });
    // three rings; spread planets outward by index
    var rings = [205, 295, 385];   // the outer ring stays clear of the name below
    // Each planet sits at its real longitude. Two planets close in the sky
    // would overlap, so on the same ring keep them at least 16 degrees apart.
    var byRing = [[], [], []];
    planets.forEach(function(p, i){ byRing[i % 3].push({ p: p, a: ((p.longitude == null ? i*40 : p.longitude) % 360 + 360) % 360 }); });
    var orbs = [];
    byRing.forEach(function(list, ri){
      list.sort(function(x, y){ return x.a - y.a; });
      for (var k = 1; k < list.length; k++) if (list[k].a - list[k-1].a < 16) list[k].a = list[k-1].a + 16;
      list.forEach(function(o){
        var ang = (o.a - 90) * Math.PI/180, r = rings[ri];
        orbs.push({ x: cx + r*Math.cos(ang), y: cy + r*Math.sin(ang), g: PGLYPH[o.p.name], nm: o.p.name, r: r });
      });
    });
    var seed = 0; String((data.name||"") + data.dob).split("").forEach(function(c){ seed = (seed*31 + c.charCodeAt(0)) >>> 0; });
    function rnd(){ seed = (seed*1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    var stars = "";
    for (var k=0;k<90;k++){ var sx=rnd()*W, sy=rnd()*H, sr=rnd()*1.8+.4;
      if (sy > 70 && sy < 165 && sx > 330 && sx < 750) continue;   // keep the wordmark clean
      stars += '<circle cx="'+sx.toFixed(0)+'" cy="'+sy.toFixed(0)+'" r="'+sr.toFixed(1)+'" fill="#fff" opacity="'+(rnd()*.6+.15).toFixed(2)+'"/>'; }
    var ringCircles = rings.map(function(r){
      return '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="'+accent+'" stroke-opacity=".28" stroke-width="1.2"/>'
        + '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="none" stroke="#f4b52e" stroke-opacity=".10" stroke-width="6"/>';
    }).join("");
    var orbSvg = orbs.map(function(o){
      return '<g>'
        + '<line x1="'+cx+'" y1="'+cy+'" x2="'+o.x.toFixed(1)+'" y2="'+o.y.toFixed(1)+'" stroke="'+accent+'" stroke-opacity=".12" stroke-width="1"/>'
        + '<circle cx="'+o.x.toFixed(1)+'" cy="'+o.y.toFixed(1)+'" r="26" fill="#120f1e" stroke="'+accent+'" stroke-width="1.5"/>'
        + '<text x="'+o.x.toFixed(1)+'" y="'+(o.y+9).toFixed(1)+'" text-anchor="middle" font-size="26" fill="#f4e7c8" font-family="Georgia,serif">'+o.g+'</text>'
        + '</g>';
    }).join("");
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" font-family="Georgia, \'Times New Roman\', serif">'
      + '<defs>'
      +   '<radialGradient id="bg" cx="50%" cy="48%" r="75%"><stop offset="0%" stop-color="#1b1733"/><stop offset="55%" stop-color="#120f22"/><stop offset="100%" stop-color="#07060f"/></radialGradient>'
      +   '<linearGradient id="scrim" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#07060f" stop-opacity="0"/><stop offset="38%" stop-color="#07060f" stop-opacity=".82"/><stop offset="100%" stop-color="#07060f" stop-opacity=".97"/></linearGradient>'
      +   '<radialGradient id="sun" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff3cf"/><stop offset="45%" stop-color="#f4b52e"/><stop offset="100%" stop-color="#c8791a"/></radialGradient>'
      +   '<filter id="glow"><feGaussianBlur stdDeviation="10" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
      + '</defs>'
      + '<rect width="'+W+'" height="'+H+'" fill="url(#bg)"/>'
      + stars
      + '<rect x="24" y="24" width="'+(W-48)+'" height="'+(H-48)+'" rx="28" fill="none" stroke="#f4b52e" stroke-opacity=".5" stroke-width="2"/>'
      + '<rect x="34" y="34" width="'+(W-68)+'" height="'+(H-68)+'" rx="22" fill="none" stroke="'+accent+'" stroke-opacity=".35" stroke-width="1"/>'
      + '<text x="'+cx+'" y="112" text-anchor="middle" font-size="26" letter-spacing="7" fill="#f4b52e">M U H U R A T A</text>'
      + '<text x="'+cx+'" y="150" text-anchor="middle" font-size="16" letter-spacing="4" fill="#9a8fc4">THE STARS REMEMBER YOU</text>'
      + ringCircles + orbSvg
      + '<circle cx="'+cx+'" cy="'+cy+'" r="62" fill="url(#sun)" filter="url(#glow)"/>'
      + '<text x="'+cx+'" y="'+(cy+22).toFixed(0)+'" text-anchor="middle" font-size="64" fill="#2a1a04">'+s[1]+'</text>'
      + '<rect x="24" y="958" width="'+(W-48)+'" height="'+(H-982)+'" rx="22" fill="url(#scrim)"/>'
      + '<text x="'+cx+'" y="1012" text-anchor="middle" font-size="34" letter-spacing="3" fill="#cdbff2">'+(data.name?esc(String(data.name).split(" ")[0].toUpperCase())+", YOU ARE":"YOU ARE")+'</text>'
      + '<text x="'+cx+'" y="1086" text-anchor="middle" font-size="78" fill="#f6edd6" font-weight="bold">'+esc(s[0].toUpperCase())+'</text>'
      + '<text x="'+cx+'" y="1128" text-anchor="middle" font-size="24" letter-spacing="3" fill="'+accent+'">'+esc(s[3].toUpperCase())+'  \u00b7  '+esc(s[2].toUpperCase())+' SIGN</text>'
      + wrap(s[4], cx, 1176, 56, 26, "#b9add8")
      + '<text x="'+cx+'" y="1296" text-anchor="middle" font-size="18" letter-spacing="2" fill="#7c72a6">muhurata.com  \u00b7  get your free chart</text>'
      + '</svg>';
  }
  // crude word wrap for the powers line
  function wrap(text, cx, y, perLine, lh, fill) {
    var words = String(text).split(" "), lines = [], cur = "";
    words.forEach(function(wd){ if ((cur+" "+wd).trim().length > perLine){ lines.push(cur.trim()); cur = wd; } else cur += " " + wd; });
    if (cur.trim()) lines.push(cur.trim());
    return lines.slice(0,3).map(function(ln,i){ return '<text x="'+cx+'" y="'+(y+i*lh)+'" text-anchor="middle" font-size="23" fill="'+fill+'" font-style="italic">'+esc(ln)+'</text>'; }).join("");
  }

  function toPNG(svg) {
    return new Promise(function (ok, no) {
      var img = new Image();
      img.onload = function () {
        var c = document.createElement("canvas"); c.width = 1080; c.height = 1350;
        c.getContext("2d").drawImage(img, 0, 0, 1080, 1350);
        c.toBlob(function (b) { b ? ok(b) : no(new Error("no image")); }, "image/png");
      };
      img.onerror = no;
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
  }

  var track = function (k) { if (w.mhTrack) w.mhTrack(k); };
  function myCode() { return w.mhRef ? w.mhRef.mine() : ""; }
  function slug(sign) { return sign.toLowerCase(); }
  function idxOf(dob) { var p = (dob || "").split("-"); return signIndexFromDate(+p[1], +p[2]); }
  function firstName(n) { return String(n || "").trim().split(/\s+/)[0].slice(0, 14); }

  /* The share sheet for any card: phone share sheet, save, WhatsApp.
     o = { kind: "star"|"match", svg, fname, msg, hint, after } */
  function overlay(o) {
    var old = document.getElementById("sc-ov"); if (old) old.remove();
    var ov = document.createElement("div");
    ov.id = "sc-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Your card");
    ov.innerHTML = '<div class="sc-box"><button class="sc-x" type="button" aria-label="Close">\u00d7</button>'
      + '<div class="sc-card">' + o.svg + '</div>'
      + '<div class="sc-acts"><button class="sc-share" type="button">Share my card</button>'
      + '<button class="sc-save" type="button">Save image</button></div>'
      + '<a class="sc-wa" target="_blank" rel="noopener">Send to a friend on WhatsApp</a>'
      + '<p class="sc-hint">' + esc(o.hint) + '</p>' + (o.after || '') + '</div>';
    document.body.appendChild(ov);
    document.body.style.overflow = "hidden";
    function close() { ov.remove(); document.body.style.overflow = ""; }
    ov.querySelector(".sc-x").onclick = close;
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    var wa = ov.querySelector(".sc-wa");
    wa.href = "https://wa.me/?text=" + encodeURIComponent(o.msg);
    wa.onclick = function () { track(o.kind + "_whatsapp"); };
    track(o.kind + "_open");
    function save(b) {
      var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = o.fname;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    }
    ov.querySelector(".sc-save").onclick = function () { track(o.kind + "_save"); toPNG(o.svg).then(save).catch(function () {}); };
    ov.querySelector(".sc-share").onclick = function () {
      toPNG(o.svg).then(function (b) {
        var file = new File([b], o.fname, { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          return navigator.share({ files: [file], text: o.msg }).then(function () { track(o.kind + "_share"); }).catch(function () {});
        }
        save(b);    // no share sheet here (most computers): download instead
      }).catch(function () {});
    };
    return ov;
  }

  function open(data) {
    var s = sunSign(data.dob);
    var link = "https://muhurata.com/s/" + slug(s[0]) + "?ref=" + myCode();
    var ov = overlay({
      kind: "star", svg: buildSVG(data), fname: "muhurata-" + slug(s[0]) + ".png",
      msg: "I'm a " + s[0] + ", " + s[3] + " \u2728 What are you? Get your star card free: " + link,
      hint: "Post it to your story. Friends who open your link get their own card free.",
      after: '<button class="sc-next" type="button">\ud83d\udc9e Now check your match with someone</button>'
    });
    ov.querySelector(".sc-next").onclick = function () { openMatch({ aName: data.name, aDob: data.dob }); };
  }

  /* ---------------------------------------------------------------- match
     Sun-sign compatibility from two birthdays: the bond depends on how far
     apart the signs sit on the zodiac (SIGNS is in zodiac order). Same
     element (4 apart) is the classic best match; 3 apart the classic hard
     one. A small fixed nudge per pair keeps every pair's number its own. */
  var BOND = [
    [78, "Mirror match", "You get each other instantly. Double the strengths, double the stubborn, and someone has to say sorry first."],
    [61, "Plot twist pair", "Different speeds, same street. This works the moment you stop trying to change each other."],
    [84, "Easy chemistry", "Friends first, then everything else. The banter alone could carry this, and the comfort is real."],
    [56, "Spicy but worth it", "You push each other's buttons and each other's growth. The fights are loud and the makeups are louder."],
    [93, "Written in the stars", "Same element, same wavelength. The finish-each-other's-sentences kind of match."],
    [64, "Opposites in disguise", "On paper this makes no sense, which is exactly why it might. It takes effort, and it teaches you a lot."],
    [76, "Magnetic opposites", "You are what the other one is missing. Intense, a little addictive, and never boring."]
  ];
  function matchOf(dobA, dobB) {
    var ia = idxOf(dobA), ib = idxOf(dobB), gap = Math.abs(ia - ib);
    gap = Math.min(gap, 12 - gap);
    var lo = Math.min(ia, ib), hi = Math.max(ia, ib), nudge = ((lo * 13 + hi * 7) % 7) - 3;
    var b = BOND[gap];
    return { a: SIGNS[ia], b: SIGNS[ib], gap: gap, title: b[1], line: b[2],
             score: Math.max(40, Math.min(99, b[0] + nudge)) };
  }

  function buildMatchSVG(m, nameA, nameB) {
    var W = 1080, H = 1350, cx = W / 2;
    var A = firstName(nameA).toUpperCase(), B = firstName(nameB).toUpperCase();
    function medal(x, sg) {
      return '<circle cx="' + x + '" cy="430" r="150" fill="#14112a" stroke="' + sg[5] + '" stroke-width="3"/>'
        + '<circle cx="' + x + '" cy="430" r="132" fill="none" stroke="#f4b52e" stroke-opacity=".35" stroke-width="1.5"/>'
        + '<text x="' + x + '" y="478" text-anchor="middle" font-size="140" fill="' + sg[5] + '">' + sg[1] + '</text>'
        + '<text x="' + x + '" y="636" text-anchor="middle" font-size="40" font-weight="bold" fill="#f6edd6">' + esc(sg[0].toUpperCase()) + '</text>'
        + '<text x="' + x + '" y="674" text-anchor="middle" font-size="20" letter-spacing="3" fill="#9a8fc4">' + esc(sg[2].toUpperCase()) + '</text>';
    }
    var r = 116, circ = 2 * Math.PI * r, arc = circ * m.score / 100;
    var seed = m.score * 31 + m.gap; function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    var stars = "";
    for (var k = 0; k < 80; k++) {
      var sx = rnd() * W, sy = rnd() * H;
      if (sy > 70 && sy < 260 && sx > 300 && sx < 780) continue;
      stars += '<circle cx="' + sx.toFixed(0) + '" cy="' + sy.toFixed(0) + '" r="' + (rnd() * 1.8 + .4).toFixed(1) + '" fill="#fff" opacity="' + (rnd() * .55 + .15).toFixed(2) + '"/>';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" font-family="Georgia, \'Times New Roman\', serif">'
      + '<defs><radialGradient id="mbg" cx="50%" cy="45%" r="78%"><stop offset="0%" stop-color="#2a1838"/><stop offset="55%" stop-color="#150f24"/><stop offset="100%" stop-color="#07060f"/></radialGradient>'
      + '<linearGradient id="arc" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + m.a[5] + '"/><stop offset="100%" stop-color="' + m.b[5] + '"/></linearGradient></defs>'
      + '<rect width="' + W + '" height="' + H + '" fill="url(#mbg)"/>' + stars
      + '<rect x="24" y="24" width="' + (W - 48) + '" height="' + (H - 48) + '" rx="28" fill="none" stroke="#f4b52e" stroke-opacity=".5" stroke-width="2"/>'
      + '<text x="' + cx + '" y="112" text-anchor="middle" font-size="26" letter-spacing="7" fill="#f4b52e">M U H U R A T A</text>'
      + '<text x="' + cx + '" y="150" text-anchor="middle" font-size="16" letter-spacing="4" fill="#9a8fc4">COSMIC MATCH</text>'
      + ((A || B) ? '<text x="' + cx + '" y="232" text-anchor="middle" font-size="34" letter-spacing="3" fill="#cdbff2">' + esc((A || "YOU") + "  \u00d7  " + (B || "?")) + '</text>' : '')
      + medal(300, m.a) + medal(780, m.b)
      + '<text x="' + cx + '" y="458" text-anchor="middle" font-size="64" fill="#ff7aa8">\u2665</text>'
      + '<circle cx="' + cx + '" cy="830" r="' + r + '" fill="none" stroke="#2d2540" stroke-width="16"/>'
      + '<circle cx="' + cx + '" cy="830" r="' + r + '" fill="none" stroke="url(#arc)" stroke-width="16" stroke-linecap="round"'
      + ' stroke-dasharray="' + arc.toFixed(1) + ' ' + circ.toFixed(1) + '" transform="rotate(-90 ' + cx + ' 830)"/>'
      + '<text x="' + cx + '" y="858" text-anchor="middle" font-size="84" font-weight="bold" fill="#f6edd6">' + m.score + '%</text>'
      + '<text x="' + cx + '" y="1012" text-anchor="middle" font-size="52" font-weight="bold" fill="#f6edd6">' + esc(m.title) + '</text>'
      + wrap(m.line, cx, 1066, 52, 32, "#b9add8")
      + '<text x="' + cx + '" y="1296" text-anchor="middle" font-size="18" letter-spacing="2" fill="#7c72a6">muhurata.com  \u00b7  check your match free</text>'
      + '</svg>';
  }

  function showMatch(aName, aDob, bName, bDob) {
    var m = matchOf(aDob, bDob);
    var link = "https://muhurata.com/m?ref=" + myCode() + "&p=" + slug(m.a[0]) + "-" + slug(m.b[0]);
    var who = (firstName(aName) && firstName(bName)) ? firstName(aName) + " & " + firstName(bName) + " are " : "We're ";
    overlay({
      kind: "match", svg: buildMatchSVG(m, aName, bName),
      fname: "muhurata-" + slug(m.a[0]) + "-" + slug(m.b[0]) + ".png",
      msg: who + m.score + "% compatible \ud83d\udc9e " + m.a[0] + " \u00d7 " + m.b[0] + ": " + m.title + ". Check yours: " + link,
      hint: "Send it to them, or post it and see who asks.",
      after: '<button class="sc-next" type="button">Try someone else</button>'
    }).querySelector(".sc-next").onclick = function () { openMatch({ aName: aName, aDob: aDob }); };
  }

  /* the little form: your birthday, their name and birthday */
  function openMatch(pref) {
    pref = pref || {};
    var old = document.getElementById("sc-ov"); if (old) old.remove();
    var ov = document.createElement("div");
    ov.id = "sc-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Check your match");
    ov.innerHTML = '<div class="sc-box sc-form"><button class="sc-x" type="button" aria-label="Close">\u00d7</button>'
      + '<h2>\ud83d\udc9e Check your match</h2><p class="sc-sub">Two birthdays, one card. Free, and made to share.</p>'
      + '<label>Your birthday</label><button type="button" class="wp-trigger" data-target="sc-a-dob" data-kind="date">Pick a date</button><input type="hidden" id="sc-a-dob">'
      + '<label for="sc-b-name">Their name <small>(optional)</small></label><input id="sc-b-name" type="text" maxlength="40" autocomplete="off" placeholder="Their first name">'
      + '<label>Their birthday</label><button type="button" class="wp-trigger" data-target="sc-b-dob" data-kind="date">Pick a date</button><input type="hidden" id="sc-b-dob">'
      + '<p class="sc-err" role="alert"></p><button class="sc-go" type="button">Show our match</button></div>';
    document.body.appendChild(ov);
    document.body.style.overflow = "hidden";
    function close() { ov.remove(); document.body.style.overflow = ""; }
    ov.querySelector(".sc-x").onclick = close;
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    if (pref.aDob) {
      if (w.mhWheelLabel) w.mhWheelLabel("sc-a-dob", pref.aDob, true);   // sets the value and its label
      else ov.querySelector("#sc-a-dob").value = pref.aDob;
    }
    ov.addEventListener("click", function (e) {
      if (e.target.classList && e.target.classList.contains("wp-trigger")) ov.querySelector(".sc-err").textContent = "";
    });
    ov.querySelector(".sc-go").onclick = function () {
      var a = ov.querySelector("#sc-a-dob").value, b = ov.querySelector("#sc-b-dob").value;
      if (!a || !b) { ov.querySelector(".sc-err").textContent = "Pick both birthdays first."; return; }
      showMatch(pref.aName || "", a, ov.querySelector("#sc-b-name").value, b);
    };
  }

  /* ---------------------------------------------------------------- welcome
     Someone opened a friend's card link (/s/leo or /m?p=leo-scorpio, which
     forward here with ?s= or ?m=). Greet them with the friend's card. */
  function bySlug(x) {
    for (var i = 0; i < SIGNS.length; i++) if (slug(SIGNS[i][0]) === x) return i;
    return -1;
  }
  function welcome() {
    var q = new URLSearchParams(w.location.search);
    var s = (q.get("s") || "").toLowerCase(), m = (q.get("m") || "").toLowerCase().split("-");
    var hero = document.querySelector(".hero > div"); if (!hero) return;
    var html = "";
    if (m.length === 2 && bySlug(m[0]) >= 0 && bySlug(m[1]) >= 0) {
      var A = SIGNS[bySlug(m[0])], B = SIGNS[bySlug(m[1])];
      var gap = Math.abs(bySlug(m[0]) - bySlug(m[1])); gap = Math.min(gap, 12 - gap);
      var lo = Math.min(bySlug(m[0]), bySlug(m[1])), hi = Math.max(bySlug(m[0]), bySlug(m[1]));
      var score = Math.max(40, Math.min(99, BOND[gap][0] + ((lo * 13 + hi * 7) % 7) - 3));
      html = '<b>Your friend got ' + A[1] + ' ' + esc(A[0]) + ' \u00d7 ' + B[1] + ' ' + esc(B[0]) + ': ' + score + '% \ud83d\udc9e</b>'
        + '<span>Who are you most compatible with? Find out free.</span>'
        + '<div class="mh-friend-acts"><button type="button" class="mh-f-match">Check my match</button>'
        + '<button type="button" class="mh-f-card">Get my star card \u2193</button></div>';
    } else if (bySlug(s) >= 0) {
      var S = SIGNS[bySlug(s)];
      html = '<b>Your friend is a ' + esc(S[0]) + ' ' + S[1] + ', ' + esc(S[3].replace(/^The /, "the ")) + '. What are you?</b>'
        + '<span>Enter your birthday below and get your own star card, free, in a minute.</span>'
        + '<div class="mh-friend-acts"><button type="button" class="mh-f-card">Get my star card \u2193</button>'
        + '<button type="button" class="mh-f-match">Check a match</button></div>';
    }
    if (!html) return;
    var box = document.createElement("div");
    box.className = "mh-friend"; box.innerHTML = html;
    hero.insertBefore(box, hero.firstChild);
    var card = function () { var c = document.getElementById("card"); if (c) c.scrollIntoView({ behavior: "smooth", block: "start" }); };
    box.querySelector(".mh-f-card").onclick = card;
    box.querySelector(".mh-f-match").onclick = function () { openMatch({}); };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", welcome); else welcome();

  w.mhStarCard = { buildSVG: buildSVG, sunSign: sunSign, open: open,
                   openMatch: openMatch, matchOf: matchOf, buildMatchSVG: buildMatchSVG, SIGNS: SIGNS };
})(window);
