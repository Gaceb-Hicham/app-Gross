// Bloom Backend - Products Routes
import { Router, Response } from 'express';
import { v4 as uuid } from 'uuid';
import { sqlite } from '../database/db.js';
import { authenticate, optionalAuth, AuthRequest, requireStoreOwner } from '../middleware/auth.js';

const router = Router();

// Get all products with filters
router.get('/', optionalAuth, (req: AuthRequest, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const pageSize = parseInt(req.query.pageSize as string) || 20;
        const offset = (page - 1) * pageSize;

        const { category, store, search, minPrice, maxPrice, sortBy, brand, hasActiveCampaign } = req.query;

        let whereClause = 'WHERE p.is_active = 1';
        const params: any[] = [];

        if (category) {
            whereClause += ' AND (p.category_id = ? OR p.category_id IN (SELECT id FROM categories WHERE parent_id = ?))';
            params.push(category, category);
        }

        if (store) {
            whereClause += ' AND p.store_id = ?';
            params.push(store);
        }

        if (search) {
            whereClause += ' AND (p.name LIKE ? OR p.description LIKE ? OR p.brand LIKE ?)';
            const searchTerm = `%${search}%`;
            params.push(searchTerm, searchTerm, searchTerm);
        }

        if (minPrice) {
            whereClause += ' AND p.base_price >= ?';
            params.push(parseFloat(minPrice as string));
        }

        if (maxPrice) {
            whereClause += ' AND p.base_price <= ?';
            params.push(parseFloat(maxPrice as string));
        }

        if (brand) {
            whereClause += ' AND p.brand = ?';
            params.push(brand);
        }

        if (hasActiveCampaign === 'true') {
            whereClause += ' AND EXISTS (SELECT 1 FROM campaigns c WHERE c.product_id = p.id AND c.status = \'active\')';
        }

        let orderClause = 'ORDER BY p.created_at DESC';
        if (sortBy === 'price_asc') orderClause = 'ORDER BY p.base_price ASC';
        if (sortBy === 'price_desc') orderClause = 'ORDER BY p.base_price DESC';
        if (sortBy === 'rating') orderClause = 'ORDER BY p.rating DESC';
        if (sortBy === 'popular') orderClause = 'ORDER BY p.review_count DESC';
        if (sortBy === 'newest') orderClause = 'ORDER BY p.created_at DESC';

        const products = sqlite.prepare(`
      SELECT p.*, 
        s.id as store_id, s.name as store_name, s.logo as store_logo, s.is_verified as store_verified,
        cat.id as cat_id, cat.name as cat_name,
        (SELECT json_object(
          'id', c.id, 'startPrice', c.start_price, 'currentPrice', c.current_price, 
          'minPrice', c.min_price, 'currentParticipants', c.current_participants, 
          'endDate', c.end_date, 'status', c.status
        ) FROM campaigns c WHERE c.product_id = p.id AND c.status = 'active' LIMIT 1) as active_campaign
      FROM products p
      JOIN stores s ON p.store_id = s.id
      JOIN categories cat ON p.category_id = cat.id
      ${whereClause}
      ${orderClause}
      LIMIT ? OFFSET ?
    `).all(...params, pageSize, offset) as any[];

        const total = (sqlite.prepare(`
      SELECT COUNT(*) as count FROM products p ${whereClause}
    `).get(...params) as any).count;

        // Format products
        const formattedProducts = products.map(p => ({
            id: p.id,
            storeId: p.store_id,
            categoryId: p.category_id,
            name: p.name,
            description: p.description,
            images: JSON.parse(p.images || '[]'),
            basePrice: p.base_price,
            stock: p.stock,
            rating: p.rating,
            reviewCount: p.review_count,
            brand: p.brand,
            sizes: p.sizes ? JSON.parse(p.sizes) : null,
            colors: p.colors ? JSON.parse(p.colors) : null,
            store: {
                id: p.store_id,
                name: p.store_name,
                logo: p.store_logo,
                isVerified: !!p.store_verified,
            },
            category: { id: p.cat_id, name: p.cat_name },
            activeCampaign: p.active_campaign ? JSON.parse(p.active_campaign) : null,
            isInWishlist: false,
        }));

        // Check wishlist if authenticated
        if (req.userId && formattedProducts.length > 0) {
            const productIds = formattedProducts.map(p => p.id);
            const wishlistItems = sqlite.prepare(`
        SELECT product_id FROM wishlists WHERE user_id = ? AND product_id IN (${productIds.map(() => '?').join(',')})
      `).all(req.userId, ...productIds) as any[];

            const wishlistSet = new Set(wishlistItems.map(w => w.product_id));
            formattedProducts.forEach(p => {
                p.isInWishlist = wishlistSet.has(p.id);
            });
        }

        res.json({
            success: true,
            data: {
                items: formattedProducts,
                total,
                page,
                pageSize,
                totalPages: Math.ceil(total / pageSize),
            },
        });
    } catch (error) {
        console.error('Get products error:', error);
        res.status(500).json({ success: false, error: 'Failed to get products' });
    }
});

