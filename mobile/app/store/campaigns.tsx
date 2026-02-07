// Bloom Mobile - Store Campaigns Management
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, BorderRadius, Shadows, getCampaignProgressColor } from '@/constants/theme';
import { useUIStore } from '@/stores';

export default function StoreCampaignsScreen() {
    const [campaigns, setCampaigns] = useState<any[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const showToast = useUIStore((s) => s.showToast);

    const loadCampaigns = async () => {
        try {
            setCampaigns([
                { id: '1', productName: 'Floral Summer Dress', startPrice: 89.99, currentPrice: 69.99, minPrice: 49.99, participants: 45, maxParticipants: 100, status: 'active', endsIn: '2 days' },
                { id: '2', productName: 'Leather Tote Bag', startPrice: 149.99, currentPrice: 129.99, minPrice: 99.99, participants: 23, maxParticipants: 50, status: 'active', endsIn: '5 days' },
                { id: '3', productName: 'Pearl Earrings Set', startPrice: 45.00, currentPrice: 35.00, minPrice: 25.00, participants: 80, maxParticipants: 80, status: 'completed', endsIn: 'Ended' },
                { id: '4', productName: 'Silk Scarf Collection', startPrice: 65.00, currentPrice: 65.00, minPrice: 45.00, participants: 5, maxParticipants: 30, status: 'active', endsIn: '7 days' },
            ]);
        } catch (e) { console.log('Error loading campaigns:', e); }
    };

    useEffect(() => { loadCampaigns(); }, []);

    const onRefresh = async () => {
        setRefreshing(true);
        await loadCampaigns();
        setRefreshing(false);
    };

    const handleEndCampaign = (id: string, name: string) => {
        Alert.alert('End Campaign', `Are you sure you want to end the campaign for "${name}"?`, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'End', style: 'destructive', onPress: async () => {
                    setCampaigns(campaigns.map(c => c.id === id ? { ...c, status: 'completed', endsIn: 'Ended' } : c));
                    showToast('Campaign ended', 'success');
                }
            }
        ]);
    };

    const renderCampaign = ({ item }: { item: any }) => {
        const progress = item.participants / item.maxParticipants;
        const discount = Math.round((1 - item.currentPrice / item.startPrice) * 100);
        const isActive = item.status === 'active';

        return (
            <View style={[styles.campaignCard, Shadows.sm, !isActive && styles.campaignCardInactive]}>
                <View style={styles.campaignHeader}>
                    <View style={styles.campaignInfo}>
                        <Text style={styles.campaignName} numberOfLines={1}>{item.productName}</Text>
                        <Text style={styles.campaignEnds}>{isActive ? `Ends in ${item.endsIn}` : 'Campaign ended'}</Text>
                    </View>
                    {isActive ? (
                        <View style={styles.discountBadge}>
                            <Text style={styles.discountText}>-{discount}%</Text>
                        </View>
                    ) : (
                        <View style={[styles.discountBadge, { backgroundColor: Colors.successLight }]}>
                            <Ionicons name="checkmark" size={16} color={Colors.success} />
                        </View>
                    )}
                </View>

                {/* Progress bar */}
                <View style={styles.progressSection}>
                    <View style={styles.progressBar}>
                        <View style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: getCampaignProgressColor(progress) }]} />
                    </View>
                    <View style={styles.progressMeta}>
                        <Text style={styles.participantsText}>{item.participants}/{item.maxParticipants} participants</Text>
                        <Text style={styles.priceText}>${item.currentPrice.toFixed(2)}</Text>
                    </View>
                </View>

                {/* Price tiers */}
                <View style={styles.priceRow}>
                    <View style={styles.priceItem}>
                        <Text style={styles.priceLabel}>Start</Text>
                        <Text style={styles.priceValue}>${item.startPrice.toFixed(2)}</Text>
                    </View>
                    <Ionicons name="arrow-forward" size={16} color={Colors.textTertiary} />
                    <View style={styles.priceItem}>
                        <Text style={styles.priceLabel}>Current</Text>
                        <Text style={[styles.priceValue, { color: Colors.campaign }]}>${item.currentPrice.toFixed(2)}</Text>
                    </View>
                    <Ionicons name="arrow-forward" size={16} color={Colors.textTertiary} />
                    <View style={styles.priceItem}>
                        <Text style={styles.priceLabel}>Min</Text>
                        <Text style={[styles.priceValue, { color: Colors.success }]}>${item.minPrice.toFixed(2)}</Text>
                    </View>
                </View>

                {/* Actions */}
                {isActive && (
                    <View style={styles.actionsRow}>
                        <TouchableOpacity style={styles.actionBtn} onPress={() => router.push(`/store/campaigns/${item.id}`)}>
                            <Ionicons name="eye-outline" size={18} color={Colors.primary} />
                            <Text style={styles.actionBtnText}>View</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.actionBtn, styles.actionBtnDanger]} onPress={() => handleEndCampaign(item.id, item.productName)}>
                            <Ionicons name="stop-circle-outline" size={18} color={Colors.error} />
                            <Text style={[styles.actionBtnText, { color: Colors.error }]}>End</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Summary */}
            <View style={styles.summary}>
                <View style={styles.summaryItem}>
                    <Ionicons name="flash" size={20} color={Colors.campaign} />
                    <Text style={styles.summaryValue}>{campaigns.filter(c => c.status === 'active').length}</Text>
                    <Text style={styles.summaryLabel}>Active</Text>
                </View>
                <View style={styles.summaryItem}>
                    <Ionicons name="people" size={20} color={Colors.primary} />
                    <Text style={styles.summaryValue}>{campaigns.reduce((sum, c) => sum + c.participants, 0)}</Text>
                    <Text style={styles.summaryLabel}>Total Participants</Text>
                </View>
            </View>

            <FlatList
                data={campaigns}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
                renderItem={renderCampaign}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Ionicons name="flash-outline" size={64} color={Colors.textTertiary} />
                        <Text style={styles.emptyTitle}>No campaigns yet</Text>
                        <Text style={styles.emptySubtitle}>Create a campaign to boost your sales</Text>
                    </View>
                }
            />

            <TouchableOpacity style={[styles.fab, Shadows.lg]} onPress={() => router.push('/store/campaigns/new')}>
                <Ionicons name="add" size={28} color={Colors.white} />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    summary: { flexDirection: 'row', backgroundColor: Colors.white, padding: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border },
    summaryItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
    summaryValue: { fontSize: FontSizes.xl, fontWeight: '700', color: Colors.text },
    summaryLabel: { fontSize: FontSizes.xs, color: Colors.textSecondary },
    list: { padding: Spacing.md },
    campaignCard: { backgroundColor: Colors.white, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.md },
    campaignCardInactive: { opacity: 0.7 },
    campaignHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    campaignInfo: { flex: 1, marginRight: Spacing.sm },
    campaignName: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.text },
    campaignEnds: { fontSize: FontSizes.xs, color: Colors.textTertiary, marginTop: 2 },
    discountBadge: { backgroundColor: Colors.campaignLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: BorderRadius.full },
    discountText: { fontSize: FontSizes.sm, fontWeight: '700', color: Colors.campaign },
    progressSection: { marginTop: Spacing.md },
    progressBar: { height: 8, backgroundColor: Colors.surfaceSecondary, borderRadius: 4, overflow: 'hidden' },
    progressFill: { height: '100%', borderRadius: 4 },
    progressMeta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
    participantsText: { fontSize: FontSizes.sm, color: Colors.textSecondary },
    priceText: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.campaign },
    priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: Spacing.md, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.border },
    priceItem: { alignItems: 'center' },
    priceLabel: { fontSize: FontSizes.xs, color: Colors.textTertiary },
    priceValue: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.text, marginTop: 2 },
    actionsRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md },
    actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: Colors.primaryLight },
    actionBtnDanger: { backgroundColor: Colors.errorLight },
    actionBtnText: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.primary },
    emptyState: { alignItems: 'center', paddingTop: 100 },
    emptyTitle: { fontSize: FontSizes.lg, fontWeight: '600', color: Colors.text, marginTop: Spacing.md },
    emptySubtitle: { fontSize: FontSizes.md, color: Colors.textSecondary, marginTop: Spacing.xs },
    fab: { position: 'absolute', bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.campaign, alignItems: 'center', justifyContent: 'center' },
});
