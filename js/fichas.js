/* Preguntas, dibujos e informe de la geoquímica de rocas. Las piezas comunes (vistas, controles, informe) están en js/marco.js. */
/* global Marco, Rocas, Clasif, CIPW, Referencias, Graficos, Metodologia */
(function () {
  "use strict";
  var B = Rocas, M = Marco, D = M.D, sig = M.sig, esc = M.esc;
  var COLOR = { rocas: "#c5dc8a", nombre: "#ffd166", serie: "#ffa98f", trazas: "#c3b1f7", minerales: "#8fd4f5" };
  var OX = [["SiO2", "SiO₂"], ["TiO2", "TiO₂"], ["Al2O3", "Al₂O₃"], ["Fe2O3T", "Fe₂O₃ total"], ["MnO", "MnO"], ["MgO", "MgO"], ["CaO", "CaO"], ["Na2O", "Na₂O"], ["K2O", "K₂O"], ["P2O5", "P₂O₅"]];
  var sel = 0, nueva = {}, cual = "afm";
  function l() { return B.todas(); }
  function may() { return l().filter(function (r) { return r.tieneMayores; }); }
  function ree() { return l().filter(function (r) { return r.tieneREE; }); }
  function est() { return B.estado(); }
  function r() { var t = l(); sel = Math.max(0, Math.min(sel, t.length - 1)); return t[sel]; }
  function f(v, d) { return v === undefined || v === null || !isFinite(v) ? "—" : (+v).toFixed(d); }
  function May(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : ""; }
  function esEj() { return est().ej ? "Análisis publicados" : false; }
  function elegir(que) { var t = l(); return t.length > 1 ? M.lista("sel", que || "Roca", t.map(function (x, i) { return [i, x.nombre + (x.grupo ? ", " + x.grupo : "")]; }), sel) : ""; }
  function estilo(x) { return Graficos.estilos ? Graficos.estilos(B.grupos())[Graficos.grupoDe(x)].color : "#2b6fd6"; }

  // ---------------------------------------------------------------- dibujos
  // Color de la roca por su sílice: oscura si es básica, clara si es ácida.
  function tono(si) { var E = [[42, [58, 54, 66]], [50, [84, 80, 92]], [57, [138, 128, 130]], [65, [196, 178, 164]], [74, [238, 219, 200]]], k = 0; si = Math.max(42, Math.min(74, si)); while (k < 3 && si > E[k + 1][0]) k++; var a = E[k], b = E[k + 1], t = (si - a[0]) / (b[0] - a[0]); return "rgb(" + a[1].map(function (x, i) { return Math.round(x + (b[1][i] - x) * t); }).join(",") + ")"; }
  var TINTE = { SiO2: "#f3ecd8", Al2O3: "#9fc6f2", FeOT: "#e0452f", MgO: "#5fae4b", CaO: "#ffd166", Na2O: "#c3b1f7", K2O: "#ff9f7a", TiO2: "#6b5a78", otros: "#b9b3a8" }, NOMBRE = { SiO2: "SiO₂", Al2O3: "Al₂O₃", FeOT: "FeO total", MgO: "MgO", CaO: "CaO", Na2O: "Na₂O", K2O: "K₂O", TiO2: "TiO₂", otros: "Otros" };
  function partes(x) {
    var c = x && x.anh ? x.anh : { SiO2: 51, Al2O3: 15.5, FeOT: 10.5, MgO: 7.5, CaO: 10, Na2O: 2.8, K2O: 1, TiO2: 1.4 }, s = 0, o = ["SiO2", "Al2O3", "FeOT", "MgO", "CaO", "Na2O", "K2O", "TiO2"].map(function (k) { var v = Math.max(0, +c[k] || 0); s += v; return [k, v]; }); if (s < 99.9) o.push(["otros", 100 - s]); return o;
  }
  // Muestra de mano y, al lado, una columna con lo que pesa cada óxido.
  function mano(o, x, vacia) {
    var u = o.letra, si = x && x.anh ? x.anh.SiO2 : x ? +x.valores.SiO2 || 55 : 51, w = Math.min(o.w * 0.42, o.h * 0.95), cx = o.w * 0.27, cy = o.h * 0.52, k = w / 2, h = D.rect(0, 0, o.w, o.h, "#eef6dc") + D.rect(0, o.h * 0.86, o.w, o.h * 0.14, "#d9e6b8");
    var P = [[-0.95, 0.42], [-0.86, -0.18], [-0.45, -0.66], [0.16, -0.78], [0.66, -0.5], [0.96, 0.02], [0.8, 0.56], [0.2, 0.74], [-0.5, 0.7]].map(function (p) { return [cx + p[0] * k, cy + p[1] * k * 0.92]; }), c = vacia ? "#cfcabb" : tono(si);
    h += D.forma(P, c, D.borde(u * 0.26)) + D.forma([P[1], P[2], P[3], P[4], [cx + 0.1 * k, cy - 0.2 * k]], "#fff", "opacity='.22'") + D.trazo([P[1], [cx + 0.1 * k, cy - 0.2 * k], P[4]], D.tinta, u * 0.13, "opacity='.55'") + D.trazo([[cx + 0.1 * k, cy - 0.2 * k], P[7]], D.tinta, u * 0.13, "opacity='.55'");
    if (!vacia) { var q = partes(x), al = []; q.forEach(function (z) { for (var i = 0; i < Math.round(z[1] / 4); i++) al.push(z[0]); }); for (var i = 0; i < 26; i++) { var a = i * 2.39996, d = Math.sqrt((i + 0.5) / 26) * 0.66 * k, X = cx + d * Math.cos(a) * 1.05, Y = cy + d * Math.sin(a) * 0.8; h += D.rect(X - u * 0.32, Y - u * 0.2, u * 0.64, u * 0.4, TINTE[al[(i * 7) % al.length] || "SiO2"], "transform='rotate(" + (i * 47 % 180) + " " + D.n(X) + " " + D.n(Y) + ")' stroke='#1c1a3a' stroke-width='" + D.n(u * 0.07) + "'"); } }
    var x0 = o.w * 0.56, cw = u * (o.sinTexto ? 3.2 : 2.2), y0 = o.h * 0.07, H = o.h * 0.86, y = y0, ult = -1e9; if (o.sinTexto) x0 = o.w * 0.66;
    if (vacia) return D.svg(o, h + D.rect(x0, y0, cw, H, "#fff", D.borde(u * 0.2) + " stroke-dasharray='" + D.n(u * 0.5) + " " + D.n(u * 0.4) + "'") + (o.sinTexto ? "" : D.letra(x0 + cw + u * 0.6, o.h / 2, u * 0.95, "óxidos, en %", { a: "start", halo: false })), "Muestra de roca sin análisis");
    partes(x).forEach(function (z) { var t = H * z[1] / 100; h += D.rect(x0, y, cw, t, TINTE[z[0]], "stroke='#1c1a3a' stroke-width='" + D.n(u * 0.09) + "'"); if (!o.sinTexto && z[1] > 0.4) { var yy = Math.max(y + t / 2 + u * 0.3, ult + u * 1.12); if (yy < o.h - u * 0.2) { ult = yy; h += D.letra(x0 + cw + u * 0.6, yy, u * 0.88, NOMBRE[z[0]] + " " + sig(z[1], z[1] >= 10 ? 2 : 2) + " %", { a: "start", halo: false }); } } y += t; });
    return D.svg(o, h + D.rect(x0, y0, cw, H, "none", D.borde(u * 0.2)), "Muestra de roca y su composición en óxidos");
  }
  // TAS con cada campo de un color: el tono sigue a la sílice y los álcalis suben la calidez.
  var TASC = { Pc: "#8d97a8", B: "#9fb2c9", O1: "#b9c7a8", O2: "#cfd3a0", O3: "#ead9a0", R: "#ffe0b0", S1: "#b7a8cf", S2: "#c9b0c8", S3: "#dcb9b9", T: "#f2c4a6", U1: "#8fb8a8", U2: "#a9c6b4", U3: "#c4d1bb", Ph: "#e3d6c0", F: "#7fa59c" };
  function grafico(o, x0, x1, y0, y1, ex, ey) {
    var u = o.letra, a = u * (o.sinTexto ? 0.5 : 3), b = o.w - u * 0.7, c = u * 0.7, d = o.h - u * (o.sinTexto ? 0.5 : 2.5), g = { a: a, b: b, c: c, d: d, X: function (v) { return a + (v - x0) / (x1 - x0) * (b - a); }, Y: function (v) { return d - (v - y0) / (y1 - y0) * (d - c); } };
    g.fin = function (h, dice) {
      h += D.trazo([[a, c], [a, d], [b, d]], D.tinta, u * 0.2); if (!o.sinTexto) { var px = (x1 - x0) > 25 ? 10 : 5, py = (y1 - y0) > 8 ? 5 : (y1 - y0) > 3 ? 1 : 0.5, v; for (v = Math.ceil(x0 / px) * px; v <= x1; v += px) h += D.letra(Math.min(g.X(v), b - u * 0.5), d + u * 1, u * 0.8, String(v), { halo: false, peso: 600 }); for (v = Math.ceil(y0 / py) * py; v <= y1 - py * 0.2; v += py) h += D.letra(a - u * 0.35, g.Y(v) + u * 0.3, u * 0.8, String(+v.toFixed(1)), { a: "end", halo: false, peso: 600 });
        h += D.letra((a + b) / 2, o.h - u * 0.45, u * 0.88, ex, { halo: false, peso: 600 }) + "<g transform='translate(" + D.n(u * 0.95) + " " + D.n((c + d) / 2) + ") rotate(-90)'>" + D.letra(0, 0, u * 0.88, ey, { halo: false, peso: 600 }) + "</g>"; } return D.svg(o, D.rect(0, 0, o.w, o.h, "#fff") + h, dice); };
    return g;
  }
  function recorta(o, g, h) { var id = "rec" + (++recorta.n); return "<clipPath id='" + id + "'>" + D.rect(g.a, g.c, g.b - g.a, g.d - g.c, "#000") + "</clipPath><g clip-path='url(#" + id + ")'>" + h + "</g>"; } recorta.n = 0;
  function pts(o, g, lista, xy, x) { var u = o.letra, h = "", s = null; lista.forEach(function (q) { var p = xy(q); if (!p || !isFinite(p[0]) || !isFinite(p[1])) return; if (q === x) { s = p; return; } h += D.circ(g.X(p[0]), g.Y(p[1]), u * (lista.length > 30 ? 0.24 : 0.34), estilo(q), "stroke='#1c1a3a' stroke-width='" + D.n(u * 0.07) + "'"); }); if (s) h += D.estrella(g.X(s[0]), g.Y(s[1]), u * 0.85); return h; }
  function tas(o, lista, x) {
    var u = o.letra, ym = 16; lista.forEach(function (q) { if (q.tas) ym = Math.max(ym, q.tas.alc + 1); }); var g = grafico(o, 37, 79, 0, ym, "SiO₂ (%)", "Na₂O + K₂O (%)"), h = "", campo = x && x.nombreIUGS && x.nombreIUGS.campo ? x.nombreIUGS.campo.id : "";
    Clasif.CAMPOS_TAS.forEach(function (c) { h += D.forma(c.poli.map(function (p) { return [g.X(p[0]), g.Y(p[1])]; }), TASC[c.id], "stroke='#1c1a3a' stroke-width='" + D.n(u * (c.id === campo ? 0.2 : 0.08)) + "'" + (campo && c.id !== campo ? " opacity='.6'" : "")); });
    h += pts(o, g, lista, function (q) { return q.tas ? [q.tas.SiO2, q.tas.alc] : null; }, x); if (!o.sinTexto) { if (!x) [["B", 48.5, 2.2, "Basalto"], ["O2", 60, 3, "Andesita"], ["O3", 67, 2.4, "Dacita"], ["R", 74, 9, "Riolita"], ["T", 63.5, 11, "Traquita"], ["Ph", 55, 14.6, "Fonolita"]].forEach(function (t) { h += D.letra(g.X(t[1]), g.Y(t[2]), u * 0.85, t[3], { halo: TASC[t[0]] }); }); else if (x.tas) h += D.placa(g.X(x.tas.SiO2), g.Y(x.tas.alc) - u * 1.5, u * 0.9, x.nombre, o); }
    return g.fin(recorta(o, g, h), "Diagrama de álcalis contra sílice, con la roca elegida");
  }
  function afm(o, lista, x) {
    var u = o.letra, H = o.h - u * (o.sinTexto ? 1.2 : 3.6), lado = Math.min(H / 0.866, o.w - u * 4), alt = lado * 0.866, x0 = (o.w - lado) / 2, yb = u * (o.sinTexto ? 0.6 : 1.7) + (H - alt) / 2 + alt, T = function (p) { var s = p[0] + p[1] + p[2]; return [x0 + lado * (p[2] + p[1] / 2) / s, yb - alt * p[1] / s]; }, h = D.rect(0, 0, o.w, o.h, "#fff");
    var L = Clasif.IRVINE_AFM.map(T), a = T([100, 0, 0]), b = T([0, 0, 100]), c = T([0, 100, 0]); h += D.forma([a, b, c], "#ffd9c9") + D.forma([T([75, 25, 0])].concat(L, [T([15, 35, 50]), b, a]), "#cfe3f7") + D.trazo(L, ROJO, u * 0.24) + D.forma([a, b, c], "none", D.borde(u * 0.2));
    lista.concat(x ? [x] : []).forEach(function (q, i) { if (!q.afm || (q === x && i < lista.length)) return; var p = T([q.afm.A, q.afm.F, q.afm.M]); h += q === x ? D.estrella(p[0], p[1], u * 0.85) : D.circ(p[0], p[1], u * (lista.length > 30 ? 0.24 : 0.34), estilo(q), "stroke='#1c1a3a' stroke-width='" + D.n(u * 0.07) + "'"); });
    if (!o.sinTexto) h += D.letra(a[0] - u * 0.2, a[1] + u * 1.15, u * 0.88, "álcalis", { halo: false }) + D.letra(b[0] + u * 0.2, b[1] + u * 1.15, u * 0.88, "MgO", { halo: false }) + D.letra(c[0], c[1] - u * 0.5, u * 0.88, "FeO total", { halo: false }) + D.letra(c[0] + lado * 0.03, c[1] + alt * 0.34, u * 0.85, "toleítica", { halo: "#ffd9c9" }) + D.letra(c[0] - lado * 0.06, yb - alt * 0.12, u * 0.85, "calcoalcalina", { halo: "#cfe3f7" });
    return D.svg(o, h, "Triángulo AFM con el límite entre series");
  } var ROJO = "#e0452f";
  function k2o(o, lista, x) {
    var u = o.letra, ym = 5; lista.forEach(function (q) { if (q.anh) ym = Math.max(ym, q.anh.K2O + 0.5); }); var g = grafico(o, 46, 78, 0, ym, "SiO₂ (%)", "K₂O (%)"), P = est().k2o === "lm89" ? Clasif.LM89 : Clasif.PT76, C = ["#cfe3f7", "#d6ecd0", "#ffe9b8", "#ffd0bf"], n = est().k2o === "lm89" ? ["bajo K", "medio K", "alto K"] : ["bajo K", "calcoalcalina", "calcoalcalina alto K", "shoshonítica"], ks = ["bajoK", "altoK", "shosh"].filter(function (k) { return P[k]; });
    // El color de fondo es solo guía: se prolonga hasta los bordes, el límite publicado es la línea.
    var h = D.rect(g.a, g.c, g.b - g.a, g.d - g.c, C[ks.length]); for (var i = ks.length - 1; i >= 0; i--) { var q = P[ks[i]], e = q[q.length - 1], z = q[q.length - 2], y2 = e[1] + (e[1] - z[1]) / (e[0] - z[0]) * (78 - e[0]); h += D.forma([[g.X(46), g.Y(q[0][1])]].concat(q.map(function (p) { return [g.X(p[0]), g.Y(p[1])]; }), [[g.X(78), g.Y(y2)], [g.X(78), g.Y(0)], [g.X(46), g.Y(0)]]), C[i]) + D.trazo(q.map(function (p) { return [g.X(p[0]), g.Y(p[1])]; }), ROJO, u * 0.2); }
    h += pts(o, g, lista, function (t) { return t.anh ? [t.anh.SiO2, t.anh.K2O] : null; }, x); if (!o.sinTexto) [[72, 0.55], [71, 2.1], [72, 3.75], [56, 4.4]].slice(0, n.length).forEach(function (p, j) { h += D.letra(g.X(p[0]), g.Y(p[1]), u * 0.82, n[j], { halo: C[j] }); }); return g.fin(recorta(o, g, h), "Potasio contra sílice, con las series");
  }
  function shand(o, lista, x) {
    var u = o.letra, xm = 1.6, ym = 3; lista.forEach(function (q) { if (isFinite(q.ACNK)) xm = Math.max(xm, q.ACNK + 0.1); if (isFinite(q.ANK)) ym = Math.max(ym, q.ANK + 0.2); }); var g = grafico(o, 0.4, xm, 0.4, ym, "Al / (Ca + Na + K)", "Al / (Na + K)"), h = D.rect(g.a, g.c, g.b - g.a, g.d - g.c, "#d6ecd0");
    h = D.rect(g.a, g.c, g.X(1) - g.a, g.d - g.c, "#d6ecd0") + D.rect(g.X(1), g.c, g.b - g.X(1), g.d - g.c, "#ffe9b8") + D.rect(g.a, g.Y(1), g.b - g.a, g.d - g.Y(1), "#c3b1f7") + D.trazo([[g.X(1), g.c], [g.X(1), g.Y(1)]], ROJO, u * 0.2) + D.trazo([[g.a, g.Y(1)], [g.b, g.Y(1)]], ROJO, u * 0.2);
    h += pts(o, g, lista, function (t) { return [t.ACNK, t.ANK]; }, x); if (!o.sinTexto) h += D.letra(g.X(0.7), g.Y(ym * 0.88), u * 0.85, "metaluminosa", { halo: "#d6ecd0" }) + D.letra(g.X(1 + (xm - 1) / 2), g.Y(ym * 0.88), u * 0.85, "peraluminosa", { halo: "#ffe9b8" }) + D.letra(g.X(0.72), g.Y(0.62), u * 0.85, "peralcalina", { halo: "#c3b1f7" }); return g.fin(recorta(o, g, h), "Saturación en alúmina");
  }
  var REE = ["La", "Ce", "Pr", "Nd", "Sm", "Eu", "Gd", "Tb", "Dy", "Ho", "Er", "Tm", "Yb", "Lu"];
  function patron(o, filas, i0) { // filas: [[valores normalizados], color]
    var u = o.letra, t = []; filas.forEach(function (z) { z[0].forEach(function (v) { if (v > 0) t.push(v); }); }); var a = t.length ? Math.floor(Math.log10(Math.min.apply(null, t)) + 0.05) : 0, b = t.length ? Math.ceil(Math.log10(Math.max.apply(null, t)) - 0.02) : 3; if (b <= a) b = a + 1;
    var x0 = u * (o.sinTexto ? 0.6 : 3.3), x1 = o.w - u * 1, y0 = u * 0.8, y1 = o.h - u * (o.sinTexto ? 0.6 : 1.7), X = function (i) { return x0 + (i + 0.5) / 14 * (x1 - x0); }, Y = function (v) { return y1 - (Math.log10(v) - a) / (b - a) * (y1 - y0); }, h = D.rect(0, 0, o.w, o.h, "#fff"), e, k;
    h += D.rect(X(5) - (x1 - x0) / 28, y0, (x1 - x0) / 14, y1 - y0, "#efe8ff"); for (e = a; e <= b; e++) { h += D.trazo([[x0, Y(Math.pow(10, e))], [x1, Y(Math.pow(10, e))]], "#c9c4d8", u * 0.11); if (!o.sinTexto) h += D.letra(x0 - u * 0.4, Y(Math.pow(10, e)) + u * 0.3, u * 0.82, String(+Math.pow(10, e).toPrecision(1)), { a: "end", halo: false, peso: 600 }); if (e < b) for (k = 2; k < 10; k++) h += D.trazo([[x0, Y(k * Math.pow(10, e))], [x1, Y(k * Math.pow(10, e))]], "#efecf5", u * 0.06); }
    if (!o.sinTexto) REE.forEach(function (n, i) { h += D.letra(X(i), o.h - u * 0.5, u * (o.w / u < 34 ? 0.66 : 0.85), n, { halo: false }); });
    filas.forEach(function (z, j) { var s = [], m = j === i0; z[0].forEach(function (v, i) { if (v > 0) s.push([X(i), Y(v)]); }); if (s.length > 1) h += D.trazo(s, m ? D.tinta : z[1], u * (m ? 0.5 : 0.15), m ? "" : "opacity='.75'") + (m ? D.trazo(s, z[1], u * 0.26) : ""); if (m || o.sinTexto) s.forEach(function (p) { h += D.circ(p[0], p[1], u * 0.3, z[1], D.borde(u * 0.1)); }); });
    h += D.trazo([[x0, y0], [x0, y1], [x1, y1]], D.tinta, u * 0.2); return D.svg(o, h, "Tierras raras normalizadas, de La a Lu");
  }
  function norm(x) { return REE.map(function (e) { return Referencias.normalizar(x.trazas, est().reeNorm, [e])[0]; }); }
  function arana(o, x) { var t = ree(), i = t.indexOf(x); return patron(o, t.map(function (q) { return [norm(q), estilo(q)]; }), i); }
  // Lámina delgada: cada grano es un mineral de la norma, en la proporción calculada.
  var MIN = { Q: ["cuarzo", "#f7f3e6"], Or: ["ortoclasa", "#ffb9a3"], Pl: ["plagioclasa", "#cddcf0"], Ne: ["nefelina", "#c8ecc0"], Di: ["diópsido", "#4fa36b"], Hy: ["hiperstena", "#c08a4a"], Ol: ["olivino", "#b4d13c"], Op: ["óxidos de Fe y Ti", "#2b2838"], Ap: ["apatito", "#7fd3e8"], Ot: ["otros", "#c9c1d9"] };
  function modal(x) { var p = x.norma.pct, o = { Q: p.Q, Or: p.Or, Pl: p.Ab + p.An, Ne: p.Ne + p.Lc + p.Kp, Di: p.Di + p.Wo, Hy: p.Hy, Ol: p.Ol, Op: p.Mt + p.Hm + p.Il, Ap: p.Ap }, s = 0, l2 = Object.keys(o).map(function (k) { s += o[k] || 0; return [k, o[k] || 0]; }); l2.push(["Ot", Math.max(0, x.norma.suma - s)]); return l2.filter(function (z) { return z[1] > 0.05; }).sort(function (a, b) { return b[1] - a[1]; }); }
  function lamina(o, lista) {
    var u = o.letra, R = o.h * 0.44, cx = o.sinTexto ? o.w / 2 : Math.max(R + u, o.w * 0.29), cy = o.h / 2, h = D.rect(0, 0, o.w, o.h, "#dfeef8") + D.circ(cx, cy, R, "#fff"), cel = [], paso = R / 6.2, i, j, id = "rec" + (++recorta.n);
    for (j = -7; j <= 7; j++) for (i = -7; i <= 7; i++) { var x = (i + (j % 2 ? 0.5 : 0)) * paso * 1.02, y = j * paso * 0.88; if (Math.hypot(x, y) < R + paso * 0.6) cel.push([x, y]); }
    var tot = lista.reduce(function (s, z) { return s + z[1]; }, 0) || 1, ac = 0, orden = cel.map(function (_, k) { return k; }).sort(function (a, b) { return (a * 7919 % 211) - (b * 7919 % 211); }), quien = [], k = 0; lista.forEach(function (z) { ac += z[1] / tot * cel.length; while (k < Math.round(ac) && k < cel.length) quien[orden[k++]] = z[0]; });
    function az(n) { var v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); }
    h += "<clipPath id='" + id + "'>" + D.circ(cx, cy, R, "#000") + "</clipPath><g clip-path='url(#" + id + ")'>" + cel.map(function (c, n) { var p = []; for (var t = 0; t < 7; t++) { var a = t / 7 * Math.PI * 2 + az(n) * 2, d = paso * (0.62 + 0.14 * az(n * 7 + t)); p.push([cx + c[0] + d * Math.cos(a), cy + c[1] + d * Math.sin(a)]); } return D.forma(p, (MIN[quien[n]] || MIN.Ot)[1], "stroke='#1c1a3a' stroke-width='" + D.n(u * 0.1) + "' stroke-linejoin='round'"); }).join("") + "</g>" + D.circ(cx, cy, R, "none", D.borde(u * 0.3));
    if (!o.sinTexto) { var n = Math.min(lista.length, Math.floor((o.h - u) / (u * 1.55))), y1 = o.h / 2 - n * u * 0.775 + u * 0.8, xx = cx + R + u * 1.4; lista.slice(0, n).forEach(function (z, q) { var yy = y1 + q * u * 1.55; h += D.rect(xx, yy - u * 0.5, u * 0.9, u * 0.9, MIN[z[0]][1], D.borde(u * 0.12) + " rx='" + D.n(u * 0.2) + "'") + D.letra(xx + u * 1.35, yy + u * 0.28, u * 0.9, MIN[z[0]][0] + " " + sig(z[1], 2) + " %", { a: "start", halo: false }); }); }
    return D.svg(o, h, "Lámina con los minerales de la norma en su proporción");
  }

  function sin(t) { return { tit: t, vacio: l().length ? "Faltan óxidos mayores" : "Falta un análisis", nota: l().length ? "Hacen falta SiO₂, Al₂O₃, hierro, MgO, CaO, Na₂O y K₂O." : "Ponlo en Las rocas." }; }
  function av(x) { return x.avisos && x.avisos.length ? x.avisos[0] : ""; }
  function conMay() { var x = r(); if (x && !x.tieneMayores && may().length) sel = l().indexOf(may()[0]); }
  function guarda(k) { return function (t) { if (!t.trim()) { delete nueva[k]; return; } var x = M.leer(t); if (!(x >= 0 && x <= 100)) return "Escribe un porcentaje entre 0 y 100."; nueva[k] = x; }; }

  var F = {
    rocas: {
      nombre: "Las rocas", da: "Lo que midió el laboratorio", panel: "datos", banda: "Tabla de análisis, opciones de cálculo y grupos.",
      pregunta: function () { return "¿Qué midió el laboratorio?"; },
      estado: function () { var n = l().length; return { hay: n > 0, texto: n ? M.plural(n, "roca", "rocas") + (B.grupos().length > 1 ? " en " + B.grupos().length + " grupos" : "") : "", falta: "Agregar" }; },
      datos: function () {
        var g = []; for (var i = 0; i < OX.length; i += 2) g.push(M.dos(M.campo(OX[i][0], OX[i][1], nueva[OX[i][0]], "%"), M.campo(OX[i + 1][0], OX[i + 1][1], nueva[OX[i + 1][0]], "%")));
        return elegir() + "<details class='f-mas-campos'" + (l().length && !Object.keys(nueva).length ? "" : " open") + "><summary>Agregar una roca</summary>" + M.texto("n", "Nombre", nueva.n || "", "Por ejemplo, R-01") + g.join("") + M.accion("agrega", "Agregar roca") + "</details>" + M.et("O pega la tabla del laboratorio, con los títulos de las columnas.") + M.pega("texto", est().texto, "Muestra;SiO2;Al2O3;Fe2O3T;MgO;CaO;Na2O;K2O\nR-01;52.1;16.4;9.8;6.2;9.1;3.1;0.9", 4, "Tabla de análisis") + "<div class='f-chips'>" + M.chip("abrir", "", "Abrir CSV o Excel", false) + "</div>";
      },
      escena: function (o) { return mano(o, r(), !r()); }, ejemplo: esEj,
      resultado: function () {
        var x = r(); if (!x) return { tit: "Tus rocas", vacio: est().texto.trim() ? "No entiendo la tabla" : "Sin análisis", nota: "Con una sola roca ya sale el nombre.", aviso: B.avisos()[0] };
        if (!x.tieneMayores) return { tit: esc(x.nombre), valor: String(Object.keys(x.valores).length), u: "elementos", nota: "Faltan óxidos mayores: solo se dibujan las trazas.", aviso: B.avisos()[0] };
        return { tit: "La sílice de " + esc(x.nombre) + " es", valor: f(x.anh.SiO2, 1), u: "%", nota: (x.anh.SiO2 < 45 ? "Es ultrabásica" : x.anh.SiO2 < 52 ? "Es básica" : x.anh.SiO2 <= 63 ? "Es intermedia" : "Es ácida") + ". Sin contar agua ni gases. El análisis suma " + f(x.sumaAnalitica, 1) + " %.", aviso: x.sumaAnalitica < 97 || x.sumaAnalitica > 102 ? "La suma se aleja de 100: revisa el análisis o los volátiles." : B.avisos()[0] };
      },
      acciones: Object.assign({
        sel: function (v) { sel = +v; }, n: function (t) { nueva.n = t.trim(); }, texto: function (t) { B.texto(t); }, abrir: function () { B.archivo(); return false; },
        agrega: function () { var v = {}; OX.forEach(function (z) { if (nueva[z[0]] !== undefined) v[z[0]] = nueva[z[0]]; }); if (!(v.SiO2 > 0)) return "Pon al menos la sílice, SiO₂."; var e = B.agregar(nueva.n || "Roca " + (l().length + 1), v); if (e) return e; nueva = {}; sel = l().length - 1; }
      }, OX.reduce(function (o, z) { o[z[0]] = guarda(z[0]); return o; }, {})),
      arte: function (o) { return mano(o, null); }
    },
    nombre: {
      nombre: "El nombre", da: "Qué roca volcánica es", panel: "nombre", banda: "Diagrama TAS y clasificación de cada muestra.",
      alAbrir: conMay, pregunta: function () { return "¿Qué roca es?"; },
      estado: function () { var m = may(); if (!m.length) return { hay: false }; var n = []; m.forEach(function (x) { if (n.indexOf(x.nombreIUGS.nombre) < 0) n.push(x.nombreIUGS.nombre); }); return { hay: true, texto: n.length === 1 ? n[0] : n.length + " nombres distintos" }; },
      datos: function () { var x = r(); return elegir() + M.et("El nombre sale de la sílice y los álcalis, sodio más potasio, sin contar volátiles.") + (x && x.tieneMayores ? "<div class='f-lista'><div class='f-dato'><b>" + f(x.tas.SiO2, 1) + " %</b><span>sílice</span></div><div class='f-dato'><b>" + f(x.tas.alc, 1) + " %</b><span>álcalis</span></div></div>" + (x.nombreIUGS.detalle.length ? M.pista("Se decide con: " + esc(x.nombreIUGS.detalle.join("; ")) + ".") : "") : "") + M.pista("Sirve para rocas volcánicas frescas. Una roca plutónica se nombra por sus minerales."); },
      escena: function (o) { return tas(o, may(), r() && r().tieneMayores ? r() : null); }, ejemplo: esEj, ejArriba: "der",
      resultado: function () { var x = r(); if (!x || !x.tieneMayores) return sin("El nombre"); return { tit: esc(x.nombre) + " es", valor: esc(x.nombreIUGS.nombre), clase: "nombre", nota: x.serieTAS ? "De la serie " + x.serieTAS + "." : "", aviso: av(x) }; },
      acciones: { sel: function (v) { sel = +v; } },
      arte: function (o) { return tas(o, [], null); }
    },
    serie: {
      nombre: "La serie", da: "De qué familia de magmas viene", panel: "mayores", banda: "AFM, K₂O contra SiO₂, Shand, índices y Harker.",
      alAbrir: conMay, pregunta: function () { return "¿De qué familia viene?"; },
      estado: function () { var m = may(), x = r(); return { hay: m.length > 0, texto: x && x.tieneMayores ? May(x.serieAFM || x.serieK || x.shand) : m.length ? M.plural(m.length, "roca", "rocas") : "" }; },
      datos: function () { var x = r(); return elegir() + M.chips("cual", [["afm", "Hierro"], ["k2o", "Potasio"], ["shand", "Aluminio"]], cual, "Mirar por") + (x && x.tieneMayores ? "<div class='f-lista'>" + [[x.serieAFM || "sin límite aquí", "por el hierro, AFM"], [x.serieK || "fuera de rango", "por el potasio"], [x.shand, "por el aluminio"], [f(x.mg, 0), "Mg#, número de magnesio"]].map(function (z) { return "<div class='f-dato'><b>" + esc(May(z[0])) + "</b><span>" + z[1] + "</span></div>"; }).join("") + "</div>" : "") + M.pista("La línea roja es el límite publicado; el color sigue hasta el borde solo como guía."); },
      escena: function (o) { var x = r() && r().tieneMayores ? r() : null; return { afm: afm, k2o: k2o, shand: shand }[cual](o, may(), x); }, ejemplo: esEj, ejArriba: "der",
      resultado: function () { var x = r(); if (!x || !x.tieneMayores) return sin("La serie"); var v = cual === "afm" ? x.serieAFM : cual === "k2o" ? x.serieK : x.shand; return { tit: esc(x.nombre) + (cual === "shand" ? ", por su aluminio, es" : " es de la serie"), valor: v ? esc(May(v)) : null, vacio: v ? null : "Sin límite publicado aquí", clase: "nombre", nota: cual === "afm" ? "Las toleíticas se enriquecen en hierro; las calcoalcalinas no." : cual === "k2o" ? "Compara el potasio con la sílice." : "Compara el aluminio con calcio, sodio y potasio.", aviso: cual === "shand" ? "" : "Es un nombre químico. Por sí solo no prueba el ambiente tectónico." }; },
      acciones: { sel: function (v) { sel = +v; }, cual: function (v) { cual = v; } },
      arte: function (o) { return afm(o, [], null); }
    },
    trazas: {
      nombre: "Las trazas", da: "La huella de las tierras raras", panel: "trazas", banda: "Tierras raras y multielementos normalizados.",
      alAbrir: function () { var x = r(); if (x && !x.tieneREE && ree().length) sel = l().indexOf(ree()[0]); },
      pregunta: function () { return "¿Qué huella dejan las trazas?"; },
      estado: function () { var t = ree(); return { hay: t.length > 0, texto: t.length ? M.plural(t.length, "roca", "rocas") + " con tierras raras" : "", falta: "Faltan" }; },
      datos: function () { var x = r(), i = x && x.tieneREE ? Referencias.indicesREE(x.trazas, est().reeNorm) : null; return elegir() + M.lista("norm", "Comparar con", Referencias.NORMALIZADORES_REE.map(function (k) { return [k, Referencias.REF[k].nombre]; }), est().reeNorm) + (i ? "<div class='f-lista'>" + [[f(i.sumaREE, 0) + " ppm", "suma de tierras raras"], [f(i.LaSm, 1), "La/Sm, las livianas"], [f(i.GdYb, 1), "Gd/Yb, las pesadas"], [f(i.EuEu, 2), "Eu/Eu*"]].map(function (z) { return "<div class='f-dato'><b>" + z[0] + "</b><span>" + z[1] + "</span></div>"; }).join("") + "</div>" : "") + M.pista("Pega columnas como La, Ce, Nd, Sm, Eu, Gd, Yb, en ppm."); },
      escena: function (o) { return arana(o, r()); }, ejemplo: esEj, ejArriba: "der",
      resultado: function () {
        var x = r(); if (!x || !x.tieneREE) return { tit: "Las trazas", vacio: ree().length ? "Esta roca no las tiene" : "Faltan tierras raras", nota: "Hacen falta al menos tres, en ppm." }; var i = Referencias.indicesREE(x.trazas, est().reeNorm), e = i.EuEu;
        return { tit: "(La/Yb) de " + esc(x.nombre), valor: f(i.LaYb, i.LaYb < 10 ? 2 : 1), nota: (i.LaYb > 1.2 ? "Tiene más tierras raras livianas que pesadas." : i.LaYb < 0.8 ? "Está empobrecida en tierras raras livianas." : "Su patrón es casi plano.") + (isFinite(e) ? e < 0.95 ? " Le falta europio, como cuando se separa plagioclasa." : e > 1.05 ? " Le sobra europio, como cuando se acumula plagioclasa." : " Sin anomalía de europio." : "") };
      },
      acciones: { sel: function (v) { sel = +v; }, norm: function (v) { B.cambiar(function (s) { s.reeNorm = v; }); } },
      arte: function (o) { return patron(o, [[[120, 90, 68, 50, 28, 14, 18, 15, 12, 10.5, 9.5, 9, 8.6, 8.4], "#e0452f"], [[9, 11, 13, 14.5, 16, 16.5, 17, 17, 17, 17, 17, 17, 17, 17], "#2b6fd6"]], -1); }
    },
    minerales: {
      nombre: "Los minerales", da: "Los que saldrían al cristalizar", panel: "norma", banda: "Norma CIPW y la composición con que se calculó.",
      alAbrir: conMay, pregunta: function () { return "¿Qué minerales tendría?"; },
      estado: function () { var x = r(), m = x && x.tieneMayores ? modal(x) : []; return { hay: may().length > 0, texto: m.length ? May(MIN[m[0][0]][0]) + " y " + MIN[m[1][0]][0] : may().length ? M.plural(may().length, "roca", "rocas") : "" }; },
      datos: function () { var x = r(); return elegir() + M.et("Es la norma CIPW: los minerales secos que saldrían del análisis si el magma cristalizara despacio.") + (x && x.tieneMayores ? "<div class='f-lista'>" + [[f(x.norma.indices.DI, 0), "índice de diferenciación"], [f(x.norma.indices.anPlag, 0) + " %", "anortita en la plagioclasa"]].map(function (z) { return "<div class='f-dato'><b>" + z[0] + "</b><span>" + z[1] + "</span></div>"; }).join("") + "</div>" : "") + M.lista("fe", "Hierro oxidado según", [["lemaitre-v", "Le Maitre (1976), volcánicas"], ["lemaitre-p", "Le Maitre (1976), plutónicas"], ["medido", "FeO y Fe₂O₃ medidos"]].concat(est().fe === "razon" || est().fe === "fe3" ? [[est().fe, "Un valor fijo"]] : []), est().fe) + M.pista("No son los minerales que se ven al microscopio, aunque se parezcan."); },
      escena: function (o) { var x = r(); return x && x.tieneMayores ? lamina(o, modal(x)) : (o.sinTexto = true, lamina(o, [["Ot", 100]])); }, ejemplo: esEj,
      resultado: function () { var x = r(); if (!x || !x.tieneMayores) return sin("Los minerales"); var m = modal(x), p = x.norma.pct; return { tit: "Lo que más tendría " + esc(x.nombre), valor: May(MIN[m[0][0]][0]), clase: "nombre", filas: [[f(m[0][1], 0) + " %", "", ""]].slice(0, 0), nota: f(m[0][1], 0) + " % del peso. " + (p.Q > 0.05 ? "Tiene cuarzo normativo: le sobra sílice." : p.Ne > 0.05 ? "Tiene nefelina normativa: le falta sílice." : "Ni cuarzo ni nefelina: la sílice alcanza justo."), aviso: av(x) }; },
      acciones: { sel: function (v) { sel = +v; }, fe: function (v) { B.cambiar(function (s) { s.fe = v; }); } },
      arte: function (o) { return lamina(o, [["Pl", 48], ["Di", 18], ["Hy", 14], ["Ol", 9], ["Op", 8], ["Ap", 3]]); }
    }
  };
  F.minerales.resultado = (function (g) { return function () { var z = g(); delete z.filas; return z; }; })(F.minerales.resultado);

  // ---------------------------------------------------------------- informe
  var EJ = { suites: "cuatro suites volcánicas (Beier et al., 2008; Holm et al., 2006; Agostini et al., 2006; Marshall et al., 2009)", referencias: "N-MORB, E-MORB y OIB de Sun y McDonough (1989)", todo: "cuatro suites volcánicas (Beier et al., 2008; Holm et al., 2006; Agostini et al., 2006; Marshall et al., 2009) y las composiciones de Sun y McDonough (1989)" };
  function informe(ancho) {
    B.alDia();
    var t = l(), m = may(), re = ree(), cif = [], sec = [], sup = [], fal = [], rev = B.avisos().slice(), bien = [], refs = [], tb, x = r(), T = 30, corta = function (a) { return a.length > T ? "<p class='nota'>Se muestran " + T + " de " + a.length + "; todas están en el CSV.</p>" : ""; };
    var uno = m.length === 1 ? m[0] : null; cif.push(["rocas", "Rocas", String(t.length), ""]);
    if (uno) cif.push(["rocas", "Sílice", f(uno.anh.SiO2, 1), "%"], ["nombre", "Nombre", uno.nombreIUGS.nombre, ""]);
    if (m.length) {
      if (m.length > 1) { var cta = {}, si = m.map(function (q) { return q.anh.SiO2; }); m.forEach(function (q) { cta[q.nombreIUGS.nombre] = (cta[q.nombreIUGS.nombre] || 0) + 1; }); var ord = Object.keys(cta).sort(function (a, b) { return cta[b] - cta[a]; }); cif.push(["rocas", "Sílice", f(Math.min.apply(null, si), 1) + " a " + f(Math.max.apply(null, si), 1), "%"], ["nombre", "La más común", ord[0], ""]); }
      var gr = B.grupos(), col = [["Roca"]].concat(gr.length > 1 ? [["Grupo"]] : []), pon = function (q) { return [q.nombre].concat(gr.length > 1 ? [q.grupo || "—"] : []); };
      tb = M.tabla(col.concat(OX.map(function (z) { return [z[0] === "Fe2O3T" ? "FeO total" : z[1], 1]; })), m.slice(0, T).map(function (q) { return pon(q).concat(OX.map(function (z) { return f(q.anh[z[0] === "Fe2O3T" ? "FeOT" : z[0]], 2); })); }));
      sec.push({ t: "Las rocas", html: (uno ? M.figura(mano(M.caja(ancho, 380), uno), "Óxidos sin volátiles, llevados a 100 %.") : "<p>Óxidos sin volátiles, llevados a 100 %.</p>") + tb.html + corta(m), txt: tb.txt });
      tb = M.tabla(col.concat([["Nombre"], ["Sílice (%)", 1], ["Álcalis (%)", 1], ["Serie"]]), m.slice(0, T).map(function (q) { return pon(q).concat([q.nombreIUGS.nombre + (q.nombreIUGS.sub ? ", " + q.nombreIUGS.sub : ""), f(q.tas.SiO2, 1), f(q.tas.alc, 1), q.serieTAS || "—"]); }));
      sec.push({ t: "El nombre", html: M.figura(tas(M.caja(ancho, 460), m, uno), "Cada color de fondo es un campo del diagrama TAS (Le Bas et al., 1986)." + (gr.length > 1 ? " Cada color de punto es un grupo." : "")) + (gr.length > 1 ? leyenda(gr) : "") + tb.html + corta(m), txt: tb.txt });
      tb = M.tabla(col.concat([["AFM"], ["K₂O–SiO₂"], ["Alúmina"], ["Mg#", 1], ["A/CNK", 1]]), m.slice(0, T).map(function (q) { return pon(q).concat([q.serieAFM || "—", q.serieK || "—", q.shand, f(q.mg, 0), f(q.ACNK, 2)]); }));
      sec.push({ t: "La serie", html: M.figura(afm(M.caja(ancho, 420), m, uno), "Línea roja: límite de Irvine y Baragar (1971). El color sigue hasta el borde solo como guía.") + M.figura(k2o(M.caja(ancho, 380), m, uno), "Límites de " + (est().k2o === "lm89" ? "Le Maitre et al. (1989)." : "Peccerillo y Taylor (1976).")) + tb.html + corta(m), txt: tb.txt });
      if (uno) cif.push(["serie", "Serie", May(uno.serieAFM || uno.serieK || uno.shand), ""]);
      var ks = ["Q", "Or", "Pl", "Ne", "Di", "Hy", "Ol", "Op", "Ap", "Ot"].filter(function (k) { return m.some(function (q) { return modal(q).some(function (z) { return z[0] === k; }); }); });
      tb = M.tabla(col.concat(ks.map(function (k) { return [May(MIN[k][0]) + " (%)", 1]; })), m.slice(0, T).map(function (q) { var o = {}; modal(q).forEach(function (z) { o[z[0]] = z[1]; }); return pon(q).concat(ks.map(function (k) { return o[k] ? f(o[k], 1) : "—"; })); }));
      sec.push({ t: "Los minerales", html: (uno ? M.figura(lamina(M.caja(ancho, 380), modal(uno)), "Granos en la proporción de la norma. No es una foto de la roca.") : "") + tb.html + corta(m) + "<p class='nota'>Norma CIPW, en % del peso.</p>", txt: tb.txt }); if (uno) cif.push(["minerales", "Mineral principal", May(MIN[modal(uno)[0][0]][0]), ""]);
      refs.push("Le Bas, M. J., Le Maitre", "Le Maitre, R. W. (ed.) et al. (2002)", "Irvine", "Rickwood", est().k2o === "lm89" ? "Le Maitre, R. W. (ed.) et al. (1989)" : "Peccerillo", "Maniar", "Cross", "Verma, S. P., Torres-Alvarado, I. S. y Velasco"); if (/lemaitre/.test(est().fe)) refs.push("Le Maitre, R. W. (1976)");
      sup.push("Las rocas son volcánicas y están frescas: la alteración mueve sodio, potasio y calcio.", est().fe === "medido" ? "El hierro se repartió con FeO y Fe₂O₃ medidos donde los hay." : /lemaitre/.test(est().fe) ? "El hierro se repartió entre FeO y Fe₂O₃ con Le Maitre (1976)." : "El hierro se repartió con un valor fijo que pusiste.", "Los porcentajes son del peso, sin agua ni gases, llevados a 100 %.");
      var mal = m.filter(function (q) { return q.sumaAnalitica < 97 || q.sumaAnalitica > 102; }); if (mal.length) rev.push((mal.length === 1 ? "La suma de " + mal[0].nombre + " se aleja" : "Las sumas de " + mal.length + " rocas se alejan") + " de 100 (fuera de 97 a 102 %)."); else bien.push(m.length === 1 ? "El análisis suma " + f(uno.sumaAnalitica, 1) + " %." : "Todos los análisis suman entre 97 y 102 %.");
      m.forEach(function (q) { if (rev.length < 9) (q.avisos || []).slice(0, 1).forEach(function (a) { rev.push(q.nombre + ": " + a); }); }); fal.push("Una lámina delgada: la textura y los minerales reales confirman el nombre.");
    } else fal.push("Los óxidos mayores (SiO₂, Al₂O₃, hierro, MgO, CaO, Na₂O y K₂O), para dar nombre a la roca.");
    if (re.length) {
      tb = M.tabla([["Roca"], ["ΣREE (ppm)", 1], ["(La/Yb)N", 1], ["(La/Sm)N", 1], ["(Gd/Yb)N", 1], ["Eu/Eu*", 1]], re.slice(0, T).map(function (q) { var i = Referencias.indicesREE(q.trazas, est().reeNorm); return [q.nombre, f(i.sumaREE, 1), f(i.LaYb, 2), f(i.LaSm, 2), f(i.GdYb, 2), f(i.EuEu, 2)]; }));
      sec.push({ t: "Las trazas", html: M.figura(arana(M.caja(ancho, 400), re.length === 1 ? re[0] : null), "Normalizado a " + Referencias.REF[est().reeNorm].nombre + ".") + tb.html + corta(re), txt: tb.txt }); var i1 = Referencias.indicesREE(re[0].trazas, est().reeNorm); if (re.length === 1) cif.push(["trazas", "(La/Yb)N", f(i1.LaYb, 2), ""]);
      refs.push({ "ci-b84": "Boynton", "ci-sm89": "Sun", "pm-sm89": "Sun", "ci-ms95": "McDonough", "pm-ms95": "McDonough", "ci-po14": "Palme" }[est().reeNorm], "Taylor");
    } else if (m.length) fal.push("Las tierras raras y otras trazas, para ver de qué fundido vino el magma.");
    return { nombre: uno ? uno.nombre : t.length === 1 ? t[0].nombre : "Análisis de rocas", tipo: "Informe de geoquímica de rocas", ejemplo: est().ej ? "Son análisis publicados para probar la página: " + EJ[est().ej] + "." : "", cifras: cif, secciones: sec, bien: bien, revisar: rev, supuesto: sup, falta: fal, refs: M.referencias(Metodologia.HTML, refs), pie: "Hecho con Geoquímica de rocas. Los nombres y series son químicos; el campo y el microscopio tienen la última palabra." };
  }
  function leyenda(g) { var e = Graficos.estilos(g); return "<ul class='inf-leyenda'>" + g.map(function (k) { return "<li><i class='muestra' style='background:" + e[k].color + "'></i>" + esc(k) + "</li>"; }).join("") + "</ul>"; }

  M.iniciar({
    clave: "geoquimica-rocas-v1", color: COLOR, orden: ["rocas", "nombre", "serie", "trazas", "minerales"], datos: ["rocas"], fichas: F, paneles: ["datos", "nombre", "mayores", "trazas", "norma", "metodologia"], metodo: "metodologia", abrirPanel: B.abrirPanel,
    tuEstudio: "Tu estudio", ejNombre: "Por ejemplo, Lavas del Sumaco", ejSitio: "Por ejemplo, Napo", pregunta: "¿De qué está hecha tu roca?", sub: "Con el análisis del laboratorio salen el nombre, la familia y los minerales.", conQue: "Agrega el análisis de una roca.",
    controles: {}, hayDatos: function () { return l().length > 0; }, ejemplo: { es: function () { return !!est().ej; }, abrir: B.ejemplo, texto: "Son análisis publicados, puestos para probar la página." }, informe: informe
  });
})();
