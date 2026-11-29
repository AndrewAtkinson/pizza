import { test } from "node:test";
import assert from "node:assert/strict";
import { calculate, fromQuery, recipeFromStyle, toQuery } from "./dough.ts";
import { planSteps } from "./plan.ts";
import { STYLES, styleById } from "./styles.ts";

const near = (a: number, b: number, tol: number) => assert.ok(Math.abs(a - b) <= tol, `${a} not within ${tol} of ${b}`);

test("every style adds up to the dough it asks for", () => {
  for (const s of STYLES) {
    const r = recipeFromStyle(s);
    const t = calculate(r);
    const sum = t.lines.reduce((n, l) => n + l.grams, 0);
    near(sum, t.dough, 0.5);
    if (t.dough2) near(t.dough2.reduce((n, l) => n + l.grams, 0), t.dough, 0.5);
    assert.ok(t.dough2 ? t.dough2.every((l) => l.grams >= 0) : true, s.id);
  }
});

test("Neapolitan 11 inch balls are about 260 g", () => {
  const t = calculate(recipeFromStyle(styleById("neapolitan")));
  near(t.ball, 260, 3);
  near(t.lines[1].grams / t.flour, 0.62, 0.001);
});

test("New York 16 inch balls are about 485 g", () => {
  near(calculate(recipeFromStyle(styleById("new-york"))).ball, 485, 3);
});

test("more time means less yeast", () => {
  const base = recipeFromStyle(styleById("new-york"));
  const quick = calculate({ ...base, coldHours: 0, bulkHours: 2, proofHours: 1 });
  const slow = calculate(base);
  assert.ok(quick.lines.find((l) => l.key === "yeast")!.pct > slow.lines.find((l) => l.key === "yeast")!.pct);
});

test("fresh yeast is three times instant", () => {
  const base = recipeFromStyle(styleById("neapolitan"));
  const i = calculate(base).lines.find((l) => l.key === "yeast")!.pct;
  const f = calculate({ ...base, yeast: "fresh" }).lines.find((l) => l.key === "yeast")!.pct;
  near(f / i, 3, 0.001);
});

test("sourdough still adds up", () => {
  const r = { ...recipeFromStyle(styleById("neapolitan")), yeast: "sourdough" as const };
  const t = calculate(r);
  near(t.lines.reduce((n, l) => n + l.grams, 0), t.dough, 0.5);
});

test("share links round-trip", () => {
  const r = { ...recipeFromStyle(styleById("detroit")), count: 3, glutenFree: true, hydration: 72 };
  assert.deepEqual(fromQuery(toQuery(r)), r);
});

test("plan ends at the eat time and starts earlier", () => {
  const r = recipeFromStyle(styleById("detroit"));
  const eat = new Date("2026-12-05T19:00:00Z");
  const steps = planSteps(r, eat);
  assert.equal(steps.at(-1)!.at.getTime(), eat.getTime());
  for (let i = 1; i < steps.length; i++) assert.ok(steps[i].at >= steps[i - 1].at);
  assert.ok(eat.getTime() - steps[0].at.getTime() > 20 * 3_600_000);
});
