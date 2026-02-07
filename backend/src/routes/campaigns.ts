// Bloom Backend - Campaigns Routes (Group Buying)
import { Router, Response } from 'express';
import { v4 as uuid } from 'uuid';
import { sqlite } from '../database/db.js';
import { authenticate, optionalAuth, AuthRequest, requireStoreOwner } from '../middleware/auth.js';

const router = Router();

// Calculate current price based on tiers
function calculateCurrentPrice(campaignId: string, participants: number): number {
    const tiers = sqlite.prepare(`
    SELECT price FROM campaign_tiers 
    WHERE campaign_id = ? AND participant_count <= ?
    ORDER BY participant_count DESC
    LIMIT 1
  `).get(campaignId, participants) as any;

    if (tiers) return tiers.price;

    const campaign = sqlite.prepare('SELECT start_price FROM campaigns WHERE id = ?').get(campaignId) as any;
    return campaign?.start_price || 0;
}

// Get all active campaigns
router.get('/', optionalAuth, (req: AuthRequest, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const pageSize = parseInt(req.query.pageSize as string) || 20;
        const offset = (page - 1) * pageSize;
        const { category, store, sortBy, endingSoon } = req.query;

        let whereClause = 'WHERE c.status = \'active\'';
        const params: any[] = [];

        if (category) {
            whereClause += ' AND (p.category_id = ? OR p.category_id IN (SELECT id FROM categories WHERE parent_id = ?))';
            params.push(category, category);
        }

        if (store) {
            whereClause += ' AND c.store_id = ?';
            params.push(store);
        }

        if (endingSoon === 'true') {
            whereClause += ' AND c.end_date <= datetime(\'now\', \'+3 days\')';
        }

        let orderClause = 'ORDER BY c.current_participants DESC';
        if (sortBy === 'ending') orderClause = 'ORDER BY c.end_date ASC';
        if (sortBy === 'discount') orderClause = 'ORDER BY (c.start_price - c.current_price) / c.start_price DESC';
        if (sortBy === 'newest') orderClause = 'ORDER BY c.created_at DESC';
        if (sortBy === 'price_asc') orderClause = 'ORDER BY c.current_price ASC';
        if (sortBy === 'price_desc') orderClause = 'ORDER BY c.current_price DESC';

        const campaigns = sqlite.prepare(`
      SELECT c.*,
        p.name as product_name, p.images as product_images, p.base_price as original_price, p.rating as product_rating,
        s.id as store_id, s.name as store_name, s.logo as store_logo, s.is_verified as store_verified
      FROM campaigns c
      JOIN products p ON c.product_id = p.id
      JOIN stores s ON c.store_id = s.id
      ${whereClause}
      ${orderClause}
      LIMIT ? OFFSET ?
    `).all(...params, pageSize, offset) as any[];

        const total = (sqlite.prepare(`
      SELECT COUNT(*) as count FROM campaigns c
      JOIN products p ON c.product_id = p.id
      ${whereClause}
    `).get(...params) as any).count;

        // Get tiers for each campaign
        const formattedCampaigns = campaigns.map(c => {
            const tiers = sqlite.prepare(`
        SELECT participant_count as participantCount, price
        FROM campaign_tiers WHERE campaign_id = ?
        ORDER BY participant_count ASC
      `).all(c.id);

            return {
                id: c.id,
                title: c.title,
                description: c.description,
                productId: c.product_id,
                productName: c.product_name,
                productImage: JSON.parse(c.product_images || '[]')[0],
                productRating: c.product_rating,
                originalPrice: c.original_price,
                startPrice: c.start_price,
                currentPrice: c.current_price,
                minPrice: c.min_price,
                currentParticipants: c.current_participants,
                minParticipants: c.min_participants,
                maxParticipants: c.max_participants,
                endDate: c.end_date,
                status: c.status,
                store: {
                    id: c.store_id,
                    name: c.store_name,
                    logo: c.store_logo,
                    isVerified: !!c.store_verified,
                },
                tiers,
                discountPercent: Math.round((1 - c.current_price / c.original_price) * 100),
            };
        });

        res.json({
            success: true,
            data: {
                items: formattedCampaigns,
                total,
                page,
                pageSize,
                totalPages: Math.ceil(total / pageSize),
            },
        });
    } catch (error) {
        console.error('Get campaigns error:', error);
        res.status(500).json({ success: false, error: 'Failed to get campaigns' });
    }
});

