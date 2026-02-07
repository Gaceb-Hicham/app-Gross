// Bloom Backend - Stores Routes
import { Router, Response } from 'express';
import { v4 as uuid } from 'uuid';
import { sqlite } from '../database/db.js';
import { authenticate, optionalAuth, AuthRequest, requireStoreOwner } from '../middleware/auth.js';

const router = Router();

// Get all stores
router.get('/', (req, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const pageSize = parseInt(req.query.pageSize as string) || 20;
        const offset = (page - 1) * pageSize;
        const { search, sortBy } = req.query;

        let whereClause = '';
        const params: any[] = [];

        if (search) {
            whereClause = 'WHERE name LIKE ? OR description LIKE ?';
            params.push(`%${search}%`, `%${search}%`);
        }

        let orderClause = 'ORDER BY follower_count DESC';
        if (sortBy === 'rating') orderClause = 'ORDER BY rating DESC';
        if (sortBy === 'newest') orderClause = 'ORDER BY created_at DESC';

        const stores = sqlite.prepare(`
      SELECT id, name, description, logo, banner, rating, review_count, follower_count, is_verified, created_at
      FROM stores
      ${whereClause}
      ${orderClause}
      LIMIT ? OFFSET ?
    `).all(...params, pageSize, offset) as any[];

        const total = (sqlite.prepare(`SELECT COUNT(*) as count FROM stores ${whereClause}`).get(...params) as any).count;

        res.json({
            success: true,
            data: {
                items: stores.map(s => ({ ...s, isVerified: !!s.is_verified })),
                total,
                page,
                pageSize,
                totalPages: Math.ceil(total / pageSize),
            },
        });
    } catch (error) {
        console.error('Get stores error:', error);
        res.status(500).json({ success: false, error: 'Failed to get stores' });
    }
});

// Get store by ID
router.get('/:id', optionalAuth, (req: AuthRequest, res: Response) => {
    try {
        const store = sqlite.prepare(`
      SELECT s.*, u.name as owner_name
      FROM stores s
      JOIN users u ON s.owner_id = u.id
      WHERE s.id = ?
    `).get(req.params.id) as any;

        if (!store) {
            return res.status(404).json({ success: false, error: 'Store not found' });
        }

        // Get product count
        const productCount = (sqlite.prepare(
            'SELECT COUNT(*) as count FROM products WHERE store_id = ? AND is_active = 1'
        ).get(req.params.id) as any).count;

        // Get active campaigns count
        const activeCampaigns = (sqlite.prepare(
            'SELECT COUNT(*) as count FROM campaigns WHERE store_id = ? AND status = \'active\''
        ).get(req.params.id) as any).count;

        // Check if user is following
        let isFollowing = false;
        if (req.userId) {
            const follow = sqlite.prepare(
                'SELECT id FROM store_followers WHERE user_id = ? AND store_id = ?'
            ).get(req.userId, req.params.id);
            isFollowing = !!follow;
        }

        res.json({
            success: true,
            data: {
                id: store.id,
                name: store.name,
                description: store.description,
                logo: store.logo,
                banner: store.banner,
                rating: store.rating,
                reviewCount: store.review_count,
                followerCount: store.follower_count,
                isVerified: !!store.is_verified,
                productCount,
                activeCampaigns,
                isFollowing,
                createdAt: store.created_at,
            },
        });
    } catch (error) {
        console.error('Get store error:', error);
        res.status(500).json({ success: false, error: 'Failed to get store' });
    }
});

// Get store products
router.get('/:id/products', (req, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const pageSize = parseInt(req.query.pageSize as string) || 20;
        const offset = (page - 1) * pageSize;

        const products = sqlite.prepare(`
      SELECT p.*, 
        (SELECT json_object(
          'id', c.id, 'currentPrice', c.current_price, 'currentParticipants', c.current_participants, 'endDate', c.end_date
        ) FROM campaigns c WHERE c.product_id = p.id AND c.status = 'active' LIMIT 1) as active_campaign
      FROM products p
      WHERE p.store_id = ? AND p.is_active = 1
      ORDER BY p.created_at DESC
      LIMIT ? OFFSET ?
    `).all(req.params.id, pageSize, offset) as any[];

        const total = (sqlite.prepare(
            'SELECT COUNT(*) as count FROM products WHERE store_id = ? AND is_active = 1'
        ).get(req.params.id) as any).count;

        res.json({
            success: true,
            data: {
                items: products.map(p => ({
                    id: p.id,
                    name: p.name,
                    images: JSON.parse(p.images || '[]'),
                    basePrice: p.base_price,
                    rating: p.rating,
                    reviewCount: p.review_count,
                    activeCampaign: p.active_campaign ? JSON.parse(p.active_campaign) : null,
                })),
                total,
                page,
                pageSize,
                totalPages: Math.ceil(total / pageSize),
            },
        });
    } catch (error) {
        console.error('Get store products error:', error);
        res.status(500).json({ success: false, error: 'Failed to get store products' });
    }
});

// Get store campaigns
router.get('/:id/campaigns', (req, res: Response) => {
    try {
        const campaigns = sqlite.prepare(`
      SELECT c.*, p.name as product_name, p.images as product_images, p.base_price as original_price
      FROM campaigns c
      JOIN products p ON c.product_id = p.id
      WHERE c.store_id = ? AND c.status = 'active'
      ORDER BY c.end_date ASC
    `).all(req.params.id) as any[];

        res.json({
            success: true,
            data: campaigns.map(c => ({
                id: c.id,
                title: c.title,
                productId: c.product_id,
                productName: c.product_name,
                productImage: JSON.parse(c.product_images || '[]')[0],
                originalPrice: c.original_price,
                startPrice: c.start_price,
                currentPrice: c.current_price,
                minPrice: c.min_price,
                currentParticipants: c.current_participants,
                endDate: c.end_date,
            })),
        });
    } catch (error) {
        console.error('Get store campaigns error:', error);
        res.status(500).json({ success: false, error: 'Failed to get store campaigns' });
    }
});

