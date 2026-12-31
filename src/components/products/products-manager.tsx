"use client";

import { useMemo, useState } from "react";
import { Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/shared/empty-state";
import { PageTransition } from "@/components/shared/motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/formatters";
import type { Product } from "@/types/database";
import { DeleteProductDialog } from "./delete-product-dialog";
import { ProductFormDialog } from "./product-form-dialog";

interface ProductsManagerProps {
  initialProducts: Product[];
}

export function ProductsManager({ initialProducts }: ProductsManagerProps) {
  const t = useTranslations("products");

  const [searchQuery, setSearchQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return initialProducts;
    return initialProducts.filter((product) =>
      product.name.toLowerCase().includes(query)
    );
  }, [initialProducts, searchQuery]);

  function handleOpenAdd() {
    setEditingProduct(null);
    setFormOpen(true);
  }

  function handleOpenEdit(product: Product) {
    setEditingProduct(product);
    setFormOpen(true);
  }

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
            {t("title")}
          </h1>
          <p className="text-sm text-slate-600">{t("subtitle")}</p>
        </div>
        <Button
          onClick={handleOpenAdd}
          className="min-h-11 w-full rounded-full bg-[#0F4C3A] px-6 font-semibold text-white shadow-[0_8px_20px_-6px_rgba(15,76,58,0.45)] transition-all hover:bg-[#0B3A2C] active:scale-[0.97] sm:w-auto"
        >
          <Plus className="mr-2 size-4" />
          {t("addProduct")}
        </Button>
      </div>

      {initialProducts.length > 0 ? (
        <div className="relative max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchPlaceholder")}
            className="soft-pill-input h-11 pr-4 pl-10 text-sm"
          />
        </div>
      ) : null}

      {initialProducts.length === 0 ? (
        <EmptyState
          icon={Package}
          title={t("emptyTitle")}
          description={t("emptyDescription")}
          action={
            <Button
              onClick={handleOpenAdd}
              className="min-h-11 rounded-full bg-emerald-50 px-6 font-semibold text-[#0F4C3A] ring-1 ring-emerald-500/15 hover:bg-emerald-100 active:scale-[0.97]"
            >
              <Plus className="mr-2 size-4" />
              {t("addProduct")}
            </Button>
          }
        />
      ) : filteredProducts.length === 0 ? (
        <EmptyState icon={Search} title={t("noSearchResults")} />
      ) : (
        <>
          <div className="soft-card hidden overflow-hidden rounded-[24px] md:block">
            <Table>
              <TableHeader>
                <TableRow className="border-slate-100 bg-slate-50/70 hover:bg-slate-50/70">
                  <TableHead className="font-mono text-[11px] uppercase tracking-[0.06em] text-slate-400">{t("productName")}</TableHead>
                  <TableHead className="text-right font-mono text-[11px] uppercase tracking-[0.06em] text-slate-400">
                    {t("unitPrice")}
                  </TableHead>
                  <TableHead className="w-[140px] text-right font-mono text-[11px] uppercase tracking-[0.06em] text-slate-400">
                    {t("actions")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.map((product) => (
                  <TableRow
                    key={product.id}
                    className="border-slate-100 hover:bg-slate-50/80"
                  >
                    <TableCell className="font-semibold text-[#111827]">
                      {product.name}
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold text-[#059669] tabular-nums">
                      {formatCurrency(product.price)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="icon-sm"
                          className="rounded-full bg-white transition-transform active:scale-[0.94]"
                          onClick={() => handleOpenEdit(product)}
                          aria-label={`${t("editProduct")}: ${product.name}`}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="icon-sm"
                          className="rounded-full transition-transform active:scale-[0.94]"
                          onClick={() => setDeletingProduct(product)}
                          aria-label={`${t("deleteProduct")}: ${product.name}`}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="space-y-3 md:hidden">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="soft-card flex items-center justify-between gap-3 rounded-[24px] p-4"
              >
                <div className="min-w-0 space-y-1">
                  <p className="truncate font-semibold text-[#111827]">
                    {product.name}
                  </p>
                  <p className="font-mono text-sm font-bold text-[#059669] tabular-nums">
                    {formatCurrency(product.price)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon-sm"
                    className="size-10 rounded-full bg-white transition-transform active:scale-[0.94]"
                    onClick={() => handleOpenEdit(product)}
                    aria-label={`${t("editProduct")}: ${product.name}`}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon-sm"
                    className="size-10 rounded-full transition-transform active:scale-[0.94]"
                    onClick={() => setDeletingProduct(product)}
                    aria-label={`${t("deleteProduct")}: ${product.name}`}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <ProductFormDialog
        key={`${editingProduct?.id ?? "new"}-${formOpen ? "open" : "closed"}`}
        open={formOpen}
        onOpenChange={setFormOpen}
        product={editingProduct}
      />

      <DeleteProductDialog
        open={Boolean(deletingProduct)}
        onOpenChange={(open) => {
          if (!open) setDeletingProduct(null);
        }}
        product={deletingProduct}
      />
    </PageTransition>
  );
}
