import { Platform, TextStyle } from 'react-native';

const fontFamilySans = Platform.select({
  web: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  ios: 'System',
  default: 'sans-serif',
});

export const ThemeTokens = {
  radius: {
    sm: 10,
    md: 14,
    lg: 18,
    xl: 24,
    full: 9999,
  },
  spacing: {
    xs: 8,
    sm: 12,
    md: 16,
    lg: 20,
    xl: 28,
    xxl: 40,
  },
  dimensions: {
    buttonHeightSm: 38,
    buttonHeightMd: 46,
    buttonHeightLg: 52,
    inputHeight: 48,
    iconSm: 18,
    iconMd: 20,
    iconLg: 24,
  },
  shadow: {
    card: Platform.select({
      web: {
        boxShadow: '0px 2px 10px rgba(0, 0, 0, 0.08)',
      },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 2,
      },
    })!,
    button: Platform.select({
      web: {
        boxShadow: '0px 2px 6px rgba(0, 0, 0, 0.12)',
      },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 2,
      },
    })!,
  },
  typography: {
    caption: 12,
    label: 13,
    body: 15,
    headline: 18,
    title: 22,
    display: 28,
  },
  textStyles: {
    screenTitle: {
      fontFamily: fontFamilySans,
      fontSize: 26,
      fontWeight: '700',
      letterSpacing: -0.4,
    } as TextStyle,
    sectionTitle: {
      fontFamily: fontFamilySans,
      fontSize: 17,
      fontWeight: '600',
      letterSpacing: -0.2,
    } as TextStyle,
    cardTitle: {
      fontFamily: fontFamilySans,
      fontSize: 16,
      fontWeight: '600',
    } as TextStyle,
    body: {
      fontFamily: fontFamilySans,
      fontSize: 15,
      fontWeight: '400',
      lineHeight: 22,
    } as TextStyle,
    secondary: {
      fontFamily: fontFamilySans,
      fontSize: 14,
      fontWeight: '400',
      lineHeight: 20,
    } as TextStyle,
    label: {
      fontFamily: fontFamilySans,
      fontSize: 13,
      fontWeight: '600',
    } as TextStyle,
    stat: {
      fontFamily: fontFamilySans,
      fontSize: 36,
      fontWeight: '700',
      letterSpacing: -0.8,
    } as TextStyle,
    statSmall: {
      fontFamily: fontFamilySans,
      fontSize: 20,
      fontWeight: '700',
      letterSpacing: -0.3,
    } as TextStyle,
    button: {
      fontFamily: fontFamilySans,
      fontSize: 15,
      fontWeight: '600',
    } as TextStyle,
    caption: {
      fontFamily: fontFamilySans,
      fontSize: 12,
      fontWeight: '500',
    } as TextStyle,
  },
};
