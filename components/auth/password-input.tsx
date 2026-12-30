"use client";

import { useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/cn";
import { plainLinkClassName } from "@/lib/plain-link";

type Props = Omit<React.ComponentProps<typeof Input>, "type">;

export function PasswordInput({
  className,
  id: idProp,
  edges = "line",
  ...props
}: Props) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        id={id}
        edges={edges}
        type={visible ? "text" : "password"}
        className={cn(
          edges === "line" ? "pr-12" : "pr-14",
          className,
        )}
        autoCapitalize="none"
        spellCheck={false}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className={plainLinkClassName({
          tone: "subtle",
          size: "xs",
          className: cn(
            "absolute inset-y-0 right-0 inline-flex items-center whitespace-nowrap",
            edges === "line" ? "px-0" : "px-3",
          ),
        })}
        aria-label={visible ? "Hide password" : "Show password"}
      >
        {visible ? "Hide" : "Show"}
      </button>
    </div>
  );
}