import { useAppSelector } from '../store/hooks';
import { selectThemeMode, selectAccentPreset, selectCustomAccent } from '../store/themeSlice';
import { theme } from './theme';
import { ThemeColors } from './colors';

export const ACCENT_PRESETS: Record<string, { light: string; dark: string }> = {
  default: { light: '#7c3aed', dark: '#a78bfa' },
  rose:    { light: '#db2777', dark: '#f472b6' },
  emerald: { light: '#059669', dark: '#34d399' },
  cyan:    { light: '#0891b2', dark: '#22d3ee' },
  amber:   { light: '#d97706', dark: '#fbbf24' },
};

export const useTheme = () => {
  const mode = useAppSelector(selectThemeMode) || 'dark';
  const preset = useAppSelector(selectAccentPreset) || 'default';
  const customAccent = useAppSelector(selectCustomAccent);

  // Force clean resolution to the standard light/dark modes
  const colors = { ...theme.colors[mode] || theme.colors.dark } as ThemeColors;
  
  // Apply dynamic accent color if set
  if (customAccent) {
    colors.accent = customAccent;
  } else if (ACCENT_PRESETS[preset]) {
    colors.accent = ACCENT_PRESETS[preset][mode];
  }

  const isDark = mode === 'dark';
  
  return {
    mode,
    themeType: 'default',
    resolvedKey: mode,
    colors,
    fonts: theme.fonts,
    spacing: theme.spacing,
    borderRadius: theme.borderRadius,
    isDark,
    accentPreset: preset,
    customAccent,
  };
};

