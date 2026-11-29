"use client";

import * as React from "react";
import {
  DayPicker,
  getDefaultClassNames,
  type DayButtonProps,
} from "react-day-picker";
import { cn } from "@/lib/cn";
import { buttonClassName } from "@/components/ui/button";

function Chevron({
  orientation,
}: {
  orientation: "left" | "right" | "up" | "down";
}) {
  const path =
    orientation === "left"
      ? "M8 2 L2 6 L8 10"
      : orientation === "right"
        ? "M4 2 L10 6 L4 10"
        : orientation === "up"
          ? "M2 8 L6 2 L10 8"
          : "M2 4 L6 10 L10 4";
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      className="size-4"
      aria-hidden
    >
      <path
        d={path}
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: DayButtonProps) {
  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  return (
    <button
      ref={ref}
      type="button"
      className={cn(
        buttonClassName({
          variant: "ghost",
          size: "iconSm",
          radius: "sm",
          className: cn(
            "h-8 w-8 p-0 font-normal aria-selected:opacity-100",
            className,
          ),
        }),
      )}
      data-day={day.date.toLocaleDateString()}
      {...props}
    />
  );
}

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

export function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  components,
  ...props
}: CalendarProps) {
  const defaults = getDefaultClassNames();

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "group/calendar p-3 [--cell-size:2rem]",
        className,
      )}
      classNames={{
        root: cn("w-fit", defaults.root),
        months: cn(
          "relative flex flex-col gap-4 md:flex-row",
          defaults.months,
        ),
        month: cn("flex w-full flex-col gap-3", defaults.month),
        nav: cn(
          "absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1",
          defaults.nav,
        ),
        button_previous: cn(
          buttonClassName({
            variant: "ghost",
            size: "iconSm",
            radius: "sm",
          }),
          "size-(--cell-size) p-0 aria-disabled:opacity-50",
          defaults.button_previous,
        ),
        button_next: cn(
          buttonClassName({
            variant: "ghost",
            size: "iconSm",
            radius: "sm",
          }),
          "size-(--cell-size) p-0 aria-disabled:opacity-50",
          defaults.button_next,
        ),
        month_caption: cn(
          "flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)",
          defaults.month_caption,
        ),
        caption_label: cn(
          "select-none text-sm font-medium text-stone-900",
          defaults.caption_label,
        ),
        weekdays: cn("flex", defaults.weekdays),
        weekday: cn(
          "flex-1 select-none text-center text-[0.75rem] font-normal text-stone-500",
          defaults.weekday,
        ),
        month_grid: cn("w-full border-collapse", defaults.month_grid),
        week: cn("mt-1 flex w-full", defaults.week),
        day: cn(
          "relative aspect-square h-full w-full select-none p-0 text-center",
          "[&:first-child[data-selected=true]_button]:rounded-l-sm",
          "[&:last-child[data-selected=true]_button]:rounded-r-sm",
          defaults.day,
        ),
        today: cn(
          "bg-stone-100 text-stone-900",
          defaults.today,
        ),
        outside: cn(
          "text-stone-400 aria-selected:text-stone-400",
          defaults.outside,
        ),
        disabled: cn("text-stone-400 opacity-50", defaults.disabled),
        hidden: cn("invisible", defaults.hidden),
        selected: cn(
          "rounded-sm bg-stone-900 text-white hover:bg-stone-800 hover:text-white",
          defaults.selected,
        ),
        range_start: cn(
          "rounded-l-sm rounded-r-none bg-stone-900 text-white",
          defaults.range_start,
        ),
        range_middle: cn(
          "rounded-none bg-stone-100 text-stone-900",
          defaults.range_middle,
        ),
        range_end: cn(
          "rounded-l-none rounded-r-sm bg-stone-900 text-white",
          defaults.range_end,
        ),
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) => (
          <Chevron
            orientation={
              orientation === "left"
                ? "left"
                : orientation === "right"
                  ? "right"
                  : orientation === "up"
                    ? "up"
                    : "down"
            }
          />
        ),
        DayButton: CalendarDayButton,
        ...components,
      }}
      {...props}
    />
  );
}