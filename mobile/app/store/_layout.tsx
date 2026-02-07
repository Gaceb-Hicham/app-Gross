// Bloom Mobile - Store Layout
import { Stack } from 'expo-router';
import { Colors } from '@/constants/theme';

export default function StoreLayout() {
    return (
        <Stack
            screenOptions={{
                headerStyle: { backgroundColor: Colors.white },
                headerTintColor: Colors.text,
                headerTitleStyle: { fontWeight: '600' },
                headerShadowVisible: false,
            }}
        >
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="products" options={{ title: 'Products' }} />
            <Stack.Screen name="campaigns" options={{ title: 'Campaigns' }} />
            <Stack.Screen name="orders" options={{ title: 'Orders' }} />
            <Stack.Screen name="analytics" options={{ title: 'Analytics' }} />
            <Stack.Screen name="settings" options={{ title: 'Store Settings' }} />
        </Stack>
    );
}
