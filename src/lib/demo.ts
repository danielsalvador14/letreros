// Catálogo de ejemplo: sirve para probar la app sin conectar la hoja de cálculo.

/** Dibujo de piezas regadas que hace las veces de foto. */
function drawPhoto(background: string, colors: readonly string[], rx: number, ry: number): string {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const shapes = Array.from({ length: 170 }, () => {
    const [x, y, turn] = [random() * 1200, random() * 800, random() * 180].map(Math.round);
    const color = colors[Math.floor(random() * colors.length)];
    return `<g transform="translate(${x} ${y}) rotate(${turn})"><ellipse cx="5" cy="9" rx="${rx}" ry="${ry}" fill="#000" opacity=".25"/><ellipse rx="${rx}" ry="${ry}" fill="${color}"/><ellipse cx="${-rx / 4}" cy="${-ry / 3}" rx="${rx / 3}" ry="${ry / 5}" fill="#fff" opacity=".35"/></g>`;
  }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><rect width="1200" height="800" fill="${background}"/>${shapes}</svg>`;
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}

export const DEMO_PHOTOS: Record<string, string> = {
  'cacahuate-japones.jpg': drawPhoto('#7c3f12', ['#d99a4e', '#c9823a', '#e5b06b'], 62, 50),
  'gomitas.jpg': drawPhoto('#831843', ['#ef4444', '#f59e0b', '#22c55e', '#eab308', '#ec4899'], 48, 40),
  'pistache.jpg': drawPhoto('#4d5b22', ['#d8cfa0', '#a3b14b', '#c5c07a'], 60, 36),
  'chocolate.jpg': drawPhoto('#2b1408', ['#5b2c12', '#6f3818', '#43200d'], 54, 54),
};

export const DEMO_LOCATIONS: readonly string[] = ['Botanas', 'Caja 1', 'Anaquel'];

export const DEMO_ROWS: readonly (readonly (string | number)[])[] = [
  ['activo', 'nombre', 'descripcion', 'precio', 'cantidad', 'tipo', 'foto', 'precio2', 'cantidad2', 'ubicacion', 'ubicacion2'],
  ['sí', 'Mezcla Botanera', 'Cacahuate, pistache y chile', 99, '1 kg', 'grande', 'cacahuate-japones', 28, '1/4 kg', 'Anaquel', ''],
  ['sí', 'Cacahuate Japonés', 'Hot Nuts Habanero', 45, '1/4 kg', 'mediano', 'cacahuate-japones', 20, '100 g', 'Botanas', ''],
  ['sí', 'Pistache Tostado', 'Con sal de mar', 139.5, '1/4 kg', 'mediano', 'pistache', '', '', 'Botanas', ''],
  ['sí', 'Gomitas Surtidas', 'Sabores frutales', 18, '100 g', 'pequeño', 'gomitas', 40, '1/4 kg', 'Botanas', 'Caja 1'],
  ['sí', 'Chocolate Amargo', '70 % cacao', 32, 'pieza', 'pequeño', 'chocolate', '', '', 'Caja 1', ''],
  ['sí', 'Mazapán', 'Paquete familiar', 85, 'paquete', 'pequeño', '', '', '', 'Anaquel', ''],
];
