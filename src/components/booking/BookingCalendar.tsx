"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

import { formatMonthYear, monthGrid, todayKey } from "@/lib/date";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["D", "L", "M", "M", "J", "V", "S"];

function monthKeyOf(dateKey: string): string {
  return `${dateKey.slice(0, 7)}-01`;
}

export function BookingCalendar({
  value,
  minDate,
  maxDate,
  onChange,
  disabled = false,
}: {
  value: string;
  minDate: string;
  maxDate: string;
  onChange: (dateKey: string) => void;
  disabled?: boolean;
}) {
  const anchor = value || minDate || todayKey();
  const [view, setView] = useState(() => {
    const date = new Date(`${anchor}T00:00:00.000Z`);
    return { year: date.getUTCFullYear(), month: date.getUTCMonth() };
  });

  const currentMonthKey = `${view.year}-${String(view.month + 1).padStart(2, "0")}-01`;
  const minMonthKey = monthKeyOf(minDate);
  const maxMonthKey = monthKeyOf(maxDate);
  const today = todayKey();
  const weeks = monthGrid(view.year, view.month);

  function shiftMonth(delta: number) {
    const date = new Date(Date.UTC(view.year, view.month + delta, 1));
    setView({ year: date.getUTCFullYear(), month: date.getUTCMonth() });
  }

  return (
    <div className="rounded-3xl border border-ink/10 bg-white/70 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => shiftMonth(-1)}
          disabled={disabled || currentMonthKey <= minMonthKey}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 text-ink transition hover:border-petrol hover:text-petrol disabled:pointer-events-none disabled:opacity-30"
          aria-label="Mes anterior"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
        </button>
        <p className="font-display text-lg capitalize text-ink">
          {formatMonthYear(view.year, view.month)}
        </p>
        <button
          type="button"
          onClick={() => shiftMonth(1)}
          disabled={disabled || currentMonthKey >= maxMonthKey}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 text-ink transition hover:border-petrol hover:text-petrol disabled:pointer-events-none disabled:opacity-30"
          aria-label="Mes siguiente"
        >
          <ChevronRight className="h-4 w-4" aria-hidden />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[0.65rem] font-medium uppercase tracking-[0.16em] text-ink/40">
        {WEEKDAYS.map((day, index) => (
          <span key={`${day}-${index}`} className="py-1">
            {day}
          </span>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {weeks.flat().map((day) => {
          const isDisabled =
            disabled ||
            !day.inMonth ||
            day.dateKey < minDate ||
            day.dateKey > maxDate;
          const isSelected = value === day.dateKey;
          const isToday = today === day.dateKey;

          return (
            <button
              key={day.dateKey}
              type="button"
              disabled={isDisabled}
              onClick={() => onChange(day.dateKey)}
              aria-pressed={isSelected}
              aria-label={day.dateKey}
              className={cn(
                "flex h-10 items-center justify-center rounded-full text-sm transition",
                day.inMonth ? "text-ink" : "text-transparent",
                !isDisabled &&
                  !isSelected &&
                  "hover:bg-petrol/10 hover:text-petrol",
                isToday && !isSelected && "ring-1 ring-petrol/40",
                isSelected && "bg-petrol font-medium text-beige shadow-glow",
                isDisabled && "pointer-events-none opacity-25",
              )}
            >
              {Number(day.dateKey.slice(8, 10))}
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-center text-[0.68rem] text-ink/45">
        Horarios en hora de Bogotá (GMT-5).
      </p>
    </div>
  );
}
