/* Pestaña de metodología: ecuaciones (KaTeX), reglas de clasificación, verificación y referencias. */
/* global katex */
(function (root) {
  "use strict";
  function ec(tex) { return "<div class='ecuacion' data-tex='" + tex.replace(/'/g, "&#39;") + "'></div>"; }
  function i(tex) { return "<span data-texi='" + tex.replace(/'/g, "&#39;") + "'></span>"; }
  function doi(d) { return " <a href='https://doi.org/" + d + "'>doi:" + d + "</a>"; }

  var HTML = [
    "<h2>Metodología</h2>",
    "<p>La herramienta clasifica rocas ígneas a partir de su química: nombre IUGS de las rocas volcánicas, series magmáticas, saturación en alúmina, norma CIPW y patrones de elementos traza normalizados. Todo se calcula en el navegador con las ecuaciones y los límites de las publicaciones originales, y se comprobó contra software de referencia (sección 9).</p>",

    "<h3>1. Lectura y unidades</h3>",
    "<p>Los óxidos se leen en % en peso y los elementos en ppm (µg/g); el encabezado puede indicar otra unidad (wt%, ppm, ppb). Se acepta el hierro como FeO y Fe<sub>2</sub>O<sub>3</sub> por separado, como FeO<sub>T</sub> o como Fe<sub>2</sub>O<sub>3T</sub>. También se lee la unidad escrita sin paréntesis («SiO2 %»), en una segunda fila, y el hierro total como ΣFe<sub>2</sub>O<sub>3</sub> o TFe<sub>2</sub>O<sub>3</sub>.</p>","<p><b>Límite de detección.</b> Los elementos traza bajo el límite («&lt;0.5», «b.d.l.», «n.d.») se tratan como no medidos y no entran en los cálculos ni en los gráficos. En los óxidos mayores distintos de SiO<sub>2</sub> y Al<sub>2</sub>O<sub>3</sub>, un valor como «&lt;0.01» se reemplaza por la mitad del límite, porque sin él la muestra entera quedaría sin norma ni nombre. La muestra lleva un aviso con los óxidos reemplazados, y en las opciones se puede cambiar por cero o por no medido. En los diagramas de Harker esos óxidos se dibujan con el valor reemplazado; los multielementales usan solo valores medidos. Con «b.d.l.» o «n.d.» no se conoce el límite y no se reemplaza nada.</p>",
    "<p>Para el TAS y la norma la composición se lleva a base anhidra: se quitan H<sub>2</sub>O, LOI y demás volátiles salvo CO<sub>2</sub>, SO<sub>3</sub>, F, Cl y S (que forman minerales normativos), se reparte el hierro y se normaliza a 100 %, como en SINCLAS (Verma et al., 2003). Para AFM, Harker y K<sub>2</sub>O–SiO<sub>2</sub> se usan los mayores sin volátiles normalizados a 100 % con todo el hierro como FeO<sub>T</sub>:</p>",
    ec("\\mathrm{FeO_T} = \\mathrm{FeO} + 2\\,\\frac{M_{\\mathrm{FeO}}}{M_{\\mathrm{Fe_2O_3}}}\\,\\mathrm{Fe_2O_3} = \\mathrm{FeO} + 0.8998\\,\\mathrm{Fe_2O_3}"),
    "<p>Las masas molares salen de los pesos atómicos estándar de la IUPAC (CIAAW 2021).</p>",

    "<h3>2. Oxidación del hierro</h3>",
    "<p>La norma y el TAS dependen de cuánto hierro es Fe<sup>2+</sup> y cuánto Fe<sup>3+</sup>. Cuando solo se mide el hierro total, por defecto se usa la ecuación de Le Maitre (1976) para rocas volcánicas, con SiO<sub>2</sub> y Na<sub>2</sub>O + K<sub>2</sub>O tal como vienen en el análisis (igual que SINCLAS):</p>",
    ec("\\frac{\\mathrm{FeO}}{\\mathrm{FeO}+\\mathrm{Fe_2O_3}} = 0.93 - 0.0042\\,\\mathrm{SiO_2} - 0.022\\,(\\mathrm{Na_2O}+\\mathrm{K_2O})\\quad\\text{(volcánicas)}"),
    ec("\\frac{\\mathrm{FeO}}{\\mathrm{FeO}+\\mathrm{Fe_2O_3}} = 0.88 - 0.0016\\,\\mathrm{SiO_2} - 0.027\\,(\\mathrm{Na_2O}+\\mathrm{K_2O})\\quad\\text{(plutónicas)}"),
    "<p>La razón es en masa y el reparto conserva el hierro total. También se puede fijar Fe<sub>2</sub>O<sub>3</sub>/FeO en masa, Fe<sup>3+</sup>/ΣFe molar, o usar el FeO y el Fe<sub>2</sub>O<sub>3</sub> medidos. Las razones por tipo de roca de Middlemost (1989) no están incluidas porque no se pudieron cotejar con el artículo.</p>",

    "<h3>3. Norma CIPW</h3>",
    "<p>Es la norma de Cross et al. (1902) con las convenciones de Verma et al. (2003), que estandarizaron el cálculo en el programa SINCLAS. Se trabaja en moles de óxido. Los menores se suman a su mayor y las masas molares de los minerales se corrigen con la composición media del grupo:</p>",
    ec("\\mathrm{FeO'} = \\mathrm{FeO}+\\mathrm{MnO}+\\mathrm{NiO}+\\mathrm{CoO},\\quad \\mathrm{CaO'}=\\mathrm{CaO}+\\mathrm{SrO}+\\mathrm{BaO},\\quad \\mathrm{K_2O'}=\\mathrm{K_2O}+\\mathrm{Rb_2O}+\\mathrm{Cs_2O}"),
    ec("\\mathrm{Na_2O'}=\\mathrm{Na_2O}+\\mathrm{Li_2O},\\qquad \\mathrm{Cr_2O_3'}=\\mathrm{Cr_2O_3}+\\mathrm{V_2O_3}"),
    "<p>Con la casilla marcada, las concentraciones en ppm de Ba, Sr, Rb, Cs, Li, Ni, Co, Cr, V y Zr se pasan a óxidos y entran en la norma, como hace SINCLAS. El orden de asignación es:</p>",
    "<ol><li>Circón (ZrO<sub>2</sub>·SiO<sub>2</sub>).</li>",
    "<li>Apatito: 10/3 CaO por cada P<sub>2</sub>O<sub>5</sub>. Si hay flúor, primero fluorapatito (3CaO·P<sub>2</sub>O<sub>5</sub>·⅓CaF<sub>2</sub>, 2/3 de F por P<sub>2</sub>O<sub>5</sub>). Si no alcanza el CaO, el P<sub>2</sub>O<sub>5</sub> sobrante queda sin asignar y se avisa.</li>",
    "<li>Fluorita con el F sobrante, halita (Cl), thenardita (SO<sub>3</sub>), pirita (S), calcita (CO<sub>2</sub>) y cromita.</li>",
    "<li>Ilmenita: TiO<sub>2</sub> con FeO'.</li>",
    "<li>Ortoclasa y albita provisionales con el Al<sub>2</sub>O<sub>3</sub>; el exceso de K<sub>2</sub>O da metasilicato de potasio y el de Na<sub>2</sub>O da acmita (con Fe<sub>2</sub>O<sub>3</sub>) y metasilicato de sodio.</li>",
    "<li>Anortita con el Al<sub>2</sub>O<sub>3</sub> restante y CaO'; el Al<sub>2</sub>O<sub>3</sub> sobrante es corindón.</li>",
    "<li>Titanita provisional con el TiO<sub>2</sub> sobrante; lo que quede es rutilo.</li>",
    "<li>Magnetita (FeO'·Fe<sub>2</sub>O<sub>3</sub>) y hematita con el Fe<sub>2</sub>O<sub>3</sub> sobrante.</li>",
    "<li>Diópsido provisional con el CaO' restante y MgO + FeO'; el exceso de CaO es wollastonita. El resto de MgO + FeO' forma hiperstena.</li></ol>",
    "<p>Después se compara la sílice disponible con la usada (" + i("D = \\mathrm{SiO_2} - Y") + "). Si sobra, es cuarzo. Si falta, se desilicatan en este orden, cada paso solo hasta cubrir el déficit: hiperstena → olivino (libera ½ SiO<sub>2</sub> por mol), titanita → perovskita (1), albita → nefelina (4), ortoclasa → leucita (2), wollastonita → silicato dicálcico (½), diópsido → silicato dicálcico + olivino (1) y leucita → kaliofilita (2). Diópsido, hiperstena y olivino se reparten en sus extremos de Mg y Fe con la razón " + i("\\mathrm{MgO}/(\\mathrm{MgO}+\\mathrm{FeO'})") + " que queda tras formar los óxidos de Fe y Ti.</p>",
    "<p>Índices derivados de la norma:</p>",
    ec("\\mathrm{IDif} = q + or + ab + ne + lc + kp\\quad\\text{(Thornton y Tuttle, 1960)}"),
    ec("\\mathrm{ICr} = an + 2.1570577\\,di_{\\mathrm{Mg}} + fo + 0.7007616\\,hy_{\\mathrm{Mg}}\\quad\\text{(Poldervaart y Parker, 1964)}"),
    "<p>SINCLAS deja la kaliofilita fuera del índice de diferenciación; aquí se incluye porque Thornton y Tuttle (1960) cuentan la kalsilita. Solo cambia en rocas muy subsaturadas en potasio.</p>",

    "<h3>4. Nombre de las rocas volcánicas (TAS)</h3>",
    "<p>Se usa el diagrama de álcalis totales contra sílice de Le Bas et al. (1986), recomendado por la IUGS (Le Maitre et al., 2002), sobre la composición anhidra a 100 % de la sección 1. Los vértices de los campos son los de Le Bas et al. (1986) tal como los trae la plantilla TAS de GCDkit (Janoušek et al., 2006). Las fuentes difieren en un detalle: GCDkit cierra el campo de la dacita en (77, 0) y pyrolite en (77.3, 0); ninguna de las muestras de prueba cae entre ambas líneas.</p>",
    "<p>Antes del TAS se revisan las rocas ricas en Mg (Le Bas, 2000; Le Maitre et al., 2002): con SiO<sub>2</sub> &lt; 52 %, MgO &gt; 18 % y Na<sub>2</sub>O + K<sub>2</sub>O &lt; 2 % la roca es <b>komatiita</b> (TiO<sub>2</sub> &lt; 1 %) o <b>meimechita</b> (TiO<sub>2</sub> ≥ 1 %); con MgO &gt; 12 % y Na<sub>2</sub>O + K<sub>2</sub>O &lt; 3 % es <b>picrita</b>; con SiO<sub>2</sub> ≥ 52 %, MgO &gt; 8 % y TiO<sub>2</sub> &lt; 0.5 % es <b>boninita</b>.</p>",
    "<p>Subdivisiones de los campos (Le Maitre et al., 2002):</p><ul>",
    "<li>Basalto: alcalino si tiene nefelina normativa, subalcalino si no.</li>",
    "<li>Traquibasalto, traquiandesita basáltica y traquiandesita: si Na<sub>2</sub>O − 2 ≥ K<sub>2</sub>O son hawaiita, mugearita y benmoreita; si no, traquibasalto potásico, shoshonita y latita.</li>",
    "<li>Campo de traquita/traquidacita: traquita si el cuarzo normativo es menos del 20 % de q + or + ab + an, traquidacita si no. Traquita y riolita son peralcalinas si (Na + K)/Al molar &gt; 1.</li>",
    "<li>Tefrita/basanita: basanita si el olivino normativo pasa de 10 %.</li>",
    "<li>En los campos de foidita y tefrita/basanita se añade el nombre de Le Bas (1989), con las reglas que aplica SINCLAS: nefelinita si ne &gt; 20 %, melanefelinita si ne ≤ 20 % y ab &lt; 5 %, basanita en los demás casos.</li></ul>",
    "<p>El TAS solo vale para rocas volcánicas frescas: Le Maitre et al. (2002) piden H<sub>2</sub>O<sup>+</sup> &lt; 2 % y CO<sub>2</sub> &lt; 0.5 %; la página avisa cuando los volátiles pasan de 4 %. Para rocas plutónicas el nombre que da el TAS es solo orientativo (la IUGS usa la moda QAPF).</p>",

    "<h3>5. Series magmáticas</h3>",
    "<ul><li><b>Alcalina o subalcalina</b>: curva de Irvine y Baragar (1971) en el TAS, con las coordenadas que midió Rickwood (1989) sobre la figura original (línea discontinua).</li>",
    "<li><b>Toleítica o calcoalcalina</b> (AFM): A = Na<sub>2</sub>O + K<sub>2</sub>O, F = FeO<sub>T</sub>, M = MgO en % en peso, con el límite de Irvine y Baragar (1971) según la tabla 3 de Rickwood (1989). La serie se decide comparando F con el del límite a la misma razón M/(A + M). La plantilla AFM de GCDkit tiene el tercer punto del límite corrido una unidad de F (53.6 en lugar de 52.6); aquí se usan los valores de Rickwood, que coinciden con otras dos transcripciones.</li>",
    "<li><b>K<sub>2</sub>O–SiO<sub>2</sub></b>: límites de Peccerillo y Taylor (1976) como los digitaliza GCDkit, entre 48 y 70 % de SiO<sub>2</sub>. Por encima de 70 % las prolongaciones difieren entre fuentes y se dibujan punteadas. Como alternativa, las líneas de bajo, medio y alto K de Le Maitre et al. (1989): (48; 0.3)–(68; 1.2) y (48; 1.2)–(68; 3.1).</li>",
    "<li><b>Saturación en alúmina</b> (Shand, 1943; Maniar y Piccoli, 1989), en proporciones molares:</li></ul>",
    ec("\\mathrm{A/CNK} = \\frac{\\mathrm{Al_2O_3}}{\\mathrm{CaO}+\\mathrm{Na_2O}+\\mathrm{K_2O}},\\qquad \\mathrm{A/NK} = \\frac{\\mathrm{Al_2O_3}}{\\mathrm{Na_2O}+\\mathrm{K_2O}}"),
    "<p>Peralcalina si A/NK &lt; 1, peraluminosa si A/CNK &gt; 1, metaluminosa en el resto. Opcionalmente el CaO se corrige por el apatito (CaO − 10/3·P<sub>2</sub>O<sub>5</sub>).</p>",

    "<h3>6. Otros índices</h3>",
    ec("\\mathrm{Mg\\#} = 100\\,\\frac{\\mathrm{Mg}}{\\mathrm{Mg}+\\mathrm{Fe^{2+}}}\\ \\text{(molar)},\\qquad \\mathrm{Fe^*} = \\frac{\\mathrm{FeO_T}}{\\mathrm{FeO_T}+\\mathrm{MgO}},\\qquad \\mathrm{MALI} = \\mathrm{Na_2O}+\\mathrm{K_2O}-\\mathrm{CaO}"),
    ec("\\mathrm{IS} = 100\\,\\frac{\\mathrm{MgO}}{\\mathrm{MgO}+\\mathrm{FeO}+\\mathrm{Fe_2O_3}+\\mathrm{Na_2O}+\\mathrm{K_2O}}\\quad\\text{(Kuno, 1959)}"),
    "<p>El Mg# usa por defecto el Fe<sup>2+</sup> del reparto (como SINCLAS); también puede usar todo el hierro como Fe<sup>2+</sup>, que es lo habitual en vidrios y en comparaciones con experimentos. Fe* y MALI son los de Frost et al. (2001).</p>",

    "<h3>7. Elementos traza normalizados</h3>",
    "<p>Cada concentración se divide por la del reservorio de referencia elegido y se grafica en escala logarítmica. En el diagrama multielemental el orden es el de Sun y McDonough (1989); K, P y Ti se calculan desde K<sub>2</sub>O, P<sub>2</sub>O<sub>5</sub> y TiO<sub>2</sub> si no se dan como elementos. Los tramos entre elementos no medidos no se unen.</p>",
    ec("\\frac{\\mathrm{Eu}}{\\mathrm{Eu^*}} = \\frac{\\mathrm{Eu_N}}{\\sqrt{\\mathrm{Sm_N}\\,\\mathrm{Gd_N}}},\\qquad \\frac{\\mathrm{Ce}}{\\mathrm{Ce^*}} = \\frac{\\mathrm{Ce_N}}{\\sqrt{\\mathrm{La_N}\\,\\mathrm{Pr_N}}}\\quad\\text{(Taylor y McLennan, 1985)}"),
    "<p>Valores de referencia disponibles y cómo se cotejaron:</p>",
    "<div class='tabla'><table><thead><tr><th>Reservorio</th><th>Fuente</th><th>Cotejo</th></tr></thead><tbody>",
    "<tr><td>Condrito</td><td>Boynton (1984), solo REE</td><td>GCDkit y la compilación BIRDS coinciden.</td></tr>",
    "<tr><td>Condrito CI</td><td>Sun y McDonough (1989)</td><td>Tabla 1 transcrita en georefdatar, pyrolite y GCDkit coinciden.</td></tr>",
    "<tr><td>Condrito CI</td><td>McDonough y Sun (1995)</td><td>pyrolite y GCDkit coinciden. pyrolite trae P = 1.08 ppm por un error de unidades; aquí 1080 ppm.</td></tr>",
    "<tr><td>Condrito CI</td><td>Palme y O'Neill (2014)</td><td>pyrolite y GCDkit coinciden.</td></tr>",
    "<tr><td>Manto primitivo</td><td>Sun y McDonough (1989)</td><td>GCDkit y la tabla 1 transcrita dan Cs = 0.0079 y Pb = 0.071 ppm; pyrolite trae 0.032 y 0.185. Se usan los de la tabla.</td></tr>",
    "<tr><td>Manto primitivo</td><td>McDonough y Sun (1995)</td><td>pyrolite; GCDkit redondea Th, U y Lu (0.08, 0.02 y 0.068 en lugar de 0.0795, 0.0203 y 0.0675).</td></tr>",
    "<tr><td>N-MORB, E-MORB, OIB</td><td>Sun y McDonough (1989)</td><td>Tabla 1 transcrita, pyrolite y GCDkit coinciden.</td></tr>",
    "</tbody></table></div>",
    "<p>No se pudo comparar con los artículos originales en PDF: el cotejo es entre compilaciones independientes. Las discrepancias de arriba son las únicas que aparecieron.</p>",

    "<h3>8. Figuras</h3>",
    "<p>Las figuras son SVG con tipografía sin serifa, fondo blanco y colores fijos, para que la exportada sea igual a la que se ve. El PNG se genera a 4 veces el tamaño en pantalla (unos 300 ppp a 8 cm de ancho). Cada grupo lleva un color y un símbolo propios que se mantienen aunque se oculten otros grupos.</p>",

    "<h3>9. Verificación</h3>",
    "<p>Las pruebas automáticas (<code>node tests/pruebas.js</code>) comparan la herramienta con resultados publicados y con otro software:</p><ul>",
    "<li><b>Norma CIPW contra SINCLAS</b> (Verma et al., 2003): 498 análisis con su norma calculada por SINCLAS, del archivo de prueba de pyrolite. En las 476 muestras sin elementos menores ni déficit de CaO, todos los minerales coinciden con diferencia máxima de 0.0034 % en peso (mediana 0.0014 %, por redondeo de masas molares). De las 22 restantes: en 19 la norma publicada suma entre 100.1 y 107.4 % y no conserva el CaO ni el P<sub>2</sub>O<sub>5</sub> de la composición de entrada, así que no sirven de referencia; en 3 charnockitas el CaO no alcanza para todo el apatito y SINCLAS deja todo el P<sub>2</sub>O<sub>5</sub> fuera del apatito, mientras esta herramienta forma el apatito que el CaO permite.</li>",
    "<li><b>Norma CIPW contra pyrolite</b> (Williams et al., 2020), implementación independiente en Python: en 479 análisis la diferencia máxima es 0.0011 % en peso.</li>",
    "<li><b>Nombres TAS contra SINCLAS</b>: los 462 análisis volcánicos con nombre en la base reciben el mismo nombre, incluidas las subdivisiones de Le Maitre et al. (2002), las rocas ricas en Mg y los nombres de Le Bas (1989).</li>",
    "<li><b>Campos TAS contra pyrolite</b> en 20 000 composiciones al azar: coinciden en el 96.7 %. Todas las diferencias están en bordes que las compilaciones trazan distinto: riolita con traquita entre 69 y 72 % de SiO<sub>2</sub>, riolita con dacita cerca de 77 %, y los campos de fonolita y foidita por encima de unos 14 % de álcalis. Una roca en esos bordes puede llevar otro nombre en otro programa.</li>",
    "<li><b>Rocas ecuatorianas publicadas</b>: las 13 lavas del volcán Pilavo de Chiaradia et al. (2011, tabla 2). El Mg# sale igual en las 13 (con todo el hierro como Fe<sup>2+</sup>), los nombres son andesita basáltica y andesita de 57 a 58 % de SiO<sub>2</sub>, el potasio es medio a alto, Sr/Y va de 41 a 79 (publicado, 40 a 80) y Eu/Eu* de 0.86 a 1.10 (publicado, sin anomalía negativa). La serie sí cambia con el diagrama: los autores las llaman casi todas toleíticas con FeO<sub>T</sub>/MgO contra SiO<sub>2</sub> (Miyashiro, 1974), y con el AFM de Irvine y Baragar (1971) salen calcoalcalinas. Están pegadas al límite de Miyashiro. Di siempre qué diagrama usaste.</li>",
    "<li><b>Reparto de Fe de Le Maitre (1976)</b> contra SINCLAS: en los 498 análisis el FeO coincide con diferencia máxima de 0.06 % en peso.</li>",
    "<li><b>Mg# e índice de solidificación</b> contra SINCLAS: diferencias menores que 0.001.</li>",
    "<li><b>Déficit de sílice residual</b>: si aún falta SiO<sub>2</sub> tras toda la desilicatación (rocas muy pobres en sílice y ricas en Al y Mg), la norma suma más de 100 % y la página avisa; el déficit coincide con el que reporta SINCLAS.</li>",
    "<li>Además: conservación de cada óxido entre la composición y la norma, lectura de tablas con coma decimal, unidades, muestras en columnas y archivos Excel, y geometría de los campos del TAS (cada punto cae en un solo campo).</li></ul>",
    "<p><b>Lo que no se pudo verificar</b>: el tratamiento del flúor en la norma (las muestras con F de la base son de las 19 incoherentes), las coordenadas de los límites contra las figuras originales (solo contra compilaciones), las prolongaciones del diagrama de Peccerillo y Taylor por encima de 70 % de SiO<sub>2</sub> y los valores de normalización contra los PDF originales.</p>",

    "<h3>10. Límites</h3>",
    "<p>La norma es un cálculo de minerales ideales; no reemplaza la moda observada. Los diagramas de clasificación química suponen rocas frescas: la alteración mueve sobre todo Na, K, Ca, Rb, Sr, Ba y Cs. En rocas plutónicas o acumuladas el TAS y las series pueden no representar un líquido. El reparto del hierro cambia la norma (sobre todo hy, ol, ne, q y mt) y el Mg#; si se midió FeO, conviene usarlo.</p>",

    "<h3>Referencias</h3><ol class='referencias'>",
    "<li>Boynton, W. V. (1984). Cosmochemistry of the rare earth elements: meteorite studies. En Henderson, P. (ed.), <i>Rare Earth Element Geochemistry</i>. Elsevier, 63–114.</li>",
    "<li>Chiaradia, M., Müntener, O. y Beate, B. (2011). Enriched basaltic andesites from mid-crustal fractional crystallization, recharge, and assimilation (Pilavo Volcano, Western Cordillera of Ecuador). <i>Journal of Petrology</i> 52(6), 1107–1141." + doi("10.1093/petrology/egr020") + "</li>",
    "<li>Cross, W., Iddings, J. P., Pirsson, L. V. y Washington, H. S. (1902). A quantitative chemico-mineralogical classification and nomenclature of igneous rocks. <i>Journal of Geology</i> 10, 555–690.</li>",
    "<li>Frost, B. R., Barnes, C. G., Collins, W. J., Arculus, R. J., Ellis, D. J. y Frost, C. D. (2001). A geochemical classification for granitic rocks. <i>Journal of Petrology</i> 42, 2033–2048." + doi("10.1093/petrology/42.11.2033") + "</li>",
    "<li>Irvine, T. N. y Baragar, W. R. A. (1971). A guide to the chemical classification of the common volcanic rocks. <i>Canadian Journal of Earth Sciences</i> 8, 523–548." + doi("10.1139/e71-055") + "</li>",
    "<li>Janoušek, V., Farrow, C. M. y Erban, V. (2006). Interpretation of whole-rock geochemical data in igneous geochemistry: introducing Geochemical Data Toolkit (GCDkit). <i>Journal of Petrology</i> 47, 1255–1259.</li>",
    "<li>Kuno, H. (1959). Origin of Cenozoic petrographic provinces of Japan and surrounding areas. <i>Bulletin Volcanologique</i> 20, 37–76.</li>",
    "<li>Le Bas, M. J. (1989). Nephelinitic and basanitic rocks. <i>Journal of Petrology</i> 30, 1299–1312.</li>",
    "<li>Le Bas, M. J. (2000). IUGS reclassification of the high-Mg and picritic volcanic rocks. <i>Journal of Petrology</i> 41, 1467–1470." + doi("10.1093/petrology/41.10.1467") + "</li>",
    "<li>Le Bas, M. J., Le Maitre, R. W., Streckeisen, A. y Zanettin, B. (1986). A chemical classification of volcanic rocks based on the total alkali-silica diagram. <i>Journal of Petrology</i> 27, 745–750." + doi("10.1093/petrology/27.3.745") + "</li>",
    "<li>Le Maitre, R. W. (1976). Some problems of the projection of chemical data into mineralogical classifications. <i>Contributions to Mineralogy and Petrology</i> 56, 181–189." + doi("10.1007/BF00399603") + "</li>",
    "<li>Le Maitre, R. W. (ed.) et al. (1989). <i>A Classification of Igneous Rocks and Glossary of Terms</i>. Blackwell, Oxford.</li>",
    "<li>Le Maitre, R. W. (ed.) et al. (2002). <i>Igneous Rocks: A Classification and Glossary of Terms</i>, 2.ª ed. Cambridge University Press." + doi("10.1017/CBO9780511535581") + "</li>",
    "<li>Maniar, P. D. y Piccoli, P. M. (1989). Tectonic discrimination of granitoids. <i>Geological Society of America Bulletin</i> 101, 635–643." + doi("10.1130/0016-7606(1989)101<0635:TDOG>2.3.CO;2") + "</li>",
    "<li>McDonough, W. F. y Sun, S.-s. (1995). The composition of the Earth. <i>Chemical Geology</i> 120, 223–253." + doi("10.1016/0009-2541(94)00140-4") + "</li>",
    "<li>Middlemost, E. A. K. (1989). Iron oxidation ratios, norms and the classification of volcanic rocks. <i>Chemical Geology</i> 77, 19–26." + doi("10.1016/0009-2541(89)90011-9") + "</li>",
    "<li>Miyashiro, A. (1974). Volcanic rock series in island arcs and active continental margins. <i>American Journal of Science</i> 274(4), 321–355." + doi("10.2475/ajs.274.4.321") + "</li>",
    "<li>Palme, H. y O'Neill, H. St. C. (2014). Cosmochemical estimates of mantle composition. <i>Treatise on Geochemistry</i>, 2.ª ed., vol. 3, 1–39." + doi("10.1016/B978-0-08-095975-7.00201-1") + "</li>",
    "<li>Peccerillo, A. y Taylor, S. R. (1976). Geochemistry of Eocene calc-alkaline volcanic rocks from the Kastamonu area, northern Turkey. <i>Contributions to Mineralogy and Petrology</i> 58, 63–81." + doi("10.1007/BF00384745") + "</li>",
    "<li>Poldervaart, A. y Parker, A. B. (1964). The crystallization index as a parameter of igneous differentiation in binary variation diagrams. <i>American Journal of Science</i> 262, 281–289.</li>",
    "<li>Rickwood, P. C. (1989). Boundary lines within petrologic diagrams which use oxides of major and minor elements. <i>Lithos</i> 22, 247–263." + doi("10.1016/0024-4937(89)90028-5") + "</li>",
    "<li>Shand, S. J. (1943). <i>Eruptive Rocks</i>, 2.ª ed. Wiley, Nueva York.</li>",
    "<li>Sun, S.-s. y McDonough, W. F. (1989). Chemical and isotopic systematics of oceanic basalts: implications for mantle composition and processes. <i>Geological Society, London, Special Publications</i> 42, 313–345." + doi("10.1144/GSL.SP.1989.042.01.19") + "</li>",
    "<li>Taylor, S. R. y McLennan, S. M. (1985). <i>The Continental Crust: its Composition and Evolution</i>. Blackwell, Oxford.</li>",
    "<li>Thornton, C. P. y Tuttle, O. F. (1960). Chemistry of igneous rocks. I. Differentiation index. <i>American Journal of Science</i> 258, 664–684.</li>",
    "<li>Verma, S. P., Torres-Alvarado, I. S. y Sotelo-Rodríguez, Z. T. (2002). SINCLAS: standard igneous norm and volcanic rock classification system. <i>Computers &amp; Geosciences</i> 28, 711–715.</li>",
    "<li>Verma, S. P., Torres-Alvarado, I. S. y Velasco-Tapia, F. (2003). A revised CIPW norm. <i>Schweizerische Mineralogische und Petrographische Mitteilungen</i> 83, 197–216.</li>",
    "<li>Williams, M. J., Schoneveld, L., Mao, Y., Klump, J., Gosses, J., Dalton, H., Bath, A. y Barnes, S. (2020). pyrolite: Python for geochemistry. <i>Journal of Open Source Software</i> 5(50), 2314.</li>",
    "</ol>",
    "<h3>Datos de terceros</h3>",
    "<p>Los 73 análisis del ejemplo y los de las pruebas vienen del archivo de prueba de SINCLAS que distribuye pyrolite (licencia MIT, © 2018 CSIRO); cada análisis cita su publicación original (Beier et al., 2008; Holm et al., 2006; Agostini et al., 2006; Marshall et al., 2009, entre otros). Las coordenadas y los valores de referencia son datos publicados.</p>"
  ].join("");

  function pintar(cont) {
    cont.insertAdjacentHTML("beforeend", HTML);
    if (typeof katex === "undefined") return;
    cont.querySelectorAll("[data-tex]").forEach(function (e) { try { katex.render(e.getAttribute("data-tex"), e, { displayMode: true, throwOnError: false }); } catch (x) { e.textContent = e.getAttribute("data-tex"); } });
    cont.querySelectorAll("[data-texi]").forEach(function (e) { try { katex.render(e.getAttribute("data-texi"), e, { throwOnError: false }); } catch (x) { e.textContent = e.getAttribute("data-texi"); } });
  }
  var API = { pintar: pintar, HTML: HTML };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.Metodologia = API;
})(this);
