// app/(screens)/_layout.tsx
// Secondary screens stack

import { Stack } from 'expo-router';
import { mealFonts } from '../../constants/mealStyle';
import React from 'react';
import { useThemeColors } from '../../hooks/useThemeColors';

export default function ScreensLayout() {
    const { colors } = useThemeColors();

    return (
        <Stack
            screenOptions={{
                headerStyle: {
                    backgroundColor: colors.background,
                },
                headerTintColor: colors.text.primary,
                headerTitleStyle: {
                    fontFamily: mealFonts.semibold,
                },
                headerShadowVisible: false,
                contentStyle: {
                    backgroundColor: colors.background,
                },
            }}
        >
            <Stack.Screen
                name="TheUntoldStory"
                options={{
                    headerShown: false
                }}
            />
            <Stack.Screen
                name="ScanHistory"
                options={{
                    headerShown: false
                }}
            />
            <Stack.Screen
                name="RealityArticle"
                options={{
                    headerShown: false
                }}
            />
            <Stack.Screen
                name="TasteMatch"
                options={{
                    headerShown: false
                }}
            />
            <Stack.Screen
                name="MotivationalStories"
                options={{
                    headerShown: false
                }}
            />
            <Stack.Screen
                name="SaveAnimals"
                options={{
                    headerShown: false
                }}
            />
            <Stack.Screen
                name="ChangeMinds"
                options={{
                    headerShown: false
                }}
            />
        </Stack>
    );
}
