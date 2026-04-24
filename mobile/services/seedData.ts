// Bloom Mobile - Seed Data for Local SQLite Database
import { getDb, generateId, now, hasData } from './database';

// Seed the database with test data
export function seedDatabase(): Promise<void> {
    return new Promise((resolve, reject) => {
        console.log('[SEED] Starting database seeding...');

        const db = getDb();

        db.transaction(
            (tx) => {
                // Check if already seeded
                tx.executeSql('SELECT COUNT(*) as count FROM categories', [], (_, result) => {
                    if (result.rows.item(0).count > 0) {
                        console.log('[SEED] Database already seeded');
                        return;
                    }

                    console.log('[SEED] Inserting seed data...');
                    const timestamp = now();

                    // ========== CATEGORIES ==========
                    const categories = [
                        ['cat-fashion', 'Fashion', 'shirt', 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400', 0],
                        ['cat-beauty', 'Beauty', 'sparkles', 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400', 1],
                        ['cat-electronics', 'Electronics', 'phone-portrait', 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400', 2],
                        ['cat-home', 'Home & Living', 'home', 'https://images.unsplash.com/photo-1484101403633-571e7d1c6b82?w=400', 3],
                        ['cat-sports', 'Sports', 'fitness', 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=400', 4],
                        ['cat-food', 'Food & Grocery', 'fast-food', 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400', 5],
                    ];

                    for (const cat of categories) {
                        tx.executeSql(
                            'INSERT INTO categories (id, name, icon, image, sort_order) VALUES (?, ?, ?, ?, ?)',
                            cat
                        );
                    }

                    // ========== STORES ==========
                    const stores = [
                        ['store-elegance', 'Elegance Boutique', 'Premium fashion and accessories for modern women', 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=200', 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800', 4.8, 256, 1250, 1, timestamp],
                        ['store-glow', 'Glow Beauty', 'Premium skincare and makeup products', 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=200', 'https://images.unsplash.com/photo-1596704017234-6f4d21a6e24f?w=800', 4.7, 189, 890, 1, timestamp],
                        ['store-techzone', 'TechZone', 'Latest gadgets and electronics', 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=200', 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800', 4.6, 312, 2100, 1, timestamp],
                        ['store-homely', 'Homely Decor', 'Transform your home with beautiful decor', 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=200', 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800', 4.5, 145, 670, 0, timestamp],
                        ['store-activefit', 'ActiveFit', 'Sports gear and fitness equipment', 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=200', 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800', 4.7, 223, 1450, 1, timestamp],
                    ];

                    for (const store of stores) {
                        tx.executeSql(
                            'INSERT INTO stores (id, name, description, logo, banner, rating, review_count, follower_count, is_verified, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                            store
                        );
                    }

                    // ========== PRODUCTS ==========
                    const products = [
                        // Fashion (store-elegance)
                        ['prod-1', 'store-elegance', 'cat-fashion', 'Elegant Floral Maxi Dress', 'Beautiful floral print maxi dress perfect for summer occasions.', '["https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600"]', 4500, 50, 4.8, 45, 'Elegance', '["S","M","L","XL"]', '["Red","Blue","Green"]', 1, timestamp],
                        ['prod-2', 'store-elegance', 'cat-fashion', 'Premium Leather Handbag', 'Genuine leather handbag with gold hardware.', '["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600"]', 8900, 30, 4.9, 78, 'Elegance', '[]', '["Black","Brown","Tan"]', 1, timestamp],
                        ['prod-3', 'store-elegance', 'cat-fashion', 'Silk Hijab Collection', 'Premium quality silk hijab with elegant patterns.', '["https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600"]', 1800, 100, 4.7, 156, 'Modesty', '[]', '["Navy","Blush","Sage"]', 1, timestamp],
                        ['prod-4', 'store-elegance', 'cat-fashion', 'Designer Sunglasses', 'UV400 protection designer sunglasses.', '["https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600"]', 2500, 40, 4.5, 34, 'Shade', '[]', '["Black","Tortoise"]', 1, timestamp],

                        // Beauty (store-glow)
                        ['prod-5', 'store-glow', 'cat-beauty', 'Vitamin C Serum', '20% Vitamin C serum for brighter, more radiant skin.', '["https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600"]', 3200, 80, 4.9, 234, 'GlowUp', '["30ml","50ml"]', '[]', 1, timestamp],
                        ['prod-6', 'store-glow', 'cat-beauty', 'Hydrating Face Cream', 'Deep moisturizing cream with hyaluronic acid.', '["https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600"]', 2800, 60, 4.8, 189, 'GlowUp', '["50ml"]', '[]', 1, timestamp],
                        ['prod-7', 'store-glow', 'cat-beauty', 'Lipstick Set - 6 Colors', 'Long-lasting matte lipstick set with 6 beautiful shades.', '["https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600"]', 2400, 45, 4.6, 98, 'LuxLips', '[]', '[]', 1, timestamp],
                        ['prod-8', 'store-glow', 'cat-beauty', 'Natural Hair Oil', 'Blend of argan, coconut and jojoba oils.', '["https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=600"]', 1500, 90, 4.7, 156, 'NaturaCare', '["100ml","200ml"]', '[]', 1, timestamp],

                        // Electronics (store-techzone)
                        ['prod-9', 'store-techzone', 'cat-electronics', 'Wireless Bluetooth Earbuds', 'True wireless earbuds with active noise cancellation.', '["https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600"]', 7500, 35, 4.7, 312, 'SoundMax', '[]', '["White","Black"]', 1, timestamp],
                        ['prod-10', 'store-techzone', 'cat-electronics', 'Smart Watch Pro', 'Advanced fitness tracking, heart rate monitor, GPS.', '["https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600"]', 12000, 25, 4.8, 267, 'TechWear', '[]', '["Black","Silver","Rose Gold"]', 1, timestamp],
                        ['prod-11', 'store-techzone', 'cat-electronics', 'Portable Power Bank 20000mAh', 'Fast charging power bank with dual USB ports.', '["https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600"]', 3500, 70, 4.6, 189, 'PowerUp', '[]', '["Black","White"]', 1, timestamp],
                        ['prod-12', 'store-techzone', 'cat-electronics', 'LED Ring Light', '10 inch ring light with tripod stand.', '["https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?w=600"]', 2800, 40, 4.5, 78, 'LightPro', '[]', '[]', 1, timestamp],

                        // Home (store-homely)
                        ['prod-13', 'store-homely', 'cat-home', 'Scented Candle Set', 'Set of 3 luxury scented candles.', '["https://images.unsplash.com/photo-1602028915047-37269d1a73f7?w=600"]', 2200, 55, 4.8, 123, 'Aroma', '[]', '[]', 1, timestamp],
                        ['prod-14', 'store-homely', 'cat-home', 'Velvet Throw Pillows', 'Set of 2 luxury velvet throw pillows.', '["https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=600"]', 1800, 40, 4.6, 67, 'CozyHome', '[]', '["Dusty Pink","Navy","Sage"]', 1, timestamp],
                        ['prod-15', 'store-homely', 'cat-home', 'Wall Art Print Set', 'Set of 3 minimalist botanical prints.', '["https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600"]', 3500, 25, 4.7, 45, 'ArtHome', '["A4","A3"]', '[]', 1, timestamp],
                        ['prod-16', 'store-homely', 'cat-home', 'Ceramic Dinner Set', '16-piece ceramic dinner set.', '["https://images.unsplash.com/photo-1603199506016-b9a594b593c0?w=600"]', 6500, 20, 4.8, 89, 'TableArt', '[]', '["White","Blue"]', 1, timestamp],

                        // Sports (store-activefit)
                        ['prod-17', 'store-activefit', 'cat-sports', 'Yoga Mat Premium', 'Extra thick 6mm yoga mat with carrying strap.', '["https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600"]', 1800, 60, 4.7, 234, 'FlexFit', '[]', '["Purple","Blue","Black","Pink"]', 1, timestamp],
                        ['prod-18', 'store-activefit', 'cat-sports', 'Resistance Bands Set', 'Set of 5 resistance bands with different strengths.', '["https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=600"]', 1200, 80, 4.6, 178, 'PowerBand', '[]', '[]', 1, timestamp],
                        ['prod-19', 'store-activefit', 'cat-sports', 'Sports Water Bottle 1L', '1 liter insulated water bottle.', '["https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600"]', 1500, 100, 4.8, 345, 'HydroMax', '["500ml","1L"]', '["Black","Navy","White"]', 1, timestamp],
                        ['prod-20', 'store-activefit', 'cat-sports', 'Dumbbell Set 10kg', 'Adjustable dumbbell set with 10kg total weight.', '["https://images.unsplash.com/photo-1586401100295-7a8096fd231a?w=600"]', 4500, 30, 4.7, 123, 'IronFit', '[]', '[]', 1, timestamp],
                    ];

                    for (const prod of products) {
                        tx.executeSql(
                            'INSERT INTO products (id, store_id, category_id, name, description, images, base_price, stock, rating, review_count, brand, sizes, colors, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                            prod
                        );
                    }

                    // ========== CAMPAIGNS ==========
                    const futureDate = new Date();
                    futureDate.setDate(futureDate.getDate() + 7);
                    const endDate = futureDate.toISOString();

                    const campaigns = [
                        ['camp-1', 'prod-1', 'store-elegance', 'Summer Dress Group Buy', 'Join together and save up to 40%!', 4500, 3800, 2700, 10, 50, 15, timestamp, endDate, 'active', timestamp],
                        ['camp-2', 'prod-2', 'store-elegance', 'Leather Bag Collective', 'Premium leather bag at unbeatable price.', 8900, 7500, 5340, 5, 30, 8, timestamp, endDate, 'active', timestamp],
                        ['camp-3', 'prod-5', 'store-glow', 'Vitamin C Serum Deal', 'Get glowing skin together!', 3200, 2500, 1920, 20, 100, 35, timestamp, endDate, 'active', timestamp],
                        ['camp-4', 'prod-9', 'store-techzone', 'Earbuds Group Purchase', 'Premium earbuds at wholesale prices.', 7500, 6500, 4500, 15, 60, 22, timestamp, endDate, 'active', timestamp],
                        ['camp-5', 'prod-10', 'store-techzone', 'Smart Watch Flash Sale', 'Limited time group buying!', 12000, 10000, 7200, 10, 40, 18, timestamp, endDate, 'active', timestamp],
                        ['camp-6', 'prod-17', 'store-activefit', 'Yoga Mat Bundle', 'Start your wellness journey together.', 1800, 1400, 1080, 25, 100, 45, timestamp, endDate, 'active', timestamp],
                        ['camp-7', 'prod-13', 'store-homely', 'Candle Collection Deal', 'Create a cozy atmosphere for less.', 2200, 1800, 1320, 15, 50, 28, timestamp, endDate, 'active', timestamp],
                    ];

                    for (const camp of campaigns) {
                        tx.executeSql(
                            'INSERT INTO campaigns (id, product_id, store_id, title, description, start_price, current_price, min_price, min_participants, max_participants, current_participants, start_date, end_date, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                            camp
                        );

                        // Add tiers for each campaign
                        const campId = camp[0] as string;
                        const minPart = camp[8] as number;
                        const startPrice = camp[5] as number;
                        const minPrice = camp[7] as number;

                        const tiers = [
                            [generateId(), campId, Math.ceil(minPart * 0.5), startPrice * 0.9],
                            [generateId(), campId, minPart, startPrice * 0.8],
                            [generateId(), campId, Math.ceil(minPart * 1.5), startPrice * 0.7],
                            [generateId(), campId, minPart * 2, minPrice],
                        ];

                        for (const tier of tiers) {
                            tx.executeSql(
                                'INSERT INTO campaign_tiers (id, campaign_id, participant_count, price) VALUES (?, ?, ?, ?)',
                                tier
                            );
                        }
                    }

                    // ========== TEST USER ==========
                    tx.executeSql(
                        'INSERT INTO users (id, email, password, name, phone, role, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
                        ['user-test-1', 'test@bloom.com', 'password123', 'Test User', '0555000000', 'user', timestamp]
                    );

                    console.log('[SEED] All seed data inserted');
                });
            },
            (error) => {
                console.error('[SEED] Transaction error:', error);
                reject(error);
            },
            () => {
                console.log('[SEED] Database seeding complete');
                resolve();
            }
        );
    });
}

export default { seedDatabase };
