import { useColorScheme } from 'react-native';
import { useSelector } from 'react-redux';
import { ColorPalette, getThemeColors } from '../constants/color';
import type { RootState } from '../store';

export function useThemeColors(): {
  colors: ColorPalette;
  mode: 'light' | 'dark' | 'system';
  effectiveMode: 'light' | 'dark';
} {
  const mode = useSelector((state: RootState) => state.theme.mode);
  const system = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = getThemeColors(mode, system);
  const effectiveMode = mode === 'system' ? system : mode;
  return { colors, mode, effectiveMode };
}
