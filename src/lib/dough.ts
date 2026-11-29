import { styleById, type Method, type Style } from "./styles.ts";

export type YeastType = "instant" | "active" | "fresh" | "sourdough";
export type Thickness = "thin" | "regular" | "thick";
export type Units = "g" | "oz";

/** Everything the person can change. Kept small so it fits in a share link. */
export type Recipe = {
  styleId: string;
  count: number;
  /** Round: diameter in inches. Pans: width and length in inches. */
  d: number;
  w: number;
  l: number;
  thickness: Thickness;
  hydration: number;
  salt: number;
  oil: number;
  sugar: number;
  yeast: YeastType;
  method: Method;
  /** Share of the flour that goes into the poolish or biga. */
  prefermentPct: number;
  glutenFree: boolean;
  bulkHours: number;
  coldHours: number;
  proofHours: number;
  roomC: number;
};

export function recipeFromStyle(style: Style, keep?: Partial<Recipe>): Recipe {
  return {
    styleId: style.id,
    count: keep?.count ?? style.count,
    d: style.size.d ?? 12,
    w: style.size.w ?? 10,
    l: style.size.l ?? 14,
    thickness: "regular",
    hydration: style.hydration,
    salt: style.salt,
    oil: style.oil,
    sugar: style.sugar,
    yeast: keep?.yeast ?? "instant",
    method: style.method,
    prefermentPct: 30,
    glutenFree: keep?.glutenFree ?? false,
    bulkHours: style.bulkHours,
    coldHours: style.coldHours,
    proofHours: style.proofHours,
    roomC: keep?.roomC ?? 21,
  };
}

export const THICKNESS: Record<Thickness, number> = { thin: 0.85, regular: 1, thick: 1.15 };

export function isRound(style: Style) {
  return style.shape === "round" || style.shape === "deep";
}

export function areaSqIn(style: Style, r: Pick<Recipe, "d" | "w" | "l">) {
  return isRound(style) ? Math.PI * (r.d / 2) ** 2 : r.w * r.l;
}

/** Dough for one pizza or pan, in grams. */
export function ballWeight(r: Recipe): number {
  const style = styleById(r.styleId);
  return Math.round(areaSqIn(style, r) * style.gramsPerSqIn * THICKNESS[r.thickness]);
}

/**
 * How long the dough really ferments, as hours at 21°C. A fridge at about 4°C
 * works roughly ten times slower, and yeast about doubles its speed every 9°C.
 */
export function effectiveHours(r: Pick<Recipe, "bulkHours" | "coldHours" | "proofHours" | "roomC">) {
  const room = (r.bulkHours + r.proofHours) * 2 ** ((r.roomC - 21) / 9);
  return Math.max(0.5, room + r.coldHours * 0.1);
}

/** Instant yeast as a baker's %, from how long the dough ferments. */
export function instantYeastPct(r: Recipe): number {
  const pct = 2.2 / effectiveHours(r) ** 1.1;
  return clamp(pct, 0.02, 2);
}

export const YEAST_FACTOR: Record<Exclude<YeastType, "sourdough">, number> = { instant: 1, active: 1.25, fresh: 3 };
export const YEAST_LABEL: Record<YeastType, string> = {
  instant: "Instant yeast",
  active: "Active dry yeast",
  fresh: "Fresh yeast",
  sourdough: "Sourdough starter",
};

/** Sourdough starter (100% hydration) as a % of the flour. */
export function starterPct(r: Recipe): number {
  return clamp(60 / effectiveHours(r), 3, 30);
}

export type Line = { key: string; name: string; grams: number; pct: number; note?: string };
export type Totals = {
  ball: number;
  dough: number;
  flour: number;
  water: number;
  hydration: number;
  lines: Line[];
  preferment?: { name: string; lines: Line[]; hours: string; note: string };
  dough2?: Line[];
};

