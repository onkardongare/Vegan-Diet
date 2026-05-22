// app/_layout.tsx
// Root layout — wraps entire app with RealmProvider and Redux Provider

import './global.css';

import {
    SourceSans3_400Regular,
    SourceSans3_600SemiBold,
    SourceSans3_700Bold,
    useFonts,
} from '@expo-google-fonts/source-sans-3';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Text, TextInput } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { useThemeColors } from '../hooks';
import { RealmProvider } from '../db';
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

    return (
        <SafeAreaProvider>
            <RealmProvider>
                <StatusBar
                    style={effectiveMode === 'dark' ? 'light' : 'dark'}
                    backgroundColor={colors.background}
                    translucent={false}
                />
                <Stack screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="index" />
                    <Stack.Screen name="(tabs)" />
                    <Stack.Screen name="(screens)" />
                </Stack>
            </RealmProvider>
        </SafeAreaProvider>
    );
}

export default function RootLayout() {
    const [fontsLoaded] = useFonts({
        SourceSans3_400Regular,
        SourceSans3_600SemiBold,
        SourceSans3_700Bold,
    });

    if (!fontsLoaded) return null;

    return (
        // Redux first (outermost) — manages auth token used by Realm sync
        <Provider store={store}>
            {/* Realm inside Redux — needs auth token from store */}
            <RootContent />
        </Provider>
    );
}
