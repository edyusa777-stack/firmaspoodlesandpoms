import type { MediaItem } from "@/lib/types";

export interface BreedMetric {
  label: string;
  value: number;
  note: string;
}

export interface SizeTier {
  name: string;
  range: string;
  heightPct: number;
  isCurrent?: boolean;
}

export interface BreedProfile {
  key: string;
  displayName: string;
  subtitle: string;
  adultWeightRange: string;
  heightRange: string;
  lifeExpectancy: string;
  coatType: string;
  temperamentSummary: string;
  bestFor: string[];
  metrics: BreedMetric[];
  sizeComparison: SizeTier[];
  careGuide: {
    feeding: string;
    socialization: string;
    grooming: string;
  };
}

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const KNOWN_PROFILES: BreedProfile[] = [
  {
    key: "poodle",
    displayName: "Poodle / Caniche",
    subtitle: "Inteligencia, elegancia y compañía familiar",
    adultWeightRange: "2.5 – 7.5 kg (según línea Toy / Mini)",
    heightRange: "24 – 35 cm a la cruz",
    lifeExpectancy: "12 – 15 años",
    coatType: "Rizado y denso · Baja muda (apto para muchos hogares)",
    temperamentSummary:
      "Sumamente inteligente, atento, afectuoso y muy receptivo al entrenamiento en positivo.",
    bestFor: [
      "Compañía estrecha y vida en departamento o casa",
      "Familias con niños que buscan un compañero juguetón y dócil",
      "Aprendizaje rápido de rutinas, obediencia y trucos",
    ],
    metrics: [
      {
        label: "Inteligencia y adiestramiento",
        value: 98,
        note: "Aprende comandos y hábitos con notable rapidez.",
      },
      {
        label: "Sociabilidad y afecto",
        value: 95,
        note: "Crea vínculos profundos y disfruta compartir con la familia.",
      },
      {
        label: "Adaptabilidad al manto",
        value: 92,
        note: "Rizo característico; requiere cepillado constante para evitar nudos.",
      },
      {
        label: "Nivel de energía",
        value: 74,
        note: "Activo y alegre en sesiones de juego; equilibrado en casa.",
      },
      {
        label: "Cuidado de peluquería",
        value: 88,
        note: "Cepillado frecuente y baño/corte periódico según estilo.",
      },
    ],
    sizeComparison: [
      { name: "Micro / Toy", range: "< 25 cm", heightPct: 48 },
      { name: "Poodle Toy", range: "24–28 cm", heightPct: 68, isCurrent: true },
      { name: "Miniatura", range: "28–35 cm", heightPct: 86 },
    ],
    careGuide: {
      feeding:
        "Alimento balanceado formulado para cachorro según indicación veterinaria, dividido en tomas diarias con agua fresca constante.",
      socialization:
        "Refuerzo positivo desde los primeros días, exposición gradual a sonidos y rutinas suaves sin castigos.",
      grooming:
        "Cepillado suave pero a fondo varias veces por semana (especialmente orejas, patas y axilas) y baño/corte programado.",
    },
  },
  {
    key: "pomerania",
    displayName: "Pomerania / Spitz",
    subtitle: "Presencia vivaz, pelaje abundante y gran carácter",
    adultWeightRange: "1.8 – 3.5 kg (según línea)",
    heightRange: "18 – 22 cm a la cruz",
    lifeExpectancy: "12 – 16 años",
    coatType: "Doble manto esponjoso con subpelo suave y denso",
    temperamentSummary:
      "Alerta, expresivo, valiente y muy cariñoso con su núcleo cercano.",
    bestFor: [
      "Hogares que buscan un compañero pequeño con mucha personalidad",
      "Espacios interiores con paseos diarios y estimulación mental",
      "Quienes disfrutan el cuidado estético de un manto esponjoso",
    ],
    metrics: [
      {
        label: "Inteligencia y atención",
        value: 90,
        note: "Muy observador y rápido para captar señales cotidianas.",
      },
      {
        label: "Afecto y apego",
        value: 94,
        note: "Muy cercano a su familia y expresivo en el día a día.",
      },
      {
        label: "Nivel de alerta",
        value: 86,
        note: "Atento a novedades del entorno; se beneficia de socialización temprana.",
      },
      {
        label: "Nivel de energía",
        value: 78,
        note: "Juguetón y dinámico en ratos cortos con descansos frecuentes.",
      },
      {
        label: "Cuidado del manto",
        value: 90,
        note: "Cepillado regular respetando la textura del subpelo.",
      },
    ],
    sizeComparison: [
      { name: "Pomerania", range: "18–22 cm", heightPct: 58, isCurrent: true },
      { name: "Pequeño", range: "23–30 cm", heightPct: 76 },
      { name: "Mediano", range: "31–45 cm", heightPct: 95 },
    ],
    careGuide: {
      feeding:
        "Porciones adecuadas para raza pequeña/cachorro, cuidando evitar saltos bruscos desde alturas por su estructura delicada.",
      socialization:
        "Socialización progresiva con personas y entornos tranquilos para fomentar seguridad y calma.",
      grooming:
        "Cepillado frecuente levantando capas (sin rasurar al ras sin criterio veterinario) para mantener el manto sano.",
    },
  },
  {
    key: "french",
    displayName: "French Bulldog / Bulldog Francés",
    subtitle: "Compañía tranquila, expresión noble y cercanía",
    adultWeightRange: "8 – 14 kg",
    heightRange: "24 – 35 cm a la cruz",
    lifeExpectancy: "10 – 12 años",
    coatType: "Corto, liso y brillante",
    temperamentSummary:
      "Sociable, afectuoso, juguetón en casa y de ritmo moderado.",
    bestFor: [
      "Departamentos y familias que buscan compañía cálida y tranquila",
      "Paseos moderados evitando horas de calor extremo",
      "Convivencia cercana en el hogar",
    ],
    metrics: [
      {
        label: "Sociabilidad familiar",
        value: 95,
        note: "Muy afectuoso y adaptable a la rutina del hogar.",
      },
      {
        label: "Adaptación a interior",
        value: 92,
        note: "Cómodo en espacios reducidos con ejercicio medido.",
      },
      {
        label: "Facilidad de aseo",
        value: 88,
        note: "Pelaje corto; revisar higiene de pliegues faciales con regularidad.",
      },
      {
        label: "Nivel de energía",
        value: 65,
        note: "Activo a ratos y amante del descanso junto a su familia.",
      },
      {
        label: "Adiestramiento",
        value: 78,
        note: "Responde mejor a sesiones cortas, constantes y con refuerzo positivo.",
      },
    ],
    sizeComparison: [
      { name: "Toy / Mini", range: "< 25 cm", heightPct: 55 },
      { name: "French", range: "24–35 cm", heightPct: 78, isCurrent: true },
      { name: "Estándar", range: "35–45 cm", heightPct: 95 },
    ],
    careGuide: {
      feeding:
        "Control equilibrado de porciones según peso y edad, con hidratación fresca siempre disponible.",
      socialization:
        "Paseos en horarios frescos, evitando sobreexfuerzo o calor intenso.",
      grooming:
        "Cepillado suave semanal y limpieza delicada de orejas y pliegues según indicación veterinaria.",
    },
  },
  {
    key: "chihuahua",
    displayName: "Chihuahua",
    subtitle: "Tamaño compacto, gran fidelidad y carácter decidido",
    adultWeightRange: "1.5 – 3.0 kg",
    heightRange: "15 – 23 cm a la cruz",
    lifeExpectancy: "14 – 18 años",
    coatType: "Pelo corto o pelo largo según variedad",
    temperamentSummary:
      "Muy leal a su persona de referencia, alerta y de gran longevidad.",
    bestFor: [
      "Hogares que buscan un ejemplar de talla reducida y larga compañía",
      "Rutinas tranquilas en casa con atención personalizada",
      "Cuidados delicados y manejo suave",
    ],
    metrics: [
      {
        label: "Fidelidad y apego",
        value: 95,
        note: "Forma un vínculo muy fuerte con quienes conviven a diario.",
      },
      {
        label: "Adaptación a espacio",
        value: 94,
        note: "Ideal para interiores por su talla compacta.",
      },
      {
        label: "Nivel de alerta",
        value: 85,
        note: "Atento a su entorno; se beneficia de guía serena.",
      },
      {
        label: "Nivel de energía",
        value: 72,
        note: "Ágil en casa; requiere caminatas suaves y seguras.",
      },
      {
        label: "Cuidado del manto",
        value: 82,
        note: "Sencillo; cepillado periódico y abrigo en días fríos si lo requiere.",
      },
    ],
    sizeComparison: [
      { name: "Chihuahua", range: "15–23 cm", heightPct: 52, isCurrent: true },
      { name: "Pequeño", range: "23–30 cm", heightPct: 75 },
      { name: "Mediano", range: "31–45 cm", heightPct: 95 },
    ],
    careGuide: {
      feeding:
        "Tomas frecuentes y porciones ajustadas a su tamaño pequeño para mantener energía estable.",
      socialization:
        "Manipulación suave y gradual para que se sienta seguro ante visitas y nuevos sonidos.",
      grooming:
        "Cepillado acorde al tipo de manto y protección frente a corrientes frías.",
    },
  },
];

