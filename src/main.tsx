import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Fuentes locales (empaquetadas por Vite) para que html-to-image pueda incrustarlas en el PNG y el PDF.
import '@fontsource/oswald/400.css';
import '@fontsource/oswald/600.css';
import '@fontsource/oswald/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';

import './index.css';
import App from './App';

const root = document.getElementById('root');
if (!root) throw new Error('No se encontró el elemento #root');

const render = () =>
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );

// El texto de los letreros se ajusta midiéndolo: las fuentes deben estar listas antes de dibujar
void Promise.allSettled(['600 16px Oswald', '700 16px Oswald', '600 16px Inter'].map((font) => document.fonts.load(font))).then(render);
