// Bloom Mobile - Local API Service (SQLite-backed)
import AsyncStorage from '@react-native-async-storage/async-storage';
import { query, execute, generateId, now } from './database';

const AUTH_KEY = 'bloom_local_user';

// Current user state
let currentUserId: string | null = null;

// Initialize - load saved user
export async function initLocalApi() {
    try {
        const saved = await AsyncStorage.getItem(AUTH_KEY);
        if (saved) {
            currentUserId = saved;
            console.log('[LocalApi] Restored user:', currentUserId);
        }
    } catch (e) {
        console.log('[LocalApi] Could not load saved user');
    }
}

// ============ AUTH ============
export async function localRegister(email: string, password: string, name: string, phone?: string) {
    console.log('[LocalApi] Registering:', email);

    // Check if email exists
    const existing = await query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
        return { success: false, error: 'Email already registered' };
    }

    const id = generateId();
    await execute(
        'INSERT INTO users (id, email, password, name, phone, role, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [id, email, password, name, phone || '', 'user', now()]
    );

    currentUserId = id;
    await AsyncStorage.setItem(AUTH_KEY, id);

    console.log('[LocalApi] User registered:', id);
    return { success: true, data: { token: id, user: { id, email, name, phone, role: 'user' } } };
}

export async function localLogin(email: string, password: string) {
    console.log('[LocalApi] Login attempt:', email);

    const users = await query(
        'SELECT * FROM users WHERE email = ? AND password = ?',
        [email, password]
    );

    if (users.length === 0) {
        return { success: false, error: 'Invalid email or password' };
    }

    const user = users[0];
    currentUserId = user.id;
    await AsyncStorage.setItem(AUTH_KEY, user.id);

    console.log('[LocalApi] Login success:', user.id);
    return {
        success: true,
        data: {
            token: user.id,
            user: { id: user.id, email: user.email, name: user.name, phone: user.phone, role: user.role }
        }
    };
}

export async function localLogout() {
    currentUserId = null;
    await AsyncStorage.removeItem(AUTH_KEY);
    return { success: true };
}

export async function localGetMe() {
    if (!currentUserId) {
        return { success: false, error: 'Not authenticated' };
    }

    const users = await query('SELECT * FROM users WHERE id = ?', [currentUserId]);

    if (users.length === 0) {
        return { success: false, error: 'User not found' };
    }

    const user = users[0];
    return {
        success: true,
        data: { id: user.id, email: user.email, name: user.name, phone: user.phone, role: user.role }
    };
}

// ============ PRODUCTS ============
export async function localGetProducts(params?: Record<string, string>) {
    console.log('[LocalApi] Getting products, params:', params);

    let sql = `
        SELECT p.*, s.name as store_name, c.name as category_name
        FROM products p
        LEFT JOIN stores s ON p.store_id = s.id
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.is_active = 1
    `;
    const sqlParams: any[] = [];

    if (params?.category) {
        sql += ' AND p.category_id = ?';
        sqlParams.push(params.category);
    }

    if (params?.store) {
        sql += ' AND p.store_id = ?';
        sqlParams.push(params.store);
    }

    if (params?.search) {
        sql += ' AND (p.name LIKE ? OR p.description LIKE ?)';
        sqlParams.push(`%${params.search}%`, `%${params.search}%`);
    }

    sql += ' ORDER BY p.created_at DESC LIMIT 50';

    const rows = await query(sql, sqlParams);
    console.log('[LocalApi] Found products:', rows.length);

    const products = rows.map(formatProduct);
    return { success: true, data: products };
}

export async function localGetProduct(id: string) {
    const rows = await query(`
        SELECT p.*, s.name as store_name, s.logo as store_logo, s.rating as store_rating,
               c.name as category_name
        FROM products p
        LEFT JOIN stores s ON p.store_id = s.id
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.id = ?
    `, [id]);

    if (rows.length === 0) {
        return { success: false, error: 'Product not found' };
    }

    const product = formatProduct(rows[0]);

    // Get active campaign if any
    const campaigns = await query(
        'SELECT * FROM campaigns WHERE product_id = ? AND status = ?',
        [id, 'active']
    );

    const campaign = campaigns.length > 0 ? formatCampaign(campaigns[0]) : null;

    return { success: true, data: { ...product, campaign } };
}

