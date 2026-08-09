"use client";

import { useState } from "react";
import { RefObject } from "react";
import { DayPicker, DateRange } from "react-day-picker";
import { format } from "date-fns";
import { CalendarDays } from "lucide-react";
import "react-day-picker/style.css";

export default function DateRangePicker({
  formRef,
}: {
  formRef: RefObject<HTMLFormElement | null>;
}) {
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(2026, 4, 11),
    to: new Date(),
  });
  const [open, setOpen] = useState(false);

  const label = range?.from
    ? range.to
      ? `${format(range.from, "MMM d, yyyy")} - ${format(range.to, "MMM d, yyyy")}`
      : format(range.from, "MMM d, yyyy")
    : "Select date range";

    function handleSelect(value: DateRange | undefined) {
      setRange(value);

      if (value?.from && value?.to) {
        setOpen(false);

        // Let React update the hidden inputs first.
        queueMicrotask(() => {
          formRef.current?.requestSubmit();
        });
      }
    }

  return (
    <div className="relative rounded-md border bg-gray-100 border-gray-200 h-10 p-0 m-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center gap-2 rounded-md border-0 px-3 py-2 h-10 text-md hover:bg-gray-50"
      >
        <CalendarDays className="h-4 w-4" />
        {label}
      </button>

      {open && (
        <div
            className="absolute z-50 mt-2 rounded-md border bg-white px-3 py-0 shadow-lg scale-90 origin-top-left"
            onMouseDown={(e) => e.stopPropagation()}
        >
            <DayPicker
            mode="range"
            selected={range}
            onSelect={handleSelect}
            numberOfMonths={1}
            min={1}
            startMonth={new Date(2026, 4, 11)}
            disabled={{ before: new Date(2026, 4, 11) }}
            />
        </div>
        )}
        <input
            type="hidden"
            name="earliest"
            readOnly
            value={
                range?.from
                ? format(range.from, "yyyy-MM-dd")
                : ""
            }
        />
        <input
            type="hidden"
            name="latest"
            readOnly
            value={
                range?.to
                ? format(range.to, "yyyy-MM-dd")
                : ""
            }
        />
    </div>
  );
}