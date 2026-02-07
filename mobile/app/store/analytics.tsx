// Bloom Mobile - Store Analytics
import React from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, BorderRadius, Shadows } from '@/constants/theme';

const { width } = Dimensions.get('window');

export default function StoreAnalyticsScreen() {
    const stats = {
        revenue: { current: 15680, previous: 12450, change: 26 },
        orders: { current: 234, previous: 198, change: 18 },
        customers: { current: 156, previous: 134, change: 16 },
        avgOrder: { current: 67, previous: 63, change: 6 },
    };

    const topProducts = [
        { name: 'Floral Summer Dress', sales: 45, revenue: 4049.55 },
        { name: 'Leather Tote Bag', sales: 32, revenue: 4799.68 },
        { name: 'Pearl Earrings Set', sales: 67, revenue: 3015.00 },
        { name: 'Silk Scarf Collection', sales: 28, revenue: 1820.00 },
    ];

    const weeklyData = [40, 65, 45, 80, 55, 90, 75];

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Period selector */}
            <View style={styles.periodRow}>
                <View style={[styles.periodBtn, styles.periodBtnActive]}><Text style={styles.periodTextActive}>This Month</Text></View>
                <View style={styles.periodBtn}><Text style={styles.periodText}>Last Month</Text></View>
                <View style={styles.periodBtn}><Text style={styles.periodText}>This Year</Text></View>
            </View>

            {/* Key metrics */}
            <View style={styles.metricsGrid}>
                <View style={[styles.metricCard, Shadows.sm]}>
                    <Text style={styles.metricLabel}>Revenue</Text>
                    <Text style={styles.metricValue}>${(stats.revenue.current / 1000).toFixed(1)}k</Text>
                    <View style={styles.changeRow}>
                        <Ionicons name="trending-up" size={14} color={Colors.success} />
                        <Text style={styles.changePositive}>+{stats.revenue.change}%</Text>
                    </View>
                </View>
                <View style={[styles.metricCard, Shadows.sm]}>
                    <Text style={styles.metricLabel}>Orders</Text>
                    <Text style={styles.metricValue}>{stats.orders.current}</Text>
                    <View style={styles.changeRow}>
                        <Ionicons name="trending-up" size={14} color={Colors.success} />
                        <Text style={styles.changePositive}>+{stats.orders.change}%</Text>
                    </View>
                </View>
                <View style={[styles.metricCard, Shadows.sm]}>
                    <Text style={styles.metricLabel}>Customers</Text>
                    <Text style={styles.metricValue}>{stats.customers.current}</Text>
                    <View style={styles.changeRow}>
                        <Ionicons name="trending-up" size={14} color={Colors.success} />
                        <Text style={styles.changePositive}>+{stats.customers.change}%</Text>
                    </View>
                </View>
                <View style={[styles.metricCard, Shadows.sm]}>
                    <Text style={styles.metricLabel}>Avg Order</Text>
                    <Text style={styles.metricValue}>${stats.avgOrder.current}</Text>
                    <View style={styles.changeRow}>
                        <Ionicons name="trending-up" size={14} color={Colors.success} />
                        <Text style={styles.changePositive}>+{stats.avgOrder.change}%</Text>
                    </View>
                </View>
            </View>

            {/* Weekly chart */}
            <View style={[styles.chartCard, Shadows.sm]}>
                <Text style={styles.chartTitle}>Weekly Sales</Text>
                <View style={styles.chartContainer}>
                    {weeklyData.map((value, idx) => (
                        <View key={idx} style={styles.barColumn}>
                            <View style={[styles.bar, { height: value }]} />
                            <Text style={styles.barLabel}>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][idx]}</Text>
                        </View>
                    ))}
                </View>
            </View>

            {/* Top products */}
            <View style={[styles.topProductsCard, Shadows.sm]}>
                <Text style={styles.chartTitle}>Top Products</Text>
                {topProducts.map((product, idx) => (
                    <View key={idx} style={styles.productRow}>
                        <Text style={styles.productRank}>{idx + 1}</Text>
                        <View style={styles.productInfo}>
                            <Text style={styles.productName} numberOfLines={1}>{product.name}</Text>
                            <Text style={styles.productSales}>{product.sales} sold</Text>
                        </View>
                        <Text style={styles.productRevenue}>${product.revenue.toFixed(2)}</Text>
                    </View>
                ))}
            </View>

            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    periodRow: { flexDirection: 'row', padding: Spacing.md, gap: Spacing.sm },
    periodBtn: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, backgroundColor: Colors.surfaceSecondary },
    periodBtnActive: { backgroundColor: Colors.primary },
    periodText: { fontSize: FontSizes.sm, color: Colors.textSecondary },
    periodTextActive: { fontSize: FontSizes.sm, color: Colors.white, fontWeight: '600' },
    metricsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: Spacing.md, gap: Spacing.sm },
    metricCard: { width: (width - Spacing.md * 2 - Spacing.sm) / 2, backgroundColor: Colors.white, borderRadius: BorderRadius.lg, padding: Spacing.md },
    metricLabel: { fontSize: FontSizes.sm, color: Colors.textSecondary },
    metricValue: { fontSize: FontSizes.xxl, fontWeight: '700', color: Colors.text, marginTop: 4 },
    changeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 },
    changePositive: { fontSize: FontSizes.sm, color: Colors.success, fontWeight: '500' },
    chartCard: { margin: Spacing.md, backgroundColor: Colors.white, borderRadius: BorderRadius.lg, padding: Spacing.md },
    chartTitle: { fontSize: FontSizes.lg, fontWeight: '600', color: Colors.text, marginBottom: Spacing.md },
    chartContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 120, paddingTop: Spacing.md },
    barColumn: { alignItems: 'center', flex: 1 },
    bar: { width: 24, backgroundColor: Colors.primary, borderRadius: 4 },
    barLabel: { fontSize: FontSizes.xs, color: Colors.textTertiary, marginTop: 6 },
    topProductsCard: { marginHorizontal: Spacing.md, backgroundColor: Colors.white, borderRadius: BorderRadius.lg, padding: Spacing.md },
    productRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border },
    productRank: { width: 24, fontSize: FontSizes.md, fontWeight: '700', color: Colors.primary },
    productInfo: { flex: 1 },
    productName: { fontSize: FontSizes.md, color: Colors.text },
    productSales: { fontSize: FontSizes.xs, color: Colors.textTertiary, marginTop: 2 },
    productRevenue: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.text },
});
