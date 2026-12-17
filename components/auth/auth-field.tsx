import { cloneElement, type ReactElement, type ReactNode } from "react";
import { authFieldErrorClass, authLabelClass } from "@/components/auth/auth-styles";

type Props = {
  id: string;
  label: string;
  labelAside?: ReactNode;
  error?: string;
  /** The input. It is linked to the error message while there is one. */
  children: ReactElement<{
    "aria-invalid"?: boolean;
    "aria-describedby"?: string;
  }>;
};

export function AuthField({ id, label, labelAside, error, children }: Props) {
  const errorId = `${id}-error`;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className={authLabelClass}>
          {label}
        </label>
        {labelAside}
      </div>
      <div className="mt-2">
        {cloneElement(children, {
          "aria-invalid": Boolean(error),
          "aria-describedby": error ? errorId : undefined,
        })}
      </div>
      {error ? (
        <p id={errorId} className={authFieldErrorClass}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
