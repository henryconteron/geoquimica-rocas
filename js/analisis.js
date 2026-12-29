/* Procesa cada muestra: reparto del hierro, composición ajustada, norma CIPW, nombre IUGS,
   series, índices y elementos traza listos para normalizar. */
(function (root) {
  "use strict";
  var esNode = typeof module !== "undefined" && module.exports;
  var Q = esNode ? require("./quimica.js") : root.Quimica;
  var N = esNode ? require("./cipw.js") : root.CIPW;
  var K = esNode ? require("./clasificacion.js") : root.Clasif;
  var R = esNode ? require("./referencias.js") : root.Referencias;

  var OPCIONES = { fe: "lemaitre-v", feValor: 0.15, trazasEnNorma: true, mgFe: "fe2", acnkAp: false, k2o: "pt76", bajoLimite: "mitad" };

  function tieneMayores(v) {
    return ["SiO2", "Al2O3", "MgO", "CaO", "Na2O", "K2O"].every(function (k) { return v[k] >= 0 && v[k] !== undefined; }) && Q.feoTotal(v) > 0;
  }

  /* Óxidos mayores bajo el límite de detección («<0.01»): sin un valor, la muestra entera se queda sin
     clasificar por un óxido que casi no pesa. "mitad" usa la mitad del límite, "cero" usa 0 y "no" lo deja
     como no medido. SiO2 y Al2O3 nunca se sustituyen. Los elementos traza no cambian. */
  var SUSTITUIBLES = ["TiO2", "Fe2O3T", "FeOT", "Fe2O3", "FeO", "MnO", "MgO", "CaO", "Na2O", "K2O", "P2O5"];
  function sustituir(m, modo) {
    var v = Object.assign({}, m.valores), hechas = [], b = m.bajoLimite || {};
    if (modo !== "no") SUSTITUIBLES.forEach(function (k) {
      if (v[k] !== undefined || !(b[k] > 0)) return;
      v[k] = modo === "cero" ? 0 : b[k] / 2; hechas.push(k + " < " + b[k]);
    });
    return { v: v, hechas: hechas };
  }

  function procesar(m, op) {
    op = Object.assign({}, OPCIONES, op || {});
    var sus = sustituir(m, op.bajoLimite), v = sus.v, r = { nombre: m.nombre, grupo: m.grupo || "", roca: m.roca || "", valores: m.valores, sustituidos: sus.hechas, avisos: [] };
    var mayores = tieneMayores(v);
    r.tieneMayores = mayores;
    if (mayores) {
      var fe = Q.repartirFe(v, op.fe, op.feValor);
      r.fe = fe;
      if (sus.hechas.length) r.avisos.push("Bajo el límite de detección, " + (op.bajoLimite === "cero" ? "tomado como 0" : "se usó la mitad") + ": " + sus.hechas.join(", ") + ".");
      var base = {};
      Q.MAYORES.forEach(function (k) { if (k !== "FeO" && k !== "Fe2O3") base[k] = v[k] > 0 ? v[k] : 0; });
      base.FeO = fe.FeO; base.Fe2O3 = fe.Fe2O3;
      ["CO2", "SO3", "Cr2O3", "NiO", "CoO", "BaO", "SrO", "ZrO2", "V2O3", "Rb2O", "Cs2O", "Li2O"].forEach(function (k) { if (v[k] > 0) base[k] = v[k]; });
      if (op.trazasEnNorma) {
        Object.keys(Q.TRAZA_A_OXIDO).forEach(function (el) {
          var ox = Q.TRAZA_A_OXIDO[el];
          if (!(base[ox] > 0) && v[el] > 0) base[ox] = Q.ppmAOxido(el, v[el]);
        });
        ["F", "Cl", "S"].forEach(function (el) { if (v[el] > 0) base[el] = v[el] / 1e4; });
      }
      r.norma = N.norma(base);
      var c = r.norma.ajustado;
      r.ajustado = c;
      r.anh = Q.anhidraFeT(v);
      r.tas = { SiO2: c.SiO2, alc: c.Na2O + c.K2O };
      r.nombreIUGS = K.nombreVolcanica(c, r.norma.pct);
      r.serieTAS = K.serieIrvineTAS(c.SiO2, c.Na2O + c.K2O);
      r.afm = K.afm(r.anh);
      r.serieAFM = K.serieAFM(r.afm);
      r.serieK = K.serieK2O(r.anh.SiO2, r.anh.K2O, op.k2o);
      var al = Q.indicesAlumina(v, op.acnkAp);
      r.ACNK = al.ACNK; r.ANK = al.ANK;
      r.shand = K.shand(al.ACNK, al.ANK);
      r.mg = Q.mgNumero(v, op.mgFe === "total" ? Q.feoTotal(v) : fe.FeO);
      r.feStar = Q.feStar(v);
      r.mali = Q.mali(v);
      var feot = Q.feoTotal(v);
      r.SI = 100 * (v.MgO || 0) / ((v.MgO || 0) + fe.FeO + fe.Fe2O3 + (v.Na2O || 0) + (v.K2O || 0)); // Kuno (1959)
      r.feot = feot;
      // suma analítica
      var s = 0; ["SiO2", "TiO2", "Al2O3", "MnO", "MgO", "CaO", "Na2O", "K2O", "P2O5"].forEach(function (k) { s += v[k] || 0; });
      if (Q.tieneFeDividido(v)) s += v.FeO + v.Fe2O3; else if (v.FeOT > 0) s += v.FeOT; else if (v.Fe2O3T > 0) s += v.Fe2O3T; else s += (v.FeO || 0) + (v.Fe2O3 || 0);
      // La pérdida por ignición ya incluye el agua y el CO2: no se suman dos veces.
      var agua = v.H2O !== undefined ? v.H2O : (v["H2O+"] || 0) + (v["H2O-"] || 0);
      s += v.LOI !== undefined ? v.LOI : agua + (v.CO2 || 0);
      r.sumaAnalitica = s;
      if (v.Total > 0) r.sumaAnalitica = v.Total;
      if (r.sumaAnalitica < 98 || r.sumaAnalitica > 101.5) r.avisos.push("La suma del análisis es " + r.sumaAnalitica.toFixed(2) + " %.");
      var volat = v.LOI !== undefined ? v.LOI : (v.H2O !== undefined ? v.H2O : v["H2O+"] || 0) + (v.CO2 || 0);
      if (volat > 4) r.avisos.push("Volátiles (LOI/H₂O/CO₂) = " + volat.toFixed(1) + " %: con alteración, el TAS y la norma pueden no ser fiables (Le Maitre et al., 2002, piden H₂O⁺ < 2 % y CO₂ < 0.5 %).");
      if (r.norma.libre.P2O5) r.avisos.push("No hay CaO suficiente para todo el P₂O₅ en apatito; el resto (" + r.norma.libre.P2O5.toFixed(3) + " %) queda sin asignar.");
      if (r.norma.libre.deficitSiO2) r.avisos.push("Falta SiO₂ aun después de toda la desilicatación (" + r.norma.libre.deficitSiO2.toFixed(3) + " %).");
    }
    // Elementos traza en ppm (K, P y Ti desde los óxidos medidos si no vienen como elementos)
    v = m.valores;
    var t = {};
    R.ORDEN_MULTI.concat(R.ORDEN_REE).forEach(function (e) { if (v[e] > 0) t[e] = v[e]; });
    if (!(t.K > 0) && v.K2O > 0) t.K = Q.oxidoAppm("K2O", v.K2O);
    if (!(t.P > 0) && v.P2O5 > 0) t.P = Q.oxidoAppm("P2O5", v.P2O5);
    if (!(t.Ti > 0) && v.TiO2 > 0) t.Ti = Q.oxidoAppm("TiO2", v.TiO2);
    r.trazas = t;
    r.tieneREE = R.ORDEN_REE.filter(function (e) { return t[e] > 0; }).length >= 3;
    return r;
  }

  var API = { procesar: procesar, OPCIONES: OPCIONES, tieneMayores: tieneMayores };
  if (esNode) module.exports = API;
  else root.Analisis = API;
})(this);
