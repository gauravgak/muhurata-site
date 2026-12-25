/* Muhurata — the shareable "star card". Self-contained, no build step.
   window.mhStarCard.open(data) shows a magical, downloadable card with the
   person's sun sign, its powers, and their planets orbiting the sun.

   data = { name, dob:"YYYY-MM-DD", positions:[{name, sign, longitude}] }   */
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
  // first day (inclusive) each sign starts, paired with SIGNS index
  var CUTS = [[1,20,1],[2,19,2],[3,21,3],[4,20,4],[5,21,5],[6,21,6],
              [7,23,7],[8,23,8],[9,23,9],[10,23,10],[11,22,11],[12,22,0]];
  function sunSign(dob) {
    var p = (dob || "").split("-"), m = +p[1], d = +p[2];
    var idx = 0; // Capricorn default (Dec 22 – Jan 19 wraps)
    for (var i = 0; i < CUTS.length; i++) if (m === CUTS[i][0] && d >= CUTS[i][1]) idx = CUTS[i][2];
    for (var j = 0; j < CUTS.length; j++) if (m === CUTS[j][0] && d < CUTS[j][1]) { idx = SIGNS.findIndex(function(s,k){return k===(CUTS[j][2]+11)%12;}); break; }
    // simpler robust lookup:
    return SIGNS[signIndexFromDate(m, d)];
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
    var W = 1080, H = 1350, cx = W/2, cy = 648;
    var s = sunSign(data.dob), accent = s[5];
    var planets = (data.positions || []).filter(function(p){ return PGLYPH[p.name]; });
    // three rings; spread planets outward by index
    var rings = [250, 350, 450];
    var orbs = planets.map(function(p, i){
      var ring = rings[i % 3], ang = ((p.longitude || (i*40)) - 90) * Math.PI/180;
      return { x: cx + ring*Math.cos(ang), y: cy + ring*Math.sin(ang), g: PGLYPH[p.name], nm: p.name, r: ring };
    });
    var stars = "";
    for (var k=0;k<90;k++){ var sx=Math.random()*W, sy=Math.random()*H, sr=Math.random()*1.8+.4;
      stars += '<circle cx="'+sx.toFixed(0)+'" cy="'+sy.toFixed(0)+'" r="'+sr.toFixed(1)+'" fill="#fff" opacity="'+(Math.random()*.6+.15).toFixed(2)+'"/>'; }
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
      + '<rect x="24" y="940" width="'+(W-48)+'" height="'+(H-964)+'" rx="22" fill="url(#scrim)"/>'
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

  w.mhStarCard = { buildSVG: buildSVG, sunSign: sunSign };
})(window);
