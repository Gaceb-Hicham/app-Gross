// Bloom Mobile - Search Screen
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, FontSizes, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { ProductCard } from '@/components';
import { api } from '@/services/api';

export default function SearchScreen() {
    const insets = useSafeAreaInsets();
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [recentSearches, setRecentSearches] = useState<string[]>(['Summer dress', 'Leather bag', 'Sneakers', 'Accessories']);
    const [popularCategories] = useState([
        { id: '1', name: 'Fashion', icon: '👗' },
        { id: '2', name: 'Beauty', icon: '💄' },
        { id: '3', name: 'Home', icon: '🏠' },
        { id: '4', name: 'Electronics', icon: '📱' },
    ]);

    const debounce = (func: Function, wait: number) => {
        let timeout: NodeJS.Timeout;
        return (...args: any[]) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => func(...args), wait);
        };
    };

    const searchProducts = useCallback(
        debounce(async (q: string) => {
            if (!q.trim()) {
                setResults([]);
                return;
            }
            setLoading(true);
            try {
                const res = await api.getProducts({ search: q, pageSize: '20' });
                if (res.success) setResults(res.data.products);
            } catch (e) { console.log('Search error:', e); }
            setLoading(false);
        }, 300),
        []
    );

    useEffect(() => {
        searchProducts(query);
    }, [query]);

    const handleSearch = (term: string) => {
        setQuery(term);
        // Add to recent searches
        if (term && !recentSearches.includes(term)) {
            setRecentSearches([term, ...recentSearches.slice(0, 4)]);
        }
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* Search Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color={Colors.text} />
                </TouchableOpacity>
                <View style={styles.searchInputContainer}>
                    <Ionicons name="search" size={20} color={Colors.textTertiary} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search products, stores..."
                        placeholderTextColor={Colors.textTertiary}
                        value={query}
                        onChangeText={setQuery}
                        autoFocus
                        returnKeyType="search"
                        onSubmitEditing={() => handleSearch(query)}
                    />
                    {query.length > 0 && (
                        <TouchableOpacity onPress={() => setQuery('')}>
                            <Ionicons name="close-circle" size={20} color={Colors.textTertiary} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Results or Suggestions */}
            {query.length === 0 ? (
                <FlatList
                    data={[]}
                    renderItem={() => null}
                    ListHeaderComponent={
                        <View style={styles.suggestionsContainer}>
                            {/* Recent searches */}
                            <View style={styles.section}>
                                <View style={styles.sectionHeader}>
                                    <Text style={styles.sectionTitle}>Recent Searches</Text>
                                    <TouchableOpacity onPress={() => setRecentSearches([])}>
                                        <Text style={styles.clearText}>Clear</Text>
                                    </TouchableOpacity>
                                </View>
                                {recentSearches.map((term, index) => (
                                    <TouchableOpacity key={index} style={styles.recentItem} onPress={() => handleSearch(term)}>
                                        <Ionicons name="time-outline" size={18} color={Colors.textTertiary} />
                                        <Text style={styles.recentText}>{term}</Text>
                                        <Ionicons name="arrow-forward" size={16} color={Colors.textTertiary} />
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {/* Popular categories */}
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Popular Categories</Text>
                                <View style={styles.categoriesGrid}>
                                    {popularCategories.map((cat) => (
                                        <TouchableOpacity key={cat.id} style={styles.categoryItem} onPress={() => router.push(`/categories?id=${cat.id}`)}>
                                            <Text style={styles.categoryIcon}>{cat.icon}</Text>
                                            <Text style={styles.categoryName}>{cat.name}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>
                        </View>
                    }
                />
            ) : loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : results.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Ionicons name="search" size={64} color={Colors.textTertiary} />
                    <Text style={styles.emptyTitle}>No results found</Text>
                    <Text style={styles.emptySubtitle}>Try different keywords</Text>
                </View>
            ) : (
                <FlatList
                    data={results}
                    keyExtractor={(item) => item.id}
                    numColumns={2}
                    columnWrapperStyle={styles.productRow}
                    contentContainerStyle={styles.resultsGrid}
                    ListHeaderComponent={
                        <Text style={styles.resultsCount}>{results.length} result{results.length > 1 ? 's' : ''}</Text>
                    }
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
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
    backBtn: { marginRight: Spacing.sm },
    searchInputContainer: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, borderRadius: BorderRadius.lg, paddingHorizontal: Spacing.md, height: 48, ...Shadows.sm },
    searchInput: { flex: 1, marginLeft: Spacing.sm, fontSize: FontSizes.md, color: Colors.text },
    suggestionsContainer: { padding: Spacing.md },
    section: { marginBottom: Spacing.xl },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
    sectionTitle: { fontSize: FontSizes.lg, fontWeight: '600', color: Colors.text },
    clearText: { fontSize: FontSizes.sm, color: Colors.primary },
    recentItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm, gap: Spacing.sm },
    recentText: { flex: 1, fontSize: FontSizes.md, color: Colors.text },
    categoriesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
    categoryItem: { width: '48%', flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, padding: Spacing.md, borderRadius: BorderRadius.lg, gap: Spacing.sm },
    categoryIcon: { fontSize: 24 },
    categoryName: { fontSize: FontSizes.md, color: Colors.text },
    loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 100 },
    emptyTitle: { fontSize: FontSizes.lg, fontWeight: '600', color: Colors.text, marginTop: Spacing.md },
    emptySubtitle: { fontSize: FontSizes.md, color: Colors.textSecondary, marginTop: Spacing.xs },
    resultsGrid: { padding: Spacing.md },
    productRow: { justifyContent: 'space-between' },
    resultsCount: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginBottom: Spacing.sm },
});
