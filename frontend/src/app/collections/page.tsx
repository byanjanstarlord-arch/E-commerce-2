import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getCollections } from "@/lib/server-api";
import { ProductImage } from "@/components/ui/product-image";
export const metadata = { title: "Collections", alternates: { canonical: "/collections" } };
export default async function CollectionsPage() {
  const collections = await getCollections();
  return (
    <>
      <div className="page-intro">
        <h1>A collection with intention.</h1>
        <p>Objects that work beautifully on their own. And even better together.</p>
      </div>
      <section className="section" style={{ paddingTop: 15 }}>
        {collections.map((collection) => (
          <article className="collection-feature" key={collection.slug}>
            <div className="collection-image">
              <ProductImage
                src="/images/bundle.webp"
                alt="Workspace concept collection in walnut, olive and aluminum"
                sizes="(max-width: 767px) 100vw, 60vw"
              />
            </div>
            <div className="collection-copy">
              <h2>{collection.name}</h2>
              <p>{collection.description}</p>
              <Link href={`/shop?collection=${collection.slug}`} className="button">
                Explore the edit <ArrowUpRight size={17} />
              </Link>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