// Follow/unfollow store
router.post('/:id/follow', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const existing = sqlite.prepare(
            'SELECT id FROM store_followers WHERE user_id = ? AND store_id = ?'
        ).get(req.userId, req.params.id);

        if (existing) {
            // Unfollow
            sqlite.prepare('DELETE FROM store_followers WHERE user_id = ? AND store_id = ?')
                .run(req.userId, req.params.id);
            sqlite.prepare('UPDATE stores SET follower_count = follower_count - 1 WHERE id = ?')
                .run(req.params.id);
            res.json({ success: true, data: { following: false } });
        } else {
            // Follow
            sqlite.prepare('INSERT INTO store_followers (id, user_id, store_id, created_at) VALUES (?, ?, ?, ?)')
                .run(uuid(), req.userId, req.params.id, new Date().toISOString());
            sqlite.prepare('UPDATE stores SET follower_count = follower_count + 1 WHERE id = ?')
                .run(req.params.id);
            res.json({ success: true, data: { following: true } });
        }
    } catch (error) {
        console.error('Follow store error:', error);
        res.status(500).json({ success: false, error: 'Failed to update follow status' });
    }
});

// Create store (for store owners)
router.post('/', authenticate, (req: AuthRequest, res: Response) => {
    try {
        // Check if user already has a store
        const existing = sqlite.prepare('SELECT id FROM stores WHERE owner_id = ?').get(req.userId);
        if (existing) {
            return res.status(400).json({ success: false, error: 'You already have a store' });
        }

        const { name, description, logo, banner } = req.body;
        if (!name || !description) {
            return res.status(400).json({ success: false, error: 'Name and description are required' });
        }

        const id = uuid();
        const now = new Date().toISOString();

        sqlite.prepare(`
      INSERT INTO stores (id, owner_id, name, description, logo, banner, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, req.userId, name, description, logo || null, banner || null, now, now);

        // Update user role to store_owner
        sqlite.prepare('UPDATE users SET role = \'store_owner\', updated_at = ? WHERE id = ?')
            .run(now, req.userId);

        res.status(201).json({
            success: true,
            data: { id, name, description },
        });
    } catch (error) {
        console.error('Create store error:', error);
        res.status(500).json({ success: false, error: 'Failed to create store' });
    }
});

// Update store
router.put('/:id', authenticate, requireStoreOwner, (req: AuthRequest, res: Response) => {
    try {
        // Verify ownership
        const store = sqlite.prepare('SELECT owner_id FROM stores WHERE id = ?').get(req.params.id) as any;
        if (!store || store.owner_id !== req.userId) {
            return res.status(403).json({ success: false, error: 'Not authorized' });
        }

        const { name, description, logo, banner } = req.body;
        const now = new Date().toISOString();

        sqlite.prepare(`
      UPDATE stores SET
        name = COALESCE(?, name),
        description = COALESCE(?, description),
        logo = COALESCE(?, logo),
        banner = COALESCE(?, banner),
        updated_at = ?
      WHERE id = ?
    `).run(name || null, description || null, logo || null, banner || null, now, req.params.id);

        res.json({ success: true, message: 'Store updated successfully' });
    } catch (error) {
        console.error('Update store error:', error);
        res.status(500).json({ success: false, error: 'Failed to update store' });
    }
});

// Get user's followed stores
router.get('/user/following', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const stores = sqlite.prepare(`
      SELECT s.id, s.name, s.logo, s.rating, s.follower_count, s.is_verified
      FROM stores s
      JOIN store_followers sf ON s.id = sf.store_id
      WHERE sf.user_id = ?
      ORDER BY sf.created_at DESC
    `).all(req.userId) as any[];

        res.json({
            success: true,
            data: stores.map(s => ({ ...s, isVerified: !!s.is_verified })),
        });
    } catch (error) {
        console.error('Get following stores error:', error);
        res.status(500).json({ success: false, error: 'Failed to get following stores' });
    }
});

// Get my store (for store owners)
router.get('/my/store', authenticate, requireStoreOwner, (req: AuthRequest, res: Response) => {
    try {
        const store = sqlite.prepare(`
      SELECT * FROM stores WHERE owner_id = ?
    `).get(req.userId) as any;

        if (!store) {
            return res.status(404).json({ success: false, error: 'Store not found' });
        }

        // Get stats
        const productCount = (sqlite.prepare(
            'SELECT COUNT(*) as count FROM products WHERE store_id = ?'
        ).get(store.id) as any).count;

        const activeCampaigns = (sqlite.prepare(
            'SELECT COUNT(*) as count FROM campaigns WHERE store_id = ? AND status = \'active\''
        ).get(store.id) as any).count;

        const totalOrders = (sqlite.prepare(`
      SELECT COUNT(*) as count FROM orders o
      JOIN order_items oi ON o.id = oi.order_id
      JOIN products p ON oi.product_id = p.id
      WHERE p.store_id = ?
    `).get(store.id) as any).count;

        const revenue = (sqlite.prepare(`
      SELECT COALESCE(SUM(oi.total_price), 0) as total FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE p.store_id = ?
    `).get(store.id) as any).total;

        res.json({
            success: true,
            data: {
                ...store,
                isVerified: !!store.is_verified,
                stats: {
                    productCount,
                    activeCampaigns,
                    totalOrders,
                    revenue,
                },
            },
        });
    } catch (error) {
        console.error('Get my store error:', error);
        res.status(500).json({ success: false, error: 'Failed to get store' });
    }
});

export default router;
