import { findBySlug, formatPrice } from "@/lib/products";
import { ProductDetail } from "@/components/products/ProductDetail";
import { ProductResolver } from "@/components/products/ProductResolver";

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const product = findBySlug(slug);
  if (!product) return { title: "Product" };
  return {
    title: `${product.name} — ${formatPrice(product.price)}`,
    description: product.description,
  };
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const product = findBySlug(slug);
  if (product)
    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Product",
              name: product.name,
              description: product.description,
              brand: { "@type": "Brand", name: "Velvora" },
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: product.rating,
                reviewCount: product.reviewCount,
              },
              offers: {
                "@type": "Offer",
                price: product.price,
                priceCurrency: "INR",
                availability: "https://schema.org/InStock",
              },
            }),
          }}
        />
        <ProductDetail product={product} />
      </>
    );
  return <ProductResolver slug={slug} />;
}
