# Convenciones propias de Letreros

Las reglas comunes están en
[core-ai](https://github.com/danielsalvador14/core-ai/tree/main/reglas) y se cargan desde el
submódulo `.core-ai`. Aquí solo va lo que es exclusivo de este proyecto.

## Seguridad

- El repositorio y la página son públicos: **nunca** se escriben en el código claves, llaves de Google
  ni precios reales. Toda variable `VITE_*` termina en el JavaScript publicado.
- La clave solo se valida en `apps-script/Codigo.gs`. La página no la guarda ni la compara.
- La parte web del script solo lee, y solo la primera pestaña y la carpeta elegida.
- Si la app necesita conectarse con otro sitio, se agrega a la política de `vite.config.ts`.

## Letreros

- Las dos caras son idénticas y la de arriba va girada 180°. El doblez siempre está a la mitad de la hoja.
- Una fila con errores se informa y no detiene a las demás.

## Antes de abrir el merge request

- [ ] Si se tocó el letrero o la hoja: se probaron el PNG y el PDF con medianos y pequeños, con
      nombres y precios largos.
- [ ] Si se tocó `Codigo.gs`: se probaron una clave errónea, el bloqueo y un pase vencido, y el merge
      request avisa que hay que volver a publicar el script.
- [ ] La exportación se probó en la versión de producción (`npm run build && npm run preview`): la
      política de seguridad no se aplica en `dev`.
