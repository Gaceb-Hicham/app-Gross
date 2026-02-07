// Bloom Backend - Express Server Entry Point
import express from 'express';
import cors from 'cors';
import { initializeDatabase } from './database/init.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import categoryRoutes from './routes/categories.js';
import productRoutes from './routes/products.js';
import storeRoutes from './routes/stores.js';
import campaignRoutes from './routes/campaigns.js';
import cartRoutes from './routes/cart.js';
import orderRoutes from './routes/orders.js';
import wishlistRoutes from './routes/wishlist.js';
import addressRoutes from './routes/addresses.js';
import reviewRoutes from './routes/reviews.js';
import notificationRoutes from './routes/notifications.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, _res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Initialize database
initializeDatabase();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('Error:', err.message);
    res.status(500).json({ success: false, error: 'Internal server error' });
});

// 404 handler
app.use((_req, res) => {
    res.status(404).json({ success: false, error: 'Not found' });
});

// Start server
app.listen(PORT, () => {
    console.log(`
🌸 ═══════════════════════════════════════════════════════ 🌸
   
   ╔╗ ╦  ╔═╗╔═╗╔╦╗   Women's Collective Buying App
   ╠╩╗║  ║ ║║ ║║║║   
   ╚═╝╩═╝╚═╝╚═╝╩ ╩   Server running on port ${PORT}
   
🌸 ═══════════════════════════════════════════════════════ 🌸
  `);
});

export default app;
