// Bloom Mobile - Cart Tab Screen
import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, Alert } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { Button } from '@/components';
import { useCartStore, useAuthStore } from '@/stores';

export default function CartScreen() {
    const { items, subtotal, discount, deliveryFee, total, isLoading, fetchCart, updateQuantity, removeItem, clearCart } = useCartStore();
    const isLoggedIn = useAuthStore((state) => state.isLoggedIn);

    useEffect(() => {
        if (isLoggedIn) fetchCart();
    }, [isLoggedIn]);

    const handleCheckout = () => {
        if (!isLoggedIn) {
            router.push('/(auth)/login');
            return;
        }
        router.push('/checkout');
    };

    const handleRemove = (id: string, name: string) => {
        Alert.alert('Remove Item', `Remove ${name} from cart?`, [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Remove', style: 'destructive', onPress: () => removeItem(id) },
        ]);
    };

    const renderItem = ({ item }: { item: any }) => {
        const hasDiscount = item.unitPrice < item.originalPrice;

        return (
            <View style={[styles.cartItem, Shadows.sm]}>
                <Image source={{ uri: item.productImage }} style={styles.itemImage} />
                <View style={styles.itemContent}>
                    <Text style={styles.itemName} numberOfLines={2}>{item.productName}</Text>
                    {item.size && <Text style={styles.itemVariant}>Size: {item.size}</Text>}
                    {item.color && <Text style={styles.itemVariant}>Color: {item.color}</Text>}

                    <View style={styles.itemPriceRow}>
                        <Text style={[styles.itemPrice, hasDiscount && styles.campaignPrice]}>${item.unitPrice.toFixed(2)}</Text>
                        {hasDiscount && <Text style={styles.originalPrice}>${item.originalPrice.toFixed(2)}</Text>}
                    </View>

                    {/* Quantity controls */}
                    <View style={styles.quantityRow}>
                        <TouchableOpacity style={styles.qtyBtn} onPress={() => item.quantity > 1 && updateQuantity(item.id, item.quantity - 1)}>
                            <Ionicons name="remove" size={18} color={Colors.text} />
                        </TouchableOpacity>
                        <Text style={styles.qtyText}>{item.quantity}</Text>
                        <TouchableOpacity style={styles.qtyBtn} onPress={() => updateQuantity(item.id, item.quantity + 1)}>
                            <Ionicons name="add" size={18} color={Colors.text} />
                        </TouchableOpacity>
                    </View>
                </View>

                <TouchableOpacity style={styles.removeBtn} onPress={() => handleRemove(item.id, item.productName)}>
                    <Ionicons name="trash-outline" size={20} color={Colors.error} />
                </TouchableOpacity>
            </View>
        );
    };

    if (!isLoggedIn) {
        return (
            <View style={styles.emptyContainer}>
                <Ionicons name="cart-outline" size={80} color={Colors.textTertiary} />
                <Text style={styles.emptyTitle}>Sign in to view cart</Text>
                <Text style={styles.emptySubtitle}>Log in to add items and checkout</Text>
                <Button title="Sign In" onPress={() => router.push('/(auth)/login')} style={{ marginTop: Spacing.lg }} />
            </View>
        );
    }

    if (items.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <Ionicons name="cart-outline" size={80} color={Colors.textTertiary} />
                <Text style={styles.emptyTitle}>Your cart is empty</Text>
                <Text style={styles.emptySubtitle}>Browse products and add them to your cart</Text>
                <Button title="Start Shopping" onPress={() => router.push('/(tabs)/categories')} style={{ marginTop: Spacing.lg }} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={items}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
                ListHeaderComponent={
                    <View style={styles.header}>
                        <Text style={styles.headerTitle}>{items.length} item{items.length > 1 ? 's' : ''}</Text>
                        <TouchableOpacity onPress={() => Alert.alert('Clear Cart', 'Remove all items?', [
                            { text: 'Cancel', style: 'cancel' },
                            { text: 'Clear', style: 'destructive', onPress: clearCart },
                        ])}>
                            <Text style={styles.clearText}>Clear All</Text>
                        </TouchableOpacity>
                    </View>
                }
            />

            {/* Summary */}
            <View style={[styles.summaryContainer, Shadows.lg]}>
                <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Subtotal</Text>
                    <Text style={styles.summaryValue}>${subtotal.toFixed(2)}</Text>
                </View>
                {discount > 0 && (
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Campaign Savings</Text>
                        <Text style={[styles.summaryValue, styles.discountValue]}>-${discount.toFixed(2)}</Text>
                    </View>
                )}
                <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Delivery</Text>
                    <Text style={styles.summaryValue}>{deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}</Text>
                </View>
                <View style={[styles.summaryRow, styles.totalRow]}>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
                </View>

                <Button title="Proceed to Checkout" onPress={handleCheckout} fullWidth size="lg" />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
    emptyTitle: { fontSize: FontSizes.xl, fontWeight: '600', color: Colors.text, marginTop: Spacing.lg },
    emptySubtitle: { fontSize: FontSizes.md, color: Colors.textSecondary, marginTop: Spacing.xs, textAlign: 'center' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
    headerTitle: { fontSize: FontSizes.lg, fontWeight: '600', color: Colors.text },
    clearText: { fontSize: FontSizes.sm, color: Colors.error },
    list: { paddingBottom: 250 },
    cartItem: { flexDirection: 'row', backgroundColor: Colors.white, marginHorizontal: Spacing.md, marginBottom: Spacing.sm, borderRadius: BorderRadius.lg, padding: Spacing.sm },
    itemImage: { width: 90, height: 90, borderRadius: BorderRadius.md, backgroundColor: Colors.surfaceSecondary },
    itemContent: { flex: 1, marginLeft: Spacing.sm },
    itemName: { fontSize: FontSizes.md, fontWeight: '500', color: Colors.text, marginBottom: 4 },
    itemVariant: { fontSize: FontSizes.xs, color: Colors.textTertiary },
    itemPriceRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: Spacing.xs },
    itemPrice: { fontSize: FontSizes.md, fontWeight: '700', color: Colors.text },
    campaignPrice: { color: Colors.campaign },
    originalPrice: { fontSize: FontSizes.sm, color: Colors.textTertiary, textDecorationLine: 'line-through' },
    quantityRow: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.sm },
    qtyBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.surfaceSecondary, alignItems: 'center', justifyContent: 'center' },
    qtyText: { fontSize: FontSizes.md, fontWeight: '600', marginHorizontal: Spacing.md },
    removeBtn: { padding: Spacing.sm },
    summaryContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: Colors.white, borderTopLeftRadius: BorderRadius.xl, borderTopRightRadius: BorderRadius.xl, padding: Spacing.lg },
    summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm },
    summaryLabel: { fontSize: FontSizes.md, color: Colors.textSecondary },
    summaryValue: { fontSize: FontSizes.md, fontWeight: '500', color: Colors.text },
    discountValue: { color: Colors.success },
    totalRow: { borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: Spacing.md, marginTop: Spacing.sm, marginBottom: Spacing.lg },
    totalLabel: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text },
    totalValue: { fontSize: FontSizes.xxl, fontWeight: '700', color: Colors.primary },
});