// Get campaign by ID
router.get('/:id', optionalAuth, (req: AuthRequest, res: Response) => {
    try {
        const campaign = sqlite.prepare(`
      SELECT c.*,
        p.id as product_id, p.name as product_name, p.description as product_description, 
        p.images as product_images, p.base_price as original_price, p.stock, p.rating as product_rating,
        p.sizes, p.colors, p.brand,
        s.id as store_id, s.name as store_name, s.logo as store_logo, s.is_verified as store_verified,
        s.rating as store_rating, s.follower_count as store_followers
      FROM campaigns c
      JOIN products p ON c.product_id = p.id
      JOIN stores s ON c.store_id = s.id
      WHERE c.id = ?
    `).get(req.params.id) as any;

        if (!campaign) {
            return res.status(404).json({ success: false, error: 'Campaign not found' });
        }

        // Get tiers
        const tiers = sqlite.prepare(`
      SELECT id, participant_count as participantCount, price
      FROM campaign_tiers WHERE campaign_id = ?
      ORDER BY participant_count ASC
    `).all(req.params.id);

        // Get participants
        const participants = sqlite.prepare(`
      SELECT cp.quantity, cp.joined_at, u.id as user_id, u.name, u.avatar
      FROM campaign_participants cp
      JOIN users u ON cp.user_id = u.id
      WHERE cp.campaign_id = ?
      ORDER BY cp.joined_at DESC
      LIMIT 20
    `).all(req.params.id) as any[];

        // Check if user has joined
        let hasJoined = false;
        let userParticipation = null;
        if (req.userId) {
            userParticipation = sqlite.prepare(
                'SELECT quantity, price_at_join FROM campaign_participants WHERE campaign_id = ? AND user_id = ?'
            ).get(req.params.id, req.userId) as any;
            hasJoined = !!userParticipation;
        }

        // Calculate next tier
        const nextTier = tiers.find((t: any) => t.participantCount > campaign.current_participants);
        const participantsToNextTier = nextTier ? nextTier.participantCount - campaign.current_participants : 0;

        res.json({
            success: true,
            data: {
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
                product: {
                    id: campaign.product_id,
                    name: campaign.product_name,
                    description: campaign.product_description,
                    images: JSON.parse(campaign.product_images || '[]'),
                    originalPrice: campaign.original_price,
                    stock: campaign.stock,
                    rating: campaign.product_rating,
                    brand: campaign.brand,
                    sizes: campaign.sizes ? JSON.parse(campaign.sizes) : null,
                    colors: campaign.colors ? JSON.parse(campaign.colors) : null,
                },
                store: {
                    id: campaign.store_id,
                    name: campaign.store_name,
                    logo: campaign.store_logo,
                    isVerified: !!campaign.store_verified,
                    rating: campaign.store_rating,
                    followerCount: campaign.store_followers,
                },
                tiers,
                participants: participants.map(p => ({
                    userId: p.user_id,
                    name: p.name,
                    avatar: p.avatar,
                    quantity: p.quantity,
                    joinedAt: p.joined_at,
                })),
                hasJoined,
                userQuantity: userParticipation?.quantity || 0,
                discountPercent: Math.round((1 - campaign.current_price / campaign.original_price) * 100),
                nextTier,
                participantsToNextTier,
                savingsFromOriginal: campaign.original_price - campaign.current_price,
                potentialSavings: campaign.original_price - campaign.min_price,
            },
        });
    } catch (error) {
        console.error('Get campaign error:', error);
        res.status(500).json({ success: false, error: 'Failed to get campaign' });
    }
});

