// Bloom Backend - Categories Routes
import { Router, Response } from 'express';
import { sqlite } from '../database/db.js';

const router = Router();

// Get all categories
router.get('/', (req, res: Response) => {
    try {
        const categories = sqlite.prepare(`
      SELECT id, name, name_ar as nameAr, icon, image, parent_id as parentId, "order"
      FROM categories
      ORDER BY "order" ASC
    `).all();

        // Organize into hierarchy
        const parentCategories = categories.filter((c: any) => !c.parentId);
        const result = parentCategories.map((parent: any) => ({
            ...parent,
            subcategories: categories.filter((c: any) => c.parentId === parent.id),
        }));

        res.json({ success: true, data: result });
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({ success: false, error: 'Failed to get categories' });
    }
});

// Get category by ID with products count
router.get('/:id', (req, res: Response) => {
    try {
        const category = sqlite.prepare(`
      SELECT id, name, name_ar as nameAr, icon, image, parent_id as parentId
      FROM categories WHERE id = ?
    `).get(req.params.id) as any;

        if (!category) {
            return res.status(404).json({ success: false, error: 'Category not found' });
        }

        // Get subcategories
        const subcategories = sqlite.prepare(`
      SELECT id, name, name_ar as nameAr, icon, image
      FROM categories WHERE parent_id = ?
      ORDER BY "order" ASC
    `).all(req.params.id);

        // Get product count
        const productCount = (sqlite.prepare(`
      SELECT COUNT(*) as count FROM products 
      WHERE category_id = ? OR category_id IN (SELECT id FROM categories WHERE parent_id = ?)
    `).get(req.params.id, req.params.id) as any).count;

        res.json({
            success: true,
            data: { ...category, subcategories, productCount },
        });
    } catch (error) {
        console.error('Get category error:', error);
        res.status(500).json({ success: false, error: 'Failed to get category' });
    }
});

export default router;
