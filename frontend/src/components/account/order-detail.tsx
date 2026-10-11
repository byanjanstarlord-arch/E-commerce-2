"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { api } from "@/lib/api";
import { money, configurationLabel } from "@/lib/format";
import type { Order } from "@/types/commerce";
export function OrderDetail({ id }: { id: string }) {
  const {
    data: order,
    isPending,
    error,
  } = useQuery({ queryKey: ["order", id], queryFn: () => api<Order>(`orders/${id}/`) });
  if (isPending) return <p>Loading your order…</p>;
  if (error)
    return (
      <div className="empty-state">
        <h2>Order unavailable.</h2>
        <p>{error.message}</p>
        <Link className="button" href="/account">
          Return to your account
        </Link>
      </div>
    );
  if (!order) return null;
  return (
    <div className="checkout-grid">
      <div>
        <h2>Order {order.id.slice(0, 8).toUpperCase()}</h2>
        <p style={{ marginTop: 20 }}>
          Status: <strong>{order.status}</strong> / Demonstration order
        </p>
        <div className="orders-list" style={{ marginTop: 25 }}>
          {order.items.map((item, index) => (
            <article className="order-card" key={index}>
              <div className="order-card-top">
                <strong>{item.snapshot.name}</strong>
                <span>
                  {item.quantity} × {money(item.unit_price)}
                </span>
              </div>
              <p>
                {item.snapshot.variant} / {configurationLabel(item.snapshot.configuration)}
              </p>
            </article>
          ))}
        </div>
        <h2 style={{ fontSize: 30 }}>Delivery details</h2>
        <p style={{ marginTop: 15 }}>
          {order.address.name}
          <br />
          {order.address.line1}
          <br />
          {order.address.city}, {order.address.state} {order.address.pincode}
        </p>
      </div>
      <div className="checkout-summary">
        <h2>Your order total</h2>
        <div className="cart-summary">
          <div>
            <span>Subtotal</span>
            <span>{money(order.subtotal)}</span>
          </div>
          <div>
            <span>Shipping</span>
            <span>{money(order.shipping)}</span>
          </div>
          <div className="total">
            <span>Total</span>
            <span>{money(order.total)}</span>
          </div>
          <p>
            {order.status === "paid"
              ? "Payment verified with the provider in sandbox mode. No physical fulfillment."
              : "This order is not a confirmation of a successful payment."}
          </p>
        </div>
        <Link href="/account" className="text-link">
          Back to your account
        </Link>
      </div>
    </div>
  );
}
