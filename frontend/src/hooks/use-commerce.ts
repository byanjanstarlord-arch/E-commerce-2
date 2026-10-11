"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, session } from "@/lib/api";
import { useUI } from "@/stores/ui";
import type { Cart, Product, Configuration, Profile } from "@/types/commerce";

export const useCart = () =>
  useQuery({ queryKey: ["cart"], queryFn: () => api<Cart>("cart/"), staleTime: 15000 });
export const useWishlist = () =>
  useQuery({
    queryKey: ["wishlist"],
    queryFn: () => api<Product[]>("wishlist/"),
    staleTime: 15000,
  });
export const useProfile = () =>
  useQuery({
    queryKey: ["profile"],
    queryFn: async () => (await session(true)).profile,
    staleTime: 30000,
  });
export function useAddToCart() {
  const client = useQueryClient();
  const notify = useUI((state) => state.notify);
  const open = useUI((state) => state.setOverlay);
  return useMutation({
    mutationFn: (data: { variant_id: string; quantity: number; configuration?: Configuration }) =>
      api<Cart>("cart/items/", "POST", data),
    onSuccess: (cart) => {
      client.setQueryData(["cart"], cart);
      notify("Added to your bag.");
      open("cart");
    },
    onError: (error) => notify(error.message),
  });
}
export function useUpdateCart() {
  const client = useQueryClient();
  const notify = useUI((state) => state.notify);
  return useMutation({
    mutationFn: ({ id, quantity }: { id: string; quantity: number }) =>
      api<Cart>(
        `cart/items/${id}/`,
        quantity === 0 ? "DELETE" : "PATCH",
        quantity === 0 ? undefined : { quantity },
      ),
    onSuccess: (cart) => {
      client.setQueryData(["cart"], cart);
      notify("Your bag has been updated.");
    },
    onError: (error) => notify(error.message),
  });
}
export function useToggleWishlist() {
  const client = useQueryClient();
  const notify = useUI((state) => state.notify);
  return useMutation({
    mutationFn: ({ productId, saved }: { productId: string; saved: boolean }) =>
      api<Product[]>(
        saved ? `wishlist/items/${productId}/` : "wishlist/items/",
        saved ? "DELETE" : "POST",
        saved ? undefined : { product_id: productId },
      ),
    onSuccess: (items) => {
      client.setQueryData(["wishlist"], items);
      notify("Saved objects updated.");
    },
    onError: (error) => notify(error.message),
  });
}
export type AuthResult = { profile: Profile; cart: Cart; message: string };
