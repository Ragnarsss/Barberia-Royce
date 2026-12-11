import { FAQ_CATEGORIES } from "@/types/faq.types";
import { PRODUCT_CATEGORIES } from "@/types/product.types";
import { SERVICE_CATEGORIES } from "@/types/service.types";
import type { FAQ } from "@/types/faq.types";
import type { Location } from "@/types/location.types";
import type { Product } from "@/types/product.types";
import type { Service } from "@/types/service.types";
import type { TeamMember } from "@/types/team.types";
import { BUSINESS_FIELDS, businessValueProblem, emailProblem, isBusinessKey, mapUrlProblem, phoneProblem } from "./business";
import type { CsvTable } from "./csv";
import { formatClp } from "./format";
import { readTab, type RowReader, type TabResult } from "./rowReader";
import { TEXTS, isTextKey } from "./texts";
import type { ContentTab } from "./types";

/** Ficha del barbero (BR-063): lo que cabe en el modal sin desbordar. */
const MAX_SPECIALTIES = 6;
const MAX_SPECIALTY_LENGTH = 30;
const MAX_MEMBER_DESCRIPTION = 400;
const MAX_MEMBER_QUOTE = 120;
const MAX_MEMBER_WORKS = 3;
const MAX_MEMBER_BRANCHES = 5;

export function readServices(table: CsvTable): TabResult<Service> {
  return readTab(
    "servicios",
    table,
    {
      required: ["id", "nombre", "descripcion", "precio", "duracion", "categoria"],
      unique: "id",
      read: (r) => {
        r.slug("id");
        const name = r.text("nombre", 60);
        const description = r.text("descripcion", 300);
        const price = r.price("precio");
        const duration = r.text("duracion", 20);
        const category = r.oneOf("categoria", SERVICE_CATEGORIES.filter((category) => category !== "Todos"));
        const includes = r.optionalText("incluye", 80);
        const image = r.image("imagen");
        if (name === undefined || description === undefined || price === undefined || duration === undefined || category === undefined) return undefined;
        return { name, description, price: formatClp(price), duration, includes, image, category };
      },
    },
  );
}

export function readProducts(table: CsvTable): TabResult<Product> {
  return readTab(
    "productos",
    table,
    {
      required: ["id", "nombre", "descripcion", "precio", "categoria"],
      unique: "id",
      read: (r) => {
        const id = r.slug("id");
        const name = r.text("nombre", 60);
        const description = r.text("descripcion", 200);
        const price = r.price("precio");
        const category = r.oneOf("categoria", PRODUCT_CATEGORIES.filter((category) => category !== "Todos"));
        const image = r.image("imagen");
        if (id === undefined || name === undefined || description === undefined || price === undefined || category === undefined) return undefined;
        return { id, name, description, price: formatClp(price), image, category };
      },
    },
  );
}

/**
 * Pestaña `equipo`. `branchIds` son los ids de las sucursales que usa el sitio: si se dan, una `sucursal` que no
 * esté entre ellos rechaza la fila (BR-063). Sin ellos solo se revisa el formato.
 */
export function readTeam(table: CsvTable, branchIds?: readonly string[]): TabResult<TeamMember> {
  const result = readTab(
    "equipo",
    table,
    {
      required: ["id", "nombre", "cargo", "experiencia"],
      unique: "id",
      read: (r) => {
        r.slug("id");
        const name = r.text("nombre", 60);
        const role = r.text("cargo", 40);
        const experience = r.text("experiencia", 60);
        const image = r.image("imagen");
        const isLead = r.flag("lider", false);
        const specialties = r.optionalList("especialidades", MAX_SPECIALTIES, MAX_SPECIALTY_LENGTH);
        const description = r.optionalText("descripcion", MAX_MEMBER_DESCRIPTION);
        const bookingUrl = r.optionalUrl("reserva", 500);
        const instagram = r.optionalUrl("instagram", 300);
        const works = r.optionalImageList("trabajos", MAX_MEMBER_WORKS);
        const quote = r.optionalText("frase", MAX_MEMBER_QUOTE);
        const workDays = r.days("dias");
        const branches = r.optionalList("sucursal", MAX_MEMBER_BRANCHES, 60);
        for (const branch of branches) {
          if (branchIds && !branchIds.includes(branch)) {
            r.report("sucursal", `"${branch}" no es una sucursal; usa el id de la pestaña sucursales (${branchIds.join(", ")})`);
          }
        }
        if (name === undefined || role === undefined || experience === undefined) return undefined;
        return { name, role, experience, image, isLead, specialties, description, bookingUrl, instagram, works, quote, workDays, branchIds: branches };
      },
    },
  );

  // Como máximo un líder: la página lo destaca.
  const leaders = result.items.filter((member) => member.isLead);
  if (leaders.length > 1) {
    result.issues.push({ tab: "equipo", row: 1, field: "lider", message: `hay ${leaders.length} líderes (${leaders.map((m) => m.name).join(", ")}); solo puede haber uno` });
  }
  return result;
}

