"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { SpinnerButtonContent } from "@/components/ui/spinner-button";
import { cn } from "@/lib/cn";
import { useReturnFocus } from "@/lib/use-return-focus";

export type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void | Promise<void>;
  confirming?: boolean;
  destructive?: boolean;
  /** Fields to fill in before confirming. */
  children?: ReactNode;
};

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  confirming = false,
  destructive = false,
  children,
}: ConfirmDialogProps) {
  const returnFocus = useReturnFocus();

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next && confirming) return;
        onOpenChange(next);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-stone-900/40 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 motion-reduce:animate-none" />
        <Dialog.Content
          {...returnFocus}
          onEscapeKeyDown={(event) => {
            if (confirming) event.preventDefault();
          }}
          onPointerDownOutside={(event) => {
            if (confirming) event.preventDefault();
          }}
          className="fixed inset-x-4 bottom-4 z-50 w-auto max-w-md rounded-none border border-stone-200 bg-white p-6 shadow-xl outline-none sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-full sm:-translate-x-1/2 sm:-translate-y-1/2"
        >
          <Dialog.Title className="font-serif text-xl text-stone-900">
            {title}
          </Dialog.Title>
          {description ? (
            <Dialog.Description className="mt-2 text-sm text-stone-600">
              {description}
            </Dialog.Description>
          ) : (
            <Dialog.Description className="sr-only">{title}</Dialog.Description>
          )}
          {children}
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              onClick={() => onOpenChange(false)}
              disabled={confirming}
            >
              {cancelLabel}
            </Button>
            <Button
              type="button"
              variant="primary"
              className={cn(
                destructive &&
                  "bg-red-700 shadow-red-900/10 hover:bg-red-800 active:bg-red-900",
              )}
              disabled={confirming}
              onClick={() => void onConfirm()}
            >
              <SpinnerButtonContent pending={confirming} label={confirmLabel}>
                {confirmLabel}
              </SpinnerButtonContent>
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
