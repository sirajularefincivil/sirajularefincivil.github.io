/* FSM chart replay: draws the XAUUSD 1H walkthrough from real OHLC data (window.FSM_XAU, New York time).
   Swing candles follow FSM v6.53 (D1 → 60 · 00:00 NY): days start at midnight New York, and Sunday's evening
   bars belong to Friday's candle. Levels were checked against FSM's own TradingView screenshots.
   Mounts into every element with [data-fsm-replay]. Shows the finished setup at rest; "Replay" plays it step by step. */
(function () {
  "use strict";
  var RAW = window.FSM_XAU || [];
  function shiftDay(day, n) { var d = new Date(day + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  var BARS = RAW.map(function (r) {
    var p = r[0].split("T"), dow = new Date(p[0] + "T12:00:00Z").getUTCDay();
    return { t: r[0], day: p[0], tday: dow === 0 ? shiftDay(p[0], -2) : p[0], h: +p[1], o: r[1], hi: r[2], lo: r[3], c: r[4] };
  });
  function idx(t) { for (var i = 0; i < BARS.length; i++) if (BARS[i].t === t) return i; return -1; }
  function lastIdx(tday) { var k = -1; for (var i = 0; i < BARS.length; i++) if (BARS[i].tday <= tday) k = i; return k; }

  var C = {
    bg: "#0b0c10", grid: "#171a21", sep: "#1f232c", dim: "#5d6470", fg: "#e8e9ec",
    bull: "#26a69a", bear: "#ef5350", amber: "#f0b429", smt: "#f59e0b", blue: "#4c8dff", green: "#2ecc8f", purple: "#b05cd6",
    col: "rgba(255,255,255,0.025)", colOn: "rgba(240,180,41,0.06)"
  };
  var MONO = '500 11px "IBM Plex Mono", Menlo, monospace';
  var MONO_B = '600 12px "IBM Plex Mono", Menlo, monospace';

  var L = {
    oldHigh: 4146.88, smtHigh: 4082.65, c1High: 4134.07, c2High: 4148.50, c2Close: 4114.83, cisd: 4102.08, cisdClose: 4087.34,
    wo: 4123.95, ssl: 3870.12, sslTaken: 3866.19
  };
  var I = {
    oldHigh: -1, smtHigh: idx("2026-10-28T16"), sslBar: idx("2026-10-30T15"), c2High: idx("2026-11-09T15"),
    runStart: idx("2026-11-09T13"), cisd: idx("2026-11-10T04"), wo: idx("2026-11-09T00"), end: BARS.length - 1
  };
  (function () { var best = -1; BARS.forEach(function (b, i) { if (b.day === "2026-11-04" && b.hi > best) { best = b.hi; I.oldHigh = i; } }); })();

  // continuation CISDs: level = lowest open of the pullback's up-close run; drawn from the run to the close below it
  var CONT = [
    { a: idx("2026-11-10T07"), b: idx("2026-11-10T08"), lvl: 4074.17, step: 4 },
    { a: idx("2026-11-11T01"), b: idx("2026-11-11T04"), lvl: 4058.52, step: 4 },
    { a: idx("2026-11-11T19"), b: idx("2026-11-11T23"), lvl: 3978.70, step: 4 },
    { a: idx("2026-11-12T04"), b: idx("2026-11-12T08"), lvl: 3928.55, step: 5 }
  ];
  // T-spots: the previous swing candle's close → its EQ
  var TSPOT = [
    { k: "C4", tday: "2026-11-11", lo: 4046.26, hi: 4070.67, step: 4 },
    { k: "C5", tday: "2026-11-12", lo: 3975.41, hi: 4017.79, step: 5 }
  ];

  var COLS = [
    { k: "C1", tday: "2026-11-06" }, { k: "C2", tday: "2026-11-09" }, { k: "C3", tday: "2026-11-10" },
    { k: "C4", tday: "2026-11-11" }, { k: "C5", tday: "2026-11-12" }
  ];

  var STEPS = [
    { title: "C1 sets the stage", text: "C1 (Friday 6 Nov, with Sunday's open) closes at 4123.99. Its high is 4134.07. The draw is the 3870.12 low.", until: lastIdx("2026-11-06") },
    { title: "C2 sweeps the high", text: "C2 runs above the C1 high and the 4146.88 swing high to 4148.50. Silver does not take its high: SMT.", until: I.c2High },
    { title: "C2 closes back inside", text: "C2 closes at 4114.83, back inside C1. A Type 1 bearish setup on the C2 closure.", until: lastIdx("2026-11-09") },
    { title: "CISD + SMT", text: "A 1H candle closes at 4087.34, below the 4102.08 CISD. Sweep, CISD and SMT all check out.", until: I.cisd },
    { title: "Delivery from premium", text: "C3 and C4 close lower (✓). Each pullback into the T-spot ends with a continuation CISD.", until: lastIdx("2026-11-11") },
    { title: "Sell-side liquidity taken", text: "C5 takes the 3870.12 low at 3866.19, the 0 of the dealing range: 282 points from the C2 high.", until: I.end }
  ];

  function fmt(v) { return v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  var DOW = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"], MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  function dayLabel(day) { var d = new Date(day + "T12:00:00Z"); return DOW[d.getUTCDay()] + " " + String(d.getUTCDate()).padStart(2, "0") + " " + MON[d.getUTCMonth()]; }
  function stamp(b) { return dayLabel(b.day) + " · " + String(b.h).padStart(2, "0") + ":00 NY"; }

  function mount(root) {
    root.innerHTML =
      '<div class="rp-top"><div class="rp-sym"><b>XAUUSD</b><span>1H · daily swing candles</span></div><span class="rp-time"></span></div>' +
      '<div class="rp-body"><div class="rp-chart"><canvas class="rp-main" aria-label="Gold 1H chart marked by FSM, 27 October to 12 November 2026" role="img"></canvas></div>' +
      '<div class="rp-side"><div class="rp-panel"><p class="rp-cap">DAILY CANDLES</p><canvas class="rp-daily" role="img" aria-label="Daily swing candles 2 to 12 November"></canvas></div>' +
      '<div class="rp-card"><div class="rp-card-h"><span class="rp-num"></span><b class="rp-title"></b></div><p class="rp-text"></p></div></div></div>' +
      '<div class="rp-ctrl"><button type="button" class="rp-play" aria-label="Replay the setup">▶ Replay</button>' +
      '<button type="button" class="rp-prev" aria-label="Previous step">‹</button><ol class="rp-steps"></ol><button type="button" class="rp-next" aria-label="Next step">›</button></div>';

    var main = root.querySelector(".rp-main"), daily = root.querySelector(".rp-daily");
    var steps = root.querySelector(".rp-steps"), playBtn = root.querySelector(".rp-play");
    STEPS.forEach(function (s, i) {
      var li = document.createElement("li"); var b = document.createElement("button");
      b.type = "button"; b.textContent = (i + 1) + "  " + s.title; b.addEventListener("click", function () { stop(); go(i); });
      li.appendChild(b); steps.appendChild(li);
    });

    var state = { step: STEPS.length - 1, cursor: I.end, playing: false, raf: 0, hold: 0 };

    function size(cv) {
      var r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      var ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return { ctx: ctx, w: r.width, h: r.height };
    }
    function pill(ctx, x, y, text, color, opts) {
      opts = opts || {}; ctx.font = opts.font || MONO_B;
      var w = ctx.measureText(text).width + 16, h = 22, ax = opts.align === "right" ? x - w : opts.align === "center" ? x - w / 2 : x;
      if (opts.maxX !== undefined && ax + w > opts.maxX) ax = opts.maxX - w; if (ax < 2) ax = 2;
      ctx.fillStyle = opts.fill || "rgba(11,12,16,0.92)"; ctx.strokeStyle = color; ctx.lineWidth = 1;
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(ax, y - h / 2, w, h, 11); else ctx.rect(ax, y - h / 2, w, h); ctx.fill(); ctx.stroke();
      ctx.fillStyle = opts.textColor || color; ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.fillText(text, ax + 8, y + 1);
    }
    function dot(ctx, x, y, n, color, textColor) {
      ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = "rgba(11,12,16,0.9)"; ctx.stroke();
      ctx.fillStyle = textColor || "#0b0c10"; ctx.font = '700 12px "IBM Plex Mono", monospace'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(n, x, y + 1);
    }
    function mark(ctx, x, y, color) { ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); }
    function hline(ctx, x1, x2, y, color, dash, width) {
      ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width || 1; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(x1, Math.round(y) + 0.5); ctx.lineTo(x2, Math.round(y) + 0.5); ctx.stroke(); ctx.restore();
    }

    function drawMain() {
      var S = size(main), ctx = S.ctx, W = S.w, H = S.h, narrow = W < 560;
      var padL = 8, padR = narrow ? 58 : 70, padT = 44, padB = 28;
      var s0 = narrow ? Math.max(0, I.sslBar - 4) : 0, n = BARS.length - s0, cw = (W - padL - padR) / n;
      var pmax = 4175, pmin = 3835;
      function X(i) { return padL + (i - s0 + 0.5) * cw; }
      function Y(p) { return padT + (pmax - p) / (pmax - pmin) * (H - padT - padB); }
      var cur = state.cursor, st = state.step, xr = W - padR;
      ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);

      ctx.font = MONO; ctx.textBaseline = "middle"; ctx.textAlign = "left";
      for (var p = 3850; p <= 4150; p += 50) { hline(ctx, padL, xr, Y(p), C.grid); ctx.fillStyle = C.dim; ctx.fillText(p.toLocaleString("en-US"), xr + 8, Y(p)); }

      var firstOf = {}, lastOf = {};
      BARS.forEach(function (b, i) { if (firstOf[b.tday] === undefined) firstOf[b.tday] = i; lastOf[b.tday] = i; });

      // C columns
      COLS.forEach(function (c, k) {
        var a = firstOf[c.tday]; if (a === undefined || a > cur) return;
        var b = Math.min(lastOf[c.tday], cur), x1 = padL + (a - s0) * cw, x2 = padL + (b - s0 + 1) * cw;
        ctx.fillStyle = k === 1 ? C.colOn : C.col; ctx.fillRect(x1, padT - 30, x2 - x1, H - padT - padB + 30);
        var done = (k === 2 && st >= 4) || (k === 3 && st >= 5);
        ctx.font = narrow ? '600 11px "IBM Plex Mono", monospace' : '600 13px "IBM Plex Mono", monospace';
        ctx.textAlign = "center"; ctx.fillStyle = k === 1 ? C.amber : C.fg; ctx.fillText(c.k + (done && x2 - x1 > 44 ? " ✓" : ""), (x1 + x2) / 2, padT - 16);
      });

      // swing-candle separators + day labels
      ctx.font = MONO; ctx.textAlign = "left"; var every = Math.max(1, Math.ceil((narrow ? 64 : 92) / (cw * 23))), dn = 0;
      Object.keys(firstOf).forEach(function (tday) {
        var i = firstOf[tday]; if (i < s0) return;
        ctx.fillStyle = C.sep; ctx.fillRect(Math.round(padL + (i - s0) * cw), padT, 1, H - padT - padB);
        if (dn++ % every === 0) { ctx.fillStyle = C.dim; ctx.fillText(narrow ? dayLabel(tday).slice(4) : dayLabel(tday), padL + (i - s0) * cw + 3, H - 12); }
      });

      // dealing range: 100 = C2 high, 0 = the 30 Oct low
      if (st >= 3) {
        var lo = L.ssl, hi = L.c2High, x0 = X(I.c2High);
        [[1, "100 DRT"], [0.75, "75 DRT"], [0.5, "50 · EQ " + fmt(lo + (hi - lo) / 2)], [0.25, "25 DRT"], [0, "0 DRT"]].forEach(function (r) {
          var y = Y(lo + (hi - lo) * r[0]);
          hline(ctx, x0, xr, y, "rgba(76,141,255," + (r[0] === 0.5 ? 0.75 : 0.4) + ")", r[0] === 0.5 ? [] : [5, 5]);
          if (!narrow || r[0] === 0.5) { ctx.font = MONO; ctx.fillStyle = C.blue; ctx.textAlign = "right"; ctx.fillText(r[1], xr - 4, y - 8); }
        });
        ctx.fillStyle = "rgba(239,83,80,0.05)"; ctx.fillRect(x0, Y(hi), xr - x0, Y(lo + (hi - lo) / 2) - Y(hi));
      }

      // T-spot boxes
      TSPOT.forEach(function (t) {
        var a = firstOf[t.tday]; if (st < t.step || a === undefined || a > cur) return;
        var x1 = padL + (a - s0) * cw, x2 = padL + (lastOf[t.tday] - s0 + 1) * cw;
        ctx.fillStyle = "rgba(154,161,173,0.16)"; ctx.fillRect(x1, Y(t.hi), x2 - x1, Y(t.lo) - Y(t.hi));
        if (!narrow) { ctx.font = '600 10px "IBM Plex Mono", monospace'; ctx.fillStyle = "#9aa1ad"; ctx.textAlign = "left"; ctx.fillText("T-SPOT", x1 + 4, Y(t.lo) - 8); }
      });

      // week open
      if (cur >= I.wo) {
        hline(ctx, X(I.wo), Math.min(X(I.wo + 60), xr), Y(L.wo), C.purple, [], 1.5);
        if (!narrow) { ctx.font = '600 10px "IBM Plex Mono", monospace'; ctx.fillStyle = C.purple; ctx.textAlign = "left"; ctx.fillText("W.O", Math.min(X(I.wo + 60), xr - 24) + 4, Y(L.wo) - 8); }
      }

      // liquidity
      var bslEnd = cur >= I.c2High ? X(I.c2High) : xr;
      hline(ctx, X(I.oldHigh), bslEnd, Y(L.oldHigh), "rgba(240,180,41,0.6)", [3, 4]);
      hline(ctx, X(I.sslBar), st >= 5 ? X(I.end) : xr, Y(L.ssl), "rgba(46,204,143,0.6)", [3, 4]);
      if (st < 5) pill(ctx, X(I.sslBar) + 40, Y(L.ssl) + 22, "SSL " + fmt(L.ssl) + " · DRAW", C.green, { font: MONO });

      // candles
      for (var i = s0; i <= cur; i++) {
        var b = BARS[i], up = b.c >= b.o, x = X(i), col = up ? C.bull : C.bear;
        ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(Math.round(x) + 0.5, Y(b.hi)); ctx.lineTo(Math.round(x) + 0.5, Y(b.lo)); ctx.stroke();
        var y1 = Y(Math.max(b.o, b.c)), y2 = Y(Math.min(b.o, b.c)); ctx.fillStyle = col;
        ctx.fillRect(x - Math.max(cw * 0.32, 0.6), y1, Math.max(cw * 0.64, 1.2), Math.max(y2 - y1, 1));
      }

      // valid swings
      if (I.smtHigh >= s0) mark(ctx, X(I.smtHigh), Y(4082.65) - 16, C.bear);
      mark(ctx, X(I.sslBar), Y(L.ssl) + 14, C.green);

      // CISD lines
      if (st >= 3 && cur >= I.cisd) {
        hline(ctx, X(I.runStart), X(I.cisd) + cw * 10, Y(L.cisd), C.bear, [], 2);
        pill(ctx, X(I.cisd) + cw * 11, Y(L.cisd), "CISD " + fmt(L.cisd), C.bear, { maxX: xr - 4, font: narrow ? MONO : MONO_B });
      }
      CONT.forEach(function (c) {
        if (st < c.step || cur < c.b) return;
        hline(ctx, X(c.a), X(c.b) + cw * 8, Y(c.lvl), C.bear, [], 1.5);
      });

      // SMT + sweep
      if (st >= 1 && cur >= I.c2High) {
        var sx = I.smtHigh >= s0 ? X(I.smtHigh) : padL;
        ctx.save(); ctx.strokeStyle = C.smt; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx, Y(L.smtHigh)); ctx.lineTo(X(I.c2High), Y(L.c2High)); ctx.stroke(); ctx.restore();
        var mx = (sx + X(I.c2High)) / 2, my = (Y(L.smtHigh) + Y(L.c2High)) / 2;
        pill(ctx, mx, my - 18, narrow ? "SMT · SILVER" : "SMT · SILVER FAILS TO CONFIRM", C.smt, { align: "center", font: narrow ? MONO : MONO_B });
        dot(ctx, X(I.c2High), Y(L.c2High) - 22, "2", C.amber);
        if (!narrow) pill(ctx, X(I.c2High) - 18, Y(L.c2High) - 22, "SWEEP · " + fmt(L.c2High), C.amber, { align: "right" });
      } else {
        pill(ctx, X(I.oldHigh) + 10, Y(L.oldHigh) - 18, "BSL " + fmt(L.oldHigh), C.amber, { font: MONO });
      }
      if (st >= 2 && cur >= lastIdx("2026-11-09")) dot(ctx, X(lastIdx("2026-11-09")) + 4, Y(L.c2Close) + 28, "3", C.fg);
      if (st >= 3 && cur >= I.cisd) dot(ctx, X(I.cisd) - 10, Y(L.cisdClose) + 26, "4", C.bear, "#fff");
      if (st >= 4 && cur >= CONT[0].b) dot(ctx, X(CONT[0].b) - 8, Y(4051.97) + 24, "5", C.blue, "#fff");
      if (st >= 5) {
        dot(ctx, X(I.end) + 2, Y(L.sslTaken) + 26, "6", C.green);
        pill(ctx, X(I.end) - 18, Y(L.sslTaken) + 26, "SSL TAKEN", C.green, { align: "right", fill: "rgba(46,204,143,0.16)" });
      }

      // last price
      var lb = BARS[cur], ly = Y(lb.c), up2 = lb.c >= lb.o;
      hline(ctx, X(cur), xr, ly, up2 ? "rgba(38,166,154,0.5)" : "rgba(239,83,80,0.5)", [2, 3]);
      ctx.fillStyle = up2 ? C.bull : C.bear; ctx.fillRect(xr + 2, ly - 10, padR - 4, 20);
      ctx.fillStyle = "#fff"; ctx.font = '600 11px "IBM Plex Mono", monospace'; ctx.textAlign = "left"; ctx.fillText(fmt(lb.c), xr + 5, ly + 1);
      root.querySelector(".rp-time").textContent = stamp(lb);
    }

    function drawDaily() {
      var S = size(daily), ctx = S.ctx, W = S.w, H = S.h, cur = state.cursor;
      ctx.clearRect(0, 0, W, H);
      var map = {};
      for (var i = 0; i <= cur; i++) {
        var b = BARS[i]; if (b.tday < "2026-11-02") continue;
        if (!map[b.tday]) map[b.tday] = { o: b.o, hi: b.hi, lo: b.lo, c: b.c };
        var d = map[b.tday]; d.hi = Math.max(d.hi, b.hi); d.lo = Math.min(d.lo, b.lo); d.c = b.c;
      }
      var all = ["2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06", "2026-11-09", "2026-11-10", "2026-11-11", "2026-11-12"];
      var pmax = 4175, pmin = 3835, top = 30, bot = 26, slot = W / all.length;
      function Y(p) { return top + (pmax - p) / (pmax - pmin) * (H - top - bot); }
      var c1 = map["2026-11-06"];
      if (c1) hline(ctx, slot * 4.5, W, Y(c1.hi), "rgba(240,180,41,0.55)", [3, 3]);
      all.forEach(function (day, k) {
        var x = slot * (k + 0.5); ctx.fillStyle = C.dim; ctx.font = MONO; ctx.textAlign = "center"; ctx.fillText(String(+day.slice(8)), x, H - 8);
        var d = map[day]; if (!d) return; var up = d.c >= d.o, col = up ? C.bull : C.bear, bw = Math.min(slot * 0.56, 22);
        ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(Math.round(x) + 0.5, Y(d.hi)); ctx.lineTo(Math.round(x) + 0.5, Y(d.lo)); ctx.stroke();
        ctx.fillStyle = col; var y1 = Y(Math.max(d.o, d.c)), y2 = Y(Math.min(d.o, d.c)); ctx.fillRect(x - bw / 2, y1, bw, Math.max(y2 - y1, 2));
        var ci = k - 4;
        if (ci >= 0 && ci <= 4) pill(ctx, x, Y(d.hi) - 14, "C" + (ci + 1), ci === 1 ? C.amber : "#9aa1ad", { align: "center", font: '600 10px "IBM Plex Mono", monospace', textColor: ci === 1 ? C.amber : C.fg });
      });
    }

    function drawCard() {
      var s = STEPS[state.step];
      root.querySelector(".rp-num").textContent = state.step + 1;
      root.querySelector(".rp-title").textContent = s.title;
      root.querySelector(".rp-text").textContent = s.text;
      steps.querySelectorAll("button").forEach(function (b, i) { b.setAttribute("aria-current", i === state.step ? "step" : "false"); b.classList.toggle("on", i <= state.step); });
      playBtn.textContent = state.playing ? "❚❚ Pause" : (state.step === STEPS.length - 1 && state.cursor === I.end ? "▶ Replay" : "▶ Play");
    }
    function render() { drawMain(); drawDaily(); drawCard(); }
    function go(i) { state.step = i; state.cursor = STEPS[i].until; render(); }
    function stop() { state.playing = false; cancelAnimationFrame(state.raf); clearTimeout(state.hold); drawCard(); }
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function play() {
      state.playing = true;
      if (state.step === STEPS.length - 1 && state.cursor === I.end) { state.step = 0; state.cursor = Math.max(0, STEPS[0].until - 60); }
      tick();
    }
    function tick() {
      if (!state.playing) return;
      var target = STEPS[state.step].until;
      if (reduce) state.cursor = target;
      if (state.cursor < target) {
        state.cursor = Math.min(target, state.cursor + 1); render();
        state.raf = requestAnimationFrame(function () { state.hold = setTimeout(tick, 28); });
      } else {
        render();
        state.hold = setTimeout(function () {
          if (state.step < STEPS.length - 1) { state.step++; tick(); } else { state.playing = false; drawCard(); }
        }, 2600);
      }
    }
    playBtn.addEventListener("click", function () { if (state.playing) stop(); else play(); });
    root.querySelector(".rp-prev").addEventListener("click", function () { stop(); go(Math.max(0, state.step - 1)); });
    root.querySelector(".rp-next").addEventListener("click", function () { stop(); go(Math.min(STEPS.length - 1, state.step + 1)); });

    new ResizeObserver(function () { render(); }).observe(root);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
    render();
  }

  function init() { document.querySelectorAll("[data-fsm-replay]").forEach(mount); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
