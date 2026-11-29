"use client";
import { useCallback, useEffect, useState } from "react";
import { calculate, formatPct, formatWeight, fromQuery, recipeFromStyle, recipeText, sanitise, sizeLabel, toQuery, type Recipe, type Units } from "@/lib/dough";
import { STYLES, styleById } from "@/lib/styles";
import { track } from "@/lib/track";
import { BakePlan } from "./BakePlan";
import { Calculator, fermentLabel } from "./Calculator";
import { Card, Icon, Segmented, StyleIcon } from "./ui";

type Tab = "calc" | "bake" | "saved" | "guide";
type Saved = { id: string; name: string; savedAt: number; recipe: Recipe };

const KEY = "proofed:v1";
type Stored = { recipe?: Recipe; units?: Units; eatAt?: number; saved?: Saved[] };

function load(): Stored {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}") as Stored;
  } catch {
    return {};
  }
}

function defaultEat() {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  d.setHours(19, 0, 0, 0);
  return d;
}

export function ProofedApp() {
  const [recipe, setRecipe] = useState<Recipe>(() => recipeFromStyle(STYLES[0]));
  const [units, setUnits] = useState<Units>("g");
  const [eatAt, setEatAt] = useState<Date>(defaultEat);
  const [saved, setSaved] = useState<Saved[]>([]);
  const [tab, setTab] = useState<Tab>("calc");
  const [toast, setToast] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  // Load what this browser remembered, or a recipe from a shared link.
  useEffect(() => {
    const s = load();
    const shared = fromQuery(location.search);
    if (shared) {
      setRecipe(shared);
      history.replaceState(null, "", location.pathname);
      track("shared_recipe_opened", { style: shared.styleId });
    } else if (s.recipe) setRecipe(sanitise({ ...recipeFromStyle(styleById(s.recipe.styleId)), ...s.recipe }));
    if (s.units) setUnits(s.units);
    if (s.eatAt && s.eatAt > Date.now()) setEatAt(new Date(s.eatAt));
    if (s.saved) setSaved(s.saved);
    const t = new URLSearchParams(location.search).get("tab");
    if (t === "bake" || t === "saved" || t === "guide") setTab(t);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ recipe, units, eatAt: eatAt.getTime(), saved } satisfies Stored));
    } catch {
      // Private mode or full storage: the app still works, it just won't remember.
    }
  }, [recipe, units, eatAt, saved, ready]);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  }, []);

  const changeRecipe = (r: Recipe) => {
    if (r.styleId !== recipe.styleId) track("style_picked", { style: r.styleId });
    setRecipe(r);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(recipeText(recipe, units));
      flash("Recipe copied");
      track("recipe_copied", { style: recipe.styleId });
    } catch {
      flash("Couldn't copy on this device");
    }
  };

  const share = async () => {
    const url = `${location.origin}/?${toQuery(recipe)}`;
    const style = styleById(recipe.styleId);
    track("recipe_shared", { style: recipe.styleId });
    if (navigator.share) {
      try {
        await navigator.share({ title: `${style.name} pizza dough`, text: recipeText(recipe, units), url });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      flash("Link copied");
    } catch {
      flash("Couldn't share on this device");
    }
  };

  const save = () => {
    const style = styleById(recipe.styleId);
    const name = `${style.name}, ${recipe.count} × ${sizeLabel(recipe)}`;
    setSaved([{ id: String(Date.now()), name, savedAt: Date.now(), recipe }, ...saved].slice(0, 50));
    flash("Saved");
    track("recipe_saved", { style: recipe.styleId });
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: "calc", label: "Calculator" },
    { id: "bake", label: "Bake" },
    { id: "saved", label: "Saved" },
    { id: "guide", label: "Styles" },
  ];

  return (
    <div className="mx-auto flex min-h-dvh max-w-[440px] flex-col lg:max-w-5xl">
      <header className="flex items-center justify-between gap-3 px-4 pb-3 pt-[max(20px,env(safe-area-inset-top))] lg:px-6">
        <h1 className="font-display text-[22px] font-bold tracking-tight">
          proofed<span className="text-ember">.</span>
          <span className="sr-only"> pizza dough calculator</span>
        </h1>
        <nav aria-label="Main" className="no-print hidden gap-1 lg:flex">
          {tabs.map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id)} aria-current={tab === t.id ? "page" : undefined} className={`h-10 rounded-xl px-4 text-sm font-semibold ${tab === t.id ? "bg-card text-ember" : "text-muted hover:text-ink"}`}>
              {t.label}
            </button>
          ))}
        </nav>
        <div className="no-print w-[104px]">
          <Segmented
            small
            label="Units"
            value={units}
            onChange={setUnits}
            options={[
              { value: "g", label: "g" },
              { value: "oz", label: "oz" },
            ]}
          />
        </div>
      </header>

      <main className="flex-1 px-4 pb-28 lg:px-6 lg:pb-10">
        {tab === "calc" && <Calculator recipe={recipe} units={units} onChange={changeRecipe} onPlan={() => setTab("bake")} onCopy={copy} onShare={share} onSave={save} />}
        {tab === "bake" && <BakePlan recipe={recipe} units={units} eatAt={eatAt} onEatAt={setEatAt} onChange={changeRecipe} />}
        {tab === "saved" && (
          <SavedList
            saved={saved}
            units={units}
            onOpen={(s) => {
              setRecipe(sanitise(s.recipe));
              setTab("calc");
              track("recipe_opened", { style: s.recipe.styleId });
            }}
            onDelete={(id) => setSaved(saved.filter((s) => s.id !== id))}
            onRename={(id, name) => setSaved(saved.map((s) => (s.id === id ? { ...s, name } : s)))}
          />
        )}
        {tab === "guide" && (
          <Guide
            onPick={(id) => {
              changeRecipe(recipeFromStyle(styleById(id), { yeast: recipe.yeast, glutenFree: recipe.glutenFree, roomC: recipe.roomC }));
              setTab("calc");
            }}
          />
        )}
      </main>

      <nav aria-label="Main" className="no-print fixed inset-x-0 bottom-0 border-t border-edge bg-ground/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-[440px] justify-around">
          {tabs.map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id)} aria-current={tab === t.id ? "page" : undefined} className={`h-14 flex-1 text-xs ${tab === t.id ? "font-semibold text-ember" : "text-muted"}`}>
              {t.label}
            </button>
          ))}
        </div>
      </nav>

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 flex justify-center lg:bottom-8">
        {toast && <div className="rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-ground shadow-lg">{toast}</div>}
      </div>
    </div>
  );
}

