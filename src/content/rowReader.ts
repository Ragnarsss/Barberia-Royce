// El lector genérico de la hoja: filas, celdas y problemas. Las reglas de cada pestaña están en `schemas.ts`.
import type { CsvTable } from "./csv";
import { parseDays } from "./days";
import type { ContentIssue, ContentTab } from "./types";

/** Resultado de validar una pestaña: o todas sus filas son válidas, o no se acepta ninguna (RN-03). */
export interface TabResult<T> {
  items: T[];
  issues: ContentIssue[];
  /** Avisos que no rechazan la pestaña. */
  warnings: ContentIssue[];
}

const MAX_PRICE = 1_000_000;
const MAX_IMAGE_LENGTH = 500;
const MAX_SLUG_LENGTH = 60;
/** Una imagen es una ruta del sitio (`/…`) o una dirección `https://`. */
const IMAGE_SOURCE = /^(https:\/\/|\/)/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FALSE_VALUES = new Set(["no", "false", "0", "n"]);
const TRUE_VALUES = new Set(["si", "sí", "true", "1", "s", "x"]);

const isHttps = (value: string): boolean => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

/** El mismo mensaje para todo texto que se pasa de largo. */
const tooLong = (length: number, max: number): string => `tiene ${length} caracteres y el máximo es ${max}`;

/** Lee y valida las celdas de una fila, acumulando los problemas con su pestaña, fila y campo. */
export class RowReader {
  private readonly tab: ContentTab;
  private readonly row: number;
  private readonly values: Record<string, string>;
  private readonly issues: ContentIssue[];
  private readonly warnings: ContentIssue[];

  constructor(tab: ContentTab, row: number, values: Record<string, string>, issues: ContentIssue[], warnings: ContentIssue[]) {
    this.tab = tab;
    this.row = row;
    this.values = values;
    this.issues = issues;
    this.warnings = warnings;
  }

  /** Registra un aviso (no rechaza la pestaña) y devuelve `undefined`. */
  warn(field: string, message: string): undefined {
    this.warnings.push({ tab: this.tab, row: this.row, field, message });
    return undefined;
  }

  /** Lo que escribió el dueño en una celda, sin validar. */
  raw(field: string): string {
    return this.values[field] ?? "";
  }

  /** Registra un problema de esta fila y devuelve `undefined`, para poder usarlo como valor de retorno. */
  report(field: string, message: string): undefined {
    this.issues.push({ tab: this.tab, row: this.row, field, message });
    return undefined;
  }

  /** Texto obligatorio con largo máximo. Devuelve `undefined` (y registra el problema) si no cumple. */
  text(field: string, max: number): string | undefined {
    const value = this.raw(field);
    if (value === "") return this.report(field, "es obligatorio");
    if (value.length > max) return this.report(field, tooLong(value.length, max));
    return value;
  }

  /** Texto opcional con largo máximo; vacío es válido y da `""`. */
  optionalText(field: string, max: number): string {
    const value = this.raw(field);
    if (value.length > max) this.report(field, tooLong(value.length, max));
    return value;
  }

