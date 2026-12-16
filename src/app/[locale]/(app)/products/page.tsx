import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { ProductsManager } from "@/components/products/products-manager";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { getProductsAction } from "@/lib/actions/products";

async function ProductsListLoader() {
  const { data, error } = await getProductsAction();

  if (error) {
    return <ErrorState description={error} />;
  }

  return <ProductsManager initialProducts={data} />;
}

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<LoadingState />}>
      <ProductsListLoader />
    </Suspense>
  );
}
