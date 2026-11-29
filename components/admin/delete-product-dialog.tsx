"use client";

import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productName: string;
  onConfirm: () => void | Promise<void>;
  confirming?: boolean;
};

export function DeleteProductConfirmDialog({
  open,
  onOpenChange,
  productName,
  onConfirm,
  confirming = false,
}: Props) {
  async function handleConfirm() {
    try {
      await onConfirm();
      toast.success("Product deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
      throw err;
    }
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Delete “${productName}”?`}
      description="This permanently removes the product and cannot be undone."
      confirmLabel="Delete"
      onConfirm={handleConfirm}
      confirming={confirming}
      destructive
    />
  );
}