// Get product by ID
router.get('/:id', optionalAuth, (req: AuthRequest, res: Response) => {
    try {
        const product = sqlite.prepare(`
      SELECT p.*, 
        s.id as store_id, s.name as store_name, s.logo as store_logo, s.is_verified as store_verified,
        s.rating as store_rating, s.follower_count as store_followers,
        cat.id as cat_id, cat.name as cat_name
      FROM products p
      JOIN stores s ON p.store_id = s.id
      JOIN categories cat ON p.category_id = cat.id
      WHERE p.id = ?
    `).get(req.params.id) as any;

        if (!product) {
            return res.status(404).json({ success: false, error: 'Product not found' });
        }

        // Get active campaign with tiers
        const campaign = sqlite.prepare(`
      SELECT * FROM campaigns WHERE product_id = ? AND status = 'active'
    `).get(req.params.id) as any;

        let campaignData = null;
        if (campaign) {
            const tiers = sqlite.prepare(`
        SELECT id, participant_count as participantCount, price
        FROM campaign_tiers WHERE campaign_id = ?
        ORDER BY participant_count ASC
      `).all(campaign.id);

            campaignData = {
                id: campaign.id,
                title: campaign.title,
                description: campaign.description,
                startPrice: campaign.start_price,
                currentPrice: campaign.current_price,
                minPrice: campaign.min_price,
                currentParticipants: campaign.current_participants,
                minParticipants: campaign.min_participants,
                maxParticipants: campaign.max_participants,
                startDate: campaign.start_date,
                endDate: campaign.end_date,
                status: campaign.status,
                tiers,
            };
        }

        // Get reviews
        const reviews = sqlite.prepare(`
      SELECT r.*, u.name as user_name, u.avatar as user_avatar
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.product_id = ?
      ORDER BY r.created_at DESC
      LIMIT 5
    `).all(req.params.id) as any[];

        // Check wishlist
        let isInWishlist = false;
        if (req.userId) {
            const wishlist = sqlite.prepare(
                'SELECT id FROM wishlists WHERE user_id = ? AND product_id = ?'
            ).get(req.userId, req.params.id);
            isInWishlist = !!wishlist;
        }

        // Get related products
        const relatedProducts = sqlite.prepare(`
      SELECT p.id, p.name, p.images, p.base_price, p.rating,
        (SELECT current_price FROM campaigns c WHERE c.product_id = p.id AND c.status = 'active' LIMIT 1) as campaign_price
      FROM products p
      WHERE p.category_id = ? AND p.id != ? AND p.is_active = 1
      LIMIT 6
    `).all(product.category_id, req.params.id) as any[];

        res.json({
            success: true,
            data: {
                id: product.id,
                name: product.name,
                description: product.description,
                images: JSON.parse(product.images || '[]'),
                basePrice: product.base_price,
                stock: product.stock,
                rating: product.rating,
                reviewCount: product.review_count,
                brand: product.brand,
                sizes: product.sizes ? JSON.parse(product.sizes) : null,
                colors: product.colors ? JSON.parse(product.colors) : null,
                store: {
                    id: product.store_id,
                    name: product.store_name,
                    logo: product.store_logo,
                    isVerified: !!product.store_verified,
                    rating: product.store_rating,
                    followerCount: product.store_followers,
                },
                category: { id: product.cat_id, name: product.cat_name },
                campaign: campaignData,
                reviews: reviews.map(r => ({
                    id: r.id,
                    rating: r.rating,
                    comment: r.comment,
                    createdAt: r.created_at,
                    user: { id: r.user_id, name: r.user_name, avatar: r.user_avatar },
                })),
                isInWishlist,
                relatedProducts: relatedProducts.map(p => ({
                    id: p.id,
                    name: p.name,
                    images: JSON.parse(p.images || '[]'),
                    basePrice: p.base_price,
                    campaignPrice: p.campaign_price,
                    rating: p.rating,
                })),
            },
        });
    } catch (error) {
        console.error('Get product error:', error);
        res.status(500).json({ success: false, error: 'Failed to get product' });
    }
});

// Create product (store owner)
router.post('/', authenticate, requireStoreOwner, (req: AuthRequest, res: Response) => {
    try {
        const { name, description, categoryId, images, basePrice, stock, brand, sizes, colors } = req.body;

        // Get store
        const store = sqlite.prepare('SELECT id FROM stores WHERE owner_id = ?').get(req.userId) as any;
        if (!store) {
            return res.status(400).json({ success: false, error: 'You must have a store to create products' });
        }

        const id = uuid();
        const now = new Date().toISOString();

        sqlite.prepare(`
      INSERT INTO products (id, store_id, category_id, name, description, images, base_price, stock, brand, sizes, colors, is_active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `).run(
            id, store.id, categoryId, name, description,
            JSON.stringify(images || []), basePrice, stock || 0,
            brand || null, sizes ? JSON.stringify(sizes) : null, colors ? JSON.stringify(colors) : null,
            now, now
        );

        res.status(201).json({
            success: true,
            data: { id, name, storeId: store.id },
        });
    } catch (error) {
        console.error('Create product error:', error);
        res.status(500).json({ success: false, error: 'Failed to create product' });
    }
});

