import { X } from "lucide-react";
import { Icon } from "@/components/icons/icon";

export function CloseIcon({ className }: { className?: string }) {
  return <Icon icon={X} className={className ?? "size-5"} />;
}
