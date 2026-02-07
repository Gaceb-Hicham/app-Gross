// Bloom Backend - Addresses Routes
import { Router, Response } from 'express';
import { v4 as uuid } from 'uuid';
import { sqlite } from '../database/db.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Get user addresses
router.get('/', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const addresses = sqlite.prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC').all(req.userId);
        res.json({ success: true, data: addresses });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to get addresses' }); }
});

// Add address
router.post('/', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const { label, fullName, phone, addressLine1, addressLine2, city, postalCode, isDefault } = req.body;
        const id = uuid();

        if (isDefault) sqlite.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(req.userId);

        sqlite.prepare(`
      INSERT INTO addresses (id, user_id, label, full_name, phone, address_line1, address_line2, city, postal_code, is_default, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, req.userId, label, fullName, phone, addressLine1, addressLine2 || null, city, postalCode || null, isDefault ? 1 : 0, new Date().toISOString());

        res.status(201).json({ success: true, data: { id } });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to add address' }); }
});

// Update address
router.put('/:id', authenticate, (req: AuthRequest, res: Response) => {
    try {
        const { label, fullName, phone, addressLine1, addressLine2, city, postalCode, isDefault } = req.body;

        if (isDefault) sqlite.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(req.userId);

        sqlite.prepare(`
      UPDATE addresses SET label = COALESCE(?, label), full_name = COALESCE(?, full_name), phone = COALESCE(?, phone),
      address_line1 = COALESCE(?, address_line1), address_line2 = COALESCE(?, address_line2), city = COALESCE(?, city),
      postal_code = COALESCE(?, postal_code), is_default = COALESCE(?, is_default) WHERE id = ? AND user_id = ?
    `).run(label, fullName, phone, addressLine1, addressLine2, city, postalCode, isDefault ? 1 : 0, req.params.id, req.userId);

        res.json({ success: true, message: 'Address updated' });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to update address' }); }
});

// Delete address
router.delete('/:id', authenticate, (req: AuthRequest, res: Response) => {
    try {
        sqlite.prepare('DELETE FROM addresses WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
        res.json({ success: true, message: 'Address deleted' });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to delete address' }); }
});

// Get pickup points
router.get('/pickup-points', (req, res: Response) => {
    try {
        const { city } = req.query;
        let query = 'SELECT * FROM pickup_points WHERE is_active = 1';
        if (city) query += ` AND city = '${city}'`;
        res.json({ success: true, data: sqlite.prepare(query).all() });
    } catch (error) { res.status(500).json({ success: false, error: 'Failed to get pickup points' }); }
});

export default router;
