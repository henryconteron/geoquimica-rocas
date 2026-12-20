/* Clasificación química de rocas volcánicas y series magmáticas.
   - TAS: campos de Le Bas et al. (1986), recomendados por la IUGS (Le Maitre et al., 2002).
     Vértices iguales a los de la plantilla TAS de GCDkit (Janoušek et al., 2006).
   - Subdivisiones de Le Maitre et al. (2002): hawaiita/traquibasalto potásico, mugearita/shoshonita,
     benmoreita/latita, basanita/tefrita (ol normativo 10 %), traquita/traquidacita (q en QAPF 20 %),
     basalto alcalino/subalcalino (ne normativa), términos peralcalinos.
   - Rocas ricas en Mg (Le Bas, 2000; Le Maitre et al., 2002): picrita, komatiita, meimechita, boninita.
   - Nombres de Le Bas (1989) en los campos de foidita y tefrita/basanita: nefelinita, melanefelinita, basanita.
   - Límites de series: alcalina/subalcalina de Irvine y Baragar (1971) en el TAS y AFM, ambos con las
     coordenadas medidas por Rickwood (1989); K2O–SiO2 de Peccerillo y Taylor (1976) y de Le Maitre et al. (1989). */
(function (root) {
  "use strict";

  // ----------------------------------------------------------- campos TAS (SiO2, Na2O+K2O)
  var CAMPOS_TAS = [
    { id: "Pc", nombre: "Picrobasalto", poli: [[41, 0], [45, 0], [45, 3], [41, 3]] },
    { id: "B", nombre: "Basalto", poli: [[45, 0], [52, 0], [52, 5], [45, 5]] },
    { id: "O1", nombre: "Andesita basáltica", poli: [[52, 0], [57, 0], [57, 5.9], [52, 5]] },
    { id: "O2", nombre: "Andesita", poli: [[57, 0], [63, 0], [63, 7], [57, 5.9]] },
    { id: "O3", nombre: "Dacita", poli: [[63, 0], [77, 0], [69, 8], [63, 7]] },
    { id: "R", nombre: "Riolita", poli: [[77, 0], [100, 0], [100, 30], [69, 30], [69, 8]] },
    { id: "S1", nombre: "Traquibasalto", poli: [[45, 5], [52, 5], [49.4, 7.3]] },
    { id: "S2", nombre: "Traquiandesita basáltica", poli: [[52, 5], [57, 5.9], [53, 9.3], [49.4, 7.3]] },
    { id: "S3", nombre: "Traquiandesita", poli: [[57, 5.9], [63, 7], [57.6, 11.7], [53, 9.3]] },
    { id: "T", nombre: "Traquita o traquidacita", poli: [[63, 7], [69, 8], [69, 17.73], [57.6, 11.7]] },
    { id: "U1", nombre: "Tefrita o basanita", poli: [[41, 3], [45, 3], [45, 5], [49.4, 7.3], [45, 9.4], [41, 7]] },
    { id: "U2", nombre: "Fonotefrita", poli: [[49.4, 7.3], [53, 9.3], [48.4, 11.5], [45, 9.4]] },
    { id: "U3", nombre: "Tefrifonolita", poli: [[53, 9.3], [57.6, 11.7], [52.5, 14], [48.4, 11.5]] },
    { id: "Ph", nombre: "Fonolita", poli: [[57.6, 11.7], [69, 17.73], [69, 30], [30, 30], [30, 24.15]] },
    { id: "F", nombre: "Foidita", poli: [[30, 0], [41, 0], [41, 7], [45, 9.4], [48.4, 11.5], [52.5, 14], [30, 24.15]] }
  ];
  // Líneas que se dibujan (bordes de campos, sin repetir) y rótulos
  var ROTULOS_TAS = [
    ["Pc", 43, 1.5, "Picro-\nbasalto", 10], ["B", 48.5, 2.5, "Basalto"], ["O1", 54.8, 2.5, "Andesita\nbasáltica"],
    ["O2", 60, 3, "Andesita"], ["O3", 67.5, 3, "Dacita"], ["R", 74, 9.5, "Riolita"], ["S1", 48.8, 5.85, "Traqui-\nbasalto", 9.5],
    ["S2", 52.9, 7.0, "Traqui-\nandesita\nbasáltica", 10], ["S3", 57.8, 8.7, "Traqui-\nandesita"], ["T", 64, 11.6, "Traquita\nTraquidacita"],
    ["U1", 43.2, 6.2, "Tefrita\nBasanita"], ["U2", 49.1, 9.4, "Fono-\ntefrita"], ["U3", 53, 11.6, "Tefri-\nfonolita"],
    ["Ph", 57.5, 14.6, "Fonolita"], ["F", 39, 10.5, "Foidita"]
  ];

  // Irvine y Baragar (1971), límite alcalino/subalcalino en el TAS (Rickwood, 1989)
  var IRVINE_TAS = [[39.2, 0], [40, 0.4], [43.2, 2], [45, 2.8], [48, 4], [50, 4.75], [53.7, 6], [55, 6.4], [60, 8], [65, 8.8], [77.4, 10]];

  function dentro(p, poli) { // rayo; borde incluido por tolerancia
    var x = p[0], y = p[1], c = false;
    for (var i = 0, j = poli.length - 1; i < poli.length; j = i++) {
      var xi = poli[i][0], yi = poli[i][1], xj = poli[j][0], yj = poli[j][1];
      // en el borde
      var cruz = (x - xi) * (yj - yi) - (y - yi) * (xj - xi);
      if (Math.abs(cruz) < 1e-9 && x >= Math.min(xi, xj) - 1e-9 && x <= Math.max(xi, xj) + 1e-9 && y >= Math.min(yi, yj) - 1e-9 && y <= Math.max(yi, yj) + 1e-9) return true;
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c;
    }
    return c;
  }
  function campoTAS(si, al) {
    if (!(si > 0) || !(al >= 0)) return null;
    for (var i = 0; i < CAMPOS_TAS.length; i++) if (dentro([si, al], CAMPOS_TAS[i].poli)) return CAMPOS_TAS[i];
    return null;
  }
  // y de una polilínea a una abscisa x (interpolación lineal; fuera del rango, NaN)
  function yEn(linea, x) {
    for (var i = 1; i < linea.length; i++) {
      var a = linea[i - 1], b = linea[i];
      if (x >= Math.min(a[0], b[0]) && x <= Math.max(a[0], b[0])) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
    }
    return NaN;
  }
  function serieIrvineTAS(si, al) {
    var y = yEn(IRVINE_TAS, si);
    if (isNaN(y)) return si < 39.2 ? "alcalina" : "";
    return al > y ? "alcalina" : "subalcalina";
  }

  /* Nombre IUGS de una roca volcánica.
     c: composición en base anhidra a 100 % (con FeO y Fe2O3, como la ajustada para la norma)
     w: norma CIPW en % en peso (CIPW.norma(...).pct). Devuelve {campo, nombre, detalle[]} */
  function nombreVolcanica(c, w) {
    var si = c.SiO2, al = c.Na2O + c.K2O, mg = c.MgO, ti = c.TiO2, det = [];
    // Rocas ricas en Mg primero (Le Bas, 2000)
    if (si >= 30 && si < 52 && mg > 18 && al < 2) {
      det.push("MgO > 18 %, Na₂O + K₂O < 2 % (Le Bas, 2000)");
      return { campo: null, id: ti < 1 ? "KOM" : "MEI", nombre: ti < 1 ? "Komatiita" : "Meimechita", detalle: det.concat(ti < 1 ? "TiO₂ < 1 %" : "TiO₂ ≥ 1 %") };
    }
    if (si >= 30 && si < 52 && mg > 12 && al < 3) {
      return { campo: null, id: "PIC", nombre: "Picrita", detalle: ["MgO > 12 %, Na₂O + K₂O < 3 % (Le Bas, 2000)"] };
    }
    if (si >= 52 && mg > 8 && ti < 0.5) {
      return { campo: null, id: "BON", nombre: "Boninita", detalle: ["SiO₂ > 52 %, MgO > 8 %, TiO₂ < 0.5 % (Le Bas, 2000)"] };
    }
    var f = campoTAS(si, al);
    if (!f) return { campo: null, id: null, nombre: "Fuera de los campos del TAS", detalle: [] };
    var nombre = f.nombre, sub = "";
    var molNaK = c.Na2O / 61.979 * 2 + c.K2O / 94.196 * 2, molAl = c.Al2O3 / 101.961 * 2;
    var peralc = molNaK > molAl;
    switch (f.id) {
      case "B": nombre = w.Ne > 0 ? "Basalto alcalino" : "Basalto subalcalino"; det.push(w.Ne > 0 ? "con nefelina normativa" : "sin nefelina normativa"); break;
      case "S1": nombre = (c.Na2O - 2 >= c.K2O) ? "Hawaiita" : "Traquibasalto potásico"; det.push("Na₂O − 2 " + (c.Na2O - 2 >= c.K2O ? "≥" : "<") + " K₂O"); break;
      case "S2": nombre = (c.Na2O - 2 >= c.K2O) ? "Mugearita" : "Shoshonita"; det.push("Na₂O − 2 " + (c.Na2O - 2 >= c.K2O ? "≥" : "<") + " K₂O"); break;
      case "S3": nombre = (c.Na2O - 2 >= c.K2O) ? "Benmoreita" : "Latita"; det.push("Na₂O − 2 " + (c.Na2O - 2 >= c.K2O ? "≥" : "<") + " K₂O"); break;
      case "T":
        var qa = w.Q + w.Or + w.Ab + w.An, q = qa > 0 ? 100 * w.Q / qa : 0;
        nombre = q < 20 ? "Traquita" : "Traquidacita"; det.push("q / (q + or + ab + an) = " + q.toFixed(1) + " %");
        if (peralc && q < 20) { nombre = "Traquita peralcalina"; det.push("(Na + K)/Al molar > 1"); }
        break;
      case "R": if (peralc) { nombre = "Riolita peralcalina"; det.push("(Na + K)/Al molar > 1"); } break;
      case "U1": nombre = w.Ol > 10 ? "Basanita" : "Tefrita"; det.push("olivino normativo " + (w.Ol > 10 ? "> " : "≤ ") + "10 %"); break;
    }
    if (f.id === "U1" || f.id === "F") {
      // Le Bas (1989), como lo aplica SINCLAS (Verma et al., 2002)
      if (w.Ne > 20) sub = "nefelinita";
      else if (w.Ab < 5) sub = "melanefelinita";
      else sub = "basanita";
      det.push("Le Bas (1989): ne = " + w.Ne.toFixed(1) + " %, ab = " + w.Ab.toFixed(1) + " % → " + sub);
    }
    return { campo: f, id: f.id, nombre: nombre, sub: sub, detalle: det };
  }

  // ----------------------------------------------------------- AFM (Irvine y Baragar, 1971)
  // Puntos del límite toleítico/calcoalcalino (A, F, M en %), medidos por Rickwood (1989, tabla 3)
  var IRVINE_AFM = [[58.8, 36.2, 5], [47.6, 42.4, 10], [29.6, 52.6, 17.8], [25.4, 54.6, 20], [21.4, 54.6, 24],
    [19.4, 52.8, 27.8], [18.9, 51.1, 30], [16.6, 43.4, 40], [15, 35, 50]];
  function afm(c) { // c con FeOT
    var A = c.Na2O + c.K2O, F = c.FeOT, M = c.MgO, s = A + F + M;
    return s > 0 ? { A: 100 * A / s, F: 100 * F / s, M: 100 * M / s } : null;
  }
  // Serie AFM: compara F con el F del límite a la misma razón M/(A+M)
  function serieAFM(p) {
    if (!p) return "";
    var r = p.M / (p.A + p.M);
    var pts = IRVINE_AFM.map(function (q) { return [q[2] / (q[0] + q[2]), q[1]]; });
    if (r < pts[0][0] || r > pts[pts.length - 1][0]) return "";
    var fl = yEn(pts, r);
    return p.F > fl ? "toleítica" : "calcoalcalina";
  }

  // ----------------------------------------------------------- K2O–SiO2
  // Peccerillo y Taylor (1976), puntos de la plantilla de GCDkit
  var PT76 = {
    bajoK: [[48, 0.3], [52, 0.5], [56, 0.7], [63, 1.0], [70, 1.3], [78, 1.6]],
    altoK: [[48, 1.2], [52, 1.5], [56, 1.8], [63, 2.4], [70, 3.0], [75, 3.43]],
    shosh: [[48, 1.6], [52, 2.4], [56, 3.2], [63, 4.0], [70, 4.8]]
  };
  var LM89 = { bajoK: [[48, 0.3], [68, 1.2]], altoK: [[48, 1.2], [68, 3.1]] };
  function serieK2O(si, k, esquema) {
    if (esquema === "lm89") {
      if (si < 48 || si > 68) return "";
      var b = yEn(LM89.bajoK, si), a = yEn(LM89.altoK, si);
      return k < b ? "bajo K" : (k < a ? "medio K" : "alto K");
    }
    if (si < 48) return "";
    var y1 = yEn(PT76.bajoK, si), y2 = yEn(PT76.altoK, si), y3 = yEn(PT76.shosh, si);
    if (isNaN(y1)) return "";
    if (k < y1) return "toleítica (bajo K)";
    if (isNaN(y2) || k < y2) return "calcoalcalina";
    if (isNaN(y3) || k < y3) return "calcoalcalina alto K";
    return "shoshonítica";
  }

  // ----------------------------------------------------------- Shand (Maniar y Piccoli, 1989)
  function shand(acnk, ank) {
    if (ank < 1) return "peralcalina";
    return acnk > 1 ? "peraluminosa" : "metaluminosa";
  }

  var API = {
    CAMPOS_TAS: CAMPOS_TAS, ROTULOS_TAS: ROTULOS_TAS, IRVINE_TAS: IRVINE_TAS, IRVINE_AFM: IRVINE_AFM, PT76: PT76, LM89: LM89,
    dentro: dentro, campoTAS: campoTAS, yEn: yEn, serieIrvineTAS: serieIrvineTAS, nombreVolcanica: nombreVolcanica,
    afm: afm, serieAFM: serieAFM, serieK2O: serieK2O, shand: shand
  };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.Clasif = API;
})(this);
