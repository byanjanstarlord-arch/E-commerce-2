import Link from "next/link";
import type { Metadata } from "next";
import { getCatalog, getCategories, getCollections } from "@/lib/server-api";
import { ProductCard } from "@/components/products/product-card";
export const metadata: Metadata = {
  title: "Shop the collection",
  description:
    "Explore demonstration desk essentials, everyday carry, personalized objects and curated sets.",
  alternates: { canonical: "/shop" },
};
type Params = Record<string, string | string[] | undefined>;
export default async function Shop({ searchParams }: { searchParams: Promise<Params> }) {
  const raw = await searchParams;
  const params = Object.fromEntries(
    Object.entries(raw).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
  );
  const [catalog, categories, collections] = await Promise.all([
    getCatalog(new URLSearchParams(params).toString()),
    getCategories(),
    getCollections(),
  ]);
  return (
    <>
      <div className="page-intro">
        <div className="breadcrumbs">
          <Link href="/">Home</Link>
          <span>/</span>
          <span>Shop</span>
        </div>
        <h1>Objects for your everyday.</h1>
        <p>Thoughtful essentials. Considered details. Find something that belongs in your world.</p>
      </div>
      <section className="section catalog">
        <form className="catalog-filters" action="/shop">
          <div className="field">
            <label htmlFor="catalog-search">Search objects</label>
            <input
              id="catalog-search"
              name="q"
              defaultValue={params.q}
              placeholder="What are you looking for?"
              maxLength={100}
            />
          </div>
          <div className="field">
            <label htmlFor="category">Category</label>
            <select id="category" name="category" defaultValue={params.category ?? ""}>
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="collection">Collection</label>
            <select id="collection" name="collection" defaultValue={params.collection ?? ""}>
              <option value="">All collections</option>
              {collections.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="min-price">Min price ₹</label>
            <input
              id="min-price"
              name="min_price"
              type="number"
              min="0"
              max="10000000"
              defaultValue={params.min_price}
              placeholder="0"
            />
          </div>
          <div className="field">
            <label htmlFor="max-price">Max price ₹</label>
            <input
              id="max-price"
              name="max_price"
              type="number"
              min="0"
              max="10000000"
              defaultValue={params.max_price}
              placeholder="Any"
            />
          </div>
          <div className="field">
            <label htmlFor="sort">Sort by</label>
            <select id="sort" name="sort" defaultValue={params.sort ?? ""}>
              <option value="">Our selection</option>
              <option value="price">Price: low to high</option>
              <option value="-price">Price: high to low</option>
              <option value="newest">Newest objects</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
          <button className="button">Apply</button>
        </form>
        <div className="catalog-info">
          <span>
            {catalog.count} {catalog.count === 1 ? "object" : "objects"} / Demonstration collection
          </span>
          <Link href="/shop" className="text-link">
            Clear filters
          </Link>
        </div>
        {catalog.results.length ? (
          <div className="catalog-grid">
            {catalog.results.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h2>A little too specific?</h2>
            <p>Try another search or clear your filters to explore the whole collection.</p>
            <Link className="button" href="/shop">
              Show all objects
            </Link>
          </div>
        )}
        {catalog.pages > 1 && (
          <nav className="pagination" aria-label="Catalog pages">
            {Array.from({ length: catalog.pages }, (_, i) => (
              <Link
                key={i}
                aria-current={catalog.page === i + 1 ? "page" : undefined}
                href={`/shop?${new URLSearchParams({ ...params, page: String(i + 1) })}`}
              >
                {i + 1}
              </Link>
            ))}
          </nav>
        )}
      </section>
    </>
  );
}
