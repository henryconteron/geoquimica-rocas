/* Química básica: masas molares, lectura de nombres de columnas, conversiones de hierro,
   base anhidra, Fe2+/Fe3+ (Le Maitre, 1976) e índices (Mg#, A/CNK, A/NK, MALI, Fe*).
   Todas las concentraciones de óxidos en % en peso; las de trazas en ppm (µg/g). */
(function (root) {
  "use strict";

  // Pesos atómicos estándar (IUPAC/CIAAW 2021, valores abreviados de 5 cifras).
  var PA = {
    H: 1.008, Li: 6.94, C: 12.011, O: 15.999, F: 18.998, Na: 22.990, Mg: 24.305, Al: 26.982,
    Si: 28.085, P: 30.974, S: 32.06, Cl: 35.45, K: 39.098, Ca: 40.078, Ti: 47.867, V: 50.942,
    Cr: 51.996, Mn: 54.938, Fe: 55.845, Co: 58.933, Ni: 58.693, Rb: 85.468, Sr: 87.62,
    Zr: 91.224, Cs: 132.91, Ba: 137.33
  };

  // Fórmula sencilla "Al2O3" → masa molar
  function masa(formula) {
    var re = /([A-Z][a-z]?)(\d*\.?\d*)/g, m, s = 0;
    while ((m = re.exec(formula))) {
      if (!m[1]) continue;
      if (!(m[1] in PA)) throw new Error("Elemento desconocido: " + m[1]);
      s += PA[m[1]] * (m[2] ? parseFloat(m[2]) : 1);
    }
    return s;
  }

  // Óxidos mayores y menores que reconoce la herramienta, con su elemento y cationes por fórmula.
  var OXIDOS = {
    SiO2: ["Si", 1], TiO2: ["Ti", 1], Al2O3: ["Al", 2], Fe2O3: ["Fe", 2], FeO: ["Fe", 1],
    MnO: ["Mn", 1], MgO: ["Mg", 1], CaO: ["Ca", 1], Na2O: ["Na", 2], K2O: ["K", 2],
    P2O5: ["P", 2], Cr2O3: ["Cr", 2], NiO: ["Ni", 1], CoO: ["Co", 1], BaO: ["Ba", 1],
    SrO: ["Sr", 1], ZrO2: ["Zr", 1], V2O3: ["V", 2], Rb2O: ["Rb", 2], Cs2O: ["Cs", 2],
    Li2O: ["Li", 2], CO2: ["C", 1], SO3: ["S", 1]
  };
  var MM = {};
  Object.keys(OXIDOS).forEach(function (o) { MM[o] = masa(o); });
  ["CaF2", "NaCl", "FeS2", "F", "Cl", "S", "O", "H2O"].forEach(function (f) { MM[f] = masa(f); });

  var MAYORES = ["SiO2", "TiO2", "Al2O3", "Fe2O3", "FeO", "MnO", "MgO", "CaO", "Na2O", "K2O", "P2O5"];
  var MENORES_NORMA = ["CO2", "SO3", "Cr2O3", "NiO", "CoO", "BaO", "SrO", "ZrO2", "V2O3", "Rb2O", "Cs2O", "Li2O", "F", "Cl", "S"];

  // Elementos traza (ppm) y el óxido al que pasan para la norma
  var TRAZA_A_OXIDO = { Ba: "BaO", Sr: "SrO", Cr: "Cr2O3", Ni: "NiO", Co: "CoO", Zr: "ZrO2", V: "V2O3", Rb: "Rb2O", Cs: "Cs2O", Li: "Li2O" };

  // ppm de elemento → % en peso de óxido
  function ppmAOxido(el, ppm) {
    var ox = TRAZA_A_OXIDO[el], n = OXIDOS[ox][1];
    return ppm * 1e-4 * MM[ox] / (n * PA[el]);
  }
  // % de óxido → ppm de elemento (p. ej. TiO2 → Ti, K2O → K, P2O5 → P)
  function oxidoAppm(ox, pct) {
    var e = OXIDOS[ox][0], n = OXIDOS[ox][1];
    return pct * 1e4 * n * PA[e] / MM[ox];
  }

  var F_FE = 2 * MM.FeO / MM.Fe2O3; // Fe2O3 → FeO equivalente (≈ 0.8998)

  // ---------------------------------------------------------------- nombres de columnas
  var SINONIMOS = {
    sio2: "SiO2", tio2: "TiO2", al2o3: "Al2O3", fe2o3: "Fe2O3", feo: "FeO", mno: "MnO", mgo: "MgO",
    cao: "CaO", na2o: "Na2O", k2o: "K2O", p2o5: "P2O5", cr2o3: "Cr2O3", nio: "NiO", coo: "CoO",
    bao: "BaO", sro: "SrO", zro2: "ZrO2", v2o3: "V2O3", rb2o: "Rb2O", cs2o: "Cs2O", li2o: "Li2O",
    co2: "CO2", so3: "SO3", loi: "LOI", pf: "LOI", ppc: "LOI", ppi: "LOI", lof: "LOI", h2o: "H2O", "h2o+": "H2O+", "h2o-": "H2O-",
    fe2o3t: "Fe2O3T", fe2o3tot: "Fe2O3T", fe2o3total: "Fe2O3T", "fe2o3*": "Fe2O3T", fe2o3t_: "Fe2O3T",
    feot: "FeOT", feotot: "FeOT", feototal: "FeOT", "feo*": "FeOT", total: "Total", suma: "Total", sum: "Total",
    muestra: "Muestra", sample: "Muestra", id: "Muestra", nombre: "Muestra", name: "Muestra", grupo: "Grupo", group: "Grupo", serie: "Grupo", series: "Grupo",
    roca: "Roca", rock: "Roca", litologia: "Roca"
  };
  var ELEMENTOS_TRAZA = ["Li", "Be", "Sc", "V", "Cr", "Co", "Ni", "Cu", "Zn", "Ga", "Rb", "Sr", "Y", "Zr", "Nb", "Mo", "Sn", "Sb", "Cs", "Ba",
    "La", "Ce", "Pr", "Nd", "Sm", "Eu", "Gd", "Tb", "Dy", "Ho", "Er", "Tm", "Yb", "Lu", "Hf", "Ta", "W", "Tl", "Pb", "Th", "U", "F", "Cl", "S", "K", "P", "Ti", "Mn"];

  // Unidad escrita sola: "%", "wt.%", "% peso", "ppm", "µg/g"… → "pct", "ppm", "ppb" o null.
  function unidadDe(t) {
    t = String(t).trim().replace(/^[\(\[]\s*|\s*[\)\]]$/g, "").toLowerCase().replace(/[\s.]/g, "");
    if (/^(%|wt%|%wt|wt|pct|wtpct|m%|%m\/m|%p\/p|%peso|%enpeso|peso%)$/.test(t)) return "pct";
    if (/^(ppm|[uµμ]g\/g|mg\/kg|g\/t)$/.test(t)) return "ppm";
    if (/^(ppb|ng\/g|[uµμ]g\/kg)$/.test(t)) return "ppb";
    return null;
  }
  // Devuelve {clave, unidad} o null. Unidad: "pct" o "ppm" (o "ppb", "texto").
  function reconocerColumna(nombre) {
    var bruto = String(nombre).trim().replace(/\s+/g, " "), base = bruto, unidad = null;
    // La unidad va al final: entre paréntesis, o tras un espacio, guion bajo, guion o coma.
    var m = bruto.match(/\s*[\(\[]([^\(\)\[\]]+)[\)\]]\s*$/) || bruto.match(/[ _,\-]\s*(%\s?(?:wt|en peso|peso|m\/m|p\/p)\.?|wt\.?\s?%|wt|%|pct|ppm|ppb|[uµμ]g\/g|mg\/kg|ng\/g|g\/t)$/i) || bruto.match(/(%)$/);
    if (m && m.index > 0) { unidad = unidadDe(m[1]); if (unidad) base = bruto.slice(0, m.index).trim(); }
    var limpio = base.replace(/[₀-₉]/g, function (c) { return String(c.charCodeAt(0) - 8320); }).replace(/\s+/g, "");
    // Hierro total: Fe2O3(t), Fe2O3 total, ΣFe2O3, TFe2O3, FeO_tot…
    var fe = limpio.match(/^(?:[ΣΣ∑]|t(?:ot(?:al)?)?_?)?(fe2o3|feo)(?:_?\(?(?:t|tot|total)\)?|[ΣΣ∑*])?$/i);
    if (fe && fe[0].length > fe[1].length) limpio = fe[1] + "t";
    var k = limpio.toLowerCase();
    if (SINONIMOS[k]) {
      var clave = SINONIMOS[k];
      if (["Muestra", "Grupo", "Roca"].indexOf(clave) >= 0) return { clave: clave, unidad: "texto" };
      return { clave: clave, unidad: unidad || "pct" };
    }
    for (var i = 0; i < ELEMENTOS_TRAZA.length; i++) {
      if (limpio === ELEMENTOS_TRAZA[i] || limpio.toLowerCase() === ELEMENTOS_TRAZA[i].toLowerCase() && limpio.length > 1) {
        return { clave: ELEMENTOS_TRAZA[i], unidad: unidad || "ppm" };
      }
    }
    return null;
  }

  // ---------------------------------------------------------------- hierro
  // Hierro total como FeO (FeOT) a partir de lo que haya en el análisis.
  function feoTotal(a) {
    if (a.FeOT > 0) return a.FeOT;
    if (a.Fe2O3T > 0) return a.Fe2O3T * F_FE;
    return (a.FeO || 0) + (a.Fe2O3 || 0) * F_FE;
  }
  function fe2o3Total(a) { return feoTotal(a) / F_FE; }
  function tieneFeDividido(a) { return a.FeO > 0 && a.Fe2O3 > 0 && !(a.FeOT > 0) && !(a.Fe2O3T > 0); }

  /* Reparte el hierro total en FeO y Fe2O3.
     metodo: "medido" (usa FeO y Fe2O3 del análisis; si no hay, cae en Le Maitre volcánico),
     "lemaitre-v" / "lemaitre-p" (Le Maitre, 1976, ecuaciones para volcánicas y plutónicas),
     "razon" (Fe2O3/FeO en masa = valor), "fe3" (Fe3+/ΣFe molar = valor).
     Le Maitre se evalúa con SiO2 y Na2O + K2O tal como vienen en el análisis, igual que SINCLAS. */
  function repartirFe(a, metodo, valor) {
    var fot = feoTotal(a), r;
    if (!(fot > 0)) return { FeO: 0, Fe2O3: 0, nota: "" };
    if (metodo === "medido") {
      if (tieneFeDividido(a)) return { FeO: a.FeO, Fe2O3: a.Fe2O3, nota: "medido" };
      if (a.FeO > 0 && !(a.Fe2O3 > 0) && !(a.FeOT > 0) && !(a.Fe2O3T > 0)) return { FeO: a.FeO, Fe2O3: 0, nota: "solo FeO" };
      metodo = "lemaitre-v";
    }
    if (metodo === "lemaitre-v" || metodo === "lemaitre-p") {
      var s = a.SiO2 || 0, al = (a.Na2O || 0) + (a.K2O || 0);
      // razón en masa FeO/(FeO + Fe2O3)
      r = metodo === "lemaitre-v" ? 0.93 - 0.0042 * s - 0.022 * al : 0.88 - 0.0016 * s - 0.027 * al;
      r = Math.max(0, Math.min(1, r));
      var X = fot / (r + (1 - r) * F_FE);
      return { FeO: r * X, Fe2O3: (1 - r) * X, nota: metodo === "lemaitre-v" ? "Le Maitre (1976), volcánica" : "Le Maitre (1976), plutónica" };
    }
    if (metodo === "razon") { // Fe2O3/FeO en masa
      var q = Math.max(0, valor);
      var feo = fot / (1 + q * F_FE);
      return { FeO: feo, Fe2O3: q * feo, nota: "Fe2O3/FeO = " + q };
    }
    if (metodo === "fe3") { // Fe3+/ΣFe molar
      var f3 = Math.max(0, Math.min(1, valor));
      return { FeO: fot * (1 - f3), Fe2O3: fot * f3 / F_FE, nota: "Fe³⁺/ΣFe = " + f3 };
    }
    throw new Error("Método de hierro desconocido: " + metodo);
  }

  // ---------------------------------------------------------------- base anhidra
  // Mayores sin volátiles normalizados a 100, con el hierro como FeOT (para diagramas).
  function anhidraFeT(a) {
    var o = {}, s = 0;
    ["SiO2", "TiO2", "Al2O3", "MnO", "MgO", "CaO", "Na2O", "K2O", "P2O5"].forEach(function (k) { o[k] = a[k] > 0 ? a[k] : 0; s += o[k]; });
    o.FeOT = feoTotal(a); s += o.FeOT;
    if (!(s > 0)) return null;
    Object.keys(o).forEach(function (k) { o[k] *= 100 / s; });
    o.sumaOriginal = s;
    return o;
  }

  // ---------------------------------------------------------------- índices
  function moles(a, ox) { return (a[ox] > 0 ? a[ox] : 0) / MM[ox]; }

  // Mg# = 100·Mg/(Mg + Fe2+) molar. feModo: "total" (todo el Fe como Fe2+) o "fe2" (solo FeO)
  function mgNumero(a, feO) {
    var mg = moles(a, "MgO"), fe = (feO > 0 ? feO : 0) / MM.FeO;
    return mg + fe > 0 ? 100 * mg / (mg + fe) : NaN;
  }
  // Índices de saturación en alúmina (Shand, 1943): A/CNK y A/NK molares.
  // A/CNK con CaO corregido por apatito (CaO* = CaO − 10/3·P2O5) si corrAp es verdadero.
  function indicesAlumina(a, corrAp) {
    var al = moles(a, "Al2O3"), ca = moles(a, "CaO"), na = moles(a, "Na2O"), k = moles(a, "K2O");
    if (corrAp) ca = Math.max(0, ca - 10 / 3 * moles(a, "P2O5"));
    return { ACNK: al / (ca + na + k), ANK: al / (na + k), NKA: (na + k) / al };
  }
  // Índice de Fe (Frost et al., 2001): FeOT/(FeOT + MgO), en % en peso
  function feStar(a) { var f = feoTotal(a), m = a.MgO || 0; return f + m > 0 ? f / (f + m) : NaN; }
  // MALI = Na2O + K2O − CaO (Frost et al., 2001)
  function mali(a) { return (a.Na2O || 0) + (a.K2O || 0) - (a.CaO || 0); }

  var API = {
    PA: PA, MM: MM, masa: masa, OXIDOS: OXIDOS, MAYORES: MAYORES, MENORES_NORMA: MENORES_NORMA, TRAZA_A_OXIDO: TRAZA_A_OXIDO,
    ELEMENTOS_TRAZA: ELEMENTOS_TRAZA, ppmAOxido: ppmAOxido, oxidoAppm: oxidoAppm, F_FE: F_FE,
    reconocerColumna: reconocerColumna, unidadDe: unidadDe, feoTotal: feoTotal, fe2o3Total: fe2o3Total, tieneFeDividido: tieneFeDividido,
    repartirFe: repartirFe, anhidraFeT: anhidraFeT, mgNumero: mgNumero, indicesAlumina: indicesAlumina, feStar: feStar, mali: mali
  };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.Quimica = API;
})(this);
