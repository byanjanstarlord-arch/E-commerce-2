"use client";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useWishlist } from "@/hooks/use-commerce";
import { ProductCard } from "./product-card";
export function Wishlist() {
  const { data, isPending, error, refetch } = useWishlist();
  if (isPending)
    return (
      <div className="loading-lines" aria-label="Loading saved objects">
        <div />
        <div />
      </div>
    );
  if (error)
    return (
      <div className="empty-state">
        <p>{error.message}</p>
        <button className="button" onClick={() => refetch()}>
          Try again
        </button>
      </div>
    );
  return data?.length ? (
    <div className="catalog-grid">
      {data.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  ) : (
    <div className="empty-state">
      <Heart size={35} strokeWidth={1} />
      <h2>Keep something in mind.</h2>
      <p>Save the objects you like. They’ll be waiting here.</p>
      <Link href="/shop" className="button">
        Explore the collection
      </Link>
    </div>
  );
}