// Update product (store owner)
router.put('/:id', authenticate, requireStoreOwner, (req: AuthRequest, res: Response) => {
    try {
        // Verify ownership
        const store = sqlite.prepare('SELECT id FROM stores WHERE owner_id = ?').get(req.userId) as any;
        const product = sqlite.prepare('SELECT store_id FROM products WHERE id = ?').get(req.params.id) as any;

        if (!product || product.store_id !== store?.id) {
            return res.status(403).json({ success: false, error: 'Not authorized to update this product' });
        }

        const { name, description, categoryId, images, basePrice, stock, brand, sizes, colors, isActive } = req.body;
        const now = new Date().toISOString();

        sqlite.prepare(`
      UPDATE products SET
        name = COALESCE(?, name),
        description = COALESCE(?, description),
        category_id = COALESCE(?, category_id),
        images = COALESCE(?, images),
        base_price = COALESCE(?, base_price),
        stock = COALESCE(?, stock),
        brand = COALESCE(?, brand),
        sizes = COALESCE(?, sizes),
        colors = COALESCE(?, colors),
        is_active = COALESCE(?, is_active),
        updated_at = ?
      WHERE id = ?
    `).run(
            name || null, description || null, categoryId || null,
            images ? JSON.stringify(images) : null, basePrice ?? null, stock ?? null,
            brand || null, sizes ? JSON.stringify(sizes) : null, colors ? JSON.stringify(colors) : null,
            isActive ?? null, now, req.params.id
        );

        res.json({ success: true, message: 'Product updated successfully' });
    } catch (error) {
        console.error('Update product error:', error);
        res.status(500).json({ success: false, error: 'Failed to update product' });
    }
});

// Delete product (store owner)
router.delete('/:id', authenticate, requireStoreOwner, (req: AuthRequest, res: Response) => {
    try {
        // Verify ownership
        const store = sqlite.prepare('SELECT id FROM stores WHERE owner_id = ?').get(req.userId) as any;
        const product = sqlite.prepare('SELECT store_id FROM products WHERE id = ?').get(req.params.id) as any;

        if (!product || product.store_id !== store?.id) {
            return res.status(403).json({ success: false, error: 'Not authorized to delete this product' });
        }

        // Soft delete by setting is_active to false
        sqlite.prepare('UPDATE products SET is_active = 0, updated_at = ? WHERE id = ?')
            .run(new Date().toISOString(), req.params.id);

        res.json({ success: true, message: 'Product deleted successfully' });
    } catch (error) {
        console.error('Delete product error:', error);
        res.status(500).json({ success: false, error: 'Failed to delete product' });
    }
});

// Get featured products for homepage
router.get('/featured/home', optionalAuth, (req: AuthRequest, res: Response) => {
    try {
        // Get trending products (highest rated with campaigns)
        const trending = sqlite.prepare(`
      SELECT p.id, p.name, p.images, p.base_price, p.rating, p.review_count,
        s.name as store_name, s.logo as store_logo,
        c.current_price as campaign_price, c.current_participants, c.end_date
      FROM products p
      JOIN stores s ON p.store_id = s.id
      LEFT JOIN campaigns c ON c.product_id = p.id AND c.status = 'active'
      WHERE p.is_active = 1
      ORDER BY p.rating DESC, p.review_count DESC
      LIMIT 10
    `).all() as any[];

        // Get hot deals (best campaign discounts)
        const hotDeals = sqlite.prepare(`
      SELECT p.id, p.name, p.images, p.base_price, p.rating,
        s.name as store_name, s.logo as store_logo,
        c.id as campaign_id, c.current_price, c.min_price, c.current_participants, c.end_date,
        ((p.base_price - c.current_price) / p.base_price * 100) as discount_percent
      FROM products p
      JOIN stores s ON p.store_id = s.id
      JOIN campaigns c ON c.product_id = p.id AND c.status = 'active'
      WHERE p.is_active = 1
      ORDER BY discount_percent DESC
      LIMIT 8
    `).all() as any[];

        // Get new arrivals
        const newArrivals = sqlite.prepare(`
      SELECT p.id, p.name, p.images, p.base_price, p.rating,
        s.name as store_name, s.logo as store_logo,
        (SELECT current_price FROM campaigns WHERE product_id = p.id AND status = 'active' LIMIT 1) as campaign_price
      FROM products p
      JOIN stores s ON p.store_id = s.id
      WHERE p.is_active = 1
      ORDER BY p.created_at DESC
      LIMIT 8
    `).all() as any[];

        res.json({
            success: true,
            data: {
                trending: trending.map(p => ({
                    ...p,
                    images: JSON.parse(p.images || '[]'),
                })),
                hotDeals: hotDeals.map(p => ({
                    ...p,
                    images: JSON.parse(p.images || '[]'),
                })),
                newArrivals: newArrivals.map(p => ({
                    ...p,
                    images: JSON.parse(p.images || '[]'),
                })),
            },
        });
    } catch (error) {
        console.error('Get featured products error:', error);
        res.status(500).json({ success: false, error: 'Failed to get featured products' });
    }
});

export default router;
