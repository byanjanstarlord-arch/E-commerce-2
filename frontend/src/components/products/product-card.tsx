"use client";
import Link from "next/link";
import { ArrowUpRight, Heart, Plus } from "lucide-react";
import { ProductImage } from "@/components/ui/product-image";
import { useAddToCart, useWishlist, useToggleWishlist } from "@/hooks/use-commerce";
import { money } from "@/lib/format";
import type { Product } from "@/types/commerce";

export function ProductCard({ product, large = false }: { product: Product; large?: boolean }) {
  const { data: wishlist } = useWishlist();
  const toggle = useToggleWishlist();
  const add = useAddToCart();
  const saved = wishlist?.some((item) => item.id === product.id) ?? false;
  const variant = product.variants.find((item) => item.active && item.stock > 0);
  return (
    <article className={`product-card ${large ? "large" : ""}`}>
      <div className="product-card-image">
        <Link
          href={`/products/${product.slug}`}
          prefetch={false}
          aria-label={`Explore ${product.name}`}
        >
          <ProductImage
            src={product.images[0]?.url ?? ""}
            alt={product.images[0]?.alt ?? product.name}
            sizes={large ? "(max-width: 767px) 100vw, 45vw" : undefined}
          />
        </Link>
        <button
          className={`save-button ${saved ? "saved" : ""}`}
          aria-label={saved ? `Unsave ${product.name}` : `Save ${product.name}`}
          aria-pressed={saved}
          disabled={toggle.isPending}
          onClick={() => toggle.mutate({ productId: product.id, saved })}
        >
          <Heart size={18} strokeWidth={1.5} fill={saved ? "currentColor" : "none"} />
        </button>
        <button
          className="quick-add"
          disabled={!variant || add.isPending}
          onClick={() => variant && add.mutate({ variant_id: variant.id, quantity: 1 })}
        >
          <span>{variant ? "Add to bag" : "Unavailable"}</span>
          <Plus size={18} />
        </button>
      </div>
      <div className="product-card-info">
        <div>
          <span className="product-category">{product.category.name}</span>
          <Link href={`/products/${product.slug}`} prefetch={false} className="product-name">
            {product.name}
          </Link>
        </div>
        <span className="product-price">{money(product.price)}</span>
      </div>
      <div className="product-card-bottom">
        <div className="mini-swatches">
          {product.variants
            .filter((v) => v.active)
            .map((v) => (
              <span key={v.id} style={{ background: v.color }} title={v.name} />
            ))}
        </div>
        {product.configurable ? (
          <Link href={`/studio/${product.slug}`} prefetch={false} className="customize-link">
            Make it yours <ArrowUpRight size={13} />
          </Link>
        ) : (
          <span className="subtle">{product.short_description}</span>
        )}
      </div>
    </article>
  );
}
