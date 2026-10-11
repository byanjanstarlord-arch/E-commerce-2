import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, getConfigurator } from "@/lib/server-api";
import { Studio } from "@/components/studio/studio";
export const metadata = { title: "The customization studio" };
export default async function StudioPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product?.configurable) notFound();
  const { defaults } = await getConfigurator(slug);
  const query = await searchParams;
  const initial = Object.fromEntries(
    product.options.flatMap((option) => {
      const value = query[option.key];
      return typeof value === "string" && option.values.some((v) => v.key === value && v.available)
        ? [[option.key, value]]
        : [];
    }),
  );
  if (initial.material === "walnut" && initial.finish === "brushed") initial.finish = "matte";
  return (
    <section className="section studio-page">
      <div className="breadcrumbs">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href={`/products/${slug}`}>{product.name}</Link>
        <span>/</span>
        <span>The Studio</span>
      </div>
      <div className="studio-top">
        <h1>Make an everyday object your own.</h1>
        <p>A small design studio. A world of possibility.</p>
      </div>
      <Studio
        product={product}
        defaults={defaults}
        initial={initial}
        initialVariant={typeof query.variant === "string" ? query.variant : undefined}
        lineId={typeof query.line === "string" ? query.line : undefined}
      />
    </section>
  );
}