function SavedList({ saved, units, onOpen, onDelete, onRename }: { saved: Saved[]; units: Units; onOpen: (s: Saved) => void; onDelete: (id: string) => void; onRename: (id: string, name: string) => void }) {
  if (!saved.length) {
    return (
      <Card className="p-6 text-center">
        <h2 className="font-display text-xl font-bold">Nothing saved yet</h2>
        <p className="mt-2 text-sm text-muted">Tap the bookmark on the calculator to keep a recipe here. Saved recipes stay on this device.</p>
      </Card>
    );
  }
  return (
    <ul className="grid gap-3 lg:grid-cols-2">
      {saved.map((s) => {
        const style = styleById(s.recipe.styleId);
        const t = calculate(s.recipe);
        return (
          <li key={s.id}>
            <Card className="flex items-center gap-3 p-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-raised">
                <StyleIcon id={style.id} shape={style.shape} active />
              </div>
              <div className="min-w-0 flex-1">
                <input
                  aria-label="Recipe name"
                  defaultValue={s.name}
                  onBlur={(e) => e.target.value.trim() && onRename(s.id, e.target.value.trim())}
                  className="w-full rounded-md bg-transparent font-semibold outline-none focus:ring-1 focus:ring-line"
                />
                <div className="text-xs text-muted">
                  {formatPct(t.hydration)} · {formatWeight(t.dough, units)} · {fermentLabel(s.recipe)}
                </div>
              </div>
              <button type="button" onClick={() => onOpen(s)} className="h-11 rounded-xl bg-ember px-4 text-sm font-bold text-on-ember">
                Open
              </button>
              <button type="button" aria-label={`Delete ${s.name}`} onClick={() => onDelete(s.id)} className="flex size-11 items-center justify-center rounded-xl text-muted hover:text-ink">
                <Icon name="trash" />
              </button>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}

function Guide({ onPick }: { onPick: (id: string) => void }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted">Every style loads its own starting numbers. Change anything you like afterwards, then save your version.</p>
      <ul className="grid gap-3 lg:grid-cols-2">
        {STYLES.map((s) => (
          <li key={s.id}>
            <Card className="flex h-full flex-col gap-3 p-5">
              <div className="flex items-center gap-3">
                <StyleIcon id={s.id} shape={s.shape} active />
                <h2 className="font-display text-lg font-bold">{s.name}</h2>
              </div>
              <p className="text-sm text-muted">{s.blurb}</p>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[13px]">
                <Row k="Hydration" v={`${s.hydration}%`} />
                <Row k="Salt" v={`${s.salt}%`} />
                <Row k="Oil" v={s.oil ? `${s.oil}%` : s.id === "detroit" ? "In the pan" : "None"} />
                <Row k="Sugar" v={s.sugar ? `${s.sugar}%` : "None"} />
                <Row k="Flour" v={s.flour.replace(" (add 10% cornmeal if you like)", "")} />
                <Row k="Fridge" v={`${s.coldHours}h`} />
                <Row k="Oven" v={`${s.ovenC}°C`} />
                <Row k="Bake" v={s.bakeMin < 3 ? "60 to 90 sec" : `${s.bakeMin} min`} />
              </dl>
              <button type="button" onClick={() => onPick(s.id)} className="mt-auto h-11 rounded-xl border border-line text-sm font-semibold hover:border-ember">
                Use {s.name}
              </button>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <>
      <dt className="text-muted">{k}</dt>
      <dd className="text-right font-semibold">{v}</dd>
    </>
  );
}
