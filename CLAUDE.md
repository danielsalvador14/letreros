# CLAUDE.md

Letreros: Generador de letreros de precios para imprimir. Ver `README.md` para uso y estructura.

## Reglas compartidas (obligatorias)

@.core-ai/reglas/base.md
@.core-ai/reglas/react-vite.md
@docs/conventions.md

Vienen del submódulo `.core-ai`. **Si `.core-ai/` está vacío, las reglas no se cargaron**:
antes de cualquier otra cosa ejecuta `git submodule update --init` y lee
`.core-ai/reglas/base.md` y `.core-ai/reglas/react-vite.md`. Las reglas comunes no se
editan aquí, sino en el repositorio `core-ai`.

## Mapa del código

**Si un cambio altera este mapa, actualízalo en el mismo merge request.**

Lee antes de tocar:

- **[docs/conexion-google.md](docs/conexion-google.md)**: `lib/google.ts`, `lib/source.ts` o `lib/createCatalog.ts`.
- **[docs/arquitectura.md](docs/arquitectura.md)**: el letrero, la hoja, las fuentes, las fotos, el estado de `Workspace` o la
  exportación. Explica el flujo de datos y los detalles que se rompen con facilidad («Qué cuidar»).

La lista archivo por archivo está en la sección «Estructura» del `README.md`.

```
App.tsx  ── guarda las carpetas conocidas (localStorage) y, según haya una abierta:
  ├─ Login.tsx      abre una carpeta por su enlace o el catálogo de ejemplo
  │    └─ CreateCatalog  inicia sesión con Google y crea la carpeta
  └─ Workspace.tsx  estado: catálogo, settings, selección y exportación
       ├─ ControlPanel.tsx  pestañas y descarga del PDF
       │    ├─ ProductsSection  buscador, filtros, avisos y SignList (lista con casillas)
       │    ├─ SignSection      orientación, sombra del texto, logo, fuentes y cantidades
       │    └─ PaperSection     hoja, mica, separación, calidad y guías
       ├─ PanelResizer.tsx  (divisor; no se monta en celular)
       ├─ Gallery.tsx       ventana con una sola cara y la descarga en PNG
       ├─ DownloadDialog    antes de descargar: copias de los grandes y espacio libre en la última mica
       └─ Preview.tsx       hojas para imprimir o micas (Scaled ajusta el tamaño a la pantalla)
            ├─ Pouch → SignFace  letreros ya doblados en la mica; no se exporta
            └─ Sheet → Piece (dos caras; el grande, una) → SignFace → FitBox (reduce el texto para que quepa) → PriceTag
```

### Dónde está cada cosa

Rutas dentro de `src/`; los nombres sin extensión son componentes.

| Si el cambio es sobre… | Empieza en |
|---|---|
| Pantalla inicial, carpetas recientes | `Login`; se guardan en `App` |
| Crear catálogo: ventana / hoja, fórmulas y colores | `CreateCatalog` / `lib/createCatalog.ts` |
| Enlace de la carpeta, pestañas y archivos que se leen | `lib/source.ts` |
| Mensajes de error de Google | `GoogleError` en `lib/google.ts` |
| Columnas, validación y avisos de filas | `parseCatalog` en `lib/catalog.ts` |
| Copias y orden por ubicación | `printList` en `lib/catalog.ts` |
| Orden de las hojas y letreros por hoja | `layoutSheets` y `PER_SHEET` en `lib/dimensions.ts` |
| Tamaño del letrero según la mica | `faceSize` en `lib/dimensions.ts` |
| Reparto en micas y aviso de espacio libre | `layoutPouches` y `freeSpace` en `lib/dimensions.ts`; `DownloadDialog` |
| Orientación y copias de los grandes | `isTurned` en `lib/dimensions.ts` y `Sheet` / `DownloadDialog` y `copiesOf` en `lib/exportPdf.ts` |
| Buscador, filtros, marcar y desmarcar | `ProductsSection` |
| Renglón de la lista | `SignList` |
| Ajustes de orientación, sombra del texto, logo, fuentes y cantidades | `SignSection` |
| Ajustes de hoja, mica, separación, calidad y guías | `PaperSection` |
| Aspecto de los controles (listas, deslizadores, ↺) | `ui` |
| Tamaños y posición de los textos, foto y logo; velo sin foto | `SignFace` (`STYLES`; `VEILS`, `LARGE_VEILS`) |
| Sombra o mancha detrás del texto | `lib/shade.ts` (intensidades) y `Shade` |
| Signo $, centavos y cantidad | `PriceTag` |
| Texto que no cabe o se encoge de más | `FitBox` y su `fitKey` en `SignFace` |
| Formato de los números | `formatPrice` (lista) y `splitPrice` (letrero) en `lib/catalog.ts` |
| Texto de las porciones («1/4 kg», «cuarto») | `PACK_INFO` en `lib/units.ts` |
| Cara girada, líneas de doblez y corte | `Sheet` |
| Tamaños de papel, límites de la mica y la separación | `lib/dimensions.ts` |
| Vista previa / mica / letrero en grande | `Preview` / `Pouch` / `Gallery` |
| Descargas, nombre del archivo y mensajes | `onPdf`, `onPng` y `runExport` en `Workspace` |
| Calidad o peso del archivo | `lib/capture.ts`, `lib/exportPdf.ts`, `lib/exportPng.ts`, `lib/photos.ts` |
| Fotos: carga, botón de actualizar una / copia en el navegador | `lib/photos.ts` / `lib/photoCache.ts` |
| Logo | `assets/logo.svg`; `lib/logo.ts` lo pinta del color del texto |
| Catálogo de ejemplo | `lib/demo.ts` |
| Diseño en celular | `Workspace` (`isDesktop`) y clases `md:` |
| Sitios permitidos (política de seguridad) | `vite.config.ts` |

### Recetas

- **Nueva columna**: `PRODUCTS`, `SIGNS` y sus fórmulas en `createCatalog.ts` → `Sign` en `types.ts` → `parseCatalog` → `demo.ts` →
  tabla de `docs/conexion-google.md`.
- **Nueva porción**: columna en `PRODUCTS`, `PACKS` y su formato de dinero en `createCatalog.ts` → `Pack` en `types.ts` →
  `PACK_INFO` en `units.ts` → `DEFAULT_SETTINGS`.
- **Nuevo ajuste**: tipo en `types.ts` → valor en `DEFAULT_SETTINGS` → validación en
  `normalizeSettings` → control en `SignSection` o `PaperSection` → uso en `Sheet` o `SignFace` (y en `fitKey` si cambia el tamaño del texto).
- **Nuevo tamaño de hoja**: `PaperId` en `types.ts` → `PAPERS` y `PAPER_IDS` en `dimensions.ts` (el selector se habilita con dos o más) → tablas del `README.md`.
- **Nuevo tipo de letrero**: `SignSize` en `types.ts` → `SIZE_LABELS`, `PER_SHEET`, `layoutSheets`, `layoutPouches` y `freeSpace` en `dimensions.ts` → `STYLES` en
  `SignFace` → `SIZES` en `catalog.ts` → lista de `tipo` en `createCatalog.ts` → filtro en `ProductsSection` → cortes en `Sheet`.
- **Nueva sección del panel**: su componente → `SECTIONS` y su línea en `ControlPanel`.
- **Nueva fuente**: importarla en `main.tsx` desde Fontsource → `FontId` en `types.ts` → `FONTS` en `fonts.ts`. `loadFonts`
  la espera antes de dibujar: si no, se mide mal el texto. `PriceTag` alinea el precio con las medidas de cada fuente.
