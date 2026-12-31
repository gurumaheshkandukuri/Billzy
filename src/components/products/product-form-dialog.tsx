"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createProductAction,
  updateProductAction,
} from "@/lib/actions/products";
import { productSchema } from "@/lib/validators";
import type { Product } from "@/types/database";

interface ProductFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
}

export function ProductFormDialog({
  open,
  onOpenChange,
  product,
}: ProductFormDialogProps) {
  const t = useTranslations("products");
  const router = useRouter();
  const isEditing = Boolean(product);

  const [name, setName] = useState(product?.name ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFormError(null);

    const parsed = productSchema.safeParse({ name, price });
    if (!parsed.success) {
      setFieldErrors(parsed.error.flatten().fieldErrors);
      return;
    }

    startTransition(async () => {
      const result = isEditing && product
        ? await updateProductAction(product.id, parsed.data)
        : await createProductAction(parsed.data);

      if (result.error) {
        setFormError(result.error);
        toast.error(result.error);
        return;
      }

      toast.success(isEditing ? t("updateSuccess") : t("createSuccess"));
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-[28px] border border-white/90 bg-white shadow-[0_24px_56px_-18px_rgba(15,23,42,0.18)] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-bold text-[#111827]">
            {isEditing ? t("editProduct") : t("addProduct")}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError ? (
            <div
              role="alert"
              className="rounded-2xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
            >
              {formError}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="product-name">{t("productName")}</Label>
            <Input
              id="product-name"
              type="text"
              required
              placeholder={t("productNamePlaceholder")}
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={Boolean(fieldErrors.name?.length)}
              disabled={isPending}
              className="h-11 rounded-2xl bg-slate-50/70 focus-visible:bg-white"
            />
            {fieldErrors.name?.[0] ? (
              <p className="text-xs text-destructive">{fieldErrors.name[0]}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="product-price">{t("unitPrice")}</Label>
            <Input
              id="product-price"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              required
              placeholder={t("unitPricePlaceholder")}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              aria-invalid={Boolean(fieldErrors.price?.length)}
              disabled={isPending}
              className="h-11 rounded-2xl bg-slate-50/70 focus-visible:bg-white"
            />
            {fieldErrors.price?.[0] ? (
              <p className="text-xs text-destructive">{fieldErrors.price[0]}</p>
            ) : null}
          </div>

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
              type="submit"
              disabled={isPending}
              className="min-h-11 rounded-full bg-[#0F4C3A] px-6 font-semibold text-white shadow-[0_8px_20px_-6px_rgba(15,76,58,0.45)] transition-all hover:bg-[#0B3A2C] active:scale-[0.97]"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  {t("saving")}
                </>
              ) : (
                t("save")
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
