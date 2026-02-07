// Bloom Mobile - Store Orders Management
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { useUIStore } from '@/stores';

type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export default function StoreOrdersScreen() {
    const [orders, setOrders] = useState<any[]>([]);
    const [filter, setFilter] = useState<'all' | 'pending' | 'active' | 'completed'>('all');
    const [refreshing, setRefreshing] = useState(false);
    const showToast = useUIStore((s) => s.showToast);

    const loadOrders = async () => {
        try {
            setOrders([
                { id: '1', customer: 'Sarah Mitchell', items: 3, total: 189.99, status: 'pending', date: '2 min ago', address: 'Downtown' },
                { id: '2', customer: 'Emma Thompson', items: 1, total: 89.50, status: 'confirmed', date: '15 min ago', address: 'Westside' },
                { id: '3', customer: 'Olivia Garcia', items: 2, total: 234.00, status: 'shipped', date: '1 hour ago', address: 'Eastside' },
                { id: '4', customer: 'Isabella Lee', items: 5, total: 456.00, status: 'delivered', date: 'Yesterday', address: 'Northgate' },
                { id: '5', customer: 'Sophia Kim', items: 1, total: 65.00, status: 'cancelled', date: '2 days ago', address: 'Southside' },
            ]);
        } catch (e) { console.log('Error loading orders:', e); }
    };

    useEffect(() => { loadOrders(); }, []);

    const onRefresh = async () => {
        setRefreshing(true);
        await loadOrders();
        setRefreshing(false);
    };

    const updateOrderStatus = (id: string, newStatus: OrderStatus) => {
        setOrders(orders.map(o => o.id === id ? { ...o, status: newStatus } : o));
        showToast(`Order ${newStatus}`, 'success');
    };

    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'pending': return { bg: Colors.warningLight, color: Colors.warning, icon: 'time' };
            case 'confirmed': return { bg: Colors.infoLight, color: Colors.info, icon: 'checkmark-circle' };
            case 'shipped': return { bg: Colors.primaryLight, color: Colors.primary, icon: 'car' };
            case 'delivered': return { bg: Colors.successLight, color: Colors.success, icon: 'checkmark-done' };
            case 'cancelled': return { bg: Colors.errorLight, color: Colors.error, icon: 'close-circle' };
            default: return { bg: Colors.surfaceSecondary, color: Colors.textSecondary, icon: 'help' };
        }
    };

    const getNextAction = (status: string): { label: string; next: OrderStatus } | null => {
        switch (status) {
            case 'pending': return { label: 'Confirm', next: 'confirmed' };
            case 'confirmed': return { label: 'Ship', next: 'shipped' };
            case 'shipped': return { label: 'Delivered', next: 'delivered' };
            default: return null;
        }
    };

    const filteredOrders = orders.filter(o => {
        if (filter === 'all') return true;
        if (filter === 'pending') return o.status === 'pending';
        if (filter === 'active') return ['confirmed', 'shipped'].includes(o.status);
        if (filter === 'completed') return ['delivered', 'cancelled'].includes(o.status);
        return true;
    });

    const renderOrder = ({ item }: { item: any }) => {
        const status = getStatusConfig(item.status);
        const nextAction = getNextAction(item.status);

        return (
            <View style={[styles.orderCard, Shadows.sm]}>
                <View style={styles.orderHeader}>
                    <View style={styles.orderInfo}>
                        <Text style={styles.orderId}>#{item.id.slice(0, 8).toUpperCase()}</Text>
                        <Text style={styles.orderDate}>{item.date}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
                        <Ionicons name={status.icon as any} size={14} color={status.color} />
                        <Text style={[styles.statusText, { color: status.color }]}>{item.status}</Text>
                    </View>
                </View>

                <View style={styles.orderDetails}>
                    <View style={styles.detailRow}>
                        <Ionicons name="person-outline" size={16} color={Colors.textTertiary} />
                        <Text style={styles.detailText}>{item.customer}</Text>
                    </View>
                    <View style={styles.detailRow}>
                        <Ionicons name="location-outline" size={16} color={Colors.textTertiary} />
                        <Text style={styles.detailText}>{item.address}</Text>
                    </View>
                    <View style={styles.detailRow}>
                        <Ionicons name="cube-outline" size={16} color={Colors.textTertiary} />
                        <Text style={styles.detailText}>{item.items} item{item.items > 1 ? 's' : ''}</Text>
                    </View>
                </View>

                <View style={styles.orderFooter}>
                    <Text style={styles.orderTotal}>${item.total.toFixed(2)}</Text>
                    <View style={styles.actionButtons}>
                        <TouchableOpacity style={styles.viewBtn} onPress={() => router.push(`/store/orders/${item.id}`)}>
                            <Text style={styles.viewBtnText}>View</Text>
                        </TouchableOpacity>
                        {nextAction && (
                            <TouchableOpacity style={styles.actionBtn} onPress={() => updateOrderStatus(item.id, nextAction.next)}>
                                <Text style={styles.actionBtnText}>{nextAction.label}</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Filter tabs */}
            <View style={styles.filterRow}>
                {(['all', 'pending', 'active', 'completed'] as const).map((f) => (
                    <TouchableOpacity key={f} style={[styles.filterTab, filter === f && styles.filterTabActive]} onPress={() => setFilter(f)}>
                        <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </Text>
                        {f === 'pending' && orders.filter(o => o.status === 'pending').length > 0 && (
                            <View style={styles.filterBadge}>
                                <Text style={styles.filterBadgeText}>{orders.filter(o => o.status === 'pending').length}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                ))}
            </View>

            <FlatList
                data={filteredOrders}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
                renderItem={renderOrder}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Ionicons name="receipt-outline" size={64} color={Colors.textTertiary} />
                        <Text style={styles.emptyTitle}>No orders found</Text>
                        <Text style={styles.emptySubtitle}>Orders will appear here when customers purchase</Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    filterRow: { flexDirection: 'row', backgroundColor: Colors.white, padding: Spacing.sm, gap: Spacing.xs },
    filterTab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.sm, borderRadius: BorderRadius.md },
    filterTabActive: { backgroundColor: Colors.primary },
    filterText: { fontSize: FontSizes.sm, color: Colors.textSecondary },
    filterTextActive: { color: Colors.white, fontWeight: '600' },
    filterBadge: { backgroundColor: Colors.error, width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', marginLeft: 4 },
    filterBadgeText: { color: Colors.white, fontSize: 10, fontWeight: '700' },
    list: { padding: Spacing.md },
    orderCard: { backgroundColor: Colors.white, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.md },
    orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    orderInfo: {},
    orderId: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.text },
    orderDate: { fontSize: FontSizes.xs, color: Colors.textTertiary, marginTop: 2 },
    statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: BorderRadius.full, gap: 4 },
    statusText: { fontSize: FontSizes.xs, fontWeight: '600', textTransform: 'capitalize' },
    orderDetails: { marginTop: Spacing.md, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.border },
    detailRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, gap: 8 },
    detailText: { fontSize: FontSizes.sm, color: Colors.textSecondary },
    orderFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.md, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: Colors.border },
    orderTotal: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text },
    actionButtons: { flexDirection: 'row', gap: Spacing.sm },
    viewBtn: { paddingHorizontal: Spacing.md, paddingVertical: 8, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border },
    viewBtnText: { fontSize: FontSizes.sm, color: Colors.textSecondary },
    actionBtn: { paddingHorizontal: Spacing.md, paddingVertical: 8, borderRadius: BorderRadius.md, backgroundColor: Colors.primary },
    actionBtnText: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.white },
    emptyState: { alignItems: 'center', paddingTop: 100 },
    emptyTitle: { fontSize: FontSizes.lg, fontWeight: '600', color: Colors.text, marginTop: Spacing.md },
    emptySubtitle: { fontSize: FontSizes.md, color: Colors.textSecondary, marginTop: Spacing.xs, textAlign: 'center' },
});
