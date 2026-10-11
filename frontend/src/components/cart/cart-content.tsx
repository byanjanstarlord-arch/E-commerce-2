"use client";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart, useUpdateCart } from "@/hooks/use-commerce";
import { useUI } from "@/stores/ui";
import { ProductImage } from "@/components/ui/product-image";
import { configurationLabel, money } from "@/lib/format";

export function CartContent({ full = false }: { full?: boolean }) {
  const { data: cart, isPending, error, refetch } = useCart();
  const update = useUpdateCart();
  const close = useUI((state) => state.setOverlay);
  if (isPending)
    return (
      <div className="loading-lines" aria-label="Loading your bag">
        <div />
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
  if (!cart?.items.length)
    return (
      <div className="empty-state">
        <ShoppingBag size={36} strokeWidth={1} />
        <h3>A little room for possibility.</h3>
        <p>Your bag is waiting for something thoughtful.</p>
        <Link href="/shop" className="button" onClick={() => close(null)}>
          Explore the collection <ArrowRight size={16} />
        </Link>
      </div>
    );
  return (
    <div className={full ? "cart-full-grid" : "cart-inner"}>
      <div className="cart-lines">
        <p role="status" aria-live="polite" className="subtle">
          {cart.count} {cart.count === 1 ? "item" : "items"} in your bag.
        </p>
        {cart.items.map((item) => (
          <article key={item.id} className="cart-line">
            <Link
              href={`/products/${item.slug}`}
              onClick={() => close(null)}
              className="cart-line-image"
            >
              <ProductImage src={item.image} alt={item.name} sizes="140px" />
            </Link>
            <div className="cart-line-details">
              <Link href={`/products/${item.slug}`} onClick={() => close(null)}>
                {item.name}
              </Link>
              <p>
                {item.variant_name}
                {Object.keys(item.configuration).length > 0
                  ? ` / ${configurationLabel(item.configuration)}`
                  : ""}
              </p>
              {!item.available && (
                <p className="field-error">Unavailable. Please remove this item.</p>
              )}
              <strong>{money(item.unit_price)}</strong>
              <div className="cart-line-actions">
                <div className="quantity">
                  <button
                    aria-label={`Decrease ${item.name} quantity`}
                    disabled={update.isPending || item.quantity <= 1}
                    onClick={() => update.mutate({ id: item.id, quantity: item.quantity - 1 })}
                  >
                    <Minus size={14} />
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    aria-label={`Increase ${item.name} quantity`}
                    disabled={update.isPending || item.quantity >= Math.min(10, item.stock)}
                    onClick={() => update.mutate({ id: item.id, quantity: item.quantity + 1 })}
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <button
                  className="icon-button"
                  aria-label={`Remove ${item.name}`}
                  disabled={update.isPending}
                  onClick={() => update.mutate({ id: item.id, quantity: 0 })}
                >
                  <Trash2 size={16} strokeWidth={1.5} />
                </button>
              </div>
              {Object.keys(item.configuration).length > 0 && (
                <Link
                  className="text-link"
                  onClick={() => close(null)}
                  href={`/studio/${item.slug}?line=${item.id}&variant=${item.variant_id}&${new URLSearchParams(item.configuration)}`}
                >
                  Edit configuration
                </Link>
              )}
            </div>
          </article>
        ))}
      </div>
      <div className="cart-summary">
        <div>
          <span>Subtotal</span>
          <span>{money(cart.subtotal)}</span>
        </div>
        <div>
          <span>Estimated shipping</span>
          <span>{Number(cart.shipping) === 0 ? "Complimentary" : money(cart.shipping)}</span>
        </div>
        <div className="total">
          <span>Total</span>
          <span>{money(cart.total)}</span>
        </div>
        <p>
          Demo catalog. Taxes included in sample prices.
          <br />
          Complimentary demo shipping above ₹3,000.
        </p>
        <Link href="/checkout" className="button full" onClick={() => close(null)}>
          Continue to checkout <ArrowRight size={17} />
        </Link>
        {!full && (
          <Link className="text-link centered" href="/cart" onClick={() => close(null)}>
            View your bag
          </Link>
        )}
      </div>
    </div>
  );
}
