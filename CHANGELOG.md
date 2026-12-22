# Cambios

Lo más reciente va primero. En negrita, lo que puede cambiar un resultado anterior.

## 2026-12-21

- **En tablas con coma decimal, un elemento escrito `1.200` se leía como 1,2 ppm.** Ahora se lee como 1200 y se avisa; igual con `1,200` si los decimales llevan punto. Si tus tablas tienen separador de miles, vuelve a cargarlas.
- Los óxidos bajo el límite de detección usan por defecto la mitad del límite, con aviso y opción de cambiarlo. **Muestras que antes quedaban sin clasificar ahora se clasifican.**
- Más formas de escribir encabezados: `SiO2 %`, `wt.%`, `ΣFe2O3`, `TFe2O3` y fila de unidades.
- Tablas accesibles por teclado.
- Política de seguridad de contenido en la página y pruebas automáticas en cada cambio.
