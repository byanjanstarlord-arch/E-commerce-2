import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getProduct, getCatalog } from "@/lib/server-api";
import { ProductDetail } from "@/components/products/product-detail";
import { ProductCard } from "@/components/products/product-card";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  return {
    title: product?.name ?? "Object unavailable",
    description: product?.short_description,
    alternates: { canonical: `/products/${slug}` },
    openGraph: product ? { images: product.images.map((i) => i.url) } : undefined,
  };
}
export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const related = (await getCatalog(`category=${product.category.slug}`)).results
    .filter((p) => p.id !== product.id)
    .slice(0, 3);
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:3000",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Shop",
        item: `${process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:3000"}/shop`,
      },
      { "@type": "ListItem", position: 3, name: product.name },
    ],
  };
  return (
    <>
      <section className="section product-page">
        <div className="breadcrumbs">
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/shop">Shop</Link>
          <span>/</span>
          <span>{product.name}</span>
        </div>
        <ProductDetail product={product} />
        <div className="product-feature-band">
          {product.features.map((feature) => (
            <span key={feature}>{feature}</span>
          ))}
        </div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(breadcrumb).replaceAll("<", "\\u003c"),
          }}
        />
      </section>
      {related.length > 0 && (
        <section className="section related">
          <h2>Better together.</h2>
          <div className="related-grid">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
