/* =========================================================================
   ECO-QUEST: Saving Sendawar — Game Controller
   Membangun peta, node berdenyut, jalur, status bar, progresi & modal.
   ========================================================================= */
(function (global) {
  "use strict";
  var C = global.ECO_CONTENT, ACT = global.ECO_ACT, A = global.EcoAudio, I = global.ICONS;
  var SCENES = C.scenes, META = C.meta, MAPS = C.maps, STAGES = C.stages, MAPORDER = C.mapOrder;

  var state = {
    done: {},          // {id:true}
    stars: {},         // {id:true} earned star
    current: 1,        // first available stage
    audio: true,
    map: MAPORDER[0]   // active background map
  };

  var NODES = [];      // rebuilt per active map: {id, type, x, y}
  function buildNodeList() {
    var m = MAPS[state.map];
    NODES = STAGES.map(function (s, i) {
      var pos = (m.nodes && m.nodes[i]) || { x: 50, y: 50 };
      return { id: s.id, type: s.type, x: pos.x, y: pos.y };
    });
  }

  var map, pathSvg, topbar, banner;

  function $(s, r) { return (r || document).querySelector(s); }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }

  function isUnlocked(id) {
    if (id === 1) return true;
    return !!state.done[id - 1];
  }

  /* ---------- build map ---------- */
  function applyMapBg() {
    if (map) map.style.backgroundImage = "url('" + MAPS[state.map].bg + "')";
  }

  function buildMap() {
    map = $("#map");
    map.innerHTML = "";
    buildNodeList();
    applyMapBg();

    pathSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    pathSvg.setAttribute("id", "pathSvg");
    pathSvg.setAttribute("viewBox", "0 0 100 100");
    pathSvg.setAttribute("preserveAspectRatio", "none");
    map.appendChild(pathSvg);

    NODES.forEach(function (n) {
      var sc = SCENES[n.id];
      var node = el("div", "node");
      node.id = "node-" + n.id;
      node.style.left = n.x + "%";
      node.style.top = n.y + "%";
      var marker = el("button", "marker");
      marker.setAttribute("aria-label", "Stage " + n.id + ": " + sc.name);
      marker.innerHTML =
        '<span class="halo"></span>' +
        '<span class="glyph">' + (I[sc.icon] || I.flag) + '</span>' +
        '<span class="num">' + n.id + '</span>';
      var tip = el("div", "tip", sc.label + '<small>' + sc.level + ' · ' + sc.tagline + '</small>');
      node.appendChild(marker); node.appendChild(tip);
      marker.addEventListener("click", function () { onNodeClick(n.id); });
      marker.addEventListener("mouseenter", function () { if (isUnlocked(n.id)) A.play("hover"); });
      map.appendChild(node);
    });

    refreshNodes();
  }

  function drawPaths() {
    if (!pathSvg) return;
    pathSvg.innerHTML = "";
    for (var i = 0; i < NODES.length - 1; i++) {
      var a = NODES[i], b = NODES[i + 1];
      var done = !!state.done[a.id];
      var active = done && isUnlocked(b.id) && !state.done[b.id];
      var cls = "path-line " + (done ? "path-open" : "path-locked") + (active ? " path-active" : "");
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - 5;
      var p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", "M " + a.x + " " + a.y + " Q " + mx + " " + my + " " + b.x + " " + b.y);
      p.setAttribute("class", cls);
      pathSvg.appendChild(p);
    }
  }

  function refreshNodes() {
    NODES.forEach(function (n) {
      var node = $("#node-" + n.id);
      if (!node) return;
      node.classList.remove("locked", "available", "done");
      var unlocked = isUnlocked(n.id);
      if (state.done[n.id]) node.classList.add("done");
      else if (unlocked) node.classList.add("available");
      else node.classList.add("locked");
      var marker = $(".marker", node);
      var sc = SCENES[n.id];
      var glyph = state.done[n.id] ? I.star : (unlocked ? (I[sc.icon] || I.flag) : I.lock);
      marker.innerHTML =
        '<span class="halo"></span>' +
        '<span class="glyph">' + glyph + '</span>' +
        '<span class="num">' + n.id + '</span>';
    });
    drawPaths();
    updateStatus();
  }

  /* ---------- status bar ---------- */
  function buildTopbar() {
    topbar = $("#topbar");
    topbar.innerHTML =
      '<div class="spacer"></div>' +
      '<div class="stat stages"><span class="ic">' + I.flag + '</span><span id="statStage">0 / ' + META.totalStages + '</span></div>' +
      '<div class="stat stars"><span class="ic">' + I.star + '</span><span id="statStar">0 / ' + META.totalStars + '</span></div>' +
      '<button class="toolbtn" id="btnMap" aria-label="Ganti peta">' + (I.layers || I.expand) + '</button>' +
      '<button class="toolbtn" id="btnAudio" aria-label="Toggle sound">' + I.speaker + '</button>' +
      '<button class="toolbtn" id="btnReset" aria-label="Restart quest">' + I.restart + '</button>' +
      '<button class="toolbtn" id="btnFull" aria-label="Fullscreen">' + I.expand + '</button>';

    $("#btnAudio").onclick = function () {
      state.audio = !state.audio;
      A.setEnabled(state.audio);
      this.classList.toggle("off", !state.audio);
      this.innerHTML = state.audio ? I.speaker : I.mute;
      if (state.audio) A.startMusic();
      A.play("click");
    };
    $("#btnMap").onclick = function () {
      A.play("click");
      var idx = MAPORDER.indexOf(state.map);
      state.map = MAPORDER[(idx + 1) % MAPORDER.length];
      save();
      buildMap();
      toast("Background: " + MAPS[state.map].name);
    };
    $("#btnReset").onclick = function () {
      A.play("click");
      if (confirm("Restart the whole quest? Your progress on this map will be cleared.")) resetGame();
    };
    $("#btnFull").onclick = function () {
      A.play("click");
      var d = document, st = $("#stage");
      if (!d.fullscreenElement) { (st.requestFullscreen || st.webkitRequestFullscreen).call(st); }
      else { (d.exitFullscreen || d.webkitExitFullscreen).call(d); }
    };
  }

  function updateStatus() {
    var doneCount = Object.keys(state.done).length;
    var starCount = Object.keys(state.stars).length;
    $("#statStage").textContent = doneCount + " / " + META.totalStages;
    $("#statStar").textContent = starCount + " / " + META.totalStars;
  }

  /* ---------- banner ---------- */
  function buildBanner() {
    banner = $("#banner");
    banner.innerHTML =
      '<div class="crest">' + I.leaf + '</div>' +
      '<div class="txt"><h3>' + META.title + ': ' + META.subtitle + '</h3>' +
      '<p>' + META.course + '</p>' +
      '<span>' + META.school + '</span></div>';
  }

  /* ---------- modal ---------- */
  function onNodeClick(id) {
    if (!isUnlocked(id)) {
      A.play("wrong");
      toast("Locked — clear stage " + (id - 1) + " first.");
      shake($("#node-" + id));
      return;
    }
    A.play("open");
    openStage(id);
  }

  function openStage(id) {
    var sc = SCENES[id];
    var overlay = $("#overlay");
    var modal = el("div", "modal");
    var starNote = state.stars[id] ? "" : "";
    modal.innerHTML =
      '<div class="mhead">' +
        '<span class="badge">Stage ' + id + '</span>' +
        '<h2>' + sc.name + '</h2>' +
        '<span class="lvl">HOTS ' + sc.level + '</span>' +
        '<button class="closeX" aria-label="Close">&times;</button>' +
      '</div>' +
      '<div class="mbody"></div>';
    overlay.innerHTML = "";
    overlay.appendChild(modal);
    overlay.classList.add("show");
    document.body.style.overflow = "hidden";

    var body = $(".mbody", modal);
    $(".closeX", modal).onclick = closeModal;
    overlay.onclick = function (e) { if (e.target === overlay) closeModal(); };

    function complete(starEarned, frac, customMsg) {
      // mark done + star
      var firstTime = !state.done[id];
      state.done[id] = true;
      if (starEarned) state.stars[id] = true;
      save();
      refreshNodes();
      if (firstTime) {
        // unlock animation on next node
        var nextNode = $("#node-" + (id + 1));
        if (nextNode) { A.play("unlock"); pulseUnlock(nextNode); }
      }
      closeModal();
      if (id === META.totalStages) {
        setTimeout(showVictory, 350);
      } else {
        toast((customMsg ? customMsg + " · " : "") + "Stage " + id + " cleared!");
      }
    }

    var stats = {
      stages: Object.keys(state.done).length,
      stars: Object.keys(state.stars).length,
      totalStages: META.totalStages, totalStars: META.totalStars
    };
    // For finish, recompute stats counting all prior
    if (sc.type === "finish") {}

    var fn = ACT[NODES.find(function (n) { return n.id === id; }).type];
    fn(sc, body, complete, stats);
  }

  function closeModal() {
    var overlay = $("#overlay");
    overlay.classList.remove("show");
    document.body.style.overflow = "";
    A.play("close");
  }

  /* ---------- victory ---------- */
  function showVictory() {
    var v = $("#victory");
    var stages = Object.keys(state.done).length;
    var stars = Object.keys(state.stars).length;
    v.innerHTML =
      '<div class="vc">' +
        '<h1>QUEST COMPLETE</h1>' +
        '<p>You earned the title of <b>true Eco-Agent</b> — ' + stars + ' of ' + META.totalStars +
        ' stars across ' + stages + ' stages. Now design your digital poster and lead the Socratic debate for Sendawar!</p>' +
        '<button class="btn btn-amber" id="vReplay"><span>Explore the map again</span></button>' +
      '</div>';
    v.classList.add("show");
    A.play("victory");
    confetti();
    $("#vReplay").onclick = function () { v.classList.remove("show"); A.play("click"); };
  }

  /* ---------- confetti ---------- */
  function confetti() {
    var cv = $("#confetti");
    var ctx = cv.getContext("2d");
    function size() { cv.width = innerWidth; cv.height = innerHeight; }
    size(); addEventListener("resize", size);
    var colors = ["#37c6b4", "#F4A93B", "#ffcf7a", "#1B998B", "#11567F", "#eafffb"];
    var bits = [];
    for (var i = 0; i < 160; i++) {
      bits.push({
        x: Math.random() * cv.width, y: -20 - Math.random() * cv.height,
        r: 4 + Math.random() * 6, c: colors[i % colors.length],
        vy: 2 + Math.random() * 3.5, vx: -1.5 + Math.random() * 3,
        rot: Math.random() * 6, vr: -0.2 + Math.random() * 0.4
      });
    }
    var t0 = Date.now();
    (function loop() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      bits.forEach(function (b) {
        b.x += b.vx; b.y += b.vy; b.rot += b.vr;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot);
        ctx.fillStyle = b.c; ctx.fillRect(-b.r / 2, -b.r / 2, b.r, b.r * 1.6);
        ctx.restore();
        if (b.y > cv.height + 20) { b.y = -20; b.x = Math.random() * cv.width; }
      });
      if (Date.now() - t0 < 6500) requestAnimationFrame(loop);
      else ctx.clearRect(0, 0, cv.width, cv.height);
    })();
  }

  /* ---------- fx helpers ---------- */
  function pulseUnlock(node) {
    node.animate(
      [{ transform: "translate(-50%,-50%) scale(1)" },
       { transform: "translate(-50%,-50%) scale(1.35)" },
       { transform: "translate(-50%,-50%) scale(1)" }],
      { duration: 700, easing: "ease-out" });
  }
  function shake(node) {
    node.animate(
      [{ transform: "translate(-50%,-50%) translateX(0)" },
       { transform: "translate(-50%,-50%) translateX(-6px)" },
       { transform: "translate(-50%,-50%) translateX(6px)" },
       { transform: "translate(-50%,-50%) translateX(0)" }],
      { duration: 300 });
  }
  var toastTimer;
  function toast(msg) {
    var t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }

  /* ---------- persistence ---------- */
  function save() {
    try {
      localStorage.setItem("ecoquest_v1", JSON.stringify({ done: state.done, stars: state.stars, map: state.map }));
    } catch (e) {}
  }
  function load() {
    try {
      var raw = localStorage.getItem("ecoquest_v1");
      if (raw) { var d = JSON.parse(raw); state.done = d.done || {}; state.stars = d.stars || {}; if (d.map && MAPS[d.map]) state.map = d.map; }
    } catch (e) {}
  }
  function resetGame() {
    state.done = {}; state.stars = {};
    try { localStorage.removeItem("ecoquest_v1"); } catch (e) {}
    refreshNodes();
    toast("Quest restarted. Good luck, Eco-Agent!");
  }

  /* ---------- boot ---------- */
  function start() {
    A.init();
    if (state.audio) A.startMusic();
    $("#loader").classList.add("hide");
  }

  function init() {
    load();
    buildTopbar();
    buildBanner();
    buildMap();

    // keyboard: Esc closes modal / victory
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if ($("#victory").classList.contains("show")) $("#victory").classList.remove("show");
        else if ($("#overlay").classList.contains("show")) closeModal();
      }
    });

    var startBtn = $("#startBtn");
    startBtn.onclick = function () { A.play("click"); start(); };
    // also allow click anywhere on loader after a moment
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  global.ECO_GAME = { reset: resetGame };
})(window);
