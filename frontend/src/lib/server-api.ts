import "server-only";
import { cache } from "react";
import type { Product, Catalog, Category, Collection, Configuration } from "@/types/commerce";

const origin = process.env.API_ORIGIN || "http://127.0.0.1:8000";
export class CatalogUnavailable extends Error {}
async function read<T>(path: string): Promise<T> {
  const response = await fetch(`${origin}/api/v1/${path}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new CatalogUnavailable(`Catalog request failed (${response.status}).`);
  return response.json() as Promise<T>;
}
export const getCatalog = (query = "") => read<Catalog>(`products/${query ? `?${query}` : ""}`);
export const getProduct = cache(async (slug: string) => {
  const response = await fetch(`${origin}/api/v1/products/${encodeURIComponent(slug)}/`, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new CatalogUnavailable("Product could not be loaded.");
  return response.json() as Promise<Product>;
});
export const getCategories = () => read<Category[]>("categories/");
export const getCollections = () => read<Collection[]>("collections/");
export const getConfigurator = (slug: string) =>
  read<{ product: Product; defaults: Configuration }>(
    `products/${encodeURIComponent(slug)}/configurator/`,
  );
