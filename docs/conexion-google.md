# Conectar la hoja de cálculo

Se hace una sola vez, con tu cuenta de Google. La hoja y las fotos quedan privadas: la app solo
recibe datos si escribes la clave.

## 1. Hoja y fotos

1. Crea una carpeta en Google Drive para las fotos (JPG, PNG o WebP; hasta 15 MB cada una). Las
   fotos HEIC de iPhone no sirven: conviértelas a JPG.
2. Crea una hoja de cálculo nueva. La app lee la **primera pestaña**.

## 2. Script

1. En la hoja: **Extensiones → Apps Script**.
2. Borra lo que haya y pega el contenido de [`apps-script/Codigo.gs`](../apps-script/Codigo.gs).
3. En **Configuración del proyecto** (engrane) activa **Mostrar el archivo de manifiesto
   "appsscript.json" en el editor**. Ábrelo y pega el de
   [`apps-script/appsscript.json`](../apps-script/appsscript.json): limita los permisos a esa hoja y a
   leer Drive.
4. Guarda y recarga la hoja de cálculo. Aparece el menú **Letreros**.

## 3. Menú «Letreros»

La primera vez Google pide permiso y avisa que no ha verificado la app, porque el script es tuyo:
entra en **Configuración avanzada → Ir a…** y acepta.

1. **Preparar encabezados**: escribe la fila 1 en una hoja vacía.
2. **Elegir carpeta de fotos**: pega el enlace de la carpeta.
3. **Cambiar la clave**: mínimo 16 caracteres. Usa 4 o 5 palabras al azar, que no uses en otro sitio.

## 4. Publicar el script

1. En Apps Script: **Implementar → Nueva implementación → Aplicación web**.
2. Ejecutar como: **Yo**. Quién tiene acceso: **Cualquier persona**. (Cualquiera puede llamar al
   script, pero sin la clave no devuelve nada.)
3. Copia la URL que termina en `/exec`.
4. En GitHub: **Settings → Secrets and variables → Actions → Variables → New repository variable**,
   con el nombre `SCRIPT_URL` y la URL como valor.
5. En **Actions → Publicar en GitHub Pages**, pulsa **Run workflow**.

Para desarrollo, pon la misma URL en `.env.local` (no se sube al repositorio):

```
VITE_SCRIPT_URL=https://script.google.com/macros/s/…/exec
```

Si después cambias `Codigo.gs`, publícalo en **Implementar → Gestionar implementaciones → Editar →
Versión nueva**; así la URL no cambia.

## Columnas

| Columna | Qué lleva |
|---|---|
| `activo` | Vacía o «sí» para mostrarlo; «no» o casilla sin marcar para ocultarlo |
| `nombre` | Obligatorio |
| `descripcion` | Opcional: «Hot Nuts Habanero» |
| `precio` | Obligatorio, mayor que cero |
| `cantidad` | «250 g», «pieza», «paquete» |
| `tipo` | `mediano` o `pequeño` |
| `foto` | Nombre del archivo en la carpeta, con o sin extensión |
| `precio2`, `cantidad2`, `precio3`, `cantidad3` | Opcionales: precios secundarios |

El orden de las columnas no importa. Puedes agregar otras; la app no las muestra.

## Seguridad

- **En el repositorio no hay ninguna llave.** Un `.env` cifrado no serviría: Vite escribe sus valores
  en el JavaScript publicado y cualquiera los leería.
- La clave se valida en Google y se guarda como hash en las propiedades del script. El navegador
  conserva un pase de hasta 6 horas, solo hasta que cierras la pestaña.
- Tras 10 intentos fallidos nadie puede entrar durante 10 minutos; las sesiones abiertas siguen.
- Quien tenga la clave puede ver todas las columnas de la primera pestaña y las fotos. **No pongas
  ahí costos ni datos privados**; usa otra pestaña.
- Quien pueda **editar** la hoja puede ver y cambiar el script: compártela solo con gente de
  confianza.
- Si la clave se filtra, cámbiala desde el menú: todas las sesiones se cierran al momento.
- Activa la verificación en dos pasos en Google y en GitHub.
