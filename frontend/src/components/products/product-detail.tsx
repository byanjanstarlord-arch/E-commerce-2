"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Heart, Plus, Minus } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { ProductImage } from "@/components/ui/product-image";
import { useAddToCart, useWishlist, useToggleWishlist } from "@/hooks/use-commerce";
import { money } from "@/lib/format";
import type { Product } from "@/types/commerce";
import { EditorialHeading } from "@/components/animations/editorial-heading";
import { gsap, useGSAP, motionAllowed } from "@/lib/motion";

export function ProductDetail({ product }: { product: Product }) {
  const scope = useRef<HTMLDivElement>(null);
  const [variantId, setVariantId] = useState(
    product.variants.find((v) => v.active && v.stock > 0)?.id ?? product.variants[0]?.id,
  );
  const [quantity, setQuantity] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const variant = product.variants.find((v) => v.id === variantId);
  const add = useAddToCart();
  const toggle = useToggleWishlist();
  const { data: wishlist } = useWishlist();
  const saved = wishlist?.some((p) => p.id === product.id) ?? false;
  const image = product.images[imageIndex];
  useGSAP(
    () => {
      const match = gsap.matchMedia();
      match.add(motionAllowed, () => {
        gsap.from(".motion-line-inner", {
          yPercent: 24,
          opacity: 0.85,
          duration: 0.85,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      });
      return () => match.revert();
    },
    { scope },
  );
  useGSAP(
    () => {
      const match = gsap.matchMedia();
      match.add(motionAllowed, () => {
        gsap.fromTo(
          ".gallery-media",
          { scale: 1.025, opacity: 0.85, clipPath: "inset(0 0 8% 0)" },
          {
            scale: 1,
            opacity: 1,
            clipPath: "inset(0 0 0% 0)",
            duration: 0.65,
            ease: "power3.out",
            clearProps: "transform,opacity,clipPath",
          },
        );
      });
      return () => match.revert();
    },
    { scope, dependencies: [imageIndex], revertOnUpdate: true },
  );
  return (
    <div className="product-detail-grid" ref={scope}>
      <div className="product-gallery">
        <button
          className="product-gallery-main"
          aria-label={`Enlarge ${product.name} image`}
          onClick={() => setZoom(true)}
        >
          <span className="gallery-media">
            <ProductImage
              src={image?.url ?? ""}
              alt={image?.alt ?? product.name}
              priority
              sizes="(max-width: 767px) 100vw, 50vw"
            />
          </span>
        </button>
        <p className="gallery-hint">Select the image for a closer look. Concept photography.</p>
        {product.images.length > 1 && (
          <div className="product-thumbnails">
            {product.images.map((photo, index) => (
              <button
                aria-label={`View image ${index + 1}`}
                aria-pressed={index === imageIndex}
                key={photo.url}
                onClick={() => setImageIndex(index)}
              >
                <ProductImage src={photo.url} alt={photo.alt} sizes="75px" />
              </button>
            ))}
          </div>
        )}
        <Dialog open={zoom} onClose={() => setZoom(false)} title={product.name}>
          <div className="zoom-image">
            <ProductImage src={image?.url ?? ""} alt={image?.alt ?? product.name} sizes="80vw" />
          </div>
        </Dialog>
      </div>
      <div className="product-purchase">
        <span className="eyebrow">{product.category.name.toUpperCase()}</span>
        <EditorialHeading as="h1" lines={[product.name]} />
        <p className="product-description">{product.description}</p>
        <div className="product-detail-price">
          {money(Number(product.price) + Number(variant?.price_delta ?? 0))}
          <span className="demo-tag">Demonstration price / Taxes included</span>
        </div>
        <div className="swatch-group">
          <div className="swatch-heading">
            <span>Color</span>
            <span>{variant?.name}</span>
          </div>
          <div className="swatches">
            {product.variants
              .filter((v) => v.active)
              .map((v) => (
                <button
                  key={v.id}
                  aria-label={`Select ${v.name}`}
                  aria-pressed={v.id === variantId}
                  className="swatch"
                  style={{ "--color": v.color } as React.CSSProperties}
                  onClick={() => {
                    setVariantId(v.id);
                    setQuantity(1);
                  }}
                />
              ))}
          </div>
        </div>
        <p className="product-stock">
          {variant && variant.stock > 0
            ? `Available in demonstration inventory (${variant.stock})`
            : "Currently unavailable"}
        </p>
        <div className="purchase-row">
          <div className="quantity">
            <button
              aria-label="Decrease quantity"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
            >
              <Minus size={15} />
            </button>
            <span>{quantity}</span>
            <button
              aria-label="Increase quantity"
              onClick={() => setQuantity(quantity + 1)}
              disabled={quantity >= Math.min(10, variant?.stock ?? 0)}
            >
              <Plus size={15} />
            </button>
          </div>
          <button
            className="button"
            disabled={!variant || !variant.stock || add.isPending}
            onClick={() => variant && add.mutate({ variant_id: variant.id, quantity })}
          >
            {add.isPending ? "Adding…" : "Add to bag"}
            <Plus size={18} />
          </button>
        </div>
        <div className="product-secondary-actions">
          {product.configurable && (
            <Link href={`/studio/${product.slug}`} className="text-link">
              Make it yours <ArrowUpRight size={16} />
            </Link>
          )}
          <button
            onClick={() => toggle.mutate({ productId: product.id, saved })}
            disabled={toggle.isPending}
            aria-pressed={saved}
          >
            <Heart size={16} strokeWidth={1.5} fill={saved ? "currentColor" : "none"} />
            {saved ? "Saved object" : "Save for later"}
          </button>
        </div>
        <div className="product-disclosures">
          <details open>
            <summary>Details & materials</summary>
            <dl>
              <dt>SKU</dt>
              <dd>{variant?.sku}</dd>
              {Object.entries(product.specifications).map(([key, value]) => (
                <div key={key} style={{ display: "contents" }}>
                  <dt>{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <p>{product.features.join(". ")}.</p>
          </details>
          <details>
            <summary>Shipping & delivery</summary>
            <p>
              Demo shipping is ₹150, or complimentary above ₹3,000. Delivery service and dates will
              be confirmed before a live launch. No physical orders ship from this demonstration.
            </p>
            <Link href="/policies/shipping" className="text-link">
              Shipping policy
            </Link>
          </details>
          <details>
            <summary>Returns & care</summary>
            <p>
              This is a demonstration catalog. Production return terms and material-specific care
              guidance require confirmation before launch.
            </p>
            <Link href="/policies/returns" className="text-link">
              Returns policy
            </Link>
          </details>
        </div>
      </div>
    </div>
  );
}
