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
léelo antes de tocar `apps-script/` o `lib/source.ts`.

```
App.tsx  ── según haya sesión:
  ├─ Login.tsx      pide la clave o abre el catálogo de ejemplo
  └─ Workspace.tsx  estado: catálogo, settings, selección y exportación
       ├─ ControlPanel.tsx  buscador, filtro, avisos de la hoja, ajustes y descargas
       │    └─ SignList       lista con casillas
       ├─ PanelResizer.tsx  (divisor; no se monta en celular)
       └─ Preview.tsx       escala la hoja o el letrero a la pantalla
            └─ Sheet → Piece (dos caras) → SignFace → FitBox (reduce el texto para que quepa)
```

- **Datos**: `apps-script/Codigo.gs` (en Google) → `lib/source.ts` (clave, pase y peticiones) →
  `lib/catalog.ts` (filas a letreros, con avisos). `lib/demo.ts` es el catálogo de ejemplo.
- **Fotos**: `lib/photos.ts` las carga de 4 en 4 y las reduce a JPEG.
- **Medidas**: `lib/dimensions.ts`; `layoutSheets` reparte los letreros en hojas.
- **Exportación**: `Workspace` monta los letreros en `.export-area` solo mientras exporta;
  `lib/exportPng.ts` y `lib/exportPdf.ts` los capturan y `lib/pdf.ts` arma el archivo.
- **Logo**: `src/assets/logo.svg`; `lib/logo.ts` lo pinta del color del texto.

### Recetas

- **Nueva columna**: `ENCABEZADOS` en `Codigo.gs` → `Sign` en `types.ts` → `parseCatalog` → `demo.ts` →
  tabla de `docs/conexion-google.md`.
- **Nuevo ajuste**: tipo en `types.ts` → valor en `DEFAULT_SETTINGS` → validación en
  `normalizeSettings` → control en `ControlPanel` → uso en `Sheet` o `SignFace`.
- **Nueva fuente**: importarla en `main.tsx` desde Fontsource y agregarla a la espera de fuentes; si no,
  no sale en el PDF ni se mide bien el texto.
