import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Política de seguridad de la versión publicada: solo corren el código propio y el inicio de
 * sesión de Google, y solo se conecta con Google. En `dev` no se aplica porque Vite inyecta scripts en línea.
 */
const CSP = [
  "default-src 'none'",
  "script-src 'self' https://accounts.google.com/gsi/client",
  "style-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/style",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://www.googleapis.com https://sheets.googleapis.com https://accounts.google.com/gsi/",
  "frame-src https://accounts.google.com/gsi/",
  // html-to-image usa <base> para resolver las rutas de las fuentes
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

const securityPolicy: Plugin = {
  name: 'security-policy',
  apply: 'build',
  transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' }],
};

export default defineConfig({
  // Rutas relativas: GitHub Pages sirve la app en una subcarpeta (/letreros/).
  base: './',
  plugins: [react(), tailwindcss(), securityPolicy],
});
