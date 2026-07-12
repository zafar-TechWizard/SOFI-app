import { colors } from '../src/theme/colors';
import { selectThemeMode, selectThemeType } from '../src/store/themeSlice';
import type { RootState } from '../src/store/store';

describe('Sofi-App Theme Integration Tests', () => {
  const expectedThemeKeys = [
    'background',
    'card',
    'primary',
    'accent',
    'textPrimary',
    'textSecondary',
    'border',
    'shadow',
    'buttonBackground',
    'buttonText',
    'glow',
  ] as const;

  const palettes = ['light', 'dark', 'sage-light', 'sage-dark'] as const;

  it('should ensure all 4 theme palettes are defined in colors configuration', () => {
    palettes.forEach((paletteName) => {
      expect(colors[paletteName]).toBeDefined();
      expect(typeof colors[paletteName]).toBe('object');
    });
  });

  it('should guarantee all required layout color keys exist in every palette', () => {
    palettes.forEach((paletteName) => {
      const palette = colors[paletteName];
      expectedThemeKeys.forEach((key) => {
        const colorValue = palette[key];
        expect(colorValue).toBeDefined();
        expect(typeof colorValue).toBe('string');
        
        // Assert color starts with hex hash '#' or is an rgba string
        const isValidColorFormat = colorValue.startsWith('#') || colorValue.startsWith('rgba');
        expect(isValidColorFormat).toBe(true);
      });
    });
  });

  it('should match exact Sage theme parameters defined in tokens', () => {
    // Sage Light Specific Validations
    expect(colors['sage-light'].background).toBe('#ecede4');
    expect(colors['sage-light'].card).toBe('#f4f4ec');
    expect(colors['sage-light'].primary).toBe('#2e5739');
    expect(colors['sage-light'].textPrimary).toBe('#1a1f1a');

    // Sage Dark Specific Validations
    expect(colors['sage-dark'].background).toBe('#0f1410');
    expect(colors['sage-dark'].card).toBe('#181d18');
    expect(colors['sage-dark'].primary).toBe('#8fb89a');
    expect(colors['sage-dark'].textPrimary).toBe('#e9ebe2');
  });

  it('should fallback gracefully when store state properties are missing or legacy', () => {
    const mockStateEmpty = { theme: {} } as unknown as RootState;
    expect(selectThemeMode(mockStateEmpty)).toBe('dark');
    expect(selectThemeType(mockStateEmpty)).toBe('default');

    const mockStateNull = { theme: null } as unknown as RootState;
    expect(selectThemeMode(mockStateNull)).toBe('dark');
    expect(selectThemeType(mockStateNull)).toBe('default');
    
    const mockStateUndefined = {} as unknown as RootState;
    expect(selectThemeMode(mockStateUndefined)).toBe('dark');
    expect(selectThemeType(mockStateUndefined)).toBe('default');
  });
});

