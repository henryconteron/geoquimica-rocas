/* Pruebas de la herramienta de geoquímica de rocas. Uso: node tests/pruebas.js (Node 18+). */
"use strict";
var path = require("path");
var Q = require(path.join(__dirname, "../js/quimica.js"));
var C = require(path.join(__dirname, "../js/cipw.js"));
var K = require(path.join(__dirname, "../js/clasificacion.js"));
var R = require(path.join(__dirname, "../js/referencias.js"));
var A = require(path.join(__dirname, "../js/analisis.js"));
var L = require(path.join(__dirname, "../js/lectura.js"));
var E = require(path.join(__dirname, "../js/ejemplos.js"));
var G = require(path.join(__dirname, "../js/graficos.js"));
var SINCLAS = require(path.join(__dirname, "sinclas_verma2003.json")).muestras;
var PYRO = require(path.join(__dirname, "pyrolite_cipw.json"));

var total = 0, fallas = 0;
function ok(cond, msg) { total++; if (!cond) { fallas++; console.log("FALLA: " + msg); } }
function cerca(a, b, tol, msg) { ok(Math.abs(a - b) <= tol, msg + " (" + a + " vs " + b + ")"); }
function seccion(t) { console.log("· " + t); }
var MINERALES = ["Q", "Or", "Ab", "An", "Lc", "Ne", "C", "Ac", "Wo", "DiMg", "DiFe", "HyMg", "HyFe", "Fo", "Fa", "Mt", "Hm", "Il", "Ap", "Z", "Tn", "Cm", "Ks", "Ns", "Ru", "Pf", "Cs", "Kp", "Hl", "Fr"];
var MENORES = ["BaO", "SrO", "F", "Cl", "Cr2O3", "ZrO2", "Rb2O", "NiO", "CoO", "V2O3", "Cs2O", "Li2O"];

// ------------------------------------------------------------------ 1. química básica
seccion("Masas molares y conversiones");
cerca(Q.MM.SiO2, 60.083, 0.002, "M(SiO2)");
cerca(Q.MM.Al2O3, 101.961, 0.002, "M(Al2O3)");
cerca(Q.MM.Fe2O3, 159.687, 0.002, "M(Fe2O3)");
cerca(Q.F_FE, 0.89981, 0.00002, "Fe2O3 → FeO");
cerca(Q.oxidoAppm("K2O", 1), 8301.5, 1, "1 % K2O = 8301 ppm K");
cerca(Q.oxidoAppm("TiO2", 1), 5993.4, 1, "1 % TiO2 = 5993 ppm Ti");
cerca(Q.oxidoAppm("P2O5", 1), 4364.3, 1, "1 % P2O5 = 4364 ppm P");
cerca(Q.ppmAOxido("Ba", 1000), 0.11165, 0.0001, "1000 ppm Ba = 0.1117 % BaO");
var rf = Q.repartirFe({ Fe2O3T: 10, SiO2: 50, Na2O: 3, K2O: 1 }, "razon", 0.2);
cerca(rf.Fe2O3 / rf.FeO, 0.2, 1e-12, "razón Fe2O3/FeO fija");
cerca(rf.FeO + rf.Fe2O3 * Q.F_FE, 10 * Q.F_FE, 1e-10, "el reparto conserva el Fe total");
rf = Q.repartirFe({ FeOT: 9 }, "fe3", 0.25);
cerca(rf.Fe2O3 * 2 / Q.MM.Fe2O3 / (rf.Fe2O3 * 2 / Q.MM.Fe2O3 + rf.FeO / Q.MM.FeO), 0.25, 1e-12, "Fe3+/ΣFe molar");
rf = Q.repartirFe({ FeO: 5, Fe2O3: 3 }, "medido");
ok(rf.FeO === 5 && rf.Fe2O3 === 3, "hierro medido sin cambios");
var ai = Q.indicesAlumina({ Al2O3: 15, CaO: 2, Na2O: 3.5, K2O: 4 }, false);
cerca(ai.ACNK, (15 / Q.MM.Al2O3) / (2 / Q.MM.CaO + 3.5 / Q.MM.Na2O + 4 / Q.MM.K2O), 1e-12, "A/CNK molar");
cerca(Q.mgNumero({ MgO: 8 }, 8), 100 * (8 / 40.304) / (8 / 40.304 + 8 / 71.844), 0.01, "Mg# molar");

