# Cambios

Lo más reciente va primero. En negrita, lo que puede cambiar un resultado anterior.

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
