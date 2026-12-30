# Arquitectura

Cómo funciona la app por dentro y qué cuidar al cambiarla. Para saber **qué archivo tocar**, usa el mapa
de [CLAUDE.md](../CLAUDE.md); la conexión con Google está en [conexion-google.md](conexion-google.md).

No hay servidor: todo corre en el navegador, que lee la carpeta de Drive directamente.

## De la hoja de cálculo al papel

```
Drive ─ source.ts ─ parseCatalog ─ labelUnits ─ printList ─ layoutSheets ─ Sheet ─ exportPdf / exportPng
        filas       Sign[] y       texto de     copias por  Sign[][]:      vista    archivo
        y fotos     avisos         cantidades   ubicación   una por hoja   previa
```

1. **Lectura** (`lib/source.ts`): `Source` es la interfaz común de una carpeta (`openFolder`) y del ejemplo
   (`demoSource`). El resto de la app no sabe de cuál se trata, salvo por el aviso de `demo`.
2. **Letreros** (`parseCatalog` en `lib/catalog.ts`): cada fila se vuelve un `Sign` o un aviso (`RowIssue`).
   Solo la falta de una columna obligatoria detiene todo.
3. **Cantidades** (`labelUnits` en `lib/units.ts`): cambia «1/4 kg» por el texto elegido. Va después de leer,
   así que cambiar ese ajuste no vuelve a pedir la hoja.
4. **Qué se imprime** (`selected` en `Workspace`): quita los desmarcados; `printList` filtra por ubicación o repite los
   que van en varias.
5. **Hojas** (`layoutSheets` en `lib/dimensions.ts`): no mezcla tipos; primero grandes, luego medianos y pequeños.
   `layoutPouches` da una mica a cada grande y junta de dos en dos las demás hojas: una hoja doblada es un renglón. Solo la última puede quedar incompleta.
6. **Dibujo** (`Sheet` → `Piece` → `SignFace`): a tamaño real, en cm de CSS. `Scaled` solo lo reduce en pantalla.
7. **Archivo**: `Workspace.runExport` monta los nodos en `.export-area`, los captura y los desmonta.

Las fotos van aparte: `usePhotos` (`lib/photos.ts`) las carga de 4 en 4. Primero busca la copia guardada
(`lib/photoCache.ts`); si no hay, la baja, la reduce a JPEG y la guarda. Con «Actualizar» (`check`) también baja las que
cambiaron según `photoVersions`, y `refresh` baja una sola. La versión une el id del archivo y su fecha: así se nota
también si subieron otro con el mismo nombre.

## Dónde vive el estado

| Estado | Lugar | Se guarda en `localStorage` |
|---|---|---|
| Carpetas conocidas y la que está abierta | `App` | `letreros:carpetas` |
| Ajustes (`Settings`) | `Workspace` (`chosen`) | `letreros:v1` |
| Fotos | `usePhotos` | En Cache Storage: `letreros:fotos:<id de la carpeta>` |
| Ancho del panel | `Workspace` | `letreros:panelWidth` |
| Catálogo, filtro, desmarcados, hoja actual, vista, sección abierta del panel, galería y avance | `Workspace` | No |
| Permiso de Google para crear | Solo en memoria, al crear | No |

En `Workspace` hay dos versiones de los ajustes: `chosen` es lo elegido y va al panel; `settings` lleva las
fuentes **ya cargadas** y va a los letreros. `loaded` es el catálogo como llegó y `catalog`, con las cantidades
cambiadas.

## Letrero y hoja

| Medida | Dónde |
|---|---|
| Tamaños de hoja, y límites de la separación y la mica | `PAPERS`, `MAX_SEPARATION`, `MIN_POUCH` y `MAX_POUCH` en `lib/dimensions.ts` |
| Letreros por hoja y hojas por mica | `PER_SHEET` y `SHEETS_PER_POUCH` en `lib/dimensions.ts` |
| Orilla de cada cara sin texto | `SAFE_MARGIN` en `lib/dimensions.ts` |
| Tamaño de letra, precios y logo por tipo | `STYLES` en `components/SignFace.tsx`; medidas para carta, crecen con el alto de la cara |
| Opacidad y tamaño de la sombra del texto y de la mancha | `LEVELS` y `textShade` en `lib/shade.ts`; `Patch` en `components/Shade.tsx` |
| Velo de los letreros sin foto | `VEILS` y `LARGE_VEILS` en `components/SignFace.tsx` |
| Proporción del signo $ y los centavos | `SIGN` y `CENTS` en `components/PriceTag.tsx` |
| Líneas de doblez y corte | `GUIDE` en `components/Sheet.tsx` |

El tamaño del letrero sale de la mica, no de la hoja: `faceSize` reparte lo que deja libre la separación, sin pasar
de lo que cabe en la hoja. `Sheet` centra las piezas y reparte el sobrante; la vista `Pouch` nunca se exporta.

El grande no se dobla: `pieceSize` es una sola cara. Horizontal, `Sheet` lo gira 90° para que todas las páginas del PDF sean
verticales; el PNG y la galería lo muestran al derecho. Sus dos copias se repiten en `exportSheetsPdf` sin capturar otra vez.

`FitBox` mide su contenido y baja `--fit` hasta que cabe. Funciona solo si los tamaños de adentro se multiplican
por esa variable, y solo vuelve a medir cuando cambia `fitKey`.

## Qué cuidar

- **Sombra del texto**: con foto no hay velo; solo se sombrea el texto. `ShadedText` dibuja la sombra en una copia por debajo de
  todas las letras: si va en el mismo texto, la de los centavos mancha el precio. Todo texto nuevo del letrero debe usarlo.
- **`fitKey`**: todo dato que cambie el ancho o el alto del texto debe estar en la clave de su `FitBox`. Si falta,
  el texto se sale o queda chico hasta recargar.
- **Fuentes antes de medir**: `main.tsx` espera las iniciales y `Workspace`, las recién elegidas. `fontMetrics`
  guarda lo que mide: si se llama antes de tiempo, el precio queda mal alineado.
- **`id` del letrero**: sale del nombre, la descripción, el tipo y la cantidad. De él dependen los desmarcados y la
  galería al actualizar.
- **Columnas de precio**: `readRows` lee como número solo las que empiezan con `precio`; las demás llegan como texto.
- **Rango de la hoja**: se leen las columnas A a Z y 1002 filas (`readValues`), y se usan 1000 (`LIMITS`).
- **Hojas ya creadas**: `createCatalog.ts` solo afecta a los catálogos nuevos. `parseCatalog` debe seguir aceptando
  hojas sin las columnas que se agreguen después.
- **Doble captura**: `capture.ts` captura dos veces porque `html-to-image` a veces omite fotos o
  fuentes en la primera. No es código de sobra.
- **Memoria**: el PDF captura una hoja a la vez y libera cada lienzo. A 720 DPI, hacerlo en paralelo la agota.
- **Política de seguridad**: `vite.config.ts` bloquea otros sitios y solo actúa en la versión de producción. Lo que
  funciona en `dev` puede fallar publicado.
- **Ajustes guardados**: `normalizeSettings` completa lo que falte. Un ajuste sin validar ahí se pierde al recargar.
