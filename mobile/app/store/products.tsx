// Bloom Mobile - Store Products Management
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, Alert, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { api } from '@/services/api';
import { useUIStore } from '@/stores';

export default function StoreProductsScreen() {
    const [products, setProducts] = useState<any[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const showToast = useUIStore((s) => s.showToast);

    const loadProducts = async () => {
        try {
            // This would fetch store owner's products
            setProducts([
                { id: '1', name: 'Floral Summer Dress', price: 89.99, stock: 45, status: 'active', image: 'https://via.placeholder.com/100', sales: 23 },
                { id: '2', name: 'Leather Tote Bag', price: 149.99, stock: 12, status: 'active', image: 'https://via.placeholder.com/100', sales: 45 },
                { id: '3', name: 'Pearl Earrings Set', price: 45.00, stock: 0, status: 'out_of_stock', image: 'https://via.placeholder.com/100', sales: 67 },
                { id: '4', name: 'Silk Scarf Collection', price: 65.00, stock: 30, status: 'active', image: 'https://via.placeholder.com/100', sales: 12 },
                { id: '5', name: 'Rose Gold Watch', price: 199.99, stock: 8, status: 'draft', image: 'https://via.placeholder.com/100', sales: 0 },
            ]);
        } catch (e) { console.log('Error loading products:', e); }
    };

    useEffect(() => { loadProducts(); }, []);

    const onRefresh = async () => {
        setRefreshing(true);
        await loadProducts();
        setRefreshing(false);
    };

    const handleDelete = (id: string, name: string) => {
        Alert.alert('Delete Product', `Are you sure you want to delete "${name}"?`, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete', style: 'destructive', onPress: async () => {
                    setProducts(products.filter(p => p.id !== id));
                    showToast('Product deleted', 'success');
                }
            }
        ]);
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'active': return { bg: Colors.successLight, color: Colors.success, label: 'Active' };
            case 'out_of_stock': return { bg: Colors.errorLight, color: Colors.error, label: 'Out of Stock' };
            case 'draft': return { bg: Colors.surfaceSecondary, color: Colors.textSecondary, label: 'Draft' };
            default: return { bg: Colors.surfaceSecondary, color: Colors.textSecondary, label: status };
        }
    };

    const renderProduct = ({ item }: { item: any }) => {
        const status = getStatusBadge(item.status);
        return (
            <View style={[styles.productCard, Shadows.sm]}>
                <Image source={{ uri: item.image }} style={styles.productImage} />
                <View style={styles.productInfo}>
                    <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.productPrice}>${item.price.toFixed(2)}</Text>
                    <View style={styles.productMeta}>
                        <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
                            <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
                        </View>
                        <Text style={styles.stockText}>Stock: {item.stock}</Text>
                    </View>
                </View>
                <View style={styles.productActions}>
                    <TouchableOpacity style={styles.actionBtn} onPress={() => router.push(`/store/products/${item.id}`)}>
                        <Ionicons name="create-outline" size={20} color={Colors.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionBtn} onPress={() => handleDelete(item.id, item.name)}>
                        <Ionicons name="trash-outline" size={20} color={Colors.error} />
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Stats summary */}
            <View style={styles.statsRow}>
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>{products.length}</Text>
                    <Text style={styles.statLabel}>Total</Text>
                </View>
                <View style={styles.statItem}>
                    <Text style={[styles.statValue, { color: Colors.success }]}>{products.filter(p => p.status === 'active').length}</Text>
                    <Text style={styles.statLabel}>Active</Text>
                </View>
                <View style={styles.statItem}>
                    <Text style={[styles.statValue, { color: Colors.error }]}>{products.filter(p => p.status === 'out_of_stock').length}</Text>
                    <Text style={styles.statLabel}>Out of Stock</Text>
                </View>
            </View>

            <FlatList
                data={products}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
                renderItem={renderProduct}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Ionicons name="cube-outline" size={64} color={Colors.textTertiary} />
                        <Text style={styles.emptyTitle}>No products yet</Text>
                        <Text style={styles.emptySubtitle}>Add your first product to start selling</Text>
                    </View>
                }
            />

            {/* Add button */}
            <TouchableOpacity style={[styles.fab, Shadows.lg]} onPress={() => router.push('/store/products/new')}>
                <Ionicons name="add" size={28} color={Colors.white} />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    statsRow: { flexDirection: 'row', backgroundColor: Colors.white, padding: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border },
    statItem: { flex: 1, alignItems: 'center' },
    statValue: { fontSize: FontSizes.xl, fontWeight: '700', color: Colors.text },
    statLabel: { fontSize: FontSizes.xs, color: Colors.textSecondary, marginTop: 2 },
    list: { padding: Spacing.md },
    productCard: { flexDirection: 'row', backgroundColor: Colors.white, borderRadius: BorderRadius.lg, padding: Spacing.sm, marginBottom: Spacing.sm },
    productImage: { width: 70, height: 70, borderRadius: BorderRadius.md, backgroundColor: Colors.surfaceSecondary },
    productInfo: { flex: 1, marginLeft: Spacing.sm, justifyContent: 'center' },
    productName: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.text },
    productPrice: { fontSize: FontSizes.md, color: Colors.primary, fontWeight: '600', marginTop: 2 },
    productMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: Spacing.sm },
    statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: BorderRadius.full },
    statusText: { fontSize: FontSizes.xs, fontWeight: '600' },
    stockText: { fontSize: FontSizes.xs, color: Colors.textTertiary },
    productActions: { justifyContent: 'center', gap: 8 },
    actionBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.surfaceSecondary, alignItems: 'center', justifyContent: 'center' },
    emptyState: { alignItems: 'center', paddingTop: 100 },
    emptyTitle: { fontSize: FontSizes.lg, fontWeight: '600', color: Colors.text, marginTop: Spacing.md },
    emptySubtitle: { fontSize: FontSizes.md, color: Colors.textSecondary, marginTop: Spacing.xs },
    fab: { position: 'absolute', bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
});
