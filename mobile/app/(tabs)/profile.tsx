// Bloom Mobile - Profile Screen
import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSizes, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { useAuthStore } from '@/stores';

export default function ProfileScreen() {
    const { user, isLoggedIn, logout } = useAuthStore();

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Logout', style: 'destructive', onPress: () => { logout(); router.replace('/(auth)/login'); } },
        ]);
    };

    if (!isLoggedIn) {
        return (
            <View style={styles.notLoggedIn}>
                <LinearGradient colors={[Colors.primaryLight, Colors.primarySoft]} style={styles.notLoggedInGradient}>
                    <Ionicons name="person-circle-outline" size={80} color={Colors.primary} />
                    <Text style={styles.notLoggedInTitle}>Welcome to Bloom</Text>
                    <Text style={styles.notLoggedInSubtitle}>Sign in to access your profile, orders, and more</Text>
                    <TouchableOpacity style={styles.signInBtn} onPress={() => router.push('/(auth)/login')}>
                        <Text style={styles.signInText}>Sign In</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                        <Text style={styles.createAccountText}>Don't have an account? <Text style={styles.createAccountLink}>Create one</Text></Text>
                    </TouchableOpacity>
                </LinearGradient>
            </View>
        );
    }

    const menuSections = [
        {
            title: 'My Account',
            items: [
                { icon: 'bag-outline', label: 'My Orders', route: '/orders' },
                { icon: 'heart-outline', label: 'Wishlist', route: '/wishlist' },
                { icon: 'location-outline', label: 'Addresses', route: '/addresses' },
                { icon: 'flash-outline', label: 'My Campaigns', route: '/my-campaigns', badge: 'New' },
            ],
        },
        {
            title: 'Settings',
            items: [
                { icon: 'person-outline', label: 'Edit Profile', route: '/edit-profile' },
                { icon: 'notifications-outline', label: 'Notifications', route: '/notifications' },
                { icon: 'settings-outline', label: 'Settings', route: '/settings' },
            ],
        },
        {
            title: 'Support',
            items: [
                { icon: 'help-circle-outline', label: 'Help Center', route: '/help' },
                { icon: 'document-text-outline', label: 'Terms & Conditions', route: '/terms' },
                { icon: 'shield-checkmark-outline', label: 'Privacy Policy', route: '/privacy' },
            ],
        },
    ];

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Profile Header */}
            <LinearGradient colors={[Colors.primaryLight, Colors.primarySoft]} style={styles.header}>
                <View style={styles.avatarContainer}>
                    {user?.avatar ? (
                        <Image source={{ uri: user.avatar }} style={styles.avatar} />
                    ) : (
                        <View style={styles.avatarPlaceholder}>
                            <Text style={styles.avatarInitial}>{user?.name?.charAt(0).toUpperCase() || 'U'}</Text>
                        </View>
                    )}
                    <TouchableOpacity style={styles.editAvatarBtn}>
                        <Ionicons name="camera" size={16} color={Colors.white} />
                    </TouchableOpacity>
                </View>
                <Text style={styles.userName}>{user?.name}</Text>
                <Text style={styles.userEmail}>{user?.email}</Text>

                {/* Store owner badge */}
                {user?.role === 'store_owner' && (
                    <TouchableOpacity style={styles.storeBadge} onPress={() => router.push('/store-dashboard')}>
                        <Ionicons name="storefront" size={16} color={Colors.accent} />
                        <Text style={styles.storeBadgeText}>Store Dashboard</Text>
                        <Ionicons name="chevron-forward" size={16} color={Colors.accent} />
                    </TouchableOpacity>
                )}
            </LinearGradient>

            {/* Stats */}
            <View style={styles.statsRow}>
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>12</Text>
                    <Text style={styles.statLabel}>Orders</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>3</Text>
                    <Text style={styles.statLabel}>Active Campaigns</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>$45</Text>
                    <Text style={styles.statLabel}>Savings</Text>
                </View>
            </View>

            {/* Menu sections */}
            {menuSections.map((section, sectionIndex) => (
                <View key={sectionIndex} style={styles.menuSection}>
                    <Text style={styles.menuSectionTitle}>{section.title}</Text>
                    <View style={[styles.menuCard, Shadows.sm]}>
                        {section.items.map((item, itemIndex) => (
                            <TouchableOpacity
                                key={itemIndex}
                                style={[styles.menuItem, itemIndex < section.items.length - 1 && styles.menuItemBorder]}
                                onPress={() => router.push(item.route as any)}
                            >
                                <View style={styles.menuItemLeft}>
                                    <Ionicons name={item.icon as any} size={22} color={Colors.primary} />
                                    <Text style={styles.menuItemLabel}>{item.label}</Text>
                                </View>
                                <View style={styles.menuItemRight}>
                                    {item.badge && <View style={styles.menuBadge}><Text style={styles.menuBadgeText}>{item.badge}</Text></View>}
                                    <Ionicons name="chevron-forward" size={20} color={Colors.textTertiary} />
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            ))}

            {/* Logout */}
            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                <Ionicons name="log-out-outline" size={22} color={Colors.error} />
                <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>

            <View style={{ height: 100 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    notLoggedIn: { flex: 1 },
    notLoggedInGradient: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
    notLoggedInTitle: { fontSize: FontSizes.xxl, fontWeight: '700', color: Colors.accent, marginTop: Spacing.lg },
    notLoggedInSubtitle: { fontSize: FontSizes.md, color: Colors.textSecondary, textAlign: 'center', marginTop: Spacing.sm, marginBottom: Spacing.xl },
    signInBtn: { backgroundColor: Colors.primary, paddingVertical: Spacing.md, paddingHorizontal: Spacing.xxl, borderRadius: BorderRadius.full },
    signInText: { color: Colors.white, fontWeight: '600', fontSize: FontSizes.md },
    createAccountText: { marginTop: Spacing.lg, fontSize: FontSizes.md, color: Colors.textSecondary },
    createAccountLink: { color: Colors.primary, fontWeight: '600' },
    header: { paddingTop: Spacing.xl, paddingBottom: Spacing.lg, alignItems: 'center' },
    avatarContainer: { position: 'relative' },
    avatar: { width: 90, height: 90, borderRadius: 45 },
    avatarPlaceholder: { width: 90, height: 90, borderRadius: 45, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
    avatarInitial: { fontSize: 36, fontWeight: '700', color: Colors.white },
    editAvatarBtn: { position: 'absolute', bottom: 0, right: 0, width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center' },
    userName: { fontSize: FontSizes.xl, fontWeight: '700', color: Colors.text, marginTop: Spacing.md },
    userEmail: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginTop: 4 },
    storeBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, marginTop: Spacing.md, gap: 6 },
    storeBadgeText: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.accent },
    statsRow: { flexDirection: 'row', backgroundColor: Colors.white, marginHorizontal: Spacing.md, marginTop: -20, borderRadius: BorderRadius.lg, paddingVertical: Spacing.md, ...Shadows.md },
    statItem: { flex: 1, alignItems: 'center' },
    statValue: { fontSize: FontSizes.xl, fontWeight: '700', color: Colors.text },
    statLabel: { fontSize: FontSizes.xs, color: Colors.textSecondary, marginTop: 2 },
    statDivider: { width: 1, backgroundColor: Colors.border },
    menuSection: { marginTop: Spacing.lg, paddingHorizontal: Spacing.md },
    menuSectionTitle: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.textSecondary, marginBottom: Spacing.sm, marginLeft: Spacing.xs },
    menuCard: { backgroundColor: Colors.white, borderRadius: BorderRadius.lg, overflow: 'hidden' },
    menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.md, paddingVertical: Spacing.md },
    menuItemBorder: { borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
    menuItemLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
    menuItemLabel: { fontSize: FontSizes.md, color: Colors.text },
    menuItemRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    menuBadge: { backgroundColor: Colors.campaign, paddingHorizontal: 8, paddingVertical: 2, borderRadius: BorderRadius.full },
    menuBadgeText: { fontSize: FontSizes.xs, color: Colors.white, fontWeight: '600' },
    logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: Spacing.xl, marginHorizontal: Spacing.md, paddingVertical: Spacing.md, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.error, gap: 8 },
    logoutText: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.error },
});
