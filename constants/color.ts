// constants/color.ts
// Enhanced theme management with comprehensive color system and utilities

export type ThemeMode = 'light' | 'dark' | 'system';

// Light theme colors
const LightColors = {
    primary: '#22C55E',
    action: '#176144',
    onAction: '#ffffff',
    actionSurface: '#e5f2e9',
    onActionSurface: '#174a35',
    secondary: '#eab308',
    accent: '#84cc16',
    background: '#f9fafb',
    surface: '#ffffff',
    card: '#ffffff',
    text: {
        primary: '#111827',
        secondary: '#6b7280',
        muted: '#9ca3af',
        inverse: '#ffffff',
    },
    border: '#e5e7eb',
    error: '#ef4444',
    success: '#22c55e',
    warning: '#f59e0b',
    info: '#3b82f6',
    // Additional semantic colors
    overlay: 'rgba(0, 0, 0, 0.1)',
    shadow: 'rgba(0, 0, 0, 0.1)',
    highlight: '#fef3c7',
    disabled: '#d1d5db',
};

// Dark theme colors
const DarkColors = {
    primary: '#22C55E',
    action: '#93dfb1',
    onAction: '#10281b',
    actionSurface: '#20372a',
    onActionSurface: '#b6edc9',
    secondary: '#eab308',
    accent: '#84cc16',
    background: '#0B0F0C',
    surface: '#161B16',
    card: '#161B16',
    text: {
        primary: '#f9fafb',
        secondary: '#9ca3af',
        muted: '#6b7280',
        inverse: '#111827',
    },
    border: '#2a3428',
    error: '#ef4444',
    success: '#22c55e',
    warning: '#f59e0b',
    info: '#3b82f6',
    // Additional semantic colors
    overlay: 'rgba(255, 255, 255, 0.1)',
    shadow: 'rgba(0, 0, 0, 0.3)',
    highlight: '#451a03',
    disabled: '#374151',
};

// Theme color collections
export const ThemeColors = {
    light: LightColors,
    dark: DarkColors,
};

// Export types for theme colors
export type ColorPalette = typeof LightColors;
export type TextColors = typeof LightColors.text;
export type SemanticColors = Pick<typeof LightColors, 'error' | 'success' | 'warning' | 'info'>;

// Theme management utilities
export function getThemeColors(mode: ThemeMode, system: ThemeMode): ColorPalette {
    const effectiveMode = getEffectiveTheme(mode, system);
    return effectiveMode === 'dark' ? DarkColors : LightColors;
}

export function getEffectiveTheme(mode: ThemeMode, system: ThemeMode): 'light' | 'dark' {
    const resolved = mode === 'system' ? system : mode;
    return resolved as 'light' | 'dark';
}

// Color utility functions
export function getColorWithOpacity(color: string, opacity: number): string {
    if (color.startsWith('#')) {
        const hex = color.slice(1);
        const alpha = Math.round(opacity * 255).toString(16).padStart(2, '0');
        return `#${hex}${alpha}`;
    }
    return color;
}

export function getContrastColor(backgroundColor: string): string {
    // Simple contrast calculation - returns 'white' or 'black' based on background luminance
    const hex = backgroundColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#000000' : '#ffffff';
}

// Theme presets for quick switching
export const ThemePresets = {
    light: {
        mode: 'light' as ThemeMode,
        colors: LightColors,
    },
    dark: {
        mode: 'dark' as ThemeMode,
        colors: DarkColors,
    },
    system: {
        mode: 'system' as ThemeMode,
        colors: LightColors, // Will be overridden by system preference
    },
};

// Helper function to get theme colors safely
export function getThemeColorsSafe(mode: ThemeMode, system: ThemeMode): ColorPalette {
    const effectiveMode = getEffectiveTheme(mode, system);
    return effectiveMode === 'dark' ? DarkColors : LightColors;
}

// Default export for backward compatibility
const Colors = {
    ...LightColors,
    dark: DarkColors,
};

export default Colors;
