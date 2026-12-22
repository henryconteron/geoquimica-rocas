# Geoquímica de rocas

Herramienta web para clasificar rocas ígneas con su química. Pegas o subes tus análisis (CSV, TXT o Excel) y obtienes:

- **Nombre IUGS** de cada roca volcánica con el diagrama TAS (Le Bas et al., 1986; Le Maitre et al., 2002), sus subdivisiones (hawaiita, latita, basanita, traquidacita…), rocas ricas en Mg (picrita, komatiita, meimechita, boninita; Le Bas, 2000) y nombres de Le Bas (1989).
- **Series**: alcalina/subalcalina e Irvine y Baragar (1971) en TAS y AFM, K₂O–SiO₂ (Peccerillo y Taylor, 1976, o Le Maitre et al., 1989) y saturación en alúmina (Shand; Maniar y Piccoli, 1989).
- **Harker** de ocho óxidos, **Mg#**, A/CNK, A/NK, Fe*, MALI, índices de solidificación, diferenciación y cristalización.
- **Tierras raras y multielementos** normalizados a condrito (Boynton, 1984; Sun y McDonough, 1989; McDonough y Sun, 1995; Palme y O'Neill, 2014), manto primitivo o N-MORB, con Eu/Eu*, Ce/Ce* y razones normalizadas.
- **Norma CIPW** con las convenciones de SINCLAS (Verma et al., 2003) y varias formas de repartir el hierro (Le Maitre, 1976; razón fija; FeO medido).

Las figuras se exportan en SVG o PNG (4×) y los resultados en CSV. La pestaña **Metodología** tiene las ecuaciones, las reglas, la verificación y las referencias.

Página: https://henryconteron.github.io/geoquimica-rocas/

## Verificación

```
node tests/pruebas.js      # 16 652 pruebas, unos segundos
node tests/interfaz.js     # 23 pruebas en Chrome sin ventana (necesita: npm install puppeteer)
```

- Norma CIPW contra las 498 normas de SINCLAS (Verma et al., 2003): en las 476 coherentes, diferencia máxima 0.0034 % en peso por mineral. Contra pyrolite (479 análisis): 0.0011 %.
- Nombres TAS: 462 de 462 iguales a SINCLAS.
- Reparto de Fe de Le Maitre (1976), Mg#, índice de solidificación y déficit de sílice contra SINCLAS.
- Valores de normalización cotejados entre la tabla 1 de Sun y McDonough (1989), pyrolite y GCDkit.

Lo que no se pudo verificar está en la sección 9 de la metodología.

## Archivos

```
index.html             página
js/quimica.js          masas molares, unidades, hierro, índices
js/cipw.js             norma CIPW
js/clasificacion.js    TAS, nombres IUGS, límites de series
js/referencias.js      valores de normalización
js/analisis.js         procesamiento de cada muestra
js/lectura.js          lectura de texto y de .xlsx
js/graficos.js         figuras SVG
js/metodologia.js      pestaña de metodología
js/ejemplos.js         datos de ejemplo
js/app.js              interfaz
vendor/katex/          KaTeX (MIT)
tests/                 pruebas y datos de referencia
```

## Licencia y datos

Código bajo licencia [MIT](LICENSE). KaTeX bajo su licencia MIT (`vendor/katex/LICENSE`). Los análisis de ejemplo y las normas de referencia de `tests/` vienen del archivo de prueba de SINCLAS que distribuye [pyrolite](https://github.com/morganjwilliams/pyrolite) (licencia MIT, © 2018 CSIRO); cada análisis es de su publicación original.

Todo el cálculo se hace en el navegador; los datos no salen de tu equipo.

## Citar y cambios

Los datos para citar están en [CITATION.cff](CITATION.cff) (GitHub los muestra en «Cite this repository») y los cambios, en [CHANGELOG.md](CHANGELOG.md). Cada cambio corre las pruebas de cálculo y `node tests/pagina.mjs`, que abre la página en Chrome y recorre todas las pestañas (necesita Node 22, sin instalar nada más).
