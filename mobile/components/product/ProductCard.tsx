// Bloom Mobile - Product Card Component
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, BorderRadius, FontSizes, Spacing, Shadows } from '@/constants/theme';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

interface ProductCardProps {
    id: string;
    name: string;
    image: string;
    basePrice: number;
    rating?: number;
    storeName?: string;
    campaign?: {
        currentPrice: number;
        currentParticipants: number;
        endDate: string;
    };
    isInWishlist?: boolean;
    onWishlistPress?: () => void;
    compact?: boolean;
}

export function ProductCard({
    id,
    name,
    image,
    basePrice,
    rating,
    storeName,
    campaign,
    isInWishlist,
    onWishlistPress,
    compact = false,
}: ProductCardProps) {
    const discountPercent = campaign ? Math.round((1 - campaign.currentPrice / basePrice) * 100) : 0;

    const handlePress = () => {
        router.push(`/product/${id}`);
    };

    return (
        <TouchableOpacity
            style={[styles.container, compact && styles.compact, Shadows.sm]}
            onPress={handlePress}
            activeOpacity={0.9}
        >
            {/* Image */}
            <View style={styles.imageContainer}>
                <Image source={{ uri: image }} style={styles.image} resizeMode="cover" />

                {/* Wishlist button */}
                {onWishlistPress && (
                    <TouchableOpacity style={styles.wishlistBtn} onPress={onWishlistPress}>
                        <Ionicons name={isInWishlist ? 'heart' : 'heart-outline'} size={20} color={isInWishlist ? Colors.campaign : Colors.textSecondary} />
                    </TouchableOpacity>
                )}

                {/* Discount badge */}
                {discountPercent > 0 && (
                    <View style={styles.discountBadge}>
                        <Text style={styles.discountText}>-{discountPercent}%</Text>
                    </View>
                )}

                {/* Campaign badge */}
                {campaign && (
                    <View style={styles.campaignBadge}>
                        <Ionicons name="people" size={12} color={Colors.white} />
                        <Text style={styles.campaignText}>{campaign.currentParticipants}</Text>
                    </View>
                )}
            </View>

            {/* Content */}
            <View style={styles.content}>
                {storeName && <Text style={styles.storeName} numberOfLines={1}>{storeName}</Text>}
                <Text style={styles.name} numberOfLines={2}>{name}</Text>

                <View style={styles.priceRow}>
                    {campaign ? (
                        <>
                            <Text style={styles.campaignPrice}>${campaign.currentPrice.toFixed(2)}</Text>
                            <Text style={styles.originalPrice}>${basePrice.toFixed(2)}</Text>
                        </>
                    ) : (
                        <Text style={styles.price}>${basePrice.toFixed(2)}</Text>
                    )}
                </View>

                {rating !== undefined && rating > 0 && (
                    <View style={styles.ratingRow}>
                        <Ionicons name="star" size={12} color={Colors.gold} />
                        <Text style={styles.rating}>{rating.toFixed(1)}</Text>
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        width: CARD_WIDTH,
        backgroundColor: Colors.white,
        borderRadius: BorderRadius.lg,
        overflow: 'hidden',
        marginBottom: Spacing.md,
    },
    compact: { width: 150 },
    imageContainer: { position: 'relative', aspectRatio: 1 },
    image: { width: '100%', height: '100%', backgroundColor: Colors.surfaceSecondary },
    wishlistBtn: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.9)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    discountBadge: {
        position: 'absolute',
        top: 8,
        left: 8,
        backgroundColor: Colors.error,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: BorderRadius.sm,
    },
    discountText: { color: Colors.white, fontSize: 10, fontWeight: '700' },
    campaignBadge: {
        position: 'absolute',
        bottom: 8,
        left: 8,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.campaign,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: BorderRadius.full,
    },
    campaignText: { color: Colors.white, fontSize: 10, fontWeight: '600', marginLeft: 4 },
    content: { padding: Spacing.sm },
    storeName: { fontSize: FontSizes.xs, color: Colors.textTertiary, marginBottom: 2 },
    name: { fontSize: FontSizes.sm, fontWeight: '500', color: Colors.text, marginBottom: Spacing.xs, lineHeight: 18 },
    priceRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    price: { fontSize: FontSizes.md, fontWeight: '700', color: Colors.text },
    campaignPrice: { fontSize: FontSizes.md, fontWeight: '700', color: Colors.campaign },
    originalPrice: { fontSize: FontSizes.sm, color: Colors.textTertiary, textDecorationLine: 'line-through' },
    ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.xs },
    rating: { fontSize: FontSizes.xs, color: Colors.textSecondary, marginLeft: 4 },
});