// ------------------------------------------------------------------ 2. Le Maitre contra SINCLAS
seccion("Reparto de Fe de Le Maitre (1976) contra SINCLAS (498 análisis)");
var maxFe = 0;
SINCLAS.forEach(function (s) {
  var r = Q.repartirFe(s.bruto, "lemaitre-v");
  var mio = r.FeO / (r.FeO + r.Fe2O3), suyo = s.ajustado.FeO / (s.ajustado.FeO + s.ajustado.Fe2O3);
  maxFe = Math.max(maxFe, Math.abs(mio - suyo));
  // FeO en la composición ajustada a 100 %: escalar con la suma de SINCLAS
  var escala = s.ajustado.FeO / r.FeO;
  ok(Math.abs(r.Fe2O3 * escala - s.ajustado.Fe2O3) < 0.06, "Fe2O3 ajustado " + s.id);
});
ok(maxFe < 1e-3, "razón FeO/(FeO + Fe2O3) igual a SINCLAS (máx. " + maxFe.toExponential(2) + ")");

// ------------------------------------------------------------------ 3. norma CIPW contra SINCLAS
seccion("Norma CIPW contra SINCLAS (Verma et al., 2003)");
var coherentes = 0, maxDif = 0, peor = "";
SINCLAS.forEach(function (s, idx) {
  var a = s.ajustado;
  var conMenores = MENORES.some(function (k) { return a[k] > 0; });
  var faltaCa = a.CaO / Q.MM.CaO < 10 / 3 * a.P2O5 / Q.MM.P2O5;
  var r = C.norma(a);
  if (conMenores || faltaCa) return;
  coherentes++;
  MINERALES.forEach(function (m) {
    var d = Math.abs((s.norma[m] || 0) - (r.pct[m] || 0));
    if (d > maxDif) { maxDif = d; peor = s.id + " " + m; }
    ok(d < 0.005, "norma " + s.id + " " + m + " (" + (r.pct[m] || 0).toFixed(4) + " vs " + (s.norma[m] || 0).toFixed(4) + ")");
  });
  // índices
  cerca(r.indices.CI, s.indices.CI, 0.005, "ICr " + s.id);
  if (!(s.norma.Kp > 0)) cerca(r.indices.DI, s.indices.DI, 0.005, "IDif " + s.id);
});
ok(coherentes === 476, "476 análisis coherentes (" + coherentes + ")");
console.log("  diferencia máxima " + maxDif.toFixed(5) + " % (" + peor + ")");

seccion("Las 19 normas publicadas que no conservan masa (excluidas arriba)");
var incoh = 0;
SINCLAS.forEach(function (s) {
  var a = s.ajustado;
  if (!MENORES.some(function (k) { return a[k] > 0; })) return;
  var sumaPub = 0; Object.keys(s.norma).forEach(function (k) { if (["Di", "Hy", "Ol"].indexOf(k) < 0) sumaPub += s.norma[k]; });
  if (sumaPub > 100.05) incoh++;
});
ok(incoh === 19, "19 normas de SINCLAS con suma > 100.05 % (" + incoh + ")");

seccion("Norma CIPW contra pyrolite (479 análisis)");
var maxP = 0;
PYRO.indices.forEach(function (i, j) {
  var r = C.norma(SINCLAS[i].ajustado), p = PYRO.pyrolite[j];
  Object.keys(p).forEach(function (m) { maxP = Math.max(maxP, Math.abs(p[m] - (r.pct[m] || 0))); });
});
ok(maxP < 0.002, "diferencia máxima con pyrolite " + maxP.toFixed(5) + " %");