  /** Lista opcional separada por comas (`Fade, Barba`): sin espacios sobrantes ni elementos vacíos. */
  optionalList(field: string, maxItems: number, maxLength: number): string[] {
    const items = this.raw(field)
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item !== "");
    if (items.length > maxItems) this.report(field, `tiene ${items.length} elementos y el máximo es ${maxItems}`);
    for (const item of items) {
      if (item.length > maxLength) this.report(field, `"${item}" ${tooLong(item.length, maxLength)}`);
    }
    return items;
  }

  /** Enlace opcional: vacío o una dirección completa `https://`. */
  optionalUrl(field: string, max: number): string {
    const value = this.optionalText(field, max);
    if (value !== "" && !isHttps(value)) this.report(field, `"${value}" debe ser una dirección completa que empiece con https://`);
    return value;
  }

  /** Días de atención (`Lun a Vie, Sáb`), de 0 (lunes) a 6 (domingo). Vacío = ninguno. */
  days(field: string): number[] {
    const { days, unknown } = parseDays(this.raw(field));
    for (const part of unknown) this.report(field, `"${part}" no es un día; usa Lun, Mar, Mié, Jue, Vie, Sáb, Dom o un rango como Lun a Vie`);
    return days;
  }

  /** Lista opcional de imágenes separadas por comas, cada una una ruta del sitio (`/…`) o una dirección `https://`. */
  optionalImageList(field: string, maxItems: number): string[] {
    const images = this.optionalList(field, maxItems, MAX_IMAGE_LENGTH);
    for (const image of images) {
      if (!IMAGE_SOURCE.test(image)) this.report(field, `"${image}" debe empezar con https:// o con /`);
    }
    return images;
  }

  slug(field: string): string | undefined {
    const value = this.text(field, MAX_SLUG_LENGTH);
    if (value !== undefined && !SLUG.test(value)) return this.report(field, "solo admite minúsculas, números y guiones (por ejemplo: corte-clasico)");
    return value;
  }

  oneOf<T extends string>(field: string, allowed: readonly T[]): T | undefined {
    const value = this.raw(field);
    if (value === "") return this.report(field, "es obligatorio");
    const match = allowed.find((option) => option === value);
    return match ?? this.report(field, `"${value}" no es válido; usa una de: ${allowed.join(", ")}`);
  }

  /** Precio en pesos chilenos como número entero (`15000`, sin `$` ni puntos). */
  price(field: string): number | undefined {
    const value = this.raw(field);
    if (value === "") return this.report(field, "es obligatorio");
    if (!/^\d+$/.test(value)) return this.report(field, `"${value}" no es un número entero (escribe 15000, sin $ ni puntos)`);
    const amount = Number(value);
    if (amount <= 0 || amount > MAX_PRICE) return this.report(field, `debe estar entre 1 y ${MAX_PRICE}`);
    return amount;
  }

  /** Imagen opcional: vacía, una ruta del sitio (`/…`) o una dirección `https://`. */
  image(field: string): string {
    const value = this.raw(field);
    if (value !== "" && !IMAGE_SOURCE.test(value)) this.report(field, `"${value}" debe empezar con https:// o con /`);
    return value;
  }

  /** `SI`/`NO` (y variantes). Vacío usa el valor por defecto. */
  flag(field: string, fallback: boolean): boolean {
    const value = this.raw(field).toLowerCase();
    if (value === "") return fallback;
    if (TRUE_VALUES.has(value)) return true;
    if (FALSE_VALUES.has(value)) return false;
    this.report(field, `"${this.raw(field)}" no es válido; usa SI o NO`);
    return fallback;
  }

  /** Posición opcional (`orden`): vacío = sin orden propio, queda según la hoja. */
  order(field: string): number | undefined {
    const value = this.raw(field);
    if (value === "") return undefined;
    if (!/^\d+$/.test(value)) return this.report(field, `"${value}" no es un número entero`);
    return Number(value);
  }
}

export interface TabSpec<T> {
  /** Columnas que tienen que existir en el encabezado. */
  required: readonly string[];
  /** Columna que no se puede repetir entre filas (`id` o `clave`). */
  unique: string;
  /** Lee una fila válida. Devuelve `undefined` si algo falló (el problema ya quedó registrado). */
  read(reader: RowReader): T | undefined;
}

/** Recorre las filas de una pestaña aplicando su especificación; comunes: `activo`, `orden`, `id` único. */
export function readTab<T>(tab: ContentTab, table: CsvTable, spec: TabSpec<T>): TabResult<T> {
  const issues: ContentIssue[] = [];
  const warnings: ContentIssue[] = [];

  const missing = spec.required.filter((column) => !table.headers.includes(column));
  if (missing.length > 0) {
    return { items: [], issues: missing.map((field) => ({ tab, row: table.headerRow, field, message: "falta esta columna en el encabezado" })), warnings };
  }

  const collected: { item: T; order: number | undefined; position: number }[] = [];
  const seen = new Map<string, number>();

  table.records.forEach(({ row, values }, position) => {
    const reader = new RowReader(tab, row, values, issues, warnings);
    if (!reader.flag("activo", true)) return; // fila oculta: no se valida ni se publica

    const key = values[spec.unique] ?? "";
    if (key !== "" && seen.has(key)) {
      issues.push({ tab, row, field: spec.unique, message: `"${key}" está repetido (ya aparece en la fila ${seen.get(key)})` });
    } else if (key !== "") {
      seen.set(key, row);
    }

    const before = issues.length;
    const item = spec.read(reader);
    const order = reader.order("orden");
    if (item !== undefined && issues.length === before) collected.push({ item, order, position });
  });

  // `orden` primero; las filas sin `orden` conservan su posición en la hoja y van después.
  collected.sort((a, b) => (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER) || a.position - b.position);
  return { items: collected.map(({ item }) => item), issues, warnings };
}
