// Bloom Mobile - Card Component
import React from 'react';
import { View, StyleSheet, ViewStyle, TouchableOpacity } from 'react-native';
import { Colors, BorderRadius, Spacing, Shadows } from '@/constants/theme';

interface CardProps {
    children: React.ReactNode;
    style?: ViewStyle;
    onPress?: () => void;
    variant?: 'default' | 'elevated' | 'outlined';
    padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function Card({ children, style, onPress, variant = 'default', padding = 'md' }: CardProps) {
    const getCardStyle = (): ViewStyle => {
        const base: ViewStyle = {
            backgroundColor: Colors.white,
            borderRadius: BorderRadius.lg,
            overflow: 'hidden',
        };

        if (padding === 'sm') base.padding = Spacing.sm;
        else if (padding === 'md') base.padding = Spacing.md;
        else if (padding === 'lg') base.padding = Spacing.lg;

        if (variant === 'elevated') Object.assign(base, Shadows.md);
        else if (variant === 'outlined') base.borderWidth = 1; base.borderColor = Colors.border;

        return base;
    };

    if (onPress) {
        return (
            <TouchableOpacity style={[getCardStyle(), style]} onPress={onPress} activeOpacity={0.8}>
                {children}
            </TouchableOpacity>
        );
    }

    return <View style={[getCardStyle(), style]}>{children}</View>;
}

// Badge Component
interface BadgeProps {
    text: string;
    variant?: 'primary' | 'success' | 'warning' | 'error' | 'campaign';
    size?: 'sm' | 'md';
}

export function Badge({ text, variant = 'primary', size = 'sm' }: BadgeProps) {
    const getColors = () => {
        switch (variant) {
            case 'success': return { bg: Colors.successLight, text: Colors.success };
            case 'warning': return { bg: Colors.warningLight, text: Colors.warning };
            case 'error': return { bg: Colors.errorLight, text: Colors.error };
            case 'campaign': return { bg: Colors.campaignLight, text: Colors.campaign };
            default: return { bg: Colors.primaryLight, text: Colors.primary };
        }
    };

    const colors = getColors();

    return (
        <View style={[badgeStyles.badge, { backgroundColor: colors.bg }, size === 'md' && badgeStyles.badgeMd]}>
            <Text style={[badgeStyles.text, { color: colors.text }, size === 'md' && badgeStyles.textMd]}>{text}</Text>
        </View>
    );
}

import { Text } from 'react-native';

const badgeStyles = StyleSheet.create({
    badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: BorderRadius.full },
    badgeMd: { paddingHorizontal: 12, paddingVertical: 6 },
    text: { fontSize: 10, fontWeight: '600' },
    textMd: { fontSize: 12 },
});
