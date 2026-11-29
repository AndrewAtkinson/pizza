"use client";
import type { ReactNode } from "react";
import type { Shape } from "@/lib/styles";

/** The little pizza-shape drawing on each style button. */
export function StyleIcon({ id, shape, active }: { id: string; shape: Shape; active: boolean }) {
  const c = active ? "var(--color-ember)" : "var(--color-muted)";
  const common = { width: 30, height: 30, viewBox: "0 0 30 30", "aria-hidden": true } as const;
  switch (id) {
    case "neapolitan":
      return (
        <svg {...common}>
          <circle cx="15" cy="15" r="12" fill="none" stroke={c} strokeWidth="3" />
          <circle cx="11" cy="12" r="1.6" fill={c} />
          <circle cx="18" cy="17" r="1.6" fill={c} />
        </svg>
      );
    case "contemporary":
      return (
        <svg {...common}>
          <circle cx="15" cy="15" r="11.5" fill="none" stroke={c} strokeWidth="5" />
        </svg>
      );
    case "new-york":
      return (
        <svg {...common}>
          <circle cx="15" cy="15" r="13" fill="none" stroke={c} strokeWidth="1.8" />
          <path d="M15 2v26M2 15h26M5.8 5.8l18.4 18.4M24.2 5.8 5.8 24.2" stroke={c} strokeWidth="1" />
        </svg>
      );
    case "roman-tonda":
      return (
        <svg {...common}>
          <circle cx="15" cy="15" r="13" fill="none" stroke={c} strokeWidth="1.2" />
          <circle cx="15" cy="15" r="9" fill="none" stroke={c} strokeWidth="0.8" strokeDasharray="2 3" />
        </svg>
      );
    case "deep-dish":
      return (
        <svg {...common}>
          <circle cx="15" cy="15" r="12" fill="none" stroke={c} strokeWidth="1.5" />
          <circle cx="15" cy="15" r="8.5" fill="none" stroke={c} strokeWidth="3" />
        </svg>
      );
    case "roman-teglia":
      return (
        <svg {...common}>
          <rect x="2" y="8" width="26" height="14" rx="7" fill="none" stroke={c} strokeWidth="3" />
        </svg>
      );
    case "sicilian":
      return (
        <svg {...common}>
          <rect x="4" y="4" width="22" height="22" rx="1.5" fill="none" stroke={c} strokeWidth="3" />
          <path d="M15 4v22M4 15h22" stroke={c} strokeWidth="1" />
        </svg>
      );
    default:
      return shape === "pan" ? (
        <svg {...common}>
          <rect x="4" y="7" width="22" height="16" rx="2" fill="none" stroke={c} strokeWidth="3" />
        </svg>
      ) : (
        <svg {...common}>
          <circle cx="15" cy="15" r="12" fill="none" stroke={c} strokeWidth="3" />
        </svg>
      );
  }
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`print-plain rounded-[22px] border border-edge bg-card ${className}`}>{children}</section>;
}

export function Stepper({
  label,
  value,
  onDown,
  onUp,
  downLabel,
  upLabel,
}: {
  label: string;
  value: ReactNode;
  onDown: () => void;
  onUp: () => void;
  downLabel: string;
  upLabel: string;
}) {
  return (
    <div className="rounded-2xl border border-edge bg-card p-3">
      <div className="text-xs text-muted">{label}</div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <button type="button" aria-label={downLabel} onClick={onDown} className="size-11 shrink-0 rounded-xl bg-raised text-xl font-semibold active:scale-95">
          −
        </button>
        <span className="font-display text-2xl font-bold tabular-nums">{value}</span>
        <button type="button" aria-label={upLabel} onClick={onUp} className="size-11 shrink-0 rounded-xl bg-raised text-xl font-semibold active:scale-95">
          +
        </button>
      </div>
    </div>
  );
}

/** A row of choices where one is picked, like grams/ounces or thin/regular/thick. */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
  small,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
  small?: boolean;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1 rounded-xl bg-raised p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`flex-1 rounded-[9px] px-3 font-semibold transition ${small ? "h-9 text-[13px]" : "h-10 text-sm"} ${
            value === o.value ? "bg-line text-ink" : "text-muted hover:text-ink"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Icon({ name, size = 20 }: { name: "copy" | "share" | "save" | "calendar" | "trash" | "print" | "check" | "clock"; size?: number }) {
  const p = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  switch (name) {
    case "copy":
      return (
        <svg {...p}>
          <rect x="9" y="9" width="12" height="12" rx="2" />
          <path d="M5 15V5a2 2 0 0 1 2-2h10" />
        </svg>
      );
    case "share":
      return (
        <svg {...p}>
          <path d="M12 3v13M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
        </svg>
      );
    case "save":
      return (
        <svg {...p}>
          <path d="M6 3h12v18l-6-4-6 4z" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...p}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </svg>
      );
    case "trash":
      return (
        <svg {...p}>
          <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
        </svg>
      );
    case "print":
      return (
        <svg {...p}>
          <path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z" />
        </svg>
      );
    case "check":
      return (
        <svg {...p}>
          <path d="m5 12 5 5 9-10" />
        </svg>
      );
    case "clock":
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
  }
}
