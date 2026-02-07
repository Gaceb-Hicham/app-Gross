// Bloom Mobile - Tab Layout
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';
import { useCartStore } from '@/stores';
import { View, Text, StyleSheet } from 'react-native';

function TabBarIcon({ name, color, badge }: { name: keyof typeof Ionicons.glyphMap; color: string; badge?: number }) {
    return (
        <View>
            <Ionicons name={name} size={24} color={color} />
            {badge !== undefined && badge > 0 && (
                <View style={styles.badge}>
                    <Text style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Text>
                </View>
            )}
        </View>
    );
}

export default function TabLayout() {
    const cartCount = useCartStore((state) => state.items.length);

    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: Colors.primary,
                tabBarInactiveTintColor: Colors.textTertiary,
                tabBarStyle: {
                    backgroundColor: Colors.white,
                    borderTopColor: Colors.border,
                    height: 60,
                    paddingBottom: 8,
                },
                headerStyle: { backgroundColor: Colors.white },
                headerTintColor: Colors.text,
                headerShadowVisible: false,
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ color }) => <TabBarIcon name="home" color={color} />,
                    headerTitle: 'Bloom',
                    headerTitleStyle: { fontWeight: '700', color: Colors.primary, fontSize: 22 },
                }}
            />
            <Tabs.Screen
                name="categories"
                options={{
                    title: 'Categories',
                    tabBarIcon: ({ color }) => <TabBarIcon name="grid" color={color} />,
                }}
            />
            <Tabs.Screen
                name="campaigns"
                options={{
                    title: 'Campaigns',
                    tabBarIcon: ({ color }) => <TabBarIcon name="flash" color={color} />,
                }}
            />
            <Tabs.Screen
                name="cart"
                options={{
                    title: 'Cart',
                    tabBarIcon: ({ color }) => <TabBarIcon name="cart" color={color} badge={cartCount} />,
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    title: 'Profile',
                    tabBarIcon: ({ color }) => <TabBarIcon name="person" color={color} />,
                }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    badge: {
        position: 'absolute',
        top: -4,
        right: -8,
        backgroundColor: Colors.campaign,
        borderRadius: 10,
        minWidth: 18,
        height: 18,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 4,
    },
    badgeText: { color: Colors.white, fontSize: 10, fontWeight: '700' },
});
