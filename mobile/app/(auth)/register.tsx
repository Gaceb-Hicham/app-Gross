// Bloom Mobile - Register Screen
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSizes, Spacing, BorderRadius } from '@/constants/theme';
import { Button, Input } from '@/components';
import { useAuthStore } from '@/stores';

export default function RegisterScreen() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const { register, isLoading, error, clearError } = useAuthStore();

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!name.trim()) newErrors.name = 'Name is required';
        if (!email.trim()) newErrors.email = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Invalid email format';
        if (!password) newErrors.password = 'Password is required';
        else if (password.length < 6) newErrors.password = 'Password must be at least 6 characters';
        if (password !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleRegister = async () => {
        if (!validate()) return;
        const success = await register(email.trim(), password, name.trim(), phone.trim());
        if (success) {
            router.replace('/(tabs)');
        }
    };

    return (
        <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                {/* Back button */}
                <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color={Colors.text} />
                </TouchableOpacity>

                {/* Header */}
                <LinearGradient colors={[Colors.primaryLight, Colors.background]} style={styles.header}>
                    <Text style={styles.title}>Create Account</Text>
                    <Text style={styles.subtitle}>Join Bloom and start saving</Text>
                </LinearGradient>

                {/* Form */}
                <View style={styles.form}>
                    {error && (
                        <View style={styles.errorBanner}>
                            <Ionicons name="alert-circle" size={20} color={Colors.error} />
                            <Text style={styles.errorText}>{error}</Text>
                            <TouchableOpacity onPress={clearError}>
                                <Ionicons name="close" size={20} color={Colors.error} />
                            </TouchableOpacity>
                        </View>
                    )}

                    <Input
                        label="Full Name"
                        placeholder="Enter your full name"
                        value={name}
                        onChangeText={setName}
                        leftIcon="person-outline"
                        error={errors.name}
                    />

                    <Input
                        label="Email"
                        placeholder="Enter your email"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        leftIcon="mail-outline"
                        error={errors.email}
                    />

                    <Input
                        label="Phone (Optional)"
                        placeholder="Enter your phone number"
                        value={phone}
                        onChangeText={setPhone}
                        keyboardType="phone-pad"
                        leftIcon="call-outline"
                    />

                    <Input
                        label="Password"
                        placeholder="Create a password"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        leftIcon="lock-closed-outline"
                        error={errors.password}
                    />

                    <Input
                        label="Confirm Password"
                        placeholder="Confirm your password"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry
                        leftIcon="lock-closed-outline"
                        error={errors.confirmPassword}
                    />

                    <View style={styles.termsRow}>
                        <Text style={styles.termsText}>By registering, you agree to our </Text>
                        <TouchableOpacity><Text style={styles.termsLink}>Terms</Text></TouchableOpacity>
                        <Text style={styles.termsText}> and </Text>
                        <TouchableOpacity><Text style={styles.termsLink}>Privacy Policy</Text></TouchableOpacity>
                    </View>

                    <Button title="Create Account" onPress={handleRegister} loading={isLoading} fullWidth size="lg" />
                </View>

                {/* Footer */}
                <View style={styles.footer}>
                    <Text style={styles.footerText}>Already have an account? </Text>
                    <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
                        <Text style={styles.footerLink}>Sign In</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scrollContent: { flexGrow: 1 },
    backBtn: { position: 'absolute', top: 50, left: Spacing.md, zIndex: 1, width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center' },
    header: { alignItems: 'center', paddingTop: 80, paddingBottom: 30 },
    title: { fontSize: FontSizes.xxxl, fontWeight: '700', color: Colors.accent },
    subtitle: { fontSize: FontSizes.md, color: Colors.textSecondary, marginTop: Spacing.xs },
    form: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md },
    errorBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.errorLight, padding: Spacing.md, borderRadius: BorderRadius.md, marginBottom: Spacing.md, gap: 8 },
    errorText: { flex: 1, color: Colors.error, fontSize: FontSizes.sm },
    termsRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: Spacing.sm, marginBottom: Spacing.lg },
    termsText: { fontSize: FontSizes.sm, color: Colors.textSecondary },
    termsLink: { fontSize: FontSizes.sm, color: Colors.primary, fontWeight: '500' },
    footer: { flexDirection: 'row', justifyContent: 'center', marginTop: Spacing.xl, marginBottom: 40 },
    footerText: { color: Colors.textSecondary, fontSize: FontSizes.md },
    footerLink: { color: Colors.primary, fontWeight: '600', fontSize: FontSizes.md },
});
