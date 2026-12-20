/* Composiciones de referencia para normalizar elementos traza (ppm).
   Cada valor se comparó con al menos dos compilaciones independientes (pyrolite 0.3.10 y la base
   spider.data de GCDkit 6.3; para Sun y McDonough 1989 además la tabla 1 transcrita en georefdatar).
   Diferencias encontradas y cómo se resolvieron: ver la pestaña Metodología. */
(function (root) {
  "use strict";

  var ORDEN_REE = ["La", "Ce", "Pr", "Nd", "Sm", "Eu", "Gd", "Tb", "Dy", "Ho", "Er", "Tm", "Yb", "Lu"];
  var NUM_ATOMICO = { La: 57, Ce: 58, Pr: 59, Nd: 60, Pm: 61, Sm: 62, Eu: 63, Gd: 64, Tb: 65, Dy: 66, Ho: 67, Er: 68, Tm: 69, Yb: 70, Lu: 71 };
  // Orden del diagrama multielemental de Sun y McDonough (1989), de más a menos incompatible
  var ORDEN_MULTI = ["Cs", "Rb", "Ba", "Th", "U", "Nb", "Ta", "K", "La", "Ce", "Pb", "Pr", "Sr", "P", "Nd", "Zr", "Hf", "Sm", "Eu", "Ti", "Gd", "Tb", "Dy", "Y", "Ho", "Er", "Tm", "Yb", "Lu"];

  var SM89 = "Sun, S.-s. y McDonough, W. F. (1989). Chemical and isotopic systematics of oceanic basalts: implications for mantle composition and processes. Geological Society, London, Special Publications 42, 313–345. https://doi.org/10.1144/GSL.SP.1989.042.01.19";
  var MS95 = "McDonough, W. F. y Sun, S.-s. (1995). The composition of the Earth. Chemical Geology 120, 223–253. https://doi.org/10.1016/0009-2541(94)00140-4";
  var B84 = "Boynton, W. V. (1984). Cosmochemistry of the rare earth elements: meteorite studies. En Henderson, P. (ed.), Rare Earth Element Geochemistry. Elsevier, Ámsterdam, 63–114.";
  var PO14 = "Palme, H. y O'Neill, H. St. C. (2014). Cosmochemical estimates of mantle composition. Treatise on Geochemistry, 2.ª ed., vol. 3, 1–39. https://doi.org/10.1016/B978-0-08-095975-7.00201-1";

  var REF = {
    "ci-sm89": { nombre: "Condrito CI (Sun y McDonough, 1989)", corto: "CI SM89", tipo: "condrito", cita: SM89, v: {
      Cs: 0.188, Rb: 2.32, Ba: 2.41, Th: 0.029, U: 0.008, Nb: 0.246, Ta: 0.014, K: 545, La: 0.237, Ce: 0.612, Pb: 2.47, Pr: 0.095,
      Sr: 7.26, P: 1220, Nd: 0.467, Zr: 3.87, Hf: 0.1066, Sm: 0.153, Eu: 0.058, Ti: 445, Gd: 0.2055, Tb: 0.0374, Dy: 0.254,
      Y: 1.57, Ho: 0.0566, Er: 0.1655, Tm: 0.0255, Yb: 0.170, Lu: 0.0254 } },
    "ci-ms95": { nombre: "Condrito CI (McDonough y Sun, 1995)", corto: "CI MS95", tipo: "condrito", cita: MS95, v: {
      Cs: 0.190, Rb: 2.30, Ba: 2.41, Th: 0.029, U: 0.0074, Nb: 0.240, Ta: 0.0136, K: 550, La: 0.237, Ce: 0.613, Pb: 2.47, Pr: 0.0928,
      Sr: 7.25, P: 1080, Nd: 0.457, Zr: 3.82, Hf: 0.103, Sm: 0.148, Eu: 0.0563, Ti: 440, Gd: 0.199, Tb: 0.0361, Dy: 0.246,
      Y: 1.57, Ho: 0.0546, Er: 0.160, Tm: 0.0247, Yb: 0.161, Lu: 0.0246 } },
    "ci-b84": { nombre: "Condrito (Boynton, 1984)", corto: "Boynton 84", tipo: "condrito", cita: B84, v: {
      La: 0.310, Ce: 0.808, Pr: 0.122, Nd: 0.600, Sm: 0.195, Eu: 0.0735, Gd: 0.259, Tb: 0.0474, Dy: 0.322, Ho: 0.0718,
      Er: 0.210, Tm: 0.0324, Yb: 0.209, Lu: 0.0322 } },
    "ci-po14": { nombre: "Condrito CI (Palme y O'Neill, 2014)", corto: "CI PO14", tipo: "condrito", cita: PO14, v: {
      Cs: 0.188, Rb: 2.32, Ba: 2.42, Th: 0.030, U: 0.0081, Nb: 0.283, Ta: 0.015, K: 546, La: 0.2414, Ce: 0.6194, Pb: 2.62, Pr: 0.0939,
      Sr: 7.79, Nd: 0.4737, Zr: 3.63, Hf: 0.1065, Sm: 0.1536, Eu: 0.05883, Ti: 447, Gd: 0.2069, Tb: 0.03797, Dy: 0.2558,
      Y: 1.46, Ho: 0.05644, Er: 0.1655, Tm: 0.02609, Yb: 0.1687, Lu: 0.02503 } },
    "pm-sm89": { nombre: "Manto primitivo (Sun y McDonough, 1989)", corto: "MP SM89", tipo: "manto", cita: SM89, v: {
      Cs: 0.0079, Rb: 0.635, Ba: 6.989, Th: 0.085, U: 0.021, Nb: 0.713, Ta: 0.041, K: 250, La: 0.687, Ce: 1.775, Pb: 0.071, Pr: 0.276,
      Sr: 21.1, P: 95, Nd: 1.354, Zr: 11.2, Hf: 0.309, Sm: 0.444, Eu: 0.168, Ti: 1300, Gd: 0.596, Tb: 0.108, Dy: 0.737,
      Y: 4.55, Ho: 0.164, Er: 0.480, Tm: 0.074, Yb: 0.493, Lu: 0.074 } },
    "pm-ms95": { nombre: "Manto primitivo (McDonough y Sun, 1995)", corto: "MP MS95", tipo: "manto", cita: MS95, v: {
      Cs: 0.021, Rb: 0.600, Ba: 6.600, Th: 0.0795, U: 0.0203, Nb: 0.658, Ta: 0.037, K: 240, La: 0.648, Ce: 1.675, Pb: 0.150, Pr: 0.254,
      Sr: 19.9, P: 90, Nd: 1.250, Zr: 10.5, Hf: 0.283, Sm: 0.406, Eu: 0.154, Ti: 1205, Gd: 0.544, Tb: 0.099, Dy: 0.674,
      Y: 4.30, Ho: 0.149, Er: 0.438, Tm: 0.068, Yb: 0.441, Lu: 0.0675 } },
    "nmorb-sm89": { nombre: "N-MORB (Sun y McDonough, 1989)", corto: "N-MORB", tipo: "basalto", cita: SM89, v: {
      Cs: 0.007, Rb: 0.56, Ba: 6.3, Th: 0.12, U: 0.047, Nb: 2.33, Ta: 0.132, K: 600, La: 2.5, Ce: 7.5, Pb: 0.3, Pr: 1.32,
      Sr: 90, P: 510, Nd: 7.3, Zr: 74, Hf: 2.05, Sm: 2.63, Eu: 1.02, Ti: 7600, Gd: 3.68, Tb: 0.67, Dy: 4.55,
      Y: 28, Ho: 1.01, Er: 2.97, Tm: 0.456, Yb: 3.05, Lu: 0.455 } },
    "emorb-sm89": { nombre: "E-MORB (Sun y McDonough, 1989)", corto: "E-MORB", tipo: "basalto", cita: SM89, v: {
      Cs: 0.063, Rb: 5.04, Ba: 57, Th: 0.6, U: 0.18, Nb: 8.3, Ta: 0.47, K: 2100, La: 6.3, Ce: 15, Pb: 0.6, Pr: 2.05,
      Sr: 155, P: 620, Nd: 9, Zr: 73, Hf: 2.03, Sm: 2.6, Eu: 0.91, Ti: 6000, Gd: 2.97, Tb: 0.53, Dy: 3.55,
      Y: 22, Ho: 0.79, Er: 2.31, Tm: 0.356, Yb: 2.37, Lu: 0.354 } },
    "oib-sm89": { nombre: "OIB (Sun y McDonough, 1989)", corto: "OIB", tipo: "basalto", cita: SM89, v: {
      Cs: 0.387, Rb: 31, Ba: 350, Th: 4, U: 1.02, Nb: 48, Ta: 2.7, K: 12000, La: 37, Ce: 80, Pb: 3.2, Pr: 9.7,
      Sr: 660, P: 2700, Nd: 38.5, Zr: 280, Hf: 7.8, Sm: 10, Eu: 3, Ti: 17200, Gd: 7.62, Tb: 1.05, Dy: 5.6,
      Y: 29, Ho: 1.06, Er: 2.62, Tm: 0.35, Yb: 2.16, Lu: 0.3 } }
  };
  var NORMALIZADORES_REE = ["ci-b84", "ci-sm89", "ci-ms95", "ci-po14", "pm-sm89", "pm-ms95"];
  var NORMALIZADORES_MULTI = ["pm-sm89", "pm-ms95", "ci-sm89", "ci-ms95", "nmorb-sm89"];
  var PATRONES = ["nmorb-sm89", "emorb-sm89", "oib-sm89"];

  function normalizar(muestra, clave, elementos) {
    var r = REF[clave].v;
    return elementos.map(function (e) {
      var v = muestra[e], d = r[e];
      return (v > 0 && d > 0) ? v / d : NaN;
    });
  }

  // Anomalías y razones de REE normalizadas (Taylor y McLennan, 1985; media geométrica de los vecinos)
  function indicesREE(muestra, clave) {
    var n = {}; ORDEN_REE.forEach(function (e, i) { n[e] = normalizar(muestra, clave, [e])[0]; });
    function raz(a, b) { return n[a] / n[b]; }
    var suma = 0, alguna = false;
    ORDEN_REE.forEach(function (e) { if (muestra[e] > 0) { suma += muestra[e]; alguna = true; } });
    return {
      EuEu: n.Eu / Math.sqrt(n.Sm * n.Gd), CeCe: n.Ce / Math.sqrt(n.La * n.Pr),
      LaYb: raz("La", "Yb"), LaSm: raz("La", "Sm"), GdYb: raz("Gd", "Yb"), SmYb: raz("Sm", "Yb"),
      sumaREE: alguna ? suma : NaN
    };
  }

  var API = { REF: REF, ORDEN_REE: ORDEN_REE, ORDEN_MULTI: ORDEN_MULTI, NUM_ATOMICO: NUM_ATOMICO, NORMALIZADORES_REE: NORMALIZADORES_REE,
    NORMALIZADORES_MULTI: NORMALIZADORES_MULTI, PATRONES: PATRONES, normalizar: normalizar, indicesREE: indicesREE };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.Referencias = API;
})(this);
