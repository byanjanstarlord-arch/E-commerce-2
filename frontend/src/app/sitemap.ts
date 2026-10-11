import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/server-api";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:3000";
  const catalog = await getCatalog();
  return [
    "",
    "/shop",
    "/collections",
    "/story",
    "/contact",
    ...catalog.results.map((p) => `/products/${p.slug}`),
  ].map((path) => ({ url: `${base}${path}` }));
}
