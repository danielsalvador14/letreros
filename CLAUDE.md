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

La conexión con Google y su seguridad están en **[docs/conexion-google.md](docs/conexion-google.md)**:
léelo antes de tocar `lib/google.ts`, `lib/source.ts` o `lib/createCatalog.ts`.

```
App.tsx  ── guarda las carpetas conocidas (localStorage) y, según haya una abierta:
  ├─ Login.tsx      abre una carpeta por su enlace o el catálogo de ejemplo
  │    └─ CreateCatalog  inicia sesión con Google y crea la carpeta
  └─ Workspace.tsx  estado: catálogo, settings, selección y exportación
       ├─ ControlPanel.tsx  secciones Productos, Letrero y Papel, y descargas
       │    └─ SignList       lista con casillas
       ├─ PanelResizer.tsx  (divisor; no se monta en celular)
       ├─ Gallery.tsx       ventana con una sola cara y la descarga en PNG
       └─ Preview.tsx       vista de impresión, hoja por hoja (Scaled ajusta el tamaño a la pantalla)
            └─ Sheet → Piece (dos caras) → SignFace → FitBox (reduce el texto para que quepa) → PriceTag
```

- **Datos**: `lib/google.ts` (peticiones e inicio de sesión) → `lib/source.ts` (lee la carpeta) →
  `lib/catalog.ts` (filas a letreros, con avisos; `printList` decide las copias por ubicación). `lib/createCatalog.ts` arma
  una carpeta nueva y `lib/demo.ts` es el catálogo de ejemplo.
- **Cantidades**: `lib/units.ts` reconoce la porción («1/4 kg») y pone el texto elegido en los ajustes.
- **Fotos**: `lib/photos.ts` las carga de 4 en 4 y las reduce a JPEG.
- **Medidas**: `lib/dimensions.ts`; dependen del papel, el margen y la separación de los ajustes; `layoutSheets` reparte los letreros en hojas.
- **Exportación**: `Workspace` monta los letreros en `.export-area` solo mientras exporta;
  `lib/exportPng.ts` y `lib/exportPdf.ts` los capturan y `lib/pdf.ts` arma el archivo.
- **Logo**: `src/assets/logo.svg`; `lib/logo.ts` lo pinta del color del texto.

### Recetas

- **Nueva columna**: `PRODUCTS`, `SIGNS` y sus fórmulas en `createCatalog.ts` → `Sign` en `types.ts` → `parseCatalog` → `demo.ts` →
  tabla de `docs/conexion-google.md`.
- **Nueva porción**: `PACKS` en `createCatalog.ts` → `Pack` en `types.ts` → `PACK_INFO` en `units.ts` → `DEFAULT_SETTINGS`.
- **Nuevo ajuste**: tipo en `types.ts` → valor en `DEFAULT_SETTINGS` → validación en
  `normalizeSettings` → control en `ControlPanel` → uso en `Sheet` o `SignFace`.
- **Nueva fuente**: importarla en `main.tsx` desde Fontsource → `FontId` en `types.ts` → `FONTS` en `fonts.ts`. `loadFonts`
  la espera antes de dibujar: si no, se mide mal el texto. `PriceTag` alinea el precio con las medidas de cada fuente.
