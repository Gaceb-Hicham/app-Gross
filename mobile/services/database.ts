// Bloom Mobile - Local SQLite Database Service
import * as SQLite from 'expo-sqlite';

// Database instance
let db: SQLite.SQLiteDatabase | null = null;
let isInitialized = false;

// Initialize database synchronously
export function initDatabase(): void {
    if (isInitialized) return;

    console.log('[DB] Opening database...');
    db = SQLite.openDatabase('bloom_local.db');

    db.transaction(
        (tx) => {
            console.log('[DB] Creating tables...');

            // Users table
            tx.executeSql(`
                CREATE TABLE IF NOT EXISTS users (
                    id TEXT PRIMARY KEY,
                    email TEXT UNIQUE NOT NULL,
                    password TEXT NOT NULL,
                    name TEXT NOT NULL,
                    phone TEXT,
                    avatar TEXT,
                    role TEXT DEFAULT 'user',
                    created_at TEXT NOT NULL
                )
            `);

            // Categories table
            tx.executeSql(`
                CREATE TABLE IF NOT EXISTS categories (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    icon TEXT NOT NULL,
                    image TEXT,
                    sort_order INTEGER DEFAULT 0
                )
            `);

            // Stores table
            tx.executeSql(`
                CREATE TABLE IF NOT EXISTS stores (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    description TEXT,
                    logo TEXT,
                    banner TEXT,
                    rating REAL DEFAULT 0,
                    review_count INTEGER DEFAULT 0,
                    follower_count INTEGER DEFAULT 0,
                    is_verified INTEGER DEFAULT 0,
                    created_at TEXT NOT NULL
                )
            `);

            // Products table
            tx.executeSql(`
                CREATE TABLE IF NOT EXISTS products (
                    id TEXT PRIMARY KEY,
                    store_id TEXT NOT NULL,
                    category_id TEXT NOT NULL,
                    name TEXT NOT NULL,
                    description TEXT,
                    images TEXT NOT NULL,
                    base_price REAL NOT NULL,
                    stock INTEGER DEFAULT 0,
                    rating REAL DEFAULT 0,
                    review_count INTEGER DEFAULT 0,
                    brand TEXT,
                    sizes TEXT,
                    colors TEXT,
                    is_active INTEGER DEFAULT 1,
                    created_at TEXT NOT NULL
                )
            `);

            // Campaigns table
            tx.executeSql(`
                CREATE TABLE IF NOT EXISTS campaigns (
                    id TEXT PRIMARY KEY,
                    product_id TEXT NOT NULL,
                    store_id TEXT NOT NULL,
                    title TEXT NOT NULL,
                    description TEXT,
                    start_price REAL NOT NULL,
                    current_price REAL NOT NULL,
                    min_price REAL NOT NULL,
                    min_participants INTEGER DEFAULT 5,
                    max_participants INTEGER,
                    current_participants INTEGER DEFAULT 0,
                    start_date TEXT NOT NULL,
                    end_date TEXT NOT NULL,
                    status TEXT DEFAULT 'active',
                    created_at TEXT NOT NULL
                )
            `);

            // Campaign tiers
            tx.executeSql(`
                CREATE TABLE IF NOT EXISTS campaign_tiers (
                    id TEXT PRIMARY KEY,
                    campaign_id TEXT NOT NULL,
                    participant_count INTEGER NOT NULL,
                    price REAL NOT NULL
                )
            `);

            // Campaign participants
            tx.executeSql(`
                CREATE TABLE IF NOT EXISTS campaign_participants (
                    id TEXT PRIMARY KEY,
                    campaign_id TEXT NOT NULL,
                    user_id TEXT NOT NULL,
                    quantity INTEGER DEFAULT 1,
                    price_at_join REAL NOT NULL,
                    joined_at TEXT NOT NULL
                )
            `);

            // Cart items
            tx.executeSql(`
                CREATE TABLE IF NOT EXISTS cart_items (
                    id TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    product_id TEXT NOT NULL,
                    campaign_id TEXT,
                    quantity INTEGER DEFAULT 1,
                    size TEXT,
                    color TEXT,
                    created_at TEXT NOT NULL
                )
            `);

            // Orders
            tx.executeSql(`
                CREATE TABLE IF NOT EXISTS orders (
                    id TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    status TEXT DEFAULT 'pending',
                    subtotal REAL NOT NULL,
                    discount REAL DEFAULT 0,
                    delivery_fee REAL DEFAULT 0,
                    total REAL NOT NULL,
                    delivery_method TEXT NOT NULL,
                    payment_method TEXT NOT NULL,
                    payment_status TEXT DEFAULT 'pending',
                    notes TEXT,
                    created_at TEXT NOT NULL
                )
            `);

            // Order items
            tx.executeSql(`
                CREATE TABLE IF NOT EXISTS order_items (
                    id TEXT PRIMARY KEY,
                    order_id TEXT NOT NULL,
                    product_id TEXT NOT NULL,
                    campaign_id TEXT,
                    quantity INTEGER NOT NULL,
                    unit_price REAL NOT NULL,
                    total_price REAL NOT NULL,
                    size TEXT,
                    color TEXT
                )
            `);
        },
        (error) => {
            console.error('[DB] Error creating tables:', error);
        },
        () => {
            console.log('[DB] Tables created successfully');
            isInitialized = true;
        }
    );
}

// Get database
export function getDb(): SQLite.SQLiteDatabase {
    if (!db) {
        initDatabase();
    }
    return db!;
}

// Execute a single query with promise
export function query(sql: string, params: any[] = []): Promise<any[]> {
    return new Promise((resolve, reject) => {
        getDb().transaction(
            (tx) => {
                tx.executeSql(
                    sql,
                    params,
                    (_, result) => {
                        const rows: any[] = [];
                        for (let i = 0; i < result.rows.length; i++) {
                            rows.push(result.rows.item(i));
                        }
                        resolve(rows);
                    },
                    (_, error) => {
                        console.error('[DB] Query error:', sql, error);
                        reject(error);
                        return false;
                    }
                );
            },
            (error) => {
                console.error('[DB] Transaction error:', error);
                reject(error);
            }
        );
    });
}

// Execute an insert/update/delete
export function execute(sql: string, params: any[] = []): Promise<number> {
    return new Promise((resolve, reject) => {
        getDb().transaction(
            (tx) => {
                tx.executeSql(
                    sql,
                    params,
                    (_, result) => {
                        resolve(result.rowsAffected);
                    },
                    (_, error) => {
                        console.error('[DB] Execute error:', sql, error);
                        reject(error);
                        return false;
                    }
                );
            },
            (error) => {
                console.error('[DB] Transaction error:', error);
                reject(error);
            }
        );
    });
}

// Generate UUID
export function generateId(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

// Get timestamp
export function now(): string {
    return new Date().toISOString();
}

// Check if database has data
export async function hasData(): Promise<boolean> {
    try {
        const rows = await query('SELECT COUNT(*) as count FROM categories');
        return rows.length > 0 && rows[0].count > 0;
    } catch {
        return false;
    }
}
