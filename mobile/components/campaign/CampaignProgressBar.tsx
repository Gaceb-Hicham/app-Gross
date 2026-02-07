// Bloom Mobile - Campaign Progress Bar Component
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius, FontSizes, Spacing, getCampaignProgressColor } from '@/constants/theme';

interface Tier {
    participantCount: number;
    price: number;
}

interface CampaignProgressBarProps {
    startPrice: number;
    currentPrice: number;
    minPrice: number;
    currentParticipants: number;
    maxParticipants?: number;
    tiers: Tier[];
    endDate: string;
    compact?: boolean;
}

export function CampaignProgressBar({
    startPrice,
    currentPrice,
    minPrice,
    currentParticipants,
    maxParticipants,
    tiers,
    endDate,
    compact = false,
}: CampaignProgressBarProps) {
    // Calculate progress
    const maxTier = tiers.length > 0 ? tiers[tiers.length - 1].participantCount : maxParticipants || 50;
    const progress = Math.min((currentParticipants / maxTier) * 100, 100);
    const progressColor = getCampaignProgressColor(progress);

    // Find next tier
    const nextTier = tiers.find(t => t.participantCount > currentParticipants);
    const participantsToNext = nextTier ? nextTier.participantCount - currentParticipants : 0;

    // Calculate time remaining
    const endTime = new Date(endDate);
    const now = new Date();
    const diffMs = endTime.getTime() - now.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    const timeRemaining = diffDays > 0 ? `${diffDays}d ${diffHours}h` : `${diffHours}h remaining`;

    // Savings
    const currentSavings = startPrice - currentPrice;
    const potentialSavings = startPrice - minPrice;
    const savingsPercent = Math.round((currentSavings / startPrice) * 100);

    if (compact) {
        return (
            <View style={styles.compactContainer}>
                <View style={styles.progressBarBg}>
                    <View style={[styles.progressBar, { width: `${progress}%`, backgroundColor: progressColor }]} />
                </View>
                <View style={styles.compactInfo}>
                    <Text style={styles.compactParticipants}>{currentParticipants} joined</Text>
                    <Text style={styles.compactTime}>{timeRemaining}</Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Price tiers display */}
            <View style={styles.tierRow}>
                {tiers.slice(0, 4).map((tier, index) => {
                    const isReached = currentParticipants >= tier.participantCount;
                    return (
                        <View key={index} style={styles.tierItem}>
                            <Text style={[styles.tierPrice, isReached && styles.tierReached]}>
                                ${tier.price}
                            </Text>
                            <Text style={[styles.tierCount, isReached && styles.tierReachedCount]}>
                                {tier.participantCount}+
                            </Text>
                        </View>
                    );
                })}
            </View>

            {/* Progress bar with markers */}
            <View style={styles.progressContainer}>
                <View style={styles.progressBarBg}>
                    <View style={[styles.progressBar, { width: `${progress}%`, backgroundColor: progressColor }]} />
                </View>
                {/* Tier markers */}
                <View style={styles.markers}>
                    {tiers.slice(0, 4).map((tier, index) => {
                        const position = (tier.participantCount / maxTier) * 100;
                        const isReached = currentParticipants >= tier.participantCount;
                        return (
                            <View
                                key={index}
                                style={[
                                    styles.marker,
                                    { left: `${Math.min(position, 100)}%` },
                                    isReached && styles.markerReached,
                                ]}
                            />
                        );
                    })}
                </View>
            </View>

            {/* Stats row */}
            <View style={styles.statsRow}>
                <View style={styles.statItem}>
                    <Ionicons name="people" size={16} color={Colors.campaign} />
                    <Text style={styles.statValue}>{currentParticipants}</Text>
                    <Text style={styles.statLabel}>joined</Text>
                </View>

                {nextTier && (
                    <View style={styles.statItem}>
                        <Ionicons name="trending-down" size={16} color={Colors.success} />
                        <Text style={styles.statValue}>{participantsToNext} more</Text>
                        <Text style={styles.statLabel}>for ${nextTier.price}</Text>
                    </View>
                )}

                <View style={styles.statItem}>
                    <Ionicons name="time-outline" size={16} color={Colors.warning} />
                    <Text style={styles.statValue}>{timeRemaining}</Text>
                </View>
            </View>

            {/* Savings display */}
            <View style={styles.savingsRow}>
                <View style={styles.savingItem}>
                    <Text style={styles.savingLabel}>You save now</Text>
                    <Text style={styles.savingValue}>${currentSavings.toFixed(2)} ({savingsPercent}%)</Text>
                </View>
                <View style={styles.savingItem}>
                    <Text style={styles.savingLabel}>Potential savings</Text>
                    <Text style={[styles.savingValue, { color: Colors.success }]}>
                        Up to ${potentialSavings.toFixed(2)}
                    </Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.primarySoft,
        borderRadius: BorderRadius.lg,
        padding: Spacing.md,
    },
    tierRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: Spacing.sm,
    },
    tierItem: { alignItems: 'center' },
    tierPrice: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.textTertiary },
    tierCount: { fontSize: FontSizes.xs, color: Colors.textTertiary },
    tierReached: { color: Colors.success },
    tierReachedCount: { color: Colors.success },
    progressContainer: { position: 'relative', marginBottom: Spacing.md },
    progressBarBg: {
        height: 8,
        backgroundColor: Colors.border,
        borderRadius: BorderRadius.full,
        overflow: 'hidden',
    },
    progressBar: { height: '100%', borderRadius: BorderRadius.full },
    markers: { position: 'absolute', top: 0, left: 0, right: 0, height: 8 },
    marker: {
        position: 'absolute',
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: Colors.white,
        borderWidth: 2,
        borderColor: Colors.border,
        top: -2,
        marginLeft: -6,
    },
    markerReached: { borderColor: Colors.success, backgroundColor: Colors.successLight },
    statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm },
    statItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    statValue: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.text },
    statLabel: { fontSize: FontSizes.xs, color: Colors.textSecondary },
    savingsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: Colors.border },
    savingItem: { alignItems: 'center' },
    savingLabel: { fontSize: FontSizes.xs, color: Colors.textSecondary, marginBottom: 2 },
    savingValue: { fontSize: FontSizes.sm, fontWeight: '700', color: Colors.campaign },
    // Compact styles
    compactContainer: {},
    compactInfo: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
    compactParticipants: { fontSize: FontSizes.xs, color: Colors.campaign, fontWeight: '600' },
    compactTime: { fontSize: FontSizes.xs, color: Colors.textTertiary },
});
