import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface DatePickerProps {
  value: string; // YYYY-MM-DD
  onChange: (value: string) => void;
  /** Earliest selectable date, YYYY-MM-DD. Defaults to today. */
  min?: string;
  /** How many days ahead can be booked. */
  maxDaysAhead?: number;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const todayIso = () => {
  const n = new Date();
  return iso(n.getFullYear(), n.getMonth(), n.getDate());
};

export const DatePicker: React.FC<DatePickerProps> = ({ value, onChange, min, maxDaysAhead = 180 }) => {
  const minDate = min || todayIso();
  const maxDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + maxDaysAhead);
    return iso(d.getFullYear(), d.getMonth(), d.getDate());
  }, [maxDaysAhead]);

  const initial = value ? new Date(`${value}T00:00:00`) : new Date();
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());

  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: Array<number | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const shift = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };
  const monthStart = iso(viewYear, viewMonth, 1);
  const backDisabled = monthStart <= minDate.slice(0, 7) + '-01';
  const nextDisabled = iso(viewYear, viewMonth, daysInMonth) >= maxDate;

  return (
    <div className="bg-[#08090C] border border-[#303744] rounded-lg p-3 select-none">
      <div className="flex items-center justify-between mb-2">
        <button
          type="button"
          onClick={() => shift(-1)}
          disabled={backDisabled}
          aria-label="Previous month"
          className="p-1.5 text-slate-300 hover:text-white disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft size={16} />
        </button>
        <div className="text-sm font-semibold text-white">
          {MONTHS[viewMonth]} {viewYear}
        </div>
        <button
          type="button"
          onClick={() => shift(1)}
          disabled={nextDisabled}
          aria-label="Next month"
          className="p-1.5 text-slate-300 hover:text-white disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-mono uppercase text-slate-500 mb-1">
        {WEEKDAYS.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, idx) => {
          if (day === null) return <div key={`e${idx}`} />;
          const dateStr = iso(viewYear, viewMonth, day);
          const disabled = dateStr < minDate || dateStr > maxDate;
          const selected = dateStr === value;
          const isToday = dateStr === todayIso();
          return (
            <button
              type="button"
              key={dateStr}
              disabled={disabled}
              onClick={() => onChange(dateStr)}
              aria-pressed={selected}
              className={`h-9 rounded-md text-xs tabular-nums transition-colors ${
                selected
                  ? 'bg-[#C7A45A] text-[#08090C] font-bold'
                  : disabled
                    ? 'text-slate-700 cursor-not-allowed'
                    : 'text-slate-200 hover:bg-[#123B73]/60 cursor-pointer'
              } ${isToday && !selected ? 'ring-1 ring-[#C7A45A]/50' : ''}`}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
};
