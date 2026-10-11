"use client";
import Link from "next/link";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2, ArrowUpRight } from "lucide-react";
import { useProfile } from "@/hooks/use-commerce";
import { useUI } from "@/stores/ui";
import { api, session } from "@/lib/api";
import { configurationLabel, money } from "@/lib/format";
import { addressSchema } from "@/lib/address-schema";
import { AddressFields, type AddressValues } from "./address-fields";
import { AuthForm } from "./auth-form";
import type { Address, Order, SavedConfiguration, Profile } from "@/types/commerce";

export function Account() {
  const { data: profile, isPending, error, refetch } = useProfile();
  const client = useQueryClient();
  const notify = useUI((state) => state.notify);
  const [editingAddress, setEditingAddress] = useState(false);
  const [name, setName] = useState("");
  const [profileEditing, setProfileEditing] = useState(false);
  const orders = useQuery({
    queryKey: ["orders"],
    queryFn: () => api<Order[]>("account/orders/"),
    enabled: !!profile,
  });
  const addresses = useQuery({
    queryKey: ["addresses"],
    queryFn: () => api<Address[]>("account/addresses/"),
    enabled: !!profile,
  });
  const configurations = useQuery({
    queryKey: ["configurations"],
    queryFn: () => api<SavedConfiguration[]>("configurations/"),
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
  const signout = useMutation({
    mutationFn: () => api("auth/logout/", "POST", {}),
    onSuccess: async () => {
      await session(true);
      client.clear();
      notify("You’re signed out.");
    },
    onError: (err) => notify(err.message),
  });
  if (isPending)
    return (
      <div className="loading-lines">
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
  const saved = (
    <section id="saved-configurations">
      <h2>Your studio designs.</h2>
      {configurations.error && <p className="field-error">{configurations.error.message}</p>}
      {configurations.data?.length ? (
        <div className="saved-config-list">
          {configurations.data.map((item) => (
            <article className="saved-config" key={item.id}>
              <div>
                <strong>{item.name}</strong>
                <p>{configurationLabel(item.configuration)}</p>
                <Link
                  className="text-link"
                  href={`/studio/${item.slug}?variant=${item.variant_id}&${new URLSearchParams(item.configuration)}`}
                >
                  Return to the studio
                  <ArrowUpRight size={13} />
                </Link>
              </div>
              <button
                className="icon-button"
                aria-label={`Delete ${item.name}`}
                onClick={async () => {
                  try {
                    await api(`configurations/${item.id}/`, "DELETE");
                    client.invalidateQueries({ queryKey: ["configurations"] });
                  } catch (err) {
                    notify(err instanceof Error ? err.message : "Please retry.");
                  }
                }}
              >
                <Trash2 size={16} />
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <p>No designs saved yet.</p>
          <Link className="button secondary" href="/studio/modular-desk-organizer">
            Make an object yours
          </Link>
        </div>
      )}
    </section>
  );
  if (!profile)
    return (
      <>
        <AuthForm />
        <div className="account-main" style={{ maxWidth: 750, margin: "35px auto 0" }}>
          {saved}
          <p className="subtle">
            Guest designs are stored with your browser session. Sign in to keep them with your
            account.
          </p>
        </div>
      </>
    );
  return (
    <div className="account-grid">
      <nav className="account-nav" aria-label="Account navigation">
        <a href="#profile">Your profile</a>
        <a href="#orders">Your orders</a>
        <a href="#addresses">Address book</a>
        <a href="#saved-configurations">Studio designs</a>
        <Link href="/wishlist">Saved objects</Link>
        <button disabled={signout.isPending} onClick={() => signout.mutate()}>
          Sign out
        </button>
      </nav>
      <div className="account-main">
        <section id="profile">
          <h2>Welcome back, {profile.first_name}.</h2>
          <p className="subtle">{profile.email}</p>
          {profileEditing ? (
            <form
              style={{ maxWidth: 350, margin: "20px 0 35px" }}
              onSubmit={async (event) => {
                event.preventDefault();
                try {
                  const updated = await api<Profile>("account/profile/", "PATCH", {
                    first_name: name,
                  });
                  client.setQueryData(["profile"], updated);
                  setProfileEditing(false);
                  notify("Your profile has been updated.");
                } catch (err) {
                  notify(err instanceof Error ? err.message : "Please retry.");
                }
              }}
            >
              <div className="field">
                <label htmlFor="profile-name">Your name</label>
                <input
                  id="profile-name"
                  value={name}
                  maxLength={100}
                  required
                  onChange={(event) => setName(event.target.value)}
                />
              </div>
              <button className="button secondary" style={{ marginTop: 15 }}>
                Save profile
              </button>
            </form>
          ) : (
            <button
              className="button secondary"
              style={{ margin: "20px 0 40px" }}
              onClick={() => {
                setName(profile.first_name);
                setProfileEditing(true);
              }}
            >
              Edit profile
            </button>
          )}
        </section>
        <section id="orders">
          <h2>Your orders.</h2>
          {orders.error && <p className="field-error">{orders.error.message}</p>}
          {orders.isPending ? (
            <p>Loading orders…</p>
          ) : orders.data?.length ? (
            <div className="orders-list">
              {orders.data.map((order) => (
                <Link className="order-card" key={order.id} href={`/account/orders/${order.id}`}>
                  <div className="order-card-top">
                    <span>Order {order.id.slice(0, 8).toUpperCase()}</span>
                    <strong>{order.status}</strong>
                    <span>{money(order.total)}</span>
                  </div>
                  <p>
                    {new Date(order.created_at).toLocaleDateString("en-IN")} /{" "}
                    {order.items.map((i) => i.snapshot.name).join(", ")}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h3>Your next everyday favorite awaits.</h3>
              <p>Your orders will appear here after verified sandbox payment.</p>
              <Link className="button secondary" href="/shop">
                Explore the collection
              </Link>
            </div>
          )}
        </section>
        {saved}
        <section id="addresses">
          <h2>Your address book.</h2>
          {addresses.error && <p className="field-error">{addresses.error.message}</p>}
          <div className="address-list">
            {addresses.data?.map((address) => (
              <article className="address-card" key={address.id}>
                <strong>{address.name}</strong>
                <p>
                  {address.line1}
                  <br />
                  {address.line2 && (
                    <>
                      {address.line2}
                      <br />
                    </>
                  )}
                  {address.city}, {address.state} {address.pincode}
                  <br />
                  {address.phone}
                </p>
                <button
                  className="icon-button"
                  aria-label={`Remove address for ${address.name}`}
                  onClick={async () => {
                    try {
                      await api(`account/addresses/${address.id}/`, "DELETE");
                      client.invalidateQueries({ queryKey: ["addresses"] });
                    } catch (err) {
                      notify(err instanceof Error ? err.message : "Please retry.");
                    }
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </article>
            ))}
          </div>
          {editingAddress ? (
            <form
              className="address-form"
              noValidate
              onSubmit={handleSubmit(async (values) => {
                try {
                  await api("account/addresses/", "POST", values);
                  client.invalidateQueries({ queryKey: ["addresses"] });
                  setEditingAddress(false);
                  reset();
                  notify("Address saved.");
                } catch (err) {
                  notify(err instanceof Error ? err.message : "Please retry.");
                }
              })}
            >
              <AddressFields register={register} errors={errors} />
              <button className="button" disabled={isSubmitting}>
                Save address
              </button>
            </form>
          ) : (
            <button className="button secondary" onClick={() => setEditingAddress(true)}>
              Add an address
            </button>
          )}
        </section>
      </div>
    </div>
  );
}
