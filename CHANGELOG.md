# Cambios

Lo más reciente va primero. En negrita, lo que puede cambiar un resultado anterior.

## Sin publicar

- Comprobado con 13 lavas ecuatorianas publicadas (volcán Pilavo; Chiaradia et al., 2011) y con pyrolite en 20 000 composiciones al azar. El cálculo no cambia. Cómo se calcula dice en qué bordes otro programa puede dar otro nombre, y por qué la serie depende del diagrama.

## 2026-12-29

- La página abre sin conexión después de la primera visita y se puede instalar en el celular o en el computador.
- Las celdas que no son números, como `55*`, se avisan con su óxido y su muestra. Antes la muestra quedaba sin clasificar sin decir por qué.
- **Una concentración negativa no se usa y se avisa**, salvo en la pérdida por ignición. Si tu laboratorio escribe `-0.01` para lo que está bajo el límite de detección, ponlo como `<0.01`.
- **La suma del análisis no cuenta dos veces el agua y el CO₂ cuando hay pérdida por ignición.** Cambian la columna Suma y los avisos de suma y de volátiles; la norma y los nombres no.
- **El Excel se lee por la primera hoja visible del libro.** Antes, por la que se creó primero.
- Se avisa si hay dos columnas con datos del mismo óxido.
- Una roca agregada con campos respeta la coma decimal de tu tabla y encuentra sus columnas aunque lleven la unidad en el encabezado.
- Los nombres que empiezan como una fórmula se guardan como texto en el CSV.
- La fracción de hierro férrico solo acepta de 0 a 1.
- Una dirección dañada ya no impide abrir la página.
- Un número escrito a medias en una ficha, como `1 2` o `0x10`, se rechaza en vez de leerse como otro.

## 2026-12-25

- Inicio con cinco fichas (las rocas, el nombre, la serie, las trazas y los minerales), cada una con un dibujo que sale de los datos. Las secciones completas siguen el mismo orden y color.
- Informe con lo que haya, incluso una sola roca, en PDF o texto.
- Una roca se puede agregar óxido por óxido, y «Lo que se leyó» muestra la tabla tal como la entendió la página.
- La página abre vacía. Los análisis publicados se abren aparte y quedan marcados como ejemplo.
- El cálculo no cambia. Los datos guardados siguen abriendo.

## 2026-12-21

- **En tablas con coma decimal, un elemento escrito `1.200` se leía como 1,2 ppm.** Ahora se lee como 1200 y se avisa; igual con `1,200` si los decimales llevan punto. Si tus tablas tienen separador de miles, vuelve a cargarlas.
- Los óxidos bajo el límite de detección usan por defecto la mitad del límite, con aviso y opción de cambiarlo. **Muestras que antes quedaban sin clasificar ahora se clasifican.**
- Más formas de escribir encabezados: `SiO2 %`, `wt.%`, `ΣFe2O3`, `TFe2O3` y fila de unidades.
- Tablas accesibles por teclado.
- Política de seguridad de contenido en la página y pruebas automáticas en cada cambio.
