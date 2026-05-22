// components/ThemeTest.tsx
// Simple test component to verify theme functionality

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../hooks';

export function ThemeTest() {
    try {
        const { colors, mode, effectiveMode, isDark } = useTheme();
        
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <Text style={[styles.text, { color: colors.text.primary }]}>
                    ✅ Theme Working!
                </Text>
                <Text style={[styles.text, { color: colors.text.secondary }]}>
                    Mode: {mode} | Effective: {effectiveMode}
                </Text>
                <Text style={[styles.text, { color: colors.text.muted }]}>
                    Is Dark: {isDark ? 'Yes' : 'No'}
                </Text>
            </View>
        );
    } catch (error) {
        return (
            <View style={[styles.container, { backgroundColor: '#fff' }]}>
                <Text style={[styles.text, { color: 'red' }]}>
                    ❌ Theme Error: {error instanceof Error ? error.message : 'Unknown error'}
                </Text>
            </View>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
        margin: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    text: {
        fontSize: 14,
        marginBottom: 4,
    },
});
