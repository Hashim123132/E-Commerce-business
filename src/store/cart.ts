import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  id: string;
  name: string;
  price: number ;
  image: string;
  size?: string;
  color?: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  total: number;
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      total: 0,
    addItem: (item) => {
        const items = get().items;
        const price = item.price ?? 0; // ensure price is a number

        const existingItem = items.find((i) => i.id === item.id);

        if (existingItem) {
          set({
            items: items.map((i) =>
              i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
            ),
          });
        } else {
          set({
            items: [...items, { ...item, price, quantity: 1 }],
          });
        }

        // Always recalc total safely
        const newItems = get().items;
        const total = newItems.reduce(
          (sum, item) => sum + (item.price ?? 0) * item.quantity,
          0
        );
        set({ total });
      },
      removeItem: (id) => {
        const items = get().items.filter((item) => item.id !== id);
        const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        set({ items, total });
      },
      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }
        
        const items = get().items.map((item) =>
          item.id === id ? { ...item, quantity } : item
        );
        const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        set({ items, total });
      },
      clearCart: () => set({ items: [], total: 0 }),
      getItemCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    {
      name: 'cart-storage',
    }
  )
);