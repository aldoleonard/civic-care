"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DatePickerProps {
  id?: string;
  value: string; // YYYY-MM-DD
  min?: string; // YYYY-MM-DD
  disabled?: boolean;
  placeholder?: string;
  onChange: (nextValue: string) => void;
  className?: string;
}

const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const WEEKDAYS_ID = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function parseIsoDate(iso?: string): Date | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDays(base: Date, days: number): Date {
  const copy = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

function formatReadableIndonesian(iso: string): string {
  const parsed = parseIsoDate(iso);
  if (!parsed) return "";
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function DatePicker({
  id,
  value,
  min,
  disabled = false,
  placeholder = "Pilih tanggal...",
  onChange,
  className,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const popoverRef = React.useRef<HTMLDivElement>(null);
  const [coords, setCoords] = React.useState<{
    top: number;
    left: number;
    width: number;
    openUpward: boolean;
  } | null>(null);

  const selectedDate = React.useMemo(() => parseIsoDate(value), [value]);
  const minDate = React.useMemo(() => parseIsoDate(min), [min]);
  const todayIso = React.useMemo(() => toIsoDate(new Date()), []);

  const [viewMonth, setViewMonth] = React.useState<Date>(() => {
    const initial = selectedDate ?? new Date();
    return new Date(initial.getFullYear(), initial.getMonth(), 1);
  });

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (open && selectedDate) {
      setViewMonth(
        new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
      );
    }
  }, [open, selectedDate]);

  const updatePosition = React.useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const popoverHeight = 368;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < popoverHeight && rect.top > popoverHeight;
    const popoverWidth = Math.min(332, window.innerWidth - 24);
    const maxLeft = window.innerWidth - popoverWidth - 12;
    const left = Math.max(12, Math.min(rect.left, maxLeft));

    setCoords({
      top: openUpward ? rect.top - 8 : rect.bottom + 8,
      left,
      width: popoverWidth,
      openUpward,
    });
  }, []);

  React.useEffect(() => {
    if (!open) return;
    updatePosition();

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setOpen(false);
      }
    };

    window.addEventListener("resize", updatePosition);
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [open, updatePosition]);

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstDayJs = new Date(year, month, 1).getDay(); // 0=Sun..6=Sat
  const leadingBlank = (firstDayJs + 6) % 7; // Monday-first grid
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: Array<Date | null> = [
    ...Array.from({ length: leadingBlank }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
  ];

  const isBeforeMin = (date: Date): boolean => {
    if (!minDate) return false;
    return date.getTime() < minDate.getTime();
  };

  const handleSelectDate = (date: Date) => {
    if (isBeforeMin(date)) return;
    onChange(toIsoDate(date));
    setOpen(false);
  };

  const quickPresets = React.useMemo(() => {
    const now = new Date();
    return [
      { label: "Besok", date: addDays(now, 1) },
      { label: "+3 Hari", date: addDays(now, 3) },
      { label: "+7 Hari", date: addDays(now, 7) },
    ];
  }, []);

  const displayLabel = value ? formatReadableIndonesian(value) : "";

  return (
    <>
      {/* Mobile & Tablet: Native OS Date Picker (iOS / Android / iPadOS) */}
      <input
        id={id}
        type="date"
        value={value}
        min={min}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "squircle-md flex h-12 w-full border border-[#DCE4DF] bg-white px-4 text-base font-medium tabular-nums text-[#18201D] transition-colors focus:border-[#1B614B] focus:outline-none focus:ring-1 focus:ring-[#1B614B] disabled:cursor-not-allowed disabled:opacity-50 lg:hidden",
          className
        )}
      />

      {/* Desktop & Laptop: Custom Portal DatePicker with 1-Click SLA Presets */}
      <button
        ref={triggerRef}
        id={id ? `${id}-desktop` : undefined}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "squircle-md hidden h-11 w-full items-center justify-between gap-3 border bg-white px-4 text-left text-sm transition-colors focus:outline-none focus-visible:border-[#1B614B] focus-visible:ring-1 focus-visible:ring-[#1B614B] disabled:cursor-not-allowed disabled:opacity-50 lg:flex",
          open ? "border-[#1B614B] ring-1 ring-[#1B614B]" : "border-[#DCE4DF] hover:border-[#1B614B]",
          className
        )}
      >
        <span
          className={cn(
            "truncate tabular-nums",
            displayLabel
              ? "font-medium text-[#18201D]"
              : "text-[#4A5550]/75"
          )}
        >
          {displayLabel || placeholder}
        </span>
        <Calendar
          aria-hidden="true"
          className={cn(
            "h-4 w-4 shrink-0 transition-colors",
            open ? "text-[#1B614B]" : "text-[#4A5550]"
          )}
        />
      </button>

      {open &&
        mounted &&
        coords &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label="Pilih tanggal"
            style={{
              position: "fixed",
              top: coords.top,
              left: coords.left,
              width: coords.width,
              transform: coords.openUpward ? "translateY(-100%)" : undefined,
            }}
            className="squircle-lg z-[120] border border-[#DCE4DF] bg-white p-4 shadow-[0_16px_40px_-8px_rgba(14,38,30,0.22)]"
          >
            {/* Quick SLA Presets */}
            <div className="mb-3 flex items-center gap-1.5 border-b border-[#EEF2EF] pb-3">
              {quickPresets.map((preset) => {
                const presetIso = toIsoDate(preset.date);
                const isSelected = presetIso === value;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handleSelectDate(preset.date)}
                    className={cn(
                      "inline-flex h-8 flex-1 items-center justify-center rounded-full border px-2 text-xs font-semibold leading-none transition-colors",
                      isSelected
                        ? "border-[#1B614B] bg-[#1B614B] text-white"
                        : "border-[#DCE4DF] bg-[#FAFBF9] text-[#4A5550] hover:border-[#1B614B] hover:text-[#14362B]"
                    )}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Month Navigation Header */}
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                aria-label="Bulan sebelumnya"
                onClick={() => setViewMonth(new Date(year, month - 1, 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#4A5550] transition-colors hover:bg-[#F4F7F5] hover:text-[#18201D]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <p className="font-display text-sm font-bold text-[#18201D]">
                {MONTH_NAMES_ID[month]} {year}
              </p>

              <button
                type="button"
                aria-label="Bulan berikutnya"
                onClick={() => setViewMonth(new Date(year, month + 1, 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#4A5550] transition-colors hover:bg-[#F4F7F5] hover:text-[#18201D]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Weekday Headings */}
            <div className="mb-1.5 grid grid-cols-7 text-center">
              {WEEKDAYS_ID.map((day) => (
                <span
                  key={day}
                  className="py-1 text-xs font-semibold text-[#6B7671]"
                >
                  {day}
                </span>
              ))}
            </div>

            {/* Day Grid */}
            <div className="grid grid-cols-7 gap-1">
              {cells.map((date, idx) => {
                if (!date) {
                  return <span key={`empty-${idx}`} className="h-9 w-9" />;
                }

                const iso = toIsoDate(date);
                const isSelected = iso === value;
                const isToday = iso === todayIso;
                const isDisabled = isBeforeMin(date);

                return (
                  <button
                    key={iso}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => handleSelectDate(date)}
                    className={cn(
                      "mx-auto flex h-9 w-9 items-center justify-center rounded-full text-sm tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]",
                      isSelected
                        ? "bg-[#1B614B] font-bold text-white"
                        : isToday
                          ? "bg-[#E7EFEA] font-semibold text-[#14362B]"
                          : "font-medium text-[#18201D] hover:bg-[#F4F7F5]",
                      isDisabled &&
                        "cursor-not-allowed text-[#CBD5CE] hover:bg-transparent"
                    )}
                  >
                    {date.getDate()}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
