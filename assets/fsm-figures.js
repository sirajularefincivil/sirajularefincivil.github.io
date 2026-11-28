/* Static FSM feature figures drawn from real XAUUSD 1H data (window.FSM_XAU_FIG, New York time).
   <canvas data-fsm-fig="projections"> : the setup CISD and its projections (-1, -2, -2.5, -4, -4.5; FSM v6.53 defaults)
   <canvas data-fsm-fig="trueday">     : broker daily candles vs FSM true-day candles for the same week */
(function () {
  "use strict";
  var RAW = window.FSM_XAU_FIG || [];
  function shiftDay(day, n) { var d = new Date(day + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  var BARS = RAW.map(function (r) {
    var p = r[0].split("T"), h = +p[1], dow = new Date(p[0] + "T12:00:00Z").getUTCDay();
    // broker server day: NY + 7h
    var bday = h + 7 >= 24 ? shiftDay(p[0], 1) : p[0];
    return { t: r[0], day: p[0], h: h, tday: dow === 0 ? shiftDay(p[0], -2) : p[0], bday: bday, o: r[1], hi: r[2], lo: r[3], c: r[4] };
  });
  function idx(t) { for (var i = 0; i < BARS.length; i++) if (BARS[i].t === t) return i; return -1; }
  var C = { bg: "#0b0c10", grid: "#171a21", sep: "#1f232c", dim: "#5d6470", fg: "#e8e9ec", muted: "#9aa1ad", bull: "#26a69a", bear: "#ef5350", amber: "#f0b429", blue: "#4c8dff", proj: "#8b7cf6" };
  var MONO = '500 11px "IBM Plex Mono", Menlo, monospace', MONO_B = '600 12px "IBM Plex Mono", Menlo, monospace';
  function fmt(v) { return v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function size(cv) {
    var r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    var ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return { ctx: ctx, w: r.width, h: r.height };
  }
  function hline(ctx, x1, x2, y, color, dash, width) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width || 1; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(x1, Math.round(y) + 0.5); ctx.lineTo(x2, Math.round(y) + 0.5); ctx.stroke(); ctx.restore();
  }
  function candle(ctx, x, w, Y, b) {
    var col = b.c >= b.o ? C.bull : C.bear; ctx.strokeStyle = col; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(Math.round(x) + 0.5, Y(b.hi)); ctx.lineTo(Math.round(x) + 0.5, Y(b.lo)); ctx.stroke();
    var y1 = Y(Math.max(b.o, b.c)), y2 = Y(Math.min(b.o, b.c)); ctx.fillStyle = col; ctx.fillRect(x - w / 2, y1, w, Math.max(y2 - y1, 1));
  }
  function label(ctx, x, y, text, color, align, font) { ctx.font = font || MONO; ctx.fillStyle = color; ctx.textAlign = align || "left"; ctx.textBaseline = "middle"; ctx.fillText(text, x, y); }

  function projections(cv) {
    var S = size(cv), ctx = S.ctx, W = S.w, H = S.h, narrow = W < 560;
    var a = idx("2026-11-09T00"), z = idx("2026-11-12T16"); if (a < 0 || z < 0) return;
    var padL = 8, padR = narrow ? 64 : 120, padT = 20, padB = 28, n = z - a + 1, cw = (W - padL - padR) / n;
    var pmax = 4165, pmin = 3835;
    function X(i) { return padL + (i - a + 0.5) * cw; }
    function Y(p) { return padT + (pmax - p) / (pmax - pmin) * (H - padT - padB); }
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    for (var p = 3850; p <= 4150; p += 50) { hline(ctx, padL, W - padR, Y(p), C.grid); label(ctx, W - padR + 8, Y(p), p.toLocaleString("en-US"), C.dim); }
    var prev = null;
    for (var i = a; i <= z; i++) { if (BARS[i].tday !== prev) { ctx.fillStyle = C.sep; ctx.fillRect(Math.round(padL + (i - a) * cw), padT, 1, H - padT - padB); prev = BARS[i].tday; var d = new Date(prev + "T12:00:00Z"); label(ctx, padL + (i - a) * cw + 4, H - 12, ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"][d.getUTCDay()] + " " + d.getUTCDate() + " NOV", C.dim); } }
    var ext = 4148.50, legEnd = 4100.47, step = ext - legEnd, cisdA = idx("2026-11-09T13"), cisdB = idx("2026-11-10T04");
    // the leg
    ctx.fillStyle = "rgba(139,124,246,0.10)"; ctx.fillRect(X(cisdA) - cw, Y(ext), cw * 4, Y(legEnd) - Y(ext));
    label(ctx, X(cisdA) - cw * 1.5, Y(ext) - 10, "LEG 48.03", C.proj, "left", '600 10px "IBM Plex Mono", monospace');
    [1, 2, 2.5, 4, 4.5].forEach(function (m) {
      var y = Y(legEnd - step * m);
      hline(ctx, X(cisdA), W - padR, y, "rgba(139,124,246,0.75)", [6, 4]);
      label(ctx, W - padR - 4, y - 8, "-" + m + (narrow ? "" : "  " + fmt(legEnd - step * m)), C.proj, "right");
    });
    for (i = a; i <= z; i++) candle(ctx, X(i), Math.max(cw * 0.64, 1.2), Y, BARS[i]);
    hline(ctx, X(cisdA), X(cisdB) + cw * 6, Y(4102.08), C.bear, [], 2);
    label(ctx, X(cisdB) + cw * 7, Y(4102.08), "CISD " + fmt(4102.08), C.bear, "left", MONO_B);
    var lo = idx("2026-11-12T10");
    label(ctx, X(lo) - 8, Y(3852.43) + 8, "reached -5.2", C.amber, "right", MONO_B);
    ctx.beginPath(); ctx.arc(X(lo), Y(3852.43) + 8, 3, 0, Math.PI * 2); ctx.fillStyle = C.amber; ctx.fill();
  }

  function trueday(cv) {
    var S = size(cv), ctx = S.ctx, W = S.w, H = S.h, narrow = W < 560;
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    function agg(key) {
      var m = {}, order = [];
      BARS.forEach(function (b) {
        var k = b[key]; if (k < "2026-11-04" || k > "2026-11-12") return;
        if (!m[k]) { m[k] = { k: k, o: b.o, hi: b.hi, lo: b.lo, c: b.c, n: 0 }; order.push(k); }
        var d = m[k]; d.hi = Math.max(d.hi, b.hi); d.lo = Math.min(d.lo, b.lo); d.c = b.c; d.n++;
      });
      return order.map(function (k) { return m[k]; });
    }
    var sets = [{ t: "BROKER CANDLES · 17:00 NY", s: agg("bday") }, { t: "FSM TRUE-DAY CANDLES · 00:00 NY", s: agg("tday") }];
    var pmax = 4165, pmin = 3840, top = 40, bot = 30, half = narrow ? W : W / 2;
    sets.forEach(function (set, k) {
      var ox = narrow ? 0 : k * half, oy = narrow ? k * (H / 2) : 0, hh = narrow ? H / 2 : H;
      function Y(p) { return oy + top + (pmax - p) / (pmax - pmin) * (hh - top - bot); }
      if (k === 1) { ctx.fillStyle = C.sep; if (narrow) ctx.fillRect(0, oy, W, 1); else ctx.fillRect(ox, 0, 1, H); }
      label(ctx, ox + 16, oy + 18, set.t, k ? C.bull : C.muted, "left", '600 11px "IBM Plex Mono", monospace');
      var slot = (half - 32) / set.s.length;
      set.s.forEach(function (d, i) {
        var x = ox + 16 + slot * (i + 0.5);
        candle(ctx, x, Math.min(slot * 0.5, 26), Y, d);
        label(ctx, x, oy + hh - 12, String(+d.k.slice(8)), C.dim, "center");
        if (k === 1 && (d.k === "2026-11-06" || d.k === "2026-11-09")) label(ctx, x, Y(d.hi) - 12, d.k === "2026-11-06" ? "C1" : "C2", d.k === "2026-11-09" ? C.amber : C.fg, "center", MONO_B);
      });
      var c1 = set.s.filter(function (d) { return d.k === "2026-11-06"; })[0];
      if (c1 && k === 1) hline(ctx, ox + 16 + slot * 4, ox + half - 12, Y(c1.hi), "rgba(240,180,41,0.55)", [3, 3]);
    });
  }

  var FIG = { projections: projections, trueday: trueday };
  function init() {
    document.querySelectorAll("canvas[data-fsm-fig]").forEach(function (cv) {
      var f = FIG[cv.getAttribute("data-fsm-fig")]; if (!f) return;
      var draw = function () { f(cv); };
      new ResizeObserver(draw).observe(cv);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
      draw();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
