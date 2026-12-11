import type { Location } from "../types/location.types";
import { parseCsv, toTable, type CsvTable } from "./csv";
import { buildBusiness } from "./business";
import type { TabResult } from "./rowReader";
import { readBusiness, readFaq, readLocations, readProducts, readServices, readTeam, readTexts } from "./schemas";
import { BRANCHES, type Branch } from "../config/branches";
import { BRANCH_TEXT_TAB, CONTENT_TABS, type ContentIssue, type ContentTab, type SiteContent, type TabReport } from "./types";

/** Hoja descargada: el texto CSV de cada pestaña. Una pestaña ausente significa "no se pudo obtener". */
export type SheetCsv = Partial<Record<ContentTab, string>>;

export interface ResolvedContent {
  content: SiteContent;
  reports: TabReport[];
}

/** Lo leído de una pestaña, con la forma de aplicarlo ya unida a sus filas. */
interface ReadTab {
  count: number;
  issues: ContentIssue[];
  warnings: ContentIssue[];
  /** Pone las filas en el resultado. Cada pestaña toca una sola clave de `SiteContent`. */
  apply: () => void;
}

/**
 * Une el lector de una pestaña con lo que se hace con sus filas: `T` es el mismo en los dos, así que si un lector cambia
 * lo que devuelve, el compilador lo avisa. `content` es lo resuelto hasta ese momento: el equipo valida sus sucursales
 * contra las que usará el sitio.
 */
function defineTab<T>(
  read: (table: CsvTable, content: SiteContent) => TabResult<T>,
  apply: (content: SiteContent, items: T[]) => void,
): (table: CsvTable, content: SiteContent) => ReadTab {
  return (table, content) => {
    const { items, issues, warnings } = read(table, content);
    return { count: items.length, issues, warnings, apply: () => apply(content, items) };
  };
}

const TABS: Record<ContentTab, (table: CsvTable, content: SiteContent) => ReadTab> = {
  servicios: defineTab(readServices, (content, items) => void (content.services = items)),
  productos: defineTab(readProducts, (content, items) => void (content.products = items)),
  equipo: defineTab(
    (table, content) => readTeam(table, content.locations.map((location) => location.id)),
    (content, items) => void (content.team = items),
  ),
  preguntas: defineTab(readFaq, (content, items) => void (content.faq = items)),
  textos: defineTab((table) => readTexts(table), (content, items) => void (content.texts = Object.fromEntries(items))),
  "textos-coquimbo": defineTab(
    (table) => readTexts(table, "textos-coquimbo"),
    (content, items) => void (content.textsByBranch.coquimbo = Object.fromEntries(items)),
  ),
  "textos-la-serena": defineTab(
    (table) => readTexts(table, "textos-la-serena"),
    (content, items) => void (content.textsByBranch["la-serena"] = Object.fromEntries(items)),
  ),
  negocio: defineTab(readBusiness, (content, items) => void (content.business = buildBusiness(Object.fromEntries(items), content.business))),
  sucursales: defineTab(readLocations, (content, items) => void (content.locations = withBackupBookingUrls(items, content.locations))),
};

/** Pestañas que pueden quedar sin filas: sin textos o datos propios el sitio usa los de siempre. */
const EMPTY_IS_FINE = new Set<ContentTab>(["textos", "negocio", ...BRANCHES.map((branch: Branch) => BRANCH_TEXT_TAB[branch])]);

/**
 * La hoja reemplaza la lista de sucursales entera. Si una fila no trae `reserva` (el dueño aún no agregó la columna, o la
 * dejó vacía), conserva el enlace de reserva de esa sucursal en el respaldo: sin esto, `useBookingUrl` caería en el enlace
 * general y la reserva de La Serena abriría la de Coquimbo sin avisar (BR-103, RF-CNT-009).
 */
function withBackupBookingUrls(fromSheet: Location[], backupLocations: Location[]): Location[] {
  return fromSheet.map((location) => {
    const bookingUrl = location.bookingUrl ?? backupLocations.find((candidate) => candidate.id === location.id)?.bookingUrl;
    return bookingUrl ? { ...location, bookingUrl } : location;
  });
}

function backup(tab: ContentTab, reason: string, issues: ContentIssue[] = [], warnings: ContentIssue[] = []): TabReport {
  return { tab, source: "respaldo", reason, issues, warnings };
}

/**
 * Decide, pestaña por pestaña, si el sitio usa la hoja o el respaldo (HU-CNT-001, RNF-CONF-003).
 *
 * - Pestaña ausente (hoja sin configurar o que no respondió), vacía, con encabezados que faltan o con
 *   una sola fila inválida → **se usa el respaldo de esa pestaña** y se informa por qué.
 * - Una pestaña inválida no afecta a las demás (RN-03).
 * - Nunca lanza: lo que sea que venga de la hoja se trata como dato no confiable.
 * - Es una función pura: no lee la red ni el disco, así que se puede probar entera.
 */
export function resolveContent(sheet: SheetCsv, snapshot: SiteContent): ResolvedContent {
  const content: SiteContent = structuredClone(snapshot);
  const reports: TabReport[] = [];

  // Las sucursales van primero: el equipo revisa contra ellas dónde atiende cada barbero (BR-063).
  const order = [...CONTENT_TABS].sort((a, b) => Number(b === "sucursales") - Number(a === "sucursales"));
  for (const tab of order) {
    const csv = sheet[tab];
    if (csv === undefined) {
      reports.push(backup(tab, "no se obtuvo de la hoja"));
      continue;
    }

    let table;
    try {
      table = toTable(parseCsv(csv));
    } catch (error) {
      reports.push(backup(tab, `no se pudo leer el CSV: ${error instanceof Error ? error.message : String(error)}`));
      continue;
    }

    if (table.headers.length === 0) {
      reports.push(backup(tab, "la pestaña está vacía"));
      continue;
    }

    const { count, issues, warnings, apply } = TABS[tab](table, content);
    if (issues.length > 0) {
      reports.push(backup(tab, `${issues.length} problema${issues.length === 1 ? "" : "s"} en la hoja`, issues, warnings));
    } else if (count === 0 && !EMPTY_IS_FINE.has(tab)) {
      // Una pestaña sin filas activas dejaría el sitio sin servicios, productos, equipo, preguntas o sucursales.
      reports.push(backup(tab, "no tiene ninguna fila activa", [], warnings));
    } else {
      apply();
      reports.push({ tab, source: "hoja", count, issues: [], warnings });
    }
  }

  reports.sort((a, b) => CONTENT_TABS.indexOf(a.tab) - CONTENT_TABS.indexOf(b.tab));
  return { content, reports };
}

/** Líneas legibles para el log del build: una por pestaña, más una por cada problema con su fila y campo. */
export function formatReports(reports: TabReport[]): string[] {
  return reports.flatMap((report) => {
    const head =
      report.source === "hoja" ? `${report.tab}: hoja (${report.count} fila${report.count === 1 ? "" : "s"})` : `${report.tab}: respaldo (${report.reason})`;
    const details = report.issues.map((issue) => `  - ${issue.tab} fila ${issue.row}, ${issue.field}: ${issue.message}`);
    const notices = report.warnings.map((warning) => `  ! ${warning.tab} fila ${warning.row}, ${warning.field}: ${warning.message}`);
    return [head, ...details, ...notices];
  });
}
