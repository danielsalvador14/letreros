import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Política de seguridad de la versión publicada: solo corre el código propio y solo se conecta
 * con Google. En `dev` no se aplica porque Vite inyecta scripts en línea.
 */
const CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://script.google.com https://script.googleusercontent.com",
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
