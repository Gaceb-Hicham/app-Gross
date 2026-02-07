// Bloom Mobile - API Client Service
import { API_CONFIG } from '@/constants/config';
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'bloom_auth_token';

class ApiClient {
    private baseUrl: string;
    private token: string | null = null;

    constructor() {
        this.baseUrl = API_CONFIG.baseUrl;
        this.loadToken();
    }

    private async loadToken() {
        try {
            this.token = await SecureStore.getItemAsync(TOKEN_KEY);
        } catch (e) {
            console.log('Could not load token');
        }
    }

    async setToken(token: string) {
        this.token = token;
        await SecureStore.setItemAsync(TOKEN_KEY, token);
    }

    async clearToken() {
        this.token = null;
        await SecureStore.deleteItemAsync(TOKEN_KEY);
    }

    getToken() {
        return this.token;
    }

    private async request<T>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<T> {
        const url = `${this.baseUrl}${endpoint}`;

        const headers: HeadersInit = {
            'Content-Type': 'application/json',
            ...options.headers,
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        const response = await fetch(url, {
            ...options,
            headers,
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Request failed');
        }

        return data;
    }

    // Auth
    async login(email: string, password: string) {
        const res = await this.request<any>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        if (res.success && res.data.token) {
            await this.setToken(res.data.token);
        }
        return res;
    }

    async register(email: string, password: string, name: string, phone?: string) {
        const res = await this.request<any>('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ email, password, name, phone }),
        });
        if (res.success && res.data.token) {
            await this.setToken(res.data.token);
        }
        return res;
    }

    async logout() {
        await this.request('/auth/logout', { method: 'POST' }).catch(() => { });
        await this.clearToken();
    }

    async getMe() {
        return this.request<any>('/auth/me');
    }

    async updateProfile(data: { name?: string; phone?: string; avatar?: string }) {
        return this.request<any>('/auth/profile', { method: 'PUT', body: JSON.stringify(data) });
    }

    async changePassword(currentPassword: string, newPassword: string) {
        return this.request<any>('/auth/password', {
            method: 'PUT',
            body: JSON.stringify({ currentPassword, newPassword }),
        });
    }

    // Products
    async getProducts(params?: Record<string, string>) {
        const query = params ? '?' + new URLSearchParams(params).toString() : '';
        return this.request<any>(`/products${query}`);
    }

    async getProduct(id: string) {
        return this.request<any>(`/products/${id}`);
    }

    async getFeaturedProducts() {
        return this.request<any>('/products/featured/home');
    }

    // Categories
    async getCategories() {
        return this.request<any>('/categories');
    }

    async getCategory(id: string) {
        return this.request<any>(`/categories/${id}`);
    }

    // Stores
    async getStores(params?: Record<string, string>) {
        const query = params ? '?' + new URLSearchParams(params).toString() : '';
        return this.request<any>(`/stores${query}`);
    }

    async getStore(id: string) {
        return this.request<any>(`/stores/${id}`);
    }

    async getStoreProducts(id: string, page = 1) {
        return this.request<any>(`/stores/${id}/products?page=${page}`);
    }

    async followStore(id: string) {
        return this.request<any>(`/stores/${id}/follow`, { method: 'POST' });
    }

    // Campaigns
    async getCampaigns(params?: Record<string, string>) {
        const query = params ? '?' + new URLSearchParams(params).toString() : '';
        return this.request<any>(`/campaigns${query}`);
    }

    async getCampaign(id: string) {
        return this.request<any>(`/campaigns/${id}`);
    }

    async joinCampaign(id: string, quantity = 1, size?: string, color?: string) {
        return this.request<any>(`/campaigns/${id}/join`, {
            method: 'POST',
            body: JSON.stringify({ quantity, size, color }),
        });
    }

    async leaveCampaign(id: string) {
        return this.request<any>(`/campaigns/${id}/leave`, { method: 'POST' });
    }

    async getJoinedCampaigns() {
        return this.request<any>('/campaigns/user/joined');
    }

    // Cart
    async getCart() {
        return this.request<any>('/cart');
    }

    async addToCart(productId: string, quantity = 1, campaignId?: string, size?: string, color?: string) {
        return this.request<any>('/cart/add', {
            method: 'POST',
            body: JSON.stringify({ productId, quantity, campaignId, size, color }),
        });
    }

    async updateCartItem(id: string, quantity: number) {
        return this.request<any>(`/cart/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ quantity }),
        });
    }

    async removeFromCart(id: string) {
        return this.request<any>(`/cart/${id}`, { method: 'DELETE' });
    }

    async clearCart() {
        return this.request<any>('/cart', { method: 'DELETE' });
    }

    // Orders
    async getOrders() {
        return this.request<any>('/orders');
    }

    async getOrder(id: string) {
        return this.request<any>(`/orders/${id}`);
    }

    async createOrder(data: {
        deliveryMethod: string;
        addressId?: string;
        pickupPointId?: string;
        paymentMethod: string;
        notes?: string;
    }) {
        return this.request<any>('/orders', { method: 'POST', body: JSON.stringify(data) });
    }

    async cancelOrder(id: string) {
        return this.request<any>(`/orders/${id}/cancel`, { method: 'POST' });
    }

    // Wishlist
    async getWishlist() {
        return this.request<any>('/wishlist');
    }

    async addToWishlist(productId: string) {
        return this.request<any>(`/wishlist/${productId}`, { method: 'POST' });
    }

    async removeFromWishlist(productId: string) {
        return this.request<any>(`/wishlist/${productId}`, { method: 'DELETE' });
    }

    // Addresses
    async getAddresses() {
        return this.request<any>('/addresses');
    }

    async addAddress(data: any) {
        return this.request<any>('/addresses', { method: 'POST', body: JSON.stringify(data) });
    }

    async updateAddress(id: string, data: any) {
        return this.request<any>(`/addresses/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    }

    async deleteAddress(id: string) {
        return this.request<any>(`/addresses/${id}`, { method: 'DELETE' });
    }

    async getPickupPoints() {
        return this.request<any>('/addresses/pickup-points');
    }

    // Reviews
    async getProductReviews(productId: string, page = 1) {
        return this.request<any>(`/reviews/product/${productId}?page=${page}`);
    }

    async addReview(productId: string, rating: number, comment?: string) {
        return this.request<any>('/reviews', {
            method: 'POST',
            body: JSON.stringify({ productId, rating, comment }),
        });
    }

    // Notifications
    async getNotifications() {
        return this.request<any>('/notifications');
    }

    async markNotificationRead(id: string) {
        return this.request<any>(`/notifications/${id}/read`, { method: 'PUT' });
    }

    async markAllNotificationsRead() {
        return this.request<any>('/notifications/read-all', { method: 'PUT' });
    }
}

export const api = new ApiClient();
