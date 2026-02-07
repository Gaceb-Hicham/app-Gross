// Bloom Mobile - Theme Constants
// Elegant feminine color palette with Rose Gold and soft pinks

export const Colors = {
    // Primary palette - Rose Gold / Blush
    primary: '#D4A5A5',        // Rose Gold (main brand color)
    primaryDark: '#C48B8B',    // Darker rose
    primaryLight: '#F5E1E1',   // Light blush
    primarySoft: '#FAF0F0',    // Very soft pink background

    // Accent colors
    accent: '#8B4D6B',         // Deep burgundy/plum
    accentLight: '#B8749A',    // Light burgundy
    gold: '#D4AF37',           // Champagne gold
    goldLight: '#F5E6C8',      // Light gold

    // Semantic colors
    success: '#4CAF50',
    successLight: '#E8F5E9',
    warning: '#FF9800',
    warningLight: '#FFF3E0',
    error: '#E53935',
    errorLight: '#FFEBEE',
    info: '#2196F3',
    infoLight: '#E3F2FD',

    // Campaign/Deal colors
    campaign: '#E91E63',       // Pink for campaign badges
    campaignLight: '#FCE4EC',
    discount: '#4CAF50',       // Green for savings

    // Neutrals
    white: '#FFFFFF',
    background: '#FDFBFB',     // Warm white
    surface: '#FFFFFF',
    surfaceSecondary: '#F8F5F5',
    border: '#E8E0E0',
    borderLight: '#F5F0F0',

    // Text
    text: '#2D2D2D',
    textSecondary: '#6B6B6B',
    textTertiary: '#9E9E9E',
    textInverse: '#FFFFFF',
    textOnPrimary: '#FFFFFF',

    // Dark mode (for future)
    dark: {
        background: '#1A1A1A',
        surface: '#2D2D2D',
        text: '#FFFFFF',
        textSecondary: '#B0B0B0',
    },
};

export const Spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
};

export const BorderRadius = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
};

export const FontSizes = {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
    xxl: 22,
    xxxl: 28,
    display: 36,
};

export const FontWeights = {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
};

export const Shadows = {
    sm: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    md: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 3,
    },
    lg: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
    },
};

// Campaign progress colors based on percentage
export function getCampaignProgressColor(progress: number): string {
    if (progress >= 80) return Colors.success;
    if (progress >= 50) return Colors.gold;
    if (progress >= 25) return Colors.warning;
    return Colors.primary;
}

// Discount badge color based on percentage
export function getDiscountColor(percent: number): string {
    if (percent >= 40) return Colors.error;
    if (percent >= 25) return Colors.campaign;
    return Colors.discount;
}
