// Bloom Mobile - Checkout Screen
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { Button, Input } from '@/components';
import { api } from '@/services/api';
import { useCartStore, useUIStore } from '@/stores';

export default function CheckoutScreen() {
    const { items, subtotal, discount, deliveryFee, total, clearCart } = useCartStore();
    const showToast = useUIStore((state) => state.showToast);

    const [addresses, setAddresses] = useState<any[]>([]);
    const [pickupPoints, setPickupPoints] = useState<any[]>([]);
    const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
    const [selectedPickup, setSelectedPickup] = useState<string | null>(null);
    const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'pickup'>('delivery');
    const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash'>('card');
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);
    const [placing, setPlacing] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [addrRes, pickupRes] = await Promise.all([
                api.getAddresses(),
                api.getPickupPoints(),
            ]);
            if (addrRes.success) {
                setAddresses(addrRes.data);
                const defaultAddr = addrRes.data.find((a: any) => a.is_default);
                if (defaultAddr) setSelectedAddress(defaultAddr.id);
            }
            if (pickupRes.success) {
                setPickupPoints(pickupRes.data);
                if (pickupRes.data.length) setSelectedPickup(pickupRes.data[0].id);
            }
        } catch (e) { console.log('Error loading checkout data:', e); }
        setLoading(false);
    };

    const handlePlaceOrder = async () => {
        if (deliveryMethod === 'delivery' && !selectedAddress) {
            Alert.alert('Address Required', 'Please select a delivery address');
            return;
        }
        if (deliveryMethod === 'pickup' && !selectedPickup) {
            Alert.alert('Pickup Point Required', 'Please select a pickup point');
            return;
        }

        setPlacing(true);
        try {
            const res = await api.createOrder({
                deliveryMethod,
                addressId: deliveryMethod === 'delivery' ? selectedAddress! : undefined,
                pickupPointId: deliveryMethod === 'pickup' ? selectedPickup! : undefined,
                paymentMethod,
                notes,
            });

            if (res.success) {
                await clearCart();
                router.replace({ pathname: '/order-confirmation', params: { orderId: res.data.orderId, total: res.data.total } });
            }
        } catch (e: any) {
            showToast(e.message || 'Failed to place order', 'error');
        }
        setPlacing(false);
    };

    if (loading) {
        return <View style={styles.loadingContainer}><ActivityIndicator size="large" color={Colors.primary} /></View>;
    }

    if (items.length === 0) {
        router.back();
        return null;
    }

    const actualDeliveryFee = deliveryMethod === 'pickup' ? 0 : (subtotal - discount >= 100 ? 0 : 10);
    const actualTotal = subtotal - discount + actualDeliveryFee;

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 180 }}>
                {/* Order Summary */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Order Summary</Text>
                    <View style={[styles.card, Shadows.sm]}>
                        <Text style={styles.itemCount}>{items.length} item{items.length > 1 ? 's' : ''}</Text>
                        {items.slice(0, 3).map((item) => (
                            <View key={item.id} style={styles.orderItem}>
                                <Text style={styles.orderItemName} numberOfLines={1}>{item.productName}</Text>
                                <Text style={styles.orderItemQty}>x{item.quantity}</Text>
                                <Text style={styles.orderItemPrice}>${item.totalPrice.toFixed(2)}</Text>
                            </View>
                        ))}
                        {items.length > 3 && <Text style={styles.moreItems}>+{items.length - 3} more items</Text>}
                    </View>
                </View>

                {/* Delivery Method */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Delivery Method</Text>
                    <View style={styles.methodRow}>
                        <TouchableOpacity style={[styles.methodCard, deliveryMethod === 'delivery' && styles.methodCardActive]} onPress={() => setDeliveryMethod('delivery')}>
                            <Ionicons name="car" size={24} color={deliveryMethod === 'delivery' ? Colors.primary : Colors.textTertiary} />
                            <Text style={[styles.methodText, deliveryMethod === 'delivery' && styles.methodTextActive]}>Home Delivery</Text>
                            <Text style={styles.methodPrice}>{subtotal - discount >= 100 ? 'FREE' : '$10'}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.methodCard, deliveryMethod === 'pickup' && styles.methodCardActive]} onPress={() => setDeliveryMethod('pickup')}>
                            <Ionicons name="storefront" size={24} color={deliveryMethod === 'pickup' ? Colors.primary : Colors.textTertiary} />
                            <Text style={[styles.methodText, deliveryMethod === 'pickup' && styles.methodTextActive]}>Pickup Point</Text>
                            <Text style={styles.methodPrice}>FREE</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Address or Pickup Selection */}
                {deliveryMethod === 'delivery' ? (
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Delivery Address</Text>
                            <TouchableOpacity onPress={() => router.push('/addresses')}>
                                <Text style={styles.addNew}>+ Add New</Text>
                            </TouchableOpacity>
                        </View>
                        {addresses.length === 0 ? (
                            <TouchableOpacity style={[styles.card, styles.emptyCard]} onPress={() => router.push('/addresses')}>
                                <Ionicons name="location-outline" size={32} color={Colors.textTertiary} />
                                <Text style={styles.emptyText}>Add a delivery address</Text>
                            </TouchableOpacity>
                        ) : (
                            addresses.map((addr) => (
                                <TouchableOpacity key={addr.id} style={[styles.addressCard, selectedAddress === addr.id && styles.addressCardActive]} onPress={() => setSelectedAddress(addr.id)}>
                                    <View style={styles.radioOuter}>
                                        {selectedAddress === addr.id && <View style={styles.radioInner} />}
                                    </View>
                                    <View style={styles.addressContent}>
                                        <Text style={styles.addressLabel}>{addr.label}</Text>
                                        <Text style={styles.addressText}>{addr.full_name}</Text>
                                        <Text style={styles.addressText}>{addr.address_line1}, {addr.city}</Text>
                                        <Text style={styles.addressText}>{addr.phone}</Text>
                                    </View>
                                </TouchableOpacity>
                            ))
                        )}
                    </View>
                ) : (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Pickup Point</Text>
                        {pickupPoints.map((point) => (
                            <TouchableOpacity key={point.id} style={[styles.addressCard, selectedPickup === point.id && styles.addressCardActive]} onPress={() => setSelectedPickup(point.id)}>
                                <View style={styles.radioOuter}>
                                    {selectedPickup === point.id && <View style={styles.radioInner} />}
                                </View>
                                <View style={styles.addressContent}>
                                    <Text style={styles.addressLabel}>{point.name}</Text>
                                    <Text style={styles.addressText}>{point.address}</Text>
                                    <Text style={styles.addressText}>{point.city} • {point.opening_hours}</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}

                {/* Payment Method */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Payment Method</Text>
                    <View style={styles.methodRow}>
                        <TouchableOpacity style={[styles.methodCard, paymentMethod === 'card' && styles.methodCardActive]} onPress={() => setPaymentMethod('card')}>
                            <Ionicons name="card" size={24} color={paymentMethod === 'card' ? Colors.primary : Colors.textTertiary} />
                            <Text style={[styles.methodText, paymentMethod === 'card' && styles.methodTextActive]}>Card</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.methodCard, paymentMethod === 'cash' && styles.methodCardActive]} onPress={() => setPaymentMethod('cash')}>
                            <Ionicons name="cash" size={24} color={paymentMethod === 'cash' ? Colors.primary : Colors.textTertiary} />
                            <Text style={[styles.methodText, paymentMethod === 'cash' && styles.methodTextActive]}>Cash</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Notes */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Order Notes (Optional)</Text>
                    <Input placeholder="Add any special instructions..." value={notes} onChangeText={setNotes} multiline />
                </View>
            </ScrollView>

            {/* Bottom Summary */}
            <View style={[styles.bottomBar, Shadows.lg]}>
                <View style={styles.summaryColumn}>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Subtotal</Text>
                        <Text style={styles.summaryValue}>${subtotal.toFixed(2)}</Text>
                    </View>
                    {discount > 0 && (
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Discount</Text>
                            <Text style={[styles.summaryValue, styles.discountValue]}>-${discount.toFixed(2)}</Text>
                        </View>
                    )}
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Delivery</Text>
                        <Text style={styles.summaryValue}>{actualDeliveryFee === 0 ? 'FREE' : `$${actualDeliveryFee.toFixed(2)}`}</Text>
                    </View>
                    <View style={[styles.summaryRow, styles.totalRow]}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalValue}>${actualTotal.toFixed(2)}</Text>
                    </View>
                </View>
                <Button title="Place Order" onPress={handlePlaceOrder} loading={placing} fullWidth size="lg" />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    section: { padding: Spacing.md },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
    sectionTitle: { fontSize: FontSizes.lg, fontWeight: '600', color: Colors.text, marginBottom: Spacing.sm },
    addNew: { fontSize: FontSizes.sm, color: Colors.primary, fontWeight: '600' },
    card: { backgroundColor: Colors.white, borderRadius: BorderRadius.lg, padding: Spacing.md },
    emptyCard: { alignItems: 'center', paddingVertical: Spacing.xl },
    emptyText: { marginTop: Spacing.sm, color: Colors.textSecondary },
    itemCount: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginBottom: Spacing.sm },
    orderItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.xs },
    orderItemName: { flex: 1, fontSize: FontSizes.md, color: Colors.text },
    orderItemQty: { fontSize: FontSizes.sm, color: Colors.textTertiary, marginHorizontal: Spacing.sm },
    orderItemPrice: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.text },
    moreItems: { fontSize: FontSizes.sm, color: Colors.textTertiary, marginTop: Spacing.xs },
    methodRow: { flexDirection: 'row', gap: Spacing.sm },
    methodCard: { flex: 1, alignItems: 'center', padding: Spacing.md, backgroundColor: Colors.white, borderRadius: BorderRadius.lg, borderWidth: 2, borderColor: Colors.border },
    methodCardActive: { borderColor: Colors.primary, backgroundColor: Colors.primarySoft },
    methodText: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginTop: Spacing.xs },
    methodTextActive: { color: Colors.primary, fontWeight: '600' },
    methodPrice: { fontSize: FontSizes.xs, color: Colors.success, marginTop: 4 },
    addressCard: { flexDirection: 'row', backgroundColor: Colors.white, borderRadius: BorderRadius.lg, padding: Spacing.md, marginBottom: Spacing.sm, borderWidth: 2, borderColor: Colors.border },
    addressCardActive: { borderColor: Colors.primary },
    radioOuter: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md },
    radioInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: Colors.primary },
    addressContent: { flex: 1 },
    addressLabel: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.text, marginBottom: 4 },
    addressText: { fontSize: FontSizes.sm, color: Colors.textSecondary, lineHeight: 20 },
    bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: Colors.white, padding: Spacing.md, paddingBottom: 30 },
    summaryColumn: { marginBottom: Spacing.md },
    summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
    summaryLabel: { fontSize: FontSizes.sm, color: Colors.textSecondary },
    summaryValue: { fontSize: FontSizes.sm, color: Colors.text },
    discountValue: { color: Colors.success },
    totalRow: { paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: Colors.border, marginTop: Spacing.sm },
    totalLabel: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text },
    totalValue: { fontSize: FontSizes.xl, fontWeight: '700', color: Colors.primary },
});
