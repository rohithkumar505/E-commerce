import { Suspense } from "react";
import { CatalogPage } from "@/components/products/CatalogPage";

export const metadata = { title: "Women's Clothing" };

export default function WomenPage() {
  return (
    <Suspense fallback={<div className="flex-1 bg-paper" />}>
      <CatalogPage
        gender="women"
        title="Women's Clothing"
        intro="From hand-embroidered chikankari sets to satin co-ords — ethnic and western pieces designed to move with you."
      />
    </Suspense>
  );
}
