# Letreros

Generador de letreros de precios para imprimir.

[Abrir la aplicación](https://danielsalvador14.github.io/letreros/)

Lee los productos de una carpeta de Google Drive, con una hoja de cálculo y fotos, y genera letreros dobles: se imprimen en
hoja carta u oficio, se doblan a la mitad y muestran lo mismo por ambos lados.

## Uso

1. Pega el enlace de tu carpeta o crea un catálogo nuevo. También puedes abrir el de ejemplo.
2. Abre un producto para verlo como queda en la tienda y descargarlo en **PNG**, o marca varios y descarga
   el **PDF** con todas las hojas.
   Al elegir una **ubicación**, el PDF lleva solo sus letreros; con todas, sale una copia por ubicación.
3. Imprime al **100 %**, sin ajustar a la página. Corta los pequeños por la línea central y dobla por la
   horizontal.

| Tipo | Por hoja | Cada cara en carta (21.6 × 27.9 cm) | Cada cara en oficio (21.6 × 34 cm) |
|---|---|---|---|
| Mediano | 1 | 21.6 × 14 cm | 21.6 × 17 cm |
| Pequeño | 2 | 10.8 × 14 cm | 10.8 × 17 cm |

El tamaño de hoja, la separación entre los pequeños y el margen se eligen en **Papel**. La separación y el
margen reducen los letreros; el doblez queda siempre a la mitad de la hoja.

Cada letrero lleva nombre, descripción, precio con su cantidad, hasta dos precios más, foto de fondo y
logo. En cada cara, el texto va en la mitad superior; la inferior se mete en el producto y solo lleva el
logo. En **Letrero** se eligen las fuentes y cómo se escribe cada porción: «250 g», «1/4 kg» o «cuarto». Los precios se cambian en la hoja de cálculo; en la app basta con pulsar **Actualizar**.

La carpeta y la configuración de Google se explican en
[docs/conexion-google.md](docs/conexion-google.md). El repositorio no contiene enlaces ni precios.

## Desarrollo

```bash
git clone --recurse-submodules https://github.com/danielsalvador14/letreros.git
npm install
npm run dev      # http://localhost:5173
npm run build    # chequeo de tipos + versión de producción en dist/
```

Cada cambio integrado a `main` se publica solo en GitHub Pages.

## Estructura

```
.core-ai/                  reglas compartidas (submódulo)
docs/conexion-google.md    carpeta de Drive, configuración y notas de seguridad
docs/conventions.md        reglas propias del proyecto
src/
  App.tsx                  pantalla inicial o catálogo
  components/              panel, vista previa, letrero y controles reutilizables (ui.tsx)
  lib/                     conexión, lectura del catálogo, medidas y exportación
```

Para contribuir, sigue las reglas de `.core-ai/reglas/` y [docs/conventions.md](docs/conventions.md).
