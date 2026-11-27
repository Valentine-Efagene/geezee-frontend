import type { ReactNode } from "react";
import { authFieldErrorClass, authLabelClass } from "@/components/auth/auth-styles";

type Props = {
  id: string;
  label: string;
  labelAside?: ReactNode;
  error?: string;
  children: ReactNode;
};

export function AuthField({ id, label, labelAside, error, children }: Props) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className={authLabelClass}>
          {label}
        </label>
        {labelAside}
      </div>
      <div className="mt-2">{children}</div>
      {error ? (
        <p className={authFieldErrorClass} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}