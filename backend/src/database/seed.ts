// Bloom Backend - Seed Data
import { sqlite } from './db.js';
import { initializeDatabase } from './init.js';
import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';

const now = () => new Date().toISOString();

async function seed() {
    console.log('🌱 Starting database seed...');

    // Initialize database tables
    initializeDatabase();

    // Clear existing data
    sqlite.exec(`
    DELETE FROM refresh_tokens;
    DELETE FROM store_followers;
    DELETE FROM notifications;
    DELETE FROM reviews;
    DELETE FROM wishlists;
    DELETE FROM order_items;
    DELETE FROM orders;
    DELETE FROM cart_items;
    DELETE FROM addresses;
    DELETE FROM campaign_participants;
    DELETE FROM campaign_tiers;
    DELETE FROM campaigns;
    DELETE FROM products;
    DELETE FROM categories;
    DELETE FROM stores;
    DELETE FROM pickup_points;
    DELETE FROM users;
  `);

    // ============ USERS ============
    const passwordHash = await bcrypt.hash('password123', 10);

    const users = [
        { id: 'user-1', email: 'sarah@example.com', name: 'Sarah Johnson', phone: '+1234567890', role: 'user' },
        { id: 'user-2', email: 'emma@example.com', name: 'Emma Williams', phone: '+1234567891', role: 'user' },
        { id: 'user-3', email: 'olivia@example.com', name: 'Olivia Brown', phone: '+1234567892', role: 'user' },
        { id: 'user-4', email: 'ava@example.com', name: 'Ava Davis', phone: '+1234567893', role: 'user' },
        { id: 'user-5', email: 'mia@example.com', name: 'Mia Miller', phone: '+1234567894', role: 'user' },
        { id: 'store-owner-1', email: 'boutique@example.com', name: 'Bella Fashion', phone: '+1234567895', role: 'store_owner' },
        { id: 'store-owner-2', email: 'glam@example.com', name: 'Glamour House', phone: '+1234567896', role: 'store_owner' },
        { id: 'store-owner-3', email: 'chic@example.com', name: 'Chic Collection', phone: '+1234567897', role: 'store_owner' },
        { id: 'store-owner-4', email: 'luxe@example.com', name: 'Luxe Living', phone: '+1234567898', role: 'store_owner' },
        { id: 'admin-1', email: 'admin@bloom.com', name: 'Admin User', phone: '+1234567899', role: 'admin' },
    ];

    const insertUser = sqlite.prepare(`
    INSERT INTO users (id, email, password_hash, name, phone, role, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

    for (const user of users) {
        insertUser.run(user.id, user.email, passwordHash, user.name, user.phone, user.role, now(), now());
    }
    console.log(`✅ Created ${users.length} users`);

    // ============ CATEGORIES ============
    const categories = [
        { id: 'cat-1', name: 'Clothing', nameAr: 'ملابس', icon: '👗', order: 1 },
        { id: 'cat-2', name: 'Accessories', nameAr: 'إكسسوارات', icon: '👜', order: 2 },
        { id: 'cat-3', name: 'Jewelry', nameAr: 'مجوهرات', icon: '💎', order: 3 },
        { id: 'cat-4', name: 'Perfumes', nameAr: 'عطور', icon: '🌸', order: 4 },
        { id: 'cat-5', name: 'Bags', nameAr: 'حقائب', icon: '👛', order: 5 },
        { id: 'cat-6', name: 'Shoes', nameAr: 'أحذية', icon: '👠', order: 6 },
        { id: 'cat-7', name: 'Beauty', nameAr: 'جمال', icon: '💄', order: 7 },
        { id: 'cat-8', name: 'Watches', nameAr: 'ساعات', icon: '⌚', order: 8 },
        // Subcategories
        { id: 'cat-1-1', name: 'Dresses', nameAr: 'فساتين', icon: '👗', parentId: 'cat-1', order: 1 },
        { id: 'cat-1-2', name: 'Tops', nameAr: 'قمصان', icon: '👚', parentId: 'cat-1', order: 2 },
        { id: 'cat-1-3', name: 'Pants', nameAr: 'بناطيل', icon: '👖', parentId: 'cat-1', order: 3 },
        { id: 'cat-1-4', name: 'Abayas', nameAr: 'عبايات', icon: '🧕', parentId: 'cat-1', order: 4 },
        { id: 'cat-2-1', name: 'Scarves', nameAr: 'أوشحة', icon: '🧣', parentId: 'cat-2', order: 1 },
        { id: 'cat-2-2', name: 'Belts', nameAr: 'أحزمة', icon: '🎀', parentId: 'cat-2', order: 2 },
        { id: 'cat-3-1', name: 'Necklaces', nameAr: 'قلائد', icon: '📿', parentId: 'cat-3', order: 1 },
        { id: 'cat-3-2', name: 'Earrings', nameAr: 'أقراط', icon: '💫', parentId: 'cat-3', order: 2 },
        { id: 'cat-3-3', name: 'Bracelets', nameAr: 'أساور', icon: '🔗', parentId: 'cat-3', order: 3 },
    ];

    const insertCategory = sqlite.prepare(`
    INSERT INTO categories (id, name, name_ar, icon, parent_id, "order")
    VALUES (?, ?, ?, ?, ?, ?)
  `);

    for (const cat of categories) {
        insertCategory.run(cat.id, cat.name, cat.nameAr, cat.icon, cat.parentId || null, cat.order);
    }
    console.log(`✅ Created ${categories.length} categories`);

    // ============ STORES ============
    const storesData = [
        {
            id: 'store-1',
            ownerId: 'store-owner-1',
            name: 'Bella Fashion Boutique',
            description: 'Your destination for elegant and trendy fashion. We curate the finest collection of dresses, tops, and accessories for the modern woman.',
            logo: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200',
            banner: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800',
            rating: 4.8,
            reviewCount: 342,
            followerCount: 2150,
            isVerified: true,
        },
        {
            id: 'store-2',
            ownerId: 'store-owner-2',
            name: 'Glamour House',
            description: 'Luxury perfumes and cosmetics from the world\'s most prestigious brands. Experience elegance and sophistication.',
            logo: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=200',
            banner: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800',
            rating: 4.9,
            reviewCount: 567,
            followerCount: 3420,
            isVerified: true,
        },
        {
            id: 'store-3',
            ownerId: 'store-owner-3',
            name: 'Chic Collection',
            description: 'Contemporary jewelry and accessories for every occasion. From everyday elegance to special event glamour.',
            logo: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=200',
            banner: 'https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=800',
            rating: 4.7,
            reviewCount: 234,
            followerCount: 1890,
            isVerified: true,
        },
        {
            id: 'store-4',
            ownerId: 'store-owner-4',
            name: 'Luxe Living',
            description: 'Premium handbags and leather goods. Timeless designs that speak to your sophisticated style.',
            logo: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=200',
            banner: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800',
            rating: 4.6,
            reviewCount: 189,
            followerCount: 1245,
            isVerified: false,
        },
    ];

    const insertStore = sqlite.prepare(`
    INSERT INTO stores (id, owner_id, name, description, logo, banner, rating, review_count, follower_count, is_verified, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

    for (const store of storesData) {
        insertStore.run(
            store.id, store.ownerId, store.name, store.description,
            store.logo, store.banner, store.rating, store.reviewCount,
            store.followerCount, store.isVerified ? 1 : 0, now(), now()
        );
    }
    console.log(`✅ Created ${storesData.length} stores`);

    // ============ PRODUCTS ============
    const productsData = [
        // Store 1 - Bella Fashion Boutique
        {
            id: 'prod-1', storeId: 'store-1', categoryId: 'cat-1-1', name: 'Elegant Silk Evening Dress',
            description: 'A stunning silk evening dress perfect for special occasions. Features a flattering A-line silhouette and delicate lace details.',
            images: JSON.stringify(['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400', 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=400']),
            basePrice: 189.99, stock: 25, rating: 4.8, reviewCount: 45, brand: 'Bella Couture',
            sizes: JSON.stringify(['XS', 'S', 'M', 'L', 'XL']), colors: JSON.stringify(['Black', 'Navy', 'Burgundy']),
        },
        {
            id: 'prod-2', storeId: 'store-1', categoryId: 'cat-1-2', name: 'Floral Chiffon Blouse',
            description: 'Light and airy chiffon blouse with beautiful floral print. Perfect for both casual and office wear.',
            images: JSON.stringify(['https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=400']),
            basePrice: 59.99, stock: 50, rating: 4.6, reviewCount: 28, brand: 'Bella Couture',
            sizes: JSON.stringify(['XS', 'S', 'M', 'L']), colors: JSON.stringify(['White Floral', 'Pink Floral', 'Blue Floral']),
        },
        {
            id: 'prod-3', storeId: 'store-1', categoryId: 'cat-1-4', name: 'Premium Black Abaya with Gold Embroidery',
            description: 'Luxurious black abaya featuring intricate gold embroidery. Made from premium crepe fabric.',
            images: JSON.stringify(['https://images.unsplash.com/photo-1590073242678-70ee3fc28e8e?w=400']),
            basePrice: 299.99, stock: 15, rating: 4.9, reviewCount: 67, brand: 'Bella Heritage',
            sizes: JSON.stringify(['52', '54', '56', '58', '60']), colors: JSON.stringify(['Black/Gold', 'Navy/Silver']),
        },
        // Store 2 - Glamour House
        {
            id: 'prod-4', storeId: 'store-2', categoryId: 'cat-4', name: 'French Rose Eau de Parfum',
            description: 'An elegant fragrance featuring top notes of Bulgarian rose, heart of jasmine, and base of warm sandalwood.',
            images: JSON.stringify(['https://images.unsplash.com/photo-1541643600914-78b084683601?w=400']),
            basePrice: 149.99, stock: 40, rating: 4.9, reviewCount: 156, brand: 'Glamour Paris',
            sizes: JSON.stringify(['50ml', '100ml']), colors: null,
        },
        {
            id: 'prod-5', storeId: 'store-2', categoryId: 'cat-7', name: 'Professional Makeup Palette',
            description: '24 versatile shades from subtle nudes to bold colors. Highly pigmented and long-lasting formula.',
            images: JSON.stringify(['https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=400']),
            basePrice: 79.99, stock: 60, rating: 4.7, reviewCount: 89, brand: 'Glamour Beauty',
            sizes: null, colors: JSON.stringify(['Nude Collection', 'Bold Collection']),
        },
        {
            id: 'prod-6', storeId: 'store-2', categoryId: 'cat-4', name: 'Midnight Oud Perfume',
            description: 'A captivating oriental fragrance with rich oud, amber, and vanilla notes. Long-lasting and sophisticated.',
            images: JSON.stringify(['https://images.unsplash.com/photo-1594035910387-fea47794261f?w=400']),
            basePrice: 199.99, stock: 30, rating: 4.8, reviewCount: 78, brand: 'Glamour Oud',
            sizes: JSON.stringify(['50ml', '100ml', '150ml']), colors: null,
        },
        // Store 3 - Chic Collection
        {
            id: 'prod-7', storeId: 'store-3', categoryId: 'cat-3-1', name: 'Pearl Drop Necklace',
            description: 'Elegant freshwater pearl necklace with sterling silver chain. A timeless piece for any occasion.',
            images: JSON.stringify(['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400']),
            basePrice: 89.99, stock: 35, rating: 4.8, reviewCount: 56, brand: 'Chic Pearls',
            sizes: JSON.stringify(['16 inch', '18 inch', '20 inch']), colors: JSON.stringify(['Silver', 'Gold']),
        },
        {
            id: 'prod-8', storeId: 'store-3', categoryId: 'cat-3-2', name: 'Crystal Drop Earrings',
            description: 'Sparkling crystal drop earrings that catch the light beautifully. Perfect for evening events.',
            images: JSON.stringify(['https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400']),
            basePrice: 49.99, stock: 45, rating: 4.6, reviewCount: 34, brand: 'Chic Crystals',
            sizes: null, colors: JSON.stringify(['Clear', 'Rose', 'Blue', 'Green']),
        },
        {
            id: 'prod-9', storeId: 'store-3', categoryId: 'cat-3-3', name: 'Gold Chain Bracelet Set',
            description: 'Set of 3 delicate gold-plated chain bracelets. Stack them together or wear individually.',
            images: JSON.stringify(['https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=400']),
            basePrice: 69.99, stock: 40, rating: 4.7, reviewCount: 42, brand: 'Chic Gold',
            sizes: JSON.stringify(['S', 'M', 'L']), colors: JSON.stringify(['Gold', 'Rose Gold']),
        },
        // Store 4 - Luxe Living
        {
            id: 'prod-10', storeId: 'store-4', categoryId: 'cat-5', name: 'Italian Leather Tote Bag',
            description: 'Handcrafted Italian leather tote bag. Spacious interior with multiple compartments. Perfect for work.',
            images: JSON.stringify(['https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400']),
            basePrice: 249.99, stock: 20, rating: 4.9, reviewCount: 38, brand: 'Luxe Italia',
            sizes: null, colors: JSON.stringify(['Black', 'Brown', 'Tan', 'Burgundy']),
        },
        {
            id: 'prod-11', storeId: 'store-4', categoryId: 'cat-5', name: 'Designer Crossbody Bag',
            description: 'Compact crossbody bag with chain strap. Features quilted leather design and gold hardware.',
            images: JSON.stringify(['https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400']),
            basePrice: 179.99, stock: 25, rating: 4.7, reviewCount: 52, brand: 'Luxe Classic',
            sizes: null, colors: JSON.stringify(['Black', 'White', 'Beige', 'Pink']),
        },
        {
            id: 'prod-12', storeId: 'store-4', categoryId: 'cat-6', name: 'Stiletto Heels',
            description: 'Classic pointed-toe stiletto heels in genuine leather. 4-inch heel with comfortable padding.',
            images: JSON.stringify(['https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=400']),
            basePrice: 159.99, stock: 30, rating: 4.5, reviewCount: 28, brand: 'Luxe Steps',
            sizes: JSON.stringify(['36', '37', '38', '39', '40', '41']), colors: JSON.stringify(['Black', 'Nude', 'Red']),
        },
        // Additional products for variety
        {
            id: 'prod-13', storeId: 'store-1', categoryId: 'cat-1-3', name: 'High-Waist Wide Leg Pants',
            description: 'Elegant high-waist pants with flowing wide legs. Perfect for both office and casual occasions.',
            images: JSON.stringify(['https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400']),
            basePrice: 79.99, stock: 35, rating: 4.6, reviewCount: 31, brand: 'Bella Essentials',
            sizes: JSON.stringify(['XS', 'S', 'M', 'L', 'XL']), colors: JSON.stringify(['Black', 'Navy', 'Beige', 'White']),
        },
        {
            id: 'prod-14', storeId: 'store-2', categoryId: 'cat-7', name: 'Luxury Skincare Set',
            description: 'Complete skincare routine with cleanser, toner, serum, and moisturizer. For radiant, youthful skin.',
            images: JSON.stringify(['https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400']),
            basePrice: 129.99, stock: 25, rating: 4.8, reviewCount: 92, brand: 'Glamour Skin',
            sizes: null, colors: null,
        },
        {
            id: 'prod-15', storeId: 'store-3', categoryId: 'cat-8', name: 'Rose Gold Ladies Watch',
            description: 'Elegant rose gold watch with mother of pearl dial. Water-resistant and scratch-proof crystal.',
            images: JSON.stringify(['https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=400']),
            basePrice: 199.99, stock: 20, rating: 4.8, reviewCount: 45, brand: 'Chic Time',
            sizes: null, colors: JSON.stringify(['Rose Gold', 'Silver', 'Gold']),
        },
        {
            id: 'prod-16', storeId: 'store-1', categoryId: 'cat-2-1', name: 'Silk Scarf Collection',
            description: 'Luxurious pure silk scarf with artistic print. Can be worn multiple ways.',
            images: JSON.stringify(['https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400']),
            basePrice: 69.99, stock: 40, rating: 4.7, reviewCount: 38, brand: 'Bella Silk',
            sizes: null, colors: JSON.stringify(['Floral', 'Geometric', 'Abstract']),
        },
    ];

    const insertProduct = sqlite.prepare(`
    INSERT INTO products (id, store_id, category_id, name, description, images, base_price, stock, rating, review_count, brand, sizes, colors, is_active, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
  `);

    for (const prod of productsData) {
        insertProduct.run(
            prod.id, prod.storeId, prod.categoryId, prod.name, prod.description,
            prod.images, prod.basePrice, prod.stock, prod.rating, prod.reviewCount,
            prod.brand, prod.sizes, prod.colors, now(), now()
        );
    }
    console.log(`✅ Created ${productsData.length} products`);

    // ============ CAMPAIGNS ============
    const futureDate = (days: number) => {
        const date = new Date();
        date.setDate(date.getDate() + days);
        return date.toISOString();
    };

    const campaignsData = [
        {
            id: 'camp-1', productId: 'prod-1', storeId: 'store-1', title: 'Flash Sale: Elegant Silk Dress',
            description: 'Join our group buy and save up to 40% on this stunning silk dress!',
            startPrice: 189.99, currentPrice: 159.99, minPrice: 109.99,
            minParticipants: 10, maxParticipants: 50, currentParticipants: 12,
            startDate: now(), endDate: futureDate(5), status: 'active',
        },
        {
            id: 'camp-2', productId: 'prod-4', storeId: 'store-2', title: 'Perfume Group Buy: French Rose',
            description: 'Experience luxury fragrance at incredible prices when you buy together!',
            startPrice: 149.99, currentPrice: 129.99, minPrice: 89.99,
            minParticipants: 15, maxParticipants: 100, currentParticipants: 28,
            startDate: now(), endDate: futureDate(7), status: 'active',
        },
        {
            id: 'camp-3', productId: 'prod-7', storeId: 'store-3', title: 'Pearl Necklace Collection',
            description: 'Timeless elegance at unbeatable group prices.',
            startPrice: 89.99, currentPrice: 79.99, minPrice: 54.99,
            minParticipants: 8, maxParticipants: 40, currentParticipants: 7,
            startDate: now(), endDate: futureDate(4), status: 'active',
        },
        {
            id: 'camp-4', productId: 'prod-10', storeId: 'store-4', title: 'Italian Leather Tote - Group Deal',
            description: 'Premium Italian leather at wholesale prices!',
            startPrice: 249.99, currentPrice: 219.99, minPrice: 149.99,
            minParticipants: 5, maxParticipants: 20, currentParticipants: 4,
            startDate: now(), endDate: futureDate(10), status: 'active',
        },
        {
            id: 'camp-5', productId: 'prod-3', storeId: 'store-1', title: 'Premium Abaya Campaign',
            description: 'Exclusive group buy for our most luxurious abaya collection.',
            startPrice: 299.99, currentPrice: 269.99, minPrice: 179.99,
            minParticipants: 10, maxParticipants: 30, currentParticipants: 15,
            startDate: now(), endDate: futureDate(6), status: 'active',
        },
        {
            id: 'camp-6', productId: 'prod-6', storeId: 'store-2', title: 'Midnight Oud - Exclusive Deal',
            description: 'Premium oud perfume at never-before prices!',
            startPrice: 199.99, currentPrice: 179.99, minPrice: 119.99,
            minParticipants: 12, maxParticipants: 60, currentParticipants: 22,
            startDate: now(), endDate: futureDate(8), status: 'active',
        },
    ];

    const insertCampaign = sqlite.prepare(`
    INSERT INTO campaigns (id, product_id, store_id, title, description, start_price, current_price, min_price, min_participants, max_participants, current_participants, start_date, end_date, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

    for (const camp of campaignsData) {
        insertCampaign.run(
            camp.id, camp.productId, camp.storeId, camp.title, camp.description,
            camp.startPrice, camp.currentPrice, camp.minPrice, camp.minParticipants,
            camp.maxParticipants, camp.currentParticipants, camp.startDate, camp.endDate,
            camp.status, now(), now()
        );
    }
    console.log(`✅ Created ${campaignsData.length} campaigns`);

    // ============ CAMPAIGN TIERS ============
    const tiersData = [
        // Campaign 1 tiers
        { id: 'tier-1-1', campaignId: 'camp-1', participantCount: 5, price: 179.99 },
        { id: 'tier-1-2', campaignId: 'camp-1', participantCount: 10, price: 159.99 },
        { id: 'tier-1-3', campaignId: 'camp-1', participantCount: 20, price: 139.99 },
        { id: 'tier-1-4', campaignId: 'camp-1', participantCount: 35, price: 119.99 },
        { id: 'tier-1-5', campaignId: 'camp-1', participantCount: 50, price: 109.99 },
        // Campaign 2 tiers
        { id: 'tier-2-1', campaignId: 'camp-2', participantCount: 10, price: 139.99 },
        { id: 'tier-2-2', campaignId: 'camp-2', participantCount: 25, price: 119.99 },
        { id: 'tier-2-3', campaignId: 'camp-2', participantCount: 50, price: 99.99 },
        { id: 'tier-2-4', campaignId: 'camp-2', participantCount: 100, price: 89.99 },
        // Campaign 3 tiers
        { id: 'tier-3-1', campaignId: 'camp-3', participantCount: 5, price: 84.99 },
        { id: 'tier-3-2', campaignId: 'camp-3', participantCount: 10, price: 74.99 },
        { id: 'tier-3-3', campaignId: 'camp-3', participantCount: 20, price: 64.99 },
        { id: 'tier-3-4', campaignId: 'camp-3', participantCount: 40, price: 54.99 },
        // Campaign 4 tiers
        { id: 'tier-4-1', campaignId: 'camp-4', participantCount: 3, price: 229.99 },
        { id: 'tier-4-2', campaignId: 'camp-4', participantCount: 8, price: 199.99 },
        { id: 'tier-4-3', campaignId: 'camp-4', participantCount: 15, price: 169.99 },
        { id: 'tier-4-4', campaignId: 'camp-4', participantCount: 20, price: 149.99 },
        // Campaign 5 tiers
        { id: 'tier-5-1', campaignId: 'camp-5', participantCount: 5, price: 289.99 },
        { id: 'tier-5-2', campaignId: 'camp-5', participantCount: 12, price: 249.99 },
        { id: 'tier-5-3', campaignId: 'camp-5', participantCount: 20, price: 209.99 },
        { id: 'tier-5-4', campaignId: 'camp-5', participantCount: 30, price: 179.99 },
        // Campaign 6 tiers
        { id: 'tier-6-1', campaignId: 'camp-6', participantCount: 8, price: 189.99 },
        { id: 'tier-6-2', campaignId: 'camp-6', participantCount: 20, price: 159.99 },
        { id: 'tier-6-3', campaignId: 'camp-6', participantCount: 40, price: 139.99 },
        { id: 'tier-6-4', campaignId: 'camp-6', participantCount: 60, price: 119.99 },
    ];

    const insertTier = sqlite.prepare(`
    INSERT INTO campaign_tiers (id, campaign_id, participant_count, price)
    VALUES (?, ?, ?, ?)
  `);

    for (const tier of tiersData) {
        insertTier.run(tier.id, tier.campaignId, tier.participantCount, tier.price);
    }
    console.log(`✅ Created ${tiersData.length} campaign tiers`);

    // ============ PICKUP POINTS ============
    const pickupPointsData = [
        { id: 'pp-1', name: 'Central Mall Pickup', address: '123 Main Street, Central Mall, Ground Floor', city: 'City Center', workingHours: 'Mon-Sat: 10AM-9PM' },
        { id: 'pp-2', name: 'North Shopping Center', address: '456 North Ave, North Shopping Center', city: 'North District', workingHours: 'Mon-Sun: 9AM-10PM' },
        { id: 'pp-3', name: 'East Side Collection Point', address: '789 East Blvd, Near Metro Station', city: 'East District', workingHours: 'Mon-Fri: 8AM-8PM' },
        { id: 'pp-4', name: 'West Mall Locker', address: '321 West Road, West Mall, Level 2', city: 'West District', workingHours: 'Mon-Sun: 10AM-11PM' },
    ];

    const insertPickupPoint = sqlite.prepare(`
    INSERT INTO pickup_points (id, name, address, city, working_hours, is_active)
    VALUES (?, ?, ?, ?, ?, 1)
  `);

    for (const pp of pickupPointsData) {
        insertPickupPoint.run(pp.id, pp.name, pp.address, pp.city, pp.workingHours);
    }
    console.log(`✅ Created ${pickupPointsData.length} pickup points`);

    // ============ SAMPLE ADDRESSES ============
    const addressesData = [
        { id: 'addr-1', userId: 'user-1', label: 'Home', fullName: 'Sarah Johnson', phone: '+1234567890', addressLine1: '123 Rose Street', city: 'City Center', isDefault: true },
        { id: 'addr-2', userId: 'user-1', label: 'Work', fullName: 'Sarah Johnson', phone: '+1234567890', addressLine1: '456 Business Ave, Office 301', city: 'Downtown', isDefault: false },
        { id: 'addr-3', userId: 'user-2', label: 'Home', fullName: 'Emma Williams', phone: '+1234567891', addressLine1: '789 Garden Lane', city: 'Suburbs', isDefault: true },
    ];

    const insertAddress = sqlite.prepare(`
    INSERT INTO addresses (id, user_id, label, full_name, phone, address_line1, city, is_default, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

    for (const addr of addressesData) {
        insertAddress.run(addr.id, addr.userId, addr.label, addr.fullName, addr.phone, addr.addressLine1, addr.city, addr.isDefault ? 1 : 0, now());
    }
    console.log(`✅ Created ${addressesData.length} addresses`);

    // ============ SAMPLE REVIEWS ============
    const reviewsData = [
        { id: 'rev-1', userId: 'user-1', productId: 'prod-1', rating: 5, comment: 'Absolutely stunning dress! The silk quality is amazing and fits perfectly.' },
        { id: 'rev-2', userId: 'user-2', productId: 'prod-1', rating: 4, comment: 'Beautiful dress, slightly smaller than expected but works great.' },
        { id: 'rev-3', userId: 'user-3', productId: 'prod-4', rating: 5, comment: 'This perfume is divine! Long-lasting and so elegant.' },
        { id: 'rev-4', userId: 'user-4', productId: 'prod-7', rating: 5, comment: 'The pearls are gorgeous and the quality exceeded expectations.' },
        { id: 'rev-5', userId: 'user-5', productId: 'prod-10', rating: 5, comment: 'Best bag I\'ve ever owned. Italian leather is top quality.' },
    ];

    const insertReview = sqlite.prepare(`
    INSERT INTO reviews (id, user_id, product_id, rating, comment, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

    for (const rev of reviewsData) {
        insertReview.run(rev.id, rev.userId, rev.productId, rev.rating, rev.comment, now(), now());
    }
    console.log(`✅ Created ${reviewsData.length} reviews`);

    // ============ SAMPLE CAMPAIGN PARTICIPANTS ============
    const participantsData = [
        { id: 'part-1', campaignId: 'camp-1', userId: 'user-1', quantity: 1, priceAtJoin: 169.99 },
        { id: 'part-2', campaignId: 'camp-1', userId: 'user-2', quantity: 2, priceAtJoin: 159.99 },
        { id: 'part-3', campaignId: 'camp-2', userId: 'user-3', quantity: 1, priceAtJoin: 139.99 },
        { id: 'part-4', campaignId: 'camp-2', userId: 'user-4', quantity: 1, priceAtJoin: 129.99 },
        { id: 'part-5', campaignId: 'camp-3', userId: 'user-5', quantity: 1, priceAtJoin: 79.99 },
    ];

    const insertParticipant = sqlite.prepare(`
    INSERT INTO campaign_participants (id, campaign_id, user_id, quantity, price_at_join, joined_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

    for (const part of participantsData) {
        insertParticipant.run(part.id, part.campaignId, part.userId, part.quantity, part.priceAtJoin, now());
    }
    console.log(`✅ Created ${participantsData.length} campaign participants`);

    // ============ SAMPLE STORE FOLLOWERS ============
    const followersData = [
        { id: 'follow-1', userId: 'user-1', storeId: 'store-1' },
        { id: 'follow-2', userId: 'user-1', storeId: 'store-2' },
        { id: 'follow-3', userId: 'user-2', storeId: 'store-1' },
        { id: 'follow-4', userId: 'user-3', storeId: 'store-3' },
        { id: 'follow-5', userId: 'user-4', storeId: 'store-2' },
        { id: 'follow-6', userId: 'user-5', storeId: 'store-4' },
    ];

    const insertFollower = sqlite.prepare(`
    INSERT INTO store_followers (id, user_id, store_id, created_at)
    VALUES (?, ?, ?, ?)
  `);

    for (const fol of followersData) {
        insertFollower.run(fol.id, fol.userId, fol.storeId, now());
    }
    console.log(`✅ Created ${followersData.length} store followers`);

    // ============ SAMPLE WISHLISTS ============
    const wishlistsData = [
        { id: 'wish-1', userId: 'user-1', productId: 'prod-4' },
        { id: 'wish-2', userId: 'user-1', productId: 'prod-10' },
        { id: 'wish-3', userId: 'user-2', productId: 'prod-7' },
        { id: 'wish-4', userId: 'user-3', productId: 'prod-1' },
    ];

    const insertWishlist = sqlite.prepare(`
    INSERT INTO wishlists (id, user_id, product_id, created_at)
    VALUES (?, ?, ?, ?)
  `);

    for (const wish of wishlistsData) {
        insertWishlist.run(wish.id, wish.userId, wish.productId, now());
    }
    console.log(`✅ Created ${wishlistsData.length} wishlist items`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('📧 Test accounts:');
    console.log('   User: sarah@example.com / password123');
    console.log('   Store Owner: boutique@example.com / password123');
    console.log('   Admin: admin@bloom.com / password123');
}

seed().catch(console.error);
