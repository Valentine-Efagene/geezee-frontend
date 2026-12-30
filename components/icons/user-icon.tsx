import { User } from "lucide-react";
import { Icon } from "@/components/icons/icon";

export function UserIcon({ className }: { className?: string }) {
  return <Icon icon={User} className={className ?? "size-[22px]"} />;
}
