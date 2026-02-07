// Bloom Mobile - Login Screen
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, FontSizes, Spacing, BorderRadius } from '@/constants/theme';
import { Button, Input } from '@/components';
import { useAuthStore } from '@/stores';

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login, isLoading, error, clearError } = useAuthStore();

    const handleLogin = async () => {
        if (!email.trim() || !password) {
            return;
        }
        const success = await login(email.trim(), password);
        if (success) {
            router.replace('/(tabs)');
        }
    };

    return (
        <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                {/* Header */}
                <LinearGradient colors={[Colors.primaryLight, Colors.background]} style={styles.header}>
                    <View style={styles.logoContainer}>
                        <Ionicons name="flower" size={60} color={Colors.primary} />
                    </View>
                    <Text style={styles.title}>Welcome to Bloom</Text>
                    <Text style={styles.subtitle}>Shop together, save more!</Text>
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
                        label="Email"
                        placeholder="Enter your email"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        leftIcon="mail-outline"
                    />

                    <Input
                        label="Password"
                        placeholder="Enter your password"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        leftIcon="lock-closed-outline"
                    />

                    <TouchableOpacity style={styles.forgotPassword} onPress={() => router.push('/(auth)/forgot-password')}>
                        <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                    </TouchableOpacity>

                    <Button title="Sign In" onPress={handleLogin} loading={isLoading} fullWidth size="lg" />

                    {/* Divider */}
                    <View style={styles.divider}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>or continue with</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    {/* Social login */}
                    <View style={styles.socialRow}>
                        <TouchableOpacity style={styles.socialBtn}>
                            <Ionicons name="logo-google" size={24} color="#DB4437" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.socialBtn}>
                            <Ionicons name="logo-apple" size={24} color={Colors.text} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.socialBtn}>
                            <Ionicons name="logo-facebook" size={24} color="#4267B2" />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Footer */}
                <View style={styles.footer}>
                    <Text style={styles.footerText}>Don't have an account? </Text>
                    <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                        <Text style={styles.footerLink}>Sign Up</Text>
                    </TouchableOpacity>
                </View>

                {/* Test account hint */}
                <View style={styles.testHint}>
                    <Text style={styles.testHintText}>Test: user@bloom.com / password123</Text>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scrollContent: { flexGrow: 1 },
    header: { alignItems: 'center', paddingTop: 60, paddingBottom: 40 },
    logoContainer: { width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md },
    title: { fontSize: FontSizes.xxxl, fontWeight: '700', color: Colors.accent },
    subtitle: { fontSize: FontSizes.md, color: Colors.textSecondary, marginTop: Spacing.xs },
    form: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.lg },
    errorBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.errorLight, padding: Spacing.md, borderRadius: BorderRadius.md, marginBottom: Spacing.md, gap: 8 },
    errorText: { flex: 1, color: Colors.error, fontSize: FontSizes.sm },
    forgotPassword: { alignSelf: 'flex-end', marginBottom: Spacing.lg },
    forgotPasswordText: { color: Colors.primary, fontSize: FontSizes.sm, fontWeight: '500' },
    divider: { flexDirection: 'row', alignItems: 'center', marginVertical: Spacing.lg },
    dividerLine: { flex: 1, height: 1, backgroundColor: Colors.border },
    dividerText: { marginHorizontal: Spacing.md, color: Colors.textTertiary, fontSize: FontSizes.sm },
    socialRow: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.md },
    socialBtn: { width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
    footer: { flexDirection: 'row', justifyContent: 'center', marginTop: Spacing.xl, marginBottom: Spacing.md },
    footerText: { color: Colors.textSecondary, fontSize: FontSizes.md },
    footerLink: { color: Colors.primary, fontWeight: '600', fontSize: FontSizes.md },
    testHint: { alignItems: 'center', paddingBottom: 40 },
    testHintText: { fontSize: FontSizes.xs, color: Colors.textTertiary },
});
