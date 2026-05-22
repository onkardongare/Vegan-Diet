// components/ThemeToggle.tsx
// Theme toggle component with light/dark/system modes

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../hooks';

interface ThemeToggleProps {
    size?: number;
    showLabel?: boolean;
    style?: any;
}

export function ThemeToggle({ size = 24, showLabel = false, style }: ThemeToggleProps) {
    const { mode, toggle, colors, isDark } = useTheme();

    const getIconName = () => {
        switch (mode) {
            case 'light':
                return 'sunny';
            case 'dark':
                return 'moon';
            case 'system':
                return isDark ? 'moon' : 'sunny';
            default:
                return 'sunny';
        }
    };

    const getLabel = () => {
        switch (mode) {
            case 'light':
                return 'Light';
            case 'dark':
                return 'Dark';
            case 'system':
                return 'System';
            default:
                return 'Light';
        }
    };

    return (
        <TouchableOpacity 
            onPress={toggle}
            style={[styles.container, style]}
            activeOpacity={0.7}
        >
            <View style={[styles.iconContainer, { backgroundColor: colors.surface }]}>
                <Ionicons 
                    name={getIconName()} 
                    size={size} 
                    color={colors.text.primary} 
                />
            </View>
            {showLabel && (
                <View style={styles.labelContainer}>
                    <Ionicons 
                        name="chevron-down" 
                        size={12} 
                        color={colors.text.secondary} 
                    />
                </View>
            )}
        </TouchableOpacity>
    );
}

// Theme selector component with all three options
export function ThemeSelector({ style }: { style?: any }) {
    const { mode, setMode, colors } = useTheme();

    const options = [
        { key: 'light' as const, icon: 'sunny' as const, label: 'Light' },
        { key: 'dark' as const, icon: 'moon' as const, label: 'Dark' },
        { key: 'system' as const, icon: 'desktop' as const, label: 'System' },
    ];

    return (
        <View style={[styles.selectorContainer, { backgroundColor: colors.surface }, style]}>
            {options.map((option) => (
                <TouchableOpacity
                    key={option.key}
                    onPress={() => setMode(option.key)}
                    style={[
                        styles.option,
                        mode === option.key && { 
                            backgroundColor: colors.primary,
                            borderColor: colors.primary 
                        },
                        { borderColor: colors.border }
                    ]}
                >
                    <Ionicons
                        name={option.icon}
                        size={20}
                        color={mode === option.key ? '#ffffff' : colors.text.secondary}
                    />
                </TouchableOpacity>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        borderRadius: 20,
        padding: 8,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
    },
    labelContainer: {
        marginLeft: 4,
        justifyContent: 'center',
    },
    selectorContainer: {
        flexDirection: 'row',
        borderRadius: 25,
        padding: 4,
        marginHorizontal: 16,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    option: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 20,
        borderWidth: 1,
        marginHorizontal: 2,
    },
});
