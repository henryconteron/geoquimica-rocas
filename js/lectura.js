/* Lectura de tablas de análisis: texto pegado o archivos CSV/TSV/TXT y Excel (.xlsx).
   Acepta muestras en filas o en columnas, coma o punto decimal, unidades en el encabezado
   (p. ej. "SiO2 (wt%)", "La ppm", "Au (ppb)") y valores bajo el límite de detección ("<0.01", "b.d.l.", "n.d."). */
(function (root) {
  "use strict";
  var Q = (typeof module !== "undefined" && module.exports) ? require("./quimica.js") : root.Quimica;

  // ---------------------------------------------------------------- texto
  function detectarSeparador(lineas) {
    var cand = ["\t", ";", ",", "|"], mejor = null, puntos = -1;
    cand.forEach(function (s) {
      var cuentas = lineas.slice(0, 20).map(function (l) { return dividir(l, s).length; });
      var min = Math.min.apply(null, cuentas), max = Math.max.apply(null, cuentas);
      var p = min > 1 ? min * 10 - (max - min) : 0;
      if (p > puntos) { puntos = p; mejor = s; }
    });
    if (puntos <= 0) return /\s{2,}|\t/.test(lineas[0] || "") ? "espacios" : " ";
    return mejor;
  }
  function dividir(linea, sep) {
    if (sep === "espacios") return linea.trim().split(/\s{2,}|\t/);
    if (sep === " ") return linea.trim().split(/\s+/);
    var out = [], cur = "", comillas = false;
    for (var i = 0; i < linea.length; i++) {
      var ch = linea[i];
      if (ch === '"') { if (comillas && linea[i + 1] === '"') { cur += '"'; i++; } else comillas = !comillas; }
      else if (ch === sep && !comillas) { out.push(cur); cur = ""; }
      else cur += ch;
    }
    out.push(cur);
    return out.map(function (s) { return s.trim(); });
  }
  function tablaDeTexto(texto) {
    var lineas = String(texto).replace(/^\uFEFF/, "").split(/\r\n|\r|\n/).filter(function (l) { return l.trim() !== "" && !/^\s*#/.test(l); });
    if (!lineas.length) return [];
    var sep = detectarSeparador(lineas);
    return lineas.map(function (l) { return dividir(l, sep); });
  }

  // Número: "1,23" (coma decimal si no hay punto), "<0.01" → bajo límite, vacío → NaN
  // `miles`: signo que en esta tabla separa los miles («.» o «,»), si se pudo deducir
  var MILES = { ".": /^-?[1-9]\d{0,2}(\.\d{3})+$/, ",": /^-?[1-9]\d{0,2}(,\d{3})+$/ };
  function numero(s, comaDecimal, miles) {
    if (s === null || s === undefined) return { v: NaN };
    if (typeof s === "number") return { v: s };
    var t = String(s).trim();
    if (t === "" || /^(-|—|–|n\.?d\.?|n\/?a|nan|na|b\.?d\.?l?\.?|bdl|<\s*ld|<?\s*l\.?d\.?|nm)$/i.test(t)) return { v: NaN, vacio: true };
    var bajo = false;
    if (/^</.test(t)) { bajo = true; t = t.replace(/^<\s*/, ""); }
    if (/^[+-]?\d{1,3}(\s\d{3})+([.,]\d+)?$/.test(t)) t = t.replace(/\s/g, ""); // un espacio solo vale entre millares
    if (miles && t.indexOf(miles) >= 0 && MILES[miles].test(t)) t = t.split(miles).join("");
    else if (comaDecimal && t.indexOf(",") >= 0) t = t.replace(/\./g, "").replace(",", ".");
    else if (/^-?\d+,\d+$/.test(t)) t = t.replace(",", ".");
    var v = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(t) ? Number(t) : NaN;
    if (!isFinite(v)) return { v: NaN, texto: true };
    return bajo ? { v: NaN, bajoLimite: v } : { v: v };
  }

  /* Convierte una tabla (matriz de celdas) en muestras.
     Devuelve {muestras:[{nombre, grupo, roca, valores:{clave: valor}}], columnas:[...], avisos:[...]} */
  function muestrasDeTabla(tabla) {
    var avisos = [];
    if (!tabla.length || tabla.length < 2 && (tabla[0] || []).length < 2) return { muestras: [], columnas: [], avisos: ["La tabla está vacía."] };
    // ¿Muestras en columnas? (la primera columna son nombres de óxidos/elementos)
    var reconocidasFila = (tabla[0] || []).filter(function (c) { var r = Q.reconocerColumna(c); return r && r.unidad !== "texto"; }).length;
    var reconocidasCol = tabla.map(function (f) { return f[0]; }).filter(function (c) { var r = Q.reconocerColumna(c); return r && r.unidad !== "texto"; }).length;
    if (reconocidasCol > reconocidasFila) {
      var t = [], ncol = Math.max.apply(null, tabla.map(function (f) { return f.length; }));
      for (var j = 0; j < ncol; j++) t.push(tabla.map(function (f) { return f[j] === undefined ? "" : f[j]; }));
      tabla = t; avisos.push("Las muestras estaban en columnas; se leyeron así.");
    }
    var enc = tabla[0], mapa = [], ignoradas = [];
    enc.forEach(function (c, i) {
      var r = Q.reconocerColumna(c);
      if (!r && i === 0 && String(c).trim() === "") r = { clave: "Muestra", unidad: "texto" };
      mapa.push(r);
      if (!r && String(c).trim() !== "") ignoradas.push(String(c).trim());
    });
    if (!mapa.some(function (r) { return r && r.clave === "Muestra"; })) {
      // primera columna de texto = nombre de muestra
      var primeraTexto = tabla.slice(1, 6).every(function (f) { return isNaN(numero(f[0]).v); });
      if (primeraTexto && !mapa[0]) { mapa[0] = { clave: "Muestra", unidad: "texto" }; ignoradas.shift(); }
    }
    // Algunos laboratorios ponen las unidades en una segunda fila: «%», «ppm»…
    var fila2 = tabla[1] || [], conUnidad = 0, sinUnidad = 0;
    fila2.forEach(function (c, i) {
      if (String(c === undefined ? "" : c).trim() === "" || !mapa[i] || mapa[i].unidad === "texto") return;
      if (Q.unidadDe(c)) conUnidad++; else sinUnidad++;
    });
    if (conUnidad >= 2 && !sinUnidad) {
      mapa = mapa.map(function (r, i) { var u = r && r.unidad !== "texto" ? Q.unidadDe(fila2[i] === undefined ? "" : fila2[i]) : null; return u ? { clave: r.clave, unidad: u } : r; });
      tabla = [tabla[0]].concat(tabla.slice(2));
      avisos.push("La segunda fila tiene las unidades y se usó para leer las columnas.");
    }
    if (ignoradas.length) avisos.push("Columnas que no se reconocieron y se dejaron fuera: " + ignoradas.slice(0, 12).join(", ") + (ignoradas.length > 12 ? "…" : ""));
    // ¿coma decimal? si hay celdas "1,23" y ninguna "1.23"
    var comas = 0, puntos = 0;
    tabla.slice(1).forEach(function (f) { f.forEach(function (c) { if (/^-?\d+,\d+$/.test(String(c).trim())) comas++; else if (/^-?\d+\.\d+$/.test(String(c).trim())) puntos++; }); });
    // Si la tabla escribe los decimales con un signo y el otro solo aparece como en «1.200», ese otro separa los miles.
    var miles = null, conMiles = [];
    function sonMiles(signo, dec) {
      var v = [], hayDec = false;
      tabla.slice(1).forEach(function (f) { f.forEach(function (c, i) {
        if (!mapa[i] || mapa[i].unidad === "texto" || typeof c === "number") return;
        c = String(c).trim().replace(/^<\s*/, "");
        if (dec.test(c)) hayDec = true; else if (c.indexOf(signo) >= 0) v.push(c);
      }); });
      if (!hayDec || !v.length || !v.every(function (c) { return MILES[signo].test(c); })) return false;
      conMiles = v; return true;
    }
    if (sonMiles(".", /^-?\d+,\d+$/)) miles = "."; else if (sonMiles(",", /^-?\d+\.\d+$/)) miles = ",";
    if (miles) avisos.push("Leí «" + conMiles[0] + "» como " + conMiles[0].split(miles).join("") + (conMiles.length > 1 ? " (y " + (conMiles.length - 1) + " más)" : "") + ": en esta tabla los decimales llevan " + (miles === "." ? "coma" : "punto") + ".");
    var comaDecimal = comas > 0 && (puntos === 0 || miles === ".");
    // unidades a la convención interna: óxidos en %, elementos en ppm
    function esOxido(clave) { return clave in Q.OXIDOS || /^(Fe2O3T|FeOT|LOI|H2O|H2O\+|H2O-|Total)$/.test(clave); }
    function aInterna(v, r) {
      if (esOxido(r.clave)) return r.unidad === "ppm" ? v / 1e4 : r.unidad === "ppb" ? v / 1e7 : v;
      return r.unidad === "pct" ? v * 1e4 : r.unidad === "ppb" ? v / 1e3 : v;
    }
    var muestras = [], bajos = 0, bajosOx = 0, raras = [], negativos = [], dobles = [];
    function lista(l) { return l.slice(0, 5).join(", ") + (l.length > 5 ? " y " + (l.length - 5) + " más" : ""); }
    tabla.slice(1).forEach(function (f, k) {
      var m = { nombre: "", grupo: "", roca: "", valores: {}, bajoLimite: {} };
      var alguna = false, noLeidas = [], menos = [];
      mapa.forEach(function (r, i) {
        if (!r) return;
        var celda = f[i];
        if (r.unidad === "texto") { var s = celda === undefined ? "" : String(celda).trim(); if (r.clave === "Muestra") m.nombre = s; else if (r.clave === "Grupo") m.grupo = s; else m.roca = s; return; }
        var n = numero(celda, comaDecimal, miles);
        if (n.bajoLimite !== undefined) { m.bajoLimite[r.clave] = aInterna(n.bajoLimite, r); if (esOxido(r.clave)) bajosOx++; else bajos++; return; }
        if (n.texto) noLeidas.push(r.clave + " «" + String(celda).trim().slice(0, 20) + "»");
        if (isNaN(n.v)) return;
        // Una concentración no puede ser negativa. La pérdida por ignición sí: el hierro gana oxígeno al calentarse.
        if (n.v < 0 && r.clave !== "LOI") { menos.push(r.clave + " " + String(celda).trim()); return; }
        if (m.valores[r.clave] !== undefined && dobles.indexOf(r.clave) < 0) dobles.push(r.clave);
        m.valores[r.clave] = aInterna(n.v, r); alguna = true;
      });
      if (!alguna && !(m.nombre && noLeidas.length + menos.length > 1)) return;
      if (!m.nombre) m.nombre = "M" + (k + 1);
      noLeidas.forEach(function (x) { raras.push(x + " en " + m.nombre); }); menos.forEach(function (x) { negativos.push(x + " en " + m.nombre); });
      if (!alguna) return;
      muestras.push(m);
    });
    if (raras.length) avisos.push("No son números y no se usaron: " + lista(raras) + ".");
    if (negativos.length) avisos.push("Una concentración no puede ser negativa y no se usó: " + lista(negativos) + ". Si tu laboratorio escribe así lo que está bajo el límite de detección, ponlo como «<0.01».");
    if (dobles.length) avisos.push("Hay más de una columna con datos de " + dobles.join(", ") + ": se usó la última. Deja solo la que quieras.");
    if (bajos) avisos.push(bajos + " elementos bajo el límite de detección quedaron como no medidos (no se usan en cálculos ni gráficos).");
    if (bajosOx) avisos.push(bajosOx + " óxidos bajo el límite de detección: se calculan según la opción «Óxidos bajo el límite».");
    var cols = mapa.filter(function (r) { return r && r.unidad !== "texto"; }).map(function (r) { return r.clave; });
    return { muestras: muestras, columnas: cols, avisos: avisos };
  }

  // ---------------------------------------------------------------- Excel (.xlsx)
  // Lector mínimo: ZIP (método 0 o deflate) + sharedStrings.xml + primera hoja.
  function u16(b, o) { return b[o] | (b[o + 1] << 8); }
  function u32(b, o) { return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0; }
  function inflar(datos) {
    var ds = new DecompressionStream("deflate-raw");
    var w = ds.writable.getWriter(); w.write(datos); w.close();
    return new Response(ds.readable).arrayBuffer().then(function (ab) { return new Uint8Array(ab); });
  }
  function leerZip(buffer) {
    var b = new Uint8Array(buffer), fin = -1;
    for (var i = b.length - 22; i >= Math.max(0, b.length - 66000); i--) if (u32(b, i) === 0x06054b50) { fin = i; break; }
    if (fin < 0) return Promise.reject(new Error("El archivo no es un .xlsx válido."));
    var n = u16(b, fin + 10), off = u32(b, fin + 16), entradas = {};
    for (var k = 0; k < n; k++) {
      if (u32(b, off) !== 0x02014b50) break;
      var metodo = u16(b, off + 10), comp = u32(b, off + 20), lnom = u16(b, off + 28), lext = u16(b, off + 30), lcom = u16(b, off + 32), loc = u32(b, off + 42);
      var nombre = new TextDecoder().decode(b.subarray(off + 46, off + 46 + lnom));
      entradas[nombre] = { metodo: metodo, comp: comp, loc: loc };
      off += 46 + lnom + lext + lcom;
    }
    function archivo(nombre) {
      var e = entradas[nombre]; if (!e) return Promise.resolve(null);
      var lnom = u16(b, e.loc + 26), lext = u16(b, e.loc + 28), ini = e.loc + 30 + lnom + lext;
      var datos = b.subarray(ini, ini + e.comp);
      var p = e.metodo === 0 ? Promise.resolve(datos) : (e.metodo === 8 ? inflar(datos) : Promise.reject(new Error("Compresión no admitida en el .xlsx.")));
      return p.then(function (d) { return new TextDecoder().decode(d); });
    }
    return Promise.resolve({ entradas: entradas, archivo: archivo });
  }
  function textoXml(s) {
    return s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, function (m, d) { return String.fromCharCode(+d); }).replace(/&amp;/g, "&");
  }
  function columnaIndice(ref) {
    var l = ref.match(/^[A-Z]+/)[0], n = 0;
    for (var i = 0; i < l.length; i++) n = n * 26 + (l.charCodeAt(i) - 64);
    return n - 1;
  }
  // La primera hoja visible en el orden del libro. El número del archivo es el orden en que se crearon.
  function primeraHoja(libro, enlaces, hojas) {
    var h = (String(libro || "").match(/<(?:\w+:)?sheet\s[^>]*>/g) || []).filter(function (x) { return !/\sstate="(?:hidden|veryHidden)"/.test(x); })[0], id = h && (h.match(/\s\w+:id="([^"]+)"/) || [])[1];
    var e = id && (String(enlaces || "").match(/<(?:\w+:)?Relationship\s[^>]*>/g) || []).filter(function (x) { return x.indexOf(' Id="' + id + '"') >= 0; })[0], t = e && (e.match(/\sTarget="([^"]+)"/) || [])[1];
    var ruta = t ? t.charAt(0) === "/" ? t.slice(1) : "xl/" + t : ""; return hojas.indexOf(ruta) >= 0 ? ruta : hojas[0];
  }
  function tablaDeXlsx(buffer) {
    return leerZip(buffer).then(function (z) {
      var hojas = Object.keys(z.entradas).filter(function (n) { return /^xl\/worksheets\/sheet\d+\.xml$/.test(n); })
        .sort(function (a, b) { return parseInt(a.match(/\d+/)[0], 10) - parseInt(b.match(/\d+/)[0], 10); });
      if (!hojas.length) throw new Error("No se encontró ninguna hoja en el .xlsx.");
      return Promise.all([z.archivo("xl/workbook.xml"), z.archivo("xl/_rels/workbook.xml.rels")]).then(function (l) {
        return Promise.all([z.archivo("xl/sharedStrings.xml"), z.archivo(primeraHoja(l[0], l[1], hojas))]);
      }).then(function (r) {
        var compartidas = [];
        if (r[0]) {
          var re = /<si(?:\/>|>([\s\S]*?)<\/si>)/g, m;
          while ((m = re.exec(r[0]))) {
            var partes = [], rt = /<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g, t;
            while ((t = rt.exec(m[1] || ""))) partes.push(textoXml(t[1]));
            compartidas.push(partes.join(""));
          }
        }
        var tabla = [], rf = /<row[^>]*>([\s\S]*?)<\/row>/g, fila;
        while ((fila = rf.exec(r[1]))) {
          var celdas = [], rc = /<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g, c;
          while ((c = rc.exec(fila[1]))) {
            var atr = c[1], cont = c[2] || "";
            var ref = (atr.match(/r="([A-Z]+)\d+"/) || [])[1];
            var tipo = (atr.match(/t="(\w+)"/) || [])[1];
            var v = (cont.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
            var val;
            if (tipo === "s") val = compartidas[+v];
            else if (tipo === "inlineStr") val = textoXml(((cont.match(/<t[^>]*>([\s\S]*?)<\/t>/) || [])[1]) || "");
            else if (tipo === "str" || tipo === "e" || tipo === "b") val = v === undefined ? "" : textoXml(v);
            else val = v === undefined ? "" : Number(v);
            celdas[ref ? columnaIndice(ref) : celdas.length] = val;
          }
          for (var i = 0; i < celdas.length; i++) if (celdas[i] === undefined) celdas[i] = "";
          if (celdas.some(function (x) { return x !== ""; })) tabla.push(celdas);
        }
        return tabla;
      });
    });
  }

  var API = { tablaDeTexto: tablaDeTexto, numero: numero, muestrasDeTabla: muestrasDeTabla, tablaDeXlsx: tablaDeXlsx, leerZip: leerZip };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.Lectura = API;
})(this);
