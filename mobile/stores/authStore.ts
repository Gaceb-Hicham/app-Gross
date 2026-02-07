// Bloom Mobile - Auth Store (Zustand)
import { create } from 'zustand';
import { api } from '@/services/api';

interface User {
    id: string;
    email: string;
    name: string;
    phone?: string;
    avatar?: string;
    role: 'user' | 'store_owner' | 'admin';
    store?: { id: string; name: string; logo?: string };
}

interface AuthState {
    user: User | null;
    isLoggedIn: boolean;
    isLoading: boolean;
    error: string | null;

    login: (email: string, password: string) => Promise<boolean>;
    register: (email: string, password: string, name: string, phone?: string) => Promise<boolean>;
    logout: () => Promise<void>;
    checkAuth: () => Promise<void>;
    updateProfile: (data: Partial<User>) => Promise<boolean>;
    changePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
    clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    isLoggedIn: false,
    isLoading: true,
    error: null,

    login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
            const res = await api.login(email, password);
            if (res.success) {
                set({ user: res.data.user, isLoggedIn: true, isLoading: false });
                return true;
            }
            set({ error: res.error, isLoading: false });
            return false;
        } catch (e: any) {
            set({ error: e.message, isLoading: false });
            return false;
        }
    },

    register: async (email, password, name, phone) => {
        set({ isLoading: true, error: null });
        try {
            const res = await api.register(email, password, name, phone);
            if (res.success) {
                set({ user: res.data.user, isLoggedIn: true, isLoading: false });
                return true;
            }
            set({ error: res.error, isLoading: false });
            return false;
        } catch (e: any) {
            set({ error: e.message, isLoading: false });
            return false;
        }
    },

    logout: async () => {
        await api.logout();
        set({ user: null, isLoggedIn: false });
    },

    checkAuth: async () => {
        set({ isLoading: true });
        try {
            if (!api.getToken()) {
                set({ isLoading: false });
                return;
            }
            const res = await api.getMe();
            if (res.success) {
                set({ user: res.data, isLoggedIn: true, isLoading: false });
            } else {
                set({ isLoading: false });
            }
        } catch {
            set({ isLoading: false });
        }
    },

    updateProfile: async (data) => {
        try {
            const res = await api.updateProfile(data);
            if (res.success) {
                set((state) => ({ user: { ...state.user!, ...res.data } }));
                return true;
            }
            return false;
        } catch {
            return false;
        }
    },

    changePassword: async (currentPassword, newPassword) => {
        try {
            const res = await api.changePassword(currentPassword, newPassword);
            return res.success;
        } catch {
            return false;
        }
    },

    clearError: () => set({ error: null }),
}));
