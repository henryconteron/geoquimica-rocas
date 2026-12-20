/* Norma CIPW (Cross, Iddings, Pirsson y Washington, 1902) en la versión estandarizada de
   Verma et al. (2003, SINCLAS): óxidos menores sumados a sus mayores con masas molares
   corregidas, orden fijo de asignación y desilicatación hy→ol, tn→pf, ab→ne, or→lc,
   wo→cs, di→cs+ol, lc→kp.
   Entrada: % en peso con el hierro ya repartido en FeO y Fe2O3 (ver Quimica.repartirFe).
   Salida: % en peso de cada mineral normativo e índices derivados. */
(function (root) {
  "use strict";
  var Q = (typeof module !== "undefined" && module.exports) ? require("./quimica.js") : root.Quimica;
  var MM = Q.MM, PA = Q.PA;

  var COMPONENTES = Q.MAYORES.concat(["CO2", "SO3", "Cr2O3", "NiO", "CoO", "BaO", "SrO", "ZrO2", "V2O3", "Rb2O", "Cs2O", "Li2O", "F", "Cl", "S"]);

  // Normaliza a 100 los componentes que entran en la norma (sin H2O ni LOI), como SINCLAS.
  function ajustar(a) {
    var o = {}, s = 0;
    COMPONENTES.forEach(function (k) { o[k] = a[k] > 0 ? a[k] : 0; s += o[k]; });
    if (!(s > 0)) throw new Error("Análisis vacío");
    COMPONENTES.forEach(function (k) { o[k] *= 100 / s; });
    return { comp: o, sumaEntrada: s };
  }

  // Grupo de óxidos que se suman: moles totales y masa molar media ponderada
  function grupo(mol, lista) {
    var n = 0, w = 0;
    lista.forEach(function (ox) { n += mol[ox]; w += mol[ox] * MM[ox]; });
    return { n: n, M: n > 0 ? w / n : MM[lista[0]] };
  }

  var NOMBRES = {
    Q: "cuarzo", C: "corindón", Z: "circón", Or: "ortoclasa", Ab: "albita", An: "anortita", Lc: "leucita",
    Ne: "nefelina", Kp: "kaliofilita", Ac: "acmita", Ns: "metasilicato de sodio", Ks: "metasilicato de potasio",
    Di: "diópsido", DiMg: "diópsido (Mg)", DiFe: "diópsido (Fe)", Wo: "wollastonita", Hy: "hiperstena",
    HyMg: "enstatita", HyFe: "ferrosilita", Ol: "olivino", Fo: "forsterita", Fa: "fayalita",
    Cs: "silicato dicálcico", Mt: "magnetita", Hm: "hematita", Il: "ilmenita", Tn: "titanita", Pf: "perovskita",
    Ru: "rutilo", Ap: "apatito", Cc: "calcita", Fr: "fluorita", Hl: "halita", Th: "thenardita", Pr: "pirita", Cm: "cromita"
  };
  var ORDEN = ["Q", "C", "Z", "Or", "Ab", "An", "Lc", "Ne", "Kp", "Ac", "Ns", "Ks", "DiMg", "DiFe", "Wo",
    "HyMg", "HyFe", "Fo", "Fa", "Cs", "Mt", "Hm", "Il", "Tn", "Pf", "Ru", "Ap", "Cc", "Fr", "Hl", "Th", "Pr", "Cm"];

  function norma(entrada) {
    var aj = ajustar(entrada), c = aj.comp, mol = {};
    COMPONENTES.forEach(function (k) {
      mol[k] = c[k] / (k === "F" || k === "Cl" || k === "S" ? PA[k] : MM[k]);
    });

    // Óxidos menores sumados a sus mayores (Verma et al., 2003)
    var gFe = grupo(mol, ["FeO", "MnO", "NiO", "CoO"]);
    var gCa = grupo(mol, ["CaO", "SrO", "BaO"]);
    var gK = grupo(mol, ["K2O", "Rb2O", "Cs2O"]);
    var gNa = grupo(mol, ["Na2O", "Li2O"]);
    var gCr = grupo(mol, ["Cr2O3", "V2O3"]);
    var MFeO = gFe.M, MCaO = gCa.M, MK2O = gK.M, MNa2O = gNa.M, MCr2O3 = gCr.M;
    var MSi = MM.SiO2, MAl = MM.Al2O3, MTi = MM.TiO2, MFe3 = MM.Fe2O3, MMg = MM.MgO, MP = MM.P2O5;

    // Masas molares de los minerales normativos con las masas corregidas
    var MW = {
      Q: MSi, C: MAl, Z: MM.ZrO2 + MSi, Ru: MTi,
      Or: MK2O + MAl + 6 * MSi, Ab: MNa2O + MAl + 6 * MSi, An: MCaO + MAl + 2 * MSi,
      Lc: MK2O + MAl + 4 * MSi, Ne: MNa2O + MAl + 2 * MSi, Kp: MK2O + MAl + 2 * MSi,
      Ac: MNa2O + MFe3 + 4 * MSi, Ns: MNa2O + MSi, Ks: MK2O + MSi,
      DiMg: MCaO + MMg + 2 * MSi, DiFe: MCaO + MFeO + 2 * MSi, Wo: MCaO + MSi,
      HyMg: MMg + MSi, HyFe: MFeO + MSi, Fo: 2 * MMg + MSi, Fa: 2 * MFeO + MSi, Cs: 2 * MCaO + MSi,
      Mt: MFeO + MFe3, Hm: MFe3, Il: MFeO + MTi, Tn: MCaO + MTi + MSi, Pf: MCaO + MTi,
      Ap: 10 / 3 * MCaO + MP, ApF: 3 * MCaO + (MCaO - PA.O) / 3 + 2 / 3 * PA.F + MP, Cc: MCaO + MM.CO2,
      Fr: (MCaO - PA.O) + 2 * PA.F, Hl: (MNa2O - PA.O) / 2 + PA.Cl, Th: MNa2O + MM.SO3,
      Pr: (MFeO - PA.O) + 2 * PA.S, Cm: MFeO + MCr2O3
    };

    var Si = mol.SiO2, Ti = mol.TiO2, Al = mol.Al2O3, Fe3 = mol.Fe2O3, Fe = gFe.n, Mg = mol.MgO,
      Ca = gCa.n, Na = gNa.n, K = gK.n, P = mol.P2O5, Cr = gCr.n, Zr = mol.ZrO2, CO2 = mol.CO2,
      SO3 = mol.SO3, F = mol.F, Cl = mol.Cl, S = mol.S;
    var n = {}; ORDEN.concat(["Di", "Hy", "Ol", "ApF"]).forEach(function (k) { n[k] = 0; });
    var Y = 0, libreO = 0, libre = {};

    // 1. Circón
    n.Z = Zr; Y += Zr;
    // 2. Apatito: 10/3 CaO por P2O5. Con flúor, primero fluorapatito (3CaO·P2O5·⅓CaF2, 2/3 F por
    //    P2O5) y el resto como apatito sin flúor, como en Verma et al. (2003). Si falta CaO, el P2O5
    //    sobrante queda sin asignar.
    var nAp = Ca >= 10 / 3 * P ? P : Ca * 0.3;
    if (nAp < P) libre.P2O5 = P - nAp;
    var nFAp = Math.min(nAp, 1.5 * F);           // P2O5 que va a fluorapatito
    n.ApF = nFAp; n.Ap = nAp - nFAp; Ca -= 10 / 3 * nAp; if (Ca < 0) Ca = 0;
    F -= 2 / 3 * nFAp; libreO += nFAp / 3;       // ⅓ O por P2O5 sustituido por F
    // 3. Fluorita con el F sobrante
    if (F > 1e-15) { var fr = Math.min(F / 2, Ca); n.Fr = fr; Ca -= fr; libreO += fr; if (F - 2 * fr > 1e-12) libre.F = F - 2 * fr; }
    // 4. Halita
    if (Cl > 0) { var hl = Math.min(Cl, 2 * Na); n.Hl = hl; Na -= hl / 2; libreO += hl / 2; if (Cl - hl > 1e-12) libre.Cl = Cl - hl; }
    // 5. Thenardita
    if (SO3 > 0) { var th = Math.min(SO3, Na); n.Th = th; Na -= th; if (SO3 - th > 1e-12) libre.SO3 = SO3 - th; }
    // 6. Pirita
    if (S > 0) { var pr = Math.min(S / 2, Fe); n.Pr = pr; Fe -= pr; libreO += pr; if (S - 2 * pr > 1e-12) libre.S = S - 2 * pr; }
    // 7. Calcita
    if (CO2 > 0) { var cc = Math.min(CO2, Ca); n.Cc = cc; Ca -= cc; if (CO2 - cc > 1e-12) libre.CO2 = CO2 - cc; }
    // 8. Cromita
    if (Cr > 0) { var cm = Math.min(Cr, Fe); n.Cm = cm; Fe -= cm; if (Cr - cm > 1e-12) libre.Cr2O3 = Cr - cm; }
    // 9. Ilmenita; el TiO2 sobrante queda para titanita o rutilo
    var il = Math.min(Ti, Fe); n.Il = il; Ti -= il; Fe -= il;
    // 10. Ortoclasa provisional (exceso de K2O → metasilicato de potasio)
    if (Al >= K) { n.Or = K; Al -= K; Y += 6 * K; }
    else { n.Or = Al; n.Ks = K - Al; Y += 6 * Al + n.Ks; Al = 0; }
    // 11. Albita provisional (exceso de Na2O → acmita y metasilicato de sodio)
    var naExc = 0;
    if (Al >= Na) { n.Ab = Na; Al -= Na; Y += 6 * Na; }
    else { n.Ab = Al; naExc = Na - Al; Y += 6 * Al; Al = 0; }
    if (naExc > 0) {
      var ac = Math.min(naExc, Fe3); n.Ac = ac; Fe3 -= ac; Y += 4 * ac;
      n.Ns = naExc - ac; Y += n.Ns;
    }
    // 12. Anortita; el Al2O3 sobrante es corindón
    if (Al >= Ca) { n.An = Ca; Al -= Ca; Ca = 0; } else { n.An = Al; Ca -= Al; Al = 0; }
    Y += 2 * n.An; n.C = Al;
    // 13. Titanita provisional y rutilo
    if (Ti > 0) {
      var tn = Math.min(Ti, Ca); n.Tn = tn; Ca -= tn; Ti -= tn; Y += tn; n.Ru = Ti;
    }
    // 14. Magnetita y hematita
    var mt = Math.min(Fe3, Fe); n.Mt = mt; Fe3 -= mt; Fe -= mt; n.Hm = Fe3;
    // 15. Diópsido y wollastonita provisionales; 16. hiperstena provisional
    var xMg = Mg + Fe > 0 ? Mg / (Mg + Fe) : 1;
    if (Ca > 0) {
      if (Ca <= Mg + Fe) { n.Di = Ca; } else { n.Di = Mg + Fe; n.Wo = Ca - n.Di; }
      Y += 2 * n.Di + n.Wo;
    }
    n.Hy = Mg + Fe - n.Di; Y += n.Hy;

    // 17. Balance de sílice
    var D = Si - Y;
    if (D >= 0) n.Q = D;
    else {
      var d = -D;
      // hy → ol (libera 1/2 SiO2 por hy)
      if (d <= n.Hy / 2) { n.Ol = d; n.Hy -= 2 * d; d = 0; } else { n.Ol = n.Hy / 2; d -= n.Hy / 2; n.Hy = 0; }
      // tn → pf (libera 1)
      if (d > 0 && n.Tn > 0) { if (d <= n.Tn) { n.Pf = d; n.Tn -= d; d = 0; } else { n.Pf = n.Tn; d -= n.Tn; n.Tn = 0; } }
      // ab → ne (libera 4)
      if (d > 0 && n.Ab > 0) { if (d <= 4 * n.Ab) { n.Ne = d / 4; n.Ab -= d / 4; d = 0; } else { n.Ne = n.Ab; d -= 4 * n.Ab; n.Ab = 0; } }
      // or → lc (libera 2)
      if (d > 0 && n.Or > 0) { if (d <= 2 * n.Or) { n.Lc = d / 2; n.Or -= d / 2; d = 0; } else { n.Lc = n.Or; d -= 2 * n.Or; n.Or = 0; } }
      // wo → cs (libera 1/2 por wo)
      if (d > 0 && n.Wo > 0) { if (d <= n.Wo / 2) { n.Cs = d; n.Wo -= 2 * d; d = 0; } else { n.Cs = n.Wo / 2; d -= n.Wo / 2; n.Wo = 0; } }
      // di → cs + ol (libera 1 por di; cada di da 1/2 cs y 1/2 ol)
      if (d > 0 && n.Di > 0) {
        var x = Math.min(d, n.Di); n.Cs += x / 2; n.Ol += x / 2; n.Di -= x; d -= x;
      }
      // lc → kp (libera 2)
      if (d > 0 && n.Lc > 0) { if (d <= 2 * n.Lc) { n.Kp = d / 2; n.Lc -= d / 2; d = 0; } else { n.Kp = n.Lc; d -= 2 * n.Lc; n.Lc = 0; } }
      if (d > 1e-12) libre.deficitSiO2 = d;
    }

    // Reparto Mg–Fe de los ferromagnesianos
    n.DiMg = n.Di * xMg; n.DiFe = n.Di * (1 - xMg);
    n.HyMg = n.Hy * xMg; n.HyFe = n.Hy * (1 - xMg);
    n.Fo = n.Ol * xMg; n.Fa = n.Ol * (1 - xMg);

    var w = {}, suma = 0;
    ORDEN.forEach(function (k) { w[k] = n[k] * MW[k]; if (k === "Ap") w[k] += n.ApF * MW.ApF; if (Math.abs(w[k]) < 1e-12) w[k] = 0; suma += w[k]; });
    w.Di = w.DiMg + w.DiFe; w.Hy = w.HyMg + w.HyFe; w.Ol = w.Fo + w.Fa;

    var libreMasa = {};
    Object.keys(libre).forEach(function (k) {
      var M = k === "deficitSiO2" ? MSi : (k === "F" || k === "Cl" || k === "S" ? PA[k] : MM[k]);
      libreMasa[k] = libre[k] * M;
    });

    // Índices derivados
    var DI = w.Q + w.Or + w.Ab + w.Ne + w.Lc + w.Kp;                                  // Thornton y Tuttle (1960)
    var CI = w.An + 2.1570577 * w.DiMg + w.Fo + 0.7007616 * w.HyMg;                    // Poldervaart y Parker (1964)
    var plg = w.Ab + w.An, anPlag = plg > 0 ? 100 * w.An / plg : NaN;
    var qapf = w.Q + w.An + w.Ab + w.Or, qNorm = qapf > 0 ? 100 * w.Q / qapf : 0;
    return {
      pct: w, moles: n, suma: suma, oxigenoLibre: libreO * PA.O, libre: libreMasa, ajustado: c,
      sumaEntrada: aj.sumaEntrada, xMg: xMg, indices: { DI: DI, CI: CI, anPlag: anPlag, qEnQAPF: qNorm, salicos: w.Q + w.C + w.Z + w.Or + w.Ab + w.An + w.Lc + w.Ne + w.Kp, femicos: suma - (w.Q + w.C + w.Z + w.Or + w.Ab + w.An + w.Lc + w.Ne + w.Kp) }
    };
  }

  var API = { norma: norma, ajustar: ajustar, NOMBRES: NOMBRES, ORDEN: ORDEN, COMPONENTES: COMPONENTES };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.CIPW = API;
})(this);
