// Bloom Mobile - Product Detail Screen
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Dimensions, ActivityIndicator } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSizes, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { Button, CampaignProgressBar } from '@/components';
import { api } from '@/services/api';
import { useCartStore, useAuthStore, useUIStore } from '@/stores';

const { width } = Dimensions.get('window');

interface Product {
    id: string;
    name: string;
    description: string;
    images: string[];
    base_price: number;
    rating: number;
    review_count: number;
    sizes?: string[];
    colors?: string[];
    stock: number;
    store: { id: string; name: string; logo?: string; rating: number };
    campaign?: {
        id: string;
        start_price: number;
        current_price: number;
        min_price: number;
        current_participants: number;
        min_participants: number;
        max_participants: number;
        end_date: string;
        tiers: Array<{ participantCount: number; price: number }>;
        hasJoined: boolean;
    };
}

export default function ProductDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState(0);
    const [selectedSize, setSelectedSize] = useState<string | null>(null);
    const [selectedColor, setSelectedColor] = useState<string | null>(null);
    const [quantity, setQuantity] = useState(1);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [addingToCart, setAddingToCart] = useState(false);

    const { addToCart } = useCartStore();
    const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
    const showToast = useUIStore((state) => state.showToast);

    useEffect(() => {
        loadProduct();
        checkWishlist();
    }, [id]);

    const loadProduct = async () => {
        try {
            const res = await api.getProduct(id!);
            if (res.success) {
                setProduct(res.data);
                if (res.data.sizes?.length) setSelectedSize(res.data.sizes[0]);
                if (res.data.colors?.length) setSelectedColor(res.data.colors[0]);
            }
        } catch (e) { console.log('Error loading product:', e); }
        setLoading(false);
    };

    const checkWishlist = async () => {
        if (!isLoggedIn) return;
        try {
            const res = await api.getWishlist();
            if (res.success) {
                setIsWishlisted(res.data.some((w: any) => w.productId === id));
            }
        } catch { }
    };

    const toggleWishlist = async () => {
        if (!isLoggedIn) {
            router.push('/(auth)/login');
            return;
        }
        try {
            if (isWishlisted) {
                await api.removeFromWishlist(id!);
                setIsWishlisted(false);
                showToast('Removed from wishlist', 'success');
            } else {
                await api.addToWishlist(id!);
                setIsWishlisted(true);
                showToast('Added to wishlist', 'success');
            }
        } catch { }
    };

    const handleAddToCart = async () => {
        if (!isLoggedIn) {
            router.push('/(auth)/login');
            return;
        }
        setAddingToCart(true);
        const success = await addToCart(id!, quantity, product?.campaign?.id, selectedSize || undefined, selectedColor || undefined);
        setAddingToCart(false);
        if (success) {
            showToast('Added to cart!', 'success');
        } else {
            showToast('Failed to add to cart', 'error');
        }
    };

    const handleJoinCampaign = async () => {
        if (!isLoggedIn) {
            router.push('/(auth)/login');
            return;
        }
        try {
            await api.joinCampaign(product!.campaign!.id, quantity, selectedSize || undefined, selectedColor || undefined);
            showToast('Joined campaign! Added to cart.', 'success');
            loadProduct();
        } catch (e: any) {
            showToast(e.message || 'Failed to join', 'error');
        }
    };

    if (loading) {
        return <View style={styles.loadingContainer}><ActivityIndicator size="large" color={Colors.primary} /></View>;
    }

    if (!product) {
        return <View style={styles.loadingContainer}><Text>Product not found</Text></View>;
    }

    const currentPrice = product.campaign ? product.campaign.current_price : product.base_price;
    const discountPercent = product.campaign ? Math.round((1 - currentPrice / product.base_price) * 100) : 0;

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
                {/* Image Gallery */}
                <View style={styles.imageContainer}>
                    <Image source={{ uri: product.images[selectedImage] }} style={styles.mainImage} resizeMode="cover" />

                    {/* Wishlist button */}
                    <TouchableOpacity style={styles.wishlistBtn} onPress={toggleWishlist}>
                        <Ionicons name={isWishlisted ? 'heart' : 'heart-outline'} size={24} color={isWishlisted ? Colors.campaign : Colors.text} />
                    </TouchableOpacity>

                    {/* Discount badge */}
                    {discountPercent > 0 && (
                        <View style={styles.discountBadge}>
                            <Text style={styles.discountText}>-{discountPercent}%</Text>
                        </View>
                    )}

                    {/* Image thumbnails */}
                    {product.images.length > 1 && (
                        <View style={styles.thumbnailRow}>
                            {product.images.map((img, index) => (
                                <TouchableOpacity key={index} onPress={() => setSelectedImage(index)} style={[styles.thumbnail, selectedImage === index && styles.thumbnailActive]}>
                                    <Image source={{ uri: img }} style={styles.thumbnailImage} />
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
                </View>

                {/* Product Info */}
                <View style={styles.content}>
                    {/* Store info */}
                    <TouchableOpacity style={styles.storeRow} onPress={() => router.push(`/store/${product.store.id}`)}>
                        <View style={styles.storeLogo}>
                            {product.store.logo ? <Image source={{ uri: product.store.logo }} style={styles.storeLogoImage} /> : <Ionicons name="storefront" size={20} color={Colors.primary} />}
                        </View>
                        <Text style={styles.storeName}>{product.store.name}</Text>
                        <Ionicons name="chevron-forward" size={16} color={Colors.textTertiary} />
                    </TouchableOpacity>

                    <Text style={styles.productName}>{product.name}</Text>

                    {/* Rating */}
                    <View style={styles.ratingRow}>
                        <Ionicons name="star" size={16} color={Colors.gold} />
                        <Text style={styles.ratingText}>{product.rating.toFixed(1)}</Text>
                        <Text style={styles.reviewCount}>({product.review_count} reviews)</Text>
                    </View>

                    {/* Price */}
                    <View style={styles.priceRow}>
                        <Text style={[styles.price, product.campaign && styles.campaignPrice]}>${currentPrice.toFixed(2)}</Text>
                        {product.campaign && <Text style={styles.originalPrice}>${product.base_price.toFixed(2)}</Text>}
                        {product.campaign && (
                            <View style={styles.savingsBadge}>
                                <Text style={styles.savingsText}>Save ${(product.base_price - currentPrice).toFixed(2)}</Text>
                            </View>
                        )}
                    </View>

                    {/* Campaign Progress */}
                    {product.campaign && (
                        <View style={styles.campaignSection}>
                            <View style={styles.campaignHeader}>
                                <Ionicons name="flash" size={18} color={Colors.campaign} />
                                <Text style={styles.campaignTitle}>Group Buying Campaign</Text>
                            </View>
                            <CampaignProgressBar
                                startPrice={product.campaign.start_price}
                                currentPrice={product.campaign.current_price}
                                minPrice={product.campaign.min_price}
                                currentParticipants={product.campaign.current_participants}
                                maxParticipants={product.campaign.max_participants}
                                tiers={product.campaign.tiers}
                                endDate={product.campaign.end_date}
                            />
                        </View>
                    )}

                    {/* Size selector */}
                    {product.sizes && product.sizes.length > 0 && (
                        <View style={styles.optionSection}>
                            <Text style={styles.optionLabel}>Size</Text>
                            <View style={styles.optionRow}>
                                {product.sizes.map((size) => (
                                    <TouchableOpacity key={size} style={[styles.optionBtn, selectedSize === size && styles.optionBtnActive]} onPress={() => setSelectedSize(size)}>
                                        <Text style={[styles.optionBtnText, selectedSize === size && styles.optionBtnTextActive]}>{size}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    )}

                    {/* Color selector */}
                    {product.colors && product.colors.length > 0 && (
                        <View style={styles.optionSection}>
                            <Text style={styles.optionLabel}>Color</Text>
                            <View style={styles.optionRow}>
                                {product.colors.map((color) => (
                                    <TouchableOpacity key={color} style={[styles.optionBtn, selectedColor === color && styles.optionBtnActive]} onPress={() => setSelectedColor(color)}>
                                        <Text style={[styles.optionBtnText, selectedColor === color && styles.optionBtnTextActive]}>{color}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    )}

                    {/* Quantity */}
                    <View style={styles.optionSection}>
                        <Text style={styles.optionLabel}>Quantity</Text>
                        <View style={styles.quantityRow}>
                            <TouchableOpacity style={styles.qtyBtn} onPress={() => quantity > 1 && setQuantity(q => q - 1)}>
                                <Ionicons name="remove" size={20} color={Colors.text} />
                            </TouchableOpacity>
                            <Text style={styles.qtyText}>{quantity}</Text>
                            <TouchableOpacity style={styles.qtyBtn} onPress={() => setQuantity(q => q + 1)}>
                                <Ionicons name="add" size={20} color={Colors.text} />
                            </TouchableOpacity>
                            <Text style={styles.stockText}>{product.stock} available</Text>
                        </View>
                    </View>

                    {/* Description */}
                    <View style={styles.descSection}>
                        <Text style={styles.descTitle}>Description</Text>
                        <Text style={styles.description}>{product.description}</Text>
                    </View>
                </View>
            </ScrollView>

            {/* Bottom action bar */}
            <View style={[styles.bottomBar, Shadows.lg]}>
                <View style={styles.bottomPriceCol}>
                    <Text style={styles.bottomPriceLabel}>Total</Text>
                    <Text style={styles.bottomPrice}>${(currentPrice * quantity).toFixed(2)}</Text>
                </View>
                {product.campaign ? (
                    <Button title={product.campaign.hasJoined ? "Already Joined" : "Join Campaign"} onPress={handleJoinCampaign} disabled={product.campaign.hasJoined} loading={addingToCart} style={styles.bottomBtn} />
                ) : (
                    <Button title="Add to Cart" onPress={handleAddToCart} loading={addingToCart} style={styles.bottomBtn} />
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    imageContainer: { position: 'relative' },
    mainImage: { width, height: width, backgroundColor: Colors.surfaceSecondary },
    wishlistBtn: { position: 'absolute', top: 16, right: 16, width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', ...Shadows.md },
    discountBadge: { position: 'absolute', top: 16, left: 16, backgroundColor: Colors.error, paddingHorizontal: 12, paddingVertical: 6, borderRadius: BorderRadius.md },
    discountText: { color: Colors.white, fontWeight: '700', fontSize: FontSizes.sm },
    thumbnailRow: { position: 'absolute', bottom: 16, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 8 },
    thumbnail: { width: 50, height: 50, borderRadius: 8, borderWidth: 2, borderColor: 'transparent', overflow: 'hidden' },
    thumbnailActive: { borderColor: Colors.primary },
    thumbnailImage: { width: '100%', height: '100%' },
    content: { padding: Spacing.md },
    storeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
    storeLogo: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
    storeLogoImage: { width: 32, height: 32, borderRadius: 16 },
    storeName: { flex: 1, fontSize: FontSizes.sm, color: Colors.textSecondary },
    productName: { fontSize: FontSizes.xxl, fontWeight: '700', color: Colors.text, marginBottom: Spacing.sm, lineHeight: 28 },
    ratingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
    ratingText: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.text, marginLeft: 4 },
    reviewCount: { fontSize: FontSizes.sm, color: Colors.textTertiary, marginLeft: 4 },
    priceRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: Spacing.md },
    price: { fontSize: FontSizes.xxxl, fontWeight: '700', color: Colors.text },
    campaignPrice: { color: Colors.campaign },
    originalPrice: { fontSize: FontSizes.lg, color: Colors.textTertiary, textDecorationLine: 'line-through' },
    savingsBadge: { backgroundColor: Colors.successLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: BorderRadius.sm },
    savingsText: { fontSize: FontSizes.sm, color: Colors.success, fontWeight: '600' },
    campaignSection: { marginBottom: Spacing.lg },
    campaignHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm, gap: 6 },
    campaignTitle: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.campaign },
    optionSection: { marginBottom: Spacing.md },
    optionLabel: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.text, marginBottom: Spacing.sm },
    optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    optionBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.white },
    optionBtnActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
    optionBtnText: { fontSize: FontSizes.sm, color: Colors.text },
    optionBtnTextActive: { color: Colors.primary, fontWeight: '600' },
    quantityRow: { flexDirection: 'row', alignItems: 'center' },
    qtyBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.surfaceSecondary, alignItems: 'center', justifyContent: 'center' },
    qtyText: { fontSize: FontSizes.lg, fontWeight: '600', marginHorizontal: Spacing.md },
    stockText: { fontSize: FontSizes.sm, color: Colors.textTertiary, marginLeft: Spacing.md },
    descSection: { marginTop: Spacing.md, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.border },
    descTitle: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.text, marginBottom: Spacing.sm },
    description: { fontSize: FontSizes.md, color: Colors.textSecondary, lineHeight: 22 },
    bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, padding: Spacing.md, paddingBottom: 30 },
    bottomPriceCol: { marginRight: Spacing.md },
    bottomPriceLabel: { fontSize: FontSizes.xs, color: Colors.textTertiary },
    bottomPrice: { fontSize: FontSizes.xxl, fontWeight: '700', color: Colors.text },
    bottomBtn: { flex: 1 },
});
