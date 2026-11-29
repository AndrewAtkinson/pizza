import { calculate, isRound, type Recipe } from "./dough.ts";
import { styleById } from "./styles.ts";

export type Step = {
  id: string;
  at: Date;
  title: string;
  detail: string;
  /** How long until the next step, in minutes. */
  minutes: number;
};

const H = 60;

/**
 * The bake day, worked backwards from when the pizza should be on the table.
 * Each step starts when the one before it ends.
 */
export function planSteps(r: Recipe, eatAt: Date): Step[] {
  const style = styleById(r.styleId);
  const t = calculate(r);
  const round = isRound(style);
  const bakeTotal = round && r.count > 1 ? style.bakeMin * r.count + 2 * (r.count - 1) : style.bakeMin;

  const parts: Omit<Step, "at">[] = [];
  if (t.preferment) {
    parts.push({ id: "preferment", title: `Make the ${t.preferment.name.toLowerCase()}`, detail: t.preferment.note, minutes: (r.method === "poolish" ? 14 : 18) * H });
  }
  parts.push({ id: "mix", title: "Mix and knead", detail: kneadDetail(r), minutes: 15 });
  if (r.bulkHours > 0) {
    parts.push({ id: "bulk", title: "Rest the dough", detail: "Covered, at room temperature", minutes: r.bulkHours * H });
  }
  if (r.coldHours > 0) {
    parts.push({
      id: "fridge",
      title: round ? `Ball and into the fridge` : "Into the fridge",
      detail: round ? `${r.count} ${r.count === 1 ? "ball" : "balls"} of ${Math.round(t.ball)} g, in a lidded tray or tubs` : "In a lightly oiled, covered tub",
      minutes: r.coldHours * H,
    });
  } else if (round) {
    parts.push({ id: "ball", title: "Divide and ball", detail: `${r.count} balls of ${Math.round(t.ball)} g`, minutes: 5 });
  }
  const proofMin = Math.max(r.proofHours * H, style.preheatMin);
  parts.push({ id: "shape", title: style.shapeStep, detail: style.shapeDetail, minutes: proofMin - style.preheatMin });
  parts.push({ id: "preheat", title: `Preheat to ${style.ovenC}°C`, detail: style.ovenNote, minutes: style.preheatMin });
  parts.push({ id: "bake", title: round && r.count > 1 ? "Top and bake, one at a time" : "Top and bake", detail: style.bakeDetail, minutes: bakeTotal });

  const total = parts.reduce((s, p) => s + p.minutes, 0);
  let at = eatAt.getTime() - total * 60_000;
  const steps: Step[] = [];
  // Times are shown to the nearest 5 minutes so the plan reads like a plan.
  const FIVE = 5 * 60_000;
  for (const p of parts) {
    steps.push({ ...p, at: new Date(Math.round(at / FIVE) * FIVE) });
    at += p.minutes * 60_000;
  }
  steps.push({ id: "eat", at: new Date(at), title: "Eat", detail: "Slice, serve, enjoy", minutes: 0 });
  return steps;
}

function kneadDetail(r: Recipe): string {
  if (r.glutenFree) return "Mix well for 3 minutes, gluten-free dough doesn't need kneading. It will look like a thick paste";
  if (r.hydration >= 72) return "Mix until no dry flour is left, then 3 sets of stretch and folds 15 minutes apart";
  return "Salt into the water first, then flour and yeast. Knead about 10 minutes until smooth";
}

/** Total time from the first step to eating, in hours. */
export function planHours(steps: Step[]): number {
  return (steps[steps.length - 1].at.getTime() - steps[0].at.getTime()) / 3_600_000;
}

/** A calendar file with one event per step and a reminder on each. */
export function toIcs(steps: Step[], title: string): string {
  const stamp = icsDate(new Date());
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Proofed//Bake plan//EN", "CALSCALE:GREGORIAN"];
  steps.forEach((s, i) => {
    if (s.id === "eat") return;
    const end = new Date(s.at.getTime() + Math.max(10, Math.min(s.minutes, 30)) * 60_000);
    lines.push(
      "BEGIN:VEVENT",
      `UID:${s.at.getTime()}-${i}@proofed`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${icsDate(s.at)}`,
      `DTEND:${icsDate(end)}`,
      `SUMMARY:${esc(`${title}: ${s.title}`)}`,
      `DESCRIPTION:${esc(s.detail)}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${esc(s.title)}`,
      "TRIGGER:PT0M",
      "END:VALARM",
      "END:VEVENT",
    );
  });
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

function icsDate(d: Date) {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function esc(s: string) {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}
