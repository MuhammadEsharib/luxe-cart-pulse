import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartLine {
  variantId: string;
  productId: string;
  productSlug: string;
  productName: string;
  size: string;
  color: string;
  unitPrice: number;
  image: string | null;
  quantity: number;
  maxStock: number;
}

interface CartState {
  isOpen: boolean;
  lines: CartLine[];
  open: () => void;
  close: () => void;
  toggle: () => void;
  addLine: (line: CartLine) => void;
  removeLine: (variantId: string) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  replaceLines: (lines: CartLine[]) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      isOpen: false,
      lines: [],
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      toggle: () => set((s) => ({ isOpen: !s.isOpen })),
      addLine: (line) =>
        set((s) => {
          const existing = s.lines.find((l) => l.variantId === line.variantId);
          if (existing) {
            return {
              isOpen: true,
              lines: s.lines.map((l) =>
                l.variantId === line.variantId
                  ? { ...l, quantity: Math.min(l.quantity + line.quantity, l.maxStock) }
                  : l,
              ),
            };
          }
          return { isOpen: true, lines: [...s.lines, line] };
        }),
      removeLine: (variantId) =>
        set((s) => ({ lines: s.lines.filter((l) => l.variantId !== variantId) })),
      setQuantity: (variantId, quantity) =>
        set((s) => ({
          lines: s.lines.map((l) =>
            l.variantId === variantId
              ? { ...l, quantity: Math.max(1, Math.min(quantity, l.maxStock)) }
              : l,
          ),
        })),
      replaceLines: (lines) => set({ lines }),
      clear: () => set({ lines: [] }),
    }),
    { name: "nike-cart" },
  ),
);

export const selectCartCount = (s: CartState) =>
  s.lines.reduce((n, l) => n + l.quantity, 0);
export const selectCartTotal = (s: CartState) =>
  s.lines.reduce((n, l) => n + l.quantity * l.unitPrice, 0);
