import { ShoppingBag } from "lucide-react";
import { Icon } from "@/components/icons/icon";

export function BagIcon({ className }: { className?: string }) {
  return <Icon icon={ShoppingBag} className={className ?? "size-[22px]"} />;
}