function buildFallbackProfile(rawBreed: string): BreedProfile {
  const cleanLabel = rawBreed.trim() || "Raza del ejemplar";
  return {
    key: "custom",
    displayName: cleanLabel,
    subtitle: `Ficha informativa y guía de orientación · ${cleanLabel}`,
    adultWeightRange: "Según línea y genética del ejemplar",
    heightRange: "Según etapa de crecimiento y raza",
    lifeExpectancy: "10 – 16 años (estimado general)",
    coatType: "Según registro del ejemplar y etapa",
    temperamentSummary: `Ejemplar de la raza ${cleanLabel} con acompañamiento y cuidados adaptados a su etapa de cachorro.`,
    bestFor: [
      "Familias y tutores que buscan compañía y seguimiento responsable",
      "Adaptación progresiva al hogar con rutinas estables",
      "Control veterinario y plan de cuidados al día",
    ],
    metrics: [
      {
        label: "Adaptación al hogar",
        value: 88,
        note: "Se favorece con un espacio seguro, cama propia y rutinas claras.",
      },
      {
        label: "Sociabilidad y vínculo",
        value: 86,
        note: "Se fortalece con trato afectuoso, paciencia y constancia.",
      },
      {
        label: "Aprendizaje de rutinas",
        value: 85,
        note: "Responde favorablemente al refuerzo positivo diario.",
      },
      {
        label: "Nivel de energía",
        value: 75,
        note: "Equilibrio entre juego controlado y descanso reparador.",
      },
      {
        label: "Cuidado e higiene",
        value: 84,
        note: "Higiene periódica y controles preventivos al día.",
      },
    ],
    sizeComparison: [
      { name: "Cachorro", range: "Etapa actual", heightPct: 45, isCurrent: true },
      { name: "Juvenil", range: "Crecimiento", heightPct: 72 },
      { name: "Adulto", range: "Desarrollo", heightPct: 95 },
    ],
    careGuide: {
      feeding:
        "Mantener la dieta indicada para su edad y transición gradual si se realiza algún cambio supervisado.",
      socialization:
        "Introducir nuevos estímulos de forma gradual, respetando sus tiempos de descanso.",
      grooming:
        "Cepillado, limpieza e higiene acordes al tipo de manto y recomendaciones veterinarias.",
    },
  };
}

