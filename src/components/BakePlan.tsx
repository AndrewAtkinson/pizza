"use client";
import { useEffect, useState } from "react";
import { calculate, clamp, formatWeight, sizeLabel, type Recipe, type Units } from "@/lib/dough";
import { planHours, planSteps, toIcs } from "@/lib/plan";
import { styleById } from "@/lib/styles";
import { track } from "@/lib/track";
import { Card, Icon } from "./ui";

type Props = {
  recipe: Recipe;
  units: Units;
  eatAt: Date;
  onEatAt: (d: Date) => void;
  onChange: (r: Recipe) => void;
};

const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function at(daysAhead: number, hour: number, from = new Date()) {
  const d = new Date(from);
  d.setDate(d.getDate() + daysAhead);
  d.setHours(hour, 0, 0, 0);
  return d;
}

function nextWeekday(day: number, hour: number) {
  const now = new Date();
  let add = (day - now.getDay() + 7) % 7;
  if (add === 0 && now.getHours() >= hour) add = 7;
  return at(add, hour);
}

function timeLabel(d: Date, now: Date) {
  const time = d.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true }).replace(":00", "").replace(" ", "");
  const days = Math.round((startOfDay(d) - startOfDay(now)) / 86_400_000);
  const day = days === 0 ? "Today" : days === 1 ? "Tomorrow" : days === -1 ? "Yesterday" : days > 1 && days < 7 ? DAY[d.getDay()] : d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  return { day, time };
}

function startOfDay(d: Date) {
  const c = new Date(d);
  c.setHours(0, 0, 0, 0);
  return c.getTime();
}

