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

import '@fontsource/anton/400.css';
import '@fontsource/archivo-black/400.css';
import '@fontsource/bebas-neue/400.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/roboto-condensed/600.css';
import '@fontsource/roboto-condensed/700.css';

import './index.css';
import App from './App';
import { DEFAULT_SETTINGS } from './lib/defaults';
import { loadFonts } from './lib/fonts';

const root = document.getElementById('root');
if (!root) throw new Error('No se encontró el elemento #root');

const render = () =>
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );

// El texto de los letreros se ajusta midiéndolo: las fuentes iniciales deben estar listas antes de dibujar
void loadFonts(DEFAULT_SETTINGS.fonts).then(render, render);