export async function localGetFeaturedProducts() {
    const rows = await query(`
        SELECT p.*, s.name as store_name
        FROM products p
        LEFT JOIN stores s ON p.store_id = s.id
        WHERE p.is_active = 1
        ORDER BY p.rating DESC
        LIMIT 10
    `);

    const products = rows.map(formatProduct);
    return { success: true, data: products };
}

// ============ CATEGORIES ============
export async function localGetCategories() {
    console.log('[LocalApi] Getting categories...');
    const rows = await query('SELECT * FROM categories ORDER BY sort_order');
    console.log('[LocalApi] Found categories:', rows.length);
    return { success: true, data: rows };
}

export async function localGetCategory(id: string) {
    const rows = await query('SELECT * FROM categories WHERE id = ?', [id]);
    return { success: true, data: rows.length > 0 ? rows[0] : null };
}

// ============ STORES ============
export async function localGetStores(params?: Record<string, string>) {
    console.log('[LocalApi] Getting stores...');
    let sql = 'SELECT * FROM stores WHERE 1=1';
    const sqlParams: any[] = [];

    if (params?.search) {
        sql += ' AND (name LIKE ? OR description LIKE ?)';
        sqlParams.push(`%${params.search}%`, `%${params.search}%`);
    }

    sql += ' ORDER BY rating DESC LIMIT 20';

    const rows = await query(sql, sqlParams);
    console.log('[LocalApi] Found stores:', rows.length);
    const stores = rows.map(formatStore);
    return { success: true, data: stores };
}

export async function localGetStore(id: string) {
    const rows = await query('SELECT * FROM stores WHERE id = ?', [id]);

    if (rows.length === 0) {
        return { success: false, error: 'Store not found' };
    }

    return { success: true, data: formatStore(rows[0]) };
}

export async function localGetStoreProducts(id: string, page = 1) {
    const limit = 20;
    const offset = (page - 1) * limit;

    const rows = await query(`
        SELECT p.*, s.name as store_name
        FROM products p
        LEFT JOIN stores s ON p.store_id = s.id
        WHERE p.store_id = ? AND p.is_active = 1
        ORDER BY p.created_at DESC
        LIMIT ? OFFSET ?
    `, [id, limit, offset]);

    const products = rows.map(formatProduct);
    return { success: true, data: products };
}

// ============ CAMPAIGNS ============
export async function localGetCampaigns(params?: Record<string, string>) {
    console.log('[LocalApi] Getting campaigns...');
    const status = params?.status || 'active';

    const rows = await query(`
        SELECT c.*, p.name as product_name, p.images as product_images, p.base_price,
               s.name as store_name, s.logo as store_logo
        FROM campaigns c
        LEFT JOIN products p ON c.product_id = p.id
        LEFT JOIN stores s ON c.store_id = s.id
        WHERE c.status = ?
        ORDER BY c.current_participants DESC
    `, [status]);

    console.log('[LocalApi] Found campaigns:', rows.length);

    const campaigns = [];
    for (const camp of rows) {
        const tiers = await query(
            'SELECT * FROM campaign_tiers WHERE campaign_id = ? ORDER BY participant_count',
            [camp.id]
        );

        campaigns.push({
            ...formatCampaign(camp),
            tiers,
            product: {
                name: camp.product_name,
                images: safeJsonParse(camp.product_images, []),
                basePrice: camp.base_price
            }
        });
    }

    return { success: true, data: campaigns };
}

export async function localGetCampaign(id: string) {
    const rows = await query(`
        SELECT c.*, p.id as product_id, p.name as product_name, p.description as product_description,
               p.images as product_images, p.base_price, p.sizes, p.colors,
               s.id as sid, s.name as store_name, s.logo as store_logo
        FROM campaigns c
        LEFT JOIN products p ON c.product_id = p.id
        LEFT JOIN stores s ON c.store_id = s.id
        WHERE c.id = ?
    `, [id]);

    if (rows.length === 0) {
        return { success: false, error: 'Campaign not found' };
    }

    const campaign = rows[0];

    const tiers = await query(
        'SELECT * FROM campaign_tiers WHERE campaign_id = ? ORDER BY participant_count',
        [id]
    );

    // Check if current user joined
    let hasJoined = false;
    if (currentUserId) {
        const participants = await query(
            'SELECT id FROM campaign_participants WHERE campaign_id = ? AND user_id = ?',
            [id, currentUserId]
        );
        hasJoined = participants.length > 0;
    }

    return {
        success: true,
        data: {
            ...formatCampaign(campaign),
            tiers,
            hasJoined,
            product: {
                id: campaign.product_id,
                name: campaign.product_name,
                description: campaign.product_description,
                images: safeJsonParse(campaign.product_images, []),
                basePrice: campaign.base_price,
                sizes: safeJsonParse(campaign.sizes, []),
                colors: safeJsonParse(campaign.colors, []),
            },
            store: {
                id: campaign.sid,
                name: campaign.store_name,
                logo: campaign.store_logo,
            }
        }
    };
}

