# Convenciones propias de Letreros

Las reglas comunes están en
[core-ai](https://github.com/danielsalvador14/core-ai/tree/main/reglas) y se cargan desde el
submódulo `.core-ai`. Aquí solo va lo que es exclusivo de este proyecto.

## Seguridad

- El repositorio y la página son públicos: **nunca** se escriben en el código enlaces de carpetas,
  secretos de Google ni precios reales. Toda variable `VITE_*` termina en el JavaScript publicado.
- Para leer se usa la llave de API; el permiso de escritura solo se pide al crear un catálogo, con el
  alcance `drive.file`, y no se guarda.
- La app nunca comparte una carpeta con permiso de edición.
- Si la app necesita conectarse con otro sitio, se agrega a la política de `vite.config.ts`.

## Letreros

- Las dos caras son idénticas y la de arriba va girada 180°. El doblez siempre está a la mitad de la hoja.
- El grande es la excepción: una sola cara por hoja, sin doblez y con el texto a toda la altura.
- En cada cara, el texto va en la mitad superior. La inferior queda metida en el producto y solo lleva el logo.
- Una fila con errores se informa y no detiene a las demás.

## Antes de abrir el merge request

- [ ] Si se tocó el letrero o la hoja: se probaron el PNG y el PDF con grandes, medianos y pequeños, con
      nombres y precios largos.
- [ ] Si se tocó la conexión: se probaron un enlace que no es de carpeta, una carpeta sin compartir, y
      crear un catálogo y abrirlo.
- [ ] Si se tocaron las fotos: se probó abrir dos veces, **Actualizar** y el botón de un solo producto.
- [ ] La exportación se probó en la versión de producción (`npm run build && npm run preview`): la
      política de seguridad no se aplica en `dev`.
