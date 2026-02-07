// Bloom Mobile - Input Component
import React, { useState } from 'react';
import { View, TextInput, Text, StyleSheet, TouchableOpacity, TextInputProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius, FontSizes, Spacing } from '@/constants/theme';

interface InputProps extends TextInputProps {
    label?: string;
    error?: string;
    leftIcon?: keyof typeof Ionicons.glyphMap;
    rightIcon?: keyof typeof Ionicons.glyphMap;
    onRightIconPress?: () => void;
}

export function Input({
    label,
    error,
    leftIcon,
    rightIcon,
    onRightIconPress,
    secureTextEntry,
    ...props
}: InputProps) {
    const [isFocused, setIsFocused] = useState(false);
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    const isPassword = secureTextEntry !== undefined;

    return (
        <View style={styles.container}>
            {label && <Text style={styles.label}>{label}</Text>}
            <View style={[
                styles.inputContainer,
                isFocused && styles.inputFocused,
                error && styles.inputError,
            ]}>
                {leftIcon && (
                    <Ionicons name={leftIcon} size={20} color={Colors.textTertiary} style={styles.leftIcon} />
                )}
                <TextInput
                    style={[styles.input, leftIcon && { paddingLeft: 0 }]}
                    placeholderTextColor={Colors.textTertiary}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    secureTextEntry={isPassword && !isPasswordVisible}
                    {...props}
                />
                {isPassword && (
                    <TouchableOpacity onPress={() => setIsPasswordVisible(!isPasswordVisible)} style={styles.rightIcon}>
                        <Ionicons name={isPasswordVisible ? 'eye-off' : 'eye'} size={20} color={Colors.textTertiary} />
                    </TouchableOpacity>
                )}
                {rightIcon && !isPassword && (
                    <TouchableOpacity onPress={onRightIconPress} style={styles.rightIcon}>
                        <Ionicons name={rightIcon} size={20} color={Colors.textTertiary} />
                    </TouchableOpacity>
                )}
            </View>
            {error && <Text style={styles.error}>{error}</Text>}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { marginBottom: Spacing.md },
    label: { fontSize: FontSizes.sm, fontWeight: '500', color: Colors.text, marginBottom: Spacing.xs },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surfaceSecondary,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: Spacing.md,
    },
    inputFocused: { borderColor: Colors.primary, backgroundColor: Colors.white },
    inputError: { borderColor: Colors.error },
    input: { flex: 1, paddingVertical: Spacing.md, fontSize: FontSizes.md, color: Colors.text },
    leftIcon: { marginRight: Spacing.sm },
    rightIcon: { padding: Spacing.xs },
    error: { fontSize: FontSizes.sm, color: Colors.error, marginTop: Spacing.xs },
});