export async function localJoinCampaign(id: string, quantity = 1) {
    if (!currentUserId) {
        return { success: false, error: 'Not authenticated' };
    }

    const existing = await query(
        'SELECT id FROM campaign_participants WHERE campaign_id = ? AND user_id = ?',
        [id, currentUserId]
    );

    if (existing.length > 0) {
        return { success: false, error: 'Already joined this campaign' };
    }

    const campaigns = await query('SELECT * FROM campaigns WHERE id = ?', [id]);
    if (campaigns.length === 0) {
        return { success: false, error: 'Campaign not found' };
    }

    const campaign = campaigns[0];

    await execute(
        'INSERT INTO campaign_participants (id, campaign_id, user_id, quantity, price_at_join, joined_at) VALUES (?, ?, ?, ?, ?, ?)',
        [generateId(), id, currentUserId, quantity, campaign.current_price, now()]
    );

    await execute(
        'UPDATE campaigns SET current_participants = current_participants + 1 WHERE id = ?',
        [id]
    );

    return { success: true, message: 'Joined campaign successfully' };
}

// ============ CART ============
export async function localGetCart() {
    if (!currentUserId) {
        return { success: true, data: [] };
    }

    const rows = await query(`
        SELECT ci.*, p.name, p.images, p.base_price, s.name as store_name,
               c.id as campaign_id, c.current_price as campaign_price
        FROM cart_items ci
        LEFT JOIN products p ON ci.product_id = p.id
        LEFT JOIN stores s ON p.store_id = s.id
        LEFT JOIN campaigns c ON ci.campaign_id = c.id
        WHERE ci.user_id = ?
    `, [currentUserId]);

    const items = rows.map(item => ({
        id: item.id,
        productId: item.product_id,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        campaignId: item.campaign_id,
        product: {
            id: item.product_id,
            name: item.name,
            images: safeJsonParse(item.images, []),
            basePrice: item.base_price,
            storeName: item.store_name,
        },
        unitPrice: item.campaign_price || item.base_price,
    }));

    return { success: true, data: items };
}

export async function localAddToCart(productId: string, quantity = 1, campaignId?: string, size?: string, color?: string) {
    if (!currentUserId) {
        return { success: false, error: 'Not authenticated' };
    }

    await execute(
        'INSERT INTO cart_items (id, user_id, product_id, campaign_id, quantity, size, color, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [generateId(), currentUserId, productId, campaignId || null, quantity, size || null, color || null, now()]
    );

    return { success: true, message: 'Added to cart' };
}

export async function localUpdateCartItem(id: string, quantity: number) {
    if (quantity <= 0) {
        await execute('DELETE FROM cart_items WHERE id = ?', [id]);
    } else {
        await execute('UPDATE cart_items SET quantity = ? WHERE id = ?', [quantity, id]);
    }

    return { success: true };
}

export async function localRemoveFromCart(id: string) {
    await execute('DELETE FROM cart_items WHERE id = ?', [id]);
    return { success: true };
}

export async function localClearCart() {
    if (!currentUserId) return { success: true };

    await execute('DELETE FROM cart_items WHERE user_id = ?', [currentUserId]);
    return { success: true };
}

