// Bloom Mobile - Orders List Screen
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { api } from '@/services/api';

export default function OrdersScreen() {
    const [orders, setOrders] = useState<any[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [filter, setFilter] = useState<'all' | 'pending' | 'delivered'>('all');

    const loadOrders = async () => {
        try {
            const res = await api.getOrders();
            if (res.success) setOrders(res.data);
        } catch (e) { console.log('Error loading orders:', e); }
    };

    useEffect(() => { loadOrders(); }, []);

    const onRefresh = async () => {
        setRefreshing(true);
        await loadOrders();
        setRefreshing(false);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'delivered': return Colors.success;
            case 'shipped': return Colors.info;
            case 'confirmed': return Colors.primary;
            case 'cancelled': return Colors.error;
            default: return Colors.warning;
        }
    };

    const filteredOrders = filter === 'all' ? orders :
        filter === 'pending' ? orders.filter(o => ['pending', 'confirmed', 'shipped'].includes(o.status)) :
            orders.filter(o => o.status === 'delivered');

    const renderOrder = ({ item }: { item: any }) => (
        <TouchableOpacity style={[styles.orderCard, Shadows.sm]} onPress={() => router.push(`/order/${item.id}`)}>
            <View style={styles.orderHeader}>
                <View>
                    <Text style={styles.orderId}>#{item.id.slice(0, 8).toUpperCase()}</Text>
                    <Text style={styles.orderDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
                </View>
            </View>

            <View style={styles.orderItems}>
                {item.items.slice(0, 2).map((i: any, idx: number) => (
                    <View key={idx} style={styles.itemRow}>
                        <Image source={{ uri: i.productImage }} style={styles.itemImage} />
                        <View style={styles.itemInfo}>
                            <Text style={styles.itemName} numberOfLines={1}>{i.productName}</Text>
                            <Text style={styles.itemQty}>x{i.quantity}</Text>
                        </View>
                    </View>
                ))}
                {item.items.length > 2 && <Text style={styles.moreItems}>+{item.items.length - 2} more</Text>}
            </View>

            <View style={styles.orderFooter}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>${item.total.toFixed(2)}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* Filter tabs */}
            <View style={styles.filterRow}>
                {(['all', 'pending', 'delivered'] as const).map((f) => (
                    <TouchableOpacity key={f} style={[styles.filterTab, filter === f && styles.filterTabActive]} onPress={() => setFilter(f)}>
                        <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
                            {f === 'all' ? 'All' : f === 'pending' ? 'In Progress' : 'Delivered'}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            <FlatList
                data={filteredOrders}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Ionicons name="bag-outline" size={64} color={Colors.textTertiary} />
                        <Text style={styles.emptyTitle}>No orders yet</Text>
                        <Text style={styles.emptySubtitle}>Your order history will appear here</Text>
                    </View>
                }
                renderItem={renderOrder}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    filterRow: { flexDirection: 'row', padding: Spacing.md, gap: Spacing.sm },
    filterTab: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, backgroundColor: Colors.surfaceSecondary },
    filterTabActive: { backgroundColor: Colors.primary },
    filterText: { fontSize: FontSizes.sm, color: Colors.textSecondary },
    filterTextActive: { color: Colors.white, fontWeight: '600' },
    list: { padding: Spacing.md },
    orderCard: { backgroundColor: Colors.white, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.md },
    orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
    orderId: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.text },
    orderDate: { fontSize: FontSizes.xs, color: Colors.textTertiary, marginTop: 2 },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: BorderRadius.full },
    statusText: { fontSize: FontSizes.xs, fontWeight: '600', textTransform: 'capitalize' },
    orderItems: { borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: Spacing.sm },
    itemRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs },
    itemImage: { width: 40, height: 40, borderRadius: 8, marginRight: Spacing.sm, backgroundColor: Colors.surfaceSecondary },
    itemInfo: { flex: 1, flexDirection: 'row', justifyContent: 'space-between' },
    itemName: { flex: 1, fontSize: FontSizes.sm, color: Colors.text },
    itemQty: { fontSize: FontSizes.sm, color: Colors.textTertiary },
    moreItems: { fontSize: FontSizes.xs, color: Colors.textTertiary, marginTop: 4 },
    orderFooter: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: Spacing.sm, marginTop: Spacing.sm },
    totalLabel: { fontSize: FontSizes.sm, color: Colors.textSecondary },
    totalValue: { fontSize: FontSizes.md, fontWeight: '700', color: Colors.text },
    emptyState: { alignItems: 'center', paddingTop: 100 },
    emptyTitle: { fontSize: FontSizes.lg, fontWeight: '600', color: Colors.text, marginTop: Spacing.md },
    emptySubtitle: { fontSize: FontSizes.md, color: Colors.textSecondary, marginTop: Spacing.xs },
});
