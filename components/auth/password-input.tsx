"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/cn";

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
        className={cn(
          "absolute inset-y-0 right-0 inline-flex min-h-11 min-w-11 items-center justify-center text-stone-500 transition-colors hover:text-stone-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900",
          edges === "line" ? "px-0" : "px-3",
        )}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
      >
        <Icon icon={visible ? EyeOff : Eye} className="size-5" />
      </button>
    </div>
  );
}
