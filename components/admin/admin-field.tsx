import { cloneElement, type ReactElement } from "react";

/** A label over a control, with what is wrong or a hint under it. */
export function AdminField({
  id,
  label,
  error,
  hint,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactElement<{
    id?: string;
    "aria-invalid"?: boolean;
    "aria-describedby"?: string;
  }>;
}) {
  const below = error ?? hint;
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <div className="mt-1">
        {cloneElement(children, {
          id,
          "aria-invalid": Boolean(error),
          "aria-describedby": below ? `${id}-below` : undefined,
        })}
      </div>
      {below ? (
        <p
          id={`${id}-below`}
          className={`mt-1 text-xs ${error ? "text-red-700" : "text-stone-500"}`}
        >
          {below}
        </p>
      ) : null}
    </div>
  );
}
