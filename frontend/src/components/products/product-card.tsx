"use client";
import Link from "next/link";
import { ArrowUpRight, Heart, Plus } from "lucide-react";
import { ProductImage } from "@/components/ui/product-image";
import { useAddToCart, useWishlist, useToggleWishlist } from "@/hooks/use-commerce";
import { money } from "@/lib/format";
import type { Product } from "@/types/commerce";
import { useRef } from "react";
import { gsap, useGSAP, pointerMotion } from "@/lib/motion";

export function ProductCard({ product, large = false }: { product: Product; large?: boolean }) {
  const scope = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const match = gsap.matchMedia();
      match.add(pointerMotion, () => {
        const card = scope.current;
        const media = card?.querySelector<HTMLElement>(".card-media");
        if (!card || !media) return;
        const hover = gsap
          .timeline({ paused: true, defaults: { duration: 0.7, ease: "power3.out" } })
          .to(media, { scale: 1.035 });
        const alternate = card.querySelector<HTMLElement>(".card-alternate");
        if (alternate) hover.to(alternate, { opacity: 1 }, 0);
        const x = gsap.quickTo(media, "x", { duration: 0.6, ease: "power3.out" });
        const y = gsap.quickTo(media, "y", { duration: 0.6, ease: "power3.out" });
        const enter = () => hover.play();
        const leave = () => {
          if (!card.matches(":focus-within")) hover.reverse();
          x(0);
          y(0);
        };
        const blur = () => {
          if (!card.matches(":hover, :focus-within")) hover.reverse();
        };
        const move = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          const box = card.getBoundingClientRect();
          x(gsap.utils.clamp(-3, 3, (event.clientX - box.left - box.width / 2) * 0.018));
          y(gsap.utils.clamp(-3, 3, (event.clientY - box.top - box.height / 2) * 0.018));
        };
        card.addEventListener("pointerenter", enter);
        card.addEventListener("pointerleave", leave);
        card.addEventListener("pointermove", move);
        card.addEventListener("focusin", enter);
        card.addEventListener("focusout", blur);
        // A preference change can enable motion while the pointer/focus is
        // already inside the card, without firing a new enter event.
        if (card.matches(":hover, :focus-within")) hover.play();
        return () => {
          card.removeEventListener("pointerenter", enter);
          card.removeEventListener("pointerleave", leave);
          card.removeEventListener("pointermove", move);
          card.removeEventListener("focusin", enter);
          card.removeEventListener("focusout", blur);
          // Concurrent quickTo transform savers can restore an identity matrix.
          media.style.removeProperty("transform");
          alternate?.style.removeProperty("opacity");
        };
      });
      return () => match.revert();
    },
    { scope },
  );
  const { data: wishlist } = useWishlist();
  const toggle = useToggleWishlist();
  const add = useAddToCart();
  const saved = wishlist?.some((item) => item.id === product.id) ?? false;
  const variant = product.variants.find((item) => item.active && item.stock > 0);
  return (
    <article ref={scope} className={`product-card ${large ? "large" : ""}`}>
      <div className="product-card-image">
        <Link
          href={`/products/${product.slug}`}
          prefetch={false}
          aria-label={`Explore ${product.name}`}
        >
          <span className="card-media">
            <ProductImage
              src={product.images[0]?.url ?? ""}
              alt={product.images[0]?.alt ?? product.name}
              sizes={large ? "(max-width: 767px) 100vw, 45vw" : undefined}
            />
            {product.images[1] && (
              <span className="card-alternate" aria-hidden="true">
                <ProductImage
                  src={product.images[1].url}
                  alt=""
                  sizes={large ? "(max-width: 767px) 100vw, 45vw" : undefined}
                />
              </span>
            )}
          </span>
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
          disabled={!variant}
          aria-disabled={add.isPending || !variant}
          onClick={() =>
            variant && !add.isPending && add.mutate({ variant_id: variant.id, quantity: 1 })
          }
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
