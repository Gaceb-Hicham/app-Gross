// Bloom Mobile - Categories Screen
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { ProductCard } from '@/components';
import { api } from '@/services/api';

interface Category {
    id: string;
    name: string;
    icon: string;
    parentId?: string;
    productCount?: number;
    subcategories?: Category[];
}

export default function CategoriesScreen() {
    const { id: initialCategoryId } = useLocalSearchParams<{ id?: string }>();
    const [categories, setCategories] = useState<Category[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(initialCategoryId || null);
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(1);

    useEffect(() => {
        loadCategories();
    }, []);

    useEffect(() => {
        if (selectedCategory) {
            loadProducts();
        }
    }, [selectedCategory, page]);

    const loadCategories = async () => {
        try {
            const res = await api.getCategories();
            if (res.success) {
                setCategories(res.data.filter((c: Category) => !c.parentId));
                if (!selectedCategory && res.data.length > 0) {
                    setSelectedCategory(res.data[0].id);
                }
            }
        } catch (e) { console.log('Error loading categories:', e); }
    };

    const loadProducts = async () => {
        setLoading(true);
        try {
            const res = await api.getProducts({ categoryId: selectedCategory!, page: String(page), pageSize: '20' });
            if (res.success) {
                setProducts(page === 1 ? res.data.products : [...products, ...res.data.products]);
            }
        } catch (e) { console.log('Error loading products:', e); }
        setLoading(false);
    };

    const currentCategory = categories.find(c => c.id === selectedCategory);

    return (
        <View style={styles.container}>
            {/* Category tabs */}
            <View style={styles.categoryTabsContainer}>
                <FlatList
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    data={categories}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.categoryTabs}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={[styles.categoryTab, selectedCategory === item.id && styles.categoryTabActive]}
                            onPress={() => { setSelectedCategory(item.id); setPage(1); }}
                        >
                            <Text style={styles.categoryTabIcon}>{item.icon}</Text>
                            <Text style={[styles.categoryTabText, selectedCategory === item.id && styles.categoryTabTextActive]}>{item.name}</Text>
                        </TouchableOpacity>
                    )}
                />
            </View>

            {/* Subcategories */}
            {currentCategory?.subcategories && currentCategory.subcategories.length > 0 && (
                <View style={styles.subcategoriesRow}>
                    <FlatList
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        data={currentCategory.subcategories}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (
                            <TouchableOpacity style={styles.subcategoryChip} onPress={() => { setSelectedCategory(item.id); setPage(1); }}>
                                <Text style={styles.subcategoryText}>{item.name}</Text>
                            </TouchableOpacity>
                        )}
                    />
                </View>
            )}

            {/* Products grid */}
            <FlatList
                data={products}
                keyExtractor={(item) => item.id}
                numColumns={2}
                columnWrapperStyle={styles.productRow}
                contentContainerStyle={styles.productGrid}
                onEndReached={() => { if (products.length >= page * 20) setPage(p => p + 1); }}
                onEndReachedThreshold={0.5}
                ListEmptyComponent={
                    loading ? <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 50 }} /> :
                        <View style={styles.emptyState}>
                            <Ionicons name="basket-outline" size={64} color={Colors.textTertiary} />
                            <Text style={styles.emptyText}>No products in this category</Text>
                        </View>
                }
                ListFooterComponent={loading && products.length > 0 ? <ActivityIndicator color={Colors.primary} style={{ padding: 20 }} /> : null}
                renderItem={({ item }) => (
                    <ProductCard
                        id={item.id}
                        name={item.name}
                        image={item.images?.[0] || 'https://via.placeholder.com/300'}
                        basePrice={item.base_price}
                        rating={item.rating}
                        storeName={item.store_name}
                        campaign={item.campaign_price ? { currentPrice: item.campaign_price, currentParticipants: item.current_participants || 0, endDate: item.end_date || '' } : undefined}
                    />
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    categoryTabsContainer: { backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.border },
    categoryTabs: { paddingHorizontal: Spacing.sm, paddingVertical: Spacing.sm },
    categoryTab: { alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, marginRight: Spacing.sm, borderRadius: BorderRadius.lg, backgroundColor: Colors.surfaceSecondary },
    categoryTabActive: { backgroundColor: Colors.primaryLight },
    categoryTabIcon: { fontSize: 20, marginBottom: 4 },
    categoryTabText: { fontSize: FontSizes.xs, color: Colors.textSecondary },
    categoryTabTextActive: { color: Colors.primary, fontWeight: '600' },
    subcategoriesRow: { paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border },
    subcategoryChip: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, marginLeft: Spacing.sm, borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.border },
    subcategoryText: { fontSize: FontSizes.sm, color: Colors.text },
    productGrid: { padding: Spacing.md },
    productRow: { justifyContent: 'space-between' },
    emptyState: { alignItems: 'center', paddingTop: 80 },
    emptyText: { marginTop: Spacing.md, fontSize: FontSizes.md, color: Colors.textTertiary },
});
