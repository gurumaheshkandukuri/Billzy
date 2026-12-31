"use client";

import { useTransition } from "react";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { deleteProductAction } from "@/lib/actions/products";
import type { Product } from "@/types/database";

interface DeleteProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
}

export function DeleteProductDialog({
  open,
  onOpenChange,
  product,
}: DeleteProductDialogProps) {
  const t = useTranslations("products");
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleConfirmDelete() {
    if (!product) return;

    startTransition(async () => {
      const result = await deleteProductAction(product.id);
      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success(t("deleteSuccess"));
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-[28px] border border-white/90 bg-white shadow-[0_24px_56px_-18px_rgba(15,23,42,0.18)] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-bold text-[#111827]">{t("deleteConfirmTitle")}</DialogTitle>
          <DialogDescription>
            {product
              ? t("deleteConfirmDescription", { name: product.name })
              : null}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
            className="min-h-11 rounded-full border-slate-200 px-5 transition-transform active:scale-[0.97]"
          >
            {t("cancel")}
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirmDelete}
            disabled={isPending}
            className="min-h-11 rounded-full px-6 transition-transform active:scale-[0.97]"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                {t("deleting")}
              </>
            ) : (
              t("delete")
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
