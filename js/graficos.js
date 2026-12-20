/* Gráficos en SVG con calidad de publicación: TAS, AFM, K2O–SiO2, Harker, Shand, tierras raras
   y multielementos normalizados. Colores y tipografía fijos (no dependen del tema de la página)
   para que la figura exportada sea igual a la que se ve. */
(function (root) {
  "use strict";
  var esNode = typeof module !== "undefined" && module.exports;
  var K = esNode ? require("./clasificacion.js") : root.Clasif;
  var R = esNode ? require("./referencias.js") : root.Referencias;

  var FUENTE = "Helvetica, Arial, 'Liberation Sans', sans-serif";
  var PALETA = ["#1f5fa8", "#c2452d", "#2e8b57", "#7b4fb0", "#d08a00", "#0f8a8a", "#a63d6b", "#5b6b2f", "#444444", "#e06c9f"];
  var FORMAS = ["circulo", "cuadrado", "triangulo", "rombo", "trianguloInv", "estrella"];
  var GRIS = "#6b6b6b", LINEA = "#222222", CAMPO = "#555555", ROTULO = "#5a5a5a";

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  // Texto químico: dígitos tras una letra o paréntesis → subíndice; ⁺/⁻ ya vienen en Unicode
  function quim(s) {
    var out = "", re = /([A-Za-z\)])(\d+(?:\.\d+)?)/g, last = 0, m;
    s = String(s);
    if (s.indexOf("FeOT") >= 0) return s.split("FeOT").map(quim).join('FeO<tspan dy="0.3em" font-size="72%">T</tspan><tspan dy="-0.3em">\u200B</tspan>');
    while ((m = re.exec(s))) {
      // no subíndice para unidades como "%" o años
      out += esc(s.slice(last, m.index + 1)) + '<tspan dy="0.3em" font-size="72%">' + m[2] + '</tspan><tspan dy="-0.3em">\u200B</tspan>';
      last = m.index + m[0].length;
    }
    return out + esc(s.slice(last));
  }
  function num(v, d) { var t = v.toFixed(d); return t.replace("-", "−"); }

  // ------------------------------------------------------------- escalas y ejes
  function escala(d0, d1, r0, r1, log) {
    if (log) { var l0 = Math.log10(d0), l1 = Math.log10(d1); return function (v) { return r0 + (Math.log10(v) - l0) / (l1 - l0) * (r1 - r0); }; }
    return function (v) { return r0 + (v - d0) / (d1 - d0) * (r1 - r0); };
  }
  function marcas(a, b, n) {
    var paso = Math.pow(10, Math.floor(Math.log10((b - a) / n))), err = (b - a) / n / paso;
    if (err >= 7.5) paso *= 10; else if (err >= 3.5) paso *= 5; else if (err >= 1.5) paso *= 2;
    var out = [], v = Math.ceil(a / paso - 1e-9) * paso;
    for (; v <= b + paso * 1e-9; v += paso) out.push(+v.toFixed(10));
    return { valores: out, decimales: Math.max(0, -Math.floor(Math.log10(paso) + 1e-9)) };
  }

  function marco(o) {
    // o: {w,h,m:{l,r,t,b}, x:[a,b], y:[a,b], logY, xt, yt, xlabel, ylabel, titulo, tamano}
    var fs = o.tamano || 13;
    var X = escala(o.x[0], o.x[1], o.m.l, o.w - o.m.r), Y = escala(o.y[0], o.y[1], o.h - o.m.b, o.m.t, o.logY);
    var g = [];
    var x0 = o.m.l, x1 = o.w - o.m.r, y0 = o.h - o.m.b, y1 = o.m.t;
    // marcas
    var mx = o.xticks || marcas(o.x[0], o.x[1], o.nx || 7);
    mx.valores.forEach(function (v) {
      var px = X(v);
      g.push('<line x1="' + px + '" y1="' + y0 + '" x2="' + px + '" y2="' + (y0 + 5) + '" stroke="' + LINEA + '" stroke-width="1"/>');
      g.push('<line x1="' + px + '" y1="' + y1 + '" x2="' + px + '" y2="' + (y1 - 0) + '" stroke="' + LINEA + '"/>');
      if (!o.sinNumX) g.push('<text x="' + px + '" y="' + (y0 + 7 + fs) + '" text-anchor="middle" font-size="' + fs + '">' + num(v, mx.decimales) + '</text>');
    });
    if (o.logY) {
      var e0 = Math.floor(Math.log10(o.y[0]) + 1e-9), e1 = Math.ceil(Math.log10(o.y[1]) - 1e-9);
      for (var e = e0; e <= e1; e++) {
        for (var k = 1; k < 10; k++) {
          var v = k * Math.pow(10, e); if (v < o.y[0] * 0.9999 || v > o.y[1] * 1.0001) continue;
          var py = Y(v);
          g.push('<line x1="' + x0 + '" y1="' + py + '" x2="' + (x0 - (k === 1 ? 6 : 3)) + '" y2="' + py + '" stroke="' + LINEA + '"/>');
          if (k === 1) {
            var et = v >= 1 && v <= 1e5 ? String(v) : (v < 1 && v >= 0.001 ? String(+v.toFixed(3)) : "10" + "<tspan dy='-0.5em' font-size='70%'>" + e + "</tspan>");
            g.push('<text x="' + (x0 - 9) + '" y="' + (py + fs * 0.35) + '" text-anchor="end" font-size="' + fs + '">' + et + '</text>');
          }
        }
      }
    } else {
      var my = o.yticks || marcas(o.y[0], o.y[1], o.ny || 6);
      my.valores.forEach(function (v) {
        var py = Y(v);
        g.push('<line x1="' + x0 + '" y1="' + py + '" x2="' + (x0 - 5) + '" y2="' + py + '" stroke="' + LINEA + '"/>');
        g.push('<text x="' + (x0 - 8) + '" y="' + (py + fs * 0.35) + '" text-anchor="end" font-size="' + fs + '">' + num(v, my.decimales) + '</text>');
      });
    }
    g.push('<rect x="' + x0 + '" y="' + y1 + '" width="' + (x1 - x0) + '" height="' + (y0 - y1) + '" fill="none" stroke="' + LINEA + '" stroke-width="1.2"/>');
    if (o.xlabel) g.push('<text x="' + ((x0 + x1) / 2) + '" y="' + (y0 + 2 * fs + 14) + '" text-anchor="middle" font-size="' + (fs + 1) + '">' + quim(o.xlabel) + '</text>');
    if (o.ylabel) g.push('<text transform="translate(' + (x0 - (o.ylabelDist || 44)) + ' ' + ((y0 + y1) / 2) + ') rotate(-90)" text-anchor="middle" font-size="' + (fs + 1) + '">' + (o.ylabelPlano ? esc(o.ylabel) : quim(o.ylabel)) + '</text>');
    return { X: X, Y: Y, g: g, x0: x0, x1: x1, y0: y0, y1: y1, fs: fs };
  }
  function recorteId() { return "r" + Math.random().toString(36).slice(2, 9); }
  function svg(w, h, cuerpo, titulo) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" font-family="' + FUENTE + '" fill="#111">' +
      (titulo ? '<title>' + esc(titulo) + '</title>' : '') + '<rect width="' + w + '" height="' + h + '" fill="#ffffff"/>' + cuerpo + '</svg>';
  }
  function polilinea(pts, X, Y, est) {
    return '<polyline points="' + pts.map(function (p) { return X(p[0]).toFixed(2) + "," + Y(p[1]).toFixed(2); }).join(" ") + '" fill="none" ' + (est || 'stroke="' + CAMPO + '" stroke-width="1"') + '/>';
  }

  // ------------------------------------------------------------- símbolos y leyenda
  function simbolo(forma, x, y, r, color, relleno) {
    var f = relleno === false ? "#fff" : color, s = 'stroke="' + (relleno === false ? color : "#111") + '" stroke-width="0.8" fill="' + f + '"';
    x = +x.toFixed(2); y = +y.toFixed(2);
    switch (forma) {
      case "cuadrado": return '<rect x="' + (x - r * 0.9) + '" y="' + (y - r * 0.9) + '" width="' + (1.8 * r) + '" height="' + (1.8 * r) + '" ' + s + '/>';
      case "triangulo": return '<polygon points="' + x + ',' + (y - r * 1.15) + ' ' + (x + r * 1.05) + ',' + (y + r * 0.75) + ' ' + (x - r * 1.05) + ',' + (y + r * 0.75) + '" ' + s + '/>';
      case "trianguloInv": return '<polygon points="' + x + ',' + (y + r * 1.15) + ' ' + (x + r * 1.05) + ',' + (y - r * 0.75) + ' ' + (x - r * 1.05) + ',' + (y - r * 0.75) + '" ' + s + '/>';
      case "rombo": return '<polygon points="' + x + ',' + (y - r * 1.25) + ' ' + (x + r * 1.05) + ',' + y + ' ' + x + ',' + (y + r * 1.25) + ' ' + (x - r * 1.05) + ',' + y + '" ' + s + '/>';
      case "estrella":
        var p = []; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.55 : r * 1.3; p.push((x + rr * Math.cos(a)).toFixed(2) + "," + (y + rr * Math.sin(a)).toFixed(2)); }
        return '<polygon points="' + p.join(" ") + '" ' + s + '/>';
      default: return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" ' + s + '/>';
    }
  }
  // Estilo de cada grupo: color + forma
  // Orden global de los grupos (la página lo fija para que cada grupo conserve color y símbolo
  // aunque se oculten otros)
  var orden = { lista: null };
  function estilos(grupos) {
    var m = {}, base = orden.lista || grupos;
    grupos.forEach(function (g) {
      var i = base.indexOf(g); if (i < 0) i = base.length + grupos.indexOf(g);
      m[g] = { color: PALETA[i % PALETA.length], forma: FORMAS[i % FORMAS.length] };
    });
    return m;
  }
  function leyenda(grupos, est, x, y, fs, ancho, linea) {
    var g = [], col = 0, fila = 0, cw = 0;
    grupos.forEach(function (n) { cw = Math.max(cw, n.length * fs * 0.56 + 30); });
    var porFila = Math.max(1, Math.floor(ancho / cw));
    grupos.forEach(function (n, i) {
      col = i % porFila; fila = Math.floor(i / porFila);
      var px = x + col * cw, py = y + fila * (fs + 8);
      if (linea) g.push('<line x1="' + (px - 6) + '" y1="' + py + '" x2="' + (px + 10) + '" y2="' + py + '" stroke="' + est[n].color + '" stroke-width="1.4"/>');
      g.push(simbolo(est[n].forma, px + 2, py, fs * 0.36, est[n].color));
      g.push('<text x="' + (px + 16) + '" y="' + (py + fs * 0.35) + '" font-size="' + fs + '">' + esc(n || "Sin grupo") + '</text>');
    });
    return { g: g.join(""), alto: (fila + 1) * (fs + 8) };
  }
  function grupoDe(r) { return r.grupo || "Muestras"; }
  function gruposDe(res) {
    var gs = []; res.forEach(function (r) { var g = grupoDe(r); if (gs.indexOf(g) < 0) gs.push(g); });
    if (orden.lista) gs.sort(function (a, b) { return orden.lista.indexOf(a) - orden.lista.indexOf(b); });
    return gs;
  }
  function puntos(res, est, X, Y, fx, fy, r, rec) {
    var g = [];
    res.forEach(function (m) {
      var x = fx(m), y = fy(m);
      if (!(isFinite(x) && isFinite(y))) return;
      var e = est[grupoDe(m)];
      g.push('<g><title>' + esc(m.nombre) + '</title>' + simbolo(e.forma, X(x), Y(y), r || 4, e.color) + '</g>');
    });
    return '<g' + (rec ? ' clip-path="url(#' + rec + ')"' : '') + '>' + g.join("") + '</g>';
  }
  function clip(id, f) { return '<defs><clipPath id="' + id + '"><rect x="' + f.x0 + '" y="' + f.y1 + '" width="' + (f.x1 - f.x0) + '" height="' + (f.y0 - f.y1) + '"/></clipPath></defs>'; }
  // Leyenda y pie debajo del gráfico; devuelve el alto total
  function cierre(g, grupos, est, x, yIni, w, fs, pie, linea) {
    var ley = leyenda(grupos, est, 0, 0, fs - 1, w - x - 20, linea);
    g.push('<g transform="translate(' + x + ' ' + yIni + ')">' + ley.g + '</g>');
    var h = yIni + ley.alto + 14;
    g.push(piePagina(pie, w, h, fs));
    return h;
  }
  function piePagina(texto, w, h, fs) { return '<text x="' + (w - 8) + '" y="' + (h - 6) + '" text-anchor="end" font-size="' + (fs - 3) + '" fill="' + GRIS + '">' + esc(texto) + '</text>'; }

  // ------------------------------------------------------------- TAS
  function tas(res, op) {
    op = op || {};
    var w = 680, h = 530, fs = 13;
    var xs = op.x || [35, 80], ys = op.y || [0, 16];
    var f = marco({ w: w, h: h, m: { l: 64, r: 20, t: 20, b: 66 }, x: xs, y: ys, xlabel: "SiO2 (% en peso)", ylabel: "Na2O + K2O (% en peso)", tamano: fs, ylabelDist: 40 });
    var id = recorteId(), g = f.g.slice();
    g.unshift(clip(id, f));
    var lineas = [];
    var hechas = {};
    K.CAMPOS_TAS.forEach(function (c) {
      var p = c.poli;
      for (var i = 0; i < p.length; i++) {
        var a = p[i], b = p[(i + 1) % p.length];
        // no dibujar los bordes artificiales que cierran los campos abiertos
        var art = function (q) { return q[1] >= 30 || q[0] >= 100 || q[0] <= 30 || (q[1] === 0 && (q[0] === 30 || q[0] === 100)); };
        if ((a[1] === 0 && b[1] === 0)) continue;
        if (art(a) && art(b)) continue;
        if ((a[0] === 30 && b[0] === 30)) continue;
        var k = [a, b].map(String).sort().join("|");
        if (hechas[k]) continue; hechas[k] = 1;
        lineas.push([a, b]);
      }
    });
    g.push('<g clip-path="url(#' + id + ')">' + lineas.map(function (l) { return polilinea(l, f.X, f.Y, 'stroke="' + CAMPO + '" stroke-width="1"'); }).join("") + '</g>');
    if (op.irvine !== false) {
      g.push('<g clip-path="url(#' + id + ')">' + polilinea(K.IRVINE_TAS, f.X, f.Y, 'stroke="' + GRIS + '" stroke-width="1.2" stroke-dasharray="6 4"') + '</g>');
    }
    if (op.rotulos !== false) {
      K.ROTULOS_TAS.forEach(function (t) {
        if (t[1] < xs[0] || t[1] > xs[1] || t[2] > ys[1]) return;
        var lin = t[3].split("\n"), tf = t[4] || fs - 2;
        lin.forEach(function (s, i) {
          g.push('<text x="' + f.X(t[1]) + '" y="' + (f.Y(t[2]) + (i - (lin.length - 1) / 2) * (tf + 1) + 4) + '" text-anchor="middle" font-size="' + tf + '" fill="' + ROTULO + '" font-style="italic">' + esc(s) + '</text>');
        });
      });
    }
    var est = estilos(gruposDe(res));
    g.push(puntos(res.filter(function (r) { return r.tas; }), est, f.X, f.Y, function (m) { return m.tas.SiO2; }, function (m) { return m.tas.alc; }, 4.2, id));
    h = cierre(g, gruposDe(res), est, f.x0 + 6, h + 4, w, fs, "Le Bas et al. (1986); IUGS (Le Maitre et al., 2002). Discontinua: Irvine y Baragar (1971). Base anhidra a 100 %.");
    return svg(w, h, g.join(""), "Diagrama TAS");
  }

  // ------------------------------------------------------------- AFM
  function afm(res, op) {
    var w = 620, h = 600, fs = 13, lado = 460, x0 = 80, yb = 470, alt = lado * Math.sqrt(3) / 2;
    // vértices: A abajo a la izquierda, M abajo a la derecha, F arriba
    function xy(A, F, M) { var s = A + F + M; A /= s; F /= s; M /= s; return [x0 + lado * (M + F / 2), yb - alt * F]; }
    var g = [];
    g.push('<polygon points="' + [xy(100, 0, 0), xy(0, 0, 100), xy(0, 100, 0)].map(function (p) { return p.join(","); }).join(" ") + '" fill="none" stroke="' + LINEA + '" stroke-width="1.2"/>');
    // marcas cada 10 %
    for (var i = 1; i < 10; i++) {
      var t = i * 10;
      [[xy(100 - t, 0, t), xy(100 - t, 1.6, t - 1.6)], [xy(0, t, 100 - t), xy(1.6, t, 100 - t - 1.6)], [xy(t, 100 - t, 0), xy(t - 1.6, 100 - t, 1.6)]].forEach(function (s) {
        g.push('<line x1="' + s[0][0] + '" y1="' + s[0][1] + '" x2="' + s[1][0] + '" y2="' + s[1][1] + '" stroke="' + LINEA + '"/>');
      });
    }
    var cur = K.IRVINE_AFM.map(function (p) { return xy(p[0], p[1], p[2]); });
    g.push('<polyline points="' + cur.map(function (p) { return p[0].toFixed(2) + "," + p[1].toFixed(2); }).join(" ") + '" fill="none" stroke="' + CAMPO + '" stroke-width="1.3"/>');
    var pA = xy(100, 0, 0), pM = xy(0, 0, 100), pF = xy(0, 100, 0);
    g.push('<text x="' + (pA[0] - 6) + '" y="' + (pA[1] + 20) + '" text-anchor="middle" font-size="' + (fs + 2) + '" font-weight="bold">A</text>');
    g.push('<text x="' + (pM[0] + 6) + '" y="' + (pM[1] + 20) + '" text-anchor="middle" font-size="' + (fs + 2) + '" font-weight="bold">M</text>');
    g.push('<text x="' + pF[0] + '" y="' + (pF[1] - 10) + '" text-anchor="middle" font-size="' + (fs + 2) + '" font-weight="bold">F</text>');
    g.push('<text x="' + (pA[0] - 6) + '" y="' + (pA[1] + 36) + '" text-anchor="middle" font-size="' + (fs - 2) + '">' + quim("Na2O + K2O") + '</text>');
    g.push('<text x="' + (pM[0] + 6) + '" y="' + (pM[1] + 36) + '" text-anchor="middle" font-size="' + (fs - 2) + '">MgO</text>');
    g.push('<text x="' + (pF[0] + 14) + '" y="' + (pF[1] - 10) + '" font-size="' + (fs - 2) + '">' + quim("FeOT") + '</text>');
    var pt = xy(22, 58, 20), pc = xy(30, 30, 40);
    g.push('<text x="' + (pt[0]) + '" y="' + pt[1] + '" font-size="' + (fs - 1) + '" fill="' + ROTULO + '" font-style="italic" text-anchor="middle">Toleítica</text>');
    g.push('<text x="' + (pc[0]) + '" y="' + pc[1] + '" font-size="' + (fs - 1) + '" fill="' + ROTULO + '" font-style="italic" text-anchor="middle">Calcoalcalina</text>');
    var est = estilos(gruposDe(res));
    res.forEach(function (m) {
      if (!m.afm) return;
      var p = xy(m.afm.A, m.afm.F, m.afm.M), e = est[grupoDe(m)];
      g.push('<g><title>' + esc(m.nombre) + '</title>' + simbolo(e.forma, p[0], p[1], 4.2, e.color) + '</g>');
    });
    h = cierre(g, gruposDe(res), est, 30, yb + 62, w, fs, "Irvine y Baragar (1971), coordenadas de Rickwood (1989). FeOT = FeO + 0.8998·Fe2O3; % en peso.");
    return svg(w, h, g.join(""), "Diagrama AFM");
  }

  // ------------------------------------------------------------- K2O–SiO2
  function k2o(res, op) {
    op = op || {};
    var w = 640, h = 520, fs = 13;
    var kmax = 7; res.forEach(function (r) { if (r.anh && r.anh.K2O > kmax - 0.3) kmax = Math.ceil(r.anh.K2O + 0.5); });
    var f = marco({ w: w, h: h, m: { l: 60, r: 20, t: 20, b: 60 }, x: [45, 80], y: [0, kmax], xlabel: "SiO2 (% en peso)", ylabel: "K2O (% en peso)", tamano: fs, ylabelDist: 38 });
    var id = recorteId(), g = f.g.slice(); g.unshift(clip(id, f));
    var l = [];
    if (op.esquema === "lm89") {
      l.push(polilinea(K.LM89.bajoK, f.X, f.Y), polilinea(K.LM89.altoK, f.X, f.Y), polilinea([[48, 0], [48, 1.2]], f.X, f.Y), polilinea([[68, 0], [68, 3.1]], f.X, f.Y, 'stroke="' + CAMPO + '" stroke-dasharray="4 3"'));
      [["Bajo K", 63, 0.45], ["Medio K", 63, 1.65], ["Alto K", 58, 3.4]].forEach(function (t) { l.push('<text x="' + f.X(t[1]) + '" y="' + f.Y(t[2]) + '" font-size="' + (fs - 1) + '" fill="' + ROTULO + '" font-style="italic" text-anchor="middle">' + t[0] + '</text>'); });
    } else {
      // tramo verificado (48–70 % SiO2) continuo; prolongación de GCDkit punteada
      ["bajoK", "altoK", "shosh"].forEach(function (k) {
        var p = K.PT76[k], a = p.filter(function (q) { return q[0] <= 70; }), b = p.filter(function (q) { return q[0] >= 70; });
        l.push(polilinea(a, f.X, f.Y, 'stroke="' + CAMPO + '" stroke-width="1.1"'));
        if (b.length > 1) l.push(polilinea(b, f.X, f.Y, 'stroke="' + CAMPO + '" stroke-width="1" stroke-dasharray="4 3"'));
      });
      [["Serie toleítica", 66, 0.55], ["Calcoalcalina", 66, 1.85], ["Calcoalcalina alto K", 64, 3.15], ["Shoshonítica", 55, 4.3]].forEach(function (t) { l.push('<text x="' + f.X(t[1]) + '" y="' + f.Y(t[2]) + '" font-size="' + (fs - 1) + '" fill="' + ROTULO + '" font-style="italic" text-anchor="middle">' + t[0] + '</text>'); });
    }
    g.push('<g clip-path="url(#' + id + ')">' + l.join("") + '</g>');
    var est = estilos(gruposDe(res));
    g.push(puntos(res.filter(function (r) { return r.anh; }), est, f.X, f.Y, function (m) { return m.anh.SiO2; }, function (m) { return m.anh.K2O; }, 4.2, id));
    h = cierre(g, gruposDe(res), est, f.x0 + 6, h + 4, w, fs, op.esquema === "lm89" ? "Le Maitre et al. (1989); base anhidra." : "Peccerillo y Taylor (1976); punteado: prolongación de GCDkit. Base anhidra.");
    return svg(w, h, g.join(""), "Diagrama K2O–SiO2");
  }

  // ------------------------------------------------------------- Harker
  var HARKER = ["TiO2", "Al2O3", "FeOT", "MgO", "CaO", "Na2O", "K2O", "P2O5"];
  function harker(res, op) {
    var cols = 4, filas = 2, pw = 230, ph = 200, w = cols * pw + 20, fs = 12;
    var con = res.filter(function (r) { return r.anh; });
    var est = estilos(gruposDe(res));
    var xs = [Infinity, -Infinity];
    con.forEach(function (r) { xs[0] = Math.min(xs[0], r.anh.SiO2); xs[1] = Math.max(xs[1], r.anh.SiO2); });
    if (!isFinite(xs[0])) xs = [40, 80];
    xs = [Math.floor((Math.min.apply(null, con.map(function (r) { return r.anh.SiO2; }).concat([80])) - 1) / 5) * 5, Math.ceil((Math.max.apply(null, con.map(function (r) { return r.anh.SiO2; }).concat([40])) + 1) / 5) * 5];
    var ley = leyenda(gruposDe(res), est, 50, 0, fs, w - 70);
    var h = filas * ph + 40 + ley.alto + 10;
    var g = [];
    HARKER.forEach(function (ox, i) {
      var c = i % cols, fl = Math.floor(i / cols);
      var vals = con.map(function (r) { return r.anh[ox]; }).filter(isFinite);
      var ymax = vals.length ? Math.max.apply(null, vals) : 1, ymin = vals.length ? Math.min.apply(null, vals) : 0;
      var pad = (ymax - ymin) * 0.08 || ymax * 0.1 || 0.1;
      var y0 = Math.max(0, ymin - pad), y1 = ymax + pad;
      var mk = marcas(y0, y1, 4);
      var f = marco({ w: pw, h: ph, m: { l: 46, r: 8, t: 24, b: 30 }, x: xs, y: [y0, y1], nx: 4, yticks: mk, xlabel: "", ylabel: "", tamano: 10.5 });
      var id = recorteId();
      var cuerpo = clip(id, f) + f.g.join("") + puntos(con, est, f.X, f.Y, function (m) { return m.anh.SiO2; }, function (m) { return m.anh[ox]; }, 3.2, id);
      cuerpo += '<text x="' + ((f.x0 + f.x1) / 2) + '" y="' + (f.y1 - 7) + '" text-anchor="middle" font-size="12.5" font-weight="bold">' + quim(ox) + '</text>';
      g.push('<g transform="translate(' + (10 + c * pw) + ' ' + (fl * ph) + ')">' + cuerpo + '</g>');
    });
    g.push('<text x="' + (w / 2) + '" y="' + (filas * ph + 14) + '" text-anchor="middle" font-size="13">' + quim("SiO2 (% en peso, base anhidra; FeOT = hierro total como FeO)") + '</text>');
    g.push('<g transform="translate(0 ' + (filas * ph + 34) + ')">' + ley.g + '</g>');
    return svg(w, h, g.join(""), "Diagramas de Harker");
  }

  // ------------------------------------------------------------- Shand (A/NK vs A/CNK)
  function shand(res) {
    var w = 620, h = 520, fs = 13;
    var con = res.filter(function (r) { return isFinite(r.ACNK) && isFinite(r.ANK); });
    var xm = 2, ym = 3;
    con.forEach(function (r) { xm = Math.max(xm, Math.ceil(r.ACNK * 2 + 0.2) / 2); ym = Math.max(ym, Math.ceil(r.ANK * 2 + 0.2) / 2); });
    var f = marco({ w: w, h: h, m: { l: 60, r: 20, t: 20, b: 60 }, x: [0.5, xm], y: [0, ym], xlabel: "A/CNK (molar)", ylabel: "A/NK (molar)", tamano: fs, ylabelDist: 38 });
    var id = recorteId(), g = f.g.slice(); g.unshift(clip(id, f));
    g.push('<g clip-path="url(#' + id + ')">' + polilinea([[1, 1], [1, ym]], f.X, f.Y) + polilinea([[0.5, 1], [xm, 1]], f.X, f.Y) + polilinea([[0.5, 0.5], [ym, ym]], f.X, f.Y, 'stroke="' + GRIS + '" stroke-dasharray="3 3"') + '</g>');
    [["Metaluminosa", 0.75, 1 + (ym - 1) * 0.55], ["Peraluminosa", 1 + (xm - 1) * 0.55, 1 + (ym - 1) * 0.3], ["Peralcalina", 0.75, 0.5]].forEach(function (t) {
      g.push('<text x="' + f.X(t[1]) + '" y="' + f.Y(t[2]) + '" font-size="' + (fs - 1) + '" fill="' + ROTULO + '" font-style="italic" text-anchor="middle">' + t[0] + '</text>');
    });
    var est = estilos(gruposDe(res));
    g.push(puntos(con, est, f.X, f.Y, function (m) { return m.ACNK; }, function (m) { return m.ANK; }, 4.2, id));
    h = cierre(g, gruposDe(res), est, f.x0 + 6, h + 4, w, fs, "Shand (1943); Maniar y Piccoli (1989). A/CNK = Al2O3/(CaO + Na2O + K2O), A/NK = Al2O3/(Na2O + K2O), molares.");
    return svg(w, h, g.join(""), "Diagrama de Shand");
  }

  // ------------------------------------------------------------- arañas (REE y multielementos)
  function arana(res, op) {
    var elems = op.tipo === "ree" ? R.ORDEN_REE : R.ORDEN_MULTI;
    var ref = R.REF[op.norm];
    var n = elems.length, w = op.tipo === "ree" ? 640 : 820, h = 520, fs = 13;
    var con = res.filter(function (r) { return elems.filter(function (e) { return r.trazas[e] > 0 && ref.v[e] > 0; }).length >= 3; });
    var patrones = (op.patrones || []).filter(function (k) { return k !== op.norm; });
    var todos = [];
    con.forEach(function (r) { R.normalizar(r.trazas, op.norm, elems).forEach(function (v) { if (v > 0) todos.push(v); }); });
    patrones.forEach(function (k) { R.normalizar(R.REF[k].v, op.norm, elems).forEach(function (v) { if (v > 0) todos.push(v); }); });
    var lo = todos.length ? Math.pow(10, Math.floor(Math.log10(Math.min.apply(null, todos)))) : 0.1;
    var hi = todos.length ? Math.pow(10, Math.ceil(Math.log10(Math.max.apply(null, todos)))) : 1000;
    if (hi / lo < 100) hi = lo * 100;
    if (op.ymin > 0) lo = op.ymin; if (op.ymax > 0) hi = op.ymax;
    var f = marco({ w: w, h: h, m: { l: 64, r: 20, t: 20, b: 40 }, x: [0.5, n + 0.5], y: [lo, hi], logY: true, xticks: { valores: [], decimales: 0 }, xlabel: "", ylabel: "Muestra / " + ref.corto, ylabelPlano: true, tamano: fs, ylabelDist: 46 });
    var id = recorteId(), g = f.g.slice(); g.unshift(clip(id, f));
    elems.forEach(function (e, i) {
      var px = f.X(i + 1);
      g.push('<line x1="' + px + '" y1="' + f.y0 + '" x2="' + px + '" y2="' + (f.y0 + 4) + '" stroke="' + LINEA + '"/>');
      g.push('<text x="' + px + '" y="' + (f.y0 + 18) + '" text-anchor="middle" font-size="' + (fs - 1) + '">' + e + '</text>');
    });
    if (lo < 1 && hi > 1) g.push('<line x1="' + f.x0 + '" y1="' + f.Y(1) + '" x2="' + f.x1 + '" y2="' + f.Y(1) + '" stroke="#bbbbbb" stroke-dasharray="2 3"/>');
    function trazo(vals, est, ancho, punteado) {
      // segmentos solo entre elementos consecutivos medidos (Pm no se interpola)
      var seg = [], cur = [];
      vals.forEach(function (v, i) { if (v > 0) cur.push([i + 1, v]); else { if (cur.length > 1) seg.push(cur); cur = []; } });
      if (cur.length > 1) seg.push(cur);
      return seg.map(function (s) { return polilinea(s, f.X, f.Y, 'stroke="' + est + '" stroke-width="' + ancho + '"' + (punteado ? ' stroke-dasharray="6 3"' : '') + ' stroke-linejoin="round"'); }).join("");
    }
    var cuerpo = [];
    var colRef = { "nmorb-sm89": "#888888", "emorb-sm89": "#aaaaaa", "oib-sm89": "#666666" };
    patrones.forEach(function (k) {
      var vals = R.normalizar(R.REF[k].v, op.norm, elems);
      cuerpo.push(trazo(vals, colRef[k] || "#888", 1.6, true));
      var ult = -1; vals.forEach(function (v, i) { if (v > 0) ult = i; });
      if (ult >= 0) cuerpo.push('<text x="' + (f.X(ult + 1) - 4) + '" y="' + (f.Y(vals[ult]) - 6) + '" text-anchor="end" font-size="' + (fs - 2) + '" fill="#555">' + R.REF[k].corto + '</text>');
    });
    var est = estilos(gruposDe(res));
    con.forEach(function (r) {
      var e = est[grupoDe(r)], vals = R.normalizar(r.trazas, op.norm, elems);
      var s = trazo(vals, e.color, 1.2, false);
      vals.forEach(function (v, i) { if (v > 0) s += simbolo(e.forma, f.X(i + 1), f.Y(v), 3.3, e.color); });
      cuerpo.push('<g><title>' + esc(r.nombre) + '</title>' + s + '</g>');
    });
    g.push('<g clip-path="url(#' + id + ')">' + cuerpo.join("") + '</g>');
    h = cierre(g, gruposDe(con.length ? con : res), est, f.x0 + 6, h + 6, w, fs, "Normalizado a " + ref.nombre + (op.tipo === "ree" ? "" : "; orden de Sun y McDonough (1989)") + ".", true);
    return { svg: svg(w, h, g.join(""), op.tipo === "ree" ? "Tierras raras normalizadas" : "Diagrama multielemental"), n: con.length };
  }

  var API = { orden: orden, grupoDe: grupoDe, tas: tas, afm: afm, k2o: k2o, harker: harker, shand: shand, arana: arana, quim: quim, estilos: estilos, marcas: marcas, PALETA: PALETA };
  if (esNode) module.exports = API;
  else root.Graficos = API;
})(this);
