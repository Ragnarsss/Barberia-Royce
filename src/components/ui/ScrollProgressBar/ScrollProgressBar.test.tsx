import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/renderWithProviders";
import { ScrollProgressBar } from "./ScrollProgressBar";

// BR-106, BR-133 (hallazgo de seo-performance-auditor): la barra de progreso va solo en las portadas (`/` y `/la-serena`),
// donde hay scroll.
const hasBar = (route: string) => renderWithProviders(<ScrollProgressBar />, { route }).container.childElementCount > 0;

describe("ScrollProgressBar (BR-106)", () => {
  it.each(["/", "/la-serena"])("se muestra en la portada %s", (route) => {
    expect(hasBar(route)).toBe(true);
  });

  it.each(["/servicios", "/equipo"])("no se muestra en %s", (route) => {
    expect(hasBar(route)).toBe(false);
  });
});
