import { create } from 'zustand';
import { Cart } from '@/types';
import api from '@/lib/api';
import axios from 'axios';

interface CartStore {
  cart: Cart | null;
  loading: boolean;
  fetchCart: () => Promise<void>;
  addItem: (productId: number, quantite: number, variantId?: number) => Promise<void>;
  updateItem: (itemId: number, quantite: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  applyCoupon: (code: string) => Promise<void>;
  removeCoupon: () => Promise<void>;
  clearCart: () => void;
}

export const useCartStore = create<CartStore>((set) => ({
  cart: null,
  loading: false,

  fetchCart: async () => {
    set({ loading: true });
    try {
      const { data } = await api.get('/api/cart');
      set({ cart: data.data });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        if (status === 401 || status === 403 || status === 500) {
          set({ cart: null });
          return;
        }
      }
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  addItem: async (productId, quantite, variantId) => {
    const { data } = await api.post('/api/cart/items', { productId, quantite, variantId });
    set({ cart: data.data });
  },

  updateItem: async (itemId, quantite) => {
    const { data } = await api.put(`/api/cart/items/${itemId}`, { quantite });
    set({ cart: data.data });
  },

  removeItem: async (itemId) => {
    const { data } = await api.delete(`/api/cart/items/${itemId}`);
    set({ cart: data.data });
  },

  applyCoupon: async (code) => {
    const { data } = await api.post('/api/cart/coupon', { code });
    set({ cart: data.data });
  },

  removeCoupon: async () => {
    const { data } = await api.delete('/api/cart/coupon');
    set({ cart: data.data });
  },

  clearCart: () => set({ cart: null }),
}));
