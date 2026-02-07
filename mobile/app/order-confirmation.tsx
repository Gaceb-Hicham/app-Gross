// Bloom Mobile - Order Confirmation Screen
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSizes, Spacing, BorderRadius } from '@/constants/theme';
import { Button } from '@/components';

export default function OrderConfirmationScreen() {
    const { orderId, total } = useLocalSearchParams<{ orderId: string; total: string }>();

    return (
        <LinearGradient colors={[Colors.successLight, Colors.background]} style={styles.container}>
            <View style={styles.content}>
                <View style={styles.iconContainer}>
                    <Ionicons name="checkmark-circle" size={80} color={Colors.success} />
                </View>

                <Text style={styles.title}>Order Placed!</Text>
                <Text style={styles.subtitle}>Thank you for your order</Text>

                <View style={styles.orderCard}>
                    <Text style={styles.orderLabel}>Order ID</Text>
                    <Text style={styles.orderId}>{orderId?.slice(0, 8).toUpperCase()}</Text>

                    <View style={styles.divider} />

                    <Text style={styles.orderLabel}>Total Amount</Text>
                    <Text style={styles.totalAmount}>${parseFloat(total || '0').toFixed(2)}</Text>
                </View>

                <View style={styles.infoCard}>
                    <View style={styles.infoRow}>
                        <Ionicons name="time-outline" size={20} color={Colors.primary} />
                        <Text style={styles.infoText}>You'll receive confirmation within 5 minutes</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Ionicons name="notifications-outline" size={20} color={Colors.primary} />
                        <Text style={styles.infoText}>Track your order in the Orders section</Text>
                    </View>
                </View>

                <View style={styles.buttonContainer}>
                    <Button title="View Order Details" onPress={() => router.replace(`/order/${orderId}`)} fullWidth />
                    <Button title="Continue Shopping" variant="outline" onPress={() => router.replace('/(tabs)')} fullWidth style={{ marginTop: Spacing.sm }} />
                </View>
            </View>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
    iconContainer: { marginBottom: Spacing.lg },
    title: { fontSize: FontSizes.xxxl, fontWeight: '700', color: Colors.success, textAlign: 'center' },
    subtitle: { fontSize: FontSizes.md, color: Colors.textSecondary, marginTop: Spacing.xs },
    orderCard: { backgroundColor: Colors.white, borderRadius: BorderRadius.xl, padding: Spacing.xl, marginTop: Spacing.xl, alignItems: 'center', width: '100%' },
    orderLabel: { fontSize: FontSizes.sm, color: Colors.textTertiary },
    orderId: { fontSize: FontSizes.xl, fontWeight: '700', color: Colors.text, marginTop: 4 },
    divider: { height: 1, backgroundColor: Colors.border, width: '100%', marginVertical: Spacing.md },
    totalAmount: { fontSize: FontSizes.xxxl, fontWeight: '700', color: Colors.primary, marginTop: 4 },
    infoCard: { backgroundColor: Colors.primarySoft, borderRadius: BorderRadius.lg, padding: Spacing.md, marginTop: Spacing.lg, width: '100%' },
    infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm, gap: Spacing.sm },
    infoText: { fontSize: FontSizes.sm, color: Colors.textSecondary, flex: 1 },
    buttonContainer: { width: '100%', marginTop: Spacing.xl },
});
