import { create } from "zustand";
type Overlay = "cart" | "search" | "menu" | null;
type UIState = {
  overlay: Overlay;
  setOverlay: (overlay: Overlay) => void;
  notice: string;
  notify: (message: string) => void;
};
export const useUI = create<UIState>((set) => ({
  overlay: null,
  setOverlay: (overlay) => set({ overlay }),
  notice: "",
  notify: (notice) => set({ notice }),
}));
