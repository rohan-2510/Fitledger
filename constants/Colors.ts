const tintColorLight = '#32866F';
const tintColorDark = '#55B89A';

export const Colors = {
  light: {
    // Soft Neutral Light Theme
    background: '#F4F6F3',
    backgroundSecondary: '#EDF1ED',
    card: '#FFFFFF',
    cardHighlight: '#F9FAF8',
    text: '#202C32',
    textSecondary: '#65747A',
    textMuted: '#89969A',
    border: '#E1E7E2',

    // Brand / Accents
    primary: '#32866F',
    primaryMuted: 'rgba(50, 134, 111, 0.11)',
    onPrimary: '#FFFFFF',
    secondary: '#648A9E',

    // Coordinated Macro / Chart Palette
    protein: '#648A9E',
    carbs: '#B58A48',
    fat: '#BD6666',

    // Semantic
    success: '#438B68',
    warning: '#B58A48',
    error: '#BD6666',
    info: '#648A9E',

    // Neutrals
    gray: '#65747A',
    lightGray: '#EDF1ED',
    darkGray: '#202C32',
    placeholder: '#89969A',

    // Specific UI
    tabBar: '#FFFFFF',
    track: 'rgba(32, 44, 50, 0.08)',

    // Standard Expo properties
    tint: tintColorLight,
    tabIconDefault: '#89969A',
    tabIconSelected: tintColorLight,
  },
  dark: {
    // Premium Midnight Dark Theme
    background: '#101722',
    backgroundSecondary: '#151F2C',
    card: '#1B2735',
    cardHighlight: '#223142',
    text: '#E8EDF3',
    textSecondary: '#9AA9BA',
    textMuted: '#718196',
    border: '#2B394A',

    // Brand / Accents
    primary: '#55B89A',
    primaryMuted: 'rgba(85, 184, 154, 0.14)',
    onPrimary: '#0E1A18',
    secondary: '#80A9C5',

    // Coordinated Macro / Chart Palette
    protein: '#80A9C5',
    carbs: '#D9AE68',
    fat: '#D77C7C',

    // Semantic
    success: '#65B88A',
    warning: '#D9AE68',
    error: '#D77C7C',
    info: '#80A9C5',

    // Neutrals
    gray: '#9AA9BA',
    lightGray: '#223142',
    darkGray: '#101722',
    placeholder: '#718196',

    // Specific UI
    tabBar: '#151F2C',
    track: 'rgba(232, 237, 243, 0.10)',

    // Standard Expo properties
    tint: tintColorDark,
    tabIconDefault: '#718196',
    tabIconSelected: tintColorDark,
  },
};

export type ThemeColors = typeof Colors.dark;
