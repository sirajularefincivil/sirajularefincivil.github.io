/* RSCM home-page replay: a real bearish gold setup (C2 Mon 9 Nov 2026), drawn bar by bar from
   window.RSCM_REPLAY (exported by tools/hero_data.py from the indicator's Python port). No libraries. */
(function () {
  var D = window.RSCM_REPLAY, root = document.getElementById("replay");
  if (!D || !root) return;
  var cv = root.querySelector("canvas"), ctx = cv.getContext("2d");
  var capEl = root.querySelector(".rp-cap"), stepEl = root.querySelector(".rp-step"), tblEl = root.querySelector(".rp-status");
  var btnPlay = root.querySelector(".rp-play"), btnRe = root.querySelector(".rp-restart"), barEl = root.querySelector(".rp-progress i");
  var clockEl = root.querySelector(".rp-clock");
  var K = { bg: "#0e0e16", grid: "#171a23", text: "#e8e9ec", muted: "#8b919e", faint: "#4a4f5c", up: "#26a69a", dn: "#d1d4dc",
    wick: "#787b86", bear: "#ff6b6b", cisd: "#ff5252", liq: "#ffd54f", smt: "#ffb74d", drt: "#6f7482", vhi: "#ef5350", vlo: "#26a69a",
    zone: "rgba(149,152,161,.13)", proj: "#5d6372", poi: "#ef5350" };
  var MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace', SANS = 'Inter, system-ui, sans-serif';
  var N = D.bars.length, START = 150, END = N - 1, Y0 = 3838, Y1 = 4172;
  var cand = {}; D.candles.forEach(function (c) { cand[c.label || c.n] = c; });
  var byN = D.candles;
  // C4 wick zone first tap (the status table ticks "Wick zone" there)
  var tz = D.tspots.filter(function (t) { return t.n === 207; })[0], tapBar = END;
  if (tz) for (var i = tz.b0; i <= tz.b1; i++) { if (D.bars[i][1] >= Math.min(tz.eq, tz.close)) { tapBar = i; break; } }
  var C1 = cand.C1, C2 = cand.C2, C3 = cand.C3, C4 = cand.C4, C5 = cand.C5;
  function f2(v) { return v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  var EV = [
    { at: C1.b1, t: "C1 (Fri 6 Nov) closes. Its high, " + f2(D.c1h) + ", is the liquidity to watch." },
    { at: D.take, t: "C2 sweeps the C1 high and trades into the old swing high: the HTF POI." },
    { at: D.c2hb, t: "Gold takes its 28 Oct high, silver does not. That disagreement is SMT." },
    { at: D.c2end, t: "C2 closes back inside C1 at " + f2(D.c2close) + ". Manipulation done." },
    { at: D.cisd.bar, t: "Close below the CISD at " + f2(D.cisd.level) + ". The bearish setup is valid." },
    { at: C3.b1, t: "C3 ✓ closes lower: Type 1. Pullbacks end with continuation CISDs." },
    { at: tapBar, t: "Price pulls back into C4's wick zone, then continues." },
    { at: D.maxhit, t: "Max expansion: price reaches the −4.5 projection of the leg." },
    { at: END, t: "C5 ✓ closes. The move reached −5.2 of the leg before the setup ended." }
  ];
  var evAt = {}; EV.forEach(function (e, k) { e.k = k; evAt[e.at] = e; });

  var W = 0, H = 0, dpr = 1, chartR = 0, panelL = 0, axisL = 0, compact = false;
  function size() {
    var w = Math.round(cv.getBoundingClientRect().width) || 600;
    compact = w < 640;
    W = w; H = Math.round(compact ? w * 0.82 : Math.max(340, Math.min(560, w * 0.5)));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    axisL = W - (compact ? 46 : 64);
    chartR = Math.round(axisL * (compact ? 0.66 : 0.70));
    panelL = chartR + (compact ? 10 : 24);
  }
  var padT = 30, padB = 26;
  function y(p) { return padT + (Y1 - p) / (Y1 - Y0) * (H - padT - padB); }
  function x(i) { return 8 + (i + 0.5) * (chartR - 16) / N; }
  function bw() { return Math.max(1, (chartR - 16) / N * 0.64); }

  function line(x0, y0, x1, y1, col, w, dash) {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w || 1; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore();
  }
  function txt(s, X, Y, col, sz, al, wt, font) {
    ctx.fillStyle = col; ctx.font = (wt || 600) + " " + sz + "px " + (font || SANS); ctx.textAlign = al || "left"; ctx.textBaseline = "middle"; ctx.fillText(s, X, Y);
  }
  function candle(X, o, h, l, c, w, a) {
    ctx.globalAlpha = a || 1;
    line(X, y(h), X, y(l), K.wick, 1);
    var col = c >= o ? K.up : K.dn, t = y(Math.max(o, c)), b = y(Math.min(o, c));
    ctx.fillStyle = col; ctx.fillRect(X - w / 2, t, w, Math.max(1, b - t));
    ctx.globalAlpha = 1;
  }

  function draw(cur) {
    ctx.fillStyle = K.bg; ctx.fillRect(0, 0, W, H);
    var fs = compact ? 9 : 11;
    // grid + price axis
    for (var p = 3850; p <= 4150; p += 50) {
      line(0, y(p), axisL, y(p), K.grid, 1);
      txt(p.toLocaleString("en-US"), axisL + 6, y(p), K.muted, fs, "left", 500, MONO);
    }
    // dealing range (DRT)
    var R = D.range, lv = [[100, R.high], [75, R.low + (R.high - R.low) * .75], [50, (R.high + R.low) / 2], [25, R.low + (R.high - R.low) * .25], [0, R.low]];
    lv.forEach(function (q) {
      line(8, y(q[1]), chartR, y(q[1]), K.drt, 1, [1.5, 3]);
      line(panelL, y(q[1]), axisL - 6, y(q[1]), K.drt, 1, [1.5, 3]);
      if (!compact) txt(q[0] + " DRT", 12, y(q[1]) - 7, K.faint, 9.5, "left", 600, MONO);
    });
    // swing-candle separators
    byN.forEach(function (c) { if (c.n >= 202 && cur >= c.b0) line(x(c.b0) - 2, padT - 6, x(c.b0) - 2, H - padB + 4, "#2a2e39", 1, [1.5, 3]); });
    // wick zones (after the setup is valid)
    if (cur >= D.cisd.bar) D.tspots.forEach(function (t) {
      if (cur < t.b0) return;
      var e = Math.min(cur, t.b1);
      ctx.fillStyle = K.zone; ctx.fillRect(x(t.b0) - 2, y(Math.max(t.eq, t.close)), x(e) - x(t.b0) + 4, y(Math.min(t.eq, t.close)) - y(Math.max(t.eq, t.close)));
    });
    // projections
    if (cur >= D.cisd.bar) Object.keys(D.proj).forEach(function (k) {
      var v = D.proj[k]; line(x(D.cisd.bar), y(v), chartR, y(v), K.proj, 1, [4, 4]);
      txt("−" + k, chartR - 2, y(v) - 7, K.muted, fs - 1, "right", 600, MONO);
    });
    // valid swings
    D.valid.forEach(function (v) {
      if (cur < v.at) return;
      ctx.fillStyle = v.kind === "high" ? K.vhi : K.vlo; ctx.beginPath();
      ctx.arc(x(v.bar), y(v.price) + (v.kind === "high" ? -12 : 12), compact ? 2.5 : 3.5, 0, 7); ctx.fill();
    });
    // SMT line
    if (cur >= D.c2hb) {
      line(x(D.smt.from), y(D.smt.price), x(D.smt.to), y(D.c2h), K.smt, 1.4);
      if (!compact) txt(D.smt.pair, (x(D.smt.from) + x(D.smt.to)) / 2, y((D.smt.price + D.c2h) / 2) + 12, K.smt, 9.5, "center", 700, MONO);
    }
    // HTF POI
    if (cur >= D.take) {
      line(x(D.poi.bar), y(D.poi.price), x(D.c2hb + 6), y(D.poi.price), K.poi, 1.2, [5, 3]);
      if (!compact) txt("HTF POI · swing high", x(D.poi.bar), y(D.poi.price) - 9, K.poi, 10, "left", 600, SANS);
      line(x(D.c1hb), y(D.c1h), x(D.take), y(D.c1h), K.liq, 1.5);
    }
    // candles
    var w = bw();
    for (var i = 0; i <= cur; i++) { var b = D.bars[i]; candle(x(i), b[0], b[1], b[2], b[3], w); }
    // CISD + continuations
    if (cur >= D.cisd.bar) {
      line(x(D.cisd.start), y(D.cisd.level), x(D.cisd.bar + 10), y(D.cisd.level), K.cisd, 2.2);
      txt("CISD", x(D.cisd.bar + 10) + 4, y(D.cisd.level), K.cisd, fs, "left", 700, SANS);
    }
    D.conts.forEach(function (c) { if (cur >= c.bar) line(x(c.start), y(c.level), x(c.bar + 6), y(c.level), K.cisd, 1.4); });
    // C numbers on the chart
    ["C1", "C2", "C3", "C4", "C5"].forEach(function (L) {
      var c = cand[L]; if (!c || cur < c.b0) return;
      if ((L === "C1" || L === "C2") && cur < c.b1) return;
      var hi = -1e9, hb = c.b0; for (var j = c.b0; j <= Math.min(cur, c.b1); j++) if (D.bars[j][1] > hi) { hi = D.bars[j][1]; hb = j; }
      txt(L + (c.ok && cur >= c.b1 ? " ✓" : ""), x(hb), y(hi) - 13, K.bear, compact ? 10 : 12.5, "center", 700, SANS);
    });
    // HTF panel (D1)
    var shown = byN.filter(function (c) { return cur >= c.b0; });
    var slot = (axisL - 10 - panelL) / 10, cw = Math.max(3, slot * 0.6);
    txt("D1", (panelL + axisL) / 2, 12, K.muted, fs, "center", 700, MONO);
    shown.forEach(function (c, k) {
      var e = Math.min(cur, c.b1), o = D.bars[c.b0][0], h = -1e9, l = 1e9, cl = D.bars[e][3];
      for (var j = c.b0; j <= e; j++) { h = Math.max(h, D.bars[j][1]); l = Math.min(l, D.bars[j][2]); }
      var X = panelL + slot * (k + 0.5);
      candle(X, o, h, l, cl, cw, cur < c.b1 ? 0.8 : 1);
      if (!compact) txt(c.date, X, y(l) + 11, K.faint, 8.5, "center", 500, MONO);
      if (c.label && (cur >= c.b1 || c.label !== "C1" && c.label !== "C2")) txt(c.label, X, y(h) - 10, K.bear, compact ? 9 : 11, "center", 700, SANS);
    });
    // live price tag
    var last = D.bars[cur][3], col = last >= D.bars[cur][0] ? K.up : "#ef5350";
    ctx.fillStyle = col; ctx.fillRect(axisL, y(last) - 9, W - axisL, 18);
    txt(f2(last), axisL + 4, y(last), "#0e0e16", fs, "left", 700, MONO);
    line(x(cur), y(last), axisL, y(last), col, 1, [2, 3]);
  }

  function status(cur) {
    var valid = cur >= D.cisd.bar, reached = 0;
    if (valid) { var lo = 1e9; for (var i = D.cisd.bar; i <= cur; i++) lo = Math.min(lo, D.bars[i][2]); reached = Math.max(0, (D.base - lo) / D.leg); }
    var labels = ["C1", "C2", "C3", "C4", "C5", "C6"], tr = [];
    for (var k = 0; k < labels.length; k++) {
      var c = cand[labels[k]];
      if (!c) { if (cur >= C5.b1) { tr.push("C6 ○"); } break; }
      if (cur > c.b1 || cur === c.b1 && cur === END) tr.push(labels[k] + (c.ok ? " ✓" : " •"));
      else if (cur >= c.b0) { tr.push(labels[k] + " ◐ now"); tr.push((labels[k + 1] || "") + " ○"); break; }
    }
    if (cur === END) tr.push("C6 ○");
    var chk = function (ok, extra) { return ok ? '<b class="ok">✓' + (extra ? " " + extra : "") + "</b>" : '<b class="no">○</b>'; };
    var rules = [["POI", cur >= D.take, "Swing high"], ["Sweep", cur >= D.take], ["CISD", valid], ["SMT", cur >= D.c2hb, "SILVER"],
      ["Wick zone", cur >= tapBar], ["EQ", cur >= C3.b1, "held"]];
    var score = rules.filter(function (r) { return r[1]; }).length;
    var chips = rules.map(function (r) { return "<span>" + r[0] + " " + chk(r[1], r[2]) + "</span>"; }).join("") +
      '<span>IFVG <b class="no">○ none</b></span><span>Score <b>' + score + " / 7</b></span>";
    tblEl.innerHTML = '<div class="row hdr"><span>◆ RSCM</span><span>D1 → 60 · 00:00 NY</span></div>' +
      (valid ? '<div class="row bias"><span>▼ BEARISH</span><span>Type 1 · C2 closure · reached −' + reached.toFixed(1) + "</span></div>"
             : '<div class="row hdr"><span>◆ NEUTRAL</span><span>' + (cur >= D.take ? "C2 forming" : "watching") + "</span></div>") +
      '<div class="row"><span>' + tr.join("  ") + "</span></div>" + '<div class="chips">' + chips + "</div>";
  }

  var cur = START, playing = true, lastT = 0, acc = 0, hold = 0, lastEv = null, visible = true;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var STEP = 75, PAUSE = 1700, ENDHOLD = 5000;
  function caption(cur) {
    var e = null; EV.forEach(function (v) { if (cur >= v.at) e = v; });
    if (e !== lastEv) {
      lastEv = e;
      capEl.textContent = e ? e.t : "Replay of a real setup: gold, 1H, with daily swing candles. Watch C1, C2 and the CISD.";
      stepEl.textContent = e ? (e.k + 1) + " / " + EV.length : "▶";
      capEl.parentNode.classList.remove("flash"); void capEl.offsetWidth; capEl.parentNode.classList.add("flash");
    }
  }
  function render() {
    draw(cur); status(cur); caption(cur);
    barEl.style.width = ((cur - START) / (END - START) * 100).toFixed(1) + "%";
    clockEl.textContent = D.bars[cur][4] + " NY";
  }
  function tick(t) {
    if (!lastT) lastT = t;
    var dt = Math.min(100, t - lastT); lastT = t;
    if (playing && visible) {
      if (hold > 0) hold -= dt;
      else {
        acc += dt;
        while (acc >= STEP && hold <= 0) {
          acc -= STEP;
          if (cur < END) { cur++; if (evAt[cur]) { hold = cur === END ? ENDHOLD : PAUSE; acc = 0; } render(); }
          else { cur = START; lastEv = null; render(); hold = 600; }
        }
      }
    }
    requestAnimationFrame(tick);
  }
  function setPlay(p) { playing = p; btnPlay.textContent = p ? "❚❚ Pause" : "▶ Play"; btnPlay.setAttribute("aria-pressed", p ? "false" : "true"); }
  btnPlay.addEventListener("click", function () { if (!playing && cur >= END) { cur = START; lastEv = null; } setPlay(!playing); render(); });
  btnRe.addEventListener("click", function () { cur = START; hold = 400; acc = 0; lastEv = null; setPlay(true); render(); });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(root);
  window.addEventListener("resize", function () { size(); render(); });
  function boot() {
    size();
    if (reduce) { cur = END; setPlay(false); } else setPlay(true);
    render(); requestAnimationFrame(tick);
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(boot, boot);
})();
