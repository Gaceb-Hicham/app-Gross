// Bloom Backend - Orders Routes
import { Router, Response } from 'express';
import { v4 as uuid } from 'uuid';
import { sqlite } from '../database/db.js';
import { authenticate, AuthRequest, requireStoreOwner } from '../middleware/auth.js';

const router = Router();

// Get user orders
router.get('/', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const orders = sqlite.prepare(`
      SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC
    `).all(req.userId) as any[];

        const ordersWithItems = orders.map(order => {
            const items = sqlite.prepare(`
        SELECT oi.*, p.name as product_name, p.images as product_images
        FROM order_items oi JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?
      `).all(order.id) as any[];

            return {
                ...order, deliveryMethod: order.delivery_method, paymentMethod: order.payment_method,
                paymentStatus: order.payment_status, createdAt: order.created_at,
                items: items.map(i => ({
                    id: i.id, productId: i.product_id, productName: i.product_name,
                    productImage: JSON.parse(i.product_images || '[]')[0],
                    quantity: i.quantity, unitPrice: i.unit_price, totalPrice: i.total_price,
                })),
            };
        });
        res.json({ success: true, data: ordersWithItems });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to get orders' }); }
});

// Get order by ID
router.get('/:id', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const order = sqlite.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(req.params.id, req.userId) as any;
        if (!order) return res.status(404).json({ success: false, error: 'Order not found' });

        const items = sqlite.prepare(`
      SELECT oi.*, p.name as product_name, p.images as product_images, s.name as store_name
      FROM order_items oi JOIN products p ON oi.product_id = p.id JOIN stores s ON p.store_id = s.id
      WHERE oi.order_id = ?
    `).all(order.id) as any[];

        const address = order.address_id ? sqlite.prepare('SELECT * FROM addresses WHERE id = ?').get(order.address_id) : null;
        const pickup = order.pickup_point_id ? sqlite.prepare('SELECT * FROM pickup_points WHERE id = ?').get(order.pickup_point_id) : null;

        res.json({
            success: true, data: {
                ...order, items: items.map(i => ({
                    ...i, productImage: JSON.parse(i.product_images || '[]')[0]
                })), address, pickupPoint: pickup
            }
        });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to get order' }); }
});

// Create order from cart
router.post('/', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const { deliveryMethod, addressId, pickupPointId, paymentMethod, notes } = req.body;

        const cartItems = sqlite.prepare(`
      SELECT ci.*, p.base_price, c.current_price as campaign_price, c.status as campaign_status
      FROM cart_items ci JOIN products p ON ci.product_id = p.id
      LEFT JOIN campaigns c ON ci.campaign_id = c.id WHERE ci.user_id = ?
    `).all(req.userId) as any[];

        if (cartItems.length === 0) return res.status(400).json({ success: false, error: 'Cart is empty' });

        let subtotal = 0, discount = 0;
        cartItems.forEach(item => {
            const unitPrice = item.campaign_id && item.campaign_status === 'active' ? item.campaign_price : item.base_price;
            subtotal += item.base_price * item.quantity;
            discount += (item.base_price - unitPrice) * item.quantity;
        });

        const deliveryFee = deliveryMethod === 'pickup' ? 0 : (subtotal - discount >= 100 ? 0 : 10);
        const total = subtotal - discount + deliveryFee;
        const orderId = uuid();
        const now = new Date().toISOString();

        sqlite.prepare(`
      INSERT INTO orders (id, user_id, status, subtotal, discount, delivery_fee, total, delivery_method, address_id, pickup_point_id, payment_method, payment_status, notes, created_at, updated_at)
      VALUES (?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?)
    `).run(orderId, req.userId, subtotal, discount, deliveryFee, total, deliveryMethod, addressId || null, pickupPointId || null, paymentMethod, notes || null, now, now);

        cartItems.forEach(item => {
            const unitPrice = item.campaign_id && item.campaign_status === 'active' ? item.campaign_price : item.base_price;
            sqlite.prepare(`
        INSERT INTO order_items (id, order_id, product_id, campaign_id, quantity, unit_price, total_price, size, color)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(uuid(), orderId, item.product_id, item.campaign_id || null, item.quantity, unitPrice, unitPrice * item.quantity, item.size, item.color);
        });

        sqlite.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.userId);
        res.status(201).json({ success: true, data: { orderId, total } });
    } catch (error) { console.error(error); res.status(500).json({ success: false, error: 'Failed to create order' }); }
});

// Cancel order
router.post('/:id/cancel', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const order = sqlite.prepare('SELECT status FROM orders WHERE id = ? AND user_id = ?').get(req.params.id, req.userId) as any;
        if (!order) return res.status(404).json({ success: false, error: 'Order not found' });
        if (!['pending', 'confirmed'].includes(order.status)) return res.status(400).json({ success: false, error: 'Cannot cancel this order' });

        sqlite.prepare('UPDATE orders SET status = \'cancelled\', updated_at = ? WHERE id = ?').run(new Date().toISOString(), req.params.id);
        res.json({ success: true, message: 'Order cancelled' });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to cancel order' }); }
});

// Update order status (store owner)
router.put('/:id/status', authenticate, requireStoreOwner, (req: AuthRequest, res: Response) => {
    try {
        const { status } = req.body;
        sqlite.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?').run(status, new Date().toISOString(), req.params.id);
        res.json({ success: true, message: 'Order status updated' });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to update order' }); }
});

export default router;
