import { Search } from "lucide-react";
import { Icon } from "@/components/icons/icon";

export function SearchIcon({ className }: { className?: string }) {
  return <Icon icon={Search} className={className ?? "size-[22px]"} />;
}
