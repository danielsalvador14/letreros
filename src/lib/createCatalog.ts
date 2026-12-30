import { DRIVE, FOLDER_TYPE, SHEET_TYPE, SHEETS, write } from './google';
import { isRecord } from './config';
import { LOCATIONS_NAME, PHOTOS_NAME, SHEET_NAME, type Folder } from './source';

/** Un producto por fila: aquí se escriben los precios. */
const PRODUCTS_NAME = 'Productos';
const PRODUCTS = [
  'activo', 'nombre', 'descripcion', 'precio_kg', 'principal', 'secundario', 'precio_250g', 'precio_125g', 'precio_100g', 'precio_50g',
  'precio_unidad', 'unidad', 'foto', 'ubicacion', 'ubicacion2', 'ubicacion3', 'clave',
] as const;
/** Un letrero por fila: se eligen `producto` y `tipo`, y lo demás llega de «Productos» con fórmulas. */
const SIGNS = [
  'producto', 'tipo', 'activo', 'nombre', 'descripcion', 'precio', 'cantidad', 'precio2', 'cantidad2', 'foto', 'ubicacion', 'ubicacion2', 'ubicacion3',
] as const;
type ProductColumn = (typeof PRODUCTS)[number];
type SignColumn = (typeof SIGNS)[number];

/** Presentaciones que se pueden elegir y la columna de su precio. Las que tienen `kg` se calculan del kilo. */
const PACKS: readonly { name: string; column: ProductColumn; kg?: number }[] = [
  { name: '1 kg', column: 'precio_kg' },
  { name: '1/4 kg', column: 'precio_250g', kg: 0.25 },
  { name: '125 g', column: 'precio_125g', kg: 0.125 },
  { name: '100 g', column: 'precio_100g', kg: 0.1 },
  { name: '50 g', column: 'precio_50g', kg: 0.05 },
  { name: 'unidad', column: 'precio_unidad' },
];
const LOCATIONS = [
  'Cereales', 'Chiles', 'Botanas', 'Frijol', 'Caja 1', 'Caja 2', 'Caja 3', 'Caja 4', 'Caja 5', 'Caja 6', 'Caja 7', 'Caja 8', 'Anaquel', 'Croquetas',
  'Abarrotes',
];
/** El precio de 100 g va a mano, para mostrar que se puede ajustar. */
const EXAMPLE: Partial<Record<ProductColumn, string | number>> = {
  activo: 'sí', nombre: 'Cacahuate Japonés', descripcion: 'Hot Nuts Habanero', precio_kg: 180, principal: '1/4 kg', secundario: '100 g',
  precio_100g: 20, ubicacion: 'Botanas',
};
/** Filas con listas, fórmulas y formato. */
const ROWS = 1000;

const idOf = (data: Record<string, unknown>): string => {
  if (typeof data.id !== 'string') throw new Error('Google respondió con datos inesperados.');
  return data.id;
};

const cell = (v: string | number) => ({ userEnteredValue: typeof v === 'number' ? { numberValue: v } : { stringValue: v } });
const letter = (i: number): string => String.fromCharCode(65 + i);
const rgb = (hex: string) => {
  const [red, green, blue] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return { red, green, blue };
};

/** Peticiones para llenar una pestaña; `column` es el nombre de su encabezado. */
function tabTools<C extends string>(sheetId: number, columns: readonly C[]) {
  const range = (from: C, to: C = from) => ({
    sheetId,
    startRowIndex: 1,
    endRowIndex: ROWS,
    startColumnIndex: columns.indexOf(from),
    endColumnIndex: columns.indexOf(to) + 1,
  });
  const validate = (column: C, type: string, values: readonly string[]) => ({
    setDataValidation: {
      range: range(column),
      rule: { condition: { type, values: values.map((v) => ({ userEnteredValue: v })) }, showCustomUi: true, strict: true },
    },
  });
  return {
    range,
    /** Celda de la fila 2 en esa columna, con la columna fija. */
    ref: (column: C): string => `$${letter(columns.indexOf(column))}2`,
    write: (row: number, column: C, values: readonly (string | number)[], bold = false) => ({
      updateCells: {
        start: { sheetId, rowIndex: row, columnIndex: columns.indexOf(column) },
        rows: [{ values: values.map((v) => ({ ...cell(v), userEnteredFormat: { textFormat: { bold } } })) }],
        fields: 'userEnteredValue,userEnteredFormat.textFormat',
      },
    }),
    /** La fórmula se escribe para la fila 2; Google la ajusta en las demás. */
    formula: (column: C, formulaValue: string) => ({
      repeatCell: { range: range(column), cell: { userEnteredValue: { formulaValue } }, fields: 'userEnteredValue' },
    }),
    format: (column: C, numberFormat: { type: string; pattern?: string }) => ({
      repeatCell: { range: range(column), cell: { userEnteredFormat: { numberFormat } }, fields: 'userEnteredFormat.numberFormat' },
    }),
    list: (column: C, options: readonly string[]) => validate(column, 'ONE_OF_LIST', options),
    listFrom: (column: C, source: string) => validate(column, 'ONE_OF_RANGE', [`=${source}`]),
    /** Gana la primera regla que se cumpla, y cada una entra antes que las ya puestas: van de menor a mayor prioridad. */
    paint: (from: C, to: C, formula: string, format: Record<string, unknown>) => ({
      addConditionalFormatRule: {
        index: 0,
        rule: { ranges: [range(from, to)], booleanRule: { condition: { type: 'CUSTOM_FORMULA', values: [{ userEnteredValue: formula }] }, format } },
      },
    }),
  };
}

