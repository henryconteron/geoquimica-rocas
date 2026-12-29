/* Pruebas de la interfaz en un Chrome sin ventana (escritorio y celular).
   Uso: npm install puppeteer (fuera del repositorio) y luego node tests/interfaz.js */
"use strict";
var path = require("path"), fs = require("fs"), os = require("os");
var puppeteer = require("puppeteer");
var total = 0, fallas = 0;
function ok(c, m) { total++; if (!c) { fallas++; console.log("FALLA: " + m); } }

(async function () {
  var nav = await puppeteer.launch({ args: ["--no-sandbox"] });
  var url = "file://" + path.join(__dirname, "..", "index.html");
  var errores = [];
  async function pagina(vista) {
    var p = await nav.newPage();
    p.on("pageerror", function (e) { errores.push(e.message); });
    p.on("console", function (m) { if (m.type() === "error" && !/letras|manifest|ERR_FAILED/.test(m.text())) errores.push(m.text()); /* file: no deja leer las letras ni el manifiesto */ });
    await p.setViewport(vista);
    await p.goto(url);
    await p.evaluate(function () { localStorage.clear(); });
    await p.reload();
    await p.waitForSelector(".ficha"); await p.click("[data-hacer=completo]");
    await p.select("#d-ejemplo", "suites"); await p.waitForSelector("#f-tas svg");
    return p;
  }
  var p = await pagina({ width: 1366, height: 900 });
  // 1. ejemplo inicial
  var n = await p.$$eval("#t-clasif tbody tr", function (f) { return f.length; });
  ok(n === 73, "73 filas en la clasificación (" + n + ")");
  var pts = await p.$$eval("#f-tas svg g > g", function (g) { return g.length; });
  ok(pts === 73, "73 puntos en el TAS (" + pts + ")");
  var txt = await p.$eval("#t-clasif", function (t) { return t.textContent; });
  ok(/Hawaiita/.test(txt) && /Riolita peralcalina/.test(txt) && /nefelinita/.test(txt), "nombres en la tabla");
  // 2. ocultar un grupo
  await p.click("#d-grupos button");
  pts = await p.$$eval("#f-tas svg g > g", function (g) { return g.length; });
  ok(pts === 48, "al ocultar Beier et al. quedan 48 puntos (" + pts + ")");
  await p.click("#d-grupos button");
  // 3. pestañas
  for (var tab of ["nombre", "mayores", "norma", "metodologia", "trazas"]) {
    await p.$eval(".pestanas button[data-panel='" + tab + "']", function (b) { b.click(); });
    var vis = await p.$eval("#" + tab, function (e) { return getComputedStyle(e).display !== "none"; });
    ok(vis, "pestaña " + tab + " visible");
  }
  ok(await p.$eval("#f-afm", function (e) { return !!e.querySelector("svg"); }), "AFM dibujado");
  ok(await p.$eval("#f-harker", function (e) { return e.querySelectorAll("svg g[transform]").length >= 8; }), "Harker con 8 paneles");
  var nMin = await p.$$eval("#t-norma tbody tr", function (f) { return f.length; });
  ok(nMin > 10, "tabla de la norma (" + nMin + " filas)");
  var kat = await p.$$eval("#metodologia .katex", function (e) { return e.length; });
  ok(kat > 10, "ecuaciones de KaTeX (" + kat + ")");
  // 4. ejemplo de referencias (trazas)
  await p.$eval(".pestanas button[data-panel='datos']", function (b) { b.click(); });
  await p.select("#d-ejemplo", "referencias");
  await p.waitForFunction(function () { return document.querySelectorAll("#f-ree svg polyline").length > 0; });
  var lineas = await p.$$eval("#f-ree svg polyline", function (l) { return l.length; });
  ok(lineas >= 3, "tres patrones de REE (" + lineas + ")");
  var filasRee = await p.$$eval("#t-ree tbody tr", function (f) { return f.length; });
  ok(filasRee === 3, "tabla de índices de REE");
  await p.$eval(".pestanas button[data-panel='trazas']", function (b) { b.click(); });
  await p.click("#t-patrones button");
  var lin2 = await p.$$eval("#f-multi svg polyline", function (l) { return l.length; });
  ok(lin2 >= 4, "patrón de referencia añadido (" + lin2 + ")");
  // 5. pegar texto con coma decimal
  await p.$eval(".pestanas button[data-panel='datos']", function (b) { b.click(); });
  await p.select("#d-ejemplo", "suites");
  await p.$eval("#d-texto", function (t) { t.value = "Muestra;SiO2;TiO2;Al2O3;FeO;Fe2O3;MnO;MgO;CaO;Na2O;K2O;P2O5\nX;49,2;1,8;15,1;8,2;2,6;0,17;7,4;10,3;2,9;0,8;0,25"; t.dispatchEvent(new Event("input")); });
  await new Promise(function (r) { setTimeout(r, 700); });
  txt = await p.$eval("#t-clasif", function (t) { return t.textContent; });
  ok(/Basalto/.test(txt), "texto pegado con coma decimal clasificado: " + txt.slice(0, 80));
  // 6. archivo Excel
  var inp = await p.$("#d-archivo");
  await inp.uploadFile(path.join(__dirname, "ejemplo.xlsx"));
  await p.waitForFunction(function () { return /XL-REE/.test(document.getElementById("t-clasif").textContent); }, { timeout: 5000 }).catch(function () {});
  ok(/XL-REE/.test(await p.$eval("#t-clasif", function (t) { return t.textContent; })), "Excel leído");
  // 7. exportar PNG (descarga interceptada)
  var dir = fs.mkdtempSync(path.join(os.tmpdir(), "geoq-"));
  var cdp = await p.target().createCDPSession();
  await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: dir });
  await p.$eval("[data-exp='tas'][data-fmt='png']", function (b) { b.click(); });
  await new Promise(function (r) { setTimeout(r, 1500); });
  var archivos = fs.readdirSync(dir);
  ok(archivos.indexOf("diagrama-TAS.png") >= 0, "PNG exportado (" + archivos.join(", ") + ")");
  if (archivos.indexOf("diagrama-TAS.png") >= 0) {
    var b = fs.readFileSync(path.join(dir, "diagrama-TAS.png"));
    ok(b.readUInt32BE(16) === 680 * 4, "PNG a 4× (" + b.readUInt32BE(16) + " px de ancho)");
  }
  await p.$eval("#x-csv", function (b) { b.click(); }); await new Promise(function (r) { setTimeout(r, 800); });
  ok(fs.readdirSync(dir).indexOf("geoquimica-resultados.csv") >= 0, "CSV exportado");
  // 8. opciones de hierro
  await p.select("#o-fe", "razon");
  ok(await p.$eval("#c-fev", function (e) { return !e.classList.contains("oculto"); }), "campo de razón visible");
  // 9. celular
  var m = await pagina({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  var ancho = await m.evaluate(function () { return document.documentElement.scrollWidth; });
  ok(ancho <= 392, "sin desplazamiento horizontal en el celular (" + ancho + ")");
  ok(errores.length === 0, "sin errores en la consola: " + errores.join(" | "));
  await nav.close();
  console.log("\n" + (total - fallas) + " de " + total + " pruebas de interfaz correctas" + (fallas ? ", " + fallas + " fallas" : ""));
  process.exit(fallas ? 1 : 0);
})().catch(function (e) { console.error(e); process.exit(1); });
