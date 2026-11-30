/*
 * Warp Carousel (vanilla JS port) for Omkar Kharade & Co.
 * Original React component: "Warp Carousel" by Louis Studios.
 * Usage: <div data-warp-carousel></div>  +  <script src="warp-carousel.js" defer></script>
 */
(function () {
  "use strict";

  var DEFAULT_FONT = '"DM Sans", "Inter", system-ui, -apple-system, "Segoe UI", Arial, sans-serif';

  /* ---- Cards: edit titles / values / footers here ---- */
  var CARDS = [
    {
      title: "Direct\nTax",
      value: "ITR",
      footer: "Income-tax Act & Rules",
      detail: "ring",
      numeral: ["#3ad2ff", "#8cf6ff"],
      accent: "#7fe8ff",
      glow: "#12b0e8",
      mesh: ["#022852", "#031e3f", "#031934", "#021831", "#021b36", "#022246", "#022345", "#020e1e", "#01040f", "#000416", "#020b31", "#021c57", "#01172f", "#01010c", "#03001d", "#0a0f4c", "#112383", "#0b36af", "#021142", "#050b47", "#0c2e8f", "#165bd4", "#1675fd", "#167bff", "#03288e", "#0438af", "#0d66e7", "#107eec", "#30afff", "#71dcff", "#0356e8", "#0259ec", "#0945b0", "#001a49", "#3f7c9d", "#d4ffff", "#0365ff", "#0256ea", "#052a87", "#00001f", "#1f4c7b", "#9ee7ff"]
    },
    {
      title: "GST &\nIndirect Tax",
      value: "GST",
      footer: "Registration & returns",
      detail: "wave",
      numeral: ["#e2a6ff", "#fff6ff"],
      accent: "#d9a8ff",
      glow: "#62bce8",
      mesh: ["#4c2d5f", "#3b2245", "#3e285b", "#33204f", "#381844", "#572571", "#644096", "#4f3688", "#8358f6", "#8d54f3", "#5e20ac", "#6e24b7", "#482e6d", "#261b48", "#825bf6", "#d48cff", "#d07bff", "#b359ff", "#2d1837", "#140a1b", "#2c1d66", "#3a2383", "#693bca", "#8b42ef", "#411c5b", "#300753", "#3b006e", "#500f79", "#7e31c1", "#9541f3", "#44245a", "#3f0c69", "#6f15b9", "#d17cff", "#e2a3ff", "#a668ff", "#4b2f60", "#4d2172", "#6819aa", "#9b48dc", "#965dc9", "#7745c4"]
    },
    {
      title: "Corporate\nLaws",
      value: "ROC",
      footer: "Companies Act & filings",
      detail: "ring",
      numeral: ["#f4eeb6", "#c4c688"],
      accent: "#f6efc0",
      glow: "#dacbe9",
      mesh: ["#ff623e", "#f57337", "#e49435", "#fba03f", "#ef6b36", "#f14c36", "#f29a3e", "#a0a92e", "#a2ba36", "#fffe65", "#ffd852", "#f2863b", "#a5b12e", "#46821d", "#6a6127", "#b88b44", "#b6bd41", "#c4b838", "#7e9f27", "#3b5a19", "#412c10", "#0d1700", "#255b0c", "#98ad28", "#a5b232", "#3e7c1e", "#002800", "#00300f", "#5b9745", "#c1b833", "#f3983b", "#b3b431", "#6fa31f", "#9bc976", "#edd896", "#fd8c3d", "#ff5f3b", "#ff7d47", "#ffa880", "#ffc1d8", "#ff8d99", "#ff5438"]
    },
    {
      title: "Omkar Kharade\n& Co.",
      value: "CA",
      footer: "Serving Vasai-Virar",
      detail: "wave",
      numeral: ["#fffdf8", "#e8603f"],
      accent: "#ff6a3d",
      glow: "#6cc0ea",
      mesh: ["#48001c", "#400119", "#41011d", "#4b021e", "#47021a", "#480019", "#7e0036", "#8c0033", "#4b0120", "#10000c", "#1f010b", "#390116", "#e84396", "#ff568c", "#dc433c", "#0e0705", "#090004", "#2f0213", "#ff9fd9", "#ff6f90", "#a53625", "#190d05", "#050002", "#2f0110", "#ff67b5", "#b11348", "#000000", "#11000c", "#3e021b", "#8a0c31", "#e31771", "#5d0027", "#3a0021", "#620030", "#640627", "#dc184a", "#c10b5f", "#920245", "#ab054f", "#910041", "#650226", "#c01240"]
    }
  ];

  /* ------------------------------------------------------------------ */
  /* Geometry                                                            */
  /* ------------------------------------------------------------------ */

  var CW = 256;
  var CH = 320;
  var CR = 10;
  var FOCAL = 734.103;
  var G = {
    qA: 0.46401, XLA: 165.774, zA: 35.354, psiA: 1.44638, a1: 1.31454, a2: 1.10948,
    qB: 0.74999, XB: 204.525, ZB: 355.405, bB: 0.69311, bE: 0.04614, vC: 203.134,
    aC: 229.260, kB: 0.01087, bP: 0.99129, qPR: 1.01828, bPL: 1.00920, qPL: 1.07139
  };

  function poseAt(q0) {
    var q = q0;
    if (Math.abs(q) < 1) q -= G.kB * Math.pow(Math.sin(Math.PI * q), 2);
    var s = q < 0 ? -1 : 1;
    var a = Math.abs(q);
    var half = CW / 2;
    var psi;
    if (a <= G.qA) {
      var t0 = a / G.qA;
      var xl = -half + (G.XLA + half) * Math.pow(t0, G.a1);
      var zl = G.zA * Math.pow(t0, 4);
      psi = G.psiA * Math.pow(t0, G.a2);
      return [s * (xl + half * Math.cos(psi)), zl + half * Math.sin(psi), s * psi];
    }
    var dXL = ((G.XLA + half) * G.a1) / G.qA;
    var dZL = (G.zA * 4) / G.qA;
    var dps = (G.psiA * G.a2) / G.qA;
    var Hx, Hz;
    if (a <= G.qB) {
      var L = G.qB - G.qA;
      var t = (a - G.qA) / L;
      var hx = G.XLA + CW * Math.cos(G.psiA);
      var hz = G.zA + CW * Math.sin(G.psiA);
      var dhx = dXL - CW * Math.sin(G.psiA) * dps;
      var dhz = dZL + CW * Math.cos(G.psiA) * dps;
      var h00 = 2 * Math.pow(t, 3) - 3 * t * t + 1;
      var h10 = Math.pow(t, 3) - 2 * t * t + t;
      var h01 = -2 * Math.pow(t, 3) + 3 * t * t;
      var h11 = Math.pow(t, 3) - t * t;
      Hx = h00 * hx + h10 * L * dhx * G.bB + h01 * G.XB + h11 * L * G.vC * G.bE;
      Hz = h00 * hz + h10 * L * dhz * G.bB + h01 * G.ZB;
    } else {
      var d = a - G.qB;
      Hx = G.XB + G.vC * d + G.aC * d * d;
      Hz = G.ZB;
    }
    var qP = s < 0 ? G.qPL : G.qPR;
    var bP = s < 0 ? G.bPL : G.bP;
    var LP = qP - G.qA;
    var tp = Math.min(1, (a - G.qA) / LP);
    psi =
      (2 * Math.pow(tp, 3) - 3 * tp * tp + 1) * G.psiA +
      (Math.pow(tp, 3) - 2 * tp * tp + tp) * LP * dps * bP +
      (-2 * Math.pow(tp, 3) + 3 * tp * tp) * Math.PI;
    return [s * (Hx - half * Math.cos(psi)), Hz - half * Math.sin(psi), s * psi];
  }

  /* Spin curve */
  var TK = [0, 3, 6, 8, 10, 11, 12, 13, 14, 16, 18, 21, 25, 30, 36, 45, 55, 70, 88, 110];
  var TB = [0, 0.02175, 0.12069, 0.22549, 0.35493, 0.43254, 0.51436, 0.5952, 0.6751, 0.83199, 0.9709, 1.12669, 1.27958, 1.40975, 1.53561, 1.68385, 1.79183, 1.89191, 1.95233, 2];
  var DRIFT = 0.06511;
  var REST_PHASE = 81.828;
  var STEP_FRAMES = 110;

  var SLOPES = (function () {
    var n = TK.length;
    var h = [], dl = [], d = [], i, k;
    for (i = 0; i < n - 1; i++) h.push(TK[i + 1] - TK[i]);
    for (i = 0; i < n - 1; i++) dl.push((TB[i + 1] - TB[i]) / h[i]);
    for (i = 0; i < n; i++) d.push(0);
    for (k = 1; k < n - 1; k++) {
      if (dl[k - 1] * dl[k] <= 0) d[k] = 0;
      else {
        var w1 = 2 * h[k] + h[k - 1];
        var w2 = h[k] + 2 * h[k - 1];
        d[k] = (w1 + w2) / (w1 / dl[k - 1] + w2 / dl[k]);
      }
    }
    var v = (dl[0] + dl[n - 2]) / 2;
    d[0] = v;
    d[n - 1] = v;
    return d;
  })();

  function spin(frames) {
    if (frames <= 0) return 0;
    if (frames >= STEP_FRAMES) return 1;
    var i = 0;
    while (i < TK.length - 2 && frames > TK[i + 1]) i++;
    var h = TK[i + 1] - TK[i];
    var t = (frames - TK[i]) / h;
    var h00 = 2 * Math.pow(t, 3) - 3 * t * t + 1;
    var h10 = Math.pow(t, 3) - 2 * t * t + t;
    var h01 = -2 * Math.pow(t, 3) + 3 * t * t;
    var h11 = Math.pow(t, 3) - t * t;
    return (h00 * TB[i] + h10 * h * SLOPES[i] + h01 * TB[i + 1] + h11 * h * SLOPES[i + 1]) / 2;
  }

  function spinN(frames, n) {
    if (n <= STEP_FRAMES + 0.5) return spin((frames * STEP_FRAMES) / Math.max(1, n));
    var knee = 80;
    if (frames <= knee) return spin(frames);
    return spin(knee + ((frames - knee) * (STEP_FRAMES - knee)) / (n - knee));
  }

  var LEAD = (STEP_FRAMES - REST_PHASE) / 30;

  /* ------------------------------------------------------------------ */
  /* Colour helpers                                                      */
  /* ------------------------------------------------------------------ */

  function parseColor(c, fallback) {
    fallback = fallback || [0, 0, 0];
    var s = (c || "").trim();
    var m = /^#([0-9a-f]{3,8})$/i.exec(s);
    if (m) {
      var h = m[1];
      if (h.length <= 4) h = h.split("").map(function (x) { return x + x; }).join("");
      var n = parseInt(h.slice(0, 6), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    m = /^rgba?\(([^)]+)\)$/i.exec(s);
    if (m) {
      var p = m[1].split(/[ ,/]+/).filter(Boolean).map(function (x) { return parseFloat(x); });
      return [p[0] || 0, p[1] || 0, p[2] || 0];
    }
    return fallback;
  }

  function rgba(c, a) {
    return "rgba(" + c[0] + ", " + c[1] + ", " + c[2] + ", " + a + ")";
  }

  /* ------------------------------------------------------------------ */
  /* Card painter                                                        */
  /* ------------------------------------------------------------------ */

  function bspline(t, out) {
    var it = 1 - t;
    out[0] = (it * it * it) / 6;
    out[1] = (3 * t * t * t - 6 * t * t + 4) / 6;
    out[2] = (-3 * t * t * t + 3 * t * t + 3 * t + 1) / 6;
    out[3] = (t * t * t) / 6;
  }

  function meshGrid(mesh) {
    var fallback = ["#1d1d3a", "#3b2f8f", "#2a6fd6", "#0d0d24"];
    var src = mesh && mesh.length ? mesh : fallback;
    var cols = src.map(function (c) { return parseColor(c); });
    var out = [];
    for (var j = 0; j < 7; j++)
      for (var i = 0; i < 6; i++) {
        if (cols.length === 42) out.push(cols[j * 6 + i]);
        else {
          var k = Math.min(cols.length - 1, Math.round(((j * 6 + i) / 41) * (cols.length - 1)));
          out.push(cols[k]);
        }
      }
    return out;
  }

  function paintMesh(ctx, w, h, mesh) {
    var grid = meshGrid(mesh);
    var img = ctx.createImageData(w, h);
    var d = img.data;
    var wx = new Float32Array(w * 4);
    var ix = new Int32Array(w * 4);
    var tmp = [0, 0, 0, 0];
    var x, y, k, i;
    for (x = 0; x < w; x++) {
      var u = ((x + 0.5) / w) * 5;
      var ui = Math.floor(u);
      bspline(u - ui, tmp);
      for (k = 0; k < 4; k++) {
        wx[x * 4 + k] = tmp[k];
        ix[x * 4 + k] = Math.min(5, Math.max(0, ui - 1 + k));
      }
    }
    var row = new Float32Array(6 * 3);
    var seed = 1234567;
    for (y = 0; y < h; y++) {
      var v = ((y + 0.5) / h) * 6;
      var j = Math.floor(v);
      bspline(v - j, tmp);
      row.fill(0);
      for (k = 0; k < 4; k++) {
        var jj = Math.min(6, Math.max(0, j - 1 + k));
        var wy = tmp[k];
        for (i = 0; i < 6; i++) {
          var c = grid[jj * 6 + i];
          row[i * 3] += c[0] * wy;
          row[i * 3 + 1] += c[1] * wy;
          row[i * 3 + 2] += c[2] * wy;
        }
      }
      for (x = 0; x < w; x++) {
        var r = 0, g = 0, b = 0;
        for (k = 0; k < 4; k++) {
          var wgt = wx[x * 4 + k];
          var i3 = ix[x * 4 + k] * 3;
          r += row[i3] * wgt;
          g += row[i3 + 1] * wgt;
          b += row[i3 + 2] * wgt;
        }
        seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        var n = (seed / 0x7fffffff - 0.5) * 1.6;
        var o = (y * w + x) * 4;
        d[o] = r + n;
        d[o + 1] = g + n;
        d[o + 2] = b + n;
        d[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  function fontStr(weight, px, family) {
    return weight + " " + px + "px " + family;
  }

  function sizeForCap(ctx, weight, family, cap, sample) {
    ctx.font = fontStr(weight, 100, family);
    var m = ctx.measureText(sample || "0");
    var asc = m.actualBoundingBoxAscent || 71;
    return (cap / asc) * 100;
  }

  function paintCard(cv, card, family) {
    var w = cv.width;
    var h = cv.height;
    var ctx = cv.getContext("2d");
    if (!ctx) return;
    var k = w / CW;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    paintMesh(ctx, w, h, card.mesh);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.textBaseline = "alphabetic";
    var white = [255, 255, 255];
    var accent = parseColor(card.accent || "#ffffff");

    // title and footer
    var small = sizeForCap(ctx, 300, family, 7.9, "H");
    ctx.font = fontStr(300, small, family);
    ctx.fillStyle = rgba(white, 0.9);
    var lines = (card.title || "").split("\n");
    lines.slice(0, 2).forEach(function (ln, i) { ctx.fillText(ln, 17, 37 + i * 14); });
    if (card.footer) {
      ctx.fillStyle = rgba(white, 0.88);
      ctx.fillText(card.footer, 17, 295);
    }

    // numeral
    var big = sizeForCap(ctx, 300, family, 50, "0");
    var unitPx = big * 0.31;
    ctx.font = fontStr(300, big, family);
    var value = card.value || "";
    var vw = ctx.measureText(value).width;
    ctx.font = fontStr(300, unitPx, family);
    var uw = card.unit ? ctx.measureText(card.unit).width + 4 : 0;
    var detail = card.detail || "none";
    var centre = detail === "wave" ? 112 : detail === "cross" ? 106 : 127;
    var x0 = centre - (vw + uw) / 2 + (detail === "cross" ? uw / 2 : 0);
    var n0 = parseColor((card.numeral && card.numeral[0]) || "#ffffff");
    var n1 = parseColor((card.numeral && card.numeral[1]) || "#ffffff");
    var grad = ctx.createLinearGradient(x0, 0, x0 + vw, 0);
    grad.addColorStop(0, rgba(n0, 1));
    grad.addColorStop(1, rgba(n1, 1));

    var i;
    if (detail === "ring") {
      var cx0 = 126, cy0 = 156;
      for (i = 0; i < 132; i++) {
        var a = (i / 132) * Math.PI * 2 - Math.PI / 2;
        var seedLen = 0.5 + 0.5 * Math.sin(i * 12.9898) * Math.sin(i * 4.1414 + 1.3);
        var top = 0.5 + 0.5 * Math.cos(a + Math.PI / 2);
        var len = 4 + 4.5 * Math.abs(seedLen) + 2 * top;
        var fade = 0.22 + 0.5 * top * top;
        ctx.strokeStyle = rgba(accent, fade);
        ctx.lineWidth = 1.0 + 0.7 * top;
        var r1 = 68;
        ctx.beginPath();
        ctx.moveTo(cx0 + Math.cos(a) * r1, cy0 + Math.sin(a) * r1);
        ctx.lineTo(cx0 + Math.cos(a) * (r1 + len), cy0 + Math.sin(a) * (r1 + len));
        ctx.stroke();
      }
    } else if (detail === "slider") {
      var pct = Math.max(0, Math.min(100, parseFloat(value) || 0)) / 100;
      var xa = 24, xb = 232, y = 197.5;
      var kx = xa + 4 + (xb - xa - 8) * pct * 0.86;
      var lg = ctx.createLinearGradient(xa, 0, xb, 0);
      lg.addColorStop(0, rgba(accent, 0.15));
      lg.addColorStop(Math.max(0.01, (kx - xa) / (xb - xa)), rgba(accent, 0.85));
      lg.addColorStop(1, rgba(accent, 0.35));
      ctx.fillStyle = lg;
      ctx.fillRect(xa, y - 0.6, xb - xa, 1.2);
      ctx.save();
      ctx.shadowColor = rgba(accent, 0.95);
      ctx.shadowBlur = 9 * k;
      ctx.fillStyle = rgba(white, 1);
      ctx.beginPath();
      ctx.arc(kx, y, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      var lab = card.labels || [];
      var lpx = sizeForCap(ctx, 400, family, 5.2, "H");
      ctx.font = fontStr(400, lpx, family);
      ctx.fillStyle = rgba(white, 0.6);
      if (lab[0]) ctx.fillText(lab[0], 14, 208);
      if (lab[1]) {
        ctx.textAlign = "right";
        ctx.fillText(lab[1], 230, 208);
        ctx.textAlign = "left";
      }
    } else if (detail === "wave") {
      ctx.fillStyle = "rgba(20, 0, 8, 0.32)";
      ctx.beginPath();
      ctx.arc(27, 157, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rgba(white, 0.75);
      ctx.lineWidth = 0.9;
      var plus = function (px, py, r) {
        ctx.beginPath();
        ctx.moveTo(px - r, py);
        ctx.lineTo(px + r, py);
        ctx.moveTo(px, py - r);
        ctx.lineTo(px, py + r);
        ctx.stroke();
      };
      plus(27, 157, 3);
      plus(199, 157, 3);
      for (i = 0; i < 56; i++) {
        var xw = 43 + i * 3;
        var rr = Math.abs(Math.sin(i * 1.7 + 0.4) * Math.cos(i * 0.53));
        var hh = 1.5 + 6.5 * rr;
        var mark = i === 23;
        ctx.fillStyle = mark ? rgba(accent, 0.95) : rgba(white, 0.3);
        ctx.fillRect(xw, 204 - (mark ? 8 : hh), mark ? 1.4 : 0.9, mark ? 16 : hh * 2);
      }
    } else if (detail === "cross") {
      ctx.fillStyle = rgba(white, 0.28);
      ctx.fillRect(105.5, 66, 0.8, 182);
      ctx.fillRect(12, 156.5, 186, 0.8);
      var lab2 = card.labels || [];
      ctx.font = fontStr(300, big * 0.72, family);
      ctx.fillStyle = rgba(white, 0.07);
      ctx.textAlign = "center";
      ctx.fillText(String(Math.max(0, (parseFloat(value) || 0) - 8)), 106, 122);
      ctx.textAlign = "left";
      var badge = function (bx, by, t) {
        ctx.fillStyle = "rgba(10, 0, 30, 0.35)";
        ctx.beginPath();
        ctx.arc(bx, by, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba(white, 0.7);
        ctx.font = fontStr(500, 4.2, family);
        ctx.textAlign = "center";
        ctx.fillText(t, bx, by + 1.5);
        ctx.textAlign = "left";
      };
      if (lab2[1]) badge(28, 137, lab2[1]);
      if (lab2[2]) badge(181, 170, lab2[2]);
      if (lab2[0]) {
        ctx.font = fontStr(400, 5.2, family);
        var tw = ctx.measureText(lab2[0]).width;
        var px2 = 208 - tw - 10;
        ctx.fillStyle = rgba(white, 0.1);
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(px2, 25, tw + 10, 11, 3);
        else ctx.rect(px2, 25, tw + 10, 11);
        ctx.fill();
        ctx.fillStyle = rgba(white, 0.55);
        ctx.fillText(lab2[0], px2 + 5, 32.5);
      }
    }

    ctx.save();
    ctx.shadowColor = rgba(n1, 0.35);
    ctx.shadowBlur = 10 * k;
    ctx.font = fontStr(300, big, family);
    ctx.fillStyle = grad;
    ctx.fillText(value, x0, 186);
    if (card.unit) {
      ctx.font = fontStr(300, unitPx, family);
      ctx.fillStyle = rgba(n1, 1);
      ctx.fillText(card.unit, x0 + vw + 4, 186 - 50 + unitPx * 0.72);
    }
    ctx.restore();
  }

  /* The glow a card casts above and below the ring: [centre u, half width, strength] */
  function glowShape(pose) {
    var px = pose[0], pz = pose[1], ps = pose[2];
    var c = Math.cos(ps);
    var sn = Math.sin(ps);
    if (c <= 0.02) return [0, 1, 0];
    var A = px;
    var B = FOCAL + pz;
    var tNear = B - 0.5 * CW * Math.abs(sn);
    var m = 0, mx = 0, mxx = 0;
    for (var u = -360; u <= 360; u += 3) {
      var h = Math.exp(-Math.pow(Math.abs(u - 9) / 138, 4));
      if (h < 0.003) continue;
      var k = u / 1.8 / FOCAL;
      var den = sn * k - c;
      if (Math.abs(den) < 1e-4) continue;
      var s = (A - B * k) / den;
      var t = B + s * sn;
      if (t < 4) continue;
      if ((u / 1.8 / FOCAL) * t * sn - t * c >= 0) continue;
      var dsdk = (B * c - A * sn) / (den * den);
      var soft = Math.min(Math.abs(dsdk / FOCAL) * 2.2, 40) + 0.5;
      var cov = Math.max(0, Math.min(1, (CW * 0.5 - Math.abs(s)) / soft + 0.5));
      if (cov <= 0) continue;
      var near = Math.min(1, FOCAL / t);
      var rel = Math.exp(-Math.pow(Math.max(t - tNear, 0) / 36, 1.5));
      var w = cov * near * near * rel * c * h;
      m += w;
      mx += w * u;
      mxx += w * u * u;
    }
    if (m < 0.5) return [0, 1, 0];
    var mu = mx / m;
    var sd = Math.sqrt(Math.max(1, mxx / m - mu * mu));
    var r = Math.max(6, sd / 0.581);
    return [mu, r, (m * 3) / (1.813 * r)];
  }

  /* ------------------------------------------------------------------ */
  /* WebGL                                                               */
  /* ------------------------------------------------------------------ */

  var VERT = "#version 300 es\nin vec2 aPos;\nvoid main(){ gl_Position = vec4(aPos, 0.0, 1.0); }";

  var FRAG = [
    "#version 300 es",
    "precision highp float;",
    "precision highp sampler2DArray;",
    "uniform sampler2DArray uTex;",
    "uniform vec2 uRes;",
    "uniform float uUnit;",
    "uniform vec4 uPose[8];",
    "uniform vec3 uGlowCol[8];",
    "uniform vec3 uGlowShape[8];",
    "uniform vec3 uBg;",
    "uniform float uWarp;",
    "uniform float uMix;",
    "out vec4 outColor;",
    "",
    "const float F = " + FOCAL.toFixed(2) + ";",
    "const float CW = " + CW.toFixed(1) + ";",
    "const float CH = " + CH.toFixed(1) + ";",
    "const float CR = " + CR.toFixed(1) + ";",
    "",
    "float lensH(float a){",
    "  if (a <= 232.0) return a;",
    "  float k[9] = float[9](232.0, 238.0, 245.0, 253.0, 262.0, 275.0, 295.0, 325.0, 360.0);",
    "  float d[9] = float[9](1.1759, 1.0671, 1.0156, 1.0965, 0.6487, 0.2700, -0.1991, -0.4782, -0.0318);",
    "  float s = 232.0;",
    "  for (int i = 0; i < 8; i++){",
    "    if (a <= k[i]) break;",
    "    float x = min(a, k[i+1]);",
    "    float t = (x - k[i]) / (k[i+1] - k[i]);",
    "    s += (x - k[i]) * mix(1.0, mix(d[i], d[i+1], t * 0.5), uWarp);",
    "  }",
    "  if (a > 360.0) s += (a - 360.0) * mix(1.0, d[8], uWarp);",
    "  return s;",
    "}",
    "float lensS(float a){",
    "  float t = clamp((a - 262.0) / 93.0, 0.0, 2.0);",
    "  return 1.0 + uWarp * (0.42 * pow(t, 1.5) + 0.045 * smoothstep(320.0, 360.0, a));",
    "}",
    "",
    "float sdRound(vec2 p, vec2 b, float r){",
    "  vec2 q = abs(p) - b + r;",
    "  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;",
    "}",
    "",
    "vec4 shadeCard(vec4 pose, vec2 ps, float fx, float fy, out float depth){",
    "  depth = 1e9;",
    "  if (pose.w < 0.0) return vec4(0.0);",
    "  float k = ps.x / F;",
    "  float c = cos(pose.z), sn = sin(pose.z);",
    "  float den = sn * k - c;",
    "  if (abs(den) < 1e-5) return vec4(0.0);",
    "  float A = pose.x, B = F + pose.y;",
    "  float s = (A - B * k) / den;",
    "  float t = B + s * sn;",
    "  if (t < 4.0) return vec4(0.0);",
    "  float y = t * ps.y / F;",
    "  float dsdk = (B * c - A * sn) / (den * den);",
    "  float fs = min(abs(dsdk / F) * fx, 48.0);",
    "  float fyc = min(t / F * fy, 48.0);",
    "  vec2 p = vec2(s, y);",
    "  float d = sdRound(p, vec2(CW, CH) * 0.5, CR);",
    "  vec2 q = abs(p) - vec2(CW, CH) * 0.5 + CR;",
    "  vec2 n = q.x > q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);",
    "  if (q.x > 0.0 && q.y > 0.0) n = normalize(q);",
    "  float fp = length(vec2(fs * n.x, fyc * n.y)) + 1e-4;",
    "  if (d > fp) return vec4(0.0);",
    "  float cov = clamp(0.5 - d / fp, 0.0, 1.0);",
    "  if (cov <= 0.0) return vec4(0.0);",
    "  vec2 uv = vec2(s / CW + 0.5, 0.5 - y / CH);",
    "  vec4 tex = textureGrad(uTex, vec3(uv, pose.w), vec2(fs / CW, 0.0), vec2(0.0, fyc / CH));",
    "  depth = t;",
    "  return vec4(tex.rgb, 1.0) * cov;",
    "}",
    "",
    "vec4 scene(vec2 ps, float fx, float fy, int base){",
    "  vec4 col[4];",
    "  float dep[4];",
    "  for (int i = 0; i < 4; i++) col[i] = shadeCard(uPose[base + i], ps, fx, fy, dep[i]);",
    "  for (int i = 0; i < 3; i++)",
    "    for (int j = 0; j < 3; j++)",
    "      if (j < 3 - i && dep[j] > dep[j+1]) {",
    "        float td = dep[j]; dep[j] = dep[j+1]; dep[j+1] = td;",
    "        vec4 tc = col[j]; col[j] = col[j+1]; col[j+1] = tc;",
    "      }",
    "  vec4 acc = vec4(0.0);",
    "  for (int i = 0; i < 4; i++) acc += (1.0 - acc.a) * col[i];",
    "  return acc;",
    "}",
    "",
    "vec4 glowAt(vec2 pu, float halfH, int base){",
    "  vec4 sum = vec4(0.0);",
    "  float gH = min(halfH, 288.0);",
    "  float dy = min(abs((gH - 11.0) - pu.y), abs(pu.y + (gH - 12.0)));",
    "  if (dy > 40.0) return sum;",
    "  for (int i = 0; i < 4; i++){",
    "    vec3 sh = uGlowShape[base + i];",
    "    if (sh.z <= 0.0) continue;",
    "    float E = exp(-pow(abs(pu.x - sh.x) / sh.y, 4.0));",
    "    if (E < 0.002) continue;",
    "    float v = exp(-pow(dy / (18.5 * (0.45 + 0.55 * sqrt(E))), 3.0));",
    "    float w = sh.z * E * v;",
    "    sum += vec4(uGlowCol[base + i] * w, w);",
    "  }",
    "  return sum;",
    "}",
    "",
    "vec3 stage(vec2 pu, float halfH, int base){",
    "  vec4 g = glowAt(pu, halfH, base);",
    "  if (g.a <= 0.0) return uBg;",
    "  float I = clamp(g.a, 0.0, 1.0);",
    "  vec3 drop = uBg - g.rgb / g.a;",
    "  return uBg - drop * pow(vec3(I), vec3(0.8, 1.6, 1.0));",
    "}",
    "",
    "vec3 render(vec2 pu, float halfH, int base){",
    "  float au = min(abs(pu.x), 360.0);",
    "  float px = 1.0 / uUnit;",
    "  vec3 bg = stage(pu, halfH, base);",
    "  if (au < 236.0 || uWarp <= 0.0) {",
    "    vec4 c = scene(pu, px, px, base);",
    "    return c.rgb + (1.0 - c.a) * bg;",
    "  }",
    "  float e = 0.064 * uWarp * smoothstep(275.0, 360.0, au);",
    "  float S0 = lensS(au);",
    "  float sg = pu.x < 0.0 ? -1.0 : 1.0;",
    "  float blur = 1.0 + 30.0 * pow(smoothstep(240.0, 340.0, au), 1.5) * uWarp;",
    "  float fyb = 1.0 + 15.0 * smoothstep(280.0, 352.0, au) * uWarp;",
    "  float gain = 1.0 + 0.17 * smoothstep(285.0, 350.0, au) * uWarp;",
    "  vec3 acc;",
    "  for (int ch = 0; ch < 3; ch++){",
    "    float off = uWarp * (ch == 0 ? -20.92 : (ch == 1 ? 0.0 : 11.91));",
    "    float h = lensH(au) + off * smoothstep(289.8, 344.9, au);",
    "    float h0 = lensH(au - 0.5) + off * smoothstep(289.8, 344.9, au - 0.5);",
    "    float h1 = lensH(au + 0.5) + off * smoothstep(289.8, 344.9, au + 0.5);",
    "    float fx = px * max(abs(h1 - h0), 0.02) * blur;",
    "    float S = S0 * (ch == 0 ? 1.0 + e : (ch == 1 ? 1.0 : 1.0 - e));",
    "    vec4 c = scene(vec2(sg * h, pu.y / S), fx, px / S * fyb, base);",
    "    c.rgb = min(c.rgb * gain, vec3(c.a));",
    "    acc[ch] = (c.rgb + (1.0 - c.a) * bg)[ch];",
    "  }",
    "  return acc;",
    "}",
    "",
    "void main(){",
    "  vec2 fc = gl_FragCoord.xy;",
    "  vec2 pu = (fc - 0.5 * uRes) / uUnit;",
    "  float halfH = 0.5 * uRes.y / uUnit;",
    "  vec3 col = render(pu, halfH, 0);",
    "  if (uMix > 0.0) col = mix(col, render(pu, halfH, 4), uMix);",
    "  outColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  function createGL(canvas) {
    var gl = canvas.getContext("webgl2", { antialias: false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: false });
    if (!gl) return null;
    var sh = function (type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.warn(gl.getShaderInfoLog(s));
        return null;
      }
      return s;
    };
    var vs = sh(gl.VERTEX_SHADER, VERT);
    var fs = sh(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return null;
    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.bindAttribLocation(prog, 0, "aPos");
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn(gl.getProgramInfoLog(prog));
      return null;
    }
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    var tex = gl.createTexture();
    var loc = {};
    ["uTex", "uRes", "uUnit", "uPose", "uGlowCol", "uGlowShape", "uBg", "uWarp", "uMix"].forEach(function (n) {
      loc[n] = gl.getUniformLocation(prog, n);
    });
    var aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    return { gl: gl, prog: prog, tex: tex, loc: loc, aniso: aniso };
  }

  function uploadCards(st, canvases) {
    var gl = st.gl;
    var w = canvases[0].width;
    var h = canvases[0].height;
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, st.tex);
    gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, w, h, canvases.length, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    canvases.forEach(function (cv, i) {
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    });
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (st.aniso) gl.texParameterf(gl.TEXTURE_2D_ARRAY, st.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }

  /* ------------------------------------------------------------------ */
  /* Canvas 2D fallback (when WebGL2 is not available)                   */
  /* ------------------------------------------------------------------ */

  function drawFallback(ctx, w, h, unit, poses, canvases, bg, glows) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    var gH = Math.min(h / 2 / unit, 288);
    var pi, p;
    for (pi = 0; pi < poses.length; pi++) {
      p = poses[pi];
      if (p.layer < 0) continue;
      var gs = glowShape(p.pose);
      var mu = gs[0], r = gs[1], amp = gs[2];
      var a0 = Math.min(1, amp) * 0.9;
      if (a0 < 0.01) continue;
      var rx = r * 1.35 * unit;
      var col = glows[p.layer] || [127, 208, 240];
      var rgb = col[0] + ", " + col[1] + ", " + col[2];
      var ys = [h / 2 - (gH - 11) * unit, h / 2 + (gH - 12) * unit];
      for (var yi = 0; yi < 2; yi++) {
        ctx.save();
        ctx.translate(w / 2 + mu * unit, ys[yi]);
        ctx.scale(1, (20 * unit) / rx);
        var rg = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
        rg.addColorStop(0, "rgba(" + rgb + ", " + a0 + ")");
        rg.addColorStop(0.55, "rgba(" + rgb + ", " + a0 * 0.55 + ")");
        rg.addColorStop(1, "rgba(" + rgb + ", 0)");
        ctx.fillStyle = rg;
        ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
        ctx.restore();
      }
    }
    var proj = function (X, Zb, Y) {
      var D = FOCAL + Zb;
      return [w / 2 + ((X * FOCAL) / D) * unit, h / 2 - ((Y * FOCAL) / D) * unit];
    };
    var items = poses
      .filter(function (q) { return q.layer >= 0; })
      .map(function (q) { return { pose: q.pose, layer: q.layer, depth: q.pose[1] }; })
      .sort(function (x, y) { return y.depth - x.depth; });
    var strips = 32;
    var eps = 1.5 / Math.max(unit, 0.25);
    var half = CW / 2;
    var edgeY = function (sv) {
      var dx = Math.abs(sv) - (half - CR);
      if (dx <= 0) return CH / 2;
      return CH / 2 - CR + Math.sqrt(Math.max(0, CR * CR - Math.pow(Math.min(dx, CR), 2)));
    };
    items.forEach(function (it) {
      var cx = it.pose[0], zb = it.pose[1], psi = it.pose[2];
      var cv = canvases[it.layer];
      if (!cv) return;
      var tpu = cv.width / CW;
      var cs = Math.cos(psi);
      var sn = Math.sin(psi);
      var at = function (sv, y) { return proj(cx + sv * cs, zb + sv * sn, y); };
      for (var i = 0; i < strips; i++) {
        var s0 = -half + (CW * i) / strips - (i > 0 ? eps : 0);
        var s1 = -half + (CW * (i + 1)) / strips + (i < strips - 1 ? eps : 0);
        if (FOCAL + zb + s0 * sn < 10 || FOCAL + zb + s1 * sn < 10) continue;
        var n = Math.abs(s0) > half - CR - 1 || Math.abs(s1) > half - CR - 1 ? 6 : 1;
        ctx.save();
        ctx.beginPath();
        var k, sv, pt;
        for (k = 0; k <= n; k++) {
          sv = Math.max(-half, Math.min(half, s0 + ((s1 - s0) * k) / n));
          pt = at(sv, edgeY(sv));
          if (k === 0) ctx.moveTo(pt[0], pt[1]);
          else ctx.lineTo(pt[0], pt[1]);
        }
        for (k = n; k >= 0; k--) {
          sv = Math.max(-half, Math.min(half, s0 + ((s1 - s0) * k) / n));
          pt = at(sv, -edgeY(sv));
          ctx.lineTo(pt[0], pt[1]);
        }
        ctx.closePath();
        ctx.clip();
        var sm = (s0 + s1) / 2;
        var tl = at(s0, CH / 2);
        var tr = at(s1, CH / 2);
        var mt = at(sm, CH / 2);
        var mb = at(sm, -CH / 2);
        var sx0 = (s0 + half) * tpu;
        var sw = (s1 - s0) * tpu;
        var ov = 1.025;
        var a = (tr[0] - tl[0]) / sw;
        var b = (tr[1] - tl[1]) / sw;
        var c = ((mb[0] - mt[0]) / cv.height) * ov;
        var d = ((mb[1] - mt[1]) / cv.height) * ov;
        var smx = (sm + half) * tpu;
        var ox = (mt[0] + mb[0]) / 2 - a * smx - c * (cv.height / 2);
        var oy = (mt[1] + mb[1]) / 2 - b * smx - d * (cv.height / 2);
        ctx.setTransform(a, b, c, d, ox, oy);
        var x0 = Math.max(0, sx0 - 1);
        var x1 = Math.min(cv.width, sx0 + sw + 1);
        ctx.drawImage(cv, x0, 0, x1 - x0, cv.height, x0, 0, x1 - x0, cv.height);
        ctx.restore();
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Carousel                                                            */
  /* ------------------------------------------------------------------ */

  function mod(a, n) { return ((a % n) + n) % n; }

  function WarpCarousel(wrap, opts) {
    opts = opts || {};
    var cards = opts.cards && opts.cards.length ? opts.cards : CARDS;
    var autoplay = opts.autoplay !== false;
    var gap = Math.max(0.5, opts.interval || 3.6667);
    var stepN = Math.max(1, Math.round(opts.step || 2));
    var background = opts.background || "#f0f0f0";
    var glowOpt = opts.glow || null;
    var warp = opts.warp === undefined ? 1 : opts.warp;
    var font = opts.font || DEFAULT_FONT;
    var ariaLabel = opts.ariaLabel || "Highlights carousel";

    var list = [];
    while (list.length < 4) list = list.concat(cards);
    var N = list.length;

    var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    var reduced = !!(mq && mq.matches);
    if (mq && mq.addEventListener) mq.addEventListener("change", function () { reduced = mq.matches; });

    // set up the container
    wrap.setAttribute("role", "region");
    wrap.setAttribute("aria-roledescription", "carousel");
    wrap.setAttribute("aria-label", ariaLabel);
    wrap.setAttribute("tabindex", "0");
    var ws = wrap.style;
    ws.position = "relative";
    ws.overflow = "hidden";
    ws.background = background;
    ws.touchAction = "pan-y";
    ws.userSelect = "none";
    ws.webkitUserSelect = "none";
    ws.cursor = "grab";
    ws.outline = "none";

    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;";
    wrap.appendChild(canvas);
    var live = document.createElement("div");
    live.setAttribute("aria-live", "polite");
    live.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);";
    wrap.appendChild(live);

    var current = 0;
    var lastIndex = 0;
    var L = {
      P: 0, from: 0, to: 0, t0: 0, n: STEP_FRAMES, v: 0, mode: "rest",
      nextAuto: Infinity, autoPending: false, fadeFrom: 0, fadeT0: 0,
      dragX: 0, dragP: 0, downX: 0, moved: false, lastT: 0, visible: true, hiddenAt: 0
    };

    function announce() {
      var f = list[mod(current, N)];
      live.textContent = f ? f.title.replace(/\n/g, " ") + ": " + f.value + (f.unit || "") + ". " + (f.footer || "") : "";
    }
    announce();

    var kick = function () {};
    var drawNow = function () {};

    // change the front card (autoplay, click, arrows)
    function request(next) {
      var prev = lastIndex;
      current = next;
      lastIndex = next;
      announce();
      if (prev === next) return;
      var delta = next - prev;
      var now = performance.now() / 1000;
      var fromAuto = L.autoPending;
      L.autoPending = false;
      if (reduced) {
        L.fadeFrom = L.P;
        L.P = Math.round(L.P) + delta;
        L.mode = "fade";
        L.fadeT0 = now;
      } else if (L.mode !== "spring") {
        var base = Math.round(L.P - DRIFT) + delta;
        L.from = L.P;
        L.to = base + DRIFT;
        L.t0 = now;
        L.n = fromAuto ? gap * 30 : STEP_FRAMES;
        L.mode = "spin";
      }
      if (!fromAuto) L.nextAuto = now + gap;
      kick();
    }

    var gls = createGL(canvas);
    var ctx2d = null;
    if (!gls) ctx2d = canvas.getContext("2d");
    var cardCanvases = [];
    var texW = 0;
    var raf = 0;
    var disposed = false;
    var bg = parseColor(background, [240, 240, 240]);
    var glowOverride = glowOpt ? parseColor(glowOpt) : null;
    var glowCols = list.map(function (c) { return glowOverride || parseColor(c.glow || "#7fd0f0"); });

    function paintAll(w) {
      cardCanvases = list.map(function (card) {
        var cv = document.createElement("canvas");
        cv.width = w;
        cv.height = Math.round((w * CH) / CW);
        paintCard(cv, card, font);
        return cv;
      });
      texW = w;
      if (gls) uploadCards(gls, cardCanvases);
    }

    var W = 0, H = 0, unit = 1;
    function resize() {
      var r = wrap.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(2, Math.round(r.width * dpr));
      H = Math.max(2, Math.round(r.height * dpr));
      if (canvas.width !== W) canvas.width = W;
      if (canvas.height !== H) canvas.height = H;
      unit = Math.min(W / 720, H / 440);
      var want = Math.min(1024, Math.max(256, Math.round(CW * unit * 1.25)));
      if (want !== texW) paintAll(want);
    }

    function poseSet(P) {
      var ids = [];
      for (var c = 0; c < N; c++) ids.push({ c: c, q: mod(c - P + N / 2, N) - N / 2 });
      ids.sort(function (a, b) { return Math.abs(a.q) - Math.abs(b.q); });
      return ids.slice(0, 4).map(function (o) {
        return Math.abs(o.q) > 2.05 ? { pose: [0, 0, 0], layer: -1 } : { pose: poseAt(o.q), layer: o.c };
      });
    }

    function progressAt(now) {
      if (L.mode === "spin") {
        var f = (now - L.t0) * 30;
        L.P = L.from + (L.to - L.from) * spinN(f, L.n);
        if (f >= L.n) L.mode = "rest";
      } else if (L.mode === "spring") {
        var dt = Math.min(0.034, Math.max(0, now - L.lastT));
        L.lastT = now;
        var sub = 4;
        for (var i = 0; i < sub; i++) {
          var acc = -60 * (L.P - L.to) - 13 * L.v;
          L.v += (acc * dt) / sub;
          L.P += (L.v * dt) / sub;
        }
        if (Math.abs(L.P - L.to) < 4e-4 && Math.abs(L.v) < 3e-3) {
          L.P = L.to;
          L.v = 0;
          L.mode = "rest";
        }
      } else if (L.mode === "fade") {
        var m = Math.min(1, (now - L.fadeT0) / 0.45);
        if (m >= 1) L.mode = "rest";
        return { P: L.P, Pb: L.fadeFrom, mix: 1 - m * m * (3 - 2 * m) };
      }
      return { P: L.P, Pb: 0, mix: 0 };
    }

    var poseArr = new Float32Array(32);
    var glowArr = new Float32Array(24);
    var shapeArr = new Float32Array(24);
    function fill(set, off) {
      set.forEach(function (s, i) {
        var j = off + i;
        poseArr[j * 4] = s.pose[0];
        poseArr[j * 4 + 1] = s.pose[1];
        poseArr[j * 4 + 2] = s.pose[2];
        poseArr[j * 4 + 3] = s.layer;
        var gc = s.layer >= 0 ? glowCols[s.layer] : [255, 255, 255];
        glowArr[j * 3] = gc[0] / 255;
        glowArr[j * 3 + 1] = gc[1] / 255;
        glowArr[j * 3 + 2] = gc[2] / 255;
        var gs = s.layer >= 0 ? glowShape(s.pose) : [0, 1, 0];
        shapeArr[j * 3] = gs[0];
        shapeArr[j * 3 + 1] = gs[1];
        shapeArr[j * 3 + 2] = gs[2];
      });
    }

    function draw(now) {
      if (disposed) return;
      var pr = progressAt(now);
      var setA = poseSet(pr.P);
      if (gls) {
        var gl = gls.gl, loc = gls.loc;
        gl.viewport(0, 0, W, H);
        gl.useProgram(gls.prog);
        fill(setA, 0);
        if (pr.mix > 0) fill(poseSet(pr.Pb), 4);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, gls.tex);
        gl.uniform1i(loc.uTex, 0);
        gl.uniform2f(loc.uRes, W, H);
        gl.uniform1f(loc.uUnit, unit);
        gl.uniform4fv(loc.uPose, poseArr);
        gl.uniform3fv(loc.uGlowCol, glowArr);
        gl.uniform3fv(loc.uGlowShape, shapeArr);
        gl.uniform3f(loc.uBg, bg[0] / 255, bg[1] / 255, bg[2] / 255);
        gl.uniform1f(loc.uWarp, Math.max(0, Math.min(1, warp)));
        gl.uniform1f(loc.uMix, pr.mix);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      } else if (ctx2d) {
        var css = "rgb(" + bg[0] + ", " + bg[1] + ", " + bg[2] + ")";
        drawFallback(ctx2d, W, H, unit, setA, cardCanvases, css, glowCols);
        if (pr.mix > 0) {
          ctx2d.globalAlpha = pr.mix;
          drawFallback(ctx2d, W, H, unit, poseSet(pr.Pb), cardCanvases, css, glowCols);
          ctx2d.globalAlpha = 1;
        }
      }
    }

    function loop() {
      raf = 0;
      if (disposed || !L.visible) return;
      var now = performance.now() / 1000;
      if (autoplay && !reduced && L.mode !== "drag" && L.mode !== "spring" && now >= L.nextAuto) {
        L.nextAuto = Math.max(L.nextAuto + gap, now + gap * 0.5);
        L.autoPending = true;
        request(lastIndex + stepN);
      } else if (autoplay && reduced && L.mode !== "drag" && now >= L.nextAuto) {
        L.nextAuto = now + gap;
        request(lastIndex + stepN);
      }
      draw(now);
      if (L.mode !== "rest" || autoplay) raf = requestAnimationFrame(loop);
    }
    kick = function () {
      if (!raf && !disposed && L.visible) raf = requestAnimationFrame(loop);
    };
    drawNow = function () { draw(performance.now() / 1000); };

    // open mid-rest, a moment before the first spin
    var t0 = performance.now() / 1000;
    if (autoplay && !reduced) {
      L.from = current - stepN + DRIFT;
      L.to = current + DRIFT;
      L.t0 = t0 - REST_PHASE / 30;
      L.n = STEP_FRAMES;
      L.mode = "spin";
      L.P = L.from + (L.to - L.from) * spin(REST_PHASE);
      L.nextAuto = t0 + LEAD;
    } else {
      L.P = current + DRIFT;
      L.nextAuto = t0 + gap;
    }

    resize();
    var ro = new ResizeObserver(function () {
      resize();
      drawNow();
    });
    ro.observe(wrap);

    var inView = true;
    function setVisible(vis) {
      var now = performance.now() / 1000;
      if (vis === L.visible) return;
      if (!vis) L.hiddenAt = now;
      else {
        var dt = now - L.hiddenAt;
        L.t0 += dt;
        L.fadeT0 += dt;
        L.nextAuto += dt;
        L.lastT = now;
      }
      L.visible = vis;
      if (vis) kick();
    }
    var io = new IntersectionObserver(function (ents) {
      inView = ents.some(function (e) { return e.isIntersecting; });
      setVisible(inView && document.visibilityState === "visible");
    });
    io.observe(wrap);
    var onVis = function () { setVisible(inView && document.visibilityState === "visible"); };
    document.addEventListener("visibilitychange", onVis);

    var lost = false;
    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); lost = true; });
    canvas.addEventListener("webglcontextrestored", function () {
      if (!lost) return;
      lost = false;
      gls = createGL(canvas);
      texW = 0;
      resize();
      kick();
    });

    // repaint the cards once the web font has loaded
    if (document.fonts) {
      if (document.fonts.addEventListener) {
        document.fonts.addEventListener("loadingdone", function () {
          if (disposed) return;
          texW = 0;
          resize();
          drawNow();
        });
      }
      try { document.fonts.load('300 40px "DM Sans"'); } catch (e) {}
    }

    drawNow();
    kick();

    /* ---------------- interaction ---------------- */
    wrap.addEventListener("pointerdown", function (e) {
      if (e.button > 0) return;
      if (wrap.setPointerCapture) wrap.setPointerCapture(e.pointerId);
      L.mode = "drag";
      L.dragX = e.clientX;
      L.downX = e.clientX;
      L.dragP = L.P;
      L.v = 0;
      L.moved = false;
      L.lastT = performance.now() / 1000;
      kick();
    });
    wrap.addEventListener("pointermove", function (e) {
      if (L.mode !== "drag") return;
      var r = wrap.getBoundingClientRect();
      var unitCss = Math.min(r.width / 720, r.height / 440);
      var now = performance.now() / 1000;
      var P = L.dragP - (e.clientX - L.dragX) / (unitCss * 300);
      var dt = Math.max(1 / 240, now - L.lastT);
      L.v = 0.6 * L.v + 0.4 * ((P - L.P) / dt);
      L.P = P;
      L.lastT = now;
      if (Math.abs(e.clientX - L.downX) > 5) L.moved = true;
      drawNow();
    });
    function pointerUp(e) {
      if (L.mode !== "drag") return;
      var now = performance.now() / 1000;
      L.nextAuto = now + gap;
      if (!L.moved) {
        L.mode = "rest";
        var r = wrap.getBoundingClientRect();
        var u = (e.clientX - r.left - r.width / 2) / Math.min(r.width / 720, r.height / 440);
        if (u > 168) request(lastIndex + 1);
        else if (u < -168) request(lastIndex - 1);
        return;
      }
      if (now - L.lastT > 0.08) L.v = 0;
      var target = Math.round(L.P + L.v * 0.16);
      var from = Math.round(L.dragP - DRIFT);
      L.to = target;
      L.mode = "spring";
      L.lastT = now;
      var next = lastIndex + (target - from);
      if (next !== lastIndex) {
        lastIndex = next;
        current = next;
        announce();
      }
      kick();
    }
    wrap.addEventListener("pointerup", pointerUp);
    wrap.addEventListener("pointercancel", pointerUp);
    wrap.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      request(lastIndex + (e.key === "ArrowRight" ? 1 : -1));
    });

    return {
      destroy: function () {
        disposed = true;
        if (raf) cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        document.removeEventListener("visibilitychange", onVis);
      }
    };
  }

  window.WarpCarousel = WarpCarousel;

  function init() {
    var nodes = document.querySelectorAll("[data-warp-carousel]");
    Array.prototype.forEach.call(nodes, function (el) {
      if (el.__warp) return;
      el.__warp = WarpCarousel(el, {
        background: el.getAttribute("data-background") || "#f1f7fc",
        ariaLabel: el.getAttribute("aria-label") || "Acts and rules highlights"
      });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
