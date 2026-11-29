# Proofed

Pizza dough calculator with built-in styles (Neapolitan, Contemporary, New York,
Detroit, Roman thin, Roman tray, Sicilian/Grandma, Chicago deep dish) and a bake-day
timeline worked back from when you want to eat.

- `src/lib/styles.ts` – the style presets
- `src/lib/dough.ts` – baker's percentage maths, yeast from fermentation time, poolish/biga, gluten free, share links
- `src/lib/plan.ts` – the bake-day timeline and calendar (.ics) export
- `src/components/` – the app (design B, "Dark oven")

Recipes, saved recipes and the plan stay in the visitor's browser; there is no
database. Installable as a PWA and works offline once opened.

```bash
npm install
npm run dev
npm test
```

Hosting: Firebase App Hosting (`apphosting.yaml`), in its own Firebase project.