const MONEY = { type: 'CURRENCY', pattern: '"$"#,##0.00' };
// Como texto: si no, «1/4» se vuelve una fecha
const TEXT = { type: 'TEXT' };
const RED = { backgroundColor: rgb('#f4c7c3'), textFormat: { bold: true, foregroundColor: rgb('#990000') } };
const YELLOW = { backgroundColor: rgb('#ffe599'), textFormat: { bold: true } };
const GRAY = { textFormat: { italic: true, foregroundColor: rgb('#888888') } };

/** Pestaña «Productos»: el precio de cada presentación se calcula del kilo y se puede escribir encima. */
function productRequests(sheetId: number): unknown[] {
  const t = tabTools(sheetId, PRODUCTS);
  const kilo = t.ref('precio_kg');
  const packs = PACKS.flatMap(({ name, column, kg }) => {
    if (kg === undefined) return [];
    const price = t.ref(column);
    const expected = `CEILING(ROUND(${kilo}*${kg},2),0.5)`;
    const manual = `NOT(ISFORMULA(${price})),ISNUMBER(${price}),ISNUMBER(${kilo})`;
    return [
      t.formula(column, `=IF(AND(ISNUMBER(${kilo}),OR(${t.ref('principal')}="${name}",${t.ref('secundario')}="${name}")),${expected},"")`),
      t.paint(column, column, `=ISFORMULA(${price})`, GRAY),
      t.paint(column, column, `=AND(${manual},${price}>${expected})`, YELLOW),
      t.paint(column, column, `=AND(${manual},${price}<ROUND(${kilo}*${kg},2))`, RED),
    ];
  });
  const name = t.ref('nombre');
  const description = t.ref('descripcion');
  const key = t.ref('clave');
  const keys = `${key.replace('2', '$2')}:${key.replace('2', `$${ROWS}`)}`;
  return [
    t.write(0, 'activo', PRODUCTS, true),
    ...(['precio_kg', 'precio_250g', 'precio_125g', 'precio_100g', 'precio_50g', 'precio_unidad'] as const).map((c) => t.format(c, MONEY)),
    ...(['principal', 'secundario'] as const).flatMap((c) => [t.format(c, TEXT), t.list(c, PACKS.map((p) => p.name))]),
    t.list('activo', ['sí', 'no']),
    t.list('unidad', ['caja', 'paquete', 'pieza', 'bulto']),
    ...(['ubicacion', 'ubicacion2', 'ubicacion3'] as const).map((c) => t.listFrom(c, `${LOCATIONS_NAME}!$A$2:$A$100`)),
    ...packs,
    t.formula('clave', `=IF(${name}="","",TRIM(${name})&IF(TRIM(${description})="",""," - "&TRIM(${description})))`),
    // Con la clave repetida no se sabría de qué producto es el letrero
    t.paint('clave', 'clave', `=AND(${key}<>"",SUMPRODUCT(--(${keys}=${key}))>1)`, RED),
    ...PRODUCTS.flatMap((c) => {
      const value = EXAMPLE[c];
      return value === undefined ? [] : [t.write(1, c, [value])];
    }),
  ];
}

