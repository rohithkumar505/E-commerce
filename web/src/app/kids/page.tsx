import { Suspense } from "react";
import { CatalogPage } from "@/components/products/CatalogPage";

export const metadata = { title: "Kids' Clothing" };

export default function KidsPage() {
  return (
    <Suspense fallback={<div className="flex-1 bg-paper" />}>
      <CatalogPage
        gender="kids"
        title="Kids' Clothing"
        intro="Playground-proof cottons, party frocks and mini festive sets — soft on skin, tough on stains, ages 0–14."
      />
    </Suspense>
  );
}
