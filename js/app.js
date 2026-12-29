/* Interfaz de la herramienta de geoquímica de rocas. */
/* global Marco, Quimica, CIPW, Clasif, Referencias, Analisis, Lectura, Ejemplos, Graficos, Metodologia */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var CLAVE = "geoquimica-rocas-v1";
  var est = {
    texto: "", fe: "lemaitre-v", feValor: 0.15, mg: "fe2", k2o: "pt76", trazasEnNorma: true, acnkAp: false, bajoLimite: "mitad",
    reeNorm: "ci-b84", multiNorm: "pm-sm89", patrones: [], ocultos: [], v: 2, ej: ""
  };
  var resultados = [], grupos = [], figuras = {}, avisosLectura = [];

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function f(v, d) { return (v === undefined || v === null || !isFinite(v)) ? "–" : Number(v).toFixed(d).replace("-", "−"); }
  function sub(s) { return esc(s).replace(/([A-Za-z\)])(\d+)/g, "$1<sub>$2</sub>"); }
  function nota(t, tipo) {
    var n = $("nota-estado"); n.textContent = t; n.classList.remove("oculta");
    n.className = "nota-estado" + (tipo ? " " + tipo : "");
    clearTimeout(nota.t); nota.t = setTimeout(function () { n.classList.add("oculta"); }, 4000);
  }

  // ------------------------------------------------------------ persistencia
  function guardar() { Marco.guardarEn(CLAVE, JSON.stringify(est)); }
  function cargar() {
    try { var g = JSON.parse(Marco.guardado(CLAVE) || "null"); if (g && typeof g === "object") {
      // La versión anterior abría con las cuatro suites y las guardaba: si siguen intactas, no son datos de la persona.
      if (g.v !== 2) { if (g.texto === Ejemplos.suites) g.texto = ""; else if (g.texto === Ejemplos.referencias) g.ej = "referencias"; g.v = 2; }
      // Solo entran los campos conocidos y con su tipo.
      Object.keys(est).forEach(function (k) { if (typeof g[k] === typeof est[k] && Array.isArray(g[k]) === Array.isArray(est[k])) est[k] = g[k]; });
    } } catch (e) { /* nada */ }
  }
  // Las suites y las composiciones de referencia en una sola tabla, para ver mayores y trazas a la vez.
  function juntar(a, b) {
    var A = a.trim().split("\n").map(function (l) { return l.split("\t"); }), B = b.trim().split("\n").map(function (l) { return l.split("\t"); }), cab = A[0].concat(B[0].filter(function (c) { return A[0].indexOf(c) < 0; }));
    return [cab].concat(A.slice(1).map(function (f) { return cab.map(function (_, i) { return f[i] || ""; }); }), B.slice(1).map(function (f) { return cab.map(function (c) { var i = B[0].indexOf(c); return i < 0 ? "" : f[i]; }); })).map(function (f) { return f.join("\t"); }).join("\n");
  }
  function ponerTexto(t, ej) { clearTimeout(temporizador); temporizador = null; est.texto = t; est.ej = ej || ""; est.ocultos = []; $("d-texto").value = t; guardar(); calcular(); }

  // ------------------------------------------------------------ cálculo
  function opciones() { return { fe: est.fe, feValor: est.feValor, mgFe: est.mg, k2o: est.k2o, trazasEnNorma: est.trazasEnNorma, acnkAp: est.acnkAp, bajoLimite: est.bajoLimite }; }
  function calcular() {
    var tabla = Lectura.tablaDeTexto(est.texto);
    var r = Lectura.muestrasDeTabla(tabla);
    avisosLectura = r.avisos;
    var op = opciones();
    resultados = r.muestras.map(function (m) {
      try { return Analisis.procesar(m, op); }
      catch (e) { return { nombre: m.nombre, grupo: m.grupo, valores: m.valores, trazas: {}, avisos: ["No se pudo calcular: " + e.message] }; }
    });
    grupos = [];
    resultados.forEach(function (x) { var g = Graficos.grupoDe(x); if (grupos.indexOf(g) < 0) grupos.push(g); });
    Graficos.orden.lista = grupos.slice();
    est.ocultos = est.ocultos.filter(function (g) { return grupos.indexOf(g) >= 0; });
    pintar(); Marco.refrescar();
  }
  function visibles() { return resultados.filter(function (x) { return est.ocultos.indexOf(Graficos.grupoDe(x)) < 0; }); }

  // ------------------------------------------------------------ pintar
  function figura(id, svgTexto) { figuras[id] = svgTexto; var c = $("f-" + id); if (c) c.innerHTML = svgTexto; }

  function pintar() {
    var hay = resultados.length > 0, conMay = resultados.some(function (x) { return x.tieneMayores; }), conTr = resultados.some(function (x) { return Object.keys(x.trazas || {}).length >= 3; });
    $("d-vacio").classList.toggle("oculto", hay);
    $("d-contenido").classList.toggle("oculto", !hay);
    document.querySelectorAll(".solo-vacio").forEach(function (e) { e.classList.toggle("oculto", conMay); });
    document.querySelectorAll(".con-datos").forEach(function (e) { e.classList.toggle("oculto", !conMay); });
    document.querySelector(".solo-vacio-t").classList.toggle("oculto", conTr);
    document.querySelector(".con-trazas").classList.toggle("oculto", !conTr);
    var nMay = resultados.filter(function (x) { return x.tieneMayores; }).length;
    var res = $("d-resumen");
    res.innerHTML = hay ? "<b>" + resultados.length + "</b> muestras leídas, " + nMay + " con óxidos mayores completos" +
      (grupos.length > 1 ? ", en " + grupos.length + " grupos" : "") + "." + avisosLectura.map(function (a) { return "<br>" + esc(a); }).join("") : (est.texto.trim() ? "No se reconoció ninguna muestra. Revisa los encabezados." : "");
    pintarGrupos();
    var vis = visibles();
    if (conMay) {
      figura("tas", Graficos.tas(vis));
      figura("afm", Graficos.afm(vis));
      figura("k2o", Graficos.k2o(vis, { esquema: est.k2o }));
      figura("shand", Graficos.shand(vis));
      figura("harker", Graficos.harker(vis));
    } else ["tas", "afm", "k2o", "shand", "harker"].forEach(function (id) { delete figuras[id]; $("f-" + id).innerHTML = ""; });
    tablaLeida(); tablaClasif(); tablaIndices(); tablaNorma();
    if (conTr) pintarTrazas(vis);
  }

  function pintarGrupos() {
    var c = $("d-grupos"); c.innerHTML = "";
    var est2 = Graficos.estilos(grupos);
    grupos.forEach(function (g) {
      var b = document.createElement("button"); b.type = "button";
      var n = resultados.filter(function (x) { return Graficos.grupoDe(x) === g; }).length;
      b.innerHTML = "<span class='etq-grupo' style='background:" + est2[g].color + "'></span>" + esc(g) + " (" + n + ")";
      if (est.ocultos.indexOf(g) >= 0) b.className = "apagado";
      b.setAttribute("aria-pressed", est.ocultos.indexOf(g) < 0 ? "true" : "false");
      b.onclick = function () {
        var i = est.ocultos.indexOf(g);
        if (i >= 0) est.ocultos.splice(i, 1); else est.ocultos.push(g);
        guardar(); pintar();
      };
      c.appendChild(b);
    });
    c.parentNode.classList.toggle("oculto", grupos.length < 2);
  }

  function tablaLeida() {
    var ks = []; resultados.forEach(function (r) { Object.keys(r.valores).forEach(function (k) { if (ks.indexOf(k) < 0) ks.push(k); }); });
    $("t-leido").innerHTML = "<thead><tr><th class='izq'>Muestra</th>" + ks.map(function (k) { return "<th class='num'>" + sub(k) + "</th>"; }).join("") + "</tr></thead><tbody>" + resultados.map(function (r) { return "<tr><td class='izq'>" + esc(r.nombre) + "</td>" + ks.map(function (k) { var v = r.valores[k]; return "<td class='num'>" + (v === undefined ? "" : +(+v).toPrecision(4)) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody><caption>Óxidos en % en peso y trazas en ppm.</caption>";
  }

  function tablaClasif() {
    var h = "<thead><tr><th class='izq'>Muestra</th><th>Grupo</th><th>Nombre (TAS, IUGS)</th><th>Serie (Irvine y Baragar)</th><th>AFM</th><th>K₂O–SiO₂</th><th>Shand</th><th class='num'>Mg#</th></tr></thead><tbody>";
    resultados.forEach(function (r) {
      if (!r.tieneMayores) { h += "<tr><td class='izq'>" + esc(r.nombre) + "</td><td>" + esc(r.grupo) + "</td><td colspan='6'>Sin óxidos mayores completos" + (r.avisos.length ? "<span class='av'>" + r.avisos.map(esc).join("<br>") + "</span>" : "") + "</td></tr>"; return; }
      var n = r.nombreIUGS, nom = esc(n.nombre) + (n.sub ? " · " + esc(n.sub) : "");
      var det = n.detalle && n.detalle.length ? "<span class='av' style='color:var(--suave)'>" + n.detalle.map(sub).join("; ") + "</span>" : "";
      var av = r.avisos.length ? "<span class='av'>" + r.avisos.map(esc).join("<br>") + "</span>" : "";
      h += "<tr><td class='izq'>" + esc(r.nombre) + "</td><td>" + esc(r.grupo) + "</td><td>" + nom + det + av + "</td><td>" + (r.serieTAS || "–") + "</td><td>" + (r.serieAFM || "–") + "</td><td>" + (r.serieK || "–") + "</td><td>" + r.shand + "</td><td class='num'>" + f(r.mg, 1) + "</td></tr>";
    });
    $("t-clasif").innerHTML = h + "</tbody>";
  }

  function tablaIndices() {
    var h = "<thead><tr><th class='izq'>Muestra</th><th class='num'>SiO₂*</th><th class='num'>FeO<sub>T</sub>*</th><th class='num'>Fe₂O₃/FeO</th><th class='num'>Mg#</th><th class='num'>A/CNK</th><th class='num'>A/NK</th><th class='num'>Fe*</th><th class='num'>MALI</th><th class='num'>IS</th><th class='num'>IDif</th><th class='num'>ICr</th><th class='num'>Suma</th></tr></thead><tbody>";
    resultados.forEach(function (r) {
      if (!r.tieneMayores) return;
      h += "<tr><td class='izq'>" + esc(r.nombre) + "</td><td class='num'>" + f(r.anh.SiO2, 2) + "</td><td class='num'>" + f(r.anh.FeOT, 2) + "</td><td class='num'>" + f(r.fe.Fe2O3 / r.fe.FeO, 2) + "</td><td class='num'>" + f(r.mg, 1) + "</td><td class='num'>" + f(r.ACNK, 3) + "</td><td class='num'>" + f(r.ANK, 3) +
        "</td><td class='num'>" + f(r.feStar, 3) + "</td><td class='num'>" + f(r.mali, 2) + "</td><td class='num'>" + f(r.SI, 1) + "</td><td class='num'>" + f(r.norma.indices.DI, 1) + "</td><td class='num'>" + f(r.norma.indices.CI, 1) + "</td><td class='num'>" + f(r.sumaAnalitica, 2) + "</td></tr>";
    });
    $("t-indices").innerHTML = h + "</tbody><caption>* base anhidra a 100 %. Fe₂O₃/FeO en masa tras el reparto. Mg# molar. Fe* = FeOT/(FeOT + MgO) y MALI = Na₂O + K₂O − CaO (Frost et al., 2001). IS: índice de solidificación (Kuno, 1959). IDif: índice de diferenciación (Thornton y Tuttle, 1960). ICr: índice de cristalización (Poldervaart y Parker, 1964).</caption>";
  }

  function tablaNorma() {
    var con = resultados.filter(function (r) { return r.tieneMayores; });
    if (!con.length) { $("t-norma").innerHTML = ""; $("t-ajustada").innerHTML = ""; return; }
    var mins = CIPW.ORDEN.filter(function (k) { return con.some(function (r) { return r.norma.pct[k] > 5e-4; }); });
    var cab = "<thead><tr><th class='izq'>Mineral</th>" + con.map(function (r) { return "<th class='num'>" + esc(r.nombre) + "</th>"; }).join("") + "</tr></thead><tbody>";
    var h = cab;
    mins.forEach(function (k) {
      h += "<tr><td class='izq'>" + k + " <span style='color:var(--suave)'>" + CIPW.NOMBRES[k] + "</span></td>" + con.map(function (r) { var v = r.norma.pct[k]; return "<td class='num'>" + (v > 5e-4 ? v.toFixed(3) : "") + "</td>"; }).join("") + "</tr>";
    });
    function fila(t, fn, d) { return "<tr class='fila-sub'><td class='izq'>" + t + "</td>" + con.map(function (r) { return "<td class='num'>" + f(fn(r), d) + "</td>"; }).join("") + "</tr>"; }
    h += fila("Suma", function (r) { return r.norma.suma; }, 3);
    h += fila("O liberado (F, Cl, S)", function (r) { return r.norma.oxigenoLibre; }, 3);
    h += fila("Índice de diferenciación", function (r) { return r.norma.indices.DI; }, 2);
    h += fila("An en plagioclasa (%)", function (r) { return r.norma.indices.anPlag; }, 1);
    $("t-norma").innerHTML = h + "</tbody>";
    $("n-norma").innerHTML = "Minerales en % en peso con el hierro repartido según la opción elegida (" + esc(con[0].fe.nota || "") + "). Di, Hy y Ol se reparten en sus extremos de Mg y Fe con la razón Mg/(Mg + Fe²⁺ + Mn) de la roca.";
    var comps = CIPW.COMPONENTES.filter(function (k) { return con.some(function (r) { return r.ajustado[k] > 5e-4; }); });
    var t = "<thead><tr><th class='izq'>%</th>" + con.map(function (r) { return "<th class='num'>" + esc(r.nombre) + "</th>"; }).join("") + "</tr></thead><tbody>";
    comps.forEach(function (k) { t += "<tr><td class='izq'>" + sub(k) + "</td>" + con.map(function (r) { return "<td class='num'>" + (r.ajustado[k] > 5e-4 ? r.ajustado[k].toFixed(3) : "") + "</td>"; }).join("") + "</tr>"; });
    $("t-ajustada").innerHTML = t + "</tbody>";
  }

  function pintarTrazas(vis) {
    var ree = Graficos.arana(vis, { tipo: "ree", norm: est.reeNorm });
    figura("ree", ree.svg);
    $("n-ree").textContent = ree.n ? ree.n + " muestras con al menos tres tierras raras." : "Ninguna muestra visible tiene tres o más tierras raras.";
    var multi = Graficos.arana(vis, { tipo: "multi", norm: est.multiNorm, patrones: est.patrones });
    figura("multi", multi.svg);
    $("n-multi").textContent = "K, P y Ti se calculan desde K₂O, P₂O₅ y TiO₂ si no vienen como elementos. Los tramos sin dato no se unen.";
    var con = resultados.filter(function (r) { return r.tieneREE; });
    var h = "<thead><tr><th class='izq'>Muestra</th><th class='num'>ΣREE (ppm)</th><th class='num'>(La/Yb)<sub>N</sub></th><th class='num'>(La/Sm)<sub>N</sub></th><th class='num'>(Gd/Yb)<sub>N</sub></th><th class='num'>Eu/Eu*</th><th class='num'>Ce/Ce*</th></tr></thead><tbody>";
    con.forEach(function (r) {
      var i = Referencias.indicesREE(r.trazas, est.reeNorm);
      h += "<tr><td class='izq'>" + esc(r.nombre) + "</td><td class='num'>" + f(i.sumaREE, 1) + "</td><td class='num'>" + f(i.LaYb, 2) + "</td><td class='num'>" + f(i.LaSm, 2) + "</td><td class='num'>" + f(i.GdYb, 2) + "</td><td class='num'>" + f(i.EuEu, 3) + "</td><td class='num'>" + f(i.CeCe, 3) + "</td></tr>";
    });
    $("t-ree").innerHTML = h + "</tbody><caption>Normalizado a " + esc(Referencias.REF[est.reeNorm].nombre) + ". Eu/Eu* = Eu<sub>N</sub>/√(Sm<sub>N</sub>·Gd<sub>N</sub>), Ce/Ce* = Ce<sub>N</sub>/√(La<sub>N</sub>·Pr<sub>N</sub>) (Taylor y McLennan, 1985). ΣREE: suma de las tierras raras medidas.</caption>";
  }

  // ------------------------------------------------------------ exportación
  function descargar(nombre, contenido, tipo) {
    var b = contenido instanceof Blob ? contenido : new Blob([contenido], { type: tipo || "text/plain" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = nombre;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  var NOMBRES_FIG = { tas: "diagrama-TAS", afm: "diagrama-AFM", k2o: "diagrama-K2O-SiO2", shand: "diagrama-Shand", harker: "diagramas-Harker", ree: "tierras-raras", multi: "multielementos" };
  function exportarFigura(id, fmt) {
    alDia();
    var s = figuras[id]; if (!s) return;
    var cont = '<?xml version="1.0" encoding="UTF-8"?>\n' + s;
    if (fmt === "svg") { descargar(NOMBRES_FIG[id] + ".svg", cont, "image/svg+xml"); return; }
    var m = s.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/), w = +m[1], h = +m[2], esc3 = 4; // ≈ 300 ppp a 8 cm de ancho
    var img = new Image();
    img.onload = function () {
      var c = document.createElement("canvas"); c.width = w * esc3; c.height = h * esc3;
      var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      c.toBlob(function (b) { descargar(NOMBRES_FIG[id] + ".png", b); }, "image/png");
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  }
  // Un nombre que empieza como una fórmula se guarda como texto.
  function csvTexto(v) { v = String(v || ""); return /^[\s\x00-\x1f]*[=+@＝＋＠－-]/.test(v) ? "'" + v : v; }
  function csvCelda(v) { v = v === undefined || v === null ? "" : String(v); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function exportarCSV() {
    alDia();
    var con = resultados.filter(function (r) { return r.tieneMayores; });
    var cols = ["Muestra", "Grupo", "Nombre IUGS", "Le Bas (1989)", "Serie TAS", "Serie AFM", "Serie K2O", "Shand", "SiO2 anh", "Na2O+K2O anh", "FeO usado", "Fe2O3 usado", "Mg#", "A/CNK", "A/NK", "Fe*", "MALI", "IS", "IDif", "ICr"].concat(CIPW.ORDEN.map(function (k) { return "norma " + k; }));
    var filas = [cols.join(",")];
    con.forEach(function (r) {
      var v = [csvTexto(r.nombre), csvTexto(r.grupo), r.nombreIUGS.nombre, r.nombreIUGS.sub || "", r.serieTAS, r.serieAFM, r.serieK, r.shand, r.tas.SiO2.toFixed(3), r.tas.alc.toFixed(3), r.fe.FeO.toFixed(3), r.fe.Fe2O3.toFixed(3),
        r.mg.toFixed(2), r.ACNK.toFixed(4), r.ANK.toFixed(4), r.feStar.toFixed(4), r.mali.toFixed(3), r.SI.toFixed(2), r.norma.indices.DI.toFixed(3), r.norma.indices.CI.toFixed(3)]
        .concat(CIPW.ORDEN.map(function (k) { return r.norma.pct[k] ? r.norma.pct[k].toFixed(4) : "0"; }));
      filas.push(v.map(csvCelda).join(","));
    });
    descargar("geoquimica-resultados.csv", "\uFEFF" + filas.join("\n"), "text/csv");
  }
  function exportarNorma() {
    alDia();
    var con = resultados.filter(function (r) { return r.tieneMayores; });
    var filas = [["Mineral"].concat(con.map(function (r) { return csvTexto(r.nombre); })).map(csvCelda).join(",")];
    CIPW.ORDEN.forEach(function (k) { filas.push([k + " " + CIPW.NOMBRES[k]].concat(con.map(function (r) { return (r.norma.pct[k] || 0).toFixed(4); })).map(csvCelda).join(",")); });
    filas.push(["Suma"].concat(con.map(function (r) { return r.norma.suma.toFixed(4); })).join(","));
    descargar("norma-CIPW.csv", "\uFEFF" + filas.join("\n"), "text/csv");
  }

  // ------------------------------------------------------------ eventos
  function sincronizarControles() {
    $("d-texto").value = est.texto;
    $("o-fe").value = est.fe; $("o-fev").value = est.feValor; $("o-mg").value = est.mg; $("o-k2o").value = est.k2o;
    $("o-trazas").checked = est.trazasEnNorma; $("o-acnkap").checked = est.acnkAp; $("o-bajo").value = est.bajoLimite;
    $("c-fev").classList.toggle("oculto", !(est.fe === "razon" || est.fe === "fe3"));
    var sr = $("t-ree-norm"), sm = $("t-multi-norm");
    sr.innerHTML = Referencias.NORMALIZADORES_REE.map(function (k) { return "<option value='" + k + "'>" + esc(Referencias.REF[k].nombre) + "</option>"; }).join("");
    sm.innerHTML = Referencias.NORMALIZADORES_MULTI.map(function (k) { return "<option value='" + k + "'>" + esc(Referencias.REF[k].nombre) + "</option>"; }).join("");
    sr.value = est.reeNorm; sm.value = est.multiNorm;
    var p = $("t-patrones"); p.innerHTML = "";
    Referencias.PATRONES.forEach(function (k) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = Referencias.REF[k].corto;
      b.className = est.patrones.indexOf(k) >= 0 ? "activa" : "";
      b.title = "Mostrar el patrón de " + Referencias.REF[k].nombre;
      b.onclick = function () { var i = est.patrones.indexOf(k); if (i >= 0) est.patrones.splice(i, 1); else est.patrones.push(k); b.className = est.patrones.indexOf(k) >= 0 ? "activa" : ""; guardar(); pintarTrazas(visibles()); };
      p.appendChild(b);
    });
  }
  var temporizador = null;
  function alCambiarTexto() { clearTimeout(temporizador); temporizador = setTimeout(leerTexto, 350); }
  function leerTexto() { clearTimeout(temporizador); temporizador = null; if (est.texto !== $("d-texto").value) est.ej = ""; est.texto = $("d-texto").value; guardar(); calcular(); }
  // Lo último que se escribió entra antes de guardar un archivo o armar el informe.
  function alDia() { if (temporizador) leerTexto(); }

  function iniciar() {
    cargar(); sincronizarControles(); calcular();
    $("d-texto").addEventListener("input", alCambiarTexto);
    $("d-ejemplo").addEventListener("change", function () {
      var v = this.value; if (!v) return;
      if (v === "referencias") est.patrones = [];
      ponerTexto(v === "todo" ? juntar(Ejemplos.suites, Ejemplos.referencias) : Ejemplos[v], v === "plantilla" ? "" : v); this.value = "";
      if (v === "referencias") { nota("Composiciones de referencia puestas: mira Las trazas."); }
    });
    $("d-limpiar").addEventListener("click", function () { ponerTexto("", ""); });
    $("d-archivo").addEventListener("change", function () {
      var a = this.files[0]; if (!a) return;
      var esX = /\.xlsx$/i.test(a.name);
      var lector = new FileReader();
      lector.onload = function () {
        if (esX) {
          Lectura.tablaDeXlsx(lector.result).then(function (t) {
            ponerTexto(t.map(function (fila) { return fila.map(function (c) { return String(c).replace(/\t|\n/g, " "); }).join("\t"); }).join("\n")); nota("Leída la primera hoja de " + a.name + ".");
          }).catch(function (e) { nota("No se pudo leer el Excel: " + e.message, "error"); });
        } else { ponerTexto(String(lector.result)); nota("Leído " + a.name + "."); }
      };
      if (esX) lector.readAsArrayBuffer(a); else lector.readAsText(a);
      this.value = "";
    });
    $("o-fe").addEventListener("change", function () { est.fe = this.value; if (est.fe === "fe3" && est.feValor > 1) est.feValor = 0.15; sincronizarControles(); guardar(); calcular(); });
    $("o-fev").addEventListener("change", function () { var v = parseFloat(this.value); if (!(v >= 0) || est.fe === "fe3" && v > 1) { this.value = est.feValor; nota(est.fe === "fe3" ? "La fracción de hierro férrico va de 0 a 1." : "La razón debe ser cero o más.", "error"); return; } est.feValor = v; guardar(); calcular(); });
    $("o-mg").addEventListener("change", function () { est.mg = this.value; guardar(); calcular(); });
    $("o-k2o").addEventListener("change", function () { est.k2o = this.value; guardar(); calcular(); });
    $("o-bajo").addEventListener("change", function () { est.bajoLimite = this.value; guardar(); calcular(); });
    $("o-trazas").addEventListener("change", function () { est.trazasEnNorma = this.checked; guardar(); calcular(); });
    $("o-acnkap").addEventListener("change", function () { est.acnkAp = this.checked; guardar(); calcular(); });
    $("t-ree-norm").addEventListener("change", function () { est.reeNorm = this.value; guardar(); pintarTrazas(visibles()); });
    $("t-multi-norm").addEventListener("change", function () { est.multiNorm = this.value; guardar(); pintarTrazas(visibles()); });
    document.querySelectorAll("[data-exp]").forEach(function (b) { b.addEventListener("click", function () { exportarFigura(b.getAttribute("data-exp"), b.getAttribute("data-fmt")); }); });
    $("x-csv").addEventListener("click", exportarCSV);
    $("x-norma").addEventListener("click", exportarNorma);
    $("x-figs").addEventListener("click", function () { alDia(); var ks = Object.keys(figuras), i = 0; (function sig() { if (i < ks.length) { exportarFigura(ks[i++], "svg"); setTimeout(sig, 400); } })(); });
    $("x-borrar").addEventListener("click", function () {
      var o = { texto: "", fe: "lemaitre-v", feValor: 0.15, mg: "fe2", k2o: "pt76", trazasEnNorma: true, acnkAp: false, bajoLimite: "mitad", reeNorm: "ci-b84", multiNorm: "pm-sm89", patrones: [] }; Object.keys(o).forEach(function (k) { est[k] = o[k]; });
      sincronizarControles(); ponerTexto("", ""); Marco.guardarEn(CLAVE, null); Marco.borrar(); nota("Datos borrados.");
    });
    document.querySelectorAll(".pestanas button").forEach(function (b) {
      b.addEventListener("click", function () { abrirPanel(b.dataset.panel); });
    });
  }
  function abrirPanel(id, sinPaso) {
    document.querySelectorAll(".pestanas button").forEach(function (x) { var si = x.dataset.panel === id; x.classList.toggle("activa", si); x.setAttribute("aria-selected", si); });
    document.querySelectorAll(".panel").forEach(function (x) { x.classList.toggle("activo", x.id === id); });
    Marco.detalle(id, sinPaso); var p = $("metodologia"); if (id === "metodologia" && !p.dataset.listo) { Metodologia.pintar(p); p.dataset.listo = "1"; }
  }

  // ------------------------------------------------------------ lo que usan las fichas y el informe
  // Añade una roca al final de la tabla, en las columnas que ya tenga y con su signo decimal.
  function agregar(nombre, valores) {
    alDia();
    var t = est.texto.trim() ? Lectura.tablaDeTexto(est.texto) : [["Muestra", "SiO2", "TiO2", "Al2O3", "Fe2O3T", "MnO", "MgO", "CaO", "Na2O", "K2O", "P2O5"]], cab = t[0].map(function (c) { return String(c).trim(); });
    var claves = cab.map(function (c) { var r = Quimica.reconocerColumna(c); return r ? r.clave + " " + r.unidad : ""; }), coma = t.slice(1).some(function (f) { return f.some(function (c) { return /^-?\d+,\d+$/.test(c); }); });
    if (claves.indexOf("SiO2 pct") < 0) return "Tu tabla tiene los óxidos en filas. Agrega la roca directamente en ella.";
    var fila = cab.map(function () { return ""; }), id = claves.indexOf("Muestra texto"); fila[id < 0 ? 0 : id] = nombre;
    Object.keys(valores).forEach(function (k) { var i = claves.indexOf(k + " pct"); if (i < 0) { cab.push(k); claves.push(k + " pct"); t.forEach(function (f) { while (f.length < cab.length) f.push(""); }); t[0][cab.length - 1] = k; i = cab.length - 1; } var v = String(valores[k]); fila[i] = coma ? v.replace(".", ",") : v; });
    ponerTexto(t.concat([fila]).map(function (f) { return f.join("\t"); }).join("\n"));
  }
  window.Rocas = {
    estado: function () { return est; }, abrirPanel: abrirPanel, alDia: alDia, todas: function () { return resultados; }, visibles: visibles, grupos: function () { return grupos; }, avisos: function () { return avisosLectura; }, agregar: agregar, texto: function (t) { if (t !== est.texto) ponerTexto(t); }, archivo: function () { $("d-archivo").click(); },
    cambiar: function (hacer) { hacer(est); sincronizarControles(); guardar(); calcular(); }, ejemplo: function () { ponerTexto(juntar(Ejemplos.suites, Ejemplos.referencias), "todo"); }
  };
  iniciar();
})();
