import { Platform } from 'react-native';

export const ThemeTokens = {
  radius: {
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
    full: 9999,
  },
  spacing: {
    xs: 8,
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  shadow: {
    // In our premium dark theme, we use subtle borders or very soft shadows instead of harsh drops.
    card: Platform.select({
      web: {
        boxShadow: '0px 8px 16px rgba(0, 0, 0, 0.3)',
      },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
      },
    })!,
    button: Platform.select({
      web: {
        boxShadow: '0px 4px 12px rgba(16, 185, 129, 0.2)',
      },
      default: {
        shadowColor: '#10B981', // Emerald glow
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
        elevation: 4,
      },
    })!,
  },
  typography: {
    caption: 14,
    body: 16,
    headline: 18,
    title: 24,
    display: 32,
  },
};