// Join campaign
router.post('/:id/join', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const { quantity = 1, size, color } = req.body;

        const campaign = sqlite.prepare('SELECT * FROM campaigns WHERE id = ?').get(req.params.id) as any;
        if (!campaign) {
            return res.status(404).json({ success: false, error: 'Campaign not found' });
        }

        if (campaign.status !== 'active') {
            return res.status(400).json({ success: false, error: 'Campaign is not active' });
        }

        if (new Date(campaign.end_date) < new Date()) {
            return res.status(400).json({ success: false, error: 'Campaign has ended' });
        }

        if (campaign.max_participants && campaign.current_participants >= campaign.max_participants) {
            return res.status(400).json({ success: false, error: 'Campaign is full' });
        }

        // Check if already joined
        const existing = sqlite.prepare(
            'SELECT id, quantity FROM campaign_participants WHERE campaign_id = ? AND user_id = ?'
        ).get(req.params.id, req.userId) as any;

        const now = new Date().toISOString();

        if (existing) {
            // Update quantity
            const newQuantity = existing.quantity + quantity;
            sqlite.prepare('UPDATE campaign_participants SET quantity = ? WHERE id = ?')
                .run(newQuantity, existing.id);
        } else {
            // Add new participant
            sqlite.prepare(`
        INSERT INTO campaign_participants (id, campaign_id, user_id, quantity, price_at_join, joined_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(uuid(), req.params.id, req.userId, quantity, campaign.current_price, now);

            // Update participant count
            sqlite.prepare('UPDATE campaigns SET current_participants = current_participants + 1, updated_at = ? WHERE id = ?')
                .run(now, req.params.id);
        }

        // Recalculate price
        const updatedCampaign = sqlite.prepare('SELECT current_participants FROM campaigns WHERE id = ?').get(req.params.id) as any;
        const newPrice = calculateCurrentPrice(req.params.id, updatedCampaign.current_participants);
        sqlite.prepare('UPDATE campaigns SET current_price = ?, updated_at = ? WHERE id = ?')
            .run(newPrice, now, req.params.id);

        // Add to cart automatically
        const cartItem = sqlite.prepare(
            'SELECT id FROM cart_items WHERE user_id = ? AND product_id = ? AND campaign_id = ?'
        ).get(req.userId, campaign.product_id, req.params.id);

        if (!cartItem) {
            sqlite.prepare(`
        INSERT INTO cart_items (id, user_id, product_id, campaign_id, quantity, size, color, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(uuid(), req.userId, campaign.product_id, req.params.id, quantity, size || null, color || null, now);
        }

        res.json({
            success: true,
            data: {
                currentPrice: newPrice,
                currentParticipants: updatedCampaign.current_participants,
                message: 'Successfully joined campaign',
            },
        });
    } catch (error) {
        console.error('Join campaign error:', error);
        res.status(500).json({ success: false, error: 'Failed to join campaign' });
    }
});

// Leave campaign
router.post('/:id/leave', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const existing = sqlite.prepare(
            'SELECT id FROM campaign_participants WHERE campaign_id = ? AND user_id = ?'
        ).get(req.params.id, req.userId);

        if (!existing) {
            return res.status(400).json({ success: false, error: 'You are not in this campaign' });
        }

        const now = new Date().toISOString();

        // Remove participant
        sqlite.prepare('DELETE FROM campaign_participants WHERE campaign_id = ? AND user_id = ?')
            .run(req.params.id, req.userId);

        // Update participant count
        sqlite.prepare('UPDATE campaigns SET current_participants = current_participants - 1, updated_at = ? WHERE id = ?')
            .run(now, req.params.id);

        // Recalculate price
        const campaign = sqlite.prepare('SELECT current_participants FROM campaigns WHERE id = ?').get(req.params.id) as any;
        const newPrice = calculateCurrentPrice(req.params.id, campaign.current_participants);
        sqlite.prepare('UPDATE campaigns SET current_price = ?, updated_at = ? WHERE id = ?')
            .run(newPrice, now, req.params.id);

        // Remove from cart
        sqlite.prepare('DELETE FROM cart_items WHERE user_id = ? AND campaign_id = ?')
            .run(req.userId, req.params.id);

        res.json({
            success: true,
            data: {
                currentPrice: newPrice,
                currentParticipants: campaign.current_participants,
                message: 'Successfully left campaign',
            },
        });
    } catch (error) {
        console.error('Leave campaign error:', error);
        res.status(500).json({ success: false, error: 'Failed to leave campaign' });
    }
});

