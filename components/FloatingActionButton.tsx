import { useColorScheme } from "@/hooks/use-color-scheme";
import { MaterialIcons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { Platform, StyleProp, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { Colors } from '../constants/Colors';
import { ThemeTokens } from '../constants/ThemeTokens';

type FloatingActionButtonProps = {
  onPress: () => void;
  icon?: keyof typeof MaterialIcons.glyphMap;
  iconSize?: number;
  iconColor?: string;
  style?: StyleProp<ViewStyle>;
  position?: 'left' | 'right' | 'center';
};

export const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  onPress,
  icon = 'add',
  iconSize = 24,
  iconColor,
  style,
  position = 'right',
}) => {
  const theme = useColorScheme() ?? 'dark';
  const colors = Colors[theme];
  const styles = useMemo(() => getStyles(colors), [colors]);

  const resolvedIconColor = iconColor || colors.background;

  const getPositionStyle = (): ViewStyle => {
    switch (position) {
      case 'left':
        return { left: 20 };
      case 'center':
        return { alignSelf: 'center' };
      case 'right':
      default:
        return { right: 20 };
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.fab,
        getPositionStyle(),
        Platform.OS === 'web' && { cursor: 'pointer', userSelect: 'none' },
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole="button"
    >
      <MaterialIcons name={icon} size={iconSize} color={resolvedIconColor} />
    </TouchableOpacity>
  );
};

const getStyles = (colors: any) => StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: ThemeTokens.spacing.xl,
    backgroundColor: colors.primary,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    ...ThemeTokens.shadow.button,
  },
});
