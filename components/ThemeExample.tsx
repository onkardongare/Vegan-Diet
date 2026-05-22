// components/ThemeExample.tsx
// Example component demonstrating theme usage

import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../hooks';
import { ThemeSelector, ThemeToggle } from './ThemeToggle';

export function ThemeExample() {
    const { colors, mode, effectiveMode, isDark, isLight, getColorWithOpacity } = useTheme();

    const colorSwatches = [
        { key: 'primary', label: 'Primary' },
        { key: 'secondary', label: 'Secondary' },
        { key: 'accent', label: 'Accent' },
        { key: 'background', label: 'Background' },
        { key: 'surface', label: 'Surface' },
        { key: 'card', label: 'Card' },
        { key: 'error', label: 'Error' },
        { key: 'success', label: 'Success' },
        { key: 'warning', label: 'Warning' },
        { key: 'info', label: 'Info' },
    ];

    const textColors = [
        { key: 'primary', label: 'Primary Text' },
        { key: 'secondary', label: 'Secondary Text' },
        { key: 'muted', label: 'Muted Text' },
        { key: 'inverse', label: 'Inverse Text' },
    ];

    return (
        <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
                <Text style={[styles.title, { color: colors.text.primary }]}>
                    Theme Management Demo
                </Text>
                <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
                    Current mode: {mode} (Effective: {effectiveMode})
                </Text>
                <Text style={[styles.info, { color: colors.text.muted }]}>
                    Is Dark: {isDark ? 'Yes' : 'No'} | Is Light: {isLight ? 'Yes' : 'No'}
                </Text>
            </View>

            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
                    Theme Controls
                </Text>
                <View style={styles.controls}>
                    <ThemeToggle size={28} showLabel={true} />
                    <ThemeSelector style={styles.selector} />
                </View>
            </View>

            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
                    Color Palette
                </Text>
                <View style={styles.colorGrid}>
                    {colorSwatches.map((swatch) => (
                        <View key={swatch.key} style={styles.colorItem}>
                            <View 
                                style={[
                                    styles.colorBox, 
                                    { 
                                        backgroundColor: colors[swatch.key as keyof typeof colors] as string,
                                        borderColor: colors.border 
                                    }
                                ]} 
                            />
                            <Text style={[styles.colorLabel, { color: colors.text.secondary }]}>
                                {swatch.label}
                            </Text>
                        </View>
                    ))}
                </View>
            </View>

            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
                    Text Colors
                </Text>
                <View style={styles.textSamples}>
                    {textColors.map((textColor) => (
                        <View key={textColor.key} style={styles.textSample}>
                            <Text 
                                style={[
                                    styles.sampleText, 
                                    { 
                                        color: colors.text[textColor.key as keyof typeof colors.text] as string,
                                        backgroundColor: getColorWithOpacity('primary', 0.1)
                                    }
                                ]}
                            >
                                {textColor.label}
                            </Text>
                        </View>
                    ))}
                </View>
            </View>

            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
                    Sample Cards
                </Text>
                <View style={styles.cards}>
                    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
                            Primary Card
                        </Text>
                        <Text style={[styles.cardText, { color: colors.text.secondary }]}>
                            This card uses the theme colors for consistent styling.
                        </Text>
                    </View>
                    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
                            Surface Card
                        </Text>
                        <Text style={[styles.cardText, { color: colors.text.secondary }]}>
                            Different surface levels create visual hierarchy.
                        </Text>
                    </View>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        padding: 20,
        alignItems: 'center',
        borderBottomWidth: 1,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        marginBottom: 4,
    },
    info: {
        fontSize: 14,
    },
    section: {
        padding: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 16,
    },
    controls: {
        alignItems: 'center',
        gap: 20,
    },
    selector: {
        marginTop: 10,
    },
    colorGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    colorItem: {
        alignItems: 'center',
        width: 80,
    },
    colorBox: {
        width: 40,
        height: 40,
        borderRadius: 8,
        borderWidth: 1,
        marginBottom: 4,
    },
    colorLabel: {
        fontSize: 12,
        textAlign: 'center',
    },
    textSamples: {
        gap: 8,
    },
    textSample: {
        borderRadius: 8,
        padding: 12,
    },
    sampleText: {
        fontSize: 16,
        fontWeight: '500',
    },
    cards: {
        gap: 12,
    },
    card: {
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 8,
    },
    cardText: {
        fontSize: 14,
        lineHeight: 20,
    },
});
