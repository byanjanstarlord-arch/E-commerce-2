"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { addressSchema } from "@/lib/address-schema";
import { AddressFields, type AddressValues } from "@/components/account/address-fields";
import { ProductImage } from "@/components/ui/product-image";
import { useCart, useProfile } from "@/hooks/use-commerce";
import { money, configurationLabel } from "@/lib/format";
import type { Address, Cart } from "@/types/commerce";
type Preview = Cart & { payments_enabled: boolean; tax_note: string };
type PaymentRequest = {
  order_id: string;
  razorpay_order_id: string;
  key_id: string;
  amount: number;
  currency: string;
};
type PaymentResult = { razorpay_payment_id: string; razorpay_signature: string };
type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description: string;
  prefill: { email: string; name: string; contact: string };
  handler: (data: PaymentResult) => Promise<void>;
  modal: { ondismiss: () => void };
  theme: { color: string };
};
declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => {
      open: () => void;
      on: (event: string, callback: () => void) => void;
    };
  }
}

async function loadRazorpay() {
  if (window.Razorpay) return;
  await new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error("The secure payment window could not load. Please retry."));
    };
    document.head.append(script);
  });
}

export function Checkout() {
  const { data: cart, isPending, error: cartError } = useCart();
  const { data: profile } = useProfile();
  const preview = useQuery({
    queryKey: ["checkout-preview", cart?.total, cart?.count],
    queryFn: () => api<Preview>("checkout/preview/", "POST", {}),
    enabled: !!cart?.items.length,
  });
  const addresses = useQuery({
    queryKey: ["addresses"],
    queryFn: () => api<Address[]>("account/addresses/"),
    enabled: !!profile,
  });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddressValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: { country: "IN", line2: "" },
  });
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState("");
  const [paymentBusy, setPaymentBusy] = useState(false);
  const [checkoutKey, setCheckoutKey] = useState<{ fingerprint: string; key: string } | null>(null);
  const client = useQueryClient();
  const router = useRouter();
  if (isPending)
    return (
      <div className="loading-lines">
        <div />
        <div />
      </div>
    );
  if (cartError)
    return (
      <div className="empty-state">
        <p>{cartError.message}</p>
        <Link className="button" href="/cart">
          Return to your bag
        </Link>
      </div>
    );
  if (!cart?.items.length)
    return (
      <div className="empty-state">
        <h2>Something’s missing.</h2>
        <p>Add an object to your bag before checking out.</p>
        <Link href="/shop" className="button">
          Explore the collection
        </Link>
      </div>
    );
  return (
    <div className="checkout-grid">
      <form
        className="checkout-form"
        noValidate
        onSubmit={handleSubmit(async (address) => {
          const addressEmail = email || profile?.email || "";
          if (!z.email().safeParse(addressEmail).success) {
            setMessage("Enter a valid email address for your order.");
            return;
          }
          if (!consent) {
            setMessage("Please agree to the demonstration terms before continuing.");
            return;
          }
          if (!preview.data?.payments_enabled) {
            setMessage(
              "Sandbox payments are not configured. Your bag is saved; no charge or paid order has been created.",
            );
            return;
          }
          setMessage("");
          setPaymentBusy(true);
          try {
            await loadRazorpay();
            const fingerprint = JSON.stringify({ address, email: addressEmail, items: cart.items });
            const requestKey =
              checkoutKey?.fingerprint === fingerprint ? checkoutKey.key : crypto.randomUUID();
            setCheckoutKey({ fingerprint, key: requestKey });
            const order = await api<PaymentRequest>("checkout/create/", "POST", {
              address,
              email: addressEmail,
              consent: true,
              idempotency_key: requestKey,
            });
            if (!window.Razorpay) throw new Error("The payment provider is unavailable.");
            const widget = new window.Razorpay({
              key: order.key_id,
              amount: order.amount,
              currency: order.currency,
              order_id: order.razorpay_order_id,
              name: "OBJECTORY STUDIO",
              description: "Demonstration sandbox order",
              prefill: { name: address.name, email: addressEmail, contact: address.phone },
              theme: { color: "#444a39" },
              modal: {
                ondismiss: () => {
                  setPaymentBusy(false);
                  setMessage(
                    "Payment window closed. Your order remains awaiting verified payment.",
                  );
                },
              },
              handler: async (result) => {
                try {
                  await api("payments/verify/", "POST", { order_id: order.order_id, ...result });
                  await client.invalidateQueries({ queryKey: ["cart"] });
                  await client.invalidateQueries({ queryKey: ["orders"] });
                  router.push(`/account/orders/${order.order_id}`);
                } catch (err) {
                  setMessage(
                    err instanceof Error
                      ? err.message
                      : "We could not verify payment. Please contact the studio.",
                  );
                } finally {
                  setPaymentBusy(false);
                }
              },
            });
            widget.on("payment.failed", () => {
              setPaymentBusy(false);
              setMessage("Payment failed. Your order has not been marked paid. You can retry.");
            });
            widget.open();
          } catch (err) {
            setMessage(err instanceof Error ? err.message : "Please retry checkout.");
            setPaymentBusy(false);
          }
        })}
      >
        <h2>Your details</h2>
        <div className="field">
          <label htmlFor="checkout-email">Email address</label>
          <input
            id="checkout-email"
            type="email"
            autoComplete="email"
            value={email || profile?.email || ""}
            onChange={(event) => setEmail(event.target.value)}
          />
          <p className="subtle">
            For your order details.{" "}
            {profile ? (
              "You’re signed in."
            ) : (
              <Link href="/account" className="text-link">
                Already have an account? Sign in
              </Link>
            )}
          </p>
        </div>
        <h2>Where should it go?</h2>
        {!!addresses.data?.length && (
          <div className="field" style={{ marginBottom: 20 }}>
            <label htmlFor="saved-address">Use a saved address</label>
            <select
              id="saved-address"
              defaultValue=""
              onChange={(event) => {
                const address = addresses.data?.find((a) => a.id === event.target.value);
                if (address) reset({ ...address, country: "IN" });
              }}
            >
              <option value="">Enter a new address</option>
              {addresses.data.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}, {a.city}, {a.pincode}
                </option>
              ))}
            </select>
          </div>
        )}
        <AddressFields register={register} errors={errors} />
        <div className="checkout-notice">
          <ShieldCheck size={20} strokeWidth={1.5} style={{ marginBottom: 8 }} />
          <p>
            {preview.data?.payments_enabled
              ? "Razorpay test mode. Use sandbox payment details only."
              : "This store is a demonstration. Sandbox payments are not connected. You can explore the checkout form; no payment will be taken."}
          </p>
        </div>
        <label className="consent">
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
          />
          <span>
            I understand this is a demo and agree to the{" "}
            <Link href="/policies/terms" style={{ textDecoration: "underline" }}>
              demonstration terms
            </Link>
            .
          </span>
        </label>
        <button
          className="button full"
          style={{ marginTop: 22 }}
          disabled={isSubmitting || paymentBusy || preview.isPending || !!preview.error}
        >
          {preview.data?.payments_enabled
            ? "Continue to sandbox payment"
            : "Review demonstration checkout"}
          <ArrowRight size={17} />
        </button>
        {preview.error && (
          <p className="field-error" role="alert">
            {preview.error.message}
          </p>
        )}
        <p className="form-status" role="status">
          {message}
        </p>
      </form>
      <aside className="checkout-summary">
        <h2>Your considered collection.</h2>
        {cart.items.map((item) => (
          <div className="cart-line" key={item.id}>
            <div className="cart-line-image">
              <ProductImage src={item.image} alt={item.name} sizes="75px" />
            </div>
            <div className="cart-line-details">
              <strong>{item.name}</strong>
              <p>
                {item.variant_name} / Qty {item.quantity}
                <br />
                {configurationLabel(item.configuration)}
              </p>
              <span>{money(item.line_total)}</span>
            </div>
          </div>
        ))}
        <div className="cart-summary">
          <div>
            <span>Subtotal</span>
            <span>{money(preview.data?.subtotal ?? cart.subtotal)}</span>
          </div>
          <div>
            <span>Shipping estimate</span>
            <span>{Number(cart.shipping) === 0 ? "Complimentary" : money(cart.shipping)}</span>
          </div>
          <div className="total">
            <span>Total</span>
            <span>{money(preview.data?.total ?? cart.total)}</span>
          </div>
          <p>
            Your total includes your objects and estimated shipping.
            <br />
            Demonstration prices include sample taxes.
          </p>
        </div>
        <Link className="text-link" href="/cart">
          Edit your bag
        </Link>
      </aside>
    </div>
  );
}
