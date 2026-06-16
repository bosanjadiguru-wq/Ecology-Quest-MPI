/* =========================================================================
   ECO-QUEST — Audio Engine (Web Audio API, fully procedural / offline)
   Tidak butuh file audio. Semua SFX & ambient di-synthesize di browser.
   ========================================================================= */
(function (global) {
  "use strict";

  var ctx = null;
  var master = null;
  var musicGain = null;
  var sfxGain = null;
  var enabled = true;
  var musicNodes = [];
  var musicTimer = null;

  function ensure() {
    if (ctx) return;
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) { enabled = false; return; }
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);

    musicGain = ctx.createGain();
    musicGain.gain.value = 0.0;
    musicGain.connect(master);

    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.85;
    sfxGain.connect(master);
  }

  function now() { return ctx.currentTime; }

  // --- generic tone helper -------------------------------------------------
  function tone(opts) {
    if (!ctx || !enabled) return;
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = opts.type || "sine";
    o.frequency.setValueAtTime(opts.freq, now());
    if (opts.to) {
      o.frequency.exponentialRampToValueAtTime(opts.to, now() + (opts.dur || 0.2));
    }
    var peak = opts.gain == null ? 0.3 : opts.gain;
    g.gain.setValueAtTime(0.0001, now());
    g.gain.exponentialRampToValueAtTime(peak, now() + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now() + (opts.dur || 0.2));
    o.connect(g); g.connect(opts.bus || sfxGain);
    o.start();
    o.stop(now() + (opts.dur || 0.2) + 0.05);
  }

  function noiseBurst(dur, gain, lowpass) {
    if (!ctx || !enabled) return;
    var n = Math.floor(ctx.sampleRate * dur);
    var buf = ctx.createBuffer(1, n, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var src = ctx.createBufferSource(); src.buffer = buf;
    var lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = lowpass || 1800;
    var g = ctx.createGain(); g.gain.value = gain || 0.18;
    src.connect(lp); lp.connect(g); g.connect(sfxGain);
    src.start();
  }

  // --- named SFX -----------------------------------------------------------
  var SFX = {
    click: function () { ensure(); tone({ type: "triangle", freq: 520, to: 660, dur: 0.08, gain: 0.18 }); },
    hover: function () { ensure(); tone({ type: "sine", freq: 880, dur: 0.06, gain: 0.07 }); },
    open:  function () { ensure(); tone({ type: "sine", freq: 300, to: 560, dur: 0.18, gain: 0.16 }); },
    close: function () { ensure(); tone({ type: "sine", freq: 480, to: 240, dur: 0.16, gain: 0.14 }); },
    flip:  function () { ensure(); tone({ type: "triangle", freq: 660, to: 880, dur: 0.07, gain: 0.14 }); noiseBurst(0.05, 0.06, 3000); },
    correct: function () {
      ensure();
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        setTimeout(function () { tone({ type: "sine", freq: f, dur: 0.22, gain: 0.22 }); }, i * 80);
      });
    },
    wrong: function () {
      ensure();
      tone({ type: "sawtooth", freq: 200, to: 120, dur: 0.32, gain: 0.16 });
      setTimeout(function () { tone({ type: "square", freq: 160, to: 90, dur: 0.3, gain: 0.12 }); }, 60);
    },
    unlock: function () {
      ensure();
      [392, 587, 784, 1175].forEach(function (f, i) {
        setTimeout(function () { tone({ type: "triangle", freq: f, dur: 0.18, gain: 0.18 }); }, i * 55);
      });
      noiseBurst(0.3, 0.05, 6000);
    },
    stageClear: function () {
      ensure();
      [659.25, 830.6, 987.77, 1318.5].forEach(function (f, i) {
        setTimeout(function () { tone({ type: "sine", freq: f, dur: 0.3, gain: 0.2 }); }, i * 90);
      });
    },
    victory: function () {
      ensure();
      var seq = [523, 659, 784, 1046, 784, 1046, 1318];
      seq.forEach(function (f, i) {
        setTimeout(function () {
          tone({ type: "sine", freq: f, dur: 0.34, gain: 0.24 });
          tone({ type: "triangle", freq: f / 2, dur: 0.34, gain: 0.10 });
        }, i * 150);
      });
    }
  };

  // --- ambient music: slow eco pad + sparse arpeggio -----------------------
  function startMusic() {
    ensure();
    if (!ctx || !enabled || musicTimer) return;
    musicGain.gain.cancelScheduledValues(now());
    musicGain.gain.setValueAtTime(musicGain.gain.value, now());
    musicGain.gain.linearRampToValueAtTime(0.16, now() + 2.5);

    // sustained pad (two detuned oscillators) per chord, rotated slowly
    var chords = [
      [196.0, 261.63, 329.63], // G major-ish
      [174.61, 220.0, 293.66], // F
      [146.83, 196.0, 246.94], // D minor
      [164.81, 220.0, 277.18]  // E
    ];
    var idx = 0;
    function pad() {
      if (!enabled) return;
      var chord = chords[idx % chords.length]; idx++;
      var dur = 7.5;
      chord.forEach(function (f) {
        var o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
        o1.type = "sine"; o2.type = "sine";
        o1.frequency.value = f; o2.frequency.value = f * 1.005;
        g.gain.setValueAtTime(0.0001, now());
        g.gain.linearRampToValueAtTime(0.16, now() + 2.2);
        g.gain.linearRampToValueAtTime(0.0001, now() + dur);
        o1.connect(g); o2.connect(g); g.connect(musicGain);
        o1.start(); o2.start();
        o1.stop(now() + dur + 0.1); o2.stop(now() + dur + 0.1);
        musicNodes.push(o1, o2);
      });
      // sparse high sparkle
      var sf = chord[2] * 2 * (Math.random() > 0.5 ? 1.5 : 1);
      var so = ctx.createOscillator(), sg = ctx.createGain();
      so.type = "triangle"; so.frequency.value = sf;
      sg.gain.setValueAtTime(0.0001, now() + 1);
      sg.gain.linearRampToValueAtTime(0.05, now() + 1.2);
      sg.gain.exponentialRampToValueAtTime(0.0001, now() + 3);
      so.connect(sg); sg.connect(musicGain);
      so.start(now() + 1); so.stop(now() + 3.2);
    }
    pad();
    musicTimer = setInterval(pad, 7000);
  }

  function stopMusic() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
    if (musicGain && ctx) {
      musicGain.gain.cancelScheduledValues(now());
      musicGain.gain.setValueAtTime(musicGain.gain.value, now());
      musicGain.gain.linearRampToValueAtTime(0.0001, now() + 1.0);
    }
  }

  // --- public API ----------------------------------------------------------
  var Audio = {
    init: function () { ensure(); if (ctx && ctx.state === "suspended") ctx.resume(); },
    play: function (name) { ensure(); if (ctx && ctx.state === "suspended") ctx.resume(); if (SFX[name]) SFX[name](); },
    startMusic: function () { this.init(); startMusic(); },
    stopMusic: stopMusic,
    setEnabled: function (v) {
      enabled = !!v;
      if (!enabled) { stopMusic(); if (master) master.gain.value = 0; }
      else { ensure(); if (master) master.gain.value = 0.9; }
    },
    isEnabled: function () { return enabled; }
  };

  global.EcoAudio = Audio;
})(window);