/** Works out every ingredient. Amounts are in grams, before rounding for display. */
export function calculate(r: Recipe): Totals {
  const style = styleById(r.styleId);
  const ball = ballWeight(r);
  const dough = ball * r.count;
  const hydration = r.glutenFree ? r.hydration + 10 : r.hydration;
  const psyllium = r.glutenFree ? 2 : 0;

  let yeastPct = 0;
  let starter = 0;
  if (r.yeast === "sourdough") starter = starterPct(r);
  else yeastPct = instantYeastPct(r) * YEAST_FACTOR[r.yeast];

  // Starter is half flour and half water, so it counts toward both.
  const pctTotal = 100 + hydration + r.salt + r.oil + r.sugar + yeastPct + psyllium;
  const flour = dough / (pctTotal / 100);
  const water = (flour * hydration) / 100;

  const flourName = r.glutenFree ? "Gluten-free bread flour blend" : style.flour;
  const lines: Line[] = [
    { key: "flour", name: flourName, grams: flour, pct: 100 },
    { key: "water", name: "Water", grams: water, pct: hydration },
    { key: "salt", name: "Salt", grams: (flour * r.salt) / 100, pct: r.salt },
  ];
  if (r.oil > 0) lines.push({ key: "oil", name: style.id === "deep-dish" ? "Melted butter or oil" : "Olive oil", grams: (flour * r.oil) / 100, pct: r.oil });
  if (r.sugar > 0) lines.push({ key: "sugar", name: "Sugar", grams: (flour * r.sugar) / 100, pct: r.sugar });
  if (psyllium) lines.push({ key: "psyllium", name: "Psyllium husk powder", grams: (flour * psyllium) / 100, pct: psyllium });
  if (r.yeast === "sourdough") {
    lines.push({ key: "yeast", name: "Sourdough starter", grams: (flour * starter) / 100, pct: starter, note: "Active, 100% hydration. Its flour and water are already counted." });
  } else {
    lines.push({ key: "yeast", name: YEAST_LABEL[r.yeast], grams: (flour * yeastPct) / 100, pct: yeastPct });
  }

  const totals: Totals = { ball, dough, flour, water, hydration, lines };

  // Starter replaces part of the flour and water so the totals still add up.
  if (r.yeast === "sourdough") {
    const s = (flour * starter) / 100;
    totals.lines = lines.map((l) => (l.key === "flour" || l.key === "water" ? { ...l, grams: l.grams - s / 2 } : l));
    totals.lines[0].note = "Plus the flour in the starter";
  }

  if (r.method !== "direct" && r.yeast !== "sourdough") {
    const pFlour = (flour * r.prefermentPct) / 100;
    const pHyd = r.method === "poolish" ? 100 : 50;
    const pWater = Math.min(water, (pFlour * pHyd) / 100);
    const yeastLine = totals.lines.find((l) => l.key === "yeast")!;
    // A pinch of yeast in the preferment, the rest goes in the final dough.
    const pYeast = Math.min(yeastLine.grams, (pFlour * 0.1 * YEAST_FACTOR[r.yeast as Exclude<YeastType, "sourdough">]) / 100);
    totals.preferment = {
      name: r.method === "poolish" ? "Poolish" : "Biga",
      hours: r.method === "poolish" ? "12 to 16 hours" : "16 to 24 hours",
      note: r.method === "poolish" ? "Stir to a thick batter, cover, leave at room temperature" : "Mix to a rough, shaggy dough, cover, leave somewhere cool (16 to 18°C)",
      lines: [
        { key: "flour", name: flourName, grams: pFlour, pct: r.prefermentPct },
        { key: "water", name: "Water", grams: pWater, pct: (pWater / flour) * 100 },
        { key: "yeast", name: yeastLine.name, grams: pYeast, pct: (pYeast / flour) * 100 },
      ],
    };
    totals.dough2 = [
      { key: "preferment", name: `All the ${totals.preferment.name.toLowerCase()}`, grams: pFlour + pWater + pYeast, pct: 0 },
      ...totals.lines.map((l) => {
        if (l.key === "flour") return { ...l, grams: l.grams - pFlour };
        if (l.key === "water") return { ...l, grams: l.grams - pWater };
        if (l.key === "yeast") return { ...l, grams: l.grams - pYeast };
        return l;
      }),
    ];
  }
  return totals;
}

// Rough weights of a level teaspoon, for small amounts.
const TSP: Record<string, number> = { salt: 6, sugar: 4.2, oil: 4.5, psyllium: 3.5, instant: 3.1, active: 3.5 };

export function teaspoons(line: Line, yeast: YeastType): string | null {
  const per = line.key === "yeast" ? TSP[yeast] : TSP[line.key];
  if (!per || line.grams > 40) return null;
  const tsp = line.grams / per;
  if (tsp < 0.1) return "a pinch";
  if (tsp >= 3) return `${roundTo(tsp / 3, 0.25)} tbsp`;
  return `${roundTo(tsp, 0.25)} tsp`;
}

export function formatWeight(grams: number, units: Units): string {
  if (units === "oz") {
    const oz = grams / 28.3495;
    return `${oz < 1 ? oz.toFixed(2) : oz < 10 ? oz.toFixed(1) : Math.round(oz)} oz`;
  }
  if (grams < 10) return `${(Math.round(grams * 10) / 10).toFixed(1)} g`;
  return `${Math.round(grams).toLocaleString("en-GB")} g`;
}

export function formatPct(p: number) {
  if (p === 0) return "";
  if (p < 1) return `${Math.round(p * 100) / 100}%`;
  return `${Math.round(p * 10) / 10}%`;
}

