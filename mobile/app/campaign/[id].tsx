// Bloom Mobile - Campaign Detail Screen
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Dimensions, ActivityIndicator } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSizes, Spacing, BorderRadius, Shadows, getCampaignProgressColor } from '@/constants/theme';
import { Button, CampaignProgressBar } from '@/components';
import { api } from '@/services/api';
import { useCartStore, useAuthStore, useUIStore } from '@/stores';

const { width } = Dimensions.get('window');

export default function CampaignDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const [campaign, setCampaign] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [selectedSize, setSelectedSize] = useState<string | null>(null);
    const [selectedColor, setSelectedColor] = useState<string | null>(null);
    const [quantity, setQuantity] = useState(1);
    const [joining, setJoining] = useState(false);

    const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
    const showToast = useUIStore((state) => state.showToast);
    const { addToCart } = useCartStore();

    useEffect(() => {
        loadCampaign();
    }, [id]);

    const loadCampaign = async () => {
        try {
            const res = await api.getCampaign(id!);
            if (res.success) {
                setCampaign(res.data);
                if (res.data.product?.sizes?.length) setSelectedSize(res.data.product.sizes[0]);
                if (res.data.product?.colors?.length) setSelectedColor(res.data.product.colors[0]);
            }
        } catch (e) { console.log('Error loading campaign:', e); }
        setLoading(false);
    };

    const handleJoin = async () => {
        if (!isLoggedIn) {
            router.push('/(auth)/login');
            return;
        }
        setJoining(true);
        try {
            await api.joinCampaign(id!, quantity, selectedSize || undefined, selectedColor || undefined);
            showToast('Successfully joined! Added to cart.', 'success');
            loadCampaign();
        } catch (e: any) {
            showToast(e.message || 'Failed to join campaign', 'error');
        }
        setJoining(false);
    };

    const handleLeave = async () => {
        setJoining(true);
        try {
            await api.leaveCampaign(id!);
            showToast('Left campaign', 'info');
            loadCampaign();
        } catch (e: any) {
            showToast(e.message || 'Failed to leave', 'error');
        }
        setJoining(false);
    };

    if (loading) {
        return <View style={styles.loadingContainer}><ActivityIndicator size="large" color={Colors.campaign} /></View>;
    }

    if (!campaign) {
        return <View style={styles.loadingContainer}><Text>Campaign not found</Text></View>;
    }

    const discount = Math.round((1 - campaign.current_price / campaign.start_price) * 100);
    const potentialDiscount = Math.round((1 - campaign.min_price / campaign.start_price) * 100);

    // Find next tier
    const nextTier = campaign.tiers.find((t: any) => t.participantCount > campaign.current_participants);
    const participantsToNextTier = nextTier ? nextTier.participantCount - campaign.current_participants : 0;

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
                {/* Hero image with gradient */}
                <View style={styles.heroContainer}>
                    <Image source={{ uri: campaign.product?.images?.[0] }} style={styles.heroImage} />
                    <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)']} style={styles.heroGradient}>
                        <View style={styles.discountBadge}>
                            <Text style={styles.discountText}>-{discount}%</Text>
                            <Text style={styles.discountLabel}>Current</Text>
                        </View>
                        <View style={styles.potentialBadge}>
                            <Text style={styles.potentialText}>Up to -{potentialDiscount}%</Text>
                        </View>
                    </LinearGradient>
                </View>

                <View style={styles.content}>
                    {/* Store info */}
                    <TouchableOpacity style={styles.storeRow} onPress={() => router.push(`/store/${campaign.store_id}`)}>
                        <Ionicons name="storefront" size={18} color={Colors.primary} />
                        <Text style={styles.storeName}>{campaign.store_name}</Text>
                        <Ionicons name="chevron-forward" size={16} color={Colors.textTertiary} />
                    </TouchableOpacity>

                    <Text style={styles.productName}>{campaign.product_name}</Text>

                    {/* Current price and savings */}
                    <View style={styles.priceSection}>
                        <View style={styles.priceRow}>
                            <Text style={styles.currentPrice}>${campaign.current_price.toFixed(2)}</Text>
                            <Text style={styles.originalPrice}>${campaign.start_price.toFixed(2)}</Text>
                        </View>
                        <View style={styles.savingsRow}>
                            <Ionicons name="trending-down" size={16} color={Colors.success} />
                            <Text style={styles.savingsText}>You save ${(campaign.start_price - campaign.current_price).toFixed(2)} now</Text>
                        </View>
                        {nextTier && (
                            <View style={styles.nextTierRow}>
                                <Ionicons name="people" size={16} color={Colors.campaign} />
                                <Text style={styles.nextTierText}>{participantsToNextTier} more buyers for ${nextTier.price.toFixed(2)}</Text>
                            </View>
                        )}
                    </View>

                    {/* Campaign Progress */}
                    <View style={styles.progressSection}>
                        <Text style={styles.sectionTitle}>Group Buying Progress</Text>
                        <CampaignProgressBar
                            startPrice={campaign.start_price}
                            currentPrice={campaign.current_price}
                            minPrice={campaign.min_price}
                            currentParticipants={campaign.current_participants}
                            maxParticipants={campaign.max_participants}
                            tiers={campaign.tiers}
                            endDate={campaign.end_date}
                        />
                    </View>

                    {/* Price tiers explanation */}
                    <View style={styles.tierSection}>
                        <Text style={styles.sectionTitle}>Price Tiers</Text>
                        <Text style={styles.tierExplain}>The more people join, the lower the price!</Text>
                        {campaign.tiers.map((tier: any, index: number) => {
                            const isReached = campaign.current_participants >= tier.participantCount;
                            const isNext = nextTier && tier.participantCount === nextTier.participantCount;
                            return (
                                <View key={index} style={[styles.tierItem, isReached && styles.tierItemReached, isNext && styles.tierItemNext]}>
                                    <View style={styles.tierLeft}>
                                        <Ionicons name={isReached ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={isReached ? Colors.success : isNext ? Colors.campaign : Colors.textTertiary} />
                                        <Text style={[styles.tierCount, isReached && styles.tierCountReached]}>{tier.participantCount}+ buyers</Text>
                                    </View>
                                    <View style={styles.tierRight}>
                                        <Text style={[styles.tierPrice, isReached && styles.tierPriceReached]}>${tier.price.toFixed(2)}</Text>
                                        <Text style={styles.tierSavings}>Save ${(campaign.start_price - tier.price).toFixed(2)}</Text>
                                    </View>
                                </View>
                            );
                        })}
                    </View>

                    {/* Size selector */}
                    {campaign.product?.sizes?.length > 0 && (
                        <View style={styles.optionSection}>
                            <Text style={styles.optionLabel}>Select Size</Text>
                            <View style={styles.optionRow}>
                                {campaign.product.sizes.map((size: string) => (
                                    <TouchableOpacity key={size} style={[styles.optionBtn, selectedSize === size && styles.optionBtnActive]} onPress={() => setSelectedSize(size)}>
                                        <Text style={[styles.optionBtnText, selectedSize === size && styles.optionBtnTextActive]}>{size}</Text>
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
                        </View>
                    </View>

                    {/* How it works */}
                    <View style={styles.howItWorks}>
                        <Text style={styles.sectionTitle}>How Group Buying Works</Text>
                        <View style={styles.stepItem}>
                            <View style={styles.stepNumber}><Text style={styles.stepNumberText}>1</Text></View>
                            <Text style={styles.stepText}>Join the campaign before it ends</Text>
                        </View>
                        <View style={styles.stepItem}>
                            <View style={styles.stepNumber}><Text style={styles.stepNumberText}>2</Text></View>
                            <Text style={styles.stepText}>Invite friends to get a lower price</Text>
                        </View>
                        <View style={styles.stepItem}>
                            <View style={styles.stepNumber}><Text style={styles.stepNumberText}>3</Text></View>
                            <Text style={styles.stepText}>When campaign ends, you pay the final price</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>

            {/* Bottom action */}
            <View style={[styles.bottomBar, Shadows.lg]}>
                <View style={styles.bottomPriceCol}>
                    <Text style={styles.bottomPriceLabel}>Your Total</Text>
                    <Text style={styles.bottomPrice}>${(campaign.current_price * quantity).toFixed(2)}</Text>
                </View>
                {campaign.hasJoined ? (
                    <View style={styles.joinedActions}>
                        <View style={styles.joinedBadge}>
                            <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
                            <Text style={styles.joinedText}>Joined</Text>
                        </View>
                        <TouchableOpacity onPress={handleLeave} disabled={joining}>
                            <Text style={styles.leaveText}>Leave</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <Button title={`Join with ${campaign.current_participants} buyers`} onPress={handleJoin} loading={joining} style={styles.joinBtn} />
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    heroContainer: { position: 'relative', height: 280 },
    heroImage: { width: '100%', height: '100%', backgroundColor: Colors.surfaceSecondary },
    heroGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 100, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', padding: Spacing.md },
    discountBadge: { backgroundColor: Colors.campaign, padding: Spacing.sm, borderRadius: BorderRadius.md, alignItems: 'center' },
    discountText: { fontSize: FontSizes.xxl, fontWeight: '700', color: Colors.white },
    discountLabel: { fontSize: FontSizes.xs, color: Colors.white, opacity: 0.9 },
    potentialBadge: { backgroundColor: 'rgba(255,255,255,0.9)', paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.full },
    potentialText: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.success },
    content: { padding: Spacing.md },
    storeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm, gap: 6 },
    storeName: { flex: 1, fontSize: FontSizes.sm, color: Colors.textSecondary },
    productName: { fontSize: FontSizes.xxl, fontWeight: '700', color: Colors.text, lineHeight: 28, marginBottom: Spacing.md },
    priceSection: { backgroundColor: Colors.primarySoft, padding: Spacing.md, borderRadius: BorderRadius.lg, marginBottom: Spacing.lg },
    priceRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    currentPrice: { fontSize: 32, fontWeight: '700', color: Colors.campaign },
    originalPrice: { fontSize: FontSizes.lg, color: Colors.textTertiary, textDecorationLine: 'line-through' },
    savingsRow: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.xs, gap: 6 },
    savingsText: { fontSize: FontSizes.sm, color: Colors.success, fontWeight: '500' },
    nextTierRow: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.xs, gap: 6 },
    nextTierText: { fontSize: FontSizes.sm, color: Colors.campaign, fontWeight: '500' },
    progressSection: { marginBottom: Spacing.lg },
    sectionTitle: { fontSize: FontSizes.lg, fontWeight: '600', color: Colors.text, marginBottom: Spacing.sm },
    tierSection: { marginBottom: Spacing.lg },
    tierExplain: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginBottom: Spacing.sm },
    tierItem: { flexDirection: 'row', justifyContent: 'space-between', padding: Spacing.md, backgroundColor: Colors.white, borderRadius: BorderRadius.md, marginBottom: Spacing.xs, borderWidth: 1, borderColor: Colors.border },
    tierItemReached: { borderColor: Colors.success, backgroundColor: Colors.successLight },
    tierItemNext: { borderColor: Colors.campaign, borderWidth: 2 },
    tierLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    tierCount: { fontSize: FontSizes.md, color: Colors.textSecondary },
    tierCountReached: { color: Colors.success, fontWeight: '600' },
    tierRight: { alignItems: 'flex-end' },
    tierPrice: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text },
    tierPriceReached: { color: Colors.success },
    tierSavings: { fontSize: FontSizes.xs, color: Colors.textTertiary },
    optionSection: { marginBottom: Spacing.md },
    optionLabel: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.text, marginBottom: Spacing.sm },
    optionRow: { flexDirection: 'row', gap: 8 },
    optionBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.white },
    optionBtnActive: { borderColor: Colors.campaign, backgroundColor: Colors.campaignLight },
    optionBtnText: { fontSize: FontSizes.sm, color: Colors.text },
    optionBtnTextActive: { color: Colors.campaign, fontWeight: '600' },
    quantityRow: { flexDirection: 'row', alignItems: 'center' },
    qtyBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.surfaceSecondary, alignItems: 'center', justifyContent: 'center' },
    qtyText: { fontSize: FontSizes.lg, fontWeight: '600', marginHorizontal: Spacing.md },
    howItWorks: { paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.border },
    stepItem: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm, gap: 12 },
    stepNumber: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
    stepNumberText: { fontSize: FontSizes.sm, fontWeight: '700', color: Colors.primary },
    stepText: { fontSize: FontSizes.md, color: Colors.textSecondary, flex: 1 },
    bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, padding: Spacing.md, paddingBottom: 30 },
    bottomPriceCol: { marginRight: Spacing.md },
    bottomPriceLabel: { fontSize: FontSizes.xs, color: Colors.textTertiary },
    bottomPrice: { fontSize: FontSizes.xxl, fontWeight: '700', color: Colors.text },
    joinBtn: { flex: 1, backgroundColor: Colors.campaign },
    joinedActions: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    joinedBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    joinedText: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.success },
    leaveText: { fontSize: FontSizes.sm, color: Colors.error },
});
