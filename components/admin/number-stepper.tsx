"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

interface Props {
  value: number | null;
  onChange: (v: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Allow an empty value ("—"), reached by stepping below the minimum. */
  allowEmpty?: boolean;
  label: string;
  className?: string;
}

/**
 * Number picker: − / + buttons (hold to repeat), arrow keys and Page Up/Down, and the mouse
 * wheel or trackpad while the pointer is over it. The value can also be typed.
 */
export function NumberStepper({ value, onChange, min = 0, max = 99999, step = 1, allowEmpty = false, label, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);
  const [draft, setDraft] = useState<string | null>(null);
  const hold = useRef<ReturnType<typeof setTimeout>>(undefined);

  const bump = (dir: number, times = 1) => {
    const cur = latest.current;
    let next: number | null;
    if (cur === null) next = dir > 0 ? min : null;
    else {
      const n = cur + dir * step * times;
      next = n < min ? (allowEmpty ? null : min) : Math.min(max, n);
    }
    latest.current = next;
    onChange(next);
  };

  // Wheel: needs a non-passive listener so the page doesn't scroll while adjusting.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let acc = 0;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      acc += e.deltaY;
      if (Math.abs(acc) >= 40) {
        bump(acc < 0 ? 1 : -1);
        acc = 0;
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  });

  const startHold = (dir: number) => {
    bump(dir);
    let delay = 380;
    const tick = () => {
      bump(dir);
      delay = Math.max(50, delay * 0.8);
      hold.current = setTimeout(tick, delay);
    };
    hold.current = setTimeout(tick, delay);
  };
  const stopHold = () => clearTimeout(hold.current);

  const commitDraft = () => {
    if (draft === null) return;
    const t = draft.trim();
    if (t === "" && allowEmpty) onChange(null);
    else if (/^\d+$/.test(t)) onChange(Math.max(min, Math.min(max, Number(t))));
    setDraft(null);
  };

  return (
    <div ref={ref} className={cn("stepper", className)} title="Scroll, use the arrow keys, or press − / +">
      <button type="button" className="stepper__btn" aria-label={`Decrease ${label}`} tabIndex={-1}
        onPointerDown={(e) => { e.preventDefault(); startHold(-1); }} onPointerUp={stopHold} onPointerLeave={stopHold} onPointerCancel={stopHold}>
        −
      </button>
      <input
        className="stepper__value tabular"
        inputMode="numeric"
        aria-label={label}
        role="spinbutton"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value ?? undefined}
        aria-valuetext={value === null ? "not set" : String(value)}
        value={draft ?? (value === null ? "" : String(value))}
        placeholder="—"
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commitDraft}
        onKeyDown={(e) => {
          const k = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
          if (k) { e.preventDefault(); setDraft(null); bump(Math.sign(k), Math.abs(k)); }
          else if (e.key === "Enter") { e.preventDefault(); commitDraft(); }
        }}
      />
      <button type="button" className="stepper__btn" aria-label={`Increase ${label}`} tabIndex={-1}
        onPointerDown={(e) => { e.preventDefault(); startHold(1); }} onPointerUp={stopHold} onPointerLeave={stopHold} onPointerCancel={stopHold}>
        +
      </button>
    </div>
  );
}