seccion("Conservación de masa en la norma");
function oxidosDeNorma(n) {
  var m = n.moles, ox = { SiO2: 0, Al2O3: 0, CaO: 0, Na2O: 0, K2O: 0, P2O5: 0, TiO2: 0 };
  ox.SiO2 = m.Q + m.Z + 6 * (m.Or + m.Ab) + 2 * m.An + 4 * m.Lc + 2 * (m.Ne + m.Kp) + 4 * m.Ac + m.Ns + m.Ks + 2 * (m.DiMg + m.DiFe) + m.Wo + m.HyMg + m.HyFe + m.Fo + m.Fa + m.Cs + m.Tn;
  ox.Al2O3 = m.Or + m.Ab + m.An + m.Lc + m.Ne + m.Kp + m.C;
  ox.CaO = m.An + m.DiMg + m.DiFe + m.Wo + 2 * m.Cs + m.Tn + m.Pf + 10 / 3 * (m.Ap + m.ApF) + m.Cc + m.Fr;
  ox.Na2O = m.Ab + m.Ne + m.Ac + m.Ns + m.Th + m.Hl / 2;
  ox.K2O = m.Or + m.Lc + m.Kp + m.Ks;
  ox.P2O5 = m.Ap + m.ApF;
  ox.TiO2 = m.Il + m.Tn + m.Pf + m.Ru;
  return ox;
}
var maxCons = 0;
SINCLAS.forEach(function (s) {
  var r = C.norma(s.ajustado), ox = oxidosDeNorma(r), a = r.ajustado;
  var ent = { SiO2: a.SiO2 / Q.MM.SiO2 + (r.libre.deficitSiO2 || 0) / Q.MM.SiO2, Al2O3: a.Al2O3 / Q.MM.Al2O3, CaO: a.CaO / Q.MM.CaO + a.SrO / Q.MM.SrO + a.BaO / Q.MM.BaO, Na2O: a.Na2O / Q.MM.Na2O + a.Li2O / Q.MM.Li2O, K2O: a.K2O / Q.MM.K2O + a.Rb2O / Q.MM.Rb2O + a.Cs2O / Q.MM.Cs2O, P2O5: a.P2O5 / Q.MM.P2O5 - (r.libre.P2O5 || 0) / Q.MM.P2O5, TiO2: a.TiO2 / Q.MM.TiO2 };
  Object.keys(ent).forEach(function (k) { var d = Math.abs(ox[k] - ent[k]) / Math.max(ent[k], 1e-9); if (ent[k] > 1e-6) maxCons = Math.max(maxCons, d); });
  ok(Math.abs(r.suma + r.oxigenoLibre - (r.libre.deficitSiO2 || 0) - 100) < 0.01 || r.libre.P2O5, "suma de la norma + O libre − déficit de SiO2 = 100 (" + s.id + ": " + (r.suma + r.oxigenoLibre).toFixed(4) + ")");
});
ok(maxCons < 1e-9, "cada óxido se conserva entre composición y norma (error relativo máx. " + maxCons.toExponential(2) + ")");

seccion("Déficit de sílice residual contra SINCLAS");
SINCLAS.forEach(function (s) {
  if (!(s.indices.DEFSIO2 > 0.001)) return;
  var r = C.norma(s.ajustado);
  cerca(r.libre.deficitSiO2 || 0, s.indices.DEFSIO2, 0.002, "déficit de SiO2 " + s.id);
});

seccion("Casos límite de la norma");
var n1 = C.norma({ SiO2: 50, Al2O3: 15, FeO: 8, Fe2O3: 2, MgO: 8, CaO: 10, Na2O: 3, K2O: 1, TiO2: 1.5, P2O5: 0.3, F: 0.02 });
ok(n1.pct.Ap > 0 && n1.moles.ApF > 0 && !(n1.pct.Fr > 0), "con poco F todo el flúor va al apatito");
var n2 = C.norma({ SiO2: 50, Al2O3: 15, FeO: 8, Fe2O3: 2, MgO: 8, CaO: 10, Na2O: 3, K2O: 1, TiO2: 1.5, P2O5: 0.3, F: 0.5 });
ok(n2.pct.Fr > 0 && n2.moles.Ap === 0, "con mucho F: todo fluorapatito y el resto fluorita");
var n3 = C.norma({ SiO2: 45, Al2O3: 8, FeO: 5, Fe2O3: 2, MgO: 5, CaO: 5, Na2O: 9, K2O: 4, TiO2: 1, P2O5: 0.2 });
ok(n3.pct.Ac > 0 || n3.pct.Ns > 0, "roca peralcalina con acmita o metasilicato");
var n4 = C.norma({ SiO2: 75, Al2O3: 14, FeO: 1, Fe2O3: 0.5, MgO: 0.3, CaO: 0.5, Na2O: 3.5, K2O: 5, TiO2: 0.1, P2O5: 0.05 });
ok(n4.pct.C > 0 && n4.pct.Q > 30, "granito peraluminoso con corindón y cuarzo");

// ------------------------------------------------------------------ 4. clasificación
seccion("Nombres TAS contra SINCLAS (462 análisis volcánicos)");
var MAP = { "Dacite": "Dacita", "Trachyte": "Traquita", "Rhyolite": "Riolita", "Subalkali basalt": "Basalto subalcalino", "Alkali basalt": "Basalto alcalino",
  "Trachybasalt, hawaiite": "Hawaiita", "Potassic trachybasalt": "Traquibasalto potásico", "Trachyandesite, latite": "Latita", "Trachyandesite, benmoreite": "Benmoreita",
  "Basaltic trachyandesite, shoshonite": "Shoshonita", "Basaltic trachyandesite, mugearite": "Mugearita", "Peralkaline rhyolite": "Riolita peralcalina",
  "Peralkaline trachyte": "Traquita peralcalina", "Phonolite": "Fonolita", "MEIMECHITE": "Meimechita", "PICRITE": "Picrita", "KOMATIITE": "Komatiita", "BONINITE": "Boninita",
  "Basaltic andesite": "Andesita basáltica", "Andesite": "Andesita", "Trachydacite": "Traquidacita", "Phonotephrite": "Fonotefrita", "Picrobasalt": "Picrobasalto", "Tephriphonolite": "Tefrifonolita" };
