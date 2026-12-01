import React from 'react';
import { Platform, TouchableOpacity, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useThemeContext } from '../context/ThemeContext';
import { Colors } from '../constants/Colors';

interface ThemeToggleProps {
  size?: number;
  style?: StyleProp<ViewStyle>;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ size = 20, style }) => {
  const { theme, toggleTheme } = useThemeContext();
  const colors = Colors[theme];

  return (
    <TouchableOpacity
      onPress={toggleTheme}
      activeOpacity={0.7}
      style={[
        styles.button,
        {
          backgroundColor: colors.cardHighlight,
          borderColor: colors.border,
        },
        Platform.OS === 'web' && { cursor: 'pointer', userSelect: 'none' },
        style,
      ]}
      accessibilityLabel={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      accessibilityRole="button"
    >
      <MaterialIcons
        name={theme === 'dark' ? 'wb-sunny' : 'nightlight-round'}
        size={size}
        color={theme === 'dark' ? colors.warning : colors.secondary}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
