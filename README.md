<div align="center">

<a href="https://danielsalvador14.github.io/letreros/"><img src="docs/media/portada.webp" alt="Letreros: letreros de precios de dos caras, listos para imprimir y doblar" width="100%"></a>

<p>
  <a href="https://react.dev"><img alt="React 19" src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB"></a>
  <a href="https://www.typescriptlang.org"><img alt="TypeScript 7" src="https://img.shields.io/badge/TypeScript-7-3178C6?style=for-the-badge&logo=typescript&logoColor=white"></a>
  <a href="https://vite.dev"><img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white"></a>
  <a href="https://tailwindcss.com"><img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind%20CSS-4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8"></a>
  <a href="docs/conexion-google.md"><img alt="Google Drive" src="https://img.shields.io/badge/Google%20Drive-4285F4?style=for-the-badge&logo=googledrive&logoColor=white"></a>
  <a href="https://lucide.dev"><img alt="Lucide" src="https://img.shields.io/badge/Lucide-F56565?style=for-the-badge&logo=lucide&logoColor=white"></a>
  <a href="https://fontsource.org"><img alt="Fontsource" src="https://img.shields.io/badge/Fontsource-1F2937?style=for-the-badge&logo=googlefonts&logoColor=white"></a>
  <a href="https://danielsalvador14.github.io/letreros/"><img alt="GitHub Pages" src="https://img.shields.io/badge/GitHub%20Pages-222222?style=for-the-badge&logo=githubpages&logoColor=white"></a>
</p>

