// app/(tabs)/_layout.tsx
// Floating bottom navigation with enhanced shadows and improved animations

import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { Animated, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SidebarProvider } from '../../components/ui';
import { useThemeColors } from '../../hooks';

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_CONFIG: {
    name: string;
    title: string;
    icon: IoniconsName;
    iconActive: IoniconsName;
}[] = [
        { name: 'index', title: 'Home', icon: 'leaf-outline', iconActive: 'leaf' },
        { name: 'plan', title: 'My Diet', icon: 'nutrition-outline', iconActive: 'nutrition' },
        { name: 'favorites', title: 'Saved', icon: 'bookmark-outline', iconActive: 'bookmark' },
        { name: 'profile', title: 'Profile', icon: 'person-outline', iconActive: 'person' },
    ];

export default function TabLayout() {
    const { colors, effectiveMode } = useThemeColors();
    const insets = useSafeAreaInsets();

    return (
        <SidebarProvider>
            <Tabs
                safeAreaInsets={{ bottom: 0 }}
                screenOptions={{
                    headerShown: false,
                    tabBarActiveTintColor: '#22C55E',
                    tabBarInactiveTintColor: colors.text.muted,
                    tabBarStyle: {
                        backgroundColor: effectiveMode === 'dark' ? 'rgba(22, 27, 22, 0.96)' : 'rgba(255, 255, 255, 0.98)',
                        borderTopWidth: 0,
                        position: 'absolute',
                        bottom: Math.max(insets.bottom, 6),
                        left: 16,
                        right: 16,
                        height: 54,
                        borderRadius: 18,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 8 },
                        shadowOpacity: 0.2,
                        shadowRadius: 12,
                        elevation: 10,
                        borderWidth: 0,
                    },
                    tabBarBackground: () => {
                        return <TabBarGlowBackground effectiveMode={effectiveMode} />;
                    },
                    tabBarLabelStyle: { fontSize: 10, fontWeight: '700', marginTop: 0, marginBottom: 1 },
                    tabBarIconStyle: { marginBottom: 0 },
                    tabBarItemStyle: {
                        paddingTop: 4,
                        paddingBottom: 4,
                        paddingHorizontal: 2,
                    },
                }}
            >
                {TAB_CONFIG.map((tab) => (
                    <Tabs.Screen
                        key={tab.name}
                        name={tab.name}
                        options={{
                            title: tab.title,
                            tabBarIcon: ({ focused }) => {
                                const iconName = focused ? tab.iconActive : tab.icon;
                                return <TabIcon name={iconName} focused={focused} />;
                            },
                            tabBarButton: (props) => (
                                <TabButton {...props} focused={props.accessibilityState?.selected} />
                            ),
                        }}
                    />
                ))}
            </Tabs>
        </SidebarProvider>
    );
}

function TabBarGlowBackground({ effectiveMode }: { effectiveMode: 'light' | 'dark' }) {
    const glowAnim = React.useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
        const loop = Animated.loop(
            Animated.sequence([
                Animated.timing(glowAnim, {
                    toValue: 1,
                    duration: 1400,
                    useNativeDriver: true,
                }),
                Animated.timing(glowAnim, {
                    toValue: 0,
                    duration: 1400,
                    useNativeDriver: true,
                }),
            ])
        );
        loop.start();
        return () => loop.stop();
    }, [glowAnim]);

    const glowOpacity = glowAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.35, 0.95],
    });

    const haloOpacity = glowAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.1, 0.35],
    });

    return (
        <View
            style={[
                styles.tabBgBase,
                { backgroundColor: effectiveMode === 'dark' ? 'rgba(22, 27, 22, 0.96)' : 'rgba(255, 255, 255, 0.98)' },
            ]}
        >
            <Animated.View style={[styles.tabBgHalo, { opacity: haloOpacity }]} />
            <Animated.View style={[styles.tabBgBorder, { opacity: glowOpacity }]} />
        </View>
    );
}

function TabIcon({ name, focused }: { name: IoniconsName; focused: boolean }) {
    const scaleAnim = React.useRef(new Animated.Value(focused ? 1.1 : 1)).current;
    const rotateAnim = React.useRef(new Animated.Value(focused ? 1 : 0)).current;
    const translateYAnim = React.useRef(new Animated.Value(focused ? -2 : 0)).current;

    React.useEffect(() => {
        Animated.parallel([
            Animated.spring(scaleAnim, {
                toValue: focused ? 1.1 : 1,
                useNativeDriver: true,
                tension: 100,
                friction: 8,
            }),
            Animated.spring(rotateAnim, {
                toValue: focused ? 1 : 0,
                useNativeDriver: true,
                tension: 100,
                friction: 8,
            }),
            Animated.spring(translateYAnim, {
                toValue: focused ? -2 : 0,
                useNativeDriver: true,
                tension: 100,
                friction: 8,
            }),
        ]).start();
    }, [focused, rotateAnim, scaleAnim, translateYAnim]);

    const spin = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '5deg'],
    });

    return (
        <Animated.View
            style={{
                transform: [
                    { scale: scaleAnim },
                    { rotate: spin },
                    { translateY: translateYAnim },
                ],
            }}
        >
            <Ionicons
                name={name}
                size={22}
                color={focused ? '#22C55E' : '#6b7280'}
            />
        </Animated.View>
    );
}

function TabButton({ children, onPress, focused, ...props }: any) {
    const scaleAnim = React.useRef(new Animated.Value(1)).current;

    const handlePressIn = () => {
        Animated.spring(scaleAnim, {
            toValue: 0.95,
            useNativeDriver: true,
            tension: 100,
            friction: 8,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
            tension: 100,
            friction: 8,
        }).start();
    };

    return (
        <Animated.View
            style={{
                transform: [{ scale: scaleAnim }],
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            <TouchableOpacity
                {...props}
                onPress={onPress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                style={{
                    flex: 1,
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
                activeOpacity={0.7}
            >
                {children}
            </TouchableOpacity>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    tabBgBase: {
        ...StyleSheet.absoluteFillObject,
        borderRadius: 18,
        overflow: 'hidden',
    },
    tabBgHalo: {
        ...StyleSheet.absoluteFillObject,
        borderRadius: 18,
        borderWidth: 1.5,
        borderColor: '#60A5FA',
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.9,
        shadowRadius: 12,
        elevation: 8,
    },
    tabBgBorder: {
        ...StyleSheet.absoluteFillObject,
        borderRadius: 18,
        borderWidth: 1.5,
        borderColor: '#3B82F6',
    },
});
