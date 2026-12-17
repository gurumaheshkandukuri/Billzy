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
          <p className="text-sm text-[#52525B]">{t("subtitle")}</p>
        </div>
        <Button
          onClick={handleOpenAdd}
          className="min-h-11 w-full bg-[#0F4C3A] font-semibold text-white hover:bg-[#0B3B2D] sm:min-h-9 sm:w-auto"
        >
          <Plus className="mr-2 size-4" />
          {t("addProduct")}
        </Button>
      </div>

      {initialProducts.length > 0 ? (
        <div className="relative max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchPlaceholder")}
            className="pl-9"
          />
        </div>
      ) : null}

      {initialProducts.length === 0 ? (
        <EmptyState
          icon={Package}
          title={t("emptyTitle")}
          description={t("emptyDescription")}
          action={
            <Button onClick={handleOpenAdd}>
              <Plus className="mr-2 size-4" />
              {t("addProduct")}
            </Button>
          }
        />
      ) : filteredProducts.length === 0 ? (
        <EmptyState icon={Search} title={t("noSearchResults")} />
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-xl border border-[#E4E4E0] bg-white md:block">
            <Table>
              <TableHeader>
                <TableRow className="border-[#E4E4E0] bg-zinc-50/70 hover:bg-zinc-50/70">
                  <TableHead className="text-[#52525B]">{t("productName")}</TableHead>
                  <TableHead className="text-right text-[#52525B]">
                    {t("unitPrice")}
                  </TableHead>
                  <TableHead className="w-[140px] text-right text-[#52525B]">
                    {t("actions")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.map((product) => (
                  <TableRow
                    key={product.id}
                    className="border-[#E4E4E0] hover:bg-zinc-50"
                  >
                    <TableCell className="font-medium text-[#111827]">
                      {product.name}
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold text-[#059669] tabular-nums">
                      {formatCurrency(product.price)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => handleOpenEdit(product)}
                          aria-label={`${t("editProduct")}: ${product.name}`}
                          className="text-[#52525B] hover:bg-zinc-100 hover:text-[#111827]"
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setDeletingProduct(product)}
                          aria-label={`${t("deleteProduct")}: ${product.name}`}
                          className="text-[#DC2626] hover:bg-red-50 hover:text-[#DC2626]"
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

          <div className="divide-y divide-[#E4E4E0] rounded-xl border border-[#E4E4E0] bg-white md:hidden">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="flex items-center justify-between gap-3 p-4"
              >
                <div className="min-w-0 space-y-1">
                  <p className="truncate font-semibold text-[#111827]">
                    {product.name}
                  </p>
                  <p className="font-mono text-sm font-semibold text-[#059669] tabular-nums">
                    {formatCurrency(product.price)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={() => handleOpenEdit(product)}
                    aria-label={`${t("editProduct")}: ${product.name}`}
                    className="border-[#E4E4E0] bg-white text-[#111827] hover:bg-zinc-50"
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={() => setDeletingProduct(product)}
                    aria-label={`${t("deleteProduct")}: ${product.name}`}
                    className="border-[#E4E4E0] bg-white text-[#DC2626] hover:bg-red-50"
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