/** Pestaña «Precios»: la que lee la app. */
function signRequests(sheetId: number): unknown[] {
  const t = tabTools(sheetId, SIGNS);
  const from = (column: ProductColumn): string => {
    const l = letter(PRODUCTS.indexOf(column));
    return `${PRODUCTS_NAME}!$${l}$2:$${l}$${ROWS}`;
  };
  const product = t.ref('producto');
  /** Busca el producto y aplica `result`, que puede usar `fila` y `opcion` (la presentación elegida). */
  const lookup = (option: ProductColumn, result: string): string =>
    `=IF(${product}="","",IFNA(LET(fila,XMATCH(${product},${from('clave')}),opcion,INDEX(${from(option)},fila),${result}),""))`;
  const price = `SWITCH(opcion,${PACKS.map((p) => `"${p.name}",INDEX(${from(p.column)},fila)`).join(',')},"")`;
  const unit = `IF(opcion="unidad",INDEX(${from('unidad')},fila),opcion)`;
  const copied: readonly (SignColumn & ProductColumn)[] = ['activo', 'nombre', 'descripcion', 'foto', 'ubicacion', 'ubicacion2', 'ubicacion3'];
  return [
    t.write(0, 'producto', SIGNS, true),
    t.listFrom('producto', from('clave')),
    t.list('tipo', ['grande', 'mediano', 'pequeño']),
    ...copied.map((c) => t.formula(c, lookup(c, 'opcion'))),
    t.formula('precio', lookup('principal', price)),
    t.formula('cantidad', lookup('principal', unit)),
    t.formula('precio2', lookup('secundario', price)),
    t.formula('cantidad2', lookup('secundario', unit)),
    t.format('precio', MONEY),
    t.format('precio2', MONEY),
    { repeatCell: { range: t.range('activo', 'ubicacion3'), cell: { userEnteredFormat: { backgroundColor: rgb('#f3f3f3') } }, fields: 'userEnteredFormat.backgroundColor' } },
    { addProtectedRange: { protectedRange: { range: t.range('activo', 'ubicacion3'), description: 'Viene de Productos', warningOnly: true } } },
    t.paint('producto', 'producto', `=AND(${product}<>"",${t.ref('nombre')}="")`, RED),
    t.paint('tipo', 'tipo', `=AND(${product}<>"",${t.ref('tipo')}="")`, YELLOW),
    t.write(1, 'producto', [`${EXAMPLE.nombre} - ${EXAMPLE.descripcion}`, 'mediano']),
  ];
}

/** Cambios que dejan lista la hoja: tres pestañas con encabezados, un ejemplo, listas, fórmulas y colores. */
function sheetRequests(signsId: number): unknown[] {
  const [productsId, locationsId] = [signsId + 1, signsId + 2];
  const add = (sheetId: number, title: string, index: number, columnCount: number) => ({
    addSheet: { properties: { sheetId, title, index, gridProperties: { rowCount: ROWS, columnCount, frozenRowCount: 1 } } },
  });
  const places = tabTools(locationsId, ['ubicacion']);
  return [
    { updateSpreadsheetProperties: { properties: { locale: 'es_MX' }, fields: 'locale' } },
    { updateSheetProperties: { properties: { sheetId: signsId, title: SHEET_NAME, gridProperties: { frozenRowCount: 1 } }, fields: 'title,gridProperties.frozenRowCount' } },
    add(productsId, PRODUCTS_NAME, 1, PRODUCTS.length),
    add(locationsId, LOCATIONS_NAME, 2, 1),
    ...['ubicacion', ...LOCATIONS].map((l, i) => places.write(i, 'ubicacion', [l], i === 0)),
    ...productRequests(productsId),
    ...signRequests(signsId),
  ];
}

/**
 * Crea en el Drive del usuario la carpeta con la hoja de precios y la subcarpeta de fotos, y la
 * comparte como solo lectura para quien tenga el enlace. Si algo falla, manda la carpeta a la papelera.
 */
export async function createCatalog(token: string, name: string): Promise<Folder> {
  const id = idOf(await write(token, 'POST', DRIVE, { name, mimeType: FOLDER_TYPE }));
  try {
    await write(token, 'POST', DRIVE, { name: PHOTOS_NAME, mimeType: FOLDER_TYPE, parents: [id] });
    const sheet = `${SHEETS}/${idOf(await write(token, 'POST', DRIVE, { name: SHEET_NAME, mimeType: SHEET_TYPE, parents: [id] }))}`;
    const { sheets } = await write(token, 'GET', `${sheet}?fields=sheets.properties.sheetId`);
    const first: unknown = Array.isArray(sheets) ? sheets[0] : null;
    const properties = isRecord(first) ? first.properties : null;
    const tab = isRecord(properties) && typeof properties.sheetId === 'number' ? properties.sheetId : 0;
    await write(token, 'POST', `${sheet}:batchUpdate`, { requests: sheetRequests(tab) });
    // Al final: nada queda compartido a medias
    await write(token, 'POST', `${DRIVE}/${id}/permissions`, { role: 'reader', type: 'anyone', allowFileDiscovery: false });
  } catch (err) {
    await write(token, 'PATCH', `${DRIVE}/${id}`, { trashed: true }).catch(() => undefined);
    throw err;
  }
  return { id, name };
}
