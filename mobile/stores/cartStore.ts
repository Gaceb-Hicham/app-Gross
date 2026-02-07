// Bloom Mobile - Cart Store (Zustand)
import { create } from 'zustand';
import { api } from '@/services/api';

interface CartItem {
    id: string;
    productId: string;
    productName: string;
    productImage: string;
    quantity: number;
    size?: string;
    color?: string;
    originalPrice: number;
    unitPrice: number;
    totalPrice: number;
    campaignId?: string;
    inStock: boolean;
}

interface CartState {
    items: CartItem[];
    subtotal: number;
    discount: number;
    deliveryFee: number;
    total: number;
    isLoading: boolean;

    fetchCart: () => Promise<void>;
    addToCart: (productId: string, quantity?: number, campaignId?: string, size?: string, color?: string) => Promise<boolean>;
    updateQuantity: (id: string, quantity: number) => Promise<void>;
    removeItem: (id: string) => Promise<void>;
    clearCart: () => Promise<void>;
    getItemCount: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
    items: [],
    subtotal: 0,
    discount: 0,
    deliveryFee: 0,
    total: 0,
    isLoading: false,

    fetchCart: async () => {
        set({ isLoading: true });
        try {
            const res = await api.getCart();
            if (res.success) {
                set({
                    items: res.data.items,
                    subtotal: res.data.subtotal,
                    discount: res.data.discount,
                    deliveryFee: res.data.deliveryFee,
                    total: res.data.total,
                    isLoading: false,
                });
            }
        } catch {
            set({ isLoading: false });
        }
    },

    addToCart: async (productId, quantity = 1, campaignId, size, color) => {
        try {
            const res = await api.addToCart(productId, quantity, campaignId, size, color);
            if (res.success) {
                await get().fetchCart();
                return true;
            }
            return false;
        } catch {
            return false;
        }
    },

    updateQuantity: async (id, quantity) => {
        try {
            await api.updateCartItem(id, quantity);
            await get().fetchCart();
        } catch { }
    },

    removeItem: async (id) => {
        try {
            await api.removeFromCart(id);
            set((state) => ({ items: state.items.filter((i) => i.id !== id) }));
            await get().fetchCart();
        } catch { }
    },

    clearCart: async () => {
        try {
            await api.clearCart();
            set({ items: [], subtotal: 0, discount: 0, deliveryFee: 0, total: 0 });
        } catch { }
    },

    getItemCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
}));
