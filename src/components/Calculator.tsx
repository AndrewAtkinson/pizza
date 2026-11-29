"use client";
import { useState } from "react";
import {
  calculate,
  clamp,
  formatPct,
  formatWeight,
  isRound,
  recipeFromStyle,
  sizeLabel,
  teaspoons,
  YEAST_LABEL,
  type Line,
  type Recipe,
  type Units,
  type YeastType,
} from "@/lib/dough";
import { STYLES, styleById, type Method } from "@/lib/styles";
import { Card, Icon, Segmented, Stepper, StyleIcon } from "./ui";

type Props = {
  recipe: Recipe;
  units: Units;
  onChange: (r: Recipe) => void;
  onPlan: () => void;
  onCopy: () => void;
  onShare: () => void;
  onSave: () => void;
};

export function Calculator({ recipe: r, units, onChange, onPlan, onCopy, onShare, onSave }: Props) {
  const style = styleById(r.styleId);
  const t = calculate(r);
  const round = isRound(style);
  const [tuning, setTuning] = useState(false);
  const set = (patch: Partial<Recipe>) => onChange({ ...r, ...patch });

  const pickStyle = (id: string) => {
    if (id === r.styleId) return;
    onChange(recipeFromStyle(styleById(id), { yeast: r.yeast, glutenFree: r.glutenFree, roomC: r.roomC }));
  };

  // Round sizes step through the style's list; pans step through named pans.
  const stepSize = (dir: 1 | -1) => {
    if (round) {
      const list = style.sizes as number[];
      const i = list.indexOf(r.d);
      const next = i === -1 ? clamp(r.d + dir, 6, 24) : list[clamp(i + dir, 0, list.length - 1)];
      set({ d: next });
    } else {
      const list = style.sizes as { w: number; l: number }[];
      const i = list.findIndex((s) => s.w === r.w && s.l === r.l);
      const next = list[clamp((i === -1 ? 0 : i) + dir, 0, list.length - 1)];
      set({ w: next.w, l: next.l });
    }
  };

  const hydrationShown = t.hydration;
  const ring = 2 * Math.PI * 56;
  const fill = (clamp(hydrationShown, 45, 95) - 45) / 50;

  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-6">
      <div className="flex flex-col gap-4">
        <div className="no-print grid grid-cols-4 gap-2" role="radiogroup" aria-label="Pizza style">
          {STYLES.map((s) => {
            const on = s.id === r.styleId;
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => pickStyle(s.id)}
                className={`flex h-[84px] flex-col items-center justify-center gap-1.5 rounded-2xl px-1 text-[11px] leading-tight ${
                  on ? "border-2 border-ember bg-ember-deep font-semibold text-ink" : "border border-edge bg-card font-medium text-muted hover:text-ink"
                }`}
              >
                <StyleIcon id={s.id} shape={s.shape} active={on} />
                <span className="text-center">{s.short}</span>
              </button>
            );
          })}
        </div>

        <Card className="flex items-center gap-5 p-5">
          <div className="relative size-[132px] shrink-0">
            <svg width="132" height="132" viewBox="0 0 132 132" aria-hidden="true">
              <circle cx="66" cy="66" r="56" fill="none" stroke="var(--color-edge)" strokeWidth="12" />
              <circle
                cx="66"
                cy="66"
                r="56"
                fill="none"
                stroke="var(--color-ember)"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={`${ring * fill} ${ring}`}
                transform="rotate(-90 66 66)"
                className="transition-all"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-[34px] font-bold tabular-nums">{formatPct(hydrationShown)}</span>
              <span className="text-[11px] text-muted">hydration</span>
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-2.5">
            <div>
              <div className="text-[11px] text-muted">{round ? "Dough balls" : r.count === 1 ? "Pan" : "Pans"}</div>
              <div className="font-display text-[22px] font-bold">
                {r.count} × {sizeLabel(r)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-muted">{round ? "Each ball" : "Dough per pan"}</div>
              <div className="font-display text-[22px] font-bold">{formatWeight(t.ball, units)}</div>
            </div>
            <div className="text-xs text-ember-soft">{style.blurb.split(".")[0]}</div>
          </div>
        </Card>

        <div className="no-print grid grid-cols-2 gap-2">
          <Stepper
            label={round ? "Pizzas" : "Pans"}
            value={r.count}
            onDown={() => set({ count: clamp(r.count - 1, 1, 50) })}
            onUp={() => set({ count: clamp(r.count + 1, 1, 50) })}
            downLabel="Fewer"
            upLabel="More"
          />
          <Stepper label={round ? "Size" : "Pan size"} value={sizeLabel(r)} onDown={() => stepSize(-1)} onUp={() => stepSize(1)} downLabel="Smaller" upLabel="Bigger" />
        </div>

        <div className="no-print flex flex-col gap-3 rounded-[22px] border border-edge bg-card p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-muted">Hydration</span>
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Less water" onClick={() => set({ hydration: clamp(r.hydration - 1, 45, 95) })} className="size-11 rounded-xl bg-raised text-xl font-semibold">
                −
              </button>
              <span className="w-12 text-center font-display text-lg font-bold tabular-nums">{r.hydration}%</span>
              <button type="button" aria-label="More water" onClick={() => set({ hydration: clamp(r.hydration + 1, 45, 95) })} className="size-11 rounded-xl bg-raised text-xl font-semibold">
                +
              </button>
            </div>
          </div>
          <Segmented
            label="Thickness"
            value={r.thickness}
            onChange={(v) => set({ thickness: v })}
            options={[
              { value: "thin", label: "Thinner" },
              { value: "regular", label: "Regular" },
              { value: "thick", label: "Thicker" },
            ]}
          />
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1 text-xs text-muted">
              Yeast
              <select value={r.yeast} onChange={(e) => set({ yeast: e.target.value as YeastType })} className="h-11 rounded-xl border border-edge bg-raised px-3 text-sm font-semibold text-ink">
                {(Object.keys(YEAST_LABEL) as YeastType[]).map((y) => (
                  <option key={y} value={y}>
                    {YEAST_LABEL[y].replace(" yeast", "")}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs text-muted">
              Method
              <select
                value={r.yeast === "sourdough" ? "direct" : r.method}
                disabled={r.yeast === "sourdough"}
                onChange={(e) => set({ method: e.target.value as Method })}
                className="h-11 rounded-xl border border-edge bg-raised px-3 text-sm font-semibold text-ink disabled:opacity-50"
              >
                <option value="direct">Direct</option>
                <option value="poolish">Poolish</option>
                <option value="biga">Biga</option>
              </select>
            </label>
          </div>
          <label className="flex min-h-11 items-center justify-between gap-3 text-sm">
            <span>
              Gluten free
              <span className="block text-xs text-muted">GF flour blend, +10% water, psyllium to bind</span>
            </span>
            <input type="checkbox" checked={r.glutenFree} onChange={(e) => set({ glutenFree: e.target.checked })} className="size-6 accent-[var(--color-ember)]" />
          </label>
          <button type="button" onClick={() => setTuning(!tuning)} aria-expanded={tuning} className="h-11 rounded-xl border border-line text-sm font-semibold text-muted hover:text-ink">
            {tuning ? "Hide fine-tuning" : "Fine-tune salt, oil, sugar and timings"}
          </button>
          {tuning && (
            <div className="grid grid-cols-2 gap-2">
              <Tune label="Salt" unit="%" value={r.salt} step={0.1} min={0} max={5} onChange={(v) => set({ salt: v })} />
              <Tune label="Oil" unit="%" value={r.oil} step={0.5} min={0} max={25} onChange={(v) => set({ oil: v })} />
              <Tune label="Sugar" unit="%" value={r.sugar} step={0.5} min={0} max={10} onChange={(v) => set({ sugar: v })} />
              <Tune label="Room temp" unit="°C" value={r.roomC} step={1} min={15} max={30} onChange={(v) => set({ roomC: v })} />
              <Tune label="First rest" unit="h" value={r.bulkHours} step={0.5} min={0} max={24} onChange={(v) => set({ bulkHours: v })} />
              <Tune label="Fridge" unit="h" value={r.coldHours} step={4} min={0} max={96} onChange={(v) => set({ coldHours: v })} />
              <Tune label="Before baking" unit="h" value={r.proofHours} step={0.5} min={0} max={12} onChange={(v) => set({ proofHours: v })} />
              {r.method !== "direct" && r.yeast !== "sourdough" && (
                <Tune label={`Flour in ${r.method}`} unit="%" value={r.prefermentPct} step={5} min={10} max={100} onChange={(v) => set({ prefermentPct: v })} />
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-3 gap-2">
          <Fact label="Ferment" value={fermentLabel(r)} />
          <Fact label="Oven" value={`${style.ovenC}°C`} />
          <Fact label="Flour" value={r.glutenFree ? "Gluten free" : style.flour.replace(" flour", "").replace(" (add 10% cornmeal if you like)", "")} />
        </div>

        {t.preferment ? (
          <>
            <Ingredients title={`${t.preferment.name}, ${t.preferment.hours} ahead`} lines={t.preferment.lines} units={units} yeast={r.yeast} hidePct />
            <Ingredients title="Final dough" lines={t.dough2!} units={units} yeast={r.yeast} hidePct />
          </>
        ) : (
          <Ingredients lines={t.lines} units={units} yeast={r.yeast} />
        )}
        <div className="flex justify-between px-1 text-sm text-muted">
          <span>Total dough</span>
          <span className="font-semibold text-ink">{formatWeight(t.dough, units)}</span>
        </div>

        <div className="no-print flex gap-2">
          <button type="button" onClick={onPlan} className="h-[52px] flex-1 rounded-2xl bg-ember text-[15px] font-bold text-on-ember active:scale-[0.98]">
            Plan the bake
          </button>
          <IconButton label="Copy recipe" onClick={onCopy} icon="copy" />
          <IconButton label="Share recipe" onClick={onShare} icon="share" />
          <IconButton label="Save recipe" onClick={onSave} icon="save" />
        </div>

        <Card className="p-5">
          <h2 className="font-display text-lg font-bold">Good to know</h2>
          <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5 text-sm text-muted">
            {style.tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
            <li>Toppings: {style.extras}.</li>
            {r.glutenFree && <li>Gluten-free dough is a paste, not a ball. Shape it with wet hands on baking paper.</li>}
          </ul>
        </Card>
      </div>
    </div>
  );
}

export function fermentLabel(r: Recipe) {
  const room = r.bulkHours + r.proofHours;
  if (r.coldHours === 0) return `${room}h room`;
  return `${r.coldHours}h cold`;
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="print-plain rounded-2xl border border-edge bg-card p-3">
      <div className="text-[11px] text-muted">{label}</div>
      <div className="mt-1 text-sm font-semibold leading-snug">{value}</div>
    </div>
  );
}

function Ingredients({ title, lines, units, yeast, hidePct }: { title?: string; lines: Line[]; units: Units; yeast: YeastType; hidePct?: boolean }) {
  return (
    <Card className="px-5 py-1.5">
      {title && <h2 className="pt-3 text-xs font-semibold uppercase tracking-wider text-ember-soft">{title}</h2>}
      <ul>
        {lines.map((l, i) => {
          const tsp = teaspoons(l, yeast);
          return (
            <li key={l.key} className={`flex items-center justify-between gap-3 py-3.5 ${i < lines.length - 1 ? "border-b border-edge" : ""}`}>
              <span className="min-w-0">
                {l.name}
                {(tsp || l.note) && <span className="block text-xs text-muted">{[tsp ? `about ${tsp}` : null, l.note].filter(Boolean).join(" · ")}</span>}
              </span>
              <span className="flex shrink-0 items-baseline gap-3.5">
                {!hidePct && l.pct > 0 && <span className="text-xs text-muted">{formatPct(l.pct)}</span>}
                <span className="font-display text-xl font-bold tabular-nums">{formatWeight(l.grams, units)}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function Tune({ label, unit, value, step, min, max, onChange }: { label: string; unit: string; value: number; step: number; min: number; max: number; onChange: (v: number) => void }) {
  const fix = (v: number) => Math.round(clamp(v, min, max) * 10) / 10;
  return (
    <div className="rounded-xl bg-raised p-2.5">
      <div className="text-[11px] text-muted">{label}</div>
      <div className="mt-1 flex items-center justify-between">
        <button type="button" aria-label={`Less ${label.toLowerCase()}`} onClick={() => onChange(fix(value - step))} className="size-11 rounded-lg text-lg font-semibold hover:bg-line">
          −
        </button>
        <span className="text-sm font-bold tabular-nums">
          {value}
          {unit}
        </span>
        <button type="button" aria-label={`More ${label.toLowerCase()}`} onClick={() => onChange(fix(value + step))} className="size-11 rounded-lg text-lg font-semibold hover:bg-line">
          +
        </button>
      </div>
    </div>
  );
}

function IconButton({ label, onClick, icon }: { label: string; onClick: () => void; icon: "copy" | "share" | "save" }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className="flex size-[52px] items-center justify-center rounded-2xl border border-line text-ink hover:bg-card">
      <Icon name={icon} />
    </button>
  );
}
