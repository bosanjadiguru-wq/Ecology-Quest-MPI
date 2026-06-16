/* =========================================================================
   ECO-QUEST — Activities
   Tiap fungsi merender satu activity ke dalam .mbody dan memanggil
   onComplete(starEarned, fraction) saat pemain menuntaskan stage.
   Meniru UI H5P: feedback bar + bintang, Show solution, Retry, Lanjut.
   ========================================================================= */
(function (global) {
  "use strict";
  var I = global.ICONS;
  var A = global.EcoAudio;

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // shared H5P-style scorebar -------------------------------------------------
  function scoreBar(got, total) {
    var pct = total ? Math.round((got / total) * 100) : 0;
    var win = total && got === total;
    var bar = el("div", "bar" + (win ? " win" : ""));
    bar.innerHTML =
      '<div class="fill" style="width:' + pct + '%"></div>' +
      '<span class="label">' + got + ' / ' + total + '</span>' +
      '<span class="star">' + I.star + '</span>';
    return bar;
  }

  function btn(cls, icon, label) {
    var b = el("button", "btn " + cls, (icon ? icon : "") + "<span>" + label + "</span>");
    return b;
  }

  var Activities = {};

  /* ---------------------------------------------------------------- SCENE 1
     Course Presentation — 5 slides */
  Activities.presentation = function (scene, body, onComplete) {
    var idx = 0, seen = {};
    var cp = el("div", "cp");
    var slideBox = el("div", "slide");
    var vocabBox = el("div", "vocab");
    var nav = el("div", "nav");
    var prev = btn("btn-soft", I.prev, "Back");
    var dots = el("div", "dots");
    var next = btn("btn-primary", "", "Next");
    next.innerHTML = '<span>Next</span>' + I.next;

    scene.slides.forEach(function (_, i) {
      var d = el("span", "dot"); dots.appendChild(d);
    });
    nav.appendChild(prev); nav.appendChild(dots); nav.appendChild(next);
    cp.appendChild(slideBox); cp.appendChild(vocabBox); cp.appendChild(nav);
    body.appendChild(cp);

    function render() {
      var s = scene.slides[idx]; seen[idx] = true;
      slideBox.innerHTML = '<h3>' + s.heading + '</h3><div class="body">' + s.body + '</div>';
      vocabBox.innerHTML = '<div class="t">Key vocabulary</div><div class="chips">' +
        s.vocab.map(function (v) { return '<span class="chip">' + v + '</span>'; }).join('') + '</div>';
      Array.prototype.forEach.call(dots.children, function (d, i) {
        d.classList.toggle("on", i === idx);
      });
      prev.disabled = idx === 0;
      var last = idx === scene.slides.length - 1;
      next.innerHTML = last ? '<span>Finish briefing</span>' + I.check : '<span>Next</span>' + I.next;
      next.className = "btn " + (last ? "btn-amber" : "btn-primary");
    }
    prev.onclick = function () { if (idx > 0) { idx--; A.play("click"); render(); } };
    next.onclick = function () {
      if (idx < scene.slides.length - 1) { idx++; A.play("click"); render(); }
      else { A.play("stageClear"); onComplete(false, 1); }
    };
    render();
  };

  /* ---------------------------------------------------------------- SCENE 2
     Drag the Words */
  Activities.dragwords = function (scene, body, onComplete) {
    var checked = false;
    var wrap = el("div", "dw");
    wrap.appendChild(el("p", "qtext", scene.instruction));
    var sents = el("div", "sentences");
    var blanks = [];

    scene.sentences.forEach(function (s, i) {
      var line = el("div", "sent");
      line.appendChild(document.createTextNode(s.before));
      var b = el("span", "blank");
      b.dataset.answer = s.answer; b.dataset.idx = i;
      blanks.push(b);
      line.appendChild(b);
      line.appendChild(document.createTextNode(s.after));
      sents.appendChild(line);
    });
    wrap.appendChild(sents);

    var bank = el("div", "bank");
    shuffle(scene.bank).forEach(function (w) {
      var word = el("span", "word", w);
      word.draggable = true; word.dataset.word = w;
      bank.appendChild(word);
    });
    wrap.appendChild(bank);
    body.appendChild(wrap);

    var dragData = null;

    function makeDraggable(node) {
      node.draggable = true;
      node.addEventListener("dragstart", function (e) {
        dragData = node; node.classList.add("dragging");
        try { e.dataTransfer.setData("text/plain", node.dataset.word); } catch (x) {}
      });
      node.addEventListener("dragend", function () { node.classList.remove("dragging"); });
    }
    Array.prototype.forEach.call(bank.children, makeDraggable);

    function placeWord(blank, wordNode) {
      // if blank already filled, return its word to bank
      if (blank.firstChild) returnToBank(blank.firstChild);
      blank.classList.add("filled");
      blank.classList.remove("correct", "wrong");
      wordNode.classList.add("drop-word");
      blank.appendChild(wordNode);
      A.play("click");
    }
    function returnToBank(wordNode) {
      wordNode.classList.remove("drop-word");
      var p = wordNode.parentElement;
      if (p && p.classList.contains("blank")) { p.classList.remove("filled", "correct", "wrong"); }
      bank.appendChild(wordNode);
    }

    blanks.forEach(function (b) {
      b.addEventListener("dragover", function (e) { e.preventDefault(); b.classList.add("over"); });
      b.addEventListener("dragleave", function () { b.classList.remove("over"); });
      b.addEventListener("drop", function (e) {
        e.preventDefault(); b.classList.remove("over");
        if (dragData) placeWord(b, dragData);
        dragData = null;
      });
      // tap-to-return on the placed word
      b.addEventListener("click", function () {
        if (checked) return;
        if (b.firstChild && b.firstChild.classList && b.firstChild.classList.contains("word")) {
          returnToBank(b.firstChild);
          A.play("flip");
        }
      });
    });
    bank.addEventListener("dragover", function (e) { e.preventDefault(); });
    bank.addEventListener("drop", function (e) {
      e.preventDefault(); if (dragData && dragData.parentElement.classList.contains("blank")) returnToBank(dragData);
      dragData = null;
    });

    // tap-to-place fallback (mobile): tap a bank word then tap a blank
    var picked = null;
    Array.prototype.forEach.call(bank.children, function (w) {
      w.addEventListener("click", function () {
        if (checked) return;
        if (picked === w) { w.style.outline = ""; picked = null; return; }
        if (picked) picked.style.outline = "";
        picked = w; w.style.outline = "3px solid var(--amber)";
        A.play("hover");
      });
    });
    blanks.forEach(function (b) {
      b.addEventListener("click", function () {
        if (checked || !picked) return;
        var w = picked; picked.style.outline = ""; picked = null;
        placeWord(b, w);
      });
    });

    var fb = el("div", "feedback"); fb.style.display = "none";
    var sb = el("div", "scorebar"); sb.style.display = "none";
    var row = el("div", "btnrow");
    var checkBtn = btn("btn-primary", I.check, "Check");
    var retryBtn = btn("btn-soft", I.retry, "Retry");
    var contBtn = btn("btn-amber", "", "Continue");
    contBtn.innerHTML = '<span>Continue</span>' + I.next;
    retryBtn.style.display = "none"; contBtn.style.display = "none";
    row.appendChild(checkBtn); row.appendChild(retryBtn);
    var grow = el("div", "grow"); row.appendChild(grow); row.appendChild(contBtn);
    wrap.appendChild(fb); wrap.appendChild(sb); wrap.appendChild(row);

    checkBtn.onclick = function () {
      checked = true; var correct = 0;
      blanks.forEach(function (b) {
        var w = b.firstChild && b.firstChild.dataset ? b.firstChild.dataset.word : null;
        if (w && w === b.dataset.answer) { b.classList.add("correct"); correct++; }
        else { b.classList.add("wrong"); }
      });
      var total = blanks.length;
      fb.style.display = ""; sb.style.display = "";
      sb.innerHTML = ""; sb.appendChild(scoreBar(correct, total));
      var win = correct === total;
      fb.className = "feedback good";
      fb.textContent = win ? "Excellent! Every cause–effect link is correct." :
        (correct >= Math.ceil(total * 0.7) ? "Good work — review the highlighted blanks." :
          "Keep going — try the highlighted blanks again.");
      A.play(win ? "stageClear" : "wrong");
      checkBtn.style.display = "none";
      retryBtn.style.display = ""; contBtn.style.display = "";
      this._win = win; this._frac = correct / total;
      contBtn._win = win; contBtn._frac = correct / total;
    };
    retryBtn.onclick = function () {
      checked = false;
      blanks.forEach(function (b) {
        b.classList.remove("correct", "wrong");
        if (b.firstChild) returnToBank(b.firstChild);
      });
      fb.style.display = "none"; sb.style.display = "none";
      checkBtn.style.display = ""; retryBtn.style.display = "none"; contBtn.style.display = "none";
      A.play("click");
    };
    contBtn.onclick = function () { A.play("stageClear"); onComplete(!!contBtn._win, contBtn._frac || 0); };
  };

  /* ---------------------------------------------------------------- SCENE 3
     True / False (multi-statement) */
  Activities.truefalse = function (scene, body, onComplete) {
    var qi = 0, score = 0;
    var qs = scene.questions;
    var wrap = el("div", "tf"); body.appendChild(wrap);

    function render() {
      wrap.innerHTML = "";
      var q = qs[qi];
      wrap.appendChild(el("div", "qcount", "Claim " + (qi + 1) + " of " + qs.length));
      wrap.appendChild(el("p", "qtext", q.text));
      var opts = el("div", "opts");
      var made = [];
      [["True", true], ["False", false]].forEach(function (pair) {
        var o = el("button", "opt",
          '<span class="ico"></span>' + pair[0] + '<span class="badge2"></span>');
        o.dataset.val = pair[1];
        o.onclick = function () { answer(o, pair[1], made); };
        opts.appendChild(o); made.push(o);
      });
      wrap.appendChild(opts);
      var sol = el("div", "solution hide", "<b>Solution.</b> " + q.solution); wrap.appendChild(sol);

      var fb = el("div", "feedback"); fb.style.display = "none"; wrap.appendChild(fb);
      var sb = el("div", "scorebar"); sb.style.display = "none"; wrap.appendChild(sb);
      var row = el("div", "btnrow");
      var showSol = btn("btn-primary", I.eye, "Show solution");
      var retry = btn("btn-soft", I.retry, "Retry");
      var cont = btn("btn-amber", "", qi < qs.length - 1 ? "Next" : "Finish");
      cont.innerHTML = '<span>' + (qi < qs.length - 1 ? "Next" : "Finish") + '</span>' + I.next;
      showSol.style.display = "none"; retry.style.display = "none"; cont.style.display = "none";
      row.appendChild(showSol); row.appendChild(retry);
      var grow = el("div", "grow"); row.appendChild(grow); row.appendChild(cont);
      wrap.appendChild(row);

      wrap._fb = fb; wrap._sb = sb; wrap._sol = sol;
      wrap._showSol = showSol; wrap._retry = retry; wrap._cont = cont; wrap._answered = false;

      showSol.onclick = function () { sol.classList.toggle("hide"); A.play("click"); };
      retry.onclick = function () { A.play("click"); render(); };
      cont.onclick = function () {
        A.play("click");
        if (qi < qs.length - 1) { qi++; render(); }
        else {
          var star = score === qs.length;
          A.play("stageClear");
          onComplete(star, score / qs.length, "You evaluated " + score + " of " + qs.length + " claims correctly.");
        }
      };
    }

    function answer(node, val, made) {
      if (wrap._answered) return;
      wrap._answered = true;
      var q = qs[qi];
      var right = (val === q.answer);
      made.forEach(function (o) {
        o.style.pointerEvents = "none";
        var ov = (o.dataset.val === "true");
        if (ov === q.answer) {
          o.classList.add("correct"); o.querySelector(".badge2").innerHTML = I.check;
        }
      });
      if (!right) { node.classList.add("wrong"); node.querySelector(".badge2").innerHTML = I.cross; }
      if (right) score++;
      A.play(right ? "correct" : "wrong");
      wrap._fb.style.display = ""; wrap._fb.className = "feedback good";
      wrap._fb.textContent = right ? "Correct — well evaluated!" : "Not quite. Check the solution.";
      wrap._sb.style.display = ""; wrap._sb.innerHTML = ""; wrap._sb.appendChild(scoreBar(right ? 1 : 0, 1));
      wrap._showSol.style.display = ""; wrap._retry.style.display = ""; wrap._cont.style.display = "";
    }
    render();
  };

  /* ---------------------------------------------------------------- SCENE 4
     Memory Game */
  Activities.memory = function (scene, body, onComplete) {
    var wrap = el("div", "mem"); body.appendChild(wrap);
    var meta = el("div", "meta");
    meta.innerHTML = '<span>' + scene.instruction + '</span><span class="moves">Pairs: 0 / ' + scene.pairs.length + '</span>';
    wrap.appendChild(meta);
    var grid = el("div", "grid"); wrap.appendChild(grid);

    var deck = [];
    scene.pairs.forEach(function (p, i) {
      deck.push({ pair: i, kind: "term", text: p.term, emoji: p.emoji });
      deck.push({ pair: i, kind: "mean", text: p.meaning, emoji: p.emoji });
    });
    deck = shuffle(deck);

    var first = null, lock = false, matched = 0, moves = 0;
    deck.forEach(function (c) {
      var card = el("div", "card");
      var faceBack = c.kind === "term"
        ? '<div class="face back termface"><span class="emo">' + c.emoji + '</span>' + c.text + '</div>'
        : '<div class="face back">' + c.text + '</div>';
      card.innerHTML = '<div class="inner"><div class="face front">' + I.leaf + '</div>' + faceBack + '</div>';
      card.dataset.pair = c.pair;
      card.onclick = function () {
        if (lock || card.classList.contains("flip") || card.classList.contains("matched")) return;
        card.classList.add("flip"); A.play("flip");
        if (!first) { first = card; return; }
        moves++; lock = true;
        if (first.dataset.pair === card.dataset.pair) {
          setTimeout(function () {
            first.classList.add("matched"); card.classList.add("matched");
            first = null; lock = false; matched++;
            meta.querySelector(".moves").textContent = "Pairs: " + matched + " / " + scene.pairs.length;
            A.play("correct");
            if (matched === scene.pairs.length) finish();
          }, 360);
        } else {
          setTimeout(function () {
            first.classList.remove("flip"); card.classList.remove("flip");
            first = null; lock = false; A.play("wrong");
          }, 800);
        }
      };
      grid.appendChild(card);
    });

    function finish() {
      A.play("stageClear");
      var fb = el("div", "feedback good", "All " + scene.pairs.length + " pairs matched in " + moves + " tries!");
      var sb = el("div", "scorebar"); sb.appendChild(scoreBar(scene.pairs.length, scene.pairs.length));
      var row = el("div", "btnrow");
      var cont = btn("btn-amber", "", "Continue"); cont.innerHTML = '<span>Continue</span>' + I.next;
      var grow = el("div", "grow"); row.appendChild(grow); row.appendChild(cont);
      wrap.appendChild(fb); wrap.appendChild(sb); wrap.appendChild(row);
      cont.onclick = function () { onComplete(true, 1); };
    }
  };

  /* ---------------------------------------------------------------- SCENE 5
     Question Set (Multiple Choice) */
  Activities.questionset = function (scene, body, onComplete) {
    var qi = 0, score = 0;
    var qs = scene.questions;
    var wrap = el("div", "qs"); body.appendChild(wrap);

    function render() {
      wrap.innerHTML = "";
      var prog = el("div", "progressline");
      qs.forEach(function (_, i) {
        var d = el("span", "pdot" + (i < qi ? " on" : (i === qi ? " cur" : "")));
        prog.appendChild(d);
      });
      wrap.appendChild(prog);

      var q = qs[qi];
      wrap.appendChild(el("div", "qcount", "Question " + (qi + 1) + " of " + qs.length));
      wrap.appendChild(el("p", "qtext", q.text));
      var opts = el("div", "opts");
      var keys = ["A", "B", "C", "D", "E"];
      var made = [];
      q.options.forEach(function (txt, i) {
        var o = el("button", "opt",
          '<span class="key">' + keys[i] + '</span><span>' + txt + '</span><span class="mark"></span>');
        o.onclick = function () { answer(o, i, made); };
        opts.appendChild(o); made.push(o);
      });
      wrap.appendChild(opts);
      var sol = el("div", "solution hide", "<b>Why.</b> " + q.solution); wrap.appendChild(sol);

      var fb = el("div", "feedback"); fb.style.display = "none"; wrap.appendChild(fb);
      var sb = el("div", "scorebar"); sb.style.display = "none"; wrap.appendChild(sb);
      var row = el("div", "btnrow");
      var showSol = btn("btn-primary", I.eye, "Show solution");
      var retry = btn("btn-soft", I.retry, "Retry");
      var cont = btn("btn-amber", "", qi < qs.length - 1 ? "Next" : "Finish");
      cont.innerHTML = '<span>' + (qi < qs.length - 1 ? "Next question" : "See results") + '</span>' + I.next;
      showSol.style.display = "none"; retry.style.display = "none"; cont.style.display = "none";
      row.appendChild(showSol); row.appendChild(retry);
      var grow = el("div", "grow"); row.appendChild(grow); row.appendChild(cont);
      wrap.appendChild(row);

      wrap._answered = false;
      showSol.onclick = function () { sol.classList.toggle("hide"); A.play("click"); };
      retry.onclick = function () { A.play("click"); render(); };
      cont.onclick = function () {
        A.play("click");
        if (qi < qs.length - 1) { qi++; render(); }
        else results();
      };

      function answer(node, i, made) {
        if (wrap._answered) return;
        wrap._answered = true;
        var right = (i === q.answer);
        made.forEach(function (o, j) {
          o.style.pointerEvents = "none";
          if (j === q.answer) { o.classList.add("correct"); o.querySelector(".mark").innerHTML = I.check; }
        });
        if (!right) { node.classList.add("wrong"); node.querySelector(".mark").innerHTML = I.cross; }
        if (right) score++;
        A.play(right ? "correct" : "wrong");
        fb.style.display = ""; fb.className = "feedback good";
        fb.textContent = right ? "Correct!" : "Not the best answer — see why below.";
        sb.style.display = ""; sb.innerHTML = ""; sb.appendChild(scoreBar(right ? 1 : 0, 1));
        showSol.style.display = ""; retry.style.display = ""; cont.style.display = "";
      }
    }

    function results() {
      wrap.innerHTML = "";
      var total = qs.length;
      var star = score === total;
      wrap.appendChild(el("p", "qtext",
        star ? "Outstanding strategy, Eco-Agent!" :
          (score >= Math.ceil(total * 0.6) ? "Solid thinking — a few to refine." : "Keep practicing your strategy.")));
      var sb = el("div", "scorebar"); sb.appendChild(scoreBar(score, total)); wrap.appendChild(sb);
      var row = el("div", "btnrow");
      var retry = btn("btn-soft", I.retry, "Try the set again");
      var cont = btn("btn-amber", "", "Continue"); cont.innerHTML = '<span>Continue</span>' + I.next;
      row.appendChild(retry); var grow = el("div", "grow"); row.appendChild(grow); row.appendChild(cont);
      wrap.appendChild(row);
      A.play(star ? "stageClear" : "wrong");
      retry.onclick = function () { qi = 0; score = 0; A.play("click"); render(); };
      cont.onclick = function () { A.play("stageClear"); onComplete(star, score / total, "Strategy score: " + score + " / " + total); };
    }
    render();
  };

  /* ---------------------------------------------------------------- SCENE 6
     Finish Stage */
  Activities.finish = function (scene, body, onComplete, stats) {
    var wrap = el("div", "finish"); body.appendChild(wrap);
    wrap.innerHTML =
      '<div class="trophy">' + I.trophy + '</div>' +
      '<h2>Mission Complete!</h2>' +
      '<p class="closing">' + scene.closing + '</p>' +
      '<div class="scoreCard">' +
        '<div class="box"><div class="v">' + stats.stages + ' / ' + stats.totalStages + '</div><div class="l">Stages cleared</div></div>' +
        '<div class="box"><div class="v">' + stats.stars + ' / ' + stats.totalStars + '</div><div class="l">Stars earned</div></div>' +
      '</div>' +
      '<div class="reflect"><div class="p">' + scene.reflectionPrompt + '</div>' +
        '<div class="hint">' + scene.reflectionHint + '</div>' +
        '<textarea placeholder="Type your Type 1 conditional here..."></textarea></div>';
    var row = el("div", "btnrow");
    var save = btn("btn-amber", I.check, "Complete the quest");
    var grow = el("div", "grow"); row.appendChild(grow); row.appendChild(save);
    wrap.appendChild(row);
    save.onclick = function () {
      A.play("victory");
      onComplete(true, 1);
    };
  };

  global.ECO_ACT = Activities;
})(window);
