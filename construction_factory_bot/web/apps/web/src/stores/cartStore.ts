import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem } from '@pb/shared';

interface CartState {
  items: CartItem[];
  add: (item: CartItem) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  total: () => number;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (i) => {
        const items = get().items;
        const found = items.find(x => x.productId === i.productId);
        set({
          items: found
            ? items.map(x => x.productId === i.productId ? { ...x, qty: x.qty + i.qty } : x)
            : [...items, i],
        });
      },
      remove: (id) => set({ items: get().items.filter(x => x.productId !== id) }),
      setQty: (id, qty) =>
        set({ items: get().items.map(x => x.productId === id ? { ...x, qty } : x) }),
      clear: () => set({ items: [] }),
      total: () => get().items.reduce((s, x) => s + x.price * x.qty, 0),
    }),
    { name: 'pb-cart' }
  )
);