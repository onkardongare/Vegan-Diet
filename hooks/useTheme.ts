// hooks/useTheme.ts
// Enhanced theme management hook with additional utilities

import { useCallback } from 'react';
import { useColorScheme } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import {
    ColorPalette,
    getEffectiveTheme,
    getColorWithOpacity as toColorWithOpacity,
    getContrastColor as toContrastColor,
    getThemeColors,
    ThemeMode
} from '../constants/color';
import type { RootState } from '../store';
import { setTheme, toggleTheme } from '../store/slices/themeSlice';

interface ThemeState {
    colors: ColorPalette;
    mode: ThemeMode;
    effectiveMode: 'light' | 'dark';
    systemMode: ThemeMode;
    isDark: boolean;
    isLight: boolean;
}

interface ThemeActions {
    setMode: (mode: ThemeMode) => void;
    toggle: () => void;
    setLight: () => void;
    setDark: () => void;
    setSystem: () => void;
    getColorWithOpacity: (color: keyof ColorPalette | string, opacity: number) => string;
    getContrastColor: (color: keyof ColorPalette | string) => string;
}

export function useTheme(): ThemeState & ThemeActions {
    const dispatch = useDispatch();
    const mode = useSelector((state: RootState) => state.theme.mode);
    const system = useColorScheme() === 'dark' ? 'dark' : 'light';
    
    const effectiveMode = getEffectiveTheme(mode, system) as 'light' | 'dark';
    const colors = getThemeColors(mode, system);
    const isDark = effectiveMode === 'dark';
    const isLight = effectiveMode === 'light';

    const setMode = useCallback((newMode: ThemeMode) => {
        dispatch(setTheme(newMode));
    }, [dispatch]);

    const toggle = useCallback(() => {
        dispatch(toggleTheme());
    }, [dispatch]);

    const setLight = useCallback(() => {
        dispatch(setTheme('light'));
    }, [dispatch]);

    const setDark = useCallback(() => {
        dispatch(setTheme('dark'));
    }, [dispatch]);

    const setSystem = useCallback(() => {
        dispatch(setTheme('system'));
    }, [dispatch]);

    const getColorWithOpacity = useCallback((colorKey: keyof ColorPalette | string, opacity: number) => {
        let color: string;
        if (typeof colorKey === 'string' && colorKey in colors) {
            const colorValue = colors[colorKey as keyof ColorPalette];
            color = typeof colorValue === 'string' ? colorValue : colorKey;
        } else {
            color = colorKey as string;
        }
        return toColorWithOpacity(color, opacity);
    }, [colors]);

    const getContrastColor = useCallback((colorKey: keyof ColorPalette | string) => {
        let color: string;
        if (typeof colorKey === 'string' && colorKey in colors) {
            const colorValue = colors[colorKey as keyof ColorPalette];
            color = typeof colorValue === 'string' ? colorValue : colorKey;
        } else {
            color = colorKey as string;
        }
        return toContrastColor(color);
    }, [colors]);

    return {
        // State
        colors,
        mode,
        effectiveMode,
        systemMode: system,
        isDark,
        isLight,
        
        // Actions
        setMode,
        toggle,
        setLight,
        setDark,
        setSystem,
        getColorWithOpacity,
        getContrastColor,
    };
}

// Export a simpler version for backward compatibility
export { useTheme as useThemeColors };
