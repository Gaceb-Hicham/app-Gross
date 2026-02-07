// Bloom Mobile - UI Store (Zustand)
import { create } from 'zustand';

interface UIState {
    // Toast
    toast: { message: string; type: 'success' | 'error' | 'info' } | null;
    showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
    hideToast: () => void;

    // Loading overlay
    isOverlayLoading: boolean;
    setOverlayLoading: (loading: boolean) => void;

    // Search
    searchQuery: string;
    setSearchQuery: (query: string) => void;

    // Filters
    selectedCategory: string | null;
    setSelectedCategory: (id: string | null) => void;

    // Notification badge
    unreadNotifications: number;
    setUnreadNotifications: (count: number) => void;
}

export const useUIStore = create<UIState>((set) => ({
    // Toast
    toast: null,
    showToast: (message, type = 'info') => {
        set({ toast: { message, type } });
        setTimeout(() => set({ toast: null }), 3000);
    },
    hideToast: () => set({ toast: null }),

    // Loading
    isOverlayLoading: false,
    setOverlayLoading: (loading) => set({ isOverlayLoading: loading }),

    // Search
    searchQuery: '',
    setSearchQuery: (query) => set({ searchQuery: query }),

    // Filters
    selectedCategory: null,
    setSelectedCategory: (id) => set({ selectedCategory: id }),

    // Notifications
    unreadNotifications: 0,
    setUnreadNotifications: (count) => set({ unreadNotifications: count }),
}));
