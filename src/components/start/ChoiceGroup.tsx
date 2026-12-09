import type { ReactNode } from "react";

export type Choice<T extends string> = {
  value: T;
  label: ReactNode;
  /** Language of the label when it differs from the page (the language switch). */
  lang?: string;
  className?: string;
};

type ChoiceGroupProps<T extends string> = {
  name: string;
  legend: ReactNode;
  legendClassName?: string;
  options: readonly Choice<T>[];
  value: T | null;
  onChange: (value: T) => void;
  /** Layout of the options: grid, row, scroller… */
  className?: string;
  /** Padding and type of every option box. */
  itemClassName?: string;
  invalid?: boolean;
  describedBy?: string | undefined;
};

/** Unselected options are a dimmer frame; the selected one is the white frame, inverted. */
const BOX =
  "flex h-full w-full cursor-pointer select-none flex-col justify-center border bg-black transition-[background-color,color,border-color] duration-200 hover:border-line peer-checked:border-line peer-checked:bg-fg peer-checked:text-bg peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-fg";

/**
 * A row of framed options backed by real radio inputs, so arrow keys, form
 * semantics and screen readers all work without re-implementing any of it.
 */
export function ChoiceGroup<T extends string>({
  name,
  legend,
  legendClassName = "",
  options,
  value,
  onChange,
  className = "",
  itemClassName = "",
  invalid = false,
  describedBy,
}: ChoiceGroupProps<T>) {
  return (
    <fieldset aria-describedby={describedBy} className="min-w-0">
      <legend className={legendClassName}>{legend}</legend>
      <div className={`clear-both ${className}`}>
        {options.map((option) => (
          <label
            key={option.value}
            lang={option.lang}
            className={`relative block ${option.className ?? ""}`}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span
              className={`${BOX} ${invalid ? "border-glitch-b" : "border-white/35"} ${itemClassName}`}
            >
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
