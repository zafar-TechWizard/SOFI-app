export const colors = {
  light: {
    background:       '#faf9f5', // Cream canvas
    surface:          '#efe9de', // Light cream cards
    card:             '#efe9de', // Feature cards
    primary:          '#cc785c', // Coral
    accent:           '#5db8a6', // Accent teal
    textPrimary:      '#141413', // Ink
    textSecondary:    '#3d3d3a', // Body
    textTertiary:     '#6c6a64', // Muted
    border:           '#e6dfd8', // Hairline
    borderSubtle:     '#ebe6df', // Hairline soft
    shadow:           'rgba(20,20,19,0.08)',
    buttonBackground: '#cc785c',
    buttonText:       '#ffffff',
    glow:             'rgba(204, 120, 92, 0.12)',
    success:          '#5db872',
    warning:          '#e8a55a',
    error:            '#c64545',
  },
  dark: {
    background:       '#181715', // Dark navy product surface
    surface:          '#252320', // Dark elevated
    card:             '#1f1e1b', // Dark soft
    primary:          '#cc785c', // Coral
    accent:           '#5db8a6',
    textPrimary:      '#faf9f5', // Cream-tinted white on dark
    textSecondary:    '#a09d96', // On dark soft
    textTertiary:     '#6c6a64',
    border:           '#2d2b27', // Dark hairline
    borderSubtle:     '#252320', // Dark hairline soft
    shadow:           'rgba(0,0,0,0.3)',
    buttonBackground: '#cc785c',
    buttonText:       '#ffffff',
    glow:             'rgba(204, 120, 92, 0.18)',
    success:          '#5db872',
    warning:          '#e8a55a',
    error:            '#c64545',
  },
  'sage-light': {
    background:       '#f2f4ec',
    surface:          '#e7eadf',
    card:             '#e7eadf',
    primary:          '#456353',
    accent:           '#6d8c7c',
    textPrimary:      '#161c18',
    textSecondary:    '#404a43',
    textTertiary:     '#6e7871',
    border:           '#d8dbcd',
    borderSubtle:     '#e3e8d8',
    shadow:           'rgba(22,28,24,0.08)',
    buttonBackground: '#456353',
    buttonText:       '#ffffff',
    glow:             'rgba(69, 99, 83, 0.12)',
    success:          '#456353',
    warning:          '#cca152',
    error:            '#b85252',
  },
  'sage-dark': {
    background:       '#121614',
    surface:          '#1b211d',
    card:             '#171c19',
    primary:          '#76a388',
    accent:           '#597d67',
    textPrimary:      '#f2f4ec',
    textSecondary:    '#9ca6a0',
    textTertiary:     '#6b736e',
    border:           '#272e2a',
    borderSubtle:     '#1f2622',
    shadow:           'rgba(0,0,0,0.3)',
    buttonBackground: '#76a388',
    buttonText:       '#ffffff',
    glow:             'rgba(118, 163, 136, 0.18)',
    success:          '#76a388',
    warning:          '#cca152',
    error:            '#b85252',
  },
} as const;

export type ThemeColors = {
  [K in keyof typeof colors.light]: string;
};
