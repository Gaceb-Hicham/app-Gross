// Bloom Backend - Database Schema Definition
import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

// ============ USERS TABLE ============
export const users = sqliteTable('users', {
    id: text('id').primaryKey(),
    email: text('email').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    name: text('name').notNull(),
    phone: text('phone'),
    avatar: text('avatar'),
    role: text('role', { enum: ['user', 'store_owner', 'admin'] }).notNull().default('user'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
});

// ============ STORES TABLE ============
export const stores = sqliteTable('stores', {
    id: text('id').primaryKey(),
    ownerId: text('owner_id').notNull().references(() => users.id),
    name: text('name').notNull(),
    description: text('description').notNull(),
    logo: text('logo'),
    banner: text('banner'),
    rating: real('rating').notNull().default(0),
    reviewCount: integer('review_count').notNull().default(0),
    followerCount: integer('follower_count').notNull().default(0),
    isVerified: integer('is_verified', { mode: 'boolean' }).notNull().default(false),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
});

// ============ CATEGORIES TABLE ============
export const categories = sqliteTable('categories', {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    nameAr: text('name_ar'),
    icon: text('icon').notNull(),
    image: text('image'),
    parentId: text('parent_id'),
    order: integer('order').notNull().default(0),
});

// ============ PRODUCTS TABLE ============
export const products = sqliteTable('products', {
    id: text('id').primaryKey(),
    storeId: text('store_id').notNull().references(() => stores.id),
    categoryId: text('category_id').notNull().references(() => categories.id),
    name: text('name').notNull(),
    description: text('description').notNull(),
    images: text('images').notNull(), // JSON array
    basePrice: real('base_price').notNull(),
    stock: integer('stock').notNull().default(0),
    rating: real('rating').notNull().default(0),
    reviewCount: integer('review_count').notNull().default(0),
    brand: text('brand'),
    sizes: text('sizes'), // JSON array
    colors: text('colors'), // JSON array
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
});

// ============ CAMPAIGNS TABLE ============
export const campaigns = sqliteTable('campaigns', {
    id: text('id').primaryKey(),
    productId: text('product_id').notNull().references(() => products.id),
    storeId: text('store_id').notNull().references(() => stores.id),
    title: text('title').notNull(),
    description: text('description'),
    startPrice: real('start_price').notNull(),
    currentPrice: real('current_price').notNull(),
    minPrice: real('min_price').notNull(),
    minParticipants: integer('min_participants').notNull().default(5),
    maxParticipants: integer('max_participants'),
    currentParticipants: integer('current_participants').notNull().default(0),
    startDate: text('start_date').notNull(),
    endDate: text('end_date').notNull(),
    status: text('status', { enum: ['draft', 'active', 'completed', 'cancelled', 'expired'] }).notNull().default('draft'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
});

// ============ CAMPAIGN TIERS TABLE ============
export const campaignTiers = sqliteTable('campaign_tiers', {
    id: text('id').primaryKey(),
    campaignId: text('campaign_id').notNull().references(() => campaigns.id),
    participantCount: integer('participant_count').notNull(),
    price: real('price').notNull(),
});

// ============ CAMPAIGN PARTICIPANTS TABLE ============
export const campaignParticipants = sqliteTable('campaign_participants', {
    id: text('id').primaryKey(),
    campaignId: text('campaign_id').notNull().references(() => campaigns.id),
    userId: text('user_id').notNull().references(() => users.id),
    quantity: integer('quantity').notNull().default(1),
    priceAtJoin: real('price_at_join').notNull(),
    joinedAt: text('joined_at').notNull(),
});

// ============ ORDERS TABLE ============
export const orders = sqliteTable('orders', {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id),
    status: text('status', { enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'] }).notNull().default('pending'),
    subtotal: real('subtotal').notNull(),
    discount: real('discount').notNull().default(0),
    deliveryFee: real('delivery_fee').notNull().default(0),
    total: real('total').notNull(),
    deliveryMethod: text('delivery_method', { enum: ['delivery', 'pickup'] }).notNull(),
    addressId: text('address_id'),
    pickupPointId: text('pickup_point_id'),
    paymentMethod: text('payment_method', { enum: ['cash', 'card', 'wallet'] }).notNull(),
    paymentStatus: text('payment_status', { enum: ['pending', 'paid', 'failed', 'refunded'] }).notNull().default('pending'),
    notes: text('notes'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
});

// ============ ORDER ITEMS TABLE ============
export const orderItems = sqliteTable('order_items', {
    id: text('id').primaryKey(),
    orderId: text('order_id').notNull().references(() => orders.id),
    productId: text('product_id').notNull().references(() => products.id),
    campaignId: text('campaign_id'),
    quantity: integer('quantity').notNull(),
    unitPrice: real('unit_price').notNull(),
    totalPrice: real('total_price').notNull(),
    size: text('size'),
    color: text('color'),
});

// ============ CART ITEMS TABLE ============
export const cartItems = sqliteTable('cart_items', {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id),
    productId: text('product_id').notNull().references(() => products.id),
    campaignId: text('campaign_id'),
    quantity: integer('quantity').notNull().default(1),
    size: text('size'),
    color: text('color'),
    createdAt: text('created_at').notNull(),
});

// ============ ADDRESSES TABLE ============
export const addresses = sqliteTable('addresses', {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id),
    label: text('label').notNull(),
    fullName: text('full_name').notNull(),
    phone: text('phone').notNull(),
    addressLine1: text('address_line1').notNull(),
    addressLine2: text('address_line2'),
    city: text('city').notNull(),
    postalCode: text('postal_code'),
    isDefault: integer('is_default', { mode: 'boolean' }).notNull().default(false),
    createdAt: text('created_at').notNull(),
});

// ============ PICKUP POINTS TABLE ============
export const pickupPoints = sqliteTable('pickup_points', {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    address: text('address').notNull(),
    city: text('city').notNull(),
    latitude: real('latitude'),
    longitude: real('longitude'),
    workingHours: text('working_hours').notNull(),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
});

// ============ WISHLIST TABLE ============
export const wishlists = sqliteTable('wishlists', {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id),
    productId: text('product_id').notNull().references(() => products.id),
    createdAt: text('created_at').notNull(),
});

// ============ REVIEWS TABLE ============
export const reviews = sqliteTable('reviews', {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id),
    productId: text('product_id').notNull().references(() => products.id),
    orderId: text('order_id'),
    rating: integer('rating').notNull(),
    comment: text('comment'),
    images: text('images'), // JSON array
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
});

// ============ NOTIFICATIONS TABLE ============
export const notifications = sqliteTable('notifications', {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id),
    type: text('type', { enum: ['campaign', 'order', 'promotion', 'system'] }).notNull(),
    title: text('title').notNull(),
    message: text('message').notNull(),
    data: text('data'), // JSON object
    isRead: integer('is_read', { mode: 'boolean' }).notNull().default(false),
    createdAt: text('created_at').notNull(),
});

// ============ STORE FOLLOWERS TABLE ============
export const storeFollowers = sqliteTable('store_followers', {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id),
    storeId: text('store_id').notNull().references(() => stores.id),
    createdAt: text('created_at').notNull(),
});

// ============ REFRESH TOKENS TABLE ============
export const refreshTokens = sqliteTable('refresh_tokens', {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id),
    token: text('token').notNull(),
    expiresAt: text('expires_at').notNull(),
    createdAt: text('created_at').notNull(),
});