var nTAS = 0, aciertos = 0;
SINCLAS.forEach(function (s) {
  if (!s.tas) return; nTAS++;
  var r = C.norma(s.ajustado), n = K.nombreVolcanica(r.ajustado, r.pct), mio = n.nombre + (n.sub ? ", " + n.sub : "");
  var esp = MAP[s.tas];
  if (!esp) { var p = s.tas.split(", "); esp = { Tephrite: "Tefrita", Basanite: "Basanita", Foidite: "Foidita" }[p[0]] + ", " + { basanite: "basanita", nephelinite: "nefelinita", melanephelinite: "melanefelinita" }[p[1]]; }
  if (esp === mio) aciertos++; else console.log("  distinto: " + s.id + " " + s.tas + " → " + mio);
});
ok(nTAS === 462 && aciertos === 462, "nombres iguales: " + aciertos + " de " + nTAS);

seccion("Geometría del TAS");
var solapes = 0, huecos = 0;
for (var x = 30.0137; x < 90; x += 0.2311) {
  for (var y = 0.0113; y < 25; y += 0.1973) {
    var n = K.CAMPOS_TAS.filter(function (c) { return K.dentro([x, y], c.poli); }).length;
    if (n > 1) solapes++; if (n === 0) huecos++;
  }
}
ok(solapes === 0, "ningún punto en dos campos (" + solapes + ")");
ok(huecos === 0, "ningún punto sin campo entre 30 y 90 % SiO2 (" + huecos + ")");
ok(K.campoTAS(48, 2).id === "B" && K.campoTAS(75, 6).id === "R" && K.campoTAS(56, 13).id === "Ph" && K.campoTAS(56, 12).id === "U3" && K.campoTAS(38, 5).id === "F", "puntos de control");
ok(K.campoTAS(52, 2).id === "B" || K.campoTAS(52, 2).id === "O1", "borde compartido asignado");

seccion("Límites de series");
ok(K.serieIrvineTAS(48, 4.5) === "alcalina" && K.serieIrvineTAS(48, 3.5) === "subalcalina", "Irvine y Baragar en el TAS");
cerca(K.yEn(K.IRVINE_TAS, 50), 4.75, 1e-12, "nodo de Rickwood (50; 4.75)");
ok(K.serieAFM({ A: 20, F: 60, M: 20 }) === "toleítica" && K.serieAFM({ A: 40, F: 30, M: 30 }) === "calcoalcalina", "AFM");
K.IRVINE_AFM.forEach(function (p) { cerca(p[0] + p[1] + p[2], 100, 1e-9, "punto AFM suma 100"); });
ok(K.serieK2O(60, 0.5) === "toleítica (bajo K)" && K.serieK2O(60, 1.5) === "calcoalcalina" && K.serieK2O(60, 3) === "calcoalcalina alto K" && K.serieK2O(60, 4) === "shoshonítica", "Peccerillo y Taylor");
ok(K.serieK2O(58, 1.0, "lm89") === "medio K" && K.serieK2O(58, 0.5, "lm89") === "bajo K" && K.serieK2O(58, 2.5, "lm89") === "alto K", "Le Maitre 1989");
ok(K.shand(1.2, 1.5) === "peraluminosa" && K.shand(0.9, 1.3) === "metaluminosa" && K.shand(0.8, 0.95) === "peralcalina", "Shand");

