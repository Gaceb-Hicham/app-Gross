// Bloom Mobile - Campaigns Screen
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSizes, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { CampaignProgressBar } from '@/components';
import { api } from '@/services/api';

interface Campaign {
    id: string;
    product_name: string;
    product_image: string;
    store_name: string;
    start_price: number;
    current_price: number;
    min_price: number;
    current_participants: number;
    min_participants: number;
    max_participants: number;
    end_date: string;
    tiers: Array<{ participantCount: number; price: number }>;
}

export default function CampaignsScreen() {
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [filter, setFilter] = useState<'active' | 'ending' | 'popular'>('active');

    const loadCampaigns = async () => {
        try {
            const res = await api.getCampaigns({ status: 'active', sortBy: filter === 'ending' ? 'endDate' : filter === 'popular' ? 'participants' : 'createdAt' });
            if (res.success) setCampaigns(res.data);
        } catch (e) { console.log('Error loading campaigns:', e); }
    };

    useEffect(() => { loadCampaigns(); }, [filter]);

    const onRefresh = async () => {
        setRefreshing(true);
        await loadCampaigns();
        setRefreshing(false);
    };

    const getTimeRemaining = (endDate: string) => {
        const end = new Date(endDate);
        const now = new Date();
        const diffMs = end.getTime() - now.getTime();
        const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        return days > 0 ? `${days}d ${hours}h left` : `${hours}h left`;
    };

    const renderCampaign = ({ item }: { item: Campaign }) => {
        const discount = Math.round((1 - item.current_price / item.start_price) * 100);

        return (
            <TouchableOpacity style={[styles.campaignCard, Shadows.md]} onPress={() => router.push(`/campaign/${item.id}`)}>
                {/* Image */}
                <View style={styles.imageContainer}>
                    <Image source={{ uri: item.product_image }} style={styles.productImage} />
                    <LinearGradient colors={['transparent', 'rgba(0,0,0,0.6)']} style={styles.imageGradient}>
                        <View style={styles.discountBadge}>
                            <Text style={styles.discountText}>-{discount}%</Text>
                        </View>
                        <Text style={styles.timeRemaining}>{getTimeRemaining(item.end_date)}</Text>
                    </LinearGradient>
                </View>

                {/* Content */}
                <View style={styles.cardContent}>
                    <Text style={styles.storeName}>{item.store_name}</Text>
                    <Text style={styles.productName} numberOfLines={2}>{item.product_name}</Text>

                    {/* Pricing */}
                    <View style={styles.priceRow}>
                        <Text style={styles.currentPrice}>${item.current_price.toFixed(2)}</Text>
                        <Text style={styles.originalPrice}>${item.start_price.toFixed(2)}</Text>
                        <View style={styles.savingsBadge}>
                            <Text style={styles.savingsText}>Save ${(item.start_price - item.current_price).toFixed(2)}</Text>
                        </View>
                    </View>

                    {/* Progress */}
                    <CampaignProgressBar
                        startPrice={item.start_price}
                        currentPrice={item.current_price}
                        minPrice={item.min_price}
                        currentParticipants={item.current_participants}
                        maxParticipants={item.max_participants}
                        tiers={item.tiers}
                        endDate={item.end_date}
                        compact
                    />

                    {/* Join Button */}
                    <TouchableOpacity style={styles.joinButton} onPress={() => router.push(`/campaign/${item.id}`)}>
                        <Ionicons name="people" size={18} color={Colors.white} />
                        <Text style={styles.joinButtonText}>Join {item.current_participants} buyers</Text>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            {/* Filter tabs */}
            <View style={styles.filterTabs}>
                {(['active', 'ending', 'popular'] as const).map((f) => (
                    <TouchableOpacity key={f} style={[styles.filterTab, filter === f && styles.filterTabActive]} onPress={() => setFilter(f)}>
                        <Ionicons
                            name={f === 'active' ? 'flash' : f === 'ending' ? 'time' : 'trending-up'}
                            size={16}
                            color={filter === f ? Colors.white : Colors.textSecondary}
                        />
                        <Text style={[styles.filterTabText, filter === f && styles.filterTabTextActive]}>
                            {f === 'active' ? 'Active' : f === 'ending' ? 'Ending Soon' : 'Popular'}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Campaign list */}
            <FlatList
                data={campaigns}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Ionicons name="flash-outline" size={64} color={Colors.textTertiary} />
                        <Text style={styles.emptyText}>No active campaigns</Text>
                        <Text style={styles.emptySubtext}>Check back soon for new group buying deals!</Text>
                    </View>
                }
                renderItem={renderCampaign}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    filterTabs: { flexDirection: 'row', padding: Spacing.md, gap: Spacing.sm },
    filterTab: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, backgroundColor: Colors.surfaceSecondary, gap: 6 },
    filterTabActive: { backgroundColor: Colors.campaign },
    filterTabText: { fontSize: FontSizes.sm, color: Colors.textSecondary },
    filterTabTextActive: { color: Colors.white, fontWeight: '600' },
    list: { padding: Spacing.md },
    campaignCard: { backgroundColor: Colors.white, borderRadius: BorderRadius.xl, marginBottom: Spacing.lg, overflow: 'hidden' },
    imageContainer: { position: 'relative', height: 180 },
    productImage: { width: '100%', height: '100%' },
    imageGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 80, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', padding: Spacing.md },
    discountBadge: { backgroundColor: Colors.error, paddingHorizontal: 10, paddingVertical: 4, borderRadius: BorderRadius.sm },
    discountText: { color: Colors.white, fontWeight: '700', fontSize: FontSizes.sm },
    timeRemaining: { color: Colors.white, fontWeight: '600', fontSize: FontSizes.sm },
    cardContent: { padding: Spacing.md },
    storeName: { fontSize: FontSizes.xs, color: Colors.textTertiary, marginBottom: 4 },
    productName: { fontSize: FontSizes.lg, fontWeight: '600', color: Colors.text, marginBottom: Spacing.sm, lineHeight: 22 },
    priceRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.sm },
    currentPrice: { fontSize: FontSizes.xxl, fontWeight: '700', color: Colors.campaign },
    originalPrice: { fontSize: FontSizes.md, color: Colors.textTertiary, textDecorationLine: 'line-through' },
    savingsBadge: { backgroundColor: Colors.successLight, paddingHorizontal: 8, paddingVertical: 4, borderRadius: BorderRadius.sm },
    savingsText: { fontSize: FontSizes.xs, color: Colors.success, fontWeight: '600' },
    joinButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.campaign, padding: Spacing.md, borderRadius: BorderRadius.lg, marginTop: Spacing.md, gap: 8 },
    joinButtonText: { color: Colors.white, fontWeight: '600', fontSize: FontSizes.md },
    emptyState: { alignItems: 'center', paddingTop: 80 },
    emptyText: { marginTop: Spacing.md, fontSize: FontSizes.lg, fontWeight: '600', color: Colors.text },
    emptySubtext: { marginTop: Spacing.xs, fontSize: FontSizes.md, color: Colors.textSecondary },
});
