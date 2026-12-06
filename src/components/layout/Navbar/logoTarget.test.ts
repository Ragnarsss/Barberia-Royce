import { describe, expect, it } from "vitest";
import { HERO_COMPLETE_STATE } from "@/components/sections/HeroLaSerena/heroComplete";
import { logoTarget } from "./logoTarget";

// BR-128 (HU-SUC-002 CA-16, RF-SUC-013): el logo lleva a la portada de la sucursal elegida, sin pasar por la redirección
// de `/`; en La Serena, con la marca para aterrizar con el hero completo. Sin sucursal elegida, a `/` para elegir.

describe("logoTarget: adónde lleva el logo (BR-128)", () => {
  it("CA-16: con La Serena elegida (guardada o en la URL), a su portada con el hero completo", () => {
    expect(logoTarget({ branch: "la-serena", source: "stored" })).toEqual({ to: "/la-serena", state: HERO_COMPLETE_STATE });
    expect(logoTarget({ branch: "la-serena", source: "url" })).toEqual({ to: "/la-serena", state: HERO_COMPLETE_STATE });
  });

  it("criterio 3, BR-133: con Coquimbo elegida, a su portada (`/`), arriba (no tiene secuencia que saltar)", () => {
    expect(logoTarget({ branch: "coquimbo", source: "stored" })).toEqual({ to: "/", state: undefined });
    expect(logoTarget({ branch: "coquimbo", source: "url" })).toEqual({ to: "/", state: undefined });
  });

  it("criterio 3, BR-133: sin sucursal elegida, también a `/`, que es la portada de Coquimbo", () => {
    expect(logoTarget({ branch: "coquimbo", source: "default" })).toEqual({ to: "/", state: undefined });
  });
});