// ------------------------------------------------------------------ 5. referencias de normalización
seccion("Valores de normalización");
var SM89_T1 = { // Sun y McDonough (1989), tabla 1: condrito CI y manto primitivo (transcripción de georefdatar)
  ci: { Cs: 0.188, Rb: 2.32, Ba: 2.41, Th: 0.029, U: 0.008, Nb: 0.246, Ta: 0.014, K: 545, La: 0.237, Ce: 0.612, Pb: 2.47, Pr: 0.095, Sr: 7.26, P: 1220, Nd: 0.467, Sm: 0.153, Zr: 3.87, Hf: 0.1066, Eu: 0.058, Ti: 445, Gd: 0.2055, Tb: 0.0374, Dy: 0.254, Y: 1.57, Ho: 0.0566, Er: 0.1655, Tm: 0.0255, Yb: 0.17, Lu: 0.0254 },
  pm: { Cs: 0.0079, Rb: 0.635, Ba: 6.989, Th: 0.085, U: 0.021, Nb: 0.713, Ta: 0.041, K: 250, La: 0.687, Ce: 1.775, Pb: 0.071, Pr: 0.276, Sr: 21.1, P: 95, Nd: 1.354, Sm: 0.444, Zr: 11.2, Hf: 0.309, Eu: 0.168, Ti: 1300, Gd: 0.596, Tb: 0.108, Dy: 0.737, Y: 4.55, Ho: 0.164, Er: 0.48, Tm: 0.074, Yb: 0.493, Lu: 0.074 }
};
Object.keys(SM89_T1.ci).forEach(function (e) { ok(R.REF["ci-sm89"].v[e] === SM89_T1.ci[e], "CI SM89 " + e); });
Object.keys(SM89_T1.pm).forEach(function (e) { ok(R.REF["pm-sm89"].v[e] === SM89_T1.pm[e], "MP SM89 " + e); });
var B84 = { La: 0.31, Ce: 0.808, Pr: 0.122, Nd: 0.6, Sm: 0.195, Eu: 0.0735, Gd: 0.259, Tb: 0.0474, Dy: 0.322, Ho: 0.0718, Er: 0.21, Tm: 0.0324, Yb: 0.209, Lu: 0.0322 }; // GCDkit y BIRDS
Object.keys(B84).forEach(function (e) { ok(R.REF["ci-b84"].v[e] === B84[e], "Boynton " + e); });
ok(R.REF["ci-ms95"].v.P === 1080, "MS95 CI P = 1080 ppm");
Object.keys(R.REF).forEach(function (k) { Object.keys(R.REF[k].v).forEach(function (e) { ok(R.REF[k].v[e] > 0, k + " " + e + " positivo"); }); });
var ir = R.indicesREE({ La: 31, Ce: 80.8, Pr: 12.2, Nd: 60, Sm: 19.5, Eu: 7.35, Gd: 25.9, Tb: 4.74, Dy: 32.2, Ho: 7.18, Er: 21, Tm: 3.24, Yb: 20.9, Lu: 3.22 }, "ci-b84");
cerca(ir.EuEu, 1, 1e-12, "patrón plano: Eu/Eu* = 1"); cerca(ir.LaYb, 1, 1e-12, "patrón plano: (La/Yb)N = 1");
ir = R.indicesREE({ La: 31, Ce: 80.8, Pr: 12.2, Nd: 60, Sm: 19.5, Eu: 3.675, Gd: 25.9, Yb: 20.9 }, "ci-b84");
cerca(ir.EuEu, 0.5, 1e-12, "anomalía de Eu de 0.5");