export function readFaq(table: CsvTable): TabResult<FAQ> {
  return readTab(
    "preguntas",
    table,
    {
      required: ["id", "categoria", "pregunta", "respuesta"],
      unique: "id",
      read: (r) => {
        r.slug("id");
        const category = r.oneOf("categoria", FAQ_CATEGORIES);
        const question = r.text("pregunta", 150);
        const answer = r.text("respuesta", 800);
        if (category === undefined || question === undefined || answer === undefined) return undefined;
        return { category, question, answer };
      },
    },
  );
}

const TEXT_KEY = /^[a-z0-9]+(?:\.[a-z0-9]+)+$/;

/**
 * Pestaña `textos`: pares clave → valor (HU-CNT-002).
 * - Una clave que el sitio no usa (un error de escritura) se ignora con un aviso: no rechaza la pestaña.
 * - Un valor más largo que el máximo de su clave rechaza la pestaña.
 * - Un valor vacío significa "usar el texto por defecto": el dueño puede borrar la celda para volver atrás.
 */
export function readTexts(table: CsvTable, tab: ContentTab = "textos"): TabResult<[string, string]> {
  return readTab(
    tab,
    table,
    {
      required: ["clave", "valor"],
      unique: "clave",
      read: (r) => {
        const key = r.text("clave", 60);
        if (key === undefined) return undefined;
        if (!TEXT_KEY.test(key)) {
          return r.report("clave", `"${key}" no es válida; usa minúsculas, números y puntos (por ejemplo: hero.lema)`);
        }
        if (!isTextKey(key)) return r.warn("clave", `"${key}" no es un texto que use el sitio (¿error de escritura?): se ignora`);

        const value = r.raw("valor");
        if (value === "") return undefined;
        const max = TEXTS[key].max;
        if (value.length > max) return r.report("valor", `tiene ${value.length} caracteres y el máximo para "${key}" es ${max}`);
        return [key, value];
      },
    },
  );
}

/**
 * Pestaña `negocio` (HU-CNT-003): pares clave → valor con los datos de contacto, reservas, horarios y redes.
 * Igual que `textos`: una clave desconocida se ignora con un aviso, un valor vacío deja el dato de siempre y un
 * valor inválido (teléfono, correo o enlace mal escritos) rechaza la pestaña para no publicar un contacto roto.
 */
export function readBusiness(table: CsvTable): TabResult<[string, string]> {
  return readTab(
    "negocio",
    table,
    {
      required: ["clave", "valor"],
      unique: "clave",
      read: (r) => {
        const key = r.text("clave", 60);
        if (key === undefined) return undefined;
        if (!isBusinessKey(key)) {
          return r.warn("clave", `"${key}" no es un dato que use el sitio (¿error de escritura?; usa: ${Object.keys(BUSINESS_FIELDS).join(", ")}): se ignora`);
        }

        const value = r.raw("valor");
        if (value === "") return undefined;
        const problem = businessValueProblem(key, value);
        if (problem) return r.report("valor", `${key}: ${problem}`);
        return [key, value];
      },
    },
  );
}

/** Pestaña `sucursales` (HU-CNT-003): una fila por sucursal, con sus horarios en tres columnas. */
export function readLocations(table: CsvTable): TabResult<Location> {
  return readTab(
    "sucursales",
    table,
    {
      required: ["id", "nombre", "direccion", "ciudad", "telefono", "email", "whatsapp", "mapa", "horario_semana", "horario_sabado", "horario_domingo"],
      unique: "id",
      read: (r) => {
        const id = r.slug("id");
        const name = r.text("nombre", 60);
        const address = r.text("direccion", 80);
        const city = r.text("ciudad", 60);
        const phone = checked(r, "telefono", 30, phoneProblem);
        const email = checked(r, "email", 80, emailProblem);
        const whatsapp = checked(r, "whatsapp", 30, phoneProblem);
        const mapUrl = checked(r, "mapa", 1000, mapUrlProblem);
        const weekdays = r.text("horario_semana", 40);
        const saturday = r.text("horario_sabado", 40);
        const sunday = r.text("horario_domingo", 40);
        // Columna opcional (BR-103): vacía o ausente, la sucursal conserva el enlace de respaldo.
        const bookingUrl = r.optionalUrl("reserva", 500);
        // Una comparación por campo, como en las demás pestañas: así TypeScript sabe que ninguno queda `undefined`.
        if (
          id === undefined ||
          name === undefined ||
          address === undefined ||
          city === undefined ||
          phone === undefined ||
          email === undefined ||
          whatsapp === undefined ||
          mapUrl === undefined ||
          weekdays === undefined ||
          saturday === undefined ||
          sunday === undefined
        ) {
          return undefined;
        }
        return {
          id,
          name,
          address,
          city,
          phone,
          email,
          whatsapp,
          mapUrl,
          ...(bookingUrl ? { bookingUrl } : {}),
          schedule: [
            { day: "Lunes - Viernes", hours: weekdays },
            { day: "Sábado", hours: saturday },
            { day: "Domingo", hours: sunday },
          ],
        };
      },
    },
  );
}

/** Texto obligatorio con largo máximo y una validación de formato propia. */
function checked(reader: RowReader, field: string, max: number, problemOf: (value: string) => string | undefined): string | undefined {
  const value = reader.text(field, max);
  if (value === undefined) return undefined;
  const problem = problemOf(value);
  return problem ? reader.report(field, problem) : value;
}
