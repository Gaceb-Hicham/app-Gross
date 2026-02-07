// Bloom Mobile - Root Layout
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '@/stores';
import { Colors } from '@/constants/theme';
import { Toast } from '@/components';

export default function RootLayout() {
    const checkAuth = useAuthStore((state) => state.checkAuth);

    useEffect(() => {
        checkAuth();
    }, []);

    return (
        <>
            <StatusBar style="dark" />
            <Toast />
            <Stack
                screenOptions={{
                    headerStyle: { backgroundColor: Colors.white },
                    headerTintColor: Colors.text,
                    headerTitleStyle: { fontWeight: '600' },
                    headerShadowVisible: false,
                    contentStyle: { backgroundColor: Colors.background },
                }}
            >
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="(auth)" options={{ headerShown: false }} />
                <Stack.Screen name="store" options={{ headerShown: false }} />
                <Stack.Screen name="product/[id]" options={{ title: 'Product Details' }} />
                <Stack.Screen name="campaign/[id]" options={{ title: 'Campaign' }} />
                <Stack.Screen name="cart" options={{ title: 'Shopping Cart' }} />
                <Stack.Screen name="checkout" options={{ title: 'Checkout' }} />
                <Stack.Screen name="order-confirmation" options={{ headerShown: false }} />
                <Stack.Screen name="order/[id]" options={{ title: 'Order Details' }} />
                <Stack.Screen name="search" options={{ title: 'Search', headerShown: false }} />
                <Stack.Screen name="settings" options={{ title: 'Settings' }} />
                <Stack.Screen name="addresses" options={{ title: 'My Addresses' }} />
                <Stack.Screen name="wishlist" options={{ title: 'My Wishlist' }} />
                <Stack.Screen name="orders" options={{ title: 'My Orders' }} />
            </Stack>
        </>
    );
}

