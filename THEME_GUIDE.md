# 🎨 Theme Management System Usage Guide

## Overview
Your app now has a comprehensive theme management system with light/dark/system modes that automatically updates all components.

## 🚀 Quick Start

### 1. Using Theme in Components
```tsx
import { useTheme } from '../hooks';

function MyComponent() {
    const { colors, mode, isDark, setDark, setLight, setSystem } = useTheme();
    
    return (
        <View style={{ backgroundColor: colors.background }}>
            <Text style={{ color: colors.text.primary }}>
                Current theme: {mode}
            </Text>
        </View>
    );
}
```

### 2. Adding Theme Toggle
```tsx
import { ThemeToggle, ThemeSelector } from '../components';

// Simple toggle button
<ThemeToggle size={24} />

// Full selector with all options
<ThemeSelector />
```

## 🎯 Available Hooks

### `useTheme()` - Enhanced Hook
```tsx
const {
    colors,           // Current theme colors
    mode,             // 'light' | 'dark' | 'system'
    effectiveMode,    // Actual mode being used
    isDark,           // Boolean for dark mode
    isLight,          // Boolean for light mode
    setLight,         // Function to set light mode
    setDark,          // Function to set dark mode
    setSystem,        // Function to set system mode
    toggle,           // Function to toggle between modes
    getColorWithOpacity,  // Utility for transparent colors
    getContrastColor      // Utility for contrast colors
} = useTheme();
```

### `useThemeColors()` - Backward Compatible
```tsx
const { colors, mode, effectiveMode } = useThemeColors();
```

## 🎨 Color Palette

### Main Colors
- `primary` - Main brand color (#22C55E)
- `secondary` - Secondary color (#eab308)
- `accent` - Accent color (#84cc16)

### Surface Colors
- `background` - App background
- `surface` - Card/panel backgrounds
- `card` - Card-specific backgrounds

### Text Colors
- `text.primary` - Primary text
- `text.secondary` - Secondary text
- `text.muted` - Muted text
- `text.inverse` - Inverse text

### Semantic Colors
- `error` - Error states
- `success` - Success states
- `warning` - Warning states
- `info` - Info states

### Utility Colors
- `border` - Border colors
- `overlay` - Overlay backgrounds
- `shadow` - Shadow colors
- `highlight` - Highlight colors
- `disabled` - Disabled states

## 🔧 Theme Controls

### Theme Toggle Component
```tsx
<ThemeToggle 
    size={24}           // Icon size
    showLabel={true}   // Show dropdown arrow
    style={styles.custom} // Custom styling
/>
```

### Theme Selector Component
```tsx
<ThemeSelector style={styles.custom} />
```

## 📱 Implementation Examples

### 1. Themed Button
```tsx
function ThemedButton({ title, onPress }) {
    const { colors } = useTheme();
    
    return (
        <TouchableOpacity
            style={{
                backgroundColor: colors.primary,
                borderColor: colors.border,
            }}
            onPress={onPress}
        >
            <Text style={{ color: colors.text.inverse }}>
                {title}
            </Text>
        </TouchableOpacity>
    );
}
```

### 2. Themed Card
```tsx
function ThemedCard({ children }) {
    const { colors, getColorWithOpacity } = useTheme();
    
    return (
        <View
            style={{
                backgroundColor: colors.card,
                borderColor: colors.border,
                shadowColor: getColorWithOpacity(colors.text.primary, 0.1),
            }}
        >
            {children}
        </View>
    );
}
```

### 3. Status-Aware Text
```tsx
function StatusText({ status, children }) {
    const { colors } = useTheme();
    
    const getColor = () => {
        switch (status) {
            case 'error': return colors.error;
            case 'success': return colors.success;
            case 'warning': return colors.warning;
            default: return colors.text.primary;
        }
    };
    
    return (
        <Text style={{ color: getColor() }}>
            {children}
        </Text>
    );
}
```

## 🔄 Theme Persistence

The theme state is automatically persisted using Redux store. When users change the theme, it's saved and restored on app restart.

## 🎛️ System Integration

- **System Mode**: Automatically follows OS dark/light mode preference
- **Status Bar**: Automatically adjusts based on theme
- **Navigation**: Bottom tab bar adapts to theme changes
- **All Components**: Any component using `useTheme()` automatically updates

## 🧪 Testing

Visit the **Theme** tab in your app to:
- Test all theme modes
- See color swatches
- View example components
- Test theme transitions

## 📝 Best Practices

1. **Always use theme colors** instead of hardcoded values
2. **Use semantic colors** (error, success, warning) for states
3. **Leverage utility functions** for opacity and contrast
4. **Test in all modes** during development
5. **Use `isDark` boolean** for conditional logic

## 🐛 Troubleshooting

If components don't update with theme changes:
1. Ensure you're using `useTheme()` or `useThemeColors()`
2. Check that colors are accessed via `colors.property`
3. Verify Redux store is properly configured
4. Restart the app if needed

---

🎉 **Your theme system is now fully implemented and ready to use!**