// ------------------------------------------------------------------ 6. lectura
seccion("Lectura de tablas");
var t = L.muestrasDeTabla(L.tablaDeTexto("Muestra;SiO2;Al2O3;Fe2O3T;MgO;CaO;Na2O;K2O;La (ppm);Yb\nA1;50,1;15,2;10,0;7,5;10,2;2,8;0,9;12;2,1\nA2;<0.01;14;9;6;9;3;1;n.d.;2"));
ok(t.muestras.length === 2, "dos muestras con punto y coma");
cerca(t.muestras[0].valores.SiO2, 50.1, 1e-12, "coma decimal");
ok(t.muestras[0].valores.La === 12 && t.muestras[0].valores.Yb === 2.1, "trazas en ppm");
ok(t.muestras[1].valores.SiO2 === undefined && t.muestras[1].bajoLimite.SiO2 === 0.01, "valor bajo el límite de detección");
ok(t.muestras[1].valores.La === undefined, "n.d. como no medido");
t = L.muestrasDeTabla(L.tablaDeTexto("Elemento\tX1\tX2\nSiO2 (wt%)\t48\t60\nK2O\t1\t2\nRb (ppb)\t5000\t8000\nTiO2 (ppm)\t10000\t5000"));
ok(t.muestras.length === 2 && t.muestras[1].valores.SiO2 === 60, "muestras en columnas");
ok(t.muestras[0].valores.Rb === 5 && t.muestras[0].valores.TiO2 === 1, "unidades ppb y ppm en el encabezado");
t = L.muestrasDeTabla(L.tablaDeTexto("Sample,Group,SiO₂,FeO*,Na2O\nz,g1,55,7,3"));
ok(t.muestras[0].valores.SiO2 === 55 && t.muestras[0].valores.FeOT === 7 && t.muestras[0].grupo === "g1", "subíndices Unicode, FeO* y grupo");
// encabezados que usan los laboratorios
[["SiO2 %", "SiO2", "pct"], ["SiO₂ (wt.%)", "SiO2", "pct"], ["SiO2 wt %", "SiO2", "pct"], ["SiO2, %", "SiO2", "pct"], ["SiO2_%", "SiO2", "pct"], ["SiO2%", "SiO2", "pct"],
  ["ΣFe2O3", "Fe2O3T", "pct"], ["TFe2O3", "Fe2O3T", "pct"], ["Fe2O3(T)", "Fe2O3T", "pct"], ["Fe2O3 total (wt%)", "Fe2O3T", "pct"], ["Fe2O3 (t)", "Fe2O3T", "pct"], ["FeOtot", "FeOT", "pct"], ["FeO*", "FeOT", "pct"], ["FeO", "FeO", "pct"], ["Fe2O3", "Fe2O3", "pct"],
  ["Total", "Total", "pct"], ["Total (%)", "Total", "pct"], ["Suma", "Total", "pct"], ["Zr ppm", "Zr", "ppm"], ["Zr_ppm", "Zr", "ppm"], ["Au (ppb)", null], ["Sr (µg/g)", "Sr", "ppm"], ["Cr (%)", "Cr", "pct"], ["Tb", "Tb", "ppm"], ["Ti", "Ti", "ppm"], ["H2O+", "H2O+", "pct"], ["Comentario", null], ["%", null]
].forEach(function (c) { var r = Q.reconocerColumna(c[0]); ok(c[1] === null ? r === null : r && r.clave === c[1] && r.unidad === c[2], "encabezado «" + c[0] + "» → " + JSON.stringify(r)); });
t = L.muestrasDeTabla(L.tablaDeTexto("Muestra,SiO2,Al2O3,TiO2,Cr\n,%,%,ppm,%\nU1,50,15,10000,0.02"));
ok(t.muestras.length === 1 && t.muestras[0].valores.TiO2 === 1 && Math.abs(t.muestras[0].valores.Cr - 200) < 1e-9, "unidades en la segunda fila");
// óxidos bajo el límite de detección
t = L.muestrasDeTabla(L.tablaDeTexto("Muestra,SiO2,TiO2,Al2O3,Fe2O3T,MgO,CaO,Na2O,K2O,P2O5,Nb,La\nRIO,76.5,0.05,12.8,1.1,<0.01,0.4,3.9,4.7,<0.02,<0.5,30"));
var rio = A.procesar(t.muestras[0]), rioC = A.procesar(t.muestras[0], { bajoLimite: "cero" }), rioN = A.procesar(t.muestras[0], { bajoLimite: "no" });
ok(rio.tieneMayores && /riolita/i.test(JSON.stringify(rio.nombreIUGS)), "una riolita con MgO < 0.01 se clasifica");
ok(rio.avisos.some(function (a) { return /MgO < 0.01/.test(a) && /P2O5 < 0.02/.test(a); }), "el reemplazo se avisa en la muestra");
ok(rioC.tieneMayores && Math.abs(rioC.ajustado.SiO2 - rio.ajustado.SiO2) < 0.02, "la mitad o cero cambia el SiO2 ajustado en menos de 0.02 %");
ok(!rioN.tieneMayores, "con «no medidos» se comporta como antes");
ok(rio.valores.MgO === undefined && rio.trazas.P === undefined && rio.trazas.Nb === undefined, "los valores medidos y las trazas no cambian");
ok(!A.procesar({ nombre: "x", valores: { Al2O3: 15, Fe2O3T: 9, MgO: 7, CaO: 10, Na2O: 3, K2O: 1 }, bajoLimite: { SiO2: 0.01 } }).tieneMayores, "SiO2 bajo el límite no se inventa");
t = L.muestrasDeTabla(L.tablaDeTexto("Muestra,SiO2,MgO (ppm)\nz,70,<100"));
ok(Math.abs(t.muestras[0].bajoLimite.MgO - 0.01) < 1e-12, "el límite se convierte con la unidad del encabezado");
var t1 = L.muestrasDeTabla(L.tablaDeTexto(E.suites));
ok(t1.muestras.length === 73, "ejemplo de suites: 73 muestras");
var t2 = L.muestrasDeTabla(L.tablaDeTexto(E.referencias));
ok(t2.muestras.length === 3 && t2.muestras[2].valores.La === 37, "ejemplo de referencias");