function toLocalInput(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function duration(min: number) {
  if (min < 60) return `${Math.round(min)} min`;
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function BakePlan({ recipe: r, units, eatAt, onEatAt, onChange }: Props) {
  const style = styleById(r.styleId);
  const t = calculate(r);
  const steps = planSteps(r, eatAt);
  const [now, setNow] = useState(() => new Date());
  const [done, setDone] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  const startsIn = steps[0].at.getTime() - now.getTime();
  const late = startsIn < -5 * 60_000;
  const currentIdx = steps.findIndex((s, i) => s.at <= now && (steps[i + 1]?.at ?? s.at) > now);
  const eat = timeLabel(eatAt, now);
  const hours = planHours(steps);

  // How many fridge hours fit before the eat time, if the plan started now.
  const fitCold = Math.floor((r.coldHours * 60 - (now.getTime() - steps[0].at.getTime()) / 60_000) / 60);

  const startNow = () => {
    onEatAt(new Date(now.getTime() + hours * 3_600_000 + 60_000));
    track("bake_started_now", { style: r.styleId });
  };

  const addToCalendar = () => {
    const blob = new Blob([toIcs(steps, `${style.name} pizza`)], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pizza-bake-${eatAt.toISOString().slice(0, 10)}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    track("bake_calendar_added", { style: r.styleId, steps: steps.length });
  };

  const quick = [
    { label: "Tonight 7pm", d: at(0, 19) },
    { label: "Tomorrow 7pm", d: at(1, 19) },
    { label: "Fri 7pm", d: nextWeekday(5, 19) },
    { label: "Sat 7pm", d: nextWeekday(6, 19) },
    { label: "Sun 1pm", d: nextWeekday(0, 13) },
  ].filter((q) => q.d > now);

  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-6">
      <div className="flex flex-col gap-4">
        <section className="rounded-[26px] bg-ember-deep p-5 ring-1 ring-ember/40">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[13px] text-ember-soft">Pizza on the table</span>
            <span className="rounded-lg bg-black/30 px-2.5 py-1 text-xs text-ember-soft">
              {style.name} · {r.count} × {sizeLabel(r)}
            </span>
          </div>
          <div className="mt-1 font-display text-[44px] font-bold leading-tight">
            {eat.day} {eat.time}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <label className="relative flex h-11 cursor-pointer items-center rounded-xl bg-ink px-4 text-sm font-semibold text-ground">
              Change time
              <input
                type="datetime-local"
                aria-label="Eat at"
                value={toLocalInput(eatAt)}
                onChange={(e) => {
                  const d = new Date(e.target.value);
                  if (!Number.isNaN(d.getTime())) onEatAt(d);
                }}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
            </label>
            <button type="button" onClick={startNow} className="h-11 rounded-xl border border-ember/50 px-4 text-sm font-semibold text-ink">
              Start now instead
            </button>
          </div>
          <div className="no-scrollbar -mx-1 mt-3 flex gap-2 overflow-x-auto px-1">
            {quick.map((q) => (
              <button key={q.label} type="button" onClick={() => onEatAt(q.d)} className="h-9 shrink-0 rounded-full bg-black/30 px-3 text-[13px] text-ember-soft hover:text-ink">
                {q.label}
              </button>
            ))}
          </div>
        </section>

        {late && (
          <Card className="border-ember/60 p-4 text-sm">
            <p className="font-semibold">This plan should have started {duration(-startsIn / 60_000)} ago.</p>
            <p className="mt-1 text-muted">
              {fitCold >= 4 && r.coldHours > 0
                ? `Cut the fridge time to ${fitCold}h and the yeast goes up to match, or pick a later time.`
                : "Pick a later time, or tap Start now instead."}
            </p>
            {fitCold >= 4 && r.coldHours > 0 && (
              <button type="button" onClick={() => onChange({ ...r, coldHours: fitCold })} className="mt-3 h-11 rounded-xl bg-ember px-4 font-semibold text-on-ember">
                Use {fitCold}h in the fridge
              </button>
            )}
          </Card>
        )}

        <Card className="p-4">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="fridge" className="text-sm">
              Time in the fridge
              <span className="block text-xs text-muted">Longer tastes better. Yeast adjusts to match.</span>
            </label>
            <span className="font-display text-xl font-bold tabular-nums">{r.coldHours}h</span>
          </div>
          <input
            id="fridge"
            type="range"
            min={0}
            max={96}
            step={4}
            value={r.coldHours}
            onChange={(e) => onChange({ ...r, coldHours: clamp(Number(e.target.value), 0, 96) })}
            className="mt-3 h-11 w-full"
          />
          <div className="flex justify-between text-[11px] text-muted">
            <span>Same day</span>
            <span>1 day</span>
            <span>2 days</span>
            <span>3 days</span>
            <span>4 days</span>
          </div>
        </Card>

        <div className="grid grid-cols-3 gap-2">
          <Mini label="Start" value={`${timeLabel(steps[0].at, now).day} ${timeLabel(steps[0].at, now).time}`} />
          <Mini label="Total time" value={duration(hours * 60)} />
          <Mini label="Dough" value={formatWeight(t.dough, units)} />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <Card className="p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-xl font-bold">Your timeline</h2>
            <span className="text-xs text-muted">Tap a step when it&rsquo;s done</span>
          </div>
          <ol className="mt-4">
            {steps.map((s, i) => {
              const isDone = done[s.id];
              const isNow = i === currentIdx && !isDone;
              const label = timeLabel(s.at, now);
              const last = i === steps.length - 1;
              return (
                <li key={s.id} className="flex gap-3.5">
                  <div className="flex flex-col items-center">
                    <button
                      type="button"
                      aria-label={isDone ? `Mark "${s.title}" not done` : `Mark "${s.title}" done`}
                      aria-pressed={!!isDone}
                      onClick={() => setDone({ ...done, [s.id]: !isDone })}
                      className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border-2 transition ${
                        isDone ? "border-ember bg-ember text-on-ember" : isNow ? "border-ember bg-ground" : "border-line bg-ground"
                      }`}
                    >
                      {isDone && <Icon name="check" size={14} />}
                    </button>
                    {!last && <span className={`w-0.5 flex-1 ${isDone ? "bg-ember/60" : "bg-edge"}`} />}
                  </div>
                  <div className={`min-w-0 ${last ? "" : "pb-5"} ${isDone ? "opacity-50" : ""}`}>
                    <div className={`text-xs font-semibold ${isNow ? "text-ember" : "text-muted"}`}>
                      {label.day} {label.time}
                      {isNow && " · now"}
                      {s.minutes >= 30 && !last && <span className="font-normal"> · {duration(s.minutes)}</span>}
                    </div>
                    <div className="text-[15px] font-semibold">{s.title}</div>
                    <div className="text-[13px] leading-snug text-muted">{s.detail}</div>
                  </div>
                </li>
              );
            })}
          </ol>
        </Card>
        <div className="no-print flex gap-2">
          <button type="button" onClick={addToCalendar} className="flex h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl bg-ember text-[15px] font-bold text-on-ember">
            <Icon name="calendar" /> Add reminders to calendar
          </button>
          <button type="button" aria-label="Print the plan" title="Print" onClick={() => window.print()} className="flex size-[52px] items-center justify-center rounded-2xl border border-line">
            <Icon name="print" />
          </button>
        </div>
      </div>
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="print-plain rounded-2xl border border-edge bg-card p-3">
      <div className="text-[11px] text-muted">{label}</div>
      <div className="mt-1 text-sm font-semibold">{value}</div>
    </div>
  );
}