// Create campaign (store owner)
router.post('/', authenticate, requireStoreOwner, (req: AuthRequest, res: Response) => {
    try {
        const { productId, title, description, startPrice, minPrice, minParticipants, maxParticipants, endDate, tiers } = req.body;

        // Verify store ownership
        const store = sqlite.prepare('SELECT id FROM stores WHERE owner_id = ?').get(req.userId) as any;
        if (!store) {
            return res.status(400).json({ success: false, error: 'Store not found' });
        }

        // Verify product belongs to store
        const product = sqlite.prepare('SELECT store_id FROM products WHERE id = ?').get(productId) as any;
        if (!product || product.store_id !== store.id) {
            return res.status(400).json({ success: false, error: 'Product not found or does not belong to your store' });
        }

        const id = uuid();
        const now = new Date().toISOString();

        sqlite.prepare(`
      INSERT INTO campaigns (id, product_id, store_id, title, description, start_price, current_price, min_price, min_participants, max_participants, start_date, end_date, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)
    `).run(id, productId, store.id, title, description || null, startPrice, startPrice, minPrice, minParticipants || 5, maxParticipants || null, now, endDate, now, now);

        // Create tiers
        if (tiers && Array.isArray(tiers)) {
            const insertTier = sqlite.prepare('INSERT INTO campaign_tiers (id, campaign_id, participant_count, price) VALUES (?, ?, ?, ?)');
            for (const tier of tiers) {
                insertTier.run(uuid(), id, tier.participantCount, tier.price);
            }
        }

        res.status(201).json({
            success: true,
            data: { id, title },
        });
    } catch (error) {
        console.error('Create campaign error:', error);
        res.status(500).json({ success: false, error: 'Failed to create campaign' });
    }
});

// Update campaign (store owner)
router.put('/:id', authenticate, requireStoreOwner, (req: AuthRequest, res: Response) => {
    try {
        // Verify ownership
        const store = sqlite.prepare('SELECT id FROM stores WHERE owner_id = ?').get(req.userId) as any;
        const campaign = sqlite.prepare('SELECT store_id FROM campaigns WHERE id = ?').get(req.params.id) as any;

        if (!campaign || campaign.store_id !== store?.id) {
            return res.status(403).json({ success: false, error: 'Not authorized' });
        }

        const { title, description, endDate, status } = req.body;
        const now = new Date().toISOString();

        sqlite.prepare(`
      UPDATE campaigns SET
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        end_date = COALESCE(?, end_date),
        status = COALESCE(?, status),
        updated_at = ?
      WHERE id = ?
    `).run(title || null, description || null, endDate || null, status || null, now, req.params.id);

        res.json({ success: true, message: 'Campaign updated' });
    } catch (error) {
        console.error('Update campaign error:', error);
        res.status(500).json({ success: false, error: 'Failed to update campaign' });
    }
});

// Get user's joined campaigns
router.get('/user/joined', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const campaigns = sqlite.prepare(`
      SELECT c.*, cp.quantity, cp.price_at_join, cp.joined_at,
        p.name as product_name, p.images as product_images,
        s.name as store_name
      FROM campaign_participants cp
      JOIN campaigns c ON cp.campaign_id = c.id
      JOIN products p ON c.product_id = p.id
      JOIN stores s ON c.store_id = s.id
      WHERE cp.user_id = ?
      ORDER BY cp.joined_at DESC
    `).all(req.userId) as any[];

        res.json({
            success: true,
            data: campaigns.map(c => ({
                id: c.id,
                title: c.title,
                productName: c.product_name,
                productImage: JSON.parse(c.product_images || '[]')[0],
                storeName: c.store_name,
                currentPrice: c.current_price,
                priceAtJoin: c.price_at_join,
                quantity: c.quantity,
                currentParticipants: c.current_participants,
                endDate: c.end_date,
                status: c.status,
                joinedAt: c.joined_at,
            })),
        });
    } catch (error) {
        console.error('Get joined campaigns error:', error);
        res.status(500).json({ success: false, error: 'Failed to get joined campaigns' });
    }
});

export default router;
