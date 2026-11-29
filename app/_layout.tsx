// app/_layout.tsx
// Root layout — provides navigation, appearance and the Redux store.

import './global.css';

import { useFonts } from 'expo-font';
import { mealFonts } from '../constants/mealStyle';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { restoreAppearance } from '../store/slices/themeSlice';
import { StatusBar } from 'expo-status-bar';
import { Text, TextInput } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { useThemeColors } from '../hooks/useThemeColors';
import { store } from '../store';

// Create themed components
export const ThemedText = ({ style, ...props }: any) => (
    <Text {...props} style={[{ fontFamily: 'SourceSans3_400Regular' }, style]} />
);

export const ThemedTextInput = ({ style, ...props }: any) => (
    <TextInput {...props} style={[{ fontFamily: 'SourceSans3_400Regular' }, style]} />
);

function RootContent() {
    const { colors, effectiveMode } = useThemeColors();
    useEffect(() => { void store.dispatch(restoreAppearance()); }, []);
    const navigationTheme = useMemo(() => {
        const base = effectiveMode === 'dark' ? DarkTheme : DefaultTheme;
        return {
            ...base,
            colors: {
                ...base.colors, primary: colors.action, background: colors.background,
                card: colors.surface, text: colors.text.primary, border: colors.border,
            },
        };
    }, [colors, effectiveMode]);

    return (
        <SafeAreaProvider>
            <StatusBar
                style={effectiveMode === 'dark' ? 'light' : 'dark'}
                backgroundColor={colors.background}
                translucent={false}
            />
            <ThemeProvider value={navigationTheme}>
                <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
                    <Stack.Screen name="index" />
                    <Stack.Screen name="(tabs)" />
                    <Stack.Screen name="(screens)" />
                </Stack>
            </ThemeProvider>
        </SafeAreaProvider>
    );
}

export default function RootLayout() {
    const [fontsLoaded, fontError] = useFonts({
        [mealFonts.regular]: require('@expo-google-fonts/source-sans-3/SourceSans3_400Regular.ttf'),
        [mealFonts.semibold]: require('@expo-google-fonts/source-sans-3/SourceSans3_600SemiBold.ttf'),
        [mealFonts.bold]: require('@expo-google-fonts/source-sans-3/SourceSans3_700Bold.ttf'),
    });

    if (!fontsLoaded && !fontError) return null;

    return (
        <Provider store={store}>
            <RootContent />
        </Provider>
    );
}
