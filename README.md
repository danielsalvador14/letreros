# Letreros

Generador de letreros de precios para imprimir.

[Abrir la aplicación](https://danielsalvador14.github.io/letreros/)

Lee los productos de una hoja de cálculo privada de Google y genera letreros dobles: se imprimen en
hoja carta, se doblan a la mitad y muestran lo mismo por ambos lados.

## Uso

1. Escribe la clave. Sin ella puedes abrir el catálogo de ejemplo.
2. Elige un producto y descárgalo en **PNG**, o marca varios y descarga el **PDF** con todas las hojas.
3. Imprime al **100 %**, sin ajustar a la página. Corta los pequeños por la línea central y dobla por la
   horizontal.

| Tipo | Por hoja carta | Cada cara ya doblada |
|---|---|---|
| Mediano | 1 | 21.6 × 14 cm |
| Pequeño | 2 | 10.8 × 14 cm |

Cada letrero lleva nombre, descripción, precio con su cantidad, hasta dos precios más, foto de fondo y
logo. Los precios se cambian en la hoja de cálculo; en la app basta con pulsar **Actualizar**.

Para conectar tu hoja, sigue [docs/conexion-google.md](docs/conexion-google.md). El repositorio no
contiene claves ni precios.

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
apps-script/               script que se instala en la hoja de cálculo
docs/conexion-google.md    cómo conectar la hoja y notas de seguridad
docs/conventions.md        reglas propias del proyecto
src/
  App.tsx                  clave o catálogo
  components/              panel, vista previa, letrero y controles reutilizables (ui.tsx)
  lib/                     conexión, lectura del catálogo, medidas y exportación
```

Para contribuir, sigue las reglas de `.core-ai/reglas/` y [docs/conventions.md](docs/conventions.md).
