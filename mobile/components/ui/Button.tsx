// Bloom Mobile - Button Component
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { Colors, BorderRadius, FontSizes, Spacing } from '@/constants/theme';

interface ButtonProps {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
    loading?: boolean;
    icon?: React.ReactNode;
    style?: ViewStyle;
    textStyle?: TextStyle;
    fullWidth?: boolean;
}

export function Button({
    title,
    onPress,
    variant = 'primary',
    size = 'md',
    disabled = false,
    loading = false,
    icon,
    style,
    textStyle,
    fullWidth = false,
}: ButtonProps) {
    const getButtonStyles = (): ViewStyle => {
        const base: ViewStyle = {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: BorderRadius.md,
        };

        // Size
        if (size === 'sm') Object.assign(base, { paddingVertical: 8, paddingHorizontal: 16 });
        else if (size === 'lg') Object.assign(base, { paddingVertical: 16, paddingHorizontal: 28 });
        else Object.assign(base, { paddingVertical: 12, paddingHorizontal: 24 });

        // Variant
        if (variant === 'primary') {
            Object.assign(base, { backgroundColor: Colors.primary });
        } else if (variant === 'secondary') {
            Object.assign(base, { backgroundColor: Colors.accent });
        } else if (variant === 'outline') {
            Object.assign(base, { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: Colors.primary });
        } else if (variant === 'ghost') {
            Object.assign(base, { backgroundColor: 'transparent' });
        }

        if (disabled || loading) {
            base.opacity = 0.5;
        }

        if (fullWidth) {
            base.width = '100%';
        }

        return base;
    };

    const getTextStyles = (): TextStyle => {
        const base: TextStyle = {
            fontWeight: '600',
        };

        if (size === 'sm') base.fontSize = FontSizes.sm;
        else if (size === 'lg') base.fontSize = FontSizes.lg;
        else base.fontSize = FontSizes.md;

        if (variant === 'primary' || variant === 'secondary') {
            base.color = Colors.white;
        } else {
            base.color = Colors.primary;
        }

        return base;
    };

    return (
        <TouchableOpacity
            style={[getButtonStyles(), style]}
            onPress={onPress}
            disabled={disabled || loading}
            activeOpacity={0.7}
        >
            {loading ? (
                <ActivityIndicator color={variant === 'primary' || variant === 'secondary' ? Colors.white : Colors.primary} />
            ) : (
                <>
                    {icon && <>{icon}</>}
                    <Text style={[getTextStyles(), icon ? { marginLeft: Spacing.sm } : {}, textStyle]}>{title}</Text>
                </>
            )}
        </TouchableOpacity>
    );
}
