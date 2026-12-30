// Modelo de dominio de la aplicación.

export type ExportDpi = 360 | 720;
export type PaperId = 'carta';
export type SignSize = 'grande' | 'mediano' | 'pequeno';
export type Orientation = 'vertical' | 'horizontal';
/** Tono detrás del texto: oscuro con texto blanco o claro con texto negro. */
export type Veil = 'dark' | 'light';
/** Cómo se separa el texto de la foto: sombra que sigue las letras o mancha difuminada detrás. */
export type ShadeStyle = 'letters' | 'patch';
export type ShadeLevel = 'soft' | 'medium' | 'strong';

export interface Price {
  value: number;
  /** Cantidad a la que corresponde: «250 g», «pieza», «paquete»; puede ir vacía. */
  unit: string;
}

/** Un letrero: una fila de la hoja de cálculo. */
export interface Sign {
  /** Estable entre recargas mientras no cambien el nombre, la descripción, el tipo ni la cantidad. */
  id: string;
  name: string;
  description: string;
  /** El primero es el principal; hasta dos más, secundarios. */
  prices: readonly [Price, ...Price[]];
  size: SignSize;
  /** Nombre exacto del archivo en la carpeta; null si no lleva foto o no se encontró. */
  photo: string | null;
  /** Lugares de la tienda donde va; puede no tener. */
  locations: readonly string[];
}

/** Aviso sobre una fila de la hoja de cálculo. */
export interface RowIssue {
  /** Número de fila como se ve en la hoja de cálculo. */
  row: number;
  message: string;
  /** true si la fila no se pudo convertir en letrero. */
  skipped: boolean;
}

export interface Catalog {
  signs: readonly Sign[];
  issues: readonly RowIssue[];
  /** Nombre de cada foto y la versión de su archivo, que cambia cuando lo editan o lo reemplazan. */
  photoVersions: ReadonlyMap<string, string>;
  /** Ubicaciones con letreros, en el orden de la pestaña «Ubicaciones». */
  locations: readonly string[];
}

/** Porciones cuyo texto se elige en los ajustes. */
export type Pack = 'kg1' | 'g250' | 'g125' | 'g100' | 'g50';
/** Cómo se escribe cada porción en el letrero. */
export type UnitLabels = Readonly<Record<Pack, string>>;

export type FontId = 'oswald' | 'inter' | 'bebas' | 'anton' | 'montserrat' | 'poppins' | 'roboto' | 'archivo';
export type FontRole = 'title' | 'subtitle' | 'price' | 'unit';
/** Fuente de cada texto del letrero. */
export type SignFonts = Readonly<Record<FontRole, FontId>>;

export interface Settings {
  exportDpi: ExportDpi;
  veil: Veil;
  shadeStyle: ShadeStyle;
  shadeLevel: ShadeLevel;
  showLogo: boolean;
  /** Líneas tenues de doblez y corte. */
  guides: boolean;
  /** Fondo de los letreros sin foto. */
  background: string;
  units: UnitLabels;
  fonts: SignFonts;
  /** Orientación de los letreros grandes. */
  orientation: Orientation;
  paper: PaperId;
  /** Espacio libre dentro de la mica, en la orilla y entre letreros ya doblados, en cm. */
  separation: number;
  /** Mica térmica, en cm. */
  pouch: { readonly w: number; readonly h: number };
}
