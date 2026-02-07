// Bloom Mobile - Store Dashboard Home Screen
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Dimensions } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSizes, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { useAuthStore } from '@/stores';
import { api } from '@/services/api';

const { width } = Dimensions.get('window');

export default function StoreDashboardScreen() {
    const insets = useSafeAreaInsets();
    const user = useAuthStore((s) => s.user);
    const [stats, setStats] = useState({
        todayOrders: 0,
        todayRevenue: 0,
        totalProducts: 0,
        activeCampaigns: 0,
        pendingOrders: 0,
        monthlyRevenue: 0,
    });
    const [recentOrders, setRecentOrders] = useState<any[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    const loadDashboard = async () => {
        try {
            // This would call a real API endpoint
            setStats({
                todayOrders: 12,
                todayRevenue: 2450.00,
                totalProducts: 45,
                activeCampaigns: 8,
                pendingOrders: 5,
                monthlyRevenue: 15680.00,
            });
            setRecentOrders([
                { id: '1', customer: 'Sarah M.', total: 125.00, status: 'pending', time: '5 min ago' },
                { id: '2', customer: 'Emma L.', total: 89.50, status: 'confirmed', time: '12 min ago' },
                { id: '3', customer: 'Olivia K.', total: 234.00, status: 'shipped', time: '1 hour ago' },
            ]);
        } catch (e) { console.log('Dashboard load error:', e); }
    };

    useEffect(() => { loadDashboard(); }, []);

    const onRefresh = async () => {
        setRefreshing(true);
        await loadDashboard();
        setRefreshing(false);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending': return Colors.warning;
            case 'confirmed': return Colors.info;
            case 'shipped': return Colors.primary;
            case 'delivered': return Colors.success;
            default: return Colors.textTertiary;
        }
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}>
                {/* Header */}
                <LinearGradient colors={[Colors.accent, Colors.primary]} style={styles.header}>
                    <View style={styles.headerContent}>
                        <View>
                            <Text style={styles.greeting}>Welcome back,</Text>
                            <Text style={styles.storeName}>{user?.name || 'Store Owner'}</Text>
                        </View>
                        <TouchableOpacity style={styles.notifBtn} onPress={() => router.push('/notifications')}>
                            <Ionicons name="notifications" size={24} color={Colors.white} />
                            <View style={styles.notifBadge}><Text style={styles.notifBadgeText}>3</Text></View>
                        </TouchableOpacity>
                    </View>

                    {/* Today's summary */}
                    <View style={styles.todayCard}>
                        <View style={styles.todayItem}>
                            <Text style={styles.todayValue}>{stats.todayOrders}</Text>
                            <Text style={styles.todayLabel}>Orders Today</Text>
                        </View>
                        <View style={styles.todayDivider} />
                        <View style={styles.todayItem}>
                            <Text style={styles.todayValue}>${stats.todayRevenue.toFixed(0)}</Text>
                            <Text style={styles.todayLabel}>Revenue Today</Text>
                        </View>
                    </View>
                </LinearGradient>

                {/* Quick Stats */}
                <View style={styles.statsGrid}>
                    <TouchableOpacity style={[styles.statCard, Shadows.sm]} onPress={() => router.push('/store/products')}>
                        <View style={[styles.statIcon, { backgroundColor: Colors.primaryLight }]}>
                            <Ionicons name="cube" size={20} color={Colors.primary} />
                        </View>
                        <Text style={styles.statValue}>{stats.totalProducts}</Text>
                        <Text style={styles.statLabel}>Products</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.statCard, Shadows.sm]} onPress={() => router.push('/store/campaigns')}>
                        <View style={[styles.statIcon, { backgroundColor: Colors.campaignLight }]}>
                            <Ionicons name="flash" size={20} color={Colors.campaign} />
                        </View>
                        <Text style={styles.statValue}>{stats.activeCampaigns}</Text>
                        <Text style={styles.statLabel}>Campaigns</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={[styles.statCard, Shadows.sm]} onPress={() => router.push('/store/orders')}>
                        <View style={[styles.statIcon, { backgroundColor: Colors.warningLight }]}>
                            <Ionicons name="time" size={20} color={Colors.warning} />
                        </View>
                        <Text style={styles.statValue}>{stats.pendingOrders}</Text>
                        <Text style={styles.statLabel}>Pending</Text>
                    </TouchableOpacity>

                    <View style={[styles.statCard, Shadows.sm]}>
                        <View style={[styles.statIcon, { backgroundColor: Colors.successLight }]}>
                            <Ionicons name="trending-up" size={20} color={Colors.success} />
                        </View>
                        <Text style={styles.statValue}>${(stats.monthlyRevenue / 1000).toFixed(1)}k</Text>
                        <Text style={styles.statLabel}>This Month</Text>
                    </View>
                </View>

                {/* Quick Actions */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Quick Actions</Text>
                    <View style={styles.actionsRow}>
                        <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/store/products/new')}>
                            <View style={styles.actionIcon}><Ionicons name="add-circle" size={28} color={Colors.primary} /></View>
                            <Text style={styles.actionText}>Add Product</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/store/campaigns/new')}>
                            <View style={styles.actionIcon}><Ionicons name="flash" size={28} color={Colors.campaign} /></View>
                            <Text style={styles.actionText}>New Campaign</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/store/analytics')}>
                            <View style={styles.actionIcon}><Ionicons name="bar-chart" size={28} color={Colors.info} /></View>
                            <Text style={styles.actionText}>Analytics</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/store/settings')}>
                            <View style={styles.actionIcon}><Ionicons name="settings" size={28} color={Colors.textSecondary} /></View>
                            <Text style={styles.actionText}>Settings</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Recent Orders */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Recent Orders</Text>
                        <TouchableOpacity onPress={() => router.push('/store/orders')}>
                            <Text style={styles.seeAll}>See All</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={[styles.ordersCard, Shadows.sm]}>
                        {recentOrders.map((order, idx) => (
                            <TouchableOpacity key={order.id} style={[styles.orderRow, idx < recentOrders.length - 1 && styles.orderRowBorder]} onPress={() => router.push(`/store/orders/${order.id}`)}>
                                <View style={styles.orderInfo}>
                                    <Text style={styles.orderCustomer}>{order.customer}</Text>
                                    <Text style={styles.orderTime}>{order.time}</Text>
                                </View>
                                <View style={styles.orderRight}>
                                    <Text style={styles.orderTotal}>${order.total.toFixed(2)}</Text>
                                    <View style={[styles.orderStatus, { backgroundColor: getStatusColor(order.status) + '20' }]}>
                                        <Text style={[styles.orderStatusText, { color: getStatusColor(order.status) }]}>{order.status}</Text>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Back to App */}
                <TouchableOpacity style={styles.backBtn} onPress={() => router.replace('/(tabs)')}>
                    <Ionicons name="arrow-back" size={20} color={Colors.primary} />
                    <Text style={styles.backText}>Back to Shopping</Text>
                </TouchableOpacity>

                <View style={{ height: 40 }} />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    header: { paddingHorizontal: Spacing.md, paddingTop: Spacing.md, paddingBottom: 60, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
    headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    greeting: { fontSize: FontSizes.md, color: Colors.white, opacity: 0.9 },
    storeName: { fontSize: FontSizes.xxl, fontWeight: '700', color: Colors.white },
    notifBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
    notifBadge: { position: 'absolute', top: 0, right: 0, backgroundColor: Colors.error, width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
    notifBadgeText: { color: Colors.white, fontSize: 10, fontWeight: '700' },
    todayCard: { flexDirection: 'row', backgroundColor: Colors.white, borderRadius: BorderRadius.xl, padding: Spacing.lg, marginTop: Spacing.xl, marginHorizontal: Spacing.sm, ...Shadows.md },
    todayItem: { flex: 1, alignItems: 'center' },
    todayDivider: { width: 1, backgroundColor: Colors.border },
    todayValue: { fontSize: FontSizes.xxxl, fontWeight: '700', color: Colors.text },
    todayLabel: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginTop: 4 },
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: Spacing.md, marginTop: -30, gap: Spacing.sm },
    statCard: { width: (width - Spacing.md * 2 - Spacing.sm * 3) / 2, backgroundColor: Colors.white, borderRadius: BorderRadius.lg, padding: Spacing.md, marginTop: Spacing.sm },
    statIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm },
    statValue: { fontSize: FontSizes.xl, fontWeight: '700', color: Colors.text },
    statLabel: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginTop: 2 },
    section: { paddingHorizontal: Spacing.md, marginTop: Spacing.xl },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
    sectionTitle: { fontSize: FontSizes.lg, fontWeight: '600', color: Colors.text },
    seeAll: { fontSize: FontSizes.sm, color: Colors.primary, fontWeight: '500' },
    actionsRow: { flexDirection: 'row', justifyContent: 'space-between' },
    actionBtn: { alignItems: 'center', width: (width - Spacing.md * 2) / 4 - 8 },
    actionIcon: { width: 56, height: 56, borderRadius: 16, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', marginBottom: 8, ...Shadows.sm },
    actionText: { fontSize: FontSizes.xs, color: Colors.textSecondary, textAlign: 'center' },
    ordersCard: { backgroundColor: Colors.white, borderRadius: BorderRadius.lg, overflow: 'hidden' },
    orderRow: { flexDirection: 'row', justifyContent: 'space-between', padding: Spacing.md },
    orderRowBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
    orderInfo: { flex: 1 },
    orderCustomer: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.text },
    orderTime: { fontSize: FontSizes.xs, color: Colors.textTertiary, marginTop: 2 },
    orderRight: { alignItems: 'flex-end' },
    orderTotal: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.text },
    orderStatus: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: BorderRadius.full, marginTop: 4 },
    orderStatusText: { fontSize: FontSizes.xs, fontWeight: '600', textTransform: 'capitalize' },
    backBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: Spacing.xl, gap: 8 },
    backText: { fontSize: FontSizes.md, color: Colors.primary, fontWeight: '500' },
});
