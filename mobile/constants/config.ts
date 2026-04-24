// Bloom Mobile - API & Storage Configuration

// Storage mode: 'local' = SQLite database, 'server' = API server
export const STORAGE_MODE: 'local' | 'server' = 'local';

// API Configuration (used when STORAGE_MODE = 'server')
export const API_CONFIG = {
    baseUrl: 'http://192.168.1.33:3000/api',
    timeout: 10000,
};

// For localhost development with emulator:
// baseUrl: 'http://localhost:3000/api'
// For physical device, use your computer's IP:
// baseUrl: 'http://192.168.1.XXX:3000/api'