// ============ ORDERS ============
export async function localCreateOrder(data: any) {
    if (!currentUserId) {
        return { success: false, error: 'Not authenticated' };
    }

    const cartItems = await query(`
        SELECT ci.*, p.base_price,
               c.current_price as campaign_price
        FROM cart_items ci
        LEFT JOIN products p ON ci.product_id = p.id
        LEFT JOIN campaigns c ON ci.campaign_id = c.id
        WHERE ci.user_id = ?
    `, [currentUserId]);

    if (cartItems.length === 0) {
        return { success: false, error: 'Cart is empty' };
    }

    let subtotal = 0;
    for (const item of cartItems) {
        const price = item.campaign_price || item.base_price;
        subtotal += price * item.quantity;
    }

    const deliveryFee = data.deliveryMethod === 'delivery' ? 300 : 0;
    const total = subtotal + deliveryFee;

    const orderId = generateId();
    await execute(
        'INSERT INTO orders (id, user_id, status, subtotal, discount, delivery_fee, total, delivery_method, payment_method, payment_status, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [orderId, currentUserId, 'pending', subtotal, 0, deliveryFee, total, data.deliveryMethod, data.paymentMethod, 'pending', data.notes || null, now()]
    );

    for (const item of cartItems) {
        const price = item.campaign_price || item.base_price;
        await execute(
            'INSERT INTO order_items (id, order_id, product_id, campaign_id, quantity, unit_price, total_price, size, color) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [generateId(), orderId, item.product_id, item.campaign_id, item.quantity, price, price * item.quantity, item.size, item.color]
        );
    }

    await execute('DELETE FROM cart_items WHERE user_id = ?', [currentUserId]);

    return { success: true, data: { id: orderId, total } };
}

export async function localGetOrders() {
    if (!currentUserId) {
        return { success: true, data: [] };
    }

    const rows = await query(`
        SELECT * FROM orders
        WHERE user_id = ?
        ORDER BY created_at DESC
    `, [currentUserId]);

    const orders = rows.map(formatOrder);
    return { success: true, data: orders };
}

export async function localGetOrder(id: string) {
    const rows = await query('SELECT * FROM orders WHERE id = ?', [id]);
    if (rows.length === 0) {
        return { success: false, error: 'Order not found' };
    }

    const order = rows[0];

    const items = await query(`
        SELECT oi.*, p.name, p.images
        FROM order_items oi
        LEFT JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?
    `, [id]);

    const orderItems = items.map(item => ({
        id: item.id,
        productId: item.product_id,
        quantity: item.quantity,
        unitPrice: item.unit_price,
        totalPrice: item.total_price,
        size: item.size,
        color: item.color,
        product: {
            name: item.name,
            images: safeJsonParse(item.images, []),
        }
    }));

    return { success: true, data: { ...formatOrder(order), items: orderItems } };
}

// ============ HELPERS ============
function safeJsonParse(str: string | null, fallback: any = []): any {
    if (!str) return fallback;
    try {
        return JSON.parse(str);
    } catch {
        return fallback;
    }
}

function formatProduct(p: any) {
    return {
        id: p.id,
        name: p.name,
        description: p.description,
        images: safeJsonParse(p.images, []),
        basePrice: p.base_price,
        stock: p.stock,
        rating: p.rating,
        reviewCount: p.review_count,
        brand: p.brand,
        sizes: safeJsonParse(p.sizes, []),
        colors: safeJsonParse(p.colors, []),
        storeId: p.store_id,
        storeName: p.store_name,
        categoryId: p.category_id,
        categoryName: p.category_name,
        isActive: p.is_active === 1,
    };
}

function formatStore(s: any) {
    return {
        id: s.id,
        name: s.name,
        description: s.description,
        logo: s.logo,
        banner: s.banner,
        rating: s.rating,
        reviewCount: s.review_count,
        followerCount: s.follower_count,
        isVerified: s.is_verified === 1,
    };
}

function formatCampaign(c: any) {
    return {
        id: c.id,
        productId: c.product_id,
        storeId: c.store_id,
        title: c.title,
        description: c.description,
        startPrice: c.start_price,
        currentPrice: c.current_price,
        minPrice: c.min_price,
        minParticipants: c.min_participants,
        maxParticipants: c.max_participants,
        currentParticipants: c.current_participants,
        startDate: c.start_date,
        endDate: c.end_date,
        status: c.status,
        progress: c.max_participants ? (c.current_participants / c.max_participants) * 100 : (c.current_participants / c.min_participants) * 100,
        savings: Math.round((1 - c.current_price / c.start_price) * 100),
    };
}

function formatOrder(o: any) {
    return {
        id: o.id,
        status: o.status,
        subtotal: o.subtotal,
        discount: o.discount,
        deliveryFee: o.delivery_fee,
        total: o.total,
        deliveryMethod: o.delivery_method,
        paymentMethod: o.payment_method,
        paymentStatus: o.payment_status,
        notes: o.notes,
        createdAt: o.created_at,
    };
}
