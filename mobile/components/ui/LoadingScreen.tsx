// Bloom Mobile - Loading Screen Component
import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing } from '@/constants/theme';

interface LoadingScreenProps {
    message?: string;
}

export function LoadingScreen({ message = 'Loading...' }: LoadingScreenProps) {
    return (
        <LinearGradient colors={[Colors.primaryLight, Colors.background]} style={styles.container}>
            <View style={styles.logoContainer}>
                <Ionicons name="flower" size={64} color={Colors.primary} />
            </View>
            <Text style={styles.appName}>Bloom</Text>
            <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
            <Text style={styles.message}>{message}</Text>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: Spacing.xl,
    },
    logoContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: Colors.white,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.lg,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 5,
    },
    appName: {
        fontSize: FontSizes.display,
        fontWeight: '700',
        color: Colors.accent,
        marginBottom: Spacing.xl,
    },
    loader: {
        marginBottom: Spacing.md,
    },
    message: {
        fontSize: FontSizes.md,
        color: Colors.textSecondary,
    },
});

export default LoadingScreen;
