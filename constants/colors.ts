// constants/colors.ts
// Modern dark vegan theme with nature-inspired colors

const LightColors = {
    primary: '#22C55E',
    secondary: '#eab308',
    accent: '#84cc16',
    background: '#f9fafb',
    surface: '#ffffff',
    card: '#ffffff',
    text: {
        primary: '#111827',
        secondary: '#6b7280',
        muted: '#9ca3af',
    },
    border: '#e5e7eb',
    error: '#ef4444',
    success: '#22c55e',
};

const DarkColors = {
    primary: '#22C55E',
    secondary: '#eab308',
    accent: '#84cc16',
    background: '#0B0F0C',
    surface: '#161B16',
    card: '#161B16',
    text: {
        primary: '#f9fafb',
        secondary: '#9ca3af',
        muted: '#6b7280',
    },
    border: '#2a3428',
    error: '#ef4444',
    success: '#22c55e',
};

const Colors = {
    ...LightColors,
    dark: DarkColors,
};

export type ThemeColors = typeof LightColors;

export function getThemeColors(mode: 'light' | 'dark' | 'system', system: 'light' | 'dark'): ThemeColors {
    const effective = mode === 'system' ? system : mode;
    return effective === 'dark' ? DarkColors : LightColors;
}

export default Colors;