[![Publicación](https://github.com/danielsalvador14/letreros/actions/workflows/deploy.yml/badge.svg)](https://github.com/danielsalvador14/letreros/actions/workflows/deploy.yml)

### [Abrir la aplicación →](https://danielsalvador14.github.io/letreros/)

Los precios viven en tu Google Drive. Para probarla no necesitas cuenta: abre el catálogo de ejemplo.

</div>

## Así funciona

Escribe tus productos en una hoja de cálculo de Google y pega el enlace de la carpeta. La app arma un
letrero por fila y los acomoda en hojas listas para imprimir.

<img src="docs/media/demo.gif" alt="Se recorren las hojas del catálogo de ejemplo, se abre un producto y se pasa a los siguientes en la galería" width="100%">

## Lo que puedes hacer

<table>
<tr>
<td width="50%" valign="top">

### El letrero a tu gusto

Ocho fuentes, sombra oscura o clara detrás del texto, sin alterar los colores de la foto, y la cantidad como la dicen tus clientes: «250 g», «1/4 kg» o «cuarto».

<img src="docs/media/letrero.gif" alt="Se cambian el tono detrás del texto, las fuentes del título y del precio, y el texto de la cantidad">

</td>
<td width="50%" valign="top">

### Una copia por ubicación

Si un producto va en varios lugares de la tienda, sale una copia para cada uno. También puedes imprimir solo una ubicación.

<img src="docs/media/ubicaciones.gif" alt="Al elegir una ubicación, la lista y las hojas muestran solo sus letreros">

</td>
</tr>
<tr>
<td width="50%" valign="top">

### Listos para enmicar

Ve cómo caben los letreros ya doblados en la mica y ajusta la separación para recortarlos. La app avisa si queda espacio sin usar.

<img src="docs/media/enmicado.webp" alt="Vista previa de una mica con un letrero mediano y dos pequeños, y las líneas por donde se corta">

</td>
<td width="50%" valign="top">

### Precios siempre al día

Cambia un precio en la hoja de cálculo y pulsa **Actualizar**. Si una fila tiene un error, la app te dice cuál es y sigue con las demás.

La hoja que crea la app calcula sola los precios de 250, 125, 100 y 50 g a partir del kilo, y marca en rojo los que escribas a mano por debajo de lo proporcional.

</td>
</tr>
</table>

## Uso

1. **Abre un catálogo.** Pega el enlace de tu carpeta de Drive, crea una nueva o entra al de ejemplo.
2. **Elige qué imprimir.** Marca los productos y, si quieres, una ubicación. Al abrir un producto lo ves como
   queda en la tienda.
3. **Descarga.** El **PDF** lleva todas las hojas; el **PNG**, un solo letrero.
4. **Imprime al 100 %**, sin ajustar a la página. Después corta por las guías y dobla:

<img src="docs/media/doblar.webp" alt="Primero se cortan los letreros pequeños por la línea vertical, después se dobla por la línea horizontal y el letrero se lee por los dos lados" width="100%">

La mitad inferior de cada cara queda metida en el producto; por eso el texto va arriba y abajo solo está el logo. El **grande** no se dobla: se ve completo y lleva dos hojas iguales, espalda con espalda.

5. **Enmica y recorta.** Acomoda los letreros como en la vista **Enmicado** y corta la mica a la mitad de cada separación.

Cómo llenar la hoja de cálculo y conectar Google: [docs/conexion-google.md](docs/conexion-google.md).

## Especificaciones

| Tipo | Por hoja | Por mica | Cada cara, con los ajustes iniciales |
|---|---|---|---|
| **Grande** | 1, sin doblez | 1 | 21.5 × 27.9 cm, vertical u horizontal |
| **Mediano** | 1 | 2 | 21.5 × 13.6 cm |
| **Pequeño** | 2 | 4 | 10.4 × 13.6 cm |

| Tema | Detalle |
|---|---|
| **Hoja** | Carta 21.6 × 27.9 cm |
| **Mica** | 22.9 × 29.3 cm (predeterminado); se puede cambiar |
| **Separación** | De 0 a 2 cm en la orilla de la mica y entre letreros (predeterminado 0.7). Reduce los letreros; el doblez sigue a la mitad de la hoja |
| **Letrero** | Nombre, descripción, hasta 3 precios con su cantidad, foto de fondo y logo |
| **Catálogo** | Hasta 1000 filas y 3 ubicaciones por producto |
| **Fotos** | JPG, PNG o WebP de hasta 25 MB |
| **Exportación** | PDF y PNG a 360 o 720 DPI. Carta a 360 DPI: 3060 × 3960 px |
| **Guardado** | Los ajustes, los enlaces de tus carpetas y una copia de las fotos se guardan solo en tu navegador |

> [!IMPORTANT]
> Quien tenga el enlace de la carpeta puede verla completa. No guardes ahí costos, proveedores ni datos
> privados. Más en [Seguridad](docs/conexion-google.md#seguridad).

<details>
<summary><b>Todas las funciones en detalle</b></summary>

<br>

- **Catálogos**: la app recuerda las carpetas que abriste y vuelve a la última. El bote de basura la olvida en ese navegador, con sus fotos guardadas, sin borrar nada en Drive.
- **Crear un catálogo**: arma en tu Drive la carpeta con la hoja de cálculo, sus listas y fórmulas, y la subcarpeta de fotos. La app solo puede tocar los archivos que ella misma crea.
- **Lista de productos**: se busca por nombre o descripción, sin importar los acentos, y se filtra por tipo y ubicación. Un producto nuevo entra al PDF sin tener que marcarlo.
- **Filtros y PDF**: la ubicación decide qué se imprime. La búsqueda y el tipo solo cambian lo que ves en la lista.
- **Copias**: con todas las ubicaciones, el PDF sigue el orden de la pestaña «Ubicaciones» y deja al final los productos que no tienen. Primero salen los grandes, luego los medianos y al final los pequeños.
- **Grandes**: al descargar el PDF eliges si trae dos hojas de cada uno o una, para duplicarla al imprimir. La orientación es la misma para todos.
- **Enmicado**: cada grande ocupa una mica; las demás llevan los letreros de dos hojas seguidas. Si sobra un mediano, comparte la mica con dos pequeños. Si la última no se llena, la app dice qué más cabe antes de descargar el PDF.
- **Galería**: muestra una sola cara, como se ve en la tienda. Se avanza con ← y →, y ahí se descarga el PNG con las dos caras (una, en los grandes).
- **Fotos guardadas**: se bajan de Drive una vez y quedan en el navegador. **Actualizar** baja solo las nuevas o cambiadas, y el botón de cada producto, solo la suya. Si una cambió en Drive, la lista lo avisa.
- **Texto que cabe**: los nombres y precios largos se reducen solos. El precio lleva los centavos arriba y la cantidad debajo.
- **Fuentes**: se eligen por separado para título, subtítulo, precio y cantidad.
- **Sin foto**: el letrero usa un color de fondo que puedes elegir.
- **Guías**: líneas tenues de doblez y corte, que se pueden quitar.
- **Volver atrás**: el botón ↺ aparece cuando cambias un ajuste y lo devuelve a su valor inicial.
- **Celular**: el panel pasa abajo y la vista previa queda arriba.

</details>

## Desarrollo

```bash
git clone --recurse-submodules https://github.com/danielsalvador14/letreros.git
cd letreros
npm install
npm run dev      # abre http://localhost:5173
npm run build    # chequeo de tipos (tsc) + versión de producción en dist/
npm run preview  # prueba la versión de producción
```

El catálogo de ejemplo funciona sin configurar nada. Para abrir carpetas de Drive hacen falta dos valores en
`.env.local`; se explican en [Configurar Google Cloud](docs/conexion-google.md#configurar-google-cloud-una-sola-vez).

Cada cambio integrado a `main` se compila y publica solo en
[GitHub Pages](https://danielsalvador14.github.io/letreros/) (`.github/workflows/deploy.yml`).

## Estructura

| Documento | Para qué sirve |
|---|---|
| [docs/conexion-google.md](docs/conexion-google.md) | Llenar la hoja de cálculo, configurar Google Cloud y seguridad |
| [docs/arquitectura.md](docs/arquitectura.md) | Cómo funciona la app por dentro y qué cuidar al cambiarla |
| [docs/conventions.md](docs/conventions.md) | Reglas propias del proyecto |
| [CLAUDE.md](CLAUDE.md) | Mapa del código: qué archivo tocar para cada cambio |

<details>
<summary><b>Ver archivo por archivo</b></summary>

```
.core-ai/                  reglas compartidas (submódulo)
docs/                      documentos de la tabla anterior
  media/                   portada, GIF e imágenes de este README
public/
  favicon.svg              ícono de la pestaña del navegador
vite.config.ts             compilación y política de seguridad de la versión publicada
src/
  main.tsx                 importa las fuentes y arranca la app
  App.tsx                  pantalla inicial o catálogo; recuerda las carpetas
  index.css                estilos globales y área de exportación
  assets/logo.svg          logo de los letreros
  components/
    Login.tsx              pantalla inicial: abrir por enlace, recientes o ejemplo
    CreateCatalog.tsx      crear un catálogo en Drive
    Workspace.tsx          catálogo abierto: estado, selección y exportación
    ControlPanel.tsx       panel: pestañas y descarga del PDF
    ProductsSection.tsx    pestaña Productos: buscador, filtros y avisos
    SignSection.tsx        pestaña Letrero: orientación, sombra del texto, logo, fuentes y cantidades
    PaperSection.tsx       pestaña Papel: hoja, mica, separación y calidad
    SignList.tsx           lista de productos con casillas
    PanelResizer.tsx       divisor arrastrable para el ancho del panel
    Preview.tsx            vista previa: hojas para imprimir o micas
    Pouch.tsx              mica con los letreros ya doblados
    DownloadDialog.tsx     copias de los grandes y aviso de espacio libre
    Gallery.tsx            un letrero en grande y descarga del PNG
    Scaled.tsx             reduce algo de tamaño real para que quepa en pantalla
    Sheet.tsx              hoja y letrero sin doblar, a tamaño real en cm
    SignFace.tsx           una cara del letrero
    PriceTag.tsx           un precio: signo, pesos, centavos y cantidad
    Shade.tsx              sombra de las letras o mancha detrás del texto
    FitBox.tsx             reduce el texto hasta que cabe
    ui.tsx                 controles reutilizables
  lib/
    types.ts               tipos del dominio
    google.ts              peticiones a Google e inicio de sesión
    source.ts              lee la carpeta: hoja de cálculo, ubicaciones y fotos
    createCatalog.ts       crea la carpeta y la hoja con sus fórmulas
    demo.ts                catálogo de ejemplo
    catalog.ts             filas a letreros, avisos, precios y copias por ubicación
    units.ts               texto de las cantidades
    photos.ts              carga y reduce las fotos
    photoCache.ts          guarda las fotos en el navegador
    dimensions.ts          medidas, límites, DPI y reparto en hojas y micas
    fonts.ts               fuentes disponibles y sus medidas
    logo.ts                logo pintado del color del texto
    svg.ts                 limpieza y recoloreado de SVG
    defaults.ts            valores de fábrica
    config.ts              valida los ajustes guardados
    shade.ts               color y tamaño de la sombra del texto
    storage.ts             lectura y escritura en localStorage
    capture.ts             dibuja un letrero u hoja a la resolución elegida
    exportPng.ts           PNG con sus DPI guardados en el archivo
    exportPdf.ts           captura las hojas una por una
    pdf.ts                 arma el archivo PDF
    download.ts            descarga y nombre de los archivos
```

</details>

Para contribuir, sigue las [reglas compartidas](https://github.com/danielsalvador14/core-ai/tree/main/reglas) y las
[propias del proyecto](docs/conventions.md). Si clonaste sin `--recurse-submodules`, descárgalas con
`git submodule update --init` (la app compila sin ellas).
