# Conexión con Google Drive

Cada catálogo es una carpeta de Drive compartida por enlace como **solo lectura**. La app la lee a
partir del enlace, que se guarda solo en tu navegador.

```
Letreros/            compartida: cualquier persona con el enlace, lector
├─ Precios           hoja de cálculo; se lee la primera pestaña
└─ fotos/            JPG, PNG o WebP de hasta 25 MB
```

## Crear un catálogo

En la app: **Crear un catálogo nuevo → Continuar con Google**. La app crea la carpeta en tu Drive, la
comparte y te da el enlace. Después llena la hoja y sube las fotos desde Drive.

También puedes armar la carpeta a mano, con esa misma estructura, y compartirla. Las fotos HEIC de
iPhone no sirven: conviértelas a JPG.

## Columnas

| Columna | Qué lleva |
|---|---|
| `activo` | Vacía o «sí» para mostrarlo; «no» para ocultarlo |
| `nombre` | Obligatorio |
| `descripcion` | Opcional: «Hot Nuts Habanero» |
| `precio` | Obligatorio, mayor que cero |
| `cantidad` | «250 g», «pieza», «paquete» |
| `tipo` | `mediano` o `pequeño` |
| `foto` | Nombre del archivo en `fotos`, con o sin extensión |
| `precio2`, `cantidad2`, `precio3`, `cantidad3` | Opcionales: precios secundarios |

El orden de las columnas no importa. Puedes agregar otras; la app no las muestra.

## Configurar Google Cloud (una sola vez)

Es gratis y no pide tarjeta.

1. Entra a <https://console.cloud.google.com> y crea un proyecto llamado `letreros`.
2. **APIs y servicios → Biblioteca**: habilita **Google Drive API** y **Google Sheets API**.
3. **Credenciales → Crear credenciales → Clave de API**. Edítala y limítala:
   - Restricciones de aplicación: **Sitios web**, con `https://danielsalvador14.github.io/*` y
     `http://localhost:5173/*`.
   - Restricciones de API: solo **Google Drive API** y **Google Sheets API**.
4. **Pantalla de consentimiento de OAuth**: tipo **Externo**, con tu correo. En **Acceso a los datos**
   agrega solo `.../auth/drive.file`. En **Público**, pulsa **Publicar la app** o agrégate como usuario
   de prueba.
5. **Credenciales → Crear credenciales → ID de cliente de OAuth**, tipo **Aplicación web**. En
   **Orígenes autorizados de JavaScript** pon `https://danielsalvador14.github.io` y
   `http://localhost:5173`. No hace falta el secreto del cliente: **no lo copies a ningún lado**.
6. En GitHub: **Settings → Secrets and variables → Actions → Variables**, crea `GOOGLE_API_KEY` y
   `GOOGLE_CLIENT_ID`.
7. En **Actions → Publicar en GitHub Pages**, pulsa **Run workflow**.

Para desarrollo, pon los mismos valores en `.env.local` (no se sube al repositorio):

```
VITE_GOOGLE_API_KEY=…
VITE_GOOGLE_CLIENT_ID=…apps.googleusercontent.com
```

## Seguridad

- **El enlace es la clave.** No se puede adivinar, pero no vence, y quien lo reciba puede reenviarlo.
- Quien lo tenga ve **toda** la carpeta, con todas las pestañas de la hoja. **No guardes ahí costos,
  proveedores ni datos privados.**
- Compártela siempre como **lector**. Con permiso de edición, cualquiera con el enlace podría cambiar
  tus precios.
- Para quitar el acceso, deja de compartir la carpeta. El mismo enlace vuelve a servir si la compartes
  otra vez; para uno distinto, crea otro catálogo.
- La llave de API y el ID de cliente se ven en la página y no son secretos: no abren nada privado. Las
  restricciones evitan que otros sitios gasten tu cuota.
- Al crear un catálogo, la app solo puede tocar los archivos que ella misma crea. El permiso dura una
  hora y no se guarda.
- En una computadora compartida, borra el catálogo de la pantalla inicial con el bote de basura.
