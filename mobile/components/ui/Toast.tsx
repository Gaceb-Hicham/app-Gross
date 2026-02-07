// Bloom Mobile - Toast Notification Component
import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSizes, Spacing, BorderRadius, Shadows } from '@/constants/theme';
import { useUIStore } from '@/stores';

export function Toast() {
    const insets = useSafeAreaInsets();
    const { toast, hideToast } = useUIStore();
    const translateY = React.useRef(new Animated.Value(-100)).current;

    // Check if toast exists (not null) instead of toast.visible
    const isVisible = toast !== null;

    useEffect(() => {
        if (isVisible) {
            Animated.spring(translateY, {
                toValue: 0,
                useNativeDriver: true,
                tension: 100,
                friction: 10,
            }).start();

            const timer = setTimeout(() => {
                hideToast();
            }, 3000);

            return () => clearTimeout(timer);
        } else {
            Animated.timing(translateY, {
                toValue: -100,
                duration: 200,
                useNativeDriver: true,
            }).start();
        }
    }, [isVisible, hideToast, translateY]);

    if (!isVisible) return null;

    const getConfig = () => {
        switch (toast.type) {
            case 'success':
                return { icon: 'checkmark-circle', bg: Colors.success, iconColor: Colors.white };
            case 'error':
                return { icon: 'alert-circle', bg: Colors.error, iconColor: Colors.white };
            case 'warning':
                return { icon: 'warning', bg: Colors.warning, iconColor: Colors.white };
            default:
                return { icon: 'information-circle', bg: Colors.info, iconColor: Colors.white };
        }
    };

    const config = getConfig();

    return (
        <Animated.View style={[styles.container, { paddingTop: insets.top + Spacing.sm, transform: [{ translateY }] }]}>
            <TouchableOpacity style={[styles.toast, { backgroundColor: config.bg }, Shadows.md]} onPress={hideToast} activeOpacity={0.9}>
                <Ionicons name={config.icon as any} size={24} color={config.iconColor} />
                <Text style={styles.message}>{toast.message}</Text>
                <TouchableOpacity onPress={hideToast}>
                    <Ionicons name="close" size={20} color={Colors.white} />
                </TouchableOpacity>
            </TouchableOpacity>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        paddingHorizontal: Spacing.md,
    },
    toast: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.md,
        borderRadius: BorderRadius.lg,
        gap: Spacing.sm,
    },
    message: {
        flex: 1,
        fontSize: FontSizes.md,
        fontWeight: '500',
        color: Colors.white,
    },
});

export default Toast;
