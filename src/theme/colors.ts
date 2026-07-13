export const colors = {
  light: {
    background:       '#f4f4f7', // Onboarding light grey-blue canvas
    surface:          '#ffffff', // Clean white card base
    card:             '#ffffff', // Feature card
    primary:          '#050505', // Deep black ink
    accent:           '#7c3aed', // Premium violet point-light rim
    textPrimary:      '#050505', // Deep black ink text
    textSecondary:    '#4b5563', // Slate gray secondary text
    textTertiary:     '#8e94a0', // Muted watermark gray
    border:           '#e2e2e8', // Light watermark border
    borderSubtle:     '#ededf2', // Hairline borders
    shadow:           'rgba(5, 5, 5, 0.05)',
    buttonBackground: '#050505',
    buttonText:       '#ffffff',
    glow:             'rgba(124, 58, 237, 0.08)',
    success:          '#10B981',
    warning:          '#F59E0B',
    error:            '#EF4444',
  },
  dark: {
    background:       '#0b0b0c', // Dark charcoal/ink canvas
    surface:          '#161618', // Lighter elevated dark surface
    card:             '#131316', // Lighter container depth
    primary:          '#f4f4f7', // Light grey text/accents
    accent:           '#a78bfa', // Lighter violet rim glow
    textPrimary:      '#f4f4f7', // White text on dark background
    textSecondary:    '#9ca3af', // Gray secondary text
    textTertiary:     '#4b5563', // Muted text
    border:           '#222226', // Muted dark line
    borderSubtle:     '#1a1a1e', // Subtle border
    shadow:           'rgba(0, 0, 0, 0.4)',
    buttonBackground: '#f4f4f7',
    buttonText:       '#0b0b0c',
    glow:             'rgba(167, 139, 250, 0.15)',
    success:          '#34D399',
    warning:          '#FBBF24',
    error:            '#F87171',
  },
  // Maintain backward compatibility for sage variants by mapping them directly to our new colors
  'sage-light': {
    background:       '#f4f4f7',
    surface:          '#ffffff',
    card:             '#ffffff',
    primary:          '#050505',
    accent:           '#7c3aed',
    textPrimary:      '#050505',
    textSecondary:    '#4b5563',
    textTertiary:     '#8e94a0',
    border:           '#e2e2e8',
    borderSubtle:     '#ededf2',
    shadow:           'rgba(5, 5, 5, 0.05)',
    buttonBackground: '#050505',
    buttonText:       '#ffffff',
    glow:             'rgba(124, 58, 237, 0.08)',
    success:          '#10B981',
    warning:          '#F59E0B',
    error:            '#EF4444',
  },
  'sage-dark': {
    background:       '#0b0b0c',
    surface:          '#161618',
    card:             '#131316',
    primary:          '#f4f4f7',
    accent:           '#a78bfa',
    textPrimary:      '#f4f4f7',
    textSecondary:    '#9ca3af',
    textTertiary:     '#4b5563',
    border:           '#222226',
    borderSubtle:     '#1a1a1e',
    shadow:           'rgba(0, 0, 0, 0.4)',
    buttonBackground: '#f4f4f7',
    buttonText:       '#0b0b0c',
    glow:             'rgba(167, 139, 250, 0.15)',
    success:          '#34D399',
    warning:          '#FBBF24',
    error:            '#F87171',
  },
} as const;
export type ThemeColors = {
  -readonly [K in keyof typeof colors.light]: string;
};
