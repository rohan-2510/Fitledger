const tintColorLight = '#10B981';
const tintColorDark = '#10B981';

export const Colors = {
  light: {
    // Base Colors - softened warm slate to avoid blinding glare
    background: '#F1F3F6', 
    card: '#FFFFFF', 
    text: '#1E293B', 
    textSecondary: '#64748B', 
    border: '#E2E8F0', 

    // Brand / Primary
    primary: '#10B981', // Emerald Green
    primaryMuted: 'rgba(16, 185, 129, 0.12)',
    
    // Macros
    protein: '#3B82F6', // Blue
    carbs: '#F59E0B', // Amber
    fat: '#EF4444', // Red

    // Semantic
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
    
    // Grays
    gray: '#64748B',
    lightGray: '#E2E8F0',
    darkGray: '#334155',
    placeholder: '#94A3B8',
    
    // Specific UI
    cardHighlight: '#E8ECF2',
    tabBar: '#FFFFFF',
    track: 'rgba(15, 23, 42, 0.08)',
    
    // Standard Expo properties
    tint: tintColorLight,
    tabIconDefault: '#94A3B8',
    tabIconSelected: tintColorLight,
  },
  dark: {
    // Base Colors - deep slate charcoal to avoid pitch-black eye strain
    background: '#141824', 
    card: '#1E2433', 
    text: '#F1F5F9', 
    textSecondary: '#94A3B8', 
    border: '#2B3347', 

    // Brand / Primary
    primary: '#10B981', // Emerald Green
    primaryMuted: 'rgba(16, 185, 129, 0.16)',
    
    // Macros
    protein: '#60A5FA', // Accessible Blue
    carbs: '#FBBF24', // Accessible Amber
    fat: '#F87171', // Accessible Coral Red

    // Semantic
    success: '#34D399',
    warning: '#FBBF24',
    error: '#F87171',
    info: '#60A5FA',
    
    // Grays
    gray: '#94A3B8',
    lightGray: '#272E40',
    darkGray: '#141824',
    placeholder: '#64748B',
    
    // Specific UI
    cardHighlight: '#272E40',
    tabBar: '#191E2C',
    track: 'rgba(255, 255, 255, 0.12)',
    
    // Standard Expo properties
    tint: tintColorDark,
    tabIconDefault: '#64748B',
    tabIconSelected: tintColorDark,
  },
};
