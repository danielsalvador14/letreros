import { DRIVE, FOLDER_TYPE, SHEET_TYPE, SHEETS, write } from './google';
import { isRecord } from './config';
import { PHOTOS_NAME, SHEET_NAME, type Folder } from './source';

const COLUMNS = ['activo', 'nombre', 'descripcion', 'precio', 'cantidad', 'tipo', 'foto', 'precio2', 'cantidad2', 'precio3', 'cantidad3'];
const EXAMPLE = ['sí', 'Cacahuate Japonés', 'Hot Nuts Habanero', 45, '250 g', 'mediano', '', 20, '100 g', '', ''];
/** Filas con listas y formato. */
const ROWS = 1000;

const idOf = (data: Record<string, unknown>): string => {
  if (typeof data.id !== 'string') throw new Error('Google respondió con datos inesperados.');
  return data.id;
};

const cell = (v: string | number) => ({ userEnteredValue: typeof v === 'number' ? { numberValue: v } : { stringValue: v } });

/** Cambios que dejan lista la hoja: encabezados, un ejemplo, listas y formatos. */
function sheetRequests(sheetId: number): unknown[] {
  const column = (name: string) => {
    const i = COLUMNS.indexOf(name);
    return { sheetId, startRowIndex: 1, endRowIndex: ROWS, startColumnIndex: i, endColumnIndex: i + 1 };
  };
  const list = (name: string, options: readonly string[]) => ({
    setDataValidation: {
      range: column(name),
      rule: { condition: { type: 'ONE_OF_LIST', values: options.map((o) => ({ userEnteredValue: o })) }, showCustomUi: true, strict: true },
    },
  });
  const format = (name: string, numberFormat: { type: string; pattern?: string }) => ({
    repeatCell: { range: column(name), cell: { userEnteredFormat: { numberFormat } }, fields: 'userEnteredFormat.numberFormat' },
  });
  return [
    { updateSpreadsheetProperties: { properties: { locale: 'es_MX' }, fields: 'locale' } },
    { updateSheetProperties: { properties: { sheetId, title: SHEET_NAME, gridProperties: { frozenRowCount: 1 } }, fields: 'title,gridProperties.frozenRowCount' } },
    ...['precio', 'precio2', 'precio3'].map((c) => format(c, { type: 'CURRENCY', pattern: '"$"#,##0.00' })),
    // Como texto: si no, «1/2» se vuelve una fecha
    ...['cantidad', 'cantidad2', 'cantidad3'].map((c) => format(c, { type: 'TEXT' })),
    {
      updateCells: {
        start: { sheetId, rowIndex: 0, columnIndex: 0 },
        rows: [
          { values: COLUMNS.map((c) => ({ ...cell(c), userEnteredFormat: { textFormat: { bold: true } } })) },
          { values: EXAMPLE.map((v) => (v === '' ? {} : cell(v))) },
        ],
        fields: 'userEnteredValue,userEnteredFormat.textFormat',
      },
    },
    list('activo', ['sí', 'no']),
    list('tipo', ['mediano', 'pequeño']),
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