// ------------------------------------------------------------------ 7. procesamiento completo
seccion("Procesamiento completo y gráficos");
var res = t1.muestras.map(function (m) { return A.procesar(m); });
ok(res.every(function (r) { return r.tieneMayores && r.nombreIUGS && isFinite(r.mg); }), "todas las muestras del ejemplo se procesan");
// la clasificación del ejemplo coincide con SINCLAS
var porId = {}; SINCLAS.forEach(function (s) { porId[s.id] = porId[s.id] || s; });
var igual = 0;
res.forEach(function (r) {
  var s = porId[r.nombre]; if (!s || !s.tas) return;
  var esp = MAP[s.tas] || s.tas;
  var mio = r.nombreIUGS.nombre;
  if (esp === mio || s.tas.indexOf(", ") > 0 && !MAP[s.tas]) igual++;
});
ok(igual === res.length, "el ejemplo da los nombres de SINCLAS (" + igual + "/" + res.length + ")");
var r2 = t2.muestras.map(function (m) { return A.procesar(m); });
ok(!r2[0].tieneMayores && r2[0].tieneREE && r2[0].trazas.K === 600, "referencias sin mayores pero con REE");
["tas", "afm", "k2o", "harker", "shand"].forEach(function (k) {
  var s = G[k](res, {});
  ok(/^<svg[\s\S]*<\/svg>$/.test(s) && s.indexOf("NaN") < 0 && s.indexOf("undefined") < 0, "SVG válido: " + k);
});
["ree", "multi"].forEach(function (tipo) {
  var s = G.arana(r2, { tipo: tipo, norm: tipo === "ree" ? "ci-b84" : "pm-sm89", patrones: ["oib-sm89"] }).svg;
  ok(s.indexOf("NaN") < 0 && s.indexOf("undefined") < 0, "SVG válido: " + tipo);
});
ok(G.tas([]).indexOf("NaN") < 0, "TAS vacío");
// Separador de miles deducido de la propia tabla
(function () {
  function leer(t) { var r = L.muestrasDeTabla(L.tablaDeTexto(t)); return { v: r.muestras[0].valores, av: r.avisos.join(" ") }; }
  var a = leer("Muestra;SiO2;Zr;Sr\nA;52,3;1.200;350\nB;60,1;95,5;2.100");
  ok(a.v.Zr === 1200 && a.v.SiO2 === 52.3 && a.v.Sr === 350 && /Leí «1\.200» como 1200 \(y 1 más\)/.test(a.av), "1.200 con coma decimal: " + JSON.stringify(a));
  var b = leer("Muestra\tSiO2\tZr\nA\t52.3\t1,200"); ok(b.v.Zr === 1200 && b.v.SiO2 === 52.3 && /Leí «1,200»/.test(b.av), "1,200 con punto decimal: " + JSON.stringify(b));
  var c = leer("Muestra;SiO2;Zr\nA;52,3;1.25"); ok(c.v.Zr === 1.25 && !/Leí/.test(c.av), "1.25 no son miles: " + JSON.stringify(c));
  var d = leer("Muestra;SiO2;Zr\nA;52.300;1.200"); ok(d.v.Zr === 1.2 && !/Leí/.test(d.av), "sin otro signo decimal no se deduce: " + JSON.stringify(d));
  var e = leer("Muestra;SiO2;Zr;Nb\nA;52,3;1.200;0.215"); ok(e.v.Zr === 1.2 && e.v.Nb === 0.215, "si algún punto es decimal, todos lo son: " + JSON.stringify(e));
})();

// opciones de hierro cambian la norma de forma coherente
var m0 = t1.muestras[0];
var rv = A.procesar(m0, { fe: "fe3", feValor: 0 }), rw = A.procesar(m0, { fe: "fe3", feValor: 0.4 });
ok(rv.norma.pct.Mt === 0 && rw.norma.pct.Mt > rv.norma.pct.Mt, "más Fe3+ da más magnetita");
var rt = A.procesar({ nombre: "t", valores: { SiO2: 50, Al2O3: 15, Fe2O3T: 10, MgO: 7, CaO: 10, Na2O: 3, K2O: 1, Ba: 500, Sr: 400 } }, { trazasEnNorma: true });
var rs = A.procesar({ nombre: "t", valores: { SiO2: 50, Al2O3: 15, Fe2O3T: 10, MgO: 7, CaO: 10, Na2O: 3, K2O: 1, Ba: 500, Sr: 400 } }, { trazasEnNorma: false });
ok(rt.ajustado.BaO > 0 && !(rs.ajustado.BaO > 0), "Ba y Sr entran a la norma solo con la opción");

