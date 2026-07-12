import { useAppSelector } from '../store/hooks';
import { selectThemeMode, selectThemeType } from '../store/themeSlice';
import { theme } from './theme';

export const useTheme = () => {
  const mode = useAppSelector(selectThemeMode) || 'dark';
  const themeType = useAppSelector(selectThemeType) || 'default';
  
  // Resolve theme key to fetch colors safely
  const resolvedKey = themeType === 'default' ? mode : themeType;
  const colors = theme.colors[resolvedKey] || theme.colors[mode] || theme.colors.dark;
  const isDark = resolvedKey === 'dark' || resolvedKey === 'sage-dark';
  
  return {
    mode,
    themeType,
    resolvedKey,
    colors,
    fonts: theme.fonts,
    spacing: theme.spacing,
    borderRadius: theme.borderRadius,
    isDark,
  };
};

