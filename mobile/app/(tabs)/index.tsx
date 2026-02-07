// Bloom Mobile - Home Screen
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, FlatList, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSizes, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { ProductCard } from '@/components';
import { api } from '@/services/api';

interface Category {
    id: string;
    name: string;
    icon: string;
}

interface Product {
    id: string;
    name: string;
    images: string[];
    base_price: number;
    rating: number;
    store_name: string;
    campaign_price?: number;
    current_participants?: number;
    end_date?: string;
}

export default function HomeScreen() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [featured, setFeatured] = useState<{ trending: any[]; hotDeals: any[]; newArrivals: any[] }>({ trending: [], hotDeals: [], newArrivals: [] });
    const [refreshing, setRefreshing] = useState(false);

    const loadData = async () => {
        try {
            const [catRes, featRes] = await Promise.all([
                api.getCategories(),
                api.getFeaturedProducts(),
            ]);
            if (catRes.success) setCategories(catRes.data.filter((c: any) => !c.parentId));
            if (featRes.success) setFeatured(featRes.data);
        } catch (e) {
            console.log('Error loading home data:', e);
        }
    };

    useEffect(() => { loadData(); }, []);

    const onRefresh = async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    };

    return (
        <ScrollView style={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}>
            {/* Hero Banner */}
            <LinearGradient colors={[Colors.primaryLight, Colors.primarySoft]} style={styles.heroBanner}>
                <View style={styles.heroContent}>
                    <Text style={styles.heroTitle}>Shop Together,{'\n'}Save More!</Text>
                    <Text style={styles.heroSubtitle}>Join group buying campaigns and unlock amazing discounts</Text>
                    <TouchableOpacity style={styles.heroButton} onPress={() => router.push('/campaigns')}>
                        <Text style={styles.heroButtonText}>Explore Campaigns</Text>
                        <Ionicons name="arrow-forward" size={18} color={Colors.white} />
                    </TouchableOpacity>
                </View>
                <Image source={{ uri: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=300' }} style={styles.heroImage} />
            </LinearGradient>

            {/* Search Bar */}
            <TouchableOpacity style={styles.searchBar} onPress={() => router.push('/search')}>
                <Ionicons name="search" size={20} color={Colors.textTertiary} />
                <Text style={styles.searchText}>Search products, stores...</Text>
            </TouchableOpacity>

            {/* Categories */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Categories</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
                    {categories.slice(0, 8).map((cat) => (
                        <TouchableOpacity key={cat.id} style={styles.categoryItem} onPress={() => router.push(`/categories?id=${cat.id}`)}>
                            <View style={styles.categoryIcon}>
                                <Text style={styles.categoryEmoji}>{cat.icon}</Text>
                            </View>
                            <Text style={styles.categoryName}>{cat.name}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* Hot Deals */}
            {featured.hotDeals.length > 0 && (
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <View style={styles.sectionTitleRow}>
                            <Ionicons name="flash" size={20} color={Colors.campaign} />
                            <Text style={styles.sectionTitle}>Hot Deals</Text>
                        </View>
                        <TouchableOpacity onPress={() => router.push('/campaigns')}>
                            <Text style={styles.seeAll}>See All</Text>
                        </TouchableOpacity>
                    </View>
                    <FlatList
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        data={featured.hotDeals}
                        keyExtractor={(item) => item.id}
                        contentContainerStyle={{ paddingHorizontal: Spacing.md }}
                        renderItem={({ item }) => (
                            <View style={{ marginRight: Spacing.md }}>
                                <ProductCard
                                    id={item.id}
                                    name={item.name}
                                    image={item.images[0]}
                                    basePrice={item.base_price}
                                    rating={item.rating}
                                    storeName={item.store_name}
                                    campaign={item.current_price ? { currentPrice: item.current_price, currentParticipants: item.current_participants, endDate: item.end_date } : undefined}
                                    compact
                                />
                            </View>
                        )}
                    />
                </View>
            )}

            {/* Trending */}
            {featured.trending.length > 0 && (
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <View style={styles.sectionTitleRow}>
                            <Ionicons name="trending-up" size={20} color={Colors.success} />
                            <Text style={styles.sectionTitle}>Trending Now</Text>
                        </View>
                        <TouchableOpacity onPress={() => router.push('/categories')}>
                            <Text style={styles.seeAll}>See All</Text>
                        </TouchableOpacity>
                    </View>
                    <FlatList
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        data={featured.trending}
                        keyExtractor={(item) => item.id}
                        contentContainerStyle={{ paddingHorizontal: Spacing.md }}
                        renderItem={({ item }) => (
                            <View style={{ marginRight: Spacing.md }}>
                                <ProductCard
                                    id={item.id}
                                    name={item.name}
                                    image={item.images[0]}
                                    basePrice={item.base_price}
                                    rating={item.rating}
                                    storeName={item.store_name}
                                    compact
                                />
                            </View>
                        )}
                    />
                </View>
            )}

            {/* New Arrivals */}
            {featured.newArrivals.length > 0 && (
                <View style={[styles.section, { marginBottom: 100 }]}>
                    <View style={styles.sectionHeader}>
                        <View style={styles.sectionTitleRow}>
                            <Ionicons name="sparkles" size={20} color={Colors.gold} />
                            <Text style={styles.sectionTitle}>New Arrivals</Text>
                        </View>
                        <TouchableOpacity onPress={() => router.push('/categories')}>
                            <Text style={styles.seeAll}>See All</Text>
                        </TouchableOpacity>
                    </View>
                    <FlatList
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        data={featured.newArrivals}
                        keyExtractor={(item) => item.id}
                        contentContainerStyle={{ paddingHorizontal: Spacing.md }}
                        renderItem={({ item }) => (
                            <View style={{ marginRight: Spacing.md }}>
                                <ProductCard
                                    id={item.id}
                                    name={item.name}
                                    image={item.images[0]}
                                    basePrice={item.base_price}
                                    rating={item.rating}
                                    storeName={item.store_name}
                                    campaign={item.campaign_price ? { currentPrice: item.campaign_price, currentParticipants: 0, endDate: '' } : undefined}
                                    compact
                                />
                            </View>
                        )}
                    />
                </View>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    heroBanner: { flexDirection: 'row', margin: Spacing.md, borderRadius: BorderRadius.xl, padding: Spacing.lg, overflow: 'hidden' },
    heroContent: { flex: 1 },
    heroTitle: { fontSize: FontSizes.xxl, fontWeight: '700', color: Colors.accent, lineHeight: 32, marginBottom: Spacing.sm },
    heroSubtitle: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginBottom: Spacing.md },
    heroButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primary, paddingVertical: 10, paddingHorizontal: 16, borderRadius: BorderRadius.full, alignSelf: 'flex-start' },
    heroButtonText: { color: Colors.white, fontWeight: '600', marginRight: 6 },
    heroImage: { width: 120, height: 120, borderRadius: BorderRadius.lg },
    searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, marginHorizontal: Spacing.md, padding: Spacing.md, borderRadius: BorderRadius.lg, ...Shadows.sm },
    searchText: { marginLeft: Spacing.sm, color: Colors.textTertiary, fontSize: FontSizes.md },
    section: { marginTop: Spacing.lg },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.md, marginBottom: Spacing.sm },
    sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    sectionTitle: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text },
    seeAll: { fontSize: FontSizes.sm, color: Colors.primary, fontWeight: '600' },
    categoriesScroll: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.sm },
    categoryItem: { alignItems: 'center', marginRight: Spacing.md, width: 72 },
    categoryIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
    categoryEmoji: { fontSize: 24 },
    categoryName: { fontSize: FontSizes.xs, color: Colors.text, textAlign: 'center' },
});