export function resolveBreedProfile(breedInput?: string): BreedProfile {
  const norm = normalizeText(breedInput ?? "");
  if (!norm) return buildFallbackProfile("Ejemplar");

  if (norm.includes("poodle") || norm.includes("caniche")) {
    return KNOWN_PROFILES[0];
  }
  if (norm.includes("pomeran") || norm.includes("spitz")) {
    return KNOWN_PROFILES[1];
  }
  if (norm.includes("french") || norm.includes("bulldog frances") || norm.includes("frances")) {
    return KNOWN_PROFILES[2];
  }
  if (norm.includes("chihuahua")) {
    return KNOWN_PROFILES[3];
  }

  return buildFallbackProfile(breedInput!.trim());
}

export function resolveExemplarPhotoUrl(
  multimedia?: MediaItem[] | null,
  datos?: Record<string, string> | null
): string | null {
  if (Array.isArray(multimedia) && multimedia.length > 0) {
    const firstImage = multimedia.find((m) => m.tipo === "image" && Boolean(m.url));
    if (firstImage?.url) return firstImage.url;
  }
  const candidateKeys = ["foto_url", "fotoUrl", "imagen_url", "imagenUrl", "foto"];
  if (datos) {
    for (const k of candidateKeys) {
      const val = datos[k]?.trim();
      if (val) return val;
    }
  }
  return null;
}
