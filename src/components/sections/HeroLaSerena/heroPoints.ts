import { Gem, HeartHandshake, Star } from "lucide-react";

/** Las tres tarjetas del hero de La Serena, iguales en el escritorio y en el móvil: texto de la hoja e ícono. */
export const HERO_SERENA_POINTS = [
  { key: "heroserena.punto1", Icon: Star },
  { key: "heroserena.punto2", Icon: Gem },
  { key: "heroserena.punto3", Icon: HeartHandshake },
] as const;
