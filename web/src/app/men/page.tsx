import { Suspense } from "react";
import { CatalogPage } from "@/components/products/CatalogPage";

export const metadata = { title: "Men's Clothing" };

export default function MenPage() {
  return (
    <Suspense fallback={<div className="flex-1 bg-paper" />}>
      <CatalogPage
        gender="men"
        title="Men's Clothing"
        intro="Western staples, festive kurta sets and everyday essentials — cut from fabrics that earn their place in your wardrobe."
      />
    </Suspense>
  );
}
