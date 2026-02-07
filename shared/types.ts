// Bloom Backend - Shared Type Definitions

// ============ USER TYPES ============
export type UserRole = 'user' | 'store_owner' | 'admin';

export interface User {
    id: string;
    email: string;
    passwordHash: string;
    name: string;
    phone?: string;
    avatar?: string;
    role: UserRole;
    createdAt: string;
    updatedAt: string;
}

export interface UserProfile {
    id: string;
    email: string;
    name: string;
    phone?: string;
    avatar?: string;
    role: UserRole;
}

// ============ STORE TYPES ============
export interface Store {
    id: string;
    ownerId: string;
    name: string;
    description: string;
    logo?: string;
    banner?: string;
    rating: number;
    reviewCount: number;
    followerCount: number;
    isVerified: boolean;
    createdAt: string;
    updatedAt: string;
}

// ============ CATEGORY TYPES ============
export interface Category {
    id: string;
    name: string;
    nameAr?: string;
    icon: string;
    image?: string;
    parentId?: string;
    order: number;
}

// ============ PRODUCT TYPES ============
export interface Product {
    id: string;
    storeId: string;
    categoryId: string;
    name: string;
    description: string;
    images: string[];
    basePrice: number;
    stock: number;
    rating: number;
    reviewCount: number;
    brand?: string;
    sizes?: string[];
    colors?: string[];
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface ProductWithStore extends Product {
    store: Pick<Store, 'id' | 'name' | 'logo' | 'isVerified'>;
    category: Pick<Category, 'id' | 'name'>;
    activeCampaign?: CampaignSummary;
}

// ============ CAMPAIGN TYPES ============
export type CampaignStatus = 'draft' | 'active' | 'completed' | 'cancelled' | 'expired';

export interface Campaign {
    id: string;
    productId: string;
    storeId: string;
    title: string;
    description?: string;
    startPrice: number;
    currentPrice: number;
    minPrice: number;
    minParticipants: number;
    maxParticipants?: number;
    currentParticipants: number;
    startDate: string;
    endDate: string;
    status: CampaignStatus;
    createdAt: string;
    updatedAt: string;
}

export interface CampaignTier {
    id: string;
    campaignId: string;
    participantCount: number;
    price: number;
}

export interface CampaignSummary {
    id: string;
    startPrice: number;
    currentPrice: number;
    minPrice: number;
    currentParticipants: number;
    endDate: string;
    status: CampaignStatus;
}

export interface CampaignWithDetails extends Campaign {
    product: ProductWithStore;
    tiers: CampaignTier[];
}

export interface CampaignParticipant {
    id: string;
    campaignId: string;
    userId: string;
    quantity: number;
    priceAtJoin: number;
    joinedAt: string;
}

// ============ ORDER TYPES ============
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type DeliveryMethod = 'delivery' | 'pickup';
export type PaymentMethod = 'cash' | 'card' | 'wallet';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface Order {
    id: string;
    userId: string;
    status: OrderStatus;
    subtotal: number;
    discount: number;
    deliveryFee: number;
    total: number;
    deliveryMethod: DeliveryMethod;
    addressId?: string;
    pickupPointId?: string;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

export interface OrderItem {
    id: string;
    orderId: string;
    productId: string;
    campaignId?: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    size?: string;
    color?: string;
}

export interface OrderWithItems extends Order {
    items: (OrderItem & { product: Pick<Product, 'id' | 'name' | 'images'> })[];
}

// ============ CART TYPES ============
export interface CartItem {
    id: string;
    userId: string;
    productId: string;
    campaignId?: string;
    quantity: number;
    size?: string;
    color?: string;
    createdAt: string;
}

export interface CartItemWithDetails extends CartItem {
    product: ProductWithStore;
    campaign?: CampaignSummary;
    unitPrice: number;
    totalPrice: number;
}

// ============ ADDRESS TYPES ============
export interface Address {
    id: string;
    userId: string;
    label: string;
    fullName: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    postalCode?: string;
    isDefault: boolean;
    createdAt: string;
}

export interface PickupPoint {
    id: string;
    name: string;
    address: string;
    city: string;
    latitude?: number;
    longitude?: number;
    workingHours: string;
    isActive: boolean;
}

// ============ WISHLIST & REVIEWS ============
export interface WishlistItem {
    id: string;
    userId: string;
    productId: string;
    createdAt: string;
}

export interface Review {
    id: string;
    userId: string;
    productId: string;
    orderId?: string;
    rating: number;
    comment?: string;
    images?: string[];
    createdAt: string;
    updatedAt: string;
}

export interface ReviewWithUser extends Review {
    user: Pick<UserProfile, 'id' | 'name' | 'avatar'>;
}

// ============ NOTIFICATION TYPES ============
export type NotificationType = 'campaign' | 'order' | 'promotion' | 'system';

export interface Notification {
    id: string;
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    data?: Record<string, unknown>;
    isRead: boolean;
    createdAt: string;
}

// ============ STORE FOLLOWER ============
export interface StoreFollower {
    id: string;
    userId: string;
    storeId: string;
    createdAt: string;
}

// ============ API RESPONSE TYPES ============
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
}

// ============ AUTH TYPES ============
export interface AuthTokens {
    accessToken: string;
    refreshToken?: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    email: string;
    password: string;
    name: string;
    phone?: string;
}

export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
}