export function sizeLabel(r: Recipe): string {
  const style = styleById(r.styleId);
  if (isRound(style)) return `${r.d}″`;
  const named = (style.sizes as { w: number; l: number; label: string }[]).find((s) => s.w === r.w && s.l === r.l);
  return named?.label ?? `${r.w} × ${r.l}″`;
}

/** Plain text for "Copy recipe". */
export function recipeText(r: Recipe, units: Units): string {
  const style = styleById(r.styleId);
  const t = calculate(r);
  const out: string[] = [];
  const what = isRound(style) ? `${r.count} × ${sizeLabel(r)} pizzas` : `${r.count} × ${sizeLabel(r)} ${r.count === 1 ? "pan" : "pans"}`;
  out.push(`${style.name} dough, ${what} (${formatWeight(t.ball, units)} each)`);
  out.push(`Hydration ${formatPct(t.hydration)}`);
  out.push("");
  if (t.preferment) {
    out.push(`${t.preferment.name} (${t.preferment.hours} ahead):`);
    for (const l of t.preferment.lines) out.push(`- ${l.name}: ${formatWeight(l.grams, units)}`);
    out.push("", "Final dough:");
    for (const l of t.dough2!) out.push(`- ${l.name}: ${formatWeight(l.grams, units)}`);
  } else {
    for (const l of t.lines) out.push(`- ${l.name}: ${formatWeight(l.grams, units)}${l.pct ? ` (${formatPct(l.pct)})` : ""}`);
  }
  out.push("", `Total dough: ${formatWeight(t.dough, units)}`);
  out.push(`Ferment: ${r.bulkHours}h at room temperature, ${r.coldHours}h in the fridge, ${r.proofHours}h before baking`);
  out.push(`Bake: ${style.ovenC}°C, ${style.ovenNote.toLowerCase()}`);
  return out.join("\n");
}

// --- Share links -----------------------------------------------------------

const KEYS: (keyof Recipe)[] = ["styleId", "count", "d", "w", "l", "thickness", "hydration", "salt", "oil", "sugar", "yeast", "method", "prefermentPct", "glutenFree", "bulkHours", "coldHours", "proofHours", "roomC"];
const SHORT = ["s", "n", "d", "w", "l", "t", "h", "sa", "o", "su", "y", "m", "p", "gf", "b", "c", "pr", "rt"];

export function toQuery(r: Recipe): string {
  const q = new URLSearchParams();
  KEYS.forEach((k, i) => q.set(SHORT[i], String(k === "glutenFree" ? (r[k] ? 1 : 0) : r[k])));
  return q.toString();
}

export function fromQuery(search: string): Recipe | null {
  const q = new URLSearchParams(search);
  const id = q.get("s");
  if (!id) return null;
  const base = recipeFromStyle(styleById(id));
  const out = { ...base } as Record<string, unknown>;
  KEYS.forEach((k, i) => {
    const v = q.get(SHORT[i]);
    if (v == null) return;
    const def = base[k];
    if (typeof def === "number") {
      const n = Number(v);
      if (Number.isFinite(n)) out[k] = n;
    } else if (typeof def === "boolean") out[k] = v === "1";
    else out[k] = v;
  });
  return sanitise(out as Recipe);
}

/** Keeps numbers in sensible ranges, whatever a link or old save says. */
export function sanitise(r: Recipe): Recipe {
  const base = recipeFromStyle(styleById(r.styleId));
  const pick = <T extends string>(v: string, ok: readonly T[], d: T): T => (ok.includes(v as T) ? (v as T) : d);
  return {
    ...r,
    styleId: base.styleId,
    count: clamp(Math.round(r.count), 1, 50),
    d: clamp(r.d, 6, 24),
    w: clamp(r.w, 6, 24),
    l: clamp(r.l, 6, 30),
    thickness: pick(r.thickness, ["thin", "regular", "thick"], "regular"),
    hydration: clamp(r.hydration, 45, 95),
    salt: clamp(r.salt, 0, 5),
    oil: clamp(r.oil, 0, 25),
    sugar: clamp(r.sugar, 0, 10),
    yeast: pick(r.yeast, ["instant", "active", "fresh", "sourdough"], "instant"),
    method: pick(r.method, ["direct", "poolish", "biga"], "direct"),
    prefermentPct: clamp(r.prefermentPct, 10, 100),
    glutenFree: Boolean(r.glutenFree),
    bulkHours: clamp(r.bulkHours, 0, 24),
    coldHours: clamp(r.coldHours, 0, 96),
    proofHours: clamp(r.proofHours, 0, 12),
    roomC: clamp(r.roomC, 15, 30),
  };
}

export function clamp(n: number, lo: number, hi: number) {
  if (!Number.isFinite(n)) return lo;
  return Math.min(hi, Math.max(lo, n));
}

function roundTo(n: number, step: number) {
  return Math.round(n / step) * step;
}