seccion("Archivo Excel (.xlsx)");
var fs = require("fs");
var buf = fs.readFileSync(path.join(__dirname, "ejemplo.xlsx"));
L.tablaDeXlsx(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length)).then(function (tabla) {
  var m = L.muestrasDeTabla(tabla);
  ok(m.muestras.length === 6, "seis muestras en la primera hoja");
  ok(m.muestras[5].nombre === "XL-REE" && m.muestras[5].valores.La === 20 && m.muestras[5].valores.Fe2O3T === 11, "textos compartidos, números y celdas vacías");
  ok(m.muestras[0].valores.SiO2 === L.muestrasDeTabla(L.tablaDeTexto(E.suites)).muestras[0].valores.SiO2, "mismos valores que el texto");
}).catch(function (e) { ok(false, "lectura de xlsx: " + e.message); }).then(function () {

// ------------------------------------------------------------------ TAS contra pyrolite y rocas ecuatorianas publicadas
seccion("Campos TAS contra pyrolite en 1500 composiciones al azar");
(function () {
  var P = require(path.join(__dirname, "pyrolite_tas.json")).puntos, IGUAL = { Ba: "B", Bs: "B", T1: "T", T2: "T" }, n = 0, distintos = [];
  P.forEach(function (q) {
    var c = K.campoTAS(q[0], q[1]), suyo = IGUAL[q[2]] || q[2];
    if (!c || suyo === "none") return;               // borde exterior del diagrama: cada fuente lo cierra donde quiere
    n++; if (c.id !== suyo) distintos.push(q.concat(c.id));
  });
  // Diferencias entre compilaciones: el borde de la riolita con la traquita y la dacita, y lo que pasa de 7.8 % de álcalis junto a la fonolita.
  var fuera = distintos.filter(function (q) { return !(q[3] === "R" && q[0] >= 69) && !(q[1] > 13.5) && !(q[3] === "S3" && q[2] === "T1") && !(q[3] === "S3" && q[2] === "T2"); });
  ok(n > 1300 && fuera.length === 0, "mismo campo (" + n + " puntos, " + distintos.length + " en bordes que las fuentes trazan distinto, " + fuera.length + " sin explicar)");
})();

seccion("Lavas del volcán Pilavo, Ecuador (Chiaradia et al., 2011)");
(function () {
  var P = require(path.join(__dirname, "pilavo_2011.json")), c = P.columnas, srY = [], laYb = [], eu = [];
  P.filas.forEach(function (f) {
    var v = {}; c.forEach(function (k, i) { if (i && k !== "Mg#") v[k] = f[i]; });
    var r = A.procesar({ nombre: f[0], valores: v }, { mgFe: "total" }), nombre = r.nombreIUGS.nombre || r.nombreIUGS;
    ok(Math.round(r.mg) === Math.round(100 * f[c.indexOf("Mg#")]), f[0] + ": Mg# " + r.mg.toFixed(1) + ", publicado " + f[c.indexOf("Mg#")]);
    ok(nombre === "Andesita basáltica" || (nombre === "Andesita" && r.tas.SiO2 < 58.5), f[0] + ": " + nombre + " con " + r.tas.SiO2.toFixed(1) + " % de SiO2");
    ok(/^calcoalcalina( alto K)?$/.test(r.serieK), f[0] + ": potasio medio o alto (" + r.serieK + ")");
    srY.push(v.Sr / v.Y); laYb.push(v.La / v.Yb); eu.push(R.indicesREE(r.trazas, "ci-sm89").EuEu);
  });
  function rango(l) { return [Math.min.apply(null, l), Math.max.apply(null, l)]; }
  var a = rango(srY), b = rango(laYb), e = rango(eu);
  ok(a[0] > 40 && a[1] < 80, "Sr/Y de " + a[0].toFixed(0) + " a " + a[1].toFixed(0) + ", publicado de 40 a 80");
  ok(b[0] > 8 && b[1] < 40, "La/Yb de " + b[0].toFixed(0) + " a " + b[1].toFixed(0) + ", publicado de 10 a 40");
  ok(e[0] > 0.85 && e[1] < 1.15, "Eu/Eu* de " + e[0].toFixed(2) + " a " + e[1].toFixed(2) + ", publicado sin anomalía negativa");
})();

  console.log("\n" + (total - fallas) + " de " + total + " pruebas correctas" + (fallas ? ", " + fallas + " fallas" : ""));
  process.exit(fallas ? 1 : 0);
});
